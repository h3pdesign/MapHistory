import {pave,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {arc,ASHLAR,BRICK,CLOTH,frame,GLASS,grow,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,TILES,WOOD} from './kit.js'

// Walls and roofs from the survey. Windows, half-timbering, galleries, dormers and the round tower are set by hand after photographs.
// F(a, b): the wall from a to b, left to right as somebody sees it who stands before it.
const SAND='#b58f78',DARKER='#97806f',BRICKS='#c2a08c',CREAM='#ecdcbb',BLACK='#6d6459',TIMBER='#70383a',OLD='#43352c',RED='#a8474a',WHITE='#f1ebdf',TILE='#8e6657',REDDER='#b27a66',COPPER='#7fae9e',FRAME='#c7a993',BAR='#e9e3d6'
const F=(a,b)=>face(a,b),spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]},story=(name,text)=>({item:{name,text}})
/** A patch of climbing leaves flat on a wall. */
const leaves=(k,f,u,y,i)=>k.polygon(Array.from({length:7},(_,j)=>{const a=j*.8976+i,r=.55+((i*3+j*5)%7)*.07;return spot(f,u+Math.cos(a)*r,.05+(i%5)*.03,y+Math.sin(a)*r)}))
const kit=k=>{
  const m=mason(k,{stone:SAND,trim:FRAME,roof:TILE}),{block,loose,rows}=m
  /** A window with a stone frame and bars, and with red and white shutters where shut. */
  const pane=(f,u,y,w=1,h=1.4,{shut,kind='rect',bars=[2,3],ink=FRAME,back='pane',deep=.32,frame:rim=.14,n=1,gap=.16}={})=>{
    if(shut)for(const s of [-1,1]){const c=u+s*(n*w/2+(n-1)*gap/2+w*.34+.1),q=w*.3;loose(RED,PLAIN,()=>block(f,c-q,c+q,y,y+h,.09,.0));loose(WHITE,PLAIN,()=>block(f,c-q,c+q,y+h*.34,y+h*.66,.11,.05))}
    return m.lights(f,u,y,{n,w,h,gap,kind,deep,back,over:false,sill:!!rim,ink,frame:rim&&kind==='rect'?[ink,rim]:undefined,bars:back==='pane'&&bars?[...bars,'#3f4448']:undefined})
  }
  /** Round-headed windows with a frame that follows the arch. */
  const round=(f,u,y,w,h,o)=>{loose(FRAME,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2,.16,.06,8));return pane(f,u,y,w,h,{kind:'round',bars:[2,4],...o})}
  const slit=(f,u,y,h=1,w=.3)=>[[f.at(u),y,'rect',w,h,.5,'dark']]
  /** Half-timbering: sill, rail and plate, posts at the places given, and struts between them: 1 rising, -1 falling, 2 a cross. */
  const beams=(f,a,b,y0,y1,posts,{rails=[.5],struts={},ink=TIMBER,w=.2,o=.05}={})=>loose(ink,PLAIN,()=>{
    for(const y of [y0,y1-w])block(f,a,b,y,y+w,o+.02,-.03);for(const t of rails)block(f,a,b,y0+(y1-y0)*t-w*.4,y0+(y1-y0)*t+w*.4,o,-.03)
    posts.forEach((p,i)=>{block(f,Math.max(a,p-w/2),Math.min(b,p+w/2),y0,y1,o,-.03);const q=posts[i+1],s=struts[i];if(s&&q){if(s>0)k.beam(spot(f,p+.1,o*.6,y0+.1),spot(f,q-.1,o*.6,y1-.1),w*.8,.08);if(s!==1)k.beam(spot(f,p+.1,o*.6,y1-.1),spot(f,q-.1,o*.6,y0+.1),w*.8,.08)}})
  })
  /** The timbers of a gable: a triangle from a to b at y0 with its point at top. */
  const gable=(f,a,b,y0,top,{levels=2,ink=TIMBER}={})=>loose(ink,PLAIN,()=>{
    const c=(a+b)/2,r=(b-a)/2,rise=top-y0;for(const s of [-1,1])k.beam(spot(f,c+s*r,.05,y0),spot(f,c,.05,top),.24,.1);block(f,a,b,y0-.1,y0+.12,.08)
    for(let i=1;i<=levels;i++){const t=i/(levels+1),q=r*(1-t);block(f,c-q,c+q,y0+rise*t-.09,y0+rise*t+.09,.07)}
    for(const d of [-.6,-.25,.25,.6]){const h=rise*(1-Math.abs(d));block(f,c+d*r-.09,c+d*r+.09,y0,y0+h-.1,.06)}
  })
  /** Dormers under a roof that is drawn down over them, in rows up the slope: f runs along the eaves at the height low, the ridge lies high and back metres behind. */
  const sheds=(f,low,high,back,list,{w=1.1,h=.75,ink=TILE,wall=OLD}={})=>{
    const s=(high-low)/back
    for(const [u,y] of list){
      const i=(y-low)/s,d=h/(s-.28),q=w/2,p=(a,o,v)=>spot(f,u+a,-i-o,v);if(y+s*d>high)continue
      loose(wall,PLAIN,()=>k.quad(p(-q,0,y),p(q,0,y),p(q,0,y+h),p(-q,0,y+h)));loose('#363e45',GLASS,()=>k.quad(p(-q*.72,-.02,y+.12),p(q*.72,-.02,y+.12),p(q*.72,-.02,y+h-.1),p(-q*.72,-.02,y+h-.1)))
      loose(ink,TILES,()=>{const a=q+.12,b=q+d*.42,e=y+h-.02;k.quad(p(-a,-.16,e),p(a,-.16,e),p(b,d,y+s*d+.05),p(-b,d,y+s*d+.05));k.polygon([p(-a,-.16,e),p(-b,d,y+s*d+.05),p(-q,0,y)]);k.polygon([p(a,-.16,e),p(q,0,y),p(b,d,y+s*d+.05)])})
    }
  }
  /** A breastwork of boards, red and white. */
  const boards=(f,a,b,y0,y1,o=.1,step=.32)=>{loose(RED,PLAIN,()=>{block(f,a,b,y0,y1,o,o-.1);block(f,a,b,y1,y1+.1,o+.06,o-.14)});loose(WHITE,PLAIN,()=>{for(let u=a+step/2;u<b-.05;u+=step)block(f,u,Math.min(b,u+step*.3),y0+.06,y1-.04,o+.02,o)})}
  const flowers=(f,a,b,y,o=.25)=>{for(let u=a+.15,i=0;u<b;u+=.3,i++){const [x,z]=f.at(u,o);loose(i%3?'#c23a55':'#4d6e35',LEAVES,()=>k.cone(x,z,.2,.12,y,y+.28,5))}}
  const flag=(x,y,z,h,inks,turn=60)=>{loose('#5d5a54',IRON,()=>k.cone(x,z,.09,.05,y,y+h,6));const f=frame(x,z,turn);inks.forEach((ink,i)=>loose(ink,CLOTH,()=>k.plate(f,[[.05,y+h-.5-i*.75],[2.6,y+h-1.1-i*.75],[2.6,y+h-1.85-i*.75],[.05,y+h-1.25-i*.75]],[],.03)))}
  const cope=(f,a,b,ya,yb,o=.12,ink=FRAME)=>loose(ink,PLAIN,()=>k.beam(spot(f,a,-.15,ya),spot(f,b,-.15,yb),.5+o,.24))
  return {...m,pane,round,slit,beams,gable,sheds,boards,flowers,flag,cope}
}

