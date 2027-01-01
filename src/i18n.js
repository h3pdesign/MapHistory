import de from './de.json' with {type:'json'}

/** The languages of the site, each by its own name. French, Spanish and Danish come from src/languages, see docs/languages.md. */
export const tongues={en:'English',de:'Deutsch',fr:'Français',es:'Español',da:'Dansk'}
const germanZones=new Set(['Europe/Berlin','Europe/Busingen','Europe/Vienna','Europe/Zurich','Europe/Vaduz'])
// The language for a visitor who has not chosen one: that of a German, French,
// Spanish or Danish browser anywhere, and else German where German is spoken,
// told by the device's time zone so that nothing is looked up or sent. Italian Swiss get English.
export function defaultLanguage(locale='',zone=''){
  const spoken=locale.toLowerCase().split('-')[0]
  if(spoken!=='en'&&Object.hasOwn(tongues,spoken))return spoken
  if(zone==='Europe/Zurich'&&['it','rm'].includes(spoken))return 'en'
  return germanZones.has(zone)?'de':'en'
}
function preferred(){
  if(typeof window==='undefined')return 'en'
  try{
    // The apps hand over English or German. A third language is known only to the page.
    const own=localStorage.getItem('maphistory.language'),saved=own!=='en'&&own!=='de'&&Object.hasOwn(tongues,own)?own:window.mapHistoryLanguage||own
    if(saved!==null&&Object.hasOwn(tongues,saved))return saved
  }catch{}
  return defaultLanguage(navigator.language,Intl.DateTimeFormat().resolvedOptions().timeZone)
}
export let language=preferred()
// German text that arrives with a battle, kept apart from the shared dictionary.
let extra={}
export function extraTexts(texts={}){extra=texts}
export function t(text){
  if(language!=='de')return say(text)
  return Object.hasOwn(extra,text)?extra[text]:Object.hasOwn(de,text)?de[text]:text
}

