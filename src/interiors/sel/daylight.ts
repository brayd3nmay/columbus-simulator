import * as T from 'three'
import type { Floor } from './model'

/** Bake a soft occlusion map from the furniture footprints. One texture lookup
 * per floor fragment keeps contact shadows independent of the light count. */
function occlusion(m: Floor, upper: boolean) {
  const mask = document.createElement('canvas')
  mask.width = 1024
  mask.height = upper ? 640 : 1024
  const c = mask.getContext('2d')!
  const w = upper ? 40 : 36,
    d = upper ? 24 : 39
  c.scale(mask.width / w, mask.height / d)
  if (!upper) c.translate(w / 2, d / 2)
  for (const stop of m.stops) {
    c.save()
    c.translate(stop.x, stop.z)
    c.rotate(-Math.atan2(stop.si, stop.co))
    for (const [grow, amount] of [
      [0.488, 0.063],
      [0.243, 0.133],
      [0.079, 0.211],
      [0.022, 0.18],
    ]) {
      c.fillStyle = 'rgba(0,0,0,' + amount + ')'
      c.beginPath()
      if (stop.w || stop.d) {
        c.roundRect(-stop.w - grow, -stop.d - grow, 2 * (stop.w + grow), 2 * (stop.d + grow), grow)
      } else {
        c.arc(0, 0, Math.max(0.03, Math.sqrt(stop.r) - 0.219) + grow, 0, Math.PI * 2)
      }
      c.fill()
    }
    c.restore()
  }
  const softened = document.createElement('canvas')
  softened.width = mask.width
  softened.height = mask.height
  const paint = softened.getContext('2d')!
  paint.filter = 'blur(3px)'
  paint.drawImage(mask, 0, 0)
  const tex = new T.CanvasTexture(softened)
  tex.anisotropy = 2
  return tex
}

// Project sunlight through the divided Roman windows. The wall opening and the
// table tops use the same projection, so the bands stay aligned as the eye moves.
const illumination = /*glsl*/ `
  vec3 p=selPosition;
  vec2 uv=p.xz / selSize.xy + selSize.zw;
  if (all(greaterThanEqual(uv,vec2(-.001))) && all(lessThanEqual(uv,vec2(1.001)))) {
    float light=selLight.x;
    float dusk=selLight.y;
    float upper=selLight.z;
    vec2 extent=min(uv,1.-uv)*selSize.xy;
    float edge=min(extent.x,extent.y);
    float border=.77+.23*smoothstep(0.,.89,edge);
    float base=.81+.19*smoothstep(0.,.64,p.y);
    float ceiling=1.-smoothstep(.0,.28,3.52-p.y);
    if (p.y<.028){
      float mask=texture2D(selShadow,vec2(uv.x,1.-uv.y)).a;
      base=1.-.95*mask;
    }
    outgoingLight*=mix(1.,border,.8*step(.028,edge))*base;
    if (upper<.5) {
      float south=18.+p.x;
      float above=south/(2.743+2.54*dusk)+p.y-.635;
      float horiz=abs(mod(p.z+south*(.48+.209*dusk),6.5)-3.25);
      float penumbra=.052+.012*south;
      float r=length(vec2(horiz,above));
      float lightMask=(1.-smoothstep(2.105-penumbra,2.21+penumbra,r))*smoothstep(.197-penumbra,.311+penumbra,horiz)*smoothstep(0.,penumbra,above);
      lightMask*=.33+.67*smoothstep(0.,.078+penumbra,abs(horiz-1.33));
      lightMask*=.43+.57*smoothstep(.0,.057+penumbra,abs(above-.805));
      lightMask*=1.-.39*smoothstep(1.,1.7,above);
      float open=smoothstep(.33,1.83,above);
      float soft=.23*exp(-.146*south)*open+.116*exp(-.404*(18.-p.x));
      float window=(lightMask*1.012+soft)*(1.-ceiling);
      vec3 sunlight=mix(vec3(1.,.884,.623),vec3(1.456,.615,.211),dusk);
      outgoingLight+=diffuseColor.rgb*light*sunlight*window;
      float line=abs(fract(p.z/6.06)-.5)*6.06;
      outgoingLight+=vec3(.37,.339,.32)*ceiling/(1.+line*line*4.84);
      float portal=abs(p.x-.27*(19.5-p.z));
      outgoingLight+=light*vec3(.257,.248,.22)*exp(-.295*(19.5-p.z))*(1.-smoothstep(1.94,3.85,portal));
    }else{
      float dx=abs(mod(p.x,6.6667)-3.3333);
      float sky=(1.-smoothstep(.95,2.66,dx))*exp(-.216*p.z);
      outgoingLight+=vec3(.128,.218,.251)*light*sky;
    }
    outgoingLight*=1.-.108*dusk;
  } else {
    outgoingLight*=mix(vec3(.178,.228,.352),vec3(1.124,1.125,1.003),selLight.x);
  }
`

export function daylight(m: Floor, upper = false) {
  const map = occlusion(m, upper)
  const light = new T.Vector3(1, 0, upper ? 1 : 0)
  const size = upper ? new T.Vector4(40, 24, 0, 0) : new T.Vector4(36, 39, 0.5, 0.5)
  const origin = m.scene.position.clone()
  const seen = new Set<T.Material>()
  for (const child of m.scene.children) {
    if (!(child instanceof T.Mesh)) continue
    const mat = child.material
    if (!(mat instanceof T.MeshPhongMaterial) || mat.transparent || seen.has(mat)) continue
    if (mat.onBeforeCompile !== T.Material.prototype.onBeforeCompile) continue
    seen.add(mat)
    mat.onBeforeCompile = (s) => {
      s.uniforms.selShadow = { value: map }
      s.uniforms.selLight = { value: light }
      s.uniforms.selSize = { value: size }
      s.uniforms.selOrigin = { value: origin }
      s.vertexShader =
        'uniform vec3 selOrigin; varying vec3 selPosition;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nselPosition=(modelMatrix*vec4(transformed,1.)).xyz-selOrigin;',
        )
      s.fragmentShader =
        'uniform sampler2D selShadow; uniform vec3 selLight; uniform vec4 selSize; varying vec3 selPosition;\n' +
        s.fragmentShader.replace('#include <opaque_fragment>', illumination + '\n#include <opaque_fragment>')
    }
  }
  return (time: string) => {
    light.x = time === 'Night' ? 0 : time === 'Sunset' ? 0.774 : 1
    light.y = time === 'Sunset' ? 1 : 0
  }
}
