// The museum of archaeological sites (src/siteMuseum) and the museum of cities in 3D (src/cities) for the TV app: their halls, the ground plan of every site
// in metres with its stages and what happened there, and the tables of the cities through the years. TV/MuseumTV.swift, TV/SiteTV.swift and TV/CityTableTV.swift show them.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {castles3d} from '../src/castles/index.js'
import {planSure} from '../src/certainty.js'
import {cities,halls as cityHalls} from '../src/cities/halls.js'
import {periodsOf} from '../src/cities/years.js'
import {inner,openPart,stands} from '../src/plans.js'
import {around,built,extent,fills,lines,metric} from '../src/siteMuseum/drawing.js'
import {halls,sites} from '../src/siteMuseum/halls.js'
import {stagesOf} from '../src/stages.js'
import {span} from './tv-countries.mjs'

const load=async file=>JSON.parse(await readFile('public/'+file,'utf8')),dated=year=>year<0?[`${-year} BCE`,`${-year} v. Chr.`]:year<1000?[year+' CE',year+' n. Chr.']:[String(year),String(year)]
const years=([from,to])=>from===to?dated(from):span([from,to])
/** One path for all rings or lines of a part, in decimetres, as steps from point to point. */
const path=(list,close)=>list.map(points=>{
  let x=0,y=0,d=''
  for(let i=0;i<points.length;i+=2){
    const nx=Math.round(points[i]*10),ny=Math.round(points[i+1]*10)
    if(!i)d+=`M${nx} ${ny}l`
    else if(nx!==x||ny!==y)d+=`${nx-x} ${ny-y} `
    x=nx;y=ny
  }
  return points.length>2?d.trim()+(close?'z':''):''
}).join('')
/** Where a part lies on the sheet: its middle and half its width, as in src/siteMuseum/page.js. */
function place({areas,lines,at}){
  let w=Infinity,e=-Infinity,n=Infinity,s=-Infinity
  for(const points of [...areas,...lines])for(let i=0;i<points.length;i+=2){w=Math.min(w,points[i]);e=Math.max(e,points[i]);n=Math.min(n,points[i+1]);s=Math.max(s,points[i+1])}
  return Number.isFinite(w)?[(w+e)/2,(n+s)/2,Math.max(e-w,s-n)/2]:at.every(Number.isFinite)?[...at,0]:undefined
}
const short=list=>list?.map(v=>Math.round(v*10)/10)

/** rows: all events in the order of their numbers. */
export async function packSites({out,save,rows}){
  const folder='museums/sites/',{notes:many}=await load('history/manifest.json'),notes=new Map
  await mkdir(`${out}/${folder}old`,{recursive:true})
  await Promise.all([...sites.values()].flatMap(s=>[copyFile('public/sites/'+s.id+'.webp',`${out}/${folder}${s.id}.webp`),...s.old.flatMap(o=>['','-small'].map(size=>copyFile(`public/plans/sheets/${o.file}${size}.avif`,`${out}/${folder}old/${o.file}${size}.avif`)))]))
  const happened=async({box:[w,s,e,n],span:[from,to]})=>{
    // The choice of eventsAt in src/siteMuseum/page.js.
    const by=.004,weight=r=>r[4]+(r[2].includes('ű')?2:0)-(r[3]==='D'||r[3]==='L'?1:0)
    const found=rows.map((r,i)=>[r,i]).filter(([r])=>r[5]>w-by&&r[5]<e+by&&r[6]>s-by&&r[6]<n+by&&r[0]>=from-300&&r[0]<=to).sort(([a],[b])=>weight(b)-weight(a)).slice(0,8).sort(([a],[b])=>a[0]-b[0])
    return Promise.all(found.map(async([r,i])=>{
      const file=Math.floor(i/many)
      if(!notes.has(file))notes.set(file,load(`history/notes-${file}.json`))
      const [en,de,url,source]=(await notes.get(file))[i%many]
      return {event:i+1,when:dated(r[0]),name:[r[9],r[10]],text:[en,de],source:source||new URL(url).hostname.replace(/^www\./,'')}
    }))
  }
  for(const site of sites.values()){
    const {plan}=site,data={...plan,...plan.items?{}:await load(`plans/${plan.id}.json`)},parts=metric(data),box=site.at?around(site.at,plan.view):extent(parts.filter(p=>stands(p.row,plan.usual)),plan.view[2])
    const stages=stagesOf(data),usual=Math.max(0,stages.findLastIndex(s=>s.first<=plan.usual))
    if(stages[usual])stages[usual]={...stages[usual],year:plan.usual}
    const own=stages.length?stages:[{year:plan.usual,since:null}]
    await save(folder+site.id,{id:site.id,hall:halls.findIndex(h=>h.id===site.hall)+1,area:site.area||'ű',land:site.land,name:plan.name,about:site.about,note:plan.note,box:short(box),usual,view:plan.view,
      model:site.model&&{picture:site.model.picture.replace('./start/','models/start-'),name:site.model.name,years:years(site.model.years),go:['castle',site.model.id]},
      stages:own.map(s=>({year:s.year,name:dated(s.year),since:s.since??undefined,sure:planSure(parts.filter(p=>stands(p.row,s.year)&&p.kind!=='R'&&!inner(p.row)).map(p=>p.row[4]||0))||undefined})),
      parts:parts.map(p=>{
        const {row,kind,rank}=p,wall=kind==='w',told=row[5]?openPart(row,data.unit).about:undefined,areas=wall?[]:p.areas,ways=lines[kind]?[...p.lines,...wall?p.areas.map(a=>[...a,a[0],a[1]]):[]]:[]
        return {kind,rank,from:row[2]??undefined,to:row[3]??undefined,sure:row[4]||undefined,size:row[9]||undefined,at:short(place(p)),area:path(areas,true)||undefined,line:path(ways)||undefined,name:told?.names,dates:told?.dates,text:told?.text}
      }),
      old:site.old.length?site.old.map(o=>({picture:`${folder}old/${o.file}.avif`,small:`${folder}old/${o.file}-small.avif`,title:o.title,year:o.year,credit:o.credit})):undefined,events:await happened(plan)})
  }
  await save('museums/site-look',{fills,lines,built})
  const models=halls.flatMap(h=>h.models)
  await save('museums/sites',{title:['Archaeological sites','Archäologische Stätten'],scene:{area:'G',from:-450,to:-330},views:[{id:'halls',tab:['Halls','Säle'],title:['Dug up and built again','Ausgegraben und wieder aufgebaut'],
    text:[`Temples, tombs, ports and lost cities from Stonehenge to Angkor. ${models.length} places stand here as models to walk around in 3D, and ${sites.size} ground plans show what was found, stage by stage.`,`Tempel, Gräber, Häfen und verlorene Städte von Stonehenge bis Angkor. ${models.length} Orte stehen hier als Modelle, durch die Sie in 3D gehen können, und ${sites.size} Grundrisse zeigen Phase für Phase, was gefunden wurde.`],
    ways:[{name:['All sites on the map','Alle Stätten auf der Karte'],go:['area','ű']}],
    note:['The plans are drawn from surveys, excavation plans and maps, simplified and to scale. On the page of a site a mark says how sure its plan is, and dashed outlines are uncertain in place or shape. Many places were dug only in part, so an empty space on a plan often means that nobody has looked there yet. Plans contain data © OpenStreetMap contributors.','Die Pläne sind nach Vermessungen, Grabungsplänen und Karten gezeichnet, vereinfacht und maßstäblich. Auf der Seite einer Stätte sagt ein Zeichen, wie sicher ihr Plan ist, und gestrichelte Umrisse sind in Lage oder Form unsicher. Viele Orte sind nur zum Teil ausgegraben, eine leere Stelle im Plan heißt also oft, dass dort noch niemand nachgesehen hat. Die Pläne enthalten Daten © OpenStreetMap-Mitwirkende.'],
    halls:halls.map(h=>({id:h.id,title:h.title,dates:h.dates,wall:h.wall,text:h.text,links:[{name:['This part of history on the map','Dieser Teil der Geschichte auf der Karte'],go:['area',h.map]},...h.science?[{name:['What they found out about the world','Was sie über die Welt herausfanden'],go:['link','#science?culture='+h.science]}]:[]],
      hanging:h.sites.map(s=>({picture:`${folder}${s.id}.webp`,ratio:1.333,frame:'plan',name:s.name,lines:[s.land,['Ground plan','Grundriss']],go:['site',s.id]})),
      standing:h.models.map(c=>({picture:`museums/castles/${c.id}.webp`,ratio:1.067,name:c.name,lines:[c.place,years(c.years)],go:['castle',c.id]}))}))}]})
}

