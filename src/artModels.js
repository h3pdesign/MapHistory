import {modelSound} from './modelSound.js'
import {createElement,Camera,ChevronLeft,ChevronRight,Footprints,List,MapPin,Maximize2,Rotate3d,X} from 'lucide'
import {language} from './i18n.js'
import {sureMark} from './certainty.js'
import {openLink} from './links.js'

/**
 * Works shown as a model, by their id. build gives {group,box,look,level,note,sources,stops,ready,dispose}, see docs/art-and-music.md, "Works in 3D".
 * A model loads when its page opens. Everywhere else stands its picture in public/art/cut, made by scripts/art-model-pictures.mjs.
 */
export const artModels={
  'ancient-pergamon-altar':async()=>(await import('./sculptures/pergamon.js')).build(),
  'ancient-trajans-column':async()=>(await import('./sculptures/trajan.js')).build(),
  'nicola-pulpit-in-the-pisa-baptistery':async()=>(await import('./sculptures/pisa.js')).build(),
  'stoss-angelic-salutation':async()=>(await import('./sculptures/stoss.js')).build(),
  'riemenschneider-altar-of-the-holy-blood':async()=>(await import('./sculptures/riemenschneider.js')).build(),
}

const t=(en,de)=>language==='de'?de:en
const make=(tag,name,...parts)=>{const el=document.createElement(tag);el.className=name;el.append(...parts.filter(Boolean));return el}
const button=(name,action,...parts)=>{const b=make('button',name,...parts);b.type='button';b.onclick=action;return b}
/**
 * The model of a work on its page, over its picture until it is there. still and photo are pictures, name the title, credit a line for the photograph.
 * Gives back {el,dispose,close()}: close() ends the large view and tells whether it was open.
 */
