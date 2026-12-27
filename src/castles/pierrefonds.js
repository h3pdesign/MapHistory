import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,GLASS,grow,IRON,PAVING,PLAIN,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights and centres of the towers measured by laser. 0 is the court, the ditch lies 12 to 14 m lower.
// Every wing has its own turned plan: u runs along the wall. In A, B and C the court lies at larger v, in G the outside does.
const A=turned(-53.3,13.5,33.1),B=turned(-8.4,-55.5,119.9),C=turned(44.2,-25.3,197),G=turned(-53.3,13.5,119),K=turned(-25.3,35.9,125),Q=turned(8.4,18.3,118),H=turned(35.3,15.4,109),S=turned(35.4,15.4,225),V=turned(-40,45,96),X=turned(-41,78.3,111)
const STONE='#ebe1c8',TRIM='#eee5cf',FOOT='#cdc2a8',SLATES='#77737c',LEAD='#8b9197',VOID='#2f3032',BRONZE='#5f8f7c'
const BARE=[[[-74,87],[-24,92],[-20,114],[-74,110]],[[-62,8],[-16,-64],[-2,-64],[54,-34],[53,-18],[46,20],[14,62],[-6,64],[-34,54],[-36,40],[-62,22]],[[-64,22],[-32,34],[-32,54],[-52,54],[-64,42]],[[-52,70],[-30,70],[-30,88],[-52,88]],[[-24,-76],[-2,-76],[-2,-60],[-24,-60]]]
const CASTLE=[[-59,17],[-59,9],[-15,-60],[-4,-61],[48,-32],[51,-24],[43,18],[8,54],[1,60],[-8,56],[-29,43],[-34,33],[-47,21]]
const LAWN=[[-54.4,42],[-45,38.6],[-35.4,41.4],[-33,45.4],[-20,52.6],[-5.6,61],[-20.6,89],[-36.6,80],[-46,76.4],[-64,69.4]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
const sides=({F})=>({N:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),S:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),E:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),W:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const polar=([x,z],b,r)=>{const a=b/57.29578;return [x+Math.sin(a)*r,z-Math.cos(a)*r]}

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  outside(k,m,o,t);towers(k,m,o,t);lodging(k,m,o,t);north(k,m,o,t);east(k,m,o,t);chapel(k,m,o,t);keep(k,m,o,t);gate(k,m,o,t);barbican(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m
  const spot=(f,u,out,y)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  /** Stones in three steps that carry a gallery. */
  const consoles=(f,y,{a=0,b=f.long,out=.9,h=1.7,w=.42,every=.92}={})=>{const n=Math.max(1,Math.round((b-a)/every));loose(STONE,PLAIN,()=>{for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n;for(let j=0;j<3;j++)block(f,u-w/2,u+w/2,y+h*j/3,y+h*(j+1)/3+.01,out*(j+1)/3,-.05)}})}
  const slits=(f,us,y,h=1.1)=>loose(VOID,PLAIN,()=>{for(const u of us)block(f,u-.06,u+.06,y,y+h,.025)})
  const holes=(f,us,y,w=.85,h=.95)=>{loose(TRIM,PLAIN,()=>{for(const u of us)block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.1)});return us.map(u=>[f.at(u),y,'rect',w,h,.35,'dark'])}
  /** A breastwork with merlons on an open line. */
  const battle=(f,y,{a=0,b=f.long,inset=0,breast=.9,high=.95,merlon=1.55,gap=.75,thick=.45}={})=>{const n=Math.max(1,Math.round((b-a+gap)/(merlon+gap))),s=(b-a+gap)/n;const q=(u,v,y0,y1,e=0)=>k.solid([f.at(u,-inset+e),f.at(v,-inset+e),f.at(v,-inset-thick-e),f.at(u,-inset-thick-e)],y0,y1);q(a,b,y-.05,y+breast);for(let i=0;i<n;i++){const u=a+i*s,v=u+s-gap;q(u,v,y+breast-.02,y+breast+high);loose(TRIM,PLAIN,()=>q(u-.04,v+.04,y+breast+high-.02,y+breast+high+.13,.07));if(v-u>1.2)slits(f.part(0,f.long,-inset),[(u+v)/2],y+breast-.45,1)}}
  /** The covered wall walk before a wall: corbels, a gallery with windows, a slate roof. y0: foot of the corbels, eave and top of the roof. */
  const walk=(f,{y0=5.6,eave=10.4,top=12.4,a=0,b=f.long,out=.9,back=1.1,every=2.7}={})=>{
    consoles(f,y0,{a,b,out});const n=Math.max(1,Math.round((b-a)/every)),us=Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n),g=f.part(a,b,out),ga=us.map(u=>u-a),y=y0+1.68
    k.solid([g.at(0),g.at(g.long),g.at(g.long,-out-.3),g.at(0,-out-.3)],y,eave,{openings:holes(g,ga,eave-1.35)});o.lines(g,[[y,.24,.12]]);loose(TRIM,PLAIN,()=>block(g,0,g.long,eave-.2,eave,.14));slits(g,us.slice(1).map((u,i)=>(u+us[i])/2-a),y+.7)
    const p=(u,e,h)=>spot(f,u,e,h);k.using({ink:SLATES,kind:SLATE},()=>{o.up(p(a,out+.28,eave-.08),p(b,out+.28,eave-.08),p(b,-back,top),p(a,-back,top))});k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [a+.01,b-.01]){const q=[p(u,out,eave-.05),p(u,-.2,eave-.05),p(u,-.2,eave+(top-eave)*.55)];k.polygon(q);k.polygon([...q].reverse())}})
  }
  /** A gable that climbs in steps, as a wall across f. */
  const steps=(f,y,top,{n=6,thick=.8,mid=f.long/2,flat=1.4,from=0,to=f.long,chimney}={})=>{const q=(a,b,y0,y1,e=0)=>k.solid([f.at(a,.02+e),f.at(b,.02+e),f.at(b,-thick-e),f.at(a,-thick-e)],y0,y1),h=(top-y)/n;for(let i=0;i<n;i++){const t=i/n,a=from+(mid-flat/2-from)*t,b=to-(to-mid-flat/2)*t;q(a,b,y+h*i-.02,y+h*(i+1));loose(TRIM,PLAIN,()=>{const c=from+(mid-flat/2-from)*(i+1)/n,d=to-(to-mid-flat/2)*(i+1)/n;q(a-.06,Math.min(c+.05,b),y+h*(i+1)-.02,y+h*(i+1)+.16,.08);q(Math.max(d-.05,a),b+.06,y+h*(i+1)-.02,y+h*(i+1)+.16,.08)})}if(chimney)stackAt(f.at(mid,-thick/2),f.turn,top-1,top+chimney)}
  /** A chimney of the Middle Ages: a shaft, a ring and a cap with a slope. */
  const stackAt=([x,z],turn,y0,y1,l=1.3,w=.95)=>{const g=e=>{const f=frame(x,z,turn);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[f.x+a*(l/2+e)*f.ux-b*(w/2+e)*f.uz,f.z+a*(l/2+e)*f.uz+b*(w/2+e)*f.ux])};k.solid(g(0),y0,y1-.5);loose(TRIM,PLAIN,()=>{k.solid(g(.12),y1-1.5,y1-1.3);k.solid(g(.16),y1-.55,y1-.25);k.solid(g(.04),y1-.25,y1)});loose('#33302c',PLAIN,()=>k.solid(g(-.2),y1-.05,y1+.02))}
  /** A gothic dormer with a pointed gable and leaves along its edges. u, y: foot; w wide. */
  const dorm=(f,u,y,{w=2.2,h=2.9,crest=2.6,n=2,light=[1.35,2.1],lift=.5,deep=4}={})=>{const g=f.part(u-w/2,u+w/2),q=g.at,c=w/2,top=y+h+crest;k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.4,y+h,{openings:o.cross(g,c,y+lift,light[0],light[1],{n,cross:[.6],rim:.1,post:.12,deep:.28,panes:2,sill:false})});m.gable(g,y+h-.02,top,{thick:.4,copeWide:.22});loose('#363e45',GLASS,()=>block(g,c-.28,c+.28,y+h+.3,y+h+.95,.015));o.hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),y+h,top-.25,{over:.04,gables:[1,1],ridge:SLATES})
    loose(TRIM,PLAIN,()=>{block(g,-.08,w+.08,y+h-.12,y+h+.08,.12);for(const s of [-1,1]){for(let i=1;i<4;i++){const t=i/4,p=spot(g,c+s*(w/2+.12)*(1-t),0,y+h+.15+crest*t);k.cone(p[0],p[2],.17,.05,p[1],p[1]+.34,5)}const p=spot(g,c+s*(w/2+.12),.05,0);k.cone(p[0],p[2],.17,.17,y+.2,y+h+.1,6);k.cone(p[0],p[2],.2,.02,y+h+.1,y+h+1.2,6)}const p=spot(g,c,-.1,0);k.cone(p[0],p[2],.13,.26,top-.1,top+.35,6);k.cone(p[0],p[2],.26,.03,top+.35,top+.85,6)})}
  /** A breastwork of pierced stone: crossed bars between posts. */
  const pierced=(f,y,{a=0,b=f.long,out=0,h=1.05}={})=>{loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/.62)),s=(b-a)/n;block(f,a,b,y,y+.16,out+.1,out-.2);block(f,a,b,y+h-.18,y+h,out+.12,out-.22);for(let i=0;i<n;i++){const u=a+i*s;k.beam(spot(f,u+.05,out-.05,y+.16),spot(f,u+s-.05,out-.05,y+h-.18),.13,.09);k.beam(spot(f,u+s-.05,out-.05,y+.16),spot(f,u+.05,out-.05,y+h-.18),.13,.09);if(i%4===0)block(f,u-.1,u+.1,y,y+h,out+.06,out-.18)}block(f,b-.2,b,y,y+h,out+.06,out-.18)})}
  /** A cornice with a leaf band. */
  const cornice=(f,y,{out=.35,a=0,b=f.long}={})=>loose(TRIM,PLAIN,()=>{block(f,a,b,y-.55,y-.42,.1);block(f,a,b,y-.42,y-.16,out*.5);block(f,a,b,y-.16,y,out,-.1,out*.7)})
  /** A crest of iron flowers on a ridge. */
  const crest=(a,b,y,h=.8)=>loose('#8e979c',IRON,()=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.7),p=(i,e)=>[a[0]+(b[0]-a[0])*i/n,y+e,a[1]+(b[1]-a[1])*i/n];k.beam(p(0,.12),p(n,.12),.07);k.beam(p(0,h*.62),p(n,h*.62),.05);for(let i=0;i<=n;i++){k.beam(p(i,0),p(i,h),.05);if(i<n){k.beam(p(i,.12),p(i+1,h*.62),.04);k.beam(p(i+1,.12),p(i,h*.62),.04)}}})
  /** A hero in a carved niche. */
  const hero=(f,u,y,h=2.7)=>{loose('#d8ccb0',PLAIN,()=>block(f,u-.62,u+.62,y-.1,y+h+.5,.03));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.75-.13,u+s*.75+.13,y-.3,y+h+.6,.2);m.arch(f,u,y+h-.1,y+h-.1,.6,.2,.26,8);block(f,u-.9,u+.9,y+h+.6,y+h+.8,.26);block(f,u-.9,u+.9,y-.45,y-.2,.45);block(f,u-.55,u+.55,y-.75,y-.45,.3)});const [x,z]=f.at(u,.28);m.figure(x,y-.2,z,h,{ink:'#e6dcc2',turn:f.turn===undefined?0:Math.atan2(f.n[0],-f.n[1])*57.29578})}
  /** A window with a cross of stone. */
  const win=(f,u,y,w,h,{n=2,cross=[.6],panes=3}={})=>o.cross(f,u,y,w,h,{n,cross,rim:.14,post:.14,deep:.38,panes,sill:true})
  /** Bars and circles in a pointed window. */
  const tracery=(f,u,y,w,h,n=3)=>loose(TRIM,PLAIN,()=>{const s=w/n,e=y+h*.55;for(let i=1;i<n;i++)block(f,u-w/2+i*s-.07,u-w/2+i*s+.07,y,e+.35,-.14,-.36);const g=f.part(0,f.long,-.2);for(let i=0;i<n;i++)m.arch(g,u-w/2+(i+.5)*s,e,e,s/2-.08,.1,.1,8);m.arch(g,u,y+h*.76,y+h*.76,w*.17,.1,.1,12,0,360);for(const q of [-1,1])m.arch(g,u+q*w*.24,y+h*.64,y+h*.64,w*.1,.08,.1,10,0,360)})
  const pointed=(f,u,y,w,h,{back='pane',deep=.5,ink=TRIM,rings=[.14]}={})=>{loose(ink,PLAIN,()=>{for(const E of rings){const s=y+h-w*.866,p=(a,e)=>{const r=w+e,t=a*Math.acos(w/2/r);return [-w/2+r*Math.cos(t),s+r*Math.sin(t)]};for(const q of [-1,1]){for(let i=0;i<6;i++){const [a,b]=p(i/6,E),[c,d]=p((i+1)/6,E);k.beam(spot(f,u+q*a,E*.3,b),spot(f,u+q*c,E*.3,d),.24,.24)}block(f,u+q*(w/2+E)-.12,u+q*(w/2+E)+.12,y,s,.12+E*.3)}}});return [[f.at(u),y,'pointed',w,h,deep,back]]}
  const cap=([x,z],r,y,top,{ink=SLATES,kind=SLATE,n=20,tip=1.5}={})=>{k.using({ink,kind},()=>k.cone(x,z,r,0,y,top,n));if(tip)m.finial(x,top-.3,z,tip)}
  return {spot,consoles,slits,holes,battle,walk,steps,stackAt,dorm,pierced,cornice,crest,hero,win,tracery,pointed,cap}
}

