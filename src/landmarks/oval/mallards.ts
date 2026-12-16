import {
  BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedMesh,
  Matrix4, MeshLambertMaterial, Sphere, Vector3,
} from 'three'

// The y=0 plane cuts the hull just below the wing. The two fading wake ribbons
// share the bird's transform, so a family of birds still takes just two draws.
function bird(drake:boolean) {
  const vertices:number[]=[], colors:number[]=[], indices:number[]=[]
  const c=new Color()
  function lobe(paint:number,x:number,y:number,z:number,rx:number,ry:number,rz:number,tilt=0,n=8,rows=5) {
    c.setHex(paint)
    const first=vertices.length/3
    for(let i=0;i<=rows;i++) {
      const a=Math.PI*i/rows, r=Math.sin(a)
      for(let j=0;j<n;j++) {
        const b=j*2*Math.PI/n, dx=r*rx*Math.sin(b), h=Math.cos(a)*ry
        vertices.push(x+dx*Math.cos(tilt)-h*Math.sin(tilt),y+h*Math.cos(tilt)+dx*Math.sin(tilt),z+r*rz*Math.cos(b))
        const value=.73+.27*Math.cos(a)
        colors.push(c.r*value,c.g*value,c.b*value,1)
        if(i===rows) continue
        const k=first+i*n+j, next=first+i*n+(j+1)%n
        if(i!==0) indices.push(k,k+n,next)
        if(i!==rows-1) indices.push(next,k+n,next+n)
      }
    }
  }

  const head=drake ? 0x136452 : 0xb79059
  lobe(drake?0xc7baa4:0xa3764b,-.034,.06,0,.287,.111,.12,.006,10,6)
  lobe(drake?0x7e3e27:0xa47d53,.136,.089,0,.132,.117,.11,.296)
  lobe(head,.185,.207,0,.063,.084,.065,-.199)
  if(drake) lobe(0xfbf9e5,.182,.195,0,.072,.018,.073,-.092,8,3)
  lobe(head,.204,.277,0,.086,.084,.083,-.081,10,6)
  lobe(drake?0xeab441:0xe38930,.315,.251,0,.084,.021,.047,-.12,7,4)
  lobe(0x443e33,-.248,.127,0,.122,.027,.076,-.231,6,4)
  for(const side of [-1,1]){
    lobe(drake?0x817665:0x805b41,-.103,.105,side*.087,.179,.06,.048,-.177,8,4)
    lobe(0x474f7e,-.146,.115,side*.13,.068,.024,.009,-.16,6,3)
    lobe(0x140e0b,.236,.289,side*.075,.014,.014,.014,0,6,3)
    const start=vertices.length/3
    for(let i=0;i<=8;i++) {
      const t=i/8
      const d=.033+Math.sqrt(t)*.24+t*t*.322
      for(const s of [-1,1]){
        vertices.push(.225-t*1.589,.022,side*(d+s*(.012+t*.031)))
        colors.push(.75,.921,.962,(1-t)*.671)
      }
      const j=start+i*2
      if(i===8)continue
      if(side===1) indices.push(j,j+2,j+1,j+2,j+3,j+1)
      else indices.push(j,j+1,j+2,j+2,j+1,j+3)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new Float32BufferAttribute(colors,4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

type Lane=[number,number,number,number,number,number,number]

export function mallards() {
  const group=new Group()
  group.name='Mirror Lake mallards'
  group.userData.elevationAnchor=[-185.2,-1448.7]
  group.position.set(-185.2,-.594,-1448.7)
  const material=new MeshLambertMaterial({vertexColors:true,transparent:true})
  const pose=new Matrix4(), size=new Vector3()
  function flock(drake:boolean,lanes:Lane[]) {
    const mesh=new InstancedMesh(bird(drake),material,lanes.length)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.boundingSphere=new Sphere(new Vector3(-10,0,4),49)
    mesh.renderOrder=8
    function move(t:number) {
      for(let j=0;j<lanes.length;j++) {
        const [x,z,rx,rz,phase,rate,k]=lanes[j]
        const a=t*rate+phase, c=Math.cos(a), s=Math.sin(a)
        const heading=Math.atan2(rz*s*rate,rx*c*rate)
        pose.makeRotationY(heading).scale(size.setScalar(k)).setPosition(
          x+rx*s+.197*Math.cos(t*.39+phase),.009*Math.sin(t*2.7+phase),z+rz*c)
        mesh.setMatrixAt(j,pose)
      }
      mesh.instanceMatrix.needsUpdate=true
    }
    move(0)
    mesh.onBeforeRender=(_,__,camera)=>{
      const eye=camera.position
      mesh.count=(eye.x+198)**2+(eye.z+1445)**2+eye.y**2<270**2 ? lanes.length : 0
      if(mesh.count)move(performance.now()*.001)
    }
    group.add(mesh)
  }
  flock(true,[[-2,11.3,10,3.83,.27,.051,1.04],[-38,8.01,10,5.87,1.17,-.044,1.09],
    [12,-13.5,5.73,3.64,.7,.074,1.07]])
  flock(false,[[-2.5,11.1,9.27,3.247,-.024,.051,1],[-2.5,11.6,9.48,3.114,-.197,.051,.58],
    [-2.4,11.08,9.38,3.133,-.285,.051,.531],[-38,8,9.3,5.12,1.53,-.044,.919],
    [12,-13.51,5.09,3.24,.32,.074,.962]])
  return group
}
