import { finish as f } from '../shop/light'
import { pi } from '../shop/room'
import { brass, charcoal, sides, steel } from '../shop/theme'
import { drink, plant } from '../shop/wares'
import { iron, loft, milk, oak, stone, walnut, type Taproom } from './plan'
import { board, sign, prints } from './art'

const leather=0xc96933

export function stool(r:Taproom,x:number,z:number,y=0,yaw=0,busy=false,swivel=false){
  r.frame(x,z,yaw,()=>{
    r.solid(0,0,.399,.404,y,busy?.284:.198)
    r.shadow(0,0,1.172,.943,y+.012)
    if(swivel){
      r.cyl(0,y+.061,0,.221,.048,steel,f.brass)
      r.taper(0,y+.106,0,.198,.062,steel,f.brass)
      r.cyl(0,y+.402,0,.045,.644,steel,f.brass)
      r.ring(0,y+.27,.057,.175,steel,f.brass).rotateX(pi/2)
      r.cyl(0,y+.672,0,.158,.039,iron)
    }else {
      for(const i of sides)for(const j of sides){
        r.rod(.157*i,y+.026,.157*j,.114*i,y+.705,.114*j,.018,iron,f.brass)
        r.cyl(.157*i,y+.026,.157*j,.023,.041,charcoal)
      }
      for(const s of sides) {
        r.rod(-.14,y+.256,.14*s,.14,y+.256,.14*s,.014,steel,f.brass)
        r.rod(.14*s,y+.256,-.14,.14*s,y+.256,.14,.014,iron,f.brass)
      }
    }
    r.cyl(0,y+.707,0,.183,.051,0x6c3b27)
    r.cyl(0,y+.752,0,.201,.088,leather,f.polish)
    r.ball(0,y+.785,0,.207,.041,.207,leather,f.polish)
    if(busy)r.guest(0,0,0,y+.802)
  })
}

function highTable(r:Taproom,x:number,z:number,y:number,busy:boolean,round=false){
  r.shadow(x,z,1.59,1.22,y+.011)
  r.solid(x,z,.808,.751,y)
  if(round){
    r.cyl(x,y+1.023,z,.472,.063,stone,f.polish)
  }else{
    r.cyl(x,y+.029,z,.235,.058,iron)
    r.cyl(x,y+.535,z,.047,1.001,iron)
    r.box(x,y+.975,z,.531,.05,.538,iron)
    r.box(x,y+1.025,z,.771,.054,.743,0x25272b,f.polish)
    r.box(x,y+1.032,z,.157,.048,.746,0xe6c191,f.timber)
  }
  for(const s of sides){
    stool(r,x+s*.763,z,y,-s*pi/2,busy)
    if(busy)drink(r,x+s*.227,y+1.059,z+.045*s,s===1?'soda':'pint')
  }
}

function booth(r:Taproom,n:number,art:ReturnType<typeof prints>,y=0) {
  const w=n*1.789
  r.box(0,y+.229,.397,w,.45,.723,walnut,f.timber)
  r.solid(0,.397,w,.728,y)
  for(let i=0;i<n*6;i++){
    const x=(i+.5)*w/(n*6)-w/2
    r.rounded(x,y+.925,.155,.301,1.05,.19,0xac5229).rotateX(-.113)
    r.rounded(x,y+.452,.451,.303,.143,.568,leather)
  }
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*1.789
    r.box(x,y+2.224,.047,.827,1.037,.094,walnut,f.timber)
    r.panel(art[j%2],x,y+2.224,.096,.747,.957)
    r.box(x,y+.775,.951,1.178,.064,.717,stone,f.polish)
    r.cyl(x,y+.386,.952,.052,.742,iron)
    r.cyl(x,y+.029,.954,.239,.049,iron)
    r.solid(x,.954,1.182,.721,y)
    r.shadow(x,.819,2.19,1.95,y+.012)
    if(j%2===0) {
      r.guest(x+.21,.53,.161,y+.511)
      drink(r,x+.251,y+.811,.877,j%3?'cup':'pint')
      drink(r,x-.357,y+.811,1.077,'soda')
    }
    r.box(x-.517,y+.931,.793,.119,.234,.122,steel,f.brass)
    r.box(x-.517,y+.983,.861,.097,.078,.015,milk)
  }
}

