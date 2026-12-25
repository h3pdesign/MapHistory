import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {broken,unpack} from './iceShelves.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/'+file,import.meta.url)))
test('every tile of the ground around the South Pole is there, each level twice as fine',async()=>{
  const files=(await readdir(new URL('../public/south/',import.meta.url))).filter(f=>f.endsWith('.webp')),levels=await read('south/index.json')
  levels.forEach(({size,tiles},i)=>{
    assert.ok(tiles.length&&(!i||size===levels[i-1].size/2))
    for(const id of tiles)assert.ok(files.includes(i+'-'+id+'.webp'),i+'-'+id)
  })
  assert.equal(files.length,levels.reduce((n,{tiles})=>n+tiles.length,0))
})
test('ice shelves have names in both languages, outlines in the far south and a size',async()=>{
  const {areas,labels,pieces}=unpack(await read('antarctica/shelves.json'))
  assert.ok(labels.length>40&&pieces.length>50)
  for(const {names,about,shelf} of labels){
    assert.ok(names.every(Boolean)&&about.theme.source.startsWith('https://')&&shelf.km>=60,names[0])
    assert.ok(about.text.length===2&&Boolean(about.text[0])===Boolean(about.text[1]),names[0])
  }
  for(const {points} of [...areas.flatMap(a=>[...a.fill,...a.front,...a.ground]),...pieces.flatMap(p=>p.rings)])
    for(let i=0;i<points.length;i+=2)assert.ok(points[i+1]<-60&&points[i+1]>=-90&&Math.abs(points[i])<=180.001)
  assert.equal(labels.find(l=>l.names[0]==='Ross Ice Shelf').shelf.km>450000,true)
})
test('the Arctic ice shelves lie in the far north and lose what was measured',async()=>{
  const {areas,labels,pieces}=unpack(await read('arctic/shelves.json')),size=year=>[...areas,...pieces.filter(p=>p.year>year)].flatMap(a=>a.rings||a.fill).length
  for(const {names,about} of [...labels,...pieces])assert.ok(names.every(Boolean)&&about.text.every(Boolean)&&about.theme.source.startsWith('https://'),names[0])
  for(const {points} of [...areas.flatMap(a=>[...a.fill,...a.front,...a.ground]),...pieces.flatMap(p=>p.rings)])
    for(let i=0;i<points.length;i+=2)assert.ok(points[i+1]>78&&points[i+1]<84&&points[i]>-93&&points[i]<-17)
  assert.ok(size(1906)>size(1970)&&size(1970)>size(2020))
})
test('a piece belongs to its shelf until the visible years reach its break',async()=>{
  const {pieces}=unpack(await read('antarctica/shelves.json')),larsen=pieces.find(p=>p.names[0]==='Collapse of Larsen B')
  assert.equal(broken(larsen,[1900,2001]),false)
  assert.equal(broken(larsen,[1900,2002]),true)
})
