import { base, bar, iron, pale, steel } from '../northCampus/structure'
import { type Bay } from '../stadium/geometry'
import { aluminum, bronze, calcite, copper, granite, shadow, zinc, type Parcel } from './site'

// Smith and McPherson share patterned brick bases, storey-height windows
// and green spandrels. The openings, roof profiles and entrances differ.
// https://maps.osu.edu/components/building_photos/building-image-065.jpg
// https://maps.osu.edu/components/building_photos/building-image-053.jpg
// https://u.osu.edu/buildinghistory/smith-laboratory/
// https://library.osu.edu/osu-buckeye-stroll/m-buildings
export function courses(m:Parcel,f:Bay,w:number,top:number) {
  for(const [y,h,d] of [[.49,1.61,.12],[1.29,.17,.266],[5.25,.23,.258],
    [5.61,.49,.285],[14.23,.57,.287],[top-1.21,.323,.39],[top-.83,.257,.483],[top-.19,.27,.615]]){
    m.solid.box(f,0,y,.063,w+d*.66,h,d,y===.49?granite:pale)
  }
  for(let j=0;j<9;j++)m.solid.panel(f,0,1.42+j*.439,.062,w,.076,0x713b2c)
  for(const s of [-1,1]){
    const x=s*(w/2-1.67)
    m.pier(f,x,5.92,3.36,7.94,.084,.104,0xf8decf)
    for(let j=0;j<16;j++)m.solid.panel(f,x,6.06+j*.483,.112,3.34,.092,0x733b2f)
    for(const y of [5.19,5.44,5.89,14.03,14.54,top-1.36]){
      m.solid.box(f,x,y,.106,3.38,.104,.338,pale)
    }
  }
}

function pilasters(m:Parcel,f:Bay,w:number,smith:boolean,doors:number[]) {
  const step=smith?3.76:3.52
  const n=Math.max(1,Math.round((w-5.66)/step)),dx=(w-5.66)/n
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*dx
    if(doors.some(u=>Math.abs(x-u)<2.84))continue
    const size=dx*.553, tint=smith?0x9a9a82:0x686c5c
    m.sash(f,x,1.82,size,2.72,j,.088,granite,smith?'regular':'dark')
    m.solid.panel(f,x,9.87,.068,size+.163,8.03,tint)
    for(const y of [6.12,10.58]){
      m.sash(f,x,y+.41,size,2.9,j+Math.floor(y),.097,bronze,smith?undefined:'dark')
      if(smith)for(const k of [-.58,.58])m.solid.panel(f,x+k,y+1.84,.19,.05,2.83,pale)
    }
    for(const k of [-.36,-.18,0,.18,.36])
      m.solid.panel(f,x+k*size,10.16,.087,.061,1.049,0xb1ab8f)
    m.sash(f,x,14.97,size-.177,2.36,j+4,.056,pale,smith?'regular':'dark')
    if(!smith)for(const s of [-1,1])m.solid.box(f,x+s*(size-.117)/2,16.12,.071,.113,2.53,.159,pale)
    if(j&&dx>2.65)m.pier(f,x-dx/2,5.95,dx*.301,7.971,.17,.207,0xffe2cc)
  }
}

function pediment(m:Parcel,f:Bay,x:number,y:number,w:number) {
  const a=f(x-w,y,.74),b=f(x,y+w*.31,.74),c=f(x+w,y,.74)
  m.solid.quad(a,b,c,c,pale)
  m.solid.quad(a,f(x-w,y,-.063),f(x,y+w*.31,-.063),b,granite)
  m.solid.quad(c,f(x+w,y,-.063),f(x,y+w*.31,-.063),b,granite)
  bar(m.solid,a,b,.103,calcite)
  bar(m.solid,b,c,.103,calcite)
}

