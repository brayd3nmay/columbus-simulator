import { paint, type Ink } from '../shop/print'

export type Food = 'sandwich' | 'bowl' | 'cone' | 'pizza' | 'smoothie' | 'nuts'
export type Stall = {
  name: string
  wordmark: string
  accent: string
  food: Food
  menu: string[]
}

function oval(c:Ink,x:number,y:number,w:number,h:number,fill:string,a=0) {
  c.beginPath()
  c.ellipse(x,y,w,h,a,0,Math.PI*2)
  c.fillStyle=fill
  c.fill()
}

function type(c: Ink, label: string, x: number, y: number, width: number, font: string, ink: string, stroke = '') {
  c.font=font
  c.textAlign='center'
  c.textBaseline='middle'
  if(stroke){
    c.strokeStyle=stroke
    c.lineWidth=6
    c.lineJoin='round'
    c.strokeText(label,x,y,width)
  }
  c.fillStyle=ink
  c.fillText(label,x,y,width)
}

/** Original illuminated lettering and fascia panels. */
export function fascia(s: Stall) {
  const name=s.wordmark
  return paint(700,72,c => {
    c.scale(700/768,72/84)
    const bg=c.createLinearGradient(0,0,0,84)
    bg.addColorStop(0,'#3e393a')
    bg.addColorStop(.6,'#544f4b')
    bg.addColorStop(1,'#34302f')
    c.fillStyle=bg
    c.fillRect(0,0,768,84)
    c.shadowBlur=9
    c.shadowColor=s.accent
    if(name==='SUBWAY'){
      for(const x of [186,577]) {
        type(c,'SUB',x-82,46,155,'italic 1000 69px Arial','#f4ffed','#27372b')
        type(c,'WAY',x+73,46,155,'italic 1000 69px Arial','#fbe729','#27372b')
      }
    } else if(name==='Fame’s'){
      for(const [i,text] of ['INDIAN CUISINE','HAMBURGERS','GRILLED SUBS','BREAKFAST'].entries()){
        const x=[72,217,551,696][i]
        c.fillStyle='#fff9ec'
        c.fillRect(x-66,23,132,38)
        type(c,text,x,44,123,'bold 20px Georgia','#923132')
      }
      oval(c,384,42,89,38,'#f9f9fe')
      type(c,name,384,38,132,'italic bold 44px Georgia','#ad2133')
      type(c,'D I N E R',384,64,96,'bold 14px Arial','#372a32')
    } else if(name==='MYKONOS GYROS'){
      c.shadowBlur=20
      c.shadowColor='#217ffb'
      for(const y of [11,73]){
        c.fillStyle='#439bff'
        c.fillRect(51,y,666,3)
      }
      for(const x of [67,698])type(c,'Ω',x,46,38,'bold 44px Georgia','#9edfff')
      type(c,name,422,45,487,'bold 53px Arial','#121e4f','#388aff')
    } else if(name==='Chicken ’n Eggs'){
      c.shadowColor='#fba700'
      oval(c,86,45,20,27,'#fdf7eb',.13)
      oval(c,81,31,12,8,'#c52529')
      type(c,name,358,47,465,'bold 62px Arial','#ffed68','#990f23')
      for(const [i,line] of ['HOME OF THE','CHICKEN','BASKET'].entries()) type(c,line,680,21+i*22,126,'bold 19px Georgia','#fff09b','#a22120')
    } else if(name==='CHARLEYS'){
      type(c,name,293,44,390,'italic 900 59px Arial','#fffaf2','#ae1b24')
      type(c,'PHILLY STEAKS',596,44,185,'bold 28px Arial','#fff7ef')
    } else if(name==='JET’S PIZZA'){
      c.fillStyle='#09543b'
      c.fillRect(0,0,768,84)
      type(c,name,384,45,496,'italic 1000 69px Arial','#fffef2','#c32123')
    } else if(name==='Velvet'){
      type(c,'C A F É',159,48,130,'bold 32px Georgia','#ffecd5')
      type(c,name,369,44,256,'italic bold 75px Georgia','#fffef5','#b80f29')
      type(c,'ICE CREAM',610,48,186,'bold 29px Georgia','#ffecd5')
    } else {
      c.fillStyle=s.accent
      c.fillRect(0,0,768,84)
      c.fillStyle='#ffffff83'
      c.fillRect(17,7,734,1.7)
      c.fillRect(17,76,734,1.7)
      c.shadowColor='#26111194'
      type(c,name,384,47,629,/Siam|JD/.test(name)?'italic bold 61px Georgia':'bold 54px Arial','#fff7e3')
    }
  })
}

