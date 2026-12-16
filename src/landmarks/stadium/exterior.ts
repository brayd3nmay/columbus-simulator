import { bay, type Bay, type Point } from './geometry'
import { horseshoe, last } from './bowl'
import type { Finishes } from './finishes'
import { gateNumber, signPanel } from './signage'

const limestone = 0xd0c7b9
const trim = 0xf3ecde
const curtain = 0x324456

/** Spandrel, intrados and projecting archivolt. The reveals have actual depth. */
function arch(f: Finishes, p: Bay, r: number, y: number, top: number, out: number, steps = 12) {
  const {stone,structure} = f
  const arc = (i: number, radius: number, depth: number) => {
    const a = Math.PI*i/steps
    return p(radius*Math.cos(a),y+radius*Math.sin(a),depth)
  }
  for (let i=0; i<steps; i++) {
    const a = arc(i,r,out), b = arc(i+1,r,out)
    const A = arc(i,r+.34,out+.22), B = arc(i+1,r+.34,out+.22)
    stone.quad(a,b,[b[0],top,b[2]],[a[0],top,a[2]],limestone)
    stone.quad(a,b,B,A,i%3===0 ? 0xd4c7b8 : trim)
    structure.quad(a,b,arc(i+1,r,out-1.2),arc(i,r,out-1.2),0x8d7665)
  }
  for (const side of [-1,1]) {
    structure.box(p,side*(r+.19),y/2,out-.5,.38,y,1.37,0xcabaac)
    stone.box(p,side*(r+.19),y,out,.68,.4,.74,trim)
  }
}

// North-to-south, with separate numbering on the west and east concourses.
const westGates=[5,7,9,11,13,15,17,0,0,23,25,0]
const eastGates=[6,8,10,12,14,16,18,20,22,24,26,30]

function gate(f: Finishes,p: Bay,n: number,z: number,w: number) {
  f.steel.box(p,0,3.36,z,w,.22,.48,0x34353d)
  f.steel.box(p,0,3.91,z,2.48,1.24,.18,0x25252c)
  gateNumber(f.lettering,n,p,0,3.91,z+.14,2.19)
  for(const s of [-1,1]){
    f.steel.box(p,s*w*.46,1.7,z,.15,3.4,.17,0x303136)
    f.suites.box(p,s*w*.46,3.24,z,.72,.13,.36,0xffe5b9)
  }
}

