import { bar } from '../northCampus/structure'
import { arch } from './historic'
import { E,N,S,W, brick, cream, iron, metal, positions, red, shadow, slate, stone, type Face, type Site } from './site'

function oriel(m:Site,f:Face,x:number,y:number,width:number) {
  m.solid.box(f,x,y+1.89,.56,width,3.78,1.12,shadow)
  m.light(f,'blue',x,y+.28,1.14,width-.43,3.27)
  m.solid.box(f,x,y-.04,.68,width+.43,.26,1.58,iron)
  m.solid.box(f,x,y+3.81,.6,width+.6,.25,1.42,iron)
  for(const u of positions(5,(width-.4)/4,x))m.fine.box(f,u,y+1.97,1.23,.123,3.31,.23,cream)
  m.solid.quad(f(x-width*.5-.29,y+3.89,1.35),f(x+width*.5+.29,y+3.89,1.35),
    f(x+width*.5+.19,y+4.38),f(x-width*.5-.19,y+4.38),iron)
  for(const u of positions(7,width/7,x))m.fine.box(f,u,y+4.56,.09,.089,.39,.1,iron)
  m.fine.box(f,x,y+4.71,.09,width,.091,.12,iron)
}

export function starling(m:Site){
  m.shell(18.34,red,0xaea99f)
  function hall(f:Face,n:number,bay=false){
    m.panel(f,0,-1.47,.041,f.w,5.23,stone)
    const step=f.w/n
    const xs=positions(n,step)
    for(const y of [.43,3.89,17.93])m.ribbon(f,y,.21,.29,cream)
    for(const x of xs){
      const w=Math.min(2.51,step*.68)
      m.windows(f,'sash',[x-.21*w,x+.21*w],[.96,4.98,9.55],w*.37,2.39,.092)
      m.fine.box(f,x,12.14,.11,w+.13,.29,.24,stone)
      if(bay)oriel(m,f,x,13.61,w*1.77)
      else m.windows(f,'office',[x],[13.85],w,2.88,.096)
    }
    const slots=Math.ceil(f.w/1.69)
    for(const u of positions(slots, f.w/slots))m.fine.panel(f,u,1.91,.058,.019,3.66,shadow)
    for(let i=0;i<8;i++)m.fine.panel(f,0,.3+i*.432,.06,f.w,.033,shadow)
  }
  hall(m.osmEdge(7),1,true)
  hall(m.osmEdge(21,0),1,true)
  hall(m.osmEdge(1),2)
  hall(m.osmEdge(5),2)
  hall(m.osmEdge(8),12)
  hall(m.osmEdge(11),1,true)
  hall(m.osmEdge(14),7)
  hall(m.osmEdge(19),4)
  hall(m.osmEdge(20),4)
  const f=m.osmEdge(3)
  m.panel(f,0,-.42,.052,f.w,4.31,stone)
  m.ribbon(f,3.92,.24,.36,cream)
  m.windows(f,'sash',[0],[5.73,10.32,14.76],1.57,2.31)
  m.doors(f,0,.07,.25,3.64,false)
  m.stairs(f,0,.25,5.51,.63,4)
  m.marker(f,5.14,3.48)
  for(const s of [-1,1]){
    m.solid.box(f,s*2.33,1.81,.78,.59,3.87,1.41,iron)
    m.solid.box(f,s*2.33,.56,.9,.72,1.48,1.49,stone)
    m.solid.box(f,s*3.32,10.92,.24,.59,14.21,.59,0x994f40)
    for(const y of [4.91,8.82,13.36,17.93])m.solid.box(f,s*3.31,y,.31,.71,.16,.7,cream)
    m.solid.quad(f(0,5.54,-.23),f(0,5.54,2.1),f(s*2.99,3.79,2.1),f(s*2.99,3.79,-.23),slate)
    m.solid.quad(f(0,5.54,2.1),f(0,3.72,2.1),f(s*2.99,3.79,2.1),f(s*2.99,3.79,2.1),iron)
    bar(m.fine,f(0,5.59,2.16),f(s*2.95,3.81,2.16),.136,iron)
  }
  m.solid.box(f,0,3.71,1.01,5.98,.62,2.17,iron)
  m.text(f,0,3.34,2.31,4.93,.65)
  m.doors(m.osmEdge(20),-3.21,.08,.22,3.32,false)
  m.block(-1.2,-20.47,27.01,4.09,21.17,red,18.31)
  m.air(-2.23,-20.17,21.19,9.68,3.62,2.17)
  m.air(13.42,-4.5,18.36,6.49,8.58,2.01)
}

