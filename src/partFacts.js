import {bodyOf,partWords} from './partWords.js'
import {gunBand,gunWords} from './shipGuns.js'
import {ordnance,ordnanceOf} from './land/ordnance.js'
import {landFacts} from './land/register.js'
import {airFacts} from './airRegister.js'
import {carFacts} from './cars/data.js'
import {trainFacts} from './trains/data.js'

// What is known about one part of a model of src/compareData.js. Register facts and measurements from the highlighted model are labelled separately.
const stored={tubes:'torpedo',torpedo:'torpedo',bomb:'bomb',charges:'mine',mines:'mine',rocket:'rocket',rockets:'rocket',missiles:'rocket'}
// Which facts of the register belong to which part or family of parts.
const wanted={
  tank:{gun:['guns'],armour:['armour'],body:['armour','t'],drive:['hp','kmh'],crew:['crew']},
  cannon:{gun:['shot','mm','barrel','kg','range','rate'],carriage:['t','crew','horses'],trail:['t'],wheel:['wheel']},
  unit:{gun:['arms'],armour:['arms'],body:['load']},
  plane:{gun:['arms'],torpedo:['bombs','arms'],drive:['engine','speed'],wing:['span'],crew:['crew','seats'],fuselage:['length','built']},
  airship:{gun:['arms'],drive:['engine','speed'],envelope:['gas','length','wide'],crew:['aboard']},
  car:{drive:['engine','hp','kmh'],bodywork:['by','kg']},
  train:{drivewheel:['axles','wheel'],wheel:['axles'],bogie:['axles'],drive:['power','kw','kmh'],frame:['t'],rails:['gauge']},
  ordnance:{casing:['long','wide','mass','charge','part','force'],drive:['knots','runs','kmh','range'],torpedo:['mass','charge']}
}
const only=(facts,keys)=>({facts:Object.fromEntries(keys.filter(k=>facts[k]!==undefined).map(k=>[k,facts[k]]))})

