// Exterior references: current OSU Housing photographs for Bradley, Paterson,
// Mack, Canfield and Baker East / West. Oxley: linguistics.osu.edu and The
// Collaborative. Kennedy: ES Architecture roof study and OSU Dining locations.
import { type Campus, type Face, turn, spread, cream, ivory, iron, cap, slate, copper } from './architecture'
import type { Bay } from '../stadium/geometry'

const red=0x9b5946, brown=0x94624e

function leader(s:Campus,f:Face,x:number,h:number) {
  s.detail.box(f,x,h/2,.07,.107,h,.11,0x573d30)
  for(let y=1;y<h;y+=3.2)s.detail.box(f,x,y,.07,.18,.055,.13,0x4b4134)
}

function projectingBay(s:Campus,f:Bay,x:number,y:number,h:number,z=.04) {
  s.trim.box(f,x,y,z+.4,1.86,h,.83,0x586663)
  s.pane(f,x,y,z+.834,1.71,h-.37,'pair')
  for(const k of [-1,1])s.pane(turn(f,x+.94*k,z+.4,k*Math.PI/2),0,y,.02,.72,h-.35,'sash')
  for(const v of [-1,1])s.trim.box(f,x,y+h*.5*v,z+.45,2.07,.15,1.08,0x43524f)
}

// Bradley and Paterson share a service link. Limestone entrance blocks
// project across the brick bedroom ranges, with hipped roofs only over the
// centre and one end. The north steps and address tablets face 12th Avenue.
export function bradleyPaterson(s:Campus) {
  const pat=s.id==='a890100136', h=14.21
  s.shell(h,0xa2664e,1.52)
  const main=s.face(pat?4:0), center=pat?-3.4:-8.7, width=pat?17.3:18.1
  const door=pat?5.22:4.12
  const f=turn(main,center,0)
  s.stone.box(f,0,h*.5+.01,.06,width,h+.19,.31,0xdcd1b9)
  s.trim.box(f,0,h+.15,.08,width+.47,.22,.42,cream)
  for(let i=0;i<s.edges;i++){
    const g=s.face(i)
    if((pat&&i===2)||(!pat&&i===7))continue
    s.band(g,h,.12,.15,cap)
    if(g.w<2.2)continue
    s.band(g,1.53,.083,.11)
    s.band(g,10.95,.074,.12,0xcabca6)
    const n=Math.max(1,Math.round(g.w/(g.w>20?3.25:3.5)))
    if(g.w>=15)leader(s,g,-g.w/2+.34,h)
    spread(n,g.w,Math.min(1.92,g.w/2),(x,j)=>{
      if(i===(pat?4:0)&&Math.abs(x-center)<width/2+1.1)return
      if(pat&&i===5&&j===1){
        s.entry(g,x,1.12,.08,1.5,'',cream,2.24)
        s.stairs(g,x,0,2.46,1.12,6,.87,true)
      }else if(g.w>6&&j%2===0)s.pane(g,x,.73,.032,.94,.64,'sash')
      for(let k=0;k<4;k++){
        if(pat&&i===5&&j===1&&!k)continue
        const pair=(j%3===0||j%3===1&&g.w>18)&&g.w>4.7
        if(!k&&pat&&i===7){projectingBay(s,g,x,2.81,2.63);continue}
        s.pane(g,x,3.12+k*3.05,.038,pair?1.85:1.02,1.59,pair?'studio':'sash',k<=1)
      }
    })
  }
  spread(pat?5:6,width,1.28,(x,j)=>{
    const w=pat?2.19:j===0||j===5?.97:1.96
    if(!pat&&w>1)s.trim.panel(f,x,7.83,.253,w,10.98,0xa2a5a4)
    for(let k=0;k<4;k++){
      if(k===0&&Math.abs(x-door)<2.37)continue
      s.pane(f,x,3+k*3.05,.283,w,pat?1.65:1.94,w>1?'pair':'sash',true)
    }
    if(!pat&&j>0&&j<5)s.trim.panel(f,x,13.91,.269,.19,.73,0xbeafa0)
  })
  s.entry(f,door,1.08,.25,2.39,pat?'191':'221',cream,2.48)
  s.stairs(f,door,.24,6.81,1.08,6,1.65,true)
  s.paving(f,door,3.75,3.27,pat?4.39:11.73)
  if(pat)s.paving(f,-2.68,6.16,12.51,1.94,0xc2bcb1,.059)
  s.hedge(f,-4.38,1.03,8.94,.59,1.07)
  s.sign(f,door-5.6,pat?5.5:4.32)
  s.roof(f,0,.12,width,10.44,h+.12,2.74,4.1,0x898983)
  if(!pat){
    const side=s.face(18)
    s.roof(side,8.82,.12,14.36,10.38,h+.11,2.79,4,slate)
  }
  s.vents(s.face(pat?14:3),pat?1:-6,-5,h)
  // Scarlet wave lounge chairs from the paired front lawns.
  const seats=turn(f,-5.46,4.96,-.27)
  s.outdoor(seats,()=>{
  for(const x of [-1.02,0,1.02]){
    const y=[.1,.31,.44,.48,.47,.42,.53,.81,.92]
    for(let i=0;i<y.length-1;i++){
      const a=.87-i*.23,b=a-.23
      s.detail.quad(seats(x-.4,y[i],a),seats(x+.4,y[i],a),seats(x+.4,y[i+1],b),seats(x-.4,y[i+1],b),0xbb1827)
      for(const k of [-1,1]){
        const side=turn(seats,x+.4*k,0,Math.PI/2)
        s.beam(side,-a,y[i],-b,y[i+1],0,.063,.045,0x9f1825)
      }
    }
    s.detail.box(seats,x,.2,-.47,.54,.47,.09,0x921e26)
  }
  })
}

