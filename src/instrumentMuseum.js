import {Raycaster,Vector2} from 'three'
import {createElement,ArrowLeft,ArrowRight,AudioLines,ExternalLink,Landmark,Link2,Play,Rotate3d,ScrollText,Square} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {duck} from './music.js'
import {effects,setEffects} from './effects.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {exhibit,hall,hallPlan,keyFacts,museumNav,unfold} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {byId,halls,instruments,subjects} from './instruments/list.js'
import {sources} from './instruments/sources.js'
import {sharedOn,voices} from './instruments/voices.js'
import {read,shared} from './instruments/tunes.js'
import {createPlayer} from './instruments/player.js'
import {createBench} from './instruments/bench.js'
import {perform} from './instruments/perform.js'
import './instrumentMuseum.css'

// The museum of music: 27 instruments as models in 3D that can be played. Their sounds are worked out in src/instruments/sound.js. docs/museum-of-music.md tells how.
const icons={how:AudioLines,story:ScrollText,made:Landmark}
const hallOf=new Map(halls.flatMap(h=>h.pieces.map(id=>[id,h])))
const picture=(id,lazy=true)=>Object.assign(new Image(),{src:`./instruments/${id}.webp`,alt:'',loading:lazy?'lazy':'eager',decoding:'async'})
const cited=ids=>ids.flatMap((id,i)=>{const {name,url}=sources.get(id);return [i?'; ':'',Object.assign(make('a','',name,createElement(ExternalLink)),{href:url,target:'_blank',rel:'noopener'})]})
// The same tune is heard oldest instrument first.
const heirs=instruments.filter(x=>sharedOn.includes(x.id))

