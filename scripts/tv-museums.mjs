// The halls of the museums of rulers and historians, of monks and nuns and of old maps for the TV app, from the lists and texts of the website.
// TV/MuseumTV.swift shows them. What stands in a hall leads to a page that the app has already.
import {copyFile,mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {add as addConsuls} from '../src/consuls.js'
import {spanText,yearOf} from '../src/lineageData.js'
import {figuresOf,days,hours,models,offices,orderOf,planOrders} from '../src/monasteryLife.js'
import {halls as battleHalls} from '../src/battleMuseum/halls.js'
import {yearName} from '../src/civilisationYears.js'
import {cities} from '../src/plans.js'
import {labs} from '../src/scienceLabs.js'
import {rooms,shapes} from '../src/regionStories.js'
import {ages,byAge,makerOf,regions,smallFile} from '../src/regions.js'
import {halls as romanHalls} from '../src/rulersHalls.js'
import {battles as fought} from '../src/battles/index.js'
import {castles3d} from '../src/castles/index.js'
import {halls as castleHalls,parts as castleParts} from '../src/castles/halls.js'
import {landModels,landPicture} from '../src/land/register.js'
import {halls as napoleonHalls,maps as onMap,march,pieces} from '../src/napoleonMuseum/halls.js'
import {chart} from '../src/napoleonMuseum/march.js'
import {marshals,rate,tally} from '../src/napoleonMuseum/marshals.js'
import {experiments,invitation} from '../src/chemistry/labList.js'
import {elements,halls as elementHalls} from '../src/chemistry/elements.js'
import {chemistryOf,mixShelf} from './tv-mix.mjs'
import {lines} from '../src/chemistry/lines.js'
import {elements as found,cell} from '../src/labs/chemistry.js'
import {benches} from '../src/workshop/list.js'
import {advance,celsius,cold,places as towns,retreat,steps,wings} from '../src/napoleonMuseum/minard.js'

const load=async file=>JSON.parse(await readFile('public/'+file,'utf8')),both=run=>[run('en',(en,de)=>en),run('de',(en,de)=>de)]
// The pages of the website bring style sheets and maps along that nothing here needs.
const hooks=registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:url.endsWith('/src/lineage.js')?{format:'module',source:'export const load=0,openLineage=0',shortCircuit:true}:next(url,context)})
const [{rome,usual},{shoguns,unlike,walls:scrolls},{historians,texts,walls:columns},{walls},{colours},astronomers,authors,fontane]=await Promise.all(['rulersRome','rulersShoguns','rulersHistorians','ordersMuseum','mapHalls','astronomers','writers','fontaneRoom'].map(name=>import(`../src/${name}.js`)))
hooks.deregister()

/** pair gives an English text and its German one, families are those of src/ordersMap.js, paint draws an SVG text as a picture of the app. */
export async function packMuseums({out,save,pair,families,run,sips,known}){
  await Promise.all(['maps','battles','astronomers','rulers','plans'].map(name=>mkdir(out+'/museums/'+name,{recursive:true})))
  await save('museums/maps',await maps(out,pair))
  const rulers=[await romans(out),await japanese(out),await writers(out)]
  await save('museums/rulers',{title:['Rulers and historians','Herrscher und Historiker'],views:rulers})
  await save('museums/orders',await monasteries(out,families,run,sips))
  await save('museums/battles',await battles(out))
  await save('museums/castles',await castles(out))
  await stars(out,save,known)
  await napoleon(out,save,known,run,sips)
  await chemistry(out,save)
  await literature(out,save,known)
  // The museums of countries borrow their busts.
  return new Map(rulers.flatMap(view=>view.halls).flatMap(hall=>[...hall.hanging||[],...hall.standing||[],...hall.coins||[],...hall.others||[]]).map(item=>[item.go.join(':'),item]))
}

