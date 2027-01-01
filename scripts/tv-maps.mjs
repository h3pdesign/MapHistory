// Packs the map code of the website, and the running engines, into files for JavaScriptCore on Apple TV, with a list of the regions and maps.
import {copyFile,cp,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'
import {build} from 'vite'
import {specials} from '../src/shipSpecials.js'

const src=fileURLToPath(new URL('../src/',import.meta.url))
// The pages of the ships drawn in detail. The app has one file, so they are imported at once and not when they are opened.
const shipPages=Object.entries(specials).map(([id,{load}],i)=>{
  const page=String(load).match(/import\((['"`])(\.\/[\w./-]+)\1\)/)?.[2]
  if(!page)throw Error('No page found for the special '+id)
  return {id,line:`import {createSpecial as s${i}} from ${JSON.stringify(src+page.slice(2))}`,name:'s'+i}
})
const shipModule=shipPages.map(p=>p.line).join('\n')+'\nexport default {'+shipPages.map(p=>JSON.stringify(p.id)+':'+p.name).join(',')+'}'
/** Packs the running engines into a small file of their own. */
export async function packRunner(out){
  const made=await build({configFile:false,logLevel:'warn',root:src,publicDir:false,
    build:{write:false,target:'safari18',minify:true,lib:{entry:src+'tv/engines.js',formats:['iife'],name:'engines'}}})
  await writeFile(out+'/engines.js',made[0].output[0].code)
}
/** The program that builds the castles in 3D, for TV/CastleBuilder.swift. */
export const packBuilder=out=>packOne('castles',out+'/builder.js')
/** The program that builds woods, villages and troops of the land battles, for TV/FieldBuilder.swift. */
export const packFields=out=>packOne('fields',out+'/fields.js')
async function packOne(name,file){
  const made=await build({configFile:false,logLevel:'warn',root:src,publicDir:false,
    build:{write:false,target:'safari18',minify:true,lib:{entry:src+'tv/'+name+'.js',formats:['iife'],name}}})
  await writeFile(file,made[0].output[0].code)
}
/** The program of the sounds, for TV/MotorSound.swift. It has a queue of its own there and needs no worker. */
export async function packMotors(out){
  const worker="new Worker(new URL('./motorWorker.js',import.meta.url),{type:'module'})"
  const made=await build({configFile:false,logLevel:'warn',root:src,publicDir:false,
    plugins:[{name:'motors',enforce:'pre',transform(code,id){
      if(!id.endsWith('/motorSound.js'))return null
      if(!code.includes(worker))throw Error('src/motorSound.js has changed, see scripts/tv-maps.mjs')
      return code.replace(worker,'null')
    }}],
    build:{write:false,target:'safari18',minify:true,lib:{entry:src+'tv/motors.js',formats:['iife'],name:'motors'}}})
  await writeFile(out+'/motors.js',made[0].output[0].code)
}
export async function packMaps(out){
  const made=await build({
    configFile:false,logLevel:'warn',root:src,publicDir:false,
    plugins:[{name:'tv',enforce:'pre',
      resolveId(id,from){
        if(id.endsWith('/cityView.js'))return '\0none'
        if(id.endsWith('/shipDrawing.js'))return '\0ship'
        // The stage of the website for models. The app has its own, see src/tv/space.js.
        if(id.endsWith('/planeStage.js'))return '\0stage'
        if(id==='ship-pages')return '\0pages'
        if(/\/sound\.js$/.test(id)&&from?.includes('/inventions/'))return src+'tv/inventionSound.js'
        // The keys to other pages of the site would bring all of them along.
        if(/\/links\.js$/.test(id)&&from?.includes('/chemistry/'))return '\0links'
      },
      // The map of the castles only names those in 3D. Their models have a file of their own, see packBuilder. The walking tours are only on the website.
      transform:(code,id)=>/\/(castles\/lists\/\w+|walks\/index)\.js$/.test(id)?code.replace(/\(\)=>import\([^)]*\)/g,'null'):null,
      // The drawings of a ship come without the page around them, see src/tv/sheet.js.
      load:id=>id==='\0stage'?'export const planeStage=()=>{}':id==='\0links'?'export const links={},openLink=()=>{}':id==='\0none'?'export const openCity=()=>{}':id==='\0ship'?'export const createDrawing=(host,ship)=>ship':id==='\0pages'?shipModule:null
    }],
    build:{write:false,target:'safari18',minify:true,lib:{entry:src+'tv/maps.js',formats:['iife'],name:'atlas'}}
  })
  const {code}=made[0].output[0]
  await writeFile(out+'/maps.js',code)
  const native=Object.fromEntries(['buffer','run','font','word','shape','after','redraw','post','log'].map(name=>[name,()=>{}]))
  const world=vm.createContext({native:{...native,measure:()=>0,read:()=>null}})
  vm.runInContext(code,world)
  await writeFile(out+'/atlas.json',vm.runInContext('JSON.stringify(atlas.info())',world))
  const ships=vm.runInContext('atlas.shipWords()',world)
  await mkdir(out+'/ships',{recursive:true})
  // The ships that sail on the maps, see src/shipSprites.js.
  await cp(new URL('../public/ships/sprites',import.meta.url),out+'/ships/sprites',{recursive:true})
  await writeFile(out+'/ships/details.json',ships)
  for(const {id,cover} of JSON.parse(ships))await copyFile(fileURLToPath(new URL('../public/'+cover,import.meta.url)),out+'/ships/'+id+'-cover.webp')
}
if(process.argv[1]===fileURLToPath(import.meta.url))await packMaps(process.argv[2])
