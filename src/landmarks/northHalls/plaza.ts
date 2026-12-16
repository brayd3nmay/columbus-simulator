import { elevation } from '../../elevation'
import { bay, type Bay } from '../stadium/geometry'
import { shrubs, block, canopy, curtain, east, entry, iron, north, post, rack, rect, rooftop, side, south,
  type Site, west } from './details'
import { Pane, type Yard } from './materials'

function paving(y:Yard,f:Bay,x:number,z:number,w:number,d:number,tone:number,grade=.051,texture=false){
  const nx=Math.ceil(w/1.67),nz=Math.ceil(d/1.67), batch=texture?y.paving:y.detail
  const pt=(i:number,j:number)=>f(x+w*(i/nx-.5),grade,z+d*(j/nz-.5))
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    batch.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),tone)
}

function frameAt(y:Yard,f:Bay,x:number,z:number,dir:number){
  const [a,,b]=f(x,0,z)
  y.level(elevation(a,b))
  return side(f,x,z,dir)
}

function table(y:Yard,f:Bay,x:number,z:number,umbrella:boolean){
  const g=frameAt(y,f,x,z,0)
  post(y.detail,g,0,0,.03,.8,.068,iron)
  y.detail.box(g,0,.79,0,1.07,.062,1.07,0x757570)
  y.detail.box(g,0,.107,0,.67,.109,.67,iron)
  for(const d of [0,1,2,3]){
    const u=side(g,0,0,d)
    const red=0xbd2539
    y.detail.box(u,0,.485,.921,.461,.049,.454,red)
    y.detail.box(u,0,.77,1.136,.456,.234,.045,red)
    for(const a of [-1,1]){
      y.detail.box(u,a*.192,.388,1.123,.036,.78,.036,red)
      y.detail.box(u,a*.192,.25,.722,.036,.47,.036,red)
    }
  }
  if(umbrella){
    post(y.detail,g,0,0,.79,3.51,.048,0x545051)
    const p=(i:number,a:number,h:number)=>g(Math.cos(i*Math.PI/4)*a,h,Math.sin(i*Math.PI/4)*a)
    for(let i=0;i<8;i++){
      const a=p(i,2.07,2.67),b=p(i+1,2.07,2.67),c=g(0,3.46,0)
      y.detail.quad(a,b,c,c,i%2?0xd4cfbe:0xc7c6bd)
      y.detail.quad(a,p(i,2.07,2.565),p(i+1,2.07,2.565),b,0x898986)
    }
  }
}

function lawnChair(y:Yard,f:Bay,x:number,z:number,dir:number){
  const g=frameAt(y,f,x,z,dir)
  for(const d of [-1,1]){
    y.detail.box(g,d*.35,.224,.396,.078,.491,.091,0xa6252d)
    y.detail.box(g,d*.39,.248,-.416,.075,.58,.072,0x97232e)
    y.detail.box(g,d*.4,.647,0,.121,.077,1.03,0xd83940)
  }
  for(let j=0;j<6;j++){
    const u=(j-2.5)*.124
    y.detail.box(g,u,.426,.112,.114,.049,.755,0xb11c2b)
    y.detail.quad(g(u-.055,.36,-.25),g(u+.055,.36,-.25),
      g(u+.055,1.29-Math.abs(u)*.36,-.763),g(u-.055,1.29-Math.abs(u)*.36,-.763),0xd23139)
  }
}

function louvres(y:Yard,g:Bay,w:number,base:number,h:number,rows:number,tone=0x87908a, gap?:[number,number]){
  curtain(y,g,0,.032,base,h,w,Math.round(w/2.72),3,Pane.Curtain,iron,0xddebf6)
  for(let j=0;j<=rows;j++){
    const a=base+(h-base)*j/rows
    const [l,r]=gap&&a<3.53?[gap[0]-gap[1]/2,gap[0]+gap[1]/2]:[w/2,w/2]
    for(const [u,v] of [[-w/2,l],[r,w/2]]){
      if(v-u<.05)continue
      y.finish.box(g,(u+v)/2,a,.383,v-u+.24,.112,.79,tone)
      y.detail.box(g,(u+v)/2,a-.072,.182,v-u+.09,.06,.33,0x464d56)
    }
  }
}

