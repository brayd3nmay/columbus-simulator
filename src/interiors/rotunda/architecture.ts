import * as T from 'three'

export type Point = [number, number, number]
export const tau = Math.PI * 2
export const { cos, sin, PI } = Math
export const cream = 0xffe8c8,
  bronze = 0x79502c,
  brass = 0xecac59,
  black = 0x34252a
export const limestone = 0xcabda6,
  peach = 0xf6ac88,
  wood = 0x713d28

// Static architecture uses one indexed mesh. Each radial bay is built facing -Z
// and rotated about the center, including its lighting details.
export class Architecture {
  scene = new T.Scene()
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private glows: number[] = []
  private basis = new T.Matrix4()
  private local = new T.Matrix4()
  private transform = new T.Matrix4()
  private normal = new T.Matrix3()
  private point = new T.Vector3()
  private scale = new T.Vector3()
  private rotation = new T.Euler()
  private tint = new T.Color()
  private cube = new T.BoxGeometry()
  private cylinder = new T.CylinderGeometry(1, 1, 1, 12)
  private globe = new T.SphereGeometry(1, 10, 7)

  face(angle = 0, x = 0, z = 0) {
    this.basis.makeRotationY(-angle).setPosition(x, 0, z)
  }

  add(shape: T.BufferGeometry, color: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    this.local
      .makeRotationFromEuler(this.rotation.set(rx, ry, rz, 'YXZ'))
      .scale(this.scale.set(sx, sy, sz))
      .setPosition(x, y, z)
    this.transform.multiplyMatrices(this.basis, this.local)
    this.normal.getNormalMatrix(this.transform)
    this.tint.setHex(color)
    const start = this.positions.length / 3
    const { position, normal } = shape.attributes
    for (let i = 0; i < position.count; i++) {
      const p = this.point.fromBufferAttribute(position, i).applyMatrix4(this.transform)
      this.positions.push(p.x, p.y, p.z)
      p.fromBufferAttribute(normal, i).applyNormalMatrix(this.normal)
      this.normals.push(p.x, p.y, p.z)
      this.colors.push(this.tint.r, this.tint.g, this.tint.b)
    }
    const index = shape.index
    if (index) {
      for (let i = 0; i < index.count; i++) this.indices.push(start + index.getX(i))
    } else {
      for (let i = 0; i < position.count; i++) this.indices.push(start + i)
    }
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, roll = 0) {
    this.add(this.cube, color, x, y, z, w, h, d, 0, 0, roll)
  }

  ball(x: number, y: number, z: number, r: number, color: number, h = r, d = r) {
    this.add(this.globe, color, x, y, z, r, h, d)
  }

  post(x: number, y: number, z: number, r: number, h: number, color: number) {
    this.add(this.cylinder, color, x, y, z, r, h, r)
  }

  rod([x, y, z]: Point, [X, Y, Z]: Point, r: number, color: number) {
    const dx = X - x,
      dy = Y - y,
      dz = Z - z,
      l = Math.hypot(dx, dy, dz)
    this.add(
      this.cylinder,
      color,
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      r,
      l,
      r,
      Math.acos(dy / l),
      Math.atan2(dx, dz),
    )
  }

  // Radial section through a molding, cornice or horizontal frieze.
  profile(points: number[][], color: number, segments = 128, angle = 0, length = tau) {
    this.add(
      new T.LatheGeometry(
        points.map(([r, y]) => new T.Vector2(r, y)),
        segments,
        angle,
        length,
      ),
      color,
    )
  }

  glow(x: number, y: number, z: number, radius: number) {
    const p = this.point.set(x, y, z).applyMatrix4(this.basis)
    this.glows.push(p.x, p.y, p.z, radius)
  }

