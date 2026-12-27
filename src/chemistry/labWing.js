import {createElement,ArrowLeft,ArrowRight,Combine,FlaskConical,Lightbulb} from 'lucide'
import {links,openLink} from '../links.js'
import {button,make,of,plain,t} from '../biology/parts.js'
import {elementOf} from './elements.js'
import {experiments,labById} from './labList.js'
import {formOf} from './react.js'
import {low} from './words.js'

// The laboratory: a wall of experiments, and the table on which one of them runs.
const still=(src,loading='lazy')=>Object.assign(new Image(720,405),{src,alt:'',loading,decoding:'async'})
const picture=own=>`./chemistry/labs/${own.id}.webp`
// Experiments with substances that stand in the museum of science
const others=[
  ['?bench=chemistry','bench-chemistry',['Open lab: substances','Offenes Labor: Stoffe'],['Acids, metals and salts in glasses, to mix as you like, with scales, thermometer and pH meter.','Säuren, Metalle und Salze in Gläsern, zum freien Mischen, mit Waage, Thermometer und pH-Meter.']],
  ['?bench=minerals','bench-minerals',['Open lab: minerals','Offenes Labor: Minerale'],['Unknown stones, and the tests that give them a name.','Unbekannte Steine und die Prüfungen, die ihnen einen Namen geben.']],
  ['?lab=spectrum','spectrum',['Fingerprints of light','Fingerabdrücke des Lichts'],['What is the Sun made of?','Woraus besteht die Sonne?']],
  ['?lab=molecules','molecules',['Molecules in the hand','Moleküle zum Drehen'],['Diamond, salt and the football of carbon, in 3D.','Diamant, Salz und der Fußball aus Kohlenstoff, in 3D.']],
  ['?lab=table','table',['The table with gaps','Die Tafel mit Lücken'],['Which elements were known in which year?','Welche Elemente kannte man in welchem Jahr?']]
]

/** visit(id) opens an experiment, mix() the table where elements and substances are combined. */
export function labWing(visit,mix){
  const cards=experiments.map(own=>({words:plain([...own.title,...own.ask,...own.text].join(' ')),el:button('chemCard',()=>visit(own.id),still(picture(own)),make('span','',make('strong','',of(own.title)),make('small','',of(own.ask))))}))
  const more=make('section','chemMore',make('h2','',t('More tables with experiments','Weitere Experimentiertische')),make('p','',t('These stand in the museum of science.','Sie stehen im Museum der Wissenschaft.')),
    make('div','chemCards',others.map(([query,file,title,text])=>button('chemCard',()=>openLink(links.science+query),still(`./science/labs/${file}.webp`),make('span','',make('strong','',of(title)),make('small','',of(text)))))))
  const el=make('section','chemLab',make('h2','',t('Laboratory','Labor')),make('p','',t('Nine experiments with fire, current, crystals and gases. Everything is calculated from measured values, and nothing can explode but the picture.','Neun Experimente mit Feuer, Strom, Kristallen und Gasen. Alles ist aus Messwerten berechnet, und explodieren kann nur das Bild.')),make('div','chemCards',cards.map(c=>c.el)),
    make('div','chemInvite',make('div','',make('h3','',t('What happens if …','Was passiert, wenn …')),make('p','',t('Take any elements and substances from the shelf, heat them, press them, strike a spark, and see whether they react.','Nehmen Sie beliebige Elemente und Stoffe aus dem Regal, erhitzen und pressen Sie sie, schlagen Sie einen Funken, und sehen Sie, ob sie reagieren.'))),button('labKey',mix,createElement(Combine),t('Combine freely','Frei kombinieren'))))
  return {els:[el,more],filter(words){let n=0;for(const c of cards){const fits=words.every(w=>c.words.includes(w));c.el.hidden=!fits;n+=fits}el.hidden=!n;more.hidden=words.length>0;return n},dispose(){}}
}

/** The page of an experiment. visit(id) goes to another, home() back to the wall, element(sign) to an element, mix(ids) to the table where things are combined, rests() tells that something covers the page. */
export function labPage(id,{visit,home,element,mix,rests}){
  const own=labById(id),at=experiments.indexOf(own),host=make('div','labBench')
  const step=(to,icon)=>{if(!to)return null;const b=button('icon',()=>visit(to.id),createElement(icon));b.title=b.ariaLabel=of(to.title);return b}
  let bench,ended=false
  async function start(){
    host.replaceChildren(make('div','labScreen labWait',t('The experiment is being set up …','Das Experiment wird aufgebaut …')))
    try{
      const [run,{makeBench}]=await Promise.all([own.load(),import('../labs/bench.js')])
      if(ended)return
      bench=makeBench(host,of(own.title),rests);run(bench)
    }catch(error){
      console.error(error)
      if(!ended)host.replaceChildren(make('div','labScreen labWait',t('This experiment could not be opened. ','Dieses Experiment ließ sich nicht öffnen. '),button('labKey',start,t('Try again','Noch einmal'))))
    }
  }
  const el=make('article','chemTry',
    make('div','chemWays',button('chemHome',home,createElement(FlaskConical),t('Laboratory','Labor')),make('span','spacer'),step(experiments[at-1],ArrowLeft),step(experiments[at+1],ArrowRight)),
    make('h2','',of(own.title)),make('p','chemAsk',of(own.ask)),host,
    make('div','chemAbout',make('p','',of(own.text)),make('div','chemLinks',
      ...(own.signs||[]).map(sign=>button('chemLink',()=>element(sign),make('b','',sign),of(elementOf(sign).name))),
      ...(own.mix||[]).map(ids=>button('chemLink',()=>mix(ids),createElement(Combine),make('span','',...low(ids.map(id=>formOf(id.replace('(aq)',''))).join(' + '))))),
      own.entry&&button('chemLink',()=>openLink(links.science+'?entry='+encodeURIComponent(own.entry)),createElement(Lightbulb),t('How it was discovered','Zur Entdeckung')))))
  start()
  return {el,dispose(){ended=true;bench?.dispose()}}
}
