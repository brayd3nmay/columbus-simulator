import * as THREE from 'three'
import { entrance } from './union/entrance'
import { Building, Wall, steel, stone, coping, type Plan } from './union/structure'

type WallKind = 'standard' | 'service' | 'curtain' | 'entry' | 'portal' | 'lounge' | 'solid'
type Edge = [number, number, WallKind?]

// Simplified from OSM area 308409238. The east portico and two West Plaza
// entrances follow the connecting footpaths. Edges run clockwise in local x,z.
const outline: Edge[] = [
  [-44.8,-54.2,'service'], [-40.4,-55.6,'service'], [57.35,-55.6],
  [57.35,-38.7], [60.2,-35.3], [63.3,-31.4,'curtain'], [63.3,-19.9],
  [61.1,-15.6], [59,-11.7,'curtain'], [57.85,-5.7,'solid'], [54.16,-5.7,'portal'],
  [54.16,10.1,'solid'], [60,10.1], [60,41.45], [61.2,41.5],
  [64.5,45,'curtain'], [64.5,51], [60,55,'curtain'], [55.25,55], [51.27,50.65],
  [43.2,50.65], [43.2,21.3], [40.8,21.3], [40.8,24.08,'curtain'],
  [18.3,24.08], [18.3,21.3], [16.1,21.3], [16.1,52], [12.1,53.38,'curtain'],
  [5.9,53.9,'curtain'], [-.4,53.12], [-2.6,50.4], [-11.1,50.4],
  [-43.8,45.4], [-43.8,40.7], [-46.94,37.1,'curtain'], [-46.94,25.8],
  [-43.8,21.7], [-43.8,16.75], [-27.9,14.5], [-25,11.85,'curtain'],
  [-21.9,11.15], [-18.9,12.9], [-15.91,11.51,'entry'], [-15.91,7.83],
  [-18,5.48,'lounge'], [-19.62,1.89,'lounge'], [-18,-1.89], [-15.73,-4.12,'entry'],
  [-15.73,-7.82], [-18.3,-7.82], [-22.9,-11.83,'curtain'], [-22.9,-18.2],
  [-31,-19.9], [-44.1,-19.9], [-45,-26], [-45,-43.05], [-46.8,-53.4],
]

function facade(w: Wall, kind: WallKind) {
  if (kind === 'portal') return
  const height = 16.85
  const center = w.length / 2
  w.panel('brick', center, 0, 0, w.length, height)
  if (kind !== 'entry') w.strip(stone, 0, .53, .23)
  w.strip(stone, 3.82, .28, .15)
  w.strip(stone, 4.72, .36, .15)
  w.strip(coping, height, .13, .29)
  if (w.length < 1.65 || kind === 'solid') return

  const curtain = kind === 'curtain' || kind === 'lounge'
  const count = Math.max(1, Math.round(w.length / (curtain ? 3.8 : 5.18)))
  const span = w.length / count
  const entry = kind === 'entry'
  for (let i = 0; i < count; i++) {
    const mid = (i+.5) * span
    const u = span * (entry || curtain ? .93 : .69)
    const lower = kind === 'service' ? .74 : .13
    const upper = i % 4 === 2 ? 'shade' : 'glass'
    w.panel(entry ? 'doors' : 'shade', mid, lower, .03, u, 3.8-lower)
    if (!entry && kind !== 'service') {
      // Dark jambs frame the inset panes.
      for (const side of [-1,1]) w.block(steel,mid+side*u/2,.54,.07,.09,3.25,.14)
    }
    if (entry) {
      w.block(steel,mid,0,.08,.1,3.62,.08)
      w.block(stone,mid,.96,.11,u*.67,.048,.048)
      w.block(steel,mid,3.61,.16,u,.56,.33)
      w.panel('sign',mid,3.6,.34,Math.min(3,u),.56)
    }
    if (curtain) {
      w.panel(upper,mid,5.13,.23,span-.05,10.49)
      w.block(steel,mid-span/2,5.11,.28,.22,10.63,.46)
      w.block(steel,mid,5.11,.28,.08,10.63,.22)
    } else {
      const width = Math.min(2.6, span*.43)
      w.panel(upper,mid,6.09,.02,width,2.82)
      w.block(stone,mid,6,.05,width+.23,.14,.23)
      if (kind === 'service') {
        w.panel('shade',mid,11.4,.03,u*.82,3.44)
      } else {
        w.panel(upper,mid,10.38,.04,u,5.53)
        w.block(steel,mid,15.82,.08,u+.14,.12,.42)
        w.block(stone,mid,10.27,.05,u+.13,.14,.23)
      }
    }
    if (i && !curtain) w.block('brick',mid-span/2,5.09,.06,.46,11.7,.33)
  }
  if (curtain) {
    w.strip(steel, 5.07,.2,.46)
    w.strip(steel,15.61,1.16,.54)
    w.strip(steel,16.75,.21,1.64)
  }
}

