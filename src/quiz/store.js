// What this device remembers of the quiz. Nothing leaves it.
// days: day such as 2027-01-31 -> {marks:[1,0,...] of the questions answered so far, live: 1 if all were answered on the day itself}.
// best: kind, or any -> the most right answers in a row.
import {addDays,keyOf,readDay} from '../paper/edition.js'

const name='maphistory.quiz',many=7
/** The first day with a challenge. */
export const opening='2027-01-01'
export const dayNumber=key=>{const d=readDay(key);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
/** A day that has a challenge, or today. */
export const validDay=(key,today=keyOf(new Date()))=>readDay(key)&&key>=opening&&key<=today?key:today

let kept
function load(){
  if(kept)return kept
  try{kept=JSON.parse(localStorage.getItem(name))}catch{}
  return kept={days:kept?.days||{},best:kept?.best||{}}
}
function save(){
  try{localStorage.setItem(name,JSON.stringify(kept))}catch{}
}
/** All days with an answer, for the passport. */
export const allDays=()=>load().days
const listeners=[]
/** Calls fn after each answer to a challenge. */
export const onMark=fn=>listeners.push(fn)
export const marksOf=key=>load().days[key]?.marks||[]
export const isDone=key=>marksOf(key).length>=many
export function mark(key,right,today=keyOf(new Date())){
  const day=load().days[key]??={marks:[]}
  if(day.marks.length>=many)return
  day.marks.push(Number(right))
  if(day.marks.length===many&&key===today)day.live=1
  save()
  for(const fn of listeners)fn()
}
export const bestOf=kind=>load().best[kind||'any']||0
/** Keeps a run of right answers if it is the longest. Returns whether it is. */
export function keepRun(kind,run){
  if(run<=bestOf(kind))return false
  load().best[kind||'any']=run
  save()
  return true
}
/** How many days in a row were finished on the day itself, up to today, or up to yesterday while today is still open. */
export function streak(days=load().days,today=keyOf(new Date())){
  let day=readDay(today),n=0
  if(!days[today]?.live)day=addDays(day,-1)
  for(;days[keyOf(day)]?.live;day=addDays(day,-1))n++
  return n
}
