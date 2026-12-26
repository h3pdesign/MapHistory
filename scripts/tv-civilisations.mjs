// The comparison of civilisations for the TV app, with the figures of src/civilisations.js. TV/CivilisationsTV.swift shows it.
import {mkdir,readFile} from 'node:fs/promises'
import {steps,yearName} from '../src/civilisationYears.js'

export async function packCivilisations({out,save,known}){
  const {civs,places,techs,cells,sources,land}=JSON.parse(await readFile('public/civilisations/overview.json','utf8'))
  const event=pair=>{
    if(!pair)return
    const [key,...name]=pair,id=known.get(key.replace(' ',''))
    if(!id)throw Error('No event for the civilisations: '+key)
    return {event:id,name}
  }
  const both=run=>[run(false),run(true)]
  await mkdir(out+'/civilisations',{recursive:true})
  await save('civilisations/land',land)
  await save('civilisations/index',{
    civs:civs.map(({id,area,span,at,name,text,inventions})=>({id,area,span,at,name,text,dates:both(de=>span.map(y=>yearName(y,true,de)).join(' – ')),inventions:inventions.slice(0,4).map(event)})),
    places:Object.entries(places).map(([id,[lon,lat,...name]])=>({id,at:[lon,lat],name})),
    techs,
    cells:cells.map(({civ,tech,origin,from,text,year,exact,source,event:key})=>({civ,tech,origin,from,text:text||undefined,year,when:year===undefined?undefined:both(de=>yearName(year,exact,de)),source,event:event(key)})),
    years:steps(cells).map(year=>({year,name:both(de=>yearName(year,true,de))})),
    sources:sources.map(([name])=>name)
  })
}
