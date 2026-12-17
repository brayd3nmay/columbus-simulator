import { sample } from '../arts/fabric'
import { concrete, east, iron, marble, north, origin, slate, steel, stone, west, zinc } from '../arts/site'
import { bay, type Bay } from '../stadium/geometry'
import type { Parcel } from './shell'

function limestone(m:Parcel,f:Bay,x:number,y:number,d:number,w:number,h:number){
  for(let i=0;i<w;i+=5.6)for(let j=0;j<h;j+=5.6){
    const u=x-w/2+i,v=y+j,l=Math.min(w-i,5.6),k=Math.min(h-j,5.6)
    m.skin.quad(f(u,v,d),f(u+l,v,d),f(u+l,v+k,d),f(u,v+k,d),0xffffff,sample('copper',l/5.6,k/5.6))
  }
}

function cornice(m:Parcel,f:Bay,x:number,y:number,w:number,d=0) {
  const a=m.skin,t=m.trim
  a.box(f,x,y,d+.19,w+.72,.24,.52,marble)
  t.box(f,x,y-.21,d+.14,w+.44,.19,.37,concrete)
  a.box(f,x,y-.44,d+.062,w+.28,.23,.21,0x857e70)
  const n=Math.round(w/.355)
  for(let j=0;j<n;j++)t.panel(f,x+w*((j+.5)/n-.5),y-.45,d+.24,.226,.194,marble)
  t.box(f,x,y-.63,d+.08,w+.34,.136,.21,stone)
  t.box(f,x,y-.96,d+.034,w+.07,.07,.12,marble)
}

function ionic(m:Parcel,f:Bay,x:number){
  const a=m.skin,t=m.trim
  a.column(f,x,4.11,1.27,.506,8.65,marble,15)
  for(const y of [4.42,12.16,12.41])t.box(f,x,y,1.27,1.086,.105,1.086,stone)
  for(const sign of [-1,1]){
    const px=x+sign*.494
    for(let i=0;i<12;i++){
      const p=(k:number,r:number)=>f(px+r*Math.cos(k*Math.PI/6),12.435+r*Math.sin(k*Math.PI/6),1.992)
      t.quad(p(i,.113),p(i+1,.113),p(i+1,.226),p(i,.226),marble)
      t.quad(p(i,.113),p(i+1,.113),p(i+1,.08),p(i,.08),0x817064)
      t.quad(p(i,.08),p(i+1,.08),p(i+1,0),p(i,0),stone)
    }
  }
}

// High Street's recessed portico. The Ionic columns sit on the upper
// terrace, over the three deep openings of the modern ground-floor entry.
function portico(m:Parcel,f:Bay){
  const a=m.skin,t=m.trim
  for(const s of [-1,1]){
    a.box(f,s*7.08,6.8,.99,3.18,16.9,2.045,stone)
    limestone(m,f,s*7.08,-1.6,2.03,3.18,16.85)
    a.box(f,s*7.08,3.91,1.21,3.41,.37,1.89,marble)
    a.box(f,s*7.08,.51,1.07,3.32,.2,2.18,concrete)
    a.box(f,s*1.77,1.67,1.02,1.39,4.09,2.053,stone)
    t.box(f,s*1.77,.33,.995,1.5,.79,2.21,concrete)
    t.box(f,s*1.77,3.38,1.05,1.51,.3,2.15,marble)
    ionic(m,f,s*1.78)
    ionic(m,f,s*5.08)
    for(const x of [3.11,4.74])t.box(f,s*x,1.56,.94,.086,3.52,1.79,steel)
    m.bank(f,s*3.7-1.12,s*3.7+1.12,-.11,3.66,.07,2,true)
    t.box(f,s*3.78,5.47,.096,.82,2.89,.2,marble)
    t.box(f,s*3.78,6.93,.16,1.07,.19,.29,stone)
    for(const x of [1.38,5.15])t.face(f,'lamp',s*x,3.51,1.57,.4,.1)
  }
  m.entrance(f,0,-.046,.12,2.12)
  m.bank(f,-1.09,1.09,2.93,.56,.16,2,true)
  a.box(f,0,3.83,1.08,11.28,.514,2.255,concrete)
  t.box(f,0,4.08,1.11,11.42,.155,2.31,stone)
  m.rail(f,0,4.19,2.11,11.11,.91,steel,24)
  for(const y of [4.43,4.59,4.75,4.91])t.panel(f,0,y,2.142,11.11,.026,steel)
  m.entrance(f,0,4.14,.108,2.15)
  for(const s of [-1,1])a.box(f,s*1.251,5.58,.18,.36,2.97,.36,marble)
  t.arch(f,0,6.91,.226,1.13,1.02,.31,stone,true)
  t.arch(f,0,6.91,.325,1.38,1.27,.145,marble)
  for(let i=1;i<8;i++)t.bar(f(0,6.91,.251),f(1.13*Math.cos(i*Math.PI/8),6.91+1.02*Math.sin(i*Math.PI/8),.251),.019,iron)
  m.window(f,0,9.43,2.59,2.96,'high',.11)
  a.box(f,0,13.9,1.12,17.39,2.81,1.973,stone)
  t.box(f,0,12.7,1.18,17.59,.23,2.09,marble)
  a.box(f,0,15.34,1.13,17.49,.156,2.138,concrete)
  cornice(m,f,0,14.17,17.22,2.11)
}