function rooftop(b: Building) {
  // Upper volumes of the north ballroom, performance hall and service cores.
  for (const [x,z,w,d,h] of [[25,-24.75,57.7,28.7,3.6],[6.59,35.42,18.1,31.35,3.18],
    [-21.76,33,37.6,13.3,3.74],[20.5,-46.8,24.66,10.8,2.48]]) {
    b.block('brick',x,16.15,z,w,h,d)
    b.block(coping,x,16.15+h,z,w+.31,.18,d+.31)
    b.block(0xbcb6aa,x,16.33+h,z,w-.33,.05,d-.33)
    for (let i=1; i<w/3; i++) b.block(0xa69e94,x-w/2+i*3,16.37+h,z,.043,.05,d-.42)
  }

  for (const [x,z] of [[39,-47],[42.8,-47],[46.6,-47],[2,15],[6,15],[-35,-28],[-31,-28]]) {
    b.block(0x716f6c,x,16.42,z,3.68,.31,4.25)
    b.block(0xb4b4aa,x,16.56,z,3.45,1.45,4)
    b.post(0x4d5050,x,18.01,z,1.46,.12,20)
    b.post(0x7f817f,x,18.13,z,.26,.05)
    for (let i = -4; i <= 4; i++) {
      b.block(0x989b9b,x+i*.28,18.14,z,.053,.046,2*Math.sqrt(2.05 - (i*.28)**2))
    }
  }

  for (const [x,z,r] of [[-15.44,-15.61,8],[57.8,48,7.16]]) {
    b.post('brick',x,16.49,z,r,1.88,8)
    b.post(coping,x,18.37,z,r+.17,.19,8)
    b.post(0xaca295,x,18.56,z,r-.22,.09,8)
    b.post(steel,x,18.65,z,2.3,.29)
    const top = 20.32
    for (let i=0; i<12; i++) {
      const a = Math.PI*i/6, c = Math.PI*(i+1)/6
      b.face(i%2 ? 0x64808f : 0x9dbbcd,
        [x+2.24*Math.sin(a),18.94,z+2.24*Math.cos(a)],
        [x+2.24*Math.sin(c),18.94,z+2.24*Math.cos(c)],[x,top,z])
    }
  }
}

function plazas(b: Building) {
  b.roof([[-53,-20.3],[-14,-20.3],[-14,17.3],[-52,17.3]],.042,'paving')
  b.roof([[53.3,-10.7],[64,-10.7],[64,14],[53.3,14]],.047,'paving')
  b.block(steel,55.13,.047,2.2,1.44,.025,9.85)
  // Tree well beside the High Street vestibule.
  b.post(stone,58.3,.047,-4.1,1.28,.17,16)
  b.post(0x594536,58.3,.217,-4.1,1.12,.04,16)

  b.roof([[15.2,19],[44.7,19],[44.7,54.2],[15.2,54.2]],.046,'paving')
  for (const x of [20,39]) for (const z of [28.9,35.4,41.9]) {
    b.block(0xbba88f,x,0,z,3.66,.58,4)
    b.block(0x58643b,x,.58,z,3.36,.42,3.74)
  }
  for (const x of [26.7,32.3]) for (const z of [29.8,34.1,38.4,42.7]) {
    b.post(steel,x,0,z,.077,.92,8)
    b.post(stone,x,.92,z,.84,.09)
    for (const offset of [-1.2,1.2]) b.post(steel,x+offset,0,z,.33,.48,8)
  }
  for (const [x,z] of [[-34,-15.4],[-44,-15.4],[-28,9.7],[-40.4,10.3],[-47,9.98],[61.5,-7],[62,11.5]]) {
    b.post(stone,x,0,z,1.7,.48,16)
    b.post(0x506638,x,.48,z,1.44,.43,16)
    b.post(0x6a8442,x,.91,z,1.16,.19,16)
  }
  for (const [x,z] of [[62.7,-4.92],[62.7,9.67]]) {
    b.post(steel,x,0,z,.148,.71,8)
    b.post(0x313744,x,.71,z,.069,3.35,8)
    b.post('light',x,4.06,z,.193,.52,10)
    b.post(steel,x,4.58,z,.24,.13,10)
    b.post(stone,x,4.71,z,.064,.19,8)
  }
}

export function createUnion(): THREE.Group {
  const b = new Building()
  const points: Plan[] = outline.map(([x,z]) => [x,z])
  for (let i=0; i<points.length; i++) {
    facade(new Wall(b,points[i],points[(i+1)%points.length]), outline[i][2] ?? 'standard')
  }
  b.roof(points,16.5,'roof')
  rooftop(b)
  entrance(b)
  plazas(b)
  const building = b.group()
  building.position.set(277.5,0,-1401.4)
  building.userData.elevationAnchor=[277.5,-1401.4]
  building.rotation.y = .1505
  return building
}