function towers(k,m,o,{slits,holes,hero,win,cap,stackAt,consoles}){
  const {loose,block}=m
  /** A great tower with two wall walks one above the other: the lower covered on corbels, the upper open behind merlons around the cone. */
  function tower(p,{r,g,d,foot=-14.5,y0,eave,top,floor,cone,tip,wins=[],statue,turret,flat=false,upper=8,lower=12,third,dorms=[],stone=false}){
    const [x,z]=p,shaft=drum(x,z,r,[...wins.map(([b,,w])=>[b,w+.5]),...statue===undefined?[]:[[statue,2]]],44),open=[]
    for(const [b,y,w,h] of wins){const f=side(x,z,r,b,w+.5);open.push(...h>1.7?win(f,f.long/2,y,w,h,{panes:3}):holes(f,[f.long/2],y,w,h))}
    k.solid(shaft,foot+6,y0+1.8,{openings:open});k.using({ink:FOOT,kind:ASHLAR},()=>k.cone(x,z,r+1.05,r+.03,foot-1.5,foot+7.5,44));if(statue!==undefined)hero(side(x,z,r,statue,2),1,y0-3.6)
    // Corbels, gallery with windows and slits, slate roof.
    k.corbels(round(x,z,r,44),y0,{out:g-r,high:1.75,wide:.44,every:.94});const bs=Array.from({length:lower},(_,i)=>(i+.5)*360/lower),ring=drum(x,z,g,bs.map(b=>[b,1.3]),48),F=b=>side(x,z,g,b,1.3)
    k.solid(ring,y0+1.72,eave,{openings:bs.flatMap(b=>holes(F(b),[.65],eave-1.55,.85,.95))});loose(TRIM,PLAIN,()=>{k.cone(x,z,g+.03,g+.16,y0+1.72,y0+1.98,44);k.cone(x,z,g+.03,g+.2,eave-.24,eave,44)});for(const b of bs)slits(side(x,z,g+.02,b+180/lower,.6),[.3],y0+2.5,1.15)
    k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,g+.3,d-.05,eave-.08,top,48));if(!flat)loose(LEAD,PLAIN,()=>{for(let i=0;i<lower;i++){const [a,b]=polar(p,i*360/lower,(g+d)/2);k.cone(a,b,.14,.05,(eave+top)/2-.1,(eave+top)/2+.42,5)}})
    // The upper drum.
    const us=Array.from({length:upper},(_,i)=>(i+.3)*360/upper);k.solid(drum(x,z,d,us.map(b=>[b,1.2]),44),top-1,floor,{openings:us.flatMap(b=>holes(side(x,z,d,b,1.2),[.6],top+(floor-top)*.32,.8,.95))});loose(TRIM,PLAIN,()=>{k.cone(x,z,d+.02,d+.14,floor-.75,floor-.6,44);k.cone(x,z,d+.05,d+.42,floor-.45,floor-.05,44)})
    const R=d+.32;k.solid(round(x,z,R,44),floor-.1,floor+.12,{top:['#a9a69c',PAVING]});k.parapet(round(x,z,R,36),floor+.05,{thick:.42,breast:.95,high:.95,merlon:1.7,gap:.8,loops:true})
    if(third){const [q,h]=third;k.solid(round(x,z,q,36),floor,h);loose(TRIM,PLAIN,()=>{k.cone(x,z,q+.05,q+.36,h-.35,h,36);k.cone(x,z,q+.03,q+.12,h-1.1,h-.95,36)});k.parapet(round(x,z,q+.25,32),h-.02,{thick:.4,breast:.85,high:.9,merlon:1.4,gap:.7,loops:false});for(let i=0;i<6;i++){const f=side(x,z,q,i*60+10,1.6);loose(VOID,PLAIN,()=>{for(const u of [.5,1.1])block(f,u-.2,u+.2,floor+2.4,floor+4,.05)});loose(TRIM,PLAIN,()=>{for(const u of [.5,1.1])m.arch(f,u,floor+2.4,floor+4,.2,.12,.1,6);block(f,.1,1.5,floor+2.2,floor+2.4,.14)})}}
    if(cone){k.solid(round(x,z,cone,40),floor,floor+.5);k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,cone+.28,.12,floor+.35,tip,48));loose(LEAD,PLAIN,()=>{for(const [t,n] of [[.2,14],[.48,9],[.72,6]])for(let i=0;i<n;i++){const [a,b]=polar(p,(i+.5)*360/n,cone*(1-t)+.02),y=floor+.35+(tip-floor-.35)*t;k.cone(a,b,.12,.04,y,y+.45,5)}k.cone(x,z,.42,.1,tip-.8,tip+.3,10)});m.finial(x,tip,z,2.8)}
    if(turret){const [b,e,q,h,c]=turret,n=polar(p,b,e);k.solid(round(...n,q,16),top-3,h);loose(TRIM,PLAIN,()=>k.cone(...n,q+.03,q+.28,h-.3,h,16));slits(side(...n,q,b-90,.5),[.25],h-2,1.1);cap(n,q+.35,h-.02,c,{ink:stone?'#c9bfa6':SLATES,kind:stone?ASHLAR:SLATE})}
    for(const b of dorms){const f=side(x,z,g-.35,b,1.5),q=f.at;k.solid([q(.1),q(1.4),q(1.4,-1.6),q(.1,-1.6)],eave-.3,eave+1.25);loose(VOID,PLAIN,()=>block(f,.45,1.05,eave+.35,eave+1.05,.03));m.gable(f.part(.1,1.4),eave+1.2,eave+2.3,{thick:.25,copeWide:.16});o.hip([q(.1,-.1),q(.1,-2),q(1.4,-2),q(1.4,-.1)],q(.75,-.1),q(.75,-2),eave+1.25,eave+2.15,{over:.04,gables:[1,1],ridge:SLATES})}
  }
  const w=(list)=>list
  k.using(story(['Towers of the heroes','Türme der Helden'],['Eight great towers carry the names and statues of heroes: Caesar, Charlemagne, Arthur, Alexander, Hector, Joshua, Judas Maccabaeus and Godfrey. Two wall walks run around each of them, one above the other.','Acht große Türme tragen Namen und Standbilder von Helden: Cäsar, Karl der Große, Artus, Alexander, Hektor, Josua, Judas Makkabäus und Gottfried. Um jeden laufen zwei Wehrgänge übereinander.']),()=>{
    const low={y0:10.8,eave:16.2,top:18.8,floor:22}
    tower([-53.3,13.5],{r:5.1,g:6,d:4.8,...low,floor:21.8,cone:3.75,tip:31,statue:252,dorms:[120,188,245,300],stone:true,turret:[78,4.7,1.55,26,30],wins:w([[270,-1,.8,1.1],[196,5.6,.75,1.2],[285,6.4,.75,1.2],[225,-4,.75,1.2]])})
    stackAt(polar([-53.3,13.5],125,3.9),125,20,27.6)
    tower([-32.9,-18.7],{r:5.7,g:6.7,d:5.1,...low,y0:10.4,floor:21.4,third:[4.15,29.2],statue:300,wins:w([[325,4,.7,1.1],[275,1,.7,1.1]]),lower:14})
    {const [a,b]=polar([-32.9,-18.7],115,3.5);k.solid(round(a,b,1.25,14),21,31);loose(TRIM,PLAIN,()=>k.cone(a,b,1.28,1.5,30.7,31,14));cap([a,b],1.5,30.98,34.4,{ink:'#c9bfa6',kind:ASHLAR})}
    tower([-8.4,-55.5],{r:5.2,g:6.15,d:4.95,...low,cone:4,tip:32.3,statue:335,turret:[160,4.7,1.25,26,31],wins:w([[20,5,.75,1.2],[290,4,.75,1.2],[352,-2,.75,1.1]])});stackAt(polar([-8.4,-55.5],205,3.9),205,21,28)
    tower([19.2,-43],{r:5.9,g:6.8,d:5.45,...low,cone:0,tip:0,statue:32,wins:w([[8,4,.8,1.2],[55,0,.8,1.2]]),lower:14,flat:true});k.using({ink:'#b7b4aa',kind:PLAIN},()=>k.solid(round(19.2,-43,4.3,30),22,23.9));stackAt([19.8,-39.6],30,22,26.4)
    tower([44.1,-25.4],{r:5.8,g:6.75,d:5.25,...low,top:19.2,floor:22.6,cone:4.25,tip:33,statue:70,turret:[262,5.6,1.5,26,32],wins:w([[50,4,.8,1.2],[100,1,.8,1.2]])});for(const b of [30,130])stackAt(polar([44.1,-25.4],b,4),b,22,28.4)
  })
  k.using(story(['Towers of Charlemagne and Caesar','Türme Karls des Großen und Cäsars'],['The two strongest towers stand before the keep, with its rooms for the emperor behind them. Their slate cones rise 46 m above the court.','Die beiden stärksten Türme stehen vor dem Donjon mit den Räumen des Kaisers. Ihre Schieferkegel ragen 46 m über den Hof.']),()=>{
    const big={r:7.9,g:8.85,d:7.05,y0:23.2,eave:28.6,top:31.2,floor:35.4,cone:5.9,tip:46.6,lower:18,upper:11}
    tower([-25.3,35.9],{...big,foot:-13,statue:212,wins:w([[210,12.6,1.25,3],[178,5.2,1.25,3],[245,5.4,1.25,3]])});stackAt(polar([-25.3,35.9],80,6),80,35,42.4)
    tower([-.6,51.4],{...big,foot:-11.5,statue:196,wins:w([[140,13.4,1.25,3],[136,6.8,1.25,3],[165,-2,.8,1.4]])});for(const [b,h] of [[250,42],[20,43]])stackAt(polar([-.6,51.4],b,6),b,35,h)
    // The tall stair towers beside them.
    {const c=[-27.1,26.6],T=turned(...c,119),b=T.box(-2.15,-2.15,2.15,2.15),e=T.box(-2.75,-2.75,2.75,2.75);k.solid(b,-9,46);for(const f of facesOf([...b].reverse())){consoles(f,43.4,{out:.6,h:1.5,every:.85,w:.3});slits(f,[2.1],38);slits(f,[2.1],30);slits(f,[2.1],22);loose(TRIM,PLAIN,()=>block(f,0,f.long,33,33.2,.1))}k.solid(e,44.9,47,{top:['#a9a69c',PAVING]});k.parapet(e,46.9,{thick:.4,breast:.8,high:.95,merlon:1.4,gap:.7,loops:false});const t=polar(c,55,2.9);k.solid(round(...t,1.75,16),-1,50.4);loose(TRIM,PLAIN,()=>k.cone(...t,1.78,2.05,50.1,50.4,16));cap(t,2.1,50.38,56.6,{ink:'#c9bfa6',kind:ASHLAR,tip:1})}
    {const c=[5.7,45],b=round(...c,2.4,6,15),e=round(...c,3.05,6,15);k.solid(b,-13,47.6);for(const f of facesOf(b)){consoles(f,45.2,{out:.55,h:1.5,every:.8,w:.3});slits(f,[f.long/2],40);slits(f,[f.long/2],24)}k.solid(e,46.7,48.6,{top:['#a9a69c',PAVING]});k.parapet(e,48.5,{thick:.4,breast:.8,high:.95,merlon:1.2,gap:.7,loops:false});m.finial(...at(c,49),5)}
  })
}

