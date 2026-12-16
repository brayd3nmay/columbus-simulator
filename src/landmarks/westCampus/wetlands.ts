import * as T from 'three'
import { random, type City, type Footprint } from '../../data'
import { elevation } from '../../elevation'
import { band, curtain, ivy, steel, stone } from './atlas'
import { back, cream, frame, left, sides, trim, type District, type Site } from './geometry'
import { radio } from './research'

/** The two experimental cells, smaller teaching pond and oxbow, traced
 * from the 2025 orthophoto. The waterline and seasonal reeds are estimates.
 * The intersecting research walks follow the OSM footbridge centrelines.
 * https://senr.osu.edu/ORWRP */
type Pond=Footprint & {level:number}
function pond(level:number,p:number[]):Pond {
  const controls=Array.from({length:p.length/2},(_,j)=>new T.Vector3(p[j*2],0,p[j*2+1]))
  const line=new T.CatmullRomCurve3(controls,true,'centripetal')
  const points=line.getPoints(controls.length*3).slice(0,-1).map(v=>new T.Vector2(v.x,v.z))
  return {level,p:points.flatMap(v=>[v.x,v.y]),i:T.ShapeUtils.triangulateShape(points,[]).flat(),holes:[]}
}
const ponds=[
  pond(12.006,[-624,-3971,-614,-3979,-603,-3986,-589,-3983,-582,-3972,-585,-3950,-592,-3926,-596,-3902,
    -592,-3881,-579,-3863,-570,-3842,-573,-3832,-591,-3829,-615,-3840,-629,-3853,-637,-3873,-641,-3890,-644,-3921,-642,-3941,-634,-3959]),
  pond(11.427,[-564,-3964,-559,-3975,-544,-3979,-527,-3972,-511,-3958,-501,-3941,-494,-3920,-491,-3900,
    -493,-3879,-497,-3861,-505,-3844,-514,-3831,-528,-3817,-543,-3815,-555,-3827,-545,-3853,-533,-3875,-524,-3890,-522,-3909,-530,-3927,-545,-3940,-557,-3950]),
  pond(10.824,[-611,-3765,-602,-3778,-595,-3764,-590,-3742,-602,-3745,-610,-3750]),
  pond(10.827,[-537,-3773,-515,-3788,-495,-3808,-478,-3833,-462,-3825,-472,-3784,-458,-3753,-461,-3702,-481,-3676,-493,-3670,-509,-3705,-530,-3718])
]

function openWater(x:number,z:number){
  for(const {p} of ponds){
    let inside=false
    for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
      if((p[a+1]>z)!==(p[b+1]>z)&&x<p[a]+(p[b]-p[a])*(z-p[a+1])/(p[b+1]-p[a+1]))inside=!inside
    }
    if(inside)return true
  }
  return false
}

export function prepareWetlands(city:City){
  const trees=city.trees
  for(let i=trees.length-3;i>=0;i-=3){
    const x=trees[i],z=trees[i+1]
    if(x> -646&&x< -450&&z> -3988&&z< -3660&&openWater(x,z))trees.splice(i,3)
  }
}

