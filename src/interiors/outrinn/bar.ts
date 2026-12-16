import { BoxGeometry, InstancedMesh, MeshBasicMaterial, Object3D } from 'three'
import { type Pub, iron, oak, walnut, brass } from './plan'
import { tv, lampSign, type Art, plaque, dial } from './art'
import { finish as f } from '../shop/light'
import { pi } from '../shop/room'

export function stool(r:Pub,x:number,z:number,y=0,seat=.765){
  r.stop(x,z,.388,.388,y,true)
  r.cyl(x,y+.031,z,.211,.062,iron,f.brass)
  r.cyl(x,y+seat/2,z,.052,seat,0x2b2623,f.brass)
  r.ring(x,y+.26,z,.193,brass).rotateX(pi/2)
  r.cyl(x,y+seat-.094,z,.199,.03,brass,f.brass)
  r.cyl(x,y+seat-.049,z,.198,.078,0x231c1a,f.polish)
  r.ball(x,y+seat-.02,z,.197,.03,.197,0x211b1b,f.polish)
}

export function mug(r:Pub,x:number,y:number,z:number,color=0xf3ebc4){
  r.cyl(x,y+.059,z,.048,.118,color,f.polish)
  r.cyl(x,y+.119,z,.042,.005,0xad511a,f.polish)
  r.ring(x+.051,y+.063,z,.038,color,f.polish)
  r.box(x,y+.068,z+.047,.063,.02,.002,0x9a2623,f.paper)
}

function bottle(r:Pub,x:number,z:number,y:number,j:number){
  const h=.225+.104*r.t.random()
  const b=j%7===0
  const liquid=r.t.pick([0x205132,0x713014,0x8a3a1f,0x516777,0x25181a,0xd3934a,0x849e91])
  const label=r.t.pick([0xaa2d25,0xe6c293,0x272125,0xe8d5ab,0xefe4cf,0x193358])
  if(b)r.box(x,y+.32*h,z,.080,.64*h,.068,liquid,f.glass)
  else r.cyl(x,y+.32*h,z,.041,.64*h,liquid,f.glass)
  r.taper(x,y+.693*h,z,.042,.137*h,liquid,f.glass)
  r.cyl(x,y+.85*h,z,.018,.24*h,liquid,f.glass)
  r.cyl(x,y+.973*h,z,.019,.04,label,f.polish)
  r.box(x,y+.308*h,z+.04,.058,h*.35,.006,label,f.paper)
  r.box(x,y+.374*h,z+.045,.042,h*.067,.004,j%2?0xefe5ba:0x80221c,f.paper)
}

export function stock(r:Pub,x:number,z:number,y:number,n:number){
  r.box(x,y-.026,z-.063,n*.112+.16,.053,.296,0x8d5633,f.timber)
  r.box(x,y-.025,z+.089,n*.112+.18,.026,.018,brass,f.brass)
  for(let i=0;i<n;i++){
    if(r.t.random()>.94)continue
    bottle(r,x+(i-.5*(n-1))*.112,z,y,i)
  }
}

// The cut-glass pendants above the original bar are amber, red and cream.
export function pendant(r:Pub,x:number,z:number,y=0,green=false){
  const bulb=y+2.22
  r.cyl(x,y+2.69,z,.018,.55,iron,f.brass)
  r.cyl(x,y+2.47,z,.083,.107,brass,f.brass)
  const shade=green?0x174830:0x8a4e27
  r.taper(x,bulb+.155,z,.277,.24,shade,green?f.polish:f.timber)
  if(!green)for(let i=0;i<16;i++){
    const a=pi*i/8,u=x+.265*Math.sin(a),v=z+.265*Math.cos(a)
    r.box(u,bulb+.066,v,.093,.148,.019,i%4===0?0xff6330:0xffc755,f.glow).rotateY(a)
    r.box(x+.212*Math.sin(a),bulb+.211,z+.212*Math.cos(a),.072,.153,.026,0xffb534,f.glow).rotateY(a).rotateX(-.628)
  }
  r.cyl(x,bulb-.024,z,.276,.032,brass,f.brass)
  r.cyl(x,bulb-.044,z,.26,.021,0xffe1ac,f.glow)
  r.point(x,bulb-.032,z,.83,.48,green?0xe0fcdc:0xffb236)
}

