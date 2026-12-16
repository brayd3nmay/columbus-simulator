import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, front, walkway } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { both, casement, hip, iron, ivory, row, sconce, shade, slate, stair, turn } from './architecture'

// 260 E 15th. The four-post porch, chimney and sand court in the city's
// 2025 orthophoto replace the stair tower shown by the 2022 assessor.
// https://www.osusig.com/?cat=38
export function sigmaChi(st:Street,h:Chapter) {
  const f=front(h), brick=0xad7351, trim=0x282a2c, stone=0xaea396
  const eave=11.016
  st.wall.box(f,0,eave/2,-3.624,16.399,eave,7.248,brick)
  st.wall.box(f,-1.661,eave/2,-14.925,13.108,eave,15.423,brick)
  st.wall.box(f,-3.642,5.041,-24.236,5.18,10.082,3.31,brick)
  hip(st,f,-1.661,-11.399,13.108,22.74,eave,4.046,0x55504d,ivory)
  hip(st,f,0,-3.624,16.399,7.248,eave,2.416,0x575149,ivory)
  hip(st,f,-3.642,-24.18,5.24,3.441,10.08,1.661,0x514943)
  st.rock.box(f,0,.617,-3.616,16.472,1.234,7.321,stone)
  st.shell.box(f,0,10.787,-3.621,16.552,.223,7.404,ivory)
  st.shell.box(f,0,10.509,-3.621,16.448,.102,7.316,ivory)
  shade(st,f,0,10.751,.019,16.363,1.379)
  shade(st,f,-.68,4.713,.029,13.166,4.73)
  for(const s of both) {
    const side=turn(f,s*8.20,0,s)
    for(const y of [2.878,6.192,9.21]) {
      casement(st,side,s*2.106,y,0,1.528,1.539,trim,2,true)
      casement(st,side,s*5.323,y,0,1.528,1.539,trim,2,true)
      const rear=turn(f,s<0?-8.214:4.897,0,s)
      row(st,rear,[9.21,12.303,15.324,18.389,21.11].map(x=>x*s),y,0,1.544,1.551,trim)
      if(s>0)row(st,turn(f,0,-22.647,2),[-3.313,-.888,6.917],y,0,1.216,1.52,trim)
    }
  }
  for(const x of [-6.233,-2.423,2.342,6.181]){
    for(const y of [2.904,6.216,9.183]) {
      casement(st,f,x,y,0,1.794,1.658,trim,2,true)
      st.stone.box(f,x,y-.937,.098,2.096,.124,.273,ivory)
      for(const dx of [-.449,.449])st.stone.panel(f,x+dx,y,.12,.033,1.56,trim)
    }
  }
  door(st,f,-.127,1.127,0,1.51,2.382,0x553420,ivory)
  for(const s of both)sconce(st,f,s*1.076,2.842,.03)
  // White address numerals in the masonry between the inner casements.
  const numbers=[
    [0,8,1,10,5,10,6,9,6,6,0,0,6,0],
    [6,10,4,10,1,8,0,5,0,1,1,0,5,0,6,1,6,4,5,5,0,5],
    [0,1,0,9,1,10,5,10,6,9,6,1,5,0,1,0,0,1]
  ]
  for(const [i,path] of numbers.entries()) {
    const x=-.469+i*.329
    for(let j=0;j<path.length-2;j+=2)beam(st,f,x+path[j]*.037,6.09+path[j+1]*.037,
      x+path[j+2]*.037,6.09+path[j+3]*.037,.14,.045,.079,ivory)
  }
  for(const sign of both) {
    const sf=turn(f,.154*sign,.06,-1)
    beam(st,sf,0,7.09,1.799,8.439,0,.036,.036,0x5c5043)
    const a=f(.154*sign,8.367,1.712), b=f(.154*sign,7.794,.929)
    const c=f(1.052*sign,7.109,1.106), d=f(1.115*sign,7.713,1.928)
    st.stone.quad(a,b,c,d,sign>0?0x1d395d:0x8f2a24)
    st.stone.quad(a,d,f(1.396*sign,7.477,1.837),f(.647*sign,7.987,1.699),0xe3d8c1)
  }
  sigmaPorch(st,f,h.letters)
  sandCourt(st,f)
}

