// What the start page of the website searches, for the search page of the Apple TV app. Events are left out, because the app searches its own archive,
// and so are the pages that it does not have.
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'

// Pages that the app does not have yet. Take one out as soon as it does; testSearchLinks opens every link that is left.
const later=/^#(germany|denmark|cities|sites|antiquity|leaders|request|compare)\b|^#art\?show=depth|^#start/
const missing=link=>later.test(link)
export async function packSearch(save){
  // Vite reads the parts of the website that Node cannot, such as the list of the maps. src/files.js asks the browser for files, which lie on the disk here.
  const vite=await createServer({configFile:false,logLevel:'error',root:fileURLToPath(new URL('../src/',import.meta.url)),publicDir:false,appType:'custom',server:{middlewareMode:true,hmr:false,ws:false,watch:null},optimizeDeps:{noDiscovery:true}})
  const real=globalThis.fetch
  globalThis.fetch=async(url,...rest)=>typeof url==='string'&&url.startsWith('./')?new Response(await readFile('public/'+url.slice(2))):real(url,...rest)
  try{
    const {sources}=await vite.ssrLoadModule('/searchIndex.js')
    await save('search',await Promise.all(sources.map(async({id,name,load})=>({id,name,entries:id==='events'?[]:(await load()).filter(e=>!missing(e.to)).map(e=>({name:e.names,note:e.note,link:e.to,words:e.words,weight:e.weight||0}))}))))
  }finally{
    globalThis.fetch=real
    await vite.close()
  }
}
