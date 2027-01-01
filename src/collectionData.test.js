import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {bestMatch,exhibits,mergeShelves,readRoutes,remembered,shareAddress,subject} from './collectionData.js'
import {sectionOf} from './links.js'

test('links contain only public addresses, one per exhibit',()=>{
  const rows=[...exhibits].map(([link,step])=>{
    assert(existsSync(new URL('../public/'+step[3]+'.webp',import.meta.url)))
    return {link,note:'private',paths:[[[1,2]]]}
  })
  const share=shareAddress([...rows,rows[0]])
  assert(!share.includes('private')&&!share.includes('paths'))
  const routes=new URLSearchParams(new URL(share).hash.split('?')[1]).get('collection')
  assert.deepEqual(readRoutes(routes,()=>true),[...exhibits.keys()])
  assert.deepEqual(readRoutes('["javascript:alert(1)","#invalid","#ships"]',v=>v!=='#invalid'),['#ships'])
})
test('newer deletion wins over stale edits, independent of merge order',()=>{
  const a=[{id:'one',time:2},{id:'two',time:4}],b=[{id:'one',time:3,deleted:true}]
  assert.deepEqual(mergeShelves(a,b),[...b,a[1]])
  assert.deepEqual(mergeShelves(a,b),mergeShelves(b,a))
})
test('a favourite is the story, the castle or the theme with its years, whatever was on the screen of it',()=>{
  assert.equal(subject('#story?id=napoleon&step=5'),'#story?id=napoleon')
  assert.equal(subject('#castles?castle=bodiam&year=1830'),'#castles?castle=bodiam')
  assert.equal(subject('#history?area=R&years=-100-50&at=15,41,4'),'#history?area=R&years=-100-50')
  assert.equal(subject('#rome-3d'),'#rome-3d')
})
test('the way back holds each page once, at its newest state, without fronts of sections that were entered',()=>{
  const list=['#story?id=napoleon&step=4','#castles','#history?area=R&years=-100-50&at=15,41,4']
  assert.deepEqual(remembered(list,'#story?id=napoleon&step=5'),['#story?id=napoleon&step=5','#castles',list[2]])
  assert.deepEqual(remembered(list,'#castles?castle=krak'),['#castles?castle=krak',list[0],list[2]])
  assert.deepEqual(remembered(list,'#history?area=R&years=1-9')[0],'#history?area=R&years=1-9')
  assert.equal(remembered(list,'#history?area=R&years=1-9').length,3)
  assert.deepEqual(remembered(['#austerlitz-3d','#battles','#waterloo'],'#austerlitz'),['#austerlitz','#waterloo'])
  assert.equal(remembered(Array.from({length:30},(_,i)=>'#ships?ship='+i),'').length,12)
})
test('a link finds its own name and not that of its section',()=>{
  const entries=[{to:'#ships'},{to:'#ships?ship=vasa'},{to:'#waterloo'},{to:'#history?event=1204%20Sack&found'}]
  assert.deepEqual(bestMatch('#ships?ship=vasa',entries),{entry:entries[1],whole:true})
  assert.deepEqual(bestMatch('#ships?ship=other',entries),{entry:entries[0],whole:false})
  assert.equal(bestMatch('#waterloo-3d',entries).entry,entries[2])
  assert.deepEqual(bestMatch('#history?event=1204%20Sack',entries),{entry:entries[3],whole:true})
  assert.equal(bestMatch('#moon',entries),null)
})
test('every section has a picture for its tiles',async()=>{
  const {links}=await import('./links.js'),{museums}=await import('./museums.js')
  // keepInfo.js needs Vite, so the test reads its list from the file.
  const covers=Object.fromEntries([...readFileSync(new URL('./keepInfo.js',import.meta.url),'utf8').match(/const covers=\{(.+)\}/)[1].matchAll(/(\w+):'(\w+)'/g)].map(m=>m.slice(1)))
  for(const [id,to] of Object.entries(links)){
    if(['start','story','request','report'].includes(id))continue
    const path=to.split('?')[0],picture=museums.find(m=>m.to.split('?')[0]===path)?.image||`start/${covers[sectionOf(to)]}.webp`
    assert(existsSync(new URL('../public/'+picture,import.meta.url)),id+' '+picture)
  }
})
