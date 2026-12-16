import type { Chapter } from '../chapters'
import { beam, bush, door, front, walkway, windowBay } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { bed, both, casement, gable, hip, ivory, row, shade, slate, stack, stair, turn, white } from './architecture'

// 47 E 12th, Franklin County 010-034714. The short entry gable is on
// the left. A much taller, deeper gable sits above the canted oriel.
// https://www.osutriangle.org/
export function triangle(st:Street,h:Chapter) {
  const f=front(h), brick=0x784539, cream=0xe7dfd0
  st.wall.box(f,0,3.805,-7.02,11.84,7.61,14.04,brick)
  st.wall.box(f,-3.99,3.12,-14.58,2.75,6.24,1.18,brick)
  st.rock.box(f,0,.322,-7.02,11.906,.644,14.10,0x95816d)
  hip(st,f,0,-7.02,11.84,14.04,7.61,3.93,0x504847,ivory)
  gable(st,f,-3.99,-13.6,2.75,3.16,6.24,1.08,brick)
  stack(st,f,-5.21,-10.32,7.35,.615,2.35,brick)
  // Upper right projection, the three windows and the eave brackets.
  const cx=1.66, attic=-1.68
  st.wall.box(f,cx,4.125,.084,8.41,6.975,.185,brick)
  gable(st,f,cx,attic,8.42,4.10,7.607,3.77,0x6f4034,0x504846,.32,white)
  st.shell.box(f,cx,7.57,.32,8.456,.143,.39,white)
  st.shell.box(f,cx,8.645,.332,2.95,2.028,.12,cream)
  st.shell.quad(f(cx-1.527,9.65,.391),f(cx+1.527,9.65,.391),
    f(cx,11.244,.391),f(cx-1.527,9.65,.391),white)
  row(st,f,[cx-.902,cx,cx+.902],8.815,.401,.769,1.271)
  for(const s of both){
    beam(st,f,cx,11.377,cx+4.493*s,7.339,.715,.214,.194,white)
    beam(st,f,cx+s*3.899,7.655,cx+s*3.799,7.076,.386,.168,.399,ivory)
    const sf=turn(f,s*5.92,0,s)
    for(const y of [2.57,5.847])row(st,sf,[2.34,5.16,8.42,12.6].map(x=>x*s),y,0,1.09,1.731)
    row(st,turn(f,0,-14.04,2),[-4.68,-2.41,.25,1.64],s<0?2.63:5.817,0,1.089,1.74)
    st.stone.box(f,5.715*s,3.755,.236,.073,7.516,.078,cream)
  }
  for(const x of [-4.19,-1.19,1.66,4.523]) {
    windowBay(st,f,x,5.931,x< -2?0:.176,1.019,1.81,3*x,ivory)
  }
  st.rock.box(f,cx,7.113,.243,1.193,.34,.19,ivory)
  // Triangle's mark has a small T within the open triangular frame.
  letters(st,f,'△',5.644,.254,1.023,white,3.084)
  st.stone.box(f,3.084,5.497,.348,.72,.082,.058,white)
  st.stone.box(f,3.084,5.314,.348,.085,.382,.056,white)
  // Shallow bay with four central panes and angled, glazed returns.
  st.shell.box(f,cx,2.667,.795,3.332,3.254,1.24,cream)
  for(const s of both) {
    const sf=turn(f,cx+s*1.658,1.414,s*.30)
    st.shell.panel(sf,s*.867,2.672,0,1.735,3.26,cream)
    st.stone.box(sf,s*.66,3.704,.025,1.37,.101,.151,white)
    st.stone.box(sf,s*.66,1.531,.025,1.37,.101,.151,white)
    row(st,sf,[s*.61],2.572,0,.655,1.804,white)
    const ax=cx+s*1.66
    st.shell.quad(f(ax,4.31,1.413),f(ax,4.31,.184),f(ax+s*1.08,4.31,.184),f(ax,4.31,1.413),slate)
    st.stone.box(sf,s*.688,4.259,.036,1.41,.109,.301,ivory)
  }
  row(st,f,[cx-1.242,cx-.413,cx+.413,cx+1.242],2.572,1.42,.625,1.804,white)
  for(const y of [4.25,3.703,1.53])st.stone.box(f,cx,y,1.444,3.511,.107,.14,white)
  st.shell.box(f,cx,4.31,.798,3.47,.088,1.442,0x665957)
  // Glazed vestibule, masonry piers, paving and the long low timber seat.
  const x=-3.427
  shade(st,f,x,3.956,.021,4.079,2.92)
  shade(st,f,cx,7.50,.213,8.405,1.51)
  st.shell.box(f,x,.396,1.163,4.09,.792,2.363,0x9e8a75)
  for(const s of both){
    st.wall.box(f,x+s*1.765,2.269,2.033,.773,3.284,.667,brick)
    st.stone.box(f,x+s*1.765,3.996,2.033,.866,.14,.78,ivory)
    st.stone.panel(f,x+s*.93,2.073,.199,.343,2.517,0x4c5154)
    st.stone.box(f,x+s*1.162,2.022,.198,.107,2.633,.166,white)
  }
  door(st,f,x,.78,.157,1.51,2.612,0x4c403c)
  st.shell.box(f,x,4.034,1.29,4.32,.196,2.58,white)
  gable(st,f,x,1.29,4.24,2.59,4.115,1.066,cream,slate,.154)
  stair(st,f,x,2.335,2.78,.794,1.39)
  walkway(st,f,x,3.716,12.60,1.621)
  bed(st,f,1.61,1.951,5.98,1.136)
  bush(st,f,5.72,1.201,.94,1.49)
  st.shadow(f,1.83,3.665,7.432,2.27)
  for(const u of [-.978,2.253,4.612]){
    for(const z of [3.15,4.20])st.stone.box(f,u,.472,z,.114,.946,.111,0x805335)
  }
  for(const y of [.227,.898])st.stone.box(f,1.832,y,3.664,5.984,.128,1.248,0xbc9169)
}

