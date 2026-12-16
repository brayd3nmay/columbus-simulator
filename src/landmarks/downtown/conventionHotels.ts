import { lit, Masonry, type Point, rect, Wall, windows } from './masonry.ts'
import { doors, equipment } from './riverfront.ts'

// The hotels and convention halls share a survey origin. This keeps the
// bridges, diagonal joints and through streets aligned on the city grid.
const terracotta = 0xb25943, brick = 0x9b4834, slate = 0x44434a, steel = 0xb9c2c3
const night = 0x1a2832, sky = 0x3f6b84, glass = 0x346183, pewter = 0x60686c
const silver = lit(steel,0x6d7c92), gold = lit(0xc79163,0xffbc73)

function hilton(m:Masonry,wall:Wall,u:number,y:number,width:number,depth:number) {
  const name=new Wall(m,wall.at(u-1,depth),wall.at(u+1,depth))
  name.label('Hilton',y,width,width*0.42,0.05,'#fff5f0','Georgia, serif')
}

function bridge(m:Masonry) {
  // The 2012 glass span connects the original hotel to the convention
  // center, north of the 2022 tower. https://roschmann.group/en/projects/hilton-hotel-sky-bridge/
  const shape:Point[]=[[-57.2,82.91],[-23.43,83.96],[-23.43,89.07],[-57.2,88.02]]
  const sides=m.prism(shape,8.73,14.27,slate,steel)
  for(const wall of [sides[0],sides[2]]) {
    const width=wall.length
    wall.panel(0,width,8.98,14.1,0.09,windows(slate,16,1,0.97,0.98,sky,0.33))
    for(const y of [9.11,12.64,13.73]){
      wall.panel(0,width,y,y+0.125,0.13,lit(steel,y===12.64?0xff3195:0x8cbddd))
    }
    for(let j=-8;j<=8;j++) {
      const u=width*j/16
      wall.relief(u,0.11,8.69,14.36,0.25,slate)
      if(j%2===0)wall.lamp(u,12.33,1.48,2.19,0xfc4caa,0.15)
    }
  }
  for(let j=0;j<16;j++)m.box(-56.1+j*2.104,85.45+j*0.066,1.95,4.5,8.64,8.74,
    lit(0xb3c6cd,0x93b5e4))
}

export function hiltonWest(m:Masonry) {
  const base=m.box(-78.96,116.76,44.34,90.89,0,9.97,brick,pewter)
  for(const [i,wall] of base.entries()) {
    const n=i%2===0?13:26
    wall.panel(0,wall.length-1.1,0.19,5.63,0.06,windows(night,n*2,2,0.96,0.91,sky))
    wall.panel(0,wall.length-1.1,6.01,9.49,0.13,windows(brick,n*2,1,0.56,0.93,glass))
    for(let j=0;j<n;j++)wall.relief((j-(n-1)/2)*wall.length/n,0.37,0,5.92,0.29,brick)
  }
  const north=m.box(-79.01,81.52,43.72,20.31,9.93,44.16,terracotta,pewter)
  const south=m.box(-81.92,152.02,50.82,20.41,9.91,44.51,brick,pewter)
  const east=m.box(-63.27,116.91,12.87,50.54,9.88,44.32,brick,pewter)
  const west=m.box(-94.86,116.8,12.63,50.96,9.88,44.25,brick,pewter)
  for(const wing of [north,south,east,west]) for(const wall of wing) {
    const n=Math.round(wall.length/2.39)
    wall.panel(0,wall.length-0.65,10.17,43.54,0.12,windows(brick,n,10,0.66,0.71,glass,0.79))
  }
  east[1].panel(0,39.05,10.08,44.44,0.24,windows(slate,22,10,0.96,0.91,glass))
  south[2].panel(0,30.38,10.02,44.42,0.26,windows(pewter,16,10,0.93,0.94,sky))
  for(const i of [-1,1])south[2].relief(16.42*i,2.69,9.89,44.76,0.51,brick)
  const pylon=m.box(-61.31,153.63,9.71,17.49,9.85,46.17,brick)
  for(const i of [1,2]){
    const wall=pylon[i]
    wall.panel(0,wall.length-0.89,10.21,40.54,0.056,windows(brick,i===1?7:4,9,0.68,0.76,glass))
    wall.label('Hilton',42.62,7.68,3.06,0.33,'#fff5f0','Georgia, serif')
  }
  m.loft(rect(-79.05,116.7,21.47,50.64),rect(-79.05,116.7,16.41,40.56),41.63,44.99,steel,0x5a92a1)
  for(let j=-7;j<=7;j++)m.box(-79.05,116.7+j*2.71,16.63,0.09,44.98,45.19,steel)
  for (const z of [81.1,151.78]) {
    equipment(m,-79.44,z,z<100?44.15:44.5,4)
    equipment(m,-94.07,z,z<100?44.15:44.5)
  }
  doors(base[1],6.48,0.49)
  base[1].relief(0.49,9.48,4.44,4.77,1.71,slate)
  bridge(m)
}

