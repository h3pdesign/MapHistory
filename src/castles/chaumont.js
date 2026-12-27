import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,CLOTH,frame,grow,PAVING,PLAIN,rect,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 lies 0.7 m under the court. The three wings are not square to
// each other, so each has a plan of its own: u along the wing, v to the right of it.
const WEST=turned(-20.6,-24,173.4),EAST=turned(7.85,-22,172.1),SOUTH=turned(-16,9.7,82.5),GATE=turned(21.9,12.9,128)
const STONE='#f1ebdb',TRIM='#eadfc8',SLATES='#686e78',LEAD='#7d8791',BRICKS='#c08a70',WOODS='#8a6148'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-37,-29],[-22,-33],[5,-41],[30,-37],[31,-18],[27,-2],[35,4],[34,14],[26,24],[14,27],[-20,30],[-37,31]],[[29,133],[45,128],[38,106],[52,99],[90,90],[99,132],[96,142],[70,147],[69,161],[45,167],[34,161]]]
const story=(name,text)=>({item:{name,text}}),near=([x,z],q)=>[x+q,z+q]

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#b56e52'}),t=tools(k,m,o)
  towers(k,m,o,t);gatehouse(k,m,o,t);east(k,m,o,t);south(k,m,o,t);west(k,m,o,t);yard(k,m,o,t);stables(k,m,o)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Stones that carry an upper wall. */
  const teeth=(f,y,{h=.95,out=.42,every=.85,from=0,to=f.long}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every));for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;block(f,u-.2,u+.2,y-h*.5,y+.02,out,-.1,out*.55);block(f,u-.17,u+.17,y-h,y-h*.5,out*.6,-.1,.06)}})
  /** The carved band: a flaming hill beside two crossed letters C, over and over. */
  const band=(f,y,{h=.95,from=0,to=f.long,keep=()=>true}={})=>{o.lines(f,[[y-.14,.14,.12],[y+h,.16,.16]],{from,to});loose('#ddd0b5',PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/1.05)),e=(to-from)/n;for(let i=0;i<n;i++){const u=from+(i+.5)*e,r=h*.27;if(!keep(...f.at(u)))continue;if(i%2){m.arch(f,u-r*.5,y+h*.45,y+h*.45,r,.12,.08,5,50,310);m.arch(f,u+r*.5,y+h*.45,y+h*.45,r,.12,.08,5,-130,130)}else{const p=(a,b,q)=>{const [x,z]=f.at(u+a,q);return [x,y+b*h,z]};k.polygon([p(-.38,.12,.1),p(.38,.12,.1),p(0,.62,.1)]);for(const a of [-.2,0,.2])k.beam(p(a*.6,.55,.08),p(a*1.6,.9,.08),.09,.07)}}})}
  /** A round tower with an upper wall that stands out on stones. wins: [bearing, y, w, h, n]; holes: bearings of the small openings above. */
  function tower(x,z,r,{y0,yc,ye,out=.45,wins=[],holes=[],roof,rings=[],carved,hole=[.75,.95,'round'],tip=2.6}){
    const flats=new Map();for(const [b,,w] of wins)flats.set(b,Math.max(flats.get(b)||0,w+.55))
    const open=wins.flatMap(([b,y,w,h,n=1,own])=>{const f=side(x,z,r,b,flats.get(b));return o.cross(f,f.long/2,y,w,h,{n,cross:h>1.8?[.62]:[],panes:h>1.8?3:0,rim:.18,...own})})
    k.solid(drum(x,z,r,[...flats],40),y0,yc+.1,{openings:open});k.cone(x,z,r+.45,r+.05,y0-3,y0+1.4,40)
    const R=r+out,wide=hole[0]+.5;k.solid(drum(x,z,R,holes.map(b=>[b,wide]),40),yc,ye,{openings:holes.map(b=>[side(x,z,R,b,wide).at(wide/2),yc+(ye-yc)*.42,hole[2],hole[0],hole[1],.5,'dark'])})
    for(const f of facesOf(round(x,z,r,Math.round(r*6.2832/.95))))teeth(f,yc,{every:9,out:out+.02})
    loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.02,R+.1,yc-.05,yc+.2,40);k.cone(x,z,R,R+.25,ye-.3,ye,40);for(const y of rings)k.cone(x,z,r+.04,r+.18,y,y+.24,40)})
    if(carved)for(const f of facesOf(round(x,z,r+.02,14)))band(f,carved,{keep:(a,c)=>!wins.some(([b,y,w,h])=>{const [e,g]=side(x,z,r,b,1).at(.5);return y<carved+1&&y+h>carved&&Math.hypot(a-e,c-g)<w/2+.8})})
    o.bell(x,z,[[R+.4,ye-.12],...roof]);m.finial(x,roof.at(-1)[1]-.1,z,tip)
  }
  /** A roof over any ring that leans inwards to a line from r to s. */
  const tent=(ring,r,s,y,top,out=.35)=>{const c=grow(ring,out),mid=(p,q)=>{const d=a=>(p[0]+q[0]-2*a[0])**2+(p[1]+q[1]-2*a[1])**2;return d(r)<d(s)?r:s};k.using({ink:SLATES,kind:SLATE},()=>{c.forEach((p,i)=>{const q=c[(i+1)%c.length],v=([a,b],h)=>[a,h,b],near=a=>(a[0]-r[0])**2+(a[1]-r[1])**2<(a[0]-s[0])**2+(a[1]-s[1])**2?r:s,a=near(p),b=near(q);a===b?o.up(v(p,y),v(q,y),v(a,top)):o.up(v(p,y),v(q,y),v(b,top),v(a,top));void mid});k.lid(c,y,[],true)});loose(LEAD,PLAIN,()=>{if(r!==s)k.beam([r[0],top+.05,r[1]],[s[0],top+.05,s[1]],.26,.2)})}
  const even=(n,L)=>Array.from({length:n},(_,i)=>(i+.5)*L/n)
  /** Small dormers of wood. */
  const wooden=(f,us,y,{back=.6,w=1.05,h=1.15}={})=>{for(const u of us)m.dormer(...f.at(u,-back),f.turn+90,y,{w,h,deep:2.4,ink:WOODS})}
  /** A chimney of stone with one panel of brick below its double cornice, small pots on top; plain: a shaft of brick. */
  function flue(x,z,degrees,y0,y1,{l=1.7,w=1.1,plain=false}={}){
    const g=frame(x,z,degrees),q=(e=0)=>rect(g,l+e,w+e),top=y1-1.7
    k.using(plain?{ink:BRICKS,kind:BRICK}:{ink:STONE,kind:ASHLAR},()=>k.solid(q(),y0,y1-.3))
    loose(plain?'#a9745c':TRIM,PLAIN,()=>{for(const [y,h,e] of [[y1-1.55,.18,.2],[y1-.55,.2,.24],[y1-.35,.22,.44]])k.solid(q(e),y,y+h)})
    loose('#a86a50',PLAIN,()=>{const n=l>1.5?3:2;for(let i=0;i<n;i++){const [a,b]=at(g,(i-(n-1)/2)*l*.32,0);k.cone(a,b,.17,.13,y1-.15,y1+.3,7)}})
    if(!plain)loose('#b57a62',PLAIN,()=>{for(const f of facesOf(rect(g,l,w).reverse())){const c=f.long/2,r=f.long*.25,h=Math.min(1.5,(y1-y0)*.3);m.block(f,c-r,c+r,top-h,top,.03,-.05);m.block(f,c-r*1.35,c+r*1.35,top-h*.68,top-h*.32,.03,-.05)}})
  }
  /** A dormer of stone under a plain pointed gable with a finial. */
  const gabled=(f,u,out,y,own)=>{o.lucarne(...f.at(u,out),f.turn+90,y,{...own,fancy:false});o.pinnacle(...o.spot(f,u,out-.15,y+own.h+.25+own.crest*.9),.9,.13)}
  return {teeth,band,tower,tent,even,wooden,flue,gabled}
}