function mezzanine(r:Taproom,art:ReturnType<typeof prints>){
  // Fixed rail, tall oak tables looking down over the bar and twin decks.
  const y=loft
  r.box(-.783,y+.92,-1.268,8.674,.085,.305,oak,f.timber)
  r.solid(-.783,-1.268,8.674,.305,y)
  for(let i=0;i<4;i++){
    const x=-4.416+i*2.473
    r.box(x,y+.949,-1.798,.793,.082,1.178,oak,f.timber)
    for(const s of sides){
      r.box(x+s*.315,y+.469,-2.242,.052,.927,.051,iron)
      stool(r,x+s*.677,-1.824,y,-s*pi/2,i===1)
    }
    r.solid(x,-1.798,.792,1.18,y)
    if(i===1)drink(r,x-.151,y+.992,-1.894,'pint')
  }
  r.frame(10.25,2.656,-pi/2,()=>booth(r,3,art,y))
  highTable(r,6.398,3.375,y,true)
  highTable(r,6.398,1.392,y,false)
  r.frame(-10.254,-2.366,pi/2,()=>booth(r,3,art,y))
  r.frame(-8.854,2.452,pi/2,()=>{
    r.solid(0,-.327,3.953,1.74,y)
    r.box(0,y+.484,0,2.217,.937,.727,walnut,f.timber)
    r.box(0,y+.981,0,2.326,.073,.791,charcoal)
    r.box(0,y+1.076,0,1.83,.121,.619,iron,f.brass)
    sign(r,0,y+.517,.374,1.864,.455,'ETHYL  &  TANK','#24332e','#ffc887')
    r.guest(-.031,-.801,0,undefined,false,y)
    for(const s of sides){
      const x=s*.562
      r.cyl(x,y+1.147,0,.259,.06,steel,f.brass)
      r.cyl(x,y+1.183,0,.237,.023,charcoal)
      r.cyl(x,y+1.198,0,.068,.012,0xf56742,f.glow)
      for(let j=0;j<7;j++){
        r.box(s*.159,y+1.146,-.25+j*.073,.094,.027,.03,j%3?0x6bbfc9:0xc64334,f.glow)
      }
      const xx=s*1.4
      r.cyl(xx,y+.656,0,.035,1.32,iron)
      r.cyl(xx,y+.066,0,.28,.125,iron)
      r.rounded(xx,y+1.755,0,.544,.937,.42,charcoal)
      for(const j of sides){
        r.cyl(xx,y+1.761+j*.215,.216,.184,.048,iron).rotateX(pi/2)
        r.cyl(xx,y+1.761+j*.215,.247,.09,.024,0x131418).rotateX(pi/2)
      }
    }
  })
  r.frame(-10.26,2.396,pi/2,()=>board(r,0,y+2.264,.097,1.854,'Thirteenth',['COLUMBUS  •  OH','VINYL NIGHTS','LIVE SETS','LOCAL MUSIC','EST. 2014']))
}

export function seating(r:Taproom){
  const art=prints()
  highTable(r,-3.36,2.41,0,false,true)
  highTable(r,1.27,2.41,0,false,true)
  highTable(r,-1.068,1.167,0,true)
  for(const x of [-4.5,-.64,7.21]){
    r.box(x,1.014,5.481,2.869,.066,.473,stone,f.polish)
    r.solid(x,5.481,2.871,.479)
    for(const s of sides)r.box(x+s*.947,.496,5.461,.054,.987,.053,iron)
    for(let i=-1;i<=1;i++){
      stool(r,x+.863*i,4.881,0,0,x===-.64&&i===1)
    }
  }
  r.frame(-10.268,.011,pi/2,()=>booth(r,5,art))
  r.frame(10.268,-2.778,-pi/2,()=>booth(r,3,art))
  r.frame(7.88,-5.49,0,()=>board(r,0,2.091,.06,1.591,'Brunch',['BREAKFAST TACOS','FRENCH TOAST','PANCAKES','CHICKEN & WAFFLES','EGGS YOUR WAY','COFFEE & TEA']))
  r.frame(7.849,-.064,pi,()=>{
    r.box(0,1.71,0,4.891,3.428,.136,0xe0cc99,f.tile)
    r.solid(0,0,4.891,.136)
    r.box(0,1.125,.247,4.893,.084,.442,stone,f.polish)
    r.solid(0,.247,4.893,.442)
    for(let i=-2;i<=2;i++)stool(r,i*.834,.887,0,pi,i===-1)
  })
  plant(r,-9.844,5.229,0,.863)
  plant(r,-9.797,-5.094,0,.885)
  r.solid(-9.797,-5.094,.691,.67)
  r.solid(-9.844,5.229,.67,.67)
  {
    const x=3.47
    r.box(x,1.013,-3.661,.759,2.016,.126,walnut,f.timber)
    r.box(x,1.359,-3.587,.588,1.088,.053,0xeed5a4,f.glass)
    r.box(x,1.046,-3.536,.562,.052,.065,brass,f.brass)
    r.box(x,2.053,-3.657,.848,.071,.154,walnut,f.timber)
    sign(r,x,1.54,-3.546,.431,.102,'STAFF')
    r.solid(x,-3.578,.791,.103)
  }
  mezzanine(r,art)
}
