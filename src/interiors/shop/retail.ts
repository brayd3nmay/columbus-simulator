import { caption, poster } from './art'
import { finish as f } from './light'
import type { Print } from './print'
import {
  bicycle,
  cosmetics,
  flowerpot,
  folded,
  mobile,
  produce,
  records,
  shelf,
  shirt,
  sleeveArt,
  specs,
  stack,
} from './products'
import { pi, type Room } from './room'
import { brass, charcoal, colors, ivory, sides, steel } from './theme'
import { bottle, plant, register } from './wares'

const sections: Record<string, string[]> = {
  books: ['Fiction', 'History', 'Arts', 'Poetry', 'Travel', 'Nonfiction'],
  apparel: ['New arrivals', 'Tops', 'Collections', 'Essentials', 'Accessories', 'Classics'],
  market: ['Pantry', 'Drinks', 'Household', 'Snacks', 'Essentials', 'Groceries'],
  tech: ['Devices', 'Accessories', 'Mobile', 'Technology', 'New arrivals', 'Displays'],
  vinyl: ['Rock', 'Classics', 'Jazz', 'Blues', 'Soul', 'Local'],
  cellar: ['Wines', 'Cellar', 'Collections', 'Classics', 'Bottles', 'Selections'],
  optical: ['New arrivals', 'Classics', 'Collections'],
  boutique: ['New arrivals', 'Gifts', 'Collections'],
}
function names(r: Room, index: number) {
  const options = sections[r.t.type] || ['Selections', 'New arrivals', 'Collections']
  return options[index % options.length]
}

function shelving(r: Room, span: number, index: number, sleeves: Print[], mark: Print) {
  const { t } = r
  const botanical = t.type === 'florist'
  const clothing = t.type === 'apparel'
  const caseColor = t.type === 'market' || t.type === 'tech' ? steel : t.timber
  const levels = botanical ? 3 : clothing ? 2 : 5
  const rise = botanical ? 0.674 : 0.43
  const top = 2.47
  r.block(0, 0.442, span, 0.771)
  r.box(0, 1.257, 0.257, span, 2.475, 0.148, t.woodPanel ? t.oak : t.wall, f.timber)
  r.box(0, 0.131, 0.476, span, 0.262, 0.695, caseColor, f.timber)
  r.box(0, top, 0.481, span, 0.091, 0.726, caseColor, f.timber)
  r.box(0, top - 0.061, 0.784, span, 0.029, 0.054, 0xffedb9, f.glow)
  for (const s of sides) r.box(s * (span / 2 - 0.054), 1.288, 0.487, 0.106, 2.427, 0.678, caseColor, f.timber)
  for (let j = 0; j < levels; j++) {
    const y = 0.309 + j * rise
    if (j > 0) r.box(0, y - 0.04, 0.489, span - 0.17, 0.066, 0.632, caseColor, f.timber)
    shelf(r, 0, y, 0.602, span - 0.27, j, sleeves)
  }
  if (clothing) {
    r.cyl(0, 2.247, 0.592, 0.028, span - 0.13, brass, f.brass).rotateZ(pi / 2)
    for (let i = -1; i <= 1; i++) shirt(r, i * 0.875, 1.716, 0.679, index + i + 1, mark)
  }
  const label = names(r, index)
  r.box(0, 2.738, 0.372, 1.986, 0.487, 0.206, caseColor)
  r.panel(caption(label), 0, 2.739, 0.487, 1.894, 0.419)
  r.mark(0, 1.38, 1.859, label)
}