/** The great lodging in the west with the hall of the Preuses, and the open gallery along the court. */
function lodging(k,m,o,{walk,battle,steps,stackAt,dorm,pierced,cornice,crest,win,slits,holes,spot,consoles}){
  const {loose,block}=m,{P,box}=A,{N,S:So,W}=sides(A)
  k.using(story(['Great lodging','Großer Wohnbau'],['The hall of the Preuses fills the upper floor: 52 m long, 9.50 m wide. Along the court run a vaulted walk and a glazed gallery one above the other.','Der Saal der Preuses füllt das Obergeschoss: 52 m lang, 9,50 m breit. Zum Hof liegen ein gewölbter Gang und eine verglaste Galerie übereinander.']),()=>{
    const f=N(0,5,79),c=So(13.3,10,67),g=So(17,14.2,64.6),O=[],e=[];for(let u=11;u<76;u+=6.5)if(Math.abs(u-37.5)>7)e.push(...holes(f,[f.c(u)],3.2,.7,1.2));for(const u of [14,26,48,60,70])e.push(...holes(f,[f.c(u)],-3,.6,1))
    const B0=15.5,L=4.05,us=Array.from({length:12},(_,i)=>B0+(i+.5)*L);for(const u of us)for(const s of [-1,1])O.push(...win(c,c.c(u)+s*.74,9.3,1.02,3.7,{n:1,cross:[.62],panes:3}))
    k.solid(box(8.6,0,79,13.3),-15.5,14.4,{openings:[...e,...O]});k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,f.long,-15.5,-9,.12,-.1,1.4))
    // Two walks on the outside: the covered one on corbels, the open one behind merlons.
    for(const [a,b] of [[5,26.2],[40,76.4]]){walk(f,{a:f.c(b),b:f.c(a),y0:5.6});const q=N(1.1,a,b);k.solid(box(a,1.1,b,1.9),12,15);cornice(q,15,{out:.4});battle(q,15,{inset:-.3});loose(VOID,PLAIN,()=>{for(let u=2;u<b-a;u+=2.7)block(q,u-.4,u+.4,13,13.5,.03)});loose(TRIM,PLAIN,()=>block(q,0,b-a,13.75,13.9,.12))}
    cornice(c,14.4,{out:.45});pierced(c,14.4,{out:.25});for(let i=0;i<5;i++)dorm(c.part(0,c.long,-.7),c.c(19.6+i*8.1),14.6,{w:2.5,h:2.9,crest:3,light:[1.55,2.2],deep:3.4})
    o.hip([P(9.4,2.4),P(76,2.4),P(76,12.9),P(9.4,12.9)],P(9.4,7.6),P(71.5,7.6),14.6,24.3,{over:.1,gables:[1,0]});crest(P(10,7.6),P(71,7.6),24.4,1);for(const [u,v,h] of [[27.5,3.4,21.4],[45,3.4,21.4]])stackAt(P(u,v),A.turn,16,h,1.9,1.1);for(const u of [16,22.5,42,49,56,63]){const q=N(4.3,u-.35,u+.35);loose(LEAD,PLAIN,()=>k.solid(box(u-.35,4.3,u+.35,5.8),17.4,18.7));loose(VOID,PLAIN,()=>block(q,.1,.6,17.7,18.4,.02))}
    steps(W(8.8,1.4,13.6),14.4,25.6,{n:7,thick:.9,chimney:3.4,flat:1.6});{const q=W(8.8,1.4,13.6);loose(VOID,PLAIN,()=>{for(const s of [-1,1])block(q,6.1+s*.85-.28,6.1+s*.85+.28,18.4,20.4,.05)});loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){m.arch(q,6.1+s*.85,18.4,20.4,.28,.16,.12,8);m.arch(q,6.1+s*1.5,16.3,16.3,.55,.2,.12,12,0,360)}});loose(VOID,PLAIN,()=>{for(const s of [-1,1])k.polygon(Array.from({length:10},(_,i)=>spot(q,6.1+s*1.5+Math.cos(i*.6283)*.52,.04,16.3+Math.sin(i*.6283)*.52)))});for(const v of [3,9.4])stackAt(q.at(v,-.45),q.turn,17,22.4)}
    steps(W(73.2,2,13.4),16,26,{n:7,thick:.7,chimney:2.4})
    // The gallery on the court: twelve bays, open arches below, three lights with leaves of stone above.
    k.solid(box(14.2,13.2,64.6,16.4),4.2,8);k.using({ink:'#d8ceb6',kind:PAVING},()=>k.solid(box(14.2,13.2,64.6,17.3),-.4,.55));k.lid(box(14.2,13.3,64.6,17),4.15,[],true)
    const back=[];for(const u of us)back.push(...o.cross(c,c.c(u),1.6,2.2,1.9,{n:3,cross:[.5],rim:.1,post:.12,panes:1,sill:false,deep:.2}));k.solid(box(14.2,13.2,64.6,13.55),.5,4.3)
    loose('#363e45',GLASS,()=>{const q=So(13.57,14.2,64.6);for(const u of us)for(const s of [-1,0,1])for(const y of [1.8,2.75])block(q,q.c(u)+s*.78-.3,q.c(u)+s*.78+.3,y,y+.75,.01)});void back
    const G0=[];us.forEach((u,i)=>{const q=g.c(u),r=1.6,hole=[[q-r,.56],[q+r,.56]];for(let j=0;j<=10;j++){const a=j/10*Math.PI;hole.push([q+Math.cos(a)*r,2.9+Math.sin(a)*1.15])}G0.push(hole);loose(TRIM,PLAIN,()=>{for(let j=0;j<10;j++){const p=a=>[q+Math.cos(a)*(r+.16),2.9+Math.sin(a)*(1.15+.16)],[a,b]=p(j/10*Math.PI),[d,h]=p((j+1)/10*Math.PI);k.beam(spot(g,a,.04,b),spot(g,d,.04,h),.24,.2);const w=a=>[q+Math.cos(a)*1.75,6+Math.sin(a)*1.2],[a1,b1]=w(j/10*Math.PI),[d1,h1]=w((j+1)/10*Math.PI);k.beam(spot(g,a1,.04,b1),spot(g,d1,.04,h1),.2,.16)}
        for(const s of [-1,0,1])m.arch(g,q+s*1.02,5.3,s?6.1:6.45,.43,.1,.1,8);block(g,q-1.7,q+1.7,4.55,4.7,.1);block(g,q-1.7,q+1.7,5.15,5.3,.14);for(let j=0;j<6;j++)block(g,q-1.35+j*.54-.16,q-1.35+j*.54+.16,4.76,5.08,.05)})
      if(i%1===0){const v=g.c(B0+i*L);pier(v)}});pier(g.c(B0+12*L))
    function pier(v){k.solid([g.at(v-.38,.35),g.at(v+.38,.35),g.at(v+.38,-.5),g.at(v-.38,-.5)],.5,7.6);loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const [x,z]=g.at(v+s*.42,0);k.column(x,z,.19,.5,2.9,{n:8})}block(g,v-.55,v+.55,2.75,3,.45);block(g,v-.45,v+.45,7.3,7.7,.5);const p=spot(g,v,.2,0);k.cone(p[0],p[2],.3,.26,7.6,9.05,6)});loose('#cbbfa4',PLAIN,()=>k.beam(spot(g,v,.3,4.3),spot(g,v,1.15,4.5),.26,.26))}
    k.plate(g.frame(g.long/2,-.25),[[-g.long/2,.55],[g.long/2,.55],[g.long/2,4.45],[-g.long/2,4.45]],G0.map(h=>h.map(([a,b])=>[a-g.long/2,b])),.5)
    k.solid(box(14.2,16.3,64.6,17),4.4,8,{openings:us.flatMap(u=>[-1,0,1].map(s=>[g.at(g.c(u)+s*1.02),5.3,'pointed',.86,s?1.3:1.65,.3,'pane']))});cornice(g,8,{out:.35});pierced(g,8,{out:.2,h:1})
    // A little gable with a balcony in the third bay.
    {const q=g.c(us[2]+L/2);loose(TRIM,PLAIN,()=>{block(g,q-.9,q+.9,4.6,4.8,1);block(g,q-.8,q+.8,4.1,4.6,.6);block(g,q-.9,q+.9,4.8,5.6,1,.85);block(g,q-.8,q+.8,7.1,7.4,.6)});loose('#6d3a34',WOOD,()=>block(g,q-.5,q+.5,4.8,7,.4))}
    // Lower room beside the tower in the corner.
    k.solid(box(2.5,3,9.4,13.6),-15.5,15,{top:['#a59f93',CLOTH]})
  })
  // The eight-sided stair in the corner of the court.
  k.using(story(['Corner stair','Ecktreppe'],['An eight-sided stair tower joins the great lodging and the north wing.','Ein achteckiger Treppenturm verbindet den Wohnbau und den Nordflügel.']),()=>{
    const [x,z]=B.P(12.6,14),oct=r=>round(x,z,r,8,22.5+B.turn),O=[],r0=4.6,low=facesOf(oct(r0)),mid=facesOf(oct(4.3)),up=facesOf(oct(4.9)),court=f=>f.n[0]*.55+f.n[1]*.85>-.1
    low.forEach(f=>{if(court(f))O.push(...[-1,1].map(s=>[f.at(f.long/2+s*.62),5.2,'pointed',.75,1.5,.3,'pane']),[f.at(f.long/2),.4,'round',2.1,3,.7,'dark'])});k.solid(oct(r0),-1,8.1,{openings:O});for(const f of low)if(court(f)){cornice(f,8.1);pierced(f,8.1,{out:.1,h:.95});loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,.4,2.35,1.05,.24,.12,10))}
    k.solid(oct(4.3),8,14.3,{openings:mid.flatMap(f=>court(f)?[[f.at(f.long*.5),9.6,'pointed',1,2.2,.35,'pane'],[f.at(f.long*.5),12.7,'rect',.9,.9,.3,'pane']]:[])});for(const f of up){consoles(f,13,{out:.1,h:1.2,every:1.1});if(court(f))loose(TRIM,PLAIN,()=>{for(const u of [.25,f.long-.25])block(f.part(0,f.long,-.6),u-.3,u+.3,12.6,14.2,.5,-.1,.05)})}
    k.solid(oct(5),14,14.6);k.solid(oct(4.3),14.4,18.6,{openings:mid.flatMap(f=>court(f)?win(f,f.long/2,15.7,1.35,2.3,{panes:2}):[])});for(const f of facesOf(oct(5))){pierced(f,14.5,{out:0,h:1})}for(const f of facesOf(oct(4.3)))cornice(f,18.7,{out:.5});m.hood(oct(4.85),[[0,18.6],[3.6,23.4]],{ink:SLATES,kind:SLATE,seams:0});k.lid(oct(1.3),23.38);const q=facesOf(oct(1.25));for(const f of q)crest(f.at(0),f.at(f.long),23.3,1.2);m.finial(x,23.3,z,2.6)
  })
}

