import { lit, Masonry, rect, windows, type Point, type Wall } from './masonry.ts'

const zinc = 0x797d80, silver = 0xbcc4c7, bronze = 0x544039
const dark = 0x23303a, white = 0xeee8db, sky = 0x396a82
const amber = lit(0xd6ba98,0xffb76b)

// Small rooftop chillers, screened by perforated metal.
export function equipment(m: Masonry,x: number,z: number,y: number, count = 2) {
  const casing = m.box(x,z,count*3.64,4.43,y,y+1.73,zinc,silver)
  for(const i of [0,2]) casing[i].panel(0,count*3.64-0.43,y+0.23,y+1.53,0.06,
    windows(zinc,count*6,1,0.59,0.98,0x14191c,0))
  for(let j=0;j<count;j++) {
    const a=x+(j-(count-1)/2)*3.64
    m.round(a,z,1.57,y+1.72,y+1.97,dark,8)
    m.box(a,z,0.15,3.04,y+1.97,y+2.01,silver)
    m.box(a,z,3.07,0.16,y+1.97,y+2.01,silver)
  }
}

export function doors(wall: Wall, width: number, u=0) {
  wall.relief(u,width,0,4.29,0.17,dark)
  wall.panel(u,width-0.28,0.14,4.16,0.22,windows(dark,Math.round(width/1.31),1,0.938,0.97,sky,1.07))
  for(const s of [-1,1]) {
    wall.relief(u+s*0.17,0.061,0.84,1.51,0.36,silver)
    wall.lamp(u+s*width*0.29,3.37,0.43,5.37,0xffc787,0.17)
  }
  wall.relief(u,width,3.07,3.16,0.36,bronze)
}

// The river facade bows out in a shallow arc. Slab edges separate the
// turquoise curtain wall from recessed banks of apartment balconies.
export function miranova(m: Masonry) {
  const teal = 0x378893, glass = 0x306e79, stone = 0xe3dabe
  const line = (x:number) => -22.25+0.00322*x*x
  const breakpoints=[-42.45,-35.61,-26.45,-17.2,-12.1,-5.71,5.71,12.1,17.2,26.45,35.61,42.45]
  for (let j=0; j<breakpoints.length-1; j++) {
    const a=breakpoints[j], b=breakpoints[j+1], mid=(a+b)/2
    const recessed = [1,2,4,6,8,9].includes(j)
    const inset = recessed?1.62:0
    const cap = (Math.abs(mid)>35.5 ? 87.4:90.52)
    const block:Point[]=[[a,line(a)+inset],[b,line(b)+inset],[b,-2.14],[a,-2.14]]
    const walls = m.prism(block,0,cap,teal,zinc)
    const wall = walls[0]
    const width=wall.length
    wall.panel(0,width,0.17,14.45,0.08,windows(Math.abs(mid)<12?teal:stone,4,4,0.97,0.71,glass,0.77))
    wall.panel(0,width,14.46,87.32,0.112,windows(recessed?dark:teal,Math.ceil(width/1.78),20,
      0.95,recessed?0.81:0.74,glass,0.91))
    if (cap>90) wall.panel(0,width,87.47,90.45,0.12,windows(zinc,5,1,0.95,0.93,glass,0.66))
    for(let i=0;i<=20;i++) {
      const y=14.38+3.642*i
      const projection = inset+0.16
      wall.panel(0,width,y,y+0.165,projection,silver)
      if(recessed && i<20) {
        wall.panel(0,width,y+0.19,y+1.01,projection-0.02,0x30565f)
        wall.panel(0,width,y+1,y+1.07,projection,teal)
      }
    }
    if(j===0||j===breakpoints.length-2) {
      const end=walls[j?1:3]
      end.panel(0,end.length-0.27,0.11,87.16,0.13,windows(teal,6,24,0.92,0.76,glass,0.82))
    }
  }
  const south=m.box(1.69,6.08,76.3,16.92,0,84.47,stone,zinc)
  for (const i of [1,2,3]) {
    const wall=south[i]
    wall.panel(0,wall.length-0.72,4.78,84.04,0.09,windows(stone,Math.round(wall.length/2.12),22,0.864,0.71,glass,0.74))
  }
  for (let j=-3;j<=3;j++) south[2].relief(j*10.53,0.54,4.74,84.54,0.26,white)
  doors(south[2],9.1,8.07)
  // The south projection spans a real one-way drop-off, clear below 5 m.
  const canopy=m.box(-6.42,18.15,15.66,8.05,5.04,5.54,stone)[2]
  canopy.lamp(0,4.96,0.07,9.2,0xffd180,0.24)
  canopy.label('M I R A N O V A',5.28,6.21,0.43,0.09,'#473b2a')
  for (const x of [-13.37,0.52]) m.box(x,14.65,0.41,0.39,0,5.1,white)
  m.box(0,-3.08,67.42,8.79,84.47,90.12,0xd5cec3,zinc)
  for (let j=-2;j<=2;j++) equipment(m,j*13.23,-2.81,90.12,3)
  // Raised, curved sail and inset rooftop glazing.
  for (let i=-6;i<6;i++) {
    const x=i*5.93, x2=x+5.93
    const rise=(u:number)=>95.71-0.0031*u*u
    const front=[x,line(x)+0.6] as Point, next=[x2,line(x2)+0.6] as Point
    m.face([[x,90.48,front[1]],[x,rise(x),front[1]],[x2,rise(x2),next[1]],[x2,90.48,next[1]]],stone)
    m.face([[x,rise(x),front[1]],[x,90.43,-8.04],[x2,90.43,-8.04],[x2,rise(x2),next[1]]],0xc3baa9)
  }
}

