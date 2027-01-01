import {sentences} from '../voice.js'
import {mixed} from './sheet.js'

// The tasks of a worksheet that is made from any page. They are drawn from its words alone, so that every exhibit gives some.
// An item: {link,name,year,text:[paragraphs],facts:[[label,value]],dates:[[year,text]],picture,credit}. seed: another number gives other tasks.
export const most=6
const spread=(list,many)=>list.length<=many?list:Array.from({length:many},(_,i)=>list[Math.floor(i*list.length/many)])
const words=text=>text.match(/\p{L}[\p{L}\p{M}’'-]*/gu)||[]
/** The sentences of all items, in another order for each seed, and then as they stand in the text. */
function picked(items,seed,fits,many){
  const all=items.flatMap(item=>item.text.flatMap(sentences).map(text=>({text:text.trim(),item}))).filter(s=>s.text.length>34&&s.text.length<190&&fits(s))
  if(!all.length)return []
  const chosen=new Set(spread(all.length>many?mixed(all,'pick'+seed):all,many))
  return all.filter(s=>chosen.has(s))
}
// Words that say nothing by themselves.
const small=/^(about|above|after|again|against|almost|along|among|another|around|because|before|began|behind|being|below|between|could|during|either|every|first|later|might|never|often|other|others|should|since|still|their|them|themselves|there|these|those|through|together|under|until|where|which|while|whole|whose|within|without|would|dabei|damit|durch|eigene[nrsm]?|gegen|ihre[nrsm]?|immer|nicht|nichts|seine[nrsm]?|unter|wurde[n]?|zwischen)$/i
/** Sentences with a missing word: [{before,word,after}]. */
export function gaps(items,seed,many=6){
  const used=new Set(),names=new Set(items.flatMap(i=>words(i.name.toLowerCase())))
  const word=({text})=>{
    const found=[...text.matchAll(/\p{L}[\p{L}\p{M}]{4,}/gu)].filter(m=>m.index>0&&!/[\p{L}\p{N}’'-]/u.test(text[m.index-1])&&!/[’'-]/.test(text[m.index+m[0].length]||'')&&!small.test(m[0])&&!names.has(m[0].toLowerCase())&&!used.has(m[0].toLowerCase()))
    // A name or noun says more than another word. In English most nouns are small.
    const worth=m=>(/^\p{Lu}/u.test(m[0])?5:0)+Math.min(m[0].length,11)
    return found.sort((a,b)=>worth(b)-worth(a)||a.index-b.index)[0]
  }
  return picked(items,seed,s=>word(s),many).flatMap(s=>{
    const m=word(s)
    if(!m)return []
    used.add(m[0].toLowerCase())
    return [{before:s.text.slice(0,m.index),word:m[0],after:s.text.slice(m.index+m[0].length)}]
  })
}
const year=/(?<![\d.,–-])(1\d{3}|20[0-2]\d)(?![\d–-]|[.,]\d|\s?(?:m|km|t|kg|%|°))/
/** Sentences with a year, half of them with a wrong one: [{text,right,was}]. */
export function truths(items,seed,many=4){
  const rows=picked(items,'year'+seed,s=>year.test(s.text),many),wrong=new Set(mixed(rows,'wrong'+seed).slice(0,Math.ceil(rows.length/2)))
  return rows.map(s=>{
    const was=+s.text.match(year)[1],off=(was>1800?[20,-10,10,-20]:[30,-20,50,-40])[(was+Number(seed))%4],now=was+off>2020?was-Math.abs(off):was+off
    return wrong.has(s)?{text:s.text.replace(year,now),right:false,was}:{text:s.text,right:true,was}
  })
}
/** What happened when: the dated lines of a page, or else the items themselves. Rows are in their right order, each year once. */
export function order(items,many=6){
  const once=rows=>[...new Map(rows.toSorted((a,b)=>a[0]-b[0]).map(r=>[r[0],r])).values()]
  const own=once(items.filter(i=>Number.isFinite(i.year)).map(i=>[i.year,i.name]))
  const rows=own.length>2?own:once(items.flatMap(i=>i.dates||[]).filter(([y,text])=>!text.includes(String(Math.abs(y)))))
  return rows.length>2?spread(rows,many):[]
}
/** Names and what is said about them, where there are three or more. A name within its own sentence would give it away. */
export function match(items){
  const rows=items.flatMap(({name,text})=>{
    const own=words(name.toLowerCase()).filter(w=>w.length>3),line=text.flatMap(sentences).map(s=>s.trim()).find(s=>s.length>30&&s.length<170&&!own.some(w=>s.toLowerCase().includes(w)))
    return line?[[name,line]]:[]
  })
  return rows.length>2?rows:[]
}
/** Short facts to look up. */
export const facts=(items,many=7)=>items.flatMap(item=>spread(item.facts||[],items.length>1?3:many).map(([label,value])=>[items.length>1?item.name+': '+label:label,value])).slice(0,9)
/** Every kind of task that these items allow. */
export function tasksOf({items,seed}){
  return {gap:gaps(items,seed),truth:truths(items,seed),facts:facts(items),order:order(items),match:match(items)}
}
