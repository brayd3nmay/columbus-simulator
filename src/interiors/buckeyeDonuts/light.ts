import { Color, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { Room } from '../shop/room'
import type { Interior } from '../types'

// Reflections are evaluated against the actual window and panel positions.
// This keeps the angled pastry glass legible without a second scene pass.
const highlights = `
  float rect(vec2 pos,vec2 halfspan,float blur){
    vec2 mask=1.-smoothstep(halfspan-vec2(blur),halfspan+vec2(blur),abs(pos));
    return mask.x*mask.y;
  }
  float pane(vec3 p,vec3 ray,float blur){
    vec2 hit=p.xy+ray.xy*(4.25-p.z)/max(.02,ray.z);
    float glazed=rect(hit-vec2(1.96,1.67),vec2(2.15,.9),blur)
      +rect(hit-vec2(-3.215,1.67),vec2(.47,.9),blur)
      +rect(hit-vec2(-1.50,1.16),vec2(.5,1.03),blur);
    glazed*=1.-.91*rect(hit-vec2(1.29,1.67),vec2(.045,.99),blur);
    glazed*=1.-.91*rect(hit-vec2(2.57,1.67),vec2(.045,.99),blur);
    glazed*=1.-.4*rect(hit-vec2(1.96,.978),vec2(6.,.056),blur);
    float side=rect(vec2(p.z,p.y)+ray.zy*(-4.17-p.x)/min(-.02,ray.x)-vec2(1.42,1.68),vec2(2.34,.92),blur);
    float angle=smoothstep(.01,.27,ray.z);
    return max(glazed*angle,side*smoothstep(.02,.34,-ray.x));
  }
  float panels(vec3 p,vec3 ray,float blur){
    vec2 hit=p.xz+ray.xz*(2.86-p.y)/max(.02,ray.y);
    float light=rect(hit-vec2(.6,-1.23),vec2(.29,1.2),blur)+rect(hit-vec2(3.,-1.23),vec2(.29,1.2),blur);
    vec2 spot=(fract(hit/1.2)-.5)*1.2;
    light+=1.-smoothstep(.073,.093+blur,length(spot));
    return light*smoothstep(.02,.2,ray.y)*rect(hit,vec2(4.15,4.15),.35);
  }
`

export function glass(r: Room) {
  const sheet = new PlaneGeometry()
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
    uniforms: { shopGlassNight: { value: 0 } },
    vertexShader: `
      varying vec3 p,n;
      void main(){
        n=normalize(mat3(modelMatrix)*normal);
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:
      highlights +
      `
      uniform float shopGlassNight;
      varying vec3 p,n;
      void main(){
        vec3 view=normalize(cameraPosition-p);
        vec3 ray=reflect(-view,normalize(n));
        float f=pow(max(0.,1.-abs(dot(view,normalize(n)))),3.);
        float window=pane(p,ray,.052)*(1.-.89*shopGlassNight);
        float light=panels(p,ray,.041);
        float ceiling=smoothstep(.1,.84,ray.y);
        float intensity=.039+.328*window+.12*light+.24*f;
        vec3 tint=mix(vec3(.17,.235,.24),vec3(.849,.91,.99),min(1.,window+.41*ceiling+light));
        // Mirror the pastry rack and menu colors across the glass top, with
        // contact shadows for the hardware that rests directly on it.
        if(n.y>.9){
          vec2 hit=p.xy+ray.xy*(-1.042-p.z)/min(-.03,ray.z);
          float rack=rect(hit-vec2(-1.803,1.008),vec2(.942,.592),.137);
          float menu=rect(hit-vec2(-1.803,2.271),vec2(.941,.639),.095);
          float red=rect(hit-vec2(-3.412,2.253),vec2(.682,.578),.079);
          float bands=sin(hit.y*31.3)*.5+.5;
          tint=mix(tint,vec3(.58,.086,.069),red);
          tint=mix(tint,vec3(.85,.49,.38),menu);
          tint=mix(tint,vec3(.96,.147,.102)*(.51+.48*bands),rack);
          intensity+=rack*.272+.185*menu+.133*red;
          intensity+=.14*rect(p.xz-vec2(-2.427,.524),vec2(1.576,.339),.091);
        }
        gl_FragColor=vec4(tint,intensity);
        #include <colorspace_fragment>
      }`,
  })
  return (x: number, y: number, z: number, w: number, h: number, yaw = 0, pitch = 0) => {
    const pose = r.transform(x, y, z, w, h, 1)
    pose.rotateY(yaw)
    pose.rotateX(pitch)
    const pane = new Mesh(sheet, material)
    pane.position.copy(pose.position)
    pane.quaternion.copy(pose.quaternion)
    pane.scale.copy(pose.scale)
    r.scene.add(pane)
  }
}

export function lighting(interior: Interior, night: { value: number }) {
  const { scene, update } = interior
  const dusk = { value: 0 }
  const sky = new Color()
  const directionColors = [new Color(0xd3eeff), new Color(0xff9c6b), new Color(0x263451)]
  scene.background = sky
  let phase = -1
  interior.update = (dt, x, z, time = 'Day') => {
    update?.(dt, x, z)
    const target = time === 'Night' ? 2 : time === 'Sunset' ? 1 : 0
    if (phase < 0 || Math.abs(phase - target) < 0.001) phase = target
    else phase += (target - phase) * (1 - Math.exp(-dt * 3.6))
    const a = Math.min(phase, 1),
      b = Math.max(phase - 1, 0)
    dusk.value = a - b
    night.value = 0.42 * a + 0.58 * b
    sky.copy(directionColors[0]).lerp(directionColors[1], a).lerp(directionColors[2], b)
  }
  sky.copy(directionColors[0])
  // Reuse Room's instanced transforms, color attribute and print atlas.
  const fragmentShader =
    highlights +
    `
   uniform float night,dusk;
   varying vec3 p,n,dye;
   flat varying float layer;
   float hash(vec2 v){
     vec3 a=fract(v.xyx*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
   }
   float seam(vec2 uv,float size){
     vec2 d=abs(fract(uv-.5)-.5);
     vec2 w=max(fwidth(uv),vec2(.0001));
     vec2 line=1.-smoothstep(vec2(size),vec2(size)+w*.66,d);
     return max(line.x,line.y)*(1.-smoothstep(.051,.36,max(w.x,w.y)));
   }
   float nearEdge(vec2 p,vec2 center,vec2 span,float width){
     return 1.-smoothstep(.0,width,length(max(abs(p-center)-span,vec2(0.))));
   }
   void main(){
    vec3 normal=normalize(n);
    vec3 view=normalize(cameraPosition-p);
    vec3 ray=reflect(-view,normal);
    float f=clamp(1.-dot(normal,view),0.,1.);
    vec2 uv=abs(normal.y)>.63?p.xz:vec2(abs(normal.x)>.63?p.z:p.x,p.y);
    vec3 base=dye;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
    float gloss=.036;
    float grain=.042;
    float metal=0.;
    float enamel=0.;
    bool exterior=p.y<-.07||p.x<-4.51||p.z>4.59;
    if(layer==1.){
      float streak=uv.y*518.+.35*sin(uv.x*7.+uv.y*54.);
      base*=1.+.08*sin(streak)+.11*sin(streak*.146);
      gloss=.145;
    }else if(layer==2.){
      vec2 tile=vec2(uv.x+uv.y,uv.x-uv.y)*3.44;
      vec2 q=floor(tile);
      base*=.87+.14*hash(q)+.08*noise;
      base*=1.-.76*seam(tile,.009);
      gloss=.22;
    }else if(layer==3.){
      vec2 tile=uv/vec2(.219,.076);
      tile.x+=.5*mod(floor(tile.y),2.);
      base*=.62+.607*hash(floor(tile))+.29*noise;
      base=mix(base,vec3(.21,.175,.142),seam(tile,.042)*.73);
    }else if(layer==4.||layer==8.||layer==22.){
      gloss=layer==22.?.93:.76;
      metal=layer==22.?1.:.73;
    }else if(layer==5.||layer==12.||layer==21.||layer==25.){
      gloss=layer==25.?.36:layer==21.?.72:.42;
      enamel=layer==21.?1.:.58;
    }else if(layer==9.){
      vec2 tile=uv/vec2(.206,.153);
      base*=1.-seam(tile,.009)*.4;
      gloss=.29;
    }else if(layer==20.){
      base*=1.-seam(uv/vec2(.61,1.22),.0018)*.16;
    }else if(layer==23.){
      vec2 tile=uv/.6;
      tile.x+=.5;
      base*=.94+.086*hash(floor(tile))+.07*noise;
      base=mix(base,vec3(.026,.022,.023),seam(tile,.011));
    }else if(layer==24.){
      base*=1.-.26*seam(uv/1.69,.001);
    }
    vec3 color;
    if(layer==7.) color=base*1.33;
    else if(exterior){
      float sun=.825+.69*normal.y+.16*normal.x-.13*normal.z;
      float leaf=sin(p.x*.94+p.z)*cos(p.z*1.32-p.y)*.194+hash(floor(uv*6.2))*.063;
      float fog=smoothstep(5.,61.,length(p.xz));
      vec3 tint=mix(vec3(1.07,1.09,1.1),vec3(.072,.097,.178),night)+vec3(.32,.055,.012)*dusk;
      vec3 haze=mix(vec3(.66,.77,.92),vec3(.034,.066,.12),night)+vec3(.26,.023,.011)*dusk;
      vec3 outside=base*tint*max(.1,sun+leaf);
      if(layer==6.){
        vec2 cluster=vec2(p.x-.318*p.z,p.y+.18*p.z);
        float twig=hash(floor(cluster*4.1));
        float fleck=hash(floor(vec2(p.y-p.x,p.z-p.y)*13.9));
        float shadow=.41+.743*twig+.46*fleck-.14*normal.z;
        outside*=shadow;
        outside+=vec3(.069,.075,.009)*smoothstep(1.14,1.61,shadow)*(1.-night);
      }
      if(layer==12.){
        float light=hash(floor(vec2(uv.x/2.83,uv.y/3.87)));
        outside+=vec3(1.,.65,.32)*night*step(.62,light)*(.49+.45*light);
      }else if(layer==24.||p.y<.06){
        float nearShop=rect(p.xz-vec2(.0,5.33),vec2(3.96,1.66),1.17);
        outside+=base*(.39*vec3(1.19,.66,.37)*nearShop+.17*smoothstep(.13,1.,abs(sin(.342*p.x))))*night;
      }
      color=mix(outside,haze,fog*.29);
    }else{
      float fromFront=4.25-p.z;
      float fromLeft=4.17+p.x;
      float upper=2.88-p.y;
      float wall=min(4.17-abs(p.x),4.28-abs(p.z));
      vec3 incident=normalize(vec3(.14,1.,.46));
      vec3 light=vec3(.473,.414,.382)*(.944+.315*normal.y+.136*normal.z);
      light+=vec3(.247,.251,.26)*max(0.,dot(incident,normal));
      float front=exp(-max(fromFront,0.)*.435);
      float side=exp(-max(fromLeft,0.)*.67)*smoothstep(-1.54,.84,p.z);
      
      float daylight=front*(.57+.94*max(0.,normal.z))+side*(.64+.87*max(0.,-normal.x));
      light*=1.-.29*night;
      light+=vec3(.423,.526,.782)*daylight*(1.-.93*night);
      light+=vec3(.566,.185,.048)*daylight*dusk;
      vec2 d=vec2(abs(p.x-1.8)-1.2,max(abs(p.z+1.23)-1.2,0.));
      float direct=1./(.55+dot(d,d)+.74*upper*upper);
      light+=vec3(.85,.9,1.)*(.198+.37*max(0.,normal.y))*direct;
      vec2 focus=mod(p.xz,1.2)-.6;
      float wash=1./(.56+upper*upper+dot(focus,focus));
      light+=vec3(.91,.80,.67)*wash*(.14+.326*max(0.,normal.y));
      vec2 lamp=vec2(p.x-1.87,p.y-1.92);
      lamp.x-=round(lamp.x/1.48)*1.48;
      float lamps=.27/(.33+dot(lamp,lamp)+pow(abs(p.z-3.93),2.))*smoothstep(-.4,.4,p.x);
      light+=vec3(1.,.657,.356)*lamps*(.54+night);
      vec2 neonOffset=p.xy-vec2(1.92,1.92);
      light+=vec3(.31,.034,.12)*exp(-dot(neonOffset,neonOffset))*exp(-max(0.,fromFront))*night;
      float overhang=smoothstep(-1.57,-.34,p.z)*(1.-smoothstep(-.02,.38,p.z));
      light*=1.-.23*overhang*smoothstep(.49,1.06,p.x);
      float kitchen=smoothstep(-.91,.068,p.x)*(1.-smoothstep(-2.37,-1.19,p.z));
      light*=1.-.376*kitchen;
      float display=rect(p.xy-vec2(-1.81,1.27),vec2(.948,.56),.32)*exp(-2.*abs(p.z+1.065));
      light+=vec3(.851,.323,.19)*display;
      float box=rect(p.xy-vec2(-2.286,.699),vec2(1.57,.34),.06)*exp(-1.63*abs(p.z-.707));
      light+=vec3(.344,.267,.193)*box;
      float spot=mod(p.x+.703,.685)-.342;
      light+=vec3(.49,.282,.117)*exp(-spot*spot*23.-pow(abs(p.y-2.529),2.)*3.6-pow(abs(p.z+1.141),2.)*4.6)
          *smoothstep(-.75,-.26,p.x)*(1.-smoothstep(2.71,3.4,p.x));
      light+=vec3(.35,.167,.096)*smoothstep(.5,1.6,p.x)*(1.-smoothstep(.18,1.,abs(p.z+1.366)))
       *(1.-smoothstep(.02,.69,abs(p.y-1.76)));
      light+=vec3(.068,.009,.008)*(1.-smoothstep(.08,1.25,wall));
      float ao=.54+.46*smoothstep(.0,.45,p.y);
      // Contact darkness along the pastry tray dividers and equipment.
      if(layer==25.&&normal.y>.4){
        if(p.z<0.){
          ao*=.73;
          light*=vec3(1.01,.724,.566);
        }else{
          float edge=abs(fract((p.x+2.427)/.38475-.5)-.5);
          ao*=.725+.176*smoothstep(.02,.19,edge);
        }
      }
      if(p.x<-.77&&p.y<1.083&&p.z<1.17&&p.z>0.){
        ao*=1.-.35*rect(p.xz-vec2(-2.427,.539),vec2(1.59,.479),.073)
             *(1.-smoothstep(.051,.212,abs(p.y-.892)));
      }
      if(layer==26.){
        vec2 q=p.zy-vec2(2.38,1.8);
        float warmth=exp(-dot(q,q));
        light=vec3(1.21,.75,.36)*(.66+.41*warmth);
        base*=.965+.097*cos(uv.x*64.);
        for(int i=0;i<2;i++){
          vec2 hit=q+ray.zy*1.875-vec2(float(i)*.36-.226,.152);
          base+=vec3(.876,.671,.425)*exp(-dot(hit,hit)*102.);
        }
        gloss=.206;
      }
      float arch=abs(p.x+.53)-.131;
      float edgeFall=1.-smoothstep(.0,.39,max(abs(arch),abs(upper)));
      ao*=1.-.41*edgeFall;
      if(abs(normal.x)>.72){
        float bracket=1.-smoothstep(.03,.24,abs(p.y-2.2));
        ao*=1.-.191*bracket*(1.-smoothstep(.1,.31,arch));
      }
      if(normal.y>.62){
        ao*=.77+.23*smoothstep(.015,.52,wall);
        if(layer==2.){
          float cover=nearEdge(p.xz,vec2(-2.32,.55),vec2(1.47,.395),.45)
            +nearEdge(p.xz,vec2(.52,-1.),vec2(1.05,1.82),.53)
            +nearEdge(p.xz,vec2(3.98,-1.31),vec2(.2,2.55),.55)
            +nearEdge(p.xz,vec2(2.04,4.04),vec2(2.,.21),.43);
          ao*=1.-.59*min(1.,cover);
          float sun=rect(p.xz-vec2(-2.21,1.27),vec2(1.85,2.33),.14);
          float split=1.-smoothstep(.08,.2,abs(mod(p.z+.48*p.x,1.52)-.76));
          light+=vec3(.42,.344,.213)*sun*(1.-.73*split)*(1.-night);
        }
      }else ao*=.68+.32*smoothstep(0.,.37,upper);
      if(normal.y<-.63)ao*=.83+.17*smoothstep(.02,.52,wall);
      if(layer==23.)ao=.89+.11*smoothstep(.04,.47,wall);
      color=base*light*ao;
      if(gloss>.06){
        float reflection=pane(p,ray,layer==2.?.39:.091);
        float fixture=panels(p,ray,layer==2.?.17:.043);
        float edge=pow(f,3.);
        vec3 windowTint=mix(vec3(.83,.90,1.),vec3(.091,.09,.18),night)+vec3(.48,.12,.018)*dusk;
        color+=windowTint*reflection*gloss*(.14+.376*edge);
        color+=vec3(1.,.93,.81)*fixture*gloss*(.29+.49*edge);
        color+=vec3(1.,.92,.74)*pow(max(0.,dot(ray,incident)),34.)*enamel*.179;
        if(metal>0.){
          vec3 env=mix(vec3(.093,.069,.047),vec3(.7,.765,.87),smoothstep(-.163,.373,ray.y));
          float stripe=exp(-abs(ray.y-.116)*37.)*.67+exp(-abs(ray.y+.196)*34.)*.37;
          vec3 chrome=base*(.218+.043*noise)+env*(.39+.35*edge)+stripe;
          float roomBand=.5+.5*cos(atan(ray.x,ray.z)*3.);
          chrome+=vec3(.29,.34,.44)*pow(roomBand,4.)*(.45+.41*edge);
          chrome+=vec3(.21,.07,.047)*exp(-abs(ray.y-.32)*7.);
          chrome+=vec3(.284,.296,.359)*(fixture+reflection);
          chrome*=1.-.47*(1.-smoothstep(.047,.114,abs(ray.y+.046)));
          color=mix(color,chrome,metal);
        }
      }
      if(layer==11.)color+=.06*base;
    }
    gl_FragColor=vec4(color*(1.+grain*noise),1.);
    #include <colorspace_fragment>
   }
  `
  scene.traverse((obj) => {
    if (!(obj instanceof Mesh) || !(obj.material instanceof ShaderMaterial)) return
    if (obj.material.uniforms.shopGlassNight) obj.material.uniforms.shopGlassNight = night
    if (obj.geometry.getAttribute('surface')) {
      obj.material.uniforms.night = night
      obj.material.uniforms.dusk = dusk
      obj.material.fragmentShader = fragmentShader
    }
  })
}
