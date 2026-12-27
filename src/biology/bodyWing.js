import {createElement,ArrowRight,RotateCcw,X} from 'lucide'
import {links} from '../links.js'
import {credit,layers,parts} from './anatomy.js'
import {button,make,of,plain,t} from './parts.js'
import {stand} from './stand.js'
import {touches} from './touchList.js'

// The human body: the measured model with its layers, a list of its parts, and the discoveries that opened it.
const found=[['-500 Alcmaeon finds thought in the brain','Alcmaeon finds thought in the brain','Alkmaion findet das Denken im Gehirn'],['-260 Erasistratus finds the valves of the heart','Erasistratus finds the valves of the heart','Erasistratos findet die Herzklappen'],
  ['1242 Ibn al-Nafis finds the path of blood through the lungs','Ibn al-Nafis finds the path of blood through the lungs','Ibn al-Nafis findet den Weg des Blutes durch die Lunge'],['1628 Harvey describes blood circulation','Harvey describes blood circulation','Harvey beschreibt den Blutkreislauf'],
  ['1661 Malpighi sees the finest blood vessels','Malpighi sees the finest blood vessels','Malpighi sieht die feinsten Blutgefäße'],['1888 Cajal draws the cells of the brain','Cajal draws the cells of the brain','Cajal zeichnet die Zellen des Gehirns'],
  ['1895 Röntgen discovers X-rays','Röntgen discovers X-rays','Röntgen entdeckt die nach ihm benannten Strahlen'],['1901 Blood groups','Blood groups','Blutgruppen'],['1967 A heart beats in another body','A heart beats in another body','Ein Herz schlägt in einem anderen Körper']]
export const discoveries=found
const year=key=>{const y=+key.split(' ')[0];return y<0?t(`${-y} BCE`,`${-y} v. Chr.`):String(y)}
const first=['skin','bones','organs','blood'],other={female:'male',male:'female'}

/** choose is told each part that is chosen. rests() tells that something covers the page. */
export function bodyWing({chosen='',shown=first,choose,rests}){
  const host=make('div','bioStage'),card=make('div','bioCard'),list=make('div','bioParts'),keys=make('div','bioLayers'),wait=make('p','bioWait',t('The body is being opened …','Der Körper wird geöffnet …'))
  host.append(wait);card.setAttribute('role','status')
  const on=new Set(shown);let part=parts.some(p=>p.id===chosen)?chosen:'',stage,ended=false
  const rows=new Map
  const groups=layers.map(layer=>{
    const own=parts.filter(p=>p.layer===layer.id).map(p=>{
      const b=button('',()=>pick(p.id,true),of(p.name));rows.set(p.id,b)
      return {b,words:plain([...p.name,...p.text].join(' '))}
    })
    const el=make('details','',make('summary','',make('i'),of(layer.name),make('small','',String(own.length))),make('div','',own.map(o=>o.b)))
    el.style.setProperty('--own',layer.colour)
    return {el,own}
  })
  list.append(...groups.map(g=>g.el))
  const switches=layers.map(layer=>{
    const b=button('',()=>{on.has(layer.id)?on.size>1&&on.delete(layer.id):on.add(layer.id);on.has(layer.id)&&on.delete(other[layer.id]);part&&!on.has(parts.find(p=>p.id===part).layer)&&(part='');paint();stage?.choose(part,false).then(()=>stage?.show([...on]));choose(part,[...on])},make('i'),of(layer.name))
    b.style.setProperty('--own',layer.colour)
    return b
  })
  keys.setAttribute('role','group');keys.setAttribute('aria-label',t('Layers','Schichten'))
  keys.append(...switches)
  function paint(){
    switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(on.has(layers[i].id))))
    for(const [id,b] of rows)b.toggleAttribute('aria-current',id===part)
    const own=parts.find(p=>p.id===part),alone=on.size===1&&layers.find(l=>on.has(l.id)),layer=own&&layers.find(l=>l.id===own.layer)
    card.style.setProperty('--own',(layer||alone||{colour:'#7fcdb7'}).colour)
    if(own){
      const off=button('icon',()=>pick('',true),createElement(X));off.setAttribute('aria-label',t('Close','Schließen'))
      card.replaceChildren(make('div','',make('small','',make('i'),of(layer.name)),off),make('h3','',of(own.name)),make('p','',of(own.text)))
    }else card.replaceChildren(make('h3','',alone?of(alone.name):t('Look inside','Hineinsehen')),make('p','',alone?of(alone.text):t('Switch the layers on and off, turn the body, and tap a part to learn what it does. The heart beats and the lungs breathe.','Schalten Sie Schichten ein und aus, drehen Sie den Körper und tippen Sie auf einen Teil, um zu erfahren, was er tut. Das Herz schlägt, die Lunge atmet.')))
  }
  /** Chooses a part, and shows its layer. fly takes the view there. */
  async function pick(id,fly){
    part=id
    const own=parts.find(p=>p.id===id)
    if(own){on.add(own.layer);on.delete(other[own.layer])}
    paint()
    if(id)rows.get(id).closest('details').open=true
    choose(part,[...on])
    own&&stage?.layers.has(other[own.layer])&&await stage.show([...on])
    await stage?.choose(id,fly)
  }
  const turn=button('icon',()=>stage?.view(24),createElement(RotateCcw));turn.title=t('Whole body','Ganzer Körper');turn.setAttribute('aria-label',turn.title)
  const el=make('section','bioBody',make('div','bioShow',host,make('div','bioCorner',turn),keys),make('div','bioSide',card,list))
  const stands=touches.map(own=>stand(own,{load:()=>import('./touch.js'),rests,see(id){pick(id,true);el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}))
  const touch=make('section','bioTouch',make('h2','',t('Please touch','Bitte anfassen')),make('p','',t('Eight parts of the body at work. Take the golden knob, or watch.','Acht Teile des Körpers bei der Arbeit. Fassen Sie den goldenen Knopf an, oder sehen Sie zu.')),make('div','bioStands',stands.map(own=>own.el)))
  const more=make('section','bioFound',make('h2','',t('How people learned this','Wie man das herausfand')),make('div','',found.map(([key,...name])=>Object.assign(make('a','',make('small','',year(key)),make('strong','',of(name)),createElement(ArrowRight)),{href:links.science+'?entry='+encodeURIComponent(key)}))),
    make('p','bioSource',t('Model: ','Modell: '),Object.assign(make('a','',credit.name),{href:credit.source,target:'_blank',rel:'noopener'}),', ',Object.assign(make('a','',credit.licence),{href:credit.licence.startsWith('CC')?credit.href:credit.source,target:'_blank',rel:'noopener'}),t('. The shapes were measured from scans of an adult man, then simplified and coloured here. Every body differs a little. This is no medical advice.','. Die Formen wurden aus Aufnahmen eines erwachsenen Mannes gemessen und hier vereinfacht und gefärbt. Jeder Körper ist ein wenig anders. Kein medizinischer Rat.')))
  paint()
  setTimeout(async()=>{
    try{
      const {bodyStage}=await import('./body.js')
      if(ended)return
      stage=bodyStage(host,{label:t('Model of the human body','Modell des menschlichen Körpers'),rests,change:id=>pick(id,false)})
      stage.canvas.addEventListener('pointerdown',()=>stage.free(true),{once:true})
      await stage.show([...on])
      if(ended)return
      wait.remove()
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
