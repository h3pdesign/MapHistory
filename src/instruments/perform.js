import {effects} from '../effects.js'
import {nearest,voiceOf,voices} from './voices.js'
// Plays a list of notes {at, length, note} of tunes.js in time. What is seen follows the clock of the sound.
const AHEAD=.18
/**
 * on(note,key) and off(key) show each note, end() comes after the last, every(seconds) at each step. loop: seconds after which the list begins again, read anew from list().
 * way(): how it is played just now, see choices of voices.js. Gives back stop().
 */
export function perform(player,id,list,{on=()=>{},off=()=>{},end=()=>{},loop=0,way=()=>0,loud=.72}={}){
  let over=false,timer,begun=0,turn=0,next=0,events=list(),clock
  const shown=[],playing=new Set()
  player.wake()
  const called=performance.now()
  function step(){
    if(over)return
    if(!clock){
      // The sound needs a moment to wake up. Without sound the tune is only seen.
      if(effects.on&&!player.ready()&&performance.now()-called<900)return
      clock=player.ready()?player.now:()=>performance.now()/1000;begun=clock()+.06
    }
    const now=clock()-begun
    while(true){
      const e=events[next],at=e?e.at+turn*loop:Infinity
      if(!e){if(!loop||now+AHEAD<(turn+1)*loop)break;turn++;next=0;events=list();if(!events.length)break;continue}
      if(at>now+AHEAD)break
      next++
      // After a pause of the page what was missed is left out.
      if(at<now-.3)continue
      const note=typeof e.note==='number'&&!voices[id].strings?nearest(id,e.note):e.note,choice=way(),length=e.length*.96
      const sound=e.silent?null:player.play(voiceOf(id,note,choice),note,{at:clock===player.now?begun+at:undefined,length,loud,way:voices[id].choices?.[choice]})
      if(sound)playing.add(sound)
      shown.push({from:at,to:at+Math.max(.09,length-.03),note,key:{}})
    }
    for(let i=0;i<shown.length;i++){const s=shown[i];if(!s.seen&&s.from<=now){s.seen=true;on(s.note,s.key)}if(s.to<=now){off(s.key);shown.splice(i--,1)}}
    if(!loop&&next>=events.length&&!shown.length){stop();end()}
  }
  function stop(){if(over)return;over=true;clearInterval(timer);for(const s of shown)if(s.seen)off(s.key);for(const s of playing)s.cut()}
  timer=setInterval(step,20)
  return stop
}
