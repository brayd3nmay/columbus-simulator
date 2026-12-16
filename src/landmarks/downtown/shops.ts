import { lit, Masonry, Wall, windows } from './masonry.ts'

const bronze=0x9b7543, black=0x252428, dark=0x302c2d
const warm=lit(0xc39162,0xebbb83)
const serif='Georgia, serif'

function bay(m:Masonry,face:Wall,u:number,width:number) {
  const wall=new Wall(m,face.at(u-width/2,0.18),face.at(u+width/2,0.18))
  wall.relief(0,width,0,3.72,0.06,black)
  wall.panel(0,width-0.26,0.23,3.63,0.11,windows(black,Math.round(width/1.38),2,0.96,0.93,0x314956,1.38))
  wall.relief(0,2.49,0,3.08,0.16,dark)
  wall.panel(0,2.32,0.13,2.89,0.2,windows(dark,2,1,0.96,0.95,0x435560,1.42))
  for(const s of [-1,1]) {
    wall.relief(s*0.13,0.06,0.82,1.44,0.26,bronze)
    wall.lamp(s*width*0.33,2.86,0.95,2.14,0xffbe81,0.15)
  }
  return wall
}

// https://www.market65.com/home
export function market65(m:Masonry,front:Wall) {
  const wall=bay(m,front,-0.19,7.77)
  wall.relief(0,7.99,3.29,4.42,0.49,0x334031)
  wall.label('Market',3.91,4.39,1.3,0.54,'#f6f0d9','"Brush Script MT", cursive')
  wall.disk(-3.12,3.92,0.79,0.53,0x709b32,20)
  wall.disk(-3.12,3.92,0.69,0.55,0xf6f0d9,20)
  wall.disk(-3.12,3.92,0.64,0.57,0x659025,20)
  new Wall(m,wall.at(-4,0.58),wall.at(-2.24,0.58)).label('65',3.92,0.84,0.84,0.02,'#fff6f2',serif)
  wall.relief(0,8.11,3.17,3.25,0.73,warm)
}

// https://www.lexisonthird.com/contact.html
export function lexisOnThird(m:Masonry,front:Wall) {
  const wall=bay(m,front,4.25,10.85)
  wall.relief(0,10.98,3.63,4.98,0.44,0x81262a)
  wall.label('Lexi’s on Third',4.33,7.04,1.33,0.52,'#fff1d0',serif)
  wall.relief(0,11.1,3.52,3.65,0.61,0x92282c)
  for(const u of [-4.24,-3.26,3.26,4.24]){
    wall.panel(u,0.05,2.57,3.53,0.26,black)
    wall.panel(u,0.35,2.13,2.62,0.28,warm)
  }
}

// Paired metal-framed doors and fanlight at 17 South High, with the
// sandwich shop in the southern bay. https://www.potbelly.com/locations
export function bankDoors(m:Masonry,wall:Wall) {
  const stone=0xe0dbd0, frame=0xb69361
  wall.relief(0,7.24,0,9.34,0.39,stone)
  for(const [r,out,color] of [[3.67,0.52,stone],[3.31,0.58,0xa6957d],[3.09,0.61,frame],[2.86,0.64,0x273441]]) {
    wall.disk(0,9.34,r,out,color,32)
  }
  for(let j=-3;j<=3;j++){
    const a=j*Math.PI/8
    wall.brace(0,9.3,2.85*Math.sin(a),9.3+2.85*Math.cos(a),0.097,0.69,frame)
  }
  wall.panel(0,5.69,0.13,9.39,0.68,windows(0x816341,5,3,0.94,0.96,0x253536,0.84))
  for(const u of [-1.88,-0.59,0.59,1.88])wall.relief(u,0.08,0,9.34,0.79,bronze)
  for(const y of [3.1,5.39,9.34])wall.relief(0,5.87,y,y+0.13,0.79,frame)
  wall.relief(0,5.43,3.37,4.05,0.82,0x35342e)
  wall.label('HUNTINGTON',3.73,4.29,0.61,0.88,'#e6cc95',serif)
  wall.relief(0,0.63,7.16,8.47,1.23,warm)
  wall.lamp(0,7.91,1.46,4.62,0xffce93,0.36)
  for(const s of [-1,1]){
    wall.relief(s*3.34,0.83,0,9.34,0.73,stone)
    wall.relief(s*4.24,1.06,1.59,2.93,0.46,dark)
    wall.disk(s*4.24,2.35,0.39,0.53,frame,6)
  }
  const deli=bay(m,wall,13.42,10.71)
  deli.relief(0,10.91,3.05,3.71,1.21,black)
  deli.label('Potbelly',3.44,4.15,0.82,1.27,'#ffda7e',serif)
  for(const i of [-1,1])deli.disk(i*4.69,3.37,0.17,1.24,0xc98a40,10)
}

