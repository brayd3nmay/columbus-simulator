import * as THREE from 'three'
import type { Interior } from './types'
import { Museum } from './orton/model'
import { atrium } from './orton/atrium'
import { gallery } from './orton/gallery'

/**
 * Artistic reconstruction of the visitor route, using the museum's collections photos
 * and https://ortonmuseum.osu.edu/about-museum/highlights-orton-hall-self-guided-tours
 */
export function createInterior(): Interior {
  const m = new Museum()
  atrium(m)
  m.flush()
  gallery(m)
  const scene = m.finish()
  scene.background = new THREE.Color(0x291d15)
  const ambient = new THREE.HemisphereLight(0xf1f4ff, 0xd8a176, 0.97)
  const sun = new THREE.DirectionalLight(0xfff3e1, 1.22)
  sun.position.set(4, 6, 3)
  scene.add(ambient, sun)
  const light = (x: number, y: number, z: number, color: number, power: number, reach: number) => {
    const l = new THREE.PointLight(color, power, reach, 2)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0, 5.8, 0, 0xffedc9, 18, 8)
  light(0.52, 1.91, 0.08, 0xffbc69, 6.7, 4)
  light(-0.54, 4.86, -0.96, 0xcce7ff, 4.1, 3.65)
  light(2.85, 3.44, 1.76, 0xffecd1, 3.1, 2.6)
  light(-4.17, 5.88, 0, 0xffda99, 18, 7)
  light(4.17, 5.88, 0, 0xffda99, 18, 7)
  light(0, 2.86, -6.93, 0xfff1d9, 8, 6)
  light(0, 2.9, -12.3, 0xfff5ec, 11, 7)
  return {
    scene,
    spawn: { x: 4.05, z: 3.35, yaw: 0.707, pitch: 0.267 },
    canWalk(x, z) {
      if (z > -3.4) {
        if (Math.abs(x) > 5.85 || z > 3.45) return false
        return Math.abs(x + 0.73) > 1.56 || Math.abs(z + 0.105) > 1.21
      }
      if (z > -4.98) return Math.abs(x) < 0.8
      if (Math.abs(x) > 3.65 || z < -15.7) return false
      if (Math.abs(x) < 1.68 && Math.abs(z + 13.183) < 0.837) return false
      const dx = x - 0.091,
        dz = z + 8.75
      const localX = dx * Math.cos(1.03) + dz * Math.sin(1.03)
      const localZ = dz * Math.cos(1.03) - dx * Math.sin(1.03)
      return Math.abs(localZ) > 1.185 || localX < -1.817 || localX > 2.165
    },
    zone(x, z) {
      if (z > -4.3) return 'Cryolophosaurus · Atrium'
      if (z < -14.27) return 'Meteorites & fluorescence'
      if (x < -2.65) return 'Minerals of Ohio'
      if (x > 2.65) return 'Ohio through time'
      return z < -11 ? 'Isotelus · Trilobites' : 'Megalonyx · Giant ground sloth'
    },
  }
}
