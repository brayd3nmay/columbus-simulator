import { door, type Palette, print, windowBay } from './glass'
import type { Front } from './mesh'

const stone=0xede1c9,cream=0xfff3db,wood=0x853e25,iron=0x221e23

// The 1920s terra-cotta facade runs across all three tenancies, with a fanlight
// and a blue floral archivolt behind the projecting black marquee.
// https://www.herr2ck.com/2026/10/agoraphobia.html
function terraCotta(f:Front,p:Palette){
  f.tile(-14.82,14.82,0,12.59,.036,p.ashlar,2.58,3.51)
  for(const [y,d,h] of [[5.28,.35,.10],[5.54,.29,.13],[10.27,.31,.10],[10.57,.62,.17],[11.98,.4,.14],[12.48,.33,.16]]){
    f.box(-14.86,14.86,y,y+h,d,stone)
  }
  const band=p.art(384,40,(c,w,h)=>{
    c.fillStyle='#ffecc9'
    c.fillRect(0,0,w,h)
    for(let i=0;i<12;i++){
      const x=16+i*32
      c.fillStyle='#233750'
      c.beginPath()
      c.arc(x,20,14,0,2*Math.PI)
      c.fill()
      c.fillStyle='#dbb257'
      c.fillRect(x-4,16,8,8)
    }
  })
  for(let j=-5;j<5;j++) f.face(2.96*j,2.96*(j+1),5.37,5.58,.365,band)
  for(let i=-30;i<=30;i++)f.box(i*.482-.095,i*.482+.095,10.4,10.58,.48,cream,.28)
  for(const s of [-1,1])for(const dx of [4.12,9.03,14.14]){
    const x=dx*s
    f.box(x-.20,x+.20,5.64,10.21,.14,stone)
    f.box(x-.26,x+.26,9.81,10.35,.38,stone)
    f.box(x-.35,x+.35,10.16,10.34,.49,cream)
  }
  for(const x of [-11.69,-6.3,6.3,11.69]){
    f.box(x-1.51,x+1.51,5.68,9.28,.104,cream)
    windowBay(f,x-1.26,x+1.26,5.72,9.03,p.pane,6,wood,-.28)
    for(let i=1;i<6;i++){
      const y=5.72+i*.54
      f.face(x-1.27,x+1.27,y,y+(i===4?.10:.033),.155,wood)
    }
  }
  const fan=p.art(448,352,(c,w,h)=>{
    const arch=(r:number,color:string)=>{
      c.fillStyle=color
      c.beginPath()
      c.moveTo(224-r,h)
      c.arc(224,225,r,Math.PI,2*Math.PI)
      c.lineTo(224+r,h)
      c.fill()
    }
    arch(223,'#927b65')
    arch(220,'#faf1de')
    arch(213,'#b1a088')
    arch(207,'#e8d7b6')
    for(let j=0;j<39;j++){
      const a=j*Math.PI/38
      const x=224+194*Math.cos(a),y=225-194*Math.sin(a)
      c.fillStyle='#2b4665'
      c.beginPath()
      c.arc(x,y,7,0,Math.PI*2)
      c.fill()
      c.fillStyle='#ecc35c'
      c.fillRect(x-2,y-2,4,4)
    }
    arch(181,'#362423')
    arch(164,'#1c2d42')
    c.clip()
    c.fillStyle='#8e4d30'
    for(let i=-7;i<=7;i++){
      c.fillRect(222+22*i,0,i%4===0?8:2,h)
      c.fillRect(0,225+24*i,w,i%4===0?7:2)
    }
    c.fillStyle='#582719'
    c.fillRect(0,200,w,12)
  })
  f.face(-3.46,3.46,5.54,10.35,.39,fan,.19)
  // Curved pediment with a raised escutcheon.
  for(let i=-12;i<12;i++){
    const l=i*.27,r=l+.27,y=12.49+1.15*(1-(i/12)**2),z=12.49+1.15*(1-((i+1)/12)**2)
    f.quad([l,12.40,.35],[r,12.40,.35],[r,z,.35],[l,y,.35],stone)
    f.quad([l,y-.05,.36],[r,z-.05,.36],[r,z+.15,.36],[l,y+.15,.36],cream)
  }
  const crest=p.art(128,160,(c,w,h)=>{
    for(const [r,color] of [[63,'#f9f1d8'],[54,'#bb9252'],[47,'#76311c']] as const){
      c.fillStyle=color
      c.beginPath()
      c.ellipse(w/2,h/2,r,1.22*r,0,0,Math.PI*2)
      c.fill()
    }
    print(c,'♫',64,82,64,76,'#edca77')
  })
  f.face(-.66,.66,12.35,14.02,.46,crest,.28)
}

