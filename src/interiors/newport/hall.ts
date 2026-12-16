import * as T from 'three'
import { Market } from '../market/model'
import { Panels } from '../union/panels'
import { Layout } from './layout'
export type P = [number, number, number]
export const pi = Math.PI,
  tau = pi * 2
export const gold = 0xba8247,
  brass = 0xe7b777,
  copper = 0xa83e21,
  iron = 0x34333b,
  steel = 0x8995a0,
  tar = 0x171722,
  wood = 0x572e29,
  cream = 0xe3d5bf
export type Clock = ReturnType<typeof makeClock>
export const makeClock = () => ({
  beat: { value: 0 },
  left: { value: new T.Color() },
  right: { value: new T.Color() },
  spill: { value: Array.from({ length: 8 }, () => new T.Vector3()) },
})

const vertex = `
  varying vec3 p, pigment;
  void main(){
    vec4 w=vec4(position,1.);
    #ifdef USE_INSTANCING
      pigment=instanceColor;
      w=instanceMatrix*w;
    #else
      pigment=color;
    #endif
    w=modelMatrix*w;
    p=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`

// Low blue house light between pools of warm incandescent light. The direct stage
// wash, moving pools on the floor and specular glints all share the show clock.
export const lighting = `
  varying vec3 p,pigment;
  uniform float beat;
  uniform vec3 left,right;
  uniform vec3 spill[8];
  float bell(float x){return 1./(1.+x*x);}
  float grain(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711,.005837))));}
  float stripe(float x,float period){return mod(x+period*.5,period)-period*.5;}
  vec3 shade(vec3 c,vec3 n,vec3 v){
    float x=abs(p.x);
    float wall=bell((x-11.5)*.81);
    float ring=length(vec2(x,max(0.,p.z-11.34)));
    float under=(1.-smoothstep(3.55,4.24,p.y))*smoothstep(6.,7.8,ring);
    float pool=bell((p.z-1.)*.14)*(1.-.84*under);
    float front=bell((p.z+1.)*.36);
    float back=smoothstep(17.,27.,p.z);
    float pulse=.68+.32*cos(beat*3.14159);
    float rim=pow(1.-max(0.,dot(n,v)),3.);
    vec3 key=normalize(vec3(0.,7.,2.1)-p);
    vec3 bounce=mix(left,right,smoothstep(-5.,5.,p.x));
    float ceiling=smoothstep(8.,11.,p.y);
    float rib=bell(stripe(p.z-3.,4.8)*1.6);
    float sconce=wall*rib*(bell((p.y-2.9)*1.16)+bell((p.y-7.6)*1.1));
    float bal=bell((x-9.9)*1.1)*rib*bell((p.y-4.56)*1.8);
    float arch=bell(p.z*.81)*smoothstep(5.,8.,max(x,p.y));
    float entry=smoothstep(27.,31.,p.z);
    float columns=bell((x-6.7)*1.48)*bell((p.y-3.76)*2.6)*bell(stripe(p.z-3.,4.8));
    vec3 warm=vec3(1.,.53,.20), sky=vec3(.24,.35,.71);
    vec3 light=vec3(.037,.046,.081)+.031*n.y+.083*sky*max(n.y,0.);
    light+=bounce*(.234+1.31*pool)*(.32+.68*max(dot(key,n),0.))*(.48+.61*pulse);
    light+=mix(vec3(1.),bounce,.32)*front*(.16+.82*max(dot(key,n),0.));
    light+=warm*(.48*arch+3.8*sconce+.099*ceiling+.12*wall+.158*back+.28*columns);
    light+=vec3(.62,.77,1.)*bal*1.88;
    light*=1.-under*.47;
    float hot=bell((p.y-5.9)*1.24)*bell((p.z+3.79)*.94);
    light+=bounce*hot*.78;
    light*=1.-.67*ceiling*smoothstep(6.78,8.9,x);
    light*=1.-.56*bell(p.y-3.74)*wall;
    float aisle=bell((x-9.38)*.99)*smoothstep(16.,20.,p.z)*(1.-smoothstep(27.,30.,p.z));
    light+=vec3(.26,.76,.95)*aisle*bell((p.y-2.31)*1.09)*1.6;
    float lamp=bell((p.y-3.6)*.79)*bell(stripe(p.z-31.,3.16)*1.2);
    light+=entry*vec3(1.,.73,.48)*(.59+lamp+.17*n.y);
    float eye=length(cameraPosition-p);
    #ifdef AUDIENCE
      light+=vec3(1.,.84,.75)*.084+rim*bounce*.56;
      light*=.12+.76*smoothstep(.04,1.6,p.y);
    #endif
    #ifdef ARTIST
      vec3 fill=normalize(vec3(0.,5.,4.)-p);
      light+=vec3(1.,.86,.68)*(.37+max(dot(fill,n),0.)*1.18);
    #endif
    #ifdef VENUE
      float stage=bell((p.y-1.36)*7.)*front;
      if(p.y<1.42||abs(p.y-4.42)<.11){
        for(int i=0;i<8;i++){
          vec3 s=spill[i]-p;
          float power=1./(1.+s.x*s.x*.47+s.z*s.z*.25+s.y*s.y);
          light+=(i%2==0?left:right)*1.75*power*power;
        }
      }
      float deck=step(4.38,p.y)*step(p.y,4.43);
      float surface=step(p.y,.65)+deck+stage;
      if(n.y>.78&&surface>.02){
        // Scratched, worn lacquer. Elongated reflections fall toward the camera.
        float gloss=grain(floor(p.xz*vec2(157.,382.)));
        float board=stripe(p.x,.16);
        float streak=bell(board*62.)*(1.-smoothstep(.001,.08,fwidth(p.x)));
        float glossiness=(.74+.26*gloss)*(1.-streak*.39);
        vec3 r=reflect(-v,n);
        float haze=0.;
        for(int i=-2;i<=2;i++){
          vec3 l=normalize(vec3(float(i)*2.55,5.7,-.7)-p);
          float q=dot(r,l);
          haze+=pow(max(0.,q),58.)+.35*pow(max(0.,q),9.);
        }
        light*=glossiness;
        c+=.038*.15*glossiness*haze;
        c+=bounce*(.008+.042*pulse)*haze*glossiness;
        c*=1.-.46*wall-.21*under;
      }
      // Brick return at stage rear and black-painted block beneath balcony.
      if(p.z< -5.98||x>11.36&&p.y<4.){
        vec2 brick=vec2((p.z< -5.98?p.x:p.z)*4.2,p.y*9.);
        brick.x+=mod(floor(brick.y),2.)*.5;
        vec2 gap=smoothstep(vec2(.421),vec2(.498),abs(fract(brick)-.5));
        c*=.72+grain(floor(brick))*.42+.36*max(gap.x,gap.y);
      }
      if(p.z>30.95){
        vec2 uv=vec2(abs(n.y)>.5?p.x:p.y,p.z+p.x*.22);
        float vein=sin(uv.x*8.+uv.y*3.7+sin(uv.y*3.5+uv.x*9.)*.65+sin(uv.x*37.)*.11);
        c*=1.-.14*pow(abs(vein),56.);
      }
    #endif
    vec3 lit=c*light;
    vec3 r=reflect(-v,n);
    float metal=clamp(c.r*1.65,.031,1.);
    float highlight=pow(max(0.,dot(r,key)),32.);
    lit+=metal*(bounce*highlight*.54+.071*rim*sky+.21*bal+.18*arch*warm);
    lit+=.014*(rim+.03)*bounce*pool;
    lit+=mix(left,right,.5)*.007*(1.-exp(-eye*.044))*(.21+pool);
    #ifdef VENUE
      float aged=grain(floor(p.xy*vec2(153.,188.)+p.z*228.));
      lit*=.94+.12*aged;
    #endif
    return lit;
  }`

