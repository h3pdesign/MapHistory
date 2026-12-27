// Campaigns that play by day and hour. scripts/campaigns.py writes their times to public/days.

// Events of History of the World whose cards offer to play such a campaign, in the region that shows it.
// name stands in the choice of the player, for those with ships. events lead to the day of a battle, as [year,words,time].
export const voyages=[
  {file:'sevenyears',id:'fleets',area:'7',name:['Seven Years’ War, 1755–62','Siebenjähriger Krieg, 1755–62'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1756,/Battle of Minorca|Minorca \(1756\)/,'1756-05-20T14:00'],[1759,/Battle of Lagos/,'1759-08-19T10:00'],[1759,/Quiberon/,'1759-11-20T15:30'],[1762,/Havana/,'1762-06-06T18:00'],[1762,/Manila/,'1762-10-06T12:00'],[1758,/Louisbourg/,'1758-06-08T06:00']]},
  {file:'ww2',id:'bismarck',area:'2',year:1941,name:['Hunt for the Bismarck, 1941','Jagd auf die Bismarck, 1941'],words:/Bismarck\b(?! Sea)|Battle of the Denmark Strait/,label:['Follow the hunt','Die Jagd verfolgen']},
  {file:'empire',id:'titanic',area:'e',year:1912,name:['Titanic, 1912','Titanic, 1912'],words:/Titanic|Carpathia\b/,label:['Follow the voyage','Die Fahrt verfolgen']},
  {file:'liners',id:'lusitania',area:'ł',year:1915,name:['Lusitania, 1915','Lusitania, 1915'],words:/Sinking of the Lusitania/,label:['Follow the voyage','Die Fahrt verfolgen']},
  {file:'liners',id:'andreadoria',area:'ł',year:1956,name:['Andrea Doria, 1956','Andrea Doria, 1956'],words:/Andrea Doria/,label:['Follow the night','Die Nacht verfolgen']},
  {file:'uboats',id:'scapaflow',area:'ŭ',name:['U 47 at Scapa Flow, 1939','U 47 in Scapa Flow, 1939']},
  {file:'swedishwars',id:'ice1658',area:'ĝ',year:1658,words:/March across the frozen belts|Over the ice of the Great Belt/,label:['Follow the march','Den Zug verfolgen']}
]
// The voyage of an event, with now for a day in a longer war.
export function voyageOf(row){
  for(const v of voyages){
    if(v.year===row[0]&&v.words.test(row[9]))return v
    const event=v.events?.find(([year,words])=>year===row[0]&&words.test(row[9]))
    if(event)return {...v,now:Date.parse(event[2]+'Z')/6e4}
  }
}
/** The wars and voyages with ships that one map plays, by the choice in the player and by #fleets?war=id. */
export const seaWars=voyages.filter(v=>v.name)

// The track of a ship along its smoothed course. raw holds the places as they are in the campaign, course the line
// that is drawn, both as longitudes and latitudes in turn. times are pairs of the number of a place and its minutes.
export function trackOf(raw,course,times){
  const long=[0],same=(a,i,b,j)=>Math.abs(a[i]-b[j])+Math.abs(a[i+1]-b[j+1])<1e-5
  for(let i=2;i<course.length;i+=2){
    const wide=Math.cos((course[i+1]+course[i-1])*Math.PI/360)
    long.push(long.at(-1)+Math.hypot((course[i]-course[i-2])*wide,course[i+1]-course[i-1]))
  }
  // The smoothed line passes through every place, in the same order.
  const spots=[]
  let at=0
  for(let i=0;i<raw.length;i+=2){
    if(i&&!same(raw,i,raw,i-2))at+=2
    while(at<course.length&&!same(course,at,raw,i))at+=2
    if(at>=course.length)throw Error('A place is missing on the course')
    spots.push(at/2)
  }
  return {long,keys:times.map(([place,minutes])=>[minutes,long[spots[place]]])}
}
// Where the ship is on its course: the number of the last point it passed, with the part of the way to the next.
// Null before it sails.
export function reached({long,keys},time){
  if(time<keys[0][0])return null
  let i=keys.findLastIndex(([minutes])=>minutes<=time)
  if(i===keys.length-1)return long.length-1
  const [[from,a],[to,b]]=[keys[i],keys[i+1]],way=a+(b-a)*(time-from)/(to-from)
  i=Math.min(long.length-2,long.findLastIndex(l=>l<=way))
  return i+(way-long[i])/(long[i+1]-long[i]||1)
}
