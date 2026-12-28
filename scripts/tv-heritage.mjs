// The known sites of Denmark for the heat map of the Apple TV app. TV/HeritageTV.swift does what src/heritage.js does.
import {readFile,writeFile} from 'node:fs/promises'
import {unpack,metres,toMetres} from '../src/heritageData.js'
import {typeNames} from '../src/heritageTypes.js'
import {periods} from '../src/symbols.js'

const load=async file=>JSON.parse(await readFile('public/'+file))
// The value of a constant with brackets, up to the bracket that closes it.
const constant=(source,name)=>{
  const from=source.search(new RegExp(`(?<=^const (?:[^\\n]*,)?)${name}=[[{]`,'m'))+name.length+1
  let depth=0,to=from
  do{if('[{'.includes(source[to]))depth++;if(']}'.includes(source[to]))depth--;to++}while(depth&&to<source.length)
  if(from===name.length||depth)throw Error('src/heritage.js has no '+name)
  return Function('return ('+source.slice(from,to)+')')()
}
export async function packHeritage({out,save,pair,mkdir}){
  const page=await readFile('src/heritage.js','utf8')
  const FRAME=constant(page,'FRAME'),AREA=constant(page,'AREA'),ABROAD=constant(page,'ABROAD'),COAST=constant(page,'COAST'),HOME=constant(page,'HOME'),GERMAN=constant(page,'GERMAN')
  const cities=constant(page,'cities'),ramp=constant(page,'ramp')
  const raw=await load('heritage/denmark.json'),data=unpack(raw),eras=Object.keys(periods),kinds=[...new Set(data.finds.flat().map(f=>f.kind).concat('Other sites'))].sort()
  if(raw.types.length>511||raw.spans.length>8191||kinds.length>15||eras.length>15||data.finds.flat().some(f=>!eras.includes(f.period)))throw Error('The sites of Denmark no longer fit into the packed numbers')
  await mkdir(out+'/heritage',{recursive:true})
  // Whole numbers of 32 bits: the counts, the steps from record to record, and for each set of finds where it begins.
  const steps=list=>list.map((v,i)=>i?v-list[i-1]:v),first=[0]
  for(const s of raw.sets)first.push(first.at(-1)+s.length/2)
  const entries=raw.sets.flatMap((s,k)=>data.finds[k].map((f,i)=>s[i*2]|s[i*2+1]<<9|kinds.indexOf(f.kind)<<22|eras.indexOf(f.period)<<26))
  const numbers=[data.count,raw.sets.length,entries.length,data.places,...steps([...data.x]),...steps([...data.y]),...raw.set,...steps([...data.id]),...[...data.kept].map(Number),...data.place,...first,...entries]
  await writeFile(out+'/heritage/sites.mesh',Buffer.from(Int32Array.from(numbers).buffer))
  if(raw.ref.some(r=>String(r??'').includes('\n')))throw Error('A site number has two lines')
  await save('heritage/refs',{all:raw.ref.map(r=>r??'').join('\n')})

  // Land, sea and border in metres, the first corner in the south west of the frame.
  const [map,detail,...coast]=await Promise.all([load('denmark/map.json'),load('denmark/detail.json'),...COAST.map(id=>load(`shore/${id}.json`))]),ids=list=>list.map(id=>map.units.indexOf(id))
  const own=ids(HOME),other=ids(GERMAN),inside=p=>{
    let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
    for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}
    return c>AREA[0]-3e5&&a<AREA[2]+3e5&&d>AREA[1]-3e5&&b<AREA[3]+3e5
  }
  const shapes=lines=>lines.map(line=>metres(line,10000)).filter(inside)
  const groups=[shapes(coast.flat()),shapes(detail.lakes),[...shapes(other.flatMap(i=>detail.areas[i])),...ABROAD.map(line=>line.flatMap((v,i)=>i%2?[]:toMetres([v,line[i+1]])))],
    detail.borders.filter(([a,b])=>own.includes(a)&&other.includes(b)||own.includes(b)&&other.includes(a)).map(([,,...line])=>metres(line,10000))]
  if(groups.some(g=>!g.length))throw Error('Part of the map of Denmark is missing')
  const land=[]
  for(const g of groups){land.push(g.length);for(const line of g){land.push(line.length/2);for(let i=0;i<line.length;i++)land.push(line[i]-FRAME[i%2])}}
  await writeFile(out+'/heritage/land.mesh',Buffer.from(Float32Array.from(land).buffer))
  const towns=map.towns.filter(([,,last])=>last===9999).map(([rank,,,lon,lat,en])=>({rank,at:toMetres([lon,lat]).map(Math.round),name:cities[en]||[en,en]}))
    .filter(({at:[x,y]})=>x>AREA[0]&&x<AREA[2]&&y>AREA[1]&&y<AREA[3]).sort((a,b)=>a.rank-b.rank)
  await save('heritage/map',{date:raw.date,frame:FRAME,area:AREA,ramp:ramp.flat(),kinds:kinds.map(k=>({id:k,name:pair(k)})),eras:eras.map(k=>({id:k,name:pair(k)})),
    types:raw.types.map(([,type])=>({name:typeNames[type]||[type,type],danish:typeNames[type]?type.replace(/, uspec undergruppe| \(uspec.*\)/,''):undefined})),spans:raw.spans.map(([a,b])=>[a??null,b??null]),towns})
}
