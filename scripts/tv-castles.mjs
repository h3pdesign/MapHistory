// Prepares the castles in 3D for Apple TV: TV/Castle.metal from the shader code of src/castles/view.js, and the words and the land of every
// castle. The app builds the castles themselves with the code of the website, see src/tv/castles.js and packBuilder in scripts/tv-maps.mjs.
import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {castles3d} from '../src/castles/index.js'
import {parts} from '../src/castles/halls.js'
import {SIDE} from '../src/castles/survey.js'
import {packBuilder} from './tv-maps.mjs'
import {packRegion} from './tv-regions.mjs'
import {shared} from '../src/castles/regionView.js'
import {land,masonry,noise,sky,soil} from '../src/castles/view.js'

const root=new URL('../',import.meta.url)
async function shaders(file){
  // Pictures from above have north at the top. Rows run downwards in Metal, so that nothing is turned over there.
  const metal=s=>s.replace(/^uniform .*$/gm,'').replace(/textureLod\(uHeights,(.*?),float\(i\)\*\.9\)\.r/g,'heights.sample(smooth,$1,level(float(i)*.9)).r').replace(/texture2D\(uPlan,/g,'plan.sample(smooth,').replace(/texture2D\(uWide,/g,'wide.sample(smooth,')
    .replace(/vec2\(1\.,-1\.\)/g,'vec2(1.,1.)').replace(/\bvec([234])\b/g,'float$1').replace(/\bdFdx\(/g,'dfdx(').replace(/\bdFdy\(/g,'dfdy(').replace(/\bmod\(/g,'fmod(').replace(/\bcameraPosition\b/g,'light.eye')
    .replace(/\bu(Field|Grass|Dry|Soil|Rock|Tree|Path|Water|Fields|Around|Frame|Middle)\b/g,(_,name)=>'light.'+name[0].toLowerCase()+name.slice(1))
  const parts={NOISE:noise,SKY:sky,MASONRY:masonry,LAND:shared(land).replace('max(rim_.x,rim_.y)','max(rim_.x,rim_.y)*light.rim')}
  let made=await readFile(new URL('TV/Castle.metal.in',root),'utf8')
  for(const [name,code] of Object.entries(parts)){
    const next=metal(code).trim(),left=/\bu[A-Z]\w+|texture2D|textureLod|#include|gl_|\bmat[234]\b/.exec(next)
    if(left)throw Error(`Shader code of the castles not known to the TV app: ${left[0]}`)
    made=made.replace(`/* ${name} */`,()=>next)
  }
  if(made!==await readFile(file,'utf8').catch(()=>''))await writeFile(file,made)
}

/** The words and views of all castles in castles.json, and the heights of their land. Their pictures come with the models, see scripts/tv-models.mjs. */
export async function packCastles(out){
  await mkdir(out+'/castles',{recursive:true})
  const list=[]
  for(const c of castles3d){
    const castle=await c.load(),view=([at,from,up,far])=>({at,from,up,far})
    // A whole landscape with the castles in it.
    const region=castle.region===c.id
    if(region)await packRegion(out,castle)
    list.push({id:c.id,name:c.name,place:c.place,years:c.years,text:c.about,usual:castle.usual,
      stages:castle.stages.map(([year,name,text,when])=>({year,name,text,when})),home:view(castle.home),
      sights:castle.sights.filter(s=>region||!s[7]).map(([name,at,from,up,far,year,sun])=>({name,...view([at,from,up,far]),year,sun})),
      cuts:castle.cuts.map(([name,way,place,look])=>({name,way,place,look:view(look)})),
      parts:parts.filter(p=>p.castle===c).map(({id,sight,name,text})=>{
        const own=rows=>{const i=rows.findIndex(row=>row[0][0]===sight);return i<0?undefined:i},at=own(castle.sights),cut=at===undefined?own(castle.cuts):undefined
        if(at===undefined&&cut===undefined)throw Error(`No place for ${id} in ${c.id}`)
        return {id,name,text,sight:at,cut}
      }),
      story:castle.story||[],about:castle.about,measured:!!(castle.survey||castle.unit),sources:castle.sources.map(s=>s[0]),
      reach:castle.reach||150,farthest:castle.farthest||1500,bright:castle.bright||.98,haze:castle.haze||.000115,air:castle.air||['#8fb4d6','#dfe3dd'],sun:castle.sun||[232,38],shade:castle.shade||undefined,field:castle.field||undefined,pan:castle.pan,
      soil:{...soil,...castle.soil},fields:castle.fields??1,side:SIDE,sea:castle.sea&&{y:castle.sea.y,ink:castle.sea.ink||'#3f6470'},cutStone:castle.cutStone||undefined,cutEarth:castle.cutEarth||undefined,region:region||undefined,within:region?undefined:castle.region})
    await copyFile(new URL(`public/castles/${c.id}.dem`,root),`${out}/castles/${c.id}.hull`)
  }
  await writeFile(out+'/castles.json',JSON.stringify(list))
  await packBuilder(out)
  console.log(`Castles in 3D: ${list.length}`)
}
if(process.argv[1]===fileURLToPath(import.meta.url))await (process.argv[2]==='-'?shaders(process.argv[3]):packCastles(process.argv[2]))
