// The museums of a country's history (src/countries) for the TV app: their halls, a page for each exhibit, the maps of the borders, the inscribed stones with
// the guide to reading them, and the way from the bench of a mastaba to the pyramid. TV/MuseumTV.swift and TV/CountryTV.swift show them.
import {copyFile,mkdir,readFile,rm,writeFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {battles as fought} from '../src/battles/index.js'
import {planeModels} from '../src/airRegister.js'
import {castles3d} from '../src/castles/index.js'
import {countries} from '../src/countries/index.js'
import {inventions,kindOf} from '../src/countries/borrowed.js'
import {djoser,scene,steps as tombs} from '../src/countries/egypt/bench.js'
import {landModels} from '../src/land/register.js'
import {trainModels} from '../src/trains/data.js'
import {byId as homes} from '../src/everyday/homes.js'
import {cityLink,cityOf} from '../src/links.js'
import {pieces as napoleon} from '../src/napoleonMuseum/halls.js'
import {startCities} from '../src/startCities.js'
import {short,signs,steps as lessons} from '../src/stones/guide.js'
import {isSign,letters,printed} from '../src/stones/letters.js'
import {carve,grounds,lines} from '../src/stones/stone.js'
import {pieces as wars} from '../src/worldWars/halls.js'
import {sites} from '../src/siteMuseum/halls.js'

const json=async file=>JSON.parse(await readFile(file,'utf8')),ratio=([w,h])=>+(w/h).toFixed(3),both=text=>Array.isArray(text)?text:[text,text]
const model=['Model in 3D','Modell in 3D']
/** Years as src/countries/page.js and borders.js write them. */
const yearOf=year=>typeof year==='string'?[year,year.replace('c. ','um ').replace(' BCE',' v. Chr.')]:year
const mapYear=year=>year<0?[`${-year} BCE`,`${-year} v. Chr.`]:both(String(year))
export const span=([from,to])=>['BCE','v. Chr.'].map((before,i)=>from<0&&to<0?`${-from}–${-to} ${before}`:from<0?`${-from} ${before} – ${to}${to<1000?[' CE',' n. Chr.'][i]:''}`:`${from}–${to}`)

/** Where an address of the website leads in the app. Events need their number, everything else the app reads itself. */
export function wayTo(href,known,area){
  const [name,query]=href.slice(1).split('?'),asked=new URLSearchParams(query)
  if(name!=='history')return ['link',href]
  const title=asked.get('event')
  if(title){
    const cut=title.indexOf(' '),event=known.get(title.slice(0,cut)+title.slice(cut+1))
    if(!event)throw Error('A museum leads to an event that is not there: '+title)
    return ['event',asked.get('area')||area,String(event)]
  }
  if(asked.get('story'))return ['link','#story?id='+asked.get('story')]
  if(asked.get('plan')&&sites.has(asked.get('plan')))return ['site',asked.get('plan')]
  return ['area',asked.get('area')||area]
}

// The themes of a museum that tells of several peoples.
const american={Y:['the Maya','die Maya'],Z:['the Aztecs','die Azteken'],I:['the Inca','die Inka']}

/* An inscription, drawn by src/stones/stone.js into these plain objects instead of a page, and written down as paths. */
const plain=name=>{
  const el={name,attributes:{},children:[],style:{setProperty(){}},setAttribute(key,value){el.attributes[key]=String(value)},append(...list){el.children.push(...list)}}
  return el
}
function stoneOf(stone){
  const given=globalThis.document
  globalThis.document={createElementNS:(_,name)=>plain(name)}
  let svg
  try{svg=carve(stone)}finally{globalThis.document=given}
  const [,,wide,high]=svg.attributes.viewBox.split(' ').map(Number),words=stone.words.filter(w=>w!=='/'),greek=words.some(w=>w[4]&&/\p{Script=Greek}/u.test(w[1])),latin=words.some(w=>/^[\p{Script=Latin}\W\d]+$/u.test(w[1]))
  const at=text=>{const [,x,y,scale]=/translate\(([-\d.]+)[ ,]([-\d.]+)\)(?: scale\(([\d.]+)\))?/.exec(text);return [+x,+y,+(scale||1)]}
  // [path, x, y, size, look, word]: look is cut, hurt or lost, and a sign is filled.
  const cuts=[],fields=[]
  const cut=(g,word)=>{
    const [look,sign]=g.attributes.class.split(' '),[x,y,scale]=at(g.attributes.transform)
    for(const p of g.children)if(p.attributes.class==='dark')cuts.push({d:p.attributes.d,x,y,scale,look,sign:sign?true:undefined,word})
  }
  for(const g of svg.children){
    if(g.attributes.class==='cut')cut(g,-1)
    if(g.attributes.class!=='word')continue
    const word=+g.attributes['data-word']
    for(const el of g.children){
      if(el.name==='rect')fields.push([word,...['x','y','width','height'].map(key=>+el.attributes[key])])
      else cut(el,word)
    }
  }
  // Joined letters stand under an arc, lost ones in brackets, damaged ones with a dot below, as in src/stones/page.js.
  const typed=list=>{
    let out='',open=false
    list.filter(s=>!s.end&&!s.gap).forEach((s,i,all)=>{
      if(s.lost&&!open){out+='[';open=true}
      const own=[...s.c]
      out+=own.length>1?own.map(printed).join('\u0361'):printed(s.c)+(s.hurt?'\u0323':'')+(s.bar?'\u0305':'')
      if(s.lost&&!all[i+1]?.lost){out+=']';open=false}
    })
    return out
  }
  const rows=lines(stone),signs=rows.flat(),keys=[signs.some(s=>s.lost)&&['[ ] lost, drawn dashed on the stone','[ ] verloren, im Stein gestrichelt'],signs.some(s=>s.hurt)&&['dot below: damaged','Punkt darunter: beschädigt'],signs.some(s=>[...s.c||''].length>1)&&['arc: letters cut as one','Bogen: verbundene Buchstaben'],words.some(w=>w[1].includes('('))&&['( ) added: left out by the stonecutter','( ) ergänzt: vom Steinmetz abgekürzt']].filter(Boolean)
  return {wide,high,ground:grounds[stone.ground],edge:svg.children.find(el=>el.attributes.class==='edge').attributes.d,cuts,fields,
    words:words.map(([carved,whole,en,de,said])=>({carved:typed(letters(carved).filter(s=>!isSign(s.c||''))),whole:whole.normalize('NFC')+(said?` (${said})`:''),meaning:[en,de]})),
    rows:rows.map(row=>typed(row.map((s,i)=>s.gap&&i?{c:' '}:s))),keys:[0,1].map(i=>keys.map(k=>k[i]).join(' · ')),
    from:greek&&!latin?['Translated from Greek','Aus dem Griechischen übersetzt']:['In English','Auf Deutsch'],
    paint:stone.traces?['Reconstruction. Red was found in the letters of this stone; tone and strength are our guess.','Rekonstruktion. In den Buchstaben dieses Steins fand man Rot; Ton und Kraft der Farbe sind geschätzt.']:['Reconstruction. Letters were often filled with red, so that they could be read from afar. For this stone we have no proof.','Rekonstruktion. Buchstaben wurden oft rot ausgemalt, damit man sie von weitem lesen konnte. Für diesen Stein haben wir keinen Beleg.']}
}

/** The steps from the bench to the pyramid, each as a picture. The app sets the numbers on it. sips knows no style sheets, so the lines get the looks of bench.css here. */
async function bench(out,run,sips){
  const looks={bnLine:'stroke="#8f7547" stroke-width=".35"',bnEdge:'stroke="#6b5130" stroke-width=".4"',bnLayer:'stroke="#a98d5c" stroke-width=".3" fill="none"',bnWay:'fill="none" stroke="#3d2a1b" stroke-linejoin="round" stroke-linecap="round"',bnMan:'fill="#3b1f14"'}
  await mkdir(out+'/museums/egypt/tombs',{recursive:true})
  return Promise.all(tombs.map(async({year,title,size,view:[x,y,w],stage=3,text,parts,models,link},i)=>{
    const h=w/1.5,file=`museums/egypt/tombs/${i}`
    await writeFile(`${out}/${file}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000" viewBox="${x-w/2} ${y-h/2} ${w} ${h}">${(scene().replace('<g class="bnDjoser"></g>',djoser(stage))).replace(/class="(bn\w+)"/g,(all,name)=>looks[name]||'')}</svg>`)
    await run(sips,['-s','format','jpeg','-s','formatOptions','75',`${out}/${file}.svg`,'--out',`${out}/${file}.jpg`]);await rm(`${out}/${file}.svg`)
    return {year,title,size,text,picture:file+'.jpg',parts:parts.map(([px,py,words])=>({at:[+((px-x)/w+.5).toFixed(4),+((py-y)/h+.5).toFixed(4)],text:words})),
      link:models?{name:['Walk through Saqqara in 3D','Sakkara in 3D begehen'],go:['castle','saqqara']}:link&&{name:link[1],go:['link',link[0]]}}
  }))
}

/** The stories of the museum of myths and gods, each with its whole way on one map. The app sets the numbers on it and tells the stops beside it. The colours are those of src/countries/myths/atlas.css. */
async function told(out,run,sips){
  const {spot,ways}=await import('../src/countries/myths/atlas.js'),{journeys,stopsOf}=await import('../src/countries/myths/journeys.js'),land=await json('public/countries/myths/land.json')
  const looks={greek:['#1d1815','#c7703f','#6e3115','#fff1d6'],roman:['#7a2418','#ead2a0','#a98643','#2b1a12'],egyptian:['#1f6f7c','#e6cf98','#a88748','#8f2f1c'],norse:['#222d35','#7f8d86','#46534f','#f0c169']}
  const note=['Where the old text leaves the place open, the map shows where people have looked for it.','Wo der alte Text den Ort offen lässt, zeigt die Karte, wo man ihn gesucht hat.']
  await mkdir(out+'/museums/myths/stories',{recursive:true})
  return Promise.all(journeys.map(async j=>{
    const stops=stopsOf(j),points=stops.map(spot),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),[l,right,top,foot]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]
    const w=Math.max(500,(right-l)*1.2,(foot-top)*1.25*1.5),h=w/1.5,x=(l+right-w)/2,y=(top+foot-h)/2,unit=w/1500,[sea,ground,coast,route]=looks[j.people],file=`museums/myths/stories/${j.id}`
    await writeFile(`${out}/${file}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000" viewBox="${x} ${y} ${w} ${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sea}"/><path d="${land.land}" fill="${ground}" stroke="${coast}" stroke-width="${2*unit}"/><path d="${land.lakes}" fill="${sea}"/><path d="${land.rivers}" fill="none" stroke="${sea}" stroke-width="${2*unit}"/>${j.loose?'':ways(j).map(d=>`<path d="${d}" fill="none" stroke="${route}" stroke-width="${5*unit}" stroke-linecap="round" stroke-dasharray="${unit} ${11*unit}"/>`).join('')}</svg>`)
    await run(sips,['-s','format','jpeg','-s','formatOptions','75',`${out}/${file}.svg`,'--out',`${out}/${file}.jpg`]);await rm(`${out}/${file}.svg`)
    return {year:j.told,title:j.title,size:[`${stops.length} places`,`${stops.length} Orte`],text:j.loose?['These places belong together but were no journey.','Diese Orte gehören zusammen, waren aber keine Reise.']:['Follow the numbers from place to place.','Folgen Sie den Nummern von Ort zu Ort.'],note,picture:file+'.jpg',
      parts:stops.map(([,,,name,text],i)=>({at:[+((points[i][0]-x)/w).toFixed(4),+((points[i][1]-y)/h).toFixed(4)],text:name.map((n,k)=>`${n.replace(/^\d+\. /,'')}: ${text[k]}`)}))}
  }))
}

