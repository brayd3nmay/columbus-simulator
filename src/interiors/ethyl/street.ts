import { finish as f } from '../shop/light'
import { pi } from '../shop/room'
import { sides } from '../shop/theme'
import { sign } from './art'
import { iron, milk, type Taproom } from './plan'

/** Short stretch of 13th through the storefront, beyond the playable boundary. */
export function street(r:Taproom){
  r.box(0,-.187,8.933,70,.35,6.41,0xcebbad)
  r.box(0,-.286,18.285,72,.24,12.35,0x595862)
  r.box(0,-.187,26.45,70,.35,4.27,0xc6bcb3)
  r.box(0,3.564,6.853,20.61,.214,2.11,0xddd7bf)
  for(const [a,b] of [[-10.23,1.963],[4.539,10.23]]){
    r.box((a+b)/2,1.076,8.07,b-a,.067,.072,iron)
    r.box((a+b)/2,.126,8.07,b-a,.059,.072,iron)
    for(let i=a;i<=b;i+=.209){
      r.box(i,.627,8.07,.036,1.093,.036,iron)
    }
    for(let i=a+.27;i<b;i+=.634){
      for(let j=0;j<4;j++){
        r.ball(i+r.t.random()*.31,.524+j*.161,8.4+r.t.random()*.21,.408,.446,.426,
          r.t.pick([0x446823,0x66883a,0x537935,0x354e2a]),f.knit)
      }
    }
  }
  for(const x of [-8,-4.5,-.7,7.18]){
    r.cyl(x,.412,6.923,.047,.818,iron)
    r.cyl(x,.831,6.923,.461,.042,0x574e4a,f.polish)
    for(const s of sides){
      r.cyl(x+s*.769,.257,6.923,.028,.508,iron)
      r.cyl(x+s*.769,.512,6.923,.203,.036,0xdb6326)
      r.box(x+s*.952,.748,6.923,.047,.478,.402,0xdd6221)
    }
  }
  r.frame(0,28.719,pi,()=>{
    for(let i=-4;i<=4;i++){
      const x=i*7.73
      r.box(x,5.152,-5,7.73,10.46+(i%2)*2.3,10,[0xa46748,0xc69872,0xb57961][Math.abs(i)%3],f.brick)
      r.box(x,2.033,.16,7.713,4.26,.443,0x473535)
      r.box(x,1.664,.393,7.196,2.741,.126,0x3a4549,f.glass)
      for(let j=-2;j<=2;j++)r.box(x+j*1.45,1.666,.483,.074,2.746,.107,milk)
      for(const j of [-1,0,1]){
        for(const v of [5.841,8.911]){
          if(v>8&&i%2<0)continue
          r.box(x+j*2.317,v,.074,1.527,2.074,.171,milk)
          r.box(x+j*2.317,v,.163,1.343,1.851,.055,0x344251,f.glass)
          r.box(x+j*2.317,v,.193,1.335,.069,.051,milk)
        }
      }
      r.box(x,3.566,.379,7.313,.937,.29,iron)
    }
    sign(r,0,3.57,.537,6.99,.89,'PIZZERIA  PADRINO','#ad2d21')
    sign(r,-7.73,3.57,.537,6.99,.89,'TOBACCO INTERNATIONAL')
  })
  for(const x of [-12,-3.58,11.63]){
    r.cyl(x,2.324,11.372,.099,4.648,iron)
    r.ball(x,4.931,11.372,.253,.414,.253,0xffe6aa,f.glow)
    r.taper(x,5.344,11.372,.34,.153,iron)
    for(let j=0;j<3;j++)r.cyl(x,j*.116+.081,11.372,.186-j*.012,.136,iron)
    r.point(x,4.954,11.372,2.131,2.131)
  }
  for(const x of [-17,-8.6,5.379,17,27]){
    r.cyl(x,2.678,24.981,.167,5.379,0x654735)
    for(let i=0;i<26;i++){
      const a=i*2.4, d=r.t.random()*2.88
      r.ball(x+Math.cos(a)*d,7.48-d*.83+r.t.random()*2.041,24.981+Math.sin(a)*d,1.51,1.99,1.468,
        r.t.pick([0x446823,0x66883a,0x537935,0x659143]),f.knit)
    }
  }
}
