import { band, curtain, door, ruby, single, steel, stone, vent } from './atlas'
import { back, cream, frame, iron, left, lintel, right, sides, slate, trim, type District, type Site } from './geometry'

/** The tower silhouettes and top elevations are sampled from the high
 * returns at the two radio sites. Fine cross braces disappear at distance. */
function mast(s:Site,x:number,z:number,h:number,r:number,red:boolean){
  const f=s.face(x,z)
  const n=red?39:29,step=(h-8.1)/n
  const at=(k:number,j:number)=>{
    const a=k*Math.PI*2/3,R=r*(1-.313*j/n)
    return f(R*Math.cos(a),j*step,R*Math.sin(a))
  }
  for(let j=0;j<n;j++){
    const c=red&&Math.floor(7*j/n)%2===0?0xbf4935:red?0xe1ded1:0x8e989e
    for(let k=0;k<3;k++){
      const a=at(k,j),b=at(k+1,j),d=at(k,j+1)
      s.main.slat(a,d,.242,c)
      s.main.slat(a,b,.188,c)
      s.main.slat(a,at(k+1,j+1),.093,c)
      s.near.slat(b,d,.076,c)
    }
    if(j%8===6){
      s.main.box(f,0,j*step,0,1.119,.307,1.181,iron)
      s.near.box(f,r*.79,j*step+.406,0,.433,.258,.442,0xc04943)
    }
  }
  for(let k=0;k<3;k++)s.main.slat(at(k,n),f(0,h-5.271,0),.269,trim)
  s.main.box(f,0,h-3.274,0,.249,6.547,.247,cream)
  s.main.box(f,0,-.139,0,r*2.844,1.028,r*2.739,lintel)
  for(const y of [h,h*.504]){
    const u=y===h?0:r*.81
    s.main.box(f,u,y-.216,0,.51,.442,.515,iron)
    for(let i=0;i<4;i++)s.main.strip(frame(f,u,0,i*90),0,y,.288,.576,.631,ruby)
  }
}

function dish(s:Site,x:number,z:number,r:number,angle:number){
  const f=s.face(x,z,angle),y=s.grade(f,0,0)
  const at=(j:number,t:number)=>{
    const a=j*Math.PI/8,v=r*t*Math.sin(a)
    return f(r*t*Math.cos(a),y+r*1.413+v*.81+.311*r*t*t,-v*.58+r*.223*t*t)
  }
  for(let i=0;i<16;i++){
    s.main.quad(at(i,1),at(i+1,1),at(i+1,0),at(i,0),i%2?0xd7d9d7:0xe8e8e0)
    if(i%4===0)s.near.slat(at(i,.963),f(0,y+2.04*r,.939*r),.044,trim)
  }
  s.main.box(f,0,y+r*.682,-r*.119,.261,r*1.737,.26,iron)
  s.near.box(f,0,y+r*2.041,r*.953,.292,.264,.339,trim)
}

export function radio(s:Site) {
  s.outline(3.731)
  s.block(.745,-6.692,12.758,10.768,4.98,steel,3.72)
  s.block(-.653,2.573,12.618,7.983,5.967,steel,3.69)
  s.coping(.745,-6.692,12.758,10.768,5.032,trim)
  s.sideDoor(s.face(-2.146,6.643))
  s.sideDoor(s.face(-5.694,-10.26,left))
  s.main.strip(s.face(7.22,-7.157,right),0,.731,.033,6.373,2.458,vent,2)
  s.label(s.face(.722,-12.221,back),'WOSU-FM',0,2.559,0,4.143,.596,true)
  mast(s,22.578,-2.085,203.791,1.744,true)
}

function northStar(s:Site) {
  s.outline(3.924,stone)
  s.block(-10.134,-7.031,20.544,35.029,5.143,steel,3.881)
  s.block(5.529,-22.623,11.145,14.742,4.717,steel,3.891)
  s.block(9.615,18.809,23.152,22.594,4.743,steel,3.891)
  s.coping(-10.134,-7.031,20.544,35.029,5.168,iron)
  s.sideDoor(s.face(-6.192,-24.914,back))
  s.sideDoor(s.face(5.725,7.346,back))
  s.sideDoor(s.face(-21.571,14.571,left))
  s.windows(s.face(-20.577,-16.471,left),4,13.535,.935,1.778,1,0,single,.461)
  for(const x of [-15.759,-10.591])s.air(x,-18.971,5.167,2.411,2.84,.811)
  mast(s,5.654,-10.345,145.13,1.686,false)
  for(const [x,z,r] of [[-16.2,34.813,2.189],[-3.73,38.622,2.772],[5.83,41.29,2.118],[15.6,44.34,1.94]])
    dish(s,x,z,r,-23)
}

