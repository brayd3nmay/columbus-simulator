import { type Campus, spread, turn, cream, iron, ivory, slate, brick } from './architecture'

// Ribbed barrel vault of Jesse Owens South. The north and south concrete ribs
// run all the way down to grade. Between them the spring line is on buttresses.
// https://recsports.osu.edu/fms/facilities/jos
export function jesseOwens(s:Campus) {
  const north=s.face(4),south=s.face(10),r=(north.w+south.w)/4
  const d=s.face(4,11).w,aluminum=0xb1b4af,wall=0x737b7e
  const f=north
  const y=(x:number)=>.09+12.83*(1-(x/r)**2)
  const x=(i:number)=>r*(i/20-1)
  for(let j=0;j<40;j++){
    const a=x(j),b=x(j+1)
    if(j>2&&j<37){
      s.trim.quad(f(a,y(a),0),f(b,y(b),0),f(b,y(b),-d),f(a,y(a),-d),aluminum)
      s.detail.quad(f(a,y(a)+.03,0),f(a+.058,y(a+.058)+.03,0),f(a+.058,y(a+.058)+.03,-d),f(a,y(a)+.03,-d),0x888e90)
    }
    for(const e of [north,south]){
      const z=-.91
      s.trim.quad(e(a,-.28,z),e(b,-.28,z),e(b,y(b),z),e(a,y(a),z),wall)
      s.beam(e,a,y(a),b,y(b),-2.13,.65,4.66,aluminum,s.trim)
      for(let k=0;k<4;k++){
        const u=a+(b-a)*(k+.5)/4
        if(y(u)<.68)continue
        s.detail.panel(e,u,y(u)*.48,-.87,.033,y(u)*.96,0x525d61)
      }
    }
  }
  for(let i=0;i<15;i++){
    const z=-d*(i+1)/16
    for(let j=3;j<37;j++)s.beam(f,x(j),y(x(j)),x(j+1),y(x(j+1)),z,.065,.043,0x929791)
  }
  for(const k of [-1,1]){
    const g=turn(north,k*r,-d/2,k*Math.PI/2)
    s.trim.box(g,0,1.77,-3.63,d-2.18,4.35,1.6,wall)
    s.trim.box(g,0,3.54,-2.96,d-5.14,.24,.64,aluminum)
    spread(9,d,5.11,t=>{
      const rib=turn(north,0,t-d/2)
      s.beam(rib,k*(r-.08),.08,k*(r-3.07),3.69,0,.71,.97,aluminum,s.trim)
    })
  }
  const red=0x9b2832
  s.trim.box(north,0,1.74,-.53,22.2,3.62,.81,iron)
  spread(10,21.55,1.09,(u,j)=>{
    s.pane(north,u,1.69,-.094,2.08,3.19,j===4||j===5?'door':'dining')
    s.trim.box(north,u-1.06,1.72,.04,.091,3.52,.16,red)
  })
  s.trim.box(north,0,3.55,.41,22.49,.27,1.34,iron)
  s.trim.box(north,0,4.02,-.61,9.42,1.01,.67,red)
  s.mark(north,0,4.04,-.258,8.92,.79,'JESSE OWENS SOUTH')
  for(const k of [-1,1]){
    s.lamp.box(north,k*2.61,3.37,.4,1.47,.04,.21)
    s.trim.box(south,6.53*k,1.87,-.63,5.73,3.89,.81,0x9e9e94)
    for(let j=0;j<13;j++)s.detail.panel(south,k*6.53,.32+j*.256,-.18,5.66,.036,0x5f6469)
  }
  s.paving(north,0,-.13,21.93,3.6)
  s.paving(north,5.23,3.48,3.41,6.74)
  s.sign(north,-12.19,3.13)
}

