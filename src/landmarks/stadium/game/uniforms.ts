import * as T from 'three'
import { canvas } from '../canvas'
import { pi, count } from './routes.ts'

type Point = [x: number, y: number, z: number]
type Ring = [y: number, radiusX: number, radiusZ: number, centerZ?: number, centerX?: number]
const white = 0xfbfbf7, black = 0x20232c, silver = 0xc8cbd1
const scarlet = 0xc4192a, navy = 0x102743, maize = 0xffcb05
const skin = 1, shirt = 2, gloss = 3, visor = 4, hat = 5, buckeyes = 6, wings = 7
const colors = [0x8c5032, 0xeab58d, 0x683b2c, 0xc67d52, 0x9e603e, 0x5c3426, 0xe39f76]
const jerseys = [62, 76, 55, 79, 71, 82, 6, 13, 17, 15, 28, 94, 96, 47, 91, 45, 34, 33, 21, 18, 3, 12]
const badges = ['R', 'C', 'H', 'L', 'S', 'F', 'U', 'B']

// No names or individual likenesses. One tile per player, plus eight striped
// uniforms with the position of each official on the back.
function jerseySheet() {
  return canvas(2048, 1024, p => {
    p.fillStyle = 'white'
    p.fillRect(0, 0, 2048, 1024)
    p.textAlign = 'center'
    for (let i = 0; i < count; i++) {
      p.save()
      p.translate(i % 8 * 256, Math.floor(i / 8) * 256)
      const ref = i >= 22, home = i >= 11
      p.fillStyle = ref ? '#fafaf9' : home ? '#c4192a' : '#fbfbf7'
      p.fillRect(0, 0, 256, 256)
      if (ref) {
        p.fillStyle = '#1b1b22'
        for (let x = -5; x < 256; x += 38) p.fillRect(x, 0, 19, 256)
        p.fillRect(80, 80, 96, 105)
        p.font = 'bold 77px Arial, sans-serif'
        p.fillStyle = 'white'
        p.fillText(badges[i - 22], 128, 160)
      } else {
        p.fillStyle = home ? '#fffefc' : '#102743'
        p.font = '900 157px "Arial Black",Arial,sans-serif'
        p.fillText(String(jerseys[i]), 128, 190, 139)
        p.font = '900 14px "Arial Black",Arial,sans-serif'
        p.fillText('B1G', 76, 60)
        p.fillStyle = home ? '#b9bfc2' : '#ffcb05'
        p.beginPath()
        p.moveTo(169, 50)
        p.lineTo(195, 48)
        p.lineTo(173, 56)
        p.fill()
      }
      const shade = p.createLinearGradient(0, 0, 256, 0)
      shade.addColorStop(0, 'rgba(22,8,14,.21)')
      shade.addColorStop(.25, 'rgba(22,8,14,0)')
      shade.addColorStop(.75, 'rgba(22,8,14,0)')
      shade.addColorStop(1, 'rgba(22,8,14,.21)')
      p.fillStyle = shade
      p.fillRect(0, 0, 256, 256)
      p.restore()
    }
  })
}

// Build one articulated template for each uniform. The joint index is shared
// by every instance. Vary the jersey number and complexion in the GPU.
class Kit {
  part = 0
  sides = 12
  private xyz: number[] = []
  private uv: number[] = []
  private rgb: number[] = []
  private kind: number[] = []
  private indices: number[] = []
  private color = new T.Color()

  vertex(a: Point, tone: number, finish = 0, u = .5, v = .5) {
    const i = this.xyz.length / 3
    this.xyz.push(...a)
    this.color.setHex(tone)
    this.rgb.push(this.color.r, this.color.g, this.color.b)
    // Keep the hem tucked inside the waistband as the shoulders rotate.
    this.kind.push(finish === shirt && a[1] < .05 ? 2 : this.part, finish)
    this.uv.push(u, v)
    return i
  }