function sigmaPorch(st:Street,f:Bay,mark:string) {
  const cx=-.70, rock=0x9d9280, trim=0xded3bf, timber=0x69402a
  const sf=turn(f,cx,0,0)
  // Battered ashlar knee walls and light coping enclose an open timber loggia.
  st.rock.box(sf,0,.601,2.469,12.124,1.208,4.976,rock)
  st.shell.box(sf,0,1.231,2.446,12.137,.102,4.902,ivory)
  st.rock.box(sf,0,1.585,4.724,12.123,.826,.531,rock)
  st.shell.box(sf,0,2.016,4.721,12.233,.146,.619,trim)
  for(const sign of both) {
    const edge=5.812*sign
    const length=sign>0?4.71:1.619
    st.rock.box(sf,edge,1.61,4.702-length/2,.514,.811,length,rock)
    st.shell.box(sf,edge,2.016,4.702-length/2,.619,.146,length,trim)
    st.stone.box(sf,edge,2.102,4.178,.104,4.213,.096,0x43332f)
    const label=3.946*sign
    st.shell.box(sf,label,1.391,4.996,2.115,1.088,.089,trim)
    st.stone.box(sf,label,1.391,5.054,1.989,.958,.053,0xc4b9a7)
    letters(st,sf,mark,1.407,5.061,.576,0x262421,label)
    for(const u of [2.136,5.775]) {
      const px=u*sign
      st.stone.box(sf,px,3.026,4.564,.229,2.389,.266,timber)
      st.stone.box(sf,px,2.136,4.564,.256,.183,.295,iron)
      beam(st,sf,px,3.502,px-.748*sign,4.132,4.558,.146,.165,timber)
      st.stone.box(sf,px,4.168,2.329,.173,.232,4.767,timber)
    }
  }
  st.shell.box(sf,0,4.11,4.608,12.261,.252,.304,timber)
  for(let i=0;i<15;i++)st.stone.box(sf,(i-7)*.876,4.173,2.362,.067,.123,4.81,timber)
  st.shell.quad(sf(-6.376,4.846,-.11),sf(6.376,4.846,-.11),sf(6.376,4.241,5.071),sf(-6.376,4.241,5.071),0x453932)
  st.shell.box(sf,0,4.24,5.041,12.809,.145,.209,iron)
  for(let i=0;i<26;i++) {
    const u=(i-12.5)*.492
    const edge=turn(sf,u,0,-1)
    beam(st,edge,0,4.87,5.07,4.262,0,.038,.046,0x665247)
  }
  st.shadow(sf,0,4.676,18.001,6.937)
  const flank=turn(sf,-6.041,1.588,-1)
  stair(st,flank,0,0,2.996,1.25,2.535,true)
  walkway(st,flank,0,2.479,10.887,2.89)
  // Stone fireplace facing the front court, raised cross medallion, flue.
  st.rock.box(sf,0,2.148,4.298,2.376,4.301,1.433,0xab9c87)
  st.shell.box(sf,0,3.966,4.352,2.561,.203,1.549,trim)
  st.stone.box(sf,0,2.836,5.097,1.28,1.333,.184,0x756345)
  st.stone.box(sf,0,2.836,5.198,1.133,1.192,.075,0x333032)
  for(const [w,height] of [[.826,.241],[.236,.878]])st.gold.box(sf,0,2.849,5.277,w,height,.079,0xd2aa54)
  st.rock.box(sf,0,12.744,-1.689,1.371,3.151,1.209,0xa89883)
  st.shell.box(sf,0,14.32,-1.689,1.534,.151,1.386,trim)
  st.shell.box(sf,0,14.58,-1.689,.876,.396,.712,iron)
  st.shell.box(sf,0,14.802,-1.689,1.096,.066,.896,slate)
}

function sandCourt(st:Street,f:Bay) {
  const x=1.257,z=10.042
  st.stone.box(f,x,.027,z,14.531,.091,8.791,0xc8af89)
  for(const s of both) {
    const side=x+7.246*s
    st.rock.box(f,side,.288,z,.253,.572,8.891,0x988572)
    st.shell.box(f,side,.583,z,.298,.095,8.945,ivory)
    st.stone.box(f,x+6.864*s,1.291,z,.087,2.571,.092,iron)
    st.shadow(f,side,z,.717,10.22,.079)
    st.shadow(f,x+6.864*s,z,.99,1.211,.086)
  }
  for(let i=0;i<63;i++) {
    const u=x+6.194*Math.sin(i*41.58)
    const v=z+3.947*Math.sin(i*2.091)
    st.stone.panel((a,b,c)=>f(a,.076+(c??0),b),u,v,0,.071+.174*Math.cos(i)*Math.cos(i),.033,i%2?0xb9a384:0xd0b691)
  }
  for(const x of [-10.43,-9.137])bush(st,f,x,11.636,.749,.904,0x466436)
}