// Calibres in cm of the light guns that the British named by the weight of the shot
const pounders={1:3.7,2:4,3:4.7,6:5.7,12:7.6,14:7.6}
/** The guns of a ship that a part can belong to: for a gun of steel those of the nearest calibre, for cannon all of them. */
export function armsOf(list,kind,{cm,barrels,bore}={}){
  if(kind==='tubes')return list.filter(w=>/ tt$/.test(w))
  if(kind==='ram')return list.filter(w=>w==='ram')
  if(kind==='mines')return list.filter(w=>/ mines$/.test(w))
  if(partWords[kind].family==='air')return list.filter(w=>/ planes$/.test(w))
  if(partWords[kind].family!=='gun')return []
  const guns=list.map(w=>({w,...gunBand(w)})).filter(g=>g.scale),shot=guns.filter(g=>g.scale==='shot')
  if(['cannon','gunport'].includes(kind)&&shot.length)return shot.map(g=>g.w)
  if(!cm)return kind==='mg'?[]:guns.map(g=>g.w)
  // Guns of 2 cm have barrels of 3 cm in the models, so that they can be seen.
  if(!bore&&cm>2&&cm<3)cm=2
  // The barrels of the models are thicker or thinner than the calibre, so the nearest one counts, if it is near enough. A turret looks for the guns in turrets first.
  const off=g=>Math.abs(Math.log((g.scale==='steel'?g.value:pounders[g.value]||1e3)/cm))
  const far=g=>off(g)+(/\dt\d/.test(g.w)===(kind==='turret'||barrels>1)?0:.15)-(barrels&&new RegExp(`t${barrels}\\b`).test(g.w)||kind==='casemate'&&/ c$/.test(g.w)?.08:0)
  const best=guns.sort((a,b)=>far(a)-far(b))[0]
  return best&&off(best)<(bore?.035:.5)?[best.w]:[]
}
/** Rows of a name and a text, and links to the shells, torpedoes and bombs: {rows,links:[[name,address]]}. */
export function partFacts(entry,mark,t,number){
  const kind=mark?.kind||bodyOf(entry),{family}=partWords[kind],rows=[],links=[]
  const link=o=>o.id!==entry.id&&links.length<4&&links.push([o.n,'#ships?ship='+o.id])
  if(entry.ship){
    const {arms,rig,crew}=entry.ship,list=arms?.w||[],mine=armsOf(list,kind,mark)
    if(family==='gun'&&!mark?.cm&&mine.length>1&&!['cannon','gunport'].includes(kind))rows.push(['',t('All guns of the ship:','Alle Geschütze des Schiffs:')])
    for(const w of mine){
      const [n,what,where]=gunWords(w,t,number),{value,scale}=gunBand(w)||{}
      rows.push(['',[n&&(/^\d+$/.test(n)?number(+n)+' ×':n),what+(where?', '+where:'')].filter(Boolean).join(' ')])
      if(scale==='steel')ordnance.filter(o=>o.facts.mm&&Math.abs(o.facts.mm/value/10-1)<.03&&ordnanceOf(entry.ship,[w],entry.ship.type).includes(o)).forEach(link)
    }
    if(mark?.bore){
      const size=number(mark.bore)+' mm'
      rows.push([t('Model mount','Modelllafette'),[mark.weapon,number(mark.barrels)+' × '+size].filter(Boolean).join(' · ')])
      if(mark.mounts)rows.push([t('Mounts shown on model','Lafetten am Modell'),number(mark.mounts)])
    }else if(mark?.barrels&&family==='gun'){
      rows.push([t('Barrels per mount','Rohre je Lafette'),number(mark.barrels)])
    }
    const box=mark?.extent
    if(box&&kind!=='hull'){
      const {x,z,l,w,h}=box
      if(entry.size.l){
        const along=x/entry.size.l
        const place=l>.45*entry.size.l?t('Along the deck','Entlang des Decks'):along>.16?t('Forward','Vorschiff'):along<-.16?t('Aft','Achterschiff'):t('Amidships','Mittschiffs')
        const side=Math.abs(z)>w/2+.05?(z>0?t('starboard','Steuerbord'):t('port','Backbord')):''
        rows.push([mark.mounts>1?t('Mount location','Position der Lafette'):t('On the model','Am Modell'),[place,side].filter(Boolean).join(', ')])
      }
      const longest=Math.max(l,w,h)
      if(longest>=.1)rows.push([mark.mounts>1?t('One mount (L × W × H)','Eine Lafette (L × B × H)'):t('Highlighted area (L × W × H)','Markierter Bereich (L × B × H)'),[l,w,h].map(d=>d<.01?'<'+number(.01):number(d)).join(' × ')+' m'])
    }
    if(mine.length&&['cannon','gunport'].includes(kind))ordnanceOf(entry.ship,list,entry.ship.type).filter(o=>o.k==='shell').forEach(link)
    if(stored[kind])ordnanceOf(entry.ship,list,entry.ship.type).filter(o=>o.k===stored[kind]).forEach(link)
    // Some ships have no list of their guns, but a sentence about them.
    if(family==='gun'&&!list.length&&rig){
      const about=rig.map(s=>s.split(/(?<=[^\d]{2})\. /).filter(p=>/gun|Geschütz|Kanone/i.test(p)).join('. ')),cm=+/([\d.]+) cm guns/.exec(about[0])?.[1]
      if(about[0]){
        rows.push(['',t(...about)])
        if(cm&&mark.cm&&Math.abs(Math.log(cm/mark.cm))<.2)ordnance.filter(o=>Math.abs(o.facts.mm/cm/10-1)<.03&&ordnanceOf(entry.ship,[`?x${cm}cm`],entry.ship.type).includes(o)).forEach(link)
      }
    }
    if(kind==='missiles'&&rig){
      const about=rig.map(s=>s.split('. ').filter(p=>/missile|torpedoes|Rakete|Marschflugkörper|Atomtorpedo|Tomahawk/.test(p)).join('. '))
      if(about[0])rows.push(['',t(...about)])
    }
    if(family==='drive'&&rig)rows.push([t('Drive','Antrieb'),t(...rig)])
    if(['bridge','crew','hammocks'].includes(kind)&&crew)rows.push([t('Crew','Besatzung'),t(...crew)])
    if(kind==='hull'&&entry.size.l)rows.push([t('Length','Länge'),number(entry.size.l)+' m'])
    if(kind==='hull'&&entry.size.w)rows.push([t('Width','Breite'),number(entry.size.w)+' m'])
  }else if(entry.land){
    const {facts}=entry.land,group=entry.model.air?entry.kind==='airship'?'airship':'plane':entry.model.car?'car':entry.model.train?'train':['tank','cannon'].includes(entry.kind)?entry.kind:entry.group==='ordnance'?'ordnance':'unit'
    const keys=wanted[group][kind]||wanted[group][family]||[],made=(entry.model.air?airFacts:entry.model.car?carFacts:entry.model.train?trainFacts:landFacts)(only(facts,keys),t,number)
    // A train without a gauge in its facts runs on the standard one, which only the rails need to tell.
    rows.push(...made.filter(([name])=>group!=='train'||keys.includes('gauge')||name!==t('Gauge','Spurweite')))
    if(['gun','torpedo'].includes(family)&&group!=='ordnance')ordnanceOf({id:entry.id,k:entry.kind,land:true}).filter(o=>stored[kind]?o.k===stored[kind]:family==='torpedo'||o.k==='shell'||group==='cannon').forEach(link)
  }
  return {rows,links}
}
/** The part of another model that does the same work: the same kind, else one of the family. kinds are those of the other model. */
export function twinOf(kind,kinds,body){
  if(kinds.includes(kind))return kind
  const {family}=partWords[kind],order=Object.keys(partWords)
  if(family==='body')return body
  return ['gear','mast','see'].includes(family)?undefined:order.find(k=>partWords[k].family===family&&kinds.includes(k))
}
