import { bay } from '../stadium/geometry'
import type { Building } from '../../data'
import { masonRadius } from './arcades'
import { brick, stone, iron, copper, soffit, outline, local, faces, xy,
         type Studio, type Front, type XY } from './studio'
import { bays, column, entrance, hip, hvac, portico, raked, sash, shell, slab } from './components'

/** The tower turns away from the street grid to face the long central lawn. */
export function fisher(s:Studio,b:Building) {
  const p=outline(b)
  const f=faces(p)[4].f
  const wing=[p[0],p[1],p[2],p[3],xy(f(15.16,0,-29.26)),p[6],p[7]]
  const annex=shell(s,wing,12.85)
  for(const j of [0,5]){
    const {f,width:w}=annex[j]
    const n=Math.floor((w-1)/3.59)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(w-1)/n
      sash(s,f,x,10.02,0,1.81,1.97)
      s.curtain(f,x,4.6,.06,1.76,6.6,2,3)
    }
  }
  const back=annex[0].f
  hvac(s,back,14,-5,12.78,6.1,3.9,1.27)
  hvac(s,back,6,-4,12.78,5.1,3.2,.86)

  const core=local(f,0,-15.16)
  const w=30.32
  for(let j=0;j<4;j++){
    const face=local(local(core,0,0,j*Math.PI*.5),0,w/2)
    const blocked=j===2
    s.wall.panel(face,0,6.74,0,w,15.7,brick)
    s.wall.panel(face,0,23.37,-.995,w-1.99,17.91,0x9e583e)
    s.wall.panel(face,0,33.57,-1.59,w-3.18,5.72,brick)
    s.core.panel(face,0,-.12,.024,w,1.47,0x857566)
    for(const [y,d] of [[14.52,1.02],[32.26,.58]]) {
      const z=y<20?0:-.995
      s.core.box(face,0,y,z-d/2,w+z*2,.21,d+.12,0x917767)
    }
    for(let i=-4;i<=4;i++){
      const x=2.91*i
      if(!blocked){
        s.core.panel(face,x,4.66,.027,1.94,8.59,0x392a24)
        s.curtain(face,x,4.29,.063,1.72,7.05,2,5,0x4a6473)
        s.wall.box(face,x,8.51,.107,2.08,1.16,.24,0x8b492f)
        if(j===0&&Math.abs(i)<2)entrance(s,face,x,.083,'',1)
      }
      for(let k=blocked?1:0;k<6;k++){
        const z=k===0?0:-.995
        sash(s,face,x,11.82+k*3.82,z,1.51,2.55,0x677d92)
      }
      s.core.panel(face,x,34.34,-1.54,1.57,3.97,0x282528)
      s.pane(face,x,34.33,-1.51,1.38,3.51,0x3f5361)
    }
    for(let i=-5;i<=4;i++){
      const x=2.91*(i+.5)
      if(!blocked){
        s.wall.box(face,x,4.35,.101,.98,9.6,.54,0x9f593a)
        s.core.box(face,x,.35,.185,1.025,.54,.57,stone)
      }
      s.wall.box(face,x,33.68,-1.185,1.18,5.18,.87,0x965037)
      for(const dx of [-.19,.19]){
        const a=face(x+dx-.078,32.05,-.664), c=face(x+dx+.078,32.05,-.664)
        const e=face(x+dx-.078,36.1,1.09),g=face(x+dx+.078,36.1,1.09)
        s.core.quad(a,c,g,e,iron)
        for(const [l,r] of [[x+dx-.078,-1],[x+dx+.078,1]]){
          s.core.quad(face(l,32.05,-.69),face(l,36.1,1.09),face(l,36.1,-.715),
                      face(l,32.05,-.716),r<0?0x423833:iron)
        }
      }
    }
    if(j===0){
      s.core.box(face,0,3.4,.581,7.98,.38,.255,0x473b32)
      s.signs.write(face,'FISHER HALL',0,3.39,.724,3.03,.345)
      for(const a of [-4.37,-1.46,1.46,4.37])s.lamps.box(face,a,2.68,.457,.13,.52,.16)
    }
  }
  // Broad crown, sheet-metal hip and raised service court inside it.
  s.core.box(core,0,36.16,0,33.08,.32,33.08,soffit)
  s.core.box(core,0,36.39,0,33.26,.19,33.26,0x5a5550)
  s.wall.box(core,0,36.84,0,29.79,.92,29.79,0x884a32)
  hip(s,core,0,0,26.83,26.98,37.36,2.65,4.23)
  s.core.box(core,0,39.45,0,17.94,1.42,18.15,0xa9a497)
  s.core.box(core,0,40.18,0,18.37,.21,18.52,0xc5b9a3)
  s.core.box(core,0,40.33,0,17.55,.13,17.54,0x896b5a)
  hvac(s,core,1,1,40.37,10.48,6.98,1.52)
  hvac(s,core,-5,-3.6,40.37,3.19,5.94,.98)
}

