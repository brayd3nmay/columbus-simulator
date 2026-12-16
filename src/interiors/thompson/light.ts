export const finish = {
  paint: 0, oak: 1, floor: 2, books: 3, luminous: 4, brass: 5,
  glass: 6, halo: 7, clock: 8, tile: 9, title: 10, stacks: 11, buckeye: 12, outside: 13, leaves: 14,
  east: 15, route: 16, gallery: 17, circulation: 18, prints: 19,
}

// A shared world-space lighting model for all instanced batches. Window mullions
// project onto the reading desks and parquet in the same coordinates.
export const vertexShader = /* glsl */ `
attribute vec4 tile;
uniform int style;
varying vec3 tint;
varying vec3 world;
varying vec3 face;
varying vec2 tex;
void main(){
  tint = instanceColor;
  tex = uv * tile.xy + tile.zw;
  mat4 m = modelMatrix * instanceMatrix;
  world = (m * vec4(position,1.)).xyz;
  mat3 r = mat3(m);
  face = normalize(r * (normal / vec3(dot(r[0],r[0]),dot(r[1],r[1]),dot(r[2],r[2]))));
  if (style == ${finish.halo}) {
    // Radial lens glow always faces the observer.
    gl_Position = projectionMatrix * (viewMatrix * m[3] + vec4(position.xy * vec2(length(r[0]),length(r[1])),0.,0.));
  } else gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
}
`