/** A table model of every battle on land and at sea. The exhibit leads to the page of the battle. */
async function battles(out){
  const stills=await load('../src/battleMuseum/stills.json'),wings=[['land','On land and at sea','An Land und auf See'],['sea','At sea','Zur See']]
  await Promise.all(battleHalls.flatMap(hall=>hall.battles).map(({id})=>copyFile(`public/battles/tables/${id}.webp`,`${out}/museums/battles/${id}.webp`)))
  const count=battleHalls.reduce((sum,hall)=>sum+hall.battles.length,0)
  return {title:['Battles','Schlachten'],views:wings.map(([id,...tab])=>({id,tab,ways:id==='sea'?undefined:[{name:['How the fleets came there','Wie die Flotten dorthin kamen'],go:['link','#fleets']}],text:id==='sea'?undefined:[`${count} battles from antiquity to the Second World War, as table models with measured hills, tin soldiers and ships. Choose one to follow it phase by phase.`,`${count} Schlachten von der Antike bis zum Zweiten Weltkrieg, als Tischmodelle mit gemessenen Hügeln, Zinnsoldaten und Schiffen. Wählen Sie eine, um sie Phase für Phase zu verfolgen.`],
    halls:battleHalls.map(({title,dates,text,wall,battles})=>({title,dates,text,wall,standing:battles.filter(b=>id!=='sea'||b.sea).map(b=>({picture:`museums/battles/${b.id}.webp`,ratio:+(stills[b.id][0]/stills[b.id][1]).toFixed(3),name:b.name,lines:[b.date,b.sides],go:['battle',b.id]}))})).filter(hall=>hall.standing.length)}))}
}
/** A piece of land with every castle on its table, and in the first hall what the parts of a castle were for. */
async function castles(out){
  const folder='museums/castles/'
  await mkdir(out+'/'+folder+'parts',{recursive:true})
  // A castle whose table is not drawn yet hangs its view there, as on the website.
  const tables=new Set((await readdir('public/castles/tables')).map(file=>file.replace('.webp','')))
  await Promise.all([...tables].map(id=>copyFile(`public/castles/tables/${id}.webp`,`${out}/${folder}${id}.webp`)))
  await Promise.all(castleParts.map(({id})=>copyFile(`public/castles/parts/${id}.webp`,`${out}/${folder}parts/${id}.webp`)))
  const years=([from,to=from])=>from===to?String(from):from+'–'+to
  return {title:['Museum of castles and palaces','Museum der Burgen und Schlösser'],views:[{id:'halls',tab:['Halls','Säle'],title:['Castles to walk around','Burgen zum Umrunden'],
    text:[`${castles3d.length} castles and palaces as models on the table, rebuilt from surveys and measured plans, with walls, roofs, gardens and the land around them. Each opens in 3D.`,`${castles3d.length} Burgen und Schlösser als Modelle auf dem Tisch, nachgebaut aus Vermessungen und Plänen, mit Mauern, Dächern, Gärten und dem Land ringsum. Jedes öffnet sich in 3D.`],
    ways:[{name:['The map of castles','Die Karte der Burgen'],go:['link','#history?area=ã']}],
    halls:[{title:['The parts of a castle','Die Teile einer Burg'],wall:'#8a7a5c',text:['What each wall, tower and ditch was for. Choose a part to stand in front of the real place in the model.','Wozu jede Mauer, jeder Turm und jeder Graben diente. Wählen Sie einen Teil, um im Modell vor der echten Stelle zu stehen.'],
      hanging:castleParts.map(({id,castle,name,text})=>({picture:`${folder}parts/${id}.webp`,ratio:+(900/760).toFixed(3),name,lines:[text,castle.name],go:['castle',castle.id,id]}))},
    ...castleHalls.map(({title,dates,text,wall,castles})=>({title,dates,text,wall,standing:castles.map(c=>({picture:tables.has(c.id)?`${folder}${c.id}.webp`:`models/start-castle-${c.id}.webp`,ratio:tables.has(c.id)?1.067:1.5,name:c.name,lines:[c.place,[years(c.years),years(c.years)]],go:['castle',c.id]}))}))]}]}
}
/** The places of a life, their years as src/lifeMap.js writes them. */
const lifePlaces=list=>list.map(([years,en,de,what,was])=>({when:both((l,t)=>years.replace(/~/g,t('c. ','um ')).replace(/(^|\s)-(\d+)/g,(_,gap,value)=>gap+value+t(' BCE',' v. Chr.')).replace(/^–/,t('until ','bis '))),name:[en,de],text:[what,was]}))
/** The great astronomers: their rooms, and a page for each with the places, events, instruments and people of a life. */
async function stars(out,save,known){
  const {people,licences}=await load('science/astronomers.json'),charts=await load('science/astronomers-maps.json'),flat=new Set(labs.map(({id})=>id))
  const when=(year,exact)=>both(l=>yearName(year,exact,l==='de')),lived=([,,,[born,about],died])=>{
    const from=when(born,!about)
    if(!died)return from.map((year,i)=>(i?'geboren ':'born ')+year)
    const to=when(died[0],!died[1])
    return from.map((year,i)=>(died[0]<1000?year.replace(/ (BCE|CE|v\. Chr\.|n\. Chr\.)$/,''):year)+' – '+to[i])
  }
  await Promise.all(people.filter(p=>p[16]).map(([id])=>copyFile(`public/science/people/${id}.webp`,`${out}/museums/astronomers/${id}.webp`)))
  const picture=p=>p[16]?`museums/astronomers/${p[0]}.webp`:undefined
  await save('museums/astronomers',{title:['The great astronomers','Die großen Astronomen'],views:[
    {id:'rooms',tab:['Rooms','Räume'],text:[`${people.length} portraits from 24 centuries: people who lifted their eyes and changed the world with what they saw.`,`${people.length} Porträts aus 24 Jahrhunderten: Menschen, die den Blick hoben und mit dem, was sie sahen, die Welt veränderten.`],
      note:['The choice is ours, and many who belong here are missing. Portraits from antiquity and the Middle Ages were imagined much later.','Die Auswahl ist unsere, und viele, die hierher gehören, fehlen. Porträts aus Antike und Mittelalter sind viel später erdacht.'],
      halls:astronomers.rooms.map(([title,dates,text,wall],i)=>({title,dates:[dates[0],dates.at(-1)],text,wall,hanging:people.filter(p=>p[5]===i+1).map(p=>({picture:picture(p),ratio:.8,frame:'gilt',name:p.slice(1,3),lines:[lived(p),p.slice(7,9)],go:['astronomer',p[0]]}))}))},
    {id:'lines',tab:['Who learned from whom','Wer von wem lernte'],halls:[]}
  ]})
  await save('museums/astronomers-people',people.map(p=>{
    const [id,en,de,[born],,room,,short,kurz,text,words,places,works,tools,kin,sources,credit]=p,map=charts[id]
    return {id,name:[en,de],born,at:when(born,true),lived:lived(p),room:astronomers.rooms[room-1][0],wall:astronomers.rooms[room-1][3],picture:picture(p),short:[short,kurz],text:[text,words],
      credit:credit?both((l,t)=>(credit[3]==='i'?t('Imagined much later. ','Viel später erdacht. '):'')+(credit[1]||'Wikimedia Commons')+', '+(l==='de'?licences[credit[2]][0].replace('Public domain','gemeinfrei'):licences[credit[2]][0])):undefined,
      land:map?.[0],dots:map?.[1],
      places:lifePlaces(places),
      works:works.map(([year,en,de,exact,own])=>{
        const event=known.get(year+en)
        if(!event)throw Error('No event for the astronomer '+id+': '+year+' '+en)
        return {when:when(year,exact),name:[en,de],event,entry:own?year+' '+en:undefined}
      }),
      labs:tools.filter(id=>flat.has(id)),kin:kin.map(([id,...why])=>({id,why})),sources:sources.map(([name])=>name)}
  }))
}

