import type * as T from 'three'
import { canvas, grain, Model, sign, surface, type P, type XZ } from './model'

const white=0xffffff, iron=0x244548, rail=0x4c6364, cream=0xd8cbb0, clay=0xa97058
// The warning track and lower concourse share these OSM fence corners.
const fence:XZ[]=[
  [44.3,1883.1],[44.4,1860.8],[39.6,1858.6],[35.3,1843.7],[31.1,1786.4],
  [31.7,1782.7],[33.6,1778.9],[37,1775],[41.1,1773],[44.6,1772.5],
  [101.4,1776.1],[136.1,1784.5],[143.3,1784],[149.5,1795.7],[147.5,1833.8],
  [146.1,1859.2],[126.8,1878.6],[75.7,1886.5],[75.7,1882.3]
]

function grass() {
  const mat=surface(canvas(1536,1536,c=>{
    c.save()
    c.scale(12,12)
    c.translate(-27,-1765)
    c.beginPath()
    for (const [x,z] of fence)c.lineTo(x,z)
    c.closePath()
    c.clip()
    const arc=(x:number,z:number,r:number,color:string) => {
      c.beginPath()
      c.arc(x,z,r,0,2*Math.PI)
      c.fillStyle=color
      c.fill()
    }
    const homeX=45.7,homeZ=1787.1
    for(let i=25;i>0;i--)arc(homeX,homeZ,i*6.6,i%2?'#629f41':'#528d39')
    for(let i=0;i<20;i++) {
      c.fillStyle=i%2?'#fff4980c':'#133b490d'
      c.fillRect(27+i*6.5,1765,6.5,128)
    }
    c.beginPath()
    for(const [x,z] of fence)c.lineTo(x,z)
    c.closePath()
    c.strokeStyle='#b07755'
    c.lineWidth=8
    c.stroke()
    const dirt='#c38054'
    c.beginPath()
    c.moveTo(homeX-1,homeZ)
    c.lineTo(79,1785.7)
    c.arc(58.6,1799.7,29.1,-.49,2.07)
    c.lineTo(homeX-1,homeZ)
    c.fillStyle=dirt
    c.fill()
    c.fillStyle='#64a145'
    c.fillRect(47.3,1788.9,24.4,23.9)
    c.strokeStyle=dirt
    c.lineWidth=1.74
    c.beginPath()
    c.moveTo(homeX,homeZ)
    c.lineTo(58.6,1799.7)
    c.stroke()
    arc(homeX,homeZ,4.6,dirt)
    arc(58.6,1799.7,2.87,dirt)
    c.strokeStyle='#fffce5'
    c.fillStyle='#fffce5'
    c.lineWidth=.23
    c.beginPath()
    c.moveTo(143.3,1784)
    c.lineTo(homeX,homeZ)
    c.lineTo(44.3,1883.1)
    c.stroke()
    c.fillRect(58.3,1799.45,.72,.46)
    for (const [x,z] of [[45.7,1787.1],[45.3,1814.5],[72.9,1813.8],[73.1,1786.25]]) {
      c.fillRect(x-.48,z-.48,.96,.96)
    }
    c.save()
    c.translate(homeX,homeZ)
    c.rotate(-Math.PI/4)
    c.strokeRect(-2,-.75,1.18,1.85)
    c.strokeRect(.82,-.75,1.18,1.85)
    c.restore()
    for(const [x,z] of [[40,1811],[70,1781]]) c.strokeRect(x,z,2,2)
    arc(34.8,1797,1.9,dirt)
    arc(55.5,1776.8,1.9,dirt)
    c.restore()
    grain(c,23)
  }),.65)
  mat.alphaTest=.45
  return mat
}

