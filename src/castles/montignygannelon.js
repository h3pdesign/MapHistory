import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Seen from the court in the north-west, u runs to the
// right along the house and v towards the court, which lies at 0, 134 m above the sea. The valley side stands five metres lower.
const Q=turned(0,0,217),{P,ring,box}=Q
const BARE=[[[-24,8],[-18,-1],[-8,-12],[2,-24],[8,-32],[24,-20],[20,-2],[8,10],[-2,18],[-14,19]]]
const WALL='#e2dac8',TRIM='#dcd2bb',PINK='#dcc9ba',RED='#c79a88',w={style:'cross',edge:.18,sill:false}

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:'#59616a',lead:'#79828a',brick:'#c9aba0',bars:'#e8e4da'})
  pave(data,ring(area4(-24,10,22,17)))
  k.using({ink:WALL,kind:PLAIN},()=>{main(k,t);valley(k,t);donjon(k,t);clock(k,t);library(k,t);garden(k,t,ground)})
}
/** Squares of brick and stone in turn on a face, leaving out holes [[from, to, y0, y1]]. */
const checker=(k,t,f,a,b,y0,y1,holes=[])=>t.loose(RED,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/.5)),m=Math.round((y1-y0)/.36),s=(b-a)/n,h=(y1-y0)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){if((i+j)%2)continue;const u=a+i*s,y=y0+j*h;if(holes.some(q=>u+s>q[0]&&u<q[1]&&y+h>q[2]&&y<q[3]))continue;k.quad(t.spot(f,u,.02,y),t.spot(f,u+s,.02,y),t.spot(f,u+s,.02,y+h),t.spot(f,u,.02,y+h))}})
/** Iron cresting between two points on a ridge. */
const crest=(k,t,a,b,y,h=.7)=>t.loose('#4c555b',IRON,()=>{const [x0,z0]=P(...a),[x1,z1]=P(...b),n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/.6)),q=(i,e)=>[x0+(x1-x0)*i/n,y+e,z0+(z1-z0)*i/n];k.beam(q(0,h*.7),q(n,h*.7),.06);k.beam(q(0,.05),q(n,.05),.08);for(let i=0;i<=n;i++){k.beam(q(i,0),q(i,h),.05);if(i<n)k.beam(q(i,.05),q(i+1,h*.7),.04)}})
/** A tall stone gable over a dormer, with little spires on both sides. */
const lucarne=(k,t,f,x,y,{w:wide=1.9,h=2.4,deep=3,glass=1.1,out=-.6,rise=2.3,style='cross'}={})=>{const u=f.c(x);t.dormer(f,x,y,{w:wide,h,deep,out,glass,light:style,rise});t.loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const [a,,b]=t.spot(f,u+s*(wide/2+.1),out+.05,0);k.cone(a,b,.2,.18,y-.2,y+h+.3,6);k.cone(a,b,.24,.02,y+h+.3,y+h+1.9,6)}const [a,,b]=t.spot(f,u,out+.1,0);k.cone(a,b,.16,.03,y+h+rise,y+h+rise+1.1,6)})}
/** A round balcony on corbels at a corner. */
const bulge=(k,t,u,v,r,y,top)=>{const [x,z]=P(u,v);t.loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)k.cone(x,z,r*(.24+i*.15),r*(.4+i*.15),y+(top-y)*i/5,y+(top-y)*(i+1)/5,18)});k.using({ink:TRIM,kind:PLAIN},()=>k.cone(x,z,r+.06,r+.06,top,top+.22,18));t.loose(TRIM,PLAIN,()=>{for(let i=0;i<18;i++){const a=i/18*6.2832,q=(e,h)=>[x+Math.sin(a+e)*r*.96,top+h,z-Math.cos(a+e)*r*.96];k.beam(q(0,.2),q(.17,.95),.12);k.beam(q(.35,.2),q(.17,.95),.12);k.beam(q(0,1),q(.35,1),.2,.16)}})}

