import {modelSound} from '../modelSound.js'
import {createElement,ArrowLeft,ArrowRight,Atom,ExternalLink,FlaskConical,Gem,Lightbulb,MoonStar} from 'lucide'
import {lightColour,num} from '../labs/bench.js'
import {openLink,links} from '../links.js'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts,unfold} from '../museum.js'
import {elementOf,elements,halls} from './elements.js'
import {yearText} from './cabinet.js'
import {lines} from './lines.js'
import {experiments} from './labList.js'
import {useOf} from './uses.js'
import {traitOf} from './react.js'
import stills from './stills.json'

export const still=(e,loading='lazy')=>Object.assign(new Image(...stills[e.sign]),{src:`./chemistry/elements/${e.sign}.webp`,alt:'',loading,decoding:'async'})
const degrees=k=>num(k-273.15,Math.abs(k-273.15)<100?1:0)+' °C'
const units=[[31556926,['year','years'],['Jahr','Jahre']],[86400,['day','days'],['Tag','Tage']],[3600,['hour','hours'],['Stunde','Stunden']],[60,['minute','minutes'],['Minute','Minuten']],[1,['second','seconds'],['Sekunde','Sekunden']]]
/** A half-life in words, such as 4.47 billion years. */
export function lasts(seconds){
  const [size,en,de]=units.find(([s])=>seconds>=s*1.5)||units.at(-1),n=seconds/size,big=[[1e18,'quintillion','Trillionen'],[1e15,'quadrillion','Billiarden'],[1e12,'trillion','Billionen'],[1e9,'billion','Milliarden'],[1e6,'million','Millionen']].find(([v])=>n>=v),v=big?n/big[0]:n
  return `${num(v,v<10?v%1?1:0:0)} ${big?t(big[1],v===1?{Trillionen:'Trillion',Billiarden:'Billiarde',Billionen:'Billion',Milliarden:'Milliarde',Millionen:'Million'}[big[2]]:big[2])+' ':''}${t(...[en,de].map(pair=>pair[n===1?0:1]))}`
}
/** Share of the crust: per cent, or grams in a tonne. */
const share=v=>v>=1e3?num(v/1e4,v<1e4?2:1)+' %':v>=.001?t(`${num(v,v<.01?3:v<1?2:v<10?1:0)} g in a tonne`,`${num(v,v<.01?3:v<1?2:v<10?1:0)} g je Tonne`):t('less than 1 g in 1000 tonnes','weniger als 1 g in 1000 Tonnen')
const raisedConfig=text=>{const el=make('span','chemShells');for(const [,core,shell,many] of text.matchAll(/(\[\w+\])|(\d[spdf])(\d*)/g))el.append(core?core+' ':shell,...(core?[]:[make('sup','',many||'1'),' ']));return el}

const cells={bcc:()=>t('cube with one inside','Würfel mit einem innen'),fcc:()=>t('cube, faces filled','Würfel, Flächen besetzt'),hcp:()=>t('hexagonal layers','sechseckige Schichten'),dia:()=>t('as in diamond','wie im Diamant')}

