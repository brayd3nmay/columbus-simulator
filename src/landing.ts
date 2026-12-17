import type { Road } from './data.ts'
import { elevation } from './elevation.ts'
import { stadium } from './places.ts'

type Test = (x: number, z: number) => boolean
type Height = (x: number, z: number, margin: number) => number
type Point = { x: number; z: number }

const directions = Array.from({length: 24}, (_, i) => ({
  x: Math.cos(i * Math.PI / 12), z: Math.sin(i * Math.PI / 12)
}))

// Physical movement and teleporting have different requirements. A hollow
// volume inside a stair or parapet may contain no wall triangles at all.
// Never drop into one from above, even if the player's feet fit there.
export function landingSites(paths: Road[], walkable: Test, airspace: Height) {
  function clear(x: number, z: number, radius: number) {
    if (!walkable(x,z)) return false
    for (let i=0; i<24; i+=3) {
      const d = directions[i]
      if (!walkable(x+d.x*radius,z+d.z*radius)) return false
    }
    return true
  }
  function canArrive(x: number, z: number, outside: boolean, vehicle?: Test) {
    if (vehicle?.(x,z) || !clear(x,z,.17)) return false
    if (outside && airspace(x,z,.55) > elevation(x,z)+1.95) return false
    // Walk a continuous escape segment to a space wide enough to turn.
    // Use the same substep as the walker, so a thin rail is not skipped.
    for (const d of directions) {
      if (!clear(x+d.x*3.6,z+d.z*3.6,.62)) continue
      let open=true
      for (let i=1; i<30; i++) {
        if (!walkable(x+d.x*.12*i,z+d.z*.12*i)) { open=false; break }
      }
      if (open) return true
    }
    return false
  }

  function nearestPath(x: number, z: number, vehicle?: Test, minDistance=0) {
    // Project onto the actual mapped paths instead of picking a random
    // point on the other side of a road. Used only on arrival or recovery.
    const candidates: (Point & { distance: number })[] = []
    for (const {p} of paths) for (let i=2;i<p.length;i+=2) {
      if (Math.min(p[i-2],p[i])>x+170||Math.max(p[i-2],p[i])<x-170||
          Math.min(p[i-1],p[i+1])>z+170||Math.max(p[i-1],p[i+1])<z-170) continue
      const a=p[i-2], b=p[i-1], dx=p[i]-a, dz=p[i+1]-b
      const length2=dx*dx+dz*dz
      if (!length2) continue
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/length2))
      const step=5/Math.sqrt(length2)
      for (const f of [t,t-step,t+step,0,1]) {
        if (f<0||f>1) continue
        const u=a+dx*f, v=b+dz*f, distance=(u-x)**2+(v-z)**2
        if (distance<minDistance**2||distance>170**2) continue
        candidates.push({x:u,z:v,distance})
      }
    }
    candidates.sort((a,b)=>a.distance-b.distance)
    for (const p of candidates) {
      if (canArrive(p.x,p.z,true,vehicle)) return {x:p.x,z:p.z}
    }
    return null
  }

  function landing(x: number, z: number, vehicle?: Test, outside=false, moveAway=false): Point {
    if (!moveAway && canArrive(x,z,outside,vehicle)) return {x,z}
    // Near a building, look for a sidewalk before searching farther afield.
    // A free drop has no guarantee of a safe passage beneath a roof.
    const path = outside || moveAway ? nearestPath(x,z,vehicle,moveAway?4:0) : null
    const range = path ? Math.min(180,Math.hypot(x-path.x,z-path.z)) : 180
    if (path && (moveAway || range<=12)) return path
    for (let radius=moveAway?5:1; radius<=range; radius+=2) {
      for (const d of directions) {
        const a=x+radius*d.x, b=z+radius*d.z
        if (canArrive(a,b,true,vehicle)) return {x:a,z:b}
      }
    }
    return path ?? {x:stadium.walk[0],z:stadium.walk[1]}
  }
  return { landing, canArrive }
}