// 156 E 12th. The half-storey, limestone courses and patterned red brick
// are visible in the county's 010-050088 elevation photograph. The modern
// affiliation is from https://pskosu.org/. The little door plaque is inferred.
export function phiSigma(st:Street,h:Chapter) {
  const f=front(h), brick=0x8d493b, cream=0xcbb394, tan=0xb39778
  st.wall.box(f,0,2.464,-4.588,10.898,4.928,9.176,brick)
  st.shell.box(f,0,6.043,-4.588,10.893,2.672,9.174,cream)
  st.wall.box(f,2.95,3.21,-10.029,3.80,6.42,1.725,brick)
  hip(st,f,2.95,-9.834,3.80,2.115,6.417,.875,0x66554b,tan)
  st.rock.box(f,0,.559,-4.588,10.941,1.118,9.22,0x9e8672)
  st.shell.box(f,0,1.215,-4.588,11.00,.246,9.28,cream)
  st.shell.box(f,0,1.38,-4.588,11.01,.065,9.29,tan)
  hip(st,f,0,-4.588,10.898,9.176,7.384,3.18,0x695950,0xd2c2a8)
  row(st,turn(f,2.95,-10.893,2),[0],3.191,0,.906,1.509,tan)
  // The front dormer straddles a raised strip of brick and the date tablet.
  st.shell.box(f,0,8.21,-2.32,2.615,1.923,2.788,cream)
  gable(st,f,0,-2.326,2.609,2.795,9.167,1.308,cream,0x675248,.221,0x8d725a)
  row(st,f,[-.563,.563],8.495,-.925,.948,1.152,tan)
  for(const u of [-1.241,0,1.241]) {
    const y=u===0?9.724:9.238
    st.stone.box(f,u,y,-.886,.077,u===0?1.274:.15,.091,0x86614b)
  }
  st.wall.box(f,0,5.985,.028,1.695,2.329,.083,brick)
  st.shell.panel(f,0,6.052,.076,.704,1.863,cream)
  st.rock.box(f,0,6.519,.091,1.76,.411,.159,0xd8c2a9)
  for(const s of both){
    const cx=s*3.028, side=turn(f,s*5.449,0,s)
    for(const u of [1.308,5.09])st.wall.box(f,s*u,5.989,.021,.576,2.307,.056,brick)
    for(const u of [-.91,.91])st.wall.box(f,cx+u,5.988,.026,.477,2.322,.061,brick)
    st.wall.box(f,cx,7.066,.038,2.564,.328,.094,brick)
    st.wall.box(f,s*1.54,6.19,.017,.426,.38,.119,brick)
    for(const y of [3.033,5.96]) {
      casement(st,f,cx,y,.051,1.051,1.794,cream,1,true)
      st.stone.box(f,cx,y+1.018,.109,1.546,.228,.205,cream)
    }
    for(let i=0;i<8;i++){
      const u=i*1.312-4.6
      if(s>0)st.stone.box(f,u,7.23,.123,.127,.178,.402,0x89684e)
      st.stone.box(side,(u*.91+4.588)*s,7.23,.089,.13,.155,.398,0x89684e)
    }
    for(const y of [3.12,5.94]){
      row(st,side,[1.837*s,4.652*s,7.433*s],y,0,1.037,1.729,tan)
      row(st,turn(f,0,-9.185,2),[-.06,2.63,4.37],y,0,1.024,1.722,tan)
    }
    row(st,f,[3.158*s],.557,.035,.929,.59,tan)
    // Battered stone cheek walls, square supports, solid masonry rails.
    const px=s*1.939
    st.rock.box(f,px,.503,1.222,.876,1.01,2.452,0x998672)
    st.wall.box(f,px,1.444,1.222,.728,.875,2.36,brick)
    for(const y of [1.055,1.888])st.stone.box(f,px,y,1.214,.841,.145,2.488,cream)
    st.stone.box(f,px,3.039,2.154,.137,2.308,.139,cream)
    st.stone.box(f,px,4.091,2.154,.224,.117,.214,ivory)
  }
  shade(st,f,0,7.319,.079,10.847,1.39)
  shade(st,f,0,4.152,.018,4.868,2.977)
  st.shell.box(f,0,.548,1.218,3.573,1.096,2.431,tan)
  st.shell.box(f,0,4.237,1.255,4.911,.186,2.523,0x786557)
  st.shell.box(f,0,4.339,1.255,5.076,.097,2.575,cream)
  hip(st,f,0,1.21,4.78,2.37,4.451,.27,0x635345,0x958573)
  door(st,f,0,1.10,0,1.176,2.591,0x352b2a,0x664934)
  st.stone.box(f,-1.236,2.59,.041,.797,.347,.103,0x784133)
  letters(st,f,h.letters,2.59,.093,.187,ivory,-1.236)
  st.shadow(f,0,1.516,7.02,4.19)
  stair(st,f,0,2.42,2.387,1.085,1.865,true,tan)
  walkway(st,f,0,4.266,13.11,1.645)
  bush(st,f,4.62,.82,.743,.878)
  bush(st,f,-4.29,.733,.673,.926)
}
