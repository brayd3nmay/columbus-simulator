import * as T from 'three'

export type Point = [number, number, number]
export const pi = Math.PI,
  tau = pi * 2
export const gold = 0xd89949,
  brass = 0xab692a,
  glint = 0xffd786,
  bronze = 0x5e3021,
  ivory = 0xf4d1a0
const metal = new Set([gold, brass, glint, bronze])
const tint = new T.Color()

// Packed linear vertex colour plus a response value (metal, diffuse, or self-lit).
class Batch {
  points: number[] = []
  indices: number[] = []
  vertex(x: number, y: number, z: number, c: number, u: number, v: number, gain: number) {
    tint.setHex(c)
    this.points.push(
      x,
      y,
      z,
      tint.r * gain,
      tint.g * gain,
      tint.b * gain,
      gain > 1.85 ? 2 : metal.has(c) ? 1 : 0,
      u,
      v,
    )
  }
  geometry() {
    const data = new T.InterleavedBuffer(Float32Array.from(this.points), 9)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
    g.setAttribute('pigment', new T.InterleavedBufferAttribute(data, 4, 3))
    g.setAttribute('uv', new T.InterleavedBufferAttribute(data, 2, 7))
    g.setIndex(this.indices)
    return g
  }
}

// Static warm light from the cove above the audience, wall sconces, and footlights.
// Analytic area falloffs avoid building a shader with hundreds of individual bulbs.
function surface({ map, shadows, chairs }: { map?: T.Texture; shadows?: T.Texture; chairs?: boolean } = {}) {
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ornament: { value: map }, shadows: { value: shadows } },
    defines: { ...(map && { PATTERN: 1 }), ...(shadows && { SHADOWS: 1 }), ...(chairs && { CHAIRS: 1 }) },
    vertexShader: `
      attribute vec4 pigment;
      varying vec3 local;
      varying vec4 tint;
      varying vec2 tex;
      varying vec3 p;
      void main(){
        local=position;
        tint=pigment;tex=uv;
        vec4 world=vec4(position,1.);
        #ifdef USE_INSTANCING
          world=instanceMatrix*world;
          tint.rgb*=instanceColor;
        #endif
        p=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      varying vec3 local;
      varying vec4 tint;
      varying vec2 tex;
      varying vec3 p;
      uniform sampler2D ornament;
      uniform sampler2D shadows;
      float bell(float x){return 1./(1.+x*x);}
      void main(){
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        vec3 v=normalize(cameraPosition-p);
        vec3 c=tint.rgb;
        #ifdef PATTERN
          c*=texture2D(ornament,tex).rgb;
        #endif
        #ifdef SHADOWS
          vec2 roomUV=vec2(p.x+18.,p.z+step(6.,p.y)*24.)/vec2(36.,72.);
          c*=texture2D(shadows,roomUV).r;
        #endif
        vec3 toLight=vec3(0.,17.9,12.)-p;
        vec3 l=normalize(toLight);
        float d=length(toLight);
        float gap=18.-abs(p.x);
        float under=smoothstep(16.,21.,p.z)*(1.-smoothstep(5.,7.,p.y));
        float chandelier=bell(d*.064)*(1.-under);
        float wall=bell(gap*.92);
        float cove=bell((p.y-20.)*.77);
        float front=bell(p.z*.23);
        float source=max(dot(n,l),0.);
        float bounce=.16+.12*n.y+chandelier*(.12+.79*source);
        float rib=mod(p.z-6.28+2.855,5.71)-2.855;
        float lamp=bell(1.7*rib)*(bell(1.1*(p.y-4.98))+bell(1.1*(p.y-10.72)));
        float spot=bell(p.z*.43)*bell(.38*(p.y-2.));
        float vwall=smoothstep(14.,20.,p.y);
        float roof=1.-smoothstep(8.,12.,length(p.xz-vec2(0.,12.55)));
        float behind=smoothstep(41.,45.,p.z);
        float skylight=bell((p.y-21.)*.52)*roof;
        bounce+=wall*(.025+3.86*lamp)+.27*cove+.07*front+.26*skylight+.37*behind;
        bounce+=.22*max(0.,dot(n,vec3(.21,.69,-.69)));
        bounce+=1.09*spot;
        // Darkening at coves, against the rail and under the balcony.
        float arc=p.z+.009*p.x*p.x;
        float canopy=bell((arc-17.7)*3.)*bell((p.y-7.3)*1.4);
        float chamber=max(0.,1.-.67*under-.38*canopy);
        float coffers=bell((p.y-6.34)*3.)*under;
        float inset=bell((p.y-22.)*4.6)*(1.-roof);
        float shadow=.80*(1.-.63*inset);
        shadow*=1.-.46*wall*bell(rib*2.);
        bounce*=shadow*chamber;
        float practical=bell((p.y-6.06)*2.)*under*
          bell(mod(p.x+2.24,4.48)-2.24)*bell(mod(p.z-19.4+2.1,4.2)-2.1);
        bounce+=1.84*practical+.27*coffers;
        bounce+=.39*bell(rib*.65)*vwall*wall;
        // Cross-aisle sconces and a soft skirt of reflected curtain light.
        bounce+=1.72*bell(gap-1.)*bell((p.z-21.85)*.72)*bell((p.y-11.)*.84);
        bounce+=1.86*bell(gap-1.)*bell((p.z-33.6)*.72)*bell((p.y-4.)*.72);
        bounce+=.56*bell(p.z*.83)*bell((p.y-7.)*.24)*bell(p.x*.21);
        float stair=smoothstep(18.,19.,abs(p.x));
        bounce+=stair*(.28+.66*bell(21.9-abs(p.x))*bell(mod(p.z-22.88,2.4)-1.2));
        vec3 light=vec3(bounce*1.23,bounce*.95,bounce*.76)+vec3(.049,.038,.065);
        // Contact shadows along the organ wings and arch surrounds.
        float wing=bell((abs(p.x)-12.5)*.45)*smoothstep(3.,8.,p.y);
        float nearCove=bell((p.y-21.)*.95);
        float bracket=bell((p.y-15.1)*4.)*wall;
        float arch=.86+.15*cos(1.1*(p.z-6.28));
        light*=1.-.4*front*wing-.45*front*nearCove;
        light*=1.-.57*bracket-.47*wall*arch*bell((p.y-14.)*.37);
        if(p.z<4.)light+=vec3(.14,.077,.03)*bell((p.y-12.)*.45);
        vec3 lit=c*light;
        if(tint.w>1.5){
          lit=c;
        }else if(tint.w>.5){
          vec3 r=reflect(-v,n);
          float glint=pow(max(0.,dot(r,l)),22.)*.53
            +pow(max(0.,dot(r,l)),85.)*1.36
            +.63*pow(abs(r.y),45.)+.47*pow(abs(r.x),47.);
          lit+=vec3(1.,.76,.45)*glint*(.17+.83*min(1.,c.r));
          lit+=c*.12;
        }else if(c.r>c.g*4.){
          lit+=vec3(.072,.012,.014)*pow(1.-max(0.,dot(n,v)),3.);
        }
        #ifdef CHAIRS
          // Wrapped seams, a bevel on the timber arm, and a small brass
          // stud on the rear of each chair all use chair-local coordinates.
          float seatTop=clamp(local.y*local.y,0.,1.);

          float rakeLight=.5+.5*cos(.78*p.x+.15*p.z);
          float wash=.5+.37*rakeLight+.2*pow(max(0.,n.y),4.);
          lit*=mix(.29,.89,seatTop)*wash;
          float edge=1.-smoothstep(.186,.248,abs(local.x));
          float crown=1.-smoothstep(.95,1.015,local.y+.18*abs(local.x));
          if(local.y>.429&&abs(local.x)<.25&&local.z>.046){
            float wood=step(.114+local.y*.115,local.z);
            float seam=smoothstep(.016,.92,min(crown,edge));
            lit*=.64+.51*seam;
            lit+=vec3(.075,.005,.009)*max(n.y,0.)*seatTop;
            lit+=vec3(.18,.043,.016)*bell((min(crown,edge)-.55)*12.);
            vec2 d=(local.xy-vec2(0.,.855))*vec2(.67,1.);
            float plate=1.-smoothstep(.016,.024,length(d));
            lit=mix(lit,vec3(.61,.29,.07),plate*wood);
          }
          lit+=vec3(.043,.004,.007)*seatTop*(1.-under*.87)*wash;
          if(local.y<.48)lit*=.67;
          if(local.x<-.245&&local.y>.589){
            float bevel=1.-smoothstep(.0,.005,abs(local.y-.641));
            lit+=vec3(.31,.165,.067)*bevel;
          }
        #endif
        gl_FragColor=vec4(lit,1.);
        #include <colorspace_fragment>
      }`,
  })
  material.addEventListener('dispose', () => {
    map?.dispose()
    shadows?.dispose()
  })
  return material
}

