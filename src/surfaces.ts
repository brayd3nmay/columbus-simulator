import { BufferAttribute, InstancedBufferAttribute, Mesh, StaticDrawUsage, type Object3D } from 'three'

// Use normalized integer attributes for bounded material values. Dark brick
// and glass are already in linear light, so 8-bit RGB would lose shadow detail.
// Keep all world positions, tiled UVs and HDR colors at full precision.
function unitRange(source:Float32Array) {
  for(let i=0;i<source.length;i++)if(source[i]<0||source[i]>1)return false
  return true
}

export function packSurfaces(models:Object3D[]){
  for(const model of models)model.traverse(obj=>{
    if(!(obj instanceof Mesh))return
    const g=obj.geometry
    for(const name of ['normal','color','uv','glow','glazing']){
      const attribute=g.getAttribute(name)
      if(!(attribute instanceof BufferAttribute)||attribute instanceof InstancedBufferAttribute||attribute.usage!==StaticDrawUsage||
        !(attribute.array instanceof Float32Array)||attribute.count<64)continue
      const values=attribute.array
      if(name==='normal'){
        const bytes=new Int8Array(values.length)
        for(let i=0;i<values.length;i++)bytes[i]=Math.round(values[i]*127)
        g.setAttribute(name,new BufferAttribute(bytes,attribute.itemSize,true))
      }else if(unitRange(values)){
        const words=new Uint16Array(values.length)
        for(let i=0;i<values.length;i++)words[i]=Math.round(values[i]*65535)
        g.setAttribute(name,new BufferAttribute(words,attribute.itemSize,true))
      }
    }
  })
}
