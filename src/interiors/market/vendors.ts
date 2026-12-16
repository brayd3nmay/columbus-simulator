import { blackboard, hanging, marquee } from './graphics'
import { breads, produce, goods, flowers, pendantPlant } from './displays'
import { oak, iron, cream, walnut, type Shell } from './shell'

type Kind='bakery'|'kitchen'|'coffee'|'produce'|'flowers'|'shop'
type Booth=[number,number,string,string,number,Kind]

// The visitor map places north on the right. Here Z points south.
// Stall names follow the Downtown entries at https://northmarket.org/merchants/
const west:Booth[]=[
  [-29.2,-24.4,'Lan Viet','Market',0x317050,'kitchen'],
  [-24.3,-19.9,'Momo Ghar','Nepali dumplings',0xdb5827,'kitchen'],
  [-19.8,-13.4,'Sarefino’s','New York Pizza',0xbd2123,'kitchen'],
  [-13.3,-5.7,'Pastaria','Fresh pasta',0x295b41,'kitchen'],
  [-.3,5.7,'Barrel & Boar','Smokehouse',0x743722,'kitchen'],
  [5.8,11.8,'Flavors of India','Spices & curry',0xb23c23,'kitchen'],
  [11.9,17.8,'Fox’s','Bagel & deli',0x1a496e,'bakery']
]
const east:Booth[]=[
  [-29.1,-22.8,'Firdous','Mediterranean',0x448378,'kitchen'],
  [-22.7,-16.6,'Tajine House','Moroccan food',0xbe4125,'kitchen'],
  [-16.5,-10.2,'American Nut Co.','Freshly roasted',0x674826,'shop'],
  [-10.1,-3.9,'North Market Spices','Herbs & spices',0xcb5e25,'shop'],
  [.85,7.36,'Jeni’s','Splendid Ice Creams',0x8b334e,'coffee'],
  [7.46,17.65,'The Barrel & Bottle','Fine wine & craft beer',0x804223,'shop']
]
const centerEast:Booth[]=[
  [-30.4,-26.1,'Caroline’s','Sandwiches',0x1c5774,'kitchen'],
  [-26,-20.2,'Hubert’s','Polish Kitchen',0x852b22,'kitchen'],
  [-20.1,-14.6,'Hoyo’s Kitchen','Somali cuisine',0x1c7061,'kitchen'],
  [-13.36,-7.77,'Market Blooms','Fresh flowers',0x38624a,'flowers'],
  [-4.88,6.29,'Mini-Super','Produce Bodega',0x206949,'produce'],
  [8.75,14.2,'Holy Crepes','Sweet & savory',0xaa1d19,'kitchen'],
  [16.1,21.2,'Black Radish','Creamery',0x433f46,'shop']
]
const centerWest:Booth[]=[
  [-30.4,-26.1,'COLO','Burger & oyster bar',0x245b6f,'kitchen'],
  [-26,-20.2,'Nida’s','Sushi',0x9c251d,'kitchen'],
  [-20.1,-14.6,'Bubbles','Tea & Juice',0x98284b,'coffee'],
  [-13.36,-7.77,'Market Blooms','Garden & gifts',0x293f2d,'flowers'],
  [-4.88,.37,'Stauf’s','Coffee Roasters',0x573627,'coffee'],
  [.44,6.29,'The Pastry Factory','Handmade sweets',0x8d3823,'bakery'],
  [8.75,11.35,'Green Olive Co.','Olive oils',0x49622b,'shop'],
  [11.42,14.2,'Buckeye Donuts','Bakery',0xa61f31,'bakery'],
  [16.1,21.2,'Satori','Ramen Bar',0x2e3134,'kitchen']
]

function café(b:Shell,w:number,index:number) {
  // Espresso machine, counter POS, cups, and a covered refrigerated display.
  const x=w*.21
  b.box(iron,x,1.21,-.15,.8,.51,.43)
  b.box(0xe2d8c3,x,1.26,.079,.76,.23,.064)
  b.box(0x984721,x,1.25,.112,.38,.094,.011)
  b.box(0xd3d5cc,x,1.52,-.15,.84,.11,.49)
  for(let i=0;i<6;i++)b.cylinder(cream,x+(i-2.5)*.122,1.64,-.166,.056,.117)
  b.box(walnut,-w*.2,1.033,0,w*.36,.09,.55)
  for(let j=0;j<12;j++){
    const c=[0xe8b649,0x914526,0xe6a68e,0xf4f2cf][(j+index)%4]
    b.fruit(c,-w*.2+(j%6-2.5)*.213,1.153,Math.floor(j/6)*.234-.108,.103,.075,.11)
  }
}

