import { Floor, ink, lamp, pi, silver, snow } from './model'
import { deskLight, door, landscape, monitor, partition, pier, surfaces, tube, wall } from './architecture'
import { announcements, cafeHigh, concierge, conversation, huddle, seminar, visualization, writingBoard } from './seminar'
import { workstations } from './study'
import { upperDoor } from './elevator'

// Layout in meters, following the orientation of the visitor plan on page 4.
// The existing building services core and the wing outside the Commons bound the walkable area.
const wheat = 0xd2b98d,
  linen = 0xece7d9,
  walnut = 0xb6743a

function pair(m: Floor, x: number, z: number, w: number, angle: number) {
  m.at([x, 0, z], angle, () => {
    m.box([0, 0.414, 0], [w, 0.828, 0.176], linen)
    m.box([0, 3.177, 0], [w, 0.691, 0.176], linen)
    m.box([0, 0.078, 0.091], [w, 0.156, 0.042], silver)
    for (const s of [-1, 1]) {
      const u = (s * w) / 4
      m.box([u, 1.805, 0], [w / 2 - 1.887, 2.182, 0.166], linen)
      const center = u - (s * (w / 2 - 1.871)) / 2
      m.box([center, 1.792, 0.002], [1.891, 2.235, 0.037], 0xd1eafa, 'glass')
      for (const v of [-0.916, 0, 0.916]) m.box([center + v, 1.813, 0.027], [0.062, 2.254, 0.151], snow)
      for (const y of [0.825, 1.827, 2.808]) m.box([center, y, 0.068], [1.92, 0.061, 0.109], snow)
      for (let j = 0; j < 13; j++) m.box([center, 2.791 - j * 0.049, 0.137], [1.84, 0.022, 0.032], 0xeae7da)
      m.box([center, 0.785, 0.094], [2.068, 0.067, 0.342], snow)
    }
  })
}

function envelope(m: Floor) {
  surfaces(m, true)
  landscape(m, true)
  for (let j = 0; j < 6; j++) pair(m, ((j + 0.5) * 40) / 6, 0, 40 / 6 + 0.005, 0)
  wall(m, 0, 12, 24, pi / 2, linen)
  for (let j = 0; j < 4; j++) pair(m, 40, j * 6 + 3, 6.01, -pi / 2)
  wall(m, 20, 24, 40, 0, wheat)
  for (const x of [3.214, 9.844, 16.48, 23.11, 29.74, 36.37]) {
    for (const z of [2.648, 9.14, 16.052, 21.208]) {
      if (z === 2.648 && x < 22) continue
      tube(m, x, z, 5.863, 0, 3.484)
    }
  }
  for (const x of [6.534, 13.035, 19.536]) deskLight(m, x, 3.772, 5.837, 4.935)
  for (const [x, z] of [
    [8.238, 7.411],
    [12.796, 7.434],
    [21.63, 7.224],
    [32.331, 5.939],
    [26.39, 11.52],
    [20.36, 19.78],
  ])
    pier(m, x, z)
}

