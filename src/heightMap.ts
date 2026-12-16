import * as T from 'three'
import { columns, rows } from './elevation'

// A pair of normalized bytes allows bilinear terrain sampling on WebGL 2
// without requiring linear float filtering. Trim the outer border of the
// grid so even the full map fits a 4096-pixel device texture.
const heightMap = new T.DataTexture(new Uint8Array(2),1,1,T.RGFormat)
heightMap.minFilter = heightMap.magFilter = T.LinearFilter
heightMap.needsUpdate=true
export const heightUniforms={heightMap:{value:heightMap}}
export const heightShader=`
  uniform sampler2D heightMap;
  float groundAt(vec2 xz) {
    vec2 coord=(xz+vec2(3073.,4097.))/vec2(6144.,8192.);
    vec2 h=texture2D(heightMap,coord).rg;
    return dot(h,vec2(2.55,81.6));
  }
`

export function uploadHeights(values:Uint16Array) {
  const w=columns-1,h=rows-1
  const data=new Uint8Array(w*h*2)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const v=values[j*columns+i], k=(j*w+i)*2
    // Limit the carry between channels to 32 cm. This keeps bilinear
    // interpolation error below the pavement offset on low precision GPUs.
    data[k]=v&31
    data[k+1]=v>>5
  }
  heightMap.image={data,width:w,height:h}
  heightMap.needsUpdate=true
}