function towers(k,m,o,{tower,flue}){
  k.using(story(['Great tower','Großer Turm'],['The south-west tower stands lowest on the slope. It belongs to the first part of the new castle, built by the Amboise family between 1465 and 1481.','Der Südwestturm steht am tiefsten am Hang. Er gehört zum ersten Teil des neuen Schlosses, den die Familie Amboise zwischen 1465 und 1481 baute.']),()=>{
    const [x,z]=[-27.3,23.7]
    tower(x,z,6,{y0:-8.5,yc:13.9,ye:16,out:.55,wins:[[262,-2.6,1.3,2,1],[262,-6,.7,1.5,1],[150,-3.2,1.3,1.6,1],[165,10.6,.5,1.1],[195,3,.45,1],[290,6,.45,1]],holes:[15,45,75,105,135,165,195,225,255,285,315,345],hole:[.6,.75,'rect'],rings:[],
      roof:[[5.7,17.3],[4.5,18.9],[3.5,20.5],[2.5,22.4],[1.6,24.3],[1.05,25.6]],tip:.1})
    // Balcony of the low window, lantern, turret of the stair and chimney.
    const b=side(x,z,6,262,2.2);m.loose(TRIM,PLAIN,()=>m.block(b,0,2.2,-3,-2.75,.7));m.balustrade(b,.05,2.15,-2.75,{h:.8,out:.55,step:.3})
    m.loose(LEAD,PLAIN,()=>{k.cone(x,z,1.12,1.12,25.4,25.9,12);for(let i=0;i<8;i++){const a=i*.7854;k.box(frame(x+Math.sin(a)*.9,z-Math.cos(a)*.9,i*45),.17,.17,25.9,28.2)}k.cone(x,z,.25,.25,25.9,28.2,6);k.cone(x,z,1.1,1.1,28,28.25,12)})
    m.spire(x,z,1.15,28.2,30.6,{n:8,ink:SLATES})
    const [a,c]=[x+4.3,z-1.7];k.solid(round(a,c,1.15,14),15,21.2,{openings:[[90,19.2,'slit',.25,.8,.3,'dark']]});m.spire(a,c,1.2,21.2,24.4,{n:12,ink:SLATES,seams:false})
    flue(x-3.6,z-1.4,0,16,23.2,{l:1.7,w:1.1})
  })
  tower(21.6,-26.8,6.1,{y0:-6,yc:12.7,ye:14.5,wins:[[15,8.2,1.6,2.8,2],[15,2.6,1.6,2.6,2],[75,8,1.4,2.4,2],[75,1.6,1.4,2.4,2],[120,8,1.4,2.4,2],[15,-3,.7,.4,1,{sill:false}]],holes:[350,20,50,80,110,140,170],rings:[5.9],carved:3.9,
    roof:[[5.6,15.5],[4.4,17],[3.3,18.7],[2.3,20.4],[1.25,21.9]],tip:.1})
  // The dark prism of slate on its roof.
  k.using({ink:SLATES,kind:SLATE},()=>k.solid(round(21.6,-26.8,1.15,8),21.4,24.6));m.spire(21.6,-26.8,1.2,24.5,26.4,{n:8,ink:SLATES,seams:false});flue(25.2,-28.9,100,15,23.2,{l:1.7,w:1.1,plain:true})
}

