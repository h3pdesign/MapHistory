import {BookOpen,Globe,MapPin} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {links} from '../links.js'
import {works} from './halls.js'
import {journeyWay} from './page.js'
import {away,chip,eventLink,framed,image,link,second,tale} from './parts.js'
import pictures from './pictures.json'
import {scene} from './scenes.js'
import {goethe,grave,life,plays,poems} from './schillerTexts.js'
import {travelMap} from './travelMap.js'

// Schiller's room: his life, his journeys, his plays as a paper theatre, poems, the friendship with Goethe and his grave.
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const tabs=(name,items,now,choose)=>{
  const el=make('div','amTabs',items.map(([id,words])=>{const b=button('',()=>set(id),words);b.dataset.id=id;return b}))
  el.setAttribute('role','group');el.setAttribute('aria-label',name)
  const mark=id=>{for(const b of el.children)b.setAttribute('aria-pressed',String(b.dataset.id===id))}
  function set(id){mark(id);choose(id)}
  mark(now)
  return el
}
/** The paper theatre. turned(id) hears of a new play. */
function theatre(first,turned){
  const board=make('div','amScene'),plaque=make('div','amPlaque'),told=make('div','amPlaying'),stage=make('div','amStage',board,make('span','amDrape left'),make('span','amDrape right'),make('span','amValance'),plaque,make('span','amBoards'))
  let waiting
  function set(id){
    const p=plays.find(p=>p.id===id)
    board.innerHTML=scene(id)
    board.append(make('div','amCast',p.cast.map(([key,...name])=>make('figure','',image(`./aufklaerung/${key}.webp`,...pictures[key],'eager'),make('figcaption','',of(name))))))
    plaque.textContent=of(p.title)
    const [de,en]=p.line
    told.replaceChildren(make('div','',make('h4','',of(p.title)),make('p','amWhat',t('First performed: ','Uraufführung: ')+of(p.first)),make('p','',of(p.about))),
      make('div','',make('h4','',t('What really happened','Wie es wirklich war')),make('p','',of(p.truth)),p.event&&make('div','amLinks',link(eventLink(...p.event[0].split(/ (.*)/)),MapPin,of(p.event[1])))),
      make('blockquote','',make('q','',de),t(en,'')&&make('small','',en)))
    told.lastChild.firstChild.lang='de'
  }
  function play(id){
    clearTimeout(waiting)
    turned(id)
    if(calm())return set(id)
    stage.classList.add('shut')
    waiting=setTimeout(()=>{set(id);requestAnimationFrame(()=>stage.classList.remove('shut'))},620)
  }
  set(first)
  if(!calm()){
    // The curtain rises when the theatre comes into view.
    stage.classList.add('shut')
    const seen=new IntersectionObserver(([e])=>{if(e.isIntersecting){seen.disconnect();stage.classList.remove('shut')}},{threshold:.45})
    seen.observe(stage)
  }
  return {el:make('div','amTheatre',stage,tabs(t('Plays','Stücke'),plays.map(p=>[p.id,of(p.title).replace('Die Verschwörung des Fiesco zu Genua','Fiesco')]),first,play),told),dispose(){clearTimeout(waiting)}}
}
function poem(id){
  const p=poems.find(p=>p.id===id),both=t('both','')
  return [make('div','amPoemAbout',make('h4','',of(p.title)+', '+p.year),make('p','',of(p.about)),p.event&&make('div','amLinks',link(eventLink(...p.event[0].split(/ (.*)/)),MapPin,of(p.event[1])))),
    make('div','amVerses'+(both?' both':''),p.verses.map(v=>make('p','',v.map(([de,en])=>{
      const line=make('span','',de);line.lang='de'
      return both?make('span','amLine',line,make('span','',en)):line
    }))))]
}
/** state.play is a play to begin with. turned(id) hears when another one is chosen. */
export function schillerRoom(house,state,turned){
  const p=house.people.get('schiller'),own=house.journeys.filter(j=>j.who[0]==='schiller')
  const mapHost=make('div','amBig'),about=make('p','amLead')
  let map
  const travel=id=>{
    const j=own.find(j=>j.id===id)
    map?.dispose()
    map=travelMap(journeyWay(j,house.people),{key:of(j.name),year:j.years[0]})
    about.replaceChildren(of(j.text))
    mapHost.replaceChildren(map.el,make('div','amLinks',link(`${links.history}?area=${j.area}&journey=${j.id}`,Globe,t('This journey on the globe','Diese Reise auf dem Globus'))))
  }
  const start=own.find(j=>/flight|flucht/i.test(j.id+j.name[0]))||own[0]
  travel(start.id)
  const show=theatre(plays.some(x=>x.id===state.play)?state.play:'robbers',turned),verses=make('div','amPoem',poem('joy'))
  const hung=(...ids)=>make('div','amThumbs',ids.map(id=>button('amThumb',()=>house.visit({work:id}),framed(id),make('span','',second(works.get(id).name),make('small','',second(works.get(id).year))))))
  const part=(id,title,lead,...rest)=>{const el=make('section','amRoomPart am-'+id,make('h3','',title),lead&&make('p','amLead',lead),...rest);el.dataset.part=id;return el}
  const near=['goethe','lotte','wolzogen','koerner','kalb','wilhelm','hoelderlin'].map(key=>house.people.get(key)).filter(Boolean)
  const parts=[
    ['life',t('Life','Leben'),part('life',t('A life in nine scenes','Ein Leben in neun Szenen'),'',make('ol','amLife',life.map(([year,title,text])=>make('li','',make('b','',String(year)),make('h4','',of(title)),make('p','',of(text))))))],
    ['ways',t('Journeys','Reisen'),part('ways',t('His journeys','Seine Reisen'),t('He never saw the sea, the Alps or Italy. His longest journeys were an escape, a visit home, a visit to friends and the trip to Berlin.','Das Meer, die Alpen und Italien hat er nie gesehen. Seine größten Reisen waren eine Flucht, ein Besuch in der Heimat, einer bei Freunden und die Fahrt nach Berlin.'),tabs(t('Journeys','Reisen'),own.map(j=>[j.id,of(j.name)+' '+j.years[0]]),start.id,travel),about,mapHost)],
    ['plays',t('Theatre','Theater'),part('plays',t('The paper theatre','Das Papiertheater'),t('In the nineteenth century families played his dramas at home with cardboard figures. Choose a play, and the curtain rises.','Im 19. Jahrhundert spielten Familien seine Dramen zu Hause mit Figuren aus Pappe. Wählen Sie ein Stück, und der Vorhang hebt sich.'),show.el,
      make('p','amSource',t('Figures: engravings of the Schiller-Galerie by Friedrich Pecht and Arthur von Ramberg, 1859, ','Figuren: Stiche der Schiller-Galerie von Friedrich Pecht und Arthur von Ramberg, 1859, '),t('public domain','gemeinfrei'),', ',away('https://commons.wikimedia.org/wiki/Category:Schiller-Galerie','Wikimedia Commons'),t('. The backdrops are drawn for this museum.','. Die Kulissen sind für dieses Museum gezeichnet.')))],
    ['poems',t('Poems','Gedichte'),part('poems',t('Three poems','Drei Gedichte'),'',tabs(t('Poems','Gedichte'),poems.map(p=>[p.id,of(p.title)]),'joy',id=>verses.replaceChildren(...poem(id))),verses)],
    ['goethe','Goethe',part('goethe',t('Goethe and Schiller','Goethe und Schiller'),'',make('div','amPair',framed('schiller-goethe'),make('div','',goethe.text.map(x=>make('p','',of(x))),make('blockquote','',make('q','',of(goethe.words)),make('small','',of(goethe.from))),
      make('div','amLinks',link(links.weimar+'&person=schiller',Globe,t('His circle on the globe','Sein Kreis auf dem Globus')))))),part('friends',t('Family and friends','Familie und Freunde'),'',make('div','amChips',near.map(o=>chip(o,()=>house.visit({person:o.id})))))],
    ['pictures',t('Pictures','Bilder'),part('pictures',t('Pictures of him','Bilder von ihm'),'',hung(...[...works.keys()].filter(id=>id.startsWith('schiller-'))))],
    ['grave',t('Two skulls','Zwei Schädel'),part('grave',t('The poet and the two skulls','Der Dichter und die zwei Schädel'),'',make('div','amGrave',grave.map(([title,text])=>make('div','',make('h4','',of(title)),make('p','',of(text)))))),part('stories',t('Told about him','Über ihn erzählt'),'',make('div','amTaleList',p.stories.map(s=>tale(s))))]
  ]
  const portrait=button('amSitter',()=>house.visit({work:'schiller-simanowiz'}),framed('schiller-simanowiz'));portrait.setAttribute('aria-label',of(works.get('schiller-simanowiz').name))
  portrait.querySelector('img').loading='eager'
  const el=make('article','amRoom',
    make('div','amRoomHero',make('div','amWays',button('amHome',house.home,make('i','','10'),of(p.hall.title))),
      make('div','amRoomIn',portrait,make('div','',make('small','',t('A room of his own','Ein eigenes Zimmer')),make('h2','','Friedrich Schiller'),make('p','',t('He fled from a duke, was never well, never rich, and wrote nine plays that have not left the stage since. Travel with him, raise the curtain, read with him.','Er floh vor einem Herzog, war nie gesund und nie reich und schrieb neun Stücke, die seither nicht von der Bühne verschwunden sind. Reisen Sie mit ihm, heben Sie den Vorhang, lesen Sie mit ihm.')),
        make('nav','',parts.map(([id,words])=>button('',()=>el.querySelector(`[data-part=${id}]`).scrollIntoView({behavior:calm()?'auto':'smooth'}),words)))))),
    ...parts.flatMap(([,,...sections])=>sections),
    make('div','amRoomPart amLinks',link(links.writers+'?writer=schiller',BookOpen,t('His books in the museum of writers','Seine Bücher im Museum der Schriftsteller')),link(links.weimar+'&person=schiller',Globe,t('His life on the globe','Sein Leben auf dem Globus'))))
  return {el,show:id=>el.querySelector(`[data-part=${id}]`)?.scrollIntoView(),dispose(){map?.dispose();show.dispose()}}
}
