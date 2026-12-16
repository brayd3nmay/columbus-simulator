import { band, brick, curtain, door, ivy, roof, single, steel, stone, tall, vent, window } from './atlas'
import { back, clay, cream, frame, iron, left, lintel, right, sides, slate, trim, type District, type Site } from './geometry'
import { glasshouse } from './plants'

function administration(s:Site) {
  s.outline(4.12)
  // Three-storey wings flank the lower, buff-coloured auditorium at the east.
  for(const side of sides) {
    const z=34.21*side
    s.block(-1,z,42.76,18.26,11.23,brick,4.11)
    s.block(21.48,z,3.64,9.24,11.23,brick,4.11)
    s.coping(-1,z,42.76,18.26,11.25)
    for(const k of sides){
      const f=s.face(3,z+k*9.13,k<0?back:0)
      s.windows(f,9,32.71,.895,2.14,3,3.39,tall,.881)
    }
    const sideDoor=s.face(23.36,z,right)
    s.windows(sideDoor,1,4.07,4.37,2.3,2,3.42,tall)
    s.portal(sideDoor,'',3.31,.08,.52)
    s.path(sideDoor,2.62,4.752)
    s.air(-15,z,13.34,6.24,3,1.13)
  }
  s.block(-15.934,.06,12.98,68.17,7.595,brick,4.118)
  s.block(-17.398,.03,10.14,69.56,13.273,brick,7.57)
  s.coping(-17.398,.03,10.14,69.56,13.275)
  s.block(11.6,-.331,26.91,20.74,6.872,stone,-1.262)
  s.block(-4.883,9.013,7.32,14.77,6.651,stone,-1.062)
  s.block(9.398,13.417,24.284,6.965,4.473,stone,-1.3)
  s.coping(11.6,-.33,26.91,20.74,6.933)
  const east=s.face(21.541,13.455,right)
  s.main.strip(east,0,.04,.193,7.103,4.071,door,2)
  s.path(east,5.431,8.09,.07)
  for(const k of sides)s.main.box(east,k*3.711,2,.19,.429,4.5,.928,cream)
  s.main.box(east,0,4.369,.314,7.85,.25,.93,cream)
  s.label(s.face(25.051,5.672,right),'AGRICULTURAL ADMINISTRATION',0,2.798,.043,7.626,.694)
  s.windows(s.face(-22.481,0,left),11,46.195,.871,2.21,3,3.65,tall,.85)
  for(const z of [-31.15,30.452]){
    s.block(-22.474,z,5.52,11.538,12.48,stone,-.98)
    const f=s.face(-25.248,z,left)
    s.main.strip(f,0,3.781,.064,6.251,7.228,curtain)
    s.portal(f,z>0?'2120 FYFFE ROAD':'',4.352,.659,.627)
    s.path(f,3.888,7.41)
    for(const k of sides){
      s.main.box(f,3.291*k,5.334,.119,.658,11.852,.658,cream)
      s.near.box(f,k*2.951,.44,1.794,.251,1.31,3.589,cream)
      for(let i=0;i<4;i++)s.shrub(f,k*(4.632+i*1.212),1.8,.673)
    }
  }
}

