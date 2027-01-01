// The voice that reads stories and museums aloud. It is the voice of the device or browser, so nothing has to be loaded.
import {language} from './i18n.js'
// What is read aloud, the stories and museums, is written in two languages.
const told=()=>language==='de'?'de':'en'
import {channels} from './effects.js'
import {duck} from './music.js'

const speech=globalThis.speechSynthesis
export const canSpeak=!!speech&&typeof SpeechSynthesisUtterance!=='undefined'
const read=key=>{try{return localStorage.getItem('maphistory.'+key)}catch{}}
const keep=(key,value)=>{try{localStorage.setItem('maphistory.'+key,value)}catch{}}

export const rates=[.8,.9,1,1.15,1.3,1.5]
const saved=Number(read('voiceRate'))
/** always: stories are read aloud. rate: how fast, 1 is usual. */
export const voice={always:read('readAloud')==='on',rate:rates.includes(saved)?saved:1}
export function setAlways(on){voice.always=on;keep('readAloud',on?'on':'off')}
export function setRate(rate){voice.rate=rate;keep('voiceRate',rate)}

// Abbreviations and signs that a voice would spell out or stumble over.
const words={
  de:[[/\bv\. ?Chr\./g,'vor Christus'],[/\bn\. ?Chr\./g,'nach Christus'],[/\bz\. ?B\./g,'zum Beispiel'],[/\bu\. ?a\./g,'unter anderem'],[/\bJh\./g,'Jahrhundert'],[/\bca\./g,'circa'],[/\bbzw\./g,'beziehungsweise'],[/\bkm²/g,'Quadratkilometer'],[/\bkm\/h\b/g,'Kilometer pro Stunde'],[/(\d) ?[–-] ?(?=\d)/g,'$1 bis '],[/×/g,'mal']],
  en:[[/\bBCE\b/g,'B C E'],[/\bc\. ?(?=\d)/g,'about '],[/\bkm²/g,'square kilometres'],[/\bkm\/h\b/g,'kilometres an hour'],[/(\d) ?[–-] ?(?=\d)/g,'$1 to '],[/×/g,'times']]
}
export function spoken(text,lang){
  for(const [sign,word] of words[lang])text=text.replace(sign,word)
  return text.replace(/\s*·\s*/g,', ').replace(/[↗→←︎]/gu,'').replace(/\s+/g,' ').trim()
}
/** One sentence at a time: browsers break off long texts, and a pause can go on where it stopped. */
export function sentences(text){
  const list=[]
  for(const part of text.match(/.+?(?:[.!?…]+["”“»«’)]*(?=\s|$)|$)/gs)||[]){
    const last=list.at(-1)
    // "3. September", "St. Helena" and "J. S. Bach" are not the end of a sentence.
    if(last&&/(?:^|[\s(])(?:\d{1,2}|\p{L}|St|Dr|Mr|Mrs|Nr|No|Jr|Sr|Chr|[IVX]+)\.$/u.test(last))list[list.length-1]+=part
    else list.push(part)
  }
  return list.map(s=>s.trim()).filter(s=>/[\p{L}\p{N}]/u.test(s))
}
// Voices of macOS and iOS that are jokes or sound like a machine.
const odd=/^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|eSpeak)\b/i
const tongue=v=>v.lang.slice(0,2).toLowerCase()
/** The voices for a language, the best first. Those on the device come before those that need a server. */
export function voicesFor(all,lang){
  const worth=v=>(v.localService?8:0)-(odd.test(v.name)?20:0)+(/premium|natural|neural|siri/i.test(v.name+v.voiceURI)?4:/enhanced|erweitert/i.test(v.name+v.voiceURI)?3:0)+(v.default?2:0)+(/^(de[-_]DE|en[-_](GB|US))/i.test(v.lang)?1:0)
  return all.filter(v=>tongue(v)===lang).sort((a,b)=>worth(b)-worth(a))
}
export const voices=()=>canSpeak?voicesFor(speech.getVoices(),told()):[]
export const chosenVoice=()=>{const list=voices(),name=read('voice.'+told());return list.find(v=>v.voiceURI===name)||list[0]}
export const chooseVoice=uri=>keep('voice.'+told(),uri)
/** Calls fn when the browser has found its voices, which Chrome does late. */
export const onVoices=fn=>{if(canSpeak)speech.addEventListener?.('voiceschanged',fn)}
if(canSpeak){
  speech.getVoices()
  // Some browsers would go on reading after the page is gone.
  addEventListener('pagehide',()=>speech.cancel())
}
export const noVoice=()=>language==='de'?'Auf diesem Gerät wurde keine deutsche Stimme gefunden.':'No English voice was found on this device.'

let now
/**
 * Reads parts aloud, one after the other. from: the sentence to begin with. at(i,part): sentence i begins. done(ok): all is read, or the device cannot speak.
 * taken(): somebody else speaks now. Returns stop(), after which nothing is called any more.
 */
export function say(parts,{from=0,at,done,taken}={}){
  const old=now
  now=null
  old?.stop()
  old?.taken?.()
  const lang=told(),list=parts.flatMap((text,part)=>sentences(spoken(text,lang)).map(text=>({text,part})))
  const me=now={taken,stop:()=>end()}
  let i=Math.min(from,Math.max(0,list.length-1)),watch,over=false
  function end(ok){
    if(over)return
    over=true
    clearTimeout(watch)
    if(now===me)now=null
    speech?.cancel()
    duck(false)
    if(ok!==undefined)done?.(ok)
  }
  function next(){
    if(over)return
    if(i>=list.length)return end(true)
    const {text,part}=list[i],u=new SpeechSynthesisUtterance(text),own=chosenVoice()
    u.lang=own?.lang||(lang==='de'?'de-DE':'en-GB')
    if(own)u.voice=own
    u.rate=voice.rate
    u.volume=channels.narration.volume
    let past=false
    const go=ok=>{
      if(past||over)return
      past=true
      clearTimeout(watch)
      if(!ok)return end(false)
      i++
      next()
    }
    u.onstart=()=>{
      if(past||over)return
      clearTimeout(watch)
      // A browser that forgets to tell the end must not hold up the rest.
      watch=setTimeout(()=>{speech.cancel();go(true)},8000+text.length*170/voice.rate)
    }
    u.onend=()=>go(true)
    u.onerror=()=>go(false)
    me.utterance=u
    at?.(i,part)
    watch=setTimeout(()=>go(false),5000)
    speech.speak(u)
  }
  function begin(){
    if(over)return
    if(!canSpeak||speech.getVoices().length&&!voices().length)return end(false)
    duck(true)
    if(speech.speaking||speech.pending)speech.cancel()
    next()
  }
  // The caller has its handle before done() can come. Without waiting for a timer, as Safari only speaks in answer to a touch.
  queueMicrotask(begin)
  return me.stop
}
/** Milliseconds that it takes about to read a text aloud. */
export const speakingTime=text=>text.length*68/voice.rate
