// The human body of the museum of biology for the Apple TV app, layer by layer, as src/biology/body.js shows it on the website.
// The app reads the measured shapes itself, see TV/Creature.swift. Here is said what is to be seen, in which colour, and what beats and breathes.
import * as T from 'three'
import {anterior,closed,forms,layers,parts} from '../biology/anatomy.js'
import {cycles,flexion,latin,lesson,lessonLayers,palettes,section,sections,studyColour} from '../biology/study.js'
import {tint} from '../biology/body.js'
import {say} from '../labs/bench.js'
import {flush} from './canvas.js'
import {EACH,pedestal} from './creature.js'
import {plate,show} from './stand.js'

const native=globalThis.native,of=pair=>say(...pair),other={female:'male',male:'female'},whole=[-.34,0,-.05,.34,1.66,.24]
const back=new Set(['trapezius','latissimus','erector','gluteus','hamstrings','calf','achilles','deepcalf','shoulderdeep','hipdeep','triceps','scapula','occipital','sacrum','kidneys','cuff'])
let live=null

/** first: the part to begin with, such as 'heart'. */
export function openBody(id,title,sub,first){
  return bench=>{
    const table=JSON.parse(native.read('biology/body.json')),rows=[],bodies={woman:new Map,man:new Map}
    // Each body has rows of its own. Only those of the body that is shown are drawn.
    for(const {id:form} of forms)for(const {id:layer} of layers)for(const own of table[form][layer]||[]){const row={...own,form,layer,row:rows.length,colour:new T.Color(tint[own.id]||layers.find(l=>l.id===layer).colour)};rows.push(row);bodies[form].set(own.id,row)}
    let form='man',found=bodies.man,before=null
    const fits=layer=>forms.find(f=>f.layer===layer)?.id||form
    const on=new Set(['skin','bones','organs','blood']),loaded=new Set,name=plate(title,sub)
    const {off,facts}=pedestal(new T.Box3().setFromArray([...whole.slice(0,3),0,0,0,0,0,0,...whole.slice(3)]),{look:[24,4,1],skin:[]})
    live={rows,form,on,off,opacity:{},elbow:0,knee:0,depth:50,plane:'off',cycle:'rest',facts:null,chosen:'',time:0,numbers:new Float32Array(rows.length*EACH),before:null}
    flush();show('plate',name)
    /** Brings what is newly to be seen, and draws the shadow anew. */
    const dress=first=>{
      live.form=form
      for(const layer of on)if(!loaded.has(form+'-'+layer)){
        const name=form+'-'+layer;loaded.add(name)
        native.flesh(name,`biology/${name}.mesh`,Float32Array.from(table[form][layer].flatMap(({corners,kind,vessels})=>[corners,30+kind,vessels])))
      }
      const {look,...rest}=facts
      live.facts={...rest,steady:true,...first?{look}:{},skin:[...rows.filter(r=>r.layer!=='skin'),...rows.filter(r=>r.layer==='skin')].filter(r=>r.form===form&&loaded.has(form+'-'+r.layer)).map(({from,count,row,layer})=>({from,count,row,mesh:form+'-'+layer}))}
      live.before=null
    }
    const tell=()=>{
      const own=parts.find(p=>p.id===live.chosen),alone=on.size===1&&layers.find(l=>on.has(l.id)),{name,text}=own||alone||{name:['Look inside','Hineinsehen'],text:['Switch the layers on and off, and choose a part to learn what it does. The heart beats and the lungs breathe.','Schalten Sie Schichten ein und aus und wählen Sie einen Teil, um zu erfahren, was er tut. Das Herz schlägt, die Lunge atmet.']}
      bench.tell(of(name)+(own?' · '+latin[own.id]:'')+'\n'+of(text))
      layers.forEach(({id},i)=>{switches.keys[i].setAttribute('aria-pressed',String(on.has(id)));switches.keys[i].hidden=fits(id)!==form;lists[i].box.hidden=!on.has(id);sliders[i].input.parentNode.hidden=!on.has(id);
        parts.filter(p=>p.layer===id&&(bodies.man.has(p.id)||bodies.woman.has(p.id))).forEach((p,k)=>{lists[i].keys[k].hidden=!found.has(p.id)});lists[i].set(live.chosen)})
      away.hidden=!live.chosen;shapes.set(form);full.setAttribute('aria-pressed',String(skinOnly()))
    }
    const pick=(id,study=false)=>{
      live.isolated=study===true&&anterior.includes(id)
      live.chosen=!live.isolated&&id===live.chosen?'':id
      const own=found.get(live.chosen)
      if(!own){live.aim=[];tell();live.before=null;return}
      // Hair and the outer organs are seen on the closed skin only.
      if(closed[own.id]&&!skinOnly()){before=[...on];on.clear();on.add('skin')}
      const [a,b,c,d,e,f]=own.box,size=Math.hypot(d-a,e-b,f-c),brain=own.layer==='brain'
      live.aim=[(a+d)/2+off[0],(b+e)/2+off[1],(c+f)/2+off[2],Math.min(9,Math.max(1,1.7/(size*1.36+.06))),back.has(own.id)?205:own.id==='callosum'||brain?68:24,brain?12:5]
      if(anterior.includes(id))live.aim.splice(4,2,0,0)
      tell();live.before=null
    }
    const shapes=bench.choice(say('Body','Körper'),forms.map(f=>[f.id,of(f.name)]),form,id=>{
      if(id===form)return
      live.isolated=false
      form=id;found=bodies[id]
      const {layer}=forms.find(f=>f.id===id),was=other[layer]
      if(on.delete(was))on.add(layer)
      if(live.chosen&&(!found.has(live.chosen)||closed[live.chosen])){live.chosen='';live.aim=[]}
      dress();tell()
    })
    const switches=bench.choice(say('Layers','Schichten'),layers.map(l=>[l.id,of(l.name)]),'',id=>{
      live.isolated=false
      if(on.has(id)){if(on.size>1)on.delete(id)}else{on.add(id);on.delete(other[id])}
      if(live.chosen&&(!on.has(found.get(live.chosen).layer)||closed[live.chosen]&&!skinOnly())){live.chosen='';live.aim=[]}
      dress();tell()
    })
    // The whole figure from outside, its skin closed. A second press brings back the layers from before.
    const skinOnly=()=>on.size===1&&on.has('skin'),full=bench.button(say('Full body','Ganzer Körper'),()=>{
      const next=skinOnly()?before||['skin','bones','organs','blood']:['skin'];if(!skinOnly())before=[...on]
      on.clear();for(const id of next)on.add(fits(id)===form?id:other[id])
      live.isolated=false;live.chosen='';live.aim=[];dress();tell()
    })
    const away=bench.button(say('Back to the body','Zurück zum Körper'),()=>pick(live.chosen))
    for(const id of anterior){
      const part=parts.find(p=>p.id===id)
      bench.button(say('Front view · ','Vorderansicht · ')+of(part.name),()=>{
        form=forms.find(f=>f.layer===part.layer).id
        found=bodies[form];on.delete(other[part.layer]);on.add(part.layer)
        dress();pick(id,true)
      })
    }
    const choices=(label,items,act)=>bench.choice(label,items.map(([id,...name])=>[id,of(name)]),items[0][0],act)
    choices(say('Colour','Farbe'),palettes,mode=>{
      for(const row of rows)row.colour.set(studyColour(mode,row.id,row.layer,tint[row.id]||layers.find(l=>l.id===row.layer).colour))
    })
    const reveal=ids=>{
      on.clear();for(const id of ids)on.add(id)
      live.chosen='';live.isolated=false
      dress();tell()
    }
    const aim=(angle,elevation,zoom=1,height=.825)=>{live.aim=[off[0],height+off[1],.096+off[2],zoom,angle,elevation]}
    choices(say('Section','Schnitt'),sections,id=>{
      live.plane=id
      const plane=section(id,live.depth)
      depth.input.parentNode.hidden=!plane
      if(plane)aim(plane.angle,plane.elevation,plane.axis===1?2:1,plane.axis===1?plane.d:.825)
      else live.aim=[]
    })
    const depth=bench.slider(say('Slice position','Schnittlage'),{min:0,max:100,value:50,show:v=>v+'%'},v=>{
      live.depth=v
      if(live.plane==='axial')aim(0,87,2,1.65*v/100)
    })
    depth.input.parentNode.hidden=true
    choices(say('Function','Funktion'),cycles,id=>{
      live.cycle=id;live.time=0
      if(lessonLayers[id]){reveal(lessonLayers[id]);aim(12,4,1.9,1.08)}
      else if(id==='rest')live.aim=[]
    })
    for(const [key,name,max] of [['elbow',say('Elbow','Ellenbogen'),110],['knee',say('Knee','Knie'),95]]){
      bench.slider(name,{min:0,max,value:0,step:5,show:v=>v+'°'},v=>{
        live[key]=v
        if(v&&(!on.has('bones')||!on.has('muscles')||live.chosen))reveal(['bones','muscles'])
        aim(68,6)
      })
    }
    const sliders=layers.map(({id,name})=>bench.slider(say('Opacity · ','Deckkraft · ')+of(name),{min:0,max:100,value:100,step:5,show:v=>v+'%'},v=>{live.opacity[id]=v/100}))
    const lists=layers.map(layer=>bench.choice(of(layer.name),parts.filter(p=>p.layer===layer.id&&(bodies.man.has(p.id)||bodies.woman.has(p.id))).map(p=>[p.id,of(p.name)]),'',pick))
    if(first&&!found.has(first)){
      const own=forms.find(f=>bodies[f.id].has(first))
      if(own){form=own.id;found=bodies[form];if(on.delete(other[own.layer]))on.add(own.layer);shapes.set(form)}
    }
    const deep=found.get(first)?.layer
    if(deep&&!on.has(deep)){on.add(deep);on.delete(other[deep])}
    dress(true);deep?pick(first):tell()
  }
}
/** Lets the heart beat and the lungs breathe. Gives {facts,aim} with what is new, true if only something moved, or false. */
export function moveBody(past){
  if(!live)return false
  const {rows,form,on,chosen,numbers,off}=live,home=rows.find(r=>r.form===form&&r.id===chosen)?.layer
  if(live.cycle!=='pause')live.time+=past
  const cue=lesson(live.cycle,live.time),plane=section(live.plane,live.depth)
  const cut=plane?[1,6,4][plane.axis]+plane.d:0
  // Seventy beats and fourteen breaths a minute.
  const b=live.time*70/60%1,pump=Math.exp(-(((b-.18)/.09)**2)),breath=Math.sin(live.time*14/60*2*Math.PI)*.5+.5,deep=on.size>1
  const swell={heart:1-.055*pump,coronary:1-.055*pump,lungs:1+.028*breath,airway:1+.008*breath,lungarteries:1+.008*breath,lungveins:1+.008*breath},lift={diaphragm:.006,liver:.004,stomach:.004,spleen:.003}
  for(const {id,row,layer,colour,size,box,form:own} of rows){
    const o=row*EACH;if(own!==form){numbers[o+15]=-1;continue}
    const flash=cue?.id===id?cue.amount:0,s=(swell[id]||1)*(live.cycle==='food'?1-.035*flash:1),mine=id===chosen||id==='coronary'&&chosen==='heart',skin=layer==='skin',veil=id==='breasts'&&!mine,ghost=veil||(closed[id]||skin&&closed[chosen]?false:skin?deep||chosen&&!mine:chosen&&!mine&&!(layer===home&&other[layer]))
    numbers.fill(0,o,o+EACH)
    if(live.opacity[layer]===0||live.isolated&&!mine||!on.has(layer)||closed[id]&&deep){numbers[o+15]=-1;continue}
    for(let c=0;c<3;c++){numbers[o+c*5]=s;numbers[o+c*4+3]=(box[c]+box[c+3])/2*(1-s)+off[c]-(c===1?(lift[id]||0)*breath:0)}
    const glow=mine&&!skin?.025:0,alpha=(live.opacity[layer]??1)*(ghost?veil?.9:skin?.55:.38:1)
    numbers.set([colour.r+glow+flash*.68,colour.g+flash*.31,colour.b,size,...flexion(id,live.elbow,live.knee),cut,alpha],o+12)
  }
  const {facts,aim}=live
  if(!facts&&!aim&&live.before&&numbers.every((v,i)=>v===live.before[i]))return false
  live.before=numbers.slice();live.facts=live.aim=null
  native.mesh('live',numbers,null)
  return facts||aim?{facts,aim}:true
}
export function closeBody(){live=null}
