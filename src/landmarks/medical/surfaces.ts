import * as T from 'three'
import { atmosphere, createSky, type Lighting } from '../../sky'

export interface Pattern {
  tint: number
  kind: number
  across: number
  courses: number
  width: number
  height: number
  night: number
}
export type Finish = number | Pattern

// A single material covers the campus. Dimensions are in repeats per face.
// Most curtainwall color comes from the reflected sky and the room behind it.
const pattern = (tint: number, kind: number, across = 1, courses = 1,
  width = 1, height = 1, night = 0): Pattern =>
  ({ tint, kind, across, courses, width, height, night })

export const glass = (across: number, floors: number, tint = 0x476981, light = 0.72) =>
  pattern(tint, 1, across, floors, 0.982, 0.98, light)
export const masonry = (tint: number, across: number, floors: number, w = 0.62, h = 0.56, light = 0.58) =>
  pattern(tint, 2, across, floors, w, h, light)
export const jamesGlass = (across: number, floors: number) =>
  pattern(0x718eac, 3, across, floors, 0.983, 0.98, 0.83)
export const brick = (tint: number) => pattern(tint, 4)
export const metalScreen = (across: number, courses: number) =>
  pattern(0xaa765a, 5, across, courses)
export const glow = (tint: number, strength = 1) => pattern(tint, 6, 1, 1, 1, 1, strength)
export const panel = (tint: number, across: number, courses: number) =>
  pattern(tint, 7, across, courses)
export const paving = (tint: number, length: number, width: number, light = 0) =>
  pattern(tint,10,1,1,length,width,light)
export const dichroic = pattern(0x90ceba, 8)
export const deck = (across: number, floors: number) => pattern(0xd7d3ca, 9, across, floors)

