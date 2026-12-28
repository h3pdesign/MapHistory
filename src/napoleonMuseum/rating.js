import {createElement,ExternalLink,Flame,Map as MapIcon,Package,Scale,Swords,ThumbsDown,ThumbsUp} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {event,pieces} from './halls.js'
import {marshals,neutral,ranking,rate,scale,tally} from './marshals.js'
import pictures from './pictures.json'
import '../rulerProfile.css'

// How capable were the marshals? The board on the page of each one and the list of all 26 in their hall.
// marshals.js has the marks and the calculation. The look is that of the ratings of rulers, rulerProfile.css.
const titles=[['Command of an army','Führung einer Armee'],['Skill on the battlefield','Können auf dem Schlachtfeld'],['Organisation and supply','Organisation und Versorgung'],['Courage and example','Mut und Vorbild'],['Judgement and reliability','Urteil und Verlässlichkeit']],signs=[MapIcon,Swords,Package,Flame,Scale]
const short=[['Battles','Schlachten'],['Army','Armee'],['Tactics','Taktik'],['Supply','Versorgung'],['Courage','Mut'],['Sense','Urteil']]
const results={won:['Won','Gewonnen'],open:['Undecided','Unentschieden'],lost:['Lost','Verloren']},kinds=Object.keys(results)
const choices={even:['All alike','Alles gleich'],battles:['Battles only','Nur Schlachten'],army:['Leading an army','Eine Armee führen'],corps:['Leading a corps','Ein Korps führen']}
// The choice holds in the hall and on all pages.
let view='even'
const icon=node=>createElement(node,{'aria-hidden':'true'}),name=id=>of(pieces.get(id).name)
const number=(n,digits=0)=>n.toLocaleString(t('en','de'),{minimumFractionDigits:digits,maximumFractionDigits:digits})
const face=id=>{const [w,h]=pictures[id];return Object.assign(new Image(w,h),{src:`./napoleon/museum/${id}.webp`,alt:'',loading:'lazy',decoding:'async',className:'nmFace'})}
const word=total=>of(scale.find(([least])=>total>=least).slice(1))
const spoken=c=>t(`${c.won} won, ${c.open} undecided, ${c.lost} lost`,`${c.won} gewonnen, ${c.open} unentschieden, ${c.lost} verloren`)
/** Won, undecided and lost as three numbers in their colours. */
const three=c=>{const el=make('span','nmThree',kinds.map(kind=>make('b',kind,String(c[kind]))));el.title=spoken(c);el.setAttribute('aria-label',spoken(c));el.setAttribute('role','img');return el}
function weights(change){
  const words=t('What counts most?','Was zählt am meisten?'),group=make('div','rulerWeights',make('span','',words))
  group.setAttribute('role','group');group.setAttribute('aria-label',words)
  for(const [id,title] of Object.entries(choices)){
    const b=button('',()=>{view=id;for(const each of group.querySelectorAll('button'))each.setAttribute('aria-pressed',String(each===b));change()},of(title))
    b.setAttribute('aria-pressed',String(id===view));group.append(b)
  }
  return group
}

/** The list of all marshals by their result, for their hall. visit(id) opens the page of one. */
export function rankingList(visit){
  const list=make('ol','nmRanking'),more=button('nmMore',()=>{list.classList.add('all');more.remove()},t('Show all 26','Alle 26 zeigen'))
  const draw=()=>list.replaceChildren(...ranking(view).map(m=>{
    const led=tally(m,'led'),all=tally(m),bar=make('i','nmBar',kinds.filter(kind=>all[kind]).map(kind=>{const part=make('b',kind);part.style.flexGrow=all[kind];return part}))
    return make('li','',button('',()=>visit(m.id),make('span','nmPlace',String(m.place)),face(m.id),make('span','nmWho',make('strong','',name(m.id)),bar),
      make('span','nmFought',make('small','',t('in command','selbst geführt')),three(led),make('small','',t('all','alle')),three(all)),make('strong','nmScore',String(m.total))))
  }))
  draw()
  return make('section','nmRank rulerPage',make('div','',make('h3','',t('How capable were they?','Wie fähig waren sie?')),
    make('p','',t('Their battles, won, undecided and lost, and five marks give a result from 0 to 100. The marks are our own judgement and no measurement. Each page shows the calculation.','Ihre Schlachten, gewonnen, unentschieden und verloren, und fünf Noten ergeben einen Wert von 0 bis 100. Die Noten sind unser eigenes Urteil und keine Messung. Jede Seite zeigt die Rechnung.')),
    weights(draw),make('p','nmKey',kinds.map(kind=>make('span',kind,of(results[kind]))),make('small','',t('Above in command, below all battles','Oben selbst geführt, unten alle Schlachten'))),list,more))
}

