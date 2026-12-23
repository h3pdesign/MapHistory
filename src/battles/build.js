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