// Collegiate Gothic ranges, narrow steel casements and pale limestone quoins.
function gothicRange(s:Campus,h:number,main:number,omit:number[],baker=false) {
  for(let i=0;i<s.edges;i++){
    if(omit.includes(i))continue
    const f=s.face(i)
    if(f.w<2.2)continue
    const n=Math.max(1,Math.round(f.w/(baker?3.89:3.36)))
    s.band(f,h,.15,.17,baker?0x62463c:cream)
    s.band(f,baker?3.66:4.16,.1,.16,cream)
    if(baker)s.band(f,10.66,.105,.124,cap)
    if(f.w>10){
      leader(s,f,-f.w/2+.27,h)
      if(f.w>27)leader(s,f,f.w/2-.31,h)
    }
    spread(n,f.w,Math.min(f.w*.5,baker?2.05:1.73),(x,j)=>{
      if(i===main&&Math.abs(x)<1.39)return
      if(baker&&(i===1&&j===0||i===7&&(j===0||j===n-1)))return
      const paired=(n>2&&j%4!==0)
      const width=paired?(baker?1.79:1.44):.94
      for(let k=0;k<4;k++){
        const y=(baker?1.9:2.25)+k*3.12
        const w=k===0&&baker?width*1.03:width
        s.pane(f,x,y,.046,w,baker?1.58:1.72,baker?(paired?'green':'sash'):'gothic',k<1,baker?0xcdd9ce:0xffffff)
        if(!baker&&k===0&&j%4===1){
          s.detail.box(f,x,3.21,.065,width+.32,.18,.18,cream)
          for(const side of [-1,1])s.detail.box(f,x+side*(width/2+.048),2.25,.054,.115,1.84,.12,cream)
        }
      }
    })
  }
}

function fins(s:Campus,f:Bay,x:number,y:number,w:number,n:number){
  spread(n,w,.2,u=>s.trim.box(f,x+u,y,.12,.13,1.02,.16,cream))
  for(const dy of [-.51,.51])s.trim.box(f,x,y+dy,.1,w+.1,.105,.21,ivory)
}

