// The human body of the museum of biology for the Apple TV app, layer by layer, as src/biology/body.js shows it on the website.
// The app reads the measured shapes itself, see TV/Creature.swift. Here is said what is to be seen, in which colour, and what beats and breathes.
import * as T from 'three'
import {layers,parts} from '../biology/anatomy.js'
import {tint} from '../biology/body.js'
import {say} from '../labs/bench.js'
import {flush} from './canvas.js'
import {EACH,pedestal} from './creature.js'
import {plate,show} from './stand.js'

const native=globalThis.native,of=pair=>say(...pair),other={female:'male',male:'female'},whole=[-.34,0,-.05,.34,1.66,.24]
const back=new Set(['trapezius','latissimus','erector','gluteus','hamstrings','calf','achilles','deepcalf','shoulderdeep','hipdeep','triceps','scapula','occipital','sacrum','kidneys','cuff'])
let live=null

export function openBody(id,title,sub){
  return bench=>{
    const table=JSON.parse(native.read('biology/body.json')),rows=[],found=new Map
    for(const {id:layer} of layers)for(const own of table[layer]){const row={...own,layer,row:rows.length,colour:new T.Color(tint[own.id]||layers.find(l=>l.id===layer).colour)};rows.push(row);found.set(own.id,row)}
    const on=new Set(['skin','bones','organs','blood']),loaded=new Set,name=plate(title,sub)
    const {off,facts}=pedestal(new T.Box3().setFromArray([...whole.slice(0,3),0,0,0,0,0,0,...whole.slice(3)]),{look:[24,4,1],skin:[]})
    live={rows,on,off,facts:null,chosen:'',time:0,numbers:new Float32Array(rows.length*EACH),before:null}
    flush();show('plate',name)
    /** Brings what is newly to be seen, and draws the shadow anew. */
    const dress=first=>{
      for(const layer of on)if(!loaded.has(layer)){
        loaded.add(layer)
        native.flesh(layer,`biology/${layer}.mesh`,Float32Array.from(table[layer].flatMap(({corners,kind,vessels})=>[corners,30+kind,vessels])))
      }
      const {look,...rest}=facts
      live.facts={...rest,steady:true,...first?{look}:{},skin:[...rows.filter(r=>r.layer!=='skin'),...rows.filter(r=>r.layer==='skin')].filter(r=>loaded.has(r.layer)).map(({from,count,row,layer})=>({from,count,row,mesh:layer}))}
      live.before=null
    }
    const tell=()=>{
      const own=parts.find(p=>p.id===live.chosen),alone=on.size===1&&layers.find(l=>on.has(l.id)),{name,text}=own||alone||{name:['Look inside','Hineinsehen'],text:['Switch the layers on and off, and choose a part to learn what it does. The heart beats and the lungs breathe.','Schalten Sie Schichten ein und aus und wählen Sie einen Teil, um zu erfahren, was er tut. Das Herz schlägt, die Lunge atmet.']}
      bench.tell(of(name)+'\n'+of(text))
      layers.forEach(({id},i)=>{switches.keys[i].setAttribute('aria-pressed',String(on.has(id)));lists[i].box.hidden=!on.has(id);lists[i].set(live.chosen)})
      back_.hidden=!live.chosen
    }
    const pick=id=>{
      live.chosen=id===live.chosen?'':id
      const own=found.get(live.chosen)
      if(!own){live.aim=[];tell();live.before=null;return}
      const [a,b,c,d,e,f]=own.box,size=Math.hypot(d-a,e-b,f-c),brain=own.layer==='brain'
      live.aim=[(a+d)/2+off[0],(b+e)/2+off[1],(c+f)/2+off[2],Math.min(9,Math.max(1,1.7/(size*1.36+.06))),back.has(own.id)?205:own.id==='callosum'||brain?68:24,brain?12:5]
      tell();live.before=null
    }
    const switches=bench.choice(say('Layers','Schichten'),layers.map(l=>[l.id,of(l.name)]),'',id=>{
      if(on.has(id)){if(on.size>1)on.delete(id)}else{on.add(id);on.delete(other[id])}
      if(live.chosen&&!on.has(found.get(live.chosen).layer)){live.chosen='';live.aim=[]}
      dress();tell()
    })
    const back_=bench.button(say('Whole body','Ganzer Körper'),()=>pick(live.chosen))
    const lists=layers.map(layer=>bench.choice(of(layer.name),parts.filter(p=>p.layer===layer.id&&found.has(p.id)).map(p=>[p.id,of(p.name)]),'',pick))
    dress(true);tell()
  }
}
/** Lets the heart beat and the lungs breathe. Gives {facts,aim} with what is new, true if only something moved, or false. */
export function moveBody(past){
  if(!live)return false
  const {rows,on,chosen,numbers,off}=live
  live.time+=past
  // Seventy beats and fourteen breaths a minute.
  const b=live.time*70/60%1,pump=Math.exp(-(((b-.18)/.09)**2)),breath=Math.sin(live.time*14/60*2*Math.PI)*.5+.5,deep=on.size>1
  const swell={heart:1-.055*pump,coronary:1-.055*pump,lungs:1+.028*breath,airway:1+.008*breath,lungarteries:1+.008*breath,lungveins:1+.008*breath},lift={diaphragm:.006,liver:.004,stomach:.004,spleen:.003}
  for(const {id,row,layer,colour,size,box} of rows){
    const o=row*EACH,s=swell[id]||1,mine=id===chosen||id==='coronary'&&chosen==='heart',skin=layer==='skin',ghost=skin?deep||chosen&&!mine:chosen&&!mine
    numbers.fill(0,o,o+EACH)
    if(!on.has(layer)){numbers[o+15]=-1;continue}
    for(let c=0;c<3;c++){numbers[o+c*5]=s;numbers[o+c*4+3]=(box[c]+box[c+3])/2*(1-s)+off[c]-(c===1?(lift[id]||0)*breath:0)}
    numbers.set([colour.r,colour.g,colour.b,size,...mine&&!skin?[.02,.005,.001]:[0,0,0],ghost?skin?.55:.38:1],o+12)
  }
  const {facts,aim}=live
  if(!facts&&!aim&&live.before&&numbers.every((v,i)=>v===live.before[i]))return false
  live.before=numbers.slice();live.facts=live.aim=null
  native.mesh('live',numbers,null)
  return facts||aim?{facts,aim}:true
}
export function closeBody(){live=null}