function dish(c: Ink, food: Food, variant: number) {
  c.save()
  oval(c,2,28,58,14,'#00000032')
  if (food==='cone'||food==='smoothie') {
    const flavors=['#d87381','#fad588','#88b66b','#9b5428']
    for(let i=0;i<3;++i){
      const x=(i-1)*37, tint=flavors[(i+variant)%4]
      c.fillStyle=food==='cone'?'#e7a561':tint
      c.beginPath()
      c.moveTo(x-16,-13)
      c.lineTo(x+16,-13)
      c.lineTo(x+(food==='cone'?3:12),36)
      c.lineTo(x-(food==='cone'?3:12),36)
      c.fill()
      oval(c,x,-15,16,food==='cone'?17:6,tint)
      if(food==='cone')oval(c,x-4,-29,15,12,flavors[(i+1+variant)%4])
      else{
        c.fillStyle='#fff5df'
        c.fillRect(x-9,-38,3,24)
        oval(c,x+4,-18,12,3,'#fff2b8',-.4)
      }
    }
  } else if(food==='sandwich'){
    c.rotate(-.17)
    for(const [i,tint] of ['#ddb369','#853a20','#b92f16','#9eab37','#ffcb48','#fbcc7c'].entries()){
      oval(c,0,20-i*8,56-2*Math.sin(i),i===5?16:9,tint)
      if(i===5)for(const x of [-36,-12,12,36])oval(c,x,-24,2,7,'#de9248',.62)
    }
  } else {
    oval(c,0,5,55,35,'#e8daca')
    oval(c,0,0,53,34,'#fffbef')
    oval(c,0,0,46,29,food==='pizza'?'#f3b33a':'#cc7039')
    const toppings = food==='pizza'?['#b52f15','#d2431c','#efd580']:food==='nuts'?['#81441d','#f1a056','#c38341']:['#f0bd6a','#9ac443','#c3411d','#ffecb8']
    for(let i=0;i<38;i++){
      const a=i*2.396, rad=Math.sqrt(i)
      oval(c,Math.sin(a)*6.7*rad,Math.cos(a)*4.2*rad,6,food==='pizza'?4.2:3.1,toppings[(i+variant)%toppings.length],Math.sin(i*5))
    }
  }
  c.restore()
}

export function menu(s: Stall) {
  return paint(672,110,c => {
    c.scale(672/720,110/138)
    const dark=/Fame|Siam|JD|MYKONOS|SUBWAY/.test(s.wordmark)
    c.fillStyle=dark?'#221e1f':'#f4ede1'
    c.fillRect(0,0,720,138)
    c.fillStyle=s.accent
    c.fillRect(0,0,720,8)
    for(let i=0;i<4;i++){
      const x=i*180
      c.fillStyle=dark?'#aba49b':'#bcb2aa'
      c.fillRect(x,15,2,118)
      const fg=dark?'#fffbee':'#342c2b'
      c.fillStyle=s.accent
      c.fillRect(x+2,8,178,22)
      type(c,s.menu[i].toUpperCase(),x+90,18,164,'bold 17px Arial','#fff9ef')
      if(i===1||i===2){
        c.save()
        c.translate(x+91,80)
        c.rotate((i-1.5)*.432)
        c.scale(1.17,.974)
        dish(c,s.food,i)
        c.restore()
      } else {
        for(let k=0;k<4;k++){
          const v=46+k*24
          c.fillStyle=dark?'#ded7ba57':'#49272e69'
          c.fillRect(x+12,v+11,156,1)
          type(c,(k+1).toString().padStart(2,'0'),x+21,v,22,'bold 12px Arial',dark?'#ffc47c':s.accent)
          type(c,s.menu[(i+k)%4],x+100,v,128,k===0?'bold 17px Arial':'15px Arial',fg)
        }
      }
    }
  })
}

export function drinks() {
  return paint(160,270,c => {
    c.fillStyle='#1c252e'
    c.fillRect(0,0,160,270)
    for(let j=0;j<5;j++){
      const y=j*53+6
      c.fillStyle='#c6d6df'
      c.fillRect(0,y+41,160,4)
      for(let i=0;i<9;i++){
        const x=i*17+5, tint=['#9edcf9','#cc2426','#1fa14b','#ee892a','#155eb8'][(j+Math.floor(i/4))%5]
        c.fillStyle=j%2?'#342327':'#95b4cc'
        c.fillRect(x+3,y+2,7,14)
        c.fillRect(x,y+9,13,31)
        c.fillStyle=tint
        c.fillRect(x+2,y,9,5)
        c.fillRect(x,y+15,13,18)
        c.fillStyle='#fcf8ecb8'
        c.fillRect(x+1,y+19,10,4)
        c.fillRect(x+1,y+10,2,27)
      }
    }
    const g=c.createLinearGradient(0,0,160,47)
    g.addColorStop(.12,'#edf6ff43')
    g.addColorStop(.45,'#edf6ff00')
    g.addColorStop(.86,'#cde9f931')
    c.fillStyle=g
    c.fillRect(0,0,160,270)
  })
}

export function shopLabel(title: string, tint: string) {
  return paint(520,72,c => {
    c.fillStyle='#f4f0e8'
    c.fillRect(0,0,520,72)
    if (title==='Heroes & Games') {
      c.beginPath()
      for(let i=0;i<48;++i){
        const a=i*Math.PI/24
        c.lineTo(260+(i%2?117:165)*Math.cos(a),36+(i%2?23:36)*Math.sin(a))
      }
      c.fillStyle='#73ac54'
      c.fill()
      type(c,title,260,38,360,'italic 900 41px Arial','#b353b4','#211832')
    } else type(c,title,260,39,461,'bold 41px Georgia',tint)
  })
}
