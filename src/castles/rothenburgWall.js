import {DARK,PLAIN,RUBBLE,TILES,WOOD} from './kit.js'

// The town wall. Its line and height (about 7 m) from OpenStreetMap and the survey, the covered walkway on its inner side after photographs.
// Both lines run with the clock on a map, so that the town lies to the right.
const HIGH=[
  [[-212,-482.2],[-127,-474.5],[-83,-470],[-44,-470],[-38,-470],[71,-475.5],[128,-480],[134,-481],[200,-487],[247,-493],[282,-494],[286,-491.5],[303,-458.5],[325,-407.5],[331,-399.5],[335,-389.5],[351,-333.5],[356,-307],[356,-293],[354.5,-271],[354,-264],[354,-231.5],[350,-189],[350,-184],[348,-157],[341.5,-129.5],[334,-111],[331,-97.5],[322,-64],[315.5,-43.5],[309,-23.5],[301,-9],[291,12],[266,48],[242,76],[220,100],[208,108],[175.5,139.5],[112.5,187],[110,196],[117.5,210.5],[116,292],[114.5,329],[113,383],[113,424],[113,442],[117,528]],
  [[-306,-428],[-259,-466],[-220,-482.5]]
]
const LOW=[
  [[97,543],[29,571],[-1,582],[-23,581],[-32,559],[-47,517],[-50,508],[-55,494],[-62,476],[-66,453],[-67,429],[-50,401],[-7,348],[16,305],[27,270],[23,264]],[[23,264],[13,259],[25,229],[31,219]],[[29,221],[23,207],[16,158],[-10,103],[-15,83],[-30,37],[-61,46],[-77,47],[-107,30],[-126,18],[-191,-15],[-211,-27],[-261,-37],[-294,-38],[-313,-35],[-317,-65],[-321,-86]],
  [[-324,-94],[-338,-106],[-326,-115],[-309,-169],[-294,-191],[-290,-232],[-295,-280],[-292,-299],[-281,-325],[-280,-354],[-296,-406],[-307,-418]]
]
/** Pieces of the wall in the survey, which it takes for houses: [x, z] in their middle. */
const PIECES=[[57,-43],[25,-471],[-50,-468],[-201,-479],[35,-471],[41,-471],[177,-482],[111,-477],[-27,-470],[-120,21],[-136,12],[-193,-20],[135,-480],[138,-480],[335,-393],[81,536]]
export const isWall=b=>{let x=0,z=0,n=0,w=1e9,e=-1e9;for(const p of b.points){x+=p[0];z+=p[2];n++;w=Math.min(w,p[0]);e=Math.max(e,p[0])}return e-w>400||PIECES.some(q=>Math.hypot(q[0]-x/n,q[1]-z/n)<3)}
/** Where a street passes the wall. */
const GATES=[[333,-394],[-312.5,-37]]

