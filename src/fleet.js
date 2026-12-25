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

/** Room in metres that ships keep, unless they lie alongside each other. Rowing boats and ships of oars need less. */
const berth={boat:24,gunboat:50,gunboat1861:46,tugboat:46,trireme:40,phoenician:40,quinquereme:48,corvus:48,polyreme:58,liburnian:34,transport:36,galley:44,lantern:50,turk:42,galliot:34,galleass:66,panokseon:42,sekibune:34,atakebune:46,pinnace:44}

export function fleetOf({units,sea}){
  const {ships,grapples,metres,gale=99}=sea,index=Object.fromEntries(ships.map((s,i)=>[s.code,i])),n=ships.length,berths=ships.map(s=>(berth[s.kind]||76)/2/metres)
  const held=grapples.map(([from,to,a,b,...at])=>({from,to,a:index[a],b:index[b],at}))
  // Every ship of a cluster that lies alongside, for as long as it does.
  const grip=({from,to},t)=>smooth((t-from+.18)/.18)*smooth((to+.22-t)/.22)
  // The way of every ship is worked out once: ships in each other's way go round, and what they have
  // given way fades slowly. Then it is evened out over time, so that nothing jumps or turns on the spot.
  const step=.02,first=Math.min(0,...units.map(u=>u[3][0][0])),steps=Math.ceil((Math.max(...units.map(u=>Math.max(u[3].at(-1)[0],u[5]??0)))-first)/step)+1
  const raw=new Float32Array(steps*n*3)
  {
    const aside=new Float32Array(n*2),near=new Float32Array(n*n),here=units.map(()=>[0,0,0]),free=new Float32Array(n)
    for(let s=0;s<steps;s++){
      const t=first+s*step
      units.forEach((u,i)=>{
        const at=along(u[3],t),was=here[i]
        // Ships at anchor or aground hardly give way.
        free[i]=!s||Math.hypot(at[0]-was[0],at[1]-was[1])*metres>.05?1:.1
        here[i]=at;aside[i*2]*=.9;aside[i*2+1]*=.9
      })
      near.fill(0)
      const now=held.filter(g=>grip(g,t))
      for(const g of now)near[g.a*n+g.b]=near[g.b*n+g.a]=grip(g,t)
      for(const g of now)for(const e of now)if(g!==e)for(const [p,q,r] of [[g.a,g.b,e.b===g.b?e.a:e.a===g.b?e.b:-1],[g.b,g.a,e.b===g.a?e.a:e.a===g.a?e.b:-1]]){
        if(r>=0&&p!==r)near[p*n+r]=near[r*n+p]=Math.max(near[p*n+r],Math.min(near[p*n+q],near[q*n+r]))
      }
      for(let round=0;round<3;round++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        const dx=here[j][0]+aside[j*2]-here[i][0]-aside[i*2],dy=here[j][1]+aside[j*2+1]-here[i][1]-aside[i*2+1],square=dx*dx+dy*dy,room=berths[i]+berths[j]
        if(square>=room*room)continue
        if(t>(units[i][5]??Infinity)||t>(units[j][5]??Infinity)||t<(ships[i].since??-1)||t<(ships[j].since??-1))continue
        const d=Math.sqrt(square)||.01
        // A little to the side, so that ships that meet head on pass each other.
        const push=(room-d)*(1-near[i*n+j])/d,x=(dx-dy*.25)*push,y=(dy+dx*.25)*push,k=free[i]/(free[i]+free[j])
        aside[i*2]-=x*k;aside[i*2+1]-=y*k;aside[j*2]+=x*(1-k);aside[j*2+1]+=y*(1-k)
      }
      for(let i=0;i<n;i++){
        const o=(s*n+i)*3
        raw[o]=here[i][0]+aside[i*2];raw[o+1]=here[i][1]+aside[i*2+1];raw[o+2]=s?raw[o-n*3+2]+turn(0,here[i][2]-raw[o-n*3+2],1):here[i][2]
      }
    }
  }
  const even=(from,sigma,parts)=>{
    const out=from.slice(),reach=Math.ceil(sigma*2.5),weights=[]
    for(let k=-reach;k<=reach;k++)weights.push(Math.exp(-k*k/(2*sigma*sigma)))
    const all=weights.reduce((a,b)=>a+b)
    for(let s=0;s<steps;s++)for(let i=0;i<n;i++)for(const c of parts){
      let sum=0
      for(let k=-reach;k<=reach;k++)sum+=weights[k+reach]*from[(Math.max(0,Math.min(steps-1,s+k))*n+i)*3+c]
      out[(s*n+i)*3+c]=sum/all
    }
    return out
  }
  let way=even(raw,2.5,[0,1])
  // A ship under way points where she goes. In the storm, alongside another or at rest she keeps her own heading.
  for(let i=0;i<n;i++)for(let s=0;s<steps;s++){
    const o=(s*n+i)*3,p=(Math.max(0,s-1)*n+i)*3,q=(Math.min(steps-1,s+1)*n+i)*3,t=first+s*step
    const dx=way[q]-way[p],dy=way[q+1]-way[p+1],fast=Math.hypot(dx,dy)*metres/(2*step)
    const off=turn(0,Math.atan2(dx,-dy)/rad-way[o+2],1)
    const own=Math.max(smooth((t-gale+.2)/.2),...held.map(g=>g.a===i||g.b===i?grip(g,t):0))
    raw[o+2]=way[o+2]+off*smooth((fast-200)/500)*smooth((150-Math.abs(off))/50)*(1-own)
  }
  way.forEach((_,o)=>{if(o%3===2)way[o]=raw[o]})
  way=even(way,4,[2])
  const kept=new Map()
  /** gap widens the space between ships that lie alongside, so that a map can show them. */
  function at(t,gap=1){
    const key=t+'/'+gap
    if(kept.has(key))return kept.get(key)
    const s=Math.max(0,Math.min(steps-1.001,(t-first)/step)),f=Math.floor(s),k=s-f,k2=k*k,k3=k2*k
    const rows=[Math.max(0,f-1),f,f+1,Math.min(steps-1,f+2)],share=[(-k3+2*k2-k)/2,(3*k3-5*k2+2)/2,(-3*k3+4*k2+k)/2,(k3-k2)/2]
    const out=units.map((u,i)=>{
      if(t>(u[5]??Infinity)||t<(ships[i].since??-1))return null
      const c=[0,0,0]
      for(let r=0;r<4;r++)for(let j=0;j<3;j++)c[j]+=way[(rows[r]*n+i)*3+j]*share[r]
      return {x:c[0],y:c[1],h:c[2]}
    })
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
