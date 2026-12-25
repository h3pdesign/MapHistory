// Puts the lines of a ring together, each point as the step from the one before.
export function joinArcs(arcs,ring){
  const out=[]
  let x=0,y=0
  ring.forEach((n,k)=>{
    const steps=arcs[n<0?~n:n],points=[]
    for(let i=0,a=0,b=0;i<steps.length;i+=2)points.push([a+=steps[i],b+=steps[i+1]])
    if(n<0)points.reverse()
    // Each line starts at the end of the one before.
    for(const [a,b] of k?points.slice(1):points){out.push(a-x,b-y);x=a;y=b}
  })
  return out
}
