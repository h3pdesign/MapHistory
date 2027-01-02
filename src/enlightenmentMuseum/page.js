import {ArrowLeft,ArrowRight,BookOpen,createElement,Globe,Route} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts} from '../museum.js'
import {links} from '../links.js'
import {years} from '../people.js'
import {fought,results} from './battles.js'
import {halls,works} from './halls.js'
import {hung} from './people.js'
import {chip,commons,credit,eventLink,faceOf,framed,licensed,link,lived,oval,second,tale,unseen} from './parts.js'
import {writers} from './writers.js'
import {curved,travelMap} from './travelMap.js'

// The pages of a work, a person and a journey, and the overview of all journeys. house is {people, journeys, visit(state), home()}.

const step=(to,icon,name)=>to&&Object.assign(button('icon',to,createElement(icon)),{title:name,ariaLabel:name})
function ways(home,before,after){
  return make('div','amWays',home,make('span','spacer'),before&&step(before[0],ArrowLeft,before[1]),after&&step(after[0],ArrowRight,after[1]))
}
const homeButton=(house,mark,words)=>button('amHome',house.home,make('i','',mark),words)
const section=(title,...parts)=>make('section','amPart',make('h3','',title),...parts)

export function workPage(id,house){
  const own=works.get(id),room=!own.hall,row=[...works.values()].filter(w=>w.hall===own.hall),at=row.indexOf(own),near=w=>w&&[()=>house.visit({work:w.id}),of(w.name.length>1?w.name:[w.name[0],w.name[0]])]
  const told=make('div','amTold',
    ways(room?homeButton(house,'S',t('Schiller’s room','Schillers Zimmer')):homeButton(house,String(halls.indexOf(own.hall)+1),of(own.hall.title)),near(row[at-1]),near(row[at+1])),
    make('h2','',second(own.name)),keyFacts([t('Made by','Geschaffen von'),second(own.by)],[t('When','Wann'),second(own.year)],[t('Today','Heute'),own.where&&second(own.where)]),
    make('p','',of(own.text)),
    make('div','amChips',own.people.map(key=>house.people.get(key)).filter(Boolean).map(p=>chip(p,()=>house.visit({person:p.id})))),credit(id))
  const el=make('article','amPiece',make('div','amShow',framed(id,true)),told)
  el.style.setProperty('--wall',own.hall?.wall||'#5b3a34')
  return {el,dispose(){}}
}

/** Homes as a way to travel. Meetings in the place and years of a home are told there; left are the others. */
function lifeWay(p){
  const used=new Set(),legs=[]
  const stops=p.homes.map(h=>({at:h.at,name:of(h.name),when:(h.guess?t('c. ','um '):'')+years(h.from,h.to),tales:p.meetings.filter(m=>{
    if(used.has(m)||m.year<h.from||m.year>h.to||Math.abs(m.at[0]-h.at[0])>.25||Math.abs(m.at[1]-h.at[1])>.15)return false
    return used.add(m)
  }).map(m=>({title:of(m.name)+', '+m.year,text:of(m.text),href:eventLink(m.year,m.name[0])}))}))
  for(let i=1;i<stops.length;i++)legs.push({points:[stops[i-1].at,stops[i].at],from:i-1,to:i})
  return {way:{colour:p.colour,face:faceOf(p),legs,stops},left:p.meetings.filter(m=>!used.has(m))}
}
export const journeyWay=(j,people)=>({colour:j.colour,face:faceOf(people.get(j.who[0])),legs:j.legs,stops:j.stops.map(s=>({at:s.at,name:of(s.name),when:s.when&&of(s.when),
  tales:s.tales.map(m=>({title:of(m.name)+', '+m.year,text:of(m.text),href:eventLink(m.year,m.name[0])}))}))})
