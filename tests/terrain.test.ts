import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { columns, elevation, rows, unpackHeights } from '../src/elevation.ts'
import { fieldSpawn, worldPoint } from '../src/field.ts'
import { solarDirection, sunset } from '../src/solar.ts'

const bytes=gunzipSync(readFileSync(new URL('../public/elevation.bin',import.meta.url)))
const grid=unpackHeights(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))

test('the height field decodes in centimetres, from the lake up to Thompson Plaza',()=>{
  assert.equal(grid.length,rows*columns)
  assert.throws(()=>unpackHeights(new ArrayBuffer(0)),/grid/)
  assert.equal(elevation(-202,-1451),12.5)
  assert.equal(elevation(-171,-1477),13.15)
  assert.ok(elevation(-207,-1475)>15)
  assert.ok(elevation(-199,-1497)>19)
  assert.equal(elevation(-188,-1582),21.35)
})

test('terrain stays level under both basketball courts, tennis enclosures, sand courts and pitches',()=>{
  for(const [x,z,width,length,angle] of [
    [-621.57,-1666.03,18.8,26,8.57],[-617.63,-1639.94,18.8,26,8.57],
    [-691.87,-1667.99,97.22,33.96,8.4],[-685.6,-1631.29,98.65,35.13,8.78],
    [-662.5,-1593.25,66.08,33.69,7.95],
    [-589.79,-1671.75,11.8,22.4,8.55],[-602.01,-1669.91,11.8,22.4,8.55],
    [-726.04,-1523.28,69,115,9.4],[-707.64,-1412.09,69,106,9.4],
    [-646.31,-1519.25,74,106,9.4],[-628.18,-1409.74,74,111,9.4],
  ]){
    const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
    for(let i=0;i<=width+1;i++)for(let j=0;j<=length+1;j++){
      const u=i-width/2,v=j-length/2
      const h=elevation(x+c*u+s*v,z-s*u+c*v)
      assert.ok(Math.abs(h-10.4)<.005,`Uneven surface near ${x}, ${z} at ${u}, ${v}`)
    }
  }
})

test('the field, sidelines and walking spawn use the same foundation',()=>{
  const floor=elevation(fieldSpawn.x,fieldSpawn.z)
  assert.equal(floor,10.68)
  for(let u=-28;u<=28;u+=2)for(let v=-62;v<=62;v+=2){
    const p=worldPoint(u,v)
    assert.equal(elevation(p.x,p.z),floor)
  }
})

test('the campus sunset faces west-southwest at the reference time in December',()=>{
  const [x,y,z]=sunset
  const bearing=360+Math.atan2(x,-z)*180/Math.PI
  assert.ok(Math.abs(bearing-236.9)<.1)
  assert.ok(Math.abs(Math.asin(y)*180/Math.PI-2.3)<.1)
  assert.ok(solarDirection(new Date('2026-12-16T23:00:00Z'))[1]<0)
})
