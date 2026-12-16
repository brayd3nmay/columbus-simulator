import * as THREE from 'three'
import type { Lighting } from '../../sky.ts'

// A room is one texel. Adjacent rooms share tenants and a color temperature.
// Mipmaps keep their light visible and stable when looking from the stadium.
function roomLights() {
  let seed = 43215
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const data = new Uint8Array(128 * 128 * 4)
  for (let y = 0; y < 128; y++) {
    const occupied = 0.16 + random() * 0.35
    let suite = false, warm = false
    for (let x = 0; x < 128; x++) {
      if (!x || random() < 0.38) {
        suite = random() < occupied
        warm = random() < 0.67
      }
      const brightness = random() < (suite ? 0.89 : 0.06) ? 0.25 + random() * 0.75 : 0
      const i = 4 * (y * 128 + x)
      data[i] = brightness * (warm ? 255 : 150)
      data[i + 1] = brightness * (warm ? 110 + random() * 77 : 204)
      data[i + 2] = brightness * (warm ? 43 + random() * 53 : 255)
      data[i + 3] = 128 + random() * 127
    }
  }
  const map = new THREE.DataTexture(data, 128, 128)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

const varyings = /* glsl */ `
varying vec3 vGlow;
varying vec3 vOpenings;
varying vec3 vGlazing;
varying vec2 vRoom;
varying vec3 vStone;
`

const lightFacade = /* glsl */ `
float night = clamp((emissive.r - 0.05) / 0.95, 0.0, 1.0);
// A negative opening width marks a wall of smaller, staggered ashlar.
float course = max(-vOpenings.x, 1.0);
vec2 tile = vStone.xy * (course > 1.0 ? vec2(course * 0.83, course * 1.25) : vec2(1.0));
vec2 pixel = fwidth(tile);
if (course > 1.0) tile.x += 0.5 * mod(floor(tile.y), 2.0);
vec2 seam = abs(fract(tile + 0.5) - 0.5);
vec2 line = 1.0 - smoothstep(vec2(0.0), vec2(0.014) + pixel * 0.4, seam);
line *= 1.0 - smoothstep(0.075, 0.52, pixel);
float grain = texture2D(townGrain, tile * 0.081).r;
float patina = texture2D(townGrain, tile * 0.0011).r;
float panel = texture2D(townGrain, (floor(tile)+0.5) / 256.0).r;
float variation = 0.69 + grain * 0.16 + patina * 0.26 + panel * 0.10;
if (course > 1.0) variation += 0.31 * (panel - 0.5) * (1.0 - smoothstep(0.2, 0.9, pixel.y));
float occlusion = 0.55 + 0.45 * smoothstep(0.0, 23.0, vStone.z);
diffuseColor.rgb *= occlusion * (variation - 0.26 * max(line.x, line.y));
totalEmissiveRadiance = vGlow * night * variation;
totalEmissiveRadiance += vec3(0.078,0.033,0.014) * night * exp(-0.37 * vStone.z);

if (vOpenings.x > 0.0) {
  // Filter the pattern analytically once a pixel spans most of a bay.
  vec2 footprint = max(fwidth(vRoom), vec2(0.001));
  vec2 halfPane = vOpenings.xy * 0.5;
  vec2 room = fract(vRoom) - 0.5;
  vec2 coverage = clamp((halfPane - abs(room)) / footprint + 0.5, 0.0, 1.0);
  coverage = mix(coverage, vOpenings.xy, smoothstep(0.3, 1.0, footprint));
  float pane = coverage.x * coverage.y;
  vec4 office = texture2D(roomLights, vRoom / 128.0);
  vec3 ray = transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition), normal), viewMatrix);
  // Neighboring towers break up the sky near the horizon. The sky colors,
  // sunset and sun glint use the same lighting uniforms as the rest of the city.
  float angle = atan(ray.x, ray.z);
  float obstruction = texture2D(townGrain, vec2((floor(angle * 13.0) + 0.5) / 256.0, 0.445)).r;
  float edge = obstruction * obstruction * 0.36 - 0.09 - vStone.z * 0.002;
  float sky = smoothstep(edge - 0.05, edge + 0.04, ray.y + 0.055 * (office.a - 0.7));
  vec3 reflectedSky = mix(townHorizon, townZenith, 1.0 - exp(-2.7 * max(ray.y, 0.0)));
  vec3 reflection = mix(vGlazing * (0.29 + obstruction * 0.23), reflectedSky * (vGlazing + 0.22), sky);
  float glint = pow(max(dot(ray, townSunDir), 0.0), 58.0);
  reflection += townSunColor * glint * 0.54;
  float interior = (0.41 + 0.59 * office.a) * (0.79 + 0.29 * room.y);
  float detail = 1.0 - smoothstep(0.06, 0.35, max(footprint.x, footprint.y));
  float blinds = smoothstep(0.04, 0.08 + footprint.y, room.y - (office.a - 0.63) * 0.82);
  float bar = 1.0 - smoothstep(0.0, 0.017 + footprint.x * 0.45, abs(room.x));
  float divider = 1.0 - detail * (0.66 * bar + 0.38 * blinds);
  diffuseColor.rgb = mix(diffuseColor.rgb, vGlazing * (0.34 + sky * 0.28) * interior, pane);
  float strip = 1.0 - smoothstep(0.016, 0.06 + footprint.y, abs(room.y - halfPane.y + 0.07));
  float falloff = 1.0 + detail * (strip * 0.65 + room.y * 0.64);
  vec3 lamps = office.rgb * vOpenings.z * night * night * falloff * 1.26;
  totalEmissiveRadiance += pane * divider * (lamps + reflection * interior * (1.0 - 0.83 * night));
  specularStrength *= 0.08 + pane;
} else if (vOpenings.z < 0.0) {
  // Polished metal in the Judicial Center pool picks up the sky,
  // the dark water below it and a narrow highlight at the horizon.
  vec3 ray = transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition), normal), viewMatrix);
  vec3 sky = mix(townHorizon, townZenith, 1.0 - exp(-4.3 * max(ray.y, 0.0)));
  vec3 water = mix(vec3(0.024,0.032,0.036),vec3(0.33,0.29,0.24),smoothstep(-0.63,0.0,ray.y));
  vec3 reflection = mix(water,sky,smoothstep(-0.09,0.07,ray.y));
  diffuseColor.rgb *= 0.34;
  totalEmissiveRadiance += (1.0 - 0.87 * night) * reflection * 0.69;
  totalEmissiveRadiance += townSunColor * pow(max(dot(ray,townSunDir),0.0),110.0);
} else {
  specularStrength *= 0.05;
}
`

export function facadeMaterial(lighting?: Lighting) {
  const material = new THREE.MeshPhongMaterial({
    vertexColors: true, shininess: 72, specular: 0x788696, emissive: 0xffffff,
  })
  material.userData.night = true
  const rooms = roomLights()
  material.addEventListener('dispose', () => rooms.dispose())
  material.onBeforeCompile = (shader) => {
    shader.uniforms.roomLights = { value: rooms }
    shader.uniforms.townGrain = lighting?.grain ?? { value: rooms }
    shader.uniforms.townHorizon = lighting?.horizon ?? { value: new THREE.Color(0xb2c9da) }
    shader.uniforms.townZenith = lighting?.highSky ?? { value: new THREE.Color(0x5788c1) }
    shader.uniforms.townSunColor = lighting?.sunColor ?? { value: new THREE.Color(0xffeebf) }
    shader.uniforms.townSunDir = lighting?.sunDir ?? { value: new THREE.Vector3(-0.4, 0.66, 0.72).normalize() }
    shader.vertexShader = varyings + `
      attribute vec3 glow;
      attribute vec3 openings;
      attribute vec3 glazing;
    ` + shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vGlow = glow;
      vOpenings = openings;
      vGlazing = glazing;
      vRoom = uv;
      float horizontal = abs(normal.x) > abs(normal.z) ? position.z : position.x;
      vStone.xy = abs(normal.y) > 0.6 ? position.xz * 0.32 : vec2(horizontal * 0.63, position.y * 0.87);
      vStone.z = position.y;
    `)
    shader.fragmentShader = varyings + `
      uniform sampler2D roomLights, townGrain;
      uniform vec3 townHorizon, townZenith, townSunColor, townSunDir;
    ` +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', lightFacade)
  }
  return material
}
