import {button,make,of,t} from '../../biology/parts.js'

// The cholera of 1854 around Broad Street to try out: one taps where the source might be, then the pumps show and every death is counted to the pump nearest to it.
// cholera.json comes from the data set of the R package HistData (Snow.deaths, Snow.pumps, Snow.streets), digitised by Rusty Dodson and Waldo Tobler: 578 deaths, 13 pumps, the streets
// as one path, 50 units to one of theirs, y turned downwards. docs/country-museums.md says what is uncertain.
const names=[['Oxford Market','Oxford Market'],['Castle Street East','Castle Street East'],['Oxford Street, west','Oxford Street, West'],['Oxford Street, east','Oxford Street, Ost'],['Great Marlborough Street','Great Marlborough Street'],['Crown Chapel','Crown Chapel'],['Broad Street','Broad Street'],['Warwick Street','Warwick Street'],['Bridle Street','Bridle Street'],['South Soho','Süd-Soho'],['Dean Street','Dean Street'],['Coventry Street','Coventry Street'],['Vigo Street','Vigo Street']]
export const broad=6
const box=[846,810]
export const nearest=(pumps,x,y)=>pumps.reduce((best,[,a,b],i)=>{const d=Math.hypot(a-x,b-y);return d<best[1]?[i,d]:best},[0,1/0])[0]
const svg=(tag,to)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const key in to)el.setAttribute(key,to[key]);return el}

export function choleraMap(){
  const map=svg('svg',{viewBox:`-6 -6 ${box[0]+12} ${box[1]+12}`,role:'img','aria-label':t('Map of the streets around Broad Street in 1854, with a dot for every death','Karte der Straßen um die Broad Street 1854, mit einem Punkt für jeden Toten')})
  const say=make('p','chSay'),list=make('div','chPumps'),show=button('chShow',()=>reveal(),t('Show the water pumps','Die Wasserpumpen zeigen'))
  say.setAttribute('role','status')
  const ask=()=>t('Every dot is a person who died. Tap the map where you think the poison comes from.','Jeder Punkt ist ein Mensch, der starb. Tippen Sie dorthin, wo Sie die Quelle vermuten.')
  say.textContent=ask()
  const dots=svg('g',{class:'chDots'}),marks=svg('g',{class:'chMarks'}),streets=svg('path',{class:'chStreets'})
  map.append(streets,dots,marks)
  let data,of578,guess,open=false
  const ready=import('./cholera.json').then(({default:own})=>{
    data=own
    streets.setAttribute('d',own.streets)
    of578=own.pumps.map(()=>0)
    for(let i=0;i<own.deaths.length;i+=2){
      const [x,y]=[own.deaths[i],own.deaths[i+1]],pump=nearest(own.pumps,x,y)
      of578[pump]++
      dots.append(svg('circle',{cx:x,cy:y,r:4.2,'data-pump':pump}))
    }
  }).catch(error=>{console.warn('The map of the cholera cannot be loaded.',error);say.textContent=t('The map could not be loaded.','Die Karte konnte nicht geladen werden.')})
  function choose(own){
    for(const dot of dots.children)dot.classList.toggle('on',+dot.dataset.pump===own)
    for(const mark of marks.querySelectorAll('.chPump'))mark.classList.toggle('on',+mark.dataset.pump===own)
    for(const b of list.children)b.setAttribute('aria-pressed',+b.dataset.pump===own)
    const n=of578[own],name=of(names[own]),total=data.deaths.length/2
    say.textContent=t(`${n} of ${total} people who died lived nearer to the pump ${name} than to any other.`,`${n} von ${total} Toten wohnten näher an der Pumpe ${name} als an jeder anderen.`)
  }
  async function reveal(){
    await ready
    if(!data)return
    if(!open){
      open=true;show.hidden=true;map.classList.add('open')
      data.pumps.forEach(([,x,y],i)=>{
        const mark=svg('g',{class:'chPump','data-pump':i,transform:`translate(${x} ${y})`})
        mark.append(svg('circle',{r:13}),svg('path',{d:'M0-8C4-2 5 0 5 3A5 5 0 0 1-5 3C-5 0-4-2 0-8Z'}))
        mark.addEventListener('click',event=>{event.stopPropagation();choose(i)})
        marks.append(mark)
      })
      list.append(...names.map((name,i)=>{const b=button('',()=>choose(i),of(name),make('i','',String(of578[i])));b.dataset.pump=i;return b}).sort((a,b)=>of578[b.dataset.pump]-of578[a.dataset.pump]))
      after.hidden=false
    }
    choose(broad)
    if(!guess)return
    const own=nearest(data.pumps,...guess),words=of(names[own])
    say.prepend(own===broad?t('You were right: your point lies nearest to the pump in Broad Street. ','Richtig: Ihr Punkt liegt am nächsten an der Pumpe in der Broad Street. '):t(`Your point lies nearest to the pump ${words}. Snow suspected another one. `,`Ihr Punkt liegt am nächsten an der Pumpe ${words}. Snow hatte eine andere im Verdacht. `))
  }
  map.addEventListener('click',event=>{
    const at=new DOMPoint(event.clientX,event.clientY).matrixTransform(map.getScreenCTM().inverse())
    guess=[at.x,at.y]
    marks.querySelector('.chGuess')?.remove()
    marks.prepend(svg('path',{class:'chGuess',transform:`translate(${at.x} ${at.y})`,d:'M-9-9 9 9M9-9-9 9'}))
    reveal()
  })
  const after=make('div','chAfter',
    make('p','',t('Two gaps made Snow certain. In the workhouse, in the middle of it all, only 5 of 535 inmates died: it had a well of its own. And in the brewery in Broad Street none of more than seventy men fell badly ill. They were given beer, and the brewery had its own well too.','Zwei Lücken überzeugten Snow. Im Armenhaus, mitten im Gebiet, starben nur 5 von 535 Bewohnern: Es hatte einen eigenen Brunnen. Und in der Brauerei in der Broad Street wurde von über siebzig Männern keiner schwer krank. Sie bekamen Bier, und auch die Brauerei hatte ihren eigenen Brunnen.')),
    make('p','',t('Later it was found that a leaking cesspit lay close beside the well of the pump. Someone had washed the nappies of a sick baby there.','Später fand man direkt neben dem Brunnenschacht eine undichte Sickergrube. Dort hatte jemand die Windeln eines kranken Babys ausgewaschen.')))
  after.hidden=true
  return make('section','chLab',make('div','chSheet',map),make('div','chSide',make('h3','',t('Hunt the cholera','Die Cholera suchen')),make('p','chWhen',t('Soho, London, September 1854','Soho, London, September 1854')),say,show,list,after,
    make('p','chFrom',t('Nearest means the straight line here; Snow went by the way on foot. 578 of the 616 deaths are known by address. Data: Snow’s map, digitised by Rusty Dodson and Waldo Tobler, ','Nah heißt hier Luftlinie, Snow rechnete nach dem Fußweg. Von 616 Toten sind 578 mit Adresse bekannt. Daten: Snows Karte, digitalisiert von Rusty Dodson und Waldo Tobler, '),Object.assign(make('a','','HistData'),{href:'https://cran.r-project.org/web/packages/HistData/vignettes/Snow_deaths-duplicates.html',target:'_blank',rel:'noopener'}),'.')))
}
