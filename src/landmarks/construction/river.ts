import { at, bronze, charcoal, concrete, linen, rect, sides, steel, type Frame, type Plan, type Site } from './shell'
import { grille, louvre, masonry, planting, poolChair, roof, solid, stone, water, wood } from './atlas'

/** The second residential building west of High Water Alley. The lower
 * two stories are in dark brick, the upper five in pale stone with deep
 * black reveals. Roth Real Estate Group's Building 3 leasing elevations
 * show the two taller wings along Starling and High Water Alley. */
export function peninsula(s:Site) {
  const {main:m,near:b,f}=s
  s.body(rect(0,0,36.72,55.22),-3,8.16,0x473f3e,masonry,(face,w,i)=>{
    s.storefront(face,w,4.25,4.08,charcoal)
    const n=Math.round(w/3.85),dx=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*dx
      m.glass(face,u,4.78,.064,dx*.78,2.82)
      if(j%2===1)b.box(face,u+dx*.49,3.87,.23,.48,8.27,.63,steel)
    }
    if(i===1||i===2)s.entry(face,i===1?'TWO AT THE PENINSULA':'',-w*.13,6.81)
  })
  s.body([[-18.32,27.55],[-5.41,27.55],[-5.41,11.4],[4.12,11.4],[4.12,27.55],
      [18.36,27.55],[18.36,-27.55],[4.12,-27.55],[4.12,-10.83],
      [-5.41,-10.83],[-5.41,-27.55],[-18.32,-27.55]],
    8.16,25.6,0xdcdcd6,stone,(face,w,i)=>{
      const n=Math.round(w/4.43),dx=w/n,corner=i===0||i===4||i===6||i===10
      for(let k=0;k<n;k++){
        const x=(k+.5-n/2)*dx
        m.strip(face,x,8.39,.058,dx*.84,16.74,solid,charcoal)
        for(let j=0;j<5;j++){
          const y=8.5+j*3.3
          m.glass(face,x,y+.22,.09,dx*.759,2.51)
          if((w>35&&[1,3,6,9,11].includes(k))||corner&&k===0)
            s.balcony(face,x,y+.03,dx*.84,steel,1.43)
          else b.box(face,x,y+.17,.093,dx*.84,.103,.32,concrete)
          if(j%2===0)m.strip(face,x,y+2.83,.094,dx*.88,.48,stone,0xd9d9d4)
        }
      }
    })
  for(const x of [-12,11])for(let n=-2;n<=2;n++)s.equipment(x,n*9.85,25.62,3.6,3.12)
  m.box(f,0,26.37,1.5,9.3,1.58,6.55,steel)
  b.strip(f,0,25.91,4.82,8.21,1.09,louvre)
}

/**
 * NBBJ's northwest-facing pool terrace and open light courts.
 * https://greenhousecolumbus.com/
 * https://columbusunderground.com/first-look-greenhouse-columbus-bw1/
 */
