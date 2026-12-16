import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  ShaderMaterial,
  PlaneGeometry,
  type Scene,
} from 'three'
import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'

const flavors = {
  buckeye: [0x9d531f, 0x3e160e],
  chocolate: [0x9f4616, 0x451c0e],
  custard: [0xb66025, 0x592111],
  german: [0x521d11, 0x34110b],
  glazed: [0xbd6220, 0xf2a750],
  velvet: [0x72211c, 0xac4027],
  powdered: [0xce8841, 0xfff7eb],
  crumb: [0xb77531, 0xd69955],
  vanilla: [0x9e4116, 0xffeed9],
  old: [0x9a481d, 0xc97530],
  cruller: [0xa34c17, 0xef9639],
  devils: [0x4c1f15, 0x61271b],
  blueberry: [0x7d4736, 0xae7141],
  plain: [0x934118, 0xd38b46],
  peanut: [0xad652e, 0xedb464],
  coconut: [0xd58d4a, 0xffefe2],
  roll: [0xa35018, 0xe49137],
  maple: [0xa14d1b, 0xd6a066],
}
export type Flavor = keyof typeof flavors

// One indexed mesh per pastry shape, with a second, drippy skin for the glaze.
// Rings, filled rounds and spirals share this parametric cross section.
function bake(filled: boolean, detail: boolean, bar: boolean) {
  const pos: number[] = [],
    kinds: number[] = [],
    index: number[] = []
  const slices = detail ? 22 : 13,
    steps = detail ? 9 : 6
  for (let t = 0; t < 2; t++) {
    const start = pos.length / 3
    const count = t ? Math.ceil(steps * 0.56) : Math.ceil(steps * 0.68)
    const soften = (q: number) => (bar ? Math.sign(q) * Math.pow(Math.abs(q), 0.51) : q)
    for (let i = 0; i <= slices; i++) {
      const theta = (i / slices) * 2 * pi
      const edge = 1 + 0.032 * Math.sin(5 * theta) + 0.021 * Math.cos(8 * theta) + 0.014 * Math.sin(theta * 3)
      const drip = 0.16 * Math.sin(8 * theta) + 0.095 * Math.sin(4 * theta + 0.9) + 0.116 * Math.cos(13 * theta)
      for (let j = 0; j <= count; j++) {
        const v = j / count
        const ang = t ? drip + 0.14 + (pi - 0.19 - drip) * v : pi * 0.74 + v * pi * 1.54
        const thickness = (filled ? 0.507 : 0.3735) + (t ? 0.023 : 0)
        const radius = Math.max(0.007, ((filled ? 0.496 : 0.628) + Math.cos(ang) * thickness) * edge)
        const y =
          Math.sin(ang) * 0.47 + Math.cos(theta * 3 + 0.87) * 0.019 + Math.sin(theta * 6) * 0.014 + (t ? 0.056 : 0)
        const cap = Math.max(0, 0.46 - radius) * 0.68
        const dx = Math.cos(theta),
          dz = Math.sin(theta)
        pos.push(soften(dx) * radius, filled ? (y < 0 ? y - cap : y + cap) : y, soften(dz) * radius)
        kinds.push(t)
        const a = start + i * (count + 1) + j,
          b = a + count + 1
        if (i < slices && j < count) index.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setIndex(index)
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('icing', new Float32BufferAttribute(kinds, 1))
  geo.computeVertexNormals()
  return geo
}
const pastryVaryings = `
 varying vec3 local,normalW,positionW,tone;
 varying float glaze;
 flat varying float style;
`
function material() {
  return new ShaderMaterial({
    vertexShader:
      pastryVaryings +
      `
 attribute float icing;
 attribute vec3 frosting;
 attribute float recipe;
 void main(){
    mat3 rot=mat3(instanceMatrix);
    vec3 squared=vec3(dot(rot[0],rot[0]),dot(rot[1],rot[1]),dot(rot[2],rot[2]));
    normalW=normalize(rot*(normal/squared));
    local=position;
    glaze=icing;
    style=recipe;
    tone=mix(instanceColor,frosting,icing);
    positionW=(instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(positionW,1.);
 }`,
    fragmentShader:
      pastryVaryings +
      `
 float rand(vec3 q){
   vec3 a=fract(q*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 void main(){
   vec3 n=normalize(normalW);
   vec3 v=normalize(cameraPosition-positionW);
   vec3 ray=reflect(-v,n);
   float noise=rand(floor(local*21.));
   float sugar=rand(floor(local*41.));
   float a=atan(local.z,local.x);
   float r=length(local.xz);
   float rim=pow(1.-max(0.,dot(n,v)),2.);
   vec3 light=positionW.z<0.?vec3(1.04,.628,.477):vec3(.856,.698,.653);
   float shading=(.58+.424*n.y+.26*n.z-.127*n.x)*(.72+.28*smoothstep(.02,.66,r))*smoothstep(-.48,.119,local.y);
   vec3 color=tone*light*shading*(.77+.19*noise+.12*sugar);
   if(glaze>.5){
    if(style==4.){
      float edge=abs(abs(local.x+.054*sin(local.z*13.))-.314);
      color=mix(vec3(.315,.081,.043)*(.71+.77*noise),color,smoothstep(.083,.145,edge));
    }else if(style==1.){
      color*=1.-.79*(1.-smoothstep(.052,.139,abs(fract(r*3.3-a/6.28318)-.5)));
    }else if(style==2.){
      color*=.67+.89*noise;
      if(sugar>.78)color+=vec3(.31,.256,.184);
    }else if(style==3.){
      float drip=.048*sin(a*4.)+.021*cos(a*7.);
      float drop=smoothstep(.384+drip,.444+drip,r);
      color=mix(vec3(.76,.324,.093)*(.71+.26*noise+.09*n.y),color,drop);
    }
    float strip=exp(-(ray.y-.68)*(ray.y-.68)*49.);
    float gloss=pow(max(0.,dot(ray,normalize(vec3(.46,.8,.17)))),11.);
    color+=vec3(1.,.88,.78)*(.096*strip+.306*gloss+.065*rim)*(.25+.74*sugar)*(style==2.?.13:1.);
   }
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
 }`,
  })
}

type Cake = { pose: Matrix4; flavor: Flavor }
export class Bakery {
  private batches = new Map<number, Cake[]>()
  private shade: Matrix4[] = []
  constructor(private r: Room) {}
  // The iced bars on the lower shelf have rounded rectangular edges.
  bar(x: number, y: number, z: number, flavor: Flavor) {
    const shape = this.r.transform(x, y, z, 0.069, 0.056, 0.078)
    shape.rotateX(0.1)
    shape.rotateY(Math.sin(x * 7313 + z * 53) * 0.071)
    shape.updateMatrix()
    if (!this.batches.has(4)) this.batches.set(4, [])
    this.batches.get(4)!.push({ pose: shape.matrix, flavor })
    this.cast(x, y - 0.027, z, 0.21, 0.244)
  }
  private cast(x: number, y: number, z: number, w: number, d: number) {
    const shadow = this.r.transform(x, y, z, w, d, 1)
    shadow.rotateX(-pi / 2 + 0.1)
    shadow.updateMatrix()
    this.shade.push(shadow.matrix)
  }
  cake(x: number, y: number, z: number, flavor: Flavor, radius = 0.052, tilt = 0, filled = false, sprinkles = false) {
    const { r } = this
    const a = r.t.random() * pi * 2
    const size = radius * (0.964 + r.t.random() * 0.078)
    const full = filled || ['custard', 'roll', 'buckeye', 'vanilla', 'coconut', 'peanut', 'crumb'].includes(flavor)
    const pose = r.transform(x, y, z, size, size * (full ? 0.97 : 1), size * (0.968 + r.t.random() * 0.062))
    pose.rotateX(tilt)
    pose.rotateY(a)
    pose.updateMatrix()
    // Each of the nearer shapes has additional segments for close inspection.
    const key = (full ? 1 : 0) + (z > 0 ? 2 : 0)
    if (!this.batches.has(key)) this.batches.set(key, [])
    this.batches.get(key)!.push({ pose: pose.matrix, flavor })
    if (z > 0 && y < 1) this.cast(x, y - 0.022, z, size * 3.127, size * 3.127)
    if (sprinkles) {
      for (let i = 0; i < 33; i++) {
        const u = i * 2.43
        const rad = size * (0.48 + r.t.random() * 0.334)
        const dx = rad * Math.cos(u),
          dz = rad * Math.sin(u)
        const v = size * 0.524
        const sprinkle = r.box(
          x + dx,
          y + v * Math.cos(tilt) - dz * Math.sin(tilt),
          z + dz * Math.cos(tilt) + v * Math.sin(tilt),
          0.008,
          0.0025,
          0.0027,
          r.t.pick([0xf62633, 0xffde42, 0x39b782, 0x75d8ff, 0xf9ead2, 0xd742a7]),
          f.polish
        )
        sprinkle.rotateX(tilt)
        sprinkle.rotateY(r.t.random() * pi)
      }
    }
  }
  finish(scene: Scene) {
    const pastry = material(),
      color = new Color()
    for (const [key, batch] of this.batches) {
      const geo = bake(key % 2 === 1 || key === 4, key >= 2, key === 4)
      const frosting = new InstancedBufferAttribute(new Float32Array(batch.length * 3), 3)
      const recipe = new InstancedBufferAttribute(new Float32Array(batch.length), 1)
      const mesh = new InstancedMesh(geo, pastry, batch.length)
      batch.forEach(({ pose, flavor }, i) => {
        mesh.setMatrixAt(i, pose)
        mesh.setColorAt(i, color.set(flavors[flavor][0]))
        color.set(flavors[flavor][1]).multiplyScalar(0.9 + this.r.t.random() * 0.22)
        frosting.setXYZ(i, color.r, color.g, color.b)
        recipe.setX(
          i,
          flavor === 'maple'
            ? 4
            : flavor === 'roll'
              ? 1
              : ['coconut', 'peanut', 'crumb', 'powdered'].includes(flavor)
                ? 2
                : flavor === 'buckeye'
                  ? 3
                  : 0
        )
      })
      geo.setAttribute('frosting', frosting)
      geo.setAttribute('recipe', recipe)
      scene.add(mesh)
    }
    // Project only the actual pastry positions onto each sloping tray.
    const shadows = new InstancedMesh(
      new PlaneGeometry(),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 spot;
       void main(){
        spot=2.*uv-1.;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
       }`,
        fragmentShader: `varying vec2 spot;
       void main(){
        float fade=1.-smoothstep(.18,.965,length(spot));
        gl_FragColor=vec4(.031,.012,.003,fade*.64);
        #include <colorspace_fragment>
       }`,
      }),
      this.shade.length
    )
    this.shade.forEach((pose, i) => shadows.setMatrixAt(i, pose))
    shadows.renderOrder = -1
    scene.add(shadows)
  }
}
