import { Group, LOD, type Material } from 'three'
import { elevation } from '../../elevation'
import { finishes, sample } from '../arts/fabric'
import { Facade, Site, iron, stone, steel } from '../arts/site'
import { SiteBatch } from '../greek/foundation'
import { bay, type Bay, type Point } from '../stadium/geometry'

type UV=[number,number,number,number]
export type Pose=[x:number,z:number,angle:number]

const plates={
  panera:['Panera BREAD','#474535','#fff0cf'],
  cuppa:['CUPPA CHA','#263730','#fff4ce'],
  point:['Point on Lane','#403e43','#ed4447'],
  number:['2  6  4','#3c3c3d','#fff8eb'],
  north:['OHIO UNION NORTH GARAGE','#373f48','#f6f1e7'],
  south:['OHIO UNION SOUTH GARAGE','#636260','#f6f1e7'],
  lane:['LANE AVENUE GARAGE','#292d35','#ede7dd'],
  west:['WEST LANE AVENUE GARAGE','#343943','#ffffff'],
  sullivant:['SULLIVANT HALL','#524e4a','#eee3ce'],
  billy:['Billy Ireland Cartoon Library & Museum','#9e1726','#fff8e9'],
  sas:['Student Academic Services','#443c39','#fff6e7'],
  high:['Northwood–High Building','#38393b','#f9f4ea'],
  field:["Women's Field House",'#e7dfce','#463c34'],
  norwich:['STATEHOUSE  NORWICH','#832938','#fff5e2'],
  apartments:['STATEHOUSE  LANE','#952c31','#fff7ea'],
  link:['Buckeye Link','#8e1724','#fbf5e9'],
  open:['↓   OPEN','#30624e','#f2ffdd'],
  park:['P   →','#225579','#ffffff'],
  exit:['EXIT','#ab2e2c','#fffcf4'],
  address:['2  2  3  1','#ded3bb','#353333'],
}
export type Plate=keyof typeof plates
const keys=Object.keys(plates) as Plate[]

function slot(label:Plate) {
  const i=keys.indexOf(label)
  return [(i%4)*384,768+Math.floor(i/4)*51]
}

// Reuse the material recipe, reserving its last rows for these storefronts
// and campus signs. The copper tile becomes ashlar and the bronze screen
// becomes a fine perforated panel.
export function laneMaterial(){
  const material=finishes()
  for(const map of [material.map,material.emissiveMap]){
    if(!map)continue
    const lit=map===material.emissiveMap
    const c=(map.image as HTMLCanvasElement).getContext('2d')!
    c.fillStyle=lit?'#000':'#fff';c.fillRect(0,768,1536,256)
    for(const key of keys){
      const [x,y]=slot(key),[title,bg,ink]=plates[key]
      const dark=key==='field'
      c.fillStyle=lit?'#000':bg
      c.fillRect(x,y,384,51)
      c.textAlign='center';c.textBaseline='middle'
      c.fillStyle=lit?dark?'#050401':key==='point'?'#ff3725':'#f4e4c3':ink
      c.font=key==='panera'?'italic bold 37px Georgia':key==='field'?'bold 36px Georgia':'600 34px Arial'
      c.fillText(title,x+192,y+26,367)
    }
    c.fillStyle=lit?'#030201':'#b2a593';c.fillRect(512,512,256,256)
    if(!lit){
      const shades=['#ebdfcb','#eadfcf','#eae1d0','#eee3d3','#e9decf']
      for(let j=0;j<9;j++)for(let i=-1;i<4;i++){
        const u=4+62*i+31*(j%2),v=4+j*31
        c.fillStyle=shades[(i+3*j+1)%5]
        c.fillRect(512+Math.max(0,u)+.4,512+v+.34,Math.min(255,u+62)-Math.max(0,u)-.69,Math.min(30.4,255-v))
      }
    }
    c.fillStyle=lit?'#0a0809':'#a9abad';c.fillRect(768,512,256,256)
    for(let i=0;i<65;i++){
      c.fillStyle=lit?'#000':'#747982'
      c.fillRect(768+i*4,512,1.4,256)
      c.fillStyle=lit?'#130f0c':'#c9caca'
      c.fillRect(768,512+i*4,256,1.2)
    }
    map.needsUpdate=true
  }
  return material
}

const blank=sample('flat',.5,.5)
const white:UV=[blank[2],blank[3],blank[2],blank[3]]

// Shared distant shells use each parcel’s own grade. Buttresses, railings and
// lettering are independent near batches so they can cull at street scale.
class Shell extends Facade {
  private shared:SiteBatch
  private convert:Bay
  constructor(shared:SiteBatch,x:number,z:number,rotation:number){
    super(shared.material)
    this.shared=shared
    this.convert=bay(x,z,rotation)
    shared.start({base:elevation(x,z)})
  }
  override quad(a:Point,b:Point,c:Point,d:Point,color=0xffffff,uv=white){
    const f=this.convert
    this.shared.quad(f(...a),f(...b),f(...c),f(...d),color,uv)
  }
}

export class Parcel extends Site {
  readonly pose:Pose
  constructor(mat:Material,batch:SiteBatch,pose:Pose){
    super(mat)
    this.pose=pose
    this.skin=new Shell(batch,...pose)
  }
  details(name:string,distance=420) {
    const [x,z,angle]=this.pose
    const lod=new LOD(),near=new Group()
    lod.name=name
    lod.position.set(x,0,z)
    lod.rotation.y=angle
    lod.userData.elevationAnchor=[x,z]
    this.trim.addTo(near,name+' detail')
    lod.addLevel(near,0)
    lod.addLevel(new Group(),distance,.11)
    return lod
  }
  sign(f:Bay,name:Plate,x:number,y:number,d:number,w:number,h:number){
    const [u,v]=slot(name)
    this.trim.box(f,x,y,d-.026,w+.045,h+.037,.074,iron)
    const offset=name==='number'||name==='address'?112:5
    this.trim.quad(f(x-w/2,y-h/2,d+.021),f(x+w/2,y-h/2,d+.021),
      f(x+w/2,y+h/2,d+.021),f(x-w/2,y+h/2,d+.021),0xffffff,
      [(u+offset)/1536,1-(v+48)/1024,(u+384-offset)/1536,1-(v+3)/1024])
  }
  rail(f:Bay,x:number,y:number,d:number,w:number,h=.92,tone=iron,n=Math.ceil(w/.62)){
    this.trim.box(f,x,y+h,d,w,.065,.06,tone)
    this.trim.panel(f,x,y+.12,d,w,.04,tone)
    for(let i=0;i<=n;i++)this.trim.panel(f,x+w*(i/n-.5),y+h*.5,d,.041,h,tone)
  }
  bank(f:Bay,a:number,b:number,bottom:number,h:number,d:number,n:number,bright=false){
    const w=(b-a)/n
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*w
      this.skin.face(f,bright||i%4===1?'studio':'clear',x,bottom,d,w,h)
      this.trim.box(f,x-w/2,bottom+h/2,d+.04,.064,h,.085,steel)
    }
    this.trim.box(f,b,bottom+h/2,d+.04,.064,h,.085,steel)
    for(const y of [bottom,bottom+h])this.skin.box(f,(a+b)/2,y,d+.049,b-a,.091,.122,steel)
  }
  ledge(f:Bay,x:number,y:number,w:number,d=.19,tone=stone){
    this.skin.box(f,x,y,d*.41,w,.23,d,tone)
    this.trim.box(f,x,y-.153,d*.25,w-.09,.075,d*.73,0x968575)
  }
}