function kitchen(b:Shell,w:number,index:number) {
  b.box(0x9d988a,w*.22,1.2,-2.6,w*.39,.98,.72)
  b.box(0x4c4e52,w*.22,2.34,-2.36,w*.41,.57,1.31)
  b.box(0x939699,w*.22,2.15,-2.33,w*.42,.12,1.42)
  b.box(cream,w*.22,2.05,-1.89,w*.34,.05,.05,b.lamp)
  b.box(iron,-w*.18,1.07,.01,w*.44,.21,.65)
  b.box(0xd69c68,-w*.18,1.19,0,w*.455,.057,.7)
  for(let k=0;k<5;k++) {
    const x=-w*.18+(k-2)*w*.08
    b.cylinder(cream,x,1.31,0,.152,.157)
    b.fruit([0xc64828,0xe6c544,0x78742e][(k+index)%3],x,1.4,0,.135,.048,.133)
  }
}

const dishes={
  kitchen:['House special','Market bowl','Lunch plate','Seasonal side','Iced tea'],
  coffee:['Cortado','Espresso','Oat latte','Cold brew','Chai'],
  bakery:['Fresh bread','Croissant','Morning bun','Cookies','Sourdough'],
  shop:['Small jar','Market blend','Gift box','House blend','Sampler'],
  flowers:['Bouquet','Rose bunch','Orchids','Sunflowers','Fresh herbs'],
  produce:['Apples','Spring greens','Oranges','Tomatoes','Herbs']
}

function booth(b:Shell,spec:Booth,index:number,board:ReturnType<typeof blackboard>) {
  const [lo,hi,title,subtitle,tone,kind]=spec
  const w=hi-lo-.058
  const deep=kind==='produce'||kind==='flowers'
  const type=index%4
  const trim=type===0?walnut:type===1?oak:iron
  const h=3.05+.14*(index%3)
  b.block(0,-1.72,w,4.05)
  b.spot(0,0,-.1,w*1.45,2.73)
  b.box(index%3?0xbcac93:0xe6d7b9,0,1.65,-3.53,w,3.31,.19)
  b.box(iron,0,h+.42,-1.53,w,.12,4.04)
  b.box(trim,0,h-.36,-1.54,w-.27,.083,3.91)
  b.box(cream,0,h-.44,-.58,w-.51,.06,.10,b.lamp)
  b.box(cream,0,h-.44,-2.72,w-.36,.06,.09,b.lamp)
  for(const side of [-1,1]){
    const x=side*(w/2-.088)
    b.box(trim,x,1.65,-.17,.14,3.3,.15)
    b.box(iron,x,.23,-.17,.19,.46,.21)
    b.box(trim,x,.68,-1.94,.129,1.36,3.38)
    b.box(trim,x,h-.2,-1.89,.129,.38,3.36)
  }

  if(!deep) {
    b.box(trim,0,.44,-.24,w-.08,.83,.92)
    b.box(tone,0,.51,.225,w-.16,.69,.05)
    b.box(0x282122,0,.083,.21,w-.06,.13,.103)
    b.box(index%2===1?0xf1d9be:oak,0,.915,-.128,w+.07,.128,1.13)
    const n=Math.floor(w/.19)
    for(let i=0;i<n;i++)b.box(trim,(i+.5-n/2)*.19,.476,.27,.029,.663,.023)
    b.box(walnut,0,.58,-2.98,w-.17,1.17,.89)
    b.box(oak,0,1.22,-2.98,w-.08,.11,.98)
    for(let i=0;i<3;i++)b.box(0x635547,0,.31+.34*i,-2.519,w-.29,.019,.024)
    if(kind==='bakery')b.place(-.36,0,.055,0,()=>breads(b,w*.73))
    if(kind==='coffee')café(b,w,index)
    if(kind==='kitchen')kitchen(b,w,index)
    if(kind==='shop'||kind==='bakery')goods(b,w*.92,index)
    if(kind==='shop'){
      const spread=Math.min(w*.49,3)
      b.box(walnut,-.33,1.06,0,spread+.14,.14,.63)
      for(let j=0;j<7;j++){
        const x=(j-3)*spread/7-.33
        b.box(oak,x,1.15,.04,spread/7-.018,.14,.48)
        b.fruit([0xcc4316,0xe49207,0x937933,0xbc3321,0x694530,0xedaf4a,0x727530][(j+index)%7],
          x,1.203,.04,spread/13.7,.133,.241)
        b.box(cream,x,1.15,.283,.19,.072,.019)
      }
    }
    const pos=w*.409
    b.cylinder(iron,pos,1.132,.045,.04,.316)
    b.box(iron,pos,1.305,.05,.372,.236,.046,b.matte,0,-.24)
    b.box(0xaebdb8,pos,1.314,.078,.324,.174,.019,b.lamp,0,-.24)
  }else if(kind==='produce')produce(b,w)
  else flowers(b,w)

  b.box(walnut,-w*.26,1.93,-2.31,1.36,1.52,.08)
  b.sign(board,-w*.26,1.93,-2.261,1.24,1.43)
  if(kind==='produce'||kind==='shop') {
    b.box(walnut,w*.32,.57,.77,.822,1.14,.064)
    b.sign(board,w*.32,.588,.811,.735,1.02)
    b.block(w*.32,.77,.84,.29)
    b.spot(w*.32,0,.74,1.5,.55)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*w*.30
    b.cylinder(iron,x,h-.657,.04,.018,.64)
    b.cylinder(tone,x,h-.988,.04,.143,.131)
    b.cylinder(0xffdc8c,x,h-1.057,.04,.127,.053,b.lamp)
    b.glow(x,h-1.097,.04,.82)
  }
  const placard=marquee(title,subtitle,tone,index)
  const width=Math.min(4.23,w*.91)
  b.box(trim,0,h,.14,w,.864,.44)
  b.sign(placard,0,h,.368,width,.836)
  if(deep||index%2===1) {
    pendantPlant(b,-w*.38,h-.33,.58)
    pendantPlant(b,w*.38,h-.33,.58)
  }

  // Projecting double-sided shop signs readable along either direction of the aisles.
  const sign=hanging(subtitle,tone,index)
  const px=w*.34
  b.box(iron,px,h+.47,.825,.073,.083,1.71)
  b.box(iron,px,h-.104,1.119,.09,1.14,1.32)
  for(const s of [-1,1])b.sign(sign,px+s*.052,h-.103,1.119,1.264,1.088,s*Math.PI/2)
}

