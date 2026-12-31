import {modelSound} from '../modelSound.js'
import {createElement,ArrowRight,RotateCcw,X} from 'lucide'
import {links} from '../links.js'
import {anterior,closed,credit,forms,only,layers,parts} from './anatomy.js'
import {filling} from './filling.js'
import {button,make,of,plain,t} from './parts.js'
import {stand} from './stand.js'
import {cycles,latin,lessonLayers,palettes,sections,views} from './study.js'
import {touches} from './touchList.js'

// The human body: the measured model with its layers, a list of its parts, and the discoveries that opened it.
const found=[['-500 Alcmaeon finds thought in the brain','Alcmaeon finds thought in the brain','Alkmaion findet das Denken im Gehirn'],['-260 Erasistratus finds the valves of the heart','Erasistratus finds the valves of the heart','Erasistratos findet die Herzklappen'],
  ['1242 Ibn al-Nafis finds the path of blood through the lungs','Ibn al-Nafis finds the path of blood through the lungs','Ibn al-Nafis findet den Weg des Blutes durch die Lunge'],['1628 Harvey describes blood circulation','Harvey describes blood circulation','Harvey beschreibt den Blutkreislauf'],
  ['1661 Malpighi sees the finest blood vessels','Malpighi sees the finest blood vessels','Malpighi sieht die feinsten Blutgefäße'],['1888 Cajal draws the cells of the brain','Cajal draws the cells of the brain','Cajal zeichnet die Zellen des Gehirns'],
  ['1895 Röntgen discovers X-rays','Röntgen discovers X-rays','Röntgen entdeckt die nach ihm benannten Strahlen'],['1901 Blood groups','Blood groups','Blutgruppen'],['1967 A heart beats in another body','A heart beats in another body','Ein Herz schlägt in einem anderen Körper']]
export const discoveries=found
const year=key=>{const y=+key.split(' ')[0];return y<0?t(`${-y} BCE`,`${-y} v. Chr.`):String(y)}
const first=['skin','bones','organs','blood'],other={female:'male',male:'female'}

