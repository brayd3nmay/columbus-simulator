import { BufferGeometry, Float32BufferAttribute, MathUtils, DataTexture, RedFormat, Uint8BufferAttribute } from 'three'
import type { Footprint, Road } from './data'
import { elevation } from './elevation'

type Point = [number,number]
type Level = (x:number,z:number)=>number
type Profile = { cuts: Point[], level: Level, basin?:boolean }
type Edge = { x:number, z:number, dx:number, dz:number, len2:number, profile:Profile }

// Channel elevations in metres above the city's 210 m datum. Stations follow
// the low 2025 contours in the wet interior, with clearance at the lowest banks.
// All three reaches share the same 2.50 m pool where the rivers meet.
function reach(axis:0|1, stations:Point[]):Profile {
  const cuts=stations.map(([distance]):Point=>[axis,distance])
  function level(x:number,z:number) {
    const distance=axis===0?x:z
    for(let i=1;i<stations.length;i++){
      const [b,end]=stations[i]
      if(distance>b)continue
      const [a,start]=stations[i-1]
      return MathUtils.lerp(start,end,Math.max(0,(distance-a)/(b-a)))
    }
    return stations[stations.length-1][1]
  }
  return {cuts,level}
}

const olentangy=reach(1,[
  [-4100,9.91],[-3800,9.86],[-3590,8.10],[-3420,8.01],[-3000,7.61],
  [-2550,7.42],[-2140,6.91],[-1200,6.86],[-800,6.77],[-660,6.27],
  [-420,6.13],[-245,5.66],[605,5.62],[886,5.03],[1250,4.95],
  [1500,4.27],[1650,3.81],[1910,3.10],[2120,2.56],[2200,2.50],
])
const westScioto=reach(0,[
  [-3072,6.25],[-2130,6.20],[-1950,4.46],[-1850,4.40],[-1020,4.34],
  [-840,3.37],[-720,3.05],[-580,2.50],
])
const downtown=reach(0,[[-350,2.50],[-90,2.01],[280,1.55],[480,1.39]])
// The Scioto turns south just past Broad Street.
const lowerScioto:Profile={
  cuts:[[1,2630],...downtown.cuts],
  level:(x,z)=>z<2630?downtown.level(x,z):1.39-.00006*(z-2630),
}

function profileOf(points:Point[]):Profile {
  let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity
  for(const [x,z] of points){
    west=Math.min(west,x);east=Math.max(east,x)
    north=Math.min(north,z);south=Math.max(south,z)
  }
  if(south-north>300 && north<0 && east<0)return olentangy
  if(east-west>1600 && east<0)return westScioto
  if(south-north>1200 && north>1800 && east>400)return lowerScioto
  const mirror=west< -197 && east> -197 && north< -1446 && south> -1446
  const height=mirror?11.9:Math.min(...points.map(([x,z])=>elevation(x,z)))-.26
  // The two ornamental pools on the riverfront have stone coping.
  const basin=west>795&&east<850&&north>2600&&south<2860
  return {cuts:[],level:()=>height,basin}
}

