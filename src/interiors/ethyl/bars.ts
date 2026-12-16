import { screenWall } from './screens'
import { finish as f } from '../shop/light'
import { pi } from '../shop/room'
import { television } from '../shop/screen'
import { brass, charcoal, sides, steel } from '../shop/theme'
import { bottle, drink, pastry, register } from '../shop/wares'
import { board, neon, sign } from './art'
import { iron, loft, milk, sage, stone, walnut, type Taproom } from './plan'
import { stool } from './seating'

function taps(r:Taproom,x:number,y:number,z:number,n:number){
  r.box(x,y+.134,z+.278,n*.138+.06,.042,.327,steel,f.brass)
  r.box(x,y+.158,z+.278,n*.138,.011,.3,charcoal)
  for(let i=0;i<n;i++){
    const dx=x+(i-(n-1)/2)*.138
    for(let j=-2;j<3;j++)r.box(dx+j*.024,y+.165,z+.28,.008,.006,.27,steel,f.brass)
    r.rod(dx,y+.572,z+.036,dx,y+.572,z+.279,.024,steel,f.brass)
    r.cyl(dx,y+.574,z+.24,.028,.123,steel,f.brass)
    r.cyl(dx,y+.509,z+.263,.016,.06,steel,f.brass)
    const tint=[0x2f8b71,0xeb6825,0xe0ab5d,0xa22f32,0x4584ad,0x1f2023,0xf0d741][i%7]
    const h=.191+(i%3)*.033
    r.taper(dx,y+.616+h/2,z+.242,.038,h,tint,f.polish).rotateX(pi)
    r.cyl(dx,y+.62+h,z+.242,.036,.017,brass,f.brass)
    r.box(dx,y+.56+h,z+.271,.047,.077,.011,milk)
    r.box(dx,y+.562+h,z+.277,.039,.029,.006,tint)
  }
}

function chiller(r:Taproom,x:number,y:number,z:number){
  r.box(x,y+1.27,z,1.29,2.53,.394,iron)
  r.box(x,y+1.72,z+.201,1.15,1.53,.057,0x37484c,f.glass)
  for(const s of sides){
    r.box(x+s*.608,y+1.71,z+.315,.043,1.57,.264,steel,f.brass)
    r.box(x+s*.562,y+1.71,z+.279,.021,1.47,.021,0xa7eeff,f.glow)
  }
  for(let j=0;j<3;j++){
    const v=y+.962+j*.49
    r.box(x,v,z+.326,1.16,.048,.237,steel,f.brass)
    r.box(x,v+.423,z+.329,1.12,.019,.184,0xb9f7fe,f.glow)
    for(let i=-4;i<=4;i++)bottle(r,x+i*.119,v+.026,z+.336,.817+(i%3)*.045)
    r.halo(x,v+.28,z+.446,1.39,.661,0x8ed4ee)
  }
  r.box(x,y+.709,z+.218,1.17,.272,.049,0x161a21)
  for(let j=0;j<6;j++)r.box(x,y+.596+j*.044,z+.247,1.15,.015,.015,iron)
}

function counter(r:Taproom,w:number,y:number,wood=false){
  r.box(0,y+.513,0,w-.096,1.02,.647,wood?0x925937:0x418489,wood?21:20)
  r.box(0,y+.125,0,w,.205,.668,0x312828)
  r.box(0,y+1.016,0,w+.19,.102,.852,stone,f.polish)
  r.box(0,y+.948,.336,w,.032,.055,0xffc676,f.glow)
  r.rod(-w*.5,y+.228,.471,w*.5,y+.228,.471,.024,steel,f.brass)
  for(let i=0;i<=6;i++){
    const x=(i/6-.5)*w*.95
    r.rod(x,y+.228,.471,x,y+.228,.245,.021,steel,f.brass)
  }
  r.shadow(0,0,w*1.54,2.07,y+.011)
}