/** The Napoleon museum: its halls, a page for each picture, the objects as models to turn, and Minard's chart of the march on Moscow in numbers. */
async function napoleon(out,save,known,run,sips){
  const pictures=await load('../src/napoleonMuseum/pictures.json'),folder='museums/napoleon/',own=[...pieces.values()],of=kind=>own.filter(p=>p.kind===kind),land=new Map(landModels.map(m=>[m.id,m]))
  await mkdir(out+'/'+folder+'large',{recursive:true})
  const copy=(from,to=from)=>copyFile('public/napoleon/museum/'+from,out+'/'+folder+to)
  await Promise.all([...[...of('person'),...of('work')].map(({id})=>copy(id+'.webp')),...of('work').map(({id})=>copy(`large/${id}.avif`)),...of('object').map(({id})=>copy(`objects/${id}.webp`,`object-${id}.webp`))])
  // The sheet on the wall. sips knows no style sheets, so the lines get the colours of src/napoleonMuseum.css here.
  const sheet=out+'/'+folder+'march.svg'
  await writeFile(sheet,`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="460" viewBox="0 60 1000 460"><rect y="60" width="1000" height="460" fill="#f3ecd9"/>${chart(999,{words:false}).replaceAll('class="nmIdle"','opacity="0.17"').replaceAll('class="out"','stroke="#d9a975" stroke-linecap="round"').replaceAll('class="back"','stroke="#2a2522" stroke-linecap="round"')}</svg>`)
  await run(sips,['-s','format','jpeg','-s','formatOptions','80',sheet,'--out',out+'/'+folder+'march.jpg']);await run('/bin/rm',[sheet])
  const when=year=>year==='19th century'?[year,'19. Jahrhundert']:[year,year.replace('1840s','1840er Jahre').replace('c. ','um ')],same=text=>[text,text]
  const goes=ref=>{
    const [kind,id]=ref.includes(':')?ref.split(':'):['piece',ref]
    return kind!=='piece'?[kind,id]:id==='march'?['napoleon-march',id]:pieces.get(id).kind==='object'?['object',id]:['napoleon',id]
  }
  const link=ref=>{
    const go=goes(ref),name={battle:id=>fought.find(b=>b.id===id).name,unit:id=>land.get(id).n,art:()=>['In the museum of art','Im Museum der Kunst']}[go[0]]?.(go[1])||pieces.get(go[1]).name
    return {name,go}
  }
  const event=id=>{
    if(!onMap[id])return []
    const query=new URLSearchParams(onMap[id].split('?')[1]),[year,...title]=query.get('event').split(' '),number=known.get(year+title.join(' '))
    if(!number)throw Error('No event for the Napoleon museum: '+query.get('event'))
    return [{name:['On the map','Auf der Karte'],go:['event',query.get('area'),String(number)]}]
  }
  const links=p=>[...(p.links||[]).map(link),...event(p.id)]
  // One battle in the line of a war, as course() in src/napoleonMuseum.js: its day, its name, who won, and where it leads.
  const fight=([on,key,name,his])=>{
    const [day,month]=on.split(' '),cut=key.indexOf(' '),number=known.get(key.slice(0,cut)+key.slice(cut+1))
    if(!key.startsWith('battle:')&&!number)throw Error('No event for the Napoleon museum: '+key)
    return {when:[on,`${day}. ${{Mar:'März',May:'Mai',Oct:'Okt.'}[month]||month+'.'}`],name,his:!!his,go:key.startsWith('battle:')?key.split(':'):['event','N',String(number)]}
  }
  const item=ref=>{
    const go=goes(ref),[kind,id]=go
    if(kind==='battle'){const b=fought.find(b=>b.id===id),[w,h]=stills[id];return {picture:`museums/battles/${id}.webp`,ratio:+(w/h).toFixed(3),name:b.name,lines:[b.date,['Table model','Tischmodell']],go}}
    if(kind==='unit')return {picture:`ships/land-${id}.webp`,ratio:1.5,name:land.get(id).n,lines:[['Model in 3D','Modell in 3D']],go}
    const p=id==='march'?march:pieces.get(id)
    if(id==='march')return {picture:folder+'march.jpg',ratio:+(1000/460).toFixed(3),frame:'walnut',name:p.name,lines:[p.what],go}
    if(kind==='object')return {picture:`${folder}object-${id}.webp`,ratio:+(p.size[0]/p.size[1]).toFixed(3),name:p.name,lines:[['Object in 3D','Objekt in 3D']],go}
    const [w,h]=pictures[id]
    return {picture:folder+id+'.webp',ratio:+(w/h).toFixed(3),frame:'gilt',name:p.name,lines:p.kind==='person'?[same(p.years),p.role]:[p.painter,when(p.year)],go}
  }
  const stills=await load('../src/battleMuseum/stills.json')
  await save('museums/napoleon',{title:['Napoleon museum','Napoleon-Museum'],views:[
    {id:'halls',tab:['Halls','Säle'],title:['Napoleon and his time','Napoleon und seine Zeit'],text:['From a house in Ajaccio to an island in the South Atlantic: paintings and portraits, his hat and his camp bed, the soldiers and the battles on the table, and those who paid for it all.','Von einem Haus in Ajaccio zu einer Insel im Südatlantik: Gemälde und Porträts, sein Hut und sein Feldbett, die Soldaten und die Schlachten auf dem Tisch, und die, die für alles bezahlten.'],
      halls:napoleonHalls.map(({title,dates,text,wall,hang,stand,battles})=>({title,dates:same(dates),text,wall,course:battles.length?battles.map(fight):undefined,hanging:hang.map(item),standing:stand.map(item)}))},
    {id:'march',tab:march.name,halls:[]}
  ]})
  // The battles and the result of a marshal in one line, as beside his portrait on the website.
  const rated=id=>{
    const m=marshals.get(id)
    if(!m)return []
    const {won,open,lost}=tally(m),led=tally(m,'led'),{total}=rate(m)
    return [[`Battles: ${won} won, ${open} undecided, ${lost} lost. In command: ${led.won}, ${led.open}, ${led.lost}. Our rating: ${total} of 100`,`Schlachten: ${won} gewonnen, ${open} unentschieden, ${lost} verloren. Selbst geführt: ${led.won}, ${led.open}, ${led.lost}. Unsere Wertung: ${total} von 100`]]
  }
  await save('museums/napoleon-pieces',[...pieces.values()].filter(p=>p.kind==='person'||p.kind==='work').map(p=>{
    const [w,h,,author,licence]=pictures[p.id],work=p.kind==='work',size=n=>n.toFixed(2)
    return {id:p.id,hall:[p.hall.number,p.hall.title],wall:p.hall.wall,name:p.name,picture:folder+(work?`large/${p.id}.avif`:p.id+'.webp'),ratio:+(w/h).toFixed(3),work:work||undefined,
      about:work?[both(l=>p.painter[+(l==='de')]+', '+when(p.year)[+(l==='de')]),p.where,p.size&&both(l=>{const text=`${size(p.size[0])} × ${size(p.size[1])} m`;return l==='de'?text.replaceAll('.',','):text})].filter(Boolean):[same(p.years),p.role,...rated(p.id)],
      text:p.text,links:links(p),credit:both((l,t)=>t('Picture: ','Bild: ')+(author?author+', ':'')+(licence==='Public domain'?t('public domain','gemeinfrei'):licence)+', Wikimedia Commons')}
  }))
  await save('napoleon/tables',of('object').map(p=>({kind:'object',id:p.id,halls:['napoleon'],name:p.name,ask:p.what,when:p.what,entries:[],picture:`${folder}object-${p.id}.webp`,text:p.text,note:p.note,links:links(p)})))
  await save('napoleon/march',{advance,retreat,wings,cold:cold.map(([lon,degrees,...date])=>({lon,degrees,celsius:celsius(degrees),date})),places:towns.map(([lon,lat,name])=>({at:[lon,lat],name:[name[0],name[1]||name[0]]})),
    steps:steps.map(({day,men,date,title,text,links})=>({day,men,date,title,text,links:links.map(link)})),links:event('march')})
}