// At grazing angles the metre-wide alpha edge and the terrain triangles
// can end at different places. Carry the exposed bank several metres into
// the dry slope, joining both sides at corners with a shared offset.
function embankments(shores:Map<string,Edge>, mesh:Masonry){
  const normals=new Map<number,Point>()
  const key=(x:number,z:number)=>Math.round(x*10)*100000+Math.round(z*10)
  function add(x:number,z:number,nx:number,nz:number){
    const k=key(x,z),sum=normals.get(k)??[0,0]
    normals.set(k,[sum[0]+nx,sum[1]+nz])
  }
  for(const {x,z,dx,dz,len2} of shores.values()){
    const length=Math.sqrt(len2)
    add(x,z,dz/length,-dx/length)
    add(x+dx,z+dz,dz/length,-dx/length)
  }
  for(const {x,z,dx,dz,len2,profile} of shores.values()){
    const length=Math.sqrt(len2),parts=Math.ceil(length/(profile.basin?1.15:2.8))
    const nx=dz/length,nz=-dx/length
    const section=(i:number)=>{
      const u=x+dx*i/parts,v=z+dz*i/parts
      const [a,b]=normals.get(key(u,v))??[nx,nz]
      const d=profile.basin ? .73/Math.max(.55,a*nx+b*nz) : 4/Math.max(.55,Math.hypot(a,b))
      const p=u+a*d,q=v+b*d
      const low=profile.level(u,v)-.2
      const top=profile.basin ? Math.max(elevation(u,v),elevation(p,q))+.18 : elevation(u,v)-.025
      const inland=profile.basin ? top : elevation(p,q)-.07
      const inset=profile.basin ? d*.64 : 0
      const U=u-a*inset,V=v-b*inset
      const base:XYZ=[U,low,V],lip:XYZ=[U,top,V],cap:XYZ=[p,inland,q]
      // The ground mask is filtered. Back the coping with paving so no
      // blue pixels show through beyond the outer edge of these pools.
      let paving:XYZ=cap,inside:XYZ=cap
      if(profile.basin){
        const r=u+a*d*2.8,w=v+b*d*2.8
        inside=[p,elevation(p,q)+.065,q]
        paving=[r,elevation(r,w)+.065,w]
      }
      return {base,lip,cap,paving,inside,high:top-low>2.5}
    }
    let start=section(0)
    for(let j=1;j<=parts;j++){
      const end=section(j)
      if(profile.basin){
        const foot=([x,y,z]:XYZ):XYZ=>[x,y-.6,z]
        mesh.quad(start.base,end.base,end.lip,start.lip,limestone,silt)
        mesh.quad(start.lip,end.lip,end.cap,start.cap,[139,131,112])
        mesh.quad(start.cap,end.cap,foot(end.cap),foot(start.cap),limestone)
        const tile:XYZ=j%2?[85,82,76]:[79,74,68]
        mesh.quad(start.inside,end.inside,end.paving,start.paving,tile)
        mesh.quad(start.paving,end.paving,foot(end.paving),foot(start.paving),limestone)
      }else{
        mesh.quad(start.base,end.base,end.lip,start.lip,start.high||end.high?limestone:soil,silt)
        mesh.quad(start.lip,end.lip,end.cap,start.cap,soil)
      }
      start=end
    }
  }
}

type XYZ=[number,number,number]
const soil:XYZ=[42,38,20],silt:XYZ=[19,16,11],limestone:XYZ=[81,75,65]
class Masonry {
  positions:number[]=[]
  colors:number[]=[]
  quad(a:XYZ,b:XYZ,c:XYZ,d:XYZ,paint:XYZ,base=paint){
    this.positions.push(...a,...b,...d,...d,...b,...c)
    this.colors.push(...base,...base,...paint,...paint,...base,...paint)
  }
  build(){
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(this.positions,3))
    geometry.setAttribute('color',new Uint8BufferAttribute(this.colors,3,true))
    geometry.computeVertexNormals()
    return geometry
  }
}

// Pressey's walk and the Front Street plaza both meet lower service drives.
// The first two points describe the exposed face. Positive depth is inland.
// The setback, coping and rail share a footprint with pedestrian collisions.
const walls=[
  [-2175.64,-2144.1,-2175.64,-2125.54,2.56,22.8,28.23,0,3.88],
  [-2175.64,-2125.54,-2167.2,-2125.54,3.88,22.8,28.23],
  [824.62,2865.81,824.62,2862.19,3.38,9,15.70,2.3,2.3],
  [824.68,2862.19,815.35,2862.19,2.3,9,15.70],
  [815.35,2865.81,824.68,2865.81,2.3,9,15.70],
  [815.35,2876.43,815.35,2868.11,3.1,9,15.70],
  [788.19,2651.2,787.36,2626.36,4.82,9.55,15.97],
].map(([x,z,a,b,width,low,top,back=0,front=0])=>{
  const length=Math.hypot(a-x,b-z)
  return {x,z,length,dx:(a-x)/length,dz:(b-z)/length,width,low,top,back,front}
})

export function retainingWall(x:number,z:number){
  if(Math.abs(x+2175)>10&&Math.abs(x-823)>10&&Math.abs(x-792)>10)return false
  for(const w of walls){
    const u=(x-w.x)*w.dx+(z-w.z)*w.dz
    const v=(z-w.z)*w.dx-(x-w.x)*w.dz
    if(u>-.38-w.back&&u<w.length+.38+w.front&&v>-.38&&v<w.width+.38)return true
  }
  return false
}

