import { LawnGeometry, Motion, V, M, frame, move, link, type Vec, type Matrix } from './lawnGeometry'

// Seated, standing and relaxed poses share the walkers' proportions, clothing and face.
const tops=[0xc72537,0xe9e4d6,0x25757c,0x31547a,0xc05d29,0xb50d2e,0xc69732,0xedecec,0x31313e,0x963344,0x4e8071]
const skins=[0xe2a376,0x733f2b,0xf4c6a0,0xc78a5e,0x95582e,0xeca67b,0xfccea4]
const jeans=[0x263654,0x495a73,0x2c2a31,0x968361,0x415576]
const hair=[0x3e221b,0x1d1517,0x63341d,0xb48651,0x261921,0x48302d]
type Pose = 'laptop'|'book'|'relax'|'sit'|'coffee'|'play'
const at=(m:Matrix,x:number,y:number,z:number)=>new V(x,y,z).applyMatrix4(m)

function arm(shoulder:Vec,palm:Vec,side:number){
  const axis=palm.clone().sub(shoulder)
  const length=axis.length()
  axis.normalize()
  const kink=new V(side*.4,-1,-.43)
  kink.addScaledVector(axis,-axis.dot(kink)).normalize()
  const upper=.29, lower=.351
  const reach=(length*length+upper*upper-lower*lower)/(2*length)
  const elbow=shoulder.clone().addScaledVector(axis,reach).addScaledVector(kink,Math.sqrt(Math.max(0,upper*upper-reach*reach)))
  return [
    link(shoulder,elbow,upper).multiply(move(-.21*side,-1.39,0)),
    link(elbow,palm,lower).multiply(move(-.212*side,-1.10,0)),
  ]
}

function computer(g:LawnGeometry,seat:Matrix){
  const desk=move(0,.21,.385).premultiply(seat)
  g.box(desk,0xb9bdc1,0,0,0,.355,.014,.238)
  const screen=frame(0,.004,.111,0,.265).premultiply(desk)
  g.box(screen,0x929ba2,0,.108,0,.355,.216,.011)
  g.box(screen,0x26252d,0,.11,-.006,.35,.208,.004)
  g.box(screen,0xe6edf0,0,.11,-.009,.334,.188,.003)
  if(!g.near)return
  g.box(desk,0x26262b,0,.008,.036,.324,.004,.117)
  g.box(desk,0x959ca5,0,.008,-.067,.119,.002,.068)
  for(let j=0;j<4;j++)g.box(desk,0x747983,0,.01,.004+j*.024,.316,.002,.003)
  g.box(screen,0x255b94,0,.198,-.012,.333,.013,.002)
  g.box(screen,0x93b0c5,.121,.104,-.012,.086,.169,.002)
  for(let i=0;i<13;i++){
    const w=.095+Math.sin(i*13.7)*.042
    g.box(screen,i===0?0xc22c42:0x425673,.044-w*.5,.166-i*.011,-.012,w,i===0?.007:.0024,.002)
  }
  g.box(screen,0xc82040,.112,.05,.006,.059,.04,.006)
  g.box(screen,0xf4e9d7,.112,.05,.011,.032,.012,.002)
  g.box(screen,0x306682,-.125,.167,.008,.033,.047,.004)
}

function book(g:LawnGeometry,seat:Matrix){
  const cover=frame(0,.354,.362,0,-.68).premultiply(seat)
  for(const side of [-1,1]){
    const page=frame(0,0,0,0,0,side*.125).premultiply(cover)
    g.box(page,0x633e37,side*.088,0,0,.176,.012,.23)
    g.box(page,0xffeed1,side*.085,.015,0,.165,.024,.218)
    if(g.near)for(let j=0;j<10;j++)
      g.box(page,0x968377,side*.081,.028,.071-j*.015,j===0?.066:.118,j===0?.003:.0015,.004)
  }
  g.box(cover,0xc12637,-.011,.03,-.018,.009,.002,.24)
}

