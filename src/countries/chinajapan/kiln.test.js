import test from 'node:test'
import assert from 'node:assert/strict'
import {fire} from './kiln.js'
import {works} from './works.js'

test('the kiln gives porcelain only for kaolin and the greatest heat, and every result has words in both languages',()=>{
  const ids=new Set(works.map(w=>w.id)),porcelain=[]
  for(const clay of ['red','stone','kaolin'])for(const glaze of ['none','lead','celadon','black','blue','red'])for(const heat of ['800','1100','1300'])for(const air of ['smoke','clear']){
    const out=fire({clay,glaze,heat,air}),which=[clay,glaze,heat,air].join()
    assert.equal(out.name.length,2,which)
    assert.ok(out.say.length===(glaze==='none'?1:heat==='1100'&&glaze!=='lead'?3:2)&&out.say.every(words=>words.length===2&&words.every(Boolean)),which)
    assert.ok(!out.piece||ids.has(out.piece),which)
    if(out.name[0]==='Porcelain')porcelain.push(clay+heat)
  }
  assert.deepEqual([...new Set(porcelain)],['kaolin1300'])
  assert.equal(fire({clay:'stone',glaze:'celadon',heat:'1300',air:'smoke'}).skin,'green')
  assert.equal(fire({clay:'stone',glaze:'celadon',heat:'1300',air:'clear'}).skin,'yellow')
  assert.equal(fire({clay:'kaolin',glaze:'blue',heat:'1300',air:'clear'}).piece,'dragonjar')
})
