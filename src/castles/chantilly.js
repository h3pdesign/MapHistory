import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,SLATE,WATER,within} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 is the great court; the lake lies 7 m lower, the court of the
// Small Château 5 m. A runs along the gallery and the Small Château, B along the north range, C along the wing of the gate,
// D along the picture gallery, E along the chapel.
const A=turned(-5,-3,151),B=turned(12,-43,111.8),C=turned(31,5,199),D=turned(12,-43,54.5),E=turned(17.9,36.3,174)
const STONE='#ecdfbf',TRIM='#efe4ca',OLD='#cfc5ab',SLATES='#7a7e7d',DARK='#626a72',LEAD='#8b9499',SAND='#e2d8c1',GRASS='#7d8a55',BRONZE='#39423f',WET=-7
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-66,-30],[-52,-50],[-38,-56],[-20,-58],[56,-42],[60,8],[46,22],[30,62],[16,66],[-20,68],[-58,20]],[[-24,204],[-2,204],[-2,226],[-24,226]],[[22,218],[44,218],[44,242],[22,242]],[[4,203],[24,203],[24,216],[4,216]]]
const LAKE=[[-117,-66],[-70,-86],[-35,-108],[-17,-121],[79,-83],[73,-31],[58.6,9],[57,15],[54,20],[28.7,67],[12,63.5],[-9,79],[-3,95],[-2,110],[-17,155],[-16,175],[-16,190],[-9,208],[-5,230],[0,240],[-20,248],[-50,238],[-70,200],[-105,118],[-112,105],[-155,2],[-148,-22],[-133,-40],[-120,-62]]
const TERRACE=[[73,-30.6],[85,-25],[83,-20],[89.6,-16],[86.6,-7.8],[105,-.2],[108,-9.3],[115,-5.8],[118.5,-12.4],[131,-7.2],[119.5,22],[116.6,27],[118,31],[146,41.5],[143.4,48.5],[121,45.6],[114.5,46],[110.4,50],[99,95],[80.6,88.4],[76.6,81],[76,72],[79,62],[60.5,60],[56.5,68],[51,72.4],[46,74.2],[28.5,67],[54,20],[57,15],[59,8.4]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a turned plan by the side they look to: N to -v, S to +v, E to +u, W to -u. c gives the place along the face. */
const sides=({F})=>({N:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),S:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),E:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),W:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})

function more(k,ground,p,data){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#d8cdb2'}),t=tools(k,m,o)
  land(k,m,o,t);towers(k,m,o,t);north(k,m,o,t);west(k,m,o,t);court(k,m,o,t);gate(k,m,o,t);chapel(k,m,o,t);small(k,m,o,t);terrace(k,m,o,t);void ground;void p;void data
})}

function tools(k,m,o){
  const {loose,block}=m
  const spot=(f,u,out,y)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  /** A pediment above a window: 'tri' or 'arc'. */
  const ped=(f,u,w,y,kind='tri',ink=TRIM)=>loose(ink,PLAIN,()=>{
    block(f,u-w/2,u+w/2,y,y+.18,.24,-.1,.14);const h=w*.27,q=kind==='arc'?6:2,e=i=>{const s=i/q*2-1;return [u+s*w/2,y+.2+(kind==='arc'?h*(1-s*s):h*(1-Math.abs(s)))]}
    for(let i=0;i<q;i++){const [a,b]=e(i),[c,d]=e(i+1);k.beam(spot(f,a,.1,b),spot(f,c,.1,d),.3,.16);const p=[spot(f,a,.03,y+.18),spot(f,c,.03,y+.18),spot(f,c,.03,d),spot(f,a,.03,b)];k.quad(...p)}
  })
  /** A window with a cross of stone in a moulded frame. */
  const win=(f,u,y,w,h,{kind,n=2,cross=[.62],sill=true,rim=.2,deep=.34,panes=3}={})=>{const q=o.cross(f,u,y,w,h,{n,cross,sill,rim,deep,panes,post:.14});if(kind)ped(f,u,w+1,y+h+.42,kind);return q}
  /** A round-arched opening with a ring of stones and a keystone. */
  const bow=(f,u,y,w,h,{rim=.34,back='pane',bars=true,deep=.45,legs=false}={})=>{const s=y+h-w/2;loose(TRIM,PLAIN,()=>{m.arch(f,u,legs?y:s,s,w/2,rim,.12,8);block(f,u-.17,u+.17,y+h-.05,y+h+rim+.12,.2)});if(bars)loose('#b9b5a8',PLAIN,()=>{block(f,u-.04,u+.04,y,y+h,-deep+.09,-deep+.02);for(const q of [.34,.66])block(f,u-w/2,u+w/2,y+h*q-.03,y+h*q+.03,-deep+.09,-deep+.02)});return [[f.at(u),y,'round',w,h,deep,back]]}
  /** Long flat stones with deep joints, as on the foot of the great château. */
  const courses=(f,y0,y1,{e=.92,out=.17,skip=[],from=0,to=f.long}={})=>loose(STONE,PLAIN,()=>{for(let y=y0;y+e<=y1+.05;y+=e){let a=from;for(const [c,w,lo,hi] of [...skip,[to+9,0,-99,99]]){if(y+e<lo||y>hi)continue;const b=Math.min(to,c-w/2);if(b-a>.15)block(f,a,b,y+.17,y+e-.08,out);a=Math.max(a,c+w/2)}}})
  /** A shield in scrolls with a flat cap, on top of dormers. */
  const crest=(f,u,y,h,w=h*.6,out=-.05)=>loose(TRIM,PLAIN,()=>{block(f,u-w*.75,u+w*.75,y,y+h*.18,out+.1,out-.45);block(f,u-w*.5,u+w*.5,y+h*.18,y+h*.8,out,out-.4);block(f,u-w*.28,u+w*.28,y+h*.3,y+h*.7,out+.1);block(f,u-w*.66,u+w*.66,y+h*.8,y+h,out+.14,out-.5);for(const s of [-1,1])k.beam(spot(f,u+s*w*.95,out-.1,y+.05),spot(f,u+s*w*.52,out-.1,y+h*.55),.26,.18)})
  /** A dormer of stone, standing on the wall: u its middle, y its foot, w wide, h high to the cornice. */
  const dorm=(f,u,y,w,h,{kind='tri',light=[w*.56,h*.72],lift=.35,top=1.3,deep=2.6,roof=SLATES,n=2,cross=[.6],out=0,scroll=true}={})=>{
    const g=f.part(u-w/2,u+w/2,out),q=g.at,open=o.cross(g,w/2,y+lift,light[0],light[1],{n,cross,rim:.12,post:.12,deep:.28,panes:3,sill:false})
    k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,y+h,{openings:open});ped(g,w/2,w+.35,y+h-.05,kind);if(top)crest(g,w/2,y+h+w*.2,top)
    o.hip([q(0,-.1),q(0,-deep-1),q(w,-deep-1),q(w,-.1)],q(w/2,-.1),q(w/2,-deep-1),y+h+.1,y+h+w*.3,{over:.04,gables:[1,1],ink:roof,ridge:roof})
    if(scroll)loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(g,w/2+s*(w/2+.42),-.2,y),spot(g,w/2+s*(w/2+.06),-.2,y+h*.5),.3,.26)})
  }
  /** A tall chimney of dressed stone with a panel and a wide cap. */
  const flue=(p,turn,y0,y1,l=2.4,w=1.1)=>{const g=(a,b)=>{const f=frame(p[0],p[1],turn);return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([s,t])=>[f.x+s*f.ux-t*f.uz,f.z+s*f.uz+t*f.ux])};k.solid(g(l/2,w/2),y0,y1-.9);loose(TRIM,PLAIN,()=>{k.solid(g(l/2+.12,w/2+.12),y1-1.35,y1-1.2);k.solid(g(l/2+.2,w/2+.2),y1-.9,y1-.62);k.solid(g(l/2+.38,w/2+.38),y1-.62,y1-.3);k.solid(g(l/2+.1,w/2+.1),y1-.3,y1);for(const f of facesOf(g(l/2,w/2).reverse()))if(f.long>.9){const a=f.long*.18,b=f.long*.82,c=y1-1.7,d=Math.max(y0,y1-5.4);block(f,a,b,c-.12,c,.07);block(f,a,b,d,d+.12,.07);for(const u of [a,b-.12])block(f,u,u+.12,d,c,.07)}});loose('#35332f',PLAIN,()=>k.solid(g(l/2-.25,w/2-.25),y1-.05,y1+.03))}
  /** A balcony on scrolled stones with a balustrade. */
  const balcony=(f,u,y,w,{out=1,iron=false,every=2.2}={})=>{loose(TRIM,PLAIN,()=>{block(f,u-w/2,u+w/2,y-.24,y,out,-.1);block(f,u-w/2,u+w/2,y-.4,y-.24,out-.15,-.1);const n=Math.max(2,Math.round(w/every)+1);for(let i=0;i<n;i++){const a=u-w/2+.25+(w-.5)*i/(n-1);block(f,a-.17,a+.17,y-.9,y-.4,out*.8);block(f,a-.15,a+.15,y-1.4,y-.9,out*.42)}});const g=f.part(u-w/2,u+w/2,out-.2)
    if(iron)loose('#3b3e3d',IRON,()=>{const n=Math.round(w/.42),p=(i,h)=>spot(g,w*i/n,0,y+h);k.beam(p(0,1),p(n,1),.09,.08);k.beam(p(0,.12),p(n,.12),.06);for(let i=0;i<=n;i++)k.beam(p(i,0),p(i,1),i%5?.035:.08);for(let i=0;i<n;i+=1)k.beam(p(i,i%2?.2:.85),p(i+1,i%2?.85:.2),.04)})
    else{m.balustrade(g,0,w,y,{h:.95,step:.36,every:2.4,pier:.28});for(const s of [0,1]){const e=s?face(g.at(w,.05),f.at(u+w/2)):face(f.at(u-w/2),g.at(0,.05));m.balustrade(e,0,e.long,y,{h:.95,step:.36,every:9,pier:.2})}}}
  /** A cornice on small blocks. */
  const cornice=(f,y,{out=.42,teeth=true,from=0,to=f.long}={})=>loose(TRIM,PLAIN,()=>{block(f,from,to,y-.62,y-.45,.12);block(f,from,to,y-.18,y,out,-.1,out*.7);if(teeth){const n=Math.round((to-from)/.62);for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;block(f,u-.13,u+.13,y-.42,y-.18,out*.62)}}else block(f,from,to,y-.42,y-.18,out*.5)})
  /** A flat pilaster with a leafy head. */
  const pil=(f,u,y0,y1,w=.55)=>m.pilaster(f,u,y0,y1,{w,out:.12,step:9})
  /** Flat panel in a moulding. */
  const panel=(f,u,y,w,h)=>loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*w/2-.07,u+s*w/2+.07,y,y+h,.07);block(f,u-w/2,u+w/2,y,y+.14,.07);block(f,u-w/2,u+w/2,y+h-.14,y+h,.07)})
  /** An oval opening with bars, lying down. */
  const eye=(f,u,y,a=.55,b=.36)=>m.oval(f,u,y,a,b)
  /** An urn or a point of stone. */
  const urn=(p,y,h=1.5,ink=TRIM)=>loose(ink,PLAIN,()=>{const [x,z]=p;k.cone(x,z,.3*h/1.5,.22*h/1.5,y,y+h*.2,6);k.cone(x,z,.1*h/1.5,.3*h/1.5,y+h*.2,y+h*.5,7);k.cone(x,z,.3*h/1.5,.12*h/1.5,y+h*.5,y+h*.66,7);k.cone(x,z,.18*h/1.5,.02,y+h*.66,y+h,6)})
  /** An animal of bronze or stone. dir: the way it looks, degrees. */
  const beast=(x,y,z,h,dir,ink=BRONZE,lying=false)=>loose(ink,PLAIN,()=>{const a=dir*Math.PI/180,d=[Math.sin(a),-Math.cos(a)],r=[-d[1],d[0]],p=(f,s,u)=>[x+(d[0]*f+r[0]*s)*h,y+u*h,z+(d[1]*f+r[1]*s)*h],b=lying?.28:.62;k.beam(p(-.55,0,b),p(.4,0,b+.05),.3*h,.34*h);k.beam(p(.35,0,b+.05),p(.62,0,b+.36),.24*h,.28*h);k.beam(p(.55,0,b+.38),p(.92,0,b+.28),.22*h,.2*h);for(const f of [-.45,.32])for(const s of [-.11,.11])k.beam(p(f,s,b-.05),p(f+(lying?.3:.04),s,0),.1*h,.1*h);k.beam(p(-.55,0,b+.08),p(-.85,0,b+.3),.06*h)})
  const stairs=(f,u,w,y0,y1,run)=>{const n=Math.max(2,Math.round((y1-y0)/.17));for(let i=0;i<n;i++)k.solid([f.at(u-w/2,run*(n-i)/n),f.at(u-w/2,-.2),f.at(u+w/2,-.2),f.at(u+w/2,run*(n-i)/n)],y0-.4,y0+(y1-y0)*(i+1)/n)}
  /** Triangles of a roof between corners [[x, z], y]. */
  const slope=(ink,...q)=>k.using({ink,kind:SLATE},()=>o.up(...q.map(([a,y])=>at(a,y))))
  const rod=(p,y,h=4)=>loose('#50565a',IRON,()=>{const [x,z]=p;k.cone(x,z,.3,.12,y-.2,y+.5,7);k.cone(x,z,.07,.2,y+.7,y+.85,7);k.cone(x,z,.2,.06,y+.85,y+1.05,7);k.cone(x,z,.07,.02,y+.4,y+h,5)})
  return {spot,ped,win,bow,courses,crest,dorm,flue,balcony,cornice,pil,panel,eye,urn,beast,stairs,slope,rod}
}