// A small lobby directory. Both cafes are inside the office complex.
// https://www.onelinecoffee.com/pages/locations
// https://locations.einsteinbros.com/us/oh/columbus/41-s-high-st
export function cafeDirectory(wall:Wall,north:boolean) {
  wall.relief(0,2.96,1.19,2.33,0.29,bronze)
  wall.panel(0,2.84,1.26,2.26,0.32,0x222721)
  wall.label(north?'EINSTEIN BROS. BAGELS':'ONE LINE COFFEE',1.92,2.62,0.39,0.37,'#f4ddb1')
  wall.label('L O B B Y',1.51,1.19,0.26,0.37,'#bda989')
  wall.lamp(0,1.97,0.52,2.45,0xf5cb9d,0.13)
}

// The restaurant sits in a glass pavilion opposite the Broad Street
// garden. Keep the two paths alongside the planted court open.
// https://mkskstudios.com/work/preston-centre
// https://www.experiencecolumbus.com/listing/butcher-%26-rose/427966/
export function butcherAndRose(m:Masonry) {
  const shade=0x242728, cream=0xe5d9bd
  const pavilion=m.box(10.62,-29.68,14.16,12.22,0,4.39,shade,0x48636e)
  for(const [i,wall] of pavilion.entries()){
    wall.panel(0,wall.length,0.21,4.21,0.08,windows(black,8,2,0.94,0.96,0x29474e,0.79))
    for(let k=-4;k<=4;k+=2)wall.relief(k*wall.length/8,0.11,0,4.48,0.19,shade)
    wall.relief(0,wall.length+0.19,4.23,4.47,0.39,shade)
    if(i===3)continue
    wall.relief(0,wall.length,4.14,4.29,0.81,0x7e9da4)
  }
  const door=bay(m,pavilion[1],-0.14,5.12)
  door.panel(0,4.88,3.04,3.15,0.25,bronze)
  for(const u of [-2.48,-1.26,1.26,2.48])door.relief(u,0.087,0,3.71,0.29,bronze)
  const name=pavilion[1]
  name.relief(0,10.61,4.39,5.29,0.41,shade)
  new Wall(m,name.at(-1.63,0.47),name.at(5.2,0.47)).label('BUTCHER &',4.86,6.83,1.06,0.03,'#fff7ec',serif)
  new Wall(m,name.at(-5.19,0.48),name.at(-1.71,0.48)).label('Rose',4.91,3.49,1.61,0.04,'#fb669c','"Brush Script MT", cursive')
  pavilion[0].relief(0,12.82,0,0.66,0.49,cream)
  pavilion[0].label('PRESTON CENTRE',1.15,10.47,1.48,0.57,'#dd9a28')
  for(const u of [-4.49,4.49]){
    const [x,z]=name.at(u,0.62)
    m.box(x,z,0.94,2.33,0,0.61,cream,0x52453b)
    m.round(x,z,0.1,0.61,2.07,0x695447,6)
    for (const [offset,y,r] of [[-0.19,1.3,0.55],[0.13,1.92,0.39],[0,2.38,0.34]]){
      m.round(x,z+offset,0.13,y-0.23,y,0x364f2d,7,r)
      m.round(x,z+offset,r,y,y+0.29,0x567439,7,0.14)
    }
  }
  // Linear reflecting basin and planted edges in the long central garden.
  m.box(38.96,-30.37,24.76,4.75,0,0.53,cream,0x314b4b)
  for(const s of [-1,1]){
    m.box(39.3,-30.37+s*3.64,28.11,1.45,0,0.63,cream,0x4d6a36)
    for(let j=0;j<8;j++)m.box(27.09+j*3.47,-30.37+s*3.64,2.96,1.34,0.62,0.91+j%3*0.13,
      j%2?0x6d8a46:0x446539)
  }
}
