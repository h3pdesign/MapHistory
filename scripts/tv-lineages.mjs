// The people who followed each other in an office for the TV app: every word that src/lineage.js and src/consuls.js put
// together for the website, and the family trees with the places of their boxes. TV/LineageTV.swift shows them.
import {copyFile,mkdir,readdir,readFile} from 'node:fs/promises'
import {startLineages} from '../src/startLineages.js'
import {add as addConsuls} from '../src/consuls.js'
import {throneTree} from '../src/familyTree.js'
import {rulerPages} from './tv-rulers.mjs'
import {dateText,forest,joined,spanText,yearOf} from '../src/lineageData.js'

const extras={rome:addConsuls},languages=['en','de']
const load=async name=>JSON.parse(await readFile('public/lineages/'+name+'.json','utf8'))

/** save writes a JSON file of the app. known gives the number of an event by its year and English title. */
export async function packLineages({out,save,known}){
  const files=(await readdir('src/maps')).filter(f=>f.endsWith('.js')),themes=(await Promise.all(files.map(f=>import('../src/maps/'+f)))).map(m=>m.default).filter(map=>map?.lineage).sort((a,b)=>a.year-b.year)
  await mkdir(out+'/lineages',{recursive:true})
  await save('lineages/index',themes.map(({area,lineage:[file,...button]})=>{
    const start=startLineages.find(s=>s.file===file&&s.area===area.id)
    return {file,area:area.id,button,start:start&&{name:start.name,text:start.text,views:start.views.map(([id,...name])=>({id,name})),
      people:start.people.map(([key,en,de,when,wann])=>({key,name:[en,de||en],years:[when,wann||when]}))}}
  }))
  // More than one theme can lead to the same people.
  for(const file of new Set(themes.map(map=>map.lineage[0]))){
    const {ratings,...data}=await lineage(file,out,known)
    await save('lineages/'+file,data)
    await save('lineages/'+file+'-pages',ratings)
  }
}
async function lineage(file,out,known){
  const data=await load(file)
  data.people=new Map(data.people.map(p=>[p.key,Object.assign(p,{folder:file,ruler:Boolean(p.terms)&&p.group!=='-'})]))
  // consuls.js reads its data as the website does.
  const {fetch}=globalThis
  globalThis.fetch=async url=>new Response(await readFile('public/'+url.replace('./','')))
  const extra=await extras[file]?.(data).finally(()=>{globalThis.fetch=fetch})
  globalThis.fetch=fetch
  const {people,groups,offices}=data,holders=[...people.values()].filter(p=>p.ruler),all=[...people.values()]
  const both=run=>languages.map(l=>run(l,(en,de)=>l==='de'?de:en)),words=(pair,l)=>pair?.[l==='de'?1:0]||pair?.[0]||''
  const groupOf=p=>groups.find(g=>g.id===p.group),chief=p=>p.terms?.[0][0]&&Object.keys(offices).find(id=>p.terms.some(term=>term[0]===id))
  const years=(p,office,l)=>p.terms.filter(term=>term[0]===office).map(([,a,b])=>spanText(a,b,l)).join(', ')
  const life=({born,died},l,t)=>born&&died?spanText(born[0],died[0],l):born?t('born ','geb. ')+dateText(born[0],l):died?t('died ','gest. ')+dateText(died[0],l):''
  const head=(p,l,t)=>p.terms?years(p,chief(p),l):life(p,l,t)
  const drawing=rows=>{const {width,height,boxes,lines}=throneTree({tree:rows});return {width,height,boxes,lines}}
  function facts(p,l,t){
    const date=(text,exact)=>dateText(text,l,exact),same=k=>k&&people.get(k),list=(...some)=>{const found=some.flat().filter(Boolean);return found.length&&{people:found.map(one=>one.key)}}
    const kids=all.filter(c=>c.father===p.key||c.mother===p.key).sort((a,b)=>(yearOf(a.born?.[0])??0)-(yearOf(b.born?.[0])??0)),heirs=all.filter(c=>c.adopted===p.key&&!kids.includes(c))
    const event=(text,place)=>[date(text,true),place&&words(place,l)].filter(Boolean).join(', ')
    return [
      ...Object.keys(offices).filter(id=>p.terms?.some(term=>term[0]===id)).map(id=>[words(offices[id],l),p.terms.filter(term=>term[0]===id).map(([,a,b])=>a===b||!/-?\d+-/.test(a+b)?spanText(a,b,l):`${date(a,true)} – ${date(b,true)}`).join('; ')]),
      p.born&&[t('Born','Geboren'),event(p.born[0],p.born.slice(1))],p.died&&[t('Died','Gestorben'),event(p.died[0],p.died.slice(1))],
      ...(p.facts||[]).map(([a,b,c,d])=>[t(a,b),t(c,d)]),
      [t('Father','Vater'),list(same(p.father))],[t('Mother','Mutter'),list(same(p.mother))],[t('Adopted by','Adoptiert von'),list(same(p.adopted))],
      [p.partners?.length>1?t('Partners','Ehen und Verbindungen'):t('Partner','Ehe oder Verbindung'),list((p.partners||[]).map(same))],[t('Children','Kinder'),list(kids)],[t('Adopted','Adoptierte'),list(heirs)],
      ...(p.list?extra.facts(p,{t,date,chip:one=>one,make:(tag,name,...found)=>list(found)}):[])
    ].filter(fact=>fact&&fact[1])
  }
  const packed=[]
  for(const p of all){
    const inside=both((l,t)=>facts(p,l,t))
    if(p.picture){
      await mkdir(out+'/lineages/'+p.folder,{recursive:true})
      for(const size of ['','-s'])await copyFile(`public/lineages/${p.folder}/${p.key}${size}.webp`,`${out}/lineages/${p.folder}/${p.key}${size}.webp`)
    }
    const terms=(p.terms||[]).filter(term=>!p.list||term[0]===chief(p)).flatMap(([,a,b])=>[yearOf(a),yearOf(b)])
    packed.push({key:p.key,name:both(l=>words(p.name,l)),native:p.native,group:groupOf(p)?.id,tone:(p.color?p:groupOf(p))?.color||'#8a9691',ruler:p.ruler||undefined,listed:p.list||undefined,holds:p.ruler||p.list&&p.terms?true:undefined,
      picture:p.picture&&p.folder+'/'+p.key,
      credit:both((l,t)=>p.picture?[words(p.picture.caption,l)&&words(p.picture.caption,l)+'.',[p.picture.author,p.picture.licence==='Public domain'?t('Public domain','Gemeinfrei'):p.picture.licence,'Wikimedia Commons'].filter(Boolean).join(' · ')].filter(Boolean).join(' ')
        :words(p.nopicture,l)||t('No portrait of this person has been found that is certain and free to use.','Ein gesichertes und frei nutzbares Bildnis dieser Person wurde nicht gefunden.')),
      offices:p.terms&&[...new Set(p.terms.map(term=>term[0]))],office:p.terms&&offices[chief(p)],head:both((l,t)=>head(p,l,t)),
      text:p.text?both(l=>words(p.text,l)):p.list?both((l,t)=>extra.about(p,{t})):undefined,
      facts:inside[0].map(([name,value],i)=>({name:[name,inside[1][i][0]],...value.people?{people:value.people}:{text:[value,inside[1][i][1]]}})),
      events:(p.events||[]).map(([year,en,de])=>{
        const id=known.get(year+en)
        if(!id)throw Error('No event for '+p.key+': '+year+' '+en)
        return {id,title:both((l,t)=>dateText(String(year),l)+' · '+t(en,de||en))}
      }),
      sources:[...(p.sources||[]).map(([label])=>label),...p.wd?['Wikidata '+p.wd]:[]],years:terms.length?[Math.min(...terms),Math.max(...terms)]:undefined})
  }
  const {trees,alone}=joined(people,forest(people,new Set(holders.map(p=>p.key)))),used=new Set(trees.flat().flatMap(row=>row[2]))
  let consuls
  if(extra){
    const {years,notes}=await load('rome-consuls'),families=new Map()
    for(const key of extra.order)for(const gens of people.get(key).gens||[])families.set(gens,[...families.get(gens)||[],key])
    consuls={id:extra.id,name:extra.name,rulers:extra.rulers,order:extra.order,
      years:years.map(([year,first,then=[],note])=>({year,name:both(l=>dateText(String(year),l)),first,then,note:note===undefined?undefined:notes[note]})),
      families:[...families].filter(([,keys])=>keys.length>2).sort(([a],[b])=>a.localeCompare(b)).map(([name,keys])=>{
        const {trees}=forest(people,new Set(keys))
        return {name,keys,tree:trees.length?drawing(trees.flat()):undefined}
      })}
    // The same words as on the website.
    const source=await readFile('src/consuls.js','utf8'),lead=source.match(/make\('p','overviewLead',t\('(Two consuls[^']+)','([^']+)'\)\)/)
    if(!lead)throw Error('Words of the consuls not found as expected')
    consuls.lead=lead.slice(1)
  }
  return {ratings:await rulerPages({...data,name:file},extra,known),area:data.area,title:data.title,lead:data.lead,
    offices:Object.entries(offices).filter(([id])=>holders.some(p=>p.terms.some(term=>term[0]===id))).map(([id,name])=>({id,name})),
    groups:groups.map(g=>({id:g.id,name:g.name,text:g.text,tone:g.color})),people:packed,order:holders.map(p=>p.key),
    kinds:[[0,'child',['child','Kind']],[1,'mother',['through the mother','über die Mutter']],[2,'adopted',['adopted','adoptiert']],[3,'partner',['married','verheiratet']]].filter(([kind])=>used.has(kind)).map(([,id,name])=>({id,name})),
    trees:trees.map(rows=>{
      const own=rows.map(([k])=>people.get(k)).filter(p=>p.ruler),houses=groups.filter(g=>own.some(p=>p.group===g.id))
      return {name:both(l=>houses.map(g=>words(g.name,l)).join(' · ')),tone:houses[0].color,ruled:own.length,drawing:drawing(rows)}
    }),alone,consuls}
}
