import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import type { Glass } from './lighting'
import { type Print, paint, colorHex } from '../shop/print'
import { drinks, fascia, menu, shopLabel, type Stall } from './art'

const ink=0x21232b, steel=0xb1bac4, cream=0xf4efe4
const sides=[-1,1]

function niche(r:Room,w:number,trim:number) {
  r.box(0,1.54,-3.4,w,3.08,.18,trim===cream?0xbdb7ab:0x5a5d61,f.tile)
  r.box(0,3,-1.76,w,.09,3.52,0xb1a899)
  for (const s of sides) {
    r.box(s*(w/2-.068),1.54,-1.655,.132,3.08,3.48,trim)
    r.box(s*(w/2-.08),.08,.112,.16,.16,.074,ink)
    r.box(s*w*.259,2.923,-1.811,1.1,.061,.37,0xfff3d7,f.glow)
  }
  r.box(0,2.753,-.079,w,.6,.326,trim)
  r.box(0,2.445,-.039,w-.25,.032,.24,steel,f.brass)
  r.shadow(0,.28,w*1.26,2.1)
}

let cold: Print | undefined
function chilled() {
  return cold ??= paint(224,40,c=>{
    c.fillStyle='#cd2230'
    c.fillRect(0,0,224,40)
    c.fillStyle='#fff6db'
    c.font='italic bold 28px Georgia'
    c.textAlign='center'
    c.fillText('Cold Drinks',112,29)
  })
}

function coldCase(r:Room,x:number,stock:Print) {
  r.frame(x,0,0,() => {
    r.box(0,1.038,-.21,1.17,2.077,.84,0x232127)
    for (const s of sides) {
      r.panel(stock,s*.28,1.014,.229,.53,1.54)
      r.cyl(s*.509,1.032,.269,.011,.714,steel,f.brass)
      r.box(s*.556,.992,.251,.018,1.585,.017,0xd8eafe,f.glow)
    }
    r.box(0,1.926,.218,1.124,.193,.074,0xc4252a,f.glow)
    r.panel(chilled(),0,1.926,.257,1.103,.184)
    for (let i=0;i<6;i++)r.box(0,.044+i*.028,.218,1.1,.012,.017,0x4f555a,f.brass)
  })
}

function till(r:Room,x:number) {
  r.frame(x,.115,-.083,() => {
    r.box(0,1.044,0,.396,.034,.251,ink)
    r.cyl(0,1.179,0,.031,.298,steel,f.brass)
    r.box(0,1.311,0,.409,.263,.045,ink).rotateX(.135)
    r.box(0,1.31,.024,.374,.214,.008,0x456574,f.glow).rotateX(.135)
    for(let j=0;j<3;j++){
      r.box(-.043,1.361-j*.043,.036-j*.006,.184+j*.03,.008,.003,cream,f.glow)
    }
    r.box(.263,1.092,.227,.127,.083,.186,ink)
    r.box(.263,1.139,.202,.1,.014,.09,0x71acb9,f.glow)
    for(let i=0;i<3;++i)r.box(.263,1.138,.267+i*.02,.086,.008,.011,steel)
  })
}

function well(r:Room,x:number,s:Stall) {
  r.frame(x,.093,0,() => {
    // Glass sneeze guard, angled top rail and a row of recessed ingredient pans.
    r.box(0,1.037,0,2.883,.033,.599,steel,f.brass)
    for (let i=0;i<7;i++){
      const u=(i-3)*.396
      r.box(u,1.057,0,.363,.024,.537,0x40474d)
      const tint=(s.food==='cone'?[0xf2debb,0xb87747,0xe8a994,0xaccd8d,0xf0c3a6,0xa37365,0xf4e6d4]
        :[0x689f31,0xecc87a,0xc95c28,0xf9e3bc,0xab542d,0xe39325,0x86aa26])[i]
      for (let j=0;j<6;j++) {
        const v=(j%2-.5)*.143, z=(Math.floor(j/2)-1)*.158
        r.ball(u+v,1.082+r.t.random()*.033,z,.092,.052,.097,tint)
      }
    }
    for (const u of [-1.45,0,1.45]){
      r.rod(u,1.04,.316,u,1.44,.228,.018,steel,f.brass)
      r.rod(u,1.44,.228,u,1.59,-.084,.017,steel,f.brass)
    }
    r.box(0,1.588,-.085,2.944,.058,.064,steel,f.brass)
    r.box(0,1.563,-.077,2.888,.013,.055,0xfff3c5,f.glow)
    r.box(0,1.444,.228,2.914,.011,.012,0xa5c7ce,f.glow)
  })
}