// ---------------------------------------------------------------------- Windows and doors in the measured walls
function openings(k,ground){
  const {block,loose,arch,rows,pane,round,slit,beams,gable,flowers}=kit(k),list=[],put=(...o)=>o.forEach(q=>list.push(...q)),door=(f,u,y,w,h,kind='round',back='door',deep=.5)=>{loose(FRAME,PLAIN,()=>arch(f,u,y,y+h-w/2,w/2,.3,.08,10));return [[f.at(u),y,kind,w,h,deep,back]]}
  // The Palas above the town: from the corner tower to the gable.
  {
    const a=F([-47.8,-14.3],[-41.5,-8.7]),b=F([-38.7,-6.3],[-24.6,6.1]),c=F([-22.8,7.2],[-10.6,15.5]),d=F([-20.6,8.7],[-.6,17.8])
    put(round(a,4.6,9.55,1.5,1.7),round(a,6.9,9.55,1.5,1.7),round(a,6.6,4.2,1.25,2.6),pane(a,5.7,1,.8,.9))
    put(round(b,2.6,9.55,1.3,1.6),round(b,2.9,4.2,1.25,2.6),round(b,9.4,4.3,1.3,2.5),round(b,10.6,9.4,1.6,1.8),round(b,13.1,8.8,1.55,2.5),round(b,15.6,9.4,1.6,1.8),round(b,13.8,4.3,1.3,2.5),slit(b,9.6,.3),slit(b,14.8,.3))
    // The oriel of the emperor's chamber on its consoles.
    loose(SAND,ASHLAR,()=>{block(b,4.6,7.8,8.3,12.5,.5);block(b,4.5,7.9,8.1,8.35,.62);block(b,4.8,7.6,7.7,8.1,.4,-.1,.12)});loose('#363e45',GLASS,()=>k.polygon([[5.5,9.5],[6.9,9.5],[6.9,10.7],[6.6,11.1],[5.8,11.1],[5.5,10.7]].map(([u,y])=>spot(b,u,.53,y))));loose(FRAME,PLAIN,()=>arch(b,6.2,9.5,10.5,.72,.14,.6,8));loose('#3f4448',PLAIN,()=>{for(const u of [5.97,6.43])block(b,u-.03,u+.03,9.5,11,.56,.5);for(const y of [10,10.5])block(b,5.5,6.9,y,y+.05,.56,.5)})
    put(round(c,1.9,8.5,.95,2.6),pane(c,1.9,3.7,.95,2));for(const u of [4.6,6.3,8.7,11.05,16.6,18.3,20.1])put(round(d,u,8.5,1.1,2.7));for(const u of [4.1,6.6,11.1,15.7,18.1])put(pane(d,u,3.7,1.1,2.05,{bars:[2,4]}));put(slit(d,20.4,4.6,.9))
    const e=F([-.8,18.3],[2.6,18.8]);put(pane(e,2.1,7.7,.85,1.4),pane(e,2.2,4.1,.8,1.1),round(e,2,-.4,.6,1))
  }
  // The west gable with three round windows, and the corner turret.
  {const f=F([-44.5,-24.1],[-47.8,-14.3]);for(const u of [3.5,5.3,7.1])put(round(f,u,8.7,1.15,2.2));put(pane(f,4.6,4.4,1.1,1.6),pane(f,8.2,4.2,.8,1.2),pane(f,3.6,13.9,.75,1.1,{bars:null}),pane(f,5.1,13.9,.75,1.1,{bars:null}),slit(f,4.2,17,1))
    const g=F([-43.7,-26.6],[-44.5,-24.1]),h=F([-41.3,-29.4],[-43.7,-26.6]);put(slit(g,1.2,12,.9),slit(h,1.8,13,.9),slit(h,1.8,8,.9),slit(g,1.2,5,.9))}
  // The Bower: its front to the court, and the back over the ditch.
  {const f=F([-26.9,-11.8],[-18.8,-26.1]),four={n:4,w:.62,h:1.35,gap:.22,kind:'round',over:false,bars:[2,2,'#3f4448']},two={n:2,w:.72,h:1.45,bars:[2,3]}
    put(rows(f,[[11.6,[3.5],four],[11.6,[.95],{...four,n:2}]]));for(const u of [6.8,9.9,13.1])put(pane(f,u,11.6,.72,1.4,two));put(round(f,3.5,7.3,2,2.3,{bars:[4,5]}),round(f,.95,7.3,1.3,2.3));for(const u of [6.8,9.8,13])put(pane(f,u,7.4,1.15,1.9))
    for(const u of [2.8,6.4,9.8,13.1])put(pane(f,u,4,1.15,1.95,{bars:[3,5]}));put(pane(f,3,1.4,1.05,1.5,{bars:[3,4]}),door(f,6.4,1,2,2,'round','dark'),door(f,9.3,1,1.2,2),pane(f,13.3,1.4,1,1.5,{bars:[3,4]}))
    loose(RED,PLAIN,()=>block(f,8.75,9.85,1.05,1.6,-.38,-.46));loose(WHITE,PLAIN,()=>block(f,8.75,9.85,1.6,2.2,-.38,-.46))
    // Wild vine on the bricks.
    k.using({ink:'#4c7434',kind:LEAVES,loose:true},()=>{for(let i=0;i<210;i++){const u=1.6+(i*.7549%1)*13.6,y=2.2+(i*.5698%1)*8.6,near=[[3.5,7.3,1.4,2.4],[6.8,7.4,.8,2],[9.8,7.4,.8,2],[13,7.4,.8,2],[2.8,4,.9,2],[6.4,4,.9,2],[9.8,4,.9,2],[13.1,4,.9,2],[6.4,1,1.4,2.2],[9.3,1,1,2.2]].some(([a,b,w,h])=>Math.abs(u-a)<w+.35&&y>b-.7&&y<b+h+.75);if(near||y>6+3.6*Math.sin(u*1.1+1)**2+1.4)continue;leaves(k,f,u,y,i)}})
    const g=F([-20.6,-29.1],[-31,-29.9]),h=F([-31,-29.9],[-35.9,-30.4]);for(const y of [4,8])for(const u of [2,5.2,8.4])put(pane(g,u,y,1,1.6));for(const y of [4,8.4,12.4])put(pane(h,2.4,y,1,1.6));for(const u of [5.8,8.8])put(pane(g,u,11.2,.9,1.3))}
  // The gable of the Palas above the chapel has two tall niches.
  {const f=F([3.2,8.1],[4.5,4.9]);for(const y of [1.2,6.4]){put([[f.at(1.75),y,'round',1.7,3.9,.45,'stone']]);loose(FRAME,PLAIN,()=>arch(f,1.75,y,y+3.05,.85,.2,.06,10))}put(slit(F([3.2,8.1],[-.8,18.3]),2.2,14,1.3,.35))}
  // Heathens' Tower and double chapel.
  {
    const E=F([19.8,18.9],[20.7,11.8]),N=F([20.8,11.3],[14.7,10.5]),S=F([13.7,18.1],[17.8,18.6]),W=F([13.5,10.2],[12.4,17.9]),teeth=(f,y,a=0,b=f.long)=>loose(FRAME,PLAIN,()=>{const n=Math.round((b-a)/.8),e=(b-a)/n;for(let i=0;i<n;i++)arch(f,a+(i+.5)*e,y,y,e*.32,.13,.12,6);block(f,a,b,y+.36,y+.6,.16)})
    for(const [f,l] of [[E,[2.3,4.9]],[N,[1.9,4.2]],[W,[2.5,5.3]]]){for(const u of l)put(pane(f,u,20.4,.8,1.05,{bars:null}));if(f!==W)put(round(f,f.long/2,16.2,.5,1.1,{bars:null}));teeth(f,19.2)}
    put(pane(S,1.2,20.4,.8,1.05,{bars:null}),pane(S,3.3,20.4,.8,1.05,{bars:null}),round(S,2.4,16.2,.5,1.1,{bars:null}),round(E,3.5,12.3,.5,1.1,{bars:null}),round(N,3.1,12.3,.5,1.1,{bars:null}));teeth(S,19.2,0,4.1)
    put(round(E,3.4,6.3,1.05,1.9),round(E,3.4,-.2,.55,1.1,{bars:null}),round(N,3.1,6.3,.9,1.7),round(N,3.1,.9,.5,1,{bars:null}),round(S,2.6,6.3,.75,1.6));teeth(E,9.4);teeth(N,9.4)
    // Lions and figures on consoles, for which people thought them heathen gods.
    loose(DARKER,PLAIN,()=>{for(const [f,u,y] of [[E,1.2,8],[E,5.7,8],[E,1.3,3.2],[E,5.6,3.4],[E,3.4,4.3],[N,1,8],[N,5.1,8]]){const [x,z]=f.at(u,.28);k.cone(x,z,.12,.34,y-.55,y,7);k.box(f.frame(u,.35),.55,.6,y,y+.42);k.cone(...f.at(u,.62),.2,.16,y+.2,y+.62,7)}})
    const s=F([2.7,20.5],[12.5,20.4]),n=F([10.3,8.6],[3.2,8.1]),q=F([14.8,8.4],[10.4,8.3]);for(const u of [2.2,5,7.9])put(round(s,u,6.6,.85,1.8));teeth(n,9.2);teeth(q,9.2)
    put(round(q,2.2,6.2,.6,1.5),round(n,2.6,6.2,.6,1.5),round(n,5.4,6.2,.6,1.5),round(n,2.6,2.8,.5,1.1,{bars:null}),door(n,5.4,.9,1.1,2.4),round(q,2.2,2.6,.5,1.1,{bars:null}))
  }
  // Deep Well: stone below, half-timbering above, and the lower house with its stair.
  {
    const s=F([36.8,4],[43.8,5.2]),n=F([44.9,-1],[37.9,-2.3]),w=F([37.9,-2.3],[37.5,.7]),v=F([37.3,1.9],[36.8,4]),t=F([44.1,3.3],[52.5,4.8]),e=F([52.5,4.8],[53.3,.6]),r=F([53.3,.6],[44.9,-1])
    put(pane(s,2.2,.4,.75,1.6,{bars:[3,5]}),pane(s,2.1,4.3,.95,1.2,{shut:true}),pane(s,5.1,4.3,.95,1.2,{shut:true}),pane(n,2,4.3,.95,1.2,{shut:true}),pane(n,5,4.3,.95,1.2,{shut:true}),pane(w,1.4,4.3,.9,1.2,{shut:true}),pane(v,1.2,4.3,.8,1.2,{shut:true}),pane(v,1.1,.3,.8,1.4,{bars:[3,4]}))
    beams(s,0,7,3.3,6.5,[.1,1,3.2,4.1,6.1,6.9],{struts:{2:-1}});beams(n,0,7,3.3,6.5,[.1,1,3,4,6,6.9],{struts:{2:1}});beams(w,0,3,3.3,6.5,[.1,.8,2,2.9]);beams(v,0,2.2,3.3,6.5,[.1,2.1])
    {const f=F([37.9,-2.3],[36.8,4]);loose(TIMBER,PLAIN,()=>{for(const q of [-1,1])k.beam(spot(f,3.2+q*3.1,.06,6.5),spot(f,3.2,.06,8.9),.22,.1);block(f,1.4,5,7.4,7.6,.07);for(const u of [2.4,3.2,4])block(f,u-.09,u+.09,6.5,8.1,.06)})}
    put(pane(t,1.2,.6,.75,1.3,{shut:true}),door(t,3.1,.2,.95,2.1),pane(t,6.1,.5,1.35,1.9,{shut:true,bars:[4,4]}),pane(e,2.4,.7,.7,1.2,{shut:true}),pane(e,2.1,4,.75,1,{shut:true}),pane(r,3,.7,.8,1.2,{shut:true}));gable(e,.1,4.15,3.5,6.6,{levels:1})
    loose(RED,PLAIN,()=>block(t,2.64,3.56,.22,1.8,-.36,-.46));loose(WHITE,PLAIN,()=>block(t,2.7,3.5,.8,1.3,-.33,-.4));const y=ground(...t.at(5.6,1.4));loose(FRAME,PLAIN,()=>{k.stairs([...t.at(5.6,.75),y],[...t.at(3.7,.75),.2],1.2,{solidTo:y-1});block(t,2.4,3.75,y-1,.2,1.35)});flowers(t,.8,1.7,.35);flowers(t,5.4,6.8,.25)
  }
  // The secretary's house of two storeys.
  {
    const s=F([39.2,-12.2],[60.5,-9.6]),e=F([60.5,-9.6],[61.7,-18.8]),w=F([40.4,-21.3],[39.2,-12.2]),n=F([61.7,-18.8],[40.4,-21.3]),posts=[.1,...Array.from({length:7},(_,i)=>[1.05+i*3,3.0+i*3]).flat(),21.4],inks={}
    for(let i=0;i<7;i++){const u=2+i*3;put(pane(s,u,4.6,.95,1.25,{shut:true}));if(i!==5)put(pane(s,u,1.2,.95,1.25,{shut:true}));else put(door(s,u,.03,1.15,2.1))}for(let i=2;i<14;i+=2)inks[i]=i%4?1:-1
    beams(s,0,21.5,3.6,7.4,posts,{struts:inks,rails:[.24,.6]});beams(s,4.6,21.5,.1,3.6,posts.filter(p=>p>4.7&&Math.abs(p-17)>.9),{rails:[.3]});flowers(s,1.4,2.6,4.4);flowers(s,7.4,8.6,4.4);flowers(s,13.4,14.6,4.4)
    for(const f of [e,w]){beams(f,0,f.long,3.6,7.3,[.1,1.6,3.1,4.6,6.1,7.6,9.1],{struts:{0:1,5:-1},rails:[.33,.66]});if(f===e)gable(f,.1,9,7.3,14,{levels:3})}
    for(const u of [3,6.4])put(pane(e,u,4.7,.9,1.2,{shut:true}),pane(w,u,4.7,.9,1.2,{shut:true}));put(pane(w,3.2,1,.9,1.2));for(let i=0;i<6;i++)put(pane(n,2.4+i*3.3,4.4,.9,1.2,{shut:true}))
  }
  // The castellan's house with its stair tower.
  {
    const s=F([6.1,-7.3],[12,-5.9]),f=F([12.1,-6.4],[14.5,-16.6]),e=F([18.1,-19.1],[21.9,-18.8]),g=F([21.9,-18.8],[22.1,-20.6]),h=F([22.1,-20.6],[22.4,-23.8]),w=F([10.3,-25],[6.1,-7.3]),n=F([22.4,-23.8],[10.3,-25])
    for(const [u,y] of [[1.6,.1],[4.4,.1],[7.2,.1]])put([[f.at(u),y,'rect',2.2,2.5,.6,'dark']]);loose(OLD,WOOD,()=>{for(const u of [1.6,4.4])block(f,u-1.1,u+1.1,.1,2.6,-.4,-.5)})
    for(const u of [1.9,5,8.3])put(pane(f,u,4.2,1,1.25,{shut:true}));beams(f,0,10.4,3,7.3,[.1,1,2.9,4,6,7.3,9.2,10.3],{struts:{2:1,4:-1},rails:[.2,.62]})
    put(pane(s,2.8,4.4,1,1.2,{shut:true}));beams(s,0,6,3,7.2,[.1,1.9,3.7,5.9],{struts:{0:1,2:-1},rails:[.3,.65]});beams(e,0,3.8,1.4,9.9,[.1,1.3,2.6,3.7],{rails:[.2,.42,.6,.8],struts:{}});put(pane(e,1.95,3,.8,1.2,{shut:true}),pane(e,1.95,6.2,.8,1.2,{shut:true}))
    for(const [q,u] of [[g,1],[h,1.4]]){put(pane(q,u,3,.85,1.2,{shut:true}),pane(q,u,6.2,.85,1.2,{shut:true}));beams(q,0,q.long,1.4,9.6,[.1,q.long-.1],{rails:[.2,.42,.6,.82]})}{const q=F([21.9,-18.8],[22.4,-23.8]);loose(TIMBER,PLAIN,()=>{for(const t of [-1,1])k.beam(spot(q,2.5+t*2.5,.07,10.2),spot(q,3.1,.07,14),.24,.1)});put(pane(h,1.3,10.2,.7,.9,{shut:true}))}
    for(const u of [3,6.5,10,13.5])put(pane(w,u,8.2,1,1.2),pane(w,u,3.4,1,1.4));for(const u of [3,6,9])put(pane(n,u,7.4,.9,1.2),pane(n,u,3.2,.9,1.2))
    // Its octagon with a frame of timber.
    for(const [a,b] of [[[14.7,-17.2],[15.5,-16.7]],[[15.5,-16.7],[16.9,-16.6]],[[16.9,-16.6],[17.9,-17.5]],[[17.9,-17.5],[18.1,-19.1]]]){const q=F(a,b);beams(q,0,q.long,2.2,12.6,[.08,q.long-.08],{rails:[.2,.4,.6,.8],w:.18});if(q.long>1.2)put(pane(q,q.long/2,10.4,.6,.9,{bars:null,frame:.1}),pane(q,q.long/2,4.8,.55,.8,{bars:null,frame:.1}))}
  }
  // The stables above the lane: half-timbering on the old wall, inside and outside.
  {
    const a=F([31.5,30.1],[35.4,31.2]),b=F([35.4,31.2],[43.6,33.4]),c=F([43.6,33.4],[51.5,35.6]),d=F([51.5,35.6],[62.4,38.6]),all=F([31.5,30.1],[62.4,38.6]),two={n:2,shut:true}
    put(pane(a,2.2,-6.5,.8,1.2,two),pane(b,3.6,-6.5,.8,1.2,two),pane(c,1.2,-6.5,.8,1.2,two),pane(c,5.9,-6.5,.8,1.2,{shut:true}),pane(d,2,-6.5,.8,1.2,two),pane(d,5.8,-6.5,.8,1.2,{shut:true}),pane(d,9.3,-6.5,.8,1.2,two))
    beams(all,0,all.long,-7.6,-4.5,Array.from({length:19},(_,i)=>.1+i*1.77),{struts:{1:1,4:-1,7:1,10:-1,13:1,16:-1},rails:[.35]})
    const n=F([53.6,27.4],[40.8,23.9]),l=F([62.7,29.9],[53.6,27.4]),y=ground(...n.at(5,1.2));for(const u of [1.6,4.6,7.4])put(pane(l,u,y+1.2,.9,1.2,{shut:true}));put(door(n,1.6,y,1.2,2.2),pane(n,5,y+1.1,.8,.8),pane(n,9,y+1.1,.8,.8));beams(l,0,l.long,y+.1,-3.5,[.1,.8,2.6,3.6,5.6,6.4,8.4,l.long-.1],{rails:[.32]});flowers(l,1,2.2,y+.95);flowers(l,4,5.2,y+.95)
  }
  // Heaven's Gate and the house beside it.
  {
    const e=F([71.1,38.4],[72.5,33.4]),s=F([66.3,39.4],[70.5,40.7]),n=F([72.2,32.3],[70.1,31.7]);put(pane(e,1.2,1.6,.8,.9,{shut:true}),pane(e,3.7,2.8,.55,.6),pane(e,3.8,5,.5,.6),pane(e,1.1,-1.2,.8,.9,{shut:true}),pane(s,1.1,-1,.8,.95,{shut:true}),pane(s,3.1,-1,.8,.95,{shut:true}),pane(n,1.1,3.2,.6,.8))
    for(const q of [F([74.7,26],[70.7,40.7]),F([70.2,40.6],[74.2,25.9])]){const u=q.at(4)[1]<32?4.4:q.long-4.4,y=ground(...q.at(u,1.5));put([[q.at(u),y,'round',3.2,4.3,.24,'dark']]);loose(FRAME,PLAIN,()=>arch(q,u,y,y+2.7,1.6,.42,.12,12))}
  }
  // The house above the Vestner Gate, in stone with a gable to the north and a balcony over the way.
  {
    const e=F([91.8,-33.7],[90.7,-42.3]),n=F([90.7,-42.3],[80.3,-41.2]),m=F([79.6,-40.8],[72.9,-41.6]),s=F([72.2,-34.1],[80.8,-33.3]),g=F([84.8,-29.7],[92,-30.6]),shut={shut:true}
    for(const y of [2.4,-1.4]){for(const u of [1.6,4.2,6.8])put(pane(e,u,y,.8,1.2,shut));put(pane(n,1.7,y,.95,1.3,{n:2,w:.7,shut:true}),pane(n,5.6,y,.8,1.2,shut),pane(n,8.4,y,.8,1.2,shut))}for(const u of [1.4,3.4,5.4])put(pane(m,u,2.4,.8,1.2,shut));put(pane(m,3.4,-1.4,.7,1))
    for(const u of [1.6,4.4,7])put(pane(s,u,2.4,.8,1.2,shut),pane(s,u,-1.6,.8,1.2));put(pane(g,2.2,2.2,.9,1.2),pane(g,5.2,2.2,.9,1.2),pane(g,2.2,-2.2,.7,1),pane(g,5.2,-2.2,.7,1),slit(g,3.6,-5,1.1));loose(OLD,WOOD,()=>{block(g,.2,6.6,.9,1.05,1.2);block(g,.2,6.6,1,2.2,1.2,1.1);for(const u of [.2,6.5])block(g,u,u+.1,1,2.2,1.2);for(const u of [.6,3.4,6.1])k.beam(spot(g,u,1,.9),spot(g,u,.05,-.7),.16);for(const u of [.3,3.4,6.4])block(g,u,u+.12,2.2,5.3,1.2,1.08)})
  }
  // Saint Walburga: the chapel tower of the burgraves, and the nave.
  {
    const e=F([111.1,13.6],[116.7,9.3]),w=F([107.5,9.1],[110.8,13.5]),n=F([115.9,8.1],[112.4,3.4]),b=F([112.4,3.4],[106.7,7.7]),shut={shut:true}
    put(pane(e,2,5.1,1.1,1.25,shut),pane(e,5,5.1,1.1,1.25,shut),pane(e,3.5,8.6,.75,.85,shut),round(e,3.5,2.1,.95,1.1,{bars:[2,2]}),[[e.at(3.5),-4.2,'pointed',1.1,2.8,.4,'glass']],pane(w,1.4,5.1,1,1.25,shut),pane(w,3.9,5.1,1,1.25,shut),pane(n,1.5,5.1,.9,1.2,shut),pane(n,4.2,5.1,.9,1.2,shut),pane(b,3.6,5.4,.8,1.1))
    loose('#d6b594',PLAIN,()=>{tracery(k,e,block,arch)});const s=F([99.2,-.2],[106.5,9.8]),g=F([105.3,-8.4],[98.3,-3.4]),o=F([113.8,2.4],[105.3,-8.4]),y=ground(...g.at(4.4,1.2));put(door(g,4.4,y,1.3,2.5),round(g,4.4,3,.7,1.2));for(const u of [3,7,10.4])put(round(s,u,-1.6,.6,1.5),round(o,u+1,-1.9,.6,1.5))
  }
  // The Imperial Stables: two rows of windows under curved arches, and the coat of arms.
  {
    const s=F([145.3,-25.9],[188.2,-41.6]),w=F([142.3,-34.2],[145.3,-25.9]),e=F([187.7,-45.7],[186.1,-50.1]),n=F([164.3,-56.9],[152.9,-52.3]),q=F([182,-61.5],[168,-58]),v=F([188.8,-42.7],[187.7,-45.7]),pair={n:2,w:.75,gap:.18}
    const base=ground(...s.at(20,1.5));for(let i=0;i<11;i++){const u=2.3+i*4.08;put(pane(s,u,-6.6,.75,1.5,pair));loose(FRAME,PLAIN,()=>{for(const t of [-.47,.47])arch(s,u+t,-5.1,-5.1,.4,.14,.12,8)});if(i===3||i===8)put(door(s,u,base,2,3.4,'pointed'));else put(pane(s,u,-10.3,.9,1.35));loose(FRAME,PLAIN,()=>block(s,u-1.2,u+1.2,-10.45,-10.32,.1))}
    loose(FRAME,PLAIN,()=>{block(s,0,s.long,-4.75,-4.3,.3,-.1,.12);block(s,0,s.long,-7.35,-7.15,.1);const c=2.3+5.5*4.08;block(s,c-.75,c+.75,-10.6,-8,.16);block(s,c-.55,c+.55,-10.3,-8.5,.24);block(s,c-.9,c+.9,-8,-7.8,.26)})
    for(const [y,l] of [[6.2,[1.4]],[2.6,[1.4,3.3]],[-1,[1.4,3.3,5.2]],[-4.6,[1.6,3.8,6]],[-8.6,[1.6,3.8,6.2]]])for(const u of l)put(pane(w,u,y,1,1.2,{n:2,w:.62}));for(const y of [-9,-3.5,1])put(round(e,2,y,.5,1,{bars:null}));put(door(v,1.5,ground(...v.at(1.5,1)),1.1,2.3),pane(v,1.5,-6.4,.6,1.1))
    for(let i=0;i<4;i++){if(i<3)put(pane(n,2+i*3.8,-8.8,.8,1.2));if(i<3)put(pane(q,2+i*3.4,-6.6,.8,1.2))}
  }
  // Pentagonal Tower: old black stone, bricks on it, and a storey of boards.
  {
    const w=F([132.4,-53.9],[129,-43.9]),s=F([129.5,-43.6],[139.2,-40.2]),n=F([142.8,-50.5],[132.4,-53.9]),e=F([139.2,-40.2],[141.1,-45.5]),wood={ink:OLD,bars:[2,2],frame:.08}
    for(const u of [3,4.3,7.2])put(pane(w,u,16.7,.75,1.1,wood));for(const u of [1.6,4,6.4,8.6])put(pane(s,u,16.7,.7,1.1,wood),pane(n,u,16.7,.7,1.1,wood));put(pane(e,2.8,16.7,.7,1.1,wood));put(pane(w,3.3,12.6,.65,.9,{bars:null}));for(const u of [2.2,5.2,8])put(pane(s,u,12.4,.6,.9,{bars:null}));for(const u of [3,7])put(pane(n,u,12.6,.7,1.1,{bars:null}))
    put(round(s,5.4,7.6,.5,1.5,{bars:null}),round(s,5.6,3.4,.5,1.7,{bars:null}),slit(w,2.4,3,.7),round(w,6.7,9.5,.7,1.3,{bars:null}),slit(n,5,6,1));loose(OLD,WOOD,()=>{for(const [f,l] of [[w,10.5],[s,10.3],[n,10.9],[e,5.6]]){block(f,-.05,l+.05,16.2,16.4,.12);for(let u=.15;u<l;u+=.36)block(f,u,u+.05,16.4,18.4,.04)}})
    // The bay of boards on two brackets.
    loose(OLD,WOOD,()=>{block(w,5.6,7.8,12.3,14.3,1.1);for(const u of [5.8,7.5])k.beam(spot(w,u+.05,1,12.3),spot(w,u+.05,0,11.2),.18)});loose(TILE,TILES,()=>k.quad(spot(w,5.4,1.35,14.2),spot(w,8,1.35,14.2),spot(w,8,0,15),spot(w,5.4,0,15)));loose('#363e45',GLASS,()=>k.quad(spot(w,6.25,1.12,12.9),spot(w,7.15,1.12,12.9),spot(w,7.15,1.12,13.9),spot(w,6.25,1.12,13.9)));loose('#ccc4b4',PLAIN,()=>{block(w,6.67,6.73,12.9,13.9,1.15,1.1);block(w,6.25,7.15,13.37,13.43,1.15,1.1)})
    // The wall below with a row of loopholes under its roof.
    const a=F([129.4,-56.5],[126.3,-46.3]),b=F([138.3,-55.1],[129.4,-56.5]);for(let i=0;i<7;i++){put(pane(a,1.1+i*1.4,-2.9,.5,.7,{bars:null,frame:.08}));if(i<6)put(pane(b,1+i*1.4,-2.9,.5,.7,{bars:null,frame:.08}))}
  }
  // Luginsland: rows of small windows, higher up more of them.
  for(const [a,b] of [[[192.2,-49.9],[200.9,-52.3]],[[198.5,-61],[189.8,-58.6]]]){const f=F(a,b);for(const u of [2.6,4.5,6.4])put(pane(f,u,16,.6,.95,{bars:null}));for(const y of [12.6,8.6,4.6,.6,-3.4,-7.4])put(pane(f,2.7,y,.5,.8,{bars:null,frame:.1}));for(const y of [10.6,6.6,2.6,-1.4,-5.4])put(pane(f,6.2,y,.5,.8,{bars:null,frame:.1}))}
  {const f=F([200.9,-52.3],[199.6,-56.9]);for(const y of [16,11,6,1,-4])put(pane(f,2.4,y,.55,.85,{bars:null,frame:.1}));const g=F([189.9,-58.4],[191.7,-51.6]);for(const u of [2.4,4.6])put(pane(g,u,16.3,.6,.95,{bars:null}))
    // The bridge of timber between tower and stables.
    const h=F([186.1,-50.1],[191.7,-51.6]);for(let i=0;i<6;i++)beams(h,0,h.long,-11.6+i*4,-7.6+i*4,[.1,1.9,3.8,h.long-.1],{ink:OLD,rails:[.5],o:.07});loose(OLD,WOOD,()=>{for(let i=0;i<5;i++)block(h,0,h.long,-7.9+i*4,-6.8+i*4,.3,.2)})}
  return list
}
/** Tracery and a frame for the pointed window of the chapel tower. */
function tracery(k,f,block,arch){for(const s of [-1,1]){block(f,3.5+s*.72-.12,3.5+s*.72+.12,-4.2,-2.3,.08);k.beam(spot(f,3.5+s*.72,.04,-2.35),spot(f,3.5,.04,-1.2),.24,.1)}block(f,3.46,3.54,-4.2,-2.4,-.2,-.3);arch(f,3.22,-2.5,-2.4,.22,.06,-.2,6);arch(f,3.78,-2.5,-2.4,.22,.06,-.2,6);arch(f,3.5,-1.95,-1.95,.2,.06,-.2,8,0,360)}

