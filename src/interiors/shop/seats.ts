import { finish as f } from './light'
import { pi, type Room } from './room'
import { brass, charcoal, colors, ivory, milk, sides, steel } from './theme'
import { drink, plate } from './wares'

/** Facing local +Z. */
export function chair(r: Room, x: number, z: number, yaw: number, high = false) {
  const { t } = r
  const height = high ? 0.762 : 0.458
  const frame = t.industrial ? charcoal : t.timber
  const seat = t.diner ? 0xb81d35 : t.fabric
  r.frame(x, z, yaw, () => {
    if (high || t.diner) {
      r.cyl(0, 0.029, 0, 0.218, 0.056, charcoal, f.brass)
      r.cyl(0, height * 0.461, 0, 0.052, height * 0.915, steel, f.brass)
      r.cyl(0, height - 0.063, 0, 0.217, 0.073, steel, f.brass)
      r.cyl(0, height - 0.027, 0, 0.228, 0.066, seat, f.polish)
      r.cyl(0, height + 0.009, 0, 0.219, 0.021, seat, f.polish)
      if (high) {
        r.ring(0, 0.285, 0, 0.193, steel).rotateX(pi / 2)
        r.box(0, 0.285, 0, 0.33, 0.028, 0.024, steel, f.brass)
      }
    } else {
      for (const s of sides) {
        r.box(s * 0.203, 0.455, -0.205, 0.037, 0.91, 0.038, frame)
        r.box(s * 0.203, 0.205, 0.195, 0.037, 0.41, 0.038, frame)
        r.box(s * 0.203, 0.182, 0, 0.029, 0.026, 0.405, frame)
      }
      r.rounded(0, 0.421, 0, 0.469, 0.084, 0.428, seat, f.knit)
      if (t.industrial || t.hash % 3 === 0) {
        for (let i = 0; i < 3; i++) r.box(0, 0.67 + i * 0.097, -0.204, 0.396, 0.074, 0.029, t.oak, f.timber)
      } else r.rounded(0, 0.759, -0.21, 0.448, 0.323, 0.069, seat, f.knit)
    }
    r.shadow(0, 0, 0.852, 0.816)
  })
}

