import {createElement,ExternalLink,FlaskConical,Flame,Plus,RotateCcw,Sparkles,X} from 'lucide'
import {cell} from '../labs/chemistry.js'
import {makeBench,num} from '../labs/bench.js'
import {links,openLink} from '../links.js'
import {button,make,of,plain,t} from '../biology/parts.js'
import {elementOf,elements,halls} from './elements.js'
import {atomsOf,isGas,signOf,substance} from './react.js'
import {attempt,rightParts,stateOf,thing} from './try.js'
import {alloyOf,helperOf} from './known.js'
import {row,solutions} from './wet.js'
import {colourOf,drawVessel,gasColour,molecule} from './vessel.js'
import {degrees,equationOf,low,nameOf,told} from './words.js'
import {small} from './cabinet.js'
import {labById} from './labList.js'

// The table on which visitors put elements and substances together. try.js decides what happens, vessel.js draws it, words.js tells it.
export const shelves=[
  ['air',['Gases','Gase'],'H2O CO2 CO CH4 NH3 HCl H2S SO2 SO3 NO NO2 N2O HF'],
  ['ores',['Ores and minerals','Erze und Minerale'],'Fe2O3 Fe3O4 FeS2 CuO Cu2O Cu2S SnO2 PbS ZnO ZnS HgS HgO Ag2O Ag2S MnO2 Cr2O3 TiO2 WO3 NiO Al2O3 SiO2 CaCO3 MgCO3 CaF2'],
  ['salts',['Salts, bases, oxides','Salze, Basen, Oxide'],'NaCl KCl NaHCO3 Na2CO3 K2CO3 NH4Cl CaO Ca(OH)2 NaOH KOH LiOH MgO PbO PbO2 V2O5 P4O10 Na2O2 KO2 CaH2 LiH Mg3N2 Li3N']
]
export const shelved=shelves.flatMap(([,,list])=>list.split(' '))
/** Pairs worth a try, with the temperature at which they stand ready. */
export const ideas=[['H2','O2'],['Na','Cl2'],['Fe2O3','Al'],['CuO','C',950],['N2','H2'],['Fe','S'],['CaCO3'],['Mg','CO2',650],['Cu','AgNO3(aq)'],['Pb(NO3)2(aq)','KI(aq)'],['Au','HNO3+HCl(aq)'],['Hg','S'],['Cu','Sn',1050],['Fe','Pb',1600],['Xe','F2',300],['NH3','HCl'],['Au','O2'],['Na','K']]
export const mixLink=ids=>'mix='+ids.map(id=>encodeURIComponent(id)).join(',')
const most=3
// The slider runs from -200 to 3000 °C, with more room for the lower ones.
const fromSlide=v=>Math.round(v<20?-200+v*11:20+2980*((v-20)/80)**1.7),toSlide=c=>c<20?(c+200)/11:20+80*((c-20)/2980)**(1/1.7)

