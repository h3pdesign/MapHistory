// Package the TV viewer's offline layers from the same sources as the web app.
import {mkdir,readdir,readFile,writeFile,copyFile,rename,rm} from 'node:fs/promises'
import {regions,sheetFile,studyRegions,terrainFile,todayFile} from '../src/regions.js'
import {category,colors,period,periods,shapes as pictograms,sitePeriod} from '../src/symbols.js'
import {readDEM,readDetail} from '../src/geo.js'
import {fromGrid} from '../src/relief.js'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {deflateRaw,deflateRawSync} from 'node:zlib'
import {bands as gunBands,gunBadge,gunBand,gunWords} from '../src/shipGuns.js'
import {battles,loadBattle,wars} from '../src/battles/index.js'
import {journeyGroups} from '../src/startJourneys.js'
import {fleetOf} from '../src/fleet.js'
import {demCredit} from '../src/export.js'
import {bases,coarse,fromCatalogue,fromRegister,groups} from '../src/researchData.js'
import {chart,fill,pValue} from '../src/questionCharts.js'
import {packMaps,packMotors} from './tv-maps.mjs'
import {driveOf,driveText,fielded} from '../src/motors.js'
import {packCastles} from './tv-castles.mjs'
import {packCities} from './tv-cities.mjs'
import {packCountries} from './tv-countries.mjs'
import {packCultures} from './tv-cultures.mjs'
import {counts} from './counts.mjs'
import {museums as museumList} from '../src/museums.js'
import {castles3d} from '../src/castles/index.js'
import {packHalls} from './tv-halls.mjs'
import {packLeaders} from './tv-leaders.mjs'
import {packModels} from './tv-models.mjs'
import {packBiology} from './tv-biology.mjs'
import {packMuseums} from './tv-museums.mjs'
import {packSea} from './tv-sea.mjs'
import {packGuns} from './tv-guns.mjs'
import {packLandscapes} from './tv-fields.mjs'
import {gunsOf} from '../src/battles/guns.js'
import {battery as deckGuns} from '../src/shipCannon.js'
import {byWeight,fleetBatteries,navalRegister} from '../src/navalGuns.js'
import {isOared} from '../src/oaredShip.js'
import {calibreOf} from '../src/battleSound.js'
import {packLineages} from './tv-lineages.mjs'
import {packRaids} from './tv-raids.mjs'
import {packWars} from './tv-wars.mjs'
import {packCityTables,packSites} from './tv-sites.mjs'
import {packHistorians} from './tv-historians.mjs'
import {packCivilisations} from './tv-civilisations.mjs'
import {packScience} from './tv-science.mjs'
import {packStories} from './tv-stories.mjs'
import {packSlaveTrade} from './tv-slavetrade.mjs'
import {packEveryday} from './tv-everyday.mjs'
import {packInstruments} from './tv-instruments.mjs'
import {packSpaceflight} from './tv-spaceflight.mjs'
import {packEnlightenment} from './tv-enlightenment.mjs'
import {packZeppelins} from './tv-zeppelins.mjs'
import {packAviation} from './tv-aviation.mjs'
import {packEngines} from './tv-engines.mjs'
import {packSearch} from './tv-search.mjs'
import {packLooks} from './tv-looks.mjs'
import {exhibits as models} from '../src/exhibits.js'
import {looks} from '../src/inventions/index.js'
import {drawingId,engineId,technicalId} from '../src/inventions/catalogue.js'
import {engines as runningEngines} from '../src/engines/list.js'
import {startLiners} from '../src/startLiners.js'
import {startFiring} from '../src/startFiring.js'
import {startSeaBattles} from '../src/startSeaBattles.js'
import {startShipDetails} from '../src/startShipDetails.js'
import {modelList} from '../src/modelList.js'
import {startRegister} from '../src/startRegister.js'
import {landFacts,landModels,landPicture} from '../src/land/register.js'
import {airFacts,airshipModels,planeModels} from '../src/airRegister.js'
import {carFacts,carModels} from '../src/cars/data.js'
import {trainFacts,trainModels} from '../src/trains/data.js'
import {rocketNames} from '../src/modelsData.js'
import {KEEL,SHIP,keel,vesselFor,vessels} from '../src/ships.js'
import {ateliers} from '../src/ateliers/index.js'
import {packDepths} from './tv-depths.mjs'
import {packHeritage} from './tv-heritage.mjs'
import {groups as families} from '../src/ordersMap.js'
import {orderColours} from '../src/orderColours.js'
import {habit} from '../src/habits.js'
import {travellers} from '../src/travellers.js'

const run=promisify(execFile)
// SIPS names a stand-in where there is no Mac, for a run that only checks whether everything can be packed.
const sips=process.env.SIPS||'/usr/bin/sips'
const out=process.argv[2]
if(!out)throw Error('Missing TV resources directory')
await mkdir(out,{recursive:true})
const copy=(file,name=file)=>copyFile('public/'+file,out+'/'+name)
const save=(name,data)=>writeFile(out+'/'+name+'.json',JSON.stringify(data))
const load=async file=>JSON.parse(await readFile(file))
const dem=async file=>{
  const data=await readFile(file)
  return readDEM(data.buffer.slice(data.byteOffset,data.byteOffset+data.length))
}
const de=await load('src/de.json')
const pair=s=>[s,de[s]||s]

// Heights are stored as 16-bit levels between the lowest and highest cell.
const levels=(values,min,max)=>Uint16Array.from(values,x=>Number.isFinite(x)?Math.round(65535*(x-min)/(max-min)):0)
// The same display smoothing as the web terrain, so contours stay even.
function smooth({values,nx,ny}){
  const radius=Math.max(1,Math.round(Math.max(nx,ny)/350))
  let src=values
  for(let pass=0;pass<4;pass++){
    const next=new Float32Array(values.length)
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      let sum=0,count=0
      for(let k=-radius;k<=radius;k++){
        const i=pass%2?x:x+k,j=pass%2?y+k:y
        if(i<0||i>=nx||j<0||j>=ny)continue
        const z=src[j*nx+i]
        if(Number.isFinite(z)){sum+=z;count++}
      }
      next[y*nx+x]=count?sum/count:NaN
    }
    src=next
  }
  return src
}