export function drink(g:LawnGeometry,root:Matrix,x:number,y:number,z:number){
  g.drum(root,0xf4e4c4,x,y+.076,z,.044,.15)
  g.drum(root,0x9c2739,x,y+.079,z,.045,.071)
  g.drum(root,0xfff8ee,x,y+.158,z,.05,.019)
  if(g.near)g.drum(root,0x3f7059,x,y+.198,z,.005,.076)
}

export function pack(g:LawnGeometry,root:Matrix,color=0x314468){
  g.ball(root,color,0,.211,0,.171,.215,.109)
  g.box(root,color,0,.156,0,.299,.264,.18)
  g.box(root,0x262535,0,.121,.104,.239,.137,.053)
  g.shadow(root,0,0,.69,.44)
  if(!g.near)return
  g.box(root,0xb78155,0,.253,.11,.068,.043,.009)
  g.box(root,0x81858c,0,.157,.133,.22,.008,.004)
  g.box(root,0xddd8be,-.089,.145,.137,.012,.028,.006)
  g.box(root,0x20222a,0,.442,0,.101,.019,.022)
  for(const s of [-1,1]){
    g.box(root,0x20222a,s*.047,.423,0,.017,.048,.022)
    g.rod(root,0x262535,new V(s*.089,.35,-.025),new V(s*.127,.23,-.159),.025)
    g.rod(root,0x262535,new V(s*.127,.23,-.159),new V(s*.11,.052,-.049),.019)
  }
  g.drum(root,0x3f7974,-.15,.119,0,.042,.221)
  g.drum(root,0x25252d,-.15,.237,0,.034,.029)
}

