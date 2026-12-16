import * as THREE from 'three'

type Section = [x: number, y: number, z: number, radius: number]

// A small bronze buck on the north rail, a nod to Terry Allen's Scioto Lounge.
// Tapered rings keep the silhouette of the antlers and limbs in a single mesh.
export function bronzeBuck() {
  const vertices: number[] = []
  const indices: number[] = []
  const colors: number[] = []
  const up = new THREE.Vector3(0, 1, 0)
  const east = new THREE.Vector3(1, 0, 0)
  function sculpt(sections: Section[], sides = 8, patina = 0x63958a) {
    const points = sections.map(([x, y, z]) => new THREE.Vector3(x, y, z))
    const start = vertices.length / 3
    let across = east.clone()
    for (let i = 0; i < points.length; i++) {
      const tangent = new THREE.Vector3().subVectors(points[Math.min(i + 1, points.length - 1)],
        points[Math.max(i - 1, 0)]).normalize()
      if (Math.abs(tangent.dot(across)) > .97) across.copy(up)
      const normal = new THREE.Vector3().crossVectors(tangent, across).normalize()
      across.crossVectors(normal, tangent)
      for (let j = 0; j < sides; j++) {
        const angle = 2 * Math.PI * j / sides
        const v = points[i].clone()
          .addScaledVector(across, sections[i][3] * Math.cos(angle))
          .addScaledVector(normal, sections[i][3] * Math.sin(angle))
        const age = Math.sin(91 * v.y + 24 * v.x) * Math.cos(67 * v.x + 38 * v.z)
        const color = new THREE.Color(patina).multiplyScalar(.89 + .18 * age)
        vertices.push(v.x, v.y, v.z)
        colors.push(color.r, color.g, color.b)
        if (i === 0) continue
        const a = start + (i - 1) * sides + j
        const b = start + (i - 1) * sides + (j + 1) % sides
        indices.push(a, b, a + sides, a + sides, b, b + sides)
      }
    }
  }

  // Hips, shoulders, neck, and muzzle, looking upriver.
  sculpt([[0,.76,-8.08,0], [0,.82,-8.10,.15], [0,.93,-8.11,.21],
    [0,1.10,-8.19,.19], [0,1.26,-8.36,.20], [0,1.38,-8.50,.23],
    [0,1.44,-8.63,.19], [0,1.55,-8.73,.15], [0,1.73,-8.86,.12],
    [0,1.88,-8.92,.098], [0,1.94,-8.96,0]], 14)
  sculpt([[0,1.92,-8.81,0], [0,1.92,-8.87,.105], [0,1.91,-8.98,.134],
    [0,1.89,-9.06,.111], [0,1.84,-9.15,.076], [0,1.80,-9.25,.069],
    [0,1.80,-9.28,0]], 12)
  sculpt([[0,1.81,-9.22,0], [0,1.806,-9.265,.063], [0,1.805,-9.305,.038], [0,1.805,-9.312,0]], 8, 0x304339)
  sculpt([[0,1.02,-7.97,0], [0,.95,-7.86,.078], [0,.81,-7.81,.045], [0,.73,-7.81,0]])

  for (const s of [-1, 1]) {
    sculpt([[.11*s,.99,-8.1,0], [.13*s,.89,-8.11,.116], [.14*s,.75,-8.18,.086],
      [.146*s,.66,-8.18,.065], [.15*s,.49,-8.02,.045], [.16*s,.45,-8.01,.048],
      [.16*s,.23,-8.08,.031], [.16*s,.18,-8.11,.044], [.16*s,.13,-8.14,.052],
      [.16*s,.125,-8.14,0]])
    sculpt([[.12*s,1.46,-8.50,0], [.17*s,1.41,-8.56,.084], [.19*s,1.33,-8.67,.066],
      [.21*s,1.31,-8.87,.047], [.21*s,1.27,-9.00,.051], [.20*s,1.12,-9.06,.029],
      [.20*s,1.03,-9.08,.041], [.20*s,.99,-9.10,.036], [.20*s,.98,-9.10,0]])
    sculpt([[.06*s,1.94,-8.93,0], [.13*s,2.00,-8.90,.04],
      [.21*s,2.08,-8.85,.051], [.28*s,2.12,-8.83,0]])
    sculpt([[.091*s,1.923,-9.041,0], [.109*s,1.924,-9.054,.022],
      [.127*s,1.926,-9.055,0]], 8, 0x263629)
    sculpt([[.072*s,1.99,-8.96,.022], [.108*s,2.08,-8.89,.033],
      [.21*s,2.18,-8.77,.026], [.34*s,2.27,-8.80,.022], [.41*s,2.31,-8.92,.019],
      [.419*s,2.32,-9.07,.015], [.33*s,2.39,-9.24,0]], 7)
    sculpt([[.12*s,2.09,-8.87,.019], [.138*s,2.18,-8.96,.014], [.119*s,2.25,-9.03,0]], 6)
    sculpt([[.24*s,2.20,-8.78,.021], [.26*s,2.34,-8.78,.014], [.238*s,2.46,-8.79,0]], 6)
    sculpt([[.34*s,2.27,-8.8,.017], [.39*s,2.38,-8.83,.013], [.383*s,2.54,-8.85,0]], 6)
    sculpt([[.41*s,2.31,-8.93,.015], [.463*s,2.39,-8.97,.01], [.44*s,2.51,-9.04,0]], 6)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({
    vertexColors: true, shininess: 40, specular: 0xaca38f,
    emissive: 0x132422, emissiveIntensity: .60,
  }))
}