export function table(r: Room, x: number, z: number, booth: boolean, index: number) {
  const { t } = r
  const high = t.bar && !booth
  const y = high ? 1.07 : 0.793
  const width = booth ? 1.08 : 0.96
  const depth = booth ? 1.69 : 1.04
  const occupied = index === 0 || t.random() < (t.bar ? 0.53 : 0.35)
  r.frame(x, z, 0, () => {
    r.block(0, 0, booth ? 2.34 : 2.03, booth ? 1.71 : 1.11)
    r.cyl(0, 0.034, 0, 0.31, 0.065, charcoal, f.brass)
    r.cyl(0, y * 0.477, 0, 0.084, y - 0.069, t.diner ? steel : charcoal, f.brass)
    if (high) {
      r.cyl(0, y - 0.066, 0, 0.557, 0.084, t.timber, f.timber)
      r.cyl(0, y - 0.018, 0, 0.55, 0.041, t.oak, f.timber)
    } else {
      r.rounded(0, y - 0.057, 0, width, 0.099, depth, t.diner ? steel : t.timber, f.brass)
      r.rounded(
        0,
        y - 0.023,
        0,
        width + 0.008,
        0.046,
        depth + 0.008,
        t.diner ? ivory : t.oak,
        t.diner ? f.polish : f.timber
      )
    }
    for (const side of sides) {
      const facing = (-side * pi) / 2
      const offset = booth ? 0.874 : 0.774
      if (booth) {
        const tone = t.diner ? 0xb31a32 : t.fabric
        r.box(side * 0.86, 0.193, 0, 0.581, 0.386, 1.682, t.timber, f.timber)
        r.rounded(side * 0.86, 0.41, 0, 0.603, 0.122, 1.704, tone, f.knit)
        r.rounded(side * 1.083, 0.816, 0, 0.158, 0.832, 1.713, tone, f.knit).rotateZ(-side * 0.088)
        if (t.diner) {
          r.rounded(side * 1.048, 0.819, 0, 0.126, 0.832, 0.51, ivory, f.polish).rotateZ(-side * 0.088)
        } else {
          for (let j = -3; j <= 3; j++) r.ball(side * 0.996, 0.89, j * 0.213, 0.026, 0.021, 0.021, t.timber)
          r.box(side * 1.12, 1.243, 0, 0.161, 0.054, 1.726, t.oak, f.timber)
        }
      } else chair(r, side * offset, 0, facing, high)
      if (occupied && (!t.cafe || side === 1 || t.random() > 0.47))
        r.guest(side * offset, -0.035, facing, high ? 0.785 : 0.47)
      const u = side * (booth ? 0.265 : 0.245)
      if (t.bar) {
        if (occupied || side < 0) drink(r, u, y, 0.18 * side, 'pint')
      } else if (t.cafe) {
        if (side > 0 && occupied && t.type === 'espresso') {
          r.box(0.288, y + 0.011, 0, 0.276, 0.022, 0.387, steel, f.brass)
          r.box(0.13, y + 0.143, 0, 0.023, 0.266, 0.389, steel, f.brass).rotateZ(0.136)
          r.box(0.145, y + 0.147, 0, 0.009, 0.244, 0.36, 0x35484b, f.glow).rotateZ(0.136)
        } else drink(r, u, y, -0.15, t.type === 'tea' ? 'tea' : 'cup')
      } else {
        if (occupied || index % 2 === 0) plate(r, u, 0, y)
        else {
          r.box(u, y + 0.013, 0.04, 0.172, 0.024, 0.253, ivory)
          r.box(u - 0.017, y + 0.029, 0.04, 0.027, 0.009, 0.227, steel, f.brass)
        }
        if (booth) drink(r, u, y, -0.442, 'soda')
      }
    }
    if (booth) {
      r.box(0, y + 0.108, -0.649, 0.184, 0.211, 0.124, t.diner ? steel : charcoal, f.brass)
      r.box(0, y + 0.131, -0.581, 0.138, 0.111, 0.01, milk)
      for (const side of sides) {
        r.cyl(side * 0.162, y + 0.087, -0.648, 0.044, 0.176, side > 0 ? colors.berry : 0xb68c46)
        r.cyl(side * 0.162, y + 0.192, -0.648, 0.024, 0.047, milk)
      }
    } else if (!high && !t.cafe) {
      r.cyl(0, y + 0.075, -0.299, 0.07, 0.153, brass, f.brass)
      r.cyl(0, y + 0.174, -0.299, 0.052, 0.064, 0xffcf84, f.glow)
      r.point(0, y + 0.192, -0.299, 0.58, 0.59)
    }
    r.mark(
      0,
      depth * 0.62,
      2.21,
      booth ? 'Booth seating' : t.bar ? 'High tops' : t.cafe ? 'Café tables' : 'Dining room'
    )
  })
}

export function dining(r: Room) {
  const { t, width: w, depth: d } = r
  for (const side of sides) {
    if (side === t.side) continue
    r.wall(side, () => {
      const start = t.side ? -d + 4.19 : -d + (t.bar ? 5.45 : 4.35)
      const end = d - 3.51
      const rows = Math.max(2, Math.floor((end - start) / 2.83) + 1)
      for (let i = 0; i < rows; i++) {
        const worldZ = start + ((end - start) * i) / (rows - 1)
        const booth = t.diner || (!t.cafe && (side < 0 || t.side !== 0 || t.hash % 2 === 0))
        const z = booth ? 1.264 : 1.74 + t.random() * 0.46
        table(r, worldZ * side, z, booth, i + (side > 0 ? 1 : 0))
      }
    })
  }
  // Keep the walk down the middle open while varying the occupancy of the two dining bays.
  const rear = t.side ? -d + 5.079 : -d + (t.bar ? 5.527 : 4.79)
  const near = d - 3.812
  const rows = Math.max(1, Math.floor((near - rear) / 3.084) + 1)
  const sidesToFill = t.side ? [-t.side] : w > 5.82 ? sides : [t.hash % 2 === 0 ? -1 : 1]
  if (t.lounge) return
  for (const s of sidesToFill) {
    if (!t.bar && !t.diner && s === 1 && t.hash % 3 === 0) continue
    for (let i = 0; i < rows; i++) {
      const z = rows !== 1 ? rear + ((near - rear) * i) / (rows - 1) : (near + rear) * 0.5
      const x = (t.cafe ? 1.386 : 1.724) * s
      r.frame(x, z, pi / 2, () => table(r, 0, 0, false, (i + 1) % 3))
    }
  }
}
