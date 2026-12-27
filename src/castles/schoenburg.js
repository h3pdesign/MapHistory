import {inValley} from './valley.js'
import town from './towns/schoenburg.js'
import {face,facesOf,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,DARK,frame,grow,LEAVES,PLAIN,PLASTER,rect,RUBBLE,SLATE} from './kit.js'

// The survey gives most houses here flat tops: walls and roofs are drawn by hand on the measured heights, after photographs from the air and the ground.
const STONE='#aa9a85',WARM='#a8937a',DARKER='#877b6c',RED='#b9776c',REDDER='#9a5f55',CREAM='#e6dcc4',FRAME='#cdb894',BEAMS='#2f2a27',SLATES='#75808a'
const story=(name,text)=>({item:{name,text}})
const PALACE=turned([[20.3,5.5],[29.7,7.8],[26,19.4],[16.2,19.6]]),GATE=turned([[-23.9,5.6],[-16.8,-2.9],[-11.1,3.9],[-17,11.1]]),HOUSE=turned([[.9,-5.2],[7.9,0],[2,8.6],[-5.8,3.2]]),CHAPEL=turned([[1.1,-12.7],[11.4,-14.6],[14.6,-9.2],[2.4,-6.2]])
const LONG=turned([[-33.8,-15.8],[-26.9,-19.4],[-25.2,-19.9],[-18.3,-7.2],[-16.9,-2.7],[-23.9,5.6],[-25.6,2.6],[-32.3,-7]]),NORTH=turned([[-28.1,-47],[-20,-50.9],[-20,-39.5],[-28,-39.2]]),MID=turned([[-30.9,-38.6],[-20,-39.5],[-20.5,-35.7],[-22.7,-33.4],[-26.5,-30.6],[-25.7,-25.8],[-29.9,-25.5]]),TERRACE=turned([[-20,-50.6],[-13.6,-49.4],[-13,-36.4],[-17.5,-34.4],[-20.4,-35.8]])
const MANTLE=turned([[-9.5,28.6],[-1,32.2],[4,35],[9,37.2],[16,38.3],[20.5,38.6],[24.7,37],[25.8,32.4],[27,26.6],[27.3,20.2],[23.4,20],[22.6,25.4],[21.4,30.2],[19,33],[13,33.4],[8,32.4],[1,28.4],[-7.6,25.2]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:FRAME,roof:SLATES,metal:'#33363a'}),{block,arch,loose}=m,R=roofer(k,m,{ink:'#6d7780',edge:'#5a5048'}),B=battler(k,m,R,{stone:STONE,shade:'#5b5044',lead:'#8f8b83',ground}),{row,hall,ruin,door}=B
  const dress=(f,list)=>m.dress(f.part(0,f.long,.06),list),slit=(a=.35,b=1.1,more)=>({n:1,w:a,h:b,over:false,sill:false,deep:0,kind:'rect',frame:[FRAME,.08],...more}),win=(b=1.4,more)=>({n:1,w:.95,h:b,over:false,sill:false,deep:0,kind:'rect',frame:[FRAME,.16],bars:[2,2,'#e9e4d8'],...more}),twin=(b=1.4,more)=>win(b,{n:2,w:.75,gap:.14,...more})
  const P=([x,z],y)=>[x,y,z],mids=(f,n)=>Array.from({length:n},(_,i)=>(i+.5)*f.long/n),towards=(ring,b)=>{const a=b/57.2958;return facesOf(ring).sort((p,q)=>Math.sin(a)*(q.n[0]-p.n[0])-Math.cos(a)*(q.n[1]-p.n[1]))[0]}
  /** A slate roof over any outline: tips are [x, z, height], own names the tip of each corner. */
  const roof=(ring,y,tips,own,{over=.4}={})=>{const r=grow(ring,over),c=tips.reduce((a,t)=>[a[0]+t[0]/tips.length,a[1]+t[1]/tips.length],[0,0]),T=i=>{const [x,z,h]=tips[i];return [x,h,z]};k.using({ink:'#6d7780',kind:SLATE},()=>{r.forEach((p,i)=>{const j=(i+1)%r.length,q=r[j];R.up([P(p,y-.1),P(q,y-.1),T(own[j])],c);if(own[i]!==own[j])R.up([P(p,y-.1),T(own[j]),T(own[i])],c)});k.lid(r,y-.12,[],true)});loose('#5d666e',PLAIN,()=>{for(let i=1;i<tips.length;i++)k.beam(T(i-1),T(i),.24,.16);r.forEach((p,i)=>k.beam(P(p,y-.06),T(own[i]),.15,.1))})}
  const nearest=(ring,tips)=>ring.map(p=>tips.map((t,i)=>[Math.hypot(p[0]-t[0],p[1]-t[1]),i]).sort((a,b)=>a[0]-b[0])[0][1])
  const ivy=(f,u0,u1,y0,h)=>loose('#56733c',LEAVES,()=>{const n=Math.round((u1-u0)/.7),p=(u,y)=>P(f.at(u,.14),y);k.polygon([p(u0,y0),p(u1,y0),...Array.from({length:n+1},(_,i)=>{const t=1-i/n;return p(u0+(u1-u0)*t,y0+h*(.5+.3*Math.sin(t*3)+.2*Math.sin(i*2.3)))})])})
  /** White panels between dark beams. */
  const framed=(f,y0,y1,{u0=0,u1=f.long}={})=>{loose(CREAM,PLASTER,()=>block(f,u0,u1,y0,y1,.05));R.timber(f.part(u0,u1,.05),0,u1-u0,[y0+.1,(y0+y1)/2,y1-.1],{ink:BEAMS,every:1.25,wide:.2})}

  /* ---- The shield wall ---- */
  k.using(story(['High Mantle','Hoher Mantel'],['The curved shield wall was built around 1350 against the moat on the side of the hill. Two rows of eight niches with loops look to the outside.','Die geschwungene Schildmauer entstand um 1350 gegen den Halsgraben auf der Bergseite. Zwei Reihen von je acht Nischen mit Scharten sind nach außen gerichtet.']),()=>{
    hall(MANTLE,-17,11.2,12.2,{out:.34,every:1.02,ink:'#b8a78f',breast:1.1,high:1.2,merlon:1.9,gap:1,thick:.6,lid:'#8e8678'})
    for(const f of facesOf(MANTLE)){const out=f.n[1]>.2||f.n[0]>.8&&f.at(0)[0]>25;if(f.long<4)continue;if(out)dress(f,[[-3,mids(f,Math.max(1,Math.round(f.long/4.5))),slit(.28,1.7)],[2.6,mids(f,Math.max(1,Math.round(f.long/4.5))),slit(.28,1.7)]])
      else for(const [y,h] of [[-5.4,3],[-1,2.8]])for(const u of mids(f,Math.max(1,Math.round(f.long/3.6)))){arch(f,u,y,y+h-1.05,1.05,.26,.08,8);loose('#75675a',PLAIN,()=>k.polygon([[-1,0],[1,0],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI),h-1.05+Math.sin(i/8*Math.PI)])].map(([a,b])=>P(f.at(u+a,.04),y+b))));dress(f.part(0,f.long,.02),[[y+.3,[u],slit(.2,1.3)]])}}
    const T=rect(frame(19.4,35.6,8),3.6,3);k.solid(T,11,17.2);R.crest(T,17.2,{breast:.5,high:.7,merlon:1.1,gap:.6,thick:.4});const W=rect(frame(-7.6,27.4,24),3.6,3.8);k.solid(W,-8,13.8);R.crest(W,13.8,{breast:.5,high:.8,merlon:1.3,gap:.7,thick:.5})
    const s=towards(MANTLE,80);door(s,2,ground(...s.at(2,1)),.8,2.8,{ink:'#2b2622',edge:STONE});B.flag(20,35.6,17.6,4.6);B.flag(24.6,34,13,4)
  })
  k.using(story(['Gate cottage','Torwächterhaus'],['The keeper’s small framed house beside the gate was rebuilt around 1901.','Das kleine Fachwerkhaus des Torwächters neben dem Tor wurde um 1901 wieder aufgebaut.']),()=>{
    const r=turned([[-13.9,28.6],[-10.8,24.2],[-6.4,26.4],[-9.8,30.6]]);k.solid(r,-19,-7.2);k.solid(r,-7.2,-4.9);for(const f of facesOf(r)){framed(f,-7.2,-5);dress(f.part(0,f.long,.1),[[-6.8,mids(f,2),win(1,{w:.7})]])}const t=[[-11.6,26.8,-2.4],[-8.6,28,-2.6]];roof(r,-4.9,t,nearest(r,t))
    const h=rect(frame(24.8,38.4,35),3.2,3.2);k.solid(h,-14,-8.6);k.using({ink:SLATES,kind:SLATE},()=>k.cone(24.8,38.4,2.7,0,-8.7,-6.5,4))
  })

  /* ---- The red palace, two round towers ---- */
  k.using(story(['Palace','Palas'],['The palace was rebuilt in 1892 for the banker T. J. Oakley Rhinelander of New York. Its red plaster can be seen far along the Rhine.','Der Palas wurde 1892 für den New Yorker Bankier T. J. Oakley Rhinelander wieder aufgebaut. Sein roter Putz ist weit am Rhein zu sehen.']),()=>k.using({ink:RED,kind:PLASTER},()=>{
    k.solid(PALACE,-9,12.6);const [nw,ne,se,sw]=[[20.3,5.5],[29.7,7.8],[26,19.4],[16.2,19.6]],ra=[24.8,6.8],rb=[21,19.4],top=19.4;m.saddle([20.35,6],[29.5,8.1],[16.4,19.2],[26,18.9],ra,rb,12.6,top,{kind:SLATE,ink:'#6d7780',over:.3,seams:0})
    for(const f of [face(ne,nw),face(sw,se)]){m.gable(f,12.4,top+.3,{thick:.7,cope:REDDER});m.steps(f,12.5,top+.9,{n:7,ink:RED,thick:.7,out:.02});dress(f,[[13.6,[f.long*.36,f.long*.64],win(1.3,{frame:[REDDER,.16]})],[8.6,mids(f,3),win(1.6,{frame:[REDDER,.16]})],[4.6,mids(f,3),win(1.6,{frame:[REDDER,.16]})]])}
    const e=face(se,ne),w=face(nw,sw),own=(y,b,more)=>[y,mids(e,4),twin(b,{frame:[REDDER,.14],...more})];dress(e,[own(10.1,1.2),own(5.9,1.9,{kind:'round',over:false}),own(1.9,2,{kind:'round',over:false}),[-1.6,[e.long*.5],slit(.3,.6,{frame:[REDDER,.1]})]])
    for(const y of [5.9,1.9])for(const u of mids(e,4))loose(REDDER,PLAIN,()=>arch(e,u,y,y+1.7,1.02,.2,.1,8));dress(w,[[8.6,mids(w,4),win(1.5,{frame:[REDDER,.16]})],[4.6,mids(w,4),win(1.5,{frame:[REDDER,.16]})]])
    for(const f of [e,w]){for(const u of mids(f,4))R.dormer(f,u,13.5,[12.6,top,4.9],{w:.8,h:.9,deep:1.6,ink:'#5b646c'});for(const u of mids(f,2))R.dormer(f,u,16.1,[12.6,top,4.9],{w:.75,h:.8,deep:1.5,ink:'#5b646c'})}
    // Black balconies between palace and tower.
    const n=face(ne,nw);loose('#2d2f33',PLAIN,()=>{for(const y of [.6,4.4,8.4]){block(n,.4,3.8,y,y+.16,1.5);for(const u of [.4,1.5,2.7,3.8])block(n,u-.05,u+.05,y,y+1.1,1.5,1.4);block(n,.4,3.8,y+1.05,y+1.15,1.5,1.4)}})
  }))
  k.using(story(['Prison Tower','Gefängnisturm'],['The round keep of six storeys on the east side is almost unharmed. Its walls are three metres thick.','Der runde Bergfried mit sechs Geschossen auf der Ostseite ist fast unversehrt. Seine Mauern sind drei Meter dick.']),()=>{
    const [x,z]=[24.1,.7];k.using({ink:WARM,kind:RUBBLE},()=>k.cone(x,z,4.3,4.1,-10,15.6,28));k.solid(arc(x,z,3.98,0,360,28),15.4,22.6);const p=arc(x,z,3.98,0,360,14);ruin([...p,p[0]].map(([a,b],i)=>[a,b,23.8+(i*7%5)*.28]).reverse(),{thick:1.5,foot:22,rough:.9});loose('#5d6f42',LEAVES,()=>{for(let i=0;i<9;i++){const a=i*.7;k.cone(x+Math.sin(a)*3.1,z+Math.cos(a)*3.1,.5,.7,24.2+i%3*.2,24.9+i%3*.2,6)}})
    const r=arc(x,z,4.04,9,369,20);for(const [b,y,h] of [[80,18,1.3],[10,18.4,1.3],[290,18,1.3],[100,9.6,1.8],[45,5.6,1],[180,12,1]])dress(towards(r,b),[[y,[.63],slit(.5,h)]])
  })
  k.using(story(['Barbarossa Tower','Barbarossaturm'],['The second round keep carries a slate cone. A lift now runs inside it.','Der zweite runde Bergfried trägt einen Kegel aus Schiefer. In seinem Inneren fährt heute ein Aufzug.']),()=>{
    const [x,z]=[16,12];k.solid(arc(x,z,4,0,360,28),-7,20.2);loose('#a4573f',PLAIN,()=>k.band(arc(x,z,4,0,360,28),0,25.1,-.05,.22,19.6,20.15));R.cap(x,z,4,20.2,29.2,{n:24,turn:0,lip:.7,knob:1.3});const r=arc(x,z,4.02,9,369,20);for(const [b,y] of [[250,15.6],[330,14],[200,11],[270,9.8]])dress(towards(r,b),[[y,[.63],slit(.45,1.3)]])
    for(const a of [45,135,225,315])m.dormer(x+Math.sin(a/57.3)*3.6,z-Math.cos(a/57.3)*3.6,a,21.2,{w:.8,h:.95,deep:1.6,ink:'#5b646c',kind:PLAIN})
  })
  k.using(story(['Houses of the inner court','Häuser am inneren Hof'],['Low houses with slate roofs and framed walls lie around the foot of the towers.','Niedrige Häuser mit Schieferdächern und Fachwerk liegen um den Fuß der Türme.']),()=>{
    const r=turned([[5,14.2],[9,10.5],[17,12],[17.3,19.6],[9.4,19.8]]),t=[[12.6,13.4,8.4]];k.solid(r,-8,2.4);k.solid(r,2.4,5.2);for(const f of facesOf(r))if(f.n[1]>.2||f.n[0]<-.5){framed(f,2.4,5.1);dress(f.part(0,f.long,.1),[[2.9,mids(f,Math.max(1,Math.round(f.long/2))),win(1.3,{w:.8})]]);dress(f,[[-1.6,mids(f,2),win(1.3)]])}roof(r,5.2,t,r.map(()=>0));k.solid(arc(8.7,19.4,1,0,360,8),2,5.4);R.cap(8.7,19.4,1,5.4,7.8,{lip:.3,knob:.7})
    const s=turned([[14.6,20],[23.6,19.8],[23.7,25.2],[14.5,24.4]]),q=[[16.6,21,1.6],[22,21,1.6]];k.solid(s,-9,-2);for(const f of facesOf(s))if(f.n[1]>.3||f.n[0]<-.5){framed(f,-4.6,-2.1);dress(f.part(0,f.long,.1),[[-4,mids(f,Math.max(1,Math.round(f.long/2.2))),win(1.2,{w:.8})]])}roof(s,-2,q,nearest(s,q))
    // The terrace with its red canopy.
    const d=turned([[1.8,9.4],[7.4,9.6],[7,13.6],[3.6,15.2],[.2,13.8]]);k.solid(d,-8,6.4);loose('#8c3f3a',PLAIN,()=>k.band(d,0,k.lengthOf(d),-.05,.1,6.4,7.4));loose('#c0333c',PLAIN,()=>k.cone(4.2,11.6,2.3,.1,8.8,10.2,4));loose('#33363a',PLAIN,()=>{for(const [a,b] of rect(frame(4.2,11.6,45),2.9,2.9))k.beam([a,6.4,b],[a,8.9,b],.1)})
    // The wing beside the prison tower.
    const c=turned([[17.6,-13.2],[26,-13.6],[26.8,-4.6],[23.6,-4.2],[22.8,-9.4],[16.4,-9.2]]);k.solid(c,-9,8.4);loose('#66717b',PLAIN,()=>{k.lid(grow(c,.25),8.5);k.band(grow(c,.05),0,k.lengthOf(c),-.05,.25,8.2,8.5)});for(const f of facesOf(c)){dress(f,[[5.2,mids(f,Math.max(1,Math.round(f.long/2.1))),win(1.3)],[1.6,mids(f,Math.max(1,Math.round(f.long/2.1))),win(1.3)]])}
    const bay=frame(17.6,-13.4,-40);k.solid(rect(bay,2.2,2.2),2.2,6.4);for(const f of facesOf(rect(bay,2.2,2.2)))framed(f,4.2,6.3);k.using({ink:SLATES,kind:SLATE},()=>k.cone(17.6,-13.4,1.9,0,6.4,9.6,4));k.cone(17.6,-13.4,.4,1.4,1,2.3,8)
  })

  /* ---- Chapel and house in the middle ---- */
  k.using(story(['Chapel','Kapelle'],['The chapel with pointed windows between buttresses was rebuilt in 1901. The hotel receives its guests here.','Die Kapelle mit Spitzbogenfenstern zwischen Strebepfeilern wurde 1901 wieder aufgebaut. Hier empfängt das Hotel seine Gäste.']),()=>{
    k.solid(CHAPEL,-10,6.8);const [a,b,c,d]=[[1.1,-12.7],[11.4,-14.6],[14.6,-9.2],[2.4,-6.2]],w=[2,-7.6],e=[13.6,-10.4],h=12.6,mid=[7.6,-10];k.using({ink:'#66717b',kind:SLATE},()=>{const g=(p,o)=>[p[0]+o[0],p[1]+o[1]];R.up([P(g(a,[-.4,-.5]),6.5),P(g(b,[.4,-.5]),6.5),P(g(e,[.4,0]),h),P(g(w,[-.4,0]),h)],mid);R.up([P(g(d,[-.4,.3]),8.6),P(g(c,[.4,.3]),8.6),P(g(e,[.4,0]),h),P(g(w,[-.4,0]),h)],mid)});R.up([P(a,6.7),P(d,6.7),P(d,8.7),P(w,h)],mid);R.up([P(b,6.7),P(c,6.7),P(c,8.7),P(e,h)],mid);const sf=face(d,c);block(sf,0,sf.long,6.6,8.7,.02,-.4)
    const n=face(b,a);for(const u of [.3,4.1,7.6])m.buttress(n,u,.8,-9,4.6,{out:.6,low:.95,cap:1});for(const u of [2.2,5.9,9])dress(n,[[2,[u],{n:1,w:.7,h:2.7,over:false,sill:false,deep:0,kind:'pointed',frame:[FRAME,.18],bars:[2,5,'#6d675d']}]]);for(const u of [2.2,8.4])R.dormer(n,u,8.4,[6.8,h,5],{w:.8,h:.9,deep:1.6,ink:'#5b646c'});R.dormer(n,5.3,8.2,[6.8,h,5],{w:2.4,h:.9,deep:2,ink:'#5b646c'});dress(face(a,d),[[3,[3.2],win(1.6)],[8.4,[4.6],win(1)]])
    door(face([.8,-8.4],[.9,-5.2]),1.6,-1.2,.85,3.2,{ink:'#2f2925',edge:FRAME})
  })
  k.using(story(['Kemenate','Kemenate'],['The living house of three storeys between gate tower and chapel was the first part to be rebuilt after 1885.','Das dreigeschossige Wohnhaus zwischen Torturm und Kapelle wurde nach 1885 als erster Teil ausgebaut.']),()=>{
    k.using({ink:WARM,kind:RUBBLE},()=>k.solid(HOUSE,-8,14.6));const t=[[1.4,2.4,20.2],[.6,1.2,20.2]];R.cornice(HOUSE,14.6,.3,.2);roof(HOUSE,14.6,t,nearest(HOUSE,t),{over:.5});for(const f of facesOf(HOUSE)){dress(f,[[10.8,mids(f,2),win(1.9,{w:1.1})],[6.4,mids(f,2),win(1.8,{w:1.1})],[2.4,mids(f,2),win(1.6)]]);R.dormer(f,f.long*.42,15.9,[14.6,20.2,4.6],{w:1,h:1,deep:1.8,ink:'#5b646c'})}m.chimney(3.4,-.6,40,16,20.8,{l:1,w:.7,flues:0,hat:false,ink:'#4e4b48',box:1})
    ivy(face([.9,-5.2],[-5.8,3.2]),.1,10.6,-2,15);ivy(face([7.9,0],[.9,-5.2]),0,8.6,-2,13.5)
    // Lower houses towards the south.
    const s=turned([[-10.2,8.7],[-5.8,3.2],[2,8.6],[0,13.6]]),q=[[-6.6,5.4,10.4],[1,9.6,10.4]];k.solid(s,-9,7);roof(s,7,q,nearest(s,q));dress(face([-10.2,8.7],[0,13.6]),[[4.4,mids({long:11.3},5),win(1.3)],[.6,[2,5,8.6],win(1.3)]])
    const v=turned([[-16.9,11],[-11.1,3.9],[-7.9,5.9],[-10.2,8.7],[-8.4,9.8],[-13.9,13]]),p=[[-12.4,8,10]];k.solid(v,-10,6.8);roof(v,6.8,p,v.map(()=>0));dress(face([-16.9,11],[-13.9,13]),[[4,[1.8],win(1.4)],[.4,[1.8],win(1.4)],[-3.4,[1.8],win(1.4)],[-6.8,[1.8],win(1.2)]]);dress(face([-13.9,13],[-8.4,9.8]),[[4,[1.4,4.4],win(1.4)],[.4,[1.4,4.4],win(1.4)]])
  })

  /* ---- The gate tower ---- */
  k.using(story(['Gate Tower','Torturm'],['The way into the castle leads through this square tower of six storeys. A beam in it was cut between 1141 and 1161.','Der Weg in die Burg führt durch diesen viereckigen Turm mit sechs Geschossen. Ein Balken darin wurde zwischen 1141 und 1161 geschlagen.']),()=>{
    k.using({ink:WARM,kind:RUBBLE},()=>k.solid(GATE,-13,20.6));k.solid(GATE,20.6,21.8);loose('#9a948a',PLAIN,()=>k.lid(GATE,21.9));R.crest(GATE,21.8,{breast:1.3,high:.35,merlon:2.6,gap:.4,thick:.7,ink:'#aca286'});const f=facesOf(GATE);for(const g of f){dress(g,[[20,mids(g,3),slit(.5,.7)],[15.4,[g.long*.5],slit(.4,1.3)],[10.6,[g.long*.5],slit(.4,1.3)],[5.6,[g.long*.5],slit(.4,1.3)]])}
    const w=face([-23.9,5.6],[-17,11.1]),n=face([-11.1,3.9],[-16.8,-2.9]);door(w,5.6,Math.max(-9,ground(...w.at(5.6,1))),1.4,3.8,{ink:'#29241f',edge:FRAME});door(n,4.2,-.9,1.4,3.6,{ink:'#29241f',edge:FRAME})
    ivy(w,.2,4.6,-12,12)
  })

  /* ---- The northern third ---- */
  k.using(story(['Long house','Langer Bau'],['The long house on the western wall belongs to the northern third of the castle, which was rebuilt from 1951 to 1953 and is used by the Kolping family.','Der lange Bau auf der Westmauer gehört zum nördlichen Drittel der Burg, das von 1951 bis 1953 wieder aufgebaut wurde und von der Kolpingfamilie genutzt wird.']),()=>{
    k.solid(LONG,-10,5.4);const t=[[-29.3,-13.2,11.4],[-23.2,-4.4,11.2],[-20.6,.6,9.4]];roof(LONG,5.4,t,nearest(LONG,t));for(const f of facesOf(LONG)){const west=f.n[0]<0&&f.long>3,east=f.n[0]>.3&&f.long>4;if(west){dress(f,[[3,mids(f,Math.max(2,Math.round(f.long/2.4))),win(1.3)],[-.4,mids(f,Math.max(2,Math.round(f.long/2.4))),win(1.3)]]);if(f.long>8)for(const u of mids(f,3))R.dormer(f,u,7,[5.4,11.2,4.8],{w:1,h:1.1,deep:2,ink:'#5b646c'})}
      if(east){framed(f,2.4,5.3);dress(f.part(0,f.long,.1),[[3.1,mids(f,Math.round(f.long/2.2)),win(1.3)]]);dress(f,[[-.2,mids(f,Math.round(f.long/2.6)),twin(1.5)]]);if(f.long>8)for(const u of mids(f,4))R.dormer(f,u,7,[5.4,11.2,4.8],{w:1,h:1.1,deep:2,ink:'#5b646c'})}}
    const a=turned([[-27,-19.4],[-31.6,-17.3],[-32.9,-19.3],[-26.8,-21.8],[-25.2,-20]]),q=[[-30.4,-19,9.4],[-26.8,-20,9]];k.solid(a,-9,2.6);k.solid(a,2.6,6.4);for(const f of facesOf(a))if(f.long>1.5&&f.n[1]<.4){framed(f,2.6,6.2);dress(f.part(0,f.long,.1),[[3.7,mids(f,Math.max(1,Math.round(f.long/2))),win(1.4)]])}roof(a,6.4,q,nearest(a,q));m.chimney(-28.4,-18.4,20,7.6,10.4,{l:.9,w:.7,flues:0,hat:false,ink:'#7c776f',box:1})
    const b=turned([[-26.8,-21.8],[-28.1,-25.7],[-25.7,-25.8],[-23.4,-22.6]]),c=[[-26.3,-24,4.8]];k.solid(b,-5,3.2);for(const f of facesOf(b))if(Math.abs(f.n[0])>.6)framed(f,.4,3.1);roof(b,3.2,c,b.map(()=>0))
  })
  k.using(story(['Ruin of the Five-cornered Tower','Ruine des Fünfeckturms'],['The oldest keep followed the shape of the rock with five corners. It fell in 1880.','Der älteste Bergfried folgte mit fünf Ecken der Form des Felsens. Er stürzte 1880 ein.']),()=>{
    const p=[[-26.4,-31.6,14],[-22.6,-33.6,14.4],[-18.6,-32.8,14],[-17.4,-29.4,12],[-18.8,-26.4,10.6],[-22.4,-25.2,8.4],[-25.8,-26.6,9.6],[-26.4,-31.6,14]].reverse();k.solid(turned(p.slice(1).map(q=>[q[0],q[1]])),-6,7.4);ruin(p,{thick:2,rough:1.2,foot:6});loose('#5d6f42',LEAVES,()=>{for(let i=0;i<8;i++)k.cone(-22+Math.sin(i*2)*2.2,-29+Math.cos(i*2)*2,.8,1,7.3,8.2,6)})
    // The round roof of the garden hall around its foot.
    const O=[-21.6,-28.4],at=(a,r)=>[O[0]+Math.sin(a/57.2958)*r,O[1]-Math.cos(a/57.2958)*r],A=Array.from({length:14},(_,i)=>62+i*11);k.using({ink:'#7a7d7d',kind:SLATE},()=>{for(let i=1;i<A.length;i++)R.up([P(at(A[i-1],8.4),2.5),P(at(A[i],8.4),2.5),P(at(A[i],3.6),5.2),P(at(A[i-1],3.6),5.2)])});loose('#7a7d7d',PLAIN,()=>{for(let i=1;i<A.length;i++)k.beam(P(at(A[i-1],8.4),2.4),P(at(A[i],8.4),2.4),.12,.2)});loose('#2b2d30',PLAIN,()=>{for(const a of A)k.beam(P(at(a,7.8),-1.4),P(at(a,7.8),2.5),.16);for(let i=1;i<A.length;i++)k.beam(P(at(A[i-1],7.8),-.4),P(at(A[i],7.8),-.4),.08,.9)})
  })
  k.using(story(['Northern palace','Nördlicher Palas'],['The tall house at the northern end stood as a ruin until 1951. A round stair turret joins it to the lower house.','Das hohe Haus am Nordende stand bis 1951 als Ruine. Ein runder Treppenturm verbindet es mit dem niedrigeren Bau.']),()=>{
    k.solid(NORTH,-9,14.4);const [nw,ne,se,sw]=[[-28.1,-47],[-20,-50.9],[-20,-39.5],[-28,-39.2]],ra=[-24.1,-48.6],rb=[-24,-39.6];m.saddle([-28,-46.4],[-20,-50.2],[-27.95,-39.8],[-20,-40],ra,rb,14.4,18.7,{kind:SLATE,ink:'#5c6266',over:.25,seams:0});const n=face(ne,nw),s=face(sw,se),w=face(nw,sw),e=face(se,ne);for(const f of [n,s])m.gable(f,14.2,19.2,{thick:.7,cope:STONE});for(const f of [n,s])for(const u of [.6,f.long-.6])block(f,u-.6,u+.6,14.2,15.7,.03,-.8)
    dress(n,[[14.8,[4.5],win(1.2,{w:.7})],[10.6,[4.5],twin(1.4)],[6.6,[4.5],twin(1.7)],[2.4,[4.5],twin(1.5)]]);dress(w,[[11.4,[1.8,4.4],win(1.2)],[7.4,[1.8],win(1.4)],[3.4,[1.8,5.6],win(1.4)]]);dress(e,[[11.2,[3.6,8],twin(1.6,{w:.9})],[7,[3.6,8],twin(1.6,{w:.9})]]);dress(s,[[14.6,[4],win(1.2,{w:.7})]]);for(const f of [w,e])for(const u of mids(f,4))R.dormer(f,u,15.2,[14.4,18.7,4],{w:.6,h:.6,deep:1.3,ink:'#4f555a'});m.chimney(-23.6,-40.4,0,17,20.2,{l:1.3,w:.8,flues:0,hat:false,ink:STONE,box:1})
    k.solid(arc(-20,-37.4,1.85,0,360,16),-6,15.6);R.cap(-20,-37.4,1.85,15.6,20.8,{n:12,turn:0,lip:.25,knob:1});dress(towards(arc(-20,-37.4,1.86,22.5,382.5,8),45),[[12.6,[.7],slit(.4,.9)],[9,[.7],slit(.4,.9)]])
    k.solid(MID,-9,8);const t=[[-24.6,-37.4,14.6],[-25.6,-32,14.2]];roof(MID,8,t,nearest(MID,t),{over:.3});const g=face([-30.9,-38.6],[-29.9,-25.5]);dress(g,[[5.4,[2,6,7.6],win(1.4)],[1.4,[2,6,7.8],win(1.4)]]);for(const u of [2.6,6.4,10.2])R.dormer(g,u,9.6,[8,14.4,5],{w:.9,h:1.1,deep:1.8,ink:'#5b646c'});dress(face([-29.9,-25.5],[-25.7,-25.8]),[[5.4,[1.2],win(1.3)],[1.4,[1.2],win(1.3)]])
    k.solid(TERRACE,-13,4.6);loose('#8f8b83',PLAIN,()=>k.lid(TERRACE,4.7));k.parapet(TERRACE,4.6,{breast:.9,high:.02,merlon:3,gap:.01,thick:.4,loops:false});for(const f of facesOf(TERRACE))if(f.n[0]>.3||f.n[1]<-.6&&f.long>4){const c=Math.max(2,Math.round(f.long/2.3));dress(f,[[1.6,mids(f,c),win(1.8,{w:1.2,bars:[3,2,'#6b4a3a']})],[-1.8,mids(f,c),win(1.3,{w:1.1,bars:[3,2,'#6b4a3a']})]])}
    // A white summer house below.
    k.using({ink:'#f0ede4',kind:PLASTER,loose:true},()=>{const r=turned([[-12.4,-45],[-10.2,-47],[-6.6,-43.4],[-11,-39.6]]);k.solid(r,-15,-9);loose('#59626b',PLAIN,()=>k.lid(grow(r,.4),-8.7));k.solid(arc(-7.4,-43.6,1.5,22.5,382.5,8),-15,-8);R.cap(-7.4,-43.6,1.5,-8,-5.8,{lip:.3,knob:.8});dress(towards(arc(-7.4,-43.6,1.52,22.5,382.5,8),90),[[-11.4,[.57],slit(.4,1.4)]])})
  })

  /* ---- Lower houses and walls ---- */
  k.using(story(['House in the outer ward','Haus im Zwinger'],['A house with a slate roof stands on the outer wall of the west side.','Ein Haus mit Schieferdach steht auf der äußeren Mauer der Westseite.']),()=>{
    const r=turned([[-44,.9],[-40.6,-2.5],[-32.2,7.6],[-36.2,11.2]]),[a,b]=[[-42.3,-.8],[-34.2,9.4]];k.solid(r,-22,-10.2);m.saddle([-44,.9],[-40.6,-2.5],[-36.2,11.2],[-32.2,7.6],a,b,-10.2,-7.3,{kind:SLATE,ink:'#66717b',over:.4,seams:0});for(const f of [face([-40.6,-2.5],[-44,.9]),face([-36.2,11.2],[-32.2,7.6])])m.gable(f,-10.3,-7.5,{thick:.4,cope:STONE});const w=face([-44,.9],[-36.2,11.2]);framed(w,-12.6,-10.3,{u0:3,u1:10});dress(w.part(0,w.long,.1),[[-12,[4.6,6.4,8.4],win(1.1)]]);dress(w,[[-15.6,[2,6,10.4],win(1.2)]])
  })
  k.using(story(['Outer walls','Äußere Mauern'],['Walls hold the narrow terraces around the rock. The outer ward is first named in 1345.','Mauern halten die schmalen Terrassen um den Felsen. Der Zwinger wird 1345 zuerst genannt.']),()=>{
    const wall=(path,more)=>R.rampart(path.map(([x,z,h=.8])=>[x,z,ground(x,z)+h]),ground,{ink:DARKER,thick:.6,sunk:3,...more})
    R.rampart([[-13.4,-35.2,1.2],[-11.4,-29.4,1],[-9.6,-25,1],[-5,-19.6,1],[1,-15.4,1.2],[2,-12.6,1.2]],ground,{ink:STONE,thick:.6,sunk:3})
    wall([[-33.6,-21.8],[-35.6,-31],[-34.8,-41],[-32.4,-51],[-30,-56.6]],{ink:STONE});wall([[-32.4,8.4,1],[-29,15,1],[-22,19.4,1],[-14.4,27.4,1]]);wall([[-20,37],[-10,42.6],[4,45.6],[18,46.6],[27,47.6]]);wall([[46,-3],[45.6,6],[42.4,16],[36.4,23.6]]);wall([[24.6,-17.4],[27,-21.4],[31,-22.8],[35.4,-20.6],[37,-16],[35,-11.6],[31,-9.6]],{ink:STONE});wall([[14.6,-9.6],[17.6,-14]])
    ruin([[-29.8,-59,-2.4],[-24.8,-61.6,-2],[-21.4,-59.2,-3]],{thick:.9,rough:.8});ruin([[-21.4,-59.2,-3],[-23.6,-55.8,-4]],{thick:.9,rough:.8})
    loose('#59626b',PLAIN,()=>{const y=ground(42.6,-1);k.solid(rect(frame(42.6,-1,5),4.6,3.6),y+2.2,y+2.4)});loose('#3a3532',PLAIN,()=>{for(const [x,z] of rect(frame(42.6,-1,5),4.2,3.2)){const y=ground(42.6,-1);k.beam([x,y-.5,z],[x,y+2.3,z],.14)}})
  })
}
const skip=[[-24.7,-19.1],[-26.2,-23.8],[-17.4,-35.7],[-23.9,-43.5],[-20.9,-27.6],[-28.2,-28.1],[-24.3,-36.3],[-17.0,4.2],[-10.1,27.9],[27.0,5.5],[-37.6,4.9],[24.3,11.1],[-24.9,-58.9],[4.3,28.1],[24.8,38.3],[-25.3,-7.4],[-19.5,-2.8],[-30.3,-14.5],[23.7,-4.4],[-30.7,-19.0],[-9.5,-42.2],[-8.2,-45.8],[23.9,0.7],[-12.5,9.5],[-4.4,8.1],[4.1,10.9],[5.1,10.4],[20.9,22.5],[7.6,-10.3],[0.9,2.2],[15.2,11.7],[15.7,12.1]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-130.1},{
  id:'schoenburg',name:['Schönburg, Oberwesel','Schönburg, Oberwesel'],place:['Germany','Deutschland'],spot:[7.7323,50.10115],zero:200,survey:100,office:'rp',park:80,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:FRAME,roof:['#6d7780',SLATE],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>x>-46&&x<40&&z>-62&&z<44,mini:{view:[[-4,8,-4],75,18,150],foot:-22},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#80776b',uTree:'#465a30',uPath:'#a99e88',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground)),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Towers, houses, roofs, windows and the shield wall are drawn by hand after photographs from the air on both sides and from the court, to about half a metre. The houses around the inner court are simplified, the lawn north of the castle and the rooms are not shown.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Türme, Häuser, Dächer, Fenster und die Schildmauer sind von Hand nach Fotografien aus der Luft von beiden Seiten und aus dem Hof gezeichnet, auf etwa einen halben Meter genau. Die Häuser am inneren Hof sind vereinfacht, die Wiese nördlich der Burg und die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Rebuilt from 1885 for T. J. Oakley Rhinelander and from 1951 for the town of Oberwesel. A hotel and a tower museum use it.','Ab 1885 für T. J. Oakley Rhinelander und ab 1951 für die Stadt Oberwesel wieder aufgebaut. Heute Hotel und Turmmuseum.']]],
  home:[[-4,8,-4],78,16,130],
  sights:[[['From the Rhine','Vom Rhein'],[-2,8,-4],80,3,150],[['Red palace','Roter Palas'],[24,8,8],85,8,55],[['High Mantle','Hoher Mantel'],[10,2,30],200,12,70],[['Inside the shield wall','Innenseite der Schildmauer'],[6,0,31],345,14,17],[['Gate Tower and long house','Torturm und Langer Bau'],[-20,6,0],250,10,75],[['Northern palace','Nördlicher Palas'],[-22,6,-38],300,12,60],[['Chapel and court','Kapelle und Hof'],[6,8,-10],345,14,42],[['From above','Von oben'],[-4,4,-4],255,48,130]],
  story:[['The Schönburg is first named in 1149. In 1166 Emperor Frederick Barbarossa exchanged it with the archbishop of Magdeburg. In the 14th century three lines of the counts of Schönburg lived here side by side, each third with its own keep and houses.','Die Schönburg wird 1149 zuerst genannt. 1166 tauschte Kaiser Friedrich Barbarossa sie mit dem Erzbischof von Magdeburg. Im 14. Jahrhundert wohnten hier drei Linien der Grafen von Schönburg nebeneinander, jedes Drittel mit eigenem Bergfried und eigenen Häusern.'],
    ['French troops destroyed it in 1689. It stayed a ruin until T. J. Oakley Rhinelander of New York bought it in 1885 and rebuilt the southern part. Since 1950 it belongs to the town of Oberwesel, which rebuilt the northern third.','Französische Truppen zerstörten sie 1689. Sie blieb Ruine, bis T. J. Oakley Rhinelander aus New York sie 1885 kaufte und den südlichen Teil wieder aufbaute. Seit 1950 gehört sie der Stadt Oberwesel, die das nördliche Drittel wieder aufbauen ließ.']],
  sources:[['Burgenwelt: Schönburg','https://www.burgenwelt.org/deutschland/schoenburg/burgenwelt-schoenburg-deutschland.pdf']]
})
