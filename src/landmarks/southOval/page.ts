import { Mesh, MeshLambertMaterial, PlaneGeometry } from 'three'
import { Masonry, iron, lamp, ledge, stone, trim, type Paint } from '../oval/masonry'
import { building, cream, dim, entry, fans, lit, pale, sash, sign, stairs, zinc } from './details'

const clay: Paint={color:0xa97058,finish:'slate'}
const center=-.56

function wing(m:Masonry,width:number,bays:number){
  for(let i=0;i<bays;i++){
    const x=(i+.5-bays/2)*(width-4.15)/bays
    sash(m,x,.68,0,1.37,1.94,2,.36,0x543637)
    sash(m,x,4.74,0,1.5,3.6,2,.4,0x592f30)
    sash(m,x,10.13,0,1.42,2.63,2,.39,0x592f30)
    sash(m,x,13.63,0,1.38,.91,2,0,iron,m.windowLight(),false)
    m.panel(0x663438,x,7.26,.105,1.5,.065)
    m.box(cream,x,8.44,.1,2,.51,.24)
    m.box(ledge,x,8.93,.155,2.2,.085,.28)
    m.panel(0xc6b69a,x,9.11,.022,1.96,.61)
  }
  for(const s of [-1,1]){
    for(const inset of [.65,1.68]){
      const x=s*(width/2-inset)
      m.box(pale,x,3.45,.073,.62,9.75,.2)
      m.box(ledge,x,3.46,.098,.75,.31,.225)
      m.box(cream,x,12.84,.12,.83,.32,.29)
    }
  }
  for(let i=1;i<8;i++)m.panel(0x988c7b,0,i*.431,.042,width,.023)
  for(const y of [3.32,13.12,15.01])m.box(cream,0,y,.062,width+.25,.24,.22)
  m.box(trim,0,15.32,.22,width+.78,.2,.37)
}

// The four retained columns stand outside a modern glass wall. Vary the
// radius around each shaft to catch a streak of light on every flute.
function ionic(m:Masonry,x:number){
  const z=16.83
  m.box(ledge,x,3.22,z,1.28,.19,1.28)
  m.drum(0xd8c4a2,x,3.41,z,.61,.2,.54,20)
  m.drum(trim,x,3.61,z,.56,.14,.47,20)
  const count=60
  const point=(i:number,h:number):[number,number,number]=>{
    const r=(h===0 ? .493 : .404)-(i%3===1 ? .035 : 0)
    const theta=Math.PI*2*i/count
    return [x+r*Math.sin(theta),h?13.05:3.75,z+r*Math.cos(theta)]
  }
  for(let j=0;j<count;j++)m.face(0xeee0c6,point(j,0),point(j+1,0),point(j+1,1),point(j,1))
  m.drum(ledge,x,13.05,z,.42,.12,.5,16)
  m.drum(trim,x,13.17,z,.52,.23,.6,16)
  m.box(0xe2d4b8,x,13.38,z,1.36,.24,1.2)
  for(const s of [-1,1]){
    const u=x+s*.55
    m.arc(0xbdac95,u,13.37,z+.62,.244,.244,0,true)
    m.arc(trim,u,13.37,z+.64,.251,.251,.054,true)
    m.arc(trim,u,13.37,z+.65,.126,.126,.068,true)
  }
  m.uplight(x,3.3,z+.58,2.1,9.2)
}

function atrium(m:Masonry){
  const z=15.63
  // The recessed lobby gives the glass real parallax from College Road.
  m.box(0x87765d,0,-1,8.22,17.24,16.52,2.26)
  m.box(0x8c7463,0,-1,12.31,17.24,4.22,5.91)
  for(const y of [3.24,8.37,13.08]){
    m.box(0x464b4c,0,y,10.55,17.22,.22,2.39)
    for(let i=-4;i<=4;i++){
      m.panel(i%3===0?dim:lit,i*1.84,y+.24,9.43,1.71,y>12?1.99:4.27,.5)
      m.box(iron,i*1.84,y+.15,11.74,.064,1.09,.064)
      if(y<12)m.panel(lamp,i*1.84,y+4.21,9.45,1.12,.07)
    }
    m.box(iron,0,y+1.25,11.74,17.15,.056,.064)
  }
  for(const s of [-1,1]){
    entry(m,s*7.51,.14,15.25,1.51,2.82,0xdbe2dc)
    entry(m,s*7.39,3.23,z,1.11,2.51,zinc)
    for(const y of [3.21,8.4])m.box(0xbdbfbe,s*7.82,y,12.5,1.56,.22,6.4)
  }
  for(let i=-6;i<=6;i++)m.box(0x334246,i*1.312,3.17,z,.052,12.27,.086)
  for(const y of [3.25,6.7,10.32,13.4,14.65])m.box(0x212f36,0,y,z,17.22,.051,.107)
  // Vertical flag and the two faculty banners hang between the galleries.
  for(let i=0;i<13;i++)m.panel(i%2===0?0xb64343:0xe6ddcb,(i-6)*.217,5.14,12.91,.217,4.99)
  m.panel(0x394561,0,8.03,12.94,2.82,2.1)
  for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
    m.panel(trim,(j-2.5+.5*(i%2))*.45,8.15+i*.218,12.965,.072,.075)
  }
  for(const x of [-5.74,-1.91,1.91,5.74]){
    ionic(m,x)
    m.box(zinc,x,13.91,16.82,.168,1.65,.165)
  }
  m.box(cream,0,13.59,16.83,17.28,.51,1.16)
  m.box(trim,0,14.08,16.83,17.26,.096,1.22)
  m.box(0xb7b8b1,0,15.29,13.41,17.2,.23,7.86)
}

