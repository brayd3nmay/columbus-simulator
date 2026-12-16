import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh,
  LOD, MeshLambertMaterial, Object3D,
} from 'three'
import { random } from '../../data'
import { Masonry } from '../oval/masonry'
import type { Point } from './forms'
import { planters } from './terrace'

type Plant = [number,number,number,number,number,number]
type Species = 'shrub' | 'grass' | 'scarlet' | 'ivory'

// Each species gets a reusable three-dimensional spray of leaves. The stems
// bend outward, with a darker underside and brighter, sunlit tips.
function plantGeometry(species: Species) {
  const rng=random(630)
  const shrub=species==='shrub', grass=species==='grass'
  const count=shrub?85:grass?33:42
  const pos:number[]=[],colors:number[]=[]
  const col=new Color()
  function triangle(a:Point,b:Point,c:Point,p:number,shade:number) {
    col.setHex(p)
    pos.push(...a,...b,...c)
    for(const f of [.42,.86,1.08])colors.push(col.r*f*shade,col.g*f*shade,col.b*f*shade)
  }
  const leaf=shrub?[0x5e9634,0x799a3b,0x5d8c39,0x7aaf42]:
    grass?[0x82aa47,0xabbe56,0x91b045,0xc2c555]:[0x456c24,0x6c9d42,0x4c812c]
  for(let i=0;i<count;i++){
    const angle=i*2.39996,r=.18+.86*Math.sqrt((i+.44)/count)
    const p=leaf[Math.floor(rng()*leaf.length)]
    const h=(.79+rng()*.24)*(grass?1.25-r*.57:1.06-r*r*.47)
    const width=grass?.071:shrub?.186:.205
    const x=Math.cos(angle),z=Math.sin(angle),l=grass?.57:.72
    const a:Point=[x*r*.221,.038,z*r*.221]
    const b:Point=[x*r*l-z*width,h*.754,z*r*l+x*width]
    const c:Point=[x*r,h,z*r]
    const d:Point=[x*r*l+z*width,h*.72,z*r*l-x*width]
    triangle(a,b,c,p,.83)
    triangle(a,c,d,p,1.17)
    if (shrub) {
      triangle([b[0],h*.65,b[2]],[c[0],h,c[2]],[x*r*.94-z*.16,h+.079,z*r*.94+x*.16],p,1.38)
    }
  }
  if(!shrub&&!grass) for(let i=0;i<15;i++) {
    const theta=i*2.39996,r=Math.sqrt((i+.1)/15)*.882
    const x=Math.cos(theta)*r,z=Math.sin(theta)*r,h=1.085-.41*r*r+.194*rng()
    const size=.091+.082*rng(), tone=rng()
    const paint=species==='scarlet'?(tone>.45?0xff352e:0xe61e36):(tone>.56?0xffefd6:0xfffafa)
    for (let j=0;j<5;j++) {
      const a=j*Math.PI*.4, dx=Math.cos(a)*size,dz=Math.sin(a)*size
      triangle([x,h-.03,z],[x+dx-dz*.54,h+.051,z+dz+dx*.54],[x+dx+dz*.54,h+.074,z+dz-dx*.54],paint,1.42)
    }
    triangle([x-.045,h,z-.04],[x,h+.036,z+.04],[x+.052,h+.015,z-.012],0xffc14d,1.36)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  return geometry
}

export function gardens(m:Masonry) {
  const rng=random(1791)
  const species:Record<Species,Plant[]>={shrub:[],grass:[],scarlet:[],ivory:[]}
  function add(kind:Species,x:number,y:number,z:number,w:number,h:number) {
    species[kind].push([x,y,z,w,h,rng()*Math.PI*2])
    m.contact(x,z,w*3.9,w*3.53)
  }
  function bloom(x:number,y:number,z:number,w:number) {
    add(rng()<.736?'scarlet':'ivory',x,y,z,w,w*(.937+.26*rng()))
  }
  for(const s of [-1,1]) {
    for (const [x,z] of planters) {
      add('grass',x*s,.622,z,.37,.711+rng()*.26)
      for (let i=0;i<7;i++) {
        const a=i*2*Math.PI/7
        bloom(x*s+Math.cos(a)*.328,.58,z+Math.sin(a)*.328,.241+rng()*.09)
      }
    }
    for(let i=0;i<21;i++) {
      const x=(8.536+i*.706)*s
      add('shrub',x,.083,1.485+rng()*.344,.868+rng()*.234,.92+rng()*.576)
      add('grass',x,.091,2.358+rng()*.286,.394+rng()*.207,.531+rng()*.457)
      bloom(x+s*.186,.083,2.677,.314+rng()*.163)
    }
    for(const x of [8.8,13.1,17.21,21.27])add('shrub',x*s,.162,1.024,.934,1.86+rng()*.487)
    // A low crescent behind each brick seat wall leaves a clear gap for the
    // transverse walk, with the two big canopy trees framing the terrace.
    for(let i=0;i<14;i++) {
      const x=3.922+.469*i,z=19.69+.038*(x-5.55)**2
      add('shrub',x*s,.029,z,.636+rng()*.173,.546+rng()*.593)
      bloom(x*s,.027,z+.56,.324+rng()*.183)
      if(i%3===1)add('grass',x*s,.034,z+.28,.414,.869+rng()*.32)
    }
    for(let j=0;j<11;j++) {
      const z=4.257+j*.687
      add('shrub',(15.231+.174*rng())*s,.034,z,.79,.791+.516*rng())
      if(j%2===1)bloom(15.819*s,.043,z,.388)
    }
  }
  // Drop the small-scale foliage outside the library precinct.
  const plants=new Group(),lod=new LOD(),object=new Object3D()
  const material=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  for (const kind of Object.keys(species) as Species[]) {
    const positions=species[kind]
    const mesh=new InstancedMesh(plantGeometry(kind),material,positions.length)
    for(let j=0;j<positions.length;j++){
      const [x,y,z,w,h,a]=positions[j]
      object.position.set(x,y,z)
      object.scale.set(w,h,w*(.85+rng()*.24))
      object.rotation.y=a
      object.updateMatrix()
      mesh.setMatrixAt(j,object.matrix)
    }
    plants.add(mesh)
  }
  lod.addLevel(plants,0)
  lod.addLevel(new Group(),188,.07)
  return lod
}

export function leafLitter(m:Masonry) {
  const rng=random(291)
  const colors=[0xae8531,0xc79942,0xe8b245,0xb54b23,0x976832,0xd76d2b,0x83602b]
  for(const s of [-1,1]) {
    for(let i=0;i<442;i++) {
      const z=2+rng()**1.3*81
      const x=s*((z<18?3.04:z<38?2.23:1.897)+(rng()-.177)*rng()*9.06)
      const a=rng()*Math.PI*2
      const l=.037+rng()*.082,w=.46*l
      const dx=Math.cos(a),dz=Math.sin(a)
      const y=z<19?.05:.067
      const p=colors[Math.floor(rng()*colors.length)]
      m.face(p,[x-l*dx,y,z-l*dz],[x-dz*w,y+.006,z+dx*w],[x+l*dx,y+.014,z+l*dz],[x+dz*w,y+.008,z-dx*w],.72)
    }
  }
}