function main(k,t){
  const {loose,block}=t,E=7.8
  k.using(story(['Main wing','Hauptflügel'],['Jacques de Renty had the castle rebuilt from 1475. Two rows of arches frame the windows on the court.','Jacques de Renty ließ das Schloss ab 1475 wieder aufbauen. Zwei Reihen von Bögen rahmen die Fenster am Hof.']),()=>{
    const at=[-2.75,-.7,1.5,3.7,6,8.2,10.6],f=t.house(-13,-5,16,9.2,-6,E,{faces:['s'],eaves:'plain',win:{s:[[.7,[-2.75,1.5,3.7,6,8.2,10.6],.8,1.7,{style:'sash',rows:4,edge:.1}],[-.4,[-.7],1.5,3.2,{style:'arch',back:'door',edge:.16,sill:false}],[4.6,at.slice(0,6),.8,1.4,{style:'plain',edge:.1}],[4.7,[10.6],.8,1.5,{rows:4,edge:.1}]],w:[],e:[]}}),s=f.s
    loose(TRIM,PLAIN,()=>{for(const u of at.slice(0,5))t.m.arch(s,s.c(u),2.05,2.05,.86,.26,.16,10);for(const u of at.slice(0,6)){t.m.arch(s,s.c(u),5.9,5.9,.86,.26,.16,10);for(const q of [-1,1])block(s,s.c(u)+q*.98-.12,s.c(u)+q*.98+.12,4.4,5.9,.14)}for(const u of at.slice(0,5))for(const q of [-1,1])block(s,s.c(u)+q*.98-.12,s.c(u)+q*.98+.12,-.8,2.05,.14)});checker(k,t,s,s.c(-3.9),s.c(9),3.05,4.15);t.belt(s,[[4.2,.18,.14]]);checker(k,t,s,s.c(-3.9),s.c(9),6.95,7.4)
    t.roof(-13,-5,16,9.2,E,15.2,{along:'u',ends:[0,0],over:.3,shift:-1.6});crest(k,t,[-11.6,.5],[-1.2,.5],15.1);crest(k,t,[5.8,.5],[14.8,.5],15.1);lucarne(k,t,s,2.8,E-.1,{w:2,h:2.8,deep:3.6,rise:2.8,glass:1.3})
    loose('#aab4ba',GLASS,()=>{for(const [u,y] of [[-.6,9.2],[6.6,9.2],[-.4,11.7],[4.6,11.7],[6.6,11.7]]){const v=y=>8.9-(y-E)*1.13,q=(a,h)=>{const [x,z]=P(a,v(h)+.12);return [x,h+.1,z]};k.quad(q(u-.35,y),q(u+.35,y),q(u+.35,y+.55),q(u-.35,y+.55))}})
    t.flue(-10.6,-.8,1.7,1.4,13,17.2);t.flue(15.2,.1,1.3,1.8,12,17.4)
  })
}

