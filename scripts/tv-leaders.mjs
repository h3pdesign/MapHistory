// The overview of the expeditions and their leaders for the Apple TV app, from the website's src/expeditionLeaders: portraits, statistics with their charts already laid out, and a map for each journey. scripts/tv-collections.mjs runs it.
import {readFile} from 'node:fs/promises'
import {geoGraticule10,geoNaturalEarth1,geoPath} from 'd3-geo'
import {language,setLanguage} from '../src/i18n.js'
import {byPeriod,dates} from '../src/catalogue.js'
import {travellers} from '../src/travellers.js'
import {plain} from '../src/biology/parts.js'
import {amount,kinds,squares} from '../src/expeditionLeaders/charts.js'
import {around} from '../src/expeditionLeaders/map.js'
import {cut,drawn} from '../src/expeditionLeaders/pictures.js'
import {records} from '../src/expeditionLeaders/records.js'
import {best,finds,short,stores} from '../src/expeditionLeaders/statistics.js'
import {scale,swarm} from '../src/expeditionLeaders/timeline.js'

const json=async file=>JSON.parse(await readFile(file,'utf8'))
/** What a function of the website gives in English and in German. */
export function told(say){
  const given=globalThis.document,was=language
  globalThis.document??={documentElement:{}}
  try{return ['en','de'].map(next=>{setLanguage(next);return say()})}finally{setLanguage(was);globalThis.document=given}
}
const lines=list=>({type:'MultiLineString',coordinates:list.map(flat=>Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]]))})
/** Path of a shape without the points that nobody could tell apart, and without the specks. */
const drawing=(projection,shape,least=2,digits=0)=>(geoPath(projection).digits(digits)(shape)||'').split('M').slice(1).map(own=>{
  const closed=own.endsWith('Z'),points=own.replace('Z','').split('L').map(p=>p.split(',').map(Number)),kept=[points[0]]
  for(const p of points.slice(1,-1))if(Math.hypot(p[0]-kept.at(-1)[0],p[1]-kept.at(-1)[1])>=least)kept.push(p)
  if(points.length>1)kept.push(points.at(-1))
  return closed&&kept.length<4?'':'M'+kept.map(p=>p.map(n=>round(n)).join(' ')).join('L')+(closed?'Z':'')
}).join('')
const round=n=>Math.round(n*10)/10
const source=async name=>{const text=await readFile('src/expeditionLeaders.js','utf8'),found=text.match(new RegExp('^const '+name+'=(\\[.*\\])$','m'));if(!found)throw Error('No '+name+' in src/expeditionLeaders.js');return Function('return '+found[1])()}
/** The sizes of the pictures that the app draws into. */
const WORLD=[1920,560],WAY=[1160,640],TIME=1716,SKETCH=150

