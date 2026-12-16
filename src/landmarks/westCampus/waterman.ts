import { band, brick, curtain, door, steel, vent } from './atlas'
import { back, cream, frame, left, lintel, right, sides, slate, trim, type District, type Site } from './geometry'
import { glasshouse, hoop } from './plants'

function barn(s:Site,w:number,d:number,h:number,v:number,color=0xe5e5dd) {
  s.block(0,0,w,d,h,steel,-2.296,color)
  s.ridge(0,0,w+.39,d+.391,h-.042,v,steel,0xf3f4f3,steel)
  for(const k of sides){
    const f=s.face(0,k*d/2,k===1?0:back)
    s.main.strip(f,0,-.21,.038,Math.min(5.392,w*.528),h*.889,vent)
    s.near.box(f,0,h*.847,.232,Math.min(5.636,w*.55),.162,.642,trim)
  }
}

function ceArc(s:Site) {
  s.block(0,-50.963,60.034,25.448,7.482,steel)
  s.ridge(0,-50.963,25.764,60.24,7.475,10.748,steel,0xf6f6f4,steel,right)
  const entry=s.face(-30.06,-50.563,left)
  s.main.strip(entry,0,.528,.045,24.018,5.648,curtain,3)
  s.portal(frame(entry,0,.13),'CONTROLLED ENVIRONMENT',6.761,.045,1.37)
  s.path(entry,4.432,15.76)
  for(const x of [-9.288,9.288])s.shrub(entry,x,2.431,1.443)
  s.ribbon(s.face(0,-63.788,back),50.515,2.365,3.287)
  s.block(2.562,-35.229,6.074,8.716,4.914,steel)
  s.block(-3.293,15.886,7.525,5.59,4.294,steel)
  glasshouse(s,12.277,15.426,25.165,96.357,5,7.417,8.677)
  glasshouse(s,-13.079,15.327,12.345,58.012,3,5.224,6.811)
  s.main.box(s.f,12.287,2.646,63.716,25.365,5.571,.071,0x85908d)
  s.main.strip(s.face(9.035,63.893),0,-.068,.075,6.331,3.181,door,2)
}

function multispecies(s:Site){
  // Barn wings and arena match the 2025 construction outline. The entry
  // colour, projecting sloped canopies and dairy follow the 2026 photographs.
  s.outline(3.017,steel)
  s.block(38.409,10.014,65.548,88.974,11.243,steel,2.991)
  s.ridge(38.409,10.014,66.79,89.97,11.229,15.171,steel,0xedece7,steel)
  const front=s.face(71.231,10.513,right)
  // Recessed scarlet lobby, concrete walk and low barrier posts. The
  // approach turns across the flatter south half of the 2022 grade model.
  s.main.box(front,-6.274,3.558,.163,26.023,7.365,.286,0xb31731)
  s.main.box(front,-6.183,7.287,2.483,42.184,.314,5.081,trim)
  s.main.strip(front,-6.183,7.454,5.032,42.184,2.617,steel,6)
  for(const y of [7.419,10.104])s.main.box(front,-6.183,y,5.111,42.383,.228,.286,cream)
  for(const u of [-16.155,-6.151,3.854]){
    s.near.box(front,u,3.436,4.739,.326,7.539,.291,cream)
    for(const k of sides)s.near.slat(front(u,6.356,4.732),front(u+k*1.106,7.118,4.732),.219,trim)
  }
  s.label(front,'MULTISPECIES ANIMAL LEARNING COMPLEX',-11.082,3.246,.349,9.586,1.254,true)
  s.main.strip(front,-1.001,.029,.371,9.266,4.868,curtain)
  s.portal(frame(front,-1.032,.492),'',5.43,.131,0)
  s.path(frame(front,-1.008,0),7.191,38.18,.15)
  for(let i=0;i<10;i++){
    const z=3.623+i*2.219,y=s.grade(front,-4.757,z)
    s.near.box(front,-4.757,y+.571,z,.189,1.214,.197,0x2f353a)
    s.near.box(front,-4.757,y+1.135,z,.194,.057,.204,cream)
  }
  s.near.box(front,-5.117,.164,13.551,.402,.549,22.018,lintel)
  for(const u of [-39.846,-34.258,-28.849,-23.419,14.567,26.145,34.097]){
    s.main.strip(front,u,.323,.157,3.524,3.91,curtain)
    s.near.box(front,u,4.195,.261,3.685,.145,.438,cream)
  }
  for(let i=0;i<8;i++)s.shrub(front,7.881+1.91*i,4.20,1.056,i%3===0)
  for(const [z,w,start,h] of [[-48.63,11.75,-62.76,5.063],[-20.352,11.06,-69.25,5.452],[12.186,20.734,-62.41,6.64],[42.411,23.425,-71.02,6.461]]){
    const l=7.564-start, x=start+l/2
    s.block(x,z,l,w,h,steel,2.976)
    s.ridge(x,z,w+.457,l+.436,h-.041,h+w*.192,steel,0xe4e6e6,steel,right)
    s.main.strip(s.face(start-.065,z,left),0,.073,.114,4.296,3.861,vent)
    for(const k of sides)s.ribbon(s.face(x,z+k*w*.5,k===1?0:back),l-6.934,h*.548,h*.264)
  }
  s.block(9.773,-45.34,9.043,21.267,4.46,steel,2.993)
}