function lamps(g:Model,x:number,z:number,y:number) {
  const tx=69-x,tz=1812-z,len=Math.hypot(tx,tz)
  const along=(u:number,h:number,d=0):P=>[x+(u*tz+d*tx)/len,h,z+(-u*tx+d*tz)/len]
  const pt=(u:number,d:number):XZ=>[along(u,0,d)[0],along(u,0,d)[2]]
  g.box(x,y*.5,z,.67,y,.67,rail)
  g.box(x,1.5,z,1.3,3,1.3,cream)
  for(const s of [-1,1])g.beam(along(0,y-5),along(s*4.9,y-1),.24,rail)
  for(let j=0;j<4;j++)g.beam(along(-5.4,y+j*.87),along(5.4,y+j*.87),.18,rail)
  for(let i=0;i<13;i++) {
    const u=i*.85-5.1
    g.beam(along(u,y-.96),along(u,y+2.79),.16,rail)
    if(i===12)continue
    for(let j=0;j<3;j++) {
      const h=y+j*.87
      g.wall(pt(u+.02,0),pt(u+.83,0),h,h+.8,0x3a454d)
      g.wall(pt(u+.08,.13),pt(u+.76,.13),h+.08,h+.73,white,g.m.lights)
    }
  }
}

export function huntington(g:Model,board:T.MeshLambertMaterial) {
  const {glass,metal,lights,brick,seating}=g.m
  g.quad([27,.18,1765],[155,.18,1765],[155,.18,1893],[27,.18,1893],white,grass())
  // Physical bases and the mound's shallow clay slope cast a slight relief
  // above the painted grass when the camera drops to the warning track.
  for (const [x,z] of [[45.7,1787.1],[45.3,1814.5],[72.9,1813.8],[73.1,1786.25]]) {
    g.box(x,.215,z,.55,.07,.55,white)
  }
  const mound=(n:number,r:number,h:number):P=>[
    58.6+r*Math.cos(n*Math.PI/12),h,1799.7+r*Math.sin(n*Math.PI/12)]
  for(let n=0;n<24;n++) {
    g.quad(mound(n,2.77,.18),mound(n+1,2.77,.18),mound(n+1,.65,.33),mound(n,.65,.33),0xc08059)
    if(n<11)g.quad(mound(n+.5,.65,.33),mound(n+1.5,.65,.33),mound(22.5-n,.65,.33),mound(23.5-n,.65,.33),0xbf7f58)
  }
  g.box(58.6,.345,1799.7,.72,.03,.22,white,g.m.solid,Math.PI/4)
  // A cutout grid avoids transparent object sorting across the two dugouts.
  const net=surface(canvas(128,128,c=>{
    c.fillStyle='#273132'
    for(let n=0;n<=128;n+=16) {
      c.fillRect(n,0,1,128)
      c.fillRect(0,n,128,1)
    }
  }))
  net.alphaTest=.49
  const shell:XZ[]=[[7,1893.3],[-9.3,1868],[-13.7,1852.4],[.7,1849.2],
    [-6.5,1770.5],[-4.3,1756.7],[3.3,1745.5],[12,1739],[22.5,1735.6],[29,1735.1],
    [106.4,1740.5],[143.1,1770.1],[152.7,1777.6],[164.6,1801.4],[162,1835]]
  for(let i=0;i<shell.length-1;i++) {
    const a=fence[i],b=fence[i+1],A=shell[i],B=shell[i+1]
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])
    const outerWidth=Math.hypot(B[0]-A[0],B[1]-A[1])
    const big = i>=3 && i<=9
    const wallHeight=big?13.6:5.6
    const innerHeight=big?1.26:2.1
    const t=(u:number,v:number,y:number):P=> [
      (a[0]*(1-u)+b[0]*u)*(1-v)+(A[0]*(1-u)+B[0]*u)*v,y,
      (a[1]*(1-u)+b[1]*u)*(1-v)+(A[1]*(1-u)+B[1]*u)*v
    ]
    const along=(v:number,y:number,w:number,col:number,mat=g.m.solid)=>
      g.beam(t(0,v,y),t(1,v,y),w,col,mat)
    const panel=(v:number,y:number,V:number,Y:number,col:number,mat=g.m.solid,repeat=1,rise=1)=>
      g.quad(t(0,v,y),t(1,v,y),t(1,V,Y),t(0,V,Y),col,mat,[0,0,repeat,rise])
    const rows=Math.max(1,Math.round(width/12))
    g.wall(a,b,.1,innerHeight,iron)
    along(0,innerHeight,.22,cream)
    const stepCount=big?18:10
    const rise=(big?8.1:5.6)-innerHeight
    for(let j=0;j<stepCount;j++) {
      const lo=j/stepCount,hi=(j+1)/stepCount
      const h=innerHeight+rise*lo
      const v1=j/16, v2=(j+1)/16
      const tread=(d:number,y:number,offset:number,col:number)=>{
        g.quad(t(0,d,h),t(1,d,h),t(1,.53*hi,y),t(0,.53*hi,y),col,seating,
          [0,v1+offset,rows,v2])
      }
      tread(.53*lo,h,0,0x6989a0)
      tread(.53*hi,h+rise/stepCount,.002,0x50718d)
    }
    if(i>=4&&i<=8) {
      const p=t(0,0,7.25),q=t(1,0,7.25)
      g.beam(t(0,0,1.24),p,.084,iron)
      g.wall(a,b,1.26,7.25,white,net,[0,6,width,0])
      g.beam(p,q,.046,iron)
      if(i===8)g.beam(t(1,0,1.24),q,.084,iron)
    }
    for(let n=0;n<=rows;n++) {
      const u=n/rows
      g.beam(t(u,0,innerHeight+.11),t(u,.53,big?8.22:5.72),.69,0xb1aa9c)
    }
    if(big) {
      panel(.53,8.1,.59,8.1,cream)
      panel(.59,8.1,.59,11.7,white,glass,outerWidth/11,.38)
      along(.59,8.4,.43,iron)
      along(.59,11.8,.49,cream)
      panel(.59,11.7,.74,14.3,0x364863,seating,rows,.45)
      panel(.74,14.3,1,14.3,0x8c8581)
      along(.75,15.37,.15,iron)
      for (let j=0;j<rows*2;j++) {
        g.beam(t(j/(rows*2),.75,14.3),t(j/(rows*2),.75,15.37),.09,iron)
      }
      panel(1,13.55,1,14.3,cream)
      panel(.46,18.7,.98,17.28,0x899795,metal,outerWidth/11,1.5)
      along(.46,18.61,.62,iron)
      along(.46,18.16,.17,0xf6ecdb,lights)
      along(.98,17.29,.46,iron)
      for(let n=0;n<Math.ceil(outerWidth/6);n++) {
        const u=n/Math.ceil(outerWidth/6)
        g.beam(t(u,.9,13.4),t(u,.9,17.53),.37,iron)
        g.beam(t(u,.9,14.5),t(u,.46,18.7),.22,rail)
        g.beam(t(u,.46,18.7),t(u,.98,17.29),.25,rail)
        g.beam(t(u,1,.05),t(u,1,13.65),.73,cream)
      }
      panel(1.004,4.4,1.004,8.9,white,glass,outerWidth/12,.45)
      along(1.006,9,.34,cream)
      if(i===3||i===9) {
        for(let n=0;n<9;n++) {
          const u=.04+n*.111
          g.quad(t(u,1.007,.15),t(u+.075,1.007,.15),t(u+.075,1.007,3.7),t(u,1.007,3.7),white,glass)
        }
        g.quad(t(.9,1.015,13.4),t(.1,1.015,13.4),t(.1,1.015,9.6),t(.9,1.015,9.6),white,board,sign(7))
        // The ticket line has a shallow pitched steel awning on brick piers.
        g.quad(t(.03,1,4.25),t(.97,1,4.25),t(.97,1.061,3.74),t(.03,1.061,3.74),0x607774,metal,[0,0,6,.25])
        g.beam(t(.03,1.061,3.73),t(.97,1.061,3.73),.31,iron)
        for(let n=0;n<9;n++) {
          const u=.04+n*.111,spot=t(u+.031,1.033,.15)
          g.beam(t(u,1.061,3.74),t(u,1,4.25),.13,iron)
          g.beam(t(u,1.04,3.84),t(u,1,2.8),.12,iron)
          g.beam(t(u+.011,1.039,3.72),t(u+.05,1.039,3.72),.13,white,lights)
          g.wash(spot[0],spot[1],spot[2],9,9,0xffc979)
        }
        // Cantilevered dugouts flanking home plate.
        g.quad(t(.31,.01,2.5),t(.63,.01,2.5),t(.63,-.093,2.5),t(.31,-.093,2.5),iron)
        g.beam(t(.31,-.093,2.48),t(.63,-.093,2.48),.34,cream)
        for(const u of [.31,.63])g.beam(t(u,-.093,.12),t(u,-.093,2.5),.18,iron)
        for(let n=0;n<11;n++) {
          const u=.325+.029*n
          const seat=t(u,-.031,.54)
          g.box(seat[0],.54,seat[2],.95,.4,.95,0x657b82)
          g.box(seat[0],.26,seat[2],.13,.52,.13,iron)
        }
        g.quad(t(.31,-.098,2.5),t(.63,-.098,2.5),t(.63,-.098,2.01),t(.31,-.098,2.01),white,board,sign(8))
        g.beam(t(.31,-.094,.9),t(.63,-.094,.9),.13,iron)
        for(let n=0;n<8;n++) {
          const u=.31+n*.32/7
          g.beam(t(u,-.094,.14),t(u,-.094,.91),.092,rail)
        }
      }
    } else {
      panel(.53,5.6,1,5.6,cream)
      along(.95,6.7,.17,iron)
      for(let j=0;j<rows*2;j++) {
        const u=j/(rows*2)
        g.beam(t(u,.95,5.6),t(u,.95,6.7),.11,iron)
      }
    }
    if(i>=4&&i<=8) {
      const p=t(.5,1.02,.12)
      g.quad(t(.09,1.02,.14),t(.91,1.02,.14),t(.91,1.02,3.8),t(.09,1.02,3.8),white,glass)
      for(const v of [.11,.5,.89])g.beam(t(v,1.022,.13),t(v,1.022,3.81),.16,iron)
      g.beam(t(.1,1.029,1.14),t(.9,1.029,1.14),.12,cream)
      g.beam(t(0,1.09,4.12),t(1,1.09,4.12),.44,iron)
      g.beam(t(.14,1.088,3.9),t(.86,1.088,3.9),.1,white,lights)
      g.quad(t(0,1,4.74),t(1,1,4.74),t(1,1.09,4.12),t(0,1.09,4.12),0x648a86,metal)
      g.wash(p[0],p[1],p[2],14,14,0xffc164)
    }
    g.wall(A,B,.08,wallHeight,white,brick)
    along(1,wallHeight,.39,cream)
    if(i===3||i===10) {
      const u=0
      const q=t(u,.53,8.1),r=t(u,.53,5.6)
      g.quad(t(u,0,1.26),q,r,t(u,0,2.1),clay)
      g.quad(r,q,t(u,1,14.3),t(u,1,5.6),clay)
      g.quad(q,t(u,.59,8.1),t(u,.74,14.3),t(u,1,14.3),iron)
    }
  }

  // Service sides of both low stands, exterior gate and bullpen seating.
  for(const [a,b] of [[fence[0],shell[0]],[fence[14],shell[14]]]) {
    g.wall(a,b,.1,5.62,white,brick)
    g.beam([a[0],5.65,a[1]],[b[0],5.65,b[1]],.29,cream)
  }
  for(let i=0;i<2;i++) {
    const x=15+i*14,z=1889-i*1.25
    g.box(x,3.2,z,10.4,6.4,6,white,brick,.12)
    g.box(x,6.57,z,11.4,.49,7.3,iron,g.m.solid,.12)
    g.wall([x-4,z+3.67],[x+4,z+2.73],.2,4.1,white,glass)
    g.wash(x,.14,z+3,12,10,0xffc170)
  }
  for(let i=0;i<5;i++)g.box(53+4*i,2.63,1886.4-i*.08,.45,5.25,.45,iron)
  g.box(61,5.23,1886.1,17.7,.5,6.3,iron)
  g.wall([52.5,1889.43],[69.5,1889.43],3.92,6.26,white,board,sign(7))
  g.box(150,3.35,1765,6.1,6.7,4.8,white,brick,-.2)
  g.box(150,6.87,1765,6.52,.34,5.27,iron,g.m.solid,-.2)
  // Outfield pads, wall panels, yellow foul poles and center field scoreboard.
  for(let i=14;i<fence.length;i++) {
    const a=fence[i],b=fence[(i+1)%fence.length]
    g.wall(a,b,.06,3.9,0x1c4246)
    g.beam([a[0],3.95,a[1]],[b[0],3.95,b[1]],.22,0xe8b938)
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/13)
    const along=(t:number):XZ=>[a[0]+(b[0]-a[0])*t-.08,a[1]+(b[1]-a[1])*t-.08]
    for(let j=0;j<n;j++)g.wall(along((j+.04)/n),along((j+.96)/n),.7,3.47,white,board,sign(j%2?7:8))
  }
  for(const [x,z] of [fence[0],fence[12]]) {
    g.box(x,10.75,z,.29,21.5,.29,0xffc61d)
    for(let i=0;i<11;i++)g.box(x+.3,10.2+i,z,.88,.085,.14,0xffd12b)
  }
  for(const [x,z,n] of [[47,1882.5,10],[138,1865,11],[145.8,1790.7,12]]) {
    g.wall([x+1.5,z-1.5],[x-1.5,z+1.5],3.8,5.36,white,board,sign(n))
  }
  g.box(153,12.5,1856,30.5,12.7,1.3,iron,g.m.solid,Math.PI/4)
  for (const d of [-8,8])g.box(153+d,4,1856-d,.86,8,.86,rail)
  g.wall([162.6,1844.9],[141.9,1865.6],7,14,white,board,sign(9))
  g.wall([162.6,1844.9],[141.9,1865.6],14.4,18.45,white,board,sign(8))
  g.wall([143.3,1867.2],[164.2,1846.3],9.2,15.25,white,board,sign(7))
  // Left-field brick club with roof terrace, balconies and steel cap.
  g.box(183.6,9.1,1807.75,11.7,18.2,62.6,white,brick,-.052)
  for (const dir of [-1,1]) {
    for(let j=0;j<9;j++) {
      const z=1779.8+j*6.9,x=183.6-(z-1807.75)*.052+dir*5.98
      for(const y of [.25,6.6,12.55])g.wall([x+.12,z-2.3],[x-.12,z+2.3],y,y+4.03,white,glass)
    }
  }
  g.box(183.6,18.4,1807.75,13.8,.83,63.8,iron,g.m.solid,-.052)
  g.box(184.2,19.1,1794.75,9.6,1.38,29,0x8e9398,metal,-.052)
  g.wall([178.08,1780],[175.39,1832],14.1,17.78,white,board,sign(8))
  g.wall([190,1828],[191.8,1784],14.1,17.78,white,board,sign(7))
  for(let j=0;j<7;j++) {
    const x=176.8-j*.49,z=1780+j*9.36
    g.box(x-3.1,6.2,z,.49,12.4,.49,iron)
    g.box(x,6.22,z,7,.46,9.45,rail,g.m.solid,-.052)
    g.box(x,12.23,z,7,.46,9.45,iron,g.m.solid,-.052)
  }
  g.wall([176.3,1839.08],[187.31,1839.53],2,15,white,glass,[0,1.25,.9,0])
  g.wall([176,1839.3],[187.45,1839.8],14.9,17.85,white,board,sign(7))
  for(const x of [177,181.75,186.5])g.box(x,7.93,1839.65,.6,15.86,.65,cream)
  g.box(181.7,5.03,1840.42,13.83,.54,3.38,iron)
  for(let i=0;i<4;i++) {
    g.box(182+i*.3,19.4,1813+i*6,4.27,1.4,4.9,0x929793)
    g.box(182+i*.3,20.15,1813+i*6,3.5,.13,3.7,iron)
    for(let j=0;j<6;j++)g.box(182+i*.3,20.28,1811.5+i*6+j*.58,3.54,.08,.11,0xc6c7c3)
  }
  for(const [x,z,h] of [[19,1879,27],[8,1823,30],[2,1763,30],[70,1749,30],[129,1768,28],[160,1826,28]])lamps(g,x,z,h)
  for(let i=0;i<9;i++) {
    const x=78.9+i*5.7,z=1886.8-i*.88
    g.box(x,6.6,z,.12,13.2,.12,cream)
    g.quad([x,13.21,z],[x+2.8,13.11,z+.82],[x+2.8,11.58,z+.82],[x,11.6,z],i%3===0?0xad3230:i%3===1?0x205782:white)
  }
  return g.finish('Huntington Park')
}
