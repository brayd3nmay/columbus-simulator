import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CircleGeometry, Color, CylinderGeometry,
  DoubleSide, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Quaternion,
  Scene, ShaderMaterial, SphereGeometry, Texture, Vector3
} from 'three'
import { clockFace, foliage, library, plaque, printAtlas, shadows, wood } from './textures'
import { finish, vertexShader, fragmentShader } from './light'
export { finish } from './light'

export const PI = Math.PI
export const box = new BoxGeometry()
export const quad = new PlaneGeometry()
export const tube = new CylinderGeometry(.5,.5,1,12)
export const orb = new SphereGeometry(.5,9,6)
export const disc = new CircleGeometry(.5,48)
export const shade = new CylinderGeometry(.13,.65,1,4,1,false,Math.PI/4)

type Shape = { matrices: Matrix4[]; colors: number[]; uvs: number[] }
type Obstacle = [number, number, number, number]

export class Model {
  readonly scene = new Scene()
  readonly obstacles: Obstacle[] = []
  readonly lobbyObstacles: Obstacle[] = []
  private readonly groups = new Map<BufferGeometry, Map<number, Shape>>()
  private readonly ao = shadows()
  private readonly lobbyAO = shadows(36,20,30,40)
  private transform = new Matrix4()

  place(x: number, y: number, z: number, yaw: number, draw: () => void) {
    const before = this.transform
    this.transform = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x,y,z))
    draw()
    this.transform = before
  }

  draw(geometry: BufferGeometry, color: number, x: number, y: number, z: number,
       w: number, h: number, d: number, style = finish.paint, yaw = 0, pitch = 0, roll = 0) {
    let groups = this.groups.get(geometry)
    if (!groups) this.groups.set(geometry, groups = new Map())
    let batch = groups.get(style)
    if (!batch) groups.set(style, batch = {matrices: [], colors: [], uvs: []})

    const rotation = new Quaternion().setFromEuler(new Euler(pitch, yaw, roll, 'YXZ'))
    const matrix = new Matrix4().compose(new Vector3(x,y,z), rotation, new Vector3(w,h,d))
    batch.matrices.push(matrix.premultiply(this.transform))
    batch.colors.push(color)
    const k = batch.matrices.length
    if (style === finish.books) batch.uvs.push(w / 5.4, .125, (k * .317) % 1, ((k*5) % 8) / 8)
    else if (style === finish.oak) batch.uvs.push(Math.max(w,d) / 2, Math.max(h, .34), k*.17, k*.37)
    else if (style === finish.prints) batch.uvs.push(.25,.5,((k-1)%4)*.25,Math.floor((k-1)%8/4)*.5)
    else batch.uvs.push(1,1,0,0)
  }

  cuboid(color: number, x: number, y: number, z: number, w: number, h: number, d: number, style = finish.paint) {
    this.draw(box, color, x,y,z,w,h,d,style)
  }

  shadow(x: number, z: number, w: number, d: number, opacity?: number, blur?: number) {
    const [cx,cz,dx,dz] = this.bounds(x,z,w,d)
    const sheet = this.transform.elements[13] < -3 ? this.lobbyAO : this.ao
    sheet.cast(cx,cz,dx,dz,opacity,blur)
  }

  private bounds(x: number, z: number, w: number, d: number): Obstacle {
    const c = new Vector3(x,0,z).applyMatrix4(this.transform)
    const e = this.transform.elements
    return [c.x,c.z,Math.abs(e[0]*w)+Math.abs(e[8]*d),Math.abs(e[2]*w)+Math.abs(e[10]*d)]
  }

  solid(x: number, z: number, w: number, d: number, pad = .23) {
    const [a,b,s,t] = this.bounds(x,z,w,d)
    const list = this.transform.elements[13] < -3 ? this.lobbyObstacles : this.obstacles
    list.push([a-s/2-pad,b-t/2-pad,a+s/2+pad,b+t/2+pad])
  }

  build() {
    const shadow = this.ao.bake(), lobbyShadow = this.lobbyAO.bake()
    const grain = wood()
    const maps = new Map<number,Texture>([
      [finish.oak,grain], [finish.floor,grain], [finish.books,library()], [finish.clock,clockFace()], [finish.leaves,foliage()],
      [finish.prints,printAtlas()],
      [finish.gallery,plaque('Thompson Gallery','1 2 5     /     L E V E L   1')],
      [finish.circulation,plaque('Circulation','T H O M P S O N   L I B R A R Y')],
      [finish.title,plaque('Grand Reading Room','2 0 0     /     R E F E R E N C E   C O L L E C T I O N')],
      [finish.stacks,plaque('Thompson Library','L E V E L   2     /     B O O K   T O W E R')],
      [finish.east,plaque('East Atrium','S T U D Y   G A L L E R I E S   /   S T A C K S')],
      [finish.route,plaque('←  Grand Reading Room      Buckeye Reading Room  →','2 0 0                                     2 6 0')],
      [finish.buckeye,plaque('Buckeye Reading Room','2 6 0     /     W E S T   A T R I U M')],
    ])
    const materials = new Map<number,ShaderMaterial>()
    for (const [geometry,groups] of this.groups) {
      for (const [style,batch] of groups) {
        let mat = materials.get(style)
        if (!mat) {
          const halo = style === finish.halo, glass = style === finish.glass
          mat = new ShaderMaterial({
            vertexShader, fragmentShader,
            uniforms: {
              style: {value:style}, pattern: {value:maps.get(style) ?? grain}, ao: {value:shadow}, lobbyAO: {value:lobbyShadow},
            },
            side: DoubleSide, transparent: halo || glass, depthWrite: !halo && !glass,
            ...(halo && {blending:AdditiveBlending}),
          })
          materials.set(style,mat)
        }
        const copy = geometry.clone()
        copy.setAttribute('tile', new InstancedBufferAttribute(new Float32Array(batch.uvs),4))
        const mesh = new InstancedMesh(copy,mat,batch.matrices.length)
        mesh.renderOrder = style === finish.halo ? 2 : style === finish.glass ? 1 : 0
        batch.matrices.forEach((m,i) => {
          mesh.setMatrixAt(i,m)
          mesh.setColorAt(i,new Color(batch.colors[i]))
        })
        this.scene.add(mesh)
      }
    }
    this.groups.clear()
    this.scene.background = new Color(0xc8dcf4)
  }
}
