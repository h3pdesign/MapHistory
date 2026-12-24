// Expand a compact battle definition into the shape the battle view plays.
// Text comes in [English, German] pairs. Coordinates use the 1200-unit wide plan.
const ranks=[[/\bMarshal\b/g,'Marschall'],[/\bGen\b/g,'General'],[/Archduke Charles/g,'Erzherzog Karl'],[/Archduke John/g,'Erzherzog Johann'],
  [/Grand Duke Constantine/g,'Großfürst Konstantin'],[/Prince of Hesse-Homburg/g,'Erbprinz von Hessen-Homburg'],[/Eugen of/g,'Eugen von'],
  [/Kutuzov/g,'Kutusow'],[/Tuchkov/g,'Tutschkow'],[/Raevsky/g,'Rajewski'],[/Dokhturov/g,'Dochturow'],[/Baggovut/g,'Baggowut'],[/Uvarov/g,'Uwarow'],
  [/Platov/g,'Platow'],[/Gorchakov/g,'Gortschakow'],[/Przhebyshevsky/g,'Przybyszewski'],[/Miloradovich/g,'Miloradowitsch'],[/Tolstoy/g,'Tolstoi'],[/Charles John/g,'Karl Johann'],
  [/\bCrown Prince\b/g,'Kronprinz'],[/\bPrince\b/g,'Fürst'],[/\band\b/g,'und'],[/\barmy command\b/g,'Oberbefehl']]
const german=text=>ranks.reduce((s,[from,to])=>s.replace(from,to),text)

export function battle({id,title,grid:{gain,...grid},plan,phases,armies,units,places,fights,barrages=[],totals,strengthNote,notes,...rest}){
  const de={}
  const text=pair=>{
    if(!Array.isArray(pair))return pair
    de[pair[0]]=pair[1]
    return pair[0]
  }
  const sectors={},records={},codes={}
  const troops=units.map(({army,type,code,name,leader,strength,loss,scope,path,square,until})=>{
    const title=text(name)
    de[leader]=german(leader)
    records[title]=[code,leader,strength,text(loss),scope&&text(scope)]
    const unit=[army,type,title,path,square,until??phases.length-1]
    codes[code]=unit
    return unit
  })
  const clashes=fights.map(([from,to,x,y,name,sides])=>{
    const sector=text(name)
    sectors[sector]=[...new Set([...(sectors[sector]||[]),...sides.split(' ').map(code=>codes[code][2])])]
    return [from,to,x,y,sector]
  })
  for(const name of rest.commands)de[name]=german(name)
  const samples=['Infantry','Cavalry','Artillery'].map(type=>[type,units.find(u=>u.type===type)?.code]).filter(([,code])=>code)
  const square=units.find(u=>u.square)
  if(square)samples.push(['Square',square.code])
  return {
    start:0,joins:{},...rest,id,de,gain,samples,title:text(title),
    grid:{...grid,file:`./battles/${id}.dem`},
    plan:{...plan,image:`./battles/${id}.webp`,alt:text(['Plan of the battle, 1852','Schlachtplan, 1852']),ratio:1200/plan.height,scan:3600},
    phases:phases.map(([time,name,note])=>[text(time),text(name),text(note)]),
    armies:armies.map(text),units:troops,records,clashes,sectors,
    places:places.map(([x,y,name])=>[x,y,text(name)]),
    barrages:barrages.map(([from,to,code,target])=>[from,to,codes[code],target]),
    totals:totals.map(row=>row.map(text)),
    strengthNote:text(strengthNote||['Strength on the day where a source gives one · — unavailable','Stärke am Schlachttag, soweit belegt · — unbekannt']),
    notes:notes.map(text)
  }
}