// The texts of a third language, by the English ones. Empty in English and German.
let table=null
/** The English text in a third language, or as it is where no translation exists yet. The build puts this around every choice between English and German. */
export function say(text,german){
  if(!table||typeof text!=='string')return text
  // A word with two meanings is told apart by the German one: "Mercury@Merkur".
  const own=german&&text.length<30&&table.get(text+'@'+german)||table.get(text)
  if(own!==undefined)return own
  const plain=text.trim(),found=plain!==text&&table.get(plain)
  if(found)return text.replace(plain,()=>found)
  return dates.test(text)?text.replace(/[a-zA-Z]+\.?/g,word=>table.get(word)??word):datedText(text,language)??missed(text)
}
// "c. 64 BCE–24 CE" needs no line of its own.
const dates=/^(?=.*[a-zA-Z])(?:[\d\s,.–-]|c\.|\bBCE?\b|\bCE\b|\bafter\b)+$/
const english='January February March April May June July August September October November December'.split(' ')
const day=`(?<![\\d])\\d{1,2}(?=(?:(?:–| and | to )\\d{1,2})* (?:${english.join('|')}))`
const days=new RegExp(day,'g'),whole=new RegExp(`^(?:\\d{1,4}|${english.join('|')}|and|to|BC|[ –])+$`),names=new RegExp(`(\\d\\.? )?(${english.join('|')})( \\d{1,4})?`,'g')
const joints={fr:{and:'et',to:'au',BC:'av. J.-C.'},es:{and:'y',to:'a',BC:'a. C.'},da:{and:'og',to:'til',BC:'f.Kr.'}}
/** "14 October 1066" and "31 May and 1 June 1916" in a third language, or nothing if the text is no such date. */
export function datedText(text,language){
  if(!whole.test(text)||!english.some(month=>text.includes(month)))return
  const month=name=>new Date(2000,english.indexOf(name),1).toLocaleString(language,{month:'long'}),de=language==='es'?'de ':''
  return text.replace(days,n=>language==='da'?n+'.':language==='fr'&&n==='1'?'1er':n)
    .replace(names,(_,before='',name,year='')=>before+(before&&de)+month(name)+(year&&' '+de+year.trim()))
    .replace(/and|to|BC/g,(word,at,all)=>/\d/.test(all)&&/[a-zû]/.test(all[at-1]??' ')?word:joints[language][word])
}
/** The same for a template with values: `${n} castles` is looked up as "{} castles". A translation may number them, {2} before {1}. */
export function phrase(parts,...values){
  const own=table?.get(parts.join('{}'))
  if(own===undefined){
    const text=parts.reduce((text,part,i)=>`${text}${values[i-1]}${part}`)
    return table?missed(text,parts):text
  }
  let next=0
  return own.replace(/\{(\d*)\}/g,(_,n)=>`${values[n?n-1:next++]}`)
}
/** The language for numbers and dates. */
export const placeOf=place=>table?language:place
/** The place of a text in rows with one for English and one for German. */
export const column=language=>language==='de'?'de':'en'
// With COLLECT_TEXTS=1 the page notes what it showed without a translation, see docs/languages.md.
const missed=(text,parts)=>globalThis.collectText?globalThis.collectText(text,parts):text
const listeners=new Set()
export function onLanguage(fn){
  listeners.add(fn)
  fn()
  return ()=>listeners.delete(fn)
}
// How the texts of each third language are fetched, those of all pages under '' and the long ones by page.
// Only the page itself has them, not Apple TV, workers and tests.
let loaders={}
const pages=new Set([''])
const fetchTexts=(language,names)=>Promise.all(names.map(name=>loaders[language][name]().then(m=>Object.entries(m.default),error=>{console.warn(error);return []}))).then(lists=>lists.flat())
/** The module of a page, once its long texts are there as well. The build puts this around import(). */
export function withPages(names,module){
  const now=language
  for(const name of names)pages.add(name)
  if(!table)return module
  // Asked for twice at the same time, both wait: the browser fetches each file only once.
  return Promise.all([module,fetchTexts(now,names)]).then(([m,list])=>{
    if(language===now)for(const [en,text] of list)table.set(en,text)
    return m
  })
}
export function setLanguage(next){
  if(!Object.hasOwn(tongues,next))return
  wanted=next
  if(!loaders[next])return change(next,null)
  return fetchTexts(next,[...pages]).then(list=>{if(wanted===next)change(next,new Map(list))})
}
function change(next,texts){
  table=texts
  language=next
  try{localStorage.setItem('maphistory.language',next)}catch{}
  document.documentElement.lang=next
  for(const fn of listeners)fn()
}
let wanted=language
/** Settles when the texts of the first language are there. The first view waits for it. */
export function withTexts(list){
  loaders=list
  return Promise.resolve(loaders[language]&&setLanguage(language))
}

// Capture only application-owned template strings before user data is inserted.
// A switch updates text in place, keeping WebGL views and local imports alive.
export function translateTemplate(root,translate=t){
  const bindings=[]
  const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT)
  for(let node=nodes.nextNode();node;node=nodes.nextNode()){
    if(node.nodeType===Node.TEXT_NODE){
      const original=node.data,key=original.trim()
      if(key)bindings.push(()=>{node.data=original.replace(key,()=>translate(key))})
    }else{
      for(const attr of ['aria-label','title','placeholder','alt']){
        const original=node.getAttribute(attr)
        if(original)bindings.push(()=>node.setAttribute(attr,translate(original)))
      }
    }
  }
  const render=()=>bindings.forEach(fn=>fn())
  render()
  return render
}

export function languageButton(host){
  const button=document.createElement('button'),menu=document.createElement('div')
  button.type='button'
  button.className='languageChoice'
  button.setAttribute('aria-haspopup','true')
  menu.className='languageMenu'
  menu.popover='auto'
  for(const [id,name] of Object.entries(tongues))menu.append(Object.assign(document.createElement('button'),{
    type:'button',lang:id,textContent:name,onclick:()=>{menu.hidePopover();setLanguage(id)}
  }))
  button.popoverTargetElement=menu
  menu.addEventListener('beforetoggle',({newState})=>{
    if(newState!=='open')return
    const {right,bottom}=button.getBoundingClientRect()
    menu.style.top=bottom+6+'px'
    menu.style.right=Math.max(8,innerWidth-right)+'px'
  })
  host.append(button,menu)
  return onLanguage(()=>{
    button.textContent=language.toUpperCase()
    button.title=language==='de'?'Sprache wählen':say('Choose a language')
    button.setAttribute('aria-label',button.title)
    for(const choice of menu.children)choice.setAttribute('aria-current',choice.lang===language)
  })
}
