import { glass,light } from '../transit/build'
import { type Park, type XYZ, type Plan,ink,metal,cream,brass,wood,motif } from './geometry'
import { label,diamonds,brick } from './signs'

const scarlet=0xae3529,steel=0x616c73,soffit=0xdbc7a3

// Four-sided standing seam roof with a folded ridge cap.
function hip(b:Park,x:number,z:number,w:number,d:number,y:number,rise:number){
  const ridge=(w-d)*.5
  for(const s of [-1,1]){
    const a:XYZ=[x-w/2,y,z+s*d/2],c:XYZ=[x+w/2,y,z+s*d/2]
    const l:XYZ=[x-ridge,y+rise,z],r:XYZ=[x+ridge,y+rise,z]
    b.panel(a,c,r,l,scarlet)
    b.box(x,y-.085,z+s*d/2,w+.065,.178,.085,scarlet)
    b.box(x+s*w/2,y-.085,z,.085,.178,d,scarlet)
    const col=0xd1533b
    b.beam(a,l,.048,col)
    b.beam(c,r,.048,col)
    for(let i=1;i<w/.32;i++){
      const dx=.32*i-w/2
      const v=Math.max(0,(Math.abs(dx)-ridge)/(d/2))
      b.beam([x+dx,y,z+s*d/2],[x+dx,y+.009+rise*(1-v),z+s*v*d/2],.02,col)
    }
    const e=x+w*.5*s,u=x+ridge*s
    b.panel([e,y,z-d/2],[e,y,z+d/2],[u,y+rise,z],[u,y+rise,z],0x9c2a24)
  }
  b.box(x,y+rise,z,ridge*2+.05,.06,.076,0xd35339)
  b.box(x,y-.094,z,w-.062,.085,d-.062,soffit)
}

// Two separate OSM footprints on a shared sideline pad. The public field
// lights and pitch benches belong to the adjacent Lincoln Tower Park model.
export function lincoln(b:Park){
  const a=Math.PI*.5+.164
  b.frame(-768.22,-1503.61,a,4.32,2.35)
  b.pave(4.88,3.5,14.84,9.76,0xe8dfcf)
  hip(b,0,0,4.57,2.51,2.79,.43)
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*1.88,z=t*.94
    b.box(x,1.29,z,.119,2.88,.119,ink)
    b.box(x,.176,z,.24,.282,.24,steel)
    b.box(x,.075,z,.318,.063,.318,0x878178)
    b.beam([x,2.16,z],[x-s*.525,2.65,z],.092,metal)
    b.beam([x,2.23,z],[x,2.64,z-t*.416],.082,metal)
  }
  for(const s of [-1,1]){
    b.box(0,2.58,s*.944,4.02,.16,.142,metal)
    b.sign(0,2.588,s*1.018,2.46,.377,label(s===1?0:1),s===1?0:Math.PI)
  }
  for(let i=0;i<6;i++)b.box(0,.518+i*.124,-.912,3.799,.088,.034,metal)
  b.bench(0,-.562,3.47,0xb1babd)
  b.box(0,2.562,.046,1.17,.053,.126,0xffecd0,light)
  b.wash(0,0,4.4,2.38,false)
  b.wash(0,.367,4.5,3.89)
  b.frame(-768.245,-1512.976,a,4.4,3.3)
  hip(b,0,0,4.86,3.6,6.05,.69)
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=1.94*s,z=1.32*t
    b.box(x,2.897,z,.157,6.13,.157,ink)
    b.box(x,.198,z,.48,.49,.48,0xa2a49d)
    b.beam([x,5.25,z],[x-.656*s,5.916,z],.128,metal)
    b.beam([x,5.32,z],[x,5.916,z-.596*t],.118,metal)
    b.beam([x,.346,z],[x,3.221,-z],.087,metal)
    b.beam([x,.346,-1.32],[0,3.221,-1.32],.075,metal)
  }
  for(const s of [-1,1]){
    b.box(0,3.266,s*1.323,4.12,.262,.152,steel)
    b.box(0,5.814,s*1.323,4.12,.218,.152,metal)
    for(let i=0;i<=8;i++){
      const x=i*.434-1.736
      b.box(x,3.917,1.378,.039,1.104,.039,metal)
      b.box(x,3.917,-1.378,.039,1.104,.039,metal)
      b.box(s*1.967,3.917,x*.72,.036,1.104,.036,metal)
    }
    for(const h of [3.89,4.433]){
      b.box(0,h,s*1.378,4.006,.066,.056,ink)
      b.box(s*1.967,h,0,.056,.066,2.797,ink)
    }
  }
  b.box(0,3.34,0,4.128,.146,2.964,0x9f9f99)
  b.box(0,3.96,1.434,3.54,.691,.055,scarlet)
  b.sign(0,3.96,1.466,3.53,.674,label(0))
  b.box(0,3.96,-1.434,3.54,.691,.055,ink)
  b.sign(0,3.96,-1.466,3.53,.674,label(1),Math.PI)
  b.box(0,3.174,.1,1.63,.042,.216,0xffecd1,light)
  b.bench(0,.52,3.39,0xa7b4b8)
  // A service ladder on the rear rail and a courtside waste station.
  for(const s of [-1,1])b.box(.318*s,2.04,-1.656,.058,4.317,.058,steel)
  for(let i=0;i<12;i++)b.box(0,.399+.275*i,-1.656,.675,.047,.047,steel)
  for(const [x,z] of [[2.04,3.34],[-6.12,.14]]){
    b.drum(x,z,.028,.92,.31,.346,ink,10)
    b.drum(x,z,.948,.131,.368,.295,steel,10)
    b.drum(x,z,1.079,.01,.165,.165,0x14191c,10)
  }
  b.wash(0,0,5.1,3.8,false)
  b.wash(0,0,5.9,4.51)
}