function gatehouse(k,m,o,{teeth,tower,tent,flue}){
  const {loose,block}=m,{F,P,box}=GATE
  const cone=[[4.9,14.1],[3.9,15.7],[2.9,17.4],[1.9,19.2],[1,20.7],[.12,21.9]]
  k.using(story(['Entrance','Eingang'],['Two round towers guard the drawbridge. The carved band shows a burning hill, chaud mont, and the crossed letters C of Charles II of Amboise.','Zwei Rundtürme bewachen die Zugbrücke. Das gemeißelte Band zeigt einen brennenden Hügel, chaud mont, und die verschlungenen Buchstaben C Karls II. von Amboise.']),()=>{
    tower(17.1,18.6,5.15,{y0:-5,yc:11,ye:13.2,wins:[[150,6.1,1,2.8],[150,.6,1,2.8],[88,6.2,.9,2.6],[215,.5,.7,1.8]],holes:[60,85,110,135,160,185,210],hole:[.8,.95,'round'],rings:[5.1],carved:2.4,roof:cone,tip:4})
    tower(26.6,6.4,5.15,{y0:-5,yc:11,ye:13.2,wins:[[112,6.1,1,2.8],[112,.6,1,2.8],[60,2,.7,1.6]],holes:[40,65,90,115,140,165,10],hole:[.8,.95,'round'],rings:[5.1],carved:2.4,roof:cone,tip:4})
    flue(14.7,20.2,48,13.4,21.6,{l:1.6,w:1.1});flue(29.9,7.6,48,13.4,22.8,{l:1.8,w:1.2})
    // Coats of arms on the two towers.
    for(const [x,z,b] of [[17.1,18.6,107],[26.6,6.4,152]]){const f=side(x,z,5.15,b,1.5);loose(TRIM,PLAIN,()=>{block(f,.1,1.4,4.4,4.6,.35);block(f,.25,1.25,4.6,7,.16);m.arch(f,.75,5.4,6.4,.42,.16,.24,6);block(f,.1,1.4,7,7.2,.35);block(f,.4,1.1,7.2,8.4,.18);block(f,.45,1.05,4.8,5.9,.26)})}
    const f=F(0,2.9,0,-2.9),b=F(-13,-4,-13,4),open=[[f.at(2.9),.95,'round',2.4,3.6,5,'dark'],[f.at(4.95),1,'rect',.75,2,1,'door'],[f.at(1.2),4.7,'slit',.3,4.4,.5],[f.at(4.4),4.7,'slit',.3,4.4,.5],[f.at(5.35),3.4,'slit',.25,4.2,.5],...o.cross(f,2.8,6.6,1.2,2.8,{n:1,cross:[.62]})]
    k.solid(box(-6,-2.9,0,2.9),-5,11.1,{openings:open});m.arch(f,2.9,.95,3.35,1.2,.3,.12);teeth(f,11)
    k.solid(box(-6,-3,.42,3),11,13.4,{openings:[1.2,2.9,4.6].map(u=>[F(.42,3,.42,-3).at(u+.1),12,'round',.75,.95,.5,'dark'])})
    loose(TRIM,PLAIN,()=>{block(f,1.9,3.7,4.9,6.2,.14);block(f,1.8,3.8,6.2,6.4,.26);block(f,1.8,3.8,4.75,4.92,.22);block(f,2.2,2.65,5.1,6,.22);block(f,2.95,3.4,5.1,6,.22);for(const u of [1.95,3.65])o.pinnacle(...o.spot(f,u,.2,6.4),2.2,.13)})
    // The side to the court: a wide arch under a small balcony with a breastwork.
    const back=[[b.at(4.2),.8,'round',3.3,4.4,4,'dark'],[b.at(4.4),6.9,'round',1.3,2.5,.6,'door'],...o.cross(b,4.4,11,1.4,2,{cross:[.6]}),...o.cross(b,1.4,6.9,1,1.7,{n:1,cross:[]})]
    k.solid(box(-13,-4,-5,4.6),-3,14,{openings:back});loose(TRIM,PLAIN,()=>{m.arch(b,4.2,.8,3.55,1.65,.35,.16);block(b,1.6,6.8,5.6,6.1,.8,-.1,.2)});k.parapet([b.at(1.7,.75),b.at(6.7,.75)],6.1,{closed:false,thick:.22,breast:.45,high:.5,merlon:.6,gap:.4,loops:false})
    o.lines(b,[[13.5,.4,.3]])
    o.hip([P(-13.2,-4.5),P(.6,-3.6),P(.6,3.6),P(-13.2,4.8)],P(-9.4,0),P(-4.4,0),13.7,21.9,{over:.2});m.finial(...near2(P(-4.4,0),21.8),3.4);m.finial(...near2(P(-9.4,0),21.8),2.4);m.dormer(...P(-1.1,0),128,15.4,{w:.8,h:.9,deep:1.6,ink:WOODS})
    // Bridge of wood over the ditch.
    k.using({ink:'#b8a58a',kind:WOOD},()=>k.solid(box(-.2,-2.2,7.5,2.2),.5,.95));for(const u of [3,6])k.solid(box(u-.4,-1.9,u+.4,1.9),-5,.5)
    loose('#6d5a48',WOOD,()=>{for(const v of [-2.1,2.1]){for(let i=0;i<=5;i++){const [x,z]=P(i*1.5,v);k.box(frame(x,z,128),.16,.16,.9,2.1);if(i<5){const [a,c]=P(i*1.5+1.5,v);k.beam([x,2,z],[a,2,c],.14,.12);k.beam([x,1,z],[a,1.9,c],.09);k.beam([x,1.9,z],[a,1,c],.09)}}}
      // Beams of the drawbridge with their chains.
      for(const v of [-1.6,1.6]){const p=(u,y)=>{const [x,z]=P(u,v);return [x,y,z]};k.beam(p(0,4.8),p(3.4,4.3),.22,.3);k.beam(p(3.3,4.3),p(3.5,1.9),.05)}})
  })
  // Roofs between gatehouse, east wing and south wing.
  const link=[[12.6,.6],[22.7,.6],[23.2,5],[15,6.6]];k.solid(link,-4,14.9);tent(link,[17.4,3.2],[19.4,3.4],14.9,18.8)
  const low=[[6.6,13.2],[13.6,12],[13.4,20],[7.4,18.8]],g=face([7.4,18.8],[13.4,20]);k.solid(low,-6,13,{openings:[[g.at(3),8,'rect',.8,1.8,.4,'pane'],[g.at(3),1.2,'rect',.8,1.6,.4,'pane'],[g.at(3),-2.6,'rect',.7,1.4,.4,'pane']]});o.lines(g,[[5.1,.24,.16],[12.6,.4,.3]]);tent(low,[9.6,16.2],[10.8,16.4],13,17.6)
  // The great stair in the corner of the court.
  k.using(story(['Great stair','Große Treppe'],['Eight-sided tower with carved pillars at its corners; the stair inside winds up to the rooms of all three wings.','Achteckiger Turm mit gemeißelten Pfeilern an den Ecken; innen windet sich die Treppe zu den Räumen aller drei Flügel.']),()=>{
    const [x,z]=[7.7,9],ring=round(x,z,4.1,8,14),open=[]
    for(const f of facesOf(ring)){const c=f.long/2,b=(f.turn+450)%360;if(b>250||b<45)for(const y of [2,6.2,10.4])open.push(...o.cross(f,c,y,1.35,2.3,{n:1,cross:[.55],panes:4,hood:'flat'}));o.lines(f,[[5.3,.22,.16],[9.5,.22,.16],[13.2,.3,.25],[14.6,.35,.35]])}
    k.solid(ring,-1,15,{openings:open})
    for(const f of facesOf(round(x,z,4.55,8,14)))m.balustrade(f,.1,f.long-.1,15,{h:.8,every:9,step:.34,pier:.2})
    for(const [a,c] of ring){loose(TRIM,PLAIN,()=>{k.cone(a,c,.52,.45,.5,5.4,8);k.cone(a,c,.62,.62,5.3,5.7,8);k.cone(a,c,.42,.36,5.7,13.2,8);k.cone(a,c,.55,.55,13,13.4,8)});o.pinnacle(a,13.4,c,5,.32)}
    k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,3.95,.25,15,22.6,8));m.finial(x-.3,22.4,z,1.9);m.finial(x+.3,22.4,z,1.9)
  })
}
const near2=([x,z],y)=>[x,y,z]

