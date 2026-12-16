import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, rail, windowBay } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import {
  bed, block, chimney, column, cornice, dormer, gable, glazing, hedge, hip, iron,
  ivory, lamp, numberPlate, path, rear, returns, side, sides, stone, undercut
} from './exterior'

// 76 E 15th. Cream painted brick, black-framed stairwell and a flared mansard.
// The front door sits under the first of four dormers, left of the terrace.
export function alphaXi(st:Street,f:Bay,h:Chapter) {
  const slate=0x464750, black=0x25222b, trim=0xe1ca99
  block(st.wall,f,-5.62,5.71,0,-16.15,7.37,h.wall)
  block(st.wall,f,-2.58,5.70,-16.15,-27.8,7.37,h.wall)
  returns(st,f,-5.62,0,-16.15,5,[2.58,5.69])
  returns(st,f,-2.58,-16.15,-27.8,3,[2.58,5.69])
  returns(st,f,5.71,0,-27.8,9,[2.58,5.69])
  for(const [l,r,z,back] of [[-5.91,6,.32,-16.45],[-2.84,5.99,-14,-28.08]]) {
    st.shell.box(f,(l+r)/2,7.37,(z+back)/2,r-l,.13,z-back,black)
    hip(st,f,l,r,z,back,7.43,.56,.42,.42,slate)
    hip(st,f,l+.42,r-.42,z-.42,back+.42,7.99,2.46,.69,.69,slate)
  }
  chimney(st,f,5.38,-2,7.3,11.82,.68,h.wall)
  chimney(st,f,4.94,-13.6,7.32,11.4,.92,h.wall)
  rear(st,f,1.56,-27.8,8.24,3,[2.56,5.69])
  rear(st,f,-4.13,-16.15,2.81,1,[2.56,5.69])
  undercut(st,f,0,7.29,.016,11.24,1.35)
  const bays=[-1.73,.29,2.3,4.29]
  for(const x of bays) {
    glazing(st,f,x,5.68,.018,.94,1.52,2,trim)
    st.stone.box(f,x,4.86,.13,1.13,.096,.19,stone)
    dormer(st,f,x,-.02,8.35,1.19,1.27,.86,'shed',slate,2,trim)
    st.stone.box(f,x,5.71,-.013,1.17,1.7,.08,0xad946e)
  }
  for(let i=0;i<7;i++)dormer(st,side(f,1),4.36+i*3.39,5.63,8.35,1.12,1.27,.85,'shed',slate,2,trim)
  st.stone.box(f,-4.16,3.97,.033,1.23,6.6,.14,black)
  for(let i=0;i<4;i++)glazing(st,f,-4.16,1.56+1.62*i,.11,.99,1.43,2,black,0x545767)
  for (const x of [-1.73,1.33,4.29]) {
    const entry=x<0
    const w=entry?2.24:1.91
    st.stone.box(f,x,2.25,.062,w,2.56,.20,black)
    if(entry)door(st,f,x,1.04,.17,1.72,2.34,0x24232d,black)
    else glazing(st,f,x,2.20,.18,w-.16,2.32,2,black,0x686575)
    st.stone.box(f,x,3.64,.16,w+.07,.23,.30,0x343237)
    st.stone.box(f,x,3.81,.19,w+.21,.10,.37,black)
  }
  st.stone.box(f,-1.73,4.10,.091,2.25,1.03,.25,0x413735)
  letters(st,f,h.letters,4.12,.225,.53,0xe7d6b6,-1.73)
  numberPlate(st,f,'76',-1.73,3.63,.332,.155)
  for(const s of sides)lamp(st,f,-1.73+s*1.36,3,.08)
  block(st.wall,f,-5.35,5.74,1.82,0,1.02,h.wall)
  st.stone.box(f,.195,1.02,1,11.23,.12,1.88,stone)
  rail(st,f,2.63,1.08,1.84,6.0,.97)
  rail(st,f,-4.16,1.08,1.84,2.16,.97)
  for(const s of sides) {
    const sf=side(f,s)
    rail(st,sf,-s,1.08,s<0?5.39:5.71,1.76,.97)
    const x=-1.73+s*1.17
    beam(st,sf,-s*1.84,2.05,-s*3.94,1.0,x*s,.055,.054,iron)
    st.stone.box(f,x,.59,3.84,.049,.94,.049,iron)
  }
  path(st,f,-1.73,1.93,2.65,1.08,17.58)
  hedge(st,f,2.84,2.81,5.15,.72,6)
  hedge(st,f,-4.65,2.92,2.14,.96,3)
  bed(st,f,2.86,3.51,4.89,12,0xe5d5ad)
  st.shadow(f,2.82,7.63,6.87,6.56)
  // Ring of boxwood around a small tree on the eastern lawn.
  for(let i=0;i<14;i++) {
    const a=i*Math.PI/7
    bush(st,f,2.82+2.36*Math.cos(a),7.63+1.86*Math.sin(a),.52,.58,0x475c27)
  }
}

