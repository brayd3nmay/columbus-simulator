import * as THREE from 'three'
import { canvas } from './canvas'
import { Batch, bay, between, type Bay, type Point } from './geometry'

type UV = [number,number,number,number]
type Role = 'player' | 'coach' | 'camera'

// November 28, 2026. Michigan wore white on white in Columbus.
// https://www.colorwaysports.com/stories/ohio-state-michigan-the-game-uniforms-2026
const white=0xfbfbf7, scarlet=0xc4192a, navy=0x102743, maize=0xffcb05
const black=0x232632, silver=0xc8cbd1, shellSilver=0xc7cbd4
const plain: UV=[.002,.004,.007,.009]

function jerseys(){
  return canvas(1024,544,p=>{
    p.fillStyle='white'
    p.fillRect(0,0,1024,544)
    p.textAlign='center'
    p.font='900 76px "Arial Black", Arial, sans-serif'
    for(let i=0;i<64;i++){
      const x=i%16*64, y=Math.floor(i/16)*128
      const home=i<32
      p.fillStyle=home?'#c4192a':'#fbfbf7'
      p.fillRect(x,y,64,128)
      p.fillStyle=home?'#ffffff':'#102743'
      p.fillText(String(1+(i%32)*13%97),x+32,y+97,57)
      if(home){
        p.beginPath()
        const x0=x+32,y0=y+21
        for(let j=0;j<8;j++){
          const theta=(j*2+1)*Math.PI/8
          p.lineTo(x0+6*Math.cos(theta),y0+7*Math.sin(theta))
        }
        p.closePath()
        p.fill()
        p.fillStyle='#c4192a'
        p.fillRect(x+30,y+18,4,6)
      }else{
        p.fillRect(x+24,y+19,16,5)
        p.fillStyle='#ffcb05'
        p.fillRect(x+24,y+20,16,2)
      }
    }
  })
}

function jerseyUV(i: number): UV {
  const x=i%16*64,y=Math.floor(i/16)*128
  return [(x+1)/1024,1-(y+127)/544,(x+63)/1024,1-(y+1)/544]
}

/** Joint pivots and the individual animation phases are attributes of the merged
 * sideline mesh. This keeps every player's upper body in the same draw call. */
class Roster extends Batch {
  private bones: number[]=[]
  pivot: Point=[0,0,0]
  phase=0