// The ships register is not in the repository. ships.mjs writes it from data/.
await run(process.execPath,['scripts/ships.mjs'])
// World atlas
for(const file of ['earth-height.png','roberts1784.webp','grenadiers.mp3'])await copy(file)
await mkdir(out+'/music',{recursive:true})
for(const file of await readdir('public/music'))await copy('music/'+file)
// The recorded guns, engines and seas, which TV/MotorSound.swift decodes
await mkdir(out+'/sounds',{recursive:true})
for(const file of await readdir('public/sounds'))await copy('sounds/'+file)
await save('pieces',await load('src/pieces.json'))
const score=await load('src/score.json')
await mkdir(out+'/score',{recursive:true})
for(const {file} of score)await copy(file)
await save('score',score)
for(const sheet of ['spruner500','janvier1762','europe1812','sduk1844','rand1912']){
  await copy(sheet+'.webp')
  await copy(sheet+'-detail.webp')
}
// Relief of the globe, its tiles and the rivers.
await mkdir(out+'/earth',{recursive:true})
for(const file of await readdir('public/earth'))await copy('earth/'+file)
// The drawn maps, with the code that draws them.
await packMaps(out)
await packMotors(out)
await copy('atlas-core.json')
// Introductions to the regions, with their chapters by years.
await copy('history/introductions.json','introductions.json')
await mkdir(out+'/genealogy/portraits',{recursive:true})
for(const file of await readdir('public/genealogy/portraits'))await copy('genealogy/portraits/'+file)
const others=['earth','research','battles','history','atlas-detail','start','icons','inventions','ships']
for(const {name} of (await readdir('public',{withFileTypes:true})).filter(f=>f.isDirectory()&&!others.includes(f.name))){
  await mkdir(out+'/'+name,{recursive:true})
  for(const entry of await readdir('public/'+name,{withFileTypes:true})){
    if(entry.name.endsWith('.json'))await copy(name+'/'+entry.name)
    // The finer railways and the pictures of art and music lie one folder deeper.
    if(['railways','art'].includes(name)&&entry.isDirectory()){
      await mkdir(out+'/'+name+'/'+entry.name,{recursive:true})
      // The studios of the painters lie one folder deeper.
      for(const file of await readdir('public/'+name+'/'+entry.name,{recursive:true,withFileTypes:true}))if(file.isFile()){
        const at=file.parentPath.slice('public/'.length)
        await mkdir(out+'/'+at,{recursive:true})
        await copy(at+'/'+file.name)
      }
    }
  }
}
const {pages,regions:areas}=await load('public/expeditions/manifest.json')
const index=(await Promise.all(Array.from({length:pages},(_,i)=>load('public/expeditions/index-'+i+'.json')))).flat()
const english=await load('src/atlas.en.json')
const life=(await load('public/forster.geojson')).features.filter(f=>f.properties.journey_id==='leben')
// The Moon: pictures and heights of the globes and landing sites, and words from src/moon.js.
for(const file of ['moon.webp','earth.webp'])await copy('moon/'+file)
for(const folder of ['sites','photos','starts','tiles']){
  await mkdir(out+'/moon/'+folder,{recursive:true})
  // The app draws the launch sites with two pictures each; the others are for the website.
  for(const file of await readdir('public/moon/'+folder))if(folder!=='starts'||!/-(far|mid|close|kind)\.webp$|\.bin$/.test(file))await copy('moon/'+folder+'/'+file)
}
{
  const groups=Function((await readFile('src/moon.js','utf8')).match(/^const groups=\[[\s\S]*?^\]$/m)?.[0]+'\nreturn groups')()
  await save('moon/words',{groups:groups.map(([id,name])=>({id,name})),rockets:Object.fromEntries(Object.entries(rocketNames).map(([id,name])=>[id,Array.isArray(name)?name:[name,name]]))})
}
// Pictures of the travellers. Their texts, authors and licences are in the database of the journeys.
await mkdir(out+'/portraits',{recursive:true})
for(const file of await readdir('public/expeditions/portraits'))await copy('expeditions/portraits/'+file,'portraits/'+file)
// The vessel of a journey from each of its stops on, by the way it goes: mode, stop and name. See src/ships.js.
const vesselsOf=({id,year,count})=>['sea','river','air','polar','port'].flatMap(mode=>{
  const found=[]
  for(let stop=1;stop<=Math.max(1,count);stop++){
    const name=vesselFor(id,mode,stop,year??1770)
    if(!found.length||found.at(-1)[2]!==name)found.push([mode,stop,name])
  }
  return found
}).map(([mode,from,name])=>({mode,from,name}))
await save('expeditions',{
  flying:Object.keys(vessels).filter(name=>keel(name)[1]===.5),keel:KEEL[1],shape:SHIP,
  areas:areas.map(a=>a.slice(0,2)),
  rows:index.map(({id,areas,year,kind,count,terms,people})=>({id,areas,year,kind,count,terms,people:[people,travellers({id,people},'de')],ships:vesselsOf({id,year,count})})),
  life:life.map(({geometry:{coordinates:[x,y]},properties:p})=>({x,y,date:p.date,source:p.source||'',name:pair(p.name),note:[english[p.id]?.description||p.description,p.description]}))
})

// Regional terrain and archaeology
const sites=await load('public/sites.json')
const collection=[],registers=[]
const range=item=>item[2]==null&&item[3]==null?null:item.slice(2,4)
for(const region of regions){
  const {id,name,maps,gain}=region
  const field=await dem('public/'+terrainFile(region))
  const {nx,ny,width,depth,min,max,bounds}=field,[w,s,e,n]=bounds
  const layers=maps.map(m=>({from:sheetFile(m),file:sheetFile(m).replace('regional/','').replace('/','-'),title:pair(m.name),year:pair(m.year)}))
  for(const layer of layers){
    await copy(layer.from,layer.file)
    delete layer.from
  }
  // The app reads a picture by its content, so the satellite pictures keep this name too.
  await copy(todayFile(region),id+'-modern.webp')
  await writeFile(out+'/'+id+'.levels',levels(smooth(field),min,max))
  collection.push({id,title:pair(name),nx,ny,width,depth,min,max,bounds,gain,layers})
  await save(id,sites.filter(r=>r.lon>=w&&r.lon<=e&&r.lat>=s&&r.lat<=n).map(r=>({
    x:(r.lon-w)/(e-w),y:(n-r.lat)/(n-s),name:r.name||r.items[0]?.[1]||r.ref||r.key,
    source:r.source+' · '+(r.ref||r.key),period:sitePeriod(r),
    cultural:!['Administrativ, uvis anlæg','Ikke-kulturhistorisk'].includes(r.status),
    items:r.items.map(item=>({category:category(item),type:item[1],period:period(item),years:range(item)}))
  })))
  if(!['aarhus','bryrup'].includes(id))continue
  registers.push([collection.at(-1),fromRegister(sites,region,field,demCredit)])
}
await save('regions',collection)

