// Units start and stop softly and keep their pace through the points between. The curve never leaves the range
// between two neighbouring points, so a unit that waits stands still and none swings past its place.
const slopes=new WeakMap()
function slopesOf(path){
  let made=slopes.get(path)
  if(made)return made
  const step=path.slice(1).map(([t,x,y],i)=>{const [a,b,c]=path[i],d=t-a||1e-6;return [(x-b)/d,(y-c)/d,d]})
  made=path.map((_,i)=>[0,1].map(k=>{
    const a=step[i-1],b=step[i]
    if(!a||!b||a[k]*b[k]<=0)return 0
    // Weighted harmonic mean of both sides (Fritsch and Carlson).
    const u=2*b[2]+a[2],v=b[2]+2*a[2]
    return (u+v)/(u/a[k]+v/b[k])
  }))
  slopes.set(path,made)
  return made
}
/** Place on a path [[phase, x, y], …] at phase t, null before it begins. */
export function along(path,t){
  const next=path.findIndex(([phase])=>phase>t)
  if(next===0)return null
  if(next<0)return path.at(-1).slice(1,3)
  const [a,...from]=path[next-1],[b,...to]=path[next],m=slopesOf(path),d=b-a,k=(t-a)/d,q=1-k
  return [0,1].map(i=>(1+2*k)*q*q*from[i]+k*q*q*d*m[next-1][i]+k*k*(3-2*k)*to[i]-k*k*q*d*m[next][i])
}
