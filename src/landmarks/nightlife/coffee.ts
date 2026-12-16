import { print, type Palette } from '../campusShops/glass'
import type { Patch } from '../campusShops/mesh'
import { type Shop, dark, ivory, cream, black, book, script, bold, fill } from './shop'

// Shared pastry case seen through the late-night cafés' different windows.
const cases=new WeakMap<Palette,Patch>()
function counter(p:Palette){
  const existing=cases.get(p)
  if(existing)return existing
  const patch=p.art(536,194,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#141724')
    grad.addColorStop(.3,'#937355')
    grad.addColorStop(.61,'#63442b')
    grad.addColorStop(.98,'#242127')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let j=0;j<3;j++){
      const x=j*181
      c.fillStyle='#c69976';c.fillRect(x+5,5,7,133)
      c.fillStyle='#3c2a24';c.fillRect(x+61,47,87,36)
      c.fillStyle='#f3d5b7'
      for(let i=0;i<5;i++){
        c.fillRect(x+66,52+6*i,48+i%3*9,1)
        c.fillRect(x+134,52+6*i,10,1)
      }
      c.fillStyle='#322019';c.fillRect(x+36,9,2,41)
      c.fillStyle='#fdb461'
      c.beginPath();c.arc(x+37,48,13,Math.PI,2*Math.PI);c.fill()
      const halo=c.createRadialGradient(x+38,52,2,x+37,53,48)
      halo.addColorStop(0,'#ffedb7')
      halo.addColorStop(.2,'#ffb55b88')
      halo.addColorStop(1,'#ff7c3100')
      c.fillStyle=halo;c.fillRect(x-12,4,98,96)
    }
    c.fillStyle='#ac8060';c.fillRect(0,134,w,28)
    for(let i=0;i<w;i+=7){
      c.fillStyle='#674338';c.fillRect(i,134,2,28)
    }
    c.fillStyle='#201e23';c.fillRect(0,127,w,10)
    for(let j=0;j<4;j++){
      const x=4+j*134
      if(j===1){
        c.fillStyle='#372c2b';c.fillRect(x+25,89,65,34)
        c.fillStyle='#d7c9af';c.fillRect(x+30,96,55,11)
        for(let i=0;i<5;i++)c.fillRect(x+28+i*8,85,7,4)
        continue
      }
      c.fillStyle='#291d1b';c.fillRect(x,89,123,41)
      for(const y of [104,119]){
        c.fillStyle='#cdab7e';c.fillRect(x+6,y,112,4)
        for(let i=0;i<7;i++){
          c.fillStyle=i%2?'#be7438':'#e9ad61'
          c.beginPath()
          c.ellipse(x+14+16*i,y-4,7,4,0,0,Math.PI*2);c.fill()
        }
      }
      c.fillStyle='#c2e8fc25';c.fillRect(x+4,90,113,37)
    }
    for(let x=27;x<w;x+=103){
      c.fillStyle='#2a1919';c.fillRect(x,147,7,46)
      c.fillRect(x-31,144,69,7)
      c.fillStyle='#edb86e';c.fillRect(x-30,144,68,2)
      c.fillStyle='#21191a';c.fillRect(x+44,151,29,18)
      for(let t=0;t<2;t++)c.fillRect(x+44+t*26,167,4,28)
    }
    c.fillStyle='#0c1a3261';c.fillRect(0,0,w,h)
  })
  cases.set(p,patch)
  return patch
}

// Rambler, 200–222 W Lane Ave. https://www.daydreamer.coffee/
// https://www.victorylapbar.com/columbus
function rambler(s:Shop){
  const {l,r,p}=s
  const glass=counter(p)
  s.wall(0x3e3633)
  for(const [a,b] of [[l+.297,-1.052],[1.009,r-.297]]){
    s.bay(a,b,.153,3.268,glass,Math.ceil((b-a)/1.517),dark,-.967)
    s.box(a,b,2.563,2.648,.169,dark)
  }
  s.entry(1.778,dark,glass)
  s.box(l,r,3.256,4.369,.164,0x302b2c)
  s.canopy(l,r,4.437,.837,dark)
}
export function daydream(s:Shop){
  rambler(s)
  const {l,r}=s
  s.face(-2.71,2.731,3.316,4.163,.213,s.mark('Daydreamer','#eae6fe',script),.963)
  for(const x of [l+.523,r-.523]){
    s.box(x-.081,x+.081,1.829,2.438,.262,0xa1825d)
    s.face(x-.04,x+.043,1.884,2.398,.275,0xffe4ae,1.672)
  }
  s.face(-3.366,-1.78,1.438,1.769,.158,s.mark('C O F F E E','#dfd6ec',book),.902)
}
export function bagels(s:Shop){
  rambler(s)
  s.face(-2.124,2.147,3.337,4.162,.22,s.mark('BAGELS & CO.',cream,book,'#ad1a2a'),1.078)
  s.face(s.l+.634,s.l+2.858,.864,1.872,.163,s.mark('BAGELS',cream,book,'#a0232f'),.822)
  s.face(1.407,2.682,.945,1.453,.151,s.p.open,1.374)
}
export function frico(s:Shop){
  rambler(s)
  s.face(-2.564,2.543,3.354,4.18,.232,s.mark('Uncle Frico’s',cream,script,'#8e2025'),.967)
  s.neon('PIZZA',-2.046,1.79,1.279)
  s.face(1.407,2.61,1.285,1.609,.153,s.mark('SLICE',cream,bold,'#0b7153'),.97)
}

