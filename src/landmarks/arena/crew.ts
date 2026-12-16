import type * as T from 'three'
import { canvas, dice, grain, Model, sign, surface, type P, type XZ } from './model'

const black=0x1e222b, steel=0x4a5159, white=0xffffff, yellow=0xffcd11

function turf() {
  return surface(canvas(1024,1536,c=>{
    c.save()
    c.scale(12.8,12.8)
    c.translate(40,60)
    c.fillStyle='#387d3a'
    c.fillRect(-40,-60,80,120)
    for(let i=0;i<20;i++) {
      c.fillStyle = i%2 ? '#5fa342' : '#55953c'
      c.fillRect(-36.8,(i-10)*5.5,73.6,5.52)
    }
    for(let i=-6;i<6;i++) {
      c.fillStyle=i%2?'#ffe7740c':'#0529320c'
      c.fillRect(i*6,-55,6,110)
    }
    // Ambient shade from the grandstands fades towards midfield.
    for(const dir of [-1,1]) {
      const side=c.createLinearGradient(20*dir,0,40*dir,0)
      side.addColorStop(0,'#0b151f00')
      side.addColorStop(1,'#0b151f67')
      c.fillStyle=side
      c.fillRect(-40,-60,80,120)
      const end=c.createLinearGradient(0,44*dir,0,60*dir)
      end.addColorStop(0,'#0b151f00')
      end.addColorStop(1,'#0b151f73')
      c.fillStyle=end
      c.fillRect(-40,-60,80,120)
    }
    c.strokeStyle='#f9f8e9'
    c.fillStyle='#fff'
    c.lineWidth=.19
    c.strokeRect(-34,-52.5,68,105)
    c.beginPath()
    c.moveTo(-34,0)
    c.lineTo(34,0)
    c.stroke()
    function circle(x:number,z:number,r:number,start=0,end=2*Math.PI) {
      c.beginPath()
      c.arc(x,z,r,start,end)
      if(r<.4)c.fill()
      else c.stroke()
    }
    circle(0,0,9.15)
    circle(0,0,.23)
    for(let i=0;i<2;i++) {
      c.strokeRect(-20.16,36,40.32,16.5)
      c.strokeRect(-9.16,47,18.32,5.5)
      circle(0,41.5,.2)
      circle(0,41.5,9.15,Math.PI+Math.asin(5.5/9.15),2*Math.PI-Math.asin(5.5/9.15))
      circle(34,52.5,1,Math.PI,Math.PI*1.5)
      circle(-34,52.5,1,Math.PI*1.5,Math.PI*2)
      c.rotate(Math.PI)
    }
    c.restore()
    grain(c,19)
  }),.63)
}

// Paint lettering as individual yellow seat backs, using the same row spacing
// for both tiers. The top and bottom halves are separate sides of the ground.
function crewSeats() {
  return surface(canvas(1536,768,c=>{
    const r=dice()
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#ffc500'
    c.font='900 326px Arial'
    c.fillText('CREW',768,220,1250)
    c.font='900 316px Arial'
    c.fillText('96',768,590,640)
    const letters=c.getImageData(0,0,1536,768).data
    c.fillStyle='#171a20'
    c.fillRect(0,0,1536,768)
    for (let y=0;y<768;y+=12) {
      c.fillStyle='#4b5055'
      c.fillRect(0,y+9,1536,3)
      for(let x=0;x<1536;x+=8) {
        const gilded = letters[(1536*y+x)*4+3]>90 || (y>=384 && (x<470 || x>1060) && (x+y*.77)%151<30)
        const visitor = r()
        c.fillStyle = gilded?'#ffcd16':visitor<.11?'#ac8e2f':visitor<.15?'#796e65':visitor<.6?'#25282e':'#393b41'
        c.fillRect(x+1,y+1,7,7)
        c.fillStyle='#fff2'
        c.fillRect(x+1,y+1,6,2)
      }
      for(let x=0;x<1536;x+=192) {
        c.fillStyle='#878786'
        c.fillRect(x,y,17,9)
        c.fillStyle='#b0b0ac'
        c.fillRect(x,y+4,17,2)
      }
    }
  }),.16)
}

