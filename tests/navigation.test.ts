import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { BoxGeometry, Group, Mesh, Vector3 } from 'three'
import { Controller } from '../src/controller.ts'
import type { City, Building } from '../src/data.ts'
import { places, interiors } from '../src/places.ts'
import { contains, navigation, onField } from '../src/navigation.ts'
import { barriers } from '../src/barriers.ts'
import { Tour } from '../src/tour.ts'
import { searchIndex } from '../src/search.ts'
import { alignEntrances } from '../src/entrances.ts'
import { clearTrees } from '../src/siteTrees.ts'
import { replayClock } from '../src/landmarks/stadium/drive.ts'
import { fieldSpawn } from '../src/field.ts'

function read(name:string){
  const file=readFileSync(new URL('../public/'+name+'.bin',import.meta.url))
  return JSON.parse(gunzipSync(file).toString('utf8'))
}
const city:City={...read('city'),...read('venues')}
Object.assign(globalThis,{innerWidth:730,innerHeight:1076,matchMedia:()=>({matches:false})})
const empty:City={buildings:[],paths:[],roads:[],water:[],trees:[],lamps:[],signals:[]}
const block:Building={
  id:'courtyard',h:18,l:5,s:1,gable:false,name:'Test',
  p:[0,0,20,0,20,20,0,20,5,5,5,15,15,15,15,5],holes:[4],i:[]
}

test('walls have thickness, including corners and the edge of a courtyard',()=>{
  assert.equal(contains(block,10,10,.48),false)
  assert.equal(contains(block,5.1,10,.48),true)
  assert.equal(contains(block,1,1),true)
  assert.equal(contains(block,-.2,-.2,.48),true)
  assert.equal(contains(block,-.5,-.5,.48),false)
  const nav=navigation({...empty,buildings:[block]})
  const land=nav.landing(3,2)
  assert.ok(nav.walkable(land.x,land.z))
  assert.ok(!nav.walkable(3072,0))
})

test('Orbit picks the modeled scoreboard above the roof and the turf inside the seating bowl',()=>{
  const stadium={...block,h:4,id:'a3278381'}
  const back={...block,id:'back',name:'Beyond',p:[0,-20,20,-20,20,-10,0,-10],holes:[]}
  const obstacle=Object.assign(()=>false,{ceiling:(x:number,z:number)=>x>8&&x<12&&z>16&&z<18?14:0})
  const c=new Controller({...empty,buildings:[stadium,back]},obstacle)
  function point(x:number,y:number,z:number){
    c.camera.lookAt(x,y,z)
    c.camera.updateMatrixWorld()
    return c.pick(0,0)?.name
  }
  c.camera.position.set(10,10,27)
  assert.equal(point(10,11,17),'Ohio Stadium')
  assert.notEqual(point(10,20,17),'Ohio Stadium')
  assert.equal(point(10,21,27.1),undefined)
  c.camera.position.set(10,140,10)
  assert.equal(point(10,0,10),'Ohio Stadium')
  assert.equal(c.nav.walkable(10,10),true)
})

test('mapped crowns and supplemental trees leave the Alpine storefront passable',()=>{
  const alpine=city.venues!.find(v=>v.name==='Alpine Restaurant & Bar')!
  assert.ok(alpine.front)
  const [x,z,nx,nz]=alpine.front
  const site={...empty,venues:[alpine],trees:[1488,3707,12.5,1488,3711,13.2,1489,3711.1,10]}
  clearTrees(site)
  assert.deepEqual(site.trees,[1488,3711,13.2])
  const nav=navigation(site,barriers([],site))
  for(let d=.5;d<3;d+=.1)assert.ok(nav.walkable(x+d*nx,z+d*nz))
  assert.ok(!nav.walkable(1488,3711))
})

test('a bridge allows crossing a water polygon and goals have clearance on the field',()=>{
  const nav=navigation({...empty,water:[block],roads:[{
    p:[-10,2,30,2],kind:'secondary',bridge:true,one:false,w:2
  }]})
  assert.ok(nav.walkable(3,2))
  assert.ok(!nav.walkable(3,7))
  assert.ok(onField(-660.665,-1850.675))
  assert.ok(!onField(-700,-1850))
})

test('stepping onto the field starts the drive and running respects moving obstacles',async()=>{
  const clock=replayClock()
  clock.tick(83)
  clock.toggle()
  let attempts=0
  const c=new Controller(empty,undefined,undefined,{clock,occupied:(_u,v)=>{
    if(v<18)return false
    attempts++
    return true
  }})
  await c.enter(places[0])
  assert.equal(clock.elapsed,0)
  assert.ok(!clock.paused)
  assert.ok(c.field)
  const eye=c.camera.position
  assert.ok(Math.abs(eye.y-1.94)<1e-5)
  assert.equal(eye.x,fieldSpawn.x)
  assert.equal(eye.z,fieldSpawn.z)
  c.keys.add('KeyW')
  c.keys.add('ShiftLeft')
  for(let i=0;i<10;i++)c.update(.06)
  assert.ok(attempts>0)
  assert.ok(eye.z>fieldSpawn.z+.7&&eye.z<fieldSpawn.z+1.2)
  clock.toggle()
  c.leave()
  assert.ok(!c.inside&&!clock.paused)
})