function land(k,m,o,t){
  const {loose,block}=m
  k.using({ink:'#485a4b',kind:WATER,loose:true},()=>{k.lid(grow(LAKE,2.4),WET);k.lid([[72,-34],[96,-24],[93,-19],[73,-28]],WET);k.lid([[111,-15.4],[131.5,-9.8],[131,-6],[112,-10]],WET)})
  k.using({ink:OLD,kind:ASHLAR},()=>{
    // The floors of both courts, and the garden of the aviary in the west.
    k.solid([A.P(-31,-8),A.P(18,-4),[13,31],[24,31],[33,6],[41,-20],[20,-31],[6,-33]],-9,0,{top:['#d9cfb9',PAVING]})
    k.solid(A.box(8,4,45,36),-9,-5,{top:['#d9ccb0',PAVING]});k.solid([A.P(43,8),A.P(43,20),[4.6,47.5],[10.4,45],A.P(43,3)],-9,-4.95,{top:['#d9ccb0',PAVING]})
    const G=[[-62.8,-34.5],[-63.4,-25.5],[-47,9.5],A.P(-3.3,42.3),A.P(-3.3,4),[-19,-30],[-20,-45],[-30,-50],[-37.3,-50.4],[-50.4,-45.6]];k.solid(G,-9,-6.1,{top:[SAND,CLOTH]})
    for(const [a,b] of [[[-62.8,-34.5],[-63.4,-25.5]],[[-63.4,-25.5],[-47,9.5]],[[-47,9.5],A.P(-3.5,42.3)],[[-37.3,-50.4],[-50.4,-45.6]],[[-50.4,-45.6],[-62.8,-34.5]]]){const f=face(a,b),n=within(G,...f.at(f.long/2,.4))?-1:1;loose(TRIM,PLAIN,()=>k.solid([f.at(0,.12*n),f.at(f.long,.12*n),f.at(f.long,-.45*n),f.at(0,-.45*n)],-6.3,-5.85))}
  })
  // Beds edged with box, with cones of yew.
  const bed=(x,z,a,b,turn,rays)=>{const f=frame(x,z,turn),p=(u,v)=>[f.x+u*f.ux-v*f.uz,f.z+u*f.uz+v*f.ux],ring=e=>Array.from({length:16},(_,i)=>{const s=i/16*6.2832+.2,c=Math.cos(s),d=Math.sin(s),q=(Math.abs(c)**3+Math.abs(d)**3)**(-1/3);return p(c*q*(a-e),d*q*(b-e))})
    k.using({ink:'#8f9a66',kind:CLOTH,loose:true},()=>k.lid(ring(.3),-6.02));k.using({ink:'#4f6b38',kind:LEAVES,loose:true},()=>{const r=ring(0);k.band(r,0,k.lengthOf(r),-.55,0,-6.1,-5.6);const q=ring(1.5);k.band(q,0,k.lengthOf(q),-.4,0,-6.1,-5.7);for(let i=0;i<rays;i++){const s=(i+.5)/rays*6.2832;k.beam(at(p(Math.cos(s)*.9,Math.sin(s)*.9),-5.9),at(p(Math.cos(s)*(a-1.7),Math.sin(s)*(b-1.7)),-5.9),.5,.35)}k.cone(x,z,.8,.7,-6.1,-5.6,10)});loose('#466034',LEAVES,()=>{for(const s of [-1,1])k.cone(...p(s*(a-1.1),0),.75,.08,-5.9,-4,9)})}
  bed(-40,-38.4,5.6,3.8,75,0);bed(-53.3,-30.8,5.6,4,30,0);bed(-34.6,-25.8,5,4.7,62,4);bed(-48.2,-18.8,5,4.7,62,4);bed(-28,-12.4,5,4.7,62,4);bed(-41.8,-5.2,5,4.7,62,4)
  loose(TRIM,PLAIN,()=>{const [x,z]=[-38.2,-15.8];k.cone(x,z,1.5,1.5,-6.1,-5.75,14);k.cone(x,z,.3,.2,-5.8,-4.9,8);k.cone(x,z,.3,1,-4.9,-4.6,12);k.cone(x,z,.2,.3,-4.6,-4.1,7)})
  // The narrow bridge to the park and the two islets with their trees.
  {const f=face([-51,-46.5],[-70.4,-85.8]);loose('#a59c88',PLAIN,()=>{k.solid([f.at(0,1),f.at(f.long,1),f.at(f.long,-1),f.at(0,-1)],-6.35,-6.1);for(let u=3;u<f.long;u+=4)k.solid([f.at(u-.25,.9),f.at(u+.25,.9),f.at(u+.25,-.9),f.at(u-.25,-.9)],-9,-6.3)});loose('#5b625c',IRON,()=>{for(const s of [-.95,.95]){k.beam(t.spot(f,0,s,-5),t.spot(f,f.long,s,-5),.07);k.beam(t.spot(f,0,s,-5.55),t.spot(f,f.long,s,-5.55),.04);for(let u=0;u<f.long;u+=2)k.beam(t.spot(f,u,s,-6.1),t.spot(f,u,s,-5),.05)}})}
  for(const [x,z] of [[-93,13],[-20,-82]]){k.using({ink:'#6f6b52',kind:ASHLAR},()=>k.cone(x,z,2.6,2.2,-9,-6.6,12));loose('#5c7340',LEAVES,()=>{k.cone(x,z,2.4,4,-6.6,-4.6,9);k.cone(x,z,4,3.2,-4.6,-2.6,9);k.cone(x,z,3.2,.4,-2.6,-.4,9)})}
  // Low walls of stone along the lawns.
  k.using({ink:OLD,kind:ASHLAR},()=>{const w=[[28.7,67.6],[12,64],[-9,79.4],[-3.4,88],[-2.4,97],[-2.6,110],[-17,155],[-16,175],[-16.4,190],[-13,201],[-8,209],[-6.4,218],[-4.6,226],[-1,232]];for(let i=1;i<w.length-1;i++){const f=face(w[i],w[i+1]);k.solid([f.at(-.1,.3),f.at(f.long+.1,.3),f.at(f.long+.1,-.4),f.at(-.1,-.4)],-9,-3.85)}})
  void block
}

function towers(k,m,o,{win,bow,ped,dorm,balcony,courses,urn}){
  const {loose}=m
  /** A round tower: rusticated foot, tall windows with balconies, an upper drum with dormers and a dome under a lantern. bs: bearings of its windows. */
  function tower([x,z],{bs,low=bs,ups=bs,bal=bs,Y=11.3,r=4.5}){
    const flats=[...new Set([...bs,...low])].map(b=>[b,2.7]),ring=drum(x,z,r,flats,40),open=[]
    const f=b=>side(x,z,r,b,2.7)
    for(const b of low){open.push(...bow(f(b),1.35,-3.7,1.75,3.6))}
    for(const b of bs){open.push(...win(f(b),1.35,3,1.75,5.5,{kind:'arc',cross:[.5,.8],panes:5}));if(bal.includes(b))balcony(f(b),1.35,2.6,3.2,{out:.95,every:2.6});else if(!low.includes(b)){const [a,c]=f(b).at(1.35,.45);loose(TRIM,PLAIN,()=>{m.block(f(b),.45,2.25,-4,-3.7,.8);m.arch(f(b),1.35,-3.6,-1.3,.75,.25,.2,10);ped(f(b),1.35,2,-.2)});loose('#5b6058',PLAIN,()=>{k.cone(a,c,.22,.14,-3.7,-3.3,8);k.cone(a,c,.14,.42,-3.3,-2.3,9);k.cone(a,c,.42,.2,-2.3,-1.7,9);k.cone(a,c,.3,.3,-1.7,-1.55,8)})}urn(f(b).at(1.35,.1),9.1,.9)}
    k.solid(ring,-4.4,Y,{openings:open})
    // The foot in wide stones that step out towards the water.
    k.using({ink:OLD,kind:ASHLAR},()=>k.cone(x,z,r+.95,r+.12,-9,-4.3,40));loose(STONE,PLAIN,()=>{for(let i=0;i<7;i++){const y=-7.7+i*.52,q=r+.98-(y+9)/4.7*.83;k.cone(x,z,q+.16,q+.05,y,y+.36,40,{under:true})}for(let i=0;i<8;i++){const y=-4.1+i*.74;if(low.length&&y>-3.9&&y<.3){for(const b of arcs(low))k.band(b.map(a=>[x+Math.sin(a/57.2958)*(r+.02),z-Math.cos(a/57.2958)*(r+.02)]).reverse(),0,1e3,-.1,.12,y,y+.56,{closed:false})}else k.cone(x,z,r+.12,r+.12,y,y+.5,40)}})
    loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.1,r+.32,1.85,2.15,40);k.cone(x,z,r+.06,r+.14,Y-1.1,Y-.95,40);k.cone(x,z,r+.1,r+.62,Y-.55,Y-.1,40);k.cone(x,z,r+.7,r+.7,Y-.1,Y+.05,40);for(let i=0;i<34;i++){const g=side(x,z,r,i*360/34,.3);m.block(g,0,.3,Y-.62,Y-.25,.5)}})
    o.rail(round(x,z,r+.5,18),Y+.05,{h:1.05,step:.4,every:3})
    const R=r-.15;k.solid(round(x,z,R,40),Y-.1,Y+2.9);loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.05,R+.35,Y+2.55,Y+2.9,40)})
    for(const b of ups){const g=side(x,z,R+.35,b,2.5);dorm(g,1.25,Y,2.5,3.7,{light:[1.35,2.7],lift:.6,deep:2,top:1.7,scroll:false});for(const s of [.1,2.4])urn(g.at(s,-.15),Y+3.8,1.3)}
    const list=[];for(let i=0;i<=8;i++){const a=i/8*1.35;list.push([(R+.3)*Math.cos(a)**.92,Y+2.9+Math.sin(a)*5.35])}o.bell(x,z,list,{n:40});loose(LEAD,PLAIN,()=>{k.cone(x,z,1.75,1.15,Y+7.9,Y+8.6,20)})
    o.lantern(x,z,1.05,Y+8.4,Y+12.7,{n:6,ink:'#6f7a80',tip:5.6})
  }
  const arcs=bs=>{const s=[...bs].map(b=>(b+360)%360).sort((a,b)=>a-b),w=18;return s.map((b,i)=>{const e=i+1<s.length?s[i+1]:s[0]+360,n=Math.max(2,Math.round((e-b-2*w)/12));return Array.from({length:n+1},(_,j)=>b+w+(e-b-2*w)*j/n)})}
  k.using(story(['Towers of the Great Château','Türme des Großen Schlosses'],['Three round towers on wide feet of stepped stone. Honoré Daumet set them on the old foundations when he rebuilt the Great Château from 1875 for the Duke of Aumale.','Drei Rundtürme auf breiten Füßen aus gestuften Steinen. Honoré Daumet setzte sie auf die alten Fundamente, als er ab 1875 das Große Schloss für den Herzog von Aumale neu baute.']),()=>{
    tower([-25,-47.3],{bs:[285,225,350],low:[285,225,350],ups:[285,190,350]});tower(B.P(0,-.2),{bs:[20,335],low:[335],ups:[335],bal:[335]});tower(B.P(38.2,-.3),{bs:[20,75,125],low:[20,75,125],ups:[20,75,125]})
  })
  void ped;void courses
}