export function crew(g:Model,board:T.MeshLambertMaterial) {
  const {lights,gold,glass,metal}=g.m
  const seating=crewSeats()
  g.quad([-40,.14,-60],[40,.14,-60],[40,.14,60],[-40,.14,60],white,turf())
  for(const dir of [-1,1]) {
    for(const s of [-1,1]) {
      g.box(3.66*s,1.38,52.5*dir,.14,2.48,.14,white)
      g.beam([3.66*s,2.6,52.5*dir],[3.66*s,.16,55*dir],.06,white)
      for(let j=0;j<3;j++)g.beam([3.66*s,2.6,52.5*dir],[3.66*s,.16,(52.7+j)*dir],.028,white)
      g.box(34*s,1,52.5*dir,.07,1.7,.07,white)
      g.box(34*s+.18,1.7,52.5*dir,.4,.28,.05,yellow)
    }
    g.box(0,2.6,52.5*dir,7.45,.15,.15,white)
    for(let i=0;i<=24;i++)g.beam([-3.66+i*.305,2.6,52.5*dir],[-3.66+i*.305,.15,55*dir],.028,white)
    for(let i=0;i<9;i++)g.box(0,2.6-i*.3,(52.5+i*.308)*dir,7.35,.025,.025,white)
  }

  // Team benches face the touchline beneath compact rain shelters.
  for(const end of [-1,1]) {
    const z=end*10
    g.box(-37.68,2.33,z,2.4,.17,11,black)
    g.box(-37.67,2.31,z,2.42,.14,10.86,yellow,gold)
    g.box(-38.78,1.23,z,.11,2.18,10.83,black)
    for (let i=-7;i<=7;i++) {
      g.box(-37.79,.58,z+i*.677,.61,.21,.59,steel)
      g.box(-38,.99,z+i*.677,.22,.68,.59,i%2?yellow:black)
      g.box(-37.79,.32,z+i*.677,.19,.36,.18,steel)
    }
    for(const v of [-5.3,5.3])g.box(-36.6,1.23,z+v,.119,2.2,.119,steel)
  }

  // Each of the four grandstands is parameterized along the touchline or
  // goal line. Positions grow outwards from the grass to the exposed frame.
  for(let k=0;k<4;k++) {
    const eastWest=k%2===1
    const s=k<2?1:-1
    const map=(x:number,y:number,z:number):P=>eastWest ? [s*z,y,-s*x] : [s*x,y,s*z]
    const floor=(x:number,z:number):XZ=>{
      const p=map(x,0,z)
      return [p[0],p[2]]
    }
    const across=(a:number,b:number,lo:number,hi:number,d:number,col:number,mat=g.m.solid) =>
      g.wall(floor(a,d),floor(b,d),lo,hi,col,mat)
    const run=(a:number,b:number,y:number,d:number,size:number,col:number,mat=g.m.solid)=>
      g.beam(map(a,y,d),map(b,y,d),size,col,mat)
    const z=eastWest?39:59
    const w=eastWest?59:39
    const end=w+38
    const back=z+38
    across(-w,w,.08,1.5,z,black)
    for(let j=0;j<8;j++) {
      const l=-w+j*w/4,r=l+w/4
      const n=j%3===1?6:5
      g.wall(floor(r-.1,z-.08),floor(l+.1,z-.08),.25,1.28,white,board,sign(n))
    }
    function bowl(a:number,b:number,h1:number,h2:number,v1:number,v2:number) {
      // A row's tread and riser are distinct. Breaking it into short runs also
      // prevents the corner bays from shearing the seat lettering.
      const rows=16,bays=24
      for(let j=0;j<rows;j++) {
        const lo=a+(b-a)*j/rows,hi=a+(b-a)*(j+1)/rows
        const y=h1+(h2-h1)*j/rows,Y=h1+(h2-h1)*(j+1)/rows
        const v=v1+(v2-v1)*j/rows,V=v1+(v2-v1)*(j+1)/rows
        const seat=(i:number,d:number,H:number)=>map((w+d)*(2*i/bays-1),H,z+d)
        for(let i=0;i<bays;i++){
          const u=1-i/bays,U=1-(i+1)/bays
          g.quad(seat(i,hi,Y),seat(i+1,hi,Y),seat(i+1,hi,y),seat(i,hi,y),
            white,seating,[u,V,U,v+.002])
          g.quad(seat(i,hi,y),seat(i+1,hi,y),seat(i+1,lo,y),seat(i,lo,y),
            0xbfc4c3,seating,[u,V,U,v])
        }
      }
    }
    const uv=eastWest?1:.5
    bowl(0,16.3,1.48,10.4,uv-.5,uv-.25)
    bowl(16.3,28,13,21.8,uv-.25,uv)
    across(-w-16.3,w+16.3,10.35,13,z+16.3,white,glass)
    run(-w-16.6,w+16.6,12.94,z+16.25,.36,black)
    run(-w-16.6,w+16.6,10.45,z+16.25,.21,yellow,gold)
    across(-w-28,w+28,20.6,24,z+28,black)
    for(let j=-4;j<=4;j++) {
      const u=j/4
      for(const [a,b,lo,hi] of [[.2,16.4,1.6,10.49],[16.4,28,13.1,21.96]]) {
        g.beam(map((w+a)*u,lo,z+a),map((w+b)*u,hi,z+b),.78,0x777976)
      }
      g.wall(floor((w+12)*u-1.4,z+12),floor((w+12)*u+1.4,z+12),6.4,9.18,black)
    }

    // Folded, near-black roof panels and the deep sawtooth truss underneath.
    const roofFront=24.7
    const plates=eastWest?24:18
    const top=(u:number)=>31.4-6.25*Math.abs(u)**1.6
    const edge=(u:number)=>map((w+.7)*u,roofFront,z+.7)
    const rear=(u:number)=>map((end+.4)*u,top(u),back+.4)
    for(let j=0;j<plates;j++) {
      const a=2*j/plates-1,b=2*(j+1)/plates-1
      g.quad(rear(a),rear(b),edge(b),edge(a),j%2?0x42474e:0x454b51,metal,[0,3.1,1,0])
      g.beam(rear(a),edge(a),.26,0x666b70)
      g.beam(rear(a),rear(b),.7,black)
      g.beam(edge(a),edge(b),.78,0x31353e)
      const heel=(v:number)=>map(end*v,22.4,back-.2)
      g.quad(rear(a),rear(b),heel(b),heel(a),0x30343a,metal)
      g.beam(heel(a),edge(a),.54,steel)
      const tooth=(v:number,y:number)=>map((w+.7)*v,y,z+.7)
      g.beam(tooth(a,22),tooth(b,22),.3,steel)
      g.beam(tooth(a,22),edge((a+b)/2),.19,steel)
      g.beam(edge((a+b)/2),tooth(b,22),.19,steel)
      const x=(w+.7)*(a+b)/2
      run(x-1.64,x+1.64,23.87,z+.2,.52,white,lights)
    }

    // Open concourses, sloping exoskeleton, glazed suites and corrugated fins.
    across(-end,end,.1,7,back-3,black)
    across(-end,end,7,13,back-3,white,glass)
    across(-end,end,13,22.55,back-3,0x43484e,metal)
    run(-end,end,6.95,back-2.7,.86,black)
    run(-end,end,13,back-2.7,.8,steel)
    run(-end,end,20.5,back-2.69,.34,yellow,gold)
    for(let j=0;j<plates;j++) {
      const a=end*(j*2/plates-1),b=a+2*end/plates
      g.beam(map(a,.06,back-1),map(a,23.7,back-.6),.62,black)
      g.beam(map(a,7.1,back-.8),map(b,22.8,back-.9),.51,steel)
      g.beam(map(a,7.1,back-.8),map((a+b)/2,.1,back-1),.48,steel)
      across(a+1,b-1,.1,4,back-2.88,white,glass)
      for(let i=1;i<5;i++) {
        const v=a+i*(b-a)/5
        g.beam(map(v,13,back-2),map(v,20.3,back-2),.24,0x222830)
      }
    }
    if(!eastWest) {
      g.wall(floor(12,z+16.6),floor(-12,z+16.6),14,21.8,white,board,sign(13))
      run(-12.2,12.2,22,z+16.6,.42,black)
      for(const j of [-1,1]) {
        g.wall(floor(20*j+3.5,z+16.7),floor(20*j-3.5,z+16.7),16,19.8,white,board,sign(14))
      }
      for (const x of [-10,10])g.beam(map(x,16,z+16.9),map(x,26.7,z+16.9),.69,black)
    }
    if(k===1 || k===3) {
      // Lettering follows the canopy, with its baseline toward the pitch.
      const roofSign=(x:number,d1:number,d2:number,n:number) => {
        const point=(u:number,d:number):P => {
          const frac=(d-.7)/37.7
          return map(u,roofFront+(top(u/(w+d))-roofFront)*frac+.42,z+d)
        }
        const [u,v,U,V]=sign(n)
        for (let i=0;i<20;i++) {
          const a=x*(1-i/10),b=x*(1-(i+1)/10)
          g.quad(point(a,d2),point(b,d2),point(b,d1),point(a,d1),white,board,
            [u+(U-u)*i/20,v,u+(U-u)*(i+1)/20,V])
        }
      }
      if(k===3) {
        roofSign(37,16.7,25.4,3)
        roofSign(13,11,16.9,4)
      } else roofSign(31,15,24,5)
    }
  }

  // Black and yellow eastern gate and the glazed southeast hospitality block.
  g.box(81.6,6.5,56.6,14,13,43.1,white,glass)
  g.box(81.9,13.4,56.6,15.3,1.1,44,black)
  g.wall([89,75],[89,37],8.9,12.54,white,board,sign(5))
  for(let i=0;i<7;i++)g.box(88.72,6.3,37.2+i*6.3,.6,12.6,.54,steel)
  g.box(97.5,6.32,20.1,42,1,17.8,black)
  for(const x of [79,91,103,115]) for(const z of [13,27]) {
    g.beam([x-2,0,z],[x+2,6.23,z],.5,steel)
    g.beam([x+2,0,z],[x-2,6.23,z],.5,steel)
  }
  g.wall([118.65,29],[118.65,11],5.2,7.8,white,board,sign(6))
  g.wall([-32,97.2],[32,97.2],12.5,19.8,white,board,sign(5))
  g.box(57,7.2,97.8,35,14.4,8.5,white,glass)
  g.box(57,14.7,98,35.6,.8,9.4,steel)
  g.box(85,5.5,102.1,30,1.1,10,black,g.m.solid,-.3)
  for(const x of [78,91])g.box(x,2.6,102+(x-85)*.3,1,5.2,1,steel)
  for(let j=0;j<12;j++)g.box(-23+j*4,3.6,100,1.1,7.2,1.1,black)
  g.box(0,7.5,100,48,1.2,6,steel)
  g.wall([-22,103.03],[22,103.03],6.4,8.65,white,board,sign(3))
  // Small scale service doors, roof plant and gate lighting on the east apron.
  for(const z of [41,47,54,61,68,74]) {
    g.box(89.1,1.94,z,.31,3.88,4.6,black)
    g.wall([89.28,z+2.1],[89.28,z-2.1],.09,3.66,white,glass,[0,.5,.25,0])
    g.box(89.43,1.13,z,.11,.09,4.4,0x948e7a)
    g.box(89.35,4.07,z,.55,.11,3.7,white,lights)
    g.wash(91,.12,z,12,10,0xffc071)
  }
  for(const z of [42,51,60,69]) {
    g.box(82,14.42,z,3.8,1.1,6.9,steel)
    for (const x of [81.1,82.94])for(const d of [-2,0,2]) {
      g.box(x,15.04,z+d,1.48,.23,1.48,black)
    }
  }
  for(const x of [80,89,98,107,116]) {
    g.box(x,5.68,19.9,.37,.32,15.2,yellow,gold)
    g.wash(x,.12,20,19,22,0xffb742)
    g.box(x,6.88,20,.32,.24,17.3,steel)
  }
  for(const x of [-21,-15,-9,-3,3,9,15,21]) {
    g.box(x,6.75,101,3.4,.21,.37,yellow,gold)
    g.wash(x,.12,101,12,13,0xffb93e)
  }
  return g.finish('ScottsMiracle-Gro Field',-421.1,1843.3,.139)
}
