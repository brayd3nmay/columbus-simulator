import { bay, type Bay } from '../stadium/geometry'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { brick, stone, copper, iron, local, outline, faces, soffit, type Studio } from './studio'
import { entrance, hip, sash, shell } from './components'

function canopy(s:Studio,west:Bay){
  const f=local(west,-15.86,0)
  s.curtain(f,0,3.07,.18,9.02,7.24,6,4,0x374652)
  s.core.box(f,0,3.42,.345,9.06,1.01,.17,iron)
  entrance(s,f,0,.31,'',3)
  s.signs.write(f,'2 1 1 0',0,3.41,.48,1.88,.57,0xfffaf0,'Arial')
  for(const x of [-4.91,4.91]) {
    s.wall.box(f,x,2.93,12.07,1.31,7.83,1.32,brick)
    s.core.box(f,x,.32,12.07,1.44,1.72,1.45,0x806f62)
    for(let j=0;j<11;j++)s.fine.panel(f,x,1.28+j*.459,12.754,1.34,.039,0x6d3828)
    for(const z of [1.94,6.01,10.15])s.lamps.box(f,x*.68,6.51,z,.24,.087,.21)
    s.core.box(f,x,6.49,6.19,.27,.33,12.66,0x928578)
  }
  const turns=22
  for(let j=0;j<turns;j++){
    const x=(j/turns-.5)*13.92,u=((j+1)/turns-.5)*13.92
    const left=7.89-x*x*.034,right=7.89-u*u*.034
    s.roof.quad(f(x,left,-.05),f(x,left,13.71),f(u,right,13.71),f(u,right,-.05),0x425059)
    s.core.quad(f(x,left-.46,-.05),f(u,right-.46,-.05),f(u,right-.46,13.71),f(x,left-.46,13.71),stone)
    s.core.quad(f(x,left-.46,13.71),f(u,right-.46,13.71),f(u,right,13.71),f(x,left,13.71),iron)
    for(const z of [1.08,6.43,12.12])s.fine.quad(f(x,left-.62,z),f(u,right-.62,z),f(u,right-.42,z),f(x,left-.42,z),0x8b837b)
  }
  for(const x of [-6.96,6.96])s.core.box(f,x,6.08,6.84,.18,.57,13.79,iron)
  s.core.box(f,-5.92,1.29,12.71,.93,2.56,.29,0x55544f)
  s.signs.write(f,'B',-5.92,2.05,12.87,.67,.84,0xc82737,'Georgia')
}

