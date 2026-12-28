import {planeStage} from '../planeStage.js'
import {buildModel} from '../inventions/index.js'
import {start} from '../inventions/use.js'
import {drum,upright} from '../inventions/tools.js'

// What the instruments of the astronomers share. Each has a file of its own, made and used like the inventions (src/inventions/use.js).
export const rad=Math.PI/180
export const turnBy=(slow,past)=>1-Math.exp(-past*slow)
/** Degrees and minutes. */
export const minutes=angle=>{const all=Math.round(Math.abs(angle)*60);return (angle<0?'−':'')+Math.floor(all/60)+'° '+String(all%60).padStart(2,'0')+'′'}
/** A flat band bent around z, from one angle to another in degrees, on edge: r is its outer radius, wide lies across, deep along z. */
export function band(k,r,wide,deep,look,{from=0,to=360,n=72,z=0}={}){
  const step=(to-from)/n*rad
  for(let i=0;i<n;i++){const a=from*rad+(i+.5)*step,q=r-wide/2;k.at([Math.cos(a)*q,Math.sin(a)*q,z],[0,0,a],()=>k.box([0,0,0],[wide,r*step*1.012,deep],look))}
}
/** Strokes of a scale on such a band. long(i) gives the length of stroke i, or 0. */
export function scale(k,r,z,look,{from=0,to=360,every=5,long=i=>i%6?.02:.04,thick=.003}={}){
  for(let i=0,a=from;a<=to+1e-6;a+=every,i++){const l=long(i);if(l)k.at([Math.cos(a*rad)*(r-l/2),Math.sin(a*rad)*(r-l/2),z],[0,0,a*rad],()=>k.box([0,0,0],[l,thick,.002],look))}
}
/** A small person in a long coat, for the size of things. */
export function person(k,at,high,coat,hat='#2a2420',turn=0){
  k.at(at,[0,turn,0],()=>{
    upright(k,[[0,0],[0,.17],[.05,.18],[.45,.12],[.56,.105],[.72,.135],[.8,.12],[.84,.05],[.88,0]],[coat,'cloth'],[0,0,0],14)
    for(const side of [-1,1])k.tube([[0,.78,side*.12],[.06,.6,side*.17],[.16,.52,side*.1]],[.045,.04,.03],[coat,'cloth'],{n:8,steps:3})
    k.ball([0,.92,0],[.066,.08,.062],['#d8a987','skin'],{n:12});upright(k,[[.95,0],[.95,.1],[.965,.1],[.97,.062],[1.02,.056],[1.03,0]],[hat,'cloth'],[0,0,0],12)
  },high)
}
export {drum,upright}
/** A model on the table of an experiment. file gives the module, title and sub stand on its plate. */
export async function instrument(b,file,title,sub){
  let ended=false
  b.onEnd(()=>{ended=true})
  const model=await buildModel(await file)
  if(ended)return model.dispose()
  // The Apple TV app puts it on a stand of its own, see src/tv/space.js.
  if(b.model)return b.model(model,title,sub)
  const stage=planeStage(b.screen,model,{title,sub,label:title})
  stage.view(...model.look)
  start(b,model,stage)
  b.onEnd(()=>stage.dispose())
}
