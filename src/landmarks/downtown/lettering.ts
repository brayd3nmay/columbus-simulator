import * as THREE from 'three'
import type { Point } from './masonry.ts'

export type Inscription = {
  left: Point
  right: Point
  y: number
  height: number
  text: string
  color: string
  family: string
}

type Plate = { local: Inscription[], matrix: THREE.Matrix4, offset: (x:number,y:number,z:number)=>number }

// Billboard lettering remains fixed to the wall. Combining the signs for
// all buildings lets a skyline view submit a single draw for the type.
export class Lettering {
  private plates:Plate[]=[]

  append(local: Inscription[],matrix: THREE.Matrix4,offset: Plate['offset']) {
    if(local.length) this.plates.push({local,matrix,offset})
  }

  mesh(){
    if (typeof document==='undefined' || !this.plates.length) return
    const count=this.plates.reduce((n,plate)=>n+plate.local.length,0)
    const cols=Math.min(8,count), rows=Math.ceil(count/cols)
    const w=512, h=104
    const canvas=document.createElement('canvas')
    canvas.width=cols*w
    canvas.height=rows*h
    const ctx=canvas.getContext('2d')!
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    const point=new THREE.Vector3()
    const position:number[]=[], uv:number[]=[], grade:number[]=[], index:number[]=[]
    for(const {local,matrix,offset} of this.plates) {
      for(const {left,right,y,height,text,color,family} of local) {
        const k=position.length/12
        const x=k%cols*w, z=Math.floor(k/cols)*h
        ctx.save()
        ctx.font='bold 80px '+family
        ctx.fillStyle=color
        ctx.translate(x+w/2,z+h/2+1)
        ctx.scale((w-19)/ctx.measureText(text).width,1)
        ctx.fillText(text,0,0)
        ctx.restore()
        for(let j=0;j<4;j++) {
          const [px,pz]=j<2?left:right
          const high=j===0||j===3
          point.set(px,y+(high?0.5:-0.5)*height,pz).applyMatrix4(matrix)
          position.push(point.x,point.y,point.z)
          grade.push(offset(point.x,point.y,point.z))
          uv.push((x+(j<2?0:w))/canvas.width,1-(z+(high?4:h-4))/canvas.height)
        }
        const i=k*4
        index.push(i,i+1,i+2,i,i+2,i+3)
      }
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setIndex(index)
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geometry.setAttribute('groundOffset',new THREE.Float32BufferAttribute(grade,1))
    const map=new THREE.CanvasTexture(canvas)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    const material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false})
    const mesh=new THREE.Mesh(geometry,material)
    mesh.name='Downtown signage'
    return mesh
  }
}
