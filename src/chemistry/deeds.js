import {createElement,ArrowRight,Combine} from 'lucide'
import {num} from '../labs/bench.js'
import {button,make,t} from '../biology/parts.js'
import {row} from './wet.js'
import {isGas,signOf} from './react.js'
import {attempt,compoundsOf,makers,rightParts,thing,tooFew} from './try.js'
import {colourOf,gasColour} from './vessel.js'
import {degrees,equationOf,low,nameOf} from './words.js'

// What an element does with others, on its page: a row for each partner, worked out by the same rules as the table where things are combined.
const partners=['O','H2O','HCl(aq)','Cl','S','N','H','C']
/** The first temperature at which something happens with a partner, and what: {r, at, helper}, or {r} if nothing does. */
export function firstDeed(sign,partner){
  const ids=[sign,partner],parts=rightParts(ids.map(thing)),go=(celsius,helper=false)=>attempt(ids,{celsius,helper,parts}),cold=go(20)
  if(['reacts','wet'].includes(cold.kind))return {r:cold,at:20}
  if(cold.kind==='guess')return cold.begun?{r:cold,at:20}:{r:cold,at:cold.start.at}
  if(cold.kind==='sleeps'){const r=go(cold.start.at+5);return r.kind==='reacts'?{r,at:cold.start.at}:{r:cold}}
  if(cold.helped!=null){const r=go(cold.helped+5,true);if(r.kind==='reacts')return {r,at:cold.helped,helper:true}}
  if(cold.later<=(partner==='H2O'?1500:3000)){const r=go(cold.later+30);if(r.kind==='reacts')return {r,at:cold.later}}
  return {r:cold}
}
const swatch=s=>{const i=make('i');i.style.background=isGas(s,293)?gasColour(s)||'#dfe8ea':colourOf(s);return i}
export function deedsOf(sign,mix){
  const all=make('div','chemDeedRows'),out=[make('h3','chemHead',t('What it does with others','Was es mit anderen tut')),all]
  if(tooFew(sign))all.append(make('p','',t('There is too little of it to try. Its chemistry is tested atom by atom, or calculated.','Es gibt zu wenig davon, um es zu versuchen. Man prüft seine Chemie Atom für Atom oder berechnet sie.')))
  else for(const partner of partners){
    if(partner===sign||partner==='HCl(aq)'&&!row[sign])continue
    const {r,at,helper}=firstDeed(sign,partner),other=thing(partner)
    const when=at==null?'':at<=20?t('at room temperature','bei Zimmertemperatur'):t('from ','ab ')+degrees(at)+(helper?t(', with a catalyst',', mit Katalysator'):'')
    const what=at==null?(r.missing?t('no measured compound in our tables','keine gemessene Verbindung in unseren Tabellen'):t('no reaction','keine Reaktion')):r.equation?equationOf(r.equation):r.kind==='wet'?r.left?equationOf(r):t('dissolves','löst sich'):r.guess?make('span','mixEquation','→ ',...low(r.guess.formula),t(' (estimated)',' (geschätzt)')):t('reacts in part','reagiert zum Teil')
    const b=button('chemDeed',()=>mix([sign,partner],at>20?Math.min(3000,at+5):undefined),make('span','',make('small','',t('with ','mit ')+(partner==='HCl(aq)'?t('hydrochloric acid','Salzsäure'):t(other.name[0].toLowerCase(),other.name[1]))+(when?', '+when:'')),make('b','',what)),createElement(ArrowRight))
    b.classList.toggle('calm',at==null);all.append(b)
  }
  const list=compoundsOf(sign)
  if(!tooFew(sign))out.push(make('div','chemLinks',button('chemLink chemMixKey',()=>mix([sign]),createElement(Combine),t('Combine it with something else','Mit etwas anderem kombinieren'))))
  if(list.length){
    const chips=make('div','chemCompounds'),more=12,chip=s=>{const b=button('mixChip',()=>mix(makers(s).map(signOf).slice(0,3)),swatch(s),make('span','',make('strong','',...low(s.formula)),make('small','',nameOf(s))));b.title=t(`Heat of formation ${num(s.h??s.hg)} kJ/mol. Put its elements on the table.`,`Bildungswärme ${num(s.h??s.hg)} kJ/mol. Ihre Elemente auf den Tisch legen.`);b.disabled=makers(s).length>3;return b}
    chips.append(...list.slice(0,more).map(chip))
    if(list.length>more){const rest=button('chemLink',()=>{rest.remove();chips.append(...list.slice(more).map(chip))},t(`Show all ${list.length}`,`Alle ${list.length} zeigen`));chips.append(rest)}
    out.push(make('h3','chemHead',t('Its compounds','Seine Verbindungen')),make('p','chemMild',t('Those whose energies our tables hold, simple ones first. Tap one to put its elements on the table.','Die, deren Energien unsere Tabellen enthalten, einfache zuerst. Antippen legt ihre Elemente auf den Tisch.')),chips)
  }
  return out
}
