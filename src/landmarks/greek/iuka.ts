import type { Building } from '../../data'
import { bay } from '../stadium/geometry'
import type { Chapter } from './chapters'
import { front } from './details'
import type { Street } from './materials'
import { alphaGammaRho, deltaSigmaPhi, thetaChi } from './iuka/avenue'
import { sigmaPhiEpsilon, sigmaAlphaEpsilon } from './iuka/returns'
import { tauKappaEpsilon } from './iuka/seventeenth'
import { piLambdaPhi, tauEpsilonPhi } from './iuka/tudor'

// The fronts below correspond to current chapter addresses in the OSU SFL
// directory, including houses with obsolete OSM names. Dimensions use OSM
// corners and Columbus' 2025 orthophotos. The modeled street elevations are
// interpretations of public chapter photographs and the county photo archive.
// https://property.franklincountyauditor.com/ (parcel numbers in each model)
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
export function iuka(st:Street,h:Chapter,_building:Building) {
  const f=front(h), angle=h.heading*Math.PI/180
  switch(h.letters) {
    case 'ΑΓΡ': return alphaGammaRho(st,f)
    case 'ΔΣΦ': return deltaSigmaPhi(st,f)
    case 'ΣΦΕ': return sigmaPhiEpsilon(st,bay(486.4,-1923.3,angle))
    case 'ΣΑΕ': return sigmaAlphaEpsilon(st,f)
    case 'ΤΚΕ': return tauKappaEpsilon(st,bay(857.3,-1899.2,angle))
    case 'ΠΛΦ': return piLambdaPhi(st,bay(637,-1955.2,angle))
    case 'ΤΕΦ': return tauEpsilonPhi(st,bay(637,-1955.2,angle))
    case 'ΘΧ': return thetaChi(st,f)
  }
}
