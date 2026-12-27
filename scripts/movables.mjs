// Kept apart from vite.config.js: the workflow of h3pdesign/MapHistory-media runs media-site.mjs without packages and with
// only a part of public/, and vite.config.js needs both.
import {createHash} from 'node:crypto'
import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {movable} from '../src/files.js'

// The files that may lie on the second website, each with a hash of its content.
export async function movables(folder){
  const found={}
  for(const file of (await readdir(folder,{recursive:true})).filter(file=>movable.test(file)).sort())
    found[file]=createHash('sha1').update(await readFile(join(folder,file))).digest('hex')
  return found
}
