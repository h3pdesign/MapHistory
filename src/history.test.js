import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {geoDistance} from 'd3-geo'
import {byRank,chapterAt,cluster,firstFrom,mix,pickLabels,periods,spread,surroundings,ticks,timeScale,zoomStep} from './historyIndex.js'
const read=async id=>JSON.parse(await readFile(new URL('../public/history/'+id+'.json',import.meta.url)))
async function records(){
  const {pages}=await read('manifest')
  return (await Promise.all(pages.map((_,i)=>read('index-'+i)))).flat()
}
test('every history marker has dated bilingual detail and a public reference',async()=>{
  const {pages,count,size,notes:batch}=await read('manifest'),rows=await records()
  assert.equal(rows.length,count)
  for(const [i,[start,end]] of pages.entries()){
    assert.equal(rows[i*size][0],start)
    assert.equal(rows[Math.min(count,(i+1)*size)-1][0],end)
  }
  const files=await readdir(new URL('../public/history',import.meta.url))
  assert.equal(files.filter(f=>f.startsWith('notes-')).length,Math.ceil(count/batch))
  let last=-Infinity
  const trips=new Set()
  for(let i=0;i<count;i+=batch){
    const notes=await read('notes-'+i/batch)
    for(const [j,[en,de,url,,route]] of notes.entries()){
      const [year,,tags,kind,level,x,y,...labels]=rows[i+j]
      assert.ok(year!==0&&year>=last)
      assert.match(tags,/^[\p{L}0-9]*$/u)
      assert.ok('bpnicdlx'.includes(kind)&&[0,1,2].includes(level))
      assert.ok(Math.abs(x)<=180&&Math.abs(y)<=90)
      assert.ok(labels.length===4&&labels.every(Boolean)&&en&&de)
      assert.equal(new URL(url).protocol,'https:')
      assert.ok(route||kind!=='x')
      if(route)trips.add(route)
      last=year
    }
  }
  // Every expedition of Discovering the World appears here, and every link leads to one.
  const {pages:shelves}=JSON.parse(await readFile(new URL('../public/expeditions/manifest.json',import.meta.url)))
  const known=(await Promise.all(Array.from({length:shelves},async(_,i)=>JSON.parse(await readFile(new URL(`../public/expeditions/index-${i}.json`,import.meta.url)))))).flat().map(r=>r.id)
  assert.deepEqual([...trips].sort(),known.sort())
})
test('the inventions layer covers the world, most of all Europe from 1700 to 1950',async()=>{
  const all=(await records()).filter(r=>r[2].includes('9')),europe=all.filter(r=>r[0]>=1700&&r[0]<=1950&&r[2].includes('U'))
  assert.ok(all.length>=1000&&europe.length>all.length/2,all.length+' '+europe.length)
})
test('every invention has a drawing, and links lead to other events',async()=>{
  const {count,notes:batch}=await read('manifest'),rows=await records(),files=new Set(await readdir(new URL('../public/inventions',import.meta.url)))
  const list=JSON.parse(await readFile(new URL('../public/inventions/list.json',import.meta.url)))
  assert.equal(list.length,rows.filter(r=>r[2].includes('9')).length)
  assert.ok(list.every(([,,file,credit])=>files.has(file)&&credit!==undefined))
  // The page to browse them all finds each one, with a subject that has a name.
  const {subjects,periods,inventions}=JSON.parse(await readFile(new URL('../public/inventions/browse.json',import.meta.url))),names=new Set(subjects.map(([id])=>id))
  assert.deepEqual(inventions.map(([year,name])=>year+name).sort(),rows.filter(r=>r[2].includes('9')).map(r=>r[0]+r[9]).sort())
  assert.ok(inventions.every(([year,,file,subject])=>files.has(file)&&names.has(subject)&&periods.filter(([a,b])=>year>=(a??-Infinity)&&year<=(b??Infinity)).length===1))
  assert.ok(subjects.every(([id,en,de])=>en&&de&&inventions.some(i=>i[3]===id)))
  for(let i=0;i<count;i+=batch)for(const [j,[,,,,,picture,ties]] of (await read('notes-'+i/batch)).entries()){
    const invention=rows[i+j][2].includes('9')
    assert.equal(!!picture,invention,rows[i+j][7])
    if(picture)assert.ok(files.has(Array.isArray(picture)?`us${picture[0]}.webp`:picture+'.svg'),String(picture))
    for(const [other,en,de] of ties||[])assert.ok(rows[other]&&other!==i+j&&en&&de)
  }
})
test('naval battles of all ages lie apart from the land battles',async()=>{
  const all=(await records()).filter(r=>r[2].includes('n'))
  assert.ok(all.length>=500,String(all.length))
  assert.ok(all.every(r=>r[3]==='b'))
  for(const [from,to] of [[-600,0],[1,1000],[1001,1500],[1501,1700],[1701,1850],[1851,1913],[1914,1945],[1946,2030]])assert.ok(all.some(r=>r[0]>=from&&r[0]<=to),from+' '+to)
})
test('ancient shipwrecks have a mark of their own and lie before the Middle Ages',async()=>{
  const all=(await records()).filter(r=>r[2].includes('z'))
  assert.ok(all.length>=340,String(all.length))
  assert.ok(all.every(r=>r[0]>=-2700&&r[0]<=700))
  for(const region of 'GRMUHPBJg')assert.ok(all.some(r=>r[2].includes(region)),region)
})
test('archaeological sites have a mark of their own and cover every continent',async()=>{
  const all=(await records()).filter(r=>r[2].includes('ű'))
  assert.ok(all.length>=190,String(all.length))
  for(const region of 'GRSCIJFUælm')assert.ok(all.some(r=>r[2].includes(region)),region)
  for(const [w,s,e,n] of [[-130,15,-60,60],[-82,-50,-35,12],[-12,35,45,71],[-18,-35,50,37],[45,-10,145,55],[110,-45,155,-10]])assert.ok(all.some(r=>r[5]>=w&&r[5]<=e&&r[6]>=s&&r[6]<=n),w+' '+s)
})
test('the Great Depression reaches every continent and names each event once',async()=>{
  const all=(await records()).filter(r=>r[2].includes('ñ'))
  assert.ok(all.length>=50,String(all.length))
  assert.ok(all.every(r=>r[0]>=1929&&r[0]<=1939))
  for(const [w,s,e,n] of [[-130,25,-60,55],[-85,-40,-34,24],[-12,40,25,65],[-12,-35,40,20],[90,10,150,45],[110,-45,180,-10]])assert.ok(all.some(r=>r[5]>=w&&r[5]<=e&&r[6]>=s&&r[6]<=n),w+' '+s)
})
test('clusters keep every event, spread apart and open up when zooming in',async()=>{
  const ranked=(await records()).sort(byRank)
  let last=0
  for(const angle of [.3,.1,.03,.01,.001]){
    const groups=cluster(ranked,angle)
    assert.equal(groups.reduce((n,g)=>n+g.items.length,0),ranked.length)
    assert.ok(groups.length>=last)
    for(const g of groups)assert.ok(g.items.every(r=>r[4]<=g.items[0][4]))
    if(groups.length<400)for(const [i,a] of groups.entries())for(const b of groups.slice(i+1))assert.ok(geoDistance(a.point,b.point)>=angle*.999)
    last=groups.length
  }
  assert.equal(zoomStep(400,44),zoomStep(410,44))
})
test('grouping fifty thousand events stays interactive',()=>{
  const rows=Array.from({length:50000},(_,i)=>[i,0,'U','p',i%3,(i*137.508)%60-10,(i*61.8)%35+30])
  const start=performance.now()
  cluster(rows,.02)
  assert.ok(performance.now()-start<1500)
})
test('the time scale covers the range and reads back years',()=>{
  for(const [lo,hi] of [[-9500,2025],[1789,1815],[-500,-100]]){
    const x=timeScale(lo,hi,900)
    assert.equal(x(lo),0)
    assert.ok(Math.abs(x(hi)-900)<1e-9)
    assert.ok(Math.abs(x.invert(x(hi-20))-(hi-20))<=1)
    const marks=ticks(lo,hi,x)
    assert.ok(marks.length>2&&!marks.includes(0))
    assert.ok(marks.every((y,i)=>!i||x(y)-x(marks[i-1])>=70))
  }
  const labels=pickLabels([[1800],[1801],[1810]],timeScale(1789,1815,900),900)
  assert.deepEqual(labels.map(l=>l.row[0]),[1800,1810])
  assert.equal(firstFrom([[-5],[1],[1],[7]],1),1)
})
test('a group reports its topics and how far it reaches',()=>{
  const row=(kind,x,y)=>[0,0,'',kind,1,x,y]
  assert.deepEqual(mix([row('p',0,0),row('b',0,0),row('b',0,0),row('b',0,0)]),[['b',0,.75],['p',.75,1]])
  const {point,angle}=spread([row('b',178,0),row('b',-178,0)])
  assert.ok(Math.abs(Math.abs(point[0])-180)<1e-9&&Math.abs(point[1])<1e-9)
  assert.ok(Math.abs(angle-2*Math.PI/180)<1e-9)
  assert.ok(spread([row('b',23.7,38),row('p',23.7,38)]).angle<1e-6)
})
test('every relief tile listed for the globe exists',async()=>{
  const folder=new URL('../public/earth/',import.meta.url),files=new Set(await readdir(folder))
  const levels=JSON.parse(await readFile(new URL('index.json',folder)))
  for(const [i,{size,tiles}] of levels.entries()){
    assert.ok(tiles.length&&(!i||size===levels[i-1].size/2))
    for(const id of tiles)assert.ok(files.has(i+'-'+id+'.webp'))
  }
})
test('every region has an introduction whose chapters lead to its events',async()=>{
  const all=await read('introductions'),rows=new Map((await records()).map(r=>[r[0]+' '+r[9],r]))
  const ids=['A','U','M']
  for(const file of await readdir(new URL('maps',import.meta.url))){
    const id=(await readFile(new URL('maps/'+file,import.meta.url),'utf8')).match(/area:\{id:'(.)'/u)
    if(id)ids.push(id[1])
  }
  assert.deepEqual(Object.keys(all).sort(),[...new Set(ids)].sort(),'data/introductions.txt needs a text for each region')
  for(const [id,{text,chapters}] of Object.entries(all)){
    assert.ok(text.length===2&&text.every(Boolean)&&chapters.length>1,id)
    for(const {years,name,text,events} of chapters){
      assert.ok([...name,...text].every(Boolean)&&name.length===2&&text.length===2,id+' '+years)
      for(const key of events){
        const row=rows.get(key)
        assert.ok(row,`${id}: "${key}" is not in the event database. Change data/introductions.txt and run scripts/introductions.py`)
        assert.ok(id==='A'||row[2].includes(id)||row[2].includes('9'),id+' '+key)
        assert.ok(row[0]>=years[0]&&row[0]<=years[1],id+' '+key)
      }
    }
  }
})
test('the introduction follows the visible years',()=>{
  const chapters=[{years:[-100,99]},{years:[100,199]},{years:[200,2026]}]
  assert.equal(chapterAt(chapters,[120,180]),chapters[1])
  assert.equal(chapterAt(chapters,[90,199]),chapters[1])
  assert.equal(chapterAt(chapters,[-100,2026]),chapters[2])
  assert.equal(chapterAt(chapters,[0,299]),null)
  assert.equal(chapterAt(chapters,[-500,-300]),null)
})

test('a long list of events divides into periods that keep every event in order',async()=>{
  const rows=await records(),parts=periods(rows)
  assert.deepEqual(parts.flat(),rows)
  assert.ok(parts.length>1&&parts.length<150,parts.length+' parts')
  for(const part of parts)assert.ok(part.length<=400||part[0][0]===part.at(-1)[0])
  assert.equal(periods(rows.slice(0,60)),null)
})
test('a found event stands with a few others near it in place and time',()=>{
  const at=(year,x,y)=>[year,0,'A','b',1,x,y],row=at(1815,4.4,50.7)
  const same=Array.from({length:6},(_,i)=>at(1815+i,4.4,50.7)),close=at(1815,4.6,50.5),old=at(-500,4.6,50.5),far=at(1815,120,30)
  const kept=surroundings([far,old,...same,row,close],row,5)
  assert.equal(kept[0],row)
  assert.ok(kept.includes(close)&&!kept.includes(far))
  assert.equal(kept.filter(r=>same.includes(r)).length,3)
  assert.equal(surroundings([row,...same,close,old],row,3).length,4)
  assert.deepEqual(surroundings([row,far],row),[row])
})
