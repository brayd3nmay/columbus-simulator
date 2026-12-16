import { at, charcoal, concrete, linen, rect, sides, silver, steel, type Frame, type Site } from './shell'
import { grille, light, louvre, masonry, mural, rib, solid, water } from './atlas'

/**
 * The original market is modeled separately. The 7th/8th floor plans,
 * stacking diagram and elevations show the long east-west glass slab, the
 * perpendicular hotel and the short sawtooth connection to the market.
 * https://www.merchantbuildingoffice.com/
 * https://www.skyscrapercenter.com/building/the-merchant-building/45406
 */
export function merchant(s:Site) {
  const {main:m,near:b,f}=s
  const copper=0x955b48, brick=0x844638, brass=0xc89a62
  function piers(face:Frame,w:number,bottom:number,top:number,rows:number,garage=false) {
    const count=Math.max(1,Math.round(w/3.8)),dx=w/count,dy=(top-bottom)/rows
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*dx
      m.strip(face,x,bottom,.061,dx*.71,top-bottom,solid,garage?0x603930:0x483333)
      for(let j=0;j<rows;j++){
        const y=bottom+dy*j
        if(garage&&j<rows-2)m.strip(face,x,y+.28,.096,dx*.52,dy-.69,louvre,0xb2a298)
        else m.glass(face,x,y+.3,.096,dx*.63,dy-.6,2,0xe8dcda)
        b.box(face,x,y+.25,.11,dx*.72,.091,.24,copper)
      }
      m.box(face,x+dx*.5-.17,(bottom+top)/2,.12,.315,top-bottom,.5,copper)
      b.strip(face,x+dx*.5-.17,bottom+.13,.38,.072,top-bottom-.26,solid,0xb28867)
      if(i%2===0)b.strip(face,x+dx*.5-.17,bottom+.12,.397,.057,1.41,light)
    }
    m.box(face,0,top-.16,.14,w+.23,.36,.57,steel)
  }

  // A skewed west wall follows the back of the old North Market.
  s.body([[-36,26.2],[37.5,26.2],[37.5,-32.6],[12,-32.6],[12,-10],[-29.2,-10]],
    -3,31,brick,masonry,(face,w,k)=>{
      s.storefront(face,w,5.37,4.95,charcoal)
      piers(face,w,5.4,30.9,7,true)
      if(k===0||k===1||k===2){
        const u=k===0?19:k===1?-13:0
        s.entry(face,k===2?'THE MERCHANT':'',u,k===2?8.1:5.5,2.54)
        if(k===2){
          m.box(face,0,5.46,1.4,w+.47,.43,3.7,charcoal)
          for(let i=-3;i<=3;i++){
            s.planter(face,i*3.07,5.68,2.59,3.01,.89,1.23)
            b.strip(face,i*3.07,5.18,3.23,2,.07,light)
          }
        }
      }
      if(k===5){
        // Colorful original artwork on the blank wall facing the train sheds.
        m.strip(face,-.55,7.1,.43,w-2.2,15.4,solid,0x271c22)
        m.strip(face,-.55,7.33,.47,w-2.76,14.9,mural)
      }
    })
  // Group the stalls below a run of north-facing clerestories.
  const connector=at(f,-16.34,-17.93)
  m.box(connector,0,2.15,0,36.6,9.55,15.27,0x4c3931)
  for(let i=0;i<5;i++){
    const x=-18.3+7.32*i
    const a=connector(x,6.92,7.68),d=connector(x,6.92,-7.68)
    const p=connector(x+7.32,9.16,7.68),q=connector(x+7.32,9.16,-7.68)
    m.quad(a,p,q,d,0xb6b6ac,rib)
    m.quad(p,connector(x+7.32,6.9,7.68),connector(x+7.32,6.9,-7.68),q,0x7294a1)
    m.quad(d,q,connector(x+7.32,6.9,-7.68),d,0x5e696c)
    b.box(connector,x+7.3,9.18,0,.17,.16,15.54,silver)
  }
  const front=at(connector,0,-7.69,180)
  s.storefront(front,36.5,6.8,3.6)
  s.entry(front,'NORTH MARKET',4.9,6.8,1.84)
  b.box(front,0,5.86,.1,36.66,.17,.5,brass)

  // Original tower core and gallery lobby at the elbow of the podium.
  s.body([[-29.5,25.8],[36.9,25.8],[36.9,-32],[12.3,-32],[12.3,4],[-29.5,4]],
    31,56.3,0x90503e,masonry,(face,w,i)=>{
      piers(face,w,31.1,56.24,8)
      if(i===2||i===3)b.strip(face,0,56.41,.073,w,1.11,grille)
    })
  const banquet=at(f,-9.1,-3.2)
  m.box(banquet,0,33.3,0,35,4.72,11.1,0x4b4544)
  for(let i=-4;i<=4;i++){
    m.glass(at(banquet,0,-5.58,180),i*3.84,31.34,.04,3.74,4.04,2)
    b.box(banquet,i*3.84,35.56,-5.8,3.91,.115,.87,brass)
  }
  m.cap(banquet,0,35.78,0,35.44,11.73,0xc7bba3)
  m.cap(f,24.5,56.34,-20.5,21,19,0xa69c82)
  m.cap(f,24.5,56.39,-22.5,12.72,5.8,linen)
  m.cap(f,24.5,56.42,-22.5,12.24,5.35,0xffffff,water)
  for(let i=0;i<6;i++)s.planter(f,14.1,56.33,-27+i*4.5,1.15,4.25,1.12)

  // Continuous story bands cross the curtain wall. Only the two outside
  // stacks carry recessed balconies. The architectural top is at 112.3 m.
  const glassBlue=0x6e8ca4
  s.body(rect(3.5,14.85,65.5,21.25),56.3,109,glassBlue,solid,(face,w,side)=>{
    const n=side%2?4:12,dx=w/n,dy=3.42
    for(let row=0;row<15;row++){
      const y=56.34+dy*row
      for(let j=0;j<n;j++){
        const u=dx*(j+.5-n/2)
        const balcony=row>=3&&row<=13&&n===12&&(j===0||j===11)
        const tint=balcony?0xa0a7b3:row<4?0xdce2e4:0xf3f9ff
        m.glass(face,u,y+.11,.094,dx-.047,dy-.185,4,tint)
        if(balcony)s.balcony(face,u,y+.08,dx-.22,steel,.7)
        if(row%3===0)b.strip(face,u+dx/2,y,.105,.063,dy*3,solid,silver)
      }
      m.strip(face,0,y,.113,w,.116,solid,0x353f4a)
    }
    m.strip(face,0,107.66,.093,w,1.31,solid,glassBlue)
    m.box(face,0,109,.05,w+.23,.21,.36,steel)
  },[],0x78848a)
  s.body(rect(4.1,15.4,34,9.3),109,112.3,0x8f9290,rib,(face,w)=>{
    b.strip(face,0,109.4,.05,w*.91,2.24,louvre)
  })
  for(const side of sides){
    s.equipment(3+side*23.4,16,109,5.6,4.1,1.65)
    const sign=at(f,16,14.8+side*10,side<0?180:0)
    for(let i=-2;i<=2;i++)m.box(sign,i*5,110.38,0,.108,2.83,.15,steel)
    m.strip(sign,0,109.41,.097,21.75,2.23,s.atlas.sign('THE MERCHANT','#73322a','#ffb572'))
  }
  for(let i=-2;i<=2;i++){
    m.box(f,25.8+i*2.64,57.35,-7.6,2.58,2.1,8.58,concrete)
    b.cap(f,25.8+i*2.64,58.44,-7.6,2.54,8.45,0x978a79,rib)
  }
}
