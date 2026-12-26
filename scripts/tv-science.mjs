// Science and discoveries for the TV app, from public/science and src/scienceData.js. TV/ScienceTV.swift shows it.
import {mkdir,readFile} from 'node:fs/promises'
import {yearName} from '../src/civilisationYears.js'
import {cultures,fields,periods,placeOf} from '../src/scienceData.js'
import {startScience} from '../src/startScience.js'

export async function packScience({out,save,copy,known}){
  const load=async file=>JSON.parse(await readFile('public/science/'+file,'utf8'))
  const {rows}=await load('science.json'),{pictures,licences}=await load('pictures.json')
  const both=run=>[run(false),run(true)],event=(year,name)=>{
    const id=known.get(year+name)
    if(!id)throw Error('No event for the science section: '+year+' '+name)
    return id
  }
  const index=new Map(rows.map(([year,name],i)=>[year+' '+name,i]))
  await mkdir(out+'/science',{recursive:true})
  await mkdir(out+'/inventions',{recursive:true})
  const entries=[]
  for(const [year,name,field,culture,picture,titel,exact,,,place,ort,text,words,,source,people,ties,,drawing,areas] of rows){
    const drawn=drawing?drawing.replace(/\.svg$/,'.webp'):undefined,credit=picture&&pictures[picture.slice(8,-5)]
    if(picture)await copy(picture)
    if(drawn)await copy(drawn)
    entries.push({year,at:+placeOf(year).toFixed(5),name:[name,titel],field,culture,picture:picture||undefined,drawing:drawn,when:both(de=>String(yearName(year,exact,de))),place:[place,ort],text:[text,words],source:source||undefined,
      credit:credit?credit[0].replace(/\.\w+$/,'')+(credit[1]?' · '+credit[1]:'')+(credit[2]?' · '+licences[credit[2]][0]:''):undefined,free:credit&&!credit[2]||undefined,
      people,ties:ties.map(([y,en,de,why,warum,here])=>({entry:here?index.get(y+' '+en):undefined,event:event(y,en),when:both(german=>yearName(y,true,german)),name:[en,de],why:why?[why,warum]:undefined})),
      areas:[...areas].filter(id=>!'AUMn9'.includes(id)),event:event(year,name)})
  }
  const links=list=>(list||[]).map(([to,...name])=>({to,name}))
  await save('science/index',{
    fields:fields.map(({id,name,colour,text,links:more})=>({id,name,tone:colour.match(/#\w+/)[0],text,links:links(more)})),
    cultures:cultures.map(({id,name,text,civ,links:more})=>({id,name,text,links:[...links(more),...civ?links([['#civilisations?civ='+civ,'Their technology compared with others','Ihre Technik im Vergleich mit anderen']]):[]]})),
    periods:periods.map(([from,to,name,text],i)=>({from,to,at:+placeOf(from).toFixed(5),name,text,start:both(de=>String(yearName(from,true,de))),dates:both(de=>yearName(from,true,de)+' – '+(i<periods.length-1?yearName(to,true,de):de?'heute':'today'))})),
    start:startScience.map(([key])=>index.get(key)),
    entries
  })
}
