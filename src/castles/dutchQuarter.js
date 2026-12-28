import {BRICK,GLASS,PLAIN,TILES,within} from './kit.js'

// The fronts of Potsdam's Dutch Quarter on the walls of the survey: brick without plaster, white frames, shutters, a white door with steps.
// Two kinds of house stand there: the narrow one of three windows with its gable to the street, and that of five windows with the eaves
// to the street and a small gable in the middle. Which one stands where follows the measured roof; the colours go by rule.
const BLOCKS=[[[136,-428],[116,-427],[113,-384],[277,-414],[260,-494],[135,-459]],[[112,-368],[110,-279],[296,-318],[281,-401]],[[278,-500],[290,-417],[419,-445],[406,-531]],[[298,-405],[313,-320],[433,-342],[423,-431]]]
const BRICKS=['#9d6e5e','#956a5c','#a47564','#8f6558','#a06c5f'],SHUTTERS=['#3f5b45','#3f5b45','#4b6a55','#8d3b32','#e4e1d6','#37506a'],WHITE='#efece3',DOORS=['#3f5b45','#6e3a2c','#e4e1d6','#37506a']
const chance=i=>{const s=Math.sin(i*91.7+5.1)*43758.5453;return s-Math.floor(s)}
/** Whether a place lies in one of the four blocks. */
export const inQuarter=(x,z)=>BLOCKS.some(r=>within(r,x,z))
/** Gives `front` of oldTown() for the houses of the quarter. */
export const dutch=k=>({P,uv,a,e,topAt,base,n,mid,fill,beside})=>{
  // Only the walls towards a street.
  if(inQuarter(mid[0]+n[0]*5.5,mid[2]+n[1]*5.5)||e-a<4||beside((a+e)/2)>base+3)return false
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),id=Math.round(mid[0]*3+mid[2]*7)
  const box=(u0,u1,v0,v1,o)=>{k.quad(P(u0,v0,o),P(u1,v0,o),P(u1,v1,o),P(u0,v1,o));k.quad(P(u0,v1,o),P(u1,v1,o),P(u1,v1),P(u0,v1));k.quad(P(u0,v0),P(u0,v0,o),P(u0,v1,o),P(u0,v1));k.quad(P(u1,v0,o),P(u1,v0),P(u1,v1),P(u1,v1,o))},plate=(u0,u1,v0,v1,o)=>k.quad(P(u0,v0,o),P(u1,v0,o),P(u1,v1,o),P(u0,v1,o))
  const low=Math.min(topAt(a+.03),topAt(e-.03)),crest=Math.max(...uv.map(q=>q[1])),eave=low<base+3?crest:low,gabled=crest>eave+2&&e-a<14
  fill_()
  // A long wall is a row of houses.
  const many=gabled?1:Math.max(1,Math.round((e-a)/(e-a>16?11.5:14)))
  for(let i=0;i<many;i++)house(a+(e-a)*i/many,a+(e-a)*(i+1)/many,id+i)
  return true
  function fill_(){loose(BRICKS[Math.floor(chance(id)*BRICKS.length)],BRICK,()=>fill(uv,q=>q))}
  function house(u0,u1,no){
    const brick=BRICKS[Math.floor(chance(id)*BRICKS.length)],pick=(list,i)=>list[Math.floor(chance(no+i)*list.length)],shutter=pick(SHUTTERS,.3),long=u1-u0,axes=long<5.5?2:long<9.8?3:5,wide=long/axes,floors=eave-base>5.2?2:1,story=(eave-base-.45)/floors,c=(u0+u1)/2,w=Math.min(1.12,wide*.46),panes=[],leaves=[]
    const door=axes===5?2:axes===3&&chance(no+.9)<.45?1:chance(no+.6)<.5?0:axes-1
    for(let f=0;f<floors;f++)for(let i=0;i<axes;i++)if(f||i!==door){const u=u0+wide*(i+.5),h=Math.min(f?1.72:1.9,story-1);panes.push([u,base+(f?story*f+.72:1.15),w,h,true])}
    // The gable: a curved outline that rises over the roof, with a cap of stone.
    const cap=[]
    if(gabled){
      const h=crest-eave,top=uv.reduce((m,q)=>q[1]>m[1]?q:m)[0],curved=chance(no+.15)<.62,steps=curved?9:3
      for(const s of [-1,1]){const foot=s<0?u0:u1,line=[[foot,eave+.05],[foot,eave+.75]]
        if(curved)for(let j=1;j<=steps;j++){const t=j/steps;line.push([foot+(top-foot)*t*.9,eave+h*t+.55+.42*Math.sin(t*Math.PI*2-.5)+.2*t])}
        else for(let j=1;j<=steps;j++){const t=j/(steps+1);line.push([foot+(top-foot)*(t-.25)*1.2,eave+h*t+.75],[foot+(top-foot)*t*1.02,eave+h*t+.75])}
        cap.push(line)}
      const [l,r]=cap,rise=Math.max(l.at(-1)[1],crest+.55);l.push([l.at(-1)[0],rise]);r.push([r.at(-1)[0],rise])
      const rim=[...l,[top,rise+.35],...[...r].reverse()],o=.05
      loose(brick,BRICK,()=>{for(let j=1;j<l.length;j++){const [A,B,C,D]=[l[j-1],r[j-1],r[j],l[j]];k.quad(P(...A,o),P(...B,o),P(...C,o),P(...D,o),[A,B,C,D]);k.quad(P(...B,-.32),P(...A,-.32),P(...D,-.32),P(...C,-.32),[B,A,D,C])}k.tri(P(...l.at(-1),o),P(...r.at(-1),o),P(top,rise+.35,o),[l.at(-1),r.at(-1),[top,rise+.35]])})
      loose(WHITE,PLAIN,()=>{for(let j=1;j<rim.length;j++){const [p,q]=[rim[j-1],rim[j]];k.quad(P(...p,.14),P(...q,.14),P(...q,-.36),P(...p,-.36));k.quad(P(p[0],p[1]-.16,.14),P(q[0],q[1]-.16,.14),P(...q,.14),P(...p,.14))}box(u0,u1,eave-.12,eave+.1,.12)})
      const n2=h>4.4&&long>6.5?2:1;for(let i=0;i<n2;i++)panes.push([top+(i-(n2-1)/2)*2.3,eave+.75,w*.92,Math.min(1.55,h*.4),true]);if(h>4)panes.push([top,eave+h*.62,.7,.95,false])
    }else{
      loose(WHITE,PLAIN,()=>{box(u0,u1,eave-.42,eave-.12,.16);box(u0,u1,eave-.12,eave+.06,.4)})
      // The small gable in the middle of the house of five windows, on the roof behind the eaves.
      if(axes===5){const g=1.75,y=eave+2.1,p=eave+3.3,q=[[c-g,eave],[c+g,eave],[c+g,y],[c,p],[c-g,y]],B=(u,v)=>P(u,v,-3.4)
        loose(brick,BRICK,()=>{k.quad(...q.filter((_,i)=>i!==3).map(s=>P(...s,.06)),q.filter((_,i)=>i!==3));k.tri(P(...q[4],.06),P(...q[2],.06),P(...q[3],.06),[q[4],q[2],q[3]]);k.quad(P(c-g,eave,-3.4),P(c-g,eave),P(c-g,y),B(c-g,y));k.quad(P(c+g,eave),P(c+g,eave,-3.4),B(c+g,y),P(c+g,y))})
        loose('#85584b',TILES,()=>{k.quad(P(c-g-.2,y-.12,.2),P(c,p+.08,.2),B(c,p+.08),B(c-g-.2,y-.12));k.quad(P(c,p+.08,.2),P(c+g+.2,y-.12,.2),B(c+g+.2,y-.12),B(c,p+.08))})
        loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){const A=[c+s*(g+.2),y-.12],C=[c,p+.08];s<0?k.quad(P(A[0],A[1]-.2,.21),P(C[0],C[1]-.2,.21),P(...C,.21),P(...A,.21)):k.quad(P(C[0],C[1]-.2,.21),P(A[0],A[1]-.2,.21),P(...A,.21),P(...C,.21))}})
        panes.push([c,eave+.55,w,1.45,true])}
    }
    for(const [u,v,b,h,s] of panes)if(s&&wide>b*2.05)for(const d of [-1,1])leaves.push([u+d*(b*.5+b*.27+.06),v,b*.27,h])
    loose(WHITE,PLAIN,()=>{for(const [u,v,b,h] of panes){plate(u-b/2-.07,u+b/2+.07,v-.07,v+h+.07,.04);plate(u-b/2-.12,u+b/2+.12,v-.17,v-.06,.12)}})
    loose('#39444b',GLASS,()=>{for(const [u,v,b,h] of panes){plate(u-b/2+.03,u-.03,v+.03,v+h-.03,.06);plate(u+.03,u+b/2-.03,v+.03,v+h-.03,.06)}})
    loose(WHITE,PLAIN,()=>{for(const [u,v,b,h] of panes)for(const t of [.36,.68])plate(u-b/2,u+b/2,v+h*t-.025,v+h*t+.025,.075)})
    loose(shutter,PLAIN,()=>{for(const [u,v,b,h] of leaves)plate(u-b,u+b,v,v+h,.07)})
    // The door in a white frame with a light above it, reached by two steps.
    const u=u0+wide*(door+.5)
    loose(WHITE,PLAIN,()=>{box(u-.82,u+.82,base-.3,base+3.05,.1);box(u-.95,u+.95,base+3.05,base+3.25,.24)})
    loose(pick(DOORS,.77),PLAIN,()=>plate(u-.52,u+.52,base+.32,base+2.35,.13));loose('#39444b',GLASS,()=>plate(u-.52,u+.52,base+2.45,base+2.92,.13))
    loose('#b9b2a4',PLAIN,()=>{box(u-.85,u+.85,base-.4,base+.3,.45);box(u-.95,u+.95,base-.4,base+.14,.8)})
  }
}
