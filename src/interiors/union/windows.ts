import { Mesh, PlaneGeometry, RepeatWrapping, ShaderMaterial } from 'three'
import { paint } from './surfaces'

/** Render the view through the glass at three depths so the tree line exhibits
 * parallax as the visitor crosses the lobby, without drawing a second city. */
export function glazing() {
  let seed = 9137
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const trees = paint(1536, 512, (c) => {
    for (let i = 0; i < 9; i++) {
      const x = i * 173 + 66,
        y = 129 + random() * 126
      const size = 68 + random() * 48
      c.fillStyle = '#745f49'
      c.fillRect(x - 4, y, 8, 512 - y)
      for (let k = 0; k < 22; k++) {
        const a = 2.4 * k,
          r = Math.sqrt(random()) * size
        const u = x + Math.cos(a) * r,
          v = y + Math.sin(a) * r
        c.strokeStyle = '#68563b'
        c.lineWidth = 2 + random() * 3
        c.beginPath()
        c.moveTo(x, y + 131)
        c.quadraticCurveTo(x + Math.cos(a) * 22, y + 53, u, v)
        c.stroke()
        for (let j = 0; j < 80; j++) {
          const angle = 2 * Math.PI * random(),
            d = 40 * Math.sqrt(random())
          c.fillStyle = ['#50723dbe', '#849b3bad', '#a2b53d91', '#d1b743a1', '#6f973cbf'][j % 5]
          c.beginPath()
          c.arc(u + Math.cos(angle) * d, v + Math.sin(angle) * d, random() * 6 + 1, 0, 2 * Math.PI)
          c.fill()
        }
      }
    }
  })
  const shops = paint(1536, 512, (c) => {
    for (let k = 0; k < 8; k++) {
      const x = k * 192,
        top = 75 + random() * 146
      c.fillStyle = ['#bb8067', '#d3aa86', '#ac7365', '#edd6b7'][k % 4]
      c.fillRect(x, top, 192, 512 - top)
      c.fillStyle = '#f9ead3'
      c.fillRect(x, top - 5, 192, 12)
      c.fillRect(x, 392, 192, 8)
      for (let j = 0; j < 4; j++) {
        for (let y = 347; y > top + 20; y -= 83) {
          c.fillStyle = '#fff4dd'
          c.fillRect(x + 12 + j * 45, y - 4, 34, 57)
          c.fillStyle = '#638498'
          c.fillRect(x + 16 + j * 45, y, 26, 49)
          c.fillStyle = '#adcccf'
          c.fillRect(x + 16 + j * 45, y, 26, 21)
        }
      }
      // Awnings and recessed storefronts across High Street.
      const canopy = ['#346365', '#9e3742', '#685043', '#364463'][k % 4]
      c.fillStyle = '#47403e'
      c.fillRect(x + 6, 402, 180, 110)
      c.fillStyle = '#5a737e'
      c.fillRect(x + 10, 430, 172, 73)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = '#302e31'
        c.fillRect(x + 44 * j + 9, 430, 4, 80)
        c.fillStyle = '#f4d58d'
        c.fillRect(x + 44 * j + 21, 448, 24, 3)
        c.fillStyle = '#8098a2'
        c.fillRect(x + 44 * j + 18, 468, 32, 6)
      }
      c.fillStyle = '#3b3130'
      c.fillRect(x + 72, 434, 48, 78)
      c.fillStyle = '#789199'
      c.fillRect(x + 77, 442, 38, 64)
      c.fillStyle = canopy
      c.fillRect(x + 1, 401, 190, 39)
      c.fillStyle = '#25202052'
      c.fillRect(x + 1, 433, 190, 7)
      c.fillStyle = '#f7e8b0'
      c.textAlign = 'center'
      c.font = 'bold 18px Georgia'
      c.fillText(['BOOKS', 'COFFEE', 'MARKET', 'BAKERY', 'NOODLES', 'TEA', 'PRINT', 'FLOWERS'][k], x + 96, 423)
    }
  })
  trees.wrapS = shops.wrapS = RepeatWrapping
  const material = new ShaderMaterial({
    uniforms: { trees: { value: trees }, shops: { value: shops } },
    vertexShader: `
      varying vec3 point;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D trees, shops;
      varying vec3 point;
      #include <logdepthbuf_pars_fragment>
      void main(){
        #include <logdepthbuf_fragment>
        vec3 pane=point;
        vec3 ray=normalize(point-cameraPosition);
        if (point.x < -20.) {
          // Turn the diner window to face the south end of the building.
          pane=vec3(-point.z-24.,point.y,-28.);
          ray=vec3(-ray.z,ray.y,ray.x);
        }
        vec2 slope=ray.xy/max(.025,abs(ray.z));
        bool east=pane.z>0.;
        vec3 light=mix(vec3(1.,.97,.85),vec3(.49,.78,1.),smoothstep(-.16,.52,ray.y));
        float ground = max(.0,-pane.y/min(-.001,ray.y));
        if(ray.y<0.){
          float d=ground*abs(ray.z);
          float x=pane.x+ground*ray.x;
          vec2 paving = abs(fract(vec2(x,d)*.63)-.5);
          float seam=smoothstep(.472,.499,max(paving.x,paving.y));
          light=vec3(.69,.63,.54)*(1.-.19*seam);
          bool walk=abs(x)<2.3 || abs(abs(x)-.69*d)<1.26 || abs(d-21.)<1.3;
          if (d>3. && !walk) light=vec3(.23,.45,.069)*(.97+.055*cos(x*2.4+.7*d));
          if (east && d>9. && d<18.) {
            light=vec3(.23,.25,.27);
            if(abs(d-13.5)<.13 || (fract(x*.16)>.52 && abs(abs(d-13.5)-2.1)<.078))
              light=vec3(.85,.79,.52);
            if (abs(x)<2.4 && fract(d*1.25)<.45) light=vec3(.88,.86,.81);
          }
          // Project the nearby tree canopies onto paving and grass.
          float shade=texture2D(trees,vec2(.52,0.)+vec2(x-1.6,d-.25)/vec2(41.,13.67)).a;
          float falloff=1.-smoothstep(1.2,6.,abs(d-8.));
          light*=1.-(.22+.53*shade)*falloff;
          light*=.68+.32*smoothstep(0.,2.3,d);
          light=mix(light,vec3(.94,.96,.83),smoothstep(18.,60.,d));
        }
        vec2 farPoint=pane.xy+slope*(55.-abs(pane.z));
        vec2 nearPoint=pane.xy+slope*(36.-abs(pane.z));
        vec4 distant=texture2D(shops,vec2(.63,0.)+farPoint/vec2(-54.,18.));
        vec4 canopy=texture2D(trees,vec2(.52,0.)+nearPoint/vec2(41.,13.67));
        vec4 grove=texture2D(trees,vec2(.7,0.)+farPoint/vec2(51.,17.));
        if(farPoint.y>0.&&farPoint.y<18.) {
          vec4 scene=east ? distant : grove;
          light=mix(light,scene.rgb,scene.a*.85);
        }
        if(nearPoint.y>0.&&nearPoint.y<13.67) light=mix(light,canopy.rgb,canopy.a*.89);
        light=mix(light,vec3(.96,.99,1.),.076+.23*pow(1.-abs(ray.z),2.));
        gl_FragColor=vec4(light*1.10,1.);
        #include <colorspace_fragment>
      }`,
  })
  material.addEventListener('dispose', () => {
    trees.dispose()
    shops.dispose()
  })
  const result: Mesh[] = []
  for (const s of [-1, 1]) {
    for (const [y, z, w, h] of [
      [5.26, 27.98, 14, 10.52],
      [14.3, 26.4, 12.1, 7.34],
    ]) {
      const pane = new Mesh(new PlaneGeometry(w, h), material)
      pane.position.set(0, y, s * z)
      pane.rotation.y = s > 0 ? Math.PI : 0
      result.push(pane)
    }
  }
  return result
}