/** busts: the exhibits of the museum of rulers, from scripts/tv-museums.mjs, by KIND:ID. */
export async function packCountries({out,save,known,busts,run,sips}){
  // The lists of pictures belong to the page and are read here from their files.
  const hooks=registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
  // The walking tours and the things to try of the museum of China and Japan are only on the website.
  const stays=([href])=>!href.startsWith('#walks'),shown=ref=>kindOf(ref)!=='walk'
  const museums=await Promise.all(Object.entries(countries).map(async([id,{title,scene,load}])=>({title,scene,...(await load()).default})))
  const stories=await told(out,run,sips)
  hooks.deregister()
  const {works,people}=await json('public/art/art.json'),art=new Map(works.map(w=>[w.id,w])),warPictures=await json('src/worldWars/pictures.json'),ownPictures=await json('src/napoleonMuseum/pictures.json'),stills=await json('src/battleMuseum/stills.json')
  const by=(list,id,kind)=>{const one=list.find(x=>x.id===id);if(!one)throw Error(`No ${kind} ${id} for the museums of countries`);return one}
  const bust=key=>{const own=busts.get(key);if(!own)throw Error('No bust '+key);return own}
  const kinds={
    ww(id){const p=wars.get(id);return {picture:`museums/worldwars/${id}.webp`,ratio:ratio(warPictures[id]),frame:'dark',name:p.name,lines:[yearOf(p.year)],go:['warpiece',id]}},
    napoleon(id){const p=napoleon.get(id);return {picture:p.kind==='object'?`museums/napoleon/object-${id}.webp`:`museums/napoleon/${id}.webp`,ratio:ratio(ownPictures[id]),frame:'gilt',name:p.name,lines:p.kind==='person'?[both(p.years)]:[both(p.painter),yearOf(p.year)],go:p.kind==='object'?['object',id]:['napoleon',id]}},
    art(id){const w=art.get(id);if(!w)throw Error('No work of art '+id);const [wide,high]=w.cut||w.s;return {picture:w.cut?`art/cut/${id}.webp`:`art/works/${id}-s.webp`,ratio:ratio([wide,high]),frame:w.cut?undefined:'gilt',name:both(w.n),lines:[both(people[w.by].n)],go:['art',id]}},
    battle(id){const b=by(fought,id,'battle');return {picture:`museums/battles/${id}.webp`,ratio:ratio(stills[id]),name:both(b.name),lines:[both(b.date),['Table model','Tischmodell']],go:['battle',id]}},
    unit(id){return {picture:`ships/land-${id}.webp`,ratio:1.5,name:both(by(landModels,id,'unit').n),lines:[model],go:['unit',id]}},
    plane(id){return {picture:`ships/land-air-${id}.webp`,ratio:1.5,name:both(by(planeModels,'air-'+id,'aircraft').n),lines:[model],go:['unit','air-'+id]}},
    train(id){return {picture:`ships/land-rail-${id}.webp`,ratio:1.5,name:both(by(trainModels,'rail-'+id,'train').n),lines:[model],go:['unit','rail-'+id]}},
    home(id){const h=homes.get(id);return {picture:`museums/everyday/${id}.webp`,ratio:1.333,name:h.name,lines:[h.when],go:['piece','everyday',id]}},
    castle(id){return {picture:`museums/castles/${id}.webp`,ratio:1.067,name:by(castles3d,id,'castle').name,lines:[model],go:['castle',id]}},
    city(id){const [link,,years,name]=startCities.find(([link])=>link===cityLink(id));return {picture:`museums/cities/${cityOf(link)}.webp`,ratio:1.5,name,lines:[span(years),['City in 3D','Stadt in 3D']],go:['city',cityOf(link)]}},
    ruler(id){return bust('rome:'+id)},
    historian(id){return bust('historian:'+id)},
    site(id){const s=sites.get(id);return {picture:`museums/sites/${id}.webp`,ratio:1.333,frame:'plan',name:s.name,lines:[['Ground plan','Grundriss']],go:['site',id]}},
    piece(id){const [land,key]=id.split('/'),{works,pictures}=museums.find(m=>m.id===land),p=by(works,key,'exhibit');return {picture:`museums/${land}/${key}.webp`,ratio:ratio(pictures[key]),frame:pictures[key][5]?undefined:'dark',name:p.name,lines:[both(yearOf(p.year))],go:['piece',land,key]}},
    invention(id){const [event,name]=inventions[id];return {picture:`museums/inventions/${id}.webp`,ratio:1.333,name,lines:[model],go:wayTo('#history?area=9&event='+encodeURIComponent(event),known)}}
  }
  // The guides to the inscriptions and to the mastaba have pages in the app. The tables of the museum of writing need a keyboard and stay on the website.
  const guides=['egypt','antiquity']
  await mkdir(out+'/museums/inventions',{recursive:true})
  await Promise.all(Object.keys(inventions).map(id=>copyFile(`public/inventions/models/${id}.webp`,`${out}/museums/inventions/${id}.webp`)))
  for(const {id,title,scene:[area,from,to],area:theme,heading,intro,ways,halls,works,pictures} of museums){
    // What extra builds in a hall has a view of its own only in these two museums. The charts of the museum of money are left out.
    const told=id==='egypt'||id==='antiquity',folder=`museums/${id}/`,own=new Map(works.map(p=>[p.id,p])),small=p=>pictures[p][5]||pictures[p][0]<=460&&pictures[p][1]<=560,number=new Map(halls.map((h,i)=>[h.id,i+1]))
    await mkdir(`${out}/${folder}large`,{recursive:true});await mkdir(`${out}/${folder}maps`,{recursive:true})
    // A cut picture stands without a frame, so its large file, which keeps the clear ground, is the only one it needs besides the small one.
    const large=p=>small(p)&&!pictures[p][5]?undefined:`${folder}large/${p}.avif`
    await Promise.all(works.flatMap(({id:p})=>[copyFile(`public/countries/${id}/${p}.webp`,`${out}/${folder}${p}.webp`),...large(p)?[copyFile(`public/countries/${id}/large/${p}.avif`,`${out}/${large(p)}`)]:[]]))
    // The app has the drawing of the tombs and the guide to inscriptions, not the four things to use in the museum of the Islamic world.
    const lesson=['egypt','antiquity'].includes(id)
    const mapped=halls.filter(h=>h.map!==undefined),onMap=h=>['area',h.area||theme,String(h.map)]
    await Promise.all([...new Set(mapped.map(h=>h.map))].map(year=>copyFile(`public/countries/${id}/maps/${year}.webp`,`${out}/${folder}maps/${year}.webp`)))
    const item=ref=>{
      const kind=kindOf(ref)
      if(kind)return kinds[kind](ref.slice(kind.length+1))
      const p=own.get(ref);if(!p)throw Error(`No exhibit ${ref} in the museum ${id}`)
      return {picture:`${folder}${ref}.webp`,ratio:ratio(pictures[ref]),frame:pictures[ref][5]?undefined:'dark',name:p.name,lines:[both(yearOf(p.year))],go:['piece',id,ref]}
    }
    const door=([href,name,note])=>({name,note,go:wayTo(href,known,theme)})
    const doors=h=>{
      const list=[...(h.doors||[]).map(door),...h.span?[...h.events||theme].map((letter,i,all)=>({name:['Everything that happened then','Alles, was damals geschah'].map((x,n)=>all.length>1?`${x}: ${american[letter][n]}`:x),note:['The events of these years, on the map','Die Ereignisse dieser Jahre auf der Karte'],go:['area',letter,...h.span.map(String)]})):[]]
      return list.length?list:undefined
    }
    const views=[{id:'halls',tab:['Halls','Säle'],title:heading,text:intro,starts:ways.filter(([to])=>number.has(to)).map(([to,name])=>({name,hall:number.get(to)})),
      ways:ways.filter(way=>!number.has(way[0])&&stays(way)).map(([to,name])=>({name,go:wayTo(to,known,theme)})),
      halls:halls.map(h=>({id:h.id,title:h.title,dates:both(h.dates),wall:h.wall,text:h.text,facts:h.facts?.length?h.facts.map(([figure,words])=>[both(figure),words]):undefined,
        links:h.extra&&guides.includes(id)?[{name:id==='egypt'?['From the bench to the pyramid','Von der Bank zur Pyramide']:['Learn to read it, step by step','Schritt für Schritt lesen lernen'],go:['museum',id,'extra']}]:undefined,
        doors:doors(h),
        hanging:[...h.map===undefined?[]:[{picture:`${folder}maps/${h.map}.webp`,ratio:1.333,frame:'dark',name:['The borders in ','Die Grenzen '].map((word,i)=>word+mapYear(h.map)[i]),lines:[['Open the map','Karte öffnen']],go:onMap(h)}],...h.hang.filter(shown).map(item)],standing:h.stand.map(item)}))}]
    if(mapped.length)views.push({id:'borders',tab:['Borders','Grenzen'],halls:[]})
    if(guides.includes(id))views.push({id:'extra',tab:id==='egypt'?['From mastaba to pyramid','Von der Mastaba zur Pyramide']:['Reading inscriptions','Inschriften lesen'],halls:[]})
    await save('museums/'+id,{title,views,scene:{area,from,to},
      borders:mapped.length?mapped.map(h=>({year:mapYear(h.map),title:h.title,hall:number.get(h.id),picture:`${folder}maps/${h.map}.webp`,go:onMap(h)})):undefined,
      tombs:id==='egypt'?await bench(out,run,sips):id==='myths'?stories:undefined,
      lessons:id==='antiquity'?{stone:'mainz',next:'helena',steps:lessons,lists:[...short.map(([name,rows])=>({name,rows:rows.map(([sign,whole,en,de])=>({sign,whole,text:[en,de]}))})),{name:['Numbers, and the signs of the scholars','Zahlen, und die Zeichen der Forscher'],rows:signs.map(([sign,text])=>({sign,text}))}]}:undefined})
    // The pages of the exhibits, in the order of the halls.
    await save(`museums/${id}-pieces`,halls.flatMap((h,i)=>[...h.hang,...h.stand].filter(ref=>!kindOf(ref)).map(ref=>{
      const p=own.get(ref),[,,file,author,licence,cut]=pictures[ref],free=licence==='Public domain'?['public domain','gemeinfrei']:both(licence)
      const from=p.source?['Sources: ','Quellen: '].map(word=>word+p.source.map(([name])=>name).join(', ')+'\n'):['','']
      return {id:ref,hall:[i+1,h.title],wall:h.wall,name:p.name,picture:large(ref)||`${folder}${ref}.webp`,ratio:ratio(pictures[ref]),work:!small(ref)||undefined,cut:cut?true:undefined,
        about:[both(yearOf(p.year)),...p.place?[p.place]:[]],text:p.text,unsure:p.unsure,stone:p.stone?{...stoneOf(p.stone),full:p.full}:undefined,
        links:[...p.event?[{name:['On the map','Auf der Karte'],go:wayTo('#history?event='+encodeURIComponent(p.event),known,theme)}]:[],...(p.links||[]).filter(([,href])=>!href.startsWith('#walks')).map(([name,href])=>({name,go:wayTo(href,known,theme)}))],
        credit:from.map((sources,n)=>sources+['Picture: ','Bild: '][n]+(file?(author?author+', ':'')+free[n]+', '+(p.shot?p.shot[0]:'Wikimedia Commons')+(cut?['. Background removed.','. Hintergrund entfernt.'][n]:''):['model of this app','Modell dieser App'][n]))}
    })))
  }
}
