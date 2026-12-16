import * as T from 'three'
import { personGeometry } from '../../pedestrians/model'
import { random } from '../../data'
import { Market } from '../market/model'
import { Hall, lighting, roomMaterial, brass, cream, steel, tar, tau, type Clock } from './hall'
import { balcony, deck, upper } from './layout'
import { top, drum, drumZ } from './stage'

const finish = `
  void main(){
    vec3 view=normalize(cameraPosition-p);
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    vec3 c=shade(pigment,n,view);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`

const pigment = `
  attribute vec2 joint;
  varying vec3 p,pigment;
  vec3 rgb(float v){return pow(mod(floor(v/vec3(65536.,256.,1.)),256.)/255.,vec3(2.2));}
  vec3 outfit(vec4 style,float dye){
    if(dye<.5)return rgb(style.x);
    if(dye<1.5)return rgb(style.y);
    if(dye<2.5)return rgb(style.z);
    if(dye<3.5)return rgb(style.w);
    if(dye<4.5)return vec3(.45,.43,.38);
    if(dye<6.5)return vec3(.014,.009,.022);
    if(dye<7.5)return rgb(style.x)*vec3(.66,.21,.17);
    return rgb(style.z)*.32;
  }
  mat2 turn(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,s,-s,c);
  }`

// Keep the distant body and retain detailed heads and hands where an audience
// member can be seen at eye height from the center aisle.
function crowdShape() {
  const position: number[] = [],
    joint: number[] = [],
    index: number[] = []
  for (const detail of [0, 1]) {
    const geo = personGeometry(detail),
      pos = geo.getAttribute('position'),
      bone = geo.getAttribute('joint')
    const faces = geo.index!,
      start = position.length / 3
    for (let i = 0; i < pos.count; i++) {
      position.push(pos.getX(i), pos.getY(i), pos.getZ(i))
      joint.push(bone.getX(i), bone.getY(i))
    }
    for (let i = 0; i < faces.count; i += 3) {
      const a = faces.getX(i),
        b = faces.getX(i + 1),
        c = faces.getX(i + 2)
      const j = Math.abs(bone.getX(a))
      if (j === 8 || j === 10) continue
      const head = j === 7 || j === 9 || (j === 0 && Math.min(pos.getY(a), pos.getY(b), pos.getY(c)) > 1.5)
      if ((head || j === 5) !== (detail === 0)) continue
      index.push(start + a, start + b, start + c)
    }
    geo.dispose()
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  shape.setAttribute('joint', new T.Float32BufferAttribute(joint, 2))
  shape.setIndex(index)
  return shape
}

export function audience(h: Hall, scene: T.Scene) {
  const rand = random(1722)
  const shape = crowdShape()
  const looks: number[] = [],
    motions: number[] = [],
    poses: T.Matrix4[] = []
  const pick = (colors: number[]) => colors[Math.floor(rand() * colors.length)]
  function fan(x: number, y: number, z: number, angle = 0) {
    looks.push(
      pick([0x864929, 0xaf683f, 0xf4c587, 0x854d38, 0xe4ab7b, 0x784334, 0xebbc92]),
      pick([0x48372b, 0xc09052, 0x292429, 0x10101a, 0x3c2015, 0x5d302c, 0xba8864]),
      pick([
        0x222337, 0x281e24, 0x4c2725, 0x2c3145, 0x313536, 0x9f2737, 0x323036, 0x3e6782, 0x814930, 0x171620,
        0x3a2832, 0xd3bfb6, 0x314e56, 0xa09280,
      ]),
      pick([0x273241, 0x51445d, 0x304966, 0x62433a, 0x131827]),
    )
    motions.push(rand() * tau, rand(), rand(), rand())
    const height = 0.895 + 0.18 * rand(),
      width = 0.83 + 0.36 * rand()
    const m = new T.Matrix4().makeRotationY(Math.PI + Math.atan2(x, z + 1) + angle + (rand() - 0.5) * 0.47)
    poses.push(m.scale(new T.Vector3(width, height, height)).setPosition(x, y, z))
  }
  for (const s of [-1, 1]) {
    for (const [start, n] of [
      [4.26, 4],
      [8.19, 6],
    ]) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < 5; j++)
          fan(s * (1.32 + j * 0.71 + (rand() - 0.5) * 0.29), 0, start + i * 0.66 + (rand() - 0.5) * 0.26)
      }
      h.plan.block(s * 2.74, start + (n - 1) * 0.33, 3.38, (n - 1) * 0.66 + 0.49)
    }
    for (const z of [2.63, 3.3, 5.61, 6.41, 7.16, 8.9, 9.68]) {
      fan(s * 7.15, balcony, z, s * 0.39)
      h.plan.block(s * 7.15, z, 0.47, 0.46, true)
    }
    for (const z of [24.31, 26.82]) {
      for (let i = 0; i < 5; i++) fan(s * (1.42 + i * 0.78), upper(z), z)
      h.plan.block(s * 2.98, z, 3.67, 0.47, true)
    }
    for (let i = 0; i < 4; i++) {
      const z = 19.84 + i * 1.53
      fan(s * 9.55, deck, z, s * 1.03)
    }
    for (let i = 0; i < 3; i++) {
      fan(s * (4.45 + 0.71 * i), deck, 14.88)
    }
    h.plan.block(s * 5.17, 14.88, 1.92, 0.48)
  }
  shape.setAttribute('style', new T.InstancedBufferAttribute(new Float32Array(looks), 4))
  shape.setAttribute('motion', new T.InstancedBufferAttribute(new Float32Array(motions), 4))
  const mat = new T.ShaderMaterial({
    uniforms: h.clock,
    side: T.DoubleSide,
    defines: { AUDIENCE: 1 },
    fragmentShader: lighting + finish,
    vertexShader:
      pigment +
      `
     uniform float beat;
     attribute vec4 style,motion;
     void main(){
       float angle=motion.x+beat*1.570796;
       float dance=sin(angle);
       float kick=.5-.5*cos(beat*6.283+motion.x*.32);
       vec3 b=position;
       float bone=abs(joint.x),dye=joint.y;
       float side=sign(joint.x);
       if(bone==9.&&motion.z<.81)b=vec3(0.,1.08,0.);
       if(bone==7.){
         float l=smoothstep(.48,.84,motion.w)*clamp(1.68-b.y,0.,.09)*2.91;
         b.y-=l;b.x*=1.+1.39*l;b.z-=.43*l;
       }
       if(bone==4.||bone==5.){
         float arm=motion.z+side*(motion.y-.5)*.69;
         float lift=smoothstep(.46,.84,arm)*(.91+.09*sin(angle*2.+side));
         float a=-.31-lift*1.87+.16*dance;
         mat2 u=turn(a),l=turn(a-.74-.42*lift);
         vec2 shoulder=vec2(1.39,0.);
         if(bone==4.)b.yz=shoulder+u*(b.yz-shoulder);
         else b.yz=shoulder+u*vec2(-.29,0.)+l*(b.yz-vec2(1.1,0.));
         b.x+=side*(.025+.051*lift);
         if(bone==5.&&motion.y>.48)dye=0.;
         if(bone==4.&&motion.y>.48&&position.y<1.23)dye=0.;
       }
       float shift=smoothstep(.17,1.76,b.y);
       b.x+=shift*(.075+.045*motion.z)*dance;
       b.y+=shift*(kick-.5)*(.012+.13*motion.z*motion.z);
       p=(modelMatrix*instanceMatrix*vec4(b,1.)).xyz;
       pigment=outfit(style,dye);
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
  })
  const crowd = new T.InstancedMesh(shape, mat, poses.length)
  poses.forEach((m, i) => crowd.setMatrixAt(i, m))
  scene.add(crowd)
  // Soft, elongated contact under each pair of shoes.
  const shadow = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,.02,.87*(1.-smoothstep(.05,.51,length(v))));}`,
    }),
    poses.length,
  )
  poses.forEach((m, i) =>
    shadow.setMatrixAt(
      i,
      m
        .clone()
        .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 0.011, 0))
        .scale(new T.Vector3(1.03, 0.87, 1)),
    ),
  )
  scene.add(shadow)
}