/** choose is told each part that is chosen, the layers and the shape of the body, woman or man. rests() tells that something covers the page. */
export function bodyWing({chosen='',shown=first,form='man',choose,rests}){
  const host=make('div','bioStage'),card=make('div','bioCard'),list=make('div','bioParts'),keys=make('div','bioLayers'),wait=make('p','bioWait',t('The body is being opened …','Der Körper wird geöffnet …'))
  host.append(wait);card.setAttribute('role','status')
  const on=new Set(shown);let part=parts.some(p=>p.id===chosen)?chosen:'',stage,ended=false
  const outside=()=>closed[part] // The body on whose closed skin alone the part is seen.
  const fits=layer=>forms.find(f=>f.layer===layer)?.id||form,say=()=>choose(part,[...on],form)
  const rows=new Map
  const groups=layers.map(layer=>{
    const own=parts.filter(p=>p.layer===layer.id).map(p=>{
      const b=button('',()=>pick(p.id,true),of(p.name));rows.set(p.id,b)
      return {b,words:plain([latin[p.id],...p.name,...p.text].join(' '))}
    })
    const el=make('details','',make('summary','',make('i'),of(layer.name),make('small','',String(own.length))),make('div','',own.map(o=>o.b)))
    el.style.setProperty('--own',layer.colour)
    return {el,own}
  })
  list.append(...groups.map(g=>g.el))
  const switches=layers.map(layer=>{
    const b=button('',()=>{on.has(layer.id)?on.size>1&&on.delete(layer.id):on.add(layer.id);on.has(layer.id)&&on.delete(other[layer.id]);part&&!on.has(parts.find(p=>p.id===part).layer)&&(part='');paint();stage?.choose(part,false).then(()=>stage?.show([...on]));say()},make('i'),of(layer.name))
    b.style.setProperty('--own',layer.colour)
    return b
  })
  keys.setAttribute('role','group');keys.setAttribute('aria-label',t('Layers','Schichten'))
  keys.append(...switches,modelSound('body',()=>form+'-'+part))
  const bodies=make('div','bioForms',forms.map(f=>button('',()=>turnTo(f.id),of(f.name))));bodies.setAttribute('role','group');bodies.setAttribute('aria-label',t('Body','Körper'))
  /** Shows the body of a woman or a man, with the organs of that body if those of the other were seen. */
  function turnTo(id){
    if(id===form)return
    form=id
    const {layer}=forms.find(f=>f.id===id),was=other[layer],back=outside()
    if(on.delete(was))on.add(layer)
    if(parts.find(p=>p.id===part)?.layer===was||only[part]||outside())part=''
    paint();say();stage?.shape(form);stage?.choose(part,back).then(()=>stage?.show([...on]))
  }
  // The whole figure from outside, its skin closed. A second press brings back the layers from before.
  let before=first
  const whole=()=>on.size===1&&on.has('skin'),full=button('bioFull',()=>{
    const next=whole()?before:['skin'];if(!whole())before=[...on]
    on.clear();for(const id of next)on.add(fits(id)===form?id:other[id])
    part='';paint();say();stage?.choose('',true);stage?.show([...on])
  },t('Full body','Ganzer Körper'))
  const front=make('div','bioAnterior',make('span','',t('Front view','Vorderansicht')),anterior.map(id=>{
    const b=button('',()=>pick(id,true,true),of(parts.find(p=>p.id===id).name))
    b.disabled=true
    return b
  }))
  // Face and hands from near by, on the closed skin.
  const close=make('div','bioAnterior',make('span','',t('Close-up','Nahansicht')),views.map(({id,name})=>{
    const b=button('',async()=>{
      if(!whole()){before=[...on];on.clear();on.add('skin')}
      part='';paint();say();await stage.choose('',false);await stage.show([...on]);stage.near(id)
      if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'center'})
    },of(name))
    b.disabled=true
    return b
  }))
  // The drawing keeps its own layer visibility. The study controls can dim a layer without removing its parts.
  const settings={mode:'natural',plane:'off',depth:50,cycle:'rest',elbow:0,knee:0,opacity:{}}
  const phase=make('output','bioPhase'),apply=frame=>stage?.study({...settings,frame})
  phase.setAttribute('aria-live','off')
  const sliders=new Map()
  function slider(id,name,max,change,unit='%'){
    const range=Object.assign(make('input'),{type:'range',min:0,max,value:settings[id]??100})
    const amount=make('span','',range.value+unit)
    range.oninput=()=>{
      amount.textContent=range.value+unit
      change(+range.value)
    }
    const label=make('label','bioRange',make('span','',name),range,amount)
    sliders.set(id,{label,range,amount})
    return label
  }
  function select(id,name,rows,change){
    const select=make('select','',rows.map(([value,...pair])=>Object.assign(make('option','',of(pair)),{value})))
    select.onchange=()=>{settings[id]=select.value;change()}
    return make('label','',name,select)
  }
  function reveal(ids){
    part='';on.clear();for(const id of ids)on.add(id)
    stage?.choose('',false);stage?.show([...on]);paint();say()
  }
  const depth=slider('depth',t('Slice position','Schnittlage'),100,x=>{settings.depth=x;apply('section')})
  depth.hidden=true
  function move(key,x){
    settings[key]=x
    if(x&&(!on.has('bones')||!on.has('muscles')||part))reveal(['bones','muscles'])
    apply('joint')
  }
  const tools=make('details','bioStudy',make('summary','',t('Sections, movement & colour','Schnitte, Bewegung & Farbe')),
    make('div','bioStudyTools',
      select('mode',t('Colour','Farbe'),palettes,()=>apply()),
      select('plane',t('Section','Schnitt'),sections,()=>{depth.hidden=settings.plane==='off';apply('section')}),depth,
      select('cycle',t('Function','Funktion'),cycles,()=>{
        const visible=lessonLayers[settings.cycle]
        if(visible)reveal(visible)
        apply(visible?'lesson':settings.cycle==='rest'?'section':undefined)
      }),phase,
      slider('elbow',t('Elbow','Ellenbogen'),110,x=>move('elbow',x),'°'),
      slider('knee',t('Knee','Knie'),95,x=>move('knee',x),'°'),
      make('strong','',t('Layer opacity','Deckkraft der Schichten')),
      layers.map(layer=>slider(layer.id,of(layer.name),100,x=>{settings.opacity[layer.id]=x/100;apply()})),
      make('small','',t('Motion and timing are schematic. Sections show the visible surfaces at the selected cut.','Bewegungen und zeitliche Abläufe sind schematisch. Schnitte zeigen die sichtbaren Flächen an der gewählten Schnittebene.'))))
  function paint(){
    for(const {id} of layers)sliders.get(id).label.hidden=!on.has(id)
    full.setAttribute('aria-pressed',String(whole()))
    switches.forEach((b,i)=>{b.setAttribute('aria-pressed',String(on.has(layers[i].id)));b.hidden=fits(layers[i].id)!==form})
    forms.forEach((f,i)=>bodies.children[i].setAttribute('aria-pressed',String(f.id===form)))
    for(const [id,b] of rows)b.toggleAttribute('aria-current',id===part)
    const own=parts.find(p=>p.id===part),alone=on.size===1&&layers.find(l=>on.has(l.id)),layer=own&&layers.find(l=>l.id===own.layer)
    card.style.setProperty('--own',(layer||alone||{colour:'#7fcdb7'}).colour)
    if(own){
      const off=button('icon',()=>pick('',true),createElement(X));off.setAttribute('aria-label',t('Close','Schließen'))
      card.replaceChildren(make('div','',make('small','',make('i'),of(layer.name)),off),make('h3','',of(own.name)),Object.assign(make('em','bioLatin',latin[own.id]),{lang:'la'}),make('p','',of(own.text)),...own.id==='penis'?[filling()]:[])
    }else card.replaceChildren(make('h3','',alone?of(alone.name):t('Look inside','Hineinsehen')),make('p','',alone?of(alone.text):t('Switch the layers on and off, turn the body, and tap a part to learn what it does. The heart beats and the lungs breathe.','Schalten Sie Schichten ein und aus, drehen Sie den Körper und tippen Sie auf einen Teil, um zu erfahren, was er tut. Das Herz schlägt, die Lunge atmet.')),...!alone||['skin','bones'].includes(alone.id)?[make('p','bioDiffer',make('b','',of(forms.find(f=>f.id===form).name)+': '),of(forms.find(f=>f.id===form).text))]:[])
  }
  /** Chooses a part, and shows its layer. fly takes the view there. */
  async function pick(id,fly,study=false){
    part=id
    const own=parts.find(p=>p.id===id)
    if(own){on.add(own.layer);on.delete(other[own.layer]);form=only[id]||fits(own.layer)}
    if(outside()){if(!whole())before=[...on];on.clear();on.add('skin');form=outside()}
    paint()
    if(id)rows.get(id).closest('details').open=true
    say();stage?.shape(form)
    if(own&&stage&&(outside()||stage.layers.has(other[own.layer])))await stage.show([...on])
    await stage?.choose(id,fly,study)
    if(study&&host.getBoundingClientRect().top<0)host.scrollIntoView({block:'center'})
  }
  const turn=button('icon',()=>pick('',true),createElement(RotateCcw));turn.title=t('Back to the first view','Zurück zur ersten Ansicht');turn.setAttribute('aria-label',turn.title)
  const el=make('section','bioBody',make('div','bioShow',host,make('div','bioCorner',full,turn),bodies,keys),make('div','bioSide',tools,close,front,card,list))
  const stands=touches.map(own=>stand(own,{load:()=>import('./touch.js'),rests,see(id){pick(id,true);el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}))
  const touch=make('section','bioTouch',make('h2','',t('Please touch','Bitte anfassen')),make('p','',t('Eight parts of the body at work. Take the golden knob, or watch.','Acht Teile des Körpers bei der Arbeit. Fassen Sie den goldenen Knopf an, oder sehen Sie zu.')),make('div','bioStands',stands.map(own=>own.el)))
  const more=make('section','bioFound',make('h2','',t('How people learned this','Wie man das herausfand')),make('div','',found.map(([key,...name])=>Object.assign(make('a','',make('small','',year(key)),make('strong','',of(name)),createElement(ArrowRight)),{href:links.science+'?entry='+encodeURIComponent(key)}))),
    make('p','bioSource',t('Model: ','Modell: '),Object.assign(make('a','',credit.name),{href:credit.source,target:'_blank',rel:'noopener'}),', ',Object.assign(make('a','',credit.licence),{href:credit.licence.startsWith('CC')?credit.href:credit.source,target:'_blank',rel:'noopener'}),t('. The shapes were measured from scans of an adult man, then simplified and coloured here. The woman, her organs and the penis were shaped by hand after textbooks. Every body differs a little. This is no medical advice.','. Die Formen wurden aus Aufnahmen eines erwachsenen Mannes gemessen und hier vereinfacht und gefärbt. Die Frau, ihre Organe und der Penis wurden nach Lehrbüchern von Hand geformt. Jeder Körper ist ein wenig anders. Kein medizinischer Rat.')))
  paint()
  setTimeout(async()=>{
    try{
      const {bodyStage}=await import('./body.js')
      if(ended)return
      stage=bodyStage(host,{label:t('Model of the human body','Modell des menschlichen Körpers'),rests,change:id=>pick(id,false),phase:id=>{phase.textContent=id?of(parts.find(p=>p.id===id).name):''}})
      stage.canvas.addEventListener('pointerdown',()=>stage.free(true),{once:true})
      stage.shape(form);apply()
      await stage.show([...on])
      if(ended)return
      wait.remove()
      for(const b of [close,front].flatMap(box=>[...box.querySelectorAll('button')]))b.disabled=false
      if(part)await pick(part,true)
    }catch(error){
      console.error(error)
      if(!ended)wait.textContent=t('The model could not be opened. Please try again later.','Das Modell ließ sich nicht öffnen. Bitte versuchen Sie es später noch einmal.')
    }
  },30)
  return {els:[el,touch,more],pick,
    /** Shows only the parts whose names or texts have all words. */
    filter(words){
      let n=0
      for(const {el:box,own} of groups){
        let some=0
        for(const {b,words:text} of own){const fits=words.every(w=>text.includes(w));b.hidden=!fits;some+=fits}
        box.hidden=!some;box.open=words.length?!!some:box.contains(rows.get(part)||null);n+=some
      }
      return n
    },
    state:()=>({chosen:part,shown:[...on]}),
    dispose(){ended=true;stage?.dispose();stands.forEach(own=>own.dispose())}}
}
