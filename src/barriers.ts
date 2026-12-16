import { roofIndex } from './clearance.ts'
import { Mesh, InstancedMesh, Vector3, type Object3D } from 'three'
import type { City } from './data'

// Index the visible solids at shin and eye height. The custom landmarks have
// steps, window ledges and columns that extend past their OSM polygons.
export function barriers(models: Object3D[],city: City) {
  const roofs=roofIndex()
  const grid=new Map<number,number[]>()
  const key=(x:number,z:number)=>Math.floor(x/6)*2048+Math.floor(z/6)
  function edge(x:number,z:number,u:number,v:number,r:number){
    const dx=u-x,dz=v-z,inv=1/(dx*dx+dz*dz||1)
    for(let i=Math.min(x,u)-r;i<=Math.max(x,u)+r+6;i+=6){
      for(let j=Math.min(z,v)-r;j<=Math.max(z,v)+r+6;j+=6){
        const id=key(i,j)
        if(!grid.has(id))grid.set(id,[])
        grid.get(id)!.push(x,z,dx,dz,inv,r*r)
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
    edge(p.x+(q.x-p.x)*k,p.z+(q.z-p.z)*k,p.x+(r.x-p.x)*l,p.z+(r.z-p.z)*l,.48)
  }
  for(const group of models){
    group.updateMatrixWorld(true)
    group.traverseVisible(obj=>{
      if(!(obj instanceof Mesh)||obj.material.transparent||obj instanceof InstancedMesh)return
      const geo=obj.geometry, pos=geo.getAttribute('position'),indices=geo.index
      if(!pos)return
      const n=indices?.count??pos.count
      for(let i=0;i<n;i+=3){
        a.fromBufferAttribute(pos,indices?indices.getX(i):i).applyMatrix4(obj.matrixWorld)
        b.fromBufferAttribute(pos,indices?indices.getX(i+1):i+1).applyMatrix4(obj.matrixWorld)
        c.fromBufferAttribute(pos,indices?indices.getX(i+2):i+2).applyMatrix4(obj.matrixWorld)
        roofs.record(a,b,c)
        if(Math.min(a.y,b.y,c.y)>1.83||Math.max(a.y,b.y,c.y)<.37)continue
        for(const y of [.39,1.04,1.69]){
          const aboveA=a.y>=y,aboveB=b.y>=y,aboveC=c.y>=y
          if(aboveA===aboveB&&aboveB===aboveC)continue
          if(aboveB===aboveC)cut(a,b,c,y)
          else if(aboveA===aboveC)cut(b,a,c,y)
          else cut(c,a,b,y)
        }
      }
    })
  }
  const blocked=(x:number,z:number)=>{
    const edges=grid.get(key(x,z))
    if(!edges)return false
    for(let i=0;i<edges.length;i+=6){
      const a=x-edges[i],b=z-edges[i+1],dx=edges[i+2],dz=edges[i+3]
      const t=Math.max(0,Math.min(1,(a*dx+b*dz)*edges[i+4]))
      if((a-t*dx)**2+(b-t*dz)**2<edges[i+5])return true
    }
    return false
  }
  return Object.assign(blocked,{ceiling:roofs.at})
}
