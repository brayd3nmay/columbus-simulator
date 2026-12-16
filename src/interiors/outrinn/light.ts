import { Color, InstancedMesh, Mesh, MeshBasicMaterial, ShaderMaterial } from 'three'
import type { Interior } from '../types'

// Evaluate the nearest pendant and its reflection in room coordinates.
// The same shader serves each instanced shape, including the two storeys.
const lighting=`
  varying vec3 p,n,dye;
  flat varying float layer;
  uniform float daylight,sunset;
  float noise(vec2 q){
    vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float value(vec2 q){
    vec2 f=fract(q),a=floor(q);
    f=f*f*(3.-2.*f);
    return mix(mix(noise(a),noise(a+vec2(1,0)),f.x),
               mix(noise(a+vec2(0,1)),noise(a+1.),f.x),f.y);
  }
  float seam(vec2 q,float r){
    vec2 d=abs(fract(q-.5)-.5),w=fwidth(q);
    vec2 line=1.-smoothstep(vec2(r),vec2(r)+w,d);
    return max(line.x,line.y);
  }
  float grain(vec2 uv){
    float a=value(uv*vec2(2.6,1.6));
    vec2 q=uv*vec2(90.,3.7)+a*3.9;
    return .71+.23*value(q)+.15*value(q*vec2(2.7,6.))+.118*sin(15.*a+uv.x*410.)/(1.+420.*fwidth(uv.x));
  }
  void main(){
    vec3 normal=normalize(n),v=normalize(cameraPosition-p),ray=reflect(-v,normal);
    bool up=abs(normal.y)>.64;
    vec2 uv=up?p.xz:vec2(abs(normal.x)>.5?p.z:p.x,p.y);
    float frosty=clamp(1.-dot(v,normal),0.,1.);
    bool outside=p.z< -21.42 || p.z>.09;
    bool games=p.z< -9.18 && p.z> -16.27;
    bool bar=p.z>= -9.18 && p.x<1.1 && p.y<3.11;
    float h=outside?p.y:mod(p.y+.019,3.12);
    vec3 base=dye;
    float polish=.02;
    if(layer==1.||layer==2.||layer==15.){
      bool planks=layer!=15.;
      vec2 wood=layer==15.?uv.yx:uv;
      if(layer==1. && !up && p.z< -9.)wood=uv.yx;
      vec2 board=wood/vec2(layer==2.?.113:.19,layer==2.?1.85:4.7);
      board.y+=floor(board.x)*.37;
      base*=grain(wood)*(.58+.34*noise(floor(board)));
      if(planks)base*=1.-.38*seam(board,.004);
      polish=layer==15.?.86:layer==2.?.49:.075;
      float grime=value(uv*vec2(2.,2.9));
      base*=.67+.55*grime;
      if(layer==15.&&up){
        vec2 worn=fract(uv/.563)-.5;
        vec2 offset=vec2(noise(floor(uv/.563)),noise(floor(uv/.563)-4.))-.5;
        float stain=abs(length(worn-.67*offset)-.090);
        base*=1.-.32*(1.-smoothstep(.001,.017,stain));
        base+=.028*smoothstep(.965,.996,noise(floor(uv*vec2(356.,184.))))*grime;
      }
    }
    if(layer==3.){
      vec2 tile=uv/vec2(.242,.094);
      tile.x+=mod(floor(tile.y),2.)*.5;
      base*=.37+.52*noise(floor(tile))+.18*value(uv*61.);
      base=mix(base,vec3(.27,.186,.13),seam(tile,.012)*.55);
      polish=.038;
    }
    if(layer==4.)polish=.86;
    if(layer==5.)polish=.47;
    if(layer==20.){
      polish=.47;
      base=mix(base,vec3(.85,.83,.73),smoothstep(.35,.50,abs(normal.y)));
    }
    if(layer==12.||layer==8.)polish=.75;
    if(layer==6.)base*=.91+.21*noise(floor(uv*291.));
    if(layer==10.)base*=.86+.21*noise(floor(uv*98.));
    vec3 warm=vec3(1.52,.963,.521);
    vec3 sky=vec3(.084,.108,.22)+vec3(.915,1.01,1.14)*daylight+sunset*vec3(.68,.218,.075);
    vec3 lamp;
    if(bar){
      lamp=vec3(-1.77,2.216,-4.908+2.70*clamp(round((p.z+4.908)/2.70),-1.,1.));
    }else if(games){
      lamp=vec3(p.x<.45?-1.32:2.22,2.23,-12.81+clamp(p.z+12.81,-.63,.63));
      warm=vec3(1.21,1.12,.77);
    }else if(outside){
      lamp=vec3(clamp(round(p.x*.91)*1.1,5.52,11.89),3.15,p.z< -24.11?-25.77:-22.44);
    }else{
      lamp=vec3(round(p.x/3.)*3.,2.48,round((p.z+1.44)/3.41)*3.41-1.44);
    }
    vec3 u=vec3(p.x,h,p.z);
    vec3 to=lamp-u;
    float d2=dot(to,to);
    float strength=1./(.65+d2);
    vec3 l=normalize(to);
    float cosL=max(0.,dot(normal,l));
    float bounce=.48+.27*normal.y+.11*normal.z;
    float fresnel=pow(frosty,3.);
    float window=1.-smoothstep(0.,3.45,abs(p.z));
    float street=window*(.27+.83*max(0.,normal.z))*(.37+.58*daylight);
    vec3 ambient=vec3(.28,.273,.325)*bounce;
    vec3 radiance=ambient+warm*strength*(.396+1.73*cosL);
    radiance+=sky*street;
    float halo=exp(-.78*dot(to.xz,to.xz));
    radiance+=warm*halo*.152;
    if(games){
      float pool=1.-smoothstep(.44,1.36,abs(to.x));
      radiance+=vec3(.09,.19,.17)*pool*exp(-1.9*abs(h-.74));
      radiance+=vec3(.09,.2,.67)*exp(-.98*length(vec3(p.x-5.41,h-1.91,p.z+11.73)));
    }
    if(bar){
      float back=1.-smoothstep(.04,1.40,abs(p.x+3.91));
      radiance+=back*vec3(.45,.36,.24)*smoothstep(.44,1.04,h);
      radiance+=vec3(.84,.095,.042)*exp(-.48*length(vec3(p.x-1.06,h-2.45,p.z+4.82)));
      radiance+=vec3(.04,.14,.36)*exp(-.52*length(vec3(p.x+3.7,h-1.78,p.z+6.12)));
    }
    if(outside){
      float porch=smoothstep(4.68,6.91,p.x)*(1.-smoothstep(11.6,13.2,p.x));
      radiance+=sky*(.22+.567*porch)*(.71+.42*normal.y);
    }
    float ao=.53+.47*smoothstep(0.,.37,h);
    if(up)ao=normal.y>0.?1.:.52;
    if(layer==2.){
      float gap=outside?min(abs(p.z+21.33),abs(p.z+28.89)):min(abs(p.x-5.45),abs(p.z));
      if(bar){
        gap=min(gap,min(abs(p.x+1.57),abs(p.x-1.10)));
        ao*=.74+.26*smoothstep(0.,.9,gap);
      }else if(!outside){
        gap=min(gap,min(abs(p.z+9.1),abs(p.z+16.33)));
      }
      ao*=.55+.45*smoothstep(.02,.78,gap);
      if(outside&&p.x<5.49)ao*=.71;
    }
    if(!up&&!outside)ao*=1.-.31*smoothstep(2.41,3.,h);
    vec3 color=base*radiance*ao;
    float shine=pow(max(dot(ray,l),0.),mix(12.,52.,polish));
    color+=warm*shine*polish*(.076+.37*strength);
    float flare=pow(max(.0,ray.z),22.)*window;
    if(bar&&up&&polish>.24){
      vec2 meet=p.xz+ray.xz*(2.22-h)/max(.035,ray.y);
      vec2 q=vec2(meet.x+1.77,mod(meet.y+6.258,2.70)-1.35);
      float reflection=exp(-dot(q,q)*3.2)*(1.-smoothstep(3.8,4.5,abs(meet.y+4.908)));
      color+=warm*reflection*polish*(.174+.74*fresnel)*smoothstep(.04,.2,ray.y);
      color+=vec3(.63,.049,.016)*exp(-.47*length(meet-vec2(1.1,-4.82)))*fresnel;
    }
    color+=sky*flare*polish*.78;
    if(bar&&up&&ray.y>.036){
      vec2 lightHit=p.xz+ray.xz*(2.216-h)/ray.y;
      float glint=exp(-1.37*abs(lightHit.x+1.77))*exp(-2.13*abs(mod(lightHit.y+.858,2.703)-1.35));
      color+=warm*polish*glint*.28;
    }
    if(layer==4.||layer==12.||layer==8.){
      float band=1.-smoothstep(.031,.27,abs(ray.y-.11));
      float catchLight=smoothstep(.84,.99,ray.z);
      color+=mix(vec3(.042,.019,.012),vec3(.37,.276,.196),smoothstep(.1,.64,ray.y))*(.16+band+.63*fresnel);
      color+=vec3(.16,.23,.32)*catchLight;
      if(layer==8.)color+=warm*.32*band;
    }
    if(layer==11.)color+=base*.29;
    if(layer==7.)color=base*1.17;
    if(layer==17.){
      color=base*sky*(.73+.15*normal.y);
      if(!up){
        vec2 block=uv/vec2(.314,.116);
        block.x+=mod(floor(block.y),2.)*.5;
        color*=.85+.24*noise(floor(block))-.21*seam(block,.011);
      }
    }
    if(layer==18.)color=mix(vec3(.92,.57,.288),base,daylight);
    if(layer==21.)color=sky*base*(.45+.37*smoothstep(-.41,.46,ray.y));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`