function forecourt(m:Masonry){
  const top=3.22
  stairs(m,0,17.35,12.14,1.3,5.44,top,.78,16)
  m.box(0xbcbab0,0,.42,24.71,13.66,.49,1.25)
  m.box(0x646b6c,0,2.91,16.83,17.27,.31,2.92)
  m.box(iron,0,3.22,18.43,14.08,.055,.073)
  for(let i=-5;i<=5;i++)m.box(zinc,i*1.41,3.13,18.43,.047,1.05,.053)
  for(const y of [3.97,4.16])m.box(zinc,0,y,18.43,14.13,.046,.076)
  for(const s of [-1,1]){
    const x=s*6.41
    m.box(cream,x,-.5,17.65,.82,4.71,2.22)
    m.box(0x887f73,x,4.21,17.65,.87,.12,2.22)
    const f=24.09,b=18.76
    m.face(stone,[x+.41,-.55,f],[x+.41,-.55,b],[x+.41,4.33,b],[x+.41,1.8,f])
    m.face(stone,[x-.41,-.55,b],[x-.41,-.55,f],[x-.41,1.8,f],[x-.41,4.33,b])
    m.face(0x998e80,[x-.444,1.8,f],[x+.444,1.8,f],[x+.444,4.33,b],[x-.444,4.33,b])
    m.box(cream,x,-.61,24.27,.82,2.41,.55)
    m.box(ledge,x,1.8,24.27,.92,.1,.6)
    for(let j=0;j<4;j++){
      const y=3.84-.645*j,z=18.94+1.43*j
      m.box(iron,x-s*.411,y,z,.17,.17,.29)
      m.box(lamp,x-s*.496,y+.032,z,.035,.097,.21)
      m.uplight(x-s*.36,y-.24,z+.1,1.06,1.13)
    }
  }
}

export function pageHall(){
  const m=new Masonry()
  for(const [x,width] of [[-15.87,13.4],[15.3,14.5]]){
    m.frame(x,.72,0,()=>{
      m.box(cream,0,-1.25,0,width,4.71,33.05)
      m.box(pale,0,3.46,0,width,11.93,33.05)
      for(const s of [-1,1]){
        m.frame(0,s*16.525,s>0?0:Math.PI,()=>wing(m,width,3))
        if(s*x>0)m.frame(s*width/2,0,s*Math.PI/2,()=>wing(m,33.05,8))
      }
      m.roof(clay,0,15.48,0,width+.57,3.92,33.64,.045,33.12-width)
    })
  }
  m.frame(center,0,0,()=>{
    atrium(m)
    forecourt(m)
    m.roof(clay,0,15.48,10.21,30.98,3.86,13.96,30.81,.04)
    // Back stair tower, glazed breaks and rooftop mechanical court.
    m.box(zinc,0,-1,-2.1,17.26,16.55,22.87)
    m.box(0x747474,0,15.55,-2.1,17.19,.13,22.87)
    m.frame(0,-17.19,Math.PI,()=>{
      m.box(0x9eabae,0,-1,-3.28,13.69,17.4,6.56)
      for(const s of [-1,1]){
        m.box(0x7a8289,s*6.69,0,.1,.26,16.44,.24)
        entry(m,s*7.72,.03,-3.36,1.39,2.75,zinc)
        m.panel(dim,s*7.72,3,-3.39,1.48,12.39)
      }
      for(let i=0;i<9;i++)sash(m,(i-4)*1.45,3.34,0,1.29,12.57,1,0,zinc,i%3===0?lit:dim,false)
      for(const y of [6.4,9.4,12.4])m.box(zinc,0,y,.08,13.31,.112,.12)
      m.box(concreteRoof,0,16.4,-3.31,13.88,.18,6.83)
    })
    fans(m,0,15.69,-4.43,3)
    m.box(concreteRoof,0,15.66,5.62,26.9,1.17,4.52)
    fans(m,.12,16.83,5.88,6)
    for(const s of [-1,1]){
      m.box(0xa7afb2,s*6.3,15.68,-4,2.74,1.58,12)
      for(let i=0;i<3;i++)m.box(0x638393,s*6.3,17.26,-8.55+i*4,2.46,.12,3.78)
    }
  })
  const g=building(m,'Page Hall',201.255,-1573.126,.78643)
  const glass=new Mesh(new PlaneGeometry(17.19,12.1),new MeshLambertMaterial({
    color:0x8ebadd,transparent:true,opacity:.34,depthWrite:false,
  }))
  glass.position.set(center,9.25,15.62)
  g.add(glass)
  sign(g,center-6.41,1.18,24.566,.59,.39,['PAGE','HALL'])
  for(const side of [-1,1])sign(g,center+side*3.82,5.45,13.49,1.74,2.9,['JOHN','GLENN','COLLEGE','OF PUBLIC','AFFAIRS'],'banner')
  return g
}

const concreteRoof=0xcdccc7