export function student(g:LawnGeometry,m:Motion,root:Matrix,outfit:number,pose:Pose,hand?:(time:number)=>Vec){
  const sitting=pose!=='play'&&pose!=='coffee'
  if(!hand){
    const stature=.966+Math.sin(outfit*8.3)*.053
    root=root.clone().scale(new V(1+.084*Math.cos(outfit*1.8),stature,stature))
  }
  const relaxed=pose==='relax'
  const talking=pose==='coffee', gestures=talking&&outfit%3===1
  const cup=talking&&outfit%3!==1
  const palmHeight=1.114+.098*Math.cos(outfit*2.183)
  const bent=pose==='laptop'||pose==='book'
  const pitch=pose==='laptop'?.23:pose==='book'?.14:relaxed?-.324:pose==='play'?.09:.016
  const height=sitting?.143:pose==='play'?.861:.892
  const torso=frame(0,height,0,0,pitch).multiply(move(0,-.9,0))
  const neck=at(torso,0,1.487,.016)
  const head=frame(neck.x,neck.y,neck.z,.09*Math.sin(outfit*10),bent?.412:relaxed?-.07:.017)
  const joints:Record<number,Matrix>={0:torso,7:head.clone().multiply(move(0,-1.487,-.016))}
  joints[9]=joints[7]
  // Rotate at the waist as the throwing hand crosses the chest. The reaching
  // arm solves from the moving shoulder to the disc, keeping each catch in sync.
  const swing=hand?m.pivot(move(0,height,0).premultiply(root),(t,r)=>{
    const p=hand(t)
    r.set((p.z-.236)*.179,(p.x-.234)*.775,.087*(p.x-.24))
  }):0
  const nod=m.pivot(head.clone().premultiply(root),(t,r)=>{
    const u=t+outfit*1.65
    r.set(.055*Math.sin(u*2.6),Math.sin(u*1.8)*.04+Math.cos(u*1.11)*(pose==='play'?.06:bent?.09:.31),.033*Math.sin(u))
  },swing)
  const motion:Record<number,number>={0:swing,[-4]:swing,[-5]:swing,7:nod,9:nod}
  for(const s of [-1,1]){
    const hip=new V(s*.093,height,0)
    let knee:Vec,ankle:Vec,shoe:Matrix,target:Vec
    if(relaxed){
      const raised=s===(outfit%2?1:-1)
      knee=new V(s*.129,raised?.407:.101,raised?.349:.432)
      ankle=new V(s*.186,.088,raised?.608:.866)
      shoe=frame(ankle.x,ankle.y,ankle.z,.235*s,raised?-.145:-1.29)
      target=new V(.277*s,.082,-.374)
    }else if(sitting){
      knee=new V(.364*s,.13,.336)
      ankle=new V(-.044*s,s===1?.08:.092,s===1?.298:.481)
      shoe=frame(ankle.x,ankle.y,ankle.z,-1.328*s,.01)
      target=pose==='laptop'?new V(.104*s,.247,.391):pose==='book'?new V(.16*s,.362,.31):new V(.284*s,.218,.286)
    }else{
      const stride=pose==='play'?.17:.056
      knee=new V(.132*s,.458,.087+s*stride*.5)
      ankle=new V(.186*s,.074,s*stride)
      shoe=frame(ankle.x,ankle.y,ankle.z,s*.223)
      target=s===1?new V(.198,palmHeight,.301):new V(-.251,.824,.114)
      if(talking&&outfit%3===2&&s===-1)target.set(-.161,.942,.126)
      if(gestures)target.set(s*.278,1.174+.057*s,.373)
    }
    joints[s]=link(hip,knee,.44).multiply(move(-s*.093,-.9,0))
    joints[2*s]=link(knee,ankle,.44).multiply(move(-s*.093,-.46,0))
    joints[3*s]=shoe.multiply(move(-s*.093,-.074,0))
    const shoulder=at(torso,.21*s,1.39,0)
    const animated=hand&&s===1
    const [upper,lower]=arm(shoulder,animated?hand(0):target,s)
    joints[4*s]=upper
    joints[5*s]=lower
    if(gestures||pose==='laptop'){
      const elbow=at(lower,s*.212,1.1,0).applyMatrix4(root)
      motion[5*s]=m.pivot(move(elbow.x,elbow.y,elbow.z),(t,r)=>{
        const beat=t+outfit+s*.354
        const a=gestures?.182*Math.sin(beat*2.55):.018*Math.sin(beat*14)
        r.set(a,gestures?.121*Math.sin(beat*2):.021*Math.sin(beat*4),a*.52)
      })
    }
    if(animated){
      const inverseA=upper.clone().premultiply(root).invert()
      const inverseB=lower.clone().premultiply(root).invert()
      const delta=new M(),worldToLocal=root.clone().invert()
      motion[4*s]=m.add((t,matrix)=>{
        const pivot=shoulder.clone().applyMatrix4(root).applyMatrix4(m.transforms[swing]).applyMatrix4(worldToLocal)
        const [a,b]=arm(pivot,hand(t),s)
        matrix.multiplyMatrices(root,a).multiply(inverseA)
        delta.multiplyMatrices(root,b).multiply(inverseB)
      })
      motion[5*s]=m.add((_,matrix)=>matrix.copy(delta))
    }
    if(!sitting)g.shadow(root,ankle.x,ankle.z+.037,.431,.584,.63)
  }
  for(const key of Object.keys(joints))joints[+key]=joints[+key].clone().premultiply(root)
  const palette=[skins[outfit%skins.length],hair[outfit%hair.length],tops[outfit%tops.length],
    jeans[outfit%jeans.length],0xf7f4e8,0x22232b,0x272939,0x9b4e4d,outfit%2?0xb81733:0x25344f]
  g.student(palette,joints,motion,[2,4,7].includes(outfit%9)?.238:0,outfit)
  if(g.near&&outfit%7===2){
    const hairdo=head.clone().premultiply(root)
    g.ball(hairdo,palette[1],0,.19,-.109,.069,.074,.077,nod)
    g.ball(hairdo,palette[1],0,.083,-.156,.049,.118,.058,nod)
  }
  if(sitting)g.shadow(root,0,.169,1.42,relaxed?2.02:1.27,.63)
  if(cup)drink(g,root,.193,palmHeight-.059,.358)
  if(pose==='laptop')computer(g,root)
  if(pose==='book')book(g,root)
  // Sun direction in world coordinates. Keep the contact shadow separate from the softer cast shadow.
  const p=at(root,0,0,0),size=sitting?1:1.74
  g.shadow(frame(p.x+.251*size,p.y,p.z-.374*size,-.586),0,0,.973,1.54*size,.34)
}
