import * as T from 'three'
import { type Clock, tau } from './hall'
import { print } from './art'

// Hand-set stage backdrop, animated in the fragment shader like a modular LED wall.
function screen(scene: T.Scene, clock: Clock) {
  const art = print(1536, 768, (c, w, h) => {
    c.fillStyle = 'black'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = 'italic 1000 196px Arial,sans-serif'
    c.fillText('NIGHT', w / 2 - 99, 309, 1210)
    c.fillText('SIGNAL', w / 2 + 93, 472, 1210)
    c.fillRect(194, 377, 141, 8)
    c.fillRect(1199, 243, 148, 8)
    c.font = '600 30px Arial,sans-serif'
    c.fillText('L I V E    •    C O L U M B U S', w / 2, 571)
  })
  const logo = new T.CanvasTexture(art)
  logo.anisotropy = 4
  const mat = new T.ShaderMaterial({
    uniforms: { ...clock, logo: { value: logo } },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
     varying vec2 v;
     uniform float beat;
     uniform sampler2D logo;
     uniform vec3 left,right;
     void main(){
       vec2 q=(v-.5)*vec2(2.,1.);
       float a=atan(q.y,q.x);
       float r=length(q);
       float phi=beat*1.5707963;
       float t=mod(beat,32.);
       vec3 hue=mix(left,right,smoothstep(-.72,.72,q.x+sin(phi*.5)*.26));
       float glow=exp(-5.*abs(r-.37));
       float arc=1.-smoothstep(.007,.014,abs(r-.411-.025*sin(7.*a+phi)));
       float loop=pow(.5+.5*cos(71.*r-phi+2.65*sin(5.*a+phi*.4)),6.);
       float fan=smoothstep(.31,.63,r)*pow(.5+.5*cos(27.*a+6.*sin(2.*r+phi*.25)),14.);
       vec3 sky=vec3(.009,.006,.029)+hue*(.38*glow+.28*loop*smoothstep(.26,.41,r)+.84*arc+.45*fan);
       float line=abs(q.y+.312-.026*sin(q.x*22.+phi)-.021*sin(q.x*13.+phi*.5));
       sky+=hue*.27*exp(-28.*line);
       float stars=smoothstep(.995,.999,fract(sin(dot(floor(q*vec2(121.,91.)),vec2(55.66,13.386)))*813.54));
       sky+=hue*stars*.28;
       float label=texture2D(logo,v).r;
       float animated=smoothstep(20.,23.,t)*(1.-smoothstep(29.,31.,t));
       vec3 c=mix(sky,vec3(.99,.92,.78)+hue*.42,label);
       c=mix(c,mix(right,left,fract(r*4.+beat*.125))*(.14+glow+loop+.36*arc),animated);
       vec2 cell=v*vec2(412.,206.);
       float grid=.83+.17*sin(cell.x*6.283)*sin(cell.y*6.283);
       c*=mix(grid,.91,smoothstep(.34,.83,fwidth(cell.x)));
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
     }`,
  })
  const face = new T.Mesh(new T.PlaneGeometry(8.48, 4.64), mat)
  face.position.set(0, 4.683, -4.66)
  scene.add(face)
}

// Tapered light volumes use a smooth transverse density profile and falloff
// along each beam. Depth testing leaves silhouettes in front of the shafts.
function heads(scene: T.Scene, count: number) {
  const geo = new T.CylinderGeometry(0.074, 1, 1, 28, 1, true)
  geo.translate(0, -0.5, 0)
  const mat = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.BackSide,
    vertexShader: `
     varying vec3 p,axis,color;
     varying float along;
     void main(){
       mat4 m=modelMatrix*instanceMatrix;
       axis=normalize(m[1].xyz);
       p=(m*vec4(position,1.)).xyz;
       color=instanceColor;
       along=-position.y;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
     varying vec3 p,axis,color;
     varying float along;
     void main(){
       vec3 n=normalize(cross(dFdx(p),dFdy(p)));
       vec3 view=normalize(cameraPosition-p);
       float dotV=abs(dot(view,axis));
       float width=abs(dot(n,view))/max(.28,sqrt(max(0.,1.-dotV*dotV)));
       float beam=smoothstep(.0,.72,width)*(.76+.26*width);
       float fade=1.-smoothstep(.49,1.,along);
       float intensity=beam*fade*(.18+.96*exp(-10.*along));
       float approach=smoothstep(.22,1.7,length(cameraPosition-p));
       gl_FragColor=vec4(color,.81*intensity*approach);
       #include <colorspace_fragment>
     }`,
  })
  const cones = new T.InstancedMesh(geo, mat, count)
  cones.frustumCulled = false
  const lens = new T.InstancedMesh(new T.SphereGeometry(0.117, 12, 7), new T.MeshBasicMaterial(), count)
  const haze = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;varying vec3 hue;void main(){
     v=position.xy;hue=instanceColor;
     vec4 p=modelViewMatrix*instanceMatrix[3];
     p.xy+=position.xy*vec2(4.3,3.4);
     gl_Position=projectionMatrix*p;
   }`,
      fragmentShader: `varying vec2 v;varying vec3 hue;void main(){
     float f=length(v);
     float a=exp(-11.*f)+.48*exp(-150.*abs(v.y)-7.*abs(v.x));
     gl_FragColor=vec4(hue,a);
     #include <colorspace_fragment>
   }`,
    }),
    count,
  )
  haze.frustumCulled = false
  lens.frustumCulled = false
  scene.add(cones, lens, haze)
  const axis = new T.Vector3(0, -1, 0),
    q = new T.Quaternion(),
    scale = new T.Vector3(),
    direction = new T.Vector3(),
    m = new T.Matrix4()
  return (i: number, from: T.Vector3, to: T.Vector3, width: number, c: T.Color) => {
    direction.subVectors(to, from)
    const length = direction.length()
    q.setFromUnitVectors(axis, direction.normalize())
    scale.set(width, length, width)
    m.compose(from, q, scale)
    cones.setMatrixAt(i, m)
    cones.setColorAt(i, c)
    m.makeTranslation(from.x, from.y, from.z)
    lens.setMatrixAt(i, m)
    lens.setColorAt(i, c)
    m.setPosition(from.x, from.y - 0.056, from.z + 0.19)
    haze.setMatrixAt(i, m)
    haze.setColorAt(i, c)
    if (i === count - 1) {
      for (const mesh of [lens, haze, cones]) {
        mesh.instanceMatrix.needsUpdate = true
        mesh.instanceColor!.needsUpdate = true
      }
    }
  }
}