/** Every city as a model on its table, and for each year a table of its own. */
export async function packCityTables({out,save,told}){
  const folder='museums/cities/'
  await mkdir(out+'/'+folder,{recursive:true})
  const table=c=>({picture:`${folder}${c.id}.webp`,ratio:1.5,name:c.name,lines:[years(c.years)],go:['city',c.id]})
  await save('museums/cities',{title:['Museum of cities in 3D','Museum der Städte in 3D'],scene:{area:'R',from:14,to:117},views:[{id:'halls',tab:['Halls','Säle'],title:['Cities on the table','Städte auf dem Tisch'],
    text:['Great cities as they once stood, house by house. Choose one, let the years pass over its table, and then fly through its streets in 3D.','Große Städte, wie sie einst standen, Haus für Haus. Wählen Sie eine, lassen Sie die Jahre über ihren Tisch ziehen und fliegen Sie dann in 3D durch ihre Straßen.'],
    halls:cityHalls.map(h=>({id:h.id,title:h.title,dates:h.dates,text:h.text,wall:h.wall,standing:h.cities?h.cities.map(table):h.towns.map(c=>({picture:`museums/castles/${c.id}.webp`,ratio:1.067,name:c.name,lines:[c.place],go:['castle',c.id]}))}))}]})
  await save('museums/city-tables',await Promise.all(cities.map(async c=>{
    const {ages,periods,sights}=told.find(t=>t.id===c.id),tables=periodsOf({ages}),hall=cityHalls.find(h=>h.cities?.includes(c)),at=sights.map((s,i)=>({...s,at:i}))
    await copyFile(`public/cities/${c.id}.webp`,`${out}/${folder}${c.id}.webp`)
    return {id:c.id,name:c.name,years:years(c.years),about:c.about,hall:[cityHalls.indexOf(hall)+1,hall.title],wall:hall.wall,usual:tables.at(-1).face,
      periods:await Promise.all(periods.map(async([year,name])=>{
        const age=tables.findIndex(t=>t.years.includes(year)),picture=`${folder}${c.id}-${year}.avif`,own=at.filter(s=>s.when===undefined||s.when===year)
        await copyFile(`public/cities/${c.id}-${year}.avif`,out+'/'+picture)
        // The first of them is the city as a whole.
        return {year,when:year<0?dated(year):[String(year),String(year)],name,picture,wide:ages[age].table&&2*ages[age].table[2],age,sights:own.slice(1).filter(s=>(s.first??-Infinity)<=year).map(({name,at})=>({name,at}))}
      }))}
  })))
}