  // Each row may be offset to give the helmet, pads and shoes a real profile.
  section(rings: Ring[], tone: number, finish = 0,
    from = -pi, to = pi, steps = this.sides, square = 1) {
    const shape = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), square)
    for (const [row, [y, rx, rz, z = 0, x = 0]] of rings.entries()) {
      for (let j = 0; j <= steps; j++) {
        const a = from + j / steps * (to - from)
        const dx = shape(Math.sin(a))
        const u = .5 + .48 * dx * (from >= 0 ? -1 : 1)
        // Only the front of the jersey carries the conference patch.
        const v = Math.min(finish === shirt && from > 0 ? .73 : 1, .025 + .95 * Math.max(0, y / .63))
        const k = this.vertex([x + rx * dx, y, z + rz * shape(Math.cos(a))], tone, finish, u, v)
        if (row && j) this.indices.push(k - steps - 2, k - steps - 1, k, k - steps - 2, k, k - 1)
      }
    }
  }

  ellipsoid([x, y, z]: Point, a: number, b: number, c: number, tone: number, finish = 0, n = 8) {
    this.section([[-b, .001, .001], [-.53 * b, a * .86, c * .86], [0, a, c],
      [.53 * b, a * .86, c * .86], [b, .001, .001]]
      .map(([h, w, d]): Ring => [y + h, w, d, z, x]), tone, finish, -pi, pi, n)
  }

  pipe(path: Point[], radius: number, tone: number) {
    const z = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3()
    const n = 5
    for (const [i, center] of path.entries()) {
      z.subVectors(new T.Vector3(...path[Math.min(path.length - 1, i + 1)]),
        new T.Vector3(...path[Math.max(0, i - 1)])).normalize()
      if (!i) u.set(...(Math.abs(z.y) < .8 ? [0, 1, 0] : [1, 0, 0]) as Point)
      v.crossVectors(z, u).normalize()
      u.crossVectors(v, z)
      for (let j = 0; j < n; j++) {
        const a = pi * 2 * j / n
        const x = Math.sin(a) * radius, y = Math.cos(a) * radius
        const k = this.vertex([center[0] + u.x * x + v.x * y,
          center[1] + u.y * x + v.y * y, center[2] + u.z * x + v.z * y], tone, gloss)
        if (i) {
          const l = j ? k - 1 : k + n - 1
          this.indices.push(l - n, k, k - n, l - n, l, k)
        }
      }
    }
  }

  geometry() {
    const geo = new T.BufferGeometry()
    geo.setIndex(this.indices)
    geo.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    geo.setAttribute('surface', new T.Float32BufferAttribute(this.kind, 2))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geo.computeVertexNormals()
    return geo
  }
}

function helmet(m: Kit, home: boolean) {
  const shell = home ? 0xc7cbd4 : navy
  const top: Ring[] = [[.027, .15, .166], [.085, .143, .157, -.004],
    [.145, .115, .125, -.007], [.184, .064, .072, -.009], [.196, .001, .001, -.009]]
  // The cheek guards and crown meet along the same ring, with an opening
  // exactly eight segments wide for the visor.
  const gap = 4 * pi / 13
  m.section(top, shell, home ? buckeyes : wings, -pi, pi, 26)
  m.section([[-.124, .132, .135, -.005], [-.07, .148, .155], top[0]],
    shell, home ? buckeyes : wings, gap, 2 * pi - gap, 18)
  // Bow the tinted shield forward while keeping its edges seated in the shell.
  const shield = (fraction: number, bulge: number): Ring => {
    const offset = bulge / (1 - Math.cos(gap))
    return [-.07 + .097 * fraction, .148 + .002 * fraction,
      .155 + .011 * fraction + offset, bulge - offset]
  }
  m.section([shield(0, .018), shield(.55, .024), top[0]], 0x172135, visor, -gap, gap, 8)
  m.ellipsoid([0, -.118, .137], .068, .041, .044, white)
  const mask = home ? 0x41474d : 0x122445
  for (const s of [-1, 1]) {
    m.ellipsoid([s * .149, -.018, .002], .004, .022, .022, black)
    m.ellipsoid([s * .148, -.012, .066], .009, .015, .018, silver)
    m.pipe([[s * .136, -.027, .06], [s * .109, -.117, .132], [s * .055, -.122, .144]], .009, white)
    m.pipe([[s * .143, .008, .078], [s * .139, -.008, .141],
      [s * .118, -.061, .182], [s * .09, -.122, .194]], .0075, mask)
    m.pipe([[s * .044, -.043, .215], [s * .05, -.119, .204]], .006, mask)
    m.pipe([[s * .14, -.075, .046], [s * .119, -.086, .162],
      [s * .088, -.092, .2]], .0065, mask)
  }
  for (const y of [-.043, -.083, -.119]) {
    m.pipe(Array.from({ length: 9 }, (_, j) => {
      const a = (j - 4) * .258
      return [.145 * Math.sin(a), y, .136 + .079 * Math.cos(a) + y * .07]
    }), .006, mask)
  }
}

