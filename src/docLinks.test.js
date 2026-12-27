import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'

const root=new URL('../',import.meta.url)
const slug=heading=>heading.trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu,'').replaceAll(' ','-')
const headings=async file=>new Set([...(await readFile(new URL(file,root),'utf8')).matchAll(/^#{1,6} (.+)$/gm)].map(m=>slug(m[1])))

test('source links lead to headings of the README and docs',async()=>{
  const files=(await readdir(new URL('src',root),{recursive:true})).filter(f=>f.endsWith('.js')&&!f.endsWith('.test.js'))
  const known={},broken=[]
  let count=0
  for(const file of files){
    const text=await readFile(new URL('src/'+file,root),'utf8')
    for(const [link,page='README.md',id] of text.matchAll(/github\.com\/h3pdesign\/(?:MapHistory|Orbiseum)(?:\/blob\/main\/([\w./-]+\.md))?(?:#([\w-]+))?(?=['"`)\s])/g)){
      count++
      known[page]??=await headings(page).catch(()=>null)
      if(!known[page]||id&&!known[page].has(id))broken.push(`${file}: ${link}`)
    }
  }
  assert.ok(count>40)
  assert.deepEqual(broken,[])
})
