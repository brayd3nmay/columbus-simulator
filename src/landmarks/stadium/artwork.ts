import * as THREE from 'three'
import { canvas } from './canvas'
import { sponsorLine } from './signage'

type Pen = CanvasRenderingContext2D

function label(ctx: Pen, word: string, x: number, y: number, w: number, h: number, outline = false) {
  ctx.save()
  ctx.font = '900 100px "Arial Black", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.translate(x,y)
  ctx.scale(w / ctx.measureText(word).width, h / 74)
  if (outline) {
    ctx.strokeStyle = '#3b1a24'
    ctx.lineWidth = 8
    ctx.strokeText(word,0,37)
    ctx.strokeStyle = '#f0f3fa'
    ctx.lineWidth = 2
    ctx.strokeText(word,0,37)
  }
  ctx.fillStyle = '#fffefa'
  ctx.fillText(word,0,37)
  ctx.restore()
}

function randomSource() {
  let n = 1588
  return () => {
    n = Math.imul(n, 1664525) + 1013904223 >>> 0
    return n / 4294967296
  }
}

export const turfWidth = 74, turfLength = 133

export function fieldArt() {
  return canvas(1024,2048,ctx => {
    ctx.translate(512,1024)
    ctx.scale(1024/turfWidth,2048/turfLength)
    ctx.fillStyle = '#466347'
    ctx.fillRect(-38,-67,76,134)
    const yard = .9144, half = 80 * .3048, end = 60 * yard
    ctx.fillStyle = '#eef1e6'
    ctx.fillRect(-half-1.75,-end-1.75,2*half+3.5,2*end+3.5)
    for (let i=-50; i<50; i+=5) {
      ctx.fillStyle = i % 10 ? '#519838' : '#448234'
      ctx.fillRect(-half,i*yard,2*half,5*yard+.01)
    }
    ctx.fillStyle = '#fff'
    for (let i=-50; i<=50; i++) {
      const z = i*yard
      if (i % 5 === 0) {
        ctx.fillRect(-half,z-.081,2*half,.162)
      } else {
        for (const side of [-1,1]) {
          ctx.fillRect(side*6.1-.34,z-.075,.68,.15)
          ctx.fillRect(side*(half-.82)-.38,z-.075,.76,.15)
        }
      }
      if (i % 10 === 0 && Math.abs(i)<50) {
        for (const side of [-1,1]) {
          ctx.save()
          ctx.translate(side*16.6,z)
          ctx.rotate(-side*Math.PI/2)
          label(ctx,String(50-Math.abs(i)),0,0,3.7,2.2)
          if (i !== 0) {
            const t = -Math.sign(i)*side
            ctx.beginPath()
            ctx.moveTo(2.14*t,-.68)
            ctx.lineTo(2.9*t,-.35)
            ctx.lineTo(2.14*t,-.02)
            ctx.fill()
          }
          ctx.restore()
        }
      }
    }
    for (const side of [-1,1]) {
      ctx.save()
      if (side === 1) ctx.rotate(Math.PI)
      ctx.fillStyle = '#c0092d'
      ctx.fillRect(-half,-end,half*2,10*yard-.08)
      label(ctx, side < 0 ? 'OHIO STATE' : 'BUCKEYES',0,-55*yard,40,5.8,true)
      ctx.fillStyle = '#f2ece0'
      for (let i=-40;i<=40;i+=2) ctx.fillRect(-28,i,.15,1.35)
      ctx.fillStyle = '#bb1c37'
      ctx.fillRect(-32,-24,3,48)
      ctx.restore()
    }

    // A simple varsity letter at midfield; no external images or fonts.
    ctx.rotate(Math.PI/2)
    function letter(w: number,h: number,r: number,color: string) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(-w,-h+r)
      for (const [x,y] of [[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r]]) ctx.lineTo(x,y)
      ctx.closePath()
      ctx.fill()
    }
    letter(5.4,6.4,1.95,'#f2f3ee')
    letter(5.12,6.12,1.84,'#232735')
    letter(4.84,5.84,1.72,'#fcfcfa')
    letter(4.59,5.59,1.61,'#c20d30')
    letter(2.15,3.15,.8,'#fcfcfa')
    letter(1.92,2.92,.73,'#202b2a')
    letter(1.67,2.67,.65,'#4a8b36')

    // Two layers of fine turf variation, repeated in texture space.
    const rng = randomSource()
    const tile = document.createElement('canvas')
    tile.width = tile.height = 128
    const p = tile.getContext('2d')!
    const pixels = p.createImageData(128,128)
    for (let i=0; i<pixels.data.length; i+=4) {
      const v = rng() * 255
      pixels.data.set([v,v,v,24],i)
    }
    p.putImageData(pixels,0,0)
    ctx.resetTransform()
    const shade = ctx.createRadialGradient(520,965,245,520,965,1040)
    shade.addColorStop(0,'rgba(255,237,160,.047)')
    shade.addColorStop(.67,'rgba(10,20,38,.03)')
    shade.addColorStop(1,'rgba(6,10,26,.32)')
    ctx.fillStyle = shade
    ctx.fillRect(0,0,1024,2048)
    ctx.globalCompositeOperation = 'overlay'
    ctx.fillStyle = ctx.createPattern(tile,'repeat')!
    ctx.fillRect(0,0,1024,2048)
  })
}