export function mcpherson(m:Parcel) {
  const top=18.87
  m.fitRoof(top,17.3)
  for(const {i,f,w} of m.shell(m.plan,top,0xffe5de,-1.19,copper)){
    if(w<1.2)continue
    const gates=i===12?[-35.78,-4.34,27.75]:i===4?[-17.31,13.65]:i===8?[-2.52]:[]
    courses(m,f,w,top)
    if(w>11.5)pilasters(m,f,w,false,gates)
    else if(w>=7)for(const y of [1.74,6.49,10.93,14.82])m.sash(f,0,y,1.82,2.47,i,.105,bronze,'dark')
    for(const x of gates){
      m.entry(f,x,2.64,'McPHERSON',{depth:.163,rise:.46,classic:true})
      m.solid.box(f,x,4.69,.251,4.21,.902,.559,pale)
      m.solid.box(f,x,5.16,.328,4.61,.176,.671,granite)
      pediment(m,f,x,5.37,2.32)
      for(const side of [-1,1]){
        m.solid.box(f,x+side*2.42,3.54,.136,.309,.666,.291,iron)
        m.cell(f,'bulb',x+side*2.42,3.48,.31,.214,.399)
      }
      for(const y of [6.66,11.07,14.99])m.sash(f,x,y,2.03,2.49,2,.113,bronze,'dark')
    }
  }
  // Long ridge, end returns, dormers, and the low-roofed service court.
  m.hip(-5.57,.06,18.08,93.99,top,3.19,copper)
  m.hip(-1.22,-41.96,25.31,10.06,top+.081,2.76,0x8da3a4)
  m.hip(-1.63,42.02,25.36,10.19,top+.077,2.67,0x82999a)
  m.hip(.17,12.19,22.15,21.54,top+.074,3.06,copper)
  m.hip(6.79,29.97,6.53,14.34,top+.046,1.26,copper)
  for(const z of [-25.71,-15.14,5.81,15.36,26.74]){
    m.solid.box(base,-10.11,top+1.06,z,7.13,1.99,6.29,0x7f9798)
    m.hip(-10.11,z,7.12,6.29,top+2.035,1.03,copper)
  }
  m.air(12.74,12.46,top,4.18,18.72,1.73)
  m.solid.box(base,-4.62,top+3.21,-19.46,3.21,.98,12.73,iron)
  for(let j=0;j<5;j++)m.condenser(-4.64,-24.22+j*2.41,top+3.69,.93)
}

// A silvery hemispherical dome rises above the high north rooftop at Smith.
function observatory(m:Parcel,top:number) {
  const x=7.02,z=-27.53,r=2.89
  m.solid.box(base,x,top+1.74,z,13.89,3.47,15.46,0x948c87)
  m.roof(x,z,13.89,15.46,top+3.5,0xd7cfc1)
  m.drum(x,z,top+3.51,r,.72,r,steel,20)
  const t=top+4.23
  for(let k=0;k<6;k++){
    const a=k*Math.PI/12,b=a+Math.PI/12
    m.drum(x,z,t+r*Math.sin(a),r*Math.cos(a),r*(Math.sin(b)-Math.sin(a)),r*Math.cos(b),
      k===0?zinc:aluminum,20)
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/12,b=a+Math.PI/12
    bar(m.solid,[x,t+(r+.06)*Math.sin(a),z+(r+.06)*Math.cos(a)],
      [x,t+(r+.06)*Math.sin(b),z+(r+.06)*Math.cos(b)],.171,iron)
  }
  m.air(x,z-4.83,top+3.53,3.93,3.6,1.46)
}

export function smith(m:Parcel){
  const top=18.82
  m.fitRoof(top,16.5)
  for(const {i,f,w} of m.shell(m.plan,top,0xffe5d6,-1.05,0xabaaa7)){
    const gates=i===0?[-23.32,24.68]:i===1?[-1.89]:i===6?[-27.24]:[]
    courses(m,f,w,top)
    if(w>8)pilasters(m,f,w,true,gates)
    for(const x of gates){
      if(i===1){
        m.entry(f,x,2.18,'SMITH LABORATORY',{classic:true,rise:.18})
        for(const y of [6.69,11.21,14.97])m.sash(f,x,y,1.89,2.35,3,.13,pale)
      }else{
        m.solid.panel(f,x,9.82,.208,3.91,7.87,shadow)
        for(let k=0;k<3;k++)m.cell(f,'lab',x,5.94+2.56*k,.239,3.71,2.54,0xa5b6aa)
        for(const s of [-1,1])m.pier(f,x+s*2.27,.47,.69,13.38,.73,.82,0xfce4d6)
        m.entry(f,x,3.38,'SMITH LABORATORY',{depth:.34,rise:.79,shade:2.96})
        m.sash(f,x,14.86,2.09,2.44,3,.08,pale)
      }
    }
    if(w>15)for(let k=0;k<2;k++)m.solid.panel(f,0,17.63+k*.203,.325,w,.072,bronze)
  }
  m.fitRoof(1,1)
  // Smith has a high membrane roof inside the north parapet, and two
  // raised penthouses. The dome sits on the smaller of the two.
  m.solid.box(base,-.08,18.27,-26.4,41.01,3.61,39.56,0x869598)
  m.roof(-.08,-26.4,41.05,39.58,20.1,0xa09f9c)
  observatory(m,20.1)
  m.air(.21,0,16.5,26.34,13.23,6.97)
  m.air(1.06,30.52,16.5,12.73,6.41,3.52)
  m.air(9.43,30.54,16.5,3.86,6.18,5.25)
  m.air(-13.88,31.39,16.5,4.01,4.79,1.09)
  for(let j=0;j<5;j++)m.condenser(-16.85,-4.22+j*2.55,16.5,.91)
  for(const u of [-17.09,-10.05,-3.95,16.19]){
    m.drum(u,-39.13,20.1,.53,1.37,.44,zinc)
    m.drum(u,-39.13,21.47,.59,.144,.56,steel)
  }
}
