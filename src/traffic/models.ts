import * as THREE from 'three'

type Point = [x: number, y: number, z: number]

// A section of the coachwork, ordered around the car. +Z is the nose.
function ring(y: number, x: number, rear: number, front: number, cut = .12): Point[] {
  return [
    [-x + cut, y, rear], [-x, y, rear + cut], [-x, y, front - cut], [-x + cut, y, front],
    [x - cut, y, front], [x, y, front - cut], [x, y, rear + cut], [x - cut, y, rear],
  ]
}

class Panels {
  positions: number[] = []
  colors: number[] = []

  face(col: number, p: Point[], highlight = col) {
    const lower = new THREE.Color(col).toArray()
    const upper = new THREE.Color(highlight).toArray()
    for (let i = 2; i < p.length; ++i) {
      this.positions.push(...p[0], ...p[i - 1], ...p[i])
      this.colors.push(...lower, ...(i === 2 ? lower : upper), ...upper)
    }
  }

  sides(col: number, bottom: Point[], top: Point[], highlight = col) {
    for (let i = 0; i < bottom.length; ++i) {
      const j = (i + 1) % bottom.length
      this.face(col, [bottom[i], bottom[j], top[j], top[i]], highlight)
    }
  }

  box(col: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    const points = (v: number): Point[] => [
      [x - w / 2, v, z - d / 2], [x - w / 2, v, z + d / 2],
      [x + w / 2, v, z + d / 2], [x + w / 2, v, z - d / 2],
    ]
    const top = points(y + h / 2)
    const bottom = points(y - h / 2)
    this.face(col, top)
    this.sides(col, bottom, top)
    this.face(col, bottom.reverse())
  }

  // A flush lens or strip on the front or rear fascia.
  strip(col: number, x: number, y: number, z: number, w: number, h: number) {
    const points: Point[] = [
      [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z],
    ]
    this.face(col, z > 0 ? points : points.reverse())
  }

  hubs: Point[] = []

  wheel(x: number, z: number, r: number) {
    const sign = Math.sign(x), sides = 16
    const circle = (u: number, size: number): Point[] => Array.from({ length: sides }, (_, i) => {
      const a = i * Math.PI * 2 * sign / sides
      return [x + u * sign, r + size * Math.cos(a), z + size * Math.sin(a)]
    })
    const rim = circle(.01, r)
    this.sides(0x11141b, circle(-.25, r), rim)
    this.face(0x141820, rim)
    this.face(0xc1c9d0, circle(.014, r * .65))
    this.face(0x374049, circle(.018, r * .54))
    this.hubs.push([x + .02 * sign, r, z])
    this.face(0xccd5db, circle(.024, r * .19))
  }

  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    g.computeVertexNormals()
    return g
  }
}

export function wheelSpokes() {
  const spokes = new Panels()
  const point = (angle: number): Point => [0, .55 * Math.cos(angle), .55 * Math.sin(angle)]
  for (let i = 0; i < 10; i += 2) {
    spokes.face(0xbac2ca, [[0, 0, 0], point(i * Math.PI / 5), point((i + 1) * Math.PI / 5)])
  }
  return spokes.geometry()
}

