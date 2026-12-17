import {
  DoubleSide, InstancedMesh, MeshBasicMaterial, PlaneGeometry, type Object3D,
} from 'three'
import { mapOf, paint } from '../shop/print'
import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'

const chrome=0x9da7b4, base=0x38373a, white=0xf4f3f2
const sides=[-1,1]

/** Thin molded red chair backs. A punched lattice in one instanced surface
 * preserves the open pattern without a mesh for every individual strut. */
function lattice(r:Room,poses:Object3D[]) {
  const map=mapOf(paint(192,156,c => {
    const fill=c.createLinearGradient(0,0,0,156)
    fill.addColorStop(0,'#f24435')
    fill.addColorStop(.73,'#b0121b')
    fill.addColorStop(1,'#700f16')
    c.strokeStyle=fill
    c.lineWidth=7
    c.beginPath()
    c.roundRect(4,4,184,148,19)
    c.stroke()
    c.clip()
    c.lineWidth=4.3
    for(let j=0;j<3;j++)for(let i=0;i<7;i++){
      c.beginPath()
      c.moveTo(i*33-11,160)
      c.lineTo((j===1?6-i:i)*31+Math.cos(i*9+j*3)*47,57)
      c.lineTo((j===0?6-i:i)*31-12,-3)
      c.stroke()
    }
  }))
  const g=new PlaneGeometry(1,1,8,2), p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.057*p.getX(i)**2/.25)
  const chairs=new InstancedMesh(g,new MeshBasicMaterial({map,alphaTest:.38,side:DoubleSide}),poses.length)
  poses.forEach((pose,i)=>{ pose.updateMatrix(); chairs.setMatrixAt(i,pose.matrix) })
  r.scene.add(chairs)
}

function lunch(r:Room,x:number,z:number,h:number,yaw:number) {
  r.frame(x,z,yaw,() => {
    r.box(0,h+.012,0,.402,.022,.286,0x9e3440)
    r.box(-.047,h+.026,0,.247,.009,.226,0xebe5d7)
    r.box(-.047,h+.055,0,.161,.043,.103,0xc47832)
    r.box(-.047,h+.082,0,.148,.019,.117,0x819644)
    r.box(-.047,h+.101,0,.161,.023,.108,0xe3a854)
    r.taper(.133,h+.097,.023,.048,.155,0xf8eee0).rotateX(pi)
    r.cyl(.133,h+.173,.023,.053,.012,white)
    r.cyl(.142,h+.218,.038,.0043,.101,0xb92934)
  })
}

