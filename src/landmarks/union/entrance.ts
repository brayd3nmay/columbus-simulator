import { Building, Wall, steel, stone, type Point } from './structure'

/** High Street portal, centered on the crossing through the Great Hall. */
export function entrance(b: Building) {
  const z = 2.2, half = 7.9, sill = 12.15, r = 5.25, eave = 18.15, ridge = 20.65
  const x = 54.16
  const w = new Wall(b, [x,z - half], [x,z + half])
  w.panel('glass', half, 0, 0, half * 2, eave)
  for (const sign of [-1, 1]) {
    const mid = z + sign * (half+r)/2
    b.block('brick', 55.1, 0, mid, 2, eave, half-r)
    for (const [y,h] of [[0,.57],[3.82,.28],[4.72,.36]]) {
      b.block(stone,55.1,y,mid,2.08,h,half-r+.065)
    }
    b.block('brick', 55.13, 0, z + sign*(half-.45), 2.5, eave, .91)
    b.block(stone,55.13,0,z + sign*(half-.45),2.6,.57,1)
    b.block(0x8c442e,56.15,0,z + sign*(r+.14),.2,sill,.28)
    const a: Point = [-6.6,eave,z + sign * half], c: Point = [56.56,ridge,z]
    const d: Point = [-6.6,ridge,z]
    b.face('zinc', a,[56.56,eave,z + sign * half], c,d)
    b.face(steel, a,[56.56,eave,z + sign * half],[56.56,eave-.36,z+sign*half],[-6.6,eave-.36,z+sign*half])
    b.face('brick', a, [-6.6,eave,z],d)
  }
  b.block('brick',23.5,16.49,z,60.7,1.661,15.7)
  b.face('brick',[56.1,eave,z-half],[56.1,eave,z+half],[56.1,ridge,z])
  b.face(steel,[56.55,eave,z-half],[56.55,ridge,z],[56.55,ridge-.34,z],[56.55,eave-.34,z-half])
  b.face(steel,[56.55,eave,z+half],[56.55,ridge,z],[56.55,ridge-.34,z],[56.55,eave-.34,z+half])

  // Brick arch and two rows of radial voussoirs in relief.
  const arch = (x: number, a: number, radius: number): Point =>
    [x, sill + Math.sin(a) * radius, z + Math.cos(a) * radius]
  for (let i = 0; i < 54; i++) {
    const a = i * Math.PI/54, c = (i+1) * Math.PI/54
    const p = arch(56.1,a,r), q = arch(56.1,c,r)
    b.face('brick', p,q,[56.1,eave,q[2]],[56.1,eave,p[2]])
    b.face(i % 2 ? 0x733e30 : 0x7b4031,p,q,arch(x,c,r),arch(x,a,r))
    b.face(i % 3 ? 0xa15836 : 0x9a4d34,arch(56.23,a,r),arch(56.23,c,r),
      arch(56.23,c,r+.28),arch(56.23,a,r+.28))
    b.face(0x743626,arch(56.24,a,r+.28),arch(56.24,c,r+.28),
      arch(56.24,c,r+.38),arch(56.24,a,r+.38))
  }

  // Recessed doors, display bay and projecting upper balcony.
  w.panel(0x1f242d,half,0,.06,r*2,4.05)
  for (let i=-2; i<=2; i++) {
    w.panel('doors', half+i*1.99,.04,.1,1.9,3.06)
    w.block(steel,half+i*1.99,.13,.16,.077,2.62,.1)
    w.block(stone,half+i*1.99,.94,.2,1.58,.056,.056)
  }
  for (const sign of [-1,1]) {
    const s = z + sign * 2.28
    b.post(stone,56.6,0,s,.28,4.19)
    b.post(0xb09b81,56.6,0,s,.34,.19)
    b.post(0xd8c9ad,56.6,4,s,.33,.18)
    b.block(steel,56.84,4.03,s,.22,6.22,.26)
  }
  b.block(steel,55.72,4.1,z,3.09,.37,5.4)
  b.block(steel,55.6,10.12,z,3.08,.37,5.4)
  b.block(steel,55.67,13.01,z,3.82,.26,5.8)
  b.block('light',56.58,4.04,z,.17,.04,3.76)
  w.panel('glass',half,4.44,2.85,4.46,5.69)
  for (const side of [-1,1]) {
    const s = z + side*2.25
    b.face('shade',[x,4.44,s],[57,4.44,s],[57,10.12,s],[x,10.12,s])
    b.block(steel,55.6,11.35,s,3,.07,.08)
  }
  for (let i = 0; i < 6; i++) b.block(steel,57.04,10.56 + i*.165,z,.06,.037,4.82)
  for (let i=-2; i<=2; i++) b.block(steel,57.04,10.45,z+1.2*i,.09,1,.08)
  w.panel('sign',half,3.13,.14,4,.76)

  // Three scarlet and ivory pennants on each flank of the entrance.
  for (const side of [-1,1]) {
    for (let j = 0; j < 3; j++) {
      const z0 = z + side * (8.6 + j*1.82)
      const x0 = (side > 0 ? 60.34 : 58.25) + j*.52
      const y = 13.3 - j * .45
      for (const height of [y,y+.7]) {
        b.block(steel,x0-1.3,height,z0,2.6,.083,.084)
        b.block(stone,x0, height-.07,z0,.13,.18,.13)
      }
      b.post(stone,x0,y,z0,.044,5.5,8)
      b.post(0xd9b57f,x0,y+5.5,z0,.1,.12,8)
      for (let k=0;k<4;k++) {
        const flag = (u:number,v:number): Point =>
          [x0 + u*(.23*Math.sin(5*v+u) + .54), y+5.34-v-.21*u, z0+u]
        b.face(k === 1 ? 0xefeae3 : 0xbf1d39,flag(0,k*.35),flag(1.25,k*.35),
          flag(1.25,(k+1)*.35),flag(0,(k+1)*.35))
      }
    }
  }
}
