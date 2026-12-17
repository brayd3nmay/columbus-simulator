import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mouseLook } from '../src/mouse-look.ts'
import type { Controller, Mode } from '../src/controller.ts'

function setup() {
  const win = new EventTarget()
  Object.assign(globalThis, { window: win, innerWidth: 1200, innerHeight: 800 })
  const view = Object.assign(new EventTarget(), { classList: { add() {}, remove() {} } })
  const turns: number[][] = []
  const camera = {
    mode: 'Walk' as Mode, suspended: false, busy: false, moving: false, auto: false, tour: null,
    turn(dx: number, dy: number) { turns.push([dx, dy]) },
  }
  const look = mouseLook(view as HTMLCanvasElement, camera as Controller)
  const move = (clientX: number, clientY = 400, extra = {}) =>
    look.move({ pointerType: 'mouse', clientX, clientY, buttons: 0, ...extra } as PointerEvent)
  return { win, view, camera, look, move, turns }
}

test('Walk and Fly follow the mouse without a click and remember separate toggles', () => {
  const { camera, look, move, turns } = setup()
  assert.ok(look.tick(10))
  move(300)
  move(330, 381)
  assert.equal(look.toggle(), false)
  move(350)
  camera.mode = 'Fly'
  assert.ok(look.tick(20))
  move(420)
  move(425, 410)
  camera.mode = 'Orbit'
  assert.ok(look.tick(30))
  move(300)
  move(350)
  assert.equal(look.toggle(), false)
  move(405)
  move(410)
  camera.mode = 'Walk'
  assert.equal(look.tick(40), false)
  assert.deepEqual(turns, [[30, -19], [5, 10], [8, 0]])
})

test('Alt, focus changes, drags, menus and touch never jump the view on return', () => {
  const { win, view, camera, look, move, turns } = setup()
  move(500)
  win.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Alt' }))
  move(600)
  move(625)
  win.dispatchEvent(new Event('blur'))
  move(510)
  move(520)
  view.dispatchEvent(new Event('pointerleave'))
  move(590)
  move(650, 400, { buttons: 1 })
  move(490)
  move(620, 400, { pointerType: 'touch' })
  move(480)
  for (const key of ['suspended', 'busy', 'moving', 'auto'] as const) {
    camera[key] = true
    look.tick(10)
    move(500)
    move(520)
    camera[key] = false
    move(610)
  }
  move(590)
  assert.deepEqual(turns, [[10, 0], [-20, 0]])
})

test('steady edge rotation stops at the controls, on a pointer warp, or on leaving', () => {
  const { view, look, move, turns } = setup()
  look.tick(10)
  move(1050)
  move(1199)
  look.tick(30)
  assert.deepEqual(turns.pop(), [20 * .39, 0])
  move(600)
  look.tick(50)
  assert.equal(turns.length, 1)
  move(1100, 170)
  move(1199, 40)
  look.tick(70)
  assert.equal(turns.length, 3)
  move(1199, 225)
  view.dispatchEvent(new Event('pointerleave'))
  look.tick(90)
  assert.equal(turns.length, 4)
})
