import { places, interiors, type Place } from './places.ts'
import type { directory } from './directory.ts'

export const normalize = (s:string) => s.toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu,'').replace(/&/g,'and').replace(/[^\p{L}\d]/gu,'')

export function searchIndex({venues,other,greek}: ReturnType<typeof directory>){
  const featured=[...places,...greek]
  const all=[...featured,...venues,...other]
  const walkIns=venues.filter(p=>p.room==='shop')
  const featuredInteriors=[...interiors,...walkIns.filter(p=>p.venueRoom)]
  const groups:Record<string,Place[]>={
    all,inside:[...interiors,...walkIns],greek,
    bars:venues.filter(p=>p.category==='Bar'),
    food:venues.filter(p=>p.category==='Cafe'||p.category==='Restaurant'),
    shops:venues.filter(p=>p.category==='Shop')
  }
  const index=new Map(all.map(p=>[p,{
    name:normalize(p.name),
    terms:normalize([p.name,p.district,p.aliases].join(' '))
  }]))
  return function search(category:string,raw:string,x:number,z:number){
    const q=normalize(raw)
    const parts=raw.split(/\s+/).map(normalize).filter(Boolean)
    const pool=groups[category]
    if(!q&&category==='all')return places
    if(!q&&category==='inside')return featuredInteriors
    if(!q&&category==='greek')return greek
    function score(p:Place){
      const {name}=index.get(p)!
      const tier=!q||q===name?0:name.startsWith(q)?1:name.includes(q)?2:3
      return tier*1e5+Math.hypot(p.target[0]-x,p.target[2]-z)
    }
    const matched=pool.filter(p=>{
      const {name,terms}=index.get(p)!
      return name.includes(q)||parts.every(word=>terms.includes(word))
    })
    return matched.sort((a,b)=>score(a)-score(b))
  }
}