export function blackwell(s:Studio,b:Building) {
  const p=outline(b)
  const f=bay(...p[15],-.065)
  const footprint=[...p.slice(1,17)]
  const lower=shell(s,footprint,8.97,[0,15],0xa16446)
  const west=local(f,-.33,0,-Math.PI/2)
  const east=local(f,22.65,0,Math.PI/2)
  const front=local(f,0,-.32)
  const north=local(f,0,-65.07,Math.PI)
  // Eight floors of brick and the stepped top-floor ribbon. The canopy is
  // overhead only, so the covered drop-off and pavement remain walkable.
  for(const side of [west,east]){
    const sign=side===west?-1:1
    s.wall.panel(side,sign*32.53,14.81,0,65.08,32.42,0x9e6044)
    s.core.box(side,sign*32.53,8.96,.06,65.09,.218,.34,stone)
    s.core.box(side,sign*32.53,31.12,.03,65.2,.26,.36,stone)
    for(let j=0;j<6;j++)for(const [x,width] of [[5.64,2.18],[9.89,2.18],[21.77,2.13],
        [26.11,2.13],[30.44,2.13],[34.78,2.13],[39.12,2.13],[43.45,2.13],[47.79,2.13],
        [52.13,2.13],[56.45,2.13],[59.81,.76]]){
      sash(s,side,sign*x,11.03+3.47*j,0,width,2.43,0x768288)
    }
    s.curtain(side,sign*15.79,19.92,.141,6.66,21.57,4,12)
    s.core.box(side,sign*15.79,19.88,.187,1.72,21.54,.102,0x3c4346)
    for(let i=0;i<6;i++)s.core.box(side,sign*15.79,12.85+i*3.47,.196,6.63,.32,.084,iron)
    for(let i=0;i<13;i++){
      const x=sign*(5.67+4.25*i)
      s.core.panel(side,x,32.24,-2.18,4.31,2.42,0x332c2a)
      s.pane(side,x,32.29,-2.13,2.34,1.93,0x8996a2)
    }
  }
  for(const [side,sign] of [[front,1],[north,-1]] as const){
    s.wall.panel(side,11.15*sign,20.03,0,22.96,22.17,0x9f6044)
    s.core.box(side,11.15*sign,31.13,.01,23.09,.23,.38,stone)
    for(const y of [11.01,14.5,17.97,21.44,24.92,28.36]){
      for(const x of [3.47,7.81,15.8,20.03])sash(s,side,x*sign,y,0,1.93,2.41)
    }
    s.core.panel(side,11.18*sign,32.26,-3.46,18.86,2.61,soffit)
    s.curtain(side,11.17*sign,32.26,-3.39,15.32,2.39,8,1)
  }
  // Stair hood and flat mechanical setback at the south end.
  s.wall.box(f,18.04,31.32,-5.68,6.47,5.52,6.23,brick)
  s.core.box(f,18.04,34.21,-5.68,6.63,.26,6.44,stone)
  s.core.box(f,11.17,31.05,-32.55,22.96,.21,65.11,0x72574b)
  hip(s,f,11.17,-32.39,18.41,58.6,33.59,2.68,9.16,copper)
  for(let j=0;j<9;j++){
    const x=-24.49-j*4.53
    s.curtain(west,x,5.66,.17,2.18,4.25,2,3,0x455962)
    sash(s,west,x,1.36,.059,1.48,1.39,0x40505c)
  }
  for(let j=0;j<17;j++)s.fine.panel(west,-32.52,1.11+j*.44,.074,65,.047,0x73402e)
  entrance(s,west,-5.81,.13,'',1)
  s.curtain(west,-5.81,5.53,.18,2.24,4.16,2,3)
  s.signs.write(west,'2110',-2.29,29.54,.13,2.47,1.11,0x211e21,'Arial')
  s.start(elevation(-407.8,-2186.9))
  canopy(s,west)
  s.start(b.base??0)

  for(const i of [1,2,3,6,7,8,11,13]){
    const {f:face,width:w}=lower[i]
    if(w<3.4)continue
    s.curtain(face,0,3.15,.125,w-1.27,5.84,Math.ceil(w/1.91),3,0x4d5e60)
  }
  // Tall glazed bow adjoining the event terrace.
  for(let i=6;i<=8;i++){
    const {f:face,width:w}=lower[i]
    s.core.box(face,0,7.09,.089,w+.12,.21,.31,stone)
  }
}

export function daley(s:Studio,b:Building){
  const p=outline(b),a=faces(p)
  const front=a[2].f
  for(const {f,width:w} of a){
    s.curtain(f,0,1.59,0,w,4.21,Math.ceil(w/1.56),2,0x595358)
    s.core.box(f,0,4,.024,w+.043,.75,.31,iron)
  }
  // Sawtooth roof and north lights over the retractable glass walls.
  const depth=19.97,unit=depth/3
  for(let i=0;i<3;i++){
    const z=-i*unit,back=z-unit
    const x0=-6.84-i*2.02,x1=6.83-i*1.39
    const u0=x0-2.02,u1=x1-1.39
    for(let j=0;j<8;j++)s.pane(front,x0+(x1-x0)*(j+.5)/8,5.28,z,(x1-x0)/8,1.95,i===1?0xb35b39:0xb28e68)
    s.roof.quad(front(x0,6.33,z),front(x1,6.33,z),front(u1,4.43,back),front(u0,4.43,back),0x373d47)
    s.core.box(front,(x0+x1)/2,6.32,z,x1-x0+.16,.14,.24,iron)
    const left=front(x1,6.35,z),right=front(u1,4.43,back)
    s.core.quad(front(x1,4.34,z),front(u1,4.34,back),right,left,0xbd966b)
    for(let k=0;k<4;k++){
      const t=k/4,h=1.96*(1-t)
      s.fine.box(front,x1-1.39*t,4.35+h/2,z-unit*t,.13,h,.11,iron)
    }
    s.core.box(front,x1,2.11,z,.71,4.85,.69,iron)
  }
  s.core.box(front,0,3.83,.56,14.21,.22,1.72,0x37343a)
  s.core.box(front,0,4.19,.21,13.84,.79,.39,0x433c3c)
  s.signs.write(front,'DALEY FAMILY PAVILION',0,4.22,.418,7.26,.52)
  for(const x of [-3.24,3.24])s.wall.box(front,x,1.78,.29,.59,3.78,.76,brick)
  s.lamps.box(front,0,3.63,1.12,12.51,.071,.093)
}
