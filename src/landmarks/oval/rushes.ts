import {
  BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Mesh, MeshLambertMaterial, SRGBColorSpace,
} from 'three'
import { random } from '../../data'

// Draw the shoreline plants once. Each species has its own silhouette, with
// enough broad foliage behind the finer stems to hold up at oblique angles.
function foliageSheet() {
  const rng = random(1830)
  const sheet = document.createElement('canvas')
  const size = 256
  sheet.width = size*4
  sheet.height = size*2
  const c = sheet.getContext('2d')!
  c.lineCap = 'round'
  const green = ['#748e3a','#97ac4b','#72954b','#92ae64','#446b32','#50823f','#658739']
  const pick = (colors:string[])=>colors[Math.floor(rng()*colors.length)]
  const oval = (x:number,y:number,w:number,h:number,a:number,color:string)=>{
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,w,h,a,0,Math.PI*2)
    c.fill()
  }
  const line = (x:number,y:number,u:number,v:number,w:number,color:string)=>{
    c.strokeStyle=color
    c.lineWidth=w
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  for (let index=0; index<8; index++) {
    c.save()
    c.translate((index%4)*size,Math.floor(index/4)*size)
    c.beginPath()
    c.rect(5,4,246,248)
    c.clip()
    if (index<3) {
      // Sedge, cattail and a warm fringe of seed heads.
      for(let j=0; j<122; j++) {
        const base=57+rng()*142, x=11+rng()*235
        const tip=39+rng()*119+Math.abs(x-128)*.28
        const bend=tip-Math.abs(x-base)*.468
        const w=2+rng()*6
        c.fillStyle=pick(green)
        c.beginPath()
        c.moveTo(base-w,252)
        c.quadraticCurveTo((x+base)*.5-w,bend+6,x,tip)
        c.quadraticCurveTo((x+base)*.5+w,bend+18,base+w,252)
        c.fill()
      }
      if(index>0) for(let j=0; j<(index===1 ? 6 : 19); j++) {
        const x=35+rng()*182, h=32+rng()*87
        line(73+rng()*89,251,x,h+12,2.6,'#9a9c4e')
        if (index===1) line(x,h+19,x+(rng()-.5)*4,h-12,6.7,'#743f26')
        else for(let i=0; i<18; i++) {
          const dx=rng()*12-6
          oval(x+dx,h+i*1.73,2,5,dx*.08,pick(['#ede4b5','#e1bf79','#c6a463']))
        }
      }
    } else if(index<7) {
      // Broad-leaf planting beds, hydrangeas, coneflowers and golden daisies.
      for(let j=0; j<31; j++) {
        const x=17+rng()*222, y=61+rng()*122+Math.abs(x-128)*.21
        const dx=(128-x)*.3
        line(x+dx,254,x,y,4.1,'#4b7539')
        for (let k=0; k<7; k++) {
          const side=k%2===1?1:-1
          const v=(253-y)*k/7+y
          const u=x+side*9+dx*k/7
          oval(u,v,8+rng()*5,16+rng()*7,-side*.973,pick(green))
          line(u-side*12,v+9,u+side*8,v-5,1.69,'#8ca54d')
        }
      }
      if(index>3) for(let j=0; j<(index===4?9:22); j++) {
        const x=34+rng()*185, y=32+rng()*114+Math.abs(x-128)*.21
        line(x,184,x,y,2.47,'#62843f')
        if (index===4) {
          for(let k=0; k<61; k++) {
            const r=23*Math.sqrt(rng()), a=rng()*Math.PI*2
            oval(x+r*Math.cos(a),y+r*Math.sin(a)*.82,4.6,4.2,a,
              pick(['#e2e6b2','#fffee8','#c7d68a','#f4efd0']))
          }
        } else {
          for(let k=0; k<10; k++) {
            const a=Math.PI*k/5
            oval(x+Math.sin(a)*6.7,y+Math.cos(a)*5.6,2.7,6.8,-a,
              index===5?pick(['#ee8a9c','#f2a7c8','#ce628c']):pick(['#ffca30','#ffde71','#ffc324']))
          }
          oval(x,y-1,4.3,3.7,0,'#783b25')
        }
      }
    } else {
      for(let j=0; j<25; j++) {
        const x=15+rng()*224, h=91+rng()*151, drift=rng()*19-9.5
        line(x,0,x+drift,h,1.52,'#6a7b35')
        for(let k=4; k<h; k+=5.56) {
          const side=rng()<.5?-1:1
          oval(x+drift*k/h+4.77*side,k,2.28,9.584,-side*.63,pick(green))
        }
      }
    }
    c.restore()
  }
  const map=new CanvasTexture(sheet)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}

