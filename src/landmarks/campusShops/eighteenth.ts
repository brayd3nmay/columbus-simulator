import { door, type Palette, print, windowBay } from './glass'
import type { Front, Patch } from './mesh'

const dark=0x242124,trim=0x493936,ivory=0xfcf5e3,red=0xd31727

// The tea shop and former restaurant share a brick parapet and three
// recessed entries. https://www.universitydistrict.org/good-ud/millionsofmilktea
export function milkTea(f:Front,p:Palette){
  const l=-6.72,r=5.08,m=-.82
  f.tile(l,r,0,8.19,.036,p.tan,3.16,2.86)
  for(const y of [3.97,4.23,4.61,6.85,7.53,7.97]){
    f.box(l,r,y,y+.098,.162,y<4.5?0xb19775:0x9e765c)
  }
  for(const s of [-1,1]){
    const x=m+s*3.28
    windowBay(f,x-1.37,x+1.37,4.76,6.57,p.pane,3,ivory,-.26)
    f.box(x-1.37,x+1.37,5.57,5.65,.169,ivory)
    for(const u of [x-1.69,x+1.69])f.box(u-.093,u+.093,5.4,6.01,.157,0xe4cfad)
    f.box(x-1.14,x+1.14,8.04,8.29,.176,0x9c7359)
    const tip=m+s*1.78
    f.quad([m,8.10,.145],[tip,8.10,.145],[tip,8.29,.145],[m,8.71,.145],0x996d52)
    f.quad([m,8.68,.17],[tip,8.26,.17],[tip,8.34,.17],[m,8.76,.17],0x5c5049)
  }
  windowBay(f,m-.4,m+.4,5.50,6.57,p.pane,1,ivory,-.25)
  f.box(m-.4,m+.4,5.97,6.04,.145,ivory)
  f.box(m-.25,m+.25,7.92,8.49,.196,0xd8bc92)
  f.box(m-.15,m+.15,8.06,8.33,.225,0xe6d3b4)
  f.box(l+.51,r-.55,.01,3.99,.069,trim)
  f.box(l+.51,r-.55,.015,.26,.211,0x887c70)
  for(let i=0;i<3;i++){
    const x=-2.16+i*1.34
    f.face(x-.612,x+.612,.28,3.94,.089,dark)
    f.face(x-.51,x+.51,.325,2.83,.102,i===1?0x392f2e:p.pane,-.36)
    f.box(x-.41,x-.37,.95,1.40,.174,0xbfab95,.113)
    f.face(x-.42,x+.42,3.00,3.57,.10,0x322e2a)
  }
  const address=p.art(104,40,(c,w,h)=>print(c,'1 9 9 0',w/2,h/2,92,28,'#ece5d6'))
  f.face(-2.45,-1.87,2.52,2.74,.126,address,.53)
  f.box(-2.87,1.21,.01,.125,.358,0xb0a69a)
  f.box(-2.87,1.21,.128,.26,.284,0x9c927f)
  const left=-5.99,right=-2.92
  windowBay(f,left,right,.68,3.26,p.pane,2,trim,-.49)
  f.box(left,right,.63,.72,.21,trim)
  f.box(left,right,3.28,3.85,.169,0x362a24)
  const title=p.art(384,58,(c,w,h)=>print(c,'Millions of Milk Tea',w/2,h/2,361,39,'#fffdef','bold 100px Arial','#39302f'))
  f.face(left,right,3.315,3.80,.19,title,1.25)
  const menu=p.art(234,156,(c,w,h)=>{
    c.fillStyle='#f4eddc'
    c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++){
      const x=58*i+3
      c.fillStyle=['#f4eddf','#d65646','#7a352e','#f8f6de'][i]
      c.fillRect(x,4,55,h-8)
      c.fillStyle=(i===0||i===3)?'#713e34':'#f5ecd9'
      c.fillRect(x+4,12,46,10)
      for(let j=0;j<16;j++)c.fillRect(x+4,32+j*7,j%6?34:46,2)
    }
  })
  f.face(left+.12,left+1.42,1.01,1.88,.182,menu,.57)
  f.face(-4.28,-3.28,.87,1.54,.182,menu,.52)
  f.face(-2.61,-1.86,1.41,1.91,.137,menu,.56)
  const blade=p.art(114,114,(c,w,h)=>{
    c.fillStyle='#28221e'
    c.strokeStyle='#f7ece1'
    c.lineWidth=2
    c.beginPath()
    c.arc(w/2,h/2,55,0,Math.PI*2)
    c.fill()
    c.stroke()
    print(c,'白莲',w/2,49,76,34,'#f7ece1','100px serif')
    print(c,'Millions of Milk Tea',w/2,78,71,7,'#f7ece1')
  })
  for(const y of [4.37,4.71])f.box(l+.28,l+.34,y,y+.04,.67,dark)
  f.blade(l+.31,4.15,4.96,.32,1.13,.04,blade,.72)
  // Weathered canvas over the whitewashed southern display windows.
  windowBay(f,1.28,4.42,.72,3.27,p.pane,2,trim,-.2)
  for(const a of [1.37,2.90])f.face(a,a+1.41,.81,3.17,.132,0xe5e4dc)
  for(let i=0;i<12;i++){
    const a=1.23+.275*i,b=a+.275,color=i%2?0xb95654:0xe5d5b6
    f.quad([a,2.79,1.1],[b,2.79,1.1],[b,3.84,.13],[a,3.84,.13],color)
    f.face(a,b,2.63,2.79,1.1,color)
  }
}

