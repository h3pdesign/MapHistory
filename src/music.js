// Background music that follows the period and theme on the screen. One switch for all views, one player.
// The pieces are in pieces.json, their sound comes from scripts/music.py:
//   span     first and last year of the piece
//   areas    regions with this music, by the letters of the history panel. x stands for the expeditions,
//            w for the battles of Napoleon
//   general  true for a piece that also suits Europe and the whole world in its years
//   nations  for a sea battle, the piece plays only where one of these names stands among the two sides
//   alone    true where the pieces of these nations do not mix with music of other countries
//   places   on an expedition, the piece plays only where the journey names one of these places
//   gain     below 1 for a file that is louder than the others
import pieces from './pieces.json' with {type:'json'}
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

const listeners=new Set()
const read=key=>{try{return localStorage.getItem('maphistory.'+key)}catch{}}
const keep=(key,value)=>{try{localStorage.setItem('maphistory.'+key,value)}catch{}}
export const music={on:false,piece:null,failed:false,volume:.4,adjustable:true}
// Without sound. A phone that plays it with the click also allows the music that arrives later.
const silence='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
// The pieces heard so far, so that one sea battle or expedition after another begins with another piece.
const heard=[]
const opening=()=>scene.sides||scene.area==='x'?[...list].sort((a,b)=>heard.lastIndexOf(a.id)-heard.lastIndexOf(b.id))[0]:list[0]
let song,loaded=null,list=[],scene={area:'A',years:[1919,2026]},timer,fading,turn=0,address,waiting=false
const tell=()=>{for(const fn of listeners)fn()}

const loudness=()=>music.volume*(loaded?.gain||1)

function audio(){
  if(song)return song
  song=new Audio()
  const saved=Number(read('volume')??music.volume)
  music.volume=saved>=0&&saved<=1?saved:.4
  song.volume=music.volume
  // The volume of a web page cannot be set on iPhone and iPad.
  music.adjustable=Math.abs(song.volume-music.volume)<.01
  song.onended=()=>{if(!waiting)nextPiece()}
  document.addEventListener('visibilitychange',()=>{
    if(!music.on||!loaded)return
    if(document.hidden)song.pause()
    else if(!waiting)song.play().catch(()=>{})
  })
  return song
}
function fadeOut(){
  clearInterval(fading)
  if(!loaded||song.paused||!music.adjustable)return Promise.resolve()
  return new Promise(done=>{
    const step=song.volume/12
    fading=setInterval(()=>{
      song.volume=Math.max(0,song.volume-step)
      if(song.volume<.01){clearInterval(fading);done()}
    },60)
  })
}
async function start(piece){
  const mine=++turn
  waiting=true
  music.piece=piece
  heard.push(piece.id)
  music.failed=false
  tell()
  try{
    // Blob playback also supports the Mac app's local URL scheme without range requests.
    const sound=fetch('./'+(piece.file||'music/'+piece.id+'.mp3')).then(response=>{
      if(!response.ok)throw Error('Music unavailable')
      return response.blob()
    })
    const [blob]=await Promise.all([sound,fadeOut()])
    if(mine!==turn||!music.on)return
    if(address)URL.revokeObjectURL(address)
    song.src=address=URL.createObjectURL(blob)
    loaded=piece
    song.volume=loudness()
    waiting=false
    if(!document.hidden)await song.play()
  }catch(error){
    if(mine!==turn||error.name==='AbortError')return
    waiting=false
    // Without a click on the page the browser refuses. The next click starts the music.
    if(error.name==='NotAllowedError')onFirstTouch()
    else{song.pause();music.on=false;music.failed=true;tell()}
  }
}
function onFirstTouch(){
  const kinds=['pointerup','keydown']
  const begin=()=>{
    for(const kind of kinds)removeEventListener(kind,begin,true)
    if(!music.on)return
    if(loaded&&!waiting)song.play().catch(()=>{})
    else{
      list=choosePieces(scene)
      start(music.piece||opening())
    }
  }
  for(const kind of kinds)addEventListener(kind,begin,true)
}

export function setMusic(on){
  audio()
  clearTimeout(timer)
  music.on=on
  music.failed=false
  keep('music',on?'on':'off')
  if(on){
    list=choosePieces(scene)
    if(loaded&&loaded===music.piece&&list.includes(loaded)){
      song.volume=loudness()
      song.play().catch(()=>{})
    }else{
      if(!loaded){song.src=silence;song.play().catch(()=>{})}
      start(list.includes(music.piece)?music.piece:opening())
    }
  }else{
    turn++
    waiting=false
    clearInterval(fading)
    song.pause()
  }
  tell()
}
export function nextPiece(){
  if(!music.on)return
  clearTimeout(timer)
  list=choosePieces(scene)
  start(list[(list.indexOf(music.piece)+1)%list.length])
}
export function setVolume(value){
  audio()
  music.volume=value
  clearInterval(fading)
  song.volume=loudness()
  keep('volume',value)
}
/** Says what is on the screen. A piece that still fits goes on, another follows when the view rests. */
export function setScene(next){
  scene=next
  clearTimeout(timer)
  if(!music.on)return
  timer=setTimeout(()=>{
    list=choosePieces(scene)
    if(!list.includes(music.piece))start(opening())
  },1500)
}
export function onMusic(fn){
  listeners.add(fn)
  return ()=>listeners.delete(fn)
}
/** The music of the last visit goes on after the first click. */
export function resumeMusic(){
  if(read('music')!=='on')return
  audio()
  music.on=true
  onFirstTouch()
  tell()
}
