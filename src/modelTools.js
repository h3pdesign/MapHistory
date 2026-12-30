import {createElement,Bomb,Box,Cog,Flame,Footprints,Hammer,Rocket,Sailboat,Swords,Target,Volume2,VolumeX} from 'lucide'
import {language} from './i18n.js'
import {gunSound,prepareGuns} from './gunSound.js'
import {creditsOf,needs} from './recorded.js'
import {prepare} from './recordingFiles.js'
import {driveText} from './motors.js'
import {inspectStage} from './museumInspection.js'
import './modelTools.css'

const say=(en,de)=>language==='de'?de:en
const button=(name,action,...parts)=>{const b=document.createElement('button');b.type='button';b.className=name;b.onclick=action;b.append(...parts);return b}
const word=text=>Object.assign(document.createElement('span'),{textContent:text})
/**
 * The buttons on the stage of a model: its engine or sails, its guns and the sound of both. id keeps the sound of vehicles of one type apart,
 * drive comes from src/motors.js. A ship after a wreck has a button that shows what of her was found. Gives nothing for a model without any of these.
 */
export function modelTools(model,{id,drive,guns=false,expected,accuracy}){
  inspectStage(model,{id,drive,expected,accuracy})
  guns&&=model.armed
  if(!drive&&!guns&&!model.finds&&!model.inside)return ''
  if(guns&&gunSound.on)prepareGuns()
  const box=document.createElement('div'),sound=button('gunSound',()=>{if(gunSound.toggle()&&running)gunSound.ready(true);mark()})
  const mark=()=>{const on=gunSound.on;sound.replaceChildren(createElement(on?Volume2:VolumeX));sound.setAttribute('aria-pressed',on);sound.title=say('Sound','Ton');sound.setAttribute('aria-label',sound.title)}
  let running=null
  box.className='gunTools'
  mark()
  box.append(sound)
  if(drive){
    const voiceId=id||drive.soundId
    // The engine falls silent when its page is left or the tab goes out of sight.
    const alive=()=>{
      const here=box.isConnected&&box.closest('dialog')?.open!==false
      if(here&&!document.hidden)return true
      running=null
      if(here)show()
      return false
    }
    const [icon,label]=/motor|jet|steam|rail/.test(drive.drive)?[Cog,say('Engine','Motor')]:{
      march:[Footprints,say('March','Marsch')],ride:[Footprints,say('Gallop','Galopp')],torpedo:[Cog,say('Run','Lauf')],
      event:drive.kind==='mine'?[Bomb,say('Explosion','Explosion')]:/bomb|atom/.test(drive.kind)?[Bomb,say('Drop','Abwurf')]:[Rocket,/shot|shell/.test(drive.kind)?say('Shot','Schuss'):say('Flight','Flug')]
    }[drive.drive]||[Sailboat,say('Under way','In Fahrt')]
    const what=document.createElement('small'),name=word(''),start=button('runMotor',async()=>{
      if(running){running.stop();running=null;return show()}
      // Whoever starts an engine wants to hear it.
      if(!gunSound.on){gunSound.toggle();mark()}
      if(!gunSound.ready(true))return
      const own=running={stop(){}}
      show()
      // A car of which there is a free recording is heard as it is. Without a connection its sound is worked out like the others.
      if(drive.recording){
        const {recordingOf,playRecording}=await import('./cars/recordingSound.js'),buffer=await recordingOf(gunSound.out(),drive.recording)
        if(running!==own||!alive())return
        if(buffer){const played=running=playRecording(buffer,drive.recording,gunSound.out(),{voiceId,alive,done(){if(running===played){running=null;show()}}});return}
      }
      const {motor,allLoops,playEvent}=await (drive.drive==='event'?import('./eventSound.js'):import('./motorSound.js'))
      if(playEvent)await prepare(needs(drive))
      if(running!==own||!box.isConnected)return
      if(playEvent){const played=running=playEvent(drive,gunSound.out(),id,{alive,done(){if(running===played){running=null;show()}}});return}
      const loops=await allLoops(drive,voiceId)
      if(running!==own||!alive())return
      running=motor(drive,gunSound.out(),voiceId,{loops,alive,turned:model.turned?.()})
      running.start()
      model.drive?.(true,running,drive)
    },createElement(icon),name)
    const show=()=>{
      const on=!!running
      name.textContent=on?say('Stop','Stopp'):label
      start.setAttribute('aria-pressed',on);what.hidden=!on;model.drive?.(on,running,drive)
    }
    what.textContent=driveText(drive,say,n=>n.toLocaleString(language==='de'?'de':'en'))
    if(drive.recording)what.append(say('. Recording: ','. Aufnahme: ')+say(...drive.recording.what))
    else creditsOf(drive).forEach(([by,url],i)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=by.replace('public domain',say('public domain','gemeinfrei'));what.append(i?', ':say('. Recordings: ','. Aufnahmen: '),a)})
    what.setAttribute('role','status')
    show()
    box.prepend(what);box.append(start)
  }
  if(model.finds){
    const swatch=(colour,...text)=>{const s=word(say(...text));s.className='findKey';s.style.setProperty('--key',colour);return s},told=document.createElement('small'),{keys,text}=model.finds
    told.setAttribute('role','status')
    told.append(say(...text)+' ',...[swatch('#8a5026','Found','Gefunden'),swatch('#c08a35','Found in part','Teilweise gefunden'),swatch('#d3dadc','Rebuilt','Rekonstruiert')].filter((_,i)=>keys[i]))
    told.hidden=true
    const find=button('showFinds',()=>{const on=told.hidden;told.hidden=!on;find.setAttribute('aria-pressed',on);model.inspection?.resetRestore?.();model.finds.show(on)},createElement(Hammer),word(say('What was found','Was gefunden wurde')))
    if(model.inspection)model.inspection.resetFinds=()=>{told.hidden=true;find.setAttribute('aria-pressed',false)}
    find.setAttribute('aria-pressed',false)
    find.setAttribute('aria-label',find.textContent)
    box.prepend(told);box.append(find)
  }
  if(model.inside){
    const look=button('lookInside',async()=>{const on=look.getAttribute('aria-pressed')!=='true';look.setAttribute('aria-pressed',on);try{await model.inside.show(on)}catch(e){console.warn(e);look.setAttribute('aria-pressed',false)}},createElement(Box),word(say('Look inside','Blick ins Innere')))
    look.setAttribute('aria-pressed',false)
    look.setAttribute('aria-label',look.textContent)
    box.append(look)
  }
  if(guns){
    const fire=button('fireGuns',()=>{
      if(fire.getAttribute('aria-disabled')==='true')return
      fire.setAttribute('aria-disabled','true')
      setTimeout(()=>fire.setAttribute('aria-disabled','false'),model.fire()*1000)
    },createElement(model.engine?Target:model.cold?Swords:Flame),word(model.engine?say('Shoot','Schießen'):model.cold?say('Attack','Angriff'):say('Fire','Feuern')))
    box.append(fire)
  }
  return box
}