/** Structures outside the OSM extract. Locations and sizes are reduced to
 * building spans from OSU FITS geometries 1326, 1322 and 1325. */
export const dairySites=[
  [-2542.3,-2658.9,-3.17,68.6,45.7],[-2616.6,-2677.8,-3.27,22.0,54.1],[-2687.2,-2685.2,-3.4,20.6,22.7]
] as const

function dairy(d:District){
  for(const [i,[x,z,a,w,l]] of dairySites.entries()){
    const s=d.site('',x,z,a)
    if(i===0){
      s.block(0,6.392,w,32.903,6.206,steel)
      s.ridge(0,6.392,33.601,w+.818,6.183,10.287,steel,0xe7eeed,steel,right)
      s.block(21.498,-16.243,24.998,13.575,7.211,steel)
      const front=s.face(34.427,.166,right)
      s.main.box(front,10.954,3.462,.124,22.79,7.475,.214,0xa3172e)
      s.main.strip(front,-10.844,.245,.225,19.527,5.838,curtain,4)
      s.portal(frame(front,7.248,.255),'WATERMAN DAIRY',4.119,.097,.349)
      s.ribbon(s.face(0,22.947),63.564,3.793,1.839)
    }else if(i===1){
      // Open-sided storage bays at the commodity barn.
      s.main.box(s.f,0,1.514,0,w,4.625,l,lintel)
      s.main.box(s.f,-w/2,5.155,0,.192,6.579,l,trim)
      for(const k of sides)s.main.strip(s.face(0,k*l/2,k===1?0:back),0,3.668,.035,w,4.552,steel)
      for(let j=0;j<=7;j++){
        const u=l*(j/7-.5)
        s.main.box(s.f,w/2,4.456,u,.276,9.369,.357,trim)
        s.main.box(s.f,0,5.735,u,w,5.154,.165,0xa6a59d)
      }
      s.ridge(0,0,w+.62,l+.628,8.172,10.324,steel,cream,steel)
    }else barn(s,w,l,4.997,7.161)
  }
}