function north(k,m,o,{win,bow,ped,dorm,balcony,courses,flue,cornice,pil,panel,eye,urn,stairs,slope,crest,rod}){
  const {loose,block}=m,{P,box}=B,{N,S,E:Ea}=sides(B)
  k.using(story(['North range','Nordflügel'],['The rooms of the museum look over the water here. The collections of the Duke of Aumale have been open to visitors since 1898.','Hier schauen die Säle des Museums über das Wasser. Die Sammlungen des Herzogs von Aumale sind seit 1898 zu besichtigen.']),()=>{
    const f=N(0,3,35),us=[28.2,23.9,19.6,15.3,11],ends=[32,7.2],O=[]
    for(const u of us)O.push(...win(f,f.c(u),2.7,1.75,5.3,{cross:[.5,.8],panes:5}));for(const u of ends)O.push(...win(f,f.c(u),2.9,1.15,3.7,{cross:[.6],panes:4}))
    for(const u of [...us,...ends])if(u!==19.6)O.push(...bow(f,f.c(u),-3.7,1.75,3.7));bow(f,f.c(19.6),-3.7,1.75,3.7,{bars:false})
    for(const u of ends){O.push([f.at(f.c(u)),9.4,'rect',1.1,.75,.4,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,f.c(u),8,8,.42,.22,.12,10,0,360);block(f,f.c(u)-.75,f.c(u)+.75,7,7.2,.16)});loose('#7b7568',PLAIN,()=>{const [x,z]=f.at(f.c(u),.1);k.cone(x,z,.26,.12,7.6,8.4,7)})}
    k.solid(box(3,0,35,4.4),-9,11,{openings:O});k.solid(box(3,4.3,35,8.6),-9,9)
    k.using({ink:OLD,kind:ASHLAR},()=>block(f,0,f.long,-9,-4.2,.12,-.1,1));o.lines(f,[[1.6,.35,.22]])
    loose(TRIM,PLAIN,()=>{for(const u of us){const c=f.c(u);for(const s of [-1,1])block(f,c+s*1.25-.16,c+s*1.25+.16,2.4,9.9,.12);block(f,c-1.3,c+1.3,8.25,8.4,.18);block(f,c-1.1,c+1.1,8.75,9.7,.05);block(f,c-1.4,c+1.4,9.85,10,.2)}})
    balcony(f,f.c(19.6),2.45,20,{out:1.05,iron:true,every:1.95});cornice(f,11,{out:.5});o.rail([P(35,-.3),P(3,-.3)],11.05,{h:1.05,step:.4,every:4.3,keep:(_,i)=>!i})
    for(const u of us)dorm(f,f.c(u),11.1,2.3,3.5,{light:[1.35,2.8],lift:.4,top:1.7,deep:2.4,out:-.7})
    // The roof: steep to the court, where it comes down lower.
    const n=[4.4,-.1,11.1],e=[33.6,-.1,11.1],r=[10,4.3,18.5],s=[28.5,4.3,18.5],a=[4.4,8.7,9],b=[33.6,8.7,9],q=([u,v,y])=>[P(u,v),y];slope(SLATES,q(n),q(e),q(s),q(r));slope(SLATES,q(a),q(b),q(s),q(r));slope(SLATES,q(n),q(a),q(r));slope(SLATES,q(e),q(b),q(s))
    loose(LEAD,PLAIN,()=>{k.beam(at(P(10,4.3),18.55),at(P(28.5,4.3),18.55),1.1,.2);for(const [c,d] of [[n,r],[a,r],[e,s],[b,s]])k.beam(at(P(c[0],c[1]),c[2]+.1),at(P(d[0],d[1]),d[2]+.05),.3,.16)})
    for(const [u,v,l,h] of [[26,2.6,2.2,20.6],[13.1,2.6,2.2,20.6],[34,4.2,2.8,21],[5.2,4.6,2.8,21],[27,9.6,2.2,20]])flue(P(u,v),B.turn,9,h,l,1.2)
    for(const u of [10.4,15.7,21])dorm(S(8.4,3,35),u-3,9,2.2,3.4,{light:[1.3,2.6],lift:.5,top:1.5,deep:2.6});rod(P(10,4.3),18.6,3.4)
  })
  // Pavilion between the north range and the wing of the gate.
  k.using(story(['Corner pavilion','Eckpavillon'],['Beside the north-east tower the wing of the gate meets the north range.','Neben dem Nordostturm trifft der Flügel am Tor auf den Nordflügel.']),()=>{
    const ring=box(25.5,4.6,38.4,13.2),e=Ea(38.4,4.6,13.2),s=S(13.2,25.5,38.4),w=sides(B).W(25.5,4.6,13.2),O=[]
    for(const v of [6.9,10.8]){O.push(...win(e,e.c(v),2.8,1.4,2.7,{}),...win(e,e.c(v),7.3,1.4,2.2,{cross:[.5]}));O.push([e.at(e.c(v)),-1.8,'rect',1.3,.8,.4,'pane'])}
    for(const u of [28.5,32.2])O.push(...win(s,s.c(u),2.9,1.5,2.6,{}),...win(s,s.c(u),7.4,1.3,2,{cross:[.5]}));O.push(...win(w,w.c(10.6),8.4,1.2,1.5,{cross:[]}))
    k.solid(ring,-9,11.2,{openings:O});for(const f of [e,s,w]){cornice(f,11.2,{out:.45});o.lines(f,[[6.4,.24,.18],[1.7,.3,.22]])}for(const v of [4.9,8.85,12.8])o.strips(e,[e.c(v)],2,10.5,{w:.4});for(const u of [30.35,34.5,38])o.strips(s,[s.c(u)],2,10.5,{w:.4})
    o.rail([...grow(ring,.25)].reverse(),11.25,{h:1,step:.4,every:3.2,keep:f=>f.long<14&&!within(box(24,3,40,5),...f.at(f.long/2))});k.using({ink:OLD,kind:ASHLAR},()=>block(e,0,e.long,-9,-3,.1,-.1,.9))
    o.hip(box(25.7,4.8,38.2,13),P(30.6,9),P(34,9),11.3,19,{over:.02});dorm(s,s.c(32),11.3,2.1,3.2,{light:[1.2,2.4],lift:.4,out:-.5});dorm(e,e.c(9.4),11.3,2.1,3.2,{light:[1.2,2.4],lift:.4,out:-.5})
    loose(TRIM,PLAIN,()=>{for(const u of [28.6,35.6])m.arch(S(12,25.5,38.4),u-25.5,13.4,13.4,.45,.24,.3,10,0,360)});loose('#363e45',GLASS,()=>{for(const u of [28.6,35.6]){const f=S(12,25.5,38.4),c=f.c(u);k.polygon(Array.from({length:12},(_,i)=>{const [x,z]=f.at(c+Math.cos(i/12*6.2832)*.45,.12);return [x,13.4+Math.sin(i/12*6.2832)*.45,z]}))}});rod(P(30.6,9),19,3)
  })
  // The low gallery around the court, with the door to the museum.
  k.using(story(['Galleries of the court','Galerien am Hof'],['Low galleries run around the great court. Curved steps lead up to a door between red marble columns.','Niedrige Galerien laufen um den großen Hof. Eine geschwungene Treppe führt zu einer Tür zwischen roten Marmorsäulen.']),()=>{
    const Q=D.P,a=Q(-30,10.6),b=Q(-12.2,10.6),c=P(7.4,13.2),d=P(25.6,13.2),f1=face(a,b),f2=face(b,c),f3=face(c,d),O=[]
    for(const u of [7.2,11.8,16.2]){O.push(...win(f1,u,2.9,1.5,2.2,{kind:'tri',cross:[.5]}));eye(f1,u,.95,.75,.42)}for(const u of [3.4,8.7,14])O.push(...win(f3,u,2.9,1.5,2.2,{kind:'tri',cross:[.5]})),eye(f3,u,.95,.75,.42)
    const h=f2.long/2;O.push([f2.at(h),2,'rect',1.7,3.4,.5,'door']);for(const s of [-1,1])if(h>2.6)O.push([f2.at(h+s*2.1),3,'rect',.6,1.7,.35,'pane'])
    k.solid([a,b,c,d,P(25.6,7),P(3,7),Q(-5,6.5),Q(-30,4)],-9,8,{openings:O,top:['#a5a8a8',CLOTH]})
    for(const f of [f1,f2,f3]){cornice(f,7.7,{out:.38});o.lines(f,[[1.65,.28,.2]])}for(const u of [5,9.5,14,18])pil(f1,u,2.1,6.9,.4);for(const u of [.6,6,11.4,16.8])pil(f3,u,2.1,6.9,.4)
    const rail=grow([a,b,c,d,P(25.6,14)],.1);for(let i=0;i<3;i++){const f=face(rail[i],rail[i+1]);m.balustrade(f,0,f.long,7.75,{h:.95,step:.42,every:4.4,out:0,pier:.4})}
    loose('#a9655a',PLAIN,()=>{for(const s of [-1,1]){const [x,z]=f2.at(h+s*1.25,.5);k.column(x,z,.17,2,5.5,{n:9})}});loose(TRIM,PLAIN,()=>{block(f2,h-1.7,h+1.7,5.5,5.95,.75);block(f2,h-1.3,h+1.3,5.95,6.9,.4)});ped(f2,h,2.8,6.9,'arc')
    // Curved steps.
    const [x,z]=f2.at(h,.2);for(let i=0;i<11;i++)k.solid(round(x,z,1.7+(11-i)*.3,20),-.3,.18*(i+1));loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const p=f2.at(h+s*2.3,1.2);k.solid(round(...p,.55,4,45+B.turn),0,2.6)}});for(const s of [-1,1])m.figure(...f2.at(h+s*2.3,1.2).flatMap((v,i)=>i?[2.6,v]:[v]),1.2,{ink:BRONZE})
  })
  // The picture gallery under its roof of glass.
  k.using(story(['Picture gallery','Gemäldegalerie'],['The largest hall of the museum gets its light through a roof of glass. The paintings hang close together, frame to frame, as the Duke of Aumale arranged them.','Der größte Saal des Museums erhält sein Licht durch ein Glasdach. Die Gemälde hängen dicht an dicht, Rahmen an Rahmen, wie der Herzog von Aumale sie ordnete.']),()=>{
    const {P:Q,box:X}=D,ring=X(-30,-3,-3.6,6.8),s=sides(D).S(6.8,-30,-3.6),n=sides(D).N(-3,-30,-3.6);k.solid(ring,-9,11);cornice(s,11,{out:.35});cornice(n,11,{out:.35});loose(TRIM,PLAIN,()=>{for(let u=1.5;u<26;u+=2.9)block(s,u-1,u+1,9.3,9.9,.05)})
    const lip=(v0,y0,v1,y1,ink)=>slope(ink,[Q(-30,v0),y0],[Q(-3.6,v0),y0],[Q(-3.6,v1),y1],[Q(-30,v1),y1]);lip(6.9,11,4.9,12,SLATES);lip(-3.1,11,-1.6,12,SLATES)
    const G='#a9bec1',g=[[-28,-1.6],[-5.5,-1.6],[-5.5,4.9],[-28,4.9]].map(q=>[Q(...q),12]),r=[Q(-25.4,1.7),13.9],e=[Q(-8,1.7),13.9];k.using({ink:G,kind:PLAIN},()=>{const u=(...q)=>o.up(...q.map(([a,y])=>at(a,y)));u(g[0],g[1],e,r);u(g[2],g[3],r,e);u(g[1],g[2],e);u(g[3],g[0],r)});loose('#d5dcdc',PLAIN,()=>{for(let i=0;i<=16;i++){const t=i/16,l=-28+22.5*t,h=-25.4+17.4*t;for(const v of [-1.6,4.9])k.beam(at(Q(l,v),12.05),at(Q(h,1.7),13.95),.07)}k.beam(at(r[0],13.95),at(e[0],13.95),.2,.16)})
    for(const u of [-22.5,-17.4,-12.3,-7.2]){const [x,z]=Q(u,-3.4);k.solid(round(x,z,1.35,14),6.5,10.8);loose(TRIM,PLAIN,()=>k.cone(x,z,1.4,1.6,10.6,10.9,16));o.bell(x,z,[[1.5,10.9],[1.3,11.6],[.7,12.2],[.05,12.5]],{n:14})}
    void urn;void crest;void stairs;void panel;void ped
  })
}

function west(k,m,o,{win,bow,ped,dorm,balcony,courses,flue,cornice,pil,panel,urn,stairs,rod,crest,spot}){
  const {loose,block}=m
  k.using(story(['West front','Westfront'],['In front of the picture gallery an eight-sided hall, the Tribune, rises over a front of columns towards the garden of the aviary.','Vor der Gemäldegalerie erhebt sich ein achteckiger Saal, die Tribuna, über einer Säulenfront zum Garten der Volière.']),()=>{
    const X=-20.6,a=[X,-47.6],b=[8.5,-45.8],W=face([X,-47.6],[X,-25.5]),N=face(b,a),z=v=>v+47.6,O=[]
    O.push(...bow(W,z(-41),-3.9,1.7,3.5),...bow(W,z(-37.7),-3.9,1.05,2.8,{bars:false}),...bow(W,z(-34.8),-4.6,1.7,4.1,{back:'pane'}),...bow(W,z(-31.9),-3.9,1.05,2.8,{bars:false}),...bow(W,z(-28.7),-3.9,1.7,3.5))
    for(const v of [-41,-28.5])O.push(...win(W,z(v),2.6,1.05,2.4,{n:1,cross:[],kind:'arc'}));O.push(...win(W,z(-34.8),2,1.9,4.4,{cross:[.6],panes:4}));for(const v of [-38,-31.6]){panel(W,z(v),2.3,1.3,3);ped(W,z(v),1.8,5.6,'arc')}
    // Towards the water: a band of nine windows, and five arches in the foot.
    const L=N.long,c=L/2+.3;for(let i=0;i<9;i++)O.push(...win(N,c+(i-4)*1.72,2.7,1.3,2.5,{cross:[.5],panes:3,rim:.08,sill:false}));for(let i=0;i<5;i++)O.push(...bow(N,c+(i-2)*3.7,-3.8,1.25,3.6))
    k.solid([a,b,[12,-38],[-6,-26],[X,-25.5]],-9,7.3,{openings:O,top:['#a9adad',CLOTH]});k.using({ink:OLD,kind:ASHLAR},()=>block(N,0,L,-9,-4.4,.12,-.1,1.1))
    courses(W,-6.1,1.4,{skip:[[z(-41),2.6,-4.1,.3],[z(-37.7),1.8,-4,-.6],[z(-34.8),2.6,-6.2,.2],[z(-31.9),1.8,-4,-.6],[z(-28.7),2.6,-4.1,.3]]})
    balcony(W,z(-34.8),1.85,9.2,{out:1.15,every:2.6});for(const v of [-39.3,-36.1,-33.5,-30.2])m.pillar(W,z(v),.42,.24,2.1,6.6,{step:9});loose(TRIM,PLAIN,()=>block(W,z(-39.8),z(-29.7),6.6,7,.75))
    cornice(W,7.9,{out:.5});cornice(N,7.4,{out:.4});o.lines(W,[[1.4,.35,.24]]);k.solid([W.at(0),W.at(W.long),W.at(W.long,-.6),W.at(0,-.6)],7.2,8)
    // Carved breastwork with points above the water.
    k.solid([N.at(0,.05),N.at(L,.05),N.at(L,-.35),N.at(0,-.35)],7.25,8.5);loose(TRIM,PLAIN,()=>{block(N,0,L,8.4,8.6,.18,-.45);for(let i=0;i<10;i++){const u=3.2+i*(L-7)/9;block(N,u-.22,u+.22,5.6,8.4,.16);block(N,u-.9,u+.9,7.55,8.2,.1);k.beam(spot(N,u-.85,.12,5.75),spot(N,u,.12,6.3),.2,.12);k.beam(spot(N,u,.12,6.3),spot(N,u+.85,.12,5.75),.2,.12)}block(N,2,L-2,5.4,5.6,.2)});for(let i=0;i<8;i++)urn(N.at(3.4+i*(L-7)/7,-.15),8.6,1.5)
    balcony(N,c,2.35,16.4,{out:.7,every:1.5,iron:false})
    stairs(W,z(-34.8),3.4,-6.1,-4.5,3.6);loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(W,z(-34.8)+s*2-.25,z(-34.8)+s*2+.25,-6.1,-4.3,2.4);m.vase(...W.at(z(-34.8)+s*2,2).flatMap((v,i)=>i?[-4.3,v]:[v]),1.2,{fill:'#4a6335'})}})
    // The Tribune: eight sides, a balustrade, round windows and a cut dome with a flat top of glass.
    const x=-14.4,q=-36,oct=r=>round(x,q,r,8,22.5);k.solid(oct(5.9),-9,9);for(const f of facesOf(oct(5.9)))cornice(f,9,{out:.35,teeth:false});o.rail(oct(5.85),9.05,{h:1,step:.42,every:3});k.solid(oct(5),9,11.4);for(const f of facesOf(oct(5))){loose(TRIM,PLAIN,()=>{block(f,0,f.long,11.1,11.4,.25);m.arch(f,f.long/2,10.9,10.9,.55,.42,.35,14,0,360);block(f,f.long/2-1.35,f.long/2+1.35,9.6,10.1,.4);block(f,f.long/2-.35,f.long/2+.35,11.8,12.1,.4,-.8);for(const s of [-1,1])k.beam(spot(f,f.long/2+s*1.5,.12,10.1),spot(f,f.long/2+s*.9,.12,11.2),.4,.34)});loose('#363e45',GLASS,()=>{const [u,v]=f.at(f.long/2,.12);void u;void v;const g=f.part(f.long/2-.55,f.long/2+.55,.14);k.polygon(Array.from({length:12},(_,i)=>spot(g,.55+Math.cos(i/12*6.2832)*.52,0,10.9+Math.sin(i/12*6.2832)*.52)))})}
    m.hood(oct(5.15),[[0,11.4],[.35,12.6],[1.1,13.8],[1.9,14.6]],{ink:SLATES,kind:SLATE,seams:0});k.using({ink:'#dfe9ea',kind:PLAIN},()=>{const r=oct(3.3);r.forEach((p,i)=>o.up(at(p,14.65),at(r[(i+1)%8],14.65),[x,15.7,q]))});loose(LEAD,PLAIN,()=>{const r=oct(3.35);r.forEach((p,i)=>{k.beam(at(p,14.65),at(r[(i+1)%8],14.65),.35,.25);k.beam(at(p,14.7),[x,15.75,q],.1)})})
    flue([-20.6,-42.2],180,7,20.2,2.6,1.2);void flue
  })
  // The long wing of the gallery of stags.
  const {P,box}=A,{N,S,W}=sides(A)
  k.using(story(['Gallery of the Stags','Galerie der Hirsche'],['The dining hall of the Duke of Aumale fills this wing between the court and the garden. A turret with a clock stands in the corner to the Small Château.','Der Speisesaal des Herzogs von Aumale füllt diesen Flügel zwischen Hof und Garten. Im Winkel zum Kleinen Schloss steht ein Türmchen mit Uhr.']),()=>{
    const f=S(4.9,-27.2,20.2),c=N(-6.1,-27.2,20.2),e=W(-27.2,-6.1,4.9),ee=sides(A).E(20.2,-6.1,4.9),O=[]
    for(const u of [-21.6,-14.4,-7.6]){O.push(...win(f,f.c(u),1.7,1.6,5.9,{cross:[.38,.7],panes:5}));O.push(...bow(f,f.c(u),-4.9,1.45,3.9));balcony(f,f.c(u),1.35,3,{out:.85,every:2.4});dorm(f,f.c(u),7.9,2.9,1.9,{kind:'arc',light:[1.3,.9],lift:.2,n:2,cross:[],top:1.5,deep:2.4,out:.1})}
    for(const u of [-18,-11]){loose(TRIM,PLAIN,()=>{const q=f.c(u);m.arch(f,q,4.9,4.9,.55,.24,.12,12,0,360);block(f,q-.6,q+.6,3.6,4.1,.12);block(f,q-.5,q+.5,5.7,6.3,.14)});loose('#5f594b',PLAIN,()=>{const [x,z]=f.at(f.c(u),.12);k.cone(x,z,.24,.3,4.45,4.8,8);k.cone(x,z,.16,.18,4.8,5.3,8)});loose('#5b574c',PLAIN,()=>block(f,f.c(u)-.45,f.c(u)+.45,-3.9,-1.6,.03));ped(f,f.c(u),1.5,-1.4);m.figure(...f.at(f.c(u),.3).flatMap((v,i)=>i?[-3.8,v]:[v]),1.8,{ink:'#5b5d57',turn:241})}
    for(const u of [11.4,16.4]){O.push(...win(f,f.c(u),1.2,1.7,4.6,{cross:[.6],panes:4}),...bow(f,f.c(u),-4.6,1.5,3.4));dorm(f,f.c(u),7.9,2.7,1.7,{kind:'arc',light:[1.2,.8],lift:.2,cross:[],top:1.3,deep:2.2})}
    for(const u of [-10.2,-5.8,12.2,16.8]){O.push(...win(c,c.c(u),1.2,1.6,4.6,{cross:[.62],panes:4}));loose(TRIM,PLAIN,()=>{const q=c.c(u);block(c,q-1.2,q+1.2,6.1,6.35,.2);block(c,q-1.05,q+1.05,6.35,9.4,.24,-1.4);m.arch(c,q,7.9,7.9,.72,.24,.4,14,0,360);block(c,q-1.25,q+1.25,8.9,9.2,.45,-1.6)});loose('#4a565c',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>spot(c,c.c(u)+Math.cos(i/14*6.2832)*.7,.27,7.9+Math.sin(i/14*6.2832)*.95))));ped(c.part(0,c.long,.2),c.c(u),2.6,9.2,'arc');crest(c,c.c(u),9.9,1.3,.8,.1)}
    O.push(...win(e,e.c(2.5),1.7,1.6,5.6,{cross:[.38,.7],panes:5}),...bow(e,e.c(2.5),-4.9,1.45,3.9));balcony(e,e.c(2.5),1.35,3,{out:.85,every:2.4});dorm(e,e.c(2.4),7.9,2.6,1.8,{kind:'arc',light:[1.2,.9],lift:.2,cross:[],top:1.4,deep:2})
    O.push(...win(ee,ee.c(2.4),-4,1.1,2,{cross:[]}))
    k.solid(box(-27.2,-6.1,20.2,4.9),-9,8.3,{openings:O});for(const h of [f,e,ee])cornice(h,8.4,{out:.45});{const q=[[-10.2,1.25],[-5.8,1.25],[12.2,1.25],[16.8,1.25]].map(([u,w])=>[c.c(u)-w,c.c(u)+w]).sort((a,b)=>a[0]-b[0]);let a=0;for(const [d,g] of [...q,[c.long,0]]){if(d-a>.3)cornice(c,8.4,{out:.45,from:a,to:d});a=g}}for(const h of [f,e]){o.lines(h,[[.65,.35,.22]]);courses(h,-6.1,.5,{to:h===f?22:h.long,skip:h===f?[...[-21.6,-18,-14.4,-11,-7.6].map(u=>[f.c(u),2.3,-5.2,-.2])]:[[e.c(2.5),2.3,-5.2,-.2]]})}
    for(const u of [-13.4,-3.6,9.4,14.6,19.4])pil(c,c.c(u),.9,7.6,.45);o.lines(c,[[.5,.3,.18]])
    o.hip(box(-27.2,-6.1,20.2,4.9),P(-21.4,-1.7),P(16.4,-1.7),8.4,18.6,{over:.3});loose(LEAD,PLAIN,()=>k.beam(at(P(-21.4,-1.7),18.65),at(P(16.4,-1.7),18.65),1.2,.22));for(const u of [-21.2,16.2])rod(P(u,-1.7),18.7,4.6)
    // Small windows of lead in the roof.
    for(const u of [-23.8,-19.4,-16.2,-12.4,-9.4,12.8]){const v=2.9;loose(LEAD,PLAIN,()=>k.solid(box(u-.4,v-1.4,u+.4,v),10.8,12.4));loose('#dfe5e6',GLASS,()=>block(S(v,u-.3,u+.3),0,.6,11.1,12.2,.03))}
    // The bays across the middle.
    k.solid(box(-1.9,4,7.8,6.2),-9,8.3,{openings:win(S(6.2,-1.9,7.8),7,1.4,1.3,2.6,{})});cornice(S(6.2,-1.9,7.8),8.4);o.hip([P(7.8,-1),P(7.8,6.2),P(-1.9,6.2),P(-1.9,-1)].map((_,i,q)=>q[i]),P(2.9,-1.4),P(2.9,2.2),8.4,14.6,{over:.25,gables:[1,0]})
    k.solid(box(-3.4,-8,8.4,-5),-2,8.3,{openings:[[N(-8,-3.4,8.4).at(5.9),.15,'round',2.6,4.9,.5,'door'],[N(-8,-3.4,8.4).at(1.5),2,'rect',.8,1.9,.4,'pane'],[N(-8,-3.4,8.4).at(10.4),2,'rect',.8,1.9,.4,'pane']]});cornice(N(-8,-3.4,8.4),8.4);o.hip([P(-3.4,-8),P(8.4,-8),P(8.4,-1),P(-3.4,-1)].map((_,i,q)=>q[(i+3)%4]),P(2.5,-1.4),P(2.5,-4.6),8.4,14.8,{over:.2,gables:[1,0]})
    flue(P(-26.5,-4),A.turn+90,7,20,2.6,1.2);flue(P(19.6,3.4),A.turn+90,7,12,1.6,1)
    // The turret with the clock.
    const [x,z]=P(-3.5,5.5),r=1.85,h=S(7.35,-4.4,-2.6);k.solid(drum(x,z,r,[[241,1.7]],28),-9,8.3,{openings:[...win(side(x,z,r,241,1.7),.85,2.6,.6,1.3,{n:1,cross:[],panes:2,kind:'tri'}),[side(x,z,r,241,1.7).at(.85),-6,'rect',.95,2.2,.35,'door']]});loose(TRIM,PLAIN,()=>{for(const [a,b,y,q] of [[r+.05,r+.25,.6,.35],[r+.05,r+.4,8,.4],[r+.1,r+.2,10.2,.2],[r-.1,r+.35,12.5,.35]])k.cone(x,z,a,b,y,y+q,28);const g=side(x,z,r,241,1.7);m.arch(g,.85,11.4,11.4,.55,.2,.12,14,0,360);block(g,.2,1.5,8.7,10,.18);m.arch(g,.85,-1.6,-1.6,.35,.18,.1,10,0,360);void h});k.solid(round(x,z,r-.1,28),8.2,12.6);loose('#3d5a8c',PLAIN,()=>{const g=side(x,z,r,241,1.7);k.polygon(Array.from({length:14},(_,i)=>spot(g,.85+Math.cos(i/14*6.2832)*.5,.08,11.4+Math.sin(i/14*6.2832)*.5)))});loose('#e8d48a',PLAIN,()=>{const g=side(x,z,r,241,1.7);k.beam(spot(g,.85,.1,11.4),spot(g,.85,.1,11.8),.06);k.beam(spot(g,.85,.1,11.4),spot(g,1.1,.1,11.3),.06)})
    o.bell(x,z,[[r+.3,12.85],[r,13.7],[r*.62,14.7],[.45,15.1]],{n:24});loose('#7d8683',PLAIN,()=>{k.cone(x,z,.5,.4,15,15.7,10);k.cone(x,z,.62,.5,15.7,15.85,10)});urn([x,z],15.8,1.7,'#7d8683')
  })
  void stairs
}