/** The museum of writers: halls with portraits and a shelf of books, a page for each writer, and the room of Theodor Fontane. */
async function literature(out,save,known){
  const {writers,licences}=await load('writers/writers.json'),charts=await load('writers/maps.json'),room=await load('writers/fontane.json'),folder='museums/writers/'
  await mkdir(out+'/'+folder,{recursive:true})
  await Promise.all([...writers.filter(w=>w.portrait).map(({id})=>copyFile(`public/writers/people/${id}.webp`,`${out}/${folder}${id}.webp`)),copyFile('public/writers/brandenburg.webp',out+'/'+folder+'brandenburg.webp')])
  const when=([year,about])=>both(l=>yearName(year,!about,l==='de')),picture=w=>w.portrait?`${folder}${w.id}.webp`:undefined,works=writers.reduce((sum,w)=>sum+w.works.length,0)
  const lived=({born,died})=>{const from=born&&when(born),to=died&&when(died);return from&&to?from.map((year,i)=>year+' – '+to[i]):from?['born '+from[0],'geboren '+from[1]]:['died '+to[0],'gestorben '+to[1]]}
  // The guests from England wrote in English, all others in German.
  const guest=w=>w.hall===10,title=(written,other,english)=>english?[written,other||written]:[other||written,written]
  // The books of a hall by year, as thick and tall as on the website.
  const shelf=people=>people.flatMap((w,i)=>w.works.map((work,number)=>({w,work,number,colour:authors.cloth[i%authors.cloth.length]}))).sort((a,b)=>a.work[0][0]-b.work[0][0]).map(({w,work:[year,written,other],number,colour},i)=>{
    const text=written.length,high=184+(text*7+i*13)%34,lines=Math.ceil(text*6.7/(high-(year[0]<1840?100:82)))
    return {written,title:title(written,other,guest(w)),who:w.name,year:year[0],colour,label:authors.labels[authors.cloth.indexOf(colour)],binding:authors.binding(year[0]),high,thick:27+lines*13+(text*5+i)%8,go:['writer',w.id,String(number)]}
  })
  await save('museums/writers',{title:['Museum of writers','Museum der Schriftsteller'],views:[
    {id:'halls',tab:['Halls','Säle'],text:[`${writers.length} writers and ${works} of their books, from the minnesingers to Herta Müller. In the last hall wait three guests from England.`,`${writers.length} Schriftsteller und ${works} ihrer Bücher, von den Minnesängern bis Herta Müller. Im letzten Saal warten drei Gäste aus England.`],
      note:['The choice is ours, and many who belong here are missing. Portraits of the Middle Ages were painted long after the lives of the poets. The bindings are invented, only their style follows the time of the book: leather, then stamped cloth, then linen. Books of one colour in a hall belong to one writer.','Die Auswahl ist unsere, und viele, die hierher gehören, fehlen. Die Bilder des Mittelalters entstanden lange nach dem Leben der Dichter. Die Einbände sind erfunden, nur ihre Art folgt der Zeit des Buches: Leder, dann geprägtes Leinen, dann schlichtes. Bücher einer Farbe gehören in einem Saal zu einer Person.'],
      halls:authors.halls.map(({title,dates,text,wall},i)=>{
        const people=writers.filter(w=>w.hall===i+1)
        return {title,dates:[dates[0],dates.at(-1)],text,wall,hanging:people.map(w=>({picture:picture(w),ratio:.8,frame:'gilt',name:w.name,lines:[lived(w),w.short],go:['writer',w.id]})),books:shelf(people)}
      })},
    {id:'fontane',tab:['Fontane’s room','Fontanes Zimmer'],halls:[]}
  ]})
  await save('museums/writers-people',writers.map(w=>{
    const map=charts[w.id],{quote:q,portrait}=w
    return {id:w.id,name:w.name,lived:lived(w),home:w.land,room:authors.halls[w.hall-1].title,wall:authors.halls[w.hall-1].wall,year:w.works[0][0][0],picture:picture(w),short:w.short,text:w.life,
      credit:portrait?both((l,t)=>(portrait[3]==='i'?t('Imagined later. ','Später erdacht. '):'')+(portrait[1]||'Wikimedia Commons')+', '+(l==='de'?licences[portrait[2]][0].replace('Public domain','gemeinfrei'):licences[portrait[2]][0])):['We found no picture of this writer that is free to use.','Wir haben kein Bild gefunden, das frei verwendet werden darf.'],
      quote:q?{said:q[0],other:guest(w)?[q[4]||'',q[1]||'']:[q[1]||'',q[4]||''],from:[q[2],q[3]]}:undefined,
      works:w.works.map(([year,written,other,en,de])=>({when:when(year),title:title(written,other,guest(w)),written,text:[en,de]})),
      land:map?.[0],dots:map?.[1],places:lifePlaces(w.places),
      events:w.events.map(([year,en,de,exact])=>{
        const event=known.get(year+en)
        if(!event)throw Error('No event for the writer '+w.id+': '+year+' '+en)
        return {when:when([year,!exact]),name:[en,de],event}
      }),
      kin:w.kin.map(([id,...why])=>({id,why})),sources:w.sources.map(([name])=>name)}
  }))
  await save('museums/writers-fontane',{
    life:room.life.map(([year,title,titel,en,de])=>({year,title:[title,titel],text:[en,de]})),
    novels:room.novels.map(([year,written,other,en,de,said])=>({year,written,title:title(written,other),text:[en,de],quote:said?{said:said[0],other:[said[1],''],from:[said[2],said[3]]}:undefined})),
    truth:room.truth.map(([title,titel,en,de])=>({title:[title,titel],text:[en,de]})),
    poems:room.poems.map(({id,year,title,other,about,verses})=>({id,year,written:title,title:[other||title,title],about,verses:verses.map(verse=>[verse.map(line=>line[1]).join('\n'),verse.map(line=>line[0]).join('\n')])})),
    volumes:fontane.volumes.map(([name,year,colour])=>({name,year,colour})),
    places:room.places.map(([x,y,book,name,en,de])=>({at:[x,y],book:book-1,name,text:[en,de]})),
    names:fontane.names.map(([x,y,name,water])=>({at:[x,y],name,water:!!water})),
    picture:folder+'brandenburg.webp'
  })
}

