import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {packLineages} from '../../scripts/tv-lineages.mjs'
import {score,views,yearsOf} from '../rulerScore.js'

const read=async file=>JSON.parse(await readFile('public/'+file+'.json','utf8'))

test('the pages of rulers and consuls for the TV hold the marks of the website in both languages',async()=>{
  const {pages}=await read('history/manifest'),rows=(await Promise.all(pages.map((_,i)=>read('history/index-'+i)))).flat(),known=new Map(rows.map((row,i)=>[row[0]+row[9],i+1])),saved={}
  const out=await mkdtemp(tmpdir()+'/lineages-')
  try{await packLineages({out,known,save:(name,data)=>{saved[name]=JSON.parse(JSON.stringify(data))}})}finally{await rm(out,{recursive:true})}
  for(const name of ['rome','shoguns']){
    const book=saved[`lineages/${name}-pages`],{people}=saved['lineages/'+name],marks=await read('lineages/ratings/'+name),keys=new Set(people.map(p=>p.key))
    for(const p of people)if(p.holds)assert.ok(book.pages[p.key],p.key+' has a page')
    for(const [key,text] of Object.entries(book.pages)){
      assert.doesNotMatch(text,/NaN|undefined|Infinity/,key)
      const page=JSON.parse(text)
      assert.ok(page.rating||page.none,key)
      for(const tile of page.tiles)for(const words of [tile.value,tile.label,tile.note||['a','b']])assert.ok(words.length===2&&words.every(Boolean),key)
      for(const near of [page.heirs?.before,page.heirs?.after,...page.family?.kin||[]])if(near)assert.ok(keys.has(near.key),near.key)
      if(page.life)for(const [a,b] of page.life.reigns)assert.ok(a>=0&&b<=1&&a<=b,key)
    }
    for(const r of [...book.rulers.rated,...book.consuls?.rated||[]])assert.ok(keys.has(r.key)&&r.totals.length===book.views.length,r.key)
    const one=book.rulers.rated.find(r=>marks.people[r.key].ruled),rule=marks.people[one?.key]
    if(one)assert.deepEqual(one.totals,Object.values(views).map(weights=>score(rule,yearsOf([rule.ruled]),weights).total))
  }
  // He was heir to the throne and consul, and stands among the consuls.
  assert.equal(JSON.parse(saved['lineages/rome-pages'].pages.aeliuscaesar).life.reigns.length>0,true)
})
