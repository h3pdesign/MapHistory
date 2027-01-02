import {createElement,Dices} from 'lucide'
import {button,make,t} from '../../biology/parts.js'

// Numbers on a khipu, after Leland Locke and Marcia Ascher: tens upon tens from the main cord down to the end, single knots for the higher places,
// a long knot with as many turns as there are ones, and a figure-eight for a single one. An empty place is zero. A cord above the main cord adds up those below it.
export const MOST=9999
/** The knots of a number from the top: [place, kind, how many]. place 3 are the thousands, 0 the ones. kind: single, long or eight. */
export const tied=n=>String(n).padStart(4,'0').split('').map((d,i)=>[3-i,i<3?'single':d==='1'?'eight':'long',+d]).filter(([,,many])=>many)
const MAIN=250,SPOT=[590,505,420,335],cords=[[170,'#c79a5b'],[300,'#9a5a3c'],[430,'#e2cfa6']],TOP=[560,'#8d9a6b']
function knot(x,y,kind,many,colour){
  if(kind==='eight')return `<g class="amKnot"><path d="M${x} ${y-13}c-13 4-13 11 0 13s13 9 0 13m0-26c13 4 13 11 0 13s-13 9 0 13" fill="none" stroke="${colour}" stroke-width="6"/></g>`
  if(kind==='long')return `<g class="amKnot">${Array.from({length:many},(_,i)=>`<rect x="${x-9}" y="${y-many*3.5+i*7}" width="18" height="7.5" rx="3.7" fill="${colour}"/>`).join('')}</g>`
  return `<g class="amKnot">${Array.from({length:many},(_,i)=>`<ellipse cx="${x}" cy="${y+(i-(many-1)/2)*8.5}" rx="8.5" ry="5" fill="${colour}"/>`).join('')}</g>`
}
const cord=(x,colour,n,up)=>{
  const y=p=>up?MAIN-(SPOT[p]-MAIN)*.6:SPOT[p]
  return `<path d="M${x} ${MAIN}${up?`V22`:`C${x+6} 380 ${x-6} 520 ${x} 690`}" stroke="${colour}" class="amCord"/>`+tied(n).map(([p,kind,many])=>up?`<g transform="translate(${x} ${y(p)}) scale(1 .62)">${knot(0,0,kind,many,colour)}</g>`:knot(x,y(p),kind,many,colour)).join('')
}
export function drawing(numbers,hide){
  const sum=numbers.reduce((a,b)=>a+b,0),names=[t('ones','Einer'),t('tens','Zehner'),t('hundreds','Hunderter'),t('thousands','Tausender')]
  return SPOT.map((y,p)=>`<path d="M78 ${y}H640" class="amLine"/><text x="70" y="${y+5}" text-anchor="end">${names[p]}</text>`).join('')+
    `<path d="M40 ${MAIN-5}Q350 ${MAIN+9} 660 ${MAIN-4}" class="amMain"/>`+cords.slice(0,numbers.length).map(([x,colour],i)=>cord(x,colour,numbers[i])+(hide?'':`<text x="${x}" y="722" class="amSum" text-anchor="middle">${numbers[i]}</text>`)).join('')+
    (numbers.length>1?cord(TOP[0],TOP[1],sum,true)+`<text x="${TOP[0]+18}" y="40" class="amSum">${sum}</text><text x="${TOP[0]+18}" y="62">${t('all together','zusammen')}</text>`:'')
}
const SVG='http://www.w3.org/2000/svg'
let numbers=[1532,207,41]
export function knots(){
  const svg=document.createElementNS(SVG,'svg');svg.setAttribute('class','amKhipu');svg.setAttribute('viewBox','0 0 700 735');svg.setAttribute('role','img')
  const fields=numbers.map((n,i)=>{
    const input=Object.assign(make('input'),{type:'number',min:0,max:3333,step:1,value:n,inputMode:'numeric'})
    input.setAttribute('aria-label',t(`Number on cord ${i+1}`,`Zahl an Schnur ${i+1}`))
    input.oninput=()=>{numbers[i]=Math.min(3333,Math.max(0,Math.floor(+input.value)||0));own()}
    input.onchange=()=>{input.value=numbers[i]}
    return input
  })
  const ask=make('p'),guess=Object.assign(make('input'),{type:'number',min:0,max:MOST,inputMode:'numeric'}),verdict=make('p','amName'),check=button('cmLink gdNext',()=>answer(),t('Check','Prüfen'))
  guess.setAttribute('aria-label',t('The number you read','Die Zahl, die Sie lesen'));verdict.setAttribute('role','status')
  const riddle=make('div','amRiddle',ask,make('div','amAsk',guess,check),verdict)
  let secret=null
  function own(){secret=null;riddle.hidden=true;svg.innerHTML=drawing(numbers);svg.setAttribute('aria-label',t('Cords with the numbers ','Schnüre mit den Zahlen ')+numbers.join(', '))}
  function test(){
    secret=Math.floor(Math.random()*(MOST-10))+10
    riddle.hidden=false;guess.value='';verdict.textContent=''
    ask.textContent=t('One cord, one number. Which is it?','Eine Schnur, eine Zahl. Welche ist es?')
    svg.innerHTML=drawing([secret],true);svg.setAttribute('aria-label',t('A cord with a number to read','Eine Schnur mit einer Zahl zum Lesen'))
    guess.focus({preventScroll:true})
  }
  function answer(){
    if(secret===null||guess.value==='')return
    const right=+guess.value===secret
    verdict.textContent=right?t('Right. You would have made a keeper of the khipu.','Richtig. Aus Ihnen wäre ein Hüter der Khipu geworden.'):t('Not yet. Count from the top, and look for places without a knot.','Noch nicht. Zählen Sie von oben, und achten Sie auf Stellen ohne Knoten.')
    if(right)svg.innerHTML=drawing([secret])
  }
  guess.onkeydown=e=>{if(e.key==='Enter')answer()}
  own()
  return make('div','bench amBench',make('div','amBoard',svg),make('div','gdStep',make('div','gdSaid',make('h3','',t('Type a number, and it is tied','Zahl eingeben, und sie wird geknotet')),
    make('p','',t('Read each cord from top to bottom. A group of simple knots is one digit. At the bottom sit the ones, as a long knot with as many turns. A single one is a figure of eight. Where a place has no knot, it is zero. The green cord that points upwards adds up the other three. Clerks checked their sums in just this way.','Lesen Sie jede Schnur von oben nach unten. Eine Gruppe einfacher Knoten ist eine Ziffer. Unten sitzen die Einer, als langer Knoten mit ebenso vielen Windungen. Eine einzelne Eins ist ein Achterknoten. Fehlt an einer Stelle der Knoten, ist sie null. Die grüne Schnur, die nach oben zeigt, zählt die drei anderen zusammen. Genau so prüften Beamte ihre Rechnungen.'))),
    make('div','amAsk amThree',fields),make('div','gdMoves',button('cmLink',test,createElement(Dices),t('Now read one yourself','Nun selbst eine lesen')),button('cmLink',own,t('Back to my numbers','Zurück zu meinen Zahlen'))),riddle,
    make('p','bnNote',t('After the reading of Leland Locke and Marcia Ascher. The colours are chosen freely. Real khipus can have hundreds of cords.','Nach der Lesung von Leland Locke und Marcia Ascher. Die Farben sind frei gewählt. Echte Khipu haben bis zu mehrere hundert Schnüre.'))))
}
