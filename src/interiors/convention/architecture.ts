import { BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { type Room, pi } from '../shop/room'
import { paint } from '../shop/print'
import { finish as f } from '../shop/light'

const shell = 0xece9e3
const metal = 0xb0b3b7
const ink = 0x31313a
const top = 7.8
const lip = 3.04

/** Sweep each luminous diffuser along its own planar spline, keeping the cross
 * section upright through the inflections. The fittings share a single mesh. */
function pendants(r: Room) {
  const vertices: number[] = [], colors: number[] = [], indices: number[] = []
  function band(height: number, points: [number, number][]) {
    const path = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, height, z)))
    const steps = Math.ceil(path.getLength() * 9)
    const stations = path.getSpacedPoints(steps)
    let last = 0
    for (let i = 0; i <= steps; ++i) {
      const p = stations[i]
      const d = path.getTangentAt(i / steps)
      const offset = vertices.length / 3
      for (const [u, v, tint] of [
        [-.086, .147, 0x9598a4], [-.086, .006, 0xebeef7], [-.078, 0, 0xfff7e8],
        [-.075, -.022, 0xfffdf9], [.075, -.022, 0xfffdf9], [.078, 0, 0xfff7e8],
        [.086, .006, 0xebeef7], [.086, .147, 0xa7a8b2],
      ]) {
        vertices.push(p.x + d.z * u, height + v, p.z - d.x * u)
        const c = new Color(tint)
        if (v > .003) c.multiplyScalar(.86 + .145 * d.z)
        colors.push(c.r, c.g, c.b)
      }
      if (i) for (let k = 0; k < 8; ++k) {
        const j = (k + 1) % 8
        indices.push(last + k, offset + k, offset + j, last + k, offset + j, last + j)
      }
      if (i === 0 || i === steps) for (let k = 1; k <= 6; ++k) indices.push(offset, offset + k, offset + k + 1)
      if (i % 18 === 4 || i === steps - 3 && i % 18 > 9) {
        r.cyl(p.x, (height + top) / 2, p.z, .0045, top - height, metal, f.brass)
        r.cyl(p.x, top - .025, p.z, .04, .048, metal, f.brass)
      }
      last = offset
    }
  }
  band(3.66, [[-5.7,-7.2],[-3.92,-7.63],[-2.38,-6.4],[-2.2,-4.48],[-3.54,-2.28],[-3.81,-.38],[-2.55,1.12],[-.66,1.38],[1.03,.46],[1.82,-1.6],[2.92,-3.12],[4.86,-3.53],[6.71,-2.68],[7.45,-.94],[6.72,.83],[5.09,1.71]])
  band(3.15, [[-5.37,-4.86],[-5.75,-3.35],[-5.51,-1.24],[-4.58,.25],[-2.86,1.13]])
  band(3.07, [[-2.63,1.23],[-.57,2.15],[.81,3.65],[.92,5.63],[.1,6.89],[-1.64,7.44],[-3.25,6.58],[-3.99,5.04]])
  band(4.27, [[-2.33,-1.13],[-.28,-1.31],[.92,-2.1],[1.49,-3.7],[1.04,-5.13],[-.44,-6.23]])
  band(4.02, [[-2.49,4.82],[-2.94,2.97],[-2.24,1.04],[-.66,.42],[1.08,.85],[2.14,2.3],[3.36,3.14],[4.83,3.09],[6.36,2.17]])
  band(3.51, [[2.44,4.94],[4.02,4.32],[5.64,4.81],[6.17,6.35],[5.23,7.65],[3.54,7.81],[1.87,8.53],[1.31,10.17],[1.78,11.56],[3,12.16]])
  band(3.27, [[1.06,-7.38],[2.94,-7.92],[5.12,-7.62],[6.35,-6.32],[6.51,-4.86]])
  band(3.81, [[-5.41,10.57],[-3.65,9.8],[-1.58,10.39],[-.72,11.64],[-.86,12.82]])
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  r.scene.add(new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })))
}