function lobby(m: Floor) {
  const [x, z] = upperDoor
  m.block(30.435, 17.8, 8.197, 12.4)
  wall(m, 26.269, 17.789, 12.422, pi / 2, wheat)
  wall(m, 32.65, z, 3.802, 0, wheat)
  wall(m, x, z + 3.02, 4.49, 0, wheat)
  wall(m, 30.869, z + 1.473, 2.946, pi / 2, wheat)
  wall(m, 34.536, 17.182, 13.634, pi / 2, wheat)
  wall(m, 37.242, 20.543, 5.449, 0, wheat)
  m.block(37.271, 22.268, 5.481, 3.454)

  // The timber reception wall, glass classroom and angled concierge counter.
  m.at([29.356, 0, 6.612], 0.274, () => {
    m.box([0, 1.751, -0.035], [4.452, 3.507, 0.163], walnut, 'wood')
    for (let j = -2; j <= 2; j++) m.box([j * 0.91, 1.755, 0.056], [0.016, 3.49, 0.01], 0x72412b)
    m.box([0, 0.145, 0.055], [4.459, 0.291, 0.033], 0x926146)
    const map = m.graphic('research', 1092, 324, (c) => {
      c.fillStyle = '#b72439'
      c.fillRect(0, 0, 1092, 158)
      c.fillStyle = '#fffef9'
      c.fillRect(0, 158, 1092, 166)
      c.fillStyle = '#fffef9'
      c.font = 'bold 126px Arial'
      c.textAlign = 'center'
      c.fillText('RESEARCH', 546, 127)
      c.fillStyle = '#222831'
      c.font = 'bold 116px Arial'
      c.fillText('COMMONS', 546, 266)
      c.fillStyle = '#4d4650'
      c.font = 'bold 27px Arial'
      c.fillText('UNIVERSITY LIBRARIES', 546, 307)
    })
    m.box([-0.38, 1.916, 0.092], [3.496, 1.114, 0.096], ink)
    m.print([-0.38, 1.911, 0.149], 3.468, 1.087, map)
    m.label([-0.38, 0.706, 0.087], 3.165, 0.297, '←  Gallery      •      Computer Lab  →', '#512f23')
    for (const s of [-1, 1]) {
      m.box([1.203 * s, 3.42, 0.661], [0.161, 0.142, 0.161], silver)
      m.box([1.203 * s, 3.329, 0.661], [0.139, 0.054, 0.139], 0xffe7b3, 'light')
    }
  })
  m.block(29.356, 6.612, 4.46, 0.256, 0.274)
  lamp(m.scene, [29.346, 3.031, 7.16], 0xffe4b5, 4.625, 5.406)
  lamp(m.scene, [24.405, 2.946, 8.996], 0xffdfa9, 6.545, 5.174)
  lamp(m.scene, [23.579, 2.859, 15.937], 0xfff1d4, 5.776, 6.119)
  concierge(m)
  // The actual lounge has two rows of red and black tub chairs facing the display wall.
  announcements(m, 26.083, 16.931)
  conversation(m, 22.502, 14.173)
  conversation(m, 22.779, 18.433, false)
  conversation(m, 33.62, 2.806)
}

function east(m: Floor) {
  door(m, 35.962, 10.268, 1.75, 'Computer Lab', pi)
  partition(m, 38.426, 10.268, 3.119)
  partition(m, 34.815, 10.268, 0.558)
  workstations(m, 37.291, 13.452, 3, true)
  workstations(m, 37.291, 17.871, 3, true)
  m.at([37.211, 2.149, 20.405], pi, () => m.label([0, 0, 0], 3.879, 0.471, 'Computer Lab', '#312f3c'))

  for (let j = 0; j < 3; j++) {
    const z = 1.706 + 3.423 * j
    const width = 1.34
    if (j > 0) wall(m, 37.886, z - 1.712, 4.225, 0, linen)
    partition(m, 35.786, z - 1.075, 1.267, pi / 2)
    door(m, 35.786, z + 0.226, width, j === 1 ? 'Project room' : 'Consultation', -pi / 2)
    partition(m, 35.786, z + 1.3, 0.815, pi / 2)
    huddle(m, 38.115, z, 1.831, 0.796, 2)
  }
}

function instruction(m: Floor) {
  // Classroom 352. The diagonal front follows the bend beside the concierge desk.
  wall(m, 31.629, 2.992, 6.013, pi / 2 + 0.086, wheat)
  partition(m, 22.569, 3.061, 6.241, pi / 2 - 0.212)
  partition(m, 23.764, 6.66, 3.646, -0.285)
  door(m, 26.362, 7.313, 1.641, 'Classroom 352', -0.042)
  writingBoard(m, 31.519, 2.824, 4.717, -pi / 2)
  seminar(m, 24.759, 2.429, 0.05)
  seminar(m, 29.045, 3.656, 0.051)
  // The central colloquium is skewed on plan, leaving the broad gallery
  // passage to the east and a separate route to the project rooms.
  partition(m, 19.972, 11.743, 8.019, pi / 2 - 0.245)
  partition(m, 14.663, 14.811, 8.844, -0.205)
  wall(m, 11.103, 10.907, 6.688, pi / 2 - 0.211, wheat)
  partition(m, 15.876, 7.432, 8.454)
  door(m, 21.047, 7.483, 1.816, 'Colloquia 344', -0.16)
  writingBoard(m, 15.015, 14.685, 5.493, pi - 0.21)
  seminar(m, 14.151, 10.877, 0.172)
  seminar(m, 17.598, 11.837, 0.172)
  m.at([11.228, 0, 11.759], pi / 2 - 0.211, () => {
    m.box([0, 1.676, 0], [1.96, 1.284, 0.122], ink)
    m.label([0, 1.662, 0.069], 1.863, 1.203, 'Colloquia', '#284c68', '#fff9e8', 'Research Commons')
  })
  // Open brainstorming and data visualization rooms at the windows.
  writingBoard(m, 15.9, 7.229, 5.776, pi)
  seminar(m, 14.883, 3.727, 0.08)
  seminar(m, 19.753, 3.627, -0.06)
  huddle(m, 6.99, 4.178, 3.126, 1.278, 3)
  huddle(m, 10.902, 3.392, 1.773, 1.021, 2)
  monitor(
    m,
    11.243,
    7.075,
    1.992,
    pi,
    (c) => {
      c.fillStyle = '#263445'
      c.fillRect(0, 0, 772, 434)
      c.fillStyle = '#f7f2ec'
      c.font = 'bold 57px Arial'
      c.fillText('Brainstorming', 65, 156)
      c.font = '38px Arial'
      c.fillText('Room 350', 66, 234)
      for (let j = 0; j < 9; j++) {
        c.fillStyle = 'hsl(' + (171 + j * 6) + ',81%,64%)'
        c.fillRect(67 + j * 66, 379, 46, -23 - 52 * Math.abs(Math.sin(1.33 * j)))
      }
    },
    'Brainstorm',
  )
}

