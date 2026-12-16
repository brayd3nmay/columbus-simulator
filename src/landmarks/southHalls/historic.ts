import type { Bay } from '../stadium/geometry'
import { type Campus, turn, spread, cream, ivory, iron, cap, slate, copper, brick } from './architecture'

// Kennedy's separate slate ridges, stepped window heads and glazed entrance.
// https://esarchitecture.com/upload/content/images/wwd/osu_kenney_commons/img_1354.jpg
// https://dining.osu.edu/dms/dininglocations/grid
export function kennedy(s:Campus) {
  const h=7.42
  const red=0x9e634b
  s.shell(h,red,.73)
  for(const i of [0,1,2,3,5,6,7,11,12,13,16,18,20,21]){
    const f=s.face(i)
    s.band(f,h,.23,.22,0x54473b)
    if(i===2)continue
    if(i===18||i===5||i===21){
      const count=i===18?7:i===21?3:4
      spread(count,f.w,2.53,x=>{
        s.brick.box(f,x,h/2,.136,3.49,h,.38,red)
        s.gable(f,x,.335,3.53,3.73,h,1.25,red,slate,0x5a4940)
        for(let j=0;j<4;j++){
          s.pane(f,x,1.36+j*1.47,.35,2.02,1.37,'pair')
          s.trim.box(f,x,2.07+j*1.47,.36,2.42,.14,.22,cream)
        }
        for(const k of [-1,0,1])s.trim.box(f,x+k*1.079,3.62,.349,.139,6.1,.21,cream)
      })
    }else if(i===0){
      const x=2.8
      s.stone.box(f,x,2.03,.08,7.18,4.08,.24,0xb99677)
      for(let j=-1;j<=1;j++)s.pane(f,x+j*2.2,1.8,.227,2.16,3.51,j?'dining':'door')
      s.trim.box(f,x,3.86,.68,7.52,.39,1.48,iron)
      s.mark(f,x,3.87,1.431,4.44,.38,'12th Avenue Bread Company')
      for(const k of [-1,0,1,2])s.pane(f,-4.26-k*1.55,3.42,.04,1.28,4.37,'gothic')
      s.paving(f,x,.1,6.98,5.45)
    }else if(f.w>3.2){
      spread(Math.max(1,Math.round(f.w/3.56)),f.w,1.79,x=>{
        for(let i=0;i<2;i++)s.pane(f,x,2.05+3.16*i,.043,1.56,2.27,'gothic',true)
      })
    }
  }
  s.roof(s.face(5),14.2,.09,46.16,12.1,h+.025,4.19,0,slate,red)
  s.roof(s.face(18),-2.92,.09,43.11,15.47,h+.055,4.73,4.5)
  s.roof(s.face(21),0,.18,18.51,12.19,h+.11,3.36,4)
  s.vents(s.face(0),5.09,-13.01,h+.02)
  const e=s.face(2)
  s.trim.box(e,0,3.26,.05,e.w+.25,6.53,.33,0x585652)
  for(let i=0;i<5;i++){
    const x=(i-2)*1.74
    s.pane(e,x,1.79,.245,1.69,3.49,i===2||i===1?'door':'dining')
    s.pane(e,x,4.65,.245,1.69,2.13,'dining')
    s.trim.box(e,x+.823,2.98,.256,.079,5.58,.16,ivory)
  }
  s.trim.box(e,0,6.16,.62,e.w+.48,.39,1.48,0x3c3a38)
  s.trim.box(e,-.52,3.55,1.29,5.31,.31,2.39,iron)
  s.mark(e,-.52,3.55,2.51,3.45,.34,'Traditions at Kennedy')
  s.lamp.box(e,-.52,3.37,1.44,2.5,.05,.23)
  s.paving(e,0,.04,4.23,14.16)
  s.sign(e,3.82,10.02)
}

