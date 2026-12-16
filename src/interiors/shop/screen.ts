import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { type Room } from './room'
import { mapOf, paint } from './print'
import { finish as f } from './light'
import { charcoal, steel } from './theme'

/** An original, silent, stylised broadcast. One canvas feeds all the screens in a room. */
export function television(r: Room) {
  const pitch = paint(416, 234, (c) => {
    c.fillStyle = '#20202b'
    c.fillRect(0, 0, 416, 234)
    for (let i = 0; i < 558; i++) {
      c.fillStyle = ['#ab2c3f', '#ffe7c0', '#74342b', '#485995'][i % 4]
      c.fillRect(r.t.random() * 416, r.t.random() * 43, 5, 2)
    }
    c.fillStyle = '#ede8e2'
    c.fillRect(0, 42, 416, 8)
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 2 ? '#397e42' : '#478f49'
      c.fillRect(i * 35, 50, 35, 190)
    }
    c.strokeStyle = '#dbf1d5'
    c.lineWidth = 2
    c.strokeRect(17, 56, 382, 165)
    c.beginPath()
    c.moveTo(208, 56)
    c.lineTo(208, 221)
    c.stroke()
    c.beginPath()
    c.ellipse(208, 139, 39, 27, 0, 0, Math.PI * 2)
    c.stroke()
    for (const x of [17, 341]) c.strokeRect(x, 88, 58, 102)
    c.fillStyle = '#e7dec9'
    for (const x of [4, 399]) c.fillRect(x, 120, 13, 41)
  })
  const live = paint(416, 234, (c) => c.drawImage(pitch, 0, 0))
  const c = live.getContext('2d')!
  const map = mapOf(live)
  map.generateMipmaps = false
  const material = new MeshBasicMaterial({ map })
  const geometry = new PlaneGeometry()
  let time = 0,
    last = -1
  const draw = (dt: number) => {
    time += dt
    if (time - last < 0.074) return
    last = time
    c.drawImage(pitch, 0, 0)
    const ballX = 208 + Math.sin(time * 0.57) * 112,
      ballY = 142 + 39 * Math.sin(time * 0.86)
    const runners: { x: number; y: number; home: boolean; id: number }[] = []
    for (const side of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const phase = time * 1.4 + i * 3.79 + side * 0.22
        const x =
          i === 0
            ? 208 + side * 173
            : i === 1
              ? ballX + side * 8
              : 208 + side * (97 - i * 10) + (ballX - 208) * 0.52 + 17 * Math.sin(phase)
        const y =
          i === 0
            ? 142 + 0.33 * (ballY - 142)
            : i === 1
              ? ballY + 2 * Math.cos(phase)
              : 79 + (i % 4) * 36 + 10 * Math.cos(phase)
        runners.push({ x, y, home: side === 1, id: i })
      }
    }
    runners.sort((a, b) => a.y - b.y)
    for (const p of runners) {
      c.save()
      c.translate(p.x, p.y)
      const stride = Math.sin(time * 14 + p.id) * 2
      c.fillStyle = '#16293476'
      c.beginPath()
      c.ellipse(3, 1, 8, 2, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#201f29'
      c.fillRect(-3, -5, 2, 6 + stride)
      c.fillRect(1, -5, 2, 6 - stride)
      c.fillStyle = p.id === 0 ? '#ffbd36' : p.home ? '#ff2947' : '#fff5e8'
      c.fillRect(-3.4, -12, 6.8, 8)
      c.fillRect(-5, -11 + stride, 10, 3)
      c.fillStyle = '#e6a980'
      c.beginPath()
      c.arc(0, -14, 2.46, 0, 2 * Math.PI)
      c.fill()
      c.restore()
    }
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(ballX, ballY - 3, 3.25, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#101d32'
    c.fillRect(9, 8, 211, 26)
    c.fillStyle = '#c31334'
    c.fillRect(9, 8, 5, 26)
    c.fillStyle = '#fff'
    c.font = 'bold 16px Arial'
    c.fillText('CMH    2   –   1    CIN', 21, 27)
    c.fillStyle = '#ffc453'
    c.fillText('78:' + String(Math.floor(time) % 60).padStart(2, '0'), 169, 27)
    c.fillStyle = '#421b32'
    c.fillRect(312, 9, 94, 24)
    c.fillStyle = '#fff'
    c.font = 'bold 13px Arial'
    c.fillText('MATCHDAY', 322, 26)
    map.needsUpdate = true
  }
  draw(0)
  r.animations.push(draw)
  return (x: number, y: number, z: number, w: number) => {
    const h = (w * 9) / 16
    r.box(x, y, z, w + 0.147, h + 0.15, 0.149, charcoal)
    r.box(x, y - h / 2 - 0.03, z + 0.08, 0.24, 0.019, 0.011, steel, f.brass)
    const tv = new Mesh(geometry, material),
      pose = r.transform(x, y, z + 0.088, w, h, 1)
    tv.position.copy(pose.position)
    tv.quaternion.copy(pose.quaternion)
    tv.scale.copy(pose.scale)
    r.scene.add(tv)
  }
}