function dust(scene: T.Scene, clock: Clock) {
  const coords = []
  for (let i = 0; i < 1250; i++) {
    const rand = (n: number) => Math.sin(i * n + 11) * 0.5 + 0.5
    coords.push((rand(397.31) - 0.5) * 17, 1.41 + rand(52.2) * 8.3, rand(273.043) * 11 - 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const m = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: clock,
    vertexShader: `uniform float beat;uniform vec3 left,right;varying vec3 color; void main(){
     vec3 p=position;
     p.x+=.4*sin(p.z*2.4+beat*.186);
     p.y+=.27*cos(beat*.27+p.x);
     vec4 eye=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*eye;
     color=mix(left,right,step(0.,p.x));
     gl_PointSize=clamp(21./max(1.,-eye.z),.82,3.);
   }`,
    fragmentShader: `varying vec3 color;void main(){gl_FragColor=vec4(color,.31);}`,
  })
  scene.add(new T.Points(g, m))
}

const palette = [
  [0x36daff, 0xff4166],
  [0x9659ff, 0xff9c35],
  [0xff3758, 0x31dcf8],
  [0x447cff, 0xf04ffc],
  [0x5c85ff, 0xfac486],
  [0x56f0b5, 0x408bff],
  [0xff7f39, 0xcf388e],
  [0x6e65ff, 0x45dbee],
].map((pair) => pair.map((c) => new T.Color(c)))

export function show(scene: T.Scene, clock: Clock) {
  screen(scene, clock)
  dust(scene, clock)
  const aim = heads(scene, 16)
  const from = new T.Vector3(),
    to = new T.Vector3(),
    c = new T.Color()
  return (beat: number) => {
    const phase = (beat / 8) % 8
    const i = Math.floor(phase),
      t = T.MathUtils.smoothstep(phase - i, 0.69, 1)
    clock.beat.value = beat
    const left = clock.left.value.copy(palette[i][0]).lerp(palette[(i + 1) % 8][0], t)
    const right = clock.right.value.copy(palette[i][1]).lerp(palette[(i + 1) % 8][1], t)
    const theta = (beat * tau) / 16,
      spread = Math.cos(theta * 0.5)
    for (let k = 0; k < 8; k++) {
      const x = k - 3.5
      from.set(x * 1.654, 7.22, 0.614)
      const z = 8.2 + 4.1 * Math.cos(theta + x * 0.78)
      const target = clock.spill.value[k]
      target.set(1.85 * x * spread + 3.67 * Math.sin(theta + 0.53 * x), 0, z)
      c.copy(k % 2 ? right : left).lerp(k < 4 ? left : right, 0.34)
      aim(k, from, target, 1.22 + 0.36 * Math.cos(theta + x * 0.8), c)
      from.set(x * 1.33, 1.59, -3.85)
      to.set(x * 1.91 - 2.66 * Math.sin(theta + x * 0.61), 8.9, 1.53 + Math.sin(theta - x * 0.23))
      c.copy(x < 0 ? left : right)
      aim(k + 8, from, to, 0.69 + 0.19 * Math.cos(theta + x), c)
    }
  }
}