// The 1908 dormitory on Neil Avenue has clay tile roofs and a crenellated
// polygonal tower. See https://linguistics.osu.edu/newsletter/spring-2026
export function oxley(s:Campus) {
  const h=11.59,c=0x9d4a39,tile=0x9a4f37
  s.shell(h,c,1.24)
  for(let i=0;i<s.edges;i++){
    const f=s.face(i)
    if(i>=26&&i<=30){
      if(f.w<1.14)continue
      s.brick.panel(f,0,13.48,.002,f.w,3.84,c)
      for(const y of [3.09,6.57,10.04,13.34])s.pane(f,0,y,.054,1.19,1.67,'gothic',true)
      for(const y of [1.33,7.98,11.62,14.75,15.4])s.band(f,y,.11,.145,cream)
      s.brick.box(f,0,15.78,.025,1.06,.74,.41,c)
      s.trim.box(f,0,16.19,.016,1.19,.12,.52,cream)
      continue
    }
    if(f.w<2.05||i===31)continue
    s.band(f,1.29,.13,.16)
    s.band(f,h,.18,.24)
    if(f.w<2.7)continue
    spread(Math.max(1,Math.round(f.w/3.09)),f.w,1.59,(x,j)=>{
      const w=j%3===1||f.w<4.08?1.12:1.74
      for(let k=0;k<3;k++){
        const y=3.15+k*3.34
        s.pane(f,x,y,.048,w,1.87,w<1.4?'sash':'pair',k<2)
        s.detail.panel(f,x,y+1.03,.065,w+.12,.13,0x7c392b)
      }
      s.pane(f,x,.57,.046,w*.8,.59,'pair')
    })
  }
  const west=s.face(35)
  s.roof(west,7.83,.18,49.42,16.1,h+.02,5.04,3.5,tile,c)
  for(const [face,x,w,d] of [[37,.09,11.98,19.06],[35,-4.62,6.36,8.98],[35,7.02,6.43,9.03],[31,-.6,10.78,14.7],[10,-.5,5.71,7.31]]){
    const f=s.face(face)
    s.gable(f,x,.13,w,d,h,w*.566,c,tile,ivory)
    s.pane(f,x,h+w*.16,.15,w>7?2.43:1.5,1.64,'gothic',true)
    s.trim.box(f,x,h+.28,.21,w*.57,.14,.34,ivory)
    s.trim.panel(f,x,h+w*.399,.151,.16,.43,0x673a2e)
  }
  s.roof(s.face(13),.06,.09,15.58,10.89,h+.04,3.48,3.39,tile)
  s.roof(s.face(38),-2.1,.28,15.52,12.39,h+.044,3.39,4.7,tile)
  const porch=s.face(31)
  s.brick.box(porch,0,.87,1.31,7.61,1.81,2.66,c)
  s.trim.box(porch,0,1.79,1.33,7.89,.15,2.89,cream)
  s.entry(porch,0,1.84,.08,1.95,'1712',ivory,2.31)
  for(const side of [-1,1]){
    s.brick.box(porch,3.25*side,3.01,2.45,.45,2.74,.43,c)
    s.pane(porch,side*2.51,3.19,.042,.92,1.84,'sash')
    s.pane(porch,side*1.96,6.49,.064,1.81,2.03,'pair')
  }
  s.trim.box(porch,0,4.51,1.31,8.07,.31,3.38,cream)
  s.trim.box(porch,0,4.71,1.28,8.22,.14,3.51,0x675442)
  s.stairs(porch,0,2.66,2.85,1.78,10,.39,true)
  s.paving(porch,0,6.37,2.84,16.93)
  s.sign(west,3.41,10.25)
  s.hedge(west,.1,1.29,15.51,.67,1.29)
  const turret=s.face(28)
  s.trim.box(turret,0,15.31,-1.79,2.88,.17,3.37,0x6d6661)
  s.brick.box(turret,.7,15.59,-3.82,.84,2.72,1.23,c)
  s.trim.box(turret,.7,16.98,-3.82,.94,.19,1.34,cream)
}

