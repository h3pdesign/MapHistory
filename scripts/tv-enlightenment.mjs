// The museum of the Enlightenment (src/enlightenmentMuseum) for the TV app: halls, people, works, journeys and the rooms of Schiller, the French Revolution and the circle of Weimar and Jena. TV/EnlightenmentTV.swift shows them.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {gathered,present,shortNames,span,stay,townAt} from '../src/enlightenmentMuseum/circleYears.js'
import {viewOf} from '../src/enlightenmentMuseum/ground.js'
import {halls,works} from '../src/enlightenmentMuseum/halls.js'
import {readJourneys} from '../src/enlightenmentMuseum/journeys.js'
import {hung,mergePeople,themes} from '../src/enlightenmentMuseum/people.js'
import * as revolution from '../src/enlightenmentMuseum/revolutionTexts.js'
import {goethe,grave,life,plays,poems} from '../src/enlightenmentMuseum/schillerTexts.js'
import {scene} from '../src/enlightenmentMuseum/scenes.js'
import {curved} from '../src/enlightenmentMuseum/travelMap.js'
import {writers} from '../src/enlightenmentMuseum/writers.js'
import {years} from '../src/people.js'
import {inBoth} from './tv-slavetrade.mjs'

// The travel maps of the app: their size in points, on which their views are reckoned.
const wide=1120,high=760
/** Width by height of a webp picture. */
export function shapeOf(b){
  const kind=b.toString('latin1',12,16)
  if(kind==='VP8X')return (b.readUIntLE(24,3)+1)/(b.readUIntLE(27,3)+1)
  if(kind==='VP8L')return ((b.readUInt32LE(21)&16383)+1)/((b.readUInt32LE(21)>>>14&16383)+1)
  return (b.readUInt16LE(26)&16383)/(b.readUInt16LE(28)&16383)
}
const near=(a,b)=>Math.abs(a[0]-b[0])<=.25&&Math.abs(a[1]-b[1])<=.15
/** The view that holds all points: longitude, latitude and zoom of WorldMap.swift. */
export const lookAt=(points,w=wide,h=high)=>{
  const {projection,lon,lat}=viewOf(points,w,h)
  return [+lon.toFixed(3),+lat.toFixed(3),+Math.min(240,projection.scale()/(Math.min(w,h)*.46)).toFixed(3)]
}
/** The course of a leg. A sharp turn at a stop leaves no curve that touches it, so the leg stays straight there. */
const course=(legs,n)=>{
  const found=curved(legs,n)
  return found.length>1?found:legs[n].points
}
const flat=points=>points.flat().map(n=>+n.toFixed(3))
const span2=(from,to)=>inBoth(()=>years(from,to))
/** The homes of somebody as a way, with the meetings that happened there and then, and the other meetings. */
export function lifeWay(p,tale){
  const used=new Set()
  const stops=p.homes.map(h=>({at:h.at,name:h.name,when:inBoth(()=>years(h.from,h.to)).map((w,i)=>h.guess?['c. ','um '][i]+w:w),tales:p.meetings.filter(m=>{
    if(used.has(m)||m.year<h.from||m.year>h.to||!near(m.at,h.at))return false
    return used.add(m)
  }).map(tale)}))
  return {stops,legs:stops.slice(1).map((s,i)=>({points:[stops[i].at,s.at],from:i,to:i+1})),left:p.meetings.filter(m=>!used.has(m)).map(tale)}
}

