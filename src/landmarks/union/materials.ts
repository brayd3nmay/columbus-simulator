import * as THREE from 'three'

function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

function brickMap() {
  let seed = 317
  const random = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296
  return canvasTexture(512, 512, ctx => {
    ctx.fillStyle = '#b08970'
    ctx.fillRect(0, 0, 512, 512)
    const row = 512 / 48
    for (let i = 0; i < 48; i++) {
      for (let j = -1; j < 16; j++) {
        const u = j * 32 + (i % 2) * 16
        const y = i * row
        const r = random()
        ctx.fillStyle = `rgb(${128 + r * 61} ${64 + r * 37} ${44 + r * 25})`
        ctx.fillRect(u, y, 30.9, row - 1.1)
        ctx.fillStyle = '#fff3'
        ctx.fillRect(u, y, 30.9, .8)
        ctx.fillStyle = '#30150377'
        ctx.fillRect(u, y + row - 1.8, 30.9, 1)
      }
    }
  })
}

// The mullions are part of both maps so only the individual panes glow after dusk.
function panes(lit: boolean, doorway = false) {
  return canvasTexture(512, 512, ctx => {
    ctx.fillStyle = lit ? '#050402' : '#2b3035'
    ctx.fillRect(0, 0, 512, 512)
    const glass = ctx.createLinearGradient(0, 0, 22, 512)
    for (const [index, color] of (lit
      ? ['#ffd7a2', '#ffe7ad', '#c5916e', '#a66e50', '#8a5f49']
      : ['#b0cee0', '#7793a9', '#506477', '#465665', '#374552']).entries()) {
      glass.addColorStop(index / 4, color)
    }
    // A transom, two panes and a lower spandrel.
    const levels = doorway ? [0, 80, 475, 512] : [0, 77, 251, 438, 512]
    const pane = doorway ? 256 : 128
    for (let i = 0; i < 512/pane; i++) {
      const u = i * pane
      for (let j = 0; j < levels.length - 1; j++) {
        const y = levels[j], h = levels[j + 1] - y
        ctx.fillStyle = lit ? '#090604' : '#80878d'
        ctx.fillRect(u + 1, y + 1, pane - 5, h - 4)
        ctx.fillStyle = glass
        ctx.fillRect(u + 7, y + 7, pane - 13, h - 13)
        ctx.fillStyle = i % 2 ? '#151a2533' : '#442c110b'
        ctx.fillRect(u + 7, y + 7, pane - 13, h - 13)
        ctx.fillStyle = '#11151a55'
        ctx.fillRect(u + 7, y + 7, pane - 13, 8)
        ctx.fillRect(u + 7, y + 7, 4, h - 13)
        if (doorway && j === 1) {
          const shadow = ctx.createLinearGradient(u, 0, u+pane, 0)
          shadow.addColorStop(0,'#131420cc')
          shadow.addColorStop(.13,'#050b1800')
          shadow.addColorStop(.86,'#050b1800')
          shadow.addColorStop(1,'#131420cc')
          ctx.fillStyle = shadow
          ctx.fillRect(u+7, y+8, pane-13, h-13)
          ctx.fillStyle = '#17182344'
          ctx.fillRect(u+7, y+84, pane-13, 4)
          ctx.fillRect(u+7, y+121, pane-13, 5)
          ctx.fillRect(u+7, y+276, pane-13, 106)
          ctx.fillStyle = '#fff5d67d'
          for (let k=0; k<4; k++) ctx.fillRect(u+24+55*k, y+60, 30,3)
          ctx.fillStyle = '#151d2799'
          ctx.fillRect(u+75, y+84, 14, h-102)
          ctx.fillRect(u+172, y+84, 14, h-102)
        }
        ctx.fillStyle = lit ? '#fff9df' : '#f8efe755'
        if (j === 1) ctx.fillRect(u + 23, y + 32, 73, 6)
      }
    }
  })
}