function gallery(f: Finishes,p: Bay,width: number,j: number,west: boolean) {
  const r = width * .34
  const {stone,structure,steel,suites,red,halo} = f
  // Outboard arcade with a second, shadowed level set back behind it.
  steel.panel(p,0,14,-4.3,width+1.4,28.5,0x373338)
  for (let k=0; k<4; k++) {
    const y = 1.8+k*3.7
    structure.box(p,0,y+1.5,-2.61,width,.42,3.5,0x777573)
    steel.panel(p,0,y-.8,-1.42,r*2+.8,1.32,0x282934)
    suites.panel(p,0,y+.74,-2.6,r*1.86,.29,0xffe6b3)
    if (k>0 && j%3===0) red.panel(p,0,y+.1,-3,2.7,.75,0xc00d33)
    halo.panel(p,0,y+.63,-2.23,r*3.15,3.73,0x8d5234)
    if(k>0){
      const floor=y-1.24
      const u=j*.29+k*.43, v=((j+k)%16)/16
      if((k+j)%3!==0)f.fans.quad(p(-r*.64,floor,-2),p(r*.64,floor,-2),
        p(r*.64,floor+1.73,-2),p(-r*.64,floor+1.73,-2),0xaa827a,[u,v,u+.21,v+1/16])
      for(const d of [-1,1])steel.panel(p,d*r*.51,y-.31,-1.35,.082,1.22,0x534f52)
      structure.panel(p,0,y-.21,-1.31,r*2.02,.085,0xb6b2a6)
    }
  }
  // Shallow gates and rails separate the concourse from the exterior plaza.
  if (j%4!==0) {
    for (let n=-4;n<=4;n++) {
      steel.panel(p,n*r*.207,1.29,-.89,.084,2.58,0x46444a)
    }
    for (let k=0;k<4;k++) structure.panel(p,0,2.21+k*3.7,-.91,r*2,.14,0xa19d9e)
  }
  if(j%2===1) {
    const n=(west?westGates:eastGates)[(j-5)/2]
    if(n)gate(f,p,n,-.63,r*1.91)
  }
  stone.box(p,0,23.1,-.65,width+.25,9.8,1.4,limestone)
  stone.box(p,0,18.32,0,width+.28,.58,1.45,trim)
  structure.box(p,0,19.25,0,width+.28,.36,.61,0xb19a83)
  structure.box(p,0,27.9,-5,width+.65,.6,10.4,0xadaa9f)
  // Slim columns bracket the illuminated recesses along the upper walkway.
  steel.panel(p,0,32.1,-8.9,width+1.3,8.7,0x37383e)
  suites.panel(p,0,31.6,-7.45,width-.8,1.2,0xebd39d)
  halo.panel(p,0,31.6,-6.25,width*1.43,5.4,0xcc744a)
  const v=(j%16)/16
  f.fans.quad(p(-width*.43,28.12,-2),p(width*.43,28.12,-2),
    p(width*.43,30.35,-2),p(-width*.43,30.35,-2),0x927675,[j*.14,v,j*.14+width/23,v+1/16])
  for(let i=-2;i<=2;i++)steel.panel(p,i*width*.17,28.89,-.35,.081,1.44,0x302e3c)
  structure.panel(p,0,29.57,-.31,width,.11,0x93908e)
  steel.panel(p,0,29.06,-.31,width,.08,0x4c4650)
  structure.box(p,0,31.5,-.61,.53,6.1,1.3,0x7d7375)
  const light = j%3===1 ? suites : red
  light.panel(p,0,33.35,-3.6,width-.3,.37,0xe81938)
  stone.box(p,0,36.85,-.67,width+.22,5.6,1.35,0xe3dfd8)
  stone.box(p,0,40.2,-.46,width+.22,2,.95,trim)
  red.panel(p,0,34.45,.055,width-.02,.36,0xce1232)
  halo.panel(p,0,34.45,.22,width*2.2,6,0xbd0e22)

  for (const side of [-1,1]) {
    const w = width/2-r
    stone.box(p,side*(r+w/2),9.12,-.55,w+.14,18.29,1.14,limestone)
    stone.box(p,side*(width*.5-.32),1.7,.04,.65,3.3,.75,0xbeb5a6)
    stone.box(p,side*(width*.5-.15),31.1,-.72,.42,6.2,1.1,limestone)
    suites.box(p,side*(r+.27),2.5,.51,.44,.42,.34,0xffffd4)
    halo.panel(p,side*(r+.27),2.7,.8,6.4,7.8,0xfca658)
  }
  f.wash.panel(p,0,23.4,.37,width*1.4,8.1,0xf8794d)
  f.wash.panel(p,0,38,.42,width*1.77,7,0xcc1c2c)
  for (const side of [-1,1]) {
    f.wash.panel(p,side*(r+.27),10.27,.79,3.93,15.48,0xffb15c)
    f.wash.panel(p,side*(r+.27),30.85,.1,6.5,5.41,0xff8c4c)
  }
  f.halo.quad(p(-5,.17,6.6),p(5,.17,6.6),p(5,.17,-2),p(-5,.17,-2),0x894828)
  arch(f,p,r,13.05,18.31,0,10)
  stone.box(p,0,16.98,.28,.81,1.46,.61,trim)
  if (j%4===0) {
    // Projecting elevator shafts break up the long runs of arches.
    stone.box(p,0,9.1,0,2*r+.25,18.2,.24,0xbab09e)
    for (let n=0; n<4; n++) steel.panel(p,0,5+n*2.5,.17,.77,1.62,0x564d48)
    steel.panel(p,0,1.36,.18,3.44,2.7,0x39383f)
    suites.panel(p,0,2.64,.25,3.35,.18,0xffe0ad)
    f.pennant.panel(p,0,22.79,.89,3.25,10.2)
    steel.box(p,0,28,.57,3.75,.2,.68,0x594f47)
  }
}