export function gerlach(s:Studio,b:Building) {
  const p=outline(b), a=shell(s,p,16.3,[2,12])
  const f=bay(...p[15],-.054)
  bays(s,a[0],8,-.74,28.34)
  bays(s,a[4],9,1.52,30.43)
  bays(s,a[5],9)
  bays(s,a[9],4)
  bays(s,a[14],6)
  bays(s,a[15],4)
  bays(s,a[8],3)
  bays(s,a[10],2)
  portico(s,a[12],7,'GERLACH HALL')
  const north=local(a[2].f,0,-.49)
  s.wall.panel(north,0,7.71,0,a[2].width,17.19,brick)
  s.core.box(north,0,16.17,.11,a[2].width+.11,.23,.34,stone)
  s.core.panel(north,0,14.44,.11,a[2].width,.13,stone)
  s.curtain(north,0,8.31,.09,3.37,15.69,3,6)
  for(const x of [-4.54,4.54]){
    raked(s,north,x,.033,5.68,14.76)
    for(const y of [3.6,8,12.4])sash(s,north,x,y,.14,.61,.75)
  }
  entrance(s,north,0,.18,'GERLACH HALL',1)
  hip(s,f,40.94,-10.03,79.2,17.96,16.47,3.58)
  hip(s,f,71.42,.06,17.62,37.7,16.54,3.55)
  // Lifted dormer above the recessed north stair.
  s.core.box(f,38.99,17.26,-15.61,8.72,2.21,9.5,0x393232)
  s.roof.quad(f(34.23,18.22,-21.14),f(43.76,18.22,-21.14),
              f(43.76,20.12,-10.03),f(34.23,20.12,-10.03),copper)
}

function arcade(s:Studio,{f,width:w}:Front,n:number) {
  const unit=(w-1.31)/n
  for(let i=0;i<n;i++){
    const x=unit*(i-(n-1)/2)
    s.core.panel(f,x,1.72,.041,unit*.68,3.55,0x291f1f)
    s.curtain(f,x,1.7,.098,unit*.58,3.37,2,2,0x45484b)
    s.wall.box(f,x-unit*.5,1.85,.095,unit*.31,4.11,.41,brick)
    sash(s,f,x,7.23,0,unit*.63,4.01)
    sash(s,f,x,12.76,0,unit*.64,2.75)
  }
}

