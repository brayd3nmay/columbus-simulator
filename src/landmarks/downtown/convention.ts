import { lit, Masonry, Wall, windows, type Point } from './masonry.ts'
import { doors, equipment } from './riverfront.ts'

// GCCC. The exhibition halls run across High Street's grid. Its characteristic
// colored bands change direction and width between the loading docks and the
// smaller street fronts. Plans follow the projected footprints and 2025 aerial.
// https://meetusincolumbus.com/gccc-renovation/
// https://homepages.bluffton.edu/~sullivanm/eisenman/conventioncenter.html
const ivory=0xe1d8c2, pink=0xc79a8c, peach=0xcb8264, sea=0x709799
const sand=0xb8a58a, mist=0xc2cdca, cool=0x818991, silver=0xd7e1e2
const dark=0x343a42, pane=0x507788
const wash=lit(ivory,0x917252), white=lit(silver,0xb7dff3)

function glassLobby(m:Masonry,wall:Wall,h:number,entry=0) {
  const columns=Math.ceil(wall.length/2.11)
  wall.panel(0,wall.length,0.19,h-0.34,0.083,windows(cool,columns,4,0.97,0.98,pane,0.72))
  for(let j=0;j<=columns;j++) {
    const u=(j/columns-0.5)*wall.length
    wall.relief(u,0.11,0,h,0.29,silver)
    if(j%3===0)wall.lamp(u,5.1,0.93,6.9,0xffbd78,0.21)
  }
  if(entry) {
    doors(wall,entry)
    wall.relief(0,entry+1.88,4.27,4.53,2.44,silver)
    wall.panel(0,entry+1.78,4.28,4.36,2.51,white)
    for(const s of [-1,1]) {
      const [x,z]=wall.at(s*(entry/2+0.61),1.87)
      m.round(x,z,0.13,0,4.29,cool,6)
    }
  }
  wall.relief(0,wall.length,h-0.36,h,0.31,silver)
}

function band(m:Masonry,a:Point,b:Point,c:Point,d:Point,h:number,color:number,glazing=false) {
  const panels=m.prism([a,b,c,d],0,h,color,ivory)
  const front=panels[3]
  if (glazing) {
    glassLobby(m,front,h,Math.min(7.18,front.length*0.55))
  } else {
    const width=front.length, units=Math.max(2,Math.floor(width/3.61))
    front.panel(0,width-0.83,0.21,4.34,0.085,windows(dark,units*2,1,0.94,0.97,pane,0.57))
    for(let j=0;j<=units;j++){
      const u=(j/units-0.5)*(width-0.42)
      front.relief(u,0.36,0,4.98,0.17,ivory)
    }
    front.relief(0,width,4.41,5.07,0.67,wash)
    front.panel(0,width-1.2,6.76,h-1.46,0.067,windows(color,units,2,0.54,0.66,0x5b6669,0.32))
    for(let j=0;j<units;j+=2){
      const u=((j+0.5)/units-0.5)*(width-1.22)
      front.relief(u,1.97,7.35,h-0.71,0.39,j%4===0?sand:ivory)
    }
    front.relief(0,width+0.28,h-0.73,h,0.32,ivory)
  }
  return front
}

function northEntrance(m:Masonry) {
  // Projecting north glass box and the lower connector to the west.
  const hall=m.prism([[-18.41,-202.26],[-3.2,-205.46],[7.26,-205.81],[7.29,-178.71],[-18.42,-178.82]],
    0,17.85,cool,mist)
  glassLobby(m,hall[0],17.85,6.56)
  glassLobby(m,hall[4],17.85,7.08)
  const north=m.prism([[-4.29,-214.16],[47.19,-217.29],[123.9,-214.11],[123.87,-182.47],[-3.96,-182.46]],
    0,14.23,pink,0xe4cca9)
  const facade=north[0]
  facade.panel(0,50.84,0.24,5.22,0.07,windows(cool,28,2,0.96,0.95,pane,0.7))
  facade.panel(0,50.81,5.31,13.47,0.16,windows(pink,11,2,0.57,0.64,pane,0.52))
  for(let j=-5;j<=5;j++)facade.relief(j*4.58,0.41,0,14.33,0.36,sand)
  facade.relief(0,51.56,13.49,14.29,0.36,ivory)
  const panel=north[1]
  panel.panel(0,panel.length-1.51,0.42,5.76,0.11,windows(silver,32,2,0.94,0.97,pane,0.57))
  panel.relief(15.7,36.71,5.78,7.6,0.47,sea)
  new Wall(m,panel.at(-3,0.57),panel.at(34,0.57)).label('GREATER COLUMBUS CONVENTION CENTER',6.64,34.76,1.76,0.11)
  doors(panel,8.81,25.69)
  const first=band(m,[-20.37,-181.87],[21.03,-182.25],[21.79,-165.82],[-21.97,-168.82],14.51,peach)
  first.label('CONVENTION CENTER',5.81,12.34,1.08,0.39,'#fff7d1')
  band(m,[-25.85,-169.87],[27.27,-165.87],[28.02,-142.31],[-27.01,-142.87],12.74,sea,true)
  band(m,[-25.17,-142.82],[28.03,-142.56],[35.78,-119.17],[-23.81,-120.76],13.89,pink)
}

