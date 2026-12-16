import { CanvasTexture, PlaneGeometry, ShaderMaterial, SRGBColorSpace, UnsignedByteType } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

type Context = CanvasRenderingContext2D

// These scenes stay cached when returning outside. Scale the baked artwork down
// on touch devices to keep the complete Union texture budget below 30 MB there.
export function textureScale() {
  return matchMedia('(pointer: coarse)').matches || innerWidth < 700 ? 0.625 : 0.8125
}

export function paint(w: number, h: number, draw: (ctx: Context) => void, scale = textureScale()) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const context = canvas.getContext('2d')!
  context.scale(canvas.width / w, canvas.height / h)
  draw(context)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function bloom(c: Context, x: number, z: number, w: number, d: number, color: string) {
  c.save()
  c.translate(x, z)
  c.scale(w, d)
  const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = gradient
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

export function banner(red: boolean) {
  return paint(1024, 192, (c) => {
    const color = c.createLinearGradient(0, 0, 0, 192)
    color.addColorStop(0, red ? '#86102b' : '#28232b')
    color.addColorStop(0.35, red ? '#cd1533' : '#544f57')
    color.addColorStop(0.85, red ? '#a10e29' : '#38333c')
    color.addColorStop(1, red ? '#710e24' : '#242129')
    c.fillStyle = color
    c.fillRect(0, 0, 1024, 192)
    c.strokeStyle = '#fff8'
    c.lineWidth = 2
    for (let i = 0; i < 9; ++i) {
      c.beginPath()
      c.arc(-8, 116, 28 + i * 7, 0, 2 * Math.PI)
      c.stroke()
    }
    c.strokeRect(8, 8, 1008, 176)
    c.fillStyle = '#fff8eb'
    c.shadowBlur = 6
    c.shadowColor = '#0006'
    c.shadowOffsetY = 3
    c.textBaseline = 'middle'
    if (red) {
      c.font = 'italic 142px Georgia, serif'
      c.fillText('Ohio', 100, 104)
      c.font = 'bold 128px Arial'
      c.fillText('UNION', 413, 104)
    } else {
      c.font = 'bold 94px Arial'
      c.fillText('COLUMBUS', 100, 103)
      c.font = 'italic 95px Georgia, serif'
      c.fillText('Ohio', 717, 101)
    }
    c.fillRect(964, 30, 4, 132)
  })
}

export function sign(label: string, background: string) {
  return paint(768, 96, (c) => {
    c.fillStyle = background
    c.fillRect(0, 0, 768, 96)
    c.strokeStyle = '#f8dbafaa'
    c.lineWidth = 2
    c.strokeRect(6, 6, 756, 84)
    c.fillStyle = '#fff3d7'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 43px Georgia, serif'
    c.fillText(label, 384, 51, 686)
  })
}

function medallion(c: Context) {
  c.save()
  c.translate(512, 512)
  c.scale(128, 128)
  function disk(radius: number, color: string) {
    c.beginPath()
    c.arc(0, 0, radius, 0, 2 * Math.PI)
    c.fillStyle = color
    c.fill()
  }
  disk(3.8, '#61534d')
  disk(3.74, '#d1bb9b')
  disk(3.68, '#564641')
  disk(3.48, '#afa092')
  disk(2.76, '#eee5ce')
  disk(2.66, '#b7a898')
  for (let j = 0; j < 96; j++) {
    c.rotate(Math.PI / 48)
    c.fillStyle = '#e3d3b8'
    c.fillRect(-0.05, -3.65, 0.1, 0.14)
  }
  const text = 'OHIO UNION   •   COLUMBUS   •   '
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#fdf2da'
  c.font = '.4px Georgia'
  for (const ch of text.repeat(2)) {
    c.fillText(ch, 0, -3.13)
    c.rotate(Math.PI / text.length)
  }
  for (let j = 0; j < 8; j++) {
    c.rotate(Math.PI / 4)
    c.fillStyle = j % 2 ? '#8e7970' : '#6b5550'
    c.beginPath()
    c.moveTo(-0.3, -0.56)
    c.lineTo(0, j % 2 ? -1.78 : -2.43)
    c.lineTo(0.3, -0.56)
    c.fill()
  }
  disk(0.68, '#faf0da')
  disk(0.6, '#8d2233')
  disk(0.31, '#d8c7ad')
  c.restore()
}

// The original hall has grey terrazzo diamonds, scarlet insets and a large circular inlay.
// The floor texture also stores soft contact shadows and light cast by the glazed ends.
export function paving() {
  return paint(1024, 2048, (c) => {
    c.translate(512, 1024)
    c.scale(1024 / 24, 2048 / 56)
    c.fillStyle = '#b6a18d'
    c.fillRect(-12, -28, 24, 56)
    c.fillStyle = '#5d504b'
    c.fillRect(-6.52, -28, 13.04, 56)
    c.fillStyle = '#e8dbca'
    c.fillRect(-5.3, -28, 10.6, 56)
    for (let i = -11; i <= 11; i++) {
      const z = i * 2.65
      for (const x of [-3.975, -1.325, 1.325, 3.975]) {
        c.fillStyle = '#988f89'
        c.beginPath()
        c.moveTo(x - 1.325, z)
        c.lineTo(x, z - 1.325)
        c.lineTo(x + 1.325, z)
        c.lineTo(x, z + 1.325)
        c.fill()
        c.fillStyle = '#ab2930'
        c.fillRect(x - 0.13, z + 1.195, 0.26, 0.26)
        c.fillRect(x - 1.455, z - 0.13, 0.26, 0.26)
      }
    }
    for (const s of [-1, 1]) {
      for (const x of [5.4, 6.34]) {
        c.fillStyle = '#ede2ca'
        c.fillRect(s * x - 0.03, -28, 0.06, 56)
      }
      for (let i = -50; i < 50; i++) {
        c.strokeStyle = '#d1ba9c'
        c.lineWidth = 0.047
        c.beginPath()
        c.arc(s * 5.89, i * 0.56, 0.21, 0, 2 * Math.PI)
        c.stroke()
      }
      for (const z of [-20, 20]) {
        c.fillStyle = '#594840'
        c.fillRect(-12, z - 0.36, 24, 0.72)
        c.fillStyle = '#c9afa1'
        c.fillRect(-12, z - 0.19, 24, 0.38)
      }
    }
    for (const s of [-1, 1]) {
      bloom(c, 0, s * 27, 12, 13, '#fffae89a')
      for (const x of [-3.46, -1.17, 1.17, 3.46]) {
        c.fillStyle = '#ffedcb76'
        c.beginPath()
        c.moveTo(x - 1, s * 28)
        c.lineTo(x + 1, s * 28)
        c.lineTo(x + 3.6, s * 21)
        c.lineTo(x + 1.5, s * 21)
        c.fill()
      }
      for (let i = -26; i <= 26; i += 4) bloom(c, s * 11, i, 6, 5, '#2714108c')
      for (let z = -20; z <= 20; z += 8) {
        bloom(c, s * 6.1, z, 2.3, 2.5, '#2f1a15b0')
        bloom(c, s * 6.1, z, 1.3, 1.3, '#2f1a15cd')
      }
      for (let z = -24; z <= 24; z += 4) bloom(c, s * 8.4, z, 2.4, 2.4, '#ffdb8950')
    }
    for (let z = -19; z < -8; z++) bloom(c, -3.1, z, 3, 3, '#2b160e6a')
  })
}

export function floorMirror() {
  const resolution = textureScale()
  const floor = new Reflector(new PlaneGeometry(24, 56), {
    textureWidth: 704 * resolution,
    textureHeight: 448 * resolution,
    multisample: 0,
    clipBias: 0.002,
  })
  floor.getRenderTarget().texture.type = UnsignedByteType
  floor.rotation.x = -Math.PI / 2
  const material = floor.material as ShaderMaterial
  const surface = paving()
  const inlay = paint(1024, 1024, medallion)
  material.uniforms.inlay = { value: inlay }
  material.uniforms.surface = { value: surface }
  material.vertexShader = `
    uniform mat4 textureMatrix;
    varying vec4 projected;
    varying vec2 coord;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() {
      coord = uv;
      projected = textureMatrix * vec4(position,1.);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      #include <logdepthbuf_vertex>
    }`
  material.fragmentShader = `
    uniform sampler2D tDiffuse;
    uniform sampler2D surface;
    uniform sampler2D inlay;
    varying vec4 projected;
    varying vec2 coord;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec3 stone = texture2D(surface,coord).rgb;
      vec2 point = vec2(24.,-56.)*(coord-.5);
      vec4 medallion = texture2D(inlay, vec2(.5)+vec2(point.x,13.5-point.y)/8.);
      stone = mix(stone, medallion.rgb, medallion.a);
      float f = 1.-normalize(cameraPosition - vec3(point.x,0.,point.y)).y;
      vec2 tile = fract(point*67.);
      float grain = fract(37.215 * fract(dot(tile, vec2(25.683,91.172))))-.5;
      vec2 screen = projected.xy/projected.w;
      screen.y += .008 * grain * f;
      vec3 shine = texture2D(tDiffuse,screen).rgb;
      vec2 blur = vec2(.001, .003) * f;
      shine = .4*shine + .3*(texture2D(tDiffuse,screen-blur).rgb+texture2D(tDiffuse,screen+blur).rgb);
      gl_FragColor = vec4(stone*(.83+.065*grain)+shine*(.045+.19*f*f),1.);
      #include <colorspace_fragment>
    }`
  material.addEventListener('dispose', () => {
    surface.dispose()
    inlay.dispose()
    floor.getRenderTarget().dispose()
  })
  return floor
}
