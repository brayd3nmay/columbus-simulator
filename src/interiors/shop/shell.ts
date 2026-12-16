import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { branding, caption, poster } from './art'
import { finish as f } from './light'
import { pi, type Room } from './room'
import { brass, charcoal, milk, sides, steel } from './theme'

// A small parallax backdrop keeps the street visible even when the exterior is unloaded.
function shopfront(r: Room) {
  const { t, width: w, depth: d, ceiling: h } = r
  const glass = new ShaderMaterial({
    uniforms: { dark: { value: t.bar ? 1 : 0 }, offset: { value: t.hash % 67 } },
    vertexShader: `
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader: `
      varying vec3 point;
      uniform float dark,offset;
      float noise(vec2 uv){
        vec3 p=fract(uv.xyx*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main(){
        vec3 ray=normalize(point-cameraPosition);
        vec2 slope=ray.xy/max(.03,ray.z);
        vec2 facade=point.xy+26.*slope;
        vec3 color=mix(vec3(.78,.91,1.),vec3(.055,.072,.139),dark);
        if(ray.y<0.){
          float dst=point.y/max(.001,-ray.y),d=dst*ray.z;
          float x=point.x+ray.x*dst;
          color=vec3(.85,.78,.66);
          if(d>4.8&&d<19.){
            color=vec3(.37,.37,.39);
            if(abs(d-11.9)<.13 || (abs(abs(d-11.9)-3.4)<.073&&fract(x/5.)>.51))color=vec3(.94,.8,.49);
          } else if(fract(x*.65)<.028||fract(d*.65)<.028)color*=.74;
          color*=1.-.84*dark;
          float band=exp(-.87*abs(mod(x+4.,8.)-4.));
          color+=vec3(.12,.09,.05)*band*dark;
        }
        float b=floor(facade.x/7.6);
        float height=9.+3.*floor(3.*noise(vec2(b,offset)));
        vec2 pane=fract(facade/vec2(1.9,3.));
        if(facade.y>0.&&facade.y<height){
          float tone=noise(vec2(b,3.));
          color=mix(vec3(.41,.17,.1),vec3(.81,.7,.57),tone)*(1.-.89*dark);
          if(facade.y>height-.37||pane.y<.06)color*=1.54;
          if(abs(pane.x-.5)<.34 && abs(pane.y-.5)<.35){
            float shine=step(.43,noise(floor(facade/vec2(1.9,3.))));
            color=mix(vec3(.22,.39,.49),vec3(.77,.94,.96),.38*pane.y)*(1.-.92*dark);
            color+=vec3(.96,.57,.18)*dark*shine;
            if(abs(pane.x-.5)<.038||abs(pane.y-.61)<.023)color*=.47;
          }
          if(facade.y>2.61&&facade.y<3.36)color=mix(vec3(.4,.08,.07),vec3(.05,.21,.22),tone);
        }
        vec2 near=point.xy+slope*3.7;
        float trunk=mod(near.x+10.,13.)-6.5;
        if(abs(trunk)<.12&&near.y>0.&&near.y<4.6)color=vec3(.14,.09,.058);
        float leaf=noise(floor(near*8.));
        if(length(vec2(trunk,near.y-5.6))<2.91+leaf*.51)
          color=mix(vec3(.24,.44,.10),vec3(.62,.75,.16),leaf)*(1.-.87*dark);
        float pole=abs(mod(near.x,13.)-6.5);
        if(pole<.06&&near.y>0.&&near.y<3.68)color=vec3(.075,.072,.074);
        float halo=length(vec2(pole,near.y-3.76));
        color+=vec3(1.,.59,.26)*.099/(.071+halo*halo);
        color+=vec3(.23,.24,.28)*pow(1.-ray.z,2.);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const view = new Mesh(new PlaneGeometry(w * 2, 3.36), glass)
  view.position.set(0, 1.68, d - 0.035)
  view.rotation.y = pi
  r.scene.add(view)
  const trim = t.industrial ? charcoal : t.timber
  r.box(0, 3.33 + (h - 3.33) / 2, d - 0.07, w * 2, h - 3.33, 0.16, t.wall, f.plaster)
  r.box(0, 3.328, d - 0.131, w * 2, 0.132, 0.08, trim)
  r.box(0, 2.57, d - 0.13, w * 2, 0.106, 0.08, trim)
  for (const s of sides) {
    const space = (w - 1.05) / 3
    for (let i = 0; i < 4; i++) {
      const x = s * (1.05 + space * i)
      r.box(x, 1.679, d - 0.121, 0.094, 3.36, 0.154, trim)
      if (i === 3) continue
      r.box(x + space * s * 0.5, 0.223, d - 0.156, space, 0.446, 0.232, t.timber, f.timber)
      r.box(x + space * s * 0.5, 0.469, d - 0.205, space, 0.065, 0.321, t.oak, f.timber)
    }
    r.box(s * 0.178, 1.165, d - 0.267, 0.047, 0.599, 0.064, brass, f.brass)
    r.box(s * 0.511, 0.086, d - 0.127, 1.02, 0.172, 0.135, trim)
  }
  r.box(0, 1.282, d - 0.112, 0.091, 2.564, 0.19, trim)
  r.box(0, 2.783, d - 0.13, 1.76, 0.4, 0.14, charcoal)
  r.panel(caption('COLUMBUS   •   OH'), 0, 2.784, d - 0.214, 1.65, 0.352, pi)
  r.box(0, 0.009, d - 0.742, 2.56, 0.018, 1.48, 0x302e2a, f.knit)
}

function pendant(r: Room, x: number, z: number, short: boolean) {
  const { t, ceiling: h } = r
  const drop = short ? 0.43 : 0.98
  const y = h - drop
  const warm = t.lounge ? (x > 0 ? 0x71c7ff : 0xff6b8f) : 0xffe9b6
  r.cyl(x, h - drop * 0.5, z, 0.012, drop, charcoal)
  r.cyl(x, h - 0.032, z, 0.098, 0.064, charcoal)
  if (short) {
    r.cyl(x, y, z, 0.087, 0.22, charcoal, f.brass)
    r.cyl(x, y - 0.118, z, 0.081, 0.025, warm, f.glow)
  } else if (t.type === 'noodles') {
    r.ball(x, y, z, 0.24, 0.33, 0.24, 0xf05641, f.glow)
    for (let i = -2; i <= 2; i++) r.cyl(x, y + i * 0.096, z, 0.244 - 0.011 * i * i, 0.017, 0xb23018)
    r.cyl(x, y, z, 0.105, 0.69, charcoal)
  } else if (t.vintage || t.soft) {
    r.cyl(x, y + 0.182, z, 0.107, 0.158, brass, f.brass)
    r.ball(x, y, z, 0.24, 0.216, 0.24, warm, f.glow)
    r.cyl(x, y - 0.009, z, 0.245, 0.019, brass, f.brass)
    r.cyl(x, y - 0.188, z, 0.116, 0.054, brass, f.brass)
  } else {
    r.taper(x, y + 0.11, z, 0.315, 0.232, t.industrial || t.bar ? charcoal : t.paint, f.brass)
    r.cyl(x, y - 0.012, z, 0.322, 0.048, brass, f.brass)
    r.cyl(x, y - 0.041, z, 0.304, 0.018, warm, f.glow)
    r.ball(x, y - 0.046, z, 0.094, 0.086, 0.094, warm, f.glow)
  }
  if (!short) r.point(x, y - 0.13, z, 1.81, 1.53, warm)
}

function ceiling(r: Room) {
  const { t, width: w, depth: d, ceiling: h } = r
  const beams = t.industrial || t.type === 'noodles' || t.type === 'pub'
  const tone = beams ? (t.industrial ? charcoal : t.timber) : t.dark ? 0x413437 : 0xeee5d1
  r.box(0, h + 0.071, 0, w * 2, 0.142, d * 2, t.dark ? 0x493a32 : 0xe2dace, f.plaster)
  for (let i = -2; i <= 2; i++) {
    const z = i * d * 0.38
    r.box(0, h - 0.13, z, 2 * w, beams ? 0.259 : 0.104, beams ? 0.22 : 0.121, tone, f.timber)
    if (t.industrial) {
      r.cyl(0, h - 0.24, z + 0.39, 0.077, w * 2, steel, f.brass).rotateZ(pi / 2)
      for (const s of sides) r.cyl(s * w * 0.54, h - 0.24, z + 0.39, 0.095, 0.073, charcoal).rotateZ(pi / 2)
    }
  }
  for (const s of sides) {
    r.box(s * (w - 0.29), h - 0.184, 0, 0.59, 0.365, 2 * d, tone, f.timber)
    r.box(s * (w - 0.59), h - 0.223, 0, 0.022, 0.051, 2 * d, t.lounge ? 0xf167aa : 0xffe5bb, f.glow)
    r.box(s * w * 0.56, h - 0.084, 0, 0.12, 0.169, 2 * d, tone)
  }
  if (t.type === 'market' || t.type === 'tech' || t.type === 'service') {
    for (const x of [-w * 0.641, 0, w * 0.641]) {
      for (const line of [-1.5, -0.5, 0.5, 1.5]) {
        const z = line * d * 0.38
        r.box(x, h - 0.379, z, 0.33, 0.131, 2.134, steel)
        r.box(x, h - 0.456, z, 0.306, 0.031, 2.11, 0xfff5df, f.glow)
        for (const s of sides) r.cyl(x, h - 0.178, z + s * 0.78, 0.011, 0.356, charcoal)
      }
    }
    return
  }
  for (const line of [-1.5, -0.5, 0.5, 1.5]) {
    for (const x of [-w * 0.56, 0, w * 0.56]) pendant(r, x, d * 0.38 * line, x === 0)
  }
}

export function shell(r: Room) {
  const { t, width: w, depth: d, ceiling: h } = r
  r.box(0, -0.078, 0, w * 2, 0.156, d * 2, t.floorTone, f.floor)
  for (const side of [-1, 0, 1] as const) {
    r.wall(side, () => {
      const half = side ? d : w
      const lower = t.woodPanel ? 1.24 : 0.23
      const brick = t.brick && (side !== 0 || t.bar)
      r.box(0, h / 2, -0.124, half * 2, h, 0.248, brick ? 0x994e36 : t.wall, brick ? f.brick : f.plaster)
      r.box(0, lower * 0.5, 0.041, 2 * half, lower, 0.079, t.timber, f.timber)
      r.box(0, lower, 0.091, 2 * half, 0.052, 0.121, t.oak, f.timber)
      if (t.woodPanel) {
        for (let x = -half + 0.6; x < half; x += 0.83) r.box(x, 0.62, 0.096, 0.042, 1.17, 0.03, t.oak)
      }
      if (side === 0) {
        const width = Math.min(7.1, w * 1.12)
        const y = Math.min(h - 0.947, 3.224)
        r.box(0, y, 0.126, width + 0.23, (width * 3) / 16 + 0.24, 0.247, t.timber, f.timber)
        r.box(0, y, 0.266, width + 0.077, (width * 3) / 16 + 0.077, 0.048, brass, f.brass)
        r.panel(branding(t), 0, y, 0.295, width, (width * 3) / 16)
        for (const s of sides) {
          r.box(s * (width / 2 + 0.278), y, 0.178, 0.055, 1.55, 0.091, t.lounge ? 0xe06aff : 0xffedbb, f.glow)
          r.halo(s * (width / 2 + 0.278), y, 0.231, 0.92, 2.37)
          r.box(s * (w - 0.32), h / 2, 0.18, 0.37, h, 0.34, t.timber, f.timber)
        }
      } else if (side !== t.side && !t.retail) {
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * d * 0.406
          if (t.bar && (i === 1 || i === 2)) continue
          r.box(x, 2.066, 0.122, 1.29, 1.72, 0.103, t.timber, f.timber)
          r.box(x, 2.066, 0.185, 1.211, 1.621, 0.038, brass, f.brass)
          r.panel(poster(t, Math.abs(4 * side + i)), x, 2.066, 0.209, 1.128, 1.517)
          r.box(x, 2.984, 0.231, 0.806, 0.041, 0.15, brass, f.brass)
          r.box(x, 2.952, 0.26, 0.658, 0.03, 0.091, milk, f.glow)
        }
      }
    })
  }
  ceiling(r)
  shopfront(r)
}
