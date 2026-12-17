import { isNightlifeShop } from './landmarks/nightlife'
import { elevation } from './elevation'
import * as T from 'three'
import type { City } from './data'
import { detailTiles } from './detailTiles.ts'
import { atmosphere, type Lighting } from './sky'
import { lettering, windowDisplays, type Shop } from './stores/graphics'
import { storefrontColor } from './directory'
import { isCampusShop } from './landmarks/campusShops'

const kinds = ['Bar','Restaurant','Cafe','Shop']
const range=355
type Block={bounds:T.Sphere; shops:Shop[]; offset:number; pageRows:number}
type Point = [number,number,number]

function displayMaterial(u:Lighting,labels:T.Texture,windows:T.Texture,offset:T.Vector2) {
  return new T.ShaderMaterial({
    uniforms:{...u,labels:{value:labels},windows:{value:windows},haloStep:{value:offset}},
    side:T.DoubleSide,
    vertexShader:`
    attribute vec3 paint;
    attribute vec4 spec;
    attribute vec2 normalXZ;
    varying vec3 pos,base;
    varying vec2 facing;
    varying vec4 info;
    void main(){
      pos=position;
      info=spec;
      facing=normalXZ;
      base=paint;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    uniform vec3 sunColor, ambient, sunDir, horizon, highSky;
    uniform sampler2D labels,windows;
    uniform vec2 haloStep;
    uniform float darkness;
    varying vec3 pos,base;
    varying vec2 facing;
    varying vec4 info;
    ${atmosphere}
    void main(){
      vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
      vec3 view=cameraPosition-pos;
      float distanceToEye=length(view);
      vec3 ray=normalize(view);
      vec3 lit=ambient*(.55+.20*normal.y)+sunColor*max(dot(normal,sunDir),0.)*(.73-.5*darkness);
      vec3 c=base*lit;
      if(info.z<.5){
        c+=base*darkness*info.w;
      }else if(info.z<1.5){
        // Backlit lettering and a subtle warm halo on the paint.
        float ink=texture2D(labels,info.xy).r;
        float halo=texture2D(labels,info.xy+haloStep).r+texture2D(labels,info.xy-haloStep).r;
        c=base*(lit+vec3(.22,.18,.15)+darkness*.16);
        c+=darkness*vec3(.26,.19,.11)*halo*.42;
        c=mix(c,vec3(1.,.92,.77)*(.91+1.13*darkness),ink);
      }else if(info.z<2.5){
        vec2 axis=vec2(facing.y,-facing.x);
        vec2 shift=vec2(dot(ray.xz,axis),ray.y)/max(.27,dot(facing,ray.xz));
        vec2 uv=clamp(info.xy*.8+.1-shift*vec2(.11,.19),.008,.992);
        uv=(uv+vec2(mod(info.w,4.),3.-floor(info.w/4.)))/4.;
        vec3 shop=texture2D(windows,uv).rgb;
        vec3 reflectDir=reflect(-ray,normal);
        vec3 reflection=mix(vec3(.04,.061,.072),horizon*.58,smoothstep(-.07,.14,reflectDir.y));
        float fresnel=pow(1.-abs(dot(normal,ray)),3.);
        c=mix(shop*vec3(.95,.89,.82)*(.74+.93*darkness),reflection,.14+.55*fresnel);
        c+=vec3(.08,.1,.13)*pow(max(.0,dot(sunDir,reflectDir)),18.);
      }else{
        float stripe=step(.5,fract(info.x*info.w));
        c=mix(base,vec3(.91,.78,.56),stripe*step(.1,info.w))*(lit+.19);
      }
      gl_FragColor=vec4(fogged(c,distanceToEye),1.);
      #include <colorspace_fragment>
    }`
  })
}