function salonStation(r: Room, index: number) {
  const { t } = r
  r.block(0, 0.466, 2.65, 0.888)
  r.box(0, 1.723, 0.209, 1.74, 1.92, 0.16, t.timber, f.timber)
  r.box(0, 1.756, 0.321, 1.567, 1.79, 0.135, 0x788695, f.mirror)
  r.box(0, 0.499, 0.512, 2.481, 0.993, 0.714, t.oak, f.timber)
  r.box(0, 0.994, 0.543, 2.554, 0.083, 0.797, ivory, f.polish)
  for (const s of sides) {
    for (let j = 0; j < 6; j++) {
      r.ball(s * 0.87, 1.262 + j * 0.242, 0.397, 0.064, 0.064, 0.064, 0xffebc3, f.glow)
      r.halo(s * 0.87, 1.262 + j * 0.242, 0.416, 0.57, 0.57)
    }
    shelf(r, s * 0.776, 1.049, 0.641, 0.823, index, [])
  }
  r.frame(0, 1.781, pi, () => {
    r.block(0, 0, 0.98, 1.23)
    r.cyl(0, 0.042, 0, 0.327, 0.084, steel, f.brass)
    r.cyl(0, 0.303, 0, 0.098, 0.532, steel, f.brass)
    r.rounded(0, 0.592, 0.036, 0.719, 0.178, 0.717, t.fabric)
    r.rounded(0, 1.004, -0.297, 0.732, 0.826, 0.187, t.fabric)
    r.rounded(0, 1.419, -0.319, 0.416, 0.248, 0.176, t.fabric)
    for (const s of sides) {
      r.box(0.39 * s, 0.739, 0.069, 0.079, 0.304, 0.385, steel, f.brass)
      r.rounded(0.397 * s, 0.906, 0.041, 0.123, 0.079, 0.5, charcoal)
      r.rod(s * 0.281, 0.526, 0.246, s * 0.281, 0.213, 0.45, 0.036, steel, f.brass)
    }
    r.box(0, 0.217, 0.488, 0.636, 0.045, 0.341, steel, f.brass)
  })
  r.mark(0, 1.757, 2.57, 'Studio stations')
}

function serviceStation(r: Room) {
  const laundry = /laundry|laundromat|wash land/i.test(r.t.shop.name + ' ' + r.t.shop.subtype)
  r.block(0, 0.641, 3.016, 1.21)
  for (let j = -1; j <= 1; j++) {
    if (laundry) {
      for (const y of [0.643, 1.903]) {
        r.rounded(j, y, 0.647, 0.961, 1.253, 0.889, steel, f.polish)
        r.cyl(j, y, 1.099, 0.365, 0.099, charcoal).rotateX(pi / 2)
        r.ring(j, y, 1.161, 0.381, steel)
        r.cyl(j, y, 1.149, 0.314, 0.047, 0x193244, f.mirror).rotateX(pi / 2)
        r.box(j, y + 0.491, 1.104, 0.421, 0.135, 0.052, 0x273e4a)
        r.box(j + 0.04, y + 0.491, 1.145, 0.219, 0.079, 0.014, 0x72c8cd, f.glow)
      }
    } else {
      r.box(j, 1.201, 0.359, 0.974, 2.411, 0.439, r.t.timber, f.timber)
      for (const h of [0.541, 1.44]) {
        r.cyl(j, h, 0.634, 0.39, 0.208, charcoal).rotateX(pi / 2)
        r.ring(j, h, 0.742, 0.414, charcoal, f.plain)
        r.cyl(j, h, 0.775, 0.294, 0.071, steel, f.brass).rotateX(pi / 2)
        for (let i = 0; i < 4; i++) r.box(j, h, 0.816, 0.041, 0.527, 0.034, charcoal).rotateZ((i * pi) / 4)
      }
      r.panel(caption('Service'), j, 2.09, 0.596, 0.904, 0.205)
    }
  }
  r.mark(0, 1.28, 2.13, laundry ? 'Laundry' : 'Service')
}

function registerDesk(r: Room, mark: Print) {
  const { t } = r
  r.wall(0, () => {
    r.block(0, 1.28, 4.591, 2.513)
    r.box(0, 0.547, 1.978, 4.59, 1.094, 0.926, t.paint, t.industrial ? f.brass : f.timber)
    r.box(0, 1.084, 1.978, 4.677, 0.106, 1.075, t.oak, f.timber)
    r.box(0, 0.961, 2.456, 4.55, 0.055, 0.06, 0xffb452, f.glow)
    r.box(0, 0.142, 2.451, 4.599, 0.211, 0.091, t.timber, f.timber)
    r.panel(mark, 0, 0.613, 2.452, 2.44, 0.548)
    register(r, 0.761, 1.137, 2.094)
    r.guest(0.451, 1.193, 0.021, undefined, true)
    r.mark(0, 2.833, 2.627, 'Service desk')
    for (let i = 0; i < 3; i++) {
      r.box(-1.587 + 0.36 * i, 1.293, 1.986, 0.29, 0.317, 0.189, i % 2 === 0 ? ivory : t.fabric, f.paper)
      r.box(-1.587 + 0.36 * i, 1.299, 2.086, 0.137, 0.074, 0.014, t.paint)
      r.ring(-1.587 + 0.36 * i, 1.461, 1.986, 0.093, brass)
    }
    for (const s of sides) {
      r.box(1.63 * s, 1.337, 0.191, 1.615, 2.067, 0.172, t.timber, f.timber)
      r.panel(poster(t, 1 + s), 1.63 * s, 1.337, 0.288, 1.465, 1.942)
      plant(r, s * 3.21, 0.866, 0, 1.73)
    }
  })
}