// The Elizabethan central cartouche, flanking dormers, and tall east and
// west facade pavilions belong to the former Ohio Union at 154 W 12th.
// https://ccs.osu.edu/posts/02ed7df3-ef32-4ae1-8b49-f0f93432d8d7/images/hale-hall-odi-640x480.jpeg
export function hale(s:Campus) {
  const h=11.72,c=0x984a39,edge=0x536462
  s.shell(h,c,1.16)
  const design=turn(s.face(17,22),0,-1.11)
  const n=s.face(17,22)
  s.roof(n,0,.17,n.w+.19,18.74,h+.03,5.29,1.04,0x777d80)
  for(const i of [1,2,8,9,10,15,22,25,26,27]){
    const f=s.face(i)
    spread(Math.round(f.w/3.9),f.w,1.92,x=>{
      for(const y of [3.41,8.26])s.pane(f,x,y,.067,2.23,2.86,'green',true)
      s.pane(f,x,.74,.068,1.91,.74,'pair')
    })
    s.band(f,5.78,.14,.16)
    s.band(f,h,.28,.37)
  }
  const left=s.face(25)
  s.roof(left,0,.21,15.03,17.83,h+.021,3.07,3.7,copper)
  for(const i of [3,4,5,6,7]){
    const f=s.face(i)
    if(f.w<1)continue
    for(let j=0;j<3;j++)s.pane(f,0,2.26+j*3.55,.048,f.w*.77,2.26,'green')
  }
  for(const side of [-1,1]){
    const end=side<0?s.face(21):s.face(16)
    s.gable(end,0,.18,end.w+.12,17.16,h,5.81,c,slate,edge)
    for(const k of [-1,1]){
      s.trim.box(end,k*(end.w/2-.32),5.89,.098,.48,11.81,.26,0x90412e)
    }
    for(let j=0;j<2;j++){
      const y=3.54+j*4.94
      s.stone.box(end,0,y,.08,5.41,3.69,.27,cream)
      for(let k=0;k<4;k++)s.pane(end,1.24*(k-1.5),y,.232,1.12,3.29,'curtain')
    }
    s.pane(end,0,.76,.062,4.75,.87,'pair')
    s.trim.box(end,0,h-.7,.14,end.w+.41,.46,.64,cream)
    s.trim.box(end,0,h-.28,.19,end.w+.57,.17,.83,cap)
    s.pane(end,0,13.28,.22,2.05,1.69,'pair')
    s.trim.box(end,0,14.26,.17,2.28,.26,.19,cream)
    s.trim.box(end,0,15.88,.207,.36,.61,.12,ivory)
    const x=side*6.68
    for(const y of [3.44,8.36]){
      for(let i=-1;i<=1;i++)s.pane(design,x+i*1.63,y,.058,1.44,2.91,'curtain',y<4)
      for(const t of [-1,1])s.trim.box(design,x,y+t*1.57,.079,5.19,.18,.21,cream)
    }
    s.pane(design,x,.79,.05,4.96,.73,'pair')
    s.gable(design,x,.052,4.49,6.17,h,3.21,c,slate,edge)
    s.pane(design,x,h+1.01,.096,1.43,1.41,'pair')
  }
  s.trim.box(design,0,h-.56,.05,21.32,.38,.48,cream)
  s.trim.box(design,0,h-.27,.17,21.32,.18,.67,cap)
  s.stone.box(design,0,6.11,.23,5.43,12.3,.49,cream)
  s.arch(design,0,3.02,.56,1.46,.31,ivory,0x392f2b)
  s.pane(design,0,1.76,.58,2.94,2.63,'door')
  for(const k of [-1,1]){
    s.trim.box(design,2.58*k,6.17,.44,.44,12.15,.59,cap)
    for(let j=0;j<14;j++)s.detail.box(design,2.58*k,1.1+j*.78,.53,.6,.23,.54,cream)
    s.column(design,1.71*k,.86,.55,3.17,.16,ivory)
    s.lamp.box(design,2.01*k,2.48,1.23,.35,.41,.37)
  }
  spread(4,4.8,.63,x=>s.pane(design,x,8.19,.504,1.07,3.35,'curtain'))
  s.trim.box(design,0,5.88,.53,5.79,.62,.62,cream)
  s.trim.box(design,0,10.46,.53,5.82,.54,.83,cream)
  for(let j=0;j<14;j++)s.detail.box(design,-2.58+j*.397,11.14,.66,.125,.87,.16,cap)
  s.trim.box(design,0,11.61,.57,5.58,.21,.68,cream)
  s.brick.box(design,0,12.86,.19,5.17,3.21,.68,c)
  s.arch(design,0,14.36,.55,1.66,.25,edge,c)
  for(const side of [-1,1])s.arch(design,side*2,13.05,.557,.68,.16,edge,c)
  s.pane(design,0,12.81,.592,2.42,1.93,'pair')
  s.trim.box(design,0,14.98,.621,.56,.63,.11,cream)
  s.stairs(design,0,.67,4.72,.56,3,.68,true)
  s.paving(design,0,2.19,4.19,7.49)
  s.sign(design,5.1,5.32)
  for(const k of [-1,1])s.hedge(design,6.95*k,2.06,7.81,.63,1.44)
}