export function grandview(b:Park){
  b.frame(-2421.45,951.88,Math.PI*.5-.052,17.04,7.18)
  b.pave(0,.78,28.35,9.15)
  const dark=0x403633
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    const x=i*3.964-7.928,z=2.886*s
    b.box(x,1.595,z,.165,3.6,.165,dark)
    b.box(x,.199,z,.367,.513,.367,cream)
    b.beam([x,2.636,z],[x,3.26,z-s*.685],.169,dark)
  }
  for(const t of [-1,1]){
    b.box(0,3.262,2.886*t,17.14,.26,.168,dark)
    const q:XYZ=[-8.52,3.451,t*3.596],r:XYZ=[8.52,3.451,t*3.596]
    b.panel(q,r,[8.52,3.864,0],[-8.52,3.864,0],0x726865)
    b.box(0,3.409,3.59*t,17.12,.135,.076,dark)
    for(let i=0;i<=24;i++){
      const x=i*.706-8.47
      b.beam([x,3.463,3.593*t],[x,3.875,0],.036,0x877874)
    }
    for(let i=0;i<5;i++){
      const x=t*(9.06+i*.899)
      b.box(x,3.166,0,.162,.196,6.57,dark)
      if(i===4)for(const j of [-1,1])b.box(x,1.466,2.886*j,.156,3.3,.156,dark)
    }
    for(const s of [-1,1])b.box(t*10.597,3.005,2.886*s,4.052,.208,.165,dark)
  }
  for(const x of [-6,-2,2,6]){
    b.box(x,3.226,.073,.779,.113,.127,cream,light)
    b.picnic(x,0,2.48)
    b.wash(x,0,4.59,5.55)
  }
  b.sign(0,3.175,3.005,3.47,.575,label(5))
  b.wash(0,0,18.124,7.53,false)
}

// The two offset, fan-shaped sunshades open onto Dorrian Green's
// striped plaza. Use the surveyed corners to keep its central walk clear.
export function dorrian(b:Park){
  const shades:Plan[][]=[
    [[324.84,2828.48],[329.15,2828.19],[332.24,2838.85],[323.02,2838.11]],
    [[322.59,2811.43],[326.81,2810.22],[326.53,2799.29],[317.53,2802.7]],
  ]
  for(const corners of shades){
    const cx=corners.reduce((s,p)=>s+p[0],0)/4,cz=corners.reduce((s,p)=>s+p[1],0)/4
    b.frame(cx,cz,0,8,10)
    const rim:XYZ[]=corners.map(([x,z],i)=>[x-cx,i<2?3.88:5.15,z-cz])
    b.panel(rim[0],rim[1],rim[2],rim[3],0xe2e6ce,motif,diamonds)
    for(let i=0;i<4;i++){
      const a=rim[i],c=rim[(i+1)%4]
      b.beam(a,c,.236,0x9caca7)
      const x=a[0]*.868,z=a[2]*.868,h=a[1]+(i<2?.11:-.05)
      b.drum(x,z,-.214,h+.208,.101,.094,metal,8)
      b.drum(x,z,.014,.364,.284,.221,0x888b81,8)
      b.beam([x,h-.826,z],[a[0]*.586,a[1]+(i<2?.206:-.338),a[2]*.573],.108,metal)
      b.beam([x,h-.646,z],a,.107,metal)
      b.drum(x,z,h-.49,.317,.118,.12,cream,8,light)
    }
    b.wash(0,0,8.7,10.6,false)
    b.wash(0,0,6.3,7.8)
  }
}

