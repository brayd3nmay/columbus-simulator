import { Color, ShaderMaterial, Vector3 } from 'three'
import type { Theme } from './theme'

export const finish = {
  plain: 0,
  timber: 1,
  floor: 2,
  brick: 3,
  brass: 4,
  polish: 5,
  knit: 6,
  glow: 7,
  mirror: 8,
  tile: 9,
  plaster: 10,
  paper: 11,
  glass: 12,
  mirrorBall: 13,
  meter: 14,
}

// The ceiling fixtures and shopfront supply the main diffuse and reflected light.
// Computing the nearest fixture analytically keeps the cost independent of their count.
export function surfaces(t: Theme) {
  return new ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      dance: { value: t.lounge ? 1 : 0 },
      size: { value: new Vector3(t.width, t.ceiling, t.depth) },
      warmth: { value: t.dark ? 0.39 : t.soft ? 0.93 : 0.81 },
      neon: { value: t.lounge || t.type === 'arcade' ? 1 : 0 },
      accent: { value: new Color(t.paint) },
      side: { value: t.side },
      paving: { value: ['plank', 'slate', 'check', 'stone'].indexOf(t.floor) },
    },
    vertexShader: `
      attribute float surface;
      varying vec3 p, n, dye;
      flat varying float layer;
      void main(){
        mat3 frame=mat3(instanceMatrix);
        vec3 squared=vec3(dot(frame[0],frame[0]),dot(frame[1],frame[1]),dot(frame[2],frame[2]));
        n=normalize(frame*(normal/max(squared,vec3(.0000001))));
        p=(instanceMatrix*vec4(position,1.)).xyz;
        dye=instanceColor;
        layer=surface;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform vec3 size,accent;
      uniform float warmth,neon,side,paving,clock,dance;
      varying vec3 p,n,dye;
      flat varying float layer;

      float rand(vec2 q) {
        vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float seam(vec2 uv,float thick) {
        vec2 line=abs(fract(uv-.5)-.5);
        vec2 w=max(fwidth(uv),vec2(.0001));
        vec2 edge=1.-smoothstep(vec2(thick),vec2(thick)+w*.84,line);
        return max(edge.x,edge.y)*(1.-smoothstep(.07,.36,max(w.x,w.y)));
      }
      float wood(vec2 uv) {
        float grain=uv.x*187.+1.25*sin(5.*uv.x+uv.y*3.)+.68*cos(uv.y*6.);
        float rings=.06*sin(grain)+.03*sin(grain*2.87)+.11*cos(grain*.211);
        return 1.+rings*(1.-smoothstep(.9,5.,fwidth(grain)));
      }
      void main(){
        vec3 normal=normalize(n);
        vec3 view=normalize(cameraPosition-p);
        vec3 ray=reflect(-view,normal);
        vec2 uv=abs(normal.y)>.6?p.xz:vec2(abs(normal.x)>.63?p.z:p.x,p.y);
        vec3 base=dye;
        float smoothness=.03;
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        // Timber, stone, subway tile, woven fabric and hand-laid brick.
        if(layer==1.){
          base*=wood(abs(normal.y)>.6?uv.yx:uv);
          smoothness=.16;
        } else if(layer==2.){
          if(paving==0.){
            vec2 tile=p.xz/vec2(.184,1.5);
            tile.y+=.29*floor(tile.x);
            vec2 cut=abs(fract(tile-.5)-.5)*vec2(.184,1.5);
            float line=1.-smoothstep(.0007,.0018+length(fwidth(p.xz))*.5,min(cut.x,cut.y));
            base*=wood(p.xz)*(.51+.38*rand(floor(tile)))*(1.-line*.41);
            smoothness=.36;
          } else if (paving==2.) {
            vec2 tile=vec2(uv.x-uv.y,uv.x+uv.y)*1.86;
            if (mod(floor(tile.x)+floor(tile.y),2.)<1.)base*=vec3(.067,.074,.09);
            base*=1.-seam(tile,.005)*.22;
            smoothness=.41;
          } else {
            vec2 tile=uv/(paving==1.?1.2:.7);
            base*=(1.-.26*seam(tile,.003))*(.84+.11*rand(floor(tile))+.14*grain);
            smoothness=paving==1.?.13:.31;
          }
        } else if (layer==3.||layer==9.) {
          vec2 tile=uv/vec2(.34,.146);
          tile.x+=mod(floor(tile.y),2.)*.5;
          bool brick=layer==3.;
          base*=.79+.39*rand(floor(tile))+(brick?.29:.07)*grain;
          base=mix(base,brick?vec3(.29,.247,.203):vec3(.19,.18,.154),seam(tile,brick?.021:.007)*.65);
          smoothness=brick?.01:.28;
        } else if (layer==4.) {
          smoothness=.93;
        } else if (layer==5. || layer==12.) {
          smoothness=layer==5.?.51:.8;
        } else if (layer==6.) {
          base*=.96+.13*grain;
        } else if (layer==10.) {
          base*=.90+.082*grain;
        }
        vec2 edge=size.xz-abs(p.xz);
        float wall=min(edge.x,edge.y);
        float upper=size.y-p.y;
        float street=smoothstep(.25*size.z,size.z,p.z);
        float f=1.-max(dot(view,normal),0.);
        vec3 color;
        if(layer==7.)color=base*1.28;
        else {
          vec2 grid=vec2(size.x*.56,size.z*.38);
          vec2 lightXZ=vec2(round(p.x/grid.x)*grid.x,(floor(p.z/grid.y)+.5)*grid.y);
          vec3 offset=vec3(lightXZ.x,size.y-.97,lightXZ.y)-p;
          vec3 incident=normalize(offset);
          float energy=1./(.63+dot(offset,offset));
          float down=max(0.,dot(normal,incident));
          float glow=energy*(.38+down*1.32);
          float cone=exp(-.45*dot(offset.xz,offset.xz));
          float cove=1./(.53+pow(abs(upper-.53),2.)+pow(max(wall,0.),2.));
          float ceiling=1.-smoothstep(.04,.83,abs(upper));
          float service=side==0.?size.z+p.z:size.x-side*p.x;
          float rack=1.-smoothstep(.12,1.,service);
          float shelves=rack*(1.-smoothstep(.02,.32,abs(mod(p.y+.25,.54)-.27)));
          float display=(1.-smoothstep(.01,1.3,abs(p.y-1.94)))*rack;
          vec3 lamp=mix(vec3(1.36,.785,.44),vec3(1.23,.94,.66),warmth);
          lamp=mix(lamp,mix(vec3(1.61,.31,.44),vec3(.48,.69,1.48),smoothstep(-3.,3.,p.x)),neon*.94);
          vec3 indirect=vec3(.65,.634,.676)*(.23+.66*warmth);
          indirect*=.85+.25*normal.y+.09*normal.z;
          vec3 radiance=indirect+lamp*(1.93*glow+.19*cone+.217*cove+.21*display+.269*shelves);
          radiance+=vec3(.69,.79,1.1)*(.07+.69*street)*(.51+max(normal.z,0.))*warmth;
          radiance+=accent*(.14+neon*.26)*cove;
          radiance*=1.-.51*ceiling;
          // Catch the shadow of the soffits, fixture rails and low shelves.
          radiance*=1.-.31*smoothstep(.04,.33,abs(normal.x)+abs(normal.z))*(1.-smoothstep(.19,.76,upper));
          radiance*=1.-.32*(1.-smoothstep(.0,.48,wall))*(1.-smoothstep(0.,.043,p.y));

          float ao= .56+.44*smoothstep(0.,.47,p.y);
          if(normal.y>.64)ao=(.52+.48*smoothstep(0.,.95,wall))*(.81+.19*smoothstep(0.,.19,wall));
          else ao*=.67+.33*smoothstep(.01,.39,upper);
          color=base*radiance*ao;
          float highlight=pow(max(dot(ray,incident),0.),22.)*smoothness;
          vec2 hit=p.xz+ray.xz*(size.y-.91-p.y)/max(.023,ray.y);
          vec2 g=abs(fract(hit/grid+vec2(.5,0.))-.5)*grid;
          float reflection=exp(-1.57*dot(g,g))*smoothstep(.05,.18,ray.y)
            *(1.-smoothstep(0.,1.,max(abs(hit.x)-size.x,abs(hit.y)-size.z)));
          float window=smoothstep(.57,.985,ray.z)*(1.-smoothstep(.08,.52,abs(ray.y)));
          color+=lamp*highlight*(.19+energy*.53);
          color+=lamp*smoothness*(.079+f*.242)*reflection;
          color+=vec3(.42,.59,.87)*window*smoothness*(.32+street)*warmth;
          if(layer==4. || layer==8. || layer==12.){
            // Broad reflected room bands across brushed metal and smoked backbar glass.
            float band=1.-smoothstep(.02,.21,abs(ray.y-.16));
            vec3 environment=mix(vec3(.13,.071,.043),vec3(.69,.78,.91),smoothstep(-.12,.52,ray.y));
            color+=environment*(.15+band*.5+.4*pow(f,3.))*(layer==8.?.49:1.);
            if(layer==8.){
              vec3 mirrorHit=p+ray*min(18.,max(1.,abs(dot(p.xz,normal.xz))*2./max(.22,dot(ray,normal))));
              float v=abs(normal.x)>.5?mirrorHit.z:mirrorHit.x;
              float sky=1.-smoothstep(.4,1.87,abs(mirrorHit.y-1.62));
              float frame=smoothstep(.02,.07,abs(fract(v*.57)-.5));
              color+=vec3(.51,.59,.67)*frame*sky*(.28+.52*warmth);
              color+=lamp*(1.-smoothstep(.02,.19,length(vec2(fract(v*.28)-.5,mirrorHit.y-2.7))));
            }
          }
          if(layer==11.)color+=.24*base;
          if(dance>.5){
            if(layer==13.){
              vec2 m=vec2(atan(normal.z,normal.x),asin(clamp(normal.y,-1.,1.)))*7.;
              m.x+=clock*1.2;
              float intensity=rand(floor(m));
              color=mix(vec3(.26,.19,.57),vec3(.15,.81,1.),intensity)*(.11+intensity*intensity*1.37);
              color+=vec3(.98,.84,.91)*smoothstep(.91,.97,intensity);
              color*=1.-.57*seam(m,.038);
            } else if(layer==14.){
              vec2 q=vec2(p.x*12.,p.y*11.);
              float bar=sin(floor(q.x)*1.49+clock*3.)*.16+.72+sin(clock*3.06-.41*floor(q.x))*.17;
              vec3 hue=mix(vec3(.278,.57,.94),vec3(.96,.164,.71),smoothstep(.59,.92,p.y));
              color=vec3(.033,.019,.052)+hue*step(p.y,bar)*(1.-seam(q,.056));
            } else if(layer==2.){
              float phase=clock*.237;
              vec2 walk=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*p.xz;
              vec2 spot=fract(walk*.486)-.5;
              float falloff=1.-smoothstep(2.5,6.7,length(p.xz));
              vec3 hue=mix(vec3(.066,.46,.96),vec3(.97,.061,.32),rand(floor(walk*.486)));
              color+=hue*exp(-11.*dot(spot,spot))*falloff*.537;
              color+=vec3(.18,.105,.25)*falloff*seam(p.xz/.61,.004);
            }
          }
          color*=1.+.069*grain;
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
}
