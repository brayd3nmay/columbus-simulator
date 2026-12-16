import {
  BufferGeometry, Float32BufferAttribute, Group, Mesh, PlaneGeometry,
  Points, ShaderMaterial, Sphere, Vector2, Vector3,
} from 'three'
import { random } from '../../data'
import { pomereneHall } from './pomerene'
import { hollow } from './hollow'
import { mallards } from './mallards'

// A single floating jet with a narrow core and wider, slower falling spray.
function jet() {
  const fountain = new Group()
  fountain.name = 'Mirror Lake fountain'
  fountain.userData.elevationAnchor = [-185.2,-1448.7]
  fountain.position.set(-185.2, -.59, -1448.7)
  const rng = random(1870)
  const velocities: number[] = []
  const offsets: number[] = []
  for (let i = 0; i < 3900; i++) {
    const angle = rng()*Math.PI*2
    const mist = i < 640
    const speed = mist ? 1.5 + rng()*3.3 : 10.8 + rng()*2.84
    const lateral = mist ? rng()*3.26 : .15 + rng()**1.8
    velocities.push(lateral*Math.cos(angle),speed,lateral*Math.sin(angle))
    offsets.push(rng(),.061 + .129*rng())
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(velocities,3))
  geo.setAttribute('offset',new Float32BufferAttribute(offsets,2))
  geo.boundingSphere = new Sphere(new Vector3(0,4.5,0),6)
  const time = { value: 0 }
  const height = { value: 1 }
  const spray = new Points(geo,new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time, height },
    vertexShader: `
      uniform float time, height;
      attribute vec2 offset;
      varying float opacity;
      varying vec3 color;
      void main() {
        float duration = 2. * position.y / 9.81;
        float age = fract(offset.x + time / duration);
        float t = age * duration;
        vec3 p = position * t;
        p.y -= 4.905 * t * t;
        p.x += .06*t*t;
        vec4 view = modelViewMatrix * vec4(p,1.);
        float size = height * .5 * projectionMatrix[1][1] * offset.y / max(-view.z,.1);
        gl_PointSize = clamp(size,1.,38.);
        opacity = clamp(size * size,0.,1.) * (.83 - .54 * age);
        opacity *= 1.-smoothstep(350.,780.,-view.z);
        color = mix(vec3(.31,.72,1.),vec3(1.),.4+offset.x*.56);
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying float opacity;
      varying vec3 color;
      void main() {
        float r = length(gl_PointCoord-.5);
        gl_FragColor = vec4(color,opacity*(1.-smoothstep(.09,.5,r)));
        #include <colorspace_fragment>
      }
    `,
  }))
  const rings = new Mesh(new PlaneGeometry(14,14),new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec2 p;
      void main() {
        float d = length(p) + .12 * sin(p.y*4.+time) * sin(p.x*5.-time);
        float wave = pow(.5+.5*cos(10.*d - time*8.),3.);
        float alpha = .24 * wave * (1.-smoothstep(1.,6.9,d));
        alpha += .59 * (1.-smoothstep(.1,2.5,d));
        gl_FragColor = vec4(.65,.92,1.,alpha);
        #include <colorspace_fragment>
      }
    `,
  }))
  rings.rotation.x = -Math.PI/2
  rings.position.y = .035
  rings.renderOrder = 12
  spray.renderOrder = 13
  const size = new Vector2()
  rings.onBeforeRender = spray.onBeforeRender = renderer => {
    time.value = performance.now() * .001
    height.value = renderer.getDrawingBufferSize(size).y
  }
  fountain.add(spray,rings)
  return fountain
}

export function mirrorLakeFountain() {
  const lake = new Group()
  lake.name = 'Mirror Lake'
  lake.add(jet(),pomereneHall(),hollow(),mallards())
  return lake
}
