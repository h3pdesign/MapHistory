import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'

globalThis.document??={documentElement:{},querySelector:()=>null,querySelectorAll:()=>[]}
globalThis.localStorage??={getItem:()=>'en',setItem(){}}
const {match,spotAt,townAt,townLine,townUnder}=await import('./townCard.js')
const {course,town}=await import('./vectorMap.js')
const place=(names,lon,lat)=>({names,points:course([[lon,lat]]).points})

test('finds the town under a tap by its dot or its name',()=>{
  const rome={place:place(['Rome','Rom'],12.5,41.9),drawn:true,x:100,y:100,r:4,box:[108,92,140,108]},ostia={place:place(['Ostia','Ostia'],12.3,41.75),drawn:true,x:85,y:110,r:3}
  assert.equal(townAt([rome,ostia],97,101,5).mark,rome)
  assert.equal(townAt([rome,ostia],130,95,5).mark,rome)
  assert.equal(townAt([rome,ostia],84,112,5).mark,ostia)
  assert.equal(townAt([rome,ostia],60,60,5),undefined)
  // The marker of an event covers both. Its name decides, without it the distance.
  assert.equal(townUnder([rome,ostia],{x:90,y:108,half:12,names:['Rome']}).mark,rome)
  assert.equal(townUnder([rome,ostia],{x:90,y:108,half:12,names:['Veii']}).mark,ostia)
})
test('small towns can be hidden, but not battles, the open card or the town under an event',()=>{
  const spot=(rank,lon)=>({...place(['Town','Stadt'],lon,50),rank}),view={noSmall:true,projection:{scale:()=>6000},opened:spot(3,10),towns:[]}
  const hidden=(p,...battle)=>town(view,p,0,0,3,...battle).hidden
  assert.deepEqual([0,1,2,3].map(rank=>hidden(spot(rank,9))),[false,false,true,true])
  assert.equal(town({...view,projection:{scale:()=>600}},spot(1,9),0,0,3).hidden,true)
  assert.equal(hidden(spot(3,9),true),false)
  assert.equal(hidden(spot(3,10)),false)
  assert.equal(view.towns.length,7)
  assert.equal(town({},spot(3,9),0,0,3).hidden,false)
})
test('every map with small towns can hide them',()=>{
  const folder=new URL('./',import.meta.url)
  // Megaliths, monastic orders and small islands have single sites, no towns.
  for(const file of readdirSync(folder).filter(f=>/^(?!megalith|orders|island).*(Map|Places)\.js$/.test(f))){
    const text=readFileSync(new URL(file,folder),'utf8')
    if(/=town\(view,/.test(text))assert.match(text,/mark\.hidden/,file)
  }
})
test('prefers the record of the same name, then the same spot',()=>{
  const records=[[12.5,41.9,'Roma'],[12.5,41.905,'Vaticanum'],[14,41,'Capua'],[14.08,41,'Capua Nova']]
  assert.equal(match(records,[12.5,41.903],['Vaticanum'])[2],'Vaticanum')
  assert.equal(match(records,[12.5,41.899],['Rome'])[2],'Roma')
  assert.equal(match(records,[14.1,41],['Capua'])[2],'Capua')
  assert.equal(match(records,[20,41],['Capua']),undefined)
})
test('says which kind of date is known',()=>{
  assert.equal(townLine([0,0,'',[['f',-753,9,0,'g']]]),'Founded 753 BCE')
  assert.equal(townLine([0,0,'',[['m',1200,7,1,'Q1']]]),'First recorded about 12th century')
  assert.equal(townLine([0,0,'',[['s',-30,300,0,'p1']]]),'Known since Roman imperial times (30 BCE to 300 CE); founding date not known')
  assert.equal(townLine([0,0,'',[['s',-550,-330,0,'p1']]]),'Known since Classical times (550–330 BCE); founding date not known')
  assert.equal(townLine([30,0,'',[['s',-330,-30,0,'p1']]]),'Known since Hellenistic times (330–30 BCE); founding date not known')
  assert.equal(townLine([10,0,'',[['s',-330,-30,0,'p1']]]),'Known since the later Roman Republic (330–30 BCE); founding date not known')
  assert.equal(townLine([10,0,'',[['c',-180,9,0,'p1'],['s',-330,-30,0,'p1']]]),'Roman colony since 180 BCE')
  assert.equal(townLine([0,0,'',[['k',-2300,-1900,1,'c']]]),'Radiocarbon dates about 2300–1900 BCE')
  assert.equal(townLine([0,0,'',[['k',-1400,-1400,1,'c']]]),'Radiocarbon dates about 1400 BCE')
  assert.equal(townLine([0,0,'',[['t',-150,800,0,'c']]]),'Heyday 150 BCE to 800 CE')
  assert.equal(townLine([0,0,'',[]]),'Founding date not known')
})
test('finds the nearest of thousands of small marks',()=>{
  const hit=spotAt([{list:[10,10,3,4,20,10,3,5],r:2,theme:null,pick:(cell,i)=>({names:[cell+'-'+i,''],points:[0,0]})}],18,10,5)
  assert.deepEqual(hit.about.names,['3-5','3-5'])
  assert.equal(spotAt([{list:[10,10,0,0],r:2,pick:()=>null}],30,10,5),undefined)
})
test('a site says what it is',()=>{
  assert.equal(townLine([0,0,'',[['d',-5400,9,1,'d']],['',0,0,''],'d']),'Archaeological site · Dates from about 5400 BCE')
  assert.equal(townLine([0,0,'',[],['',0,0,''],'y']),'Pyramid')
  assert.equal(townLine([0,0,'',[['u',-2800,1000,0,'Q']],['',0,0,''],['Barrow','Grabhügel']]),'Barrow · 2800 BCE to 1000 CE')
})
test('records are complete and small',()=>{
  const folder=new URL('../public/places/',import.meta.url),files=readdirSync(folder)
  let bytes=0
  for(const file of files){
    const text=readFileSync(new URL(file,folder),'utf8'),[x,y]=file.replace('.json','').split('_').map(Number)
    bytes=Math.max(bytes,text.length)
    for(const [lon,lat,name,dates,today] of JSON.parse(text)){
      assert.ok(Math.floor(lon/10)===x&&Math.floor(lat/10)===y&&name,file)
      for(const [kind,year,precision,about,source] of dates){
        assert.ok('fhimedktcrbs'.includes(kind)&&year&&year<2030&&source,name)
        assert.ok('sitk'.includes(kind)?precision>=year:[6,7,8,9].includes(precision),name+precision)
        assert.ok(about===0||about===1,name)
      }
      assert.ok(['','l','r','a','n'].includes(today[0])&&today.length===4,name)
    }
  }
  assert.ok(files.length>100&&bytes<700000)
})
test('every drawn map tells where its towns are',()=>{
  const folder=new URL('./',import.meta.url)
  for(const file of readdirSync(folder)){
    const text=/Map\.js$/.test(file)&&readFileSync(new URL(file,folder),'utf8')
    if(text&&text.includes('x-r-1,y-r-1'))assert.match(text,/=town\(view,/,file)
  }
})