/** The museum of chemistry: the periodic table, a page for each element with its model, and the experiments. */
async function chemistry(out,save){
  const stills=await load('../src/chemistry/stills.json'),folder='museums/chemistry/',picture=sign=>folder+sign+'.webp',ratio=sign=>+(stills[sign][0]/stills[sign][1]).toFixed(3)
  await mkdir(out+'/'+folder+'labs',{recursive:true})
  await Promise.all([...elements.map(({sign})=>copyFile(`public/chemistry/elements/${sign}.webp`,out+'/'+picture(sign))),...experiments.map(({id})=>copyFile(`public/chemistry/labs/${id}.webp`,`${out}/${folder}labs/${id}.webp`)),copyFile('public/chemistry/case.webp',out+'/'+folder+'case.webp')])
  const num=(value,digits,l)=>value.toLocaleString(l,{minimumFractionDigits:digits,maximumFractionDigits:digits}),say=run=>both((l,t)=>run((v,digits=0)=>num(v,digits,l),t))
  const degrees=k=>say(n=>n(k-273.15,Math.abs(k-273.15)<100?1:0)+' °C'),share=v=>say((n,t)=>v>=1e3?n(v/1e4,v<1e4?2:1)+' %':v>=.001?n(v,v<.01?3:v<1?2:v<10?1:0)+t(' g in a tonne',' g je Tonne'):t('less than 1 g in 1000 tonnes','weniger als 1 g in 1000 Tonnen'))
  // The same words as on the page of the website, src/chemistry/elementPage.js.
  const units=[[31556926,['year','years'],['Jahr','Jahre']],[86400,['day','days'],['Tag','Tage']],[3600,['hour','hours'],['Stunde','Stunden']],[60,['minute','minutes'],['Minute','Minuten']],[1,['second','seconds'],['Sekunde','Sekunden']]],large=[[1e18,'quintillion','Trillion'],[1e15,'quadrillion','Billiarde'],[1e12,'trillion','Billion'],[1e9,'billion','Milliarde'],[1e6,'million','Million']]
  const lasts=seconds=>say((n,t)=>{
    const [size,en,de]=units.find(([s])=>seconds>=s*1.5)||units.at(-1),many=seconds/size,big=large.find(([v])=>many>=v),v=big?many/big[0]:many
    return `${n(v,v<10?v%1?1:0:0)} ${big?t(big[1],big[2]+(v===1?'':big[2].endsWith('e')?'n':'en'))+' ':''}${t(...[en,de].map(pair=>pair[many===1?0:1]))}`
  })
  const same=text=>[text,text],small='⁰¹²³⁴⁵⁶⁷⁸⁹',raised=text=>text.replace(/(\d[spdf])(\d*)/g,(_,shell,many)=>shell+(many||'1').replace(/\d/g,d=>small[d]))
  const facts=e=>{
    const {year}=found[e.number-1],{melts,boils}=e,list=[[['Atomic mass','Atommasse'],Number.isInteger(e.mass)&&e.half?same(`[${e.mass}]`):say(n=>n(e.mass,e.mass<100?3:2))]]
    if(e.density)list.push([['Density','Dichte'],e.density<.02?say(n=>n(e.density*1000,2)+' g/l'):say(n=>n(e.density,2)+' g/cm³')])
    if(boils&&(!melts||boils<melts)&&e.number!==2)list.push([['Turns to gas at','Wird zu Gas bei'],degrees(boils)])
    else{if(melts)list.push([['Melts at','Schmilzt bei'],degrees(melts)]);if(boils)list.push([['Boils at','Siedet bei'],degrees(boils)])}
    list.push([['Found','Gefunden'],year===0?['since antiquity','seit der Antike']:year<1600?[`about ${year===1250?1250:1500}`,`um ${year===1250?1250:1500}`]:same(String(year))])
    if(e.crust)list.push([['In the Earth’s crust','In der Erdkruste'],share(e.crust)])
    list.push(e.half?[[`Half-life of form ${e.half[0]}`,`Halbwertszeit der Form ${e.half[0]}`],lasts(e.half[1])]:[['Stable forms','Stabile Formen'],same(String(e.stable))])
    list.push([['Electrons in shells','Elektronen in Schalen'],same(e.shells.join(' · '))],[['Order of the electrons','Ordnung der Elektronen'],same(raised(e.config))])
    return list.map(([name,value])=>({name,value}))
  }
  const hallOf=id=>elementHalls.findIndex(h=>h.id===id),lab=own=>({name:own.title,go:['chemistry',own.id]}),bench=id=>benches.find(b=>b.id===id)
  const tables=[
    ...elements.map(e=>{
      const discovery=e.entry&&[{name:['How it was discovered','Zur Entdeckung'],go:['science',e.entry]}]
      return {kind:'element',id:e.sign,halls:['elements'],name:[`${e.name[0]} (${e.sign})`,`${e.name[1]} (${e.sign})`],ask:e.shown,when:same(e.number+' · '+e.sign),entries:[],picture:picture(e.sign),text:e.text,
        note:e.hall==='atoms'||e.shown[0].startsWith('Nothing')?['Nobody has seen this element. The empty jar stands for that.','Dieses Element hat niemand gesehen. Dafür steht die leere Glocke.']:['The model is built after photographs and descriptions, it is not a scan. Values: CRC Handbook of Chemistry and Physics, IUPAC, NUBASE2020.','Das Modell ist nach Fotografien und Beschreibungen gebaut, kein Scan. Werte: CRC Handbook of Chemistry and Physics, IUPAC, NUBASE2020.'],
        links:[...experiments.filter(own=>own.signs?.includes(e.sign)).map(lab),...discovery||[]],facts:facts(e),lines:lines[e.sign],...chemistryOf(e.sign)}
    }),
    ...experiments.map(own=>({kind:'chemistry',id:own.id,halls:['chemistry'],name:own.title,ask:own.ask,entries:[],picture:`${folder}labs/${own.id}.webp`,text:own.text,
      links:[...(own.signs||[]).map(sign=>({name:elements.find(e=>e.sign===sign).name,go:['element',sign]})),...own.entry?[{name:['How it was discovered','Zur Entdeckung'],go:['science',own.entry]}]:[]]}))]
  await save('chemistry/tables',tables)
  await save('chemistry/shelf',mixShelf())
  await save('museums/chemistry',{title:['Museum of chemistry','Museum der Chemie'],views:[
    {id:'cabinet',tab:['Periodic table','Periodensystem'],title:['Everything there is','Alles, was es gibt'],text:['118 elements make up the world, from hydrogen to oganesson. Each stands here behind glass, as it looks, and where nobody has ever seen one the jar is empty.','118 Elemente bilden die Welt, vom Wasserstoff bis zum Oganesson. Jedes steht hier hinter Glas, wie es aussieht, und wo noch niemand eines gesehen hat, bleibt die Glocke leer.'],halls:[]},
    {id:'mix',tab:['Combine','Kombinieren'],title:['What happens if …','Was geschieht, wenn …'],text:['Put up to three elements or substances together, heat them, press them, strike a spark. What comes out is calculated from measured energies.','Geben Sie bis zu drei Elemente oder Stoffe zusammen, erhitzen Sie sie, setzen Sie sie unter Druck, schlagen Sie einen Funken. Was entsteht, wird aus gemessenen Energien berechnet.'],
      note:['A thought experiment, never a recipe: many of these mixtures burn, burst or poison.','Ein Gedankenexperiment, nie eine Anleitung: Viele dieser Mischungen brennen, platzen oder vergiften.'],halls:[]},
    {id:'halls',tab:['Halls','Säle'],halls:elementHalls.map(h=>{
      const own=elements.filter(e=>e.hall===h.id)
      return {title:h.title,wall:h.wall,text:h.text,dates:own.length===1?undefined:[own.length+' elements',own.length+' Elemente'],standing:own.map(e=>({picture:picture(e.sign),ratio:ratio(e.sign),name:e.name.map(name=>e.sign+'  '+name),lines:[e.shown],go:['element',e.sign]}))}
    })},
    {id:'lab',tab:['Laboratory','Labor'],halls:[
      {title:['Laboratory','Labor'],wall:'#3d5560',text:invitation,hanging:experiments.map(own=>({picture:`${folder}labs/${own.id}.webp`,ratio:1.778,frame:'black',name:own.title,lines:[own.ask],go:['chemistry',own.id]}))},
      {title:['More tables with experiments','Weitere Experimentiertische'],wall:'#5a5f66',text:['These stand in the museum of science.','Sie stehen im Museum der Wissenschaft.'],hanging:[...['chemistry','minerals'].map(id=>({picture:`science/labs/bench-${id}.webp`,ratio:1.778,frame:'black',name:bench(id).name,lines:[bench(id).text],go:['bench',id]})),
        ...['spectrum','table'].map(id=>labs.find(l=>l.id===id)).map(l=>({picture:`science/labs/${l.id}.webp`,ratio:1.778,frame:'black',name:l.title,lines:[l.ask],go:['lab',l.id]}))]}
    ]}
  ],elements:elements.map((e,i)=>({sign:e.sign,name:e.name,at:cell(e.number),hall:hallOf(e.hall),melts:e.melts,boils:e.boils,density:e.density,crust:e.crust,year:found[i].year})),
  elementHalls:elementHalls.map(h=>({name:h.title,tone:h.tone}))})
}