function courts(s:Site){
  const {yard:y,f}=s
  // Four basketball courts along Lane. The 2025 aerial shows adjacent
  // painted keys, free-throw arcs and baskets on both short edges.
  const mark=0xded8c5
  paving(y,f,21.2,-30.3,37.4,59.8,0x80898a)
  for(const x of [12.15,30.25])for(const z of [-15.75,-44.5]){
    const g=side(f,x,z,0),h=.073
    for(const d of [0,2]){
      const b=side(g,0,0,d)
      paving(y,b,0,13.71,15.2,.14,mark,h)
      paving(y,b,7.53,0,.137,27.5,mark,h)
      paving(y,b,0,10.81,4.65,5.71,0xa94f3b,.062)
      for(const a of [-1,1])paving(y,b,a*2.37,10.8,.109,5.8,mark,h)
      const arc=(j:number,r:number,c:number)=>b(r*Math.cos(j*Math.PI/18),h,c-r*Math.sin(j*Math.PI/18))
      for(const [u,r] of [[13,6.34],[7.96,1.97],[0,1.69]]){
        for(let j=0;j<18;j++){
          y.detail.quad(arc(j,r,u),arc(j,r+.131,u),arc(j+1,r+.131,u),arc(j+1,r,u),mark)
        }
      }
      const hoop=frameAt(y,b,0,14.02,0)
      y.detail.box(hoop,0,1.73,0,.128,3.48,.14,0x5f6566)
      y.detail.box(hoop,0,3.36,-.52,.12,.14,1.17,0x646b6b)
      y.detail.box(hoop,0,3.64,-1.12,1.83,1.13,.069,0xe6e4dc)
      for(const a of [-1,1])y.detail.panel(hoop,.31*a,3.39,-1.16,.039,.46,0xb74226)
      y.detail.panel(hoop,0,3.62,-1.16,.67,.052,0xb74226)
      const ring=(j:number,dy:number,r:number)=>hoop(r*Math.cos(j*Math.PI/6),dy,-1.43+r*Math.sin(j*Math.PI/6))
      for(let j=0;j<12;j++){
        y.detail.quad(ring(j,3.045,.244),ring(j+1,3.045,.244),ring(j+1,3.103,.244),ring(j,3.103,.244),0xcb411c)
        y.detail.quad(ring(j,3.04,.232),ring(j+.23,3.04,.232),ring(j+.93,2.674,.13),ring(j+.7,2.674,.13),0xe1dbca)
      }
    }
    paving(y,g,0,0,15.1,.1,mark,h)
  }
}

export function northRec(s:Site){
  const {yard:y,f}=s
  const hall=side(f,21.14,25.12,south)
  block(s,rect(.09,0,42.43,9.38),-.45,15.99,0xaba79f,0xd5d5ce,({f:g,w,i})=>{
    if(i===0)curtain(y,g,-9,.02,.35,11.4,20.8,8,3)
    for(let j=0;j<w/2.05;j++)y.detail.panel(g,-w*.5+j*2.05,7.81,.025,.027,15.81,0x847f7d)
  },false)
  block(s,rect(1.21,9.19,40.85,24.24),-.38,15.48,0x253746,0xe2e0d8,undefined,false)
  for(const [g,w] of [[hall,40.68],[side(f,41.37,17.26,east),16.08],[side(f,.84,17.26,west),16.08]] as const){
    louvres(y,g,w,4.53,15.51,11)
    curtain(y,g,0,-.82,-.19,4.48,w,Math.round(w/2.58),2,Pane.Curtain,0x8a9292)
    y.finish.box(g,0,4.471,-.261,w,.183,1.21,0x888f8b)
    const n=w>30?5:2
    for(let j=0;j<=n;j++)post(y.finish,g,(j-n/2)*(w-.87)/n,.011,-.31,4.42,.306,0xc6c3b7,12)
  }
  for(const x of [-1.41,1.41])entry(y,hall,x,-.634,2.7,3.05,0x696e6a)
  y.sign(hall,0,6.91,.889,16.95,.825,'North Recreation Center',0xe9e9dd)
  entry(y,side(f,38.28,0,north),0,.086,2.51,2.56)
  rack(y,hall,14.11,1.52,8)
  rack(y,hall,-14,1.64,5)
  y.finish.box(f,25.13,16.52,5.23,22.28,1.7,6.86,0xb3b1a9)
  rooftop(y,f,25.46,5.06,17.41,14.66,3.79,6)
  paving(y,f,21.26,42.4,34.62,34.41,0xaba9a3)
  paving(y,f,5.28,42.4,4.53,34.41,0xa3715c,.056,true)
  paving(y,f,21.26,57.46,34.61,4.31,0xa3715c,.063,true)
  for(let i=0;i<5;i++)paving(y,f,21.3,29.59+i*5.32,34,.079,0x878682,.068)
  for(const [x,z] of [[25.88,47.52],[30.16,48.8],[27.61,52.26]])table(y,f,x,z,true)
  courts(s)
}

