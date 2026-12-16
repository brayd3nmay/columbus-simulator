import { at, charcoal, concrete, linen, rect, sides, silver, steel, type Plan, type Site } from './shell'
import { fence, light, louvre, masonry, rib, solid, stone, stripes, water } from './atlas'

/**
 * The new residential tower, distinct from the three historic Madison
 * storefronts immediately south. Street elevation at 100 North High.
 * https://www.skyscrapercenter.com/building/madison-north/41233
 */
export function madison(s:Site) {
  const {main:m,near:b,f}=s
  const shell:Plan=[[-28.37,24.33],[28.25,24.33],[28.25,-24.05],[-29.22,-24.05],[-29.22,-.93],[-28.15,-.93]]
  const court=rect(-.41,-1,17.72,17.51).reverse()
  s.body(shell,-2.7,8.86,0x56463c,masonry,(face,w,i)=>{
    if(w<4)return
    const street=i>=3,spacing=street?4.38:5.08
    s.storefront(face,w,8.31,spacing,steel)
    const n=Math.round(w/spacing)
    for(let j=0;j<=n;j++){
      const u=w*(j/n-.5)
      m.box(face,u,4.04,.12,.45,9.66,.58,charcoal)
      b.box(face,u,.48,.132,.63,1.06,.69,0x665e55)
      b.strip(face,u,1.31,.435,.087,1.59,light)
    }
    m.box(face,0,5.26,.1,w,.56,.42,steel)
    if(i===3){
      s.entry(face,'MADISON NORTH',-.91,6.61,1.65)
      b.box(face,-.91,4.59,.66,7.42,.18,1.49,0xbb9775)
    }
    if(street){
      for(const a of [-1,1]){
        const x=a*w*.333,y=s.grade(face,x,2.17)
        s.planter(face,x,y,2.17,2.56,1.19,1.14)
        b.box(face,x,y+.27,2.17,2.63,.63,1.27,0xcfcfc9)
      }
      if(i===3){
        const pavers=at(f,-33.8,0,-90)
        for(let j=-14;j<14;j++){
          const x=(j+.5)*1.69
          b.cap(pavers,x,s.grade(pavers,x)+.082,0,1.69,1.24,0x9f5e45,masonry)
        }
      }
    }
  })
  const shade=0x44474a
  s.body(shell,8.86,54.1,linen,stone,(face,w,i)=>{
    if(w<3)return
    const n=Math.round(w/4.86),dx=w/n
    m.span(face,w,8.86,15.53,shade,rib,.024)
    for(let j=0;j<n;j++){
      const u=dx*(j+.5-n/2)
      const width=dx*(j%4===1?.67:.764)
      m.strip(face,u,8.94,.047,width,44.41,solid,0x3b3c40)
      for(let row=0;row<13;row++){
        const y=9.24+row*3.39
        m.glass(face,u,y,.078,width-.26,2.68,width>3?4:2)
        b.strip(face,u,y+1.98,.097,width-.21,.046,solid,steel)
        if(i<6)b.box(face,u,y-.09,.083,width,.097,.26,steel)
      }
      if(i<6){
        const x=u+dx*.5-.18
        m.box(face,x,34.86,.15,.42,38.7,.52,linen)
        b.strip(face,x,15.52,.421,.42,38.67,stone,linen)
        b.box(face,x,12.09,.12,.167,6.92,.38,charcoal)
      }
    }
    m.box(face,0,53.87,.185,w+.28,.47,.63,linen)
    m.strip(face,0,53.25,.173,w,.31,solid,steel)
  },[court],0xe8e6e1)
  s.body(rect(1.2,16.37,21.77,9.54),54.09,56.2,0x918e85,rib,(face,w)=>{
    b.strip(face,0,54.74,.078,w-.71,1.06,louvre)
  })
  for(const x of [-19,19])for(const z of [-14,1,15])s.equipment(x,z,54.12,5.17,2.94)
  m.cap(f,-.41,8.93,-1,18.08,18.1,0x756759)
}

/** Two light courts cut through the six-story Xander block. The State
 * frontage changes from russet brick to pale panels above its second floor.
 * https://schaefer-inc.com/project/xander-on-state-columbus-ohio/ */