export function mack(s:Campus) {
  const h=13.95
  s.shell(h,brown,.92)
  gothicRange(s,h,21,[8,20,21])
  const f=s.face(21)
  const x0=-20.13
  spread(16,f.w,2.26,(x,j)=>{
    if(Math.abs(x-x0)<2.1)return
    const w=j%4===2?1.03:1.65
    for(let k=0;k<4;k++){
      s.pane(f,x,2.35+k*3.16,.07,w,1.72,'gothic',k<=1)
      if(j===1||j===14){
        s.detail.panel(f,x,3.35+k*3.16,.079,w+.28,.18,cream)
        for(const d of [-1,1])s.trim.box(f,x+d*1.03,7.48,.082,.19,12.87,.18,cream)
      }
    }
  })
  for(const y of [1,4.09,10.17,13.95])s.band(f,y,.105,.17)
  for(const x of [-17.35,9.2,23.6])leader(s,f,x,h)
  for(const x of [-20.13,-12.38,-5.63,6.72]){
    s.gable(f,x,.14,5.92,6.84,h,3.32,brown)
    s.pane(f,x,h+.96,.183,1.17,1.58,'gothic')
  }
  s.roof(f,0,.02,55.36,14.07,h+.01,4.08,3.92)
  s.roof(s.face(22),.1,.09,33.2,12.9,h+.012,3.62,5.12)
  s.roof(s.face(3),.3,.12,16.66,10.33,h+.09,1.53,2.86,copper)
  s.roof(s.face(9),1,.21,22.87,12.43,h+.018,3.13,5.1)
  spread(5,32,2.02,x=>s.dormer(s.face(4),x,-.59,h+.05,1.77,1.56,"gothic",cap))
  const entrance=turn(f,x0,0)
  s.stone.box(entrance,0,7.64,.08,3.63,12.85,.29,0xc6b8a3)
  for(let j=0;j<3;j++)s.pane(entrance,0,5.66+3.04*j,.26,1.89,1.98,'gothic',true)
  s.entry(entrance,0,1.49,.23,1.92,'1698',ivory,2.44)
  s.stone.box(entrance,0,.72,2.04,7.1,1.53,4.18,0xb5a892)
  s.trim.quad(entrance(-1.91,4.19,1.84),entrance(1.91,4.19,1.84),entrance(1.91,4.92,.24),entrance(-1.91,4.92,.24),0x525a5c)
  s.stairs(entrance,0,4.04,3.5,1.47,8,.23,true)
  for(const d of [-1,1]){
    s.brick.box(entrance,2.66*d,.82,4.16,1.82,1.82,5.46,brown)
    s.trim.box(entrance,2.66*d,1.79,4.16,1.91,.17,5.58,cream)
    s.trim.box(entrance,2.7*d,.92,6.95,.36,1.88,.43,cream)
  }
  s.paving(entrance,0,6.87,2.98,1.07)
  s.sign(entrance,8.38,6.57)
  s.hedge(entrance,12.52,1.34,16.93,.8,1.29)
  s.hedge(entrance,-5.56,1.36,3.37,.71,1.16)
  const south=s.face(12,16)
  projectingBay(s,south,0,8.55,9.31,.03)
}

export function canfield(s:Campus) {
  const h=13.93
  s.shell(h,0xa5614d,.65)
  gothicRange(s,h,-1,[21,24])
  const south=s.face(21)
  for(const k of [-1,1]){
    s.gable(south,k*2.74,.15,5.67,6.4,h,3.2,red,slate,ivory)
    for(const y of [2.23,5.4,8.62,11.75])s.pane(south,k*3.81,y,.077,1.19,1.81,'gothic',y<4)
    s.detail.box(south,k*2.76,h+1.29,.18,.14,1.02,.09,0x572b1f)
  }
  for(const y of [2.27,11.88]){
    s.trim.box(south,0,y,.18,2.81,2.42,.49,cream)
    s.pane(south,0,y,.441,2.31,1.91,'gothic')
    s.trim.box(south,0,y-1.19,.28,3.12,.19,.67,ivory)
  }
  for(const k of [-1,1])s.pane(south,.96*k,7.42,.07,.87,4.22,'gothic')
  s.trim.box(south,0,10.57,.53,3.09,.22,1.11,cream)
  for(const y of [10.79,11.56])s.detail.box(south,0,y,1.01,2.84,.05,.055,iron)
  for(let j=-7;j<=7;j++)s.detail.box(south,j*.2,11.11,1.01,.039,.93,.045,iron)
  for(const k of [-1,1]){
    s.detail.box(south,k*1.39,11.56,.73,.05,.057,.55,iron)
    s.trim.box(south,k*.84,10.37,.48,.29,.47,.71,cream)
  }
  for(let i=0;i<5;i++)s.trim.box(south,(i-2)*.79,3.64,.145,.35,i%2?.4:.75,.34,ivory)
  s.trim.box(south,0,h-.49,.09,.46,1.92,.19,cream)
  s.sign(south,3.93,4.31)
  s.hedge(south,.38,1.37,9.75,.65,1.31)
  s.roof(s.face(20),9.88,.09,49.38,11.21,h+.055,3.01,4.57)
  s.roof(s.face(23),0,.09,27.9,11.61,h+.02,2.98,4.34)
  s.roof(s.face(16),15.48,.1,15.18,10.72,h+.015,2.93,4.19)
  s.trim.box(s.face(20),9.88,h+2.64,-5.52,40.14,.94,3.21,copper)
  s.trim.box(s.face(23),0,h+2.67,-5.67,19.19,.86,2.79,copper)
  for(const i of [5,20,23]){
    const f=s.face(i)
    spread(i===23?3:2,f.w,5.23,x=>s.dormer(f,x,-.58,h+.09,1.58,1.27,'gothic',0x9c968c))
  }
  s.vents(s.face(16),-4,-4.26,h+.03)
  s.entry(s.face(19),0,.22,.24,1.58,'',cream)
  s.stairs(s.face(19),0,.31,2.52,.23,2)
  s.paving(s.face(19),0,1.69,2.37,10.6)
  const fence=turn(south,-6.72,1.15)
  fins(s,fence,0,.75,4.45,19)
}