function front(shop:Shop,index:number,slot:number,columns:number,rows:number,vertices:number[],ids:number[]){
  const [x,z,nx,nz,width]=shop.front
  const sx=nz,sz=-nx,grade=elevation(x,z)
  const scale=Math.min(1,((shop.height??4.4)-.02)/4.32)
  // Preserve human-height entrances and awning clearance on low parapets.
  // Compress the fascia and transom first, leaving the sill and handles usable.
  const door=Math.max(2.04,2.51*scale)
  const height=(v:number)=>v<=2.51?v*door/2.51:door+(v-2.51)*(4.32*scale-door)/1.81
  const half=width/2
  const bar=shop.kind==='Bar', cafe=shop.kind==='Cafe'
  const marquee=/Newport Music Hall/i.test(shop.name)
  const wall=new T.Color(shop.accent)
  const black=new T.Color(0x22242a),sill=new T.Color(0x918574)
  const post=new T.Color(index%3===0?0x463329:0x283134)
  const warm=new T.Color(0xffad56)
  const glassColor=new T.Color()
  const surface=(a:Point,b:Point,c:Point,d:Point,paint:T.Color,mode=0,light=0)=>{
    const base=vertices.length/12
    let k=0
    for(const [u,v,l] of [a,b,c,d]){
      let p=(k===0||k===3)?0:1,q=(k===0||k===1)?0:1
      if(mode===1){
        p=(slot%columns+.01+p*.98)/columns
        q=(Math.floor(slot/columns)+.985-.97*q)/rows
      }
      vertices.push(x+sx*u+nx*l,grade+height(v),z+sz*u+nz*l,paint.r,paint.g,paint.b,p,q,mode,light,nx,nz)
      k++
    }
    ids.push(base,base+1,base+2,base,base+2,base+3)
  }
  function panel(left:number,right:number,bottom:number,top:number,depth:number,color:T.Color,mode=0,light=0){
    surface([left,bottom,depth],[right,bottom,depth],[right,top,depth],[left,top,depth],color,mode,light)
  }
  function beam(left:number,right:number,bottom:number,top:number,depth:number,color:T.Color){
    panel(left,right,bottom,top,depth,color)
    for(const side of [left,right])surface([side,bottom,.035],[side,bottom,depth],[side,top,depth],[side,top,.035],color)
    for(const y of [bottom,top])surface([left,y,.035],[right,y,.035],[right,y,depth],[left,y,depth],color)
  }
  // The projected OSM boundary is the actual wall. Keep all jambs and
  // kickplates inside the same collision buffer as the wall.
  panel(-half,half,-.8,3.48,.048,post)
  panel(-half+.09,half-.09,.18,3.32,.067,glassColor,2,kinds.indexOf(shop.kind)*4+index%4)
  for(const s of [-1,1]){
    const edge=s*(half-.09)
    beam(edge-.09,edge+.09,-.8,3.5,.29,post)
    const jamb=s*.78
    beam(jamb-.061,jamb+.061,.03,3.32,.16,black)
    const start=s===-1?-half+.16:.85,end=s===-1?-.85:half-.16
    beam(start,end,-.8,.37,.20,post)
    panel(start,end,.37,.41,.23,sill)
    if(end-start>1.88){
      const mid=(start+end)/2
      panel(mid-.033,mid+.033,.36,3.3,.1,black)
    }
    const handle=s*.12
    panel(handle-.024,handle+.024,1.01,1.55,.197,sill)
    panel(s*.4-.36,s*.4+.36,-.4,.21,.17,black)
  }
  panel(-.026,.026,0,2.6,.155,black)
  beam(-half,half,2.51,2.61,.20,post)
  beam(-half,half,3.28,4.19,.29,black)
  panel(-half+.04,half-.04,3.34,4.13,.306,wall,1)
  panel(-half,half,4.14,4.18,.31,wall,0,.93)
  beam(-half,half,4.18,4.29,.40,post)
  const reach=marquee?2.55:cafe||bar||index%3===0?1.27:.55
  const valance=marquee?.39:.16,head=marquee?2.86:reach<1?3.17:2.96
  const stripes=!bar&&index%4===2?Math.round(width/1.12):0
  surface([-half+.03,head,reach],[half-.03,head,reach],[half-.03,3.30,.13],[-half+.03,3.30,.13],wall,3,stripes)
  panel(-half+.03,half-.03,head-valance,head,reach,wall,3,stripes)
  for(const side of [-half+.03,half-.03])
    surface([side,head-valance,.09],[side,head-valance,reach],[side,head,reach],[side,3.3,.09],post)
  surface([-half+.035,head-valance,.05],[half-.035,head-valance,.05],[half-.035,head-valance,reach],[-half+.035,head-valance,reach],post)
  panel(-half+.05,half-.05,head-valance-.026,head-valance,reach+.002,warm,0,1.25)
  if(marquee){
    panel(-half+.06,half-.06,head-valance,head,reach+.01,black,1)
    for(let i=-half+.14;i<half-.1;i+=.19)panel(i-.038,i+.038,head+.01,head+.088,reach+.02,warm,0,2.2)
  }
  if((bar||index%6===0)&&width>4.1){
    // Projecting blade sign, readable down the street from either direction.
    const side=half-.18
    for(const dir of [-1,1]){
      const a=dir<0?.08:1.85,b=dir<0?1.85:.08
      const x=side+dir*.045
      surface([x,3.60,a],[x,3.60,b],[x,4.11,b],[x,4.11,a],wall,1)
    }
    panel(side-.05,side+.05,3.55,4.16,1.86,black)
    for(const y of [3.56,4.15])surface([side-.05,y,.05],[side+.05,y,.05],[side+.05,y,1.86],[side-.05,y,1.86],black)
  }
}

