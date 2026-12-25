import {language} from './i18n.js'
import {fetch} from './files.js'

// Picture, summary and main points of each journey in Discovering the World, from scripts/explorers.py.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
const image=file=>Object.assign(new Image(),{alt:'',decoding:'async',draggable:false,src:'./expeditions/portraits/'+file+'.webp'})
let stored
export function explorers(){
  return stored||=fetch('./expeditions/explorers.json',{cache:'no-cache'}).then(response=>{
    if(!response.ok)throw Error('explorers.json')
    return response.json()
  }).catch(error=>{stored=null;throw error})
}
export const summary=([,en,de])=>t(en,de)
export function face(key){
  const small=image(key+'-s')
  small.className='explorerFace'
  small.loading='lazy'
  return small
}
// A section that fills itself, or stays hidden for a journey without a text.
export function explorer(id){
  const section=make('section','explorer')
  section.hidden=true
  explorers().then(({journeys,pictures,licences})=>{
    const about=journeys[id]
    if(!about)return
    const [key,,,english,german]=about,list=make('ul')
    list.append(...t(english,german).map(point=>make('li','',point)))
    section.append(make('p','',summary(about)),list)
    if(pictures[key]){
      const [file,author,licence,en,de]=pictures[key],[name,address]=licences[licence],picture=image(key),credit=make('small')
      const page='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
      const link=(text,href)=>Object.assign(make('a','',text),{href,target:'_blank',rel:'noopener'})
      picture.alt=t(en,de)
      picture.onload=()=>section.classList.toggle('wide',picture.naturalWidth>picture.naturalHeight*1.1)
      credit.append(t('Picture: ','Bild: ')+t(en,de).replace(/\.$/,'')+'. ',author?author+' · ':'',
        link(name==='Public domain'?t(name,'Gemeinfrei'):name==='No restrictions'?t(name,'Ohne Einschränkung'):name,address||page),' · ',link('Wikimedia Commons ↗︎',page))
      section.prepend(picture)
      section.append(credit)
    }
    section.hidden=false
  }).catch(error=>console.error(error))
  return section
}
