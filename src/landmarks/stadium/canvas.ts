import * as THREE from 'three'

export function canvas(w: number, h: number, paint: (pen: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  const pen = sheet.getContext('2d')!
  paint(pen)
  const texture = new THREE.CanvasTexture(sheet)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