function east(k,m,o,{teeth,tent,wooden,flue}){
  const {loose,block}=m,{P,F,box}=EAST,L=23.6,D=-11.7
  k.using(story(['East wing','Ostflügel'],['Charles II of Amboise built this wing between 1498 and 1510. A gallery on carved stones runs along the court before the upper floor.','Karl II. von Amboise baute diesen Flügel zwischen 1498 und 1510. Vor dem Obergeschoss läuft zum Hof eine Galerie auf gemeißelten Konsolen.']),()=>{
    const f=F(0,0,L,0),b=F(L,D,0,D),open=[],us=[4.6,12.8,19.6]
    for(const u of us)open.push(...o.cross(f,u,7,1.7,2.9),...o.cross(f,u,1.8,1.7,2.7))
    open.push(...o.cross(f,1.5,6.9,1,1.6,{n:1,cross:[],hood:'flat'}),...o.cross(f,7.2,1.8,1.6,2.7),[f.at(21.9),.9,'rect',1,2.2,.4,'door'],...o.cross(f,1.2,12.6,.9,1.7,{n:1,cross:[]}))
    for(const u of [3,8,13.3,18.7])open.push(...o.cross(b,u,6.9,1.6,2.8),...o.cross(b,u,2,1.6,2.7),...o.cross(b,u,-2.6,1.1,2,{n:1,cross:[]}))
    k.solid(box(0,D,L,0),-6,11.5,{openings:open});o.lines(f,[[5.4,.26,.2],[1,.3,.16]]);o.lines(b,[[5.6,.26,.2]]);teeth(b,11.4,{out:.38})
    // Upper floor: to the court behind the gallery, outside on carrying stones; three tall windows run up into gables.
    const c=F(L,D-.4,0,D-.4),up=[1,5.6,8,10.6,13.3,16,18.7,21.6].map(u=>[c.at(u),12.6,'rect',.75,1.3,.4,'pane'])
    k.solid(box(0,D-.4,L,-.05),11.4,15.7,{openings:[...up,...us.flatMap(u=>o.cross(f,u,12.9,1.6,2.5)),...o.cross(f,1.2,12.6,.9,1.7,{n:1,cross:[]})]})
    o.lines(c,[[15.3,.4,.3]]);o.lines(f,[[15.4,.32,.25]]);teeth(f,11.5,{out:.75,every:1.1,from:2.6,h:.7,to:L-.4});loose(TRIM,PLAIN,()=>block(f,2.4,L,11.4,11.7,1));m.balustrade(f,2.5,L-.1,11.7,{h:.95,out:.85,step:.34,every:3.4})
    const E=[P(-.1,.1),P(L,.1),P(L,D-.4),P(-.1,D-.4)];o.hip(E,P(-.1,-5.6),P(20.4,-5.7),15.7,23.6,{gables:[1,0],over:.3})
    // The gable over the chapel, seen above its lower roof.
    const g=F(-.05,-.1,-.05,D-.3);m.gable(g,15.6,24,{thick:.7,copeWide:.4,mid:5.6})
    for(const u of us){const w=2.5,h=f.part(u-w/2,u+w/2,.05);k.using({ink:STONE,kind:ASHLAR},()=>{k.solid([h.at(0),h.at(w),h.at(w,-2),h.at(0,-2)],15.4,16.1);m.gable(h,16,18.4,{thick:.4,copeWide:.2})});for(const s of [.05,w-.05])o.pinnacle(...o.spot(h,s,.05,15.4),2.6,.18);o.pinnacle(...o.spot(h,w/2,0,18.3),1,.15)
      m.dormer(...f.at(u,-2.2),f.turn+90,18.3,{w:.9,h:1,deep:2,ink:WOODS});m.spire(...f.at(u,-2.9),.75,19.6,21.5,{n:8,ink:SLATES,seams:false,point:false})}
    wooden(b,[3.2,8.2],17,{back:1});wooden(b,[18],17,{back:1})
    flue(...P(-.4,-6),172,15,25.3,{l:2.1,w:1.2});flue(...P(8.2,-6),172,21,25.6,{l:2.1,w:1.2});flue(...P(22.8,-7.6),172,14,25.6,{l:1.7,w:1.3});flue(...P(20.6,-9.4),172,16,25,{l:1.5,w:1.1})
  })
  k.using(story(['Chapel','Kapelle'],['The chapel closes the wing towards the Loire. Its walls rise in two steps, each under a pierced stone rail with pinnacles.','Die Kapelle schließt den Flügel zur Loire hin ab. Ihre Mauern steigen in zwei Stufen auf, jede unter einer durchbrochenen Brüstung mit Fialen.']),()=>{
    const ring=[P(.1,.15),P(-8.6,.1),[9,-33.6],[13,-34],[15.6,-31.2],P(.1,-7.6)],up=grow(ring,-.25),fs=facesOf(ring.map(p=>p)),turnRing=facesOf([...ring].reverse()),open=[],open2=[],R=turnRing.filter(f=>f.long>1&&f.at(f.long/2)[1]<-22.5)
    void fs
    for(const f of R)if(f.long<5){const c=f.long/2;open.push([f.at(c),2.6,'pointed',1.25,5.6,.5,'pane']);loose(TRIM,PLAIN,()=>{block(f,c-1,c+1,2.3,2.6,.25);block(f,c-.05,c+.05,2.6,7.6,-.2,-.35);const p=(a,y)=>o.spot(f,c+a,.1,y);for(const s of [-1,1]){k.beam(p(s*.75,2.6),p(s*.75,7),.16,.16);k.beam(p(s*.75,7),p(s*.45,8.2),.16,.16);k.beam(p(s*.45,8.2),p(0,9.3),.16,.16)}});open2.push(...o.cross(f,c,11.6,.8,1.7,{n:1,cross:[]}))}
    const w=EAST.F(-8.6,.1,.1,.15);open.push(...o.cross(w,6.9,6.4,.8,1.8,{n:1,cross:[],hood:'flat'}),[w.at(1.6),4,'pointed',.6,2.8,.4,'pane']);open2.push(...o.cross(w,7.4,11.6,.8,1.7,{n:1,cross:[]}))
    k.solid(ring,-4,10.8,{openings:open});k.solid(up,10.7,14.7,{openings:open2});tent(up,[11.9,-28.6],P(0,-5.6),14.7,21.9,.1)
    for(const f of R){const s=f.at(f.long/2)[0]>14.5&&f.long>5;if(s)continue;o.lines(f,[[1,.35,.25],[10.2,.5,.45],[14.3,.35,.1]]);m.balustrade(f,0,f.long,10.8,{h:.75,out:.2,step:.32,every:f.long>5?3:9,pier:.2});m.balustrade(f,0,f.long,14.7,{h:.75,out:-.12,step:.32,every:f.long>5?3:9,pier:.2})}
    for(const [i,p] of [P(-8.6,.1),[9,-33.6],[13,-34],[15.6,-31.2]].entries()){loose(TRIM,PLAIN,()=>{k.cone(...p,.7,.55,-3.5,3,6);k.cone(...p,.5,.42,3,10.5,6);k.cone(...p,.38,.34,10.5,14.6,6)});o.pinnacle(p[0],14.6,p[1],4.2,.36);void i}
    m.finial(11.9,21.8,-28.6,2.2)
    // The passage to the round tower beside it.
    const pass=[[14.6,-29.6],[18,-29.4],[18,-23],[14.6,-23]];k.solid(pass,-5,14.4);tent(pass,[15.8,-26.2],[18,-26.2],14.4,18.4,.1)
  })
}

