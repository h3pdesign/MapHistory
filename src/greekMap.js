import {phoeniciaMap} from './phoeniciaMap.js'
import {persiaMap} from './persiaMap.js'
import {language} from './i18n.js'

// The Greek world joins three other maps: colonies and Carthage, Persia with Alexander and his
// successors, and the Roman provinces. The visible years choose among them.
const colonies=['west','pontos','sicily'],wars=['greece','tenthousand','west','iran','india','successors']
// A view that starts before the colonies, such as all years, shows them.
export const chapter=years=>!years||years[0]<=-1100||years[1]<-359?'colonies':years[1]<=-30?'wars':'rome'

export function greekMap(draw){
  const early=phoeniciaMap(draw),late=persiaMap(draw)
  let rome,loading
  const load=()=>Promise.all([early.load(),late.load()])
  // The Roman map follows only when its years are visible.
  function roman(){
    loading??=import('./romanMap.js').then(async({romanMap})=>{
      const map=romanMap(draw)
      await map.load()
      rome=map
      draw()
    }).catch(()=>{loading=null})
    return rome
  }
  function layer(years){
    if(early.campaigns.chosen())return early
    if(late.campaigns.chosen())return late
    const now=chapter(years)
    return now==='colonies'?early:now==='wars'?late:roman()
  }
  function base(ctx,view){
    for(const {campaigns} of [early,late])campaigns.settle(view.years)
    layer(view.years)?.base(ctx,view)
  }
  const places=(ctx,view,boxes)=>layer(view.years)?.places(ctx,view,boxes)
  function controls(host,api){
    early.campaigns.controls(host,api,{only:colonies,guests:[[late.campaigns,wars]]})
    host.querySelector('.atlasHeading').textContent=language==='de'?'Phasen':'Phases'
  }
  return {load,base,places,controls}
}
