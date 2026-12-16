import { paint, type Ink, type Print } from '../shop/print'
import { pi } from '../shop/room'
import { random } from '../../data'
import { finish as f } from '../shop/light'
import { type Pub, iron, walnut, brass, storey } from './plan'

function letters(c:Ink,text:string,x:number,y:number,w:number,h:number,color:string,font='900 100px Arial'){
  c.save()
  c.font=font
  c.textAlign='center'
  c.textBaseline='alphabetic'
  const m=c.measureText(text)
  const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  c.translate(x,y)
  c.scale(w/m.width,h/height)
  c.fillStyle=color
  c.fillText(text,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
  c.restore()
}

function sign(top:string,bottom:string,bg:string,text:string,retro=false){
  return paint(288,126,c=>{
    c.fillStyle=bg
    c.fillRect(0,0,288,126)
    c.strokeStyle=text
    c.lineWidth=2
    c.strokeRect(6,6,276,114)
    letters(c,top,144,bottom?46:64,Math.min(top.length*28,245),bottom?47:56,text,retro?'bold 100px Georgia':'900 100px Arial')
    if(bottom)letters(c,bottom,144,93,Math.min(bottom.length*15,246),22,text)
  })
}

function neon(type:number){
  return paint(288,150,c=>{
    c.fillStyle='#1b1216'
    c.fillRect(0,0,288,150)
    c.lineWidth=4
    c.shadowBlur=13
    c.shadowColor=['#f61513','#007dea','#dc0e26'][type]
    c.strokeStyle=['#ff8572','#5defff','#ff544e'][type]
    c.beginPath()
    if(type===0){
      c.moveTo(24,32)
      c.bezierCurveTo(92,55,193,-9,264,15)
      c.quadraticCurveTo(235,67,264,116)
      c.bezierCurveTo(201,96,63,156,24,131)
      c.quadraticCurveTo(55,84,24,32)
    }else if(type===1)c.ellipse(144,75,126,59,0,0,2*pi)
    else c.roundRect(17,17,254,116,15)
    c.closePath()
    c.stroke()
    c.stroke()
    c.save()
    c.translate(144,75)
    if(!type)c.rotate(-.135)
    c.shadowBlur=10
    letters(c,['Miller','Lite','OUT-R-INN'][type],0,type===1?0:-18,[129,115,211][type],type===1?71:39,'#fffbe2',type===2?'bold 100px Georgia':'italic bold 100px Georgia')
    if(type!==1)letters(c,type===0?'HIGH LIFE':'EST. 1969',0,25,type===0?152:128,20,'#ffe4cd')
    c.restore()
  })
}

// Hand-set alumni marks are fictional. They follow the density and mix
// of silver marker and pen visible upstairs and on the back fence.
function etchings(seed:number){
  const rng=random(seed)
  return paint(544,336,c=>{
    const tags=['GO BUCKS','O-H!','I-O!','J + K','FRAMBES','No. 1','1969','THE OVAL','CBUS','4EVER','★','♡','M & A','SOUTH','NORTH','20 E','614']
    for(let i=0;i<143;i++){
      c.save()
      c.translate(18+rng()*508,12+rng()*310)
      c.rotate((rng()-.5)*.76)
      c.globalAlpha=.26+rng()*.47
      c.fillStyle=rng()<.44?'#241713':'#dcc8a2'
      c.font=(rng()<.5?'italic ':'')+(7+rng()*9)+'px '+(rng()<.42?'cursive':'serif')
      const txt=i%4===0?'CLASS OF ’'+String(87+i%39).slice(-2):tags[Math.floor(rng()*tags.length)]
      c.fillText(txt,0,0)
      c.strokeStyle=c.fillStyle
      if(i%7===0){
        c.beginPath()
        c.arc(8,-5,11+rng()*6,0,2*pi)
        c.stroke()
      }else if(i%5===1)c.fillRect(-2,3,29,.67)
      c.restore()
    }
  })
}

function match(){
  const rng=random(92)
  return paint(320,180,c=>{
    c.fillStyle='#193029'
    c.fillRect(0,0,320,180)
    for(let i=0;i<900;i++){
      c.fillStyle=['#ba1621','#eed5aa','#333338','#97212b'][i%4]
      c.fillRect(rng()*320,rng()*30,3,2)
    }
    for(let x=-20;x<330;x+=36){
      c.fillStyle=x%72>0?'#346933':'#397139'
      c.fillRect(x,29,36,139)
      c.fillStyle='#e7ffdd'
      c.fillRect(x,29,1,131)
      for(let j=0;j<5;j++)for(const y of [62,121])c.fillRect(x+7.2*j,y,1,5)
    }
    c.save()
    c.translate(160,92)
    c.rotate(-.18)
    let i=0
    for(const side of [-1,1])for(let j=-5;j<6;j++){
      const x=side*(Math.abs(j)>3?38:(i++%4?9:25)),y=j*9
      c.fillStyle='#1f2931'
      c.fillRect(x-4,y-3,9,7)
      c.fillStyle=side>0?'#ddd4bd':'#cf1e28'
      c.fillRect(x-4,y-8,8,8)
      c.fillStyle='#f4ecd1'
      c.fillRect(x-2,y-10,5,4)
    }
    c.restore()
    c.fillStyle='#151626'
    c.fillRect(0,144,320,36)
    c.fillStyle='#a81929'
    c.fillRect(0,144,105,36)
    letters(c,'HOME     21',52,162,82,14,'#ffffff')
    letters(c,'AWAY     10',162,162,79,14,'#ffffff')
    letters(c,'3RD   07:45',265,162,81,14,'#ffe384')
  })
}

function clock(){
  return paint(152,152,c=>{
    c.fillStyle='#d9c498'
    c.beginPath()
    c.arc(76,76,74,0,2*pi)
    c.fill()
    for(let i=0;i<12;i++){
      const a=i*pi/6
      letters(c,''+(i||12),76+58*Math.sin(a),76-58*Math.cos(a),i>=10||i===0?14:8,13,'#33232b','bold 100px Georgia')
    }
    c.translate(76,76)
    c.fillStyle='#3b251f'
    c.rotate(.9)
    c.fillRect(-2,-45,4,50)
    c.rotate(-2)
    c.fillRect(-3,-34,6,42)
  })
}

function bull(){
  return paint(256,256,c=>{
    for(let i=0;i<20;i++){
      const a=(i-.5)*pi/10-pi/2
      for(const [rad,dark,light] of [[124,'#161417','#161417'],[106,'#b61a27','#1f6441'],[99,'#221d20','#ecdfc5'],[62,'#ac1423','#195539'],[55,'#221d20','#ecdfc5']] as const){
        c.fillStyle=i%2?light:dark
        c.beginPath()
        c.moveTo(128,128)
        c.arc(128,128,rad,a,a+pi/10+.005)
        c.fill()
        c.strokeStyle='#cebfa788'
        c.stroke()
      }
      const u=a+pi/20
      letters(c,String([20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5][i]),128+115*Math.cos(u),128+115*Math.sin(u),11,10,'#eee7dc')
    }
    for(const rad of [10,5]){
      c.fillStyle=rad===10?'#136e40':'#ba2532'
      c.beginPath()
      c.arc(128,128,rad,0,2*pi)
      c.fill()
    }
  })
}

export class Art {
  house=sign('Out-R-Inn','20  E.  FRAMBES','#d3ac72','#311818',true)
  special=sign('MUG NITE','OUT-R-INN','#f5ad3e','#592027')
  service=sign('SERVICE AREA ONLY!','←  PARK ELSEWHERE!  →','#edddc8','#ac1423')
  carryout=sign('LAST CALL   2:10','LAST CARRYOUT   2:20','#ebd3ae','#24161a')
  patio=sign('BACK PATIO','OUT-R-INN','#57221c','#ffd599')
  stairs=sign('UPSTAIRS','DARTS   •   RESTROOMS','#40211b','#efdbbf')
  exit=sign('EXIT','','#8c0914','#fff9de')
  pool=sign('POOL ROOM','OUT-R-INN','#3d2b1e','#ffdc91')
  game=sign('GAME DAYS','START HERE','#801c26','#f4dfb3')
  darts=sign('DARTS','OUT-R-INN','#352021','#d7ad7e',true)
  rest=sign('RESTROOMS','','#754737','#f9eacc')
  tap=sign('Coors Light','','#cbb38f','#96332a',true)
  neon=[neon(0),neon(1),neon(2)]
  tv=match()
  clock=clock()
  dart=bull()
  tags=[etchings(193),etchings(23)]
  slate=paint(224,278,c=>{
    c.fillStyle='#151d21'
    c.fillRect(0,0,224,278)
    c.strokeStyle=c.shadowColor='#347eff'
    c.shadowBlur=7
    c.lineWidth=4
    c.strokeRect(5,5,214,268)
    letters(c,'OUT-R-INN',112,32,175,24,'#d4e8ff','bold 100px Georgia')
    letters(c,'ON  TAP',112,67,110,22,'#f3bc71')
    for(const [i,s] of ['Miller Lite','Lager','Pale Ale','Cider','Wheat'].entries()){
      letters(c,s,112,109+i*34,Math.min(s.length*14,146),19,'#c4dbe8','italic 100px Georgia')
    }
  })
}

export function plaque(r:Pub,art:Print,x:number,y:number,z:number,w:number,h:number,frame=walnut){
  r.box(x,y,z,w+.06,h+.06,.045,frame,f.timber)
  r.panel(art,x,y,z+.024,w,h)
}
export function tv(r:Pub,a:Art,x:number,y:number,z:number,w=1.18){
  // Keep the camera clear of the screen and its projecting lower bezel.
  if(y%storey-w*.28125<1.9)r.stop(x,z,w+.068,.13,y>storey?storey:0)
  r.box(x,y,z,w+.068,w*.5625+.068,.114,iron,f.polish)
  r.panel(a.tv,x,y,z+.06,w,w*.5625)
  r.box(x+.43*w,y-w*.281-.018,z+.059,.025,.008,.005,0x70f2a2,f.glow)
}
export function lampSign(r:Pub,a:Art,i:number,x:number,y:number,z:number,w=1.1){
  r.box(x,y,z,w+.039,w*.52+.05,.052,iron)
  r.panel(a.neon[i],x,y,z+.028,w,w*.52)
  r.halo(x,y,z+.05,w*1.37,w*.96,i===1?0x529fff:0xff5b43)
}
export function dial(r:Pub,face:Print,x:number,y:number,z:number,d:number){
  r.cyl(x,y,z,d*.52,.07,brass,f.brass).rotateX(pi/2)
  r.panel(face,x,y,z+.036,d,d)
}
