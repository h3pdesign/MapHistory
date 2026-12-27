// The words of the running engines for the TV app, from src/engines. The app draws and moves them with src/tv/engines.js, see TV/EngineTV.swift.
import {readFile} from 'node:fs/promises'
import {engines,loadEngine} from '../src/engines/list.js'

// The machines that src/tv/engines.js can draw, each with its name and sentence on the start page of the app.
const shown={
  'watt-engine':[['Watt’s steam engine','Watts Dampfmaschine'],['Steam and vacuum move the beam, and the governor holds the speed.','Dampf und Vakuum bewegen den Balken, und der Regler hält die Drehzahl.']],
  'benz-engine':[['The engine of Benz’s car','Der Motor in Benz’ Wagen'],['Four strokes, petrol vapour and a spark drove the first car.','Vier Takte, Benzindampf und ein Funke trieben das erste Auto.']],
  'diesel-engine':[['Diesel’s engine','Diesels Motor'],['Air pressed until it is hotter than 500 °C lights the fuel by itself.','Stark gepresste, über 500 °C heiße Luft entzündet den Kraftstoff von selbst.']]
}

/** known: the events by year and title. */
export async function packEngines({save,copy,known}){
  // Both modules import styles, so their tables are read from the text.
  const table=async(file,found)=>{
    const text=(await readFile('src/'+file,'utf8')).match(found)
    if(!text)throw Error('No table of the engines in '+file)
    return Function('return '+text[1])()
  }
  const all=await table('engines/page.js',/speeds=(\[\[.*?\]\])/),running=await table('specials.js',/^export const running=(\[.*\])$/m),both=words=>Array.isArray(words)?words:[words,words],list=[]
  for(const {id,event,year,drawing,names,kind,words,picture} of engines.filter(e=>shown[e.id])){
    if(!known.has(event))throw Error('Unknown event of an engine: '+event)
    const {machine:m}=await loadEngine(id),file=picture.replace(/^\.\//,''),[start,about]=shown[id]
    await copy(file)
    list.push({
      id,event:known.get(event),year,name:names,kind,words,picture:file,drawing:drawing?'specials/'+drawing:undefined,start,about,intro:m.intro,note:m.note,more:m.more,
      sources:m.links.map(([name])=>name),speed:m.speed,speeds:all.filter(([v])=>v>=m.slowest).map(([value,name])=>({value,name})),
      load:{name:m.load.label,most:m.load.max,least:m.load.least||0,unit:m.load.unit||''},key:m.key.map(([colour,...name])=>({colour,name})),
      gauges:m.gauges.map(([name,unit,,digits])=>({name,unit:both(unit),digits})),
      chart:{highest:m.chart.highest,marks:m.chart.marks.map(([at,name,line])=>({at,name,line})),words:m.chart.words,about:m.chart.about},
      parts:m.parts.map(([id,,en,de,english,german])=>({id,name:[en,de],text:[english,german]})),
      tour:m.tour.map(([view,parts,speed,en,de,english,german,at])=>({view,parts,speed,name:[en,de],text:[english,german],at}))
    })
  }
  await save('engines',{name:running.slice(2,4),// Nobody taps on a television.
    text:running.slice(4,6).map(words=>words.replace('tap a part','choose a part').replace('tippen Sie auf ein Teil','wählen Sie ein Teil')),engines:list})
  console.log(`Engines: ${list.length}`)
}