function highStreet(m:Masonry) {
  band(m,[-21.06,-120.81],[34.81,-119.27],[35.21,-108.09],[-21.42,-109.69],10.32,sand,true)
  band(m,[-16.64,-110.01],[35.22,-108.12],[36.78,-96.39],[-16.85,-97.89],12.98,peach)
  band(m,[-25.33,-97.63],[36.84,-96.61],[38.91,-80.47],[-24.15,-82.63],15.17,sea)
  band(m,[-20.21,-83.04],[39.01,-80.53],[42.11,-72.47],[-19.86,-77.58],12.82,sand,true)
  band(m,[-22.89,-77.73],[42.11,-72.74],[42.26,-60.57],[-20.85,-62.04],14.28,peach)
  band(m,[-26.49,-60.43],[42.91,-60.67],[43.74,-46.92],[-19.81,-40.34],15.29,pink)
  const atrium=band(m,[4.51,-46.57],[44.01,-47.02],[46.74,-5.03],[2.83,-4.87],13.81,sea,true)
  atrium.label('GREATER COLUMBUS CONVENTION CENTER',6.9,30.04,1.94,0.56,'#fff5dc')
  atrium.relief(0,31.68,6.15,7.69,0.41,dark)
  band(m,[-23.61,-8.09],[46.76,-5.29],[48.12,10.74],[-26.53,11.02],14.26,peach)
  band(m,[-23.17,10.99],[48.12,10.5],[48.81,33.97],[-23.1,34.11],12.51,sea,true)
  band(m,[-26.38,34.33],[48.91,33.67],[49.83,53.78],[-23.45,55.96],15.67,sand)
  band(m,[-19.14,55.54],[49.91,53.45],[52.24,69.52],[-19.57,69.79],12.68,pink,true)
  const skywalk=band(m,[-23.66,69.14],[52.12,69.26],[58.79,105.85],[-26.69,111.06],14.87,sea)
  skywalk.panel(3.82,8.36,7.66,14.51,0.44,windows(dark,4,2,0.95,0.92,pane))
  skywalk.label('GREATER COLUMBUS CONVENTION CENTER',5.76,30.03,1.59,0.77,'#fff6dd')
  for(const [x,z] of [[6,-143.03],[12,-79.94],[15,-39.71],[17,61.11],[12,88.79]]){
    m.box(x,z,9.56,5.88,11.7,15.68,cool,ivory)
    for(let j=-2;j<=2;j++)m.box(x+j*1.71,z,0.97,5.46,15.66,15.8,cool)
  }
}