export function light(room:Interior){
  const daylight={value:1},sunset={value:0}
  for(const obj of room.scene.children){
    if(obj instanceof InstancedMesh&&obj.geometry.getAttribute('surface')&&obj.material instanceof ShaderMaterial){
      obj.material.uniforms={daylight,sunset}
      obj.material.fragmentShader=lighting
    }else if(obj instanceof Mesh&&obj.material instanceof MeshBasicMaterial&&obj.material.map&&!obj.material.transparent){
      obj.material.transparent=true
      obj.material.alphaTest=.042
      obj.material.color.setRGB(.82,.76,.733)
    }
  }
  const colors=[new Color(0x94c7ed),new Color(0xec8966),new Color(0x18213e)]
  const sky=new Color()
  room.scene.background=sky
  const animate=room.update
  let phase=-1
  room.update=(dt,x,z,time='Day')=>{
    animate?.(dt,x,z)
    const to=time==='Day'?0:time==='Night'?2:1
    if(phase<0||Math.abs(to-phase)<.002)phase=to
    else phase+=(to-phase)*(1-Math.exp(-dt*4.2))
    sky.copy(colors[Math.floor(phase)]).lerp(colors[Math.ceil(phase)],phase%1)
    sunset.value=1-Math.abs(phase-1)
    daylight.value=Math.max(0,1-phase*.85)
  }
}
