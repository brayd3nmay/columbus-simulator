// East patio and north gallery under Knowlton's upper storeys. The axes
// follow the south wall, measured from its corner at Neil Avenue.
export const eastBay = 16.45, southBay = 23.6, angle = .1487
const c=Math.cos(angle),s=Math.sin(angle)

export function knowltonArcade(x:number,z:number) {
  const dx=x+337.6,dz=z+2057.8
  const u=c*dx-s*dz,v=s*dx+c*dz
  if(u> -eastBay&&v> -southBay)return true
  if(u> -3.1&&v<= -southBay)return true
  // The recessed ground-floor glazing follows the curved north facade.
  if(u> -126&&v< -32)return true
  return false
}

// Only the exposed arc lies beyond the walls. Keep the southwest wing
// closed while pedestrians follow the mapped bend beneath the eaves.
export const masonRadius=10.02
export function masonArcade(x:number,z:number) {
  const dx=x+299.13,dz=z+2177.66
  return dx*dx+dz*dz>(masonRadius+.36)**2&&dz<(dx<0?.088:1.60)*dx
}