export const fragmentShader = /* glsl */ `
uniform sampler2D pattern;
uniform sampler2D ao;
uniform sampler2D lobbyAO;
uniform int style;
varying vec3 tint;
varying vec3 world;
varying vec3 face;
varying vec2 tex;
float penumbra(float v, float radius, float softness) {
  return 1.-smoothstep(radius-softness, radius+softness,abs(v));
}
float hash21(vec2 p){
  return fract(52.982 * fract(dot(p,vec2(.06711056,.00583715))));
}
float sunshine(vec3 p){
  float reach = 8.-p.x;
  vec2 u = p.zy + reach*vec2(-.36,.59);
  float bay = mod(u.x+2.25,4.5)-2.25;
  float pen = max(.015, reach*.005);
  vec2 frame = abs(fract(vec2(bay/.58,u.y/.94))-.5)*vec2(.58,.94);
  float panes = penumbra(frame.x,.257,pen)*penumbra(frame.y,.439,pen);
  return penumbra(bay,1.74,pen)*penumbra(u.y-4.37,3.76,pen)*(.25+.75*panes);
}
vec3 illumination(vec3 p, vec3 n, vec3 view, vec3 color){
  float grand = smoothstep(-8.5,-7.7,p.x);
  float window = exp(-abs(8.-p.x)*.21)*grand;
  float roof = smoothstep(6.,10.,p.y);
  float up = max(0.,n.y), down = max(0.,-n.y);
  vec3 light = mix(vec3(.61,.58,.56),vec3(.53,.545,.59),grand);
  light *= .93 + up*.36 - down*.24 + n.z*.065;
  light += vec3(.405,.53,.705)*(.5+.48*n.x)*(.21+.9*window);
  float height = min(abs(p.y),abs(p.y+3.65));
  float ambient = mix(.55,1.,mix(smoothstep(.03,.73,height), 1., up));
  if(p.y < -3.24 && p.y > -3.7 && p.x > -36.){
    float shadow = texture2D(lobbyAO,(p.xz+vec2(36.,20.))/vec2(30.,40.)).r;
    ambient *= mix(shadow,1.,smoothstep(.0,.4,height));
  } else if(p.y<.4 && p.y>-.05){
    float shadow = texture2D(ao,(p.xz+vec2(73.,21.))/vec2(84.,42.)).r;
    ambient *= mix(shadow,1.,smoothstep(.0,.4,p.y));
  }
  if(grand>0.){
    float edge = min(8.-abs(p.x),15.75-abs(p.z));
    float az = mod(p.z+2.25,4.5)-2.25;
    // Wall case lights, cove uplights, and the daylight strip at the glazing.
    float lamp = exp(-abs(p.y-2.64)*2.1 - abs(edge-.38)*1.42);
    float cove = exp(-abs(p.y-9.12)*1.25 - abs(edge-.2)*.92);
    float pier = exp(-abs(p.y-3.)*.65-abs(abs(az)-2.25)*2.6)*window;
    light += vec3(1.86,1.19,.49)*lamp + vec3(.66,.58,.26)*(pier+cove);
    light -= .178 * penumbra(edge, .16,.08);
    float beam = sunshine(p)*max(dot(n,normalize(vec3(1.,.59,-.36))),0.);
    if (p.y < .67 && up>.8){
      vec2 table = p.xz + (.76-p.y)*vec2(1.69,-.61);
      float among = penumbra(mod(table.y+2.25,4.5)-2.25,.65,.075) * smoothstep(2.,3.,abs(table.y));
      beam *= 1.-.95*among * penumbra(abs(table.x)-3.5,2.29,.083);
    }
    light += vec3(2.0,1.57,.93)*beam;
    if (p.y < 1.3 && p.y > .67 && abs(p.z)>2.25) {
      float lampX = min(abs(abs(p.x)-3.5),abs(abs(abs(p.x)-3.5)-1.55));
      float lampZ = abs(mod(p.z+2.25,4.5)-2.25);
      light += vec3(1.6,.99,.45)*up*exp(-5.5*(lampX*lampX+lampZ*lampZ));
    }
    float sculpture = penumbra(p.x,1.72,.12)*penumbra(p.z-14.51,.62,.19)*smoothstep(2.,2.5,p.y);
    light += vec3(.64,.61,.47)*sculpture*max(dot(n,normalize(vec3(.65,.5,-.438))),0.);
    float ribShadow = penumbra(abs(az)-1.897,.12,.16);
    light += roof * (vec3(.077,.079,.09)-vec3(.115)*ribShadow);
    float panelEdge = penumbra(edge,.19,.17) * penumbra(p.y-5.4,2.54,.21);
    light -= .065*panelEdge*exp(-abs(abs(az)-1.83)*7.);
  } else {
    vec2 e = abs(vec2(p.x + 31.75, p.z));
    float tower = penumbra(e.x,7.8,.5)*penumbra(e.y,15.9,.4);
    float west = smoothstep(56.,66.,-p.x);
    float atrium = (1.-tower) * (1.-west);
    float access = 1.-smoothstep(6.,17.6,abs(p.z));
    float top = smoothstep(-7.,8.,p.y);
    float levels = mod(p.y,3.65);
    float foyer = penumbra(e.x-15.5,7.9,.3)*access;
    light *= .69+.17*top;
    if(e.x < 23.5) light *= 1.-.24*penumbra(e.y-12.,5.85,.8);
    float falloff = smoothstep(1.7,3.2,levels);
    light -= (.082*falloff) * (1.-tower);
    light += vec3(.48,.637,.875) * (up*.49+.28 - n.x*.2)*(1.-tower) * (.62+foyer*.65+west*1.23);
    light += vec3(.31,.197,.1) * tower * up;
    light += vec3(.78,.46,.27) * exp(-abs(levels-2.96)*1.54) * tower;
    float wallSpots = mod(e.x-.6,4.)-2.;
    light += vec3(1.4,.83,.47) * atrium * exp(-abs(wallSpots)*1.38-abs(levels-2.25)*.96)*smoothstep(15.,18.,e.y);
    light *= 1.-.27*smoothstep(15.8,18.,e.y);
    light *= 1.-.13 * exp(-abs(levels-.14)*1.63);
    float wall = max(smoothstep(15.5,18.,e.y),1.-smoothstep(.3,2.,abs(e.x-23.5)));
    float frame = exp(-abs(mod(p.z+1.2,2.4)-1.2)*1.8);
    light += vec3(.39,.23,.122)*wall*frame*exp(-abs(levels-2.12)*1.18);
    if (p.y<=-.25 && p.x>-34.55 && p.x<-24. && p.z>5.7 && p.z<16.){
      float edge = min(4.9-abs(p.z-11.),5.-abs(p.x+29.25));
      float spot = exp(-.84*abs(p.y+1.76) - 1.11*abs(edge));
      light += vec3(.24,.21,.16)+spot*vec3(1.,.91,.82);
    }
    if(p.y < .3 && p.y > -.1){
      vec2 pane = abs(fract((p.xz + p.y*vec2(.31,.42))/vec2(2.,2.3))-.5);
      light += vec3(.34,.29,.24)*penumbra(max(pane.x,pane.y),.46,.022)*up*(1.-tower)*max(west,foyer);
    }
  }
  vec3 reflection = reflect(-view,n);
  float spec = pow(max(0.,dot(reflection,normalize(vec3(.9,.33,-.22)))),32.);
  float gloss = style==${finish.brass} ? .97 : (style==${finish.oak} || style==${finish.floor}) ? .19 : .023;
  vec3 radiance = color * light * ambient + gloss*spec*ambient*vec3(1.,.93,.88);
  if (style==${finish.floor} || style==${finish.oak}) {
    // Trace a blurred reflection to the bank of tall east windows. This only
    // needs one plane intersection and no second render of the interior.
    if(grand>0. && up>.7 && reflection.x>.02) {
      vec2 hit = p.zy + reflection.zy*((8.-p.x)/reflection.x);
      float bay = mod(hit.x+2.25,4.5)-2.25;
      float glaze = penumbra(hit.y-4.37,3.76,.76) * penumbra(hit.x,15.5,.63);
      float sheen = mix(.015,.27,pow(1.-abs(view.y),3.));
      float stripe = penumbra(bay,1.74,.44) * (.86+.14*cos(bay*10.83));
      radiance += vec3(.8,.93,1.)*glaze*stripe*sheen*ambient;
    }
  }
  return radiance;
}
void main(){
  vec3 color = tint;
  vec3 n = normalize(face) * (gl_FrontFacing ? 1. : -1.);
  vec3 view = normalize(cameraPosition-world);
  float alpha = 1.;
  if(style==${finish.outside} || style==${finish.leaves}){
    if(style==${finish.leaves}){
      vec4 leaf = texture2D(pattern,tex);
      if(leaf.a<.45) discard;
      color *= leaf.rgb * 1.28;
    } else color *= 1.1 + .55*dot(n,normalize(vec3(1.,1.2,-.7)));
    float haze = min(.91,.036+length(cameraPosition-world)*.0057);
    color = mix(color,vec3(.827,.884,.96),haze);
  } else if(style==${finish.halo}){
    float r = length(tex-.5)*2.;
    alpha = .26*pow(max(1.-r,0.),3.);
  } else if(style==${finish.glass}){
    float fresnel = pow(1.-abs(dot(n,view)),3.);
    alpha = min(.58,.14+.53*fresnel);
    color *= .75 + .25*max(0.,n.x);
  } else if(style!=${finish.luminous}){
    if(style==${finish.floor}){
      vec2 plank = vec2(world.z*.62,world.x*5.);
      plank.x += floor(plank.y)*.432;
      vec2 edge = abs(fract(plank)-.5);
      float seam = penumbra(edge.y,.486,.014)*penumbra(edge.x,.498,.002);
      color *= (.94+.06*seam)*(.86+.22*hash21(floor(plank)));
      color *= texture2D(pattern,world.zx*vec2(.44,1.3)).rgb;
    } else if(style==${finish.tile}){
      vec2 grid = abs(fract(world.xz/.93)-.5);
      color *= .8+.2*penumbra(max(grid.x,grid.y),.494,.008);
    } else if(style==${finish.oak} || style==${finish.books} || style==${finish.clock} || style>=${finish.title}){
      color *= texture2D(pattern,tex).rgb;
    }
    color = illumination(world,n,view,color);
  }
  gl_FragColor = vec4(color,alpha);
  #include <colorspace_fragment>
}
`
