import { ExteriorStream } from './exterior-stream'
import { loadGroundMaps, type GroundMaps } from './groundMaps'
import { createGreekHouses,addGreekRow } from './landmarks/greek'
import { createNorthOval } from './landmarks/northOval'
import { createSouthOval } from './landmarks/southOval'
import { createNorthCampus } from './landmarks/northCampus'
import { createDistricts, prepareDistricts } from './landmarks/districts'
import { createCampusShops,prepareCampusShops } from './landmarks/campusShops'
import { createHighStreet } from './landmarks/highStreet'
import { createWexner } from './landmarks/wexner'
import { createRooftops } from './rooftops'
import { storefronts } from './stores'
import { alignEntrances } from './entrances'
import { createRPAC } from './landmarks/rpac'
import { createPlaza } from './landmarks/plaza'
import { createArenaDistrict } from './landmarks/arena'
import { createMarket } from './landmarks/market'
import { createTowers } from './landmarks/towers'
import { createPedestrians } from './pedestrians'
import { barriers } from './barriers'
import { optics } from './optics'
import { sunlight } from './sunlight'
import { createParking } from './parking'
import { paths } from './paths'
import { retainingWall } from './waterways'
import { createDowntown } from './landmarks/downtown'
import * as T from 'three'
import { loadCity, type City } from './data'
import { loadHeights,setFoundations } from './elevation'
import { uploadHeights } from './heightMap'
import { placeModels } from './siteLevels'
import { createSky, type Lighting, type Time } from './sky'
import { buildings, modeled } from './buildings'
import { terrain } from './terrain'
import { foliage } from './trees'
import { clearTrees } from './siteTrees'
import { createTraffic } from './traffic'
import { createStadium } from './landmarks/stadium'
import { createGame } from './landmarks/stadium/game'
import { replayClock } from './landmarks/stadium/drive'
import { pitch } from './field'
import { packSurfaces } from './surfaces'
import { createBridges, createShortNorth } from './landmarks/bridges'
import { createOval } from './landmarks/oval'
import { createUnion } from './landmarks/union'

function* exteriors(city: City, uniforms: Lighting, maps: GroundMaps) {
  yield createGreekHouses(city)
  yield createWexner()
  yield createPlaza()
  yield createRPAC()
  yield createTowers()
  yield createArenaDistrict()
  yield createMarket()
  yield createOval()
  yield createNorthOval()
  yield createSouthOval()
  yield createNorthCampus()
  yield createUnion()
  yield createBridges(maps)
  yield createShortNorth()
  yield createDowntown(uniforms)
  yield createHighStreet(city)
  yield createCampusShops(city)
  yield* createDistricts(city, uniforms)
}