function ceiling(r: Room) {
  // Continuous ceiling behind a dropped perimeter soffit.
  r.box(1, top + .1, 2, 17.4, .2, 24.4, 0xe6e4e2, f.plaster)
  for (const [x, z, w, d] of [
    [-22.3,-14,29.6,8], [-11.8,4,8.6,28], [12.8,0,6.6,36], [1,-15.8,17,11.6], [1,17.6,17,7.2],
  ]) {
    r.box(x, lip + .17, z, w, .34, d, 0xddd9d7, f.plaster)
  }
  function cornice(x: number, z: number, yaw: number, run: number) {
    r.frame(x,z,yaw,() => {
      const half = (top + lip) / 2
      r.box(0,half+.02,-.14,run,top-lip-.04,.27,0xb3afa7)
      const n = Math.round(run / 1.49), w = run / n
      for (let i = 0; i < n; ++i) {
        const u = (i+.5)*w-run/2
        r.box(u,half,.009,w-.012,top-lip-.015,.033,[0xd9d5ca,0xf2f1ee,0xe9e5da,0xd1cec7,0xe6e1da][i%5])
      }
      r.box(0,lip+.021,.018,run,.029,.035,0xbbb7b4,f.brass)
      r.box(0,top-.024,.05,run,.046,.12,0xfff2dc,f.glow)
    })
  }
  cornice(1,-10,0,17)
  cornice(-7.5,2,pi/2,24)
  cornice(9.5,2,-pi/2,24)
  cornice(1,14,pi,17)

  for (let ix = -12; ix < 4; ++ix) for (let iz = -7; iz < 7; ++iz) {
    const x = ix*3+1.5, z = iz*2.4+1.2
    if (x < -12 && z > -10) continue
    const high = x > -7.5 && x < 9.5 && z > -10 && z < 14
    const y = high ? top : lip
    if (high && ix % 3 === 0) {
      r.box(x,y-.017,z,.23,.035,.87,metal)
      for (const s of [-1,1]) r.box(x+s*.052,y-.038,z,.037,.011,.83,ink)
    } else {
      for (const s of high ? [-1,1] : [0]) {
        const u = x+s*.109
        r.cyl(u,y-.02,z,.077,.042,metal,f.brass)
        r.cyl(u,y-.043,z,.055,.012,0xfff8e4,f.glow)
      }
    }
  }
  for (const z of [-5.55,4.5,10.83]) r.box(1,top-.039,z,17,.076,.83,0xcac7c0)
}

function sign(text:string, sub:string) {
  return paint(600,94,c => {
    c.fillStyle='#182940'
    c.fillRect(0,0,600,94)
    c.fillStyle='#15a9c8'
    c.fillRect(0,0,8,94)
    c.fillStyle='#f5fdff'
    c.font='bold 38px Arial'
    c.fillText(text,26,46,520)
    c.fillStyle='#b1d7ec'
    c.font='23px Arial'
    c.fillText(sub,27,78,520)
    c.fillStyle='#47bdce'
    c.font='46px Arial'
    c.fillText('↑',552,58)
  })
}

