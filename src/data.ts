export type Road = {
  p: number[]
  w: number
  kind: string
  one: boolean
  bridge: boolean
  crossing?:string
  name?: string
}

export type Footprint = {
  p: number[] // flat pairs of east/south coordinates in meters
  holes: number[] // index where each interior ring begins
  i: number[] // roof triangles
}
export type RoofProfile =
  | { f:'gable'|'hip'|'shed'; e:number; a:number; t?:number; r?:number }
  | { f:'step'; e:number; tiers:(Omit<Footprint,'holes'> & { h:number; holes?:number[] })[] }
  | { f:'mesh'; e:number; p:number[]; i:number[]; w:number[] }
export type Building = Footprint & {
  base?: number
  minHeight?: number
  canopy?: boolean
  profile?: RoofProfile
  detail?: number
  roofColor?: number
  wallColor?: number
  campus?: { name:string; number?:string; code?:string; aliases?:string; district?:string; entrances?:number[] }
  id: string
  h: number
  l: number
  s: number
  name: string
  gable: boolean
}
export type Venue = {
  name: string
  kind: 'Shop' | 'Restaurant' | 'Bar' | 'Cafe'
  x: number
  z: number
  address?: string
  section?: string
  front?: [number,number,number,number,number] // facade x, z, outward normal, width
  building?: string
  height?: number
  aliases?: string
  subtype?: string
  cuisine?: string
  accent: string
}
export type City = {
  date?: string
  venues?: Venue[]
  buildings: Building[]
  roads: Road[]
  paths: Road[]
  signals: number[]
  water: Footprint[]
  trees: number[]
  lamps: number[]
}
export const halfWidth = 3072
export const halfLength = 4096

export async function loadCity(): Promise<City> {
  const [geometry, businesses]=await Promise.all([
    surveyData('city.bin').then(response=>response.json()),
    surveyData('venues.bin').then(response=>response.json()),
  ])
  return Object.assign(geometry,businesses)
}

// These files are served from the same origin as index.html. Match its
// preload links exactly so WebKit and Chromium reuse the in-flight requests.
export async function surveyData(path:'city.bin'|'venues.bin'|'elevation.bin') {
  const response = await fetch(import.meta.env.BASE_URL + path, {
    mode: 'no-cors',
    credentials: 'include',
  })
  if (!response.ok || !response.body) throw Error(`Unable to load ${path}`)
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip')))
}

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
