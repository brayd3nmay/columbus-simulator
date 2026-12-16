import * as T from 'three'
import { Museum } from '../orton/model'
import { ScienceCenter, aqua, amber, pi, radial, steel, tau, texture } from './studio'

// A teaching diorama. Fish are batched into one draw and follow independent
// ellipses, with heading computed from the tangent to each swimming path.
function school(m: ScienceCenter) {
  const model = new Museum()
  model.oval([0.034, 0, 0], [0.382, 0.182, 0.081], 0xfffaff, 'paint')
  model.oval([-0.097, 0.074, 0], [0.193, 0.17, 0.024], 0xb7c1cb, 'paint')
  for (const s of [-1, 1]) {
    model.curve(
      [
        [-0.277, 0, 0],
        [-0.386, 0.022 * s, 0],
        [-0.508, 0.144 * s, 0],
      ],
      [0.045, 0.073, 0.003],
      0xb1bdcf,
      'paint',
      5,
      5,
    )
    model.oval([0.263, 0.036, 0.066 * s], [0.036, 0.038, 0.011], 0x102943, 'paint')
    model.oval([0.019, -0.024, 0.068 * s], [0.113, 0.041, 0.018], 0xb4b0bc, 'paint')
  }
  const geo = (model.finish().children[0] as T.Mesh).geometry
  const material = new T.MeshPhongMaterial({ vertexColors: true, specular: 0xbfdeea, shininess: 26 })
  const time = { value: 0 }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = time
    shader.vertexShader =
      'uniform float seconds;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float phase=seconds*8.+instanceMatrix[3].y*9.+position.x*5.2;
      transformed.z+=sin(phase)*.209*max(.14-position.x,0.);
    `,
      )
  }
  const fish = new T.InstancedMesh(geo, material, 24)
  fish.boundingSphere = new T.Sphere(new T.Vector3(0, 1.935, 0), 4.219)
  const phases = Array.from({ length: fish.count }, (_, i) => {
    const color = [0xffa523, 0xff6341, 0x3ac9ff, 0xffaf86, 0x84ebf2, 0xffff7a][i % 6]
    fish.setColorAt(i, new T.Color(color))
    const school = Math.floor(i / 6)
    return {
      speed: (school % 2 === 0 ? 1 : -1) * (0.19 + school * 0.043),
      size: 0.433 + m.random() * 0.462,
      phase: school * 1.843 + ((i % 6) * tau) / 6,
      distance: 2.895 + m.random() * 0.57,
      height: 1.19 + school * 0.453,
      lane: school * 0.118,
    }
  })
  const body = new T.Object3D()
  const update = (dt: number) => {
    const t = (time.value += dt)
    for (const [k, f] of phases.entries()) {
      const a = f.phase + f.speed * t
      const cos = Math.cos(a),
        sin = Math.sin(a)
      body.position.set(f.distance * sin, f.height + Math.sin(3 * a + k) * 0.074, 0.614 * cos + f.lane - 0.164)
      body.rotation.y = Math.atan2(0.614 * sin * f.speed, f.distance * cos * f.speed)
      body.scale.setScalar(f.size)
      body.updateMatrix()
      fish.setMatrixAt(k, body.matrix)
    }
    fish.instanceMatrix.needsUpdate = true
  }
  update(0)
  return { fish, update }
}

export function reef(m: ScienceCenter, origin: number) {
  const { fish, update } = school(m)
  fish.position.set(origin - 8.471, 0, -18.97)
  fish.rotation.y = pi / 2
  m.scene.add(fish)
  m.lamp([origin - 7.522, 2.815, -19.623], 0x37e2ff, 14, 8)
  m.at([-8.471, 0, -18.97], pi / 2, () => {
    m.box([0, 0.234, 0], [8.684, 0.465, 2.234], 0x172a45)
    m.box([0, 3.137, 0], [8.664, 0.246, 2.234], 0x18354a)
    m.box([0, 2.986, 0.588], [8.411, 0.042, 0.629], aqua, 'light')
    for (const s of [-1, 1]) {
      m.box([s * 4.281, 1.814, 0], [0.114, 2.854, 2.234], 0x173346)
      m.box([s * 4.181, 1.814, 1.12], [0.057, 2.854, 0.061], steel)
    }
    m.box([0, 1.722, 1.114], [8.454, 2.578, 0.008], 0x85fdff, 'glass')
    m.box([0, 0.428, 1.125], [8.439, 0.049, 0.029], aqua, 'light')
    m.sign([0, 0.219, 1.125], 3.932, 0.294, 'Reef life    /    Schooling fish', '', '#18314b', '#c9fcfe')
    m.plane(
      [0, 1.725, -1.011],
      8.647,
      2.685,
      texture(1280, 416, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 416)
        g.addColorStop(0, '#147f9e')
        g.addColorStop(0.292, '#0e6082')
        g.addColorStop(1, '#071b43')
        c.fillStyle = g
        c.fillRect(0, 0, 1280, 416)
        radial(c, 462, 0, 324, '#95feffc1')
        for (let i = 0; i < 17; i++) {
          c.fillStyle = '#92fcff11'
          const x = 1280 * m.random()
          c.beginPath()
          c.moveTo(x, 0)
          c.lineTo(x + 54, 0)
          c.lineTo(x - 113, 417)
          c.lineTo(x - 226, 417)
          c.fill()
        }
        for (let j = 0; j < 451; j++) {
          c.strokeStyle = '#c6fafc6a'
          c.beginPath()
          c.arc(m.random() * 1280, m.random() * 416, 0.6 + m.random() * 2.8, 0, tau)
          c.stroke()
        }
      }),
    )
    // Fans, sponges and angular limestone under the glass.
    for (let j = 0; j < 48; j++) {
      const x = 8.1 * (m.random() - 0.5),
        z = 1.379 * (m.random() - 0.5),
        h = 0.193 + m.random() * 0.519
      m.oval([x, 0.399, z], [0.193 + m.random() * 0.289, h, 0.296], j % 2 ? 0x44758b : 0x5d7995, 'stone')
      if (j % 2 === 0) {
        const hue = [0xff615c, 0x5ca881, 0xb864af, amber][(j / 2) % 4]
        const depth = z > 0.273 ? 0.93 : -0.917
        const height = 0.37 + m.random() * (depth > 0 ? 0.46 : 1.124)
        for (let k = -2; k <= 2; k++) {
          const y = 0.439 + height * (1.21 - 0.151 * Math.abs(k))
          m.curve(
            [
              [x, 0.444, depth],
              [x + k * 0.061, 0.533 + height * 0.45, depth - 0.043],
              [x + k * 0.169, y - 0.141, depth],
              [x + 0.084 + k * 0.12, y, depth - 0.037],
            ],
            [0.109, 0.063, 0.038, 0.011],
            hue,
            'paint',
            7,
            5,
          )
        }
      }
    }
  })
  return update
}
