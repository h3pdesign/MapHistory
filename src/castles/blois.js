import {surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,PAVING,PLAIN,rect,RUBBLE,SLATE,TILES} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. The wings stand askew, so each has its own plan (u, v):
// F Francis I: u from Gaston's wing to the hall, v from the town into the court. L Louis XII: u from the hall to the south, v from the
// square into the court. H the hall: u to the east. G Gaston d'Orléans: u to the south-east, v from the court to the garden.
// C gallery of Charles d'Orléans and chapel: u to the east, v from the court. 0 is the level of the court less a metre.
const Q={F:turned(-45.5,7,42),L:turned(31.5,-56,155.8),H:turned(-2,-44,62),G:turned(-31.5,2,141),C:turned(17.2,17,52)}
const STONE='#efe7d6',TRIM='#f4eee0',WHITE='#f1ebdd',SLATES='#6b7078',LEAD='#7d8893',REDS='#cf9079',JOINT='#8d6a63'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-72,4],[-2,-56],[32,-64],[62,6],[48,14],[40,26],[36,78],[12,84],[-10,78],[-70,42]]]
const COURT=[[-34,4],[-28,0],[-23,-2.5],[4,-33.5],[11,-29],[24,-35],[30,-28],[42,2],[38,6],[18,18],[22,26],[9,35],[1,27],[-10,25],[-23,11]]
const story=(name,text)=>({item:{name,text}})

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#b98676'}),t=tools(k,m,o)
  francis(k,m,o,t);louis(k,m,o,t);hall(k,m,o,t);gaston(k,m,o,t);chapel(k,m,o,t);yard(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,cross,lines}=o
  /** A sloping sheet of slate, seen from both sides. */
  const sheet=(...p)=>k.using({ink:SLATES,kind:SLATE,loose:true},()=>{o.up(...p.slice(0,3));if(p[3])o.up(p[0],p[2],p[3]);k.using({ink:'#77695c',kind:PLAIN},()=>{const low=p.map(([x,y,z])=>[x,y-.12,z]);k.polygon(low);k.polygon([...low].reverse())})})
  /** Toothed stones beside an opening or up a corner: dir -1 grows to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.55,h=.42,out=.04}={})=>loose(TRIM,PLAIN,()=>{for(let y=y0,i=0;y<y1-.05;y+=h,i++){const l=i%2?w*.45:w;block(f,dir>0?u:u-l,dir>0?u+l:u,y,Math.min(y1,y+h)-.02,out)}})
  /** A window with a cross in a frame of stone between bricks. */
  const framed=(f,u,y,w,h,own={})=>{teeth(f,u-w/2-.2,-1,y-.3,y+h+.3);teeth(f,u+w/2+.2,1,y-.3,y+h+.3);loose(TRIM,PLAIN,()=>{block(f,u-w/2-.45,u+w/2+.45,y+h+.2,y+h+.42,.14);block(f,u-w/2-.35,u+w/2+.35,y-.32,y-.12,.12)});return cross(f,u,y,w,h,{rim:.22,post:.16,panes:h>1.8?4:2,cross:h>1.8?[.55]:[],sill:false,...own})}
  /** Dark bricks laid in lozenges. */
  const lattice=(f,u0,u1,y0,y1,e=.62)=>loose(JOINT,PLAIN,()=>{const w=u1-u0,h=y1-y0,t=.045,at=(u,y)=>{const [x,z]=f.at(u,.012);return [x,y,z]};for(const s of [1,-1])for(let c=-h+e/2;c<w;c+=e){const a=Math.max(0,c),b=Math.min(w,c+h);if(b-a<.1)continue;const g=u=>s>0?[u0+u,y0+u-c]:[u1-u,y0+u-c],[p,q]=[g(a),g(b)];s>0?k.quad(at(p[0]+t,p[1]-t),at(q[0]+t,q[1]-t),at(q[0]-t,q[1]+t),at(p[0]-t,p[1]+t)):k.quad(at(p[0]+t,p[1]+t),at(q[0]+t,q[1]+t),at(q[0]-t,q[1]-t),at(p[0]-t,p[1]-t))}})
  /** A dormer of Louis XII: a steep gable between two points. */
  function goth(f,u,y,{w=2.1,h=2.5,sill=.35,wide=1.25,high=1.9,crest=2.9,deep=3.4,ink=STONE}={}){
    const g=f.part(u-w/2,u+w/2),c=w/2,q=g.at,top=y+h
    k.using({ink,kind:ASHLAR},()=>{k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,top,{openings:cross(g,c,y+sill,wide,high,{rim:.12,post:.13,cross:high>1.7?[.55]:[],panes:3,sill:false})});m.gable(g,top-.05,top+crest*.72,{thick:.3,cope:TRIM,copeWide:.2})})
    sheet(spot(g,-.12,.05,top-.1),spot(g,c,.05,top+crest*.6),spot(g,c,-deep-1.4,top+crest*.6),spot(g,-.12,-deep,top-.1));sheet(spot(g,w+.12,.05,top-.1),spot(g,c,.05,top+crest*.6),spot(g,c,-deep-1.4,top+crest*.6),spot(g,w+.12,-deep,top-.1))
    lines(g,[[top-.12,.18,.14]]);loose(TRIM,PLAIN,()=>{m.arch(g,c,top+.35,top+.35,w*.17,.08,.05,8,0,360);for(const s of [.25,.5,.75])for(const e of [-1,1]){const [x,,z]=spot(g,c+e*c*(1-s),.02,0);k.cone(x,z,.05,.13,top+crest*.72*s+.1,top+crest*.72*s+.32,4)}})
    for(const e of [.02,w-.02]){loose(TRIM,PLAIN,()=>block(g,e-.14,e+.14,y,top+.5,.16));o.pinnacle(...spot(g,e,.04,top+.4),crest*.62,.15)}
    o.pinnacle(...spot(g,c,-.12,top+crest*.68),crest*.5,.14);loose(TRIM,PLAIN,()=>k.beam(spot(g,c-.22,-.12,top+crest*.98),spot(g,c+.22,-.12,top+crest*.98),.12,.12))
  }
  /** A tall chimney of brick with a slotted head under a flat stone. */
  function flue(x,z,degrees,y0,y1,{l=1.7,w=1.2}={}){
    const g=frame(x,z,degrees),q=e=>rect(g,l+e,w+e)
    k.using({ink:REDS,kind:BRICK},()=>k.solid(q(0),y0,y1-.35));loose(TRIM,PLAIN,()=>{k.solid(q(.35),y1-.35,y1);k.solid(q(.14),y1-.55,y1-.35);k.solid(q(.16),y1-2.7,y1-2.5)})
    for(const f of facesOf(q(0).reverse()))loose('#6e4a40',PLAIN,()=>{const n=Math.round(f.long/.32);for(let i=0;i<n;i++)block(f,(i+.5)*f.long/n-.06,(i+.5)*f.long/n+.06,y1-2.35,y1-.7,.012,-.05)})
  }
  /** A roof over a box with a flat top: d metres in from the eaves. */
  const pav=(ring,y,top,d,{over=.45}={})=>{const c=ring.map(p=>p);m.hood([...c].reverse(),[[-over,y-.1],[d*.5,y+(top-y)*.56],[d,top]],{ink:SLATES,kind:SLATE,seams:0});loose(LEAD,PLAIN,()=>{const f=facesOf([...c].reverse());for(const g of f){const p=(u,o_,y_)=>spot(g,u,o_,y_);k.beam(p(d,-d,top+.05),p(g.long-d,-d,top+.05),.24,.16);k.beam(p(-over,over,y),p(d*.5,-d*.5,y+(top-y)*.56+.04),.16,.12);k.beam(p(d*.5,-d*.5,y+(top-y)*.56+.04),p(d,-d,top+.04),.16,.12)}})}
  const dentils=(f,y,e=.62,h=.2,out=.34)=>loose(TRIM,PLAIN,()=>{const n=Math.round(f.long/e);for(let i=0;i<n;i++)block(f,(i+.25)*f.long/n,(i+.75)*f.long/n,y,y+h,out)})
  return {sheet,teeth,framed,lattice,goth,flue,pav,dentils}
}