function north(k,m,o,{walk,battle,steps,stackAt,dorm,pierced,cornice,crest,win,holes,spot,tracery,pointed,slits,hero}){
  const {loose,block}=m,{P,box}=B,{N,S:So,W,E}=sides(B)
  k.using(story(['North wing','Nordflügel'],['The north wing closes the court with tall windows, gothic dormers and a porch below a bell gable.','Der Nordflügel schließt den Hof mit hohen Fenstern, gotischen Gauben und einer Vorhalle unter einem Glockengiebel.']),()=>{
    const f=N(0,4,58),c=So(13.4,14,58),O=[],e=[];for(const u of [9,15,21,41,47])e.push(...holes(f,[f.c(u)],3.2,.7,1.2));for(const u of [12,19,43,50])e.push(...holes(f,[f.c(u)],-2,.6,1))
    for(const u of [18.6,22,26.6,30.2,42.4,46])O.push(...win(c,c.c(u),9,1.1,3.7,{n:1,cross:[.62],panes:3}))
    k.solid(box(3,0,58,13.4),-15,14,{openings:[...e,...O]});k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,f.long,-15,-8.5,.12,-.1,1.4))
    for(const [a,b] of [[6.4,24.2],[37.6,52]]){walk(f,{a:f.c(b),b:f.c(a),y0:5.6});const q=N(1.1,a,b);k.solid(box(a,1.1,b,1.9),12,15);cornice(q,15,{out:.4});battle(q,15,{inset:-.3});loose(VOID,PLAIN,()=>{for(let u=2;u<b-a;u+=2.7)block(q,u-.4,u+.4,13,13.5,.03)})}
    cornice(c,14,{out:.4});pierced(c,14,{out:.2});for(const u of [18.6,22,26.6,30.2,42.4])dorm(c.part(0,c.long,-.7),c.c(u),14.2,{w:1.8,h:2.7,crest:2.5,n:1,light:[.95,1.9]})
    o.hip([P(5,3),P(54,3),P(54,13),P(5,13)],P(7,7.4),P(52,7.4),14.2,22.3,{over:.1});crest(P(8,7.4),P(51,7.4),22.4,.9);for(const [u,v,h] of [[21,7.6,26],[30.5,7.6,26],[14,3.6,20]])stackAt(P(u,v),B.turn,16,h,1.9,1.1);steps(W(48,2.6,13.2),14.5,24.2,{n:7,thick:.8,chimney:3})
    // Ground floor with a terrace.
    const t=So(16,16.6,33.6),T=[];for(const u of [19.4,24.6,29.6]){const q=t.c(u);T.push([t.at(q),3.6,'round',2.9,3,.5,'pane']);loose(TRIM,PLAIN,()=>{m.arch(t,q,3.6,5.15,1.5,.3,.14,12);for(const s of [-.5,.5])block(t,q+s-.09,q+s+.09,3.6,6.4,.0,-.4);block(t,q-1.45,q+1.45,5.05,5.2,0,-.4);block(t,q-1.8,q+1.8,3.35,3.6,.2)})}T.push([t.at(t.c(28.4)),.1,'rect',1.2,2,.35,'door'])
    k.solid(box(16.6,13.2,33.6,16),-1,8,{openings:T,top:['#cbc2ae',PAVING]});cornice(t,8,{out:.35});pierced(t,8,{out:.15,h:1});loose(TRIM,PLAIN,()=>{for(const u of [22,27.1])for(let y=4.3;y<6.2;y+=.45)block(t,t.c(u)-.7,t.c(u)+.7,y,y+.24,.1);block(t,0,t.long,3.2,3.35,.1)})
  })
  // The porch with the bell gable.
  k.using(story(['Porch with the bell gable','Vorhalle mit Glockengiebel'],['Above the open porch a great window in late Gothic tracery, above it a louvred gable of wood and lead.','Über der offenen Vorhalle ein großes Fenster mit spätgotischem Maßwerk, darüber ein Glockengiebel aus Holz und Blei.']),()=>{
    const u0=33.4,u1=39.6,v1=19.4,f=So(v1,u0,u1),e=E(u1,13.2,v1),w=W(u0,13.2,v1)
    for(const [g,r,s] of [[f,1.95,2.9],[e,1.9,2.9],[w,1.9,2.9]]){const c=g.long/2,h=[[c-r,.02],[c+r,.02]];for(let i=0;i<=12;i++){const a=i/12*Math.PI;h.push([c+Math.cos(a)*r,s+Math.sin(a)*r])}k.plate(g.frame(c,-.45),[[-c,0],[c,0],[c,7],[-c,7]],[h.map(([a,b])=>[a-c,b])],.9);loose(TRIM,PLAIN,()=>m.arch(g,c,s,s,r,.32,.14,14))}
    for(const u of [u0,u1]){const [x,z]=P(u+(u===u0?.45:-.45),v1-.45);loose(TRIM,PLAIN,()=>{k.cone(x,z,.98,.98,0,.5,14);k.cone(x,z,.85,.85,.5,2.6,14);k.cone(x,z,.85,1.15,2.6,3.1,14)})}
    const O=[];O.push(...pointed(f,3.1,8,3.7,5.2));tracery(f,3.1,8,3.7,5.2,4);k.solid(box(u0,13.2,u1,v1),6.6,14.2,{openings:O});for(const g of [f,e,w]){cornice(g,14.3,{out:.45});pierced(g,14.3,{out:.2,h:1.1})}o.lines(f,[[7.1,.2,.14]]);for(const u of [.55,5.65])hero(f,u,8.4,2);m.figure(...f.at(3.1,.3).flatMap((v,i)=>i?[7.6,v]:[v]),2.2,{ink:'#e6dcc2',turn:210})
    k.solid(box(u0+.7,12,u1-.7,v1-1),14.2,17.4);cornice(So(v1-1,u0+.7,u1-.7),17.4,{out:.3});const q=So(v1-.5,u0+.5,u1-.5),L=q.long,p=(u,out,y)=>spot(q,u,out,y),top=23.2;k.using({ink:SLATES,kind:SLATE},()=>{o.up(p(-.2,.3,17.3),p(-.2,-9.5,17.3),p(L/2,-9.5,top),p(L/2,.3,top));o.up(p(L+.2,.3,17.3),p(L+.2,-9.5,17.3),p(L/2,-9.5,top),p(L/2,.3,top))});loose('#7d8790',WOOD,()=>{k.polygon([p(.3,-.4,17.4),p(L-.3,-.4,17.4),p(L/2,-.4,top-.5)]);for(let i=0;i<8;i++){const y=17.8+i*.5,h=(L/2-.7)*(1-(y-17.4)/5.6);block(q,L/2-h,L/2+h,y,y+.14,-.1,-.4)}for(const s of [-1,1])k.beam(p(L/2+s*(L/2+.2),.3,17.3),p(L/2,.3,top+.1),.3,.3)});loose(LEAD,PLAIN,()=>{for(let i=1;i<9;i++)for(const s of [-1,1]){const h=p(L/2+s*(L/2+.2)*(1-i/9),.3,17.4+(top-17.3)*i/9);k.cone(h[0],h[2],.16,.04,h[1],h[1]+.4,5)}k.beam(p(L/2,.3,top+.05),p(L/2,-9.5,top+.05),.3,.2);const h=p(L/2,.2,top);k.cone(h[0],h[2],.3,.12,top,top+1,8);k.cone(h[0],h[2],.4,.05,top+1,top+1.6,8);k.cone(h[0],h[2],.06,.03,top+1.4,top+3.2,6)})
    // The covered stair that comes down to the steps in the corner.
    const s=So(17.8,39.4,48),M=s.long,line=[[0,5.8],[M,1.3],[M,5.7],[0,10.6]];k.plate(s.frame(M/2,-1.3),[[-M/2,0],[M/2,0],...line.slice(1).slice(1).map(([a,b])=>[a-M/2,b])],[[[-M/2+.5,.05],[M/2-2,.05],[M/2-2.2,1],[M/2-4,2.6],[-M/2+2.4,4.2],[-M/2+.5,4.5]]],2.6)
    loose(TRIM,PLAIN,()=>{k.beam(spot(s,0,.05,6),spot(s,M,.05,1.5),.26,.3);k.beam(spot(s,-.1,.08,10.6),spot(s,M+.1,.08,5.7),.4,.36);k.beam(spot(s,0,.05,7),spot(s,M,.05,2.5),.16,.2)});for(let i=0;i<5;i++){const u=1.1+i*1.5,y=7.2-u*.523;loose('#363e45',GLASS,()=>block(s,u-.38,u+.38,y,y+2.1,.02));loose(TRIM,PLAIN,()=>{m.arch(s,u,y,y+2.1,.4,.14,.12,8)})}
  })
}

function east(k,m,o,{walk,battle,steps,stackAt,dorm,pierced,cornice,crest,win,holes,spot}){
  const {loose,block}=m,{P,box}=C,{N,S:So,W,E}=sides(C)
  k.using(story(['East wing and perron','Ostflügel und Freitreppe'],['Wide steps with stone beasts lead up to the door of the corner pavilion. In front of them rides Louis of Orléans, who began the castle in 1396, in bronze by Emmanuel Frémiet.','Breite Stufen mit steinernen Fabeltieren führen zur Tür des Eckpavillons. Davor reitet Ludwig von Orléans, der die Burg 1396 begann, in Bronze von Emmanuel Frémiet.']),()=>{
    const f=N(0,5,36),c=So(13.6,17,36),O=[],e=[];for(const u of [10,16,22,28])e.push(...holes(f,[f.c(u)],3.4,.7,1.2));for(const u of [13,24])e.push(...holes(f,[f.c(u)],-2,.6,1))
    for(const u of [20,24,28])O.push(...win(c,c.c(u),8.6,1.2,3.6,{n:1,cross:[.62]}));for(const u of [20.4,25.2])O.push([c.at(c.c(u)),.05,'round',3,5.2,1.2,'dark']);O.push([c.at(c.c(32)),.05,'rect',1.1,2.2,.4,'door'],[c.at(c.c(32)),8.6,'rect',1.1,2.6,.35,'pane'])
    k.solid(box(4,0,36,13.6),-15,13.4,{openings:[...e,...O],top:['#a59f93',CLOTH]});loose(TRIM,PLAIN,()=>{for(const u of [20.4,25.2])m.arch(c,c.c(u),.05,3.75,1.5,.34,.14,12);block(c,0,c.long,7.2,7.4,.16)});k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,f.long,-15,-8,.12,-.1,1.4))
    walk(f,{a:f.c(29.6),b:f.c(6.2)});const q=N(1.1,6.2,34);k.solid(box(6.2,1.1,34,1.9),12,15);cornice(q,15,{out:.4});battle(q,15,{inset:-.3})
    cornice(c,13.4,{out:.4});pierced(c,13.4,{out:.2});o.hip([P(17,4),P(30.6,4),P(30.6,13.2),P(17,13.2)],P(17,8.5),P(30.6,8.5),13.6,21.6,{over:.1,gables:[1,1]});crest(P(18,8.5),P(30,8.5),21.7,.9);steps(E(31.2,3.6,13.4),13.4,23.2,{n:7,thick:.8,chimney:2.6});steps(W(17,3.6,13.4),13.4,23,{n:7,thick:.7,chimney:3})
    for(const u of [20,24.4,28.4])dorm(c.part(0,c.long,-.7),c.c(u),13.6,{w:1.8,h:2.6,crest:2.4,n:1,light:[.95,1.8]});for(const u of [22,27])dorm(N(4.4,17,31),31-u,14.6,{w:1.4,h:1.6,crest:1.4,n:1,light:[.6,1],deep:2.6})
    // Corner pavilion with its high roof.
    const s=So(17,8.4,18),w=W(8.4,8,17),d=E(18,8,17),z=[...win(s,s.long/2,8.4,3,3.8,{n:3,cross:[.62],panes:3})];z.push([s.at(s.long/2),2.5,'round',3,3.4,.7,'door']);k.solid(box(8.4,7,18,17),-1,14.6,{openings:[...z,...win(d,3,8.6,1.1,3.4,{n:1}),...win(w,3,8.6,1.1,3.4,{n:1})]});for(const g of [s,w,d]){cornice(g,14.7,{out:.4});pierced(g,14.7,{out:.2})}loose(TRIM,PLAIN,()=>{m.arch(s,s.long/2,2.5,4.4,1.5,.4,.2,12);block(s,s.long/2-2.4,s.long/2+2.4,7,7.25,.25);for(const q of [-.5,.5])block(s,s.long/2+q-.08,s.long/2+q+.08,2.5,5.6,-.3,-.6)})
    o.hip([P(9.2,7.4),P(17.2,7.4),P(17.2,16.2),P(9.2,16.2)],P(12,11.8),P(14.4,11.8),14.8,25.4,{over:.1});crest(P(12,11.8),P(14.4,11.8),25.5,1.2);dorm(s.part(0,s.long,-.75),s.long/2,14.8,{w:2.9,h:2.8,crest:3,light:[1.9,2.1]});stackAt(P(17.3,8.4),C.turn,14,27.6)
    // Steps on three sides.
    for(let i=0;i<12;i++){const n=(12-i)*.36;k.solid(box(9.6-n*.35,16.8,16.8+n*.35,18.6+n),-.3,.205*(i+1))}for(const u of [8.6,17.8])for(const v of [18.4,21.6]){const [x,z]=P(u,v),y=v<20?2.5:1.3;loose(TRIM,PLAIN,()=>{k.box(frame(x,z,C.turn),.9,1.5,0,y);k.cone(x,z,.42,.2,y,y+.9,7);k.beam([x,y+.6,z],at(P(u,v+.7),y+1.3),.35,.4)})}
    // Louis of Orléans on his horse.
    const [x,h]=P(16.8,25.4),a=(C.turn+90)/57.29578,F=[Math.sin(a),-Math.cos(a)],R=[-F[1],F[0]],p=(l,g,y)=>[x+F[0]*l+R[0]*g,1.9+y,h+F[1]*l+R[1]*g];loose(TRIM,PLAIN,()=>{k.box(frame(x,h,C.turn+90),2.3,1.1,0,1.9);k.box(frame(x,h,C.turn+90),2.7,1.5,0,.3)});loose('#48504a',PLAIN,()=>{k.beam(p(-.75,0,1.15),p(.6,0,1.25),.5,.6);k.beam(p(.5,0,1.35),p(1.05,0,1.95),.28,.42);k.beam(p(.95,0,1.98),p(1.4,0,1.7),.2,.28);for(const g of [-.16,.16]){k.beam(p(-.65,g,1),p(-.7,g,0),.14);k.beam(p(.5,g,1),p(.62,g,0),.13)}k.beam(p(-.05,0,1.5),p(-.05,0,2.25),.34,.42);k.cone(p(-.05,0,0)[0],p(-.05,0,0)[2],.13,.15,4.15,4.5,8);for(const g of [-.3,.3])k.beam(p(0,g,1.5),p(.2,g,.7),.15);k.beam(p(.1,-.35,1.7),p(.3,-.4,3.6),.05);k.beam(p(-.8,0,1.3),p(-1.1,0,.5),.13,.18)})
    // The well of the court.
    {const [x,z]=[-6.5,-11];loose('#a89f8c',PLAIN,()=>{k.solid(round(x,z,1.55,18),0,1,{holes:[round(x,z,1.15,18)]});k.solid(round(x,z,1.7,18),.95,1.15,{holes:[round(x,z,1.15,18)]});k.cone(x,z,2.8,2.8,0,.1,20)});loose('#1f2323',PLAIN,()=>k.cone(x,z,1.2,1.2,.2,.5,16))}
  })
}

