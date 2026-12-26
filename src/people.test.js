import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {company} from './people.js'
const themes=await Promise.all(['weimar','enlightenment'].map(async name=>[name,JSON.parse(await readFile(new URL(`../public/${name}/map.json`,import.meta.url)))]))
test('company counts whom a person met',()=>{
  assert.deepEqual(company([[1,[0,1]],[2,[0,1,2]],[3,[1,2]]],0),[[1,2],[2,1]])
  assert.deepEqual(company([[1,[0]]],0),[])
})
for(const [theme,data] of themes){
  test(theme+': people, homes and meetings fit together, and each picture exists',async()=>{
    for(const [key,group,,,,,born,died,en,de,homes] of data.people){
      assert.ok(data.groups[group]&&en&&de&&homes.length,key)
      for(const [place,first,last] of homes)assert.ok(data.places[place]&&first>=born-1&&last<=died,key)
      if(data.pictures[key])await access(new URL('../public/art/people/'+key+'.webp',import.meta.url))
    }
    for(const [year,who,,,name] of data.meetings)for(const i of who)assert.ok(data.people[i][6]<=year&&data.people[i][7]>=year,name+' '+data.people[i]?.[0])
  })
  test(theme+': stories name their people, texts in both languages and a source',()=>{
    assert.ok(data.stories.length>(theme==='weimar'?50:30))
    for(const [year,who,sure,...texts] of data.stories){
      assert.ok(who.length&&[0,1,2,3].includes(sure)&&texts.length===6&&texts.every(Boolean)&&texts[5].startsWith('https://'),texts[0])
      for(const i of who)assert.ok(data.people[i][6]<=year&&data.people[i][7]>=year,texts[0])
    }
  })
}
