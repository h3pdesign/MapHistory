import {dated} from './lineageData.js'

// How capable was a ruler? The model behind the meter on the pages of lineage.js. This file knows no page.
// The marks stand in data/rulers and are a judgement. Everything that is worked out from them is worked out here:
//   ability   the mean of the known marks, 0 to 100, weighted by what the reader wants to count
//   start     up to 6 points more for a desperate start, up to 6 fewer for an easy one
//   proof     a short rule proves little: years/(years+1) of the distance to 50 counts
//   spread    how far the result may be off, wider where the sources are thin
export const criteria=['war','order','money','politics','works','future']
export const views={
  even:[1,1,1,1,1,1],
  war:[4,1,1,1,0,1],
  peace:[0,3,3,2,2,1],
  legacy:[0,2,1,0,3,4]
}
const spreads=[0,13,9,6]
/** A year with its fraction on a line without a gap: 1 BCE is 0. */
export const moment=text=>{
  const {year,month,day}=dated(text)
  return (year<0?year+1:year)+(month?(month-1)/12+(day?(day-1)/365:0):0)
}
/** Years in power, from terms of [from, to]. Terms that overlap count once, and a rule within one year counts as half a year where no month is known. */
export function yearsOf(terms){
  let sum=0,end=-Infinity
  for(const [a,b] of terms.map(([from,to])=>{
    const a=moment(from),b=moment(to)
    return [a,b>a?b:dated(from).month?a+.05:a+.5]
  }).sort((x,y)=>x[0]-y[0])){
    if(b>end)sum+=b-Math.max(a,end)
    end=Math.max(end,b)
  }
  return sum
}
/** The marks (null for unknown), start 1 to 5, sources 1 to 3 and the years in power give the result with its steps. */
export function score({marks,start,sources},years,weights=views.even){
  let sum=0,all=0
  marks.forEach((mark,i)=>{if(mark!==null){sum+=mark*weights[i];all+=weights[i]}})
  const ability=all?sum/all*10:50,bonus=(start-3)*3,proof=years/(years+1)
  const total=Math.max(0,Math.min(100,50+(ability+bonus-50)*proof))
  return {ability,bonus,proof,total:Math.round(total),spread:spreads[sources]}
}
/** The mean of each mark over all people who have it. */
export const means=all=>criteria.map((_,i)=>{
  const known=all.map(one=>one.marks[i]).filter(mark=>mark!==null)
  return known.reduce((a,b)=>a+b,0)/known.length
})
/** Place in a list, 1 for the most. Equal values share a place. */
export const place=(value,all)=>1+all.filter(other=>other>value).length
