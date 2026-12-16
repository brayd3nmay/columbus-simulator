import type { Building } from '../../data'
import { bay, type Bay } from '../stadium/geometry'
import { elevation } from '../../elevation'
import { faces, local, outline, iron, type Studio } from './studio'
import { column, hip } from './components'

function site(s:Studio,f:Bay,x=0,z=0) {
  const [a,,b]=f(x,0,z)
  s.start(elevation(a,b))
}

// Subdivide at grade changes to follow the same relief as the mapped
// sidewalks. Only the small parts at the ends of a ramp need dense samples.
function paving(s:Studio,f:Bay,x:number,z:number,w:number,d:number,color=0xc4b9a8,y=.069) {
  const height=(u:number,v:number)=>{
    const [a,,b]=f(u,0,v)
    return elevation(a,b)
  }
  function patch(a:number,b:number,c:number,e:number) {
    const u=(a+c)/2,v=(b+e)/2
    const left=height(a,b), right=height(c,e)
    const slope=Math.abs(height(u,v)-.5*(left+right))
    if((slope>.034||Math.max(Math.abs(left-right),Math.abs(height(a,e)-height(c,b)))>.16)
        && Math.max(c-a,e-b)>.77) {
      patch(a,b,u,v);patch(a,v,u,e);patch(u,b,c,v);patch(u,v,c,e)
      return
    }
    s.paving.quad(f(a,y,e),f(c,y,e),f(c,y,b),f(a,y,b),color,[a,-e,c,-b])
  }
  const nx=Math.ceil(w/2.45),nz=Math.ceil(d/2.45)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=x-w/2+w*i/nx,v=z-d/2+d*j/nz
    patch(u,v,u+w/nx,v+d/nz)
  }
}

export function shelter(s:Studio,b:Building) {
  const main=faces(outline(b))[b.id==='a1108709138'?2:3]
  const f=main.f,w=main.width
  hip(s,f,0,-1.06,w+.37,2.64,2.88,.58,1.29,0x448e8d)
  for(let i=0;i<=8;i++){
    const x=(i/8-.5)*w
    s.core.box(f,x,1.27,-2,.065,2.91,.085,iron)
    if(i===0||i===4||i===8)s.core.box(f,x,1.29,.016,.09,2.95,.09,iron)
  }
  for(const x of [-w/2,w/2]){
    for(const y of [.17,2.37])s.core.box(f,x,y,-1.06,.098,.135,1.95,iron)
    s.core.box(f,x,1.26,-1.06,.081,2.64,.081,iron)
    s.clear.panel(local(f,x,-1.06,Math.PI/2),0,1.27,0,1.86,2.16)
  }
  for(const y of [.17,2.37])s.core.box(f,0,y,-2,w,.15,.098,iron)
  s.clear.panel(f,0,1.27,-1.99,w,2.19)
  for(const x of [-1.49,0,1.49])s.core.box(f,x,.24,-1.62,.12,.53,.396,iron)
  s.core.box(f,0,.49,-1.589,w-.96,.12,.428,0x91674b)
  s.core.box(f,0,.91,-1.818,w-.98,.17,.11,0x926749)
  s.lamps.box(f,0,2.43,-1.09,2.36,.083,.22)
  s.fine.box(f,-w*.31,1.72,-.096,.5,.46,.05,0xf4f1e9)
  s.signs.write(f,'EXIT',-w*.31,1.81,-.048,.38,.136,0x222326,'Arial')
  s.fine.box(f,w*.58,1.51,-.08,.053,3.29,.054,iron)
  s.fine.box(f,w*.58,2.83,-.093,.46,.83,.065,0xf5f4ee)
  s.fine.box(f,w*.58,3.05,-.055,.47,.21,.033,0xac2637)
  s.signs.write(f,'CABS',w*.58,3.04,-.021,.41,.15,0xfff5ec,'Arial')
  paving(s,f,0,-.91,w+.62,3.04)
}

function shrubs(s:Studio,f:Bay,x:number,z:number,r:number,height:number,color:number,root=.17) {
  const seed=x*.67+z*2.85
  const point=(i:number,k:number)=>{
    const a=i*Math.PI/3, wave=Math.sin(a*3+seed+k)
    const w=r*(k===0?.61:k===1?1:.72)*(1+.13*wave)
    return f(x+w*Math.sin(a),root+(height-root)*([.036,.59,.91][k]+.06*wave),z+w*Math.cos(a))
  }
  for(let i=0;i<6;i++){
    for(let j=0;j<2;j++)s.leaves.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),color)
    s.leaves.quad(point(i,2),point(i+1,2),f(x,height,z),f(x,height,z),color)
  }
}