export function model(shape: number, detailed: boolean) {
  const suv = shape === 1
  const bus = shape === 2
  const width = bus ? 1.24 : suv ? .98 : .9
  const length = bus ? 4.9 : suv ? 2.38 : 2.24
  const belt = bus ? 1.27 : suv ? 1.14 : .97
  const top = bus ? 3 : suv ? 1.77 : 1.47
  const body = new Panels()
  const trim = new Panels()
  const glass = 0x142332
  const rubber = 0x161a24
  const bottom = ring(.28, width - .08, -length + .12, length - .12)
  const middle = ring(.56, width, -length, length)
  const upper = ring(belt, width - .035, -length + .065, length - .16)
  const windows = ring(belt + .005, width - .05, bus || suv ? -length + .085 : -1.7, bus ? 4.7 : 1.17)
  const roof = ring(top - .08, width - (bus ? .05 : .18), bus ? -4.8 : suv ? -2.12 : -1.12, bus ? 4.7 : .5)
  const cap = roof.map(([x, y, z]): Point => [x * .95, y + .08, z * .99])
  if (detailed) {
    body.sides(0x8b8f97, bottom, middle, 0xe0e3ed)
    body.sides(0xffffff, middle, upper, 0xcdd4e2)
    body.face(0xffffff, upper)
    trim.sides(glass, windows, roof, 0x577087)
    body.sides(0xffffff, roof, cap)
    body.face(0xffffff, cap)
    if (!bus) {
      // Fit the lower intake to the sloping bumper and the wipers to the glass.
      trim.face(rubber, [[-.62,.32,length-.093],[.62,.32,length-.093],[.52,.48,length-.027],[-.52,.48,length-.027]])
      trim.strip(0x89919c, 0, .55, length + .014, .98, .018)
      const screen = (x: number, t: number): Point =>
        [x, belt + .005 + (top - .085 - belt) * t, 1.18 - .67 * t]
      trim.face(rubber, [screen(-.71,0),screen(.71,0),screen(.7,.055),screen(-.7,.055)])
      for (const x of [-.6, 0]) {
        trim.face(0x202634, [screen(x,.065),screen(x+.54,.1),screen(x+.54,.134),screen(x,.099)])
      }
      for (const i of [2, 4]) {
        const pillar = (p: Point): Point => [p[0] * 1.007, p[1], p[2] + .006]
        body.face(0xf2f4f8, [windows[i], windows[i+1], roof[i+1], roof[i]].map(pillar))
      }
    }
    for (const side of [-1, 1]) {
      for (let z = bus ? -4.4 : -.32; z < (bus ? 4.65 : 0); z += 1.12) {
        const low = (width - .045) * side, high = (width - (bus ? .045 : .175)) * side
        const edge: Point[] = [[low, belt, z], [high, top - .06, z], [high, top - .06, z + .085], [low, belt, z + .085]]
        trim.face(rubber, side > 0 ? edge : edge.reverse())
      }
      const [a, b] = side > 0 ? [6, 5] : [1, 2]
      for (const i of [a, b]) {
        const rear = i === a
        const delta = rear ? .11 : -.09
        const [x, y, z] = windows[i], [u, v, w] = roof[i]
        const edge: Point[] = [[x * 1.006, y, z], [u * 1.006, v, w], [u * 1.006, v, w + delta], [x * 1.006, y, z + delta]]
        body.face(0xffffff, rear === (side > 0) ? edge : edge.reverse())
      }
      trim.wheel(side * (width + .01), bus ? -2.96 : -1.44, bus ? .49 : .355)
      trim.wheel(side * (width + .01), bus ? 3.18 : 1.44, bus ? .49 : .355)
      trim.box(rubber, side * (width + .03), belt + .055, bus ? 4.35 : .85, .26, .12, .17)
      for (const end of [-1, 1]) {
        const cx = side * (width - .255), cy = belt - .22
        trim.box(end > 0 ? 0x8193a5 : 0xb71422, cx, cy, end * (length - .08), .34, .145, .13)
        trim.strip(end > 0 ? 0xe6f6ff : 0xff4b40, cx, cy + .043, end * (length - .012), .31, .028)
        if (end > 0) {
          for (const u of [-.073, .073]) {
            trim.strip(0x405466, cx + u, cy - .018, length - .012, .117, .085)
            trim.strip(0xd6edff, cx + u, cy - .018, length - .009, .086, .065)
          }
        } else {
          trim.strip(0xffdfbf, cx - side * .09, cy - .022, -length + .012, .117, .048)
        }
        trim.box(0xffaa4d, side * (width - .085), belt - .23, end * (length - .1), .054, .105, .075)
      }
      if (!bus) {
        if (suv) {
          trim.box(0x565f6b, side * .58, top + .054, -.78, .042, .036, 1.93)
          for (const z of [-1.66, .1]) trim.box(rubber, side * .58, top + .021, z, .051, .054, .154)
        }
        // Door shut lines follow the taper from the sill to the window.
        for (const z of [-1.17, -.26, 1.03]) {
          const x = side * (width + .003)
          const line: Point[] = [[x,.56,z],[x-.035*side,belt,z],[x-.035*side,belt,z+.012],[x,.56,z+.012]]
          trim.face(0x2c3238, side > 0 ? line : line.reverse())
        }
        trim.box(0x5b6776, side * (width - .032), belt, -.25, .026, .028, 2.7)
        trim.box(rubber, side * (width - .01), .37, 0, .05, .09, 2.46)
        for (const z of [-1.08, .03]) trim.box(0xb8c2ca, side * (width - .015), belt - .11, z, .03, .04, .18)
      }
    }
    trim.box(rubber, 0, .64, length - .018, 1.02, .24, .06)
    for (const y of [.57, .65, .73]) trim.box(0x58616e, 0, y, length + .015, .92, .024, .009)
    trim.box(0xdee2e8, 0, .69, -length + .02, .43, .19, .05)
    trim.box(0x8b1b2d, 0, .75, -length - .009, .4, .024, .01)
    trim.box(rubber, 0, .4, -length + .031, 1.37, .09, .09)
    if (bus) {
      trim.box(0xc02b3c, 0, 1.13, 0, 2.46, .19, 9.72)
      trim.box(0x1956a0, 0, .94, 0, 2.49, .19, 9.74)
      trim.box(0x939ba0, 0, 3.11, -.92, 1.93, .26, 4.03)
      trim.box(rubber, 0, 2.66, 4.708, 2.1, .36, .03)
      // Tiny amber dot-matrix route display spelling COLUMBUS.
      const firstLED = trim.colors.length
      const letters = ['71117', '75557', '11117', '55557', '57755', '35353', '55557', '71747']
      letters.forEach((rows, i) => {
        for (let y = 0; y < 5; ++y) {
          for (let x = 0; x < 3; ++x) {
            if (!(Number(rows[y]) & (1 << x))) continue
            const u = (4 * i + x - 14.5) * .046, v = 2.66 + (2 - y) * .046
            trim.face(0xffbd51, [[u, v, 4.73], [u, v + .04, 4.73], [u - .04, v + .04, 4.73], [u - .04, v, 4.73]])
          }
        }
      })
      for (let i = firstLED; i < trim.colors.length; ++i) trim.colors[i] *= 4
      // Curbside folding doors and center windshield divider.
      for (const z of [-.54, 4.01]) {
        trim.box(rubber, -1.24, 1.51, z, .028, 2.46, 1.08)
        for (const u of [-.25, .25]) trim.box(0x364b5d, -1.26, 1.71, z + u, .015, 1.81, .415)
      }
      trim.box(rubber, 0, 1.88, 4.704, .048, 1.25, .03)
    }
  } else {
    const corners = (p: Point[]) => [p[1], p[2], p[5], p[6]]
    body.sides(0xffffff, corners(bottom), corners(upper))
    body.face(0xffffff, corners(upper))
    trim.sides(glass, corners(windows), corners(cap))
    body.face(0xffffff, corners(cap))
  }
  return { body: body.geometry(), trim: trim.geometry(), hubs: trim.hubs, width, length, lightY: belt - .22 }
}
