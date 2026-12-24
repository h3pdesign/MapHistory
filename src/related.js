// Themes that belong together. A map file names others in `related`, and the link works both ways.
// Ids without a file yet are left out, so that a file can already name a map that is still to come.
const span=m=>m.span||m.area.years||[m.year,m.year]
// The regions connected with a region, earliest first. `side` is -1 before it, 1 after it, 0 at the same time.
export function relatedTo(entries,areaId){
  const own=entries.find(m=>m.area?.id===areaId)
  if(!own)return []
  const [first,last]=span(own)
  return entries.filter(m=>m!==own&&m.area&&(own.related?.includes(m.id)||m.related?.includes(own.id)))
    .sort((a,b)=>span(a)[0]-span(b)[0]).map(m=>({area:m.area,side:span(m)[1]<=first?-1:span(m)[0]>=last?1:0}))
}
