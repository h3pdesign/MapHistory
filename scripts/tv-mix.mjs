// What the museum of chemistry says about combining: the shelf of its table, pairs worth a try, and what each element does with others.
// TV/MixTV.swift shows it. The words are those of src/chemistry/deeds.js and src/chemistry/elementPage.js; what happens on the table itself is worked out in the app.
import {registerHooks} from 'node:module'
import {elements,elementOf} from '../src/chemistry/elements.js'
import {firstDeed} from '../src/chemistry/deeds.js'
import {compoundsOf,makers,thing,tooFew} from '../src/chemistry/try.js'
import {isGas,signOf,substance,traitOf} from '../src/chemistry/react.js'
import {row,solutions} from '../src/chemistry/wet.js'
import {useOf} from '../src/chemistry/uses.js'
import {colourOf,gasColour} from '../src/chemistry/vessel.js'
import {plainFormula} from '../src/chemistry/words.js'

// Style sheets are for the website alone.
const hooks=registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
const {ideas,shelves}=await import('../src/chemistry/mix.js')
hooks.deregister()

const both=run=>['en','de'].map(l=>run((v,digits=0)=>v.toLocaleString(l,{minimumFractionDigits:digits,maximumFractionDigits:digits}),(en,de)=>l==='de'?de:en))
const formula=s=>plainFormula(s.formula.replace('•','').replace('+',' + ')),same=text=>[text,text],colour=s=>s.wet?s.colour:gasColour(s)||(isGas(s,293)?'#dfe8ea':colourOf(s))
const degrees=c=>both(n=>n(Math.round(c))+' °C')
/** The table with these things on it, at the temperature at which something happens. */
const table=(ids,at)=>['mix',ids.map(signOf).join()+(at>20?'@'+Math.min(3000,Math.round(at)):'')]

export function mixShelf(){
  const own=(id,group)=>{const s=thing(id);return {id,group,formula:formula(s),name:s.name,colour:colour(s),signs:[...new Set(s.formula.match(/[A-Z][a-z]?/g))].filter(elementOf)}}
  return {
    groups:[...shelves.map(([id,name])=>({id,name})),{id:'wet',name:['Dissolved in water, at room temperature','In Wasser gelöst, bei Zimmertemperatur']}],
    things:[...elements.map(e=>own(e.sign,'elements')),...shelves.flatMap(([id,,list])=>list.split(' ').map(f=>own(substance(f).formula,id))),...solutions.map(s=>own(s.id,'wet'))],
    ideas:ideas.map(list=>{const ids=list.filter(x=>typeof x==='string'),at=list.find(x=>typeof x==='number'),all=ids.map(thing);return {formula:all.map(formula).join(' + '),name:[0,1].map(l=>all.map(s=>s.name[l]).join(' + ')),go:table(ids,at)}})
  }
}

const cells={bcc:['cube with one inside','Würfel mit einem innen'],fcc:['cube, faces filled','Würfel, Flächen besetzt'],hcp:['hexagonal layers','sechseckige Schichten'],dia:['as in diamond','wie im Diamant']}
const partners=['O','H2O','HCl(aq)','Cl','S','N','H','C']
/** What the page of an element tells beyond its story: what it is good for, further values, what it does with others, and its compounds. */
export function chemistryOf(sign){
  const own=traitOf(sign),more=[],deeds=[],fact=(name,value)=>more.push({name,value}),few=tooFew(sign)
  if(own.en)fact(['Pull on electrons (Pauling)','Zug auf Elektronen (Pauling)'],both(n=>n(own.en,2)))
  if(own.ion)fact(['Energy to take one away','Energie, um eines zu lösen'],both(n=>n(own.ion,1)+' eV'))
  if(own.states)fact(['Usual charges','Übliche Ladungen'],same(own.states.map(v=>v>0?'+'+v:'−'+-v).join(', ')))
  if(own.radius)fact(['Radius of the atom','Radius des Atoms'],same(own.radius+' pm'))
  if(own.cell)fact(['Order in the crystal','Ordnung im Kristall'],cells[own.cell])
  if(own.heat)fact(['Conducts heat','Leitet Wärme'],both(n=>n(own.heat,own.heat<10?2:0)+' W/(m·K)'))
  if(!few)for(const partner of partners){
    if(partner===sign||partner==='HCl(aq)'&&!row[sign])continue
    const {r,at,helper}=firstDeed(sign,partner),other=thing(partner),sides=r.equation||(r.kind==='wet'&&r.left?r:null)
    const side=(list,n)=>list.map(x=>Array.isArray(x)?(x[0]===1?'':(Number.isInteger(x[0])?x[0]:n(x[0],2))+' ')+plainFormula(x[1].replace('•','')):plainFormula(x.replace('•',''))).join(' + ')
    const name=partner==='HCl(aq)'?['with hydrochloric acid','mit Salzsäure']:['with '+other.name[0].toLowerCase(),'mit '+other.name[1]],warm=degrees(at??20)
    deeds.push({
      name:at==null?name:[0,1].map(l=>name[l]+', '+(at<=20?['at room temperature','bei Zimmertemperatur'][l]:['from ','ab '][l]+warm[l]+(helper?[', with a catalyst',', mit Katalysator'][l]:''))),
      what:at==null?(r.missing?['no measured compound in our tables','keine gemessene Verbindung in unseren Tabellen']:['no reaction','keine Reaktion']):sides?both(n=>side(sides.left,n)+' → '+side(sides.right,n)):r.kind==='wet'?['dissolves','löst sich']:r.guess?[`→ ${plainFormula(r.guess.formula)} (estimated)`,`→ ${plainFormula(r.guess.formula)} (geschätzt)`]:['reacts in part','reagiert zum Teil'],
      calm:at==null||undefined,go:table([sign,partner],at>20?at+5:0)})
  }
  const compounds=compoundsOf(sign).filter(s=>makers(s).length<=3)
  return {use:useOf(sign),more,few:few||undefined,deeds,compounds:compounds.slice(0,12).map(s=>({name:s.name,what:same(formula(s)),go:table(makers(s))}))}
}
