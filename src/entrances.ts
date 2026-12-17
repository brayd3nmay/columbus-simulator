import type { City, Venue } from './data.ts'
import { downtownFronts } from './landmarks/downtown/fronts.ts'

// Use the actual sign/door on purpose-built facades. Do not place generated
// windows over hand-modelled masonry or assign every tenant a door of its own.
const fronts: Record<string,Record<string,NonNullable<Venue['front']>>> = {
  ...downtownFronts,
  // The two corner doors face the intersection of Goodale and High.
  a80955214: {
    'Hyde Park Prime Steakhouse': [760.783,1222.594,.8072,.590278,6.77],
  },
  a80955216: {
    'Parlay Sporting Club + Kitchen': [789.577,1218.3,-.594212,.804308,6.77],
    'El Vaquero': [781.668,1156.987,-.988903,.148561,5.92],
  },
  a753419488: {
    HangOverEasy: [-209.57,-1119.024,-.9851,.1722,6],
  },
  a747105484: {
    "Bruegger's Bagels": [-201.821,-1072.164,-.9911,.1334,6],
  },
  a747105478: {
    'Adriatico’s': [-181.444,-1049.541,-.0482,.9988,6],
    'University Flower Shop': [-175.421,-1049.25,-.0482,.9988,6],
  },
}

export function alignEntrances(city:City,modeled:ReadonlySet<string>) {
  const exclude=new Set(modeled)
  // Mixed-use shells leave the surveyed ground-floor retail bays open.
  for(const id of ['a772154286','a782891400','a782895730','a783202664','a652345220','a1022360380',
    'a1022360382','a16880263','a1398422860','a1401472418','a1540944814','a1540944824',
    'a17058277','a897172432']) exclude.delete(id)
  for(const v of city.venues??[]){
    if(v.building&&exclude.has(v.building))v.front=fronts[v.building]?.[v.name]
  }
  return exclude
}