// The repurposed divider rack, hanging sample mugs and alternating liquor
// shelves are visible across the counter in the venue's photo gallery.
function backbar(r:Pub,a:Art){
  r.box(.1,.441,.35,7.61,.87,.62,walnut,f.timber)
  r.box(.1,.896,.36,7.71,.06,.66,oak,f.polish)
  for(const u of [-2.17,-.1,2.15]){
    r.box(u,1.60,.084,1.77,1.31,.035,0x271a1b,f.mirror)
    for(const s of [-1,1])r.box(u+.87*s,1.59,.22,.064,1.38,.301,0x4e281d,f.timber)
  }
  stock(r,-2.18,.32,1.21,14)
  stock(r,-2.18,.32,1.73,14)
  stock(r,-.12,.32,1.67,14)
  stock(r,2.17,.32,2.02,14)
  stock(r,2.17,.32,1.50,11)
  for(let i=0;i<10;i++){
    const x=1.34+i*.17
    r.box(x,1.18,.25,.018,.5,.23,oak,f.timber)
    if(i%3===0)bottle(r,x+.083,.25,.928,i)
  }
  r.box(-.103,1.15,.36,1.08,.056,.13,brass,f.brass)
  for(let i=0;i<6;i++){
    const x=-.58+i*.196
    r.rod(x,1.12,.40,x,1.069,.515,.026,0xd1c2a3,f.brass)
    r.cyl(x,1.258,.425,.019,.20,iron,f.brass)
    r.cyl(x,1.40,.425,.034,.145,[0x9a1726,0xb18c4c,0x266484][i%3],f.polish)
  }
  for(let i=0;i<3;i++){
    const x=-1.19+.142*i
    r.cyl(x,1.11,.588,.061,.352,0xeadec9,f.paper)
    for(let j=0;j<10;j++)r.cyl(x,1.28-j*.022,.588,.064,.007,0xf7ebd5)
  }
  for(let i=0;i<3;i++)mug(r,-1.24+i*.19,2.19,.25,[0xd52130,0x275f49,0xc68e27][i])
  r.box(-1.04,2.155,.22,.65,.057,.23,walnut,f.timber)
  plaque(r,a.house,-1.96,2.454,.157,1.08,.46)
  dial(r,a.clock,-.14,2.331,.165,.66)
  tv(r,a,-3.25,2.236,.266,1.04)
  plaque(r,a.carryout,2.21,2.65,.131,1.16,.389)
  plaque(r,a.tap,1.50,2.295,.332,.81,.263)
  plaque(r,a.slate,.985,1.761,.43,.55,.684,iron)
  tv(r,a,3.401,2.29,.27,1.06)
  lampSign(r,a,1,.585,2.475,.17,.598)
}

// Coolers at both ends of the weathered hardwood back bar.
function cooler(r:Pub,x:number,z:number){
  r.frame(x,z,0,()=>{
    r.box(0,1.04,0,.95,2.08,.43,iron,f.brass)
    r.box(0,1.03,.235,.84,1.76,.03,0x92accd,f.paper)
    for(let i=0;i<5;i++){
      const y=.277+i*.322
      r.box(0,y,.33,.85,.017,.161,0xd4d5cd,f.brass)
      for(let j=0;j<7;j++){
        const u=-.33+.11*j
        r.cyl(u,y+.106,.322,.041,.19,[0xb82624,0x829f9e,0x184c39,0x1e5880,0x853b14][i],f.polish)
        r.cyl(u,y+.12,.322,.043,.048,0xe4cb9a,f.paper)
      }
    }
    for(const u of [-.436,0,.436])r.box(u,1.02,.42,.033,1.86,.039,0x37353a,f.brass)
    r.box(0,1.934,.416,.854,.053,.03,0xefe7bb,f.glow)
    r.halo(0,1.906,.467,1.16,.5,0xebeecf)
  })
}