/** The entrance in the court: an eight-sided porch with open arches under a dome. */
function court(k,m,o,{cornice,urn,spot,eye}){
  const {loose,block}=m,[x,z]=A.P(2.5,-9.9),R=5.1
  k.using(story(['Porch of the great staircase','Vorhalle der großen Treppe'],['Carriages could drive up under the open arches. Behind them the great staircase leads down to the rooms of the Small Château.','Unter den offenen Bögen konnten Kutschen vorfahren. Dahinter führt die große Treppe hinab zu den Räumen des Kleinen Schlosses.']),()=>{
    const ring=round(x,z,R,8,A.turn+22.5-90),fs=facesOf(ring);k.solid(round(x,z,3.4,8,A.turn+22.5-90).map(([a,b])=>[a,b]),7,7.6)
    fs.forEach(f=>{const mid=f.at(f.long/2),inner=within(A.box(-20,-8.4,20,5),...mid),L=f.long,r=1.32,s=4.6
      if(!inner){const hole=[[L/2-r,.02],[L/2+r,.02]];for(let i=0;i<=12;i++){const a=i/12*Math.PI;hole.push([L/2+Math.cos(a)*r,s+Math.sin(a)*r])}k.plate(f.frame(L/2,-.35),[[-L/2+.02,0],[L/2-.02,0],[L/2-.02,8],[-L/2+.02,8]],[hole.map(([a,b])=>[a-L/2,b])],.7);loose(TRIM,PLAIN,()=>{m.arch(f,L/2,s-.05,s,r,.3,.1,12);block(f,L/2-.2,L/2+.2,5.85,6.7,.25);for(const q of [L/2-r-.45,L/2+r+.03])block(f,q,q+.42,s-.3,s,.18);block(f,L/2-1.5,L/2+1.5,6.75,7,.05)})}
      const [a,b]=ring[fs.indexOf(f)],d=[(a-x)/R,(b-z)/R];loose(TRIM,PLAIN,()=>{k.box(frame(a+d[0]*.12,b+d[1]*.12,Math.atan2(d[0],-d[1])*57.2958),.9,1,0,1.7)});loose(TRIM,PLAIN,()=>{k.column(a+d[0]*.22,b+d[1]*.22,.33,1.7,7.1,{n:12});k.box(frame(a+d[0]*.15,b+d[1]*.15,Math.atan2(d[0],-d[1])*57.2958),.9,.9,7.1,7.9)})
      cornice(f,8.2,{out:.55});const g=f.part(-.1,L+.1,.25);m.balustrade(g,0,g.long,8.25,{h:.95,step:.36,every:2,pier:.5})
      // Round windows at the foot of the dome.
      const e=side(x,z,4.25,f.turn+90,2.2),w=e.long/2;k.solid([e.at(0),e.at(2.2),e.at(2.2,-1.6),e.at(0,-1.6)],8.2,9.5);loose(TRIM,PLAIN,()=>{m.arch(e,w,10.1,10.1,.6,.42,.12,14,0,360);block(e,w-.4,w+.4,11.05,11.35,.2,-.6)});loose('#4a565c',GLASS,()=>k.polygon(Array.from({length:12},(_,i)=>spot(e,w+Math.cos(i/12*6.2832)*.62,-.03,10.1+Math.sin(i/12*6.2832)*.62))));k.using({ink:LEAD,kind:PLAIN},()=>{const n=8;for(let i=0;i<n;i++){const p=j=>{const t=j/n*Math.PI;return [w+Math.cos(t)*.98,10.1+Math.sin(t)*.98]},[a0,b0]=p(i),[a1,b1]=p(i+1);k.quad(spot(e,a0,0,b0),spot(e,a0,-1.7,b0),spot(e,a1,-1.7,b1),spot(e,a1,0,b1));k.quad(spot(e,a1,0,b1),spot(e,a1,-1.7,b1),spot(e,a0,-1.7,b0),spot(e,a0,0,b0))}});urn(e.at(w,-.1),11.3,1.1)})
    k.using({ink:'#6b6455',kind:PLAIN},()=>k.lid(ring,7.4,[],true));k.lid(ring,8.1);k.using({ink:'#d9cfb9',kind:PAVING},()=>k.solid(round(x,z,R+.6,8,A.turn+22.5-90),-.2,.12))
    k.solid(round(x,z,4,32),8.1,10.2);const list=[];for(let i=0;i<=8;i++){const a=i/8*1.33;list.push([4.15*Math.cos(a)**.95,10.2+Math.sin(a)*5.2])}o.bell(x,z,list,{n:36});o.lantern(x,z,.85,15.1,18.8,{n:6,ink:'#6f7a80',tip:1.2})
  })
  void eye
}

