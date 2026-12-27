// Years and books of the historians, counted for their pages. This file knows no page.
/** Years between two years, without a year zero. */
export const length=(a,b)=>b-a-(a<0&&b>0?1:0)
/** Share of the years told that fall in the life, from 0 to 1. */
export const ownTime=([a,b],born,died)=>Math.max(0,length(Math.max(a,born),Math.min(b,died)))/(length(a,b)||1)
/** Books in the ranges that are left. */
export const booksLeft=ranges=>ranges.reduce((sum,[a,b])=>sum+b-a+1,0)
/** Round years for an axis with about five marks. */
export function marks(from,to){
  const step=[10,20,50,100,200,500,1000].find(n=>(to-from)/n<=6)||1000,found=[]
  for(let year=Math.ceil(from/step)*step;year<=to;year+=step)found.push(year||1)
  return found
}