async function maps(out,pair){
  const items=[]
  for(const r of regions)for(const [i,m] of r.maps.entries()){
    const picture='museums/maps/'+m.id.replace('/','-')+'.avif'
    await copyFile('public/'+smallFile(m),out+'/'+picture)
    items.push({r,m,item:{picture,ratio:shapes[m.id]||shapes[r.id],frame:m.made<1800?'gilt':m.made<1900?'walnut':'black',name:pair(m.name),go:['map',r.id,String(i)]}})
  }
  items.sort((a,b)=>byAge(a.m,b.m))
  const shown=(list,place)=>list.map(({r,m,item})=>({...item,lines:[place?pair(m.year).map((year,i)=>year+' · '+pair(r.name)[i]):pair(m.year),pair(m.maker)]}))
  const count=n=>n>1?[n+' maps',n+' Karten']:undefined,painted=groups=>groups.filter(g=>g.list.length).map(({list,wall,title,text,place,dates},i)=>({title,wall:wall||colours[i%colours.length],dates:dates||count(list.length),text,hanging:shown(list,place!==false)}))
  const makers=Map.groupBy(items,x=>makerOf(x.m)),single=items.filter(x=>makers.get(makerOf(x.m)).length===1)
  return {title:['Old maps','Alte Karten'],views:[
    {id:'place',tab:['By landscape','Nach Landschaft'],halls:painted(regions.map(r=>({title:pair(r.name),wall:rooms[r.id][0],text:rooms[r.id].slice(1,3),place:false,dates:pair(r.country).map((c,i)=>r.maps.length>1?c+' · '+count(r.maps.length)[i]:c),list:items.filter(x=>x.r===r)})))},
    {id:'age',tab:['By age','Nach Alter'],halls:painted(ages.map(([name,from,to])=>({title:pair(name),list:items.filter(({m})=>m.made>=from&&m.made<to)})))},
    {id:'maker',tab:['By maker','Nach Verfasser'],halls:painted([...[...makers].filter(([,own])=>own.length>1).sort((a,b)=>b[1].length-a[1].length).map(([name,list])=>({title:pair(name),list})),{title:pair('Other makers'),list:single}])}
  ]}
}