/** Tile a seeded, scarlet-heavy crowd along individual rows, keeping distant seats stable. */
export function crowdArt() {
  const tex = canvas(512,512,ctx => {
    const rng = randomSource()
    const tops = ['#ff2a32','#ec0a24','#af1019','#ff382c','#dc0522','#ee2228',
                  '#b70729','#d62035','#ab0d1d','#f6ede9','#ebe4e1','#47404b','#25202d']
    const heads = ['#382326','#fec69f','#fde0bf','#ef2334','#cc1631','#f7e9dd','#895743']
    ctx.fillStyle = '#4b3037'
    ctx.fillRect(0,0,512,512)
    for (let r=0; r<32; r++) {
      const y = r * 16
      ctx.fillStyle = '#a29392'
      ctx.fillRect(0,y+13,512,2)
      for (let n=-1; n<42; n++) {
        if (rng() < .02) continue
        const x = (n + rng()*.25 + .5)*12.8
        const shoulder = y+4+rng()*1.6
        ctx.fillStyle = '#271522'
        ctx.fillRect(x-5.7,shoulder,11.6,10)
        ctx.fillStyle = tops[Math.floor(rng()*tops.length)]
        ctx.beginPath()
        ctx.roundRect(x-5.6,shoulder-2.3,11.2,10.4+rng()*1.4,3)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,220,209,.21)'
        ctx.fillRect(x-5.6,shoulder,1.4,5)
        ctx.fillRect(x+3.6,shoulder-1,1.2,5)
        ctx.fillStyle = heads[Math.floor(rng()*heads.length)]
        ctx.beginPath()
        ctx.arc(x,shoulder-.4+rng()*1.2,2.8,0,Math.PI*2)
        ctx.fill()
        ctx.fillStyle = '#36191e'
        ctx.fillRect(x-1.8,shoulder+2.5,3.5,1.2)
      }
    }
  })
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

export function displayArt(title: boolean) {
  return canvas(1024,title ? 96 : 320,ctx => {
    if (title) {
      ctx.fillStyle = '#20212b'
      ctx.fillRect(0,0,1024,96)
      ctx.font='bold 78px Georgia, serif'
      ctx.textAlign='center'
      ctx.fillStyle='#786466'
      ctx.fillText('OHIO STADIUM',512,81,954)
      ctx.fillStyle='#fff9f2'
      ctx.fillText('OHIO STADIUM',512,76,954)
      return
    }
    const bg = ctx.createLinearGradient(0,0,1024,320)
    bg.addColorStop(0,'#6e001b')
    bg.addColorStop(.45,'#e5082e')
    bg.addColorStop(1,'#99031c')
    ctx.fillStyle = bg
    ctx.fillRect(0,0,1024,320)
    ctx.fillStyle = '#a20c2b'
    for (let i=-180; i<1280; i+=72) {
      ctx.beginPath()
      ctx.moveTo(i,320)
      ctx.lineTo(i+190,0)
      ctx.lineTo(i+212,0)
      ctx.lineTo(i+22,320)
      ctx.fill()
    }
    label(ctx,'O H I O   S T A T E',512,50,435,35)
    label(ctx,'BUCKEYES',512,151,844,110,true)
    sponsorLine(ctx,0,238,1024,82,'#0c0f18')
    ctx.fillStyle = 'rgba(8,9,12,.13)'
    for(let y=0;y<320;y+=5)ctx.fillRect(0,y,1024,.9)
  })
}

export function haloArt() {
  return canvas(128,128,ctx => {
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64)
    for (const [d,a] of [[0,.92],[.07,.61],[.19,.24],[.45,.08],[1,0]]) {
      gradient.addColorStop(d,'rgba(255,255,255,'+a+')')
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0,0,128,128)
  })
}

export function stoneArt() {
  return canvas(256,256,ctx => {
    const rng = randomSource()
    ctx.fillStyle = '#cccccc'
    ctx.fillRect(0,0,256,256)
    for (let y=0;y<256;y+=16) {
      for (let x=-32*(y/16%2); x<256; x+=64) {
        const shade = Math.floor(239+rng()*16)
        ctx.fillStyle = 'rgb('+shade+','+shade+','+shade+')'
        ctx.fillRect(x,y,63.1,15.4)
      }
    }
    for (let i=0; i<2400; i++) {
      ctx.fillStyle = 'rgba(16,8,6,'+(rng()*.043)+')'
      ctx.fillRect(rng()*256,rng()*256,1+rng()*2,1+rng()*20)
    }
    const occlusion = ctx.createLinearGradient(0,0,0,256)
    occlusion.addColorStop(0,'rgba(39,26,34,.25)')
    occlusion.addColorStop(.08,'rgba(25,12,27,0)')
    occlusion.addColorStop(.75,'rgba(17,9,26,0)')
    occlusion.addColorStop(1,'rgba(30,18,26,.16)')
    ctx.fillStyle = occlusion
    ctx.fillRect(0,0,256,256)
  })
}

