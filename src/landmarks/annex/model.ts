import type { Site as District } from '../healthCampus/site'
import { sites, type Key } from './sites'

export const captions={
  ...Object.fromEntries(Object.entries(sites).map(([key,row])=>[key,row[2]])),
  arts:'Urban Arts Space',
  gallery:'Galleria',
  market:'The Lazarus Building',
  doors:'45',
  hill:'1615',
  number237:'237',
}
export type Site=District<Key|keyof typeof captions>
