// A battle over hundreds of kilometres in 3D. Every phase is a scene of a few minutes at true speed and true distances within each fleet.
// Only the gap between the fleets is changed, so that both can be seen. src/fleet.js moves the same ships on the map.
const turn=(a,b,k)=>a+((b-a)%360+540)%360*k-180*k

/** sea.scenes: [minute, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out]. sea.ways: way of each ship in kilometres by minute. */
export function sceneFleet({units,sea}){
  const {ships,scenes,ways,heading}=sea,index=Object.fromEntries(ships.map((s,i)=>[s.code,i])),kept=new Map(),step=.1,edge=6
  function stage(k){
    if(kept.has(k))return kept.get(k)
    const [minute,part,span,middle,enemy,range,out='']=scenes[k],start=minute-part*span,n=Math.ceil(span/step)+2*edge+1,away=out.split(' ')
    const centre=ways[middle](minute),foe=enemy&&ways[enemy](minute),side=ships[index[middle]].army
    let shift=[0,0]
    if(foe){const d=Math.hypot(foe[0]-centre[0],foe[1]-centre[1])||1;shift=[0,1].map(c=>(foe[c]-centre[c])*(range/1000/d-1))}
    const rows=ships.map(ship=>{
      if(away.includes(ship.code))return null
      const way=ways[ship.code],[sx,sy]=ship.army===side?[0,0]:shift,out=new Float64Array(n*3)
      let last
      for(let i=0;i<n;i++){
        const t=start+(i-edge)*step;let x=0,y=0,all=0
        for(let j=-4;j<=4;j++){const w=Math.exp(-j*j/6),p=way(t+j*.15);x+=p[0]*w;y+=p[1]*w;all+=w}
        out[i*3]=(x/all-centre[0]+sx)*1000+600;out[i*3+1]=(y/all-centre[1]+sy)*1000+600
        const h=heading(way,t);last=out[i*3+2]=last===undefined?h:turn(last,h,1)
      }
      // The heading is evened out too.
      const h=out.slice()
      for(let i=0;i<n;i++){let sum=0,all=0;for(let j=-6;j<=6;j++){const w=Math.exp(-j*j/14);sum+=h[Math.max(0,Math.min(n-1,i+j))*3+2]*w;all+=w}out[i*3+2]=sum/all}
      return out
    })
    if(kept.size>2)kept.delete(kept.keys().next().value)
    const made={rows,n,span}
    kept.set(k,made)
    return made
  }
  const recent=new Map()
  function at(t){
    if(recent.has(t))return recent.get(t)
    const k=Math.max(0,Math.min(scenes.length-1,Math.floor(t))),{rows,n,span}=stage(k),s=Math.max(1,Math.min(n-3,edge+(t-k)*span/step)),f=Math.floor(s),q=s-f,q2=q*q,q3=q2*q
    const share=[(-q3+2*q2-q)/2,(3*q3-5*q2+2)/2,(-3*q3+4*q2+q)/2,(q3-q2)/2]
    const all=units.map((u,i)=>{
      const row=rows[i]
      if(!row||t>(u[5]??Infinity))return null
      const c=[0,0,0]
      for(let r=0;r<4;r++)for(let j=0;j<3;j++)c[j]+=row[(f-1+r)*3+j]*share[r]
      return {x:c[0],y:c[1],h:c[2]}
    })
    if(recent.size>5)recent.delete(recent.keys().next().value)
    recent.set(t,all)
    return all
  }
  const speed=(i,t)=>{const k=Math.floor(t),a=at(Math.max(k,t-.01))[i],b=at(Math.max(k+.01,t))[i];return a&&b?Math.hypot(a.x-b.x,a.y-b.y)/.01:0}
  return {at,index,ships,speed,fallen:()=>0}
}