/** Light wash from a recessed uplight. A texture avoids dozens of real spotlights. */
export function washArt() {
  return canvas(128,256,ctx => {
    for (let y=0;y<256;y++) {
      const distance = 1-y/255
      const power = Math.pow(1-distance,2.1)*.82
      const w = 10 + 109*distance
      const row = ctx.createLinearGradient(64-w,0,64+w,0)
      for (const [t,a] of [[0,0],[.25,.3],[.5,1],[.75,.3],[1,0]]) {
        row.addColorStop(t,'rgba(255,255,255,'+power*a+')')
      }
      ctx.fillStyle = row
      ctx.fillRect(0,y,128,1)
    }
  })
}

export function pennantArt() {
  return canvas(128,512,ctx => {
    ctx.fillStyle = '#be1028'
    ctx.fillRect(0,0,128,512)
    for (const y of [17,465]) {
      ctx.fillStyle='#f5f3eb'
      ctx.fillRect(0,y,128,28)
      ctx.fillStyle='#353746'
      ctx.fillRect(0,y+8,128,12)
    }
    for (let n=0;n<4;n++) label(ctx,'OHIO'[n],64,n*94+111,n===2 ? 28 : 85,78)
  })
}

/** Low eye-level views need silhouettes along the edges of the near rows. */
export function fansArt() {
  const tex = canvas(1024,1024,ctx => {
    const rng = randomSource()
    const shirts = ['#cf1222','#ff2938','#ed172f','#c9192a','#b40724','#e52b38','#faf4e3','#262333']
    const skin = ['#d99a76','#eabea0','#975a3b','#703f2d','#ffcaaa']
    const pick = (colors: string[]) => colors[Math.floor(rng()*colors.length)]
    for (let i=0; i<512; i++) {
      ctx.save()
      ctx.translate((i%32)*32+16,Math.floor(i/32)*64+60)
      ctx.scale(.87+rng()*.1,.81+rng()*.18)
      const color = pick(shirts), face = pick(skin)
      const waving = rng()<.19
      ctx.lineWidth = 4.3
      ctx.lineCap = 'round'
      ctx.strokeStyle = face
      for (const sign of [-1,1]) {
        ctx.beginPath()
        ctx.moveTo(sign*9,-23)
        ctx.lineTo(sign*13,waving ? -38 : -10)
        ctx.lineTo(sign*10,waving ? -52 : -4)
        ctx.stroke()
      }
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(-11.2,-31,22.4,35,5)
      ctx.fill()
      ctx.fillStyle = '#31253175'
      ctx.fillRect(-10,-23,3,24)
      ctx.fillRect(-10,-6,20,9)
      ctx.fillStyle = '#ffe3dc57'
      ctx.fillRect(8,-28,2.4,14.5)
      ctx.fillStyle = face
      ctx.fillRect(-3.5,-34,7,5)
      ctx.beginPath()
      ctx.ellipse(0,-37.4,6.1,7.2,0,0,Math.PI*2)
      ctx.fill()
      ctx.fillStyle = rng()<.54 ? '#352323' : '#be0c22'
      ctx.beginPath()
      ctx.arc(0,-39,6.65,Math.PI,Math.PI*2)
      ctx.fill()
      if (rng()<.44) ctx.fillRect(-7,-39,14,1.8)
      ctx.fillStyle = '#33212686'
      ctx.fillRect(-3.9,-37.6,2,1.2)
      ctx.fillRect(2.2,-37.6,2,1.2)
      ctx.fillRect(-1.8,-33.6,3.6,1)
      ctx.fillStyle = color==='#faf4e3' ? '#bc0f29' : '#fff1eb'
      const shirt = rng()
      if (shirt<.25) {
        ctx.font='bold 12px Arial'
        ctx.textAlign='center'
        ctx.fillText(String(1+Math.floor(rng()*98)),0,-15)
      } else if (shirt>.82) {
        ctx.fillRect(-8,-22,18,2)
        ctx.fillRect(-8,-19,18,1)
      }
      ctx.restore()
    }
  })
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

export function markerArt() {
  return canvas(640,96,ctx => {
    ctx.fillStyle = '#1a1b21'
    ctx.fillRect(0,0,640,96)
    for(let j=0;j<5;j++) label(ctx,String(50-j*10),64+j*128,47,96,66)
  })
}
