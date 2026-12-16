import { print, type Palette, windowBay } from './glass'
import type { Front, Patch } from './mesh'

// The shop's picture windows and north return at E 18th, based on the
// operator's street photograph and the view looking north from High.
// https://buckeyedonuts.com/ • https://onthegrid.city/columbus/columbus/buckeye-donuts
const sand=0xd5c6ae, ivory=0xe9ddc5, steel=0xa69a86, bronze=0x383239

function blade(f:Front,p:Palette){
  const x=-.49
  const neon=p.art(496,152,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#ad3039')
    g.addColorStop(.44,'#97212e')
    g.addColorStop(1,'#591821')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    c.strokeStyle='#e67a70'
    c.lineWidth=2
    c.strokeRect(5,5,w-10,h-10)
    for(let i=0;i<6;i++){
      const u=48+i*80
      c.fillStyle='#80242b'
      c.fillRect(u-39,10,76,132)
      c.fillStyle='#c68573'
      for(const v of [14,135])c.fillRect(u-34,v,4,4)
      c.shadowBlur=14
      c.shadowColor='#ff291d'
      print(c,'DONUTS'[i],u,76,58,99,'#ff9583','bold 100px Arial','#db493f')
      c.shadowBlur=0
      print(c,'DONUTS'[i],u,76,49,86,'#ff9a87','bold 100px Arial')
    }
  })
  const coffee=p.art(222,60,(c,w,h)=>{
    c.fillStyle='#fff7da'
    c.fillRect(0,0,w,h)
    print(c,'C O F F E E',w/2,h/2,187,34,'#191a36')
  })
  // Small hand-painted baker and pastry on the upper light box.
  const painting=p.art(224,228,(c,w,h)=>{
    c.fillStyle='#fff5d3'
    c.fillRect(0,0,w,h)
    const circle=(x:number,y:number,r:number,ink:string)=>{
      c.beginPath()
      c.arc(x,y,r,0,Math.PI*2)
      c.fillStyle=ink
      c.fill()
    }
    function line(x:number,y:number,u:number,v:number,r:number,ink:string){
      c.strokeStyle=ink
      c.lineWidth=r
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(u,v)
      c.stroke()
    }
    circle(153,114,60,'#9e4b28')
    circle(161,109,56,'#562b25')
    circle(160,109,17,'#ab562c')
    circle(157,109,13,'#ffefc6')
    for(let i=0;i<15;i++){
      const a=41*Math.cos(i*2),b=41*Math.sin(i*2)
      line(159+a,110+b,155+a,107+b,2,i%3?'#c2985f':'#ffdeb0')
    }
    c.lineCap='round'
    for(const s of [-1,1]){
      line(57,148,57+s*26,178,14,'#35618a')
      line(57+s*26,180,63+s*30,181,11,'#2e2326')
    }
    line(54,143,66,113,24,'#bc2631')
    line(62,133,88,116,10,'#e79d68')
    line(58,135,93,126,9,'#bf2c28')
    circle(95,125,6,'#ffc88c')
    circle(64,95,20,'#572d20')
    circle(69,95,17,'#f1b37e')
    circle(78,91,3,'#361c1d')
    line(73,102,85,100,5,'#482423')
    for(const r of [14,12])for(let i=0;i<3;i++)circle(48+14*i,64-i*2,r,r===14?'#714d3d':'#fffef2')
    line(49,84,79,77,9,'#fffdf6')
  })
  f.box(x-.14,x+.14,4.49,4.84,2.44,ivory,.55)
  f.blade(x,4.51,4.82,.58,2.41,.15,coffee,.94)
  f.box(x-.21,x+.21,4.84,5.93,3.26,0x9d2631,.06,.3)
  f.blade(x,4.875,5.90,.10,3.22,.22,neon,1.95)
  for(const s of [-1,1])for(const y of [4.96,5.49]){
    const u=x+s*.135
    f.face(u-.027,u+.027,y,y+.33,3.267,0xffdbbc,1.9)
  }
  f.box(x-.146,x+.146,5.93,7.6,2.36,steel,.81)
  f.blade(x,5.96,7.56,.84,2.33,.156,painting,.76)
  for(const s of [-1,1]){
    const u=x+s*1.48,v=x+s*.2
    f.quad([u,6.46,.14],[v,5.86,3.1],[v,5.89,3.1],[u,6.49,.14],steel)
  }
}

