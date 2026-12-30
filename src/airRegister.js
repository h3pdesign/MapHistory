import {craft,craftPicture,crewOf} from './aviationData.js'
import {planePicture,planes} from './planeData.js'
import {warPlanePicture,warPlanes} from './warPlaneData.js'
import {navalPlanes} from './modelsData.js'
import {drawings,navalFacts,otherVersion,poster} from './navalPlaneData.js'
import {airEvents} from './airEvents.js'
import {morePlanes} from './planes/more/data.js'
import {modelDrawings,otherModel} from './planes/drawings.js'

// Aircraft and airships for the register (src/shipRegister.js), in the shape of landModels in src/land/register.js. Texts and figures stay where their
// themes have them; only the aircraft of the sea battles have theirs in src/navalPlaneData.js. An id is that of the theme with air- before it.
const lands={wright:'usa',bis14:'france',voisin:'france',bleriot:'france',taube:'austria',triad:'usa',benoist:'usa',muromets:'russia',breguet14:'france',goliath:'france',f3:'netherlands',f7:'netherlands',ford:'usa',vimy:'britain',spirit:'usa',moth:'britain',electra:'usa',vega:'usa',late28:'france',hp42:'britain',b247:'usa',rapide:'britain',s42:'usa',m130:'usa',dc3:'usa',d338:'france',empire:'britain',b314:'usa',
  lilienthal:'germany',f13:'germany',wal:'germany',bremen:'germany',dox:'germany',g38:'germany',ju52:'germany',fw200:'germany'}
const kindOf={P:'pioneer',R:'record',L:'airliner',S:'airliner'},sides={B:'britain',A:'usa',D:'germany'}
// First years in service that src/planeData.js does not give, from general knowledge.
const since={bf109:1942,ju88:1939,he111:1937}
const plain=['The shape is simplified. Paint and marks show a typical aircraft of the type.','Die Form ist vereinfacht. Anstrich und Zeichen zeigen ein typisches Flugzeug des Musters.']
const drawn=['This aircraft was never finished. The model shows what was planned, with length and span after the sources where they give them; the rest of its form, paint and marks are estimated.','Dieses Flugzeug wurde nie fertig. Das Modell zeigt, was geplant war, mit Länge und Spannweite nach den Quellen, soweit sie Angaben machen; die übrige Form, Anstrich und Zeichen sind geschätzt.']
const early=['Length and span follow the sources where they give them, other measures were read from drawings and photographs by eye. '+plain[0],'Länge und Spannweite folgen den Quellen, soweit sie Angaben machen, andere Maße sind nach Zeichnungen und Fotos geschätzt. '+plain[1]]
const crosses=[' The swastikas that German aircraft carried from 1935 are left out.',' Die Hakenkreuze, die deutsche Flugzeuge ab 1935 trugen, fehlen.']
const naval=['This is the small model that flies in the sea battle, with length and span of the type and few details. '+plain[0],'Das ist das kleine Modell, das in der Seeschlacht fliegt, mit Länge und Spannweite des Musters und wenigen Einzelheiten. '+plain[1]]
const measured=[['The outline is measured on a drawing of the U.S. Navy from the war (see the sources), which shows the type from three sides. Cockpit, engine and small parts are added after general knowledge of the type and simplified. Paint, letters and numbers show a typical aircraft, not a certain one.','Der Umriss ist nach einer Zeichnung der US-Marine aus dem Krieg gemessen (siehe Quellen), die das Muster von drei Seiten zeigt. Cockpit, Motor und kleine Teile sind nach allgemeiner Kenntnis des Musters ergänzt und vereinfacht. Anstrich, Buchstaben und Nummern zeigen ein typisches Flugzeug, kein bestimmtes.'],
  ['Length and span follow the sources. No free drawing of the type from all sides was found, so its outline follows general knowledge of the type. Paint, letters and numbers show a typical aircraft, not a certain one.','Länge und Spannweite folgen den Quellen. Eine freie Zeichnung des Musters von allen Seiten fand sich nicht, der Umriss folgt daher allgemeiner Kenntnis des Musters. Anstrich, Buchstaben und Nummern zeigen ein typisches Flugzeug, kein bestimmtes.'],
  ['The outline is measured on a drawing of the U.S. Navy from the war (see the sources) that shows another version of the type. Wings and details are adjusted to this one after general knowledge. Cockpit, engine and small parts are simplified. Paint, letters and numbers show a typical aircraft, not a certain one.','Der Umriss ist nach einer Zeichnung der US-Marine aus dem Krieg gemessen (siehe Quellen), die eine andere Ausführung zeigt. Flügel und Einzelheiten sind nach allgemeiner Kenntnis an diese angepasst. Cockpit, Motor und kleine Teile sind vereinfacht. Anstrich, Buchstaben und Nummern zeigen ein typisches Flugzeug, kein bestimmtes.']]
