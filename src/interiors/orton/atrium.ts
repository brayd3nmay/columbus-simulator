import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { Museum, texture, type Point } from './model'
import { cryolophosaurus } from './skeletons'

const pi = Math.PI
const bronze = 0xc39458
const quartz = 0xe5d5bc
const cream = 0xffefcf
const limestone = 0xd9cfb7
const sandstone = 0xc99472
const mahogany = 0x68361c
const molding = 0x885a44

// Mosaic floor with a darker perimeter, contact shadows and filtered colored light.
function tile(m: Museum) {
  const mat = texture(1536, 1024, (c) => {
    c.fillStyle = '#857366'
    c.fillRect(0, 0, 1536, 1024)
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 48; i++) {
        const x = i * 32,
          y = j * 32
        const d = Math.min(i, 47 - i, j, 31 - j)
        const shade = 64 + m.random() * 9
        c.fillStyle = d === 2 ? '#572f26' : d === 4 ? '#a9835c' : 'hsl(34, 19%, ' + shade + '%)'
        c.fillRect(x + 0.9, y + 0.9, 30.2, 30.2)
        if (d === 3 || (d > 4 && i % 4 === 1 && j % 4 === 1)) {
          c.fillStyle = d === 3 ? '#582816' : '#905c49'
          c.beginPath()
          const gap = d === 3 ? 1 : 5
          c.moveTo(x + 16, y + gap)
          c.lineTo(x + 32 - gap, y + 16)
          c.lineTo(x + 16, y + 32 - gap)
          c.lineTo(x + gap, y + 16)
          c.fill()
        }
      }
    const glow = (x: number, y: number, w: number, h: number, tint: string) => {
      c.save()
      c.translate(x, y)
      c.scale(w, h)
      const g = c.createRadialGradient(0, 0, 0.01, 0, 0, 1)
      g.addColorStop(0, tint)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    glow(768, 512, 400, 210, '#220b0499')
    for (let i = 0; i < 2; i++) {
      glow(i * 1536, 512, 90, 1200, '#1b100990')
      glow(768, i * 1024, 1900, 128, '#1b100994')
      glow(i * 910 + 320, 512, 390, 490, '#ffde9399')
      glow(i * 910 + 290, 512, 310, 160, '#fff4c588')
    }
  })
  m.at([0, 0, 0], 0, () => m.plane([0, 0, 0], 13.4, 8.6, mat), -pi / 2)

  // A low-resolution planar bounce keeps the floor polished without a full-size render pass.
  const floor = new Reflector(new THREE.PlaneGeometry(13.4, 8.6), {
    textureWidth: 448,
    textureHeight: 256,
    multisample: 0,
    clipBias: 0.002,
    shader: {
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform mat4 textureMatrix;
        varying vec4 projected;
        void main() {
          projected=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D tDiffuse;
        varying vec4 projected;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 st=projected.xy/projected.w;
          vec2 r=vec2(.003,.008);
          vec3 shine=texture2D(tDiffuse,st+r).rgb+texture2D(tDiffuse,st-r).rgb;
          shine+=texture2D(tDiffuse,st+vec2(r.x,-r.y)).rgb+texture2D(tDiffuse,st+vec2(-r.x,r.y)).rgb;
          gl_FragColor=vec4(shine*.25,.20);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  })
  const reflection = floor.material as THREE.ShaderMaterial
  reflection.transparent = true
  reflection.depthWrite = false
  floor.rotation.x = -pi / 2
  floor.position.y = 0.002
  floor.renderOrder = -1
  m.scene.add(floor)
}

function roseGlass(m: Museum) {
  return texture(768, 768, (c) => {
    c.translate(384, 384)
    const circle = (x: number, y: number, r: number, fill: string, stroke = '#322835', line = 4) => {
      c.beginPath()
      c.arc(x, y, r, 0, 2 * pi)
      c.fillStyle = fill
      c.fill()
      c.strokeStyle = stroke
      c.lineWidth = line
      c.stroke()
    }
    circle(0, 0, 380, '#ffce53')
    circle(0, 0, 351, '#fff5c7')
    circle(0, 0, 330, '#6caece')
    circle(0, 0, 295, '#ffe0b3')
    for (let i = 0; i < 24; i++) {
      c.rotate(pi / 12)
      c.beginPath()
      c.moveTo(-36, 280)
      c.bezierCurveTo(-55, 212, -16, 102, 0, 30)
      c.bezierCurveTo(16, 102, 55, 212, 36, 280)
      c.arc(0, 280, 36, 0, pi)
      c.fillStyle = ['#fffdda', '#f89b53', '#fffef1', '#ffd7a9'][i % 4]
      c.fill()
      c.stroke()
      circle(0, 294, 19, '#c52847')
      circle(3, 300, 9, '#ff5c80', '#f33862', 3)
      circle(0, 364, 9, '#bf274d')
    }
    circle(0, 0, 118, '#fde19d')
    for (let i = 0; i < 8; i++) {
      c.rotate(pi / 4)
      circle(0, 74, 33, '#c94246')
      circle(0, 74, 22, '#f18135')
    }
    circle(0, 0, 53, '#fffae2')
    c.globalCompositeOperation = 'source-atop'
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = i % 2 ? '#fff7df38' : '#79451616'
      c.fillRect((m.random() - 0.5) * 768, (m.random() - 0.5) * 768, 1 + m.random() * 8, 1 + m.random() * 10)
    }
  })
}

function vault(m: Museum) {
  // Segmental oak ribs along the semicircular barrel vault.
  const radius = 4.3,
    base = 3.45,
    segments = 64
  for (let i = 0; i < segments; i++) {
    const a = ((i + 0.5) * pi) / segments
    m.at(
      [0, base + Math.sin(a) * radius, Math.cos(a) * radius],
      0,
      () => {
        m.box([0, 0, 0.05], [13.4, 0.214, 0.1], 0xe0cdad, 'stone')
        if (i % 4 === 0) {
          m.box([0, 0, -0.024], [13.4, 0.102, 0.067], sandstone, 'wood')
          m.box([0, 0, -0.062], [13.4, 0.054, 0.029], molding, 'wood')
        }
      },
      -a,
    )
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.29
    for (const [r, offset, hue] of [
      [0.098, 0, sandstone],
      [0.023, 0.09, molding],
      [0.023, -0.09, molding],
    ]) {
      const pts: Point[] = []
      for (let j = 0; j <= 20; j++) {
        const a = (j * pi) / 20
        pts.push([x + offset, base + 4.225 * Math.sin(a), 4.225 * Math.cos(a)])
      }
      m.curve(pts, r, hue, 'wood', 48, 8)
    }
  }
  // Cylindrical pendant lights and carved ceiling medallions.
  for (const x of [-4.25, 0, 4.25]) {
    for (const [y, r, h] of [
      [7.52, 0.43, 0.1],
      [7.42, 0.32, 0.09],
      [7.34, 0.22, 0.08],
      [6.42, 0.245, 0.09],
      [5.62, 0.245, 0.07],
      [5.55, 0.167, 0.075],
      [5.48, 0.1, 0.08],
    ]) {
      m.rod([x, y, 0], [x, y + h, 0], r, bronze, 'brass', r, 20)
    }
    m.rod([x, 6.47, 0], [x, 7.4, 0], 0.025, bronze, 'brass')
    m.rod([x, 5.67, 0], [x, 6.43, 0], 0.225, 0xfff9d9, 'light', 0.225, 20)
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      const p = x + 0.224 * Math.cos(a),
        z = 0.224 * Math.sin(a)
      m.rod([p, 5.64, z], [p, 6.46, z], 0.008, bronze, 'brass', 0.008, 5)
    }
  }
}

