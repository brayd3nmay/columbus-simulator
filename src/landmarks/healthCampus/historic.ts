import { bar } from '../northCampus/structure'
import { E,N,S,W, cream, iron, positions, red, shadow, slate, stone, type Face, type Pair, type Site } from './site'

// Cast stone arch and recessed head, including the radial joints.
export function arch(m:Site,f:Face,x:number,y:number,d:number,r:number,width:number){
  const at=(i:number,t:number,out:number)=>f(x+(r+t)*Math.cos(Math.PI*i/16),
    y+(r+t)*Math.sin(Math.PI*i/16),out)
  for(let i=0;i<16;i++){
    m.fine.quad(at(i,0,d),at(i+1,0,d),at(i+1,width,d),at(i,width,d),i%2?0xd4c8b0:cream)
    m.fine.quad(at(i,0,d),at(i+1,0,d),at(i+1,0,d-.21),at(i,0,d-.21),shadow)
  }
  m.fine.box(f,x,y+r+width/2,d,.27,width+.086,.14,cream)
}

function arcade(m:Site,f:Face,w:number,y:number,h:number,d:number,n:number){
  const step=w/n,r=step*.5-.32,head=y+h-r-.35
  m.solid.box(f,0,y+h+.02,d*.5,w+.92,.42,d+.33,stone)
  m.solid.box(f,0,y+h+.31,d*.5,w+1.16,.2,d+.64,cream)
  for(const x of positions(n+1,step)){
    m.solid.box(f,x,y+h*.5,d-.21,.65,h,.63,stone)
    m.solid.box(f,x,y+.36,d-.2,.78,.72,.77,cream)
    m.solid.box(f,x,head,d-.17,.84,.34,.89,cream)
    for(const k of [-1,1])m.fine.box(f,x+k*.18,y+(head-y)*.5,d+.14,.09,head-y,.09,cream)
  }
  for(const x of positions(n,step)){
    m.light(f,'arch',x,y,.08,r*2,head-y+r,0x725d54)
    m.doors(f,x,y,.17,r*1.83,false)
    arch(m,f,x,head,d+.19,r,.29)
    // The spandrel above the curved head continues to the entablature.
    for(let i=0;i<12;i++){
      const p=i*Math.PI/12,q=(i+1)*Math.PI/12
      const a=x+r*Math.cos(p),b=x+r*Math.cos(q)
      m.solid.quad(f(a,head+r*Math.sin(p),d+.066),f(b,head+r*Math.sin(q),d+.066),
        f(b,y+h,d+.066),f(a,y+h,d+.066),stone)
    }
  }
  m.fine.box(f,0,y+h+.65,d,w+.52,.88,.27,stone)
  for(const x of positions(n*8,.39))m.fine.box(f,x,y+h+.81,d+.19,.144,.72,.17,cream)
  m.fine.box(f,0,y+h+1.18,d,w+.72,.15,.56,cream)
}

function cornice(m:Site,f:Face,y:number) {
  m.ribbon(f,y-.53,.32,.41,stone)
  m.ribbon(f,y-.133,.24,.69,cream)
  const n=Math.round(f.w/.62)
  for(const x of positions(n,f.w/n))m.fine.box(f,x,y-.41,.325,.21,.23,.32,cream)
}