/** The gatehouse, its arcades, the two round bastions and the bridge. */
function gate(k,m,o,{win,ped,cornice,pil,eye,urn,beast,stairs,spot,crest}){
  const {loose,block}=m,{P,F,box}=C,{N,S,E:Ea,W}=sides(C)
  const holed=(f,y0,y1,list,th=.6,back=-.3)=>k.plate(f.frame(f.long/2,back),[[-f.long/2,y0],[f.long/2,y0],[f.long/2,y1],[-f.long/2,y1]],list.map(([u,y,w,s])=>{const q=[[u-w/2,y],[u+w/2,y]];for(let i=0;i<=10;i++){const a=i/10*Math.PI;q.push([u+Math.cos(a)*w/2,s+Math.sin(a)*w/2])}return q.map(([a,b])=>[a-f.long/2,b])}),th)
  const wing=(u0,u1,bays,urns)=>{
    const n=N(-2.7,u0,u1),s=S(1.8,u0,u1),O=bays.map(u=>[n.at(n.c(u)),-1.8,'rect',1.6,.9,.45,'pane'])
    k.solid(box(u0,-2.7,u1,1.8),-9,2,{openings:O,top:['#cfc6b0',PAVING]});k.using({ink:OLD,kind:ASHLAR},()=>block(n,0,n.long,-9,-2.6,.1,-.1,1.3));loose('#9a9c98',IRON,()=>{for(const u of bays)for(let i=0;i<6;i++)block(n,n.c(u)-.72+i*.28,n.c(u)-.68+i*.28,-1.8,-.9,-.1,-.16)})
    for(const [f,th] of [[n,.6],[s,.6]]){holed(f,2,8,bays.map(u=>[f.c(u),2.05,3,5.2]),th);loose(TRIM,PLAIN,()=>{for(const u of bays){m.arch(f,f.c(u),5.1,5.2,1.5,.32,.1,12);block(f,f.c(u)-.17,f.c(u)+.17,6.6,7.2,.2)}});for(const u of bays)m.balustrade(f,f.c(u)-1.5,f.c(u)+1.5,2.05,{h:.95,step:.38,every:9,out:-.3,pier:.16});cornice(f,8.1,{out:.42});o.lines(f,[[1.8,.28,.24]])}
    // Niches with dark vases between the arches.
    for(const u of urns)for(const f of [n,s]){const c=f.c(u);o.strips(f,[c-.72,c+.72],2.1,7.5,{w:.24,out:.12});ped(f,c,1.5,6.3);loose('#8b8370',PLAIN,()=>block(f,c-.36,c+.36,3.9,6,.02));loose(TRIM,PLAIN,()=>{m.arch(f,c,4,5.6,.36,.12,.1,8);block(f,c-.5,c+.5,3.5,3.9,.3)});const [x,z]=f.at(c,.18);loose('#4c5450',PLAIN,()=>{k.cone(x,z,.12,.08,3.9,4.1,7);k.cone(x,z,.08,.24,4.1,4.7,8);k.cone(x,z,.24,.1,4.7,5.1,8);k.cone(x,z,.16,.16,5.1,5.25,8)})}
    k.solid(box(u0,-2.7,u1,1.8),7.9,8.15,{top:['#a9aba6',CLOTH]});k.using({ink:'#cfc5ab',kind:PLAIN},()=>k.lid(box(u0,-2.6,u1,1.7),7.85,[],true))
    m.balustrade(n,0,n.long,8.15,{h:1,step:.38,every:4.9,pier:.7,out:.05});m.balustrade(s,0,s.long,8.15,{h:1,step:.42,every:4.9,pier:.5,out:.05});for(const u of urns)loose(TRIM,PLAIN,()=>{const f=n.frame(n.c(u),-.1);k.box(f,1.5,1.1,8.1,9.2);k.box(f,1.2,.8,9.2,9.5);k.box(f,1.7,1.2,9.5,9.85);k.box(f,1.3,.9,9.85,10.1)})
  }
  k.using(story(['Arcades of the gate','Arkaden am Tor'],['Open arcades close the great court towards the terrace, so that one sees through them from both sides.','Offene Arkaden schließen den großen Hof zur Terrasse hin ab, sodass man von beiden Seiten hindurchsieht.']),()=>{
    wing(-25,-3.4,[-22.4,-17.3,-12.2,-7.1],[-19.8,-14.7,-9.6]);wing(4.4,25.6,[7.6,12.5,17.4,22.3],[10.05,14.95,19.85]);for(const u of [-7.1,7.6]){const f=N(-2.5,u-1.5,u+1.5),q=(a,y)=>spot(f,a,0,y);loose('#59605e',IRON,()=>{for(let i=0;i<=8;i++){const a=.1+i*.35;k.beam(q(a,2.9),q(a,5.2+Math.sqrt(Math.max(0,2.25-(a-1.5)**2))),.05)}for(const y of [3.6,4.4,5.2,5.9])k.beam(q(y>5.3?.3:.05,y),q(y>5.3?2.7:2.95,y),.05)})}
    // Raised walks on the side to the court, with lying ovals.
    k.solid(box(-24.6,1.6,-6.8,7.6),-1,2,{top:['#cfc6b0',PAVING]});const a=S(7.6,-24.6,-6.8),b=Ea(-6.8,1.6,7.6);for(const f of [a,b])o.lines(f,[[1.75,.3,.2],[.2,.25,.12]]);for(const u of [4.5,9,13.5])eye(a,u,1,.6,.38);eye(b,3,1,.6,.38)
    const T=[[18.6,9.7],[25.6,9.7],[25,31],[14,31],[11,18]];k.solid(T,-1,2,{top:['#c4bfb2',PAVING]});for(let i=0;i<10;i++){const e=(10-i)*.34,d=[-.74*e,-.67*e];k.solid([[18.4+d[0],10+d[1]],[18.6,9.9],[11.1,18],[10.8+d[0],17.6+d[1]]],-.3,.2*(i+.5))}const g=face([25.6,9.7],[18.6,9.7]);o.lines(g,[[1.75,.3,.2]]);eye(g,3,1,.6,.38)
  })
  k.using(story(['Gate of honour','Ehrentor'],['The gate carries an open belvedere with a pediment, two lions and a dome of slate. Two round bastions with trophies of arms guard the bridge.','Das Tor trägt einen offenen Aufsatz mit Giebel, zwei Löwen und einer Haube aus Schiefer. Zwei runde Bastionen mit Waffentrophäen bewachen die Brücke.']),()=>{
    const u0=-3.6,u1=4.6,v0=-4.4,v1=3.6,c=.5,H=9
    for(const [a,b] of [[u0,-1.75],[2.75,u1]])k.solid(box(a,v0,b,v1),-9,H,{openings:[[(S(v1,a,b)).at((b-a)/2),.05,'rect',.8,2.3,.4,'door']]})
    k.using({ink:'#d9cfb9',kind:PAVING},()=>k.solid(box(-1.8,v0,2.8,v1),-9,.05));for(const f of [N(v0,u0,u1),S(v1,u0,u1)]){holed(f,.06,H,[[f.c(c),.07,4.3,5.1]],.8,-.4);loose(TRIM,PLAIN,()=>{m.arch(f,f.c(c),.1,5.1,2.15,.42,.14,16);block(f,f.c(c)-.28,f.c(c)+.28,7.1,8.1,.34)});for(const u of [-3.25,-2.05,3.05,4.25])m.pillar(f,f.c(u),.42,.27,2,7.7,{step:.7});loose(TRIM,PLAIN,()=>{for(const u of [-2.65,3.65])block(f,f.c(u)-.95,f.c(u)+.95,0,2,.8)});loose(TRIM,PLAIN,()=>{for(const [a,b] of [[-3.7,-1.6],[2.6,4.7]])block(f,f.c(b),f.c(a),7.7,8.4,.75)});cornice(f,H+.1,{out:.85})
      for(const u of [-2.65,3.65]){loose('#8b8370',PLAIN,()=>block(f,f.c(u)-.4,f.c(u)+.4,3,5.5,.02));ped(f,f.c(u),1.4,5.9);if(f.n===undefined||f.at(1)[0]>30)m.figure(...f.at(f.c(u),.3).flatMap((v,i)=>i?[3,v]:[v]),1.9,{ink:'#e9e4d6',turn:109})}}
    for(const f of [Ea(u1,v0,v1),W(u0,v0,v1)])cornice(f,H+.1,{out:.5});k.solid(box(u0-.3,v0-.4,u1+.3,v1+.4),H,H+.35)
    // Portcullis in the arch.
    loose('#6d6f6b',IRON,()=>{const f=N(-2.4,-1.7,2.7);for(let i=0;i<=11;i++)k.beam(spot(f,i*.4,0,4.4),spot(f,i*.4,0,7.1-Math.abs(i-5.5)**2*.05),.07);for(const y of [4.9,5.6,6.3])k.beam(spot(f,.05,0,y),spot(f,4.35,0,y),.07)})
    // The open storey above.
    const q=[-2.1,-3.3,3.1,2.5],Y=H+.35;for(const f of [N(q[1],q[0],q[2]),S(q[3],q[0],q[2]),Ea(q[2],q[1],q[3]),W(q[0],q[1],q[3])]){const L=f.long;holed(f,Y,Y+5,[[L/2,Y+.02,3.7,Y+2.5]],.6);loose(TRIM,PLAIN,()=>{m.arch(f,L/2,Y,Y+2.5,1.85,.3,.12,14);block(f,L/2-.4,L/2+.4,Y+4.2,Y+5.3,.3)});o.strips(f,[.3,L-.3],Y,Y+4.6,{w:.5,out:.14});m.balustrade(f,L/2-1.85,L/2+1.85,Y,{h:.85,step:.36,every:9,out:-.3,pier:.16});cornice(f,Y+5.1,{out:.5});m.gable(f,Y+5.05,Y+6.4,{thick:.5,copeWide:.3})}
    k.solid(box(q[0],q[1],q[2],q[3]),Y+4.85,Y+5.15);const ring=box(q[0]+.1,q[1]+.1,q[2]-.1,q[3]-.1);m.hood([...ring].reverse(),[[0,Y+5.4],[.15,Y+6.3],[.7,Y+7.2],[1.5,Y+7.8],[2,Y+8]],{ink:SLATES,kind:SLATE,seams:0});const [x,z]=P(c,(q[1]+q[3])/2);k.solid(round(x,z,.75,4,C.turn+45),Y+7.9,Y+9.6);loose('#2f3438',PLAIN,()=>{for(const f of facesOf(round(x,z,.75,4,C.turn+45)))for(const u of [.3,.72])block(f,u-.13,u+.13,Y+8.4,Y+9.2,.02)});loose(TRIM,PLAIN,()=>{k.solid(round(x,z,1,4,C.turn+45),Y+9.5,Y+9.75);k.cone(x,z,.7,.2,Y+9.75,Y+10.3,8)});urn([x,z],Y+10.2,1.3)
    for(const u of [u0+.55,u1-.55])for(const v of [v0+.6,v1-.6]){const [a,b]=P(u,v);loose(TRIM,PLAIN,()=>k.box(frame(a,b,C.turn),1.2,1.3,Y,Y+1.4));beast(a,Y+1.4,b,1.4,C.turn+(u<0?180:0),'#8d8676')}
    // Bastions with trophies.
    for(const u of [-7.3,8.7]){const [a,b]=P(u,-4.2);k.using({ink:OLD,kind:ASHLAR},()=>{k.cone(a,b,4.7,4.05,-9,-.4,32)});k.cone(a,b,4.05,4.05,-.4,1,32);loose(TRIM,PLAIN,()=>{k.cone(a,b,4.05,4.35,-.5,-.1,32);k.band(round(a,b,3.95,28),0,1e3,-.45,.2,.95,1.35)});k.lid(round(a,b,3.7,20),1.02);loose(TRIM,PLAIN,()=>{k.cone(a,b,1.5,1.2,1,2.6,12);k.cone(a,b,1.5,1.5,2.6,2.8,12)});loose('#8d8676',PLAIN,()=>{k.cone(a,b,1.1,.5,2.8,3.7,9);for(let i=0;i<5;i++){const t=i*1.257;k.beam([a+Math.sin(t)*.4,2.9,b-Math.cos(t)*.4],[a+Math.sin(t)*1.7,3.6,b-Math.cos(t)*1.7],.26)}})}
    for(const u of [-3.9,4.9])loose('#5b6a62',IRON,()=>{const [a,b]=P(u,v0-1.4);k.cone(a,b,.09,.07,.5,3.6,7);k.cone(a,b,.16,.34,3.6,4.4,6);k.cone(a,b,.36,.05,4.4,4.9,6)})
    // Bridge.
    const B0=-29;k.using({ink:OLD,kind:ASHLAR},()=>{for(const f of [Ea(3.7,B0,v0),W(-2.7,B0,v0)]){const L=f.long,s=f.c(-9),t=f.c(-18.5);holed(f,-9,.6,[[s,-8.9,6,-4],[t,-8.9,7,-4.2]],.8,-.4);loose(TRIM,PLAIN,()=>{m.arch(f,s,-7,-4,3,.4,.08,12);m.arch(f,t,-7,-4.2,3.5,.4,.08,12);block(f,0,L,.35,.6,.18)});k.solid([f.at(0),f.at(L),f.at(L,-.45),f.at(0,-.45)],.5,1.45);loose(TRIM,PLAIN,()=>block(f,0,L,1.4,1.6,.1,-.55))}})
    k.using({ink:'#d0c6b0',kind:PAVING},()=>k.solid(box(-2.6,B0,3.6,v0),.1,.62));k.using({ink:OLD,kind:ASHLAR},()=>{for(const v of [-13.2,-23.8])k.solid(box(-2.5,v-1,3.5,v+1),-9,.2)})
    for(const [a,b] of [[47.6,6.6],[44.4,14]]){k.solid(round(a,b,1.2,4,64),-9,2);loose(TRIM,PLAIN,()=>k.solid(round(a,b,1.4,4,64),1.9,2.1));beast(a,2.1,b,1.5,250)}
  })
  void win;void pil;void stairs;void crest;void F
}

