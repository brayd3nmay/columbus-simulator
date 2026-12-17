import { DoubleSide, ShaderMaterial, type MeshLambertMaterial } from 'three'

// The height grid holds the High Street deck. Traffic terminates before
// the covered segment. Inside the portal, intersect the view ray with the
// floor, side walls and ceiling instead of drawing a fixed view on the wall.
export function tunnel(lamps:MeshLambertMaterial) {
  const night={value:0}
  const material=new ShaderMaterial({
    uniforms:{night},side:DoubleSide,
    vertexShader:`
      varying vec3 world;
      varying vec2 section;
      void main(){
        section=uv;
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      varying vec2 section;
      uniform float night;
      float stripe(float x,float w){
        float d=max(.003,fwidth(x)*.6);
        return 1.-smoothstep(w-d,w+d,abs(x));
      }
      void main(){
        bool east=world.x>770.;
        vec2 normal=east?vec2(.98890,-.14856):vec2(-.98817,.15339);
        vec3 ray=world-cameraPosition;
        float depth=max(.01,-dot(ray.xz,normal));
        vec2 slope=vec2(dot(ray.xz,vec2(normal.y,-normal.x))/depth+.395,
                        ray.y/depth+(east?.034:-.034));
        vec2 p=section;
        float ceiling=east?4.55:5.45;
        float wall=slope.x>0.?(east?28.6:22.72):(east?27.64:26.7);
        float tx=((slope.x>0.?wall:-wall)-p.x)/(abs(slope.x)<1.e-5?.00001:slope.x);
        float ty=((slope.y>0.?ceiling:0.)-p.y)/(abs(slope.y)<1.e-5?.00001:slope.y);
        float t=max(0.,min(61.,min(tx,ty)));
        vec2 hit=p+slope*t;
        float x=abs(hit.x),yd=hit.y;
        float light=.065+.38*exp(-t*.23)+.24*exp((t-61.)*.18);
        float day=1.-.91*night;
        vec3 color;
        if(t>=61.){
          color=mix(vec3(.18,.19,.21),vec3(.41,.47,.55),smoothstep(.9,3.,yd))*day;
        }else if(ty<=tx&&slope.y<0.){
          float line=stripe(mod(x-3.74+1.96,3.91)-1.96,.082);
          float dashed=step(8.,mod(t,12.));
          float paint=line*max(dashed,step(18.,x)+step(x,4.2));
          color=mix(vec3(.054,.059,.067),vec3(.54,.55,.53),paint);
          color*=.24+light*day+.09*cos(t*.95)*exp(-.18*abs(wall-x));
        }else if(ty<=tx){
          float rib=stripe(mod(hit.x,1.5)-.75,.205);
          color=mix(vec3(.038,.047,.063),vec3(.093,.107,.124),rib)*(.09+light*day);
          color*=1.-.46*stripe(mod(t,9.)-4.5,.22);
        }else{
          color=vec3(.26,.247,.228)*(.07+day*light)*smoothstep(-.3,1.,yd);
          color*=1.-.43*stripe(mod(t,3.8)-1.9,.037);
          vec2 lamp=vec2(mod(t,6.4)-3.2,yd-ceiling+.56);
          float glow=1./(.22+dot(lamp,lamp));
          color+=vec3(1.,.73,.45)*(.07*glow+2.9*stripe(lamp.x,.25)*stripe(lamp.y,.158));
        }
        // The concrete divider and repeated white bents move in parallax.
        float tc=clamp(-p.x/(abs(slope.x)<.0001?.0001:slope.x),0.,t);
        float pier=clamp(round((tc-5.)/8.)*8.+5.,5.,61.);
        float dx=abs(p.x+slope.x*pier);
        float y=p.y+slope.y*pier;
        float width=.345+smoothstep(ceiling-.94,ceiling-.26,y)*.84;
        if(pier<t&&dx<width){
          color=vec3(.65,.63,.58)*(.055+.23*day*exp(-pier*.07))*(.61+.39*step(.12,dx));
        }
        if(abs(p.x+slope.x*tc)<.45&&p.y+slope.y*tc<.9){
          color=vec3(.31,.32,.33)*(.05+day*(.08+.17*exp(-tc*.16)));
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
  material.onBeforeRender=()=>{night.value=lamps.emissiveIntensity/2.3}
  return material
}
