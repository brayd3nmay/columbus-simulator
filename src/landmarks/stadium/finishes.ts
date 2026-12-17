import * as THREE from 'three'
import { Batch } from './geometry'
import { bannerArt } from './signage'
import { movement } from './motion'
import { crowdArt, fansArt, displayArt, fieldArt, haloArt, markerArt, pennantArt, stoneArt, washArt } from './artwork'

export function finishes(scoreboard: THREE.Texture) {
  const masonry = (emissive: number, emissiveIntensity = 1, map: THREE.Texture | null = null) => {
    const material = new THREE.MeshLambertMaterial({
      map, emissiveMap: map, emissive, emissiveIntensity, vertexColors: true, side: THREE.DoubleSide
    })
    material.userData.night = true
    return new Batch(material)
  }

  const glow = (map: THREE.Texture) => new Batch(new THREE.MeshBasicMaterial({
    map, vertexColors: true, blending: THREE.AdditiveBlending, forceSinglePass: true,
    depthWrite: false, transparent: true, side: THREE.DoubleSide, toneMapped: false
  }))
  const crowdTexture = crowdArt()
  const stoneTexture = stoneArt()
  const turf = fieldArt()
  turf.anisotropy = 8
  const field = masonry(0xf8ffdb, .94, turf)
  // Resolve individual flecks at ground level. Fade them before they can shimmer in motion.
  field.material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 turf = vMapUv * vec2(7420., 10320.);
      vec2 pixelSpan = fwidth(turf);
      float visible = 1. - smoothstep(.42, 1.8, max(pixelSpan.x, pixelSpan.y));
      vec2 cell = floor(turf);
      vec3 hash = fract(cell.xyx * vec3(.107,.103,.093));
      hash += dot(hash, hash.yzx + 32.5);
      float fibre = fract((hash.x + hash.y) * hash.z) - .5;
      outgoingLight *= 1. + .29 * visible * fibre;
      #include <opaque_fragment>
    `)
  }
  const banners=bannerArt()
  banners.anisotropy=8
  const lettering=masonry(0xfff8ed,.96,banners)
  lettering.material.alphaTest=.38
  const equipment=masonry(0xfff9ef,.4)
  equipment.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      'totalEmissiveRadiance *= diffuseColor.rgb;')
  }
  const flags=new Batch(lettering.material.clone())
  const haloMap=haloArt()
  const flashes=glow(haloMap)
  const fans = masonry(0xffbd98,.74,fansArt())
  fans.material.alphaTest = .51
  movement(fans,flashes,flags)
  return {
    stone: masonry(0x59473e, 1, stoneTexture),
    structure: masonry(0x372d2e, 1, stoneTexture),
    steel: masonry(0x161825),
    glass: masonry(0x26394c),
    suites: masonry(0xffcb7c, .92),
    red: masonry(0xff0e27, 1.65),
    white: masonry(0xfff7dc, 2.4),
    gold: masonry(0xffc335, .87),
    pennant: masonry(0xffb599, .95, pennantArt()),
    equipment, lettering, fans, flags, flashes,
    crowd: masonry(0xffaa83, .96, crowdTexture),
    shadedSeats: masonry(0xffa68e, .45, crowdTexture),
    marker: masonry(0xffe8a4,.86,markerArt()),
    field,
    sign: masonry(0xfffafa, 1.3, displayArt()),
    // LED pixels provide their own light, even when the grandstand is in shade.
    screen: new Batch(new THREE.MeshBasicMaterial({map: scoreboard, side: THREE.DoubleSide})),
    wash: glow(washArt()),
    halo: glow(haloMap)
  }
}

export type Finishes = ReturnType<typeof finishes>
