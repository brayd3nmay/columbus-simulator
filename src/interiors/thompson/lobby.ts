import { Model, PI, box, quad, finish as f } from './model'
import { readingDesk, studyNook } from './furniture'

export const level = 3.65
const start = -10.75, flight = 3.2, flat = 1.44, half = 1.16, axis = -3.88
const end = start - flight*2 - flat

// Length and center of each handrail section either side of the upper landing.
export const landing = [
  [(-6.05+axis-half)/2, 6.05+axis-half],
  [(6.05+axis+half)/2,6.05-axis-half],
]

export function onStair(x: number, z: number) {
  return x < start+.42 && x > end-.32 && Math.abs(z-axis) < half+.26
}

export function stairHeight(x: number,z: number,y = 0) {
  if (!onStair(x,z)) return y<-level/2 ? -level : 0
  const d = start-x
  const walked = Math.min(flight,Math.max(d,0)) + Math.min(flight,Math.max(d-flight-flat,0))
  return -level*walked/(2*flight)
}

export function onTreads(z: number) {
  return Math.abs(z-axis) < half-.236
}

function stairs(m: Model) {
  const rise = level/2, count = 11
  const rail = 0x66554a, tread = 0xe9dfd3
  m.place(start,0,axis,0, () => {
    m.cuboid(tread,-flight-flat/2,-rise-.135,0,flat,.27,2*half)
    for (let leg=0; leg<2; leg++){
      const angle = Math.atan2(rise,flight), length = Math.hypot(flight,rise)
      m.place(-leg*(flight+flat),-leg*rise,0,0, () => {
        for (let i=0; i<count; i++){
          const x = -(i+.5)*flight/count, y = -(i+.5)*rise/count
          m.cuboid(tread,x,y-.051,0,flight/count+.01,.102,2*half)
          m.cuboid(0x987751,x-.093,y+.001,0,.026,.006,2*half)
        }
        for(const s of [-1,1]){
          m.draw(box,rail,-flight/2,-rise/2-.218,s*.865,length,.241,.125,f.brass,0,0,angle)
          m.draw(box,rail,-flight/2,1.016-rise/2,s*half,length+.04,.06,.076,f.brass,0,0,angle)
          m.draw(quad,0x9bcee1,-flight/2,.491-rise/2,s*half,length,1.115,1,f.glass,0,0,angle)
          for(let j=0; j<=3; j++){
            m.cuboid(0x928780,-flight*j/3,.439-rise*j/3,s*half,.046,1.175,.046,f.brass)
          }
          if(!leg) {
            m.cuboid(rail,-flight-flat/2,1.016-rise,s*half,flat,.06,.076,f.brass)
            m.draw(quad,0x9bcee1,-flight-flat/2,.481-rise,s*half,flat,1.114,1,f.glass)
          }
        }
      })
    }
  })
}

function exhibition(m: Model) {
  m.place(-29.25,0,11,0, () => {
    const wall = 0x364d4f
    m.cuboid(wall,-5,1.672,0,.269,3.344,10.013)
    m.cuboid(wall,5,3.001,0,.319,.686,10.014)
    for (const s of [-1,1]) {
      m.cuboid(wall,0,1.669,4.99*s,10,3.338,.24)
      m.cuboid(wall,5,1.669,2.97*s,.316,3.338,4.06)
      m.cuboid(0x9b7655,5,1.333,s*.948,.41,2.666,.119,f.oak)
      m.cuboid(0xffeed9,0,3.216,3.432*s,7.45,.105,.109,f.luminous)
      m.shadow(0,s*4.87,10,.343,.61,.47)
      m.shadow(s*4.89,0,.343,10,.61,.47)
      for(let i=0; i<4; i++) m.place(2.21*(i-1.5),1.696,s*4.813,s<0 ? 0 : PI, () => {
        m.cuboid(0x1e1a16,0,0,0,1.266,1.526,.088)
        m.cuboid(0xefe4c9,0,0,.058,1.191,1.453,.036)
        m.draw(quad,0xffffff,0,0,.084,.886,1.18,1,f.prints)
        m.cuboid(0xd9c9bc,.826,-.442,.025,.215,.168,.05)
      })
      // Glazed island cases hold open folios.
      m.place(0,0,s*1.64,0, () => {
        m.solid(0,0,3.636,.98)
        m.shadow(0,0,3.81,1.081,.57,.47)
        m.cuboid(0x764b35,0,.442,0,3.516,.884,.867,f.oak)
        m.cuboid(0x231c19,0,.894,0,3.636,.097,.98)
        m.draw(quad,0xbbdae1,0,1.237,0,3.625,.975,1,f.glass,0,-PI/2)
        for (const a of [-1,1]){
          m.draw(quad,0xbbdae1,0,1.072,a*.482,3.625,.323,1,f.glass)
          m.draw(quad,0xbbdae1,a*1.811,1.072,0,.974,.323,1,f.glass,PI/2)
          m.cuboid(0x4f3f2f,0,1.235,a*.482,3.63,.022,.019)
          m.cuboid(0x4f3f2f,a*1.815,1.235,0,.022,.022,.98)
        }
        for(const x of [-1.14,0,1.14]){
          m.cuboid(0x8b432b,x,.969,0,.746,.066,.573)
          for (const a of [-1,1]){
            m.cuboid(0xffebc7,x+a*.179,1.017,0,.35,.039,.556)
            for (let k=0; k<15; k++) m.cuboid(0x887358,x+a*.179,1.04,k*.025-.173,.251,.003,.005)
          }
        }
      })
    }
    m.draw(quad,0xffffff,5.196,2.988,0,2.203,.551,1,f.gallery,PI/2)
    m.draw(quad,0xffffff,-4.835,1.825,0,2.619,.655,1,f.gallery,PI/2)
  })
}

