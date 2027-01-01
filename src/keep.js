// Favourites, the castles a person has been to and the stories they have finished, on the shelves of src/collectionSync.js, so that both follow through iCloud.
import {save,stored} from './collectionSync.js'
import {subject} from './collectionData.js'
import {facts,inform,label} from './visits.js'

export const FAVOURITES='*'
/** The shelf of the places a person has visited. It has its own place in My collections. */
export const VISITED='✓'
/** The shelf of the guided stories a person has followed to the end, for the passport. */
export const FINISHED='✦'
const rowId=(folder,link)=>folder+'\n'+link
export const kept=(folder,link)=>stored().find(r=>r.id===rowId(folder,link)&&!r.deleted)
/** Takes a link off a shelf. */
export const remove=row=>save([{id:row.id,time:Math.max(Date.now(),row.time+1),deleted:true}])
/** Puts a link on a shelf. What it is called and its picture go with it, so that other devices can show them. */
export function put(folder,link,more={}){
  const old=stored().find(r=>r.id===rowId(folder,link)),{name,picture}=facts(link)
  const row={id:rowId(folder,link),folder,link,note:'',paths:[],...name&&{name},...picture&&{picture},...more,time:Math.max(Date.now(),(old?.time||0)+1)}
  save([row])
  if(!row.name||!row.picture)inform(link).then(({name,picture})=>{
    const now=kept(folder,link)
    if(now&&(name||picture))save([{...now,...name&&{name},...picture&&{picture},time:now.time+1}])
  })
  return row
}
export const favourite=link=>kept(FAVOURITES,subject(link))
/** What an entry is called, in the language of the site where that is known. */
export const nameOf=(row,i)=>row.name?.[i]||label(row.link)
const castle=id=>'#castles?castle='+id
export const visited=id=>!!kept(VISITED,castle(id))
export const visitedCastles=()=>new Set(stored().filter(r=>r.folder===VISITED&&!r.deleted).map(r=>new URLSearchParams(r.link.split('?')[1]).get('castle')))
export function setVisited(c,on){
  const row=kept(VISITED,castle(c.id))
  if(on&&!row)put(VISITED,castle(c.id),{name:c.name,picture:c.picture.replace('./','')})
  else if(!on&&row)remove(row)
}
const story=id=>'#story?id='+id
/** Remembers that a guided story was followed to its end. The first time counts. */
export function finishStory({id,name,image}){
  if(!kept(FINISHED,story(id)))put(FINISHED,story(id),{name,picture:image})
}