export function modelView(id,{still,photo,name,credit}){
  const room=make('div','modelRoom',still),told=make('div','modelStop'),bar=make('div','modelBar'),about=make('div','modelAbout'),index=make('div','modelIndex'),end=button('modelEnd',()=>close(),createElement(X))
  const el=make('div','artModel',room,told,bar,about,index,end)
  end.setAttribute('aria-label',t('Close','Schließen'))
  told.hidden=index.hidden=true;told.setAttribute('aria-live','polite')
  let stage,model,gone,at=-1,flat=false,shift='',walking=false
  const sign=(icon,text,action,name='')=>button(name,action,createElement(icon),make('span','',text))
  function visit(next,stay){
    const {stops,states}=model
    index.hidden=true;if(!stay)stroll(false)
    at=next<-1?stops.length-1:next>=stops.length?-1:next
    const stop=stops[at]
    // A detail that is seen only in another state of the work shows that one, and the next detail goes back.
    if(states&&(stop?.state||shift)&&(stop?.state||shift)!==states.now){const before=shift||states.now;states.show(stop?.state||shift);shift=stop?.state?before:''}
    model.focus?.(at);if(!stay)stage.go(stop);told.hidden=!stop
    if(stop)told.replaceChildren(...[stop.chapter&&make('em','',t(...stop.chapter)),make('strong','',t(...stop.name)),make('small','',stop?.count?t(...stop.count):at+1+' / '+stops.length),make('p','',t(...stop.text)),
      stop.more&&make('p','modelMore',make('b','',t('What research says: ','Was die Forschung sagt: ')),t(...stop.more)),
      stop.place&&sign(MapPin,t(...stop.place[1]),()=>openLink(stop.place[0]))].filter(Boolean))
    told.scrollTop=0
    if(states)controls()
  }
  /** All details by chapter. */
  function list(){
    index.hidden=!index.hidden
    if(index.hidden)return
    const groups=[]
    for(const [i,stop] of model.stops.entries()){
      if(i&&t(...stop.chapter)===t(...groups.at(-1)[0].chapter))groups.at(-1).push(stop);else groups.push([stop])
      stop.index=i
    }
    index.replaceChildren(button('modelShut',list,createElement(X)),...groups.map(group=>Object.assign(make('details','',make('summary','',t(...group[0].chapter)),
      ...group.map(stop=>Object.assign(button('',()=>visit(stop.index),make('small','',stop.scene===undefined?'':stop.scene+1),make('span','',t(...stop.name))),{ariaCurrent:stop.index===at?'true':null}))),{open:group.some(s=>s.index===at)})))
    index.firstChild.setAttribute('aria-label',t('Close','Schließen'));index.scrollTop=0
    index.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
  }
  /** Walking takes the large view. */
  function stroll(on){
    if(on===walking)return
    // One walks where there is ground around the work.
    if(on&&model.walk.where&&!model.walk.where.includes(model.states.now))model.states.show(model.walk.where[0])
    walking=on;at=-1;model.focus?.(-1);index.hidden=true;told.hidden=!on
    if(on){el.classList.add('whole');stage.free(true);told.replaceChildren(make('strong','',t('Walk','Umhergehen')),make('p','',t('Drag to look around. Tap the ground to walk there, or use the arrow keys and W A S D. Tap a figure to learn who it is.','Ziehen, um sich umzusehen. Auf den Boden tippen, um dorthin zu gehen, oder Pfeiltasten und W A S D. Eine Figur antippen, um zu erfahren, wer sie ist.')))}
    controls();stage.walk(on);if(on)stage.canvas.focus()
  }
  function close(){
    if(!index.hidden){index.hidden=true;return true}
    stroll(false)
    if(!el.classList.contains('whole'))return false
    el.classList.remove('whole');stage?.free(false);controls();return true
  }
  function controls(){
    const whole=el.classList.contains('whole'),tour=model?.stops?.length&&!flat,stop=model?.stops?.[at]
    bar.replaceChildren(...[
      tour&&Object.assign(button('',()=>visit(at-1),createElement(ChevronLeft)),{ariaLabel:t('Previous detail','Voriges Detail')}),
      tour&&button('',()=>visit(at+1),make('span','',t('Look around','Rundgang')),createElement(ChevronRight)),
      tour&&model.stops[0].chapter&&sign(List,t('All parts','Alle Teile'),list),
      ...!flat&&!stop?.count&&model?.states?.list.map(([id,name])=>Object.assign(button('',()=>{shift='';if(walking&&model.walk.where?.includes(id)===false)stroll(false);model.states.show(id);if(!model.fits)return controls();const i=model.fits(at)?at:-1;visit(i,walking);controls()},make('span','',t(...name))),{ariaPressed:String(model.states.now===id)}))||[],
      stage&&!flat&&modelSound(/^(stoss|riemenschneider)/.test(id)?'wood':'stone',id),
      stage&&!flat&&model.walk&&Object.assign(sign(Footprints,t('Walk','Umhergehen'),()=>stroll(!walking)),{ariaPressed:String(walking)}),
      stage&&(flat?sign(Rotate3d,t('Model','Modell'),()=>flip(false)):sign(Camera,t('Photograph','Fotografie'),()=>flip(true))),
      stage&&!whole&&sign(Maximize2,t('Large view','Große Ansicht'),()=>{el.classList.add('whole');stage.free(true);controls();stage.canvas.focus()})].filter(Boolean))
  }
  function flip(on){
    if(on)stroll(false);flat=on;el.classList.toggle('flat',on)
    if(on&&!photo.isConnected)room.append(photo)
    index.hidden=true;if(on)told.hidden=true;else if(at>=0)told.hidden=false
    draw();controls()
  }
  function draw(){
    if(flat)return about.replaceChildren(credit)
    about.replaceChildren(make('div','modelSure',sureMark('model',model.level||'reconstructed',model.note),make('span','',t('Turn it with the mouse or a finger','Mit Maus oder Finger drehen'))),
      make('details','',make('summary','',t('How the model was made','So entstand das Modell')),make('p','',t(...model.note)),
        model.sources&&make('p','',t('Sources: ','Quellen: '),...model.sources.flatMap(([text,href],i)=>[i?' · ':'',Object.assign(make('a','',Array.isArray(text)?t(...text):text),{href,target:'_blank',rel:'noopener'})]))))
  }
  room.classList.add('waiting')
  Promise.all([artModels[id](),import('./artStage.js')]).then(([made,{artStage}])=>{
    if(gone)return made.dispose()
    model=made
    try{stage=artStage(room,model,{label:t(`${name}, a model that can be turned`,`${name}, ein drehbares Modell`),tap:model.pick&&((ray,reach)=>{const i=model.pick(ray,reach);if(i>=0)visit(i,walking);return i>=0})})}catch(e){model.dispose();throw e}
    el.classList.add('live');el.classList.toggle('told',!!model.stops?.[0]?.chapter);draw();controls()
  }).catch(e=>{
    // Without 3D the picture stays, with the photograph below it.
    console.error(e);if(!gone)room.append(photo),el.classList.add('flat'),about.replaceChildren(credit)
  }).finally(()=>room.classList.remove('waiting'))
  return {el,close,dispose(){gone=true;stage?.dispose()}}
}
