// The ships drawn in detail, for the Apple TV app. The drawings are the SVG text of the website, and TV/SheetDrawing.swift
// reads and draws them. TV/ShipDetailTV.swift is the page.
// In the app createDrawing() of src/shipDrawing.js gives back what the page of a ship hands to it, see scripts/tv-maps.mjs.
import {createSpecial as resolution} from '../resolution.js'
import {createSpecial as victory} from '../shipyard/victory/page.js'
import {ink} from '../resolution/pen.js'
import {specials} from '../shipSpecials.js'

const pages={resolution,'victory-1795':victory},ready={}
const shipOf=id=>ready[id]??=pages[id]()
export const sheet=order=>{
  const {ship,sheet:name,pen,...state}=JSON.parse(order),svg=shipOf(ship).draw[name](state)
  return pen?ink(svg):svg
}

/** The words of all these pages, which scripts/tv-maps.mjs packs into a file. */
export const shipWords=()=>JSON.stringify(Object.entries(specials).map(([id,{title,text,cover}])=>{
  if(!pages[id])throw Error('No drawings for the app: '+id+'. Add them in src/tv/sheet.js')
  const {draw,sheets,notes,parts,proofs,sources,story,doubts,reach,mini,at,place,from,states,changing,head,checked,rights}=shipOf(id)
  const number=(v,d,de)=>v.toLocaleString(de?'de':'en',{minimumFractionDigits:d,maximumFractionDigits:d}),both=run=>[false,true].map(run)
  const ids=svg=>new Set([...svg.matchAll(/data-part="(\w+)"/g)].map(m=>m[1])),seen=banks=>{
    const on=Object.keys(sheets).filter(name=>name!=='cross').map(name=>[name,ids(draw[name]({banks,key:'f'}))])
    return (id,cut)=>[...on.filter(([,set])=>set.has(id)).map(([name])=>name),...cut!=null&&ids(draw.cross({at:cut,banks,key:'f'})).has(id)?['cross']:[]]
  },first=seen(false),second=seen(true),places=[]
  // The names of the places along the ship, each with the foot at which the next one begins.
  for(let x=reach[0];x<=reach[1];x+=.5){
    const name=place(x)
    if(places.at(-1)?.name[0]!==name[0])places.push({name})
    places.at(-1).to=x+.5
  }
  return {id,title,text,cover:cover.slice(2),kicker:head.small,intro:head.text,facts:head.facts.map(([name,value])=>({name,value})),
    sheets:Object.entries(sheets).map(([id,name])=>({id,name,note:notes[id],changes:changing.has(id)})),
    proofs:Object.entries(proofs).map(([id,name])=>({id,name})),
    parts:Object.entries(parts).map(([id,p])=>({id,name:p.name,text:p.text,proof:p.proof,cut:p.cut,sources:p.from.map(k=>sources[k].slice(0,2)),first:first(id,p.cut),second:second(id,p.cut)})),
    reach,mini,at,places,from,states,checked:checked.text,written:checked.written,
    rows:checked.rows.map(([name,old,was,is,plain])=>({name,written:both(de=>de?old.replace('ft','Fuß').replace('in','Zoll'):old),
      drawn:both(de=>plain?number(is,0,de):`${number(is,1,de)} ${de?'Fuß':'ft'} (${number(is*.3048,2,de)} m)`),off:both(de=>number(Math.abs(is-was)/was*100,1,de)+' %')})),
    doubts,story:story.map(([year,name,text])=>({year:String(year),name,text})),sources:Object.values(sources).map(s=>s.slice(0,2)),rights}
}))