export async function packEnlightenment({out,save,known,paint}){
  const load=async name=>JSON.parse(await readFile(`public/${name}.json`,'utf8')),folder='museums/enlightenment/'
  const all=await Promise.all(themes.map(async([area,id])=>({area,map:await load(id+'/map'),campaigns:await load('campaigns/'+id),stops:await load('stops/'+id)})))
  const people=mergePeople(all.map(({area,map})=>[area,map])),journeys=readJourneys(all,people),pictures=JSON.parse(await readFile('src/enlightenmentMuseum/pictures.json','utf8'))
  await Promise.all(['large','stage'].map(name=>mkdir(`${out}/${folder}${name}`,{recursive:true})))
  await Promise.all([...Object.keys(pictures).map(id=>copyFile(`public/aufklaerung/${id}.webp`,`${out}/${folder}${id}.webp`)),...[...works.keys()].map(id=>copyFile(`public/aufklaerung/large/${id}.avif`,`${out}/${folder}large/${id}.avif`))])
  const free=licence=>licence==='Public domain'?['public domain','gemeinfrei']:[licence,licence]
  const credit=(author,licence,shows)=>free(licence).map((words,i)=>[i?'Bild: ':'Picture: ',shows?.[i]&&shows[i]+', ',author&&author+', ',words,', Wikimedia Commons'].filter(Boolean).join(''))
  const ratio=id=>+(pictures[id][0]/pictures[id][1]).toFixed(3),both=pair=>[pair[0],pair[1]||pair[0]]
  // Events that the map knows, for the way to the globe.
  const event=(name,area='A',must)=>{
    const cut=name.indexOf(' '),number=known.get(name.slice(0,cut)+name.slice(cut+1))
    if(!number&&must)throw Error('Unknown event of the museum of the Enlightenment: '+name)
    return number&&['event',area,String(number)]
  }
  const sure=n=>n&2?[' (Told later, not certain.)',' (Später erzählt, nicht gesichert.)']:['','']
  const tale=t=>({year:t.year,when:[(t.sure&1?'c. ':'')+t.year,(t.sure&1?'um ':'')+t.year],name:t.name,text:t.text.map((text,i)=>text+sure(t.sure||0)[i]),credit:t.credit,go:t.at?event(t.year+' '+t.name[0],t.area):undefined})
  const way=({stops,legs},colour,year,face)=>{
    const lines=legs.map((leg,i)=>course(legs,i))
    return {colour,year,face,view:lookAt([...lines.flat(),...stops.map(s=>s.at)]),stops:stops.map(({at,name,when,tales})=>({at,name,when:when||undefined,tales})),legs:legs.map(({sea,from,to},i)=>({points:flat(lines[i]),sea,from,to}))}
  }
  const shapes=new Map(await Promise.all([...people.values()].filter(p=>p.picture).map(async p=>[p.id,+shapeOf(await readFile(`public/art/people/${p.id}.webp`)).toFixed(3)])))
  // The portraits are in the app already, with those of the painters.
  const face=p=>p.picture&&`art/people/${p.id}.webp`,number=h=>halls.indexOf(h)+1
  const go=key=>key==='schiller'?['enlightenment-room','schiller']:['enlightenment','person/'+key]
  const lived=p=>p.dates||span2(p.born,p.died),trip=j=>({name:[0,1].map(i=>j.name[i]+', '+span2(...j.years)[i]),go:['enlightenment','journey/'+j.id]})
  const room=(id,...name)=>({name,go:['enlightenment-room',id]}),globe=(area,...name)=>({name,go:['area',area]})
  const portrait=key=>{
    const p=people.get(key)
    if(key==='amo')return {picture:folder+'amo-title.webp',ratio:ratio('amo-title'),frame:'dark',name:p.name,lines:[lived(p),['No portrait survives','Kein Bildnis überliefert']],go:go(key)}
    return {picture:face(p),ratio:shapes.get(p.id),frame:'gilt',name:p.name,lines:[lived(p)],go:go(key)}
  }
  const hang=id=>{const w=works.get(id);return {picture:`${folder}${id}.webp`,ratio:ratio(id),frame:'walnut',name:both(w.name),lines:[both(w.by),both(w.year)],go:['enlightenment','work/'+id]}}
  const doors={weimar:[room('schiller','Schiller’s room','Schillers Zimmer'),room('circle','The whole circle, year by year','Der ganze Kreis, Jahr für Jahr')],revolution:[room('revolution','Promise, terror and Georg Forster','Versprechen, Terror und Georg Forster')]}
  const tab=(id,...name)=>({id,tab:name,halls:[]})
  await save('museums/enlightenment',{title:['Museum of the Enlightenment','Museum der Aufklärung'],views:[{
    id:'halls',tab:['Halls','Säle'],title:['Have the courage to use your own understanding! Immanuel Kant, 1784','Habe Mut, dich deines eigenen Verstandes zu bedienen! Immanuel Kant, 1784'],
    text:['Eleven halls with those who took him at his word, from Newton to Weimar: what they wrote, whom they met, and where they went.','Elf Säle mit denen, die ihn beim Wort nahmen, von Newton bis Weimar: was sie schrieben, wen sie trafen und wohin sie reisten.'],
    halls:halls.map(h=>{
      const keys=h.people.split(' ')
      return {title:h.title,dates:[h.dates[0],h.dates[0]],text:h.text,wall:h.wall,hanging:[...h.works.filter(id=>id!=='amo-title').map(hang),...keys.map(portrait)],
        links:[...doors[h.id]||[],...journeys.filter(j=>keys.includes(j.who[0])).map(trip),...h.id==='weimar'?[globe('ŵ','All 70 of the circle on the globe','Alle 70 des Kreises auf dem Globus')]:[]]}
    })
  },tab('ways','Journeys','Reisen'),tab('schiller','Schiller','Schiller'),tab('revolution','French Revolution','Französische Revolution'),tab('circle','Weimar and Jena','Weimar und Jena')]})

  const met=p=>{
    const found=new Map()
    for(const m of p.meetings)for(const key of m.who)if(key!==p.id){const one=found.get(key)||{id:key,year:m.year,times:0};one.times++;found.set(key,one)}
    return [...found.values()].sort((a,b)=>b.times-a.times)
  }
  const ordered=[...hung.map(key=>people.get(key)),...[...people.values()].filter(p=>!hung.includes(p.id))]
  const group=j=>j.area==='ą'?0:j.who[0]==='schiller'?1:2,joined=j=>{
    const lines=[]
    j.legs.forEach((_,i)=>{const points=course(j.legs,i),last=lines.at(-1),end=last?.at(-1);end&&end[0]===points[0][0]&&end[1]===points[0][1]?last.push(...points.slice(1)):lines.push([...points])})
    return lines
  }
  const lines=journeys.map(joined)
  await save('museums/enlightenment-pages',{
    // The map with all journeys reaches as far as Europe.
    view:lookAt(lines.flat(2).filter(p=>p[0]>-12)),
    people:ordered.map((p,i)=>{
      const {left,...own}=lifeWay(p,tale),amo=p.id==='amo',[,author,licence,,...shows]=p.picture||[]
      return {id:p.id,name:p.name,lived:lived(p),text:p.text,hung:i<hung.length||undefined,hall:[number(p.hall)],wall:p.hall.wall,colour:p.colour,picture:amo?folder+'amo-title.webp':face(p),ratio:amo?ratio('amo-title'):shapes.get(p.id),
        credit:amo?['No likeness is known. The title page of 1734 with the name stands in its place.','Ein Bildnis ist nicht bekannt. An seiner Stelle steht das Titelblatt von 1734 mit dem Namen.']:p.picture?credit(author,licence,shows):undefined,
        links:[globe(p.area,'On the globe','Auf dem Globus'),...writers.includes(p.id)?[{name:['In the museum of writers','Im Museum der Schriftsteller'],go:['writer',p.id]}]:[]],
        journeys:journeys.filter(j=>j.who.includes(p.id)).map(trip),way:way(own,p.colour,p.homes[Math.floor(p.homes.length/2)]?.from,face(p)),left,stories:p.stories.map(tale),met:met(p),works:[...works.values()].filter(w=>w.people.includes(p.id)).map(w=>w.id)}
    }),
    works:[...works.values()].map(w=>({id:w.id,name:both(w.name),about:[both(w.by).map((by,i)=>by+', '+both(w.year)[i]),w.where&&both(w.where)].filter(Boolean),text:w.text,hall:w.hall?number(w.hall):undefined,wall:w.hall?.wall||'#5b3a34',
      picture:`${folder}large/${w.id}.avif`,small:`${folder}${w.id}.webp`,ratio:ratio(w.id),people:w.people.filter(key=>people.has(key)),credit:credit(...pictures[w.id].slice(3))})),
    journeys:journeys.map((j,i)=>({id:j.id,group:group(j),name:j.name,when:span2(...j.years),text:j.text,who:j.who,area:j.area,lines:lines[i].map(flat),way:way({stops:j.stops.map(s=>({...s,tales:s.tales.map(tale)})),legs:j.legs.map(leg=>({...leg,sea:!!leg.sea}))},j.colour,j.years[0],face(people.get(j.who[0])))}))
  })

  await Promise.all(plays.map(p=>paint(scene(p.id),`${folder}stage/${p.id}`,1200,520,1200)))
  const link=given=>given&&{name:given[1],go:event(given[0],'A',true)},written=([title,text])=>({title,text}),step=([when,title,text])=>({when:String(when),title,text})
  const said=([id,key,name,place,words,note])=>({id,person:key&&people.has(key)?key:undefined,name,place,words,note})
  const meetings=gathered(people),told=[...new Map([...people.values()].flatMap(p=>[...p.meetings,...p.stories].map(t=>[t.name[0],t]))).values()]
  const [short,brief]=inBoth(()=>shortNames(people)),forster=people.get('forster'),{stops,between}=revolution.way
  const count=n=>inBoth(()=>0).map((_,i)=>n.toLocaleString(i?'de-DE':'en-GB')),most=Math.max(...revolution.dead.map(d=>d[2]))
  await save('museums/enlightenment-rooms',{
    schiller:{
      life:life.map(step),journeys:journeys.filter(j=>j.who[0]==='schiller').map(j=>j.id),
      plays:plays.map(p=>({id:p.id,title:p.title,first:p.first,about:p.about,truth:p.truth,link:link(p.event),line:p.line,cast:p.cast.map(([key,...name])=>({picture:`${folder}${key}.webp`,ratio:ratio(key),name}))})),
      poems:poems.map(p=>({id:p.id,title:p.title,year:p.year,about:p.about,link:link(p.event),verses:p.verses.map(v=>[1,0].map(i=>v.map(line=>line[i]).join('\n')))})),
      goethe:{text:goethe.text,words:goethe.words,from:goethe.from},friends:['goethe','lotte','wolzogen','koerner','kalb','wilhelm','hoelderlin'].filter(key=>people.has(key)),
      pictures:[...works.keys()].filter(id=>id.startsWith('schiller-')),grave:grave.map(written),stories:people.get('schiller').stories.map(tale)
    },
    revolution:{
      promises:revolution.promises.map(([article,words,verdict,text,events])=>({article,words,verdict,text,links:events.map(link)})),
      dead:revolution.dead.map(([name,least,to,note])=>({name,least:least/most,most:to/most,number:least<to?count(least).map((n,i)=>n+[' to ',' bis '][i]+count(to)[i]):count(least),note})),
      estates:revolution.estates.map(([name,part])=>({name,part})),voices:revolution.voices.filter(v=>!v[6]).map(said),blame:revolution.blame.map(written),
      life:revolution.forster.life.map(step),against:{title:revolution.forster.against[0],points:revolution.forster.against[1]},pro:{title:revolution.forster.pro[0],points:revolution.forster.pro[1]},
      tones:revolution.tones,letters:revolution.letters.map(([when,where,words,note,tone])=>({when,where,words,note,tone})),
      way:way({stops:stops.map(([at,name,when,title,text])=>({at,name,when,tales:[{year:1793,when,name:title,text}]})),legs:between.map((points,i)=>({points:[stops[i][0],...points,stops[i+1][0]],sea:false,from:i,to:i+1}))},forster.colour,1793,face(forster))
    },
    circle:{
      from:span[0],years:Array.from({length:span[1]-span[0]+1},(_,i)=>[...present(people,span[0]+i)].map(([id,{town,guest}])=>({id,town:town==='Ossmannstedt'?['Ossmannstedt','Oßmannstedt']:[town,town],guest}))),
      names:Object.fromEntries([...people.keys()].map(id=>[id,[short.get(id),brief.get(id)]])),meetings:meetings.map(tale),
      tables:[...revolution.tables].sort((a,b)=>a[1]-b[1]).map(([name,year,title])=>{
        const m=meetings.find(m=>m.year===year&&m.name[0]===title),town=townAt(m.at)
        return {name,where:[town,town==='Ossmannstedt'?'Oßmannstedt':town].map(t=>t+', '+year),text:m.text,who:m.who,go:event(year+' '+title,'ŵ')}
      }),
      voices:revolution.voices.filter(v=>v[6]).map(said),quarrels:revolution.quarrels.map(title=>told.find(t=>t.name[0]===title)).sort((a,b)=>a.year-b.year).map(tale),
      clan:[...people.values()].map(p=>[p,stay(p)]).filter(([,own])=>own).sort((a,b)=>a[1][0]-b[1][0]||a[1][1]-b[1][1]).map(([p,own])=>({id:p.id,when:span2(...own)}))
    }
  })
}