function head(m: Kit, home: boolean, ref: boolean, detail: boolean) {
  m.part = 1
  if (!detail && !ref) {
    m.section([[-.136, .089, .096], [-.055, .145, .15], [.065, .149, .165],
      [.157, .11, .114], [.192, .001, .001]], home ? silver : navy, gloss)
    if (!home) m.section([[.054, .152, .168], [.139, .131, .133]], maize, gloss, -1.5, 1.5)
    return
  }
  m.section([[-.139, .058, .065, .042], [-.097, .085, .1, .028],
    [.031, .107, .118, .014], [.11, .088, .104]], white, skin)
  if (!ref) {
    helmet(m, home)
    return
  }
  m.section([[.023, .117, .132], [.103, .107, .119],
    [.139, .071, .074], [.148, .002, .002]], black, hat)
  m.ellipsoid([0, .024, .116], .114, .013, .102, black, hat)
  if (detail) {
    for (const s of [-1, 1]) {
      m.ellipsoid([s * .045, -.011, .122], .036, .024, .009, 0x1d2432, visor)
      m.pipe([[s * .085, -.01, .102], [s * .107, -.006, -.019]], .005, black)
    }
    m.ellipsoid([0, -.043, .128], .018, .022, .025, white, skin)
    m.ellipsoid([0, -.084, .125], .035, .006, .004, 0x633934)
  }
}

