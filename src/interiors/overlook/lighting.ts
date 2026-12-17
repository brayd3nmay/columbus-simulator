import { Color, DirectionalLight, HemisphereLight, Mesh, MeshPhongMaterial, PlaneGeometry, RepeatWrapping, Vector3 } from 'three'
import { times, type Time } from '../../sky'
import { sunset } from '../../solar'
import { Floor, pi } from '../sel/model'

function oak(m: Floor) {
  const tex = m.graphic('oak', 1024, 512, (c) => {
    c.fillStyle = '#9c6c48'
    c.fillRect(0, 0, 1024, 512)
    for (let y = 0; y < 512; y += 16) {
      for (let x = -m.random() * 240; x < 1024;) {
        const length = 148 + m.random() * 223
        c.fillStyle = 'hsl(' + (29 + 4 * m.random()) + ',57%,' + (48 + 14 * m.random()) + '%)'
        c.fillRect(x, y, length - 0.6, 15.53)
        for (let i = 0; i < 60; i++) {
          c.fillStyle = i % 3 ? '#7e4d2c14' : '#fffbd521'
          c.fillRect(x + length * m.random() * 0.6, y + m.random() * 16, length * 0.4 * m.random(), 0.65)
        }
        x += length
      }
    }
  })
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(6, 6)
  return tex
}

// Project west light through the same five bays that frame the real city.
// One extra plane intersection gives a broad reflection on the varnished
// desktop and floor surfaces without rendering the city a third time.
const functions = /* glsl */ `
varying vec3 roomPoint;
uniform vec3 windowLight, beam, sunLocal;
float opening(vec2 hit, float soft, float detail) {
  float x = abs(hit.x);
  bool center = x < 4.;
  float dist = center ? x : min(abs(x - 8.6), abs(x - 13.1));
  float halfWidth = center ? 1.94 : .965;
  float edge = min(halfWidth - dist, 1.58 - abs(hit.y - 1.79));
  float pane = center ? .776 : .965;
  vec2 pitch = vec2(pane, 3.25 / 3.);
  vec2 bar = abs(fract(vec2(dist+halfWidth, hit.y-.18) / pitch + .5) - .5) * pitch;
  return smoothstep(-soft, soft, edge) * mix(1., smoothstep(.034-soft, .034+soft, min(bar.x, bar.y)), detail);
}
`

// Only the reflected lights contribute to the glass. A clear ray to the
// skyline has zero opacity, even at sunset and in low light.
const glints = /* glsl */ `
vec3 r = reflect(normalize(roomPoint-cameraPosition), inverseTransformDirection(normal, viewMatrix));
if (r.y <= .001) discard;
vec3 reflectedPoint = roomPoint + r * ((3.26 - roomPoint.y)/r.y);
float across = abs(reflectedPoint.z);
vec2 spot = vec2(mod(reflectedPoint.x+1.085,2.17)-1.085, across-2.59);
float pin = 1.-smoothstep(.042,.135,length(spot));
float strip = 1.-smoothstep(.044,.36,abs(across-2.05));
float glow = .28*pin + .027*strip;
if (glow < .001 || abs(reflectedPoint.x) > 17.47) discard;
gl_FragColor = vec4(1.,.93,.79,glow);
`