export function storefronts(city:City,lighting:Lighting,excluded:Set<string>){
  const group=new T.Group()
  group.name='Storefronts'
  group.userData.streamedCasters=true
  const shops=(city.venues??[]).filter((v):v is Shop=>!!v.front&&!excluded.has(v.building!)&&!isCampusShop(v)&&!isNightlifeShop(v))
  // Neighbouring shops share lettering pages and one spatially culled draw.
  const tile=(p:Shop)=>Math.floor(p.x/420)*64+Math.floor(p.z/420)
  shops.sort((a,b)=>tile(a)-tile(b))
  const blocks:Block[]=[]
  const point=new T.Vector3()
  for(let j=0;j<shops.length;j+=1024){
    // Preserve the old page splits and indices. A shop's trim, sign, window
    // layout and awning must never depend on the order we visited the tiles.
    const page=shops.slice(j,j+1024)
    const pageRows=Math.ceil(page.length/16)
    let i=0
    while(i<page.length){
      const key=tile(page[i]),offset=i
      const box=new T.Box3()
      do{
        const shop=page[i++]
        shop.accent ||= storefrontColor(shop.name)
        const [x,z,,,width]=shop.front
        const y=elevation(x,z)
        const r=width/2+2.6
        box.expandByPoint(point.set(x-r,y-.8,z-r))
        box.expandByPoint(point.set(x+r,y+4.32,z+r))
      }while(i<page.length&&tile(page[i])===key)
      // This sphere is only a broad-phase test. Include the maximum shift
      // from a rotated wall to its projecting blade sign and actual mesh center.
      const bounds=box.getBoundingSphere(new T.Sphere())
      bounds.radius+=12
      blocks.push({bounds,shops:page.slice(offset,i),offset,pageRows})
    }
  }
  let windows:T.CanvasTexture|undefined
  const nearby=detailTiles(blocks,range,({shops,offset,pageRows})=>{
    const {atlas,columns,rows}=lettering(shops,offset)
    // Same 256x48 glyph masks and halo in physical texels, in smaller pages.
    const step=new T.Vector2(.00033*16/columns,.00048*pageRows/rows)
    const mat=displayMaterial(lighting,atlas,windows??=windowDisplays(),step)
    const verts:number[]=[],ids:number[]=[]
    shops.forEach((shop,i)=>front(shop,i+offset,i,columns,rows,verts,ids))
    const g=new T.BufferGeometry()
    g.setIndex(ids)
    const buf=new T.InterleavedBuffer(new Float32Array(verts),12)
    const attr=(name:string,n:number,start:number)=>g.setAttribute(name,new T.InterleavedBufferAttribute(buf,n,start))
    attr('position',3,0);attr('paint',3,3);attr('spec',4,6);attr('normalXZ',2,10)
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    group.add(mesh)
    return mesh
  },mesh=>{
    group.remove(mesh)
    mesh.geometry.dispose()
    mesh.material.uniforms.labels.value.dispose()
    mesh.material.dispose()
  })
  function update(camera:T.PerspectiveCamera) {
    for(const obj of nearby.update(camera.position)){
      const b=obj.geometry.boundingSphere!
      obj.visible=b.center.distanceToSquared(camera.position)<(b.radius+range)**2
    }
    if(windows&&!group.children.length){
      windows.dispose()
      windows.image.width=windows.image.height=1
      windows=undefined
    }
  }
  return {group,update,preload:nearby.preload}
}