function terraces(mesh:Masonry){
  const trim:XYZ=[137,130,112],dark:XYZ=[13,16,19],iron:XYZ=[24,27,29]
  for(const {x,z,length,dx,dz,width,low,top,back,front} of walls){
    const point=(u:number,h:number,v:number):XYZ=>[x+u*dx-v*dz,h,z+u*dz+v*dx]
    function box(u:number,v:number,h:number,w:number,d:number,r:number,c:XYZ){
      const p=point(u,h,v),q=point(u+w,h,v),a=point(u+w,h,v+d),b=point(u,h,v+d)
      const P=point(u,h+r,v),Q=point(u+w,h+r,v),A=point(u+w,h+r,v+d),B=point(u,h+r,v+d)
      mesh.quad(p,q,Q,P,c)
      mesh.quad(q,a,A,Q,c)
      mesh.quad(a,b,B,A,c)
      mesh.quad(b,p,P,B,c)
      mesh.quad(P,Q,A,B,c)
      mesh.quad(p,b,a,q,c)
    }
    // Cast concrete sections with a recessed joint and a continuous cap.
    box(0,0,low,length,width,top-low,limestone)
    const bays=Math.ceil(length/2.3),bay=length/bays
    for(let j=0;j<bays;j++){
      const u=j*bay
      const color:XYZ=j%2?[99,94,86]:[94,90,81]
      mesh.quad(point(u+.025,low,-.025),point(u+bay-.025,low,-.025),
        point(u+bay-.025,top,-.025),point(u+.025,top,-.025),color,soil)
    }
    box(-.03,-.085,top-.13,length+.06,width+.14,.19,trim)
    for(let j=0;j<=bays;j++)box(j*bay-.043,.19,top,.086,.086,1.08,iron)
    for(const h of [.52,1.04])box(-.21,.18,top+h,length+.42,.106,.07,iron)

    // Continue the mass of the wall behind the concrete returns.
    if(front){
      box(-back,.07,low,length+back+front,width-.07,top-low+.012,limestone)
      box(-back,.08,top-.1,length+back+front,width-.025,.145,trim)
    }
    if(back){
      // Recessed shutter where the lower service drive terminates.
      box(.15,-.135,9.26,length-.3,.14,3.72,dark)
      for(let i=0;i<29;i++)box(.29,-.185,9.6+i*.114,length-.58,.064,.101,[44,48,50])
      box(.06,-.35,13.11,length-.12,.42,.19,trim)
      for(const u of [.24,length-.36]){
        box(u,-.21,9.38,.12,.21,3.76,iron)
        box(u,-.35,9.48,.12,.15,1.03,[187,109,14])
      }
    }
  }
}

type Station={x:number,z:number,y:number,nx:number,nz:number,water:boolean}
type Crossing={way:Road,points:Station[],walk:boolean}

