import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { paint, mapOf, type Ink } from '../shop/print'
import { type Taproom } from './plan'

const cream='#ffeed0', scarlet='#b62637', ink='#131c2a'

function text(c:Ink,value:string,x:number,y:number,size:number,color:string,w:number){
  c.font='900 '+size+'px Arial'
  c.fillStyle=color
  c.textAlign='center'
  c.fillText(value,x,y,w)
}

function bumper(c:Ink,brunch:boolean){
  c.fillStyle=brunch?'#076456':scarlet
  c.fillRect(0,0,416,234)
  c.lineWidth=2
  c.strokeStyle='#f6efd756'
  c.strokeRect(11,11,394,212)
  for(let i=0;i<13;i++){
    c.beginPath()
    c.arc(brunch?379:61,210,27+i*9,0,Math.PI*2)
    c.stroke()
  }
  c.translate(208,117)
  c.rotate(-.061)
  text(c,'E T H Y L   &   T A N K',0,-54,24,cream,341)
  c.fillStyle=cream
  c.fillRect(-171,-42,342,89)
  text(c,brunch?'BRUNCH':'GAME DAY',0,30,78,brunch?'#1c453c':scarlet,324)
  text(c,brunch?'Coffee  •  Pancakes  •  Tacos':'COLUMBUS   •   OHIO',0,79,22,cream,340)
}

// A silent, original field animation, shared by the two end screens.
function football(r:Taproom){
  const stadium=paint(416,234,c=>{
    c.fillStyle='#253545'
    c.fillRect(0,0,416,234)
    for(let i=0;i<930;i++){
      c.fillStyle=r.t.pick([cream,scarlet,'#cf8180','#5d85b8','#959aa1'])
      c.fillRect(r.t.random()*416,r.t.random()*33,3,2)
    }
    c.fillStyle=cream
    c.fillRect(0,35,416,8)
    for(let i=0;i<9;i++){
      c.fillStyle=i%2?'#508d4a':'#5c9958'
      c.fillRect(i*50,43,50,162)
    }
    for(let i=0;i<5;i++){
      const x=8+i*100
      c.fillStyle='#fafff2ca'
      c.fillRect(x,43,2,160)
      for(let j=1;j<=9;j++){
        c.fillRect(x+j*10,96,1,4)
        c.fillRect(x+j*10,146,1,4)
      }
      text(c,String(50-10*Math.abs(i-2)),x,187,17,cream,32)
    }
  })
  const output=paint(416,234,c=>c.drawImage(stadium,0,0))
  const c=output.getContext('2d')!
  const map=mapOf(output)
  map.generateMipmaps=false
  const material=new MeshBasicMaterial({map})
  const plane=new PlaneGeometry()
  let clock=0, last=-1
  const draw=(dt:number)=>{
    clock+=dt
    if(clock-last<.08)return
    last=clock
    const t=clock%10, play=Math.max(0,t-1.7)
    c.drawImage(stadium,0,0)
    c.fillStyle='#eae578'
    c.fillRect(303-play*7,43,3,160)
    for(let i=0;i<11;i++)for(const team of [-1,1]){
      const y=59+i*12+.38*play+Math.sin(play*2.7+i)*play*1.3
      const x=160+team*(12+Math.abs(i-5)*9)+play*(13+Math.abs(i-5)*.81)
      const step=Math.sin(play*11+i)*2
      c.fillStyle='#203a459e'
      c.fillRect(x-3,y-1,12,4)
      c.fillStyle=team>0?'#101e39':'#f2ece3'
      c.fillRect(x-3,y-5,2,5+step)
      c.fillRect(x+1,y-5,2,5-step)
      c.fillStyle=team>0?'#f9f7ec':'#e3233a'
      c.fillRect(x-4,y-12,8,8)
      c.fillStyle=team>0?'#2a4577':'#d4d1c9'
      c.beginPath()
      c.arc(x-1.3*team,y-13,3.5,0,Math.PI*2)
      c.fill()
    }
    c.fillStyle=ink
    c.fillRect(0,202,416,32)
    c.fillStyle=scarlet
    c.fillRect(0,202,138,32)
    c.fillRect(324,7,84,22)
    text(c,'COLUMBUS  24',69,225,18,'white',115)
    text(c,'VISITORS  17',205,225,18,'white',115)
    text(c,'4TH   1:'+String(59-Math.floor(clock)%60).padStart(2,'0'),339,225,18,cream,122)
    text(c,'FIELD',366,24,15,'white',74)
    map.needsUpdate=true
  }
  draw(0)
  r.animations.push(draw)
  return (x:number,y:number,z:number,w:number)=>{
    const picture=new Mesh(plane,material)
    picture.position.set(x,y,z)
    picture.scale.set(w,w*9/16,1)
    r.scene.add(picture)
  }
}

export function screenWall(r:Taproom,soccer:(x:number,y:number,z:number,w:number)=>void) {
  const field=football(r)
  for(let j=0;j<6;j++){
    const x=-4.913+j*1.425, w=1.224
    if(j===1||j===4){
      soccer(x,3.517,-.731,w)
      continue
    }
    r.box(x,3.517,-.731,w+.147,w*9/16+.15,.149,0x202125)
    r.box(x,3.141,-.651,.24,.019,.011,0x969693)
    if(j===0||j===3)field(x,3.517,-.643,w)
    else r.panel(paint(416,234,c=>bumper(c,j===2)),x,3.517,-.643,w,w*9/16)
  }
}
