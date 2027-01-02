import {rocket,rover,spacecraft} from '../../moon/craft.js'
import {craftScale} from '../../compareData.js'
import {staged} from './kit.js'

const moon=['#77736a','#6b675f'],pad=['#8d8a84','#77746e']
const looks={'craft-sputnik1':[30,10,.82],'craft-sputnik2':[35,8,.84],'craft-explorer1':[35,8,.9],'craft-apollo':[32,10,1],'rover-walk':[62,8,.92],'rover-apollorover':[38,16,1],'rover-lunokhod':[38,16,1],'craft-vostok':[62,6,.86],'craft-mercury':[35,8,.86],'craft-orion':[40,8,.9]}
/** A rocket, craft or rover of the Moon flights on a stand of this museum. Rockets and what drove or stood on the Moon have ground below them, the others a rod. */
export function borrow(id){
  const name=id.slice(id.indexOf('-')+1)
  let group
  if(id.startsWith('rocket-')){
    const r=rocket(name);r.flame.removeFromParent();r.group.scale.setScalar(r.height);group=r.group
  }else if(name==='walk'){group=rover('walk');group.scale.setScalar(1.9)}
  else{
    const m=[craftScale[id.startsWith('rover-')?id:name][0]].flat(),made=id.startsWith('rover-')?{group:rover(name)}:spacecraft(name)
    // The two ships of an Apollo flight are not drawn at one scale.
    if(name==='apollo')for(const [part,mesh] of Object.entries(made.parts))if(!['descent','ascent'].includes(part))mesh.removeFromParent()
    group=made.group;group.scale.set(...m.length===3?m:[m[0],m[0],m[0]])
  }
  const hidden=[]
  group.traverse(m=>{if(m.isMesh&&!m.visible||m.isSprite)hidden.push(m)})
  for(const m of hidden)m.removeFromParent()
  const footed=id.startsWith('rocket-')||id.startsWith('rover-')||name==='apollo'
  return staged([group],{footed,earth:id.startsWith('rocket-')?pad:moon,look:looks[id]||[35,8,1],borrowed:true})
}