function south(k,m,o,{teeth,band,even,wooden,flue,gabled}){
  const {loose}=m,{P,F,box}=SOUTH,D=10.35,E=23.4
  k.using(story(['South wing','Südflügel'],['Built together with the gatehouse between 1498 and 1510. To the court it rests on open arches; on the outside runs the carved band with the burning hill.','Zusammen mit dem Torbau zwischen 1498 und 1510 gebaut. Zum Hof ruht er auf offenen Bögen, außen läuft das gemeißelte Band mit dem brennenden Hügel.']),()=>{
    const f=F(1.4,D,E,D),n=F(E,0,1.4,0),open=[],off=1.4
    for(const u of [2.7,5.2,8.3,10.8,13.4,16.2,19.5])open.push(...o.cross(f,u-off,6.6,1.15,2.2,{n:2,cross:[],panes:3}))
    for(const u of [5.2,13.4])open.push(...o.cross(f,u-off,1,1.7,3.8,{cross:[.5]}));open.push(...o.cross(f,16.2-off,.9,.9,1.6,{n:1,cross:[]}))
    for(const u of [5.2,9.2,13.4,19.3])open.push(...o.cross(f,u-off,-3,.6,1.9,{n:1,cross:[],panes:0}))
    const arches=[2.6,6.95,11.3,15.65,19.6]
    for(const [i,u] of arches.entries()){open.push([n.at(E-u),.75,'round',i>3?2.8:3.7,4.7,2.8,'stone']);loose(TRIM,PLAIN,()=>m.arch(n,E-u,.75,5.45-(i>3?1.4:1.85),i>3?1.4:1.85,.26,.12,12))}
    for(const u of [4.7,9,13,17.2])open.push(...o.cross(n,E-u,6.7,1.25,2.5,{n:1,cross:[.55],panes:3}))
    k.solid(box(1.4,0,E,D),-6,10.7,{openings:open})
    // Doors and windows at the back of the arches.
    const back=F(E,2.75,1.4,2.75);loose('#6b3b33',WOOD,()=>m.block(back,E-11.3-.6,E-11.3+.6,.75,3.6,.12));for(const u of [2.6,6.95,15.65])loose(TRIM,PLAIN,()=>{const c=E-u;m.block(back,c-.85,c+.85,1.7,4.2,.06);k.using({ink:'#3c4349',kind:PLAIN},()=>{m.block(back,c-.68,c-.07,1.85,4.05,.1);m.block(back,c+.07,c+.68,1.85,4.05,.1)})})
    o.lines(f,[[5.7,.26,.2],[10.35,.35,.35],[-3.4,.25,.2]]);o.lines(n,[[5.75,.22,.18],[6.15,.18,.14],[10.35,.35,.3]])
    for(const [a,b] of [[0,2.7],[4.9,10.8],[13,17],[18,E-off]])band(f,2.8,{from:a,to:b})
    o.hip(box(1.4,-.1,E+3,D+.1),P(1.4,4.7),P(E+1,4.7),10.7,16.9,{gables:[1,1]})
    for(const u of [4.6,8.7,12.8])gabled(n,E-u,-.1,10.7,{w:1.8,h:2.5,rows:[[.5,1.7]],wide:.95,crest:2,deep:2.6,cross:[]});wooden(n,[E-2.3,E-17],11.7);wooden(f,[4.3-off+1,9.6-off,13.4-off,19.3-off],12,{back:.9})
    for(const u of [9.4,13.8,19.8])flue(...P(u,4.7),82,14,19.4,{l:1.3,w:1})
    // The higher house at the west end, with a gable over the lower roof.
    const w=F(-7,D+.1,1.4,D+.1),q=[2.2,6],c=F(-7,D+.55,1.7,D+.55),hi=[...q.flatMap(u=>o.cross(w,u,1.3,1.4,2.8)),...o.cross(w,q[0],6.4,1.35,2.5),[w.at(1.1),-5,'round',.8,1.2,.4,'door']]
    k.solid(box(-7,0,1.4,D+.1),-7,10.6,{openings:hi});teeth(w,10.5,{out:.45});k.solid(box(-7,.02,1.7,D+.55),10.4,12.9,{openings:[1.1,6.6].map(u=>[c.at(u),11.6,'rect',.7,.75,.4,'dark'])});o.lines(c,[[12.6,.35,.25]])
    o.hip(box(-7.6,0,1.7,D+.55),P(-7.6,5.4),P(1.7,5.4),12.9,18.7,{gables:[1,1]});m.gable(F(1.72,D+.6,1.72,-.1),12.8,19.2,{thick:.6,copeWide:.35,mid:5.2});wooden(c,[2,6.1],14.4,{back:.9})
    flue(...P(1,3.9),82,15,20.6,{l:1.6,w:1.1});flue(...P(-6,5),82,16,21,{l:1.6,w:1.1})
    void even
  })
}

