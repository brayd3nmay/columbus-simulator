import * as T from 'three'
import { ScienceCenter, amber, ink, pi, steel, tau, type Point } from './studio'

export const centerX = -8
export const poolZ = -27.7
export const poolRadius = 4.87
const switchAngle = 0.488
const switchDistance = 6.23
const color = [0x22e8fc, 0xf74491]
type Scalar = { value: number }

export function nearDial(x: number, z: number) {
  const dx = Math.abs(x - centerX) - Math.sin(switchAngle) * switchDistance
  const dz = z - poolZ - Math.cos(switchAngle) * switchDistance
  return Math.hypot(dx, dz) < 1.093
}

// Intersecting wave fronts make moving caustics on the deck and in the basin.
function surface(basin: boolean, clock: Scalar) {
  const material = new T.ShaderMaterial({
    uniforms: { seconds: clock },
    vertexShader: `
    varying vec3 p;
    void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `
    varying vec3 p;
    uniform float seconds;
    void main() {
      vec2 xy=p.xz-vec2(${centerX.toFixed(1)},${poolZ});
      float t=seconds*.73;
      vec2 uv=xy*.88;
      vec2 v=uv+sin(uv.yx*2.1+t)*.41+.23*cos(uv*3.7+t*.76);
      float waves=sin(4.6*v.x+2.51*v.y-t*.73)+cos(3.11*v.y-2.2*v.x+t*.51);
      float glint=.047/(.047+waves*waves*2.1);
      float b=length(xy);
      vec3 rgb;
      ${
        basin
          ? `
        rgb=vec3(.007,.132,.236)+vec3(.176,.62,.716)*glint;
        rgb+=vec3(.04,.17,.271)*(.5+.5*sin(24.*b+3.*waves-3.9*t));
        rgb+=smoothstep(4.31,4.747,b)*vec3(.041,.483,.51);
        rgb*=smoothstep(.4,3.39,b);
      `
          : `
        vec2 distToLine=abs(fract(xy*.81)-.5);
        float tile=smoothstep(.0,.012,min(distToLine.x,distToLine.y));
        vec3 light=mix(vec3(.005,.501,1.),vec3(1.,.034,.207),smoothstep(-3.,4.,xy.x));
        float edge=exp(-abs(b-4.91)*1.017);
        float wash=.31*exp(-.068*pow(abs(xy.x),2.));
        rgb=vec3(.005,.012,.028)+light*edge*.19;
        rgb+=vec3(.039,.143,.239)*(wash*.4+glint*(.152+.7*wash));
        rgb*=mix(.64,1.,tile);
        rgb*=smoothstep(4.778,5.31,b);
      `
      }
      gl_FragColor=vec4(rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(basin ? new T.CircleGeometry(poolRadius - 0.106, 96) : new T.PlaneGeometry(20, 21), material)
  mesh.rotation.x = -pi / 2
  mesh.position.set(centerX, basin ? 0.477 : 0, basin ? poolZ : -23.5)
  return mesh
}

// For motion under constant gravity, height varies quadratically along each
// horizontal chord. A shared control changes jet height, speed and spray.
function arc(m: ScienceCenter, clock: Scalar, power: Scalar, from: Point, to: Point, height: number, hue: number) {
  const path = new T.LineCurve3(new T.Vector3(...from), new T.Vector3(...to))
  const geo = new T.TubeGeometry(path, 52, 0.023, 7, false)
  const mat = new T.ShaderMaterial({
    uniforms: { power, seconds: clock, h: { value: height }, hue: { value: new T.Color(hue) } },
    vertexShader: `
      uniform float power,h;
      varying vec2 st;
      void main(){
        st=uv;
        vec3 pos=position;
        pos.y+=4.*(h+1.811*power)*uv.x*(1.-uv.x);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: `
      uniform float power,seconds;
      uniform vec3 hue;
      varying vec2 st;
      void main(){
        float flow=cos(63.*(st.x-seconds*.94)+7.*st.y);
        float rim=pow(.5+.5*sin(st.y*13.),3.);
        vec3 rgb=mix(vec3(.062,.376,.547),hue,power*.77);
        gl_FragColor=vec4(rgb*(.815+.165*flow)+(.311+.429*rim)*vec3(.88,.939,1.),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const stream = new T.Mesh(geo, mat)
  stream.position.set(centerX, 0, poolZ)
  geo.boundingSphere = new T.Sphere(path.getPoint(0.5).add(new T.Vector3(0, 1.65, 0)), 3.66)
  m.scene.add(stream)
}

function spray(m: ScienceCenter, clock: Scalar) {
  const points: number[] = [],
    noise: number[] = []
  for (const s of [-1, 1])
    for (const [x, z] of [
      [0.57, 3.063],
      [3.853, 1.64],
      [3.499, -2.17],
    ]) {
      for (let j = 0; j < 85; j++) {
        points.push(x * s, 0.469, z)
        noise.push(m.random() * tau, m.random(), m.random())
      }
      m.ring([x * s, 0.49, z], 0.238, 0.013, 0x8feeff, 'light', true, 21)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(noise, 3))
  const mist = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { seconds: clock },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
      attribute vec3 seed;
      uniform float seconds;
      varying float alpha;
      void main(){
        float t=fract(seed.y+seconds*(1.7+.47*seed.z));
        vec3 p=position;
        p.xz+=vec2(sin(seed.x),cos(seed.x))*t*(.11+seed.z*.411);
        p.y+=(.253+1.1*seed.z)*t*(1.-t);
        alpha=(1.-t)*.861;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(19./max(.1,-eye.z),1.,10.);
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      varying float alpha;
      void main(){
        gl_FragColor=vec4(.511,.966,1.,alpha*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));
      }`,
    }),
  )
  mist.position.set(centerX, 0, poolZ)
  m.scene.add(mist)
}

function dial(m: ScienceCenter, s: number, clock: Scalar) {
  const hue = color[s < 0 ? 0 : 1]
  const angle = switchAngle * s
  const power = { value: 0 }
  const wheel = new T.Group()
  wheel.position.set(centerX + Math.sin(angle) * 5.294, 1.065, poolZ + Math.cos(angle) * 5.294)
  wheel.rotation.y = angle
  m.scene.add(wheel)
  const rim = new T.Mesh(new T.TorusGeometry(0.223, 0.031, 10, 32), new T.MeshBasicMaterial({ color: hue }))
  const axis = new T.Mesh(new T.CylinderGeometry(0.021, 0.021, 0.421, 9), new T.MeshPhongMaterial({ color: steel }))
  const cross = axis.clone()
  cross.rotation.z = pi / 2
  const handle = new T.Mesh(new T.SphereGeometry(0.058, 12, 7), new T.MeshPhongMaterial({ color: amber }))
  handle.position.set(0, 0.22, 0.054)
  wheel.add(rim, axis, cross, handle)

  m.at([0, 0, 0], angle, () => {
    m.shadow(0, 0.018, 5.117, 1.482, 1.294)
    m.box([0, 0.432, 4.921], [0.778, 0.859, 0.537], ink)
    m.box([0, 0.757, 4.928], [0.753, 0.038, 0.541], hue, 'light')
    m.rod([0, 1.047, 4.689], [0, 1.047, 5.18], 0.339, 0x2d4861, 'paint', 0.332, 26)
    m.rod([0, 1.063, 5.178], [0, 1.063, 5.36], 0.065, steel)
    m.box([0, 0.518, 5.21], [0.75, 0.231, 0.06], ink)
    m.sign([0, 0.518, 5.242], 0.728, 0.213, 'WATER JETS', 'Stand on the circle', '#142948', '#fefdfb')
    m.ring([0, 0.012, switchDistance], 0.748, 0.023, hue, 'light', true, 40)
    for (let j = 0; j < 12; j++)
      m.at([0, 0, switchDistance], (j * tau) / 12, () => {
        m.box([0, 0.016, 0.661], [0.037, 0.012, 0.096], hue, 'light')
      })
  })
  arc(m, clock, power, [s * 2.12, 1.222, 3.942], [-s * 0.57, 0.467, 3.063], 0.811, hue)
  arc(m, clock, power, [s * 2.171, 1.212, 3.939], [s * 3.853, 0.467, 1.64], 1.081, hue)
  arc(m, clock, power, [s * 4.542, 0.966, 0.214], [s * 3.499, 0.467, -2.17], 1.513, hue)
  for (const [x, y, z] of [
    [2.142, 1.21, 3.94],
    [4.542, 0.966, 0.214],
  ]) {
    m.rod([s * x, 0.387, z], [s * x, y + 0.022, z], 0.159, 0xbb6320, 'brass', 0.099)
    m.ring([s * x, y, z], 0.139, 0.029, hue, 'light', true, 17)
  }

  return (dt: number, x: number, z: number) => {
    const active = nearDial(x, z) && (x - centerX) * s > 0
    power.value = T.MathUtils.damp(power.value, active ? 1 : 0, 2.75, dt)
    wheel.rotation.z = power.value * s * tau * 0.811
  }
}

export function water(m: ScienceCenter) {
  const clock = { value: 0 }
  m.scene.add(surface(false, clock), surface(true, clock))
  m.rod([0, 0, 0], [0, 0.389, 0], poolRadius, 0x253857, 'paint', poolRadius, 88)
  for (const [y, radius, gauge, hue] of [
    [0.155, 4.84, 0.033, 0x18aacd],
    [0.362, 4.81, 0.105, 0x3c4d65],
    [0.536, 4.769, 0.129, 0x455e79],
    [0.83, 4.836, 0.026, 0x8194ad],
  ]) {
    m.ring([0, y, 0], radius, gauge, hue, y < 0.2 ? 'light' : 'paint', true, 88)
  }
  for (let j = 0; j < 33; j++)
    m.at([0, 0, 0], (j * tau) / 33, () => {
      m.rod([0, 0.19, 4.82], [0, 0.836, 4.82], 0.026, steel, 'paint', 0.026, 7)
    })
  spray(m, clock)
  const dials = [dial(m, -1, clock), dial(m, 1, clock)]
  return (dt: number, x: number, z: number) => {
    clock.value += dt
    for (const update of dials) update(dt, x, z)
  }
}