function outfit(home: boolean, ref: boolean, detail: boolean) {
  const m = new Kit()
  const jersey = ref ? white : home ? scarlet : white
  const pants = ref ? black : home ? silver : white
  const trim = home ? white : navy
  m.sides = detail ? 12 : 6
  const w = ref ? .84 : 1
  const body: Ring[] = [
    [.012, .187 * w, .147], [.041, .193 * w, .154], [.11, .196 * w, .138], [.26, .213 * w, .15],
    [.465, .264 * w, .181], [.553, .26 * w, .17], [.611, .18 * w, .126],
    [.633, .108, .094],
  ]
  for (let side = 0; side < 2; side++) {
    const angle = side === 0 ? -pi / 2 : pi / 2
    m.section(body, 0xffffff, shirt, angle, angle + pi, m.sides / 2, .72)
  }
  m.section([[.61, .104, .083], [.78, .087, .076]], white, skin)
  if (detail) {
    m.section([[.607, .189 * w, .134], [.63, .12, .112], [.642, .103, .091]], ref ? black : trim)
    m.section([[.623, .141, .125], [.633, .125, .112]], ref ? black : home ? scarlet : maize)
  }
  m.part = 2
  m.section([[-.161, .143 * w, .085], [-.104, .193 * w, .151], [-.02, .196 * w, .158],
    [.056, .19 * w, .145], [.083, .12 * w, .1]], pants, 0, -pi, pi, m.sides, .75)
  if (detail) {
    m.section([[-.018, .201 * w, .163], [.037, .199 * w, .159], [.039, .18 * w, .143]], ref ? black : pants,
      0, -pi, pi, 12, .76)
    m.ellipsoid([0, .006, .157], .046, .028, .013, ref ? silver : pants)
    if (ref) m.ellipsoid([-.166, -.046, -.042], .039, .071, .055, 0xf2b828)
  }

  for (const sign of [-1, 1]) {
    m.part = sign < 0 ? 3 : 9
    const thigh: Ring[] = [[-1.12, .04, .047], [-1, .09, .102], [-.8, .094, .109],
      [-.46, .116 * w, .127], [-.16, .12 * w, .131], [.04, .09, .108]]
    m.section(thigh, pants)
    if (detail) {
      const outer = sign * pi / 2
      for (const [j, [a, b, c]] of (ref ? [[-.081, .081, white]] : home
        ? [[-.325, .325, black], [-.251, .251, white], [-.135, .135, scarlet]]
        : [[-.285, .285, navy], [-.212, .212, maize], [-.096, .096, navy]]).entries()) {
        const d = .004 + .002 * j
        m.section(thigh.slice(1, 6).map(([h, x, z]) => [h, x + d, z + d]), c, 0, outer + a, outer + b, 3)
      }
      if (!ref) {
        m.ellipsoid([0, -.923, .063], .078, .19, .055, pants)
      }
    }
    m.part++
    if (ref) {
      m.section([[-1.11, .081, .084], [-.76, .077, .09], [-.18, .084, .098], [.076, .089, .097]], black)
      if (detail) m.section([[-1.05, .084, .088], [.042, .093, .107]],
        white, 0, sign * pi / 2 - .099, sign * pi / 2 + .099, 2)
    } else {
      m.section([[-.383, .077, .091], [-.204, .087, .095, -.005], [.052, .082, .092]], white, skin)
      m.section([[-1.041, .059, .061], [-.746, .056, .067], [-.325, .084, .098, -.004]], white)
      if (detail) m.section([[-.43, .082, .095, -.003], [-.38, .084, .099, -.003]], home ? scarlet : navy)
    }
    m.part++
    m.section([[-.079, .075, .152, .05], [-.056, .077, .156, .05],
      [-.028, .075, .152, .05], [.021, .071, .11, .009], [.065, .059, .072, -.014]],
      ref ? black : home ? 0xf4f3f1 : 0x162238, 0, -pi, pi, m.sides, .72)
    if (detail) {
      m.section([[-.089, .061, .139, .049], [-.078, .077, .154, .05], [-.061, .077, .156, .05]],
        ref ? black : home ? scarlet : maize, 0, -pi, pi, 10, .71)
      for (const x of [-.047, .047]) for (const z of [-.046, .087, .157]) {
        m.section([[-.098, .009, .011, z, x], [-.082, .011, .014, z, x]], 0x2f2f32, 0, -pi, pi, 5)
      }
      m.pipe([[sign * .073, -.012, -.056], [sign * .074, -.024, .046],
        [sign * .071, -.001, .012]], .008, ref ? black : home ? scarlet : maize)
    }
    m.part++
    const arm = ref ? .72 : 1
    m.section([[-.99, .07 * arm, .068], [-.79, .078 * arm, .08], [-.54, .086 * arm, .087]], white, skin)
    m.section([[-.635, .101 * arm, .095 * arm], [-.306, .131 * arm, .131 * arm],
      [-.04, .135 * arm, .14 * arm], [.24, .111 * arm, .119 * arm],
      [.36, .065 * arm, .084 * arm], [.398, .015, .019]], jersey)
    if (detail && ref) {
      for (let j = 0; j < 8; j++) {
        const a = j * pi / 4
        m.section([[-.651, .076, .073], [-.307, .099, .099], [-.04, .103, .106],
          [.235, .084, .09], [.362, .053, .066]], black, 0, a, a + .35, 2)
      }
    }
    if (detail && !ref) {
      const bands = home ? [white, black, white] : [maize, navy, maize]
      bands.forEach((tone, j) => {
        const y = -.59 + .092 * j
        const r = .112 + .008 * j
        m.section([[y, r, r], [y + .092, r + .008, r + .008]], tone)
      })
    }

    m.part++
    m.section([[-1, .051 * arm, .048], [-.618, .063 * arm, .057], [-.282, .076 * arm, .075],
      [.028, .075 * arm, .071], [.143, .044 * arm, .048]], white, skin)
    if (detail) m.ellipsoid([0, 0, 0], .077 * arm, .227, .076, white, skin)
    if (detail && !ref) m.section([[-.969, .054, .058], [-.797, .061, .063]], white)
    m.part++
    const glove = ref ? skin : 0
    m.ellipsoid([0, -.047, 0], .049 * arm, .079, .057 * arm, white, glove)
    if (detail) {
      m.ellipsoid([-sign * .045, -.032, .026], .021, .048, .023, white, glove)
      for (let j = 0; j < 4; j++) {
        m.ellipsoid([0, -.117, (j - 1.5) * .023], .027, .037 - j * .002, .014, white, glove, 6)
      }
    }
  }
  head(m, home, ref, detail)
  return m.geometry()
}

export const jointCount = 15

/** Each team animates in a single indexed draw. The 30 rows of the pose
 * texture are independent, so the depth pass never caches static players. */
