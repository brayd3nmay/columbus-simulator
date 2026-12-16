import * as T from 'three'
import { random } from '../data'
import { elevation } from '../elevation'
import { haloArt, stoneArt } from './stadium/artwork'
import { Batch, bay, type Bay } from './stadium/geometry'
import { addPark } from './towers/park'

type Site = [number, number]

/** OpenStreetMap building and building:part outlines, projected east/south in meters.
 * The towers have different rotations. Their podiums are hexagons, the upper plans
 * alternate paired recessed window bays with solid precast end walls. */
const morrill: Site[] = [
  [-863.6,-1680.09],[-856.45,-1682.6],[-855.16,-1689.81],[-846.34,-1692.82],
  [-840.62,-1688.06],[-833.67,-1690.6],[-826.78,-1684.53],[-828.22,-1677.13],
  [-822.77,-1672.47],[-824.79,-1663.26],[-831.47,-1660.75],[-832.18,-1653.82],
  [-841.68,-1650.35],[-847.07,-1654.76],[-854.04,-1652.57],[-861.14,-1658.67],
  [-859.67,-1665.98],[-865.31,-1670.86]
]
const lincoln: Site[] = [
  [-866.85,-1503.63],[-867.74,-1510.9],[-860.18,-1516.35],[-853.32,-1513.46],
  [-847.42,-1517.91],[-839.06,-1514.12],[-838.25,-1506.63],[-831.67,-1503.75],
  [-830.91,-1494.36],[-836.56,-1490.01],[-835.2,-1483.19],[-843.27,-1477.09],
  [-849.71,-1479.73],[-855.74,-1475.61],[-864.32,-1479.37],[-865.06,-1486.78],
  [-871.87,-1489.82],[-872.96,-1499.14]
]
const morrillBase: Site[] = [
  [-866.26,-1690.24],[-837.96,-1700.04],[-816.79,-1681.18],
  [-821.99,-1652.75],[-849.35,-1642.78],[-871.74,-1661.73]
]
const lincolnBase: Site[] = [
  [-854.99,-1525.71],[-828.46,-1513.43],[-825.11,-1485.13],
  [-848.59,-1468.29],[-875.09,-1479.81],[-877.87,-1508.65]
]

function wall(a: Site, b: Site): [Bay,number] {
  const dx=a[0]-b[0], dz=a[1]-b[1]
  return [bay((a[0]+b[0])/2, (a[1]+b[1])/2, Math.atan2(-dz,dx)), Math.hypot(dx,dz)]
}