function doors(m: Museum) {
  for (const side of [-1, 1]) {
    m.box([side * 0.552, 1.35, 0.056], [1.1, 2.7, 0.1], mahogany, 'wood')
    for (const y of [0.25, 0.77]) {
      m.box([side * 0.552, y, 0.12], [0.85, 0.412, 0.045], 0x482411, 'wood')
      m.box([side * 0.552, y, 0.15], [0.74, 0.34, 0.043], 0x834122, 'wood')
    }
    m.box([side * 0.552, 1.87, 0.13], [0.85, 1.31, 0.043], 0x6b4131, 'wood')
    for (const y of [1.57, 2.17]) {
      m.box([side * 0.552, y, 0.16], [0.735, 0.54, 0.03], 0x352d27)
      m.box([side * 0.552, y + 0.12, 0.18], [0.71, 0.008, 0.004], 0xb79b79)
    }
    m.rod([side * 0.135, 0.95, 0.215], [side * 0.135, 1.36, 0.215], 0.022, bronze, 'brass')
    for (const y of [0.95, 1.36]) m.rod([side * 0.135, y, 0.15], [side * 0.135, y, 0.215], 0.03, bronze, 'brass')
  }
}

function column(m: Museum, x: number, hue: number) {
  m.at([x, 0, 0.31], 0, () => {
    m.shadow(0, 0.006, 0, 1.4, 1.4)
    m.box([0, 0.59, 0], [0.57, 1.18, 0.57], limestone, 'stone')
    m.box([0, 0.08, 0], [0.65, 0.16, 0.65], 0xab9d8c, 'stone')
    m.box([0, 1.16, 0], [0.63, 0.11, 0.63], quartz, 'stone')
    for (const [y, h, r, s] of [
      [1.215, 0.064, 0.296, 0.292],
      [1.276, 0.09, 0.258, 0.179],
      [1.36, 0.041, 0.212, 0.21],
      [1.39, 1.205, 0.197, 0.173],
      [2.59, 0.052, 0.202, 0.202],
      [2.64, 0.268, 0.18, 0.339],
      [2.89, 0.04, 0.355, 0.357],
    ]) {
      m.rod([0, y, 0], [0, y + h, 0], r, h > 1 ? hue : quartz, 'stone', s, 20)
    }
    for (let j = 0; j < 9; j++) {
      m.at([0, 0, 0], (j * 2 * pi) / 9, () => {
        m.oval([0, 2.767, 0.241], [0.061, 0.117, 0.057], limestone, 'stone')
        m.oval([0, 2.843, 0.305], [0.058, 0.058, 0.06], cream, 'stone')
      })
    }
    m.box([0, 2.966, 0], [0.671, 0.091, 0.671], limestone, 'stone')
  })
}

