import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {cities,cutSince,egyptBox,inner,nameIn,planOf,regions,stands,yearShown} from './plans.js'
import {sheets} from './planSheets.js'
import {cityLink,cityOf,sectionOf} from './links.js'
import rome200 from './maps/rome200.js'
import china from './maps/china.js'
import maya from './maps/maya.js'
import aztec from './maps/aztec.js'
import inca from './maps/inca.js'
import egypt from './maps/egypt.js'
import mesopotamia from './maps/mesopotamia.js'
import alexander from './maps/alexander.js'
import britain from './maps/britain.js'
import siam from './maps/siam.js'
import orders from './maps/orders.js'
import gothic from './maps/gothic.js'
import mideast from './maps/mideast.js'
import castles from './maps/castles.js'
import usa from './maps/usa.js'
import australia from './maps/australia.js'
import canada from './maps/canada.js'
import iran from './maps/iran.js'
import japan from './maps/japan.js'
import korea from './maps/korea.js'
import india from './maps/india.js'
import hawaii from './maps/hawaii.js'
import archaeology from './maps/archaeology.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/plans/'+file+'.json',import.meta.url)))
const closest=(lon,lat)=>Math.max(240,...[rome200,egypt,mesopotamia,alexander,china,maya,aztec,inca,britain,siam,orders,gothic,castles,usa,mideast,australia,canada,iran,japan,korea,india,hawaii,archaeology].flatMap(m=>m.closeUps).filter(([w,s,e,n])=>lon>w&&lon<e&&lat>s&&lat<n).map(c=>c[4]))
const start=(numbers,unit=1e6)=>[numbers[0]/unit,numbers[1]/unit]