export function curl(s:Site){
  const {yard:y,f}=s
  const ochre=0xbba17e
  block(s,rect(1.8,.04,22.88,36.07),-.45,11.13,ochre,0xe3e1d8,({f:g,w,i})=>{
    if(i===3)return
    for(let j=0;j<w/2.46;j++)y.detail.panel(g,-w*.5+j*2.46,5.52,.012,.034,11.25,0x86775e)
    y.detail.panel(g,0,6.78,.021,w,.036,0x95795c)
    if(i===1){
      for(const a of [-13.45,-6,4.72,11.78])curtain(y,g,a,.048,1.44,8.92,1.71,1,3)
      entry(y,g,4.34,.123,2.35,2.59)
    }
    if(i===0){
      y.detail.panel(g,1.57,4.24,.033,8.32,7.69,0x5d5752)
      for(let j=0;j<17;j++)y.detail.box(g,1.57,.73+j*.458,.061,8.4,.11,.16,iron)
      entry(y,g,-4.21,.065,2.47,2.92)
    }
    if(i===2){
      curtain(y,g,6.35,.083,1.02,9.08,2.03,1,3)
      y.detail.panel(g,8.83,6.14,.12,2.54,6.81,0xa52135)
      y.sign(g,8.83,6.77,.183,2.38,.49,'North Campus')
      y.sign(g,8.83,5.91,.183,2.14,.63,'Town Square')
    }
  },false)
  block(s,rect(.06,4.39,16.17,40.04),-.44,11.28,0x304353,0xe8e6df,undefined,false)
  const main=side(f,8.13,40.071,south),patio=side(f,0,22.14,west)
  louvres(y,main,16.12,.11,11.29,9,0x858e88,[5.61,4.79])
  louvres(y,patio,35.82,.12,11.29,9,0x828f8a)
  louvres(y,side(f,16.19,38.06,east),3.99,.11,11.29,9)
  louvres(y,side(f,.92,4.37,north),1.84,.11,11.29,9)
  y.finish.box(main,5.61,1.54,.23,4.78,3.37,.69,0x425452)
  entry(y,main,5.61,.632,3.91,2.9,0xa3a7a4)
  canopy(y,main,5.61,.515,5.42,3.33,'',0x9b9e98,1.73)
  y.sign(main,.27,3.27,.93,3.67,.84,'Curl Market',0xffffff)
  y.sign(side(f,16.3,38.08,east),0,4.27,.95,3.1,.65,'Curl Hall',0xe8dcc1)
  y.finish.box(patio,4.83,1.51,.41,3.81,3.22,1.1,0x314a54)
  entry(y,patio,4.83,1.017,2.63,2.81,0xa4a9a6)
  rooftop(y,f,11.72,2.33,11.15,14.16,3.48,4)
  const terrace=side(f,0,14.21,west-.29)
  paving(y,terrace,0,6.52,21.81,12.37,0xc6a68f,.058,true)
  paving(y,main,.34,4.88,16.37,9.78,0xbe9e89,.058,true)
  paving(y,main,5.64,11.05,2.91,4.25,0xb49177,.059,true)
  paving(y,patio,7,2.23,11.75,4.46,0xbe9e88,.062,true)
  for(const [x,z] of [[-6,2.5],[0,3.41],[5.87,2.3],[-2.91,9.02],[4.45,8.14]])
    table(y,terrace,x,z,x===0||x===5.87)
  for(const [x,z] of [[-3.62,4.51],[-5.86,7.14],[.02,5.07]])
    table(y,main,x,z,false)
  for(const x of [-7.14,7.16]){
    const g=frameAt(y,terrace,x,12.57,0)
    post(y.detail,g,0,0,-.15,4.51,.064,iron)
    y.detail.box(g,0,4.34,-.39,.14,.15,.91,iron)
  }
  rack(y,main,-2.01,.784,4)
  const sign=frameAt(y,main,11.08,5.44,.13)
  y.detail.box(sign,0,.88,0,.89,1.95,.16,0x333133)
  y.detail.box(sign,0,1.703,0,.91,.34,.174,0xb21c33)
  y.sign(sign,0,1.382,.131,.81,.154,'Curl Hall')
  y.sign(sign,0,1.065,.131,.81,.16,'Curl Market')
  shrubs(y,main,-3.97,9.19,7.08,.48)
  shrubs(y,main,1.65,9.19,3.26,.42)
  shrubs(y,terrace,-.9,12.94,12.12,.52)
}

