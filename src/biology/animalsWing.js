import {modelSound} from '../modelSound.js'
import {createElement,ArrowLeft,ArrowRight,Bird,ExternalLink,FastForward,Fish,Footprints,MapPin,PersonStanding,Rabbit,Sparkles} from 'lucide'
import {exhibit,hall,keyFacts} from '../museum.js'
import {links,openLink} from '../links.js'
import {animals,halls} from './animals.js'
import stills from './stills.json'
import {button,make,of,plain,t} from './parts.js'

// The halls of the famous animals, and the page of each with its model.
const still=({id},loading='lazy')=>Object.assign(new Image(...stills[id]),{src:`./biology/animals/${id}.webp`,alt:'',loading,decoding:'async'})
const faces=['mammoth','laika','trex','dodo','panda']
export const animalLink=id=>'?animal='+id

/** visit(id) opens the page of an animal. */
export function animalsWing(visit){
  const rooms=halls.map((own,i)=>{
    const people=animals.filter(a=>a.hall===own.id).map(a=>{
      const thing=still(a),[w,h]=stills[a.id]
      // Everything on show covers about the same area, so that a whale does not end as a line.
      thing.style.setProperty('--wide',Math.min(300,Math.sqrt(34000*w/h),250*w/h).toFixed()+'px')
      return {words:plain([...a.name,...a.what,...a.text].join(' ')),tile:exhibit({thing,label:[of(a.name),of(a.what)],open:()=>visit(a.id)})}
    })
    return {id:own.id,number:i+1,title:of(own.title),wall:own.wall,people,el:hall({number:i+1,title:of(own.title),text:of(own.text),wall:own.wall,standing:people.map(p=>p.tile)})}
  })
  const door=make('section','bioDoor',make('div','',make('h2','',t('Animals with a story','Tiere mit einer Geschichte')),
    make('p','',t(`${animals.length} animals that carried kings, saved people, flew into space or are gone for ever. Each is a model that walks, swims or flies.`,`${animals.length} Tiere, die Könige trugen, Menschen retteten, ins All flogen oder für immer fort sind. Jedes ist ein Modell, das läuft, schwimmt oder fliegt.`)),make('p','bioScience',Object.assign(make('a','',t('How people learned about animals','Wie Menschen die Tiere erforschten'),createElement(ArrowRight)),{href:links.science+'?field=animals'}))),
    make('div','bioRow',faces.map(id=>{const a=animals.find(b=>b.id===id);return button('',()=>visit(id),still(a,'eager'),make('span','',of(a.name)))})))
  return {rooms,door}
}

/** The page of an animal. visit(id) goes to another, home() back to its hall, rests() tells that something covers the page. */
export function animalPage(id,{visit,home,rests}){
  const own=animals.find(a=>a.id===id),room=halls.find(h=>h.id===own.hall),mates=animals.filter(a=>a.hall===own.hall),at=mates.indexOf(own)
  const host=make('div','bioStage'),keys=make('div','bioKeys'),wait=make('p','bioWait',still(own,'eager'))
  host.append(wait)
  const step=(to,icon,words)=>to?button('icon',()=>visit(to.id),createElement(icon)):null
  const before=step(mates[at-1],ArrowLeft),after=step(mates[at+1],ArrowRight)
  before?.setAttribute('aria-label',of(mates[at-1].name));after?.setAttribute('aria-label',of(mates[at+1].name))
  if(before)before.title=of(mates[at-1].name)
  if(after)after.title=of(mates[at+1].name)
  // What it was ends with its years, such as Horse of Alexander the Great, died 326 BCE.
  const [,who,when]=/^(.*), ([^,]*\d[^,]*)$/.exec(of(own.what))||[,of(own.what)]
  const el=make('article','bioAnimal',
    make('div','bioShow',host,keys),
    make('div','bioTold',make('div','bioWays',button('bioHome',home,make('i','',String(halls.indexOf(room)+1)),of(room.title)),make('span','spacer'),before,after),
      make('h2','',of(own.name)),who&&make('p','bioWhat',who),keyFacts([t('When','Wann'),when],[t('Size','Größe'),of(own.size)]),make('p','',of(own.text)),
      own.event&&button('bioLink',()=>openLink('#history?event='+encodeURIComponent(own.event)),createElement(MapPin),t('Show on the map','Auf der Karte zeigen')),
      make('p','bioSource',t('Source: ','Quelle: '),Object.assign(make('a','',own.source,createElement(ExternalLink)),{href:own.href,target:'_blank',rel:'noopener'}),make('br'),
        t('The model is built by hand after measurements and pictures. Coat, colour and build of this single animal are approximate.','Das Modell ist von Hand nach Maßen und Bildern gebaut. Fell, Farbe und Gestalt dieses einen Tieres sind Annäherungen.'))))
  el.style.setProperty('--wall',room.wall)
  let stage,ended=false,ways=[]
  // The buttons follow what the animal does by itself.
  const show=to=>ways.forEach((b,i)=>b.setAttribute('aria-pressed',String(Math.ceil(to)===i+1)))
  // A frame first, so that the page is there before the model is built.
  setTimeout(async()=>{
    try{
      const {animalStage}=await import('./animalStage.js')
      if(ended)return
      stage=animalStage(host,{id,told:to=>show(to),label:of(own.name)+'. '+t('Model to turn','Modell zum Drehen'),rests})
      host.dataset.place=stage.info.sea?'sea':stage.info.air?'air':'land'
      wait.remove()
      stage.canvas.addEventListener('pointerdown',()=>stage.free(true),{once:true})
      const {sea,air,actName,paces}=stage.info
      const toggle=(icon,words,act)=>{const b=button('',()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));act(on)},createElement(icon),words);b.setAttribute('aria-pressed','false');return b}
      const go=(to,icon,words)=>toggle(icon,words,on=>{const now=on?to:0;stage.way(now);show(now)})
      ways=paces?[go(1,sea?Fish:air?Bird:Footprints,sea?t('Swim','Schwimmen'):air?t('Fly','Fliegen'):t('Walk','Gehen')),go(2,sea||air?FastForward:Rabbit,sea||air?t('Faster','Schneller'):t('Run','Laufen'))]:[]
      keys.append(...[...ways,modelSound(sea?'swim':air?'fly':'animal',id),
        actName&&button('',()=>stage.act(),createElement(Sparkles),of(actName)),toggle(PersonStanding,t('Beside a person','Neben einem Menschen'),on=>stage.beside(on))].filter(Boolean))
    }catch(error){
      console.error(error)
      if(!ended)keys.replaceChildren(make('p','',t('The model could not be opened.','Das Modell ließ sich nicht öffnen.')))
    }
  },30)
  return {el,hall:own.hall,name:own.name,dispose(){ended=true;stage?.dispose()}}
}