function fans(r:Pub){
  const fans=[-3.839,-6.75]
  const blades=new InstancedMesh(new BoxGeometry(.565,.024,.143),new MeshBasicMaterial({color:0x563428}),10)
  for(const z of fans){
    r.cyl(0,2.823,z,.018,.288,iron)
    r.cyl(0,2.687,z,.17,.095,brass,f.brass)
    r.ball(0,2.616,z,.128,.095,.128,0x63321b,f.polish)
    r.cyl(0,2.981,z,.105,.082,iron)
  }
  let phase=0
  const bearing=new Object3D()
  const spin=(dt:number)=>{
    phase=(phase+dt*1.9)%(2*pi)
    for(let i=0;i<10;i++){
      const angle=phase*(i<5?1:-1)+i*2*pi/5
      bearing.position.set(.407*Math.cos(angle),2.675,fans[Math.floor(i/5)]-.407*Math.sin(angle))
      bearing.rotation.set(.115,angle,0,'YXZ')
      bearing.updateMatrix()
      blades.setMatrixAt(i,bearing.matrix)
    }
    blades.instanceMatrix.needsUpdate=true
  }
  spin(0)
  r.animations.push(spin)
  r.scene.add(blades)
}

export function bar(r:Pub,a:Art){
  fans(r)
  r.frame(-4.025,-4.82,pi/2,()=>{
    r.stop(0,1.282,7.75,2.68)
    backbar(r,a)
    r.frame(-3.612,1.06,pi/2,()=>cooler(r,0,0))
    r.frame(3.566,1.152,-pi/2,()=>cooler(r,0,0))
    // Narrow apron, service ledge and brass foot rail.
    r.box(.026,.49,2.145,7.61,.982,.552,0x693b25,f.timber)
    r.box(0,1.036,2.16,7.743,.084,.875,0x935b32,15)
    r.box(0,1.007,2.582,7.68,.091,.064,oak,15)
    r.box(0,.108,2.44,7.62,.215,.14,0x42251a,f.timber)
    r.box(0,.265,2.628,7.55,.085,.119,oak,f.timber)
    r.rod(-3.74,.223,2.659,3.74,.223,2.659,.021,brass,f.brass)
    for(let i=0;i<9;i++){
      const u=-3.55+i*.89
      r.box(u,.57,2.439,.04,.855,.043,0x563224,f.timber)
      r.rod(u,.171,2.45,u,.221,2.657,.018,brass,f.brass)
    }
    r.shadow(0,2.48,8.53,1.39)
    for(const x of [-3.28,-2.47,-1.66,-.85,-.04,.77])stool(r,x,3.048)
    for(const x of [-2.62,.09,2.77])pendant(r,x,2.256)
    r.person(-.04,3.035,pi+.093,0,.765)
    r.person(-1.66,3.035,pi-.16,0,.765)
    r.person(-1.06,1.38,-.19,0,0,true)
    // Till, service sign, bar mats and stacks of translucent cups.
    r.box(1.68,1.197,2.025,.584,.215,.421,iron,f.polish)
    r.box(1.69,1.413,2.07,.623,.297,.084,0x382f2b,f.polish).rotateX(-.351)
    plaque(r,a.service,2.667,1.285,2.47,.926,.363)
    for(const u of [-2.47,-.711,.81,3.37]){
      r.box(u,1.086,2.155,.586,.011,.274,0x1d171b)
      r.box(u,1.093,2.048,.504,.003,.028,0xc02424)
      mug(r,u+.163,1.094,2.14)
    }
    for(let i=0;i<3;i++){
      const u=.48+i*.14
      r.cyl(u,1.243,1.939,.055,.31,0xe0cfb7,f.paper)
      for(let j=0;j<8;j++)r.cyl(u,1.382-j*.018,1.939,.059,.006,0xffefd6)
    }
  })
}
