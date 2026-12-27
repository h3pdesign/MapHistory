import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import {packMuseums} from '../../scripts/tv-museums.mjs'
import {groups as families} from '../ordersMap.js'
import {regions} from '../regions.js'

test('every exhibit of the TV museums has its picture and a page to open',async()=>{
  const out=await mkdtemp(tmpdir()+'/museums-'),read=async file=>JSON.parse(await readFile('public/'+file)),museums={},painted=new Set()
  await packMuseums({out,families,sips:'',pair:text=>[text,text],save:(name,data)=>{museums[name.slice(8)]=JSON.parse(JSON.stringify(data))},run:async(tool,how)=>{if(how.includes('--out'))painted.add(how.at(-1).slice(out.length+1))}})
  const keys=async file=>new Set((await read(file)).people.map(p=>p.key||p[0])),consuls=JSON.stringify(await read('lineages/rome-consuls.json'))
  const known={rome:await keys('lineages/rome.json'),shoguns:await keys('lineages/shoguns.json'),historian:await keys('historians/map.json'),order:new Set((await read('orders/overview.json')).map(way=>way[0]))}
  let shown=0
  for(const {views} of Object.values(museums))for(const {id,halls} of views)for(const hall of halls){
    assert.match(hall.wall,/^#[\da-f]{6}$/,id+' '+hall.title)
    for(const item of [hall.hanging,hall.standing,hall.coins,hall.others].flat().filter(Boolean)){
      const [kind,key,sheet]=item.go,{picture}=item
      shown++
      assert.ok(item.name.length===2&&item.lines.every(line=>line.length===2&&line.every(Boolean)),key)
      assert.ok(!picture||painted.has(picture)||existsSync(out+'/'+picture)||existsSync('public/'+picture)||/^orders\//.test(picture),picture)
      if(kind==='map')assert.ok(regions.find(r=>r.id===key).maps[sheet],key)
      else if(kind==='plan')assert.ok(item.wide>0&&item.years[0]<=item.years[1]&&item.at.length===2,key)
      else assert.ok(known[kind].has(key)||kind==='rome'&&consuls.includes('"'+key+'"'),kind+' '+key)
    }
  }
  assert.ok(shown>500,String(shown))
  assert.equal(museums.orders.days.length,3)
  assert.ok(museums.orders.models.every(({rooms})=>rooms.every(room=>!room.name||room.at?.length===2)))
})