export function greenhouse(s:Site) {
  const {main:m,near:b,f}=s
  const terra=0x995e4d,timber=0xcc9b6d
  const base:Plan=[[-29.6,52.31],[-24.31,52.31],[-24.31,60.43],[-29.6,63.27],[-29.6,70.15],
    [-14,70.15],[-14,66.47],[18.94,66.47],[18.94,39.78],[30.15,39.78],
    [30.15,9.91],[23.16,9.91],[23.16,1.92],[31.04,1.92],[31.04,-51.58],
    [23.7,-51.58],[23.7,-57.04],[1,-57.04],[1,-66.22],[-5.21,-66.22],[-5.21,-68.16],[-29.6,-68.16]]
  function vine(face:Frame,x:number,w:number,y:number,h:number) {
    const cols=Math.max(1,Math.ceil(w/3)),dx=w/cols
    for(let i=0;i<cols;i++){
      const u=x+dx*(i+.5-cols/2)
      m.strip(face,u,y,.232,dx,h,planting)
      for(let j=0;j<6;j++){
        const leaf=Math.sin(j*14.78+u*12.57)
        b.strip(face,u+dx*((j+.5)/6-.5),y-.36-leaf*.36,.265,dx/5.8,h+.55+leaf*.56,planting,
          j%2?0xcde990:0xebffd9)
      }
    }
  }
  s.body(base,-4.4,8.37,0x867a6f,masonry,(face,w,i)=>{
    if(w<6)return
    if(i===13||i===16||i===20||i===21){
      s.storefront(face,w,7.95,4.17,bronze)
      for(let k=0;k<w-2;k+=5.5)vine(face,k-w/2+1,.91,.55,7.75)
      if(i===21)vine(face,-w/2+19.3,38.6,7.1,1.21)
      if(i===13)s.entry(face,'GREENHOUSE',-7.2,7,2.04)
      if(i===20)s.entry(face,'GREENHOUSE',-5.06,6.25)
    }else{
      const n=Math.ceil(w/5.9),dx=w/n
      for(let j=0;j<n;j++)for(const y of [1.23,5.03])
        m.strip(face,(j+.5-n/2)*dx,y,.105,dx-.7,2.23,louvre)
      for(const y of [3.97,7.9])m.strip(face,0,y,.128,w,.32,solid,timber)
      if(i===9||i===6||i===7)vine(face,-w/3,Math.min(6,w*.29),.87,7.61)
    }
  },[],0xb7ac93,bronze)
  const wings:Plan=[[-29.4,52],[-24.1,52],[-24.1,60.6],[-29.43,63.4],[-29.43,70],
    [-14,70],[-14,66.33],[18.83,66.33],[18.83,39.65],[30.02,39.65],[30.02,10.03],
    [23.09,10.03],[23.09,1.87],[30.92,1.87],[30.92,-51.45],[23.55,-51.45],[23.55,-56.93],
    [.92,-56.93],[.92,-66.08],[-5.2,-66.08],[-5.2,-33.4],[-29.4,-33.4]]
  const courts:Plan[]=[[[.83,-45],[15,-45],[15,-12],[-8.5,-12],[-8.5,-27],[.83,-27]],
    [[-9.71,9.24],[11.82,9.24],[11.82,46.17],[-9.71,46.17]]]
  s.body(wings,8.35,26,0xc6ab89,stone,(face,w,i)=>{
    const n=Math.max(1,Math.round(w/4.1)),dx=w/n
    if(w<4.5)return
    const exterior=i<22
    for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*dx
      if(exterior&&(j===0&&w>19||i===19&&j===n-1)){
        m.strip(face,u,8.37,.113,dx,17.53,wood,terra)
        if(w>33&&i!==13)vine(face,u,dx*.88,9.19,15.67)
        continue
      }
      m.strip(face,u,8.42,.058,dx-.28,17.1,solid,j%3?bronze:steel)
      for(let k=0;k<5;k++){
        const y=8.62+3.41*k
        m.glass(face,u,y+.32,.11,dx*.81,2.47)
        if(exterior?((j+k)%3!==0):j%3===1){
          s.balcony(face,u,y+.05,dx*.95,timber,1.61)
          if((k+j)%2===0){
            s.planter(face,u-dx*.16,y+.11,1.25,dx*.51,.51,.68)
            const side=(j+k)%4===0?1:-1
            const a=u+side*(dx*.451)
            const d=1.642
            b.quad(face(a-.07,y,d),face(a+.07,y,d),face(a-side*.98+.07,y+3.33,d),
              face(a-side*.98-.07,y+3.33,d),timber)
          }
        }else b.box(face,u,y+.26,.11,dx*.88,.127,.35,concrete)
      }
    }
  },courts,0xe4dcd0,0xad8c73)
  // The two-storey plinth supports a planted pool deck below the upper wings.
  m.cap(f,-17.66,8.42,-50.31,22.96,34.77,0xe6d3ae,roof)
  m.cap(f,-16.2,8.46,-51.78,10.4,22.76,linen)
  m.cap(f,-16.2,8.51,-51.78,9.69,21.96,0x8be7ed,water)
  for(let j=0;j<7;j++){
    s.planter(f,-27.56,8.38,-65.3+j*4.96,1.91,4.72,1.68)
    for(const side of sides){
      b.box(f,-16.13+side*7,8.62,-60+3*j,2.08,.28,.92,0xb38459)
      b.cap(f,-16.13+side*7,8.78,-60+3*j,1.95,.82,linen,poolChair)
    }
  }
  for(let j=0;j<4;j++)s.planter(f,-26.08+j*5.51,8.39,-66.65,5.19,1.2,1.13)
  m.strip(at(f,-29.18,-50.65,-90),0,8.4,.01,34.24,1.22,grille)
  b.strip(at(f,-17.44,-67.6,180),0,8.4,0,23.93,1.22,grille)
  for(const [x,z] of [[-20,30],[-18,-16],[21,-35],[21,-11],[-13,54],[6,55]]){
    s.equipment(x,z,26,4.13,3.94)
    s.equipment(x,z+4.46,26,4.13,3.94)
  }
}