  finish() {
    const mesh = new T.BufferGeometry()
    mesh.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    mesh.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    mesh.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    mesh.setIndex(this.indices)
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      vertexShader: `
        varying vec3 p, n, tint;
        void main() {
          p = position;
          n = normal;
          tint = color;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec3 p, n, tint;
        float sq(float n) { return n*n; }
        float hash(vec2 p) {
          vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f*f*(3. - 2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                     mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
        }
        void main() {
          vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.);
          vec3 view = normalize(cameraPosition - p);
          vec3 albedo = tint;
          float y = p.y, r = length(p.xz);
          float atrium = smoothstep(19., 24., p.x);
          // Diffuse skylight, reflected warmth from the painted drum, and
          // highlights on the bronze and brass fixtures.
          vec3 key = normalize(vec3(-p.x, 34.0, -p.z));
          float zenith = smoothstep(12., 32., y);
          vec3 light = vec3(.29, .25, .26) + vec3(.66, .71, .73) * max(0.,dot(N,key));
          light += zenith * vec3(.34,.32,.29);
          light += .12 * dot(N, normalize(vec3(.57,.35,.82)));
          float ang = atan(p.z, p.x);
          float a = mod(ang, .78539816) - .39269908;
          float dx = r * sin(a), dz = r*cos(a);
          float lamp = 1. / (.25 + sq(dx*.86) + sq(y-3.12) + sq(dz-9.80));
          light += lamp * vec3(.90, .47, .19);
          float wall=1.-smoothstep(10.,12.,r);
          // Corner contact, cast cornice shadow, and directional falloff
          // in the recessed bays below each arch.
          float recess=smoothstep(9.61,10.7,r)*wall;
          float edge=1.-smoothstep(0.,.64,abs(dx));
          light *= 1.-.20*edge*smoothstep(9.6,10.5,r)*wall;
          light *= 1.-.42*recess*(1.-smoothstep(10.,13.,y));
          light *= .62+.38*smoothstep(0.,.38,y+smoothstep(16.,18.,p.x)*1.98);
          light += vec3(.22,.148,.123)*smoothstep(8.0,10.,r)*wall*smoothstep(3.,10.,y);
          float passage=smoothstep(11.2,15.,r)*(1.-smoothstep(19.,23.,p.x));
          float portal=min(abs(p.x),abs(p.z));
          light *= 1.-.29*passage;
          light += vec3(.15,.17,.24)*passage*smoothstep(16.,21.,r)/(1.+sq(portal));
          light += vec3(1.1,.5,.11)*passage/(.45+sq(portal-2.59)+sq(y-7.86)+sq(r-23.));
          light += vec3(.92,.43,.14)*passage/(.42+sq(portal-2.81)+sq(y-5.49)+sq(r-17.65));
          float stairs=smoothstep(14.85,15.46,r)*(1.-smoothstep(21.,21.94,r))*passage*(1.-smoothstep(5.,6.,y));
          light *= 1.-stairs*(.44*(1.-smoothstep(0.,.56,abs(portal-3.3)))+
            .26*(1.-smoothstep(0.,.16,abs(portal-1.78))));
          light += .19*vec3(1.,.87,.69)*passage*smoothstep(20.,23.,r);
          float edgeShade=1.-smoothstep(.0,.35,min(abs(portal-1.96),abs(portal-3.3)));
          light *= 1.-.2*passage*edgeShade*(1.-smoothstep(0.,.3,abs(y-.87*(r-15.2))));
          float trim = smoothstep(.06,.42,abs(y-10.4));
          float arch = length(vec2(r*sin(.39269908-abs(a)),max(y-10.4,0.)));
          float shade = mix(.68,1.,smoothstep(0.,.5,abs(arch-2.42)));
          shade *= mix(.66,1.,trim);
          shade *= mix(.63,1.,smoothstep(0.,.6,abs(y-13.45)));
          shade *= mix(.56,1.,smoothstep(0.,1.5,abs(y-25.1)));
          shade *= mix(.55,1.,smoothstep(-.1,1.4,y));
          light *= mix(1.,shade,smoothstep(8.,9.,r)*(1.-smoothstep(10.5,12.,r)));
          light *= 1.-.34*smoothstep(9.72,10.7,r)*(1.-smoothstep(11.,14.,r));
          // East atrium is a limestone light well with a large glazed roof.
          vec3 sun = normalize(vec3(.46,.73,-.52));
          vec3 day = vec3(.55,.60,.66) + .31*N.y + vec3(.57,.51,.41)*max(0.,dot(N,sun));
          day *= .66+.34*smoothstep(-1.8,2.,y);
          day *= .7+.3*smoothstep(0.,3.,min(18.-abs(p.z),min(abs(p.x-23.),abs(45.-p.x))));
          float underColonnade=1.-smoothstep(26.4,28.2,p.x);
          float nearBalcony=1.-smoothstep(0.,4.,18.-abs(p.z));
          day *= 1.-.42*nearBalcony-.20*underColonnade;
          day *= .57+.43*smoothstep(-1.98,-1.24,y);
          day *= 1.-.35*nearBalcony*(1.-smoothstep(0.,1.4,min(abs(y-3.78),abs(y-9.49))));
          float columns=smoothstep(.0,.7,abs(p.x-26.85))*(1.-smoothstep(.82,1.16,abs(p.x-26.85)));
          float sunwash = smoothstep(.0,.5,abs(mod(p.z-y*.4,2.25)-1.125));
          day += vec3(.37,.27,.17)*columns*sunwash*(.5+.5*N.x);
          day += vec3(.71,.47,.18)/(.5+sq(p.x-43.24)+sq(abs(p.z)-3.2)+sq(p.y-1.89));
          light = mix(light,day,atrium);
          vec2 uv = vec2(p.x+p.z*.73, p.y+p.z*.55-p.x*.23);
          float grain = noise(uv*105.)*.058 + noise(uv*7.1)*.062 + noise(uv*1.7)*.08;
          vec3 result = albedo*light*(.90+grain);
          float gold = smoothstep(.14,.42,albedo.r-albedo.g) * (1.-smoothstep(.18,.32,albedo.b));
          result += vec3(1.,.82,.52)*pow(max(0.,dot(N,normalize(key+view))),13.)*gold*.54;
          // High-output glass and the globes are encoded by separate tints.
          if (tint.r > .9999 && tint.g > .97) {
            if(tint.b<.95) {
              result=vec3(4.,2.65,1.1);
            } else {
              // Sunlit glass falls off to a soft, out-of-focus tree line.
              vec3 ray=-view;
              float t=atan(ray.z,ray.x);
              float skyline=.04+.13*noise(vec2(14.*t,0.))+.05*noise(vec2(73.*t,1.));
              float canopy=1.-smoothstep(skyline-.035,skyline+.035,ray.y);
              vec3 sky=mix(vec3(1.56,1.47,1.34),vec3(.39,.69,1.09),smoothstep(.22,1.,ray.y));
              vec3 trees=mix(vec3(.33,.43,.34),vec3(.82,.83,.63),noise(vec2(33.*t,ray.y*23.)));
              result=mix(sky,trees,canopy);
            }
          }
          gl_FragColor = vec4(result,1.);
          #include <colorspace_fragment>
        }`,
    })
    this.scene.add(new T.Mesh(mesh, material))

    const glow = new T.InstancedBufferGeometry()
    const quad = new T.PlaneGeometry()
    glow.setIndex(quad.index)
    glow.setAttribute('position', quad.getAttribute('position'))
    glow.setAttribute('center', new T.InstancedBufferAttribute(new Float32Array(this.glows), 4))
    glow.instanceCount = this.glows.length / 4
    const halos = new T.Mesh(
      glow,
      new T.ShaderMaterial({
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        vertexShader: `
        attribute vec4 center;
        varying vec2 local;
        void main(){
          local=position.xy*2.;
          vec4 pos = modelViewMatrix*vec4(center.xyz,1.);
          pos.xy += position.xy*center.w;
          pos.z += .14;
          gl_Position=projectionMatrix*pos;
        }`,
        fragmentShader: `
        varying vec2 local;
        void main(){
          float d=length(local);
          gl_FragColor=vec4(1.,.62,.18, min(.92, .038/(.022+d*d))*max(0.,1.-d));
        }`,
      }),
    )
    halos.frustumCulled = false
    this.scene.add(halos)
    return this.scene
  }
}
