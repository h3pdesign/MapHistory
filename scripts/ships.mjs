// Builds the ships register in public/ships from data/ships.txt, data/liners.txt, data/steamships.txt, data/ship-types.txt, data/ship-guns.txt, data/ship-facts.txt, data/ship-history.txt, data/kriegsmarine.txt, src/ships.js and the sea battles.
// These files are not in the repository, because every change of any ship rewrites them. npm writes them before each build, test and dev server.
// After adding a ship, a journey or a sea battle run node scripts/ships.mjs, then node scripts/ship-pictures.mjs. docs/ships.md explains the files.
import fs from 'node:fs'
import {battleOf,battles,loadBattle} from '../src/battles/index.js'
import {vessels,shipsOf,listed} from '../src/ships.js'
import {finds} from '../src/shipFinds.js'
import {steelSize} from '../src/steelShip.js'
import '../src/famousCraft.js'
import '../src/unbuiltClasses.js'
import '../src/sovietClasses.js'
import '../src/coldWarClasses.js'
import '../src/merchantClasses.js'
import '../src/civilClasses.js'
import '../src/navies/index.js'
import {approximate} from '../src/kriegsmarineClasses.js'
import {landModels,landPicture} from '../src/land/register.js'
import {planeModels} from '../src/airRegister.js'
import {carModels} from '../src/cars/data.js'
import {trainModels} from '../src/trains/data.js'
import {lookOf,modelOf} from '../src/shipModel.js'
import {isOared} from '../src/oaredShip.js'
import {sizes} from '../src/voyageModels.js'