function guitar(clock: Clock, bass: boolean) {
  const b = new Market(roomMaterial(clock))
  const lacquer = bass ? 0x88c6b6 : 0xe04c22
  const len = bass ? 1.02 : 0.91
  for (const s of [-1, 1]) {
    b.fruit(lacquer, -0.073, s * 0.067, 0, 0.182, 0.129, 0.052)
    b.fruit(lacquer, 0.077, s * 0.077, 0, 0.103, 0.088, 0.045)
  }
  b.box(lacquer, 0, 0, 0, 0.244, 0.139, 0.079)
  b.box(cream, 0.047, 0, 0.042, 0.194, 0.111, 0.013)
  b.box(woodTint, len * 0.46, 0, 0, len - 0.13, 0.063, 0.059)
  b.box(tar, len * 0.46, 0, 0.031, len - 0.16, 0.061, 0.012)
  b.box(lacquer, len - 0.036, 0, 0, 0.16, 0.099, 0.045, b.matte, 0, 0, 0.08)
  for (let i = 0; i < 15; i++) b.box(steel, 0.156 + (i * (len - 0.31)) / 15, 0, 0.04, 0.003, 0.061, 0.003)
  for (const x of [-0.105, -0.031, 0.084]) b.box(steel, x, 0, 0.061, 0.029, 0.089, 0.013)
  for (let i = -2; i <= 2; i++) {
    b.box(cream, len * 0.47 - 0.043, i * 0.008, 0.069, len + 0.057, 0.0018, 0.002)
    b.cylinder(steel, len - 0.115 + 0.029 * (i + 2), 0.064, 0, 0.011, 0.047)
  }
  b.beam(tar, [0.112, 0.031, -0.031], [0.182, 0.392, -0.218], 0.028)
  b.beam(tar, [0.182, 0.392, -0.218], [-0.184, 0.041, -0.24], 0.044)
  return b.build()
}
const woodTint = 0xbe915d
const yDown = new T.Vector3(0, -1, 0)
function limb() {
  const upper = new T.Matrix4(),
    fore = new T.Matrix4(),
    q = new T.Quaternion()
  const head = new T.Vector3(),
    u = new T.Vector3(),
    out = new T.Vector3(),
    elbow = new T.Vector3()
  const origin = new T.Vector3(),
    offset = new T.Vector3(),
    scale = new T.Vector3()
  function pose(m: T.Matrix4, x: number, y: number, a: T.Vector3, b: T.Vector3, len: number) {
    offset.subVectors(b, a)
    scale.set(1, offset.length() / len, 1)
    q.setFromUnitVectors(yDown, offset.normalize())
    origin.set(-x, -y, 0).multiply(scale).applyQuaternion(q).add(a)
    m.compose(origin, q, scale)
  }
  function reach(side: number, bob: T.Vector3, hand: T.Vector3) {
    head.set(side * 0.21, 1.39, 0).add(bob)
    u.subVectors(hand, head)
    const d = Math.min(0.645, Math.max(0.1, u.length()))
    u.normalize()
    out.set(0.57 * side, -0.5, -0.62)
    out.addScaledVector(u, -u.dot(out)).normalize()
    const along = (d * d + 0.29 * 0.29 - 0.36 * 0.36) / (2 * d)
    elbow
      .copy(head)
      .addScaledVector(u, along)
      .addScaledVector(out, Math.sqrt(Math.max(0, 0.29 * 0.29 - along * along)))
    pose(upper, side * 0.21, 1.39, head, elbow, 0.29)
    pose(fore, side * 0.212, 1.1, elbow, hand, 0.36)
  }
  return { upper, fore, reach }
}