function bookcase(r: Room, span: number, index: number, sleeves: Print[]) {
  const { t } = r
  const rows = t.type === 'books' ? 4 : 3
  const high = 0.23 + 0.434 * rows
  r.block(0, 0, span, 0.948)
  r.box(0, high / 2, 0, span, high, 0.082, t.timber, f.timber)
  for (let i = 0; i <= rows; i++) r.box(0, 0.191 + i * 0.434, 0, span, 0.068, 0.947, t.oak, f.timber)
  for (const s of sides) {
    r.box(s * (span / 2 - 0.049), high / 2, 0, 0.097, high, 0.94, t.timber, f.timber)
    r.frame(0, 0.251 * s, s === 1 ? 0 : pi, () => {
      for (let j = 0; j < rows; j++) shelf(r, 0, 0.233 + j * 0.434, 0, span - 0.249, index + j, sleeves)
    })
  }
  r.box(0, 0.081, 0, span, 0.162, 0.772, t.timber, f.timber)
}

function island(r: Room, index: number, sleeves: Print[], mark: Print) {
  const { t } = r
  const height = t.type === 'florist' ? 0.613 : 0.839
  r.block(0, 0, 2.617, 1.176)
  r.box(0, height * 0.487, 0, 2.43, height * 0.967, 1.016, t.oak, f.timber)
  r.box(0, height - 0.062, 0, 2.617, 0.124, 1.177, t.soft ? ivory : t.timber, f.timber)
  r.box(0, 0.126, 0, 2.461, 0.209, 1.04, t.timber, f.timber)
  if (t.type === 'market') {
    for (let i = -1; i <= 1; i++) produce(r, i * 0.83, height, 0, [0xc83022, 0xe18a1d, 0xa9ba3d][(i + 1 + index) % 3])
  } else if (t.type === 'florist') {
    for (let i = -2; i <= 2; i++) flowerpot(r, 0.494 * i, height, 0, true)
  } else if (t.type === 'apparel') {
    for (const s of sides) r.cyl(s * 1.18, height + 0.646, 0, 0.028, 1.354, steel, f.brass)
    r.cyl(0, height + 1.314, 0, 0.029, 2.434, steel, f.brass).rotateZ(pi / 2)
    for (const i of [-1, 1]) {
      shirt(r, i * 0.571, height + 0.766, 0.01, index + (i + 1), mark)
      folded(r, i * 0.571, height, 0.254)
    }
  } else if (t.type === 'bikes') bicycle(r, 0, height, 0)
  else if (t.type === 'vinyl') {
    for (const s of sides) records(r, 0, height, s * 0.264, 2.398, sleeves)
  } else if (t.type === 'books') {
    for (let i = -2; i <= 2; i++) stack(r, i * 0.473, height, 0.07)
  } else if (t.type === 'gallery' || t.type === 'optical') {
    for (let i = -2; i <= 2; i++) {
      const h = 0.24 + 0.1 * (1 - (i % 2))
      r.cyl(i * 0.48, height + h / 2, 0, 0.188, h, ivory)
      if (t.type === 'optical') specs(r, i * 0.48, height + h, 0)
      else
        r.ring(i * 0.48, height + h + 0.168, 0, 0.177, [colors.copper, brass, t.fabric][(i + 2) % 3], f.polish).rotateY(
          i * 0.411
        )
    }
  } else if (t.type === 'tech') {
    for (let i = 0; i < 6; i++) mobile(r, (i - 2.5) * 0.42, height, 0, i)
  } else if (t.type === 'cellar') {
    for (let i = -4; i <= 4; i++) bottle(r, 0.261 * i, height, 0, 1.53)
  } else {
    for (let i = -2; i <= 2; i++) {
      r.box(i * 0.467, height + 0.169, 0, 0.359, 0.329, 0.357, i % 2 ? t.paint : ivory, f.paper)
      r.box(i * 0.467, height + 0.173, 0, 0.058, 0.348, 0.364, brass, f.brass)
      r.box(i * 0.467, height + 0.173, 0, 0.37, 0.045, 0.365, brass, f.brass)
    }
  }
  r.mark(0, 0.5, 2.046, names(r, index))
}

