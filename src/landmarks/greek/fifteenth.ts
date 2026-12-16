import type { Building } from '../../data'
import type { Chapter } from './chapters'
import type { Street } from './materials'
import { beta } from './fifteenth/beta'
import { alphaPhi } from './fifteenth/alphaPhi'
import { alphaChi } from './fifteenth/alphaChi'
import { delts } from './fifteenth/delts'

// East 15th Avenue. Floor plans are exterior approximations fitted to OSM,
// Franklin County LBRS and the city's 2025 orthophotography. Architectural
// details reference street elevations in the Franklin County Auditor gallery.
// https://property.franklincountyauditor.com/_web/idoc2/photoviewfixed.aspx
export function fifteenth(st:Street,h:Chapter,_building:Building) {
  switch(h.letters) {
    case 'ΑΧΩ': return alphaChi(st,h)
    case 'ΑΦ': return alphaPhi(st,h)
    case 'ΒΘΠ': return beta(st,h)
    case 'ΔΤΔ': return delts(st,h)
  }
}