export function uniforms() {
  const data = new Float32Array(count * jointCount * 16)
  const matrices = new T.DataTexture(data, 4 * jointCount, count, T.RGBAFormat, T.FloatType)
  matrices.needsUpdate = true
  const material = new T.MeshPhongMaterial({
    map: jerseySheet(), vertexColors: true, side: T.DoubleSide,
    shininess: 28, specular: 0x8e94a3, emissive: 0xfffaf5, emissiveIntensity: .64
  })
  material.userData.night = true
  material.onBeforeCompile = shader => {
    shader.uniforms.poseMatrix = { value: matrices }
    shader.vertexShader = `
      attribute vec2 surface;
      attribute vec4 roster;
      varying float sheen;
      varying vec4 shell;
      uniform highp sampler2D poseMatrix;
    ` + shader.vertexShader
      .replace('#include <color_vertex>', `
        #include <color_vertex>
        int shape = int(surface.y);
        if(shape == ${skin}) vColor.rgb *= roster.rgb;
        if(shape == ${hat} && roster.a == 22.) vColor.rgb = vec3(.9);
        shell = vec4(position, float(shape));
        sheen = shape == ${visor} ? .92 : shape == ${gloss} || shape >= ${buckeyes} ? .34 : .014;
        vec2 tile = vec2(mod(roster.a,8.), 3.-floor(roster.a/8.));
        vMapUv = shape == ${shirt} ? (tile+uv) / vec2(8.,4.) : vec2(.94,.14);
      `)
      .replace('#include <beginnormal_vertex>', `
        ivec2 p = ivec2(int(surface.x)*4,int(roster.a));
        mat4 joint = mat4(texelFetch(poseMatrix,p,0),
          texelFetch(poseMatrix,p+ivec2(1,0),0),
          texelFetch(poseMatrix,p+ivec2(2,0),0),
          texelFetch(poseMatrix,p+ivec2(3,0),0));
        mat3 basis = mat3(joint);
        vec3 objectNormal = basis * (normal / vec3(dot(basis[0],basis[0]),
          dot(basis[1],basis[1]),dot(basis[2],basis[2])));
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed = (joint * vec4(position,1.)).xyz;')
    shader.fragmentShader = 'varying float sheen; varying vec4 shell;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        // The paint follows the curved surface. Separate narrow meshes flicker
        // at field scale and otherwise sink into the helmet at grazing angles.
        if (shell.w > 5.5) {
          float x = abs(shell.x), y = shell.y;
          float a = abs(atan(shell.x,shell.z+.004));
          float aa = max(.0003, .58*fwidth(x));
          vec3 paint = diffuseColor.rgb;
          if (shell.w < 6.5) {
            vec3 ink = mix(vec3(.54,.009,.023),vec3(.98),smoothstep(.017-aa,.017+aa,x));
            ink = mix(ink,vec3(.013),smoothstep(.027-aa,.027+aa,x));
            paint = mix(ink,paint,smoothstep(.036-aa,.036+aa,x));
            // Three staggered rows of small green buckeye leaf stickers.
            vec2 uv = vec2((a-1.64)/.235,(y+.014)/.032);
            uv.x += floor(uv.y)*.28;
            vec2 cell = floor(uv), d = fract(uv)-.5;
            if (cell.x>=0. && cell.y>=0. && cell.y<3. && cell.x+.46*cell.y<5.) {
              float shape = .23+.11*cos(7.*atan(d.y,d.x));
              float soft = min(.15, aa*43.);
              vec3 sticker = mix(vec3(.005,.047,.022),vec3(.95),smoothstep(shape-soft,shape+soft,length(d)));
              paint = mix(sticker,paint,smoothstep(.405-soft,.405+soft,length(d)));
            }
          } else {
            float outer = .036+.031*smoothstep(-.123,.163,y);
            float stripe = min(x,abs(x-outer));
            float wing = .079+.072*smoothstep(.06,.68,a)-.12*smoothstep(.68,2.42,a);
            float gap = min(stripe-.0105,max(max(.028-y,y-wing),a-2.46));
            float soft = max(aa,.53*fwidth(gap));
            paint = mix(vec3(1.,.597,.0015),paint,smoothstep(-soft,soft,gap));
          }
          diffuseColor.rgb = paint;
        }
      `)
      .replace('#include <specularmap_fragment>', 'float specularStrength = sheen;')
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance *= diffuseColor.rgb * (.87 + .21 * normal.y);
        float rim = pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        totalEmissiveRadiance += vec3(.32,.41,.58) * sheen * rim;
      `)
  }
  function team(from: number, size: number, detail: boolean) {
    const geo = outfit(from === 11, from >= 22, detail)
    const players = new T.InstancedMesh(geo, material, size)
    const roster: number[] = []
    for (let i = from; i < from + size; i++) {
      const tone = new T.Color(colors[(i * 3 + 2) % colors.length])
      roster.push(tone.r, tone.g, tone.b, i)
    }
    geo.setAttribute('roster', new T.InstancedBufferAttribute(new Float32Array(roster), 4))
    players.instanceMatrix.setUsage(T.DynamicDrawUsage)
    players.name = from === 0 ? 'Michigan offense' : from === 11 ? 'Ohio State defense' : 'Officials'
    players.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 16), 38)
    return players
  }
  const teams = [0, 11, 22].map(first => {
    const size = first < 22 ? 11 : 8
    return { first, near: team(first, size, true), far: team(first, size, false) }
  })
  return { teams, matrices, data }
}
