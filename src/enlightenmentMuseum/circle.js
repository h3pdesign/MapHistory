import {Building2,createElement,Globe,Pause,Play} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {years} from '../people.js'
import {links} from '../links.js'
import {halls,works} from './halls.js'
import {chip,eventLink,framed,link,oval,tale} from './parts.js'
import {gathered,present,shortNames,span,stay,townAt} from './circleYears.js'
import {voice} from './revolution.js'
import {quarrels,tables,voices} from './revolutionTexts.js'
import {calm,part,room} from './room.js'

// The room of the circle of Weimar and Jena, year by year, at its tables and in its quarrels.
function yearBoard(house){
  const all=gathered(house.people),short=shortNames(house.people),nodes=new Map(),zones={},counts={}
  let year=1799,chosen='',playing
  const zone=(name,title)=>{zones[name]=make('div','amFolk');counts[name]=make('small');return make('section','amTown',make('h4','',title,counts[name]),zones[name])}
  const slider=Object.assign(make('input'),{type:'range',min:span[0],max:span[1],value:year,oninput(){stop();turn(+slider.value)}}),number=make('output'),start=button('amPlay',()=>playing?stop():play()),told=make('div','amYear')
  slider.setAttribute('aria-label',t('Year','Jahr'))
  const node=p=>{
    if(!nodes.has(p.id)){
      const el=button('amSoul',()=>{chosen=chosen===p.id?'':p.id;mark()},oval(p,'eager'),make('span','',short.get(p.id)))
      el.title=of(p.name);nodes.set(p.id,el)
    }
    return nodes.get(p.id)
  }
  const meet=p=>new Set(p.meetings.filter(m=>m.year<=year).flatMap(m=>m.who))
  function mark(){
    const p=house.people.get(chosen),known=p&&meet(p)
    for(const [key,el] of nodes){
      el.setAttribute('aria-pressed',String(key===chosen))
      el.classList.toggle('far',!!p&&key!==chosen&&!known.has(key))
    }
    const now=all.filter(m=>m.year===year),others=p&&[...known].filter(key=>key!==chosen).map(key=>house.people.get(key)).filter(Boolean)
    told.replaceChildren(...p?[make('div','amWho',make('h4','',of(p.name)),make('p','',of(p.text)),
      make('p','amSource',others.length?t(`Met ${others.length} of the people we know by ${year}. The others are faded.`,`Bis ${year} sind Begegnungen mit ${others.length} bekannten Personen überliefert. Die übrigen sind blass.`):t('No meeting is recorded here up to this year.','Bis zu diesem Jahr ist hier keine Begegnung verzeichnet.')),
      make('div','amLinks',button('amLink',()=>house.visit({person:p.id}),t('To this person','Zur Person'))))]:[],
      now.length?make('div','amTaleList',now.map(m=>tale(m,eventLink(m.year,m.name[0])))):make('p','amSource',t('No meeting of this year is told here.','Aus diesem Jahr wird hier keine Begegnung erzählt.')))
  }
  function turn(next){
    const old=new Map([...nodes].filter(([,el])=>el.isConnected).map(([key,el])=>[key,el.getBoundingClientRect()]))
    year=next;slider.value=year;number.value=year
    const here=present(house.people,year)
    if(!here.has(chosen))chosen=''
    const lists=Object.fromEntries(Object.keys(zones).map(z=>[z,[]]))
    for(const [key,{town,guest}] of here){
      const el=node(house.people.get(key));el.classList.toggle('guest',!!guest)
      el.lastChild.replaceChildren(short.get(key),...zones[town]?[]:[make('small','',town==='Ossmannstedt'?t('Ossmannstedt','Oßmannstedt'):town)])
      lists[zones[town]?town:'around'].push(el)
    }
    for(const name of Object.keys(zones)){
      zones[name].replaceChildren(...lists[name]);counts[name].textContent=lists[name].length||''
    }
    zones.around.parentNode.classList.toggle('empty',!lists.around.length)
    if(!calm())for(const [key] of here){
      const el=nodes.get(key),was=old.get(key),is=el.getBoundingClientRect()
      if(was&&(was.x!==is.x||was.y!==is.y))el.animate([{transform:`translate(${was.x-is.x}px,${was.y-is.y}px)`},{transform:'none'}],{duration:480,easing:'ease-in-out'})
      else if(!was&&old.size)el.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:480})
    }
    mark()
  }
  const sign=()=>start.replaceChildren(createElement(playing?Pause:Play),playing?t('Pause','Pause'):t('Let the years pass','Jahre laufen lassen'))
  function stop(){clearInterval(playing);playing=null;sign()}
  function play(){
    if(year>=span[1])turn(span[0])
    playing=setInterval(()=>year<span[1]?turn(year+1):stop(),1500)
    sign()
  }
  const el=make('div','amCircle',make('div','amYears',number,slider,start),make('div','amTowns',zone('Weimar','Weimar'),zone('Jena','Jena'),zone('around',t('Round about','Ringsum'))),
    make('p','amSource',t('A dashed ring marks guests. Tap somebody to see whom they knew.','Ein gestrichelter Ring heißt: zu Besuch. Tippen Sie jemanden an, und Sie sehen, wen er oder sie kannte.')),told)
  turn(year);sign()
  return {el,dispose:stop}
}
export function circleRoom(house){
  const hall=halls.find(h=>h.id==='weimar'),all=gathered(house.people),board=yearBoard(house)
  const table=([name,year,title])=>{
    const m=all.find(m=>m.year===year&&m.name[0]===title)
    return make('article','',make('div','amFaces',m.who.map(key=>house.people.get(key)).map(p=>{const b=button('',()=>house.visit({person:p.id}),oval(p));b.title=of(p.name);b.setAttribute('aria-label',of(p.name));return b})),
      make('small','',(townAt(m.at)==='Ossmannstedt'?t('Ossmannstedt','Oßmannstedt'):townAt(m.at))+', '+year),make('h4','',of(name)),make('p','',of(m.text)),make('div','amLinks',link(eventLink(year,title),Globe,t('On the globe','Auf dem Globus'))))
  }
  const stories=[...new Map([...house.people.values()].flatMap(p=>[...p.meetings.map(m=>[m.name[0],[m,true]]),...p.stories.map(s=>[s.name[0],[s]])])).entries()]
  const broken=quarrels.map(title=>stories.find(([name])=>name===title)[1]).sort((a,b)=>a[0].year-b[0].year)
  const clan=[...house.people.values()].map(p=>[p,stay(p)]).filter(([,years])=>years).sort((a,b)=>a[1][0]-b[1][0]||a[1][1]-b[1][1])
  const parts=[
    ['years',t('Year by year','Jahr für Jahr'),part('years',t('Who was there when','Wer wann da war'),t('Weimar had about 6,000 inhabitants, Jena even fewer. Move the year and see how the two towns fill with poets, philosophers and quarrels, and empty again.','Weimar hatte etwa 6000 Einwohner, Jena noch weniger. Schieben Sie das Jahr weiter und sehen Sie, wie sich die beiden Städte mit Dichtern, Philosophen und Streit füllen und wieder leeren.'),board.el)],
    ['tables',t('At table','Bei Tisch'),part('tables',t('Eight tables','Acht Tische'),t('The circle was never a club. It was rooms in which people sat together.','Der Kreis war nie ein Verein. Er bestand aus Zimmern, in denen man zusammensaß.'),make('div','amTables',[...tables].sort((a,b)=>a[1]-b[1]).map(table)))],
    ['uprising',t('And the Revolution?','Und die Revolution?'),part('uprising',t('How they stood to the French Revolution','Wie sie zur Französischen Revolution standen'),t('Hardly anything divided the friends as much. Some had hoped, some had feared, and nearly all changed their minds.','Kaum etwas trennte die Freunde so sehr. Manche hatten gehofft, manche gefürchtet, und fast alle änderten ihre Meinung.'),
      make('div','amVoices',voices.filter(v=>v[6]).map(v=>voice(house,v))),make('div','amLinks',button('amLink',()=>house.visit({revolution:true}),t('To the room of the Revolution','Zum Raum der Revolution'))))],
    ['quarrels',t('Quarrels','Zerwürfnisse'),part('quarrels',t('How it broke apart','Wie es zerbrach'),'',make('div','amTaleList',broken.map(([s,met])=>tale(s,met&&eventLink(s.year,s.name[0])))))],
    ['clan',t('Everybody','Alle'),part('clan',t(`All ${clan.length} who lived in Weimar or Jena`,`Alle ${clan.length}, die in Weimar oder Jena lebten`),t('In the order in which they came.','In der Reihenfolge, in der sie kamen.'),make('div','amChips',clan.map(([p,stayed])=>chip(p,()=>house.visit(p.id==='schiller'?{schiller:true}:{person:p.id}),years(...stayed)))))]
  ]
  const picture=button('amSitter',()=>house.visit({work:'musenhof'}),framed('musenhof'));picture.setAttribute('aria-label',of(works.get('musenhof').name))
  picture.querySelector('img').loading='eager'
  const made=room(house,{hall,number:halls.indexOf(hall)+1,picture,parts,small:span.join('–'),name:t('The circle of Weimar and Jena','Der Kreis von Weimar und Jena'),
    text:t('A duchess, a tutor, a lawyer who writes. Then come the preacher, the historian, the philosophers, the Schlegels with their wives and quarrels. For thirty years half of German literature lived within a few hours’ walk.','Eine Herzogin, ein Erzieher, ein Jurist, der schreibt. Dann kommen der Prediger, der Historiker, die Philosophen, die Schlegels mit ihren Frauen und ihrem Streit. Dreißig Jahre lang wohnte die halbe deutsche Literatur wenige Stunden Fußweg voneinander.'),
    links:[link(links.weimar,Globe,t('The whole circle on the globe','Der ganze Kreis auf dem Globus')),link('#weimar-3d',Building2,t('Their Weimar in 3D','Ihr Weimar in 3D')),link('#jena-city-3d',Building2,t('Their Jena in 3D','Ihr Jena in 3D')),button('amLink',()=>house.visit({schiller:true}),t('Schiller’s room','Schillers Zimmer'))]})
  made.el.classList.add('amMuses')
  return {...made,dispose:board.dispose}
}
