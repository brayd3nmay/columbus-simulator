import { paint } from '../union/surfaces'

const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')

export function marquee(title:string,subtitle:string,color:number,index:number){
  return paint(576,142,c=>{
    const g=c.createLinearGradient(0,0,0,142)
    g.addColorStop(0,hex(color));g.addColorStop(.55,hex(color));g.addColorStop(1,'#12100d')
    c.fillStyle=g;c.fillRect(0,0,576,142)
    c.strokeStyle='#f8e4b2';c.lineWidth=2;c.strokeRect(7,7,562,128)
    c.fillStyle='#fff4db';c.textAlign='center'
    c.shadowColor='#fba233';c.shadowBlur=3
    c.font=index%2===0?'900 70px Arial, sans-serif':'italic 700 68px Georgia, serif'
    c.fillText(index%2===0?title.toUpperCase():title,288,82,532)
    c.font='bold 21px Arial, sans-serif'
    c.fillText(subtitle.toUpperCase(),288,115,420)
    c.fillRect(38,107,43,2);c.fillRect(495,107,43,2)
  })
}

export function hanging(text:string,color:number,index:number){
  return paint(212,184,c=>{
    c.fillStyle=hex(color);c.fillRect(0,0,212,184)
    c.fillStyle='#fff5d9';c.textAlign='center'
    c.strokeStyle='#ffebc9';c.lineWidth=3;c.strokeRect(6,6,200,172)
    c.font='bold 18px Arial';c.fillText('N  M',106,36)
    c.fillRect(36,30,32,1);c.fillRect(144,30,32,1)
    c.font='bold 46px Georgia'
    const words=text.toUpperCase().split(' ')
    c.fillText(words[0],106,words.length===1?110:86,174)
    c.fillText(words.slice(1).join(' '),106,132,174)
    c.font='bold 14px Arial';c.fillText('M A R K E T    •    '+String(index+1).padStart(2,'0'),106,161)
  })
}

export function blackboard(text:string,items:string[]){
  return paint(260,332,c=>{
    c.fillStyle='#1b2526';c.fillRect(0,0,260,332)
    c.strokeStyle='#fff4de';c.lineWidth=1;c.strokeRect(8,8,244,316)
    c.font='italic bold 34px Georgia'
    c.textAlign='center';c.fillStyle='#ffd995';c.fillText(text,130,50,219)
    c.fillRect(35,72,190,2)
    c.font='bold 20px Arial'
    items.forEach((v,i)=>{
      c.fillStyle='#fcf7e5'
      c.fillText(v,130,112+i*35,165)
      c.fillStyle='#e4d69a'
      for(const x of [29,226])c.fillRect(x,102+i*35,5,5)
    })
    c.font='italic 21px Georgia';c.textAlign='center';c.fillStyle='#ffd995'
    c.fillText('Market specials',130,301)
  })
}

export function priceTag(text:string) {
  return paint(128,72,c=>{
    c.fillStyle='#191d1b';c.fillRect(0,0,128,72)
    c.strokeStyle='#e7dec1';c.lineWidth=2;c.strokeRect(3,3,122,66)
    c.fillStyle='#fff4c9';c.font='bold italic 27px Georgia';c.textAlign='center'
    c.fillText(text,64,46,111)
  })
}
