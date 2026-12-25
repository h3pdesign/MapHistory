import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {company} from './people.js'
const data=JSON.parse(await readFile(new URL('../public/weimar/map.json',import.meta.url)))
test('company counts whom a person met',()=>{
  assert.deepEqual(company([[1,[0,1]],[2,[0,1,2]],[3,[1,2]]],0),[[1,2],[2,1]])
  assert.deepEqual(company([[1,[0]]],0),[])
})
test('people, homes and meetings fit together, and each picture exists',async()=>{
  for(const [key,group,,,,,born,died,en,de,homes] of data.people){
    assert.ok(data.groups[group]&&en&&de&&homes.length,key)
    for(const [place,first,last] of homes)assert.ok(data.places[place]&&first>=born-1&&last<=died,key)
    if(data.pictures[key])await access(new URL('../public/art/people/'+key+'.webp',import.meta.url))
  }
  for(const [year,who,,,name] of data.meetings)for(const i of who)assert.ok(data.people[i][6]<=year&&data.people[i][7]>=year,name+' '+data.people[i]?.[0])
})
