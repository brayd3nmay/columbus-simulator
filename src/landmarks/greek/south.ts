import type { Building } from '../../data'
import type { Chapter } from './chapters'
import { front } from './details'
import type { Street } from './materials'
import { alphaXi, gammaPhi, kappaDelta, zetaTau } from './south/high'
import { deltaGamma, deltaZeta, kappaKappa, triDelta } from './south/fifteenth'

// Sources for the E 15th Ave street elevations, in addition to the OSM outlines:
// https://fmaosu.com/chapter-directory/ (addresses)
// https://property.franklincountyauditor.com/_web/idoc2/photoviewfixed.aspx?UseSearch=no&pin=01002991200
// Public assessor photos (mostly Jul 2022 and Mar 2021). PINs by street number:
// 43 01001805100; 55 01000757000; 76 01000607800; 84 01001312500; 116 01002991200;
// 131 01001341700; 212 01003156900; 229 01006248400.
// https://cmkelham.wordpress.com/tag/ohio-state-university/ (porches and trim)
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
// Dimensions in meters in each street frame. Volumes are fit to the OSM plan,
// with setbacks for porches. Heights, rear elevations and landscaping estimated.
export function south(st:Street,h:Chapter,b:Building) {
  const f=front(h)
  switch (b.id) {
    case 'a1554415660':return kappaKappa(st,f,h)
    case 'a1066141018':return deltaGamma(st,f,h)
    case 'a1066140730':return deltaZeta(st,f,h)
    case 'a1066142514':return triDelta(st,f,h)
    case 'a1139006054':return alphaXi(st,f,h)
    case 'a1554415662':return gammaPhi(st,f,h)
    case 'a1066142308':return kappaDelta(st,f,h)
    case 'a1139006060':return zetaTau(st,f,h)
  }
}
