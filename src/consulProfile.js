import {createElement,ArrowRight,MapPin} from 'lucide'
import {read} from './vectorMap.js'
import {eventsNear,grouped,kinship,yearOf} from './lineageData.js'
import {moment} from './rulerScore.js'
import './historianProfile.css'

// What only the page of a consul shows, beside the parts it shares with the emperors in rulerProfile.js: the career, a map of
// battles and events, the family among the consuls, the years before and after, and what happened in Rome that year. Nothing
// here is a judgement: careers stand in data/rulers/consuls.txt, the rest is read from the lists of consuls and the event index.
const FIRST=-509,LAST=541
const loaded=new Map()
const once=file=>{
  if(!loaded.has(file))loaded.set(file,read(file).catch(error=>{loaded.delete(file);throw error}))
  return loaded.get(file)
}

export function consulProfile(p,one,data,{t,make,press,words,name,face,chip,date,visit,event,card}){
  const {people,extra}=data,consulships=extra.held.get(p.key),icon=node=>createElement(node,{'aria-hidden':'true'}),row=new Map(extra.years.map(entry=>[entry[0],entry]))
  const quiet=text=>make('p','rulerQuiet',text),office=year=>{const [,a,b=[]]=row.get(year);return [...a,...b]}
  const linked=(year,en,title)=>press('',()=>event(year,en),title,icon(MapPin))

  function career(){
    if(!one?.steps)return null
    const terms=consulships.map((year,i)=>{
      const others=office(year).filter(key=>key!==p.key).slice(0,2).map(key=>name(people.get(key)))
      const nth=consulships.length===1?t('Consul','Konsul'):t(`Consul for the ${i+1}${['th','st','nd','rd'][i+1]||'th'} time`,`Zum ${i+1}. Mal Konsul`)
      return [year,nth+(others.length?t(', with ',', mit ')+others.join(t(' and ',' und ')):''),true]
    })
    const rows=[...terms,...one.steps].sort((a,b)=>a[0]-b[0]).map(([year,en,de,onMap])=>make('li',de===true?'inOffice':'',make('i'),make('span','year',date(String(year))),onMap?linked(year,en,t(en,de)):make('span','title',de===true?en:t(en,de))))
    return card('career',t('Career','Laufbahn'),make('ol','rulerBattles consulSteps',...rows),quiet(t('The filled points are the years as consul. Lines with a pin name their source on the map.','Die vollen Punkte sind die Jahre als Konsul. Zeilen mit Nadel nennen ihre Quelle auf der Karte.')))
  }

  function places(){
    const all=[...(one?.battles||[]).filter(b=>b[5]).map(([year,kind,,en,de,,lon,lat])=>[year,en,de,lon,lat,kind]),...(one?.steps||[]).filter(s=>s[3]).map(([year,en,de,,lon,lat])=>[year,en,de,lon,lat,'event'])]
      // The frame of the drawing in scripts/historians.py.
      .filter(([,,,lon,lat])=>lon>-11&&lon<88&&lat>20&&lat<56).sort((a,b)=>a[0]-b[0])
    if(all.length<2)return null
    const el=card('places',t('Where it happened','Wo es geschah'))
    once('historians/travels').then(({land})=>{
      const spots=all.map(item=>[Math.round((item[3]+11)*78),Math.round((56-item[4])*100),item]),xs=spots.map(s=>s[0]),ys=spots.map(s=>s[1])
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),low=Math.max(...ys),wide=Math.max(940,(right-left)*1.2,(low-top)*1.25*16/9),high=wide*9/16,r=wide/50
      const groups=grouped(spots,r*2.1),map=make('div','wayMap')
      const tone=items=>['lost','open','won'].find(kind=>items.some(item=>item[5]===kind))||'event'
      map.innerHTML=`<svg viewBox="${[(left+right-wide)/2,(top+low-high)/2,wide,high].map(Math.round).join(' ')}" aria-hidden="true"><path class="land" d="${land}"/>${groups.map(([x,y,items],n)=>`<g class="${tone(items)}" transform="translate(${x} ${y})"><circle r="${r.toFixed(0)}"/><text y="${(r*.38).toFixed(0)}" font-size="${(r*1.12).toFixed(0)}">${n+1}</text></g>`).join('')}</svg>`
      el.append(map,make('ol','consulPlaces',...groups.map(([,,items],n)=>make('li','',make('b','',String(n+1)),make('div','',...items.map(([year,en,de])=>press('',()=>event(year,en),`${t(en,de)}, ${date(String(year))}`)))))))
    }).catch(error=>{console.error(error);el.remove()})
    return el
  }

  // Everybody of the same name on a line of a thousand years, and the near relatives who were consuls too.
  function family(){
    const gens=p.gens?.[0],keys=gens&&extra.families.get(gens)||[],kin=[]
    for(const key of extra.order){
      const q=people.get(key),how=q!==p&&kinship(people,p,q)
      if(how)kin.push(chip(q,words(how)+', '+extra.held.get(key).map(y=>date(String(y))).slice(0,2).join(', ')))
    }
    if(keys.length<2&&!kin.length)return null
    const parts=[]
    if(keys.length>1){
      const line=make('div','gensLine'),at=year=>(moment(String(year))-moment(String(FIRST)))/(LAST-FIRST-1)*100,all=keys.flatMap(key=>extra.held.get(key).map(year=>[year,key])).sort((a,b)=>a[0]-b[0])
      for(const [year,key] of all){
        const mark=make('i',key===p.key?'self':'')
        mark.style.left=at(year)+'%'
        mark.title=`${name(people.get(key))}, ${date(String(year))}`
        line.append(mark)
      }
      line.setAttribute('aria-hidden','true')
      const axis=make('div','axis',...[-400,-200,1,200,400].map(year=>{const el=make('span','',date(String(year)));el.style.left=at(year)+'%';return el})),first=all[0][0],last=all.at(-1)[0]
      parts.push(make('p','',t(`${keys.length} consuls with the family name of the ${gens} are listed here, the first in ${date(String(first))}, the last in ${date(String(last))}. Not all of them were related.`,`${keys.length} Konsuln mit dem Familiennamen der ${gens} stehen hier in der Liste, der erste ${date(String(first))}, der letzte ${date(String(last))}. Nicht alle waren miteinander verwandt.`)),line,axis)
    }
    if(kin.length)parts.push(make('h4','',t('Relatives who were consuls','Verwandte, die Konsuln waren')),make('div','orderChips',...kin))
    return card('gens',t('The family','Die Familie'),...parts)
  }

  // The consuls of the year before and after, and what happened meanwhile.
  function around(){
    const year=consulships[0],before=year===1?-1:year-1,after=year===-1?1:year+1
    const side=(at,title)=>make('div','side',make('h4','',title+date(String(at))),row.has(at)&&office(at).length?make('div','orderChips',...office(at).slice(0,4).map(key=>chip(people.get(key)))):quiet(t('No consuls','Keine Konsuln')))
    const now=make('div','side now',make('h4','',date(String(year))),make('div','orderChips',...office(year).slice(0,4).map(key=>chip(people.get(key)))))
    return card('yearCard',t('From year to year','Von Jahr zu Jahr'),make('div','links',side(before,''),icon(ArrowRight),now,icon(ArrowRight),side(after,'')))
  }
  function meanwhile(){
    const el=card('meanwhile',consulships.length>1?t('What happened in these years','Was in diesen Jahren geschah'):t('What happened in that year','Was in jenem Jahr geschah')),list=make('ol','rulerBattles consulSteps')
    once('history/manifest').then(async({pages})=>{
      const rows=(await Promise.all(pages.flatMap(([from,to],i)=>consulships.some(y=>y>=from-5&&y<=to+5)?[once('history/index-'+i)]:[]))).flat(),seen=new Set()
      for(const year of consulships)for(const found of eventsNear(rows,year)){
        const id=found[0]+found[9]
        if(seen.has(id))continue
        seen.add(id)
        list.append(make('li',found[0]===year?'inOffice':'',make('i'),make('span','year',date(String(found[0]))),linked(found[0],found[9],t(found[9],found[10]))))
      }
      if(!seen.size)return el.remove()
      el.append(list,quiet(t('Events of the Roman world on the map. A hollow point is an event of the nearest years, where the year itself has none. They need not have to do with this consul.','Ereignisse der römischen Welt auf der Karte. Ein hohler Punkt ist ein Ereignis der nächsten Jahre, wenn das Jahr selbst keines hat. Mit diesem Konsul müssen sie nichts zu tun haben.')))
    }).catch(error=>{console.error(error);el.remove()})
    return el
  }
  /** Figures that every consul has: [colour, sign, value, label, note]. */
  function tiles(){
    const gens=p.gens?.[0],size=gens&&extra.families.get(gens)?.length,year=consulships[0],founded=moment(String(year))+753
    const born=yearOf(p.born?.[0]),own=[]
    if(born!==null&&year>born)own.push([2,'age',t('about ','etwa ')+(moment(String(year))-moment(String(born))),t('years old as consul','Jahre alt als Konsul'),consulships.length>1&&t('the first time','beim ersten Mal')])
    own.push([3,'office',consulships.length+'×',t('consul','Konsul'),consulships.length>1&&t(`over ${moment(String(consulships.at(-1)))-moment(String(year))+1} years`,`in ${moment(String(consulships.at(-1)))-moment(String(year))+1} Jahren`)])
    if(!one){
      own.push([1,'year',t('Year ','Jahr ')+founded,t('since the founding of Rome','seit der Gründung Roms'),t('as the Romans counted','nach römischer Zählung')])
      if(size>1)own.push([5,'gens',String(size),t(`consuls of the ${gens}`,`Konsuln der ${gens}`)])
    }
    return own
  }
  return {career,places,family,around,meanwhile,tiles,consulships}
}
