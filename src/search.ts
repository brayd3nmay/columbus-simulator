import { places, interiors, type Place } from './places.ts'
import type { directory } from './directory.ts'

export const normalize = (s:string) => s.toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu,'').replace(/&/g,'and').replace(/[^\p{L}\d]/gu,'')

export function searchIndex({venues,other,greek,campus}: ReturnType<typeof directory>){
  const featured=[...places,...greek]
  const all=[...featured,...venues,...other]
  const walkIns=venues.filter(p=>p.room==='shop')
  const featuredInteriors=[...interiors,...walkIns.filter(p=>p.venueRoom)]
  const groups:Record<string,Place[]>={
    all,inside:[...interiors,...walkIns,...venues.filter(p=>p.parent)],greek,
    campus:all.filter(p=>!p.category && p.building && campus.has(p.building)),
    bars:venues.filter(p=>p.category==='Bar'),
    food:venues.filter(p=>p.category==='Restaurant'||p.category==='Cafe'),
    cafes:venues.filter(p=>p.category==='Cafe'),
    shops:venues.filter(p=>p.category==='Shop')
  }
  const index=new Map(all.map(p=>{
    const site=!p.category&&p.building?campus.get(p.building):undefined
    const code=site?.code?normalize(site.code):undefined
    const number=site?.number
    return [p,{
      name:normalize(p.name),code,number,
      aliases:site?.aliases?.split(';').map(normalize),
      official:site?normalize(site.name):undefined,
      terms:normalize([p.name,p.district,p.aliases,site?.name,site?.district,site?.aliases,
        code,number,site?'Ohio State OSU building '+number:''].join(' '))
    }]
  }))
  return function search(category:string,raw:string,x:number,z:number){
    const q=normalize(raw)
    const parts=raw.split(/\s+/).map(normalize).filter(Boolean)
    const pool=groups[category]??groups.all
    if(!q&&category==='all')return places
    if(!q&&category==='inside')return featuredInteriors
    if(!q&&category==='greek')return greek
    function score(p:Place){
      const {name,code,number,official,aliases}=index.get(p)!
      const tier=!q||q===name||q===official||q===code||q===number?0:
        aliases?.includes(q)?1:name.startsWith(q)?2:name.includes(q)?3:4
      return tier*1e5+Math.hypot(p.target[0]-x,p.target[2]-z)
    }
    const matched=pool.filter(p=>{
      const {name,terms}=index.get(p)!
      return name.includes(q)||parts.every(word=>terms.includes(word))
    })
    return matched.sort((a,b)=>score(a)-score(b))
  }
}