function hallRoofs(m:Masonry) {
  // Plan sections of the roof ribs. Each strip fans to its own edge at
  // the east docks, with a shallow barrel and daylight slots between.
  const ribs=[
    [21.05,-182.66,123.81,-214.22],[21.72,-165.88,217.56,-213.69],
    [27.84,-142.29,222.29,-193.32],[35.61,-119.56,225.27,-166.79],
    [35.24,-108.09,228.19,-141.2],[36.84,-96.91,154.38,-121.54],
    [38.98,-80.58,157.71,-102.68],[42.17,-60.78,165.27,-77.12],
    [43.88,-47.08,166.34,-58.49],[46.78,-5.29,167.12,-36.31],
    [48.12,10.61,170.62,-15.09],[48.93,33.85,178.54,8.98],
    [49.89,53.44,177.04,23.03],[52.24,69.38,185.22,49.54],
    [58.65,105.85,161.38,62.87]
  ]
  const finish=[0xe2d7b8,0xcbd6d1,0xdfd5bc,0xe1c6a9,0xc1cdcc,0xe2e0ce,0xbdd0ce]
  const color=[mist,sand,sea,ivory]
  for(let i=0;i<ribs.length-1;i++){
    const [x1,z1,x2,z2]=ribs[i], [x3,z3,x4,z4]=ribs[i+1]
    const h=14.7+(i%4)*1.08
    const a:Point=[x1,z1], b:Point=[x2,z2], c:Point=[x4,z4], d:Point=[x3,z3]
    const walls=m.prism([a,b,c,d],0,h,color[i%4],finish[i%finish.length])
    for(const side of [walls[0],walls[2]]) {
      side.panel(0,side.length-0.61,h-1.31,h-0.24,0.09,
        windows(cool,Math.round(side.length/2.06),1,0.91,0.88,pane,0.32))
    }
    const dock=walls[1]
    const count=Math.max(1,Math.floor(dock.length/5.16))
    dock.panel(0,dock.length-0.8,0.15,5.39,0.12,windows(sand,count,1,0.69,0.91,dark,0.12))
    if(dock.length>10){
      dock.relief(0,dock.length-0.66,5.47,5.92,0.94,cool)
      for(let j=0;j<count;j+=2)dock.lamp((j-(count-1)/2)*5.16,5.37,1.01,4.28,0xffb577,0.17)
    }
    // Raised folded roofs, following the irregular seams rather than
    // projecting repeating gables across the whole convention block.
    const lerp=(p:Point,q:Point,t:number):Point=>[p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t]
    const blend=(u:number,v:number):Point=>lerp(lerp(a,b,u),lerp(d,c,u),v)
    const slope=(u:number,v:number):[number,number,number]=>{
      const [x,z]=blend(u,v)
      return [x,h+Math.sin(Math.PI*v)*1.19,z]
    }
    for(let j=0;j<4;j++) {
      const v=j/4,n=(j+1)/4
      m.face([slope(0,v),slope(0,n),slope(1,n),slope(1,v)],finish[i%finish.length])
      for(let k=1;k<=12;k++){
        const u=k/13
        const strip=[slope(u,v),slope(u,n),slope(u+0.0013,n),slope(u+0.0013,v)]
        for(const q of strip)q[1]+=0.042
        m.face(strip,cool)
      }
    }
    for(const u of [0,1]){
      const end=[0,0.25,0.5,0.75,1].map(v=>slope(u,v))
      m.face(u?end:end.reverse(),color[i%4])
    }
  }
  m.prism([[123.81,-214.24],[217.61,-216.52],[217.66,-213.53],[21.2,-182.56]],0,13.9,mist,0xd6c5a4)
}

function southHall(m:Masonry) {
  // Only the upper hall spans Convention Center Drive. At grade preserve
  // the 21.4m corridor for the roadway and protected shared trail.
  const link:Point[]=[[41.61,110.48],[58.78,105.74],[71.3,132.38],[86.42,164.93],[65.37,177.29],[53.97,156.53]]
  m.prism(link,8.26,15.42,ivory,mist)
  m.prism([[41.71,110.57],[58.77,105.82],[61.57,112.19],[44.43,120.19]],0,8.29,ivory)
  const south=m.prism([[51.45,142.66],[71.44,132.81],[86.57,164.92],[65.37,178.74]],0,8.28,ivory)
  south[0].panel(0,south[0].length-0.57,0.51,7.61,0.13,windows(cool,11,3,0.94,0.92,pane))
  for(const [x,z] of [[52.18,123.23],[55.27,129.31],[58.71,135.28]]){
    m.box(x,z,2.12,0.78,8.01,8.29,white)
    m.halos.add(x,7.91,z,5.12,0xffdda2,0.27)
  }
  const rear=m.prism([[18.42,205.46],[67.61,180.39],[121.43,147.91],[150.17,210.84],
    [161.17,240.52],[107.26,269.21],[91.47,281.32],[56.74,281.31]],0,16.17,sand,mist)
  for (const [i,wall] of rear.entries()) {
    if(i===7)continue
    const n=Math.ceil(wall.length/2.37)
    wall.panel(0,wall.length-0.76,0.2,6.31,0.11,windows(sand,n,2,0.82,0.92,pane,0.52))
    wall.panel(0,wall.length-0.41,11.93,14.82,0.16,windows(ivory,n,1,0.86,0.97,pane,0.44))
    wall.relief(0,wall.length,15.54,16.25,0.41,ivory)
    if(i===0||i===6)doors(wall,7.06)
  }
  rear[6].label('CONVENTION CENTER',8.92,21.56,1.71,0.35,'#5e5247')
  m.prism([[42.59,200.47],[119.19,160.17],[154.02,232.56],[77.28,273.26]],16.16,18.36,cool,0xe8e4d5)
  for(let i=0;i<=12;i++){
    const x=45.8+i*5.87,z=201.16-i*3.12
    m.prism([[x,z],[x+0.25,z],[x+33.23,z+67.38],[x+32.98,z+67.38]],18.33,18.49,mist)
  }
  equipment(m,48.85,225,16.18,3)
  equipment(m,120.59,254.59,16.17,3)
}

export function conventionCenter(m:Masonry) {
  northEntrance(m)
  highStreet(m)
  hallRoofs(m)
  southHall(m)
}
