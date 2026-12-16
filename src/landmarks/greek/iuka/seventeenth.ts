import type { Bay } from '../../stadium/geometry'
import { beam, bush, door, steps, walkway } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { arch, chimney, crossRoof, gable, iron, lamp, lights, pine, rear,
  rows, side, walnut } from './joinery'

const limestone=0xc6b597, ashlar=0xcbbfa8, oak=0xd3c7ad, slate=0x777573

/** Stone mullions, a transom with four shield-shaped blocks and leaded lights. */
function greatWindow(st:Street,f:Bay) {
  const z=.43
  st.rock.box(f,0,3.64,.167,4.21,6.84,.51,limestone)
  st.shell.panel(f,0,3.56,z,3.92,6.41,0x282a30)
  for(let i=0;i<4;i++) {
    const center=(i-1.5)*.972
    const levels=[.45,1.32,2.21,3.19,4.12,5.23,6.37]
    for(let j=0;j<6;j++) {
      const l=center-.44,r=center+.44,base=levels[j],top=levels[j+1]
      const height=top-base,y=(base+top)/2
      const u=(i%2?.25:0)
      st.sash.quad(f(l,base,z+.023),f(r,base,z+.023),f(r,top,z+.023),
        f(l,top,z+.023),0xd2c2ab,[u+.096,.76,u+.155,.86])
      // Rhomboids in the tall leaded windows are drawn in the plane of the glass.
      for(let k=0;k<3;k++) {
        const lo=y+height*(k/3-.5),hi=lo+height/3
        for(const s of [-1,1]) {
          const a=center-.44*s,b=center+.44*s
          st.stone.quad(f(a,lo,z+.032),f(a,lo+.019,z+.032),
            f(b,hi,z+.032),f(b,hi-.019,z+.032),0x88898b)
        }
      }
    }
    const a=f(center-.135,3.36,z+.181),b=f(center+.135,3.36,z+.181)
    st.stone.quad(a,b,f(center+.096,3.16,z+.187),f(center-.096,3.16,z+.187),0x865145)
    st.stone.quad(f(center-.096,3.16,z+.187),f(center+.096,3.16,z+.187),
      f(center,3.08,z+.187),f(center-.096,3.16,z+.187),0x865145)
  }
  for(let i=-2;i<=2;i++)st.shell.box(f,i*.972,3.56,z+.062,.114,6.5,.147,ashlar)
  for(const y of [.43,1.32,2.21,3.19,4.12,5.23,6.37])st.shell.box(f,0,y,z+.089,4.05,y===3.19?.34:.108,.17,ashlar)
  st.shell.box(f,0,.36,z+.11,4.26,.19,.31,ashlar)
  for(const s of [-1,1]) {
    const cheek:Bay=(x,y,d=0)=>f(s*(2.02+x*.516+d*.858),y,.42-x*.858+d*.516)
    lights(st,cheek,.20,3.33,.009,.56,5.74,1,4,ashlar)
  }
}

function entryTower(st:Street,f:Bay) {
  const x=-6.18,z=-5.35
  st.rock.box(f,x,3.80,z-1.36,3.05,7.60,2.72,limestone)
  st.rock.box(f,x,2.06,z-.49,3.56,4.12,1.32,limestone)
  for(const y of [.41,3.30,3.65,4.12,6.98,7.44,7.63]) {
    const lower=y<4.21
    st.shell.box(f,x,y,z-1.11,lower?3.81:3.26,.135,lower?2.71:2.42,ashlar)
  }
  for(const s of [-1,1]) {
    const u=x+s*.398
    st.stone.box(f,u,5.45,z+.038,.634,1.38,.12,ashlar)
    st.stone.panel(f,u,5.46,z+.11,.522,1.26,0x3c3531)
    arch(st,f,u,6.09,z+.113,.524,.26,.074,ashlar)
    for(const v of [4.82,5.98])st.stone.box(f,u,v,z+.128,.61,.069,.097,ashlar)
    st.rock.box(f,x+s*1.03,1.32,z+.27,.42,2.63,.54,ashlar)
    for(const v of [.32,.49,2.32])st.stone.box(f,x+s*1.03,v,z+.28,.52,.096,.62,ashlar)
    lamp(st,f,x+s*1.48,2.37,z+.23)
  }
  st.stone.panel(f,x,1.22,z+.21,1.73,2.12,0x251e1d)
  door(st,f,x,.16,z+.21,1.47,2.11,0x45342a,0x766554)
  // A pointed arch over the recessed timber door.
  for(const s of [-1,1]) {
    const a=x+s*.918,b=x+s*.774
    st.stone.quad(f(x,2.3,z+.448),f(a,2.3,z+.448),f(b,2.64,z+.448),f(x,3.09,z+.448),walnut)
    beam(st,f,a,2.27,b,2.64,z+.46,.221,.26,ashlar)
    beam(st,f,b,2.64,x,3.09,z+.46,.221,.26,ashlar)
    st.stone.box(f,x+s*.21,1.31,z+.45,.053,.28,.062,0xb78f56)
  }
  st.stone.box(f,x,3.14,z+.532,.26,.27,.22,0xb7a991)
  steps(st,f,x,z+.45,2.72,.19,.59,1)
  walkway(st,f,x,z+.94,6.1,3.03)
  walkway(st,f,-7.42,6.1,23.71,1.77)
}

