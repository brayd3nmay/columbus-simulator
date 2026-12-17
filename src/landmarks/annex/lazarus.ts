import { elevation } from '../../elevation'
import { bar } from '../northCampus/structure'
import { E,N,S, cream, iron, metal, positions, shadow, stone, type Face } from '../healthCampus/site'
import { cornice } from './detail'
import { lazarusDatum } from './sites'
import type { Site } from './model'

const bronze=0x655546,ivory=0xe9dfcc,terra=0xc4b399

// Rehabilitated terra cotta, bronze frames and the illuminated central
// galleria, based on the renovation architect and developer's photography.
// https://www.schooleycaldwell.com/projects/the-lazarus-building
// https://georgetownco.com/lazarus-building/
function streetGrade(f:Face,x:number,d=.27) {
  const [a,,b]=f(x,0,d)
  return elevation(a,b)-lazarusDatum
}

// The display windows step up a full storey from Front to High. Their
// lower edges follow the terrain, upper floors stay level across the block.
function display(m:Site,f:Face,x:number,step:number,high:boolean,arcade:boolean) {
  const street=streetGrade(f,x)
  const tall=high||street>4.15
  const head=tall?12.69:8.11
  const width=step-.71
  // Leave the original OSM shop plane, lettering and doors unobstructed.
  const store=high&&Math.abs(x-28.45)<step*.5
  const flanking=high&&x>10&&x<36
  const u=x-step/2
  if((!high||Math.abs(u-28.45)>3.43)&&(!arcade||Math.abs(u)>5.15)) {
    m.solid.box(f,u,head*.5-.06,.19,.69,head+.51,.52,ivory)
  }
  m.solid.box(f,u,(31.4+head)*.5,.19,.67,31.4-head,.53,terra)
  if(arcade&&Math.abs(x)<4.91)return tall
  m.panel(f,x,-.21,.019,step+.012,head+.41,ivory)
  if(store) {
    const top=streetGrade(f,28.45,0)+4.45
    if(top<head-.57)m.light(f,'office',x,top,.121,width,head-top-.37)
  } else {
    const split=!tall&&street<1.88
    const top=split?4.97:head-.35
    m.light(f,'curtain',x,.04,.112,width,top-.04,0xbec9bd)
    m.solid.box(f,x,top,.136,width+.09,.22,.33,bronze)
    if(split)m.light(f,'office',x,5.19,.136,width-.04,2.54,0xcad4d2)
    const base=Math.max(.35,street+.89)
    m.fine.box(f,x,base,.205,width,.26,.29,bronze)
    if(!split)m.fine.box(f,x,top-1.59,.183,width,.12,.23,bronze)
    if(flanking) {
      const y=street+3.29,r=width*.49
      m.fine.quad(f(x-r,y,.19),f(x+r,y,.19),f(x+r,y-.51,1.33),f(x-r,y-.51,1.33),iron)
      m.fine.box(f,x,y-.61,1.33,width*.98,.23,.084,iron)
      m.fine.box(f,x,y-.72,1.38,width*.98,.057,.05,0xbe2531)
    }
  }
  if(!tall)m.solid.box(f,x,head,.171,step,.29,.49,ivory)
  return tall
}