/** The wing of Francis I. */
function francis(k,m,o,t){
  const {P,F,box,bear,turn}=Q.F,{cross,strips,lines,spot,stack,rail,bell,lantern,pinnacle}=o,{loose,block}=m,EAST=69.2
  const twin=(f,u,y,w,h)=>cross(f,u,y,w,h,{cross:[],n:2,rim:.18,panes:4})
  k.using(story(['Front of the loggias','Loggienfront'],['Francis I had open arches after the model of Bramante’s loggias in the Vatican set before the old wall towards the town.','Franz I. ließ der alten Mauer zur Stadt offene Bögen nach dem Vorbild von Bramantes Loggien im Vatikan vorsetzen.']),()=>{
    const f=F(EAST,-7.3,17,-7.3),open=[],bays=[2.3,6.75,11.35,15.9,20.3,23.35,26.6,29.5,32.5,36.95,41.5,44.9],FL=[7,12.1]
    const niche=(f,u,y,w,h)=>{open.push([f.at(u),y,'round',w,h,1.9,'stone']);loose('#a35d4b',PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h-.1,-1.82,-1.9));loose('#4a4a48',GLASS,()=>block(f,u-w*.27,u+w*.27,y+.2,y+h*.74,-1.78,-1.85));loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h-w/2,w/2,.2,.09,10);block(f,u-w*.3,u-w*.24,y+.2,y+h*.78,-1.72,-1.85);block(f,u+w*.24,u+w*.3,y+.2,y+h*.78,-1.72,-1.85);block(f,u-.05,u+.05,y+.2,y+h*.75,-1.72,-1.85);block(f,u-w*.27,u+w*.27,y+h*.45,y+h*.5,-1.72,-1.85)})}
    bays.forEach((u,i)=>{const w=i>8?2.55:2.3;for(const y of i===11?FL.slice(1):FL)niche(f,u,y+1.15,w,2.85)})
    for(const y of FL)open.push(...cross(f,48.9,y+1.2,1.75,2.9,{cross:[.52],kind:'round',panes:4,rim:0}));for(const y of FL)loose(TRIM,PLAIN,()=>{m.arch(f,48.9,y+1.2,y+3.22,.88,.18,.09,10);for(const u of [51.2])m.arch(f,u,y+1.2,y+3.3,.55,.16,.09,8)})
    // Pilasters stand in pairs between the arches.
    const mids=[.35,...bays.slice(0,-1).flatMap((u,i)=>{const c=(u+bays[i+1])/2,wide=bays[i+1]-u>4;return wide?[c-.5,c+.5]:[c]}),46.7,47.4,50.3,52]
    for(const y of FL){strips(f,mids,y+.95,y+4.35,{w:.34,out:.14});strips(f,mids,y+.1,y+.95,{w:.4,out:.18});loose(TRIM,PLAIN,()=>mids.slice(1).forEach((u,i)=>{const a=mids[i];if(u-a>1.4){const c=(a+u)/2;block(f,a+.45,u-.45,y+.22,y+.82,.07);m.arch(f,c,y+.52,y+.52,.22,.07,.14,6,0,360)}}))}
    lines(f,[[6.85,.25,.3],[7.95,.16,.2],[11.45,.2,.16],[11.85,.3,.34],[13.05,.16,.2],[16.5,.2,.16],[16.9,.34,.5],[2.6,.2,.14]]);t.dentils(f,16.68,.5,.22,.36)
    // The lower storey under the first four arches, older rough masonry beside it.
    for(const [u,w] of [[6.75,1.5],[11.35,1.5],[20.3,1.5],[23.35,1.5]]){open.push(...m.lights(f,u,3.1,{n:2,w:.52,h:1.95,gap:.16,over:false,deep:.35,back:'pane',ink:TRIM,frame:[TRIM,.14]}))}
    k.solid([...box(17,-7.3,EAST,11).slice(0,2),P(EAST,11),P(12,11),P(12,-7.3)],-9,17.2,{openings:[...open,...court()],top:['#b3aa9a',CLOTH]})
    k.using({ink:'#b9b0a0',kind:RUBBLE},()=>{const g=F(44,-7.3,17,-7.3),a=g.long;for(let i=0;i<9;i++){const u=i*a/9;k.solid([g.at(u),g.at(u+a/9),g.at(u+a/9,-1),g.at(u,-1)],-6,4.9-(i%3)*.12+(i>3?.5:0),{out:0});block(g,u,u+a/9,-6,3.2,.12,-.2,1.5)}})
    k.using({ink:'#c9c0b0',kind:RUBBLE},()=>block(f,-.6,26,-9,-2,.12,-.3,1.3))
    // Balconies: three on brackets, two of them over a closed bay window, and the oratory with its dome.
    for(const [u,kind] of [[2.3,1],[15.9,1],[28.9,0],[44.9,2]]){
      const [x,z]=f.at(u,.1),R=1.35,a=Math.atan2(f.n[0],-f.n[1])*57.2958,r8=(r,g=0)=>round(x,z,r,8,a+22.5)
      loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++)k.cone(x,z,R*(.25+i*.22),R*(.42+i*.22),(kind===1?.4:4.6)+i*.55,(kind===1?.4:4.6)+(i+1)*.55,8)})
      const g=facesOf(r8(R)).filter(g=>{const [p,q]=g.at(g.long/2);return (p-x)*f.n[0]+(q-z)*f.n[1]>.3})
      if(kind===1)k.solid(r8(R),2.4,6.9,{openings:g.flatMap(g=>cross(g,g.long/2,3.3,.62,2,{n:1,cross:[],kind:'round',panes:3,rim:0}))})
      if(kind===2){k.solid(r8(R+.15),6.8,11.4,{openings:g.flatMap(g=>cross(g,g.long/2,8.5,.7,2,{n:1,cross:[.55],kind:'round',panes:3,rim:0}))});k.using({ink:LEAD,kind:PLAIN},()=>{for(let i=0;i<4;i++){const s=i/4*1.5708,e=(i+1)/4*1.5708;k.cone(x,z,1.75*Math.cos(s),i===3?0:1.75*Math.cos(e),11.5+1.5*Math.sin(s),11.5+1.5*Math.sin(e),16)}});loose(TRIM,PLAIN,()=>k.cone(x,z,1.7,1.8,11.3,11.55,8))}
      else{k.solid(r8(R+.15),6.8,7.05);for(const e of facesOf(r8(R+.1)))if(g.some(q=>Math.abs(q.turn-e.turn)<1)||1){const [p,q]=e.at(e.long/2);if((p-x)*f.n[0]+(q-z)*f.n[1]>.3){loose(TRIM,PLAIN,()=>block(e,0,e.long,7.05,7.95,.05,-.12));loose('#d9cfbb',PLAIN,()=>block(e,.2,e.long-.2,7.25,7.75,.1,-.05))}}}
    }
    // The open walk under the roof, its columns and the red wall behind.
    k.using({ink:'#b9705d',kind:BRICK},()=>{const g=F(EAST,-4.8,17,-4.8);k.solid([P(EAST-.1,-4.8),P(EAST-.1,3),P(14,3),P(14,-4.8)],17.1,21.6,{openings:bays.slice(1).flatMap(u=>cross(g,u,18,1.5,1.7,{cross:[.55],panes:3,rim:.14}))})})
    m.balustrade(f,0,f.long,17.2,{h:1,every:2.9,step:.42,out:-.1,ink:TRIM})
    for(let i=0;i<=18;i++){const [x,z]=f.at(Math.min(f.long-.2,.2+i*f.long/18),-.15);loose(TRIM,PLAIN,()=>k.column(x,z,.17,18.2,20.1,{n:8}))}loose('#8a6a55',PLAIN,()=>block(f,0,f.long,20.1,20.4,.05,-.35))
    // Stone dormer of two storeys in the middle.
    {const d=f.part(23.35,27),c=d.long/2;k.solid([d.at(0,.05),d.at(d.long,.05),d.at(d.long,-5),d.at(0,-5)],17.2,23.4,{openings:[...twin(d,c,18.2,1.3,1.5),...twin(d,c,21,1.3,1.5)]});lines(d,[[20.2,.25,.2],[23.2,.3,.25]]);strips(d,[.25,d.long-.25],17.3,23.2,{w:.36});m.gable(d,23.4,25.6,{thick:.4,cope:TRIM,copeWide:.2});pinnacle(...spot(d,c,-.1,25.5),1.6);for(const s of [.2,d.long-.2])pinnacle(...spot(d,s,-.1,23.4),1.5,.17);const e=u=>spot(d,u,.1,23.4),p=u=>spot(d,u,-9,23.4),r=[spot(d,c,.05,25.3),spot(d,c,-10,25.3)];t.sheet(e(0),r[0],r[1],p(0));t.sheet(e(d.long),r[0],r[1],p(d.long))}
    // Brick gable to the hall.
    const g=F(EAST,11,EAST,-7.3),h=g.long,top=u=>u<6?[u,18.4+(28.3-18.4)*u/6]:[u,28.3-(28.3-20.4)*(u-6)/(h-6)]
    k.using({ink:REDS,kind:BRICK},()=>k.plate(g.frame(h/2,-.3),[[-h/2,17],[h/2,17],[h/2,20.4],[6-h/2,28.4],[-h/2,18.6]],[],.6));t.teeth(g,h,-1,-2,20,{w:.8});t.teeth(g,8.5,1,8,24,{w:.8})
    loose(TRIM,PLAIN,()=>{k.beam(spot(g,0,-.3,18.7),spot(g,6,-.3,28.5),.8,.25);k.beam(spot(g,6,-.3,28.5),spot(g,h,-.3,20.5),.8,.25)})
  })
  /** Windows of the court front; gives the openings. */
  function court(){
    const f=F(12,11,EAST,11),at=x=>10.4+(x-180)/24.4,open=[],big=[298,357,658,834,981,1082].map(at)
    k.using(story(['Wing of Francis I','Flügel Franz’ I.'],['Begun in 1515, a few months after he was crowned, in the new manner of the Renaissance. The salamander on the walls is his badge.','1515 begonnen, wenige Monate nach seiner Krönung, in der neuen Art der Renaissance. Der Salamander an den Wänden ist sein Zeichen.']),()=>{
      for(const u of big){open.push(...cross(f,u,8.15,1.75,3.35,{cross:[.55],panes:5}));open.push(...cross(f,u,13,1.7,2.45,{cross:[.52],panes:4}))}
      for(const x of [284,349,657,816,871,926,1037,1092,1148])open.push(...twin(f,at(x),3.2,1.35,2.15));open.push(...twin(f,at(708),3.2,.7,2.15),...twin(f,at(982),4.1,1.35,1.2));open.push([f.at(at(984)),1.25,'rect',1.45,2.55,.6,'door'])
      const piers=[190,262,328,388,688,730,803,866,952,1012,1050,1112,1170].map(at);for(const [a,b] of [[6.15,7.6],[8,11.75],[12.45,15.9]])strips(f,piers,a,b,{w:.36,out:.12});strips(f,piers,2.7,5.75,{w:.36,out:.1})
      lines(f,[[1.4,.2,.2],[2.6,.16,.12],[5.75,.28,.18],[7.65,.24,.2],[11.8,.24,.22],[12.2,.2,.14],[15.9,.24,.2],[16.4,.18,.28],[17.2,.2,.5]],{from:10.4})
      loose(TRIM,PLAIN,()=>{const g=f.part(10.4,f.long),n=Math.round(g.long/.62);for(let i=0;i<n;i++){const u=(i+.5)*g.long/n;m.arch(g,u,16.75,16.75,.2,.1,.36,5);block(g,u-.09,u+.09,17,17.25,.46)}})
      // Salamanders under a crown, in frames.
      for(const [x,y,d] of [[241,14.1],[233,9.7],[706,14.3],[763,14.3,1],[906,14.3,1],[1144,14.3,1],[708,9.8],[766,9.8],[911,9.8],[1037,9.8],[1156,9.8]]){const u=at(x);loose('#dccfb6',PLAIN,()=>{block(f,u-.42,u+.42,y-.3,y+.12,.16);block(f,u-.25,u+.5,y+.05,y+.25,.12);block(f,u-.24,u+.24,y+.38,y+.52,.16);for(const s of [-.18,0,.18])block(f,u+s-.05,u+s+.05,y+.5,y+.68,.14)});if(d)loose(TRIM,PLAIN,()=>{const p=(a,b)=>spot(f,u+a,.05,y+.1+b),c=[[0,-1.2],[1.25,0],[0,1.2],[-1.25,0]];c.forEach((q,i)=>k.beam(p(...q),p(...c[(i+1)%4]),.1,.09))})}
      const w=f.part(10.4,f.long);m.balustrade(w,0,w.long,17.75,{h:1.05,out:.42,every:2.4,step:.4,ink:TRIM});loose(TRIM,PLAIN,()=>block(w,0,w.long,17.4,17.75,.6,-.4))
      for(const x of [306,371,657,828,967,1062])o.lucarne(...f.at(at(x),-.55),f.turn+90,17.6,{w:2.7,h:2.9,rows:[[1.25,1.25]],wide:1.5,crest:3.4,deep:3.2})
    })
    return open
  }
  // Roof and chimneys.
  const A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};k.solid([P(13,-3),P(EAST-.5,-3),P(EAST-.5,10.4),P(13,10.4)],17.1,18.3)
  t.sheet(A(17.1,-7.9,20.25),A(EAST+.2,-7.9,20.25),A(EAST+.2,5,28.2),A(10,5,28.2));t.sheet(A(10,10.6,18.4),A(EAST+.2,10.6,18.4),A(EAST+.2,5,28.2),A(10,5,28.2));loose(LEAD,PLAIN,()=>k.beam(A(22,5,28.25),A(EAST,5,28.25),.3,.24))
  const rich=(u,v,y0,y1,own={})=>{const [x,z]=P(u,v),l=own.l||1.9,w=own.w||1.3;stack(x,z,turn+(own.across?90:0),y0,y1,{l,w,style:'plain',foot:.3,hat:false});for(const f of facesOf(rect(frame(x,z,turn+(own.across?90:0)),l,w).reverse())){const c=f.long/2;loose(REDS,BRICK,()=>{block(f,.18,f.long-.18,y0+(y1-y0)*.36,y1-3.1,.025,-.02);block(f,.18,f.long-.18,y1-2.8,y1-1.65,.025,-.02)});loose(TRIM,PLAIN,()=>m.arch(f,c,(y0+y1)/2+.6,(y0+y1)/2+.6,.24,.1,.08,8,0,360))}for(const [a,b] of rect(frame(x,z,turn+(own.across?90:0)),l+.2,w+.2))pinnacle(a,y1+.02,b,.9,.1)}
  rich(26.6,8,20,31,{w:1.6});rich(46.5,7.4,20,30.8,{l:2.6,w:1.7});rich(68.2,5,25,31.8,{across:1});rich(66.6,-2.8,21,27.2);rich(61.2,0,22,27);rich(44.6,-3.6,20,27.2);rich(47.6,-1.6,21,26.6);rich(38.6,0,22,28)
  // The round tower at the corner.
  const [x,z]=P(12.3,-3.1),b=a=>bear(a),R=5.1,arches=[[-38,1],[-14,2],[10,1],[34,1],[58,1]],flats=arches.map(([a,w])=>[b(a),w>1?1.9:1.6])
  k.using(story(['Tower at the corner','Eckturm'],['A round tower of the old castle, dressed with loggias like the wing beside it.','Ein runder Turm der alten Burg, wie der Flügel daneben mit Loggien verkleidet.']),()=>{
    k.solid(drum(x,z,R,flats,36),-9,17.2,{openings:arches.flatMap(([a,w])=>{const f=side(x,z,R,b(a),w>1?1.9:1.6),ww=w>1?1.5:1.15;return [7,12.1].map(y=>{loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,y+1.15,y+4-ww/2,ww/2,.17,.09,8));return [f.at(f.long/2),y+1.15,'round',ww,2.85,1.2,'dark']})}),top:['#b3aa9a',CLOTH]})
    loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [[6.85,.25,.3],[7.95,.16,.18],[11.45,.2,.14],[11.85,.3,.32],[13.05,.16,.18],[16.5,.2,.14],[16.9,.34,.45]])k.cone(x,z,R+e*.6,R+e,y,y+h,36)});for(const a of [-50,-26,-2,22,46,70])for(const y of [7,12.1]){const f=side(x,z,R-.02,b(a),.6);strips(f,[f.long/2],y+.15,y+4.3,{w:.36,out:.16})}
    rail(round(x,z,R+.2,20),17.2,{h:1,step:.42})
    k.solid(drum(x,z,4.6,[[b(14),2],[b(80),2]],36),17,24.3,{openings:[14,80].flatMap(a=>{const f=side(x,z,4.6,b(a),2);return [...cross(f,1,21.2,1.5,1.9,{cross:[.5],panes:3}),...cross(f,1,18.4,1.4,1,{cross:[],panes:2})]})})
    loose(TRIM,PLAIN,()=>{k.cone(x,z,4.7,4.8,20.3,20.55,36);k.cone(x,z,4.6,5.2,24,24.7,36)});rail(round(x,z,5,20),24.7,{h:1,step:.42})
    bell(x,z,[[3.9,24.7],[2.9,26],[1.9,27.8],[1.15,29.4]],{ink:SLATES});lantern(x,z,1.05,29.4,33,{n:8,tip:1.6})
    const d=side(x,z,3.7,b(14),1.5);t.goth(d,.75,24.8,{w:1.4,h:1.9,wide:.75,high:1.2,crest:1.4,deep:2.2});for(const a of [-55,-95]){const q=b(a)/57.2958;stack(x+Math.sin(q)*4,z-Math.cos(q)*4,b(a),24.5,31,{l:1.4,w:1.1,hat:false})}
  })
  stairs(k,m,o)
}