function trellis(st:Street,f:Bay) {
  const wood=0x825738,x=-10.14,z=-1.76
  for(const s of [-1,1]) {
    for(const sign of [-1,1]) {
      const u=x+1.65*s,d=z+1.54*sign
      st.stone.box(f,u,1.31,d,.17,2.62,.17,wood)
      beam(st,f,u,1.85,u-s*.70,2.53,d,.104,.128,wood)
    }
    st.stone.box(f,x,2.53,z+1.54*s,3.98,.213,.201,wood)
  }
  for(let i=-4;i<=4;i++)st.stone.box(f,x+i*.441,2.69,z,.113,.171,3.71,wood)
  st.stone.panel(f,x,1.88,z+1.68,1.83,1.04,0x16171a)
  const banner:Bay=(u,y,d=0)=>f(x+u,1.87+y,z+1.69+d)
  for(const s of [-1,1])beam(st,banner,s*.58,.399,0,-.396,0,.041,.01,0xffffff)
  beam(st,banner,-.58,.399,.58,.399,0,.041,.01,0xffffff)
  const flat:Bay=(u,y,d=0)=>banner(u,y,d*.16)
  letters(st,flat,'ΤΚΕ',.138,.032,.183,0xf7f5ed)
  st.shadow(f,x,z,5.21,4.68)
}

/** Short cloth panels on the two staffs above the Gothic doorway. */
function pennants(st:Street,f:Bay) {
  const cream=0xf6f4ed,red=0xb82435,navy=0x2a365e
  for(const s of [-1,1]) {
    const u=-6.51+s*.942
    st.stone.box(f,u,8.27,-5.58,.052,3.11,.052,0xb8b5b0)
    st.stone.box(f,u,9.87,-5.58,.105,.105,.105,0xe0ba6e)
    const cloth=(x:number,v:number,d=0)=>f(
      u+s*1.23*x,9.74-v*.762-.228*x+.043*Math.sin(7*x),
      -5.58+.54*x+.146*Math.sin(8*x)+d)
    const field=(left:number,right:number,top:number,bottom:number,color:number,d=0)=>{
      for(let i=0;i<7;i++) {
        const a=left+(right-left)*i/7,b=a+(right-left)/7
        st.stone.quad(cloth(a,top,d),cloth(b,top,d),cloth(b,bottom,d),cloth(a,bottom,d),color)
      }
    }
    if(s<0) {
      field(0,1,0,1,red)
      field(0,1,.305,.694,cream,.013)
      const a=cloth(.22,.14,.192),b=cloth(.78,.14,.192),c=cloth(.5,.90,.184)
      st.stone.quad(a,b,c,a,0x241e21)
      const d=cloth(.274,.187,.231)
      st.stone.quad(d,cloth(.726,.187,.231),cloth(.5,.795,.231),d,cream)
    } else {
      for(let i=0;i<13;i++)field(0,1,i/13,(i+1)/13,i%2?cream:red)
      field(0,.42,0,7/13,navy,.025)
      for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++) {
        const x=.03+(i+j%2*.50)*.071,y=.042+j*.056
        st.stone.quad(cloth(x-.01,y,.044),cloth(x,y-.013,.044),
          cloth(x+.01,y,.044),cloth(x,y+.013,.044),cream)
      }
    }
  }
}

function addressPost(st:Street,f:Bay) {
  const x=-4.86,z=12.12
  st.stone.box(f,x,1.016,z,.126,2.03,.131,iron)
  st.stone.box(f,x,2.03,z,.19,.122,.19,iron)
  st.stone.box(f,x+.43,1.83,z,1.29,.093,.104,iron)
  for(const off of [.24,.79])st.stone.box(f,x+off,1.74,z,.026,.161,.042,iron)
  st.stone.box(f,x+.51,1.45,z,.874,.448,.08,iron)
  st.stone.panel(f,x+.51,1.45,z+.047,.791,.374,0xf0eee2)
  const digits=[
    [0,7,1,8,4,8,5,7,5,6,0,0,5,0],
    [0,8,4,8,5,7,5,5,3,4,5,3,5,1,4,0,0,0],
    [4,0,4,8,0,2,5,2]
  ]
  digits.forEach((path,i)=>{
    const dx=x+.224+.216*i
    for(let j=0;j+3<path.length;j+=2)
      beam(st,f,dx+path[j]*.028,1.332+path[j+1]*.028,dx+path[j+2]*.028,1.332+path[j+3]*.028,z+.052,.026,.01,iron)
  })
}