// Reuse the OSM ways and the same elevations as vehicle wheels and footpaths.
// Fill only the section of a viaduct over water, plus a short land overlap.
function span(mesh:Masonry,c:Crossing,roads:Crossing[]){
  const {way,points,walk}=c
  const highway=way.kind.startsWith('motorway')
  const half=way.w*.5+(walk ? .42 : 1.05)
  const depth=walk ? .52 : .93
  const pavement:XYZ=walk?[114,103,88]:[20,23,25]
  const concrete:XYZ=[101,96,88],steel:XYZ=[17,24,29],rail:XYZ=[24,33,35]
  const channel=points.filter(s=>s.water)
  const mid=channel[Math.floor(channel.length/2)]
  // A parallel sidewalk rides on the road's girders. Extend its inner edge
  // to meet the slab and put a handrail on the exposed side only.
  let side=0,inner=half
  if(walk)for(const road of roads){
    for(const s of road.points){
      const x=mid.x-s.x,z=mid.z-s.z
      const cross=x*mid.nx+z*mid.nz
      const gap=Math.abs(cross)-road.way.w*.5
      if(Math.abs(x*mid.nz-z*mid.nx)>3||gap>5.5||Math.abs(mid.y-s.y)>1.45)continue
      if(Math.abs(mid.nx*s.nx+mid.nz*s.nz)<.92)continue
      side=Math.sign(cross)
      inner=Math.max(half,gap-.65)
      break
    }
    if(side)break
  }
  function section(s:Station){
    const place=(offset:number,h:number,t=0):XYZ=>
      [s.x+offset*s.nx+t*s.nz,s.y+h,s.z+offset*s.nz-t*s.nx]
    const left=side===1?-inner:-half,right=side===-1?inner:half
    const edge=(offset:number):XYZ=>{
      const [x,,z]=place(offset,0)
      const difference=MathUtils.clamp(elevation(x,z)-s.y,-.2,.2)
      return [x,s.y+difference-.09,z]
    }
    return {place,left:edge(left),right:edge(right),a:place(left,-depth),b:place(right,-depth)}
  }
  const segments:number[]=[]
  for(let i=1;i<points.length;i++){
    for(let j=Math.max(0,i-3);j<Math.min(i+3,points.length);j++){
      if(points[j].water){segments.push(i);break}
    }
  }
  for(const i of segments){
    const a=section(points[i-1]),b=section(points[i])
    mesh.quad(a.left,a.right,b.right,b.left,pavement)
    mesh.quad(a.a,a.left,b.left,b.a,concrete)
    mesh.quad(a.right,a.b,b.b,b.right,concrete)
    mesh.quad(a.a,b.a,b.b,a.b,steel)
    for(const sign of [-1,1]){
      const z=sign*(half-.19)
      if(walk&&(!side||sign===side)){
        // A raised curb anchors the rail and conceals the ground texture edge.
        const inner=z-.18*sign,outer=z+.2*sign
        mesh.quad(a.place(inner,.16),a.place(outer,.16),b.place(outer,.16),b.place(inner,.16),concrete)
        for(const edge of [inner,outer]){
          mesh.quad(a.place(edge,-.31),b.place(edge,-.31),b.place(edge,.16),a.place(edge,.16),limestone)
        }
        mesh.quad(a.place(z-.046,1.06),b.place(z-.046,1.06),b.place(z+.046,1.06),a.place(z+.046,1.06),rail)
        for(const h of [.48,1.06]){
          mesh.quad(a.place(z,h-.077),a.place(z,h),b.place(z,h),b.place(z,h-.077),rail)
        }
        mesh.quad(a.place(z,-.3,-.06),a.place(z,1.06,-.06),a.place(z,1.06,.06),a.place(z,-.3,.06),rail)
      }else if(highway){
        mesh.quad(a.place(z,-.32),a.place(z,.76),b.place(z,.76),b.place(z,-.32),concrete)
        mesh.quad(a.place(z-.15,.76),a.place(z+.15,.76),b.place(z+.15,.76),b.place(z-.15,.76),limestone)
      }
    }
  }
  if(side)return
  const supports=Math.round(segments.length/(walk?6:8))-1
  for(let j=1;j<=supports;j++){
    const s=points[segments[Math.floor(j*segments.length/(supports+1))]]
    if(!s.water)continue
    const {place}=section(s)
    // A hammerhead cap distributes the deck onto concrete columns.
    function pier(u:number,v:number,r:number,bottom:number,top:number){
      const outline:Point[]=[[u,-r],[v,-r],[v,r],[u,r]]
      for(let k=0;k<4;k++){
        const [x,z]=outline[k],[a,b]=outline[(k+1)%4]
        mesh.quad(place(x,bottom,z),place(a,bottom,b),place(a,top,b),place(x,top,z),limestone)
      }
      mesh.quad(place(u,bottom,r),place(v,bottom,r),place(v,bottom,-r),place(u,bottom,-r),steel)
    }
    const cap=walk ? .4 : .68
    pier(-half+.19,half-.19,walk ? .58 : 1.2,-depth-cap,-depth+.08)
    for(const sign of half<4?[0]:[-1,1]){
      const x=half*.53*sign,w=walk ? .39 : .84
      pier(x-w,x+w,w,-s.y-1,-depth-cap+.08)
    }
  }
}

type Region={edges:Edge[],level:Level}