/** The numbers of a marshal in short, for the text beside the portrait. down() leads to the board. */
export function summary(id,down){
  const m=marshals.get(id),{total}=rate(m,view)
  return button('nmSum rulerPage',down,make('strong','nmScore',String(total)),make('span','',make('b','',word(total)),make('small','',t('of 100 points','von 100 Punkten'))),
    make('span','nmFought',make('small','',t('in command','selbst geführt')),three(tally(m,'led')),make('small','',t('all battles','alle Schlachten')),three(tally(m))))
}

/** Everything about how capable a marshal was. changed() is called when the reader chooses what counts. */
export function board(id,visit,changed){
  const m=marshals.get(id),led=tally(m,'led'),all=tally(m),everyone=[...marshals.values()],mean=i=>everyone.reduce((sum,o)=>sum+o.marks[i],0)/everyone.length
  const card=(kind,title,...parts)=>make('section','rulerCard '+kind,make('h3','',title),...parts)
  const meter=make('div','rulerMeter'),duel=make('div','rulerDuel')
  let rival=''
  function drawMeter(){
    const r=rate(m,view),{total,spread}=r,low=Math.max(0,total-spread),high=Math.min(100,total+spread),order=ranking(view),place=order.find(o=>o.id===id).place
    const point=(value,radius)=>{const a=Math.PI*(1-value/100);return `${(100+radius*Math.cos(a)).toFixed(2)} ${(100-radius*Math.sin(a)).toFixed(2)}`},arc=(a,b,radius)=>`M${point(a,radius)}A${radius} ${radius} 0 0 1 ${point(b,radius)}`
    const bounds=scale.map(([least])=>least).reverse(),dial=make('div','rulerDial')
    dial.innerHTML=`<svg viewBox="0 0 200 112" role="img" aria-label="${total} ${t('of','von')} 100">${bounds.map((least,i)=>{const next=bounds[i+1]??100;return `<path class="l${4-i}${total>=least&&(total<next||next===100)?' on':''}" d="${arc(least+(i?.7:0),next-(next===100?0:.7),84)}"/>`}).join('')}<path class="range" d="${arc(low,high,68)}"/><path class="needle" d="M${point(total,74)}L${point(total,94)}"/></svg>`
    dial.append(make('strong','',String(total)),make('span','',word(total)))
    const part=Math.round(r.part*100),others=all.all-led.all
    const sums=make('details','rulerSums',make('summary','',t('How this is worked out','So wird gerechnet')),make('ol','',
      make('li','',t('Points: a battle won gives 1, an undecided one ½, a lost one 0. Against clearly more men ¼ is added, with clearly more men ¼ is taken away.','Punkte: Eine gewonnene Schlacht gibt 1, eine unentschiedene ½, eine verlorene 0. Gegen deutlich mehr Männer kommt ¼ dazu, mit deutlich mehr Männern geht ¼ ab.')),
      make('li','',t(`Weight: ${led.all} battles in command count in full, ${others} under Napoleon or another general a quarter each, because he had only a share in them.`,`Gewicht: ${led.all} selbst geführte Schlachten zählen ganz, ${others} unter Napoleon oder einem anderen General je ein Viertel, denn daran hatte er nur einen Anteil.`)),
      make('li','',t(`${neutral} undecided battles are added for everybody, so that a few lucky days do not make a genius.`,`Für alle kommen ${neutral} unentschiedene Schlachten dazu, damit wenige glückliche Tage kein Genie machen.`)),
      make('li','',t(`Battles: ${number(r.points,2)} points by a weight of ${number(r.weight,2)} make ${number(r.record)} of 100.`,`Schlachten: ${number(r.points,2)} Punkte durch ein Gewicht von ${number(r.weight,2)} ergeben ${number(r.record)} von 100.`)),
      part<100&&make('li','',t(`Marks: their mean, weighted as chosen, is ${number(r.ability)} of 100.`,`Noten: Ihr Mittel, gewichtet wie gewählt, ist ${number(r.ability)} von 100.`)),
      make('li','',part<100?t(`Result: ${part} % battles and ${100-part} % marks make ${total}.`,`Ergebnis: ${part} % Schlachten und ${100-part} % Noten ergeben ${total}.`):t(`Result: the battles alone, ${total}.`,`Ergebnis: die Schlachten allein, ${total}.`)),
      make('li','',t(`Give or take ${spread}, because he led ${led.all} of these battles himself. The more, the surer.`,`Plus oder minus ${spread}, denn er führte ${led.all} dieser Schlachten selbst. Je mehr, desto sicherer.`))),
      make('p','',t('What the number cannot say: a victory also depends on the enemy, the ground, the orders and the men. A lost rearguard fight can save an army. The marks are our own judgement after the works named beside the battles, no measurement.','Was die Zahl nicht sagen kann: Ein Sieg hängt auch vom Gegner, vom Gelände, von den Befehlen und von den Männern ab. Ein verlorenes Nachhutgefecht kann eine Armee retten. Die Noten sind unser eigenes Urteil nach den Werken, die bei den Schlachten stehen, keine Messung.')))
    sums.open=meter.querySelector('details')?.open||false
    meter.replaceChildren(dial,make('p','rulerRank',t(`Place ${place} of 26 marshals`,`Platz ${place} von 26 Marschällen`)),make('p','rulerMay',t(`Likely between ${low} and ${high}`,`Wahrscheinlich zwischen ${low} und ${high}`)),sums)
  }
  const marks=()=>make('ul','rulerMarks',m.marks.map((mark,i)=>{
    const bar=make('i','rulerBar',make('b'),make('em'))
    bar.style.setProperty('--at',mark*10+'%');bar.style.setProperty('--mean',mean(i)*10+'%')
    return make('li','c'+i,icon(signs[i]),make('span','',of(titles[i])),make('strong','',String(mark)),bar)
  }))
  function fought(own){
    const count=own?led:{won:all.won-led.won,open:all.open-led.open,lost:all.lost-led.lost,all:all.all-led.all},title=own?t('Battles in command','Selbst geführte Schlachten'):t('Battles under Napoleon and others','Schlachten unter Napoleon und anderen')
    if(!count.all)return card('fought',title,make('p','rulerQuiet',own?t('None. He never led a large battle himself in these wars, so his result rests on his part in the battles of others and on the marks.','Keine. Er führte in diesen Kriegen nie selbst eine große Schlacht. Sein Wert beruht auf seinem Anteil an den Schlachten anderer und auf den Noten.'):t('None of the great ones.','Keine der großen.')))
    const bar=make('div','rulerTally',kinds.filter(kind=>count[kind]).map(kind=>{const part=make('span',kind,make('strong','',String(count[kind])),of(results[kind]));part.style.flexGrow=count[kind];return part}))
    const rows=m.battles.filter(b=>(b.role==='led')===own).map(b=>{
      // The battles up to 1795 stand on the map of the Revolution.
      const to=b.table?'#battlefields?battle='+b.table:b.event&&event(b.event,9,b.day<'1796'?'0':'N'),title=to?Object.assign(make('a','title',of(b.name)),{href:to,title:b.table?t('Table model','Tischmodell'):t('On the map','Auf der Karte')}):make('span','title',of(b.name))
      const notes=[!own&&(b.role==='under'?t('under Napoleon','unter Napoleon'):t('under another general','unter einem anderen General')),b.odds==='<'&&t('outnumbered','in der Unterzahl'),b.odds==='>'&&t('with clearly more men','mit deutlich mehr Männern'),b.against&&t('against Napoleon’s army','gegen Napoleons Armee')].filter(Boolean).join(', ')
      const from=b.source?Object.assign(make('a','nmFrom',t('Source','Quelle'),icon(ExternalLink)),{href:b.source[1],title:b.source[0],target:'_blank',rel:'noopener'}):make('span','',t('general knowledge','Allgemeinwissen'))
      return make('li',b.result,make('i'),make('span','year',b.day.slice(0,4)),title,make('b','',of(results[b.result])),make('small','',notes&&make('span','',notes),from))
    })
    return card('fought',title,bar,make('ol','rulerBattles',rows))
  }
  function drawDuel(){
    const order=ranking(view),at=order.findIndex(o=>o.id===id),key=rival||(order[at-1]||order[at+1]).id,other=marshals.get(key)
    const values=one=>[rate(one,view).record/10,...one.marks],spot=(value,i,r=78)=>{const a=-Math.PI/2+i*Math.PI/3;return [(120+value/10*r*Math.cos(a)).toFixed(1),(108+value/10*r*Math.sin(a)).toFixed(1)]}
    const shape=(one,kind)=>`<polygon class="${kind}" points="${values(one).map((v,i)=>spot(v,i).join()).join(' ')}"/>${values(one).map((v,i)=>`<circle class="${kind}" cx="${spot(v,i)[0]}" cy="${spot(v,i)[1]}" r="3.4"/>`).join('')}`
    const radar=make('div','rulerRadar')
    radar.innerHTML=`<svg viewBox="0 0 240 216" aria-hidden="true">${[2.5,5,7.5,10].map(v=>`<polygon class="grid" points="${short.map((_,i)=>spot(v,i).join()).join(' ')}"/>`).join('')}${short.map((_,i)=>`<path class="grid" d="M120 108L${spot(10,i).join(' ')}"/>`).join('')}${shape(other,'theirs')}${shape(m,'ours')}${short.map((title,i)=>{const [x,y]=spot(12,i);return `<text x="${x}" y="${+y+4}" text-anchor="${i%3===0?'middle':i<3?'start':'end'}">${of(title)}</text>`}).join('')}</svg>`
    const list=make('select');list.setAttribute('aria-label',t('Compare with','Vergleichen mit'))
    list.append(...[...everyone].filter(o=>o.id!==id).sort((a,b)=>name(a.id).localeCompare(name(b.id))).map(o=>new Option(name(o.id),o.id)));list.value=key
    list.onchange=()=>{rival=list.value;drawDuel();duel.querySelector('select').focus()}
    const cell=(value,more)=>make('td',more?'more':'',value),row=(title,a,b)=>make('tr','',make('th','',title),cell(number(a),a>b),cell(number(b),b>a))
    const lost=make('tr','',make('th','',t('Won, undecided, lost in command','Selbst geführt: gewonnen, unentschieden, verloren')),make('td','',three(led)),make('td','',three(tally(other,'led')))),each=make('tr','',make('th','',t('The same in all battles','Dasselbe in allen Schlachten')),make('td','',three(all)),make('td','',three(tally(other))))
    duel.replaceChildren(radar,make('div','rulerTable',make('table','',make('thead','',make('tr','',make('td','',t('Compare with','Vergleichen mit')),make('th','ours',face(id),make('span','',name(id))),make('th','theirs',face(key),list,button('',()=>visit(key),t('Open page','Seite öffnen'))))),
      make('tbody','',row(t('Result','Ergebnis'),rate(m,view).total,rate(other,view).total),row(t('Battles alone','Schlachten allein'),rate(m,'battles').total,rate(other,'battles').total),titles.map((title,i)=>row(of(title),m.marks[i],other.marks[i])),lost,each))))
  }
  drawMeter();drawDuel()
  return make('section','nmBoard rulerPage',make('div','rulerBoard',
    card('ability',t('How capable?','Wie fähig?'),weights(()=>{drawMeter();drawDuel();changed()}),make('div','rulerAbility',meter,make('div','',marks(),make('p','rulerKey',make('i'),t('Marks from 0 to 10, our own judgement and no measurement. The line shows the mean of all 26.','Noten von 0 bis 10, unser eigenes Urteil und keine Messung. Der Strich zeigt das Mittel aller 26.')))),
      make('ul','rulerSides',make('li','plus',icon(ThumbsUp),make('span','',of(m.plus)+'.')),make('li','minus',icon(ThumbsDown),make('span','',of(m.minus)+'.')))),
    fought(true),fought(false),
    make('p','rulerQuiet nmNote',t('The best known battles and sieges from 1792 to 1815, not all. Won and lost is meant for the side on which he fought. Where writers disagree on the winner, a battle counts as undecided. Names lead to the map or the table model.','Die bekanntesten Schlachten und Belagerungen von 1792 bis 1815, nicht alle. Gewonnen und verloren gilt für die Seite, auf der er kämpfte. Wo Autoren sich über den Sieger nicht einig sind, zählt eine Schlacht als unentschieden. Die Namen führen zur Karte oder zum Tischmodell.')),
    card('against',t('In comparison','Im Vergleich'),duel)))
}