const war=['Length and span follow the sources, all other measures general knowledge of the type and the eye. '+plain[0],'Länge und Spannweite folgen den Quellen, alle anderen Maße allgemeiner Kenntnis des Musters und dem Augenmaß. '+plain[1]]
const ships=['The model follows the published length and diameter and photographs. Small parts are simplified.','Das Modell folgt der veröffentlichten Länge, dem Durchmesser und Fotos. Kleine Teile sind vereinfacht.']
const later=[' It is the night fighter Ju 88 G with radial engines; engines and guns in the table are those of an earlier version.',' Es ist der Nachtjäger Ju 88 G mit Sternmotoren; Motoren und Bewaffnung in der Tabelle sind die einer früheren Ausführung.']
const shape=(id,plain)=>id in modelDrawings?measured[otherModel.includes(id)?2:modelDrawings[id]?0:1].map((s,i)=>id==='ju88'?s+later[i]:s):plain,withDrawing=p=>named(modelDrawings[p.id]?[...p.links,modelDrawings[p.id]]:p.links)
const german=(look,c,year)=>c==='germany'&&year>1934?look.map((s,i)=>s+crosses[i]):look
const known=events=>({events,german:Object.fromEntries((events||[]).map(e=>[e,airEvents[e]]))})
const named=list=>list.map(([name,url])=>[[name].flat(),url])

