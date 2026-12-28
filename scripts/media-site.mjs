// Puts the files of the second website together: node scripts/media-site.mjs FOLDER
// The workflow of h3pdesign/MapHistory-media runs this on the main branch of this repository.
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {packable} from '../src/files.js'
import {movables} from './movables.mjs'

const out=process.argv[2]
if(!out)throw Error('Missing folder')
const files=await movables('public')
for(const file of Object.keys(files)){
  await mkdir(dirname(join(out,file)),{recursive:true})
  // Packed like the data files of the main website, see vite.config.js.
  if(packable.test(file))await writeFile(join(out,file),gzipSync(await readFile(join('public',file))))
  else await cp(join('public',file),join(out,file))
}
await writeFile(join(out,'index.json'),JSON.stringify({files}))
await writeFile(join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Orbiseum media</title>
<p>Large pictures, landscapes, city plans and music of <a href="https://orbiseum.com/">Orbiseum</a>. Their <a href="https://github.com/h3pdesign/Orbiseum#sources-and-licences">sources and licences</a> are listed there.</p></html>
`)
console.log(Object.keys(files).length,'files')
