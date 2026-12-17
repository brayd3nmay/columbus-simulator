import { roofIndex } from './clearance.ts'
import { Mesh, InstancedMesh, Matrix4, Vector3, type Object3D } from 'three'
import type { City } from './data'

const size=7, half=size/2, radius=.48
const shin=.39,waist=1.04,eye=1.69
const cell=(i:number,j:number)=>i*2048+j
const pageBits=14, pageSize=1<<pageBits, mask=pageSize-1

function distanceToCell(x:number,z:number){
  const a=Math.max(0,Math.abs(x)-half),b=Math.max(0,Math.abs(z)-half)
  return a*a+b*b
}

// The closest points of a disjoint segment and square include either an
// endpoint or a corner. Test the rounded ends first, then the nearest
// supporting corner of the square against the body of the capsule.
function touches(cx:number,cz:number,x:number,z:number,u:number,v:number,r2:number){
  const dx=u-x,dz=v-z
  if(!dx||!dz){
    const gapX=Math.max(0,Math.min(x,u)-cx,cx-Math.max(x,u))
    const gapZ=Math.max(0,Math.min(z,v)-cz,cz-Math.max(z,v))
    return distanceToCell(gapX,gapZ)<=r2
  }
  const a=cx-x,b=cz-z
  if(distanceToCell(a,b)<=r2||distanceToCell(cx-u,cz-v)<=r2)return true
  const cross=a*dz-b*dx
  // Project onto the normal to the segment, scaled by its length.
  const gap=Math.abs(cross)-half*(Math.abs(dx)+Math.abs(dz))
  if(gap<=0){
    return Math.min(x,u)<=cx+half&&Math.max(x,u)>=cx-half
      &&Math.min(z,v)<=cz+half&&Math.max(z,v)>=cz-half
  }
  const length2=dx*dx+dz*dz
  if(gap*gap>r2*length2)return false
  const t=(a-half*Math.sign(cross*dz))*dx+(b+half*Math.sign(cross*dx))*dz
  return t>=0&&t<=length2
}

