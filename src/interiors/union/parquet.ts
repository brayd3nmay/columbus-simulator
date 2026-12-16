import { Mesh, MeshBasicMaterial, PlaneGeometry, RepeatWrapping } from 'three'
import { storey } from './levels'
import { paint } from './surfaces'

/** Glossy maple planks, with soft reflections of the three coffers and east curtains.
 * Trace only the dominant light sources so the second room needs no extra render pass. */
export function parquet() {
  const wood = paint(1024, 1024, (c) => {
    let seed = 388
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    c.fillStyle = '#77513a'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 32; i++) {
      const x = i * 32
      for (let j = -1; j < 4; j++) {
        const t = rand(),
          y = j * 256 + ((83 * i) % 256)
        c.fillStyle = `rgb(${190 + 24 * t},${132 + 28 * t},${79 + 30 * t})`
        c.fillRect(x + 0.4, y + 0.4, 31.25, 255.2)
        for (let k = 0; k < 21; k++) {
          const center = x + 2 + rand() * 28
          c.beginPath()
          c.moveTo(center, y)
          c.bezierCurveTo(center + rand() * 12 - 6, y + 60, center - 3, y + 160, center, y + 256)
          c.strokeStyle = rand() > 0.5 ? '#ffd69242' : '#5827091c'
          c.lineWidth = 0.5 + rand() * 1.8
          c.stroke()
        }
      }
    }
  })
  wood.wrapS = wood.wrapT = RepeatWrapping
  wood.repeat.set(5, 11.5)
  const material = new MeshBasicMaterial({ map: wood })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 floorPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      floorPoint = (modelMatrix*vec4(position,1.)).xyz;`
      )
    shader.fragmentShader =
      'varying vec3 floorPoint;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 p = floorPoint.xz - vec2(25.4,6.4);
      vec2 edge = vec2(13.2,30.4) - abs(p);
      float rim = min(edge.x,edge.y);
      vec2 zone = vec2(abs(p.x),abs(mod(p.y+10.,20.)-10.));
      float pool = (1.-smoothstep(1.,9.,length(zone)));
      float sun = smoothstep(16.,30.4,p.y) * (1.-smoothstep(3.,12.,abs(p.x)));
      vec3 light = vec3(.76,.59,.52)*(.61+.56*pool)+vec3(.72,.83,1.)*sun;
      float glow = 1./(.32+pow(length(vec2(edge.x,mod(floorPoint.z,8.)-4.)),2.));
      light += vec3(.52,.27,.08)*glow;
      light *= .42+.58*smoothstep(.0,1.7,rim);
      float border = min(abs(rim-1.95),abs(rim-2.09));
      outgoingLight *= light * (.27+.73*smoothstep(.018,.035,border));
      vec3 ray = normalize(floorPoint-cameraPosition);
      vec3 reflected = vec3(ray.x, -ray.y, ray.z);
      vec2 ceiling = p + reflected.xz*7.3/max(.001,reflected.y);
      vec2 radius = vec2(abs(ceiling.x),abs(mod(ceiling.y+10.,20.)-10.));
      float sparkle = exp(-.13*dot(radius,radius));
      float shade = 1.-smoothstep(27.,34.,abs(ceiling.y));
      outgoingLight += vec3(.34,.23,.10)*shade*sparkle;
      float t = (30.4-p.y)/max(.001,reflected.z);
      vec2 windowPosition = vec2(p.x,0.) + t*reflected.xy;
      float gauze = .74-.24*cos(windowPosition.x*2.92);
      outgoingLight += vec3(.18,.21,.235)*gauze*(1.-smoothstep(4.,9.,windowPosition.y))
        *(1.-smoothstep(8.,13.,abs(windowPosition.x)))*smoothstep(.01,.4,reflected.z);
      #include <opaque_fragment>
    `
      )
  }
  const floor = new Mesh(new PlaneGeometry(26.4, 60.8), material)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(25.4, storey, 6.4)
  return floor
}
