import test from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile,stat} from 'node:fs/promises'
import {ages,clearness,describe,inUse,unpack,widthAt,yearOf} from './railways.js'
const folder=new URL('../public/railways/',import.meta.url),read=async file=>JSON.parse(await readFile(new URL(file+'.json',folder)))
const map=await read('map'),named=await read('named')

test('every tile is listed and small enough to load on demand',async()=>{
  for(const step of ['mid','near','stations']){
    const files=await readdir(new URL(step,folder))
    assert.deepEqual(files.map(f=>f.replace('.json','')).sort(),map.cells[step].map(c=>c.join('_')).sort())
    for(const f of files)assert.ok((await stat(new URL(step+'/'+f,folder))).size<9e5,f)
  }
})
test('every track has a year, a place and a source',async()=>{
  for(const [file,least] of [['map',10000],['mid/0_50',500],['near/10_50',500]]){
    const data=file==='map'?map:await read(file),items=unpack(data)
    assert.ok(items.length>least,file)
    for(const r of items){
      assert.ok(r.first>=1750&&r.first<=2026&&r.last>r.first&&ages[r.age]&&r.points.length>=4,file)
      for(let i=0;i<r.points.length;i+=2)assert.ok(Math.abs(r.points[i])<=180.2&&Math.abs(r.points[i+1])<85)
      const card=describe(r)
      assert.ok(card.names.every(Boolean)&&/^https:/.test(card.theme.source)&&!/undefined/.test(card.dates+card.text))
    }
  }
})
test('the network grows as it did in history',async()=>{
  const items=(await Promise.all(map.cells.mid.map(c=>read('mid/'+c.join('_'))))).flatMap(unpack),rad=Math.PI/180
  const km=item=>{let sum=0;for(let i=2;i<item.points.length;i+=2)sum+=111.2*Math.hypot((item.points[i]-item.points[i-2])*Math.cos(item.points[i+1]*rad),item.points[i+1]-item.points[i-1]);return sum}
  const at=year=>items.filter(i=>inUse(i,year)).reduce((sum,i)=>sum+km(i),0)
  const [early,middle,late]=[1835,1870,1913].map(at)
  assert.ok(early<15000&&middle>120000&&middle<260000&&late>500000&&late<1200000,[early,middle,late].join())
})
test('from afar only main lines show, smaller ones fade in, and the first railways always do',()=>{
  const share=rank=>unpack(map).filter(i=>inUse(i,1913)&&i.rank===rank).length
  assert.ok(share(0)>2000&&share(1)>2000)
  assert.deepEqual([0,1,2].map(rank=>clearness(rank,5,1913)),[1,0,0])
  assert.deepEqual([0,1,2].map(rank=>clearness(rank,5,1845)),[1,1,1])
  assert.deepEqual([0,1,2].map(rank=>clearness(rank,100,1913)),[1,1,1])
  assert.ok(clearness(2,40,1913)>0&&clearness(2,40,1913)<1)
  for(let size=2,last=0;size<1e4;size*=1.5){assert.ok(widthAt(size)>=last&&widthAt(size)<=5);last=widthAt(size)}
  const lines=unpack(map),siberia=lines.some(i=>i.rank===0&&i.first<=1916&&i.centre[0]>100&&i.centre[0]<120&&i.centre[1]>50)
  assert.ok(siberia)
})
test('every station has a rank, a name, a place and its years',async()=>{
  let count=0
  for(const cell of map.cells.stations)for(const [rank,first,last,x,y,en,de] of await read('stations/'+cell.join('_'))){
    count++
    assert.ok([0,1,2].includes(rank)&&first>=1803&&first<=2026&&(!last||last>first)&&en&&de!==en,en)
    assert.ok(x/1e4>=cell[0]&&x/1e4<=cell[0]+5&&y/1e4>=cell[1]&&y/1e4<=cell[1]+5,en)
  }
  assert.ok(count>40000)
})
test('great railways name their stops and their page and follow tracks',()=>{
  assert.ok(named.length>=15)
  for(const [id,from,to,view,en,de,,,who,link,stops,lines] of named){
    assert.ok(from<=to&&view.length===3&&en&&de&&who&&stops.every(s=>s.length>1)&&lines.length,id)
    assert.ok(lines.every(l=>l[0]>=from&&l[0]<=to),id)
    assert.equal(new URL(link).protocol,'https:')
  }
})
test('a map shows the railways of its last visible year, an ancient one none',()=>{
  assert.equal(yearOf([1700,1850],null),1850)
  assert.equal(yearOf([-753,476],{span:[-91,374]}),null)
  assert.equal(yearOf([1700,2000],{span:[1701,1806]}),1806)
})
test('a card tells an estimated year and a straight line from a surveyed track',()=>{
  const card=describe({names:'Semmeringbahn',opened:1854,closed:0,note:12,source:'Q1',age:1})
  assert.equal(card.dates[0],'opened about 1854')
  assert.match(card.text[1],/Gerade Linie.*geschätzt/)
  assert.match(describe({opened:1900,closed:1965,note:0,source:5,age:3}).dates[1],/eröffnet 1900, stillgelegt 1965/)
})
