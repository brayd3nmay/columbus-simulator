import { Room } from '../shop/room'
import { theme } from '../shop/theme'
import type { Interior } from '../types'

export const loft = 3.8, ceiling = 8.32
export const iron = 0x343134, sage = 0x7a987c, oak = 0xb98251, walnut = 0x613d2f
export const brick = 0xac7963, milk = 0xfff2d5, stone = 0xc1afa0
export const stair = { x: -6.5, high: -2.08, low: 4.1, half: .75, count: 22 }
export const ramp = (z:number) => loft * (stair.low - z) / (stair.low - stair.high)

type Bounds = { x:number; z:number; w:number; d:number; floor:number }

/** All props and their walking bounds use the same wall-relative coordinates.
 * Stair heights form a smooth ramp between the two landings. */
export class Taproom extends Room {
  private solids: Bounds[] = []
  constructor() {
    const t = theme({name:'Ethyl & Tank', kind:'Bar', accent:'#194940'})
    Object.assign(t, { width:10.28, depth:5.76, ceiling, lounge:false })
    super(t)
  }
  solid(x:number, z:number, w:number, d:number, floor=0, pad=.22) {
    const a=this.position(w/2,d/2), b=this.position(-w/2,-d/2)
    const c=this.position(w/2,-d/2), e=this.position(-w/2,d/2)
    this.solids.push({
      ...this.position(x,z), floor,
      w:Math.max(Math.abs(a.x-b.x),Math.abs(c.x-e.x))*.5+pad,
      d:Math.max(Math.abs(a.z-b.z),Math.abs(c.z-e.z))*.5+pad
    })
  }
  override block(x:number,z:number,w:number,d:number,shadow=true) {
    this.solid(x,z,w,d)
    if(shadow)this.shadow(x,z,w*1.47+.36,d*1.47+.36)
  }
  override finish(): Interior {
    const room = super.finish()
    const { x:cx, half, high, low } = stair
    const onStairs = (x:number,z:number) => Math.abs(x-cx)<half && z>=high && z<=low
    room.floor = (x,z,y=0) => onStairs(x,z) ? ramp(z) : y>loft-.13 ? loft : 0
    room.canWalk = (x,z,y=0) => {
      if(Math.abs(x)>10 || z>5.46 || z< -5.29 || (Math.abs(x)<5.57 && z< -3.56))return false
      if(onStairs(x,z))return Math.abs(cx-x)<half-.225 && Math.abs(y-ramp(z))<.13
      if(y>.13 && y<loft-.13)return false
      const level = y>loft-.13 ? loft : 0
      if(level===loft) {
        // The U-shaped balcony runs behind the television wall.
        if(x> -7.53 && x<4.61 && z> -1.28)return false
        if(Math.abs(x-cx)<half+.22 && z>high) return false
      }
      return !this.solids.some(b=>b.floor===level && Math.abs(b.x-x)<b.w && Math.abs(b.z-z)<b.d)
    }
    room.zone = (x,z,y=0) => {
      if(onStairs(x,z))return 'Mezzanine stairs'
      if(y>loft-.13)return x< -7.3 ? 'DJ booth' : x>4.4 ? 'Upstairs bar' : 'Mezzanine'
      if(x>4.32)return z>0 ? 'Ethyl coffee bar' : 'Booths'
      if(x< -7.25)return 'Booths'
      return z>3.88 ? '13th Avenue windows' : 'Tank bar'
    }
    room.spawn = { x:3.61, z:4.43, yaw:.597, pitch:.081 }
    return room
  }
}
