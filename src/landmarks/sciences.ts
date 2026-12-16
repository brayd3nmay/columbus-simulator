import type { Group } from 'three'
import type { City } from '../data'
import { cbec } from './sciences/cbec'
import { celeste, skyway } from './sciences/celeste'
import { mcpherson, smith } from './sciences/classrooms'
import { evans, newman } from './sciences/college'
import { forecourt } from './sciences/forecourts'
import { cockins, denney, dulles, mathematics } from './sciences/seventeenth'
import { District, Parcel } from './sciences/site'
import { erel, fontana, physics } from './sciences/woodruff'

// OSM outlines and path endpoints, OSU's public building directory, and the
// Columbus 2025 orthophoto. Eaves, setbacks and plant levels were sampled
// from the USGS 3DEP OH_StatewideP3_5_B21 spring 2022 survey (see
// scripts/roof_profile.py). Detail references accompany the models.
// https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
const models=new Map<string,(site:Parcel)=>void>([
  ['a308408790',denney], ['a100116362',dulles], ['a308408730',cockins],
  ['a317389704',mathematics], ['a308409428',physics], ['a1273465634',fontana],
  ['a663865190',cbec], ['a308409108',erel], ['a308408714',celeste],
  ['a308409490',evans], ['a308409150',mcpherson], ['a308408822',newman],
  ['a308409312',smith], ['a1094359296',skyway], ['a1094359298',skyway]
])

export const sciencesIds:string[]=[...models.keys()]

export function createSciences(city:City):Group {
  const district=new District()
  for(const building of city.buildings){
    const model=models.get(building.id)
    if(!model)continue
    const site=new Parcel(district,building)
    model(site)
    forecourt(site,building.id)
    site.finish()
  }
  return district.finish()
}