export async function createWorld(progress: (percent: number)=>void, compact=false, arrival?: readonly number[]) {
  const scene=new T.Scene()
  const {uniforms,update}=createSky(scene)
  const textures=new T.TextureLoader().setPath(import.meta.env.BASE_URL)
  const [city,maps,leaves,parking,heights]=await Promise.all([
    loadCity(),loadGroundMaps(compact),textures.loadAsync('trees.webp'),createParking(),loadHeights()
  ])
  if(arrival)maps.preload(arrival[0],arrival[2])
  uploadHeights(heights)
  setFoundations(city)
  // Let the loading meter paint between expensive geometry batches.
  async function stage(percent:number) {
    progress(percent)
    await new Promise<void>(resolve=>setTimeout(resolve,0))
  }
  await stage(45)
  addGreekRow(city)
  prepareCampusShops(city)
  prepareDistricts(city)
  const excluded=alignEntrances(city,modeled)
  clearTrees(city)
  parking.clearEntrances(city)
  const land=terrain(city,uniforms,maps)
  const walks=paths(city.paths,maps,uniforms)
  scene.add(walks.group)
  const woods=foliage(city.trees,leaves,uniforms)
  const roofs=createRooftops(city.buildings,modeled,uniforms)
  scene.add(roofs.group)
  const shops=storefronts(city,uniforms,excluded)
  scene.add(shops.group)
  const blocks=buildings(city.buildings,uniforms)
  scene.add(land.group,woods.group,blocks)
  await stage(64)
  const traffic=createTraffic(city.roads,city.signals)
  scene.add(traffic.group,parking.group)
  const stadium=createStadium()
  stadium.position.set(pitch.x,0,pitch.z)
  stadium.userData.elevationAnchor=[stadium.position.x,stadium.position.z]
  const exteriorsInView=new ExteriorStream(compact)
  if(arrival)exteriorsInView.preload(arrival[0],arrival[2])
  const models=[stadium]
  packSurfaces([stadium])
  let nextYield=performance.now()+100
  for(const model of exteriors(city,uniforms,maps)){
    packSurfaces([model])
    await exteriorsInView.register(model)
    models.push(model)
    if(performance.now()>=nextYield){
      await stage(64+Math.min(9,Math.floor(models.length/4)))
      nextYield=performance.now()+100
    }
  }
  exteriorsInView.seal()
  scene.add(...models)
  await stage(74)
  const blocked=barriers(models,city)
  placeModels(models)
  const occupied=Object.assign((x:number,z:number)=>blocked(x,z)||parking.occupied(x,z)||retainingWall(x,z),{ceiling:blocked.ceiling})
  const pedestrians=createPedestrians(city,occupied)
  scene.add(pedestrians.group)
  await stage(82)
  // Animated players use dynamic collision. Keep them out of the static
  // obstruction geometry but include their uniforms under the stadium lights.
  const game=createGame()
  stadium.add(game.group)
  const match={clock:replayClock(),occupied:game.occupied}
  let lastPlay:typeof match.clock.state|undefined
  const emissions=new Map<T.MeshLambertMaterial,number>()
  const glowing:T.Object3D[]=[]
  scene.children.forEach(obj=>{
    if(obj instanceof T.Light||obj instanceof T.Mesh) obj.layers.enable(1)
  })
  for(const model of models)model.traverse(obj=>{
    obj.layers.enable(1)
    if(obj.userData.night)glowing.push(obj)
    if(!(obj instanceof T.Mesh))return
    for(const m of [obj.material].flat()){
      if(m.userData.night && m.emissiveIntensity!==undefined)emissions.set(m,m.emissiveIntensity)
    }
  })
  const shadows=sunlight([...models,blocks],woods.canopy,leaves,uniforms,compact,shops.group)
  let effects:ReturnType<typeof optics>
  function render(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,time:Time,dt:number,isWalking=false,travelling=false) {
    update(time,dt)
    const night=uniforms.darkness.value
    for(const [m,value] of emissions)m.emissiveIntensity=value*(.05+night*.95)
    for(const obj of glowing)obj.visible=night>.15
    walks.update(camera.position)
    woods.update(camera.position)
    exteriorsInView.update(camera.position,dt,travelling)
    camera.updateMatrixWorld()
    maps.update(renderer,camera,dt,travelling)
    game.update(match.clock.elapsed,camera)
    if(match.clock.state!==lastPlay && camera.position.distanceToSquared(stadium.position)<1450**2){
      lastPlay=match.clock.state
      stadium.userData.updateScore(lastPlay.remaining,lastPlay.down,lastPlay.toGo,lastPlay.yard)
    }
    pedestrians.update(camera,dt,night,isWalking)
    roofs.update(camera)
    shops.update(camera)
    parking.update(camera,night)
    traffic.update(dt,camera,night,isWalking)
    land.reflect(renderer,scene,camera)
    shadows.update(renderer,camera)
    effects ??= optics(renderer,uniforms,shadows.uniforms,compact)
    effects(scene,camera)
  }
  function preload(x:number,z:number) {
    maps.preload(x,z)
    shops.preload(x,z)
    roofs.preload(x,z)
    exteriorsInView.preload(x,z)
  }
  return {scene,city,render,occupied,vehicle:traffic.occupied,match,preload}
}
