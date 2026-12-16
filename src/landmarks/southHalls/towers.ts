// https://housing.osu.edu/hms/roomsearch/park-stradley-hall
// https://housing.osu.edu/hms/roomsearch/smith-steeb-hall
// https://housing.osu.edu/hms/roomsearch/siebert-hall
// https://housing.osu.edu/hms/roomsearch/morrison-tower
import { type Campus, turn, spread, cream, ivory, iron, cap } from './architecture'
import type { Bay } from '../stadium/geometry'

const sandstone=0xd1c6b2, russet=0xae6d51, pewter=0x71808b

function oriel(s:Campus,f:Bay,x:number,base:number,w:number,n:number,dz=.55) {
  s.trim.box(f,x,base+1.5*n,dz/2,w,3*n,dz,pewter)
  for(let i=0;i<n;i++)s.pane(f,x,base+1.5+3*i,dz+.02,w-.14,2.91,'curtain')
  for(const d of [-1,1]){
    s.trim.box(f,x+d*(w/2-.05),base+1.5*n,dz+.06,.11,3*n,.11,ivory)
    const side=turn(f,x+d*w/2,dz/2,d*Math.PI/2)
    for(let j=0;j<n;j++)s.pane(side,0,base+1.5+j*3,.017,dz-.08,2.86,'curtain')
  }
  for(let j=0;j<=n;j++)s.trim.box(f,x,base+j*3,dz*.55,w+.12,.12,dz+.17,cream)
}

