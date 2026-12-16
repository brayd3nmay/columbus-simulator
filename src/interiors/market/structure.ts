import { paint } from '../union/surfaces'
import { loft, iron, walnut, cream, oak, red, type Shell } from './shell'

function nameplate(text:string,bg:string,tag:string){
  return paint(768,196,c=>{
    c.fillStyle=bg
    c.fillRect(0,0,768,196)
    c.lineWidth=2
    c.strokeStyle='#f4e2b6'
    c.strokeRect(10,10,748,176)
    c.fillStyle='#fff5e2'
    c.textAlign='center'
    c.font='900 85px Arial'
    c.fillText(text,384,104,706)
    c.font='bold 28px Arial'
    c.fillText(tag,384,154)
    c.fillRect(49,145,86,2)
    c.fillRect(633,145,86,2)
  })
}

function envelope(b:Shell) {
  b.box(0x514b42,0,9.85,0,28.5,.2,77.5)
  const welcome=nameplate('NORTH MARKET','#b3232b','C O L U M B U S    •    1 8 7 6')
  const hall=nameplate('MARKET HALL','#1f4b46','O H I O    •    G R O W N')
  const stairs=nameplate('MEZZANINE  ↑','#9a2423','D I N I N G    &    S E A T I N G')
  const back=nameplate('NORTH MARKET','#972227','F R E S H    •    L O C A L')
  for(const side of [-1,1]){
    b.box(0xc17853,side*14.12,4.95,0,.2,9.9,77.5)
    b.box(0xb46d4d,0,4.95,side*38.64,28.2,9.9,.2)
    b.place(0,0,side*38.5,side===1?Math.PI:0,()=>{
      b.box(iron,0,6.83,.18,24,.5,.23)
      for(let i=-4;i<=4;i++){
        const x=i*2.75
        b.box(iron,x,7.12,.2,2.37,3.28,.12)
        b.box(0xcde6ee,x,7.12,.28,2.23,3.14,.09,b.lamp)
        b.box(iron,x,7.12,.36,.066,3.14,.04)
        b.box(iron,x,7.36,.36,2.22,.06,.05)
      }
      for(let i=-3;i<=3;i++){
        b.box(iron,i*3.6,2.35,.15,3.42,4.18,.17)
        b.box(0xffefd4,i*3.6,2.35,.26,3.23,3.99,.06,b.lamp)
      }
      b.box(red,0,6.15,6.97,7.06,1.94,.15)
      b.sign(back,0,6.15,7.06,6.86,1.75)
    })
    for(let i=-8;i<=8;i++){
      b.place(side*14,0,i*4.47,-side*Math.PI/2,()=>{
        b.box(iron,0,6.94,.05,2.74,3.01,.16)
        b.box(0xf1f0dd,0,6.94,.15,2.63,2.91,.1,b.lamp)
        b.box(iron,0,6.94,.23,.072,2.91,.05)
        b.box(iron,0,7.24,.23,2.63,.07,.06)
        b.box(cream,0,5.36,.2,3,.15,.35)
      })
    }
    for(const z of [-31.5,-2,26.5]){
      b.place(side*14,0,z,-side*Math.PI/2,()=>{
        b.box(iron,0,1.84,.04,3.48,3.7,.17)
        b.box(0xd7ecf2,0,1.84,.16,3.28,3.48,.1,b.lamp)
        b.box(iron,0,1.84,.24,.12,3.48,.16)
        for(const y of [.3,1.17,2.75])b.box(iron,0,y,.27,3.28,.15,.18)
      })
    }
    const x=side*7.1
    for(const z of [-15,15]){
      const logo=(z*side<0)?welcome:hall
      b.box(iron,x,4.93,z,3.28,1,.13)
      for(const k of [-1,1]){
        b.sign(logo,x,4.93,z+k*.075,3.18,.87,k<0?Math.PI:0)
        b.cylinder(iron,x+1.27*k,6.77,z,.024,2.8)
      }
    }
    b.box(iron,side*11.42,3.41,18.65,3,.95,.16)
    b.sign(stairs,side*11.42,3.41,18.55,2.94,.89,Math.PI)
  }
}

function warehouse(b:Shell) {
  // Iron trusses, roof monitor, ducts and industrial pendant lights.
  for(let i=-6;i<=6;i++){
    const z=i*6
    b.box(iron,0,8.08,z,28.12,.17,.16)
    b.box(iron,0,9.42,z,28.12,.21,.24)
    for(let j=-7;j<7;j++){
      const x=j*2
      b.box(iron,x,8.76,z,.102,1.34,.1)
      b.box(iron,x+1,8.76,z,2.41,.087,.092,b.matte,0,0,(j%2?-.59:.59))
    }
    for(const s of [-1,1]){
      b.box(iron,s*8.44,6.38,z,.27,3.48,.28)
      b.beam(iron,[s*8.44,6.48,z],[s*6.86,8,z],.11)
    }
  }
  for(const side of [-1,1]){
    for(let x=.5;x<14;x+=1.25)b.box(0x50493f,side*x,9.62,0,.12,.23,77.17)
    for(let i=-5;i<=5;i++){
      b.box(0xcde4e8,side*1.21,9.65,i*6+3,2.29,.19,5.5,b.lamp,0,0,-.072*side)
    }
    for(const [x,y,r] of [[8.61,3.92,.32],[5.6,7.59,.26],[3.64,4.76,.23]]){
      b.beam(0x8e9698,[x*side,y,-37.8],[x*side,y,37.8],r)
      for(let j=-12;j<=12;j++)b.beam(0x586061,[x*side,y,3*j-.05],[x*side,y,3*j+.05],r+.029)
    }
    for(let i=-11;i<=11;i++){
      const z=i*3
      const x=side*7
      const h=i%2?5.64:5.31
      b.cylinder(iron,x,(8.1+h)*.5,z,.021,8.1-h)
      b.cylinder(iron,x,h+.12,z,.18,.26)
      b.cylinder(iron,x,h,z,.39,.15)
      b.cylinder(cream,x,h-.1,z,.356,.05,b.lamp)
      b.glow(x,h-.2,z,1.48)
    }
    // Festoon lamps strung between the central stalls and the balcony rim.
    for(const z of [-27,-19,-10,-3,2,10,19]){
      const y=(t:number)=>4.23-.48*4*t*(1-t)
      const x=(t:number)=>side*(4.12+t*4.45)
      b.cylinder(iron,x(0),3.68,z,.027,1.13)
      for(let j=1;j<=8;j++){
        const a=(j-1)/8,t=j/8
        b.beam(iron,[x(a),y(a),z],[x(t),y(t),z],.015)
        if(j===8)continue
        b.cylinder(iron,x(t),y(t)-.058,z,.038,.116)
        b.fruit(0xffdfa2,x(t),y(t)-.162,z,.066,.094,.066,0,0,b.lamp)
        b.glow(x(t),y(t)-.162,z,.62)
      }
    }
  }
}