function engineering(s:Site) {
  s.outline(6.36)
  s.block(-18.58,41.891,58.39,28.786,8.78,brick,6.339)
  s.block(-26.01,-25.548,43.308,20.721,7.488,brick,6.345)
  s.block(-16.397,-10.09,23.126,12.838,7.493,brick,6.345)
  s.coping(-18.58,41.891,58.39,28.786,8.807)
  s.coping(1.469,-38.51,104.079,35.87,6.38)
  const front=s.face(-18.257,56.538)
  s.ribbon(front,56.995,4.704,1.27,.219)
  s.ribbon(s.face(-47.824,42,left),27.6,4.704,1.27,.225)
  s.ribbon(s.face(11.034,41.59,right),27.3,4.704,1.27,.116)
  s.windows(frame(front,-8.59,0),8,32.348,1.34,1.423,1,0,window,.885,.15)
  const doorBay=frame(front,18.99,0)
  s.main.box(doorBay,0,1.636,.246,14.7,3.982,.662,iron)
  s.portal(frame(doorBay,0,.491),'AGRICULTURAL ENGINEERING',7.23,.08,1.263)
  s.path(doorBay,5.669,7.82)
  for(let j=0;j<14;j++)s.shrub(front,1.447*j-16.733,1.988,.667+.13*Math.cos(j))
  for(const k of sides)s.main.box(doorBay,k*7,1.689,.86,.633,4.457,1.784,cream)
  const entry=s.face(-53.528,-1,left)
  s.ribbon(entry,59.361,3.664,1.242,.642)
  s.portal(s.face(-47.971,47.671,left),'',4.15,.026,2.245)
  s.sideDoor(s.face(-50.765,-37.182,left))
  s.ribbon(s.face(2.184,-56.612,back),93.784,3.169,1.187,.123)
  const service=s.face(27.554,-20.156)
  for(let i=-2;i<=2;i++){
    const f=frame(service,i*9.33,0)
    s.main.strip(f,0,-.217,0,4.217,4.541,vent)
    s.near.box(f,0,4.326,.476,4.591,.283,1.04,trim)
    for(const k of sides)s.near.box(f,2.183*k,2.266,.119,.214,4.488,.392,lintel)
  }
  for(const x of [-38,-21,-5,14]){
    s.air(x,-44,6.368,2.64,2.86,.83)
    if(x<0)s.air(x,-25,7.495,2.24,1.975,.77)
  }
  for(const x of [-37,-15])s.air(x,17,6.362,3.09,2.26,.82)
}

export function lane(d:District) {
  administration(d.parcel('admin'))
  engineering(d.parcel('engineering'))
}

function animal(s:Site) {
  s.outline(5.596)
  s.block(15.64,-3.615,13.135,57.25,8.992,brick,5.574)
  s.block(5.956,16.33,6.46,16.92,8.992,brick,5.588)
  s.block(-1.673,-19.907,21.398,24.751,6.867,brick,5.587)
  s.block(-11.632,15.029,13.863,14.927,7.142,brick,5.582)
  const f=s.face(22.196,-3.44,right)
  s.windows(frame(f,-3.725,0),8,44.628,1.673,2.183,2,3.832,window,.914)
  for(let i=0;i<8;i++){
    const x=i*5.578-23.25
    s.near.strip(f,x,.125,.079,2.671,.878,window)
    for(const k of sides)s.near.box(f,x+k*2.534,4.68,.149,.114,6.281,.256,cream)
  }
  s.windows(s.face(16.871,25.135),1,9.281,1.681,2.14,2,3.832)
  s.windows(s.face(-5.88,32.275),7,31.076,1.476,2.151)
  s.windows(s.face(-17.061,-14.019,left),6,33.077,1.376,2.173)
  s.windows(s.face(1.896,-32.265,back),8,36.9,1.178,2.103)
  const entry=s.face(22.968,-26.734,right)
  s.main.box(entry,0,6.975,1.061,5.281,4.445,2.294,lintel)
  s.near.strip(entry,0,5.081,2.244,4.933,3.826,stone)
  s.portal(entry,'',3.414,.982,2.186)
  s.path(entry,4.218,7.733)
  for(let i=0;i<9;i++)s.shrub(f,12.747-i*1.626,1.66,.83)
  for(let i=0;i<6;i++)s.shrub(f,-15.917-i*1.314,1.624,.744)
  s.sideDoor(s.face(-10.754,32.384))
  s.sideDoor(s.face(-10.722,-32.443,back))
  s.sideDoor(s.face(-17.244,-6.642,left))
  const south=s.face(19.674,25.164)
  s.portal(south,'',3.17,.307,1.11)
  s.path(south,3.046,6.106)
  s.label(entry,'ANIMAL SCIENCE',0,6.508,2.297,4.66,.598)
  s.air(-13.333,13.693,7.163,7.256,4.373,2.113)
  s.air(-9.64,-17.714,6.867)
  s.air(16.367,-17.327,9.014,3.558,2.368,.817)
}