function hangingSign(r: Room, x: number, z: number, title: string) {
  const { ceiling: h, t } = r
  const y = h - 0.951
  for (const s of sides) r.cyl(x + s * 0.693, h - 0.37, z, 0.012, 0.74, charcoal)
  r.box(x, y, z, 1.961, 0.494, 0.092, t.timber, f.timber)
  const face = caption(title)
  for (const s of sides) r.panel(face, x, y, z + s * 0.054, 1.831, 0.396, s === 1 ? 0 : pi)
  r.box(x, y - 0.237, z, 1.786, 0.032, 0.094, 0xffedb7, f.glow)
}

function shopper(r: Room, side: number) {
  // Stay clear of the product islands while leaving the main approach open.
  const z = side > 0 ? 0.122 : -0.717
  const x = side * (r.width - 1.613)
  r.guest(x, z, side * pi * 0.49)
  r.block(x, z, 0.571, 0.538, false)
}

export function retail(r: Room) {
  const { t, depth: d, width: w } = r
  const sleeves = t.type === 'vinyl' ? sleeveArt(r) : []
  const mark = caption(t.shop.name)
  registerDesk(r, mark)
  for (const side of sides) {
    r.wall(side, () => {
      for (let j = -1; j <= 1; j++) {
        const index = j + 1 + (side === 1 ? 3 : 0)
        r.frame(j * d * 0.516, 0, 0, () => {
          if (t.type === 'salon') salonStation(r, index)
          else if (t.type === 'service') serviceStation(r)
          else if (t.type === 'gallery') {
            r.box(0, 1.763, 0.171, 2.013, 2.49, 0.17, t.timber, f.timber)
            r.panel(poster(t, index), 0, 1.763, 0.276, 1.83, 2.322)
            r.mark(0, 1.61, 1.944, 'Gallery')
          } else if (t.type === 'bikes') {
            r.block(0, 0.45, 2.78, 0.841)
            r.box(0, 1.344, 0.177, 2.708, 2.638, 0.297, ivory)
            for (const y of [0.099, 1.339]) {
              r.box(0, y, 0.473, 2.514, 0.092, 0.59, t.timber, f.timber)
              bicycle(r, 0, y + 0.046, 0.501)
            }
          } else shelving(r, 3.14, index, sleeves, mark)
        })
      }
    })
    if (t.type === 'salon' || t.type === 'service') {
      if (t.type === 'salon') {
        r.frame(side * 1.853, 0, pi / 2, () => {
          r.block(0, 0, 2.823, 0.838)
          r.box(0, 0.347, 0, 2.82, 0.691, 0.821, t.oak, f.timber)
          r.box(0, 0.685, 0, 2.881, 0.073, 0.85, ivory, f.polish)
          cosmetics(r, 0, 0.73, 0, 2.419)
          hangingSign(r, 0, 0, 'Care products')
        })
      }
      plant(r, side * 2.14, d - 1.883, 0, 1.48)
      continue
    }
    const library = t.type === 'books' || t.type === 'vinyl' || t.type === 'cellar'
    const longShelves = library || t.type === 'market'
    const offset = longShelves ? 2.023 : 2.281
    const length = longShelves ? 4.31 : 2.881
    if (longShelves || t.type === 'apparel' || t.type === 'tech')
      hangingSign(r, side * 2.273, 1.224, names(r, side > 0 ? 0 : 1))
    if (t.type !== 'gallery' && (side === 1 || t.hash % 3 !== 1)) shopper(r, side)
    r.frame(side * offset, -1.03, Math.PI / 2, () => {
      if (longShelves) bookcase(r, length, 0, sleeves)
      else island(r, side === 1 ? 1 : 0, sleeves, mark)
    })
    r.frame(side * 2.427, d - 3.551, 0, () => island(r, side === 1 ? 3 : 2, sleeves, mark))
    plant(r, side * (w - 0.83), d - 0.86, 0, 1.289)
  }
}
