import de from './de.json' with {type:'json'}

const germanZones=new Set(['Europe/Berlin','Europe/Busingen','Europe/Vienna','Europe/Zurich','Europe/Vaduz'])
// The language for a visitor who has not chosen one: German where German is
// spoken, told by the device's time zone so that nothing is looked up or sent,
// and for German browsers anywhere. French and Italian Swiss get English.
export function defaultLanguage(locale='',zone=''){
  const spoken=locale.toLowerCase().split('-')[0]
  if(spoken==='de')return 'de'
  if(zone==='Europe/Zurich'&&['fr','it','rm'].includes(spoken))return 'en'
  return germanZones.has(zone)?'de':'en'
}
function preferred(){
  if(typeof window==='undefined')return 'en'
  try{
    const saved=window.mapHistoryLanguage||localStorage.getItem('maphistory.language')
    if(saved==='de'||saved==='en')return saved
  }catch{}
  return defaultLanguage(navigator.language,Intl.DateTimeFormat().resolvedOptions().timeZone)
}
export let language=preferred()
// German text that arrives with a battle, kept apart from the shared dictionary.
let extra={}
export function extraTexts(texts={}){extra=texts}
export function t(text){
  if(language!=='de')return text
  return Object.hasOwn(extra,text)?extra[text]:Object.hasOwn(de,text)?de[text]:text
}
const listeners=new Set()
export function onLanguage(fn){
  listeners.add(fn)
  fn()
  return ()=>listeners.delete(fn)
}
export function setLanguage(next){
  if(next!=='de'&&next!=='en')return
  language=next
  try{localStorage.setItem('maphistory.language',next)}catch{}
  document.documentElement.lang=next
  for(const fn of listeners)fn()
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
  const button=document.createElement('button')
  button.className='languageChoice'
  button.onclick=()=>setLanguage(language==='de'?'en':'de')
  host.append(button)
  return onLanguage(()=>{
    button.textContent=language.toUpperCase()
    button.title=language==='de'?'Switch to English':'Auf Deutsch wechseln'
    button.setAttribute('aria-label',button.title)
  })
}
