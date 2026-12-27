import {createElement,Camera,ChevronLeft,ChevronRight,Maximize2,Rotate3d,X} from 'lucide'
import {language} from './i18n.js'
import {sureMark} from './certainty.js'

/**
 * Works shown as a model, by their id. build gives {group,box,look,level,note,sources,stops,ready,dispose}, see docs/art-and-music.md, "Works in 3D".
 * A model loads when its page opens. Everywhere else stands its picture in public/art/cut, made by scripts/art-model-pictures.mjs.
 */
export const artModels={
  'ancient-pergamon-altar':async()=>(await import('./sculptures/pergamon.js')).build(),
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
  const room=make('div','modelRoom',still),told=make('div','modelStop'),bar=make('div','modelBar'),about=make('div','modelAbout'),end=button('modelEnd',()=>close(),createElement(X))
  const el=make('div','artModel',room,told,bar,about,end)
  end.setAttribute('aria-label',t('Close','Schließen'))
  told.hidden=true;told.setAttribute('aria-live','polite')
  let stage,model,gone,at=-1,flat=false
  const sign=(icon,text,action,name='')=>button(name,action,createElement(icon),make('span','',text))
  function visit(next){
    const {stops}=model
    at=next<-1?stops.length-1:next>=stops.length?-1:next
    const stop=stops[at]
    stage.go(stop);told.hidden=!stop
    if(stop)told.replaceChildren(make('strong','',t(...stop.name)),make('small','',at+1+' / '+stops.length),make('p','',t(...stop.text)))
  }
  function close(){
    if(!el.classList.contains('whole'))return false
    el.classList.remove('whole');stage?.free(false);controls();return true
  }
  function controls(){
    const whole=el.classList.contains('whole'),tour=model?.stops?.length&&!flat
    bar.replaceChildren(...[
      tour&&Object.assign(button('',()=>visit(at-1),createElement(ChevronLeft)),{ariaLabel:t('Previous detail','Voriges Detail')}),
      tour&&button('',()=>visit(at+1),make('span','',t('Look around','Rundgang')),createElement(ChevronRight)),
      stage&&(flat?sign(Rotate3d,t('Model','Modell'),()=>flip(false)):sign(Camera,t('Photograph','Fotografie'),()=>flip(true))),
      stage&&!whole&&sign(Maximize2,t('Large view','Große Ansicht'),()=>{el.classList.add('whole');stage.free(true);controls();stage.canvas.focus()})].filter(Boolean))
  }
  function flip(on){
    flat=on;el.classList.toggle('flat',on)
    if(on&&!photo.isConnected)room.append(photo)
    if(on)told.hidden=true;else if(at>=0)told.hidden=false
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
    try{stage=artStage(room,model,{label:t(`${name}, a model that can be turned`,`${name}, ein drehbares Modell`)})}catch(e){model.dispose();throw e}
    el.classList.add('live');draw();controls()
  }).catch(e=>{
    // Without 3D the picture stays, with the photograph below it.
    console.error(e);if(!gone)room.append(photo),el.classList.add('flat'),about.replaceChildren(credit)
  }).finally(()=>room.classList.remove('waiting'))
  return {el,close,dispose(){gone=true;stage?.dispose()}}
}
