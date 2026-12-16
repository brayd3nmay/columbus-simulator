import * as THREE from 'three'
import type { Lighting } from '../../sky.ts'

type Lamp = {
  center: THREE.Vector3
  radius: number
  tint: THREE.Color
  power: number
}

// All architectural glows share one depth-tested draw, including in the river
// reflection pass. Billboards expand in camera space, so no per-frame updates.
export class Halos {
  private lamps: Lamp[] = []

  add(x: number, y: number, z: number, radius: number, tint: number, power: number) {
    this.lamps.push({center: new THREE.Vector3(x,y,z), radius, tint: new THREE.Color(tint), power})
  }

  append(local: Halos, matrix: THREE.Matrix4, offset: (x:number,y:number,z:number)=>number) {
    for (const lamp of local.lamps) {
      lamp.center.applyMatrix4(matrix)
      lamp.center.y+=offset(lamp.center.x,lamp.center.y,lamp.center.z)
      this.lamps.push(lamp)
    }
  }

  mesh(lighting?: Lighting) {
    const positions: number[] = [], offsets: number[] = [], colors: number[] = [], indices: number[] = []
    for (const {center, radius, tint, power} of this.lamps) {
      const index = positions.length / 3
      for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        positions.push(center.x, center.y, center.z)
        offsets.push(u,v,radius)
        colors.push(tint.r,tint.g,tint.b,power)
      }
      indices.push(index,index+1,index+2,index,index+2,index+3)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setIndex(indices)
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3))
    geometry.setAttribute('offset', new THREE.Float32BufferAttribute(offsets,3))
    geometry.setAttribute('tint', new THREE.Float32BufferAttribute(colors,4))
    const material = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
      uniforms: {
        darkness: lighting?.darkness ?? { value: 1 },
        density: lighting?.density ?? { value: 0.00024 },
      },
      vertexShader: `
        uniform float darkness, density;
        attribute vec3 offset;
        attribute vec4 tint;
        varying vec2 coord;
        varying vec4 lamp;
        void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.);
          float haze = p.z * density;
          float nearFade = smoothstep(0., offset.z * 1.2, -p.z);
          coord = offset.xy;
          p.xy += coord * max(offset.z, -p.z * 0.0034);
          lamp = vec4(tint.rgb, tint.a * darkness * nearFade * exp(-haze*haze));
          gl_Position = projectionMatrix * p;
        }
      `,
      fragmentShader: `
        varying vec2 coord;
        varying vec4 lamp;
        void main() {
          float d = dot(coord, coord);
          float strength = exp(-5. * d) + 0.47 * exp(-21. * d);
          gl_FragColor = vec4(lamp.rgb, lamp.a * strength);
          #include <colorspace_fragment>
        }
      `,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = 'Skyline lights'
    mesh.userData.night = true
    return mesh
  }
}
