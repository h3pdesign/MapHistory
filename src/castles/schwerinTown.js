import {oldTown} from './oldtown.js'

/** The houses of Schwerin from the survey. Roofs that the aerial picture shows grey get slate, the others tiles in a quieter red than usual. */
export function town(k,data,{styles=[],timbered=()=>.12,...rest}={}){
  const REDS=['#a0644f','#935844','#a86e57','#8b5746'],GREYS=['#6c6f72','#7a7b7b','#5f6468','#85837e']
  const roofs=data.flatMap((b,i)=>{
    const f=b.faces.find(([kind,rings])=>kind===2&&rings[0].length>2),t=b.above;if(!f||!t)return []
    // A place inside: beside the middle of its longest side.
    const r=f[1][0].map(p=>[p[0],p[2]]),n=r.length,s=r.reduce((a,p,j)=>{const q=r[(j+1)%n];return a+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;let best=0,at
    r.forEach((p,j)=>{const q=r[(j+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>best){best=l;at=[(p[0]+q[0])/2-(q[1]-p[1])/l*.4*s,(p[1]+q[1])/2+(q[0]-p[0])/l*.4*s]}})
    const red=t[0]-t[2]>22&&t[0]>t[1]*1.1;return [[...at,red?{roof:REDS[i%4]}:{roof:GREYS[i%4],slate:true}]]
  })
  oldTown(k,data,{styles:[...roofs,...styles],timbered,...rest})
}
