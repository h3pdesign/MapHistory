import {halls} from '../castles/halls.js'
import {addDays,keyOf,readDay} from '../paper/edition.js'

// The badges of the passport. Nothing about them is stored: they follow from the castles, stories and quiz days a person has, so they agree on every device and a mark
// taken back takes its badge along.
const country=c=>c.place[0].split(', ').at(-1).replace(/^Turkey$/,'Türkiye')
/** The country of a castle in both languages, without the town before it. */
export const landOf=c=>[country(c),c.place[1].split(', ').at(-1)]
const century=c=>c.years[0]<0?Math.floor(c.years[0]/100):Math.ceil(c.years[0]/100)

// Each rule gives the moments that count, in milliseconds and in order. With as many of them as it needs, the badge is earned at the last one needed.
const castles=(fits=()=>true)=>({castles})=>castles.filter(v=>fits(v.castle)).map(v=>v.time)
const hall=id=>{const inside=new Set(halls.find(h=>h.id===id).castles);return castles(c=>inside.has(c))}
/** The moments at which something new of a kind came in: a first castle in a country, say. */
const kinds=of=>({castles})=>{const seen=new Set();return castles.filter(({castle})=>{const k=of(castle);return !seen.has(k)&&seen.add(k)}).map(v=>v.time)}
const stories=({stories})=>stories.map(s=>s.time)
const noon=key=>readDay(key).getTime()
const finished=({quiz})=>Object.keys(quiz).filter(key=>readDay(key)&&quiz[key].marks?.length>=7).sort()
const perfect=of=>finished(of).filter(key=>of.quiz[key].marks.every(Boolean)).map(noon)
/** The days on which the longest run of challenges, each finished on its own day, grew: the third is the day on which a run first came to three. */
export function longestRun(of){
  const grew=[]
  let run=0,last
  for(const key of finished(of).filter(key=>of.quiz[key].live)){
    run=last===keyOf(addDays(readDay(key),-1))?run+1:1
    last=key
    if(run>grew.length)grew.push(noon(key))
  }
  return grew
}
const firsts=of=>[castles()(of)[0],stories(of)[0],finished(of).map(noon)[0]].filter(Number.isFinite).sort((a,b)=>a-b)

/** id, group, need, name, what it takes, where to earn it, and the rule. src/passport/page.js has a picture for each id. */
export const badges=[
  ['stamp','castles',1,['First stamp','Erster Stempel'],['Mark a castle you have visited','Eine besuchte Burg markieren'],'#castles',castles()],
  ['wayfarer','castles',5,['On the road','Auf Wanderschaft'],['5 castles visited','5 Burgen besucht'],'#castles',castles()],
  ['explorer','castles',15,['Castle explorer','Burgenkundig'],['15 castles visited','15 Burgen besucht'],'#castles',castles()],
  ['forty','castles',40,['Keys to forty gates','Schlüssel zu vierzig Toren'],['40 castles visited','40 Burgen besucht'],'#castles',castles()],
  ['hundred','castles',100,['A hundred towers','Hundert Türme'],['100 castles visited','100 Burgen besucht'],'#castles',castles()],
  ['borders','castles',3,['Across borders','Über Grenzen'],['Castles in 3 countries','Burgen in 3 Ländern'],'#castles',kinds(country)],
  ['grandtour','castles',8,['Grand Tour','Grand Tour'],['Castles in 8 countries','Burgen in 8 Ländern'],'#castles',kinds(country)],
  ['centuries','castles',6,['Through the centuries','Durch die Jahrhunderte'],['Castles begun in 6 different centuries','Burgen aus 6 verschiedenen Jahrhunderten'],'#castles',kinds(century)],
  ['rhine','castles',5,['Along the Rhine','Am Rhein entlang'],['5 castles of the Rhine hall','5 Burgen aus dem Saal „Am Rhein“'],'#castles?hall=rhine',hall('rhine')],
  ['loire','castles',3,['Guest of the kings','Zu Gast bei Königen'],['3 châteaux of France','3 Schlösser Frankreichs'],'#castles?hall=loire',hall('loire')],
  ['orders','castles',2,['Knights of the cross','Ritter des Kreuzes'],['2 castles of the orders of knights','2 Burgen der Ritterorden'],'#castles?hall=orders',hall('orders')],
  ['churches','castles',3,['Under high vaults','Unter hohen Gewölben'],['3 cathedrals and churches','3 Kathedralen und Kirchen'],'#castles?hall=churches',hall('churches')],
  ['listener','stories',1,['Once upon a time','Es war einmal'],['Follow a guided story to its end','Eine geführte Geschichte bis zum Ende verfolgen'],'#start?stories',stories],
  ['teller','stories',5,['Five tales','Fünf Geschichten'],['5 guided stories finished','5 geführte Geschichten beendet'],'#start?stories',stories],
  ['chronicle','stories',10,['The whole chronicle','Die ganze Chronik'],['10 guided stories finished','10 geführte Geschichten beendet'],'#start?stories',stories],
  ['question','quiz',1,['First challenge','Erste Aufgabe'],['Finish a challenge of the day','Eine Aufgabe des Tages lösen'],'#quiz?today',of=>finished(of).map(noon)],
  ['perfect','quiz',1,['Seven out of seven','Sieben von sieben'],['All seven questions of a day right','Alle sieben Fragen eines Tages richtig'],'#quiz?today',perfect],
  ['three','quiz',3,['Three days running','Drei Tage in Folge'],['The challenge on 3 days in a row','Die Aufgabe an 3 Tagen in Folge'],'#quiz?today',longestRun],
  ['week','quiz',7,['A full week','Eine ganze Woche'],['The challenge on 7 days in a row','Die Aufgabe an 7 Tagen in Folge'],'#quiz?today',longestRun],
  ['month','quiz',30,['Thirty days','Dreißig Tage'],['The challenge on 30 days in a row','Die Aufgabe an 30 Tagen in Folge'],'#quiz?today',longestRun],
  ['home','all',3,['At home in the museum','Im Museum zu Hause'],['One castle, one story and one challenge','Eine Burg, eine Geschichte und eine Aufgabe'],'#start',firsts]
].map(([id,group,need,name,what,to,rule])=>({id,group,need,name,what,to,rule}))

/** of: {castles:[{castle,time}], stories:[{story,time}], quiz: the days of src/quiz/store.js}. Returns each badge with have and, once earned, when. */
export function tally(of){
  const byTime=(a,b)=>a.time-b.time,sorted={castles:[...of.castles].sort(byTime),stories:[...of.stories].sort(byTime),quiz:of.quiz}
  return badges.map(b=>{const moments=b.rule(sorted);return {...b,have:Math.min(b.need,moments.length),when:moments[b.need-1]}})
}
export const finishedDays=quiz=>finished({quiz})