const officers=[[/\bRear-Admiral\b/g,'Konteradmiral'],[/\bVice-Admiral\b/g,'Vizeadmiral'],[/\bCapt\b/g,'Kapitän'],[/\bLieut\b/g,'Leutnant'],[/\bCommander\b/g,'Fregattenkapitän'],[/\bCommodore\b/g,'Kommodore']]
const looks={frigate:'Frigate or brig',brig:'Frigate or brig',schooner:'Frigate or brig',64:'Two-decker',74:'Two-decker',80:'Two-decker'}
// A battle at sea: the units are ships with headings, masts and flags. src/fleet.js moves them.
export function seaBattle({id,title,plan,phases,armies,ships,fates,grapples,guns,fire={},blast={},sinking={},fights,sea,totals,notes,...rest}){
  const de={},records={},sectors={},codes={},end=phases.length-1
  const text=pair=>{
    if(!Array.isArray(pair))return pair
    de[pair[0]]=pair[1]
    return pair[0]
  }
  const list=[]
  const units=ships.trim().split(/\n(?=[A-Z]{3}\|)/).map((entry,i)=>{
    const [head,...lines]=entry.split('\n')
    const [code,army,kind,name,leader,count,killed,wounded,other,masts,struck,look,fate]=head.split('|')
    const british=army==='0',type=looks[kind]||'Three-decker'
    let heading=0
    const path=lines.join(';').split(';').map(p=>p.trim().split(' ').map(Number)).map(([t,x,y,h=heading])=>[t,x,y,heading=h])
    const [,x,y,h]=path[0]
    // Before noon the plan gives no positions. The approach is laid out from the order at noon.
    if(british){
      const x0=18+(x-200)*.42,y0=330+(y-330)*.9
      path.unshift([0,x0,y0,15],[.7,x0+2,y0-6,15],[1.1,x0+8,y0-6,80],[3,x0+(x-x0)*.84,y+(y0-y)*.1,h])
    }else path.unshift([0,x+2,y-14,200],[2,x-2,y+8,200],[2.45,x+2,y+12,100],[2.95,x+3,y+11,0])
    const last=path.at(-1),out=['cadiz','indomptable','asis','rayo'].includes(fate),away=fate==='strachan'
    if(out)path.push([12.7,Math.min(1190,last[1]+25+i%4*6),30+i*7%90,20])
    else if(away)path.push([12.7,last[1]-60,866,205])
    else path.push([end,Math.max(150,Math.min(1080,650+(last[1]-1000)*2.6+(i*37%50))),Math.max(50,Math.min(820,430+(last[2]-430)*1.15+(i*53%60)-30)),272+i*29%40])
    const loss=killed!==''?+killed+ +(wounded||0):other?(other.includes('~')?text(other.split('~')):+other||other):undefined
    if(leader)de[leader]=officers.reduce((s,[from,to])=>s.replace(from,to),leader)
    records[name]=[code,leader,+count,loss,killed!==''?[+killed,+(wounded||0)]:undefined,text(fates[fate])]
    const mast={}
    for(const m of masts?masts.split(' '):[]){const [,part,at]=m.match(/^([bfmz]t?)([\d.]+)$/);mast[part]=+at}
    list.push({code,kind,look,army:+army,name,label:name.replace('HMS ',''),flag:leader.match(/(?:Vice-|Rear-)?Admiral/g)?.at(-1),masts:mast,struck:struck?+struck:undefined,
      fire:fire[code],blast:blast[code],sinking:sinking[code]})
    return codes[code]=[+army,type,name,path,undefined,blast[code]?blast[code]:out||away?12.75:end]
  })
  const clashes=fights.map(([from,to,x,y,name,sides])=>{
    const sector=text(name)
    sectors[sector]=sides.split(' ').map(code=>codes[code][2])
    return [from,to,x,y,sector]
  })
  const barrages=guns.trim().split(/[;\n]/).map(entry=>{
    const [from,to,a,b]=entry.trim().split(' ')
    return [+from,Math.min(+to,codes[a][5],codes[b][5]),codes[a],codes[b]]
  })
  const samples=Object.values(looks).concat('Three-decker').filter((v,i,all)=>all.indexOf(v)===i).reverse().map(type=>[type,''])
  return {
    start:0,joins:{},...rest,id,de,samples,title:text(title),places:[],
    plan:{...plan,image:`./battles/${id}.webp`,alt:text(['Plan of the battle, 1852','Schlachtplan, 1852']),ratio:1200/plan.height,scan:3600},
    phases:phases.map(([time,name,note])=>[text(time),text(name),text(note)]),
    armies:armies.map(text),units,records,clashes,sectors,barrages,
    totals:totals.map(row=>row.map(text)),strengthNote:text(['Guns by rate. The number on board was often higher.','Geschütze nach Rang. An Bord waren oft mehr.']),
    notes:notes.map(text),sea:{...sea,ships:list,grapples,views:sea.views.map(v=>[typeof v[0]==='string'?v[0]:text(v[0]),...v.slice(1)])}
  }
}
