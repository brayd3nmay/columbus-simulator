import { bay, type Bay } from './geometry'
import { turfLength, turfWidth } from './artwork'
import type { Finishes } from './finishes'

function drinks(f: Finishes,p: Bay,n: number){
  const {equipment}=f
  const orange=0xeb5a20,white=0xeae6dc
  function can(x: number,z: number,y: number,h: number,r: number,tone: number) {
    const point=(i: number,Y: number)=>p(x+Math.cos(i*Math.PI/5)*r,Y,z+Math.sin(i*Math.PI/5)*r)
    for(let i=0;i<10;i++){
      equipment.quad(point(i,y),point(i+1,y),point(i+1,y+h),point(i,y+h),tone)
      if(i%2===0)equipment.quad(point(i,y+h),point(i+1,y+h),point(i+2,y+h),p(x,y+h,z),tone)
    }
  }
  const z=8*n
  can(32,z-.47,1.285,.57,.318,orange)
  can(32,z-.47,1.855,.086,.341,white)
  can(32,z-.47,1.637,.08,.322,white)
  equipment.box(p,31.67,1.405,z-.47,.14,.067,.06,white)
  for(let j=0;j<3;j++){
    const x=31.71+.194*j
    can(x,z+.45,1.285,.23,.065,0x278762)
    can(x,z+.45,1.515,.05,.056,orange)
  }
  for(const s of [-1,1]){
    equipment.box(p,31.4,1.04,z+s*.75,.05,.22,.11,0xb5babd)
    equipment.box(p,31.4,.48,z+s*.75,.38,.28,.16,0x242329)
  }
}

function chainCrew(f: Finishes,p: Bay){
  const {equipment}=f
  const black=0x222020,orange=0xfe641c
  // Two bright circular targets ten yards apart, just outside the walkable turf.
  for(const z of [23.78,32.924]){
    const x=29.33
    equipment.box(p,x,1.33,z,.102,2.17,.105,orange)
    for(let i=0;i<3;i++)equipment.box(p,x,.61+i*.49,z,.111,.21,.114,black)
    for(const sign of [-1,1]){
      const point=(i: number,r: number)=>p(x+.051*sign,2.33+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8))
      for(let j=0;j<16;j++){
        equipment.quad(point(j,.297),point(j+1,.297),point(j+1,.214),point(j,.214),orange)
        equipment.quad(point(j,.215),point(j+1,.215),point(j+1,.165),point(j,.165),black)
      }
    }
  }
  equipment.box(p,29.35,.295,28.35,.04,.05,9.144,0xeabc59)
}

export function buildField(f: Finishes) {
  const x = turfWidth / 2, z = turfLength / 2
  f.field.quad([-x,.26,z], [x,.26,z], [x,.26,-z], [-x,.26,-z])
  chainCrew(f,bay(0,0,0))
  for (const side of [0,Math.PI]) {
    const p = bay(0,0,side)
    // Raised goalposts, padding, pylons and sideline benches.
    f.structure.box(p,0,1.5,56.8,.55,2.6,.55,0xba1937)
    f.gold.box(p,0,2.9,56.8,.23,1,.23,0xf6d140)
    f.gold.box(p,0,3.34,55.86,.2,.2,2,0xffdc46)
    f.gold.box(p,0,3.34,54.86,5.81,.19,.19,0xffdc46)
    for (const sign of [-1,1]) {
      f.gold.box(p,sign*2.82,7.96,54.86,.13,9.25,.13,0xffdc46)
      for (const end of [45.72,54.86]) f.structure.box(p,sign*24.54,.54,end,.19,.55,.19,0xff6409)
    }
    for (let n=-2; n<=2; n++) {
      f.equipment.box(p,30.5,.76,n*8,1,.16,6,0xb01326)
      f.equipment.box(p,30.9,1.09,n*8,.21,.64,6,0xc51130)
      f.equipment.box(p,30.9,1.33,n*8,.24,.14,6,0xffeee0)
      f.equipment.box(p,30.96,1.05,n*8,.12,.1,6,0x373b43)
      if(n%2===0){
        f.equipment.box(p,30.9,1.431,n*8-1,.34,.067,.71,0xf3efe7)
        f.equipment.box(p,30.775,1.215,n*8-1,.067,.45,.71,0xf3efe7)
        f.equipment.box(p,30.743,1.154,n*8-1,.035,.037,.71,0xaa1d20)
      }
      drinks(f,p,n)
      for (const foot of [-2.28,2.28]) f.steel.box(p,30.5,.48,n*8+foot,.76,.46,.12,0x424752)
      f.steel.box(p,32,.72,n*8,1.2,1,2,0x494854)
      f.stone.box(p,32,1.21,n*8,1.24,.12,2.04,0xd3d6d9)
    }
    for (let n=-4; n<=4; n++) {
      const at = n*9.144, u = Math.abs(n)*.2
      f.steel.box(p,28.64,.56,at,.46,.58,.84,0x232227)
      f.marker.quad(p(28.39,.27,at-.41),p(28.39,.27,at+.41),p(28.39,.83,at+.41),p(28.39,.83,at-.41),
        0xffffff,[u,0,u+.2,1])
    }
  }
}