function tank(r:Taproom,tv:ReturnType<typeof television>){
  r.frame(-1.56,-3.77,0,()=>{
    r.box(0,1.71,0,7.94,3.42,.14,0xa7bf87,f.tile)
    r.solid(0,1.242,7.93,2.73)
    r.box(0,.454,.263,7.93,.91,.54,0x503e37,f.timber)
    r.box(0,.916,.28,7.93,.067,.604,steel,f.brass)
    for(const s of sides)chiller(r,s*2.595,0,.029)
    board(r,-1.277,2.364,.107,1.159,'On tap',['PILSNER   •   LAGER','PALE ALE   •   IPA','WHEAT   •   SOUR','DRY CIDER','STOUT','LOCAL ROTATION'])
    neon(r,'TANK',.783,2.458,.17,1.982,.409)
    for(const y of [1.39,1.939,2.568]){
      const x=-.523
      r.cyl(x,y,.193,.27,.064,0x443533,f.brass)
      r.taper(x,y-.083,.18,.135,.14,iron).rotateX(pi)
      if(y<2.5)for(let j=-1;j<=1;j++)bottle(r,x+j*.138,y+.036,.303,.903)
    }
    taps(r,-1.397,.957,.08,7)
    taps(r,.883,.957,.08,10)
    for(let j=-3;j<=3;j++)bottle(r,-.52+.124*j,.95,.43,.798+.154*r.t.random())
    for(const s of sides){
      for(let j=0;j<8;j++){
        const x=s*(3.363+.179*(j%3))
        r.cyl(x,1.048+.178*Math.floor(j/3),.333,.081,.171,milk,f.polish)
      }
    }
    r.frame(0,2.14,0,()=>counter(r,7.76,0))
    for(const s of sides)r.frame(s*3.547,1.291,pi/2*s,()=>counter(r,1.246,0))
    for(const j of [-1,1]){
      r.box(j*1.793,1.079,2.088,1.43,.021,.26,0x281f21)
      for(let i=-17;i<=17;i++)r.box(j*1.793+i*.04,1.092,2.089,.012,.005,.21,0x4f4542)
    }
    r.frame(3.083,2.107,pi,()=>register(r,0,1.067,0))
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.747
      const busy=i===1||i===2||i===7
      stool(r,x,2.924,0,pi+.08*Math.sin(i),busy,true)
      if(busy)drink(r,x-.087,1.071,2.318,i===7?'soda':'pint')
    }
    r.guest(-1.244,1.294,.217,undefined,true)
    r.guest(2.681,1.279,-.558,undefined,true)
    for(let j=0;j<8;j++){
      const x=-3.529+j*1.003
      r.cyl(x,2.984,.669,.051,.252,iron)
      r.cyl(x,2.861,.669,.054,.022,0xffecaf,f.glow)
    }
  })
  screenWall(r,tv)
}

