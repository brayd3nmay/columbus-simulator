import { AdditiveBlending, Color, InstancedMesh, Mesh, ShaderMaterial } from 'three'
import type { Interior } from '../types'

// Baked-style light pools tied to the counter, sign and window positions. The
// finish index comes from the instanced shapes shared with the other shops.
const surface = `
uniform float darkness, dusk;
varying vec3 p,n,dye;
flat varying float layer;

float hash(vec2 pt){
  vec3 a=fract(pt.xyx*vec3(.1031,.103,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float joint(vec2 uv,vec2 gap){
  vec2 d=abs(fract(uv-.5)-.5);
  vec2 aa=max(fwidth(uv),vec2(.00001));
  vec2 line=1.-smoothstep(gap,gap+.73*aa,d);
  return max(line.x,line.y)*(1.-smoothstep(.12,.47,max(aa.x,aa.y)));
}
float oak(vec2 q){
  float vein=q.y*494.+.82*sin(q.x*8.6+q.y*19.)+.39*sin(q.x*23.);
  float grain=sin(vein*.139)*.079+.043*cos(vein*.423)+.067*cos(vein);
  return 1.+grain*(1.-smoothstep(1.,8.,fwidth(vein)));
}
// Each plank is six strips long. Alternating diagonals interlock without
// mirroring the grain or introducing a visible repeating square.
vec3 parquet(vec2 q,vec3 tint){
  vec2 v=vec2(q.x+q.y,q.x-q.y)*5.32;
  vec2 id=floor(v);
  bool crosswise=mod(id.x-id.y,12.)<6.;
  vec2 plank=crosswise?vec2((v.x-id.y)/6.,v.y):vec2((v.y-id.x-1.)/6.,v.x);
  float shade=hash(floor(plank)+float(crosswise)*.3);
  // Compute screen coverage before wrapping into individual boards. Derivatives
  // of the discontinuous plank IDs would leave visible gaps in long seams.
  vec2 aa=max(fwidth(v),vec2(.0001));
  vec2 footprint=crosswise?aa:aa.yx;
  vec2 edge=abs(fract(plank-.5)-.5)*vec2(6.,1.);
  vec2 lines=(1.-smoothstep(vec2(0.),.009+.7*footprint,edge))*.009/(.009+.35*footprint);
  float seam=max(lines.x,lines.y);
  vec3 base=tint*mix(vec3(.732,.637,.56),vec3(1.32,1.26,1.21),shade);
  float grainX=oak(v.xy*.1329), grainY=oak(v.yx*.1329);
  return base*(crosswise?grainX:grainY)*(1.-.75*seam);
}
float spot(vec3 q,vec3 center,vec3 falloff) {
  vec3 a=(q-center)*falloff;
  return 1./(1.+dot(a,a));
}
float boxMask(vec2 q, vec2 range, float r) {
  vec2 t=1.-smoothstep(range-r,range+r,abs(q));
  return t.x*t.y;
}
float windows(vec2 hit,float r) {
  vec2 gap=vec2(mod(hit.x+.64+1.93,3.858)-1.93,hit.y-1.848);
  float low=boxMask(gap,vec2(1.49,1.218),r);
  float high=boxMask(vec2(mod(hit.x+9.08+1.295,2.59)-1.295,hit.y-6.254),vec2(.614,1.37),r);
  return max(low,high)*(1.-smoothstep(9.9,10.5,abs(hit.x)));
}
void main(){
  vec3 N=normalize(n), eye=normalize(cameraPosition-p), ray=reflect(-eye,N);
  float edge=1.-clamp(dot(eye,N),0.,1.);
  vec2 uv=abs(N.y)>.67?p.xz:vec2(abs(N.x)>.61?p.z:p.x,p.y);
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
  float rough=.047, shine=.027;
  vec3 albedo=dye;
  if(layer==1.){
    albedo*=oak(uv);
    shine=.193;
  }else if(layer==2.||layer==21.){
    albedo=parquet(uv,dye);
    shine=.18;
  }else if(layer==3.){
    vec2 q=uv/vec2(.221,.074);
    q.x+=.5*mod(floor(q.y),2.);
    float fleck=hash(floor(q));
    vec3 shade=mix(vec3(.512,.357,.281),vec3(1.345,1.565,1.74),fleck);
    albedo=mix(dye*shade,vec3(.383,.321,.256),joint(q,vec2(.016,.052))*.787);
    rough=.279;
  }else if(layer==4.){
    shine=.814;
  }else if(layer==5.||layer==12.){
    shine=layer==5.?.358:.693;
  }else if(layer==9.){
    vec2 q=uv/vec2(.519,.198);
    q.x+=.5*mod(floor(q.y),2.);
    albedo*=.952+.089*hash(floor(q))-.388*joint(q,vec2(.002,.007));
    shine=.385;
  }else if(layer==20.){
    albedo=parquet(uv*1.83,dye);
    shine=.493;
  }

  vec3 color;
  if(layer==7.){
    color=albedo*1.392;
  }else if(p.z>6.07){
    float d=clamp(.74+.552*N.y-.132*N.z-.165*N.x,.19,1.33);
    vec3 sun=mix(vec3(1.31,1.42,1.53),vec3(.052,.083,.17),darkness)+vec3(.554,.095,.03)*dusk;
    if(layer==6.)d*=.684+.56*hash(floor(uv*18.7))+.464*hash(floor(uv*3.21));
    color=albedo*d*sun;
    if(layer==12.)color+=vec3(.738,.438,.173)*darkness*hash(floor(uv/vec2(2.3,3.12)));
    color+=vec3(.048,.058,.091)*(1.-darkness)*smoothstep(10.,25.,p.z);
  }else{
    float floorLevel=step(3.792,p.y)*3.8;
    float h=p.y-floorLevel;
    float foot=(1.-smoothstep(.0,.34,h))*(1.-max(N.y,0.));
    float bar=spot(p,vec3(-1.53,2.19,-3.12),vec3(.292,1.06,1.221));
    float coffee=spot(p,vec3(9.582,2.15,2.86),vec3(1.26,1.06,.437));
    float upper=spot(p,vec3(9.52,5.928,-2.73),vec3(1.27,1.22,.527));
    float arrow=spot(p,vec3(3.94,4.188,.544),vec3(1.38,.8,1.42));
    float tank=spot(p,vec3(-.804,2.474,-3.607),vec3(1.107,2.78,2.04));
    float ethyl=spot(p,vec3(9.975,2.51,2.897),vec3(2.12,2.454,1.22));
    float lodge=spot(p,vec3(-7.01,5.782,2.898),vec3(2.0,2.1,.767));
    float bounce=bar+coffee+upper;

    vec3 nearest=vec3(clamp(floor((p.x+6.38)/2.7),0.,3.)*2.7-5.03,4.45,p.z>2.01?3.98:.04);
    if(p.x< -6.9||p.x>4.45){
      nearest=vec3(p.x<0.?-8.52:(p.x>8.1&&p.y>3.78?9.17:6.29),p.y>3.78?6.71:2.986,
        clamp(floor((p.z+4.92)/2.8),0.,3.)*2.8-3.52);
    }
    float pendant=spot(p,nearest,vec3(1.09,.74,1.09));
    float daylight=.095+.939*smoothstep(-2.18,5.792,p.z);
    if(abs(p.x)>6.3&&p.y<3.46)daylight*=.715;
    vec3 sky=mix(vec3(.878,1.061,1.382),vec3(.036,.051,.137),darkness)+vec3(.338,.026,-.031)*dusk;
    vec3 warm=vec3(1.,.747,.462);
    vec3 base=mix(vec3(.314,.279,.266),vec3(.128,.098,.139),darkness);
    float diffuse=.86+.298*N.y+.091*N.x+.152*N.z;
    vec3 indirect=base*diffuse+sky*daylight*(.476+.229*N.y+.227*N.z);
    indirect+=warm*(.089+pendant*1.523+bounce*.612)*(.748+.235*N.y+.17*N.z);
    indirect+=vec3(1.,.064,.004)*(1.437*arrow+1.137*tank+.674*ethyl+1.206*lodge);
    float wall=1.-smoothstep(.012,.82,min(abs(p.z+3.79),abs(abs(p.x)-10.28)));
    float eaves=1.-smoothstep(2.94,3.6,p.y);
    float gallery=mix(.734,1.,smoothstep(-1.21,.41,p.z));
    float shade=mix(1.,gallery,eaves);
    float shadeBand=1.-smoothstep(.08,.924,abs(p.y-3.406));
    float ceiling=1.-smoothstep(7.336,8.26,p.y);
    indirect*=shade*(1.-.43*shadeBand*wall)*(1.-.43*(1.-ceiling));
    if(layer==2.) {
      float edge=1.-smoothstep(.071,.83,min(10.28-abs(p.x),5.76-p.z));
      float stair=boxMask(p.xz-vec2(-6.5,.78),vec2(.773,2.716),.617);
      indirect*=.838*(1.-.438*edge)*(1.-.68*stair);
    }
    if(layer==9.&&p.x>9.86)indirect*=.673;
    if(layer==20.||layer==21.){
      indirect*=.583+.316*smoothstep(.22,.96,h);
      indirect+=vec3(.7,.96,1.2)*exp(-abs(h-.97)*7.)*(.283+.495*darkness);
    }
    color=albedo*indirect*(1.-.409*foot);
    color+=vec3(.242,.024,.006)*(tank+ethyl+lodge+arrow);
    color+=warm*pendant*.063;
    color+=darkness*vec3(.073,.014,.029)*spot(p,vec3(-1.49,3.508,-.81),vec3(.178,2.318,1.171));

    if(shine>.045){
      vec2 hit=p.xy+ray.xy*(5.69-p.z)/max(.02,ray.z);
      float reflected=windows(hit,.24)*smoothstep(.012,.32,ray.z);
      vec2 lamp=p.xz+ray.xz*(nearest.y-p.y)/max(.023,ray.y);
      float hot=1.-smoothstep(.076,.617,distance(lamp,nearest.xz));
      hot*=smoothstep(.021,.244,ray.y);
      vec2 barHit=p.xy+ray.xy*(-3.556-p.z)/min(-.03,ray.z);
      float neon=boxMask(barHit-vec2(-.77,2.45),vec2(1.214,.2),.235)*smoothstep(.03,.32,-ray.z);
      float fresnel=.146+.76*edge*edge;
      vec3 env=reflected*sky+hot*warm+neon*vec3(1.8,.173,.028);
      color+=env*shine*fresnel;
      if(layer==4.){
        float band=.5+.5*sin(atan(ray.y,ray.x)*5.1);
        color=color*.329+albedo*(.232+.531*pow(band,5.)+.257*edge);
        color+=env*.137;
      }
    }
  }
  gl_FragColor=vec4(color*(1.+rough*noise),1.);
  #include <colorspace_fragment>
}`