type UV = [number, number]
const uv00: UV = [0, 0],
  uv01: UV = [0, 1],
  uv10: UV = [1, 0],
  uv11: UV = [1, 1]

export class Studio {
  scene = new T.Scene()
  private plain = new Batch()
  private batches = new Map<T.Texture, Batch>()
  private shadows = new Map<T.Texture, T.Texture>()
  private flare: number[] = []
  private batch = this.plain
  private ox = 0
  private oz = 0
  private sine = 0
  private cosine = 1

  local(x: number, z: number, angle: number, draw: () => void) {
    this.ox = x
    this.oz = z
    this.sine = Math.sin(angle)
    this.cosine = Math.cos(angle)
    draw()
    this.ox = this.oz = this.sine = 0
    this.cosine = 1
  }

  texture(tex: T.Texture, draw: () => void) {
    if (!this.batches.has(tex)) this.batches.set(tex, new Batch())
    this.batch = this.batches.get(tex)!
    draw()
    this.batch = this.plain
  }
  shadowMap(texture: T.Texture, shadows: T.Texture) {
    this.shadows.set(texture, shadows)
  }
  private vertex(p: Point, c: number, uv: UV, gain: number) {
    const [x, y, z] = p
    this.batch.vertex(
      this.ox + x * this.cosine + z * this.sine,
      y,
      this.oz + z * this.cosine - x * this.sine,
      c,
      uv[0],
      uv[1],
      gain,
    )
  }

