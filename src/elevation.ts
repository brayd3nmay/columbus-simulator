/**
 * Bare-earth contours sampled in the same metre grid as the city. Geometry,
 * driving, walking and camera clearance all read the same surface. Elevations
 * are in metres above a local 210 m NAVD88 datum, with no vertical exaggeration.
 */
import { halfWidth, halfLength, type City } from './data.ts'

export const step = 2
export const columns = 2 * halfWidth / step + 1
export const rows = 2 * halfLength / step + 1
let field:Uint16Array | undefined

export function elevation(x:number,z:number) {
  if(!field)return 0
  const u=Math.min(columns-1,Math.max(0,(x+halfWidth)/step))
  const v=Math.min(rows-1,Math.max(0,(z+halfLength)/step))
  const i=Math.min(columns-2,u|0),j=Math.min(rows-2,v|0)
  const k=i+j*columns, s=u-i,t=v-j
  const a=field[k],b=field[k+1],c=field[k+columns],d=field[k+columns+1]
  return (a+s*(b-a)+t*(c-a+s*(d-c-b+a)))*.01
}

export function unpackHeights(buffer:ArrayBuffer) {
  if(buffer.byteLength!==4+2*columns*rows||new DataView(buffer).getUint32(0)!==0x4f535532)
    throw Error('Unexpected elevation grid size or version')
  // OSU2 stores zigzag-encoded differences across both axes, separated
  // into low/high bytes within each row. Reuse the decompressed buffer.
  const view=new Uint16Array(buffer,4), bytes=new Uint8Array(buffer,4)
  const row=new Uint8Array(2*columns)
  for(let i=0;i<view.length;i+=columns){
    row.set(bytes.subarray(i*2,(i+columns)*2))
    let slope=0
    for(let j=0;j<columns;j++){
      const code=row[j]|(row[j+columns]<<8)
      slope+=(code>>>1)^-(code&1)
      view[i+j]=slope+(i?view[i+j-columns]:0)
    }
  }
  field=view
  return view
}

export async function loadHeights() {
  const response=await fetch(import.meta.env.BASE_URL+'elevation.bin')
  if(!response.ok || !response.body)throw Error('Terrain data unavailable')
  return unpackHeights(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}

export function setFoundations(city:City) {
  for(const b of city.buildings) {
    let sum=0
    const n=b.holes[0]??b.p.length/2
    for(let j=0;j<n;j++)sum+=elevation(b.p[j*2],b.p[j*2+1])
    b.base=sum/n
  }
}