function circulation(m: Model) {
  m.place(-9.46,0,-10.638,-PI/2, () => {
    m.solid(0,-.441,6.64,1.92)
    m.shadow(0,0,6.61,1.216,.54)
    m.cuboid(0x703e24,0,.489,0,6.492,.977,.863,f.oak)
    m.cuboid(0x272424,0,.982,0,6.623,.084,.972)
    m.cuboid(0xa6633a,0,1.662,-1.044,7.402,3.322,.212,f.oak)
    m.draw(quad,0xffffff,0,2.231,-.931,2.509,.627,1,f.circulation)
    for(const x of [-2.27,0,2.27]){
      m.cuboid(0x393739,x,1.173,0,.063,.29,.067)
      m.cuboid(0x272729,x,1.431,0,.54,.329,.077)
      m.cuboid(0xfff1d6,x,3.121,0,.966,.038,.084,f.luminous)
    }
  })
}

function lobbyWall(m: Model) {
  m.place(-8.442,0,0,-PI/2, () => {
    m.cuboid(0xa76a42,4.37,1.648,0,22.34,3.296,.137,f.oak)
    for (let i=-4; i<=10; i++){
      m.cuboid(0x553727,i*1.494,1.655,.077,.025,3.31,.035)
    }
    for(const s of [-1,1]){
      const x = 1.021*s
      m.cuboid(0x4d3730,x,1.39,.114,2.03,2.78,.104)
      m.cuboid(0x577278,x,1.44,.177,1.842,2.499,.045)
      for(let i=-2;i<=2;i++) m.cuboid(0x302627,x+i*.389,1.452,.214,.029,2.54,.038)
      for(let i=0;i<=4;i++) m.cuboid(0x302627,x,.58+i*.463,.214,1.886,.038,.038)
      m.cuboid(0x181515,9.286+s*2.463,1.613,.116,2.296,1.64,.085)
      m.cuboid(0xece1c7,9.286+s*2.463,1.613,.168,2.203,1.571,.04)
      for(const a of [-1,1]) m.draw(quad,0xffffff,9.286+s*2.463+a*.492,1.613,.193,.892,1.189,1,f.prints)
    }
    for(const x of [-4.5,0,4.5,9,13.5]){
      m.cuboid(0x5e4133,x,3.137,.211,3.903,.199,.47)
      m.cuboid(0xffefc9,x,3.027,.349,3.804,.029,.13,f.luminous)
    }
    for(const x of [6.823,11.749]){
      m.solid(x,.446,3.149,.603)
      m.shadow(x,.446,3.222,.709,.57)
      m.cuboid(0x442d23,x,.244,.446,2.788,.488,.519)
      m.cuboid(0x9b3826,x,.518,.446,3.149,.164,.603)
    }
  })
}

export function lobby(m: Model) {
  stairs(m)
  m.place(0,-level,0,0, () => {
    m.cuboid(0xc8c3b4,-17.5,-.173,0,13.5,.346,12,f.tile)
    m.cuboid(0x80563e,-24.255,1.662,-17.116,.27,3.324,2.331,f.oak)
    m.cuboid(0x80563e,-24.255,1.662,17.116,.27,3.324,2.331,f.oak)
    m.shadow(-14.73,axis,7.51,2.16,.324,1.012)
    lobbyWall(m)
    circulation(m)
    exhibition(m)
    for(const s of [-1,1]){
      studyNook(m,-18.311,s*7.673,s>0?0:PI,true)
      readingDesk(m,-16.29,s*13.91,5+s,true)
      m.shadow(-16.2,s*17.922,16,.315,.48,.32)
      m.shadow(-8.44,s*8.664,.315,17.222,.49,.31)
    }
  })
}