export function createInstrumentMuseum(leave){
  const el=make('dialog');el.id='instruments'
  const back=button('icon',()=>state.instrument?front():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','muWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','muTools',find,count)
  let nav=museumNav('instruments')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  let state={instrument:'',words:''},stage,bench,player,turn=0,rooms=[],others=[],same=null
  const sound=()=>player||=createPlayer(.2)
  const visit=instrument=>{leaving();enter({words:state.words,instrument})}
  function front(){
    const room=state.instrument&&hallOf.get(state.instrument).id
    leaving();enter({words:state.words})
    toHall(room)
  }
  function enter(next){
    state={instrument:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.instrument&&'instrument='+state.instrument}))
  }
  function quiet(){turn++;leaveFullScreen();same?.stop();same=null;bench?.dispose();bench=null;stage?.dispose();stage=null;player?.hush()}

  function page(x){
    const room=hallOf.get(x.id),at=instruments.indexOf(x),own=turn,host=make('div','muStage',Object.assign(picture(x.id,false),{alt:t(`Model: ${x.name[0]}`,`Modell: ${x.name[1]}`)}))
    const hint=make('p','muHint',createElement(Rotate3d),make('span','',hintOf(x.id)));hint.hidden=true
    bench=createBench(x.id,sound());const ours=bench
    Promise.all([import('./planeStage.js'),Promise.all([import('./instruments/models/index.js'),growInto(host,'contain')]).then(([m])=>m.buildInstrument(x.id))]).then(([{planeStage},model])=>{
      if(own!==turn||!host.isConnected)return model.dispose()
      stage=planeStage(host,model,{title:of(x.name),sub:of(x.when),label:t(`Model: ${x.name[0]}. Turn it with the arrow keys, plus and minus bring it closer. Play it with the buttons below.`,`Modell: ${x.name[1]}. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen. Gespielt wird mit den Tasten darunter.`)})
      const ray=new Raycaster(),spot=new Vector2(),{camera}=stage
      stage.ray=(px,py,box)=>{ray.setFromCamera(spot.set(px/box.width*2-1,1-py/box.height*2),camera);return ray}
      stage.settle();stage.view(model.look[0],model.look[1],model.look[2])
      ours.attach(model,stage,host)
      host.append(fullScreenButton(host));host.classList.add('ready');hint.hidden=false
    }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
    const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to.id),createElement(icon)),{title:of(to.name),ariaLabel:of(to.name)})
    const told=make('div','muTold',
      make('div','muPaths',button('muHome',front,make('i','',String(room.number)),of(room.title)),make('span','spacer'),step(instruments[at-1],ArrowLeft),step(instruments[at+1],ArrowRight)),
      make('h2','',of(x.name)),keyFacts([t('When','Wann'),of(x.when)],[t('Where','Wo'),of(x.where)],[t('What','Was'),of(x.kind)]),make('p','muIntro',of(x.intro)),
      ...subjects.map(([key,title],i)=>{const d=unfold(make('span','muSubject',createElement(icons[key]),of(title)),make('p','',of(x[key])));d.open=!i;return d}),
      make('div','muLinks',...x.links.map(([href,name])=>Object.assign(make('a','muLink',createElement(Link2),of(name)),{href}))),
      unfold(t('Sources','Quellen'),make('p','muSource',...cited(x.from))))
    const body=make('article','muPage',make('div','muShow',host,hint),bench.el,told)
    body.style.setProperty('--wall',room.wall)
    return body
  }
  function hintOf(id){
    const v=voices[id]
    if(id==='theremin')return t('Press in the air left of the rod and move: near is high, up is loud.','In die Luft links vom Stab drücken und bewegen: nah ist hoch, oben ist laut.')
    if(id==='tr808')return t('Press the white keys for a sound, the coloured ones for its steps.','Die weißen Tasten geben einen Klang, die farbigen seine Schritte.')
    if(v.strings)return v.free?t('Press a string and slide along it. Beside it you turn the model.','Eine Saite drücken und daran entlanggleiten. Daneben drehen Sie das Modell.'):t('Press a string anywhere on the neck. Beside it you turn the model.','Eine Saite irgendwo auf dem Hals drücken. Daneben drehen Sie das Modell.')
    return t('Press the instrument itself to play. Beside it you turn the model.','Drücken Sie auf das Instrument selbst, um zu spielen. Daneben drehen Sie das Modell.')
  }

  /** One tune on many instruments, one after the other or a single one. */
  function sameTune(){
    const tiles=new Map(),all=make('button','muAll'),say=make('p','muNow');say.setAttribute('role','status');all.type='button'
    const face=()=>{all.replaceChildren(createElement(same?.all?Square:Play),same?.all?t('Stop','Anhalten'):t('Hear them one after another','Alle nacheinander hören'));for(const [id,b] of tiles)b.setAttribute('aria-pressed',same?.id===id)}
    const end=()=>{same?.stop();same=null;say.textContent='';face()}
    function play(x,rest){
      same?.stop()
      const notes=read({...shared,up:voices[x.id].shared-60}),list=rest?notes.slice(0,14):notes
      same={id:x.id,all:!!rest,stop:perform(sound(),x.id,()=>list,{end:()=>{const next=rest?.[0];next?play(next,rest.slice(1)):end()}})}
      say.textContent=of(x.name)+', '+of(x.when)
      if(!effects.on)say.append(' ',button('muLoud',()=>{setEffects(true);play(x,rest)},t('Switch the sound on','Ton einschalten')))
      face()
    }
    all.onclick=()=>same?.all?end():play(heirs[0],heirs.slice(1))
    for(const x of heirs)tiles.set(x.id,button('muTile',()=>same?.id===x.id&&!same.all?end():play(x),picture(x.id),make('span','',of(x.short))))
    face()
    return make('section','muSame',make('h2','',t('One tune, many voices','Eine Melodie, viele Stimmen')),
      make('p','',t('The notes are the same, and yet you know at once what is playing. What differs are the overtones, how a tone begins and how it dies away. The tune is the French song “Ah ! vous dirai-je, maman”, on which Mozart wrote variations.','Die Noten sind dieselben, und doch erkennt man sofort, was spielt. Verschieden sind die Obertöne, der Beginn eines Tons und sein Verklingen. Die Melodie ist das französische Lied „Ah ! vous dirai-je, maman“, über das Mozart Variationen schrieb.')),
      make('div','muAct',all,say),make('div','muTiles',...tiles.values()),
      make('p','muSmall',t('Instruments that are missing here do not have all its notes: the bone flute, the lur, the timpani, or the gamelan with its five steps.','Instrumente, die hier fehlen, haben nicht alle ihre Töne: die Knochenflöte, die Lure, die Pauken oder das Gamelan mit seinen fünf Stufen.')))
  }

  function draw(){
    quiet()
    heading.textContent=t('Museum of music','Museum der Musik')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search instruments, places, times','Instrumente, Orte, Zeiten suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.instrument
    if(state.instrument)return wall.replaceChildren(page(byId.get(state.instrument)))
    rooms=halls.map(own=>{
      const tiles=own.pieces.map(id=>{
        const x=byId.get(id)
        return {tile:exhibit({thing:picture(id),label:[of(x.name),of(x.when),of(x.where)],open:()=>visit(id)}),words:plain([x.short,x.name,x.when,x.where,x.kind,x.intro,...subjects.map(([s])=>x[s])].map(of).join(' '))}
      })
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el:hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,standing:tiles.map(x=>x.tile)})}
    })
    const door=make('section','muDoor',make('div','',make('h2','',t('Instruments that you can play','Instrumente, die Sie spielen können')),
      make('p','',t('From a bone with five holes to a box full of circuits: twenty-seven instruments stand here as models. Press their strings, keys and bells, and they sound. Every sound is calculated, none is a recording.','Vom Knochen mit fünf Löchern bis zum Kasten voller Schaltungen: Siebenundzwanzig Instrumente stehen hier als Modelle. Drücken Sie Saiten, Tasten und Glocken, und sie klingen. Jeder Klang ist berechnet, keiner ist eine Aufnahme.')),
      make('div','muStart',...['bells','harpsichord','theremin','tr808'].map(id=>button('',()=>visit(id),of(byId.get(id).short))))))
    const about=make('section','muAbout',make('h2','',t('How the sounds are made','Wie die Klänge entstehen')),
      make('p','',t('Your device works out each tone from the physics of the instrument: where a string is plucked, how stiff it is, which overtones the body carries, how fast a bell dies away. This comes close to the originals but is not them. Nobody knows how the oldest instruments were tuned, and each page says so.','Ihr Gerät berechnet jeden Ton aus der Physik des Instruments: wo eine Saite gezupft wird, wie steif sie ist, welche Obertöne der Körper trägt, wie schnell eine Glocke verklingt. Das kommt den Originalen nahe, ersetzt sie aber nicht. Wie die ältesten Instrumente gestimmt waren, weiß niemand, und jede Seite sagt es.')),
      make('p','',t('All are tuned to today’s pitch, a at 440 hertz, so that they can be compared. In Bach’s time many places tuned lower. ','Alle sind auf den heutigen Kammerton gestimmt, a mit 440 Hertz, damit man sie vergleichen kann. Zu Bachs Zeit stimmte man an vielen Orten tiefer. '),
        t('More on sound: ','Mehr über Klang: '),Object.assign(make('a','',t('Edison’s phonograph','Edisons Phonograph')),{href:'#history?inventions='+encodeURIComponent('1877 Phonograph')}),', ',Object.assign(make('a','',t('the composers','die Komponisten')),{href:'#music'}),'.'),
      make('details','',make('summary','',t('All sources','Alle Quellen')),make('ul','',...[...sources.values()].map(s=>make('li','',Object.assign(make('a','',s.name),{href:s.url,target:'_blank',rel:'noopener'}))))))
    others=[door,sameTune(),about]
    wall.replaceChildren(door,others[1],...rooms.map(r=>r.el),about)
    plan.draw(rooms)
    filter()
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.muNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    for(const part of others)part.hidden=words.length>0
    if(!n)wall.prepend(make('p','muNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('instruments');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum is silent, and gives the graphics memory and the sound back.
  el.addEventListener('close',()=>{quiet();player?.dispose();player=null;duck(false);wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #instruments, with ?instrument=ID or ?hall=ID. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),id=query.get('instrument')
    if(!el.open)el.showModal()
    // The music of the site rests here, as it would clash with what is played.
    duck(true,0)
    enter({instrument:byId.has(id)?id:''})
    toHall(query.get('hall'))
  }
  closeButton({name:'instruments',view:el,watch:[wall],open:()=>state.instrument&&'instrument',close:front})
  return el
}
