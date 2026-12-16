import type { MeshLambertMaterial } from 'three'

// A classroom may be dark after hours while the next lab stays lit. The
// glazing batch stores four distinct vertices per panel, so the indexed
// vertex ID supplies one stable sample per room, independent of the camera.
export function classroomWindows(glass:MeshLambertMaterial) {
  const paint=glass.onBeforeCompile.bind(glass)
  glass.customProgramCacheKey=()=> 'science-window-light'
  glass.onBeforeCompile=(shader,renderer)=>{
    paint(shader,renderer)
    const declare='varying float vRoomLight;\n'
    shader.vertexShader=declare+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float room = floor(float(gl_VertexID)*.25);
      vRoomLight = fract(481.29*sin(1.079 + room*10.191));
    `)
    shader.fragmentShader=declare+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec2 cell = vec2(vMapUv.x,1.-vMapUv.y)*vec2(1536.,1024.);
        bool pane = cell.y<408. && cell.x<1232. ||
                    cell.y>=408. && cell.y<556. ||
                    cell.y>=556. && cell.y<672. && cell.x>1024.;
        if (pane) {
          float lamp = .086 + .89*smoothstep(.29,.48,vRoomLight);
          vec3 kelvin = mix(vec3(.84,.95,1.),vec3(1.,.76,.53),vRoomLight);
          totalEmissiveRadiance *= kelvin*lamp;
        }
      `)
      .replace('#include <opaque_fragment>',`
        if (pane) {
          // A faint, view-dependent reflection above the tree line. Vary
          // the blind level without losing the fitted frames and sashes.
          vec3 eye = normalize(vViewPosition);
          vec3 reflected = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
          float canopy = .13+.06*sin(reflected.z*22.)+.03*sin(reflected.x*47.);
          float sky = smoothstep(canopy-.04,canopy+.04,reflected.y);
          vec3 blue = mix(vec3(.11,.17,.24),vec3(.31,.46,.62),sky);
          float light = 1.-clamp(emissive.r,0.,1.);
          outgoingLight *= .87+.21*vRoomLight;
          outgoingLight += blue*(.05 + .21*sky)*light;
        }
        #include <opaque_fragment>
      `)
  }
}
