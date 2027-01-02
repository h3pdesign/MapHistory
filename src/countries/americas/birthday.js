import {button,make,of,t} from '../../biology/parts.js'

// Any day in the numbers of the Maya: the Long Count in dots and bars, the day of the 260 and the day of the 365.
// 13.0.0.0.0 4 Ajaw 8 Kumk’u is day 584,283 of the Julian count, 11 August 3114 BCE in our calendar, as most scholars have it (Goodman, Martínez, Thompson).
const START=584283,UNIX=2440588
export const units=[['bak’tun',144000],['k’atun',7200],['tun',360],['winal',20],['k’in',1]]
export const days=[['Imix',['water lily','Seerose']],['Ik’',['wind','Wind']],['Ak’bal',['night','Nacht']],['K’an',['ripe maize','reifer Mais']],['Chikchan',['serpent','Schlange']],['Kimi',['death','Tod']],['Manik’',['deer','Hirsch']],['Lamat',['star','Stern']],['Muluk',['water','Wasser']],['Ok',['dog','Hund']],['Chuwen',['monkey','Affe']],['Eb',['road','Weg']],['Ben',['reed','Schilf']],['Ix',['jaguar','Jaguar']],['Men',['eagle','Adler']],['Kib',['wax','Wachs']],['Kaban',['earth','Erde']],['Etz’nab',['flint','Feuerstein']],['Kawak',['storm','Gewitter']],['Ajaw',['lord','Herr']]]
export const months=['Pop','Wo','Sip','Sotz’','Sek','Xul','Yaxk’in','Mol','Ch’en','Yax','Sak','Keh','Mak','K’ank’in','Muwan','Pax','K’ayab','Kumk’u','Wayeb']
/** date: YYYY-MM-DD in our calendar. Gives count, the five places of the Long Count, number and day of the 260, day and month of the 365. */
export function maya(date){
  const count=Date.parse(date+'T00:00:00Z')/864e5+UNIX-START
  let rest=count
  const places=units.map(([,size])=>{const n=Math.floor(rest/size);rest-=n*size;return n})
  const year=(count+348)%365
  return {count,places,number:(count+3)%13+1,day:(count+19)%20,monthDay:year%20,month:Math.floor(year/20)}
}
/** A number below twenty: dots for ones, bars for fives, a shell for zero. */
export const signs=n=>({dots:n%5,bars:Math.floor(n/5)})
function numeral(n){
  const {dots,bars}=signs(n),el=make('span','amNumber')
  if(!n)el.append(make('i','amShell'))
  else el.append(...dots?[make('span','amDots',...Array.from({length:dots},()=>make('i')))]:[],...Array.from({length:bars},()=>make('b')))
  el.setAttribute('role','img');el.setAttribute('aria-label',String(n))
  return el
}
// The day that was typed in stays while the language changes. It never leaves the page.
let chosen=''
export function birthday(){
  const today=()=>new Date().toLocaleDateString('sv'),input=Object.assign(make('input'),{type:'date',min:'1583-01-01',max:'2999-12-31',value:chosen||'2000-01-01',id:'amDate'})
  const columns=make('div','amColumns'),said=make('div','gdSaid amSaid')
  said.setAttribute('aria-live','polite')
  function draw(){
    if(!input.value||!input.validity.valid)return
    chosen=input.value
    const {count,places,number,day,monthDay,month}=maya(chosen),[name,meaning]=days[day],now=maya(today())
    columns.replaceChildren(...places.map((n,i)=>make('div','amPlace',make('small','',units[i][0]),numeral(n),make('strong','',String(n)))),
      make('div','amPlace amDay',make('small','',t('of 260 days','von 260 Tagen')),numeral(number),make('strong','',number+' '+name)))
    const gone=now.count-count,next=260-gone%260,digits=n=>n.toLocaleString(t('en','de'))
    said.replaceChildren(make('h3','',places.join('.')),make('p','amName',`${number} ${name}, ${monthDay} ${months[month]}`),
      make('p','',t(`Counted from the beginning, ${digits(count)} days had passed. In the sacred year of 260 days it is the day ${number} ${name}, and ${name} stands for “${of(meaning)}”. In the year of the sun it is day ${monthDay} of the month ${months[month]}. Both together come back only after 52 years.`,`Seit dem Anfang waren ${digits(count)} Tage vergangen. Im heiligen Jahr aus 260 Tagen ist es der Tag ${number} ${name}, und ${name} steht für „${of(meaning)}“. Im Sonnenjahr ist es Tag ${monthDay} des Monats ${months[month]}. Beides zusammen kehrt erst nach 52 Jahren wieder.`)),
      ...gone>0?[make('p','',t(`Since then ${digits(gone)} days have passed. The next ${number} ${name}, your birthday in the 260-day count, is in ${next} days.`,`Seitdem sind ${digits(gone)} Tage vergangen. Der nächste Tag ${number} ${name}, Ihr Geburtstag in der Zählung der 260 Tage, ist in ${next} Tagen.`))]:[])
  }
  input.oninput=draw
  const pick=(date,...words)=>button('cmLink',()=>{input.value=date();draw()},t(...words))
  draw()
  const label=Object.assign(make('label','',t('Your day','Ihr Tag')),{htmlFor:'amDate'})
  return make('div','bench amBench',make('div','amStele',columns),make('div','gdStep',make('div','amAsk',label,input),make('div','amPicks',pick(today,'Today','Heute'),pick(()=>'1969-07-20','First Moon landing','Erste Mondlandung'),pick(()=>'2012-12-21','The day a cycle ended','Das Ende eines Zyklus')),said,
    make('p','bnNote',t('A dot is one, a bar five, a shell zero. Each place counts twenty times the one to its right, only the winal eighteen times, so that a tun comes close to a year. Reckoned with the usual correlation 584283; some scholars put every date two or three days later. The day you type in stays on this page.','Ein Punkt ist eins, ein Balken fünf, eine Muschel null. Jede Stelle zählt das Zwanzigfache der nächsten, nur ein Tun hat achtzehn Winal, damit er einem Jahr nahekommt. Gerechnet mit der üblichen Korrelation 584283, manche Forscher setzen jedes Datum zwei oder drei Tage später an. Der eingegebene Tag bleibt auf dieser Seite.'))))
}