function west(k,m,o,{teeth,tent,wooden,flue,gabled}){
  const {loose,block}=m,{P,F,box}=WEST,D=9.9,L=40.5
  k.using(story(['West wing','Westflügel'],['The oldest wing, built between 1465 and 1481. From 1877 the architect Paul-Ernest Sanson renewed the private rooms for the Prince and Princess de Broglie.','Der älteste Flügel, gebaut zwischen 1465 und 1481. Ab 1877 erneuerte der Architekt Paul-Ernest Sanson die privaten Räume für den Prinzen und die Prinzessin de Broglie.']),()=>{
    const w=F(0,D,L,D),e=F(L,0,0,0),n=F(0,0,0,D),open=[]
    const one=(f,u,y,W,h,own)=>open.push(...o.cross(f,u,y,W,h,own)),small=(f,u,y,W=.65,h=1.1)=>open.push(...o.cross(f,u,y,W,h,{n:1,cross:[],panes:0}))
    for(const u of [5.2,13.9])one(w,u,6.6,1.4,2.6);one(w,18.9,6.6,1.2,2.6);one(w,5.2,1.6,1.3,3,{cross:[.6]});one(w,13.9,.6,1.4,3.6,{cross:[.7]});one(w,18.9,1.2,1.3,3.1)
    one(w,30.2,6.6,1.4,2.6);one(w,34.4,6.6,1.4,2.4);one(w,36.6,6.6,.7,2.6,{n:1});one(w,30.2,.9,1.35,3.4);one(w,35.4,.6,1.35,3.5);for(const y of [6,1.4])small(w,38.6,y)
    for(const v of [3.1,6.8]){one(n,v,6.7,1.35,2.6);one(n,v,1.7,1.35,2.9)}
    for(const u of [4.2,9.6,18.2])one(e,L-u,6.7,1.4,2.6);for(const u of [4.2,9.3,16.1])one(e,L-u,1.7,1.4,2.8);for(const u of [11.8,19])open.push([e.at(L-u),.8,'rect',1.2,3,.4,'door'])
    k.solid(box(0,0,L,D),-7,10.7,{openings:open});o.lines(n,[[5.2,.28,.22],[.9,.3,.25],[10.3,.4,.35]]);o.lines(w,[[5.2,.24,.18],[10.3,.4,.3]],{to:7.6});o.lines(e,[[10.15,.3,.25],[5.4,.22,.16]],{from:15})
    for(const v of [3.1,6.8])m.balustrade(n,v-.9,v+.9,1,{h:.65,every:9,step:.3,out:.02,pier:.14});loose(TRIM,PLAIN,()=>block(w,4.1,6.3,.8,1.05,.8));m.balustrade(w,4.15,6.25,1.05,{h:.8,out:.65,every:9,step:.3})
    // Upper wall on carrying stones, to the valley only.
    const c=F(7.8,D+.4,L,D+.4);teeth(w,10.2,{from:7.8});k.solid(box(7.8,2,L,D+.4),10.1,12.7,{openings:[8.9,13.4,14.4,18.9,30.3,34.2,37.6].map(u=>[c.at(u-7.8),11.5,'rect',.7,.8,.4,'dark'])});o.lines(c,[[12.4,.35,.25]])
    k.solid(box(7.8,.04,L,3),10,10.75)
    const eave=[P(-.1,-.1),P(8,-.1),P(8,D+.1),P(-.1,D+.1)];o.hip(eave,P(6.3,4.8),P(8,4.8),10.7,17.9,{gables:[0,1]})
    const v=([a,b],y)=>[a,y,b];k.using({ink:SLATES,kind:SLATE},()=>{o.up(v(P(8,-.4),10.5),v(P(L,-.4),10.5),v(P(L,4.8),18),v(P(8,4.8),17.9));o.up(v(P(8,D+.75),12.4),v(P(L,D+.75),12.4),v(P(L,4.8),18),v(P(8,4.8),17.9))});loose(LEAD,PLAIN,()=>k.beam(v(P(6.3,4.8),17.95),v(P(L,4.8),18.05),.28,.22));m.finial(...v(P(6.3,4.8),17.9),2.4)
    k.solid([P(7.8,4.6),P(7.8,D+.4),P(8.1,D+.4),P(8.1,4.6)],10.6,12.6);k.using({ink:STONE,kind:PLAIN},()=>{o.up(v(P(7.95,D+.6),12.45),v(P(7.95,4.8),17.8),v(P(8.05,D+.6),12.45));k.polygon([v(P(7.96,D+.1),10.7),v(P(7.96,D+.7),12.5),v(P(7.96,4.8),17.85)])})
    // Turrets at the corners and dormers of stone.
    for(const q of [P(0,.05),P(0,D-.05)]){m.turret(...q,.95,[4,5.4,10.3,14],{n:14,crenel:false,openings:[[n.turn+90,7,'rect',.5,1.5,.3,'pane']]})}
    const dorm={w:2,h:2.6,rows:[[.5,1.8]],wide:1.15,crest:2.4,deep:2.6,cross:[]};gabled(n,4.95,-.05,10.6,dorm);for(const u of [9.8,18.2,21.5])gabled(e,L-u,-.05,10.6,{...dorm,w:1.8,wide:1});o.lucarne(...w.at(5.2,-.1),w.turn+90,10.6,{...dorm,w:1.8,h:2,rows:[[.4,1.4]],crest:1.7,fancy:false})
    wooden(e,[L-14],11.6)
    // The tower of the latrines with a roof in two steps.
    const t=[20.2,D-1,28,D+4],tw=F(t[0],t[3],t[2],t[3]),holes=[];for(const [u,y,W,h] of [[1.6,6.1,.75,1.4],[5.5,6.2,.4,1.1],[5.5,1.4,.4,1.1]])holes.push(...o.cross(tw,u,y,W,h,{n:1,cross:[],panes:0}));holes.push([tw.at(3.2),1.2,'round',1,1.5,.4,'pane'])
    k.solid(box(...t),-7,9.6,{openings:holes});const ts=facesOf([P(t[0],t[1]),P(t[0],t[3]),P(t[2],t[3]),P(t[2],t[1])]);for(const f of [tw,F(t[0],t[1],t[0],t[3]),F(t[2],t[3],t[2],t[1])]){teeth(f,9.5);void ts}
    const h=box(t[0]-.4,t[1]-1,t[2]+.4,t[3]+.4),hw=F(t[0]-.4,t[3]+.4,t[2]+.4,t[3]+.4);k.solid(h,9.4,11.9,{openings:[1.2,7.2].map(u=>[hw.at(u),10.7,'rect',.65,.8,.4,'dark'])})
    o.hip([P(t[0]-.4,8),P(t[2]+.4,8),P(t[2]+.4,t[3]+.4),P(t[0]-.4,t[3]+.4)],P(23,11.2),P(25.4,11.2),11.9,14.6,{over:.3});k.solid(box(21.6,9.4,26.6,12.9),12.8,14.2,{openings:[[F(21.6,12.9,26.6,12.9).at(2.5),13.2,'rect',.35,.7,.3,'dark']]});tent([P(21.6,7),P(21.6,12.9),P(26.6,12.9),P(26.6,7)],P(24.1,10.2),P(24.1,9.4),14.2,18.9,.4);m.finial(...v(P(24.1,10.2),18.8),2)
    // Chimneys: two pairs of brick across the ridge, two with panels.
    for(const u of [8.7,28.4])for(const v of [3.6,5.7])flue(...P(u,v),83,15,21.3,{l:1.5,plain:true});for(const u of [15.2,39])flue(...P(u,4.7),83,15,20.6)
  })
  // Stair tower in the court.
  const [x,z]=[-16.8,2.8],ring=round(x,z,2.85,8,11),open=[],fs=facesOf(ring);fs.forEach(f=>{const b=(f.turn+450)%360;if(b>20&&b<75)open.push(...o.cross(f,f.long/2,2.9,.5,.8,{n:1,cross:[],panes:0}),...o.cross(f,f.long/2,5.7,.5,.8,{n:1,cross:[],panes:0}),...o.cross(f,f.long/2,8.3,.5,.8,{n:1,cross:[],panes:0}));if(b<20||b>340){open.push([f.at(f.long/2),.8,'rect',1,2.1,.4,'door']);loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,2.9,2.9,.75,.2,.14))}})
  k.solid(ring,-1,12.2,{openings:open});for(const f of fs)o.lines(f,[[11.9,.35,.25],[.7,.3,.14]]);k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,3.3,.1,12.2,18.6,8));m.finial(x,18.5,z,1.6)
  void loose
}