// The reinstated three-arch portico and both inner courts follow the
// August 2026 reopening photos, after the aerial survey's construction phase.
// https://campbellhall-renovation.ehe.osu.edu/
export function campbell(m:Site){
  const wall=0x9d5240
  m.shell(13.66,wall,0xbfb7ae)
  const f=m.face(33.76,-.15,E,16.66)
  m.panel(f,0,-.44,.07,16.69,3.25,stone)
  for(const s of [-1,1])m.fine.box(f,s*6.46,2.94,.16,3.78,.37,.49,cream)
  m.ribbon(f,12.16,.32,.32,cream)
  cornice(m,f,13.78)
  m.windows(f,'stone',[-3.14,0,3.14],[8.06],2.37,3.84,.107)
  arcade(m,f,9.18,1.92,4.63,2.32,3)
  m.stairs(f,0,2.42,10.02,1.92,12)
  m.text(f,0,6.38,2.789,5.81,.56,iron)
  m.paving(f,0,6.81,12.07,2.11)
  m.paving(f,0,8.91,3.33,6.18)
  m.marker(f,-8.19,6.45)
  for(const u of [-6.65,6.65]){
    m.fine.box(f,u,1.19,2.21,1.47,2.68,1.73,stone)
    m.fine.box(f,u,2.58,2.21,1.58,.17,1.86,cream)
    m.fine.box(f,u,3.48,2.23,.116,1.88,.115,iron)
    m.fine.box(f,u,4.33,2.23,1.03,.097,.163,iron)
    for(const k of [-1,0,1]) {
      const y=k?4.56:4.93
      const globe=(i:number,row:number)=>{
        const radius=[.066,.171,.171,.066][row],angle=Math.PI*i/4
        return f(u+.37*k+radius*Math.cos(angle),y+.114*(row-1.5),2.23+radius*Math.sin(angle))
      }
      for(let i=0;i<8;i++)for(let j=0;j<3;j++)
        m.fine.quad(globe(i,j),globe(i+1,j),globe(i+1,j+1),globe(i,j+1),0xf7f5ec)
      m.fine.box(f,u+.37*k,y-.24,2.23,.098,k?.119:.58,.096,iron)
    }
  }
  for(const s of [-1,1]){
    m.hedge(f,s*6.83,4.15,3.08,.55,1.59)
    m.hedge(f,s*20.41,1.66,9.92,.88,1.42)
    m.paving(f,s*12.46,-1.11,6.68,6.82)
    m.paving(f,s*12.46,5.71,2.76,9.35)
    m.brick.quad(f(0,13.61),f(s*8.3,13.61),f(0,14.77),f(0,13.61),wall,[0,0,1.54,.22])
    bar(m.solid,f(0,14.77,.12),f(s*8.3,13.76,.12),.082,cream)
    for(const [x,z,w,n] of [[32.52,12.5,8.1,2],[33.68,22.56,11.78,3]]){
      const side=m.face(x,z*s,E,w)
      m.panel(side,0,-.69,.17,w,3.21,stone)
      for(const y of [2.6,7.06,12.12])m.ribbon(side,y,.31,.48,cream)
      m.windows(side,'stone',positions(n,w/n),[3.29,7.83],w/n-.71,3.01,.32)
      if(n===3)m.windows(side,'office',positions(n,w/n),[.32],2.41,1.68,.33)
      else m.doors(side,0,0,.35,4.81,false)
      cornice(m,side,13.53)
    }
    const end=m.face(0,s*28.63,s===1?S:N,67.51)
    m.panel(end,0,-.8,.046,end.w,3.31,stone)
    const bays=positions(16,4.16)
    m.windows(end,'stone',bays,[3.44,8.17],2.82,2.87,.066)
    m.windows(end,'office',bays,[.56],2.8,1.32,.081,false)
    for(const y of [2.61,7.02,12.09])m.ribbon(end,y,.23,.3,cream)
    cornice(m,end,13.79)
    // Paving and red lounge chairs in the new interior courts.
    const court=m.face(7.17,s*12.13,S,12.97)
    m.paving(court,0,-5.21,13.03,10.42)
    for(const x of [-3.07,-1.48,1.48,3.07]){
      m.fine.box(court,x,.37,1.12,.84,.21,1.65,0xb8202b)
      m.fine.box(court,x,.76,.38,.84,.71,.19,0xc32630)
      m.fine.box(court,x,.2,1.06,.41,.36,1.33,iron)
    }
    // Two rectangular courts on either side of the glazed commons.
    m.curtain(m.face(7.14,s*6.85,s===1?S:N,13.05),.41,12.43,3,'curtain',.29)
    m.curtain(m.face(7.14,s*17.16,s===1?N:S,13.05),.41,12.43,3,'curtain',.36)
    for(const x of [.62,13.86])m.windows(m.face(x,s*12.1,x===.62?E:W,10.61),
      'stone',[-3.37,0,3.37],[.67,4.72,8.8],2.36,2.51,.29)
  }
  const back=m.face(-33.81,0,W,57.26)
  m.windows(back,'office',positions(12,4.61),[.8,4.6,8.8],2.81,2.87)
  m.curtain(m.face(-34.07,0,W,11.8),.28,12.7,3)
  m.doors(back,0,.18,.5,5.22)
  m.air(-23.61,-20.51,13.71,17.8,10.61,2.31)
  m.air(-22.73,5.22,13.72,14.95,30.44,1.96)
  m.air(7.21,.12,13.71,13.15,7.64,1.61)
  m.air(19.25,-12.9,13.71,10.61,12.9,2.03)
}

