import {stands} from './plans.js'

// Divides the history of a city plan into stages, only from the years that its parts carry.
// A part is a row of public/plans: [kind, rank, first year, last year, certainty, English, German, …].
const next=year=>year+1||1
const weigh=([kind,rank,,,,name])=>kind==='g'||kind==='v'?3:name?[3,2,1][rank]??.5:.5
const byRank=(a,b)=>a[1]-b[1]||(b[9]||0)-(a[9]||0)
// Each name once, the most important part first.
const named=rows=>[...new Map(rows.filter(row=>row[5]).sort(byRank).reverse().map(row=>[row[5],row])).values()].reverse()

/**
 * Stages in order of time: {first, year, since, fresh, gone, ground, renamed}. The city is shown as it stood in `year`,
 * the last year of the stage; `since` is the year of the stage before, null for the first one. Years close together
 * share a stage, so that there are at most `most` after the first. A destroyed quarter always shows.
 */
export function stagesOf({items,span:[start,end],old=[]},most=12){
  const weights=new Map(),add=(year,weight)=>{if(year>start&&year<=end)weights.set(year,(weights.get(year)||0)+weight)}
  for(const row of items){
    if(row[2]!==null)add(row[2],weigh(row))
    if(row[3]!==null)add(next(row[3]),weigh(row)/3)
  }
  for(const [until] of old)add(until,3)
  const groups=[...weights].sort((a,b)=>a[0]-b[0]).map(([year,weight])=>({first:year,year,weight,middle:year}))
  const ruined=items.filter(row=>row[0]==='v'&&row[2]!==null&&row[3]!==null)
  // How much is lost if two neighbours become one stage.
  const cost=(a,b)=>ruined.some(row=>row[2]>=a.first&&row[2]<=a.year&&row[3]<b.year)?Infinity:(b.middle-a.middle)**2*a.weight*b.weight/(a.weight+b.weight)
  while(groups.length>1){
    let best=0,low=Infinity
    for(let i=1;i<groups.length;i++){
      const c=cost(groups[i-1],groups[i])
      if(c<low){low=c;best=i}
    }
    if(!best)break
    const [a,b]=[groups[best-1],groups[best]]
    if(groups.length<=most&&b.year-a.first>(end-start)/150)break
    const weight=a.weight+b.weight
    groups.splice(best-1,2,{first:a.first,year:b.year,weight,middle:(a.middle*a.weight+b.middle*b.weight)/weight})
  }
  const nameAt=year=>old.find(([until])=>year<until)?.[1]
  let since=null
  return [{first:start,year:start},...groups].map(({first,year})=>{
    const before=since,here=items.filter(row=>stands(row,year))
    since=year
    if(before===null)return {first,year,since:null,fresh:named(here),gone:[],ground:true,renamed:false}
    // Parts that came and went within the stage count as new too.
    const fresh=items.filter(row=>row[2]!==null&&row[2]>before&&row[2]<=year),names=new Set(here.map(row=>row[5])),was=new Set(items.filter(row=>stands(row,before)).map(row=>row[5]))
    const gone=items.filter(row=>row[0]!=='v'&&stands(row,before)&&!stands(row,year))
    return {first,year,since:before,fresh:named(fresh).filter(row=>!was.has(row[5])),gone:named(gone).filter(row=>!names.has(row[5])),
      ground:[...fresh,...gone].some(row=>row[0]==='g'),renamed:nameAt(before)!==nameAt(year)}
  })
}
