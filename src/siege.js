import {gunSound} from './gunSound.js'

/**
 * Lets an engine from before the cannon shoot: its parts move by the cycle of landKit in src/land/kit.js until it is wound and loaded again.
 * Has the same form as battery in src/planeStage.js: {fire(),step(seconds since the last picture),high(),busy(),dispose()}.
 */
export function siege({group,parts,cycle}){
  const moved=parts.flatMap((part,i)=>part.kind==='motion'?[{...part,meshes:group.children.filter(m=>m.userData.part===i)}]:[])
  let t=null,heard=[]
  function place(at){
    const s=cycle.state(at)
    for(const {base,pose,meshes} of moved){
      const here=pose(s)
      for(const mesh of meshes){mesh.visible=!!here;if(here){mesh.matrix.multiplyMatrices(base,here);mesh.matrixWorldNeedsUpdate=true}}
    }
  }
  return {
    fire(){t=0;heard=[...cycle.sounds].sort((a,b)=>a[0]-b[0]);return cycle.time+.1},
    step(past){
      if(t===null)return
      t+=past
      while(heard.length&&heard[0][0]<=t)gunSound.play({delay:0,...heard.shift()[1]})
      if(t<cycle.time)return place(t)
      t=null;place(0)
    },
    /** Metres up to which the arm reaches just now, or 0. */
    high:()=>t!==null&&cycle.high&&t<cycle.high[1]?cycle.high[0]*group.scale.y:0,
    busy:()=>t!==null,dispose(){t=null}
  }
}