export function twoMiranova(m: Masonry) {
  const warm=0xd0bca6
  const frame=m.box(-2.97,-2.8,64.48,31.42,0,44.91,warm,0xbab5ac)
  for (const wall of frame) {
    const width=wall.length-1.47
    wall.panel(0,width,0.34,44.13,0.14,windows(warm,Math.round(width/2.04),12,0.956,0.684,0x335666,0.79))
    wall.relief(0,width+1.95,43.97,44.46,0.46,white)
    for (let i=1;i<12;i++) wall.panel(0,width,i*3.6,i*3.6+0.25,0.18,0x926d5d)
  }
  m.box(32.06,-9.55,6.08,7.64,0,11.13,windows(warm,3,3,0.87,0.73,sky),zinc)
  m.box(21.2,15.35,10.76,5.85,0,7.9,windows(warm,6,2,0.91,0.93,sky),zinc)
  m.box(-3,-2.62,54.3,17.45,44.91,46.07,0x676d74,zinc)
  for (const side of [-1,1]) equipment(m,side*17.1-3,-2.6,46.07,4)
}

export function waterford(m: Masonry) {
  const brick=0x9c533e, stone=0xc58164
  const base=m.box(-0.04,4.24,46.38,38.32,0,8.05,brick,0xbfbdb6)
  for(const wall of base) wall.panel(0,wall.length-1.21,0.24,7.64,0.11,windows(brick,9,2,0.66,0.68,0x493e39,0.65))
  doors(base[3],6.07,-5)
  for (const [x,z,w,d] of [[-7.45,-3.12,29.38,20.63],[14.63,-7.7,12.97,30.06],[5.92,-4.02,8.34,22.32]]) {
    const tower=m.prism(rect(x,z,w,d,1.64),7.92,68.72,brick,0x64666a)
    for (const [i,wall] of tower.entries()) {
      if(i%2)continue
      const width=wall.length
      const bank=Math.max(1,Math.round(width/3.47))
      wall.panel(0,width-0.46,8.13,68.56,0.14,windows(brick,bank,16,0.64,0.76,0x465469,0.92))
      if(width<14.5)continue
      for (const side of [-1,1]) {
        const u=side*(width/2-4.91)
        wall.relief(u,4.44,8.14,68.9,1.15,windows(bronze,2,16,0.95,0.92,0x32404a,0.71))
        for(let j=0;j<16;j++){
          wall.panel(u,4.61,8.15+j*3.78,8.93+j*3.78,1.29,0x553b35)
          wall.panel(u,4.61,8.87+j*3.78,9.02+j*3.78,1.31,stone)
        }
      }
    }
  }
  m.box(-7.1,-3.41,14.12,5.24,68.72,69.42,zinc)
  equipment(m,-7.1,-3.41,69.42,2)
}

// Chamfered river elevation and two sunken terraces at 200 S Civic Center.
export function civicDrive(m:Masonry) {
  const ivory=0xe0d8c9
  const central:Point[]=[[-25.5,0],[-6.63,-18.96],[3.47,-9.25],[7.63,-9.25],[7.63,9.25],[3.47,9.25],[-6.63,18.96]]
  const side:Point[]=[[7.48,-9.42],[16.57,-18.98],[25.6,-18.98],[25.6,18.98],[16.57,18.98],[7.48,9.42]]
  const full:Point[]=[[-25.5,0],[-6.63,-18.98],[25.6,-18.98],[25.6,18.98],[-6.63,18.98]]
  const lobby=m.prism(full,0,5.56,0x514743,white)
  for(const wall of lobby)wall.panel(0,wall.length-0.25,0.21,5.34,0.055,
    windows(0x514743,Math.round(wall.length/2.3),1,0.94,0.96,sky,0.77))
  doors(lobby[4],6.45)
  lobby[4].relief(0,12.61,4.27,5.24,0.53,dark)
  lobby[4].label('200 SOUTH CIVIC CENTER DRIVE',4.74,10.94,0.71,0.59,'#eee2bc')
  for(const plan of [central,side]){
    const walls=m.prism(plan,5.56,59.04,ivory,0xbdb4a6)
    for(const wall of walls) {
      wall.panel(0,wall.length-0.41,5.73,58.4,0.12,windows(ivory,Math.max(2,Math.round(wall.length/2.52)),14,0.96,0.51,0x2b424f,0.66))
      wall.relief(0,wall.length,58.35,59.02,0.34,white)
    }
  }
  const rear=m.box(6.34,0,29.34,36.84,5.55,54.73,windows(0x988876,12,13,0.93,0.61,sky),zinc)
  for(const side of [rear[0],rear[2]])side.relief(0,26,54.56,54.82,0.61,white)
  equipment(m,-15.1,0,59.04,2)
  equipment(m,17.9,6.1,59.04,2)
}

