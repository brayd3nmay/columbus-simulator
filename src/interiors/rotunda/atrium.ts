import * as T from 'three'
import { Architecture, PI, brass, bronze, cream, limestone, black, wood } from './architecture'
import { inscription, planter } from './details'
import { stairDrop } from './vestibules'

const white = 0xeee9de,
  slate = 0x4b6063,
  glazed = 0xffffff
const northSouth = 17.9

function lightCourt(b: Architecture) {
  // The top light projects the rhythm of the glazing bars across the stone.
  // The soft column and wall shadows are stationary, so compute them directly.
  const floor = new T.Mesh(
    new T.PlaneGeometry(29, 36.5),
    new T.ShaderMaterial({
      vertexShader: `
      varying vec2 p;
      void main() {
        p=(modelMatrix*vec4(position,1.)).xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      float line(float x, float r) { return smoothstep(0.,r,abs(x)); }
      void main() {
        vec2 tile=p/1.15;
        vec2 edge=abs(fract(tile)-.5);
        float x=p.x, z=p.y;
        float noise=fract(52.982*fract(dot(floor(tile),vec2(.06711,.00584))));
        vec3 tint=mix(vec3(.695,.58,.48),vec3(.577,.46,.387),noise);
        if (abs(abs(z)-11.48)<.2 || abs(x-28.74)<.20 || abs(x-41.4)<.20) tint=vec3(.29,.226,.20);
        tint*=1.-smoothstep(.493,.5,max(edge.x,edge.y))*.26;
        float wall=clamp(min(17.9-abs(z),min(abs(23.-x),45.-x)),0.,1.);
        float pillar=length(vec2(x-26.85,mod(z,4.5)-2.25));
        float occ=smoothstep(.5,2.4,pillar);
        float path=smoothstep(20.,24.,x);
        float sun=smoothstep(27.,30.,x)*(1.-smoothstep(10.,14.,abs(z-3.8)));
        sun *= .4+.6*line(mod(z-x*.23,2.25)-1.125,.34)*line(mod(x+z*.05,2.)-1.,.34);
        vec3 light=mix(vec3(.54,.45,.415),vec3(.78,.83,.9),path);
        light+=vec3(.61,.49,.31)*sun;
        vec3 lit=tint*light*(.57+.43*wall)*(.55+.45*occ);
        gl_FragColor=vec4(lit,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  floor.rotation.x = -PI / 2
  floor.position.set(31.73, -stairDrop, 0)
  b.scene.add(floor)
  b.box(34, 17.0, 0, 22.5, 0.17, 36.1, glazed)
  for (let j = -8; j <= 8; j++) {
    b.box(34, 16.45, j * 2.25, 22.51, 0.42, 0.16, 0xa6aa9d)
    b.box(34, 16.18, j * 2.25, 22.51, 0.105, 0.25, white)
  }
  for (let i = 0; i <= 11; i++) {
    b.box(23 + i * 2, 16.72, 0, 0.112, 0.31, 36.3, 0xaeaea2)
    b.box(23 + i * 2, 16.38, 0, 0.15, 0.1, 36.3, white)
  }
}

function colonnade(b: Architecture) {
  // Limestone columns along the old east face of the Statehouse.
  const shaft = new T.LatheGeometry(
    [
      [0.85, -1.98],
      [0.85, -1.8],
      [0.75, -1.72],
      [0.685, -1.66],
      [0.63, 12.15],
      [0.67, 12.21],
      [0.65, 12.32],
      [0.74, 12.36],
      [0.89, 12.59],
      [0.89, 12.68],
    ].map(([r, y]) => new T.Vector2(r, y)),
    32,
  )
  for (let i = 0; i < 8; i++) {
    const z = (i - 3.5) * 4.5
    b.add(shaft, white, 26.85, 0, z)
    b.box(26.85, 12.8, z, 1.96, 0.24, 1.95, white)
    b.box(26.85, -1.855, z, 1.82, 0.255, 1.82, limestone)
  }
  b.box(26.85, 13.64, 0, 1.86, 1.48, 36, white)
  b.box(26.85, 14.6, 0, 2.25, 0.45, 36, limestone)
  b.box(26.85, 15, 0, 2.35, 0.37, 36, white)
  b.box(26.85, 15.83, 0, 1.87, 1.35, 36, 0xc7c7b8)
  for (let j = -35; j <= 35; j++) {
    b.box(27.83, 14.23, j * 0.5, 0.32, 0.29, 0.31, 0xf2dfcb)
  }
}

function windowBay(b: Architecture, x: number, y: number, z: number) {
  b.box(x, y, z, 1.94, 3.58, 0.25, limestone)
  b.box(x, y, z + 0.16, 1.78, 3.38, 0.14, wood)
  b.box(x, y, z + 0.24, 1.59, 3.18, 0.07, 0x54636a)
  b.box(x, y - 1.84, z + 0.1, 2.2, 0.19, 0.47, white)
  for (let i = -1; i <= 1; i++) {
    b.box(x, y + i * 0.8, z + 0.285, 1.65, 0.047, 0.05, black)
  }
  b.box(x, y, z + 0.282, 0.042, 3.21, 0.06, bronze)
  for (const s of [-1, 1]) {
    for (let j = -1; j <= 1; j++) b.box(x, y + j * 0.8, z + 0.32, 2.225, 0.033, 0.034, cream, (s * PI) / 4)
  }
}

function senateEntrance(b: Architecture) {
  const z = -44.67
  b.box(0, 2.25, z, 5.16, 8.4, 0.76, 0xafaa9f)
  b.box(0, 1.17, z + 0.4, 3.91, 6.36, 0.3, wood)
  b.box(0, 1.17, z + 0.59, 3.36, 6.36, 0.11, black)
  for (const s of [-1, 1]) {
    b.box(s * 0.823, -0.13, z + 0.67, 1.56, 3.64, 0.14, 0x512e24)
    b.box(s * 0.823, 0.2, z + 0.75, 1.26, 2.33, 0.05, 0x4a5757)
    b.box(s * 0.17, -0.63, z + 0.82, 0.066, 0.58, 0.13, brass)
    b.box(s * 2.42, 1.64, z + 0.62, 0.61, 7.23, 0.74, white)
    b.box(s * 2.42, 5.16, z + 0.68, 0.89, 0.39, 0.93, cream)
    b.box(s * 2.42, -1.48, z + 0.68, 0.87, 1, 0.91, limestone)
    b.box(s * 1.69, 6.88, z + 0.71, 3.83, 0.35, 1.15, white, -s * 0.41)
    b.box(s * 1.6, 6.52, z + 0.69, 3.63, 0.154, 0.97, limestone, -s * 0.41)
  }
  for (let i = -1; i <= 1; i++) {
    for (const s of [-1, 1]) b.box(i * 0.98, 3.01, z + 0.72, 2.94, 0.063, 0.08, bronze, (s * PI) / 4)
  }
  b.box(0, 5.69, z + 0.57, 6.3, 0.69, 1.02, cream)
  b.box(0, 6.07, z + 0.57, 7.1, 0.21, 1.28, white)
  b.box(0, 6.41, z + 0.2, 3.55, 0.74, 0.71, limestone)
  b.box(0, 6.93, z + 0.19, 1.54, 0.36, 0.71, limestone)
  for (const s of [-1, 1]) {
    const x = s * 3.21
    b.box(x, 1.07, z + 0.83, 0.41, 1.72, 0.37, slate)
    b.rod([x, 1.18, z + 0.7], [x, 1.68, z + 1.59], 0.089, slate)
    for (const l of [-1, 1]) {
      const X = x + l * 0.247
      b.box(X, 1.89, z + 1.56, 0.39, 0.94, 0.4, slate)
      b.box(X, 1.89, z + 1.56, 0.28, 0.78, 0.42, 0xfffdc8)
      b.box(X, 1.89, z + 1.56, 0.41, 0.78, 0.28, 0xfffdc8)
      b.glow(X, 1.89, z + 1.8, 1.36)
      b.box(X, 2.39, z + 1.56, 0.477, 0.11, 0.467, slate)
      b.ball(X, 2.52, z + 1.56, 0.105, brass)
    }
  }
}

function glassGalleries(b: Architecture) {
  for (const sign of [-1, 1]) {
    b.face(sign < 0 ? 0 : PI, 34, sign * northSouth)
    b.box(0, 7.46, -0.22, 22.46, 19.14, 0.3, glazed)
    for (let i = -7; i <= 7; i++) {
      b.box(i * 1.54, 7.46, 0, 0.105, 19.01, 0.137, slate)
    }
    for (let i = 0; i <= 8; i++) b.box(0, i * 2.25 - 1.92, 0, 22, 0.126, 0.154, slate)
    b.box(0, 7.46, 0.09, 4.8, 19.04, 0.67, white)
    for (let j = 0; j < 3; j++) {
      const y = j * 5.71 + 0.29
      b.box(0, y, 0.44, 2.86, 4.55, 0.42, black)
      b.box(0, y, 0.67, 2.56, 4.22, 0.121, 0x87948e)
      b.box(0, y, 0.772, 0.094, 4.22, 0.08, bronze)
      b.box(0, y + 0.99, 0.777, 2.67, 0.089, 0.11, bronze)
    }
    for (const y of [3.78, 9.49]) {
      b.box(0, y, 2.28, 22, 0.64, 2.95, 0xc2b691)
      b.box(0, y - 0.16, 3.78, 22, 0.31, 0.09, bronze)
      b.box(0, y + 0.903, 3.76, 22, 0.073, 0.094, wood)
      for (let j = -35; j <= 35; j++) b.box(j * 0.307, y + 0.607, 3.76, 0.041, 0.604, 0.046, black)
    }
  }
  b.face()
}

export function atrium(b: Architecture) {
  lightCourt(b)
  colonnade(b)
  b.box(45.1, 7.5, 0, 0.94, 19.2, 36.22, white)
  for (const s of [-1, 1]) b.box(22.84, 7.5, s * 10.65, 0.47, 19.2, 14.94, white)
  b.box(22.86, 10.91, 0, 0.47, 12.25, 7.5, white)
  b.face(PI / 2)
  for (let j = -7; j <= 7; j += 2) b.box(j * 2.25, 7.49, -44.57, 0.63, 19.05, 0.72, 0xf9ead3)
  for (let i = -3; i <= 3; i++) {
    const x = i * 4.5
    for (let j = 0; j < 3; j++) {
      if (i !== 0 || j === 2) windowBay(b, x, 0.26 + 5.64 * j, -44.5)
    }
  }
  senateEntrance(b)
  inscription(b, 'S E N A T E   B U I L D I N G', '', PI / 2, 43.58, 5.69, 4.56, '#e0d0b9', '#725f4f')
  for (const side of [-1, 1]) {
    planter(b, side * 3.28, -stairDrop, -43.11, 1.25)
    planter(b, side * 15.75, -stairDrop, -28.9, 1.75)
  }
  b.face(-PI / 2)
  for (const s of [-1, 1]) {
    for (const x of [5, 9.25, 13.5]) {
      for (let j = 0; j < 3; j++) windowBay(b, s * x, j * 5.66 + 0.24, 23.14)
    }
    b.box(s * 3.31, 1.31, 23.19, 0.54, 6.57, 0.63, limestone)
  }
  b.box(0, 4.83, 23.17, 7.48, 0.56, 0.82, limestone)
  inscription(b, 'O H I O   S T A T E H O U S E', '', -PI / 2, -23.59, 4.83, 4.25, '#cabda6', '#554433')
  windowBay(b, 0, 7.25, 23.14)
  windowBay(b, 0, 12.55, 23.14)
  glassGalleries(b)
}
