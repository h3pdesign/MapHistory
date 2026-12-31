import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,DARK,GLASS,IRON,LEAVES,PLAIN,PLASTER,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs; outlines, eaves, ridges and tower after the 3D survey and the surface model of Baden-Württemberg.
// a to the right of the axis, v along it from the garden (small) to the town, 0 at the front of the main house. Heights are metres over 115 m above the sea.
const YELLOW='#efc968',TRIM='#ebe6d8',COPPER='#93b8a8',SLATES='#5d636c',GOLD='#d3a63c',STONE='#d9d2c2',BRICK='#b98476',SAND='#d8c6a8',GRAVEL='#cbc0b2',LAWN='#5f7f3a',BOX='#3f5b2c'
const C=.99738,S=.07237,L=(a,v)=>[(a-.35)*C-(v-70)*S,(a-.35)*S+(v-70)*C],own=(x,z)=>[x*C+z*S+.35,-x*S+z*C+70],R2=Math.SQRT1_2
/** A ground plan of its own: M gives the place on the map. W: a face that looks n, s, e or w, from a to b, at c on the other axis; of: its metres for a place. */
const plan=M=>{
  const at=(u,v,y)=>{const [x,z]=M(u,v);return [x,y,z]},box=(a,b,c,d)=>[M(a,c),M(b,c),M(b,d),M(a,d)]
  const W=(d,a,b,c)=>{const f=d==='n'?F(M(b,c),M(a,c)):d==='s'?F(M(a,c),M(b,c)):d==='e'?F(M(c,b),M(c,a)):F(M(c,a),M(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
  return {M,at,box,W}
}
const main=plan(L),{at,box,W}=main,even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)
const oval=(a,v,r,t=r,n=48)=>Array.from({length:n},(_,i)=>[a+Math.cos(i/n*6.2832)*r,v+Math.sin(i/n*6.2832)*t])
/** The wings run askew by 45 degrees: p along them away from the main house, t from the axis outwards; right (1) and left (-1). */
const wing=s=>{const P=plan((p,q)=>s>0?L((p-q)*R2,(p+q)*R2):L((-p-q)*R2,(p-q)*R2)),court=s>0?'s':'n',back=s>0?'n':'s',q=t=>-s*t
  return {...P,side:(d,a,b,t)=>P.W(d==='court'?court:back,a,b,q(t)),end:(d,t0,t1,p)=>P.W(d,Math.min(q(t0),q(t1)),Math.max(q(t0),q(t1)),p),pt:(p,t,y)=>P.at(p,q(t),y),box:(a,b,t0,t1)=>P.box(a,b,Math.min(q(t0),q(t1)),Math.max(q(t0),q(t1))),q}}
const drawn=(a,v)=>Math.abs(a)<63&&v>-62&&v<10||Math.abs(a)<140&&v>-8&&v<48&&Math.abs(a)-v>18&&Math.abs(a)+v<152||Math.abs(a)<22&&v>85&&v<108

function more(k,ground,p,data){
  const near=data.around,clear=(a,v)=>Math.abs(a)<37&&v>-66&&v<300||Math.abs(a)<70&&v>126&&v<285||v>-20&&v<104&&Math.abs(a)-v<25&&Math.abs(a)+v<152||drawn(a,v)||Math.abs(a)<50&&v>-50&&v<0
  near.trees=near.trees.filter(([x,z])=>!clear(...own(x,z)));near.areas=near.areas.filter(([n,[r]])=>n>9?!r.some(q=>drawn(...own(...q))):!r.some(q=>clear(...own(...q))))
  // Dry grass looks like gravel from above: only the ways stay behind the tower.
  if(near.paved)for(let i=0;i<PAVED*PAVED;i++){const [a,v]=own((i%PAVED+.5)/PAVED*SIDE-SIDE/2,(Math.floor(i/PAVED)+.5)/PAVED*SIDE-SIDE/2);if(v<-62&&v>-240&&Math.abs(a)<100)near.paved[i]=Math.abs(Math.hypot(a,v+66)-49)<1.8&&v<-86||Math.abs(a-49-(-90-v)*.74)<1.6&&v<-88||Math.abs(a+49+(-88-v)*.08)<1.6&&v<-86||v>-66?1:0}
  pave(data,box(-37,37,103,300));for(const s of [1,-1])pave(data,[L(s*37,125),L(s*70,125),L(s*70,285),L(s*37,285)])
  const m=carpenter(k,{stone:TRIM,trim:TRIM,roof:SLATES}),{loose,block,arch,figure,vase}=m
  const {u,item,wall,roof:cover,some,gothic}=scrollwork(k,m,ground,{wall:YELLOW,trim:TRIM,slate:SLATES,pale:[TRIM]})
  const roof=(list,ink=SLATES)=>cover(list,ink),plain=(ink,draw)=>loose(ink,PLAIN,draw),both=draw=>{draw(1);draw(-1)}
  const bands=(f,list,a=0,b=f.long)=>{for(const [y0,y1,o,ink=TRIM] of list)plain(ink,()=>block(f,a-o,b+o,y0,y1,o))}
  /** Windows [place, sill, width, height]: white frames with bars, ears of stucco over the tall ones. */
  const win=(f,list,{head=true}={})=>{
    plain('#f1ede2',()=>{for(const [c,y,w,h] of list){block(f,c-.045,c+.045,y,y+h,-.16,-.25);if(h>2)block(f,c-w/2,c+w/2,y+h*.68,y+h*.68+.08,-.16,-.25);block(f,c-w/2-.22,c+w/2+.22,y-.2,y-.06,.16);if(head&&h>2)block(f,c-w/2-.26,c+w/2+.26,y+h+.2,y+h+.34,.2)}})
    return some(f,list,{bars:[2,4],ink:TRIM,frame:.17,deep:.28})}
  const arched=(f,list)=>{plain('#f1ede2',()=>{for(const [c,y,w,h] of list){block(f,c-.045,c+.045,y,y+h-.3,-.16,-.25);for(const e of [.4,.72])block(f,c-w/2,c+w/2,y+h*e,y+h*e+.07,-.16,-.25);k.polygon([spot(f,c-.18,.24,y+h+.05),spot(f,c+.18,.24,y+h+.05),spot(f,c+.26,.3,y+h+.5),spot(f,c-.26,.3,y+h+.5)])}});return list.flatMap(([c,y,w,h])=>gothic(f,c,y,w,h,{kind:'round',ink:TRIM,rim:.18}))}
  const lisene=(f,cs,y0,y1,w=.7)=>plain('#f3d993',()=>{for(const c of cs)block(f,c-w/2,c+w/2,y0,y1,.1)})
  /** A dormer with a round head, white in front, slate behind; back: metres behind the wall. */
  const dormer=(f,c,y,back,w=1.05,h=1.6,deep=1.2,front='#dfe0da')=>{const g=f.part(0,f.long,-back),e=5,q=(i,o)=>{const t=Math.PI*(1-i/e);return spot(g,c+Math.cos(t)*(w/2+.12),o,y+h-w*.32+Math.sin(t)*w*.42)}
    plain(front,()=>{k.polygon([spot(g,c-w/2-.12,.04,y),spot(g,c+w/2+.12,.04,y),...Array.from({length:e+1},(_,i)=>q(e-i,.04))]);block(g,c-w/2-.2,c+w/2+.2,y-.1,y+.02,.14)})
    loose('#3b444b',GLASS,()=>k.quad(spot(g,c-w*.33,.07,y+.16),spot(g,c+w*.33,.07,y+.16),spot(g,c+w*.33,.07,y+h*.86),spot(g,c-w*.33,.07,y+h*.86)));plain('#f1ede2',()=>{block(g,c-.03,c+.03,y+.16,y+h*.86,.1);block(g,c-w*.33,c+w*.33,y+h*.52,y+h*.52+.05,.1)})
    u({ink:SLATES,kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<e;i++){k.quad(q(i,.16),q(i+1,.16),q(i+1,-deep-.3),q(i,-deep-.3))}for(const s of [-1,1]){const a=spot(g,c+s*(w/2+.12),.04,y),b=spot(g,c+s*(w/2+.12),-deep,y),d=q(s<0?0:e,-deep),z=q(s<0?0:e,.04);s<0?k.quad(b,a,z,d):k.quad(a,b,d,z)}})}
  /** Balustrade on the attic with groups of statues at the places given. */
  const attic=(f,y,groups=[],a=0,b=f.long)=>{bands(f,[[y-1,y-.72,.14],[y-.72,y-.4,.05,'#f3d993'],[y-.4,y-.18,.3],[y-.18,y+.02,.5,COPPER]],a,b);m.balustrade(f,a+.2,b-.2,y,{h:1.05,every:3.2,step:.42,out:-.15,ink:TRIM})
    for(const c of groups){const [x,z]=f.at(c,-.15),t=f.turn??0;plain(TRIM,()=>block(f,c-.75,c+.75,y,y+1.25,.12,-.6));figure(x,y+1.25,z,1.75,{ink:TRIM,arm:true,turn:t,n:6});for(const s of [-1,1]){const [q,w]=f.at(c+s*.5,-.1);figure(q,y+1.2,w,.95,{ink:TRIM,n:5,turn:t+s*50})}}}
  const pine=(x,z,y,ink=GOLD)=>plain(ink,()=>{k.cone(x,z,.14,.1,y,y+.5,6);k.cone(x,z,.1,.36,y+.5,y+.75,8);k.cone(x,z,.36,.05,y+.75,y+1.5,8)})
  const LOW=11.2,LIP=14.2,rows=(f,us,{y=[[1.35,1.15,2.1],[6.2,1.2,3]],top=true,skip=()=>false}={})=>{wall(f,LOW,win(f,us.filter(c=>!skip(c)).flatMap(c=>y.map(([s,w,h])=>[c,s,w,h]))));bands(f,[[-.5,.75,.1,STONE],[4.75,5,.12],[LOW-.75,LOW-.5,.12],[LOW-.5,LOW-.2,.3],[LOW-.2,LOW+.03,.48,COPPER]]);if(top)us.forEach(c=>dormer(f,c,LOW+.45,.12))}
  /** The steep lower part of a roof over the wall f; l, r: how its ends turn, 1 round an outer corner, -1 into an inner one, or metres for foot and head. */
  const lip=(f,l=0,r=0)=>{const e=q=>q.length?q:[-.4*q,.95*q],[a,b]=e(l),[c,d]=e(r);roof([[spot(f,a,.4,LOW),spot(f,f.long-c,.4,LOW),spot(f,f.long-d,-.95,LIP),spot(f,b,-.95,LIP)]])}

  item(['Main house','Hauptbau'],['Margrave Karl Wilhelm founded palace and town together in 1715. From the middle of the 18th century Albrecht Friedrich von Keßlau rebuilt it after plans of Balthasar Neumann. A portico with a balcony stands before the doors.','Markgraf Karl Wilhelm gründete 1715 Schloss und Stadt zugleich. Ab der Mitte des 18. Jahrhunderts baute Albrecht Friedrich von Keßlau es nach Plänen Balthasar Neumanns um. Vor den Türen steht ein Vorbau mit Balkon.'],house)
  item(['Palace tower','Schlossturm'],['The foundation stone was laid here on 17 June 1715. Thirty-two avenues spread from it into town, park and forest. The tower first stood alone. Wilhelm Jeremias Müller joined it to the palace and gave it its dome of slate.','Hier wurde am 17. Juni 1715 der Grundstein gelegt. Von ihm gehen 32 Alleen in Stadt, Park und Wald aus. Zuerst stand der Turm frei. Wilhelm Jeremias Müller verband ihn mit dem Schloss und gab ihm die Haube aus Schiefer.'],tower)
  item(['Wings','Seitenflügel'],['The two wings follow the avenues of the fan. The eastern one was ready in about 1757, the western one in about 1774. Each ends in a pavilion with a white belfry.','Die beiden Flügel folgen den Alleen des Fächers. Der östliche war um 1757 fertig, der westliche um 1774. Jeder endet in einem Pavillon mit weißem Dachreiter.'],()=>both(side))
  item(['Side houses','Nebengebäude'],['The kitchen of the court lay in the west, its pharmacy and library in the east. Bridges with a gate link the houses to the wings.','Im Westen lag die Hofküche, im Osten lagen Hofapotheke und Bibliothek. Brücken mit einem Tor verbinden die Häuser mit den Flügeln.'],()=>both(cavalier))
  item(['Forecourt','Vorplatz'],['The baroque pleasure garden lay here once. Today two basins stand on an oval of sand, and small guard houses with columns frame the way out to the town.','Hier lag einst der barocke Lustgarten. Heute stehen zwei Brunnen auf einem Oval aus Sand, und kleine Wachhäuser mit Säulen rahmen den Weg zur Stadt.'],court)
  item(['Palace square','Schlossplatz'],['Lawns and rows of limes lead to the town. At the southern end stands Grand Duke Karl Friedrich by Ludwig Schwanthaler, unveiled in 1844. He holds the paper that ended serfdom in Baden.','Rasenflächen und Lindenreihen führen zur Stadt. Am südlichen Ende steht Großherzog Karl Friedrich, ein Werk Ludwig Schwanthalers, enthüllt 1844. Er hält die Urkunde, die in Baden die Leibeigenschaft beendete.'],square)

  function house(){
    const E=14,three=[[1.35,1.15,2.1],[10.7,1.1,1.55]],foot=[[-.5,.75,.1,STONE],[4.75,5,.12]]
    // Front between the corner pavilions, five windows, a middle with a pediment, five windows.
    const f=W('s',-24.9,24.9,.3),c=f.long/2,out=[9.7,13,16.3,19.6,22.9],us=[...out.map(q=>c-q).reverse(),...out.map(q=>c+q)],five=[-6.1,-3.05,0,3.05,6.1].map(q=>c+q)
    const doors=[c-3.05,c,c+3.05];wall(f,E,[...win(f,[...us,five[0],five[4]].flatMap(q=>three.map(r=>[q,...r]))),...win(f,doors.map(q=>[q,10.7,1.1,1.55])),...arched(f,[...us,...five].map(q=>[q,6.1,1.2,3.2])),...doors.flatMap(q=>gothic(f,q,.3,1.6,3.6,{kind:'round',ink:TRIM,rim:.2}))])
    bands(f,foot);lisene(f,[.45,c-8,c+8,f.long-.45],.75,E-1);for(const s of [-1,1])attic(f,E,s<0?[.8,4.9,8.2,11.5,15.6]:[34.2,38.3,41.6,44.9,49],s<0?0:c+8.4,s<0?c-8.4:f.long)
    // Garlands of stucco between main and top floor of the middle.
    plain(TRIM,()=>{for(const q of [...five,...us]){k.beam(spot(f,q-.5,.1,10.25),spot(f,q,.13,10.05),.09,.12);k.beam(spot(f,q,.13,10.05),spot(f,q+.5,.1,10.25),.09,.12)}})
    bands(f,[[E-1,E-.72,.14],[E-.72,E-.4,.05,'#f3d993'],[E-.4,E-.18,.34],[E-.18,E+.04,.55,COPPER]],c-8.1,c+8.1);u({ink:TRIM,kind:PLASTER},()=>k.polygon([spot(f,c-7.9,.12,E),spot(f,c+7.9,.12,E),spot(f,c,.12,18.1)]));plain(COPPER,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*8.6,.25,E+.05),spot(f,c,.25,18.4),.95,.32)})
    // Arms in the pediment: two shields under a crown between branches.
    plain('#d8d0bd',()=>{for(const s of [-1,1]){m.oval(f,c+s*.65,15.6,.55,.75,{ink:'#d8d0bd'});for(let i=0;i<4;i++)k.beam(spot(f,c+s*(1.5+i*.95),.25,15-i*.08),spot(f,c+s*(2.2+i*.95),.25,15.4-i*.18),.35,.18)}block(f,c-.6,c+.6,16.5,16.8,.35);for(let i=0;i<5;i++)block(f,c-.56+i*.24,c-.42+i*.24,16.8,17.1,.33)})
    roof([1,-1].map(s=>[spot(f,c+s*8.7,.3,E+.15),spot(f,c,.3,18.6),spot(f,c,-7.2,18.6),spot(f,c+s*8.7,-.6,E+.15)]))
    // Roof of the main house: a long slope in front, a steep lip behind.
    roof([[at(-34,.1,E+.3),at(34,.1,E+.3),at(36.7,-7,19.4),at(-36.7,-7,19.4)],[at(36.7,-13.35,LIP),at(-36.7,-13.35,LIP),at(-36.7,-7,19.4),at(36.7,-7,19.4)]]);plain('#8b9298',()=>k.beam(at(-36,-7,19.42),at(36,-7,19.42),.2,.16))
    for(const q of [-22.3,-15.8,-9.6,9.6,15.8,22.3])dormer(f,c+q,16,2.2,.9,1.1,1.3);for(const s of [-1,1]){const [a,b]=s<0?[-31.4,-8.6]:[8.6,31.4],g=W('n',a,b,-14.3),l=even(0,g.long,7);rows(g,l);lip(g,-1,-1);[1,3,5].forEach(i=>dormer(g,l[i],15.2,2.1,.85,1.05,1.2))}
    portico(f,c)
    both(s=>{
      const X=(a,b)=>s>0?[a,b]:[-b,-a],e=s>0?'e':'w',w=s>0?'w':'e',A=q=>s*q
      // Front pavilion of three floors.
      const fr=W('s',...X(24.9,31.9),7.25),si=W(w,.3,7.25,A(24.9));for(const [g,l] of [[fr,[fr.long/2-1.65,fr.long/2+1.65]],[si,[2,5]]]){wall(g,E,[...win(g,l.flatMap(q=>three.map(r=>[q,...r]))),...arched(g,l.map(q=>[q,6.1,1.2,3.2]))]);bands(g,foot);lisene(g,[.4,g.long-.4],.75,E-1);attic(g,E,[.8,g.long-.8])}
      const rs=(q,v,y)=>at(A(q),v,y),n=[33.7,-5.2,19.6],up=l=>roof([l]);up([rs(25,7,E+.3),rs(33.4,7,E+.3),rs(...n)]);up([rs(25,.2,E+.3),rs(25,7,E+.3),rs(...n)]);up([rs(33.4,7,E+.3),rs(36.8,.8,17.5),rs(...n)]);up([rs(25,.2,E+.3),rs(28,-7,19.4),rs(...n)]);dormer(fr,fr.long/2,16.1,2.6,.9,1.1,1.3)
      {const [x,z]=L(A(33.7),-5.6);u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>k.sweep([[2.2,18.9],[1.9,19.5],[1.2,19.9],[.9,20.5],[.2,20.7]].map(([r,y])=>arc(x,z,r,49,409,4).map(([a,b])=>[a,y,b]))));pine(x,z,20.6)}
      // Behind it: the part that turns into the wing, and the rear pavilion with a bay of three sides.
      const turn=(g,l,r)=>s>0?lip(g,l,r):lip(g,r,l),co=W(e,-13.5,-2.9,A(43.55)),l=even(0,co.long,3);rows(co,l);turn(co,-.414,-1)
      for(const [g,us,l,r] of [[W(e,-22.5,-13.5,A(47.9)),[2.6,6.4],1,1],[W(w,-22.5,-14.3,A(31.4)),[2.4,5.6],1,-1],[W('s',...X(43.55,47.9),-13.5),[2.2],-1,1]]){rows(g,us);turn(g,l,r)}
      const bn=(p,q)=>{const g=s>0?F(L(A(q[0]),q[1]),L(A(p[0]),p[1])):F(L(A(p[0]),p[1]),L(A(q[0]),q[1]));return g};for(const [p,q,l,r] of [[[31.4,-22.5],[35.8,-22.5],-.468,1],[[35.8,-22.5],[37.8,-24.9],.468,-.468],[[37.8,-24.9],[41.6,-24.9],.468,.468],[[41.6,-24.9],[43.6,-22.5],-.468,.468],[[43.6,-22.5],[47.9,-22.5],1,-.468]]){const g=bn(p,q);rows(g,[g.long/2]);turn(g,l,r)}
      const r4=q=>rs(...q),B=[[32.35,-21.55],[36.2,-21.55],[38.2,-23.95],[41.2,-23.95],[43.2,-21.55],[46.95,-21.55],[46.95,-14.45],[32.35,-14.45]].map(q=>[...q,LIP]),t0=[36.6,-18,18.2],t1=[42.4,-18,18.2];for(const t of [[B[0],B[1],t0],[B[1],B[2],[39.7,-19.5,17.2],t0],[B[2],B[3],[39.7,-19.5,17.2]],[B[3],B[4],t1,[39.7,-19.5,17.2]],[B[4],B[5],t1],[B[5],B[6],t1],[B[6],B[7],t0,t1],[B[7],B[0],t0],[t0,[39.7,-19.5,17.2],t1]])roof([t.map(r4)])
      roof([[rs(42.6,-14.4,LIP),rs(42.6,-2.5,LIP),rs(36.7,.64,19.4),rs(36.7,-14.4,19.4)],[rs(32.35,-14.4,LIP),rs(32.35,-7,LIP),rs(36.7,-7,19.4),rs(36.7,-14.4,19.4)],[rs(32.35,-14.4,LIP),rs(36.7,-19,18.2),rs(36.7,-14.4,19.4)],[rs(42.6,-14.4,LIP),rs(36.7,-19,18.2),rs(36.7,-14.4,19.4)],[rs(36.7,.64,19.4),rs(36.7,-7,19.4),rs(...n)],[rs(36.7,.64,19.4),rs(36.8,.8,17.5),rs(...n)]]);plain('#8b9298',()=>k.beam(rs(36.7,-14.4,19.42),rs(36.7,.6,19.42),.2,.16));
      // Rear block and passage to the tower.
      const ce=W(e,-25,-14.3,A(8.6));rows(ce,even(0,ce.long,3));turn(ce,-1,1);const pa=W(e,-49.4,-25,A(5.15)),pl=even(1.2,pa.long,7);rows(pa,pl);turn(pa,-1,0);[1,3,5].forEach(i=>dormer(pa,pl[i],15,1.9,.85,1.05,1.2));const no=W('n',...X(5.15,8.6),-25);rows(no,[]);turn(no,1,-1)
      roof([[rs(7.65,-24.05,LIP),rs(7.65,-13.3,LIP),rs(0,-7.4,18.9),rs(0,-19,18.9)],[rs(4.2,-49,LIP),rs(4.2,-24,LIP),rs(0,-24,17.4),rs(0,-49,17.4)]])
    })
    roof([[at(-7.65,-24.05,LIP),at(7.65,-24.05,LIP),at(0,-19,18.9)]]);u({ink:SLATES,kind:PLAIN,loose:'roof'},()=>{for(const b of [[-42.5,42.5,-13.4,-.2],[-7.6,7.6,-24,-13],[-4.2,4.2,-49,-24],[32.4,46.9,-21.5,-14.5],[-46.9,-32.4,-21.5,-14.5]])k.lid(box(...b),LIP-.04)})
    // Terrace walls behind, with vases.
    both(s=>{const l=[[44,-25],[44,-40],[38,-45.5],[13,-45.8],[10,-48.4],...[0,1,2,3,4,5].map(i=>[Math.cos((-20+i*22)/57.3)*10.6,-54.5-Math.sin((-20+i*22)/57.3)*10.6]).slice(1)];for(let i=1;i<l.length;i++){const f=F(L(s*l[i-1][0],l[i-1][1]),L(s*l[i][0],l[i][1]));plain('#c4917f',()=>block(f,0,f.long,-.3,1,.2,-.2));plain(STONE,()=>{block(f,-.1,f.long+.1,1,1.16,.3,-.3);block(f,-.32,.32,-.3,1.35,.32,-.32)});const [x,z]=f.at(0,0);if(i%2)vase(x,1.35,z,.8,{ink:STONE,n:6})}})
  }
  function portico(f,c){
    const g=f.part(c-4.9,c+4.9,4);plain(STONE,()=>{block(f,c-5.4,c+5.4,-.3,.42,4.6);block(f,c-5.9,c+5.9,-.3,.2,5.2)})
    plain(TRIM,()=>{for(const q of [.55,3.45,6.35,9.25])for(const o of [-.4,-2.4]){const [x,z]=g.at(q,o);k.column(x,z,.27,.42,5.75,{n:9});k.solid(arc(x,z,.5,49,409,4),.42,.75);k.solid(arc(x,z,.48,49,409,4),5.5,5.8)}block(g,0,g.long,5.8,6.3,.05,-3.9);block(g,-.2,g.long+.2,6.3,6.5,.3,-3.9)})
    plain('#e0a93a',()=>{block(g,0,g.long,6.5,6.62,.12,-.1);block(g,0,g.long,7.35,7.47,.12,-.1);for(let i=0;i<=30;i++){const x=g.long*i/30;block(g,x-.04,x+.04,6.6,7.4,.05,-.03)}for(const e of [0,g.long])for(const y of [6.52,7.36])k.beam(spot(g,e,0,y),spot(g,e,-3.9,y),.12,.12);for(let i=1;i<12;i++)for(const e of [0,g.long])k.beam(spot(g,e,-i*.33,6.55),spot(g,e,-i*.33,7.4),.07,.07)});plain('#8d6b5b',()=>k.quad(spot(g,.1,-.1,6.53),spot(g,g.long-.1,-.1,6.53),spot(g,g.long-.1,-4,6.53),spot(g,.1,-4,6.53)));
    // Two sentry boxes with white domes.
    for(const q of [-7.9,7.6]){const [x,z]=L(q,6.6),s=n=>arc(x,z,n,49,409,4);u({ink:YELLOW,kind:PLASTER,loose:true},()=>k.solid(s(1.1),0,3.1));plain(TRIM,()=>{k.solid(s(1.25),0,.4);k.solid(s(1.3),3.1,3.4);k.cone(x,z,.95,.85,3.4,3.8,12);k.cone(x,z,.85,.5,3.8,4.3,12);k.cone(x,z,.5,.1,4.3,4.55,12)});loose('#3a322c',DARK,()=>{const f=W('s',q-.4,q+.4,6.6),a=spot(f,0,.82,.4),b=spot(f,.8,.82,.4);k.quad(a,b,[b[0],2.5,b[2]],[a[0],2.5,a[2]])})}
  }
  function tower(){
    const [x,z]=L(0,-53.8),turn=4.15+22.5,ring=(r,n=8)=>arc(x,z,r,turn,turn+360,n),r8=5.35/Math.cos(Math.PI/8),D=ring(r8),E=28.7,rim=(r,a,b,ink=TRIM)=>plain(ink,()=>k.solid(ring(r/Math.cos(Math.PI/8)),a,b)),Rg=(r,y,n=8)=>ring(n===8?r/Math.cos(Math.PI/8):r,n).map(([a,b])=>[a,y,b])
    D.forEach((q,i)=>{const f=F(D[(i+1)%8],q),c=f.long/2;const [a,v]=own(...f.at(c)),south=v>-50&&Math.abs(a)<3
      const l=[[1.4,1.15,2.3],[5.5,1.15,2.5],[9.2,1.05,1.3],[12,1.15,2.5],[15.9,1.15,2.5],[19.9,1.05,1.3]].filter(([y])=>!south||y>17);wall(f,E,[...win(f,l.map(([y,w,h])=>[c,y,w,h])),...arched(f,[[c,24.6,1.4,2.7]])])
      lisene(f,[.35,f.long-.35],.8,22.4,.55);if(south)return;plain(TRIM,()=>{for(const y of [8.05,18.45]){k.beam(spot(f,c-.95,.22,y),spot(f,c,.22,y+.42),.14,.2);k.beam(spot(f,c,.22,y+.42),spot(f,c+.95,.22,y),.14,.2)}})})
    rim(5.5,-.4,.8,STONE);rim(5.5,4.7,4.95);rim(5.45,11.1,11.35);rim(5.55,22.4,22.65);rim(5.85,23,23.3);rim(6,23.3,23.5,'#c9b37e');rim(5.6,27.7,27.95);rim(5.85,28.35,28.6);rim(6.1,28.6,28.85,COPPER)
    plain(TRIM,()=>D.forEach((q,i)=>{const f=F(D[(i+1)%8],q);for(let j=0;j<5;j++){const c=f.long*(j+.5)/5;block(f,c-.14,c+.14,22.65,23,.36)}}))
    u({ink:'#474e59',kind:SLATE,loose:'roof'},()=>k.sweep([[6,28.8],[5.9,29.6],[5.85,30.6],[5.7,31.8],[5.35,33.2],[4.75,34.8],[3.9,36.4],[3,37.7]].map(q=>Rg(...q))))
    // Clocks in white frames on the slanting sides.
    D.forEach((q,i)=>{const f=F(D[(i+1)%8],q),[a,v]=own(...f.at(f.long/2)),slant=Math.abs(a)>2&&Math.abs(v+53.8)>2;if(!slant)return;const c=f.long/2,o=.85,y=31.7,P=(s,g,d)=>spot(f,c+Math.sin(g)*s,d,y+Math.cos(g)*s)
      plain('#e9e6dc',()=>{block(f,c-1,c+1,29.9,31.4,o,-1.2);k.polygon(Array.from({length:14},(_,j)=>P(1.25,-j*.4488,o)));arch(f,c,y,y,1.3,.24,o+.12,14,0,360);block(f,c-1.35,c+1.35,29.7,29.95,o+.15,-.5);for(const s of [-1,1])k.beam(spot(f,c+s*1.2,o,32.6),spot(f,c,o,33.5),.2,.24)});plain('#f6f3ea',()=>k.polygon(Array.from({length:16},(_,j)=>P(1.02,-j*.3927,o+.05))));plain('#3a3a3c',()=>{for(let j=0;j<12;j++)k.beam(P(.72,j*.5236,o+.08),P(.95,j*.5236,o+.08),.09,.04);k.beam(P(-.1,.9,o+.1),P(.55,.9,o+.1),.1,.04);k.beam(P(-.1,2.9,o+.1),P(.82,2.9,o+.1),.07,.04)});u({ink:SLATES,kind:PLAIN,loose:'roof'},()=>{for(const s of [-1,1]){const w=[spot(f,c+s*1.4,o,32.7),spot(f,c,o,33.65),spot(f,c,-1.8,34),spot(f,c+s*1.4,-1.4,33)];k.quad(...w);k.quad(...w.reverse())}})})
    // Gallery and lantern under a cap of copper.
    rim(3.2,37.6,37.85,COPPER);rim(3.45,37.85,38.1,COPPER);loose('#6f8f86',IRON,()=>{const e=Rg(3.3,0);e.forEach((q,i)=>{const w=e[(i+1)%8];for(const y of [38.6,39.15])k.beam([q[0],y,q[2]],[w[0],y,w[2]],.07);for(let j=0;j<5;j++){const t=j/5,a=q[0]+(w[0]-q[0])*t,b=q[2]+(w[2]-q[2])*t;k.beam([a,38.1,b],[a,39.15,b],.05)}})})
    const T=ring(1.95/Math.cos(Math.PI/8));T.forEach((q,i)=>{const f=F(T[(i+1)%8],q);wall(f,43.4,gothic(f,f.long/2,39,.95,3,{kind:'round',ink:TRIM,rim:.12}),{y0:37.5});plain(TRIM,()=>{block(f,-.05,.2,38.1,43,.1);block(f,f.long-.2,f.long+.05,38.1,43,.1)})});rim(2.05,42.8,43);rim(2.35,43.2,43.45)
    u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>k.sweep([[2.6,43.4],[2.45,43.7],[2,44.3],[1.75,44.8],[1.2,45.3],[.5,45.6],[.18,46.2]].map(q=>Rg(...q))));plain(GOLD,()=>{k.cone(x,z,.12,.45,46.1,46.5,10);k.cone(x,z,.45,.12,46.5,46.9,10)});plain('#e8e6e0',()=>k.beam([x,46.8,z],[x,53.6,z],.11))
    for(const [ink,a,b] of [['#e2b732',52.2,53.4],['#c23b2d',51,52.2]])plain(ink,()=>{const d=[C*2.7,S*2.7-.5],w=[[x+.05,a,z],[x+d[0],a-.35,z+d[1]],[x+d[0],b-.35,z+d[1]],[x+.05,b,z]];k.quad(...w);k.quad(...w.reverse())})
  }
  /** One wing with its pavilion; s 1 east, -1 west. */
  function side(s){
    const G=wing(s),{side:sd,end,pt,q}=G,f=sd('court',28.4,73,18),n=16,us=even(.6,f.long,n);rows(f,us);lip(f,...s>0?[[-3,-3],[-1,-1]]:[[-1,-1],[-3,-3]]);lisene(f,[f.long/2+.3],.75,LOW-.8,.3)
    const b=sd('back',28.74,71.4,32.85),ub=even(0,b.long,15);rows(b,ub);lip(b,...s>0?[[-3,-3],-.414]:[-.414,[-3,-3]])
    roof([[pt(27,18.95,LIP),pt(74,18.95,LIP),pt(74,25.5,19.4),pt(26.4,25.5,19.4)],[pt(28.35,31.9,LIP),pt(74,31.9,LIP),pt(74,25.5,19.4),pt(26.4,25.5,19.4)]]);plain('#8b9298',()=>k.beam(pt(26.4,25.5,19.42),pt(75,25.5,19.42),.2,.16));for(let i=0;i<8;i++){dormer(f,us[i*2+1]-1.4,15.4,2.4,.85,1.05,1.2);if(i<7)dormer(b,ub[i*2+1],15.4,2.4,.85,1.05,1.2)}
    // Pavilion of three floors at the end.
    const E=14,three=[[1.35,1.1,2.1],[10.7,1.05,1.5]],foot=[[-.5,.75,.1,STONE],[4.75,5,.12]],face=(g,l,st,{narrow=false,door=false}={})=>{wall(g,E,[...win(g,l.flatMap(c=>three.filter((_,i)=>!(door&&!i)).map(([y,w,h])=>[c,y,narrow?.85:w,h]))),...arched(g,l.map(c=>[c,door?5.2:6.1,narrow?.85:door?1.5:1.15,door?4:3.1])),...door?gothic(g,l[0],.3,1.5,3.2,{kind:'round',ink:TRIM,back:'door',rim:.2}):[]]);bands(g,foot);attic(g,E,st)}
    const co=sd('court',72.9,81.6,17.6);face(co,[1.8,4.3,7].map(c=>s>0?c:co.long-c),[.8,co.long-.8]);lisene(co,[.35,co.long-.35],.75,E-1);wall(end('w',17.6,19,72.9),E);const ba=sd('back',71.3,81.6,33.2);face(ba,[2.2,5.1,8.1],[.8,ba.long-.8])
    const e0=end('e',17.6,21.7,81.6),e1=end('e',29.6,33.2,81.6);for(const g of [e0,e1]){face(g,[g.long/2],[]);lisene(g,[.35,g.long-.35],.75,E-1)}
    const V=[[81.6,21.7],[84,23.4],[84,27.9],[81.6,29.6]].map(([a,t])=>G.M(a,q(t))),se=(i,j)=>s>0?F(V[i],V[j]):F(V[j],V[i]);[[0,1],[1,2],[2,3]].forEach(([i,j])=>{const g=se(i,j);face(g,[g.long/2],i===1?[g.long/2]:[],{narrow:i!==1,door:i===1})})
    // Porch with balcony before the door.
    const d=se(1,2),h=d.part(d.long/2-1.7,d.long/2+1.7,2.7);plain(TRIM,()=>{for(const c of [.35,3.05]){const [x,z]=h.at(c,-.35);k.column(x,z,.24,.3,4.5,{n:9});k.solid(arc(x,z,.42,49-s*45,409-s*45,4),0,.6)}block(h,0,h.long,4.5,4.95,.1,-2.7);block(d,d.long/2-2.3,d.long/2+2.3,-.3,.25,3.4)});loose('#4a4d4a',IRON,()=>{for(const y of [5.05,5.95])block(h,0,h.long,y,y+.07,.04);for(let i=0;i<=16;i++)block(h,i*h.long/16-.02,i*h.long/16+.02,5,6,.03);for(const c of [0,h.long])for(let i=0;i<8;i++)k.beam(spot(h,c,-i*.35,5),spot(h,c,-i*.35,6),.05)})
    // Roof rises to the belfry.
    const O=[[72.9,18],[81.2,18],[81.2,21.7],[83.6,23.6],[83.6,27.7],[81.2,29.6],[81.2,32.8],[72.9,32.8]],N=[[74.5,24],[77,24],[77.8,24.4],[78.4,25],[78.4,26.2],[77.8,26.8],[77,27.2],[74.5,27.2]];O.forEach((o,i)=>{if(i===7)return;roof([[pt(...o,E+.25),pt(...O[i+1],E+.25),pt(...N[i+1],18.8),pt(...N[i],18.8)]])});roof([[pt(72.9,32.8,E+.25),pt(72.9,18,E+.25),pt(72.9,25.5,19.4)],[pt(72.9,18,E+.25),pt(72.9,25.5,19.4),pt(74.5,24,18.8)],[pt(72.9,32.8,E+.25),pt(72.9,25.5,19.4),pt(74.5,27.2,18.8)]])
    const cu=[77,25.6],K=[[1.85,'e'],[-1.85,'w']].map(([o,w])=>end(w,cu[1]-1.85,cu[1]+1.85,cu[0]+o)).concat([sd('court',cu[0]-1.85,cu[0]+1.85,cu[1]-1.85),sd('back',cu[0]-1.85,cu[0]+1.85,cu[1]+1.85)]),white={ink:'#efede6',y0:17};for(const g of K){const c=g.long/2;wall(g,22.6,gothic(g,c,19.4,1.5,2.9,{kind:'round',ink:'#dcdacf',back:'dark',rim:.16}),white);bands(g,[[18.6,18.9,.22,'#efede6'],[22.5,22.75,.3,'#dcdacf']]);plain('#efede6',()=>{for(const e of [.25,g.long-.25])block(g,e-.25,e+.25,18.9,22.5,.14);k.polygon(Array.from({length:9},(_,i)=>{const t=i*Math.PI/8;return spot(g,c+Math.cos(t)*1.7,.05,22.7+Math.sin(t)*1.5)}));arch(g,c,22.7,22.7,1.7,.26,.3,8,0,180)});loose('#33363a',DARK,()=>k.polygon(Array.from({length:10},(_,i)=>spot(g,c+Math.cos(i*.628)*.42,.09,23.35+Math.sin(i*.628)*.42))));const [vx,vz]=g.at(.2,.2);vase(vx,22.75,vz,.9,{ink:'#efede6',n:6})}
    const [cx,cz]=G.M(cu[0],q(cu[1]));u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>k.sweep([[1.95,22.7],[1.9,23.6],[1.65,24.5],[1.1,25.2],[.55,25.6],[.4,26.2],[.15,26.6]].map(([r,y])=>arc(cx,cz,r*1.12,4.15+22.5,364.15+22.5,8).map(([a,b])=>[a,y,b]))));pine(cx,cz,26.5)
  }
  function cavalier(s){
    const G=wing(s),{side:sd,end,pt}=G,E=11.1,tall=[[1.5,1.15,2.1],[6.9,1.15,2.3]],low=[[1.1,1.1,1.25],[3.9,1.1,1.25],[7.4,1.15,2.3]],walls=(g,l,y)=>{wall(g,E,win(g,l.flatMap(c=>y.map(([a,w,h])=>[c,a,w,h])),{head:false}));bands(g,[[-.5,.7,.08,STONE],[5.6,5.85,.1],[E-.45,E-.2,.16],[E-.2,E+.03,.36]])},wd=(g,l,o=2.4,y=12.6)=>l.forEach(c=>dormer(g,c,y,o,.95,1.05,1.4))
    const a=sd('court',74,103.2,44.3),ua=even(0,a.long,10);walls(a,ua,tall);wd(a,[ua[1],ua[8]]);const w=end('w',44.3,59.1,74);walls(w,even(0,w.long,5),tall);wd(w,[w.long/2]);const o=end('e',44.3,86.3,103.2),uo=even(0,o.long,13);walls(o,uo,low);wd(o,[1,4,7,10].map(i=>uo[i]))
    const i1=sd('back',74,88.6,59.1);walls(i1,even(0,i1.long,4),tall);wd(i1,[i1.long/2]);const i2=end('w',59.1,86.3,88.6);walls(i2,even(0,i2.long,8),tall);wd(i2,[6,14,21]);const i3=sd('back',88.6,103.2,86.3);walls(i3,even(0,i3.long,5),tall);wd(i3,[i3.long/2])
    const e=[[73.6,43.9],[103.6,43.9],[103.6,86.7],[88.2,86.7],[88.2,59.5],[73.6,59.5]],r=[[81.2,51.7],[95.9,51.7],[95.9,79]],y=16.7,lo=i=>pt(...e[i],E),hi=i=>pt(...r[i],y);roof([[lo(0),lo(1),hi(1),hi(0)],[lo(1),lo(2),hi(2),hi(1)],[lo(2),lo(3),hi(2)],[lo(3),lo(4),hi(1),hi(2)],[lo(4),lo(5),hi(0),hi(1)],[lo(5),lo(0),hi(0)]]);plain('#8b9298',()=>{k.beam(hi(0),hi(1),.2,.16);k.beam(hi(1),hi(2),.2,.16)})
    // A round gable over the middle of the front.
    const c=a.long/2,rg=(q,o,h=0)=>spot(a,c+Math.cos(q)*4,o,E+Math.sin(q)*(2.6+h)),n=10;u({ink:YELLOW,kind:PLASTER},()=>k.polygon(Array.from({length:n+1},(_,i)=>rg(i*Math.PI/n,.02))));plain(TRIM,()=>{for(let i=0;i<n;i++)k.beam(rg(i*Math.PI/n,.15),rg((i+1)*Math.PI/n,.15),.5,.24)});m.oval(a,c,E+1.2,.55,.7,{ink:TRIM});roof(Array.from({length:n},(_,i)=>{const t=i*Math.PI/n,z=(i+1)*Math.PI/n,B=q=>spot(a,c+Math.cos(q)*3.9,.1-Math.sin(q)*4.6-.2,E+.1+Math.sin(q)*3.35);return [rg(t,.35,.15),rg(z,.35,.15),B(z),B(t)]}).filter((_,i)=>i>0&&i<n-1))
    // Bridge with a gate between two small doors.
    for(const [d,p0] of [['e',78.4],['w',74]]){const g=end(d,33.2,44.3,p0),c=g.long/2;wall(g,6.2,[[g.at(c),.05,'round',3.6,4.6,.9,'open'],...gothic(g,1.7,.1,1.1,2.6,{kind:'round',ink:TRIM,back:'door'}),...gothic(g,g.long-1.7,.1,1.1,2.6,{kind:'round',ink:TRIM,back:'door'})]);plain(TRIM,()=>{for(const e of [-1,1])for(const o of [2.2,2.95])block(g,c+e*o-.22,c+e*o+.22,.1,5.6,.35);arch(g,c,.1,2.85,1.85,.3,.2,10)});bands(g,[[5.6,5.85,.14],[5.85,6.25,.42]]);m.balustrade(g,.2,g.long-.2,6.25,{h:.95,every:2.6,step:.42,out:-.1,ink:TRIM});for(const e of [1,c-2.6,c+2.6,g.long-1]){const [x,z]=g.at(e,-.1);vase(x,7.2,z,.95,{ink:TRIM,n:6})}}u({ink:'#a99a86',kind:PLAIN},()=>k.lid(G.box(74,78.4,33.2,44.3),6.22))
  }
  function lid(ring,y,ink,kind=PLASTER){u({ink,kind,loose:true},()=>k.lid(ring.map(q=>L(...q)),y))}
  function court(){
    lid([[-26,0],[26,0],[46,8],[92,54],[76,76],[0,24],[-76,76],[-92,54],[-46,8]],.24,BRICK);lid([[-75,-10],[-42,-14],[-42,6],[-92,54],[-104,42]],.23,GRAVEL);lid([[42,-14],[75,-10],[104,42],[92,54],[42,6]],.23,GRAVEL)
    lid([[-100,46],[-72,46],[-60,66],[-84.6,68.6],[-49.5,103],[49.5,103],[84.6,68.6],[60,66],[72,46],[100,46],[118,64],[50,132],[-50,132],[-118,64]],.22,GRAVEL)
    // Lawns around the oval of sand.
    for(const s of [1,-1])lid([[s*7.1,75],[s*7.1,102.3],[s*49.5,102.3],[s*84,68],[s*31.2,15.4],[s*14.4,15.4],[s*14.4,50]],.3,LAWN,LEAVES);lid(oval(0,50,40.2,26.7,64),.325,'#c7b79c');lid(oval(0,50,39.7,26.2,64),.35,SAND);lid([[-7.1,74],[7.1,74],[7.1,110],[-7.1,110]],.36,BRICK);lid([[-14.4,14],[14.4,14],[14.4,25.6],[-14.4,25.6]],.37,BRICK)
    lid([[-43,-46],[-10,-46],[-10,-57],[10,-57],[10,-46],[43,-46],[43,-13],[-43,-13]],.26,'#a8937a');lid([[-62,-50],[-48,-48],[-46,-12],[-62,-8]],.22,GRAVEL);lid([[48,-48],[62,-50],[62,-8],[46,-12]],.22,GRAVEL);lid(oval(0,-60,20,16,32),.21,'#b7a596');lid([[-62,-62],[62,-62],[62,-46],[-62,-46]],.2,GRAVEL)
    both(s=>{
      // Basin with a toothed rim of rock, a shell in the middle and jets.
      const [x,z]=L(s*27.5,51),ring=(r,n=40)=>arc(x,z,r,0,360,n);plain('#b7b0a2',()=>k.solid(ring(6.6),0,.75,{holes:[ring(5.9)]}));u({ink:'#3f5552',kind:WATER,loose:true},()=>k.lid(ring(6),.55));plain('#a39c8e',()=>{for(let i=0;i<10;i++){const g=i*36;k.solid([...arc(x,z,5.95,g-6,g+6,2),...arc(x,z,4.7,g+3.5,g-3.5,2)],.2,.7)}k.cone(x,z,1.7,1.1,.2,1.1,9);k.cone(x,z,.6,.45,1.1,2.2,8);k.cone(x,z,.5,1.5,2.2,2.7,12);k.cone(x,z,.35,.3,2.7,3.4,7)});figure(x,3.4,z,1.5,{ink:'#a39c8e',arm:true});for(let i=0;i<4;i++){const g=i*1.571+.6;figure(x+Math.cos(g)*1.5,.8,z+Math.sin(g)*1.5,1.1,{ink:'#a39c8e',turn:i*90,n:6})}loose('#eef4f6',PLAIN,()=>{for(let i=0;i<10;i++){const g=i*.6283,w=t=>[x+Math.cos(g)*(1.4+t*2.1),2.7+t*1.3-t*t*3.4,z+Math.sin(g)*(1.4+t*2.1)];for(let j=0;j<4;j++)k.beam(w(j/4),w((j+1)/4),.06)}})
      // Round trees in tubs along the oval.
      for(let i=0;i<9;i++){const g=(-52+i*13)/57.3,[a,b]=L(s*Math.cos(g)*38.4,50+Math.sin(g)*25);plain('#8a6f56',()=>k.cone(a,b,.36,.45,.3,1,8));loose('#5b4a35',PLAIN,()=>k.cone(a,b,.06,.05,.9,2,4));loose('#41602d',LEAVES,()=>{k.cone(a,b,.55,.95,1.8,2.5,8);k.cone(a,b,.95,.25,2.5,3.5,8)})}
      // Three flagpoles.
      for(let i=0;i<3;i++){const [a,b]=L(s*(15.6+i*2.2),16.8);plain('#e3e4e2',()=>k.beam([a,.2,b],[a,8.2,b],.1));plain(['#e2b732','#c8372d','#2f4f8f'][i],()=>{const w=[[a+.05,8,b],[a+.75,7.7,b+.3],[a+.7,5.6,b+.3],[a+.05,5.6,b]];k.quad(...w);k.quad(...w.reverse())})}
      // Guard house: open hall of columns towards the way, small pediment, slate roof.
      const A=(p,q)=>s>0?[p,q]:[-q,-p],e=s>0?'e':'w',i=s>0?'w':'e',H=3.45,g=W(i,89.4,104,s*13.4),fr=W(i,89.4,104,s*11.8);wall(g,H,[2,4.6,7.3,10,12.6].flatMap(c=>gothic(g,c,.35,1.2,2.4,{kind:'round',ink:TRIM,back:c===7.3?'door':'pane'})));wall(W(e,89.4,104,s*18.7),H,win(W(e,89.4,104,s*18.7),[2.4,5,9.6,12.2].map(c=>[c,1.1,1,1.6]),{head:false}));for(const [d,v] of [['n',89.4],['s',104]]){const h=W(d,...A(11.8,18.7),v),near=h.of(s*12.6)<h.long/2;wall(h,H,win(h,[[near?4.2:2.7,1.1,1,1.6]],{head:false}));bands(h,[[H-.35,H,.3]])}
      plain(TRIM,()=>{for(const c of [1.7,3.5,5.3,9.3,11.1,12.9]){const [a,b]=fr.at(c,-.3);k.column(a,b,.21,.3,H-.4,{n:8})}for(const c of [6.3,8.3])block(fr,c-.22,c+.22,.3,H-.4,0,-.5);block(fr,0,fr.long,H-.4,H,.05,-1.4);k.polygon([spot(fr,5.2,.12,H),spot(fr,9.4,.12,H),spot(fr,7.3,.12,H+1.15)]);for(const q of [-1,1])k.beam(spot(fr,7.3+q*2.3,.15,H+.05),spot(fr,7.3,.15,H+1.25),.4,.16)});bands(fr,[[H,H+.2,.28]]);bands(W(e,89.4,104,s*18.7),[[H-.35,H+.02,.28]]);plain(STONE,()=>k.solid(box(...A(11.6,18.9),89.2,104.2),-.2,.3))
      const Q=(p,v,y)=>at(s*p,v,y),y=H+.18;roof([[Q(11.5,89.1,y),Q(11.5,104.3,y),Q(15.2,100.6,5.25),Q(15.2,92.8,5.25)],[Q(19,89.1,y),Q(19,104.3,y),Q(15.2,100.6,5.25),Q(15.2,92.8,5.25)],[Q(11.5,89.1,y),Q(19,89.1,y),Q(15.2,92.8,5.25)],[Q(11.5,104.3,y),Q(19,104.3,y),Q(15.2,100.6,5.25)],[Q(11.55,94.4,H+.2),Q(11.55,96.7,H+1.35),Q(14.6,96.7,H+1.35)],[Q(11.55,99,H+.2),Q(11.55,96.7,H+1.35),Q(14.6,96.7,H+1.35)]]);for(const [p,v] of [[11.9,89.6],[11.9,103.8],[18.6,89.6],[18.6,103.8]]){const [a,b]=L(s*p,v);vase(a,H+.2,b,.9,{ink:TRIM,n:6})}
      // Gate posts and the curved fence.
      const l=[[11.9,104.4],[10.6,107.4],[8,109.4],[4.6,110.2]];for(let j=1;j<4;j++){const f=F(L(s*l[j-1][0],l[j-1][1]),L(s*l[j][0],l[j][1]));loose('#40464a',IRON,()=>{for(const y of [.6,1.7])block(f,0,f.long,y,y+.07,.03,-.03);const n=Math.round(f.long/.3);for(let i=0;i<n;i++)block(f,f.long*(i+.5)/n-.02,f.long*(i+.5)/n+.02,.3,2,.02,-.02)})}for(const [j,h,w] of [[1,2.1,.5],[2,2.1,.5],[3,3.1,.8]]){const [a,b]=L(s*l[j][0],l[j][1]);u({ink:YELLOW,kind:PLASTER,loose:true},()=>k.solid(arc(a,b,w,49,409,4),0,h));plain(TRIM,()=>k.solid(arc(a,b,w*1.25,49,409,4),h,h+.2));vase(a,h+.2,b,j>2?1.5:.8,{ink:TRIM})}
    })
  }
  function square(){
    const hedge=(a,b,c,d,h=.5)=>u({ink:BOX,kind:LEAVES,loose:true},()=>k.solid(box(a,b,c,d),0,.2+h,{under:false}))
    for(const s of [1,-1])for(const [v0,v1] of [[130,145.2],[147.6,163.8],[166.2,182.4],[184.9,201],[203.6,219.8],[222.4,238.4]]){const [a,b]=s>0?[3.9,29.7]:[-29.7,-3.9];lid([[a,v0],[b,v0],[b,v1],[a,v1]],.3,LAWN,LEAVES);hedge(a,a+.5,v0,v1);hedge(b-.5,b,v0,v1);if(v0<131)hedge(a,b,v0,v0+.5);if(v1>238)hedge(a,b,v1-.5,v1)}
    for(const s of [1,-1]){hedge(...(s>0?[34.4,35.8]:[-35.8,-34.4]),129.5,258,1.3);for(let i=0;i<6;i++){const a=s*(41+i*5.4);for(let j=0;j<26;j++){const [x,z]=L(a,130.5+j*5.9);p.tree(x,z,{kind:'crown',h:6.6+((i*7+j*3)%5)*.3,ink:['#5b7a3c','#4f6e35','#66853f'][(i+j)%3]})}}
      for(const v of [131,158,185,212,239]){const [x,z]=L(s*32.2,v);plain(STONE,()=>{k.solid(arc(x,z,.75,49,409,4),0,.4);k.solid(arc(x,z,.55,49,409,4),.4,1.6);k.solid(arc(x,z,.7,49,409,4),1.6,1.8)});figure(x,1.8,z,2,{ink:'#d6d0c2',arm:v%2>0,turn:s*90+4})}}
    // Monument of Karl Friedrich: basin, base with four figures, the grand duke with his document.
    const c=[0,277.5],sq=(r)=>[[c[0]-r,c[1]-r],[c[0]+r,c[1]-r],[c[0]+r,c[1]+r],[c[0]-r,c[1]+r]].map(q=>L(...q)),[x,z]=L(...c);plain('#a9a297',()=>{k.solid(sq(5.4),0,.6,{holes:[sq(4.8)]});k.solid(sq(2.2),0,1.3);k.solid(sq(1.7),1.3,1.7);k.solid(sq(1.25),1.7,4.6);k.solid(sq(1.5),4.6,4.9)});u({ink:'#4b6462',kind:WATER,loose:true},()=>k.lid(sq(4.9),.42));figure(x,4.9,z,3.1,{ink:'#54665a',turn:4,robe:true,n:10});for(const [a,b] of [[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]]){const [q,w]=L(c[0]+a,c[1]+b);figure(q,1.3,w,2.1,{ink:'#54665a',turn:a*b>0?45:-45})}
  }
}

