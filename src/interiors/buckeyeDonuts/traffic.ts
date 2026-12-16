import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
} from 'three'
import { model } from '../../traffic/models'
import { type Room, pi } from '../shop/room'
import { paint, mapOf } from '../shop/print'

/** The city simulation pauses during a visit. Reuse its sedan and SUV geometry
 * for the short stretches of road visible through the two storefronts. */
export function passingCars(r: Room, night: { value: number }) {
  const lanes = [
    { z: 8.86, speed: -9.6, paint: 0x426497, start: 28 },
    { z: 11.5, speed: -10.7, paint: 0x9a1d28, start: 73 },
    { z: 16.68, speed: 11.3, paint: 0x515259, start: -3 },
    { z: 19.23, speed: 9.7, paint: 0xe0ddd4, start: 32 },
    { z: 8.86, speed: -9.6, paint: 0xd8dbe2, start: 11 },
    { z: 16.68, speed: 11.3, paint: 0xe3e4e4, start: 18 },
    { z: 19.23, speed: 9.7, paint: 0x466367, start: 79 },
    { z: 11.5, speed: -10.7, paint: 0x292b35, start: 21 },
  ]
  const shading = new ShaderMaterial({
    vertexColors: true,
    uniforms: { night },
    vertexShader: `
     varying vec3 tint,worldNormal,light;
     void main(){
       tint=color;
       #ifdef USE_INSTANCING_COLOR
       tint*=instanceColor;
       #endif
       light=tint.b>.86&&tint.g>.7&&tint.r<.858?vec3(1.,.94,.77):tint.r>.74&&tint.b<.04?vec3(.8,.035,.01):vec3(0.);
       #ifdef USE_INSTANCING_COLOR
       light=vec3(0.);
       #endif
       worldNormal=normalize(mat3(instanceMatrix)*normal);
       gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
     }`,
    fragmentShader: `
     varying vec3 tint,worldNormal,light;
     uniform float night;
     void main(){
       float reflection=max(dot(normalize(worldNormal),normalize(vec3(.34,.66,-.63))),0.);
       vec3 ambient=mix(vec3(.86,.94,1.),vec3(.26,.31,.45),night);
       vec3 c=tint*ambient*(.72+reflection*.66)+light*(.44+.52*night);
       c+=ambient*pow(reflection,8.)*.18;
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
     }`,
  })
  const shadeMat = new MeshBasicMaterial({
    map: mapOf(
      paint(64, 64, (c) => {
        const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
        g.addColorStop(0, '#150e10ba')
        g.addColorStop(0.62, '#1d141796')
        g.addColorStop(1, '#1d141700')
        c.fillStyle = g
        c.fillRect(0, 0, 64, 64)
      })
    ),
    depthWrite: false,
    transparent: true,
  })
  const shadows = new InstancedMesh(new PlaneGeometry(6.5, 3.2), shadeMat, lanes.length)
  shadows.instanceMatrix.setUsage(DynamicDrawUsage)
  shadows.frustumCulled = false
  r.scene.add(shadows)
  const cars = [0, 1].map((shape) => {
    const car = model(shape, true)
    const paint = new InstancedMesh(car.body, shading, lanes.length / 2)
    const trim = new InstancedMesh(car.trim, shading, lanes.length / 2)
    paint.instanceMatrix.setUsage(DynamicDrawUsage)
    trim.instanceMatrix = paint.instanceMatrix
    paint.frustumCulled = trim.frustumCulled = false
    r.scene.add(paint, trim)
    for (let j = 0; j < lanes.length / 2; j++) paint.setColorAt(j, new Color(lanes[j * 2 + shape].paint))
    return paint
  })
  const pose = new Matrix4(),
    shade = new Matrix4().makeRotationX(-pi / 2)
  let t = 0
  const tick = (dt: number) => {
    t += dt
    lanes.forEach((lane, i) => {
      const x = ((((lane.start + lane.speed * t + 52) % 104) + 104) % 104) - 52
      pose.makeRotationY((Math.sign(lane.speed) * pi) / 2).setPosition(x, -0.064, lane.z)
      cars[i % 2].setMatrixAt(i >> 1, pose)
      shadows.setMatrixAt(i, shade.setPosition(x, -0.047, lane.z))
    })
    shadows.instanceMatrix.needsUpdate = true
    for (const body of cars) body.instanceMatrix.needsUpdate = true
  }
  tick(0)
  r.animations.push(tick)
}