function glassEnd(f: Finishes,p: Bay,w: number,h: number) {
  f.glass.panel(p,0,h/2,0,w,h,curtain)
  for (let j=0;j<=4;j++) f.stone.box(p,w*(j/4-.5),h/2,.2,j===0||j===4 ? .45 : .14,h,.42,trim)
  for (let j=0;j<h-1;j+=3.2) {
    f.structure.box(p,0,j+.4,.17,w,.21,.33,0xb2afb0)
    if (j%9.6<3) f.suites.panel(p,0,j+2.45,.11,w,.37,0xd9af8a)
  }
}

function tower(f: Finishes,p: Bay,width: number,h: number) {
  const {stone,structure,steel,red,suites} = f
  stone.box(p,0,h/2,-5.3,width,h,10.6,limestone)
  stone.box(p,0,h-.85,-5.3,width+.66,1.4,11.2,trim)
  stone.box(p,0,h+.33,-5.3,width-2,1.02,8.7,0xded8d1)
  stone.box(p,0,h+1.27,-5.3,width-4.6,.92,6.2,trim)
  structure.box(p,0,h*.54,.2,width,.37,.68,0xa49d92)
  red.panel(p,0,h*.54-.41,.11,width,.36,0xb72237)
  const cols = width<14 ? 3 : 5
  for (let n=0; n<cols; n++) {
    const x = (n-(cols-1)/2)*2
    steel.panel(p,x,h*.72,.18,1.41,5.5,0x433c39)
    suites.panel(p,x,h*.72,.22,.65,5.04,0xffdaa4)
  }
  for (const s of [-1,1]) stone.box(p,s*(width/2-.34),h*.28,.17,.63,h*.55,.65,trim)
  steel.panel(p,0,h*.22,.12,4.5,h*.44,0x433f41)
  for (const side of [-1,1]) {
    const x = side*width*.333
    f.wash.panel(p,x,h*.26+.85,.77,9.35,h*.52,0xffab4d)
    f.wash.panel(p,x,h*.76,.65,12,h*.46,0xf96626)
    suites.box(p,x,1.07,.72,.81,.31,.56,0xffdead)
    f.halo.panel(p,x,1.15,1.13,10.25,8,0xffbb78)
    f.halo.panel(p,x,h*.54,.78,12.6,8.48,0xdb4c26)
  }
  f.halo.panel(p,0,h*.73,.76,width*1.67,12,0xad5a24)
  arch(f,p,2.2,h*.4,h*.51,.25)
  for (let k=0;k<3;k++) {
    suites.panel(p,0,h*.13*(k+1),.19,3.75,2.5,0xf1dcc0)
    for (let i=-1;i<=1;i++) structure.panel(p,i*1.04,h*.13*(k+1),.24,.2,2.45,0xbdb4a8)
  }
}

function forecourt(f: Finishes,p: Bay) {
  // Curved courses of brick and pale concrete follow the rotunda's apron.
  const edge = (x: number, inset: number) => p(x,.081,14-.004*x*x-inset)
  for (let x=-42; x<42; x+=6) {
    const next = x+6
    f.structure.quad(p(x,.081,-13),p(next,.081,-13),edge(next,3.4),edge(x,3.4),0xb3a293)
    f.stone.quad(edge(x,3.4),edge(next,3.4),edge(next,3),edge(x,3),0xecd7bd)
    f.structure.quad(edge(x,3),edge(next,3),edge(next,.4),edge(x,.4),0x995f51)
    f.stone.quad(edge(x,.4),edge(next,.4),edge(next,0),edge(x,0),0xd5c3aa)
  }
  for (const side of [-1,1]) {
    f.halo.quad(p(25*side,.21,15),p(40*side,.21,15),p(40*side,.21,-9),p(25*side,.21,-9),0x8b4c2a)
  }
}

