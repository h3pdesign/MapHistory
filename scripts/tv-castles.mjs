// Prepares the castles in 3D for Apple TV: TV/Castle.metal from the shader code of src/castles/view.js, and the words and the land of every
// castle. The app builds the castles themselves with the code of the website, see src/tv/castles.js and packBuilder in scripts/tv-maps.mjs.
import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {castles3d,planned} from '../src/castles/index.js'
import {castleOnMap} from '../src/castleNear.js'
import {picture} from '../src/castleWhere.js'
import {parts} from '../src/castles/halls.js'
import {SIDE} from '../src/castles/survey.js'
import {packBuilder} from './tv-maps.mjs'
import {packRegion} from './tv-regions.mjs'
import {shared} from '../src/castles/regionView.js'
import {land,masonry,noise,sky,soil,surfOf} from '../src/castles/view.js'

const root=new URL('../',import.meta.url)
async function shaders(file){
  // Pictures from above have north at the top. Rows run downwards in Metal, so that nothing is turned over there.
  const metal=s=>s.replace(/^uniform .*$/gm,'').replace(/textureLod\(uHeights,(.*?),float\(i\)\*\.9\)\.r/g,'heights.sample(smooth,$1,level(float(i)*.9)).r').replace(/textureLod\(uHeights,(spot[+-]d[xz]),0\.\)\.r/g,'heights.sample(smooth,$1,level(0.f)).r').replace(/texture2D\(uPlan,/g,'plan.sample(smooth,').replace(/texture2D\(uWide,/g,'wide.sample(smooth,')
    .replace(/vec2\(1\.,-1\.\)/g,'vec2(1.,1.)').replace(/\bvec([234])\b/g,'float$1').replace(/\bdFdx\(/g,'dfdx(').replace(/\bdFdy\(/g,'dfdy(').replace(/\bmod\(/g,'fmod(').replace(/\bcameraPosition\b/g,'light.eye')
    .replace(/\buLay\b/g,'float2(.94,.342)').replace(/\bu(Field|Grass|Dry|Soil|Rock|Tree|Path|Water|Fields|Around|Frame|Middle)\b/g,(_,name)=>'light.'+name[0].toLowerCase()+name.slice(1))
  const parts={NOISE:noise,SKY:sky,MASONRY:masonry,LAND:shared(land).replace('max(rim_.x,rim_.y)','max(rim_.x,rim_.y)*light.rim')}
  let made=await readFile(new URL('TV/Castle.metal.in',root),'utf8')
  for(const [name,code] of Object.entries(parts)){
    const next=metal(code).trim(),left=/\bu[A-Z]\w+|texture2D|textureLod|#include|gl_|\bmat[234]\b/.exec(next)
    if(left)throw Error(`Shader code of the castles not known to the TV app: ${left[0]}`)
    made=made.replace(`/* ${name} */`,()=>next)
  }
  if(made!==await readFile(file,'utf8').catch(()=>''))await writeFile(file,made)
}

/** Where a castle lies: the view of the map with its ground plan, and the small map of the country around in castles/<id>-where.json. */
async function whereabouts(out){
  const file=name=>readFile(new URL('public/'+name,root)),around=JSON.parse(await file('castles/around.json'))
  // castleNear.js asks for the list of castles as a page does.
  const {fetch}=globalThis
  globalThis.fetch=async name=>({ok:true,json:async()=>JSON.parse(await file(name))})
  await castleOnMap('').finally(()=>{globalThis.fetch=fetch})
  return async c=>{
    const spot=await castleOnMap(c.id)
    if(!spot)throw Error('No place on the map for '+c.id)
    const [en,de]=[false,true].map(german=>{
      const text=picture(around,spot.points,german),lines=kind=>text.match(new RegExp(`class="${kind}" d="([^"]*)"`))[1]
      const entity=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n))
      return {land:lines('land'),river:lines('river'),wide:lines('river wide'),lake:lines('lake'),border:lines('border'),open:lines('border open'),
        dots:[...text.matchAll(/class="dot" cx="([\d.-]+)" cy="([\d.-]+)"/g)].map(m=>[+m[1],+m[2]]),
        names:[...text.matchAll(/<text class="(\w+)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([^<]*)</g)].map(m=>({kind:m[1],x:+m[2],y:+m[3],side:m[4],text:entity(m[5])}))}
    })
    const {dots,names,...lines}=en
    await writeFile(`${out}/castles/${c.id}-where.json`,JSON.stringify({...lines,en:{dots,names},de:{dots:de.dots,names:de.names}}))
    const at=spot.plan?spot.plan.view:[...spot.points,400]
    return {map:{area:!spot.from&&planned[c.list]?.map||'ã',at:at.map(v=>+v.toFixed(5)),from:spot.from,span:spot.plan?.span,plan:!!spot.plan}}
  }
}

// The statues of these two would keep an Apple TV busy for about a minute, so they are built here. TV/CastleBuilder.swift builds all others.
const ready=['colossus','olympiazeus']
async function build(out){
  const castles=Function(await readFile(out+'/builder.js','utf8')+';return castles')()
  for(const id of ready){
    await castles.prepare(id)
    const {data,words}=castles.build(id,Uint8Array.from(await readFile(`${out}/castles/${id}.hull`)).buffer)
    await writeFile(`${out}/castles/${id}-made.json`,JSON.stringify({...JSON.parse(words),sizes:data.map(d=>d.byteLength)}))
    await writeFile(`${out}/castles/${id}-made.hull`,Buffer.concat(data.map(d=>Buffer.from(d.buffer,d.byteOffset,d.byteLength))))
  }
}

/** The words and views of all castles in castles.json, and the heights of their land. Their pictures come with the models, see scripts/tv-models.mjs. */
export async function packCastles(out){
  await mkdir(out+'/castles',{recursive:true})
  const list=[],regions=new Set(),place=await whereabouts(out)
  for(const c of castles3d){
    const castle=await c.load(),view=([at,from,up,far])=>({at,from,up,far})
    // A whole landscape with the castles in it.
    const region=castle.region===c.id
    if(castle.region&&!regions.has(castle.region)){regions.add(castle.region);await packRegion(out,castle.region)}
    list.push({id:c.id,name:c.name,place:c.place,years:c.years,text:c.about,usual:castle.usual,
      stages:castle.stages.map(([year,name,text,when])=>({year,name,text,when})),home:view(castle.home),
      sights:castle.sights.filter(s=>region||!s[7]).map(([name,at,from,up,far,year,sun])=>({name,...view([at,from,up,far]),year,sun})),
      cuts:castle.cuts.map(([name,way,place,look])=>({name,way,place,look:view(look)})),
      parts:parts.filter(p=>p.castle===c).map(({id,sight,name,text})=>{
        const own=rows=>{const i=rows.findIndex(row=>row[0][0]===sight);return i<0?undefined:i},at=own(castle.sights),cut=at===undefined?own(castle.cuts):undefined
        if(at===undefined&&cut===undefined)throw Error(`No place for ${id} in ${c.id}`)
        return {id,name,text,sight:at,cut}
      }),
      story:castle.story||[],about:castle.about,measured:!!(castle.survey||castle.unit),sources:castle.sources.map(([source])=>Array.isArray(source)?source:[source,source]),
      reach:castle.reach||150,farthest:castle.farthest||1500,bright:castle.bright||.98,haze:castle.haze||.000115,air:castle.air||['#8fb4d6','#dfe3dd'],sun:castle.sun||[232,38],shade:castle.shade||undefined,field:castle.field||undefined,pan:castle.pan,
      soil:{...soil,...castle.soil},fields:castle.fields??1,side:SIDE,sea:castle.sea&&{y:castle.sea.y,ink:castle.sea.ink||'#3f6470',surf:surfOf(castle)},cutStone:castle.cutStone||undefined,cutEarth:castle.cutEarth||undefined,region:region||undefined,within:region?undefined:castle.region,whole:['towers','wonders'].includes(c.list)?['Whole view','Ganze Ansicht']:planned[c.list]?.whole,...await place(c)})
    await copyFile(new URL(`public/castles/${c.id}.dem`,root),`${out}/castles/${c.id}.hull`)
  }
  await writeFile(out+'/castles.json',JSON.stringify(list))
  await packBuilder(out)
  await build(out)
  console.log(`Castles in 3D: ${list.length}`)
}
if(process.argv[1]===fileURLToPath(import.meta.url))await (process.argv[2]==='-'?shaders(process.argv[3]):packCastles(process.argv[2]))
