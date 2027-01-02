import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {language} from '../../i18n.js'
import {button,make,of,t} from '../../biology/parts.js'

// The charts of the museum of money, drawn as SVG at the width there is, all on the same light paper in every colour look.
const place=()=>language==='de'?'de-DE':'en-GB',number=(n,digits=2)=>n.toLocaleString(place(),{maximumFractionDigits:digits})
const safe=words=>String(words).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const text=(x,y,words,cls='',more='')=>`<text x="${x}" y="${y}" class="${cls}" ${more}>${safe(words)}</text>`
const end='text-anchor="end"',middle='text-anchor="middle"'
const mark=(words,inner)=>`<g role="img" tabindex="0" aria-label="${safe(words)}"><title>${safe(words)}</title>${inner}</g>`
const sheet=(w,h,label,inner)=>`<svg class="mnChart" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="${safe(label)}">${inner}</svg>`
/** A sheet of paper with a title, a chart that is drawn again when the width changes, and words below it. */
function paper({title,lead,draw,after=[],sources=[]}){
  const host=make('div','mnDraw'),el=make('section','mnPaper',make('h3','',title),lead&&make('p','',lead),host,...after,
    sources.length>0&&make('p','mnFrom',t('Sources: ','Quellen: '),...sources.flatMap(([name,href],i)=>[i?', ':'',Object.assign(make('a','',name),{href,target:'_blank',rel:'noopener'})])))
  if(draw){
    let wide=0
    new ResizeObserver(([e])=>{const w=Math.round(e.contentRect.width);if(w>0&&w!==wide){wide=w;host.innerHTML=draw(w)}}).observe(host)
  }
  return el
}

const silver=[
  [['Augustus','Augustus'],'27 BCE',98],[['Nero, after his reform','Nero, nach seiner Reform'],'64',93],[['Vespasian','Vespasian'],'70s',89],[['Trajan, after his cut','Trajan, nach seiner Kürzung'],'107',89.5],
  [['Antoninus Pius','Antoninus Pius'],'148',83.5],[['Commodus, at the end','Commodus, am Ende'],'192',71],[['Septimius Severus','Septimius Severus'],'200',57],[['Trajan Decius','Trajan Decius'],'250',41],
  [['Gallienus','Gallienus'],'260',15],[['Gallienus, at the end','Gallienus, am Ende'],'268',5]]
const when={'27 BCE':['from 27 BCE','ab 27 v. Chr.'],'70s':['after 69','nach 69'],200:['after 193','nach 193'],250:['about 250','um 250'],192:['about 192','um 192']}
/** How the silver left the Roman coins. */
export const silverChart=()=>paper({title:t('How the silver left the coin','Wie das Silber aus der Münze verschwand'),
  lead:t('Share of silver in the denarius, from Decius on in the double denarius. The brown part is copper.','Anteil des Silbers im Denar, ab Decius im Doppeldenar. Der braune Teil ist Kupfer.'),
  draw(w){
    const row=44,wide=w-6,h=silver.length*row
    return sheet(w,h,t('Share of silver in Roman coins','Silberanteil römischer Münzen'),silver.map(([name,year,share],i)=>{
      const y=i*row,at=when[year]?of(when[year]):year,value=share===5?t('5 % or less','höchstens 5 %'):number(share,1)+' %'
      return mark(`${of(name)}, ${at}: ${value}`,`<rect y="${y}" width="${w}" height="${row}" fill="transparent"/>${text(0,y+15,of(name))}${text(w,y+15,value,'value',end)}
        ${w>420?text(w-92,y+15,at,'small',end):''}<rect x="0" y="${y+22}" width="${wide}" height="13" rx="2" class="mnCopper"/><rect x="0" y="${y+22}" width="${wide*share/100}" height="13" rx="2" class="mnSilver"/>`)
    }).join(''))
  },
  after:[make('p','',t('The coins kept their names and faces. Only the metal changed, and prices followed. Under Gallienus a thin wash of silver covered a coin of copper.','Namen und Gesichter der Münzen blieben. Nur das Metall änderte sich, und die Preise folgten. Unter Gallienus lag eine dünne Silberhaut über einer Münze aus Kupfer.'))],
  sources:[['NGC Ancients, The Decline of Roman Silver Coinage','https://www.ngccoin.com/news/article/6842/NGC-ancient-coins/']]})

