import { Group, LOD, MeshLambertMaterial } from 'three'
import type { Building, City } from '../../data'
import type { Lighting } from '../../sky'
import { elevation } from '../../elevation'
import { Site, metal, concrete, shade } from '../engineering/frame'
import type { Bay } from '../stadium/geometry'
import type { Studio, XY } from '../fisher/studio'

export const sandstone = 0xd4c0a2,
  ochre = 0xaf7154,
  ivory = 0xe5ddcd,
  iron = 0x343943
export const vision = 0x4e6a7a,
  dark = 0x232833

type Aperture = { left: number; right: number; top: number }
// Bespoke shops extend beyond the doorway recorded in venues.bin. Preserve
// the full panels and projecting signs from nightlife.ts. The ordinary shop
// graphics use the width on the venue itself and a 4.29 m fascia.
const special: Record<string, [number, number, number]> = {
  'Ohio State Team Shop': [7.391, 7.82, 5.34],
  "Raising Cane's": [6.89, 3.41, 5.011],
  'Leo’s on the Alley': [5.12, 6.14, 4.92],
  'Barnes & Noble': [3.25, 9.59, 10.98],
  Eupouria: [3.055, 8.31, 4.97],
  'Dog Haus Biergarten': [9.78, 4.29, 5.06],
  'Game Arena': [7.52, 8.33, 11.36],
  'The Torpedo Room': [5.696, 6.031, 11.94],
  'Jimmy John’s': [4, 4.74, 4.97],
  'Cazuelas Gateway': [3.51, 10.887, 5.12],
}

export class Block extends Site {
  private readonly tenants: Aperture[][]
  constructor(studio: Studio, city: City, b: Building, x: number, z: number, yaw: number) {
    super(studio, b, x, z, yaw)
    const shops = (city.venues ?? []).filter((v) => v.building === b.id && v.front)
    this.tenants = this.walls.map(({ f, width }) => {
      const spans: Aperture[] = []
      const [ox, , oz] = f(0, 0),
        [u, , v] = f(1, 0)
      const dx = u - ox,
        dz = v - oz
      for (const shop of shops) {
        const [x, z, nx, nz, w] = shop.front!
        const X = (x - ox) * dx + (z - oz) * dz
        if (
          nz * dx - nx * dz < 0.995 ||
          Math.abs(X) > width / 2 + 0.07 ||
          Math.abs((z - oz) * dx - (x - ox) * dz) > 0.075
        )
          continue
        const [l, r, h] = special[shop.name] ?? [w / 2, w / 2, 4.29]
        const left = Math.max(-width / 2, X - l - 0.05),
          right = Math.min(width / 2, X + r + 0.05)
        const top = h + elevation(x, z) - this.base + 0.07
        spans.push({ left, right, top })
        // The detailed tenant meshes cull before the masonry. A shallow glass
        // backing preserves a dark shop opening when seen from across campus.
        this.pane(f, (left + right) * 0.5, 1.8, 0.015, right - left - 0.08, 3.2, 0x314951)
      }
      return spans.sort((a, b) => a.left - b.left)
    })
  }
  // Draw only those intervals not occupied by a branded storefront. Upper
  // storeys can resume above a canopy, including the two-storey bookstore.
  spans(
    i: number,
    y: number,
    draw: (x: number, w: number) => void,
    from = -this.walls[i].width / 2,
    to = this.walls[i].width / 2
  ) {
    let a = from
    for (const { left, right, top } of this.tenants[i]) {
      if (top <= y || left >= to || right <= from) continue
      if (left > a + 0.15) draw((a + left) / 2, left - a)
      a = Math.max(a, right)
    }
    if (a < to - 0.15) draw((a + to) / 2, to - a)
  }
  retail(i: number, h = 4.86, frame = iron, piers = sandstone) {
    const { f } = this.walls[i]
    this.spans(i, 0, (x, w) => {
      if (w < 1) return
      const n = Math.max(1, Math.round(w / 6.08)),
        step = w / n
      this.s.marble.panel(f, x, (h - 0.75) / 2, 0.012, w, h + 0.75, piers)
      for (let j = 0; j < n; j++) {
        const u = x + (j - (n - 1) * 0.5) * step,
          bw = step - 0.36
        this.core.panel(f, u, h * 0.5, 0.033, bw + 0.09, h - 0.19, frame)
        if (bw < 0.7) continue
        const cols = Math.max(1, Math.round(bw / 1.31))
        this.curtain(f, u, (h - 0.68) * 0.5 + 0.2, 0.066, bw, h - 0.68, cols, 1, 0x354c57, frame)
        this.detail.panel(f, u, h - 0.49, 0.124, bw, 0.05, 0xd0baa2)
        this.detail.panel(f, u, h - 0.99, 0.126, bw, 0.138, metal)
        this.detail.panel(f, u, 0.5, 0.125, bw, 0.107, metal)
        this.detail.box(f, u, h - 0.177, 0.12, bw + 0.26, 0.232, 0.47, frame)
        if (bw > 3.7 && j % 3 === 1) this.door(f, u, 0, 0.147, 2, frame)
      }
    })
  }
  band(f: Bay, x: number, w: number, y: number, color = concrete, h = 0.21, d = 0.38) {
    this.core.box(f, x, y, 0.033, w, h, d, color)
    this.detail.panel(f, x, y - h * 0.5 - 0.083, 0.067, w, 0.159, shade)
  }
  // Group a whole curtain wall into a continuous set of reflections.
  facade(
    f: Bay,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    n: number,
    m: number,
    color = vision,
    frame = iron
  ) {
    const dx = w / n,
      dy = h / m
    this.core.panel(f, x, y, z - 0.022, w + 0.091, h + 0.08, frame)
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + dx * i
      for (let j = 0; j < m; j++) {
        const u = y - h / 2 + dy * j,
          seed = 1024 + i + 17 * j
        this.s.glass.quad(f(a, u, z), f(a + dx, u, z), f(a + dx, u + dy, z), f(a, u + dy, z), color, [
          seed + 0.002,
          0.002,
          seed + 0.998,
          0.998,
        ])
      }
    }
    for (let i = 0; i <= n; i++) this.detail.box(f, x - w / 2 + dx * i, y, z + 0.044, 0.071, h, 0.12, frame)
    for (let j = 0; j <= m; j++) this.detail.panel(f, x, y - h / 2 + dy * j, z + 0.116, w, 0.084, frame)
  }
  // Return a global plan ring without baking an orientation into the wall.
  ring(points: XY[]): XY[] {
    return points.map(([x, z]) => this.coord(x, z))
  }
  parapet(f: Bay, x: number, w: number, y: number, stone = ivory) {
    this.band(f, x, w, y, stone, 0.26, 0.57)
    this.core.panel(f, x, y - 0.31, 0.03, w, 0.16, 0x5c5045)
    this.detail.box(f, x, y - 0.52, 0.091, w, 0.137, 0.25, stone)
  }
}

