// William H. Hall complex elevations from the 2026 OSU Housing photographs.
// https://housing.osu.edu/hms/roomsearch/neil-building
// https://housing.osu.edu/hms/roomsearch/worthington-building
// https://housing.osu.edu/hms/roomsearch/scholars-east
// https://housing.osu.edu/hms/roomsearch/scholars-west
import { type Campus, turn, spread, cream, ivory, iron, cap, slate } from './architecture'
import type { Bay } from '../stadium/geometry'

const amber=0xb47051, oxide=0x595251, gray=0x545558

function shed(s:Campus,f:Bay,x:number,y:number,d:number,w=4.78) {
  s.trim.box(f,x,y+1.36,-1.22,w,2.77,2.88,gray)
  for(const k of [-1,1])s.pane(f,x+k*w*.224,y+1.47,.23,1.16,1.74,'sash')
  s.trim.quad(f(x-w/2-.12,y+2.84,.51),f(x+w/2+.12,y+2.84,.51),
    f(x+w/2+.12,y+3.48,-d),f(x-w/2-.12,y+3.48,-d),0x5e5e62)
  s.trim.box(f,x,y+2.8,.38,w+.31,.166,.38,iron)
}

function blade(s:Campus,f:Bay,x:number,h:number,w:number,d:number,project=true) {
  s.brick.box(f,x,h-.35,.19,w,.79,.44,amber)
  s.gable(f,x,.43,w+.06,d,h,5.55,amber,gray,0x72655c)
  for(const k of [-1,1])s.pane(f,x+.717*k,h+1.07,.49,1.21,1.87,'sash',true)
  if(project){
    s.trim.box(f,x,9.75,.49,3.19,6.44,1.09,oxide)
    s.trim.box(f,x,13.07,.63,3.55,.19,1.39,iron)
    for(const k of [-1,1]){
      for(const y of [8.29,11.37])s.pane(f,x+k*.693,y,1.049,1.14,1.64,'sash')
    }
    s.detail.box(f,x,9.75,1.06,.11,6.26,.12,iron)
  }
  s.trim.panel(f,x,h+3.33,.45,.33,1.13,0x7e4c38)
}

function halls(s:Campus,h:number,skip:number[],neil=false) {
  s.shell(h,amber,neil?1.11:.65)
  for(let i=0;i<s.edges;i++){
    const f=s.face(i)
    if(f.w<2.27)continue
    s.band(f,h,.19,.22,oxide)
    s.band(f,3.94,.068,.141,0x894d39)
    if(skip.includes(i))continue
    const shops=neil&&[0,1,35,36].includes(i)
    const n=Math.max(1,Math.round(f.w/3.39))
    spread(n,f.w,1.74,(x,j)=>{
      for(let k=0;k<4;k++){
        if(k===0&&shops)continue
        if(neil&&(i===0&&j===1||i===1&&j===n-2)&&k>1)continue
        const y=2.12+3.11*k
        s.pane(f,x,y,.044,1.1,1.67,'sash',k===0||k===1&&shops)
        s.detail.panel(f,x,y+1.01,.028,1.22,.214,0x9e5d44)
      }
    })
    if(f.w>9.4){
      s.detail.box(f,f.w/2-.22,h/2,.073,.093,h,.12,iron)
    }
    if(shops){
      const bays=Math.max(1,Math.round(f.w/4.1))
      spread(bays,f.w,f.w*.5/bays,(x,j)=>{
        s.pane(f,x,1.93,.053,f.w/bays-.17,3.69,j===2?'door':'dining')
        s.trim.box(f,x+f.w/bays*.5,1.98,.11,.22,4.08,.32,0xb5a992)
      })
    }
  }
}

