import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { PI, tau, cos, sin } from './architecture'

function mosaic() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')!
  c.translate(1024, 1024)
  c.scale(100, 100)
  const paper = '#efe5d7',
    stone = '#372d31',
    green = '#374649',
    salmon = '#c37f68'
  const polar = (r: number, a: number) => [r * cos(a), r * sin(a)]
  function cut(color: string, points: number[][]) {
    c.beginPath()
    for (const [x, z] of points) c.lineTo(x, z)
    c.closePath()
    c.fillStyle = color
    c.fill()
    c.strokeStyle = '#543c3650'
    c.lineWidth = 0.009
    c.stroke()
  }
  function disc(r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.fill()
  }
  c.fillStyle = salmon
  c.fillRect(-11, -11, 22, 22)
  // Octagonal tesserae have a constant angular width and widen toward
  // the perimeter. The small squares between them show the salmon stone.
  for (let i = 0; i < 96; i++) {
    const a = (i * tau) / 96
    let r = 2.21
    for (let j = 0; j < 23; j++) {
      const end = r * (9.86 / 2.21) ** (1 / 23)
      const f = 0.292893
      const p = (x: number, y: number) => polar(r + (end - r) * x, a + (y * tau) / 96)
      cut((i + j) % 2 ? paper : stone, [
        p(0, f),
        p(f, 0),
        p(1 - f, 0),
        p(1, f),
        p(1, 1 - f),
        p(1 - f, 1),
        p(f, 1),
        p(0, 1 - f),
      ])
      r = end
    }
  }
  disc(2.21, green)
  disc(2.15, paper)
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32,
      d = PI / 32
    cut(i % 2 ? stone : salmon, [polar(2.145, a), polar(0.83, a - d), polar(0.83, a + d)])
    cut(green, [polar(0.83, a + d), polar(0.83, a - d), [0, 0]])
  }
  disc(0.93, salmon)
  disc(0.88, stone)
  disc(0.83, green)
  disc(0.78, salmon)
  disc(0.735, stone)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6,
      d = PI / 6
    cut(i % 2 ? paper : stone, [
      polar(0.31, a - d),
      polar(0.43, a - 1.4 * d),
      polar(0.72, a - 0.72 * d),
      polar(0.72, a + 0.72 * d),
      polar(0.43, a + 1.4 * d),
      polar(0.31, a + d),
    ])
  }
  disc(0.31, salmon)
  cut(
    stone,
    Array.from({ length: 6 }, (_, i) => polar(0.28, (i * tau) / 6)),
  )
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function marbleFloor() {
  // The horizon reflection uses a small, filtered render target. Mip levels
  // approximate a wax finish rather than perfectly polished glass.
  const floor = new Reflector(new T.PlaneGeometry(44, 48), {
    textureWidth: 512,
    textureHeight: 336,
    multisample: 0,
    shader: {
      uniforms: {
        color: { value: null },
        textureMatrix: { value: null },
        tDiffuse: { value: null },
        marble: { value: null },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projection;
        varying vec3 p;
        void main(){
          projection=textureMatrix*vec4(position,1.);
          p=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `
        varying vec3 p;
        varying vec4 projection;
        uniform sampler2D marble;
        uniform sampler2D tDiffuse;
        float hash(vec2 p) { return fract(52.982*fract(dot(p,vec2(.06711,.00584)))); }
        float veins(vec2 p) {
          vec2 q=floor(p), f=smoothstep(0.,1.,fract(p));
          return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
        }
        void main() {
          float radius=length(p.xz);
          vec2 tile=floor(p.xz*1.95), st=fract(p.xz*1.95);
          float joint=1.-.29*smoothstep(.487,.50,max(abs(st.x-.5),abs(st.y-.5)));
          vec3 checker=mix(vec3(.082,.043,.032),vec3(.82,.71,.57),mod(tile.x+tile.y,2.))*joint;
          vec3 marbleColor=texture2D(marble,p.xz/20.48+.5).rgb;
          vec3 base=radius<9.83?marbleColor:checker;
          float fine = veins(p.xz*128.);
          float wave = veins(p.xz*32.) + .52*veins(p.xz*65.);
          float curl = veins(p.xz*3.+.09*wave);
          float marbling=veins(vec2(1.,3.8)*p.xz+curl+wave*.04);
          float stain = smoothstep(.68,.91,1.-abs(2.*marbling-1.));
          base *= .86 + .11*curl + .09*fine - .08*stain;
          float a=mod(atan(p.z,p.x),.78539816)-.39269908;
          vec2 nearLamp=vec2(radius*sin(a),radius*cos(a)-9.26);
          float spot=1./(1.+dot(nearLamp,nearLamp)*.42);
          float ao=mix(.91,.26,smoothstep(6.3,10.35,radius));
          float plant=length(nearLamp+vec2(0.,-.59));
          ao*=.3+.7*smoothstep(.14,.68,plant);
          ao += smoothstep(10.1,12.,radius)*.24;
          vec3 light=vec3(.80,.73,.70)*ao+vec3(.73,.37,.15)*spot*ao;
          light *= mix(.34,1.,smoothstep(.1,.66,plant));
          vec3 view=normalize(cameraPosition-p);
          vec2 uv=projection.xy/projection.w+.009*vec2(marbling-.5,curl-.5)+.003*(wave-.75);
          vec3 bounce=textureLod(tDiffuse,uv,.95+.86*curl).rgb;
          float fresnel=.054+.247*pow(1.-view.y,3.);
          vec3 result=base*light+fresnel*bounce;
          gl_FragColor=vec4(result,1.);
          #include <colorspace_fragment>
        }`,
    },
  })
  const target = floor.getRenderTarget().texture
  target.generateMipmaps = true
  target.minFilter = T.LinearMipmapLinearFilter
  const material = floor.material as T.ShaderMaterial
  material.uniforms.marble.value = mosaic()
  floor.rotation.x = -PI / 2
  floor.position.x = -8.25
  return floor
}