export function davis(s:Site){
  const {yard:y,f}=s
  const c=3.37,brick=0xb16145, limestone=0xd7ccba
  // Four independent piers leave the pedestrian passage open.
  for(const x of [.84,5.91])for(const z of [.84,5.91]){
    block(s,rect(x-.664,z-.664,x+.664,z+.664),-.42,17.11,brick,0xb8a496)
    y.finish.box(f,x,.342,z,1.65,1.08,1.65,limestone)
    y.finish.box(f,x,.931,z,1.74,.185,1.74,0xbeb29d)
    y.finish.box(f,x,4.17,z,1.68,.536,1.68,limestone)
    for(const d of [-1,1]){
      y.detail.box(f,x+d*.62,2.57,z,.19,3.18,1.4,limestone)
      y.detail.box(f,x,2.57,z+d*.62,1.38,3.18,.19,limestone)
    }
  }
  for(const [h,w,t,color] of [[4.49,6.84,.29,limestone],[4.83,6.77,.53,0xc5bba9],[5.16,6.94,.195,limestone],
    [16.98,6.51,.35,limestone],[19.81,6.27,5.48,limestone],[22.53,6.61,.26,0xcac4b7],[22.79,6.81,.29,0x5e605c]])
    y.finish.box(f,c,h,c,w,t,w,color)
  for(const dir of [south,east,north,west]){
    const g=side(f,c,c,dir)
    y.sign(g,0,4.83,3.451,5.48,.49,'Tom W. Davis Tower',0x534b3c)
    y.dial.panel(g,0,19.748,3.176,5.48,5.48)
    for(const d of [-1,1]){
      y.detail.box(g,2.91*d,19.82,3.189,.27,5.44,.16,0xe4ddcb)
      y.detail.box(g,2.71*d,19.82,3.187,.039,5.44,.15,0x968773)
    }
    if(dir===south||dir===north){
      y.finish.box(g,0,11.01,2.79,3.97,11.37,.266,0x3f3934)
      y.display.panel(g,0,11.027,2.938,3.77,11.15)
    }
  }
}

export function lawns(y:Yard){
  y.zone(-76,-2158)
  const town=bay(-76.52,-2158,-.054)
  paving(y,town,0,0,29.8,90.23,0x72963b,.051,true)
  paving(y,town,-17.92,-.54,5.83,91.78,0x9e674e,.064,true)
  paving(y,town,.34,-48.25,35.42,5.71,0x9d715a,.053,true)
  paving(y,town,-14.6,-3.51,1,85.2,0xa8785e,.069,true)
  y.zone(200,-2257)
  const g=bay(200.7,-2257,0)
  for(const [x,z] of [[-7.12,6.3],[-5.7,4.92],[-4.29,3.42],[-2.91,1.93],[-1.5,.42]])lawnChair(y,g,x,z,2.44)
  // Low stone terraces follow Bowen's west-facing lawn along High.
  for(let j=0;j<3;j++){
    const a=side(g,-1.86+2.27*j,-31.02-j*2.42,west+.084)
    const [x,,z]=a(0,0,0)
    y.level(elevation(x,z))
    y.detail.box(a,0,.066,0,24.21,.24,.367,0xc9bfb0)
    y.detail.box(a,-12.15,.066,6.47,.37,.24,13.11,0xc9bfb0)
  }
  y.zone(15,-2182)
  const lawn=bay(14.9,-2182.4,0)
  for(let j=0;j<4;j++)lawnChair(y,lawn,j*1.26,.26*j,.19)
}