/** A strip of light with the lines of an element. */
function spectrum(sign){
  const canvas=Object.assign(make('canvas'),{width:800,height:88}),c=canvas.getContext('2d'),x=nm=>(nm-380)/(785-380)*800
  c.fillStyle='#050607';c.fillRect(0,0,800,88);c.globalCompositeOperation='lighter'
  for(const [nm,power] of lines[sign]){c.fillStyle=lightColour(nm);c.globalAlpha=.22*power;c.fillRect(x(nm)-6,0,12,88);c.globalAlpha=.35+.65*power;c.fillRect(x(nm)-1.5,0,3,88)}
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('Lines at ','Linien bei ')+lines[sign].map(([nm])=>num(nm,1)).join(', ')+' nm')
  return make('figure','chemLines',canvas,make('figcaption','',t('Its light, taken apart by a prism','Sein Licht, vom Prisma zerlegt')))
}
/** From solid to gas on a scale of temperature. */
function phases(e){
  const {melts,boils}=e,top=6200,at=k=>Math.sqrt(k/top)*100,ends=[]
  if(!melts&&!boils)return null
  const parts=boils&&(!melts||boils<melts)?(e.number===2?[['liquid',0,boils],['gas',boils,top]]:[['solid',0,boils],['gas',boils,top]]):[['solid',0,melts],['liquid',melts,boils||top],...(boils?[['gas',boils,top]]:[])]
  const names={solid:t('solid','fest'),liquid:t('liquid','flüssig'),gas:t('gas','Gas')}
  const bar=make('div','chemPhases',...parts.map(([id,a,b])=>{const i=make('i',id,at(b)-at(a)>13?names[id]:'');i.style.width=at(b)-at(a)+'%';return i}),Object.assign(make('b'),{title:t('Room temperature','Zimmertemperatur')}))
  bar.lastChild.style.left=at(293)+'%'
  if(parts[0][0]==='solid'&&parts[1][0]==='gas')ends.push([t('Turns to gas at','Wird zu Gas bei'),degrees(boils)])
  else{if(melts)ends.push([t('Melts at','Schmilzt bei'),degrees(melts)]);if(boils)ends.push([t('Boils at','Siedet bei'),degrees(boils)])}
  return {bar,ends}
}

