import { Group } from 'three'
import type { City } from '../data'
import { makeAtlas } from './athletics/atlas'
import { sportsGrounds } from './athletics/fields'
import { lane, owensNorth } from './athletics/lane'
import { nicklaus, riverside } from './athletics/riverside'
import { schott } from './athletics/schott'
import { District } from './athletics/site'
import { diamonds, lacrosseStadium, nets, trackStadium } from './athletics/stands'
import { training, covelli } from './athletics/training'

export const athleticsIds:string[]=[
  'a60345126','a308409290','a308408840','a308409532','a308408916',
  'a1007778322','a317529148','a308408828',
  'a308409648','a1058976782','a1058976796','a1393502350',
  'a1143408290','a1143408292','a1143408294','a2230566516','a2295434562',
  'a1143408296','a1143408298','a1143408300','a1143408302','a1143408308',
  'a1143408310','a1143408378','a1143408380','a925170550','a884416702'
]

/** Keep the procedural tree infill off playing surfaces and entry plazas. */
export function prepareAthletics(city:City){
  const clear=[
    [-1388,-3130,-1262,-2941], // Jesse Owens
    [-1195,-2981,-936,-2830], // football practice lawns
    [-1248,-3030,-1154,-2944], // Buckeye Field
    [-1246,-3298,-1148,-3166], // lacrosse
    [-1081,-3261,-965,-3170], // outdoor tennis
    [-1045,-3392,-961,-3270], // field hockey
    [-1035,-2568,-987,-2434], // Schott entry plaza
    [-784,-2300,-657,-2231], // French Field House
    [-229,-2334,-216,-2312] // Jesse Owens North lobby
  ]
  const trees=city.trees
  for(let i=trees.length-3;i>=0;i-=3){
    const x=trees[i],z=trees[i+1]
    if(x < -1390||x > -210||z < -3395||z > -2230)continue
    if(clear.some(([left,top,right,bottom])=>x>left&&x<right&&z>top&&z<bottom))trees.splice(i,3)
  }
}

/** OSM plans checked against Columbus 2025 orthophotos and USGS 3DEP
 * OH_StatewideP3_5_B21. All architectural textures are painted at load time. */
export function createAthletics(city:City):Group {
  const group=new Group()
  group.name='Ohio State athletics'
  const atlas=makeAtlas()
  function add(name:string,x:number,z:number,build:(zone:District)=>void,range?:number){
    const zone=new District(atlas,city,x,z)
    build(zone)
    zone.addTo(group,name,range)
  }
  add('St. John Arena, French Field House & Ice Rink',-609.73,-2260.46,lane,730)
  add('Jesse Owens North',-259.3,-2325.86,owensNorth,370)
  add('Schottenstein Center',-1102,-2513.5,schott,800)
  add('Jack Nicklaus Museum',-992.75,-2764.92,nicklaus,450)
  add('Longaberger Alumni House & Fawcett Center',-776,-2753,riverside,720)
  add('Covelli Center & Jesse Owens Memorial Stadium',-1369,-3090,zone=>{
    covelli(zone)
    trackStadium(zone)
  },800)
  add('Woody Hayes, Schumaker, Ty Tucker & Lacrosse Stadium',-1127,-3127,zone=>{
    training(zone)
    lacrosseStadium(zone)
    nets(zone)
  },870)
  add('Bill Davis Stadium & Buckeye Field',-1220,-2824,diamonds,750)
  sportsGrounds(group)
  return group
}