// https://www.cuppa-cha.com/ and the Lane Avenue Panera location at #300.
export function cha(s:Shop){
  const {p,l,r}=s,glass=counter(p)
  s.wall(p.tan)
  s.bay(l+.316,-.797,.424,2.974,glass,2)
  s.bay(.797,r-.317,.424,2.974,glass,3)
  s.entry(1.296,0x244137,glass)
  s.canopy(l+.14,r-.13,3.206,1.167,0x16483d)
  const stamp=s.art(131,148,(c,w,h)=>{
    fill(c,w,h,'#154938')
    c.strokeStyle='#f9e8cc';c.lineWidth=3
    c.beginPath()
    c.moveTo(43,43);c.lineTo(48,101);c.lineTo(83,101);c.lineTo(89,43);c.closePath()
    c.moveTo(42,35);c.lineTo(91,35);c.moveTo(64,16);c.lineTo(72,32)
    c.stroke();print(c,'✦',65,62,24,27,cream)
    print(c,'Cuppa Cha',66,123,109,19,cream,book)
  })
  s.sign(l+.446,3.242,4.339,1.325,stamp,.916)
  s.face(-1.981,2.014,3.35,4.112,.171,s.mark('Cuppa Cha',cream,book,'#114637'),.932)
}
export function panera(s:Shop){
  const {l,r,p}=s,glass=counter(p)
  s.wall(p.brick)
  s.entry(1.788,dark,glass)
  s.bay(l+.202,-1.061,.616,2.718,glass,2)
  s.bay(1.064,r-.245,.616,2.718,glass,2)
  for(const [a,b] of [[l+.191,-1.047],[1.061,r-.209]])s.awning(a,b,3.295,2.745,1.11,0x34582d,.133)
  s.face(-2.801,2.799,3.491,4.286,.171,s.mark('Panera Bread','#eef9ba',script,'#344e27'),1.028)
  s.box(l,r,4.481,4.593,.243,ivory)
}
export function insomnia(s:Shop){
  const {l,r,p,h}=s,glass=counter(p)
  s.wall(p.brick)
  s.entry(1.278,dark,glass)
  for(const [a,b] of [[l+.303,-.846],[.846,r-.308]]){
    s.bay(a,b,.486,2.797,glass,3)
    s.awning(a,b,3.44,2.68,1.139,0x352452)
  }
  for(let x=l+1.19;x<r-.659;x+=2.346){
    s.bay(x-.529,x+.529,4.646,h-.727,p.pane,1,ivory,-.311)
    s.box(x-.53,x+.529,5.641,5.711,.168,ivory)
  }
  s.box(l+.145,r-.148,3.513,4.232,.224,0x3c2756)
  s.face(-3.676,2.064,3.575,4.174,.239,s.mark('insomnia cookies','#e6dff4',bold),1.124)
  s.face(1.035,2.009,1.712,2.129,.161,p.open,1.512)
  const moon=s.art(142,145,(c,w,h)=>{
    fill(c,w,h,'#3c2756')
    c.fillStyle='#d9bbfc';c.beginPath();c.arc(71,74,57,0,Math.PI*2);c.fill()
    c.fillStyle='#3c2756';c.beginPath();c.arc(86,51,49,0,Math.PI*2);c.fill()
    c.fillStyle='#ebad6e';c.beginPath();c.arc(93,81,33,0,Math.PI*2);c.fill()
    c.fillStyle=black
    for(let j=0;j<7;j++){c.beginPath();c.arc(93+21*Math.sin(j*9),82+17*Math.cos(j*7),3.56,0,Math.PI*2);c.fill()}
  })
  s.sign(l+.478,3.327,4.435,1.634,moon,.98,.531)
}