function chapel(k,m,o,{win,bow,ped,cornice,urn,spot,rod}){
  const {loose,block}=m,{P,box}=E,{N,S,W,E:Ea}=sides(E),Y=13.8,h=4.75,l=6.4
  k.using(story(['Chapel','Kapelle'],['The chapel was built between 1875 and 1885, with the new château of the Duke of Aumale. Its spire is the highest point. A monument of bronze inside holds the hearts of the princes of Condé.','Die Kapelle entstand zwischen 1875 und 1885 mit dem neuen Schloss des Herzogs von Aumale. Ihr Dachreiter ist der höchste Punkt. Ein Denkmal aus Bronze bewahrt im Inneren die Herzen der Fürsten von Condé.']),()=>{
    const e=N(-h,-l,l),w=S(h,-l,l),n=W(-l,-h,h),s=Ea(l,-h,h),O=[]
    for(const f of [e,w]){const u=f.c(1);O.push([f.at(u),4.6,'round',2.5,7.6,.5,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,u,4.6,10.95,1.3,.28,.14,12);for(const s of [-.42,.42])block(f,u+s-.06,u+s+.06,4.6,10.9,-.15,-.42);for(const y of [6.7,8.8,10.85])block(f,u-1.25,u+1.25,y-.05,y+.05,-.15,-.42);for(const s of [-.84,0,.84])m.arch(f.part(0,f.long,-.3),u+s,10.8,10.85,.3,.1,.1,8);m.arch(f.part(0,f.long,-.3),u,11.5,11.5,.3,.1,.1,8,0,360);block(f,u-1.6,u+1.6,4.3,4.6,.2)})}
    O.push([n.at(h),2.05,'round',1.9,3.6,.5,'door'])
    k.solid(box(-l,-h,l,h),-9,Y,{openings:O});loose('#363e45',GLASS,()=>k.polygon(Array.from({length:20},(_,i)=>spot(n,h+Math.cos(i/20*6.2832)*1.45,.03,10.3+Math.sin(i/20*6.2832)*1.45))))
    loose(TRIM,PLAIN,()=>{m.arch(n,h,10.3,10.3,1.45,.35,.18,20,0,360);m.arch(n,h,10.3,10.3,.38,.14,.1,10,0,360);for(let i=0;i<10;i++){const a=i/10*6.2832,p=r=>spot(n,h+Math.cos(a)*r,.06,10.3+Math.sin(a)*r);k.beam(p(.45),p(1.45),.1);m.arch(n,h+Math.cos(a+.314)*1.08,10.3+Math.sin(a+.314)*1.08,10.3+Math.sin(a+.314)*1.08,.24,.07,.06,6,0,360)}block(n,h-2,h+2,6.2,6.6,.6);block(n,h-1,h+1,6.6,7.8,.3)});ped(n,h,2.2,7.8);loose('#a9655a',PLAIN,()=>{for(const s of [-1,1]){const [x,z]=n.at(h+s*1.5,.35);k.column(x,z,.18,2,6.2,{n:9})}})
    k.using({ink:OLD,kind:ASHLAR},()=>block(e,0,e.long,-9,-1,.08,-.1,1.4));for(const f of [e,w,s]){cornice(f,Y,{out:.5});o.lines(f,[[1.6,.3,.22],[12.1,.18,.12]]);o.strips(f,[.55,f.long-.55],1.9,13,{w:.95,out:.14})}cornice(n,Y,{out:.45,from:0,to:1.9});cornice(n,Y,{out:.45,from:f_(n)-1.9,to:f_(n)})
    // Pierced breastwork.
    for(const f of [e,w,s]){k.solid([f.at(0,.1),f.at(f.long,.1),f.at(f.long,-.3),f.at(0,-.3)],Y,Y+1.15);loose(TRIM,PLAIN,()=>{block(f,0,f.long,Y+1.05,Y+1.25,.24,-.42);const c=Math.round(f.long/1.1);for(let i=0;i<c;i++)m.arch(f,(i+.5)*f.long/c,Y+.55,Y+.55,.24,.12,.2,8,0,360)})}
    // Gable to the court between two turrets.
    m.gable(n.part(1.5,f_(n)-1.5),Y-.2,20.6,{thick:.8,copeWide:.42});loose(TRIM,PLAIN,()=>{block(n,h-1,h+1,Y,Y+1.5,.2);for(let i=1;i<9;i++)for(const s of [-1,1]){const t=i/9,p=spot(n,h+s*3.25*(1-t),-.2,Y+.2+6.6*t);k.cone(p[0],p[2],.16,.05,p[1],p[1]+.5,5)}});urn(n.at(h,-.3),20.5,1.6)
    const cap=(p,statue)=>{const [x,z]=p;k.solid(round(x,z,1.25,8,E.turn+22.5),Y-1,17.4);loose(TRIM,PLAIN,()=>{for(const y of [Y-.1,15.6,17.2])k.cone(x,z,1.35,1.5,y,y+.25,8);for(let i=0;i<8;i++){const g=side(x,z,1.16,E.turn+i*45,.6);block(g,.1,.5,15.9,17,.12)}});loose('#7f9a8c',PLAIN,()=>{k.cone(x,z,1.35,.95,17.45,18.1,10);k.cone(x,z,.95,.35,18.1,18.7,10)});statue?m.figure(x,18.6,z,2.8,{ink:BRONZE,turn:354}):urn(p,18.6,1.7,'#7f9a8c')}
    cap(P(-l+.9,-h+.9),true);cap(P(-l+.9,h-.9),false)
    // Open houses of stone on the corners to the south.
    for(const v of [-h+.75,h-.75]){const [x,z]=P(l-.7,v),b=(a,y0,y1)=>k.solid(round(x,z,a*.7071,4,E.turn+45),y0,y1);b(1.9,Y,Y+1.4);for(const [a,c] of [[-.6,-.6],[.6,-.6],[.6,.6],[-.6,.6]]){const q=P(l-.7+a,v+c);k.solid(round(...q,.28,4,E.turn+45),Y+1.4,Y+3.8)}b(1.95,Y+3.7,Y+4.2);loose(TRIM,PLAIN,()=>{b(2.2,Y+4.2,Y+4.4);k.cone(x,z,1.3,.35,Y+4.4,Y+5,4)});urn([x,z],Y+4.9,2)}
    // Roof: a cut pyramid with a crest, and the spire of lead.
    const r=(a,b,y)=>box(-a,-b,a,b).map(p=>at(p,y)),a=r(l-.6,h-.5,Y+.3),b=r(2.3,1.3,21);k.using({ink:'#8a8f8e',kind:SLATE},()=>{for(let i=0;i<4;i++)o.up(a[i],a[(i+1)%4],b[(i+1)%4],b[i])});k.using({ink:LEAD,kind:PLAIN},()=>k.solid(box(-2.3,-1.3,2.3,1.3),20.9,21.15));loose(LEAD,PLAIN,()=>{for(let i=0;i<4;i++)k.beam(a[i],b[i],.24,.2);for(const f of facesOf(box(-2.3,-1.3,2.3,1.3).reverse())){for(let u=.3;u<f.long;u+=.5)k.beam(spot(f,u,0,21.1),spot(f,u,0,21.7),.07);block(f,0,f.long,21.6,21.72,.04,-.04)}});for(const p of box(-2.3,-1.3,2.3,1.3))urn(p,21,1.5,LEAD)
    const [x,z]=P(0,0),L='#59646b';loose(L,PLAIN,()=>{k.cone(x,z,1.35,.95,19.5,22.2,8);k.cone(x,z,1.15,1.15,22.2,22.5,8);k.cone(x,z,.4,.4,22.4,25.6,8);for(let i=0;i<8;i++){const t=(i+.5)/8*6.2832,q=(c,y)=>[x+Math.sin(t)*c,y,z-Math.cos(t)*c];k.beam(q(.9,22.4),q(.85,25.4),.2);k.beam(q(1.2,25.6),q(1.2,27.2),.09);k.cone(...[q(1.2,0)].map(p=>[p[0],p[2]])[0],.12,.02,26.9,27.8,5)}k.cone(x,z,1.05,1.05,24.9,25.2,8);k.cone(x,z,1,1.4,25.4,25.9,8);k.cone(x,z,1.35,1.35,25.9,26.05,8);k.cone(x,z,.85,.8,26,27,8);k.cone(x,z,.95,.08,27,32.2,8)})
    loose('#50565a',IRON,()=>{k.cone(x,z,.09,.04,32,35.6,6);k.beam([x-.7,33.8,z],[x+.7,33.8,z],.08);k.beam([x-.15,35.7,z],[x+.4,35.8,z],.1,.3)})
    // The round choir over the water.
    const [cx,cz]=P(9,0),R=4.9,bs=[E.turn-55,E.turn-15,E.turn+25],ring=drum(cx,cz,R,[...bs,E.turn-90,E.turn+65].map(b=>[b,1.7]),32),A_=[];for(const b of [E.turn-90,E.turn-35,E.turn+20,E.turn+75]){const f=side(cx,cz,R,b,1.7);A_.push([side(cx,cz,R,bs.concat(E.turn-90,E.turn+65).sort((p,q)=>Math.abs(p-b)-Math.abs(q-b))[0],1.7).at(.85),-3.6,'round',.6,1.9,.5,'dark']);void f}
    const E90=side(cx,cz,R,E.turn-90,1.7);A_.push(...bow(E90,.85,3,1.1,3.3,{bars:false}));k.solid(ring,-4,8.2,{openings:A_});k.using({ink:OLD,kind:ASHLAR},()=>k.cone(cx,cz,R+1.3,R+.1,-9,-3.9,32));loose(TRIM,PLAIN,()=>{k.cone(cx,cz,R+.1,R+.4,1.5,1.9,32);k.cone(cx,cz,R+.05,R+.55,8,8.5,32);for(let i=0;i<8;i++){const b=E.turn+22.5+i*45,f=side(cx,cz,R-.05,b,1.1);block(f,0,1.1,-4,8,.22);block(f,.1,1,-9,-3.9,1.35,-.1,.3);block(f,-.05,1.15,7.9,8.5,.7);block(f,.4,.7,8,8.3,1.9);urn(f.at(.55,.1),8.5,2.4)}})
    const list=[];for(let i=0;i<=7;i++){const a=i/7*1.35;list.push([(R+.1)*Math.cos(a)**.95,8.5+Math.sin(a)*3.6])}o.bell(cx,cz,list,{n:32,ink:'#6d7072'});loose(TRIM,PLAIN,()=>{k.cone(cx,cz,1.2,.8,11.9,12.4,10);k.cone(cx,cz,.75,.7,12.4,14,10);k.cone(cx,cz,1,1,14,14.2,10);k.cone(cx,cz,.75,.3,14.2,15,10);k.cone(cx,cz,.15,.12,15,16,6);k.beam([cx-.4,15.6,cz],[cx+.4,15.6,cz],.18)})
    // Small round turret beside the arcade.
    const [tx,tz]=P(-5,-h-.6),q=1.9,tr=drum(tx,tz,q,[[E.turn-90,1.2]],24);k.solid(tr,1.8,8,{openings:bow(side(tx,tz,q,E.turn-90,1.2),.6,4,.55,2,{bars:false,rim:.2})});loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)k.cone(tx,tz,.7+i*.33,1+i*.33,.2+i*.42,.62+i*.42,20);k.cone(tx,tz,q+.05,q+.4,7.6,8,24);k.cone(tx,tz,q+.05,q+.25,3,3.25,24)});o.bell(tx,tz,[[q+.1,8],[q*.8,9.1],[q*.35,9.9],[.1,10.1]],{n:20});urn([tx,tz],10,1.8);for(let i=0;i<5;i++)urn(side(tx,tz,q,E.turn-170+i*40,.4).at(.2,.1),8,1.2)
  })
  // The low wing between chapel and gallery, over a terrace with vases.
  const G=A,{N:n_,S:s_}=sides(G)
  k.using(story(['Gallery to the chapel','Galerie zur Kapelle'],['A low gallery links the great wing with the chapel. Below its terrace an arcade opens to the court of the Small Château.','Eine niedrige Galerie verbindet den großen Flügel mit der Kapelle. Unter ihrer Terrasse öffnet sich eine Arkade zum Hof des Kleinen Schlosses.']),()=>{
    const f=s_(1.9,20,40),c=n_(-3,20,38),O=[],s=s_(5.3,20,46);for(const u of [22.4,26.2,30,33.8,37.4])O.push(...bow(f,f.c(u),3,1.25,2.9,{bars:true,legs:true}));for(const u of [23,27.4,31.8])O.push(...bow(c,c.c(u),2.9,1.5,2.9,{legs:true}))
    k.solid(G.box(20,-3,40,1.9),-9,8,{openings:O});for(const h of [f,c]){cornice(h,8,{out:.4});o.lines(h,[[2.4,.2,.14]])}for(const u of [24.3,28.1,31.9,35.6]){loose('#8b8370',PLAIN,()=>block(f,f.c(u)-.3,f.c(u)+.3,3.4,5.2,.02));loose(TRIM,PLAIN,()=>m.arch(f,f.c(u),3.4,5.2,.32,.12,.1,8))}
    k.using({ink:'#a7b6b8',kind:PLAIN},()=>{const a=G.box(20.2,-2.7,39.8,1.6).map(p=>at(p,8.05)),b=G.box(21.6,-1.2,38.4,.1).map(p=>at(p,8.9));for(let i=0;i<4;i++)o.up(a[i],a[(i+1)%4],b[(i+1)%4],b[i]);o.up(...b)})
    const Q=[];for(let i=0;i<9;i++)Q.push(...bow(s,1.7+i*2.55,-4.9,1.5,3.3,{rim:.3,legs:false}));k.solid(G.box(20,1.8,46,5.3),-9,2,{openings:Q,top:['#c9c0aa',PAVING]});o.lines(s,[[-1,.18,.14],[1.7,.32,.3]]);loose(TRIM,PLAIN,()=>{for(let i=0;i<10;i++)block(s,.2+i*2.55,.7+i*2.55,-5,1.7,.14)});k.solid([s.at(0,.05),s.at(s.long,.05),s.at(s.long,-.3),s.at(0,-.3)],2,2.5)
    for(let i=0;i<10;i++){const [x,z]=s.at(.6+i*2.55,-.15);loose('#59605c',PLAIN,()=>{k.cone(x,z,.25,.12,2.5,2.75,8);k.cone(x,z,.12,.42,2.75,3.3,9);k.cone(x,z,.42,.2,3.3,3.7,9);k.cone(x,z,.32,.32,3.7,3.8,9)})}
    const e=sides(G).E(46,1.8,5.3);o.lines(e,[[1.7,.32,.3]])
  })
  void win;void rod;function f_(f){return f.long}
}