function valley(k,t){
  const {loose,block}=t,V=-5.25,at=[12.3,8.6,-4.6,-8.4],s=t.sides(-13,V,16,-4).n
  k.using(story(['Front to the valley','Front zum Tal'],['The architect Clément Parent gave the side above the Loir its rich front in 1886. Slender round turrets of patterned brick stand on corbels, and a balcony runs along on deep arches.','Der Architekt Clément Parent gab der Seite über dem Loir 1886 ihre reiche Front. Schlanke Rundtürmchen aus gemustertem Backstein stehen auf Kragsteinen, und ein Balkon läuft auf tiefen Bögen davor entlang.']),()=>{
    k.using({ink:'#cbb0a5',kind:BRICK},()=>k.solid(box(-13,V,16,-4),-7,8,{openings:t.rows(s,[[.5,at,1.25,2.5,{style:'mullion',edge:.22,sill:false,hood:true}],[4.3,at,1.35,3.1,{...w,edge:.24,hood:true}],[.5,[2.2],1.9,2.4,{style:'mullion',edge:.24,sill:false,hood:true}],[4.3,[2.2],2.2,3.3,{...w,edge:.24,hood:true}]])}))
    for(const u of [...at,2.2])t.teeth(s,.2,7.8,{at:[s.c(u)-(u===2.2?1.34:.92),s.c(u)+(u===2.2?1.34:.92)],w:.42,h:.4});k.using({ink:WALL,kind:ASHLAR},()=>{for(const u of [14.9,6,-1.6,-12]){const f=s.c(u),q=(a,o)=>s.at(a,o);k.solid([q(f-1,-.1),q(f+1,-.1),q(f+1,.55),q(f-1,.55)],-6,6.4)}});t.belt(s,[[3.6,.24,.16],[7.6,.3,.2]]);t.balustrade(s,1.4,s.long-1.4,8,{h:.95,step:.42,every:4.2,out:.05})
    // Balcony on arches with deep buttresses.
    const b=t.sides(-12.6,-7.5,15.4,V).n;k.using({ink:WALL,kind:ASHLAR},()=>{for(let i=0;i<=5;i++){const u=-12.6+i*5.6;k.solid(box(u-.75,-7.4,u+.75,V),-8,-.9);k.solid(box(u-.75,-8.3,u+.75,-7.3),-8,-3)}k.solid(box(-13.4,-7.5,16.2,V),-1.1,0)});loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)t.m.arch(b,b.c(-9.8+i*5.6),-3.1,-3.1,2.05,.3,.05,10);for(let i=0;i<5;i++)for(const e of [-1,1]){const c=b.c(-9.8+i*5.6);const l=[[2.05,-3.1],[1.75,-2],[1.1,-1.3],[0,-1],[2.05,-1]].map(([q,y])=>t.spot(b,c+e*q,.02,y));k.polygon(l);k.polygon([...l].reverse())}});t.balustrade(b,-.6,b.long+.6,0,{h:.95,step:.42,every:4.2,out:.02});for(const u of [15.6,2.2,-1.8,-12.8])bulge(k,t,u,-7.4,1.15,-1.7,0)
    for(const u of at)lucarne(k,t,s,u,7.9,{glass:1,out:-.8,w:1.7,h:2.3,rise:2.1});for(const u of [15.6,-12.6])bulge(k,t,u,V-.2,1.45,5.9,8)
  })
  k.using(story(['Middle pavilion','Mittelpavillon'],['A steep roof with an iron crest rises over the middle, between two turrets.','Über der Mitte ragt ein steiles Dach mit eisernem Kamm zwischen zwei Türmchen auf.']),()=>{
    const E=12.6,g=t.sides(-1.6,V,6,.6).n;k.using({ink:'#cbb0a5',kind:BRICK},()=>k.solid(box(-1.6,V,6,.6),7.6,E,{openings:t.rows(g,[[9,[2.2],1.7,2.5,{...w,edge:.26,hood:true}]])}));t.belt(g,[[8,.3,.2],[12.2,.3,.24]]);t.teeth(g,8.3,12,{at:[g.c(2.2)-1.15,g.c(2.2)+1.15],w:.42,h:.4})
    t.m.hood(box(-1.9,V-.3,6.3,.9).reverse(),[[0,E],[1,14.8],[2.5,19.4]],{ink:'#59616a',seams:0});for(const v of [V+2.2,-1.6])crest(k,t,[.6,v],[3.8,v],19.4,1.1);for(const u of [.6,3.8]){crest(k,t,[u,V+2.2],[u,-1.6],19.4,1.1);for(const v of [V+2.2,-1.6]){const [x,z]=P(u,v);t.m.finial(x,19.4,z,1.8)}}
    lucarne(k,t,g,2.2,E-.1,{w:2.3,h:3,deep:2.6,glass:1.5,out:.05,rise:3});t.flue(6.9,-2.6,1.6,2.5,8,18.4)
    for(const u of [6,-1.6]){const [x,z]=P(u,V-.3);loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)k.cone(x,z,.35+i*.24,.55+i*.24,5.9+i*.42,6.32+i*.42,20);for(const y of [8,12.2,13.6])k.cone(x,z,1.55,1.55,y,y+.22,20)});t.tower(u,V-.3,1.42,7.9,14,{ink:'#cbb0a5',kind:BRICK,n:20,win:[[Q.bear(0),9.6,.7,1.3,{style:'plain',edge:.18}]],cap:[[1.72,14],[1.15,15.8],[.12,20]],point:2.2});loose('#b98775',PLAIN,()=>{for(let j=0;j<9;j++)for(const e of [-1,1])for(let i=0;i<14;i++){const a=i/14*6.2832,r=1.45,y=8.4+j*.42;if(y>9.2&&y<11.4&&Math.abs(((a*57.3-Q.bear(0)+540)%360)-180)<34)continue;k.beam([x+Math.sin(a)*r,y,z-Math.cos(a)*r],[x+Math.sin(a+e*.22)*r,y+.42,z-Math.cos(a+e*.22)*r],.05)}})}
  })
}

