import { print } from '../campusShops/glass'
import { type Shop, dark, ivory, gold, cream, scarlet, bold, book, fill } from './shop'

// The Torpedo Room is reached via the cinema lobby. The double-sided
// vertical marquee faces out to High from the pedestrian alley.
// https://gatewayfilmcenter.org/the-torpedo-room/
// https://www.campuspartners.org/gateway
export function gateway(s:Shop){
  const {l,r,p,h}=s,x=-4.52
  s.wall(0x594a41)
  s.box(l,r,.01,3.126,.061,0x999088)
  s.bay(-3.022,3.022,2.541,h-.153,p.pane,5,0x2a3036,-.406)
  for(let y=3.014;y<h-.17;y+=2.05)s.box(-3.029,3.029,y,y+.073,.17,0x323439,.115)
  for(const t of [-3.218,3.218])s.box(t-.132,t+.132,.013,h,.321,0xada494)
  for(const [a,b] of [[-2.999,-1.2],[1.2,2.999]]){
    s.bay(a,b,.089,2.57,p.pane,2,ivory,-.911)
    for(let i=0;i<11;i++){
      const q=(b-a)/12
      s.face(a+q*i,a+q*(i+1),.136+i*.17,.19+i*.17,.147,0xebd4b3,1.27)
    }
  }
  s.entry(2.126,ivory,p.pane)
  s.canopy(-4.847,5.521,3.172,1.953,0x928782)
  s.box(-4.847,5.521,3.112,3.954,1.96,0x62585a)
  s.face(-4.137,4.137,3.272,3.812,1.974,
    s.mark('g a t e w a y   f i l m   c e n t e r','#edffff'),.921)
  s.box(x-.582,x+.582,3.29,h,.299,0x4d4245)
  const sign=s.art(104,544,(c,w,h)=>{
    fill(c,w,h,'#231921')
    c.shadowBlur=7;c.shadowColor='#ff2430'
    for(const [i,char] of [...'GATEWAY'].entries()){
      print(c,char,w/2,48+i*74,61,57,'#2e1722',bold,'#ff2740')
    }
  })
  s.box(x-.172,x+.172,4.642,h-.15,2.449,0x4c4245,.336)
  s.box(x-.168,x+.168,4.673,h-.206,2.478,0xe72e33,2.434,1.574)
  s.blade(x,4.685,h-.193,.474,2.446,.18,sign,1.447)
  for(let i=0;i<21;i++){
    const y=4.713+(h-4.96)*i/20
    s.box(x-.226,x+.226,y,y+.051,2.657,0x9ca5c1,2.447,.71)
    s.face(x-.19,x+.19,y+.016,y+.057,2.661,0xb5c7ff,1.62)
  }
  const base=s.art(187,89,(c,w,h)=>{
    fill(c,w,h,'#b9ae9e')
    print(c,'FILM CENTER',94,28,163,23,'#251a1d')
    print(c,'COLUMBUS',94,62,135,19,'#251a1d')
  })
  s.box(x-.224,x+.224,3.991,4.693,2.496,0xb8afa2,.288)
  s.blade(x,3.999,4.674,.31,2.502,.229,base,.53)
  for(const q of [-4.569,4.458]){
    s.box(q-.746,q+.746,.655,2.623,.212,dark)
    const poster=s.art(149,198,(c,w,h)=>{
      fill(c,w,h,q<0?'#241d24':'#183f55')
      const primary=q<0?'#e59143':'#5ecbdf'
      c.beginPath();c.arc(w/2,86,52,0,Math.PI*2)
      c.strokeStyle=primary;c.lineWidth=4;c.stroke()
      if(q<0){
        print(c,'THE',w/2,62,37,13,cream,book)
        print(c,'TORPEDO',w/2,89,125,25,cream,book)
        print(c,'ROOM',w/2,117,81,16,cream,book)
        print(c,'C O C K T A I L S',w/2,176,111,10,primary)
      }else{
        print(c,'G',w/2,85,71,66,cream)
        print(c,'NOW SHOWING',w/2,169,124,19,cream)
      }
    })
    s.face(q-.703,q+.703,.714,2.577,.22,poster,1.03)
  }
}

