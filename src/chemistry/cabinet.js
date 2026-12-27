import {cell,elements as found} from '../labs/chemistry.js'
import {num} from '../labs/bench.js'
import {button,make,of,t} from '../biology/parts.js'
import {elements,halls,stateAt} from './elements.js'

// The wall of show cases: the periodic table, each element behind glass. It can be coloured by hall, by state at a temperature, by year, density or share of the crust.
const yearOf=e=>found[e.number-1].year
export const yearText=e=>{const y=yearOf(e);return y===0?t('known since antiquity','seit der Antike bekannt'):y<1600?t(`about ${y===1250?1250:1500}`,`um ${y===1250?1250:1500}`):String(y)}
const states={solid:['#7f9bab',['solid','fest']],liquid:['#3aa0e8',['liquid','flüssig']],gas:['#f0a35a',['gas','gasförmig']],'':['#39434b',['not measured','nicht gemessen']]}
// From dark blue to light yellow, easy to tell apart also for the colour-blind
const scale=['#253a78','#2a6f97','#2fa38c','#8fc75c','#f4dc55'],mix=k=>{const x=Math.max(0,Math.min(.9999,k))*(scale.length-1),i=x|0;return `color-mix(in oklab,${scale[i+1]} ${Math.round((x-i)*100)}%,${scale[i]})`}
const modes=[['halls',['Halls','Säle']],['state',['Solid, liquid, gas','Fest, flüssig, gasförmig']],['year',['Year found','Jahr der Entdeckung']],['density',['Density','Dichte']],['crust',['Share of the Earth’s crust','Anteil an der Erdkruste']]]
const N=14
/** The small picture of an element from the common sheet. */
export const small=e=>{const i=make('i','chemSmall');i.style.backgroundPosition=`${(e.number-1)%N/(N-1)*100}% ${((e.number-1)/N|0)/(Math.ceil(118/N)-1)*100}%`;return i}

export function cabinet(visit){
  let mode='halls',kelvin=298,year=1869
  const cells=elements.map(e=>{
    const b=button('chemCell',()=>visit(e.sign),make('small','',String(e.number)),small(e),make('strong','',e.sign),make('span','',of(e.name)))
    const [col,row]=cell(e.number);b.style.gridArea=`${row>7?row+1:row}/${col}`
    b.setAttribute('aria-label',`${e.number}, ${of(e.name)}`);b.title=of(e.name)
    return b
  })
  const choice=make('div','chemModes'),slide=make('label','chemSlide'),legend=make('p','chemLegend'),told=make('p','chemTold'),table=make('div','chemTable',...cells)
  table.append(...[[57,71,6],[89,103,7]].map(([a,b,row])=>{const l=make('span','chemGap',`${a}–${b}`);l.style.gridArea=`${row}/3`;return l}))
  choice.setAttribute('role','group');choice.setAttribute('aria-label',t('Colours of the table','Farben der Tafel'))
  const buttons=modes.map(([id,name])=>{const b=button('',()=>{mode=id;setUp()},of(name));b.setAttribute('aria-pressed',String(id===mode));return b})
  choice.append(...buttons)
  const mark=(color,text)=>{const i=make('i');i.style.background=color;return make('span','',i,text)}
  const range=(name,options,change)=>{
    const input=Object.assign(make('input'),{type:'range',...options}),out=make('output')
    const tell=()=>{out.textContent=change(input.valueAsNumber);input.setAttribute('aria-valuetext',out.textContent);input.style.setProperty('--pct',(input.valueAsNumber-input.min)/(input.max-input.min)*100+'%')}
    input.oninput=()=>{tell();paint()}
    slide.replaceChildren(make('span','',name),input,out);tell()
  }
  function setUp(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(modes[i][0]===mode)))
    slide.hidden=mode!=='state'&&mode!=='year'
    if(mode==='state')range(t('Temperature','Temperatur'),{min:0,max:6200,step:5,value:kelvin},v=>{kelvin=v;return `${num(v-273)} °C`})
    if(mode==='year')range(t('Year','Jahr'),{min:1650,max:2010,step:1,value:year},v=>{year=v;return String(v)})
    legend.replaceChildren(...(mode==='halls'?halls.map(h=>mark(h.tone,of(h.title))):mode==='state'?Object.values(states).map(([color,name])=>mark(color,of(name))):mode==='year'?[mark('#d9a441',t('found','gefunden')),mark('#39434b',t('still unknown','noch unbekannt'))]
      :[...(mode==='density'?[.1,1,5,10,20]:[1e-3,1,1e3,1e5,461e3]).map(v=>mark(mode==='density'?mix(v/22.6):mix(share(v)),mode==='density'?num(v,v<1?1:0)+' g/cm³':v<1?t('1 g in 1000 t','1 g in 1000 t'):v===1?t('1 g in a tonne','1 g je Tonne'):num(v/1e4,v<1e4?1:0)+' %')),mark('#39434b',t('unknown or next to nothing','unbekannt oder fast nichts'))]))
    paint()
  }
  const share=v=>(Math.log10(v)+4)/9.7
  function paint(){
    const count={solid:0,liquid:0,gas:0,'':0};let known=0
    elements.forEach((e,i)=>{
      const b=cells[i],state=stateAt(e,kelvin),is=yearOf(e)<=year
      count[state]++;known+=is
      const color=mode==='halls'?halls.find(h=>h.id===e.hall).tone:mode==='state'?states[state][0]:mode==='year'?(is?'#d9a441':'#39434b'):mode==='density'?(e.density?mix(e.density/22.6):'#39434b'):e.crust>1e-5?mix(share(e.crust)):'#39434b'
      b.style.setProperty('--own',color)
      b.classList.toggle('off',mode==='year'&&!is)
    })
    told.textContent=mode==='state'?t(`${count.solid} solid, ${count.liquid} liquid, ${count.gas} gases. For ${count['']} nobody has been able to measure it.`,`${count.solid} fest, ${count.liquid} flüssig, ${count.gas} gasförmig. Bei ${count['']} konnte es noch niemand messen.`)
      :mode==='year'?t(`${known} of 118 elements were known.`,`${known} von 118 Elementen waren bekannt.`)
      :mode==='density'?t('Osmium and iridium are the densest: a litre of them weighs more than 22 kilograms.','Osmium und Iridium sind am dichtesten: Ein Liter wiegt mehr als 22 Kilogramm.')
      :mode==='crust'?t('Oxygen and silicon make up almost three quarters of the crust. Gold is there with 4 grams in 1000 tonnes.','Sauerstoff und Silicium machen fast drei Viertel der Kruste aus. Gold kommt auf 4 Gramm in 1000 Tonnen.')
      :t('Tap a case to open it.','Tippen Sie auf eine Vitrine, um sie zu öffnen.')
  }
  setUp()
  const scroll=make('div','chemScroll',table)
  scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',t('Periodic table','Periodensystem'))
  return make('section','chemWall',make('div','chemIntro',make('h2','',t('Everything there is','Alles, was es gibt')),
    make('p','',t('118 elements make up the world, from hydrogen to oganesson. Each stands here behind glass, as it looks, and where nobody has ever seen one the jar is empty.','118 Elemente bilden die Welt, vom Wasserstoff bis zum Oganesson. Jedes steht hier hinter Glas, wie es aussieht, und wo noch niemand eines gesehen hat, bleibt die Glocke leer.'))),make('div','chemWallHead',choice,slide),scroll,legend,told)
}
