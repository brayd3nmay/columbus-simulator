import { print } from '../campusShops/glass'
import { type Shop, dark, steel, cream, scarlet, bold, book, script, ivory, fill, black } from './shop'

// The single-story common parapet immediately beside Newport Music Hall.
export function row(s:Shop){
  const {v,l,r,p,h,mid}=s
  const waffle=v.name==='Waffle House',dunkin=v.name.startsWith('Dunkin')
  s.wall(p.brick)
  s.bay(l+.18,-.93,.151,2.526,p.bakery,3,steel,-.836)
  s.bay(.966,r-.226,.145,2.526,p.bakery,3,steel,-.828)
  s.entry(1.566,dark,p.bakery)
  const n=waffle?3:2
  for(let i=0;i<n;i++){
    const a=l+i*s.w/n,b=l+(i+1)*s.w/n
    s.awning(a+.048,b-.048,2.854,2.556,1.03,dark,.096)
    s.box(a+.04,a+.134,.087,2.765,.23,0x835640)
  }
  if(waffle){
    const letters=s.mark('W A F F L E   H O U S E','#ffdb29',bold,undefined,black)
    s.face(mid-3.702,mid+3.702,2.818,h-.062,.156,letters,.983)
    for(let i=-2;i<=2;i++){
      const x=mid+i*1.58
      s.box(x-.032,x+.032,h-.076,h-.015,.53,dark)
      s.box(x-.099,x+.099,h-.103,h-.056,.558,dark,.442)
      s.face(x-.058,x+.058,h-.147,h-.10,.545,0xffdb84,2.119)
    }
    s.face(-1.997,-1.161,1.837,2.18,.153,p.open,1.32)
  }else if(dunkin){
    const sign=s.art(313,61,(c,w,h)=>{
      print(c,'DUNKIN',w/2-6,h/2,w-36,47,'#ff7e21',bold,cream)
      print(c,'’',w-16,16,14,19,'#ff276b',bold)
    })
    s.face(-1.603,1.603,2.799,h-.017,.143,sign,.987)
    s.face(l+.48,-1.198,.48,.63,.18,0xff4f21,.921)
    s.face(1.198,r-.324,.48,.63,.18,0xd62563,.918)
  }else{
    const title=s.art(318,86,(c,w)=>{
      print(c,'F A S T  •  F I R E ’ D',w*.5,13,137,13,cream)
      print(c,'BLAZE',78,53,137,52,cream,'italic 900 100px Arial')
      print(c,'PIZZA',241,53,131,52,cream,'italic 900 100px Arial')
      c.beginPath();c.ellipse(161,53,17,24,0,0,Math.PI*2)
      c.fillStyle='#fe281b';c.fill()
      print(c,'♦',161,56,16,28,'#ffce83')
    })
    s.face(mid-2.273,mid+2.273,2.727,h+.03,.197,title,1.31)
    s.face(l+.193,r-.194,.048,.127,.176,0xd85b27)
  }
}

