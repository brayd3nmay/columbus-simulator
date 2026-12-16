import { Group, LOD } from 'three'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { column, hvac, slab } from '../fisher/components'
import { faces, local, outline, segment, xy, type Front, type Studio, type XY } from '../fisher/studio'
import { Batch, bay, type Bay, type Point } from '../stadium/geometry'

export const north = Math.PI,
  east = Math.PI / 2,
  west = -east,
  south = 0
export const brick = 0xb4674f,
  limestone = 0xdacdb4,
  concrete = 0xbcb8aa,
  cement = 0x989890,
  shade = 0x473b37,
  metal = 0x393b3c,
  blue = 0x426074,
  black = 0x23282e

// At flight height keep the lap lines and patches on the flat roofing
// aligned to the building axes. At street height only the scored stone
// and the glass are visible. Use the existing materials and draw calls.
function roofFinish(layer: Batch, clay: boolean) {
  const m = layer.material
  const setup = m.onBeforeCompile
  const key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '-engineering-roofs'
  m.onBeforeCompile = (shader, r) => {
    setup.call(m, shader, r)
    const vary = 'varying vec3 surveyPosition;\n'
    shader.vertexShader =
      vary +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      surveyPosition=position;
    `
      )
    const code = clay
      ? `
      if(vColor.r>vColor.g*2.25&&n.y>.52){
        vec2 roof=mat2(.989,.148,-.148,.989)*surveyPosition.xz;
        vec2 face=mat2(.989,.148,-.148,.989)*n.xz;
        vec2 tile=(abs(face.x)>abs(face.y)?roof.yx:roof)*vec2(5.7,3.2);
        float row=floor(tile.y);
        tile.x+=.5*mod(row,2.);
        float fade=1.-smoothstep(.23,1.23,length(fwidth(tile)));
        float overlap=1.-smoothstep(.03,.16,fract(tile.y));
        float rib=sin(tile.x*6.2831853);
        outgoingLight*=1.+fade*(.148*rib-.39*overlap+.21*(hash2(floor(tile))-.5));
      }`
      : `
      vec3 roofNormal=(vec4(normal,0.)*viewMatrix).xyz;
      if(roofNormal.y>.99&&surveyPosition.y>11.){
        vec2 roof=mat2(.989,.148,-.148,.989)*surveyPosition.xz;
        vec2 membrane=roof*vec2(.55,.143);
        float fade=1.-smoothstep(.05,.87,length(fwidth(membrane)));
        vec2 edge=smoothstep(vec2(.47,.488),vec2(.5),abs(fract(membrane)-.5));
        float cell=fract(dot(floor(membrane),vec2(.618,.244)));
        float grain=fract(52.982*fract(dot(floor(roof*13.),vec2(.06711,.00584))));
        float wave=sin(roof.x*.77+sin(roof.y*1.86)*1.74)*sin(roof.y*.67+sin(roof.x*1.13));
        outgoingLight*=1.+fade*(.083*(cell-.5)-.12*max(edge.x,edge.y)+.061*wave+.079*(grain-.5));
      }`
    shader.fragmentShader =
      vary + shader.fragmentShader.replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>')
  }
}

// The same five Fisher finishes continue south across Woodruff. The high
// frequency geometry is independently culled as each site recedes.
export function finish(parent: Group, s: Studio) {
  roofFinish(s.core, false)
  roofFinish(s.roof, true)
  for (const [label, layer] of Object.entries({
    masonry: s.wall,
    limestone: s.marble,
    cladding: s.roof,
    glazing: s.glass,
    structure: s.core,
  })) {
    layer.addTo(parent, 'Engineering · ' + label)
  }
  const secondary = new Group()
  s.lamps.material.userData.night = true
  s.paving.addTo(secondary, 'Engineering · approaches')
  s.leaves.addTo(secondary, 'Engineering · courtyard hedges')
  s.fine.addTo(secondary, 'Engineering · rooftop vents')
  s.signs.layer.addTo(secondary, 'Engineering · inscriptions')
  s.lamps.addTo(secondary, 'Engineering · door lighting')
  level(parent, secondary, -367, -1783, 515)
}

function level(parent: Group, near: Group, x: number, z: number, radius: number) {
  const lod = new LOD()
  lod.position.set(x, 0, z)
  near.position.set(-x, 0, -z)
  lod.addLevel(near, 0)
  lod.addLevel(new Group(), radius, 0.09)
  parent.add(lod)
  return lod
}

export class Site {
  readonly frame: Bay
  readonly points: XY[]
  readonly walls: Front[]
  readonly detail: Batch
  readonly core: Batch
  readonly base: number
  constructor(
    readonly s: Studio,
    readonly b: Building,
    readonly x: number,
    readonly z: number,
    yaw: number
  ) {
    this.base = elevation(x, z)
    s.start(this.base)
    this.core = s.core
    this.frame = bay(x, z, yaw)
    this.points = outline(b)
    this.walls = faces(this.points)
    this.detail = new Batch(s.fine.material)
  }
  addTo(parent: Group) {
    const details = new Group()
    this.detail.addTo(details, this.b.name + ' · fittings')
    const lod = level(parent, details, this.x, this.z, 260)
    lod.name = this.b.name
    lod.userData.elevationAnchor = [this.x, this.z]
  }
  at(x: number, z: number, yaw = 0) {
    return local(this.frame, x, z, yaw)
  }
  coord(x: number, z: number) {
    return xy(this.frame(x, 0, z))
  }
  edge(i: number, j = i + 1) {
    return segment(this.points[i], this.points[j % this.points.length])
  }
  // Keep a dense grade grid around steps and under the connectors. The
  // footpath surface drapes over the terrain instead of the building pad.
  pave(f: Bay, x: number, z: number, w: number, d: number, color = 0xc3b7a5, level = 0.068) {
    const nx = Math.ceil(w / 1.37),
      nz = Math.ceil(d / 1.37)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = x + w * (i / nx - 0.5),
          c = a + w / nx
        const u = z + d * (j / nz - 0.5),
          v = u + d / nz
        this.s.paving.quad(f(a, level, v), f(c, level, v), f(c, level, u), f(a, level, u), color, [a, -v, c, -u])
      }
  }
  hedge(f: Bay, x: number, z: number, w: number) {
    const n = Math.ceil(w / 0.88)
    for (let j = 0; j < n; j++) {
      const u = x + w * ((j + 0.5) / n - 0.5)
      const [a, , c] = f(u, 0, z)
      this.s.leaves.start({ base: elevation(a, c) })
      const height = 0.69 + 0.07 * Math.sin(j * 0.91 + x)
      const point = (k: number, h: number, r: number) =>
        f(u + Math.cos((k * Math.PI) / 3) * r, h, z + Math.sin((k * Math.PI) / 3) * r)
      for (let k = 0; k < 6; k++) {
        const t = point(k, height, 0.434),
          v = point(k + 1, height, 0.434)
        const tip = f(u, height + 0.173, z)
        const leaf = 0x49632f + 0x050202 * ((k * 7 + j) % 4)
        this.s.leaves.quad(point(k + 1, -0.07, 0.612), point(k, -0.07, 0.612), t, v, leaf)
        this.s.leaves.quad(v, t, tip, tip, leaf)
      }
    }
    this.s.leaves.start({ base: this.base })
  }
  // Close even the small offsets and returns in the OSM footprint. Where
  // a canopy projects past the facade it has a separate raised soffit.
  shell(h: number, color = brick, roof = 0x757679, skip: number[] = [], finish: Batch = this.s.wall) {
    this.walls.forEach(({ f, width: w }, i) => {
      if (skip.includes(i)) return
      finish.panel(f, 0, (h - 0.85) / 2, 0, w, h + 0.85, color)
      this.core.panel(f, 0, -0.09, 0.022, w, 1.3, cement)
      this.core.box(f, 0, h + 0.02, 0, w + 0.08, 0.18, 0.27, concrete)
    })
    slab(this.core, this.points, h - 0.09, roof)
  }
  // A roof terrace bounded by a sequence of surveyed corners, including
  // the non-orthogonal faces of the labs and the stepped lecture theatre.
  tier(points: XY[], bottom: number, top: number, color: number, roof = 0x858585, finish: Batch = this.s.wall) {
    const walls = faces(points)
    for (const { f, width: w } of walls) {
      finish.panel(f, 0, (bottom + top) / 2, 0, w, top - bottom, color)
      this.core.box(f, 0, top, 0.01, w + 0.085, 0.19, 0.29, concrete)
    }
    slab(this.core, points, top - 0.06, roof)
    return walls
  }
  block(
    x: number,
    z: number,
    w: number,
    d: number,
    lo: number,
    hi: number,
    color = brick,
    roof = 0x858381,
    layer: Batch = this.s.wall
  ) {
    layer.box(this.frame, x, (hi + lo) / 2, z, w, hi - lo, d, color)
    this.core.box(this.frame, x, hi + 0.015, z, w + 0.21, 0.17, d + 0.21, concrete)
    this.core.panel(this.at(x, z, south), 0, hi - 0.24, d / 2 + 0.013, w, 0.155, shade)
    this.core.quad(
      this.frame(x - w / 2, hi + 0.103, z + d / 2),
      this.frame(x + w / 2, hi + 0.103, z + d / 2),
      this.frame(x + w / 2, hi + 0.103, z - d / 2),
      this.frame(x - w / 2, hi + 0.103, z - d / 2),
      roof
    )
  }
  plant(x: number, z: number, base: number, w: number, d: number, h: number) {
    hvac(this.s, this.frame, x, z, base, w, d, h)
  }
  pane(f: Bay, x: number, y: number, z: number, w: number, h: number, c = blue) {
    this.s.pane(f, x, y, z, w, h, c)
  }
  // Panelized glass with continuous intermediate mullions. Corner piers
  // and spandrels remain solid at every viewing distance.
  curtain(
    f: Bay,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    cols: number,
    rows: number,
    c = blue,
    frame = metal
  ) {
    const dx = w / cols,
      dy = h / rows
    this.core.panel(f, x, y, z - 0.018, w + 0.14, h + 0.14, frame)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        this.pane(f, x + (i - (cols - 1) / 2) * dx, y + (j - (rows - 1) / 2) * dy, z, dx, dy, c)
      }
    for (let i = 0; i <= cols; i++) this.detail.box(f, x - w / 2 + dx * i, y, z + 0.035, 0.076, h, 0.084, frame)
    for (let j = 0; j <= rows; j++) this.detail.panel(f, x, y - h / 2 + j * dy, z + 0.085, w, 0.088, frame)
  }
  sash(f: Bay, x: number, y: number, z: number, w: number, h: number, frame = metal, c = blue, cols = 2) {
    this.core.panel(f, x, y, z + 0.036, w + 0.18, h + 0.18, shade)
    this.pane(f, x, y, z + 0.058, w, h, c)
    for (let i = 0; i <= cols; i++) this.detail.panel(f, x + (i / cols - 0.5) * w, y, z + 0.085, 0.059, h + 0.05, frame)
    this.detail.panel(f, x, y + h * 0.16, z + 0.086, w, 0.073, frame)
    this.detail.box(f, x, y - h * 0.5 - 0.082, z + 0.092, w + 0.27, 0.144, 0.25, limestone)
  }
  windows(
    { f, width: w }: Front,
    ys: number[],
    n: number,
    paneWidth: number,
    paneHeight: number,
    frame = metal,
    c = blue,
    cols = 2
  ) {
    for (let i = 0; i < n; i++)
      for (const y of ys) this.sash(f, w * ((i + 0.5) / n - 0.5), y, 0, paneWidth, paneHeight, frame, c, cols)
  }
  lintel(f: Bay, label: string, x: number, y: number, z: number, w: number, h: number, tone = 0xebe1c6, serif = false) {
    this.s.signs.write(f, label, x, y, z, w, h, tone, serif ? 'Georgia,serif' : 'Arial,sans-serif')
  }
  door(f: Bay, x: number, y: number, z: number, n = 2, surround = metal, h = 2.35) {
    const w = n * 1.04
    this.core.box(f, x, y + h * 0.5, z + 0.055, w + 0.25, h + 0.24, 0.19, surround)
    for (let i = 0; i < n; i++) {
      const u = x + 1.04 * (i - (n - 1) * 0.5)
      this.pane(f, u, y + h * 0.5 + 0.08, z + 0.166, 0.921, h - 0.34, 0x243e4b)
      this.detail.panel(f, u, y + 0.98, z + 0.19, 1.0, 0.095, surround)
      const v = u + (i % 2 === 0 ? 0.341 : -0.341)
      this.detail.box(f, v, y + 1.07, z + 0.244, 0.034, 0.52, 0.047, concrete)
      for (const t of [0.817, 1.316]) this.detail.box(f, v, y + t, z + 0.198, 0.041, 0.045, 0.11, cement)
    }
    this.core.box(f, x, y - 0.02, z + 0.28, w + 0.46, 0.18, 0.55, concrete)
  }
  entry(f: Bay, x: number, label: string, y = 0, z = 0, n = 2) {
    const w = Math.max(4.3, n * 1.15 + 0.72)
    this.pave(f, x, z + 1.92, w + 1.24, 4.12)
    this.curtain(f, x, y + 1.66, z + 0.047, w, 3.26, Math.round(w / 1.05), 2, 0x273e48)
    this.door(f, x, y, z + 0.123, n)
    this.core.box(f, x, y + 3.19, z + 0.78, w + 0.65, 0.25, 1.8, concrete)
    this.detail.box(f, x, y + 3.12, z + 0.78, w + 0.69, 0.086, 1.88, shade)
    for (const d of [-1, 1]) this.s.lamps.box(f, x + d * 0.78, y + 3.055, z + 0.76, 0.36, 0.06, 0.36)
    if (label) {
      this.core.box(f, x, y + 2.714, z + 0.178, w, 0.57, 0.14, metal)
      this.lintel(f, label, x, y + 2.718, z + 0.268, Math.min(w - 0.27, label.length * 0.209), 0.28)
    }
  }
  stair(f: Bay, x: number, z: number, w: number, y: number, run = 0) {
    const steps = Math.max(2, Math.round(y / 0.155)),
      tread = 0.328
    for (let i = 0; i < steps; i++) {
      const d = run + tread * (steps - i)
      this.core.box(f, x, ((i + 1) * y) / (2 * steps) - 0.38, z + d / 2, w, ((i + 1) * y) / steps + 0.76, d, concrete)
      this.detail.panel(f, x, ((i + 1) * y) / steps - 0.067, z + d + 0.01, w, 0.042, cement)
    }
    for (const k of [-1, 1]) {
      const u = x + k * (w / 2 - 0.18)
      const p = run + tread * steps
      this.detail.box(f, u, y + 0.49, z + run, 0.062, 0.98, 0.062, metal)
      this.detail.box(f, u, 0.57, z + p, 0.062, 1.14, 0.062, metal)
      if (run > 0) this.detail.box(f, u, y + 0.95, z + run * 0.5, 0.067, 0.067, run + 0.06, metal)
      for (const side of [-1, 1]) {
        const a = u + side * 0.031
        this.detail.quad(
          f(a, y + 0.92, z + run - 0.03),
          f(a, 1.055, z + p + 0.03),
          f(a, 1.13, z + p + 0.03),
          f(a, y + 0.991, z + run - 0.03),
          metal
        )
      }
    }
  }
  // Straight cylindrical courses, copings and tapered piers.
  round(
    f: Bay,
    x: number,
    z: number,
    lo: number,
    hi: number,
    r: number,
    color: number,
    top = r,
    segments = 14,
    b: Batch = this.core
  ) {
    column(b, f, x, z, lo, hi, r, color, top, segments)
  }
}

// Composite arch, dark reveal and projecting voussoirs on both jambs.
export function arch(
  b: Site,
  f: Bay,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  trim: number,
  color = limestone,
  fill = blue,
  steps = 18
) {
  function point(t: number, offset: number, depth: number): Point {
    return f(x + (r + offset) * Math.sin(t), y + (rise + offset) * Math.cos(t), z + depth)
  }
  for (let i = 0; i < steps; i++) {
    const a = Math.PI * (i / steps - 0.5),
      c = a + Math.PI / steps
    b.core.quad(f(x, y, z + 0.01), point(c, 0, 0.01), point(a, 0, 0.01), f(x, y, z + 0.01), fill)
    b.core.quad(point(a, 0, 0.16), point(c, 0, 0.16), point(c, trim, 0.16), point(a, trim, 0.16), color)
    b.core.quad(point(a, 0, 0), point(c, 0, 0), point(c, 0, 0.16), point(a, 0, 0.16), shade)
    b.core.quad(point(a, trim, 0.16), point(c, trim, 0.16), point(c, trim, 0), point(a, trim, 0), color)
  }
}