// 43 E 15th. Stacked horizontal glazing and brown spandrels over a stone-clad
// street wing. The 2022 white lettering replaced the older dark door sign.
export function gammaPhi(st:Street,f:Bay,h:Chapter) {
  const brown=0x584844, tan=0xc6ae8d, rubble=0xad9983
  block(st.wall,f,-5.21,5.14,-3.93,-16.36,7.85,0xc1ae95)
  block(st.wall,f,-.8,5.16,-16.36,-22.64,7.32,0xc1ae95)
  block(st.wall,f,-1.48,3.35,-22.64,-25.26,7.32,0xc1ae95)
  returns(st,f,-5.21,-4.3,-16.3,4,[2.33,5.51])
  returns(st,f,5.14,-3.98,-22.55,6,[2.33,5.51])
  gable(st,f,0,-3.91,10.37,12.53,7.85,2.24,st.wall,0xc1ae95,0x72675d)
  hip(st,f,-1,5.26,-16.1,-22.75,7.32,.94,2.15,2.15,0x6d6763)
  rear(st,f,.92,-25.26,4.72,2,[2.49,5.65])
  rear(st,f,-3.08,-16.36,4.11,2,[2.50,5.66])
  block(st.wall,f,-4.73,3.28,.01,-4.03,9.98,rubble)
  block(st.wall,f,3.28,4.81,-1.64,-4.03,9.97,rubble)
  st.wall.box(f,4.07,6.99,-.81,1.53,5.96,1.66,rubble)
  st.shell.box(f,.06,10.02,-2.02,9.57,.09,4.20,0x736d65)
  // Eight vertical lights, carried down through all three floors.
  for (const [y,height] of [[2.31,1.84],[5.55,1.29],[8.21,1.32]]) {
    st.stone.box(f,.44,y,.036,4.51,height+.13,.12,tan)
    glazing(st,f,.44,y,.124,4.37,height,8,0xa18b70,0xc9c3b7)
    st.stone.box(f,.44,y-height*.5-.05,.108,4.58,.11,.26,0xd6c6a8)
  }
  for(const [x,y,z,w,d,n] of [[.44,8.96,.16,4.55,.18,4],[.44,6.27,.39,5.22,.42,4],
                              [2.37,3.33,.57,8.98,2.4,6]]) {
    st.shell.box(f,x,y+.125*n,z-d/2,w,.25*n,d,brown)
    for(let k=1;k<n;k++)st.stone.panel(f,x,y+.25*k,z+.013,w,.027,0x3e322f)
    st.stone.box(f,x,y+.25*n,z-d/2,w+.07,.071,d+.12,0x6f6057)
  }
  letters(st,f,h.letters,6.78,.418,.774,0xfff7ea,.44)
  st.wall.box(f,6.29,1.73,-.71,.71,3.42,2.37,rubble)
  st.wall.box(f,5.66,1.71,-1.97,1.65,3.42,.54,rubble)
  door(st,f,4.51,1.05,-1.56,1.03,2.16,0x211d21,0x493b32)
  undercut(st,f,.44,6.26,.172,4.41,.47)
  undercut(st,f,.44,3.33,.172,4.41,.68)
  undercut(st,f,4.57,3.28,-1.30,2.49,2.61)
  st.shadow(f,4.69,-.45,4,3.94,1.082)
  numberPlate(st,f,'43',4.43,3.45,.585,.128,false,0xd4c8ab)
  lamp(st,f,5.64,2.52,-1.59)
  st.stone.box(f,2.4,4.29,.617,1.72,.42,.06,0xf0dba8)
  st.inscription(f,h,2.4,4.29,.655,1.6,.27)
  block(st.rock,f,-3.7,6.61,2.76,-1.57,1.03,0x998370)
  st.shell.box(f,1.45,1.01,.6,10.46,.12,4.49,stone)
  for(const x of [-3.55,-.46,2.62]) {
    st.wall.box(f,x,1.71,2.59,.50,1.34,.48,rubble)
    st.stone.box(f,x,2.37,2.59,.62,.10,.6,stone)
    if(x<1)rail(st,f,x+1.54,1.07,2.59,2.71,1.06)
  }
  path(st,f,4.36,2.83,2.36,1.06,11.96)
  hedge(st,f,-.62,3.39,6.25,.56,6)
  bed(st,f,-.69,4.24,5.69,21,0xc83035)
  for(const x of [-4.1,6.43])bush(st,f,x,4.27,.88,1.36)
}