// Night lighting shares the outdoor transition rather than switching all
// the signs on at a fixed hour. Vertex colours separate the blue parking
// strips from the warm catenary bulbs, using a single luminous batch.
export function complete(parent: Group, s: Studio, uniforms: Lighting) {
  // Let the broad glass faces read as a single reflected skyline. The
  // narrower residential windows retain their individual blinds and tints.
  const glass = s.glass.material,
    base = glass.onBeforeCompile
  glass.customProgramCacheKey = () => 'gateway-curtain'
  glass.onBeforeCompile = (shader, r) => {
    base.call(glass, shader, r)
    shader.uniforms.uGatewayDusk = uniforms.dusk
    shader.uniforms.uGatewayNoise = uniforms.grain
    shader.fragmentShader =
      'uniform float uGatewayDusk; uniform sampler2D uGatewayNoise;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    if(seed>1023.){
      float y=r.y+.022*(top-.5);
      float band=floor(atan(r.x,r.z)*6.7);
      float tree=softHash(18.*r.xz+9.*r.y);
      float edge=.18*hash2(vec2(band,7.))-.06;
      float skyline=smoothstep(edge-.022,edge+.027,y);
      vec3 reflection=mix(vec3(.037,.054,.061),vec3(.21,.4,.55),
        .71+.37*max(.0,y)+.08*(tree-.56));
      vec2 cloudUv=r.xz/(max(.0,r.y)+.085)*.078;
      float cloud=.51*texture2D(uGatewayNoise,cloudUv).r
         +.32*texture2D(uGatewayNoise,cloudUv*1.81).r
         +.17*texture2D(uGatewayNoise,cloudUv*4.3).r;
      reflection=mix(reflection,vec3(.53,.64,.69),.38*smoothstep(.423,.889,cloud));
      reflection=mix(reflection,vec3(.55,.22,.19),uGatewayDusk*.75);
      vec3 image=mix(vec3(.057,.067,.068)*(.5+.81*tree),reflection,skyline);
      float light=step(.91,uv.y)*step(.31,uv.x)*step(uv.x,.71)*glow;
      vec3 front=(.23*tint+.87*image)*(.89+.17*top)*(1.-night*.84);
      front+=vec3(1.,.77,.48)*light*(.176+night*.49);
      front+=totalEmissiveRadiance*(.039+.13*top+.29*glow)*(.57+.43*uv.y);
      float recess=smoothstep(.08,.24,uv.y)*(1.-smoothstep(.79,.99,uv.y));
      float office=step(.68,top)*step(.37,uv.y)*step(uv.y,.65);
      front*=1.-(.13*recess+.21*office)*(.25+.75*night);
      outgoingLight=frame*front*mix(.71,1.,rim)+(.008+.012*skyline)*(1.-frame);
    }
    #include <opaque_fragment>
  `
      )
  }
  // Amber spill beneath the light strings and on the brick walk, using
  // the shared lighting transition instead of per-bulb dynamic lights.
  const walk = s.paving.material,
    pavement = walk.onBeforeCompile
  walk.customProgramCacheKey = () => 'gateway-paving'
  walk.onBeforeCompile = (shader, r) => {
    pavement.call(walk, shader, r)
    shader.uniforms.uAfter = uniforms.darkness
    shader.fragmentShader =
      'uniform float uAfter;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    if(q.z>-1200.){
      vec2 lane=mat2(.99843,-.05597,.05597,.99843)*(q.xz-vec2(491.17,-976.77));
      vec2 bricks=lane*vec2(4.45,8.87);
      bricks.x+=.5*mod(floor(bricks.y),2.);
      float lod=1.-smoothstep(.56,1.28,length(fwidth(bricks)));
      vec2 seam=smoothstep(vec2(.431,.419),vec2(.5),abs(fract(bricks)-.5));
      float tint=hash2(floor(bricks));
      outgoingLight*=1.+lod*(.31*(tint-.5)-.24*max(seam.x,seam.y));
      float wire=cos((lane.x+23.5)*1.694);
      float strand=(.45+.13*wire)*exp(-.042*pow(abs(lane.y+31.45),2.));
      float window=exp(-.24*pow(abs(abs(lane.y+31.45)-4.21),2.));
      float spill=(strand+.31*window)*smoothstep(-36.,-21.,lane.x)*(1.-smoothstep(31.,40.,lane.x));
      outgoingLight+=vec3(.155,.074,.023)*uAfter*spill*(.78+.36*tint);
    }
    #include <opaque_fragment>
   `
      )
  }
  for (const [label, layer] of Object.entries({
    brick: s.wall,
    stone: s.marble,
    metal: s.roof,
    structure: s.core,
    glazing: s.glass,
  }))
    layer.addTo(parent, 'Gateway · ' + label)
  const secondary = new Group()
  for (const [layer, gain] of [
    [s.lamps, 2.86],
    [s.signs.layer, 0.94],
  ] as const) {
    const m = layer.material as MeshLambertMaterial
    m.emissiveIntensity = 0
    m.color.set(0xffffff)
    m.customProgramCacheKey = () => 'gateway-light-' + gain
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uNight = uniforms.darkness
      shader.fragmentShader =
        'uniform float uNight;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `outgoingLight+=diffuseColor.rgb*uNight*${gain.toFixed(2)};
    #include <opaque_fragment>`
        )
    }
  }
  s.lamps.addTo(secondary, 'Gateway · catenary lights')
  s.paving.addTo(secondary, 'Gateway · brick walks')
  s.fine.addTo(secondary, 'Gateway · mechanical equipment')
  s.leaves.addTo(secondary, 'Gateway · planters')
  s.signs.layer.addTo(secondary, 'Gateway · letters')
  const lod = new LOD()
  lod.position.set(453, 0, -1305)
  secondary.position.set(-453, 0, 1305)
  lod.addLevel(secondary, 0)
  lod.addLevel(new Group(), 660, 0.045)
  parent.add(lod)
}
