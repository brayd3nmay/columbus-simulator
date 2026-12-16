import * as T from 'three'
import { random } from '../../data'

// The route signs, street banners and posters use one locally drawn atlas.
// Stop references correspond to OSM public_transport platforms along High.
export const stops = [
  [-2277.4,'Lane Ave','7537'], [2068.1,'Woodruff Ave','1192'],
  [-1975.6,'18th Ave','3957'], [-1694.8,'15th Ave','1295'],
  [1616.9,'15th Ave','1190'], [-1454.5,'13th Ave','1296'],
  [1415.1,'13th Ave','1189'], [1256.6,'Chittenden','1188'],
  [-1206.8,'Chittenden','1297'], [-967.4,'10th Ave','1298'],
  [922.2,'9th Ave','5983']
] as const

type Paint = (c:CanvasRenderingContext2D)=>void
function texture(size:number,paint:Paint) {
  const image=document.createElement('canvas')
  image.width=image.height=size
  paint(image.getContext('2d')!)
  const map=new T.CanvasTexture(image)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

function graphics() {
  return texture(1024,c=>{
    // Each sign is drawn in a 256 by 256 cell. Account for the final aspect
    // ratio in the painted art instead of stretching a generic text label.
    function tile(i:number,bg:string,paint:Paint) {
      c.save()
      c.translate(i%4*256,Math.floor(i/4)*256)
      c.beginPath(); c.rect(0,0,256,256); c.clip()
      c.fillStyle=bg; c.fillRect(0,0,256,256)
      c.textAlign='center'; c.textBaseline='middle'
      paint(c)
      c.restore()
    }
    const red='#c21336',white='#fffdf3',ink='#172e43'
    function label(text:string,x:number,y:number,size:number,color:string,w=222) {
      c.fillStyle=color
      c.font='bold '+size+'px Arial, sans-serif'
      c.fillText(text,x,y,w)
    }
    const bar=(color:string,x:number,y:number,w:number,h:number)=>{
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    stops.forEach(([,street,id],i)=>tile(i,white,()=>{
      bar(red,0,0,256,54)
      label('COTA',128,29,38,white)
      bar(ink,82,64,92,60)
      bar('#a3d1df',88,71,80,27)
      for(const x of [96,158]){
        bar(white,x,107,8,7)
        bar(ink,x,121,9,10)
      }
      label('BUS STOP',128,152,23,ink)
      label(street,128,188,27,ink)
      bar(ink,0,215,256,44)
      label('STOP  '+id,128,236,20,white)
    }))
    tile(11,red,()=>{
      bar('#ec3c48',0,0,256,5)
      bar('#93102a',0,220,256,36)
      c.save()
      c.translate(128,68)
      // Seven leaflets of a buckeye, stamped onto the scarlet pennants.
      c.scale(1.63,.84)
      for(const a of [-1.99,-1.31,-.67,0,.67,1.31,1.99]) {
        c.save(); c.rotate(a)
        const h=62-11*Math.abs(a)
        c.beginPath(); c.moveTo(0,0)
        c.bezierCurveTo(-8,-h*.47,-19,-h*.6,0,-h)
        c.bezierCurveTo(19,-h*.6,8,-h*.47,0,0)
        c.fillStyle=white; c.fill()
        c.restore()
      }
      bar(white,-2,0,4,44)
      c.restore()
      label('HIGH',128,137,53,white)
      label('STREET',128,185,39,white)
      label('COLUMBUS',128,239,17,white)
    })
    tile(12,'#ede5d2',()=>{
      bar(ink,0,0,256,67)
      label('N HIGH ST',128,35,38,white)
      bar('#d4def0',0,110,256,86)
      bar('#a0ba89',150,67,47,148)
      for(let i=0;i<7;i++)bar(white,0,78+i*20,256,5)
      bar(white,46,68,13,146);bar(white,210,68,12,146)
      bar(red,122,69,13,141)
      for(let i=0;i<4;i++) {
        c.beginPath();c.arc(128,80+i*39,8,0,Math.PI*2)
        c.fillStyle=ink;c.fill()
      }
      bar(red,0,213,256,44)
      label('COTA    •    TRANSIT',128,235,21,white)
    })
    tile(13,'#123649',()=>{
      for(let i=0;i<6;i++) {
        c.fillStyle=i%2?'#ffc36b':'#e44927'
        c.beginPath(); c.arc(127,115,106-i*15,0,Math.PI*2); c.fill()
      }
      for(let i=0;i<13;i++) {
        const h=22+((i+3)*27)%67
        bar(ink,16+i*17,184-h,16,h)
      }
      bar(ink,0,171,256,90)
      label('COLUMBUS',128,202,36,white)
      label('L I V E   M U S I C',128,235,18,'#ffc36b')
    })
    tile(14,'#263839',()=>{
      c.strokeStyle='#f2e8d6'
      c.lineWidth=4;c.strokeRect(12,10,232,236)
      label('OPEN',128,54,51,white)
      label('P A T I O',128,103,27,'#dfce90')
      bar(white,54,130,148,3)
      label('COME ON IN',128,160,20,white)
      label('→',128,207,51,white)
    })
    tile(15,'#e8ebec',()=>{
      bar(red,0,0,256,77)
      label('CAMPUS',128,41,39,white)
      label('N HIGH ST',128,106,28,ink)
      label('THE OVAL',128,148,26,ink)
      label('↑   LANE AVE',128,191,25,ink)
      label('↓   DOWNTOWN',128,229,25,ink)
    })
  })
}

function concrete() {
  const rng=random(3912)
  const map=texture(512,c=>{
    for(let i=0;i<3;i++)for(let j=0;j<3;j++) {
      const x=i*512/3,y=j*512/3
      const shade=Math.round(172+rng()*16)
      c.fillStyle='rgb('+shade+','+(shade-6)+','+(shade-15)+')'
      c.fillRect(x,y,172,172)
      c.fillStyle='#817a70'
      c.fillRect(x,y,2.1,171);c.fillRect(x,y,171,2.1)
      c.fillStyle='#cac2b6'
      c.fillRect(x+2,y+2,1,169);c.fillRect(x+2,y+2,169,1)
    }
    const px=c.getImageData(0,0,512,512)
    for(let i=0;i<px.data.length;i+=4) {
      const v=(rng()-.5)*39
      for(let k=i;k<i+3;k++)px.data[k]+=v
    }
    c.putImageData(px,0,0)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

export function materials() {
  const laminate=(map:T.Texture|null=null)=>{
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map})
    mat.forceSinglePass=true
    return mat
  }
  const printed=laminate(graphics())
  printed.emissiveMap=printed.map
  printed.emissive.setHex(0xffffff)
  printed.emissiveIntensity=.69
  printed.userData.night=true
  const luminous=laminate()
  luminous.emissive.setHex(0xffe1b7)
  luminous.emissiveIntensity=2.05
  luminous.userData.night=true
  const glass=laminate()
  Object.assign(glass,{opacity:.27,transparent:true,depthWrite:false})
  const paving=laminate(concrete())
  // Let baked tree shadows and light pools show through the concrete.
  Object.assign(paving,{opacity:.61,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  const shade=new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2.5,polygonOffsetUnits:-3,
    map:texture(64,c=>{
      const fade=c.createRadialGradient(32,32,0,32,32,32)
      fade.addColorStop(0,'rgba(5,7,11,.61)')
      fade.addColorStop(.53,'rgba(12,10,15,.32)')
      fade.addColorStop(1,'rgba(9,10,14,0)')
      c.fillStyle=fade;c.fillRect(0,0,64,64)
    })
  })
  shade.forceSinglePass=true
  const pool=new T.MeshBasicMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,
    blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2.5,polygonOffsetUnits:-3,
    map:texture(64,c=>{
      const fade=c.createRadialGradient(32,32,0,32,32,32)
      fade.addColorStop(0,'#ffd68a94')
      fade.addColorStop(.46,'#ffb95847')
      fade.addColorStop(1,'#f9904400')
      c.fillStyle=fade;c.fillRect(0,0,64,64)
    })
  })
  pool.forceSinglePass=true
  return [laminate(),printed,luminous,glass,paving,shade,pool]
}
