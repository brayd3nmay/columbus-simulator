import { charcoal, concrete, linen, rect, sides, silver, steel, type Plan, type Site } from './shell'
import { dark, grille, light, louvre, masonry, roof, solid, stone, wood } from './atlas'

/** North of City View Drive at Grandview Crossing. The actual office
 * front has pale stone fins to the west and clear structural glass to
 * the east, with a screen around the roof plant.
 * https://www.bmwgroup.jobs/us/en/locations/location-columbus.html */
export function office(s:Site) {
  const {main:m,near:b}=s
  s.body(rect(.34,-.08,73.68,38.32),-3,18,0x47494e,solid,(face,w,k)=>{
    const n=k%2?10:19,dx=w/n
    for(let i=0;i<n;i++){
      const x=dx*((i+.5)-n/2)
      const fin=k===0?i<11:k===1?i>=6:k===2?i>=10:i<6
      for(let j=0;j<4;j++){
        const y=4.35*j
        m.glass(face,x,y+.2,.07,dx-.055,3.69,4,0x9caec0)
        b.box(face,x+dx*.5-.06,y+2,.089,.116,3.8,.187,steel)
        if(fin&&j>0){
          m.box(face,x+dx*.5-.26,y+2.07,.265,.58,4.29,.6,silver)
          b.strip(face,x+dx*.5-.26,y+.01,.58,.58,4.3,stone)
        }
      }
      if(i%2)b.box(face,x-dx*.5,1.87,.305,.33,4.7,.53,steel)
      if(fin)m.strip(face,x,17.18,.245,dx,.75,stone)
    }
    for(const h of [4,8.4,12.75,17.16]){
      m.box(face,0,h+.23,.155,w+.04,.49,.42,charcoal)
      b.strip(face,0,h,.38,w,.062,solid,silver)
    }
    m.strip(face,0,17.15,.417,w,.83,stone)
    if(k===0){
      m.strip(face,w/2-7,17.2,.46,12.08,.72,s.atlas.sign('BMW GROUP','#d7dbde','#1d2937'))
      m.box(face,.61,4,1.23,11.4,.54,3.08,silver)
      s.entry(face,'',.61,5.84,1.81)
      for(const a of sides)s.planter(face,.61+a*6.43,0,1.21,4.34,1.96,.99)
    }
    if(k===2)s.entry(face,'',0)
  },[],0x444852)
  s.body(rect(0,0,39.3,16.52),18,20.21,0x626469,solid,(face,w)=>{
    b.strip(face,0,18.34,.023,w-.61,1.58,louvre)
  },[],steel)
  for(let i=-2;i<=2;i++)for(const z of [-4,4])s.equipment(i*6.95,z,20.21,4.1,3.04,1.45)
}

/** Only the western section of the proposed garage is present on the
 * municipal aerial. The small west volume is the secondary OSM polygon. */
