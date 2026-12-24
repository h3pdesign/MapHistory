// Where every ship of a sea battle is at a moment, and in what state. The map and the 3D view share it.
// Positions are in units of the printed plan, headings in degrees from north.
const smooth=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
const turn=(a,b,k)=>a+((b-a)%360+540)%360*k-180*k
const rad=Math.PI/180

function along(path,t){
  let i=path.findIndex(p=>p[0]>t)
  if(i<0)i=path.length
  const a=path[Math.max(0,i-1)],b=path[Math.min(i,path.length-1)]
  if(a===b||t<=a[0])return a.slice(1)
  const span=b[0]-a[0],k=(t-a[0])/span,before=path[i-2]||a,after=path[i+1]||b
  // Ships do not jerk: a smooth curve through the known points.
  const slope=(p,q,n)=>q[0]===p[0]?0:(q[n]-p[n])/(q[0]-p[0])*span
  const curve=n=>{
    const low=Math.min(a[n],b[n])-6,high=Math.max(a[n],b[n])+6,u=slope(before,b,n),v=slope(a,after,n),k2=k*k,k3=k2*k
    return Math.max(low,Math.min(high,a[n]*(2*k3-3*k2+1)+u*(k3-2*k2+k)+b[n]*(3*k2-2*k3)+v*(k3-k2)))
  }
  return [curve(1),curve(2),turn(a[3],b[3],k)]
}

/** Room in metres that ships keep, unless they lie alongside each other. */
const apart=76

export function fleetOf({units,sea}){
  const {ships,grapples,metres}=sea,index=Object.fromEntries(ships.map((s,i)=>[s.code,i])),n=ships.length,room=apart/metres
  const held=grapples.map(([from,to,a,b,...at])=>({from,to,a:index[a],b:index[b],at}))
  // Every ship of a cluster that lies alongside, for as long as it does.
  const grip=({from,to},t)=>smooth((t-from+.18)/.18)*smooth((to+.22-t)/.22)
  const kept=new Map()
  /** gap widens the space between ships that lie alongside, so that a map can show them. */
  function at(t,gap=1){
    const key=t+'/'+gap
    if(kept.has(key))return kept.get(key)
    const out=units.map((u,i)=>{
      if(t>(u[5]??Infinity))return null
      const [x,y,h]=along(u[3],t)
      return {x,y,h}
    })
    const near=new Float32Array(n*n)
    for(const g of held){const w=grip(g,t);if(w)near[g.a*n+g.b]=near[g.b*n+g.a]=w}
    for(const g of held)for(const e of held)if(g!==e)for(const [p,q,r] of [[g.a,g.b,e.b===g.b?e.a:e.a===g.b?e.b:-1],[g.b,g.a,e.b===g.a?e.a:e.a===g.a?e.b:-1]]){
      if(r>=0&&p!==r)near[p*n+r]=near[r*n+p]=Math.max(near[p*n+r],Math.min(near[p*n+q],near[q*n+r]))
    }
    for(let round=0;round<3;round++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const a=out[i],b=out[j]
      if(!a||!b)continue
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01
      if(d>=room)continue
      const push=(room-d)/2*(1-near[i*n+j])/d
      a.x-=dx*push;a.y-=dy*push;b.x+=dx*push;b.y+=dy*push
    }
    for(const g of held){
      const w=grip(g,t),a=out[g.a],b=out[g.b]
      if(!w||!a||!b)continue
      const [right,ahead,by]=g.at,s=Math.sin(b.h*rad),c=Math.cos(b.h*rad),r=right*gap/metres,f=ahead/metres
      a.x+=(b.x+c*r+s*f-a.x)*w;a.y+=(b.y+s*r-c*f-a.y)*w;a.h=turn(a.h,b.h+by,w)
    }
    if(kept.size>5)kept.delete(kept.keys().next().value)
    kept.set(key,out)
    return out
  }
  /** Part of a mast that has gone over the side: 0 stands, 1 lies in the water. */
  const fallen=(ship,mast,t)=>ship.masts[mast]===undefined?0:Math.max(0,Math.min(1,(t-ship.masts[mast])/.09))
  /** Speed over the water in metres for each phase. Ships at anchor or aground have none. */
  const speed=(i,t)=>{const a=at(Math.max(0,t-.02))[i],b=at(t)[i];return a&&b?Math.hypot(a.x-b.x,a.y-b.y)*metres/.02:0}
  return {at,index,fallen,ships,speed}
}