export function jennings(m:Site){
  // U-shaped laboratory with a lower, faceted lecture theatre to the west.
  m.block(28.92,0,22.07,56.66,16.16,red)
  m.block(7.15,-21.12,27.36,14.57,16.07,red)
  m.block(3.26,21.1,43,14.42,16.03,red)
  m.block(31.96,-21.16,23.03,14.58,16.16,red)
  m.block(31.96,21.23,23.03,14.58,16.18,red)
  m.hip(28.61,0,23.11,56.09,16.26,5.33,slate)
  const court:Pair[]=[[-43.45,-5.91],[-16.78,-17.88],[-11.03,-.69],[-7.78,12.18],[-5.54,13.73],[-5.52,15.19],[-36.13,15.1]]
  m.walls(court,5.49,0xbb9f87)
  m.solid.quad(m.base(-43.5,5.6,-5.9),m.base(-16.8,7.45,-17.9),
    m.base(-8.4,6.14,15.23),m.base(-36.25,5.75,15.23),0xd4d0c5)
  m.block(18.79,0,10.09,13.93,13.47,red)
  m.block(40.03,0,2.45,13.21,17.4,red)
  const main=m.face(41.27,0,E,13.15)
  for(const s of [-1,1])m.fine.box(main,s*4.44,2.52,.2,4.41,.29,.68,cream)
  m.windows(main,'gothic',[0],[7.1,12.47],3.98,3.21,.089)
  m.paving(main,0,5.74,9.37,2.21)
  m.marker(main,-6.13,5.86)
  m.doors(main,0,2.31,.39,3.14,false)
  m.solid.box(main,0,16.97,.14,6.23,.46,.48,stone)
  for(const x of positions(12,.492))m.fine.box(main,x,17.55,.18,.17,1.13,.25,cream)
  m.solid.box(main,0,18.11,.2,6.42,.23,.57,cream)
  arch(m,main,0,4.37,.75,1.58,.59)
  m.stairs(main,0,.8,7.62,2.31,13)
  m.text(main,0,6.47,1.016,4.33,.58,iron)
  m.solid.box(main,0,6.67,.44,5.77,1.01,1.11,stone)
  for(const s of [-1,1]){
    m.solid.box(main,s*2.17,4.32,.524,.86,4.11,.96,cream)
    const x=4.73*s
    m.fine.box(main,3.94*s,1.04,3.45,.48,2.2,3.69,stone)
    m.fine.box(main,3.94*s,.84,5.41,.7,1.88,.78,cream)
    for(const dx of [-1.02,1.02])m.fine.box(main,x+dx,13.68,.32,.16,3.11,.21,cream)
    m.masonry(main,x,.5,.31,3.41,19.24,red)
    for(const k of [-1,1])m.solid.box(main,x+k*1.68,11.19,.22,.18,17.52,.59,stone)
    for(const y of [2.29,7.02,11.54,16.23,19.49])m.solid.box(main,x,y,.29,3.78,.21,.64,cream)
    m.windows(main,'sash',[x],[3.12,7.51,12.2],1.23,2.58,.39)
    // Chamfered slate caps over the paired stone towers.
    const dome=(i:number,j:number)=>{
      const a=i*Math.PI/4, r=[2.15,2.06,1.42,.49][j]
      return main(x+Math.cos(a)*r,[19.61,20.41,21.13,21.46][j],-1.29+Math.sin(a)*r)
    }
    for(let i=0;i<8;i++){
      for(let j=0;j<3;j++)m.solid.quad(dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1),slate)
      m.solid.quad(dome(i,3),dome(i+1,3),main(x,21.54,-1.29),main(x,21.54,-1.29),slate)
    }
    m.solid.box(main,x,18.32,-1.54,3.43,2.62,3.71,0x9d5742)
    m.fine.box(main,x,17.78,.31,1.17,1.21,.13,stone)
    m.solid.box(main,x,22.21,-1.29,.072,1.47,.075,iron)
    const low=m.face(39.94,10.25*s,E,7.39)
    m.windows(low,'sash',positions(4,1.54),[.24],1.09,1.56,.136)
    m.hedge(low,s*-1.5,1.62,2.44,.65,1.17)
    m.windows(low,'office',[-1.82,1.82],[3.25,7.62],2.42,2.68,.134)
    m.windows(low,'stone',[-1.82,1.82],[11.96],3.16,3.41,.125)
    m.ribbon(low,2.45,.37,.4,stone)
    const wing=m.face(43.53,21.19*s,E,14.41)
    m.windows(wing,'office',[-4.34,0,4.34],[.24],2.57,1.57,.142)
    m.hedge(wing,0,1.86,11.84,.59,1.19)
    m.windows(wing,'gothic',[-4.34,0,4.34],[3.1,7.53,12.02],3.07,2.66,.14)
    m.ribbon(wing,2.55,.27,.58,cream)
    m.ribbon(wing,15.74,.4,.56,cream)
    m.hip(32.38,s*21.18,22.73,15.14,16.32,4.21,slate)
    const end=m.face(s===1?12.59:18.48,s*28.48,s===1?S:N,s===1?61.82:50)
    m.windows(end,'stone',positions(s===1?15:12,4.02),[3.1,7.53,12.02],2.84,2.71,.17)
    for(const y of [2.56,15.47])m.ribbon(end,y,.32,.43,cream)
    m.windows(m.face(6.04,s*13.85,s===1?N:S,21.62),'office',positions(6,3.59),[3.11,7.36,11.69],2.41,2.84,.132)
  }
  m.air(-1.64,-21.83,16.17,8.03,10.18,2.54)
  m.air(-9.34,22.06,16.13,12.03,9.11,2.97)
}
