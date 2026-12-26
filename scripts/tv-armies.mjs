// The comparison of the armies of src/armies.js for the TV app. TV/ArmiesTV.swift shows it. Called by scripts/tv-wars.mjs.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {names,sources,tones,wars} from '../src/armiesData.js'
import {generals} from '../src/armiesGenerals.js'
import {portraits} from '../src/armiesPortraits.js'
import {landModels} from '../src/land/register.js'

/** goal finds the place of a link in the app, outline turns the path of a drawing into rings of points. */
export async function packArmies({out,save,goal,outline}){
  const page=await readFile('src/armies.js','utf8'),css=await readFile('src/armies.css','utf8')
  const tone=id=>css.match(new RegExp(`--${id==='-'?'none':tones[id]||id}:light-dark\\((#\\w{6})`))[1]
  // Which model belongs to which army and war, and the drawing of a soldier, as the page has them.
  const part=(from,to)=>page.slice(page.indexOf(from),page.indexOf(to)).replaceAll('export ','')
  const {armyOf,modelsOf}=Function('landModels',part('const lands=','export function createArmies')+';return {armyOf,modelsOf}')(landModels)
  const soldier=Function(part('const hats=','const day=')+';return soldier')()
  const cite=ids=>ids.map(id=>sources[id][0]).join(' · '),men=v=>v===null?undefined:[v].flat().map(n=>Math.round(n*1000))
  await mkdir(out+'/armies',{recursive:true})
  for(const g of Object.values(generals).flatMap(Object.values).flat())await copyFile('public/army/generals/'+g.id+'.webp',out+'/armies/'+g.id+'.webp')
  await save('worldwars/armies',{wars:wars.map(w=>{
    const order=[...w.armies,undefined],at=s=>{const i=order.indexOf(armyOf(w.id,s));return i<0?order.length:i}
    const models=modelsOf(w).sort((a,b)=>at(a)-at(b)||a.y-b.y).map(s=>({id:s.id,name:s.n,type:s.type,army:names[armyOf(w.id,s)]&&armyOf(w.id,s),weapon:s.k==='tank'||s.k==='cannon'?s.k:undefined}))
    const used=new Set([...w.armies,...models.map(m=>m.army).filter(Boolean),...w.dead.map(([id])=>id),...w.battles.flatMap(b=>b.sides.flatMap(s=>s.who)),...(w.years7||w.strength).map(([id])=>id)])
    used.delete('ot')
    return {id:w.id,map:w.map,years:w.years,name:w.name,text:w.hero,armies:[...used].map(id=>({id,tone:tone(id),name:names[id]})),none:tone('-'),
      soldier:outline([12,soldier(w.id).match(/ d="([^"]+)"/)[1],23]),
      each:w.each,strengthText:w.strengthText,strength:w.strength&&[...w.strength].sort((a,b)=>b[1]-a[1]).map(([army,count,text,from,dead=0])=>({army,count,text,dead,source:cite(from)})),
      from:w.from,forces:w.years7?.map(([army,list])=>({army,list})),forcesText:w.yearsNote,made:w.made?.map(([,name,list])=>({name,list:Object.entries(list).map(([army,count])=>({army,count}))})),madeText:w.madeNote,madeSource:w.made&&cite(['harrison']),
      models,
      battles:w.battles.map(b=>{
        const others=b.other?b.other.map(name=>name.split(' | ')):[]
        return {id:b.id,date:b.date,name:b.name,text:b.text,winner:b.winner??undefined,source:b.source?cite(b.source.split(' ')):undefined,goal:b.target?goal(b.target.startsWith('#')?b.target:'#history?event='+b.target,w.map):undefined,
          sides:b.sides.map((s,i)=>({army:s.who[0]==='ot'?'-':s.who[0],strength:men(s.strength),losses:men(s.losses),
            name:[0,1].map(de=>s.who.map(id=>id==='ot'?others[de][i]??others[de][0]:names[id][de]).join(', '))}))}
      }),
      generals:w.armies.flatMap(army=>generals[w.id][army].map(g=>{
        for(const b of g.battles)if(!w.battles.some(x=>x.id===b))throw Error('A battle of a general is missing: '+b)
        const [file,author,licence]=portraits[g.id]
        return {id:g.id,army,name:g.name,years:g.born+'–'+g.died,text:g.text,battles:g.battles,credit:[file.replace(/\.\w+$/,''),author,licence].filter(Boolean).join(', ')}
      })),
      dot:w.dot,deadText:w.deadText,unknown:w.unknown,dead:w.dead.map(([army,count,text,from,label])=>({army,count,text,source:cite(from),name:label||(army==='es'&&w.id==='napoleon'?['Spain, Portugal','Spanien, Portugal']:names[army])}))}
  })})
}
