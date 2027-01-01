import {links,sectionOf} from './links.js'

// The same addresses open from a tour, the library or an external link.
export const tours=[
  {name:['Into the Arctic','In die Arktis'],steps:[
    ['#ships?special=framdrift','Fram · 1892','Fram · 1892','ships/models/framdrift','Follow the curve of the hull. The rounded sides helped the ice lift the ship.','Folgen Sie der Rumpfkurve. Die runden Seiten halfen dem Eis, das Schiff anzuheben.'],
    ['#forster?route=fram','The polar drift','Die Polardrift','ships/models/fram','Trace the drift of Fram from 1893 to 1896.','Verfolgen Sie die Drift der Fram von 1893 bis 1896.'],
    ['#ships?ship=maud','Maud','Maud','ships/models/maud','Compare the shape of another Norwegian polar vessel.','Vergleichen Sie die Form eines weiteren norwegischen Polarschiffs.']],
   question:['What did the curved sides of Fram help her do?','Wozu dienten die runden Seiten der Fram?'],
   answers:[['Rise under ice pressure','Bei Eisdruck aufsteigen'],['Dive below the ice','Unter das Eis tauchen'],['Carry a larger sail','Mehr Segel tragen']],correct:0},
  {name:['From steam to combustion','Vom Dampf zur Verbrennung'],steps:[
    ['#history?specials=hero.webp','Hero’s steam sphere','Herons Dampfkugel','inventions/models/machine-hero','Watch how escaping steam turns the sphere.','Beobachten Sie, wie ausströmender Dampf die Kugel dreht.'],
    ['#history?inventions=1807%20Pyr%C3%A9olophore','Pyréolophore · 1807','Pyréolophore · 1807','inventions/models/machine-pyreolophore','Look for the bellows and compare the engine with its drawing.','Suchen Sie den Blasebalg und vergleichen Sie den Motor mit seiner Zeichnung.'],
    ['#history?specials=diesel-1897.webp','Diesel · 1897','Diesel · 1897','inventions/models/machine-diesel-1897','Inspect the cylinder and the flywheel.','Betrachten Sie den Zylinder und das Schwungrad.']],
   question:['Which machine used jets of steam to turn a sphere?','Welche Maschine drehte eine Kugel mit Dampfstrahlen?'],
   answers:[['Diesel','Dieselmotor'],['Pyréolophore','Pyréolophore'],['Hero’s engine','Herons Dampfkugel']],correct:2},
  {name:['Two French battleships','Zwei französische Schlachtschiffe'],steps:[
    ['#ships?ship=richelieu','Richelieu · 1940','Richelieu · 1940','ships/models/richelieu-french','Find the two forward turrets, then the staggered aircraft catapults at the stern.','Suchen Sie die beiden vorderen Türme und die versetzten Katapulte am Heck.'],
    ['#ships?ship=jean-bart-1949','Jean Bart · 1955','Jean Bart · 1955','ships/models/jeanbart-french','Examine the radar and the anti-aircraft mounts of the completed ship.','Betrachten Sie Radar und Flugabwehr des fertiggestellten Schiffs.'],
    ['#compare?a=richelieu&b=jean-bart-1949','Compare the batteries','Bewaffnung vergleichen','ships/models/richelieu-french','Select the 380 mm guns. Compare their position and number.','Wählen Sie die 38-cm-Geschütze und vergleichen Sie Lage und Anzahl.']],
   question:['Where are the main batteries on both ships?','Wo liegt bei beiden Schiffen die Hauptartillerie?'],
   answers:[['At the stern','Am Heck'],['Forward of the bridge','Vor der Brücke'],['Amidships','Mittschiffs']],correct:1}
]
export const exhibits=new Map(tours.flatMap(tour=>tour.steps.map(step=>[step[0],step])))
export function mergeShelves(...records){
  const merged=new Map()
  for(const rows of records)for(const row of rows){
    if(!row||typeof row.id!=='string'||!Number.isFinite(row.time))continue
    const old=merged.get(row.id)
    if(!old||row.time>old.time||row.time===old.time&&JSON.stringify(row)>JSON.stringify(old))merged.set(row.id,row)
  }
  return [...merged.values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id))
}
// Shared URLs include only public exhibit routes. No notes, drawings or local titles.
export function shareAddress(rows){
  const routes=rows.map(r=>r.link)
  return 'https://orbiseum.com/#start?collection='+encodeURIComponent(JSON.stringify(routes))
}
export function readRoutes(text,valid){
  try{
    if(!text||text.length>16000)return []
    const routes=JSON.parse(text)
    if(!Array.isArray(routes)||routes.length>100)return []
    return [...new Set(routes.filter(x=>typeof x==='string'&&x.length<=512&&/^#[a-z0-9-]+(?:\?[^<>"'\x00-\x1f]*)?$/i.test(x)&&valid(x)))]
  }catch{return []}
}

const params=link=>new URLSearchParams(link.split('?')[1]||'')
const without=(link,...names)=>{
  const [path,query='']=link.split('?'),rest=query.split('&').filter(part=>part&&!names.includes(part.split('=')[0]))
  return rest.length?path+'?'+rest.join('&'):path
}
/** What a favourite stands for: the story and not its step, the castle and not its year. */
export const subject=link=>without(link,'step','moment','year','at','eye')
/**
 * The pages opened last, the newest first. A page that changed only its step, years or place on the map takes its own place again.
 * The front page of a section says nothing once something in it was opened.
 */
export function remembered(list,link,most=12){
  // A battle is the same on its plan and in its landscape.
  const key=v=>sectionOf(v)==='battles'?v.split('?')[0].replace(/-3d$/,''):without(subject(v),'years'),front=v=>links[sectionOf(v)]===without(v,'visited')
  const rest=link?[link,...list.filter(v=>key(v)!==key(link))]:list
  return rest.filter((v,i)=>!front(v)||!rest.some((w,k)=>k!==i&&sectionOf(w)===sectionOf(v))).slice(0,most)
}
/** The entry of a list that a link opens: the one that shares the most of its address. It fits whole when nothing is left over. */
export function bestMatch(link,entries){
  const path=v=>v.split('?')[0].replace(/-3d$/,''),own=params(subject(link))
  let best=null,most=-1
  for(const entry of entries){
    if(path(entry.to)!==path(link))continue
    const asked=[...params(entry.to)].filter(([k])=>k!=='found')
    if(asked.length>most&&asked.every(([k,v])=>own.get(k)===v)){best=entry;most=asked.length}
  }
  return best&&{entry:best,whole:most===[...own.keys()].filter(k=>k!=='years').length}
}