function coffee(r:Taproom,tv:ReturnType<typeof television>){
  r.frame(10.159,2.893,-pi/2,()=>{
    r.box(0,1.695,0,5.667,3.39,.205,0xe2e7d2,f.tile)
    r.solid(0,1.415,5.698,2.93)
    r.box(0,.471,.379,5.462,.949,.594,walnut,f.timber)
    r.box(0,.955,.421,5.462,.072,.634,stone,f.polish)
    for(const s of sides){
      const x=s*1.611
      board(r,x,2.559,.153,1.37,s===1?'The classics':'The specials',s===1?
        ['DRIP COFFEE','CAFE AU LAIT','AMERICANO','CAPPUCCINO','LATTE','DOUBLE ESPRESSO']:
        ['COLD BREW','MOCHA','VANILLA LATTE','CHAI LATTE','ICED TEA','HOT CHOCOLATE'])
      for(const y of [1.426,1.873]){
        r.box(x,y,.294,1.494,.039,.332,iron)
        for(let i=-3;i<=3;i++){
          const xp=x+i*.202
          if(s===-1){
            r.cyl(xp,y+.103,.351,.071,.164,milk,f.polish)
            r.cyl(xp,y+.185,.351,.061,.006,0x584c43)
            r.ring(xp+.074,y+.115,.35,.038,milk,f.polish)
            r.box(xp,y+.103,.422,.06,.069,.004,0x2f4b41)
          }else bottle(r,xp,y+.023,.327,.851)
        }
      }
      for(const d of sides)r.box(x+d*.754,2.058,.193,.034,1.693,.097,iron)
    }
    neon(r,'ETHYL',0,2.55,.237,1.62,.472)
    r.box(0,1.962,.341,1.732,.051,.384,iron)
    for(let i=-4;i<=4;i++)r.cyl(i*.164,2.127,.321,.07,.283,0x44342b,f.brass)
    r.rounded(-.534,1.183,.438,1.116,.371,.497,0x414443,f.brass)
    r.rounded(-.534,1.436,.419,1.116,.139,.514,iron,f.polish)
    for(let j=-1;j<2;j++){
      r.rod(-.55+j*.296,1.331,.679,-.53+j*.296,1.263,.812,.024,iron)
      r.cyl(-.56+j*.296,1.593,.548,.089,.153,milk,f.polish)
    }
    r.box(.316,1.329,.42,.338,.686,.359,charcoal)
    r.taper(.316,1.807,.42,.189,.275,0x5f422a,f.glass).rotateX(pi)
    r.cyl(.316,1.948,.42,.195,.032,iron)
    for(const x of [1.318,1.633,1.948]){
      r.cyl(x,1.237,.399,.118,.456,steel,f.brass)
      r.cyl(x,1.481,.399,.119,.042,charcoal)
    }
    r.frame(0,2.414,0,()=>counter(r,5.493,0,true))
    register(r,-1.183,1.069,2.473)
    for(let i=-2;i<=2;i++){
      const x=1.558+i*.297
      pastry(r,x,1.087,2.513,i+4)
      r.cyl(x,1.077,2.513,.13,.014,0xebd5aa,f.polish)
    }
    for(const s of sides)r.box(1.558+s*.771,1.281,2.491,.022,.422,.43,steel,f.brass)
    r.box(1.558,1.496,2.49,1.572,.037,.472,stone,f.polish)
    drink(r,-.267,1.069,2.51,'cup')
    r.guest(-.591,1.543,.304,undefined,true)
    tv(.072,3.273,5.771,1.278)
  })
}

function upstairs(r:Taproom,tv:ReturnType<typeof television>){
  r.frame(10.16,-2.831,-pi/2,()=>{
    const y=loft
    r.box(0,y+1.787,0,5.213,3.562,.177,sage,f.tile)
    r.solid(0,1.211,5.31,2.518,y)
    r.frame(0,2.013,0,()=>counter(r,5.03,y))
    r.box(0,y+.499,.379,5.101,.99,.626,0x543831,f.timber)
    for(const s of sides){
      const x=s*1.591
      for(const v of [1.371,1.872]){
        r.box(x,y+v,.294,1.52,.042,.27,iron)
        r.box(x,y+v-.023,.312,1.461,.02,.137,0xffd38b,f.glow)
        for(let j=-4;j<=4;j++)bottle(r,x+j*.148,y+v+.028,.318,.819+.119*r.t.random())
      }
    }
    taps(r,0,y+1.046,.041,8)
    tv(0,y+2.501,.317,1.453)
    for(let j=-2;j<=2;j++)stool(r,j*.914,2.793,y,pi,j===-1)
    r.guest(.673,1.158,.497,undefined,true,y)
    sign(r,0,y+3.235,.113,2.181,.413,'ETHYL   &   TANK')
    drink(r,-.967,y+1.079,2.193,'pint')
  })
}

export function bars(r:Taproom){
  const tv=television(r)
  tank(r,tv)
  coffee(r,tv)
  upstairs(r,tv)
  r.frame(-7.127,2.992,pi/2,()=>tv(0,3.538,0,1.361))
}
