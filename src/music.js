// Background music: the six pieces of the original score (score.json) in turn with the historical pieces.
// The historical pieces are in pieces.json, their sound comes from scripts/music.py:
//   span     first and last year of the piece
//   areas    regions with this music, by the letters of the history panel. x stands for the expeditions,
//            w for the battles of Napoleon
//   general  true for a piece that also suits Europe and the whole world in its years
//   nations  for a sea battle, the piece plays only where one of these names stands among the two sides
//   alone    true where the pieces of these nations do not mix with music of other countries
//   places   on an expedition, the piece plays only where the journey names one of these places
//   gain     below 1 for a file that is louder than the others
import pieces from './pieces.json' with {type:'json'}
import score from './score.json' with {type:'json'}
import {fetch} from './files.js'

/** Pieces for a region and its visible years, the best first. A battle can name its own piece. A sea battle tells who fights, an expedition the words of its places, and their music comes first. */
export function choosePieces({area='A',years:[lo,hi],first,sides,places=[]}){
  const shared=({span:[a,b]})=>Math.min(b,hi)-Math.max(a,lo)
  // A piece fits well when its years and the visible ones cover much of each other.
  const fit=p=>(shared(p)+1)/(Math.max(p.span[1],hi)-Math.min(p.span[0],lo)+1)
  const best=list=>list.filter(p=>shared(p)>=0).sort((a,b)=>(b.id===first)-(a.id===first)||fit(b)-fit(a))
  let own=best(pieces.filter(p=>p.areas.includes(area)))
  if(sides){
    const theirs=own.filter(p=>p.nations?.some(name=>sides.includes(name)))
    own=theirs.some(p=>p.alone)?theirs.filter(p=>p.alone):[...theirs,...own.filter(p=>!p.nations)]
  }else if(area==='n')own=own.filter(p=>!p.alone)
  if(area==='x'){
    const there=own.filter(p=>p.places?.some(name=>places.includes(name)))
    own=[...there,...own.filter(p=>!p.places)]
  }
  if(own.length)return own
  const wide=best(pieces.filter(p=>p.general))
  return wide.length?wide:pieces.filter(p=>p.id==='modern')
}

// The theme sets the opening, the rest of the score follows.
export function chooseScore({area,years:[lo,hi]}){
  const year=Math.trunc((lo+hi)/2)
  const lead=score.find(p=>area&&p.areas.includes(area))||score.find(p=>year>=p.span[0]&&year<=p.span[1])||score[0]
  return [lead,...score.filter(p=>p!==lead)]
}

/** Everything that plays in a scene: its theme, then the historical pieces of its place and time in turn with the rest of the score. Keep the order in sync with TV/Music.swift. */
export function chooseMusic(scene){
  const [theme,...others]=chooseScore(scene),old=choosePieces(scene),list=[theme]
  for(let i=0;i<Math.max(old.length,others.length);i++)list.push(...old.slice(i,i+1),...others.slice(i,i+1))
  return list
}
// A theme goes on until another scene brings another theme, a historical piece as long as it fits the scene.
const goesOn=list=>score.includes(music.piece)?list[0]===lead:list.includes(music.piece)