// Research view: six study regions and the two Danish registers
const studies=[]
const words=await load('src/research.de.json')
const term=s=>[s,s.split(' · ').map(w=>words[w]||w).join(' · ')]
for(const [id,name] of Object.entries(studyRegions)){
  const field=await dem('public/research/'+id+'.tif'),{nx,ny,width,depth,min,max,bounds}=field
  await writeFile(out+'/'+id+'.levels',levels(smooth(field),min,max))
  studies.push([{id,title:term(name),nx,ny,width,depth,min,max,bounds,gain:6,layers:[]},fromCatalogue(await load('public/research/'+id+'.json'),field,name,demCredit)])
}
// Finer heights and water for the shaded relief. Differences between neighbours, split into low and high bytes, compress best.
async function relief(id,{values,nx,ny,unit,water}){
  const n=nx*ny,bytes=new Uint8Array(3*n)
  for(let i=0;i<n;i++){
    const d=values[i]-(i%nx?values[i-1]:0)
    bytes[i]=d&255
    bytes[n+i]=d>>8&255
    bytes[2*n+i]=water[i]
  }
  await writeFile(out+'/'+id+'.relief',deflateRawSync(bytes,{level:6}))
  return {nx,ny,unit}
}
for(const [region,{kind,sites:own,coastal,undated,sources}] of [...studies,...registers]){
  // Quarries and single peaks should not use up the elevation tints.
  const file=await readFile(out+'/'+region.id+'.levels')
  const heights=Array.from({length:Math.floor(file.length/74)},(_,i)=>file.readUInt16LE(74*i))
  const z=heights.map(h=>region.min+h/65535*(region.max-region.min)).filter(v=>!(coastal&&v<=.3)).sort((a,b)=>a-b)
  const low=Math.round(z[Math.floor(.01*(z.length-1))]),high=Math.max(low+1,Math.round(z[Math.floor(.99*(z.length-1))]))
  const cited=[...new Set(own.map(s=>s.source))]
  let fine
  if(kind==='register')fine=fromGrid(await dem('public/'+region.id+'.tif'),coastal)
  else{
    const data=await readFile('public/research/'+region.id+'-detail.tif')
    fine=await readDetail(data.buffer.slice(data.byteOffset,data.byteOffset+data.length))
  }
  await save('research-'+region.id,{region,relief:await relief(region.id,fine),register:kind==='register',coastal,low,high,undated:undated||0,cited,
    sources:sources.map(s=>[s.title,s.rights,s.date].filter(Boolean).join(' · ')),
    sites:own.map(({id,label,ref,named,u,v,x,y,finds,accuracy,source,dates})=>({id,label,ref:ref||'',named:named??true,u,v,lon:x,lat:y,
      accuracy,vague:accuracy>=coarse,cited:cited.indexOf(source),
      dates:dates.filter(d=>!d.restricted).map(d=>[d.lab,d.bp+' ± '+d.sigma+' BP',d.note]),
      finds:finds.filter(f=>f.interval&&!f.restricted).map(f=>({group:groups.indexOf(f.group),basis:f.basis?bases.indexOf(f.basis):null,
        evidence:f.basisText||null,type:f.type||'',name:term(f.name),from:f.interval[0],to:f.interval[1]}))}))
  })
}
// Drawings of the inventions and the events linked with each other. An event has its place in the notes as number, from 1.
const notes=[],linked={},shown=new Set()
for(const file of (await readdir('public/history')).filter(f=>/^notes-\d+\.json$/.test(f)).sort((a,b)=>parseInt(a.slice(6))-parseInt(b.slice(6))))notes.push(...await load('public/history/'+file))
notes.forEach(([,,,,,drawing,ties],i)=>{
  if(!drawing&&!ties)return
  const patent=Array.isArray(drawing)?drawing:undefined,picture=patent?'us'+patent[0]+'.webp':drawing?drawing+'.webp':undefined
  if(picture)shown.add(picture)
  linked[i+1]={picture,patent,ties:(ties||[]).map(([other,...reason])=>({id:other+1,reason}))}
})
await mkdir(out+'/inventions',{recursive:true})
for(const file of shown)await copy('inventions/'+file)
await save('connections',linked)
const rows=[]
for(const file of (await readdir('public/history')).filter(f=>/^index-\d+\.json$/.test(f)).sort((a,b)=>parseInt(a.slice(6))-parseInt(b.slice(6))))rows.push(...await load('public/history/'+file))
const known=new Map(rows.map((r,i)=>[r[0]+r[9],i+1])),browse=await load('public/inventions/browse.json')
// Art and music. Every work and piece knows its event, and whether it only belongs to the theme of culture and art.
{
  const {licences,museums,people,works,pieces}=await load('public/art/art.json'),musicians=await load('public/art/musicians.json')
  const dated=x=>({year:x.y,about:x.ca?true:undefined,name:x.n,text:x.t}),more=m=>m&&{text:m.t,stations:m.stations.map(dated),works:m.works.map(dated)}
  const picture=p=>p&&{author:p[1],licence:licences[p[2]][0]}
  const common=(x,by)=>{
    const title=x.e||x.y+' '+(by.startsWith('anon-')?'':people[by].n[0]+': ')+x.n[0],cut=title.indexOf(' '),event=known.get(title.slice(0,cut)+title.slice(cut+1))
    if(!event)throw Error('No event for '+title)
    return {by,event,only:rows[event-1][2]==='œ'||undefined,year:x.y,about:x.ca?true:undefined,name:x.n,text:x.t}
  }
  await save('art/art',{
    people:Object.entries(people).map(([id,p])=>({id,kind:p.kind,period:p.period,name:p.n,born:p.b,died:p.d,text:p.t,picture:picture(p.p),listen:p.listen,from:p.from,to:p.to,teachers:p.by,more:more(musicians[id])})),
    works:works.map(w=>({id:w.id,...common(w,w.by),picture:picture(w.p),museum:museums[w.m]&&{name:museums[w.m].n,city:museums[w.m].c}})),
    pieces:pieces.map(p=>common(p,p.by))
  })
}
// The register of ships, with the words that src/shipRegister.js puts together for the page of a ship.
let shipNames
{
  const source=await readFile('src/shipRegister.js','utf8'),names=source.match(/^const periods=\[[\s\S]*?(?=^export const known)/m)
  if(!names)throw Error('Names of the ships register not found as expected')
  const {periods,kinds,countries,builds}=Function(names[0]+'return {periods,kinds,countries,builds}')(),{ships,classes,battles:sources,events:shipEvents}=await load('public/ships/details.json'),past=await load('public/ships/history.json')
  shipNames={kinds,countries}
  // The type says as well what was never finished or only planned.
  const typed=(type,s)=>s.b?(type||kinds[s.k].slice(2)).map((word,i)=>`${word} · ${builds[s.b][i]}`):type
  for(const d of Object.values(ships))Object.assign(d,classes[d.as])
  // How far the model can be trusted, in the words of page() there, and the plans of those that were measured.
  const plans=source.match(/^const small=[\s\S]*?(?=^\/\/ The themes)/m),certain=source.match(/^ {4}const doubts=(\[[\s\S]*?\]\.filter\(Boolean\))$/m)
  if(!plans||!certain)throw Error('Words on the look of the ships not found as expected')
  const measured=Function(plans[0]+'return measuredModels')(),doubts=['en','de'].map(l=>Function('s','d','t','measuredModels','return '+certain[1]).bind(null)).map((f,i)=>(s,d)=>f(s,d,(en,de)=>i?de:en,measured).join(' '))
  const events=shipEvents.map(([year,name,titel])=>{const event=known.get(year+name);if(!event)throw Error('Unknown event of a ship: '+year+' '+name);return {event,year,name:[name,titel]}})
  const orders=Function(source.match(/^const orders=\{.*\}$/m)[0]+';return orders')()
  // The guns as gunSection() there lists them: number, kind and place of each, and where that comes from. Ships of a class share one list.
  const guns=source.match(/^  function gunSection\([\s\S]*?(?=^  const section=)/m)
  if(!guns)throw Error('Guns of the ships register not found as expected')
  const lists=[],listed=new Map,{arms:weapons}=await load('public/ships/details.json')
  const armed=['en','de'].map(l=>Function('gunWords','t','number','make','section','outward',guns[0]+'return gunSection')(gunWords,(en,de)=>l==='de'?de:en,n=>n.toLocaleString(l),
    (tag,name,...inside)=>({tag,inside}),(title,list,note)=>({lines:(list?.inside||[]).map(({inside:[n,text]})=>[n.inside[0],text.inside[0],text.inside[1]?.inside?.[0]||'']),note:note.inside.filter(Boolean).join('')}),text=>text))
  // The colour of a ship's guns: 6 for the most or heaviest to 1, see src/shipGuns.js.
  const badgeOf=(count,list)=>{const b=gunBadge(count,list);return b&&{level:b.level,steel:b.scale==='steel'||undefined,text:b.words,rank:b.scale==='sail'?1e6+b.value*100:b.value*100+parseInt(b.words[0])}}
  const gunsOf=d=>{
    const own=weapons[d.arms],plain=d.guns&&!d.steel&&/battle|fine/.test(d.model.model)
    if(!own&&!plain&&!d.steel)return
    const [en,de]=armed.map(f=>f(own,plain&&d.guns)),list={lines:en.lines.map((line,i)=>({count:line[0],what:[line[1],de.lines[i][1]],place:line[2]?[line[2],de.lines[i][2]]:undefined,level:own?gunBand(own.w[i])?.level:undefined,
      each:own&&gunBand(own.w[i])?.n||undefined,mixed:own?.w[i].includes('/')||undefined})),scale:own?.w.map(gunBand).find(Boolean)?.scale,note:[en.note,de.note]},key=JSON.stringify(list)
    if(!listed.has(key))listed.set(key,lists.push(list)-1)
    return listed.get(key)
  }
  // A date such as 1805, 1805-10, 1805-10-21, or two of them with .. between, as dateText() there writes it.
  const dated=(date,de)=>date.split('..').map(part=>{
    const [y,m,d]=part.split('-')
    return m?new Intl.DateTimeFormat(de?'de':'en-GB',{year:'numeric',month:'short',...d&&{day:'numeric'},timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d||1))):y
  }).join(' – ')
  const both=run=>[0,1].map(run),{voyages}=await load(out+'/atlas.json'),
    // The event whose card plays the days of a ship.
    hourly=year=>{const words=new RegExp(voyages.find(v=>v.year===year)?.words||'^$');return rows.findIndex(r=>r[0]===year&&words.test(r[9]))+1},number=(n,de)=>n.toLocaleString(de?'de':'en'),metres=(n,de)=>number(Math.round(n*10)/10,de),pair=v=>v||undefined
  await mkdir(out+'/ships',{recursive:true})
  for(const file of await readdir('public/ships/models'))await copy('ships/models/'+file,'ships/'+file)
  const others=[...planeModels,...airshipModels(await load('public/zeppelins/zeppelins.json')),...carModels,...trainModels,...landModels]
  for(const s of others)await copy((s.picture||landPicture(s.id)).slice(2),'ships/land-'+s.id+'.webp')
  // The parts of the register and the words on the look of tanks, guns and units, as landLook() there has them.
  const shares=source.match(/^const parts=(\{ships:.*\})$/m),sure=source.match(/^  const landLook=\(\{k,land:d\}\)=>(.*)$/m)
  const rolling=[...source.matchAll(/^parts\.(cars|trains)=(.*)$/gm)]
  if(!shares||!sure||rolling.length!==2)throw Error('Parts of the register not found as expected')
  const sections={...Function('kinds','return '+shares[1])(kinds),...Object.fromEntries(rolling.map(([,id,list])=>[id,Function('return '+list)()]))},seen=['en','de'].map(l=>Function('s','t','const {k,land:d}=s;return '+sure[1]).bind(null)).map((f,i)=>s=>f(s,(en,de)=>i?de:en))
  // Models of the same time stand together, those of the same country first.
  const partOf=s=>Object.keys(sections).find(id=>sections[id][1].includes(s.k)),near=s=>others.filter(o=>o!==s&&o.a[0]===s.a[0]&&partOf(o)===partOf(s)).sort((a,b)=>(b.c===s.c)-(a.c===s.c)||Math.abs(a.y-s.y)-Math.abs(b.y-s.y)).slice(0,6).map(o=>o.id)
  const grouped=new Map(modelList({ships:[],airships:[],missions:(await load('public/moon/missions.json')).missions,machines:(await load('public/specials/specials.json')),known:{kinds,countries},land:landModels,cars:carModels,trains:trainModels}).list.filter(m=>m.link.startsWith('#ships?ship=')).map(m=>[m.link.slice(12),m.group]))
  // Share the mechanical specification. MotorSound supplies the selected vessel ID at playback.
  const drives=[],driven=new Map,driveAt=(s,d)=>{
    const m=driveOf(s,d)
    if(!m)return
    const order=JSON.stringify({...m,soundId:undefined})
    if(!driven.has(order))driven.set(order,drives.push({order,words:both(de=>driveText(m,(en,german)=>de?german:en,n=>number(n,de))),engine:/motor|jet|steam/.test(m.drive)})-1)
    return driven.get(order)
  }
  const soldiers=others.map(s=>{
    const d=s.land,facts=[0,1].map(de=>(d.car?carFacts:d.rail?trainFacts:d.air?airFacts:landFacts)(d,(en,german)=>de?german:en,n=>number(n,de)))
    return {id:s.id,name:s.n,country:s.c,kind:s.k,from:s.y,to:s.z,model:'land-'+s.id,land:true,drive:driveAt(s),group:grouped.get(s.id),type:typed(s.type,s),story:d.text,facts:facts[0].map(([name,text],i)=>({name:[name,facts[1][i][0]],text:[text,facts[1][i][1]]})),doubts:seen.map(f=>f(s)),themes:s.a,length:s.l,near:near(s),
      happened:d.events?.map(e=>{const [year,...name]=e.split(' '),event=known.get(year+name.join(' '));if(!event||!d.german[e])throw Error('Unknown event of '+s.id+': '+e);return {event,year:+year,name:[name.join(' '),d.german[e]]}}),
      battles:d.battles?.map(id=>({id})),// The app works out the sound of every car, so it names no recordings.
      sources:d.sources.map(([name])=>Array.isArray(name)?name[0]:name).filter(name=>!name.startsWith('Sound: '))}
  })
  await save('ships/register',{
    periods:periods.map(([id,from,to,name])=>({id,from,to,name})),
    parts:Object.entries(sections).map(([id,[name,kinds]])=>({id,name,kinds})),
    kinds:Object.entries(kinds).map(([id,n])=>({id,name:n.slice(0,2),one:n.slice(2)})),
    countries:Object.entries(countries).map(([id,name])=>({id,name})),
    // The heaviest band of each scale stands first.
    bands:Object.fromEntries(Object.entries(gunBands).map(([id,list])=>[id,list.map(([,name])=>name)])),
    events,orders:Object.entries(orders).map(([id,name])=>({id,name})),
    ships:[...(await load('public/ships/index.json')).map(s=>{
      const {id,n,c,k,y,z,p,g,t,m,a}=s,d=ships[id],days=d.days&&hourly(parseInt(d.days[0].split('event=')[1]))
      if(d.days&&!days)throw Error('No event for '+d.days[0])
      return {id,name:n,country:c,kind:k,from:y,to:z,model:p,own:d.model.own?true:undefined,battery:standBattery(weapons[d.arms]?.w,g,y,d.model.kind,d.steel),drive:driveAt(s,d),guns:g,common:t?true:undefined,men:m,type:typed(d.type,s),story:d.story,about:d.kind,
        built:d.built&&both(de=>[/^\d+$/.test(d.built[0])?String(d.built[0]):'',d.built[1+de]].filter(Boolean).join(', ')),
        size:d.size&&both(de=>`${metres(d.size[0],de)} m ${de?'lang':'long'}, ${metres(d.size[1],de)} m ${de?'breit':'wide'}`+(d.rough?[' (estimated)',' (geschätzt)'][de]:d.between?[' (length between the perpendiculars)',' (Länge zwischen den Loten)'][de]:'')),
        rig:d.rig,armed:gunsOf(d),badge:m?undefined:badgeOf(g,weapons[d.arms]?.w),dated:d.as==null?undefined:true,crew:d.crew,fate:d.fate,doubts:doubts.map(f=>f(s,d)),themes:a,events:d.events,length:d.size?.[0],unsure:d.unsure&&(d.unsure==='all'?'all':'parts'),history:past.ships[id]?.map(([date,en,de])=>({date:both(de=>dated(date,de)),text:[en,de]})),voyager:d.model.model==='voyage'||undefined,liner:d.model.model==='liner'||undefined,steel:d.steel,link:d.link,
        days:days&&{event:days,name:d.days.slice(1)},
        voyages:d.voyages?.map(([route,,years,people,en,de])=>({id:route,years:[years,years.replace('BCE','v. Chr.').replace('c. ','ca. ')],people,text:[en,de]})),
        battles:d.battles?.map(([id,...rest])=>{
          if(t)return {id,count:rest[0]}
          const [leader,guns,losses,split,fate]=rest
          return {id,leader:pair(leader),guns:pair(guns),fate:pair(fate),losses:split?both(de=>[['killed','Tote'],['wounded','Verwundete']].map((w,i)=>split[i]==null?'':number(split[i],de)+' '+w[de]).filter(Boolean).join(', ')):
            Array.isArray(losses)?losses:losses?both(de=>number(losses,de)+[' casualties',' Verluste'][de]):undefined}
        }),
        sources:[...new Set([...d.measured?[d.measured[0]]:[],...(measured[d.model.kind]?.[2]||[]).map(s=>s[0]),...(past.ships[id]||[]).map(row=>past.sources[row[3]][0]),...(d.see||[]).map(s=>s[0]),...d.data?['Wikidata '+d.data+' (CC0)']:[],...weapons[d.arms]?.s?[weapons[d.arms].s[0]]:[],...(d.battles||[]).flatMap(([id])=>sources[id]).map(s=>s[0])])]}
    }),...soldiers],
    arms:lists,drives
  })
}
await packLineages({out,save,known})
await packRaids({out,save})
await packWars({out,save,known})
await packHistorians({out,save,known})
await packCivilisations({out,save,known})
await packScience({out,save,copy,known,run,sips})
await packZeppelins({out,save,copy})
await packAviation({save,copy,out,known})
await packEngines({out,save,copy:async file=>{await mkdir(out+'/models',{recursive:true});await copy(file)},known})
// The hills of the Danish islands, which the map draws as pictures.
await mkdir(out+'/danishcolonies',{recursive:true})
for(const name of ['stcroix','stthomas'])await copy(`danishcolonies/${name}.webp`)
// The Christian orders side by side. TV/OrdersTV.swift shows what src/ordersOverview.js shows on the website.
{
  const source=await readFile('src/ordersOverview.js','utf8'),words=source.match(/^const rules=\{[\s\S]*?(?=^let data$)/m)
  if(!words)throw Error('Texts of the orders not found as expected')
  const {rules,lives,members,known,main,treeRows}=Function(words[0].replace('export function','function').replace('const families=','const known=').replaceAll('Object.keys(families)','Object.keys(known)')+'return {rules,lives,members,known,main,treeRows}')()
  const {orders,best,total}=await load('public/orders/map.json'),ways=await load('public/orders/overview.json'),tones=orderColours(orders,families)
  const lands=['en','de'].map(l=>new Intl.DisplayNames([l],{type:'region'})),land=code=>lands.map(l=>{try{return l.of(code)}catch{return code}})
  const named=o=>Object.entries(o).map(([id,name])=>({id,name:name.slice(0,2),about:name.length>2?name.slice(2,4):undefined}))
  await mkdir(out+'/orders',{recursive:true})
  // The shadow has its opacity apart, because sips reads no colours with four digits.
  const figure=spec=>habit(spec).replace('fill="#0002"','fill="#000" fill-opacity=".13"'),paint=async(svg,name,wide,high,size)=>{
    const file=out+'/orders/'+name+'.svg'
    await writeFile(file,svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" `))
    await run(sips,['-s','format','png','-Z',String(size),file,'--out',out+'/orders/'+name+'.png'])
    await rm(file)
  }
  const work=ways.map((way,k)=>[way,k]).filter(([way])=>way[7])
  await Promise.all(Array.from({length:6},async()=>{for(let next;next=work.pop();)await paint(figure(next[0][7]),next[0][0],520,1110,900)}))
  const row=['benedictines','clares','knightstemplar','franciscans','teutonic','dominicans','jesuits'].map(id=>figure(ways.find(way=>way[0]===id)[7]))
  await paint(`<svg viewBox="0 0 800 450"><rect width="800" height="450" fill="#e4ddcd"/>${row.map((svg,i)=>`<g transform="translate(${12+i*109} 62) scale(1.4)"><g transform="translate(-8 4)">${svg.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></g>`).join('')}</svg>`,'cover',1600,900,1600)
  // The signs of the families are white. The app lays them on their colours.
  for(const [id,[,,,path]] of Object.entries(families))await paint(`<svg viewBox="-7.6 -7.6 15.2 15.2"><path fill="#fffaf0" fill-rule="evenodd" d="${path}"/></svg>`,'sign-'+id,160,160,160)
  await rename(out+'/orders/cover.png',out+'/start-orders.webp')
  await save('orders/overview',{total,rules:named(rules),lives:named(lives),members:named(members),main,
    families:Object.entries(known).map(([id,text])=>({id,tone:families[id][0],name:families[id].slice(1,3),text})),
    rows:treeRows(orders,ways).map(row=>typeof row==='string'?{family:row}:{order:row[0],depth:row[1]}),
    orders:ways.map(([id,older,founder,[end,sort],rule,ways,who,spec,look,source,size,centuries,places],k)=>{
      const [family,en,de,year,centre,lon,lat,houses,[text,german,url]]=orders[k]
      return {id,family,name:[en,de],year,centre:centre||undefined,houses,text:[text,german],tone:tones[k],older:older.map(([order,model])=>({order,model:model===1})),founder,end,sort,rule,ways:[...ways],who,figure:spec?true:undefined,
        look:look||undefined,sources:[...new Set([source&&source[0],new URL(url).hostname.replace('www.','')].filter(Boolean))],size:size||undefined,centuries,places:places.map(([code,n])=>({name:land(code),n})),
        best:best.filter(house=>house[0]===k).map(([,first,last,lon,lat,name,german])=>({first,last:last||undefined,at:[lon,lat],name:[name,german].map(n=>n.split(' · ').at(-1))}))}
    })})
}
const busts=await packMuseums({out,save,pair,families,run,sips,known})
await packLeaders({out,save,rows:index,pair,english,copy,mkdir})
await packCountries({out,save,known,busts,run,sips})
await packCultures({out,save,copy,known,run,sips})
await packSites({out,save,rows})
await packStories({out,save,copy,known})
await packSlaveTrade({out,save,known})
await packEveryday({out,save,known})
await packInstruments({out,save,known})
await packSpaceflight({out,save,known})
await packEnlightenment({out,save,known,paint:async(svg,name,wide,high,size)=>{
  await writeFile(out+'/'+name+'.svg',svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" `))
  await run(sips,['-s','format','png','-Z',String(size),out+'/'+name+'.svg','--out',out+'/'+name+'.png'])
  await rm(out+'/'+name+'.svg')
}})
await packBiology({out,save,copy,known,run,sips})
// Painters at work. TV/EaselPicture.swift and TV/AtelierTV.swift do for the app what src/painting.js, studio.js and atelier.js do.
{
  const stories=[],pair=v=>Array.isArray(v)?v:[v,v]
  for(const [id,read] of Object.entries(ateliers)){
    const {steps,layers,oval,...story}=await read()
    if(story.line&&!/^#\w{6}$/.test(story.line))throw Error('Unknown colour of the outline of '+id)
    stories.push({id,...story,grey:story.grey||30,
      oval:oval&&Object.fromEntries(Object.entries(oval).map(([name,o])=>[name,Array.isArray(o[0])?o:[o]])),
      steps:steps.map(({view,year,map,colours,spots,...step})=>({...step,year:pair(year),near:step.near??150,...typeof view==='string'?{place:view}:{cut:view},map:map==='fit'?undefined:map,
        spots:spots.map(({at,name})=>({at,name})),colours:colours.map(([tone,...name])=>({tone,name:[name[0],name[1]??name[0]]})),
        layers:layers[step.paint]?.map(([part,look,r,share])=>({part,look,r,share}))||[]})),
      towns:story.towns?.map(([lon,lat,en,de=en])=>({at:[lon,lat],name:[en,de]}))})
  }
  await save('art/ateliers',stories)
}
await packDepths({out,save,copy,mkdir})
await packHeritage({out,save,pair,mkdir})
// The family trees: the data, the layout of the website as a plain script and the colours of the houses.
const trees=await readFile('src/familyTree.js','utf8'),tones=(await readFile('src/genealogy.js','utf8')).match(/^const tones=(\[.*\])$/m)
if(!tones||/^import /m.test(trees))throw Error('Family trees not found as expected')
await writeFile(out+'/familyTree.js',trees.replace(/^export /gm,'')+`
var family={
  load(text){this.data=JSON.parse(text)},
  // The boxes of rulers in the tree of a throne are taller, those with a second line below the first even more.
  ofThrone(id){
    const throne=this.data.thrones.find(t=>t.id===id),rows=new Map([...new Set(throne.rulers.map(([own])=>own))].map(own=>[own,this.unions(own)])),high=own=>rows.get(own)?.length>1?94:76
    const tree=throneTree(throne,94,high)
    for(const b of tree.boxes){b.high=high(b.id);b.rows=rows.get(b.id)||[]}
    return JSON.stringify(tree)
  },
  // In a family each partner of a ruler shows the number of their children, and whoever stood outside a marriage stands back.
  ofPerson(id){
    const {people}=this.data,tree=familyOf(people,id),near=new Map(couples(people,id).filter(c=>c.partner).map(c=>[c.partner,c])),own=people[id].c||[]
    this.ruled??=new Set(this.data.thrones.flatMap(t=>t.rulers.map(([who])=>who)))
    for(const b of tree.boxes){
      const couple=near.get(b.id),child=own.includes(b.id)
      b.outside=!!(couple?.lover||child&&people[b.id].w)||undefined
      b.counts=couple&&(this.ruled.has(id)||this.ruled.has(b.id))?this.counts(id,couple):child&&people[b.id].z?[{kind:'outside',n:0,doubt:1}]:undefined
    }
    return JSON.stringify(tree)
  },
  couples(id){return JSON.stringify(couples(this.data.people,id).map(c=>({...c,counts:this.counts(id,c)})))},
  sum(id){return JSON.stringify({...tally(this.data.people,id),apart:Object.values(this.data.people[id].y||{}).reduce((a,b)=>a+b,0)})},
  // The number of one couple, as counts() and unions() in src/genealogy.js.
  counts(id,group){
    const sum=tally(this.data.people,id,[group]),kind=group.married?'married':group.lover?'outside':'open'
    return [kind,...['married','outside','open'].filter(k=>k!==kind&&sum[k])].flatMap((k,i)=>(sum[k]||!i)&&(sum[k]||i||sum.doubt||group.partner)?[{kind:k,n:sum[k],doubt:i?0:sum.doubt}]:[])
  },
  unions(id){
    const {people}=this.data,all=couples(people,id),sum=tally(people,id),wives=all.filter(c=>c.partner&&c.married),lovers=all.filter(c=>c.partner&&c.lover&&c.children.length),rows=[]
    const alone=test=>all.some(c=>!c.partner&&c.children.some(k=>test(people[k]))),loose=sum.outside+sum.doubt>0&&(sum.outside>0||lovers.length>0||alone(p=>p.z))
    if(wives.length)rows.push({kind:'wed',who:wives[0].partner,others:wives.length-1,count:{kind:'married',n:sum.married,doubt:loose?0:sum.doubt}})
    if(loose)rows.push({kind:'love',who:lovers[0]?.partner,before:!lovers.length&&wives.length>0&&!alone(p=>p.w||p.z)||undefined,others:Math.max(0,lovers.length-1),count:{kind:'outside',n:sum.outside,doubt:sum.doubt}})
    else if(sum.open)rows.push({kind:'open',who:all.find(c=>c.partner&&!c.married&&!c.lover)?.partner,others:0,count:{kind:'open',n:sum.open,doubt:0}})
    return rows
  },
  // No two houses of one throne share a colour before all are used, as in src/genealogy.js.
  tones(){
    const tones=${tones[1]},tone=this.data.houses.map(()=>null),count=(houses,c)=>houses.filter(h=>tone[h]===c).length
    for(const throne of this.data.thrones){
      const used=[]
      for(const [,,,,house] of throne.rulers){
        if(house===null)continue
        tone[house]??=tones.reduce((best,c)=>count(used,c)<count(used,best)?c:best,tones[house%tones.length])
        if(!used.includes(house))used.push(house)
      }
    }
    return JSON.stringify(tone)
  }
}
`)
await save('rulers',Object.fromEntries(Object.entries(await load('public/genealogy/links.json')).flatMap(([event,people])=>{
  const id=known.get(event.replace(' ',''))
  return id?[[id,people.map(([person,...name])=>({id:person,name}))]]:[]
})))
// Keep a title and return path for every event. The same geometry and cover can illustrate several drawings.
{
  await mkdir(out+'/inventions/models',{recursive:true})
  const covers=new Set(),made=new Map()
  function table(event,model,origin={}){
    const row=rows[event-1]
    if(!row||!model)throw Error('Missing invention or model: '+event+' '+model)
    const key=event+' '+model
    if(made.has(key))return made.get(key).id
    const repeated=covers.has(model),id=repeated?model+'@'+event:model,year=row[0]
    const when=year<0?[-year+' BCE',-year+' v. Chr.']:year<1000?[year+' CE',year+' n. Chr.']:[String(year),String(year)]
    covers.add(model)
    made.set(key,{kind:'invention',id,study:repeated?model:undefined,halls:['inventions'],event,year,name:[row[9],row[10]],note:looks[model],
      ask:[row[7],row[8]].map((p,i)=>when[i]+', '+p),entries:[],when,picture:'inventions/models/'+model+'.webp',sound:!!models[year+' '+row[9]]?.own&&!!looks[model],...origin})
    return id
  }
  const items=browse.inventions.map(([year,name,file,subject,words])=>{
    const id=known.get(year+name),model=drawingId(year,name,file)
    const destination=model?table(id,model):models[year+' '+name]?.link
    if(!id||!destination)throw Error('Missing model of '+year+' '+name)
    return {id,subject,words,destination}
  })
  for(const [,,,,,,machines] of await load('public/specials/specials.json'))for(const [year,name,file] of machines){
    if(table(known.get(year+name),technicalId(file),{special:true})!==technicalId(file))throw Error('Ambiguous machine '+file)
  }
  for(const {event,id} of runningEngines){
    if(table(known.get(event),engineId(id),{engine:id})!==engineId(id))throw Error('Ambiguous engine '+id)
  }
  await save('inventions',{subjects:browse.subjects.map(([id,...name])=>({id,name})),periods:browse.periods.map(([from,to,...name])=>({from,to,name})),items})
  for(const model of covers)await copy('inventions/models/'+model+'.webp')
  await save('inventions/models',[...made.values()].sort((a,b)=>a.year-b.year).map(({year,...rest})=>rest))
}
// How each invention works and, for major ones, what followed, by the number of the event.
{
  const {texts,inventions}=await load('public/inventions/details.json')
  await save('inventions/details',Object.fromEntries(Object.entries(inventions).map(([title,at])=>{
    const cut=title.indexOf(' '),event=known.get(title.slice(0,cut)+title.slice(cut+1))
    if(!event)throw Error('No event for '+title)
    return [event,at.map(i=>texts[i])]
  })))
}
// Inventors with their life and works, and the world's fairs, as src/inventionGallery.js joins them with the events.
{
  const {groups,people,places,meetings,pictures,works,sources}=await load('public/inventors/map.json'),lives=await load('public/inventors/lives.json')
  const picture=p=>p&&{author:p[1],licence:p[2]},years=(a,b)=>a===b?String(a):a+'–'+b
  await save('inventors',{
    groups:groups.map(([tone,...name],i)=>({id:String(i),tone,name})),
    people:people.map(([id,group,,,en,de,born,died,english,german,homes],i)=>{
      const mine=meetings.filter(m=>m[1].includes(i)),event=m=>known.get(m[0]+m[4])
      return {id,group:String(group),name:[en,de],dates:born+'–'+died,text:[english,german],more:lives[id],picture:picture(pictures[id]),
        homes:homes.map(([at,a,b])=>({years:years(a,b),name:places[at].slice(2)})),
        events:mine.filter(event).map(m=>({event:event(m),years:String(m[0]),name:m.slice(4,6),text:m.slice(6,8)})),
        works:works.filter(w=>w[9].includes(i)).map(w=>({years:w[2]+(w[3]?'–'+w[3]:' –'),name:w.slice(7,9),text:w.slice(10,12),key:JSON.stringify(w)})),
        links:mine.filter(m=>!event(m)).map(m=>({person:people[m[1].find(n=>n!==i)][0],years:String(m[0]),name:m.slice(4,6).map(x=>x.split(' · ').at(-1)),text:m.slice(6,8)})),
        sources:sources[id].map(([words])=>words)}
    }),
    fairs:(await load('public/inventors/fairs.json')).flatMap(([year,name,en,de,first,last,millions,shown])=>{
      const event=known.get(year+name)
      return event?[{event,name:[en,de],first,last,millions,file:shown?'inventors/'+shown[0]+'.webp':undefined,picture:shown?{author:shown[2],licence:shown[3]}:undefined}]:[]
    })
  })
  for(const file of (await readdir('public/inventors')).filter(f=>f.endsWith('.webp')))await copy('inventors/'+file)
}
// Technical drawings: the machines of the specials, and the original drawings that belong to other events. As src/specials.js and src/plates.js join them.
{
  const parts=list=>(list||[]).map(([mark,...text])=>({mark,text})),both=credit=>[credit].flat().length>1?credit:[credit,credit].flat()
  // Apple TV reads no SVG.
  const drawn=async(folder,file)=>{
    const to=folder+'/'+file.replace(/\.svg$/,'.png')
    if(file.endsWith('.svg'))await run(sips,['-s','format','png','-Z','1600','public/'+(folder==='plates'?'inventions/plates':folder)+'/'+file,'--out',out+'/'+to])
    else await copy((folder==='plates'?'inventions/plates':folder)+'/'+file,to)
    return to
  }
  await mkdir(out+'/specials',{recursive:true});await mkdir(out+'/plates',{recursive:true})
  const specials=[],plates={}
  for(const [id,area,en,de,english,german,machines] of await load('public/specials/specials.json')){
    const list=[]
    for(const [year,name,file,kind,title,titel,text,words,credit,herkunft,licence,,person,marks] of machines){
      const event=known.get(year+name)
      if(event)list.push({event,model:technicalId(file),name:[title,titel],text:[text,words],person:person||undefined,drawing:{file:await drawn('specials',file),title:[title,titel],kind,credit:[credit,herkunft],licence,parts:parts(marks)}})
    }
    specials.push({id,area,name:[en,de],text:[english,german],machines:list})
  }
  for(const [key,list] of Object.entries(await load('public/inventions/plates/plates.json'))){
    const event=known.get(key.replace(' ',''))
    if(event)plates[event]=await Promise.all(list.map(async p=>({file:await drawn('plates',p.picture),title:p.title,kind:p.kind,credit:both(p.credit||''),licence:p.licence||'',parts:parts(p.parts)})))
  }
  await save('drawings',{specials,plates})
}
// The start page with the coloured groups of the website. Wars with few battles share a group there.
{
  const all=wars.map(({name,short,tone,fits})=>({name:pair(name),short:short||pair(name),tone,ids:battles.filter(fits).map(b=>b.id)})).filter(w=>w.ids.length)
  const counted=counts()
  await save('start',{entries:(await load('public/history/manifest.json')).count,models:counted.registered,museums:museumList.length,castles:castles3d.length,plans:counted.plans,relatives:counted.relatives,wars:all,
    journeys:journeyGroups.map(({name,tone,rows})=>({name,tone,rows:rows.map(([id,years,en,de=en])=>({id,years,name:[en,de]}))})),
    register:startRegister.map(([id,,name,[from,to]])=>({id,years:['BCE','v. Chr.'].map(bc=>from<0?`${-from}${to?'–'+-to:''} ${bc}`:to?`${from}–${to}`:String(from)),name:[name[0],name[1]||name[0]]})),
    details:startShipDetails.map(([id,name,year])=>({id,years:String(year),name:[name,name]})),
    seaBattles:startSeaBattles,firing:startFiring.map(([id,name,year])=>({id,years:String(year),name:[name[0],name[1]||name[0]]})),
    liners:startLiners.map(([id,name,year])=>({id,years:String(year),name:[name,name]})),
    linerEvents:[['1912Sinking of the Titanic','Titanic'],['1915Sinking of the Lusitania','Lusitania'],['1956The Andrea Doria and the Stockholm collide','Andrea Doria']].map(([key,name])=>{if(!known.has(key))throw Error('Unknown event of a liner: '+key);return {event:known.get(key),name:[name,name]}})})
}
await packSearch(save)
await packLooks(save)
await save('studies',[...studies,...registers].map(([r,m])=>({id:r.id,title:r.title,register:m.kind==='register'})))
for(const id of ['header','history','expeditions','battles','maps','research','genealogy','art','music','weimar','inventions','register','moon','raids','worldwars','seabattles','navies','armies','liners','historians','civilisations','science','zeppelins','aviation','enlightenment'])await copy('start/'+id+'.webp','start-'+id+'.webp')
await copy('start/firing/cover.webp','start-firing.webp')
await copy('start/city-paris.webp','start-cities.webp')
// The map of the website has its ships drawn over it as they sail. This picture of the app shows some.
await copy('start/fleets-ships.webp','start-fleets.webp')
await copy('longitude.webp','start-stories.webp')
await copy('start/rulers.webp','start-museums.webp')
await copy('start/castle-krak.webp','start-castles.webp')
await copy('ships/resolution/feature.webp','start-details.webp')
await copy('start/atelier-friedrich-wanderer-above-the-sea-of-fog-2.webp','start-atelier.webp')
await save('symbols',{
  categories:Object.entries(colors).map(([id,color])=>({id,title:pair(id),color,shape:pictograms[id]})),
  periods:Object.entries(periods).map(([id,[,,color]])=>({id,title:pair(id),color}))
})

// Battles
// Waterloo samples the same five-landmark registration as the web battle. The
// printed margins outside the survey fade to the reference plane.
async function waterlooGrid(){
  const field=await dem('public/waterloo.tif')
  const {nx,ny,min,max,bounds:[w,s,e,n]}=field,values=smooth(field)
  const cols=320,rows=188
  const heights=new Uint16Array(cols*rows)
  for(let i=0;i<heights.length;i++){
    const x=i%cols/(cols-1)*1200,y=Math.floor(i/cols)/(rows-1)*702
    const lon=.000103592739*x+.000000601309162*y+4.35482766
    const lat=-.000000912686819*x-.0000642089824*y+50.6941549
    const u=(lon-w)/(e-w)*(nx-1),v=(n-lat)/(n-s)*(ny-1)
    const weight=Math.max(0,Math.min(1,u/6,v/6,(nx-1-u)/6,(ny-1-v)/6))
    const z=values[Math.round(v)*nx+Math.round(u)]
    heights[i]=weight&&Number.isFinite(z)?Math.round(32768+weight*(65535*(z-min)/(max-min)-32768)):32768
  }
  return [{nx:cols,ny:rows,min,max,depth:.0000642089824*702*111132},heights]
}
// The other plans carry their heights as little-endian decimetres on their own grid.
async function planGrid({file,nx,ny,width,depth}){
  const data=await readFile(file.replace('./','public/')),values=new Float32Array(nx*ny)
  let min=Infinity,max=-Infinity
  for(let i=0;i<values.length;i++){
    const z=values[i]=data.readInt16LE(2*i)/10
    min=Math.min(min,z);max=Math.max(max,z)
  }
  return [{nx,ny,min,max,depth},levels(smooth({values,nx,ny}),min,max)]
}
await copy('waterloo.jpg','battle-waterloo.jpg')
// The privacy policy of the website, in both languages.
const policy=(await readFile('public/privacy.html','utf8')).replace(/^[\s\S]*<main>/,'').split('<article')
if(policy.length!==2)throw Error('Unknown form of privacy.html')
await save('privacy',policy.map(html=>{
  const parts=[{title:'',text:[]}],out={parts}
  for(const [,tag,inside] of html.matchAll(/<(h1|h2|h3|p)>(.*?)<\/\1>/gs)){
    const text=inside.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').trim()
    if(tag==='h3')parts.push({title:text,text:[]})
    else if(tag!=='p')out.title=text
    else if(!out.date)out.date=text
    else parts.at(-1).text.push(text)
  }
  return out
}))
await save('battles',battles)
// Where a ship is at every twentieth of a phase: x, y and heading. Ships alongside each other stand a little apart, as on the web map.
const STEPS=20,APART=2
// A name is translated only where the battle says so: HMS Defence is not Verteidigung.
function course({units,sea,phases,de={}},fleet){
  const tracks=units.map(()=>[])
  for(let i=0;i<=(phases.length-1)*STEPS;i++)fleet.at(i/STEPS,APART).forEach((at,k)=>{
    // A ship that arrives later waits where she will appear.
    if(at||sea.ships[k].since>i/STEPS){const p=at||fleet.at(sea.ships[k].since,APART)[k];tracks[k].push(...[p.x,p.y,p.h].map(v=>Math.round(v*10)/10))}
  })
  const known=new Set(sea.views.map(v=>v[0]))
  return i=>{
    const {label,struck,flag,code,since}=sea.ships[i]
    return {track:tracks[i],struck,since,label:[label,de[label]||label],weight:(flag?3:0)+({'Three-decker':2,'Two-decker':1,Battleship:1.5,Battlecruiser:2,Cruiser:.5}[units[i][1]]||0)+(known.has(code)?4:0)}
  }
}
const registerGuns=navalRegister(await load('public/ships/index.json'),await load('public/ships/details.json'))
// Sample a broadside from lower deck to upper deck, keeping lock type and shot weight.
function tvBattery({gun,cal,sizes,at}){
  // at is a pack-time lookup for tv-sea. JSON contains only the deck data.
  const guns=gun&&Array.from({length:16},(_,i)=>gun((i+.5)/16))
  if(guns&&guns.every(g=>g.pounds===guns[0].pounds&&g.make===guns[0].make&&g.lock===guns[0].lock))guns.length=1
  return {at,cal:cal||undefined,sizes,guns}
}
function standBattery(weapons=[],count,year,model,steel){
  const sizes=weapons.map(gunBand).filter(g=>g?.scale==='steel').map(g=>g.value/100)
  if(sizes.length)return tvBattery({sizes})
  if(byWeight(weapons)||!steel&&year>=1300&&year<1862&&count)return tvBattery({gun:deckGuns({weapons,count,year,oared:isOared(model)})})
}
const atSea=[],onLand=new Set(),fields=[]
for(const {id} of battles){
  const data=await loadBattle(id),{phases,units,records,clashes,sectors,joins,barrages,plan,sea}=data
  const fleet=sea&&fleetOf(data),ship=sea&&course(data,fleet)
  const say=text=>{
    if(typeof text!=='string')throw Error(`Battle ${id}: a text is missing`)
    return [text,data.de?.[text]||de[text]||text]
  }
  const year=battles.find(b=>b.id===id).year
  const batteries=sea?fleetBatteries({...data,id},year,registerGuns).map(tvBattery):[]
  if(sea)atSea.push({...data,id,fleet,say,year,batteries})
  else fields.push({data:{...data,id},entry:battles.find(b=>b.id===id)})
  // The gun that stands for a battery in 3D.
  const guns=new Map(sea?[]:gunsOf(data))
  guns.forEach(gun=>onLand.add(gun))
  const image=id==='waterloo'?'battle-waterloo.jpg':id+'.webp'
  if(id!=='waterloo')await copy('battles/'+image,image)
  await copy('battles/'+id+'-thumb.webp',id+'-thumb.webp')
  const [grid,heights]=sea?[{nx:2,ny:2,min:0,max:1,depth:plan.height*sea.metres},new Uint16Array(4)]:await(data.grid?planGrid(data.grid):waterlooGrid())
  await writeFile(out+'/battle-'+id+'.levels',heights)
  // Sources arrive as short HTML. Translate each run of text, as the web app does, and drop the links.
  const plain=html=>[...html.matchAll(/<p>(.*?)<\/p>/gs)].map(([,p])=>[0,1].map(i=>p.split(/<[^>]*>/).map(part=>{
    const key=part.trim().replaceAll('&amp;','&')
    return key?part.replace(part.trim(),()=>say(key)[i]):part
  }).join('').replace(/ (Drag to orbit|Zum Drehen ziehen|Ziehen).*$/,'').trim()))
  const sources=data.sources?plain(data.sources):[
    say('Selected formations, schematic movements and compressed time. Positions are interpreted from the accounts below'+(plan.chart||plan.survey||plan.source&&!plan.troops?'':' and the printed plan')+'. They are not measured. Symbols do not show troop strength.'),
    ...data.notes.map(say),
    say('Accounts ·').map(s=>s+' '+data.links.map(l=>l[0]).join(' · ')),
    ...plan.chart?[say('Chart · Drawn for this map. The coast is that of today, from').map((s,i)=>s+' Natural Earth'+say(', public domain.')[i])]:plan.later?[say('Chart · Drawn for this map.'),say('Coast and hills are those of today, from').map(s=>s+' Copernicus GLO-30.'),say('DEM '+demCredit)]:plan.source?[say('Map ·').map((s,i)=>s+' '+say(plan.source[0])[i]),
      say('3D uses modern').map((s,i)=>s+' Copernicus GLO-30 '+say('elevations. Modern buildings, quarries and embankments are included.')[i]),
      say('DEM '+demCredit)]:plan.survey?[say('Map ·').map((s,i)=>s+' '+say('Carte de l’état-major 1:40,000')[i]+say(', surveyed between 1820 and 1866. IGN, Licence Ouverte. It shows the ground, not the troops.')[i]),
      say('3D uses modern').map((s,i)=>s+' Copernicus GLO-30 '+say('elevations. Modern buildings, quarries and embankments are included.')[i]),
      say('DEM '+demCredit)]:[
    say('Plan · A. K. Johnston,').map((s,i)=>s+' Atlas to Alison’s History of Europe'+say(', Edinburgh 1852. Scan © Cartography Associates, David Rumsey Map Collection.')[i]),
    ...sea?[]:[say('3D uses modern').map((s,i)=>s+' Copernicus GLO-30 '+say('elevations. Modern lakes, quarries and embankments are included. Landmarks used for the fit:')[i]+' '+plan.landmarks+say('. Average error:')[i]+' '+plan.rms+' m.'),
    say('DEM '+demCredit)]]
  ]
  const names=units.map(u=>u[2])
  await save('battle-'+id,{
    start:data.start,campaign:!!data.campaign,music:!!data.music,old:battles.find(b=>b.id===id).year<1450,gain:data.gain??1,sea:sea&&{printed:sea.printed,keep:sea.keep,steps:STEPS,frames:sea.frames,ink:sea.ink,men:sea.men},height:plan.height,image,grid,sources,
    armies:data.armies.map((name,i)=>({name:say(name),color:data.colours[i],command:data.commands[i]?say(data.commands[i]):null})),
    phases:phases.map(([time,name,note])=>({time:say(time),name:say(name),note:say(note)})),
    troops:units.map(([army,type,name,path,square,until],i)=>{
      // The record of a ship ends with its fate.
      const [code,leader,strength,losses,scope,fate]=records[name],loss=sea&&scope?scope:losses
      return {...ship?.(i),gun:guns.get(i),battery:batteries[i],fate:fate?say(fate):undefined,army,type,kind:say(type),name:say(name),path:sea?.ways?[]:path,until:until??13,code,leader:say(leader||'—'),strength,
        square:square?[square[0]??7,square[1]??11]:null,scope:!sea&&scope?say(scope):null,
        loss:sea?(typeof losses==="number"?losses:null):Array.isArray(loss)?loss.reduce((a,b)=>a+b):typeof loss==='number'?loss:null,
        lossText:typeof (sea?losses:loss)==="string"?say(sea?losses:loss):null,losses:Array.isArray(loss)?loss:null,
        areas:Object.keys(sectors).filter(area=>sectors[area].includes(name)).map(say)}
    }),
    places:data.places.map(([x,y,name],i)=>({x,y,name:say(name),drop:data.labelOffsets?.[i]??0})),
    // The units of a land battle that are heard: tanks, aircraft until their troops have landed, and ships.
    engines:Object.entries(sea?{}:fielded[id]||{}).filter(([,found])=>found).map(([name,[key,drive]])=>{
      const unit=names.indexOf(name),slot=drive.tracks?'land':key.startsWith('air-')?'air':'sea'
      return {unit,slot,id:key,drive:JSON.stringify(drive),until:slot==='air'?units[unit][3][1][0]:undefined}
    }),
    clashes:clashes.map(([from,to,x,y,name])=>({from,to,x,y,name:say(name),
      units:sectors[name].map(unit=>({unit:names.indexOf(unit),from:joins[unit]??0}))})),
    held:(data.held||[]).map(([army,stages])=>({army,stages:stages.map(([at,points])=>({at,points}))})),
    fire:barrages.map(([from,to,unit,at])=>({from,to,unit:units.indexOf(unit),cal:batteries[units.indexOf(unit)]?.cal??calibreOf(unit[1],guns.get(units.indexOf(unit)),year),...sea?{x:0,y:0,target:units.indexOf(at)}:{x:at[0],y:at[1]}})),
    totals:(data.totals||[]).map(row=>row.map(say)),
    notes:{strength:say(data.strengthNote||'Campaign strength · parent units overlap · — unavailable'),
      loss:say(data.campaign?'Final losses · campaign totals except Prussia (18 June) · — unavailable':'Losses where a source gives them · — unavailable')}
  })
}

const afloat=(await load('public/ships/details.json')).ships
await packSea(out,atSea,null,await load('public/ships/models.json'),Object.fromEntries(Object.entries(afloat).filter(([,d])=>d.model?.own).map(([id,d])=>[id,d.model])))
await packGuns(out,[...onLand])
await packLandscapes(out,fields)
await packCityTables({out,save,told:await packCities(out)})
await packCastles(out)

// Research questions. The web figures are plain SVG, reduced here to shapes the TV can draw.
function shapes(svg){
  const list=[]
  const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')
  const [,,,height]=svg.match(/viewBox="([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)"/).slice(1).map(Number)
  const body=svg.slice(svg.indexOf('>')+1).replace(/<title>.*?<\/title>/g,'')
  for(const [,tag,source,content] of body.matchAll(/<(rect|line|circle|path|text)\b([^>]*?)\/?>([^<]*)/g)){
    const a=Object.fromEntries([...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]))
    const v=k=>+(a[k]??0)
    const style={fill:a.fill,stroke:a.stroke,width:a['stroke-width']&&+a['stroke-width'],opacity:a['fill-opacity']&&+a['fill-opacity'],
      dash:a['stroke-dasharray']&&a['stroke-dasharray'].split(/[ ,]+/).map(Number)}
    if(tag==='rect')list.push({kind:'rect',box:[v('x'),v('y'),v('width'),v('height'),v('rx')],...style})
    if(tag==='circle')list.push({kind:'circle',box:[v('cx'),v('cy'),v('r')],...style})
    if(tag==='line')list.push({kind:'path',points:[[v('x1'),v('y1')],[v('x2'),v('y2')]],...style,fill:'none'})
    if(tag==='text')list.push({kind:'text',box:[v('x'),v('y')],text:decode(content),anchor:a['text-anchor'],bold:!!a['font-weight'],halo:a.stroke==='#fff',fill:a.fill})
    if(tag==='path'){
      const points=[]
      for(const [,command,data] of a.d.matchAll(/([MLlZ])([^MLlZ]*)/g)){
        if(command==='Z')continue
        const [x,y]=data.trim().split(/[ ,]+/).map(Number),last=points.at(-1)
        points.push(command==='l'?[last[0]+x,last[1]+y]:[x,y])
      }
      if(points.flat().some(p=>!Number.isFinite(p)))throw Error('Unsupported path in a research figure')
      list.push({kind:'path',points,closed:/Z\s*$/.test(a.d),...style})
    }
  }
  return {height,shapes:list}
}
const content=await load('forschungsfragen/fragen.json')
const results=await load('forschungsfragen/ergebnisse/ergebnisse.json')
const checks=Function('return '+(await readFile('src/questions.js','utf8')).match(/const checks=(\{.*?\})\s*\n/s)[1])()
const method=[...(await readFile('src/questions.js','utf8')).matchAll(/methodText:'([^']*)'/g)].map(m=>m[1]).reverse()
if(method.length!==2)throw Error('Method text of the research questions not found')
const both=o=>['en','de'].map(lang=>fill(o[lang],results,lang))
await save('questions',{
  lead:both(content.leitfrage),intro:both(content.einleitung),method,summary:[content.fazit.en,content.fazit.de],
  questions:content.fragen.map(q=>({id:q.id,result:q.id==='F6'?'paths':{gestuetzt:'supported',gegen:'against',offen:'open'}[q.ergebnis],
    region:[...studies,...registers].some(([r])=>r.id===q.region)?q.region:null,reference:q.bezug,
    title:both(q.titel),expected:both(q.erwartung),alternative:both(q.gegen),finding:both(q.befund),caption:both(q.abbildung),
    meaning:both(q.bedeutung),limits:both(q.grenzen),
    checks:Object.entries(results[q.id].varianten).map(([k,v])=>({name:[checks[k]||k,k],p:['en','de'].map(lang=>pValue(v.p,lang))})),p:['en','de'].map(lang=>pValue(results[q.id].p_gemeinsam,lang)),
    charts:['en','de'].map(lang=>shapes(chart(q.id,results,lang)))})),
  gaps:content.luecken.map(l=>[l.en,l.de]),sources:content.quellen.map(q=>q[0])
})

await packModels({out,save,copy,known,names:shipNames})
await packHalls({out,save,copy,known,rows,run,sips})

// Pack what is not compressed yet. CollectionFiles in TV/Collections.swift unpacks it and lists the same kinds of files.
const packed=/\.(json|levels|course|coast|coastindex|shoal|hull|rope|mesh|index|rgba)$/
const files=(await readdir(out,{recursive:true})).filter(file=>packed.test(file)),pack=promisify(deflateRaw)
await Promise.all(Array.from({length:8},async()=>{
  for(let file;file=files.pop();)await writeFile(out+'/'+file,await pack(await readFile(out+'/'+file)))
}))
