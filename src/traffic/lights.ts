import * as THREE from 'three'
import { heightShader, heightUniforms } from '../heightMap.ts'

// One instance per car. Matrix columns hold the distances to the left lamp,
// lamp height and front bumper. The quads share a single transparent pass.
export function vehicleLights(capacity: number) {
  const position: number[] = [], uv: number[] = [], index: number[] = []
  function quad(side: number, kind: number, end: number) {
    const i = position.length / 3
    for (let j = 0; j < 4; ++j) position.push(side, kind, end)
    uv.push(-1, -1, 1, -1, 1, 1, -1, 1)
    index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  quad(0, 1, 0) // contact shadow
  for (const end of [-1, 1]) {
    quad(0, 2, end) // light on pavement
    quad(-1, 0, end)
    quad(1, 0, end)
  }
  const geometry = new THREE.BufferGeometry()
  const signals = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3)
  geometry.setAttribute('signals', signals.setUsage(THREE.DynamicDrawUsage))
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  const material = new THREE.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    premultipliedAlpha: true,
    uniforms: { ...heightUniforms, night: { value: 0 } },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying vec3 vMeta;
      varying float vPower;
      uniform float night;
      ${heightShader}
      attribute vec3 signals;
      varying float cool, indicator;
      void main() {
        vUv = uv;
        cool = signals.y;
        indicator = step(.5, -signals.z * position.x);
        vec3 center = instanceMatrix[3].xyz;
        vec3 lateral = instanceMatrix[0].xyz;
        vec3 forward = instanceMatrix[2].xyz;
        float kind = position.y;
        float end = position.z;
        vec3 eye = cameraPosition - center;
        float dist = length(eye);
        float head = max(0., end);
        float fade = 1. - smoothstep(1450., 2750., dist);
        vec4 mv;
        if (kind < .5) {
          vec3 lamp = center + lateral * position.x + instanceMatrix[1].xyz + forward * end * 1.01;
          lamp += indicator * normalize(lateral) * position.x * .16;
          mv = viewMatrix * vec4(lamp, 1.);
          // A close lamp is about 40 cm across. Preserve its energy from a distance.
          float radius = 1.2 + dist * .0036;
          // Bias depth toward the eye while preserving the lamp's position on screen.
          mv.xyz *= 1. - min(.12, .22 / max(-mv.z, .01));
          mv.xy += uv * radius;
          float facing = end * dot(normalize(eye), normalize(forward));
          vPower = smoothstep(-.25, .28, facing) * fade * max(.055 + night * .95, indicator * .85);
        } else {
          vec3 world = center;
          if (kind < 1.5) {
            world += lateral * uv.x * 2.12 - forward * uv.y * 1.26;
            vPower = .75;
          } else {
            float t = uv.y * .5 + .5;
            float width = 1.75 + t * (head * 2.5 + .65);
            world += normalize(lateral) * uv.x * width * -end;
            world += end * (forward + normalize(forward) * t * mix(3.3, 10., head));
            vPower = (night * .37) * (1. - smoothstep(600., 1150., dist));
          }
          world.y = groundAt(world.xz) + (kind < 1.5 ? .025 : .045);
          mv = viewMatrix * vec4(world, 1.);
        }
        if (kind != 1. && end < 0.) vPower *= mix(.76, 1.6, signals.x);
        vMeta = vec3(kind, head, dist);
        gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <logdepthbuf_pars_fragment>
      varying float cool, indicator;
      varying vec2 vUv;
      varying vec3 vMeta;
      varying float vPower;
      void main() {
        #include <logdepthbuf_fragment>
        float kind = vMeta.x;
        float r = dot(vUv, vUv);
        vec3 white = mix(vec3(1., .77, .45), vec3(.78, .92, 1.), cool);
        vec3 tint = mix(vec3(1., .022, .004), white, vMeta.y);
        tint = mix(tint, vec3(1., .25, .007), indicator);
        float strength = vPower;
        float shadow = 0.;
        if (kind < .5) {
          float focal = mix(105., 18., smoothstep(50., 650., vMeta.z));
          strength *= 1.4 * exp(-focal*r) + .22 * exp(-4.6*r);
        } else if (kind < 1.5) {
          shadow = strength * (1. - smoothstep(.35, 1., dot(vUv * vUv, vUv * vUv)));
          strength = 0.;
        } else {
          float t = vUv.y * .5 + .5;
          float beams = abs(vUv.x) - .38 * (1. - t);
          strength *= exp(-beams*beams*11.) * (1.-t)*(1.-t) * smoothstep(0., .09, t);
        }
        // Premultiplied source-over gives additive lamps and a dark contact patch.
        gl_FragColor = vec4(tint, 0.);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * strength, shadow);
      }
    `,
  })
  const mesh = new THREE.InstancedMesh(geometry, material, capacity)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.count = 0
  return { mesh, signals }
}