function longWall(m: Museum, gallery: boolean) {
  for (let s = -1; s <= 1; s += 2) {
    m.box([s * 3.9, 1.7, -0.084], [5.6, 3.4, 0.168], quartz, 'stone')
    m.box([s * 3.9, 0.56, 0.074], [5.6, 1.12, 0.148], limestone, 'stone')
    m.box([s * 3.9, 1.152, 0.092], [5.6, 0.07, 0.19], quartz, 'stone')
    for (let i = 1; i <= 8; i++) m.box([s * 3.9, 0.36 * i, 0.151], [5.6, 0.009, 0.009], 0x776759, 'stone')
    // Engaged columns with a carved capital.
    for (const [x, hue] of [
      [1.61, 0xaf7654],
      [2.31, 0xdab28b],
      [4.38, 0xd5bc9f],
      [5.08, 0x935444],
      [6.32, 0xb48261],
    ]) {
      column(m, s * x, hue)
    }
    m.box([s * 1.149, 1.394, 0.065], [0.147, 2.788, 0.221], mahogany, 'wood')
    m.box([s * 3.341, 2.664, 0.117], [1.903, 0.062, 0.115], 0xffe3a6, 'light')
  }
  m.box([0, 2.92, -0.1], [2.24, 0.52, 0.24], quartz, 'stone')
  m.box([0, 2.724, 0.066], [2.45, 0.149, 0.225], mahogany, 'wood')
  for (const [y, h, d, color] of [
    [3.02, 0.09, 0.656, 0xa38a73],
    [3.203, 0.32, 0.547, quartz],
    [3.39, 0.085, 0.62, 0xd5bda0],
    [3.464, 0.048, 0.677, limestone],
    [3.519, 0.065, 0.715, quartz],
  ]) {
    m.box([0, y, d * 0.5 - 0.08], [13.4, h, d], color, 'stone')
  }
  for (const i of [-1, 1]) {
    // Repeating sandstone frieze above the paired columns.
    for (let j = 0; j < 21; j++) {
      const x = i * (1.57 + j * 0.231)
      const size = j % 2 ? 0.086 : 0.106
      m.oval([x, 3.206, 0.475], [size, size, 0.046], 0xb58d70, 'stone')
      m.oval([x, 3.206, 0.515], [size * 0.53, size * 0.53, 0.018], quartz, 'stone')
    }
  }
  m.box([0, 3.129, 0.565], [2.76, 0.493, 0.14], 0x704630, 'wood')
  m.plane(
    [0, 3.129, 0.638],
    2.72,
    0.464,
    texture(768, 130, (c) => {
      c.fillStyle = '#523628'
      c.fillRect(0, 0, 768, 130)
      c.fillStyle = '#f5dc9a'
      c.strokeStyle = '#b48a58'
      c.lineWidth = 4
      c.strokeRect(7, 7, 754, 116)
      c.font = 'bold 84px Georgia,serif'
      c.textAlign = 'center'
      c.fillText(gallery ? 'M U S E U M' : 'L I B R A R Y', 384, 94)
    }),
  )
  if (!gallery) {
    m.box([0, 1.35, -0.09], [2.21, 2.7, 0.18], mahogany, 'wood')
    doors(m)
  }
}

