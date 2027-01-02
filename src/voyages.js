// Campaigns that play by day and hour. scripts/campaigns.py writes their times to public/days.

// Events of History of the World whose cards offer to play such a campaign, in the region that shows it.
// name stands in the choice of the player, for those with ships. events lead to the day of a battle, as [year,words,time].
export const voyages=[
  {file:'sevenyears',id:'fleets',area:'7',name:['Seven Years’ War, 1755–62','Siebenjähriger Krieg, 1755–62'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1756,/Battle of Minorca|Minorca \(1756\)/,'1756-05-20T14:00'],[1759,/Battle of Lagos/,'1759-08-19T10:00'],[1759,/Quiberon/,'1759-11-20T15:30'],[1762,/Havana/,'1762-06-06T18:00'],[1762,/Manila/,'1762-10-06T12:00'],[1758,/Louisbourg/,'1758-06-08T06:00']]},
  {file:'ottoman',id:'lepantofleets',area:'3',name:['Lepanto, 1571','Lepanto, 1571'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1571,/Battle of Lepanto/,'1571-10-07T12:00'],[1571,/Famagusta surrenders/,'1571-08-05T12:00']]},
  {file:'britain',id:'armadafleet',area:'g',name:['Spanish Armada, 1588','Spanische Armada, 1588'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1588,/Spanish Armada in the Channel/,'1588-08-08T01:00']]},
  {file:'revolution',id:'fleets1778',area:'W',name:['American War of Independence, 1778–83','Amerikanischer Unabhängigkeitskrieg, 1778–83'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1778,/Battle of Ushant/,'1778-07-27T12:00'],[1779,/Battle of Grenada/,'1779-07-06T12:00'],[1780,/Battle of Martinique/,'1780-04-17T12:00'],[1781,/Battle of Porto Praya/,'1781-04-16T12:00'],[1781,/Battle of the Chesapeake/,'1781-09-05T16:00'],[1782,/Battle of St Kitts/,'1782-01-25T12:00'],[1782,/Battle of Sadras/,'1782-02-17T12:00'],[1782,/Battle of the Saintes/,'1782-04-12T12:00'],[1782,/Battle of Trincomalee/,'1782-09-03T12:00'],[1783,/Battle of Cuddalore/,'1783-06-20T12:00']]},
  {file:'france',id:'nilefleet',area:'0',name:['To the Nile, 1798','Zum Nil, 1798'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1798,/Battle of the Nile/,'1798-08-01T18:00'],[1798,/takes Malta from the Knights/,'1798-06-12T12:00']]},
  {file:'napoleon',id:'trafalgarfleets',area:'N',name:['Trafalgar, 1805','Trafalgar, 1805'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1805,/Battle of Trafalgar/,'1805-10-21T12:00'],[1805,/Battle of Cape Finisterre/,'1805-07-22T18:00'],[1805,/Battle of Cape Ortegal/,'1805-11-04T15:00']]},
  {file:'russia',id:'tsushimafleets',area:'r',name:['To Tsushima, 1904–05','Nach Tsushima, 1904–05'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1905,/Battle of Tsushima/,'1905-05-27T13:45']]},
  {file:'ww1',id:'speefleets',area:'1',name:['Spee’s squadron and the Emden, 1914','Spees Geschwader und die Emden, 1914'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1914,/Emden raids Penang/,'1914-10-28T05:00'],[1914,/HMAS Sydney defeats the Emden/,'1914-11-09T09:15'],[1914,/German cruisers shell Papeete/,'1914-09-22T22:00'],[1914,/Battle of Coronel/,'1914-11-01T18:30'],[1914,/Battle of the Falkland Islands/,'1914-12-08T09:45'],[1915,/End of the Dresden/,'1915-03-14T09:30']]},
  {file:'ww1',id:'jutlandfleets',area:'1',name:['Jutland, 1916','Skagerrak, 1916'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1916,/Battle of Jutland/,'1916-05-31T18:20']]},
  {file:'uboats',id:'convoys1940',area:'ŭ',name:['Atlantic convoys, 1940–43','Atlantikkonvois, 1940–43'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1940,/Convoy SC 7/,'1940-10-18T21:00'],[1941,/Convoy SC 42/,'1941-09-10T04:00'],[1941,/convoy HG 76/,'1941-12-19T04:15'],[1942,/Convoy PQ 17/,'1942-07-04T22:15'],[1943,/largest convoy battle/,'1943-03-17T03:00'],[1943,/Convoy ONS 5/,'1943-05-05T12:00']]},
  {file:'ww2',id:'carriers1941',area:'2',name:['Carriers in the Pacific, 1941–42','Flugzeugträger im Pazifik, 1941–42'],label:['See the fleets on that day','Die Flotten an diesem Tag'],events:[
    [1941,/Attack on Pearl Harbor/,'1941-12-07T06:00'],[1941,/Battle of Wake Island/,'1941-12-23T12:00'],[1942,/Bombing of Darwin/,'1942-02-19T12:00'],[1942,/Battle of the Coral Sea/,'1942-05-08T11:00'],[1942,/Battle of Midway/,'1942-06-04T10:00']]},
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
