import { print } from '../campusShops/glass'
import { type Shop, dark, cream, scarlet, book, bold, black, ivory, steel, fill, script } from './shop'

// www.oldnortharcade.com/columbus and the December 2024 Business First
// street photograph show the two neon panels under the black awning.
export function arcade(s:Shop){
  const {p,l,r,h}=s
  s.wall(0x797583)
  for(let y=.12;y<h;y+=.119)s.face(l,r,y,y+.009,.049,0x454753)
  s.bay(l+.29,-.709,.76,2.713,p.pane,1)
  s.bay(.702,r-.29,.76,2.713,p.pane,1)
  s.entry(1.174)
  s.awning(l+.156,r-.16,3.285,2.743,1.22,dark)
  const name=s.mark('OLD NORTH ARCADE','#3b3033',bold,'#b68f7f')
  s.box(l+.44,r-.44,3.359,h-.183,.209,0x473930)
  s.face(l+.496,r-.496,3.402,h-.221,.216,name,.62)
  const neon=s.art(216,142,(c,w,h)=>{
    fill(c,w,h,black)
    c.shadowBlur=7;c.shadowColor=c.strokeStyle='#e5252e'
    c.lineWidth=4;c.beginPath();c.roundRect(11,17,w-22,57,22);c.stroke()
    print(c,'NORTH ARCADE',108,46,162,21,'#ffd6bd','100px Arial','#ed1321')
    c.shadowColor='#cbffdc'
    print(c,'ENTERTAINMENT',108,91,192,16,'#e5ffe6','100px Arial')
    print(c,'SYSTEM',108,118,101,18,'#e5ffe6','100px Arial')
  })
  s.face(l+.421,-.865,.992,2.29,.133,neon,1.55)
  const game=s.art(160,148,(c,w,h)=>{
    fill(c,w,h,black)
    c.strokeStyle=c.shadowColor='#c1f2f7';c.shadowBlur=8
    c.lineWidth=4.3
    for(const t of [-1,0,1]){
      c.beginPath()
      c.moveTo(80+t*12,11);c.quadraticCurveTo(80+t*11,96,80+t*57,106);c.stroke()
    }
    print(c,'C O L U M B U S',80,127,121,12,cream)
  })
  s.face(1.015,r-.598,.925,2.482,.14,game,1.42)
  for(const x of [l+.932,r-.932]){
    s.box(x-.03,x+.03,h-.111,h-.039,.814,dark)
    s.box(x-.123,x+.123,h-.2,h-.092,.868,dark,.654)
    s.face(x-.086,x+.086,h-.22,h-.198,.852,0xffe4a3,2.34)
  }
}

// https://www.dirtydungarees.com/contact
export function laundry(s:Shop){
  const {l,r,p,h}=s
  s.wall(0xadaeb2)
  const wash=s.art(384,157,(c,w,h)=>{
    fill(c,w,h,'#51493e')
    c.fillStyle='#ecd2a5';c.fillRect(0,6,w,74)
    for(let i=0;i<9;i++){
      const x=i*46
      c.fillStyle='#212125';c.fillRect(x+3,76,44,65)
      c.fillStyle='#a9aaa8';c.fillRect(x+6,79,38,54)
      c.fillStyle='#424349';c.fillRect(x+19,84,21,6)
      c.fillStyle='#701b1f';c.fillRect(x+10,84,6,5)
      c.beginPath();c.arc(x+25,111,14,0,Math.PI*2)
      c.fillStyle='#303039';c.fill()
      c.strokeStyle='#f6f4e7';c.lineWidth=2;c.stroke()
      c.fillStyle='#847868';c.fillRect(x+3,9,4,66)
    }
    for(let i=0;i<4;i++){
      c.fillStyle='#fff8cf';c.fillRect(4+i*96,19,72,6)
    }
  })
  for(const [a,b] of [[l+.213,l+3.64],[l+3.72,-.882],[.88,r-.138]]){
    s.bay(a,b,.263,2.624,p.pane,2,0x9b9e9c,-.36)
    s.face(a+.065,b-.077,.347,2.514,.118,wash,-.73)
  }
  s.entry(1.42,0x92939b,p.pane)
  const sign=s.art(509,116,(c,w,_h)=>{
    c.fillStyle='#eee2bf';c.fillRect(2,24,w-4,73)
    print(c,'Dirty Dungarees',110,58,189,43,black,script)
    print(c,'Dry Cleaning',405,45,128,22,'#780e1b',book)
    print(c,'Coin Laundry & Pub',405,76,174,18,'#780e1b',book)
    c.beginPath();c.arc(258,58,54,0,Math.PI*2);c.fillStyle=black;c.fill()
    c.beginPath();c.arc(258,58,47,0,Math.PI*2);c.fillStyle='#ebd5a8';c.fill()
    print(c,'DD',258,56,67,41,'#563041',book)
    print(c,'PUB',258,86,31,10,black)
  })
  s.face(s.mid-3.57,s.mid+3.57,h-1.12,h+.248,.206,sign,.82)
  s.face(-.464,.464,1.809,2.21,.193,p.open,1.51)
  for(let i=0;i<=44;i++){
    const x=l+s.w*i/44
    s.face(x-.034,x+.034,h-.035,h+.026,.091,[0xff423e,0x50d7ed,0xffb452,0xb7f180][i%4],2.64)
  }
}