// The city aerial shows a landscaped court between the tower and the
// garage. Only the L-shaped strip at the back rises above the park.
export function riversideGarage(m:Masonry) {
  const masonry=0xb5afa3
  for (const [x,z,w,d] of [[10.1,-40.6,128.87,12.32],[-62.66,-4.08,30.31,67.84]]) {
    const platform=m.box(x,z,w,d,0,10.73,masonry,0xbebbb5)
    for(const wall of platform){
      wall.panel(0,wall.length-1.09,0.27,10.08,0.16,windows(masonry,Math.round(wall.length/4.27),3,0.86,0.51,0x202d37,0.08))
      wall.relief(0,wall.length,10.19,10.87,0.32,0xd4cebf)
    }
  }
  m.box(-61.62,-38.89,20.88,10.86,0,10.73,masonry,0xbebbb5)
  m.box(-63.53,-20.5,11.31,9.58,10.73,13.77,zinc)
  equipment(m,-73.1,2.1,10.73,3)
}

// South-facing glass follows the bend of the Scioto. Three stacks of
// cantilevered balconies break up the otherwise continuous curtain wall.
// https://cecoconcrete.com/condominiums-at-north-bank-park/
export function northBank(m: Masonry) {
  const slate=0x506577, rail=0x9bafba
  const plan:Point[]=[[-17.17,-17.06],[17.22,-17.06],[17.22,8.53],[16.67,10.37],
    [15.48,12.07],[13.41,13.21],[8.88,14.37],[3.29,15.03],[-5.84,15.02],
    [-13.45,14.09],[-17.17,13.07]]
  const walls=m.prism(plan,0,80.47,slate,zinc)
  for(const [i,wall] of walls.entries()){
    const n=Math.max(1,Math.round(wall.length/1.66))
    wall.panel(0,wall.length,0.21,5.52,0.075,windows(slate,n,2,0.93,0.92,sky,0.78))
    wall.panel(0,wall.length,5.67,79.86,0.11,windows(slate,n,19,0.96,0.87,sky,0.78))
    wall.relief(0,wall.length,79.81,80.54,0.19,lit(silver,0x4b7397))
    if(i<3||i===10) continue
    for(let j=1;j<=18;j++){
      const y=5.67+j*3.904
      wall.panel(0,wall.length,y,y+0.14,0.16,silver)
    }
  }
  const balconies:[Point[],number][]=[
    [[[-18.46,13.04],[-13.46,13.64],[-14.33,16.39],[-18.46,16.39]],2],
    [[[-6.78,14.59],[3.35,14.59],[2.32,17.22],[-5.78,17.22]],2],
    [[[9.5,14.03],[16.86,8.11],[18.5,7.79],[18.5,9.72],[16.93,13.36],
      [15.68,15.02],[13.44,16.12],[11.32,16.75],[10.23,16.84],[8.98,15.25]],5],
  ]
  for (const [plan,front] of balconies) {
    for (let j=1;j<=18;j++){
      const y=5.58+j*3.904
      const edge=m.prism(plan,y,y+0.25,silver,white)
      for (let i=1;i<edge.length;i++){
        const wall=edge[i]
        wall.panel(0,wall.length,y+0.26,y+1.15,0.012,slate)
        wall.panel(0,wall.length,y+1.15,y+1.23,0.045,rail)
        if(i===front)for(let k=-2;k<=2;k++){
          wall.panel(k*wall.length*0.2,0.044,y+0.26,y+1.18,0.033,silver)
        }
      }
    }
  }
  for(const side of [-1,1]) {
    const back=m.box(side*17.75,-14.6,1.43,5.04,0,79.86,slate,silver)[side===1?1:3]
    back.panel(0,4.78,5.67,79.78,0.09,windows(slate,3,19,0.94,0.92,sky,0.74))
  }
  doors(walls[7],6.87)
  walls[7].relief(0,8.93,4.81,5.12,2.1,silver)
  m.box(-3.01,-4.83,16.68,12.73,80.42,81.42,silver)
  equipment(m,9.44,-9.31,80.49)
}
