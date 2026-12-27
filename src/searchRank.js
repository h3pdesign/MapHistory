import {normalize} from './historyPanel.js'

export const termsOf=query=>normalize(query.trim()).split(/\s+/).filter(Boolean)
/** The best entries for these words, and how many there are. The words begin a word of the entry, or with `loose` lie anywhere in it.
    Longer words also find the names that hold them, such as Mammut in Wollhaarmammut. These come last. */
export function search(entries,terms,most,language){
  if(!terms.length)return {count:0,best:[]}
  const starts=(text,term)=>text.startsWith(term)||new RegExp('[^\\p{L}\\p{N}]'+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'u').test(text)
  const whole=terms.join(' '),found=[]
  // Friedrich II. comes before Friedrich III.
  const begins=name=>name.startsWith(whole)?/^[\p{L}\p{N}]/u.test(name.slice(whole.length))?4:4.5:0
  for(const e of entries){
    if(!terms.every(term=>e.words.includes(term)))continue
    e.plain??=e.names.map(normalize)
    if(!e.loose&&!terms.every(term=>starts(e.words,term)||term.length>4&&e.plain.some(name=>name.includes(term))))continue
    const own=e.plain[language==='de'?1:0]
    const rank=e.plain.includes(whole)?5:begins(own)||(terms.every(term=>starts(own,term))?3:e.plain.some(name=>terms.every(term=>starts(name,term)))?2:terms.every(term=>starts(e.words,term))?1:0)
    found.push([rank,e])
  }
  found.sort((a,b)=>b[0]-a[0]||(b[1].weight||0)-(a[1].weight||0))
  return {count:found.length,best:found.slice(0,most).map(f=>f[1])}
}
