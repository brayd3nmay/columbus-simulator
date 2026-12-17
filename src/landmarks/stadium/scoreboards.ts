import { canvas } from './canvas'
import type { Batch, Bay } from './geometry'
import { finalScore } from './drive'
import { sponsorLine } from './signage'

type Pen = CanvasRenderingContext2D
const white='#fffefa', maize='#ffcb05', black='#090e18'

// Sizes for the 2026 season, before the south expansion scheduled for 2027.
// https://ohiostatebuckeyes.com/news/2012/4/10/hd-scoreboard-hi-tech-sound-coming-to-ohio-stadium
// https://www.tvtechnology.com/production/sports-production/ncaa-ups-its-game-to-heighten-fan-experiences
const foot=.3048
export const northBoard={z:-126.5,y:35.1,angle:0,width:44*foot,height:17*foot}
export const southBoard={z:135.4,y:50.35,angle:Math.PI,width:124*foot,height:42*foot}
export const ribbonHeight=4.5*foot

// Both end zones and the narrow LED ribbons sample one canvas. Leave a dark
// gutter between them so the lettering stays clean in distant mip levels.
export function scoreUV(start=0, end=1): [number, number, number, number] {
  return [start,.005,end,.155]
}

export function videoBoard(batch: Batch,p: Bay,y: number,z: number,w: number,h: number){
  batch.quad(p(-w/2,y-h/2,z),p(w/2,y-h/2,z),p(w/2,y+h/2,z),p(-w/2,y+h/2,z),
    0xffffff,[0,.2,1,1])
}

function label(p: Pen,text: string,x: number,y: number,w: number,h: number,color=white){
  p.save()
  p.translate(x,y)
  p.font='900 100px "Arial Black", Arial, sans-serif'
  p.textAlign='center'
  const metrics=p.measureText(text)
  const height=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
  p.scale(w/metrics.width,h/height)
  p.fillStyle=color
  p.fillText(text,0,(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2)
  p.restore()
}

// Chamfered varsity numerals retain their shape at field level and in flyovers.
function score(p: Pen,x: number,n: number,color: string){
  const outline:Record<string,string> = {
    0:'M20 0H80L100 20V120L80 140H20L0 120V20Z M31 27V113H69V27Z',
    4:'M49 0H85V80H100V106H85V140H55V106H0V80Z M55 37L29 80H55Z',
    5:'M3 0H96V27H33V52H80L100 72V120L80 140H20L0 120V98H31V113H69V78H3Z'
  }
  const digits=String(n)
  for(let i=0;i<digits.length;i++){
    const center=x+(i-(digits.length-1)*.5)*114
    const path=outline[digits[i]]
    if(!path){label(p,digits[i],center,152,100,140,color);continue}
    const shape=new Path2D(path)
    p.save()
    p.translate(center-50,87)
    p.fillStyle='rgba(4,8,18,.38)'
    p.fill(shape,'evenodd')
    p.translate(0,-5)
    p.fillStyle=color
    p.fill(shape,'evenodd')
    p.restore()
  }
}

function teams(p: Pen) {
  p.fillStyle=black
  p.fillRect(0,0,1024,400)
  for(const home of [true,false]){
    const x=home?0:646
    const fade=p.createLinearGradient(x,0,x+378,244)
    fade.addColorStop(0,home?'#870013':'#001728')
    fade.addColorStop(.56,home?'#e30931':'#003866')
    fade.addColorStop(1,home?'#95001b':'#001a39')
    p.fillStyle=fade
    p.fillRect(x,0,378,244)
    p.fillRect(x,336,378,64)
    // Team-coloured stripes on the outside edges, mirrored around the clock.
    p.save()
    if(!home){p.translate(1024,0);p.scale(-1,1)}
    p.transform(1,0,-.26,1,0,0)
    for(const [offset,width,color] of [[5,5,white],[14,8,home?'#24222b':maize],[26,5,white]] as const){
      p.fillStyle=color
      p.fillRect(offset,0,width,244)
      p.fillRect(offset+47,70,width,174)
    }
    p.restore()
    const name=home?'OHIO STATE':'MICHIGAN'
    const ink=home?white:maize
    label(p,name,x+189,42,home?315:295,46,ink)
    label(p,name,x+150,368,home?260:240,40,ink)
    const total=home?finalScore.ohioState:finalScore.michigan
    label(p,String(total),x+329,368,total>=10?73:37,45,ink)
    score(p,x+189,total,ink)
  }
  sponsorLine(p,0,244,1024,65,black)
  label(p,'NOV 28 2026',512,218,194,22,'#c6ccda')
  p.fillStyle='#384151'
  for(const y of [50,192])p.fillRect(404,y,216,2)
}

export function scoreboards(){
  const map=canvas(1024,400,teams)
  const p=map.image.getContext('2d')!
  let previous=''
  function update(remaining: number,down: number,toGo: number,yard: number) {
    const seconds=Math.max(0,Math.ceil(remaining))
    const clock=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    const state=[clock,down,toGo,yard].join('/')
    if(previous===state)return
    previous=state
    p.fillStyle=black
    p.fillRect(378,0,268,49)
    p.fillRect(378,53,268,138)
    p.fillRect(378,336,268,64)
    if(seconds>0){
      label(p,'Q4',512,27,65,30)
      label(p,clock,512,99,216,74,'#ffdb6c')
      label(p,down+['','ST','ND','RD','TH'][down]+' & '+toGo,454,164,134,27)
      label(p,'UM '+yard,591,164,89,24,maize)
      label(p,'Q4   '+clock,512,368,215,43)
    }else{
      label(p,'THE GAME',512,27,192,24)
      label(p,'FINAL',512,103,236,69,white)
      label(p,'0:00',512,166,87,27,'#ffdb6c')
      label(p,'FINAL',512,368,147,43)
    }
    map.needsUpdate=true
  }
  update(105,1,10,25)
  return {map,update}
}
