import type { Lighting } from '../../sky.ts'
import { facadeMaterial } from '../downtown/facades.ts'

// Build on the downtown lighting, noise atlas and office window shader. For
// angled walls and steep roofs, project along the true face tangent in metres.
export function churchMaterial(lighting?:Lighting) {
  const material=facadeMaterial(lighting)
  const prepare=material.onBeforeCompile
  material.customProgramCacheKey=()=> 'Columbus church masonry v1'
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer)
    const varying='varying vec3 vCourses;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float run=max(length(normal.xz),.01);
      vCourses=vec3(dot(position.xz,vec2(-normal.z,normal.x))/run,position.y/run,normal.y);
    `)
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <lights_phong_fragment>',`
      vec2 metres = vCourses.xy;
      float finish = -vOpenings.x;
      if(finish > 16.0) {
        // Individually coloured leaded glass. Fade towards the mean transmitted
        // colour once an eye pixel spans the whole diamond.
        vec2 q=vec2(metres.x*3.0+metres.y*2.45,metres.y*2.45-metres.x*3.0);
        vec2 fw=max(fwidth(q),vec2(.001));
        float visibility=1.0-smoothstep(.35,1.18,max(fw.x,fw.y));
        vec2 border=abs(fract(q+.5)-.5);
        vec2 pen=smoothstep(vec2(.006),fw*.69+.038,border);
        float glass=mix(.91,pen.x*pen.y,visibility);
        float shade=texture2D(townGrain,(floor(q)+.5)/256.).r;
        vec3 pane=mix(vec3(.07,.178,.27),vec3(.16,.34,.48),shade);
        if(shade>.91)pane=shade>.957?vec3(.74,.28,.115):vec3(.43,.092,.059);
        pane=mix(vec3(.169,.212,.26),pane,visibility);
        diffuseColor.rgb=pane*.36*(.23+.77*glass);
        specularStrength=.26;
        totalEmissiveRadiance=glass*mix(vec3(.008,.013,.024),pane*vec3(1.79,1.14,.91),night);
      } else if(finish > 1.0) {
        // Recessed joints in running bond. Mottled ashlar and clay brick use
        // their own dimensions and mortar tones.
        bool clay=finish>6.0;
        vec2 q=metres*(clay?vec2(4.55,11.3):vec2(finish*.58,finish*1.12));
        vec2 fw=max(fwidth(q),vec2(.001));
        q.x+=.5*mod(floor(q.y),2.);
        float texel=max(fw.x,fw.y);
        vec2 seam=abs(fract(q+.5)-.5);
        vec2 width=clay?vec2(.022,.056):vec2(.012,.027);
        vec2 joint=1.0-smoothstep(width*.5,width+fw*.68,seam);
        joint*=1.0-smoothstep(.12,.78,fw);
        float randomStone=texture2D(townGrain,(floor(q)+.5)/256.).r;
        float stipple=texture2D(townGrain,metres*.084).r;
        float weather=texture2D(townGrain,metres*vec2(.006,.002)).r;
        float value=.73+.27*weather+.24*stipple+(.48*randomStone-.24)*(1.-smoothstep(.38,.93,texel));
        vec3 color=vColor.rgb*value;
        float grout=max(joint.x,joint.y);
        color=mix(color,clay?vec3(.51,.42,.33):vec3(.08,.055,.044),grout*.38);
        color*=1.-.18*joint.y*step(fract(q.y),.5);
        diffuseColor.rgb=color*(.68+.32*smoothstep(-1.,16.,vStone.z));
      } else if(finish==0.0 && vCourses.z>.038 && vCourses.z<.998){
        vec2 q=metres*vec2(3.03,5.52);
        vec2 fw=max(fwidth(q),vec2(.001));
        q.x+=.5*mod(floor(q.y),2.);
        float fade=1.-smoothstep(.19,.86,max(fw.x,fw.y));
        float variation=texture2D(townGrain,(floor(q)+.5)/256.).r;
        vec2 line=abs(fract(q+.5)-.5);
        float course=smoothstep(.007,.075+fw.y*.54,line.y)*smoothstep(.007,.03+fw.x*.54,line.x);
        float slate=1.+(.27*(variation-.5)-.28*(1.-course))*fade;
        float stain=texture2D(townGrain,metres*vec2(.037,.009)).r;
        diffuseColor.rgb=vColor.rgb*slate*(.83+.31*stain);
        specularStrength=.119;
      }
      #include <lights_phong_fragment>
    `)
  }
  return material
}
