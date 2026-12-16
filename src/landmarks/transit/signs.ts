import { CanvasTexture, SRGBColorSpace } from 'three'
import { sites } from './sites'

const width=2048,height=1536
export type Rect=[number,number,number,number]
const area=(x:number,y:number,w:number,h:number):Rect=>[(x+1)/width,1-(y+h-1)/height,(x+w-1)/width,1-(y+1)/height]
export const nameplate=(index:number)=>area(index%4*512,Math.floor(index/4)*128,512,128)
export const poster=(index:number)=>area(index*320,1024,320,512)

// An original wayfinding atlas. Keep service information static and identify
// the street or campus landmark in place of unverified live departure times.
export function lettering() {
  const sheet=document.createElement('canvas')
  sheet.width=width*.75
  sheet.height=height*.75
  const c=sheet.getContext('2d')!
  c.scale(.75,.75)
  function rect(x:number,y:number,w:number,h:number,fill:string){
    c.fillStyle=fill
    c.fillRect(x,y,w,h)
  }
  function disk(x:number,y:number,r:number,fill:string){
    c.fillStyle=fill
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  function text(s:string,x:number,y:number,size:number,space:number,ink:string,bold=700){
    c.fillStyle=ink
    c.font=bold+' '+size+'px Arial, sans-serif'
    c.fillText(s,x,y,space)
  }
  function coach(x:number,y:number,size:number,ink:string,bg:string) {
    c.save()
    c.translate(x,y)
    c.scale(size,size)
    c.fillStyle=ink
    c.beginPath()
    c.roundRect(-28,-30,56,55,9)
    c.fill()
    rect(-22,-16,44,23,bg)
    rect(-14,-26,28,5,bg)
    for(const x of [-17,17]){
      disk(x,16,4,bg)
      rect(x-5,20,10,12,ink)
    }
    c.restore()
  }
  const red='#b42037',blue='#005b95',navy='#10283e',ivory='#f9f7ee'
  for(const [i,s] of sites.entries()){
    c.save()
    c.translate(i%4*512,Math.floor(i/4)*128)
    const campus=s.style==='campus', accent=campus?red:blue
    rect(0,0,512,128,navy)
    rect(0,0,104,128,accent)
    rect(0,122,512,6,campus?'#cf2444':'#00b6de')
    coach(52,47,.95,ivory,accent)
    c.textAlign='center'
    text(campus?'CABS':'BUS',52,107,27,92,ivory)
    c.textAlign='left'
    text(s.name,123,61,48,370,'#ffffff')
    text(s.street,124,99,25,365,'#aeddff',500)
    c.restore()
  }
  for(let i=0;i<6;i++){
    c.save()
    c.translate(i*320,1024)
    const campus=i%2===0,accent=campus?red:blue
    rect(0,0,320,512,ivory)
    if(i<=1){
      rect(0,0,320,84,accent)
      text(campus?'CAMPUS':'CITY BUS',21,58,42,285,ivory)
      // A street diagram with a stop pin and a colour-coded key.
      rect(14,98,292,266,'#fff')
      for(let j=0;j<42;j++)rect(19+j%6*48,102+Math.floor(j/6)*37,40,30,j%11===0?'#b4d7c0':'#dce3e3')
      rect(58,110,10,209,accent)
      rect(58,309,197,10,accent)
      rect(158,125,9,220,'#ec9d33')
      rect(27,234,257,9,'#297d9b')
      for(const [x,y] of [[63,163],[63,238],[63,314],[162,238],[162,314],[254,238],[254,314]]){
        disk(x,y,10,navy);disk(x,y,6,ivory)
      }
      disk(162,238,24,accent)
      coach(162,238,.49,ivory,accent)
      for(let j=0;j<3;j++){
        rect(18,385+j*31,34,14,[accent,'#ec9d33','#297d9b'][j])
        rect(64,386+j*31,204-18*j,5,'#56717d')
        rect(64,396+j*31,138+j*12,4,'#95adb1')
      }
      rect(0,483,320,29,navy)
    }else if(i<=3){
      rect(0,0,320,512,navy)
      disk(160,232,191,accent)
      disk(160,232,157,'#f7ab47')
      disk(160,232,124,'#f8eacc')
      disk(160,232,91,campus?'#ee5862':'#45c3c6')
      for(let j=0;j<16;j++){
        const h=(j*53)%130+26
        rect(j*21,373-h,21,h+36,navy)
        for(let k=0;k<h-18;k+=13)rect(j*21+8,385-h+k,6,6,'#ffd686')
      }
      rect(0,356,320,156,navy)
      c.textAlign='center'
      text(campus?'THE OVAL':'COLUMBUS',160,423,51,282,ivory)
      text(campus?'U N I V E R S I T Y   D I S T R I C T':'S C I O T O   M I L E',160,468,20,279,'#ffbc5c')
    }else{
      rect(0,0,320,512,accent)
      coach(160,165,3.2,ivory,accent)
      c.textAlign='center'
      text(campus?'CABS':'BUS',160,359,86,275,ivory)
      rect(0,401,320,111,navy)
      text(campus?'CAMPUS':'CITY STOP',160,474,43,270,ivory)
    }
    c.restore()
  }
  const atlas=new CanvasTexture(sheet)
  atlas.colorSpace=SRGBColorSpace
  atlas.anisotropy=4
  return atlas
}