export function seating(r: Room) {
  const backs:Object3D[]=[]
  function chair(x:number,z:number,yaw:number,high:boolean,occupied:boolean,red=false) {
    const h=high?.759:.463
    r.frame(x,z,yaw,() => {
      const tint=red?0xbc1723:high?0x885942:0x785443
      r.box(0,h-.022,0,.434,.044,.414,tint,red?f.polish:f.timber)
      if(red){
        const p=r.transform(0,h+.156,-.209,.425,.353,1)
        p.rotateX(-.176)
        backs.push(p)
      } else {
        r.box(0,h+.161,-.21,.428,.367,.029,tint,f.timber).rotateX(-.138)
        for(const s of sides)r.box(s*.192,h+.168,-.192,.049,.357,.03,tint,f.timber).rotateX(-.136)
      }
      for(const s of sides) {
        const u=s*.203
        r.rod(u,.015,-.245,u,.015,.235,.011,chrome,f.brass)
        r.rod(u,.015,-.245,u*.91,h-.041,-.178,.011,chrome,f.brass)
        r.rod(u,.015,.235,u*.91,h-.038,.114,.011,chrome,f.brass)
      }
      if(high)r.rod(-.197,.26,.191,.197,.26,.191,.014,chrome,f.brass)
      r.block(0,0,.432,.476)
      if(occupied)r.guest(0,-.021,.034,h)
    })
  }

  function charging(x:number,z:number,n:number) {
    const w=n*.731+.38
    r.frame(x,z,0,() => {
      r.block(0,0,w,1.057)
      r.box(0,1.065,0,w,.093,1.057,white,f.polish)
      r.box(0,.533,0,w-.11,1.067,.212,0x5b575a)
      r.box(0,1.201,0,w-.091,.179,.094,0xc1a894,f.timber)
      r.box(0,1.299,0,w-.1,.022,.102,0xe4d2c3)
      for(const s of sides) {
        r.box(s*(w/2-.064),.549,0,.128,1.087,1.057,white)
        r.box(s*(w/2-.068),.061,0,.14,.122,1.063,chrome,f.brass)
        for(let j=0;j<n;++j){
          const u=(j-(n-1)/2)*.731
          r.box(u,1.205,.049*s,.136,.081,.019,chrome,f.brass)
          r.box(u,1.205,.059*s,.108,.056,.01,white,f.glow)
          for(const a of sides)r.box(u+.024*a,1.205,.065*s,.022,.007,.006,base)
          const occupied=n===7?(s>0?j===0||j===4||j===6:j===1||j===3):j===3||j===1&&s<0
          const yaw=s>0?pi:0
          chair(u,s*(.747+r.t.random()*.063),yaw+(r.t.random()-.5)*.13,true,occupied)
          if(occupied && j===0) {
            r.box(u,1.124,s*.277,.349,.023,.225,chrome,f.brass)
            r.box(u,1.233,s*.157,.349,.219,.014,base).rotateX(-s*.134)
            r.box(u,1.233,s*.166,.323,.187,.007,0x749eb3,f.glow).rotateX(-s*.134)
            for(let k=0;k<4;k++)r.box(u,1.137,s*(.201+.03*k),.301,.006,.021,base)
          } else if(occupied && j!==3) lunch(r,u,s*.272,1.112,yaw)
        }
      }
      r.mark(0,0,2.267,'Charging tables')
    })
  }
  charging(-1.377,1.562,7)
  charging(4.731,3.436,5)

  function table(x:number,z:number,red:boolean,occupied:boolean,square:boolean) {
    r.frame(x,z,0,() => {
      const w=square?.914:1.358
      r.block(0,0,w,.83)
      for(const s of (square?[0]:sides)){
        r.box(s*.39,.036,0,.425,.07,.583,0x6c6964,f.brass)
        r.cyl(s*.39,.381,0,.048,.686,chrome,f.brass)
      }
      r.box(0,.726,0,w,.058,.83,red?0xb89675:0xc4a081,f.timber)
      if(!red)r.box(0,.759,0,w,.014,.83,0xe0dfdc,f.polish)
      for(const s of sides) {
        const yaw=s>0?pi:0
        for(const u of square?[0]:[-.328,.328]) {
          const busy=occupied&&(s<0||u>=0)
          chair(u,s*(.638+r.t.random()*.051),yaw+(r.t.random()-.5)*.29,false,busy,red)
          if(busy)lunch(r,u,s*.18,red?.756:.767,yaw)
        }
      }
    })
  }
  for(const [i,x] of [-7.263,-4.31,-1.162,1.783,4.71,7.646].entries()){
    table(x,-5.89,i%2===0,i===1,i%2===0)
    table(x,12.41,i%3===0,i===4,i%3===0)
  }
  for(const [x,z,occupied] of [
    [-7.37,-2.42,0],[-7.37,1.26,0],[-7.37,7.31,0],[7.68,-2.23,0],[7.68,1.32,1],[7.68,6.547,0],
    [-4.48,-2.18,0],[-1.16,-2.18,1],[1.65,-2.18,0],[-4.48,5.832,0],[-1.46,5.832,1],[1.61,8.811,0],
    [-7.213,-12.65,1],[7.39,-12.85,0],
  ]) table(x,z,true,!!occupied,true)

  // A low banquette with an open slatted screen below the north soffit.
  r.box(0,1.014,-11.768,9,.727,.188,0x6c524d,f.knit)
  r.box(0,.664,-11.768,9,1.328,.112,0x74584a,f.timber)
  r.box(0,1.397,-11.768,9,.081,.246,0xe5d3bb)
  for(let i=-17;i<=17;++i)r.box(.249*i,2.23,-11.768,.061,1.602,.115,0xd5cabb)
  r.block(0,-11.768,9,1.095)
  for(const s of sides){
    r.box(0,.212,-11.768+s*.316,9,.424,.45,0x493e3d)
    r.box(0,.449,-11.768+s*.325,9,.082,.474,0xa84641,f.knit)
    r.box(0,.893,-11.768+s*.134,9,.807,.152,0x765750,f.knit)
    for(const i of [-1,0,1]){
      const x=i*2.73,z=-11.768+s*1.004
      r.box(x,.742,z,1.651,.056,.724,0xe3dcce)
      r.cyl(x,.352,z,.058,.731,chrome,f.brass)
      r.block(x,z,1.653,.725)
      for(const k of sides){
        const busy=s<0?i===0&&k<0:i===-1||i===1&&k>0
        chair(x+k*.398,z+s*.579,s>0?pi:0,false,busy)
        if(busy){
          r.guest(x+k*.398,-11.768+s*.397,s>0?0:pi,.483)
          lunch(r,x+k*.398,z,.77,0)
        }
      }
    }
  }
  lattice(r,backs)
}
