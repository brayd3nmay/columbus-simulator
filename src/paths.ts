import * as T from 'three'
import type { Road } from './data'
import { atmosphere, type Lighting } from './sky'
import { elevation, step } from './elevation'
import { heightShader, heightUniforms } from './heightMap'
import { groundShader, type GroundMaps } from './groundMaps'

const lift=.028
type Tile={vertices:number[],index:number[]}

// Split the edge that departs most from the slope beneath it. A uniform
// sub-metre grid across the entire path network would multiply its size.
function edgeError(p:number[],i:number,j:number) {
  const x=(p[i]+p[j])/2,z=(p[i+2]+p[j+2])/2
  return Math.abs(elevation(x,z)+lift-(p[i+1]+p[j+1])/2)
}
function face(tile:Tile,a:number,b:number,c:number,depth=0) {
  const {vertices:p,index}=tile
  if(depth<8) {
    const ab=edgeError(p,5*a,5*b),bc=edgeError(p,5*b,5*c),ca=edgeError(p,5*c,5*a)
    const bend=Math.max(ab,bc,ca)
    if(bend>.06) {
      if(bend===bc)[a,b,c]=[b,c,a]
      else if(bend===ca)[a,b,c]=[c,a,b]
      const i=5*a,j=5*b,m=p.length/5
      // A change in slope often lies exactly on a height-grid line. Splitting
      // there avoids repeated bisection of the same curb or embankment.
      const mix=(axis:number,t:number)=>p[i+axis]+t*(p[j+axis]-p[i+axis])
      let t=.5,worst=bend
      for(const axis of [0,2]){
        const line=Math.round(mix(axis,.5)/step)*step
        const u=(line-p[i+axis])/(p[j+axis]-p[i+axis])
        if(!(u>.03&&u<.97))continue
        const error=Math.abs(elevation(mix(0,u),mix(2,u))+lift-mix(1,u))
        if(error>worst){t=u;worst=error}
      }
      const x=mix(0,t),z=mix(2,t)
      p.push(x,elevation(x,z)+lift,z,mix(3,t),mix(4,t))
      face(tile,a,m,c,depth+1)
      face(tile,m,b,c,depth+1)
      return
    }
  }
  index.push(a,b,c)
}

/** Meter-scale walkways over the baked ground, in tiles so distant detail can be culled. */
export function paths(roads:Road[],source:GroundMaps|T.Texture,u:Lighting){
  const maps=source instanceof T.Texture ? undefined : source
  const lighting=source instanceof T.Texture ? source : source.lighting
  const tiles = new Map<number,Tile>()
  const group=new T.Group()
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{...u,...heightUniforms,...maps?.uniforms,lighting:{value:lighting}},
    vertexShader:`
      varying vec3 pos;
      varying vec2 coord,depthTerms;
      void main(){
        pos=position;
        coord=uv;
        depthTerms=.5*vec2(1.-projectionMatrix[2][2],projectionMatrix[3][2]);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      uniform sampler2D lighting,grain;
      uniform vec3 ambient,sunColor;
      uniform float darkness;
      varying vec3 pos;
      varying vec2 coord,depthTerms;
      ${atmosphere}
      ${heightShader}
      ${groundShader(maps)}
      void main(){
        float d=distance(pos,cameraPosition);
        // Trace the same local relief as the floor. Otherwise broad path
        // triangles bridge the rises at entrances and cover detailed paving.
        vec3 ray=cameraPosition-pos;
        float scale=max(abs(ray.y),.16*d)*sign(ray.y),t=0.;
        if(abs(scale)>.1){
          t=clamp((groundAt(pos.xz)+${lift}-pos.y)/scale,-.075,.075);
          t=clamp((groundAt(pos.xz+ray.xz*t)+${lift}-pos.y)/scale,-.075,.075);
        }
        gl_FragDepth=clamp(depthTerms.x+depthTerms.y*gl_FragCoord.w/(1.-t),0.,1.);
        GroundPoint samplePoint=groundPoint(vec2(.5+pos.x/6144.,.5-pos.z/8192.));
        vec3 l=mappedLight(lighting,samplePoint).rgb;
        float stain=texture2D(grain,pos.xz*.018).r-.5;
        float grainy=texture2D(grain,pos.xz*.65).r-.5;
        vec3 s=vec3(.52,.47,.39)*(.95+.25*stain+.32*grainy);
        float gap=1.-smoothstep(.003,.016,abs(fract(coord.y*.41)-.5));
        s*=1.-(.42*gap+.24*smoothstep(.943,.97,abs(coord.x)))*(1.-smoothstep(10.,48.,d));
        // Mapped mid-block crossings carry a row of white stripes over the
        // existing asphalt. Signalized junctions handle their own stop bars.
        if(coord.x>1.5) {
          if(fract(coord.y*.91)>.49)discard;
          s=vec3(.88,.87,.8)*(.94+.23*grainy);
        }
        vec3 c=s*(ambient*.64+sunColor*(.71-.57*darkness)*(1.-l.g*.92))*(1.-l.r*.84);
        c+=darkness*(s+.1)*vec3(1.,.54,.18)*l.b*(.57+1.3*l.b);
        gl_FragColor=vec4(fogged(c,d),1.);
        #include <colorspace_fragment>
      }`
  })
  for (const road of roads) {
    if(road.name==='The Long Walk')continue
    if(road.crossing==='unmarked'||road.crossing==='no'||road.crossing==='traffic_signals')continue
    const p=road.p
    const key=Math.floor(p[0]/384)*50+Math.floor(p[1]/384)
    if(!tiles.has(key))tiles.set(key,{vertices:[],index:[]})
    const tile=tiles.get(key)!,pts=tile.vertices
    let path=0
    for(let j=2;j<p.length;j+=2){
      const dx=p[j]-p[j-2],dz=p[j+1]-p[j-1],d=Math.hypot(dx,dz)
      if(d<.001)continue
      const w=road.w*.5+.06,x=dz*w/d,z=-dx*w/d
      const n=Math.ceil(d/2.35), across=Math.ceil(road.w/2.7)
      const base=pts.length/5
      for(let k=0;k<=n;k++){
        const t=k/n
        for(let m=0;m<=across;m++){
          const dir=m*2/across-1
          const px=p[j-2]+t*dx+x*dir,pz=p[j-1]+t*dz+z*dir
          pts.push(px,elevation(px,pz)+lift,pz,dir+(road.crossing?3:0),path+t*d)
        }
      }
      for(let k=0;k<n;k++)for(let m=0;m<across;m++){
        const a=base+k*(across+1)+m,b=a+across+1
        face(tile,a,a+1,b)
        face(tile,b,a+1,b+1)
      }
      path+=d
    }
  }
  for(const {vertices:pts,index} of tiles.values()){
    const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(Float32Array.from(pts),5)
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
    geo.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,3))
    geo.setIndex(index)
    geo.computeBoundingSphere()
    group.add(new T.Mesh(geo,mat))
  }
  const update=(eye:T.Vector3)=>{
    for(const child of group.children){
      const bounds=(child as T.Mesh).geometry.boundingSphere!
      child.visible=bounds.center.distanceTo(eye)<bounds.radius+480
    }
  }
  return {group,update}
}