/** The Small Château: three wings around a low court, built for Anne de Montmorency by Jean Bullant. */
function small(k,m,o,{win,bow,ped,dorm,flue,cornice,pil,panel,urn,slope,spot,stairs,crest,rod}){
  const {loose,block}=m,{P,box}=A,{N,S,E:Ea,W}=sides(A)
  k.using(story(['Small Château','Kleines Schloss'],['The Renaissance château that Jean Bullant built for the Constable Anne de Montmorency from 1557. It outlived the Revolution, when the Great Château beside it was pulled down.','Das Renaissanceschloss, das Jean Bullant ab 1557 für den Konnetabel Anne de Montmorency baute. Es überstand die Revolution, in der das Große Schloss daneben abgerissen wurde.']),()=>{
    // Wing to the garden: nine arches below, nine windows above that break through the eaves.
    const f=W(-3.4,6.2,41.4),c=Ea(12.4,6.2,34),e=S(41.4,-3.4,5),O=[],vs=Array.from({length:9},(_,i)=>8.4+i*3.93)
    vs.forEach((v,i)=>{const u=f.c(v);O.push(...bow(f,u,-5.1,i>7?2.3:1.6,3.3,{rim:.26}));loose(TRIM,PLAIN,()=>m.arch(f,u,-1.9-.3,-2.2,1.35,.22,.12,10));O.push(...win(f,u,.1,i>7?1.75:1.5,3.95,{cross:[],n:2,panes:4,rim:.14}));dormHead(f,u,2.4,i%2?'tri':'arc',DARK)
      if(i<8){pil(f,u+1.96,-.2,3.6,.5);loose(TRIM,PLAIN,()=>block(f,u+1.96-.3,u+1.96+.3,-3.9,-3.5,.35));const [x,z]=f.at(u+1.96,.25);loose('#f1ede2',PLAIN,()=>{k.cone(x,z,.1,.12,-3.5,-3.3,7);k.cone(x,z,.12,.3,-3.3,-2.95,7);k.cone(x,z,.16,.12,-2.95,-2.5,7)})}})
    const cs=[11.2,14.8,18.4,22,25.6,29.2];for(const [i,v] of cs.entries()){const u=c.c(v);O.push(...bow(c,u,-4.9,1.45,3.1,{rim:.3}),...win(c,u,.5,1.4,3.5,{cross:[.55],rim:.14}));dormHead(c,u,2.2,i%2?'arc':'tri',DARK);if(i<5)loose('#4b4f4a',PLAIN,()=>{const [x,z]=c.at(u-1.8,.3);k.cone(x,z,.12,.3,-2.9,-2.5,7);k.cone(x,z,.16,.12,-2.5,-2.05,7)})}
    O.push(...win(e,e.c(.3),-3.9,1.9,3,{cross:[.45]}),...win(e,e.c(.3),.6,1.7,3.2,{cross:[.55]}));dormHead(e,e.c(.3),2.6,'tri',DARK);for(const u of [-2.9,-1.7,2.3,4.4])pil(e,e.c(u),-4.4,4,.5)
    k.solid(box(-3.4,6.2,12.4,34.2),-9,4.7,{openings:O});k.solid(box(-3.4,34,5,41.4),-9,4.7,{openings:O})
    for(const g of [f,c,e]){o.lines(g,[[-.75,.2,.14]]);cornice(g,4.8,{out:.4,teeth:false})}k.using({ink:OLD,kind:ASHLAR},()=>block(e,0,e.long,-9,-5,.1,-.1,.9))
    stairs(f,17.6,34,-6.1,-5.1,1.5)
    const q=(u,v,y)=>[P(u,v),y];slope(DARK,q(-3.8,6,4.7),q(-3.8,41.8,4.7),q(2,37,11),q(2,6,11));slope(DARK,q(-3.8,41.8,4.7),q(5.4,41.8,4.7),q(2,37,11));slope(DARK,q(2,33.6,11),q(2,37,11),q(5.4,41.8,4.7),q(5.4,33.6,8));slope(DARK,q(9,6,11),q(9,31.6,11),q(12.8,34,4.7),q(12.8,6,4.7));slope(DARK,q(2,31.6,11),q(9,31.6,11),q(12,34.2,5),q(2,34.2,8))
    k.using({ink:'#8d8a8a',kind:CLOTH},()=>k.solid(box(2,6,9,31.6),10.7,11));loose(LEAD,PLAIN,()=>k.beam(at(P(2,6),11.05),at(P(2,37),11.05),.24,.18))
    for(const v of [17.4,25.9])flue(P(3.6,v),A.turn,10,13.2,2.2,1.2);flue(P(8.2,32.6),A.turn+90,8,13.4,1.8,1);flue(P(11.4,35.2),A.turn+90,4,12.6,1.8,1.1);rod(P(2,37),11,1.6)
    // Bell turret above the frontispiece in the corner of the court.
    const g=c.part(c.c(9.6),c.c(6.4),.1);dorm(c,c.c(8),4.7,3.1,1.9,{light:[1,1],lift:.4,cross:[],top:0,roof:DARK,deep:4});const [x,z]=P(9.6,8);k.using({ink:DARK,kind:SLATE},()=>k.cone(x,z,1.9,1,8.6,11,8));o.lantern(x,z,.95,10.8,15,{n:6,ink:'#69747b',tip:1.2});void g
  })
  function dormHead(f,u,w,kind,roof){k.solid([f.at(u-w/2,.05),f.at(u+w/2,.05),f.at(u+w/2,-.32),f.at(u-w/2,-.32)],4.6,5);ped(f,u,w+.3,4.95,kind);const p=f.part(u-w/2,u+w/2),q=p.at;loose(LEAD,PLAIN,()=>{k.solid([q(0,-.1),q(w,-.1),q(w,-1.9),q(0,-1.9)],4.7,5.3)});o.hip([q(0,-.05),q(0,-2.4),q(w,-2.4),q(w,-.05)],q(w/2,-.05),q(w/2,-2.4),5.25,5.75,{over:.04,gables:[1,1],ink:roof,ridge:LEAD})}
  k.using(story(['Wing to the lake','Flügel am See'],['Here lay the rooms of the Duke and Duchess of Aumale. A walk on small arches runs above the water.','Hier lagen die Gemächer des Herzogs und der Herzogin von Aumale. Über dem Wasser läuft ein Gang auf kleinen Bögen.']),()=>{
    const f=S(41.3,4,44),c=N(34,9,44),us=[9,15.4,21.8,28.2,34.6,40.8],O=[];for(const u of us){O.push(...win(f,f.c(u),-3.9,1.35,3.2,{cross:[.7],n:2}),...win(f,f.c(u),1,1.4,2.9,{cross:[.55]}));top(f,f.c(u))}
    for(const u of [18,23.4,28.8,34.2,39.4]){O.push(...win(c,c.c(u),.8,1.4,2.8,{cross:[.55]}));top(c,c.c(u))}
    k.solid(box(4,34,44,41.3),-9,4.2,{openings:O});for(const g of [f,c]){cornice(g,4.3,{out:.38,teeth:false});o.lines(g,[[.2,.2,.14]])}
    function top(g,u){const w=2;k.solid([g.at(u-w/2,.04),g.at(u+w/2,.04),g.at(u+w/2,-1.7),g.at(u-w/2,-1.7)],4.1,4.6);ped(g,u,w+.3,4.55,'tri');const p=g.part(u-w/2,u+w/2).at;o.hip([p(0,-.05),p(0,-2.8),p(w,-2.8),p(w,-.05)],p(w/2,-.05),p(w/2,-2.8),4.7,5.4,{over:.04,gables:[1,1],ink:DARK,ridge:LEAD})}
    o.hip(box(4,34,46,41.3),P(6,37.7),P(46,37.7),4.3,7.8,{over:.3,ink:DARK,gables:[0,1]});for(const u of [17,24.4,31.4])flue(P(u,34.7),A.turn+90,3,10.6,1.3,1);for(const u of [13,26,37])flue(P(u,38.6),A.turn,6.4,9,1.4,.9)
    // Low passage on the court side, and the walk above the water.
    k.solid(box(12.4,31.4,43.2,34.1),-9,-2,{openings:[...Array.from({length:8},(_,i)=>[N(31.4,12.4,43.2).at(3+i*3.5),-4.9,'rect',1.6,2,.4,'pane'])]});slope(DARK,[P(12.4,31.1),-2.1],[P(43.2,31.1),-2.1],[P(43.2,34.1),-.9],[P(12.4,34.1),-.9]);k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [12.45,43.15]){const q=[at(P(u,31.4),-2.1),at(P(u,34.1),-2.1),at(P(u,34.1),-.95)];k.polygon(q);k.polygon([...q].reverse())}})
    const w=S(43.4,5.4,42.8);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(5.4,41.2,42.8,43.4),-4.7,-4.1,{top:['#cfc6b0',PAVING]}));loose(TRIM,PLAIN,()=>{block(w,0,w.long,-4.3,-4.05,.15);const n=20,s=w.long/n;for(let i=0;i<=n;i++)block(w,Math.max(0,i*s-.25),Math.min(w.long,i*s+.25),-7.6,-4.6,.05,-.8);for(let i=0;i<n;i++)m.arch(w,(i+.5)*s,-5.5,-5.5,s/2-.3,.3,.04,6)});loose('#6e4a40',IRON,()=>{const n=60;k.beam(spot(w,0,-.15,-3.1),spot(w,w.long,-.15,-3.1),.09);k.beam(spot(w,0,-.15,-3.95),spot(w,w.long,-.15,-3.95),.06);for(let i=0;i<=n;i++)k.beam(spot(w,i*w.long/n,-.15,-4.1),spot(w,i*w.long/n,-.15,-3.1),i%6?.04:.09)})
  })
  k.using(story(['Pavilion of the Constable','Pavillon des Konnetabels'],['The front to the south-east with its great arch, pairs of columns and tall dormers is one of the first in France with columns over two storeys. It once looked at the drawbridge.','Die Front nach Südosten mit ihrem großen Bogen, Säulenpaaren und hohen Gauben gehört zu den ersten in Frankreich mit Säulen über zwei Geschosse. Einst schaute sie auf die Zugbrücke.']),()=>{
    const f=Ea(53,17,44),l=S(44,43,53),r=N(17,43,53),b=W(43,17,44),O=[],c=13.5
    for(const u of [5.6,21.4]){O.push(...win(f,u,-3,1.7,2.8,{cross:[.45],panes:4}),...[]);head(f,u)}for(const g of [l,r]){O.push(...win(g,5,-3,1.6,2.8,{cross:[.45],panes:4}));head(g,5);for(const u of [.6,1.9,8.1,9.4])pil(g,u,-3.4,2.8,.6);for(const u of [1.25,8.75])niche(g,u)}
    for(const u of [4.4,9.2,17.8,22.6])O.push(...win(b,u,-4.4,1.5,2.9,{cross:[.5]}),...win(b,u,1.2,1.5,2.9,{cross:[.55]}));O.push([b.at(c),-5,'round',1.7,3.2,.4,'door'],...win(b,c,1.2,1.5,2.9,{cross:[.55]}))
    k.solid(box(43,17,53,44),-9,4.3,{openings:O});for(const g of [f,l,r,b]){const q=g===f?[5.6,21.4]:g===b?[]:[5];let a=0;for(const u of [...q,1e3]){cornice(g,4.4,{out:.5,from:a,to:Math.min(g.long,u-1.35)});a=u+1.35}}for(const g of [f,l,r]){o.lines(g,[[.35,.22,.16],[-3.7,.3,.22]]);k.using({ink:OLD,kind:ASHLAR},()=>block(g,0,g.long,-9,-3.9,.18,-.1,.7))}
    for(const h of [f,l,r])o.lines(h,[[2.8,.3,.16]]);for(const u of [.8,2.5,24.5,26.2])pil(f,u,-3.4,2.8,.6);for(const u of [1.65,25.35])niche(f,u)
    // Middle: a bay with columns in pairs and a great arch over the eaves.
    const g=f.part(c-5.6,c+5.6,.75),L=11.2,d=L/2;k.solid([g.at(0),g.at(L),g.at(L,-2.6),g.at(0,-2.6)],-9,4.4,{openings:[...bow(g,d,-3.8,2.2,4,{back:'pane',rim:.3,legs:true}),...win(g,d,1.2,1.7,3.1,{cross:[.52],panes:4})]})
    loose('#6d7a72',IRON,()=>{for(let i=0;i<7;i++)block(g,d-1+i*.31,d-.96+i*.31,-3.7,.1,-.3,-.36)});loose('#4e5450',IRON,()=>{block(g,d-1.4,d+1.4,-2.9,-2.8,.5,.42);for(let i=0;i<9;i++)block(g,d-1.4+i*.34,d-1.36+i*.34,-3.8,-2.85,.5,.44)});loose(TRIM,PLAIN,()=>block(g,d-1.6,d+1.6,-4.1,-3.85,.7))
    for(const s of [-1,1])for(const e of [2.55,4.15]){const [x,z]=g.at(d+s*e,.55);loose(TRIM,PLAIN,()=>{k.box(g.frame(d+s*e,.5),1.05,1.05,-4,-3.2)});loose(TRIM,PLAIN,()=>{k.column(x,z,.3,-3.2,2.8,{n:12});for(let i=0;i<8;i++){const t=i/8*6.2832;k.cone(x+Math.sin(t)*.3,z-Math.cos(t)*.3,.045,.045,-1,2.6,4)}})}
    for(const s of [-1,1]){k.using({ink:OLD,kind:ASHLAR},()=>block(g,d+s*3.35-1.6,d+s*3.35+1.6,-9,-4,1.25,-.1,1.6));loose('#d5c9aa',PLAIN,()=>block(g,d+s*3.35-.35,d+s*3.35+.35,-1.5,2.4,.05));loose(TRIM,PLAIN,()=>{block(g,d+s*3.35-1.6,d+s*3.35+1.6,2.8,4.2,1.02);block(g,d+s*3.35-1.68,d+s*3.35+1.68,3.2,3.35,1.1);block(g,d+s*3.35-1.75,d+s*3.35+1.75,4.4,4.65,1.3)})}
    const top=g.part(0,L,.05),arc=[[d-2.6,4.4],[d+2.6,4.4]];for(let i=0;i<=16;i++){const a=i/16*Math.PI;arc.push([d+Math.cos(a)*2.6,5.1+Math.sin(a)*2.6])}
    k.plate(top.frame(d,-.4),[[-d,4.35],[d,4.35],[d,7.7],[0,9.2],[-d,7.7]],[arc.map(([a,b])=>[a-d,b])],.8);k.using({ink:'#e0d3b2',kind:ASHLAR},()=>k.solid([top.at(d-2.9,-1.1),top.at(d+2.9,-1.1),top.at(d+2.9,-1.4),top.at(d-2.9,-1.4)],4.3,8.2));loose(TRIM,PLAIN,()=>{m.arch(top,d,4.7,5.1,2.6,.4,.14,18);const p=(u,y)=>spot(top,u,.05,y);k.beam(p(-.3,7.8),p(d,9.35),.55,.3);k.beam(p(d,9.35),p(L+.3,7.8),.55,.3);for(const s of [-1,1]){block(top,d+s*4.1-1.5,d+s*4.1+1.5,7.55,7.85,.3);panel(top,d+s*4.1,5.2,1.5,2)}
      // Carved shield and figures under the arch.
      const h=top.part(0,L,-1.05);block(h,d-.7,d+.7,5.4,7,.25);for(const s of [-1,1]){k.beam(spot(h,d+s*.9,.2,5.2),spot(h,d+s*1.5,.2,6.5),.5,.4);k.beam(spot(h,d+s*1.5,.2,6.5),spot(h,d+s*.6,.2,7.1),.35,.3)}})
    o.hip([top.at(0,-.4),top.at(0,-6),top.at(L,-6),top.at(L,-.4)],top.at(d,-.4),top.at(d,-6),7.7,9.1,{over:.05,gables:[1,1],ink:DARK})
    o.hip([P(53,17),P(53,44),P(43,44),P(43,17)],P(48,21.4),P(48,39.6),4.4,11.6,{over:.45,ink:DARK})
    for(const v of [24.6,35.4])flue(P(47.2,v),A.turn,10.4,13.4,2,1.4);rod(P(48,30.5),11.6,6);for(const v of [21.4,39.6])urn(P(48,v),11.6,1.5,'#4a5055')
    for(const [u,v] of [[51,24],[51,37]]){loose(LEAD,PLAIN,()=>k.solid(box(u-1,v-.5,u+.2,v+.5),7,8.4));loose('#363e45',GLASS,()=>block(Ea(u+.2,v-.4,v+.4),0,.8,7.3,8.2,.03))}{const [x,z]=P(50.2,30.5);loose(TRIM,PLAIN,()=>{const f=Ea(50.4,29.7,31.3);m.arch(f,.8,9.2,9.2,.5,.3,.2,12,0,360);block(f,.05,1.55,8.3,8.7,.3,-1);block(f,.4,1.2,9.95,10.25,.25,-.5);void x;void z});loose(LEAD,PLAIN,()=>k.solid(box(48.4,29.9,50.35,31.1),8.3,9.9));loose('#363e45',GLASS,()=>{const f=Ea(50.4,29.7,31.3);k.polygon(Array.from({length:12},(_,i)=>spot(f,.8+Math.cos(i/12*6.2832)*.5,.05,9.2+Math.sin(i/12*6.2832)*.5)))})}
    function head(g,u){const w=2.7,h=g.part(u-w/2,u+w/2,.2);k.solid([h.at(0),h.at(w),h.at(w,-1.8),h.at(0,-1.8)],.9,6.9,{openings:o.cross(h,w/2,1.3,1.7,3.8,{n:2,cross:[.52],panes:4,deep:.16,rim:.2,post:.14,sill:true})});loose('#363e45',GLASS,()=>block(h,w/2-.65,w/2+.65,5.8,6.4,.02));loose(TRIM,PLAIN,()=>{for(const q of [.24,w-.24]){block(h,q-.2,q+.2,4.9,6.6,.32);block(h,q-.16,q+.16,4.2,4.9,.18)}block(h,0,w,5.35,5.6,.14)});ped(h,w/2,w+.4,6.7);const p=h.at;o.hip([p(0,-.05),p(0,-4),p(w,-4),p(w,-.05)],p(w/2,-.05),p(w/2,-4),6.9,7.7,{over:.05,gables:[1,1],ink:DARK,ridge:LEAD})}
    function niche(g,u){loose('#c9bb98',PLAIN,()=>{block(g,u-.32,u+.32,1.2,2.6,.02)});loose(TRIM,PLAIN,()=>{m.arch(g,u,1.2,2.6,.32,.1,.08,8);panel(g,u,-1.6,.8,.8)})}
    // The low bridge to the lawn.
    const a=[7.4,46],e=[14.8,64.6],h=face(a,e),B=h.long;k.using({ink:OLD,kind:ASHLAR},()=>{k.solid([h.at(-1,2.9),h.at(B,2.9),h.at(B,-2.9),h.at(-1,-2.9)],-5.2,-4.6,{top:['#cdc4b0',PAVING]});for(const u of [3,8.4,13.8])k.solid([h.at(u-.8,2.7),h.at(u+.8,2.7),h.at(u+.8,-2.7),h.at(u-.8,-2.7)],-9,-5.1)});for(const s of [1,-1]){const q=h.part(0,B,s*2.8);loose(TRIM,PLAIN,()=>{for(const u of [.3,5.7,11.1])for(const z of [1,-1])k.beam(spot(q,u+2.7-z*1.9,0,-6.6),spot(q,u+2.7-z*.2,0,-5.2),.5,.5)});loose('#e8e8e4',IRON,()=>{for(const y of [-4.1,-3.6])k.beam(spot(q,0,0,y),spot(q,B,0,y),.07);for(let i=0;i<=10;i++)k.beam(spot(q,i*B/10,0,-4.6),spot(q,i*B/10,0,-3.6),.08)});for(const u of [-.4,B+.4]){const [x,z]=q.at(u);loose(OLD,PLAIN,()=>k.solid(round(x,z,.75,4,45),-9,-3.7));loose('#c9d2cb',IRON,()=>{k.cone(x,z,.22,.07,-3.7,-3,8);k.cone(x,z,.07,.05,-3,-.8,7);k.cone(x,z,.14,.3,-.8,-.1,6);k.cone(x,z,.34,.04,-.1,.35,6)})}}
  })
  void crest
}

