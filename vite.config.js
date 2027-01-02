import {readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {navalRegister} from './src/navalRegister.js'
import {promisify} from 'node:util'
import {gzip} from 'node:zlib'
import {packable} from './src/files.js'
import {movables} from './scripts/movables.mjs'
import {counts} from './scripts/counts.mjs'
import {startTexts} from './scripts/start-texts.mjs'
import {languages} from './scripts/languages.mjs'
import {sharpPictures} from './scripts/sharp.mjs'
import {textSize} from './scripts/text-size.mjs'

const shipFile=name=>JSON.parse(readFileSync(new URL('./public/ships/'+name+'.json',import.meta.url),'utf8'))
const pack=promisify(gzip)
// Packs the data files in the build, so that the website stays under the 1 GB of GitHub Pages and the apps need less
// space. public/ keeps the plain files. src/files.js unpacks them.
export async function packFolder(folder){
  const files=(await readdir(folder,{recursive:true})).filter(file=>packable.test(file))
  await Promise.all(Array.from({length:8},async()=>{
    for(let file;file=files.pop();){
      const path=join(folder,file)
      await writeFile(path,await pack(await readFile(path)))
    }
  }))
}
// Leaves out what this build never shows: the WebP copies of the drawings, which only the Apple TV app reads, straight from
// public/, and in the apps the articles, which nothing in them links to.
export async function dropUnused(folder,published){
  const drawings=(await readdir(join(folder,'inventions'))).filter(file=>/\.webp$/.test(file)&&!/^us\d+\.webp$/.test(file))
  await Promise.all(drawings.map(file=>rm(join(folder,'inventions',file))))
  if(!published)await rm(join(folder,'articles'),{recursive:true,force:true})
}
// Which files the second website lacks or holds in another version. They stay on the main one until it has caught up.
export const missing=(files,there)=>Object.keys(files).filter(file=>files[file]!==there[file])
// Only the published website sets MEDIA_SITE. The apps carry all files themselves.
async function second(site,folder){
  if(!site)return null
  const files=await movables(folder)
  let there={}
  try{
    const response=await fetch(site+'index.json',{cache:'no-store',signal:AbortSignal.timeout(20000)})
    if(!response.ok)throw Error('status '+response.status)
    there=(await response.json()).files
  }catch(error){console.warn('The second website is not used:',error.message)}
  const here=missing(files,there)
  console.log(`${Object.keys(files).length-here.length} files from ${site}, ${here.length} stay here`)
  return here.length<Object.keys(files).length?{site,here,gone:Object.keys(files).filter(file=>!here.includes(file))}:null
}
let out,media
export default {
  define:{__NAVAL__:JSON.stringify(navalRegister(shipFile('index'),shipFile('details'))),__COUNTS__:JSON.stringify(counts()),__SHARP__:JSON.stringify(sharpPictures())},
  css:{postcss:{plugins:[textSize()]}},
  plugins:[languages(),{
    name:'start-texts',
    resolveId:id=>id==='virtual:start-texts'?'\0start-texts':undefined,
    load:id=>id==='\0start-texts'?'export default '+JSON.stringify(startTexts()):undefined
  },{
    name:'pack-data',apply:'build',
    async config(){
      media=await second(process.env.MEDIA_SITE,'public')
      return {define:{__PACKED__:'true',...media&&{__MEDIA__:JSON.stringify({site:media.site,here:media.here})}}}
    },
    configResolved(config){out=join(config.root,config.build.outDir)},
    async closeBundle(){
      if(media)await Promise.all(media.gone.map(file=>rm(join(out,file))))
      await dropUnused(out,!!process.env.MEDIA_SITE)
      await packFolder(out)
      // Only on the website: in an app the feed would stand still.
      // Loaded here, as Vite would try to pack what an import above brings along.
      if(process.env.MEDIA_SITE){
        const {feedOf,feeds}=await import(new URL('scripts/feed.mjs',import.meta.url).href)
        await Promise.all(feeds.map(({file,language})=>writeFile(join(out,file),feedOf(language,new Date(),media))))
      }
    }
  }]
}