  quad(
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    color: number,
    gain = 1,
    top = gain,
    ua: UV = uv00,
    ub: UV = uv10,
    uc: UV = uv11,
    ud: UV = uv01,
  ) {
    const i = this.batch.points.length / 9
    this.vertex(a, color, ua, gain)
    this.vertex(b, color, ub, gain)
    this.vertex(c, color, uc, top)
    this.vertex(d, color, ud, top)
    this.batch.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  tri(a: Point, b: Point, c: Point, color: number, gain = 1, ua: UV = uv00, ub: UV = uv10, uc: UV = uv11) {
    const i = this.batch.points.length / 9
    this.vertex(a, color, ua, gain)
    this.vertex(b, color, ub, gain)
    this.vertex(c, color, uc, gain)
    this.batch.indices.push(i, i + 1, i + 2)
  }
  panel(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: number,
    gain = 1,
    top = gain,
    repeatX = 1,
    repeatY = 1,
  ) {
    const a = x - w * 0.5,
      b = x + w * 0.5
    this.quad(
      [a, y, z],
      [b, y, z],
      [b, y + h, z],
      [a, y + h, z],
      color,
      gain,
      top,
      uv00,
      [repeatX, 0],
      [repeatX, repeatY],
      [0, repeatY],
    )
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: number, gain = 1, top = gain) {
    const a = x - w * 0.5,
      b = x + w * 0.5,
      u = z - d * 0.5,
      v = z + d * 0.5
    this.panel(x, y, v, w, h, c, gain, top)
    this.panel(x, y, u, w, h, c, gain, top)
    this.quad([a, y, u], [a, y, v], [a, y + h, v], [a, y + h, u], c, gain, top)
    this.quad([b, y, u], [b, y, v], [b, y + h, v], [b, y + h, u], c, gain, top)
    this.quad([a, y, u], [b, y, u], [b, y, v], [a, y, v], c, gain)
    this.quad([a, y + h, u], [b, y + h, u], [b, y + h, v], [a, y + h, v], c, top)
  }

  // A lathed profile can represent turned gold finials, crystal beads or pilasters.
  lathe(x: number, z: number, profile: [number, number][], c: number, n = 12, gain = 1) {
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n
      for (let k = 1; k < profile.length; k++) {
        const [y, r] = profile[k - 1],
          [h, s] = profile[k]
        const p: Point = [x + r * Math.cos(a), y, z + r * Math.sin(a)],
          q: Point = [x + r * Math.cos(b), y, z + r * Math.sin(b)]
        const u: Point = [x + s * Math.cos(b), h, z + s * Math.sin(b)],
          v: Point = [x + s * Math.cos(a), h, z + s * Math.sin(a)]
        if (r === 0) this.tri(p, u, v, c, gain)
        else if (s === 0) this.tri(p, q, u, c, gain)
        else this.quad(p, q, u, v, c, gain)
      }
    }
  }

