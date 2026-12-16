import { Group } from 'three'
import type { City } from '../data'
import { college, lane } from './westCampus/agriculture'
import { finishes } from './westCampus/atlas'
import { District } from './westCampus/geometry'
import { plants } from './westCampus/plants'
import { recreation } from './westCampus/recreation'
import { encore, farmyards, pump } from './westCampus/farms'
import { research } from './westCampus/research'
import { prepareWetlands, wetlands, wetlandSurface } from './westCampus/wetlands'
import { sites } from './westCampus/survey'
import { veterinary } from './westCampus/veterinary'
import { dairySites, fourH, waterman } from './westCampus/waterman'

export const westCampusIds:string[]=Object.values(sites).map(v=>v[0])

/** Keep planted trees clear of wetland cells, covered entries and new structures. */
export function prepareWestCampus(city:City){
  prepareWetlands(city)
  const ids=new Set(westCampusIds)
  const parcels=city.buildings.filter(b=>ids.has(b.id)).map(b=>{
    const p=b.p
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
    for(let j=0;j<p.length;j+=2){
      x0=Math.min(x0,p[j]); x1=Math.max(x1,p[j])
      z0=Math.min(z0,p[j+1]); z1=Math.max(z1,p[j+1])
    }
    return {p,x0,x1,z0,z1}
  })
  const trees=city.trees
  function near(x:number,z:number){
    for(const [a,b,angle,w,d] of dairySites){
      const t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
      if(Math.abs((x-a)*c-(z-b)*s)<w/2+1&&Math.abs((x-a)*s+(z-b)*c)<d/2+1)return true
    }
    for(const {p,x0,x1,z0,z1} of parcels){
      if(x<x0-1.6||x>x1+1.6||z<z0-1.6||z>z1+1.6)continue
      let inside=false
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const dx=p[i]-p[j],dz=p[i+1]-p[j+1]
        const u=x-p[j],v=z-p[j+1]
        const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)))
        if((u-dx*t)**2+(v-dz*t)**2<2.56)return true
        if((p[i+1]>z)!==(p[j+1]>z)&&u<dx*v/dz)inside=!inside
      }
      if(inside)return true
    }
    return false
  }
  for(let j=trees.length-3;j>=0;j-=3){
    const x=trees[j],z=trees[j+1]
    if(x> -465||z> -1550)continue
    const entry=(x+1720.7)**2+(z+1995.1)**2<1 || (x+1390.4)**2+(z+1858.1)**2<1
    if(entry||near(x,z))trees.splice(j,3)
  }
}

/**
 * OSM parcels, 2025 city aerials and 2022 USGS 3DEP roof profiles. The
 * University's public building photographs inform the façades, with current
 * FITS spans for the newer Waterman dairying buildings. Hidden sides, service
 * plant, new roof heights and garden details are artistic estimates.
 * https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
 * https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1
 * https://maps.osu.edu/components/building_photos/building-image-340.jpg
 * https://fdc.osu.edu/MALC
 */
export function createWestCampus(city:City):Group {
  const root=new Group(),atlas=finishes()
  root.name='CFAES, Veterinary Medicine and Waterman'
  function add(name:string,x:number,z:number,draw:(district:District)=>void,range=465){
    const district=new District(atlas,city,x,z)
    draw(district)
    root.add(district.finish(name,range))
  }
  add('Lane Avenue agriculture',-1206,-2271,lane)
  add('Chadwick Arboretum and agriculture',-1351,-1980,d=>{college(d);plants(d)})
  add('Veterinary Medicine',-1301,-1718,veterinary)
  add('Adventure Recreation Center and Coffey Road',-1460,-1935,recreation,556)
  add('4-H Center and research barns',-1460,-2515,d=>{fourH(d);encore(d.parcel('encore'))})
  add('Waterman Agricultural and Natural Resources Laboratory',-2450,-2820,d=>{waterman(d);pump(d.parcel('pump'))},635)
  add('Waterman north fields and turfgrass',-2680,-3260,farmyards,625)
  add('West campus research and broadcasting',-2890,-2270,research,695)
  add('Olentangy River Wetland Research Park',-624,-3802,wetlands,496)
  root.add(wetlandSurface(city))
  return root
}
