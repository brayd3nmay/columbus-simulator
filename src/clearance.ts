import type { Vector3 } from 'three'

// A sparse one-metre height field for custom geometry. OSM footprints alone
// miss eaves, setbacks, upper decks and overhanging glass on the taller towers.
export function roofIndex() {
  const tiles=new Map<number,Uint16Array>()
  const key=(x:number,z:number)=>(x>>5)*512+(z>>5)
  function span(left:number,right:number,z:number,h:number){
    let x=Math.floor(left)
    const y=Math.ceil(h*10)
    while(x<=right) {
      const id=key(x,z)
      let row=tiles.get(id)
      if(!row){row=new Uint16Array(1024);tiles.set(id,row)}
      const end=Math.min((x|31),right)
      for(let k=(z&31)*32+(x&31);x<=end;x++,k++)if(y>row[k])row[k]=y
    }
  }
  function record(a:Vector3,b:Vector3,c:Vector3) {
    const h=Math.max(a.y,b.y,c.y)
    if(h<2.05)return
    if(a.z>b.z){const p=a;a=b;b=p}
    if(a.z>c.z){const p=c;c=a;a=p}
    if(b.z>c.z){const p=b;b=c;c=p}
    const first=Math.floor(a.z),last=Math.floor(c.z)
    if(first===last){span(Math.min(a.x,b.x,c.x),Math.max(a.x,b.x,c.x),first,h);return}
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
    for(let a=Math.floor(x-radius);a<=x+radius;a++)for(let b=Math.floor(z-radius);b<=z+radius;b++){
      const tile=tiles.get(key(a,b))
      if(tile)top=Math.max(top,tile[(b&31)*32+(a&31)])
    }
    return top/10
  }
  return {record,at}
}