function diningRoom(p:Palette){
  return p.art(528,182,(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#17202b')
    shade.addColorStop(.45,'#927050')
    shade.addColorStop(1,'#1e1820')
    c.fillStyle=shade
    c.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
      const x=4+i*88
      c.fillStyle='#393235'
      c.fillRect(x,44,82,34)
      c.fillStyle='#c49869'
      for(let j=0;j<4;j++)c.fillRect(x+37,49+j*7,39-(i+j)%3*7,2)
      for(let j=0;j<8;j++){
        c.fillStyle=['#be5531','#fdd984','#8fbe52','#df7027','#e3c475'][(i+j*3)%5]
        c.beginPath()
        c.arc(x+19+Math.cos(j)*7,61+Math.sin(j)*7,5,0,Math.PI*2)
        c.fill()
      }
      c.fillStyle='#181821'
      c.fillRect(x+36,0,2,22)
      c.fillRect(x+22,20,30,4)
      const glow=c.createRadialGradient(x+37,23,0,x+37,23,47)
      glow.addColorStop(0,'#ffe6b7')
      glow.addColorStop(.25,'#ffd58b99')
      glow.addColorStop(1,'#ffe7a400')
      c.fillStyle=glow
      c.fillRect(x-14,0,100,73)
    }
    c.fillStyle='#50352c'
    c.fillRect(0,100,w,32)
    c.fillStyle='#c19774'
    c.fillRect(0,98,w,4)
    for(let x=0;x<w;x+=82){
      c.fillStyle='#241e23'
      c.fillRect(x,129,42,6)
      c.fillRect(x+18,133,4,54)
      c.fillStyle='#672d2b'
      c.fillRect(x-12,118,22,28)
      c.fillRect(x+31,118,22,28)
    }
    c.fillStyle='#1222355e'
    c.fillRect(0,0,w,h)
  })
}