export function baker(s:Campus) {
  const h=13.32
  s.shell(h,0x97624f,3.56)
  gothicRange(s,h,-1,[14,15,16,17,18,23,24,25,26,27],true)
  // The three long pavilion ridges have broad strips of weathered metal.
  const spans:[number,number,number,number,number][]=[
    [34,0,46.64,11.19,3],[4,17,70.11,11.64,2.8],[12,14.24,63.14,11.08,3.1],
    [1,0,30.16,11.31,3.1],[7,-1.24,44.52,13.96,3.72],[13,0,22.57,9.19,2.26]
  ]
  for(const [i,offset,w,d,rise] of spans){
    const f=s.face(i)
    // Along east elevations, positive local x points north.
    const x=(i===4||i===12)?-offset:offset
    s.roof(f,x,.1,w,d,h+.025,rise,3.26,0x73777a)
    s.trim.box(f,x,h+rise*.9,-d*.5,w-6.68,rise*.31,d*.26,copper)
  }
  for(const idx of [0,1,2,4,7,10,12,13,19,20,30,31,32,34]){
    const f=s.face(idx)
    spread(Math.max(1,Math.round(f.w/5.94)),f.w,3.06,x=>{
      s.dormer(f,x,-.54,h+.09,1.93,1.5,'green',0xd5d2c8,slate)
    })
  }
  for(const i of [1,7]){
    const f=s.face(i)
    const x=-f.w/2+2.05
    const entrance=turn(f,x,0)
    s.stone.box(entrance,0,2.93,.085,3.73,5.96,.27,cream)
    s.pane(entrance,0,5.04,.237,1.86,1.7,'green')
    s.entry(entrance,0,.09,.26,2.09,i===1?'129':'93',ivory,2.64)
    for(const k of [-1,1]){
      s.trim.box(entrance,k*1.53,4.21,.18,.3,3.39,.33,ivory)
      s.trim.box(entrance,k*1.53,5.94,.18,.44,.25,.44,cream)
    }
    s.trim.box(entrance,0,6.04,.21,.59,.81,.26,cream)
    s.mark(entrance,0,3.38,.241,2.62,.27,i===1?'BAKER HALL WEST':'BAKER HALL EAST',0x5f4e3c)
    s.paving(entrance,0,.31,2.4,i===1?22.7:2.06)
    s.sign(f,-1.92,i===1?14.6:12.2)
    s.hedge(f,-1.84,1.41,8.73,.73,1.1)
    const rack=turn(f,5.25,2.56)
    for(let j=0;j<7;j++){
      const a=j*.85-2.55
      for(const k of [-1,1])s.detail.box(rack,a+k*.27,.31,0,.04,.66,.04,iron)
      s.arch(rack,a,.64,.032,.249,.04,iron,0)
    }
  }
  const middle=s.face(7)
  s.entry(middle,middle.w/2-2.23,.08,.06,2.1,'113',ivory)
  s.paving(middle,middle.w/2-3.8,.24,5.08,4.1)
  for(let j=0;j<3;j++)projectingBay(s,s.face(4),-12.46,5.01+3.09*j,3.04)
  s.vents(middle,-5.4,-11,h+3.65)
  for(const i of [14,21,29,33]){
    const f=s.face(i)
    s.entry(f,0,.18,.08,1.73,'',cream,2.54)
  }
  // The former common rooms occupy a low flat-roofed projection to the south.
  const addition=s.face(25)
  s.trim.box(addition,0,h+.14,-11.05,29.6,.33,22.41,0x9d998d)
  for(const i of [24,25,26]){
    const f=s.face(i)
    s.band(f,h,.22,.38)
    spread(Math.round(f.w/3.65),f.w,1.87,x=>{
      for(let j=0;j<3;j++)s.pane(f,x,2.25+4.14*j,.078,2.77,2.68,'green')
    })
  }
  s.vents(addition,-8.5,-7.37,h+.32,2)
}