function laboratory(m:Site,f:Face,n:number,arched=false){
  const step=f.w/n
  m.panel(f,0,-1.03,.04,f.w,1.74,stone)
  m.ribbon(f,.83,.25,.36,cream)
  m.ribbon(f,5.49,.25,.36,cream)
  m.ribbon(f,18.82,.26,.36,cream)
  const xs=positions(n,step)
  const w=Math.min(3.21,step*.74)
  m.windows(f,'stone',xs,[1.49,6.22,10.88],w,3.08,.096)
  m.windows(f,arched?'arch':'stone',xs,[15.26],w,2.88,.096)
  for(const x of xs) {
    for(const y of [1.49,6.22,10.88,15.26]){
      m.fine.panel(f,x,y+1.44,.066,w+.39,3.38,cream)
    }
  }
}

function mainPortal(m:Site) {
  const f=m.face(66.48,-6.16,E,14.39)
  for(const s of [-1,1])m.solid.box(f,s*4.94,5.45,.16,4.57,.33,.45,cream)
  m.ribbon(f,18.89,.29,.45,cream)
  m.windows(f,'stone',[-4.93,4.93],[1.54,6.14,10.97,15.34],3.21,3.11,.13)
  m.stairs(f,0,.71,8.34,1.06,6)
  m.marker(f,-6.2,5.37)
  for(const s of [-1,1])m.hedge(f,s*10.2,1.86,10.57,.89,1.73)
  for(const s of [-1,1]) {
    m.solid.box(f,s*2.24,3.19,.41,1.23,6.51,1.04,cream)
    m.solid.box(f,s*2.37,6.37,.44,.72,1.69,.91,stone)
    for(const y of [1.07,5.45,7.11])m.solid.box(f,s*2.37,y,.43,.93,.23,1.14,cream)
    for(const p of [2.94,1.52])m.fine.box(f,s*p,3.53,1.01,.169,4.94,.28,stone)
    m.fine.box(f,s*2.81,7.28,.44,.104,.89,.13,cream)
    // Triangular returns on the three-storey, projecting stone bay.
    m.solid.quad(f(s*1.61,5.33,1.36),f(s*2.6,5.33,.26),f(s*2.6,19.5,.26),f(s*1.61,19.5,1.36),stone)
  }
  m.solid.box(f,0,5.81,.38,4.19,.17,.88,cream)
  m.solid.box(f,0,12.51,.57,3.26,13.97,1.51,cream)
  m.panel(f,0,.93,.146,3.64,3.16,iron)
  m.light(f,'arch',0,1.11,.19,3.29,4.45,0x756558)
  m.doors(f,0,1.06,.33,3.23,false)
  arch(m,f,0,3.83,1.12,1.62,.45)
  for(const y of [6.19,10.75,15.31]){
    m.light(f,'stone',0,y,1.37,2.98,3.56)
    m.solid.box(f,0,y-.17,1.32,3.57,.32,.39,stone)
    for(const u of [-1.54,-.57,.57,1.54])m.fine.box(f,u,y+1.68,1.4,.14,3.64,.19,cream)
  }
  m.text(f,0,5.49,1.54,2.95,.55,iron)
  m.solid.box(f,0,19.49,.83,3.78,.33,1.67,cream)
}

