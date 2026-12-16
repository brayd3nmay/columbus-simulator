import type { Building } from '../../data'
import type { Chapter } from './chapters'
import { deltaChi, farmHouse } from './east/avenues'
import { sigmaChi } from './east/sigmaChi'
import { deltaTheta, fiji, phiTau } from './east/porticoes'
import { phiSigma, triangle } from './east/twelfth'
import type { Street } from './materials'

// The Franklin County property gallery provides elevations by parcel. Only
// the street-facing details are referenced, with sides and gardens interpreted
// from the 2025 city orthophotos. No photograph is packaged as a texture.
// https://property.franklincountyauditor.com/
// https://fmaosu.com/chapter-directory/
export function east(st:Street,h:Chapter,b:Building) {
  switch(h.name) {
    case 'Delta Chi':return deltaChi(st,h,b)
    case 'Delta Theta Sigma':return deltaTheta(st,h)
    case 'FarmHouse':return farmHouse(st,h)
    case 'Phi Gamma Delta':return fiji(st,h)
    case 'Phi Kappa Tau':return phiTau(st,h)
    case 'Sigma Chi':return sigmaChi(st,h)
    case 'Phi Sigma Kappa':return phiSigma(st,h)
    case 'Triangle':return triangle(st,h)
  }
}
