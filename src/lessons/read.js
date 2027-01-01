import {language} from '../i18n.js'
import {heard} from '../audioGuide.js'
import {links,openLink,sectionOf} from '../links.js'
import {current,label} from '../visits.js'
import {stories} from '../stories/index.js'
import {most} from './own.js'

// What a worksheet takes from a page: its words as the audio guide reads them, its figures, its dates and its picture.
// A page that is not open is opened unseen in a frame, so that a new section of the site needs nothing here.
const key='orbiseum.worksheet'
const empty=()=>({title:'',language,seed:1,off:['picture','sum'],asks:[],items:[]})
export function stored(){
  try{
    const own=JSON.parse(localStorage.getItem(key))
    return Array.isArray(own?.items)?{...empty(),...own}:empty()
  }catch{return empty()}
}
export const keep=own=>{try{localStorage.setItem(key,JSON.stringify(own))}catch{}}
export const clear=()=>{const own=empty();keep(own);return own}

const top=doc=>[...doc.querySelectorAll('dialog[open]')].filter(d=>!d.matches('#appSettings,#studyLibrary')).at(-1)
const clean=text=>text.replace(/\s*[↗→]\uFE0E?/gu,'').replace(/(?<=\p{Ll})(?=\d{4}\b)/gu,', ').replace(/\s+/g,' ').replace(/(?:^|(?<=[.!?”“]) ?)(?:On the globe|Auf dem Globus|In 3D)[.]?$/,'').trim()
const when=/^(?:\d{1,2}\.? )?(?:\p{L}{3,9}\.? )?(\d{1,4})(?: (BCE|BC|v\. ?Chr\.))?\. (?=.{8})/u
// A stay of a life: place, years and what happened there.
const stay=/^(.{3,40}), (\d{4})(?:–\d{4})?\. (?=.{8})/
// What a page says about itself is no subject of a lesson.
const own=/^(The model|Das Modell)\b|not known here|hier nicht bekannt|Drag to|Ziehen/,plainFacts=/^(In this atlas|In diesem Atlas|Status)$/
/** The parts of an open view. name: what the page is called, if it is known. */
export function capture(view,name='',link=''){
  const item={text:[],facts:[],dates:[]}
  let length=0,fact=''
  for(const {el,text:raw,head} of heard(view)){
    // Beside an event of the globe stands what its theme is about, which is another subject.
    if(el.matches('.panelTitle')&&item.text.length)break
    if(el.querySelector('select')||head)continue
    const text=clean(raw),tag=el.tagName
    if(tag==='DT'){fact=text;continue}
    if(tag==='DD'){
      if(fact&&text.length<110&&!plainFacts.test(fact))item.facts.push([fact,text])
      fact=''
      continue
    }
    if(own.test(text))continue
    const date=text.match(when),place=text.match(stay)
    if(place)item.dates.push([+place[2],place[1]+': '+text.slice(place[0].length)])
    else if(date){
      if(text.length<170)item.dates.push([date[2]?-date[1]:+date[1],text.slice(date[0].length)])
    }
    // Enough for half a page. The first paragraph counts in any case.
    else if(text.length>60&&!item.text.includes(text)&&(!length||length+text.length<1300)){item.text.push(text);length+=text.length}
  }
  const title=heard(view).find(b=>b.head&&!b.el.querySelector('select')&&!b.el.matches('.panelTitle'))
  item.name=name||title?.text||''
  // A picture that leads elsewhere belongs to this page only if it bears its name.
  const ids=[...new URLSearchParams(link.split('?')[1]).values()].filter(id=>/^[a-z][\w-]{2,}$/.test(id))
  const shown=[...view.querySelectorAll('img')].filter(img=>img.naturalWidth>239&&img.getClientRects().length&&img.getBoundingClientRect().width>120&&!/\.svg/.test(img.src)&&(!img.closest('a,button,header')||ids.some(id=>img.src.includes('/'+id))))[0]
  if(shown){
    item.picture=new URL(shown.src).pathname.replace(new URL('./',shown.baseURI).pathname,'')
    item.credit=shown.closest('figure')?.querySelector('figcaption')?.innerText.trim().slice(0,220)||''
  }
  return item
}
async function story(link){
  const own=stories.find(s=>s.id===new URLSearchParams(link.split('?')[1]).get('id')),i=language==='de'?1:0
  if(!own)return null
  const steps=(await own.load()).default,year=s=>{const m=s.when?.[1].match(/(\d{1,4})( v\. ?Chr\.)?$/);return m&&(m[2]?-m[1]:+m[1])}
  let length=0
  return {name:own.name[i],picture:own.image,facts:[],dates:steps.flatMap(s=>year(s)?[[year(s),s.name[i]]]:[]),text:[own.text[i],...steps.map(s=>s.text[i])].filter(text=>(length+=text.length)<1300)}
}
const wait=ms=>new Promise(done=>setTimeout(done,ms))
/** Opens a page unseen and takes its parts. */
export async function readPage(link,name){
  if(sectionOf(link)==='story')return story(link)
  const frame=document.createElement('iframe')
  // visits.js knows the frame by its name and does not count it as a visit.
  Object.assign(frame,{name:'sheetReader',inert:true,tabIndex:-1,ariaHidden:'true',src:'./?sheet'+link})
  frame.style.cssText='position:fixed;left:0;top:0;width:1200px;height:800px;border:0;opacity:0;pointer-events:none;z-index:-1'
  ;(top(document)||document.body).append(frame)
  try{
    let was='',still=0
    for(let i=0;i<50;i++){
      await wait(500)
      const view=frame.contentDocument&&top(frame.contentDocument),now=view?heard(view).map(b=>b.text).join('\n'):''
      still=now&&now===was?still+1:0
      was=now
      // What was asked for may come after the page around it.
      if(still>2&&(now.includes(name)||still>7))return capture(view,name,link)
    }
    return null
  }finally{frame.remove()}
}
const bare=link=>link.replace(/&found$/,'')
/** Puts pages on the sheet: [{link,name,note}]. What they say is read when the sheet is shown. Returns how many found room. */
export function put(list){
  const own=stored(),free=list.filter(({link})=>!own.items.some(i=>i.link===bare(link))).slice(0,Math.max(0,most-own.items.length))
  if(!own.items.length)Object.assign(own,{language})
  own.items.push(...free.map(item=>({text:[],facts:[],dates:[],...item,link:bare(item.link)})))
  keep(own)
  return free.length
}
/** The open page, from the menu of any view. */
export async function takePage(){
  const link=bare(current),view=top(document)
  if(view&&link&&!['lessons','start'].includes(sectionOf(link))){
    if(sectionOf(link)==='story')put([{link,name:label(link)}])
    else{
      const item=capture(view,'',link),name=item.name||label(link)
      put([{...item,link,name,...item.text.length?{read:true}:{}}])
    }
  }
  openLink(links.lessons+'?own')
}
export function takeLinks(list){
  put(list)
  openLink(links.lessons+'?own')
}
