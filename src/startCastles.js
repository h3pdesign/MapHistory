// The castles in 3D in their section on the start page, mixed anew on each visit: count of them from all, first one from every land,
// then further ones from the lands that have more. all is the list of src/castles/index.js.
const shuffle=(list,random)=>list.map(item=>[random(),item]).sort((a,b)=>a[0]-b[0]).map(([,item])=>item)
export function mixCastles(all,count=14,random=Math.random){
  const lands=Map.groupBy(shuffle(all,random),c=>c.place[0]),rounds=[]
  for(const own of lands.values())own.forEach((castle,i)=>(rounds[i]??=[]).push(castle))
  return rounds.flatMap(round=>shuffle(round,random)).slice(0,count)
}