// https://gobuckeyes.com/ and the Lantern's October 2021 photographs
// of Clothing Underground. The window displays use drawn goods only.
export function apparel(s:Shop){
  const {l,r,p,h}=s
  const team=s.v.name==='Ohio State Team Shop'
  s.wall(team?p.tan:p.brick)
  const display=s.art(326,174,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#1a222d');grad.addColorStop(.43,'#9f775a');grad.addColorStop(.86,'#373140')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
      const x=28+i*55
      c.fillStyle='#f8d8a3';c.fillRect(x-10,8,20,3)
      c.fillStyle='#393436';c.fillRect(x-1,24,2,18)
      c.fillStyle=['#ab132a','#cdcdca','#272123','#821628','#c42b3b','#ded7ce'][i]
      c.beginPath();c.moveTo(x-9,39);c.lineTo(x+9,39);c.lineTo(x+26,48);c.lineTo(x+24,63)
      c.lineTo(x+15,59);c.lineTo(x+15,102);c.lineTo(x-15,102);c.lineTo(x-15,59)
      c.lineTo(x-24,63);c.lineTo(x-26,48);c.closePath();c.fill()
      print(c,['7','23','24','12','15','33'][i],x,65,18,24,i===1||i===5?'#751629':cream)
      for(let j=0;j<6;j++){
        c.fillStyle=['#63535b','#811429','#c0af9e'][(i+j)%3];c.fillRect(x-19,143-5*j,37,4)
      }
    }
    c.fillStyle='#171823';c.fillRect(0,148,w,7)
    c.fillStyle='#494e6542';c.fillRect(0,0,w,h)
  })
  s.entry(1.72,dark,p.pane)
  for(const [a,b] of [[l+.42,-1.38],[1.38,r-.42]]){
    s.bay(a,b,.284,3.361,p.pane,3,dark,-.51)
    s.face(a+.084,b-.08,.39,3.254,.118,display,-.88)
  }
  if(team){
    const banner=s.art(157,216,(c,w,h)=>{
      fill(c,w,h,'#c51e32')
      for(let i=0;i<7;i++){
        const x=i*24+3
        c.beginPath();c.arc(x,181,8,0,2*Math.PI);c.fillStyle='#241924';c.fill()
        c.strokeStyle='#241924';c.lineWidth=6
        c.beginPath();c.moveTo(x-14,162);c.lineTo(x,195);c.lineTo(x+14,156);c.stroke()
        c.fillRect(x-8,188,16,30)
      }
      print(c,'O',w/2,87,128,139,cream,bold,black)
      print(c,'OHIO STATE',w/2,88,147,34,cream,bold,'#8d1521')
    })
    for(const x of [-4.459,4.42]){
      s.face(x-1.53,x+1.53,.436,4.467,.19,banner,.861)
      for(const dir of [-1,1])s.box(x+dir*1.52-.045,x+dir*1.52+.045,.282,h-.03,.23,dark)
    }
    s.face(-1.23,1.23,2.674,4.367,.151,s.art(241,133,(c,w,h)=>{
      fill(c,w,h,'#b73142')
      print(c,'THE TEAM',w/2,35,223,49,cream)
      print(c,'SHOP',w/2,96,212,59,cream)
    }),.973)
  }else{
    const words=s.art(200,103,(c,w)=>{
      print(c,'CLOTHING',w*.5,28,161,28,cream)
      print(c,'UNDERGROUND',w*.5,68,188,27,cream)
      print(c,'C O L U M B U S',w*.5,92,114,9,cream)
    })
    s.face(-.742,.742,1.391,2.138,.195,words,.912)
    s.face(l+.778,l+2.086,1.623,2.133,.148,p.open,1.627)
    s.box(l,r,3.418,3.656,.179,0x774736)
    for(let x=l+1.836;x<r-.69;x+=3.17){
      s.bay(x-.721,x+.721,4.45,h-.819,p.pane,1,ivory,-.269)
      s.box(x-.717,x+.711,5.391,5.467,.164,ivory)
    }
  }
}

export function target(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.ashlar)
  s.entry(2.174,dark,p.pane)
  for(const [a,b] of [[l+.29,-1.58],[1.476,r-.38]]){
    s.bay(a,b,.176,3.478,p.pane,Math.ceil((b-a)/1.384),dark,-.54)
    s.box(a,b,2.63,2.702,.173,dark)
    s.box(a,b,.221,.672,.133,0xc41f2c,.104,.66)
  }
  const rings=s.art(131,131,(c,w,h)=>{
    for(const radius of [62,43,23]){
      c.beginPath();c.arc(w/2,h/2,radius,0,Math.PI*2)
      c.fillStyle=radius===43?'#fcf3ea':'#db0923';c.fill()
    }
  })
  s.box(-1.687,1.726,2.914,h,.197,0xbfb19a)
  s.canopy(-1.722,1.752,2.958,1.36)
  s.face(-.95,.95,h-2.055,h-.146,.25,rings,1.11)
  s.blade(r-.533,h-1.815,h-.259,.212,1.77,.101,rings,.972)
  s.box(r-.57,r-.49,h-1.109,h-1.036,.883,steel)
  s.face(l+1.12,l+6.29,3.759,4.531,.175,s.mark('pharmacy','#d40623',bold),.943)
  s.face(l+.421,l+1.136,3.742,4.588,.178,s.mark('✚',scarlet),1.006)
}

export function frank(s:Shop){
  const {p,l,r}=s
  s.wall(0x3d3130)
  s.entry(1.79,dark,p.bakery)
  s.bay(l+.517,-1.072,.223,2.83,p.bakery,3)
  s.bay(1.072,r-.223,.223,2.83,p.bakery,1)
  const mark=s.art(304,96,(c,w,h)=>{
    fill(c,w,h,'#ffd11f')
    print(c,'Dirty Frank’s',w/2,41,249,54,'#701922',script)
    c.fillStyle='#c82422';c.fillRect(71,71,180,20)
    print(c,'HOT DOG PALACE',161,81,165,14,cream)
  })
  s.box(l+.23,r-.23,2.898,4.016,.324,dark)
  s.face(l+.294,r-.296,2.946,3.953,.337,0xfad119,1.164)
  s.face(-2.112,1.153,2.945,3.952,.348,mark,1.097)
  s.sign(r-.588,3.345,3.981,1.919,mark,1.115)
  s.neon('OPEN',-1.858,1.929,1.119)
  for(let j=0;j<11;j++){
    const a=l+s.w*j/11
    s.face(a,a+s.w/11,.056,.205,.144,j%2?0xf1b827:0xc01f33,.622)
  }
}