export function arena(s:Shop){
  const {l,r,p,h}=s
  s.wall(0x44373a)
  s.box(l,r,0,3.761,.086,0x574943)
  s.bay(l+.152,-1.082,.205,2.859,p.pane,4,0x544f4b,-.586)
  s.bay(1.088,r-.158,.205,2.859,p.pane,4,0x544f4b,-.614)
  s.entry(1.90,0x816043,p.pane)
  s.bay(l+.18,r-.18,3.852,h-.159,p.pane,10,0x414448,-.587)
  for(let i=0;i<3;i++){
    const y=5.479+i*2.017
    s.box(l+.13,r-.13,y,y+.066,.201,0x424249)
  }
  const image=s.art(173,97,(c,w,h)=>{
    fill(c,w,h,'#1d1a1f')
    print(c,'G',54,48,77,61,'#e6ffff','italic 900 100px Arial')
    print(c,'Λ',118,48,84,61,'#e6ffff','100px Arial')
  })
  s.sign(-3.746,2.925,3.782,1.844,image,1.37)
  s.face(-3.106,-1.644,2.968,3.738,.154,image,1.28)
  s.face(-1.519,3.48,3.003,3.695,.136,s.mark('GAME ARENA','#ddfaff'),1.516)
  s.festoon(l+.16,r-.102,4.43,1.09,28,.53)
  for(const [index,x] of [l+.53,r-1.952].entries()){
    const poster=s.art(111,177,(c,w,h)=>{
      fill(c,w,h,'#101942')
      for(let j=0;j<12;j++){
        c.fillStyle=j%2?'#8f1aa8':'#4eacfe'
        c.beginPath();c.moveTo(0,j*5);c.lineTo(77,80+j*2);c.lineTo(0,j*5+1);c.fill()
      }
      print(c,index?'PLAY':'GAME',w*.5,99,93,26,'#e5faff','italic bold 100px Arial')
      print(c,index?'HERE':'ARENA',w*.5,131,89,23,'#ff86e9')
    })
    s.face(x,x+1.21,.521,2.446,.174,poster,1.053)
  }
}

// https://www.eupouria.com/ and https://locations.doghaus.com/locations/oh/columbus
export function eupouria(s:Shop){
  const {l,r,p}=s
  s.wall(0x353238)
  s.entry(1.643)
  s.roller(1.062,r-.44,3.356,6)
  s.bay(l+.142,-1.082,.224,3.368,p.bar,2)
  s.box(l,r,3.388,4.819,.273,0x322f30)
  const sign=s.art(368,102,(c,w,h)=>{
    print(c,'EUPOURIA',191,h*.5,w*.876,66,'#feffed',bold,'#e5e7dc')
    c.fillStyle=cream
    for(const y of [23,44,63])c.fillRect(5,y,46,10)
  })
  s.face(1.729,r-1.042,3.578,4.671,.293,sign,1.241)
  s.rail(1.051,r-.232)
  s.neon('OPEN',-2.061,1.916,1.06)
  s.canopy(l,r,4.927,.489)
}

export function dog(s:Shop){
  const {l,r,p}=s
  s.wall(0x373031)
  s.bay(l+.199,-1.075,.548,3.134,p.sports,5)
  s.bay(1.044,r-.247,.528,3.137,p.bar,3)
  s.entry(1.872)
  s.canopy(l,r,3.239,1.472)
  const badge=s.art(174,174,(c,w,h)=>{
    c.beginPath();c.arc(w/2,h/2,81,0,Math.PI*2)
    c.fillStyle='#ac1220';c.strokeStyle='#ffc528';c.lineWidth=7;c.fill();c.stroke()
    print(c,'DOG',87,65,89,44,'#ffca38')
    print(c,'HAUS',87,114,119,42,'#ffca38')
  })
  s.face(-4.472,-2.893,3.348,4.914,.189,badge,1.093)
  s.face(-2.655,2.619,3.887,4.648,.154,s.mark('BIERGARTEN'),1.221)
  s.face(-2.599,2.516,3.491,3.838,.147,s.mark('DOGS  •  SAUSAGES  •  BURGERS'),.97)
  s.festoon(l+.422,-1.166,2.809,1.239,16)
  s.rail(l+.349,-1.074)
}

// Tall glazed bookstore end bay at 1598 N High.
export function books(s:Shop){
  const {l,r,p,h}=s
  s.wall(0x998a7d)
  s.entry(1.917,ivory,p.pane)
  s.bay(l+.174,-1.078,.119,2.978,p.pane,2,ivory,-.58)
  s.bay(1.11,r-.154,.121,2.978,p.pane,7,ivory,-.62)
  s.bay(l+.157,r-.17,3.206,h-.28,p.pane,8,ivory,-.32)
  for(const y of [5.129,7.563,9.932]){
    if(y<h-.364)s.box(l+.166,r-.169,y,y+.06,.174,ivory)
  }
  const pennant=s.mark('OHIO','#f2d3bf',book,'#ae1720')
  for(let i=0;i<3;i++){
    const x=1.49+i*2.817
    s.face(x,x+.85,.83,1.79,.161,pennant,.423)
  }
  s.canopy(l,r,3.377,1.529,0xa8212d)
  s.box(l,r,3.21,3.579,1.552,0xb21530,1.418,.391)
  s.face(.74,r-.499,3.246,3.532,1.561,s.mark('THE OHIO STATE UNIVERSITY BOOKSTORE',cream,book),1.02)
  s.box(l+.184,r-.148,3.515,4.486,1.071,0x40383b,.939)
  s.face(l+.211,r-.271,3.56,4.462,1.086,s.mark('BARNES & NOBLE',cream,book),1.231)
}