function bakery(r:Room,x:number,s:Stall) {
  r.frame(x,.102,0,() => {
    for(const u of [-1.3,0,1.3])r.cyl(u,1.344,.253,.009,.619,steel,f.brass)
    for(let j=0;j<2;++j){
      const y=1.083+j*.263
      r.box(0,y,0,2.63,.025,.508,steel,f.brass)
      for(let i=0;i<6;i++){
        const u=(i-2.5)*.409
        const crust=s.food==='pizza'?0xd58034:0xc78a48
        r.box(u,y+.042,0,.355,.062,.39,crust)
        r.box(u,y+.078,0,.334,.018,.361,j?0xf5ca6c:0xefb244)
        for(let k=0;k<6;++k){
          const tint=s.food==='pizza'?(j?0xb33820:0x70682b):0x7b4626
          r.cyl(u+(k%2-.5)*.157,y+.095,(Math.floor(k/2)-1)*.109,.04,.018,tint)
        }
      }
    }
    r.box(0,1.657,0,2.65,.083,.548,steel,f.brass)
    r.box(0,1.611,0,2.58,.014,.489,0xffda8c,f.glow)
  })
}

function blenders(r:Room,x:number) {
  r.frame(x,.08,0,() => {
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.41
      r.box(u,1.117,0,.258,.179,.245,ink)
      r.taper(u,1.398,0,.107,.37,[0xdf7b78,0xe5ae3b,0x82b250,0xcd5557][i],f.polish).rotateX(pi)
      r.cyl(u,1.587,0,.122,.04,ink)
      r.box(u,1.136,.124,.14,.048,.015,0x80d3cb,f.glow)
    }
  })
}