export function lighting(room:Interior) {
  const { scene,update }=room
  const darkness={value:0}, dusk={value:0}
  scene.traverse(obj=>{
    if(!(obj instanceof Mesh))return
    if(obj.material instanceof ShaderMaterial && obj.geometry.hasAttribute('surface')){
      obj.material.uniforms.darkness=darkness
      obj.material.uniforms.dusk=dusk
      obj.material.fragmentShader=surface
    } else if(obj instanceof InstancedMesh && obj.instanceColor && obj.material.transparent && obj.geometry.type==='PlaneGeometry' &&
       obj.instanceColor.getX(0)===1 && obj.instanceColor.getZ(0)<.9) {
      obj.material.blending=AdditiveBlending
      obj.material.opacity=.53
    }
  })
  const sky=new Color(), day=new Color(0xc3e4fd), sunset=new Color(0xffb373), night=new Color(0x162138)
  scene.background=sky.copy(day)
  let phase=-1
  room.update=(dt,x,z,time='Day')=>{
    update?.(dt,x,z,time)
    const goal=time==='Night'?2:time==='Sunset'?1:0
    phase=phase<0 ? goal : phase+(goal-phase)*(1-Math.exp(-dt*3.89))
    const a=Math.min(phase,1), b=Math.max(phase-1,0)
    dusk.value=a-b
    darkness.value=.449*a+.551*b
    sky.copy(day).lerp(sunset,a).lerp(night,b)
  }
}