export function sullivant(m:Parcel){
  const a=m.skin,t=m.trim
  a.box(origin,-1,6.18,-.06,70.6,17.26,62.46,stone)
  a.top(origin,-1,-.06,14.825,70.61,62.44,0xbcbab4)
  m.cap(-36.27,-31.27,34.27,31.15,14.83,concrete)
  const eastFace=bay(34.3,0,east),westFace=bay(-36.3,0,west)
  for(const face of [eastFace,westFace,bay(-1,-31.29,north),bay(-1,31.17,0)]){
    const eastEnd=face===eastFace,westEnd=face===westFace,end=eastEnd||westEnd
    const w=end?62.44:70.52
    limestone(m,face,0,-1.87,.019,w,16.68)
    cornice(m,face,0,13.88,w)
    for(const y of [.44,3.57,3.94,14.77])m.ledge(face,0,y,w,.224,y<2?concrete:stone)
    const n=end?8:10,pitch=end?3.61:3.34
    for(let i=-n;i<=n;i++){
      const x=i*pitch
      const inner=Math.abs(x)<(eastEnd?10:westEnd?15:19)
      if(end&&inner)continue
      for(const [row,y,h] of [[0,.72,2.28],[1,4.79,3.32],[2,9.37,3.27]]){
        if(!end&&row===0&&Math.abs(x)<4.2)continue
        m.window(face,x,y,2.23,h,(i*5+row)%7===0?'pale':'high',.067,false)
        t.box(face,x,y-.061,.13,2.44,.154,.234,stone)
        if(row!==0)for(const s of [-1,1])t.panel(face,x+s*1.18,y+h/2,.078,.105,h+.17,marble)
      }
      if(!end&&inner){
        a.box(face,x-1.65,8.41,.157,.685,8.95,.342,stone)
        t.box(face,x-1.65,12.79,.19,.921,.25,.47,marble)
        t.box(face,x-1.65,4.22,.17,.824,.38,.412,concrete)
      }
    }
    if(!end){
      a.box(face,0,1.69,.112,10.29,4.41,.253,concrete)
      for(const x of [-3.32,0,3.32]){
        m.entrance(face,x,-.081,.215,2.03)
        for(const k of [-1,1])t.box(face,x+k*1.36,1.74,.22,.503,3.77,.53,marble)
      }
      m.sign(face,'sullivant',0,3.255,.39,4.35,.412)
    }
  }
  portico(m,eastFace)
  a.box(westFace,0,8.09,.136,30.8,13.86,.322,stone)
  for(let i=-3;i<=3;i++)t.box(westFace,i*3.62,8.52,.34,.17,8.65,.181,marble)
  for(const x of [-11.4,10]){
    a.box(westFace,x,1.38,.48,7.12,4.59,.517,slate)
    m.bank(westFace,x-3.5,x+3.5,-.09,3.51,.775,6)
    m.entrance(westFace,x,-.05,.86,2.55)
    t.box(westFace,x,3.43,1.32,8.11,.27,2.18,steel)
    t.box(westFace,x,3.56,1.44,8.15,.095,2.18,zinc)
    m.sign(westFace,x>0?'billy':'sullivant',x,3.47,2.47,6.53,.485)
  }
  // Perimeter service rooms, tall center volume and low loading dock.
  a.box(origin,-3.51,16.99,.92,21.55,4.36,11.45,0xbcbab7)
  a.top(origin,-3.51,.92,19.19,21.55,11.45,whiteRoof)
  m.cap(-14.29,-4.8,7.26,6.63,19.18)
  for(const [x,z,w,l,h] of [[-24.9,-5,5.2,8.6,2.94],[-24.9,6.7,5.2,8.6,2.94],[-10.5,-9.4,7.4,4.1,1.6],
    [-4.48,11,18.55,4.8,1.7],[8.93,18.5,10.6,6.51,3.1],[11,-17,11,4.54,3.07],[26.61,-20,1.8,4.81,1.29]])
    m.plant(x,z,14.84,w,l,h)
  a.box(origin,-12.1,1.276,32.96,5.352,3.795,3.612,steel)
  t.face(bay(-12.1,34.78,0),'vent',0,-.21,.019,4.8,3.28,zinc)
}
const whiteRoof=0xd0cfca