// Brick abutments, long glazed clerestory, folding glass walls and the
// open, clipped terrace canopy at North Bank Park.
export function northBank(b:Park){
  b.frame(183.085,2203.234,-.048,23,17)
  b.pave(.48,2.871,33.28,16.95,0xc48266,brick)
  const red=0x93533e,dark=0x333d42,glazing=0x7ebac8
  for(const s of [-1,1]){
    b.box(11.18*s,3.823,-4.051,.84,8.15,8.321,red)
    b.box(11.18*s,7.95,-4.051,.962,.224,8.476,cream)
    for(let i=0;i<5;i++)b.box(11.18*s,.444,2.277+i*.733,.843,.798,.698,red)
    b.box(11.18*s,.911,3.719,.936,.164,3.673,cream)
  }
  for(const z of [-7.99,-.081]){
    const h=z< -1?7.57:5.16
    for(let i=-5;i<=5;i++)b.box(i*2.116,h/2,z,.123,h,.184,dark)
    for(const y of [.321,2.948,h-.22])b.box(0,y,z,21.14,.166,.186,dark)
    b.panel([-10.59,2.98,z],[10.59,2.98,z],[10.59,h,z],[-10.59,h,z],glazing,glass)
    for(const s of [-1,1]){
      const l=s*2.12,r=s*10.581
      b.panel([l,.191,z],[r,.191,z],[r,2.9,z],[l,2.9,z],glazing,glass)
      b.box(s*6.314,.566,z,8.569,.084,.053,steel)
    }
    if(z< -1)b.box(0,5.983,z,22.28,3.302,.264,red)
  }
  b.panel([-11,7.668,-8.2],[11,7.668,-8.2],[11,5.75,.081],[-11,5.75,.081],0xb5d0d4)
  for(let i=0;i<=14;i++){
    const x=(i-7)*1.544
    b.beam([x,7.718,-8.2],[x,5.804,.081],.091,dark)
    b.beam([x,7.578,-8.2],[x,5.672,.081],.143,metal)
  }
  for(const z of [-6.24,-4.21,-2.18]){
    b.box(0,5.83-z*.232,z,21.67,.075,.081,metal)
    b.box(0,5.57-z*.232,z,21.67,.072,.084,steel)
  }
  b.box(0,5.38,0,21.826,.672,.321,ink)
  b.sign(0,5.375,.169,4.321,.546,label(2))
  const rim:Plan[]=[[-11.48,0],[11.48,0],[11.48,3.983],[4.741,10.633],[-4.742,10.633],[-11.48,3.983]]
  rim.forEach(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length]
    b.panel([0,4.936,3.406],[x,4.526,z],[u,4.526,v],[0,4.936,3.406],0x716c65)
    b.beam([x,4.419,z],[u,4.419,v],.243,dark)
    b.beam([0,4.831,3.406],[x,4.462,z],.134,dark)
    if(i>=2){
      b.drum(x*.976,z*.976,-.488,4.948,.143,.132,dark,8)
      b.drum(x*.976,z*.976,-.239,.894,.396,.396,red,8)
      b.drum(x*.976,z*.976,.655,.117,.459,.459,cream,8)
    }
  })
  for(const x of [-8,-4,0,4,8]){
    b.box(x,4.48,-3.77,.066,2.56,.066,ink)
    b.drum(x,-3.77,3.18,.22,.235,.126,cream,8,light)
    b.drum(x,2.984,4.23,.138,.203,.203,cream,8,light)
    b.wash(x,2.59,6.5,7.3)
    if(x!==0)b.bench(x,1.018,2.84)
  }
  b.box(19.109,1.902,-3.207,15.776,4.187,6.474,red)
  b.box(19.109,4.03,-3.207,16.16,.174,6.68,0x918d86)
  b.box(29.218,1.471,-2.354,4.68,3.314,4.764,0x716964)
  b.box(29.218,3.178,-2.354,4.918,.137,4.9,dark)
  for(const x of [13.32,16.51,22.744,25.24]){
    b.box(x,1.361,.044,1.623,2.721,.101,dark)
    b.box(x,1.531,.105,1.346,1.776,.036,0x4a6674)
    b.box(x,2.872,.184,.935,.125,.175,cream,light)
    b.box(x+.47,1.09,.184,.041,.417,.071,brass)
  }
  for(const x of [-14.66,-19.139]){
    b.pave(x,.48,4.485,13.84,0xc48266,brick)
    b.picnic(x,.852,2.349,wood)
    b.picnic(x,-3.188,2.349,wood)
  }
}
