import { cream, iron, oak, walnut, type Shell } from './shell'
import { priceTag } from './graphics'

const crates=[
  ['Apples',0xc92a13,0xa52417],['Pears',0xb4bf31,0x91a927],
  ['Oranges',0xff8214,0xe85e09],['Peppers',0xef2115,0xfa4820],
  ['Lemons',0xffdb24,0xfab817],['Limes',0x6bab21,0x8cd224],
  ['Peaches',0xff9847,0xde532b],['Plums',0x673550,0x5e2d4c],
  ['Tomatoes',0xf83b15,0xe72d19],['Cabbage',0x8fb236,0x519142],
  ['Squash',0xffaf21,0xda5526],['Onions',0xc77345,0xe1944b]
] as const

function crate(b:Shell,x:number,y:number,z:number,index:number,h:number){
  const [label,c,d]=crates[index%crates.length]
  b.box(0x634133,x,y+h/2,z,.795,h,.58)
  for(let i=0;i<3;i++)b.box(i%2?oak:0xbb7240,x,y+.12+i*.144,z+.294,.79,.117,.022)
  b.box(0x462918,x,y+h,z,.8,.046,.57)
  b.box(0xca935b,x,y+h+.044,z+.305,.8,.108,.046)
  b.box(0xc38852,x,y+h+.105,z-.315,.8,.21,.038)
  for(const s of [-1,1])b.box(oak,x+s*.382,y+h+.062,z,.036,.126,.642)
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    const size=.08+b.rng()*.02
    b.fruit(b.rng()>.5?c:d,x+i*.142+b.rng()*.035,y+h+.13-j*.027,z+j*.154,size,size*(index%2?.97:1.25),size,.33*b.rng(),2*b.rng())
    if(j===0&&i%2===0)b.fruit(0x467034,x+i*.141+.02,y+h+.34,z-.04,.061,.021,.02,.45)
    if(j===0)b.fruit(i%2?c:d,x+i*.141,y+h+.246,z-.04,size*.94,size,size*.96,b.rng()*2,b.rng()*3)
  }
  if(index%2===0)b.sign(priceTag(label),x,y+h-.017,z+.336,.36,.191)
}

export function produce(b:Shell,w:number) {
  const bays=Math.floor((w-.3)/.83)
  for(let i=0;i<bays;i++){
    const x=(i+.5-bays*.5)*.83
    for(let j=0;j<3;j++)
      crate(b,x,0,.58-.7*j,i+j*3,.53+j*.31)
  }
  b.block(0,.15,w,1.66)
  b.spot(0,0,.3,w*1.68,3.45)
  b.box(oak,0,1.74,-1.36,w,.106,.52)
  b.box(walnut,0,1.77,-1.128,w,.19,.05)
  for(let i=-2;i<=2;i++){
    b.box(iron,i*w*.23,1.29,-1.52,.06,.84,.083)
  }
  for(let j=0;j<22;j++){
    const x=(j-10.5)*w*.043
    b.fruit(crates[j%12][1],x,1.924,-1.36,.168,.14,.19,.06,.45)
  }
}

const petals=[0xffc518,0xff6885,0xfff0cc,0xc71a45,0x9d57b8,0xff7721]
export function flowers(b:Shell,w:number) {
  for(let j=0;j<2;j++){
    const h=.4+j*.49
    b.box(walnut,0,h*.5,-.82*j,w-.05,h,.81)
    b.box(oak,0,h,-.82*j,w+.01,.064,.85)
    for(let i=-4;i<=4;i++){
      const x=(w-.42)*i/9
      b.cylinder(iron,x,h+.224,-.82*j,.203,.4)
      const c=petals[(i+5+j*2)%petals.length]
      for(let k=0;k<14;k++){
        const a=k*2.42+j,r=.061+.253*k/14
        const u=x+Math.cos(a)*r,v=-.82*j+Math.sin(a)*r
        const y=h+.71+.3*b.rng()
        b.beam(0x32733a,[x,h+.25,-.82*j],[u,y,v],.01)
        b.fruit(k%2?0x326d2d:0x52873b,u,y-.18,v,.073,.16,.032,.79*Math.sin(a),a)
        b.fruit(c,u,y,v,.094,.079,.089,b.rng(),a)
        b.fruit(k%2?0xffb127:0xffd95d,u,y+.067,v,.046,.021,.046)
      }
    }
  }
  b.spot(0,0,-.1,w*1.46,2.67)
  b.block(0,0,w,1.38)
}

export function pendantPlant(b:Shell,x:number,y:number,z:number) {
  b.cylinder(iron,x,y+.83,z,.014,1.66)
  b.cylinder(0x916142,x,y,z,.24,.22)
  for(let i=0;i<24;i++){
    const a=i*2.4,r=.22+b.rng()*.13
    b.fruit(i%3?0x357337:0x76a532,x+r*Math.cos(a),y+b.rng()*.27-.19,z+r*Math.sin(a),
      .072,.15+b.rng()*.21,.126,b.rng()*.8,a)
  }
}

export function breads(b:Shell,w:number) {
  b.box(walnut,0,.32,-.24,w,.64,.89)
  for(let j=0;j<3;j++){
    const y=.65+j*.26,z=-j*.22+.1
    b.box(oak,0,y,z,w,.052,.48)
    b.box(0xffdeb0,0,y-.031,z+.198,w-.2,.036,.033,b.lamp)
    const n=Math.floor(w/.19)
    for(let i=0;i<n;i++){
      const x=(i-n/2+.5)*.184
      b.fruit([0xf4b754,0xc2732e,0xbd7235,0xd28d36][(i+j)%4],x,y+.1,z,.084,.084,.19,0,.13)
    }
  }
  for(const side of [-1,1])b.box(iron,side*(w-.08)/2,.928,-.104,.056,.782,1.18)
  b.box(iron,0,1.36,-.13,w,.056,1.14)
  b.box(cream,0,1.315,.397,w,.028,.056,b.lamp)
  b.box(iron,0,.59,.434,w,.089,.079)
}

export function goods(b:Shell,w:number,index:number) {
  const colors=[0xf7ba53,0xe7772e,0xe4c8a1,0x937244,0xae3436,0x987039,0xc78c74,0x7d8e37,0xdcd3aa]
  const n=Math.min(22,Math.floor(w/.18))
  for(let row=0;row<3;row++){
    const y=.84+.38*row
    b.box(oak,0,y,-2.86,w-.11,.069,.58)
    b.box(0xffdfa5,0,y-.037,-2.59,w-.18,.025,.026,b.lamp)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*(w-.36)/n
      const seed=index+row+Math.floor(k/3)
      const shade=colors[seed%colors.length]
      const h=.23+.073*Math.sin(seed)
      b.box(shade,x,y+h/2+.036,-2.733,.152,h,.14)
      b.box(iron,x,y+h+.045,-2.733,.16,.035,.15)
      b.box(cream,x,y+h*.57,-2.65,.123,h*.41,.015)
    }
  }
}