function plumb(s:Site) {
  s.outline(5.108,stone)
  s.block(13.08,0,14.023,51.661,9.254,stone,5.079)
  s.block(13.08,0,14.096,31.549,13.626,stone,9.251)
  s.ridge(13.08,0,14.259,31.56,13.626,15.422,steel,slate,stone)
  s.block(-6.83,0,26.267,34.259,8.077,stone,5.092)
  // The old livestock pavilion has a hipped roof with a long, flat lantern.
  const f=s.face(-6.83,0)
  for(const k of sides){
    s.main.quad(f(k*13.21,8.091,-17.19),f(k*13.21,8.091,17.19),f(k*4.525,10.815,10.8),f(k*4.525,10.815,-10.8),0x979898,steel)
    s.main.quad(f(-13.21,8.091,k*17.19),f(13.21,8.091,k*17.19),f(4.525,10.815,k*10.8),f(-4.525,10.815,k*10.8),0xb4acaa,steel)
    s.windows(s.face(-5.656,k*24.184,k<0?back:0),6,19.742,.854,2.713,1,0,tall,.598)
  }
  s.main.cap(f,0,10.815,0,9.05,21.6)
  const east=s.face(20.173,0,right)
  for(const k of sides){
    s.windows(frame(east,21.273*k,0),3,8.393,.86,2.442,2,4.13,single,.578)
    const bay=frame(east,k*14.606,.279)
    s.block(19.496,k*14.606,2.719,4.596,14.378,stone)
    s.near.box(bay,0,13.781,.54,4.891,.401,1.44,cream)
    s.windows(frame(bay,0,.583),1,3.093,4.772,2.831,2,4.093,single,.591)
    s.portal(frame(bay,0,.586),k>0?'PLUMB HALL':'',2.799,.291,.471)
    s.path(bay,2.527,5.376)
    for(let j=0;j<3;j++)s.shrub(east,k*(8.454+1.589*j),1.392,.743)
    s.windows(frame(east,k*7.412,0),3,9.228,.851,2.432,2,4.182,single,.575)
    s.main.box(east,k*2.58,4.314,.16,.463,9.321,.607,cream)
  }
  s.windows(east,7,23.296,10.142,2.374,1,0,single,.565)
  s.near.box(east,0,9.117,.171,51.68,.335,.532,cream)
  s.near.box(east,0,13.578,.089,31.772,.185,.46,cream)
  s.windows(east,1,4.711,.859,2.436,2,4.182,tall,.71)
  s.windows(s.face(-20.118,0,left),9,31.811,2.084,3.193,1,0,tall,.604)
  s.sideDoor(s.face(-20.204,-12.613,left))
  s.sideDoor(s.face(4.231,24.285))
  s.air(13.457,19.128,9.277,3.18,1.861,.682)
}

function parker(s:Site) {
  s.outline(9.796)
  s.block(-1.314,-2.199,23.282,49.712,14.848,brick,9.751)
  s.block(12.128,-13.52,5.22,27.402,14.846,brick,9.771)
  s.block(-.685,-1.384,13.491,46.639,20.054,steel,14.839,0xf6f3ef)
  s.block(-.23,-31.308,31.241,7.893,17.58,brick,9.794)
  s.block(14.526,11.563,10.182,3.47,12.65,curtain,9.562)
  s.coping(-.685,-1.384,13.491,46.639,20.057)
  s.windows(s.face(14.809,-13.726,right),5,23.204,2.372,2.132,3,4.331,window,.927)
  s.windows(s.face(-12.948,-3.056,left),8,44.776,1.987,2.157,3,4.242,window,.893,.338)
  s.windows(s.face(-7.47,37.527),4,21.35,1.274,1.995,2,3.925)
  // The north stair bay interrupts the curved ribbons of glass.
  for(const [x,z,w,heading] of [[7.948,-37.626,15.411,180],[-3.971,-37.267,8.883,185.29],[-11.96,-36.014,7.643,193.8]]){
    const edge=s.face(x,z,heading)
    s.main.box(edge,0,13.433,-1.317,w+.357,8.132,2.659,clay)
    for(const j of [0,1,2]){
      const front=frame(edge,0,0,0,j*4.936)
      s.main.strip(front,0,1.98,.142,w,2.297,band,Math.ceil(w/7.79))
      s.main.box(front,0,4.946,.081,w+.287,1.382,1.157,lintel)
    }
  }
  const north=s.face(-11.773,-36.432,193.8)
  s.main.box(north,3.079,8.941,.667,1.014,20.326,1.98,clay)
  s.main.strip(north,0,3.756,1.173,5.147,12.41,curtain)
  for(const h of [4.724,9.752,14.622,17.824]){
    s.main.box(north,0,h,1.136,5.296,.38,1.793,cream)
  }
  s.portal(frame(north,0,1.263),'PARKER FOOD SCIENCE',4.112,.617,1.149)
  s.path(north,5.121,5.72)
  s.sideDoor(s.face(6.284,-37.947,back))
  s.sideDoor(s.face(-13.488,-1.39,left))
  s.sideDoor(s.face(6.17,28.683))
  for(const z of [-18.72,-6.43,7.16])s.air(7.839,z,14.869,2.908,5.23,1.477)
  s.air(1.547,16.676,20.071,6.73,5.223,1.93)
}