const lighting = /* glsl */ `
vec3 p = roomPoint;
vec3 n = inverseTransformDirection(normal, viewMatrix);
vec3 v = normalize(cameraPosition - p);
float west = p.z + 9.;
vec2 hit = p.xy + sunLocal.xy * (west / -sunLocal.z);
float paneMask = opening(hit, .009 + max(.0, west)*.005, .91);
float direct = paneMask * max(dot(n, sunLocal), 0.);
float bay = opening(vec2(p.x, 1.6), 1.36, 0.);
vec3 spill = bay * windowLight * (.7 + .3*n.y) * smoothstep(5., 9., abs(p.z));
vec3 cove = vec3(1.45,1.38,1.29) * exp(-1.89 * abs(abs(p.z)-2.05) - 2.2*abs(p.y-3.44));
vec2 lens = vec2(mod(p.x+1.085,2.17)-1.085,abs(p.z)-2.59);
float spread = .09 + abs(p.y-3.2)*.51;
float glow = exp(-dot(lens,lens)/(spread*spread)) / (.85 + 2.*spread);
float endCap = smoothstep(3.08,3.65,p.y)*exp(-abs(p.x+5.25)*2.);
float edge = min(18.8-abs(p.x), 8.4-abs(p.z));
outgoingLight *= .62 + .38*smoothstep(.01, .74, edge);
outgoingLight *= 1. - .19 * (1.-max(n.y,0.)) * exp(-max(0.,p.y)*2.9);
outgoingLight += diffuseColor.rgb * (beam*direct + spill + cove + vec3(1.,.89,.77)*(glow + .44*endCap));
if (n.y > .94 && p.y < .8) {
  vec3 bounce = reflect(-v,n);
  float reach = (9.-p.z*sign(bounce.z)) / max(abs(bounce.z), .001);
  float gloss = opening(p.xy + bounce.xy * reach, .31+reach*.057, .22);
  vec2 roof = p.xz + bounce.xz * ((3.92-p.y)/max(bounce.y,.04));
  float roofGlow = 1.-smoothstep(.35, 2.71, abs(roof.y));
  roofGlow *= 1.-smoothstep(13., 20., abs(roof.x));
  outgoingLight += vec3(1.,.91,.82)*roofGlow*(.023+.079*pow(1.-abs(v.y),2.));
  outgoingLight += windowLight * gloss * (.033 + .32*pow(1.-abs(v.y),3.));
}
`

export function lightRoom(m: Floor) {
  const floor = new Mesh(new PlaneGeometry(38.67, 18.28), new MeshPhongMaterial({ map: oak(m) }))
  floor.rotation.x = -pi / 2
  const ambient = new HemisphereLight(0xfff3e9, 0xdecabd, 2.65)
  const key = new DirectionalLight(0xfff0d9, 0.58)
  key.position.set(-0.67, 0.87, -0.56)
  m.scene.add(floor, ambient, key)
  const windowLight = { value: new Color() }
  const beam = { value: new Color() }
  const sunLocal = { value: new Vector3() }

  for (const child of m.scene.children) {
    if (!(child instanceof Mesh) || !(child.material instanceof MeshPhongMaterial)) continue
    const glass = child.material.transparent
    child.material.customProgramCacheKey = () => (glass ? 'reading-room-reflections' : 'reading-room-light')
    child.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { windowLight, beam, sunLocal })
      shader.vertexShader =
        'varying vec3 roomPoint;\n' +
        shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nroomPoint = (modelMatrix * vec4(transformed, 1.)).xyz;',
        )
      shader.fragmentShader =
        functions +
        shader.fragmentShader.replace('#include <opaque_fragment>', glass ? glints : lighting + '\n#include <opaque_fragment>')
    }
  }
  const vertical = new Vector3(0, 1, 0)
  const toTower = -pi / 2 - 0.149
  const midDay = new Vector3(-0.62, 1.1, 0.94).normalize().applyAxisAngle(vertical, toTower)
  const evening = new Vector3(...sunset).applyAxisAngle(vertical, toTower)
  const warm = new Color(0xff9061),
    dark = new Color(0x4b6eb3)
  let stage: number
  return (time: Time, dt: number) => {
    const target = times.indexOf(time)
    if (stage === target) return
    stage = stage === undefined ? target : stage + (target - stage) * (1 - Math.exp(-3.6 * dt))
    if (Math.abs(stage - target) < 0.001) stage = target
    const dusk = Math.min(stage, 1),
      night = Math.max(0, stage - 1)
    sunLocal.value.copy(midDay).lerp(evening, dusk).normalize()
    windowLight.value.setHex(0xcbe3ff).lerp(warm, dusk).lerp(dark, night)
    beam.value
      .setHex(0xffeed1)
      .lerp(warm, dusk)
      .multiplyScalar((1.73 - dusk * 0.49) * (1 - night))
    ambient.intensity = 2.84 - 0.58 * dusk - 0.26 * night
  }
}