function counter(r: Room,w:number,s:Stall,stock:Print,glass:Glass) {
  const accent=parseInt(s.accent.slice(1),16)
  const trim=s.food==='cone'?0x773435:s.food==='smoothie'?0x318184:0x494442
  niche(r,w,trim)
  r.panel(fascia(s),0,2.75,.092,w-.44,.566)
  const bar=w-1.68
  r.box(.62,.496,.011,bar,.986,.823,cream)
  r.box(.62,.552,.427,bar-.068,.797,.032,s.food==='bowl'?0x93877f:0xa67558,f.timber)
  if (s.wordmark==='MYKONOS GYROS') {
    const meander=paint(600,77,c=>{
      c.fillStyle='#f5eee3'
      c.fillRect(0,0,600,77)
      c.lineWidth=7
      c.strokeStyle='#155099'
      for(let i=0;i<8;i++) {
        const x=i*75
        c.beginPath()
        c.moveTo(x,6);c.lineTo(x+60,6);c.lineTo(x+60,53);c.lineTo(x+27,53)
        c.lineTo(x+27,32);c.lineTo(x+41,32);c.stroke()
      }
      c.fillStyle='#1a4679'
      c.fillRect(0,65,600,7)
    })
    r.panel(meander,.62,.519,.452,bar-.192,.507)
  } else for (let i=0;i<12;i++)r.box(.62+((i+.5)/12-.5)*bar,.548,.451,.018,.779,.017,0x513f39)
  r.box(.62,.896,.455,bar,.082,.041,accent)
  r.box(.62,.073,.41,bar,.146,.052,ink)
  r.box(.62,.997,.021,bar+.064,.058,.932,0xe7e2dc,f.polish)
  r.box(.62,.96,.434,bar,.014,.07,0xffdbaf,f.glow)
  r.block(0,.239,w,.514,false)
  r.mark(0,1.16,Math.min(4.15,w*.51),s.name)
  coldCase(r,-w*.5+.814,stock)
  till(r,bar*.408)
  r.box(.22,1.955,-2.413,w-.83,.922,.147,ink)
  const art=menu(s)
  r.panel(art,.22,1.955,-2.33,w-.94,.851)
  r.box(0,1.302,-2.594,w-.376,.333,.141,accent,f.tile)
  for(const i of [-1,0,1])r.box(.22+i*(w-.94)/4,1.955,-2.321,.036,.869,.013,ink)
  r.box(0,.547,-2.668,w-.48,1.094,.943,0x565862,f.brass)
  r.box(0,1.112,-2.641,w-.39,.056,.993,steel,f.brass)
  for(let i=0;i<11;++i) {
    const u=(i-5)*.229
    r.box(u,1.25,-2.416,.193,.21,.229,[0xf2eee4,0xd1c191,0x91a7b3,accent][i%4])
    r.box(u,1.364,-2.416,.198,.029,.237,ink)
  }
  r.box(-w*.357,1.43,-2.38,.792,.655,.44,0x414246,f.brass)
  r.box(-w*.357,1.375,-2.148,.639,.398,.055,ink)
  for(const i of [-1,0,1])r.cyl(-w*.357+i*.18,1.434,-2.117,.045,.095,steel)
  if(s.food==='nuts'||s.food==='pizza') {
    bakery(r,-.258,s)
    glass.add(r,-.258,1.33,.349,2.63,.564)
  } else if(s.food==='smoothie')blenders(r,.16)
  else {
    well(r,-.178,s)
    glass.add(r,-.178,1.239,.364,2.888,.407,-.222)
    glass.add(r,-.178,1.517,.161,2.888,.343,-1.124)
  }
  for (let j=0;j<3;++j) {
    const x=bar*.207+.133*j
    r.cyl(x,1.161,.044,.053,.266,j===1?cream:accent)
    for(let k=0;k<3;++k)r.cyl(x,1.296-k*.04,.044,.06,.012,cream)
  }
  r.guest(bar*.376,-.668,.085,undefined,true)
  if(s.food==='bowl'||s.food==='sandwich')r.guest(-1.244,-1.63,pi-.162,undefined,true)
  if(s.wordmark==='MYKONOS GYROS'||s.wordmark==='Chicken ’n Eggs'||s.wordmark==='SUBWAY'||s.wordmark==='CHARLEYS'){
    const x=bar*.385-.155
    r.guest(x,1.042,pi+.124)
    r.block(x,1.042,.492,.416)
  }
}

