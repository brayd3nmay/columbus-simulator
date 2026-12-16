import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Euler, Group, IcosahedronGeometry,
  InstancedMesh, Material, Matrix4, MeshLambertMaterial, Quaternion, Vector3,
} from 'three'

const box = new BoxGeometry()
const rod = new CylinderGeometry(1, 1, 1, 8)
const fruit = new IcosahedronGeometry(1)
const vertical = new Vector3(0, 1, 0)

type Instance = { matrix: Matrix4, color: Color }
type Point = [number, number, number]

/** Instance by shape and finish so repeated trusses, shelving and produce are inexpensive. */
export class Market {
  private batches = new Map<Material, Map<BufferGeometry, Instance[]>>()
  private basis = new Matrix4()
  readonly group = new Group()
  constructor(public matte: Material = new MeshLambertMaterial()) {}

  place(x:number, y:number, z:number, yaw:number, draw:()=>void) {
    const old=this.basis
    this.basis=old.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x,y,z))
    draw()
    this.basis=old
  }

  transform(x:number,y:number,z:number,yaw=0,pitch=0,roll=0) {
    const rot = new Euler(pitch,yaw,roll,'YXZ')
    return new Matrix4().makeRotationFromEuler(rot).setPosition(x,y,z).premultiply(this.basis)
  }

  private add(geometry: BufferGeometry, material: Material, color: number, matrix: Matrix4, x:number,y:number,z:number) {
    let shapes=this.batches.get(material)
    if(!shapes)this.batches.set(material,shapes=new Map())
    let draws=shapes.get(geometry)
    if(!draws)shapes.set(geometry,draws=[])
    draws.push({matrix:matrix.scale(new Vector3(x,y,z)),color:new Color(color)})
  }

  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,mat=this.matte,yaw=0,pitch=0,roll=0) {
    this.add(box,mat,c,this.transform(x,y,z,yaw,pitch,roll),w,h,d)
  }

  fruit(c:number,x:number,y:number,z:number,w:number,h:number,d:number,roll=0,yaw=0,mat=this.matte) {
    this.add(fruit,mat,c,this.transform(x,y,z,yaw,0,roll),w,h,d)
  }

  cylinder(c:number,x:number,y:number,z:number,r:number,h:number,mat=this.matte) {
    this.add(rod,mat,c,this.transform(x,y,z),r,h,r)
  }

  beam(c:number,from:Point,to:Point,r:number,mat=this.matte) {
    const a=new Vector3(...from), b=new Vector3(...to)
    const axis=b.clone().sub(a)
    const q=new Quaternion().setFromUnitVectors(vertical,axis.clone().normalize())
    const matrix=new Matrix4().makeRotationFromQuaternion(q).setPosition(a.lerp(b,.5)).premultiply(this.basis)
    this.add(rod,mat,c,matrix,r,axis.length(),r)
  }

  build() {
    for(const [material,shapes] of this.batches) {
      for(const [geometry,draws] of shapes) {
        const mesh=new InstancedMesh(geometry,material,draws.length)
        draws.forEach(({matrix,color},i)=>{
          mesh.setMatrixAt(i,matrix)
          mesh.setColorAt(i,color)
        })
        this.group.add(mesh)
      }
    }
    this.batches.clear()
    return this.group
  }
}
