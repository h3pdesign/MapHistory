import {units} from './units.js'
import {battleUnits} from './battleUnits.js'
import {battlesOf} from '../battles/unitModels.js'
import {tanks,cannons} from './arms.js'
import {earlyTankFacts} from './earlyTankFacts.js'
import {sdkfzFacts} from './sdkfzFacts.js'
import {warTankFacts} from './warTankFacts.js'
import {moreTankFacts} from './moreTankFacts.js'
import {moreGuns} from './moreGuns.js'
import {wonderGun,wonderSources,wonderTanks} from './wonderFacts.js'
import {ordnance} from './ordnance.js'
import {sources} from './sources.js'
import {eventNames} from './eventNames.js'

export const landPicture=id=>`./army/models/${id}.webp`
/** Tanks, field guns, units and ordnance in the shape of public/ships/index.json, for the register and the overview of all models. land holds the rest of their page. */
export const landModels=[...[...tanks,...earlyTankFacts,...sdkfzFacts,...warTankFacts,...moreTankFacts,...wonderTanks].sort((a,b)=>a.y-b.y),...[...cannons,...moreGuns,wonderGun].sort((a,b)=>a.y-b.y),...units,...battleUnits].map(x=>({id:x.id,n:x.n,c:x.c,k:x.k,y:x.y,z:x.z,a:x.a,b:x.b,s:true,l:x.k==='tank'?x.facts.size?.[0]:undefined,type:x.type||x.facts.role||['Field gun','Feldgeschütz'],
  land:{facts:x.facts,text:x.text,look:x.look,events:x.events,battles:[...new Set([...x.battles||[],...battlesOf[x.id]||[]])],sources:x.see.map(key=>sources[key]||wonderSources[key]),german:Object.fromEntries((x.events||[]).map(e=>[e,eventNames[e]]))}}))
  .concat(ordnance.map(({facts,text,see,look,on,links,...s})=>({...s,z:undefined,s:true,l:[facts.long].flat()[0]&&parseFloat([facts.long].flat()[0]),land:{facts,text,sources:see,german:{},look,links}})))

/** The facts as rows of a name and a text. t picks the language, number writes a number in it. */
export function landFacts({facts:f},t,number){
  // In a text the unit stands after each number, but only once in a span and not after degrees.
  const say=(v,unit='')=>v===undefined?undefined:Array.isArray(v)?t(...v).replace(/\d(?:[\d.,]*\d)?(?![\d°]|[.,]\d| to | bis )/g,n=>n+unit):(typeof v==='number'?number(v):v.replace('.',t('.',',')))+unit
  return [
    [t('Strength','Stärke'),say(f.strength)],[t('Arms','Bewaffnung'),say(f.arms||f.guns)],[t('Load','Gepäck'),say(f.load)],[t('Length','Länge'),say(f.long,' m')],[t('Diameter','Durchmesser'),say(f.wide,' cm')||say(f.across)],[t('Wing span','Spannweite'),say(f.span,' m')],[t('Rate of fire','Feuergeschwindigkeit'),say(f.rate)],
    [t('Shot','Geschoss'),say(f.shot)],[t('Calibre','Kaliber'),say(f.mm,' mm')],[t('Barrel','Rohr'),f.barrel&&[Array.isArray(f.barrel)?say(f.barrel,' m'):t(`${number(f.barrel)} m long`,`${number(f.barrel)} m lang`),f.kg&&say(f.kg,' kg')].filter(Boolean).join(', ')||say(f.kg,' kg')],[t('Wheels','Räder'),f.wheel&&t(`${number(f.wheel)} m high`,`${number(f.wheel)} m hoch`)],
    [t('Size','Größe'),f.size&&(f.size.length<3?t(`${number(f.size[0])} m long`,`${number(f.size[0])} m lang`):t(`${number(f.size[0])} m long, ${number(f.size[1])} m wide, ${number(f.size[2])} m high`,`${number(f.size[0])} m lang, ${number(f.size[1])} m breit, ${number(f.size[2])} m hoch`))],[t('Weight','Gewicht'),say(f.t,' t')],[t('Weight','Gewicht'),say(f.mass,' kg')],[t('Explosive','Sprengstoff'),say(f.charge,' kg')||say(f.part)],[t('Force','Sprengkraft'),say(f.force)],[t('Crew','Besatzung'),say(f.crew)],[t('Horses','Pferde'),say(f.horses)],
    [t('Armour','Panzerung'),say(f.armour,' mm')],[t('Engine','Motor'),say(f.hp,t(' hp',' PS'))],[t('Top speed','Höchstgeschwindigkeit'),say(f.kmh,' km/h')],[t('Speed','Geschwindigkeit'),say(f.knots,t(' knots',' Knoten'))],[t('Dropped from','Abwurfhöhe'),f.height&&t('about ','etwa ')+say(f.height,' m')],[t('Bursts at a depth of','Zündet in einer Tiefe von'),say(f.deep,' m')],[t('Sinks','Sinkt'),f.sinks&&t(`${number(f.sinks)} m a second`,`${number(f.sinks)} m in der Sekunde`)],[t('Range','Reichweite'),say(f.range,f.guns?' km':' m')||say(f.runs)],[t('Built','Gebaut'),say(f.built)]
  ].filter(row=>row[1])
}