function kottman(s:Site) {
  // Continuous upper mass with deeply recessed concrete ground-floor entrances.
  s.block(0,-30.429,54.993,68.844,16.347,brick,7.845)
  s.main.box(s.f,0,7.815,-30.429,55.184,.303,69.123,cream)
  s.block(0,-30.429,49.335,63.702,6.724,stone)
  s.block(0,-30.429,49.493,63.697,7.806,band,6.693)
  s.block(.694,-30.821,21.242,37.719,21.053,steel,16.217,0xebedec)
  s.block(-12.075,-36.768,7.384,17.516,21.048,steel,16.311)
  s.block(14.842,-36.629,6.226,17.664,21.059,steel,16.309)
  s.coping(0,-30.429,54.993,68.844,16.383,cream,.398)
  s.faces(0,-30.429,54.993,68.844,(f,w,i)=>{
    const n=i%2?8:7
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*(w-2)/n
      s.main.box(f,u,3.121,-1.254,.723,9.392,2.759,lintel)
      s.near.box(f,u,3.844,.103,.488,7.528,.252,cream)
    }
    s.windows(f,n-1,w*(n-1)/n,11.028,1.468,1,0,band,.888)
    for(const v of [10.915,12.596])s.near.box(f,0,v,0,w+.223,.201,.477,cream)
    if(i===1||i===3){
      const entry=frame(f,0,-2.794)
      s.main.strip(entry,0,.156,.163,39.774,6.672,curtain,5)
      s.main.box(entry,0,4.039,.287,40.72,1.441,.78,lintel)
      const face=frame(entry,i===3?-8.31:8.31,.237)
      s.portal(face,'',5.563,.077,0)
      s.label(face,'KOTTMAN HALL',0,3.531,.494,5.743,.694)
      for(let j=-2;j<=2;j++){
        s.near.box(entry,j*8.381,7.517,1.309,.379,.147,.376,iron)
        s.near.cap(entry,j*8.381,7.431,1.309,.314,.321,s.district.atlas.light)
      }
      s.path(entry,40.641,3.298,0,true)
      if(i===3){
        s.path(entry,21.166,5.787,3.296,true)
        for(const k of sides){
          for(let j=0;j<4;j++)s.shrub(entry,k*(12.372+1.662*j),5.43,.917,j%2===0)
        }
      }
      for(const u of [-4.172,4.172]){
        for(let j=-1;j<=1;j++){
          const x=u+j*.758,z=4.348+.238*Math.cos(j*3.132),y=s.grade(entry,x,z)
          s.near.box(entry,x,y+.287,z,.617,.653,.613,j?0xb07355:0x908474)
          s.shrub(entry,x,z,j?.439:.746,j===1,y+.591)
        }
      }
    }
  })
  for(const k of sides)s.sideDoor(s.face(k*9.656,-62.396,back),2.389)
  s.block(-.341,7.914,41.876,9.255,4.379,stone)
  s.block(12.609,21.061,15.691,17.818,4.368,stone)
  s.ribbon(s.face(20.513,20.322,right),16.451,1.794,1.146)
  glasshouse(s,12.29,47.269,23.899,35.285,4,3.94,5.54)
  s.air(-12.287,-21.051,16.365,4.535,8.164,1.637)
  s.air(15.757,-45.798,21.068,4.338,4.246,.763)
}