export function neil(s:Campus) {
  const h=13.33
  halls(s,h,[],true)
  const n=s.face(1)
  // A low membrane roof is surrounded by a steep pitched perimeter. Break up
  // the long Neil elevation at every setback of the historic street line.
  for(const idx of [0,1,4,5,6,7,14,17,22,24,27,28,30,32,35,36]){
    const f=s.face(idx),d=Math.min(10.07,f.w*.85)
    s.roof(f,0,.24,f.w+.32,d,h+.041,4.76,Math.min(2.08,d*.39),gray,amber)
  }
  for(const idx of [0,1,36,35,6,32,30,28,27,24]){
    const f=s.face(idx),n=Math.max(1,Math.round(f.w/6.42))
    spread(n,f.w,3.26,(x,j)=>{
      if(idx===0&&j===0||idx===1&&j===n-1||idx===32&&j===1||idx===28&&j===1)return
      shed(s,f,x,h,3.9)
    })
  }
  blade(s,n,12.71,h,8.14,8.02)
  blade(s,s.face(0),-4.93,h,8.15,8.03)
  blade(s,s.face(32),0,h,7.72,7.9,false)
  blade(s,s.face(28),.38,h,7.71,7.92,false)
  for(const idx of [0,36,35]){
    const f=s.face(idx),store=idx===36
    const x=idx===0?4.26:0
    const w=idx===0?7.8:f.w
    s.trim.box(f,x,3.71,.92,w,.21,1.96,0x2c4745)
    const n=Math.floor(w/2.16)
    spread(n,w,.76,u=>{
      s.detail.box(f,x+u,3.54,.86,.16,.19,1.93,0x45635d)
      s.lamp.box(f,x+u,3.42,1.35,.25,.038,.17)
    })
    if(idx===0||store){
      const sign=store?'Marketplace on Neil':'Marketplace C-Store'
      s.trim.box(f,x,3.69,1.92,6.01,.6,.17,0x405853)
      s.mark(f,x,3.7,2.02,5.89,.53,sign)
    }
  }
  s.sign(n,7.96,2.22)
  s.vents(n,-18.56,-56.69,h,4)
  s.vents(n,2.3,-31.26,h,3)
  for(const i of [7,17,30]){
    const f=s.face(i)
    s.entry(f,.06,.42,.05,1.97,'',cream)
    s.stairs(f,.06,.26,3.79,.42,3,.61,true)
  }
}

export function worthington(s:Campus) {
  const h=13.64
  halls(s,h,[2,4])
  const north=s.face(2),east=s.face(5)
  s.roof(east,0,.26,42.84,10.72,h+.03,4.55,4.27,gray)
  s.roof(north,-4.4,.16,28.16,11.02,h+.06,4.56,4.22,gray)
  s.roof(s.face(9),.08,.21,22.31,9.96,h+.06,4.63,3.53,gray)
  s.roof(s.face(8),-2.81,.17,21.1,10.56,h+.07,4.47,5.26,gray)
  s.roof(s.face(11),.02,.19,10.24,8.57,h+.05,4.34,3.09,gray)
  s.roof(s.face(10),-.05,.23,9.31,11.46,h+.04,4.53,3.51,gray)
  for(const idx of [5,8,9,11]){
    const f=s.face(idx)
    spread(Math.round(f.w/11.9),f.w,5.47,(x,j)=>{
      if(idx===5&&j===2)blade(s,f,x,h,7.27,6.28,false)
      else shed(s,f,x,h,3.03,5.13)
    })
  }
  const tower=s.face(4)
  blade(s,tower,0,h,8.99,7.26,false)
  for(const u of [-.74,.74])for(let j=0;j<4;j++){
    s.pane(tower,u,2.16+j*3.09,.061,1.18,1.81,'sash',true)
  }
  for(const x of [-2.44,1.09,4.53,7.87]){
    for(let j=0;j<4;j++)s.pane(north,x,2.14+3.08*j,.061,1.23,1.77,'sash',true)
  }
  const f=turn(north,-6.52,0)
  s.trim.box(f,0,7.22,.032,2.43,8.27,.23,0x726450)
  for(let j=0;j<3;j++)s.pane(f,0,4.61+2.56*j,.171,2.12,2.54,'dining')
  s.arch(f,0,10.91,.19,1.06,.12,cream)
  s.entry(f,0,.73,.08,2.03,'',0x756758,2.37)
  s.stairs(f,0,.26,3.31,.7,4,.66,true)
  s.paving(f,0,2.16,3.08,.94)
  for(const k of [-1,1]){
    const cheek=turn(f,1.79*k,.88,Math.PI/2)
    s.brick.box(cheek,-.67,.34,0,2.04,.89,.39,amber)
    s.beam(cheek,0,1.33,-1.72,.63,0,.16,.48,cream)
    s.trim.box(cheek,-1.67,.29,0,.37,.62,.42,cream)
  }
  s.hedge(north,2.27,1.09,13.08,.84,1.26)
  shed(s,north,3.92,h,3.74)
  s.sign(north,6.97,2.42)
  s.vents(east,-.53,-13.6,h)
}

