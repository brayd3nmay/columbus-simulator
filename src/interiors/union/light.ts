import { MeshLambertMaterial } from 'three'

// Symmetry lets us approximate the hall's repeated light wells, sconces and occlusion
// without attaching a separate point light or shadow map to every lamp.
export function hallMaterial() {
  const material = new MeshLambertMaterial()
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 p = cameraPosition - (vec4(vViewPosition,0.) * viewMatrix).xyz;
      vec3 n = (vec4(normal,0.) * viewMatrix).xyz;
      float x = abs(p.x), z = abs(p.z), y = p.y;
      float bay = mod(z,8.)-4.;
      float level = mod(y+.02,5.25);
      float side = smoothstep(4.6,10.2,x);
      float end = smoothstep(19.,24.,z);
      float overhang = max(side,end);
      float tower = smoothstep(10.4,15.6,y);
      float outer = smoothstep(19.,28.,z);
      vec3 light = vec3(.96,1.,1.08) * (1.-.52*overhang + .26*tower);

      // The tall end windows flood both balcony bridges with daylight.
      light += vec3(.95,1.,1.18) * (outer*.82 + .28*end) * (1.-smoothstep(5.,11.,x));
      light += vec3(1.,.9,.78)*.14 * smoothstep(11.5,15.2,y);
      float contact = 1.-smoothstep(.0,.5,level);
      float recess = smoothstep(3.55,4.62,level) * overhang;
      light *= 1.-.34*contact*(1.-max(n.y,0.))-.35*recess;
      light *= 1.-.55*smoothstep(10.95,11.91,x)*max(n.y,0.);
      light *= 1.-.45*smoothstep(26.6,28.,z)*max(n.y,0.);
      float footing = length(vec2(x-6.14,bay));
      light *= 1.-.57*(1.-smoothstep(.38,1.18,footing))*max(n.y,0.);
      light *= 1.-.43*(1.-smoothstep(.0,.8,abs(x-5.82)))*max(n.y,0.);

      // Sconce bounce on the dressed columns and warm downlights below the galleries.
      vec3 lamp = vec3(x-5.37,y-4.16,bay);
      float pool = .32/(.162 + dot(lamp,lamp));
      light += vec3(1.,.63,.31)*pool;
      vec3 down = vec3(x-8.55,level-4.5,mod(z+1.,2.)-1.);
      light += vec3(1.,.74,.51)*(.19/(.11+dot(down,down)));
      light += vec3(1.,.62,.28)*side*(.66/(.32+pow(abs(level-3.58),2.)))*smoothstep(9.,11.4,x);
      // Reflected daylight on the clerestory and the barrel vault.
      float edge = 1.-smoothstep(0.,3.,abs(x-6.61));
      light += vec3(.34,.48,.66)*edge*smoothstep(12.,16.,y);
      light += vec3(.18,.21,.27)*(1.-smoothstep(0.,3.,abs(bay)))*smoothstep(14.,18.,y);
      // Small burgundy and ivory motifs on the upholstered lounge chairs.
      vec2 uv = vec2((p.x*n.z-p.z*n.x)*11.,level*12.);
      float fade = 1.-smoothstep(.12,.64,length(fwidth(uv)));
      if (diffuseColor.r>5.*diffuseColor.g && level<1.03 && abs(n.y)<.58 && (p.z>-8. || x>4.5 || y>5.25)) {
        uv.x += floor(uv.y)*.5;
        float spot = 1.-smoothstep(.08,.17,length(fract(uv)-.5));
        outgoingLight += vec3(.47,.32,.23)*spot*fade;
      }
      float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      outgoingLight = outgoingLight*light*(.975+.079*grain);
      outgoingLight += vec3(.066,.038,.015)*pool;
      #include <opaque_fragment>
    `
    )
  }
  return material
}

export function ballroomMaterial() {
  const material = new MeshLambertMaterial()
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 p = cameraPosition - (vec4(vViewPosition,0.) * viewMatrix).xyz;
      float x = abs(p.x-25.4), z = p.z, y = p.y-5.25;
      float bay = abs(mod(z+3.6,20.)-10.);
      float edge = 13.2-x;
      float daylight = smoothstep(14.,37.,z);
      float distanceToCove = abs(max(x-11.15,bay-8.9));
      float cove = smoothstep(6.9,9.45,y) * (.66/(.28+distanceToCove*distanceToCove));
      float side = mod(z,8.)-4.;
      vec3 local = vec3(edge-.56,max(abs(y-5.28)-1.,0.),side);
      float sconce = .82/(.35+dot(local,local));
      float fill = .81*(1.-smoothstep(0.,4.,abs(y-7.5)))*(1.-smoothstep(2.,6.7,x));
      float spill = .3+(1.-smoothstep(4.,10.,x))*.58;
      vec3 light = vec3(1.,.78,.60)*(.55+spill+cove+fill+1.6*sconce);
      light += vec3(.72,.87,1.)*daylight;
      light *= .45+.55*smoothstep(0.,.65,y);
      float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      outgoingLight *= light*(.975+.089*grain);
      outgoingLight += vec3(.075,.039,.015)*(sconce+cove);
      #include <opaque_fragment>
    `
    )
  }
  return material
}
