import {stands} from './plans.js'

// Divides the history of a city plan into stages, only from the years that its parts carry.
// A part is a row of public/plans: [kind, rank, first year, last year, certainty, English, German, …].
const next=year=>year+1||1
// The columns and seats of a building, rank 5, count with it.
const weigh=([kind,rank,,,,name])=>kind==='g'||kind==='v'?3:name?[3,2,1][rank]??.5:rank===5?0:.5
const byRank=(a,b)=>a[1]-b[1]||(b[9]||0)-(a[9]||0)
// Each name once, the most important part first.
const named=rows=>[...new Map(rows.filter(row=>row[5]).sort(byRank).reverse().map(row=>[row[5],row])).values()].reverse()

/**
 * Stages in order of time: {first, year, since, fresh, gone, ground, renamed}. The city is shown as it stood in `year`,
 * the last year of the stage; `since` is the year of the stage before, null for the first one. Years close together
 * share a stage, so that there are at most `most` after the first. A destroyed quarter always shows.
 * A city can name the last years of its stages itself in `steps`.
 */
export function stagesOf({items,span:[start,end],old=[],steps},most=12){
  const weights=new Map(),add=(year,weight)=>{if(year>start&&year<=end)weights.set(year,(weights.get(year)||0)+weight)}
  for(const row of items){
    if(row[2]!==null)add(row[2],weigh(row))
    if(row[3]!==null)add(next(row[3]),weigh(row)/3)
  }
  for(const [until] of old)add(until,3)
  const groups=steps?.filter(year=>year>start&&year<=end).map((year,i,all)=>({first:next(all[i-1]??start),year}))??[...weights].sort((a,b)=>a[0]-b[0]).map(([year,weight])=>({first:year,year,weight,middle:year}))
  const ruined=items.filter(row=>row[0]==='v'&&row[2]!==null&&row[3]!==null)
  // How much is lost if two neighbours become one stage.
  const cost=(a,b)=>ruined.some(row=>row[2]>=a.first&&row[2]<=a.year&&row[3]<b.year)?Infinity:(b.middle-a.middle)**2*a.weight*b.weight/(a.weight+b.weight)
  while(!steps&&groups.length>1){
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

/**
 * The way from one date to a later one, as at most `most` pictures between which the city fills up: {year, rows, growth}.
 * rows is what stands by then: first what is older, within a year streets and water before buildings and the middle before the edge.
 * New ground spreads from the middle, `growth` {at, reach} in degrees. The last picture is the new date itself.
 */
export function passage(items,before,after,middle,most=8){
  const far=([,,,,,,,lon,lat])=>Math.hypot((lon-middle[0])*Math.cos(middle[1]*Math.PI/180),lat-middle[1])
  const widest=rows=>Math.max(0,...rows.map(row=>far(row)+row[9]*1.42)),isGround=row=>row[0]==='g'
  const comes=row=>row[2]!==null&&row[2]>before&&row[2]<=after,goes=row=>row[3]!==null&&row[3]>=before&&row[3]<after&&(comes(row)||stands(row,before))
  const there=items.filter(row=>stands(row,before)),ground=items.filter(row=>isGround(row)&&comes(row)&&stands(row,after))
  // Quarters that were destroyed and rebuilt in between show for a while too. Old ground stays until the new one covers it.
  const events=items.filter(row=>!isGround(row)).flatMap(row=>[...comes(row)?[[row[2],1,row]]:[],...goes(row)?[[next(row[3]),0,row]]:[]])
  const early=([kind])=>'hire'.includes(kind)?0:1
  events.sort((a,b)=>a[0]-b[0]||b[1]-a[1]||early(a[2])-early(b[2])||far(a[2])-far(b[2]))
  const count=ground.length?most:Math.max(1,Math.min(most,events.length))
  const end=widest(ground)*1.3,start=Math.min(widest(there.filter(row=>isGround(row)&&row[1]!==8)),end/2)
  const rows=new Set([...there,...ground]),steps=[]
  let year=before,done=0
  for(let i=1;i<count;i++){
    if(!events.length)year=Math.round(before+(after-before)*i/count)||1
    for(;done<Math.round(events.length*i/count);done++){
      const [when,enters,row]=events[done]
      if(enters)rows.add(row)
      else rows.delete(row)
      year=when
    }
    steps.push({year,rows:new Set(rows),growth:ground.length?{at:middle,reach:start+(end-start)*i/count}:null})
  }
  return [...steps,{year:after}]
}