// Nobody taps on a television.
const chosen=[[/A tap on a face or a name tells more\./,'Choose a face to learn more.'],[/Ein Tipp auf ein Gesicht oder einen Namen erzählt mehr\./,'Wählen Sie ein Gesicht, um mehr zu erfahren.'],[/A tap opens/,'Choose a writer to open'],[/Ein Tipp öffnet/,'Wählen Sie einen Autor und öffnen Sie']]
const wing=({id,tab,title,text,note})=>({id,tab,title,note,text:text.map(words=>chosen.reduce((words,[from,to])=>words.replace(from,to),words))})
/** Something on show for a person. shape is that of public/lineages/cut/museum.json. */
async function person(out,folder,key,shape,panel){
  if(!shape)return {}
  const [kind,width,height]=shape,ratio=Math.round(width/height*1000)/1000
  if(kind==='panel')return {kind,picture:panel,ratio}
  const picture=`museums/rulers/${folder}-${key}.webp`
  await copyFile(`public/lineages/cut/${folder}/${key}.webp`,out+'/'+picture)
  return {kind,picture,ratio}
}
const placed=(people,frame)=>{
  const of=test=>people.filter(({kind})=>test(kind)).map(({kind,first,...item})=>item)
  return {hanging:of(kind=>kind==='panel').map(item=>({...item,frame})),standing:of(kind=>!kind||kind==='bust'),coins:of(kind=>kind==='coin')}
}
async function romans(out){
  const data=await load('lineages/rome.json'),{fetch}=globalThis
  data.people=new Map(data.people.map(p=>[p.key,Object.assign(p,{folder:'rome',ruler:Boolean(p.terms)&&p.group!=='-'})]))
  // consuls.js reads its data as the website does.
  globalThis.fetch=async url=>new Response(await readFile('public/'+url.replace('./','')))
  await addConsuls(data).finally(()=>{globalThis.fetch=fetch})
  const {people,groups,offices}=data,{rome:cut}=await load('lineages/cut/museum.json'),rooms=new Map(romanHalls.map(room=>[room.id,[]]))
  // The office somebody is here for, and when, as in src/rulersRome.js.
  const held=(p,l,t)=>{
    const id=Object.keys(offices).find(id=>p.terms.some(term=>term[0]===id)),years=p.terms.filter(term=>term[0]===id).map(([,a,b])=>spanText(a,b,l)),era=text=>/\D+$/.exec(text)?.[0]
    return `${t(...offices[id])} ${years.slice(0,4).map((text,i,all)=>era(text)&&all[i+1]&&era(all[i+1])===era(text)?text.slice(0,-era(text).length):text).join(', ')}${years.length>4?' …':''}`
  }
  for(const p of people.values()){
    const {ruler}=p
    if(!p.terms||!ruler&&!cut[p.key])continue
    const first=yearOf(p.terms[0][1]),room=romanHalls.find(room=>ruler?room.groups?.includes(p.group):room.years&&first>=room.years[0]&&first<=room.years[1])
    if(!room)continue
    const caption=p.picture?!usual.test(p.picture.caption[0])&&p.picture.caption:['No portrait is known','Kein Bildnis bekannt']
    rooms.get(room.id).push({first,...await person(out,'rome',p.key,cut[p.key],`lineages/${p.folder}/${p.key}.webp`),name:[p.name[0],p.name[1]||p.name[0]],lines:[both((l,t)=>held(p,l,t)),caption].filter(Boolean),go:['rome',p.key]})
  }
  return {...wing(rome),halls:romanHalls.map(room=>{
    const own=(room.groups||[]).map(id=>groups.find(g=>g.id===id)),named=own[0]?.name.map(name=>name.split(/, (?=\d)/))
    return {title:room.name||named.map(n=>n[0]),dates:room.dates||named.map(n=>n[1]),wall:room.wall,text:room.text||[0,1].map(i=>own.map(g=>g.text[i]).join(' ')),consuls:room.years?true:undefined,...placed(rooms.get(room.id).sort((a,b)=>a.first-b.first),'panel')}
  })}
}
async function japanese(out){
  const {people,groups}=await load('lineages/shoguns.json'),{shoguns:cut}=await load('lineages/cut/museum.json'),halls=[]
  for(const group of groups){
    const own=[],years=[]
    for(const p of people)if(p.terms&&p.group===group.id){
      const note=!p.picture?['No portrait is known','Kein Bildnis bekannt']:unlike.test(p.picture.caption[0])&&['Not a certain likeness','Kein gesichertes Bildnis']
      own.push({...await person(out,'shoguns',p.key,cut[p.key],`lineages/shoguns/${p.key}.webp`),name:[p.name[0],p.name[1]||p.name[0]],lines:[p.native&&[p.native,p.native],both(l=>p.terms.map(([,a,b])=>spanText(a,b,l)).join(', ')),note].filter(Boolean),go:['shoguns',p.key]})
      years.push(...p.terms.flatMap(([,a,b])=>[yearOf(a),yearOf(b)]))
    }
    if(own.length)halls.push({title:group.name,wall:scrolls[group.id],dates:both(l=>spanText(String(Math.min(...years)),String(Math.max(...years)),l)),text:group.text,...placed(own,'scroll')})
  }
  return {...wing(shoguns),halls}
}
async function writers(out){
  const {groups,people,pictures}=await load('historians/map.json'),{historians:cut}=await load('lineages/cut/museum.json')
  return {...wing(historians),halls:await Promise.all(groups.map(async([,...name],group)=>{
    const own=[],quotes=[]
    for(const [key,of,short,kurz,en,de,,,,,,{dates,quote}] of people)if(of===group){
      own.push({...await person(out,'historians',key,cut[key],`art/people/${key}.webp`),name:[en,de],lines:[dates,pictures[key]?.slice(4,6)||['No portrait is known','Kein Bildnis bekannt']],go:['historian',key]})
      if(quote&&quotes.length<3)quotes.push({text:quote.slice(0,2),from:[short+', '+quote[2],kurz+', '+quote[3]]})
    }
    return {title:name.slice(0,2),wall:columns[group],text:texts[group],quotes,...placed(own,'panel')}
  }))}
}

