import type { Mesh, BufferGeometry, MeshLambertMaterial } from 'three'
import { elevation } from '../../elevation'
import { frame, LawnGeometry, link, M, Motion, move, V } from '../../pedestrians/lawnGeometry'
import { student } from '../../pedestrians/lawnStudents'

// The lawn students normally sit cross-legged. Keep their hand, head and prop
// animation, but bend the legs over the seat and put both shoes on the grade.
class Readers extends LawnGeometry {
  seat = new M()
  drop = 0
  paving = 0

  override student(...args:Parameters<LawnGeometry['student']>) {
    const joints=args[1]
    for(const side of [-1,1]) {
      const hip=new V(.093*side,.143,0)
      const knee=new V(.129*side,.144,.411)
      const step=.513+side*.031
      const foot=new V(.134*side,0,step).applyMatrix4(this.seat)
      const ankle=new V(.134*side,elevation(foot.x,foot.z)-this.drop+this.paving+.083,step)
      joints[side]=link(hip,knee,.44).multiply(move(-side*.093,-.9,0)).premultiply(this.seat)
      joints[2*side]=link(knee,ankle,.44).multiply(move(-side*.093,-.46,0)).premultiply(this.seat)
      joints[3*side]=frame(ankle.x,ankle.y,ankle.z,.174*side)
        .multiply(move(-side*.093,-.074,0)).premultiply(this.seat)
    }
    super.student(...args)
  }
}

export function readers() {
  const people=new Readers(),motion=new Motion()
  const datum=elevation(-185,-1449)
  // Each row shares one detailed range and one distant range. Concatenating
  // indices once lets us switch the closest row without streaming new buffers.
  const positions=[[-165.2,-1418],[-173,-1473],[-205,-1421]]
  const batches:{start:number,end:number}[]=[]
  const section=(draw:()=>void)=>{
    for(const near of [false,true]) {
      const start=people.indices.length
      people.near=near
      draw()
      batches.push({start,end:people.indices.length})
    }
  }
  const sit=(x:number,z:number,angle:number,h:number,style:number,pose:'book'|'laptop'|'sit')=>{
    people.paving=z<-1470?.091:z<-1420?.052:.061
    people.drop=elevation(x,z)+h-.045
    people.seat=frame(x,people.drop-datum,z,angle)
    student(people,motion,people.seat,style,pose)
  }
  // Adirondack chairs on the southern bend and black recliners on the north terrace.
  section(()=>{
    sit(-168.441,-1415.89,3.807,.375,12,'book')
    sit(-165.118,-1418.106,3.668,.375,24,'laptop')
    sit(-162.639,-1419.285,3.509,.375,5,'sit')
  })
  section(()=>{
    sit(-175.01,-1473.274,-.15,.427,8,'book')
    sit(-170.887,-1473.099,-.221,.427,4,'sit')
  })
  section(()=>{
    sit(-211.248,-1420.21,3.416,.473,5,'laptop')
    sit(-205.264,-1421.346,3.225,.473,17,'sit')
    sit(-204.363,-1421.411,3.245,.473,0,'sit')
    sit(-198.48,-1421.57,Math.PI,.473,13,'book')
  })
  const original=people.indices.slice()
  people.indices.length=0
  const ranges:{start:number,count:number}[]=[]
  for(let level=-1; level<positions.length; level++) {
    const start=people.indices.length
    for(let i=0; i<positions.length; i++) {
      const block=batches[i*2+Number(i===level)]
      for(let j=block.start;j<block.end;j++) people.indices.push(original[j])
    }
    ranges.push({start,count:people.indices.length-start})
  }

  const {group,surface}=people.build(motion)
  const mesh=group.children[0] as Mesh<BufferGeometry,MeshLambertMaterial>
  mesh.removeFromParent()
  mesh.name='Reading by Mirror Lake'
  mesh.userData.elevationAnchor=[-185,-1449]
  mesh.frustumCulled=true
  mesh.material.transparent=true
  const levels=positions.map(([x,z])=>new V(x,elevation(x,z)+1,z))
  mesh.onBeforeRender=(_,__,camera)=>{
    const eye=camera.position
    const active=(eye.x+190)**2+(eye.z+1449)**2+eye.y**2<149**2
    if(!active) {
      surface.setDrawRange(0,0)
      return
    }
    let range=ranges[0], nearest=21*21
    if(eye.y>datum-.6) for(let i=0;i<levels.length;i++){
      const d=eye.distanceToSquared(levels[i])
      if(d<nearest){nearest=d;range=ranges[i+1]}
    }
    surface.setDrawRange(range.start,range.count)
    const t=performance.now()*.001
    for(let i=1;i<motion.transforms.length;i++) motion.step(i,t)
  }
  return mesh
}