export function roomMaterial(clock: Clock) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: clock,
    defines: { VENUE: 1 },
    vertexShader: vertex,
    fragmentShader:
      lighting +
      `
    void main(){
      vec3 v=normalize(cameraPosition-p);
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      vec3 color=shade(pigment,n,v);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  })
}

export class Hall extends Market {
  readonly plan = new Layout()
  readonly lit = new T.MeshBasicMaterial()
  readonly panels = new Panels()
  readonly pos: number[] = []
  readonly dye: number[] = []
  readonly indices: number[] = []
  private pin: number[] = []
  private tint = new T.Color()
  constructor(readonly clock: Clock) {
    super(roomMaterial(clock))
  }
  face(c: number, ...points: P[]) {
    const i = this.pos.length / 3
    this.tint.setHex(c)
    const e = this.transform(0, 0, 0)
    for (const p of points) {
      const v = new T.Vector3(...p).applyMatrix4(e)
      this.pos.push(v.x, v.y, v.z)
      this.dye.push(this.tint.r, this.tint.g, this.tint.b)
    }
    for (let k = 2; k < points.length; k++) this.indices.push(i, i + k - 1, i + k)
  }
  // Continuous volume between two radial slices. Used by the horseshoe,
  // the bronze proscenium frame and the moulded ceiling medallion.
  strip(c: number, n: number, point: (i: number, edge: number) => P) {
    for (let i = 0; i < n; i++) this.face(c, point(i, 0), point(i + 1, 0), point(i + 1, 1), point(i, 1))
  }
  sign(canvas: HTMLCanvasElement, x: number, y: number, z: number, w: number, h: number, yaw = 0, pitch = 0) {
    const obj = this.panels.add(canvas)
    obj.applyMatrix4(this.transform(x, y, z, yaw, pitch))
    obj.scale.set(w, h, 1)
  }
  glow(c: number, x: number, y: number, z: number, size: number, power = 0.6) {
    const e = this.transform(x, y, z).elements
    this.tint.setHex(c)
    this.pin.push(e[12], e[13], e[14], this.tint.r, this.tint.g, this.tint.b, size, power)
  }
  lamp(c: number, x: number, y: number, z: number, r: number, size: number) {
    this.fruit(c, x, y, z, r, r, r, 0, 0, this.lit)
    this.glow(c, x, y, z + 0.06, size)
  }
  rail(a: P, b: P, height = 1.03, red = false) {
    const [x, y, z] = a,
      dx = b[0] - x,
      dy = b[1] - y,
      dz = b[2] - z
    const pt = (f: number, h: number): P => [x + f * dx, y + f * dy + h, z + f * dz]
    for (const h of [0.08, height])
      this.beam(h === height && red ? copper : steel, pt(0, h), pt(1, h), h === height ? 0.039 : 0.023)
    const n = Math.ceil(Math.hypot(dx, dz) / 0.172)
    for (let i = 0; i < n; i++) this.beam(iron, pt(i / n, 0), pt(i / n, height), i % 6 ? 0.015 : 0.038)
  }
  complete() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.dye, 3))
    g.setIndex(this.indices)
    this.group.add(new T.Mesh(g, this.matte), this.panels.mesh())
    const geo = new T.BufferGeometry()
    const data = new T.InterleavedBuffer(new Float32Array(this.pin), 8)
    geo.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
    geo.setAttribute('shade', new T.InterleavedBufferAttribute(data, 3, 3))
    geo.setAttribute('shape', new T.InterleavedBufferAttribute(data, 2, 6))
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { resolution: { value: 1 } },
      vertexShader: `uniform float resolution; attribute vec3 shade;attribute vec2 shape; varying vec4 tint;
        void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp(shape.x*resolution*projectionMatrix[1][1]/max(.1,-2.*eye.z),1.,246.);
          tint=vec4(shade,shape.y);
        }`,
      fragmentShader: `varying vec4 tint; void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float a=length(p);
        float star=exp(-45.*min(abs(p.x),abs(p.y)))*.23*(1.-smoothstep(.05,.83,a));
        gl_FragColor=vec4(tint.rgb,tint.a*(exp(-6.*a)+star));
        #include <colorspace_fragment>
      }`,
    })
    const lights = new T.Points(geo, material)
    lights.onBeforeRender = (r) => {
      material.uniforms.resolution.value = r.domElement.height
    }
    this.group.add(lights)
    return this.build()
  }
}