// The 28-storey addition has a transparent corner and an offset, higher
// lantern above the ballroom. https://www.coopercarry.com/projects/hilton-columbus-downtown/
export function hiltonEast(m:Masonry) {
  // Under the ballroom, leave both the street and the parallel trail open.
  // The north edge of the clear zone runs along z = 143.7 - 0.503 * x.
  const street:Point[]=[[-26.86,111.03],[41.55,110.84],[44.23,120.49],[-26.86,156.21]]
  const lobby=m.prism(street,0,8.37,slate)
  for (const i of [2,3]) {
    const wall=lobby[i]
    wall.panel(0,wall.length-0.33,0.27,8.29,0.12,windows(slate,Math.round(wall.length/1.84),3,0.95,0.94,glass,0.82))
    for(let j=1;j<wall.length/5;j++)wall.relief(-wall.length/2+5*j,0.19,0,8.29,0.28,steel)
  }
  const entry=lobby[3]
  doors(entry,6.03,-8.02)
  entry.relief(-8.02,10.02,4.51,4.89,1.92,night)
  hilton(m,entry,-8.02,5.98,6.36,0.45)
  for(const [label,u] of [['STORIES ON HIGH',16.72],['SPARK',0.18]] as const) {
    entry.relief(u,3.78,2.79,3.64,0.33,night)
    new Wall(m,entry.at(u-2,0.37),entry.at(u+2,0.37)).label(label,3.23,3.26,0.51,0.05,'#e7c7a7')
  }

  const podium:Point[]=[[-26.81,111.07],[41.79,110.59],[48.79,135.63],[-18.08,169.16],[-27.2,161.92]]
  const ballroom=m.prism(podium,8.26,28.21,slate,pewter)
  for(const [i,wall] of ballroom.entries()){
    if(i===0)continue
    const w=wall.length
    wall.panel(0,w,8.59,21.29,0.09,windows(terracotta,Math.ceil(w/2.55),3,0.56,0.74,glass))
    wall.panel(0,w,21.44,28.09,0.16,windows(slate,Math.ceil(w/1.64),2,0.97,0.96,sky))
    for(let j=1;j<w/2.69;j++) {
      const u=-w/2+j*2.69
      wall.brace(u,21.41,u-0.77,28.18,0.28,0.25,steel)
      if(i===2)wall.lamp(u,8.04,-3.8,6.6,0xfac681,0.15)
    }
    wall.relief(0,w,21.14,21.49,0.19,steel)
  }
  const awning=ballroom[2]
  awning.relief(-7.86,28.72,8.81,9.13,2.52,steel)
  for(let j=-4;j<=4;j++)awning.brace(-7.86+j*3.34,8.91,-6.61+j*3.34,11.62,0.09,2.56,steel)
  const roof:Point[]=[[-2.06,128.32],[35.71,111.34],[45.24,134.56],[7.73,153.73]]
  m.prism(roof,28.19,28.88,steel,0x684e40)

  const shaft:Point[]=[[-26.82,111.39],[-3.19,111.34],[-3.18,161.82],[-18.03,169.27],[-27.09,162.05]]
  const core=m.prism(shaft,28.11,99.13,slate,pewter)
  for(const [i,wall] of core.entries()) {
    const w=wall.length
    const n=Math.round(w/2.11)
    wall.panel(0,w,28.36,93.82,0.08,windows(terracotta,n,18,0.69,0.79,sky,0.83))
    wall.panel(0,w,94.02,99.11,0.13,windows(slate,n,1,0.95,0.97,sky))
    if(i===3)continue
    for(let j=1;j<n;j+=2)wall.relief((j/n-0.5)*w,0.32,28.42,93.91,0.26,brick)
    wall.relief(0,w,93.76,94.12,0.36,slate)
  }
  const back=m.box(-14.64,117.63,16.86,13.08,28.05,101.24,slate)
  back[0].label('Hilton',97.26,10.82,4.18,0.17,'#fff5f0','Georgia, serif')
  back[1].panel(0,8.51,31.1,94.14,0.11,windows(terracotta,4,18,0.72,0.74,glass))
  m.box(-5.37,120.3,6.17,16.33,28.06,83.74,brick)
  equipment(m,-14.78,119.73,101.25,3)
  equipment(m,-14.91,136.72,99.15,3)
  const lantern:Point[]=[[-27.26,149.77],[-14.89,149.72],[-14.88,167.91],[-18.06,169.74],[-27.48,162.27]]
  const corner=m.prism(lantern,8.13,106.69,night,steel)
  for (const i of [1,2,3,4]) {
    const wall=corner[i], n=Math.ceil(wall.length/1.56)
    wall.panel(0,wall.length,8.36,28.17,0.115,windows(steel,n,5,0.95,0.95,sky,0.92))
    wall.panel(0,wall.length,28.17,102.37,0.13,windows(slate,n,20,0.97,0.95,sky,0.87))
    wall.panel(0,wall.length,102.49,106.65,0.12,windows(steel,n*2,1,0.76,0.98,sky,0.37))
    for(let k=0;k<n;k++)wall.relief((k/n-0.5)*wall.length,0.091,8.18,106.74,0.22,silver)
    wall.relief(0,wall.length,106.41,106.68,0.24,silver)
  }
  corner[3].label('Hilton',104.78,8.9,3.49,0.31,'#fff5f0','Georgia, serif')
  corner[3].label('Hilton',14.06,6.89,2.64,0.34,'#fff5f0','Georgia, serif')
  m.halos.add(-27.1,106.88,162.27,4.71,0xff4630,0.45)
}