export function brew(s:Shop){
  const {l,r,p}=s
  s.wall(p.brick)
  s.bay(l+.327,-.927,.65,2.681,p.bakery,3)
  s.bay(.926,r-.239,.654,2.683,p.pane,2,dark,-.626)
  s.entry(1.425)
  for(const [a,b] of [[l+.23,-1.471],[-1.312,1.306],[1.486,r-.143]]){
    s.awning(a,b,3.93,2.91,1.206,dark,.14)
  }
  const art=s.art(138,138,(c,w,h)=>{
    c.beginPath();c.arc(w*.5,h*.5,65,0,Math.PI*2);c.fillStyle='#111527';c.fill()
    c.strokeStyle='#f0ece4';c.lineWidth=4;c.stroke()
    c.beginPath();c.arc(69,69,38,0,Math.PI*2);c.fillStyle=cream;c.fill()
    print(c,'7',65,72,47,56,'#c4152b','italic 900 100px Arial')
    print(c,'7 BREW',69,21,63,14,cream)
    print(c,'COFFEE',69,117,57,12,cream)
  })
  s.quad([-.513,3.009,1.141],[.513,3.009,1.141],[.513,3.756,.334],[-.513,3.756,.334],art,.976)
  s.face(l+.625,-1.378,.184,.527,.19,s.mark('WALK THRU COFFEE',scarlet,bold,cream),.812)
  s.box(l+.21,-.927,.597,.682,.336,steel)
}

export function canes(s:Shop){
  const {l,r,p}=s
  s.wall(p.ashlar)
  s.entry(1.741,steel,p.bakery)
  s.bay(l+.492,-1.057,.669,2.793,p.bakery,3,steel)
  s.bay(1.058,r-.396,.669,2.793,p.bakery,1,steel)
  const mark=s.art(230,127,(c,w,h)=>{
    c.fillStyle='#b8212c';c.strokeStyle=black;c.lineWidth=7
    c.beginPath();c.ellipse(w/2,h/2,108,52,-.184,0,Math.PI*2);c.fill();c.stroke()
    c.translate(115,64);c.rotate(-.156)
    print(c,'RAISING',3,-36,79,11,'#ffd165')
    print(c,'Cane’s',0,1,179,54,cream,script,black)
    print(c,'CHICKEN FINGERS',0,39,152,11,'#ffc550')
  })
  s.face(-1.567,1.567,2.859,4.456,.173,mark,1.156)
  s.blade(l+.417,3.013,3.886,.258,1.832,.07,mark,1.107)
  s.box(l+.378,l+.45,3.436,3.5,.834,steel)
}

export function donatos(s:Shop){
  const {l,r,h,p}=s
  s.wall(p.brick)
  s.entry(1.818)
  s.bay(l+.303,-1.061,.524,2.842,p.sports,5)
  s.bay(1.097,r-.294,.53,2.842,p.bakery,2)
  s.awning(l+.29,-1.03,3.871,2.755,1.397,0xbc1f2a)
  s.awning(1.114,r-.173,3.87,2.764,1.379,0xbc1f2a)
  s.box(l,r,3.681,4.617,.198,dark)
  s.face(-2.216,1.986,3.814,4.514,.212,s.mark('DONATOS',cream,book),1.145)
  for(let i=0;i<4;i++)s.face(2.076,2.317,3.839+i*.161,3.94+i*.161,.215,0xd61829,1.05)
  for(let x=l+1.529;x<r-.753;x+=3.051)s.bay(x-1.026,x+1.026,5.078,h-.514,p.pane,2,dark,-.317)
  s.neon('PIZZA',-2.36,1.734,1.58)
}

export function dairy(s:Shop){
  const {l,r,h,p}=s
  s.wall(p.brick)
  s.entry(1.741,steel,p.bakery)
  for(const [a,b] of [[l+.332,-1.131],[1.087,r-.298]]){
    s.bay(a,b,.568,2.534,p.bakery,Math.ceil((b-a)/1.377),steel)
    s.box(a,b,.31,.449,.19,0x9f1c2c,.014,.581)
  }
  s.box(l,r,2.59,h,.215,0x962136,.01,.56)
  s.box(l,r,2.71,2.777,.223,ivory,.217,.866)
  s.face(-2.999,2.999,2.828,h-.06,.249,s.mark('UNITED DAIRY FARMERS',cream,book),1.129)
  s.canopy(-1.268,1.262,2.699,1.331)
  s.neon('OPEN',1.971,1.834,1.076)
}
