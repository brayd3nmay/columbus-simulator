import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// All surfaces are drawn locally at load time. Mipmaps keep the small book
// titles, wood grain and mullions stable at the far end of the room.
function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')!
}

function surface(ctx: CanvasRenderingContext2D) {
  const t = new CanvasTexture(ctx.canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

function generator() {
  let state = 1913
  return () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296
}

export function wood() {
  const ctx = canvas(512, 512)
  const random = generator()
  const pixels = ctx.createImageData(512, 512)
  for (let y = 0, i = 0; y < 512; y++) {
    const a = y * Math.PI / 256
    const width = 5 * Math.sin(a * 2) + 3 * Math.sin(a * 5)
    for (let x = 0; x < 512; x++) {
      const t = x * Math.PI / 256
      const ring = a * 43 + width + Math.sin(2 * t + Math.sin(3 * a)) * 1.8 + Math.cos(t * 3 + a) * .6
      const value = 238 + Math.sin(ring) * 7 + Math.sin(2 * ring) * 3 + 6 * Math.sin(7 * a + Math.sin(t))
        - 20 * Math.pow(.5 * Math.cos(4 * ring) + .5, 6) + (random() - .5) * 15
      pixels.data[i++] = value
      pixels.data[i++] = value
      pixels.data[i++] = value
      pixels.data[i++] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return surface(ctx)
}

export function library() {
  const ctx = canvas(2048, 1024)
  const random = generator()
  const covers = ['#914933','#393127','#405954','#91524b','#473334','#22334e','#48433b',
    '#837346','#bab49b','#5a746d','#364152','#28202b','#803c46','#d1c093','#947b65','#715e43']
  ctx.fillStyle = '#1f1717'
  ctx.fillRect(0, 0, 2048, 1024)
  for (let row = 0; row < 8; row++) {
    let run = 0
    let cover = '', h = 0, w = 0
    for (let x = 0; x < 2048; x += w) {
      if (--run <= 0) {
        run = random() > .72 ? 3 + random() * 9 : 1
        h = Math.round(70 + 52 * random())
        w = Math.round(9 + 16 * random())
        cover = covers[Math.floor(random() * covers.length)]
      }
      const y = 128 * (row+1) - h
      ctx.fillStyle = cover
      ctx.fillRect(x, y, w - 1, h)
      ctx.fillStyle = '#f6ce8bb0'
      ctx.fillRect(x+2, y+6, w-5, 1.4)
      if (run > 1) ctx.fillRect(x+2, y+10, w-5, 1)
      for (let i = 0; i < 5; i++) {
        const length = Math.floor((w-5) * (.4 + random() * .6))
        ctx.fillRect(x + (w - length) / 2, y + 15 + i * 3, length, 1)
      }
      if (random() > .4) {
        ctx.fillStyle = '#3522269c'
        ctx.fillRect(x+1, y+h-44, w-3, 12)
        ctx.fillStyle = '#e4c48b'
        ctx.font = '7px serif'
        ctx.textAlign = 'center'
        ctx.fillText(String(Math.floor(random() * 65) + 1), x+w/2, y+h-35)
      }
      if (random() > .12) {
        ctx.fillStyle = '#e9e6dd'
        ctx.fillRect(x+1, y+h-21, w-3, 14)
        ctx.fillStyle = '#74685d'
        for (let j = 0; j < 3; j++) ctx.fillRect(x+3, y+h-18+j*3, w-7, 1)
      }
      const shine = ctx.createLinearGradient(x, 0, x + w, 0)
      shine.addColorStop(0, '#000000a0')
      shine.addColorStop(.23, '#fff9df31')
      shine.addColorStop(.5, '#ffffff05')
      shine.addColorStop(.92, '#0000004b')
      shine.addColorStop(1, '#000000bd')
      ctx.fillStyle = shine
      ctx.fillRect(x, y, w, h)
    }
    const occlusion = ctx.createLinearGradient(0, row*128, 0, (row+1)*128)
    occlusion.addColorStop(0, '#090403bb')
    occlusion.addColorStop(.26, '#00000000')
    occlusion.addColorStop(.91, '#00000000')
    occlusion.addColorStop(1, '#0b040290')
    ctx.fillStyle = occlusion
    ctx.fillRect(0, row*128, 2048, 128)
  }
  return surface(ctx)
}

export function clockFace() {
  const ctx = canvas(384, 384)
  ctx.translate(192, 192)
  ctx.fillStyle = '#fff3cf'
  ctx.fillRect(-192, -192, 384, 384)
  ctx.fillStyle = '#282222'
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(i%5 ? -1 : -3, -172, i%5 ? 2 : 6, i%5 ? 9 : 18)
    ctx.rotate(Math.PI/30)
  }
  ctx.font = 'bold 36px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 1; i <= 12; i++) ctx.fillText(String(i), Math.sin(i*Math.PI/6)*127, -Math.cos(i*Math.PI/6)*127)
  ctx.rotate(Math.PI/3)
  ctx.fillRect(-4, -155, 8, 180)
  ctx.rotate(-Math.PI*.66)
  ctx.fillRect(-6, -108, 12, 133)
  return surface(ctx)
}

export function plaque(title: string, subtitle: string) {
  const ctx = canvas(768, 192)
  ctx.fillStyle = '#362c26'
  ctx.fillRect(0, 0, 768, 192)
  ctx.strokeStyle = '#d5b988'
  ctx.lineWidth = 2
  ctx.strokeRect(8,8,752,176)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffeed3'
  ctx.font = '52px Georgia, serif'
  ctx.fillText(title, 384, 90, 704)
  ctx.font = '26px Helvetica, Arial, sans-serif'
  ctx.fillStyle = '#edd3aa'
  ctx.fillText(subtitle, 384, 143, 706)
  return surface(ctx)
}

// A soft floor lightmap covers contact shadows beneath chairs, desks, railings
// and wall cases. The canvas is packed in floor coordinates at 24 texels/m.
export function shadows(x0 = 73, z0 = 21, w = 84, d = 42) {
  const ctx = canvas(w * 24, d * 24)
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.translate(x0 * 24, z0 * 24)
  ctx.scale(24, 24)
  function cast(x: number, z: number, width: number, depth: number, strength = .22, blur = .28) {
    // Gradually expanding bands and one final blur soften the shadows.
    for (let i = 0; i < 14; i++) {
      const grow = (i - 4.5) * blur * .125
      const w = width + 2*grow, d = depth + 2*grow
      if (w <= 0 || d <= 0) continue
      ctx.fillStyle = 'rgba(32,19,17,' + strength/14 + ')'
      ctx.fillRect(x - w/2, z - d/2, w, d)
    }
  }
  function bake() {
    ctx.resetTransform()
    ctx.filter = 'blur(1px)'
    ctx.drawImage(ctx.canvas,0,0)
    const t = surface(ctx)
    t.flipY = false
    return t
  }
  return { cast, bake }
}

export function foliage(){
  const random = generator()
  const ctx = canvas(512,512)
  ctx.fillStyle = '#534535'
  ctx.fillRect(248,202,16,310)
  ctx.lineCap = 'round'
  for(let k=0; k<48; k++){
    const a = random()*Math.PI*2
    const radius = Math.sqrt(random())
    const x = 256+177*Math.cos(a)*radius, y = 194+124*Math.sin(a)*radius
    ctx.lineWidth = 2+random()*4
    ctx.strokeStyle = '#544537'
    ctx.beginPath()
    ctx.moveTo(256,327+random()*60)
    ctx.quadraticCurveTo((256+x)/2,y+78,x,y)
    ctx.stroke()
    const l = 27+(1-y/390)*21+random()*13
    for(let j=0; j<117; j++){
      const t = random()*Math.PI*2
      const r = Math.sqrt(random())
      const u = x+Math.sin(t)*r*55
      const v = y+Math.cos(t)*r*51
      const shade = l+(y-v)*.18+random()*10
      ctx.fillStyle = 'hsl(80,43%,' + shade + '%)'
      ctx.beginPath()
      ctx.arc(u,v,1.5+random()*10,0,Math.PI*2)
      ctx.fill()
    }
  }
  return surface(ctx)
}

// Original geometric prints for a small, illustrative exhibition.
export function printAtlas() {
  const ctx = canvas(1536,1024)
  const colors = ['#143a55','#c45536','#1b5a55','#ddcdae','#113442','#e5b769','#a04c42','#233944']
  for (let k=0; k<8; k++){
    ctx.save()
    ctx.translate((k%4)*384,Math.floor(k/4)*512)
    ctx.fillStyle = colors[k]
    ctx.fillRect(0,0,384,512)
    ctx.fillStyle = ctx.strokeStyle = k===3 || k===5 ? '#413228' : '#f1e3c3'
    ctx.lineWidth = 2
    ctx.strokeRect(16,16,352,480)
    ctx.font = '38px Georgia, serif'
    ctx.fillText('Plate ' + ['I','II','III','IV','V','VI','VII','VIII'][k],39,73)
    ctx.font = '18px Georgia, serif'
    ctx.fillText('S T U D I E S    I N    F O R M',39,454)
    ctx.translate(192,257)
    ctx.rotate(k*.728)
    for(let a=0; a<34+k*2; a++){
      ctx.beginPath()
      ctx.ellipse(0,0,151-a*1.4,71-a*.98,a*(.066+k*.019),0,Math.PI*2)
      ctx.lineWidth = a%3===0 ? 2 : .8
      ctx.stroke()
    }
    ctx.restore()
  }
  return surface(ctx)
}
