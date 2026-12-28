// Science and discoveries for the TV app, from public/science and src/scienceData.js. TV/ScienceTV.swift shows it.
import {access,mkdir,readFile} from 'node:fs/promises'
import {yearName} from '../src/civilisationYears.js'
import {cultures,fields,halls,ofAtoms,periods,placeOf} from '../src/scienceData.js'
import {labs} from '../src/scienceLabs.js'
import {exhibits} from '../src/exhibits/list.js'
import {parsed} from '../src/formula.js'
import {benches} from '../src/workshop/list.js'
import {startScience} from '../src/startScience.js'

// A formula as nested lists, which TV/TableTV.swift lays out as MathML does on the page.
const formulas=([source,...words])=>({parts:[parsed(source),parsed(source,true)],words:words[0]?words:undefined})
const foundOut=known=>known&&{ask:known.ask,how:known.how,found:known.found,formula:known.formula&&formulas(known.formula),then:known.value&&[known.value[0],known.value[1]],now:known.value?.[2]?[known.value[2],known.value[3]]:undefined}

/** Copies the picture of a drawing or a model. A drawing that the website has only as SVG is painted first. The name of the file comes back. */
export async function drawnPicture(path,{out,copy,run,sips}){
  const small=path.replace(/\.svg$/,'.webp')
  await mkdir(out+'/'+small.replace(/\/[^/]*$/,''),{recursive:true})
  if(await access('public/'+small).then(()=>true,()=>false)){await copy(small);return small}
  const file=path.replace(/\.svg$/,'.png')
  await run(sips,['-s','format','png','-Z','900','public/'+path,'--out',out+'/'+file])
  return file
}

export async function packScience({out,save,copy,known,run,sips}){
  const load=async file=>JSON.parse(await readFile('public/science/'+file,'utf8'))
  const {rows}=await load('science.json'),{pictures,licences}=await load('pictures.json'),measured=await load('measured.json')
  const both=run=>[run(false),run(true)],event=(year,name)=>{
    const id=known.get(year+name)
    if(!id)throw Error('No event for the science section: '+year+' '+name)
    return id
  }
  const index=new Map(rows.map(([year,name],i)=>[year+' '+name,i]))
  await mkdir(out+'/science/labs',{recursive:true})
  await mkdir(out+'/inventions',{recursive:true})
  const entries=[]
  for(const [year,name,field,culture,picture,titel,exact,,,place,ort,text,words,,source,people,ties,,drawing,areas,shown] of rows){
    const own=drawing||!picture&&shown?.[0]==='m'&&shown[3],drawn=own?await drawnPicture(own,{out,copy,run,sips}):undefined,credit=picture&&pictures[picture.slice(8,-5)]
    if(picture)await copy(picture)
    entries.push({year,at:+placeOf(year).toFixed(5),name:[name,titel],field,culture,picture:picture||undefined,drawing:drawn,when:both(de=>String(yearName(year,exact,de))),place:[place,ort],text:[text,words],source:source||undefined,
      credit:credit?credit[0].replace(/\.\w+$/,'')+(credit[1]?' · '+credit[1]:'')+(credit[2]?' · '+licences[credit[2]][0]:''):undefined,free:credit&&!credit[2]||undefined,
      people,ties:ties.map(([y,en,de,why,warum,here])=>({entry:here?index.get(y+' '+en):undefined,event:event(y,en),when:both(german=>yearName(y,true,german)),name:[en,de],why:why?[why,warum]:undefined})),
      areas:[...areas].filter(id=>!'AUMn9'.includes(id)),event:event(year,name),found:foundOut(measured[year+' '+name]),atom:ofAtoms.has(year+' '+name)||undefined})
  }
  // Instruments stand as models on a stand, see src/tv/space.js.
  const scenes=new Set(['planets','gears','helix','atoms','molecules'])
  for(const {id} of labs)await copy('science/labs/'+id+'.webp')
  const tables=[...labs.map(({id,field,atom,title,ask,entries,space})=>({kind:'lab',id,model:space&&!scenes.has(id)||undefined,halls:[...atom===1?[]:[field],...atom?['atoms']:[]],name:title,ask,entries:entries.map(key=>index.get(key)),picture:'science/labs/'+id+'.webp'})),
    ...await Promise.all(exhibits.map(async({id,hall,title,hint,entry})=>{
      // Whether it sounds is read from its code, which needs a browser to run.
      const own=(await readFile('src/exhibits/'+hall+'.js','utf8')).split(/^export /m).find(part=>part.startsWith('function '+id+'(')||part.startsWith('const '+id+'='))
      if(!own)throw Error('No code for the exhibit '+id)
      return {kind:'exhibit',id,halls:[hall],name:title,ask:hint,entries:[index.get(entry)],sound:own.includes('.tone(')||undefined}
    }))]
  for(const {id,entries} of tables)if(entries.some(e=>e===undefined))throw Error('No entry for the experiment '+id)
  // The open laboratory: each bench with its known experiments.
  const open=await Promise.all(benches.map(async({id,field,name,text,load})=>{
    await copy('science/labs/bench-'+id+'.webp')
    return {id,field,name,text,picture:'science/labs/bench-'+id+'.webp',presets:(await load()).default.presets.map(own=>({id:own.id,name:own.name,entry:own.entry&&index.get(own.entry)}))}
  }))
  const links=list=>(list||[]).map(([to,...name])=>({to,name}))
  await save('science/index',{
    fields:fields.map(({id,name,colour,text,links:more})=>({id,name,tone:colour.match(/#\w+/)[0],text,links:links(more)})),
    cultures:cultures.map(({id,name,text,civ,links:more})=>({id,name,text,links:[...links(more),...civ?links([['#civilisations?civ='+civ,'Their technology compared with others','Ihre Technik im Vergleich mit anderen']]):[]]})),
    periods:periods.map(([from,to,name,text],i)=>({from,to,at:+placeOf(from).toFixed(5),name,text,start:both(de=>String(yearName(from,true,de))),dates:both(de=>yearName(from,true,de)+' – '+(i<periods.length-1?yearName(to,true,de):de?'heute':'today'))})),
    start:startScience.map(([key])=>index.get(key)),
    halls:halls.map(({id,name,colour,text})=>({id,name,tone:colour.match(/#\w+/)[0],text})),
    tables,entries,benches:open
  })
}