function facade(m:Site,f:Face,n:number,high=false,arcade=false) {
  const step=f.w/n,width=step-.94
  for(const x of positions(n,step)){
    const raised=display(m,f,x,step,high,arcade)
    if(high&&x> -5&&x<32)continue
    for(let i=raised?1:0;i<5;i++){
      const y=8.63+i*4.57
      m.light(f,'office',x,y,.108,width,3.71,0xcedeef)
      m.solid.panel(f,x,y+3.99,.146,width+.07,.56,cream)
      for(const s of [-1,1]){
        m.fine.box(f,x+s*width/6,y+1.86,.17,.084,3.71,.14,bronze)
        m.fine.panel(f,x+s*width*.33,y+3.98,.167,width*.27,.31,stone)
      }
      m.fine.box(f,x,y+2.84,.18,width,.078,.133,bronze)
      m.fine.panel(f,x,y+3.98,.178,width*.13,.16,shadow)
    }
    for(const u of [-.23,.23]){
      m.panel(f,x+u*step,32.48,.08,1.48,.98,cream)
      m.light(f,'louver',x+u*step,32.56,.111,1.22,.81)
    }
    m.solid.box(f,x,31.09,.212,width+.11,.79,.38,ivory)
    for(const v of [-1,0,1]){
      m.fine.box(f,x+v*width*.309,31.22,.42,width*.27,.48,.087,stone)
      m.fine.panel(f,x+v*width*.309,31.21,.496,width*.18,.23,cream)
    }
  }
  for(const y of [12.77,34.63])m.ribbon(f,y,.29,.49,ivory)
  m.ribbon(f,35.27,.27,.48,stone)
}

// The High Street addition has a nearly windowless folded marble facade,
// unlike the earlier terra cotta and bronze bays facing Front and Town.
function highStreet(m:Site,f:Face){
  const pale=0xdfbeb1,rose=0x996a60
  m.solid.box(f,10.22,26.65,.37,30.16,27.51,.59,0xc7ad88)
  for(const x of positions(8,3.68,10.22)){
    for(const s of [-1,1]){
      const outer=x+s*.83
      m.solid.quad(f(outer,12.95,.66),f(x,12.95,1.33),f(x,40.49,1.33),
        f(outer,40.49,.66),s>0?0xcda996:pale)
      m.solid.quad(f(outer,40.49,.66),f(x,40.49,1.33),f(x,40.49,.66),f(x,40.49,.66),cream)
    }
    m.fine.box(f,x,26.73,1.34,.08,27.57,.071,cream)
  }
  for(const y of positions(11,2.33,26.67))m.fine.panel(f,10.22,y,.688,29.98,.023,0xb59a79)
  m.solid.box(f,28.51,26.65,.38,6.91,27.51,.62,rose)
  for(const y of positions(6,4.57,26.68)) {
    m.panel(f,28.51,y-.62,.72,4.94,1.25,0x76574d)
    for(const x of positions(4,1.12,28.51))m.light(f,'office',x,y-.46,.77,1.03,.91)
    m.fine.box(f,28.51,y-.59,.84,4.68,.12,.46,pale)
  }
  const threshold=streetGrade(f,5.71,.61)
  m.doors(f,-34.34,Math.max(.07,streetGrade(f,-34.34,.52)),.52,5.57,false)
  m.doors(f,5.71,threshold,.54,4.83,false)
  m.solid.box(f,5.71,threshold+3.89,.87,6.27,.92,1.97,bronze)
  m.text(f,5.71,threshold+3.43,1.92,6,.84,cream,'market')
  // Keep an open walk to the pub door at u = 28.45 and the public pavement.
  for(const x of [12.18,17.61,23.33,34.19]){
    const [a,,b]=f(x,0,2.28)
    m.fine.start({base:elevation(a,b)})
    m.fine.box(f,x,1.22,2.11,.082,2.51,.082,iron)
    m.fine.box(f,x,.81,2.11,1.38,.096,.83,bronze)
    for(const s of [-1,1]){
      m.fine.box(f,x+s*.96,.42,2.11,.48,.094,.61,iron)
      m.fine.box(f,x+s*1.19,.73,2.11,.064,.61,.59,iron)
      for(const d of [1.88,2.34])m.fine.box(f,x+s*.96,.197,d,.081,.43,.067,iron)
    }
    const point=(j:number)=>f(x+1.48*Math.cos(j*Math.PI/4),2.23,2.11+1.28*Math.sin(j*Math.PI/4))
    const tip=f(x,2.74,2.11)
    for(let j=0;j<8;j++)m.fine.quad(point(j),point(j+1),tip,tip,j%2?0xcd2032:0xab1928)
    m.fine.box(f,x,.94,3.66,4.39,.086,.089,iron)
    for(const u of positions(14,.33,x))m.fine.box(f,u,.42,3.66,.039,1,.045,iron)
  }
  m.fine.start({base:lazarusDatum})
}