/** The court, its wall to the Loire, the well and plants in tubs. */
function yard(k,m,o){
  const {loose}=m,edge=[[-20.3,-29.6],[8,-32.4]],inner=[[-20,-24],[-20.3,-29.6],[8,-32.4],[7.8,-22],[11,1],[11,5],[4,6],[3.5,7.4],[-16,9.7],[-16.6,9]]
  k.solid([[-20.9,-30.2],[8.6,-33],[8.5,-31.8],[-20.6,-29]],-5,.8);k.solid([[-20.9,-30.2],[-20.2,-30.2],[-20,-23],[-20.8,-23]],-5,.8);loose('#6f6a60',PLAIN,()=>{const f=face(edge[1],edge[0]);for(let i=0;i<=14;i++){const [x,z]=f.at(i*f.long/14,-.2);k.box(frame(x,z,f.turn),.06,.06,.7,1.8);if(i<14){const [a,b]=f.at((i+1)*f.long/14,-.2);for(const y of [1.2,1.75])k.beam([x,y,z],[a,y,b],.05)}}})
  k.using({ink:'#d8c4a0',kind:CLOTH,loose:true},()=>k.lid(inner,.74));k.using({ink:'#c9c2b4',kind:PAVING,loose:true},()=>{k.lid([[-13.4,8.9],[3.6,6.8],[3.2,4.4],[-13.7,6.5]],.78);k.lid([[-16.4,-26],[8,-28.4],[8,-29],[-16.4,-26.6]],.78)})
  k.using(story(['Well','Brunnen'],['The wing that closed the court on this side was taken down in the 18th century. Since then the court looks out over the Loire.','Der Flügel, der den Hof auf dieser Seite schloss, wurde im 18. Jahrhundert abgetragen. Seitdem blickt der Hof über die Loire.']),()=>{const [x,z]=[-14.8,-25.4];k.cone(x,z,1.6,1.6,.5,.95,8);k.solid(round(x,z,.85,8),.9,1.9);loose('#59616b',PLAIN,()=>{for(const a of [0,2.1,4.2])k.beam([x+Math.sin(a)*.75,1.9,z-Math.cos(a)*.75],[x,3.6,z],.06)})})
  loose('#5f7040',14,()=>{for(const [a,b,c,d] of [[-19.6,-21,-16.6,-13],[-18.6,-10.5,-15.6,-5]]){const w=(a+c)/2;k.solid([[a,b],[c,b],[c+.9,d],[a+.9,d]],.6,1.35);void w}k.solid([[8.8,-18],[10.1,-18],[12.2,-3],[10.9,-3]].map(([x,z])=>[x-1.9,z]),.6,1.3)})
  // The round yew beside the chapel.
  k.using({ink:'#3f5532',kind:14,loose:true},()=>{const [x,z]=[4.4,-24.8];for(const [a,b,c,d] of [[2.6,3.3,.6,2.2],[3.3,3.1,2.2,4],[3.1,2,4,6],[2,.2,6,7.4]])k.cone(x,z,a,b,c,d,14)})
  loose('#4a4a48',PLAIN,()=>{for(const [x,z] of [[-9.8,3.6],[-6,3.1],[-1.9,2.6],[1.8,2.1]]){k.cone(x,z,.35,.5,.74,1.5,8)}});for(const [x,z] of [[-9.8,3.6],[-6,3.1],[-1.9,2.6],[1.8,2.1]])k.using({ink:'#5b7a3c',kind:14,loose:true},()=>{k.cone(x,z,.08,.06,1.5,2.2,5);k.cone(x,z,.7,.9,2,2.6,8);k.cone(x,z,.9,.1,2.6,3.4,8)})
}

/** The stables of 1877 around two yards, with a round tower in two steps. */
function stables(k,m,o){
  const {loose,block}=m,v=([a,b],y)=>[a,y,b],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  k.using(story(['Stables','Stallungen'],['Paul-Ernest Sanson built them in 1877 for the Prince and Princess de Broglie, in brick and stone around two yards: the larger for the owners, the other for their guests. A factory for glass and tiles had stood here before.','Paul-Ernest Sanson baute sie 1877 für den Prinzen und die Prinzessin de Broglie, aus Backstein und Stein um zwei Höfe: den größeren für die Besitzer, den anderen für ihre Gäste. Vorher stand hier eine Fabrik für Glas und Kacheln.']),()=>{
    /** One side: outer corners a, b and inner corners d, c, with the ridge at t from outside. */
    const wing=(a,b,c,d,{t=.5,lo=[4,3.9],top=8.8,y=-1.1,base=-3,doors=0,lights=0,dorms=true})=>{
      const f=face(b,a),g=face(d,c),R=mix(a,d,t),S=mix(b,c,t),open=[]
      if(g.long>6&&doors)for(let i=0;i<doors;i++){const u=(i+.5)*g.long/doors;open.push([g.at(u),y+.1,'round',i%3===1?2.4:1.2,i%3===1?3.4:2.4,.5,i%3===1?'door':'door']);if(i%3!==1)open.push([g.at(u),y+3.1,'rect',1,.7,.3,'pane'])}
      k.solid([a,b,c,d],base,Math.min(...lo),{openings:open});if(lo[0]>lo[1])k.solid([a,b,mix(b,c,t),mix(a,d,t)],base+.5,lo[0])
      k.using({ink:SLATES,kind:SLATE},()=>{const out=(p,q)=>mix(p,q,-.06);o.up(v(out(a,d),lo[0]-.3),v(out(b,c),lo[0]-.3),v(S,top),v(R,top));o.up(v(out(d,a),lo[1]-.3),v(out(c,b),lo[1]-.3),v(S,top),v(R,top))})
      loose(LEAD,PLAIN,()=>k.beam(v(R,top+.05),v(S,top+.05),.2,.18));k.using({ink:STONE,kind:PLAIN},()=>{for(const [p,q,r] of [[a,d,R],[b,c,S]]){k.polygon([v(p,lo[0]-.1),v(q,lo[1]-.1),v(r,top-.05)]);k.polygon([v(r,top-.05),v(q,lo[1]-.1),v(p,lo[0]-.1)])}})
      if(f.long>6){loose('#b8705a',BRICK,()=>{block(f,.6,f.long-.6,base+3,lo[0]-1.9,.04);block(f,.6,f.long-.6,lo[0]-1.3,lo[0]-.6,.04)});o.lines(f,[[lo[0]-1.95,.12,.1],[lo[0]-1.35,.12,.1]])}
      for(const [h,at,run] of [[g,lo[1],Math.hypot(d[0]-R[0],d[1]-R[1])],[f,lo[0],Math.hypot(a[0]-R[0],a[1]-R[1])]])if(dorms&&h.long>8&&run>2.4){const n=Math.max(1,Math.round(h.long/(lights||5.5)));for(let i=0;i<n;i++){const u=(i+.5)*h.long/n;m.dormer(...h.at(u,-1),h.turn+90,at-.1+(top-at)/run*1,{w:1.1,h:1.2,deep:2.2,ink:'#8c7a68'})}}
    }
    const A=[54.4,106.6],B=[88,97.2],C=[95.4,124.6],D=[92.6,125.4],a=[56.6,113.6],b=[82.8,105.9],c=[88.6,126.4],d=[59.5,134.9],e=[55.8,132.5],f=[51.9,119.2],E=[50,134],W=[46.2,120]
    wing(A,B,b,a,{top:9.4,doors:7});wing(B,C,c,b,{t:.85,lo:[5.2,4],top:5.6,doors:4,dorms:false});wing(W,A,a,f,{top:9.4});wing(E,W,f,e,{top:9.7,doors:3})
    // The long hall between the yards, wider and with gables at its ends.
    wing([94.4,138.6],[68,146],[61.4,134.4],[92.9,125.4],{t:.42,lo:[9,4.2],top:11.4,doors:8,base:-2})
    wing([68,146],[61,143],[59.5,134.9],[61.4,134.4],{top:10.4,lo:[5,4]});wing([61,143],[E[0]-2,134],[55.8,132.5],[59.5,134.9],{top:9.7,lo:[4,4]})
    // The second yard has cut corners.
    const O=[[31.8,137.8],[50,134],[62,142.4],[63.2,146],[66.9,158.4],[46.4,164],[37.9,159.5]],I=[[42.3,142.4],[51.8,139.8],[55.7,142.1],[58.3,150.7],[56.1,154.9],[47.2,157.6],[43.2,155.3]]
    O.forEach((p,i)=>{const j=(i+1)%O.length;wing(p,O[j],I[j],I[i],{lo:[4,2.4],top:8.8,t:.42,y:-1.7,base:-4,doors:[0,5].includes(i)?3:0})})
    k.using({ink:'#d8c4a0',kind:CLOTH,loose:true},()=>{k.lid([a,b,c,d,e,f],-.95);k.lid(I,-1.55)})
    // Kiln: a low ring and a drum above it.
    const [x,z]=[48.9,110.9];k.solid(drum(x,z,7.3,[[250,1.4],[330,1.4]],32),-3,3.6,{openings:[250,330].map(q=>[side(x,z,7.3,q,1.4).at(.7),.4,'rect',.8,1,.3,'dark'])});o.bell(x,z,[[7.8,3.4],[4.4,6]]);k.solid(drum(x,z,4.3,[],28),5,11.3,{openings:Array.from({length:14},(_,i)=>[i*360/14+3,9.4,'rect',.35,.5,.3,'dark'])});o.bell(x,z,[[4.75,11.1],[2.6,12.9],[.1,14.6]]);m.finial(x,14.5,z,1)
    // The open hall for the carriages, eight-sided, with its roof on brackets.
    const [p,q]=[87.2,123],t=round(p,q,4.4,8,38);k.using({ink:SLATES,kind:SLATE},()=>k.cone(p,q,4.9,.1,5.3,9.6,8));loose('#7d6248',WOOD,()=>{for(const [i,j] of t)k.box(frame(i,j,20),.28,.28,-1,5.4)});m.finial(p,9.5,q,1.2)
  })
}

