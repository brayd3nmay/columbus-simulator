import type { Building } from '../../data'
import type { Chapter } from './chapters'
import { front } from './details'
import type { Street } from './materials'
import { alphaEpsilonPhi, alphaGammaSigma, chiOmega } from './indianola/modern'
import { alphaGammaDelta, kappaAlphaTheta } from './indianola/stone'
import { alphaDeltaPi, piBetaPhi, piKappaAlpha } from './indianola/revival'

// These corner and cross-gable houses are decomposed into independently
// measured wings. Their OSM outline still supplies the navigation footprint.
export function indianola(st:Street,h:Chapter,_b:Building) {
  const f=front(h)
  switch(h.letters) {
    case 'ΑΔΠ': return alphaDeltaPi(st,f,h)
    case 'ΑΕΦ': return alphaEpsilonPhi(st,f,h)
    case 'ΑΓΔ': return alphaGammaDelta(st,f,h)
    case 'ΚΑΘ': return kappaAlphaTheta(st,f,h)
    case 'ΧΩ': return chiOmega(st,f,h)
    case 'ΑΓΣ': return alphaGammaSigma(st,f,h)
    case 'ΠΒΦ': return piBetaPhi(st,f,h)
    case 'ΠΚΑ': return piKappaAlpha(st,f,h)
  }
}
