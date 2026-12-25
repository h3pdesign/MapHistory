import {readdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {gzip} from 'node:zlib'
import {packable} from './src/files.js'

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
let out
export default {
  plugins:[{
    name:'pack-data',apply:'build',
    config:()=>({define:{__PACKED__:'true'}}),
    configResolved(config){out=join(config.root,config.build.outDir)},
    closeBundle:()=>packFolder(out)
  }]
}