// Each pair on W 11th has two offset original slabs with a glazed infill.
// The flanking single-storey service pavilions are part of the OSM outlines.
export function linkedPair(s:Campus) {
  const park=s.id==='a463953790'
  const h=34.75,y0=4.27
  s.shell(y0,sandstone,0,[],s.stone)
  for(const side of [-1,1]){
    const south=s.face(side<0?29:17)
    const north=s.face(side<0?1:11)
    const w=(south.w+north.w)/2
    const d=side<0?s.face(30,1).w:s.face(18,11).w
    const f=turn(south,0,0)
    s.brick.box(f,0,(h+y0)/2-.085,-d/2,w,h-y0+.17,d,russet)
    s.trim.box(f,0,h,-d/2,w+.16,.21,d+.15,cap)
    s.trim.box(f,0,h+.12,-d/2,w-.38,.09,d-.38,0x98978d)
    s.trim.box(f,0,h+.5,-d/2,w+.025,.91,d+.025,sandstone)
    s.trim.box(f,0,h+.97,-d/2,w-.48,.08,d-.52,0x908f85)
    for(const end of [false,true]){
      const g=end?turn(f,0,-d,Math.PI):f
      s.trim.panel(g,0,19.45,.025,1.9,30.4,0x5e6771)
      for(const k of [-1,1])s.trim.box(g,k*.94,19.45,.06,.085,30.4,.15,cream)
      for(let i=0;i<10;i++){
        const y=y0+1.52+3.015*i
        s.pane(g,0,y,.053,1.74,2.94,'curtain')
        s.detail.panel(g,0,y,.059,.037,2.92,0xa4aaa9)
        for(const k of [-1,1]){
          if(i===9)s.stone.panel(g,k*w*.26,y,.019,1.75,3.12,sandstone)
          if(k===-side&&(i===6||i===7))continue
          s.pane(g,k*w*.26,y,.044,i===9?.82:1.95,i===9?1.83:1.68,
            i===9?'sash':'studio',i<3)
        }
      }
      oriel(s,g,-side*w*.26,y0+6*3.015,2.17,2)
      s.trim.box(g,0,h-3.18,.04,w+.11,.17,.16,cream)
      if(end)s.entry(g,0,.08,.36,1.94,'',sandstone)
    }
    for(const k of [-1,1]){
      const g=turn(f,k*w/2,-d/2,k*Math.PI/2)
      s.stone.panel(g,0,h-1.6,.025,d,3.25,sandstone)
      s.trim.box(g,0,h-3.2,.024,d,.13,.15,cream)
      const cols=16
      spread(cols,d,2.44,(x,j)=>{
        for(let i=0;i<10;i++){
          if((j===3||j===12)&&(i===5||i===6||i===7))continue
          s.pane(g,x,y0+1.54+i*3.015,.048,1.92,1.7,'studio',i<1)
        }
        if(j===3||j===12)oriel(s,g,x,y0+5*3.015,2.23,3,.48)
      })
    }
    s.vents(f,.22,-d*.68,h+1.02)
    for(const x of [-1,1])s.trim.box(f,x*(w/2-.13),h+1.05,-d*.5,.23,.24,d,0xb1aca3)
  }

  for(const idx of [0,2,10,12,14,18,28,32]){
    const f=s.face(idx)
    spread(Math.round(f.w/3.55),f.w,1.9,(x,j)=>{
      if((idx===18||idx===28)&&j%3!==0)return
      s.pane(f,x,2.08,.036,1.72,2.1,'dining',true)
    })
  }
  for(const idx of [17,29,14,32])s.band(s.face(idx),4.2,.19,.22)
  // A pair of concrete utility cores frames a glass study room two floors tall.
  const w=park?30.47:30.64
  const half=s.face(21,28)
  const center=turn(half,(w-half.w)*.5,0)
  const depth=13.1, top=36.2
  const frame=turn(center,0,-.1)
  s.stone.box(frame,0,(top+y0)/2,-depth/2,w,top-y0,depth,sandstone)
  s.trim.box(frame,0,top+.1,-depth/2,w+.06,.25,depth+.16,0x918c84)
  for(const back of [false,true]){
    const f=back?turn(frame,0,-depth,Math.PI):frame
    s.trim.box(f,-1.75,20.2,.27,w-6.35,31.7,.54,0xcec5b5)
    const block=w-6.35
    for(let i=0;i<10;i++){
      const x=-1.75+(i-4.5)*block/10
      s.detail.panel(f,x-block/20,20.2,.55,.034,31.44,cap)
      for(let j=0;j<10;j++){
        const y=5.92+j*3.035
        if((j>=6&&j<=7&&i>=4)||(j>7&&(i===0||i===3||i===8)))continue
        if(j>=8){
          s.trim.panel(f,x,y,.56,i%4===0?1.1:.53,3.04,0x484c50)
          for(let k=-8;k<9;k++)s.detail.panel(f,x,y+k*.176,.574,i%4===0?1.15:.55,.044,pewter)
        }else if((j*3+i*7)%9!==3){
          const dx=((j+i*2)%3-1)*.28
          s.pane(f,x+dx,y,.568,(i+j*2)%4===0?1.01:.63,2.44,'curtain')
          s.trim.panel(f,x+dx,y-1.35,.564,(i+j*2)%4===0?1.01:.63,.25,pewter)
        }
      }
    }
    for(let i=0;i<8;i++)for(let k=0;k<2;k++)s.pane(f,-2.85+i*1.5,24.13+k*3.04,.608,1.48,3.02,'curtain')
    for(let j=0;j<9;j++)s.detail.panel(f,-1.75,4.38+(j+1)*3.035,.545,block,.045,cap)
    const mid=w/2-2.47
    s.trim.box(f,mid,18.26,.51,4.8,28.12,1.14,pewter)
    for(let j=0;j<9;j++)for(let k=-1;k<=1;k++)s.pane(f,mid+k*1.54,5.92+j*3.076,1.104,1.54,3.024,'curtain')
    for(const k of [-1,1]){
      const side=turn(f,mid+k*2.4,.5,k*Math.PI/2)
      for(let j=0;j<9;j++)s.pane(side,0,5.92+j*3.076,.021,1.1,3.04,'curtain')
    }
    // Projecting lobby on 11th and lawn elevation toward Baker.
    const lobby=f
    const z=back?4.18:6.08
    s.trim.box(lobby,0,2.15,z/2,w-.1,4.36,z,0x405461)
    spread(14,w-.28,.54,(x,i)=>{
      s.pane(lobby,x,1.95,z+.034,(w-.34)/14,3.99,i===5||i===6?'door':'dining')
    })
    s.trim.box(lobby,0,4.23,z+.19,w,.28,1.16,0x9b9994)
    s.trim.box(lobby,-2.22,3.11,z+1.03,9.6,.2,2.66,0xb3b4b0)
    for(const k of [-1,1]){
      s.trim.box(lobby,-2.22+4.16*k,1.54,z+2.01,.12,3.12,.12,iron)
      s.lamp.box(lobby,-2.22+2.14*k,2.98,z+1.32,.83,.04,.18)
    }
    s.mark(lobby,-2.23,3.39,z+.09,.82,.35,park?'120':'80')
  }
  s.vents(frame,3,-7,top+.2,2)
  for(const x of [-7,-1])s.trim.box(frame,x,top+1.08,-6,.24,2.21,10.6,iron)
  for(const z of [-1,-5.95,-11]){
    s.trim.box(frame,-4,top+2.24,z,6.3,.19,.22,iron)
    s.beam(frame,-7,top+.17,-1,top+2.2,z,.19,.19,iron,s.trim)
    s.beam(frame,-1,top+.17,-7,top+2.2,z,.19,.19,iron,s.trim)
  }
  s.paving(center,0,5.86,28.85,4.77)
  s.paving(center,0,10.52,10.4,park?21.1:21.7)
  s.sign(s.face(29),4.6,3.19)
}

