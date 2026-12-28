// The halls of the cultures of the science section for the Apple TV app: a wing for each culture, with the rooms, colours and pieces of
// src/scienceHalls.js. TV/MuseumTV.swift shows them like any other museum, and each piece leads to its page in TV/ScienceTV.swift.
import {mkdir,readFile,rm,writeFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {yearName} from '../src/civilisationYears.js'
import {cultures,periods} from '../src/scienceData.js'
import {wings} from '../src/scienceWings.js'
import {links as pages} from '../src/links.js'
import {wayTo} from './tv-countries.mjs'
import {drawnPicture} from './tv-science.mjs'

export async function packCultures({out,save,copy,known,run,sips}){
  const hooks=registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
  const {chosen,elsewhere,frames,mix,pictureOf,roomsOf}=await import('../src/scienceHalls.js')
  hooks.deregister()
  const {rows}=JSON.parse(await readFile('public/science/science.json','utf8')),both=run=>[run(false),run(true)]
  const files=new Map(),paths=new Set(rows.map(pictureOf).filter(Boolean).map(own=>own.src).concat(cultures.map(({id})=>chosen(rows,id).src).filter(Boolean)))
  for(const src of paths)files.set(src,await drawnPicture(src.replace(/^\.\//,''),{out,copy,run,sips}))
  const file=src=>files.get(src)
  const count=n=>n===1?['1 entry','1 Eintrag']:[`${n} entries`,`${n} Einträge`]
  const item=row=>{
    const own=pictureOf(row),frame=own?.kind==='d'?'card':own?.kind==='s'?'dark':own?.kind==='f'?{' old':'panel',' dark':'walnut'}[frames(row[0])]||'gilt':undefined
    return {picture:own?file(own.src):undefined,ratio:own?+own.ratio.toFixed(3):undefined,frame,name:[row[1],row[5]],
      lines:[both(de=>String(yearName(row[0],row[6],de))),...row[15].length?[[0,1].map(i=>row[15].map(name=>name[i]).join(', '))]:[]],go:['science',row[0]+' '+row[1]]}
  }
  // The gallery of inventions is a page of its own in the app.
  const way=href=>href===pages.inventions?['link','#history?inventions']:wayTo(href,known)
  // One tile of each frieze, which the app repeats along the wall.
  await mkdir(out+'/museums/cultures',{recursive:true})
  await Promise.all(cultures.map(async({id})=>{
    const [wide,drawing]=wings[id].frieze,to=`${out}/museums/cultures/${id}`
    await writeFile(to+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${wide*3}" height="72" viewBox="0 0 ${wide} 24" fill="none" stroke="#f1d79b" stroke-width="1.8">${drawing}</svg>`)
    await run(sips,['-s','format','png',to+'.svg','--out',to+'.png'])
    await rm(to+'.svg')
  }))
  const stands=row=>'cmd'.includes(pictureOf(row)?.kind??'c')
  const views=cultures.map(({id,name,text,civ,links},at)=>{
    const {wall,ways}=wings[id],own=rows.filter(row=>row[3]===id),first=chosen(rows,id)
    if(!own.length)throw Error('Nothing from the culture '+id)
    const rooms=roomsOf(own,id)
    const halls=rooms.map(([i,list],k)=>{
      const [from,to,title,about]=periods[i],a=list[0][0],b=list.at(-1)[0]
      const span=both(de=>[a,b].map(year=>yearName(year,true,de)).filter((x,j,all)=>!j||x!==all[0]).join(' – ')),named=!(elsewhere.has(id)||a<from-200||b>to+100),total=count(list.length)
      return {title:named?title:span,dates:named?span.map((s,j)=>`${s} · ${total[j]}`):total,text:named?about:undefined,wall:mix(wall,k%2?'#101820':'#ffffff',k%2?.12:.05),
        hanging:list.filter(row=>!stands(row)).map(item),standing:list.filter(stands).map(item),
        doors:k===rooms.length-1?ways.map(([,href,...label])=>({name:label,go:way(href)})):undefined}
    })
    return {id,tab:name,text,wall,frieze:`museums/cultures/${id}.png`,count:count(own.length),picture:first.src?file(first.src):file(pictureOf(first).src),
      ways:[...(links||[]).map(([href,...label])=>({name:label,go:way(href)})),...civ?[{name:['Their technology compared with others','Ihre Technik im Vergleich mit anderen'],go:['link','#civilisations?civ='+civ]}]:[]],
      next:[cultures.at(at-1).id,cultures[(at+1)%cultures.length].id],halls}
  })
  await save('museums/cultures',{title:['Knowledge of the cultures','Wissen der Kulturen'],views,scene:{area:'ś',from:1700,to:1800}})
}
