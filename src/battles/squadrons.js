// Squadrons that sail in line, for battles with too many ships to write down every way.
const rad=Math.PI/180
const numbers=text=>text.split(';').map(p=>p.trim().split(' ').map(Number))

// Points along the way of the first ship, close enough for the others to sail in her wake.
function wake(keys){
  const track=[]
  for(let i=0;i<keys.length-1;i++){
    const [a,b]=[keys[i],keys[i+1]],before=keys[i-1]||a,after=keys[i+2]||b,span=b[0]-a[0]
    const slope=(p,q,n)=>q[0]===p[0]?0:(q[n]-p[n])/(q[0]-p[0])*span
    for(let j=0;j<20;j++){
      const k=j/20,k2=k*k,k3=k2*k
      track.push([a[0]+span*k,...[1,2].map(n=>a[n]*(2*k3-3*k2+1)+slope(before,b,n)*(k3-2*k2+k)+b[n]*(3*k2-2*k3)+slope(a,after,n)*(k3-k2))])
    }
  }
  track.push(keys.at(-1).slice(0,3))
  let sum=0
  return track.map((p,i)=>[...p,sum+=i?Math.hypot(p[1]-track[i-1][1],p[2]-track[i-1][2]):0])
}
const between=(track,n,v)=>{
  const i=Math.max(1,track.findIndex(p=>p[n]>=v)),[a,b]=[track[i-1],track[i]],k=b[n]===a[n]?0:Math.min(1,(v-a[n])/(b[n]-a[n]))
  return a.map((q,m)=>q+(b[m]-q)*k)
}

/**
 * The ways of all ships by code. A squadron is [codes, way, gap]: with a gap the ships sail in the wake of the first, that far apart, along
 * "phase x y bearing; …". Without one every point carries the gap itself and the line turns as a whole; a gap below 0 puts the first ship last,
 * and one more number is the heading of the ships where they do not sail along their line.
 * The same ships may stand in several entries, one after the other in time. alone holds a line for each ship that leaves her squadron: code, first and last phase, then her points in between.
 */
export function squadrons(lines,alone=''){
  const paths={}
  for(const [codes,text,gap] of lines){
    const keys=numbers(text),track=gap&&wake(keys)
    codes.split(' ').forEach((code,k)=>{
      if(!gap){(paths[code]??=[]).push(...keys.map(([t,x,y,h,g,face=h])=>[t,x-Math.sin(h*rad)*k*g,y+Math.cos(h*rad)*k*g,face]));return}
      const [first,last]=[keys[0],keys.at(-1)],times=new Set(keys.map(p=>p[0]))
      for(let t=first[0];t<last[0];t+=.25)times.add(+t.toFixed(2))
      const spot=at=>at<0?[first[1]+Math.sin(first[3]*rad)*at,first[2]-Math.cos(first[3]*rad)*at]:between(track,3,at).slice(1,3)
      let heading=first[3]
      ;(paths[code]??=[]).push(...[...times].sort((a,b)=>a-b).map(t=>{
        const at=between(track,0,t)[3]-k*gap,[x,y]=spot(at),[u,v]=spot(at-4)
        if(Math.hypot(x-u,y-v)>1)heading=Math.atan2(x-u,v-y)/rad
        return [t,x,y,heading]
      }))
    })
  }
  for(const line of alone.trim().split('\n').filter(Boolean)){
    const [code,from,to]=line.trim().split(' '),points=numbers(line.trim().split(' ').slice(3).join(' '))
    paths[code]=[...(paths[code]||[]).filter(p=>p[0]<from),...points,...(paths[code]||[]).filter(p=>p[0]>to)]
  }
  return paths
}

/** Ships that fire at each other: from, to and "ABC-DEF GHI-JKL". They begin a little after one another. */
export const duels=(...list)=>list.flatMap(([from,to,pairs])=>pairs.split(' ').flatMap((pair,i)=>{
  const [a,b]=pair.split('-'),start=(from+i%4*.05).toFixed(2)
  return [`${start} ${to} ${a} ${b}`,`${start} ${to} ${b} ${a}`]
})).join(';')
