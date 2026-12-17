import { concrete, east, frame, iron, marble, north, origin, slate, stone, west, zinc } from '../arts/site'
import { bay, type Bay } from '../stadium/geometry'
import type { Parcel } from './shell'

// A gable with full-depth roof planes, including the exposed verge.
function gable(m:Parcel,f:Bay,w:number,l:number,y:number,top:number,color:number,roof:number,seams=false){
  const a=m.skin,t=m.trim
  for(const s of [-1,1]){
    const a1=f(s*(w/2+.2),y-.096,l/2+.24),b=f(0,top,l/2+.24)
    const c=f(0,top,-l/2-.24),d=f(s*(w/2+.2),y-.096,-l/2-.24)
    a.quad(a1,b,c,d,roof)
    t.bar(a1,b,.071,slate);t.bar(c,d,.073,slate);t.bar(a1,d,.084,slate)
    a.quad(f(-w/2,y,s*l/2),f(w/2,y,s*l/2),f(0,top,s*l/2),f(0,top,s*l/2),color)
    if(seams){
      const n=Math.ceil(l/.592)
      for(let i=1;i<n;i++){
        const v=l*(i/n-.5)
        t.bar(f(s*(w/2+.2),y-.089,v),f(0,top+.035,v),.018,zinc)
      }
    }else for(let i=1;i<25;i++){
      const u=s*(w/2+.2)*i/25,h=top+(y-.096-top)*i/25
      t.quad(f(u,h+.012,-l/2),f(u,h+.012,l/2),f(u+.023*s,h-.013,l/2),f(u+.023*s,h-.013,-l/2),0x333436)
    }
  }
  t.bar(f(0,top,-l*.5-.25),f(0,top,l*.5+.25),.087,roof)
}

function siding(m:Parcel,f:Bay,w:number,h=3.72,rise=0){
  for(let i=0;i<(h+rise+.26)/.29;i++){
    const y=.29*i-.224,l=w*(y>h?(1-(y-h)/rise):1)
    if(l>0)m.trim.panel(f,0,y,.024,l,.039,0x5d2824)
  }
}

function sash(m:Parcel,f:Bay,x:number,n:number){
  const t=m.trim
  m.skin.box(f,x,1.617,.073,.758*n+.17,1.497,.172,stone)
  for(let j=0;j<n;j++){
    const u=x+(j+.5-n*.5)*.747
    m.skin.face(f,'high',u,.995,.184,.681,1.26)
    for(const y of [1.344,1.616,1.877])t.panel(f,u,y,.196,.69,.034,marble)
    t.panel(f,u,1.617,.203,.028,1.28,marble)
  }
  t.box(f,x,.892,.15,n*.777+.16,.087,.234,marble)
}

export function fieldHouse(m:Parcel){
  const a=m.skin,t=m.trim,claret=0x8f3d32
  a.box(origin,2.17,.975,-.01,10.786,5.51,22.561,claret)
  gable(m,bay(2.17,-.01,0),10.786,22.56,3.73,9.046,claret,0x4c4c49)
  for(const s of [-1,1]){
    const f=bay(2.17,s*11.28,s>0?0:north)
    siding(m,f,10.774,3.73,5.284)
    for(const x of [-3.57,2.69])sash(m,f,x,2)
    t.face(f,'vent',0,5.93,.07,.635,.791)
  }
  const eastWall=bay(7.563,0,east)
  siding(m,eastWall,22.55)
  for(const x of [-5.47,-.95,3.17,7.8])sash(m,eastWall,x,3)
  m.entrance(eastWall,-8.71,-.145,.04,1.41)
  const recess=bay(-3.223,-6.585,west)
  siding(m,recess,9.31)
  for(const x of [-2.65,1.175])sash(m,recess,x,2)
  const f=bay(-7.537,0,west)
  a.box(f,4.686,.961,-2.17,13.069,5.492,4.362,claret)
  for(const x of [1.413,7.946]){
    gable(m,bay(-3.644,x,west),6.534,7.82,3.702,6.848,claret,0x4d4944)
    const wall=bay(-7.555,x,west)
    siding(m,wall,6.534,3.706,3.135)
    t.box(wall,0,4.917,.082,.586,.696,.154,stone)
    t.face(wall,'vent',0,4.648,.174,.446,.549)
  }
  for(const [x,n] of [[3.133,3],[6.179,2],[9.41,3]])sash(m,f,x,n)
  a.box(f,.25,1.22,.09,1.286,2.49,.127,marble)
  t.arch(f,.25,2.429,.22,.509,.52,.127,stone,true)
  t.face(f,'dark',.414,1.386,.174,.372,.817)
  t.box(f,-.211,1.243,.237,.047,.38,.071,iron)
  for(let i=0;i<6;i++)t.panel(f,-.231+i*.175,.652,.172,.025,1.16,concrete)
  t.face(f,'lamp',.258,3.176,.181,.216,.115)
  m.sign(f,'field',-1.013,2.044,.165,1.23,.318)
  a.box(origin,2.431,4.12,10.82,1.14,9.061,1.31,0x923f31)
  a.box(origin,2.431,8.684,10.82,1.334,.173,1.474,concrete)
}

