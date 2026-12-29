// Woods, villages, troops and the land beyond the map of a land battle in 3D for the Apple TV app, which makes them with the code of the
// website. scripts/tv-maps.mjs packs it into a file of its own, TV/FieldBuilder.swift runs it and TV/FieldView.swift draws what it gives.
import {growth} from '../battleGrowth.js'
import {works} from '../battleWorks.js'
import {troops} from '../battleTroops.js'
import {bannerForm,bannerKind} from '../battleBanners.js'
import {flagFor} from '../battles/flags.js'
import {surroundings} from '../battleLand.js'
import {sceneOf} from '../battles/scenes.js'

// The corners as the shaders of TV/Field.metal read them. What a form does not have stays 0.
const plant=[['position',3],['normal',3],['aColour',3],['aMore',1]],figure=[['position',3],['aAim',3],['normal',3],['aColour',4],['aLimb',1]],around=[['position',3],['uv',2],['out1',1]],banner=[['position',3],['normal',3],['uv',2],['aColour',4],['aCloth',2]]
/** plan: its size, 1200 by height. cover: {data, width, height} of the picture with woods, houses and water, photo the same of an air photo or
    null. kinds: the figures needed, as troops() of src/battleTroops.js names them. units: army and English name of each, for the flags. Gives lists of numbers, and words that say as JSON what they are. */
export function build(id,height,cover,photo,kinds,colours,units){
  const look=sceneOf(id),data=[],known=new Map(),W=1200
  const mesh=(g,given)=>{
    const key=g.attributes.position
    if(known.has(key))return known.get(key)
    const n=key.count,size=given.reduce((s,[,c])=>s+c,0),out=new Float32Array(n*size)
    let o=0
    for(const [name,c] of given){
      const a=g.attributes[name]
      if(a)for(let i=0;i<n;i++)for(let k=0;k<c;k++)out[i*size+o+k]=a.array[i*a.itemSize+k]
      o+=c
    }
    data.push(out,g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i))
    known.set(key,data.length-2)
    return data.length-2
  }
  const at=([x,y])=>[x-W/2,y-height/2],drawn=[],scene={add:(...m)=>drawn.push(...m)}
  const far=mesh(surroundings(W,height,(x,z)=>[x/W+.5,.5-z/height]),around)
  // Every tree and house: x, z, size, turn and shade. Those that throw a shadow stand in a list of their own.
  const all=[],dark=[],squares=[]
  const place=({attributes:{iAt,iTint}},n)=>{const from=all.length/7;for(let i=0;i<n;i++)all.push(...iAt.array.subarray(i*4,i*4+4),...iTint.array.subarray(i*3,i*3+3));return from}
  const shade=(iAt,n)=>{const from=dark.length/4;for(let i=0;i<n*4;i++)dark.push(iAt.array[i]);return from}
  for(const s of growth(scene,{},{at,plan:{height},cover,photo,scene:look,phone:false}).squares){
    const [near,plain]=s.meshes.map(m=>mesh(m.geometry,plant))
    squares.push({tree:s.thin,near,plain,dark:mesh(s.dark.geometry,plant),from:place(s.meshes[0].geometry,s.n),count:s.n,shade:shade(s.dark.geometry.attributes.iAt,s.edge),edge:s.edge,
      reach:Math.min(s.reach,1e6),box:[s.box.min.x,s.box.min.z,s.box.max.x,s.box.max.z]})
  }
  // The obstacles on a beach, each kind with its shadow
  const built=[]
  if(look.works){
    drawn.length=0
    works(scene,{},{at,...look.works})
    for(let i=0;i<drawn.length;i+=2){
      const [solid,under]=[drawn[i].geometry,drawn[i+1].geometry],n=solid.instanceCount
      built.push({mesh:mesh(solid,plant),dark:mesh(under,plant),from:place(solid,n),count:n,shade:shade(under.attributes.iAt,n)})
    }
  }
  const {bins}=troops(scene,{},{colours,dress:look.dress,kinds:new Set(kinds),phone:false,bare:true})
  const figures=Object.fromEntries(Object.entries(bins).map(([key,levels])=>[key,levels.map(l=>({mesh:mesh(l.g,figure),dark:mesh(l.under,figure),room:l.room}))]))
  // Which flag each unit has: its kind and its number in the picture that src/tv/flags.js draws.
  const keys=units.map(([army,name])=>flagFor(id,[army,,name])),sheet=[...new Set(keys.filter(k=>k&&k!=='signum'))],kindsOf=[...new Set(keys.filter(Boolean).map(bannerKind))]
  const flags={sheet,forms:kindsOf.map(k=>mesh(bannerForm(k),banner)),of:keys.map(k=>k?[kindsOf.indexOf(bannerKind(k)),Math.max(0,sheet.indexOf(k))]:null)}
  const placed=data.length
  data.push(Float32Array.from(all),Float32Array.from(dark))
  return {data,words:JSON.stringify({around:far,squares,works:built,figures,flags,placed})}
}