export const journeyChip=(j,house)=>{
  const el=button('amTrip',()=>house.visit({journey:j.id}),createElement(Route),make('span','',of(j.name),make('small','',years(...j.years))))
  el.style.setProperty('--tone',j.colour)
  return el
}
const swords='M-8-8L6 6M8-8L-6 6M-8 3l5 5M8 3l-5 5'
/** The battles someone commanded on a map of their own, coloured by their result. */
function battlePart(p,own){
  const map=travelMap({colour:p.colour,face:faceOf(p),sign:swords,legs:[],stops:own.map(({meeting:m,day,result,place})=>({at:m.at,name:of(place),tone:results[result][2],when:`${of(day)} ${m.year}, ${of(results[result])}`,
    tales:[{title:of(m.name),text:of(m.text),href:eventLink(m.year,m.name[0])}]}))},{key:t('In command','Unter seinem Befehl'),year:own[own.length>>1].meeting.year})
  const sums=make('p','amResults',Object.entries(results).map(([key,result])=>{
    const n=own.filter(b=>b.result===key).length,el=n>0&&make('span','',make('i'),`${n} ${of(result)}`)
    if(el)el.style.setProperty('--own',result[2])
    return el
  }))
  return {map,el:section(t('Battles','Schlachten'),sums,map.el)}
}
export function personPage(id,house){
  const p=house.people.get(id),at=hung.indexOf(id),near=key=>{const o=house.people.get(key);return o&&[()=>house.visit({person:key}),of(o.name)]}
  const {way,left}=lifeWay(p),map=travelMap(way,{key:t('A life','Ein Leben'),year:p.homes[Math.floor(p.homes.length/2)]?.from})
  const own=house.journeys.filter(j=>j.who.includes(id)),wars=fought(p),battles=wars.length>0&&battlePart(p,wars),rest=left.filter(m=>!wars.some(w=>w.meeting===m))
  const met=[...new Set(p.meetings.flatMap(m=>m.who))].filter(key=>key!==id),often=key=>p.meetings.filter(m=>m.who.includes(key)).length
  met.sort((a,b)=>often(b)-often(a))
  const on=[...works.values()].filter(w=>w.people.includes(id))
  const el=make('article','amPerson',
    make('div','amHero',ways(homeButton(house,String(halls.indexOf(p.hall)+1),of(p.hall.title)),at>=0&&near(hung[at-1]),at>=0&&near(hung[at+1])),
      make('div','amHeroIn',unseen[id]?framed(unseen[id]):oval(p,'eager'),make('div','',make('h2','',of(p.name)),make('p','amWhat',lived(p)),make('p','',of(p.text)),
        make('div','amLinks',link(`${links.history}?area=${p.area}&person=${id}`,Globe,t('On the globe','Auf dem Globus')),writers.includes(id)&&link(links.writers+'?writer='+id,BookOpen,t('In the museum of writers','Im Museum der Schriftsteller')))))),
    own.length>0&&section(t('Journeys','Reisen'),make('div','amTrips',own.map(j=>journeyChip(j,house)))),
    section(t('Places of a life','Orte eines Lebens'),map.el),
    battles&&battles.el,
    rest.length>0&&section(t('Elsewhere','Anderswo'),make('div','amTaleList',rest.map(m=>tale(m,eventLink(m.year,m.name[0]))))),
    p.stories.length>0&&section(t('Stories','Geschichten'),make('div','amTaleList',p.stories.map(s=>tale(s)))),
    met.length>0&&section(t('People met','Begegnungen'),make('div','amChips',met.map(key=>{const n=often(key);return chip(house.people.get(key),()=>house.visit({person:key}),n>1&&t(n+' times',n+'-mal'))}))),
    on.length>0&&section(t('In the museum','Im Museum'),make('div','amThumbs',on.map(w=>button('amThumb',()=>house.visit({work:w.id}),framed(w.id),make('span','',second(w.name)))))))
  if(unseen[id])el.append(section(t('Portrait','Bildnis'),make('p','amSource',t('No likeness is known. The title page of 1734 with the name stands in its place.','Ein Bildnis ist nicht bekannt. An seiner Stelle steht das Titelblatt von 1734 mit dem Namen.')),credit(unseen[id])))
  if(p.picture){
    const [file,author,licence,,...shows]=p.picture
    el.append(section(t('Portrait','Bildnis'),make('p','amSource',shows.length?of(shows)+', ':'',author?author+', ':'',licensed(licence),', ',commons(file))))
  }
  el.style.setProperty('--wall',p.hall.wall)
  return {el,dispose(){map.dispose();if(battles)battles.map.dispose()}}
}

const parts=[[['Enlightenment','Aufklärung'],j=>j.area==='ą'&&j.who[0]!=='frederick'],[['Frederick the Great','Friedrich der Große'],j=>j.who[0]==='frederick'],[['Schiller','Schiller'],j=>j.who[0]==='schiller'],[['Goethe, Weimar and the Romantics','Goethe, Weimar und die Romantiker'],()=>true]]
/** One journey, or the map with all of them. */
export function journeyPage(id,house){
  const all=house.journeys,j=all.find(j=>j.id===id),visit=id=>house.visit(id?{journey:id}:{journeys:true})
  // Legs that follow each other make one line.
  const others=j?[]:all.flatMap(o=>{
    const lines=[]
    o.legs.forEach((_,i)=>{const points=curved(o.legs,i),last=lines.at(-1),end=last?.at(-1);end&&end[0]===points[0][0]&&end[1]===points[0][1]?last.push(...points.slice(1)):lines.push([...points])})
    return lines.map(points=>({points,colour:o.colour,title:of(o.name),open:()=>visit(o.id)}))
  })
  const map=travelMap(j&&journeyWay(j,house.people),{key:t('The way','Der Weg'),others,year:j?j.years[0]:1780}),rest=[...all]
  const list=make('div','amLists',parts.map(([name,fits])=>{
    const own=rest.filter(fits);for(const o of own)rest.splice(rest.indexOf(o),1)
    return section(of(name),make('div','amTrips',own.map(o=>{const c=journeyChip(o,house);if(o===j)c.setAttribute('aria-current','true');return c})))
  }))
  const at=all.indexOf(j),near=o=>o&&[()=>visit(o.id),of(o.name)]
  const el=make('article','amJourney',
    j?make('div','amHero',ways(button('amHome',()=>visit(),make('i','',createElement(Route)),t('All journeys','Alle Reisen')),near(all[at-1]),near(all[at+1])),
      make('div','amHeroIn',oval(house.people.get(j.who[0]),'eager'),make('div','',make('h2','',of(j.name)),make('p','amWhat',years(...j.years)),make('p','',of(j.text)),
        make('div','amChips',j.who.map(key=>chip(house.people.get(key),()=>house.visit({person:key})))),
        make('div','amLinks',link(`${links.history}?area=${j.area}&journey=${j.id}`,Globe,t('On the globe','Auf dem Globus')))))):
      make('div','amHero',ways(homeButton(house,'A',t('To the halls','Zu den Sälen'))),make('div','amHeroIn plain',make('div','',make('h2','',t('Their journeys','Ihre Reisen')),
        make('p','',t(`Ideas travelled by mail coach and on foot. ${all.length} journeys, from Voltaire’s flight to England to Goethe’s Italy. Choose a line on the map or a name below and travel along.`,`Ideen reisten mit der Postkutsche und zu Fuß. ${all.length} Reisen, von Voltaires Flucht nach England bis zu Goethes Italien. Wählen Sie eine Linie auf der Karte oder einen Namen darunter und reisen Sie mit.`))))),
    make('div','amBig',map.el),list)
  el.style.setProperty('--wall','#3d4f56')
  return {el,play:map.play,dispose:map.dispose}
}
