import { Masonry, iron, lamp, ledge, trim, type Paint } from '../oval/masonry'
import { terrace } from './terrace'
import { prism, type Site } from '../wexner/structure'
import { building, cream, dim, entry, facade, fans, handrail, sash, sign, stairs } from './details'

const brick:Paint={color:0xba775c,finish:'brick'}
const sandstone:Paint={color:0xd5b78f,finish:'ashlar'}
const copper=0x688084
const cap=0x465456
const grille=0x292921
const gold=0xc5a26a
const front=-6.18
const ballroom:Site[]=[[.34,-.86],[.34,5.51],[2.29,7.93],[21.22,7.93],[23.49,5.51],[23.49,-.64],[21.46,-3.09],[1.87,-3.16]]

function quoin(m:Masonry,x:number,z:number,h:number){
  m.box(0x97836c,x,.17,z,.92,h,.28)
  for(let j=0;j<Math.floor(h/.69);j++){
    m.box(j%3===0?0xc0a37f:0xd9bd96,x,.19+j*.69,z+.028,.967,.652,.33)
  }
}

function lantern(m:Masonry,x:number,z:number){
  m.box(ledge,x,.82,z,.78,.31,.78)
  m.drum(iron,x,1.13,z,.23,.41,.17,8)
  m.drum(iron,x,1.54,z,.091,1.82,.067,8)
  m.drum(iron,x,3.36,z,.13,.22,.24,8)
  m.drum(lamp,x,3.58,z,.17,.35,.257,8)
  m.drum(iron,x,3.93,z,.28,.19,.04,8)
  m.drum(gold,x,4.12,z,.043,.09,.02,6)
}

function doorway(m:Masonry){
  m.box(brick,0,.24,.12,7.74,10.94,.63)
  m.box(sandstone,0,.83,.47,3.68,4.99,.39)
  m.box(trim,0,5.91,.56,4.16,.17,.56)
  m.box(ledge,0,5.81,.534,4.02,.13,.44)
  m.box(cream,0,6.19,.47,1.52,1.91,.19)
  m.box(0x9a816b,0,11.17,.13,7.91,.17,.77)
  m.box(trim,0,11.34,.14,7.97,.08,.86)
  for(const side of [-1,1]){
    const x=side*1.48
    quoin(m,side*3.44,.478,11.08)
    sash(m,side*1.64,6.46,.46,1.28,1.84,3,.4)
    m.drum(ledge,x,.88,.82,.36,.28,.3,12)
    m.drum(0xe3cea7,x,1.16,.82,.265,3.79,.228,14)
    m.drum(0xc2a47d,x,4.95,.82,.247,.27,.342,12)
    m.box(trim,x,5.22,.82,.74,.17,.74)
    m.box(sandstone,x,5.39,.76,.61,.42,.62)
    m.box(trim,x,5.79,.76,.76,.13,.8)
    handrail(m,side*1.81,2.33,1.78,.97,.34,2)
    lantern(m,6.04*side,2.12)
    m.uplight(3.42*side,1.07,.74,3.4,9)
    m.uplight(x,.98,1.07,2.8,4.82)
  }
  // Brass rosettes and ring handles in the black steel entrance screen.
  m.panel(grille,0,.87,.71,2.32,3.76)
  for(const s of [-1,1]){
    const x=s*.54
    m.panel(dim,x,.96,.747,.962,3.56)
    for(let j=-2;j<=2;j++)m.panel(grille,x+j*.187,.95,.77,.039,3.61)
    for(let j=0;j<17;j++)m.panel(grille,x,1.05+.209*j,.785,1,.038)
    for(const h of [1.43,2.14,2.93,3.98]){
      m.panel(grille,x,h-.14,.8,.31,.28)
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2
        m.panel(gold,x+.084*Math.sin(a),h-.024+.084*Math.cos(a),.821,.041,.048)
      }
    }
  }
  m.arc(gold,0,1.99,.875,.23,.23,.047,true)
  m.panel(grille,0,3.54,.81,2.23,.12)
  m.arc(0xb5926b,0,9.85,.452,.43,.43,0,true)
  m.arc(0xe9d0a3,0,9.85,.47,.36,.36,.047,true)
  m.arc(ledge,0,7.28,.588,.49,.47,.073,true)
  m.panel(0xbfa581,0,6.99,.609,.34,.56)
  for(let i=-1;i<=1;i++)m.panel(trim,.091*i,7.1,.63,.04,.32)
  stairs(m,0,.41,7.21,1.95,1.67,.98,.26,5)
  for(const s of [-1,1]){
    m.box(0x9c907b,s*5.25,.11,1.51,3.58,.71,2.83)
    m.drum(ledge,s*4.1,.82,2.28,.34,.53,.55,10)
    m.drum(0x597741,s*4.1,1.35,2.28,.51,.37,.21,8)
  }
}

function casements(m:Masonry,w:number,n:number,lower=true){
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    sash(m,x,6.17,0,1.66,2.26,4,.31)
    for(const y of [7.49,7.98])m.panel(iron,x,y,.117,1.66,.046)
    if(lower)for(const s of [-1,1]){
      sash(m,x+s*1.02,2.1,0,.99,2.14,2,.38)
      m.panel(iron,x+s*1.02,3.57,.11,.99,.04)
    }
    m.box(0x865443,x,8.53,.029,1.98,.21,.104)
  }
}

