import type { Vector3 } from 'three'

// A sparse one-metre height field for custom geometry. OSM footprints alone
// miss eaves, setbacks, upper decks and overhanging glass on the taller towers.
export function roofIndex() {
  const tiles=new Map<number,Uint16Array>()
  const key=(x:number,z:number)=>(x>>5)*512+(z>>5)
  // Adjacent triangles usually write to the same 32 metre tile.
  let active=NaN,row:Uint16Array
  function span(left:number,right:number,z:number,y:number){
    let x=Math.floor(left)
    while(x<=right) {
      const id=key(x,z)
      if(id!==active){
        active=id
        let tile=tiles.get(id)
        if(!tile){tile=new Uint16Array(1024);tiles.set(id,tile)}
        row=tile
      }
      const end=Math.min((x|31),right)
      for(let k=(z&31)*32+(x&31);x<=end;x++,k++)if(y>row[k])row[k]=y
    }
  }
  function record(a:Vector3,b:Vector3,c:Vector3) {
    const high=Math.max(a.y,b.y,c.y)
    if(high<2.05)return
    const h=Math.ceil(high*10)
    const z0=Math.floor(a.z)
    if(z0===Math.floor(b.z)&&z0===Math.floor(c.z)){
      span(Math.min(a.x,b.x,c.x),Math.max(a.x,b.x,c.x),z0,h)
      return
    }
    if(a.z>b.z){const p=a;a=b;b=p}
    if(a.z>c.z){const p=c;c=a;a=p}
    if(b.z>c.z){const p=b;b=c;c=p}
    const first=Math.floor(a.z),last=Math.floor(c.z)
    const ab=(b.x-a.x)/(b.z-a.z||1)
    const ac=(c.x-a.x)/(c.z-a.z||1)
    const bc=(c.x-b.x)/(c.z-b.z||1)
    let l=a.x,r=a.x
    for(let z=first;z<=last;z++){
      const cut=Math.min(c.z,z+1)
      const u=z===last?c.x:a.x+ac*(cut-a.z)
      const v=z===last?c.x:cut>=b.z?b.x+bc*(cut-b.z):a.x+ab*(cut-a.z)
      const joint=b.z>=z&&b.z<=cut?b.x:u
      span(Math.min(l,r,u,v,joint),Math.max(l,r,u,v,joint),z,h)
      l=u;r=v
    }
  }
  function at(x:number,z:number,radius:number) {
    let top=0
    // Look up each intersecting tile once and scan only the covered rows.
    const left=Math.floor(x-radius),right=Math.floor(x+radius)
    const low=Math.floor(z-radius),high=Math.floor(z+radius)
    for(let i=left;i<=right;i=(i|31)+1)for(let j=low;j<=high;j=(j|31)+1){
      const tile=tiles.get(key(i,j))
      if(!tile)continue
      const end=Math.min(i|31,right),last=Math.min(j|31,high)
      for(let b=j;b<=last;b++){
        const start=(b&31)*32+(i&31)
        for(let k=start;k<=start+end-i;k++)top=Math.max(top,tile[k])
      }
    }
    return top/10
  }
  return {record,at}
}