function chapel(k,m,o,{consoles,holes,slits,battle,steps,cornice,pierced,crest,hero,pointed,tracery,spot,stackAt,walk,win}){
  const {loose,block}=m,{P,box}=H,{N,S:So,W}=sides(H)
  // Horseshoe: half a circle towards the ditch, straight sides back to the nave.
  const shoe=(r,u,n=20)=>[P(u,-r),...Array.from({length:n+1},(_,i)=>{const a=-Math.PI/2+i/n*Math.PI;return P(Math.cos(a)*r,Math.sin(a)*r)}),P(u,r)],outer=(r,u)=>{const q=shoe(r,u,18);return facesOf([...q].reverse()).filter(f=>f.long<20&&Math.hypot(...f.n)>0)}
  k.using(story(['Chapel tower','Kapellenturm'],['The choir of the chapel fills the tower of Judas Maccabaeus. The archangel Michael stands on its roof.','Der Chor der Kapelle füllt den Turm des Judas Makkabäus. Auf seinem Dach steht der Erzengel Michael.']),()=>{
    const r=6.25,g=7.2,d=5.95,c=[35.3,15.4],bs=[H.turn-62,H.turn-20,H.turn+22,H.turn+64],body=drum(...c,r,[...bs.map(b=>[b,1.7]),[H.turn+1,2]],44),O=[];for(const b of bs){const f=side(...c,r,b,1.7);O.push(...pointed(f,.85,2.6,.95,7.4,{back:'pane'}))}for(const b of [H.turn-20,H.turn+64]){const f=side(...c,r,b,1.7);O.push([f.at(.85),-3.4,'pointed',.45,1.1,.35,'dark'])}
    k.solid(body,-9,13.8,{openings:O});k.using({ink:FOOT,kind:ASHLAR},()=>k.cone(...c,r+1.2,r+.03,-14,-6,44));hero(side(...c,r,H.turn+1,2),1,7.4)
    k.solid(box(-7,-r,0,r),-14,13.8);k.solid(shoe(d,-7),13,22.8);
    // Lower walk on corbels.
    const run=shoe(r,-5.5),big=shoe(g,-5.5);outer(r,-5.5).forEach(f=>{if(f.long<13&&Math.abs(f.n[0]*.9455+f.n[1]*.3256)>-.01&&!(f.long>11))consoles(f,11.2,{out:.95,h:1.7,every:.98,w:.34})});k.solid(big,12.9,17.6);const list=outer(g,-5.5).filter(f=>f.long<11);list.forEach((f,i)=>{loose(TRIM,PLAIN,()=>{block(f,-.03,f.long+.03,12.9,13.15,.12);block(f,-.03,f.long+.03,17.36,17.6,.16)});if(f.long<3){if(i%2)loose(VOID,PLAIN,()=>block(f,f.long/2-.42,f.long/2+.42,16,16.95,.03));else slits(f,[f.long/2],14)}else{loose(VOID,PLAIN,()=>{for(const u of [1.4,4])block(f,u-.42,u+.42,16,16.95,.03)});slits(f,[2.7],14)}});void run
    const roof=(a,ya,b,yb,ink,n=20)=>{const p=shoe(a,-5.5,n),q=shoe(b,-5.5,n);k.using({ink,kind:SLATE},()=>{for(let i=0;i<p.length-1;i++)o.up(at(p[i],ya),at(p[i+1],ya),at(q[i+1],yb),at(q[i],yb))})};roof(g+.25,17.5,d-.05,19.8,SLATES)
    outer(d,-7).filter(f=>f.long<11).forEach((f,i)=>{cornice(f,22.8,{out:.4});if(f.long<3){if(i%2)loose(VOID,PLAIN,()=>block(f,f.long/2-.4,f.long/2+.4,20.8,21.7,.03))}else loose(VOID,PLAIN,()=>{for(const u of [1.5,4.5])block(f,u-.4,u+.4,20.8,21.7,.03)});});
    {const q=shoe(d+.3,-7);k.solid(q,22.7,22.95,{top:['#a9a69c',PAVING]});outer(d+.3,-7).filter(f=>f.long<11).forEach((f,i)=>f.long>3?battle(f,22.9):battle(f,22.9,{merlon:i%2?f.long:.2,gap:.01,high:i%2?.95:.05}))}
    // Roof: a half cone and a short saddle up to the stepped gable.
    const e=4.9,y=23.2,t=33.2,p=shoe(e,-7,16),top=P(0,0);k.using({ink:SLATES,kind:SLATE},()=>{for(let i=1;i<p.length-2;i++)o.up(at(p[i],y),at(p[i+1],y),at(top,t));o.up(at(p[0],y),at(p[1],y),at(top,t),at(P(-7,0),t));o.up(at(p.at(-2),y),at(p.at(-1),y),at(P(-7,0),t),at(top,t))});crest(P(-6.6,0),P(-.6,0),t,.9);steps(W(-7.4,-6,6),22.8,35.8,{n:9,thick:.8,flat:1.3})
    const [x,z]=top;loose(BRONZE,PLAIN,()=>{k.cone(x,z,.55,.26,t-.6,t+.7,10);k.cone(x,z,.4,.4,t+.7,t+.9,10);k.cone(x,z,.2,.42,t+.9,t+1.5,8);k.cone(x,z,.42,.2,t+1.5,t+1.8,8);for(const s of [-1,1]){const w=[[x,t+4.1,z],[x+s*1.15,t+5.3,z+s*.35],[x+s*1.05,t+3.9,z+s*.3],[x+s*.6,t+2.9,z+s*.15]];k.polygon(w);k.polygon([...w].reverse())}k.beam([x+.3,t+4,z],[x+.75,t+5.5,z-.4],.1)});m.figure(x,t+1.75,z,3.2,{ink:BRONZE,turn:H.turn});for(const v of [-5.8,5.8]){const [a,b]=P(-7,v);k.solid(round(a,b,1.6,14),-3,25.4);k.parapet(round(a,b,1.75,12),25.3,{thick:.35,breast:.6,high:.8,merlon:.9,gap:.6,loops:false})}
  })
  k.using(story(['Front of the chapel','Front der Kapelle'],['Viollet-le-Duc gave the chapel a front with a rose window. The pilgrim Saint James on the portal has his own face.','Viollet-le-Duc gab der Kapelle eine Front mit Rosenfenster. Der Pilger Jakobus am Portal trägt sein eigenes Gesicht.']),()=>{
    const f=W(-15.5,-5.4,5.4),c=5.4,O=[...pointed(f,c,8.5,4.4,5.6,{rings:[.14,.5,.86]}),[f.at(c),.6,'round',3,5.2,1.1,'dark']];tracery(f,c,8.5,4.4,5.6,3);k.solid(box(-15.5,-5.4,-7,5.4),-1,22,{openings:O})
    loose('#363e45',GLASS,()=>k.polygon(Array.from({length:28},(_,i)=>spot(f,c+Math.cos(i/28*6.2832)*3.1,.03,18.3+Math.sin(i/28*6.2832)*3.1))))
    loose(TRIM,PLAIN,()=>{m.arch(f,c,18.3,18.3,3.1,.42,.3,28,0,360);m.arch(f,c,18.3,18.3,.55,.16,.14,10,0,360);for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,p=r=>spot(f,c+Math.cos(a)*r,.06,18.3+Math.sin(a)*r);k.beam(p(.6),p(3.1),.13);const b=i/8*6.2832;m.arch(f,c+Math.cos(b)*1.35,18.3+Math.sin(b)*1.35,18.3+Math.sin(b)*1.35,.42,.1,.1,8,0,360);for(const s of [-.2,.2])m.arch(f,c+Math.cos(b+s)*2.45,18.3+Math.sin(b+s)*2.45,18.3+Math.sin(b+s)*2.45,.38,.09,.1,8,0,360)}
      for(const e of [0,.3,.6])m.arch(f,c,.6,4.3,1.5+e,.2,.12+e*.35,12);block(f,1,2*c-1,7.7,7.95,.35);block(f,0,2*c,14.6,14.8,.2)});for(const s of [-1,0,1])m.figure(...f.at(c+s*1.3,.15).flatMap((v,i)=>i?[8.7,v]:[v]),2.1,{ink:'#e6dcc2',turn:289});m.figure(...f.at(c,.2).flatMap((v,i)=>i?[.7,v]:[v]),2.6,{ink:'#e6dcc2',turn:289});loose('#6d3a34',WOOD,()=>{for(const s of [-1,1])block(f,c+s*.75-.6,c+s*.75+.6,.6,3.8,-.6,-.7)})
    cornice(f,22.6,{out:.45});pierced(f,22.6,{out:.25,h:1});m.gable(f.part(1,2*c-1,-.6),22.4,31,{thick:.7,copeWide:.35});loose(TRIM,PLAIN,()=>{const g=f.part(0,2*c,-.55);m.arch(g,c,25.6,25.6,1.05,.22,.12,14,0,360);for(let i=1;i<8;i++)for(const s of [-1,1]){const p=spot(g,c+s*4.4*(1-i/8),-.2,22.5+8.6*i/8);k.cone(p[0],p[2],.2,.05,p[1]+.1,p[1]+.6,5)}});loose('#363e45',GLASS,()=>{const g=f.part(0,2*c,-.52);k.polygon(Array.from({length:14},(_,i)=>spot(g,c+Math.cos(i/14*6.2832)*1.02,0,25.6+Math.sin(i/14*6.2832)*1.02)))});{const [x,z]=f.at(c,-.8);m.figure(x,30.9,z,2.4,{ink:'#d9ceb3',turn:289})}
    o.hip([P(-15,-5.2),P(-7,-5.2),P(-7,5.2),P(-15,5.2)],P(-15,0),P(-7,0),22,30,{over:.1,gables:[1,1]})
    // Buttresses with bundles of points.
    for(const v of [.1,2*c-.1]){const g=f.part(v-.75,v+.75);k.solid([g.at(0,.7),g.at(1.5,.7),g.at(1.5,-1),g.at(0,-1)],-.5,23.4);loose(TRIM,PLAIN,()=>{block(g,-.1,1.6,23.3,23.6,.85,-1.1);for(const [a,b,h] of [[.3,.4,27.5],[1.2,.4,27.5],[.3,-.6,27.5],[1.2,-.6,27.5],[.75,-.1,30.4]]){const [x,z]=g.at(a,b);k.cone(x,z,.27,.22,23.5,h-2.2,6);k.cone(x,z,.34,.03,h-2.2,h,6)}})}
    for(let i=0;i<4;i++)k.solid([f.at(1.6-i*.35,1+i*.34),f.at(9.2+i*.35,1+i*.34),f.at(9.2+i*.35,-.2),f.at(1.6-i*.35,-.2)],-.3,.62-.15*i)
  })
  // Curtain between the chapel and the great tower, with the postern.
  const {N:Ns,S:Ss}=sides(S)
  k.using(story(['South-east curtain','Südostmauer'],['A single covered walk crowns this wall. High above the ditch opens a postern for hoisting supplies, below a statue in a niche.','Diese Mauer trägt nur einen gedeckten Wehrgang. Hoch über dem Graben öffnet sich eine Pforte zum Hochziehen der Vorräte, unter einem Standbild in einer Nische.']),()=>{
    const f=Ns(.2,4,44),O=holes(f,[f.c(12),f.c(17),f.c(33)],4.6,.6,1);k.solid(S.box(4,.2,44,2.8),-14,14,{openings:O});k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,f.long,-14,-8,.1,-.1,1.1));for(const [a,b] of [[7,21.6],[27.4,41]])walk(f,{a:f.c(b),b:f.c(a),y0:9,eave:14,top:16.7,back:1.2})
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(S.P(5,1.4),16.7),at(S.P(43,1.4),16.7),at(S.P(43,3.1),13.9),at(S.P(5,3.1),13.9)));const g=Ns(-.9,21.6,27.4),h=g.long/2;k.solid(S.box(21.6,-.9,27.4,2.6),-13,15,{openings:[[g.at(h),-3.4,'round',1.9,4,1,'dark']]});consoles(g,10.2,{out:.6,h:1.5});k.solid(S.box(21.4,-1.55,27.6,2.8),11.6,15.6,{openings:holes(Ns(-1.55,21.4,27.6),[1.6,4.6],13.9)});hero(g,h,3,3);loose(TRIM,PLAIN,()=>{m.arch(g,h,-3.4,-.35,.95,.3,.12,10);for(const s of [-1,1])block(g,h+s*2.2-.5,h+s*2.2+.5,-13,10.2,.35)});o.hip([S.P(21.4,-1.6),S.P(27.6,-1.6),S.P(27.6,2.9),S.P(21.4,2.9)],S.P(23,.6),S.P(26,.6),15.6,18.4,{over:.2})
  })
  void stackAt;void win;void N;void So
}

