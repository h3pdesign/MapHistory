// Expand a compact battle definition into the shape the battle view plays.
// Text comes in [English, German] pairs. Coordinates use the 1200-unit wide plan.
const ranks=[[/\bMarshal\b/g,'Marschall'],[/\bGen\b/g,'General'],[/\bCol\b/g,'Oberst'],[/\bCapt\b/g,'Hauptmann'],[/\bLieut\b/g,'Leutnant'],[/Archduke Charles/g,'Erzherzog Karl'],[/Archduke John/g,'Erzherzog Johann'],
  [/Grand Duke Constantine/g,'Großfürst Konstantin'],[/Prince of Hesse-Homburg/g,'Erbprinz von Hessen-Homburg'],[/Eugen of/g,'Eugen von'],[/Gustavus Adolphus/g,'Gustav Adolf'],
  [/Kutuzov/g,'Kutusow'],[/Tuchkov/g,'Tutschkow'],[/Raevsky/g,'Rajewski'],[/Dokhturov/g,'Dochturow'],[/Baggovut/g,'Baggowut'],[/Uvarov/g,'Uwarow'],
  [/Platov/g,'Platow'],[/Gorchakov/g,'Gortschakow'],[/Przhebyshevsky/g,'Przybyszewski'],[/Miloradovich/g,'Miloradowitsch'],[/Tolstoy/g,'Tolstoi'],[/Charles John/g,'Karl Johann'],
  [/\bCrown Prince\b/g,'Kronprinz'],[/\bPrince\b/g,'Fürst'],[/\bLt Oberst\b/g,'Oberstleutnant'],[/\band\b/g,'und'],[/\barmy command\b/g,'Oberbefehl']]
const german=text=>ranks.reduce((s,[from,to])=>s.replace(from,to),text)

// held shows the ground an army has taken: [army, [[phase, points], ...]] with the same number of points in each outline, which grow into one another.
// foldKey starts with the map legend closed where it would cover the fighting.
// plan.source is [title and origin, address] of the map where it is not the atlas of 1852, plan.alt its short description. plan.troops marks a map with printed troops.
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
    const officer=text(leader)
    if(officer===leader)de[leader]=german(leader)
    records[title]=[code,officer,strength,text(loss),scope&&text(scope)]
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
  const samples=['Infantry','Archers','Airborne','Armour','Cavalry','Artillery','Ships'].map(type=>[type,units.find(u=>u.type===type)?.code]).filter(([,code])=>code)
  const square=units.find(u=>u.square)
  if(square)samples.push(['Square',square.code])
  return {
    start:0,joins:{},...rest,id,de,gain,samples,title:text(title),city:rest.city&&[rest.city[0],text(rest.city[1])],
    grid:{...grid,file:`./battles/${id}.dem`},
    plan:{...plan,image:`./battles/${id}.webp`,alt:text(plan.alt||(plan.survey?['Survey map of the battlefield, 19th century','Topografische Karte des Schlachtfelds, 19. Jahrhundert']:['Plan of the battle, 1852','Schlachtplan, 1852'])),source:plan.source&&[text(plan.source[0]),plan.source[1]],ratio:1200/plan.height,scan:plan.scan||3600},
    phases:phases.map(([time,name,note])=>[text(time),text(name),text(note)]),
    armies:armies.map(text),units:troops,records,clashes,sectors,
    places:places.map(([x,y,name])=>[x,y,text(name)]),
    barrages:barrages.map(([from,to,code,target])=>[from,to,codes[code],target]),
    totals:totals.map(row=>row.map(text)),
    strengthNote:text(strengthNote||['Strength on the day where a source gives one · — unavailable','Stärke am Schlachttag, soweit belegt · — unbekannt']),
    notes:notes.map(text)
  }
}

const officers=[[/\bRear-Admiral\b/g,'Konteradmiral'],[/\bVice-Admiral\b/g,'Vizeadmiral'],[/\bCapt\b/g,'Kapitän'],[/\bLieutenant-Commander\b/g,'Korvettenkapitän'],[/\bLieut\b/g,'Leutnant'],[/\bFlag Officer\b/g,'Flaggoffizier'],[/\bActing Master\b/g,'Steuermann'],[/\bCommander\b/g,'Fregattenkapitän'],[/\bCommodore\b/g,'Kommodore'],[/Senyavin/g,'Senjawin'],[/Khanykov/g,'Khanykow'],[/Rudnev/g,'Rudnew'],[/\bLieutenant-Admiral\b/g,'Admiralleutnant'],[/\bOttoman\b/g,'Osmanischer'],[/\bLord Admiral\b/g,'Großadmiral']]
const looks={frigate:'Frigate or brig',brig:'Frigate or brig',schooner:'Frigate or brig',raft:'Frigate or brig',corvette:'Frigate or brig',gunboat:'Gunboat or boat',boat:'Gunboat or boat',fort:'Fort',trireme:'Trireme',phoenician:'Trireme',liburnian:'Light galley',quinquereme:'Great galley',corvus:'Great galley',polyreme:'Great galley',transport:'Merchant ship',
  galley:'Galley',lantern:'Flagship galley',turk:'Galley',galliot:'Light galley',galleass:'Galleass',galeaza:'Galleass',racebuilt:'Galleon',greatship:'Galleon',galleon:'Galleon',nao:'Galleon',urca:'Merchant ship',merchant:'Merchant ship',fireship:'Merchant ship',pinnace:'Light vessel',panokseon:'Panokseon',sekibune:'Sekibune',atakebune:'Atakebune'}