export function schoenbaum(s:Studio,b:Building) {
  const p=outline(b),a=shell(s,p,16.3)
  const f=bay(...p[7],-.059)
  bays(s,a[2],3)
  bays(s,a[5],12,.13,46.07)
  bays(s,a[9],3)
  arcade(s,a[0],7)
  arcade(s,a[1],8)

  // Woodruff side. A projecting glazed stair splits the tall windows;
  // three door pairs sit in the deep, rusticated recess underneath it.
  const front=a[6].f
  for(const x of [-19.5,1.41,7.56,19.46])raked(s,front,x,.015,4.48,14.28)
  const southBays=[-16.76,-13.74,-10.72,-7.70,-4.68,-1.66,11.34,14.45,17.56]
  for(const x of southBays){
    sash(s,front,x,12.84,.101,2.09,2.61)
    s.curtain(front,x,6.71,.152,1.91,7.06,2,4)
    s.core.panel(front,x,4.68,.221,1.94,1.04,0x364046)
    s.fine.box(front,x,3.12,.114,2.08,.14,.25,stone)
  }
  s.curtain(front,4.49,10.16,.42,3.11,12.19,2,5)
  s.core.box(front,4.49,4.64,.54,3.18,.88,.16,iron)
  for(const x of [1.45,4.49,7.55])entrance(s,front,x,.093,'',1)
  s.core.box(front,4.49,3.67,.33,3.17,.81,.47,stone)
  s.signs.write(front,'SCHOENBAUM HALL',4.49,3.67,.609,2.91,.286,0x483933)
  for(const x of [2.95,6.03])s.wall.box(front,x,1.93,.261,.68,4.41,.69,brick)
  for(let i=-4;i<=4;i++) {
    const x=4.49+i*1.39
    column(s.fine,front,x,2.32,-.2,.83,.071,0xa9b4bb)
    s.fine.box(front,x,.831,2.32,.148,.022,.148,0xd4d9db)
  }
  hip(s,f,20.96,-9.75,42.56,17.69,16.47,3.6)
  hip(s,f,33.69,-25.26,17.39,48.38,16.54,3.52)
  hip(s,f,5.05,-14.91,17.11,13.76,16.52,2.77)
  s.core.box(f,26.19,17.12,-6.91,12.19,2.21,9.58,soffit)
  s.roof.quad(f(19.66,18.49,-.63),f(32.68,18.49,-.63),
              f(32.68,20.16,-9.79),f(19.66,20.16,-9.79),copper)
}

