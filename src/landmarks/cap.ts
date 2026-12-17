import * as T from 'three'
import { elevation } from '../elevation'
import { Park, type XYZ } from './riverParks/geometry'
import { light, surfaces } from './transit/build'
import type { Rect } from './transit/signs'
import { tunnel } from './bridges/i670'

const limestone=0xd8c49f, ashlar=0xc0aa86, trim=0xefdebb, shade=0x988569
const sash=0x302e2d, glazing=0x293541, fabric=0x1d1d23, iron=0x22292c
const datum=19.8, portal=7
const rect=(x:number,y:number,w:number,h:number):Rect=>
  [(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024]
function shopfronts(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')!
  function bar(x:number,y:number,w:number,h:number,col:string){
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  const names=['H Y D E   P A R K   P R I M E   S T E A K H O U S E','P A R L A Y','EL VAQUERO']
  c.textAlign='center'
  names.forEach((name,i)=>{
    bar(0,i*100,1024,100,i===2?'#971e20':'#17181d')
    c.fillStyle='#fcf5e5'
    c.font=i===0?'600 53px Georgia':'bold 72px Arial'
    c.fillText(name,512,i*100+(i===0?70:76),958)
  })
  c.save()
  c.translate(0,303)
  c.scale(.5,.5)
  for(let i=0;i<13;i++)bar(0,i*16,376,16,i%2?'#fffdf3':'#ad2133')
  bar(0,0,158,112,'#182748')
  for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++)bar(10+25*j+i%2*12,6+i*11,4,4,'#fff')
  c.translate(388,0)
  c.beginPath()
  c.moveTo(0,9); c.lineTo(376,0); c.lineTo(286,104); c.lineTo(376,208); c.lineTo(0,199)
  c.clip()
  for(let i=0;i<5;i++)bar(0,42*i,376,42,i%2?'#fffdf3':'#ad2133')
  c.beginPath()
  c.moveTo(0,0); c.lineTo(233,104); c.lineTo(0,208)
  c.fillStyle='#182748'; c.fill()
  function disk(x:number,y:number,r:number,color:string){
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fill()
  }
  disk(77,104,41,'#fff')
  disk(77,104,27,'#b22137')
  for(let i=0;i<13;i++)disk(77+57*Math.cos(1.13+i*.335),104+57*Math.sin(1.13+i*.335),4,'#fff')
  for(let i=0;i<4;i++)disk(143+i*14,104+(i%2?6:-6),4,'#fff')
  c.restore()
  bar(404,309,612,198,'#926b5a')
  const bricks=['#94554a','#985b4e','#8b5245','#814e43','#a96959']
  for(let row=0;row<11;row++)for(let col=0;col<=17;col++){
    const x=404+36*col-(row%2)*18
    bar(x,309+18*row,34,16,bricks[(col*7+row*3+row*col)%5])
  }
  // Glazing reflects the opposite arcade above the lit dining room.
  for(let i=0;i<2;i++){
    c.save()
    c.translate(512*i,512)
    const g=c.createLinearGradient(0,0,0,512)
    for(const [p,color] of [[0,'#131b29'],[.31,'#42566a'],[.44,'#293341'],[.64,i?'#54382b':'#443a31'],[1,'#171620']] as const)g.addColorStop(p,color)
    c.fillStyle=g
    c.fillRect(0,0,512,512)
    for(let j=0;j<4;j++){
      const x=50+135*j,y=192+(j*19+i*28)%54
      bar(x,0,3,y,'#24212b')
      const glow=c.createRadialGradient(x,y,0,x,y,71)
      glow.addColorStop(0,'#ffdb83')
      glow.addColorStop(.22,'#ffb95566')
      glow.addColorStop(1,'#ffb66200')
      c.fillStyle=glow
      c.fillRect(x-71,y-71,142,142)
      bar(x-14,y-6,28,13,'#ffeba7')
      bar(x-15,y-9,30,6,'#422c20')
      bar(x-9,335,5,124,'#21191c')
      bar(x-47,333,92,6,'#967453')
      bar(x-64,373,118,21,i?'#49312b':'#34272b')
      bar(x-66,353,8,120,'#221f20')
      bar(x+43,360,8,123,'#221f20')
    }
    for(let j=0;j<7;j++)bar(0,125+j*12,512,3,'#27262c99')
    for(let j=0;j<3;j++)bar(102+j*143,20,15,439,'#fdf0da0c')
    c.restore()
  }
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}

// Dimensions follow the two OSM wings and the local 3DEP roof returns.
// x runs along the building, +z faces the freeway. pose() rotates a bay
// so that positive z faces the viewer, including the chamfered entrances.
class Cap extends Park {
  private ox=0
  private oz=0
  private ux=1
  private uz=0
  private east=false
  constructor(readonly far:boolean){super()}
  wing(east:boolean){
    this.east=east
    this.shell()
    this.arcade()
    this.corner()
    this.northEnd()
    this.returns()
    this.freeway()
  }
  pose(x=0,z=0,nx=0,nz=1){
    const s=this.east?.98890331:-.9881662,c=this.east?-.14856059:.15338699
    this.ox=(this.east?797.05:738.4)+c*x+s*z
    this.oz=(this.east?1176.65:1205.7)+c*z-s*x
    this.ux=nz*c-nx*s
    this.uz=-nx*c-nz*s
  }
  panel(a:XYZ,b:XYZ,c:XYZ,d:XYZ,color:number,k=0,uv?:Rect,drape=false){
    const toWorld=([x,y,z]:XYZ):XYZ=>{
      const X=this.ox+x*this.ux-z*this.uz,Z=this.oz+x*this.uz+z*this.ux
      return [X,y+(drape?elevation(X,Z):datum),Z]
    }
    super.panel(toWorld(a),toWorld(b),toWorld(c),toWorld(d),color,k,uv,true)
  }
  cornice(span:number,y:number,z:number){
    this.box(0,y-.16,z,span,.35,.36,trim)
    this.box(0,y-.38,z,span,.11,.24,shade)
    if(this.far)return
    this.box(0,y-.035,z,span+.12,.09,.49,limestone)
    this.box(0,y-.67,z,span,.085,.31,trim)
    const count=Math.round(span/.39)
    for(let j=0;j<count;j++)this.box(span*((j+.5)/count-.5),y-.507,z+.084,.19,.18,.19,limestone)
  }
  pier(x:number){
    this.box(x,.28,0,.78,1.32,.75,limestone)
    this.box(x,.96,0,.86,.156,.83,trim)
    if(this.far){
      this.box(x,2.44,0,.59,3,.47,limestone)
      return
    }
    this.box(x,.19,0,.86,.28,.83,ashlar)
    this.box(x,.54,.38,.56,.49,.034,ashlar)
    this.box(x,.54,.402,.46,.384,.025,limestone)
    for(const dx of [-.186,.186]){
      this.drum(x+dx,0,1.03,.137,.186,.148,trim)
      this.drum(x+dx,0,1.16,2.126,.148,.129,limestone,8,0,false)
      this.drum(x+dx,0,3.28,.22,.13,.226,trim)
    }
    this.box(x,3.55,0,.82,.14,.74,limestone)
    this.box(x,3.654,0,.935,.095,.822,trim)
  }
  window(x:number,width:number,z:number,i:number){
    this.sign(x,1.96,z,width,3.25,rect(i%2*512,512,512,512))
    if(this.far)return
    for(const s of [-1,1])this.box(x+s*width/6,1.95,z+.041,.069,3.28,.071,sash)
    this.box(x,2.93,z+.03,width,.083,.077,sash)
    this.box(x,.31,z,width+.04,.158,.32,trim)
  }
  arch(x:number,pitch:number,i:number){
    const y=3.68,r=(pitch-.83)*.5,steps=this.far?6:12
    const at=(j:number,R:number,z:number):XYZ=>[x+R*Math.cos(Math.PI*j/steps),y+R*Math.sin(Math.PI*j/steps),z]
    this.box(x,2.676,-1.05,pitch,5.68,.16,0x465768)
    this.window(x,pitch-.51,-.945,i)
    for(let j=0;j<steps;j++){
      const a=at(j,r,.26),b=at(j+1,r,.26)
      this.panel(a,b,[b[0],5.963,.26],[a[0],5.963,.26],limestone)
      if(this.far)continue
      this.panel(a,b,at(j+1,r,-.5),at(j,r,-.5),ashlar)
      this.panel(at(j,r-.012,.302),at(j+1,r-.012,.302),at(j+1,r+.23,.302),at(j,r+.23,.302),j%2?trim:0xe2cfab)
      this.beam(at(j,r,-.82),at(j+1,r,-.82),.083,sash)
    }
    for(const sign of [-1,1])this.box(x+sign*(pitch+r*2)/4,4.82,-.12,pitch/2-r+.01,2.26,.76,limestone)
    if(this.far)return
    this.box(x,3.644,-.81,2*r+.09,.12,.14,sash)
    for(let j=1;j<6;j++)this.beam([x,y,-.82],at(j*2,r,-.82),.065,0x827665)
    this.box(x,y+r+.15,.336,.287,.508,.165,trim)
    this.box(x,3.08,-.43,.055,1.22,.055,iron)
    this.drum(x,-.43,2.92,.19,.246,.065,iron)
    this.drum(x,-.43,2.56,.365,.14,.203,0xffebc3,6,light)
    this.drum(x,-.43,2.495,.087,.094,.17,iron)
    if(i%2===0){
      this.wash(x,.87,3.65,4.8)
      const u=x+.984
      for(const dx of [-.223,.223])this.beam([u,3.697,-.25],[u+dx,2.535,-.25],.019,iron)
      this.drum(u,-.25,2.425,.17,.089,.259,iron,6)
      for(let j=0;j<6;j++)this.drum(u+.217*Math.cos(j*1.047),-.25+.217*Math.sin(j*1.047),2.481,.212,.104,.139,j%3?0x68823d:0xb83a4a,6)
    }
  }
  arcade(){
    const span=46.8,n=11,step=span/n
    this.pose(this.east?-14.1:-5.9,this.east?-15.83:-21.76,0,-1)
    this.box(0,1.86,-2.81,span,7.47,3.52,ashlar)
    this.box(0,6.53,-2.23,span,1.32,4.964,limestone)
    this.box(0,5.967,-.034,span,.173,.87,trim)
    this.cornice(span+.23,7.48,.296)
    this.box(0,7.42,-2.24,span-.42,.13,4.24,0x9e988e)
    for(let j=0;j<=n;j++){
      const x=j*step-span/2
      this.pier(x)
      if(j<n)this.arch(x+step/2,step,j)
    }
    if(this.far)return
    for(const y of [6.11,6.56,6.68])this.box(0,y,.281,span,.033,.086,ashlar)
    for(let j=1;j<n;j++)this.box(j*step-span/2,6.36,.276,.022,.39,.061,ashlar)
  }
  tower(x:number,z:number){
    this.pose(x,z)
    this.box(0,5.54,0,5.22,10.89,5.22,limestone)
    this.box(0,11.49,0,5.67,1.13,5.67,trim)
    this.box(0,12.052,0,5.44,.096,5.44,0x918e83)
    for(const [nx,nz] of [[0,-1],[0,1],[1,0],[-1,0]]){
      this.pose(x,z,nx,nz)
      this.cornice(5.48,12.1,2.725)
      this.box(0,7.53,2.64,5.45,.314,.33,trim)
      this.box(0,9.336,2.646,4.09,3.245,.12,0xf4e7cc)
      const pt=(i:number,r:number,d:number):XYZ=>[r*Math.cos(i*Math.PI/10),9.36+r*Math.sin(i*Math.PI/10),d]
      for(let i=0;i<20;i++){
        this.panel(pt(i,1.31,2.743),pt(i+1,1.31,2.743),pt(i+1,1.143,2.84),pt(i,1.143,2.84),ashlar)
        if(i%2===0)this.panel([0,9.36,2.775],pt(i,1.15,2.775),pt(i+1,1.15,2.775),pt(i+2,1.15,2.775),glazing)
      }
      if(this.far)continue
      for(const s of [-1,1]){
        this.box(2.22*s,9.265,2.69,.343,3.34,.31,trim)
        for(const k of [.29,.82]){
          const d=Math.sqrt(1.31-k*k)*2
          this.box(k*s,9.36,2.823,.061,d,.05,0x8e9693)
          this.box(0,9.36+k*s,2.823,d,.061,.05,0x8e9693)
        }
      }
    }
  }
  door(w:number,name:number){
    this.box(0,2.23,-1.54,w,6.34,2.94,ashlar)
    this.box(0,1.75,-.055,w-.45,4.08,.083,sash)
    for(const s of [-1,1]){
      this.box((w/2-.139)*s,2.593,0,.36,5.92,.381,limestone)
      this.window((w/4+.334)*s,w/2-1.4,.025,1)
      this.box(.489*s,1.24,.028,.909,2.44,.062,glazing)
      this.box(.92*s,.133,.059,1.79,.173,.269,sash)
      if(this.far)continue
      this.box(.145*s,1.08,.125,.057,.608,.094,0xcba660)
      this.box(.488*s,1.193,.07,.903,.069,.046,sash)
      this.box(1.006*s,1.707,.064,.099,3.73,.111,sash)
      this.box(.488*s,2.039,.077,.451,.233,.041,0xb5a87e)
      this.box(.488*s,2.039,.104,.38,.155,.026,sash)
    }
    const cloth=name===2?0x971e20:fabric
    this.box(0,3.03,.842,w-.35,.439,1.83,cloth)
    this.sign(0,3.03,1.77,w-.53,.426,rect(0,name*100,1024,100))
    this.panel([.175-w/2,3.247,1.752],[w/2-.175,3.247,1.752],[w/2-.175,4.005,.1],[.175-w/2,4.005,.1],cloth)
    for(const s of [-1,1]){
      const x=s*(w/2-.175)
      this.panel([x,3.23,1.752],[x,3.229,.076],[x,4.005,.076],[x,4.005,.1],cloth)
    }
    this.cornice(w+.25,5.8,0)
    if(this.far)return
    for(let i=-2;i<=2;i++)this.box(i*.985,2.81,1.22,.124,.049,.142,0xffe2aa,light)
    this.wash(0,1.62,5.34,5.48)
  }
  planter(x:number,z:number,base=0){
    this.drum(x,z,base-.1,.73,.264,.432,iron,10)
    this.drum(x,z,base+.59,.105,.476,.467,sash,10)
    this.drum(x,z,base+.681,.329,.417,.156,0x526a29,10)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      this.drum(x+.308*Math.cos(a),z+.308*Math.sin(a),base+.6,.228+j%3*.037,.076,.138,j%3?0x789340:0xb54137,6)
    }
  }
  corner(){
    const east=this.east
    this.tower(east?-40.28:20.47,east?-8.91:-14.61)
    const q=Math.SQRT1_2
    this.pose(east?-39.95:20,east?-13.45:-19.4,east?-q:q,-q)
    this.door(7.07,east?1:0)
    if(this.far)return
    if(!east){
      this.box(0,5.95,-.81,1.211,.574,1.26,limestone)
      this.drum(0,-.81,6.22,.385,.383,.179,trim)
      this.drum(0,-.81,6.57,.508,.232,.609,limestone)
      this.drum(0,-.81,7.062,.282,.609,.447,trim)
      this.drum(0,-.81,7.31,.115,.581,.58,limestone)
    }
    for(const s of [-1,1])this.planter(2.83*s,.74)
  }
  northEnd(){
    if(!this.east)return
    this.pose(21.73,-12.11,0,-1)
    this.door(8.94,2)
    for(const x of [-8.072,8.072]){
      this.box(x,2.41,-1.49,6.98,5.92,.372,limestone)
      for(const s of [-1,1]){
        const mid=x+s*1.56
        this.window(mid,2.68,-1.21,0)
        if(this.far)continue
        // Rounded red hoods at Poplar.
        const point=(i:number,y:number):XYZ=>[mid+1.385*Math.cos(i*Math.PI/10),y,-1.17+1.302*Math.sin(i*Math.PI/10)]
        for(let i=0;i<10;i++)this.panel(point(i,2.97),point(i+1,2.97),[mid+.084,4.1,-1.17],[mid-.084,4.1,-1.17],i%2?0xbe2425:0xae1c20)
      }
    }
  }
  // Lower wings turn the corners onto Goodale and Poplar. Keep plinths
  // deep enough to meet the sloping sidewalk behind the west terrace.
  frontage(x:number,z:number,nx:number,nz:number,w:number,n:number,awning=false){
    this.pose(x,z,nx,nz)
    const pitch=w/n
    this.box(0,1.71,.032,w,7.176,.118,limestone)
    this.box(0,-.495,.083,w,1.257,.228,ashlar)
    this.box(0,4.593,.113,w,.125,.247,trim)
    this.cornice(w,5.703,.106)
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch-w/2
      this.box(u,2.143,.137,pitch-.49,3.885,.097,sash)
      if(this.far)continue
      this.window(u,pitch-.665,.213,j)
      this.box(u,3.795,.213,pitch-.665,.326,.075,glazing)
      this.box(u-pitch/2,2.124,.132,.298,4.71,.253,trim)
      if(awning){
        this.box(u,3.173,.708,pitch-.231,.194,1.303,fabric)
        const a=u-(pitch-.231)/2,b=u+(pitch-.231)/2
        this.panel([a,3.265,1.36],[b,3.265,1.36],[b,3.992,.147],[a,3.992,.147],fabric)
      }
    }
    if(this.far)return
    for(let i=0;i<=n;i++){
      const u=(i-n/2)*pitch
      this.box(u,2.545,.289,.092,.792,.162,iron)
      this.box(u,2.538,.392,.142,.435,.152,0xffebd4,light)
      this.box(u,2.769,.387,.245,.073,.222,iron)
    }
  }
  returns(){
    if(this.east){
      this.frontage(-47.87,-3.42,-1,0,4.805,1,true)
      this.frontage(-46.9,1.415,-1,0,4.828,2,true)
      this.frontage(-45.81,6.735,-1,0,5.6,2)
      this.frontage(-45.18,16.6,-1,0,14.08,4)
      this.frontage(-44.86,25.08,-1,0,2.746,1)
      this.frontage(-45.192,-5.843,0,-1,5.289,2,true)
      this.frontage(-42.909,-8.818,-1,0,5.209,1,true)
      this.frontage(33.301,-5.44,1,0,10.49,3)
    }else{
      this.frontage(23.23,-14.134,1,0,5.147,1,true)
      this.frontage(27.765,-11.521,0,-1,8.886,2,true)
      this.frontage(32.221,-8.765,1,0,5.42,2)
      this.frontage(33.887,-3.098,1,0,5.829,2)
      this.frontage(-33.904,-8.454,-1,0,16.541,5)
      this.frontage(-31.571,-16.803,0,-1,4.496,1)
      if(this.far)return
      this.pose(27.196,-34.385,.997685,-.068)
      this.pave(0,0,18.1,3.64,0xf4f2ef,rect(404,309,612,198),.061,3.58,.865)
      for(const z of [-1.858,1.858])this.floor(0,.063,z,18.18,.086,0xe1d1b3)
    }
  }
  shell(){
    this.pose()
    // The full-depth masonry closes below the highway grade. The recessed
    // portal is in front of it. Keep the parapets level across each wing.
    const block=(left:number,right:number,front:number,back:number)=>{
      const x=(right+left)/2,z=(front+back)/2,w=right-left,d=back-front
      this.box(x,-1.373,z,w,14.061,d,ashlar)
      this.box(x,5.72,z,w+.14,.226,d+.116,limestone)
      this.box(x,5.846,z,w-.356,.068,d-.391,0xb6b4ad)
    }
    if(this.east){
      block(-42.54,33.29,-10.692,-.18)
      block(-47.87,-40.82,-5.83,-.998)
      block(-46.9,-40.85,-1.01,3.9)
      block(-45.81,-33.23,-.63,9.53)
      block(-45.18,-28.44,9.51,23.7)
      block(-44.86,-25.21,23.61,26.48)
      // The freeway meets the service wing at a skew. Cover the tapered
      // strip between the rectangular bays and the diagonal parapet.
      this.panel([-34,5.868,-.36],[-33.31,5.868,-.36],[-24.99,5.868,26.39],[-34,5.868,26.39],0xb6b4ad)
    }else{
      block(-33.89,23.22,-16.79,-.18)
      block(22.25,32.21,-11.51,-.18)
      block(31.82,33.88,-6.04,-.18)
    }
    if(this.far)return
    for(let i=0;i<12;i++){
      const x=-24+i*4.045,z=-3.82+(i%3)*.284
      this.box(x,6.139,z,1.2,.624,1.459,0x96958c)
      this.box(x,6.476,z,1.236,.089,1.51,0x777a76)
      this.drum(x,z,6.517,.024,.475,.47,iron)
    }
    if(this.east){
      // Screen and large pots on the Goodale-side terrace.
      this.pose(-46.9,1.354,-1,0)
      this.box(0,.04,.287,4.506,.887,.411,sash)
      this.box(0,.866,.274,4.534,.946,.421,0x42602e)
      this.pose(-47.87,-.65,-1,0)
      this.planter(-2.83,.21,-.312)
      this.planter(-.92,.208,-.312)
      for(let i=0;i<2;i++){
        const x=-4.52+i*3.12
        this.drum(x,.288,-.56,7.94,.068,.04,iron)
        this.panel([x,6.1,.288],[x+1.91,6.023,.79],[x+1.91,7.151,.79],[x,7.228,.288],
          0xffffff,6,rect(i*194,303,188,104))
      }
    }
  }
  panels(span:number,count:number,base:number){
    const top=5.892,w=span/count,h=(top-base-.22)/2
    this.girder(span,(top+base)/2,.052,top-base,.68,shade)
    this.box(0,top-.056,.173,span+.141,.246,.914,0xd2b476)
    for(let i=0;i<count;i++)for(let j=0;j<2;j++){
      const x=(i+.5)*w-span/2,y=base+h*(j+.5)
      this.box(x,y,.378,w-.041,h-.056,.15,limestone)
      if(this.far)continue
      this.box(x,y,.457,w-.45,h-.408,.029,ashlar)
      this.box(x,y-.036,.486,w-.539,h-.526,.041,0xd0bb96)
    }
  }
  // Short spans keep collision heights local on the abrupt transition
  // between a low motorway and the high banks at either end of the deck.
  girder(span:number,y:number,z:number,h:number,d:number,color:number){
    const n=this.far?1:Math.ceil(span/2.4)
    for(let i=0;i<n;i++)this.box(span*((i+.5)/n-.5),y,z,span/n,h,d,color)
  }
  retainingWall(x:number,dz:number,slope:number){
    const l=Math.hypot(1,slope),s=Math.sign(x),length=dz*l,n=Math.ceil(length/3.5)
    this.pose(x+dz*slope*.5,dz*.5,-s/l,s*slope/l)
    this.box(0,-4.388,0,length,8.334,.74,0x858787)
    this.box(0,-.162,.042,length+.08,.252,.854,0xb8b5a8)
    if(this.far)return
    for(let i=0;i<n;i++){
      const u=length*((i+.5)/n-.5)
      this.box(u,-4.23,.376,length/n-.044,7.84,.054,i%2?0xa6a5a0:0xadaaa3)
      this.box(u,-.907,.437,.39,.354,.18,sash)
      this.box(u,-.901,.549,.301,.259,.045,0xffeabc,light)
    }
    for(let j=0;j<2;j++)this.box(0,.261+j*.695,0,length,.078,.078,iron)
    for(let j=0;j<=n*4;j++)this.box(length*(j/(n*4)-.5),.443,0,.049,.99,.051,iron)
  }
  freeway(){
    const e=this.east,center=e?.1:3.7,base=e?1.261:-.38
    const floor=(x:number)=>e?-3.45+x*.008:-5.92-x*.018
    const left=e?-27.54:-23,right=e?28.7:26.42
    this.pose()
    const low=-8,top=base+.04
    // Subdivide the opening so the walking slices track the grade under it.
    for(let j=0;j<28;j++){
      const a=left+(right-left)*j/28,b=a+(right-left)/28
      this.panel([a,low,-.027],[b,low,-.027],[b,top,-.027],[a,top,-.027],
        0xffffff,portal,[a-center,low-floor(a),b-center,top-floor(b)])
    }
    const half=e?33.3:33.9
    for(const [a,b] of [[-half,left],[right,half]])this.box((a+b)/2,(base-8)/2,.023,b-a,base+8,.58,0x969591)
    this.panels(2*half,15,base+.25)
    this.girder(half*2,base+.12,.288,.291,.65,0x515c66)
    this.girder(half*2,base-.023,.27,.071,.833,0x404851)
    this.box(center,(floor(center)+base)/2,.51,.78,base-floor(center)+.57,.936,0xe3e0d7)
    this.box(center,base-.32,.56,2.17,.616,1.08,0xe9e6db)
    if(!this.far){
      for(let i=-20;i<=20;i++)this.box(i*1.483,base+.104,.62,.11,.239,.089,0x303e4a)
      for(const s of [-1,1]){
        this.beam([center+.49*s,base-1.1,.56],[center+s*.934,base-.51,.56],.347,0xdcdacf)
      }
      this.pose(center+2.08,5.27,.367,.93)
      this.box(0,floor(center)+.171,0,1.09,1.203,10.83,0x989792)
      this.box(0,floor(center)+.749,0,.757,.196,10.87,0xb2b0ad)
    }
    this.retainingWall(left,e?21:17,e?.302:.417)
    this.retainingWall(right,e?21:15,.413)
    if(e){
      const len=Math.hypot(8.3,26.4)
      this.pose(-29.15,13.2,26.4/len,-8.3/len)
      this.girder(len,-2.36,-.206,8.11,.468,0x97958e)
      this.panels(len,5,base+.25)
    }
  }
}

export function createCap(){
  const materials:T.Material[]=surfaces(shopfronts())
  materials[6].alphaTest=.5
  materials.push(tunnel(materials[light] as T.MeshLambertMaterial))
  const lod=new T.LOD()
  lod.position.set(769,0,1190)
  lod.name='The Cap at Union Station'
  for(const far of [false,true]){
    const b=new Cap(far)
    b.wing(false)
    b.wing(true)
    const level=b.finish(materials,769,1190,0).levels[0].object
    // Compute normals on the level stonework, then convert vertices to
    // heights above terrain for the common collision and placement passes.
    level.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      const p=o.geometry.getAttribute('position')
      for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-elevation(p.getX(i),p.getZ(i)))
    })
    level.visible=!far
    lod.addLevel(level,far?430:0,.085)
  }
  return lod
}