/** The terrace of the Constable with its statue, the great steps down to the garden, and the two guard houses. */
function terrace(k,m,o,{spot,beast,urn,cornice,ped,win}){
  const {loose,block}=m
  k.using(story(['Terrace of the Constable','Terrasse des Konnetabels'],['A wide terrace carries the way to the château. In its middle the Constable Anne de Montmorency rides in bronze.','Eine weite Terrasse trägt den Weg zum Schloss. In ihrer Mitte reitet der Konnetabel Anne de Montmorency in Bronze.']),()=>{
    k.using({ink:'#d6ccb4',kind:ASHLAR},()=>k.solid(TERRACE,-9,1,{top:[SAND,CLOTH]}));const T=TERRACE,edge=(i,j,y=1)=>{for(let q=i;q<j;q++){const f=face(T[(q+1)%T.length],T[q%T.length]);k.using({ink:'#d6ccb4',kind:ASHLAR},()=>k.solid([f.at(0,.05),f.at(f.long,.05),f.at(f.long,-.5),f.at(0,-.5)],y-.1,y+.75));loose(TRIM,PLAIN,()=>{block(f,-.1,f.long+.1,y+.7,y+.92,.16,-.62);block(f,0,f.long,y-.35,y-.05,.18)})}}
    edge(0,1);edge(2,4);edge(5,7);edge(8,12);edge(15,22);edge(23,29);edge(30,31)
    // Arched niches in the wall that faces the lawn, and in the south.
    for(const [a,b,us] of [[T[27],T[26],[5,14]],[T[18],T[17],[8,22,36]]]){const f=face(a,b);for(const u of us){loose('#4b463c',PLAIN,()=>{const p=[[-1.5,-4],[1.5,-4]];for(let i=0;i<=10;i++){const s=i/10*Math.PI;p.push([Math.cos(s)*1.5,-1.9+Math.sin(s)*1.5])}k.polygon(p.map(([x,y])=>spot(f,u+x,.05,y)))});loose(TRIM,PLAIN,()=>m.arch(f,u,-4,-1.9,1.5,.4,.14,12))}}
    // Great steps: down from the terrace to a landing, then a wide flight to the garden; two short flights from the sides.
    k.using({ink:'#d9d0bb',kind:PAVING},()=>{const q=turned(95.8,-4,112);const st=(u0,u1,v0,v1,y0,y1,c)=>{for(let i=0;i<c;i++){const a=v0+(v1-v0)*(i+1)/c;k.solid(q.box(u0,Math.min(v0+(v1-v0)*i/c,a),u1,Math.max(v0+(v1-v0)*i/c,a)),-9,y0+(y1-y0)*(i+1)/c)}};k.solid(q.box(-9.9,-15.5,9.9,-8),-9,-1.1);st(-9.9,9.9,0,-8,1,-1.1,12);st(-9.9,9.9,-15.5,-29.5,-1.1,-6.5,30);for(const s of [-1,1])for(let i=0;i<12;i++){const a=9.9+i*.68;k.solid(q.box(Math.min(s*a,s*(a+.7)),-15.5,Math.max(s*a,s*(a+.7)),-9.4),-9,-1.1+2.1*(i+1)/12)}
      for(const [u,v] of [[-9.9,-.6],[9.9,-.6],[-9.9,-29],[9.9,-29]]){const [x,z]=q.P(u,v),y=v<-9?-6.5:1;loose(TRIM,PLAIN,()=>{k.box(frame(x,z,112),1.8,2.6,y-.5,y+1.7);k.box(frame(x,z,112),2.1,2.9,y+1.7,y+1.95)});beast(x,y+1.95,z,1.5,22,'#d9d2c0',true)}})
    // Statue of the Constable.
    const [x,z]=[85.4,25],d=289,s=(l,w,y0,y1)=>k.box(frame(x,z,d),l,w,y0,y1);k.using({ink:'#eae4d4',kind:ASHLAR},()=>{s(7.4,5.6,.9,1.25);s(6.4,4.6,1.25,1.6);s(4.8,2.9,1.6,2.4);s(4.1,2.2,2.4,5.6);s(4.7,2.8,5.6,5.95)})
    const a=d*Math.PI/180,f=[Math.sin(a),-Math.cos(a)],r=[-f[1],f[0]],p=(l,w,y)=>[x+f[0]*l+r[0]*w,5.95+y,z+f[1]*l+r[1]*w],b=(q,w,l,h)=>k.beam(q,w,l,h);loose(BRONZE,PLAIN,()=>{b(p(-1.25,0,1.75),p(.9,0,1.95),.8,.95);b(p(.7,0,2.1),p(1.55,0,3.05),.42,.7);b(p(1.4,0,3.1),p(2.05,0,2.65),.3,.4);for(const w of [-.24,.24]){b(p(-1.1,w,1.6),p(-1.35,w,.85),.28);b(p(-1.35,w,.85),p(-1.2,w,0),.18)}b(p(.8,.24,1.6),p(.95,.24,0),.2);b(p(.8,-.24,1.7),p(1.5,-.24,1.4),.22);b(p(1.5,-.24,1.4),p(1.4,-.24,.8),.16);b(p(-1.3,0,2),p(-1.8,0,.8),.2,.3);b(p(-.1,0,2.3),p(-.05,0,3.3),.5,.6);k.cone(...[p(-.02,0,0)].map(q=>[q[0],q[2]])[0],.18,.2,9.3,9.75,8);k.cone(...[p(-.02,0,0)].map(q=>[q[0],q[2]])[0],.22,.04,9.65,9.95,8);for(const w of [-.45,.45])b(p(.05,w,2.35),p(.35,w,1.2),.22);b(p(0,.35,3.1),p(.5,.5,2.8),.17);b(p(0,-.35,3.1),p(.3,-.6,3.3),.17);b(p(.3,-.6,2.6),p(.35,-.62,4.5),.07)})
    for(const q of [[62,8],[55,24]])loose('#6b7a70',IRON,()=>{k.cone(q[0],q[1],.3,.1,1,1.8,8);k.cone(q[0],q[1],.08,.06,1.8,4.6,6);k.cone(q[0],q[1],.16,.36,4.6,5.4,6);k.cone(q[0],q[1],.38,.05,5.4,5.9,6)})
    // Curved walls beside the ramp, with stone hounds at their ends.
    const arc=(pts)=>{for(let i=0;i<pts.length-1;i++){const h=face(pts[i],pts[i+1]),y=(pts[i][2]+pts[i+1][2])/2;k.using({ink:'#d6ccb4',kind:ASHLAR},()=>k.solid([h.at(-.05,.3),h.at(h.long+.05,.3),h.at(h.long+.05,-.3),h.at(-.05,-.3)],y-4,y+.8));loose(TRIM,PLAIN,()=>k.beam([pts[i][0],pts[i][2]+.85,pts[i][1]],[pts[i+1][0],pts[i+1][2]+.85,pts[i+1][1]],.8,.2))}};arc([[46,74.4,1],[43.6,80,.2],[42.4,87,-.9],[43,99,-2.4]]);arc([[80.6,88.4,.9],[79.6,95,-.2],[75,102,-1.4],[67,108,-2.6]]);for(const [x,z,y] of [[43,100,-2.4],[66,108.4,-2.6]]){loose(TRIM,PLAIN,()=>{k.box(frame(x,z,20),2.4,1.8,y-1.5,y+1.9);k.box(frame(x,z,20),2.8,2.1,y+1.9,y+2.2)});beast(x,y+2.2,z,1.7,200,'#ded7c4')}
  })
  k.using(story(['Guard houses','Wachhäuser'],['Two small square houses with bell-shaped roofs flank the way in, their feet in the water.','Zwei kleine quadratische Häuser mit geschweiften Dächern stehen am Zugang, ihre Füße im Wasser.']),()=>{
    for(const [x,z] of [[-10.6,213.6],[31.6,229.4]]){const T=turned(x,z,107),ring=T.box(-3.6,-3.6,3.6,3.6),rs=[...ring].reverse(),O=[];for(const f of facesOf(rs))O.push(...win(f,3.6,-1.9,1.1,2.1,{cross:[.55]}));k.solid(ring,-9,.8,{openings:O,out:.5});for(const f of facesOf(rs)){cornice(f,.95,{out:.4,teeth:false});o.lines(f,[[-4,.25,.16]]);m.quoins(f,.05,-3.6,.4);m.quoins(f,f.long-.05,-3.6,.4)}
      m.hood(grow(rs,.4),[[0,.95],[.5,1.8],[1.5,2.7],[2.6,3.2],[3.5,4.1],[3.95,5]],{ink:SLATES,kind:SLATE,seams:0});for(const f of facesOf(rs)){const g=f.part(2.7,4.5,-.4);k.solid([g.at(0),g.at(1.8),g.at(1.8,-1.4),g.at(0,-1.4)],.9,2.1);loose(TRIM,PLAIN,()=>m.arch(g,.9,1.7,1.7,.42,.4,.14,10,0,360))}urn([x,z],4.7,1.6,LEAD)}
    // Railings and gate between the lawns.
    const f=face([-6,207.6],[20.4,211.6]);loose('#4d5753',IRON,()=>{for(let u=0;u<f.long;u+=.45){if(u>15.6&&u<24.6)continue;k.beam(spot(f,u,0,-3.6),spot(f,u,0,-1.3),.05)}for(const y of [-3.3,-1.6])for(const [a,b] of [[0,15.5],[24.6,f.long]])k.beam(spot(f,a,0,y),spot(f,b,0,y),.06)})
  })
  void ped
}

export const castle=surveyed({
  id:'chantilly',name:['Château de Chantilly','Schloss Chantilly'],place:['France','Frankreich'],spot:[2.48541,49.19389],zero:48,survey:170,office:'fr',park:150,reach:230,themes:[['5',['Renaissance','Renaissance']]],
  soil:{uGrass:'#657c43',uDry:'#7e8a54',uSoil:'#8a7d62',uRock:'#a39c88',uTree:'#3a5230',uPath:'#d6cbb2',uWater:'#4c5a3c'},
  clear:clearOf([...BARE,LAKE,TERRACE]),
  land:(x,z,y)=>within(LAKE,x,z)||within(BARE[0],x,z)?-9.5:within(TERRACE,x,z)?-8.6:within([[70,-34],[97,-24],[93,-17],[84,-17],[73,-28]],x,z)||within([[109,-17],[132,-11],[131,-5],[116,-5],[108,-9]],x,z)?-8.4:within([[88,-22],[111,-13],[104,2],[84,-6]],x,z)?-8.6:within([[128,-10],[136,-8],[124,31],[115,27]],x,z)?-5.1:within([[24,65],[51,76],[47,85],[20,73]],x,z)?-4.2:within([[99,96],[79,89],[76,95],[104,106],[121,52],[110,48]],x,z)?-4.6:y,
  look:{loose:true,wall:['#e2d8c1',6],trim:'#ebe3d2',windows:{wide:1,high:1.7,every:3.4,story:3.6},parts:[]},
  more,
  about:['The ground, the gardens and the outline of all wings come from the laser survey of the French mapping agency, and so do the heights of most roofs. Fronts, dormers, domes and chimneys are drawn by hand after photographs, to about half a metre. The spire of the chapel, the lanterns and the level of the lake are read off photographs. The fronts to the court of the Small Château are partly estimated, statues and carving are only hinted at. The inside and the Great Stables, which lie further west, are missing.','Gelände, Gärten und der Umriss aller Flügel stammen aus der Laservermessung des französischen Kartenamts, ebenso die Höhen der meisten Dächer. Fronten, Gauben, Kuppeln und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Der Dachreiter der Kapelle, die Laternen und die Höhe des Sees sind aus Fotografien abgelesen. Die Fronten zum Hof des Kleinen Schlosses sind teilweise geschätzt, Statuen und Bauschmuck nur angedeutet. Das Innere fehlt, ebenso die Großen Stallungen, die weiter westlich liegen.'],
  stages:[[2026,['Today','Heute'],['The Small and the Great Château in their lake.','Kleines und Großes Schloss in ihrem See.']]],
  mini:{view:[[0,4,0],140,30,150],foot:-7},
  home:[[2,4,4],138,17,150],
  sights:[[['Small Château','Kleines Schloss'],[0,2,46],148,9,62],[['Over the lake','Über den See'],[4,5,-36],22,6,88],[['Garden of the aviary','Garten der Volière'],[-18,3,-18],262,9,78],[['Gate and terrace','Tor und Terrasse'],[32,7,6],96,10,72],[['Great court','Großer Hof'],[4,7,-12],110,34,52],[['From above','Von oben'],[0,0,0],150,56,210]],
  story:[['The Orgemont family built a fortress on this rock after 1386. It came to the Montmorency by inheritance in 1484. From 1557 Jean Bullant built a Renaissance house beside it for the Constable Anne de Montmorency: the Small Château. The king took the estate in 1632 and gave it back in 1643, to the wife of the Prince of Condé. Her son, the Great Condé, had Le Nôtre lay out the gardens.','Die Familie Orgemont baute nach 1386 auf diesem Felsen eine Festung. 1484 erbten sie die Montmorency. Ab 1557 baute Jean Bullant daneben für den Konnetabel Anne de Montmorency ein Renaissancehaus: das Kleine Schloss. Der König zog den Besitz 1632 ein und gab ihn 1643 zurück, an die Frau des Fürsten von Condé. Ihr Sohn, der Große Condé, ließ Le Nôtre die Gärten anlegen.'],
    ['In the Revolution the estate was sold for its stones and the Great Château pulled down. Henri d’Orléans, Duke of Aumale, inherited Chantilly in 1830 as a child and lived in exile from 1848. After his return Honoré Daumet rebuilt the Great Château from 1875 for his collections. The duke, whose sons had died, left everything to the Institut de France. Chantilly opened to the public in 1898, a year after his death.','In der Revolution wurde der Besitz für seine Steine verkauft und das Große Schloss abgerissen. Henri d’Orléans, Herzog von Aumale, erbte Chantilly 1830 als Kind und lebte ab 1848 im Exil. Nach seiner Rückkehr baute Honoré Daumet ab 1875 das Große Schloss für seine Sammlungen neu. Der Herzog, dessen Söhne gestorben waren, vermachte alles dem Institut de France. 1898, ein Jahr nach seinem Tod, wurde Chantilly für Besucher geöffnet.']],
  sources:[['Château de Chantilly: history','https://chateaudechantilly.fr/en/history/a-domain-that-is-central-to-history/'],['Château de Chantilly: the Duke of Aumale (French)','https://chateaudechantilly.fr/app/uploads/2022/10/CHANTILLY-DUC-DAUMALE-ET-CHANTILLY-DP-Light.pdf'],['Château de Chantilly: file for teachers (French)','https://chateaudechantilly.fr/app/uploads/2021/06/ENS-Dossier-Pedagogique-Enseignants.pdf']]
})