/** The page of an element. visit(sign) goes to another, home() back to its hall, lab(id) to an experiment, mix(ids,heat) to the table where things are combined, rests() tells that something covers the page. */
export function elementPage(sign,{visit,home,lab,mix,rests}){
  const e=elementOf(sign),room=halls.find(h=>h.id===e.hall),host=make('div','chemStage'),keys=make('div','chemKeys'),wait=make('p','chemWait',still(e,'eager'))
  host.append(wait)
  const step=(to,icon)=>{if(!to)return null;const b=button('icon',()=>visit(to.sign),createElement(icon));b.title=b.ariaLabel=`${to.number} ${of(to.name)}`;return b}
  const phase=phases(e),facts=make('dl','chemFacts'),fact=(name,...value)=>facts.append(make('div','',make('dt','',name),make('dd','',...value)))
  fact(t('Atomic mass','Atommasse'),Number.isInteger(e.mass)&&e.half?`[${e.mass}]`:num(e.mass,e.mass<100?3:2))
  if(e.density)fact(t('Density','Dichte'),e.density<.02?num(e.density*1000,2)+' g/l':num(e.density,2)+' g/cm³')
  for(const row of phase?.ends||[])fact(...row)
  fact(t('Found','Gefunden'),yearText(e))
  if(e.crust)fact(t('In the Earth’s crust','In der Erdkruste'),share(e.crust))
  if(e.half)fact(t(`Half of it decays in (form ${e.half[0]})`,`Die Hälfte zerfällt in (Form ${e.half[0]})`),lasts(e.half[1]))
  else fact(t('Stable forms','Stabile Formen'),String(e.stable))
  fact(t('Electrons in shells','Elektronen in Schalen'),e.shells.join(' · '));fact(t('Order of the electrons','Ordnung der Elektronen'),raisedConfig(e.config))
  const own=traitOf(sign)
  if(own.en)fact(t('Pull on electrons (Pauling)','Zug auf Elektronen (Pauling)'),num(own.en,2))
  if(own.ion)fact(t('Energy to take one away','Energie, um eines zu lösen'),num(own.ion,1)+' eV')
  if(own.states)fact(t('Usual charges','Übliche Ladungen'),own.states.map(v=>v>0?'+'+v:'−'+-v).join(', '))
  if(own.radius)fact(t('Radius of the atom','Radius des Atoms'),own.radius+' pm')
  if(own.cell)fact(t('Order in the crystal','Ordnung im Kristall'),cells[own.cell]())
  if(own.heat)fact(t('Conducts heat','Leitet Wärme'),num(own.heat,own.heat<10?2:0)+' W/(m·K)')
  const deeds=make('section','chemDeeds'),tries=experiments.filter(own=>own.signs?.includes(sign))
  const el=make('article','chemElement',
    make('div','chemShow',host,keys),
    make('div','chemText',make('div','chemWays',button('chemHome',home,make('i','',String(halls.indexOf(room)+1)),of(room.title)),make('span','spacer'),step(elements[e.number-2],ArrowLeft),step(elements[e.number],ArrowRight)),
      make('div','chemName',make('div','chemSign',make('small','',String(e.number)),make('b','',sign)),make('div','',make('h2','',of(e.name)),make('p','',of(e.shown)))),
      keyFacts([t('Atomic mass','Atommasse'),facts.querySelector('dd').textContent],phase?.ends[0],[t('Found','Gefunden'),yearText(e)]),make('p','chemStory',of(e.text)),make('h3','chemHead',t('What it is good for','Wozu es gut ist')),make('p','chemStory',of(useOf(sign))),deeds,unfold(t('Measured','Gemessen'),phase?.bar,facts,lines[sign]&&spectrum(sign)),
      (e.entry||tries.length>0)&&make('h3','chemHead',t('Further on','Weiter')),(e.entry||tries.length>0)&&make('div','chemLinks',...tries.map(own=>button('chemLink',()=>lab(own.id),createElement(FlaskConical),of(own.title))),
        e.entry&&button('chemLink',()=>openLink(links.science+'?entry='+encodeURIComponent(e.entry)),createElement(Lightbulb),t('How it was discovered','Zur Entdeckung'))),
      make('p','chemSource',t('Values: CRC Handbook of Chemistry and Physics, IUPAC, NUBASE2020. More: ','Werte: CRC Handbook of Chemistry and Physics, IUPAC, NUBASE2020. Mehr: '),Object.assign(make('a','','Royal Society of Chemistry',createElement(ExternalLink)),{href:`https://periodic-table.rsc.org/element/${e.number}`,target:'_blank',rel:'noopener'}),make('br'),
        e.hall==='atoms'||e.shown[0].startsWith('Nothing')?t('Nobody has seen this element. The empty jar stands for that.','Dieses Element hat niemand gesehen. Dafür steht die leere Glocke.'):t('The model is built after photographs and descriptions, it is not a scan.','Das Modell ist nach Fotografien und Beschreibungen gebaut, kein Scan.'))))
  el.style.setProperty('--wall',room.wall)
  let stage,ended=false
  // A frame first, so that the page is there before the model is built.
  setTimeout(async()=>{const {deedsOf}=await import('./deeds.js');if(!ended)deeds.append(...deedsOf(sign,mix))},60)
  setTimeout(async()=>{
    try{
      const {elementStage}=await import('./elementStage.js')
      if(ended)return
      stage=elementStage(host,{sign,element:e,label:`${of(e.name)}. ${of(e.shown)}. `+t('Model to turn','Modell zum Drehen'),rests})
      wait.remove()
      stage.canvas.addEventListener('pointerdown',()=>stage.free(true),{once:true})
      const press=(icon,words,on,act)=>{const b=button('',()=>{on=!on;b.setAttribute('aria-pressed',String(on));act(on)},createElement(icon),words);b.setAttribute('aria-pressed',String(on));return b}
      const {act,dark}=stage.info,own=[act&&press(Lightbulb,of(act.name),act.on,on=>stage.act(on)),dark&&press(MoonStar,t('Switch off the light','Licht ausschalten'),false,on=>{stage.night(on);host.classList.toggle('night',on)})].filter(Boolean)
      const views=[['piece',Gem,t('Element','Element')],['atom',Atom,'Atom']].map(([id,icon,name])=>{const b=button('',()=>{stage.show(id);for(const v of views)v.setAttribute('aria-pressed',String(v===b));for(const o of own)o.hidden=id==='atom';note.hidden=id!=='atom'},createElement(icon),name);b.setAttribute('aria-pressed',String(id==='piece'));return b})
      const note=make('p','chemNote',t('Shells after Bohr, to count the electrons. Real electrons have no paths, and an atom is far emptier than this.','Schalen nach Bohr, um die Elektronen zu zählen. Echte Elektronen haben keine Bahnen, und ein Atom ist weit leerer als hier.'));note.hidden=true
      keys.append(note,...views,modelSound('element',sign),...own)
    }catch(error){
      console.error(error)
      if(!ended)keys.replaceChildren(make('p','',t('The model could not be opened.','Das Modell ließ sich nicht öffnen.')))
    }
  },30)
  return {el,dispose(){ended=true;stage?.dispose()}}
}