export function band(scene: T.Scene, clock: Clock) {
  const shape = personGeometry(0)
  const look = [
    [0xc48255, 0x261825, 0xda8020, 0x272130],
    [0xf6c091, 0x201923, 0x167e96, 0x222539],
    [0x995c3c, 0x191326, 0xede7ca, 0x202130],
    [0xe6a679, 0xad562f, 0x88246b, 0x181935],
  ]
  const positions = [
    [-2.51, top, -1.12, 0.21],
    [1.65, top, -1.29, -0.12],
    [0, drum - 0.29, drumZ - 0.29, 0.05],
    [3.58, top, -1.59, -0.1],
  ]
  // Mount dark elliptic contact shadows at shoes and kick drum.
  const shade = new T.MeshBasicMaterial({ color: 0x080916, transparent: true, opacity: 0.67, depthWrite: false })
  const shadow = new T.InstancedMesh(new T.CircleGeometry(1, 22).rotateX(-Math.PI / 2), shade, positions.length)
  positions.forEach(([x, _, z], i) => {
    const m = new T.Matrix4().makeScale(0.57, 1, 0.36)
    m.setPosition(x, i === 2 ? drum + 0.003 : top + 0.009, z)
    shadow.setMatrixAt(i, m)
  })
  scene.add(shadow)
  const players = positions.map(([x, y, z, yaw], i) => {
    const bob = new T.Vector3(),
      point = new T.Vector3()
    const arms = [limb(), limb()]
    const group = new T.Group()
    group.position.set(x, y, z)
    group.rotation.y = yaw
    const mat = new T.ShaderMaterial({
      uniforms: {
        ...clock,
        style: { value: new T.Vector4(...look[i]) },
        id: { value: i },
        sway: { value: bob },
        upper: { value: arms.map((a) => a.upper) },
        fore: { value: arms.map((a) => a.fore) },
      },
      side: T.DoubleSide,
      defines: { ARTIST: 1 },
      fragmentShader: lighting + finish,
      vertexShader:
        pigment +
        `
       uniform vec4 style;uniform vec3 sway;uniform float id,beat;
       uniform mat4 upper[2],fore[2];
       void main(){
         vec3 b=position;
         float j=abs(joint.x),d=joint.y,s=sign(joint.x);
         if(j==8.||j==10.||(j==9.&&id!=2.))b=vec3(0.,1.1,0.);
         if(j==7.){
           float curl=clamp(1.67-b.y,.0,.093)*(id==1.||id==3.?3.65:.34);
           b.y-=curl;b.z-=curl*.42;b.x*=1.+1.34*curl;
         }
         if(j==4.||j==5.){
           int k=joint.x<0.?0:1;
           mat4 arm=j==4.?upper[k]:fore[k];
           b=(arm*vec4(b,1.)).xyz;
           if(j==5.&&id!=1.)d=0.;
         }else{
           if(j>=1.&&j<=3.)b.x+=s*.162*(1.-smoothstep(.0,.89,b.y));
           if(b.y>1.5){
             b.yz=turn(.09*sin(beat*3.14+id)+.07)*(b.yz-vec2(1.51,0.))+vec2(1.51,0.);
             b.xz=turn(.2*sin(beat+.7*id))*b.xz;
           }
           b+=sway*smoothstep(.18,1.03,b.y);
         }
         pigment=outfit(style,d);
         p=(modelMatrix*vec4(b,1.)).xyz;
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
    })
    group.add(new T.Mesh(shape, mat))
    const axe = i < 2 ? guitar(clock, i === 1) : null
    if (axe) group.add(axe)
    const sticks =
      i === 2
        ? arms.map(() => {
            const stick = new T.Mesh(
              new T.CylinderGeometry(0.007, 0.01, 0.38, 6),
              new T.MeshBasicMaterial({ color: brass }),
            )
            group.add(stick)
            return stick
          })
        : []
    scene.add(group)
    return (beat: number) => {
      const pulse = Math.cos(beat * tau + i * 0.28)
      const swing = Math.sin(beat * Math.PI * 0.5 + 0.77 * i)
      bob.set(0.068 * swing, 0.027 * pulse, 0.026 * Math.cos(beat * Math.PI))
      if (axe) {
        axe.position.set(-0.099, 1.013, 0.225).add(bob)
        axe.rotation.z = 0.19 + 0.055 * swing
        axe.updateMatrix()
      }
      for (const [index, arm] of arms.entries()) {
        const s = index * 2 - 1
        if (axe) {
          if (s > 0) point.set(0.609 + 0.063 * Math.sin(beat * 1.5), 0.011, 0.055)
          else point.set(0.026, 0.054 * Math.cos(beat * tau * 2), 0.084)
          point.applyMatrix4(axe.matrix)
        } else if (i === 2) {
          const move = Math.cos(beat * Math.PI * (s > 0 ? 1 : 4))
          point.set(s * 0.32, 1.31 - 0.121 * move, 0.35)
          const stick = sticks[index]
          stick.rotation.x = 0.87 - 0.45 * move
          stick.position.set(0, 0.137, 0).applyQuaternion(stick.quaternion).add(point)
        } else {
          point.set(
            s * (0.236 + 0.104 * Math.cos(beat * 2.1)),
            1.077 + 0.026 * Math.cos(beat * tau * (1.5 + 0.5 * s)),
            0.388,
          )
        }
        arm.reach(s, bob, point)
      }
    }
  })
  return (beat: number) => {
    for (const pose of players) pose(beat)
  }
}