export function townWall(k,ground){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  /** Points every `each` metres with the direction to the right, and the ground at both sides, smoothed. */
  const walk=(line,each)=>{
    const pts=line.slice(0,-1).flatMap((a,i)=>{const b=line[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/each));return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])});pts.push(line.at(-1))
    const all=pts.map(([x,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return {x,z,n,in:ground(x+n[0]*1.6,z+n[1]*1.6),out:ground(x-n[0]*1.6,z-n[1]*1.6)}})
    return all.map((q,i)=>{const near=all.slice(Math.max(0,i-2),i+3);return {...q,y:near.reduce((s,p)=>s+p.in,0)/near.length}})
  }
  const P=(q,o,y)=>[q.x+q.n[0]*o,y,q.z+q.n[1]*o],gate=(a,b)=>GATES.some(([x,z])=>Math.hypot((a.x+b.x)/2-x,(a.z+b.z)/2-z)<2.6)
  for(const line of HIGH){
    const w=walk(line,4.3)
    for(let i=1;i<w.length;i++){
      const a=w[i-1],b=w[i],fa=a.y+4.9,fb=b.y+4.9,ta=fa+2.1,tb=fb+2.1,open=gate(a,b),l=Math.hypot(b.x-a.x,b.z-a.z)
      loose('#a99a80',RUBBLE,()=>{
        // Seen from the fields, then from the town below and above the walkway.
        const g=open?3.6:0;k.quad(P(b,-.5,open?b.out+g:Math.min(b.in,b.out)-1),P(a,-.5,open?a.out+g:Math.min(a.in,a.out)-1),P(a,-.5,ta),P(b,-.5,tb))
        k.quad(P(a,.5,open?a.in+g:Math.min(a.in,a.out)-1),P(b,.5,open?b.in+g:Math.min(b.in,b.out)-1),P(b,.5,fb),P(a,.5,fa));k.quad(P(a,0,fa),P(b,0,fb),P(b,0,tb),P(a,0,ta))
        for(let j=0,n=Math.max(1,Math.round(l/1.45));j<n;j++){const t=(j+.5)/n,q={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,n:a.n},y=fa+(fb-fa)*t-.28,d=[(b.x-a.x)/l*.16,(b.z-a.z)/l*.16],p=(o,y,s)=>{const c=P(q,o,y);return [c[0]+d[0]*s,y,c[2]+d[1]*s]}
          k.quad(p(.5,y-.75,-1),p(.5,y-.75,1),p(1.5,y-.12,1),p(1.5,y-.12,-1));k.tri(p(.5,y-.75,1),p(.5,y,1),p(1.5,y-.12,1),[[0,0],[0,.7],[1,.6]]);k.tri(p(.5,y,-1),p(.5,y-.75,-1),p(1.5,y-.12,-1),[[0,.7],[0,0],[1,.6]])}
      })
      if(open)loose('#8f826c',RUBBLE,()=>k.quad(P(a,.5,a.in+3.6),P(a,-.5,a.out+3.6),P(b,-.5,b.out+3.6),P(b,.5,b.in+3.6)))
      loose('#6b5a48',WOOD,()=>{k.quad(P(a,1.8,fa),P(b,1.8,fb),P(b,0,fb),P(a,0,fa));k.quad(P(a,1.8,fa-.26),P(b,1.8,fb-.26),P(b,1.8,fb),P(a,1.8,fa));k.quad(P(a,.5,fa-.26),P(b,.5,fb-.26),P(b,1.8,fb-.26),P(a,1.8,fa-.26))})
      loose('#4c3d31',PLAIN,()=>{
        for(const y of [.5,.98])k.quad(P(a,1.76,fa+y),P(b,1.76,fb+y),P(b,1.76,fb+y+.12),P(a,1.76,fa+y+.12))
        const d=[(b.x-a.x)/l*.1,(b.z-a.z)/l*.1],p=(o,y,s)=>{const c=P(a,o,y);return [c[0]+d[0]*s,y,c[2]+d[1]*s]};k.quad(p(1.8,fa-.1,-1),p(1.8,fa-.1,1),p(1.8,fa+2.02,1),p(1.8,fa+2.02,-1));k.quad(p(1.8,fa,1),p(1.6,fa,1),p(1.6,fa+2,1),p(1.8,fa+2,1));k.quad(p(1.6,fa,-1),p(1.8,fa,-1),p(1.8,fa+2,-1),p(1.6,fa+2,-1))
        const c=P(b,1.78,fb+1.95),e=P(b,1.78,fb+1.8);k.quad(P(a,1.78,fa+.05),p(1.78,fa+.05,2),c,e)
        k.quad(P(a,2.1,fa+1.86),P(b,2.1,fb+1.86),P(b,-.75,tb),P(a,-.75,ta))
      })
      loose(i%5?'#9a5b48':'#8c5241',TILES,()=>{const s=(o,p)=>P(o,.35,p+3.05),v=[[0,0],[l,0],[l,2.1],[0,2.1]];k.quad(P(a,2.15,fa+1.9),P(b,2.15,fb+1.9),s(b,fb),s(a,fa),v);k.quad(P(b,-.85,tb-.02),P(a,-.85,ta-.02),s(a,fa),s(b,fb),v)})
      if(i%2)loose('#25211e',DARK,()=>{const q=t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,n:a.n}),y=(fa+fb)/2+.75;k.quad(P(q(.54),-.53,y),P(q(.46),-.53,y),P(q(.46),-.53,y+.8),P(q(.54),-.53,y+.8));k.quad(P(q(.46),.03,y),P(q(.54),.03,y),P(q(.54),.03,y+.8),P(q(.46),.03,y+.8))})
    }
  }
  for(const line of LOW){
    const w=walk(line,6)
    for(let i=1;i<w.length;i++){
      const a=w[i-1],b=w[i],ta=Math.max(a.y,a.out)+3.1,tb=Math.max(b.y,b.out)+3.1,l=Math.hypot(b.x-a.x,b.z-a.z);if(gate(a,b))continue
      loose('#a3957c',RUBBLE,()=>{k.quad(P(b,-.4,Math.min(b.in,b.out)-1.5),P(a,-.4,Math.min(a.in,a.out)-1.5),P(a,-.4,ta),P(b,-.4,tb));k.quad(P(a,.4,Math.min(a.in,a.out)-1),P(b,.4,Math.min(b.in,b.out)-1),P(b,.4,tb),P(a,.4,ta))})
      loose('#94584a',TILES,()=>{const v=[[0,0],[l,0],[l,.8],[0,.8]];k.quad(P(a,.62,ta-.08),P(b,.62,tb-.08),P(b,0,tb+.5),P(a,0,ta+.5),v);k.quad(P(b,-.62,tb-.08),P(a,-.62,ta-.08),P(a,0,ta+.5),P(b,0,tb+.5),v)})
    }
  }
}