export function restaurants(r:Room,glass:Glass) {
  const stock=drinks()
  function stall(x:number,z:number,yaw:number,w:number,s:Stall) {
    r.frame(x,z,yaw,() => counter(r,w,s,stock,glass))
  }
  // The north wall's paired sandwich signs and the eastern row follow the
  // convention center's public view of the commons from the charging tables.
  stall(-3.5,-18,0,9,{name:'Velvet Café & Ice Cream',wordmark:'Velvet',accent:'#ab1833',food:'cone',menu:['Cones','Sundaes','Shakes','Floats']})
  stall(6.5,-18,0,11,{name:'Subway',wordmark:'SUBWAY',accent:'#067344',food:'sandwich',menu:['Turkey','Italian','Veggie','Steak']})
  stall(12,-13,-pi/2,10,{name:'Fame’s Diner',wordmark:'Fame’s',accent:'#ad2332',food:'sandwich',menu:['Breakfast','Grilled subs','Burgers','Hot dogs']})
  stall(12,-3,-pi/2,10,{name:'Mykonos Gyros',wordmark:'MYKONOS GYROS',accent:'#1b58b5',food:'bowl',menu:['Gyros','Greek salad','Platters','Baklava']})
  stall(12,7,-pi/2,10,{name:'Chicken ’n Eggs',wordmark:'Chicken ’n Eggs',accent:'#b62917',food:'sandwich',menu:['Egg sandwich','Chicken','Tenders','Breakfast']})
  stall(-12,-5,pi/2,10,{name:'Charleys Philly Steaks',wordmark:'CHARLEYS',accent:'#ae2836',food:'sandwich',menu:['Cheesesteak','Chicken','Fries','Lemonade']})
  stall(-12,5,pi/2,10,{name:'Siam Express and Ohio Noodles & Sushi',wordmark:'Siam Express',accent:'#812433',food:'bowl',menu:['Noodles','Rice bowls','Sushi','Soup']})
  stall(-7.5,18,pi,9,{name:'Jet’s Pizza',wordmark:'JET’S PIZZA',accent:'#146243',food:'pizza',menu:['Deep dish','Pepperoni','Cheese','Veggie']})
  stall(1.5,18,pi,9,{name:'JD’s Kitchen',wordmark:'JD’s Kitchen',accent:'#993930',food:'bowl',menu:['Chicken','Fish','Sides','Platters']})
  stall(-18.75,-10,pi,6.5,{name:'Tropical Smoothie Cafe',wordmark:'Tropical Smoothie Cafe',accent:'#127c85',food:'smoothie',menu:['Smoothies','Bowls','Fruit blends','Greens']})
  stall(-25,-10,pi,6,{name:'American Nut Company',wordmark:'American Nut Company',accent:'#87512a',food:'nuts',menu:['Cashews','Almonds','Pecans','Mixed nuts']})
}

/** Patterned window displays suggest the retail bays past the food counters.
 * Only the glass-fronted gallery is part of the walkable public dining area. */