function facadeLights() {
  const c=document.createElement('canvas')
  c.width=64
  c.height=256
  const pen=c.getContext('2d')!
  const wash=pen.createLinearGradient(0,256,0,0)
  wash.addColorStop(0,'#ffdda1')
  wash.addColorStop(.12,'#d0ac87')
  wash.addColorStop(.52,'#856e5e')
  wash.addColorStop(1,'#4b423a')
  pen.fillStyle=wash
  pen.fillRect(0,0,64,256)
  for(const x of [12,32,52]){
    const cone=pen.createRadialGradient(x,255,0,x,255,21)
    cone.addColorStop(0,'white')
    cone.addColorStop(1,'rgba(255,224,160,0)')
    pen.fillStyle=cone
    pen.fillRect(0,225,64,31)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  return map
}

function entries() {
  const c=document.createElement('canvas')
  c.width=768
  c.height=192
  const pen=c.getContext('2d')!
  pen.fillStyle='#302e32'
  pen.fillRect(0,0,768,192)
  pen.fillStyle='#cb1736'
  pen.fillRect(0,0,16,192)
  pen.fillStyle='#ffffff'
  pen.font='bold 54px Arial, sans-serif'
  pen.textAlign='center'
  for(const [i,name] of ['MORRILL  TOWER','LINCOLN  TOWER'].entries()){
    pen.fillText(name,384,68+96*i)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function createTowers(): T.Group {
  const group=new T.Group()
  group.name='Morrill and Lincoln Towers • Lincoln Tower Park'
  const rng=random(1965)
  const batch=(emission=0, intensity=0, map: T.Texture|null=null, light: T.Texture|null=null)=>{
    const material=new T.MeshLambertMaterial({
      vertexColors:true, side:T.DoubleSide, map,
      emissive:emission, emissiveIntensity:intensity, emissiveMap:light
    })
    material.userData.night=!!emission
    return new Batch(material)
  }
  const labels=entries()
  const signs=batch(0xffeacc,.8,labels,labels)
  const masonry=batch(0x493224,.24,stoneArt())
  const ivory=batch(0xffffff,.82,null,facadeLights())
  const solid=batch()
  const warm=batch(0xffbd77,.94)
  const cool=batch(0x9dc6fe,.56)
  const beacon=batch(0xff1d09,3)
  const flood=batch(0xc9e2ff,1.8)
  const glowMap=haloArt()
  const shade=new Batch(new T.MeshBasicMaterial({
    color:0x140e1b, map:glowMap, transparent:true, opacity:.64, depthWrite:false,
    side:T.DoubleSide, forceSinglePass:true
  }))
  const glow=new Batch(new T.MeshBasicMaterial({
    map:glowMap, vertexColors:true, side:T.DoubleSide, blending:T.AdditiveBlending,
    forceSinglePass:true, depthWrite:false, transparent:true
  }))
  const glass=()=>rng()<.48 ? solid : rng()<.73 ? warm : cool
  const trim=0xf1ede5, joint=0xa9a398, metal=0x39373b

  function contact(f: Bay, y: number, width: number, depth: number) {
    shade.quad(f(-width/2,y,depth/2),f(width/2,y,depth/2),
      f(width/2,y,-depth/2),f(-width/2,y,-depth/2))
  }

  // The 2022 3DEP survey puts the roof decks of these two towers within
  // 3 cm of each other in NAVD88. The local ground below Lincoln is higher.
  const podiumRoof=14.33, roofDeck=72.34, floorHeight=2.625
  const apartments=20*floorHeight
  const louver=podiumRoof+apartments, cap=69.08

  function podium(f: Bay,w: number) {
    solid.panel(f,0,podiumRoof/2,0,w,podiumRoof,0xbeb29e)
    contact(f,.057,61,15)
    for(const [height,depth,h] of [[.5,.15,1],[4.4,.35,.85],[8.86,.63,1.7],[13.81,.76,1.28]]) {
      solid.box(f,0,height,depth/2,w+depth, h,depth,trim)
      solid.panel(f,0,height-h*.5-.11,.08,w,.21,metal)
    }
    for(const y of [2.5,6.44,11.41]){
      const n=18
      solid.panel(f,0,y,.06,w,2.34,0x24252a)
      for(let k=0;k<n;k++){
        const x=(k+.5-n*.5)*w/n
        if((y===2.5 && (k<5 || k>=13)) || k===5 || k===12){
          solid.box(f,x,y,.16,w/n+.01,2.35,.35,0xddd5c7)
        } else {
          glass().panel(f,x,y,.09,w/n-.11,2.12,0x445569)
          solid.panel(f,x,y+.63,.12,w/n,.065,metal)
        }
      }
    }
    solid.box(f,0,podiumRoof+.2,.02,w+.15,.16,.36,joint)
  }

  function entry(f: Bay, isMorrill: boolean, y: number){
    const canopy=y>4?1.54:2.34
    solid.box(f,0,y+1.42,.3,5.8,2.84,.46,metal)
    solid.box(f,0,y+2.87,canopy/2,7.34,.24,canopy,0x5b5959)
    solid.box(f,0,y+3.22,canopy-.12,7.2,.89,.32,0x383437)
    const v=isMorrill ? .5 : 0
    signs.quad(f(-3.52,y+2.83,canopy+.067),f(3.52,y+2.83,canopy+.067),
      f(3.52,y+3.61,canopy+.067),f(-3.52,y+3.61,canopy+.067),0xffffff,[0,v,1,v+.5])
    for(const side of [-1,1]){
      // Recessed glass pair, sidelights and bronze push bars.
      solid.box(f,3.13*side,y+1.4,.34,.46,2.8,.68,trim)
      cool.panel(f,.6*side,y+1.32,.565,1.09,2.38,0x39546a)
      warm.panel(f,2*side,y+1.44,.565,1.43,2.04,0x647585)
      solid.box(f,.18*side,y+1.12,.64,.053,.53,.06,trim)
      solid.panel(f,2*side,y+1.3,.595,1.51,.1,metal)
      warm.box(f,2.55*side,y+2.71,canopy*.68,.72,.085,.26,trim)
      glow.panel(f,2.55*side,y+2.65,canopy*.7,3.6,2.24,0xffc885)
    }
    if(y<1)solid.box(f,0,.055,1.68,7.1,.11,3.35,0xb2aca0)
  }

  function rooms(f: Bay,w: number) {
    masonry.panel(f,0,podiumRoof+apartments/2,0,w,apartments,0xc29975)
    solid.panel(f,0,(louver+cap)/2,0,w,cap-louver,0x292731)
    for(let i=0;i<11;i++)solid.panel(f,0,louver+.055+i*.21,.045,w,.064,0x565354)
    for(let floor=0;floor<20;floor++){
      const y=podiumRoof+(floor+.5)*floorHeight
      for(const side of [-1,1]){
        const x=side*(w/2-1)
        solid.panel(f,x,y,.025,1.17,1.32,0x463d36)
        glass().panel(f,x,y,.064,.99,1.13,0x475c72)
        solid.panel(f,x,y+.29,.094,1.08,.066,0x332f2d)
        solid.panel(f,x,y-.67,.1,1.24,.1,0xd9caba)
      }
    }
  }

  function precast(f: Bay,w: number) {
    ivory.panel(f,0,(podiumRoof+cap)/2,0,w,cap-podiumRoof,0xf1ede2)
    for(let i=1;i<=20;i++)solid.panel(f,0,podiumRoof+i*floorHeight,.04,w,.046,joint)
    for(const x of [-1,1])solid.box(f,x*(w/2-.1),(podiumRoof+cap)/2,.03,.19,cap-podiumRoof+.08,.19,0xdad4ca)
    for(const x of [-3,0,3]) {
      solid.box(f,x,podiumRoof+.22,.87,.63,.33,.45,metal)
      warm.box(f,x,podiumRoof+.44,.87,.54,.15,.3,trim)
    }
    solid.box(f,0,roofDeck+1.1,0,.15,1.5,.15,metal)
    beacon.box(f,0,roofDeck+2,0,.4,.46,.4,0xc12219)
    for(const s of [-1,1])glow.panel(f,0,roofDeck+2,.31*s,4,4,0xff230d)
  }

  function levels(center: Site, outline: Site[], low=false){
    const y=low?podiumRoof:roofDeck
    const [x,z]=center
    outline.forEach((a,i)=>{
      const b=outline[(i+1)%outline.length]
      const [f,w]=wall(a,b)
      const roof=low ? 0x9b9390 : 0x7a6860
      solid.quad([x,y,z],[a[0],y,a[1]],f(0,y),[b[0],y,b[1]],roof)
      if(low) {
        podium(f,w)
        const eastBay=outline===morrillBase ? 2 : 1
        if(i===eastBay || i===(eastBay+3)%6)entry(f,outline===morrillBase,i===eastBay?4.85:0)
        if(i===(outline===morrillBase?4:5))entry(f,outline===morrillBase,4.85)
        return
      }
      contact(f,podiumRoof+.04,2.7*w,15)
      if(w>8.5)precast(f,w)
      else rooms(f,w)
      solid.box(f,0,(cap+roofDeck)/2+.2,0,w+.45,roofDeck-cap+.4,.72,trim)
      solid.box(f,0,roofDeck+.58,.05,w+.62,.36,.92,0xdbd6c9)
      solid.panel(f,0,cap+.09,.39,w,.15,joint)
      if(w>8.5){
        for(const side of [-1,1]){
          const offset=side*2.7
          solid.box(f,offset,roofDeck+.17,-3.2,2.34,.47,2.1,0x544b48)
          solid.box(f,offset,roofDeck+.72,-3.2,2.1,.78,1.76,0xcdc8bd)
          solid.box(f,offset,roofDeck+1.13,-3.2,1.54,.14,1.34,0x52515a)
          for(let j=-2;j<=2;j++)solid.box(f,offset+.28*j,roofDeck+1.25,-3.2,.09,.13,1.35,joint)
        }
      }
    })
    if(!low){
      const f=bay(x,z,Math.PI/12)
      solid.box(f,0,74.30,0,8,4.02,8.5,trim)
      solid.box(f,0,76.36,0,8.3,.25,8.8,0xad9f92)
      solid.box(f,0,76.52,0,7.7,.17,8.1,0x554d4c)
      for(const s of [-1,1])solid.box(f,0,74.44,4.26*s,2,2.9,.2,0x655b54)
      for(let i=0;i<16;i++){
        const vent=bay(x,z,i*2.4)
        solid.box(vent,0,roofDeck+.48,-8.4-(i%3),.95,.96,.95,0xc1b8a9)
        solid.box(vent,0,roofDeck+.99,-8.4-(i%3),.76,.11,.76,metal)
      }
    }
  }

  function walkway(a: Site,b: Site,stairs=false, street=false) {
    const [f,w]=wall(a,b)
    contact(f,.044,2.1*w,13)
    if(stairs){
      const n=28
      for(let i=0;i<n;i++){
        const h=(i+1)*4.85/n
        const x=(i+.5)*w/n-w*.5
        solid.box(f,x,h*.5,0,w/n+.01,h,4.14,0xb5aca4)
        for(const s of [-1,1])solid.box(f,x,h+.5,s*2,.08,1.1,.08,metal)
      }
      for(const s of [-1,1]){
        solid.quad(f(-w/2,1,2*s),f(w/2,5.85,2*s),f(w/2,5.97,2*s),f(-w/2,1.12,2*s),metal)
      }
      return
    }
    solid.box(f,0,4.53,0,w+.2,.64,4.2,0xb0a89b)
    for(const s of [-1,1]){
      solid.box(f,0,5.92,s*2,w,.14,.18,metal)
      solid.box(f,0,5.22,s*2,w,.11,.11,metal)
      const n=Math.ceil(w/1.4)
      for(let i=0;i<=n;i++)solid.box(f,(i/n-.5)*w,5.36,s*2,.095,1.1,.1,metal)
      // The crosswalk's long western span clears both lanes of Cannon Drive.
      for(let x=street ? .7 : 5;x<w;x+=11){
        if(street&&x>4&&x<14)continue
        solid.box(f,x-w/2,2.14,1.6*s,.5,4.28,.55,joint)
      }
    }
  }

  const towers:[Site,Site[],Site[]][]=[
    [[-844.17,-1671.46],morrillBase,morrill],
    [[-851.7,-1496.91],lincolnBase,lincoln]
  ]
  for(const [center,base,plan] of towers){
    levels(center,base,true)
    levels(center,plan)
  }
  walkway([-820,-1667.11],[-799.45,-1663.66])
  walkway([-799.45,-1663.66],[-789.1,-1662],true)
  walkway([-862.7,-1654.09],[-857.58,-1648.08])
  walkway([-857.58,-1648.08],[-861.27,-1629.89])
  walkway([-861.27,-1629.89],[-895.4,-1636.47],false,true)
  for(const [x,z] of [[-861.27,-1629.89],[-857.58,-1648.08]]) {
    const f=bay(x,z,-.19)
    solid.box(f,0,4.52,0,4.21,.635,4.21,0xb0a89b)
    solid.box(f,0,2.13,0,.66,4.26,.66,joint)
  }
  walkway([-895.4,-1636.47],[-906.95,-1638.75],true)
  walkway([-828,-1499.65],[-804.5,-1501.79])
  walkway([-804.5,-1501.79],[-794.3,-1502.82],true)
  walkway([-863.1,-1519.2],[-865.13,-1539.51])
  walkway([-865.13,-1539.51],[-866.1,-1549.7],true)

  addPark(group,solid,flood,glow,shade)
  for(const [name,part] of Object.entries({shade,signs,solid,masonry,ivory,warm,cool,beacon,flood,glow})){
    part.addTo(group,'Towers • '+name)
  }
  // Keep the roof and residential floors rigid even though the park, porch
  // steps and footbridges share these batches and follow the local terrain.
  for(const child of group.children){
    if(!(child instanceof T.Mesh)||!child.name.startsWith('Towers •'))continue
    const positions=child.geometry.getAttribute('position')
    const offsets=new Float32Array(positions.count)
    for(let i=0;i<positions.count;i++){
      const y=positions.getY(i)
      if(y<8)continue
      const x=positions.getX(i),z=positions.getZ(i)
      for(const [[cx,cz],,plan] of towers){
        if((x-cx)**2+(z-cz)**2>40**2)continue
        const roofOffset=plan===lincoln ? -.15 : 0
        offsets[i]=elevation(cx,cz)-elevation(x,z)+roofOffset
      }
    }
    child.geometry.setAttribute('groundOffset',new T.BufferAttribute(offsets,1))
  }
  return group
}
