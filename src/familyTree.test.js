import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {box,couples,familyOf,rulersIn,tally,throneTree,yearOf} from './familyTree.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file,import.meta.url),'utf8'))
const {thrones,houses,people,places,events}=await read('genealogy/genealogy.json')
function clear({width,height,boxes,lines},name){
  const rows=[...boxes].sort((a,b)=>a.x-b.x)
  for(const [i,a] of rows.entries()){
    assert.ok(a.x>=0&&a.y>=0&&a.x+box.width<=width+1&&a.y+box.height<=height+1,name+': '+a.id+' lies outside')
    for(let j=i+1;j<rows.length&&rows[j].x<a.x+box.width;j++)assert.ok(Math.abs(rows[j].y-a.y)>=box.height,name+': '+a.id+' covers '+rows[j].id)
  }
  assert.ok(lines.flatMap(l=>l.points).flat().every(Number.isFinite),name)
}

test('every reference of the family trees leads somewhere',()=>{
  for(const {id,name,rulers,tree} of thrones){
    assert.ok(name[0]&&name[1])
    const drawn=new Set()
    for(const [person,parent,mother] of tree){
      if(parent)assert.ok(drawn.has(parent)&&people[person][mother?'m':'f']===parent,id+' '+person)
      drawn.add(person)
    }
    for(const [person,first,last,,house] of rulers)assert.ok(people[person]&&drawn.has(person)&&first<=(last??first)&&(house===null||houses[house]),id+' '+person)
  }
  for(const [id,{n,f,m,o=[],c=[],p,q,e=[],b,d}] of Object.entries(people)){
    assert.ok(n,id)
    assert.ok([f,m,...c,...o.map(([who])=>who)].every(who=>who===undefined||people[who]),id)
    assert.ok([p,q].every(at=>at===undefined||places[at])&&e.every(at=>events[at]),id)
    assert.ok(!b||!d||yearOf(b)<=yearOf(d),id)
    for(const child of c)assert.ok([people[child].f,people[child].m].includes(id),id)
  }
})
test('boxes of all trees stay apart',()=>{
  for(const throne of thrones){
    const tree=throneTree(throne)
    assert.equal(tree.boxes.length,throne.tree.length)
    clear(tree,throne.id)
    // The website draws higher boxes here, which need higher rows.
    const high=throneTree(throne,76)
    assert.ok(high.boxes.every((a,i)=>high.boxes.slice(i+1).every(b=>Math.abs(a.x-b.x)>=box.width||Math.abs(a.y-b.y)>=76)),throne.id)
  }
  for(const id of new Set(thrones.flatMap(t=>t.rulers.map(([person])=>person)))){
    clear(familyOf(people,id),id)
    assert.equal(couples(people,id).flatMap(c=>c.children).length,(people[id].c||[]).length)
  }
})
test('children in and outside marriage',()=>{
  const of=name=>{const id=thrones.flatMap(t=>t.rulers).map(([id])=>id).find(id=>people[id].n===name);return {id,...tally(people,id)}}
  const only=({married,outside})=>[married,outside]
  assert.deepEqual(only(of('Louis XIV of France')),[6,12])
  assert.deepEqual(only(of('Maria Theresa of Austria')),[16,0])
  assert.deepEqual(only(of('William IV')),[2,10])
  assert.deepEqual(only(of('Anne of Great Britain')),[5,0])
  // Those ascribed to Henry VIII without proof are told apart.
  const henry=of('Henry VIII of England')
  assert.deepEqual([...only(henry),henry.doubt],[4,1,5])
  // Every child of a ruler is counted once, and the couples add up to the whole.
  for(const id of new Set(thrones.flatMap(t=>t.rulers.map(([person])=>person)))){
    const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),{c=[],y={}}=people[id]
    assert.equal(sum(tally(people,id)),c.length+sum(y),people[id].n)
    assert.equal(couples(people,id).reduce((n,g)=>n+sum(tally(people,id,[g])),0)+(couples(people,id).some(g=>!g.partner)?0:y['']||0),c.length+sum(y),people[id].n)
  }
})
test('the ruler of a year',()=>{
  const at=(id,year)=>rulersIn(thrones.find(t=>t.id===id),year).map(r=>r[3])
  assert.deepEqual(at('france',1643),['Louis XIV'])
  assert.deepEqual(at('england',1690).length,2)
  assert.deepEqual(at('england',1655),[])
  assert.deepEqual(at('denmark',1335),[])
  assert.deepEqual(at('denmark',1220),['Valdemar II','Valdemar the Young'])
})
test('events of the family trees are still in the database',async()=>{
  const {pages}=await read('history/manifest.json'),known=new Set()
  for(const i of pages.keys())for(const row of await read(`history/index-${i}.json`))known.add(row[0]+' '+row[9])
  const links=await read('genealogy/links.json')
  assert.ok(Object.values(links).flat().every(([id])=>people[id]))
  // Events are renamed now and then. Run scripts/genealogy.py again when too many links are lost.
  const lost=events.filter(([year,title])=>!known.has(year+' '+title))
  assert.ok(lost.length<events.length/20,lost.length+' of '+events.length+' events are gone')
})
test('portraits have a person, both files and a free licence',async()=>{
  const {licences,people:portraits}=await read('genealogy/portraits.json')
  const files=new Set(await readdir(new URL('../public/genealogy/portraits/',import.meta.url)))
  for(const [id,[file,,licence]] of Object.entries(portraits)){
    assert.ok(people[id]&&file&&licences[licence],id)
    assert.ok(files.delete(id+'.webp')&&files.delete(id+'-s.webp'),id)
  }
  assert.equal(files.size,0)
  for(const [name] of licences)assert.match(name,/^(Public domain|CC0|No restrictions|CC BY(-SA)? [\d.]+( \w\w)?)$/)
})
test('coats of arms belong to a house and have a file and a free licence',async()=>{
  const {licences,houses:arms}=await read('genealogy/arms.json'),known=new Set(houses.map(([name])=>name))
  const files=new Set(await readdir(new URL('../public/genealogy/arms/',import.meta.url)))
  for(const [house,[name,file,,licence]] of Object.entries(arms))assert.ok(known.has(house)&&file&&licences[licence]&&files.delete(name+'.webp'),house)
  assert.equal(files.size,0)
  for(const [name] of licences)assert.match(name,/^(Public domain|CC0|No restrictions|CC BY(-SA)? [\d.]+( \w\w)?)$/)
})

test('links to the museum of rulers name a person there',async()=>{
  const keys=new Set((await read('lineages/rome.json')).people.map(p=>p.key))
  const asked=Object.values(people).filter(p=>p.r)
  assert.ok(asked.length>20)
  for(const p of asked)assert.ok(keys.has(p.r),p.n)
})

test('Danish rulers carry their Danish name',()=>{
  for(const [id] of thrones.find(t=>t.id==='denmark').rulers)assert.equal(people[id].l?.[0],'da',people[id].n)
  assert.equal(people.Q157799.l[1],'Valdemar Sejr')
})