test('switching from Fly and dropping on Page Hall cannot enter the gap beneath its steps',()=>{
  const c=new Controller(city), nav=navigation(city)
  for(const [x,z] of [[189.17,-1584.63],[189.2,-1586.7],[190.4,-1587.55],[187.36,-1587.38]]){
    assert.ok(!nav.walkable(x,z),'the solid stair base must block movement')
    c.change('Fly',true)
    c.camera.position.set(x,68,z)
    c.change('Walk',true)
    const eye=c.camera.position
    assert.ok(nav.canArrive(eye.x,eye.z,true))
    assert.ok(Math.hypot(x-eye.x,z-eye.z)<20)
    const old=eye.clone()
    c.keys.add('KeyW')
    c.recover()
    assert.equal(c.mode,'Walk')
    assert.ok(nav.canArrive(eye.x,eye.z,true))
    assert.ok(eye.distanceTo(old)>3.9 && eye.distanceTo(old)<24)
    assert.equal(c.keys.size,0)
  }
})

test('landing rejects isolated pockets and low roofs but permits walking through public arcades',()=>{
  const barrier=Object.assign((x:number,z:number)=>Math.abs(Math.max(Math.abs(x),Math.abs(z))-1.9)<.19,
    {ceiling:(x:number,z:number)=>Math.abs(x-12)<3&&Math.abs(z)<3?9:0})
  const nav=navigation(empty,barrier)
  assert.ok(nav.walkable(0,0))
  assert.ok(!nav.canArrive(0,0,false))
  const p=nav.landing(0,0)
  assert.ok(nav.canArrive(p.x,p.z,true))
  assert.ok(Math.hypot(p.x,p.z)>2)
  assert.ok(nav.canArrive(12,0,false))
  assert.ok(!nav.canArrive(12,0,true))
})

test('a custom facade beyond its map footprint blocks a walker and the camera',()=>{
  const g=new Group()
  const wall=new Mesh(new BoxGeometry(8,4,.2))
  wall.position.set(3,2,4)
  g.add(wall)
  g.rotation.y=Math.PI/2
  g.position.x=7
  const roof=new Mesh(new BoxGeometry(4,.25,4))
  roof.position.set(3,16,8)
  g.add(roof)
  const solid=barriers([g],empty)
  const nav=navigation(empty,solid)
  assert.ok(!nav.walkable(11.4,-3))
  assert.ok(nav.walkable(11.62,-3))
  assert.ok(nav.walkable(15,-3))
  assert.ok(nav.airspace(15,-3)>16)
  assert.ok(nav.airspace(11,-3)>4)
})

test('walking and running at low fps cannot tunnel through a thin wall',()=>{
  const c=new Controller(empty,(x,z)=>Math.abs(x+190)<.1)
  c.go(places.find(p=>p.room==='thompson')!,true)
  c.change('Walk',true)
  c.keys.add('KeyW')
  c.keys.add('ShiftLeft')
  for(let i=0;i<100;i++)c.update(.06)
  assert.ok(c.camera.position.x>-190 && c.camera.position.x<-189.7)
  assert.ok(c.camera.position.z>-1593,'sliding parallel to a wall must remain possible')
})

test('walking, running and holding W through a featured doorway activate the correct room once',()=>{
  const c=new Controller(city)
  const nav=navigation(city)
  for(const place of interiors)for(const dt of [1/120,1/30,.06]){
    c.go(place,true)
    c.change('Walk',true)
    c.keys.add('KeyW')
    if(dt>.03)c.keys.add('ShiftLeft')
    let activated=''
    c.onDoor=p=>{activated=p.name}
    for(let i=0;i<12/dt&&!activated;i++){
      c.update(dt)
      const {x,z}=c.camera.position
      assert.ok(nav.walkable(x,z),place.name+' entered the exterior mesh')
    }
    assert.equal(activated,place.name)
    assert.equal(c.keys.size,0)
    assert.equal(c.entrance?.room,place.room)
  }
})

test('the Convention Center has a single food court entrance and separate upper floor listings',()=>{
  const c=new Controller(city)
  const search=searchIndex(c.directory)
  const market=places.find(p=>p.room==='convention')!
  assert.equal(search('all','GCCC',965,1728)[0],market)
  const pizza=search('inside','Jets Pizza',965,1728).filter(p=>p.parent===market)
  assert.equal(pizza.length,1)
  assert.equal(pizza[0].district,'GCCC · South Café & Marketplace')
  c.go(pizza[0],true)
  assert.equal(c.entrance,market)
  const coffee=search('cafes','Starbucks GCCC',965,1728)
  assert.ok(coffee.some(p=>p.building===market.building&&!p.parent))
  assert.ok(!search('inside','Starbucks GCCC',965,1728).length)
})