// A pair of mirrored three-storey houses, with a front gable above the stair
// and long metal porch roofs on square columns with stone caps.
export function scholars(s:Campus) {
  const east=s.id==='a1022360370',h=10.83
  const red=0xb16b50
  s.shell(h,red,.74)
  for(let i=0;i<s.edges;i++){
    const f=s.face(i)
    if(f.w<3.91)continue
    s.band(f,h,.13,.16,cap)
    spread(Math.max(1,Math.round(f.w/3.19)),f.w,1.68,(x,j)=>{
      for(let k=0;k<3;k++){
        if(k===0&&(i===2||i===4)&&Math.abs(x)<3.4)continue
        s.pane(f,x,2.41+k*3.19,.064,1.27,1.84,'sash',true)
        s.detail.panel(f,x,3.39+k*3.19,.068,1.43,.167,cream)
      }
    })
  }
  const front=s.face(east?4:2)
  const axis=east?1:-1
  const x=axis*4.72
  s.roof(front,x,.22,22.34,25.1,h+.042,4.66,9.16,gray)
  s.gable(front,0,.15,9.83,8.77,h,4.64,red,gray,cream)
  for(const k of [-1,1])s.pane(front,k*.72,h+.98,.18,1.16,1.7,'sash')
  const portico=turn(front,x,.063)
  s.brick.box(portico,0,.61,.69,12.21,1.29,3.12,red)
  s.trim.box(portico,0,1.27,.69,12.39,.17,3.27,cream)
  for(const u of [-5.62,-3.96,3.96,5.62]){
    s.trim.box(portico,u,2.77,1.86,.45,2.97,.47,ivory)
    for(const y of [1.42,4.16])s.trim.box(portico,u,y,1.86,.64,.16,.65,cream)
  }
  s.trim.box(portico,0,4.39,.57,13.31,.29,4.36,0x3a4246)
  s.roof(portico,0,2.86,13.42,4.51,4.57,.91,1.8,0x52595f)
  const door=axis*1.89
  s.entry(portico,door,1.32,.08,2.29,'',ivory,2.68)
  s.pane(portico,-2.29*axis,2.52,.068,1.26,1.72,'sash',true)
  for(const k of [-1,1])s.lamp.box(portico,door+k*1.67,3.56,.28,.29,.21,.28)
  s.stairs(portico,0,2.29,3.47,1.31,7,.19,true)
  for(const k of [-1,1]){
    s.hedge(portico,k*5.71,2.92,7.06,.74,1.04)
    s.hedge(portico,k*5.68,3.64,7.14,.43,.57,0x37634b)
    const side=turn(portico,k*1.92,2.18,Math.PI/2)
    s.brick.quad(side(0,-.09,.12),side(-2.61,-.09,.12),side(-2.61,.49,.12),side(0,1.78,.12),red)
    s.brick.quad(side(0,-.09,-.12),side(-2.61,-.09,-.12),side(-2.61,.49,-.12),side(0,1.78,-.12),red)
    s.beam(side,0,1.78,-2.61,.49,0,.16,.38,cream)
    s.brick.box(side,-2.6,.19,0,.46,.71,.41,red)
  }
  s.sign(portico,5.56*axis,3.66)
}

