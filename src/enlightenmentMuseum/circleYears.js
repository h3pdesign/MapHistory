import {of} from '../biology/parts.js'

// The circle of Weimar and Jena: who lived where in which year, who came to visit, whom they met. All of it comes from the theme Goethe and Schiller (ŵ).
export const span=[1772,1832]
export const towns={Weimar:[11.329,50.98],Jena:[11.586,50.927],Erfurt:[11.029,50.978],Ossmannstedt:[11.427,51.017],Rudolstadt:[11.34,50.717]}
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.03
/** The town of the circle at a place, if any. */
export const townAt=at=>Object.keys(towns).find(name=>near(towns[name],at))
/** The last home in a year, as people who moved were in two places. */
const homeIn=(p,year)=>p.homes.filter(h=>h.from<=year&&year<=h.to).at(-1)
// Told at this place, although these people were elsewhere.
const absent=(m,key)=>/^Death/.test(m.name[0])||m.name[0]==='Hegel sees Napoleon, the world soul'&&key==='niethammer'
/** Everybody in a year: a map from the id of a person to {town, guest}. */
export function present(people,year){
  const found=new Map()
  for(const p of people.values()){
    const home=homeIn(p,year),town=home&&townAt(home.at)
    if(town){found.set(p.id,{town});continue}
    const visit=p.meetings.find(m=>m.year===year&&townAt(m.at)&&!absent(m,p.id))
    if(visit)found.set(p.id,{town:townAt(visit.at),guest:!p.homes.some(h=>h.from<=year&&year<=h.to&&townAt(h.at)===townAt(visit.at))})
  }
  return found
}
/** All meetings in the towns, each once. */
export const gathered=people=>[...new Map([...people.values()].flatMap(p=>p.meetings).filter(m=>townAt(m.at)).map(m=>[m.year+m.name[0],m])).values()].sort((a,b)=>a.year-b.year)
// Under a small portrait the family name has to do, unless several share it.
const known={goethe:'Goethe',schiller:'Schiller',jeanpaul:'Jean Paul',schelling:'Schelling',awschlegel:'A. W. Schlegel'}
const family=p=>p.name[0].split(' ').at(-1)
export const shortNames=people=>{
  const names=[...people.values()].map(family)
  return new Map([...people.values()].map(p=>[p.id,known[p.id]||(names.filter(n=>n===family(p)).length>1?of(p.name):of(p.name).split(' ').at(-1)).replace(/ von Sachsen-Weimar| of Saxe-Weimar\S*/,'')]))
}
/** The years somebody lived in Weimar or Jena, such as 1789–1805. */
export const stay=p=>{const own=p.homes.filter(h=>['Weimar','Jena'].includes(townAt(h.at))&&h.to>=span[0]);return own.length?[Math.max(span[0],Math.min(...own.map(h=>h.from))),Math.max(...own.map(h=>h.to))]:null}
