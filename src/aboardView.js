import {createElement as icon,ArrowLeft,ChevronLeft,ChevronRight,CloudRainWind,Flame,Footprints,Info,MapPin,Moon,Pause,Play,Sun,Sunrise,Sunset,Volume2,VolumeX,Waves} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {sureMark} from './certainty.js'
import {fullItem,leaveFullScreen,wholeScreen} from './fullScreen.js'
import {dockChoice,stageDock} from './stageDock.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {photoStage} from './photoStage.js'
import {goBack} from './trail.js'
import {sources} from './shipyard/bismarck/texts.js'
import {stops} from './aboard/tour.js'
import {mouseLook} from './walk.js'
import {seaSwitch,seas} from './seaState.js'
import './aboard.css'

const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{const el=document.createElement(tag);if(name)el.className=name;el.append(...parts.flat().filter(x=>x||x===0));return el}
const times={morning:[Sunrise,'Morning','Morgen'],day:[Sun,'Midday','Mittag'],evening:[Sunset,'Evening','Abend'],night:[Moon,'Night','Nacht'],storm:[CloudRainWind,'Storm','Sturm']}
const weather={morning:.05,day:.06,evening:.045,night:.05,storm:.26},loudness={calm:.09,moderate:.155,rough:.24,storm:.3}
const sure=()=>sureMark('model','estimated',undefined,[
  {names:[['hull, superstructure, bridges, guns','Rumpf, Aufbauten, Brücken, Geschütze']],level:'measured',why:['Measured on the general plans of her yard, Blohm & Voss, scale 1:200.','Nach den Generalplänen der Werft Blohm & Voss im Maßstab 1:200 gemessen.']},
  {names:[['ladders, doors, hatches, rails, lockers','Treppen, Türen, Luken, Reling, Kästen']],level:'estimated',why:['Usual for German warships of these years. Number and places are chosen so that one can walk from deck to deck.','Üblich für deutsche Kriegsschiffe dieser Jahre. Zahl und Plätze sind so gewählt, dass man von Deck zu Deck gehen kann.']},
  {names:[['crew, weather, sea','Mannschaft, Wetter, See']],level:'estimated',why:['Placed freely. No photograph or log is followed.','Frei gewählt, nicht nach einem Foto oder Logbuch.']}])

