import * as T from 'three'
import { elevation } from './elevation'

/**
 * Landmark models are authored in metres above their own site. Mount rigid
 * assemblies on a single foundation. Footpaths and batches spread across
 * different sites follow the terrain at each vertex. Do this once at load
 * time, after collecting collision slices in the original local coordinates.
 */
export function placeModels(models:T.Object3D[]){
  const shared=new Map<T.BufferGeometry,number>()
  for(const model of models)model.traverse(obj=>{
    if(obj instanceof T.Mesh||obj instanceof T.Points||obj instanceof T.Line)
      shared.set(obj.geometry,1+(shared.get(obj.geometry)??0))
  })
  const p=new T.Vector3(),world=new T.Vector3(),up=new T.Vector3()
  const inverse=new T.Matrix4(),instance=new T.Matrix4()
  function place(obj:T.Object3D) {
    const anchor=obj.userData.elevationAnchor
    if(anchor){
      const h=elevation(anchor[0],anchor[1])
      if(obj.parent){
        world.setFromMatrixPosition(obj.matrixWorld)
        world.y+=h
        obj.position.copy(world.applyMatrix4(inverse.copy(obj.parent.matrixWorld).invert()))
      }else obj.position.y+=h
      obj.updateMatrix()
      return
    }
    if(obj instanceof T.Mesh||obj instanceof T.Points||obj instanceof T.Line){
      const inv=inverse.copy(obj.matrixWorld).invert().elements
      up.set(inv[4],inv[5],inv[6])
      if(obj instanceof T.InstancedMesh){
        for(let i=0;i<obj.count;i++){
          obj.getMatrixAt(i,instance)
          p.setFromMatrixPosition(instance)
          world.copy(p).applyMatrix4(obj.matrixWorld)
          p.addScaledVector(up,elevation(world.x,world.z))
          obj.setMatrixAt(i,instance.setPosition(p))
        }
        obj.instanceMatrix.needsUpdate=true
        obj.boundingSphere=null
        obj.boundingBox=null
      }else{
        if((shared.get(obj.geometry)??0)>1)obj.geometry=obj.geometry.clone()
        const geo:T.BufferGeometry=obj.geometry, positions=geo.getAttribute('position')
        const adjustment=geo.getAttribute('groundOffset')
        for(let i=0;i<positions.count;i++){
          p.fromBufferAttribute(positions,i)
          world.copy(p).applyMatrix4(obj.matrixWorld)
          const grade=elevation(world.x,world.z)+(adjustment?.getX(i)??0)
          p.addScaledVector(up,grade)
          positions.setXYZ(i,p.x,p.y,p.z)
        }
        positions.needsUpdate=true
        if(adjustment)geo.deleteAttribute('groundOffset')
        if(geo.boundingSphere)geo.computeBoundingSphere()
        if(geo.boundingBox)geo.computeBoundingBox()
      }
    }
    for(const child of obj.children)place(child)
  }
  for(const model of models){
    model.updateMatrixWorld(true)
    place(model)
    model.updateMatrixWorld(true)
  }
}