// The View on High wraps the north side of 18th at 2004 N High.
// https://www.thelantern.com/files/2025/12/IMG_1405.jpg
export function zupas(f:Front,p:Palette){
  const l=-16.47,r=12.50,glass=diningRoom(p)
  f.box(l,r,0,4.43,.042,0x493529)
  f.box(l,r,4.28,4.54,.29,dark)
  for(const [a,b,n] of [[-16.27,-9.2,4],[-9.08,-1.37,4],[1.37,5.81,3],[5.94,9.20,2]]){
    windowBay(f,a,b,.29,3.09,glass,n,dark,-.91)
    windowBay(f,a,b,3.16,4.23,p.pane,n,dark,-.25)
  }
  door(f,p,'2004','CAFÉ ZUPAS',dark,1.97,glass)
  f.box(-1.34,-1.1,.04,3.36,.28,red)
  f.box(1.1,1.34,.04,3.36,.28,red)
  f.box(-1.1,1.1,2.46,3.36,.28,red)
  windowBay(f,-1.3,1.3,3.45,4.21,p.pane,2,dark,-.26)
  const mark=p.art(280,224,(c,w)=>{
    print(c,'CAFÉ',w/2,39,112,31,'#fff7e5')
    print(c,'ZUPAS',w/2,102,264,71,'#fff9eb','900 100px Georgia')
    c.fillStyle='#fffae9'
    c.beginPath()
    c.ellipse(w/2,181,31,24,0,0,Math.PI*2)
    c.fill()
    c.strokeStyle='#cc2233'
    c.lineWidth=4
    c.beginPath()
    c.moveTo(124,160)
    c.lineTo(141,166)
    c.lineTo(142,151)
    c.lineTo(144,166)
    c.lineTo(157,160)
    c.stroke()
  })
  f.face(-.41,.41,2.50,3.26,.297,mark,1.32)
  f.box(9.24,r,.02,4.26,.242,red,.01,.23)
  f.face(9.39,12.31,1.17,3.51,.258,mark,1.25)
  // The two measured OSM wall tangents meet at 78 degrees.
  const side=(a:number,b:number,y:number,t:number,paint:number|Patch,depth=.16,glow=0)=>{
    const x=r+depth,u=x+a*.2126,v=x+b*.2126
    f.quad([u,y,-a],[v,y,-b],[v,t,-b],[u,t,-a],paint,glow)
  }
  side(0,11.63,.02,4.26,red,.21,.23)
  side(11.63,14.54,.12,4.26,dark)
  side(11.72,14.42,.31,4.11,p.pane,.20,-.36)
  side(0,14.54,4.26,4.54,dark,.27)
  for(let i=0;i<6;i++){
    const a=i/6*Math.PI/2,b=(i+1)/6*Math.PI/2
    const x=r+.21*Math.sin(a),z=.242*Math.cos(a)
    const u=r+.21*Math.sin(b),v=.242*Math.cos(b)
    f.quad([x,.02,z],[u,.02,v],[u,4.26,v],[x,4.26,z],red,.23)
  }
  // Above the cafe, narrow panels and metal balcony guards face High St.
  const limestone=0xd0bda1
  f.box(l,r,4.54,11.90,.048,limestone)
  f.box(l,r,11.78,11.92,.16,dark)
  f.box(r-.02,r+.084,4.54,11.89,.084,limestone,-.08)
  f.box(r-.02,r+.28,4.26,4.54,.28,dark,-.1)
  side(0,14.54,4.54,11.89,limestone,.075)
  side(0,14.54,11.78,11.92,dark,.17)
  for(let i=0;i<=8;i++){
    const x=l+i*3.618
    f.face(x,x+.022,4.55,11.78,.056,0x8d8275)
  }
  for(const y of [5.09,8.63]){
    f.face(l,r,y+2.74,y+2.77,.058,0x92897e)
    side(0,14.54,y+2.74,y+2.77,0x92897e,.102)
    for(let i=0;i<8;i++){
      const x=l+1.81+i*3.618,bay=i===1||i===5||i===7,a=bay?1.44:.92
      windowBay(f,x-a,x+a,y,y+2.31,p.pane,bay?4:2,dark,-.27)
      if(!bay)continue
      f.box(x-a,x+a,y-.09,y+.026,.46,0x6d6a66)
      f.box(x-a,x+a,y+.876,y+.938,.46,0x8c877e,.371)
      for(let j=0;j<=14;j++){
        const u=x-a+j*.205
        f.face(u,u+.025,y,y+.9,.412,0x5a5857)
      }
    }
    for(let i=0;i<4;i++){
      const a=i*3.61+.72
      side(a,a+2.19,y,y+2.31,dark,.12)
      side(a+.06,a+1.05,y+.07,y+2.25,p.pane,.141,-.3)
      side(a+1.14,a+2.13,y+.07,y+2.25,p.pane,.141,-.3)
    }
  }
  const message=p.art(456,86,(c,w,h)=>print(c,'FUEL YOUR FUN',w/2,h/2,446,69,'#fff1ce','900 100px Arial'))
  side(1.12,10.43,1.49,3.17,message,.234,.93)
  for(const y of [.97,1.94,2.91,3.88]){
    side(.01,11.61,y,y+.01,0x9c2126,.223)
    f.face(9.25,12.5,y,y+.01,.248,0x9c2126)
  }
}