export function mason(s:Studio,b:Building) {
  const p=outline(b)
  const center:XY=[-299.13,-2177.66]
  for(let i=0;i<12;i++){
    const dx=p[i][0]-center[0], dz=p[i][1]-center[1]
    p[i]=[center[0]+dx*.733,center[1]+dz*.733]
  }
  const a=shell(s,p,16.32,Array.from({length:11},(_,i)=>i))
  const f=bay(...p[17],-.059)
  const west=bay(...p[17],.153)
  const frontage=a[17].f
  bays(s,a[17],5,-9.14,17.72)
  bays(s,a[17],2,16.52,6.54)
  s.curtain(frontage,5.54,10.36,.215,6.26,12.05,4,5)
  s.core.box(frontage,5.54,4.18,1.11,7.28,.5,2.31,soffit)
  entrance(s,frontage,5.54,.23,'MASON HALL')
  bays(s,a[16],8)
  bays(s,a[13],4)
  arcade(s,a[12],5)
  arcade(s,a[11],3)
  const wing=a[18]
  raked(s,wing.f,wing.width*.354,.037,2.27,14.37)
  s.curtain(wing.f,wing.width*.209,8.29,.163,1.29,14.28,1,7)
  s.core.box(wing.f,wing.width*.316,14.38,.17,2.47,.19,.43,stone)
  hip(s,f,17.21,-9.84,31.38,17.79,16.52,3.61)
  hip(s,west,10.19,-21.56,17.66,40.75,16.59,3.51)
  hip(s,f,26.45,-15.07,20.54,13.88,16.68,2.83)

  // The terrace rotunda has a continuous stone course, radial brick piers,
  // black steel sash and an overhanging sixteen-sided metal umbrella.
  const radius=masonRadius, count=16, stride=Math.PI*2/count, width=2*radius*Math.tan(stride/2)
  const cap:XY[]=[],inner:XY[]=[]
  for(let i=0;i<count;i++){
    const angle=(i+3)*stride
    const face=local(bay(...center,angle),0,radius)
    cap.push(xy(face(-width/2,0)))
    inner.push(xy(face(-width*.375,0,-radius*.25)))
    s.wall.panel(face,0,10.62,0,width,24.44,brick)
    s.wall.box(face,-width/2,11.27,0,.96,23.25,.46,0x985337)
    s.fine.box(face,0,15.53,.043,width,.196,.21,stone)
    if(i<13){
      s.core.panel(face,0,2.04,.06,2.96,4.26,0x2c201d)
      s.curtain(face,0,2,.14,2.53,3.83,2,2,0x35434a)
    }
    for(const y of [8.17,13.25,19.23]){
      const high=y>16?5.94:4.57
      sash(s,face,0,y,.045,2.86,high)
    }
    if(i===1){
      s.core.box(face,-width*.5,9.04,.358,.73,5.13,.12,0xb01e32)
      for(const y of [6.53,11.55])s.fine.box(face,-width*.5,y,.39,.91,.076,.24,iron)
    }
    if(i===5){
      entrance(s,face,0,.163,'',1)
      s.signs.write(face,'ROTUNDA TERRACE',0,3.74,.263,2.64,.25,0xe0d5c1)
    }
    for(let k=0;k<3;k++){
      const x=(k-1)*width*.44
      s.fine.quad(face(x-.048,22.23),face(x+.048,22.23),
                  face(x*1.313+.048,22.23,radius*.31),face(x*1.313-.048,22.23,radius*.31),0x4a453d)
    }
    s.core.box(face,0,23.17,-radius*.263,width*.753,.8,.226,0x523d34)
    s.fine.box(face,0,23.64,-radius*.263,width*.756,.131,.271,0xc5b49c)
    const left=face(-width*.656,22.69,radius*.312),right=face(width*.656,22.69,radius*.312)
    const l=face(-width*.656,22.28,radius*.312),r=face(width*.656,22.28,radius*.312)
    s.core.quad(l,r,right,left,0x474445)
    s.core.quad(l,face(-width/2,22.28),face(width/2,22.28),r,0x302f30)
    s.roof.quad(left,right,face(width*.372,23.55,-radius*.256),face(-width*.372,23.55,-radius*.256),0x404c54)
    s.roof.quad(face(-width*.244,23.61,-radius*.512),face(width*.244,23.61,-radius*.512),
                [center[0],24.72,center[1]],[center[0],24.72,center[1]],0x495963)
  }
  slab(s.core,cap,22.86,0x77604e)
  slab(s.core,inner,23.52,0x916d55)
}

export function pfahl(s:Studio,b:Building) {
  const p=outline(b),a=shell(s,p,16.29)
  const f=bay(...p[11],-.054)
  // Long face is to the north, across from the Blackwell and its terrace.
  bays(s,a[6],8,.71,30.19,false)
  const strip=a[4].f
  s.curtain(strip,0,9.95,.082,4.44,12.53,4,6,0x597283)
  s.core.box(strip,0,3.86,.87,6.28,.49,2.04,iron)
  entrance(s,strip,0,.095,'PFAHL HALL')
  for(let i=-1;i<=1;i++){
    const x=i*4.08
    s.curtain(a[2].f,x,9.52,.082,2.97,10.39,2,4)
    sash(s,a[2].f,x,2.07,.032,2.86,2.93)
  }
  for(const x of [-6.56,6.56])for(const y of [2.46,7.51,12.51])sash(s,a[7].f,x,y,0,1.82,2.73)
  s.signs.write(a[7].f,'PFAHL HALL',0,8.71,.088,5.35,.67)
  bays(s,a[8],10,.86,39.44,false)
  bays(s,a[10],3)
  // Three narrow stacked window strips at the fountain end.
  for(let i=-1;i<=1;i++){
    s.curtain(a[11].f,i*3.08,8.02,.079,1.45,12.37,2,6)
  }
  hip(s,f,31.3,-12.57,51.72,17.58,16.52,3.94)
  hip(s,f,2.03,-7.61,2.37,13.94,16.41,.74)
}