async function monasteries(out,families,run,sips){
  const {orders}=await load('orders/map.json'),ways=await load('orders/overview.json'),{habit}=await import('../src/habits.js'),place=new Map(ways.map((way,k)=>[way[0],k])),plans=cities.filter(c=>c.region==='monasteries'),numbers=n=>n.toLocaleString('en')
  const paint=async(svg,file,wide,high,...how)=>{
    const from=out+'/museums/'+file+'.svg'
    await writeFile(from,svg.replace('fill="#0002"','fill="#000" fill-opacity=".13"').replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" `))
    await run(sips,['-s','format',...how,from,'--out',out+'/museums/'+file+(how[0]==='png'?'.png':'.jpg')])
    await run('/bin/rm',[from])
  }
  // sips does not know that the light edge of a text lies below it.
  const work=(await readdir('public/orders/plans')).filter(f=>f.endsWith('.svg')).map(file=>async()=>paint((await readFile('public/orders/plans/'+file,'utf8')).replace(/ xmlns="[^"]*"/,'').replace(/ stroke="[^"]*" stroke-width="\d+" paint-order="stroke"/g,''),'plans/'+file.slice(0,-4),640,480,'jpeg','-s','formatOptions','70'))
  // The width of each picture in metres, from its scale.
  const wide=new Map(await Promise.all(plans.map(async({id})=>{
    const found=/viewBox="0 0 (\d+) .* d="M12 226v4h([\d.]+)v-4"\/><text[^>]*>([\d,]+) m</.exec(await readFile(`public/orders/plans/${id}.svg`,'utf8'))
    if(!found)throw Error('No scale in the plan '+id)
    return [id,Math.round(found[1]/found[2]*found[3].replace(',',''))]
  })))
  const second=[],own=families=>orders.map((o,k)=>k).filter(k=>orders[k][0]===families)
  const span=k=>{
    const year=orders[k][3],[end,sort]=ways[k][3],early=['E','O'].includes(orders[k][0])&&year<=500
    return both((l,t)=>{const from=(early?t('c. ','um '):'')+year;return sort===0?t(from+' to today',from+' bis heute'):sort===3?t('from '+from,'ab '+from):from+'–'+(sort===1?end:t((Math.floor(end/100)+1)+'th century',(Math.floor(end/100)+1)+'. Jahrhundert'))})
  }
  const nameOf=k=>orders[k].slice(1,3),framed=(plan,k)=>({picture:`museums/plans/${plan.id}.jpg`,ratio:4/3,frame:'plan',name:plan.name,lines:[k===undefined?undefined:nameOf(k),['As in '+plan.usual,'Stand '+plan.usual]].filter(Boolean),
    go:['plan',plan.id],at:(['meteora','subiaco'].includes(plan.id)?plan.also[0].slice(2):plan.view).slice(0,2),wide:wide.get(plan.id),years:[Math.max(plan.span[0],plan.usual-100),Math.min(plan.span[1],plan.usual)]})
  const planOf=new Map(plans.map(plan=>[plan.id,plan])),named=family=>families[family].slice(1,3)
  const halls=Object.keys(walls).map(family=>{
    const standing=[],bare=[],houses=own(family).reduce((sum,k)=>sum+orders[k][7],0)
    for(const k of own(family)){
      const figures=figuresOf(ways[k],family)
      if(!figures.length)bare.push({name:nameOf(k),lines:[span(k)],go:['order',ways[k][0]]})
      figures.forEach(([who,spec],i)=>{
        const first=i===0&&ways[k][7],picture=first?`orders/${ways[k][0]}.png`:`museums/plans/${ways[k][0]}-${i}.png`
        if(!first)second.push([spec,ways[k][5],picture.slice(8,-4)])
        standing.push({picture,ratio:52/111,name:nameOf(k),lines:[who,span(k)],go:['order',ways[k][0]]})
      })
    }
    const hanging=own(family).flatMap(k=>(planOrders[ways[k][0]]||[]).map(id=>framed(planOf.get(id),k))).slice(0,3)
    return {title:named(family),wall:walls[family],dates:[numbers(houses)+' houses',houses.toLocaleString('de')+' Häuser'],hanging,standing,others:bare}
  })
  const above=[...'EOBHWADKMF'].map(family=>({title:named(family),wall:walls[family],list:plans.filter(plan=>orderOf[plan.id]&&orders[place.get(orderOf[plan.id])][0]===family)}))
  above.push({title:['Early monasteries of Ireland and Britain','Frühe Klöster Irlands und Britanniens'],wall:'#5b6b66',list:planOrders[''].map(id=>planOf.get(id))})
  // Who prays holds a candle, who reads a book, and at meals there is a bowl.
  const held={p:'c',r:'t',m:'n'},life=days.map(({name,about,figure:[key,which],parts},i)=>{
    const spec=figuresOf(ways[place.get(key)],orders[place.get(key)][0])[which][1]
    for(const prop of ['','c','t','n'])second.push([spec,prop,`plans/day-${i}${prop}`])
    return {name,about,parts:parts.map(([from,kind,...what])=>({from,kind,what,picture:`museums/plans/day-${i}${held[kind]||''}.png`}))}
  })
  work.push(...second.map(([spec,prop,file])=>()=>paint(habit(spec,prop),file,260,555,'png')))
  await Promise.all(Array.from({length:6},async()=>{for(let next;next=work.pop();)await next()}))
  return {title:['Monks and nuns','Mönche und Nonnen'],views:[
    {id:'halls',tab:['Halls','Säle'],halls},
    {id:'houses',tab:['Monasteries','Klöster'],title:[plans.length+' monasteries from above',plans.length+' Klöster von oben'],text:['Churches are red, other buildings brown, north is at the top. Each opens on the map, where it grows through the years.','Kirchen sind rot, andere Gebäude braun, Norden ist oben. Jeder Plan öffnet sich auf der Karte, wo das Kloster durch die Jahre wächst.'],
      halls:above.filter(({list})=>list.length).map(({title,wall,list})=>({title,wall,dates:list.length>1?[list.length+' ground plans',list.length+' Grundrisse']:['1 ground plan','1 Grundriss'],hanging:list.map(plan=>framed(plan,place.get(orderOf[plan.id])))}))},
    {id:'built',tab:['How they were built','Wie sie gebaut waren'],halls:[]},{id:'day',tab:['Daily life','Alltag'],halls:[]}
  ],models:models.map(({rooms,...model})=>({...model,rooms:rooms.map(([kind,d,at,name,text])=>({kind,path:typeof d==='string'?d:`M${d[0]} ${d[1]}H${d[0]+d[2]}V${d[1]+d[3]}H${d[0]}Z`,at,name,text}))})),
    days:life,hours:Object.entries(hours).map(([id,[en,de,tone]])=>({id,name:[en,de],tone})),offices:offices.map(([en,de,text,wort])=>({name:[en,de],text:[text,wort]}))}
}