  constructor() {
    const material=new THREE.MeshLambertMaterial({
      vertexColors:true,map:jerseys(),side:THREE.DoubleSide,
      emissive:0xfff4e9,emissiveIntensity:.46
    })
    super(material)
    material.userData.night=true
    const time=new THREE.Uniform(0)
    const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
    material.onBeforeRender=()=>{ if(!still)time.value=performance.now()*.001 }
    material.onBeforeCompile=shader=>{
      shader.uniforms.stadiumTime=time
      shader.vertexShader='uniform float stadiumTime; attribute vec4 pivot;\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          float seed=abs(pivot.w);
          float wave=sin(stadiumTime*1.62+seed)*sin(stadiumTime*.81+.54*seed);
          float turn=pivot.w>0.?wave*.38:pivot.w<0.?wave*.235:0.;
          float c=cos(turn),s=sin(turn);
          mat2 r=mat2(c,s,-s,c);
          if(pivot.w>0.)objectNormal.xz=r*objectNormal.xz;
          else objectNormal.xy=r*objectNormal.xy;
        `)
        .replace('#include <begin_vertex>',`
          vec3 transformed=position-pivot.xyz;
          if(pivot.w>0.)transformed.xz=r*transformed.xz;
          else transformed.xy=r*transformed.xy;
          transformed+=pivot.xyz;
        `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        'totalEmissiveRadiance *= diffuseColor.rgb;')
    }
  }

  override quad(a: Point,b: Point,c: Point,d: Point,color=white,uv=plain) {
    super.quad(a,b,c,d,color,uv)
    for(let j=0;j<4;j++)this.bones.push(...this.pivot,this.phase)
  }

  override addTo(group: THREE.Group,name: string) {
    super.addTo(group,name)
    const mesh=group.children[group.children.length-1] as THREE.Mesh
    mesh.geometry.setAttribute('pivot',new THREE.Float32BufferAttribute(this.bones,4))
  }
}

const profile=[
  [-.67,1],[.67,1],[1,.56],[1,-.56],[.67,-1],[-.67,-1],[-1,-.56],[-1,.56]
]

function figure(body: Roster,low: Batch,p: Bay,home: boolean,id: number,role: Role,seated: boolean){
  const player=role==='player', coach=role==='coach'
  const skin=[0x9c5a3e,0xe6aa7c,0xbe7753,0x713e31,0xedae87][id%5]
  const shirt=player ? (home?scarlet:white) : (coach?(home?0x781126:navy):0x4c5964)
  const pants=player ? (home?silver:white) : (coach?0xb69d80:0x32303b)
  const trim=home?scarlet:navy
  const hip=seated ? .66 : (player ? .968 : .912)
  const height=hip+.8, broad=player?1:.86
  const seed=1.7*id+(home?1:12)
  const root=(a: Point)=>p(...a)
  const box=(x: number,y: number,z: number,w: number,h: number,d: number,tone: number)=>
    body.box(p,x,y,z,w,h,d,tone)
  const ring=(y: number,w: number,d: number,x=0,z=0)=>
    profile.map(([u,v])=>p(x+u*w,y,z+v*d))
  const strip=(a: Point[],b: Point[],tone: number,number=false)=>{
    for(let i=0;i<8;i++){
      const next=(i+1)%8
      if(number&&(i===0||i===4)){
        body.quad(a[i],a[next],b[next],b[i],white,jerseyUV(id+(home?0:32)))
      }else body.quad(a[i],a[next],b[next],b[i],tone)
    }
  }
  const cap=(edge: Point[],center: Point,tone: number)=>{
    for(let i=0;i<8;i+=2)body.quad(edge[i],edge[i+1],edge[(i+2)%8],center,tone)
  }

  function joint([x,y,z]: Point,r: number,tone: number){
    const radius=r*.82
    const edges=ring(y,radius,radius,x,z)
    for(const side of [-1,1]){
      const edge=ring(y+side*.63*r,.71*radius,.71*radius,x,z)
      strip(edges,edge,tone)
      cap(edge,p(x,y+side*.92*r,z),tone)
    }
  }
  function limb(a: Point,b: Point,r: number,R: number,tone: number) {
    const axis=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)).normalize()
    const u=new THREE.Vector3().crossVectors(axis,Math.abs(axis.x)<.94
      ? new THREE.Vector3(1,0,0) : new THREE.Vector3(0,0,1)).normalize()
    const v=new THREE.Vector3().crossVectors(u,axis)
    const edge=(j: number,pt: Point,size: number)=>{
      const x=Math.cos(j*Math.PI/3)*size,z=Math.sin(j*Math.PI/3)*size
      return p(pt[0]+x*u.x+z*v.x,pt[1]+x*u.y+z*v.y,pt[2]+x*u.z+z*v.z)
    }
    for(let j=0;j<6;j++)body.quad(edge(j,a,r),edge(j+1,a,r),edge(j+1,b,R),edge(j,b,R),tone)
  }

  // The far model preserves the jersey and helmet colors while the players
  // occupy only a few pixels in an aerial view.
  low.box(p,0,hip+.31,0,.53*broad,.63,.32,shirt)
  low.box(p,0,height,0,.27,.32,.28,player?(home?shellSilver:navy):skin)
  if(player&&!home)low.box(p,0,height+.102,.14,.28,.091,.035,maize)
  for(const s of [-1,1]){
    const knee: Point=[s*(seated ? .185 : .15),.486,seated ? .44 : .032]
    const shoe: Point=[s*(seated ? .19 : .15+(id%4)*.018),.088,seated ? .48 : s*(id%3-1)*.115]
    low.box(p,knee[0],hip*.5,knee[2]*.72,.16,hip,.18,pants)
    const thigh: Point=[s*.113,hip+.046,0]
    limb(thigh,knee,player ? .128 : .103,.088,pants)
    joint(knee,.087,pants)
    limb(knee,shoe,.085,.055,player?skin:pants)
    if(player){
      const band=between(knee,shoe,.38)
      limb(band,shoe,.079,.058,white)
      limb(band,between(knee,shoe,.46),.081,.078,trim)
      // The stripes follow the thigh even when the player is on the bench.
      const incline=Math.atan2(knee[2]-thigh[2],thigh[1]-knee[1])
      const trimPoint=(joint: Point,r: number,w: number)=>
        p(joint[0]+s*r,joint[1]+w*Math.sin(incline),joint[2]+w*Math.cos(incline))
      const bands=home?[black,white,scarlet,white,black]:[navy,maize,navy]
      const widths=home?[-.041,-.032,-.017,.017,.032,.041]:[-.035,-.014,.014,.035]
      for(const [j,tone] of bands.entries()){
        const a=widths[j],b=widths[j+1]
        body.quad(trimPoint(thigh,.13,a),trimPoint(thigh,.13,b),
          trimPoint(knee,.091,b),trimPoint(knee,.091,a),tone)
      }
    }
    const outsole=ring(.04,.078,.153,shoe[0],shoe[2]+.064)
    const heel=ring(.135,.065,.111,shoe[0],shoe[2]+.021)
    strip(ring(.009,.077,.153,shoe[0],shoe[2]+.064),outsole,silver)
    strip(outsole,heel,id%3?black:0xdadada)
    cap(heel,p(shoe[0],.15,shoe[2]),id%3?black:0xdadada)
  }

  const belt=ring(hip-.073,.19,.135)
  const ribs=ring(hip+.112,.206*broad,.138)
  const chest=ring(hip+.48,.267*broad,.158)
  const shoulders=ring(hip+.588,.221*broad,.133)
  const collar=ring(hip+.638,.099,.092)
  cap(belt,p(0,hip-.103,0),pants)
  strip(belt,ribs,shirt)
  strip(ribs,chest,shirt,player)
  strip(chest,shoulders,shirt)
  strip(shoulders,collar,shirt)
  strip(collar,ring(hip+.752,.084,.083),skin)
  if(!seated)strip(ring(hip-.035,.199,.146),ring(hip,.199,.146),black)
  if(coach){
    for(const side of [-1,1])limb([side*.08,hip+.638,.081],[0,hip+.29,.171],.011,.01,silver)
    box(0,hip+.236,.169,.083,.113,.012,white)
    box(0,hip+.259,.179,.061,.044,.008,trim)
  }

  for(const s of [-1,1]){
    const shoulder: Point=[s*.254*broad,hip+.467,0]
    const gestures=coach&&s===1
    const elbow: Point=[s*.328*broad,hip+(gestures ? .315 : .17),seated ? .248 : gestures ? .24 : .052]
    const hand: Point=seated ? [s*.144,hip+.045,.419]
      : gestures ? [s*.39,hip+.52,.439]
      : role==='camera' ? [s*.115,hip+.635,.227]
      : id%3===1 ? [s*.21,hip+.068,.095]
      : id%3===2 ? [s*.087,hip+.297,.237]
      : [s*.295,hip-.116,.072]
    if(gestures){
      body.pivot=root(shoulder)
      body.phase=-seed
    }
    const cuff=between(shoulder,elbow,.68)
    joint(shoulder,player ? .142 : .109,shirt)
    limb(shoulder,cuff,player ? .132 : .091,.086,shirt)
    if(player){
      const bands=home?[black,white,scarlet,white,black]:[maize,navy,maize]
      const stops=home?[.32,.355,.441,.536,.622,.657]:[.342,.42,.56,.638]
      for(const [j,tone] of bands.entries()){
        const a=stops[j],b=stops[j+1]
        limb(between(shoulder,elbow,a),between(shoulder,elbow,b),.135-.067*a,.135-.067*b,tone)
      }
    }
    limb(cuff,elbow,.079,.066,skin)
    const forearm=player&&id%4===2?white:skin
    joint(elbow,.074,forearm)
    limb(elbow,hand,.07,.046,forearm)
    const glove=player&&id%3===0?white:skin
    const [x,y,z]=hand
    const palm=ring(y,.05,.061,x,z)
    const fingers=ring(y-.054,.041,.044,x,z)
    strip(fingers,palm,glove)
    cap(fingers,p(x,y-.076,z),glove)
    cap(palm,p(x,y+.074,z),glove)
    box(x-s*.04,y+.013,z+.034,.033,.07,.038,glove)
    body.phase=0
  }

  body.pivot=p(0,height,0)
  body.phase=role==='camera'?0:seed
  const jaw=ring(height-.123,.081,.084,0,.035)
  const brow=ring(height+.068,.107,.111,0,.021)
  strip(jaw,brow,skin)
  cap(jaw,p(0,height-.115,.028),skin)
  box(0,height-.032,.135,.032,.044,.026,skin)
  box(0,height-.071,.124,.058,.012,.016,0x5c322b)
  if(player){
    const helmet=home?shellSilver:navy
    const lower=ring(height-.119,.142,.146)
    const visor=ring(height+.046,.153,.162)
    const shell=ring(height+.141,.126,.137)
    const top=ring(height+.19,.071,.074)
    for(let i=1;i<8;i++){
      const n=(i+1)%8
      body.quad(lower[i],lower[n],visor[n],visor[i],helmet)
    }
    strip(visor,shell,helmet)
    strip(shell,top,helmet)
    cap(top,p(0,height+.19,0),helmet)
    // Paint directly along the facets to keep the colors distinct even at
    // grazing angles. The wing tips bend down over both Michigan ear guards.
    const crown=[[.046,.165],[.144,.14],[.193,.075],[.193,-.075],[.144,-.14],[.046,-.165]]
    const stripe=(a: number,b: number,tone: number,side=1)=>{
      const at=(i: number,w: number)=>{
        const [y,z]=crown[i]
        const taper=i===2||i===3 ? .54 : i===1||i===4 ? .84 : 1
        return p(side*w*(home?1:taper),height+y,z)
      }
      for(let i=1;i<crown.length;i++)body.quad(at(i-1,a),at(i-1,b),at(i,b),at(i,a),tone)
    }
    const width=home ? .017 : .013
    stripe(-width,width,home?scarlet:maize)
    for(const s of [-1,1]){
      if(home){
        stripe(.017,.028,white,s)
        stripe(.028,.036,black,s)
      }else{
        stripe(.061,.084,maize,s)
        const tip=(x:number,y:number,z:number)=>p(s*x,height+y,z)
        const front=tip(.104,.046,.165),a=tip(.088,.143,.14)
        const temple=tip(.157,.046,.092),b=tip(.131,.142,.078)
        const end=tip(.155,.046,.012),c=tip(.145,.093,.042)
        body.quad(tip(0,.045,.165),front,a,tip(0,.093,.154),maize)
        body.quad(front,temple,b,a,maize)
        body.quad(temple,end,c,b,maize)
        body.quad(end,tip(.151,.01,-.038),tip(.154,.078,-.006),c,maize)
      }
    }
    box(0,height+.012,.133,.186,.061,.028,0x2d3441)
    for(const s of [-1,1]){
      limb([s*.135,height,.081],[s*.119,height-.09,.194],.012,.011,home?0x414454:black)
      box(s*.145,height-.04,.039,.015,.052,.056,white)
      if(home)for(let n=0;n<5;n++){
        const y=height+.003+.026*Math.floor(n/3)
        const z=-.061+(n%3)*.033
        const x=s*(.153+.003*Math.floor(n/3))
        body.quad(p(x,y-.011,z),p(x,y,z-.011),p(x,y+.011,z),p(x,y,z+.011),0x344637)
      }
    }
    for(const y of [-.038,-.09])box(0,height+y,.19,.245,.016,.018,home?0x454a55:black)
    box(0,height-.117,.14,.097,.043,.049,white)
  }else{
    const brim=ring(height+.042,.116,.127)
    const capTop=ring(height+.145,.085,.089)
    strip(brim,capTop,coach?shirt:black)
    cap(capTop,p(0,height+.157,0),coach?shirt:black)
    box(0,height+.053,.132,.23,.025,.142,coach?shirt:black)
    for(const side of [-1,1]){
      box(side*.043,height+.008,.135,.07,.029,.021,black)
      box(side*.11,height,.018,.059,.115,.082,black)
    }
    if(coach)limb([-.12,height,.036],[-.037,height-.073,.16],.008,.008,black)
    if(role==='camera'){
      box(.037,height+.008,.255,.195,.197,.267,black)
      limb([.04,height,.339],[.04,height,.69],.097,.128,white)
      limb([.04,height,.622],[.04,height,.706],.134,.134,black)
      box(.04,height,.706,.18,.18,.02,0x354760)
      limb([.04,height-.1,.435],[.04,.01,.44],.021,.019,black)
    }
  }
  body.phase=0
}

export function addTeam(group: THREE.Group) {
  const body=new Roster()
  const low=new Batch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))
  const contact=canvas(64,64,p=>{
    const g=p.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'rgba(255,255,255,.84)')
    g.addColorStop(.45,'rgba(255,255,255,.47)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    p.fillStyle=g
    p.fillRect(0,0,64,64)
  })
  const shadow=new Batch(new THREE.MeshBasicMaterial({
    map:contact,transparent:true,color:0x190e16,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true
  }))
  for(const side of [-1,1]){
    const home=side===-1
    const player=(x: number,z: number,id: number,role: Role='player',seated=false)=>{
      const angle=-side*Math.PI/2+Math.sin(id*19.27)*.36
      const frame=bay(x*side,z,angle)
      const scale=(role==='player' ? .96 : .94)+.027*(id%4)
      const p: Bay=(x,y,z=0)=>frame(scale*x,.26+y*scale,scale*z)
      figure(body,low,p,home,id,role,seated)
      shadow.quad(p(-.76,.025,.65),p(.76,.025,.65),p(.76,.025,-.65),p(-.76,.025,-.65))
    }
    for(const [id,z] of [-21,-19,-15,-14,-10,-6,-4,3,5,6.4,10.8,14.6,17.2].entries()){
      player(29.07+.28*Math.sin(id*11),z,id)
    }
    for(let n=-2;n<=2;n++){
      const p=bay(side*30.52,n*8,0)
      shadow.quad(p(-1,.281,4.25),p(1,.281,4.25),p(1,.281,-4.25),p(-1,.281,-4.25))
    }
    for(const [k,z] of [-17.5,-16.3,-8.6,-7.45,.64,1.5,15.2].entries())player(30.41,z,13+k,'player',true)
    for(const [k,z] of [-12,-1.6,12.65,21].entries())player(29.24,z,20+k,'coach')
    for(const z of [-33.2,32])player(30.67,z,z<0?27:28,'camera')
  }

  const near=new THREE.Group(),far=new THREE.Group()
  near.name='Sidelines'
  body.addTo(near,'Players, coaches and press')
  low.addTo(far,'Sideline uniforms')
  shadow.addTo(near,'Contact shadows')
  const lod=new THREE.LOD()
  lod.addLevel(near,0)
  lod.addLevel(far,148,.08)
  lod.addLevel(new THREE.Group(),490,.11)
  far.visible=false
  group.add(lod)
}