function keep(k,m,o,{consoles,holes,slits,battle,steps,cornice,pierced,crest,hero,pointed,tracery,spot,stackAt,walk,win,dorm,cap}){
  const {loose,block}=m,{P,box}=K,{N,S:So,W,E}=sides(K)
  k.using(story(['Keep','Donjon'],['The keep held the rooms of Napoleon III and Eugénie. On its outer front the Annunciation is carved in high relief between the two great towers.','Der Donjon enthielt die Räume Napoleons III. und Eugénies. An seiner Außenfront steht zwischen den beiden großen Türmen die Verkündigung als Hochrelief.']),()=>{
    const s=So(-2,-6,24),w=W(-6.3,-28.3,-6),n=N(-28.3,-6.3,17.3),e=E(17.3,-28.3,-8),O=[]
    for(const y of [6.2,10.9])O.push(...win(s,s.c(9.8),y,1.6,2.8));O.push(...holes(s,[s.c(12.4),s.c(15.4),s.c(18)],3,.45,1),...holes(s,[s.c(18.6)],7,.5,1.2))
    for(const v of [-23.6,-19,-12.4])for(const y of v<-20?[8.4,14.6]:[9.6,16.4])O.push(...win(w,w.c(v),y,1.7,v===-12.4?3.2:2.8));O.push(...holes(w,[w.c(-24.8),w.c(-16),w.c(-9.6)],3,.7,1.2))
    for(const u of [-3.6,5.6,9.6])for(const y of [8.8,15.6])O.push(...win(n,n.c(u),y,1.7,3.2,{cross:[.38,.7]}));for(const v of [-24,-17,-11.5])for(const y of [8,15])O.push(...win(e,e.c(v),y,1.6,2.8));O.push(...holes(e,[e.c(-20.5),e.c(-14)],3,.7,1.2))
    k.solid(box(-6.3,-28.3,17.3,-2),-14,24.6,{openings:O,top:['#a59f93',CLOTH]});k.solid(box(17,-11,26.5,-2.4),-14,23,{top:['#a59f93',CLOTH],openings:win(So(-2.4,17,26.5),2.4,10.9,1.5,2.6)})
    walk(s,{a:s.c(8),b:s.c(21),y0:14.6,eave:19.4,top:21.6});{const q=So(-2.6,7.6,21);cornice(q,24.6,{out:.45});battle(q,24.6,{inset:-.3})}
    // Annunciation.
    {const c=s.c(15),y=9.2,g=s.part(c-2.7,c+2.7);loose('#cdbf9f',PLAIN,()=>block(g,0,5.4,y,y+4.1,.06));loose(TRIM,PLAIN,()=>{for(const u of [0,5.4])block(g,u-.25,u+.25,y-.2,y+4.6,.4);block(g,-.25,5.65,y+4.2,y+4.8,.62);block(g,-.25,5.65,y-.5,y,.45);for(let i=0;i<4;i++){m.arch(g,.75+i*1.3,y+3.6,y+3.6,.52,.16,.5,8);const p=spot(g,.1+i*1.3,.5,0);k.cone(p[0],p[2],.1,.03,y+4.1,y+5.3,5)}const p=spot(g,2.7,.35,0);k.cone(p[0],p[2],.2,.42,y,y+.8,8);k.cone(p[0],p[2],.42,.2,y+.8,y+1.1,8)});loose('#a99f7d',PLAIN,()=>{const p=spot(g,2.7,.25,0);k.cone(p[0],p[2],.12,.5,y+1.1,y+2.8,7);k.cone(p[0],p[2],.5,.1,y+2.8,y+3.4,7)});for(const u of [1.35,4.05])m.figure(...g.at(u,.42).flatMap((v,i)=>i?[y,v]:[v]),3,{ink:'#eae0c6',turn:215})}
    // Towards the gate passage: corbels, merlons and two stepped gables.
    consoles(w,21,{a:4,b:w.long,out:.7,h:1.5});const q=W(-7,-24.4,-6);k.solid(box(-7,-24.4,-6.2,-6),22.4,24.6);battle(q,24.5,{});o.lines(q,[[24.3,.24,.12]])
    const wg=W(-5.2,-28,-6);steps(wg.part(0,10.6),24.6,33.4,{n:7,thick:.8,chimney:2.6});steps(wg.part(11,21.6),24.6,30.6,{n:5,thick:.8,chimney:2.4});const eg=E(17,-28,-6);steps(eg.part(11.4,22),24.6,33.4,{n:7,thick:.8,chimney:2.4});steps(eg.part(.4,11),24.6,30.6,{n:5,thick:.8,chimney:2})
    o.hip([P(-4.8,-27.6),P(16.6,-27.6),P(16.6,-17.4),P(-4.8,-17.4)],P(-4.8,-23.4),P(16.6,-23.4),24.4,32.2,{over:.05,gables:[1,1]});o.hip([P(-4.8,-17.4),P(16.6,-17.4),P(16.6,-6.4),P(-4.8,-6.4)],P(-4.8,-11.4),P(16.6,-11.4),24.4,29.2,{over:.05,gables:[1,1]});for(const [v,y] of [[-23.4,32.2],[-11.4,29.2]])crest(P(-4.6,v),P(16,v),y+.1,.8)
    cornice(n,24.6,{out:.4});battle(n,24.6,{});for(const u of [6.4,10.4])dorm(n.part(0,n.long,-.8),n.c(u),25,{w:2,h:3,crest:2.8,light:[1.2,2.3]});battle(E(17.3,-28,-11),24.6,{});battle(E(26.5,-11,-6),23,{})
    // Turret on the corner to the court.
    {const [x,z]=P(-5.4,-27.4),T=turned(x,z,K.turn);k.solid(T.box(-2,-2,2.2,2.2),-1,30.4);const r=round(x,z,2.3,8,K.turn+22.5),r2=round(x,z,2.55,8,K.turn+22.5);k.solid(r,30,35);for(const f of facesOf(r))loose(VOID,PLAIN,()=>block(f,f.long/2-.38,f.long/2+.38,33,34.2,.03));for(const f of facesOf(r2))cornice(f,35.2,{out:.2});for(const f of facesOf([...T.box(-2,-2,2.2,2.2)].reverse())){slits(f,[2.1],27);slits(f,[2.1],17);slits(f,[2.1],10);slits(f,[2.1],4);loose(TRIM,PLAIN,()=>block(f,0,f.long,30.2,30.45,.14))}cap([x,z],2.85,35.1,42.6,{n:8,tip:2})}
  })
  // The great stair with its porch.
  k.using(story(['Great stair','Große Treppe'],['The stair to the rooms of the emperor winds up in a tower of windows, above an open porch with pointed arches.','Die Treppe zu den Räumen des Kaisers windet sich in einem Turm aus Fenstern empor, über einer offenen Vorhalle mit Spitzbögen.']),()=>{
    const [x,z]=P(1.2,-29.6),oct=r=>round(x,z,r,8,K.turn+22.5),free=f=>{const [a,b]=f.at(f.long/2),d=[a-x,b-z];return d[0]*-.574+d[1]*.819<1},r=3.35,O=[]
    for(const f of facesOf(oct(r)))if(free(f)){const c=f.long/2;for(const y of [8.4,13.2,18]){for(const s of [-1,1])O.push([f.at(c+s*.45),y,'pointed',.76,3,.35,'pane']);loose(TRIM,PLAIN,()=>{block(f,c-1.02,c+1.02,y-.28,y,.2);block(f,c-1.02,c+1.02,y+3.15,y+3.35,.16);block(f,c-.85,c+.85,y+1.45,y+1.57,-.05,-.2);block(f,c-.9,c+.9,y-.95,y-.35,.05)})}cornice(f,24,{out:.35})}
    k.solid(oct(r),0,24,{openings:O});oct(r).forEach(([a,b],i)=>{const d=[(a-x)/r,(b-z)/r];if(d[0]*-.574+d[1]*.819>.5)return;const px=a+d[0]*.15,pz=b+d[1]*.15;loose(TRIM,PLAIN,()=>{k.cone(px,pz,.32,.28,6.4,23.8,8);k.cone(px,pz,.3,.04,24,26.4,6);k.cone(px,pz,.3,.5,12.2,12.7,7);k.cone(px,pz,.5,.1,16,16.8,7)});if(i%2===0)m.figure(px+d[0]*.35,12.7,pz+d[1]*.35,2.6,{ink:'#e6dcc2',turn:Math.atan2(d[0],-d[1])*57.29578})})
    const u=3,U=[];for(const f of facesOf(oct(u)))for(const s of [-1,1])U.push([f.at(f.long/2+s*.45),25.6,'pointed',.62,2.6,.3,'pane']);for(const f of facesOf(oct(r+.25)))if(free(f))pierced(f,24,{h:1});k.solid(oct(u),23.9,29.6,{openings:U});for(const f of facesOf(oct(u))){cornice(f,29.8,{out:.45});loose(TRIM,PLAIN,()=>{m.arch(f,f.long/2,27.2,27.2,.95,.14,.12,8);})}
    cap([x,z],3.35,29.75,38,{n:8,tip:2.4});oct(3.1).forEach(([a,b])=>loose(TRIM,PLAIN,()=>{k.cone(a,b,.24,.2,29.6,31.4,6);k.cone(a,b,.3,.12,31.4,32.6,6)}))
    // Porch: five open sides with a terrace.
    const R=6.9,p=oct(R),sidesOut=facesOf(p).filter(free);sidesOut.forEach(f=>{const c=f.long/2,w=Math.min(1.95,c-.75),s=2.6,hole=[[c-w,.05],[c+w,.05]];for(let i=0;i<=6;i++){const t=i/6*Math.PI/3;hole.push([c-w+2*w*Math.cos(t),s+2*w*Math.sin(t)*.72])}for(let i=5;i>=0;i--){const t=i/6*Math.PI/3;hole.push([c+w-2*w*Math.cos(t),s+2*w*Math.sin(t)*.72])}k.plate(f.frame(c,-.35),[[-c,0],[c,0],[c,6.2],[-c,6.2]],[hole.map(([a,b])=>[a-c,b])],.7);loose(TRIM,PLAIN,()=>{for(let i=2;i<hole.length-1;i++){const [a,b]=hole[i],[d,e]=hole[i+1];k.beam(spot(f,a,.03,b+.08),spot(f,d,.03,e+.08),.26,.2)}for(const q of [-1,1]){const [a,b]=f.at(c+q*(w+.12),.02);k.column(a,b,.15,.4,s,{n:7})}});cornice(f,6.3,{out:.35});pierced(f,6.3,{out:.15,h:1.1})})
    k.solid(oct(R-.1),5.7,6.25,{top:['#cbc2ae',PAVING]});for(let i=0;i<8;i++){const q=p[i],d=[(q[0]-x)/R,(q[1]-z)/R];if(d[0]*-.574+d[1]*.819>.35)continue;const g=round(q[0]+d[0]*.15,q[1]+d[1]*.15,.62,4,Math.atan2(d[0],-d[1])*57.3+45);k.solid(g,-.3,7.4);loose(TRIM,PLAIN,()=>{const [a,b]=[q[0]+d[0]*.15,q[1]+d[1]*.15];k.cone(a,b,.62,.62,7.4,7.7,4);for(const e of [0,90,180,270]){const [s,t]=polar([a,b],e,.36);k.cone(s,t,.14,.03,7.7,8.7,5)}k.cone(a,b,.32,.04,7.7,9.4,6);k.beam([a,5.7,b],[a+d[0]*1.3,5.9,b+d[1]*1.3],.26,.28)})}
    for(let i=0;i<4;i++)k.solid(oct(R+1.4-i*.36),-.3,.16*(i+1));for(let i=0;i<6;i++)k.solid(oct(R-1.4-i*.36),.5,.64+.17*(i+1));{const f=facesOf(oct(r)).filter(free)[2];if(f)loose('#4a2b24',WOOD,()=>block(f,f.long/2-.75,f.long/2+.75,1.6,4.6,.05))}
  })
  // The square tower of the keep with four turrets.
  const T=sides(Q)
  k.using(story(['Square tower','Viereckturm'],['A square tower with round turrets on its corners guards the keep on the side of the chapel.','Ein viereckiger Turm mit runden Ecktürmchen sichert den Donjon zur Kapelle hin.']),()=>{
    const a=5.7,b=4.9,fs=[T.N(-b,-a,a),T.E(a,-b,b),T.S(b,-a,a),T.W(-a,-b,b)],O=[];fs.forEach((f,i)=>{const c=f.long/2;for(const y of [12.4,18.4])O.push(...win(f,c,y,1.6,2.4,{cross:[.55]}));O.push(...holes(f,[c+2],6.5,.55,1.4),...holes(f,[c-1.6],1.9,.6,1.1));if(i<4)loose(TRIM,PLAIN,()=>m.arch(f,c,14.9,14.9,1.1,.2,.14,8))})
    k.solid(Q.box(-a,-b,a,b),-13,24,{openings:O});for(const s of [-1,1])for(const t of [-1,1]){const [x,z]=Q.P(s*a,t*b);k.solid(round(x,z,.75,4,Q.turn+45),-13,22.4);k.using({ink:STONE,kind:ASHLAR},()=>k.cone(x,z,.6,2,20.6,24.4,18));k.solid(round(x,z,2,20),24.3,31.6);loose(TRIM,PLAIN,()=>{for(const y of [24.3,28,31.4])k.cone(x,z,2.03,2.18,y,y+.24,20)});k.parapet(round(x,z,2.12,16),31.6,{thick:.36,breast:.75,high:.9,merlon:1.3,gap:.65,loops:false});for(const e of [0,90,180,270])loose(VOID,PLAIN,()=>{const f=side(x,z,2,e+Q.turn+45,.8);block(f,.05,.75,25.9,26.8,.05)})}
    const g=.85,big=[T.N(-b-g,-a-g,a+g),T.E(a+g,-b-g,b+g),T.S(b+g,-a-g,a+g),T.W(-a-g,-b-g,b+g)];fs.forEach(f=>consoles(f,22,{a:1.6,b:f.long-1.6,out:g,h:1.6}));k.solid(Q.box(-a-g,-b-g,a+g,b+g),23.6,27.4);big.forEach(f=>{const c=f.long/2;loose(VOID,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*2.3-.4,c+s*2.3+.4,25.8,26.7,.03)});slits(f,[c-1.2,c+1.2],24.6);loose(TRIM,PLAIN,()=>block(f,0,f.long,27.2,27.4,.14));const d=f.part(c-1.1,c+1.1,.02);k.solid([d.at(0),d.at(2.2),d.at(2.2,-2),d.at(0,-2)],24,28.8,{openings:o.cross(d,1.1,25.4,1.1,2.4,{n:2,cross:[.6],rim:.1,post:.1,panes:2,sill:false,deep:.25})});m.gable(d,28.75,30.6,{thick:.4,copeWide:.2});o.hip([d.at(0,-.2),d.at(0,-3),d.at(2.2,-3),d.at(2.2,-.2)],d.at(1.1,-.2),d.at(1.1,-3),28.8,30.4,{over:.04,gables:[1,1],ridge:SLATES})})
    const lo=Q.box(-a-1,-b-1,a+1,b+1).map(p=>at(p,27.3)),hi=Q.box(-a+.6,-b+.6,a-.6,b-.6).map(p=>at(p,30));k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++)o.up(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i])});k.solid(Q.box(-a+.6,-b+.6,a-.6,b-.6),29,31.4);for(const f of facesOf([...Q.box(-a+.4,-b+.4,a-.4,b-.4)].reverse()))battle(f,31.2,{a:1.4,b:f.long-1.4});o.hip(Q.box(-a+1.3,-b+1.3,a-1.3,b-1.3),Q.P(-1.7,0),Q.P(1.7,0),31.3,41,{over:.1});crest(Q.P(-1.7,0),Q.P(1.7,0),41,1.3)
    {const [x,z]=Q.P(-a-1.2,b-1);k.solid(round(x,z,1.5,14),20,36);loose(TRIM,PLAIN,()=>k.cone(x,z,1.53,1.8,35.7,36,14));cap([x,z],1.85,35.98,42.4,{tip:2})}stackAt(Q.P(-3.6,-3.2),Q.turn,31,38);stackAt(Q.P(3.4,3),Q.turn,31,37.4)
    // Low wall with a gate between keep and chapel, and the steps behind.
    const f=face([15.6,14.6],[21.6,13.2]);const n=f.at(3,1)[1]<f.at(3)[1]?f:face([21.6,13.2],[15.6,14.6]);k.solid([n.at(-1),n.at(n.long+1),n.at(n.long+1,-1.6),n.at(-1,-1.6)],-1,10.4,{openings:[[n.at(3.1),.05,'round',2.4,4.6,1,'dark'],...holes(n,[3.1],8,.6,.8)]});cornice(n,10.5,{out:.3});loose(TRIM,PLAIN,()=>m.arch(n,3.1,.05,3.45,1.2,.3,.14,10));{const [x,z]=n.at(.2,.2);loose(TRIM,PLAIN,()=>{k.cone(x,z,.1,1.1,5.2,7,12)});k.solid(round(x,z,1.1,12),7,10.9)}
  })
  void hero;void pointed;void tracery;void pierced
}