/** Aboard the Bismarck at sea: a guided tour and free walking on all open decks. */
export function createAboard(leave){
  const el=make('dialog');el.id='aboard'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="abStage"><div class="abView"></div><div class="abFade"></div><p class="abWait" role="status"></p>
      <section class="abCard" hidden></section></div>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),box=q('.abStage'),view=q('.abView'),card=q('.abCard'),wait=q('.abWait'),shade=q('.abFade')
  musicButton(header);languageButton(header)
  const back=q('[data-back]');back.append(icon(ArrowLeft));back.onclick=leave
  let scene=null,sound=null,hour='day',sea='moderate',opened=0,told='',asked={}
  const walk=()=>scene?.walk
  const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
  const labelled=(b,text)=>{b.title=text;b.setAttribute('aria-label',text);return b}
  const dock=stageDock(box),full=wholeScreen(box,()=>label()),list=make('ol','dockList'),about=make('div','dockWords')
  let hours,spoken
  const fire=()=>{if(!sound.on)toggleSound(true);scene?.fire(shot=>sound?.shot(shot))}
  function toggleSound(on){const done=sound?.set(on);label();return done}
  const choose=seaSwitch(id=>setSea(id));
  const hear=()=>sound?.weather(loudness[sea],Math.max(weather[hour],{rough:.12,storm:.26}[sea]||0))
  function setSea(id){sea=id;scene?.setSea(id);hear();label()}
  /** Stormy weather brings its own sea and takes it away again. */
  function setHour(id){if(id!==hour)sea=id==='storm'?'storm':hour==='storm'?'moderate':sea;hour=id;scene?.setSea(sea);scene?.setHour(id);hear();label()}
  function label(){
    q('h1').textContent=t('Aboard the Bismarck','An Bord der Bismarck');labelled(back,t('Back','Zurück'))
    if(spoken!==language){
      spoken=language;hours=dockChoice(t('Time of day and weather','Tageszeit und Wetter'),Object.entries(times).map(([id,[sign,en,de]])=>[id,t(en,de),sign]),setHour)
      about.replaceChildren(make('p','',sure()),make('p','',Object.assign(make('a','',t('Plans, sections and sources','Pläne, Schnitte und Quellen')),{href:'#ships?special=bismarck'})))
      list.replaceChildren(...stops.map((s,i)=>make('li','',button('',()=>walk()?.go(i,false),t(...s.name)))))
    }
    choose.show(sea);hours.show(hour);mark()
    dock.set(walk()?[
      {id:'light',icon:times[hour][0],name:t('Light','Licht'),tray:hours},
      {id:'sea',icon:Waves,name:t('Sea','Seegang'),tray:choose.el},
      {id:'places',icon:MapPin,name:t('Places','Orte'),tray:list,once:true},
      {id:'fire',icon:Flame,name:t('Fire','Feuern'),run:fire},
      {id:'info',icon:Info,name:t('Info','Info'),tray:about},
      {id:'sound',icon:sound?.on?Volume2:VolumeX,name:t('Sound','Ton'),state:sound?.on?t('on','an'):t('off','aus'),run:()=>toggleSound(!sound?.on)},
      fullItem(full.on(),full.toggle)]:[])
    view.querySelector('canvas')?.setAttribute('aria-label',t('Deck of the Bismarck in 3D. Walk with the arrow keys or W, A, S, D.','Deck der Bismarck in 3D. Gehen mit den Pfeiltasten oder W, A, S, D.'))
  }
  const mark=()=>{for(const [i,li] of [...list.children].entries())li.firstChild.toggleAttribute('aria-current',i===walk()?.state.stop)}
  // ---- The card below: what one sees at a stop, or how to walk
  function fill(){
    const w=walk();card.hidden=!w;if(!w)return
    const {stop,playing,arrived}=w.state;card.classList.toggle('walkIdle',stop<0);const now=stops[stop],key=[stop,playing,arrived,language].join();if(key===told)return
    told=key;mark()
    const nav=make('div','abNav',
      labelled(button('',()=>w.go(stop<0?stops.length-1:Math.max(0,stop-1),false),icon(ChevronLeft)),t('Previous place','Vorheriger Ort')),
      button('abPlay',()=>{if(playing)w.pause();else w.play()},icon(playing?Pause:Play),make('span','',playing?t('Pause','Pause'):stop<0?t('Guided tour','Rundgang'):t('Continue','Weiter'))),
      labelled(button('',()=>w.go(Math.min(stops.length-1,stop+1),false),icon(ChevronRight)),t('Next place','Nächster Ort')))
    if(now)card.replaceChildren(make('small','',`${stop+1} / ${stops.length}`+(arrived?'':' · '+t('on the way','unterwegs'))),make('h2','',t(...now.name)),make('p','abText',t(...now.text)),
      make('details','abFrom',make('summary','',t('Sources','Quellen')),make('ul','',now.from.map(id=>{const [en,de,url]=sources[id];return make('li','',Object.assign(make('a','',t(en,de)),{href:url,target:'_blank',rel:'noopener'}))})),sure()))
    else card.replaceChildren(make('h2','',t('Walk as you like','Gehen Sie, wohin Sie möchten')),make('p','abText',matchMedia('(pointer:coarse)').matches?t('Drag to look around, walk with the stick or tap a place on the deck. Stairs and open doors lead up to the foretop.','Zum Umsehen ziehen, mit dem Stick gehen oder einen Ort auf dem Deck antippen. Treppen und offene Türen führen hinauf bis zum Vormars.'):!mouseLook()?t('Drag to look around. Walk with W, A, S, D or the arrow keys, run with Shift, hop with Space, crouch with C, or click a place on the deck. Stairs and open doors lead up to the foretop.','Zum Umsehen ziehen. Gehen mit W, A, S, D oder den Pfeiltasten, rennen mit Umschalt, springen mit der Leertaste, ducken mit C, oder auf einen Ort klicken. Treppen und offene Türen führen hinauf bis zum Vormars.'):t('Click the picture to look around with the mouse, Escape frees it. Walk with W, A, S, D or the arrow keys, run with Shift, hop with Space, crouch with C. Stairs and open doors lead up to the foretop.','Ins Bild klicken, um sich mit der Maus umzusehen, Escape gibt sie frei. Gehen mit W, A, S, D oder den Pfeiltasten, rennen mit Umschalt, springen mit der Leertaste, ducken mit C. Treppen und offene Türen führen hinauf bis zum Vormars.')))
    if(now)nav.append(labelled(button('abFree',()=>w.leave(),icon(Footprints)),t('Leave the tour and walk freely','Rundgang verlassen und frei gehen')))
    card.append(nav)
  }
  const lift=new ResizeObserver(()=>box.style.setProperty('--stick-up',matchMedia('(max-width:700px)').matches?dock.el.offsetHeight+(card.hidden?0:card.offsetHeight)+'px':'0px'));for(const part of [card,box,dock.el])lift.observe(part)
  function told_(state){
    fill()
    const id=stops[state.stop]?.id||'';if(id!==asked.stop){asked.stop=id;el.dispatchEvent(new CustomEvent('placechange',{detail:id}))}
  }
  async function build(link){
    const own=++opened,canvas=Object.assign(document.createElement('canvas'),{tabIndex:0});shut();view.replaceChildren(canvas);wait.hidden=false;wait.textContent=t('The ship is being built …','Das Schiff wird gebaut …')
    wait.style.setProperty('--picture',`url("${new URL('start/aboard/cover.webp',document.baseURI)}")`)
    const grown=growInto(wait)
    try{
      const [{aboardStage},{deckSound}]=await Promise.all([import('./aboard/stage.js'),import('./aboard/sound.js'),grown]);if(own!==opened||!el.open)return
      sound=deckSound()
      await new Promise((ready,failed)=>{
        scene=aboardStage(canvas,{hour,sea,start:{at:[-100,6.2,7.4],to:[-40,13,0]},stops:stops.map(s=>({...s,seconds:5+t(...s.text).length/14})),
          tell:{ready,failed:()=>failed(Error(t('The ship cannot be shown on this device.','Das Schiff lässt sich auf diesem Gerät nicht zeigen.'))),changed:told_,fade:v=>{shade.style.opacity=v},step:(fast,wood)=>{sound?.step(fast,wood);sound?.at(walk().feet[1])}}})
      })
      if(own!==opened)return
      wait.hidden=true;setHour(hour);label();told='';fill();link?.();canvas.focus({preventScroll:true})
      const w=walk()
      noPhoto=photoStage({canvas,renderer:scene.renderer,draw:scene.picture,link:()=>`#aboard?time=${hour}&sea=${sea}`,name:()=>[t('Battleship Bismarck','Schlachtschiff Bismarck'),t('Denmark Strait, May 1941','Dänemarkstraße, Mai 1941')],
        eye:()=>[...w.feet,w.yaw,w.tip],stand([x,y,z,yaw,tip]){w.face([x,y,z],yaw,tip)}})
    }catch(e){if(own===opened){console.error(e);wait.hidden=false;wait.textContent=e.message}}
  }
  let noPhoto
  function shut(){noPhoto?.();scene?.dispose();scene=null;sound?.dispose();sound=null;dock.set([]);card.hidden=true;shade.style.opacity=0}
  const jump=(asked_,walkThere)=>{const i=stops.findIndex(s=>s.id===asked_);if(i>=0){if(walkThere)walk().go(i,false);else walk().jump(i)}}
  onLanguage(()=>{label();told='';fill()})
  closeButton({name:'aboard',view:el,watch:[box],open:()=>'deck',close:goBack})
  el.addEventListener('close',()=>{opened++;leaveFullScreen();shut();view.replaceChildren()})
  return Object.assign(el,{
    async start(link='#aboard'){
      const want=new URLSearchParams(link.split('?')[1]),stop=want.get('stop');if(times[want.get('time')])setHour(want.get('time'));if(seas[want.get('sea')])setSea(want.get('sea'))
      if(!el.open)el.showModal()
      if(walk()){jump(stop,true);return}
      // Not awaited: the view is there at once, and the ship follows.
      asked.stop=stop||'';build(()=>{if(stop)jump(stop);if(want.has('tour'))walk().play()})
    },
    place(){const w=walk(),was=w&&{feet:[...w.feet],yaw:w.yaw,stop:w.state.stop},time=hour,was_=sea;return ()=>{setHour(time);setSea(was_);if(was)build(()=>{if(was.stop>=0)walk().jump(was.stop);else walk().put(was.feet,[was.feet[0]-Math.sin(was.yaw)*9,was.feet[1]+1.6,was.feet[2]-Math.cos(was.yaw)*9])})}},
    stage:()=>scene
  })
}