/** The open stair of Francis I in an eight-sided tower. */
function stairs(k,m,o){
  const {P,bear}=Q.F,{pinnacle,rail}=o,{loose,block}=m,[x,z]=P(36.7,12.6),R=4.15,b=bear(180),ring=(r,off=0)=>round(x,z,r,8,b+off)
  const p=(i,r)=>{const a=(b+i*45)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]},RISE=5.1/8
  k.using(story(['Great stair','Große Treppe'],['The stair of Francis I winds up in an open tower. From its balconies the court could watch arrivals and feasts below.','Die Treppe Franz’ I. windet sich in einem offenen Turm hinauf. Von ihren Balkonen sah der Hof den Ankünften und Festen zu.']),()=>{
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(ring(R+.35),-.5,1.9))
    // The newel and the winding steps.
    loose(STONE,PLAIN,()=>{k.cone(x,z,.75,.75,1,20,12);const s=(i,y)=>{const a=p(i,R-.1),c=p(i,.7);return [[a[0],y,a[1]],[c[0],y,c[1]]]};for(let i=0;i<32;i++){const y0=2+i*RISE,[a,c]=s(-i,y0+RISE*.5),[d,e]=s(-i-1,y0+RISE*.5),up=v=>[v[0],v[1]+.3,v[2]];if(y0>19)break;for(const q of [[a,d,e,c]]){k.polygon(q);k.polygon([...q].reverse());k.polygon(q.map(up));k.polygon(q.map(up).reverse())}}})
    // Piers at the corners, with canopies and figures on those in front.
    for(let i=-2;i<=2;i++){const [c,d]=p(i,R),g=frame(c,d,b+i*45);k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,1.15,.95,1,18.3));loose(TRIM,PLAIN,()=>{for(const y of [1.9,7.1,12.2,17.6])k.box(g,1.45,1.25,y,y+.3);k.box(g,1.3,1.1,2.2,3.4)
      if(Math.abs(i)<2){const [e,f]=p(i,R+.85);k.cone(e,f,.1,.38,7,7.9,8);k.cone(e,f,.38,.38,7.9,8.1,8);k.cone(e,f,.42,.42,10.5,10.8,8);pinnacle(e,10.8,f,2.4,.32)}})
      if(Math.abs(i)<2){const [e,f]=p(i,R+.85);m.figure(e,8.1,f,2.1,{ink:'#e8dfcc',turn:b+i*45})}}
    // Sloping balustrades: they fall from left to right.
    for(const i of [-2,-1,0,1])for(let s=0;s<4;s++){
      const A=p(i+1,R+.1),B=p(i,R+.1),L=Math.hypot(A[0]-B[0],A[1]-B[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],y=5.9+s*5.1-(1-i)*RISE,at=(u,dy)=>[A[0]+d[0]*u,y+(u/L-.5)*-RISE*-1*(-1)+dy,A[1]+d[1]*u]
      if(y<3.4||y>18)continue
      loose(TRIM,PLAIN,()=>{const a=.5,e=L-.5;k.beam(at(a,-.35),at(e,-.35),.55,.55);k.beam(at(a,1.05),at(e,1.05),.36,.2);k.beam(at(a,.02),at(e,.02),.32,.16);if(s===0)for(let j=0;j<8;j++){const q=at(a+(j+.5)*(e-a)/8,0);k.cone(q[0],q[2],.06,.08,q[1]+.05,q[1]+.95,5)}else{k.beam(at(a,.53),at(e,.53),.12,.75)}
      });if(s)loose('#eadfca',PLAIN,()=>{for(let j=0;j<3;j++){const c=at(a_(j,L),.53);k.cone(c[0]+(c[0]-x)*.03,c[2]+(c[2]-z)*.03,.3,.3,c[1]-.24,c[1]+.24,8)}})
    }
    // Cornice, walk, the open room on top and its balustrade.
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(ring(R+.75),17.9,18.35);k.solid(ring(R+1.05),18.35,18.8)});loose(TRIM,PLAIN,()=>{for(const f of facesOf(ring(R+.62))){const n=6;for(let i=0;i<n;i++)m.arch(f,(i+.5)*f.long/n,17.45,17.45,.2,.1,.1,5)}});rail(ring(R+.9),18.8,{h:1,step:.38})
    const r=ring(R-.45),open=[];for(const f of facesOf(r)){open.push([f.at(f.long/2),19.9,'rect',1.9,1.75,1,'dark']);loose(TRIM,PLAIN,()=>{for(const u of [.3,f.long-.3])block(f,u-.2,u+.2,18.8,22,.18)})}
    k.solid(r,18.7,22.1,{openings:open});k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(ring(R+.1),22,22.35);k.solid(ring(R+.5),22.35,22.9)});rail(ring(R+.35),22.9,{h:1.1,step:.38});for(let i=0;i<8;i++)pinnacle(p(i,R+.35)[0],23.9,p(i,R+.35)[1],1,.16)
    k.using({ink:LEAD,kind:PLAIN},()=>k.cone(x,z,R-.2,.3,22.85,23.9,8))
    // Door at the foot.
    loose('#4a3a2c',PLAIN,()=>{const [a,c]=p(.5,2.6);k.box(frame(a,c,b+22.5),.2,1.6,1.9,4.2)})
  })
  function a_(j,L){return .5+(j+.5)*(L-1)/3}
}

