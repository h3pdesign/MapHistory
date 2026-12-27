import {Box3,Group,Vector3} from 'three'
import {space} from '../biology/space.js'
import {buildAtom,buildSpecimen} from './specimens.js'

/**
 * The show case of an element. show('atom') or show('piece') changes what stands in it. info.act is what one can do with the piece,
 * act(on) does it, info.dark tells that it glows, night(on) switches off the light. rests() is asked each picture: while it is true nothing moves.
 */
export function elementStage(host,{sign,element,label,rests,still=false}={}){
  const s=space(host,{label,still,rests,floor:!still}),piece=buildSpecimen(sign),rooms={piece:{...piece,view:piece.view||[24,14,.98]}}
  let now,time=0,night=false
  const usual=s.scene.environmentIntensity,lamps=s.scene.children.filter(o=>o.isDirectionalLight).map(o=>[o,o.intensity])
  // Light that only surrounds a thing does not count for its size.
  const boxOf=group=>{const box=new Box3;group.updateMatrixWorld(true);group.traverse(o=>{if(o.isMesh&&!o.isSprite)box.expandByObject(o)});return box}
  function show(id,fly=false){
    if(id==='atom')rooms.atom??={...buildAtom(element),view:[28,24,.98]}
    if(now)s.scene.remove(now.group)
    now=rooms[id];s.scene.add(now.group)
    now.box??=boxOf(now.group)
    if(id==='atom'&&!now.lifted){const r=now.box.getSize(new Vector3).x/2;now.box=new Box3(new Vector3(-r,-r*.62,-r),new Vector3(r,r*.62,r));now.lifted=true}
    s.fit(now.box);s.look(now.box,now.view,fly)
    s.request()
  }
  show('piece')
  s.each(past=>{time+=past;if(s.calm&&!still&&!now.act)return false;return !!now.step?.(s.calm&&!now.act?0:time,past)})
  return {canvas:s.canvas,free:s.free,info:{act:piece.act,dark:piece.dark},show,
    act(on){piece.act.run(on);s.request()},
    night(on){night=on;s.scene.environmentIntensity=night?usual*.1:usual;for(const [o,power] of lamps)o.intensity=night?power*.05:power;piece.lightOff(on);s.request()},
    view(...way){s.look(now.box,way)},
    paint(t=0){now.step?.(t,0);s.paint()},
    dispose(){
      // What stands aside is not in the scene, so its shapes are freed here.
      const aside=new Group;for(const own of Object.values(rooms))if(own!==now)aside.add(own.group)
      s.scene.add(aside);s.dispose()
    }}
}
