// Finds the pictures of the museum newspaper: node scripts/paper.mjs, after scripts/today.py.
// Only pictures that the museums themselves join with an event are used, none is guessed. Writes public/paper/pictures.json:
// "year title" -> [file in public, width, height, name en, name de, credit, licence, address in the site, 1 if it has no background].
// Also writes public/paper/land.json, the coasts for the small map: rings of [longitude, latitude] in tenths of a degree.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {battleOf} from '../src/battles/index.js'
import {works as wars} from '../src/worldWars/works.js'
import {works as germany} from '../src/countries/germany/works.js'
import {works as denmark} from '../src/countries/denmark/works.js'
import {works as egypt} from '../src/countries/egypt/works.js'
import {works as islam} from '../src/countries/islam/works.js'
import {works as antiquity} from '../src/countries/antiquity/works.js'
import {works as writing} from '../src/countries/writing/works.js'
import {works as americas} from '../src/countries/americas/works.js'
import {works as napoleon} from '../src/napoleonMuseum/works.js'

const root=new URL('../',import.meta.url),read=name=>JSON.parse(readFileSync(new URL(name,root)))
const there=file=>existsSync(new URL('public/'+file,root))
const rows=Array.from({length:12},(_,i)=>Object.values(read(`public/paper/${i+1}.json`))).flat(2)
const keyOf=row=>row[0]+' '+row[1],dated=new Map(rows.map(row=>[keyOf(row),row])),found={}
/** The first picture of an event stays. */
const add=(key,file,[w,h],[en,de],credit,licence,to,cut)=>{
  if(!dated.has(key)||amiss.has(key)||found[key]||!there(file))return
  found[key]=[file,w,h,en,de,credit,licence,to]
  if(cut)found[key].push(1)
}
// How wide and high a WebP file is.
function sizeOf(file){
  const b=readFileSync(new URL('public/'+file,root)),kind=b.toString('latin1',12,16)
  if(kind==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]
  if(kind==='VP8L'){const n=b.readUInt32LE(21);return [1+(n&0x3fff),1+(n>>14&0x3fff)]}
  return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]
}

// The museums show these with an event that is not what the picture shows.
const amiss=new Set(['1941 Tito calls for partisan war','1813 Battle of Liebertwolkwitz'])
const own='Orbiseum'
const warPictures=read('src/worldWars/pictures.json')
for(const {id,name,event} of wars){
  const picture=warPictures[id]
  if(event&&picture)add(event,`worldwars/museum/${id}.webp`,picture,name,picture[3],picture[4],'#worldwars?piece='+id)
}
for(const [land,works] of Object.entries({germany,denmark,egypt,antiquity,writing,americas,islam})){
  const pictures=read(`src/countries/${land}/pictures.json`)
  for(const {id,name,event} of works){
    const picture=pictures[id]
    // Without a file name it is a model of the site.
    if(event&&picture)add(event,`countries/${land}/${id}.webp`,picture,name,picture[2]?picture[3]:own,picture[2]?picture[4]:'',`#${land}?piece=${id}`,!!picture[5])
  }
}
const napoleonPictures=read('src/napoleonMuseum/pictures.json')
for(const {id,name,links=[]} of napoleon){
  const battle=links.find(l=>String(l).startsWith('battle:'))?.slice(7),picture=napoleonPictures[id]
  if(battle&&picture)for(const row of rows)if(battleOf([row[0],0,'',row[5],0,row[9],row[10]])?.id===battle)add(keyOf(row),`napoleon/museum/${id}.webp`,picture,name,picture[3],picture[4],'#napoleon?piece='+id)
}
const art=read('public/art/art.json')
for(const x of art.works){
  const key=x.e||x.y+' '+(x.by.startsWith('anon-')?'':art.people[x.by].n[0]+': ')+x.n[0],file=x.cut?`art/cut/${x.id}.webp`:`art/works/${x.id}.webp`
  if(there(file))add(key,file,sizeOf(file),x.n,x.p[1],art.licences[x.p[2]][0],'#art?work='+x.id,!!x.cut)
}
for(const row of rows){
  const battle=battleOf([row[0],0,'',row[5],0,row[9],row[10]])
  if(battle){
    const file=`battles/tables/${battle.id}.webp`
    if(there(file))add(keyOf(row),file,sizeOf(file),battle.name.map((n,i)=>[`${n}, table model`,`${n}, Tischmodell`][i]),own,'','#'+battle.id,1)
  }
}
// Rulers: at their births, and at events of theirs that name them in full.
const trees=read('public/genealogy/genealogy.json'),faces=read('public/genealogy/portraits.json')
const portrait=(key,id)=>{
  const person=trees.people[id],face=faces.people[id],file=`genealogy/portraits/${id}.webp`
  if(face&&there(file))add(key,file,sizeOf(file),[person.n,person.de||person.n],face[1],faces.licences[face[2]][0],'#genealogy?person='+id)
}
for(const row of rows)if(row[14])portrait(keyOf(row),row[14])
for(const [id,person] of Object.entries(trees.people)){
  const name=person.n.replace(/ (of|the) .*/,'')
  if(/ /.test(name))for(const at of person.e||[]){
    const [year,title]=trees.events[at]
    if(new RegExp(`(^|\\W)${name.replace(/[.()]/g,'\\$&')}(\\W|$)`).test(title))portrait(year+' '+title,id)
  }
}
for(const [event,ships] of Object.entries(read('public/history/event-ships.json')))for(const [id,en,de] of ships){
  const file=`ships/models/${id}.webp`
  if(there(file))add(event,file,sizeOf(file),[en+', model',de+', Modell'],own,'','#ships?ship='+id,1)
}
for(const [event,[[id,en,de,picture]]] of Object.entries(read('public/history/event-models.json'))){
  const file=picture.slice(2)
  if(there(file))add(event,file,sizeOf(file),[en+', model',de+', Modell'],own,'','#ships?ship='+id,1)
}
writeFileSync(new URL('public/paper/pictures.json',root),JSON.stringify(found)+'\n')

// Points nearer than a tenth of a degree to the line between their neighbours are left out, and so are islets.
function thin(line,limit){
  const keep=new Set([0,line.length-1]),open=[[0,line.length-1]]
  while(open.length){
    const [a,b]=open.pop(),[x,y]=line[a],dx=line[b][0]-x,dy=line[b][1]-y,long=Math.hypot(dx,dy)
    let far=0,at
    for(let i=a+1;i<b;i++){
      const px=line[i][0]-x,py=line[i][1]-y,d=long?Math.abs(px*dy-py*dx)/long:Math.hypot(px,py)
      if(d>far){far=d;at=i}
    }
    if(far>limit){keep.add(at);open.push([a,at],[at,b])}
  }
  return line.filter((_,i)=>keep.has(i))
}
const coast=read('public/land.json').geometries.flatMap(g=>g.type==='Polygon'?[g.coordinates]:g.coordinates)
const rings=coast.map(([ring])=>ring).filter(ring=>{
  const [xs,ys]=[0,1].map(i=>ring.map(p=>p[i]))
  return Math.max(...xs)-Math.min(...xs)+Math.max(...ys)-Math.min(...ys)>.7
}).map(ring=>thin(ring,.1).map(p=>p.map(n=>Math.round(n*10)))).filter(ring=>ring.length>3)
writeFileSync(new URL('public/paper/land.json',root),JSON.stringify(rings)+'\n')

const count={}
for(const [file] of Object.values(found))count[file.split('/').slice(0,2).join('/')]=(count[file.split('/').slice(0,2).join('/')]||0)+1
console.log(Object.keys(found).length,'pictures for',rows.length,'events',count)
