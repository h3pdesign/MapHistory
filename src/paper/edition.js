// What the museum newspaper prints on a day or in a week, and in the manner of which age. Free of the page, so that it can be tested.

export const paperName=['The Orbiseum Gazette','Orbiseum-Zeitung']
/** The ages: first and last year, names, what the look follows, and the museum that the paper recommends with it. Their looks are in paper.css. */
export const ages=[
  {id:'ancient',span:[-99999,499],name:['Antiquity','Antike'],manner:['Cut in capitals like a Roman inscription','In Großbuchstaben wie eine römische Inschrift'],museum:'antiquity'},
  {id:'medieval',span:[500,1449],name:['Middle Ages','Mittelalter'],manner:['Written out like a chronicle on parchment','Geschrieben wie eine Chronik auf Pergament'],museum:'castles'},
  {id:'print',span:[1450,1647],name:['Early print','Früher Buchdruck'],manner:['Printed like the news sheets of early presses','Gedruckt wie die Flugblätter der ersten Pressen'],museum:'art'},
  {id:'gazette',span:[1648,1788],name:['Baroque and Enlightenment','Barock und Aufklärung'],manner:['Set like a gazette of the coffee houses','Gesetzt wie eine Zeitung der Kaffeehäuser'],museum:'enlightenment'},
  {id:'empire',span:[1789,1829],name:['Revolution and Napoleon','Revolution und Napoleon'],manner:['Set in the sharp letters of 1800','Gesetzt in den scharfen Lettern um 1800'],museum:'napoleon'},
  {id:'steam',span:[1830,1913],name:['Industrial age','Industriezeitalter'],manner:['Set like a daily from the steam press','Gesetzt wie ein Tagblatt aus der Dampfpresse'],museum:'inventions'},
  {id:'wars',span:[1914,1945],name:['World wars','Weltkriege'],manner:['Set like the dailies of 1914 to 1945','Gesetzt wie die Tageszeitungen von 1914 bis 1945'],museum:'worldwars'},
  {id:'modern',span:[1946,9999],name:['Since 1946','Seit 1946'],manner:['Set like a daily of our time','Gesetzt wie eine Tageszeitung unserer Zeit'],museum:'science'}
]
export const ageOf=year=>ages.find(({span:[from,to]})=>year>=from&&year<=to)

// Days are plain dates at noon, so that the change to summer time moves none of them.
export const dayAt=(year,month,day)=>new Date(year,month-1,day,12)
export const addDays=(date,n)=>dayAt(date.getFullYear(),date.getMonth()+1,date.getDate()+n)
export const keyOf=date=>[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
export function readDay(key){
  const [year,month,day]=/^(\d{4})-(\d\d)-(\d\d)$/.exec(key||'')?.slice(1).map(Number)||[],date=year&&dayAt(year,month,day)
  return date&&keyOf(date)===key?date:null
}
/** Monday to Sunday around a day. */
export const weekOf=date=>Array.from({length:7},(_,i)=>addDays(date,i-(date.getDay()+6)%7))
export const numberOfDay=date=>Math.round((Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(date.getFullYear(),0,1))/864e5)+1
/** The number of the week by ISO 8601: it belongs to the year of its Thursday. */
export const numberOfWeek=date=>Math.ceil(numberOfDay(weekOf(date)[3])/7)

/** Rows of public/paper as reports: when is the day in the paper's own year. */
export const reportOf=([year,en,de,place,ort,topic,julian,text,german,lon,lat,weight,address,source,person],when)=>
  // There is no year 0 between 1 BCE and 1 CE.
  ({year,title:[en,de],place:[place,ort],topic,julian,text:[text,german],lon,lat,weight,address,source,person,when,key:year+' '+en,since:when.getFullYear()-year-(year<0)})
export const isNotice=({title:[en]})=>/^(Birth|Death) of |\b(is born|dies)\b/.test(en)
const round=n=>n<=0?0:n%100===0?5:n%50===0?3:n%25===0?2:0

/** How often each age occurs, and the one with the most reports. Where two are level the weightier reports decide, then the later age. */
export function tally(reports){
  const counts=ages.map(age=>({age,count:0,weight:0}))
  for(const {year,weight} of reports){
    const own=counts[ages.indexOf(ageOf(year))]
    own.count++;own.weight+=weight
  }
  return {counts,most:counts.reduce((a,b)=>b.count>a.count||b.count===a.count&&b.weight>=a.weight?b:a).age}
}
/** Sorts the reports of an edition into its places. days: lists of reports, one for each day. pictures: public/paper/pictures.json. */
export function compose(days,pictures={}){
  const all=days.flat(),{counts,most}=tally(all)
  const worth=r=>r.weight+round(r.since)+(ageOf(r.year)===most?2:0)+(pictures[r.key]?3:0)-(isNotice(r)?6:0)
  const order=list=>[...list].sort((a,b)=>worth(b)-worth(a)||b.year-a.year)
  const lead=order(all)[0]
  // Beside the lead stand reports of other years, in a week also of other days where there are enough.
  // Without a picture the lead has the map below it, and there is room for one more.
  const side=[],many=pictures[lead.key]?3:4
  for(const strict of days.length>1?[true,false]:[false])for(const r of order(all))
    if(side.length<many&&r!==lead&&!isNotice(r)&&![lead,...side].some(s=>s===r||s.year===r.year||strict&&s.when===r.when))side.push(r)
  const rest=all.filter(r=>r!==lead&&!side.includes(r))
  return {counts,most,all,lead,side,
    notices:rest.filter(isNotice).sort((a,b)=>a.when-b.when||a.year-b.year),
    days:days.map(list=>order(list.filter(r=>rest.includes(r)&&!isNotice(r))))}
}
