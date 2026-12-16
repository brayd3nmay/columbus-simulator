import { AdditiveBlending, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { finish as f } from '../shop/light'
import { mapOf, paint } from '../shop/print'
import { type Taproom, iron, milk, walnut } from './plan'

// Centre lines for the individual tubes, in a 6 × 8 grid.
const letters:Record<string,string> = {
  A:'08 30 68|16 56', C:'61 50 10 01 07 18 58 67', D:'08 00 40 62 66 48 18',
  G:'61 50 10 01 07 18 58 67 64 34', E:'60 10 18 68|04 54', H:'00 08|04 64|60 68', I:'10 50|30 38|18 58',
  K:'10 18|60 14 68', L:'00 08 68', M:'08 00 34 60 68', N:'08 00 68 60',
  O:'10 50 61 67 58 18 07 01 10', R:'08 00 50 61 63 54 04|24 68',
  S:'61 50 10 01 03 14 54 65 67 58 18 07', T:'00 60|30 38',
  W:'00 18 34 58 60', Y:'00 34 60|34 38',
}

export function neon(r:Taproom, text:string, x:number,y:number,z:number, w:number,h:number) {
  const width = 9*text.length-3
  const texture=mapOf(paint(16*(width+18),432,c=>{
    c.translate(8*(width+18),216)
    c.lineJoin=c.lineCap='round'
    for(const [i,char] of [...text].entries()){
      if(char===' ')continue
      const lit = text!=='SYCAMORE LODGE'||i>=4&&i<8
      c.beginPath()
      for(const path of letters[char].split('|')){
        path.split(' ').forEach((point,j)=>{
          const px=(i*9+Number(point[0])-width/2)*16,py=(Number(point[1])-4)*16
          if(j)c.lineTo(px,py)
          else c.moveTo(px,py)
        })
      }
      c.shadowColor='#ff1600'
      if(lit)for(const blur of [104,55,26,13]){
        c.shadowBlur=blur
        c.lineWidth=13
        c.strokeStyle='#ff1600c9'
        c.stroke()
      }
      c.shadowBlur=0
      c.strokeStyle=lit?'#ffab42':'#9a867842'
      c.lineWidth=8
      c.stroke()
      if(lit){
        c.strokeStyle='#fffcc9'
        c.lineWidth=4
        c.stroke()
      }
    }
  }))
  // One alpha-blended sheet includes the soft falloff and the glass tubing.
  const sheet=new Mesh(new PlaneGeometry(),new MeshBasicMaterial({
    map:texture, transparent:true,depthWrite:false, blending:AdditiveBlending
  }))
  const pose=r.transform(x,y,z,w*(width+18)/width,h*3.375,1)
  sheet.position.copy(pose.position)
  sheet.quaternion.copy(pose.quaternion)
  sheet.scale.copy(pose.scale)
  r.scene.add(sheet)
  for(const s of [-1,1])r.box(x,y+s*h*.34,z-.026,w*1.01,.011,.012,iron)
}

export function board(r:Taproom,x:number, y:number, z:number, w:number, title:string, lines:string[]) {
  const h=w*.83
  r.box(x,y,z,w+.048,h+.048,.063,walnut,f.timber)
  r.box(x,y,z+.024,w+.014,h+.014,.024,milk)
  r.panel(paint(384,318,c=>{
    c.fillStyle='#1c1b20'
    c.fillRect(0,0,384,318)
    c.textAlign='center'
    c.fillStyle='#ffc983'
    c.font='italic bold 35px Georgia'
    c.fillText(title,192,48,339)
    c.fillStyle='#e1d8bc'
    c.fillRect(24,66,336,2)
    c.fillRect(24,296,336,2)
    c.font='600 19px Menlo, monospace'
    for(const [i,name] of lines.entries()){
      c.fillStyle='#eedfc8'
      c.fillText(name,192,101+i*33,331)
    }
  }),x,y,z+.037,w,h)
}

export function sign(r:Taproom,x:number,y:number,z:number,w:number,h:number,label:string,bg='#282523',fg='#ffeed7') {
  r.panel(paint(512,112,c=>{
    c.fillStyle=bg
    c.fillRect(0,0,512,112)
    c.fillStyle=fg
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='bold 72px Arial'
    c.fillText(label,256,59,476)
  }),x,y,z,w,h)
}

/** A pair of original two-colour city prints in oak mounts. */
export function prints(){
  return ['COLUMBUS','THIRTEENTH'].map((title,index)=>paint(288,368,c=>{
    const ink=index?'#24534d':'#613039'
    const accent=index?'#ebb158':'#d36936'
    c.fillStyle='#e9d3ab'
    c.fillRect(0,0,288,368)
    c.fillStyle=ink
    c.fillRect(13,13,262,271)
    c.fillStyle=accent
    c.beginPath()
    c.arc(144,132,99,0,Math.PI*2)
    c.fill()
    c.fillStyle=ink
    if(index){
      for(const x of [80,204]){
        c.fillRect(x-4,87,8,192)
        c.fillRect(x-22,139,44,4)
        c.fillRect(x-18,126,36,3)
        c.lineWidth=2
        c.strokeStyle=ink
        for(const y of [121,132]){
          c.beginPath()
          c.moveTo(47,y)
          c.quadraticCurveTo(133,y+52,241,y)
          c.stroke()
        }
      }
      for(const side of [-1,1]){
        c.save()
        c.translate(144,266)
        c.scale(side,1)
        c.beginPath()
        c.moveTo(0,0)
        c.lineTo(0,-36)
        c.lineTo(113,-78)
        c.lineTo(113,0)
        c.fill()
        c.restore()
      }
    }else{
      const heights=[67,97,123,161,131,176,99,114,73,87]
      heights.forEach((h,i)=>{
        const x=24+i*24
        c.fillStyle=ink
        c.fillRect(x,251-h,25,h)
        c.fillRect(x+3,242-h,19,19)
        c.fillStyle='#fdd290'
        for(let j=0;j<7;j++)for(let k=0;k<3;k++)if((i+j*5+k*3)%4===1)c.fillRect(x+4+k*7,258-h+j*9,3,4)
      })
      c.strokeStyle=accent
      c.lineWidth=5
      c.beginPath()
      c.arc(144,385,173,Math.PI*1.28,Math.PI*1.72)
      c.stroke()
    }
    c.fillStyle=ink
    c.font='900 35px Georgia'
    c.textAlign='center'
    c.fillText(title,144,328,249)
    c.font='600 12px Arial'
    c.fillText('O   H   I   O',144,350)
  }))
}
