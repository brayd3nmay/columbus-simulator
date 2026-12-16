import * as T from 'three'

function positions(m:T.MeshLambertMaterial,name:string,pattern:string) {
  m.customProgramCacheKey=()=>name
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 northPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n northPosition = position;')
    shader.fragmentShader=`
      varying vec3 northPosition;
      float tileNoise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
    `+shader.fragmentShader.replace('#include <opaque_fragment>',pattern+'\n#include <opaque_fragment>')
  }
}

// Approximate the opposite side of the quad in the glass. One common
// projection spans every floor. This avoids a tiled horizon across tall
// atria and keeps the highlights moving with the camera at street level.
export function glazing(m:T.MeshLambertMaterial) {
  positions(m,'north-quad-glass',`
    vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
    vec3 sight=normalize(northPosition-cameraPosition);
    vec3 r=reflect(sight,n);
    vec3 across=vec3(n.z,0.,-n.x);
    float depth=clamp(34./max(abs(dot(n,r)),.18),34.,98.);
    vec2 q=vec2(dot(northPosition+r*depth,across),northPosition.y+r.y*depth-20.);
    float wing=floor(q.x/26.);
    float height=12.+tileNoise(vec2(wing,33.))*17.;
    float above=smoothstep(height-.7,height+.7,q.y);
    vec2 grid=fract(q*vec2(.286,.317));
    float aperture=step(.26,grid.x)*step(.32,grid.y);
    vec3 building=mix(vec3(.132,.069,.048),vec3(.034,.071,.097),aperture);
    float rough=tileNoise(floor(q*vec2(1.,.81)));
    float crown=6.6+2.06*sin(q.x*.48)+rough*2.4;
    building=mix(building,vec3(.047,.078,.028)*(.54+rough),1.-smoothstep(crown-.85,crown+.25,q.y));
    vec3 sky=mix(vec3(.41,.58,.73),vec3(.064,.246,.543),smoothstep(.22,.86,r.y));
    vec3 reflected=mix(building,sky,above);
    float row=floor((1.-vMapUv.y)*8.);
    float curtain=1.-step(.45,abs(row-6.));
    float deep=step(1.5,row)*(1.-step(4.,row))+step(6.5,row);
    float mask=smoothstep(.025,.055,abs(fract(vMapUv.x*8.)-.5));
    float blend=.282+.15*curtain+.078*pow(max(0.,1.-abs(dot(n,sight))),2.);
    float daytime=max(0.,1.-emissive.r);
    blend*=.83+.17*tileNoise(floor(vMapUv*vec2(8.)));
    outgoingLight+=reflected*daytime*blend*(.49+.51*mask)*(1.-.67*deep);
  `)
  return m
}

export function pavers(){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  m.polygonOffset=true; m.polygonOffsetUnits=-1; m.polygonOffsetFactor=-1
  positions(m,'north-campus-plaza',`
    vec2 p=northPosition.xz;
    float fine=tileNoise(floor(p*72.));
    if(vColor.g>vColor.r){
      // Town Square lawn cutouts follow the centerlines of the three
      // paths passing through the turf, including the Woodruff spur.
      float a=abs(p.x+79.4-(p.y+2205.2)*.13939);
      float b=abs(p.x+58.7+(p.y+2184.8)*.72361)*.81;
      float c=abs(p.y+2128.4-(p.x+96.5)*.59076)*.861;
      if(min(a,min(b,c))<1.181)discard;
      float strips=.95+.05*sin(p.x*.77-.112*p.y);
      float fleck=tileNoise(floor(p*vec2(21.,29.)));
      float alias=1.-smoothstep(.025,.24,length(fwidth(p)));
      float slow=sin(p.x*.443)*cos(p.y*.89)+.37*cos(p.x*2.4+p.y*1.23);
      outgoingLight*=strips*(.98+alias*(.24*fleck+.23*fine-.235)+.065*slow);
    }else{
      vec2 uv=vec2(dot(p,vec2(.9984,.056)),dot(p,vec2(-.056,.9984)))*vec2(4.69,9.38);
      uv.x+=.5*mod(floor(uv.y),2.);
      vec2 seam=smoothstep(vec2(.449,.391),vec2(.489,.495),abs(fract(uv)-.5));
      float fade=1.-smoothstep(.27,1.21,length(fwidth(uv)));
      outgoingLight*=1.+.17*(fine-.5)+fade*(.39*(tileNoise(floor(uv))-.5)-.34*max(seam.x,seam.y));
    }
  `)
  return m
}

export function detailPaint(){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  positions(m,'north-campus-details',`
    if(vColor.g>vColor.r*1.55 && vColor.g>vColor.b*2.1){
      vec3 p=northPosition*vec3(28.,35.,29.);
      p+=vec3(sin(3.1*p.z),sin(2.2*p.x),sin(1.7*p.y))*.42;
      vec3 a=floor(p),b=floor(p*.33);
      float leaf=tileNoise(a.xy+a.z*vec2(.73,.17));
      float branch=tileNoise(b.xy+b.z*vec2(.34,.83));
      float fade=1.-smoothstep(1.,3.,length(fwidth(p)));
      outgoingLight*=1.+fade*(leaf-.5)*1.14+(branch-.5)*.71;
    }
  `)
  return m
}

// A white membrane and older gravel and slate roofs are especially visible
// from orbit. Restrict seams to upward-facing, nearly horizontal surfaces.
export function roofFinish(){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  positions(m,'north-campus-roofing',`
    vec3 roofNormal=(vec4(normal,0.)*viewMatrix).xyz;
    if(roofNormal.y>.94 && northPosition.y>19. && vColor.g>.20 && abs(vColor.g-vColor.r)<.18){
      vec2 p=northPosition.xz;
      vec2 st=vec2(dot(p,vec2(.9984,.056)),dot(p,vec2(-.056,.9984)));
      float dust=tileNoise(floor(st*13.));
      float fade=1.-smoothstep(.19,1.29,length(fwidth(st)));
      st/=vec2(3.08,10.7);
      st.y+=.5*mod(floor(st.x),2.);
      vec2 joint=smoothstep(vec2(.483,.49),vec2(.496,.497),abs(fract(st)-.5));
      float band=.905+.082*tileNoise(floor(st));
      outgoingLight*=band+fade*((dust-.5)*.152-.29*max(joint.x,joint.y));
    }else if(roofNormal.y>.18&&roofNormal.y<.92&&northPosition.y>25.&&abs(vColor.g-vColor.r)<.04){
      vec2 st=vec2(dot(northPosition.xz,normalize(vec2(roofNormal.z,-roofNormal.x)))*3.4,northPosition.y*7.);
      float fade=1.-smoothstep(.35,1.25,length(fwidth(st)));
      st.x+=.5*mod(floor(st.y),2.);
      float grain=tileNoise(floor(st));
      outgoingLight*=1.+fade*((grain-.5)*.47-.24*(1.-smoothstep(0.,.16,fract(st.y))));
    }
  `)
  return m
}