  orb(x: number, y: number, z: number, r: number, h: number, c: number, gain = 1, n = 8) {
    this.lathe(
      x,
      z,
      [
        [y - h, 0],
        [y - h * 0.48, r * 0.82],
        [y, r],
        [y + h * 0.56, r * 0.79],
        [y + h, 0],
      ],
      c,
      n,
      gain,
    )
  }

  rod(a: Point, b: Point, r: number, c: number, n = 5, gain = 1) {
    const axis = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    const side = new T.Vector3(axis.y > 0.95 || axis.y < -0.95 ? 1 : 0, 1, 0).cross(axis).normalize()
    const up = new T.Vector3().crossVectors(side, axis)
    const pt = (p: Point, i: number): Point => {
      const u = r * Math.cos((i * tau) / n),
        v = r * Math.sin((i * tau) / n)
      return [p[0] + side.x * u + up.x * v, p[1] + side.y * u + up.y * v, p[2] + side.z * u + up.z * v]
    }
    for (let i = 0; i < n; i++) this.quad(pt(a, i), pt(a, i + 1), pt(b, i + 1), pt(b, i), c, gain)
  }

  glow(x: number, y: number, z: number, size: number, power = 1) {
    this.flare.push(
      this.ox + x * this.cosine + z * this.sine,
      y,
      this.oz + z * this.cosine - x * this.sine,
      size,
      power,
    )
  }

  instances(geometry: Studio, poses: { matrix: T.Matrix4; gain: number }[]) {
    const mesh = new T.InstancedMesh(geometry.plain.geometry(), surface({ chairs: true }), poses.length)
    poses.forEach(({ matrix, gain }, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tint.setScalar(gain))
    })
    this.scene.add(mesh)
  }

  finish() {
    this.scene.background = new T.Color(0x150808)
    this.scene.add(new T.Mesh(this.plain.geometry(), surface()))
    for (const [tex, batch] of this.batches)
      this.scene.add(new T.Mesh(batch.geometry(), surface({ map: tex, shadows: this.shadows.get(tex) })))
    const g = new T.BufferGeometry()
    const data = new T.InterleavedBuffer(new Float32Array(this.flare), 5)
    g.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
    g.setAttribute('sizePower', new T.InterleavedBufferAttribute(data, 2, 3))
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { height: { value: 1 } },
      vertexShader: `
        attribute vec2 sizePower;
        uniform float height;
        varying float alpha;
        void main(){
          vec4 p=viewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*p;
          gl_PointSize=clamp(height*sizePower.x*projectionMatrix[1][1]/max(1.,-2.*p.z),2.,256.);
          alpha=sizePower.y;
        }`,
      fragmentShader: `
        varying float alpha;
        void main(){
          vec2 q=gl_PointCoord*2.-1.;
          float r=length(q);
          float light=exp(-6.*r)+.17*exp(-32.*min(abs(q.x),abs(q.y)))*max(0.,1.-r);
          gl_FragColor=vec4(vec3(1.,.61,.24),alpha*light);
          #include <colorspace_fragment>
        }`,
    })
    const points = new T.Points(g, m)
    points.onBeforeRender = (r) => {
      m.uniforms.height.value = r.domElement.height
    }
    this.scene.add(points)
    return this.scene
  }
}