function bed(s:Studio,f:Bay,x:number,z:number,w:number,d:number,r=.63){
  const n=Math.max(2,Math.floor(w/(r*1.43)))
  site(s,f,x,z)
  s.fine.box(f,x,.035,z,w,.49,d,0x5c5047)
  s.fine.box(f,x,.29,z+d/2,w,.39,.18,0x736b61)
  for(let j=0;j<n;j++){
    const u=x+w*(j+.5)/n-w/2
    site(s,f,u,z)
    shrubs(s,f,u,z,r*(1+.14*Math.cos(j)),.9+.14*Math.sin(j+z),[0x526b34,0x40562f,0x606f35][j%3])
    for(let k=0;k<3;k++){
      const v=u+(k-1)*.26
      s.fine.box(f,v,.53+.09*Math.sin(k+j),z+d*.43,.157,.105,.15,[0xc5363b,0xa32236,0xdcbf8f][(j+k)%3])
    }
  }
}

function cafe(s:Studio,f:Bay,x:number,z:number){
  site(s,f,x,z)
  column(s.fine,f,x,z,.01,2.88,.036,iron)
  column(s.fine,f,x,z,.788,.84,.65,iron,.65,12)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6, b=(j+1)*Math.PI/6
    const tip=f(x,2.84,z), center=f(x,.836,z)
    s.fine.quad(f(x+Math.sin(a)*1.57,2.15,z+Math.cos(a)*1.57),
                f(x+Math.sin(b)*1.57,2.15,z+Math.cos(b)*1.57),tip,tip,
                [0x812235,0x9e263f,0xbc3040][j%3])
    s.fine.quad(f(x+Math.sin(a)*.65,.837,z+Math.cos(a)*.65),
                f(x+Math.sin(b)*.65,.837,z+Math.cos(b)*.65),center,center,iron)
    if(j%3)continue
    const seat=local(f,x,z,a+.27)
    for(const u of [-.185,.185]){
      for(const v of [.739,1.097])s.fine.box(seat,u,.27,v,.038,.57,.041,iron)
    }
    s.fine.box(seat,0,.48,.921,.45,.059,.46,iron)
    s.fine.box(seat,0,.74,1.122,.45,.42,.052,0x39383a)
  }
}

function centralLawn(s:Studio) {
  const f=bay(-338,-2189,.155)
  paving(s,f,.46,7.09,36.87,14.53)
  paving(s,f,-14.24,32.19,7.27,35.74)
  paving(s,f,15.23,30.61,7.33,32.57)
  paving(s,f,.05,51.94,37.69,9.38)
  for(let i=0;i<4;i++)paving(s,f,-.77,1.76+i*.52,28.89,.076,0x8a8278,.082)
  for(const x of [-10.47,11.37])paving(s,f,x,30.78,.32,32.78,0x918579,.084)
  const bench=local(f,.54,47.81)
  site(s,bench)
  s.core.box(bench,0,.49,0,15.67,1.47,.52,0x5b5152)
  s.fine.box(bench,0,1.22,0,15.77,.065,.586,0x9a897c)
  s.core.box(bench,0,.41,.19,15.63,.176,.64,0x58494a)
  for(let j=-4;j<=4;j++)s.fine.panel(bench,j*1.72,.85,.269,.023,.72,0x958278)
  for(const x of [-7.92,7.92])s.core.box(bench,x,.63,.06,.52,1.44,.84,0x6c6058)
  s.signs.write(bench,'BUSINESS IS A HYBRID OF DANCING AND CALCULATION',0,.84,.287,12.73,.28,0xb29e91)
  for(const x of [-14.35,14.34]) {
    for(const v of [1.62,4.37]){
      const pot=local(f,x,v)
      site(s,pot)
      column(s.fine,pot,0,0,.07,.69,.29,0x8d8374,.53,8)
      shrubs(s,pot,0,0,.532,1.26,0x456930,.615)
    }
  }
}

