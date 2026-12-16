import { DoubleSide, ShaderMaterial } from 'three'
import { atmosphere, type Lighting } from './sky'

// One material for the surveyed city. The vertex carries the wall finish,
// masonry fraction and architectural family independently of its floor count.
export function cityMaterial(uniforms:Lighting) {
  return new ShaderMaterial({
    uniforms,side:DoubleSide,
    vertexShader:`
      attribute vec4 facade;
      attribute vec3 shell;
      varying vec4 info;
      varying vec2 grid;
      varying vec3 pos,design,tint;
      varying float level;
      void main(){
        pos=position;
        level=position.y-shell.x;
        grid=uv;
        info=facade;
        design=vec3(mod(shell.y,16.),mod(floor(shell.y/16.),8.),floor(shell.y/128.)/6.);
        float packedColor=shell.z;
        tint=packedColor<0.?vec3(-1.):pow(mod(floor(packedColor/vec3(65536.,256.,1.)),256.)/255.,vec3(2.2));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }
    `,
    fragmentShader:`
      varying vec4 info;
      varying vec2 grid;
      varying vec3 pos,design,tint;
      varying float level;
      uniform vec3 sunDir,sunColor,ambient,horizon,highSky;
      uniform float darkness,dusk;
      uniform sampler2D grain;
      ${atmosphere}
      float hash(vec2 p) {
        vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float band(float x, float width, float aa) {
        return 1.-smoothstep(width-aa,width+aa,abs(x));
      }
      float frame(vec2 p, vec2 w, vec2 aa) {
        return band(p.x,w.x,aa.x)*band(p.y,w.y,aa.y);
      }
      float seam(float u,float w,float aa){
        return band(.5-fract(u+.5),w,aa)*(1.-smoothstep(.09,.36,aa));
      }
      vec3 roof(vec3 light, float distanceToEye){
        if(info.w< -2.5)return vec3(.255,.24,.22)*ambient*.42;
        float seed=info.z;
        bool pitch=info.w< -1.5;
        vec3 tone=tint;
        if(tint.r<0.)tone=pitch?mix(vec3(.085,.086,.094),vec3(.23,.166,.117),seed):
                                 mix(vec3(.17,.16,.159),vec3(.55,.54,.52),seed);
        float detail=1.-smoothstep(85.,400.,distanceToEye);
        float cloudiness=texture2D(grain,pos.xz*.008).r-.5;
        float fine=texture2D(grain,pos.xz*.15).r-.5;
        vec2 p=grid;
        float lines;
        if(pitch){
          vec2 q=p*vec2(1.94,6.05);
          vec2 aa=fwidth(q)*.57+.001;
          q.x+=step(.5,fract(floor(q.y)*.5))*.5;
          lines=seam(q.y,.06,aa.y)+.55*seam(q.x,.018,aa.x);
          fine+=.7*(hash(floor(q))-.5)*(1.-smoothstep(15.,100.,distanceToEye));
        }else{
          vec2 q=p*vec2(.22,.105);
          vec2 aa=fwidth(q)*.55+.001;
          lines=seam(q.y,.006,aa.y)+seam(q.x,.009,aa.x);
        }
        return tone*light*(1.04+.25*cloudiness+.17*fine-.23*detail*lines);
      }
      vec3 boards(float seed){
        float k=fract(seed*6.1);
        if(k<.25)return vec3(.43,.50,.54);
        if(k<.45)return vec3(.33,.39,.335);
        if(k<.68)return vec3(.59,.47,.345);
        if(k<.90)return vec3(.76,.75,.674);
        return vec3(.215,.29,.36);
      }
      vec3 finish(float mat,float seed,vec2 p,float dist){
        if(mat>7.5)mat=level<design.z*info.x?.0:4.;
        vec3 paint=mix(vec3(.187,.048,.03),vec3(.43,.17,.085),seed);
        if(mat>.5)paint=mix(vec3(.30,.255,.21),vec3(.73,.69,.60),seed);
        if(mat>1.5)paint=mix(vec3(.063,.099,.135),vec3(.28,.33,.4),seed);
        if(mat>2.5)paint=mix(vec3(.285,.26,.24),vec3(.53,.52,.485),seed);
        if(mat>3.5)paint=boards(seed);
        if(mat>4.5)paint=mix(vec3(.29,.24,.188),vec3(.73,.67,.54),seed);
        if(mat>5.5)paint=mix(vec3(.164,.187,.213),vec3(.586,.569,.523),seed);
        if(mat>6.5)paint=mix(vec3(.212,.205,.187),vec3(.475,.467,.445),seed);
        if(tint.r>=0.)paint=tint;
        if(dist>160.)return paint;
        float near=1.-smoothstep(55.,155.,dist);
        float mottling=texture2D(grain,p*.042).r-.5;
        paint*=1.+.13*mottling*near;
        if(mat<.5||mat>6.5){
          vec2 wall=p*(mat<.5?vec2(4.55,12.5):vec2(2.46,4.92));
          vec2 aa=.54*fwidth(wall)+.001;
          wall.x+=mod(floor(wall.y),2.)*.5;
          float mortar=max(seam(wall.y,.056,aa.y),seam(wall.x,.02,aa.x));
          float texel=hash(floor(wall));
          paint*=1.+(texel-.5)*.32*(1.-smoothstep(14.,54.,dist));
          paint=mix(paint,vec3(.46,.413,.358),mortar*.56);
        }else if(mat>3.5&&mat<4.5){
          float lap=level*5.6,aa=.54*fwidth(lap)+.001;
          paint*=1.-.37*seam(lap,.061,aa)+.057*(fract(lap)-.5)*near;
        }else if(mat>5.5){
          paint*=1.-.19*seam(p.x*4.5,.1,.5*fwidth(p.x*4.5)+.002);
        }else if(mat<1.5||mat>2.5&&mat<3.5){
          vec2 q=p*vec2(.69,1.52);
          vec2 aa=fwidth(q)*.54+.001;
          q.x+=mod(floor(q.y),2.)*.5;
          paint*=1.-.22*max(seam(q.x,.01,aa.x),seam(q.y,.018,aa.y));
        }
        return paint;
      }
      vec3 wall(vec3 light,vec3 n,vec3 look,float dist) {
        float type=info.y,seed=info.z,h=info.x,kind=design.y;
        vec2 surface=vec2(dot(pos.xz,vec2(n.z,-n.x)),level);
        vec3 paint=finish(design.x,seed,surface,dist);
        float verticalOcclusion=.69+.31*smoothstep(0.,min(8.,h),level);
        if(info.w<.5)return paint*light*verticalOcclusion;
        vec2 cell=floor(grid),uv=fract(grid)-.5;
        vec2 aa=clamp(fwidth(grid)*.56,vec2(.001),vec2(.49));
        float wallAA=max(.007,fwidth(level)*.54);
        float near=1.-smoothstep(36.,180.,dist);
        bool glassWall=type>1.5&&type<2.5;
        bool park=type>2.5&&type<3.5;
        bool utility=type>4.5;
        bool home=kind>.5&&kind<2.5;
        bool historic=kind>.5&&kind<1.5;
        bool shop=kind>3.5&&kind<4.5&&cell.y<.5;
        bool overhead=kind>6.5;
        bool ground=level>0.&&cell.y<.5&&!overhead;
        bool door=ground&&!park&&!utility&&info.w>=2.&&abs(cell.x-floor(info.w*.5))<.25;
        vec2 size=vec2(.219+.064*seed,.27+.05*seed);
        if(home)size=vec2(.181+.052*seed,historic?.293:.231);
        if(historic)uv.y-=.019;
        if(glassWall)size=vec2(.478,overhead?.42:.366+.085*seed);
        if(park)size=vec2(.442,.272);
        if(shop)size=vec2(.42,.348);
        if(door){size=vec2(.231,.381);uv.y+=.119;}
        float moulding=band(level-h+.23,.12,wallAA);
        float foundation=1.-smoothstep(.36-wallAA,.36+wallAA,level);
        float trim=moulding+.42*band(level-h+.45,.042,wallAA);
        vec3 accent=home?vec3(.784,.77,.706):vec3(.645,.606,.544);
        if(glassWall)accent=vec3(.129,.154,.204);
        if(historic)trim+=.32*band(abs(uv.x)-.463,.015,aa.x);
        paint=mix(paint,accent,min(1.,trim)*.72);
        paint=mix(paint,vec3(.29,.267,.239),foundation*.83);
        paint*=1.-.31*band(level-h+.39,.046,wallAA)*near;
        if(historic&&seed>.48&&!door){
          // Painted shutters and a narrow stone sill on older houses.
          float shutter=band(abs(uv.x)-size.x-.095,.059,aa.x)*band(uv.y,size.y+.011,aa.y);
          paint=mix(paint,vec3(.028,.055,.062),shutter*.86);
        }
        bool panel=utility&&kind>5.5&&kind<6.5&&ground&&info.w>=1.&&h>2.35;
        if(panel){
          float top=min(2.45,h-.25);
          float slat=band(uv.x,.392,aa.x)*step(level,top);
          vec3 enamel=mix(vec3(.291,.255,.207),vec3(.716,.683,.621),seed);
          enamel*=1.-.21*seam(level*2.5,.036,fwidth(level)*1.25+.002);
          paint=mix(paint,enamel,slat);
        }
        if(utility||level<.01)return paint*light*verticalOcclusion;
        float border=glassWall?.009:historic?.042:.026;
        float outline=frame(uv,size+border,aa);
        float pane=frame(uv,size,aa);
        float sill=band(uv.x,size.x+.043,aa.x)*band(uv.y+size.y+.026,.018,aa.y);
        if(!glassWall&&!park)paint=mix(paint,accent,.93*max(outline,sill));
        vec3 c=paint*light*verticalOcclusion;
        float storey=cell.y+floor(seed*62.);
        float room=hash(cell+seed*229.);
        vec3 reflected=reflect(-look,n);
        float y=reflected.y+.008*(room-.5);
        vec3 sky=mix(horizon,highSky,smoothstep(.02,.76,y));
        float skyline=texture2D(grain,vec2(reflected.x-reflected.z,y)*.8+seed).r;
        float up=smoothstep(-.04,.24,y+.23*(skyline-.5));
        vec3 glass=mix(vec3(.014,.027,.044),sky*(.29+.17*seed),up);
        glass*=.59+.33*room+.27*float(glassWall);
        glass+=pow(max(dot(reflected,sunDir),0.),80.)*sunColor*.65;
        float grazing=clamp(1.-dot(look,n),0.,1.);
        float bright=step(.73-(glassWall?.064:.0),room);
        float shade=hash(cell+vec2(seed,13.));
        vec3 lamp=mix(vec3(1.,.442,.137),vec3(1.,.825,.55),shade);
        if(glassWall&&seed>.45)lamp=mix(lamp,vec3(.47,.697,1.),.69);
        float occupied=bright*(.32+.72*hash(cell+seed*5.));
        float soft=smoothstep(.26,.85,max(aa.x,aa.y)*2.);
        occupied=mix(occupied,.239,soft*.72);
        if(near>.002&&!park){
          // Recessed jambs, half-drawn blinds, and a second light plane
          // move relative to the glazing as the viewer walks past a window.
          vec2 depth=vec2(dot(look.xz,vec2(n.z,-n.x)),look.y)/max(.14,dot(look,n));
          vec2 inner=uv-depth*.044;
          float reveal=1.-frame(inner,size,aa);
          vec2 roomUV=uv-depth*.47;
          float overheadLight=frame(roomUV-vec2(0.,.146),vec2(.093,.009),aa);
          float blind=smoothstep(.105+.235*shade-aa.y,.105+.235*shade+aa.y,inner.y);
          if(room<.34)blind=1.;
          blind*=1.-.33*seam(uv.y*21.,.11,aa.y*21.);
          if(!door)glass=mix(glass,vec3(.266,.265,.219)*light,blind*.62*near);
          occupied*=(1.-blind*.73*near);
          glass+=lamp*bright*overheadLight*near*(.23+.84*darkness);
          glass=mix(glass,paint*light*.41,reveal*near*.8);
          occupied*=1.-reveal*near;
        }
        glass+=lamp*occupied*darkness*darkness;
        glass+=sky*(.05*grazing*grazing);
        float divider=band(uv.x,glassWall?.008:.011,aa.x);
        divider=max(divider,band(uv.y-(home?0.:.092),.012,aa.y));
        if(historic)divider=max(divider,.66*band(abs(uv.y)-.134,.006,aa.y));
        if(park){
          glass=vec3(.024,.025,.026)*(.78+.24*room);
          glass+=vec3(.63,.483,.344)*darkness*band(uv.y-.17,.015,aa.y)*band(uv.x,.144,aa.x);
          divider=0.;
        }
        glass=mix(glass,accent*light*(home?.57:.20),divider*.84*near);
        if(door&&home){
          float panelMask=1.-frame(uv-vec2(0.,.15),vec2(.134,.141),aa);
          glass=mix(glass,mix(vec3(.116,.03,.014),vec3(.026,.058,.086),seed)*light,panelMask*.89);
          glass+=vec3(.78,.564,.188)*frame(uv-vec2(.161,-.046),vec2(.009,.021),aa);
        }
        c=mix(c,glass,pane);
        c+=vec3(.093,.044,.015)*darkness*exp(-level*.36)*(.5+.48*cos(surface.x*.8));
        return c;
      }
      void main(){
        vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
        vec3 ray=cameraPosition-pos;
        float dist=length(ray);
        vec3 sun=sunColor*max(dot(n,sunDir),0.)*(.91-.40*darkness);
        vec3 light=ambient*(.62+.17*n.y)+sun;
        vec3 c=info.w<-.5?roof(light,dist):wall(light,n,ray/max(.01,dist),dist);
        gl_FragColor=vec4(fogged(c,dist),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