function satellite(s:Site){
  s.outline(2.235,stone,0xb1a08a)
  s.main.box(s.f,-.4,1.266,10.931,3.397,2.913,1.197,0x943f2c)
  s.main.strip(s.f,-.43,.035,11.548,2.037,2.259,door)
  s.main.box(s.f,-.45,2.369,11.756,4.622,.201,2.639,trim)
  s.path(s.face(-.446,11.413),4.443,8.818,.151)
  for(const [x,z,r] of [[-25.6,-10.7,1.972],[-27.9,1.856,1.859],[-24.229,12.088,2.307],[-15.854,-5.166,1.685]])
    dish(s,x,z,r,-30)
}

function computer(s:Site){
  s.outline(4.686,steel,0x4e5355)
  const w=89.843,d=89.031,cx=-12.068,cz=-5.019
  s.block(cx,cz,w,d,20.019,stone,4.607,0xb79683)
  s.coping(cx,cz,w,d,20.027,lintel)
  s.faces(cx,cz,w,d,(f,l,i)=>{
    s.ribbon(f,l,7.261,1.575,.087,band)
    s.ribbon(f,l,11.508,1.647,.091,band)
    s.windows(f,19,l-3.588,15.733,2.231,1,0,single,.621)
    for(const y of [4.737,6.344,10.852,14.006,19.362])s.main.box(f,0,y,.016,l+.24,.169,.428,0x997667)
    if(i===0||i===3){
      const bay=frame(f,i===0?15.882:26.641,0)
      s.main.strip(bay,0,.464,.106,18.518,3.821,curtain,4)
      s.portal(frame(bay,0,.149),'STATE OF OHIO COMPUTER CENTER',6.783,.221,2.921)
      s.path(bay,5.601,13.74)
    }
  })
  const hall=s.face(58.119,22.631)
  s.block(58.108,22.64,18.198,49.386,7.533,stone,4.632,0xd2bbb1)
  s.coping(58.108,22.64,18.198,49.386,7.562)
  s.ribbon(frame(hall,9.122,0,right),44.629,4.992,1.582,.076,band)
  s.main.strip(s.face(39.344,11.434),0,.531,.162,11.581,3.978,curtain,2)
  const glass=s.face(-18.765,-1.318,45)
  s.main.box(glass,0,20.129,0,13.429,.514,13.428,iron)
  for(const k of [0,1,2,3]){
    const f=frame(glass,0,0,k*90)
    for(let j=0;j<5;j++){
      const a=-6.526+2.61*j
      s.main.quad(f(a,20.281,6.529),f(a+2.607,20.281,6.529),
        f((a+2.607)*.091,22.994,.595),f(a*.091,22.994,.595),0x718995,curtain)
    }
    s.near.slat(f(-6.595,20.316,6.595),f(0,23.293,0),.164,trim)
  }
  s.main.cap(glass,0,23.017,0,1.247,1.247,steel,slate)
  for(const k of sides){
    const f=s.face(cx+k*w*.5,cz+k*d*.5,k===1?0:back)
    const p=(i:number,y:number)=>i===0?f(-11.038,y,0):i===1?f(0,y,10.552):f(0,y,-11.256)
    for(let i=0;i<3;i++)s.main.quad(p(i,4.419),p((i+1)%3,4.419),
      p((i+1)%3,22.859),p(i,22.859),0xb89684,stone)
    s.main.quad(p(0,22.859),p(1,22.859),p(2,22.859),p(2,22.859),cream)
  }
  s.air(-3.515,-20.491,20.031,4.492,8.749,2.953)
  s.air(10.273,-22.149,20.079,9.497,5.217,1.531)
}

export function research(d:District) {
  computer(d.parcel('computer'))
  northStar(d.parcel('northStar'))
  satellite(d.parcel('satellite'))
}
