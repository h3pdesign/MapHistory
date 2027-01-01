import {stored} from '../collectionSync.js'
import {FINISHED,VISITED} from '../keep.js'
import {castles3d} from '../castles/index.js'
import {stories} from '../stories/index.js'
import {allDays} from '../quiz/store.js'
import {tally} from './badges.js'

const part=(row,name)=>new URLSearchParams(row.link.split('?')[1]).get(name)
/** What fills the passport: castles and stories from the shelves, which follow through iCloud, and the quiz days of this device. */
export function gather(){
  const rows=stored().filter(r=>!r.deleted),on=(folder,name,all,key)=>rows.filter(r=>r.folder===folder).map(r=>({[key]:all.find(x=>x.id===part(r,name)),time:r.time})).filter(v=>v[key])
  return {castles:on(VISITED,'castle',castles3d,'castle'),stories:on(FINISHED,'id',stories,'story'),quiz:allDays()}
}
const name='orbiseum.badges'
const seen=()=>{try{return new Set(JSON.parse(localStorage.getItem(name))||[])}catch{return new Set()}}
/** The badges earned since this was last called on this device, and from now on known. */
export function news(all=tally(gather())){
  const before=seen(),earned=all.filter(b=>b.when!==undefined)
  try{localStorage.setItem(name,JSON.stringify(earned.map(b=>b.id)))}catch{}
  return earned.filter(b=>!before.has(b.id))
}