function gallery(m:Site) {
  const f=m.face(0,62.01,S,10.69)
  m.solid.box(f,0,19.67,.47,9.14,39.87,1.2,0xa89992)
  m.solid.box(f,0,22.14,1.03,3.52,36.91,.48,bronze)
  m.curtain(m.face(0,63.32,S,2.77),12.77,36.25,9,'blue')
  for(const sign of [-1,1]){
    m.solid.box(f,sign*2.23,25.63,1.21,.83,27.71,.54,0xc2b1a8)
    m.solid.box(f,sign*3.43,23.08,.95,1.39,31.04,.48,0xafa099)
    m.fine.box(f,sign*2.91,21.94,1.29,.09,27.22,.16,metal)
    for(let i=0;i<11;i++){
      const y=12.86+i*2.12
      bar(m.fine,f(0,y,1.51),f(sign*1.34,y+2.08,1.51),.041,bronze)
    }
  }
  // Recessed street entrance and shallow arched head below the glass slot.
  m.panel(f,0,.04,1.23,9.17,10.83,iron)
  m.curtain(m.face(0,63.29,S,8.69),.09,10.48,2)
  for(const sign of [-1,1]) {
    m.solid.box(f,sign*4.77,6.34,1.22,1.37,13.64,2.63,stone)
    m.fine.box(f,sign*4.69,4.73,2.63,.33,10.57,.19,cream)
  }
  const arch=(u:number)=>f(4.24*u,9.87+1.19*(1-u*u),2.46)
  for(let i=0;i<18;i++){
    const a=(i-9)/9,b=(i-8)/9
    m.solid.quad(arch(a),arch(b),f(b*4.24,12.74,2.46),f(a*4.24,12.74,2.46),cream)
    bar(m.fine,arch(a),arch(b),.076,ivory)
  }
  m.solid.box(f,0,12.92,1.19,11.34,.44,3.06,stone)
  const threshold=Math.max(.07,streetGrade(f,0,1.79))
  m.doors(f,0,threshold,1.64,6.99,false)
  m.solid.box(f,0,threshold+3.68,1.78,8.12,.79,.44,bronze)
  m.text(f,0,threshold+3.33,2.04,7.87,.72,cream,'arts')
  m.text(f,0,11.11,2.52,7.87,1.31,bronze,'gallery')
  m.paving(f,0,1.63,9.69,3.84)
  m.marker(f,-7.61,3.51)
}

function waterTower(m:Site) {
  // The support neck widens to the silvery rounded tank at 70.85 metres
  // in the 2022 survey. Keep the convex silhouette in the far mesh.
  const rings=[[49.16,1.06],[59.01,.84],[61.72,.81],[62.58,1.21],
    [63.94,2.78],[65.04,3.52],[66.47,3.87],[67.69,3.78],
    [69.12,3.04],[70.16,2.23],[70.73,.88],[70.85,.04]]
  const point=(i:number,j:number)=>{
    const [h,r]=rings[j],a=i*Math.PI/12
    return m.base(8.37+r*Math.cos(a),h,9.56+r*Math.sin(a))
  }
  for(let i=0;i<24;i++){
    for(let j=0;j<rings.length-1;j++){
      const finish=j<3?0xadb8c0:j<5?0xaaaeb0:j<7?0xd3d8da:0xe8e9e8
      m.solid.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),finish)
    }
    bar(m.fine,point(i,6),point(i+1,6),.046,metal)
  }
  m.solid.box(m.base,8.37,49.71,9.56,3.43,.76,3.42,stone)
  for(let j=0;j<25;j++)m.fine.box(m.base,8.37,50.41+j*.48,10.55,.51,.041,.2,iron)
}