// The bill of exchange that John Munro explains: Bruges, 12 December 1399, and the way back from Barcelona.
const bill=[
  [[],['Two men who want the same','Zwei, die sich brauchen'],['Jacopo Goscio has money lying idle in Bruges. The firm of Orlandini and Benizi, also in Bruges, needs money now and has a partner in Barcelona. Carrying coins through France would take weeks and might end at a robber’s knife.','Jacopo Goscio hat in Brügge Geld liegen. Die Firma Orlandini und Benizi, ebenfalls in Brügge, braucht jetzt Geld und hat einen Partner in Barcelona. Münzen durch Frankreich zu tragen dauert Wochen und kann am Messer eines Räubers enden.']],
  [['a'],['Money against paper','Geld gegen Papier'],['On 12 December 1399 Goscio hands over 600 écus. He gets no promissory note but a letter to Barcelona: pay this sum, in the money of your city.','Am 12. Dezember 1399 übergibt Goscio 600 Écus. Dafür bekommt er keinen Schuldschein, sondern einen Brief nach Barcelona: Zahlt diese Summe, im Geld eurer Stadt.']],
  [['b'],['Only the letter travels','Nur der Brief reist'],['On 11 January Francesco da Prato in Barcelona accepts the bill. He has a month to find the money.','Am 11. Januar nimmt Francesco da Prato in Barcelona den Wechsel an. Er hat einen Monat Zeit, das Geld zu beschaffen.']],
  [['c'],['Paid by the stroke of a pen','Bezahlt mit einem Federstrich'],['On 11 February Domenico Sancio, Goscio’s man, receives 312 pounds 10 shillings of Barcelona, at 10 shillings and 5 pence for the écu. It is a transfer at the bank. Still no coin has moved.','Am 11. Februar erhält Domenico Sancio, Goscios Mann, 312 Pfund 10 Schilling von Barcelona, den Écu zu 10 Schilling und 5 Pfennig. Es ist eine Umbuchung bei der Bank. Noch immer ist keine Münze gereist.']],
  [['d'],['And back again','Und wieder zurück'],['The next day Sancio buys a bill on Bruges with the whole sum. This time the écu stands at 10 shillings.','Am nächsten Tag kauft Sancio für die ganze Summe einen Wechsel auf Brügge. Diesmal steht der Écu bei 10 Schilling.']],
  [['e'],['25 écus more','25 Écus mehr'],['On 11 April Goscio is paid 625 écus. He has earned 25, which is 12.5 per cent a year. The Church forbade interest on loans. This was trade in foreign money, and its gain was not certain in advance.','Am 11. April bekommt Goscio 625 Écus ausgezahlt. Er hat 25 verdient, das sind 12,5 Prozent im Jahr. Zinsen auf Darlehen verbot die Kirche. Dies war Handel mit fremdem Geld, und der Gewinn stand vorher nicht fest.']]]