export function deck(s:Site) {
  const {f,main:m,near:b}=s
  s.body(rect(0,0,102.4,56.53),-2.4,10.2,steel,solid,(face,w,i)=>{
    const n=Math.round(w/7.7),dx=w/n
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*dx
      for(let k=0;k<3;k++){
        const y=k*3.19
        m.strip(face,x,y+.203,.032,dx-.26,2.82,dark,0x645c5b)
        b.strip(face,x,y+2.74,.048,dx*.38,.049,light)
        m.box(face,x,y+2.99,.064,dx,.91,.38,concrete)
      }
      m.box(face,x+dx*.5-.135,4.75,.08,.397,11.04,.49,concrete)
      b.strip(face,x,9.91,.145,dx,1.11,grille)
    }
    if(i===0){
      // The driveway on the uphill side enters one floor above the north lot.
      const entryLevel=3.19
      m.strip(face,0,entryLevel+3.39,.427,12.62,.83,s.atlas.sign('P  /  GRANDVIEW CROSSING'))
      m.box(face,0,entryLevel+1.45,.349,11.53,3.53,.14,0x151922)
      m.box(face,0,entryLevel+3.19,.469,12.07,.293,.877,concrete)
      for(const x of [-5.74,0,5.74])m.box(face,x,entryLevel+1.36,.446,.39,3.56,.79,concrete)
      for(const side of sides){
        const x=side*2.87
        b.strip(face,x,entryLevel,.432,5.36,3.063,grille)
        b.strip(face,x,entryLevel+2.874,.451,1.52,.061,light)
        b.box(face,side*5.4,entryLevel+.017,1.05,.64,.29,2.04,concrete)
        b.box(face,side*5.4,entryLevel+.642,1.39,.338,1.02,.334,0xd8a94e)
        b.box(face,x,entryLevel+1.003,1.39,4.87,.113,.071,linen)
        for(let i=-3;i<=3;i++)b.strip(face,x+i*.661,entryLevel+.952,1.434,.324,.106,solid,0xc94231)
      }
    }
  },[],0xbfbdb9,silver)
  for(const [x,z] of [[-46,22.63],[-47,-22.5],[46,22.7]]){
    s.body(rect(x,z,7.56,8.89),10.19,14.32,0xc9c7bf,stone,(face,w,i)=>{
      if(i===0||i===2)m.glass(face,0,10.83,.104,w-.89,2.77,4)
    })
  }
  const colors=[0xd6d7d4,0x363e4b,0x72231b,0x416e8a,0x968c85,0x242937]
  for(const z of [-24,-8.4,8.4,24])for(let j=-15;j<=15;j++){
    const x=j*2.91
    b.cap(f,x-1.46,10.254,z,.098,5.28,linen)
    const seed=Math.abs(Math.sin((x*7+z*3)*1.16))
    if(seed<.88)continue
    const paint=colors[Math.floor(seed*179)%colors.length]
    b.box(f,x,10.77,z,1.91,.74,4.28,paint)
    b.box(f,x,11.35,z,1.79,.51,2.79,charcoal)
    b.box(f,x,11.64,z,1.71,.11,2.67,paint)
  }
}

/** Two residential volumes of The Michael. The northern one sits over
 * structured parking. The southern footprint wraps the courtyard. */
export function michael(s:Site,north:boolean) {
  const {main:m,near:b}=s
  const plan:Plan=north?rect(.2,.17,91.5,56.21):[
    [-41.58,25.5],[41.54,25.5],[41.54,-26.78],[24.89,-26.78],
    [24.89,8.24],[-24.55,8.24],[-24.55,-26],[-41.58,-26]]
  const courts:Plan[]=north?
    [rect(-18,1,21.89,21.31).reverse(),rect(18.81,1,21.89,21.31).reverse()]:[]
  s.body(plan,-2.7,15,0xcdb6a2,masonry,(face,w,k)=>{
    const n=Math.max(3,Math.round(w/3.8)),dx=w/n
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*dx
      const column=i%5===2&&w>16,cap=i%5===1||i%5===3
      if(column)m.strip(face,x,-.65,.045,dx,15.19,wood,0x674b42)
      else if(cap)m.strip(face,x,10.87,.041,dx,3.99,stone,linen)
      for(let j=0;j<4;j++){
        const y=.93+3.49*j
        if(north&&j===0){
          m.strip(face,x,.83,.093,dx*.89,2.25,louvre)
          continue
        }
        m.glass(face,x,y,.09,dx*.64,2.21)
        b.box(face,x,y-.09,.12,dx*.71,.127,.24,concrete)
        if(column&&j>0)s.balcony(face,x,y-.56,dx-.28,steel)
      }
    }
    if(k===0&&!north){
      for(const a of sides)m.box(face,a*5.91,7.32,.38,.87,15.52,.94,0x82553e)
      m.box(face,0,14.72,1.35,14.63,.51,3.38,steel)
      m.strip(face,0,4.06,.192,10.79,10.38,wood,0x855640)
      for(let j=0;j<3;j++)m.glass(face,0,4.43+3.32*j,.23,7.84,2.96,4)
      s.entry(face,'THE MICHAEL',0,6.81,2.89)
      for(const side of sides){
        s.planter(face,side*7.54,.02,1.18,4.85,1.71,1.15)
        m.box(face,side*5.19,2.15,1.32,.24,5.19,.39,steel)
      }
    }
  },courts,0xd8d6cc,steel)
  if(north){
    for(const x of [-18,18.8]){
      m.cap(s.f,x,3.51,1,22.27,21.64,0xc1b89b,roof)
      m.cap(s.f,x,3.54,1,13.8,14.15,0x7a8f4c)
    }
    for(const x of [-37,0,37])for(const z of [-17,17])s.equipment(x,z,15)
  }else{
    for(const x of [-32,32])for(const z of [-17,-3,17])s.equipment(x,z,15)
    for(const x of [-13,9])s.equipment(x,15.2,15)
  }
}