// Looks that also say what stands on the deck: hulk has no masts but a signal pole, wreck has nothing, bare only its lower masts.
const paint={hulk:'yellow1',wreck:'black',bare:'yellow1'}
// A battle at sea: the units are ships with headings, masts and flags. src/fleet.js moves them.
// rigs adds a sentence on masts and rigging to the card of a ship.
// paths gives the ways of all ships by code, types the kind shown on the map for classes of steel ships, gone the phase in which a ship has sunk, since the phase in which she arrives, stands the ships whose halves stay upright.
// old gives all ships the shape of the 17th century.
// up is the compass bearing that points to the top of the plan. course completes the path of a ship where the plan gives none.
export function seaBattle({id,title,plan,phases,armies,ships,course,up=0,fates,rigs={},grapples,guns,fire={},blast={},sinking={},gone={},since={},stands=[],paths,types,strengthNote,fights,places,sea,totals,notes,...rest}){
  const de={},records={},sectors={},codes={},end=phases.length-1
  const text=pair=>{
    if(!Array.isArray(pair))return pair
    de[pair[0]]=pair[1]
    return pair[0]
  }
  const list=[],inGerman=name=>officers.reduce((s,[from,to])=>s.replace(from,to),name)
  for(const name of rest.commands)de[name]=inGerman(name)
  const units=ships.trim().split(/\n(?=[A-Z]{3}\|)/).map((entry,i)=>{
    const [head,...lines]=entry.split('\n')
    const [code,army,kind,names,leader,count,killed,wounded,other,masts,struck,look,fate]=head.split('|')
    const [name,german]=names.split('~')
    // Every name gets its own entry, or the shared dictionary turns HMS Defence into Verteidigung.
    const label=name.replace(/^(HMS|USS|SMS) /,'')
    de[name]=german||name
    de[label]=de[name].replace(/^(HMS|USS|SMS) /,'')
    const type=look==='hulk'||look==='wreck'?'Hulk or battery':looks[kind]||(types?types[kind]||'Cruiser':+kind<85?'Two-decker':'Three-decker')
    let heading=0
    const path=paths?paths[code]:lines.join(';').split(';').map(p=>p.trim().split(' ').map(Number)).map(([t,x,y,h=heading])=>[t,x,y,heading=h])
    const until=gone[code]??course?.(path,{army:+army,fate,i,end})
    const loss=killed!==''?+killed+ +(wounded||0):other?(other.includes('~')?text(other.split('~')):+other||other):undefined
    if(leader)de[leader]=inGerman(leader)
    records[name]=[code,leader,+count,loss,killed!==''?[+killed,+(wounded||0)]:undefined,fate&&text(rigs[code]?fates[fate].map((s,k)=>s+'. '+rigs[code][k]):fates[fate])]
    const mast={}
    for(const m of masts?masts.split(' '):[]){const [,part,at]=m.match(/^([bfmz]t?)([\d.]+)$/);mast[part]=+at}
    list.push({code,kind,look:paint[look]||look,army:+army,name,label,hulk:look==='hulk'||look==='wreck',wreck:look==='wreck',bare:look==='bare',flag:leader.match(/(?:Vice-|Rear-)?Admiral/g)?.at(-1),masts:mast,struck:struck?+struck:undefined,
      fire:fire[code],blast:blast[code],sinking:sinking[code],...stands.includes(code)&&{stands:true},...code in since&&{since:since[code]}})
    return codes[code]=[+army,type,name,path,undefined,blast[code]??until??end]
  })
  const clashes=fights.map(([from,to,x,y,name,sides])=>{
    const sector=text(name)
    sectors[sector]=sides.split(' ').map(code=>codes[code][2])
    return [from,to,x,y,sector]
  })
  const barrages=guns.trim().split(/[;\n]/).filter(Boolean).map(entry=>{
    const [from,to,a,b]=entry.trim().split(' ')
    return [+from,Math.min(+to,codes[a][5],codes[b][5]),codes[a],codes[b]]
  })
  const samples=['Three-decker','Two-decker','Frigate or brig','Gunboat or boat','Hulk or battery','Fort','Battleship','Aircraft carrier','Battlecruiser','Cruiser','Destroyer or torpedo boat','Ironclad','Steamer','Flagship galley','Great galley','Trireme','Galleass','Galley','Light galley','Galleon','Merchant ship','Light vessel','Panokseon','Atakebune','Sekibune'].filter(type=>units.some(u=>u[1]===type)).map(type=>[type,''])
  return {
    start:0,joins:{},...rest,id,de,samples,title:text(title),
    plan:{...plan,image:`./battles/${id}.webp`,alt:text(plan.alt||(plan.drawn?['Sea chart of the battle, drawn for this map','Seekarte der Schlacht, für diese Karte gezeichnet']:['Plan of the battle, 1852','Schlachtplan, 1852'])),ratio:1200/plan.height,scan:plan.drawn?3600:4200},
    phases:phases.map(([time,name,note])=>[text(time),text(name),text(note)]),
    armies:armies.map(text),units,records,clashes,sectors,barrages,
    totals:totals.map(row=>row.map(text)),places:(places||[]).map(([x,y,name])=>[x,y,text(name)]),
    strengthNote:text(strengthNote||['Guns by rate. The number on board was often higher.','Geschütze nach Rang. An Bord waren oft mehr.']),
    notes:notes.map(text),sea:{...sea,wind:sea.wind-up,winds:sea.winds?.map(([t,bearing])=>[t,bearing-up]),swell:sea.swell-up,sky:sea.sky.map(([t,height,bearing,...more])=>[t,height,bearing-up,...more]),moon:sea.moon&&sea.moon.map(([t,height,bearing])=>[t,height,bearing-up]),ships:list,grapples,views:sea.views.map(v=>[typeof v[0]==='string'?v[0]:text(v[0]),...v.slice(1)])}
  }
}
