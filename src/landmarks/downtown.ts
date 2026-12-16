import * as THREE from 'three'
import type { Lighting } from '../sky.ts'
import { Lettering } from './downtown/lettering.ts'
import { foundation, type Foundation } from './downtown/grade.ts'
import { Halos } from './downtown/halos.ts'
import { Masonry } from './downtown/masonry.ts'
import { facadeMaterial } from './downtown/facades.ts'
import { cityHall, frontStreet, judicialCenter, capitalSuites } from './downtown/civic.ts'
import { broadStreetOffice, capitolSquare, chase, dispatch, huntingtonBank, keyBank,
  preston, renaissance, sheraton, trinity } from './downtown/square.ts'
import { courtGavel, southPoolLevel } from './downtown/judicial.ts'
import { ohioTheatre } from './downtown/theatre.ts'
import { cosi, veterans } from './downtown/westBank.ts'
import { leveque } from './downtown/leveque.ts'
import { statehouse } from './downtown/statehouse.ts'
import { huntington, oneColumbus, rhodes, riffe } from './downtown/towers.ts'
import { civicDrive, miranova, northBank, riversideGarage, twoMiranova, waterford } from './downtown/riverfront.ts'
import { countyAtrium, municipalCourt } from './downtown/county.ts'
import { beggs, continentalTower, encova, fifthThird, midland } from './downtown/offices.ts'
import { hiltonEast, hiltonWest, hyatt } from './downtown/conventionHotels.ts'
import { conventionCenter } from './downtown/convention.ts'
import { aep, continentalPlaza, courthouse, nationwidePlaza, oneNationwide, threeNationwide, williamGreen } from './downtown/district.ts'

// Tower centers and headings measured from the projected OSM building parts.
// Separate podia keep the skyline to scale on sites spanning most of a block.
export function createDowntown(lighting?: Lighting): THREE.Group {
  const skyline = new THREE.Group()
  skyline.name = 'Capitol Square and downtown Columbus'
  const halos = new Halos()
  const names = new Lettering()
  const material = facadeMaterial(lighting)
  function add(name: string, x: number, z: number, yaw: number, build: (m: Masonry) => void, style: Foundation = 'grade') {
    const model = new Masonry()
    build(model)
    const mesh = model.mesh(material)
    mesh.name = name
    mesh.position.set(x, 0, z)
    mesh.rotation.y = THREE.MathUtils.degToRad(yaw)
    mesh.updateMatrix()
    const site = foundation(mesh.matrix,style)
    site.apply(mesh.geometry,mesh.matrix)
    for (const sign of model.signs) {
      sign.updateMatrix()
      site.apply(sign.geometry,new THREE.Matrix4().multiplyMatrices(mesh.matrix,sign.matrix))
    }
    names.append(model.lettering,mesh.matrix,site.offset)
    halos.append(model.halos, mesh.matrix,site.offset)
    skyline.add(mesh)
  }
  add('LeVeque Tower', 838.8, 2518.7, 8.3, leveque)
  add('Ohio Statehouse', 1102.2, 2631.1, 8.84, statehouse)
  add('Rhodes State Office Tower', 1067.4, 2473.8, 8.07, rhodes)
  add('Huntington Center', 944.0, 2653.8, 8.4, huntington)
  add('Vern Riffe Center', 937.5, 2740.6, 8.35, riffe, 'deep')
  add('One Columbus Center', 921.1, 2502.6, 8.25, oneColumbus)
  add('William Green Building', 808.1, 2055.5, 8.34, williamGreen)
  add('One Nationwide Plaza', 815, 1842.9, -36.63, oneNationwide)
  add('Nationwide podium', 815, 1842.9, 8.55, nationwidePlaza)
  add('Three Nationwide Plaza', 767.5, 1982.8, 8.44, threeNationwide)
  add('AEP Building', 560.2, 2223.7, -36.64, aep)
  add('Continental Plaza', 1377.8, 2418.6, 7.85, continentalPlaza)
  add('Franklin County Government Center', 998.9, 3467.7, 8.8, courthouse)
  add('Columbus City Hall', 736.1, 2483.2, 8.48, cityHall)
  add('Ohio Judicial Center', 814, 2745.9, 8.34, judicialCenter, 'judicial')
  add('Gavel · South reflecting pool',834.59,2835.84,8.34,courtGavel,southPoolLevel())
  add('25 South Front Street', 781.6, 2605.2, 8.41, frontStreet, 'deep')
  add('145 South Front Street', 825.1, 2897.9, 8.47, frontStreet, 'deep')
  add('Capital Suites', 878.3, 2681, 8.4, capitalSuites, 'deep')
  add('COSI', 463.1, 2812, 7.52, cosi)
  add('National Veterans Memorial and Museum', 332.2, 2556.7, 30.31, veterans, 'terrace')
  add('88 East Broad Street', 1159, 2454.2, 8.34, keyBank)
  add('Chase Tower', 1229.8, 2436.6, 8.44, chase)
  add('Renaissance Columbus Downtown', 1219.9, 2376.2, 8.09, renaissance)
  add('Capitol Square', 1168.8, 2788.6, 8.1, capitolSquare)
  add('Sheraton Columbus', 1209.9, 2803.1, 8.21, sheraton)
  add('Ohio Theatre', 1115.3, 2790.6, 8.09, ohioTheatre)
  add('Preston Centre', 1282.4, 2540.6, 9.36, preston)
  add('Trinity Episcopal Church', 1243.4, 2519.2, 7.84, trinity)
  add('The Columbus Dispatch Building', 1252.2, 2584.3, 8.37, dispatch)
  add('62 East Broad Street', 1116.3, 2460.4, 8.31, broadStreetOffice)
  add('Huntington Bank Building', 934.7, 2592.6, 8.37, huntingtonBank)
  add('Riverside Plaza garage',517.91,2200.29,8.99,riversideGarage)
  add('Miranova Condominiums',562.43,3346.45,-16.28,miranova)
  add('Two Miranova Place',488.31,3383.64,9.27,twoMiranova)
  add('Waterford Tower',694.72,3307.82,8.32,waterford)
  add('200 South Civic Center Drive',772.9,3071.52,8,civicDrive)
  add('Franklin County Government Center entrance',1058.58,3458.67,8.35,countyAtrium,'lobby')
  add('Franklin County Municipal Court',1063.74,3481.65,8.24,municipalCourt,'deep')
  add('Fifth Third Center',1034.9,2791.6,8.29,fifthThird)
  add('Beggs Building',1061.69,2776.87,9.5,beggs)
  add('Continental Tower',1275.8,2282,8.5,continentalTower)
  add('Midland Building',1536.85,2415.85,8.55,midland)
  add('Encova Building',2066.56,2427.95,8.88,encova)
  add('Condominiums at North Bank Park',158.03,2097.38,-2.73,northBank)
  add('Hilton Columbus Downtown · 401 North High',850,1450,8.3,hiltonWest)
  add('Hilton Columbus Downtown · 402 North High',850,1450,8.3,hiltonEast)
  add('Hyatt Regency Columbus',850,1450,8.3,hyatt,{door:[860.5,1708.4]})
  add('Greater Columbus Convention Center',850,1450,8.3,conventionCenter,'deep')
  const lettering=names.mesh()
  if (lettering) skyline.add(lettering)
  skyline.add(halos.mesh(lighting))
  return skyline
}
