import { Box3, Vector3, type Sphere } from 'three'

type Bounded = { bounds: Box3 | Sphere }
type Slot<T,V> = { tile:T; order:number; seen:number; value?:V }

// Only footprint metadata lives in the spatial index. Build the current draw
// set immediately, then fill a short buffer ahead of it between camera moves.
// Evict later than we load, so crossing a street corner never churns a tile.
export function detailTiles<T extends Bounded,V extends object>(
  tiles:T[], range:number, build:(tile:T)=>V, release?:(value:V)=>void
) {
  const size=320, margin=96, retain=188, step=24
  const cells=new Map<number,Slot<T,V>[]>()
  const bounds=new Box3()
  function visit(x0:number,z0:number,x1:number,z1:number,fn:(id:number)=>void){
    for(let x=Math.floor(x0/size);x<=Math.floor(x1/size);x++){
      for(let z=Math.floor(z0/size);z<=Math.floor(z1/size);z++)fn(x*1024+z)
    }
  }
  tiles.forEach((tile,order)=>{
    const box=tile.bounds instanceof Box3 ? tile.bounds : tile.bounds.getBoundingBox(bounds)
    const slot={tile,order,seen:0}
    visit(box.min.x,box.min.z,box.max.x,box.max.z,key=>{
      if(!cells.has(key))cells.set(key,[])
      cells.get(key)!.push(slot)
    })
  })
  const anchor=new Vector3(Infinity,Infinity,Infinity)
  const resident:Slot<T,V>[]=[], pending:Slot<T,V>[]=[], values:V[]=[]
  const target=new Vector3()
  let pass=0, warmUntil=0, rescan=false
  function preload(x:number,z:number){
    target.set(x,20,z)
    warmUntil=performance.now()+3000
    rescan=true
  }
  function update(eye:Vector3):readonly V[]{
    if(warmUntil && (performance.now()>=warmUntil || target.distanceToSquared(eye)<step*step)){
      warmUntil=0
      rescan=true
    }
    let changed=false
    if(rescan||anchor.distanceToSquared(eye)>=step*step){
      rescan=false
      const distance=({tile}:Slot<T,V>)=>warmUntil?
        Math.min(tile.bounds.distanceToPoint(eye),tile.bounds.distanceToPoint(target)):
        tile.bounds.distanceToPoint(eye)
      anchor.copy(eye)
      pass++
      pending.length=0
      for(let i=resident.length-1;i>=0;i--){
        const slot=resident[i]
        if(distance(slot)<=range+retain)continue
        release?.(slot.value!)
        slot.value=undefined
        resident.splice(i,1)
        changed=true
      }
      const r=range+margin
      function consider(key:number){
        const bucket=cells.get(key)
        if(!bucket)return
        for(const slot of bucket){
          if(slot.seen===pass||slot.value!==undefined)continue
          slot.seen=pass
          if(distance(slot)<=r)pending.push(slot)
        }
      }
      visit(eye.x-r,eye.z-r,eye.x+r,eye.z+r,consider)
      if(warmUntil)visit(target.x-r,target.z-r,target.x+r,target.z+r,consider)
      // Nearest first. Replacing a flight destination discards its old queue.
      pending.sort((a,b)=>distance(b)-distance(a))
    }
    if(pending.length){
      const until=performance.now()+.75
      for(let i=pending.length-1;i>=0;i--){
        const slot=pending[i]
        if(performance.now()>=until && slot.tile.bounds.distanceToPoint(eye)>range)continue
        slot.value=build(slot.tile)
        pending.splice(i,1)
        resident.push(slot)
        changed=true
      }
    }
    if(changed){
      // Preserve the original order when assembling bounded instance buffers.
      resident.sort((a,b)=>a.order-b.order)
      values.length=0
      for(const slot of resident)values.push(slot.value!)
    }
    return values
  }
  return {update,preload}
}