function heffner(s:Site) {
  s.block(0,0,16.544,65.371,4.334,stone,-1.73,0xe9eae2)
  s.coping(0,0,16.733,65.63,4.367,trim,.484)
  for(const k of sides){
    const f=s.face(k*8.374,0,k*90)
    for(let i=-5;i<=5;i++){
      const x=i*5.746
      s.main.strip(f,x,3.035,.04,5.63,.818,band)
      s.near.box(f,x+2.725,2.444,.126,.283,3.341,.327,0x926948)
    }
    s.main.box(f,0,4.105,.659,66.933,.334,1.823,0x78543d)
    s.main.box(f,0,4.309,1.371,67.084,.282,.312,trim)
    const end=s.face(0,k*32.749,k>0?0:back)
    const door=frame(end,k*1.913,0)
    s.main.strip(end,0,.457,.04,14.991,3.566,steel,3,0xbd8964)
    s.main.box(end,-2.863*k,1.793,.172,.493,4.492,.649,cream)
    s.sideDoor(door)
    s.path(door,2.206,5.618)
  }
  const front=s.face(-8.373,7.153,left)
  s.main.strip(front,0,.154,.088,7.728,3.557,curtain)
  s.portal(frame(front,0,.16),'HEFFNER WETLAND CENTER',4.132,.078,1.647)
  s.path(front,4.289,8.112)
  s.sideDoor(s.face(-8.428,-16.981,left))
  for(const x of [-16.713,-10.934,10.647,17.773])s.shrub(front,x,1.678,.732)
  s.air(5.674,17.425,4.392,3.762,4.394,.417)
  s.air(6.554,-16.612,4.388,1.172,2.698,.492)
}

function sandefur(s:Site){
  const f=s.f,color=0x697775,deck=0x899690
  s.main.box(f,0,3.517,0,6.689,.417,6.82,deck)
  for(const k of sides)for(const j of sides){
    s.main.box(f,k*2.97,2.711,j*2.983,.225,7.237,.238,color)
    s.main.slat(f(k*2.932,.167,j*2.988),f(-k*2.933,3.273,j*2.984),.175,color)
  }
  s.main.quad(f(-3.581,6.704,3.477),f(3.582,7.963,3.477),
    f(3.582,7.963,-3.477),f(-3.581,6.704,-3.477),0x9e744b,steel)
  for(const k of sides){
    s.main.box(f,3.006,6.191,k*3.003,.182,3.305,.187,0x966948)
    s.near.slat(f(-3.563,6.689,k*3.463),f(3.548,7.931,k*3.463),.239,0x976046)
  }
  // The observation ramp reverses at the landing. Handrails, braces and
  // the lower stairs are visible from the adjacent Olentangy Trail.
  function span(x0:number,z0:number,y0:number,x1:number,z1:number,y1:number,w:number){
    const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz)
    const at=(t:number,k:number,h:number)=>f(x0+t*dx+k*dz/length*w*.5,y0+(y1-y0)*t+h,z0+t*dz-k*dx/length*w*.5)
    s.main.quad(at(0,-1,0),at(1,-1,0),at(1,1,0),at(0,1,0),deck)
    for(const k of sides){
      s.main.quad(at(0,k,-.212),at(0,k,.141),at(1,k,.141),at(1,k,-.212),color)
      s.main.slat(at(0,k,1.138),at(1,k,1.138),.129,deck)
      const n=Math.ceil(length/1.843)
      for(let j=0;j<=n;j++){
        const t=j/n
        const a=x0+t*dx+k*dz/length*w*.5,b=z0+t*dz-k*dx/length*w*.5
        const y=y0+(y1-y0)*t
        s.near.box(f,a,y*.5+.266,b,.126,y+1.968,.126,color)
      }
      const m=Math.ceil(length/.374)
      for(let j=1;j<m;j++){
        const t=j/m
        s.near.box(f,x0+t*dx+k*dz/length*w*.5,y0+(y1-y0)*t+.563,z0+t*dz-k*dx/length*w*.5,.051,1.106,.051,color)
      }
    }
  }
  span(-1.246,3.186,3.676,1.361,31.445,2.032,2.047)
  span(-1.127,31.843,2.032,-6.522,4.527,.139,2.018)
  s.main.box(f,0,1.876,31.446,5.074,.342,1.947,deck)
  for(let i=0;i<11;i++)s.near.box(f,.123,1.996-.178*i,32.44+i*.315,1.595,.186,.329,color)
  for(const k of sides){
    s.near.slat(f(.12+.723*k,3.139,32.24),f(.12+.723*k,1.154,35.657),.143,deck)
    s.main.box(f,.12+.723*k,.407,35.617,.154,1.561,.168,color)
  }
}