function endWalls(m: Museum) {
  const rose = roseGlass(m)
  for (const s of [-1, 1]) {
    m.at([6.69 * s, 0, 0], (-s * pi) / 2, () => {
      m.box([0, 3.89, -0.1], [8.6, 7.78, 0.2], quartz, 'stone')
      m.box([0, 3.5, 0.114], [8.6, 0.132, 0.272], limestone, 'stone')
      m.box([0, 2.76, 0.078], [2.75, 0.18, 0.216], mahogany, 'wood')
      doors(m)
      for (const side of [-1, 1]) {
        m.box([side * 2.745, 0.59, 0.082], [3.11, 1.18, 0.164], limestone, 'stone')
        m.box([side * 2.745, 1.179, 0.099], [3.11, 0.085, 0.21], 0xaf998a, 'stone')
        m.box([side * 1.18, 1.36, 0.09], [0.17, 2.72, 0.196], mahogany, 'wood')
        column(m, side * 3.13, 0xb68764)
      }
      for (const [x, y, r] of [
        [0, 5.76, 1.015],
        [-1.279, 4.33, 0.701],
        [1.279, 4.33, 0.701],
      ]) {
        m.rod([x, y, -0.01], [x, y, 0.1], r + 0.157, molding, 'wood', r + 0.157, 48)
        m.rod([x, y, 0.105], [x, y, 0.142], r + 0.063, bronze, 'brass', r + 0.063, 48)
        m.plane([x, y, 0.156], 2 * r, 2 * r, rose, true)
        m.rod([x, y - r, 0.166], [x, y + r, 0.166], 0.017, 0x35291e)
        m.rod([x - r, y, 0.166], [x + r, y, 0.166], 0.017, 0x35291e)
      }
      for (const r of [3.48, 3.615, 3.91]) {
        const arc = new THREE.TorusGeometry(r, 0.073, 10, 48, pi)
        m.add(arc, [0, 3.54, 0.12], [1, 1, 1], sandstone, 'stone')
      }
    })
  }
}

function display(m: Museum) {
  m.at([0, 0.535, 0], -0.161, () => cryolophosaurus(m))
  m.at([-0.73, 0, -0.105], -0.161, () => {
    m.shadow(0, 0.008, 0, 4.65, 3.1)
    m.box([0, 0.75, 0], [2.26, 1.5, 1.57], 0x211b1b, 'wood')
    m.box([0, 0.085, 0], [2.38, 0.17, 1.67], 0x322929)
    m.box([0, 1.48, 0], [2.325, 0.081, 1.63], 0x6b5442, 'brass')
    m.box([0, 1.535, 0], [2.236, 0.041, 1.558], 0x392b21)
    for (const s of [-1, 1]) {
      for (const x of [-0.9, -0.27, 0.27, 0.9]) {
        m.rod([x, 1.557, 0.625 * s], [x, 1.565, 0.625 * s], 0.047, 0xffedb5, 'light')
      }
      m.at([0, 0, s * 0.791], s > 0 ? 0 : pi, () => {
        m.plane(
          [0, 0.814, 0],
          2.08,
          1.15,
          texture(1024, 566, (c) => {
            const fill = c.createLinearGradient(0, 0, 1024, 556)
            fill.addColorStop(0, '#292d2c')
            fill.addColorStop(1, '#111c1c')
            c.fillStyle = fill
            c.fillRect(0, 0, 1024, 566)
            c.strokeStyle = '#aa8959'
            c.lineWidth = 3
            c.strokeRect(13, 13, 998, 540)
            c.fillStyle = '#e3b974'
            c.font = 'bold 25px sans-serif'
            c.fillText('O R T O N    G E O L O G I C A L    M U S E U M', 65, 90)
            c.fillStyle = '#ffefcf'
            c.font = 'italic 80px Georgia,serif'
            c.fillText('Cryolophosaurus ellioti', 65, 217)
            c.fillStyle = '#a99570'
            c.fillRect(65, 261, 890, 2)
            c.font = 'bold 26px sans-serif'
            c.fillStyle = '#f3c87b'
            c.fillText('EARLY JURASSIC      /      ANTARCTICA', 67, 331)
            c.fillStyle = '#ddd9cc'
            c.font = '28px sans-serif'
            c.fillText('The fan-shaped crest above its eyes gave this theropod', 66, 405)
            c.fillText('its name, which means “frozen crested lizard.”', 66, 454)
          }),
        )
      })
    }
  })
}