function menuBoards(f:Front,p:Palette){
  const posters=['MERCH','PORTAL','ALL DAY','ORDER'].map((title,i)=>p.art(100,152,(c,w,h)=>{
    c.fillStyle=['#263445','#a32a21','#a21426','#d42a34'][i]
    c.fillRect(0,0,w,h)
    c.strokeStyle='#e5c795'
    c.lineWidth=2
    c.strokeRect(3,3,w-6,h-6)
    print(c,title,50,23,81,18,'#fff5df')
    print(c,['AVAILABLE','TO DONUTS','BREAKFAST','ONLINE'][i],50,43,76,12,'#ffe6b5')
    for(let j=0;j<3;j++){
      const x=25+j*23,y=j===1?74:99
      c.beginPath()
      c.arc(x,y,16,0,Math.PI*2)
      c.strokeStyle='#d19154'
      c.lineWidth=15
      c.stroke()
      c.lineWidth=10
      c.strokeStyle=['#552923','#f2cb87','#e69f95'][j]
      c.stroke()
    }
    print(c,'Buckeye Donuts',50,137,75,10,'#ffefcc')
  }))
  for(const [i,x,b] of [[0,-3.24,1.54],[1,.20,1.68],[2,1.91,1.02],[3,3.74,1.64]]){
    f.face(x-.245,x+.245,b,b+.73,.238,posters[i],.48)
  }
  const open=p.art(208,164,c=>{
    c.lineWidth=3
    c.strokeStyle='#78bbff'
    c.shadowColor='#458eff'
    c.shadowBlur=7
    c.beginPath()
    c.ellipse(114,94,78,64,0,0,2*Math.PI)
    c.stroke()
    c.shadowColor='#ff2b25'
    print(c,'Open',85,49,153,68,'#ffac84','italic 100px Georgia','#ff2020')
    c.shadowColor='#fff1bb'
    c.shadowBlur=2
    print(c,'24 hrs',125,106,112,38,'#fff7bd','100px Arial')
  })
  f.face(1.50,2.36,1.82,2.5,.238,open,2.4)
  // Small sandwich boards sit flush against the entrance piers.
  for(const x of [-2.51,-.53]){
    f.box(x-.31,x+.31,.035,.97,.295,bronze,.227)
    f.quad([x-.286,.08,.364],[x+.286,.08,.364],[x+.286,.96,.31],[x-.286,.96,.31],posters[x< -1?2:1],.32)
  }
}

function corner(f:Front,p:Palette,left:number,tile:Patch){
  // The shop wraps around the corner, with matching red mosaic skirting,
  // three high transoms and shaded gooseneck lights facing E 18th.
  const x=left-.083
  const wall=(a:number,b:number,y:number,t:number,u:number,paint:Patch|number,glow=0)=>
    f.quad([u,y,a],[u,y,b],[u,t,b],[u,t,a],paint,glow)
  wall(-8.97,-.33,0,4.42,x,sand)
  for(let i=0;i<3;i++){
    const a=-8.98+i*3
    wall(a,a+3,4.37,8.2,x,p.brick)
  }
  f.box(x-.17,x+.1,4.12,4.24,.21,steel,-8.91)
  f.box(x,x+.17,.016,4.46,.257,sand,-.36)
  for(let y=.45;y<4.09;y+=.397)wall(-.36,.257,y,y+.02,x-.003,0x87796c)
  f.box(x-.052,x+.15,4.36,5.92,.26,sand,-.29)
  const shield=p.art(252,112,(c,w,h)=>{
    c.beginPath()
    c.moveTo(0,h)
    c.lineTo(0,39)
    c.quadraticCurveTo(w/2,-31,w,39)
    c.lineTo(w,h)
    c.closePath()
    c.clip()
    const g=c.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#b6b1a0')
    g.addColorStop(.74,'#90705e')
    g.addColorStop(1,'#584842')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    c.lineWidth=11
    c.strokeStyle='#dfd4bd'
    c.stroke()
    c.fillStyle='#dfd4bd'
    for(const x of [84,168])c.fillRect(x,0,4,h)
  })
  f.face(left+.13,-.57,4.46,5.94,.23,shield,-.26)
  for(let i=0;i<2;i++)wall(-6.67+i*3.24,-3.44+i*3.24,4.41,5.95,x-.026,shield,-.24)
  for(const z of [-7.70,-4.66,-1.48]){
    wall(z-.49,z+.49,5.94,7.56,x-.03,ivory)
    wall(z-.42,z+.42,6.01,7.48,x-.06,p.pane,-.3)
    wall(z-.42,z+.42,6.77,6.83,x-.07,sand)
  }
  wall(-1.86,-.90,1.85,2.28,x-.081,p.open,1.7)
  for(let i=0;i<3;i++){
    const a=-5.58+i*1.68,b=a+1.66
    wall(a,b,.015,.62,x-.025,tile)
    wall(a,b,.65,3.24,x-.03,bronze)
    wall(a+.04,b-.04,.73,2.58,x-.05,{...p.bakery,x:p.bakery.x+165*i+16,w:191},-.78)
    for(let j=0;j<=3;j++){
      const z=a+j*.55
      f.box(x-.11,x,2.56,3.27,z+.025,ivory,z-.018)
    }
    f.box(x-.14,x,.61,.73,b,ivory,a)
    f.box(x-.095,x,2.55,2.63,b,ivory,a)
    f.box(x-.097,x,.65,3.27,b+.023,ivory,b-.027)
    const z=(a+b)/2
    f.box(x-.55,x,3.64,3.69,z+.026,ivory,z-.026)
    f.box(x-.54,x-.48,3.40,3.66,z+.026,ivory,z-.026)
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4,b=a+Math.PI/4
      const u=x-.515
      f.quad([u+.24*Math.cos(a),3.32,z+.24*Math.sin(a)],[u+.24*Math.cos(b),3.32,z+.24*Math.sin(b)],
        [u+.062*Math.cos(b),3.46,z+.062*Math.sin(b)],[u+.062*Math.cos(a),3.46,z+.062*Math.sin(a)],ivory,.25)
    }
    f.box(x-.581,x-.45,3.25,3.36,z+.062,0xffdf94,z-.062,2.05)
  }
}