// ---------------------------------------------------------------------- What stands before the walls and on the roofs
function more(k,ground,p,data){
  const m=kit(k),{block,loose,arch,beams,gable,sheds,boards,flowers,flag,cope,pane}=m,wall=(ring,y0,y1,openings=[],ink=SAND,kind=ASHLAR,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings,...o})),tiles=(draw,ink=TILE)=>k.using({ink,kind:TILES},draw)
  k.using(story(['Sinwell Tower','Sinwellturm'],['The round keep of the emperors from the 12th century. Sinwell means round. The top was widened in the 1560s.','Der runde Bergfried der Kaiser aus dem 12. Jahrhundert. Sinwell bedeutet rund. In den 1560er Jahren wurde er oben verbreitert.']),()=>{
    const [x,z]=[72.3,11],n=16,turn=i=>(i+.5)*22.5,ring=(r,l=48)=>arc(x,z,r,0,360,l)
    // Living rock under the tower.
    k.using({ink:'#a08a72',kind:RUBBLE},()=>{k.cone(x,z,7.6,5.9,-4,-.6,11,{under:false});k.cone(x+.4,z+.3,6.3,4.9,-.7,1.5,13)});k.using({ink:'#9a8571',kind:ASHLAR},()=>{k.cone(x,z,4.75,4.4,-2,2.6,48,{under:false});k.cone(x,z,4.4,4.12,2.6,21.2,48,{under:false})})
    for(let i=0;i<5;i++)k.using({ink:'#a78e77',kind:ASHLAR,loose:true},()=>{k.cone(x,z,4.14+i*.15,4.3+i*.15,21.1+i*.5,21.42+i*.5,48);k.cone(x,z,4.3+i*.15,4.3+i*.15,21.42+i*.5,21.62+i*.5,48)});k.using({ink:'#a78e77',kind:ASHLAR},()=>k.cone(x,z,4.86,4.8,23.55,24.9,48))
    for(const [b,y] of [[200,6],[230,11],[200,16],[110,8],[70,14],[300,9],[320,17],[20,12]]){const f=side(x,z,4.34-(y-2.6)*.015,b,.6);loose('#2a221b',PLAIN,()=>block(f,.16,.44,y,y+1.1,.03,-.2))}
    wall(drum(x,z,4.72,Array.from({length:n},(_,i)=>[turn(i),1.2]),16),24.85,26.5,Array.from({length:n},(_,i)=>{const f=side(x,z,Math.sqrt(4.72**2-.36),turn(i),1.2);return pane2(m,f)}).flat(),'#8b969b',WOOD);loose('#c4c6c0',PLAIN,()=>k.band(ring(4.74),0,k.lengthOf(ring(4.74)),-.05,.12,24.85,25.05))
    tiles(()=>{for(const [a,b,y0,y1] of [[5.75,4.6,25.75,26.75],[4.6,2.7,26.75,28.4]])k.cone(x,z,a,b,y0,y1,24)});loose(OLD,WOOD,()=>k.cone(x,z,4.7,5.7,25.7,25.74,24))
    const eight=arc(x,z,2.62,22.5,-292.5,8);wall(eight,28.2,30.5,[],COPPER,PLASTER);eight.forEach((q,i)=>{const f=face(q,eight[(i+1)%8]);loose(OLD,PLAIN,()=>block(f,f.long/2-.3,f.long/2+.3,29.1,29.9,.03));loose('#a5c9bb',PLAIN,()=>{block(f,-.02,.12,28.2,30.5,.05);block(f,0,f.long,28.7,28.82,.05)})})
    tiles(()=>{for(const [a,b,y0,y1] of [[3.25,2.2,30.25,31.1],[2.2,1.2,31.1,32.5],[1.2,.12,32.5,34.8]])k.cone(x,z,a,b,y0,y1,8)});loose(COPPER,PLAIN,()=>{k.cone(x,z,.16,.1,34.6,35.6,8);k.cone(x,z,.05,.32,35.5,35.8,10);k.cone(x,z,.32,.05,35.8,36.1,10);k.cone(x,z,.05,.03,36,38,6);k.plate(frame(x,z,40),[[0,36.9],[1,37],[.7,37.3],[1,37.6],[0,37.7]],[],.05)})
  })
  // Covered way on the wall beside the tower, with boards in red and white to the court.
  {const f=F([74.2,25.9],[74.8,18.4]);boards(f,.2,7.2,4.9,6.2,.5);loose(OLD,PLAIN,()=>{block(f,.2,7.2,6.2,7.5,.06);for(let i=0;i<5;i++)block(f,.2+i*1.7,.36+i*1.7,6.2,7.7,.5,.36)});tiles(()=>k.quad(spot(f,-.1,1,7.4),spot(f,7.5,1,7.4),spot(f,7.5,-.8,8.7),spot(f,-.1,-.8,8.7)))}
  // The inner gate: bricks, a storey of half-timbering and a bell under a copper hood.
  k.using(story(['Inner gate','Inneres Burgtor'],['The way from the outer to the inner court. The frame of the gate dates from 1562, the imperial eagle looked down on everybody who entered.','Der Weg vom äußeren in den inneren Hof. Der Rahmen des Tors stammt von 1562, der Reichsadler blickte auf jeden herab, der eintrat.']),()=>{
    const [A,B,C,D]=[[4.75,5.2],[5.6,-3.4],[.5,-4],[-.3,1.2]],E=F(A,B),N=F(B,C),W=F(C,D),y=ground(...E.at(5.2,1.2)),ring=[A,B,C,D],shut={shut:true},gate=5.4
    wall(ring,-3,13.6,[[E.at(gate),y,'round',2.9,3.7,2.4,'dark'],[W.at(1.8),ground(...W.at(1.8,1.2)),'round',2.6,3.4,2,'dark'],...pane(E,3.4,10.9,.9,1.1,shut)],BRICKS,BRICK)
    wall(grow(ring,.14),13.6,17,[E,N,W].flatMap(f=>(f===N?[1.4,3.7]:f===E?[2.9,6]:[1.3,3.8]).flatMap(u=>pane({...f,at:(a,o=0)=>f.at(a,o+.14)},u,14.9,.95,1.15,shut))),CREAM,PLASTER);for(const f of [E,N,W]){const g={...f,at:(a,o=0)=>f.at(a,o+.14)};beams(g,-.1,f.long+.1,13.6,16.9,f===E?[0,1.9,3.9,5,7,8.6]:[0,.55,2.25,2.85,4.55,f.long],{struts:f===E?{0:1,4:-1}:{0:1,4:-1},rails:[.3,.68]})}
    // Portal of rusticated blocks with three coats of arms.
    loose(FRAME,PLAIN,()=>{for(let i=0;i<13;i++){const a=i*180/13;arch(E,gate,y+2.25,y+2.25,1.47,.55,i%2?.24:.32,2,a+1,a+180/13-1)}for(const s of [-1,1])for(let j=0;j<4;j++)block(E,gate+s*1.78-.32,gate+s*1.78+.32,y+j*.56,y+j*.56+.52,j%2?.24:.32);block(E,gate-2.4,gate+2.4,y+4.45,y+4.7,.5,-.1,.3);block(E,gate-2.2,gate+2.2,y+4.2,y+4.45,.26);for(const s of [-1,0,1])block(E,gate+s*1.4-.42,gate+s*1.4+.42,y+4.8,y+(s?5.7:6.1),.22);k.beam(spot(E,gate-1,.15,y+6.1),spot(E,gate,.15,y+6.8),.2,.14);k.beam(spot(E,gate+1,.15,y+6.1),spot(E,gate,.15,y+6.8),.2,.14)})
    const r0=[1.95,6.6],r1=[3.1,-4.35],e0=[5.05,6.4],e1=[6,-3.75],w0=[-.95,4.6],w1=[.1,-4.45],q=(a,h)=>[a[0],h,a[1]];tiles(()=>{k.quad(q(e0,16.75),q(e1,16.75),q(r1,19.5),q(r0,19.5));k.quad(q(w1,16.4),q(w0,16.4),q(r0,19.5),q(r1,19.5))});loose(CREAM,PLASTER,()=>k.polygon([q([5.72,-3.5],16.95),q([.4,-4.1],16.7),q([3.05,-3.8],19.35)]));gable({...N,at:(a,o=0)=>N.at(a,o+.16)},.1,N.long,16.95,19.4,{levels:1})
    const [x,z]=[2.75,-.7];loose(COPPER,PLAIN,()=>{k.cone(x,z,.95,.75,18.7,19.8,8);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.beam([x+Math.sin(a)*.62,19.7,z-Math.cos(a)*.62],[x+Math.sin(a)*.62,21.4,z-Math.cos(a)*.62],.12)}k.cone(x,z,.85,.85,21.3,21.5,12);for(const [a,b,c,d] of [[.85,.78,21.5,21.9],[.78,.45,21.9,22.35],[.45,.1,22.35,22.7]])k.cone(x,z,a,b,c,d,12);k.cone(x,z,.05,.17,22.7,22.9,8);k.cone(x,z,.17,.05,22.9,23.1,8);k.cone(x,z,.03,.02,23,24,5)});loose('#7c6a3c',PLAIN,()=>k.cone(x,z,.36,.18,20.3,20.9,10))
    // The wall on to the castellan's house, with its roofed walk.
    const c=F([5.6,-3.4],[6.15,-7.4]),d=F([3.5,-7.8],[3.1,-3.9]);wall([[5.6,-3.4],[6.15,-7.4],[5.2,-7.5],[4.65,-3.5]],-3,11.6,[...pane(c,1.2,9.8,.85,1,shut),...pane(c,3,9.8,.85,1,shut)],BRICKS,BRICK);boards(d,0,4.1,8.6,9.8,.05);loose(OLD,WOOD,()=>{for(const u of [0,2,4])block(d,u,u+.18,1,11.4,0,-.18);k.quad([5.2,8.6,-7.5],[4.7,8.6,-3.5],[3.1,8.6,-3.9],[3.5,8.6,-7.8])});tiles(()=>{k.quad(spot(c,-.2,.4,11.5),spot(c,4.2,.4,11.5),spot(c,4.2,-1.3,13),spot(c,-.2,-1.3,13));k.quad(spot(d,-.2,.4,11.2),spot(d,4.2,.4,11.2),spot(d,4.2,-1.4,13),spot(d,-.2,-1.4,13))})
  })
  // Inner court: galleries of timber on both sides, stair, and the lime tree with its bench.
  {
    const gal=(f,a,b,y,top,step=2.4,o=.55)=>{loose(OLD,PLAIN,()=>block(f,a,b,y,top,.04));boards(f,a,b,y,y+1.05,o);loose(TIMBER,WOOD,()=>{block(f,a,b,y-.25,y,o);for(let u=a;u<=b+.01;u+=(b-a)/Math.max(1,Math.round((b-a)/step))){block(f,u-.1,u+.1,y,top,o,o-.2);for(const s of [-1,1])if(u+s*.8>a&&u+s*.8<b)k.beam(spot(f,u,o-.1,top-.85),spot(f,u+s*.75,o-.1,top-.1),.13);k.beam(spot(f,u,.05,y-1.1),spot(f,u,o-.05,y-.2),.14)}});flowers(f,a+.6,b-.6,y+1.05,o)}
    gal(F([.7,.4],[-7.9,-3.5]),.3,9.1,6.1,9.9);gal(F([-7.9,-3.5],[-18.1,-8]),.3,10.8,6.1,10)
    const s=F([.7,.4],[-7.9,-3.5]),q=F([-7.9,-3.5],[-18.1,-8]);loose('#e2cfa2',PLASTER,()=>{block(s,.1,9.3,-2,5.85,.02,-.05);block(q,.1,11,-2,5.85,.02,-.05)});for(const [f,u] of [[s,2.6],[s,6.6],[q,3],[q,7.6]]){const y=ground(...f.at(u,1))+.05;loose('#2a221b',PLAIN,()=>k.polygon([[-.6,0],[.6,0],[.6,1.7],...Array.from({length:5},(_,i)=>[.6*Math.cos((i+1)*Math.PI/6),1.7+.6*Math.sin((i+1)*Math.PI/6)]),[-.6,1.7]].map(([a,b])=>spot(f,u+a,.04,y+b))));loose(FRAME,PLAIN,()=>arch(f,u,y,y+1.7,.6,.18,.08,8))}
    loose(OLD,WOOD,()=>{k.stairs([...q.at(10.4,1.2),1.1],[...q.at(2.4,1.2),6],1.1);for(let i=0;i<9;i++){const t=i/8;k.beam(spot(q,10.4-t*8,1.75,1.1+t*4.9),spot(q,10.4-t*8,1.75,2.1+t*4.9),.08)}k.beam(spot(q,10.4,1.75,2.1),spot(q,2.4,1.75,7),.12)})
    // The way on the north wall.
    const n=F([-17.7,-26.5],[6,-24.6]);wall([[-17.7,-28.9],[-17.7,-28],[8.9,-26],[9.5,-27.3]],-3,8.6,[],BRICKS,BRICK);loose(OLD,PLAIN,()=>block(n,0,23.8,8.6,10.9,-1.3,-1.4));boards(n,0,23.8,8.6,9.65,0);loose(TIMBER,WOOD,()=>{block(n,0,23.8,8.35,8.6,.02,-1.6);for(let i=0;i<10;i++){block(n,.1+i*2.6,.3+i*2.6,8.6,11,0,-.2);k.beam(spot(n,.2+i*2.6,-1.5,7.3),spot(n,.2+i*2.6,-.1,8.4),.15)}});tiles(()=>{k.quad(spot(n,-.2,.35,10.9),spot(n,24.2,.35,10.9),spot(n,24.2,-1.3,13),spot(n,-.2,-1.3,13));k.quad(spot(n,24.2,-3,11.4),spot(n,-.2,-3,11.4),spot(n,-.2,-1.3,13),spot(n,24.2,-1.3,13))});for(let i=0;i<4;i++)flowers(n,1+i*6,3.4+i*6,9.7,.05)
    k.using({ink:'#4c7434',kind:LEAVES,loose:true},()=>{const f=F([-17.7,-28],[8.9,-26]);for(let i=0;i<230;i++){leaves(k,f,.7+(i*.7549%1)*25,1.4+(i*.5698%1)*6.6,i)}})
    const [x,z]=[-8.4,-17.2],g=ground(x,z);loose(DARKER,ASHLAR,()=>k.solid(arc(x,z,2.4,0,360,20),g-.5,g+.75));p.tree(x,z,{kind:'round',h:11,ink:'#5f8038'})
  }
  // Roofs of the Palas: the step gables, dormers and two flags. The bell turrets and chimneys come last.
  {
    const f=F([-47.8,-14.3],[-24.6,6.1]),g=F([-24.6,6.1],[-.6,17.8]);sheds(f,13,21,5.8,[[4,14.2],[12,14.2],[18,14.2],[23,14.2],[28,14.2]]);sheds(g,11.8,21,7.5,[[4,13.4],[10,13.4],[16,13.4],[22,13.4]])
    const e=F([-.6,17.8],[3.5,7.3]);cope(e,-.4,7.6,11.4,21.3,.15,BRICKS);cope(e,7.6,11.2,21.3,16.6,.15,BRICKS);loose(BRICKS,BRICK,()=>k.box(e.frame(7.6,-.1),.7,.8,21,22.6));const h=F([-24.2,6.4],[-21,-3.6]);cope(h,-.3,8,12.9,21.5,.1);cope(h,8,10.6,21.5,17,.1);loose(SAND,ASHLAR,()=>k.box(h.frame(8,0),.6,.7,21,22.4));flag(-21.7,22,-1.1,8,['#f2f0ea','#4a90c4'])
    cope(F([-44.5,-24.1],[-47.8,-14.3]),4.2,10.7,21.3,13)
    // The corner turret of the Bower.
    const [x,z]=[-41.8,-26.6];wall(arc(x,z,1.95,0,360,8),2,16.4,[],BRICKS,BRICK);tiles(()=>{k.cone(x,z,2.35,1.6,16.2,17.4,8);k.cone(x,z,1.6,.1,17.4,23.2,8)});loose(COPPER,PLAIN,()=>k.cone(x,z,.12,.03,23,24.6,6));const b=F([-26.9,-11.8],[-18.8,-26.1]);sheds(b,15.6,23.4,9.6,[[5,16.7],[10,16.7],[7.5,19.3]]);flag(16.7,27.2,14.1,8.5,['#f1ede4','#b52f36'],80)
  }
  // Dormers and gables of the houses.
  {
    const s=F([39.2,-12.2],[60.5,-9.6]);sheds(s,7.5,14.2,4.4,[[3.4,8.5],[8,8.5],[12.6,8.5],[17.2,8.5],[5.7,11],[10.3,11],[14.9,11]],{w:1.3,h:.9});const n=F([61.7,-18.8],[40.4,-21.3]);sheds(n,7.3,14.2,4.8,[[3,8.4],[6.5,8.4],[10,8.4],[13.5,8.4],[17,8.4]],{w:1.2});m.chimney(50.6,-15.1,97,13,15.4,{l:.9,w:.6,flues:1,hat:false,ink:FRAME})
    const t=F([44.1,3.3],[52.5,4.8]);sheds(t,3.5,6.8,2.2,[[2.6,4.3],[5.2,4.3]],{w:.8,h:.4});m.chimney(47,1.7,100,6.4,8.2,{l:.7,w:.6,flues:1,hat:false,ink:FRAME})
    const up=(f,u,y,wide,h,back,o={})=>{const [a,b]=[u-wide/2,u+wide/2],ring=[f.at(a,.12),f.at(b,.12),f.at(b,-back),f.at(a,-back)],face2={...f,at:(q,out=0)=>f.at(q,out+.12)};wall(ring,y,y+h,pane(face2,u,y+h-1.7,.95,1.2,{shut:true}),CREAM,PLASTER);beams(face2,a,b,y,y+h,[a+.1,u-.62,u+.62,b-.1],{rails:[.5]});const c=f.frame(u,.12-(back)/2);tiles(()=>k.roof({...c,turn:c.turn+90},back+.5,wide,y+h,wide*.62,{over:.3,gable:{ink:CREAM,kind:PLASTER}}));gable(face2,a,b,y+h,y+h+wide*.62,{levels:0,...o})}
    up(F([12.1,-6.4],[14.5,-16.6]),6.1,7.2,2.6,2.7,3.6);sheds(F([12.1,-6.4],[14.5,-16.6]),7.4,12.8,5.6,[[2.6,8.7]],{w:1.4,h:.8});up(F([31.5,30.1],[62.4,38.6]),7.6,-4.6,3,2.9,3);up(F([62.7,29.9],[40.8,23.9]),6.2,-3.6,2.8,2.8,3);sheds(F([31.5,30.1],[62.4,38.6]),-4.5,2,4.6,[[3,-3.2],[13,-3.2],[18,-3.2],[23,-3.2],[28,-3.2]],{w:1,h:.45});sheds(F([62.7,29.9],[40.8,23.9]),-3.4,2,4.1,[[11,-2.1],[15,-2.1],[19,-2.1]],{w:1.2,h:.5});for(const [x,z] of [[42,29],[52,31.6],[58,33.2]])m.chimney(x,z,105,1,3.4,{l:.7,w:.6,flues:1,hat:true,ink:FRAME})
    m.chimney(17.6,-22.4,95,12.5,16,{l:.8,w:.7,flues:1,hat:true,ink:WHITE});m.chimney(83.6,-31.6,95,6,13,{l:1.1,w:1,flues:1,hat:true,ink:CREAM});sheds(F([90.7,-42.3],[79.6,-41.1]),5.4,13.4,6.2,[[3,6.6],[6,6.6],[9,6.6]]);sheds(F([79.6,-40.8],[72.9,-41.6]),5.3,11,3.5,[[2,6.5],[5,6.5]]);
    // The bell turret of the chapel.
    const [x,z]=[102.3,-4.8];loose(COPPER,PLAIN,()=>{for(const [a,b] of [[-.7,-.7],[.7,-.7],[.7,.7],[-.7,.7]])k.beam([x+a,6.8,z+b],[x+a,9.3,z+b],.14);k.cone(x,z,1.35,.5,9.2,10.1,8);k.cone(x,z,.5,.08,10.1,11.8,8)});loose('#7c6a3c',PLAIN,()=>k.cone(x,z,.4,.2,7.8,8.5,10))
  }
  // Six rows of dormers let air to the corn in the Imperial Stables.
  {
    const s=F([145.3,-25.9],[188.2,-41.6]),n=F([182,-61.5],[153.7,-51.6]),list=(a,b,every,low,rows,up)=>Array.from({length:rows},(_,j)=>{const out=[];for(let u=a+(j%2)*every/2;u<b;u+=every)out.push([u,low+j*up]);return out}).flat()
    sheds(s,-4.2,15.6,10.5,list(2.4,44.5,3.4,-2.7,6,2.95),{w:1.35,h:.8,ink:REDDER});sheds(n,-1.4,15.6,10.5,list(3,29,3.4,-.6,5,2.95),{w:1.35,h:.8,ink:REDDER});const h=F([142.3,-34.2],[140.3,-39.8]);sheds(h,9.2,15.6,4.6,[[1.4,10],[4.2,10],[2.8,12.2]],{w:1.1})
    flag(135.7,23.2,-47,8,['#f1ede4','#b52f36'],200)
    // Turrets on the corners of Luginsland, and its golden ball.
    for(const [x,z] of [[198.5,-61],[189.9,-58.5],[192.3,-50],[200.9,-52.4]]){const g=frame(x,z,75),box=(r,y0,y1)=>k.box(g,r,r,y0,y1);loose(FRAME,PLAIN,()=>{box(1.5,17.2,17.6);box(1.8,17.6,18)});k.using({ink:SAND,kind:ASHLAR},()=>box(1.7,18,20.4));for(const t of [0,90,180,270]){const f=frame(x,z,75+t);loose('#2a221b',PLAIN,()=>k.plate({...f},[[-.22,18.9],[.22,18.9],[.22,19.9],[-.22,19.9]],[],1.76))}tiles(()=>k.roof(g,1.75,1.75,20.4,2.7,{hip:.87,over:.2}));loose(COPPER,PLAIN,()=>k.cone(x,z,.06,.03,23,24.3,5))}
    loose('#c9a24a',PLAIN,()=>{k.cone(195.4,-55.5,.1,.5,33,33.5,12);k.cone(195.4,-55.5,.5,.1,33.5,34,12)});loose(COPPER,PLAIN,()=>{k.cone(195.4,-55.5,.3,.1,31.6,33,8);k.cone(195.4,-55.5,.05,.03,34,37,5)})
  }
  pave(data,[[6,-5],[37,-11],[60,-8],[66,4],[70,17],[73,27],[66,29],[33,20],[21,9],[6,7]]);pave(data,[[-17,-26],[7,-24],[4,0],[-18,-8],[-25,-12]]);pave(data,[[76,20],[98,2],[106,14],[97,24],[76,30]]);
}
const pane2=(m,f)=>[[f.at(.6),25.3,'rect',.62,.75,.3,'dark']]