export function xander(s:Site) {
  const {f,main:m,near:b}=s
  const upper:Plan=[[-40.5,28.78],[-20.16,28.78],[-20.16,-8.79],[-3.53,-8.79],[-3.53,28.78],
    [40.8,28.78],[40.8,9.71],[17.51,9.71],[17.51,-8.77],[40.8,-8.77],[40.8,-28.78],[-40.5,-28.78]]
  s.body(rect(0,0,81.71,57.66),-3,4.26,0x965f45,masonry,(face,w,i)=>{
    if(i===2||i===3){
      s.storefront(face,w,4.05,4.54)
      if(i===2)s.entry(face,'XANDER ON STATE',1.71,7.83)
    }else{
      const n=Math.round(w/5.1)
      for(let k=0;k<n;k++)m.strip(face,(k+.5-n/2)*w/n,1.03,.081,w/n-.78,2.26,louvre)
    }
  })
  s.body(upper,4.26,21.5,0xf3f1ec,stone,(face,w,k)=>{
    const n=Math.max(2,Math.round(w/3.58)),dx=w/n
    m.span(face,w,4.28,7.84,0x9c6044,masonry,.039)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*dx
      const balcony=i%7===4&&n>4&&k!==1&&k!==3
      const width=balcony?dx*.82:i%3===1?dx*.37:dx*.69
      if(balcony)m.strip(face,u,4.32,.075,dx*.92,16.92,solid,steel)
      for(let j=0;j<5;j++){
        const y=4.96+j*3.31
        m.glass(face,u,y,.109,width,2.26,width>2?2:1,0xd3e7d6)
        b.strip(face,u,y+1.28,.133,width,.087,solid,charcoal)
        if(balcony)s.balcony(face,u,y-.45,dx-.32,charcoal)
      }
    }
    for(let j=0;j<5;j++)
      b.strip(face,0,7.68+j*3.29,.127,w,.12,solid,j===4?steel:linen)
  },[],0xdedbd3)
  for(let i=-4;i<=4;i++)s.equipment(8.16*i,-20.21,21.5,3.48,2.51)
  for(const x of [-32,6])for(const z of [1,17])s.equipment(x,z,21.5,3.75,2.47)
  m.cap(f,-11.37,4.32,11.5,15.58,31.34,0xd1bda8)
  m.cap(f,-11.36,4.36,18.37,9.14,10.1,0x799395,water)
  m.cap(f,-11.36,4.36,.13,13.18,6.37,0x708e50)
}

/** The five-story residential wing north of the garage at Jeffrey Park. */
export function patent(s:Site) {
  const {main:m,near:b}=s
  const plan:Plan=[[-53.2,26],[-43.21,26],[-43.21,22],[53.54,21.51],[53.54,12.4],
    [10.7,12.4],[10.7,.3],[38,.3],[38,-20.57],[-53.18,-21.45]]
  s.body(plan,-3,18.9,0xe1dfd7,stone,(face,w,i)=>{
    if(w<5)return
    const n=Math.max(2,Math.round(w/3.48)),dx=w/n
    const base=i===8||i===9
    if(base){
      s.storefront(face,w,4.33,3.97)
      if(i===8)s.entry(face,'THE PATENT',w*.164,5.81)
    }
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*dx
      const accent=k%9===2||k%9===3
      if(accent||k%9===8)m.strip(face,x,4.3,.038,dx,14.29,rib,accent?0x554d48:0x9a4938)
      for(let j=base?1:0;j<5;j++){
        const y=1.41+j*3.44
        m.glass(face,x,y,.076,dx*.71,2.21)
        if(j>0&&i<10&&k%6===2)s.balcony(face,x,y-.47,dx*.94,steel,.88)
        b.strip(face,x,y+1.67,.102,dx*.72,.074,solid,steel)
      }
    }
    m.box(face,0,18.46,.14,w+.17,.35,.44,0x776f66)
  },[rect(-20.45,5.18,33.21,14.6).reverse()],0xe2ded5)
  for(let i=-4;i<=3;i++)s.equipment(i*10.88,-12.14,18.93,4.52,3.09)
}

/** The 840 Michigan project is stalled at the slab and elevator core,
 * not a five-story apartment block. See the Columbus 2025 aerial. */
export function michigan(s:Site) {
  const {main:m,near:b,f}=s
  const plan:Plan=[[-23.5,17],[16.5,14],[18,-22],[-3.18,-22.7],[-3.46,-14.67],
    [-1.25,-14.6],[-2.32,-7.7],[-5.63,-4.56],[-23.9,-3.8]]
  s.body(plan,-2.83,3.9,0x9a958a,stone,(face,w)=>{
    const n=Math.max(1,Math.round(w/5.6))
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*w/n
      if(w>6)m.strip(face,x,.18,.085,w/n-.42,3.05,louvre,0x675e50)
      b.box(face,x+w/(2*n)-.17,1.52,.078,.32,4.33,.35,concrete)
    }
  },[],0xc2b8a7,concrete)
  for(const [x,z,h] of [[-3,1,18.3],[.2,-3,8.5]]){
    s.body(rect(x,z,2.92,3.31),3.9,h,0xb0a392,stone,(face,_,i)=>{
      if(i===2)for(let k=4;k<h-2;k+=3.41)m.strip(face,0,k,.061,1.51,2.24,solid,0x504337)
    },[],concrete)
  }
  for(const side of sides){
    const face=at(f,-3,side*20.5,side>0?0:180)
    for(let i=-8;i<=8;i++){
      const x=2.72*i,y=s.grade(face,x)
      m.strip(face,x,y,0,2.72,2.11,fence)
      b.box(face,x+1.35,y+1.04,.021,.06,2.19,.066,silver)
      if(i%4===1)b.strip(face,x,y+.92,.07,.86,.21,stripes)
    }
  }
}
