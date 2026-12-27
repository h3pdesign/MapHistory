import {language} from './i18n.js'

// The one mark that says how sure a model, a border or a city plan is, with a short explanation on tap. Something counts as
// measured only where its own notes name a survey, a plan or photographs that it was measured on. Of several levels in one
// picture the least certain is shown. Nothing known gives 'unknown', never a guess.
const t=(en,de)=>language==='de'?de:en
const say=text=>Array.isArray(text)?t(...text):text
export const levels={
  measured:['measured','gemessen','Taken from a survey, or measured on plans or photographs.','Nach einer Vermessung oder nach Plänen und Fotos gemessen.'],
  reconstructed:['reconstructed','rekonstruiert','Put together later from finds, texts, old maps or related examples.','Später zusammengesetzt aus Funden, Texten, alten Karten oder verwandten Beispielen.'],
  estimated:['estimated','geschätzt','Size, shape or course is only roughly known, or simplified.','Größe, Form oder Verlauf sind nur ungefähr bekannt oder vereinfacht.'],
  unknown:['not known','nicht bekannt','How exact this is has not been established.','Wie genau das ist, wurde bisher nicht geklärt.']
}
const order=Object.keys(levels)
export const weakest=list=>list.reduce((a,b)=>order.indexOf(b)>order.indexOf(a)?b:a)
export const subjects={model:['Model','Modell'],borders:['Borders','Grenzen'],plan:['Plan','Plan'],city:['City in 3D','Stadt in 3D']}
// The shapes differ too, not only their colours: full, half, dashed, and a question mark.
const signs={measured:'<circle cx="8" cy="8" r="6" fill="currentColor"/>',reconstructed:'<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/>',
  estimated:'<circle cx="8" cy="8" r="6" stroke-dasharray="2.5 2.21"/>',unknown:'<circle cx="8" cy="8" r="6"/><path d="M6.3 6.6a1.8 1.8 0 1 1 2.5 1.7q-.8.4-.8 1.1M8 11.1v.3"/>'}
const sign=level=>`<svg class="sureSign" viewBox="0 0 16 16" aria-hidden="true">${signs[level]}</svg>`
const make=(tag,name,...parts)=>{const e=document.createElement(tag);e.className=name;e.append(...parts);return e}
const named=(tag,name,level)=>{const e=make(tag,name);e.innerHTML=sign(level);e.append(t(...levels[level]));return e}

let panel
function open(button,{subject,level,why,parts}){
  if(!panel){
    panel=make('div','surePanel')
    panel.popover='auto'
    panel.setAttribute('role','group')
  }
  panel.setAttribute('aria-label',button.textContent)
  const key=make('p','sureKey',...order.slice(0,3).map(l=>{const e=named('span','',l);if(l===level)e.setAttribute('aria-current','true');return e}))
  panel.replaceChildren(make('small','',t(...subjects[subject])),named('strong','',level),make('p','',t(levels[level][2],levels[level][3])),
    ...why?[make('p','sureWhy',say(why))]:[],
    ...(parts||[]).map(part=>make('details','surePart',make('summary','',named('b','',part.level),part.names.map(say).join(', ')),make('p','',say(part.why||'')))),key)
  // Beside its mark, so that it belongs to the open view.
  button.after(panel)
  panel.showPopover()
  panel.scrollTop=0
  const at=button.getBoundingClientRect(),below=innerHeight-at.bottom>panel.offsetHeight+14
  panel.style.left=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,at.left))+'px'
  panel.style.top=Math.max(8,below?at.bottom+6:at.top-panel.offsetHeight-6)+'px'
}
/** The mark as a button. subject is one of subjects, why a text or an English and German pair, parts what it consists of: {names,level,why}. */
export function sureMark(subject,level,why,parts){
  const button=make('button','sureMark')
  button.type='button'
  button.innerHTML=sign(level)
  button.append(t(...subjects[subject])+': '+t(...levels[level]))
  button.title=t('How sure is this?','Wie sicher ist das?')
  // A press closes an open panel before the click arrives.
  let wasOpen=false
  button.onpointerdown=()=>{wasOpen=!!panel?.matches(':popover-open')&&panel.previousSibling===button}
  button.onclick=()=>{if(wasOpen)wasOpen=false;else open(button,{subject,level,why,parts})}
  return button
}

// Models in measuredModels of shipRegister.js that carry the plans of a sister ship or a related type.
const carried=new Set(['eugen41','scheer34','seydlitz39','uviia','uviib','uviic41','uviid','uviif','uix','uixb','uixc','uixd','uxiv'])
// Ships built after a wreck, after drawings of the ship, after a replica or the plan of a sister. All others without plans of their own are estimated.
const after=new Set(['khufu','uluburun','kyrenia','marsala','nydam','oseberg','gokstad','ladby','hedeby1','hedeby3','skuldelev1','skuldelev2','skuldelev3','skuldelev5','skuldelev6','roskilde6','bremencog','gribshunden',
  'salaminia','paralos','samaina','mora','matthew','goldenhind','halvemaen','duyfken','mayflower','batavia','endeavour','bounty','ward','campbeltown',
  'enterprise-cvn-65','nimitz','dwight-d-eisenhower','carl-vinson','theodore-roosevelt','abraham-lincoln','george-washington-cvn-73','john-c-stennis','harry-s-truman','ronald-reagan','george-h-w-bush','gerald-r-ford','john-f-kennedy-cvn-79','enterprise-cvn-80','doris-miller','william-j-clinton','george-w-bush'])
/** How sure the model of a ship is. d is its row in public/ships/details.json, plans whether the register names what it was measured on,
 * unbuilt is set for a ship that was never finished, of which nothing can be measured. */
export const shipLevel=(id,d,plans,unbuilt)=>plans?unbuilt||carried.has(d.model.kind)?'reconstructed':'measured':after.has(id)?'reconstructed':'estimated'
// No engine from before gunpowder survives whole. They follow old rules and texts.
const engines=new Set(['gr-gastraphetes','gr-lithobolos','gr-polybolos','ro-scorpion','ro-ballista','ro-carroballista','ro-onager','cn-traction','cn-whirlwind','cn-seven-pole','cn-triple-bow','perriere','mangonel','couillard','trebuchet','springald','kr-hwacha'])
/** How sure the model of a tank, gun, unit or aircraft of the register is. */
export const landLevel=s=>s.land.sure||(engines.has(s.id)||['greek','roman','ancient','medieval'].includes(s.k)?'reconstructed':'estimated')

/** The mark of a city plan for the parts that stand in a year, or none while it has no such parts. */
export function planSure(parts){
  const n=['','~','?'].map((_,i)=>parts.filter(c=>c===i).length),all=n[0]+n[1]+n[2]
  if(!all)return null
  return {level:n[0]*2>=all?'reconstructed':'estimated',why:[
    `Parts of the plan in this year: ${all}. Known outline (solid colour): ${n[0]}. Simplified (paler): ${n[1]}. Uncertain in place or shape (dashed): ${n[2]}.`,
    `Teile des Plans in diesem Jahr: ${all}. Bekannter Umriss (volle Farbe): ${n[0]}. Vereinfacht (blasser): ${n[1]}. Lage oder Form unsicher (gestrichelt): ${n[2]}.`]}
}
