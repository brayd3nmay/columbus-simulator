import { test } from 'node:test'
import assert from 'node:assert/strict'
import { InstancedMesh, Matrix4, Scene, Texture, Vector3 } from 'three'
import { createSky } from '../src/sky.ts'
import { foliage } from '../src/trees.ts'

test('High and 15th keeps each crown aligned with its trunk across tile changes',()=>{
  const highStreet=[180,-1690,8,308,-1685.3,16.6,309.5,-1697.4,8.6,435,-1708,9]
  const {update,group}=foliage(highStreet,new Texture(),createSky(new Scene()).uniforms)
  const leaves=group.getObjectByName('Leaf clusters') as InstancedMesh
  const trunks=group.getObjectByName('Tree trunks') as InstancedMesh
  assert.equal(leaves.instanceMatrix,trunks.instanceMatrix)
  const poses=new Set<string>()
  const slots=new Set<number>()
  const tree=new Matrix4()
  for(const [x,y,z] of [[290,5,-1700],[318,15,-1701],[336,1.68,-1681],[308,63,-1685],[209,2,-1690]]){
    update(new Vector3(x,y,z))
    assert.equal(leaves.count,trunks.count)
    let found=false
    for(let i=0;i<leaves.count;i++){
      leaves.getMatrixAt(i,tree)
      if(tree.elements[12]!==308)continue
      found=true
      slots.add(i)
      poses.add(JSON.stringify([tree.elements,leaves.instanceColor!.getX(i)]))
    }
    assert.ok(found)
  }
  assert.ok(slots.size>1)
  assert.equal(poses.size,1)
})
