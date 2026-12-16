import { neil, worthington, scholars, alumnae } from './southHalls/tenth'
import { garage, jesseOwens, german } from './southHalls/eleventh'
import { drinko, younkin, tenth } from './southHalls/modern'
import { kennedy, oxley, hale, kuhn, fechko } from './southHalls/historic'
import { bradleyPaterson, mack, canfield, baker } from './southHalls/commons'
import type { Group } from 'three'
import type { City } from '../data'
import { Campus } from './southHalls/architecture'
import type { Hall } from './southHalls/index'
import { linkedPair, morrison, siebert } from './southHalls/towers'

// The facades follow the existing OSM polygon edges in city.bin. Each model
// keeps its own level foundation inside the district's shared material batches.
const models:Record<Hall,(s:Campus)=>void>={
  a308408346:morrison, a308409300:linkedPair, a308409578:siebert, a463953790:linkedPair,
  a890100134:bradleyPaterson, a890100136:bradleyPaterson, a308408348:mack, a890100142:canfield, a308408358:baker,
  a890100138:kennedy, a890100140:oxley, a14142691:hale, a308409046:kuhn, a867719880:fechko,
  a308408944:drinko, a753419492:younkin, a464143354:tenth,
  a308408932:jesseOwens, a747095454:garage, a897172436:german,
  a754800624:neil, a464143356:worthington, a1022360370:scholars, a1022360376:scholars,
  a1022360372:alumnae, a1022360374:alumnae,
}
export const southHallsIds=Object.keys(models)

export function createSouthHalls(city:City):Group {
  const s=new Campus()
  for(const b of city.buildings){
    const draw=models[b.id as Hall]
    if(!draw)continue
    s.start(b)
    draw(s)
  }
  return s.finish()
}

// The generalized canopy dataset places trees inside the enclosed lobbies and
// across some porches. Keep the rows on either side of the approaches.
// Apply before the foliage and obstruction indices are constructed.
export function prepareSouthHalls(city:City) {
  // Canopies in the 2025 Columbus orthophoto, with clearance for the paths
  // and the actual width of the exterior steps. Heights are estimates.
  const planting=[
    [-215.2,-1238.1,12],[-211.7,-1224.2,9],[-211.7,-1207.6,11],
    [-175.8,-1235.8,13],[-171.3,-1226,14],[-225.3,-1292,8],[-223.3,-1280.4,7],
    [-90.2,-1311.4,12],[-77.3,-1308.3,13],[-128,-1269.2,11],
    [-114.4,-1266,13],[-96.9,-1269.1,12],[-44.6,-1285.2,13],[-50,-1245.5,11],
    [-154.9,-1225.6,12],[-129.3,-1214.3,9],[-169.5,-1190.8,10],[-159.6,-1190.1,11],
    [-118.6,-1186.2,13],[-96.3,-1194.5,12],[-94.6,-1214.5,12],
  ]
  const courts=[
    [99.8,-1193.9,104,-1185], [110.6,-1181.9,105.2,-1180.5],
    [112.6,-1171.9,106,-1175], [116.5,-1178.1,123.4,-1181.7],
    [202.4,-1187.2,206.3,-1180.7], [215.2,-1167.3,222.4,-1169.4],
    [214.1,-1174.5,223,-1175.2],
    [27.1,-1318.5,20.1,-1317.8],[13.3,-1151.4,4.1,-1151.9],
    [-132.6,-1028.3,-132.4,-1032.8],[-213.9,-1103,-212.7,-1097.7],
    [-79,-1152,-73.7,-1152],
    [79.3,-1145.7,81.9,-1149.1],[70.9,-1146.8,66.8,-1148.8],
  ]
  const trees=city.trees
  for(let i=0;i<trees.length;i+=3){
    if(trees[i]<-240||trees[i]>235||trees[i+1]<-1335||trees[i+1]>-1000)continue
    for(const [x,z,tx,tz] of courts){
      if(Math.abs(trees[i]-x)<.2&&Math.abs(trees[i+1]-z)<.2){
        trees[i]=tx
        trees[i+1]=tz
        trees[i+2]=Math.min(trees[i+2],8.5)
      }
    }
    for(const site of planting){
      if((trees[i]-site[0])**2+(trees[i+1]-site[1])**2<16)site[2]=0
    }
  }
  for(const [x,z,h] of planting)if(h)trees.push(x,z,h)
}