// The Hyatt is carried on concrete service cores, above the sloped atrium
// roof and circular drive. https://www.hyatt.com/hyatt-regency/en-US/cmhrc-hyatt-regency-columbus/gallery
export function hyatt(m:Masonry) {
  const concrete=0xb6ab97, ink=0x141f34
  const ground:Point[]=[[-16.01,243.39],[18.14,205.81],[51.07,272.72],[14.85,272.66],[-25.54,265.81],[-25.54,254.08]]
  const upper:Point[]=[[-13.72,243.26],[17.91,211.66],[44.18,268.91],[14.93,268.83],[-20.05,259.12],[-20.36,253.19]]
  const lobby=m.prism(ground,0,5.87,concrete)
  const atrium=m.loft(ground,upper,5.85,16.02,windows(night,14,5,0.97,0.94,glass,0.74),pewter)
  for(const [i,wall] of lobby.entries()){
    wall.panel(0,wall.length-0.43,0.17,5.39,0.09,windows(slate,Math.ceil(wall.length/2.11),2,0.96,0.93,sky,0.84))
    wall.relief(0,wall.length,5.34,5.76,0.38,concrete)
    if(i===4||i===5)continue
    const edge=new Wall(m,upper[i],upper[(i+1)%upper.length])
    for(let j=0;j<=12;j++){
      const [a,b]=atrium[i].at((j/12-0.5)*wall.length,0.03)
      const [x,z]=edge.at((j/12-0.5)*edge.length,0.03)
      m.loft(rect(a,b,0.14,0.14),rect(x,z,0.14,0.14),5.74,16.12,pewter)
    }
  }
  doors(lobby[4],5.74,2.62)
  lobby[4].label('BIG BAR ON 2',4.99,4.86,0.51,0.14,'#ffc997')
  doors(lobby[2],7.04)
  lobby[2].label('HYATT REGENCY',4.81,11.41,1.27,0.17)
  lobby[2].relief(0,12.21,5.68,5.93,2.72,slate)
  const tower:Point[]=[[-26.67,227.28],[-6.48,226.95],[63.01,296.04],[62.85,301.13],[42.72,301.42],[-26.19,233.47]]
  const slab=m.prism(tower,16.21,74.91,ink,pewter)
  m.prism(tower,13.96,16.34,concrete)
  for(const [i,wall] of slab.entries()){
    const n=Math.ceil(wall.length/1.57)
    wall.panel(0,wall.length,16.38,74.83,0.091,windows(ink,n,16,0.96,0.82,0x131e3b,0.51))
    wall.panel(0,wall.length,16.38,16.64,0.13,night)
    if(i===1||i===4) {
      for(let j=-3;j<=3;j++)wall.panel(j*13.83,0.16,16.63,74.82,0.18,night)
    }
  }
  for (const [x,z] of [[-10.86,235.29],[16.23,261.24]]){
    const footprint:Point[]=[[x-8.22,z-0.67],[x-1.49,z-7.42],[x+8.22,z+0.67],[x+1.49,z+7.42]]
    m.prism(footprint,0,15.15,concrete)
    m.prism(footprint,74.89,78.07,concrete,pewter)
  }
  for(let i=-1;i<=3;i++){
    const u=i*13.72
    m.round(6.71+u,251.55+u,0.91,74.89,75.66,steel,8)
  }
}
