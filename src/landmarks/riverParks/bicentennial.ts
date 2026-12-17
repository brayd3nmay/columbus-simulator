import { light, pool } from '../transit/build'
import { type Park, type XYZ, cream, metal, motif, tau } from './geometry'
import { label, stone } from './signs'

const silver=0xb7c7cd,dark=0x546168

function halo(b:Park,x:number,z:number,r:number,h:number){
  const p=(a:number,radius:number,y:number):XYZ=>[x+radius*Math.cos(a),y,z+radius*Math.sin(a)]
  for(let j=0;j<24;j++){
    const a=tau*j/24,c=tau*(j+1)/24
    b.beam(p(a,r,h),p(c,r,h),.126,silver)
    b.beam(p(a,r-.298,h-.042),p(c,r-.298,h-.042),.071,silver)
    if(j%3===0)b.beam(p(a,r,h),p(a,r-.318,h-.042),.097,silver)
    if(j%8===0){
      const a1=p(a,r*.71,.108),a2=p(a,r*.79,h*.646)
      b.drum(a1[0],a1[2],.066,.112,.234,.234,dark)
      b.beam(a1,a2,.158,silver)
      b.beam(a2,p(a,r,h),.162,silver)
      for(const s of [-1,1])b.beam(a2,p(a+s*.523,r,h),.079,silver)
    }
    if(j%2===0)b.jet(p(a,r-.134,h-.034),p(a,r-.802,.134),.376,.047,5)
  }
}

function fountain(b:Park){
  // Position of the three halos and scalloped jet pattern follows the
  // post-renovation Ohio aerial survey, aligned to OSM n1376103826.
  b.frame(686.24,3188.173,.327,26,36)
  b.pave(0,11.236,9.65,10.5,0xdfd3bb,stone,.093)
  b.frame(700.102,3193.948,-.621,21,10)
  b.pave(2.553,-2.276,26.73,5.817,0xdfd3bb,stone,.093)
  b.frame(672.682,3151.421,-.672)
  b.pave(0,0,19.248,4.521,0xe6d8c4,stone,.092)
  b.frame(690.011,3148.935,-.102)
  b.pave(0,0,8.233,9.953,0xe6d8c4,stone,.092)
  const cx=689,cz=3171
  b.frame(cx,cz,0,38,38)
  const p=(a:number,r:number,y:number):XYZ=>[Math.cos(a)*r,y,Math.sin(a)*r]
  const step=tau/64
  for(let i=0;i<64;i++){
    const a=step*i,c=a+step
    for(let j=0;j<13;j++){
      const r=1.77*j,t=r+1.77
      const color=j===12?0xb6ad9e:i%8===0?0xd2c6af:0xe4decb
      b.panel(p(a,r,.102),p(c,r,.102),p(c,t,.102),p(a,t,.102),color,motif,stone,true)
    }
    if(i%4===0&&i!==48&&i!==12&&i!==28){
      const [x,,z]=p(a,20.82,0)
      b.frame(cx+x,cz+z,-a,1.1,1.1)
      b.drum(0,0,-.1,4.943,.136,.074,metal,6)
      b.drum(0,0,4.806,.516,.137,.15,cream,8,light)
      b.drum(0,0,5.315,.112,.169,.121,metal,8)
      b.wash(0,0,6.3,6.3)
      b.frame(cx,cz,0,38,38)
    }
  }
  b.frame(692,3168.26,0,13,13)
  b.drum(0,0,.009,.121,9.305,9.257,0x647980,60)
  b.drum(0,0,.129,.041,2.991,2.964,0x81969b,32)
  const jet=(a:number,r:number,y:number):XYZ=>[r*Math.cos(a),y,r*Math.sin(a)]
  for(let i=0;i<40;i++){
    const a=i*tau/40
    const r=8.263+.791*Math.cos(a*8)
    const source=jet(a,r,.173)
    b.drum(source[0],source[2],.109,.054,.244,.244,0x9fd2e9,6,light)
    b.jet(source,jet(a+.117,r-2.098,.159),1.517+.679*Math.cos(a*8),.109)
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20
    const r=2.681-.701*Math.sin(a*2)
    const start=jet(a,r,.174),mid=jet(a+.278,r+.326,2.986),top=jet(a+.391,r+.891,4.862+1.768*Math.sin(a+.137))
    b.beam(start,mid,.114,silver)
    b.beam(mid,top,.116,silver)
    b.jet(top,jet(a+.634,r+2.984,.188),.887,.087)
    b.jet(jet(a,.474,.18),jet(a,1.534,.179),6.731+2.481*Math.cos(a*3),.123,9)
  }
  b.panel([-10,.178,-10],[10,.178,-10],[10,.178,10],[-10,.178,10],0x6bbdff,pool)
  b.frame(cx,cz,0,11,11)
  halo(b,-11.91,-1.27,3.128,4.072)
  halo(b,-9.695,9.904,4.541,5.917)
  halo(b,2.217,11.986,3.125,4.516)
  b.drum(-9.695,9.904,.101,.043,2.438,2.43,0x829599,28)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    b.jet([-9.695,.175,9.904],[-9.695+1.964*Math.sin(a),.186,9.904+1.964*Math.cos(a)],2.548,.11)
  }
  // Patio seating under the illuminated awnings on the southeast side.
  b.frame(700.25,3201.632,.261,17,12)
  b.pave(0,0,18.137,13.137,0xd8c6aa,stone,.107)
  for(let j=-1;j<=1;j++){
    b.picnic(j*5.689,2.134,3.34)
    b.picnic(j*5.689,-1.862,3.34)
    for(const s of [-1,1])b.box(j*5.689+2.16*s,1.517,.178,.112,3.489,.159,dark)
    for(let i=-3;i<=3;i++)b.box(j*5.689,3.356,i*1.221,4.649,.102,1.151,0xd6d1c1)
    b.box(j*5.689,3.275,0,.153,.117,8.535,metal)
    b.box(j*5.689,3.209,0,4.574,.19,.184,metal)
    b.box(j*5.689,3.081,0,1.272,.078,.116,cream,light)
    b.wash(j*5.689,0,6,8)
  }
}