/** ids: things on the table. go(ids) puts others there, element(sign) and lab(id) lead away, rests() tells that something covers the page. */
export function mixPage(ids,{go,element,lab,rests},ready=20){
  const things=ids.map(thing),wet=things.some(s=>s.wet),base=things.length?rightParts(things):[]
  const state={celsius:ready,bar:1,helper:false,times:ids.map(()=>1),done:false}
  const el=make('article','chemMix'),host=make('div','labBench mixBench'),dishes=make('div','mixDishes'),result=make('section','mixResult'),picker=make('section','mixPick')
  result.setAttribute('aria-live','polite')
  let slot=Math.min(ids.length,most-1),bench,redraw,scene,course=1,playing=false,time=0,last,lastKey='',spark,catalyst,heat,press

  const choose=id=>{
    const next=[...ids];next[slot]=id
    go([...new Set(next.filter(Boolean))])
  }
  // What is on the table
  function dish(i){
    const id=ids[i],s=things[i]
    if(!s){const b=button('mixDish empty',()=>{slot=i;mark();picker.scrollIntoView({block:'nearest',behavior:'smooth'})},createElement(Plus),make('span','',i?t('Add something','Etwas dazugeben'):t('Choose an element','Element wählen')));b.setAttribute('aria-pressed',String(slot===i));return b}
    const picture=s.element?small(elementOf(s.element)):make('i','mixDrop');if(!s.element)picture.style.background=s.wet?s.colour:gasColour(s)||(isGas(s,293)?'#dfe8ea':colourOf(s))
    const face=button('mixFace',()=>{slot=i;mark()},picture,make('span','',make('strong','',...low(s.formula)),make('small','',nameOf(s))));face.title=t('Swap for something else','Gegen etwas anderes tauschen')
    const away=button('icon',()=>go(ids.filter((_,k)=>k!==i)),createElement(X));away.ariaLabel=t('Take away: ','Wegnehmen: ')+nameOf(s)
    const box=make('div','mixDish',face,away);box.dataset.slot=i
    if(!wet&&things.length>1){
      const input=Object.assign(make('input'),{type:'range',min:-2,max:2,step:.25,value:0}),out=make('output')
      const tell=()=>{out.textContent=num(base[i]*state.times[i],(base[i]*state.times[i])%1?2:0)+' mol';input.style.setProperty('--pct',(input.valueAsNumber+2)/4*100+'%')}
      input.setAttribute('aria-label',t('Amount of ','Menge von ')+nameOf(s));input.oninput=()=>{state.times[i]=2**input.valueAsNumber;tell();begin()}
      tell();box.append(make('label','mixAmount',input,out))
    }
    return box
  }
  const mark=()=>{dishes.querySelectorAll('.mixDish').forEach((d,i)=>{d.classList.toggle('on',i===slot);if(d.classList.contains('empty'))d.setAttribute('aria-pressed',String(i===slot))})}
  dishes.append(...ids.flatMap((_,i)=>[i?make('b','','+'):null,dish(i)]).filter(Boolean),...(ids.length<most&&!(wet&&ids.length>1)?[ids.length?make('b','','+'):null,dish(ids.length)].filter(Boolean):[]))

  // The shelf
  const shelf=make('div','mixShelf'),find=Object.assign(make('input'),{type:'search',placeholder:t('Search a substance','Stoff suchen')}),tabs=make('div','mixTabs');find.setAttribute('aria-label',find.placeholder)
  let tab='elements'
  const chip=s=>{const b=button('mixChip',()=>choose(s.wet?s.id:s.formula),make('i'),make('span','',make('strong','',...low(s.formula.replace('+',' + '))),make('small','',nameOf(s))));b.firstChild.style.background=s.wet?s.colour:gasColour(s)||(isGas(s,293)?'#dfe8ea':colourOf(s));return b}
  function fill(){
    const words=plain(find.value.trim())
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(!words&&b.value===tab))
    if(words){
      const hits=[...elements.map(e=>thing(e.sign)),...shelved.map(substance),...solutions].filter(s=>plain([s.formula,s.element,...s.name].join(' ')).includes(words)).slice(0,24)
      shelf.replaceChildren(hits.length?make('div','mixChips',hits.map(chip)):make('p','',t('Not on our shelf.','Steht nicht in unserem Regal.')));return
    }
    if(tab==='elements'){
      shelf.replaceChildren(make('div','mixTable',elements.map(e=>{const [col,r]=cell(e.number),b=button('',()=>choose(e.sign),e.sign);b.style.gridArea=`${r>7?r+1:r}/${col}`;b.style.setProperty('--own',halls.find(h=>h.id===e.hall).tone);b.title=b.ariaLabel=`${e.number} ${of(e.name)}`;b.classList.toggle('on',ids.includes(e.sign)||things.some(s=>s.element===e.sign));return b})))
    }else if(tab==='wet')shelf.replaceChildren(make('p','',t('Dissolved in water, at room temperature.','In Wasser gelöst, bei Zimmertemperatur.')),make('div','mixChips',solutions.map(chip)))
    else shelf.replaceChildren(...shelves.map(([,name,list])=>make('div','',make('h4','',of(name)),make('div','mixChips',list.split(' ').map(f=>chip(substance(f)))))))
  }
  tabs.append(...[['elements',t('Elements','Elemente')],['dry',t('Substances','Stoffe')],['wet',t('Solutions','Lösungen')]].map(([id,name])=>Object.assign(button('',()=>{tab=id;find.value='';fill()},name),{value:id})))
  find.oninput=fill;fill()
  picker.append(make('div','mixPickHead',make('h3','',t('From the shelf','Aus dem Regal')),tabs,find),shelf)

  // What the screen shows
  const amountOf=f=>f.n*f.s.size,metal=s=>!!s.element&&!!elementOf(s.element)&&!looksDull.has(s.element)
  const piece=(s,amount,where)=>({colour:where==='gas'?gasColour(s):colourOf(s),state:where,amount,metal:metal(s),dense:s.element?elementOf(s.element).density||1:1,shape:where==='gas'?molecule(s):null})
  const listOf=(list,c)=>list.filter(f=>!f.s.piece).map(f=>piece(f.s,amountOf(f),f.gas?'gas':stateOf(f.s,c,state.bar)==='liquid'?'liquid':f.s.hg==null&&stateOf(f.s,c,state.bar)==='gas'?'gas':'solid'))
  function build(r){
    const {celsius}=state,start=things.map((s,i)=>({s,n:base[i]*state.times[i],gas:!s.wet&&stateOf(s,celsius,state.bar)==='gas'}))
    if(wet){
      const w=things.find(s=>s.wet)||r.w,other=things.find(s=>s!==w),m=other?.element&&row[other.element],colour=r.colour||w.colour
      return {celsius:20,hot:20,water:[w.colour,r.kind==='wet'?colour:w.colour],strip:m?colourOf(other):'',shrinks:r.kind==='wet'&&!!m,stone:other&&!other.wet&&!m&&!isGas(other,293)?colourOf(other):'',bubbles:r.kind==='wet'&&!!(r.gas||r.how==='water'||r.how==='lye'||r.how==='regia'),vapour:r.gas==='NO2'||r.how==='regia'?'#b85a24':'',falls:r.solid?.colour,grows:r.grows&&colourOf(thing(r.grows)),slow:r.slow}
    }
    const before=listOf(start,celsius),scenery={before,after:before,celsius,hot:celsius}
    if(r.kind==='reacts'){
      // White smoke, where a gas becomes a solid.
      const gases=start.filter(f=>f.gas).length,after=listOf(r.after,celsius)
      Object.assign(scenery,{after,hot:Math.max(celsius,r.flame),flame:things.map(s=>s.element).find(sign=>['Li','Na','K','Rb','Cs','Ca','Sr','Ba','Mg','Al','S','P','B'].includes(sign)),smoke:gases&&after.some(x=>x.state==='solid')&&(r.flame>1200||gases===2)})
    }else if(r.kind==='guess'&&r.begun)Object.assign(scenery,{after:[{colour:'#dfe0dc',state:'solid',amount:1}],hot:r.guess.heat<-300?1600:celsius})
    else if(r.kind==='alloy'||r.kind==='layers'){
      const melted=r.kind==='alloy'&&r.begun
      scenery.apart=!melted;scenery.layers=r.kind==='layers'
      if(melted)Object.assign(scenery,{after:start.map(f=>piece(f.s,amountOf(f),'liquid')),pool:r.known===alloyOf('Au','Al')?'#8a4f9a':''})
      if(r.known===alloyOf('Al','Ni')&&r.begun)scenery.hot=1700
    }
    return scenery
  }
  const begun=r=>r.kind==='reacts'||r.kind==='wet'||r.begun&&(r.kind==='alloy'||r.kind==='guess')
  const labKey=(id,...what)=>button('chemLink',()=>lab(id),createElement(FlaskConical),...what)
  function begin({spark:lit=false,fresh=false}={}){
    if(fresh)state.done=false
    if(!ids.length)return
    const r=last=attempt(ids,{celsius:state.celsius,bar:state.bar,helper:state.helper,spark:lit||state.lit,parts:base.map((n,i)=>n*state.times[i]),done:state.done})
    if(r.lit)state.lit=true
    const on=begun(r),was=state.done;scene=build(r)
    if(on&&!was){state.done=r.kind!=='alloy';course=bench?.calm?1:0;playing=!bench?.calm}
    else if(!on){course=0;playing=false;if(r.kind!=='reacts')state.done=false}
    else if(!playing)course=1
    if(spark)spark.hidden=wet||!(r.sparks||r.kind==='guess'&&!r.begun&&r.guess.heat<-250);if(press)press.box.hidden=wet||!things.some(s=>!s.wet&&(isGas(s,1500)));if(again)again.hidden=!state.done
    write(r);redraw?.()
  }
  let again
  const caption=make('p','mixCaption')
  function write(r){
    const words=told(r,state),key=words.title+words.text+(words.equation?JSON.stringify([words.equation.left,words.equation.right]):'')+words.facts.join()
    if(key===lastKey)return;lastKey=key
    caption.replaceChildren(make('strong','',words.title),...(words.equation?[equationOf(words.equation)]:words.formula?[make('span','mixEquation',...low(words.formula))]:[]))
    const made=r.kind==='reacts'?r.after.filter(f=>!f.s.piece).slice(0,6):[],sum=made.reduce((s,f)=>s+f.n,0)
    const signs=[...new Set([...things.flatMap(s=>s.wet?Object.keys(atomsOf(s.formula)):Object.keys(s.atoms))])].slice(0,5)
    const ownLab=words.lab&&labById(words.lab)
    result.replaceChildren(...[make('h3','',words.title),words.equation?make('p','mixFormula',equationOf(words.equation)):null,make('p','',words.text),words.story?make('p','mixStory',words.story):null,
      made.length?make('ul','mixMade',made.map(f=>{const s=f.s,i=make('i');i.style.background=f.gas?gasColour(s)||'#dfe8ea':colourOf(s);const state=f.gas?t('gas','Gas'):stateOf(s,Math.min(3000,r.flame>1e4?20:stateNow()),1)==='liquid'?t('liquid','flüssig'):t('solid','fest');return make('li','',i,make('span','',make('strong','',...low(s.formula)),make('small','',`${nameOf(s)}, ${state}`)),make('em','',num(f.n/sum*100,f.n/sum<.0995?1:0)+' %'))})):null,
      made.length>1?make('p','mixHint',t('Shares by number of molecules or formula units.','Anteile nach der Zahl der Moleküle oder Formeleinheiten.')):null,
      words.facts.length?make('dl','chemFacts',words.facts.map(([name,value])=>make('div','',make('dt','',name),make('dd','',value)))):null,
      make('div','chemLinks',ownLab?labKey(words.lab,of(ownLab.title)):null,...signs.map(sign=>button('chemLink',()=>element(sign),make('b','',sign),of(elementOf(sign).name))),
        wet?button('chemLink',()=>openLink(links.science+'?bench=chemistry'),createElement(ExternalLink),t('Open lab with acids and salts','Offenes Labor mit Säuren und Salzen')):null),
      words.sure?make('p','chemSource',words.sure):null].filter(Boolean))
  }
  const stateNow=()=>state.celsius
  function controls(){
    bench=makeBench(host,t('Vessel with ','Gefäß mit ')+things.map(nameOf).join(', '),rests);if(things.some(s=>s.element&&elementOf(s.element).hall==='atoms'))host.classList.add('mixFew')
    redraw=bench.sheet((c,w,h)=>{
      if(!scene)return
      const burst=playing?Math.sin(Math.min(1,course*1.15)*Math.PI)**.6:0
      drawVessel(c,w,h,{...scene,done:begun(last)?smooth(course):0,burst:Number.isFinite(burst)?burst:0},time,past)
      past=0
    })
    let past=0
    bench.screen.append(caption)
    bench.clock(dt=>{time+=dt;past=dt;if(playing){course+=dt/(wet?6:last?.kind==='alloy'?3:2.6);if(course>=1){course=1;playing=false}}redraw()},{button:false})
    if(!wet){
      heat=bench.slider(t('Temperature','Temperatur'),{min:0,max:100,step:.5,value:toSlide(state.celsius),show:v=>degrees(fromSlide(v))},v=>{state.celsius=fromSlide(v);begin()})
      heat.input.classList.add('mixHeat')
      press=bench.choice(t('Pressure','Druck'),[1,10,200].map(p=>[p,p+' bar']),1,p=>{state.bar=p;begin()})
      spark=bench.button(t('Strike a spark','Funken schlagen'),()=>begin({spark:true}));spark.prepend(createElement(Flame));spark.classList.add('mixSpark')
      const help=things.length===2&&helperOf(things[0].formula,things[1].formula)
      if(help){catalyst=bench.button(t(`Catalyst: ${help[0]}`,`Katalysator: ${help[1]}`),()=>{state.helper=!state.helper;catalyst.setAttribute('aria-pressed',String(state.helper));begin()});catalyst.setAttribute('aria-pressed','false')}
    }
    again=bench.button(t('Start again','Von vorn'),()=>{state.done=state.lit=false;state.celsius=wet?20:ready;if(heat)heat.value=toSlide(ready);lastKey='';begin({fresh:true})});again.prepend(createElement(RotateCcw))
  }
  const smooth=k=>k*k*(3-2*k)
  const tries=make('section','mixIdeas',make('h3','',t('Worth a try','Einen Versuch wert')),make('div','mixChips',ideas.map(list=>{const own=list.filter(x=>typeof x==='string'),at=list.find(x=>typeof x==='number');return button('mixChip',()=>go(own.map(signOf),at),make('span','',make('strong','',...own.flatMap((id,i)=>[i?' + ':'',...low(id.replace('(aq)','').replace('HNO3+HCl',t('aqua regia','Königswasser')))])),make('small','',own.map(id=>nameOf(thing(id))).join(', '))))})))
  const intro=make('div','mixIntro',make('h2','',t('What happens if …','Was geschieht, wenn …')),make('p','',t('Put up to three elements or substances together, heat them, press them, strike a spark. What comes out is calculated: the atoms take the arrangement with the lowest free energy, if it is warm enough for them to start. Often the answer is: nothing.','Geben Sie bis zu drei Elemente oder Stoffe zusammen, erhitzen Sie sie, setzen Sie sie unter Druck, schlagen Sie einen Funken. Was herauskommt, ist berechnet: Die Atome nehmen die Anordnung mit der niedrigsten freien Energie an, sofern es warm genug für den Anfang ist. Oft lautet die Antwort: nichts.')))
  const left=make('div','mixLeft',host,result)
  if(!ids.length)left.replaceChildren(make('div','mixStart',createElement(Sparkles),make('p','',t('Take something from the shelf, or start with one of the pairs below.','Nehmen Sie etwas aus dem Regal, oder beginnen Sie mit einem der Paare unten.'))))
  el.append(intro,dishes,make('div','mixBody',left,make('div','mixRight',picker,tries)),make('p','chemSource',t('A thought experiment, never a recipe: many of these mixtures burn, burst or poison. Not included: how fast a reaction runs, most organic substances, and reactions that stop halfway for other reasons. Values: CRC Handbook of Chemistry and Physics, NASA, NIST-JANAF.','Ein Gedankenversuch, niemals eine Anleitung: Viele dieser Gemische brennen, platzen oder vergiften. Nicht enthalten sind die Dauer einer Reaktion, die meisten organischen Stoffe und Reaktionen, die aus anderen Gründen auf halbem Weg stehen bleiben. Werte: CRC Handbook of Chemistry and Physics, NASA, NIST-JANAF.')))
  if(ids.length){controls();begin()}
  mark()
  return {el,dispose(){bench?.dispose()}}
}
const looksDull=new Set(['C','S','P','B','I','Br','Se','As','Te'])
/** Ids out of a link, only those that exist. */
export const readMix=text=>[...new Set((text||'').split(',').filter(Boolean))].filter(id=>{try{return thing(id)}catch{return false}}).slice(0,most)