// The elevation grid also carries traffic. Mask the steep skirts between
// water and pavement in the floor shader, leaving the banks on dry land intact.
function crossings(mesh:Masonry,regions:Region[], roads:Road[], paths:Road[]) {
  const width=1536,height=2048,step=4,wet=255
  const pixels=new Uint8Array(width*height)
  const column=(x:number)=>Math.floor(x/step+width/2)
  const row=(z:number)=>Math.floor(z/step+height/2)
  const water=(x:number,z:number)=>{
    const i=column(x),j=row(z)
    return i>=0&&i<width&&j>=0&&j<height&&pixels[i+j*width]>0
  }
  for(const {edges} of regions){
    const lines=new Map<number,number[]>()
    for(const {x,z,dx,dz} of edges){
      const start=Math.ceil(Math.min(z,z+dz)/step+height/2-.5)
      const stop=Math.ceil(Math.max(z,z+dz)/step+height/2-.5)
      for(let j=start;j<stop;j++){
        if(!lines.has(j))lines.set(j,[])
        const intersection=x+dx*((j+.5-height/2)*step-z)/dz
        lines.get(j)!.push(Math.ceil(intersection/step+width/2-.5))
      }
    }
    for(const [j,line] of lines){
      line.sort((a,b)=>a-b)
      for(let i=1;i<line.length;i+=2)pixels.fill(wet,j*width+line[i-1],j*width+line[i])
    }
  }
  function mark(x:number,z:number,radius:number,y:number){
    const value=MathUtils.clamp(Math.floor((y-.24)*8),1,254)
    for(let j=Math.max(0,row(z-radius));j<=Math.min(height-1,row(z+radius));j++){
      const v=(j+.5-height/2)*step-z
      for(let i=Math.max(0,column(x-radius));i<=Math.min(width-1,column(x+radius));i++){
        const u=(i+.5-width/2)*step-x
        const index=j*width+i
        if(u*u+v*v<=radius*radius)pixels[index]=Math.min(pixels[index],value)
      }
    }
  }

  // Hand-built downtown spans include cantilevered walks and railway decks.
  const modeled=[
    [357.4,3179.3,578.1,3252.6,-24,10],[517.3,3023.6,669.2,3103.4,-11,11],
    [481.2,2606.4,682,2574.1,-17,17],[-624.5,2111.55,-485.1,2101.35,-15,15],
    [-115.32,2216.58,-41.28,2395.6,-7,7],[190.8,2375.29,340.38,2233.11,-7,7],
    [259.85,3252.69,340.32,3413.4,-12,12],
  ]
  for(const [x,z,u,v,left,right] of modeled){
    const length=Math.hypot(u-x,v-z),offset=(left+right)/2/length
    const a=elevation(x,z),b=elevation(u,v),n=Math.ceil(length/3)
    for(let j=0;j<=n;j++){
      mark(x+(u-x)*j/n-(v-z)*offset,z+(v-z)*j/n+(u-x)*offset,
        (right-left)/2+4,MathUtils.lerp(a,b,j/n))
    }
  }
  const custom=new Set(['West Main Street','West Rich Street','West Broad Street','Dublin Road'])
  const spans:Crossing[]=[]
  function collect(ways:Road[],walk:boolean) {
    for(const way of ways){
      const {p,w,name,bridge,kind}=way
      if((!bridge&&!kind.startsWith('motorway'))||custom.has(name??''))continue
      const points:Station[]=[]
      for(let i=2;i<p.length;i+=2){
        const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b
        const length=Math.hypot(dx,dz),n=Math.ceil(length/3.8)
        if(!n)continue
        for(let j=points.length?1:0;j<=n;j++){
          const x=a+dx*j/n,z=b+dz*j/n
          points.push({x,z,nx:-dz/length,nz:dx/length,y:elevation(x,z),water:water(x,z)})
        }
      }
      const hit=points.find(a=>a.water)
      if(!hit)continue
      if(walk&&modeled.some(([x,z,u,v,left,right])=>{
        const dx=u-x,dz=v-z,length=Math.hypot(dx,dz)
        const along=((hit.x-x)*dx+(hit.z-z)*dz)/length
        const lateral=((hit.z-z)*dx-(hit.x-x)*dz)/length
        return along>0&&along<length&&lateral>left&&lateral<right
      }))continue
      for(const s of points)if(s.water)mark(s.x,s.z,w*.5+5,s.y)
      spans.push({way,points,walk})
    }
  }
  collect(roads,false)
  collect(paths,true)
  const vehicles=spans.filter(s=>!s.walk)
  for(const s of spans)span(mesh,s,vehicles)
  for(let i=0;i<pixels.length;i++)if(pixels[i]===wet)pixels[i]=0
  const clearance=new DataTexture(pixels,width,height,RedFormat)
  clearance.needsUpdate=true
  return clearance
}

