import { LawnGeometry, Motion, V, frame, move, type Matrix } from './lawnGeometry'
import { student } from './lawnStudents'

export function retriever(g:LawnGeometry,m:Motion,space:Matrix,black:boolean){
  const fur=black?0x382e2b:0xcb8443, dark=black?0x191519:0x8c4d2b, chest=black?0xe6d3b9:0xf6d39d
  const snout=black?0x513936:0xf1bf7a
  const body=g.ball.bind(g,space)
  const head=m.pivot(move(0,.582,.262).premultiply(space),(t,r)=>{
    const u=t+(black?0:2)
    r.set(.069*Math.sin(u*4)+.191*Math.sin(u*1.082),.431*Math.sin(u*1.382),.077*Math.cos(u*3))
  })
  const tail=m.pivot(move(0,.474,-.31).premultiply(space),(t,r)=>r.set(.109*Math.cos(t*7),.742*Math.sin(t*9),0))
  body(fur,0,.443,-.018,.154,.173,.392)
  body(fur,0,.491,.222,.157,.233,.161)
  body(chest,0,.491,.286,.106,.195,.111)
  body(fur,0,.656,.323,.129,.136,.143,head)
  body(snout,0,.631,.439,.083,.069,.113,head)
  body(0x221c22,0,.571,.437,.068,.04,.102,head)
  body(0x211f24,0,.643,.541,.041,.029,.027,head)
  body(0xdc7473,0,.54,.504,.032,.057,.028,head)
  for(const s of [-1,1]){
    body(dark,s*.119,.637,.295,.047,.113,.081,head)
    body(0x20191b,s*.063,.683,.437,.019,.018,.014,head)
    if(g.near)body(0xf3eee6,s*.062,.688,.449,.005,.005,.004,head)
    body(fur,s*.092,.367,-.261,.089,.156,.119)
    body(fur,s*.092,.263,.217,.049,.234,.059)
    g.rod(space,fur,new V(s*.092,.316,-.223),new V(s*.098,.159,-.328),.045)
    g.shadow(space,s*.098,-.317,.216,.269,.76)
    g.shadow(space,s*.091,.234,.216,.269,.76)
    body(fur,s*.097,.121,-.327,.036,.104,.041)
    body(chest,s*.091,.039,.242,.046,.037,.076)
    body(chest,s*.099,.039,-.296,.045,.039,.079)
  }
  const collar=frame(0,.589,.249,0,.49).premultiply(space)
  g.drum(collar,black?0xc92945:0x22779a,0,0,0,.151,.044)
  if(g.near)body(0xdba349,0,.51,.394,.021,.029,.009)
  g.rod(space,fur,new V(0,.474,-.31),new V(0,.526,-.553),.044,tail)
  g.rod(space,fur,new V(0,.526,-.53),new V(0,.68,-.72),.039,tail)
  body(chest,0,.684,-.713,.037,.051,.045,tail)
  body(0xd2df52,.321,.051,.635,.052,.052,.052)
  g.shadow(space,0,0,.8,1.69,.64)
  g.shadow(space,.321,.635,.211,.185)
}

const flight=1.72,hold=1.06,half=flight+hold
const cycle=half*2
// Build anticipation, bring the disc across the chest, release, and follow through.
const keys=[
  [0,.384,1.39,.551],[.152,.501,1.415,.482],[.69,.361,.941,.151],
  [half+.424,.353,1.109,.278],[half+flight-.09,.318,1.385,.604],
  [half+flight,.279,1.387,.561],[half+flight+.197,.191,1.223,.434],
  [cycle-.456,.239,1.154,.368],[cycle-.188,-.157,1.131,.383],[cycle,.384,1.39,.551]
]
function reach(t:number){
  const local=t%cycle
  for(let j=1;j<keys.length;j++){
    const [b,x,y,z]=keys[j]
    if(local>b)continue
    const [a,u,v,w]=keys[j-1]
    const f=(local-a)/(b-a),ease=f*f*(3-2*f)
    return new V(u+(x-u)*ease,v+(y-v)*ease,w+(z-w)*ease)
  }
  return new V()
}

export function frisbee(g:LawnGeometry,m:Motion,a:Matrix,b:Matrix){
  student(g,m,a,5,'play',reach)
  student(g,m,b,2,'play',t=>reach(t+half))
  const offset=new V(.069,.004,.079)
  const turn=move(0,0,0),origin=move(0,0,0)
  const motion=m.add((t,matrix)=>{
    const leg=t%cycle<half
    const start=leg?a:b,end=leg?b:a
    const local=t%half
    if(local>flight){
      const p=reach(local+half).add(offset).applyMatrix4(end)
      matrix.makeRotationY(.37).setPosition(p)
      return
    }
    const f=local/flight,bow=4*f*(1-f)
    const from=reach(0).add(offset).applyMatrix4(start)
    const to=reach(half+flight).add(offset).applyMatrix4(end)
    const p=from.lerp(to,f)
    p.y+=bow*1.15
    p.z+=bow*(leg?1.17:-.78)
    matrix.makeRotationZ(bow*.16).multiply(turn.makeRotationY(f*12*Math.PI+.37)).setPosition(p)
  })
  g.drum(origin,0xfff1c5,0,0,0,.146,.034,motion)
  g.drum(origin,0xff6636,0,.019,0,.122,.01,motion)
  g.drum(origin,0xfff1c5,0,.025,0,.071,.005,motion)
  g.box(origin,0xb3223c,0,.029,0,.089,.006,.029,motion)
}