export function vendors(b:Shell) {
  let index=0
  const boards=new Map<Kind,ReturnType<typeof blackboard>>()
  function stall(spec:Booth) {
    const kind=spec[5]
    let board=boards.get(kind)
    if(!board)boards.set(kind,board=blackboard('Today’s picks',dishes[kind]))
    booth(b,spec,index++,board)
  }
  for(const side of [-1,1]){
    for(const center of [true,false]){
      const list=center?(side===1?centerEast:centerWest):(side===1?east:west)
      for(const spec of list){
        const z=(spec[0]+spec[1])*.5
        b.place(side*(center?4.81:9.86),0,z,side*(center?1:-1)*Math.PI/2,()=>stall(spec))
      }
    }
  }

  const ends:Booth[]=[
    [-12.9,-4.65,'Marlow’s','Cheesesteaks',0x23744c,'kitchen'],
    [-4.54,4.55,'North Market','Butchery',0x952e2a,'kitchen'],
    [4.64,13.02,'Brezel','Handmade pretzels',0x9c3418,'bakery'],
    [-11.6,-2.13,'Dos Hermanos','Mexican street food',0xa6381b,'kitchen'],
    [-2.06,8.95,'Littleton’s','Market Bakery',0x2e5952,'bakery']
  ]
  ends.forEach((spec,i)=>{
    const north=i<3
    b.place((spec[0]+spec[1])/2,0,north?-34.59:34.59,north?0:Math.PI,()=>stall(spec))
  })
  // Close center back-of-house volumes at both ends of each island.
  for(const [a,d] of [[-30.4,-14.6],[-13.36,-7.77],[-4.88,6.29],[8.75,14.2],[16.1,21.2]]){
    b.block(0,(a+d)/2,3.2,d-a)
    b.box(walnut,0,1.52,(a+d)/2,3.17,3.04,d-a)
    b.box(iron,0,3.101,(a+d)/2,3.28,.12,d-a+.06)
    for(const end of [a,d]){
      b.box(0xb58b5c,0,1.31,end,2.9,2.53,.093)
      for(let j=-4;j<=4;j++)b.box(oak,j*.3,1.31,end,.04,2.55,.127)
    }
  }
}