function balcony(b:Shell) {
  for(const side of [-1,1]){
    // Two-way access between the main floor and the dining loop.
    const x=side*11.4
    b.box(0x83644d,x,loft-.24,-9.9,5.64,.48,57)
    b.box(0x83644d,x,loft-.24,34.54,5.64,.48,7.88)
    b.box(0x83644d,side*9.2,loft-.24,24.6,1.24,.48,12)
    b.box(0x83644d,side*13.6,loft-.24,24.6,1.24,.48,12)
    b.box(oak,0,loft-.24,side*35.15,17.16,.48,6.76)
    b.box(iron,side*8.47,loft-.23,0,.28,.52,63.6)
    b.box(iron,side*8.5,loft+1.1,0,.11,.085,63.8)
    for(const h of [.25,.52,.79])b.box(iron,side*8.5,loft+h,0,.045,.038,63.8)
    for(let j=-21;j<=21;j++)b.box(iron,side*8.5,loft+.52,j*1.5,.061,1.11,.062)
    b.box(iron,0,loft+1.1,side*31.8,17,.085,.11)
    for(const h of [.25,.52,.79])b.box(iron,0,loft+h,side*31.8,17,.036,.045)
    for(let j=-5;j<=5;j++)b.box(iron,j*1.5,loft+.52,side*31.8,.061,1.11,.062)
    for(let n=0;n<30;n++){
      const z=18.6+.4*n,y=loft*(n+.5)/30
      b.box(walnut,x,y-.083,z+.2,3,.16,.41)
      b.box(oak,x,y,z+.013,3,.035,.043)
      if(n%3===0)for(const s of [-1,1])b.cylinder(iron,x+s*1.45,y+.46,z+.2,.034,.94)
    }
    for(const s of [-1,1]){
      const u=x+s*1.45
      for(const h of [-.14,.63,.98])b.beam(h<0?iron:oak,[u,h,18.6],[u,loft+h,30.6],h<0?.135:.05)
      b.box(iron,u,loft+.57,24.6,.06,1.14,.06)
      b.box(iron,u,loft+1.12,24.6,.075,.09,12)
      b.box(iron,u,loft+.48,24.6,.05,.045,12)
    }
    b.block(x,18.61,3,.25,true)
    b.block(x,31.03,3,.21)
    for(let n=-10;n<=5;n++){
      const z=3*n
      const tx=side*(n%2?12.72:9.66)
      b.cylinder(iron,tx,loft+.39,z,.073,.77)
      b.cylinder(iron,tx,loft+.06,z,.32,.095)
      b.cylinder(oak,tx,loft+.8,z,.66,.095)
      b.block(tx,z,1.3,2.36,true)
      b.spot(tx,loft,z,2.1,3.3)
      if(n%3===0){
        b.box(0x563c2c,tx,loft+.863,z+.23,.57,.029,.35,b.matte,-.09)
        b.box(cream,tx-.094,loft+.885,z+.21,.26,.014,.27,b.matte,-.11)
        b.fruit(0xbb682d,tx-.11,loft+.944,z+.23,.109,.078,.097)
        b.cylinder(red,tx+.16,loft+.96,z+.27,.067,.16)
        b.cylinder(cream,tx+.16,loft+1.05,z+.27,.071,.025)
      }
      if(n%3!==1){
        b.cylinder(0x4d7b70,tx,loft+.95,z-.113,.066,.204)
        for(let i=-1;i<=1;i++){
          const top=loft+1.24-.06*Math.abs(i)
          b.beam(0x516d20,[tx,loft+1,z-.11],[tx+i*.083,top,z-.11],.008)
          b.fruit(i===0?0xe74246:0xffbd23,tx+i*.083,top,z-.11,.052,.047,.055)
        }
      }
      for(const s of [-1,1]){
        b.box(red,tx,loft+.5,z+s*.85,.52,.08,.48)
        b.box(red,tx,loft+.73,z+s*1.08,.52,.54,.067)
        for(const d of [-1,1])b.box(iron,tx+d*.2,loft+.25,z+s*.85,.07,.5,.32)
      }
    }
    for(let j=-5;j<=5;j++){
      const z=6*j
      b.box(iron,side*9.42,2.25,z,.24,4.5,.24)
      b.box(iron,side*9.42,.22,z,.37,.44,.39)
      b.block(side*9.42,z,.33,.33)
      b.spot(side*9.42,0,z,1.6,1.8)
    }
  }
}

export function structure(b:Shell) {
  envelope(b)
  warehouse(b)
  balcony(b)
}