// https://osu.campusparc.com/find-parking/11th-avenue-garage/
// Freestanding concrete slabs, medians and striping are fitted to the public
// parking deck plan. Deep shadows under each apron hide the unmodelled floors.
export function garage(s:Campus) {
  const concrete=0xaaa9a1, top=15.48,step=3.04,metal=0x3a4144
  s.shell(top,0x282e33,0,[],s.trim,0x858783)
  for(let i=0;i<s.edges;i++){
    const f=s.face(i)
    if(f.w<1.54)continue
    const gate=i===4?19.2:i===8?14.8:undefined
    const n=Math.max(1,Math.round(f.w/7.42))
    for(let j=0;j<=5;j++){
      const y=j*step+.47
      if(j===0&&gate!==undefined){
        const lo=-f.w/2,hi=f.w/2
        s.trim.box(f,(lo+gate-2.58)/2,y,.053,gate-2.58-lo,1.11,.44,concrete)
        s.trim.box(f,(hi+gate+2.58)/2,y,.053,hi-gate-2.58,1.11,.44,concrete)
        continue
      }
      s.trim.box(f,0,y,.053,f.w+.12,1.11,.44,concrete)
      s.trim.box(f,0,y-.48,.24,f.w+.16,.13,.21,0x888b85)
      for(let k=0;k<n;k++)s.detail.panel(f,(k+.5)*f.w/n-f.w/2,y,.28,.036,1.03,0x646862)
      if(j<5)for(let k=0;k<n;k++){
        const x=(k+.5)*f.w/n-f.w/2
        s.detail.panel(f,x,y+1.94,.012,f.w/n,.41,0x504e49)
        if((k+j*2)%4===0)s.lamp.panel(f,x,y+1.68,.047,.81,.043)
      }
    }
    for(let j=0;j<=n;j++){
      const x=j*f.w/n-f.w/2,base=gate!==undefined&&Math.abs(x-gate)<2.65?3.24:0
      s.trim.box(f,x,(top+base)/2,.16,.48,top+.42-base,.64,0xb4b3a9)
    }
    for(const y of [16.17,16.71])s.trim.box(f,0,y,.15,f.w,.066,.08,metal)
    spread(Math.ceil(f.w/1.66),f.w,.17,x=>s.detail.box(f,x,16.27,.16,.07,.92,.07,metal))
  }
  const core=s.face(6)
  s.trim.box(core,0,top/2,.24,core.w,top,.21,0x606568)
  for(let j=0;j<5;j++)for(const u of [-2.81,0,2.81])s.pane(core,u,1.68+j*step,.36,2.79,3.01,j===0&&u===0?'door':'curtain')
  s.trim.box(core,0,3.44,.48,core.w,.85,.27,0x344f85)
  s.mark(core,0,3.41,.63,6.39,.62,'11th Avenue Garage')
  s.paving(core,0,.44,3.34,10.25)
  for(const k of [-1,1]){
    const g=turn(s.face(k===1?4:8),k===1?19.2:14.8,0)
    s.trim.box(g,0,2.84,.52,4.99,.48,.38,iron)
    s.mark(g,0,2.84,.72,2.21,.36,k<0?'ENTRANCE':'EXIT')
    for(const side of [-1,1])s.trim.box(g,side*2.54,1.62,.23,.42,3.56,.71,concrete)
    s.trim.box(g,1.91,.67,1.09,.44,1.41,.58,0xe7e6e1)
    s.trim.box(g,1.91,1.22,1.09,.49,.27,.61,0xa11b24)
    s.trim.box(g,0,1.13,1.21,3.93,.09,.085,ivory)
    for(let i=0;i<9;i++)s.detail.box(g,(i-4)*.44,1.13,1.265,.22,.095,.04,0xa9312b)
  }
  const roof=s.face(15)
  for(let i=0;i<39;i++)for(const v of [-1,1])for(const z of [4.34,14.84]){
    s.trim.box(roof,(i-19)*2.61,top+.028,-19.55+v*z,.077,.037,5.41,0xddc376)
  }
  for(const x of [-43.27,-14.6,15.12,43.97]){
    s.trim.box(roof,x,top+1.53,-19.53,6.33,3.12,6.46,concrete)
    s.trim.box(roof,x,top+3.15,-19.53,6.59,.19,6.72,0x565855)
    s.pane(roof,x,top+1.41,-16.24,1.76,2.49,'door')
  }
  s.trim.box(roof,0,top+.28,-19.53,102.65,.61,.57,0xbfbcb0)
  for(let j=-4;j<=4;j++){
    const x=j*11.9
    s.detail.box(roof,x,top+2.33,-19.58,.096,4.67,.096,metal)
    s.detail.box(roof,x,top+4.61,-19.58,.46,.17,1.05,metal)
    s.lamp.box(roof,x,top+4.57,-19.58,.39,.15,1.08)
  }
}

// https://housing.osu.edu/hms/roomsearch/german-house
export function german(s:Campus) {
  const h=6.92
  s.shell(h,brick,.4)
  const north=s.face(2), east=s.face(5),south=s.face(6)
  s.roof(east,.19,.13,east.w+.72,9.97,h+.02,4.01,3.21,0x625758)
  for(const i of [0,2,5,6,9])s.band(s.face(i),h,.2,.21,cream)
  s.gable(north,0,.09,north.w+.21,6.67,h,3.48,brick,slate,ivory)
  s.pane(north,0,h+1.38,.143,1.6,1.65,'pair')
  for(const k of [-1,1]){
    s.pane(north,k*1.33,5.29,.06,1.18,1.92,'sash',true)
    for(let j=0;j<2;j++){
      s.pane(east,k*4.31,2.13+j*3.08,.055,1.16,1.94,'sash',true)
      s.trim.box(east,k*4.31,3.21+j*3.08,.11,1.46,.17,.19,cream)
      s.pane(south,k*2.37,2.14+j*3.08,.067,1.41,1.86,'pair',true)
    }
  }
  s.arch(east,0,4.12,.103,1.1,.17,cream)
  s.pane(east,0,3.06,.09,2.18,2.12,'pair',true)
  s.dormer(s.face(4),.04,-.39,h+.08,2.01,1.83,'pair',ivory)
  s.trim.box(s.face(4),.04,3.48,1.67,3.72,.43,3.49,ivory)
  s.column(s.face(4),-1.47,3.07,.02,3.29,.142,cream)
  s.trim.box(north,-.42,3.48,1.15,6.91,.51,2.49,ivory)
  for(const k of [-1,1])s.column(north,-.42+k*3.02,2.09,.42,3.23,.163,cream)
  s.entry(north,-1.55,.42,.14,1.19,'',0x77543d,2.29)
  s.pane(north,1.39,2.12,.07,1.81,1.87,'pair')
  s.stairs(north,-.46,.11,6.79,.43,3,2.24)
  s.sign(north,-4.56,3.87)
  s.hedge(east,2.69,1.25,7.84,.76,1.27)
  s.hedge(north,-5.02,2.07,2.12,.62,1.32)
  s.hedge(north,3.88,1.34,1.7,1.12,1.61)
  for(let j=0;j<15;j++){
    const x=1.22+j*.36,z=1.86+Math.sin(j*5.31)*.13
    const y=.68+.16*Math.sin(j*4.11)
    s.detail.box(east,x,y*.5,z,.017,y,.017,0x63813f)
    s.detail.box(east,x,y,z,.113,.077,.102,0xffce32)
  }
}
