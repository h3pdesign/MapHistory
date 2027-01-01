// Opens the model of a wonder of the world from src/castles for a walk: the stage of the castles draws it from the eye of the visitor. What one sees only
// from near by, people and the halls inside, comes from the file of the walk.
import {castles3d} from '../castles/index.js'
import {castleStage} from '../castles/view.js'
import {fetch} from '../files.js'
import {plots} from './wonderPlots.js'
import {DEEP,take} from './wonders.js'

export async function surround({view,fast,place}){
  const host=Object.assign(document.createElement('div'),{className:'walkCity'}),plot=plots[place.id],folk=[];view.prepend(host)
  try{
    const [castle,dem]=await Promise.all([castles3d.find(c=>c.id===plot.castle).load(),fetch(`./castles/${plot.castle}.dem`).then(r=>{if(!r.ok)throw Error('dem');return r.arrayBuffer()})])
    let around;const stage=castleStage(host,castle,dem,{small:fast,folk,raised:all=>{around=take(castle,all,folk,plot)}});stage.setTime(plot.light||'day');const draw=stage.stroll(plot.wide||75),{renderer,scene}=stage.parts()
    return {around,renderer,scene,outside:p=>p.y>DEEP+150,draw,fresh(){},dispose(){stage.dispose();host.remove()}}
  }catch(e){host.remove();throw e}
}
