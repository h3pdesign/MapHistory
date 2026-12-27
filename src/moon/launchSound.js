import {gunSound} from '../gunSound.js'
import {allLoops,motor} from '../motorSound.js'

// The roar of a rocket while its launch is played. It fades as the rocket climbs, and beyond the air nothing is heard.
const drive={drive:'launch'}
let loops,running
/** p is what the player of a flight shows. */
export function hearLaunch(p,shown){
  const near=p.going&&p.now.phase.id==='launch'&&gunSound.on
  if(running?.ended)running=null
  if(!near){if(running){running.stop(true);running=null}return}
  loops??=allLoops(drive,'rocket').then(made=>{loops=made})
  if(loops.then)return
  if(!running){
    if(!gunSound.ready())return
    // The picture reports ten times a second at least while it flies.
    let told=performance.now()
    running=motor(drive,gunSound.out(),'rocket',{loops,alive:()=>shown()&&!document.hidden&&performance.now()-told<1500})
    running.told=()=>{told=performance.now()}
    running.start()
  }
  running.told()
  running.place(30+1500*(p.t/p.now.phase.to)**2.2)
}
