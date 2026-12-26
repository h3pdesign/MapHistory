// Puts the files of the second website together: node scripts/media-site.mjs FOLDER
// The workflow of h3pdesign/MapHistory-media runs this on the main branch of this repository.
import {cp,mkdir,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {movables} from '../vite.config.js'

const out=process.argv[2]
if(!out)throw Error('Missing folder')
const files=await movables('public')
for(const file of Object.keys(files)){
  await mkdir(dirname(join(out,file)),{recursive:true})
  await cp(join('public',file),join(out,file))
}
await writeFile(join(out,'index.json'),JSON.stringify({files}))
await writeFile(join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>MapHistory media</title>
<p>Relief pictures and music of <a href="https://h3pdesign.github.io/MapHistory/">MapHistory</a>. Their <a href="https://github.com/h3pdesign/MapHistory#sources-and-licences">sources and licences</a> are listed there.</p></html>
`)
console.log(Object.keys(files).length,'files')