export function jack(s:Shop){
  const {p,h,l,r}=s
  s.wall(p.brick)
  s.bay(l+.351,-.83,.357,2.735,p.bakery,2)
  s.entry(1.375,dark,p.bakery)
  s.bay(.825,r-.237,.371,2.735,p.bakery,2)
  s.awning(l+.057,r-.093,3.837,2.865,1.319,0x0d6871,.274)
  s.face(-1.604,1.604,2.623,2.828,1.327,s.mark('JACK & BENNY’S',cream,book),1.01)
  s.box(l,r,h-.393,h-.227,.156,0x463539)
  const glass=s.art(218,167,(c,w)=>{
    print(c,'Jack',w*.5,32,88,40,cream,book,black)
    print(c,'&',w*.5,74,21,22,cream,book,black)
    print(c,'Benny’s',w*.5,107,154,42,cream,book,black)
    print(c,'Breakfast Served All Day',w*.5,151,197,12,cream,book,black)
  })
  s.face(1.074,3.422,.574,2.473,.164,glass,.67)
  for(let y=.641;y<2.486;y+=.104)s.face(3.761,r-.273,y,y+.019,.154,0xccc7b3,.28)
  s.neon('OPEN',-1.666,1.94,.936)
}

// https://www.thebluedanubehigh.com/ April 2025 reopening, including
// the blue vertical panelling and the cantilevered liquor marquee.
export function dube(s:Shop){
  const {l,r,h,p}=s
  const blue=0x1062b9,light=0x4389d0
  s.wall(p.brick)
  s.box(l,r,0,3.62,.061,blue,.01,.24)
  for(let x=l+.109;x<r;x+=.18)s.face(x,x+.014,.04,3.48,.067,0x0b427c,.18)
  for(const [a,b] of [[l+.41,-6.905],[-6.542,-4.853],[-4.487,-2.946],[-2.539,-.991],[.876,2.854]]){
    s.bay(a,b,1.02,2.987,p.bar,1,dark,-.73)
    s.box(a-.042,b+.038,3.005,3.073,.18,blue)
  }
  s.entry(1.231,0x12457c)
  s.box(l,r,h-.202,h,.122,0x66352c)
  s.box(l,.868,3.29,4.035,.254,light,.06,.51)
  const title=s.mark('BLUE DANUBE RESTAURANT','#f2f3ee',book)
  s.face(l+.163,-.706,3.375,3.959,.26,title,.92)
  s.box(.435,r,3.229,4.111,1.796,light,.059,.59)
  const liquor=s.mark('LIQUOR',cream,book)
  s.face(.492,r-.051,3.374,3.946,1.808,liquor,1.08)
  s.blade(r-.049,3.421,3.879,.154,1.711,.055,liquor,1.039)
  s.neon('OPEN',-1.764,1.823,.904)
}

// https://www.universitydistrict.org/good-ud/dicksden
export function den(s:Shop){
  const {p,l,r,h}=s
  s.wall(p.tan)
  for(const x of [l+1.99,r-2.31]){
    s.bay(x-1.125,x+1.125,4.118,h-1.239,p.pane,2,ivory,-.26)
    s.box(x-1.26,x+1.26,h-1.257,h-1.17,.173,0xc39157)
  }
  s.box(l,r,0,3.274,.067,0x353333)
  s.bay(l+.235,-.87,.861,2.589,p.bar,3)
  s.bay(.862,r-.143,.861,2.589,p.bar,1)
  s.entry(1.195,dark,p.pane)
  s.box(l,r,2.606,3.509,.194,0x9e9992)
  s.box(l,r,3.49,3.568,.307,0x452b23)
  s.box(l,r,3.498,3.529,.31,0xe72026,.874)
  s.neon('LIVE MUSIC',-1.952,1.69,1.463)
  s.neon('WHY NOT?',2.026,1.718,1.648)
  const shield=s.art(188,228,(c,w,h)=>{
    c.beginPath()
    c.moveTo(5,5);c.lineTo(w-5,5);c.lineTo(w-7,118)
    c.quadraticCurveTo(w-7,176,w/2,h-6);c.quadraticCurveTo(7,176,7,118)
    c.closePath();c.fillStyle='#2d2220';c.fill()
    c.strokeStyle='#d9c7a6';c.lineWidth=5;c.stroke()
    print(c,'The',w/2,27,40,17,cream,book)
    print(c,'One and Only',w/2,51,132,17,cream,book)
    print(c,'DICK’S',w/2,86,122,26,cream)
    print(c,'DEN',w/2,118,84,25,cream)
    print(c,'?',w/2,167,46,52,'#ffdb76')
  })
  const x=l+1.49
  s.box(x-.057,x+.057,4.689,4.799,2.07,dark)
  for(const d of [.57,1.707])s.box(x-.019,x+.019,4.36,4.75,d+.039,dark,d)
  s.blade(x,2.741,4.517,.293,1.89,.039,shield,1.09)
  s.face(l+.496,l+2.052,1.151,1.76,.168,s.mark("DICK’S DEN",'#f0c27b',book),.81)
}

