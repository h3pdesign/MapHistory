// The words of the running engines for the TV app, from src/engines. The app draws and moves them with src/tv/engines.js, see TV/EngineTV.swift.
import {readFile} from 'node:fs/promises'
import {engines,loadEngine} from '../src/engines/list.js'
import {engineId} from '../src/inventions/catalogue.js'
import {packRunner} from './tv-maps.mjs'

/** known: the events by year and title. */
export async function packEngines({out,save,copy,known}){
  await packRunner(out)
  // Both modules import styles, so their tables are read from the text.
  const table=async(file,found)=>{
    const text=(await readFile('src/'+file,'utf8')).match(found)
    if(!text)throw Error('No table of the engines in '+file)
    return Function('return '+text[1])()
  }
  const all=await table('engines/page.js',/speeds=(\[\[.*?\]\])/),running=await table('specials.js',/^export const running=(\[.*\])$/m),both=words=>Array.isArray(words)?words:[words,words],list=[]
  for(const {id,event,year,drawing,names,kind,words,picture} of engines){
    if(!known.has(event))throw Error('Unknown event of an engine: '+event)
    const {machine:m}=await loadEngine(id),file=picture.replace(/^\.\//,'')
    await copy(file)
    list.push({
      id,model:engineId(id),event:known.get(event),year,name:names,kind,words,picture:file,drawing:drawing?'specials/'+drawing:undefined,cut:m.cut.split(' ').map(Number),intro:m.intro,note:m.note,more:m.more,
      sources:m.links.map(([name])=>name),speed:m.speed,hand:m.hand||['Turn by hand','Von Hand drehen'],
      speeds:(m.speeds||all.filter(([v])=>v>=m.slowest).map(([v,words])=>v===1?[v,'Real speed','Echtes Tempo']:[v,words+' speed',words+' Tempo'])).map(([value,...name])=>({value,name})),
      load:{name:m.load.label,most:m.load.max,least:m.load.least||0,unit:m.load.unit||''},key:m.key.map(([colour,...name])=>({colour,name})),
      gauges:m.gauges.map(([name,unit,,digits])=>({name,unit:both(unit),digits})),
      chart:{highest:m.chart.highest,unit:m.chart.unit||'bar',open:!!m.chart.open,marks:m.chart.marks.map(([at,name,line])=>({at,name,line})),words:m.chart.words,about:m.chart.about},
      parts:m.parts.map(([id,,en,de,english,german])=>({id,name:[en,de],text:[english,german]})),
      tour:m.tour.map(([view,parts,speed,en,de,english,german,at])=>({view,parts,speed,name:[en,de],text:[english,german],jumps:at!==undefined}))
    })
  }
  await save('engines',{name:running.slice(2,4),// Nobody taps on a television.
    text:running.slice(4,6).map(words=>words.replace('tap a part','choose a part').replace('tippen Sie auf ein Teil','wählen Sie ein Teil')),engines:list})
  console.log(`Engines: ${list.length}`)
}
