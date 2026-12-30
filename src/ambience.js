import {gunSound} from './gunSound.js'
import {channels,effects,onEffects} from './effects.js'
import {current} from './visits.js'

// A slow surf rhythm, wind across open ground, or the subdued air of a gallery.
let source,filter,volume,swell,depth
function adjust(){
  if(!source)return
  const now=source.context.currentTime,sea=/^#(ships|compare|forster|fleets)/.test(current),open=sea||/^#(maps|history|cities|battles)/.test(current)
  filter.frequency.setTargetAtTime(sea?1050:open?570:245,now,.55)
  swell.frequency.setTargetAtTime(sea?.14:open?.065:.34,now,.4)
  const gain=channels.ambience.volume*(sea?.21:open?.14:.08)*(effects.on?effects.volume:0)
  volume.gain.setTargetAtTime(gain,now,.15)
  depth.gain.setTargetAtTime(gain*(sea?.65:open?.38:.06),now,.15)
}
export function listen(){
  if(!channels.ambience.volume){
    if(source){source.stop();swell.stop();volume.disconnect();source=null}
    return
  }
  if(source||!gunSound.ready(true))return
  const {audio}=gunSound.out()
  source=audio.createBufferSource();source.buffer=gunSound.rumble();source.loop=true
  filter=audio.createBiquadFilter();volume=audio.createGain();volume.gain.value=0
  swell=audio.createOscillator();depth=audio.createGain();depth.gain.value=0
  swell.connect(depth).connect(volume.gain)
  source.connect(filter).connect(volume).connect(audio.destination)
  adjust();swell.start();source.start()
}
onEffects(adjust)
addEventListener('exhibit-visit',adjust)
