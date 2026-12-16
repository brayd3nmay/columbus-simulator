import { InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, type Scene } from 'three'
import { personGeometry } from '../../pedestrians/model'
import { colors, type Theme } from './theme'

export type Guest = {
  x: number
  z: number
  yaw: number
  seat?: number
  staff: boolean
  floor?: number
  dance?: boolean
}

/** Pose the city's pedestrian mesh at table and counter height. The rig bends
 * at the hips and elbows, with an independent gaze for each visitor. */
export function patrons(scene: Scene, guests: Guest[], t: Theme) {
  const geometry = personGeometry(0)
  const poses = new InstancedBufferAttribute(new Float32Array(guests.length * 4), 4)
  const outfits = new InstancedBufferAttribute(new Float32Array(guests.length * 4), 4)
  geometry.setAttribute('pose', poses)
  geometry.setAttribute('outfit', outfits)
  const time = { value: 0 }
  const mat = new ShaderMaterial({
    uniforms: { time, exposure: { value: t.dark ? 0.67 : 1.06 } },
    vertexShader: `
      uniform float time;
      attribute vec2 joint;
      attribute vec4 pose,outfit;
      varying vec3 dye, litNormal;
      varying float y;
      mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      vec3 tone(float hex){
        return pow(mod(floor(hex/vec3(65536.,256.,1.)),256.)/255.,vec3(2.2));
      }
      void main(){
        vec3 p=position, n=normal;
        float bone=abs(joint.x), kind=joint.y;
        bool seated=pose.x>0.;
        bool dancing=pose.x<0.;
        float phase=pose.z;
        float breath=sin(time*1.55+phase);
        float shift=sin(time*.79+phase);
        float arm=sin(time*1.12+phase+joint.x);
        if(bone==10.)bone=4.;
        if(bone==8. || (bone==9. && pose.w<.5))p=vec3(0.,1.15,0.);
        if(bone==7.){
          float len=pose.y*clamp((1.659-p.y)*11.,0.,1.);
          p+=vec3(p.x*len,-len,-len*.36);
        }
        if(bone>=1. && bone<=3. && seated) {
          mat2 thigh=turn(-1.547);
          if(bone==1.){
            p.yz=vec2(.9,0.)+thigh*(p.yz-vec2(.9,0.));
            n.yz=thigh*n.yz;
          }else{
            float shin=pose.x>.55?.33:.02;
            mat2 lower=turn(shin);
            vec2 knee=vec2(.9,0.)+thigh*vec2(-.44,0.);
            if(bone==2.){
              p.yz=knee+lower*(p.yz-vec2(.46,0.));
              n.yz=lower*n.yz;
            }else p.yz+=knee+lower*vec2(-.44,0.)-vec2(.074,0.);
          }
        }
        if(bone==4. || bone==5.){
          float move=sin(time*3.23+phase);
          float stretch=dancing?-.49+.18*move:(seated?-.37:-.29);
          mat2 upper=turn(stretch+.078*arm);
          mat2 fore=turn((seated?-1.718:-1.575)+.087*arm-.19*max(0.,sin(time*.76+phase+joint.x)));
          if(dancing)fore=turn(-1.47+sin(time*3.23+phase+joint.x)*.55);
          if(bone==4.){
            p.yz=vec2(1.39,0.)+upper*(p.yz-vec2(1.39,0.));
            n.yz=upper*n.yz;
          }else{
            vec2 elbow=vec2(1.39,0.)+upper*vec2(-.29,.0);
            p.yz=elbow+fore*(p.yz-vec2(1.10,0.));
            n.yz=fore*n.yz;
          }
        }
        if(bone==0. || bone>=4.){
          float angle=.06*shift+.24*shift*smoothstep(1.43,1.55,p.y);
          mat2 spin=turn(angle);
          p.xz=spin*p.xz;
          n.xz=spin*n.xz;
          float weight=smoothstep(.9,1.39,p.y);
          if(dancing){
            p.x+=weight*.083*cos(time*3.23+phase);
            p.y+=weight*.024*sin(time*6.46+phase);
          }
          p.y+=weight*breath*.008;
          p.z+=weight*(.018*shift+(seated?.038:0.));
        }
        if(kind<.5)dye=tone(outfit.x);
        else if(kind<1.5)dye=tone(outfit.y);
        else if(kind<2.5)dye=tone(outfit.z);
        else if(kind<3.5)dye=tone(outfit.w);
        else if(kind<4.5)dye=vec3(.78,.74,.69);
        else if(kind<6.5)dye=vec3(.019,.017,.016);
        else if(kind<7.5)dye=tone(outfit.x)*vec3(.61,.34,.31);
        else dye=tone(outfit.z)*.53;
        vec4 global=instanceMatrix*vec4(p,1.);
        y=global.y;
        litNormal=normalize(mat3(instanceMatrix)*n);
        gl_Position=projectionMatrix*viewMatrix*global;
      }`,
    fragmentShader: `
      varying vec3 dye,litNormal;
      varying float y;
      uniform float exposure;
      void main(){
        vec3 n=normalize(litNormal);
        float diffuse=.58+.26*n.y+.1*n.z+.25*max(0.,dot(n,normalize(vec3(.6,.6,.32))));
        gl_FragColor=vec4(dye*vec3(1.19,.91,.76)*exposure*diffuse*(.42+.58*smoothstep(0.,1.1,y)),1.);
        #include <colorspace_fragment>
      }`,
  })
  const bodies = new InstancedMesh(geometry, mat, guests.length)
  const matrix = new Matrix4()
  for (const [i, guest] of guests.entries()) {
    const { x, z, yaw, staff, seat, floor = 0 } = guest
    const height = 0.948 + t.random() * 0.081
    const skin = t.pick([0x8b5039, 0xc7835b, 0x915a44, 0xe1a277, 0xf0b896, 0x7b4934, 0xd99b7a])
    const hair = t.pick([0x422d27, 0x2f1d1c, 0x925638, 0x56301c, 0xd19c5e, 0x201c22])
    const shirt = staff ? t.paint : t.pick([0xe8dfc7, 0xb53039, 0x383545, ...Object.values(colors)])
    outfits.setXYZW(i, skin, hair, shirt, t.pick([0x283448, 0x403336, 0x305069, 0x423c38]))
    poses.setXYZW(
      i,
      guest.dance ? -1 : (seat ?? 0),
      t.random() > 0.53 ? 0.178 : 0,
      t.random() * 14,
      staff || t.random() > 0.72 ? 1 : 0
    )
    matrix.makeRotationY(yaw)
    matrix.multiply(new Matrix4().makeScale(height, height, height))
    matrix.setPosition(x, seat ? seat - 0.815 * height : floor, z)
    bodies.setMatrixAt(i, matrix)
  }
  scene.add(bodies)
  return (dt: number) => {
    time.value += dt
  }
}