/** The bill of exchange, step by step. */
export function billSteps(){
  let at=0
  const host=make('div','mnDraw'),head=make('strong'),words=make('p'),count=make('span','mnCount')
  const go=step=>{at=step;paint()},back=button('icon',()=>go(at-1),createElement(ArrowLeft)),on=button('cmLink',()=>go(at<bill.length-1?at+1:0))
  let wide=0
  const draw=w=>{
    const side=Math.min(190,(w-40)/2),x=[0,w-side],h=250,lit=new Set(bill.slice(0,at+1).flatMap(s=>s[0])),now=bill[at][0]
    const who=(i,y,name,role)=>`<rect x="${x[i]}" y="${y}" width="${side}" height="58" rx="6" class="mnMan"/>${text(x[i]+side/2,y+25,name,'',middle)}${text(x[i]+side/2,y+43,of(role),'small',middle)}`
    const line=(key,d)=>`<path d="${d}" class="mnWay${lit.has(key)?' lit':''}${now.includes(key)?' now':''}" marker-end="url(#mnTip${lit.has(key)?now.includes(key)?'Now':'Lit':''})"/>`
    const tip=(id,cls)=>`<marker id="mnTip${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" class="${cls}"/></marker>`
    const m=side/2,l=x[0]+side+3,r=x[1]-3
    return sheet(w,h,t('Who pays whom','Wer zahlt wem'),`<defs>${tip('','mnTipOff')}${tip('Lit','mnTipLit')}${tip('Now','mnTipNow')}</defs>
      ${text(x[0]+m,16,t('Bruges','Brügge'),'city',middle)}${text(x[1]+m,16,'Barcelona','city',middle)}
      ${who(0,36,'Goscio',['gives money','gibt Geld'])}${who(0,172,'Orlandini',['writes the bill','stellt aus'])}${who(1,172,'Da Prato',['must pay','muss zahlen'])}${who(1,36,'Sancio',['is paid','wird bezahlt'])}
      ${line('a',`M${x[0]+m} 96V169`)}${line('b',`M${l} 201H${r}`)}${line('c',`M${x[1]+m} 170V97`)}${line('d',`M${r} 58H${l}`)}${line('e',`M${r} 74H${l}`)}`)
  }
  function paint(){
    const [,title,say]=bill[at]
    head.textContent=`${at+1}. ${of(title)}`;words.textContent=of(say);count.textContent=`${at+1} / ${bill.length}`
    back.disabled=!at;on.replaceChildren(at<bill.length-1?t('Next step','Nächster Schritt'):t('From the start','Von vorn'),createElement(ArrowRight))
    if(wide)host.innerHTML=draw(wide)
  }
  back.ariaLabel=back.title=t('Step back','Schritt zurück')
  new ResizeObserver(([e])=>{const w=Math.round(e.contentRect.width);if(w>0&&w!==wide){wide=w;paint()}}).observe(host)
  const told=make('div','mnTold',head,words);told.setAttribute('aria-live','polite')
  const el=paper({title:t('Money that need not travel','Geld, das nicht reisen muss'),lead:t('A real bill of exchange of 1399, in six steps.','Ein echter Wechsel von 1399 in sechs Schritten.'),after:[told,make('div','mnSteps',back,on,count)],
    sources:[['John H. Munro, The Medieval Bill of Exchange, University of Toronto','https://www.economics.utoronto.ca/munro5/BILLEXCH.htm']]})
  el.querySelector('.mnDraw').replaceWith(host)
  paint()
  return el
}