/** The wing of Louis XII: brick, stone and slate, with the rider over the gate. */
function louis(k,m,o,t){
  const {P,F,box,bear,turn}=Q.L,{cross,strips,lines,spot,pinnacle}=o,{loose,block}=m,{framed,teeth,lattice,goth,flue}=t,S=67.6,V=.5,A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  k.using(story(['Wing of Louis XII','Flügel Ludwigs XII.'],['Begun in 1498 in brick, stone and slate, still with Gothic gables. The king was born in Blois in 1462. His figure on horseback stands over the gate.','1498 aus Backstein, Haustein und Schiefer begonnen, noch mit gotischen Giebeln. Der König war 1462 in Blois geboren. Über dem Tor steht er als Reiter.']),()=>{
    const f=F(S,V,16.4,V),c=F(16.4,15.2,S,15.2),W=40.4,open=[],pale=[],shafts=[.3,8,15.7,23.4,30.6,39.9]
    // To the square: windows [place, sill, width, height].
    for(const u of [4.1,19,27.5])open.push(...framed(f,u,6.7,1.65,2.6));for(const u of [4.1,10.2,19,27.5])open.push(...framed(f,u,1.55,1.65,2.9));open.push(...framed(f,13,1.55,.85,2.9,{n:1}),...framed(f,37.2,1.7,.85,2.6,{n:1}))
    for(const u of [10.2,36.4]){open.push([f.at(u),6.45,'rect',2.1,3.1,.9,'stone']);loose('#5d6666',GLASS,()=>block(f,u-.85,u+.85,6.5,9.1,-.8,-.9));loose(TRIM,PLAIN,()=>{block(f,u-.07,u+.07,6.5,9.1,-.72,-.9);block(f,u-.9,u+.9,7.9,8.05,-.72,-.9);for(const s of [-1,0,1])m.arch(f,u+s*.68,9.05,9.05,.3,.08,.02,6);block(f,u-1.35,u+1.35,9.55,9.75,.2);for(let i=0;i<4;i++)block(f,u-1.5-i*.05,u+1.5+i*.05,5.4+i*.24,5.64+i*.24,.25+i*.25,-.1);block(f,u-1.75,u+1.75,6.35,6.5,1.05);block(f,u-1.75,u+1.75,7.25,7.4,1.05,.85);for(let i=0;i<12;i++){const a=u-1.7+i*.3;k.beam(spot(f,a,.95,6.5),spot(f,a+.3,.95,7.25),.07,.07);k.beam(spot(f,a+.3,.95,6.5),spot(f,a,.95,7.25),.07,.07)}for(const s of [-1.75,1.6])block(f,u+s,u+s+.15,6.5,7.4,1.05,0)});for(const s of [-1,1])teeth(f,u+s*1.2,s,6.4,9.7)}
    // Shafts between the bays, bands, the dark lozenges in the brick.
    loose(TRIM,PLAIN,()=>{for(const u of shafts){block(f,u-.24,u+.24,-1,10,.18);block(f,u-.1,u+.1,.8,10,.34);block(f,u-.4,u+.4,-1.2,-.1,.5,-.1,.75)}for(const [a,b] of [[0,31],[33.8,34.2],[35.2,W]])block(f,a,b,-1.4,.75,.1,-.1,.25);block(f,0,f.long,5.1,5.4,.18);block(f,0,W,9.75,10.05,.2);block(f,0,W+.2,10.05,10.35,.55,-.1,.25);for(const [a,b] of [[0,31],[35.2,W]])block(f,a,b,.75,.95,.16)})
    for(const [a,b,y0,y1] of [[.6,3,6,9.7],[5.3,7.6,6,9.7],[11.7,15.4,6,9.7],[16,17.8,6,9.7],[20.3,23.1,6,9.7],[23.7,26.3,6,9.7],[28.8,30.3,6,9.7],[37.8,39.6,6,9.7],[.6,3,1,5],[5.3,7.6,1,5],[13.9,15.4,1,5],[16,17.8,1,5],[20.3,23.1,1,5],[23.7,26.3,1,5],[28.8,30.3,1,5],[38.1,39.6,1,5]])lattice(f,a,b,y0,y1)
    const pierced=(g,a,b,y,h=.95,out=.45)=>loose(TRIM,PLAIN,()=>{block(g,a,b,y,y+.14,out,out-.2);block(g,a,b,y+h-.14,y+h,out+.05,out-.25);const n=Math.round((b-a)/.62);for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n,e=(b-a)/n/2;m.arch(g.part(0,g.long,out-.1),u,y+h/2,y+h/2,.18,.07,.05,6,0,360);for(const s of [-1,1])k.beam(spot(g,u+s*e,out-.1,y+.1),spot(g,u,out-.1,y+h-.1),.07,.06)}})
    pierced(f,0,W+.2,10.3)
    // The gate, the small door and the rider in his niche.
    open.push([f.at(32.4),-.9,'round',2.35,3.9,2.6,'dark'],[f.at(34.7),-.6,'round',.75,1.9,.4,'door']);loose(TRIM,PLAIN,()=>{m.arch(f,32.4,-1,1.85,1.2,.42,.28,12);m.arch(f,34.7,-.6,.95,.4,.16,.12);block(f,30.75,34.1,3.25,3.7,.35);block(f,30.75,34.1,3.7,4,.75,-.1,.35);for(const u of [30.95,33.9]){block(f,u-.16,u+.16,-1,8.6,.4);pinnacle(...spot(f,u,.25,8.5),1.7,.16)}for(const u of [31.7,33.1])for(const s of [-.7,.7])k.beam(spot(f,u+s,.45,7.1),spot(f,u,.45,8.5),.16,.14);for(const u of [31.05,32.4,33.75])pinnacle(...spot(f,u,.4,7),1.6,.13);for(const u of [31.7,33.1])m.arch(f,u,6.9,6.9,.6,.12,.45,8);block(f,30.8,34,8.5,9.7,.12)})
    open.push([f.at(32.4),4.02,'rect',2.8,3.3,.8,'stone']);loose('#4f6a5f',PLAIN,()=>block(f,31,33.8,5.3,7.3,-.7,-.8));loose('#b5523f',PLAIN,()=>block(f,31,33.8,4.05,5.3,-.7,-.8))
    {const h=(u,y,out)=>spot(f,32.4+u,out,4.02+y),limb=(...q)=>k.sweep(q.map(([u,y,r,o_=.25,wide=r],i)=>{const [a,b]=[q[Math.max(0,i-1)],q[Math.min(q.length-1,i+1)]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return Array.from({length:8},(_,j)=>{const c=Math.cos(j*.7854),s=Math.sin(j*.7854);return h(u+n[0]*c*r,y+n[1]*c*r,o_+s*wide)})}))
      loose('#f2ead6',PLAIN,()=>{limb([.82,1.3,.12],[.62,1.38,.36,.25,.32],[.2,1.28,.36,.25,.34],[-.3,1.3,.38,.25,.34],[-.62,1.45,.32,.25,.27],[-.84,1.9,.2,.25,.15],[-.98,2.2,.14,.25,.12],[-1.22,2.02,.1,.25,.09],[-1.4,1.82,.07]);limb([-1,2.25,.03],[-1.02,2.42,.05],[-1.03,2.5,.01])
        limb([-.5,1.15,.15,.12],[-.95,.95,.09,.12],[-.85,.45,.06,.12],[-.98,.32,.07,.12]);limb([-.5,1.2,.15,.4],[-.5,.6,.09,.4],[-.5,.1,.07,.4],[-.56,0,.1,.4]);limb([.6,1.2,.2,.12],[.75,.65,.1,.12],[.62,.1,.07,.12],[.56,0,.1,.12]);limb([.6,1.2,.2,.42],[.5,.65,.1,.42],[.72,.15,.07,.42],[.66,0,.1,.42]);limb([.82,1.45,.06],[1.02,1.2,.12],[1,.6,.05])
        limb([.12,1.45,.24],[.08,1.85,.17,.25,.24],[.06,2.15,.2,.25,.27],[.05,2.3,.08],[.03,2.45,.13],[.02,2.6,.12]);limb([.02,2.55,.17],[.03,2.72,.13]);limb([.05,1.55,.14,.45],[-.22,1.15,.1,.58],[-.16,.75,.07,.6],[-.34,.7,.06,.6]);limb([.06,2.15,.08,.48],[-.05,1.85,.07,.55],[-.38,1.85,.06,.45])})}
    // The part of white stone beside the hall.
    for(const u of [42.4,46.7])pale.push(...cross(f,u,6.7,1.5,2.5,{cross:[.55],panes:4}));pale.push(...cross(f,45.2,1.4,2,3.2,{kind:'round',cross:[.5],panes:4}),[f.at(41.3),.7,'rect',.95,2,.4,'door']);loose(TRIM,PLAIN,()=>{m.arch(f,45.2,1.4,3.6,1,.2,.1,10);block(f,W,f.long,9.8,10.1,.3)});k.stairs([...f.at(41.3,2.4),-1],[...f.at(41.3,.1),.7],1.6)
    // To the court: nine arches, five windows above.
    const arcade=[[1.25,2],[3.95,2.25],[7.6,3.5],[11.1,2.2],[13.85,2.1],[16.5,2.05],[19.15,2.1],[21.9,2.15],[24.6,2.2]],off=9.8,cs=[1.6,7.6,13.7,19,24.4]
    for(const [u,w] of arcade){open.push([c.at(off+u),.75,'round',w,3.95,2.6,'stone']);loose(TRIM,PLAIN,()=>m.arch(c,off+u,.75,4.7-w/2,w/2,.24,.1,10))}
    loose('#c58a72',BRICK,()=>arcade.forEach(([u,w],i)=>i!==2&&block(c,off+u-w/2,off+u+w/2,1.3,4.3,-2.5,-2.6)));loose('#4a3b30',PLAIN,()=>block(c,off+7.6-1.5,off+7.6+1.5,.8,4,-2.45,-2.6))
    loose(TRIM,PLAIN,()=>{const ps=[0,...arcade.slice(1).map(([u,w],i)=>(u-w/2+arcade[i][0]+arcade[i][1]/2)/2),25.9];ps.forEach((u,i)=>{const [x,z]=c.at(off+u,.02);k.cone(x,z,.62,.55,.6,1.6,8);k.cone(x,z,.36,.36,1.6,3.3,i%2?6:12);k.cone(x,z,.36,.6,3.25,3.75,8);if(!(i%2))for(const y of [2,2.4,2.8])k.cone(x,z,.4,.4,y,y+.1,6)})})
    for(const u of cs)open.push(...framed(c,off+u,7.05,1.6,2.45));loose(TRIM,PLAIN,()=>{for(const u of cs.slice(1).map((u,i)=>(u+cs[i])/2))for(const s of [-1.05,1.05])block(c,off+u+s-.3,off+u+s+.3,6.8,9.7,.05)});lines(c,[[5.05,.2,.16],[5.4,.4,.12],[6.45,.3,.24],[9.75,.25,.2],[10.05,.25,.4]],{from:9.8,to:36});pierced(c,9.8,36,10.25,.6,.3);for(const u of cs)goth(c,off+u,10.1,{w:2,h:3.1,sill:.9,crest:3.1})
    for(const u of [12,18])for(const y of [1.9,7])open.push(...framed(F(S,23,S,V),u,y,1.5,2.4));k.using({ink:REDS,kind:BRICK},()=>k.solid([P(27.2,V),P(S,V),P(S,15.2),P(27.2,15.2)],-3,10.3,{openings:open}))
    k.using({ink:WHITE,kind:ASHLAR},()=>k.solid(box(16.4,V+.02,27.2,14),-3,10.29,{openings:pale}))
    // The roof, dormers and chimneys.
    const e=[A(16.4,V-.2,10.25),A(S+.2,V-.2,10.25),A(S-3,5.3,19.7),A(16.4,5.3,19.7)],b=[A(16.4,15.4,10.25),A(S+.2,15.4,10.25)];t.sheet(...e);t.sheet(b[0],b[1],e[2],e[3]);t.sheet(e[1],b[1],e[2]);loose(LEAD,PLAIN,()=>{k.beam(e[2],e[3],.3,.24);for(const q of [e[1],b[1]])k.beam(q,e[2],.18,.14)})
    for(const u of [4.1,10.1,19,27.5,36,42.3,46.6])goth(f,u,10.2,{w:u>40?1.9:2.15,h:3,sill:.75,wide:1.4,high:2,crest:3.9})
    for(const u of [6.9,14.7,23.3,31.8]){const [x,z]=f.at(u,-2.1);m.dormer(x,z,bear(0),14,{w:.7,h:1,deep:1.6,ink:'#6b7078'})}
    for(const u of [29.4,38,50.8,59.2,65])flue(...P(u,3.6),turn+90,13,23.4);flue(...P(17.6,4),turn,12,23.8,{l:2.2,w:1.1})
  })
  // The great stair tower beside the hall.
  k.using(story(['Stair tower','Treppenturm'],['The square tower holds the main stair of the wing.','Der viereckige Turm birgt die Haupttreppe des Flügels.']),()=>{
    const [a,b,c,d]=[17.6,13.4,26.2,21],f=F(a,d,b_(c),d),r=F(c,d,c,15.2),l=F(a,13.4,a,d),open=[]
    function b_(v){return v}
    for(const [g,u] of [[f,f.long/2],[r,2.9]]){for(const [y,h] of [[5.2,3.2],[10.2,3]]){open.push([g.at(u),y,'round',1.7,h,.7,'dark']);loose(TRIM,PLAIN,()=>m.arch(g,u,y,y+h-.85,.85,.3,.12,10));for(const s of [-1,1])teeth(g,u+s*1.15,s,y-.4,y+h)}open.push(...framed(g,u,16.1,1.25,1.5))}
    for(const g of [f,r,l]){lines(g,[[1.4,.25,.25],[5,.25,.16],[9.6,.25,.16],[14.2,.25,.16],[18.2,.3,.25],[18.6,.3,.5]]);teeth(g,0,1,1,18.2,{w:1.1});teeth(g,g.long,-1,1,18.2,{w:1.1});loose(TRIM,PLAIN,()=>{const n=Math.round(g.long/1.1);for(let i=0;i<n;i++)m.arch(g,(i+.5)*g.long/n,17.75,17.75,.36,.12,.14,6)});m.balustrade(g,0,g.long,18.9,{h:.95,out:.35,every:9,step:.28,ink:TRIM})}
    open.push([r.at(1.9),1,'round',1,2.4,.4,'door']);loose(TRIM,PLAIN,()=>{m.arch(r,1.9,1,2.9,.5,.2,.14);for(const s of [-.8,.8])k.beam(spot(r,1.9+s,.15,3.4),spot(r,1.9,.15,4.8),.16,.2)})
    k.using({ink:REDS,kind:BRICK},()=>k.solid(box(a,b,c,d),-1,18.9,{openings:open}))
    o.hip([P(a+.5,b+.5),P(c-.5,b+.5),P(c-.5,d-.5),P(a+.5,d-.5)],P((a+c)/2-.7,(b+d)/2),P((a+c)/2+.7,(b+d)/2),18.9,27.6,{over:.1})
    loose('#5c6570',IRON,()=>{const g=F((a+c)/2-.9,(b+d)/2,(a+c)/2+.9,(b+d)/2);block(g,0,1.8,27.55,27.7,.1,-.1);block(g,0,1.8,28.35,28.45,.05,-.05);for(let i=0;i<5;i++)k.beam(spot(g,i*.36,0,27.7),spot(g,i*.36+.36,0,28.4),.05);for(const u of [0,1.8]){const [x,,z]=spot(g,u,0,0);k.cone(x,z,.06,.04,27.6,30.6,6);k.cone(x,z,.18,.04,29.2,29.6,6);k.beam([x,30.2,z],[x+.4,30.2,z],.04,.3)}})
    goth(f.part(0,f.long,-.3),f.long/2,18.8,{w:2,h:2.9,sill:.8,crest:3.4,deep:2.4});goth(r.part(0,r.long,-.3),r.long/2,18.8,{w:2,h:2.9,sill:.8,crest:3.4,deep:2.4});flue(...P(a+1,b+1.5),turn,17,25.5)
    const [x,z]=P(c+.3,15.9),w=[bear(180),bear(90)];k.using({ink:STONE},()=>{k.cone(x,z,.15,1.25,5.5,8.6,16);k.solid(drum(x,z,1.25,w.map(q=>[q,.8]),16),8.6,21.2,{openings:w.flatMap(q=>{const g=side(x,z,1.25,q,.8);return [10,13,16.2,19].flatMap(y=>cross(g,.4,y,.5,1.1,{n:1,cross:[],panes:0,rim:.08,sill:false}))})})});loose(TRIM,PLAIN,()=>{for(const y of [8.5,12.4,15.6,18.6,21])k.cone(x,z,1.3,1.45,y,y+.25,16)});k.using({ink:'#cfc7b6',kind:PLAIN},()=>{for(let i=0;i<4;i++){const s=i/4*1.5708,e=(i+1)/4*1.5708;k.cone(x,z,1.35*Math.cos(s),i===3?0:1.35*Math.cos(e),21.25+1.5*Math.sin(s),21.25+1.5*Math.sin(e),16)}});pinnacle(x,22.6,z,1.4,.16)
  })
  // The smaller stair tower and the brick gable in the southern corner.
  const G=[52.2,14.6,57.8,20.2],g1=F(G[0],G[3],G[2],G[3]),g2=F(G[0],G[1],G[0],G[3]),open=[]
  for(const [f,us] of [[g1,[3.6]],[g2,[2.6]]])for(const u of us)for(const y of [2.3,5.9,8,10.8])open.push(...framed(f,u,y,.85,1.25,{n:1}))
  for(const g of [g1,g2]){teeth(g,0,1,1,17.4,{w:.95});teeth(g,g.long,-1,1,17.4,{w:.95});lines(g,[[1.2,.2,.2],[5,.22,.14],[9.6,.22,.14],[14,.22,.14],[17.4,.3,.25],[17.8,.3,.45]]);t.dentils(g,17.5,.5,.2,.4)}
  k.using({ink:REDS,kind:BRICK},()=>k.solid(box(...G),-1,18,{openings:open}));o.hip(box(...G),P(54.9,17.4),P(55.1,17.4),18.1,25.6,{over:.5});goth(g1.part(0,g1.long,-.3),g1.long/2,17.9,{w:1.7,h:1.2,sill:.3,wide:1,high:.6,crest:4,deep:2});goth(g2.part(0,g2.long,-.3),g2.long/2,17.9,{w:1.7,h:1.2,sill:.3,wide:1,high:.6,crest:4,deep:2});flue(...P(56.6,18.2),turn,18,25.4,{l:1.4,w:1})
  k.using({ink:REDS,kind:BRICK},()=>{
    const e=F(57,23,S,23),s=F(S,23,S,V),o2=[...framed(e,2,7.2,1.3,2.6),...framed(e,2,2.4,.9,1.6),...[4].flatMap(u=>[...framed(s,u,1.9,1.5,2.4),...framed(s,u,7,1.5,2.4)])]
    k.solid(box(57,15,S,23),-4,10.8,{openings:o2});const mid=e.long/2;m.gable(e,10.7,20.3,{thick:.6,cope:TRIM,copeWide:.35});teeth(e,0,1,1,10.5,{w:.9});for(let i=0;i<14;i++)for(const s of [-1,1]){const h=i/14;loose(TRIM,PLAIN,()=>block(e,mid+s*mid*(1-h)-(s>0?.75:-.1),mid+s*mid*(1-h)+(s>0?-.1:.75),10.9+9.4*h-.3,10.9+9.4*h+.12,.04))}
    lines(s,[[5.1,.25,.16],[10.4,.35,.4]]);lines(e,[[5.1,.25,.16],[10.4,.3,.25]]);teeth(s,0,1,0,10.4,{w:.9});teeth(s,s.long,-1,0,10.4,{w:.9});const r=u=>[A(57+mid,23.1,u),A(57+mid,6,u)];t.sheet(A(56.8,23.1,10.7),A(56.8,V,10.7),r(20.2)[1],r(20.2)[0]);t.sheet(A(S+.2,23.1,10.7),A(S+.2,V,10.7),r(20.2)[1],r(20.2)[0])
    const [x,,z]=spot(e,mid,-.2,0);pinnacle(x,20.3,z,1.6,.2);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(e,mid,-.2,21.3),spot(e,mid+s*.45,-.2,21.7),.16,.2)});flue(...P(58.4,20.6),turn+90,13,22.2,{l:2.6,w:1.3});flue(...P(64.5,21),turn,14,21.6);goth(F(57,20.5,57,23),1.2,10.6,{w:1.7,h:2.6,crest:3})
  })
}