function donjon(k,t){
  const {loose,block}=t,E=14.2,A=12,B=20.8,N=5,S=14.6
  k.using(story(['Great tower','Großer Turm'],['The great tower on the court shows a checker of brick and white stone under its machicolation. A great chimney climbs its roof.','Der große Turm am Hof zeigt unter seinem Wehrgang ein Schachbrett aus Backstein und weißem Stein. Ein mächtiger Kamin steigt an seinem Dach auf.']),()=>{
    const f=t.house(A,N,B,S,-2,E,{faces:['s'],eaves:false,belts:[3.9,7.6],win:{e:[[4.6,[8,11.6],1.1,1.9,w],[9.4,[8,11.6],1.1,1.9,w]],n:[[10,[17.5],1.1,2,w]]}}),s=f.s
    k.using({ink:PINK,kind:PLAIN},()=>{k.solid(box(B-.5,N-.05,B+.06,S-.6),-2,E,{openings:t.rows(t.sides(B-.5,N-.05,B+.06,S-.6).e,[[4.6,[8,11.6],1.1,1.9,{...w,edge:.24}],[9.4,[8,11.6],1.1,1.9,{...w,edge:.24}]])})})
    checker(k,t,s,.1,s.long-.1,7.9,E-.9);checker(k,t,f.w,.1,f.w.long-.1,7.9,E-.9);loose(TRIM,PLAIN,()=>{for(const u of [14.8,18.4]){const c=s.c(u);t.m.arch(s,c,5.6,5.6,.86,.16,.08,8);for(const q of [-1,1])block(s,c+q*.94-.08,c+q*.94+.08,4.2,5.6,.08);block(s,c-.55,c+.55,.7,1.8,.05)}
      for(const n of ['n','s','w','e']){const g=f[n];for(let u=.3;u<g.long;u+=.86)for(let i=0;i<3;i++)block(g,u-.17,u+.17,E-1.1+i*.36,E-.7+i*.36,.16+i*.17);block(g,-.5,g.long+.5,E-.05,E+.22,.58)}})
    t.m.hood(box(A-.6,N-.6,B+.6,S+.6).reverse(),[[0,E+.2],[1.1,15.8],[4.6,23.6]],{ink:'#59616a',seams:0});for(const v of [N+4,S-4]){const [x,z]=P(16.4,v);t.m.finial(x,23.4,z,2.2)}
    // The chimney above a gabled base of stone.
    const g=Q.F(15,S+.5,18.6,S+.5);k.using({ink:TRIM,kind:ASHLAR},()=>k.solid(box(15,S-2.6,18.6,S+.5),E,16.6));t.pediment(g,.1,3.5,16.6,2,{out:.2,back:-2.4});loose(TRIM,PLAIN,()=>t.m.arch(g,1.8,15.3,15.3,1.15,.2,.12,10));t.flue(16.8,S-1.5,2,1.5,16,25.2);loose('#d2a797',PLAIN,()=>{const q=t.sides(15.8,S-2.25,17.8,S-.75);for(const e of Object.values(q))for(let i=0;i<4;i++)block(e,(i+.2)*e.long/4,(i+.45)*e.long/4,18.4,23.4,.09)});t.flue(20.2,8,1,1.8,E,21.4);lucarne(k,t,f.e,11.6,E+.2,{w:1.5,h:1.9,deep:2,glass:.8,out:.1,rise:1.6,style:'mullion'})
    // The narrower tower beside it.
    const h=t.house(9.4,4.4,12.2,10,-2,14.8,{faces:['s','w'],eaves:'plain',belts:[7.6],win:{s:[[10.6,[10.9],.16,1.2,{style:'slit'}],[8.8,[10.9],.16,1.2,{style:'slit'}]]}});for(const n of ['s','w'])checker(k,t,h[n],.05,h[n].long-.05,7.9,14.2,n==='s'?[[1.2,1.8,8.5,12]]:[]);t.roof(9.4,4.4,12.2,10,14.8,20,{along:'v',ends:[1.6,1.6],over:.25});t.m.finial(...(q=>[q[0],19.8,q[1]])(P(10.8,8)),1.6)
  })
  k.using(story(['Terrace house','Terrassenbau'],['A lower building under a terrace links the great tower with the valley front.','Ein niedriger Bau unter einer Terrasse verbindet den großen Turm mit der Talfront.']),()=>{
    const R=[[15.6,5.2],[21,5.2],[21,1],[17.6,-4],[15.6,-5]].map(q=>P(...q)),f=t.faces(R),far=(u,v)=>{const q=P(u,v);return f.reduce((b,g)=>{const d=e=>{const p=e.at(e.long/2);return Math.hypot(p[0]-q[0],p[1]-q[1])};return d(g)<d(b)?g:b})},a=far(21,3),b=far(19.3,-1.5);k.using({ink:PINK,kind:PLAIN},()=>k.solid(R,-5,8.8,{top:['#a4a4a0',CLOTH],openings:[...t.win(b,b.long*.3,4.2,1.1,2.4,{style:'plain',edge:.2}),...t.win(b,b.long*.72,4.2,1.1,2.4,{style:'plain',edge:.2}),...t.win(a,a.long/2,4.2,1,2,{style:'plain',edge:.2})]}));for(const g of [a,b]){t.belt(g,[[8.4,.3,.2]]);t.balustrade(g,0,g.long,8.8,{h:.95,step:.42,every:3.4,out:.02})}
  })
}

