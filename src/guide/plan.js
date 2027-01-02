import {ages,likes,stops,times} from './stops.js'

const ids=likes.map(l=>l.id),turned=(list,n)=>list.length?[...list.slice(n%list.length),...list.slice(0,n%list.length)]:list

/** The answers in an address such as #guide?likes=ancient,art&time=30&for=kids&mix=1, or null where there are none. Nothing chosen under likes means a bit of everything. */
export function readAnswers(link){
  const asked=new URLSearchParams(link.split('?')[1]||'')
  if(!asked.has('time'))return null
  const time=+asked.get('time'),age=asked.get('for'),wished=(asked.get('likes')||'').split(',')
  return {likes:ids.filter(id=>wished.includes(id)),time:times.some(([t])=>t===time)?time:30,age:ages.some(a=>a.id===age)?age:'adults',mix:Math.min(99,Math.max(0,Math.trunc(+asked.get('mix'))||0))}
}
export const writeAnswers=({likes,time,age,mix})=>(likes.length?`likes=${likes.join(',')}&`:'')+`time=${time}&for=${age}`+(mix?'&mix='+mix:'')

/** The stops of a tour: one from each interest in turn until the time is full, then from the others. The same answers give the same tour, another mix gives another. */
export function planTour({likes:wished,time,age,mix=0},pro=true){
  const {mark}=ages.find(a=>a.id===age),tour=[]
  let left=time
  const shelf=id=>{
    const fit=stops.filter(s=>s.like===id&&s.who.includes(mark)&&(pro||!s.pro))
    return turned(mark==='k'?[...fit.filter(s=>s.kid),...fit.filter(s=>!s.kid)]:fit,mix*2)
  }
  const fill=list=>{
    const shelves=list.map(shelf)
    for(let found=true;found;){
      found=false
      for(const rows of shelves){
        // Ten minutes are no time for a long story alone.
        const at=rows.findIndex(s=>s.minutes<=Math.min(left,time/2))
        if(at<0)continue
        const [stop]=rows.splice(at,1)
        tour.push(stop)
        left-=stop.minutes
        found=true
      }
    }
  }
  const own=wished.length?ids.filter(id=>wished.includes(id)):turned(ids,mix*3)
  fill(own)
  fill(ids.filter(id=>!own.includes(id)))
  return tour
}
export const minutesOf=tour=>tour.reduce((sum,s)=>sum+s.minutes,0)
/** What a stop says to this visitor: children get something to find, if there is something. */
export const taskOf=(stop,age)=>age==='kids'&&stop.kid||stop.text
