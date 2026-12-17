import { Group } from 'three'
import type { City } from '../data'
import { SiteBatch } from './greek/foundation'
import { academic } from './laneCampus/academic'
import { fieldHouse, northwood } from './laneCampus/cottages'
import { laneGarage, unionNorth, unionSouth, westLane } from './laneCampus/parking'
import { laneMaterial, Parcel, type Pose } from './laneCampus/shell'
import { bakery, cafe, panera, point, type Door } from './laneCampus/shops'
import { lane, norwich } from './laneCampus/statehouse'
import { sullivant } from './laneCampus/sullivant'
import { bay } from './stadium/geometry'

type SiteRecord=[id:string,name:string,zone:number,pose:Pose,draw:(m:Parcel)=>void,door?:Door]

// Local frames follow the OpenStreetMap footprints. Floor changes and
// parapets use USGS 2022 elevations and Franklin County 2025 imagery.
// OSU building photos and Acock's project views inform the street details.
const parcels:SiteRecord[]=[
  ['a60344692','Ohio Union North Garage',0,[261.67,-1543.02,.15285],unionNorth],
  ['a308409350','Sullivant Hall',0,[278.55,-1606.41,.15594],sullivant],
  ['a317468546','Student Academic Services',1,[-354.47,-2331.32,-.06181],academic],
  ['a317468554','Lane Avenue Garage',1,[-355.9,-2291.59,-.06316],laneGarage],
  ['a322616840','300 West Lane Avenue',1,[-485.44,-2406.02,-.06364],panera,bakery],
  ['a325696304',"Women's Field House",2,[-776.19,-1457.26,.48345],fieldHouse],
  ['a325754994','Ohio Union South Garage',0,[271.69,-1486.72,.15079],unionSouth],
  ['a793654680','West Lane Avenue Garage',1,[-509.39,-2467.71,-.06066],westLane],
  ['a1095491620','Northwood–High Building',3,[162.77,-2528.43,-.0316],northwood],
  ['a1160004784','StateHouse Norwich',1,[-369.37,-2515.85,-.0609],norwich],
  ['a1232827692','Point on Lane',1,[-391.15,-2404.5,-.05692],point,cafe],
  ['a1232827696','StateHouse Lane',3,[-127.6,-2393.6,-.0493],lane],
]

export const laneCampusIds:string[]=parcels.map(([id])=>id)

export function prepareLaneCampus(city:City){
  // Move only the generated trees conflicting with the gates or canopies.
  for(const [index,x,z,u,v] of [[0,-47.1,0,-48.6,-4.8],[3,-17.9,36.4,-13.2,37.9],
    [1,37.2,-12.7,41,-14.6],[1,38.3,10.1,41.6,12.6],[8,22.6,-.7,24.9,6.1],
    [8,31.3,-2.2,31.3,3.7],[8,29.5,-12.2,29.1,-18.5]]){
    const f=bay(...parcels[index][3]),[a,,b]=f(x,0,z),[c,,d]=f(u,0,v)
    for(let i=0;i<city.trees.length;i+=3)if(Math.hypot(city.trees[i]-a,city.trees[i+1]-b)<.37){
      city.trees[i]=c
      city.trees[i+1]=d
      city.trees[i+2]=Math.min(city.trees[i+2],8.17)
    }
  }
  const row=bay(...parcels[9][3])
  for(const x of [-30,-21,-6.76,8.28,23.3,33.4]){
    const [u,,v]=row(x,0,23.439)
    city.trees.push(u,v,7.12+Math.sin(x)*1.37)
  }
}

export function createLaneCampus(city:City):Group {
  const group=new Group(),finish=laneMaterial()
  group.name='Lane and Union'
  const zones=['Union district','Lane Avenue','Field House','North High']
  const shells=zones.map(()=>new SiteBatch(finish))
  for(const [id,name,zone,pose,draw,door] of parcels){
    const m=new Parcel(finish,shells[zone],pose)
    draw(m)
    group.add(m.details(name))
    // Modeled buildings bypass the generated shop skin. Reconnect the
    // directory to the real face of the entry, including Panera's diagonal.
    if(door){
      const [u,v,angle,width]=door
      const [x,,z]=bay(...pose)(u,0,v),theta=pose[2]+angle
      for(const venue of city.venues??[])if(venue.building===id)
        venue.front=[x,z,Math.sin(theta),Math.cos(theta),width]
    }
  }
  shells.forEach((batch,i)=>batch.addTo(group,zones[i]+' shells'))
  return group
}

