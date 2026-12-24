// Packs the map code of the website into one file for JavaScriptCore on Apple TV, with a list of the regions and maps.
import {writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'
import {build} from 'vite'

const src=fileURLToPath(new URL('../src/',import.meta.url))
export async function packMaps(out){
  const made=await build({
    configFile:false,logLevel:'warn',root:src,publicDir:false,
    plugins:[{name:'tv',enforce:'pre',
      resolveId(id,from){
        if(id.endsWith('/cityView.js'))return '\0none'
        if(id.endsWith('/vectorMap.js')&&from!==src+'tv/vectorMap.js')return src+'tv/vectorMap.js'
      },
      load:id=>id==='\0none'?'export const openCity=()=>{}':null
    }],
    build:{write:false,target:'safari18',minify:true,lib:{entry:src+'tv/maps.js',formats:['iife'],name:'atlas'}}
  })
  const {code}=made[0].output[0]
  await writeFile(out+'/maps.js',code)
  const native=Object.fromEntries(['buffer','run','font','word','shape','after','redraw','post','log'].map(name=>[name,()=>{}]))
  const world=vm.createContext({native:{...native,measure:()=>0,read:()=>null}})
  vm.runInContext(code,world)
  await writeFile(out+'/atlas.json',vm.runInContext('JSON.stringify(atlas.info())',world))
}
if(process.argv[1]===fileURLToPath(import.meta.url))await packMaps(process.argv[2])