function boardwalks(d:District){
  const main=d.main,near=d.near
  let k=0
  for(const {bridge,p,w} of d.city.paths){
    if(!bridge||p[0]< -648||p[0]> -477||p[1]< -3999||p[1]> -3805)continue
    // The LiDAR grade drops under the bridges. Rigid horizontal decking
    // keeps the walking surface above the water even at a crossing.
    const level=p[0]< -566?ponds[0].level:ponds[1].level
    main.start(level)
    near.start(level)
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1]
      const length=Math.hypot(dx,dz),n=Math.ceil(length/1.67)
      const y=.107+(k++%5)*.009
      const point=(j:number,t:number,h:number):[number,number,number]=>[
        p[i-2]-d.x+dx*j/n+dz*t/length,h,p[i-1]-d.z+dz*j/n-dx*t/length]
      for(let j=0;j<n;j++){
        const edge=w*.5+.12
        main.quad(point(j,edge,y),point(j+1,edge,y),point(j+1,-edge,y),point(j,-edge,y),0xa58061,steel)
        for(const sign of sides){
          const x=edge*sign
          near.quad(point(j,x,y+.077),point(j+1,x,y+.077),point(j+1,x,-.37),point(j,x,-.37),0x685040)
          const u=x-sign*.154
          near.quad(point(j,x,y+.08),point(j+1,x,y+.08),point(j+1,u,y+.076),point(j,u,y+.076),0xb9a38d)
          if(j%4===1){
            const [u,,v]=point(j,x,.1)
            near.box((a,h,b=0)=>[u+a,h,v+b],0,.018,0,.144,.581,.155,0x5c4e3b)
          }
        }
      }
    }
  }
}

function reeds(d:District){
  const rng=random(2994),near=d.near
  near.start()
  const abutments=d.city.paths.filter(p=>p.bridge&&p.p[0]> -654&&p.p[0]< -462&&p.p[1]< -3810)
  function nearWalk(x:number,z:number) {
    for(const {p,w} of abutments)for(let i=2;i<p.length;i+=2){
      const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      if(Math.hypot(a+dx*t-x,b+dz*t-z)<w*.5+.577)return true
    }
    return false
  }
  for(const {p,level} of ponds){
    // Connect the bank to the flat waterline even where the ground grid
    // falls away on the naturally lower side of the oxbow.
    const edge=(j:number,t:number):[number,number,number]=>{
      const a=(j+2)%p.length,b=(j+p.length-2)%p.length
      const dx=p[a]-p[b],dz=p[a+1]-p[b+1],w=t/Math.hypot(dx,dz)
      const x=p[j]+dz*w,z=p[j+1]-dx*w
      return [x-d.x,t?elevation(x,z)-level+.076:.022,z-d.z]
    }
    near.start(level)
    for(let j=0,k=p.length-2;j<p.length;k=j,j+=2)
      near.quad(edge(k,0),edge(j,0),edge(j,1.499),edge(k,1.499),0xe9d88b,ivy)
    near.start()
    for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
      const dx=p[j]-p[k],dz=p[j+1]-p[k+1],n=Math.ceil(Math.hypot(dx,dz)/1.166)
      for(let i=0;i<n;i++){
        const x=p[k]+dx*i/n+rng()*2.782-1.391,z=p[k+1]+dz*i/n+rng()*2.782-1.391
        if(nearWalk(x,z))continue
        const color=rng()<.37?0xa88c45:rng()<.53?0x7b8b42:0xaa8049
        for(let q=0;q<5;q++){
          const a=x-d.x+rng()*1.434-.717,b=z-d.z+rng()*1.285-.642,h=.54+rng()*1.128
          const u=(rng()-.5)*.327,v=(rng()-.5)*.287
          near.quad([a-u*.5,-.227,b-v*.5],[a+u*.5,-.227,b+v*.5],[a+u,h,b+v],[a+u*.413,h*.823,b+v*.473],color)
        }
      }
    }
  }
}

