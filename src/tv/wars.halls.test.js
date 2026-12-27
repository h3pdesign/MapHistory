import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {packWarHalls,yearOf} from '../../scripts/tv-wars.mjs'

const rows=[]
for(const file of (await readdir('public/history')).filter(f=>/^index-\d+\.json$/.test(f)))rows.push(...JSON.parse(await readFile('public/history/'+file,'utf8')))
const known=new Map(rows.map((row,i)=>[row[0]+row[9],i+1])),texts=JSON.parse(await readFile('public/worldwars/overview.json','utf8'))

test('the TV app gets the 22 halls of the World Wars with their pictures and doors',async()=>{
  const out=await mkdtemp(tmpdir()+'/wars-'),saved={}
  try{
    await packWarHalls({out,known,texts,save:async(name,data)=>{saved[name]=data}})
    const {halls}=saved['museums/worldwars'].views[0],pieces=saved['museums/worldwars-pieces'],ids=new Set(pieces.map(p=>p.id))
    assert.equal(halls.length,22)
    for(const h of halls){
      assert.ok(h.text[0]&&h.text[1],h.title[0]);assert.ok(h.hanging.length+h.standing.length+h.links.length,h.title[0])
      for(const item of h.hanging)assert.ok(ids.has(item.go[1])&&existsSync(out+'/'+item.picture),item.picture)
      for(const {name,go} of [...h.links,...h.standing])assert.ok(name[0]&&name[1]&&go[1],JSON.stringify(go))
    }
    for(const p of pieces){assert.ok(existsSync(out+'/'+p.picture),p.picture);assert.ok(p.text[1]&&p.credit[1].startsWith('Bild'),p.id)}
    // No weapons in the halls of the victims.
    for(const h of halls)if(/Armen|crimes|Holocaust|The dead|Remember/.test(h.title[0]))assert.equal(h.standing.length,0,h.title[0])
  }finally{await rm(out,{recursive:true})}
})
test('the years of the pictures are told in German too',()=>{
  assert.deepEqual(['1914','c. 1940','before 1933','1930s'].map(y=>yearOf(y)[1]),['1914','um 1940','vor 1933','1930er Jahre'])
})