function clock(k,t){
  const {loose,block}=t,U=-7.4,V=7.4,r=4,E=13.7,at=(i,q=r)=>{const a=(-22.5+45*i)*Math.PI/180;return [U+q*Math.sin(a),V+q*Math.cos(a)]},R=Array.from({length:8},(_,i)=>P(...at(i)))
  k.using(story(['Clock tower','Uhrturm'],['The stair tower has eight sides. The clock sits under a carved gable, and an open lantern crowns the roof.','Der Treppenturm hat acht Seiten. Die Uhr sitzt unter einem geschnitzten Giebel, und eine offene Laterne krönt das Dach.']),()=>{
    const f=R.map((p,i)=>Q.F(...at(i),...at((i+1)%8))),n=f[0],d=f[1],c=n.long/2,open=[...[[1.2,.6,.5],[3,.8,1.1],[6,.85,1.8],[9.1,.8,1],[11.4,.8,1.5]].flatMap(([y,a,h])=>t.win(n,c,y,a,h,{style:h>1?'cross':'plain',edge:.14,sill:false})),...t.win(d,d.long/2,-.4,1,2.3,{style:'door',edge:.24})]
    k.solid(R,-2,E,{openings:open});for(const i of [0,1,2,7]){t.belt(f[i],[[3.7,.16,.1],[7.9,.18,.12],[10.6,.16,.1]]);checker(k,t,f[i],.05,f[i].long-.05,8.2,12.7,i?i===1?[[.7,2.4,8.4,12.7]]:[]:[[c-.7,c+.7,8.6,13]]);loose(TRIM,PLAIN,()=>{for(let u=.25;u<f[i].long;u+=.62)for(let j=0;j<2;j++)block(f[i],u-.14,u+.14,E-.95+j*.4,E-.55+j*.4,.16+j*.16);block(f[i],-.1,f[i].long+.1,E-.12,E+.12,.42)})}
    // Carved door case and a small bay on brackets above it.
    loose('#d9c49c',PLAIN,()=>{const e=d.long/2;for(const q of [-1,1]){block(d,e+q*.86-.12,e+q*.86+.12,-.6,3.2,.2);const [x,,z]=t.spot(d,e+q*.86,.12,0);k.cone(x,z,.16,.02,3.2,4.3,6)}t.m.arch(d,e,2.7,2.7,.72,.2,.16,8);block(d,e-.5,e+.5,2.5,3.2,.1);k.cone(...(q=>[q[0],q[2]])(t.spot(d,e,.12,0)),.2,.02,3.7,5,6)});k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([d.at(d.long/2-.75,-.1),d.at(d.long/2+.75,-.1),d.at(d.long/2+.75,.7),d.at(d.long/2-.75,.7)],9.9,12.6));loose(TRIM,PLAIN,()=>{for(const q of [-.55,0,.55])for(let j=0;j<3;j++)block(d,d.long/2+q-.13,d.long/2+q+.13,8.8+j*.38,9.2+j*.38,.18+j*.18);block(d,d.long/2-.4,d.long/2+.4,11,12.1,.74)})
    t.m.hood([...R].map((_,i)=>P(...at(i,r+.45))).reverse(),[[0,E+.1],[.9,14.9],[3.3,19.8]],{ink:'#5f666c',seams:0});const [x,z]=P(U,V);loose('#8f979c',PLAIN,()=>{k.cone(x,z,1,.95,19.4,21.2,8);k.cone(x,z,1.1,1.1,21.1,21.3,8);for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832;k.beam([x+Math.sin(a)*.86,21.2,z-Math.cos(a)*.86],[x+Math.sin(a)*.86,23.6,z-Math.cos(a)*.86],.17)}k.cone(x,z,1.02,1.02,23.5,23.8,8);k.cone(x,z,1.15,.5,23.8,24.5,8);k.cone(x,z,.5,.05,24.5,25,8)});t.m.finial(x,24.9,z,2.4)
    // Clock with its gable.
    const g=n.part(c-1.25,c+1.25,.1);k.using({ink:TRIM,kind:PLAIN},()=>k.solid([g.at(0,0),g.at(2.5,0),g.at(2.5,-1.8),g.at(0,-1.8)],E,17.2));t.pediment(g,.2,2.3,17.2,1.8,{out:.14,back:-1.6});loose('#4b6a86',PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>t.spot(g,1.25+Math.cos(i/18*6.2832)*.6,.06,15.7+Math.sin(i/18*6.2832)*.6))));loose('#efe9da',PLAIN,()=>{t.m.arch(g,1.25,15.7,15.7,.6,.14,.1,16,0,360);k.beam(t.spot(g,1.25,.1,15.7),t.spot(g,1.25,.1,16.15),.05);k.beam(t.spot(g,1.25,.1,15.7),t.spot(g,1.55,.1,15.55),.05)});loose(TRIM,PLAIN,()=>{for(const q of [.05,2.45]){block(g,q-.16,q+.16,E,17.4,.16);const [a,,b]=t.spot(g,q,.05,0);k.cone(a,b,.2,.02,17.4,19,6)}for(const e of [-1,1])for(let i=0;i<2;i++)t.m.arch(g,1.25+e*(.62+i*.1),17.7+i*.4,17.7+i*.4,.3,.12,.16,8,0,360);const [a,,b]=t.spot(g,1.25,.1,0);k.cone(a,b,.16,.02,19,20.4,6)})
    t.flue(-4.6,4.6,.9,.9,13,20.8)
    // Round turret and narrow bay to the left.
    const [a,b]=P(-11.2,9.2);loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)k.cone(a,b,.15+i*.22,.35+i*.22,7+i*.32,7.32+i*.32,14)});t.tower(-11.2,9.2,.95,8.2,16,{n:16,ink:'#dcc4b4',cap:[[1.12,16],[.95,16.8],[.3,17.5],[.05,17.7]],point:1,belts:[10.6,13]})
    const j=t.house(-14.8,4,-10.6,9.2,-2,9.9,{faces:['s'],eaves:'plain',belts:[3.7,7.2],win:{s:[[.8,[-12.8],.95,2.1,w],[4.6,[-12.8],.95,2,w],[8.1,[-12.8],.6,.9,{style:'plain',edge:.12}]]}});checker(k,t,j.s,.05,2.9,7.5,9.4,[[1.4,2.6,7.8,9.3]]);t.roof(-14.8,4,-10.6,9.2,9.9,15.4,{along:'v',ends:[1.4,1.4],over:.2});lucarne(k,t,j.s,-12.8,9.8,{w:1.2,h:1.5,deep:1.4,glass:.6,out:.02,rise:1.5,style:'plain'});t.flue(-15,6.2,.9,.9,9,17.6,{ink:'#d2ab9b'})
  })
}