export function northwood(m:Parcel){
  const a=m.skin,t=m.trim,sage=0x94aa91
  m.mass(-20.909,-14.428,17.576,16.949,9.598)
  m.mass(-17.578,-18.217,.773,-14.3,9.612)
  m.mass(-18.684,16.757,14.589,20.602,9.613)
  m.mass(-2.293,20.432,10.123,22.057,9.632)
  m.cap(-20.909,-14.428,17.576,16.949,9.603,slate)
  const eastFace=bay(17.576,0,east)
  for(const [f,n,pitch] of [[bay(-20.909,1.21,west),6,5.02],[bay(-8.39,-18.217,north),4,4.35],
    [bay(-2.19,20.602,0),7,4.437],[bay(17.576,9.617,east),3,4.64]] as const){
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*pitch
      for(const y of [1.377,5.399]){
        m.window(f,x,y,2.185,2.336,i%3===0?'pale':'dark',.061)
        for(const u of [-1.105,0,1.105])t.panel(f,x+u,y+1.15,.091,.075,2.384,sage)
      }
    }
    m.ledge(f,0,9.522,n*pitch,.21,slate)
  }
  const hall=bay(17.826,-11.719,.199)
  m.mass(-8.568,-6.453,8.568,6.453,9.61,0xf4d3c7,hall,-2.489)
  gable(m,hall,17.136,12.914,9.598,14.015,0xa9503e,0x596565,true)
  gable(m,frame(hall,0,0,east),12.933,17.139,9.604,14.016,0xa9503e,0x647172,true)
  const g=frame(hall,8.568,0,east)
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const x=(i-1)*1.571,y=.643+1.442*j
    a.face(g,j%3===0?'studio':'clear',x,y,.066,1.557,1.439)
    t.box(g,x-.772,y+.711,.137,.076,1.453,.118,sage)
    t.box(g,x,y,.151,1.601,.073,.124,sage)
  }
  t.box(g,2.338,4.239,.131,.079,7.224,.126,sage)
  t.box(g,0,7.847,.138,4.811,.103,.133,sage)
  const door=bay(17.814,-1.386,east+.193)
  a.box(door,0,3.633,-.753,5.58,9.077,1.724,slate)
  m.bank(door,-2.587,2.587,.153,7.741,.146,5)
  m.entrance(door,0,-.052,.209,2.446)
  for(const s of [-1,1]){
    a.box(door,s*1.56,1.998,.451,.362,4.116,.673,stone)
    t.bar(door(s*1.871,4.123,.417),door(0,5.332,.417),.156,marble)
    t.box(door,s*.731,3.93,.243,.133,7.951,.118,sage)
    t.face(door,'lamp',s*2.168,2.212,.221,.185,.369)
  }
  a.quad(door(-1.665,4.012,.386),door(1.665,4.012,.386),door(0,5.221,.386),door(0,5.221,.386),stone)
  m.sign(door,'address',0,4.294,.501,1.377,.389)
  for(let i=0;i<7;i++)a.top(door,0,1.173+i*2.14,.051,3.02,2.151,concrete,'pavers')
  const n=frame(hall,0,-6.453,north)
  m.entrance(n,0,.024,.093,2.117,true)
  m.sign(n,'high',0,3.452,.15,4.66,.473)
  for(const [x,w,d] of [[-10.74,11.97,3.836],[10.02,12.044,10.328]]){
    a.box(eastFace,x,.042,d,w,.967,.526,0xaa5946)
    t.box(eastFace,x,.555,d,w+.095,.116,.587,stone)
    m.rail(eastFace,x,.598,d,w,1.031,iron,Math.ceil(w*4))
  }
  m.plant(.368,2.632,9.608,5.313,6.177,2.627)
}

