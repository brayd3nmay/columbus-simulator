import * as THREE from 'three'
import { bay, type Batch } from './geometry'
import { signUV } from './signage'
import type { Finishes } from './finishes'

/** All stadium motion is local to these materials. Time is sampled only when the
 * batch is actually drawn and no per-frame attribute uploads are necessary. */
export function movement(fans: Batch, flashes: Batch, flags: Batch){
  if (typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    flashes.material.visible=false
    return
  }
  const elapsed = new THREE.Uniform(0)
  for(const batch of [fans,flashes,flags]) {
    batch.material.onBeforeRender=()=>{ elapsed.value=performance.now()*.001 }
  }

  fans.material.onBeforeCompile=shader=>{
    shader.uniforms.stadiumTime=elapsed
    // Subtle individual shifts and staggered jumps in the near rows. Use the
    // unmodified derivatives so the borders between spectators stay antialiased.
    shader.fragmentShader='uniform float stadiumTime;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 grid = vec2(32.,16.);
        vec2 cell = floor(vMapUv*grid);
        vec2 local = fract(vMapUv*grid);
        float phase = dot(cell, vec2(11.37,7.76));
        float activity = 1. - smoothstep(45.,185.,vViewPosition.z);
        float cheer = max(0.,sin(.72*stadiumTime+phase*.2));
        float lift = max(0.,sin(6.2*stadiumTime+phase));
        vec2 motion = vec2(.045*sin(2.5*stadiumTime+phase),.1*cheer*lift);
        vec2 uv = (cell + clamp(local-motion*activity,vec2(.01),vec2(.99)))/grid;
        vec4 person = textureGrad(map,uv,dFdx(vMapUv),dFdy(vMapUv));
        diffuseColor *= person;
      `)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= person.rgb;')
  }

  flashes.material.onBeforeCompile=shader=>{
    shader.uniforms.stadiumTime=elapsed
    shader.vertexShader='uniform float stadiumTime;\n'+shader.vertexShader
      .replace('#include <color_vertex>',`
        #include <color_vertex>
        float frequency = .27+color.r*.4;
        float pulse = abs(fract(stadiumTime*frequency+color.b*21.73)-.5);
        vColor.xyz = vec3(.75,.86,1.)*(1.-smoothstep(.01,.062,pulse));
      `)
  }
  flags.material.onBeforeCompile=shader=>{
    shader.uniforms.stadiumTime=elapsed
    shader.vertexShader='uniform float stadiumTime;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float edge = clamp((uv.x*1536.-1317.)/214.,0.,1.);
        float phase = position.x*.18+position.y*.44+position.z*.18;
        float gust = 4.4*stadiumTime + phase - edge*7.;
        transformed.z += edge*(.41*sin(gust)+.14*sin(gust*1.78));
        transformed.y += edge*.14*cos(gust*.76);
      `)
  }
}

export function pennants(f: Finishes) {
  for(const side of [-1,1])for(let i=-1;i<=1;i++){
    const x=side*75+i*4.8, z=86+side*i
    const p=bay(x,z,.34)
    const y=47.95-Math.abs(i)*.97
    f.structure.box(p,0,(38+y)/2,0,.118,y-38,.12,0xb2b9ba)
    f.gold.box(p,0,y+.08,0,.18,.18,.18,0xf4ba56)
    const [u,v,U,V]=signUV(i===0?'scarlet':i===1?'gray':'alumni')
    const point=(t: number,h: number)=>p(3.62*t,y-.21-2.21*(1-h)-.52*t*t,.32*t*Math.sin(10*t+i))
    for(let step=0;step<10;step++){
      const a=step/10,b=(step+1)/10
      f.flags.quad(point(a,0),point(b,0),point(b,1),point(a,1),0xffffff,
        [u+a*(U-u),v,u+b*(U-u),V])
    }
  }
}