function library(k,t){
  k.using(story(['Northern wing','Nordflügel'],['The Duke of Laval added a lower wing after 1832, with a terrace around its roof. Portraits of kings hang in its hall.','Der Herzog von Laval fügte nach 1832 einen niedrigeren Flügel mit einer Terrasse um sein Dach an. In seinem Saal hängen Bildnisse von Königen.']),()=>{
    const E=8.4,at=[-16.2,-20,-23.6],o={...w,edge:.2,hood:true},f=t.house(-25.6,-5.6,-13.6,8.6,-7,E,{faces:['n','s','w'],kind:PLAIN,eaves:'plain',belts:[3.6],flat:'#9a9a96',win:{n:[[.5,at,1.2,2.6,{style:'mullion',edge:.2,sill:false,hood:true,shut:'#c3c8c6'}],[4.3,at,1.15,2.9,o],[-4.6,at.slice(1),.9,1.5,{style:'low',rows:3,edge:.14}]],s:[[4.2,[-17.2,-21.8],1.1,2.7,o],[.6,[-17.2,-21.8],1.1,2.3,{style:'mullion',edge:.18}]],w:[[4.2,[-2,2,6],1.1,2.7,o],[.6,[-2,2,6],1.1,2.3,{style:'mullion',edge:.18}]]}})
    for(const n of ['n','s','w'])t.balustrade(f[n],1.2,f[n].long-(n==='w'?1.2:0),E,{h:.95,step:.42,every:4,out:.05});t.roof(-23.6,-3.4,-15.4,6.6,E,12.9,{along:'v',ends:[3,3],over:.1});for(const v of [-5.8,8.8])bulge(k,t,-25.7,v,1.45,6.2,E);lucarne(k,t,f.n,-20,E,{w:1.6,h:2.1,deep:2.4,glass:.9,out:-.7,rise:1.9});t.flue(-18.6,1.6,1.4,2,11,14.8,{pots:3})
  })
}