export class Rushes {
  private readonly position:number[]=[]
  private readonly uv:number[]=[]
  private readonly color:number[]=[]
  private readonly faces:number[]=[]
  private readonly rng=random(8176)
  private firstBranch=0

  plant(index:number, x:number,y:number,z:number, w:number,h:number) {
    const {position,uv,color,faces,rng}=this
    const start = rng()*Math.PI, tint=.78+rng()*.59
    for(let i=0;i<2;i++) {
      const a=start+i*Math.PI/2, lean=(rng()-.5)*.31
      const s=Math.sin(a)*w, c=Math.cos(a)*w, base=position.length/3
      for(const u of [0,1]) for(const v of [0,1]) {
        position.push(x+s*(u-.5)+c*lean*v,y+h*v,z+c*(u-.5)-s*lean*v)
        uv.push((index%4+u*.976+.012)*.25, (.5-Math.floor(index/4)*.5)+(v*.976+.012)*.5)
        const b=(.431+v*.877)*tint
        color.push(b,b,b)
      }
      faces.push(base,base+1,base+2,base+2,base+1,base+3)
    }
  }

  // Curved sprays follow the crown rather than hanging from horizontal planes.
  frond(x:number,y:number,z:number,angle:number,length:number,width:number,drop:number) {
    const {position,uv,color,faces,rng}=this
    if(!this.firstBranch)this.firstBranch=faces.length
    const tint=.79+rng()*.416, s=Math.sin(angle), c=Math.cos(angle), j=rng()-.5
    const slices=6
    for(let i=0; i<=slices; i++) {
      const t=i/slices, base=position.length/3
      for (const sign of [-1,1]) {
        const r=length*(1-(1-t)**3)+.17*Math.sin(6*t+angle)*sign
        const off=width*sign*(.071+.41*Math.sin(t*2.287))+j*t
        position.push(x+r*s+c*off,y+length*.72*Math.sin(t*Math.PI)-drop*t*t+sign*j*.487,z+r*c-s*off)
        uv.push(.875+sign*.12,.493-t*.487)
        const b=(1.27-t*.39)*tint
        color.push(b*.86,b,b*.94)
      }
      if(i<slices)faces.push(base,base+1,base+2,base+2,base+1,base+3)
    }
  }

  mesh() {
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(this.position,3))
    geometry.setAttribute('color',new Float32BufferAttribute(this.color,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(this.uv,2))
    geometry.setIndex(this.faces)
    geometry.computeVertexNormals()
    const map=foliageSheet()
    const m=new MeshLambertMaterial({
      map,side:DoubleSide,transparent:true,forceSinglePass:true,alphaTest:.38,vertexColors:true,
    })
    const wind={value:0}
    m.onBeforeCompile = shader=>{
      shader.uniforms.wind=wind
      shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float gust=sin(position.x*1.63+position.z*.56+wind*1.65);
        float flex = uv.x>.75 && uv.y<.5 ? (1.-uv.y*2.)*2.42 : fract(uv.y*2.);
        transformed.x+=gust*flex*.052;
        transformed.z+=gust*.018;
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
        #include <alphatest_fragment>
        diffuseColor.a=1.;
      `)
    }
    const mesh=new Mesh(geometry,m), full=this.faces.length, branches=this.firstBranch
    mesh.name='Sedges, cattails and flowering borders'
    mesh.onBeforeRender=(_,__,camera)=>{
      wind.value=performance.now()*.001
      const eye=camera.position
      const d=(eye.x+198)**2+(eye.z+1445)**2+eye.y**2
      const start=d<420**2 ? 0 : branches
      geometry.setDrawRange(start,d<876**2 ? full-start : 0)
    }
    return mesh
  }
}
