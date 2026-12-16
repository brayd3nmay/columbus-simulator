import { CatmullRomCurve3, Vector3 } from 'three'
import { elevation } from './elevation.ts'

// Each key defines the eye and the point of interest. Keep both curves
// independent so the camera can track a landmark as it flies past it.
const shots: [string, number,number,number, number,number,number][] = [
  ['Ohio Stadium',-834,167,-2162,-660.7,34,-1850.7],
  ['Ohio Stadium',-924,149,-1988,-661,26,-1850],
  ['Ohio Stadium',-898,134,-1746,-661,23,-1851],
  ['Ohio Stadium',-728,148,-1603,-595,22,-1834],
  ['West Campus',-511,146,-1517,-386,28,-1722],
  ['Thompson Library',-309,114,-1454,-213,22,-1614],
  ['Thompson Library',-152,74,-1481,-212,19,-1601],
  ['The Oval',-45,48,-1563,-204,16,-1615],
  ['The Oval',103,67,-1646,-87,14,-1601],
  ['Orton Hall',189,69,-1633,29,13,-1498],
  ['Ohio Union',295,80,-1563,282,16,-1382],
  ['Ohio Union',377,53,-1442,372,10,-1270],
  ['University District',413,79,-1190,498,11,-759],
  ['High Street',459,109,-840,588,30,-26],
  ['High Street',533,98,-394,663,19,484],
  ['Short North',601,72,78,724,7,842],
  ['Short North',664,54,562,713,16,1076],
  ['Goodale Park',647,96,936,499,14,1294],
  ['North Market',566,127,1222,535,28,1714],
  ['Arena District',416,163,1518,395,36,1884],
  ['Arena District',210,168,1760,412,40,2015],
  ['Downtown',168,167,2041,678,78,2343],
  ['Scioto River',165,133,2350,776,77,2531],
  ['Scioto Mile',242,96,2650,837,67,2579],
  ['Scioto Mile',349,105,3044,949,84,2528],
  ['Main Street Bridge',393,82,3312,607,21,2862],
  ['Main Street Bridge',448,61,3395,563,16,3051],
  ['Scioto Mile',534,68,3220,672,37,2814],
  ['Downtown',588,90,2980,879,75,2560],
  ['LeVeque Tower',632,138,2740,839,89,2519],
  ['LeVeque Tower',750,162,2666,854,110,2523],
  ['Capitol Square',888,226,2667,1102,49,2631],
  ['Ohio Statehouse',1028,178,2783,1102,31,2631],
  ['Ohio Statehouse',1165,123,2782,1101,30,2618],
  ['Capitol Square',1263,141,2683,1014,64,2538],
  ['Downtown',1344,212,2482,936,89,2380],
  ['Downtown',1382,242,2216,855,85,2472],
  ['Downtown',1192,258,1988,837,64,2550]
]

export const duration = (shots.length-1)*2.65

export class Tour {
  // Apply the datum at the keyframes only, so the flying camera does not
  // follow every bump in the ground or creek bed underneath it.
  private eye = new CatmullRomCurve3(shots.map(([,x,y,z,a,,b])=>new Vector3(x,y+elevation(a,b),z)),false,'catmullrom',.44)
  private aim = new CatmullRomCurve3(shots.map(([,,,,x,y,z])=>new Vector3(x,y+elevation(x,z),z)),false,'catmullrom',.44)
  paused=false
  progress=0
  get name(){return shots[Math.round(this.progress*(shots.length-1))][0]}
  sample(dt:number,position:Vector3,focus:Vector3){
    if(!this.paused)this.progress=Math.min(1,this.progress+dt/duration)
    this.eye.getPoint(this.progress,position)
    this.aim.getPoint(this.progress,focus)
  }
}