const listeners=new Set()
const read=key=>{try{return localStorage.getItem('maphistory.'+key)}catch{}}
const keep=(key,value)=>{try{localStorage.setItem('maphistory.'+key,value)}catch{}}
const saved=Number(read('volume')??.4)
export const music={on:false,piece:null,failed:false,volume:saved>=0&&saved<=1?saved:.4,adjustable:true}
const silence='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
let song,loaded,lead,scene={area:'A',years:[1919,2026]},timer,turn=0,address,waiting=false
let mixer,gain,soft=1,softer,fade=1,finishFade,request,unlock
const tell=()=>{for(const fn of listeners)fn()}
function applyVolume(){
  const value=music.volume*fade*soft*(loaded?.gain??1)
  if(gain)gain.gain.setTargetAtTime(value,mixer.currentTime,.012)
  else if(song&&music.adjustable)song.volume=value
}
function audio(){
  if(song)return
  song=new Audio()
  // iOS may ignore HTMLMediaElement.volume. Keep native playback as a fallback.
  song.volume=.5
  music.adjustable=Math.abs(song.volume-.5)<.01
  if(!music.adjustable){
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(Context)try{
      mixer=new Context()
      const trim=mixer.createGain()
      trim.connect(mixer.destination)
      mixer.createMediaElementSource(song).connect(trim)
      gain=trim
      music.adjustable=true
    }catch{mixer?.close();mixer=null}
  }
  applyVolume()
  song.onended=()=>{if(!waiting&&music.on)nextPiece()}
  document.addEventListener('visibilitychange',()=>{
    if(!music.on)return
    if(document.hidden)song.pause()
    else if(!waiting&&loaded)play()
  })
}
/** Quiet while somebody reads aloud. Between two texts the music stays low for a moment. */
export function duck(on,to=.25){
  clearInterval(softer)
  const aim=on?to:1
  let wait=on?0:40
  softer=setInterval(()=>{
    if(wait-->0)return
    soft=on?Math.max(aim,soft-.08):Math.min(aim,soft+.03)
    applyVolume()
    if(soft===aim)clearInterval(softer)
  },40)
}
// Fade an independent envelope. A slider move never cancels a pending track change.
function ramp(target,ms){
  finishFade?.()
  if(!music.adjustable||song.paused||fade===target){
    fade=target;applyVolume()
    return Promise.resolve()
  }
  const start=performance.now(),from=fade
  return new Promise(resolve=>{
    const timer=setInterval(()=>{
      const k=Math.min(1,(performance.now()-start)/ms)
      fade=from+(target-from)*(.5-.5*Math.cos(Math.PI*k))
      applyVolume()
      if(k===1)finishFade()
    },24)
    finishFade=()=>{clearInterval(timer);finishFade=null;resolve()}
  })
}
function errorPlaying(error,mine){
  if(mine!==turn||!music.on||error.name==='AbortError')return
  waiting=false
  if(error.name==='NotAllowedError')onFirstTouch()
  else{song.pause();music.on=false;music.failed=true;tell()}
}
function play(){
  const mine=turn
  mixer?.resume().catch(()=>{})
  song.play().then(()=>{if(mine===turn&&music.on)ramp(1,420)}).catch(e=>errorPlaying(e,mine))
}
async function start(piece){
  const mine=++turn
  request?.abort()
  request=new AbortController()
  waiting=true
  music.piece=piece
  music.failed=false
  tell()
  try{
    // Blob playback also supports the Mac app's local URL scheme without range requests.
    const response=await fetch('./'+(piece.file||'music/'+piece.id+'.mp3'),{signal:request.signal})
    if(!response.ok)throw Error('Music unavailable')
    const blob=await response.blob()
    if(mine!==turn)return
    await ramp(0,480)
    if(mine!==turn)return
    if(address)URL.revokeObjectURL(address)
    song.src=address=URL.createObjectURL(blob)
    loaded=piece
    waiting=false
    if(!document.hidden)play()
  }catch(e){errorPlaying(e,mine)}
}
function onFirstTouch(){
  if(unlock)return
  const kinds=['pointerup','keydown']
  const begin=()=>{
    unlock()
    if(music.on)setMusic(true)
  }
  unlock=()=>{for(const kind of kinds)removeEventListener(kind,begin,true);unlock=null}
  for(const kind of kinds)addEventListener(kind,begin,true)
}
export function setMusic(on){
  audio()
  clearTimeout(timer)
  unlock?.()
  music.on=on
  music.failed=false
  keep('music',on?'on':'off')
  if(on){
    const list=chooseMusic(scene),same=goesOn(list)
    lead=list[0]
    mixer?.resume().catch(()=>{})
    if(loaded&&loaded===music.piece&&same&&!waiting)play()
    else{
      if(!loaded){song.src=silence;song.play().catch(()=>{})}
      start(lead)
    }
  }else{
    turn++
    request?.abort()
    waiting=false
    finishFade?.()
    song.pause()
  }
  tell()
}
export function nextPiece(){
  if(!music.on)return
  clearTimeout(timer)
  const list=chooseMusic(scene)
  lead=list[0]
  start(list[(list.indexOf(music.piece)+1)%list.length])
}
export function setVolume(value){
  if(!Number.isFinite(value))return
  music.volume=Math.max(0,Math.min(1,value))
  applyVolume()
  keep('volume',music.volume)
}
export function setScene(next){
  scene=next
  clearTimeout(timer)
  if(!music.on||!song||unlock)return
  timer=setTimeout(()=>{
    const list=chooseMusic(scene),same=goesOn(list)
    lead=list[0]
    if(!same&&music.piece!==lead)start(lead)
  },1200)
}
export function onMusic(fn){
  listeners.add(fn)
  return ()=>listeners.delete(fn)
}
export function resumeMusic(){
  if(read('music')!=='on')return
  music.on=true
  onFirstTouch()
  tell()
}