const bulbs=[[0,125,['31 Dec. 1636','31. Dez. 1636']],[22,292,['22 Jan. 1637','22. Jan. 1637']],[32,1500,['1 Feb.','1. Feb.']],[37,1100,['6 Feb.','6. Feb.']]]
/** A line over unequal distances, with each point named. points are [place, value, words, name]. */
function curve(w,points,{high=250,top:most,unit,label,from=points[0][0],to=points.at(-1)[0],grid,years=[],low=()=>true}){
  const left=w<430?44:54,right=w-(w<430?34:46),top=26,x=p=>left+(p-from)/(to-from)*(right-left),y=n=>high-n/most*(high-top)
  return sheet(w,high+30,label,grid.map(n=>`<path d="M${left} ${y(n)}H${w}" class="mnGrid"/>${text(left-6,y(n)+4,number(n,0),'small',end)}`).join('')+text(0,12,unit,'small')
    +`<path d="M${points.map(([p,n])=>`${x(p)} ${y(n)}`).join('L')}" class="mnLine"/><path d="M${left} ${high}H${w}" class="mnBase"/>`
    +years.map(year=>text(x(year),high+18,year,'small',middle)).join('')+points.map(([p,n,words,name,side])=>{
      const shown=w>=430||low(p),[dx,anchor]=side==='left'?[-9,end]:side==='right'?[9,'']:side==='below'?[7,'']:[0,middle]
      return mark(`${of(words)}: ${number(n)}`,`<circle cx="${x(p)}" cy="${y(n)}" r="14" fill="transparent"/><circle cx="${x(p)}" cy="${y(n)}" r="4.5" class="mnDot"/>${shown?text(x(p)+dx,y(n)+(side==='below'?14:side?4:-11),name||number(n,0),'value halo',anchor):''}${shown&&!years.length?text(x(p),high+18,of(words),'small',p===from?'':p===to?end:middle):''}`)
    }).join(''))
}
export const tulipChart=()=>paper({title:t('Five weeks in Haarlem','Fünf Wochen in Haarlem'),
  lead:t('Price of a pound of Switsers, a plain and common tulip, in guilders. A master carpenter earned about 370 a year.','Preis für ein Pfund Switsers, eine schlichte und häufige Tulpe, in Gulden. Ein Zimmermeister verdiente etwa 370 im Jahr.'),
  draw:w=>curve(w,bulbs.map(([p,n,words],i)=>[p,n,words,undefined,i===2?'left':i===3?'right':undefined]),{top:1650,grid:[500,1000,1500],unit:t('guilders','Gulden'),label:t('Price of Switsers','Preis der Switsers'),low:p=>p!==32}),
  after:[make('dl','mnMyth',...[
    [['“The whole country gambled.”','„Das ganze Land spekulierte.“'],['In Haarlem, a town of about 42,000, about 285 people can be traced in the trade. Only 37 buyers anywhere paid more than 400 guilders, nearly all of them rich merchants.','In Haarlem mit etwa 42.000 Einwohnern lassen sich rund 285 Händler nachweisen. Nur 37 Käufer überhaupt zahlten mehr als 400 Gulden, fast alle reiche Kaufleute.']],
    [['“Thousands were ruined.”','„Tausende wurden ruiniert.“'],['Hardly a bankruptcy can be tied to tulips. Most bulbs were still in the ground and had not been paid for, so most of the losses stood on paper.','Kaum ein Bankrott lässt sich auf Tulpen zurückführen. Die meisten Zwiebeln steckten noch in der Erde und waren nicht bezahlt, also standen die meisten Verluste auf dem Papier.']],
    [['“The crash broke the economy.”','„Der Krach lähmte die Wirtschaft.“'],['Dutch trade went on growing until the middle of the century. What broke was trust between people who had shaken hands on a price.','Der niederländische Handel wuchs bis zur Mitte des Jahrhunderts weiter. Zerbrochen war das Vertrauen zwischen Leuten, die sich auf einen Preis die Hand gegeben hatten.']]
  ].flatMap(([a,b])=>[make('dt','',of(a)),make('dd','',of(b))]))],
  sources:[['Anne Goldgar in History Today','https://www.historytoday.com/miscellanies/tulipmania-overblown-crisis'],['Encyclopaedia Romana, University of Chicago','https://penelope.uchicago.edu/~grout/encyclopaedia_romana/aconite/tulipomania.html']]})