export function donuts(f:Front,p:Palette,width:number){
  const l=-width/2-.04,r=width/2+.04
  const tile=p.mosaic
  f.box(l,r,0,4.48,.045,sand)
  f.tile(l,-.57,4.42,8.2,.041,p.brick,3.04,2.81)
  f.box(-.58,r,4.37,8.2,.053,ivory)
  for(const y of [4.17,4.36,6.69,7.37,7.86,8.1])f.box(y<6?l:-.58,r,y,y+.107,.215,ivory)
  const tablet=p.art(160,58,(c,w,h)=>{
    c.fillStyle='#efe0c2'
    c.fillRect(0,0,w,h)
    print(c,'1 9 9 8',w/2,h/2,93,23,'#918273','100px Georgia')
  })
  f.box(2.88,4.79,7.37,8.27,.241,ivory)
  f.face(2.91,4.76,7.48,8.15,.249,tablet,.16)
  f.quad([3.08,8.25,.24],[4.59,8.25,.24],[3.84,8.65,.24],[3.83,8.65,.24],ivory)
  for(const x of [1.27,3.44]){
    windowBay(f,x-.51,x+.51,4.82,6.47,p.pane,1,sand,-.31)
    f.box(x-.5,x+.5,5.64,5.70,.16,ivory)
  }
  for(const [a,b] of [[l,-3.66],[-2.77,-2.075],[-.925,-.218],[4.13,r]]){
    f.box(a,b,.001,4.132,.256,sand)
    for(let y=.45;y<4.09;y+=.397)f.face(a,b,y,y+.02,.26,0x87796c)
  }
  const label=p.art(560,128,(c,w,h)=>{
    c.fillStyle='#f8e8ca'
    c.fillRect(0,0,w,h)
    c.shadowColor='#672125'
    c.shadowOffsetX=2
    c.shadowOffsetY=4
    c.shadowBlur=2
    print(c,'Buckeye Donuts',w/2,h/2,388,51,'#e62332','900 100px Arial','#9c232a')
  })
  f.face(-.21,4.135,3.21,4.10,.123,label,.43)
  for(const [a,b,n] of [[-3.68,-2.74,2],[-.22,1.25,3],[1.33,2.53,2],[2.61,4.16,3]]){
    f.face(a,b,.015,.62,.194,{...tile,w:tile.w*n/3})
    f.box(a,b,.62,.76,.294,ivory)
    windowBay(f,a,b,.77,2.66,p.bakery,1,steel,-.84)
    f.face(a,b,2.65,3.24,.106,0x17212b,-.18)
    for(let j=0;j<=n;j++){
      const x=a+(b-a)*j/n
      f.box(x-.023,x+.023,2.61,3.22,.168,ivory)
    }
    f.box(a,b,2.57,2.64,.184,ivory)
    f.face(a+.07,b-.07,.97,1.067,.176,0xadc0b5,.3)
  }
  // One recessed glazed door, 1.5 m left of the centre of this tenancy.
  f.face(-2.075,-.925,.02,2.62,.079,bronze)
  f.face(-1.98,-1.02,.23,2.24,.093,p.pane,-.4)
  f.box(-2.04,-.96,1,1.062,.128,0x938c7a)
  f.box(-1.13,-1.088,.86,1.33,.184,steel,.12,.27)
  f.face(-2.03,-.97,.045,.20,.137,0x766f63)
  const etched=p.art(176,76,(c,w)=>{
    print(c,'Buckeye Donuts',w/2,24,151,22,'#ffebcc')
    print(c,'1998',w/2,55,43,14,'#f4cf8c')
  })
  f.face(-1.88,-1.12,1.47,1.79,.118,etched,.72)
  f.box(-2.11,-.89,2.48,3.13,.303,sand)
  f.box(-1.63,-1.37,2.46,2.48,.23,0xffe1a9,.1,1.67)
  for(const x of [-3.22,-1.49]){
    f.quad([x-.61,2.78,1.15],[x+.61,2.78,1.15],[x+.61,3.95,.27],[x-.61,3.95,.27],0xc22d43,.17)
    f.box(x-.61,x+.61,2.72,2.78,1.16,0x932333,1.09,.3)
    for(const u of [x-.60,x+.60])f.box(u-.018,u+.018,2.74,2.78,1.12,steel,.15)
  }
  blade(f,p)
  menuBoards(f,p)
  corner(f,p,l,tile)
}
