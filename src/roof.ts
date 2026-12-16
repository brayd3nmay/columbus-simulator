import type { Footprint, RoofProfile } from './data.ts'

type Plane = [number, number, number]
type Pitch = Extract<RoofProfile,{a:number}>
type Cap = Pick<Extract<RoofProfile,{f:'mesh'}>,'p'|'i'|'w'>

function at(plane: Plane, x: number, z: number) {
  return plane[0]*x + plane[1]*z + plane[2]
}

// Each facet is one affine surface, clipped against the other facets. The
// ridge fraction and hip run come from the roof survey, in the footprint's
// own coordinate frame. This also handles ridges oblique to the street.
function facets(p:number[], roof:Pitch):Plane[] {
  const c=Math.cos(roof.a), s=Math.sin(roof.a)
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity
  for(let k=0;k<p.length;k+=2){
    const x=p[k]*c+p[k+1]*s,z=p[k+1]*c-p[k]*s
    minX=Math.min(minX,x);maxX=Math.max(maxX,x)
    minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
  }
  const span=Math.max(.001,maxZ-minZ)
  const t=roof.f==='shed'?1:Math.max(.01,Math.min(.99,roof.t??.5))
  const left=1/(span*t), right=1/(span*(1-t)), run=1/(span*Math.max(.01,roof.r??.5))
  const faces:Plane[]=[[-s*left,c*left,-minZ*left]]
  if(roof.f!=='shed')faces.push([s*right,-c*right,maxZ*right])
  if(roof.f==='hip')faces.push([c*run,s*run,-minX*run],[-c*run,-s*run,maxX*run])
  return faces
}

// Sutherland–Hodgman half-plane clipping in x/z. The lower plane wins.
function clip(points:number[], a:Plane, b:Plane) {
  const d:Plane=[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const result:number[]=[]
  let x=points[points.length-2],z=points[points.length-1],last=at(d,x,z)
  for(let k=0;k<points.length;k+=2){
    const nx=points[k],nz=points[k+1],next=at(d,nx,nz)
    if((next>0)!==(last>0)){
      const t=last/(last-next)
      result.push(x+t*(nx-x),z+t*(nz-z))
    }
    if(next<=0)result.push(nx,nz)
    x=nx;z=nz;last=next
  }
  return result
}

export function pitchedCap({p,holes,i}:Footprint,roof:Pitch,height:number):Cap {
  const planes=facets(p,roof),e=roof.e
  const cap:Cap={p:[],i:[],w:[]}
  const seen=new Map<number,number>()
  const add=(x:number,z:number,slope:number)=>{
    // Merge vertices shared by coplanar triangles, keeping the edge at e
    // separate from its coincident-in-plan peak on the gable.
    const lower=slope*(height-e)<.0001
    const key=(Math.round(x*10000)*1e8+Math.round(z*10000))*2+(lower?1:0)
    const prev=seen.get(key)
    if(prev!==undefined)return prev
    const index=cap.p.length/3
    cap.p.push(x,lower?e:e+Math.min(1,slope)*(height-e),z)
    seen.set(key,index)
    return index
  }
  // Clip the source roof triangles separately so inner courtyards and
  // concave plans remain open. Rectangular plans have no internal cut.
  function surface(polygon:number[]){
    for(const plane of planes){
      let piece=polygon
      for(const other of planes){
        if(plane!==other)piece=clip(piece,plane,other)
        if(piece.length<6)break
      }
      let first=-1,prev=-1
      for(let k=0;k<piece.length;k+=2){
        const x=piece[k],z=piece[k+1],next=add(x,z,at(plane,x,z))
        if(first<0)first=next
        else if(prev!==first&&next!==first&&next!==prev)cap.i.push(first,prev,next)
        prev=next
      }
    }
  }
  if(p.length===8&&i.length===6&&[0,2,4,6].every(j=>{
    const a=(j+2)%8,b=(j+4)%8
    return (p[a]-p[j])*(p[b+1]-p[j+1])>(p[a+1]-p[j+1])*(p[b]-p[j])
  }))surface(p)
  else for(let k=0;k<i.length;k+=3){
    const a=i[k]*2,b=i[k+1]*2,c=i[k+2]*2
    surface([p[a],p[a+1],p[b],p[b+1],p[c],p[c+1]])
  }
  // Close only true perimeter edges. Clipping every source triangle would
  // also put walls along all of its diagonal and courtyard triangulations.
  let start=0
  for(const end of [...holes,p.length/2]){
    for(let k=start;k<end;k++){
      const j=k+1<end?k+1:start
      const x=p[2*k],z=p[2*k+1],dx=p[2*j]-x,dz=p[2*j+1]-z
      for(const plane of planes){
        let from=0,to=1
        const intercept=at(plane,x,z),slope=dx*plane[0]+dz*plane[1]
        for(const other of planes)if(plane!==other){
          const a=intercept-at(other,x,z),b=slope-dx*other[0]-dz*other[1]
          if(b>0)to=Math.min(to,-a/b)
          else if(b<0)from=Math.max(from,-a/b)
          else if(a>0){to=-1;break}
        }
        const lo=intercept+from*slope,hi=intercept+to*slope
        if(to<=from+1e-7||Math.max(lo,hi)*(height-e)<.0001)continue
        const ax=x+from*dx,az=z+from*dz,bx=x+to*dx,bz=z+to*dz
        const a=add(ax,az,0),b=add(bx,bz,0),u=add(ax,az,lo),v=add(bx,bz,hi)
        if(a!==b&&b!==v)cap.w.push(a,b,v)
        if(a!==u&&u!==v)cap.w.push(a,v,u)
      }
    }
    start=end
  }
  return cap
}
