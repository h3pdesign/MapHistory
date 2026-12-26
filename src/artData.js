import {fetch} from './files.js'
import {language} from './i18n.js'

const t=(en,de)=>language==='de'?de:en
let art
/** Artists, works, museums and musicians from public/art/art.json, which scripts/art.py writes. */
export function loadArt(){
  return art??=fetch('./art/art.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(t('The pictures could not be loaded.','Die Bilder konnten nicht geladen werden.'));return r.json()}).then(data=>{
    data.events=new Map()
    for(const item of [...data.works,...data.pieces]){
      item.person=data.people[item.by]
      item.known=!item.by.startsWith('anon-')
      // The event of the history globe, by its year and English title, as in scripts/history.py.
      item.event=item.e||item.y+' '+(item.known?item.person.n[0]+': ':'')+item.n[0]
      if(!data.events.has(item.event))data.events.set(item.event,[])
      data.events.get(item.event).push(item)
    }
    return data
  }).catch(e=>{art=null;throw e})
}
export const yearText=({y,ca})=>(ca?t('c. ','um '):'')+Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):y<500?t(' CE',' n. Chr.'):'')
/** Author, licence and address of a picture. Many licences ask for all three wherever it is shown. The file is one on Commons or the page of a museum. */
export function creditOf([file,author,licence],licences){
  const line=document.createElement('small'),[name,url]=licences[licence]
  const link=(text,href)=>Object.assign(document.createElement('a'),{textContent:text,href,target:'_blank',rel:'noopener'})
  const free=/^(Public domain|No restrictions)$/.test(name)?t('Public domain','Gemeinfrei'):name
  line.className='artCredit'
  line.append(t('Picture: ','Bild: '),author?author+' · ':'',url?link(free,url):free,' · ',file.startsWith('https://')?link(new URL(file).hostname.replace('www.',''),file):link('Wikimedia Commons','https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_'))))
  return line
}