export function newport(f:Front,p:Palette){
  terraCotta(f,p)
  f.box(-3.65,3.65,.02,3.38,.067,iron)
  for(const s of [-1,1]){
    const x=s*2.19
    windowBay(f,x-1.06,x+1.06,.3,2.9,p.pane,2,iron,-.4)
    f.box(x-.50,x+.50,.56,2.32,.166,0xae8d58)
    const poster=p.art(144,240,(c,w,h)=>{
      c.fillStyle=s===1?'#1e2f51':'#66182b'
      c.fillRect(0,0,w,h)
      for(let i=0;i<11;i++){
        c.fillStyle=i%2===0?'#f6ae56':'#1e1211'
        c.beginPath()
        c.arc(72,110,65-i*6,0,2*Math.PI)
        c.fill()
      }
      print(c,s>0?'LIVE':'MUSIC',72,26,118,27,'#fff5c8')
      print(c,'NEWPORT',72,200,117,26,'#fff5c8')
    })
    f.face(x-.46,x+.46,.61,2.27,.179,poster,1.22)
  }
  door(f,p,'1722','Newport',0x664033,1.92,p.pane)

  const plaque=p.art(288,352,(c,w,h)=>{
    c.fillStyle='#261b20'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#dbac80'
    for(const i of [7,11])c.strokeRect(i,i,w-2*i,h-2*i)
    print(c,'1722',144,38,53,19,'#ffefde')
    print(c,'Newport',144,129,238,76,'#f6cd97','italic bold 100px Georgia')
    print(c,'MUSIC   HALL',144,205,213,29,'#ffe2b3','bold 100px Georgia')
    c.fillStyle='#ba8150'
    c.fillRect(26,242,236,2)
    print(c,'COLUMBUS, OHIO',144,288,171,17,'#f0c8a2')
  })
  const side=(left:boolean)=>p.art(448,224,(c,w,h)=>{
    c.fillStyle='#fff6df'
    c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++){
      c.fillStyle='#c3b8a3'
      c.fillRect(0,28+45*i,w,2)
    }
    const lines=left?['NEWPORT','MUSIC HALL','N HIGH STREET']:['LIVE MUSIC','SINCE 1984','COLUMBUS OH']
    lines.forEach((line,i)=>print(c,line,224,62+50*i,line.length*28,38,'#18161b'))
  })
  const black=0x251f23
  f.box(-1.06,1.06,3.18,5.96,3.08,black)
  f.face(-1,1,3.24,5.90,3.095,plaque,1.19)
  for(const s of [-1,1]){
    const a=1.045*s,b=4.17*s
    const from=s>0?a:b,to=s>0?b:a
    const z=s>0?3.06:.62,d=s>0?.62:3.06
    f.quad([from,3.20,z],[to,3.20,d],[to,5.94,d],[from,5.94,z],black)
    f.quad([from,3.64,z+.02],[to,3.64,d+.02],[to,5.58,d+.02],[from,5.58,z+.02],side(s<0),.72)
    for(const y of [3.2,5.94])f.quad([a,y,.04],[b,y,.04],[b,y,.62],[a,y,3.06],black)
    f.quad([b,3.2,.04],[b,3.2,.62],[b,5.94,.62],[b,5.94,.04],black)
    for(let j=0;j<9;j++){
      const x=s*(.20+j*.40),y=3.185,l=2.82-Math.max(0,Math.abs(x)-1)*.78
      f.quad([x-.04,y,l-.074],[x+.04,y,l-.074],[x+.04,y,l+.074],[x-.04,y,l+.074],0xffc980,2.65)
    }
  }
}

export function neighbors(f:Front,p:Palette,big:boolean){
  const w=4.15
  for(const x of [-2.56,2.56]){
    windowBay(f,x-1.49,x+1.49,.12,3.81,big?p.sports:p.pane,3,iron,-.55)
    f.box(x-1.5,x+1.5,2.45,2.54,.18,iron,.139)
  }
  door(f,p,big?'1716':'1726',big?'BIG BAR':'Chipotle',iron,1.68,big?p.bar:p.pane)
  const label=p.art(512,112,(c,w,h)=>{
    if(big){
      c.fillStyle='#271617'
      c.fillRect(0,0,w,h)
      print(c,'BIG BAR',w/2,40,343,61,'#ed3c27','bold 100px Arial','#f9ccb3')
      print(c,'&   G R I L L',w/2,91,197,16,'#f7d7b8')
    }else print(c,'Chipotle',w/2,h/2,411,98,'#89542d','bold italic 100px Georgia','#4e2a12')
  })
  f.face(-2.55,2.55,4.02,5.11,.19,label,.95)
  f.box(-w,w,3.83,3.94,.24,stone,.16)
}
