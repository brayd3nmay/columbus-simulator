import { Group } from 'three'
import type { City } from '../data'
import { site, type Site } from './northHalls/details'
import { district, scott } from './northHalls/district'
import { materials, Yard } from './northHalls/materials'
import { mendoza, older } from './northHalls/older'
import { curl, davis, lawns, northRec } from './northHalls/plaza'
import { lawrence, tower } from './northHalls/towers'

// Exterior references for the North Residential District
// https://housing.osu.edu/hms/roomsearch?campus=1
// https://tc.design/projects/north-campus-residential-district
// https://slec.osu.edu/explore-venues/outdoor-event-spaces/town-square
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
// Original geometry in local metres. Roof equipment and unseen elevations
// are estimates, and the tower screen carries an original Town Square graphic.
//
// OpenStreetMap way IDs and the primary axis of each footprint, measured
// clockwise from east in the simulator's local metre grid.
const catalog:[string,number,(s:Site)=>void][]=[
  ['a308409552',3.37,older],    // Haverfield
  ['a308409556',3.13,older],    // Halloran
  ['a308409592',3.29,older],    // Archer
  ['a308409624',3.69,older],    // Norton
  ['a308409628',3.03,older],    // Barrett
  ['a308409632',3.31,tower],    // Taylor
  ['a308409636',3.24,tower],    // Drackett
  ['a308409640',3.02,tower],    // Jones
  ['a308409642',3.27,older],    // Houck
  ['a321252484',3.31,mendoza],
  ['a751451380',3.22,district], // Torres
  ['a751457790',3.50,curl],
  ['a751671884',3.58,district], // Raney
  ['a751712376',-8.33,district],// Bowen
  ['a793548048',3.40,lawrence],
  ['a909924702',3.16,district], // Nosker
  ['a909924708',3.22,district], // Blackburn
  ['a909924710',3.51,northRec],
  ['a909924722',3.09,district], // Busch
  ['a909924730',3.28,district], // Houston
  ['a909924744',3.52,scott],
  ['a1077194156',-7.65,davis]
]

export const northHallsIds:string[]=catalog.map(([id])=>id)

export function createNorthHalls(city:City):Group {
  const group=new Group()
  group.name='North Campus residence halls and Town Square'
  const finish=materials(),main=new Yard(finish),lane=new Yard(finish)
  const byId=new Map(city.buildings.filter(b=>northHallsIds.includes(b.id)).map(b=>[b.id,b]))
  for(const [id,angle,build] of catalog){
    const b=byId.get(id)
    if(b)build(site(build===lawrence?lane:main,b,angle))
  }
  if(byId.has('a751712376'))lawns(main)
  main.addTo(group,20,-2226)
  lane.addTo(group,-566,-2473)
  return group
}

// Newer trees inside the town square are absent from the OSM point layer.
// Use the 2025 orthophoto's crown positions, leaving both diagonals clear.
export function addNorthTrees(trees:number[]){
  const crowns=[[-87.6,-2193.1,7.31],[-64.6,-2186.4,6.6],[-88.1,-2173.4,7.65],
    [-65.1,-2159.1,6.61],[-90.4,-2151.2,7.81],[-68.6,-2133.1,7.07],[-90.95,-2129.9,6.68]]
  for(const [x,z,h] of crowns){
    let i=0
    for(;i<trees.length;i+=3)if((x-trees[i])**2+(z-trees[i+1])**2<9)break
    if(i===trees.length)trees.push(x,z,h)
  }
}