/** Water remains level while each adjacent bank and boardwalk follows
 * the elevation grid. A tiny scrolling normal map gives moving highlights. */
export function wetlandSurface(city:City){
  // Register navigation outlines when the landmarks mount, after terrain
  // creation. These shallow cells use planks instead of the city's concrete
  // viaduct generator. OSM footbridges remain passable across each outline.
  for(const wet of ponds)if(!city.water.includes(wet))city.water.push(wet)
  const xyz:number[]=[],uv:number[]=[],index:number[]=[]
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=768
  const pen=canvas.getContext('2d')!,rng=random(7435)
  pen.fillStyle='#28616a'
  pen.fillRect(0,0,512,768)
  const x=-566,z=-3900,y=elevation(x,z)
  for(const {level,p,i} of ponds){
    const base=xyz.length/3
    for(const j of i)index.push(j+base)
    pen.beginPath()
    for(let j=0;j<p.length;j+=2){
      const u=(p[j]+685)*2,v=(p[j+1]+4024)*2
      xyz.push(p[j]-x,level-y,p[j+1]-z)
      uv.push(u/512,1-v/768)
      pen.lineTo(u,v)
    }
    pen.closePath()
    pen.lineJoin='round'
    pen.fillStyle=level<11?'#425e52':'#245661'
    pen.fill()
    for(const width of [108,58,31,14,7]){
      pen.strokeStyle=level<11?'#3445354c':'#526f4b49'
      pen.lineWidth=width
      pen.stroke()
    }
  }
  for(let i=0;i<820;i++){
    const u=rng()*512,v=rng()*768,r=2+rng()*38
    const gradient=pen.createRadialGradient(u,v,0,u,v,r)
    gradient.addColorStop(0,i%3?'#071c191d':'#bdcea821')
    gradient.addColorStop(1,'#131d1e00')
    pen.fillStyle=gradient
    pen.fillRect(u-r,v-r,r*2,r*2)
  }
  const albedo=new T.CanvasTexture(canvas)
  albedo.colorSpace=T.SRGBColorSpace
  const geometry=new T.BufferGeometry()
  geometry.setIndex(index)
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  const map=new Uint8Array(128*128*4)
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
    const k=(j*128+i)*4,u=i*Math.PI/64,v=j*Math.PI/64
    map[k]=128+9*Math.sin(u*3+v*9)+6*Math.cos(u*5-v*13)+rng()*14-7
    map[k+1]=128+9*Math.sin(u*2+v*9+Math.sin(u*7))+12*Math.cos(u*7+v*21)+rng()*21-10
    map[k+2]=248
    map[k+3]=255
  }
  const normalMap=new T.DataTexture(map,128,128)
  normalMap.wrapS=normalMap.wrapT=T.RepeatWrapping
  normalMap.generateMipmaps=true
  normalMap.minFilter=T.LinearMipMapLinearFilter
  normalMap.magFilter=T.LinearFilter
  normalMap.needsUpdate=true
  normalMap.repeat.set(19.3,51.88)
  const material=new T.MeshPhongMaterial({side:T.DoubleSide,map:albedo,
    shininess:69,specular:0x93b2b8,normalMap})
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef USE_FOG
        float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight=mix(outgoingLight,fogColor,0.056+0.416*grazing);
      #endif
      #include <opaque_fragment>`)
  }
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,0,z)
  mesh.userData.elevationAnchor=[x,z]
  mesh.name='Olentangy River Wetland Research Park • ponds'
  mesh.onBeforeRender=()=>{normalMap.offset.y=(performance.now()*.000027)%1}
  return mesh
}

export function wetlands(d:District){
  heffner(d.parcel('heffner'))
  sandefur(d.parcel('sandefur'))
  radio(d.parcel('radio'))
  boardwalks(d)
  reeds(d)
}