function bandshell(b:Park){
  b.frame(635.619,3226.634,-.811+Math.PI,23,16)
  b.pave(0,5.681,21.83,4.811,0xd2c6b2)
  const roof=(a:number,r:number):XYZ=>[12.445*r*Math.cos(a),8.13+1.712*r*Math.sin(a),8.144*r*Math.sin(a)]
  for(let i=0;i<40;i++){
    const a=tau*i/40,c=tau*(i+1)/40
    const l=roof(a,1),r=roof(c,1)
    b.panel(l,r,roof(c,.02),roof(a,.02),i%2?0xd2d0c8:0xc7c9c6)
    b.beam(l,r,.266,dark)
    if(i%4===0)b.beam(l,roof(a,.03),.154,metal)
    if(i>=20){
      const x=roof(a,.936),z=roof(c,.936)
      b.panel([x[0],-.414,x[2]],[z[0],-.414,z[2]],z,x,0x505c5d)
      if(i%4===0)b.beam([x[0],-.448,x[2]],x,.383,metal)
    }
  }
  b.box(0,.319,-1.716,18.542,1.236,10.622,0xb6a591)
  b.box(0,.93,-1.716,18.759,.122,10.798,0x716b63)
  b.box(0,7.617,.793,22.711,.514,.283,dark)
  b.sign(0,7.65,.948,4.121,.694,label(6))
  for(const s of [-1,1]){
    b.beam([9.23*s,-.322,1.582],[11.148*s,8.231,1.217],.422,silver)
    b.beam([9.23*s,1.828,1.582],[8.352*s,9.254,5.733],.297,silver)
    for(let i=0;i<6;i++)b.box(s*(1.01+i*1.516),7.131,1.128,.314,.313,.262,cream,light)
  }
  for(let i=0;i<4;i++)b.box(0,.732-i*.187,3.856+i*.395,15.173,.199,.44,0xc8b9a6)
  b.wash(0,5.811,18.781,6.937)
}

export function bicentennial(b:Park){
  fountain(b)
  bandshell(b)
}