function west(m: Floor) {
  // Research pods 3 and 4 overlook the small west lounge.
  wall(m, 3.469, 2.187, 4.384, pi / 2, wheat)
  partition(m, 0.747, 4.359, 1.515)
  door(m, 2.236, 4.359, 1.452, 'Project 3')
  partition(m, 3.237, 4.359, 0.57)
  huddle(m, 1.748, 2.149, 1.657, 0.895, 1)
  partition(m, 5.425, 5.885, 3.905, -0.133)
  wall(m, 7.256, 7.218, 2.131, pi / 2, wheat)
  door(m, 5.361, 8.292, 2.321, 'Project 4')
  partition(m, 3.854, 8.288, 0.693)
  partition(m, 6.891, 8.288, 0.718)
  partition(m, 3.51, 6.998, 2.626, pi / 2)
  huddle(m, 5.319, 6.969, 1.61, 0.68, 1)
  // Core beyond the public gallery
  wall(m, 4.079, 9.993, 8.157, 0, wheat)
  wall(m, 8.079, 15.996, 12.051, pi / 2, wheat)
  wall(m, 4.039, 22.052, 8.078, 0, wheat)
  m.block(4.082, 15.987, 8.159, 12.031)
  m.label([4.044, 1.855, 10.082], 3.836, 0.536, 'West lobby')
  // Project rooms 1 and 2, and the southern conference room.
  const boundaries = [9.114, 14.188, 17.358, 20.557]
  wall(m, 14.835, 16.293, 11.466, 0, wheat)
  for (const x of boundaries) partition(m, x, 18.252, 3.929, pi / 2)
  for (let j = 0; j < 3; j++) {
    const a = boundaries[j],
      b = boundaries[j + 1]
    const mid = (a + b) / 2
    partition(m, a + 0.236, 20.238, 0.467)
    door(m, a + 1.152, 20.238, 1.337, j === 0 ? 'Conference' : 'Project ' + (3 - j))
    partition(m, (b + a + 1.841) / 2, 20.238, b - a - 1.841)
    huddle(m, mid, 18.283, j ? 1.807 : 3.116, 0.941, j ? 2 : 3)
  }
  cafeHigh(m)
}

export function research(m: Floor) {
  envelope(m)
  lobby(m)
  east(m)
  instruction(m)
  west(m)
  const update = visualization(m)
  update(0)
  return update
}

export function researchZone(x: number, z: number) {
  if (x > 34.552 && z > 10.279) return 'Computer Lab'
  if (x > 35.69 && z < 10.277) return 'Consultation rooms'
  if (x < 3.535 && z < 4.379) return 'Project room 3'
  if (x < 7.348 && x > 3.543 && z > 5.596 && z < 8.286) return 'Project room 4'
  if (x > 9.093 && x < 20.564 && z > 16.293 && z < 20.246)
    return x < 14.186 ? 'Conference room' : x < 17.366 ? 'Project room 2' : 'Project room 1'
  if (x < 12.125 && z < 7.434) return 'Data Visualization'
  if (x < 22.002 && z < 7.434) return 'Brainstorming · 350'
  if (x > 22.177 && x < 31.756 && z < 6.616) return 'Classroom 352'
  if (x > 10.61 && x < 20.672 && z > 7.438 && z < 15.84) return 'Colloquia · 344'
  if (x < 26.387 && x > 20.492 && z > 10.896) return 'Research Commons · Gallery'
  if (x > 26.429 && x < 31.285 && z > 9.555) return 'Elevator · Walk in for the library'
  if (x > 22.494 && x < 27.146 && z < 10.85) return 'Concierge'
  return 'Research Commons · Level 3'
}