export function campusMaterial(sky?: Lighting) {
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: sky ?? createSky(new T.Scene()).uniforms,
    vertexShader: `
      varying vec3 world, n, tone;
      varying vec2 tile;
      attribute vec4 surface;
      varying vec4 style;
      void main() {
        vec4 p = modelMatrix * vec4(position,1.);
        world=p.xyz;
        n=mat3(modelMatrix)*normal;
        tile=surface.x>9.5?position.xz/vec2(surface.y,surface.z):uv;
        tone=color;
        style=surface;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      ${atmosphere}
      uniform vec3 highSky, horizon, sunDir, sunColor, ambient;
      uniform float darkness, dusk, afterDark, elapsed;
      uniform sampler2D grain;
      varying vec3 world, n, tone;
      varying vec2 tile;
      varying vec4 style;

      float rand(vec2 p) {
        vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }

      // Analytic edges remain stable when a room shrinks below a pixel.
      float band(float t,float span,float footprint) {
        float w=max(footprint*.53,.0002);
        return mix(1.-smoothstep(span*.5-w,span*.5+w,abs(t-.5)),span,smoothstep(.28,.88,footprint));
      }
      vec3 cladding(vec3 N) {
        vec2 st=vec2(dot(world.xz,vec2(N.z,-N.x)),world.y)*vec2(4.2,12.);
        st.x+=mod(floor(st.y),2.)*.5;
        vec2 dw=fwidth(st);
        float joint=1.-band(fract(st.x),.951,dw.x)*band(fract(st.y),.90,dw.y);
        float fade=1.-smoothstep(.25,1.4,dw.y);
        float graininess=texture2D(grain,world.xz*.017+world.y*.031).r;
        float toneShift=(rand(floor(st))-.5)*.24*fade+(graininess-.5)*.13;
        return tone*(1.+toneShift)+vec3(.082,.077,.067)*joint*fade;
      }

      vec3 curtain(vec3 tint,vec3 N,vec3 eye,vec2 d,vec2 uv,float amount,float scatter) {
        vec2 id=floor(tile);
        float variation=rand(id);
        float room=rand(vec2(floor(id.x*.5),id.y));
        vec3 ray=reflect(-eye,N);
        float facing=clamp(dot(N,eye),0.,1.);
        float y=max(.0,ray.y+.022*(variation-.5));
        vec3 sky=mix(horizon,highSky,1.-exp(-y*(3.9+2.5*dusk)));
        vec2 skyUV=(ray.xz/(y+.055)*1.4+vec2(elapsed*.005,28.))/256.;
        float cloud=.62*texture2D(grain,skyUV).r+.38*texture2D(grain,skyUV*2.9).r;
        sky=mix(sky,mix(vec3(.94,.98,1.),vec3(.87,.48,.44),dusk),
          smoothstep(.53,.83,cloud)*smoothstep(.03,.26,y)*.69*(1.-afterDark));
        float solar=max(0.,dot(ray,sunDir));
        sky+=sunColor*(.47*pow(solar,11.)+1.55*pow(solar,125.))*(1.-afterDark);
        // At shallow angles the glazing reflects trees and the street below.
        float skyline=ray.y+(world.y-36.)*.003+(.5-texture2D(grain,ray.xz*.125).r)*.109;
        vec3 refl=mix(haze*vec3(.128,.183,.218),sky,smoothstep(-.08,.05,skyline));
        float reflectivity=.31+.27*pow(1.-facing,3.);
        // Additional daylight falls on the upper floors above the tree line.
        reflectivity+=.19*smoothstep(22.,109.,world.y)*(1.-.73*darkness);
        float interior=band(uv.y,.63,d.y);
        vec3 skyTint=mix(vec3(.35,.6,.77),vec3(.91,.98,1.),tint);
        vec3 base=tint*(.24+.19*variation)*(.95-.69*darkness);
        vec3 glazing=base+refl*skyTint*reflectivity;
        glazing*=mix(.79,1.07,interior)*(.84+.26*variation);
        vec3 warm=mix(vec3(1.,.56,.25),vec3(.83,.91,1.),rand(id+52.));
        float on=step(.56,room)*(.16+.71*room*room);
        // Shift the reflected ceiling and shade line fractionally behind
        // the outer panes as the observer moves along a window.
        vec2 tangent=vec2(N.z,-N.x);
        vec2 parallax=uv+vec2(dot(eye.xz,tangent),eye.y)*.21/max(.48,facing);
        float lamp=band(parallax.y-.215,.078,d.y)*band(parallax.x,.68,d.x);
        float blinds=band(uv.x,.90,d.x)*interior;
        float shade=step(.78,variation)*smoothstep(.29,.38,parallax.y)*blinds;
        glazing=mix(glazing,ambient*vec3(.47,.46,.435),.17*shade);
        glazing+=ambient*(.015*lamp+.014*interior*step(.78,room));
        float scale=mix(on,.27,smoothstep(.26,.93,d.x));
        glazing+=warm*amount*scale*(.056+darkness*darkness)*(.37*blinds+.68*lamp);
        float bar=band(uv.x,.968,d.x)*band(uv.y,.973,d.y);
        float sub=band(fract(uv.y+.27),.975,d.y);
        return mix((.27*glazing+.035*ambient),glazing,bar*sub)*scatter;
      }

      void main(){
        vec3 N=normalize(n);
        vec3 eye=normalize(cameraPosition-world);
        vec2 uv=fract(tile);
        vec2 d=fwidth(tile);
        float k=style.x;
        vec3 diffuse=ambient*(.685+.20*N.y)+sunColor*max(.0,dot(N,sunDir))*(.71-.42*afterDark);
        vec3 value=tone*diffuse;
        if(k<.5&&N.y>.99&&world.y>16.){
          vec2 roof=world.xz/vec2(2.9,5.8);
          vec2 r=fwidth(roof);
          float joint=band(fract(roof.x),.986,r.x)*band(fract(roof.y),.989,r.y);
          float luma=texture2D(grain,world.xz*.0094).r;
          value*=.762+.195*joint+.078*luma;
        }else if(k>.5&&k<3.5){
          vec3 tint=tone;
          float scatter=1.;
          if(k>2.5){
            // The James uses staggered frit strips and opaque blue spandrels.
            vec2 id=floor(tile);
            float seed=rand(vec2(id.x,floor((id.y+mod(id.x,2.))*.5)));
            float stripe=step(.68,seed)*band(uv.x,.61,d.x);
            float thin=band(uv.x,.092,d.x);
            tint=mix(vec3(.068,.16,.26),tone,.38+.52*seed);
            scatter=.75+.42*seed;
            value=mix(vec3(.74,.86,.90),vec3(.38,.52,.68),step(.79,seed))*diffuse;
            value=mix(curtain(tint,N,eye,d,uv,style.w,scatter),value,clamp(stripe+thin*.53,0.,1.));
          }else if(k>1.5){
            float opening=band(uv.x,style.y,d.x)*band(uv.y,style.z,d.y);
            vec3 wall=cladding(N)*diffuse;
            vec3 pane=curtain(vec3(.042,.088,.146),N,eye,d,uv,style.w,.57);
            float mullion=band(uv.x,.027,d.x);
            float ledge=band(uv.y+style.z*.5,.031,d.y)*band(uv.x,style.y+.05,d.x);
            value=mix(wall,mix(pane,wall*.48,mullion),opening)+diffuse*ledge*.17;
          }else value=curtain(tint,N,eye,d,uv,style.w,scatter);
        }else if(k>3.5&&k<4.5){
          value=cladding(N)*diffuse;
        }else if(k>4.5&&k<5.5){
          vec2 id=floor(tile);
          float seed=rand(id);
          float slot=step(.71,seed)*band(uv.x,.49,d.x)*band(uv.y,.84,d.y);
          float seam=band(uv.x,.96,d.x)*band(uv.y,.976,d.y);
          value*=mix(.61,1.,seam)*(.77+.29*seed);
          value=mix(value,vec3(.036,.041,.049)*(.88-.7*darkness),slot);
          value+=vec3(.30,.20,.103)*darkness*slot*step(.8,seed);
        }else if(k>5.5&&k<6.5){
          value=tone*(1.+style.w*darkness);
        }else if(k>6.5&&k<7.5){
          float joint=band(uv.x,.982,d.x)*band(uv.y,.978,d.y);
          value*=mix(.48,1.,joint)*(.972+.052*rand(floor(tile)));
        }else if(k>7.5&&k<8.5){
          float angle=dot(N,eye);
          vec3 film=.49+.43*cos(vec3(0.,2.,4.)+angle*7.+world.y*.12+world.z*.17);
          value=mix(film,vec3(.57,.73,.73),.28)*(.24+.72*diffuse-.156*darkness);
        }else if(k>9.5){
          float slab=band(uv.x,.99,d.x)*band(uv.y,.99,d.y);
          float rough=texture2D(grain,world.xz*.36).r;
          value*=.73+.211*slab+.088*rough+.072*(rand(floor(tile))-.5);
          vec2 p=vec2(fract(tile.x*.3125)-.5,fract(tile.y*.34)-.5);
          value+=vec3(.31,.22,.119)*style.w*darkness*exp(-6.*dot(p,p));
        }else if(k>8.5){
          float slit=band(uv.y+.095,.66,d.y)*band(uv.x,.917,d.x);
          float strip=band(uv.y-.154,.045,d.y)*band(uv.x,.73,d.x);
          value=mix(value,vec3(.018,.023,.034),slit)+vec3(.78,.76,.58)*strip*(.2+.8*darkness);
        }
        gl_FragColor=vec4(fogged(value,length(cameraPosition-world)),1.);
        #include <colorspace_fragment>
      }`,
  })
}