const loaves=[[['December 1919','Dezember 1919'],.8],[['January 1923','Januar 1923'],250],[['August 1923','August 1923'],69e3],[['September 1923','September 1923'],1.5e6],[['October 1923','Oktober 1923'],174e6],[['November 1923','November 1923'],201e9]]
const dollars=[[['July 1914','Juli 1914'],4.2],[['January 1919','Januar 1919'],8.9],[['January 1922','Januar 1922'],191.8],[['January 1923','Januar 1923'],17972],[['August 1923','August 1923'],4620455],[['15 November 1923','15. November 1923'],4.2e12]]
/** Each step to the right is ten times more. */
function tens(w,rows,label,pow){
  const row=44,x=n=>Math.max(3,Math.log10(n*10)/pow*w)
  return sheet(w,rows.length*row+4,label,Array.from({length:pow},(_,i)=>`<path d="M${(i+1)/pow*w} 0V${rows.length*row}" class="mnGrid"/>`).join('')+rows.map(([name,n],i)=>{
    const value=number(n)+' M',y=i*row
    return mark(`${of(name)}: ${number(n)} Mark`,`<rect y="${y}" width="${w}" height="${row}" fill="transparent"/>${text(0,y+15,of(name),'halo')}${text(w,y+15,value,'value halo',end)}<rect y="${y+22}" width="${x(n)}" height="13" rx="2" class="mnRed"/>`)
  }).join(''))
}
export const marksChart=()=>paper({title:t('The price of a loaf','Was ein Brot kostete'),lead:t('In marks. The scale is unusual: from one line to the next the price is ten times as high. If the first bar were 2 millimetres long on an ordinary scale, the last would reach beyond the Moon.','In Mark. Der Maßstab ist ungewöhnlich: Von Linie zu Linie ist der Preis zehnmal so hoch. Wäre der erste Balken in einem gewöhnlichen Maßstab 2 Millimeter lang, reichte der letzte bis hinter den Mond.'),
  draw:w=>tens(w,loaves,t('Price of a loaf of bread','Preis für ein Brot'),14),
  after:[make('h3','',t('And a dollar','Und ein Dollar')),(()=>{const host=make('div','mnDraw');let wide=0;new ResizeObserver(([e])=>{const v=Math.round(e.contentRect.width);if(v>0&&v!==wide){wide=v;host.innerHTML=tens(v,dollars,t('Price of one US dollar','Preis eines US-Dollars'),14)}}).observe(host);return host})(),
    make('p','',t('On 15 November 1923 a new money began, the Rentenmark. One of them stood for a trillion old marks, a one with twelve noughts.','Am 15. November 1923 begann ein neues Geld, die Rentenmark. Eine davon stand für eine Billion alte Mark, eine Eins mit zwölf Nullen.'))],
  sources:[['Deutscher Bundestag, Hyperinflation in Deutschland 1923','https://www.bundestag.de/parlament/geschichte/100-jahre-weimar/hyperinflation-970722'],['David Luebke, University of Oregon','https://pages.uoregon.edu/dluebke/NaziGermany443/InflationOverhead.htm']]})

const dow=[[1921.6,63,['Aug. 1921','Aug. 1921'],'right'],[1929.67,381.17,['3 Sept. 1929','3. Sept. 1929']],[1929.87,199,['mid-Nov. 1929','Mitte Nov. 1929'],'right'],[1932.52,41.22,['8 July 1932','8. Juli 1932'],'below'],[1954.9,381.17,['Nov. 1954','Nov. 1954']]]
export const dowChart=()=>paper({title:t('Twenty-five years to climb back','Fünfundzwanzig Jahre bis zurück nach oben'),
  lead:t('The Dow Jones index of New York at its turning points. Between them the line is simply drawn straight.','Der Dow-Jones-Index von New York an seinen Wendepunkten. Dazwischen ist die Linie einfach gerade gezogen.'),
  draw:w=>curve(w,dow.map(([p,n,words,side])=>[p,n,words,number(n,0)+' · '+of(words),side]),{from:1920,to:1956,top:410,years:[1920,1930,1940,1950],grid:[100,200,300,400],unit:t('points','Punkte'),label:t('Dow Jones index','Dow-Jones-Index')}),
  after:[make('p','',t('On Monday, 28 October 1929, shares lost nearly 13 per cent in one day, on Tuesday nearly 12 more. By the middle of November almost half the value was gone, and the floor came only in 1932, 89 per cent below the peak.','Am Montag, dem 28. Oktober 1929, verloren die Aktien an einem Tag fast 13 Prozent, am Dienstag fast 12 weitere. Mitte November war fast die Hälfte des Wertes weg, und der Boden kam erst 1932, 89 Prozent unter dem Höchststand.'))],
  sources:[['Federal Reserve History, Stock Market Crash of 1929','https://www.federalreservehistory.org/essays/stock-market-crash-of-1929']]})