// How sure the look is: only an outline measured on a drawing of the type itself counts as measured.
const sureOf=look=>({0:'measured',2:'reconstructed'})[measured.findIndex(m=>look[0].startsWith(m[0]))]||'estimated'
/** The aircraft of the early aviation, of the First World War, of the bombing war and of the sea battles. */
export const planeModels=[
  ...craft.map(p=>({id:'air-'+p.id,n:[p.name,p.german||p.name],c:lands[p.id],k:kindOf[p.group],y:p.year,a:'ă',type:p.role,picture:craftPicture(p.id),
    land:{air:true,facts:p,text:p.text,...known(p.event&&[p.event]),sources:withDrawing(p),look:german(shape(p.id,early),lands[p.id],p.year),
      links:[...crewOf(p.id).map(f=>[[f.name,f.german||f.name],'#history?area=ă&aviation='+f.id]),p.trip&&[['Follow the flight stop by stop','Den Flug Station für Station verfolgen'],'#forster?route='+p.trip],[['Page in Early aviation','Seite in der Frühen Luftfahrt'],'#history?area=ă&aviation='+p.id]].filter(Boolean)}})),
  ...warPlanes.map(p=>({id:'air-'+p.id,n:[p.name,p.name],c:sides[p.side],k:p.kind,y:p.since,a:'1',type:p.role,picture:warPlanePicture(p.id),
    land:{air:true,facts:p,text:p.text,...known(p.events),sources:named(p.links),look:war,links:[]}})),
  ...planes.map(p=>({id:'air-'+p.id,n:[p.name,p.name],c:sides[p.side],k:/ighter|Jet/.test(p.role[0])?'fighter':'bomber',y:p.since||since[p.id],a:'ĉ2',type:p.role,picture:planePicture(p.id),
    land:{air:true,facts:p,text:p.text,sources:withDrawing(p),look:german(shape(p.id,plain),sides[p.side],p.since||since[p.id]),links:[[['In the bombing of Germany','Im Bombenkrieg über Deutschland'],'#history?area=ĉ&raids='+p.id]]}})),
  ...morePlanes.map(p=>({id:'air-'+p.id,n:[p.name].flat().length>1?p.name:[p.name,p.name],c:p.c,k:p.kind,y:p.since,a:p.a||'2',type:p.role,picture:`./models/plane-${p.id}.webp`,
    land:{air:true,facts:p,text:p.text,sources:named(p.poster?[...p.links,poster(p.name,p.poster)]:p.links),look:german(p.b?drawn:measured[p.poster?p.other?2:0:1],p.c,p.since),links:[]}})),
  ...navalPlanes.map(([id,name,type,c])=>{const f=navalFacts[id];return {id:'air-'+id,n:[name[0],name[0]],c,k:type[0]==='Fighter'?'fighter':'naval',y:f.since,a:f.since<1930?'1n':'2n',type,picture:`./models/plane-${id}.webp`,
    land:{air:true,facts:f,text:f.text,battles:f.battles,...known(f.events),sources:named(drawings[id]?[...f.see,drawings[id]]:f.see),look:german(id in drawings?measured[otherVersion.includes(id)?2:drawings[id]?0:1]:naval,c,f.since),links:[]}}})
].map(p=>({...p,s:true,l:p.land.facts.length,b:p.land.facts.b}))
for(const {land} of planeModels)land.sure=sureOf(land.look)
/** What the pages of aircraft outside the register need for the mark of certainty.js. */
export const planeSure=id=>{const {sure,look}=planeModels.find(p=>p.id==='air-'+id).land;return ['model',sure,look]}
/** The airships of public/zeppelins/zeppelins.json. */
export const airshipModels=({ships:list,flights})=>list.map(s=>({id:'air-'+s.id,n:s.n[0]===s.no||s.n[0].endsWith(s.no)?s.n:s.n.map(n=>`${n} (${s.no})`),c:s.c||'germany',k:'airship',y:+s.a.slice(0,4),z:+(s.z||'').slice(0,4)||undefined,a:s.g==='war'?'ž1':'ž',s:true,l:s.size[0],type:s.t,picture:`./zeppelins/ships/${s.id}.webp`,
  land:{air:true,facts:{length:s.size[0],wide:s.size[1],gas:s.size[2],engine:s.engines,speed:s.v,aboard:s.people},text:s.p,sources:named([s.src,...s.more||[]]),look:german(ships,s.c||'germany',+s.a.slice(0,4)),
    links:[...flights.filter(f=>f.ship===s.id).map(f=>[f.n,'#zeppelins?flight='+f.id]),[['Life story','Lebenslauf'],'#zeppelins?ship='+s.id]]}}))

/** The facts as rows of a name and a text. t picks the language, number writes a number in it. */
export function airFacts({facts:f},t,number){
  const say=(v,unit='')=>v&&(Array.isArray(v)?t(...v):(typeof v==='number'?number(v):v)+unit),about=(v,unit)=>v>0&&t('about ','etwa ')+number(v)+unit
  return [
    [t('Wing span','Spannweite'),say(f.span,' m')],[t('Length','Länge'),say(f.length,' m')],[t('Diameter','Durchmesser'),say(f.wide,' m')],[t('Gas','Gas'),say(f.gas,' m³')],[t('On board','An Bord'),say(f.aboard)],[t('Crew','Besatzung'),say(f.crew)],[t('Passengers','Fahrgäste'),f.seats&&(f.seats>1?t('up to ','bis '):'')+number(f.seats)],
    [t('Engines','Motoren'),say(f.engine)],[t('Arms','Bewaffnung'),say(f.arms)],[t('Bombs','Bomben'),f.bombs&&t('up to ','bis ')+number(f.bombs)+' kg'],[t('Top speed','Höchstgeschwindigkeit'),about(f.speed,' km/h')],[t('Range','Reichweite'),about(+f.range,' km')],[t('Built','Gebaut'),say(f.built)]
  ].filter(row=>row[1])
}