/** The hall of the Counts, about 1214. */
function hall(k,m,o,t){
  const {P,F,box}=Q.H,{lines,spot,pinnacle}=o,{loose,block,lights}=m,A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},[a,b,c,d]=[3.4,1,34,21.7],mid=11.35,EAVE=12.3,TOP=24.4
  k.using({...story(['Hall of the Counts','Saal der Grafen'],['The great hall of the counts of Blois; the timbers of its roof are dated to 1214. Henry III opened the Estates General here in 1576 and 1588.','Der große Saal der Grafen von Blois; das Holz seines Dachstuhls ist auf 1214 datiert. Heinrich III. eröffnete hier 1576 und 1588 die Generalstände.']),ink:'#eee6d5'},()=>{
    const e=F(c,d,c,b),L=e.long,n=F(c,b,a,b),s=F(a,d,c,d),w=F(a,b,a,d),open=[]
    // The gable to the square: two pairs of lancets under roses.
    for(const u of [6,14.7]){open.push(...lights(e,u,5.8,{n:2,w:.95,h:4.9,gap:.75,over:false,deep:.5,ink:TRIM}));loose(TRIM,PLAIN,()=>{for(const q of [-.85,.85])m.arch(e,u+q,5.8,10.2,.5,.2,.1,8)});for(const q of [-2.2,0,2.2])open.push([e.at(u+q),1.5,'round',.55,1.8,.5,'pane'])}
    k.solid(box(a,b,c,d),-9,EAVE,{openings:[...open,...[4,10,16,22].flatMap(u=>lights(n,u,4,{n:1,w:1.1,h:4.4,over:true,deep:.5})),...o.cross(s,12.5,7,1.6,2.6,{cross:[.55]}),[w.at(13.6),6.5,'slit',.6,3,.4,'dark'],[e.at(17.5),-5.5,'round',1.8,3.2,.6,'door']]})
    for(const f of [e,w])k.plate(f.frame(L/2,-.4),[[-L/2,EAVE-.1],[L/2,EAVE-.1],[0,TOP]],f===e?[6,14.7].map(u=>ringOf(u-L/2,13,1.35)).concat([ringOf(0,17.9,.95)]):[],.8)
    for(const [u,y,r] of [[6,13,1.35],[14.7,13,1.35],[L/2,17.9,.95]]){loose('#363e45',GLASS,()=>k.polygon(ringOf(u,y,r).map(([p,q])=>spot(e,p,-.5,q))));loose(TRIM,PLAIN,()=>{m.arch(e,u,y,y,r,.3,.12,18,0,360);for(let i=0;i<6;i++){const q=i*1.0472;m.arch(e,u+Math.cos(q)*r*.62,y+Math.sin(q)*r*.62,y+Math.sin(q)*r*.62,r*.27,.08,-.3,8,0,360)}m.arch(e,u,y,y,r*.24,.08,-.3,8,0,360)})}
    loose(TRIM,PLAIN,()=>{for(const f of [e,w]){k.beam(spot(f,-.3,-.35,EAVE),spot(f,L/2,-.35,TOP+.25),1,.35);k.beam(spot(f,L/2,-.35,TOP+.25),spot(f,L+.3,-.35,EAVE),1,.35)}})
    const [x,,z]=spot(e,L/2,-.3,0);pinnacle(x,TOP+.2,z,2.6,.3);lines(e,[[1.1,.16,.12],[4.9,.25,.2],[-.6,.2,.15]]);k.using({ink:'#d5cbb8',kind:RUBBLE,loose:true},()=>block(e,0,L,-9,-1.5,.15,-.1,.5))
    for(const [u,top] of [[.5,10.8],[10.35,10.8],[L-.5,10.8]]){m.buttress(e,u,1.1,-9,4.9,{out:1.3,low:1.5,cap:.9});m.buttress(e,u,1,4.9,top,{out:.85,low:.9,cap:1.1})}
    for(let i=0;i<5;i++)m.buttress(n,1+i*7,1.2,-9,8.5,{out:1.4,low:2.6,cap:1.6});m.buttress(s,.8,1.4,-1,7.6,{out:.9,low:1.6,cap:1})
    t.sheet(A(a-.2,b-.4,EAVE-.2),A(c-.5,b-.4,EAVE-.2),A(c-.5,mid,TOP),A(a+.6,mid,TOP));t.sheet(A(a-.2,d+.4,EAVE-.2),A(c-.5,d+.4,EAVE-.2),A(c-.5,mid,TOP),A(a+.6,mid,TOP));loose(LEAD,PLAIN,()=>k.beam(A(a,mid,TOP+.05),A(c-.6,mid,TOP+.05),.35,.25));lines(n,[[EAVE-.4,.35,.3]]);lines(s,[[EAVE-.4,.35,.3]])
    // The round foot of an old tower between the hall and the loggias.
    const [p,q]=P(3.4,-2.2);k.using({ink:'#c9c0b0',kind:RUBBLE},()=>k.solid(round(p,q,4.6,24),-9,7.4,{top:['#a8a294',CLOTH]}))
  })
  function ringOf(u,y,r){return Array.from({length:18},(_,i)=>[u+Math.cos(i/18*6.2832)*r,y+Math.sin(i/18*6.2832)*r])}
}

