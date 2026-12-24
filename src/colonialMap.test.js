import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {during,holder,stateYear} from './colonialMap.js'

const {span,powers,empires,shapes,names,posts,lanes}=JSON.parse(readFileSync(new URL('../public/expansion/map.json',import.meta.url)))
const owner=(name,year)=>holder(posts.find(p=>p[3]===name)[6],year)
test('the map shows the last visible year within its data',()=>{
  assert.equal(stateYear([1500,1600],[1415,1800]),1600)
  assert.equal(stateYear([1200,1300],[1415,1800]),1415)
  assert.equal(stateYear([1700,1950],[1415,1800]),1800)
  assert.equal(stateYear(null,[1415,1800]),1800)
  assert.ok(during(1500,[1500,1500])&&!during(1501,[1500,1500]))
})
test('posts pass from one empire to the next',()=>{
  assert.equal(owner('Malacca',1600),'P')
  assert.equal(owner('Malacca',1700),'N')
  assert.equal(owner('Elmina',1600),'P')
  assert.equal(owner('Elmina',1700),'N')
  assert.equal(owner('Goa',1500),undefined)
})
test('every owner is a known power and no years overlap',()=>{
  assert.ok(empires.every(p=>powers[p]))
  assert.ok([...shapes.map(s=>s[0]),...names.map(n=>n[4]).filter(Boolean),...lanes.map(l=>l[2])].every(p=>powers[p]))
  for(const [,,,name,,,owners] of posts)owners.forEach(([power,first,last],i)=>{
    assert.ok(powers[power]&&first<=last&&first>=span[0]&&(!i||first>owners[i-1][2]),name)
  })
})
test('the map of all colonies joins others without gaps or unknown powers',()=>{
  const read=name=>JSON.parse(readFileSync(new URL(`../public/${name}/map.json`,import.meta.url)))
  const all=read('colonies'),held=(name,year)=>holder(all.posts.find(p=>p[3]===name)[6],year)
  for(const [folder,letters] of all.parts){
    const {powers:there}=read(folder)
    for(const [from,to] of Object.entries(letters))assert.ok(there[from]&&all.powers[to],folder+' '+from)
  }
  assert.ok([...all.shapes,...all.home].every(s=>all.powers[s[0]]&&s[1]<=s[2]&&s[2]<=all.span[1]))
  // Spain, Portugal and the Netherlands go on where the map of their expansion ends.
  for(const power of 'SPN')assert.equal(Math.min(...all.shapes.filter(s=>s[0]===power).map(s=>s[1])),1801)
  assert.equal(held('Dar es Salaam',1900),'G')
  assert.equal(held('Algiers',1829),'L')
  assert.equal(held('Algiers',1830),'F')
  assert.equal(held('Goa',1961),undefined)
})