const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
const lines=name=>read(name).split('\n').filter(l=>l.trim()&&!l.startsWith('#'))
// One set of files for each navy: data/navies/<navy>-ships.txt, -guns.txt and -history.txt
const navies=part=>fs.readdirSync(new URL('../data/navies',import.meta.url)).filter(f=>f.endsWith(`-${part}.txt`)).sort().flatMap(f=>lines('data/navies/'+f))
const cells=line=>line.split('|').map(s=>s.trim())
const plain=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/gi,'o').replace(/æ/gi,'ae').replace(/ß/g,'ss').replace(/ł/gi,'l').toLowerCase()
const slug=text=>plain(text).replace(/[ʻ’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const fail=text=>{throw Error(text)}

// The famous liners and steamships bring their dated history along: `from` opens it, lines with a date and the sources go there.
const liners=[],past=[...lines('data/ship-history.txt'),...navies('history')]
for(const line of [...lines('data/liners.txt'),...lines('data/steamships.txt')]){
  if(line[0]==='@'||/^\d{4}/.test(line))past.push(line)
  else if(line.startsWith('from '))past.push(`= ${liners.findLast(l=>l[0]==='=').slice(8).split(' ')[0]} ${line.slice(5)}`)
  else liners.push(line)
}
// Hand-written entries
const hand=[],newShip=new Set
for(const line of [...lines('data/ships.txt'),...navies('ships'),...liners]){
  if(line.startsWith('! ')){const [battle,...names]=line.slice(2).split(' ');names.forEach(n=>newShip.add(battle+' '+n));continue}
  if(line.startsWith('= ')){
    const [key,kind,country,year,last]=cells(line.slice(2))
    if(key.startsWith('battle:')&&kind)fail('A ship of a battle takes kind and country from there: '+key)
    hand.push({key:key.replace(/^\*/,''),type:key.startsWith('*'),kind,country,year:year&&Number(year),last:last&&Number(last),see:[]})
    continue
  }
  const [,field,rest]=/^(\S+) (.*)$/.exec(line)||fail('Cannot read: '+line),e=hand.at(-1)
  if(field==='see'){const [url,...title]=rest.split(' ');e.see.push([title.join(' '),url])}
  else if(field==='en'||field==='de'||field==='link'||field==='data'||field==='unsure'||field==='measure'||field==='state')e[field]=rest
  else if(field==='model'||field==='size')e[field]=rest.split(field==='size'?' x ':' ')
  else e[field]=cells(rest)
}
const types=new Map(lines('data/ship-types.txt').flatMap(l=>{const [kinds,...rest]=cells(l);return kinds.split(' ').map(k=>[k,rest])}))
const weapons=(text,line)=>text.split(';').map(w=>/^(ram|(~?\d+|\?)( planes| mines|x\S+( \S+)?))$/.test(w.trim())?w.trim():fail('Not a weapon: '+w+' in '+line))
// Exact types and guns, see the first lines of data/ship-guns.txt
const gunSource=new Map,usual=[],exact=new Map,glossary=[],arms=[]
for(const line of [...lines('data/ship-guns.txt'),...navies('guns')]){
  if(line[0]==='@'){const [key,url,...title]=line.slice(1).split(' ');gunSource.set(key,[title.join(' '),url]);continue}
  if(line.startsWith('? ')){glossary.push(cells(line.slice(2)));continue}
  const c=cells(line.replace(/^< /,''))
  const store=(year,key,text,more)=>{if(!text)return;if(key&&!gunSource.has(key))fail('No source '+key);return arms.push({y:year,s:key?gunSource.get(key):0,w:weapons(text,line),...more})-1}
  if(line.startsWith('< ')){const [who,from,to,guns,key,text]=c,[lands,kinds]=who.split(' ').map(s=>s.split(','));usual.push({lands,kinds,from:+from,to:+to,guns:+guns,arms:store(0,key,text,{u:1})});continue}
  const entry={type:[c[1],c[2]],arms:store(+c[3],c[4],c[5])}
  c[0].split(' ').forEach(id=>exact.set(id,entry))
}
const explained=en=>glossary.find(g=>en.toLowerCase().includes(g[0]))?.slice(1)
const ranks=[['First','ersten'],['Second','zweiten'],['Third','dritten'],['Fourth','vierten'],['Fifth','fünften'],['Sixth','sechsten']]
/** The type of a warship under sail by her navy and guns: British ships have a rate, all others say deck and guns. */
function sailType(s,[en,de]){
  const g=s.power,line=s.kind==='line'
  if(!g||s.men||s.steel)return [en,de]
  let rank=-1
  if(s.country==='britain'||s.country==='england')rank=s.year>=1714?line?g>=100?0:g>=90?1:g>=64?2:g>=50?3:-1:s.kind==='frigate'?g>=30&&g<=44?4:g>=20&&g<30?5:-1:-1:line?g>=100?0:g>=66&&g<=72?2:g>=40&&g<=54?3:-1:-1
  const [a,b]=line?s.form==='three'||/three-decker/i.test(en)?['three-decked ship of the line','Dreidecker-Linienschiff']:['ship of the line','Linienschiff']:s.kind==='frigate'&&/frigate/i.test(en)?['frigate','Fregatte']:[en,de]
  const name=rank<0?[a[0].toUpperCase()+a.slice(1),b]:[`${ranks[rank][0]}-rate ${rank<2?'ship of the line':a}`,`${rank<2?'Linienschiff':b} ${ranks[rank][1]} Ranges`]
  return [`${name[0]}, ${g} ${g===1?'gun':'guns'}`,`${name[1]}, ${g} ${g===1?'Kanone':'Kanonen'}`]
}
// id | launched | builder or yard | length x beam | Wikidata id
const known=new Map(lines('data/ship-facts.txt').map(l=>{const [id,...rest]=cells(l);return [id,rest]}))

// Own measurements of single ships, see the first lines of data/ship-measures.txt
const books=new Map(past.filter(l=>l[0]==='@').map(l=>{const [key,url,...title]=l.slice(1).split(' ');return [key,[title.join(' '),url]]}))
const measured=new Map(lines('data/ship-measures.txt').map(l=>{const [id,size,book]=cells(l);return [id,{size:size.split(' x ').map(feet=>Math.round(feet*30.48)/100),book}]}))

// Ships of the battles
const countryOf={venice:'venice',burgundy:'spain',papal:'papal',malta:'malta',turkish:'ottoman',george:'england',korea:'korea',japan1597:'japan',danish:'denmark',sweden:'sweden',dutch:'netherlands',redEnsign1660:'england',blueEnsign1660:'england',oldBlueEnsign:'britain',oldWhite:'britain',redEnsign1707:'britain',bourbon:'france',french:'france',spanish:'spain',usa:'usa',white:'britain',blueEnsign:'britain',red:'britain',ottoman:'ottoman',russian:'russia',italy:'italy',argentina:'argentina',holstein:'holstein',confederate:'confederate',union:'usa',austria:'austria',prussia:'germany',italy1861:'italy',japan:'japan',germanWar:'germany',german1938:'germany',usa48:'usa'}
const ancient={'Greeks':'greece','Persian fleet':'persia','Romans':'rome','Carthaginians':'carthage','Antony and Cleopatra':'egypt','Octavian':'rome'}
const numbered=/\d+$|^(First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh|Twelfth|Turkish|Samothracian|Guard ship|Maltese|Boats?|Fire ships?|Galleys?|Galleass|Galliot|Ships?|Flagship|Trireme|Frigate with|Gunboats?|Great ship|Five-oared|Capt|Perry’s|Liburnian|Pursuer|Horse transport|Six of|Cochrane’s|Floating|Papal|Samian|Phoenician|Sidonian|Athenian)\b/
const byKind={corvette:'small',brig:'small',schooner:'small',pinnace:'small',raft:'small',galliot:'galley',boat:'boat',gunboat:'boat',frigate:'frigate',greatfrigate:'frigate',steamfrigate:'steam',screwfrigate:'steam',screwcorvette:'steam',radetzky:'steam',jylland:'steam',juel:'steam',twodecker:'steam',cannonboat:'steam',paddleaviso:'steam',tugboat:'steam',gunboat1861:'steam',cambridge:'steam',jamestown:'steam',patrickhenry:'steam',steamer:'steam',otranto:'steam',monitor:'armour',virginia:'armour',engadine:'carrier'}
const byWord={Galleon:'sail','Merchant ship':'sail','Light vessel':'small','Three-decker':'line','Two-decker':'line',Ironclad:'armour',Battleship:'armour',Battlecruiser:'armour',Cruiser:'cruiser','Destroyer or torpedo boat':'destroyer','Aircraft carrier':'carrier',Steamer:'steam','Hulk or battery':'small'}
const words={Battleship:['Battleship','Schlachtschiff'],Battlecruiser:['Battlecruiser','Schlachtkreuzer'],Cruiser:['Cruiser','Kreuzer'],'Destroyer or torpedo boat':['Destroyer or torpedo boat','Zerstörer oder Torpedoboot'],'Aircraft carrier':['Aircraft carrier','Flugzeugträger'],Steamer:['Armed steamer','Bewaffneter Dampfer'],Ironclad:['Ironclad','Panzerschiff']}
const bare=name=>name.replace(/^(HMS|USS|SMS|CSS) /,'').replace(/ \((wreck|Wrack)\)$/,'')
const kindOf=(kind,word)=>byKind[kind]||(isOared(kind)&&!byWord[word]?'galley':/^\d+$/.test(kind)?'line':byWord[word])||fail(`No kind for ${kind} ${word}`)

const ships=[],fleets={},unnamed=new Map(),gone=/\b(captured|taken|surrenders|sinks|sunk|blows up|burnt|burns|wrecked|founders)\b/i
for(const b of battles.filter(b=>b.sea).sort((a,b)=>a.year-b.year)){
  const d=await loadBattle(b.id),{ensigns=['white','french','spanish'],jack='jack',nations=[0,1,2],banners={}}=d.sea
  fleets[b.id]=d.links
  const de=text=>d.de?.[text]??(/[a-z]{4} [a-z]/.test(text)?fail(`${b.id}: no German for ${text}`):text)
  d.sea.ships.forEach((s,i)=>{
    if(s.kind==='fort')return
    const [army,word,unit]=d.units[i],flag=banners[s.code]??ensigns[army]??null,record=d.records?.[unit]||[]
    const country=flag?countryOf[flag]||fail('No country for the flag '+flag):ancient[d.armies[army]]||fail('No country for '+d.armies[army])
    const steel=steelSize(s.kind),british=['white','blueEnsign','red'].includes(flag)
    const model=steel?{kind:s.kind}:{kind:s.kind,look:s.look||'',...(modelOf[s.hull+' '+s.kind]&&{hull:s.hull}),...(nations[army]&&{nation:nations[army]})}
    if(flag)model.flag=flag
    if(!steel&&british)model.jack=jack
    const [,leader,guns,losses,split,fate]=record
    const seen=[b.id,leader?[leader,de(leader)]:0,guns??0,losses==null?0:typeof losses==='string'?[losses,de(losses)]:losses,split||0,fate?[fate,de(fate)]:0]
    const men=!!d.sea.men,kind=kindOf(s.kind,word),power=typeof guns==='number'?guns:0
    // The Greeks at Salamis go by their cities, not by ships.
    if((numbered.test(s.name)||b.id==='salamis')&&word!=='Destroyer or torpedo boat'){
      const key=[country,s.kind,s.look||'',modelOf[s.hull+' '+s.kind]?s.hull:''].join(' ')
      if(!unnamed.has(key))unnamed.set(key,{country,kind,model,form:s.kind,word,all:new Map(),year:b.year,last:b.year})
      const t=unnamed.get(key);t.last=b.year;t.all.set(b.id,(t.all.get(b.id)||0)+1);return
    }
    const name=bare(unit),key=slug(name).replace(/^(the|la|le|l)-/,'')+' '+(country==='england'?'britain':country)
    // The same ship in a later battle: same name and navy, about the same guns, not lost before.
    const [word1,own]=key.split(' '),before=newShip.has(`${b.id} ${word1}`)||newShip.has(`${b.id} ${own}/${word1}`)?null:ships.findLast(o=>o.key===key&&!o.lost&&!o.seen.some(x=>x[0]===b.id)&&b.year-o.last<=30&&(steel||o.steel?o.model.kind===s.kind:Math.min(power||1,o.power||1)/Math.max(power||1,o.power||1)>=.72||!power||!o.power))
    const lost=!!(s.sinking||s.struck||s.blast||(s.fire&&gone.test(fate||''))||/^(Sunk|Sinks|Captured|Taken|Blows up)/.test(fate||''))
    if(before){before.seen.push(seen);before.last=b.year;before.lost=lost;if(power>before.power&&!steel){before.power=power;before.model=model;before.form=s.kind}return}
    ships.push({key,name:[name,bare(de(unit))],country,kind,model,form:s.kind,word,steel:!!steel,men,power,year:b.year,last:b.year,lost,seen:[seen]})
  })
}

// Journeys
const manifest=JSON.parse(read('public/expeditions/manifest.json')),journeys=new Map
for(const file of fs.readdirSync(new URL('../public/expeditions/',import.meta.url)).filter(f=>/^index-\d+\.json$/.test(f)))for(const j of JSON.parse(read('public/expeditions/'+file)))journeys.set(j.id,j)
const sources=new Map(read('data/expeditions.txt').split('\n').map(l=>l.split('|')).filter(c=>/^https?:/.test(c[7]||'')).map(c=>[c[0],c[7].split(' ')[0]]))
const voyages=new Map
for(const id of listed)for(const name of new Set(shipsOf(id).map(s=>s.name).filter(Boolean))){
  const j=journeys.get(id)||fail('No journey '+id)
  if(!voyages.has(name))voyages.set(name,[])
  voyages.get(name).push([id,j.year,j.years,j.people,j.en,j.de,sources.get(id)||''])
}

const exactUsed=new Set,index=[],details={},pictures=new Map()
// Tanks, guns and soldiers stand in the same register, so a ship never takes the address of one, as the carrier Archer would.
const used=new Set(landModels.map(s=>s.id))
const pictureOf=({own,...m})=>{const key=m.model==='voyage'?m.name:m.model==='liner'?'liner-'+m.name:[m.hull,m.kind,m.look,m.nation||'',m.flag].filter(Boolean).join('-').toLowerCase();pictures.set(key,m);return key}
function add(id,row,more){
  if(used.has(id))fail('Two ships with the id '+id)
  used.add(id)
  const clean=o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>(v||k==='arms'&&v===0)&&!(Array.isArray(v)&&!v.length)))
  index.push(clean({id,...row}));details[id]=clean(more)
}
// What was never finished or only planned, `builds` in src/shipRegister.js
const stateOf=h=>h.state&&({begun:1,planned:2,building:3,future:4}[h.state]||fail('No such state: '+h.state))
const facts=e=>e&&{built:e.built&&[Number(e.built[0])||e.built[0],...e.built.slice(1)],rig:e.rig,crew:e.crew,fate:e.fate,story:e.en&&[e.en,e.de],look:e.look,see:e.see,unsure:e.unsure,days:e.days,data:e.data,link:e.link,size:e.size?.map(Number)}
for(const [name,[en,de]] of Object.entries(vessels)){
  const e=hand.find(h=>h.key===name)
  if(!e)continue
  e.done=true
  const list=(voyages.get(name)||[]).sort((a,b)=>a[1]-b[1]),model=e.model?{model:'battle',kind:e.model[0]}:{model:'voyage',name},years=[...list.map(v=>v[1]),...e.year?[e.year]:[]]
  if(!years.length){console.warn('No journey sails with '+name);continue}
  add(name,{n:[en,de],c:e.country,k:e.kind,y:Math.min(...years),z:Math.max(...years),p:pictureOf(model),t:e.type?1:0},{...facts(e),size:e.size?.map(Number)||e.model&&steelSize(e.model[0])||sizes[name],model,voyages:list,rough:!e.size&&!e.model,...typeOf(name)})
}
/** Type, explanation and guns of a ship with a line of its own or of its class. */
function typeOf(id,model){
  const e=exact.get(id)||exact.get('~'+model)
  if(!e)return {}
  exactUsed.add(e)
  const kind=e.type[0]&&explained(e.type[0])
  return {...e.type[0]&&{type:e.type},...kind&&{kind},...e.arms!=null&&{arms:e.arms}}
}
// The ships of the hunt for the Bismarck have entries of their own, which take their part in the battle.
for(const h of hand.filter(h=>h.key.startsWith('hunt:'))){
  const at=ships.findIndex(s=>s.name[0]===h.key.slice(5)&&s.model.kind===h.model[0])
  if(at>=0)h.seen=ships.splice(at,1)[0].seen
}
const pages=new Map
ships.forEach(s=>{
  const id=used.has(slug(s.name[0]))||ships.some(o=>o!==s&&slug(o.name[0])===slug(s.name[0]))||hand.some(h=>h.key.startsWith('hunt:')&&slug(h.key.slice(5))===slug(s.name[0]))?slug(s.name[0])+'-'+s.year:slug(s.name[0])
  s.id=pages.has(id)?id+'-'+s.country:id
  while(pages.has(s.id))s.id+='-2'
  pages.set(s.id,s)
})
for(const h of hand.filter(h=>h.key.startsWith('hunt:'))){
  h.done=true
  const name=h.key.slice(5),[kind,flag]=h.model,model={model:'battle',kind,flag,...(flag==='white'&&{jack:'jack'})}
  add(slug(name),{n:[name,name],c:h.country,k:h.kind,y:h.year,p:pictureOf(model)},{...facts(h),type:/^(hood|renown)/.test(kind)?words.Battlecruiser:h.kind==='armour'?words.Battleship:null,steel:true,size:steelSize(kind),model,battles:h.seen,...typeOf(slug(name),kind)})
}
for(const h of hand.filter(h=>h.key.startsWith('find:'))){
  h.done=true
  const id=h.key.slice(5),model={model:'fine',kind:id}
  add(id,{n:h.name,c:h.country,k:h.kind,y:h.year,z:h.last!==h.year&&h.last,p:pictureOf(model)},{...facts(h),size:finds[id].size,model,...typeOf(id)})
}
for(const h of hand.filter(h=>h.key.startsWith('liner:'))){
  h.done=true
  const id=h.key.slice(6),size=h.size.map(Number),model={model:'liner',name:id,size,form:Object.fromEntries([['year',h.year],['name',h.name[0].replace(/,.*| \(.*/,'')],...h.form[0].split(' ').map(w=>w.split(/=(.*)/).slice(0,2))])}
  add(id,{n:h.name,c:h.country,k:h.kind,y:h.year,z:h.last!==h.year&&h.last,b:stateOf(h),p:pictureOf(model)},{...facts(h),type:h.type||['Ocean liner','Ozeandampfer'],between:h.measure==='bp',model})
}
// A ship of a 3D battle stands in the register as a finer class where a line of data/navies/<navy>-classes.txt says so: > class ships
const finer=new Map(fs.readdirSync(new URL('../data/navies',import.meta.url)).filter(f=>f.endsWith('-classes.txt')).flatMap(f=>lines('data/navies/'+f)).filter(l=>l[0]==='>').flatMap(l=>{const [form,...ids]=l.slice(2).split(' ');return ids.map(id=>[id,form])}))
for(const s of ships){
  const better=finer.get(s.id),e=hand.find(h=>h.key==='battle:'+s.id),f=known.get(s.id),type=types.get(s.form)||words[s.word],model=e?.model?{model:'fine',kind:e.model[0]}:{model:'battle',...s.model,...better&&{kind:better}}
  if(e)e.done=true
  if(!type)fail(`No type for ${s.form} (${s.word})`)
  const named=sailType(s,type),same=named[0]===type[0],own=usual.find(u=>!s.steel&&s.power===u.guns&&u.lands.includes(s.country)&&u.kinds.includes(s.kind)&&s.year>=u.from&&s.year<=u.to)
  const size=f?.[2]?f[2].split('x').map(Number):s.steel?steelSize(better||s.form)||fail('No class '+better):null
  // The model takes the ship's own length and beam, and as many ports on the lowest gun deck as she had guns there.
  const measure=measured.get(s.id),exactly=typeOf(s.id,s.form),deck=/(\d+)x\S+ (lower|main)$/.exec(arms[exactly.arms??own?.arms]?.w[0]||'')
  if(measure)Object.assign(model,{own:[...measure.size,deck&&!s.men?Math.round(deck[1]/2):0]})
  add(s.id,{n:s.name,c:s.country,k:s.kind,y:s.year,z:s.last!==s.year&&s.last,[s.men?'m':'g']:!s.steel&&s.power,p:pictureOf(model)},{...facts(e),...(!e?.built&&f?.[0]&&{built:[Number(f[0]),...f[1]?cellsOf(f[1]):[]]}),data:e?.data||f?.[3],type:named,kind:!same&&/-rate/.test(named[0])&&explained(named[0])||(type[2]?type.slice(2):explained(type[0])),arms:own?.arms,guns:!s.steel&&!s.men&&s.power,men:s.men&&s.power,steel:s.steel,size:measure?measure.size:size,measured:measure&&(books.get(measure.book)||fail('No source '+measure.book)),model,battles:s.seen,...exactly})
}
function cellsOf(text){return [text,text]}
const people={greece:['Greek','griechisch'],persia:['Persian','persisch'],rome:['Roman','römisch'],carthage:['Carthaginian','karthagisch'],egypt:['Egyptian','ägyptisch'],venice:['Venetian','venezianisch'],spain:['Spanish','spanisch'],papal:['Papal','päpstlich'],malta:['Maltese','maltesisch'],ottoman:['Ottoman','osmanisch'],england:['English','englisch'],britain:['British','britisch'],korea:['Korean','koreanisch'],japan:['Japanese','japanisch'],denmark:['Danish','dänisch'],sweden:['Swedish','schwedisch'],netherlands:['Dutch','niederländisch'],france:['French','französisch'],usa:['American','amerikanisch'],russia:['Russian','russisch'],holstein:['Holstein','holsteinisch'],austria:['Austrian','österreichisch'],italy:['Italian','italienisch'],germany:['German','deutsch'],argentina:['Argentine','argentinisch'],confederate:['Confederate','konföderiert']}
const same=new Map
for(const u of unnamed.values()){
  const [en,de,...text]=types.get(u.form)||fail('No type for '+u.form),n=[`${en}, ${people[u.country][0]}`,`${de}, ${people[u.country][1]}`]
  const base=slug(n[0]),k=(same.get(base)||0)+1;same.set(base,k)
  if(k>1)n.forEach((t,i)=>n[i]=t+' '+k)
  const model={model:'battle',...u.model}
  add(slug(n[0]),{n,c:u.country,k:u.kind,y:u.year,z:u.last!==u.year&&u.last,p:pictureOf(model),t:1},{type:[en,de],kind:text,size:steelSize(u.form),model,battles:[...u.all].map(([id,count])=>[id,count])})
}
const common={built:['Built','Gebaut'],laid:['Laid down','Kiellegung'],launch:['Launched','Stapellauf'],commission:['Commissioned','In Dienst gestellt'],paid:['Taken out of service','Außer Dienst gestellt'],reserve:['Placed in reserve','In die Reserve versetzt'],sold:['Sold','Verkauft'],struck:['Struck from the list','Aus der Liste gestrichen'],scrap:['Broken up','Abgebrochen'],
  thames:['Launched on the Thames','Stapellauf an der Themse'],'built-at':['Built at','Gebaut in'],'laid-at':['Laid down at','Kiellegung in'],'launch-at':['Launched at','Stapellauf in'],stars:['Battle stars for the Second World War:','Kampfsterne für den Zweiten Weltkrieg:']}
// Ships by class: those of the Kriegsmarine, see the first lines of data/kriegsmarine.txt, and of other navies in data/navies/<navy>-classes.txt
const history={},classes=[]
{
  // What became of a ship: a word of the data, English, German. The words of a handing over name the navy.
  const ends={air:['Sunk by aircraft','Durch Flugzeuge versenkt'],havre:['Sunk in the air raid on Le Havre','Beim Luftangriff auf Le Havre versenkt'],mine:['Sunk by a mine','Durch eine Mine gesunken'],mtb:['Sunk by motor torpedo boats','Durch Schnellboote versenkt'],smtb:['Sunk by Soviet motor torpedo boats','Durch sowjetische Schnellboote versenkt'],sub:['Torpedoed by a submarine','Durch ein U-Boot torpediert'],ships:['Sunk in a fight with warships','Im Gefecht mit Kriegsschiffen versenkt'],ship:['Sunk by warships','Durch Kriegsschiffe versenkt'],both:['Sunk by ships and aircraft together','Durch Schiffe und Flugzeuge gemeinsam versenkt'],coast:['Sunk by coastal guns','Durch Küstenbatterien versenkt'],
    coll:['Sunk after a collision','Nach einer Kollision gesunken'],ram:['Rammed and sunk','Gerammt und gesunken'],acc:['Sunk in an accident','Durch einen Unfall gesunken'],scut:['Scuttled by her crew','Von der Besatzung selbst versenkt'],scutn:['Scuttled or beached at Narvik','Bei Narvik selbst versenkt oder auf Strand gesetzt'],narvik:['Sunk in the battles of Narvik','In den Gefechten von Narvik versenkt'],beach:['Run aground and lost','Gestrandet und verloren'],blown:['Blown up by her crew','Von der Besatzung gesprengt'],block:['Sunk as a blockship','Als Blockschiff versenkt'],sunk:['Sunk','Gesunken'],storm:['Lost in a storm','Im Sturm verloren'],own:['Sunk by mistake by a German boat','Irrtümlich von einem deutschen Boot versenkt'],const:['Lost at Constanța','In Constanța verloren'],fire:['Destroyed by fire','Durch Feuer zerstört'],mutiny:['Lost in a mutiny','Bei einer Meuterei verloren'],
    capt:['Captured at sea','Auf See erbeutet'],hit:['Badly damaged by aircraft','Durch Flugzeuge schwer beschädigt'],unk:['Missing with all hands, cause not certain','Mit der ganzen Besatzung vermisst, Ursache nicht sicher'],surr:['Surrendered','Übergeben'],intern:['Interned in Spain','In Spanien interniert'],deadlight:['Sunk by the Royal Navy in deep water north-west of Ireland, Operation Deadlight','Von der Royal Navy in tiefem Wasser nordwestlich von Irland versenkt, Operation Deadlight'],
    raised:['Raised','Gehoben'],target:['Sunk as a target','Als Zielschiff versenkt'],scrap:['Broken up','Abgebrochen'],paid:['Taken out of service','Außer Dienst gestellt'],struck:['Struck from the list','Aus der Liste gestrichen'],sold:['Sold','Verkauft'],never:['Never commissioned','Nie in Dienst gestellt'],unfinished:['Never finished','Nie fertiggestellt'],kept:['Preserved','Erhalten'],ferry:['Rebuilt as a ferry','Zur Fähre umgebaut'],
    ussr:['Handed over to the Soviet Union','An die Sowjetunion übergeben'],uk:['Handed over to Britain','An Großbritannien übergeben'],usa:['Handed over to the United States','An die Vereinigten Staaten übergeben'],fr:['Handed over to France','An Frankreich übergeben'],no:['Handed over to Norway','An Norwegen übergeben'],dk:['Handed over to Denmark','An Dänemark übergeben'],nl:['Handed over to the Netherlands','An die Niederlande übergeben'],gr:['Handed over to Greece','An Griechenland übergeben'],it:['Handed over to Italy','An Italien übergeben'],es:['Sold to Spain','An Spanien verkauft'],brd:['Taken over by the West German navy','Von der Bundesmarine übernommen'],jap:['Taken over by Japan','Von Japan übernommen'],yug:['Handed over to Yugoslavia','An Jugoslawien übergeben'],took:['Taken over by Germany','Von Deutschland übernommen'],sabot:['Destroyed by sabotage','Durch Sabotage zerstört'],fled:['Crew fled with her to Sweden','Von der Besatzung nach Schweden gebracht'],lost:['Destroyed','Zerstört']}
  const sources=new Map,yards=new Map,lost=new Map(lines('data/kriegsmarine-uboats-lost.txt').map(l=>{const [name,...rest]=cells(l);return [name,rest]}))
  const say=(date,de)=>{const [y,m,d]=date.split('-');return m?new Intl.DateTimeFormat(de?'de':'en-GB',{year:'numeric',month:'long',...d&&{day:'numeric'},timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d||1))):y}
  const both=text=>{const [en,de=en]=text.split(' / ');return [en,de]}
  const twice=[],elder=new Set(hand.filter(h=>/^(steel|war):/.test(h.key)).map(h=>slug(h.key.replace(/^\w+:/,'')))) // their pages keep their addresses
  for(const [navy,file] of [['navy','data/kriegsmarine.txt'],...fs.readdirSync(new URL('../data/navies',import.meta.url)).filter(f=>f.endsWith('-classes.txt')).sort().map(f=>[f.slice(0,-12),'data/navies/'+f])]){
  const own=navy==='navy',words=own?ends:{...ends}
  let group,country=own&&'germany',flag=own&&'german1938'
  sources.clear();yards.clear()
  for(const line of lines(file)){
    const [mark,rest]=[line[0],line.slice(2)],c=cells(rest)
    if(mark==='@'){const [key,url,...title]=line.slice(1).split(' ');sources.set(key,[title.join(' '),url]);books.set(navy+'-'+key,sources.get(key));continue}
    if(mark==='%'){yards.set(c[0],c.slice(1));continue}
    if(mark==='>')continue // see `finer`
    if(mark==='!'){[country,flag]=rest.split(' ');continue}
    if(mark==='+'){words[c[0]]=c.slice(1);continue}
    if(mark==='='){const [kind,form,en,de,size,crew,book]=c;group={kind,form,type:[en,de],size:size?size.split(' x ').map(Number):null,crew:crew&&both(crew),book:book.split(' ')[0],end:book.split(' ').at(-1)};if(!steelSize(form)||book.split(' ').some(b=>!sources.has(b)))fail('Check the class '+line);if(!country||!flag)fail('No line with ! before '+line);continue}
    if(line.startsWith('rig ')){group.rig=cells(line.slice(4));continue}
    if(line.startsWith('arms ')){group.w=weapons(line.slice(5),line);continue}
    if(mark==='?'){group.text=c;continue}
    // A ~ before the name: the address without a year belongs to a page outside the ships register, such as a tank.
    const [named,yard,launched,commissioned,fate,older]=cells(line),[name,german]=both(named.replace(/^~/,'')),[link,since]=older?.split(' ')||[],year=launched||commissioned||/took (\d{4})/.exec(fate)?.[1]
    if(yard&&!yards.has(yard)||!year)fail('Cannot read: '+line)
    if(group.w)group.arms??=arms.push({y:+(commissioned||year).slice(0,4),s:sources.get(group.book),w:group.w})-1
    const dated=slug(name)+'-'+(since||year.slice(0,4)),id=named[0]==='~'||used.has(slug(name))||!own&&elder.has(slug(name))?used.has(dated)?dated+'-'+country:dated:slug(name),unused=!commissioned&&/^(never|unfinished)\b/.test(fate),model={model:'battle',kind:group.form,...!unused&&{flag,...flag==='white'&&{jack:'jack'}}}
    const rows=[],row=(date,text,book)=>{if(date)rows.push([date,...text,navy+'-'+book])},see=[...new Set([group.book,group.end])].map(b=>sources.get(b)),steps=[]
    if(launched)row(launched,common.launch,own&&/^U \d/.test(name)?'np':group.book)
    if(commissioned)row(commissioned,common.commission,own&&/^U \d/.test(name)?'np':group.book)
    const step=(code,date,book,more=['',''])=>{const text=words[code]||fail('No such end: '+code+' in '+line);steps.push([text,date]);if(!/^(never|unfinished)$/.test(code))row(date,text.map((t,i)=>t+more[i]),book)}
    for(const part of fate?fate.split(', '):[]){const [code,date]=part.split(' ');if(code!=='unk')step(code,date,group.end)}
    const end=own&&lost.get(name)
    if(end){
      lost.delete(name)
      const [date,code,by,where,dead,commander,later]=end,who=both(by||''),place=both(where||''),n=+dead||0
      step(code,date,date==='1945-05'&&!commander?'hw':code==='surr'?'surr':'fates'+date.slice(0,4),[0,1].map(i=>(who[i]?': '+who[i]:'')+(place[i]?', '+place[i]:'')+(n?`. ${n} ${i?n===1?'Toter':'Tote':'dead'}`:'')+(commander?`. ${['Commander','Kommandant'][i]} ${commander}`:'')))
      if(by||/°/.test(where))see.push(sources.get('hw'))
      if(later)step(later,'1945-11..1946-02','hw')
    }
    const told=steps.map(([text,date])=>text.map((t,i)=>t+(date&&!date.includes('..')?', '+say(date,i):''))),first=steps.find(([text])=>text!==ends.took&&text!==ends.unfinished),taken=steps.find(([text])=>text===ends.took),y=+(since||(commissioned||taken?.[1]||year).slice(0,4)),z=own?Math.min(1945,+(first?.[1]||'1945').slice(0,4)):+(first?.[1]||'').slice(0,4)
    // What all ships of a class share stands once, see `classes` in src/shipRegister.js.
    // Ships that never came into service never flew the ensign and form a class of their own.
    const as=unused?'idle':'as'
    group[as]??=classes.push({type:group.type,kind:group.text,arms:group.arms,steel:true,...approximate.has(group.form)&&{typical:1},...group.size&&{size:group.size},...group.crew&&{crew:group.crew},rig:group.rig,model})-1
    add(id,{n:[name,german],c:country,k:group.kind,y,z:z>y&&z,b:/\bunfinished\b/.test(fate)?1:/^(building|trials)\b/.test(fate)?3:0,p:pictureOf(model)},{built:[launched?+launched.slice(0,4):'',...yard?yards.get(yard):[]],fate:told.length&&[0,1].map(i=>told.map(t=>t[i]).join('; ')),see,link})
    details[id].as=group[as]
    if(!own)twice.push([name,country,y,id])
    // A captured ship was taken over or raised before she was commissioned.
    history[id]=taken||steps[0]?.[0]===ends.raised?rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0):rows
  }
  }
  // A ship may stand in one of the files only.
  for(const [name,country,y,id] of twice)for(const h of hand)if(h.key.startsWith('steel:')&&h.country===country&&Math.abs(h.year-y)<4&&slug((h.name||[h.key.slice(6)])[0])===slug(name))fail(`${id} stands in two files`)
  if(lost.size)fail('No such boats: '+[...lost.keys()])
}
// Warships that fought in none of the battles above. They come last, so a ship with the same name keeps its address.
for(const h of hand.filter(h=>h.key.startsWith('steel:'))){
  h.done=true
  const name=h.key.slice(6),id=used.has(slug(name))?slug(name)+'-'+h.year:slug(name),[kind,flag]=h.model,model={model:'battle',kind,flag,...(flag==='white'&&{jack:'jack'})}
  add(id,{n:h.name||[name,name],c:h.country,k:h.kind,y:h.year,b:stateOf(h),p:pictureOf(model)},{...facts(h),steel:true,size:steelSize(kind)||fail('No class '+kind),model,...typeOf(id,kind)})
}
// Warships under sail that fought in none of the battles: model <kind> <hull> <look> <flag> [ports on a side of the lowest deck], - for no hull or flag
for(const h of hand.filter(h=>h.key.startsWith('war:'))){
  h.done=true
  const name=h.key.slice(4),id=used.has(slug(name))?slug(name)+'-'+h.year:slug(name),size=h.size?.map(Number),[kind,hull,look,flag,ports]=h.model,british=['white','oldWhite'].includes(flag)
  if(hull!=='-'&&!modelOf[hull+' '+kind]||!(look in lookOf))fail('No such model: '+h.key)
  const model={model:'battle',kind,look,...(hull!=='-'&&{hull}),...(flag!=='-'&&{flag}),...(british&&{jack:'jack'}),...(size&&!isOared(kind)&&{own:[...size,+ports||0]})}
  add(id,{n:h.name||[name,name],c:h.country,k:h.kind,y:h.year,z:h.last!==h.year&&h.last,g:h.guns&&+h.guns[0],p:pictureOf(model)},{...facts(h),guns:h.guns&&+h.guns[0],model,...typeOf(id)})
}
const idle=[...exact].filter(([,e])=>!exactUsed.has(e)).map(([id])=>id)
if(idle.length)console.warn('Types without a ship:',idle.join(' '))
const open=hand.filter(h=>!h.done)
if(open.length)fail('No such ship: '+open.map(h=>h.key))
for(const id of measured.keys())if(!details[id]?.model?.own)fail('Measurements without a sailing ship: '+id)
const lostFacts=[...known.keys()].filter(id=>!used.has(id))
if(lostFacts.length)console.warn('Facts without a ship:',lostFacts.join(' '))
for(const [id,d] of Object.entries(details))if(d.link){const [kind,to]=d.link.split(/:/);if(kind==='vessel')d.link=to;if(!used.has(d.link))fail(`${id}: no ship ${d.link}`)}
// Dated history, see the first lines of data/ship-history.txt
const cited=[]
const told=new Map
let ship
for(const line of past){
  if(line[0]==='@')continue
  if(line.startsWith('= ')){const [id,book]=line.slice(2).split(' ');if(!used.has(id)||told.has(id)||!books.has(book))fail('Check the history of '+line);told.set(id,ship={book,rows:[]});continue}
  const c=cells(line),[,word,more]=/^@(\S+) ?(.*)$/.exec(c[1])||[],text=word?(common[word]||fail('No such word: '+line)).map(w=>w+(more?(/-at$/.test(word)||w.endsWith(':')?' ':', ')+more:'')):c.slice(1,3),book=c[word?2:3]||ship.book
  if(!/^\d{4}(-\d\d){0,2}(\.\.\d{4}(-\d\d){0,2})?$/.test(c[0])||!text[1]||!books.has(book)||ship.rows.at(-1)?.[0].slice(0,4)>c[0].slice(0,4))fail('Cannot read or out of order: '+line)
  ship.rows.push([c[0],...text,book])
}
for(const [id,{rows}] of told)history[id]=history[id]?[...history[id].filter(r=>!rows.some(o=>o[0]===r[0])),...rows].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0):rows
for(const row of Object.values(history).flat()){if(!cited.includes(row[3]))cited.push(row[3]);row[3]=cited.indexOf(row[3])}
const events=[],onMap={},eventShips={},eventModels={},tied={}
// The events and themes of the atlas to which a ship belongs, see the first lines of data/ship-atlas.txt
{
  const {count,pages}=JSON.parse(fs.readFileSync(new URL('../public/history/manifest.json',import.meta.url))),rows=pages.flatMap((_,i)=>JSON.parse(fs.readFileSync(new URL(`../public/history/index-${i}.json`,import.meta.url))))
  if(rows.length!==count)fail('The events are not complete')
  const byKey=new Map(rows.map(r=>[r[0]+' '+r[9],r])),of=new Map,rules=[]
  /** The numbers of events in the list that the pages of the models share. */
  const told=rows=>rows.sort((a,b)=>a[0]-b[0]).map(r=>{const at=events.findIndex(e=>e[0]===r[0]&&e[1]===r[9]);return at<0?events.push([r[0],r[9],r[10]])-1:at})
  const tie=(id,row)=>{if(!details[id])fail('No such ship: '+id);of.set(id,(of.get(id)||new Set).add(row))}
  for(const line of lines('data/ship-atlas.txt')){
    const [left,right]=cells(line)
    if(line[0]==='*'){const [,kind,country,from,to]=left.split(' ');rules.push([kind,country,+from,+to,right]);continue}
    const row=byKey.get(left)||fail('No such event: '+left)
    for(const id of right.split(' '))tie(id,row)
  }
  const fought=new Map(rows.map(r=>[battleOf(r)?.id,r])),journeys=rows.filter(r=>r[3]==='x')
  for(const [id,r] of fought)if(id&&fleets[id])onMap[id]=[r[0],r[9]]
  for(const s of index){
    const d=details[s.id],marks=new Set
    // Boats lost in the worst month, scuttled at the end or sunk by the British afterwards, by their dated history
    for(const [date,text] of s.k==='submarine'&&history[s.id]||[]){
      if(date.startsWith('1943-05')&&/^(Sunk by|Missing)/.test(text))tie(s.id,byKey.get('1943 Black May: 41 boats lost in a month')||fail('Black May'))
      if(date.startsWith('1945-05')&&/^Scuttled/.test(text))tie(s.id,byKey.get('1945 Regenbogen: 238 boats scuttled')||fail('Regenbogen'))
      if(date==='1945-11..1946-02')tie(s.id,byKey.get('1945 Operation Deadlight')||fail('Deadlight'))
    }
    const mine=[...of.get(s.id)||[]],battles=(d.battles||[]).map(([id])=>fought.get(id)).filter(Boolean)
    const voyages=(d.voyages||[]).map(([,year,,,en])=>journeys.find(r=>r[0]===year&&(r[9]===en||r[9].endsWith(' · '+en)))).filter(Boolean)
    for(const r of new Set([...mine,...battles,...voyages])){
      const key=r[0]+' '+r[9]
      ;(eventShips[key]??=[]).push([s.id,...s.n])
    }
    for(const [kind,country,from,to,given] of rules)if((kind==='-'||kind===s.k)&&(country==='-'||country===s.c)&&s.y>=from&&s.y<=to)for(const mark of given)marks.add(mark)
    // U and M are Europe and the Mediterranean, the sagas and the marks of inventions say nothing about a ship.
    for(const r of [...mine,...battles,...voyages])for(const mark of r[2])if(!'UM9ŝŷ'.includes(mark))marks.add(mark)
    if(marks.size)s.a=[...marks].join('')
    if(mine.length)d.events=told(mine)
  }
  // Trains, cars, tanks, guns, soldiers, weapons and aircraft: the events of their own files, of data/model-atlas.txt and of their battles in 3D
  const models=new Map([...landModels,...planeModels,...carModels,...trainModels].map(s=>[s.id,s])),more=new Map
  for(const line of lines('data/model-atlas.txt')){
    const [left,right]=cells(line),row=byKey.get(left)||fail('No such event: '+left)
    for(const id of right.split(' ')){if(!models.has(id))fail('No such model: '+id);more.set(id,(more.get(id)||new Set).add(row))}
  }
  for(const s of models.values()){
    const own=(s.land.events||[]).map(e=>byKey.get(e)||fail(`No such event of ${s.id}: ${e}`)),mine=[...more.get(s.id)||[]].filter(r=>!own.includes(r))
    for(const r of new Set([...own,...mine,...(s.land.battles||[]).map(id=>fought.get(id)).filter(Boolean)]))(eventModels[r[0]+' '+r[9]]??=[]).push([s.id,...s.n,s.picture||landPicture(s.id)])
    if(mine.length)tied[s.id]=told(mine)
  }
  console.log(models.size,'other models,',new Set(Object.values(eventModels).flat().map(m=>m[0])).size,'of them with an event')
  console.log(index.filter(s=>s.a).length,'ships with a theme,',index.filter(s=>details[s.id].events).length,'with events')
}
index.sort((a,b)=>a.y-b.y||a.id.localeCompare(b.id,'en',{numeric:true}))
fs.mkdirSync(new URL('../public/ships/',import.meta.url),{recursive:true})
const write=(name,data)=>fs.writeFileSync(new URL('../public/ships/'+name,import.meta.url),JSON.stringify(data))
write('../history/event-ships.json',eventShips)
write('../history/event-models.json',eventModels)
write('index.json',index);write('details.json',{ships:details,classes,battles:fleets,arms,events,onMap,tied});write('history.json',{sources:cited.map(b=>books.get(b)),ships:history});write('models.json',Object.fromEntries([...pictures].sort()))
console.log(`${index.length} ships, ${index.filter(s=>s.t).length} of them types, ${pictures.size} models, ${Object.keys(history).length} with a dated history`)
if(process.argv.includes('--list'))for(const s of ships)if(s.seen.length>1||process.argv.includes('--all'))console.log(s.id,s.country,s.power,s.seen.map(x=>x[0]+':'+x[2]).join(' '))