export function waterways(features: Footprint[], roads:Road[]=[], paths:Road[]=[]){
  const vertices:number[]=[],faces:number[]=[]
  const shores=new Map<string,Edge>()
  const regions:Region[]=[]

  // Some original OSM triangles stretch over 800 m. Cut at the contour
  // stations so the water between stations is a plane, even on thin triangles.
  function surfacePatch(points:Point[],profile:Profile,start=0) {
    for(let i=start;i<profile.cuts.length;i++){
      const [axis,cut]=profile.cuts[i]
      if(!points.some(p=>p[axis]<cut)||!points.some(p=>p[axis]>cut))continue
      const left:Point[]=[],right:Point[]=[]
      let a=points[points.length-1]
      for(const b of points){
        if((a[axis]-cut)*(b[axis]-cut)<0){
          const t=(cut-a[axis])/(b[axis]-a[axis])
          const q:Point=[MathUtils.lerp(a[0],b[0],t),MathUtils.lerp(a[1],b[1],t)]
          q[axis]=cut
          left.push(q);right.push(q)
        }
        if(b[axis]<=cut) left.push(b)
        if(b[axis]>=cut) right.push(b)
        a=b
      }
      surfacePatch(left,profile,i+1)
      surfacePatch(right,profile,i+1)
      return
    }
    const base=vertices.length/3
    for(const [x,z] of points) vertices.push(x,profile.level(x,z),z)
    for(let j=2;j<points.length;j++)faces.push(base,base+j-1,base+j)
  }

  for(const f of features){
    const points=Array.from({length:f.p.length/2},(_,i):Point=>[f.p[2*i],f.p[2*i+1]])
    const profile=profileOf(points)
    for(let j=0;j<f.i.length;j+=3){
      surfacePatch([points[f.i[j]],points[f.i[j+1]],points[f.i[j+2]]],profile)
    }
    const edges:Edge[]=[]
    let first=0
    for(const end of [...f.holes,points.length]){
      for(let i=first;i<end;i++){
        const a=points[i],b=points[i+1===end?first:i+1]
        const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len2=dx*dx+dz*dz
        if(!len2)continue
        const edge={x,z,dx,dz,len2,profile}
        edges.push(edge)
        // Adjacent polygons share a seam. It has no retaining wall.
        const key=a[0]<b[0] || a[0]===b[0] && a[1]<b[1] ? a+'|'+b : b+'|'+a
        if(!shores.delete(key))shores.set(key,edge)
      }
      first=end
    }
    regions.push({edges,level:profile.level})
  }
  for(const {x,z,dx,dz,len2,profile} of shores.values()){
    const len=Math.sqrt(len2),nx=dz*2/len,nz=-dx*2/len
    // Extend the surface under the bank to meet the antialiased texture cutout.
    surfacePatch([[x+nx,z+nz],[x-nx,z-nz],[x+dx-nx,z+dz-nz],[x+dx+nx,z+dz+nz]],profile)
  }
  const mesh=new Masonry()
  embankments(shores,mesh)
  if(roads.length)terraces(mesh)
  const clearance=crossings(mesh,regions,roads,paths)
  const surface=new BufferGeometry(),banks=mesh.build()
  surface.setAttribute('position',new Float32BufferAttribute(vertices,3))
  surface.setIndex(faces)
  function mirrorLevel(x:number,z:number){
    let best=Infinity,height=0
    for(const region of regions){
      let inside=false
      for(const edge of region.edges){
        const {dx,dz,len2}=edge
        const u=x-edge.x,v=z-edge.z
        if((v<0)!==(v<dz) && u<dx*v/dz)inside=!inside
        // Project onto the closest shoreline segment, including its endpoints.
        const t=MathUtils.clamp((u*dx+v*dz)/len2,0,1)
        const d=(u-t*dx)**2+(v-t*dz)**2
        if(d<best){
          best=d
          height=region.level(edge.x+t*dx,edge.z+t*dz)
        }
      }
      if(inside)return region.level(x,z)
    }
    return height
  }
  return {surface,banks,mirrorLevel,clearance}
}