function porch(s:Campus,f:Bay,x:number,color:number,hanley:boolean) {
  const w=9.29,deck=.87
  s.trim.box(f,x,.44,.84,w,.92,2.83,0x988372)
  s.entry(f,x+2.81,deck,.08,1.51,'',color,2.39)
  s.pane(f,x-1.31,2.15,.044,2.94,1.98,'pair',true,0xbeb6a0)
  if(hanley)s.arch(f,x-1.31,2.94,.06,1.49,.23,color)
  s.trim.box(f,x,3.81,.62,w+.11,.33,3.49,color)
  s.roof(f,x,2.43,w+.29,3.69,4.01,.72,1.36,slate)
  for(const u of [-4.33,-1.46,1.57,4.34]){
    s.column(f,x+u,1.97,deck,3.81,.107,color)
    s.trim.box(f,x+u,1.21,1.97,.27,.73,.28,color)
  }
  if(hanley){
    s.trim.box(f,x-1.26,1.7,2.08,6.38,.1,.13,color)
    spread(26,6.19,.05,p=>s.detail.box(f,x-1.27+p,1.25,2.03,.058,.85,.09,color))
  }else{
    s.brick.box(f,x-1.48,1.12,1.99,5.86,.56,.32,0xa54c39)
    s.trim.box(f,x-1.48,1.45,1.99,5.94,.14,.38,color)
  }
  s.stairs(f,x+2.91,2.23,2.23,deck,5,.09,true)
  s.hedge(f,x-1.55,2.78,5.92,.61,.86)
  // The porch door is off-axis from the existing sidewalk. Taper the
  // landing into the narrower footway instead of laying a second path.
  const target=hanley?.77:3.3
  s.detail.quad(f(x+1.8,.058,3.91),f(target-.95,.058,6.82),f(target+.95,.058,6.82),f(x+4.03,.058,3.91),0xbab4aa)
  s.sign(f,x-.81,3.56)
}

// https://housing.osu.edu/hms/roomsearch/hanley-house
// https://housing.osu.edu/hms/roomsearch/pomerene-house
export function alumnae(s:Campus) {
  const hanley=s.id==='a1022360372'
  const h=hanley?7.85:10.24,color=hanley?0xbb996e:0xa6533f,trim=hanley?0x4b382f:0x803d35
  s.shell(h,color,.44)
  for(let i=0;i<s.edges;i++){
    if(i===(hanley?0:2)||!hanley&&i===0)continue
    const f=s.face(i)
    if(f.w<2.86)continue
    s.band(f,h,.16,.22,trim)
    spread(Math.max(1,Math.round(f.w/3.46)),f.w,1.34,x=>{
      for(let j=0;j<(hanley?2:3);j++)s.pane(f,x,2.26+j*3.26,.052,1.16,1.82,'sash',true,0xc9bbae)
    })
  }
  const f=s.face(hanley?0:2)
  const x=hanley?-1.63:0
  porch(s,f,hanley?0:1.76,trim,hanley)
  s.roof(f,hanley?-.49:1.89,hanley?.26:-1.07,hanley?9.45:9.83,hanley?18.37:18.29,h+.036,4.28,4.46,0x625d5a)
  if(hanley){
    s.gable(f,x,.43,6.31,7.31,h,3.32,color,0x625c59,trim)
    s.pane(f,x,8.98,.47,.86,1.41,'sash')
    s.arch(f,x,9.65,.49,.48,.14,0x8b523c,0xa49f94)
    for(const k of [-1,1])s.pane(f,x+k*.86,8.87,.47,.54,1.11,'sash')
    s.dormer(f,3.17,-.06,h+.12,1.89,1.43,'sash',trim,0x625d5a)
    s.pane(f,3.22,5.77,.052,1.17,1.92,'sash',true)
  }else{
    s.roof(f,0,.24,6.29,6.91,h+.05,3.67,3.27,slate)
    s.trim.box(f,0,h,.097,6.34,.38,.53,trim)
    s.trim.box(f,0,6.61,.082,.091,7.14,.14,trim)
  }
  for(const k of [-1,1]){
    const u=x+k*1.21
    s.trim.box(f,u,5.77,.062,1.46,2.37,.16,trim)
    s.pane(f,u,5.77,.17,1.18,2.11,'sash',false,0xdbd0c3)
    if(!hanley){
      s.arch(f,u,6.81,.17,.67,.23,0xaa553b,0x9a9994)
      s.pane(f,u,8.8,.11,1.17,1.02,'sash',true,0xe8d9c1)
    }else s.trim.box(f,u,7.01,.099,1.68,.28,.28,trim)
  }
  s.brick.box(f,-2.49,h+1.78,-6.12,.84,4.15,1.26,color)
  s.trim.box(f,-2.49,h+3.94,-6.12,.96,.19,1.39,cap)
}