// 234 E 17th. 010-043347, 2017–22. Current chapter address from OSU,
// pale timbers, pergola, post, and flags checked against October 2026 imagery.
// https://www.tkeosu.com/about/omicron-history
export function tauKappaEpsilon(st:Street,f:Bay) {
  st.rock.box(f,-3.69,5.135,-14.72,15.98,10.27,13.67,limestone)
  st.rock.box(f,-7.68,4.87,-21.68,6.17,9.74,4.01,limestone)
  st.shell.box(f,-7.68,9.82,-21.68,6.37,.20,4.23,slate)
  crossRoof(st,f,-3.69,-7.44,16.57,14.47,10.30,5.69,slate,limestone,walnut,st.rock)
  st.rock.box(f,0,5.12,-4.02,8.57,10.24,8.02,limestone)
  st.shell.box(f,0,8.55,-.118,8.69,3.69,1.17,0x50525a)
  gable(st,f,0,.73,9.39,14.78,10.23,5.74,slate,0x50525a,oak)
  for(let i=-5;i<=5;i++) {
    const x=i*.824,top=15.88-Math.abs(x)*1.224
    st.shell.box(f,x,8.49,.508,.145,3.63,.17,oak)
    st.shell.box(f,x,(10.29+top)*.5,.782,.132,top-10.29,.14,oak)
  }
  for(const [y,w] of [[6.77,8.86],[10.29,8.88],[12.26,5.89]])
    st.shell.box(f,0,y,y<8?.56:.84,w,.18,.20,oak)
  for(const s of [-1,1]) {
    beam(st,f,s*4.19,10.19,s*3.32,8.01,.569,.165,.182,oak)
    beam(st,f,s*3.32,8.01,s*3.28,6.75,.569,.15,.19,oak)
    beam(st,side(f,s*3.89,0),.41,5.51,-.34,6.72,0,.22,.28,walnut)
    st.shell.box(f,s*3.91,6.49,.18,.26,.46,.79,walnut)
    const flank=side(f,s*4.285,0,s)
    rows(st,flank,1.13*s,7.59*s,2,[4.58,8.63],1.19,1.9,walnut)
  }
  lights(st,f,0,11.22,.85,2.84,1.41,4,2,walnut)
  for(const u of [-9.98,-6.30]) {
    st.shell.box(f,u,11.35,-9.57,1.93,1.45,2.55,walnut)
    st.slate.box(f,u,12.10,-9.55,2.29,.13,2.80,slate)
    lights(st,f,u,11.36,-8.291,1.56,1.12,2,1,walnut)
  }
  for(const y of [5.34,8.72])lights(st,f,-9.52,y,-7.873,2.83,2.39,4,2,walnut)
  lights(st,f,-6.13,8.5,-7.868,1.15,1.45,1,2,walnut)
  for(const u of [-10.69,-8.47])lights(st,f,u,1.91,-7.86,.69,1.16,1,2,walnut)
  greatWindow(st,f)
  entryTower(st,f)
  chimney(st,f,-4.21,-3.18,0,16.71,.97,limestone,st.rock)
  st.wall.box(f,-4.21,16.81,-3.18,1.14,.92,.91,0x833a2b)
  st.shell.box(f,-4.21,17.39,-3.18,.74,.46,.61,ashlar)
  chimney(st,f,-11.49,-14.65,9,16.33,.84,limestone,st.rock)
  st.anchor(f,-10.14,-1.76,()=>trellis(st,f))
  pennants(st,f)
  st.anchor(f,-4.86,12.12,()=>addressPost(st,f))
  door(st,side(f,-4.285,0,-1),-1.97,.11,0,1.29,2.19,walnut)
  rows(st,side(f,-11.68,0,-1),-21.32,-8.56,4,[1.91,5.35,8.77],1.12,1.67,walnut)
  rows(st,side(f,4.30,0),8.4,21.5,4,[1.91,5.35,8.77],1.12,1.67,walnut)
  rows(st,rear(f,-21.555),-4.27,4.36,3,[1.91,5.35,8.77])
  rows(st,rear(f,-23.685),4.67,10.74,2,[1.91,5.35,8.77])
  pine(st,f,-12.45,-4.1,1.31,10.8)
  for(const x of [-3.19,2.98])bush(st,f,x,1.33,.79,.64)
  // The low two-sided retaining wall descends with the crown of the lawn.
  for(let i=0;i<8;i++) {
    const x=-3.20+1.02*i
    st.anchor(f,x,5.38,()=>{
      st.rock.box(f,x,.23,5.38,1.02,.46,.34,limestone)
      st.shell.box(f,x,.48,5.38,1.03,.091,.43,ashlar)
    })
    const z=.222+.705*i
    st.anchor(f,4.49,z,()=>st.rock.box(f,4.49,.36,z,.28,.72,.705,limestone))
  }
  st.shadow(f,0,1.41,13.4,4.1)
  st.shadow(f,-11.8,-4.07,4.44,4.16)
}