// Index the visible solids at shin and eye height. The custom landmarks have
// steps, window ledges and columns that extend past their OSM polygons.
export function barriers(models: Object3D[],city: City) {
  const roofs=roofIndex()
  // A segment can cross many cells. Retain its double-precision geometry
  // once, and link cells to it by integer ID. Fixed-size pages avoid both
  // a city-sized grid and copying the full index when it grows.
  const grid=new Map<number,number>()
  const segments:Float64Array[]=[],links:Uint32Array[]=[]
  const pointCount=(city.trees.length+city.lamps.length)/3
  let count=0,refs=0
  function insert(i:number,j:number,id:number){
    const key=cell(i,j),ref=++refs
    const page=links[ref>>>pageBits]??=new Uint32Array(pageSize*2)
    const k=(ref&mask)*2
    page[k]=id
    page[k+1]=grid.get(key)??0
    grid.set(key,ref)
  }
  function edge(x:number,z:number,u:number,v:number,r:number){
    const id=count++,offset=(id&mask)*4
    const page=segments[id>>>pageBits]??=new Float64Array(pageSize*4)
    const dx=u-x,dz=v-z,r2=r*r
    page[offset]=x
    page[offset+1]=z
    // Point obstacles reuse the unused direction slot for their radius squared.
    page[offset+2]=id<pointCount?r2:dx
    page[offset+3]=dz
    const left=Math.floor((Math.min(x,u)-r)/size),right=Math.floor((Math.max(x,u)+r)/size)
    const low=Math.floor((Math.min(z,v)-r)/size),high=Math.floor((Math.max(z,v)+r)/size)
    if(left===right&&low===high){insert(left,low,id);return}
    for(let j=low;j<=high;j++){
      let first=left,last=right
      // Clip long diagonal walls to the current row before visiting cells.
      if(right-left>2&&high-low>2){
        const a=(j*size-r-z)/dz,b=(j*size+size+r-z)/dz
        const p=x+dx*Math.max(0,Math.min(a,b)),q=x+dx*Math.min(1,Math.max(a,b))
        first=Math.floor((Math.min(p,q)-r)/size)
        last=Math.floor((Math.max(p,q)+r)/size)
      }
      for(let i=first;i<=last;i++){
        if(touches(i*size+half,j*size+half,x,z,u,v,r2))insert(i,j,id)
      }
    }
  }
  for(const layer of [city.trees,city.lamps]){
    for(let i=0;i<layer.length;i+=3){
      const x=layer[i],z=layer[i+1]
      edge(x,z,x,z,layer===city.trees?.32+layer[i+2]*.027:.42)
    }
  }
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  // Two edges of the triangle intersect the slice. 'p' is the lone vertex on one side.
  function cut(p:Vector3,q:Vector3,r:Vector3,y:number){
    const k=(y-p.y)/(q.y-p.y),l=(y-p.y)/(r.y-p.y)
    edge(p.x+(q.x-p.x)*k,p.z+(q.z-p.z)*k,p.x+(r.x-p.x)*l,p.z+(r.z-p.z)*l,radius)
  }
  function slice(y:number){
    const aboveA=a.y>=y,aboveB=b.y>=y,aboveC=c.y>=y
    if(aboveB===aboveC)cut(a,b,c,y)
    else if(aboveA===aboveC)cut(b,a,c,y)
    else cut(c,a,b,y)
  }
  function vertical(p:Vector3,q:Vector3,r:Vector3){
    return p.x===q.x&&p.z===q.z&&(r.y===p.y||r.y===q.y)
  }
  const identity=new Matrix4()
  for(const group of models){
    group.updateMatrixWorld(true)
    group.traverseVisible(obj=>{
      if(!(obj instanceof Mesh)||obj.material.transparent||obj instanceof InstancedMesh)return
      const geo=obj.geometry,pos=geo.getAttribute('position'),indices=geo.index
      if(!pos)return
      const n=indices?.count??pos.count
      // Most landmark batches already contain packed world coordinates.
      // Use Three's conversion for interleaved or encoded vertex data.
      const direct=obj.matrixWorld.equals(identity)
      const xyz=pos.itemSize===3&&pos.array instanceof Float32Array&&!('isInterleavedBufferAttribute' in pos)?pos.array:null
      for(let i=0;i<n;i+=3){
        const ia=indices?indices.getX(i):i,ib=indices?indices.getX(i+1):i+1,ic=indices?indices.getX(i+2):i+2
        if(xyz){
          a.fromArray(xyz,ia*3)
          b.fromArray(xyz,ib*3)
          c.fromArray(xyz,ic*3)
        }else{
          a.fromBufferAttribute(pos,ia)
          b.fromBufferAttribute(pos,ib)
          c.fromBufferAttribute(pos,ic)
        }
        if(!direct){
          a.applyMatrix4(obj.matrixWorld)
          b.applyMatrix4(obj.matrixWorld)
          c.applyMatrix4(obj.matrixWorld)
        }
        roofs.record(a,b,c)
        const min=Math.min(a.y,b.y,c.y),max=Math.max(a.y,b.y,c.y)
        if(min>=eye||max<shin)continue
        const first=min<shin?shin:min<waist?waist:eye
        const last=max>=eye?eye:max>=waist?waist:shin
        if(first>last)continue
        if(first===last){slice(first);continue}
        // A vertical right triangle gives nested cuts with a common end.
        // The one closest to its horizontal edge contains all the others.
        const apex=vertical(a,b,c)?c:vertical(b,c,a)?a:vertical(c,a,b)?b:null
        if(apex){slice(apex.y===min?first:last);continue}
        slice(first)
        if(first===shin&&last===eye)slice(waist)
        slice(last)
      }
    })
  }
  const blocked=(x:number,z:number)=>{
    let ref=grid.get(cell(Math.floor(x/size),Math.floor(z/size)))??0
    while(ref){
      const list=links[ref>>>pageBits],k=(ref&mask)*2
      const id=list[k],page=segments[id>>>pageBits],i=(id&mask)*4
      ref=list[k+1]
      const a=x-page[i],b=z-page[i+1]
      if(id<pointCount){
        if(a*a+b*b<page[i+2])return true
        continue
      }
      const dx=page[i+2],dz=page[i+3]
      const inv=1/(dx*dx+dz*dz||1)
      const t=Math.max(0,Math.min(1,(a*dx+b*dz)*inv))
      if((a-t*dx)**2+(b-t*dz)**2<radius*radius)return true
    }
    return false
  }
  return Object.assign(blocked,{ceiling:roofs.at})
}
