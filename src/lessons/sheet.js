// What a worksheet needs besides its text, apart from the page so that it can be tested.
/** The rows in another order, the same on every sheet of a class. word: the id of the lesson. */
export function mixed(rows,word){
  let seed=[...word].reduce((sum,c)=>sum*31+c.charCodeAt(0)>>>0,rows.length)
  const list=[...rows]
  for(let i=list.length-1;i>0;i--){
    seed=seed*1664525+1013904223>>>0
    const j=Math.floor(seed/2**32*(i+1))
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  if(list.length<2)return list
  // Never the solution itself.
  return list.every((row,i)=>row===rows[i])?[...list.slice(1),list[0]]:list
}
/** The path of a QR code from codes.json, see scripts/lesson-codes.py. */
export const squares=(side,code)=>dots(side,[...atob(code)].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(''))
/** The path of a square of 0 and 1. */
export function dots(side,bits){
  let path=''
  for(let y=0;y<side;y++)for(let x=0;x<side;x++)if(bits[y*side+x]==='1'){
    let wide=1
    while(x+wide<side&&bits[y*side+x+wide]==='1')wide++
    path+=`M${x} ${y}h${wide}v1h-${wide}z`
    x+=wide
  }
  return path
}