// https://kafekerouac.com/ and the Lantern's January 2022 shop photograph
export function kerouac(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  s.bay(l+.274,-.714,.136,2.881,p.bar,2,dark,-.54)
  s.bay(.671,r-.274,.136,2.881,p.bar,2,dark,-.53)
  s.entry(1.192)
  for(const x of [-2.206,-.52]){
    s.bay(x-.584,x+.584,h-2.924,h-.617,p.pane,2,ivory,-.24)
    s.box(x-.549,x+.549,h-1.897,h-1.823,.173,ivory)
  }
  const x=1.595
  s.box(x-.948,x+.948,3.808,h-.525,.642,0xd0b99a)
  s.face(x-.801,x+.801,4.025,h-.678,.653,0xf1d9af)
  s.face(x-.769,x+.769,h-2.746,h-.914,.683,p.pane,-.35)
  s.box(x-.044,x+.044,h-2.874,h-.883,.729,ivory,.651)
  s.box(x-.822,x+.822,h-1.853,h-1.753,.739,ivory,.664)
  s.box(x-1.07,x+1.07,h-.573,h-.405,.804,0x6c5d50)
  const badge=s.art(183,183,(c,w,h)=>{
    c.fillStyle='#bb343a';c.beginPath();c.arc(w/2,h/2,87,0,2*Math.PI);c.fill()
    c.strokeStyle='#271d20';c.lineWidth=6;c.stroke()
    print(c,'K',123,91,92,126,'#e5e2ce',book,black)
    c.translate(176,0);c.scale(-1,1)
    print(c,'K',124,91,92,126,'#e5e2ce',book,black)
  })
  s.face(l+.177,l+1.589,3.394,4.805,.124,badge,.614)
  const copy=s.art(152,135,(c,w)=>{
    for(const [i,txt] of ['Coffee','House','& Bar'].entries())print(c,txt,w/2,24+43*i,132-i*8,32,cream,bold,'#512722')
  })
  s.face(-2.483,-1.387,1.894,2.821,.163,copy,.88)
  s.face(-1.626,-.786,.923,1.251,.153,p.open,1.32)
  const poster=s.art(147,171,(c,w,h)=>{
    fill(c,w,h,'#ead9b5')
    print(c,'KAFE KEROUAC',w/2,18,126,15,black)
    print(c,'OPEN',w/2,61,121,50,scarlet)
    print(c,'MIC',w/2,114,93,45,black)
    print(c,'2250 N HIGH',w/2,154,94,11,black)
  })
  s.face(.83,1.185,1.332,1.738,.138,poster,.47)
  s.face(l+.372,l+.954,1.054,1.711,.15,poster,.38)
  // Planter under the painted window, against the existing brick sill.
  s.box(l+.267,-1.12,0,.544,.299,0x725846)
  for(let u=l+.296;u< -1.18;u+=.097)s.face(u,u+.015,.014,.547,.302,0x46332c)
  s.box(l+.23,-1.08,.498,.561,.335,0x957451)
}

export function spacebar(s:Shop){
  const {l,r,p,h}=s
  s.wall(0x3b383c)
  for(let x=l+.11;x<r;x+=.338)s.face(x,x+.017,.039,3.073,.058,0x292830)
  s.entry(1.256,dark,p.pane,true)
  for(const x of [-6.486,-3.271,2.684,5.322]){
    s.bay(x-.514,x+.514,.966,2.609,p.bar,1)
    s.face(x-.471,x+.471,1.044,2.463,.124,0x241d25)
  }
  s.awning(l+.1,r-.11,3.789,2.942,1.21,dark,.219)
  const marquee=s.art(248,237,(c,w,h)=>{
    fill(c,w,h,black)
    c.fillStyle='#dfd5ad';c.beginPath();c.arc(w/2,58,39,0,2*Math.PI);c.fill()
    print(c,'SPACEBAR',w/2,56,196,25,cream,'italic 900 100px Arial',black)
    c.fillStyle='#eee7d1';c.fillRect(6,113,w-12,h-119)
    for(const [i,txt] of ['2590 N HIGH','LIVE MUSIC','COLUMBUS OH'].entries()){
      print(c,txt,124,135+37*i,153,22,black,'bold 100px monospace')
      c.fillStyle='#4d4643';c.fillRect(6,117+37*i,w-12,1)
    }
  })
  s.sign(-4.663,3.54,5.293,2.891,marquee,1.218,.994)
  s.face(-2.137,2.137,3.858,h-.125,.156,s.mark('SPACEBAR',cream,'bold italic 100px Arial'),1.123)
  s.neon('LIVE',2.693,1.84,.83)
  s.box(l,r,h-.13,h,.19,steel)
}
