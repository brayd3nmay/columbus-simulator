import * as T from 'three'
import { random } from './data.ts'
import { sunset } from './solar.ts'

export const times = ['Day', 'Sunset', 'Night'] as const
export type Time = typeof times[number]

// Shared uniforms keep the city lights, sky, glass and water in sync as the sun sets.
export function createSky(scene: T.Scene) {
  const rng = random(1870)
  const grain = new T.DataTexture(Uint8Array.from({length: 256*256}, () => rng()*256), 256,256,T.RedFormat)
  grain.magFilter = T.LinearFilter
  grain.minFilter = T.LinearMipMapLinearFilter
  grain.generateMipmaps = true
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.needsUpdate = true
  const color = () => ({value:new T.Color()})
  const u = {
    grain:{value:grain}, elapsed:{value:0}, darkness:{value:0}, dusk:{value:0}, afterDark:{value:0},
    haze:color(), horizon:color(), highSky:color(), sunColor:color(), ambient:color(), sunDir:{value:new T.Vector3()},
    density:{value:0}
  }
  const fog = new T.FogExp2(u.haze.value)
  scene.fog = fog
  const hemi = new T.HemisphereLight()
  const sun = new T.DirectionalLight()
  scene.add(hemi,sun)
  const sky = new T.Mesh(new T.SphereGeometry(9000,40,24),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, uniforms:u,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position,1.);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      uniform float elapsed, darkness, dusk, afterDark;
      uniform vec3 horizon, highSky, sunDir, haze;
      varying vec3 direction;
      float noise(vec2 p){return texture2D(grain, p/256.).r;}
      float clouds(vec2 p){
        mat2 rot=mat2(.83,.56,-.56,.83);
        float v=0.;
        float a=.54;
        for(int i=0;i<5;i++){
          v+=a*noise(p); p=rot*p*2.15; a*=.49;
        }
        return v;
      }
      void main(){
        vec3 d=normalize(direction);
        float y=max(d.y,0.);
        float solar = max(dot(d,sunDir),0.);
        float glow = pow(solar,5.);
        vec3 sky=mix(horizon,highSky,1.-exp(-y*(3.9+2.5*dusk)));
        sky=mix(sky,vec3(.36,.486,.66),glow*dusk*smoothstep(.06,.32,y));
        sky+=vec3(.76,.38,.095)*dusk*glow*exp(-y*4.5);
        float angle=length(d-sunDir);
        float aa=clamp(fwidth(angle),.0001,.003);
        float disk=1.-smoothstep(.00465-aa,.00465+aa,angle);
        vec3 radiance=vec3(1.,.78,.36)*disk*7.;
        radiance+=mix(vec3(1.,.92,.79),vec3(1.,.54,.13),dusk)*(.68*exp(-angle*18.)+1.6*exp(-angle*75.));
        vec2 uv=d.xz/(y+.055);
        vec2 p=uv*1.4+vec2(elapsed*.005,28.);
        float n=clouds(p);
        float coverage = smoothstep(.49,.75,n)*smoothstep(0.,.12,y);
        vec3 cloud=mix(vec3(1.,.96,.93),vec3(.38,.46,.63),smoothstep(.60,.94,n));
        cloud=mix(cloud,mix(vec3(1.,.55,.4),vec3(.15,.12,.25),smoothstep(.48,.8,n)),dusk);
        cloud=mix(cloud,vec3(.043,.061,.11),afterDark);
        cloud+=vec3(1.,.47,.13)*dusk*glow*(1.-smoothstep(.53,.72,n))*.72;
        sky=mix(sky,cloud,coverage*.78)+radiance*(1.-afterDark)*(1.-coverage*.86);
        // Spherical stars fixed in world space, with a faint lunar halo.
        vec2 sp=vec2(atan(d.z,d.x),asin(d.y))*300.;
        float star=noise(floor(sp)+.5);
        float r=length(fract(sp)-.5);
        sky+=step(.984,star)*(1.-smoothstep(0.,.31,r))*smoothstep(.01,.32,y)*afterDark*(1.-coverage);
        float moon=max(0.,dot(d,normalize(vec3(.58,.32,.79))));
        sky+=vec3(.69,.83,1.)*afterDark*(smoothstep(.99975,.99981,moon)+.12*pow(moon,150.));
        gl_FragColor=vec4(mix(haze,sky,smoothstep(-.015,.035,d.y)),1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder = 100
  sky.frustumCulled = false
  scene.add(sky)
  let stage = 1
  const tmp = new T.Color()
  const setting=new T.Vector3(...sunset)
  const afternoon=new T.Vector3(-.62,1.1,.94).normalize()
  const moon=new T.Vector3(.58,.32,.79).normalize()
  function update(time: Time, dt: number) {
    const dest = times.indexOf(time)
    stage += (dest-stage)*(1-Math.exp(-dt*3.6))
    if (Math.abs(dest-stage)<.001) stage=dest
    const a=Math.min(stage,1), b=Math.max(stage-1,0)
    const blend = (c:T.Color, day:number, set:number, night:number) =>
      c.setHex(day).lerp(tmp.setHex(set),a).lerp(tmp.setHex(night),b)
    u.elapsed.value+=dt
    u.darkness.value = a*.83+b*.17
    u.dusk.value = a-b
    u.afterDark.value = b
    blend(u.haze.value,0xc3d7e1,0xaa7b93,0x263651)
    blend(u.horizon.value,0xd7ecfa,0xffa06b,0x384869)
    blend(u.highSky.value,0x428dcc,0x243580,0x050e25)
    blend(u.sunColor.value,0xffeed1,0xff9b69,0x769dff)
    blend(u.ambient.value,0xc2d3ed,0x677eaf,0x364b76)
    u.sunDir.value.copy(afternoon).lerp(setting,a).lerp(moon,b).normalize()
    u.density.value=.000265-.000109*a+.000079*b
    fog.color.copy(u.haze.value)
    fog.density=u.density.value
    sun.position.copy(u.sunDir.value)
    sun.color.copy(u.sunColor.value)
    sun.intensity=2.1-.42*a-.88*b
    blend(hemi.color,0xecf4ff,0xb1c9ff,0x8daeff)
    blend(hemi.groundColor,0xc9ad94,0x99748a,0x5f6687)
    hemi.intensity=1.9-.89*a-.36*b
  }
  update('Sunset',0)
  return {uniforms:u,update}
}
export type Lighting = ReturnType<typeof createSky>['uniforms']

export const atmosphere = `
  uniform vec3 haze;
  uniform float density;
  vec3 fogged(vec3 rgb,float distanceToEye){
    float d=distanceToEye*density;
    return mix(rgb, haze, 1.-exp(-d*d));
  }
`