export function idiot(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  s.box(l+.135,r-.118,0,3.645,.06,dark)
  s.entry(1.316,dark,p.pane)
  s.bay(l+.319,-.822,.478,2.597,p.bar,2)
  s.bay(.851,r-.249,.466,2.584,p.sports,2)
  s.box(l+.12,r-.083,2.655,3.659,.211,dark)
  s.face(l+.52,r-.583,2.791,3.516,.219,s.mark('THE VILLAGE IDIOT','#e3e4d4',book),.754)
  const rusty=s.art(177,163,(c,w,h)=>{
    fill(c,w,h,'#784733')
    for(let i=0;i<116;i++){
      c.fillStyle=i%2?'#c399603d':'#37181855'
      c.fillRect((i*37)%w,(i*101)%h,17,4)
    }
    print(c,'Village',w/2,43,146,56,'#453930',book,cream)
    print(c,'IDIOT',w/2,104,123,43,'#3f3432',book,cream)
    print(c,'BAR & PATIO',w/2,142,98,12,cream,book)
  })
  s.sign(r-.473,2.756,4.205,1.882,rusty,.94)
  s.box(l,r,h-.27,h-.176,.19,0x4b3025)
  s.neon('OPEN',2.24,1.824,1.092)
}

// Chittenden Avenue and the Pearl Street alley.
export function leos(s:Shop){
  const {l,r,p}=s
  s.wall(p.ashlar)
  s.entry(1.362,dark,p.sports)
  s.bay(l+.35,-.876,.793,3.056,p.sports,3)
  s.bay(.896,r-.29,.786,3.067,p.bar,4)
  s.awning(l+.26,r-.25,3.829,3.041,1.157,0x21283c)
  const circle=s.art(191,191,(c,w,h)=>{
    c.beginPath();c.arc(w/2,h/2,87,0,Math.PI*2)
    c.fillStyle='#0e2447';c.strokeStyle='#d3e2e0';c.lineWidth=5;c.fill();c.stroke()
    c.strokeStyle='#c62a39';c.lineWidth=4
    for(const y of [47,113]){c.beginPath();c.moveTo(24,y);c.lineTo(168,y);c.stroke()}
    print(c,'★',94,34,45,25,scarlet)
    print(c,'LEO’S',96,83,146,42,cream,book)
    print(c,'ON THE ALLEY',94,125,101,12,cream,book)
    for(let i=0;i<5;i++){
      c.fillStyle=i%2?'#e8eeeb':'#d12131'
      c.fillRect(66+i*12,136,12,24-Math.min(i,4-i)*6)
    }
  })
  const x=l+.375
  s.blade(x,3.014,4.643,.487,2.116,.116,circle,1.055)
  s.box(x-.073,x+.073,3.811,3.916,1.19,dark)
  s.face(-1.221,1.221,3.794,4.378,.195,s.mark('LEO’S',cream,book,'#16294b'),.813)
  s.neon('OPEN',1.714,2.139,1.259)
}

export function plaza(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  s.bay(l+.437,-1.197,.601,2.858,p.sports,5)
  s.bay(1.209,r-.45,.663,2.859,p.bar,2)
  s.entry(1.789)
  s.rail(l+.236,-1.169)
  s.rail(1.143,r-.269)
  s.canopy(l+.119,r-.127,3.07,1.621)
  s.box(l+.33,r-.27,3.072,3.211,1.508,dark)
  s.box(l+.459,r-.412,3.173,h-.49,1.465,0x614137,1.318)
  s.face(l+.651,r-.654,3.267,h-.566,1.476,s.mark('P L A Z A   M E X I C A N   G R I L L','#f6feff'),1.295)
  s.festoon(l+.466,-.984,2.856,1.381,19)
  s.festoon(.994,r-.455,2.869,1.362,7,.24)
  s.box(l,r,h-.136,h-.052,.24,gold)
  s.neon('OPEN',1.969,1.918,1.136)
}
