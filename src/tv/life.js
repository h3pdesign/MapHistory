// The models on the beginning of life for the Apple TV app: organs, egg, sperm cell, the first days and the child in the womb. src/biology/lifeModels.js
// describes them. scripts/tv-biology.mjs makes their meshes, because the formulas would take minutes here, and notes where everything is at each step.
import * as T from 'three'
import {models,organs,weeks} from '../biology/lifeTexts.js'
import {say} from '../labs/bench.js'
import {flush} from './canvas.js'
import {EACH,pedestal} from './creature.js'
import {plate,show} from './stand.js'

const native=globalThis.native,of=pair=>say(...pair),grown=weeks.slice(1)
const size=([,cm,gram])=>say('about ','etwa ')+(cm<1?Math.round(cm*10)+' mm':cm.toLocaleString(say('en','de'))+' cm')+(gram?', '+(gram<1000?gram+' g':(gram/1000).toLocaleString(say('en','de'))+' kg'):'')
let live=null

export function openLife(id,title){
  return bench=>{
    const own=models.find(m=>m.id===id),{things,moments,marks,between,box,corners,dot}=JSON.parse(native.read('biology/life.json'))[id],steps=own.weeks?grown:own.steps
    const all=new T.Box3().setFromArray(box),{off,facts}=pedestal(all,{free:true,pole:{child:-2.2,egg:-5.5,germ:-5,womb:-5,testicle:-3.5,sperm:0}[id],look:id==='egg'?[own.view[0],own.view[1],.78]:own.view,skin:[]}),name=plate(title,'')
    let row=0
    const skin=[],tints=[]
    for(const {from,count,many,tint,clear,size,vessels} of things)for(let i=0;i<many;i++){skin.push({from,count,row:row++});tints.push([...tint,size,0,0,0,clear])}
    skin.push({...dot,row})
    live={id,skin,tints,moments,marks,between,off,at:0,to:0,part:'',step:0,numbers:new Float32Array(skin.length*EACH),before:null,span:facts.length,facts:{...facts,skin}}
    // Everything in one mesh; only the grain of its tissue tells the parts apart.
    native.flesh('skin',`biology/life-${id}.mesh`,Float32Array.from(corners.flatMap(n=>[n,38,0])))
    flush();show('plate',name)
    const tell=()=>{
      const now=steps?.[live.step],here=live.marks[live.step]
      if(live.part&&!here[live.part])live.part=''
      if(live.part){const [en,de,...text]=organs[live.part];bench.tell(of([en,de])+'\n'+of(text))}
      else if(own.weeks)bench.tell(`${of(own.word)} ${now[0]}: ${size(now)}\n${of(now.slice(3))}`)
      else bench.tell(now?of(now.name)+'\n'+of(now.text):of(own.text))
      own.parts.forEach((part,i)=>{names.keys[i].hidden=!here[part]})
      names.set(live.part);live.before=null
    }
    if(steps)bench.slider(of(own.word),{min:0,max:steps.length-1,value:own.weeks?6:0,show:v=>own.weeks?String(grown[v][0]):`${v+1} / ${steps.length}`},v=>{live.step=v;live.to=v*between;if(between===1)live.at=live.to;live.part='';tell()})
    const names=bench.choice(say('Parts','Teile'),own.parts.map(part=>[part,of(organs[part])]),'',part=>{live.part=part===live.part?'':part;tell()})
    if(own.weeks){live.step=6;live.at=live.to=6*between}
    tell()
  }
}
/** Goes on to the chosen step. Gives {facts} the first time, true if something moved, or false. */
export function moveLife(past){
  if(!live)return false
  const {skin,tints,moments,marks,between,off,numbers,part,step,span}=live
  if(live.at!==live.to)live.at=Math.abs(live.to-live.at)<.02?live.to:live.at+(live.to-live.at)*Math.min(1,past*2.4)
  if(live.before===live.at)return false
  live.before=live.at
  const low=Math.floor(live.at),k=live.at-low,a=moments[low],b=moments[Math.min(moments.length-1,low+1)]
  for(let i=0;i<tints.length;i++){
    const o=i*EACH,p=i*12,from=a[p]||a[p+1]||a[p+2]||a[p+5],to=b[p]||b[p+1]||b[p+2]||b[p+5]
    if(!from&&(!to||!k)){numbers[o+15]=-1;continue}
    for(let c=0;c<12;c++)numbers[o+c]=(from&&to?a[p+c]+(b[p+c]-a[p+c])*k:from?a[p+c]:b[p+c])+(c%4===3?off[c>>2]:0)
    numbers.set(tints[i],o+12)
  }
  // A small golden ball marks the part that is told.
  const o=tints.length*EACH,at=part&&marks[step][part]
  numbers.fill(0,o,o+EACH)
  if(at){for(let c=0;c<3;c++){numbers[o+c*5]=span*.011;numbers[o+c*4+3]=at[c]+off[c]}numbers.set([1,.55,.05,.05,.45,.2,.01,1],o+12)}else numbers[o+15]=-1
  native.mesh('live',numbers,null)
  const {facts}=live;live.facts=null
  return facts?{facts}:true
}
export function closeLife(){live=null}