function gate(k,m,o,{consoles,holes,slits,battle,steps,cornice,crest,hero,pointed,spot,stackAt,walk,win,cap}){
  const {loose,block}=m,{P,box}=G,{N,S:So,W,E}=sides(G)
  k.using(story(['Gate with drawbridge','Tor mit Zugbrücke'],['The gate lies tight beside the tower of the keep. Two long slots took the arms of the drawbridges, one for carts and one for people on foot.','Das Tor liegt dicht neben dem Turm des Donjons. Zwei lange Schlitze nahmen die Arme der Zugbrücken auf, eine für Wagen und eine für Fußgänger.']),()=>{
    const f=So(.4,4,23),O=[...holes(f,[7.6,14.2],2.6,.8,1.3),...holes(f,[4.6,11,16.6],-4,.6,1)];k.solid(box(4,-8.8,23,.4),-15,14.6,{openings:O,top:['#a59f93',CLOTH]});k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,f.long,-15,-8.5,.12,-.1,1.4))
    walk(f,{a:1.8,b:18.4,y0:5.4,eave:10.4,top:12.5});const q=So(-.7,4,23);k.solid(box(4,-1.6,23,-.7),12,15);cornice(q,15,{out:.4});battle(q,15,{inset:-.3});loose(VOID,PLAIN,()=>{for(const u of [4,8.6,14])block(q,u-.45,u+.45,13,13.6,.03)});loose(TRIM,PLAIN,()=>block(q,0,q.long,13.9,14.05,.14))
    o.hip([P(13.8,-8.8),P(23,-8.8),P(23,-1.6),P(13.8,-1.6)],P(13.8,-5),P(23,-5),14.8,22,{over:.1,gables:[1,1]});crest(P(14.6,-5),P(22.5,-5),22.1,.8);steps(W(13.6,-9,-1.4),14.6,23.4,{n:6,thick:.8,chimney:2.4})
    {const w=So(-8.8,4,23);void w;const c=N(-8.8,13,23);loose('#363e45',GLASS,()=>block(c,4,5.4,8.8,12,.02));loose(TRIM,PLAIN,()=>{block(c,4.62,4.78,8.8,12,.1);block(c,4,5.4,10.8,10.95,.1);block(c,3.7,5.7,12,12.2,.16);block(c,0,c.long,14.3,14.6,.3)})}
    // Turret beside the passage.
    {const [x,z]=P(23.6,-4),r=round(x,z,2.05,8,G.turn+22.5),b=round(x,z,2.35,8,G.turn+22.5);k.solid(r,-1,24.2);for(const h of facesOf(r)){slits(h,[h.long/2],20);slits(h,[h.long/2],12)}for(const h of facesOf(b))loose(TRIM,PLAIN,()=>block(h,0,h.long,23.6,24,.05));k.solid(b,24,24.3);k.parapet(b,24.2,{thick:.4,breast:.85,high:.95,merlon:1.1,gap:.5,loops:false})}
    // The passage: two walls and a vault above.
    const u0=22.6,u1=30.2;k.solid(box(u0,-8.8,24.7,1.3),-15,15);k.solid(box(28.2,-6,u1,1.3),-15,15);k.solid(box(24.6,-8.8,28.3,1.3),-15,-.05,{top:['#bdb4a0',PAVING]});k.solid(box(24.6,-7,28.3,-.6),6,15)
    const g=So(1.3,u0,u1),hole=(a,w,s)=>{const h=[[a-w/2,-.04],[a+w/2,-.04]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;h.push([a+Math.cos(t)*w/2,s+Math.sin(t)*w/2])}return h.map(([a,b])=>[a-g.long/2,b])};k.plate(g.frame(g.long/2,-.6),[[-g.long/2,-.05],[g.long/2,-.05],[g.long/2,15],[-g.long/2,15]],[hole(g.c(26.5),2.9,3.4)],1.2)
    loose(TRIM,PLAIN,()=>{m.arch(g,g.c(26.5),0,3.4,1.45,.34,.12,12);m.arch(g,g.c(26.5),0,3.4,1.9,.16,.2,12)});loose('#2a2826',PLAIN,()=>{for(const u of [24.4,28.6])block(g,g.c(u)-.2,g.c(u)+.2,5.6,13,.02);block(g,g.c(23.4)-.14,g.c(23.4)+.14,4,12.4,.02)});loose('#5f5a53',IRON,()=>{for(let i=0;i<7;i++)block(g,g.c(26.5)-1.25+i*.42-.04,g.c(26.5)-1.25+i*.42+.04,3.2,4.85,-.5,-.6);for(const y of [3.4,4,4.5])block(g,g.c(26.5)-1.4,g.c(26.5)+1.4,y,y+.08,-.5,-.6)});hero(g,g.c(26.5),8.6,2.4);consoles(g,12.8,{out:.7,h:1.5});k.solid(box(u0,1.2,u1,2),14.2,15.2);battle(So(2,u0,u1),15.1,{})
    // Arch high above the passage to the keep.
    {const h=So(-6.4,24.6,30.6),c=h.long/2,q=[[-1.7,14.9],[1.7,14.9]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;q.push([Math.cos(t)*1.7,17.2+Math.sin(t)*1.7])}k.plate(h.frame(c,-.6),[[-c,14.9],[c,14.9],[c,20],[-c,20]],[q],1.2);battle(h,19.95,{});loose(TRIM,PLAIN,()=>m.arch(h,c,17.2,17.2,1.7,.26,.12,12))}
    // Arch towards the court.
    {const h=N(-8.8,24.6,30.4),c=h.long/2;k.plate(h.frame(c,-.6),[[-c,0],[c,0],[c,15],[-c,15]],[[[-1.6,.02],[1.6,.02],...Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*1.6,3.4+Math.sin(i/10*Math.PI)*1.6])]],1.2);loose(TRIM,PLAIN,()=>{m.arch(h,c,0,3.4,1.6,.34,.14,12);m.arch(h,c,8.6,10.6,1.5,.24,.14,10);block(h,0,h.long,7.4,7.65,.18);block(h,0,h.long,14.8,15.1,.2)})}
    // Drawbridge with its beams, and the fixed bridge.
    k.using({ink:'#7a6a58',kind:WOOD},()=>{k.solid(box(24.9,1.2,28.1,7.4),-.3,0);k.solid(box(23,1.2,23.9,7.4),-.25,-.03)});loose('#4d3f33',WOOD,()=>{for(const u of [24.4,28.6]){k.beam(at(P(u,1),10.2),at(P(u,6.8),9.4),.3,.36);k.beam(at(P(u,6.6),9.4),at(P(u+(u<26?.6:-.6),7.2),0),.05)}for(const u of [24.9,28.1]){k.beam(at(P(u,1.3),1),at(P(u,7.4),1),.09);for(let v=1.8;v<7.4;v+=1.1)k.beam(at(P(u,v),0),at(P(u,v),1),.07)}})
  })
  void pointed;void stackAt;void win;void cap;void E;void N
}