export const castle=surveyed({
  id:'karlsruhe',name:['Karlsruhe Palace','Schloss Karlsruhe'],place:['Germany','Deutschland'],spot:[8.404301,49.012852],zero:115,survey:325,reach:340,park:180,office:'bw',more,woods:[120,.1],
  sun:[205,38],soil:{uGrass:'#647a43',uDry:'#7d8a50',uSoil:'#86765c',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#cbc0b2'},
  level:[[box(-150,150,-85,126),.1],[box(-75,75,126,300),.15]],
  look:{loose:true,windows:{wide:1.15,high:1.7,every:4.3,story:3.6},wall:['#e6dcc9',PLASTER],eaves:.3,openings:(k,ground,data)=>{for(const b of data){const q=(b.foot[0]||b.points.map(o=>[o[0],o[2]])).map(o=>own(...o)),n=q.length,a=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(drawn(a,v))b.skip=true}return []}},
  home:[at(0,20,4),198,27,190],mini:{view:[at(0,10,4),198,30,260],foot:-1},table:[...L(0,10),150,60],
  stages:[[2026,['Today','Heute'],['The palace of the 18th century, rebuilt outside after the fire of 1944.','Das Schloss des 18. Jahrhunderts, nach dem Brand von 1944 außen wiederaufgebaut.']]],
  sights:[
    [['Main house','Hauptbau'],[5,8,-70],186,13,72],
    [['Tower','Schlossturm'],[9,26,-124],150,8,62],
    [['Clocks and lantern','Uhren und Laterne'],[9,37,-124],205,7,30],
    [['East wing with belfry','Ostflügel mit Dachreiter'],[72,8,-29],215,14,66],
    [['Bridge and gate','Brücke und Tor'],[84,4,-36],150,14,46],
    [['Oval with its basins','Oval mit den Brunnen'],[1,1,-18],200,32,95],
    [['Guard houses','Wachhäuser'],[-2,2,28],176,12,52],
    [['Palace square and monument','Schlossplatz und Denkmal'],[-10,2,135],195,22,175],
    [['Back towards the garden','Rückseite zum Garten'],[6,10,-92],340,30,120],
    [['The fan from above','Der Fächer von oben'],[0,0,-10],184,58,430]],
  story:[
    ['On 17 June 1715 Margrave Karl Wilhelm of Baden-Durlach laid the foundation stone of a tower in the forest. He called the place Carols Ruh, Karl’s rest. A charter of the same year invited settlers, and the town took the shape of a fan around the palace.','Am 17. Juni 1715 legte Markgraf Karl Wilhelm von Baden-Durlach im Wald den Grundstein zu einem Turm. Den Ort nannte er Carols Ruh. Noch im selben Jahr lud ein Freiheitsbrief Siedler ein, und die Stadt wuchs in Form eines Fächers um das Schloss.'],
    ['From the middle of the 18th century Albrecht Friedrich von Keßlau rebuilt the palace after plans of Balthasar Neumann. The east wing was ready in about 1757, the west wing in about 1774. His successor Wilhelm Jeremias Müller joined the tower to the main house.','Ab der Mitte des 18. Jahrhunderts baute Albrecht Friedrich von Keßlau das Schloss nach Plänen Balthasar Neumanns um. Der Ostflügel war um 1757 fertig, der Westflügel um 1774. Sein Nachfolger Wilhelm Jeremias Müller verband den Turm mit dem Hauptbau.'],
    ['For about two hundred years margraves, electors and grand dukes of Baden lived here. The last one, Friedrich II, abdicated in 1918. The State Museum of Baden was founded in the palace in 1919.','Rund zweihundert Jahre lang residierten hier Markgrafen, Kurfürsten und Großherzöge von Baden. Der letzte, Friedrich II., dankte 1918 ab. 1919 wurde im Schloss das Badische Landesmuseum gegründet.'],
    ['On 27 September 1944 bombs burned the palace down to its outer walls. From 1952 the fronts were rebuilt as they had been, with a modern museum inside, finished in 1966. Since September 2025 the palace has been closed for renovation.','Am 27. September 1944 brannte das Schloss nach einem Bombenangriff bis auf die Außenmauern aus. Ab 1952 wurden die Fassaden wie zuvor aufgebaut, innen entstand ein modernes Museum, das 1966 fertig war. Seit September 2025 ist das Schloss wegen Sanierung geschlossen.']],
  about:['Every front, roof and window is drawn by hand after photographs from the air and one from the square. Outlines, eaves, ridges and the tower come from the 3D survey, the surface model and the aerial picture of the state survey. No close photograph of the fronts was at hand: mouldings, garlands, the arms in the pediment, the statues on the attic and those on the square are free drawing, and so are the figures of the basins. The lower windows of the tower and the rear are estimated. The trees between the avenues follow the survey; those beside the square stand in rows, but not each in its place.','Jede Fassade, jedes Dach und jedes Fenster ist von Hand nach Fotografien aus der Luft und einer vom Platz gezeichnet. Umrisse, Traufen, Firste und Turm stammen aus den 3D-Daten, dem Oberflächenmodell und dem Luftbild der Landesvermessung. Nahaufnahmen der Fassaden lagen nicht vor: Gesimse, Girlanden, das Wappen im Giebel, die Statuen auf der Attika und am Platz sowie die Brunnenfiguren sind frei gezeichnet. Die unteren Fenster des Turms und die Rückseite sind geschätzt. Die Bäume zwischen den Alleen folgen der Vermessung; die neben dem Platz stehen in Reihen, aber nicht jeder an seiner Stelle.'],
  sources:[['Karlsruhe city guide: the palace','https://guide.karlsruhe.de/db/guide-en/the_palace.html'],['Baden State Library: Karlsruhe Palace, by Rosemarie Stratmann-Döhler (PDF)','https://regionalia.blb-karlsruhe.de/files/21447/BLB_Stratmann-Doehler_Karlsruher_Schloss.pdf'],['Baden State Museum: history','https://www.landesmuseum.de/en/museum/museum-in-the-palace/100-years-old/history'],['Karlsruhe city chronicle: 17 June 1715','https://web1.karlsruhe.de/db/stadtchronik/detail.php?id=3'],['Karlsruhe Tourism: Karl Friedrich monument','https://www.karlsruhe-erleben.de/en/attraktion/karl-friedrich-denkmal-adeef3c92f']]
})