/** The wing of Gaston d'Orléans by François Mansart. */
function gaston(k,m,o,t){
  const {P,F,box,ring}=Q.G,{cross,lines,spot}=o,{loose,block}=m,{dentils,pav}=t,A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** One front in three orders. wins: places of the windows; pil: pilasters; niches; low: windows below; top: its eaves. */
  function front(f,{wins=[],pil=[],niches=[],low=[3.5,2.8],top=19.4,lowKind='rect',wide=1.6,from=0,to=f.long,base=true,skip=[]}){
    const high=top>20,up=high?[15.7,2.9]:[15.1,2.3],open=[],g={rim:0,post:.1,cross:[.5],panes:5,sill:false,ink:'#e4e3dc'}
    const hood=(u,y,h)=>loose(TRIM,PLAIN,()=>{const w=wide/2;block(f,u-w-.55,u+w+.55,y+h+.72,y+h+.92,.34,-.1,.18);block(f,u-w-.2,u+w+.2,y+h+.02,y+h+.2,.1);for(const s of [-1,1]){block(f,u+s*(w+.32)-.12,u+s*(w+.32)+.12,y+h-.15,y+h+.72,.26,-.1,.08);block(f,u+s*(w+.1)-.09,u+s*(w+.1)+.09,y,y+h+.1,.09)}block(f,u-.45,u+.45,y+h+.3,y+h+.58,.08);block(f,u-w-.2,u+w+.2,y-.22,y-.04,.12)})
    wins.forEach((u,i)=>{if(!skip.includes(i))open.push(...cross(f,u,low[0],lowKind==='round'?1.3:wide*.92,low[1],{...g,kind:lowKind,panes:4}));open.push(...cross(f,u,9,wide,3.35,g),...cross(f,u,up[0],wide*.94,up[1],{...g,panes:4}));hood(u,9,3.35);hood(u,up[0],up[1])})
    for(const u of niches)for(const [y,h] of [[9.2,3],[15.1,2.6]]){open.push([f.at(u),y,'round',1.15,h,.55,'stone']);loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h-.58,.58,.16,.07,8);block(f,u-.75,u+.75,y+h-.72,y+h-.58,.12);block(f,u-.6,u+.6,y+h+.35,y+h+.75,.08)})}
    loose(TRIM,PLAIN,()=>{for(const u of pil)for(const [a,b] of [[8.65,13.45],[15,top-1.25]]){block(f,u-.42,u+.42,a,a+.35,.24);block(f,u-.33,u+.33,a+.35,b-.4,.15);if(a<10){block(f,u-.45,u+.45,b-.36,b-.1,.24);for(const s of [-1,1])m.arch(f,u+s*.3,b-.22,b-.22,.08,.08,.27,5,0,360)}else{block(f,u-.36,u+.36,b-.55,b-.3,.24);block(f,u-.46,u+.46,b-.3,b-.1,.32)}block(f,u-.5,u+.5,b-.1,b,.3)}})
    lines(f,[...base?[[7.4,.2,.14],[8.3,.35,.3]]:[],[13.45,.2,.18],[13.75,.25,.12],[14.4,.2,.32],[14.6,.24,.5],[top-1.25,.18,.18],[top-.45,.2,.45],[top-.25,.28,.7]],{from,to});dentils(f.part(from,to),top-.68,.8,.2,.36);if(high)dentils(f.part(from,to),14.2,.8,.18,.3)
    return open
  }
  k.using({...story(['Wing of Gaston d’Orléans','Flügel Gastons d’Orléans'],['The brother of Louis XIII had François Mansart begin a whole new castle in 1635. When the king had a son in 1638, Gaston was no longer the heir. Work stopped, and the wing was left unfinished.','Der Bruder Ludwigs XIII. ließ François Mansart 1635 ein ganz neues Schloss beginnen. Als der König 1638 einen Sohn bekam, war Gaston nicht mehr der Erbe. Der Bau hörte auf, der Flügel blieb unvollendet.']),ink:WHITE},()=>{
    // The court front with its middle part, left and right the returns.
    const c=F(41.2,0,5,0),u=x=>41.2-x,mid=F(31.7,-1.2,14.9,-1.2),mo=front(mid,{wins:[3.3,8.4,13.4],pil:[.45,1.3,5.6,6.4,10.4,11.2,15.4,16.3],top:21.1,skip:[1]})
    const wo=front(c,{wins:[38.6,33.8,12.6,7.7].map(u),pil:[40.5,36.6,35.8,32.4,14.2,10.6,9.8,5.8].map(u),top:19.4,skip:[]})
    // Middle: columns in pairs beside the door, a gable with figures, the arms and the bust of Gaston.
    mo.push([mid.at(8.4),2,'round',1.9,4.1,.6,'door']);loose(TRIM,PLAIN,()=>{m.arch(mid,8.4,2,5.15,.95,.3,.14,12);for(const s of [-1,1])for(const q of [2.05,2.95]){for(const [y0,y1,r] of [[2,7.3,.36],[8.6,13.4,.33]]){const [x,z]=mid.at(8.4+s*q,.75);k.column(x,z,r,y0,y1,{n:12})}}block(mid,5,11.8,7.3,8.6,1.25,-.1,1.05);block(mid,5,11.8,13.4,14.3,1.2,-.1,1.05);block(mid,4.7,12.1,14.3,14.7,1.5,-.1,1.2)
      for(const s of [-1,1])k.beam(spot(mid,8.4+s*3.75,.7,14.8),spot(mid,8.4,.7,16.4),1.6,.35);block(mid,7,9.8,14.7,15.3,.9);block(mid,7.7,9.1,15.3,15.8,.9);m.arch(mid,8.4,21.2,21.2,1.95,.35,.55,18);for(const [r,o_] of [[1.5,.5],[.9,.62]])m.arch(mid,8.4,21.75,21.75,r*.62,.3,o_,14,0,360);block(mid,6.3,10.5,20.1,21.3,.42);for(const s of [-1,1]){block(mid,8.4+s*2.9-.75,8.4+s*2.9+.75,21.1,22,.4,-.3,.5);block(mid,8.4+s*2.6-.4,8.4+s*2.6+.4,22,22.7,.4,-.2)}const [x,z]=mid.at(8.4,.1);k.cone(x,z,.45,.3,23.3,23.7,8);k.cone(x,z,.3,.6,23.7,24.3,8);k.cone(x,z,.6,.2,24.3,24.7,8);k.cone(x,z,.2,.3,24.65,25,8);k.cone(x,z,.3,.12,25,25.4,8)})
    loose(WHITE,PLAIN,()=>k.polygon(Array.from({length:19},(_,i)=>spot(mid,8.4+Math.cos(i/18*Math.PI)*1.95,.3,21.2+Math.sin(i/18*Math.PI)*1.95))))
    for(const s of [-1,1]){const [x,y,z]=spot(mid,8.4+s*2.4,.9,15.5);m.figure(x,y,z,1.7,{ink:'#d9d0bd',turn:mid.turn+90});const [a,b,d]=spot(mid,8.4+s*1.6,.9,15.8);m.figure(a,b,d,1.5,{ink:'#d9d0bd',turn:mid.turn+90,arm:true})}
    k.solid(ring([[14.9,-1.2],[31.7,-1.2],[31.7,6],[14.9,6]]),-1,21,{openings:mo})
    // The garden front of the main part.
    const g=F(5,14.4,52,14.4),gm=F(20,15.6,38,15.6),go=front(g,{wins:[2.6,7.4,12.2,35.8,40.6,44.8],pil:[.6,4.6,5.4,9.4,10.2,14.4,33.6,37.8,38.6,42.6,43.3,46.4],low:[4.9,2.4],lowKind:'round',top:19.4}),gmo=front(gm,{wins:[2.6,6.8,11.2,15.4],pil:[.5,4.6,8.6,9.4,13.4,17.5],low:[4.9,2.4],lowKind:'round',top:19.4})
    k.solid(box(4,0,53,14.4),-1,19.3,{openings:[...wo,...go]});k.solid(box(20,10,38,15.6),0,19.29,{openings:gmo})
    pav(box(-2,-.1,54,14.5),19.4,30,5.9);pav(box(20,6,38,15.7),19.4,29.9,4.8);pav(box(14.9,-1.3,31.7,9),21.1,31,5)
    // Pavilion to the town and the garden, in the west.
    const nw=F(-17,8,-17,27),sw=F(-17,27,5,27),n2=F(5,27,5,14.4),n3=F(-5,8,-17,8),H=21.1,p1=front(nw,{wins:[3.4,9.4,15.4],pil:[.5,1.4,6,6.8,12,12.8,17.6,18.5],low:[4.2,2.2],top:H}),cp=F(-10.6,27.7,-1.4,27.7)
    const p2=front(sw,{wins:[3.3,18.7],pil:[.5,1.4,5.4,16.6,20.6,21.5],low:[4.2,2.2],top:H}),p2m=front(cp,{wins:[4.6],pil:[.6,1.5,7.7,8.6],low:[4.2,2.2],top:H})
    k.solid(box(-17,8,5,27),-9,H,{openings:[...p1,...p2,...front(n2,{wins:[3,8.6],pil:[.5,5.4,6.2,11.4],low:[4.9,2.2],top:H}),...front(n3,{wins:[6],pil:[2.5,9.4,11.4],low:[4.2,2.2],top:H})]});k.solid(box(-10.6,20,-1.4,27.7),0,H-.01,{openings:p2m});pav(box(-17,8,5,27),H,32,8.2);block_(nw,3);block_(sw,3)
    m.gable(cp,H,H+2.5,{thick:.8,cope:TRIM,copeWide:.4});pav(box(-10.6,20,-1.4,27.8),H,H+2.2,2.2,{over:.1});loose('#ddd3bf',PLAIN,()=>block(cp,3.3,5.9,H+.4,H+1.3,.2));lines(nw,[[-.4,.2,.2],[1.2,.2,.14]]);lines(sw,[[1.2,.2,.14]])
    // Pavilion between the court and the south-east, and the one behind it above the town.
    const e=F(68.3,-12,41.2,-12),r=F(41.2,-12,41.2,0),se=F(68.3,10,68.3,-12),q1=front(r,{wins:[3.6,8.4],pil:[.5,1.4,5.6,6.4,10.6],top:19.4}),q2=front(se,{wins:[2.6,9,13.3,19.6],pil:[.5,4.7,7,11.2,15.5,17.6,21.5],niches:[5.85,16.5],low:[4.9,2.3],lowKind:'round',top:19.4}),q3=front(e,{wins:[4,10],niches:[23.8],pil:[.5,7,13,20.6,21.5,26,26.7],top:19.4,low:[3.5,2.6]})
    k.solid(box(41.2,-12,68.3,14),-2,19.3,{openings:[...q1,...q2,...q3]});pav(box(41.2,-12,68.3,13),19.4,30,6.6)
    const S=[52,10,74.9,25.6],s1=F(S[0],S[3],S[2],S[3]),s2=F(S[2],S[3],S[2],S[1]),s3=F(S[0],14.4,S[0],S[3]),sm=F(58.6,26.3,68.2,26.3),wide={low:[4.4,2],top:H}
    k.solid(box(...S),-15,H,{openings:[...front(s1,{wins:[3.4,19.4],pil:[.5,1.4,5.6,17.2,21.4,22.3],...wide}),...front(s2,{wins:[4.4,11],pil:[.5,1.4,7.3,8.1,14.2,15.1],...wide}),...front(s3,{wins:[5.6],pil:[1,2,9.6,10.5],...wide})]});k.solid(box(58.6,20,68.2,26.3),-15,H-.01,{openings:front(sm,{wins:[4.8],pil:[.6,1.5,8.1,9],...wide})});pav(box(...S),H,32,7.3);m.gable(sm,H,H+2.5,{thick:.8,cope:TRIM,copeWide:.4});pav(box(58.6,20,68.2,26.4),H,H+2.2,2.2,{over:.1})
    for(const f of [s1,s2,s3])block_(f,3)
    // The return beside the wing of Francis I.
    const R=Q.F,rf=R.F(12.6,11.7,22.4,11.7);k.solid(R.box(8,0,22.4,11.7),-1,19.35,{openings:front(rf,{wins:[2.6,6.4],pil:[.5,4.5,8.6,9.4],top:19.4})});pav(R.box(8,-1,22.4,11.8),19.4,29.6,5.8)
    // Chimneys and small windows in the slate.
    for(const [a,b,h] of [[49,4,33],[59,-7,32.4],[-11,13,34],[-7.4,18,33.4],[9,8,31.6],[61,11,33.4],[39,8,31]])o.stack(...P(a,b),141,28,h,{style:'plain',l:1.7,w:1,hat:false})
    for(const a of [8,10.6,36,38.6,17.8,28.6]){const n=a>14&&a<32,[x,z]=P(a,n?.9:2.6);m.dormer(x,z,51-0+0-0===51?141-90:0,n?25.4:24.6,{w:.8,h:.7,deep:1.6,ink:'#6b7078'})}
    // Curved porticoes on columns in the corners of the court.
    const arcs=[[[15.6,-.4],[15.4,-1.9],[13.4,-2.4],[11.2,-3.4],[9.4,-5],[8.2,-7],[7.6,-9.4],[7.6,-11.6]],[[31,-.4],[31.2,-1.9],[33.2,-2.4],[35.4,-3.4],[37.2,-5],[38.4,-7],[39,-9.4],[39.2,-11.8]]]
    arcs.forEach((list,i)=>{const x=i?41.3:2.6,body=ring([...list,[x,-11.8],[x,.2]]);k.solid(body,7,7.75);k.using({ink:TRIM},()=>{k.solid(ring([...list.map(([a,b],j)=>[a+(i?-.35:.35)*(j>1?.8:.2),b-(j>0?.35:0)]),[x,-12.1],[x,.2]]),7.75,8.25,{top:['#a9a69c',CLOTH]})});k.using({ink:'#d9d0bf'},()=>k.solid(ring([...list.map(([a,b],j)=>[a+(i?-1:1)*(j>1?.8:.2),b-(j>0?.8:0)]),[x,-12.4],[x,.2]]),-.5,1.9))
      loose(TRIM,PLAIN,()=>{for(const [a,b] of [[1,2],[3,3.35],[4.55,4.9],[6.6,7]].map(([p,q])=>[p,q]))for(const s of [a,b]){const j=Math.min(list.length-2,Math.floor(s)),w=s-j,[p,q]=[0,1].map(n=>list[j][n]+(list[j+1][n]-list[j][n])*w),[cx,cz]=P(p+(i?.45:-.45),q+.55);k.column(cx,cz,.36,1.9,7,{n:12})}})})
    k.stairs([...mid.at(8.4,4.2),1],[...mid.at(8.4,1.3),1.9],7);k.solid(box(18,-3,28.6,-1),0,1.9)
  })
  function block_(f){loose('#cfc6b5',PLAIN,()=>block(f,0,f.long,-15,1,.08,-.1,.7))}
}

