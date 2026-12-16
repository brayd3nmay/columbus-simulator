import { Block, distance, north, slab, south, type Point, type Street } from './street'

// Mapped crossings, including the mid-block crossings near Woodruff and the
// Ohio Union. Ladder bars at the signals belong to the traffic renderer.
const crossings=[2354,2325,2208,2096,2072,2005,1949,1927,1850,1833,1765,1670,1649,
  1534,1437,1326,1303,1203,1176,1102,1069,1023,1001,958,926]

export function pave(street:Street,block:(z:number)=>Block) {
  const {road,other,paths,blocks}=street
  for(const side of [-1,1]){
    let drain=north+15+(side===1?4:22)
    function sample(z:number) {
      const {x}=road(z,side)(.06)
      let width=side>0||z>-1170 ? 4.55 : 2.35
      for(const path of paths){
        if(Math.abs(path.dz)<Math.abs(path.dx)||z<Math.min(path.z,path.z+path.dz)||z>Math.max(path.z,path.z+path.dz))continue
        const d=side*(path.x+path.dx*(z-path.z)/path.dz-x)
        if(d>0&&d<5.4)width=Math.max(width,d+path.margin)
      }
      // Allow the curb paving to reach the actual facade, including setbacks.
      let facade=9
      for(const b of blocks){
        const p=b.p
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
          if((p[i+1]>z)===(p[j+1]>z))continue
          const xEdge=p[i]+(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])
          const d=(xEdge-x)*side
          if(d>=0)facade=Math.min(facade,d)
        }
      }
      if(facade<8.4)width=Math.min(facade+.1,7.3)
      const ramp=crossings.some(v=>Math.abs(z+v)<2.45)
      const gap=other.some(l=>distance(x+side*.95,z,l)<.49)
      return {x,z,width,gap,ramp}
    }
    let a=sample(north)
    for(let z=north+2;z<=south;z+=2){
      const b=sample(z)
      if(!a.gap&&!b.gap&&a.width>.32&&b.width>.32) {
        const g=block(z).frame({x:0,z:0,angle:0})
        const edge=(p:typeof a,d:number,y:number):Point=>[p.x+d*side,y,p.z]
        // Above the OSM path surface, including along dropped curbs.
        const low=.051,ha=a.ramp?.054:.103,hb=b.ramp?.054:.103
        const border=Math.min(.49,a.width*.28,b.width*.28)
        const tint=0xc59279
        g.panel(edge(a,0,-.085),edge(a,0,ha),edge(b,0,hb),edge(b,0,-.085),0x89837d)
        g.panel(edge(a,0,ha),edge(a,.155,ha),edge(b,.155,hb),edge(b,0,hb),0xc3baac)
        g.panel(edge(a,.155,ha),edge(a,.19,-.064),edge(b,.19,-.064),edge(b,.155,hb),0xa9a49b)
        if(!a.ramp&&!b.ramp&&border>.2) {
          g.panel(edge(a,.19,low),edge(a,border,low),edge(b,border,low),edge(b,.19,low),
            tint,slab,[0,a.z/1.26,.29,b.z/1.26])
        }
        if(a.ramp&&b.ramp){
          // Ochre tactile paving sits flush with each dropped curb.
          g.panel(edge(a,.16,low),edge(a,.77,low),edge(b,.77,low),edge(b,.16,low),
            0xd2a14d,slab,[0,0,1,2])
        }
        const d=a.ramp&&b.ramp?.77:a.ramp||b.ramp?.19:Math.max(.19,border)
        g.panel(edge(a,d,low),edge(a,a.width,low),edge(b,b.width,low),edge(b,d,low),
          0xf5f2e9,slab,[0,a.z/5.4,(a.width+b.width-2*d)/10.8,b.z/5.4])
        if(z>drain&&!a.ramp&&!b.ramp&&Math.abs(a.x-b.x)<.42){
          const grate=block(z).frame(road(z-1,side)(-.042))
          grate.box(0,.033,0,.88,.019,.197,0x354047)
          for(let i=0;i<11;i++)grate.box((i-5)*.078,.049,0,.022,.012,.194,0x68706d)
          drain=z+42
        }
      }
      a=b
    }
  }
}
