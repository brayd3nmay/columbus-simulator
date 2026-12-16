import { Masonry, type Paint } from '../oval/masonry'
import { loft, oval, rod, type Point } from './forms'

const bronze: Paint = {color:0x464843, finish:'bronze'}
const patina = 0x323a39, edge = 0x676355
const granite = 0xc3bcb3, base = 0x9f9a96

// The short granite stair wraps around the inscription wall on both sides.
function pedestal(m: Masonry) {
  m.contact(0,0,7.3,5.5)
  m.drum(0x948d85,0,.043,0,2.55,.014,2.55,32)
  for (let i=0;i<20;i++) {
    m.frame(0,0,i*Math.PI/10,()=>{
      m.box(0x786d65,0,.057,2.15,.009,.003,.79)
    })
  }
  m.box(granite,0,.057,0,4.06,.72,.43)
  m.box(0xd5cfc6,0,.774,0,4.07,.026,.44)
  // Clipped corners on the broad treads and a chamfer below the bronze plate.
  const steps = [
    [2.03,1.49,.057],[2.03,1.49,.239],[1.995,1.465,.264],
    [1.56,1.22,.264],[1.56,1.22,.482],[1.53,1.19,.506],
    [1.16,.89,.506],[1.16,.89,.56],[1.04,.81,.58],
    [.92,.717,.74],[.80,.67,.79],[.8,.67,.823],[.688,.586,.823],
  ]
  function contour(i: number,x: number,z: number,y: number): Point {
    const theta=(i+.5)*Math.PI/4
    return [x*Math.cos(theta)/.924,y,z*Math.sin(theta)/.924]
  }
  for (let j=1;j<steps.length;j++) {
    const [w,d,y]=steps[j-1], [a,b,h]=steps[j]
    for (let i=0;i<8;i++) {
      m.face(y===h ? 0xd9d1c7 : j%3===0 ? base : granite,
        contour(i+1,w,d,y),contour(i,w,d,y),contour(i,a,b,h),contour(i+1,a,b,h),.81)
    }
  }
  m.frame(0,0,Math.PI/8,()=>m.drum(patina,0,.821,0,.746,.131,.739,8))
  m.drum(0x3c3f39,0,.95,0,.574,.032,.537,16)
}

function casting(m: Masonry) {
  // The flowing doctoral gown falls in narrow pleats, interrupted by soft
  // broad velvet panels, asymmetric sleeves and an academic hood at the back.
  loft(m,bronze,[
    [0,.971,0,.48,.38,.034],[0,1.01,0,.556,.424,.047],
    [0,1.13,0,.553,.421,.05],[.009,1.89,0,.503,.36,.065],
    [.009,2.62,-.01,.47,.33,.051],[.014,3.16,-.007,.479,.343,.033],
    [0,3.53,0,.531,.31,.019],[0,3.71,.025,.452,.258,.026],
    [0,3.83,.056,.235,.199,.021],[0,3.85,.054,.157,.13],
  ],64,19)
  for (const s of [-1,1]) {
    const line: Point[]=[[s*.22,1.026,.399],[s*.212,1.92,.349],[s*.194,2.62,.318],[s*.19,3.2,.334],[s*.32,3.65,.237]]
    for(let i=1;i<line.length;i++)rod(m,edge,line[i-1],line[i],.014,.013)
    rod(m,patina,[0,3.49,.363],[s*.409,3.712,.22],.052,.041)
    rod(m,edge,[0,3.526,.39],[s*.39,3.731,.237],.014,.009)
    rod(m,bronze,[s*.39,3.718,-.14],[s*.101,2.84,-.366],.068,.079,9)
    oval(m,patina,s*.181,1.005,.309,.137,.075,.172)
  }
  oval(m,bronze,0,2.846,-.36,.18,.109,.063)
  loft(m,bronze,[
    [-.58,2.242,.053,.089,.139],[-.59,2.29,.057,.154,.181,.063],
    [-.591,2.729,.066,.169,.238,.065],[-.552,3.119,.039,.178,.215,.033],
    [-.47,3.555,.015,.124,.198,.026],[-.426,3.68,.016,.081,.091],
    [-.356,3.746,.015,.029,.034],
  ],24,8)
  loft(m,bronze,[
    [.568,2.335,-.01,.067,.04],[.56,2.391,.006,.094,.171,.063],
    [.585,2.704,.184,.157,.292,.069],[.58,2.996,.107,.19,.265,.056],
    [.551,3.124,.047,.179,.232,.036],[.461,3.54,.003,.145,.199,.03],
    [.415,3.678,.007,.092,.102],[.34,3.736,.013,.02,.02],
  ],24,8)
  // Bent left arm crossing the waist. Only the edges of the cuffs catch light.
  rod(m,bronze,[.588,3.001,.149],[.387,2.739,.477],.212,.143,13)
  rod(m,patina,[.408,2.77,.431],[.363,2.705,.493],.157,.15,12)
  oval(m,bronze,.317,2.682,.489,.104,.135,.109)
  oval(m,bronze,-.556,2.246,.234,.083,.127,.085)
  for (let i=0;i<4;i++) {
    rod(m,edge,[.334,2.596+.045*i,.559],[.235,2.575+.048*i,.54],.023,.016)
    rod(m,bronze,[-.6+i*.033,2.291,.294],[-.581+i*.033,2.15,.277],.022,.015)
  }
  rod(m,edge,[.325,2.77,.538],[.239,2.82,.485],.035,.023)
  // Low-relief modeling of the bronze head and collar.
  loft(m,patina,[[0,3.705,.05,.203,.196],[0,3.854,.063,.157,.154],[0,3.91,.056,.137,.132]])
  loft(m,bronze,[
    [0,3.773,.063,.117,.138],[0,3.893,.126,.146,.172],[0,3.951,.134,.175,.194],
    [0,4.036,.111,.187,.2],[0,4.119,.097,.209,.226],[0,4.23,.089,.209,.227],
    [0,4.309,.077,.181,.189],[0,4.377,.075,.107,.113],[0,4.404,.078,0,0],
  ],20)
  oval(m,bronze,0,3.919,.281,.085,.064,.047)
  for(const s of [-1,1]) {
    oval(m,bronze,s*.207,4.057,.063,.039,.077,.04)
    oval(m,patina,s*.081,4.089,.3,.054,.023,.017)
    rod(m,bronze,[s*.023,4.123,.322],[s*.15,4.126,.251],.029,.023)
    oval(m,bronze,s*.1,4.033,.258,.06,.042,.044)
  }
  rod(m,bronze,[0,4.135,.295],[0,4.016,.347],.023,.038,7)
  oval(m,edge,0,4.007,.322,.047,.019,.042)
  rod(m,patina,[-.068,3.972,.312],[.064,3.974,.312],.01)
}

export function monument(m: Masonry) {
  m.frame(.31,38.71,0,()=>{
    pedestal(m)
    casting(m)
  })
}
