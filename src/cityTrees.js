import * as T from 'three'
import {forest,kindOf,treePaint} from './trees.js'
import {haze} from './cityLight.js'

// The standard trees of src/trees.js in the light of the 3D cities.
const greens=['#4c6636','#577039','#40582f','#61773f'],dark=['#36502f','#405a36'],needles=['#4d5f3a','#566840','#455734']
/** A tree of a city, [x, z, y, height, luck], as src/trees.js wants it: up to .35 a cypress, up to .6 a pine, else a broad one. */
export function cityTree([x,z,y,h,luck]){
  const kind=luck<.35?'cypress':luck<.6?'pine':kindOf('round',x,z,h),inks=kind==='cypress'?dark:kind==='pine'?needles:greens
  return {x,y,z,h,kind,ink:inks[Math.floor(luck*997)%inks.length],span:[-1e9,1e9]}
}
/** light: the uniforms of src/cityLight.js. Gives {group, set(trees), update, plain, dispose}, see forest. */
export function cityTrees(renderer,light,phone){
  const uniforms={...light,uSun:light.toSun}
  const material=({head,varyings,vertex,paint})=>{
    const m=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.45,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms)
      const own=`varying vec3 vAt;varying vec3 vFace;${varyings}\n`
      s.vertexShader=own+head+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
        // The shadow of a tree does not fall on itself: its flat picture would cut it in two.
        .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=uSun*iAt.w*.8;\n#endif')
      s.fragmentShader=`uniform vec3 toSun;uniform vec3 glow;uniform float warm;uniform float dayAir;${own}${treePaint.fragment}\n`+s.fragmentShader
        .replace('#include <color_fragment>',`vec3 face=normalize(vFace),bend=vec3(0.);${paint}\ndiffuseColor.rgb=ink;`)
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(normal+(viewMatrix*vec4(bend,0.)).xyz);')
        // Leaves let the light of a low sun through.
        .replace('#include <aomap_fragment>','#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=ink*directionalLights[0].color*(.01+.12*pow(max(dot(normalize(vAt-cameraPosition),toSun),0.),3.));\n#endif')
        .replace('#include <fog_fragment>',haze)
    }
    m.customProgramCacheKey=()=>'city-tree-'+paint.length
    return m
  }
  const woods=forest(renderer,[],uniforms,{small:phone,material,kinds:['oak','linden','beech','fruit','cypress','pine']})
  return {...woods,set:list=>woods.set(list.map(cityTree))}
}