// Interpretive panels are original drawings of the environments represented inside.
function exhibitPanels(m: Museum) {
  const themes = [
    [
      'Jurassic Antarctica',
      'The Transantarctic Mountains preserve fossils from',
      'a time when forests grew on this continent.',
      '#273745',
      '#80bbd8',
    ],
    [
      'A building in layers',
      'The tower’s stones tell Ohio’s story. Look for the',
      'oldest rocks at the bottom of the tower.',
      '#542f26',
      '#d5a868',
    ],
    [
      'Orton Hall',
      'Ohio’s first purpose-built museum opened here',
      'in 1893, overlooking the Oval.',
      '#292f29',
      '#82b59b',
    ],
    [
      'Beneath the sea',
      'Ancient seas once covered Ohio. Look for shells',
      'and trilobites among the gallery displays.',
      '#223739',
      '#74beb7',
    ],
  ]
  for (const [i, theme] of themes.entries()) {
    const [name, first, second, dark, accent] = theme
    const panel = texture(768, 540, (c) => {
      c.fillStyle = dark
      c.fillRect(0, 0, 768, 540)
      const gradient = c.createLinearGradient(0, 0, 0, 306)
      gradient.addColorStop(0, dark)
      gradient.addColorStop(1, accent)
      c.fillStyle = gradient
      c.fillRect(0, 0, 768, 298)
      c.fillStyle = '#ffedcc'
      c.beginPath()
      c.arc(567, 138, 61, 0, 2 * pi)
      c.fill()
      for (let j = 0; j < 6; j++) {
        c.beginPath()
        c.moveTo(0, 308)
        for (let k = 0; k <= 48; k++) {
          const height = 115 + 28 * j + Math.sin(0.29 * k + j) * 31
          const texture = (m.random() - 0.5) * (i === 0 ? 76 : 11)
          c.lineTo(16 * k, height + texture)
        }
        c.lineTo(768, 308)
        c.fillStyle = j % 2 ? dark : accent
        c.globalAlpha = 0.44 + j * 0.089
        c.fill()
      }
      c.globalAlpha = 1
      c.fillStyle = dark
      c.fillRect(0, 294, 768, 246)
      c.fillStyle = accent
      c.fillRect(47, 325, 75, 4)
      c.fillStyle = '#fff2dc'
      c.font = 'bold 46px Georgia, serif'
      c.fillText(name, 47, 392)
      c.font = '28px Georgia, serif'
      c.fillText(first, 47, 451, 661)
      c.fillText(second, 47, 487, 661)
    })
    m.at([i % 2 === 0 ? -3.339 : 3.339, 1.938, i < 2 ? -4.3 : 4.3], i < 2 ? 0 : pi, () => {
      m.box([0, 0, 0.089], [1.366, 0.974, 0.172], 0x533126, 'wood')
      m.box([0, 0, 0.183], [1.297, 0.913, 0.023], 0xe4b582, 'brass')
      m.plane([0, 0, 0.197], 1.245, 0.878, panel)
    })
  }
}

function lampGlow(m: Museum) {
  const halo = texture(96, 96, (c) => {
    const radial = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    radial.addColorStop(0, '#fff3be88')
    radial.addColorStop(0.28, '#ffd5874d')
    radial.addColorStop(1, '#fdad5400')
    c.fillStyle = radial
    c.fillRect(0, 0, 96, 96)
  })
  const mat = new THREE.SpriteMaterial({
    map: halo,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  for (const x of [-4.25, 0, 4.25]) {
    const glow = new THREE.Sprite(mat)
    glow.scale.set(1.96, 2.47, 1)
    glow.position.set(x, 5.975, 0)
    m.scene.add(glow)
  }
}

export function atrium(m: Museum) {
  tile(m)
  vault(m)
  m.at([0, 0, -4.3], 0, () => longWall(m, true))
  m.at([0, 0, 4.3], pi, () => longWall(m, false))
  endWalls(m)
  exhibitPanels(m)
  lampGlow(m)
  display(m)
}