export const castle=surveyed({
  id:'nuernbergburg',name:['Nuremberg Castle','Nürnberger Burg'],place:['Germany','Deutschland'],spot:[11.07554,49.45786],zero:350,survey:215,reach:190,more,
  look:{wall:['#bfa88f',ASHLAR],trim:'#a8917a',windows:{wide:1,high:1.5,every:3.4,story:3.6},dormers:{every:6.5},openings,parts:[
    [74,8,{skip:true,name:['Sinwell Tower','Sinwellturm'],text:['The round keep of the emperors from the 12th century. Sinwell means round. The top was widened in the 1560s.','Der runde Bergfried der Kaiser aus dem 12. Jahrhundert. Sinwell bedeutet rund. In den 1560er Jahren wurde er oben verbreitert.']}],
    [14,14,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:(x,y)=>x>12?[[15.2,SAND],[Infinity,BRICKS,BRICK]]:null,name:['Double Chapel and Heathens’ Tower','Doppelkapelle und Heidenturm'],text:['Two chapels one above the other from the 13th century, joined by an opening: servants prayed below, the court above.','Zwei Kapellen übereinander aus dem 13. Jahrhundert, durch eine Öffnung verbunden: unten betete das Gesinde, oben der Hof.']}],
    [-30,-10,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:(x,y,z)=>x>2&&z<9||x>-27&&x<-14&&z<-8||z<-26?[[1,SAND],[Infinity,BRICKS,BRICK]]:x<-41&&z<-10?[[13,SAND],[Infinity,'#c9b295',PLASTER]]:null,name:['Palas and Bower','Palas und Kemenate'],text:['Halls and rooms of the emperor, rebuilt for Frederick III from 1440 to 1442. The Bower was destroyed in the war and rebuilt by 1971.','Säle und Räume des Kaisers, 1440 bis 1442 für Friedrich III. neu gebaut. Die Kemenate wurde im Krieg zerstört und bis 1971 wieder aufgebaut.']}],
    [44,1,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:(x)=>x<44?[[3.3,'#c4ae92'],[Infinity,CREAM,PLASTER]]:[[3.5,'#c4ae92'],[Infinity,CREAM,PLASTER]],name:['Deep Well','Tiefer Brunnen'],text:['The well goes 53 metres down through the rock. Its house dates from 1563.','Der Brunnen reicht 53 Meter tief durch den Fels. Sein Haus stammt von 1563.']}],
    [160,-42,{roof:[REDDER],windows:null,dormers:false,chimneys:false,finial:0,bands:(x,y,z)=>x>180&&z<-41||x<146?[[-6.5,SAND],[Infinity,BRICKS,BRICK]]:null,name:['Imperial Stables','Kaiserstallung'],text:['Hans Behaim built it in 1494 and 1495 as a granary, with stables below for the horses of the emperor. Today it is a youth hostel.','Hans Behaim baute sie 1494 und 1495 als Kornhaus, unten mit Ställen für die Pferde des Kaisers. Heute ist sie Jugendherberge.']}],
    [194,-55,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,name:['Luginsland','Luginsland'],text:['Tower that the city built in 1377 to watch the castle of the burgrave next door.','Turm, den die Stadt 1377 baute, um die Burg des Burggrafen nebenan zu beobachten.']}],
    [137,-48,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:()=>[[11,BLACK],[16.3,BRICKS,BRICK],[Infinity,OLD,WOOD]],name:['Pentagonal Tower','Fünfeckturm'],text:['The oldest building on the hill, left from the castle of the burgraves of Zollern.','Das älteste Bauwerk auf dem Berg, Rest der Burg der Zollern, die hier Burggrafen waren.']}],
    [108,2,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,name:['Saint Walburga','Walburgiskapelle'],text:['Chapel of the burgraves, named in 1267.','Kapelle der Burggrafen, 1267 genannt.']}],
    [11,-15,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:(x,y,z)=>x>6.5&&z>-24||x>21?[[2.8,SAND],[Infinity,CREAM,PLASTER]]:null,name:['Castellan’s house','Kastellansgebäude'],text:['Half-timbered house between the two courts, with a stair tower of eight sides.','Fachwerkhaus zwischen den beiden Höfen, mit einem achteckigen Treppenturm.']}],
    [50,-15,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:(x)=>x<41?[[3.6,'#c4ae92'],[Infinity,CREAM,PLASTER]]:[[0,'#c4ae92'],[Infinity,CREAM,PLASTER]],name:['Secretary’s house','Sekretariatsgebäude'],text:['Two storeys of half-timbering on the outer court.','Zwei Fachwerkgeschosse am äußeren Burghof.']}],
    [50,30,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:(x,y,z)=>[[-7.6,SAND],[Infinity,CREAM,PLASTER]],name:['Heaven’s Stables','Himmelsstallung'],text:['Half-timbered stables on the castle wall above the town.','Stallung aus Fachwerk auf der Burgmauer über der Stadt.']}],
    [68,35,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:()=>[[-2.4,SAND],[Infinity,'#e8d8b0',PLASTER]],name:['Heaven’s Gate','Himmelstor'],text:['The main way into the castle of the emperor.','Der Hauptzugang zur Kaiserburg.']}],
    [72,-5,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:()=>[[Infinity,BRICKS,BRICK]],name:['Treasury barn','Finanzstadel'],text:['Store house of the 16th century beside the round tower.','Lagerhaus aus dem 16. Jahrhundert neben dem runden Turm.']}],
    [66,-6,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [-13,-5,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [-4,-1,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [69.5,-40.5,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [76,-37,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,name:['House above the Vestner Gate','Burgamtmannshaus'],text:['Home of the bailiff who kept the castle for the city.','Wohnung des Amtmanns, der die Burg für die Stadt verwaltete.']}],
    [86,-36,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [69,-33,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [70,-37,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [80.8,-14,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [16,22,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [112,9,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [130,-50,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [142,-60,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,}],
    [188,-54,{roof:[TILE],windows:null,dormers:false,chimneys:false,finial:0,bands:()=>[[-11.6,SAND],[Infinity,'#d9b98c',PLASTER]],}]
  ]},
  about:['Walls, roofs and the ground come from the official 3D survey of today. The windows, doors, half-timbering, galleries and dormers of the castle are set by hand after about 60 photographs; sides that no photograph shows, mostly to the north, are estimated. The houses of the old town below have windows by rule. The inside is not shown.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Fenster, Türen, Fachwerk, Galerien und Gauben der Burg sind von Hand nach etwa 60 Fotografien gesetzt, Seiten ohne Foto, meist im Norden, sind geschätzt. Die Häuser der Altstadt darunter haben Fenster nach Regel. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['Three castles in one: that of the emperor in the west, what is left of that of the burgraves, and the granary of the city in the east.','Drei Burgen in einer: im Westen die des Kaisers, dahinter der Rest der Burggrafenburg und im Osten das Kornhaus der Stadt.']]],
  home:[[45,4,0],165,24,235],
  sights:[[['Sinwell Tower','Sinwellturm'],[70,12,6],215,18,110],[['Inner court','Innerer Burghof'],[-14,4,0],100,48,95],[['Imperial Stables','Kaiserstallung'],[165,4,-46],200,22,130],[['From the bastions','Von den Basteien'],[30,0,-20],340,18,240],[['Over the old town','Über der Altstadt'],[30,0,60],180,30,380]],
  story:[['Every king of the Holy Roman Empire was meant to hold his first diet at Nuremberg, and from 1050 until 1571 all of them stayed on this rock at some time. When the emperor was away, the city kept the castle, with a jealous eye on the burgraves next door.','Jeder König des Heiligen Römischen Reiches sollte seinen ersten Reichstag in Nürnberg halten, und von 1050 bis 1571 wohnten alle irgendwann auf diesem Felsen. War der Kaiser fort, hütete die Stadt die Burg, mit argwöhnischem Blick auf die Burggrafen nebenan.'],
    ['The castle of the burgraves burned in 1420 and the city bought the ruin. Bombs of 1944 and 1945 destroyed most of the Palas, the Bower, the stables and the Luginsland; keep and chapel stood. The rest was rebuilt by 1971.','Die Burg der Burggrafen brannte 1420 ab, die Stadt kaufte die Ruine. Bomben zerstörten 1944 und 1945 den größten Teil von Palas, Kemenate, Kaiserstallung und Luginsland, Bergfried und Kapelle blieben stehen. Bis 1971 wurde alles wieder aufgebaut.']],
  sources:[['Art in Nuremberg: the buildings of the castle','https://kunstnuernberg.de/kaiserburg-nuernberg-burggrafenburg-und-staedtische-bauten-der-nuernberger-burg/'],['Castles in Bavaria','https://hdbg.eu/burgen/detail/burg-nuernberg/33']]
})