/** The gatehouse on the lawn, the outer gate and the walls of the forecourt. */
function barbican(k,m,o,{consoles,holes,slits,battle,cornice,hero,pointed,spot}){
  const {loose,block}=m,{P,box}=V,{N,S:So,W,E}=sides(V),PAVE='#c3bba8'
  const arched=(f,y,top,r,s,{th=1.2,c=f.long/2,base=y,flat=1}={})=>{const h=[[c-r,base+.04],[c+r,base+.04]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([c+Math.cos(t)*r,s+Math.sin(t)*r*flat])}k.plate(f.frame(f.long/2,-th/2),[[-f.long/2,y],[f.long/2,y],[f.long/2,top],[-f.long/2,top]],[h.map(([a,b])=>[a-f.long/2,b])],th);loose(TRIM,PLAIN,()=>{for(let i=2;i<h.length-1;i++)k.beam(spot(f,h[i][0],.03,h[i][1]+.08),spot(f,h[i+1][0],.03,h[i+1][1]+.08),.26,.24)})}
  k.using(story(['Gatehouse before the bridge','Torbau vor der Brücke'],['Whoever wanted to reach the castle first had to pass this small walled yard. A stair with merlons climbs up beside it from the ditch.','Wer zur Burg wollte, musste zuerst durch diesen kleinen ummauerten Hof. Neben ihm steigt eine Treppe mit Zinnen aus dem Graben herauf.']),()=>{
    k.solid(box(-4.6,-8.5,4.8,5.6),-13,-.02,{top:[PAVE,PAVING]});k.solid([G.P(24.2,7.2),G.P(29,7.2),P(4.6,-7),P(-3,-8)],-13,-.03,{top:[PAVE,PAVING]});const f=So(5.6,-4.6,4.8);arched(f,0,5,1.75,2.6,{c:4.4});battle(f,5,{});loose(TRIM,PLAIN,()=>block(f,0,f.long,4.7,5,.25));loose(VOID,PLAIN,()=>k.polygon([[1,1.2],[1.9,1.2],[1.9,3],[1.45,3.9],[1,3]].map(([a,b])=>spot(f,a,.02,b))));k.solid(box(-4.6,4.4,4.8,5.6),4.9,5.05)
    for(const h of [W(-4.6,-7.4,5.6),E(4.8,-6,5.6)]){k.solid([h.at(0),h.at(h.long),h.at(h.long,-.8),h.at(0,-.8)],-.1,4.4);battle(h,4.3,{});slits(h,[2,5,8],1.4)}k.solid(box(3,-6,4.8,-2.4),0,6.4);const s=E(4.8,-6,-2.4);battle(s,6.3,{});consoles(s,4.7,{out:.4,h:1.2})
    const w=W(-4.6,-8.5,5.6);loose(VOID,PLAIN,()=>{const q=[[2.6,-11],[7.2,-11]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;q.push([4.9+Math.cos(t)*2.3,-6+Math.sin(t)*2.3])}k.polygon(q.map(([a,b])=>spot(w,a,.03,b)))});loose(TRIM,PLAIN,()=>m.arch(w,4.9,-11,-6,2.3,.4,.12,12))
    // Stair with merlons, down into the ditch.
    const d=face(P(-4.6,-3),P(-17,-4.4)),L=d.long,n=11;for(let i=0;i<n;i++){const a=i*L/n,b=a+L/n,y=2.6-i*1.02;k.solid([d.at(a,.7),d.at(b,.7),d.at(b,-.7),d.at(a,-.7)],-15,y+1.9);loose(TRIM,PLAIN,()=>k.solid([d.at(a-.08,.85),d.at(b+.05,.85),d.at(b+.05,-.85),d.at(a-.08,-.85)],y+1.86,y+2.05));slits(d.part(0,L,.7),[(a+b)/2],y+.4,1);slits(face(d.at(L,-.7),d.at(0,-.7)),[L-(a+b)/2],y+.4,1)}
  })
  k.using(story(['Outer gate','Äußeres Tor'],['The outer gate stands behind a dry ditch of its own, with two round watch turrets beside a flat arch.','Das äußere Tor steht hinter einem eigenen Trockengraben, mit zwei runden Wachttürmchen neben einem flachen Bogen.']),()=>{
    const f=sides(X).S(1.4,-4.4,4.4),c=4.4;arched(f,-1,4.4,2.1,1.4,{th:2.6,base:-1,flat:.72});k.solid(X.box(-4.4,-1.2,4.4,1.4),-10,-1,{top:[PAVE,PAVING]});battle(f,4.4,{a:2,b:6.8});battle(sides(X).N(-1.2,-4.4,4.4),4.4,{});k.solid(X.box(-4.4,-1.2,4.4,1.4),4.2,4.42);loose('#4a4b49',IRON,()=>{const g=f.part(0,8.8,-1.6);for(let i=0;i<=10;i++)k.beam(spot(g,c-2+i*.4,0,-1),spot(g,c-2+i*.4,0,2.6-Math.abs(i-5)*.12),.06);for(const y of [.4,1.6])k.beam(spot(g,c-2.1,0,y),spot(g,c+2.1,0,y),.06)});loose(TRIM,PLAIN,()=>{block(f,c-.7,c+.7,4.6,6,.2);block(f,0,8.8,3.5,3.7,.12)})
    const watch=([x,z],r,y,top)=>{k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.cone(x,z,r*(.4+i*.17),r*(.52+i*.17),y-1.6+i*.42,y-1.6+(i+1)*.42,18)});k.solid(round(x,z,r,22),y,top);loose(TRIM,PLAIN,()=>k.cone(x,z,r+.03,r+.2,top-.2,top,22));k.parapet(round(x,z,r+.1,16),top-.05,{thick:.34,breast:.6,high:.8,merlon:1.2,gap:.6,loops:false});for(const b of [150,200,250])slits(side(x,z,r,b,.4),[.2],y+.9,1.1)};watch(X.P(-3.5,.75),1.65,1.9,4.45);watch(X.P(3.5,.75),1.65,1.9,4.45)
    k.solid(X.box(4.2,-4,8.4,1),-10,3.4);battle(sides(X).S(1,4.2,8.4),3.3,{});watch(X.P(8.2,.9),1.05,1.2,4.2);k.solid(X.box(-7.4,-2,-4.2,.6),-10,2.8);battle(sides(X).S(.6,-7.4,-4.2),2.7,{})
    // Bridge over the outer ditch.
    k.solid(X.box(-2,1.3,2,9),-10,-1.02,{top:[PAVE,PAVING]});for(const u of [-2.3,2.3])k.solid(X.box(u-.35,1.4,u+.35,9.4),-10,.2);for(const u of [-2.3,2.3])k.solid(X.box(u-.6,8.8,u+.6,10.4),-10,.9)
  })
  // Walls around the lawns.
  const wall=(a,b,y0,y1,{th=.8,merlons=false}={})=>{const f=face(a,b);k.solid([f.at(-.1,th/2),f.at(f.long+.1,th/2),f.at(f.long+.1,-th/2),f.at(-.1,-th/2)],y0,y1);loose(TRIM,PLAIN,()=>k.solid([f.at(-.1,th/2+.12),f.at(f.long+.1,th/2+.12),f.at(f.long+.1,-th/2-.12),f.at(-.1,-th/2-.12)],y1-.03,y1+.16));if(merlons)battle(f.part(0,f.long,th/2),y1,{breast:.05,high:.85,thick:th})}
  k.using(story(['Forecourt','Vorhof'],['Lawns in front of the keep, behind low walls and a dry ditch.','Rasen vor dem Donjon, hinter niedrigen Mauern und einem Trockengraben.']),()=>{
    wall([-63.8,69.4],[-47.6,75.6],-9,.4);wall([-33.6,81.6],[-20.6,89],-9,2.2);wall([-20.6,89],[-5.8,61.2],-9,2.4);wall([-63.8,69.4],[-54.4,42],-9,.4);wall([-54.4,42],[-45.2,40.4],-13,.4);wall([-33,46],[-19,52.6],-3,1.4,{merlons:true});wall([-19,52.6],[-6.4,60.6],-3,1.6,{merlons:true});wall([-35.2,51],[-37.6,76.2],-2,1.1,{th:.5})
    for(const [x,z] of [[-20.6,89],[-54.4,42]]){k.solid(round(x,z,1.7,4,20),-9,2.6);loose(TRIM,PLAIN,()=>k.cone(x,z,1.95,.6,2.6,3.6,4))}
  })
}

/** Floor of the court, the walls below the ditch and the gate on the way up. */
function outside(k,m,o,{battle,slits,consoles,spot}){
  const {loose}=m
  k.using({ink:'#cfc6b2',kind:PAVING},()=>k.solid([A.P(10,12),A.P(70,12),B.P(50,12),C.P(34,12),[24,12],[10,20],[-6,18],K.P(-6,-20),G.P(30,-6),G.P(22,-6)],-15,0));k.solid([[2,30],[14,24],S.P(8,2.5),S.P(40,2.5),K.P(17,-9)],-15,-.4,{top:['#a9a48c',CLOTH]})
  k.using(story(['Outer walls','Außenmauern'],['A low wall holds the slope below the ditch. The way up from the village passes through this gate.','Eine niedrige Mauer hält den Hang unter dem Graben. Der Weg vom Ort herauf führt durch dieses Tor.']),()=>{
    const low=(p,y0,y1)=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]);k.using({ink:FOOT,kind:ASHLAR},()=>k.solid([f.at(-.2,.45),f.at(f.long+.2,.45),f.at(f.long+.2,-.45),f.at(-.2,-.45)],y0,y1))}};low([[-3,-66],[14,-60],[31,-51],[44,-41],[54.6,-30],[52,-8],[49.4,14],[44,38],[37,60]],-18.5,-11.6)
    const f=face([-15.6,-66.2],[-5.4,-63]),L=f.long,c=4,h=[[c-1.7,-16.4],[c+1.7,-16.4]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;h.push([c+Math.cos(t)*1.7,-13.4+Math.sin(t)*1.9])}k.plate(f.frame(L/2,-.7),[[-L/2,-19],[L/2,-19],[L/2,-9.6],[-L/2,-9.6]],[h.map(([a,b])=>[a-L/2,b])],1.4);for(const g of [f,face(f.at(L,-1.4),f.at(0,-1.4))]){battle(g,-9.7,{});consoles(g,-11,{a:2.4,b:5.6,out:.6,h:1.3})}{const [x,z]=f.at(0,-.7);k.using({ink:STONE,kind:ASHLAR},()=>k.cone(x,z,.4,1.3,-13.5,-11.6,16));k.solid(round(x,z,1.3,18),-11.6,-8);k.using({ink:'#a69d8a',kind:ASHLAR},()=>k.cone(x,z,1.55,0,-8,-5,18))}
  });void slits;void loose;void spot;void o
}

export const castle=surveyed({
  id:'pierrefonds',name:['Château de Pierrefonds','Schloss Pierrefonds'],place:['France','Frankreich'],spot:[2.98019,49.34694],zero:111,survey:170,office:'fr',park:130,reach:230,themes:[['5',['Restored by Viollet-le-Duc','Restauriert von Viollet-le-Duc']]],
  soil:{uGrass:'#5f7a40',uDry:'#7d8851',uSoil:'#80765c',uRock:'#a39c88',uTree:'#365030',uPath:'#c9bea4'},
  clear:clearOf([...BARE,LAWN]),
  land:(x,z,y)=>within(grow(CASTLE,1.2),x,z)?-15.5:within(grow(CASTLE,5.5),x,z)&&!(z>40&&x>-34)?Math.min(y,-11.6):within([[-50,27],[-36,27],[-35,41],[-46,45],[-50,40]],x,z)?-12:within(V.box(-5,-9,5.2,6),x,z)?Math.min(y,-3):y,
  look:{loose:true,wall:['#e0d6be',6],trim:'#e9e0cc',windows:{wide:1,high:1.7,every:3.4,story:3.6},parts:[]},
  more,
  about:['The ground, the plan of all wings, the centres of the towers and the heights of the roofs come from the laser survey of the French mapping agency. Fronts, wall walks, dormers and turrets are drawn by hand after photographs, to about half a metre. The two tall stair towers, the finials and the statues are estimated in height. The laser could not see into the narrow yard behind the keep, and the covered stair and the arch above the gate passage are partly estimated. Carving is only hinted at. The scaffolding on the west wing during the present repairs is left out, and so is the inside.','Gelände, Grundriss aller Flügel, Mittelpunkte der Türme und Höhen der Dächer stammen aus der Laservermessung des französischen Kartenamts. Fronten, Wehrgänge, Gauben und Türmchen sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die beiden hohen Treppentürme, die Dachspitzen und die Standbilder sind in der Höhe geschätzt. In den engen Hof hinter dem Donjon konnte der Laser nicht sehen; die gedeckte Treppe und der Bogen über der Tordurchfahrt sind teilweise geschätzt. Bauschmuck ist nur angedeutet. Das Gerüst am Westflügel während der laufenden Arbeiten fehlt, ebenso das Innere.'],
  stages:[[2026,['Today','Heute'],['The castle as Viollet-le-Duc and his successor left it in 1885.','Das Schloss, wie Viollet-le-Duc und sein Nachfolger es 1885 hinterließen.']]],
  mini:{view:[[0,8,0],205,30,175],foot:-13},
  home:[[-6,8,8],208,17,165],
  sights:[[['Great towers and gate','Große Türme und Tor'],[-20,14,34],207,9,92],[['Court and north wing','Hof und Nordflügel'],[14,6,-20],225,14,32,0],[['Keep and great stair','Donjon und große Treppe'],[-2,14,8],350,16,46,0],[['Gallery on the court','Galerie am Hof'],[-24,8,-10],100,10,46,0],[['Chapel tower','Kapellenturm'],[34,10,16],118,4,72],[['From the village','Vom Ort aus'],[-30,6,-6],290,3,130],[['From above','Von oben'],[0,4,0],200,56,190]],
  story:[['Louis of Orléans, brother of King Charles VI, began the castle in 1396. He was murdered in 1407, before it was finished. In 1617 the troops of Louis XIII took and dismantled it. For two centuries it stood as a ruin on its hill, until Napoleon I bought it in the early 19th century.','Ludwig von Orléans, der Bruder König Karls VI., begann die Burg 1396. 1407 wurde er ermordet, bevor sie fertig war. 1617 nahmen die Truppen Ludwigs XIII. sie ein und machten sie unbrauchbar. Zwei Jahrhunderte stand sie als Ruine auf ihrem Hügel, bis Napoleon I. sie Anfang des 19. Jahrhunderts kaufte.'],
    ['In 1857 Napoleon III asked Eugène Viollet-le-Duc to repair the keep. From 1862 the whole castle was rebuilt as a home for the imperial court. Viollet-le-Duc did not copy the old state. He drew his own ideal of a castle, inside and out. The end of the Empire in 1870 stopped the money. He died in 1879, and his son-in-law Maurice Ouradou led the work until 1885. Many rooms never got their furniture.','1857 beauftragte Napoleon III. Eugène Viollet-le-Duc, den Donjon herzurichten. Ab 1862 wurde die ganze Burg als Sitz für den kaiserlichen Hof neu gebaut. Viollet-le-Duc kopierte nicht den alten Zustand. Er zeichnete sein eigenes Ideal einer Burg, innen wie außen. Mit dem Ende des Kaiserreichs 1870 versiegte das Geld. Er starb 1879, sein Schwiegersohn Maurice Ouradou führte die Arbeiten bis 1885 weiter. Viele Räume wurden nie eingerichtet.']],
  sources:[['Château de Pierrefonds, Centre des monuments nationaux','https://www.chateau-pierrefonds.fr/'],['Ministère de la Culture, base Mérimée PA00114803 (French)','https://pop.culture.gouv.fr/notice/merimee/PA00114803']]
})
