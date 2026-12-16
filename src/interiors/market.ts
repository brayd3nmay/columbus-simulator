import { polishedConcrete } from './market/floor'
import * as T from 'three'
import type { Interior } from './types'
import { Shell } from './market/shell'
import { vendors } from './market/vendors'
import { structure } from './market/structure'

/**
 * Artistic reconstruction of North Market Downtown, 59 Spruce Street.
 * The public layout guides the stall mix and aisles. Store interiors,
 * menus, dimensions and mezzanine details are illustrative.
 * Public visitor map https://northmarket.org/wp-content/uploads/North-Market-Downtown-merchant-layout-map-website.pdf
 * Storefront references https://northmarket.org/downtown-merchants/
 * Hall and mezzanine https://northmarket.org/wp-content/uploads/eventrentalform.pdf
 */
export function createInterior(): Interior {
  const scene=new T.Scene()
  scene.background=new T.Color(0xd6e2ec)
  scene.fog=new T.FogExp2(0xc6ad8e,.008)
  const b=new Shell()
  structure(b)
  vendors(b)
  const hall=b.complete()
  scene.add(hall)
  const skylight=new T.DirectionalLight(0xfff3d7,1.8)
  skylight.position.set(3,8,4)
  scene.add(skylight,new T.HemisphereLight(0xfff7ef,0xffdfc7,1.85))
  polishedConcrete(scene,hall)
  return {
    scene,
    spawn:{x:6.94,z:4.73,yaw:.12,pitch:.113},
    canWalk:b.canWalk.bind(b),
    floor:b.floor.bind(b),
    zone:b.zone.bind(b)
  }
}