test('the plan of a city follows the visible years',()=>{
  const rome=cities.find(c=>c.id==='rome')
  assert.equal(yearShown(rome,null),320)
  assert.equal(yearShown(rome,[-800,600]),320)
  assert.equal(yearShown(rome,[-100,-44]),-44)
  assert.equal(yearShown(rome,[-300,2000]),320)
  assert.equal(yearShown(rome,[600,700]),700)
  const babylon=cities.find(c=>c.id==='babylon')
  assert.equal(yearShown(babylon,[50,200]),100)
  assert.equal(yearShown(babylon,[1500,1600]),null)
  assert.equal(yearShown(rome,[-3000,-1000]),null)
  const beijing=cities.find(c=>c.id==='beijing')
  assert.deepEqual([1000,1153,1300,1403].map(y=>nameIn(beijing,y,1)),['Nanjing der Liao','Zhongdu','Dadu','Peking'])
  assert.equal(nameIn(rome,1,0),'Rome')
  assert.equal(planOf({points:[-1.8262,51.1789]},['Stonehenge'])?.id,'stonehenge')
  assert.equal(planOf({points:[-1.7801,51.1915]},['Durrington']),undefined)
  assert.ok(stands([,,null,80],80)&&!stands([,,null,80],81)&&stands([,,81,null],81)&&!stands([,,81,null],-81))
})
test('columns and seats follow their building and stand as long as it does',async()=>{
  for(const [id,name] of [['olympia','Temple of Zeus'],['athens','Parthenon'],['rome','Colosseum'],['nimes','Maison Carrée']]){
    const {items}=await read(id),at=items.findIndex(i=>i[5]===name),[,,from,to,,,,lon,lat,half]=items[at]
    assert.ok(inner(items[at+1]),id)
    for(let i=at+1;inner(items[i]);i++){
      assert.deepEqual(items[i].slice(2,4),[from,to],id)
      assert.ok(Math.hypot(items[i][7]-lon,items[i][8]-lat)<half*1.5,id+' lies inside')
    }
  }
})
test('plans of cities are complete and lie in their place',async()=>{
  for(const {id,region,box:[w,s,e,n],view,span,inside} of cities){
    const {items,ruins,unit}=await read(id)
    // The plan of the city around a castle or church shows the rest.
    assert.ok(items.length>(inside?2:5),id)
    assert.ok(region in regions,id+' region')
    assert.ok(closest(view[0],view[1])>=16000,id)
    if(inside)assert.ok(cities.findIndex(c=>c.id===inside)<cities.findIndex(c=>c.id===id),id+' lies on a plan before it')
    else assert.ok(items.some(i=>i[0]==='g'),id+' ground')
    for(const [kind,rank,from,to,certainty,en,de,lon,lat,,areas,lines] of items){
      const about=id+' '+(en||kind)
      assert.ok('ghiwqrjBatxsmbfnpovekdculAFVLPT'.includes(kind)&&rank>=0&&[0,1,2].includes(certainty),about)
      assert.ok(from===null||to===null||from<=to,about)
      assert.ok((from??-9999)<=span[1]&&(to??9999)>=span[0],about+' never shows')
      assert.equal(Boolean(en),Boolean(de),about)
      // A lake reaches further than the city, and the old Nile at Memphis runs until it meets the river of today.
      const nile=id==='memphis'&&en?.startsWith('Nile'),by=kind==='h'?.1:.03,far=nile?.11:.05
      assert.ok(lon>w-by&&lon<e+by&&lat>s-by&&lat<n+by,about)
      for(const part of [...areas,...lines]){
        const [x,y]=start(part,unit)
        assert.ok(part.length>=4&&part.length%2===0&&x>w-far&&x<e+far&&y>s-far&&y<n+far,about)
      }
    }
    for(const [years,rings,walls] of ruins)assert.ok(years.length===2&&rings.length+walls.length>0,id)
  }
})
test('every ancient site has its remains beside it',async()=>{
  const {sites}=await read('map'),files={}
  assert.ok(sites.length>150)
  for(const [name,ancient,lon,lat,radius,cell,index] of sites){
    const site=(files[cell]??=await read(cell))[index],first=site.items[0]?.[10][0]||site.items[0]?.[11][0]||site.plain[0]?.[1][0]||site.walls[0],[x,y]=start(first)
    assert.ok(name&&ancient&&Math.hypot((x-lon)*Math.cos(lat*Math.PI/180),y-lat)*111195<radius+3000,name)
    assert.ok(closest(lon,lat)>=16000,name)
  }
})
test('a link opens every city that has a 3D view',()=>{
  for(const {id,relief} of cities)assert.equal(Boolean(cityOf(cityLink(id))),Boolean(relief),id)
  assert.equal(sectionOf('#rome-3d'),'history')
  // The battle of 1813 had the link #dresden-3d first.
  assert.equal(sectionOf('#dresden-3d'),'battles');assert.equal(sectionOf('#dresden-city-3d'),'history');assert.equal(sectionOf('#lisbon-3d'),'history');assert.equal(sectionOf('#berlin-3d'),'history');assert.equal(sectionOf('#kassel-3d'),'history');assert.equal(sectionOf('#munich-3d'),'history');assert.equal(sectionOf('#flensburg-3d'),'history');assert.equal(sectionOf('#frankfurt-3d'),'history');assert.equal(sectionOf('#vienna-3d'),'history');assert.equal(sectionOf('#prague-3d'),'history');assert.equal(sectionOf('#weimar-3d'),'history')
  assert.equal(sectionOf('#jena-3d'),'battles');assert.equal(sectionOf('#jena-city-3d'),'history')
})
test('every smaller site of Egypt shows what stood there',async()=>{
  const sites=await read('egypt'),{places}=JSON.parse(await readFile(new URL('../public/egypt/map.json',import.meta.url)))
  const near=(lon,lat)=>([x,y])=>Math.hypot(x-lon,y-lat)<.03
  assert.ok(sites.length>=100)
  for(const {name,at:[lon,lat],zoom,group,reach,items} of sites){
    assert.ok(name[0]&&name[1]&&'dmcuno'.includes(group)&&zoom>=6500&&reach<.06,name[0])
    assert.ok(items.some(i=>i[1]===0&&i[5]&&i[6]),name[0]+' has no main monument')
    assert.ok(lon>egyptBox[0]&&lon<egyptBox[2]&&lat>egyptBox[1]&&lat<egyptBox[3]&&closest(lon,lat)>=zoom,name[0])
    assert.ok(!cities.some(({box:[w,s,e,n]})=>lon>w&&lon<e&&lat>s&&lat<n),name[0]+' has a plan of its own')
    for(const i of items)assert.ok(i[2]===null||i[3]===null||i[2]<=i[3],name[0])
  }
  // The larger places of the map: every one has a plan or a site.
  const bare=places.filter(([rank,lon,lat])=>rank<3&&!sites.some(s=>near(lon,lat)(s.at))&&!cities.some(({box:[w,s,e,n]})=>lon>w-.01&&lon<e+.01&&lat>s-.01&&lat<n+.01))
  assert.deepEqual(bare.map(p=>p[3]).filter(name=>!noTemple.includes(name)),[])
})
// Quarries, mines, landings and whole oases, whose temples are sites of their own.
const noTemple=['Tura','Hatnub','Wadi Hammamat','Wadi el-Hudi','Wadi Maghara','Ain Sukhna','Marsa Matruh','Farafra','Dakhla']

test('every town that the frame of its plan cuts goes on beyond it',async()=>{
  const files=new Set((await readdir(new URL('../public/plans/beyond/',import.meta.url))).map(f=>f.slice(0,-5)))
  let count=0
  for(const {id,box,region,inside} of cities){
    if(inside||id==='krak'||/^(castles|loire|monasteries|cathedrals)/.test(region))continue
    const since=cutSince(await read(id),box)
    assert.equal(since!==null,files.has(id),id+': run scripts/suburbs.py')
    if(since===null)continue
    count++
    const {since:year,box:[w,s,e,n],g}=await read('beyond/'+id)
    assert.equal(year,since,id)
    assert.ok(w<box[0]&&s<box[1]&&e>box[2]&&n>box[3]&&g.length,id)
  }
  assert.equal(count,files.size)
})

test('old maps belong to a plan and have both pictures',async()=>{
  const files=await readdir(new URL('../public/plans/sheets/',import.meta.url))
  for(const {plan,file,title,year,credit,link,corners} of sheets){
    const city=cities.find(c=>c.id===plan)
    assert.ok(city,plan)
    for(const end of ['','-small'])assert.ok(files.includes(file+end+'.avif'),file+end)
    assert.ok(title.length===2&&year.length===2&&credit&&link.startsWith('https://'),file)
    if(corners)for(const [lon,lat] of corners)assert.ok(lon>city.box[0]-.01&&lon<city.box[2]+.01&&lat>city.box[1]-.01&&lat<city.box[3]+.01,file)
  }
  assert.equal(files.length,sheets.length*2)
})