// 116 E 15th. The older gable-front brick house survives alongside a deeply
// recessed two-story gallery, with a green shingle face on the projecting bay.
export function kappaDelta(st:Street,f:Bay,h:Chapter) {
  const green=0x466354, roof=0x716d66
  block(st.wall,f,-14.44,-2.92,-9.14,-29.95,8.22,h.wall)
  block(st.wall,f,-2.92,2.79,-9.14,-27.88,7.50,h.wall)
  block(st.wall,f,-12.0,4.51,-5.88,-12.31,7.97,h.wall)
  block(st.wall,f,-12,-2.86,-2.42,-6.09,8.10,h.wall)
  block(st.wall,f,-10.02,-2.86,0,-3.51,8.14,h.wall)
  block(st.wall,f,-2.86,4.54,-5.77,-6.64,7.81,0xc8b9aa)
  rear(st,f,-8.69,-29.95,11.52,4,[2.55,5.91])
  rear(st,f,-.07,-27.88,5.55,2,[2.55,5.91])
  returns(st,f,4.51,-6.64,-12.31,2,[2.36,5.91])
  returns(st,f,-14.44,-9.4,-29.98,6,[2.36,5.91])
  returns(st,f,2.79,-12.3,-27.9,5,[2.36,5.91])
  hip(st,f,-14.64,-2.69,-12.4,-30.15,8.22,2.28,5.98,5.98,roof)
  st.shell.box(f,-8.68,9.45,-26.65,11.63,2.45,5.82,green)
  st.slate.box(f,-8.68,10.76,-26.65,12.15,.20,6.26,roof)
  gable(st,side(f,-1),-8.21,12.1,11.61,16.68,8.08,3.86,st.wall,h.wall,roof)
  chimney(st,f,-9.4,-10,8.22,12.5,.86,0x94664f)
  gable(st,f,-6.44,.01,7.2,7.08,8.13,3.89,st.slate,green,roof,ivory,.31)
  dormer(st,f,-.8,-2.64,8.48,2.09,1.12,3.35,'shed',roof,2)
  glazing(st,f,-6.44,9.46,.057,1.92,1.68,2)
  for(const [y,z,w] of [[1.08,.071,7.24],[4.15,.082,7.20],[7.22,.071,7.22],[7.92,.071,7.19]])
    st.stone.box(f,-6.44,y,z,w,.115,.20,ivory)
  st.wall.box(f,-6.44,2.22,.50,4.55,4.43,1.1,0xe1cdb7)
  glazing(st,f,-6.44,2.62,1.07,2.23,2.21,3)
  for(let i=-4;i<=4;i++){
    const y=3.95-.014*i*i
    st.stone.box(f,-6.44+i*.29,y,1.11,.296,.25,.213,ivory)
  }
  st.stone.box(f,-6.44,4.43,.61,4.97,.23,1.54,stone)
  glazing(st,f,-6.44,5.76,.10,2.07,2.49,2)
  rail(st,f,-6.44,4.56,1.29,4.76,.89,0x776b58)
  for(const s of sides)rail(st,side(f,s),-.71*s,4.56,-6.44*s+2.38,1.23,.89,0x776b58)
  letters(st,f,'Κ',6.21,.14,.57,0x343835,-4.68)
  letters(st,f,'Δ',5.69,.14,.57,0x343835,-4.04)
  windowBay(st,f,-10.99,5.52,-2.39,1.03,2.19,2)
  // Tall, slender colonnade and the recessed entry at the back of the gallery.
  const left=-2.87, right=3.65
  block(st.rock,f,left,right,.24,-5.8,1.05,0xe0cbb5)
  st.shell.box(f,.392,1.08,-2.69,6.59,.14,5.95,stone)
  st.shell.box(f,3.59,7.63,-2.75,13.12,.59,6.29,0xded0bd)
  cornice(st,f,3.59,7.98,.43,13.21)
  st.shell.box(f,3.59,7.15,-2.72,13.1,.34,6.1,ivory)
  st.inscription(f,h,-.54,7.13,.35,1.92,.25)
  column(st,f,.74,-.12,1.12,7.05,.187)
  for(const x of [3.66,9.40]) {
    column(st,f,x,-.12,.05,7.05,.187)
    column(st,f,x,-5.51,.05,7.05,.187)
    st.shadow(f,x,-.15,1.87,1.73)
  }
  undercut(st,f,.83,7,-5.69,7.16,6.28)
  undercut(st,f,-6.42,7.99,.035,7.22,1.24)
  undercut(st,f,-6.42,4.30,1.106,4.49,1.14)
  st.shadow(f,3.65,-2.77,15.4,10.16)
  st.shadow(f,.18,-2.39,9.9,8.01,1.159)
  numberPlate(st,f,'116',-.95,3.95,-5.54,.17,false,0x624433)
  for(const x of [-.98,2.42]) {
    windowBay(st,f,x,5.97,-5.73,.94,1.96,Math.floor(x*4))
    if(x>0)windowBay(st,f,x,2.55,-5.73,.99,1.96,Math.floor(x*6))
  }
  door(st,f,-1,1.13,-5.72,1.72,2.53,0x693632)
  lamp(st,f,-1,4.07,-5.73)
  path(st,f,-.84,.29,3.45,1.15,16.15)
  for(const x of [2.49,9.41])bush(st,f,x,-.38,.58,1.84)
  hedge(st,f,-7.12,2.13,8.47,1.02,8)
  hedge(st,f,-7.23,3.32,8.85,.57,7)
  hedge(st,f,2.22,1.50,2.53,.69,3)
  hedge(st,f,10.46,1.50,2.07,.69,2)
  bed(st,f,-7.23,4.38,8.62,25,0xddbf63)
  bed(st,f,-7.23,2.96,8.62,25,0xc56e9a)
  bush(st,f,-10.93,.21,.74,3.91)
  bush(st,f,9.84,2.27,.85,2.91)
}

