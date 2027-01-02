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
    // What the page saved as a third language counts before the language of the app.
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
  return dates.test(text)?text.replace(/[a-zA-Z]+\.?/g,word=>table.get(word)??word):datedText(text,language)??numbered(text)??joined(text)??missed(text)
}
// "Built about 1220 to 1260" is looked up as "Built about {} to {}".
const numbered=text=>/\d/.test(text)&&table.has(text.replace(/\d+/g,'{}'))?phrase(text.split(/\d+/),...text.match(/\d+/g)):undefined
// A card joins its notes with a dot, a note of a road names its source: "Alesia–Cabilonum · After Provost 2009".
const leads=/^(?:After |Built or repaired by: )/
const joined=text=>{
  if(text.includes(' · '))return text.split(' · ').map(part=>say(part)).join(' · ')
  const lead=leads.exec(text)?.[0]
  if(table.has(lead))return table.get(lead)+text.slice(lead.length).replace(/\bB?CE\b/g,word=>table.get(word)??word)
}
// "c. 64 BCE–24 CE" needs no line of its own.
const dates=/^(?=.*[a-zA-Z])(?:[\d\s,.–-]|c\.|\bBCE?\b|\bCE\b|\bafter\b)+$/
const english='January February March April May June July August September October November December'.split(' ')
const short='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const month=`(?:${english.join('|')}|${short.join('|')}|Sept)`
// The words that may stand beside the numbers of a date, in the order of their English ones.
const beside='spring summer autumn winter and to or from until since by about before after early late BCE BC CE'.split(' ')
const words={
  fr:'printemps|été|automne|hiver|et|à|ou|dès|jusqu’en|depuis|au plus tard|vers|avant|après|début|fin|av. J.-C.|av. J.-C.|apr. J.-C.'.split('|'),
  es:'primavera|verano|otoño|invierno|y|a|o|desde|hasta|desde|a más tardar|hacia|antes de|después de|comienzos de|finales de|a. C.|a. C.|d. C.'.split('|'),
  da:'foråret|sommeren|efteråret|vinteren|og|til|eller|fra|indtil|siden|senest|ca.|før|efter|tidligt i|sent i|f.Kr.|f.Kr.|e.Kr.'.split('|')
}
const whole=new RegExp(`^(?=.*\\d)(?=.*[a-zA-Z])(?:\\d{1,4}|(?:the )?\\d{3,4}s|\\b(?:${month}|[Ss]pring|[Ss]ummer|[Aa]utumn|[Ww]inter|[Ff]rom|[Uu]ntil|[Ss]ince|[Bb]y|[Aa]bout|[Bb]efore|[Aa]fter|[Ee]arly|[Ll]ate|c\\.|and|to|or|BCE?|CE)(?![a-zA-Z])|[ –/,])+$|^(?:${english.join('|')}|[ –])+$`)
const parts=new RegExp(`(?<!\\d)\\d{1,2}(?=(?: ?(?:–| and | to ) ?\\d{1,2})* ${month}\\b)|(?:the )?(\\d{3,4})s\\b|[a-zA-Z]+\\.?`,'g')
/** "14 October 1066", "31 May and 1 June 1916" and "from spring 414 BCE" in a third language, or nothing if the text is no such date. */
export function datedText(text,language){
  if(!whole.test(text))return
  const brief=text.match(new RegExp(`\\b(?!May)(?:${short.join('|')}|Sept)\\b`))
  return text.replace(parts,(word,decade,at,all)=>{
    if(decade)return {fr:'les années '+decade,es:'los años '+decade,da:decade+'’erne'}[language]
    if(/\d/.test(word))return language==='da'?word+'.':language==='fr'&&word==='1'?'1er':word
    if(word==='c.')return language==='fr'?'vers':language==='es'?'c.':'ca.'
    const place=short.indexOf(word.slice(0,3)),named=beside.indexOf(word)<0?beside.indexOf(word.toLowerCase()):beside.indexOf(word),day=/\d $/.test(all.slice(0,at))
    const of=language==='es'&&!brief&&/^ \d{1,4}(?! [A-Z][a-z])/.test(all.slice(at+word.length))?' de':''
    if(named<0)return (of||language==='es'&&!brief&&day?day?'de ':'':'')+new Date(2000,place,1).toLocaleString(language,{month:brief?'short':'long'})+of
    if(word==='to'&&language==='fr'&&/\d $/.test(all.slice(0,at))&&/^ \d{1,2} /.test(all.slice(at+2)))return 'au'
    return words[language][named]+(named<4?of:'')
  })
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
// How the texts of each third language are fetched: those of all pages, with a list of the long ones by page.
// Only the page itself has them, not Apple TV, workers and tests.
let loaders={}
const pages=new Set()
const entries=load=>load?load().then(m=>Object.entries(m.default),error=>{console.warn(error);return []}):[]
const fetchTexts=async(language,names)=>{
  const {areas={}}=await loaders[language]().catch(()=>({}))
  return (await Promise.all(names.map(name=>entries(name?areas[name]:loaders[language])))).flat()
}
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
/** The texts that belong to data in public, if it has any: pages/campaigns/rome.txt for campaigns/rome.json. */
export const pageTexts=file=>withPages([file],null)
export function setLanguage(next){
  if(!Object.hasOwn(tongues,next))return
  wanted=next
  if(!loaders[next])return change(next,null)
  return fetchTexts(next,['',...pages]).then(list=>{if(wanted===next)change(next,new Map(list))})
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
    button.setAttribute('aria-label',button.textContent+': '+button.title)
    for(const choice of menu.children)choice.setAttribute('aria-current',choice.lang===language)
  })
}