export function marketplace(r:Room,glass:Glass) {
  const hues=[0x345b81,0xa83338,0xe69344,0xf4e1b4,0x6c986b,0xa35483]
  const covers=paint(448,246,c=>{
    for(let i=0;i<48;++i){
      const x=(i%12)*37,y=Math.floor(i/12)*61
      c.fillStyle=colorHex(r.t.pick(hues))
      c.fillRect(x,y,36,60)
      c.fillStyle='#f7dfae'
      c.fillRect(x+2,y+4,31,5)
      c.beginPath()
      c.arc(x+16,y+28,5+r.t.random()*8,0,pi*2)
      c.fillStyle=colorHex(r.t.pick(hues))
      c.fill()
      c.fillStyle='#15152691'
      c.fillRect(x+4,y+48,28,2)
      c.fillRect(x+4,y+52,19,2)
    }
  })
  function shop(title:string,x:number,z:number,w:number,tint:string) {
    r.frame(x,z,z===-10?pi:0,() => {
      niche(r,w,cream)
      r.panel(shopLabel(title,tint),0,2.752,.094,w*.68,.54)
      r.mark(0,1.033,3.627,title)
      r.box(0,.097,.017,w,.194,.131,steel,f.brass)
      glass.add(r,0,1.303,.038,w-.177,2.21)
      // Polished metal rails on tall sliding storefront glazing.
      for(let i=0;i<7;++i)r.box((i/6-.5)*(w-.24),1.28,.035,.041,2.398,.081,steel,f.brass)
      for(const s of sides)r.cyl(.137*s,1.244,.126,.021,.528,steel,f.brass)
      r.block(0,0,w,.211,false)
      if(title==='Heroes & Games'||title==='Nielsen’s'){
        r.panel(covers,0,1.417,-3.281,w-.411,2.11)
        for (const s of sides){
          r.box(s*w*.279,.516,-.684,w*.322,1.032,.926,0xaa885b,f.timber)
          r.panel(covers,s*w*.279,.611,-.208,w*.321,.812)
          for(let i=0;i<9;i++){
            r.box(s*w*.279+(i-4)*.212,1.238,-.65,.167,.425,.33,r.t.pick(hues))
          }
        }
      } else if(title==='Buckeye Connection'){
        for(const [j,y] of [1.06,1.96].entries())for(let i=-3;i<=3;i++) {
          const color=[0xad142d,cream,0x47464a][(i+j+3)%3]
          r.box(i*.837,y,-2.784,.477,.664,.14,color,f.knit)
          r.box(i*.837,y+.179,-2.782,.795,.256,.135,color,f.knit)
          r.box(i*.837,y+.017,-2.704,.21,.124,.026,color===cream?ink:cream)
        }
      } else if(title==='Fresh Look'){
        for(let i=-1;i<=1;i++){
          r.box(i*1.963,1.527,-2.2,1.21,1.644,.084,0x79929e,f.glass)
          r.cyl(i*1.963,.316,-1.362,.068,.603,steel,f.brass)
          r.box(i*1.963,.637,-1.362,.691,.178,.618,ink)
          r.box(i*1.963,.929,-1.065,.654,.543,.151,ink)
        }
      } else {
        for(let i=-1;i<2;++i){
          const u=i*1.71
          r.cyl(u,.717,-1.03,.05,1.283,ink)
          r.rod(u-.281,1.342,-1.03,u+.281,1.342,-1.03,.04,ink)
          r.box(u,.172,-1.01,.624,.117,.513,steel)
          for(const s of sides)r.cyl(u+s*.326,.245,-1.03,.241,.139,ink).rotateZ(pi/2)
        }
      }
    })
  }
  // A solid return separates the two perpendicular banks of counters.
  // The framed directory faces the gallery beside Tropical Smoothie.
  const directory=paint(384,438,c=>{
    c.fillStyle='#152942'
    c.fillRect(0,0,384,438)
    c.fillStyle='#ffffff'
    c.font='bold 29px Arial'
    c.fillText('South Café',25,52)
    c.font='bold 20px Arial'
    c.fillText('& Marketplace',25,77)
    c.fillStyle='#43bad1'
    c.font='bold 15px Arial'
    c.fillText('LEVEL  1',281,74)
    c.fillRect(25,92,334,3)
    for (const [i,line] of ['Velvet Café · Subway','Fame’s Diner · Mykonos Gyros','Chicken ’n Eggs · JD’s Kitchen','Jet’s Pizza · Siam Express','Charleys Philly Steaks','Tropical Smoothie Cafe','American Nut Company'].entries()) {
      c.fillStyle=i<5?'#f4f4ef':'#96e5ef'
      c.font='18px Arial'
      c.fillText(i<5?'←':'→',24,135+33*i)
      c.fillText(line,57,135+33*i,293)
    }
    c.fillStyle='#2095ae'
    c.fillRect(0,370,384,68)
    c.fillStyle='#fff'
    c.font='bold 18px Arial'
    c.fillText('COLUMBUS',24,411)
    c.font='14px Arial'
    c.fillText('CONVENTION CENTER',139,411)
  })
  r.box(-13.75,1.55,-9.962,3.5,3.1,.134,0xdedada)
  r.box(-13.75,1.516,-10.064,1.04,1.217,.071,0x45474d)
  r.panel(directory,-13.75,1.516,-10.107,1.015,1.181,pi)
  shop('Nielsen’s',-32.5,-18,7,'#39573b')
  shop('Heroes & Games',-25.5,-18,7,'#3c3148')
  shop('Buckeye Connection',-18.5,-18,7,'#ab1e35')
  shop('Fresh Look',-11.5,-18,7,'#533743')
  shop('SegAway Tours of Columbus',-32,-10,8,'#193863')
}