export async function packLeaders({out,save,rows,pair,english,copy,mkdir}){
  const texts=await json('public/expeditions/explorers.json'),coarse=await json('public/expeditions/overview.json'),land=await json('public/land.json'),walls=await source('walls'),greeters=await source('greeters')
  const journeys=Object.fromEntries(Object.entries(coarse.journeys).map(([id,[km,path]])=>[id,{km,line:lines(path)}]))
  const km=row=>{const own=journeys[row.id]?.km||0;return own<1000?Math.round(own/10)*10:Math.round(own/100)*100}
  const number=n=>told(()=>String(amount(n))),when=row=>told(()=>dates(row.years))
  const periods=byPeriod(rows),at=new Map(rows.map((r,i)=>[r.id,i])),place=id=>{if(!at.has(id))throw Error('No journey '+id);return at.get(id)}
  const names=row=>['en','de'].map(l=>travellers(row,l).split(' · '))
  const leaders=new Map()
  for(const row of rows){const name=row.people.split(' · ')[0];(leaders.get(name)||leaders.set(name,[]).get(name)).push(row)}
  const all=[...leaders.values()].map(own=>({own,row:own.find(r=>records[r.id])||own[0]})),leaderOf=new Map(all.flatMap(({own},i)=>own.map(r=>[r.id,i])))
  const picture=row=>{
    const id=texts.journeys[row.id]?.[0]
    if(!texts.pictures[id]||drawn.has(id))return {}
    return cut.has(id)?{picture:`leaders/cut/${id}.webp`,cut:true}:{picture:`portraits/${id}.webp`}
  }
  const sketch=row=>{
    const own=journeys[row.id]?.line
    if(!own)return
    const path=geoPath(around(own,SKETCH,SKETCH,16)).digits(1),ends=[own.coordinates[0][0],own.coordinates.at(-1).at(-1)]
    return {line:path(own)||'',ends:ends.map(p=>path.projection()(p).map(round))}
  }
  await mkdir(out+'/leaders/cut',{recursive:true})
  const used=new Set()
  const packed=rows.map(row=>{
    const [en,de]=names(row),face=picture(row)
    if(face.cut)used.add(face.picture)
    return {id:row.id,kind:row.kind,year:row.year,when:when(row),title:[row.en,row.de],name:[en[0],de[0]],with:en.length>1?[en,de].map(own=>own.slice(1).join(', ')):undefined,
      km:km(row),era:periods.findIndex(p=>p.rows.includes(row)),leader:leaderOf.get(row.id),...face,sketch:face.picture?undefined:sketch(row)}
  })
  for(const file of used)await copy('expeditions/cut/'+file.split('/').at(-1),file)

  // The charts.
  const spots=rows.filter(km).map(row=>({row,most:km(row)})),far=Math.max(...spots.map(s=>s.most)),{starts,at:along}=scale(periods,20,TIME-26)
  for(const s of spots){s.x=along(s.row.year);s.r=Math.max(4,Math.sqrt(s.most/far)*21)}
  let y=62
  const lanes=Object.entries(kinds).map(([id,name])=>{
    const own=spots.filter(s=>s.row.kind===id),{up,down}=swarm(own),lane={kind:id,name,y:Math.round(y),count:own.length}
    for(const s of own)s.y+=y+30+up
    y+=30+up+down+18
    return lane
  })
  const counted=Object.entries(records).filter(([id])=>at.has(id)),home=counted.filter(([,r])=>typeof r.out==='number'&&r.out>1&&(r.back!==undefined||r.lost!==undefined)).map(([id,r])=>({row:place(id),out:r.out,back:r.back??r.out-r.lost}))
  // Nansen and Johansen are among the 13 of the Fram already.
  const once=home.filter(r=>rows[r.row].id!=='nansen'),sum=key=>once.reduce((s,r)=>s+r[key],0)
  const [big,bigDe]=told(()=>best(id=>amount(km(rows[place(id)]))).filter(([id])=>at.has(id)))
  const world=geoNaturalEarth1().fitWidth(WORLD[0],{type:'Sphere'}),[,middle]=world([0,16]),[,top]=world.translate()
  world.translate([WORLD[0]*.48,top-middle+WORLD[1]*.47]).clipExtent([[-10,-10],[WORLD[0]+10,WORLD[1]+10]])
  const path=geoPath(world).digits(0),total=rows.reduce((s,r)=>s+(journeys[r.id]?.km||0),0),years=rows.map(r=>r.year),first=Math.min(...years),last=Math.max(...years)
  await save('museums/leaders',{
    rows:packed,
    leaders:all.map(({own,row})=>{
      const record=own.map(r=>records[r.id]).find(r=>r?.out),long=own.reduce((s,r)=>s+(journeys[r.id]?.km||0),0)
      return {row:place(row.id),rows:own.map(r=>place(r.id)),km:long<1000?Math.round(long/10)*10:Math.round(long/100)*100,out:record&&number(record.out),known:own.some(r=>records[r.id])||undefined,
        years:own.length>1?told(()=>dates(own[0].years.split('–')[0])+'–'+own.at(-1).years.split('–').at(-1)):undefined,terms:own.map(r=>r.terms+' '+plain(travellers(r,'de'))).join(' ')}
    }),
    eras:periods.map((p,i)=>({name:p.names,wall:walls[i]})),
    kinds:Object.entries(kinds).map(([id,name])=>({id,name})),
    figures:[[number(rows.length),['expeditions','Expeditionen']],[number(all.length),['leaders and groups','Leiter und Gruppen']],[[`${(total/1e6).toFixed(1)} million km`,`${(total/1e6).toFixed(1).replace('.',',')} Mio. km`],['of drawn routes','gezeichnete Wege']],[[`${-first} BCE to ${last}`,`${-first} v. Chr. bis ${last}`],['from the first to the last','von der ersten bis zur letzten']]],
    greeters:greeters.filter(id=>at.has(id)&&packed[place(id)].cut).map(place),
    world:{size:WORLD,grid:path(geoGraticule10()),land:path(lines(coarse.land)),ways:Object.keys(kinds).map(kind=>({kind,line:rows.filter(r=>r.kind===kind&&journeys[r.id]).map(r=>path(journeys[r.id].line)||'').join('')}))},
    time:{size:[TIME,Math.ceil(y)],lanes,eras:periods.map((p,i)=>({x:Math.round(starts[i]),name:told(short).map(own=>own[i]),count:p.rows.length})),spots:spots.sort((a,b)=>a.row.year-b.row.year).map(s=>[place(s.row.id),round(s.x),round(s.y),round(s.r)])},
    best:big.map(([id,,],i)=>({row:place(id),big:[big[i][1],bigDe[i][1]].map(String),words:[big[i][2],bigDe[i][2]]})),
    stores:Object.entries(stores).filter(([id])=>at.has(id)).map(([id,text])=>{
      const r=records[id],own=(r.load||r.costs).toSorted((a,b)=>b[0]-a[0]),unit=r.load?['kg','kg']:r.costUnit,places=squares(own.map(([n])=>n),1.7),name=names(rows[place(id)]).map(l=>l[0].split(' ').at(-1))
      return {row:place(id),name:id==='sacagawea'?['Lewis & Clark','Lewis & Clark']:name,text,sum:number(own.reduce((s,[n])=>s+n,0)).map((n,i)=>n+' '+unit[i]),tiles:own.map(([value,en,de],i)=>({name:[en,de],value:number(value),box:places[i].map(n=>Math.round(n*100)/100)}))}
    }),
    home:{out:sum('out'),back:sum('back'),count:once.length,rows:home},
    animals:counted.filter(([,r])=>r.animals).sort(([,a],[,b])=>b.animals[0]-a.animals[0]).map(([id,{animals:[n,en,de]}])=>({row:place(id),count:n,words:[en,de]})),
    finds:finds.filter(([id])=>at.has(id)).map(([id,i])=>{const [n,en,de]=records[id].brought[i];return {row:place(id),big:number(n),words:[en,de]}}),
    checked:counted.length
  })

  // The page of each journey.
  const own=(await json('public/forster.geojson')).features,batches=new Map(),large=list=>list?.length?list.map(([n,en,de])=>({big:number(n),words:[en,de]})):undefined,bars=list=>list?.map(([value,en,de])=>({value,name:[en,de]}))
  const day=date=>{
    if(!/^\d{4}(-\d{2}){0,2}$/.test(date))return told(()=>dates(date))
    const [year,month,d]=date.split('-')
    return ['en-GB','de-DE'].map(l=>month?new Intl.DateTimeFormat(l,{year:'numeric',month:'long',day:d?'numeric':undefined,timeZone:'UTC'}).format(new Date(Date.UTC(+year,month-1,d||1))):year)
  }
  for(const row of rows){
    const record=records[row.id]||{},said=texts.journeys[row.id],known=said&&!drawn.has(said[0])&&texts.pictures[said[0]]
    let stops,from,way
    if(row.page===null){
      const mine=own.filter(f=>f.properties.journey_id===row.id&&f.geometry.type==='Point')
      stops=mine.map(({geometry,properties:p})=>({at:geometry.coordinates,date:day(p.date),name:pair(p.name),text:[english[p.id]?.description||p.description,p.description]}))
      way=own.find(f=>f.properties.journey_id===row.id&&f.geometry.type!=='Point').geometry
      from=[mine[0].properties.reference,mine[0].properties.source]
    }else{
      if(!batches.has(row.page))batches.set(row.page,await json(`public/expeditions/routes-${row.page}.json`))
      const r=batches.get(row.page)[row.id]
      stops=r.stops.map(([lon,lat,date,en,de,a,b])=>({at:[lon,lat],date:day(date),name:[en,de],text:a||b?[a||b,b||a]:undefined}))
      way={type:'MultiLineString',coordinates:r.path}
      from=[r.credit,r.source]
    }
    const [w,h]=WAY,projection=around(way,w,h,40).clipExtent([[-20,-20],[w+20,h+20]]),{out,back,lost}=record,shown=typeof out==='number'&&out<=450
    const gone=lost??(back===undefined?0:out-back),came=back??(lost===undefined?0:out-lost)
    await save('leaders/'+row.id,{
      summary:said&&[said[1],said[2]],points:said&&[said[3],said[4]],
      facts:[[number(row.count),['stops','Stationen']],out&&[number(out),['people set out','Menschen brachen auf']],record.ships&&[number(record.ships),record.ships===1?['ship or boat','Schiff oder Boot']:['ships or boats','Schiffe oder Boote']]].filter(Boolean),
      note:record.note,crowd:shown?{out,home:came,gone,known:back!==undefined||lost!==undefined}:undefined,
      carried:large(record.carried),load:bars(record.load),costs:bars(record.costs),unit:record.costs&&record.costUnit,brought:large(record.brought),sources:record.sources?.map(([name])=>name),
      from:from[0]||from[1]||undefined,credit:known?[3,4].map((k,i)=>{const licence=texts.licences[known[2]][0],free={'Public domain':'Gemeinfrei','No restrictions':'Ohne Einschränkung'};return known[k].replace(/\.$/,'')+'. '+[known[1],i&&free[licence]||licence,'Wikimedia Commons'].filter(Boolean).join(' · ')}):undefined,
      map:{size:WAY,outline:projection.rotate()[1]<60||undefined,grid:drawing(projection,geoGraticule10(),14),land:drawing(projection,land),line:drawing(projection,way,1,1),stops:stops.map(s=>projection(s.at)?.map(round)??null)},
      stops:stops.map(({at:_,...s})=>s)
    })
  }
  return rows.length
}