function parterre(s:Site){
  const f=s.face(0,0)
  const p=s.main
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    const u=61.437/7,v=18.768/4
    p.cap(f,3.62+(i-3)*u,2.434,11.292+(j-1.5)*v,u,v,ivy,0xe5ceac)
  }
  p.cap(f,-29.625,2.438,17.876,8.972,4.821,ivy,0xb8a881)
  function circle(x:number,z:number,r:number,portion:number){
    const n=30
    const at=(j:number,d:number)=>f(x+Math.cos(j*portion/n)*(r+d),2.49,z-Math.sin(j*portion/n)*(r+d))
    for(let j=0;j<n;j++)p.quad(at(j,-.625),at(j,.625),at(j+1,.625),at(j+1,-.625),lintel)
  }
  for(const [x,z] of [[-12.102,11.537],[19.667,9.754]]){
    for(let j=0;j<19;j++){
      const a=j*Math.PI*2/19
      s.shrub(f,x+2.872*Math.cos(a),z+2.872*Math.sin(a),.65+.26*Math.cos(7*a),j%3===0,2.429)
    }
  }
  circle(-12.102,11.537,4.962,2*Math.PI)
  circle(19.667,9.754,5.279,2*Math.PI)
  circle(3.395,20.249,9.626,Math.PI)
  for(const side of sides)s.main.cap(f,3.54+side*9.169,2.478,13.495,2.986,1.17,roof)
  for(let j=0;j<37;j++)s.near.box(f,-34.213+1.881*j,2.878,20.697,.069,1.071,.069,iron)
  for(const h of [2.632,3.297])s.near.box(f,0,h,20.697,68.949,.064,.068,iron)
}

function howlett(s:Site){
  s.outline(2.351,brick)
  s.block(2.412,-5.846,64.968,19.712,13.356,brick,2.34)
  s.block(2.606,-17.766,14.168,6.596,5.662,curtain,2.331)
  s.block(2.903,-2.8,14.675,8.067,17.924,steel,13.316)
  s.coping(2.412,-5.846,64.968,19.712,13.395)
  const north=s.face(2.415,-15.757,back)
  s.windows(north,16,60.818,4.852,2.758,2,3.885,single,.414)
  for(let i=0;i<=16;i++){
    const x=3.801*(i-8)
    s.main.box(north,x,6.584,.291,.479,13.653,.943,cream)
    if(i>=11&&i<=14){
      s.near.strip(north,x,.085,.777,1.643,13.423,ivy)
      s.near.strip(north,x-1.18,11.265,.771,2.695,2.174,ivy)
      for(let j=0;j<5;j++){
        s.near.strip(north,x-.158*Math.sin(j*6.43),.937+j*2.529,.887,1.86+.56*Math.cos(i*j),2.59,ivy)
      }
    }
  }
  s.main.box(north,0,12.991,.424,64.991,.481,1.182,cream)
  s.main.box(north,0,4.628,.624,64.991,.416,1.44,cream)
  const entry=s.face(2.596,-21.094,back)
  s.main.strip(entry,0,.742,.049,12.359,4.31,curtain,2)
  s.portal(frame(entry,0,.059),'HOWLETT HALL',5.763,.489,.939)
  s.path(entry,5.591,11.914)
  for(const k of sides){
    for(let j=0;j<12;j++){
      s.shrub(entry,k*(3.993+1.437*j),4.09+.861*Math.sin(j),.989+.267*Math.cos(j*3.564),j%3===0)
    }
    for(let j=0;j<9;j++)s.shrub(entry,k*(9.477+1.685*j),-2.896,.813+.114*Math.sin(j*4.4))
  }
  s.windows(s.face(2.421,4.061),16,60.382,3.276,2.029,3,3.478,single,.399)
  s.windows(s.face(34.917,-6.167,right),4,16.612,3.798,2.465,2,4.133,single,.525)
  s.sideDoor(s.face(35.052,-11.606,right))
  s.sideDoor(s.face(-30.223,-4.554,left))
  for(const x of [-25,-14,19,27])s.air(x,-7.095,13.389,5.172,3.004,1.509)
  parterre(s)
}

export function college(d:District){
  animal(d.parcel('animal'))
  plumb(d.parcel('plumb'))
  parker(d.parcel('parker'))
  howlett(d.parcel('howlett'))
  kottman(d.parcel('kottman'))
}