function masonTerrace(s:Studio){
  const f=bay(-299.13,-2177.66,Math.PI)
  for(let j=-17;j<16;j++){
    const a=j*.102,b=(j+1)*.102
    for(let k=0;k<3;k++){
      const r1=9.69+2.48*k,r2=r1+2.49
      const p=(r:number,a:number)=>f(Math.sin(a)*r,.065,Math.cos(a)*r)
      s.paving.quad(p(r1,a),p(r1,b),p(r2,b),p(r2,a),0xc4baad,[a*12,r1,b*12,r2])
    }
  }
  cafe(s,f,-8.78,13.12)
  cafe(s,f,-11.93,10.66)
  cafe(s,f,-13.82,7.18)
  for(const u of [-.366,.29,.56]){
    const edge=local(f,0,0,u)
    bed(s,edge,0,13.49,2.54,1.21,.45)
  }
}

export function plaza(s:Studio) {
  centralLawn(s)
  masonTerrace(s)
  const portico=bay(-337.6,-2057.8,.1487)
  paving(s,portico,-3.72,-11.67,25.73,24.16)
  paving(s,portico,1.69,-30.61,9.51,13.7)
  paving(s,portico,-119,-25.54,28.52,7.73)
  paving(s,portico,-121.18,1.84,40.31,3.42)
  paving(s,portico,-133.4,-1.41,8.01,3.05)
  const walk=local(portico,-141.33,-4.37)
  for(let i=0;i<24;i++){
    const a=.74*Math.PI*i/24,b=.74*Math.PI*(i+1)/24
    const corner=(r:number,t:number)=>walk(-r*Math.sin(t),.071,r*Math.cos(t))
    for(const r of [4.39,5.62,6.85]){
      s.paving.quad(corner(r,a),corner(r,b),corner(r+1.24,b),corner(r+1.24,a),
                    0xc4b9a8,[a*6,r,b*6,r+1.24])
    }
  }
  const inn=bay(-406.06,-2186.71,-1.636)
  paving(s,inn,0,7.13,21.27,14.81)
  bed(s,inn,-.11,12.82,8.51,1.09,.54)
  bed(s,inn,-21.19,2.61,9.31,1.47,.68)
  const terrace=bay(-370.11,-2190.81,-.055)
  paving(s,terrace,.31,7.64,19.14,15.54)
  bed(s,terrace,5.67,6.33,4.21,1.83)
  bed(s,terrace,-5.94,8.24,5.74,1.78)
  for(const [u,v,rot] of [[-5.71,9.84,-.04],[5.94,7.87,-.23]]){
    const seat=local(terrace,u,v,rot)
    site(s,seat)
    s.fine.box(seat,0,.33,0,4.4,.47,.64,0x5d5751)
    s.fine.box(seat,0,.59,0,4.42,.096,.66,0x93816f)
  }
  const pfahl=bay(-389,-2162.53,Math.PI-.054)
  paving(s,pfahl,-4.61,3.82,44.23,7.82)
  const entrance=bay(-240,-2126.91,-.059)
  paving(s,entrance,1.18,2.41,45.28,5.23)
  bed(s,entrance,-13.29,1.16,9.32,1.94)
  const gerlach=bay(-253.96,-2230,Math.PI-.054)
  paving(s,gerlach,1.34,2.06,22.78,4.29)
  bed(s,gerlach,18.48,-1.07,8.61,.91,.434)
  for(let i=0;i<8;i++){
    const rack=local(gerlach,-10.28-1.27*i,-.76)
    site(s,rack)
    for(const dx of [-.285,.285])column(s.fine,rack,dx,0,.08,.62,.034,0x97a0a1,.034,6)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/8,b=(j+1)*Math.PI/8
      const point=(phi:number,r:number)=>rack(Math.cos(phi)*r,.62+Math.sin(phi)*r)
      s.fine.quad(point(a,.25),point(b,.25),point(b,.318),point(a,.318),0xa2a8a6)
    }
  }

  const converse=bay(-453.48,-2248.98,Math.PI/2-.065)
  paving(s,converse,-8.47,3.18,3.19,6.18)
  paving(s,converse,.23,1.12,17.86,2.58)
  bed(s,converse,1.89,3.36,8.67,1.32,.47)
  site(s,converse,6.79,3.67)
  s.fine.box(converse,6.79,.91,3.67,.84,1.72,.115,0x70604d)
  s.fine.box(converse,6.79,1.49,3.67,1.18,.82,.126,0x40332c)
  s.signs.write(converse,'CONVERSE HALL',6.79,1.66,3.759,.92,.114,0xc6ae77)
  for(let i=0;i<5;i++)s.fine.panel(converse,6.79,1.46-i*.046,3.745,.81,.011,0xba9f6e)
}
