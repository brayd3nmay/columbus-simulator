// Public dining area in the southwest corner, loosely based on the gallery at
// https://breakfastwithnick.com/2011/09/20/sloopys-diner-ohio-union-columbus-oh/
import { Mesh, MeshLambertMaterial, PlaneGeometry, TorusGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Hall } from './geometry'
import { dinerDoor, type Blocker } from './levels'
import { bloom, paint, sign } from './surfaces'

const chrome = 0x9c9c9c,
  vinyl = 0xa5091b,
  cream = 0xeee3ce,
  walnut = 0x592919
const pi = Math.PI

function materials() {
  const mat = new MeshLambertMaterial()
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 p = cameraPosition - (vec4(vViewPosition,0.) * viewMatrix).xyz;
      vec3 n = (vec4(normal,0.) * viewMatrix).xyz;
      vec3 ray = normalize(p-cameraPosition);
      vec3 r = reflect(ray,n);
      vec3 windowLight=vec3(.69,.84,1.) * smoothstep(22.,30.,-p.x);
      float strip = abs(p.z+25.18);
      float cove = .5/(.24+pow(abs(p.y-3.89),2.)+strip*strip);
      float booth = abs(mod(p.x+17.45,2.5)-1.25);
      float lamp = .39/(.25+pow(abs(p.y-2.31),2.)+pow(abs(p.z+21.82),2.)+booth*booth);
      float seat = abs(p.z+21.82);
      float body = abs(p.z+25.34);
      float stool=abs(mod(p.x+14.535,1.07)-.535);
      float ceiling = .27/(.18+pow(abs(p.y-3.45),2.)+pow(abs(p.z+25.75),2.)+pow(abs(mod(p.x+14.765,1.67)-.835),2.));
      vec3 light = vec3(.99,.83,.71) * (.77+lamp+cove+ceiling)+windowLight*.74;
      float contact = .47 + .53*smoothstep(0.,.37,p.y);
      if(seat<.94 && p.y>.55 && p.y<1.32 && booth>.76 && p.x< -14.87){
        // Tapered cream insert and piping across the red vinyl seatbacks.
        float trim = abs(seat-.3-.16*(p.y-.55));
        if(seat<.30+.16*(p.y-.55) || trim<.018){
          outgoingLight=vec3(.75,.731,.675)*(.77+.23*max(n.y,0.));
        }
      }
      if (p.y<.898 && seat<.96 && booth<.54) {
        float d = length(vec2(booth-.27,p.z+21.92));
        contact*=.56+.44*smoothstep(.114,.24,d);
        contact*=1.-.52*(1.-smoothstep(.07,.24,length(vec2(booth,p.z+21.27))));
      }
      if (p.y<1.3 && p.z< -25.68 && p.y>1.09) {
        float d = length(vec2(mod(p.x+14.765,1.67)-.835,p.z+26.08));
        contact*=.47+.53*smoothstep(.04,.22,d);
      }
      outgoingLight *= light * contact;
      // Approximate the diner windows and ceiling strips in the polished surfaces.
      float glint = 1.-smoothstep(.055,.12,abs(r.y-.28));
      float door = smoothstep(.53,.94,-r.x)*(1.-smoothstep(.15,.63,abs(r.y)));
      float front = pow(max(0.,dot(n,-ray)),3.);
      float rim=1.-smoothstep(.03,.18,abs(r.y+.24));
      float gloss = .27*glint + .48*door + .21*rim;
      float highlight = .42/(.6+18.*pow(abs(r.y-.15),2.)+24.*pow(abs(r.x-.49),2.));
      if (abs(diffuseColor.r-diffuseColor.g)<.001 && abs(diffuseColor.g-diffuseColor.b)<.001) {
        vec3 environment = mix(vec3(.36,.27,.24),vec3(.83,.89,.91),smoothstep(-.04,.37,r.y));
        outgoingLight = contact*(.24*outgoingLight+environment*(.23+.34*front+1.9*gloss+highlight));
        if (abs(p.z+25.89)<.025 && p.y<1.09) {
          float ripple=sin(p.x*41.+2.*cos(p.y*15.));
          float ledge=1.-.48*smoothstep(.77,1.,p.y);
          outgoingLight *= ledge*(.87+.09*ripple)*(.60+.4*smoothstep(0.,.41,stool));
        }
        if(body<.25 && p.y>.621 && p.y<.727) outgoingLight *= .8+.54*cos(p.y*220.);
      } else if (diffuseColor.r>diffuseColor.g*4.) {
        outgoingLight += vec3(.72,.61,.47)*(.24*gloss+.02*front+.46*highlight);
        if (p.y<.55 && seat<1.) outgoingLight*=.53+.47*smoothstep(.46,.96,booth);
      }
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      outgoingLight*=(1.+.074*grain);
      outgoingLight += vec3(.08,.061,.027)*(lamp+cove+ceiling);
      #include <opaque_fragment>
    `
    )
  }
  return mat
}

// The red ribbon runs through fine, pale mosaics into a checkerboard vestibule.
function tileFloor() {
  return paint(1536, 768, (c) => {
    c.scale(1536 / 18, 768 / 9)
    c.translate(30, 28)
    c.fillStyle = '#ede7cf'
    c.fillRect(-30, -28, 18, 9)
    for (let i = 0; i < 60; i++) {
      for (let j = 0; j < 30; j++) {
        const dark = (i + j) % 2 === 0
        c.fillStyle = dark ? '#564f4c' : '#f4ecd7'
        if (i >= 50) c.fillRect(i * 0.3 - 30, j * 0.3 - 28, 0.304, 0.304)
        else if (dark) {
          for (const [u, v] of [
            [0, 0.1],
            [0.1, 0],
            [0.2, 0.1],
            [0.1, 0.2],
          ]) {
            c.fillStyle = '#a39a89'
            c.fillRect(i * 0.3 - 30 + u, j * 0.3 - 28 + v, 0.1, 0.1)
          }
        }
      }
    }
    c.lineWidth = 0.29
    c.strokeStyle = '#ae2432'
    c.beginPath()
    for (let i = 0; i <= 180; i++) c.lineTo(-30 + i * 0.1, -24 + 0.36 * Math.sin(i * 0.08))
    c.stroke()
    c.fillStyle = '#392b2442'
    for (let i = 0; i < 180; i++) c.fillRect(-30 + i * 0.1, -28, 0.009, 9)
    for (let i = 0; i < 90; i++) c.fillRect(-30, -28 + i * 0.1, 18, 0.009)
    for (let i = 0; i < 9; i++) {
      const x = -13 - i * 2
      bloom(c, x, -21.9, 3.1, 2.1, '#230d09d0')
      bloom(c, x, -26.34, 3.1, 1.62, '#230d09d4')
      bloom(c, x, -24, 1.95, 0.94, '#fff7dd90')
    }
    bloom(c, -30, -23.8, 6, 6, '#fffcf6df')
  })
}

function dinerSign() {
  return paint(768, 192, (c) => {
    c.fillStyle = '#261d24'
    c.fillRect(0, 0, 768, 192)
    c.lineWidth = 3
    c.strokeStyle = '#ffc490'
    c.strokeRect(6, 6, 756, 180)
    c.fillStyle = '#b01631'
    c.beginPath()
    c.ellipse(241, 95, 202, 71, -0.08, 0, 2 * pi)
    c.fill()
    for (let i = 0; i < 3; i++) c.fillRect(463, 146 + i * 6, 252, 3)
    c.fillStyle = '#fff6e0'
    c.shadowBlur = 9
    c.shadowColor = '#fa6f41'
    c.font = 'bold 78px Arial'
    c.fillText('DINER', 458, 124, 273)
    c.rotate(-0.065)
    c.font = 'italic bold 109px Georgia'
    c.fillText('Sloopy’s', 42, 144, 377)
  })
}

function booths(h: Hall, block: Blocker) {
  const cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.12)
  const footrest = new TorusGeometry(0.187, 0.013, 5, 18)
  for (let i = 0; i < 6; i++) {
    const x = -16.2 - i * 2.5,
      z = -21.82
    block(x, 0, z, 2.43, 2.06)
    h.cyl(x, 0.37, z, 0.078, 0.73, chrome)
    h.add(cushion, h.matte, chrome, x, 0.753, z, 1.05, 0.081, 1.74)
    h.add(cushion, h.matte, cream, x, 0.798, z, 1.04, 0.018, 1.735)
    for (const side of [-1, 1]) {
      const u = x + side * 0.86
      h.box(u, 0.19, z, 0.51, 0.37, 1.8, chrome)
      h.add(cushion, h.matte, vinyl, u, 0.45, z, 0.61, 0.19, 1.82)
      h.add(cushion, h.matte, vinyl, u + side * 0.187, 0.83, z, 0.227, 0.84, 1.82).rotation.z = -side * 0.14
      h.cyl(x + 0.27 * side, 0.826, z - 0.1, 0.17, 0.036, cream)
      h.cyl(x + 0.27 * side, 0.848, z - 0.1, 0.143, 0.011, vinyl)
      h.cyl(x + 0.27 * side, 0.855, z - 0.1, 0.136, 0.01, cream)
    }
    if (i % 2 === 0) {
      for (let j = 0; j < 3; j++) {
        h.cyl(x - 0.27, 0.885 + j * 0.037, z - 0.1, 0.123, 0.032, 0xd79a4d)
        h.cyl(x - 0.27, 0.906 + j * 0.037, z - 0.1, 0.117, 0.009, 0x914921)
      }
      h.box(x - 0.28, 1, z - 0.1, 0.044, 0.023, 0.041, 0xffe296).rotation.y = 0.45
    }
    h.box(x, 0.919, z + 0.55, 0.204, 0.219, 0.11, chrome)
    h.box(x, 0.939, z + 0.493, 0.173, 0.105, 0.01, cream)
    for (const s of [-1, 1]) {
      h.cyl(x + 0.16 * s, 0.9, z + 0.55, 0.041, 0.186, s < 0 ? vinyl : 0xeaa338)
      h.cyl(x + 0.16 * s, 1.019, z + 0.55, 0.023, 0.059, cream)
    }
    // Tiered milk-glass pendants over the tables.
    h.cyl(x, 3.23, z, 0.017, 1.53, chrome)
    h.cyl(x, 2.58, z, 0.108, 0.16, chrome)
    for (const [dy, r] of [
      [0, 0.129],
      [0.087, 0.196],
      [0.16, 0.28],
      [0.242, 0.28],
      [0.321, 0.197],
    ]) {
      h.cyl(x, 2.21 + dy, z, r, 0.083, 0xfff6d6, true)
      h.cyl(x, 2.252 + dy, z, r + 0.004, 0.013, chrome)
    }
    h.glow(x, 2.42, z - 0.27, 1.57, 1.39, pi)
    for (const s of [-1, 1]) h.glow(x + 0.28 * s, 2.4, z, 1.64, 1.44, (s * pi) / 2)
  }
  for (let i = 0; i < 13; i++) {
    const x = -14 - i * 1.07,
      z = -25.34
    block(x, 0, z, 0.48, 0.52)
    h.cyl(x, 0.05, z, 0.213, 0.07, chrome)
    h.cyl(x, 0.367, z, 0.049, 0.7, chrome)
    h.add(footrest, h.matte, chrome, x, 0.286, z, 1, 1, 1).rotation.x = pi / 2
    h.box(x, 0.286, z, 0.375, 0.017, 0.026, chrome)
    h.cyl(x, 0.684, z, 0.235, 0.089, chrome)
    h.cyl(x, 0.745, z, 0.232, 0.069, vinyl)
    h.cyl(x, 0.782, z, 0.219, 0.021, vinyl)
    h.shadow(x, 0, z, 0.95, 0.95)
  }
}

function counter(h: Hall, block: Blocker) {
  const x = -20.59
  const handle = new TorusGeometry(0.037, 0.009, 6, 12)
  h.box(x, 0.53, -26.64, 14.46, 1.05, 1.5, chrome)
  h.box(x, 1.06, -26.64, 14.59, 0.089, 1.68, vinyl)
  h.box(x, 1, -25.84, 14.52, 0.041, 0.044, chrome)
  h.box(x, 3.74, -26.64, 15.1, 0.43, 2.93, cream)
  h.box(x, 3.54, -25.17, 15.14, 0.069, 0.058, chrome)
  h.box(x, 3.64, -25.17, 15.14, 0.038, 0.061, vinyl)
  h.box(x, 3.75, -25.17, 15.14, 0.034, 0.062, 0xffe9b4, true)
  for (let i = 0; i < 9; i++) {
    const u = -13.93 - i * 1.67
    h.cyl(u, 3.51, -25.8, 0.106, 0.033, 0xfff4db, true)
    h.box(u, 0.555, -25.875, 0.065, 1.02, 0.052, vinyl)
    h.box(u, 1.242, -26.08, 0.13, 0.276, 0.12, chrome)
    h.box(u, 1.29, -26.011, 0.08, 0.128, 0.013, cream)
    h.cyl(u + 0.37, 1.195, -26.12, 0.063, 0.177, cream)
    h.cyl(u + 0.37, 1.287, -26.12, 0.056, 0.008, 0x523024)
    h.add(handle, h.matte, cream, u + 0.437, 1.191, -26.12, 1, 1, 1)
  }
  h.box(x, 1.41, -27.73, 14.55, 2.82, 0.53, walnut)
  const menus = [
    ['Drinks', 'House coffee', 'Strawberry shake', 'Chocolate malt'],
    ['Lunch', 'Grilled cheese', 'Fries & onion rings', 'Patty melt'],
    ['Breakfast', 'Buttermilk pancakes', 'Blueberry waffles', 'French toast'],
  ]
  for (const [i, u] of [-15.63, -20.59, -25.55].entries()) {
    const [title, ...items] = menus[i]
    const menu = paint(512, 320, (c) => {
      c.fillStyle = '#2e2528'
      c.fillRect(0, 0, 512, 320)
      c.textAlign = 'center'
      c.fillStyle = '#fce7b7'
      c.font = 'bold italic 53px Georgia'
      c.fillText(title, 256, 67)
      c.fillRect(86, 84, 340, 2)
      c.font = 'bold 32px Arial'
      c.fillStyle = '#fff'
      for (const [i, line] of items.entries()) {
        c.fillText(line, 256, 141 + i * 62)
      }
    })
    h.box(u, 2.27, -27.31, 2.84, 1.8, 0.23, chrome)
    h.box(u, 3.17, -27.102, 2.7, 0.035, 0.036, 0xffefd1, true)
    h.panel(menu, u, 2.27, -27.178, 2.67, 1.67)
  }
  block(-20.58, 0, -26.91, 14.77, 2.19)
}

function records(h: Hall) {
  // Sunburst sleeves and grooved vinyl records above the booth wall.
  const sleeves = ['#912438', '#204b57', '#ab5a27'].map((color) =>
    paint(224, 224, (c) => {
      c.scale(224 / 256, 224 / 256)
      c.translate(128, 128)
      c.fillStyle = '#f7cd9b'
      c.fillRect(-128, -128, 256, 256)
      for (let i = 0; i < 18; i++) {
        c.rotate(pi / 9)
        c.fillStyle = color
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(-18, -194)
        c.lineTo(18, -194)
        c.fill()
      }
      for (let j = 0; j < 40; j++) {
        c.beginPath()
        c.fillStyle = j < 39 ? (j % 2 ? '#352d33' : '#1c2028') : '#f7ddba'
        c.arc(0, 0, 101 - j * 2, 0, pi * 2)
        c.fill()
      }
      c.fillStyle = '#ad2438'
      c.beginPath()
      c.arc(0, 0, 8, 0, pi * 2)
      c.fill()
    })
  )
  for (let i = 0; i < 6; i++) {
    const x = -16.2 - i * 2.5
    h.box(x, 2.12, -19.225, 1.22, 1.22, 0.134, chrome)
    h.panel(sleeves[i % 3], x, 2.12, -19.302, 1.1, 1.1, pi)
    h.box(x + 1.25, 2.017, -19.157, 0.056, 4, 0.054, 0x482322)
    h.box(x + 1.25, 2.013, -19.201, 0.036, 1.972, 0.047, chrome)
    h.box(x, 2.81, -19.392, 0.92, 0.075, 0.076, chrome)
    h.box(x, 2.765, -19.39, 0.8, 0.016, 0.046, 0xffeed7, true)
  }
}

// Keep the entry recess in the hall batch so the diner can be culled around the corner.
export function dinerEntrance(h: Hall) {
  h.box(-11.59, 3.58, dinerDoor, 0.23, 1.03, 4.07, 0x351f23)
  h.panel(dinerSign(), -11.454, 3.58, dinerDoor, 3.86, 0.965, Math.PI / 2)
  h.box(-12.72, -0.025, dinerDoor, 1.1, 0.068, 3.43, chrome)
  for (const s of [-1, 1]) {
    h.box(-12.72, 1.52, dinerDoor + 1.61 * s, 1.04, 3.03, 0.13, walnut)
    h.box(-12.72, 1.21, dinerDoor + 1.52 * s, 0.77, 0.069, 0.07, chrome)
  }
  h.box(-12.72, 3.58, dinerDoor, 1.04, 1.16, 3.47, walnut)
  h.panel(sign('Great Hall', '#312328'), -13.26, 3.39, dinerDoor, 3.15, 0.394, -pi / 2)
}

export function diner(h: Hall, block: Blocker, pane: Mesh) {
  h.matte = materials()
  h.panel(tileFloor(), -21, 0.004, -23.5, 18, 9).rotation.x = -pi / 2
  h.box(-21, 4.13, -23.5, 18, 0.26, 9, 0xf2e1c7)
  for (const s of [-1, 1]) {
    const z = -23.5 + s * 4.49
    h.box(-21, 2, z, 18, 4.1, 0.24, walnut)
    for (const y of [0.14, 1.29, 2.92, 3.59]) h.box(-21, y, z - s * 0.14, 18, 0.048, 0.09, chrome)
    const outer = s < 0 ? -28 : -19
    const edge = dinerDoor + 1.67 * s
    h.box(-12.28, 2.02, (outer + edge) / 2, 0.17, 4.16, Math.abs(outer - edge), walnut)
  }
  h.box(-30.08, 2, -23.5, 0.16, 4.12, 9.11, walnut)
  for (let i = 0; i <= 6; i++) h.box(-29.91, 2, -27.82 + i * 1.44, 0.104, 4, 0.083, 0x49342c)
  for (const y of [0.28, 2.77, 3.85]) h.box(-29.91, y, -23.5, 0.106, 0.085, 8.61, 0x49342c)
  h.box(-21, 3.91, -21.82, 15.76, 0.25, 1.84, walnut)
  h.box(-21, 3.84, -22.76, 15.76, 0.07, 0.071, chrome)
  h.box(-21, 3.93, -22.76, 15.76, 0.05, 0.074, 0xffebbb, true)
  records(h)
  booths(h, block)
  counter(h, block)
  const room = h.finish()
  const view = new Mesh(new PlaneGeometry(8.61, 3.55), pane.material)
  view.position.set(-29.983, 2.06, -23.5)
  view.rotation.y = pi / 2
  room.add(view)
  return room
}