// UVs on horizontal surfaces are projected in the building's local coordinates.
// Bake the shadows along the inner walls once, without a realtime shadow pass.
function surface(roof: boolean) {
  return canvasTexture(1024,1024, ctx => {
    ctx.translate(512,512)
    ctx.scale(8,8)
    ctx.fillStyle = roof ? '#b6afa3' : '#c7bba9'
    ctx.fillRect(-64,-64,128,128)
    ctx.fillStyle = roof ? '#3d352d20' : '#3d352d39'
    const spacing = roof ? 3.5 : 1.45
    for (let i=-64; i<64; i+=spacing) {
      ctx.fillRect(i,-64,.071,128)
      ctx.fillRect(-64,i,128,.071)
    }
    ctx.strokeStyle = '#40383565'
    ctx.shadowColor = '#201b15aa'
    ctx.shadowBlur = 12
    ctx.lineWidth = .24
    if (roof) {
      for (const rect of [
        [-3.85,-39.1,57.7,28.7],[-2.46,19.75,18.1,31.35],[-40.56,26.35,37.6,13.3],
        [8.17,-52.2,24.66,10.8],[-6.5,-5.7,60.6,15.8],[37,-49.1,11,4.2],
        [0,12.9,7.9,4.2],[-37,-30.1,7.9,4.2],
      ]) {
        ctx.fillStyle='#443b3180'
        ctx.fillRect(rect[0]+.42,rect[1]-.78,rect[2],rect[3])
        ctx.strokeRect(rect[0],rect[1],rect[2],rect[3])
      }
    } else {
      ctx.fillStyle = '#41383277'
      ctx.fillRect(51,-5.6,5.37,15.8)
      ctx.fillRect(-19,-13,6.9,26)
      ctx.fillRect(-46,-23,23,5)
      ctx.fillRect(-45,14,22,4)
      ctx.fillRect(15,22,3,31)
      ctx.fillRect(42,22,3,31)
      for (const [x,z] of [[-34,-15.4],[-44,-15.4],[-28,9.7],[-40.4,10.3],[-47,9.98],[61.5,-7],[62,11.5]]) {
        ctx.beginPath()
        ctx.arc(x,z,1.8,0,Math.PI*2)
        ctx.fill()
      }
    }
  })
}

export function finishes() {
  const paint = (options: THREE.MeshLambertMaterialParameters = {}) =>
    new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, ...options })
  const day = panes(false), night = panes(true)
  // Mipmapped standing seams keep the metal roof stable during flyovers.
  const zinc = canvasTexture(16,512, ctx => {
    ctx.fillStyle = '#747d88'
    ctx.fillRect(0,0,16,512)
    for (let y=0; y<512; y+=16) {
      ctx.fillStyle = '#5d6570'
      ctx.fillRect(0,y,16,2)
      ctx.fillStyle = '#8e99a5'
      ctx.fillRect(0,y+2,16,1)
    }
  })
  const glass = (color: number, emissiveIntensity: number) => {
    const material = paint({ map: day, emissiveMap: night, emissive: color, emissiveIntensity })
    material.userData.night = true
    return material
  }
  const spill = canvasTexture(512,512, ctx => {
    ctx.translate(256,256)
    ctx.scale(4,4)
    ctx.fillStyle = '#000'
    ctx.fillRect(-64,-64,128,128)
    for (const [x,z,rx,rz] of [[54.2,2.2,10,8],[-15.7,-6.1,8,4],[-15.9,9.9,8,4],
      [62.7,-4.92,4.5,4.5],[62.7,9.67,4.5,4.5],[-24.5,-9.4,6,6],[-24.7,8.5,6,6],
      [-37.5,-12.1,6,6],[-37.7,10.1,6,6],[-28.1,-4.9,4,4]]) {
      ctx.save()
      ctx.translate(x,z)
      ctx.scale(rx,rz)
      const glow = ctx.createRadialGradient(0,0,0,0,0,1)
      glow.addColorStop(0,'#ffd2ad')
      glow.addColorStop(.45,'#ffb97999')
      glow.addColorStop(1,'#ffb97900')
      ctx.fillStyle = glow
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
  })
  const paving = paint({ map: surface(false), emissiveMap: spill, emissive: 0xffd49c, emissiveIntensity: .34 })
  paving.userData.night = true
  const lettering = canvasTexture(512, 96, ctx => {
    ctx.font = '58px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff3d7'
    ctx.fillText('OHIO UNION', 256, 66)
  })
  const sign = paint({ map: lettering, alphaTest: .28, emissive: 0xffdcaa, emissiveIntensity: .54 })
  const light = paint({ emissive: 0xffbe68, emissiveIntensity: 2.25 })
  light.userData.night = true
  const doors = paint({ map: panes(false,true), emissiveMap: panes(true,true), emissive: 0xffd2a5, emissiveIntensity: .68 })
  doors.userData.night = true
  return {
    brick: paint({ map: brickMap() }), solid: paint(),
    glass: glass(0xffdebc, .77), shade: glass(0xc6d2ff, .27),
    sign, light, doors, zinc: paint({ map: zinc }), roof: paint({ map: surface(true) }), paving,
  }
}
