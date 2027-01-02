// The tour that a visitor is on. What they answered and saw stays on this device; whether the bar is shown lasts until the window is closed.
const KEY='orbiseum.tour'
const read=(store,name)=>{try{return JSON.parse(store().getItem(name))}catch{return null}}
const write=(store,name,value)=>{try{value?store().setItem(name,JSON.stringify(value)):store().removeItem(name)}catch{}}
const lasting=()=>localStorage,passing=()=>sessionStorage

/** {query,at,seen}: the answers as in the address, the place of the present stop and the links of those seen, or null. */
export function lastTour(){
  const tour=read(lasting,KEY)
  return typeof tour?.query==='string'&&Array.isArray(tour.seen)?{query:tour.query,at:Math.trunc(tour.at)||0,seen:tour.seen}:null
}
export const keepTour=tour=>write(lasting,KEY,tour)
export const onTour=()=>!!read(passing,KEY)
export const setOnTour=on=>write(passing,KEY,on)