export const castle=surveyed({
  id:'chaumont',name:['Château de Chaumont-sur-Loire','Schloss Chaumont-sur-Loire'],place:['France','Frankreich'],spot:[1.18185,47.47913],zero:98.6,survey:170,office:'fr',park:110,reach:150,themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf(BARE),
  level:[[[[-20.6,-29.2],[8,-32],[12.6,1],[5,8],[-16,10],[-21,-23]],.66],[GATE.box(4,-3.4,17,3.4),.9],[[[54,113],[83,104],[90,127],[60,137],[53,133],[50,119]],-1.05],[[[41,141],[52,138],[57,141],[60,151],[57,156],[47,159],[42,156]],-1.65]],
  look:{loose:true,wall:['#e2dac8',6],trim:'#e6dfcf',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its roofs. Fronts, dormers, chimneys and roofs are drawn by hand after photographs, to about half a metre. The front to the east stands behind cedars and is partly estimated, the outside of the stables too; carvings are simplified, and the points of the towers, which the laser misses, follow photographs. The inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen seiner Dächer. Fronten, Gauben, Kamine und Dächer sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Ostfront steht hinter Zedern und ist zum Teil geschätzt, ebenso die Außenseite der Stallungen; Bildhauerarbeiten sind vereinfacht, und die Spitzen der Türme, die der Laser nicht erfasst, folgen Fotografien. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with its court open to the Loire, the stables and the park.','Das Schloss mit seinem zur Loire offenen Hof, den Stallungen und dem Park.']]],
  home:[[-3,7,-2],22,20,125],
  sights:[[['Entrance','Eingang'],[21,6,12],128,6,55],[['From the valley','Vom Tal'],[-22,5,0],262,14,95],[['Court','Hof'],[2,6,0],325,16,62],[['Stables','Stallungen'],[64,0,124],200,42,90],[['From above','Von oben'],[0,0,0],20,62,170]],
  story:[['The counts of Blois had a castle here about the year 1000. In 1465 Louis XI had it pulled down, because its lord from the Amboise family had joined a revolt of the nobles. The family won back his favour and rebuilt it in two steps: great tower and west wing by 1481, the entrance and the wings to the south and east from 1498 to 1510.','Um das Jahr 1000 hatten die Grafen von Blois hier eine Burg. 1465 ließ Ludwig XI. sie niederreißen, weil ihr Herr aus der Familie Amboise sich einem Aufstand des Adels angeschlossen hatte. Die Familie gewann seine Gunst zurück und baute neu, in zwei Schritten: großer Turm und Westflügel bis 1481, der Eingang und die Flügel nach Süden und Osten von 1498 bis 1510.'],
    ['Catherine de’ Medici bought the castle in 1550. After the death of Henry II in 1559 she made his mistress Diane de Poitiers take it in exchange for Chenonceau. In 1875 Marie Say, seventeen years old, saw it on a walk along the Loire and bought it; the same year she became Princess de Broglie. It has belonged to the public since 1938.','Katharina von Medici kaufte das Schloss 1550. Nach dem Tod Heinrichs II. 1559 musste seine Geliebte Diane de Poitiers es im Tausch gegen Chenonceau nehmen. 1875 sah die siebzehnjährige Marie Say es bei einem Spaziergang an der Loire und kaufte es; im selben Jahr wurde sie Prinzessin de Broglie. Seit 1938 gehört es der Öffentlichkeit.']],
  sources:[['Domaine de Chaumont-sur-Loire: the stables','https://www.domaine-chaumont.fr/en_GB/the-chateau-3/the-stables-1190'],['Domaine de Chaumont-sur-Loire: the Princess de Broglie','https://domaine-chaumont.fr/en/chateau-historic-grounds-and-stables/chaumont-and-its-owners/princess-henri-amedee-de-broglie'],['International Museum of the Horse: the Chateau of Chaumont','https://www.museumofthehorse.org/the-chateau-of-chaumont/'],['French Moments: Château de Chaumont','https://frenchmoments.eu/?p=1117']]
})