function north(m:Masonry){
  m.frame(front,18.18,0,()=>doorway(m))
  m.frame(-15.49,18.18,0,()=>casements(m,10.73,2))
  m.frame(9.43,18.18,0,()=>casements(m,23.29,5))
  for(const x of [-11.31,-1.1]){
    m.box(cap,x,9.99,15.88,1.29,.91,1.64)
    m.panel(dim,x,10.14,16.73,.87,.58)
    m.box(copper,x,10.86,15.88,1.49,.113,1.78)
  }
  m.roof(copper,.15,9.34,9.97,42.57,3.26,16.83,30.72,4.92)
  m.box(0xbec2b8,.15,12.57,8.07,30.8,.11,8.64)
  m.box(cap,.15,9.21,18.21,42.47,.147,.32)
  for(let x=-20.24;x<21;x+=.55){
    const n=Math.min(1,(x+21.43)/6.02,(21.43-x)/6.02)
    m.face(0x91a3a0,[x,9.372,18.385],[x+.034,9.372,18.385],[x+.034,9.372+3.26*n,18.385-5.955*n],[x,9.372+3.26*n,18.385-5.955*n])
  }
}

function ballroomWing(m:Masonry){
  prism(m,ballroom,cream,null,-2.91,3.97)
  prism(m,ballroom,brick,copper,1.06,9.65)
  prism(m,ballroom,cream,ledge,10.71,.39)
  const ridge:Site[]=[[5.56,2.29],[18.37,2.29]]
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    const a=ballroom[i],b=ballroom[j]
    const tip=(i:number)=>i>=3&&i<=6?ridge[1]:ridge[0]
    const at=(s:Site,y:number):[number,number,number]=>[s[0],y,s[1]]
    m.face(copper,at(a,11.11),at(b,11.11),at(tip(j),13.82),tip(i)===tip(j)?undefined:at(tip(i),13.82))
    if(i<3||i===7)continue
    facade(m,a,b,w=>{
      const n=i===6?5:1
      m.box(sandstone,0,1.06,.063,w+.096,.43,.16)
      m.box(cream,0,10.51,.068,w+.16,.21,.17)
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*w/n
        const span=i===4?2.76:i===6?1.96:1.02
        sash(m,x,2.15,.02,span,6.79,i===4?4:3,.57,iron)
        for(const y of [3.91,5.49,6.18,7.75])m.panel(iron,x,y,.151,span,.077)
        m.box(iron,x,2.09,.28,span+.58,.1,.38)
        m.panel({color:0x342e2a,finish:'ironwork'},x,2.17,.483,span+.51,.91)
        m.box(iron,x,3.09,.467,span+.59,.055,.076)
        if(i===6&&j===2)entry(m,x,.169,.32,1.94,2.21,0x62402e)
      }
      if(i===4)for(const s of [-1,1])quoin(m,s*(w/2-.55),.121,10.48)
    })
  }
  for(let x=2.41;x<21.31;x+=.566){
    const k=Math.min(1,(x-1.88)/3.7,(21.46-x)/3.16)
    m.face(0x91a2a2,[x+.049,11.14,-3.115],[x,11.14,-3.115],[x,11.14+2.71*k,-3.115+5.405*k],[x+.049,11.14+2.71*k,-3.115+5.405*k])
  }
}

function service(m:Masonry){
  m.box(brick,-12.53,-1.61,-3.45,18.17,11.03,4.03)
  m.box(brick,-12.31,-1.34,-7.74,12.39,6.18,5.81)
  m.box(0xb7b8ac,-12.31,4.84,-7.74,12.74,.25,6.04)
  m.box(sandstone,-12.13,-1.09,-14.36,4.07,4.56,7.93)
  m.roof(copper,-12.13,3.47,-14.36,4.33,1.16,8.17,.02,6.59)
  m.frame(-12.13,-18.33,Math.PI,()=>entry(m,0,-.48,.115,1.97,2.93,zincDoor))
  m.frame(-12.53,-5.47,Math.PI,()=>casements(m,18.16,4,false))
  m.roof(copper,-12.46,9.4,1.27,18.87,3.2,13.8,7.18,2.7)
  m.box(brick,-21.32,-1.5,7.8,4.35,10.98,8.31)
  m.roof(copper,-19.41,9.48,7.81,8.49,2.38,8.63,3.16,.03)
  m.frame(-23.495,7.8,-Math.PI/2,()=>casements(m,8.31,2))
  m.frame(-20.95,15.13,-Math.PI/2,()=>casements(m,5.78,1))
  m.frame(-21.65,-.69,-Math.PI/2,()=>casements(m,8.17,2))
  m.frame(21.25,13.12,Math.PI/2,()=>casements(m,10.27,2))
  fans(m,-11.06,4.99,-8.08,3)
  for(const x of [-12,-7.9]){
    m.drum(0xb8bcb7,x,12.68,7.6,.47,1.1,.46,12)
    m.drum(0xe2dfd1,x,13.78,7.6,.59,.12,.59,12)
  }
}

const zincDoor=0x687071

export function facultyClub(){
  const m=new Masonry()
  m.box(sandstone,.15,-1.58,9.79,42.2,2.85,16.78)
  m.box(brick,.15,1.27,9.79,42.2,8.08,16.78)
  m.box(ledge,.15,1.27,9.79,42.31,.154,16.88)
  m.box(brick,-2.62,-1.79,-1.53,6.06,11.13,6.47)
  m.box(0x888b81,-2.62,9.34,-1.53,6.15,.084,6.51)
  north(m)
  ballroomWing(m)
  service(m)
  terrace(m)
  const g=building(m,'Faculty Club',-60.74,-1468.57,.094)
  sign(g,front+4.52,1.97,18.23,.81,.39,['FACULTY','CLUB'])
  sign(g,front,4.69,18.907,2.16,.235,['M C M X X X I X'],'engraved')
  return g
}
