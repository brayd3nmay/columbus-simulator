import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshLambertMaterial, Shape,
  ShapeGeometry, SRGBColorSpace, Vector2,
} from 'three'
import { random } from '../../data'
import type { Masonry } from '../oval/masonry'
import type { Point, Site } from './structure'

export function gardenArc(i:number,r:number):Site {
  const a=(i/24-.5)*2.54
  return [197.07+r*Math.cos(a),-1652.87+r*Math.sin(a)]
}

export function gardenBoundary(): Site[] {
  const outline:Site[]=[[197.41,-1665.8],[214.82,-1664.56],[212.78,-1638.96],[199.36,-1640.08]]
  for(let i=24;i>=0;i--) outline.push(gardenArc(i,7.25))
  return outline
}

export function turf() {
  const coords=gardenBoundary().map(([x,z])=>new Vector2(x,-z))
  const geometry = new ShapeGeometry(new Shape(coords))
  geometry.rotateX(-Math.PI/2)
  const {position,uv}=geometry.attributes
  for(let i=0;i<uv.count;i++) {
    uv.setXY(i,(position.getX(i)-197)/18,(position.getZ(i)+1666)/28)
  }
  const width=256,height=384
  const pixels=new Uint8Array(width*height*4)
  const rand=random(1989)
  for(let j=0;j<height;j++) {
    const v=28*(j+.5)/height
    for(let i=0;i<width;i++) {
      const u=18*(i+.5)/width
      const border=Math.min(1,Math.abs(v-.074*u-2.57)*.48+.43)
      const turf=11*Math.cos(u*1.8+.15*v)+4*Math.cos(v*4.21+.67*u)
      const grain=(rand()-.5)*46+7*Math.cos(u*7-v*9.6)+turf
      const p=(i+j*width)*4
      pixels[p]=(125+grain)*border
      pixels[p+1]=(158+grain)*border
      pixels[p+2]=(78+grain*.6)*border
      pixels[p+3]=255
    }
  }
  const map=new DataTexture(pixels,width,height)
  map.colorSpace=SRGBColorSpace
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.anisotropy=4
  map.generateMipmaps=map.needsUpdate=true
  const lawn=new Mesh(geometry,new MeshLambertMaterial({map}))
  lawn.position.y=1.91
  return lawn
}

export function shrubs(m:Masonry) {
  const rand=random(1893)
  const leaves = [0x576a32,0x5e8142,0x588039,0x4b6936,0x708f44]
  const flowers = [0xdb4933,0xec694d,0xdf9a44,0xaa1b40,0xd33136]
  function cluster(x:number,y:number,z:number,r:number,tone:number) {
    function ring(a:number,d:number,h:number):Point {
      const width = r*d*(.85+rand()*.3)
      return [x+Math.cos(a)*width,y+h*r,z+Math.sin(a)*width]
    }
    const top:Point = [x+r*.06,y+r*.74,z-r*.11]
    const base:Point[]=[],middle:Point[]=[]
    for(let i=0;i<7;i++) {
      const a=i*2*Math.PI/7
      base.push(ring(a,1,0))
      middle.push(ring(a+.14,.72,.34+rand()*.22))
    }
    for(let i=0;i<7;i++) {
      const j=(i+1)%7
      m.face(tone,base[j],base[i],middle[i],middle[j],.32)
      m.face(tone,middle[j],middle[i],top)
    }
  }
  for(let i=0;i<63;i++) {
    const x=199.14+rand()*14.31
    const z=-1664.73+(x-197)*.07+rand()*2.48
    const r=.46+rand()*.53
    cluster(x,1.89,z,r,leaves[i%leaves.length])
    if (i%3===0) {
      for(let j=0;j<5;j++) cluster(x+(rand()-.5)*r,1.92+r*.57,z+(rand()-.5)*r,.12+rand()*.14,flowers[i%5])
    }
  }
  for (const [x,z] of [[312.85,-1675.3],[320.11,-1670.84]]) {
    for(let i=0;i<16;i++) {
      const a=i*2.4, r=i*.041, px=x+r*Math.sin(a),pz=z+r*Math.cos(a)
      cluster(px,.59,pz,.58,leaves[i%5])
      if(i%2===0) cluster(px,.93,pz,.21,flowers[i%5])
    }
  }
}