// The west forum replaced the older central courtyard wing.
// https://fdc.osu.edu/projects/interdisciplinary-health-sciences-center
export function hamilton(m:Site){
  const tile=0xdedbd1
  m.block(55.83,-6.64,18.18,49.52,19.4,red,-2.87,tile)
  m.block(65.49,-6.16,1.98,14.39,19.47,red)
  m.block(37.54,-33.57,43.52,24.87,19.56,red,-2.79,tile)
  m.block(62.88,-36.59,9.67,13.16,19.61,red,-2.4,tile)
  m.block(37.52,-6.33,19.39,30.23,19.15,red,-2.6,tile)
  m.block(49.43,23.62,37.39,13.59,19.49,red,-2.57,tile)
  m.block(55.08,33.47,28.6,7.04,19.52,red,-2.57,tile)
  m.block(29.81,38.06,22.45,15.82,14.52,brick,-2.57,tile)
  m.block(-19.42,21.7,62.16,17.09,19.14,brick,-2.84,tile)
  m.block(-8.58,23.4,39.26,24.21,19.23,brick,-2.52,tile)
  m.block(-38.61,11.84,8.17,4.37,18.97,brick,-2.71,tile)
  m.block(-59.84,18.12,19.34,9.89,17.76,brick,-2.84,tile)
  m.walls([[11,13.16],[21.78,13.16],[21.78,9.27],[23.09,8.1],[47.04,8.1],
    [47.04,30.28],[11,30.28]],19.23,brick,-2.75,tile)
  m.hip(36.11,-36.78,39.99,15.92,19.68,3.36,slate)
  m.air(43.12,-6.6,19.18,5.47,21.02,3.27)
  m.air(38.43,-25.11,19.57,11.21,6.8,4.07)
  m.air(42.7,15.51,19.57,14.21,7.63,3.56)
  m.air(-7.31,21.81,19.25,28.27,6.74,2.13)
  m.air(-47.58,19.27,19.23,4.17,10.43,1.77)
  laboratory(m,m.face(64.95,-21.68,E,16.48),4)
  laboratory(m,m.face(64.95,8.95,E,15.71),4)
  laboratory(m,m.face(67.73,-36.61,E,13.11),3)
  laboratory(m,m.face(68.14,23.56,E,13.51),3)
  laboratory(m,m.face(55.1,37.03,S,28.53),6)
  laboratory(m,m.face(37.54,-46.05,N,43.52),10)
  laboratory(m,m.face(21.82,-21.08,S,11.87),2)
  mainPortal(m)

  const old=m.face(15.78,-33.57,W,24.86)
  laboratory(m,old,5,true)
  m.doors(old,1.89,0,.42,4.15)
  for(const x of [-7.48,7.41]){
    m.solid.quad(old(x-4.91,19.35,.2),old(x+4.9,19.35,.2),old(x,23.45,.2),old(x,23.45,.2),0x9f563c)
    for(const s of [-1,1])bar(m.solid,old(x,23.45,.19),old(x+s*5,19.56,.19),.125,cream)
  }
  const forum=m.face(27.82,-6.47,W,29.2)
  m.curtain(forum,.04,4.29,1,'curtain',.15)
  m.curtain(forum,4.31,14.57,1,'curtain',.16)
  m.curtain(forum,14.6,18.81,1,'blue',.17)
  for(const x of positions(6,5.76)) {
    m.solid.box(forum,x,9.37,.75,.74,19.12,1.66,0xdedbd2)
    m.fine.box(forum,x,9.37,1.64,.38,19.16,.15,0xe9e6e0)
  }
  for(const h of [4.62,14.52,18.94])m.ribbon(forum,h,.51,1.73,0xd8d5ce)
  for(const x of [-11.51,11.51])m.doors(forum,x,.1,.36,4.48,false)
  m.paving(forum,0,.51,28.46,6.83)
  for(const s of [-1,1]){
    m.hedge(forum,9.56*s,9.57,6.29,.45,1.04)
    m.fine.box(forum,9.56*s,.42,10.46,6.38,.37,.61,stone)
  }
  const clinic=(f:Face,n:number)=>{
    const step=f.w/n
    for(const x of positions(n,step)){
      m.light(f,'curtain',x,.8,.115,step*.79,4.34)
      m.light(f,'curtain',x,6.16,.115,step*.79,10.43)
      m.fine.box(f,x,11.47,.17,step*.8,.18,.21,metal)
      for(const s of [-1,1])m.fine.box(f,x+s*step*.398,11.31,.19,.13,10.54,.27,cream)
    }
    for(const y of [.43,5.59,17.22,18.77])m.ribbon(f,y,.25,.33,cream)
    for(const x of positions(n-1,step))m.solid.box(f,x,9.52,.26,.77,19.19,.46,0x9c5541)
  }
  clinic(m.face(-8.57,11.25,N,39.23),5)
  clinic(m.face(-8.57,35.54,S,39.23),5)
  clinic(m.face(-39.37,30.28,S,22.27),3)
  clinic(m.face(16.4,13.11,N,10.71),2)
  clinic(m.face(21.1,30.32,S,20.02),3)
  m.curtain(m.face(-59.97,23.12,S,18.82),.27,16.14,4)
  m.curtain(m.face(-59.97,13.11,N,18.82),.27,16.14,4)
  m.curtain(m.face(29.81,45.98,S,22.42),.61,13.68,3)
  m.curtain(m.face(18.54,37.98,W,15.22),.61,13.68,3)
  for(const s of [-1,1]){
    const f=m.face(-31.05,s===1?30.28:13.03,s===1?S:N,6.28)
    m.curtain(f,.09,18.75,4)
    m.doors(f,0,0,.44,4.41)
  }
}

