import {enlargeable} from './enlarge.js'
import {language} from './i18n.js'
import {fetch} from './files.js'

// Picture, summary and main points of each journey in Discovering the World, from scripts/explorers.py.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
const image=file=>Object.assign(new Image(),{alt:'',decoding:'async',draggable:false,src:'./expeditions/portraits/'+file+'.webp'})
let stored
export function explorers(){
  // The third languages wait with the data, not with every page that names a journey.
  return stored||=Promise.all([fetch('./expeditions/explorers.json',{cache:'no-cache'}),import('./explorerTexts.js')]).then(([response])=>{
    if(!response.ok)throw Error('explorers.json')
    return response.json()
  }).catch(error=>{stored=null;throw error})
}
// Under the mouse and in the large view the picture comes from its larger file, where there is one.
const enlarged=(picture,key,[,,,,,large])=>enlargeable(picture,large&&`./expeditions/large/${key}.avif`)
export const summary=([,en,de])=>t(en,de)
export function face(key){
  const small=image(key+'-s')
  small.className='explorerFace'
  small.loading='lazy'
  return small
}
// What a picture shows, its author, licence and page.
export function credit([file,author,licence,en,de],licences){
  const [name,address]=licences[licence],line=make('small'),page='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
  const link=(text,href)=>Object.assign(make('a','',text),{href,target:'_blank',rel:'noopener'})
  line.append(t('Picture: ','Bild: ')+t(en,de).replace(/\.$/,'')+'. ',author?author+' · ':'',
    link(name==='Public domain'?t(name,'Gemeinfrei'):name==='No restrictions'?t(name,'Ohne Einschränkung'):name,address||page),' · ',link('Wikimedia Commons ↗︎',page))
  return line
}
/** The picture of a journey with its credit, for the pages of other sections. */
export function portrait(id){
  const picture=image(id),caption=make('figcaption')
  explorers().then(({pictures,licences})=>{picture.alt=t(...pictures[id].slice(3));enlarged(picture,id,pictures[id]);caption.append(credit(pictures[id],licences))}).catch(error=>console.error(error))
  return [picture,caption]
}
// A section that fills itself, or stays hidden for a journey without a text.
export function explorer(id){
  const section=make('section','explorer')
  section.hidden=true
  explorers().then(({journeys,pictures,licences})=>{
    const about=journeys[id]
    if(!about)return
    const [key,,,english,german]=about,list=make('ul')
    list.append(...english.map((point,i)=>make('li','',t(point,german[i]))))
    section.append(make('p','',summary(about)),list)
    if(pictures[key]){
      const [,,,en,de]=pictures[key],picture=image(key)
      picture.alt=t(en,de)
      picture.onload=()=>section.classList.toggle('broad',picture.naturalWidth>picture.naturalHeight*1.1)
      section.prepend(enlarged(picture,key,pictures[key]))
      section.append(credit(pictures[key],licences))
    }
    section.hidden=false
  }).catch(error=>console.error(error))
  return section
}