/** Glazed vestibules bound the public café at both ends of the gallery. */
function doors(r:Room, x:number,z:number,yaw:number,w:number,title:string,sub:string,street=false) {
  r.frame(x,z,yaw,() => {
    r.box(0,1.55,-1.1,w,3.1,.2,street?0xdce9f7:0x92887e,street?16:0)
    for(const s of [-1,1]) r.box((w/2-.03)*s,1.53,-.62,.06,3.06,1.24,shell)
    for(let i=0;i<8;i++) {
      const u=(i-3.5)*w/8
      r.box(u,1.39,-.22,w/8-.018,2.78,.031,street?0xadd0dd:0x627483,street?16:f.glass)
      r.box(u,2.22,-.188,w/8-.018,.716,.024,street?0xe3e9ec:0x91a4ac,street?16:f.glass)
      r.box(u-w/16,1.4,-.156,.055,2.8,.084,0x434950,f.brass)
      r.box(u,.147,-.154,w/8,.29,.041,metal,f.brass)
      r.box(u,1.07,-.13,w/8,.08,.11,ink,f.brass)
      r.cyl(u+(i%2?-.35:.35)*w/8,1.106,-.061,.017,.52,metal,f.brass)
    }
    for(const y of [2.17,2.75])r.box(0,y,-.15,w,.064,.11,ink)
    r.box(0,2.86,-.096,w,.45,.25,shell)
    r.box(0,2.76,.069,3.12,.536,.16,ink)
    r.panel(sign(title,sub),0,2.76,.154,3.085,.503)
    r.box(0,.005,1.06,w-.28,.01,2.156,0x565356,f.knit)
    r.mark(0,1,3.8,title)
  })
}

function returns(r: Room) {
  const plate=paint(232,40,c=>{
    c.fillStyle='#202938'
    c.fillRect(0,0,232,40)
    c.fillStyle='#ffffff'
    c.textAlign='center'
    c.font='bold 19px Arial'
    c.fillText('TRAY RETURN',116,28)
  })
  for (const [x,z,yaw] of [[-10.95,10.67,0],[10.93,12.69,0]]) {
    r.frame(x,z,yaw,()=>{
      r.box(0,.474,0,1.174,.948,.623,0x766454,f.timber)
      r.box(0,.072,0,1.18,.144,.626,ink)
      r.box(0,.985,0,1.217,.081,.678,metal,f.brass)
      r.box(0,.74,.314,1.073,.301,.012,0x373338)
      r.panel(plate,0,.467,.318,.758,.127)
      for(let j=0;j<5;j++){
        r.box(.242,1.043+j*.022,.024,.419,.017,.331,0x893035).rotateY(.06*Math.sin(j))
      }
      r.block(0,0,1.22,.678)
    })
  }
}

export function architecture(r: Room) {
  r.box(-10,-.12,0,57,.24,44,0xffffff,f.floor)
  ceiling(r)
  for(const [x,z] of [[-4.5,-9],[-4.5,9],[4.5,-9],[4.5,-2.09],[4.5,9],[-14.5,-11.6],[-23.5,-11.6],[-32.5,-11.6]]) {
    const h=x< -12?lip:top
    r.box(x,h/2,z,.84,h,.84,shell)
    r.box(x,.088,z,.86,.176,.86,metal,f.brass)
    r.box(x,1.74,z,.843,.014,.843,metal)
    r.block(x,z,.85,.85)
    r.shadow(x,z,3,3)
    if(z===-2.09)for(const s of [-1,1]){
      r.box(x-.446,2.2,z+s*.31,.053,.135,.095,0xb6212d)
      r.box(x-.473,2.225,z+s*.31,.011,.042,.062,0xffd7c7,f.glow)
    }
  }
  doors(r,-36,-14,pi/2,8,'Hyatt Regency','Hotel lobby')
  doors(r,-12,14,pi/2,8,'Nationwide Boulevard','South entrance',true)
  doors(r,12,15,-pi/2,6,'Drury Inn','Skybridge access',true)
  doors(r,9,18,pi,6,'South Facility','Meeting rooms')
  r.box(-15.52,2.6,-14,.14,.586,4.054,ink)
  r.panel(sign('South Café','Food court  •  Level 1'),-15.596,2.6,-14,4.04,.573,-pi/2)
  r.panel(sign('Marketplace','Shops  •  Hyatt Regency'),-15.444,2.6,-14,4.04,.573,pi/2)
  for(const s of [-1,1]) r.cyl(-15.52,2.924,-14+s*1.6,.016,.281,metal)
  returns(r)
  pendants(r)
}