function garden(k,t,ground){
  const g=(u,v)=>ground(...P(u,v)),[x,z]=[-45.5,-30.6];t.loose('#5c7a48',LEAVES,()=>{for(let i=0;i<30;i++){const a=i/30*6.2832,c=x+Math.sin(a)*6,d=z-Math.cos(a)*6,y=ground(c,d);k.cone(c,d,.75,.5,y-.2,y+.7,6)}});const y=ground(x,z);k.using({ink:'#cbb7a4',kind:RUBBLE},()=>k.cone(x,z,4,4,y-.4,y+.25,28));k.using({ink:'#6f8d94',kind:GLASS},()=>k.cone(x,z,3.6,3.6,y,y+.3,28))
  k.using({ink:'#c3b9a4',kind:RUBBLE},()=>{for(const [a,b,c,d] of [[-41,-7,-26,-6.2],[21,.4,44,1.2]])k.solid(box(a,b,c,d),-14,.9)});for(const u of [-9,-3.6,.4,5,8.6])t.topiary(u,10.4,g(u,10.4)+.5,1,.45,'#4c6b40')
}

export const castle=surveyed({
  id:'montignygannelon',name:['Château de Montigny-le-Gannelon','Schloss Montigny-le-Gannelon'],place:['Cloyes-les-Trois-Rivières, France','Cloyes-les-Trois-Rivières, Frankreich'],spot:[1.2352,48.0124],zero:134,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Late Gothic and Renaissance Revival','Spätgotik und Neorenaissance']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e4dac4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The slope, the trees and the houses of the village come from the laser survey of the French mapping agency, and so do the outlines and heights of the castle. The front to the court and the front to the valley are drawn by hand after photographs. The northern end and the inner sides of the towers are estimated, and the carvings are simplified.','Der Hang, die Bäume und die Häuser des Dorfes stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen des Schlosses. Die Front zum Hof und die Front zum Tal sind von Hand nach Fotografien gezeichnet. Das Nordende und die Innenseiten der Türme sind geschätzt, der Bauschmuck ist vereinfacht.'],
  stages:[[2026,['Today','Heute'],['The castle above the Loir, late Gothic on the court and of 1886 on the valley side.','Das Schloss über dem Loir, spätgotisch am Hof und von 1886 auf der Talseite.']]],
  mini:{view:[[P(-2,2)[0],5,P(-2,2)[1]],Q.bear(150),22,110],foot:-7},home:[[P(-1,4)[0],8,P(-1,4)[1]],Q.bear(181),6,47],cover:[[P(-1,-4)[0],6,P(-1,-4)[1]],Q.bear(38),8,56],
  sights:[[['Court side','Hofseite'],[P(4,8)[0],9,P(4,8)[1]],Q.bear(184),3,46],[['Clock tower','Uhrturm'],[P(-7,9)[0],10,P(-7,9)[1]],Q.bear(150),6,28],[['Valley front','Talfront'],[P(-2,-5)[0],5,P(-2,-5)[1]],Q.bear(28),2,46],[['Great tower','Großer Turm'],[P(16,8)[0],10,P(16,8)[1]],Q.bear(212),9,40],[['From above','Von oben'],[P(-2,0)[0],2,P(-2,0)[1]],Q.bear(160),52,130]],
  story:[['The place takes its name from a lord called Gannelon, who lived in the 11th century. The castle was pulled down in the Hundred Years War.','Der Ort trägt den Namen eines Herrn Gannelon aus dem 11. Jahrhundert. Die Burg wurde im Hundertjährigen Krieg abgerissen.'],
    ['Jacques de Renty rebuilt it from 1475. The front to the court with its two towers has kept the look of the late Middle Ages.','Jacques de Renty baute sie ab 1475 wieder auf. Die Front zum Hof mit ihren zwei Türmen hat das Bild des späten Mittelalters bewahrt.'],
    ['The Duke of Laval began to restore the house in 1832. In 1886 the architect Clément Parent redesigned the front to the river Loir, and a riding hall followed from 1893.','Der Herzog von Laval begann 1832 mit der Erneuerung. 1886 gestaltete der Architekt Clément Parent die Front zum Fluss Loir neu, und ab 1893 folgte eine Reithalle.']],
  sources:[['French Ministry of Culture, Mérimée: Château de Montigny-le-Gannelon','https://pop.culture.gouv.fr/notice/merimee/PA00097158'],['Anecdotrip: A little history of Montigny-le-Gannelon castle','https://en.anecdotrip.com/a-little-history-of-montigny-le-gannelon-castle-by-vinaigrette']]
})