// 84 E 15th. Seven bays in red brick, full-height French windows on the
// third floor and a railed, four-column portico under the center pediment.
export function zetaTau(st:Street,f:Bay,h:Chapter) {
  const slate=0x65615e
  block(st.wall,f,-9.21,9.21,0,-15.4,10.02,h.wall)
  block(st.wall,f,-3.54,9.07,-15.4,-26.49,9.96,h.wall)
  returns(st,f,-9.21,0,-15.4,5,[1.72,5.15,8.82])
  returns(st,f,-3.54,-15.4,-26.49,3,[1.72,5.15,8.82])
  returns(st,f,9.07,-15.4,-26.49,4,[1.72,5.15,8.82])
  rear(st,f,2.76,-26.49,12.62,4,[1.69,5.2,8.54])
  rear(st,f,-6.38,-15.4,5.64,2,[1.69,5.2,8.54])
  const frame=side(f,1)
  for (const x of [1.74,4.71,8.06,11.31,14.08])for(const y of [1.72,5.15,8.82]){
    if(y<2&&x===4.71)continue
    if(y<2&&x===1.74)glazing(st,frame,2.69,1.67,9.24,4.24,2.06,4)
    else windowBay(st,frame,x,y,9.23,1.12,y>8?1.42:1.85,x*y)
  }
  gable(st,frame,7.70,9.24,15.50,18.49,10.02,2.38,st.shell,ivory,slate)
  gable(st,f,2.76,-14.97,12.84,11.69,9.96,2.31,st.wall,h.wall,slate)
  cornice(st,f,0,10.08,.045,18.57)
  for(const sign of sides)cornice(st,side(f,sign),7.7*sign,10.06,9.21,15.43)
  gable(st,f,0,.35,7.18,7.37,10.12,1.62,st.shell,ivory,slate,ivory,.18)
  for(const s of sides) {
    for(const x of [5.04,7.69])for(const y of [1.71,5.27,8.77]){
      const ht=y<8?1.88:1.44
      windowBay(st,f,x*s,y,0,1.08,ht,x*y*s)
      if(y<8)st.stone.box(f,x*s,y+1.11,.111,1.47,.16,.24,ivory)
    }
    st.stone.box(f,4.02*s,5,.106,.105,10,.15,ivory)
    windowBay(st,f,2.64*s,1.72,0,.97,1.86,5+s)
    windowBay(st,f,2.64*s,5.31,0,1.01,1.82,3+s)
  }
  st.shell.box(f,0,8.63,.058,7.28,2.24,.18,ivory)
  for(const x of [-2.47,0,2.47])glazing(st,f,x,8.52,.168,1.37,1.92,2)
  st.stone.box(f,0,2.02,.24,2.91,3.61,.58,ivory)
  door(st,f,0,.26,.58,1.10,2.23,ivory)
  for(const s of sides) {
    glazing(st,f,.96*s,1.43,.558,.37,2.07,1,ivory,0x69697a)
    lamp(st,f,.91*s,2.51,.62)
    st.stone.box(f,1.43*s,2.12,.51,.20,3.23,.26,ivory)
  }
  glazing(st,f,0,3.19,.551,1.98,.53,4,ivory,0x656675)
  cornice(st,f,0,3.89,.66,3.31)
  block(st.shell,f,-3.86,3.86,2.39,0,.24,stone)
  for(const x of [-3.39,-1.69,1.69,3.39])column(st,f,x,1.91,.24,6.14,.347)
  st.shell.box(f,0,6.62,1.32,7.92,1.08,2.64,ivory)
  for (const [y,w,d] of [[6.16,7.98,2.76],[6.68,8.08,2.87],[7.03,8.22,2.99]]) {
    st.stone.box(f,0,y,1.31,w,.11,d,0xe9dcc5)
    st.stone.box(f,0,y+.113,1.31,w+.04,.14,d+.03,ivory)
  }
  undercut(st,f,0,9.76,.017,18.31,1.08)
  undercut(st,f,0,6.08,.067,7.67,4.34)
  st.shadow(f,0,.66,12.61,5.54,.254)
  st.stone.box(f,0,5.79,1.17,.048,.70,.048,iron)
  lamp(st,f,0,5.27,.92)
  rail(st,f,0,7.16,2.58,7.29,1.01)
  for(const s of sides)rail(st,side(f,s),-1.34*s,7.16,3.64,2.49,1.01)
  letters(st,f,h.letters,6.466,2.66,.345,0x1c2836)
  numberPlate(st,f,'84',0,2.69,.674,.163,false,0x56483c)
  path(st,f,0,2.38,3.38,.24,17.35)
  for(const s of sides) {
    hedge(st,f,5.64*s,2.75,6.68,.65,7)
    bush(st,f,4.54*s,1.29,.71,1.51)
  }
}
