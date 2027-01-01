// The 3D places that a photo can be taken of. Each engine makes its picture known here with photoStage(), see docs/photo-mode.md. src/photo.js takes the photos.
const stages=new Set(),told=()=>dispatchEvent(new Event('photostage'))
const sizes=typeof ResizeObserver==='undefined'?null:new ResizeObserver(told)
// The eye of a link that was opened, until its place is there. opening: the view of the link is still on its way, and an older place may be standing yet.
let wanted=null,opening=false

/**
 * stage: canvas; renderer, of three.js; draw() draws the present moment at once; link() is the address of the place, a hash;
 * name() its name and a second line, for the caption; eye() a list of numbers that says all about the view that the link does not;
 * stand(numbers) brings that view back; shown() is false while something else covers the picture. Call it once the place shows its usual view.
 * Returns what takes the place from the list again, to be called before it is disposed of.
 */
export function photoStage(stage){
  stages.add(stage);sizes?.observe(stage.canvas)
  told()
  if(!opening)arrive()
  return ()=>{if(stages.delete(stage)){sizes?.unobserve(stage.canvas);told()}}
}
/** Call it when shown() of a stage has changed. */
export const photoChanged=told
/** The place in view, or nothing. */
export const photoNow=()=>[...stages].findLast(({canvas,shown})=>canvas.isConnected&&canvas.clientWidth&&canvas.clientHeight&&shown?.()!==false)

const exact=n=>String(Number((n||0).toPrecision(8)))
/** The link of a place with the eye of the visitor. */
export const withEye=(link,eye)=>link+(link.includes('?')?'&':'?')+'eye='+eye.map(exact).join('_')
/** Parts a link from its eye: [link, numbers or null]. */
export function partEye(link){
  const [path,query='']=link.split('?'),parts=query.split('&').filter(Boolean),own=parts.find(p=>p.startsWith('eye='))
  if(!own)return [link,null]
  const rest=parts.filter(p=>!p.startsWith('eye=')),eye=own.slice(4).split('_').map(v=>v?Number(v):NaN)
  return [path+(rest.length?'?'+rest.join('&'):''),eye.length<60&&eye.every(n=>Number.isFinite(n)&&Math.abs(n)<1e9)?eye:null]
}
/** A link is being opened, with its eye or none. */
export function expectEye(eye){wanted=eye;opening=true}
/** The view of the link is open. Its place may follow later. */
export function eyeOpened(){opening=false;arrive()}
function arrive(){
  const stage=wanted&&photoNow()
  if(!stage)return
  const eye=wanted
  wanted=null
  if(eye.length===stage.eye().length)Promise.resolve(stage.stand(eye)).catch(console.warn)
}