function rooftop(m:Site) {
  // Mechanical levels, skylights and planted roof on the south wing.
  m.block(28.31,.51,67.6,48.14,40.37,0xb4a58f,35.29,0x8b8884)
  m.block(18.32,-8.39,47.64,30.42,44.98,0xab9986,40.34,0x8d8981)
  m.block(8.01,9.38,26.61,19.02,49.44,0xb29c88,40.31,0x938e84)
  m.block(-22.61,-27.01,21.68,17.37,39.83,0xb09a80,35.29,0x736f6a)
  for(const x of [5.57,17.04,28.83,39.61,51.1]){
    const f=m.face(x,24.68,S,8.91)
    m.light(f,'ribbon',0,36.06,.023,7.94,2.44)
  }
  for(const x of [-45.1,-25.2]){
    for(const z of [-48.01,-39.45])m.air(x,z,35.41,4.11,5.61,1.44)
  }
  m.air(16.69,-16.33,45,24.71,4.71,2.62)
  m.air(51.17,2.89,40.4,5.3,19.11,2.01)
  m.air(-21.68,-28.17,39.88,11.05,6.09,2.6)
  m.air(-42.38,16.64,35.46,10.54,6.49,1.17)
  m.air(32.65,35.04,35.46,20.43,7.62,1.42)
  for(const z of [-4.08,.05,4.18])m.air(6.47,z,49.51,5.64,3.64,2.07)
  m.solid.box(m.base,-9.03,35.43,45.38,53.02,.25,29.71,0x6a793f)
  const path=(i:number,side:number)=>{
    const x=-32+2.34*i
    const z=45.92+6.67*Math.sin(i*.36)+side
    return m.base(x,35.58,z)
  }
  for(let i=0;i<20;i++) {
    m.solid.quad(path(i,-.77),path(i+1,-.77),path(i+1,.77),path(i,.77),0xc8bb9e)
    if(i%3===0) {
      const f=m.face(-32+2.34*i,47.82+6.67*Math.sin(i*.36),S,3.28)
      m.fine.box(f,0,35.78,0,3.04,.44,.88,0x867b5f)
      m.fine.box(f,0,36.14,0,2.82,.39,.71,0x4b642d)
    }
  }
  m.solid.box(m.base,-18.12,35.74,36.61,17.91,.49,4.01,0x476373)
  for(const x of positions(10,1.92,-18.12))m.fine.box(m.base,x,36.03,36.61,.08,.1,4.07,metal)
  m.hip(-.61,28.17,11.42,13.51,35.58,3.94,0x698599)
  waterTower(m)
}

export function lazarus(m:Site) {
  m.shell(35.37,0xc1a580,0x817c75)
  const high=m.osmEdge(2)
  const town=m.osmEdge(3)
  facade(m,town,21,false,true)
  facade(m,high,15,true)
  facade(m,m.osmEdge(1),11)
  facade(m,m.osmEdge(0),6)
  for(const i of [4,9,10])facade(m,m.osmEdge(i),10)
  // The High Street wing rises by another floor above the main parapet.
  const east=m.face(62.28,.46,E,47.9)
  m.windows(east,'office',positions(8,5.84),[36.07],4.51,2.74,.09)
  cornice(m,east,40.47)
  const north=m.face(28.31,-23.74,N,67.52)
  m.windows(north,'office',positions(11,6.05),[36.06],4.72,2.74,.09)
  m.ribbon(north,40.21,.28,.51,cream)
  highStreet(m,high)
  // Clip the brick light court back to the OSM hole. Its glass walls
  // and skylight can be seen through the upper gallery.
  for(const s of [-1,1]){
    m.curtain(m.face(-13.38,s*5.09+.24,s>0?N:S,15.34),1.63,34.56,7)
    m.curtain(m.face(-13.38+s*7.74,.29,s>0?-E:E,10.12),1.63,34.56,7)
  }
  const service=m.osmEdge(6,8)
  m.curtain(service,.29,34.81,8,'blue')
  m.doors(service,0,.13,.39,4.03,false)
  gallery(m)
  rooftop(m)
}
