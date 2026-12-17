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
import { loadCity } from './data'
import { loadHeights,setFoundations } from './elevation'
import { uploadHeights } from './heightMap'
import { placeModels } from './siteLevels'
import { createSky, type Time } from './sky'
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

export async function createWorld(progress: (percent: number)=>void, compact=false) {
  const scene=new T.Scene()
  const {uniforms,update}=createSky(scene)
  const textures=new T.TextureLoader().setPath(import.meta.env.BASE_URL)
  const suffix=compact?'-small.webp':'.webp'
  const [city,ground,light,leaves,parking,heights]=await Promise.all([loadCity(),textures.loadAsync('ground'+suffix),textures.loadAsync('lighting'+suffix),textures.loadAsync('trees.webp'),createParking(),loadHeights()])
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
  const land=terrain(city,uniforms,ground,light)
  const walks=paths(city.paths,light,uniforms)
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
  const models=[stadium,createGreekHouses(city),createWexner(),createPlaza(),createRPAC(),createTowers(),
    createArenaDistrict(),createMarket(),createOval(),createNorthOval(),createSouthOval(),createNorthCampus(),createUnion(),
    createBridges(ground),createShortNorth(),createDowntown(uniforms),createHighStreet(city),createCampusShops(city),...createDistricts(city,uniforms)]
  scene.add(...models)
  packSurfaces([...models,shops.group])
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
  const shadows=sunlight([...models,blocks,shops.group],woods.canopy,leaves,uniforms,compact)
  let effects:ReturnType<typeof optics>
  function render(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,time:Time,dt:number,isWalking=false) {
    update(time,dt)
    const night=uniforms.darkness.value
    for(const [m,value] of emissions)m.emissiveIntensity=value*(.05+night*.95)
    for(const obj of glowing)obj.visible=night>.15
    walks.update(camera.position)
    woods.update(camera.position)
    camera.updateMatrixWorld()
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
  return {scene,city,render,occupied,vehicle:traffic.occupied,match}
}
