import {fetch} from '../files.js'
import {hallOf,halls} from './halls.js'
import {readJourneys} from './journeys.js'

// The people of the museum come from the data of two themes, the Age of Enlightenment (ą) and Goethe and Schiller (ŵ).
export const themes=[['ą','enlightenment'],['ŵ','weimar']]
/** One life from both themes. Whoever is in both has all meetings and stories of the two, each told once. */
export function mergePeople(maps){
  const people=new Map()
  for(const [area,map] of maps){
    const key=i=>map.people[i][0]
    for(const [i,[id,group,,,en,de,born,died,text,wort,homes,known]] of map.people.entries()){
      const own=homes.map(([place,from,to,guess])=>({at:map.places[place].slice(0,2),name:map.places[place].slice(2,4),from,to,guess}))
      const p=people.get(id)||{id,name:[en,de],born,died,dates:known?.dates,text:[text,wort],colour:map.groups[group][0],area,homes:own,meetings:[],stories:[],picture:map.pictures[id]}
      if(!people.has(id))people.set(id,p)
      if(own.length>p.homes.length)p.homes=own
      p.picture||=map.pictures[id]
      const add=(list,entry)=>list.some(e=>e.name[0]===entry.name[0]||e.text[0]===entry.text[0])||list.push(entry)
      for(const [year,who,lon,lat,name,wann,told,wort,credit,url] of map.meetings)if(who.includes(i))
        add(p.meetings,{year,who:who.map(key),at:[lon,lat],name:[name,wann],text:[told,wort],credit,url})
      for(const [year,who,sure,name,titel,told,wort,credit,url] of map.stories)if(who.includes(i))
        add(p.stories,{year,who:who.map(key),sure,name:[name,titel],text:[told,wort],credit,url})
    }
  }
  for(const p of people.values()){p.meetings.sort((a,b)=>a.year-b.year);p.stories.sort((a,b)=>a.year-b.year);p.hall=hallOf(p.id)}
  return people
}
/** Those who have their portrait in a hall, in the order of the halls. */
export const hung=halls.flatMap(h=>h.people.split(' '))
let loading
export const load=()=>loading??=(async()=>{
  const read=async file=>{const res=await fetch('./'+file+'.json');if(!res.ok)throw Error(file);return res.json()}
  const all=await Promise.all(themes.map(async([area,id])=>{
    const [map,campaigns,stops]=await Promise.all([read(id+'/map'),read('campaigns/'+id),read('stops/'+id)])
    return {area,map,campaigns,stops}
  }))
  const people=mergePeople(all.map(({area,map})=>[area,map]))
  return {people,journeys:readJourneys(all,people)}
})().catch(error=>{loading=null;throw error})