export function waterman(d:District){
  ceArc(d.parcel('ceArc'))
  multispecies(d.parcel('malc'))
  dairy(d)
  const building=d.parcel('lab')
  barn(building,20.12,38.62,4.494,7.727)
  for(const z of [-14.777,-5.719,8.923])building.sideDoor(building.face(10.204,z,right))
  building.sideDoor(building.face(-10.207,-1.592,left))
  barn(d.parcel('southStorage'),10.11,17.87,3.623,6.721)
  barn(d.parcel('shed'),18.656,26.848,4.419,5.914)
  const lab=d.parcel('honeyBee')
  lab.outline(4.475,steel)
  lab.ridge(-10.224,0,14.722,23.438,4.447,8.678,steel,slate,steel)
  lab.ridge(7.066,-1.47,14.358,21.045,4.449,7.384,steel,slate,steel,right)
  lab.portal(lab.face(-10.163,11.557),'HONEY BEE LAB',4.28,.084,.578)
  const ext=d.parcel('extension')
  ext.block(0,0,23.568,54.052,5.903,steel)
  ext.main.quad(ext.f(-14.181,6.31,28.192),ext.f(13.078,7.992,28.192),
    ext.f(13.078,7.992,-28.192),ext.f(-14.181,6.31,-28.192),0xc2b3a3,steel)
  for(const k of sides){
    const f=ext.face(k*11.936,0,k*90)
    ext.ribbon(f,50.531,.284,5.136,.071,curtain)
    ext.main.box(f,0,6.031,.521,55.624,1.269,1.918,0xaf7646)
    for(let j=-4;j<=4;j++)ext.near.box(f,5.434*j,2.736,1.116,.171,6.14,.162,0x9b764f)
  }
  ext.portal(ext.face(-12.139,-4.164,left),'KUNZ-BRUNDIGE',5.447,.14,1.277)
  ext.sideDoor(ext.face(12.136,-19.665,right))
  ext.sideDoor(ext.face(-3.842,27.181))
  ext.sideDoor(ext.face(12.131,5.932,right))
}

export function fourH(d:District){
  const s=d.parcel('fourH')
  s.outline(4.322)
  s.block(-14.923,-27.465,12.597,21.149,21.426,brick)
  s.block(-2.934,-27.4,12.123,21.203,16.842,brick)
  s.block(-3.716,-4.738,8.512,28.945,7.278,curtain,4.305)
  s.block(-.119,6.985,16.311,7.291,7.331,curtain,-.887)
  s.windows(s.face(3.267,-28.129,right),4,16.673,3.821,9.637,1,0,band,.615)
  s.windows(s.face(-20.648,-26.443,left),3,16.319,3.812,9.541,1,0,band,.599)
  s.windows(s.face(-8.921,-38.154,back),4,16.711,3.787,9.661,1,0,band,.589)
  const wingFront=s.face(22.615,26.353,right)
  s.ribbon(wingFront,20.423,.618,3.104,.35,curtain)
  s.ribbon(s.face(17.594,37.994),9.563,.682,3.008,.464,curtain)
  s.ribbon(s.face(22.61,.83,right),9.238,.495,3.263,.166,curtain)
  s.main.box(wingFront,0,4.087,.69,21.768,.277,1.762,0x436663)
  s.path(s.face(2.12,-8.433,right),5.43,24.821)
  s.sideDoor(s.face(-19.187,-38.114,back))
  s.sideDoor(s.face(-21.473,-22.662,left))
  s.sideDoor(s.face(-23.933,-1.037,-82.89))
  s.sideDoor(s.face(13.884,-5.975,171.03))
  for(let j=0;j<8;j++)s.shrub(wingFront,8.531-2.198*j,2.572,.883)
  s.coping(-14.923,-27.465,12.597,21.149,21.461)
  s.coping(-2.934,-27.4,12.123,21.203,16.862)
  s.ribbon(s.face(.642,-7.306,right),20.548,.057,6.943,.076,curtain)
  s.portal(s.face(.924,-6.266,right),'NATIONWIDE & OHIO FARM BUREAU 4-H CENTER',7.344,.049,2.007)
  const wing=s.face(10.011,16.375,-9.127)
  s.main.box(wing,0,6.154,0,9.744,4.157,39.921,0x4d6963)
  s.main.cap(wing,0,8.294,0,10.264,40.111)
  s.ribbon(frame(wing,5.18,0,right),34.678,4.632,2.578,.029)
  s.air(-16.236,-8.543,4.358,4.507,9.012,.921)
  const poultry=d.parcel('poultry')
  barn(poultry,12.861,86.136,3.126,5.456)
  for(const k of sides)poultry.sideDoor(poultry.face(k*6.483,0,k*90))
  barn(d.parcel('brooder'),13.681,49.095,2.971,4.965)
  hoop(d.parcel('hoopA'),0,0,8.921,22.831,right)
  hoop(d.parcel('hoopB'),0,0,9.086,14.017,right)
  hoop(d.parcel('hoopC'),0,0,8.92,14.473,right)
  hoop(d.parcel('hoopD'),0,0,8.792,22.688,right)
}
