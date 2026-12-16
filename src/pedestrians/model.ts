import * as T from 'three'

// Torso faces local +Z. Ring coordinates in meters, with the heel on y=0.
type Ring=[y:number, radiusX:number, radiusZ:number, centerZ?:number]
const skin=0, hair=1, top=2, pants=3, sole=4, dark=5, pack=6, lip=7, trim=8
export function personGeometry(level:number){
  const near=level===0, far=level===2
  const position:number[]=[], indices:number[]=[], joints:number[]=[]
  function part(joint:number, color:number, x:number, rings:Ring[], sides=near?9:far?4:6) {
    const base=position.length/3
    for(const [y,rx,rz,z=0] of rings)for(let j=0;j<sides;j++){
      const a=j*2*Math.PI/sides
      position.push(x+rx*Math.sin(a),y,z+rz*Math.cos(a))
      joints.push(joint,color)
    }
    for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){
      const a=base+(i-1)*sides+j,b=base+(i-1)*sides+(j+1)%sides
      indices.push(a,b,a+sides,a+sides,b,b+sides)
    }
    const last=base+(rings.length-1)*sides
    for(let j=1;j<sides-1;j++) indices.push(base,base+j+1,base+j,last,last+j,last+j+1)
  }
  if(far){
    part(0,top,0,[[.83,.195,.13],[1.45,.25,.134]])
    part(0,skin,0,[[1.46,.09,.1],[1.73,.105,.113]])
    part(0,hair,0,[[1.65,.14,.14],[1.79,.07,.09]])
    for(const s of [-1,1]){
      part(s,pants,s*.096,[[.028,.07,.075],[.89,.108,.109]])
      part(4*s,top,s*.236,[[.82,.065,.067],[1.44,.072,.075]])
    }
  } else {
    // The waistband overlaps the rotating trouser legs to keep the pelvis closed during stride.
    part(0,pants,0,[[.805,.143,.10],[.868,.185,.123],[.944,.169,.113]],near?10:6)
    // Knitted hem, dropped shoulders, neck, face and two overlapping layers of hair.
    part(0,top,0,near?[
      [.918,.184,.129],[.953,.19,.136],[.98,.184,.123],[1.10,.163,.122,.01],
      [1.30,.197,.13,.018],[1.41,.215,.109,.015],[1.47,.14,.085,.009],[1.49,.063,.072]
    ]:[[.916,.18,.124],[1.38,.213,.132,.015],[1.48,.10,.08]])
    part(0,skin,0,[[1.43,.068,.065],[1.56,.06,.057,.026]],near?8:4)
    part(0,skin,0,near?[
      [1.507,.041,.06,.066],[1.54,.077,.094,.041],[1.623,.089,.108,.038],
      [1.699,.085,.102,.024],[1.743,.06,.07,.024]
    ]:[[1.505,.068,.08,.042],[1.66,.091,.12,.031],[1.74,.06,.07]],near?12:6)
    part(0,hair,0,[[1.643,.084,.11,.016],[1.702,.1,.125,.027],[1.759,.065,.079,.027]],near?12:5)
    part(7,hair,0,[[1.567,.084,.064,-.036],[1.656,.1,.089,-.019]],near?10:4)
    part(8,pack,0,near?[
      [.936,.116,.063,-.167],[.97,.154,.086,-.174],[1.274,.15,.079,-.157],
      [1.374,.128,.072,-.14],[1.409,.069,.039,-.126]
    ]:[[.94,.139,.083,-.161],[1.39,.143,.073,-.131]],near?8:5)
    if(near){
      part(0,top,0,[[1.417,.112,.091,-.014],[1.469,.108,.090,-.021],[1.494,.077,.080,-.005]])
      part(0,skin,0,[[1.572,.018,.018,.141],[1.593,.014,.018,.146],[1.626,.008,.013,.132]],5)
      part(0,lip,0,[[1.549,.014,.004,.137],[1.554,.028,.005,.139],[1.56,.012,.004,.14]],6)
      part(0,hair,0,[[1.66,.089,.117,.024],[1.697,.103,.134,.025],[1.733,.093,.113,.031],[1.768,.04,.067,.029]],12)
      part(8,dark,0,[[1.001,.101,.026,-.256],[1.118,.103,.027,-.251],[1.138,.083,.022,-.246]],8)
      part(8,sole,0,[[1.24,.038,.005,-.233],[1.266,.038,.005,-.234]],4)
      part(0,sole,.079,[[1.286,.018,.008,.137],[1.295,.024,.009,.138],[1.324,.023,.008,.134]],5)
      part(0,trim,0,[[.911,.183,.131],[.944,.188,.134]],10)
      part(0,trim,0,[[.951,.004,.004,.136],[1.09,.005,.004,.132],[1.31,.005,.004,.149],[1.47,.004,.004,.094]],4)
      // Low crown with a curved bill, a few styles of campus jackets and knits.
      part(9,trim,0,[[1.661,.111,.128,.025],[1.723,.107,.133,.025],[1.768,.077,.097,.018],[1.789,.024,.04,.017]],12)
      part(9,trim,0,[[1.647,.088,.072,.147],[1.659,.093,.075,.147]],10)
      part(0,hair,-.042,[[1.635,.026,.024,.107],[1.689,.053,.033,.116],[1.719,.042,.026,.118]],7)
    }
    for(const s of [-1,1]){
      const leg=s*.093
      // Positive joint IDs are the right half of the body. The mirrored joints run half a cycle apart.
      part(s,pants,leg,near?[
        [.427,.062,.072],[.49,.076,.082],[.69,.088,.101],[.827,.098,.117],[.94,.085,.108]
      ]:[[.407,.064,.072],[.94,.099,.119]],near?8:4)
      part(s*2,pants,leg,near?[
        [.012,.052,.058],[.054,.061,.063],[.27,.071,.079,-.013],[.482,.066,.079],[.508,.06,.066]
      ]:[[.008,.055,.063],[.51,.076,.087]],near?8:4)
      part(s*3,sole,leg,[[0,.057,.132,.061],[.036,.064,.137,.062]],near?8:4)
      if(near)part(s*3,dark,leg,[[.027,.064,.137,.061],[.069,.057,.128,.051],[.115,.055,.062,-.004]],8)
      part(s*4,top,s*.21,near?[
        [1.073,.055,.059],[1.242,.069,.077],[1.398,.076,.079],[1.438,.052,.061],[1.452,.031,.04]
      ]:[[1.058,.057,.068],[1.439,.073,.083]],near?8:4)
      part(s*5,top,s*.212,near?[
        [.823,.046,.047],[.85,.049,.05],[1.032,.06,.071],[1.128,.054,.058]
      ]:[[.82,.045,.047],[1.112,.062,.067]],near?7:4)
      part(s*5,skin,s*.213,[[.677,.019,.024,.021],[.7,.029,.043,.013],[.772,.034,.049,.002],[.854,.031,.027]],near?7:4)
      if(near){
        part(10*s,sole,s*.21,[[1.253,.071,.079],[1.279,.074,.08]],8)
        part(10*s,sole,s*.21,[[1.291,.075,.082],[1.303,.076,.083]],8)
        part(s*5,trim,s*.212,[[.801,.045,.045],[.849,.047,.05]],7)
        part(s*3,sole,leg,[[.063,.039,.021,.105],[.082,.041,.019,.087],[.091,.036,.018,.061]],6)
        part(0,skin,s*.086,[[1.562,.011,.014,.026],[1.611,.019,.022,.024],[1.634,.011,.015,.023]],6)
        part(0,dark,s*.034,[[1.606,.009,.004,.137],[1.612,.012,.006,.139],[1.618,.007,.003,.138]],6)
        part(0,hair,s*.035,[[1.626,.021,.004,.135],[1.632,.022,.004,.137]],5)
        part(8,pack,s*.127,[[1.131,.018,.021,.075],[1.367,.023,.022,.122],[1.458,.025,.064,.042],[1.475,.019,.077,-.007]],5)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('joint',new T.Float32BufferAttribute(joints,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Preserve depth testing when a narrow sidewalk leaves no room to step aside.
export function cameraFade(fragment:string){
  return 'varying float coverage;\n'+fragment.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(coverage<1.){
      float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(coverage<=dither)discard;
    }
  `)
}

export function cloth(){
  const mat=new T.MeshLambertMaterial({emissive:0x0c0a09})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute vec2 joint;
      attribute vec4 pose, leftStep, rightStep, outfit;
      varying vec3 textile;
      varying float coverage;
      vec3 unpackDye(float hex) {
        vec3 rgb=mod(floor(hex/vec3(65536.,256.,1.)),256.)/255.;
        return pow(rgb,vec3(2.2));
      }
      mat2 rotateLimb(float a) {
        float c=cos(a),s=sin(a);
        return mat2(c,s,-s,c);
      }
    `+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        vec3 eye=cameraPosition-instanceMatrix[3].xyz;
        eye.y-=clamp(eye.y,.12,1.83);
        coverage=smoothstep(.39,.83,length(eye));
        vec3 body=position;
        vec4 stepAngles=joint.x>0.?rightStep:leftStep;
        float bone=abs(joint.x);
        float dye=joint.y;
        float style=mod(outfit.z,5.);
        if(bone==9.&&style!=1.)body=vec3(0.,1.12,0.);
        if(bone==10.){
          if(style==2.||style==4.)bone=4.;
          else body=vec3(0.,1.12,0.);
        }
        if(style==3.&&bone==5.)dye=0.;
        if(style==0.&&joint.x==0.&&dye==8.)dye=2.;
        if(dye<.5)textile=unpackDye(outfit.x);
        else if(dye<1.5)textile=unpackDye(outfit.y);
        else if(dye<2.5)textile=unpackDye(outfit.z);
        else if(dye<3.5)textile=unpackDye(outfit.w);
        else if(dye<4.5)textile=vec3(.88,.865,.8);
        else if(dye<5.5)textile=vec3(.018,.023,.031);
        else if(dye<6.5)textile=unpackDye(outfit.w)*.42+vec3(.014);
        else if(dye<7.5)textile=unpackDye(outfit.x)*vec3(.73,.39,.45);
        else textile=unpackDye(outfit.z)*.36;
        if(body.y>1.5){body.x*=1.08;body.z*=1.05;}
        if(bone==7.) {
          float lengthen=pose.z*clamp((1.66-body.y)*11.,0.,1.);
          body.y-=lengthen;
          body.z-=lengthen*.4;
          body.x*=1.+lengthen*1.7;
        }
        if(bone==8. && pose.w<.5)body=vec3(0.,1.1,0.);
        if(bone>=1. && bone<=3.) {
          mat2 upper=rotateLimb(stepAngles.x);
          vec2 hip=vec2(.90,0.);
          if(bone==1.){
            body.yz=hip+upper*(body.yz-hip);
            objectNormal.yz=upper*objectNormal.yz;
          } else {
            vec2 knee=hip+upper*vec2(-.44,0.);
            mat2 lower=rotateLimb(stepAngles.y);
            if(bone==2.){
              body.yz=knee+lower*(body.yz-vec2(.46,0.));
              objectNormal.yz=lower*objectNormal.yz;
            } else {
              vec2 foot=knee+lower*vec2(-.44,0.);
              mat2 shoe=rotateLimb(stepAngles.z);
              body.yz=foot+shoe*(body.yz-vec2(.074,0.));
              objectNormal.yz=shoe*objectNormal.yz;
            }
          }
        }else if(bone==4.||bone==5.){
          mat2 upper=rotateLimb(stepAngles.w);
          vec2 shoulder=vec2(1.39,0.);
          if(bone==4.){
            body.yz=shoulder+upper*(body.yz-shoulder);
            objectNormal.yz=upper*objectNormal.yz;
          }else{
            vec2 elbow=shoulder+upper*vec2(-.29,0.);
            mat2 lower=rotateLimb(stepAngles.w-.27);
            body.yz=elbow+lower*(body.yz-vec2(1.1,0.));
            objectNormal.yz=lower*objectNormal.yz;
          }
          body.x+=sign(joint.x)*.006;
        }
        if(bone<1.||bone>3.){
          float sway=body.y>1.5?pose.y*.26:pose.y;
          mat2 turn=rotateLimb(sway);
          body.xz=turn*body.xz;
          objectNormal.xz=turn*objectNormal.xz;
        }
        body.y+=pose.x;
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed=body;')
    shader.fragmentShader='varying vec3 textile;\n'+cameraFade(shader.fragmentShader)
      .replace('#include <color_fragment>','diffuseColor.rgb*=textile;')
  }
  return mat
}
