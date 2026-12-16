import type { Venue } from '../../data.ts'

// World-space centers, outward normals and usable widths at the modelled
// signs or doors. Interior tenants share the relevant public lobby.
export const downtownFronts: Record<string,Record<string,NonNullable<Venue['front']>>> = {
  a1505342214: {
    'The Keep': [822.77,2492.48,-0.9895,0.1444,4.19],
  },
  a809332426: {
    'Latitude 41': [1191.98,2393.09,-0.99,0.1407,6.15],
    'Bar 41': [1192.55,2395.59,-0.99,0.1407,1.51],
  },
  a29229305: {
    'Spark': [842.27,1585.98,-0.9895,0.1444,3.78],
    'Stories on High': [839.88,1569.61,-0.9895,0.1444,3.78],
    'Hilton Columbus Downtown': [843.37,1594.11,-0.9895,0.1444,6.36],
  },
  a274463510: {
    'Big Bar on 2': [861.74,1708.33,-0.9895,0.1444,5.74],
  },
  a1110711638: {
    'Cafe Overlook': [1088.84,3454.67,0.9894,-0.1452,5.1],
  },
  a462474048: {
    'Motorists Cafe': [2060.35,2388.29,-0.1544,-0.988,6.6],
  },
  a462471530: {
    'Butcher & Rose': [1295.4,2508.22,0.9867,-0.1626,5.12],
  },
  a76041658: {
    'Einstein Bros. Bagels': [965.9,2634.71,0.9893,-0.1461,2.96],
    'One Line Coffee': [966.95,2661.58,0.9893,-0.1461,2.96],
  },
  a749800424: {
    'Lexi’s on Third': [1202.45,2425.24,-0.9892,0.1468,7.04],
  },
  a1194917104: {
    'Market 65': [1176.99,2769.81,0.5927,-0.8054,7.77],
  },
  a76041668: {
    'Potbelly': [965.71,2601.6,0.9893,-0.1456,6.8],
  },
}
