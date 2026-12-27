import {inValley} from './valley.js'
import town from './towns/johannisberg.js'
import {builder} from './upper.js'
import {IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE} from './kit.js'

// Johannisberg Palace in its own axes: p runs along the front above the vineyards to the east, q from there to the avenue in the north, in metres from the middle of the front.
// The plan is that of the map of today; heights are read from photographs against it. Level 0 is the court, about 185 m above the sea.
const OCHRE='#e2bd84',TRIM='#f0e7d2',ROOF='#4b4d53',GREEN='#20322d',STONE='#b09a84',GRAVEL='#d8cdb6',PALE='#ece2c8'
const X=5.3,Z=24.45,T=-11.85/57.2958,C=Math.cos(T),S=Math.sin(T),at=(p,q)=>[X+p*C+q*S,Z+p*S-q*C],back=(x,z)=>[(x-X)*C+(z-Z)*S,(x-X)*S-(z-Z)*C]
const box=(p0,p1,q0,q1)=>[[p0,q0],[p1,q0],[p1,q1],[p0,q1]].map(v=>at(...v)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const WALL=[[-39,18],[-39,-16],[60.5,-19.5],[63,18]],PATHS=[[[-34,50],[-11.6,48.9],[-11.6,14.5],[11.6,14.5],[11.6,48.9],[24.9,49],[24.9,85.8],[10.5,85.8],[10.5,96],[28,96],[27,102],[10,109],[-20,110],[-40,106],[-46,98],[-36,98]],[[-72,50],[-37,50],[-37,65],[-72,62]],[[-73,79],[-47,79],[-47,97],[-43,136],[-72,136]]]
// The court and the garden terrace, the yards of the estate, the place before the gate: how far a point lies outside of them.
const away=(p,q,[a,b,c,d])=>Math.hypot(Math.max(a-p,0,p-b),Math.max(c-q,0,q-d)),lawn=(p,q)=>p<-26.2?-2.1*clamp((44-q)/18):q<0?-1.7*clamp((-q-3.5)/6)-.4*clamp((-14-p)/10)*clamp((-q-3.5)/6):0
const land=(x,z,n)=>{const [p,q]=back(x,z),d=away(p,q,[-37.4,61,-17,100]),e=away(p,q,[-100,-37.4,21.5,180]),f=away(p,q,[-46,30,84,112]);if(d<=0)return lawn(p,q);if(e<=0||f<=0)return 0;const g=Math.min(d,e,f),deep=g===d&&(q<20||p>61)?3.6:0;return clamp(n,-deep-g*.24-g*g*.0035,g*.2)}
function more(k,ground,p,data){
  const B=builder(k,ground,{stone:STONE,roof:ROOF,white:OCHRE,trim:TRIM,bar:'#f6f2e8'}),{m,R,u:use,item,P,pane,loose,block,F,spot,arc}=B,G=(a,b)=>F(at(...a),at(...b)),wall=(f,y0,y1,ops=[],ink=OCHRE,kind=PLASTER,top)=>B.wall(f,y1,ops,{y0,ink,kind,...top&&{top}})
  const up=(...w)=>use({ink:ROOF,kind:SLATE},()=>R.up(w.map(([a,b,y])=>P(at(a,b),y)))),belt=(f,y,h=.24,o=.08,ink=TRIM)=>loose(ink,PLAIN,()=>block(f,0,f.long,y,y+h,o))
  /** A white framed window with dark green shutters. */
  const win=(f,u,y,w=1.2,h=2.2,{shut=.52,kind='rect',ink=TRIM}={})=>{
    if(kind==='rect')loose(ink,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y-.05,y+h+.05,.05);block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.2,.06);block(f,u-w/2-.26,u+w/2+.26,y-.2,y-.02,.13)})
    if(shut)for(const s of [-1,1]){const c=u+s*(w/2+shut/2+.16);loose(GREEN,PLAIN,()=>{block(f,c-shut/2,c+shut/2,y-.04,y+h+.04,.1);});loose('#30473f',PLAIN,()=>{for(let v=y+.18;v<y+h-.1;v+=.24)block(f,c-shut/2+.07,c+shut/2-.07,v,v+.06,.12)})}
    return pane(f,u,y,w,h,{ink,kind,frame:.07,bars:[w>1?3:2,Math.max(2,Math.round(h/.62))]})
  }
  /** Eaves with their small white brackets. */
  const eaves=(f,y,o=.62)=>loose(TRIM,PLAIN,()=>{block(f,-.05,f.long+.05,y-.5,y-.3,.12);block(f,-o,f.long+o,y-.1,y+.04,o);for(let u=.35;u<f.long;u+=.95)block(f,u-.1,u+.1,y-.32,y-.1,o*.8)})
  const rail=(f,a,b,y,o,h=.95)=>loose('#23282a',IRON,()=>{for(const v of [.06,h])block(f,a,b,y+v,y+v+.05,o,o-.05);for(let u=a+.05;u<b;u+=.19)block(f,u-.012,u+.012,y+.08,y+h,o-.01,o-.035);for(const u of [a,b-.05])block(f,u,u+.05,y,y+h,o,0)})
  const lamp=(f,u,y)=>{const [x,z]=f.at(u,.5);loose('#26282b',IRON,()=>{block(f,u-.03,u+.03,y,y+.06,.55);k.cone(x,z,.2,.03,y+.5,y+.7,6)});loose('#efe3c0',PLAIN,()=>k.cone(x,z,.1,.18,y+.04,y+.5,6))}
  const eye=(a,b,y,dir)=>{const f=G([a-dir[1]*.5,b+dir[0]*.5],[a+dir[1]*.5,b-dir[0]*.5]);loose(ROOF,PLAIN,()=>{const c=f.long/2;block(f,c-.42,c-.27,y,y+.7,.1,-1.6);block(f,c+.27,c+.42,y,y+.7,.1,-1.6);block(f,c-.45,c+.45,y+.7,y+.84,.16,-1.6);block(f,c-.28,c+.28,y+.84,y+.96,.14,-1.4)});loose('#e9e6dc',PLAIN,()=>{const c=f.long/2;block(f,c-.27,c+.27,y+.05,y+.7,.02,-.1)});loose('#65747b',PLAIN,()=>{const c=f.long/2;block(f,c-.18,c-.02,y+.14,y+.6,.035);block(f,c+.02,c+.18,y+.14,y+.6,.035)})}
  const stack=(a,b,y0,y1,ink=ROOF,w=1)=>use({ink,kind:ink===ROOF?SLATE:PLASTER,loose:true},()=>k.solid(box(a-w/2,a+w/2,b-.4,b+.4),y0,y1))
  const two=(f,us,{low=true,shutLow=true,y0=0}={})=>us.flatMap(u=>[...low?win(f,u,1.2,1.2,2.25,{shut:shutLow?.52:0}):[],...win(f,u,5.75,1.2,2.3)]),plain=(f,ops,y0=-3.4)=>{wall(f,y0,9.2,ops);belt(f,4.55);belt(f,-.1,.12,.06);loose('#a5624f',PLAIN,()=>block(f,0,f.long,y0,y0<-3?-.1:.35,.04));eaves(f,9.2)}

  item(['Main building','Hauptbau'],['The abbot of Fulda had the palace built from 1718. After 1816 Prince Metternich let Georg Moller give it its plain classical look. The line in Latin above the court front recalls the rebuilding of 1826 and the one after the war.','Der Fürstabt von Fulda ließ das Schloss ab 1718 bauen. Nach 1816 gab ihm Georg Moller für Fürst Metternich sein schlichtes klassizistisches Aussehen. Die lateinische Zeile über der Hoffront erinnert an den Umbau von 1826 und den Wiederaufbau nach dem Krieg.'],()=>{
    const H=9.45,s=G([-H,-1.1],[H,-1.1]),c=H,ax=[-6.55,-3.4,0,3.4,6.55].map(v=>v+c)
    wall(s,-1,13.2,[...ax.flatMap((u,i)=>[...win(s,u,5.75-(i===2?.7:0),1.25,i===2?3:2.3),...i===2?[]:win(s,u,9.75,1.15,1.1)]),...[ax[0],ax[4]].flatMap(u=>win(s,u,1.2,1.2,2.25)),...[-3.2,0,3.2].flatMap(v=>pane(s,c+v,.12,1.7,3.7,{kind:'round',ink:TRIM,frame:.09,bars:[4,5],back:v?'pane':'pane'}))])
    loose(TRIM,PLAIN,()=>{for(const v of [-3.2,0,3.2]){m.arch(s,c+v,2.97,2.97,.98,.26,.12,12);for(const e of [-1,1])block(s,c+v+e*1.1-.13,c+v+e*1.1+.13,2.75,2.98,.14)}block(s,c-5.4,c+5.4,4.55,4.8,1.45);for(const v of [-4.9,-1.65,1.65,4.9]){block(s,c+v-.3,c+v+.3,4.1,4.55,1.2);block(s,c+v-.3,c+v+.3,3.6,4.1,.65)}})
    rail(s,c-5.35,c+5.35,4.8,1.4)
    // The arms of the Metternich family: a mantle under a princely hat, a shield in its middle.
    const heart=(o,w,h,y)=>k.polygon([[0,-h],[w*.55,-h*.8],[w,-h*.25],[w*.95,h*.35],[w*.6,h*.62],[-w*.6,h*.62],[-w*.95,h*.35],[-w,-h*.25],[-w*.55,-h*.8]].map(([a,b])=>spot(s,c+a,o,y+b)));loose('#9a7f58',PLAIN,()=>heart(.1,1.3,1.6,10.5));loose('#7b3a2e',PLAIN,()=>{heart(.13,1.12,1.4,10.52);block(s,c-.62,c+.62,11.45,11.85,.24);block(s,c-.4,c+.4,11.85,12.1,.2)});loose('#b99a5a',PLAIN,()=>{heart(.18,.68,.95,10.35);block(s,c-.75,c+.75,11.3,11.5,.28);block(s,c-.1,c+.1,12.1,12.35,.16)});loose('#4f4236',PLAIN,()=>{for(const [a,b] of [[-.32,.15],[.32,.15],[-.3,-.4],[.3,-.4]])block(s,c+a-.2,c+a+.2,10.3+b-.17,10.3+b+.2,.21)})
    // Towards the court.
    const n=G([H,15.4],[-H,15.4]);wall(n,-1,13.2,[...ax.flatMap((u,i)=>[...win(n,u,5.75-(i===2?.7:0),1.25,i===2?3:2.3),...win(n,u,9.75,1.15,1.1)]),...[ax[0],ax[4]].flatMap(u=>win(n,u,1.2,1.2,2.25,{shut:0})),[n.at(c),.1,'round',1.8,3.3,.35,'door'],...[-2.9,2.9].flatMap(v=>pane(n,c+v,.9,1.4,2.5,{kind:'round',ink:TRIM,frame:.08,bars:[4,4]}))])
    loose(TRIM,PLAIN,()=>{for(const [v,r,y] of [[-2.9,.74,2.7],[2.9,.74,2.7],[0,.95,2.5]])m.arch(n,c+v,y,y,r,.18,.08,10)});loose('#2f3d3b',IRON,()=>{k.quad(spot(n,c-4.4,.05,4.5),spot(n,c-4.4,1.9,3.95),spot(n,c+4.4,1.9,3.95),spot(n,c+4.4,.05,4.5));block(n,c-4.4,c+4.4,3.8,3.98,1.92,1.86);for(const e of [-4.3,4.3])block(n,c+e-.03,c+e+.03,3.85,4,1.9)});rail(n,c-2.1,c+2.1,4.85,.7);loose('#c7a447',PLAIN,()=>block(n,c-.3,c+.3,5.1,5.75,.74));for(const e of [-1.7,1.7])lamp(n,c+e,2.4)
    loose('#c2a45c',PLAIN,()=>{let x=c-5.4;for(const w of 'C.W.L.P.A.METTERNICH.REST.ET.EXST.MDCCCXXVI')if(w==='.')x+=.34;else{block(n,x,x+.05,12,12.3,.03);if(!'ILT'.includes(w))block(n,x+.15,x+.2,12,12.3,.03);if('METRSDCPA'.includes(w))block(n,x,x+.2,12.25,12.3,.03);x+=.29}})
    const sides=[G([H,-1.1],[H,15.4]),G([-H,15.4],[-H,-1.1])];for(const f of sides)wall(f,8.6,13.2);for(const f of [s,n,...sides]){belt(f,11.6,.2,.06);loose(TRIM,PLAIN,()=>{block(f,-.2,f.long+.2,12.55,12.85,.2);block(f,-.55,f.long+.55,12.85,13.05,.55);block(f,-.8,f.long+.8,13.05,13.22,.8)});if(f===s||f===n)belt(f,4.55)}
    const o=.85,e=[[-H-o,-1.1-o],[H+o,-1.1-o],[H+o,15.4+o],[-H-o,15.4+o]],r=[[-1.6,7.1],[1.6,7.1]],y=13.2,t=18.5;up([...e[0],y],[...e[1],y],[...r[1],t],[...r[0],t]);up([...e[2],y],[...e[3],y],[...r[0],t],[...r[1],t]);up([...e[1],y],[...e[2],y],[...r[1],t]);up([...e[3],y],[...e[0],y],[...r[0],t])
  })
  item(['South front','Südfront'],['The long front looks over the vineyards to the Rhine. Bombs destroyed the palace in August 1942. Paul Alfons Prince Metternich rebuilt it by 1965.','Die lange Front blickt über die Weinberge zum Rhein. Bomben zerstörten das Schloss im August 1942. Paul Alfons Fürst Metternich baute es bis 1965 wieder auf.'],()=>{
    const w=G([-26.1,0],[-9.45,0]),e=G([9.45,0],[26.1,0]),us=[3,7,11,15.1];plain(w,two(w,us),-2.6);plain(e,two(e,us.map(u=>16.65-u).reverse()),-2.6)
    const a=G([-9.45,14.7],[-11.4,14.7]),b=G([11.4,14.7],[9.45,14.7]);for(const f of [a,b]){plain(f,[...win(f,.98,5.75,.95,2.2,{shut:.3}),[f.at(.98),.1,'rect',1,2.4,.3,'door']],-1);loose('#2f3d3b',IRON,()=>k.quad(spot(f,0,.05,3.6),spot(f,0,1.3,3.2),spot(f,1.95,1.3,3.2),spot(f,1.95,.05,3.6)))}
    for(const [f,u] of [[w,8.4],[w,12.5],[e,4.2],[e,8.3]]){const [x,z]=back(...f.at(u));eye(x,z+.9,10.15,[0,-1])}
  })
  for(const s of [-1,1])item(s<0?['West wing','Westflügel']:['East wing','Ostflügel'],s<0?['The west wing stands above the slope, so its cellar shows as a red base on the outside. Under the palace lie the old vaulted wine cellars.','Der Westflügel steht über dem Hang, außen zeigt sich sein Keller als roter Sockel. Unter dem Schloss liegen die alten Gewölbekeller für den Wein.']:['The east wing touches the basilica. Concerts of the Rheingau music festival are given in the palace.','Der Ostflügel stößt an die Basilika. Im Schloss finden Konzerte des Rheingau Musik Festivals statt.'],()=>{
    const M=(a,b)=>s>0?G(a,b):G([-b[0],b[1]],[-a[0],a[1]]),o=M([26.1,0],[26.1,48.7]),i=M([11.4,48.7],[11.4,14.7]),n=M([26.1,48.7],[11.4,48.7]),L=o.long
    const list=(s<0?line(2.6,L-2.6,13):line(L-3,L-46,12)).filter(u=>s<0||u<30||u>46);plain(o,s<0?[...two(o,list),[o.at(L-9),-2.05,'segment',1.5,1.75,.4,'dark'],[o.at(L-20),-2.05,'rect',1,1.7,.3,'door']]:two(o,list),-3.6)
    plain(i,two(i,line(2.2,31.4,10)),-1);plain(n,two(n,[2.6,7.35,12.1],{shutLow:false}),-1)
    if(s<0){loose(TRIM,PLAIN,()=>block(o,L-7.9,L-1,4.75,4.95,1.1));rail(o,L-7.85,L-1.05,4.95,1.05)}
    else{// A small porch with white pillars on the garden side.
      const f=G([30.2,6],[30.2,14.5]);loose(TRIM,PLAIN,()=>{for(const u of [.3,2.9,5.6,8.2])block(f,u-.24,u+.24,-.4,4,0,-.48);block(f,-.2,f.long+.2,4,4.45,.15,-4.2);block(f,-.4,f.long+.4,-.5,.06,.5,-4.2)});rail(f,0,f.long,4.45,.05)}
    const e=.72,q=v=>[s*v[0],v[1],v[2]],y=9.24,t=13.5,z=s>0?18.6:-18.6,A=26.1+e,I=11.4-e,N=48.7+e,V=14.7+e,r0=[18.75,7.35,t],r1=[18.75,41.2,t],lay=(...w)=>up(...w.map(q))
    lay([A,-e,y],[A,N,y],r1,r0);lay([A,N,y],[I,N,y],r1);lay([I,N,y],[I,V,y],r0,r1);lay([A,-e,y],[9,-e,y],[9,7.35,t],r0);lay([I,V,y],[9,V,y],[9,7.35,t],r0)
    loose(ROOF,PLAIN,()=>{k.beam(P(at(s*18.75,7.35),t+.04),P(at(s*18.75,41.2),t+.04),.24,.14);k.beam(P(at(s*18.75,7.35),t+.04),P(at(s*9,7.35),t+.04),.24,.14)})
    for(const b of [12,20,28,36]){eye(s*24.9,b,10.35,[s,0]);eye(s*12.6,b+3,10.35,[-s,0])}eye(s*18.75,47.4,10.35,[0,1]);for(const [a,b,h,ink] of s<0?[[17,31,15.4,ROOF],[21.3,3.4,14.6,'#6b665f'],[16.6,22,14.4,ROOF]]:[[19,40,14.6,ROOF],[17,25,14.3,ROOF],[17.4,12,14.4,ROOF]])stack(s*a,b,11,h,ink,s<0&&b===31?2.2:.9)
  })
  item(['Basilica of St John','Basilika St. Johannes'],['Benedictines from Mainz settled here soon after 1100, and the church on the hill was consecrated in 1130. It was destroyed with the palace in 1942 and rebuilt in the plain form of its first years, with a tower over the crossing and three apses.','Bald nach 1100 ließen sich Benediktiner aus Mainz hier nieder, 1130 wurde die Kirche auf dem Berg geweiht. 1942 wurde sie mit dem Schloss zerstört und in der schlichten Form ihrer Anfangszeit wieder aufgebaut, mit einem Turm über der Vierung und drei Apsiden.'],()=>{
    const rub=(f,y0,y1,ops,top)=>wall(f,y0,y1,ops,STONE,RUBBLE,top),arch=(f,u,y,w,h)=>[[f.at(u),y,'round',w,h,.45,'pane']]
    // Nave with its higher windows, aisles below.
    const nave=[G([25.5,35.2],[47,35.2]),G([47,44.4],[25.5,44.4])];for(const f of nave){rub(f,4,8.2,line(2.4,19,6).flatMap(u=>arch(f,u,5.6,.8,1.5)));belt(f,8,.22,.22,STONE)}
    const aisle=[G([26,31],[47,31]),G([47,48.6],[26,48.6])];for(const f of aisle)rub(f,-1,3.9,line(2.6,18.6,6).flatMap(u=>arch(f,u,1.5,.7,1.4)))
    const gw=G([25.5,44.4],[25.5,35.2]);rub(gw,3,8.2,[],[[9.2,8.2],[4.6,11.6],[0,8.2]]);rub(G([26,48.6],[26,31]),-1,3.9,[])
    up([25,34.6,8.1],[47.5,34.6,8.1],[47.5,39.8,11.7],[25,39.8,11.7]);up([47.5,45,8.1],[25,45,8.1],[25,39.8,11.7],[47.5,39.8,11.7]);up([25.6,30.4,3.7],[47,30.4,3.7],[47,35.3,5.4],[25.6,35.3,5.4]);up([47,49.2,3.7],[25.6,49.2,3.7],[25.6,44.3,5.4],[47,44.3,5.4])
    // The covered walk before the aisle.
    const c=G([29.7,26.6],[45.8,26.6]);rub(c,-1,2.6,line(1.6,14.4,6).map(u=>[c.at(u),.1,'round',1.5,2.1,.5,'dark']));rub(G([45.8,26.6],[45.8,31]),-1,2.6);rub(G([29.7,31],[29.7,26.6]),-1,2.6);up([29.3,26.1,2.5],[46.2,26.1,2.5],[46.2,31.1,3.8],[29.3,31.1,3.8])
    // Transept with a gable at each end.
    for(const f of [G([47,26.8],[58.8,26.8]),G([58.8,56.4],[47,56.4])])rub(f,-2,6.6,[...arch(f,4,2.7,.95,2.2),...arch(f,7.8,2.7,.95,2.2)],[[11.8,6.6],[5.9,10.9],[0,6.6]])
    const te=G([58.8,26.8],[58.8,56.4]),tw=G([47,56.4],[47,26.8]);rub(te,-3,6.6,[...arch(te,3,3.8,.8,1.6),...arch(te,26.6,3.8,.8,1.6)]);rub(tw,-1,6.6,[...arch(tw,4.4,3.9,.8,1.6),...arch(tw,25.6,3.9,.8,1.6)]);for(const f of [te,tw])belt(f,6.35,.22,.24,STONE)
    up([59.4,26.3,6.5],[59.4,56.9,6.5],[52.9,56.9,11],[52.9,26.3,11]);up([46.4,26.3,6.5],[46.4,56.9,6.5],[52.9,56.9,11],[52.9,26.3,11])
    // Tower over the crossing: two rows of round-arched openings.
    const t=[48.1,57.7,35.2,44.8],faces=[G([t[0],t[2]],[t[1],t[2]]),G([t[1],t[2]],[t[1],t[3]]),G([t[1],t[3]],[t[0],t[3]]),G([t[0],t[3]],[t[0],t[2]])];for(const f of faces){rub(f,6,14.6,[...line(1.4,8.2,5).map(u=>[f.at(u),11.7,'round',.9,1.9,.6,'dark']),...[3.1,4.8,6.5].map(u=>[f.at(u),9.4,'round',.6,1.2,.5,'dark'])]);loose('#7e624e',PLAIN,()=>{for(const u of line(1.4,8.2,5))m.arch(f,u,13.15,13.15,.47,.16,.04,8);block(f,0,f.long,11.35,11.5,.08);block(f,-.1,f.long+.1,14.4,14.62,.25)})}
    const h=.7,y=14.6,q=[[t[0]-h,t[2]-h],[t[1]+h,t[2]-h],[t[1]+h,t[3]+h],[t[0]-h,t[3]+h]],top=[52.9,40,19.8];for(let i=0;i<4;i++)up([...q[i],y],[...q[(i+1)%4],y],top);const [x,z]=at(52.9,40);loose('#3b3d40',IRON,()=>k.cone(x,z,.09,.04,19.6,20.8,6))
    // Three apses to the east.
    for(const [b,r,high] of [[41,4.9,5.6],[32.6,3,4],[49.9,3.1,4]]){const n=12,pt=(i,d=0)=>at(58.7+Math.sin(i/n*Math.PI)*(r*.95+d),b-Math.cos(i/n*Math.PI)*(r+d));for(let i=0;i<n;i++){const f=F(pt(i),pt(i+1));rub(f,-3.6,high,[2,6,9].includes(i)&&r>4||i===5&&r<4?[[f.at(f.long/2),high-2.9,'round',.6,1.5,.4,'pane']]:[]);use({ink:ROOF,kind:SLATE},()=>R.up([P(pt(i,.4),high-.05),P(pt(i+1,.4),high-.05),P(at(58.7,b),high+(r>4?2.6:1.7))],at(52,b)))}}
    // The round chapel and the low house at the north-west corner.
    const [cx,cz]=at(55.1,61.9),ring=arc(cx,cz,5.2,360,0,24);for(let i=0;i<24;i++){const f=F(ring[i],ring[(i+1)%24]);rub(f,-1.6,3.6,i%4===1?[[f.at(f.long/2),1.2,'round',.55,1.3,.4,'pane']]:[])}use({ink:ROOF,kind:SLATE},()=>k.cone(cx,cz,5.7,.05,3.5,5.7,24))
    const l=[[25.2,48.7],[34.6,48.7],[34.6,56.1],[25.2,56.1]];for(let i=1;i<4;i++){const f=G(l[i],l[(i+1)%4]);rub(f,-1,4.3,i===2?[...arch(f,3,1.7,.7,1.3),...arch(f,6.4,1.7,.7,1.3)]:i===3?arch(f,3.6,1.7,.7,1.3):[])}const lo=[[24.7,48.4],[35.1,48.4],[35.1,56.6],[24.7,56.6]];for(let i=0;i<4;i++)up([...lo[i],4.25],[...lo[(i+1)%4],4.25],[29.9,52.2,7])
  })
  for(const s of [-1,1])item(s<0?['Western gate house','Westliches Torhaus']:['Eastern gate house','Östliches Torhaus'],['Two tall gate houses with mansard roofs stand at the end of the lime avenue. An iron fence with urns on its piers closes the court between them.','Zwei hohe Torhäuser mit Mansarddächern stehen am Ende der Lindenallee. Zwischen ihnen schließt ein eisernes Gitter mit Urnen auf den Pfeilern den Hof ab.'],()=>{
    const [a,b]=s<0?[-26.2,-11.4]:[10.9,25.1],c=85.9,d=95.2,l=[[a,c],[b,c],[b,d],[a,d]],dorm=(f,u)=>{loose(ROOF,PLAIN,()=>{block(f,u-.62,u+.62,10.95,11.1,.05,-1.4);block(f,u-.6,u-.45,9.7,11,-.1,-1.2);block(f,u+.45,u+.6,9.7,11,-.1,-1.2)});loose('#e9e6dc',PLAIN,()=>block(f,u-.45,u+.45,9.7,10.95,-.14,-.3));loose('#65747b',PLAIN,()=>{for(const v of [-.21,.21])block(f,u+v-.16,u+v+.16,9.85,10.8,-.12,-.16)})}
    for(let i=0;i<4;i++){const f=G(l[i],l[(i+1)%4]),us=i%2?[2.6,f.long-2.6]:line(2,f.long-2,5);wall(f,-1,9.2,us.flatMap((u,j)=>[...i===0&&j===2?[[f.at(u),.05,'rect',1.2,2.4,.3,'door']]:win(f,u,1.1,1,1.6,{shut:.42,ink:'#d9d3c4'}),...win(f,u,4,1,1.7,{shut:.42,ink:'#d9d3c4'}),...win(f,u,6.9,1,1.6,{shut:.42,ink:'#d9d3c4'})]),PALE)
      loose('#f6f3ea',PLAIN,()=>{for(const [v,w] of [[-.08,.85],[f.long-.85,f.long+.08]])block(f,v,w,0,8.9,.08);block(f,-.3,f.long+.3,8.9,9.2,.35)});loose('#b9b2a2',PLAIN,()=>{for(let y=.55;y<8.8;y+=.56)for(const [v,w] of [[-.09,.85],[f.long-.85,f.long+.09]])block(f,v,w,y,y+.05,.09)});for(const u of i%2?[f.long/2]:line(3,f.long-3,3))dorm(f,u)}
    const o=(n,y)=>[[a-n,c-n],[b+n,c-n],[b+n,d+n],[a-n,d+n]].map(v=>[...v,y]),A=o(.5,9.15),E=o(-1.1,11.7),r=[[a+5,(c+d)/2,14.2],[b-5,(c+d)/2,14.2]];for(let i=0;i<4;i++){const j=(i+1)%4;up(A[i],A[j],E[j],E[i])}const O=o(-.95,11.72);up(O[0],O[1],r[1],r[0]);up(O[2],O[3],r[0],r[1]);up(O[1],O[2],r[1]);up(O[3],O[0],r[0]);stack((a+b)/2,(c+d)/2,13,15.6,'#b39c86',1.1)
  })
  item(['Court and fences','Hof und Gitter'],['The round lawn lies in the outer court. An iron fence on white piers closes the inner court.','Im äußeren Hof liegt das runde Rasenbeet. Ein Eisengitter auf weißen Pfeilern schließt den inneren Hof ab.'],()=>{
    const pier=(a,b,h,urn,w=.72)=>{const y=ground(...at(a,b));use({ink:PALE,kind:PLASTER},()=>k.solid(box(a-w/2,a+w/2,b-w/2,b+w/2),y-1,y+h));loose('#f6f3ea',PLAIN,()=>k.solid(box(a-w/2-.1,a+w/2+.1,b-w/2-.1,b+w/2+.1),y+h,y+h+.18));if(urn){const [x,z]=at(a,b);m.vase(x,y+h+.18,z,1.1,{ink:urn})}}
    const fence=(a,b,c,d,h)=>{const f=G([a,b],[c,d]),y=ground(...f.at(f.long/2,0));loose('#1f2324',IRON,()=>{for(const v of [.15,h-.25])block(f,0,f.long,y+v,y+v+.06,.03,-.03);for(let u=.12;u<f.long;u+=.17)block(f,u-.014,u+.014,y+.05,y+h,.014,-.014)})}
    const g=[-11,-8.3,-5.2,-1.9,1.4,4.7,7.8,10.5];g.forEach((a,i)=>{pier(a,90.6,i%7?3:2.6,'#33383a',i%7?.95:.6);if(i<7&&i!==3)fence(a+.4,90.6,g[i+1]-.4,90.6,2.6)});const c=[-11.2,-6.4,-3.4,3.4,6.4,11.2];c.forEach((a,i)=>{pier(a,48.2,2.5);if(i<5&&i!==2)fence(a+.35,48.2,c[i+1]-.35,48.2,2.2)})
    for(const e of [-1,1]){const f=G([e*3.1,48.2],[e*1.9,45.6]);loose('#1f2324',IRON,()=>{for(const v of [.15,2])block(f,0,f.long,v,v+.06,.03,-.03);for(let u=.1;u<f.long;u+=.17)block(f,u-.014,u+.014,.05,2.2,.014,-.014)})}
    // A wall with oval openings towards the garden beside the church.
    const w=G([25.1,57],[25.1,84]);use({ink:PALE,kind:PLASTER},()=>k.solid([w.at(0,0),w.at(10,0),w.at(10,-.35),w.at(0,-.35)],-1,1.7));for(const v of [1,4.2,7.4])loose('#4a4d4c',IRON,()=>block(w,v,v+2,.6,1.4,.03,-.38))
    for(const w of PATHS.slice(0,3))use({ink:GRAVEL,kind:PLAIN},()=>k.lid(w.map(v=>at(...v)),.045));
    const [x,z]=at(-.6,67.5);loose('#8e9a5a',PLAIN,()=>k.solid(arc(x,z,8.4,360,0,36),-.6,.1));loose('#6d8f3e',LEAVES,()=>k.lid(arc(x,z,8.1,360,0,36),.12))
    for(const [a,b] of [[-20,71],[-20,62],[20,72],[20,64],[-20,53],[19,54]]){const [x,z]=at(a,b);p.tree(x,z,{h:5.5,kind:'round',ink:'#5f7f3c'})}
    for(const [r,h] of [[[-27.5,-12.3,49.6,50.5],.75],[[11.8,25,49.6,50.5],.75],[[-26,-11.6,84.2,85],.7],[[11,25,84.2,85],.7]])loose('#3f5a2f',LEAVES,()=>k.solid(box(...r),-.3,h))
    for(const [a,b] of [[-7,74],[-3,77],[3,77.4],[7,74.6]]){const [x,z]=at(a,b);loose('#ece6d8',PLAIN,()=>{k.cone(x,z,2,.1,2.5,3.1,8);k.cone(x,z,.05,.05,0,2.6,5)});loose('#7a5c42',PLAIN,()=>{for(const [i,j] of [[-.9,0],[.9,.2]])k.cone(x+i,z+j,.42,.42,.68,.74,8)})}
  })
  item(['Terrace','Terrasse'],['From the long terrace one sees over the vineyards to the Rhine. Vines have grown on this hill since about 1100.','Von der langen Terrasse blickt man über die Weinberge zum Rhein. Auf diesem Hügel wächst seit etwa 1100 Wein.'],()=>{
    for(let i=1;i<WALL.length;i++){const f=G(WALL[i-1],WALL[i]),L=f.long,n=Math.round(L/8.2),lev=u=>i===1?-1.05:i===3?-1.1:-2.1+.35*clamp(u/40);const y0=lev(0),y1=lev(L);use({ink:'#a58a6c',kind:RUBBLE},()=>{B.B.lump(f,0,L,-8,(y0+y1)/2+.12,0,-.7)});loose('#c9bda6',PLAIN,()=>block(f,-.05,L+.05,(y0+y1)/2+.12,(y0+y1)/2+.24,.08,-.78));const y=(y0+y1)/2+.24
      if(i===2){for(let j=0;j<=n;j++){const u=Math.min(L-.35,Math.max(.35,L*j/n));loose('#f3efe4',PLAIN,()=>{block(f,u-.35,u+.35,y,y+1.35,.02,-.68);block(f,u-.42,u+.42,y+1.35,y+1.48,.1,-.76)});const [a,b]=f.at(u,-.33);m.vase(a,y+1.48,b,.95,{ink:'#f3efe4'})}rail(f,0,L,y,-.3,1)}}
    for(let i=0;i<24;i++){const a=-37.6+i*4.05,y=-1.95-(a<-20?.1:0);loose('#c3ad96',PAVING,()=>k.lid(box(a,a+4.05,-15.4,-13.2),y+.16))}
    // Beds and roses below the front.
    const lay=(a,b,h,ink)=>{const [x,z]=at(a,b);p.tree(x,z,{h,kind:'bush',ink})};for(const [a,b,h] of [[-24,-3,3.4],[-22,-5,2.6],[-13,-4,1.6],[-6,-5.5,1.4],[7,-5.5,1.4],[12,-4,1.8],[15,-3.4,2.2],[24,-5,2],[29,-6,3],[-18,-8,1.2],[4,-10,1],[-3,-10,1],[20,-9,1.3]])lay(a,b,h,'#4d6b38');for(let a=-34;a<58;a+=4.3)lay(a,-15.6+.4*Math.sin(a),.8,a%3>1?'#a8505a':'#5c7a42')
    for(const [a,b,h,kind] of [[17.6,-6,7,'round'],[45,4,8,'round'],[36,14,7,'round'],[52,10,17,'fir'],[56,2,11,'round'],[34,61,17,'fir'],[30,68,16,'fir'],[40,69,13,'fir'],[-33,-8,4.4,'round'],[-34,12,4,'round'],[-34,22,4.2,'round']]){const [x,z]=at(a,b);p.tree(x,z,{h,kind,ink:kind==='fir'?'#48625a':'#5a7440'})}
  })
  item(['Estate and wine tavern','Gutshof und Schänke'],['Long cellars, press houses and the tavern stand around the yards west of the palace. In 1775 the vintage here started late, and wine from overripe grapes, the Spätlese, became known.','Um die Höfe westlich des Schlosses liegen lange Keller, Kelterhäuser und die Schänke. 1775 begann die Lese hier verspätet, und Wein aus überreifen Trauben, die Spätlese, wurde bekannt.'],()=>{
    const house=(r,e,[a,b,t],o={})=>B.house(r.map(v=>at(...v)),e,[at(...a),at(...b),t],{y0:-3,ink:'#e6cf9e',over:.5,...o}),rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],row=(n,y=1.1,w=1.05,h=1.7,shut=0)=>f=>line(2.2,f.long-2.2,n).flatMap(u=>win(f,u,y,w,h,{shut}))
    house(rect(-88,-73.5,38,112),4.4,[[-80.7,38],[-80.7,112],9.6],{gables:{2:'plain'},bare:[0],ops:{1:row(14),3:row(15,1.4,.9,1.2)}})
    house(rect(-89,-71.5,112,137),5.6,[[-80.2,120],[-80.2,129],11.4],{ops:{1:f=>[[f.at(12),.1,'round',3.2,4,.5,'door'],...win(f,4,1.2,1.3,2.2),...win(f,20,1.2,1.3,2.2)],3:f=>[[f.at(12.5),.1,'round',2.6,3.6,.5,'door'],...win(f,5,1.2,1.3,2.4,{kind:'round'}),...win(f,20,1.2,1.3,2.4,{kind:'round'})]}})
    house(rect(-88,-72.7,137,177),3.8,[[-80.3,137],[-80.3,177],7.6],{gables:{2:'plain',0:'plain'},ops:{1:row(8)}})
    house([[-73.5,64.8],[-37,70.4],[-38,78.5],[-73.5,74]],4.6,[[-76,69.4],[-40,74.4],9.4],{own:[0,1,1,0],ops:{0:f=>[...line(3,f.long-3,8).flatMap(u=>Math.abs(u-22)<3?[]:win(f,u,1.1,1,1.7)),[f.at(22),.1,'round',2.4,3.4,.5,'door']],2:row(7)}})
    house(rect(-46.2,-36.2,72,97),4.8,[[-41.2,77],[-41.2,92],9.8],{ops:{1:row(6),2:row(3),3:row(5)}})
    house(rect(-74,-36.2,38.7,50),4.2,[[-78,44.3],[-41,44.3],9.6],{ops:{0:row(9),2:f=>[...line(3,f.long-3,9).flatMap((u,i)=>i===4?[[f.at(u),.1,'rect',1.4,2.4,.4,'door']]:win(f,u,1.1,1,1.7))],1:row(2)}})
    house(rect(-98,-84,38,51.4),4,[[-91,42],[-91,47],8.6],{ops:{0:row(3),3:row(3),2:row(3)}});house(rect(-93,-72,29.8,41),3.8,[[-88,35.4],[-77,35.4],8],{ops:{0:row(5),1:row(2),3:row(2)}})
    // The glazed room of the tavern under white awnings.
    const g=G([-84,22.6],[-71.8,22.6]),h=G([-71.8,22.6],[-71.8,30]),w=G([-84,30],[-84,22.6]);for(const f of [g,h,w]){wall(f,-4,.5,[],'#b89d7a');loose('#6e8089',PLAIN,()=>block(f,0,f.long,.5,2.7,-.08,-.12));loose('#f1eee4',PLAIN,()=>{for(const u of line(0,f.long,Math.round(f.long/1.4)+1))block(f,u-.05,u+.05,.5,2.7,0,-.1);block(f,0,f.long,2.6,2.85,.05,-.1)})}use({ink:'#ede8da',kind:PLAIN},()=>R.up([[-84.6,22,2.8],[-71.2,22,2.8],[-71.2,30.4,3.9],[-84.6,30.4,3.9]].map(([a,b,y])=>P(at(a,b),y)),at(-78,30)))
    house(rect(-63.5,-43,136.5,144.2),3,[[-63.5,140.3],[-43,140.3],6],{gables:{1:'plain',3:'plain'},ops:{0:f=>line(2.2,18.3,5).map(u=>[f.at(u),.05,'rect',2.8,2.3,.3,'door'])}})
    for(const [a,b,t] of [[-77,60,10.6],[-81,92,10.9],[-55,45,11],[-41,80,11.3]])stack(a,b,8.6,t,ROOF,1);for(const [a,b,h] of [[-66,34,13],[-55,32,13],[-48,34,12],[-55,130,14],[-66,128,13],[-34,60,8],[-34,68,8],[-34,76,8],[-34,84,8],[-68,53,6]]){const [x,z]=at(a,b);p.tree(x,z,{h,kind:'round',ink:'#587038'})}
  })
  // The avenue of limes from the north and the landscape park beside it.
  for(let b=118;b<330;b+=9)for(const a of [-13.5,0]){const [x,z]=at(a-(b-110)*.004,b);p.tree(x,z,{h:12,kind:'round',ink:'#56703a'})}
  let seed=7;const chance=()=>(seed=seed*16807%2147483647)/2147483647;for(let i=0;i<150;i++){const a=8+chance()*105,b=120+chance()*150;if(Math.hypot((a-62)/30,(b-190)/26)<1||b<128+Math.max(0,a-40)*.1)continue;const [x,z]=at(a,b);p.tree(x,z,{h:9+chance()*8,kind:chance()<.12?'fir':'round',ink:['#4f6a36','#5b7440','#46603a','#647c44'][i%4]})}
  for(let i=0;i<34;i++){const [x,z]=at(-66+chance()*44,112+chance()*60);p.tree(x,z,{h:8+chance()*6,kind:'round',ink:'#54703c'})}
  for(const [a,b,t,c] of [[4,82,160,'#46607a'],[-7,58,20,'#8a3d34'],[5,30,200,'#5a5f70'],[-4,-9,190,'#b08a3a'],[14,-13,170,'#6a7a42'],[-16,78,90,'#8a3d34']])p.person(...at(a,b),t,{coat:c})
}
export const castle=inValley(town,{river:-104.5,vines:480},{
  id:'johannisberg',name:['Johannisberg Palace','Schloss Johannisberg'],place:['Geisenheim, Germany','Geisenheim, Rheingau'],spot:[7.98387,49.99961],near:34,zero:185.5,office:'ie',park:22,reach:120,
  look:{wall:[OCHRE,PLASTER],trim:TRIM,roof:[ROOF,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  level:[[[[-150,-75],[110,-75],[110,210],[-150,210]].map(v=>at(...v)),land]],
  clear:(x,z)=>{const [a,b]=back(x,z);return a>-104&&a<68&&b>(a>-41?-24:14)&&b<112||a>-104&&a<-40&&b<182&&b>0},mini:{view:[[0,8,10],200,28,235],foot:-3},table:[-14,-8,92,200],more,
  about:['The ground plan follows the map of today. Heights and windows were read from photographs of all sides and from the air against that plan, to about one metre. There is no open survey for this palace: the levels of the terraces are estimated, and the inner sides of the estate buildings are simplified.','Der Grundriss folgt der heutigen Karte. Höhen und Fenster wurden aus Fotos von allen Seiten und aus der Luft an diesem Grundriss gemessen, auf etwa einen Meter genau. Eine offene Vermessung gibt es für dieses Schloss nicht: Die Höhen der Terrassen sind geschätzt, die Hofseiten der Gutsgebäude vereinfacht.'],
  stages:[[2025,['Today','Heute'],['The palace as it was rebuilt by 1965, with basilica and wine estate.','Das Schloss, wie es bis 1965 wieder aufgebaut wurde, mit Basilika und Weingut.']]],
  home:[[-2,6,8],203,17,150],
  sights:[[['South front','Südfront'],[6,6,24],192,3,72],[['Court of honour','Ehrenhof'],[-2,6,5],12,7,62],[['Basilica','Basilika'],[48,7,-24],120,16,64],[['Gate houses','Torhäuser'],[-15,5,-64],350,7,52],[['Wine estate','Weingut'],[-75,3,-20],238,24,110]],
  story:[
    ['Benedictines from Mainz founded a monastery on this hill soon after 1100. Its church was consecrated to John the Baptist in 1130 and gave the hill its name. The monastery was dissolved in 1563 and fell into ruin.','Benediktiner aus Mainz gründeten auf diesem Hügel bald nach 1100 ein Kloster. Seine Kirche wurde 1130 Johannes dem Täufer geweiht und gab dem Berg den Namen. 1563 wurde das Kloster aufgehoben und verfiel.'],
    ['The prince-abbot of Fulda bought the ruin in 1716, had a baroque palace built and the hill planted with vines. In 1816 Emperor Francis I of Austria gave the estate to Prince Metternich.','Der Fürstabt von Fulda kaufte die Ruine 1716, ließ ein barockes Schloss bauen und den Berg mit Reben bepflanzen. 1816 schenkte Kaiser Franz I. von Österreich das Gut dem Fürsten Metternich.'],
    ['An air raid destroyed palace and church in August 1942. Both were built up again; the palace was finished by 1965.','Ein Luftangriff zerstörte Schloss und Kirche im August 1942. Beide wurden wieder aufgebaut, das Schloss bis 1965.']],
  sources:[['KuLaDig: Weinbaulandschaft Johannisberg','https://www.kuladig.de/Objektansicht/Drucken/P-TB-20110316-0014'],['Welterbe Mittelrheintal: Basilika Schloss Johannisberg','https://www.welterbe-mittelrheintal.de/a-basilika-schloss-johannisberg']]
})