/** The original north entrance has a recessed, half-domed ceiling. */
function rotunda(f: Finishes) {
  const {stone,structure,steel,suites} = f
  const p = bay(0,-137.45,Math.PI)
  forecourt(f,p)
  const r = 12.1, spring = 17.6
  const dome = (i: number, j: number, radius: number) => {
    const t = Math.PI*i/13, a = Math.PI*j/12
    return p(radius*Math.cos(t)*Math.cos(a), spring+radius*Math.sin(a), -radius*Math.sin(t)*Math.cos(a))
  }
  for (let i=0;i<13;i++) {
    const floor = (n: number,y: number) => p(r*Math.cos(n*Math.PI/13),y,-r*Math.sin(n*Math.PI/13))
    const a = floor(i,0), b = floor(i+1,0)
    const wall = bay((a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(a[2]-b[2],b[0]-a[0])+Math.PI)
    stone.quad(a,b,floor(i+1,spring),floor(i,spring),0xd4c2ac)
    if(i===3||i===6||i===9) {
      steel.panel(wall,0,7,.32,2.69,14,0x352f39)
      arch(f,wall,1.34,12.9,15.3,.41)
      for (let j=-1; j<=1; j++) {
        suites.panel(wall,j*.68,6.7,.43,.52,6.9,0xffc18b)
        for (let k=0; k<5; k++) {
          const y = 3.92+1.39*k
          const pane = (j+k)%2===0 ? f.glass : f.red
          pane.panel(wall,j*.68,y,.46,.38,.94,k%2 ? 0x8b1228 : 0x415569)
          structure.panel(wall,j*.68,y+.64,.47,.56,.12,0x7d4744)
        }
      }
      for (let k=-5; k<=5; k++) steel.panel(wall,k*.21,1.5,.55,.09,3,0x151b20)
    }
    f.red.panel(wall,0,spring-.65,.22,2.8,.2,0xa31328)
    f.wash.panel(wall,0,9.4,.57,5.4,17.2,0xf78c4e)
    if(i%2===0) f.halo.panel(wall,0,18,.78,13,18,0xd95629)
    for (let j=0; j<6; j++) {
      const coffer = (t: number, radius: number, material: typeof stone, color: number) => {
        material.quad(dome(i+t,j+t,radius),dome(i+1-t,j+t,radius),
          dome(i+1-t,j+1-t,radius),dome(i+t,j+1-t,radius),color)
      }
      coffer(0,r,stone,0xd6bd9f)
      if (j<5) {
        coffer(.12,r-.19,structure,0xa59882)
        coffer(.22,r-.33,steel,0x303040)
        coffer(.36,r-.43,suites,0xfebc59)
      }
    }
  }
  arch(f,p,r,spring,31.85,.12,30)
  stone.box(p,0,31.81,-6.7,24.5,.31,13.48,trim)
  structure.box(p,0,.17,-6.55,24,.34,13.1,0xa6988c)
  structure.box(p,0,.088,1.8,48,.17,4.1,0xbfb1a0)
  stone.box(p,0,.15,1.8,24,.18,4.3,0xd8cdba)
  f.halo.quad(p(-18,.37,12),p(18,.37,12),p(18,.37,-20),p(-18,.37,-20),0xca8048)
  for (const side of [-1,1]) {
    tower(f,bay(side*18.1,-137.5,Math.PI),12,32.8)
    const wing = bay(side*30.7,-126.8,Math.PI-side*.37)
    stone.box(wing,0,15.58,-3,14.5,31.16,6,0xb9aa96)
    for (const offset of [-3.43,3.43]) {
      const [x,,z] = wing(offset,0,.23)
      const inset = bay(x,z,Math.PI-side*.37)
      steel.panel(inset,0,9,0,4.3,18,0x342f32)
      arch(f,inset,2.2,16,19.4,.14)
      suites.panel(inset,0,9,.03,3.2,1.26,0xe7c298)
      structure.panel(inset,0,23,.18,1.3,2.2,0x534948)
      f.wash.panel(inset,0,23.7,.46,10,12.8,0xffac62)
    }
    glassEnd(f,bay(side*39.75,-130, -side*2.03),13.8,36)
  }
}

export function buildExterior(f: Finishes) {
  rotunda(f)
  for (const side of [-1,1]) {
    for (let j=4;j<last;j++) {
      const a = horseshoe(side*j), b = horseshoe(side*(j+1))
      const A = a(1,0), B = b(1,0)
      const heading = Math.atan2(side*(A[2]-B[2]),side*(B[0]-A[0]))+Math.PI
      const p = bay((A[0]+B[0])/2,(A[2]+B[2])/2,heading)
      gallery(f,p,Math.hypot(B[0]-A[0],B[2]-A[2]),j,side<0)
      // Recessed shadow line and pale stone apron against the asphalt.
      f.structure.quad(a(.98,.12),b(.98,.12),b(1.043,.12),a(1.043,.12),0xab9f8e)
    }
    glassEnd(f,bay(side*91,78.1,side*.2),14,37)
    const outer = bay(side*74,91.2,-side*.215)
    tower(f,outer,16.4,38.2)
    const [x,,z] = outer(0,0,-10.6)
    const inside = bay(x,z,Math.PI-side*.215)
    f.pennant.panel(inside,0,29,.26,5.3,16.7)
    f.stone.box(inside,0,37.44,.38,5.77,.35,.68,trim)
    for (const s of [-1,1]) {
      f.wash.panel(inside,s*5.48,27.85,.35,10,17.7,0xfeab4d)
      f.suites.panel(inside,s*5.48,29.78,.29,.74,6.12,0xffe7c7)
    }
    const bridge = bay(side*51.3,85.6,-side*.22)
    f.stone.box(bridge,0,9.15,-3,31,18.3,6,limestone)
    const [X,,Z] = bridge(0,0,-6)
    const inner = bay(X,Z,Math.PI-side*.22)
    f.steel.panel(inner,0,13.3,.27,29.81,7.47,0x373741)
    f.suites.panel(inner,0,13.87,.35,29.74,2.94,0xfecda3)
    f.red.panel(inner,0,16.4,.37,29.82,.61,0xb31327)
    for(let n=-4; n<=4; n++) f.stone.box(inner,n*3.44,13.18,.52,.44,8.3,.71,trim)
    for (let k=-1;k<=1;k++) {
      f.steel.panel(bridge,k*8,7,.03,5,14,0x3f4048)
      f.suites.panel(bridge,k*8,11,.1,4.5,.5,0xffe3bd)
    }
  }
}

export function southFacade(f: Finishes) {
  const {stone,structure,steel,glass,suites,red} = f
  const p = bay(0,137.7,0)
  const panels: Point[] = [[-71,0,128.6],[-38.5,0,137.7],[38.5,0,137.7],[71,0,128.6]]
  for (let i=0; i<3; i++) {
    const a = panels[i], b = panels[i+1]
    const w = Math.hypot(b[0]-a[0],b[2]-a[2])
    const frame = bay((a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(a[2]-b[2],b[0]-a[0]))
    const n = i===1 ? 12 : 5
    stone.box(frame,0,3.2,-1.2,w+.35,6.4,2.45,limestone)
    glass.panel(frame,0,13,-.74,w+.8,14.8,curtain)
    steel.panel(frame,0,30,-3.9,w+1.5,21,0x322c38)
    for (let j=0;j<=n;j++) {
      const x = w*(j/n-.5)
      const heavy = j===0||j===n||(i===1&&j%4===0)
      const width = heavy ? 1.4 : .4
      stone.box(frame,x,20,-.46,width,40,1.11,trim)
      if (j<n) {
        const center = x+w/n/2
        suites.panel(frame,center,15,-.16,w/n-.8,1.72,0xebc397)
        red.panel(frame,center,18,-.2,w/n-.5,.68,0xd60d2d)
        suites.panel(frame,center,30.3,-2,w/n-.82,.68,0xffdbb7)
        if (i===1) steel.panel(frame,center,2.6,.06,w/n-1.8,5.2,0x38373e)
      }
    }
    for (let j=0; j<5; j++) structure.box(frame,0,6.5+2.6*j,-.05,w+.07,.25,.48,0xb0b2b4)
    for (const y of [20.4,33.2,40.1]) stone.box(frame,0,y,-1.38,w+.41,1.46,3.17,limestone)
    for (let j=0; j<n; j++) {
      const x = w*((j+.5)/n-.5)
      f.wash.panel(frame,x,14.5,.41,10,17.6,0xff783f)
      f.wash.panel(frame,x,27,.39,11,11.65,0xe78239)
      f.halo.panel(frame,x,6.56,.52,10,8,0x9d522b)
    }
    if(i!==1){
      // Square banners above the southeast and southwest gates. Rings and
      // pale crossbars keep the fabric visibly separate from the concrete wall.
      const dx=(i===0?-1:1)*w*.108
      const [x,,z]=frame(dx,0,.74)
      const mast=bay(x,z,Math.atan2(a[2]-b[2],b[0]-a[0]))
      for(const y of [8.5,21.67])steel.box(mast,0,y,0,12.68,.21,.27,0x45444d)
      signPanel(f.lettering,'entrance',mast,0,15.05,.26,11.75,12.94)
      for(const side of [-1,1]){
        structure.box(mast,6.24*side,15.08,-.11,.13,13.34,.18,0x9e9d96)
        suites.box(mast,3.2*side,21.94,.24,1.41,.18,.36,0xfff0c3)
        f.halo.panel(mast,3.2*side,21.66,.44,5.72,2.3,0xd9b889)
      }
      steel.panel(mast,0,1.75,-.62,6.9,3.5,0x28282f)
      for(let k=-9;k<=9;k++)structure.panel(mast,k*.343,1.37,-.51,.069,2.74,0x666068)
      gate(f,mast,i===0?33:34,-.32,6.8)
    }else{
      for(const side of [-1,1]){
        const [x,,z]=frame(side*w/3.2,0,.31)
        gate(f,bay(x,z,0),side===1?36:35,0,5.81)
      }
    }
    steel.panel(frame,0,42.4,.22,w,3.3,0x363743)
    red.panel(frame,0,43.9,.24,w,.29,0xe50927)
  }
  stone.box(p,0,18.15,.55,11.8,36.3,9.36,limestone)
  structure.box(p,0,36.1,.55,12.3,.6,9.74,0x918985)
  f.pennant.panel(p,0,21,5.32,6.12,24.8)
  for (const side of [-1,1]) {
    f.wash.panel(p,side*4.65,13.6,5.7,7,24.6,0xfeab4d)
    suites.box(p,side*4.65,1.27,5.4,.6,.45,.47,0xffdead)
  }
  for (const side of [-1,1]) {
    const frame = bay(side*65.54,110.6,side*1.86)
    steel.panel(frame,0,13,-.4,38.1,26,0x443c40)
    gate(f,frame,side<0?31:32,.51,6.1)
    for (let j=-2;j<=2;j++) stone.box(frame,j*8.4,13,-.5,1.1,26,1.55,trim)
    for (let k=0;k<3;k++) {
      stone.box(frame,0,6+k*8,-.4,38.5,1,1.56,limestone)
      suites.panel(frame,0,4.3+k*8,.06,37,.4,0xfdd7af)
    }
  }
}