/** The gallery and the chapel of Saint-Calais. */
function chapel(k,m,o,t){
  const {P,F,box,bear}=Q.C,{lines,spot,pinnacle}=o,{loose,block}=m,A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  k.using(story(['Gallery of Charles d’Orléans','Galerie Karls von Orléans'],['A gallery of brick over low arches, named after the poet and father of Louis XII. After 25 years as a prisoner in England he made Blois his favourite home from 1441.','Eine Galerie aus Backstein über flachen Bögen, benannt nach dem Dichter und Vater Ludwigs XII. Nach 25 Jahren Gefangenschaft in England war Blois ab 1441 sein liebster Wohnsitz.']),()=>{
    const f=F(18.6,0,0,0),w=F(0,0,0,4.8),L=f.long,e=(L-1.2)/6,open=[],us=[4.2,9.6,15.3]
    for(let i=0;i<6;i++){const u=.7+(i+.5)*e;open.push([f.at(u),.8,'round',e-.75,4.5,2.4,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,3.6,5.3-(e-.75)/2,(e-.75)/2,.24,.1,10))}
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=6;i++){const [x,z]=f.at(.7+i*e,0);k.cone(x,z,.6,.52,.6,1.5,8);k.cone(x,z,.42,.38,1.5,3.5,8);k.cone(x,z,.38,.55,3.4,3.75,8)}block(f,0,L,5.4,6.2,.05)})
    for(const u of us)open.push(...t.framed(f,u,7.4,1.8,2.7));open.push([w.at(2.4),.8,'round',2.6,4.4,2,'stone'],...t.framed(w,2.4,7.4,1.2,2.6))
    k.using({ink:REDS,kind:BRICK},()=>{k.solid(box(0,0,18.6,4.8),-1,6.4,{openings:open});k.solid(box(0,0,18.6,4.8),6.35,10.8,{openings:open})});lines(f,[[6.2,.25,.25],[7,.16,.12],[10.5,.3,.35]]);lines(w,[[6.2,.25,.25],[10.5,.3,.2]])
    t.sheet(A(-.1,-.4,10.7),A(18.6,-.4,10.7),A(18.6,4.9,13.4),A(-.1,4.9,13.4));k.using({ink:REDS,kind:BRICK},()=>k.plate(w.frame(2.4,-.25),[[-2.4,10.7],[2.4,10.7],[2.4,13.2],[-2.4,10.85]],[],.5));loose(TRIM,PLAIN,()=>k.beam(spot(w,0,-.2,10.9),spot(w,4.8,-.2,13.4),.6,.2))
    // Dormers with stepped gables.
    for(const u of us){const d=f.part(u-1.1,u+1.1,.02);k.using({ink:REDS,kind:BRICK},()=>k.solid([d.at(.15),d.at(2.05),d.at(2.05,-3),d.at(.15,-3)],10.6,11.9));loose('#4a3b36',PLAIN,()=>block(d,1,1.2,11.2,12.1,.04));m.steps(d,11,13.8,{n:4,thick:.4,ink:TRIM});loose(TRIM,PLAIN,()=>{for(const [a,b,y] of [[.05,.5,11.1],[1.7,2.15,11.1],[.3,.75,11.9],[1.45,1.9,11.9]])block(d,a,b,y,y+.75,.17)});t.sheet(spot(d,0,-.1,11.8),spot(d,1.1,-.1,12.9),spot(d,1.1,-4.4,12.9),spot(d,0,-2.6,11.8));t.sheet(spot(d,2.2,-.1,11.8),spot(d,1.1,-.1,12.9),spot(d,1.1,-4.4,12.9),spot(d,2.2,-2.6,11.8))}
  })
  k.using({...story(['Chapel of Saint-Calais','Kapelle Saint-Calais'],['Consecrated in 1508 as the private chapel of the kings. The nave was pulled down in the 17th century; what stands is the choir, restored in the 19th century and again after the bombs of 1944.','1508 als Hauskapelle der Könige geweiht. Das Langhaus wurde im 17. Jahrhundert abgerissen; geblieben ist der Chor, restauriert im 19. Jahrhundert und wieder nach den Bomben von 1944.']),ink:WHITE},()=>{
    const [v0,v1,mv]=[4.8,14.2,9.5],w=F(-.3,v0,-.3,v1),L=w.long,c=L/2,EAVE=13.1,TOP=19.6,poly=[[-.3,v0],[12,v0],[15,7.4],[15,11.6],[12,v1],[-.3,v1]],R=Q.C.ring(poly),open=[]
    // The great window under a crocketed arch, the door below it.
    open.push([w.at(c),4.6,'point',4,8.2,.6,'pane'],[w.at(c),1.1,'rect',1.5,2.4,.5,'door'])
    k.solid(R,-1,EAVE,{openings:[...open,...facesOf([...R].reverse()).filter(f=>f.long>3).flatMap(f=>f.long>8?[3,9]:[f.long/2]).flatMap((u,i)=>[])]})
    loose(TRIM,PLAIN,()=>{
      for(let i=-1.5;i<=1.5;i+=1)block(w,c+i-.07,c+i+.07,4.6,9.6-Math.abs(i)*.2,-.2,-.5);for(let i=-1.5;i<=1.5;i+=1)m.arch(w,c+i,9.6,9.6,.42,.08,-.2,7);for(const [a,y,r] of [[-.75,10.4,.5],[.75,10.4,.5],[0,11.4,.5]])m.arch(w,c+a,y,y,r,.09,-.2,10,0,360);block(w,c-2,c+2,7,7.12,-.3,-.5)
      const p=(a,y)=>spot(w,c+a,.12,y);let last=null;for(let i=0;i<=10;i++){const s=i/10,x=2.25*(1-s**2.1),y=9.3+s*4.4,q=[x,y];if(last)for(const e of [-1,1])k.beam(p(e*last[0],last[1]),p(e*q[0],q[1]),.34,.26);last=q}for(const e of [-1,1])block(w,c+e*2.2-.17,c+e*2.2+.17,4.5,9.4,.26)
      block(w,c-.95,c+.95,3.5,3.8,.25);for(const e of [-1,1])k.beam(p(e*1,3.8),p(0,5.4),.25,.2)
    })
    pinnacle(...spot(w,c,.1,13.5),1.6,.2);pinnacle(...spot(w,c,.1,5.3),1.2,.13)
    k.plate(w.frame(c,-.35),[[-c,EAVE-.1],[c,EAVE-.1],[0,TOP+.3]],[Array.from({length:16},(_,i)=>[Math.cos(i/16*6.2832)*.85,15.9+Math.sin(i/16*6.2832)*.85])],.7);loose('#363e45',GLASS,()=>k.polygon(Array.from({length:16},(_,i)=>spot(w,c+Math.cos(i/16*6.2832)*.85,-.4,15.9+Math.sin(i/16*6.2832)*.85))));loose(TRIM,PLAIN,()=>{m.arch(w,c,15.9,15.9,.85,.28,.12,16,0,360);k.beam(spot(w,0,-.3,EAVE),spot(w,c,-.3,TOP+.5),.9,.25);k.beam(spot(w,c,-.3,TOP+.5),spot(w,L,-.3,EAVE),.9,.25);const [x,,z]=spot(w,c,-.3,0);k.cone(x,z,.25,.18,TOP+.4,TOP+1.2,6);k.cone(x,z,.2,.42,TOP+1.2,TOP+1.5,6);k.cone(x,z,.16,.1,TOP+1.5,TOP+2.4,6);k.beam(spot(w,c-.55,-.3,TOP+1.9),spot(w,c+.55,-.3,TOP+1.9),.26,.26)})
    for(const u of [.45,2.15,L-2.15,L-.45]){m.buttress(w,u,.95,-1,7.2,{out:1.35,low:1.45,cap:.6});m.buttress(w,u,.9,7.2,12,{out:1,low:1.05,cap:1.3})}for(const u of [.4,L-.4])pinnacle(...spot(w,u,.1,EAVE),1.9,.28)
    for(const f of facesOf([...R].reverse())){if(f===0)continue;const [x,z]=f.at(f.long/2);if(Math.abs(x-w.at(c)[0])<.4)continue;const vis=f.long<9||f.at(0)[1]>z;for(const u of f.long>9?[2.6,6.6,10.4]:[f.long/2]){const q=[[u,9]];loose(TRIM,PLAIN,()=>{m.arch(f,u,6.5,11,.8,.22,.12,8);block(f,u-.06,u+.06,6.5,11.7,.06)});loose('#3f474d',GLASS,()=>block(f,u-.8,u+.8,6.5,11.3,.03,-.05))}for(const u of f.long>9?[.3,4.6,8.5]:[.1])m.buttress(f,u,.8,-1,11.6,{out:1.1,low:1.4,cap:1.2});lines(f,[[5.6,.2,.15],[EAVE-.35,.35,.35]])}
    // Roof, crest and the spire of lead and gold.
    const a=A(-.1,mv,TOP),b=A(9.6,mv,TOP),q=(u,v)=>A(u,v,EAVE-.1);t.sheet(q(-.1,v0-.4),q(12,v0-.4),b,a);t.sheet(q(-.1,v1+.4),q(12,v1+.4),b,a);t.sheet(q(12,v0-.4),q(15.4,7.2),b);t.sheet(q(15.4,7.2),q(15.4,11.8),b);t.sheet(q(12,v1+.4),q(15.4,11.8),b)
    loose('#5b5f66',IRON,()=>{k.beam(a,b,.3,.24);k.beam([a[0],TOP+.75,a[2]],[b[0],TOP+.75,b[2]],.05);for(let i=0;i<=26;i++){const g=a.map((v,j)=>v+(b[j]-v)*i/26);k.beam([g[0],TOP,g[2]],[g[0],TOP+.95,g[2]],.05)}})
    const [x,,z]=A(3.6,mv,0),B=bear(0),r8=r=>round(x,z,r,8,B+22.5),pt=(i,r)=>{const g=(B+22.5+i*45)/57.2958;return [x+Math.sin(g)*r,z-Math.cos(g)*r]}
    k.using({ink:LEAD,kind:PLAIN},()=>{k.solid(r8(1.1),17.6,20.6);k.solid(r8(1.2),20.6,20.8);k.solid(r8(1.05),23.2,23.6);k.cone(x,z,.95,.28,23.6,30,8);k.cone(x,z,.24,.05,30.2,32.6,8)})
    loose('#939ca4',PLAIN,()=>{k.cone(x,z,.2,.2,20.8,23.3,6);for(let i=0;i<8;i++){const [c1,d1]=pt(i,1);k.beam([c1,20.8,d1],[c1,23.3,d1],.16);pinnacle(...[pt(i,1.12)[0],23.2,pt(i,1.12)[1]],2,.1,'#939ca4');const [e1,g1]=pt(i,.97),[e2,g2]=pt(i,.3);k.beam([e1,23.6,g1],[e2,30,g2],.1)}})
    loose('#d6b65a',PLAIN,()=>{k.cone(x,z,.36,.5,29.9,30.3,8);k.cone(x,z,.1,.1,32.3,32.5,6);for(let j=1;j<7;j++)for(let i=0;i<8;i++){const h=j/7,[c1,d1]=pt(i,.97+(.3-.97)*h);k.cone(c1,d1,.02,.09,23.6+6.4*h,23.75+6.4*h,4)}});loose('#5c6570',IRON,()=>{k.beam([x,32.4,z],[x,34.2,z],.07);k.beam([x-.45,33.3,z],[x+.45,33.3,z],.06);k.beam([x-.25,34.3,z],[x+.25,34.4,z],.07,.3)})
  })
}