// Half-timbered north elevation facing Browning Amphitheater.
// https://honors-scholars.osu.edu/
function tudor(s:Campus,f:Bay,x:number,z:number,w:number,h:number,d:number,r:number) {
  const timber=0x4a2e25
  s.trim.box(f,x,h-1.64,z-.035,w,3.28,.14,ivory)
  s.gable(f,x,z+.064,w+.26,d,h,r,ivory,slate,timber,s.trim)
  for(const t of [-3,-2,-1,0,1,2,3]){
    const hTop=h+r*(1-Math.abs(t/3))
    s.trim.box(f,x+t*(w-.19)/6,(hTop+h-3.28)/2,z+.143,.127,hTop-h+3.28,.15,timber)
  }
  for(const y of [h-3.25,h-2.62,h,h+r*.44])s.trim.box(f,x,y,z+.176,y>h?w*.59:w,.135,.165,timber)
  s.pane(f,x,h-1.48,z+.279,w*.59,1.76,'gothic',true)
  s.pane(f,x,h+r*.398,z+.29,1.16,1.16,'gothic')
}
export function kuhn(s:Campus) {
  const h=7.12
  s.shell(h,brick,.39)
  const f=s.face(4)
  s.roof(f,0,.24,19.38,11.81,h+.01,4.71,1.55)
  s.roof(s.face(16),0,.14,7.42,10.92,h+.04,3.48,2.8)
  tudor(s,f,-5.06,.17,5.89,h,6.67,4.61)
  tudor(s,f,.81,.078,5.01,h,5.99,3.71)
  for(const x of [-5.04,.86,6.96])s.pane(f,x,2.31,.127,2.95,2.25,'gothic',true)
  s.pane(f,6.89,5.52,.068,2.57,1.81,'gothic',true)
  s.dormer(f,6.48,-.59,h+.11,1.87,1.49,'gothic')
  for(const i of [0,2,10,11,13,15,16]){
    const face=s.face(i)
    spread(Math.max(1,Math.round(face.w/3.36)),face.w,1.34,x=>{
      for(let j=0;j<2;j++)s.pane(face,x,2.18+3.2*j,.07,1.69,1.94,'gothic',true)
    })
  }
  const entry=s.face(0)
  s.entry(entry,0,.26,.09,1.66,'',0x744735)
  s.gable(entry,0,1.58,3.62,2.58,3.17,1.42,ivory,slate,0x523427,s.trim)
  for(const k of [-1,1])s.trim.box(entry,k*1.45,1.58,1.42,.16,3.17,.16,0x59392c)
  s.stairs(entry,0,.19,2.85,.24,2)
  s.brick.box(f,1.94,9.04,-6,1.37,5.99,1.24,brick)
  s.trim.box(f,1.94,12.06,-6,1.55,.21,1.42,cap)
  s.sign(s.face(13),-3.56,3.6)
  s.hedge(f,-1.9,1.23,12.38,.72,1.23)
}

// https://housing.osu.edu/hms/roomsearch/fechko-house
export function fechko(s:Campus) {
  const h=6.74
  const f=s.face(4), entry=s.face(7)
  s.shell(h,0x98553d,.23)
  s.roof(entry,0,.24,16.29,9.31,h+.04,4.68,4.49)
  tudor(s,f,0,.14,f.w,h,7.6,3.92)
  s.pane(f,0,2.04,.08,2.02,1.86,'gothic',true)
  for(const i of [0,1,3,5,7]){
    const face=s.face(i)
    spread(Math.max(1,Math.round(face.w/3.71)),face.w,1.78,(x,j)=>{
      if(i===7&&j===3)return
      for(let k=0;k<2;k++)s.pane(face,x,2.14+k*3.12,.068,1.03,1.63,'gothic',true,0xe5dacf)
    })
  }
  s.entry(entry,5.64,.36,.12,1.32,'',0x67402c,2.33)
  s.roof(entry,5.64,1.48,2.36,1.91,2.99,.58,.55,copper)
  s.stairs(entry,5.64,.12,2.07,.37,2,.59)
  s.brick.box(entry,.23,5.21,.12,1.17,10.84,1.05,0x8b503d)
  s.stone.box(entry,.23,1.27,.12,1.29,2.66,1.13,0x927862)
  s.trim.box(entry,.23,10.72,.12,1.36,.23,1.22,cap)
  s.paving(turn(entry,5.64,1.36,.71),0,0,1.68,9.09,0x96594b)
  s.sign(f,4.6,1.9)
  s.hedge(f,0,1.19,5.78,.54,.89)
  s.hedge(entry,-.56,1.28,5.7,.83,1.14)
}