// A limestone field of ten bays faces the lawn between Siebert and High Street.
// Projecting metal bays sit at the ninth storey, in three pairs.
export function siebert(s:Campus) {
  const h=33.37
  s.shell(h,0xab6348,4.78)
  const east=s.face(1,4)
  // Edge 3 steps out on the south side. Put the long limestone screen along
  // its outer line so both historic footprint pieces have one continuous front.
  const frame=turn(s.face(1),-9.6,4.6)
  s.stone.box(frame,0,h*.5,-2.39,east.w,h,4.8,sandstone)
  for(const back of [false,true]){
    const f=back?s.face(5):frame
    if(!back){
      for(const k of [-1,1])s.brick.panel(f,k*22.91,(4.7+h)/2,.047,6.4,h-4.7,0xa96148)
    }
    spread(10,37.77,1.77,(x,i)=>{
      if(!back)s.trim.panel(f,x,19,.088,2.14,24.52,0xc4c3bf)
      for(let j=0;j<10;j++){
        const y=3.03+j*3.085
        if(j===0&&i===2&&!back)continue
        if(!back&&j===8&&i%3!==0)continue
        s.pane(f,x,y,.128,2.1,j===0?2.7:1.73,'studio',j<3)
      }
      if(!back&&i%3!==0){
        oriel(s,f,x,26.22,2.14,1,.62)
        s.trim.box(f,x,29.31,.36,2.46,.2,.89,ivory)
      }
    })
    for(const x of [-23.68,-20.63,20.63,23.68]){
      for(let j=0;j<10;j++)s.pane(f,x,3.03+j*3.085,.094,.91,1.63,'sash',j<2)
    }
    s.trim.box(f,0,29.37,.12,east.w,.16,.22,cream)
    s.trim.box(f,0,h,.09,east.w+.08,.15,.19,cap)
  }
  s.entry(frame,-9.5,1.1,.18,2.5,'',cream,2.82)
  s.stairs(frame,-9.5,.18,5.57,1.1,6,1.28,true)
  s.sign(frame,-22,5.3)
  for(const idx of [0,4]){
    const f=s.face(idx), shift=idx===0?-2.2:0
    for(let j=0;j<10;j++)for(let i=0;i<4;i++){
      const x=shift+(i-1.5)*3.33
      s.pane(f,x,3.03+j*3.085,.064,i===0||i===3?.9:1.96,1.7,i===0||i===3?'sash':'studio',j<2)
    }
    s.band(f,h)
  }
  s.trim.box(frame,0,h+.1,-7.49,51.6,.21,14.96,0x96968f)
  s.trim.box(frame,0,h+1.32,-9.6,30.8,2.46,5.97,0x958b7e)
  s.vents(frame,13,-4.68,h+.21)
  s.vents(frame,-15,-6.3,h+.21)
}

export function morrison(s:Campus) {
  const tower=32.6,wing=13.6,red=0xa15b45
  s.shell(wing,red,4.72)
  const w=s.face(12).w,d=s.face(13).w
  const end=s.face(12)
  s.brick.box(end,0,(tower+wing)/2,-d/2,w,tower-wing,d,red)
  for(const f of [end,s.face(0)]){
    for(const k of [-1,1])for(let j=0;j<10;j++){
      s.pane(f,k*3.53,j?5.64+(j-1)*2.91:2.89,.083,2.07,1.67,'pair',j<2)
    }
    s.pane(f,0,2.94,.065,.62,1.45,'sash',true)
    s.band(f,27.57,.12,.14)
    s.band(f,tower,.11,.12)
    s.band(f,4.67)
  }
  s.mark(end,0,4.11,.06,4.46,.25,'MORRISON TOWER',0x89847a)
  s.detail.box(end,-5.21,3.53,.116,.72,.38,.18,iron)
  s.mark(end,-5.21,3.53,.212,.67,.32,'196')
  const west=s.face(13)
  for(const k of [-1,1]){
    const f=k<0?west:turn(end,w/2,-d/2,Math.PI/2)
    spread(13,d,2.25,(x,i)=>{
      if(i>1&&i<11)s.trim.panel(f,x,17,.055,1.97,24.56,0xc3bfb3)
      for(let j=0;j<10;j++){
        if(k>0&&x>1.8&&j<4)continue
        s.pane(f,x,j?5.64+(j-1)*2.91:2.89,.077,2.03,1.68,'pair',j<2)
      }
    })
    s.trim.box(f,0,27.57,.02,d,.11,.22,cream)
  }
  for(const i of [1,3,4,6,8,10]){
    const f=s.face(i),n=Math.max(1,Math.round(f.w/3.64))
    spread(n,f.w,1.66,(x,j)=>{
      for(let k=0;k<4;k++){
        if(i===8&&k===0&&j===0)continue
        s.pane(f,x,k?5.64+(k-1)*2.91:2.19,.067,k?1.97:2.4,k?1.66:2.92,k?'pair':'dining',k<=1)
      }
    })
    s.band(f,4.7)
    s.band(f,wing)
  }
  const entrance=s.face(8)
  s.entry(entrance,-7.48,.16,.12,2.47,'196',ivory,2.91)
  s.trim.box(entrance,0,3.36,.52,18.87,.24,1.38,cream)
  s.sign(entrance,9.1,2.41)
  s.trim.box(end,0,tower+.08,-d/2,w+.17,.18,d+.22,0x999588)
  s.trim.box(end,.85,tower+1.55,-22.7,8.1,3,28.9,0xb4a897)
  s.vents(end,0,-6.1,tower+.21,3)
  s.vents(entrance,-4,-9.6,wing,2)
}