/** The court, the walls of the terraces and the tower of Foix. */
function yard(k,m,o,t){
  const {loose,block}=m,{F}=Q.F
  k.using({ink:'#a59a83',kind:PAVING,loose:true},()=>k.lid(COURT,1.05))
  // The low fence before the wing of Francis I.
  loose('#8c8274',PLAIN,()=>{const f=F(23.5,18.6,47,16.2);for(let i=0;i<=12;i++)block(f,i*f.long/12-.06,i*f.long/12+.06,1,2,.06,-.06);for(const y of [1.4,1.8])block(f,0,f.long,y,y+.1,.04,-.02)})
  // Walls below the terraces.
  k.using({ink:'#cbc2b1',kind:RUBBLE},()=>{
    const wall=(p,y,low)=>{for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,d]=p[i+1],l=Math.hypot(c-a,d-b),n=[-(d-b)/l*.5,(c-a)/l*.5];k.solid([[a,b],[c,d],[c-n[0],d-n[1]],[a-n[0],b-n[1]]],low,y,{out:0});loose('#ddd5c5',PLAIN,()=>k.solid([[a+n[0]*.3,b+n[1]*.3],[c+n[0]*.3,d+n[1]*.3],[c-n[0]*1.3,d-n[1]*1.3],[a-n[0]*1.3,b-n[1]*1.3]],y,y+.18))}}
    wall([[-57,12],[-65.5,20],[-67.5,37.5],[-60,38.8],[-56,36.8],[-40,43],[-16.6,57.4]],4.6,-9);wall([[7,71],[17,78],[25,81]],5,-14)
  })
  k.using(story(['Tower of Foix','Turm von Foix'],['A tower of the 13th century from the old fortress. An observatory for the stars was set on top in the 17th century.','Ein Turm des 13. Jahrhunderts aus der alten Burg. Im 17. Jahrhundert kam eine Sternwarte obenauf.']),()=>{
    const [x,z]=[30,69.5];k.using({ink:'#d5ccba',kind:RUBBLE},()=>k.solid(drum(x,z,4.2,[[150,1.4],[250,1.4]],28),-14,12,{openings:[150,250].flatMap(b=>[5.4,9].map(y=>[side(x,z,4.2,b,1.4).at(.7),y,'rect',.8,1.3,.5,'dark'])),top:['#a8a294',CLOTH]}))
    loose(TRIM,PLAIN,()=>{k.cone(x,z,4.25,4.55,11.6,12.05,28);for(const f of facesOf(round(x,z,4.4,14)))block(f,0,f.long,12,12.9,0,-.3)});const g=frame(x,z,62);k.using({ink:WHITE,kind:ASHLAR},()=>k.box(g,4.4,4,12,15.2,{openings:[[62,12.9,'rect',1,1.5,.3,'pane'],[152,12.9,'rect',1,1.5,.3,'pane'],[242,12.9,'rect',1,1.5,.3,'pane']]}));const c=rect(g,4.4,4);o.hip(c,[x,z],[x,z],15.2,18.4,{over:.3})
  })
}

export const castle=surveyed({
  id:'blois',name:['Royal Château of Blois','Königliches Schloss Blois'],place:['France','Frankreich'],spot:[1.33081,47.58566],zero:94.5,survey:170,office:'fr',park:110,reach:150,woods:[100,.3],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([[[-72,4],[-2,-56],[32,-64],[62,6],[36,12],[14,36],[20,46],[6,72],[-10,78],[-70,42]]]),
  level:[[COURT,1]],
  look:{loose:true,wall:['#d9ceb6',6],trim:'#e6dfcf',eaves:0,windows:{wide:1,high:1.6,every:5.6,story:3.7,sill:false},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines of the wings and the heights of their roofs. Fronts, dormers, chimneys, towers and the two stairs are drawn by hand after photographs, to about half a metre. Estimated are the garden front of Gaston’s wing between its pavilions, the south end of the wing of Louis XII, the north side of the hall, the back of the chapel and the tower of Foix; the great stair tower of Louis XII was behind scaffolding when the laser passed, so its height follows photographs. Carved ornament is simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse der Flügel und die Höhen ihrer Dächer. Fronten, Gauben, Kamine, Türme und die beiden Treppen sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Gartenfront von Gastons Flügel zwischen den Pavillons, das Südende des Flügels Ludwigs XII., die Nordseite des Saals, die Rückseite der Kapelle und der Turm von Foix; der große Treppenturm Ludwigs XII. war bei der Vermessung eingerüstet, seine Höhe folgt daher Fotografien. Der Bauschmuck ist vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The four wings after the restoration that began under Félix Duban in 1845.','Die vier Flügel nach der Restaurierung, die 1845 unter Félix Duban begann.']]],
  home:[[-4,12,-8],312,20,170],cover:[[-2,10,-6],62,34,165],
  sights:[[['Front of the loggias','Loggienfront'],[-24,8,-28],333,19,92],[['Square with the rider','Platz mit dem Reiter'],[44,9,-18],66,8,75],[['Great stair','Große Treppe'],[-12,12,-12],122,8,40],[['Court of Louis XII','Hof Ludwigs XII.'],[34,11,-12],234,10,58],[['Wing of Gaston','Flügel Gastons'],[-16,11,22],52,7,62],[['Chapel','Kapelle'],[24,13,14],288,12,40],[['From above','Von oben'],[-4,0,0],62,62,240]],
  story:[['Four ages stand around one court. The counts of Blois left their hall of 1214. Louis XII, born here in 1462, came back as king in 1498 and built in brick and stone. Francis I followed in 1515 with his open stair, and Gaston d’Orléans in 1635 with the cool columns of Mansart. Gaston meant to replace everything; because work stopped in 1638, all the rest is still there.','Vier Zeitalter stehen um einen Hof. Von den Grafen von Blois blieb der Saal von 1214. Ludwig XII., 1462 hier geboren, kehrte 1498 als König zurück und baute in Backstein und Haustein. 1515 folgte Franz I. mit seiner offenen Treppe, 1635 Gaston d’Orléans mit den kühlen Säulen Mansarts. Gaston wollte alles ersetzen; weil der Bau 1638 aufhörte, steht das Übrige noch.'],
    ['On 23 December 1588, while the Estates General met in the hall, the guards of Henry III killed the Duke of Guise in the castle. In 1845 Blois was the first monument outside Paris that the French state restored.','Am 23. Dezember 1588, während im Saal die Generalstände tagten, töteten die Wachen Heinrichs III. im Schloss den Herzog von Guise. 1845 war Blois das erste Denkmal außerhalb von Paris, das der französische Staat restaurieren ließ.']],
  sources:[['Château royal de Blois: the four styles','https://www.chateaudeblois.fr/2105-les-4-styles.htm'],['Château royal de Blois: the outside','https://www.chateaudeblois.fr/2117-les-exterieurs.htm'],['Château royal de Blois: presentation','https://press.iftm.fr/wp-content/uploads/2025/07/80bdecd21b87459e294054575d56a048.pdf']]
})