test('every generated shop approach stops at its own front door at running speed',()=>{
  const c=new Controller(city)
  const venues=c.directory.venues.filter(p=>p.room==='shop')
  assert.ok(venues.length>1000)
  for(const place of venues){
    c.go(place,true)
    c.change('Walk',true)
    c.keys.add('KeyW')
    c.keys.add('ShiftLeft')
    let activated=''
    c.onDoor=p=>{activated=p.name}
    for(let i=0;i<32&&!activated;i++)c.update(.06)
    assert.equal(activated,place.name)
  }
})

test('walking arrivals stay on the sidewalk when traffic crosses the approach',()=>{
  const data={...empty,venues:[{name:'Test café',x:0,z:0,front:[0,0,0,1,7] as [number,number,number,number,number],accent:'',kind:'Cafe' as const}]}
  let occupied=true
  const c=new Controller(data,undefined,(_x,z)=>occupied&&z>3&&z<5)
  const shop=c.directory.venues[0]
  c.go(shop,true)
  c.change('Walk',true)
  assert.ok(c.camera.position.z<=3&&c.camera.position.z>1.64)
  assert.equal(c.entrance,shop)
  occupied=false
  c.go(shop,true)
  c.change('Walk')
  occupied=true
  while(c.moving)c.update(.05)
  assert.ok(c.camera.position.z<=3&&c.camera.position.z>1.64)
  assert.equal(c.entrance,shop)
})

test('search accepts punctuation variants, Greek nicknames, and venue categories',()=>{
  const c=new Controller(city)
  const search=searchIndex(c.directory)
  assert.equal(search('bars','out r inn',0,-1600)[0].name,'Out-R-Inn')
  assert.equal(search('greek','axo',0,-1600)[0].name,'Alpha Chi Omega')
  assert.equal(search('food','buckeye donuts',0,-1600)[0].building,'a783199046')
  assert.equal(search('shops','Target',0,-1600)[0].business?.address,'1892 North High Street')
  assert.equal(search('inside','thompson',0,-1600)[0].room,'thompson')
  assert.equal(search('bars','Thompson Library',0,-1600).length,0)
  assert.equal(search('cafes','Buckeye Donuts',0,-1600)[0].venueRoom,'donuts')
})

test('campus search ranks exact university building numbers, codes and alternate names first',()=>{
  const campusCity={...city,venues:city.venues?.map(v=>({...v}))}
  // KSA Café shares the hall's entrance beneath its east arcade.
  alignEntrances(campusCity,new Set(['a17327319']))
  const c=new Controller(campusCity)
  const search=searchIndex(c.directory)
  const campus=search('campus','',0,-1600)
  assert.equal(campus.length,c.directory.campus.size)
  for(const [id,record] of c.directory.campus){
    const site=campus.find(p=>p.building===id)
    assert.ok(site,record.name)
    for(const key of [record.code,record.number]){
      if(key)assert.equal(search('all',key.toLowerCase(),700,2950)[0].building,id,record.name+' via '+key)
    }
  }
  for(const [alias,expected] of Object.entries({
    LI:'Thompson Library','050':'Thompson Library',HI:'Hitchcock Hall',CL:'Caldwell Laboratory',
    'CBEC Building':'CBEC',SEL:'18th Avenue Library','Smith Lab':'Smith Laboratory', KSA:'Knowlton Hall',
  })){
    assert.equal(search('all',alias,0,-1650)[0].name,expected)
  }
  const cafe=search('cafes','KSA',0,-1600)[0]
  assert.deepEqual(cafe.walk,search('campus','KN',0,-1600)[0].walk)
})

test('camera avoids the Riffe Center throughout a Statehouse orbit, zoom and flight',()=>{
  const c=new Controller(city),nav=navigation(city)
  const statehouse=places.find(p=>p.room==='rotunda')!
  function step(){
    c.update(1/40)
    const {x,y,z}=c.camera.position
    assert.ok(y>=nav.airspace(x,z,1.05)-.01,`Camera at ${x}, ${y}, ${z}`)
  }
  // This used to be a camera inside the adjacent office tower.
  c.go({...statehouse,eye:[971,69,2735]})
  while(c.moving)step()
  for(let i=0;i<650;i++){
    c.turn(-4,i<70?-1:0)
    if(i>275&&i<310)c.wheel(-80)
    if(i>450&&i<510)c.wheel(65)
    step()
  }
  c.go(statehouse,true)
  c.change('Fly',true)
  for(const key of ['ShiftLeft','KeyQ','KeyW'])c.keys.add(key)
  for(let i=0;i<75;i++)step()
})

test('tour and every featured destination remain clear of roofs',()=>{
  const nav=navigation(city),c=new Controller(city)
  const tour=new Tour()
  const target=new Vector3(),eye=new Vector3()
  for(let i=0;i<=6000;i++){
    tour.progress=i/6000
    tour.sample(0,eye,target)
    assert.ok(eye.y>nav.airspace(eye.x,eye.z,1.5),tour.name)
  }
  for(const place of places){
    c.go(place)
    do{
      c.update(1/60)
      const {x,y,z}=c.camera.position
      assert.ok(y+.01>=nav.airspace(x,z,1.1),place.name)
    }while(c.moving)
  }
})
