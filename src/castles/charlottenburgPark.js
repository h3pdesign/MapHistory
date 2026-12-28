import {arc,ASHLAR,at,BRICK,EARTH,frame,grow,IRON,LEAVES,PLAIN,PLASTER,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {parts} from './palace.js'
import {props} from './props.js'

// The park of Charlottenburg around the palace of charlottenburg.js, drawn by hand on outlines and heights of the official survey, after
// photographs. Metres from the same middle, x to the east, z to the south; heights above 33 m over the sea. The water lies at -1.9.
const WHITE='#f0eee6',BLUE='#b3d6dc',COPPER='#74b39f',DARK='#3f6a5e',GOLD='#c49a3e',STONE='#d9d5c9',GRANITE='#786962',GREY='#8d877b',RED='#7f3f3d',GRAVEL='#d6c4a4',HEDGE='#3f5a2d',MARBLE='#efede7',BRONZE='#4a5a4c'
/** Name and text of a part. What consists of small things alone is loose as a whole, or it could not be tapped. */
const story=(name,text,loose=false)=>({item:{name,text},loose})

function build(k,ground){
  const m=mason(k,{stone:WHITE,trim:WHITE,roof:COPPER}),{block,loose,rows,arch,figure,vase,balustrade,oval}=m,{spot,people,pilaster}=parts(k,m,{stone:WHITE,pale:WHITE}),p=props(k,ground)
  const own=(x,z,turn)=>{const f=frame(x,z,turn),P=(u,v)=>at(f,u,v);return {f,P,box:(a,b,c,d)=>[P(a,b),P(a,d),P(c,d),P(c,b)]}}
  const body=(ring,y0,y1,ink,kind=PLAIN,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,o)),lay=(ring,ink,h=.06,kind=EARTH)=>k.using({ink,kind,loose:true},()=>k.lid(ring,(x,z)=>ground(x,z)+h))
  /** A round lawn or yard between two circles, in pieces small enough to follow the ground. */
  const disc=(x,z,r1,ink,h=.12,kind=EARTH,r0=0)=>k.using({ink,kind,loose:true},()=>{const n=Math.max(16,Math.round(r1*3)),m=Math.max(1,Math.round((r1-r0)/2)),q=(i,j)=>{const [a,b]=arc(x,z,r0+(r1-r0)*j/m,i*360/n,i*360/n+1,1)[0];return [a,ground(a,b)+h,b]};for(let j=0;j<m;j++)for(let i=0;i<n;i++)k.quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1))})
  /** A low hedge along a line of places. */
  const hedge=(list,w=.25,h=.4)=>{for(let i=1;i<list.length;i++){const f=face(list[i-1],list[i]),y=ground(...list[i]);loose(HEDGE,LEAVES,()=>k.solid([f.at(-w,w),f.at(f.long+w,w),f.at(f.long+w,-w),f.at(-w,-w)],y-.4,y+h,{under:false}))}}
  /** A thin railing along a face. */
  const rail=(f,y,h=.85,ink='#2f3336',step=.32)=>loose(ink,IRON,()=>{for(const t of [.08,h])k.beam(spot(f,0,0,y+t),spot(f,f.long,0,y+t),.05,.05);const n=Math.max(1,Math.round(f.long/step));for(let i=0;i<=n;i++)k.beam(spot(f,f.long*i/n,0,y),spot(f,f.long*i/n,0,y+h),.035,.035)})
  const plinth=(x,z,w,h,ink=GREY,turn=0)=>{const y=ground(x,z);loose(ink,ASHLAR,()=>{k.box(frame(x,z,turn),w*1.25,w*1.25,y-.4,y+.18);k.box(frame(x,z,turn),w,w,y+.18,y+h-.12);k.box(frame(x,z,turn),w*1.2,w*1.2,y+h-.12,y+h)});return y+h}

  k.using(story(['Belvedere','Belvedere'],['A tea house by Carl Gotthard Langhans for Frederick William II, built in 1788 as his private retreat with a view over the Spree. Three gilded children carry a basket of flowers on its dome. Destroyed in the Second World War, only the outside was rebuilt as it had been. Since 1972 it has shown porcelain of the Berlin manufactory KPM.','Ein Teehaus von Carl Gotthard Langhans für Friedrich Wilhelm II., 1788 als sein privater Rückzugsort mit Blick über die Spree gebaut. Drei vergoldete Kinder tragen auf der Kuppel einen Blumenkorb. Im Zweiten Weltkrieg zerstört, wurde nur das Äußere wiederhergestellt. Seit 1972 zeigt es Porzellan der Berliner Manufaktur KPM.']),()=>{
    const turn=342,{P}=own(-22.75,-662.6,turn),y=-.35,V=u=>5*Math.sqrt(1-(u/5.7)**2),A=8.4,B=2.3,C=5.04,M=2.45
    const half=s=>[[-A,B],[-C,B],[-4.62,V(4.62)],[-2.8,V(2.8)],[-M,V(M)],[-M,5.15],[M,5.15],[M,V(M)],[2.8,V(2.8)],[4.62,V(4.62)],[C,B],[A,B]].map(([a,b])=>P(a*s,b*s)),ring=[...half(1),...half(-1)]
    const low=[],mid=[],high=[],bars=[2,4,'#f6f5f0'],pane={n:1,kind:'rect',over:false,back:'pane',deep:.22,frame:[WHITE,.17]}
    const win=(f,c,at_,w,h,o={})=>rows(f,[[at_,[c],{...pane,w,h,bars,...o}]])
    /** A flat triangle over a window. */
    const peak=(f,c,h,w=1.9,rise=.45)=>loose(WHITE,PLAIN,()=>{block(f,c-w/2,c+w/2,h,h+.14,.3);const q=(a,b)=>spot(f,c+a,.15,h+b);for(const s of [-1,1])k.beam(q(s*w/2,.18),q(0,rise+.12),.3,.12);k.tri(q(-w/2,.12),q(w/2,.12),q(0,rise+.1),[[0,0],[1,0],[.5,1]])})
    const upper=(f,c,w=1.12)=>{mid.push(...win(f,c,y+6.05,w,2.75,{sill:false}));peak(f,c,y+9.15);balustrade(f,c-.75,c+.75,y+5.1,{h:.85,every:3,step:.26,out:.02,pier:.14,ink:WHITE});high.push(...win(f,c,y+11.75,w,1.75))}
    for(const s of [1,-1]){
      const Q=(a,b)=>P(a*s,b*s)
      for(const [a,b] of [[-A,-C],[C,A]]){const f=face(Q(a,B),Q(b,B)),c=f.long/2;low.push(...win(f,c,y+1.35,1.12,2.45));upper(f,c);for(const u of a<0?[.34]:[f.long-.34])pilaster(f,u,y+5.95,y+10.15,{w:.5,out:.13,flutes:3});}
      for(const [a,b] of [[-4.62,-2.8],[2.8,4.62]]){const f=face(Q(a,V(a)),Q(b,V(b))),c=f.long/2;low.push(...win(f,c,y+1.35,1.05,2.45));upper(f,c,1);for(const d of [-.82,.82]){const [x,z]=f.at(c+d,.16);figure(x,y+11.6,z,2,{ink:MARBLE,turn:f.turn,n:6,arm:d>0});loose(WHITE,PLAIN,()=>block(f,c+d-.2,c+d+.2,y+11.2,y+11.6,.34))}}
      // The middle: a closed porch below, four columns before the hall, a small gable at the roof.
      const f=face(Q(-M,5.15),Q(M,5.15)),c=f.long/2,G=[Q(-2.55,4.6),Q(2.55,4.6),Q(2.55,6.55),Q(-2.55,6.55)],g=face(Q(-2.55,6.55),Q(2.55,6.55))
      body(G,y-1,y+4.75,WHITE,PLASTER,{openings:[[g.at(2.55),y+.55,'rect',1.5,3.5,.25,'stone']]});loose('#f4f2ea',WOOD,()=>{for(const d of [-1,1])for(const [a,b] of [[.75,1.4],[1.6,2.6]])block(g,2.55+d*.37-.24,2.55+d*.37+.24,y+a,y+b,-.18,-.3)});loose('#2f363b',PLAIN,()=>{block(g,1.85,3.25,y+3.15,y+3.95,-.2,-.3);block(g,2.535,2.565,y+.6,y+3,-.2,-.3)})
      for(let i=0;i<4;i++)k.using({ink:'#9b9384',kind:ASHLAR,loose:true},()=>k.solid([Q(-2.1+i*.18,6.4),Q(2.1-i*.18,6.4),Q(2.1-i*.18,8-i*.36),Q(-2.1+i*.18,8-i*.36)],y-1,y+.13+i*.14,{under:false}))
      body(grow(G,.12),y+4.75,y+5.05,WHITE)
      balustrade(g,.05,5.05,y+5.05,{h:.85,every:1.68,step:.28,out:-.2,pier:.55,ink:WHITE})
      const door=rows(f,[[y+5.3,[c],{n:1,w:1.35,h:3.3,kind:'rect',over:false,sill:false,back:'pane',deep:.25,frame:[WHITE,.18],bars:[4,6,'#f6f5f0']}]]);mid.push(...door);loose(WHITE,PLAIN,()=>{arch(f,c,y+8.75,y+8.75,.72,.18,.12,9);k.polygon(Array.from({length:10},(_,i)=>spot(f,c+Math.cos(i*.349)*.72,.04,y+8.75+Math.sin(i*.349)*.72)))})
      for(const u of [-2.15,-1.3,1.3,2.15]){const [x,z]=Q(u,6.2);loose('#dedbd0',PLAIN,()=>{k.cone(x,z,.33,.27,y+5.9,y+6.15,10);k.cone(x,z,.24,.2,y+6.15,y+9.55,10,{under:false,over:false});k.cone(x,z,.2,.3,y+9.5,y+9.85,8);k.cone(x,z,.23,.36,y+9.8,y+10.1,8);k.box(frame(x,z,turn),.66,.66,y+10.08,y+10.18)})}
      const T=[Q(-2.5,4.6),Q(2.5,4.6),Q(2.5,6.5),Q(-2.5,6.5)];body(T,y+10.18,y+10.85,WHITE);body(grow(T,.22),y+10.85,y+11.05,WHITE);const r=[Q(-2.55,4.9),Q(-2.55,6.55),Q(2.55,6.55),Q(2.55,4.9)];for(let i=1;i<4;i++)rail(face(r[i-1],r[i]),y+11.05,.8)
      high.push(...win(f,c,y+11.6,1.15,1.9));for(const d of [-1,1]){const [x,z]=f.at(c+d*.95,.18);figure(x,y+11.2,z,2.2,{ink:MARBLE,turn:f.turn,n:6,arm:d<0})}for(const u of [.4,4.5])loose(WHITE,PLAIN,()=>block(f,u-.24,u+.24,y+11.1,y+13.9,.1))
      loose(WHITE,PLAIN,()=>{const q=(a,b,o)=>spot(f,c+a,o,y+14.65+b);for(const d of [-1,1])k.beam(q(d*2.75,.1,0),q(0,1.15,0),1,.24)});k.using({ink:COPPER,kind:PLAIN},()=>{const q=(a,b,o)=>spot(f,c+a,o,y+14.62+b);k.tri(q(-2.6,0,.1),q(2.6,0,.1),q(0,1.02,.1),[[0,0],[1,0],[.5,1]]);k.quad(q(0,1.2,.35),q(-2.8,.1,.35),q(-2.8,.1,-2.4),q(0,1.2,-2.4));k.quad(q(2.8,.1,.35),q(0,1.2,.35),q(0,1.2,-2.4),q(2.8,.1,-2.4))})
      // The narrow end: a door, a tall window under a relief between double pilasters, one window above.
      const n=face(Q(A,B),Q(A,-B)),h=n.long/2;low.push([n.at(h),y+.75,'rect',1.35,3.15,.25,'stone']);loose('#f4f2ea',WOOD,()=>{for(const d of [-1,1])for(const [a,b] of [[.95,1.6],[1.8,2.75]])block(n,h+d*.33-.22,h+d*.33+.22,y+a,y+b,-.17,-.3)});loose('#2f363b',PLAIN,()=>block(n,h-.6,h+.6,y+3.25,y+3.8,-.19,-.3))
      for(let i=0;i<4;i++){const w=1.75-i*.2,o=1.5-i*.33;k.using({ink:'#5d564f',kind:ASHLAR,loose:true},()=>k.solid([n.at(h-w,-.1),n.at(h+w,-.1),n.at(h+w,o),n.at(h-w,o)],y-1,y+.17+i*.17,{under:false}))}
      mid.push(...win(n,h,y+6.05,1.2,2.6,{sill:false}));balustrade(n,h-.75,h+.75,y+5.1,{h:.85,every:3,step:.26,out:.02,pier:.14,ink:WHITE});loose(WHITE,PLAIN,()=>{arch(n,h,y+8.95,y+8.95,.66,.17,.13,9);block(n,h-.85,h+.85,y+8.8,y+8.95,.16)});loose('#d9d5ca',PLAIN,()=>{k.beam(spot(n,h-.35,.05,y+9.15),spot(n,h+.4,.05,y+9.2),.16,.2);k.beam(spot(n,h-.1,.05,y+9.2),spot(n,h+.05,.05,y+9.45),.16,.16)})
      for(const u of [.32,1,n.long-1,n.long-.32])pilaster(n,u,y+5.95,y+10.15,{w:.46,out:.13,flutes:3});high.push(...win(n,h,y+11.75,1.15,1.75))
      // Joints of the ground floor beside its windows.
      for(const [w,gaps] of [[n,[[h,1.7]]],[face(Q(-A,B),Q(-C,B)),[[1.68,1.6]]],[face(Q(C,B),Q(A,B)),[[1.68,1.6]]],[g,[[2.55,1.7]]]])loose('#d3d0c6',PLAIN,()=>{for(let t=.75;t<4.5;t+=.46){let a=.02;for(const [q,l] of [...gaps,[w.long+3,6]]){if(q-l/2-a>.1)block(w,a,Math.min(w.long-.02,q-l/2),y+t,y+t+.05,.012);a=q+l/2}}})
      // Attic and railing over the end.
      const R=[Q(3,-1.95),Q(3,1.95),Q(5.95,1.95),Q(5.95,-1.95)];body(R,y+14.9,y+17.2,DARK);k.using({ink:DARK,kind:PLAIN},()=>k.roof(frame(...P(s*4.4,0),turn),3.3,3.9,y+17.2,.85,{over:.28,gable:{ink:COPPER,kind:PLAIN}}));for(const v of [1.95,-1.95]){const w=v>0?face(Q(3,v),Q(5.95,v)):face(Q(5.95,v),Q(3,v));oval(w,1.5,y+16,.42,.6,{ink:COPPER})}
      const d=face(Q(5.95,1.95),Q(5.95,-1.95));loose('#c9cfca',PLAIN,()=>block(d,1.35,2.55,y+14.95,y+16.9,.04))
      const z_=[Q(5.2,B),Q(A,B),Q(A,-B),Q(5.2,-B)];for(const [a,b] of [[0,1],[1,2],[2,3]])rail(face(z_[a],z_[b]),y+14.9,.95)
    }
    body(ring,y-1,y+4.8,'#eeece4',PLASTER,{openings:low});body(grow(ring,.08),y-1,y+.6,'#dfdcd2');body(grow(ring,.13),y+4.8,y+5.05,WHITE)
    body(ring,y+5.05,y+10.2,BLUE,PLASTER,{openings:mid});body(grow(ring,.12),y+10.2,y+10.7,WHITE);body(grow(ring,.36),y+10.7,y+11,WHITE);loose(WHITE,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.1,.09,y+5.05,y+5.95))
    body(ring,y+11,y+14.1,BLUE,PLASTER,{openings:high});body(grow(ring,.12),y+14.05,y+14.4,WHITE);body(grow(ring,.45),y+14.4,y+14.9,WHITE,PLAIN,{top:['#8b9a94',PLAIN]})
    const round=(r,h)=>arc(0,0,1,0,360,40).map(([a,b])=>{const [x,z]=P(a*4.75*r,b*5.05*r);return [x,y+h,z]}),dome=list=>k.sweep(list.map(q=>round(...q)))
    k.using({ink:COPPER,kind:PLAIN},()=>{dome([[1.02,14.9],[.94,15.6],[.87,16.5],[.83,17.3]]);dome([[.81,17.6],[.74,18.2],[.6,18.8],[.4,19.25],[.17,19.45]])});k.using({ink:DARK,kind:PLAIN},()=>dome([[.83,17.25],[.9,17.35],[.9,17.6],[.8,17.66]]))
    loose('#8cc4b2',PLAIN,()=>{for(let i=0;i<40;i+=2){const l=[[1.02,14.93],[.94,15.63],[.87,16.53],[.83,17.3]].map(q=>round(...q)[i]);for(let j=1;j<4;j++)k.beam(l[j-1],l[j],.05,.05)}})
    // Three children with a basket of flowers.
    const [cx,cz]=P(0,0);loose(GOLD,PLAIN,()=>{k.cone(cx,cz,.8,.55,y+19.4,y+19.8,12);k.cone(cx,cz,.12,.16,y+19.8,y+22.1,6);k.cone(cx,cz,.35,.72,y+21.9,y+22.55,12);k.cone(cx,cz,.78,.78,y+22.5,y+22.65,12);for(let i=0;i<9;i++){const a=i*.698,b=i%3;k.cone(cx+Math.sin(a)*.5,cz-Math.cos(a)*.5,.16,.1,y+22.6+b*.12,y+22.95+b*.2,5)}k.cone(cx,cz,.3,.08,y+22.6,y+23.6,6)});for(let i=0;i<3;i++){const a=(turn+90+i*120)/57.2958;figure(cx+Math.sin(a)*.42,y+19.8,cz-Math.cos(a)*.42,2.05,{ink:GOLD,turn:a*57.2958,arm:true,n:8})}
    disc(-22.75,-662.6,12.5,GRAVEL)
  })

  k.using(story(['Mausoleum','Mausoleum'],['Queen Luise died in 1810, aged 34. Frederick William III had this temple built for her at the end of a dark avenue, planned by Heinrich Gentz with advice from Schinkel. Christian Daniel Rauch\'s marble figure shows her asleep. After the king\'s death in 1840 a transept and an apse were added, and the hall was enlarged again for Emperor William I and Augusta.','Königin Luise starb 1810 mit 34 Jahren. Friedrich Wilhelm III. ließ diesen Tempel für sie am Ende einer dunklen Allee bauen, geplant von Heinrich Gentz, beraten von Schinkel. Christian Daniel Rauchs Marmorfigur zeigt sie schlafend. Nach dem Tod des Königs 1840 kamen Querhaus und Apsis hinzu, später wurde der Raum für Kaiser Wilhelm I. und Augusta noch einmal vergrößert.']),()=>{
    const turn=174.5,{P,box}=own(-264.2,-288.8,turn),y=.62,G='#6f605a',PALE='#cfcdc4',front=face(P(17.5,4.3),P(17.5,-4.3)),wide=front.long
    // The hall of pale stone with its apse.
    const hall=box(-13.7,-6.5,0,6.5)
    body(hall,-1.6,11.5,PALE,ASHLAR);body(grow(hall,.22),11.5,11.75,PALE);body(grow(hall,.5),11.75,12.05,PALE);body(grow(hall,.12),-1.6,.3,'#b7b4aa',ASHLAR)
    body(box(-16.4,3,-13.6,6.4),-1.6,11.9,PALE,ASHLAR);body(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI;return P(-13.6-Math.sin(a)*2.9,Math.cos(a)*2.9)}),-1.6,12.6,PALE,ASHLAR)
    k.using({ink:'#8d9193',kind:PLAIN},()=>k.roof(frame(...P(-6.85,0),turn),13.7,13,12.05,2.05,{over:.5,gable:{ink:PALE,kind:ASHLAR}}))
    const slant=(f,h,rise,o,ink,t=.3)=>loose(ink,PLAIN,()=>{const c=f.long/2;for(const s of [-1,1])k.beam(spot(f,c+s*(c+.5),o,h+.1),spot(f,c,o,h+rise+.12),t*1.6,t)})
    slant(face(P(0,6.5),P(0,-6.5)),12,2.05,.2,PALE)
    // The temple before it: walls of brown granite blocks, an open porch with four Doric columns.
    const room=box(0,-4.1,13.4,4.1),inner=face(P(13.4,4.1),P(13.4,-4.1)),c=inner.long/2;body(room,-1.6,6.35,GRANITE,ASHLAR,{openings:[[inner.at(c),y+.04,'rect',2.1,4,.45,'stone']]})
    for(const s of [-1,1])body(box(13.4,s>0?3.75:-4.1,15.1,s>0?4.1:-3.75),y,6.35,GRANITE,ASHLAR)
    loose('#2f3733',PLAIN,()=>block(inner,c-1.05,c+1.05,y+.04,y+4,-.32,-.42));loose('#3d4742',PLAIN,()=>{for(const s of [-1,1]){for(const [a,b] of [[.25,1.05],[1.25,2.35],[2.5,3.1],[3.25,3.8]])block(inner,c+s*.5-.36,c+s*.5+.36,y+a,y+b,-.27,-.4)}});loose('#5a4e49',PLAIN,()=>{for(const s of [-1,1])block(inner,c+s*1.2-.14,c+s*1.2+.14,y,y+4.1,.08);block(inner,c-1.45,c+1.45,y+4.05,y+4.45,.14)})
    body(box(13.2,-4.35,17.75,4.35),-1.6,y,GRANITE,ASHLAR)
    for(const u of [-3.75,-1.35,1.35,3.75]){const [x,z]=P(17.15,u);k.using({ink:'#857069',kind:PLAIN},()=>{const n=16,ring=(r,h)=>Array.from({length:n*2},(_,i)=>{const a=i/n*Math.PI,q=r*(i%2?.93:1);return [x+Math.sin(a)*q,h,z-Math.cos(a)*q]});k.sweep([ring(.47,y),ring(.45,y+2),ring(.38,y+5.1)]);k.cone(x,z,.38,.55,y+5.08,y+5.32,16);k.box(frame(x,z,turn),1.12,1.12,y+5.3,y+5.52)})}
    const beam=box(13.3,-4.3,17.7,4.3);body(beam,y+5.5,y+6.05,G,PLAIN);body(grow(beam,-.03),y+6.05,y+6.75,GRANITE,PLAIN);body(grow(beam,.12),y+6.02,y+6.1,G);body(grow(box(0,-4.3,17.7,4.3),.38),y+6.75,y+7.05,G);body(box(0,-4.25,13.4,4.25),6.3,y+6.76,GRANITE,ASHLAR)
    for(const [f,n] of [[front,7],[face(P(17.7,-4.3),P(13.3,-4.3)),4],[face(P(13.3,4.3),P(17.7,4.3)),4]])loose('#62544e',PLAIN,()=>{const o=f===front?.2:.0;for(let i=0;i<n;i++){const u=.4+(f.long-.8)*i/(n-1);for(const d of [-.2,0,.2])block(f,u+d-.07,u+d+.07,y+6.1,y+6.72,o+.05)}})
    k.using({ink:'#83827d',kind:PLAIN},()=>k.roof(frame(...P(8.85,0),turn),17.7,8.6,y+7.05,1.35,{over:.38,gable:{ink:'#84736c',kind:PLAIN}}));slant(front,y+7,1.4,.4,G,.22)
    // Alpha, the sign of Christ, omega.
    loose('#2a211e',PLAIN,()=>{const o=.24,q=(a,b)=>spot(front,wide/2+a,o,y+7.35+b),l=(a,b)=>k.beam(q(...a),q(...b),.05,.055);l([-1.05,0],[-.9,.36]);l([-.75,0],[-.9,.36]);l([-1,.13],[-.8,.13]);l([0,-.02],[0,.55]);l([-.2,.02],[.2,.36]);l([.2,.02],[-.2,.36]);l([0,.55],[.15,.5]);l([.15,.5],[.13,.38]);l([.13,.38],[0,.34]);l([.72,0],[.84,0]);l([.84,0],[.76,.2]);l([.76,.2],[.9,.36]);l([.9,.36],[1.04,.2]);l([1.04,.2],[.96,0]);l([.96,0],[1.08,0])})
    for(let i=0;i<7;i++)k.using({ink:i%2?'#6c5e58':'#7a6a63',kind:PLAIN},()=>k.solid(box(17.6,-3.55,17.95+i*.36,3.55),-1.6,y-i*.175-.01,{under:false}))
    for(const s of [-1,1]){body(s>0?box(17.6,3.6,20,4.75):box(17.6,-4.75,20,-3.6),-1.6,y-.02,GRANITE,ASHLAR);const [x,z]=P(18.9,s*4.17);vase(x,y,z,1.35,{ink:'#83716a',fill:'#4f7437'})}
    // A round lawn with small rose trees, a ring of gravel, yews on both sides, and the avenue of firs.
    const q=P(31.5,0);disc(...q,10.6,GRAVEL,.12,EARTH,7.2);lay(box(19,-3.6,22.6,3.6),GRAVEL,.13);disc(...q,7.3,'#5f8340',.14,LEAVES);const l=arc(...q,7.2,0,360,24);hedge([...l,l[0]],.2,.25)
    for(let i=0;i<9;i++){const a=i*40/57.2958,x=q[0]+Math.sin(a)*(i%2?5.8:4.6),z=q[1]-Math.cos(a)*(i%2?5.8:4.6),h=ground(x,z);loose('#5a4a38',PLAIN,()=>k.cone(x,z,.05,.04,h,h+1.3,5,{under:false}));loose('#5b8a3a',LEAVES,()=>{k.cone(x,z,.25,.55,h+1.2,h+1.5,7);k.cone(x,z,.55,.2,h+1.5,h+1.95,7,{under:false})})}
    for(const [u,v,h] of [[18.5,7.6,10],[14,8,12],[9,8,12],[23.5,11.5,11],[3.5,10.5,13]])for(const s of [-1,1])p.tree(...P(u,s*v),{kind:'fir',h,ink:s*u%2>0?'#2b4328':'#304a2b'})
    const line=[[-258.5,-246],[-252,-187],[-244,-105],[-237,-40]];for(let i=1;i<line.length;i++){const f=face(line[i-1],line[i]),n=Math.round(f.long/6.5);for(let j=0;j<n;j++)for(const s of [-1,1])p.tree(...f.at((j+.5)*f.long/n,s*4.4),{kind:'spruce',h:12+k.roll()*5,ink:['#2f4a2c','#2b4328','#385434'][Math.floor(k.roll()*3)]})}
  })

  k.using(story(['High Bridge','Hohe Brücke'],['A bridge of cast iron, more than 200 years old, at the northern end of the carp pond. From here one sees the palace mirrored in the water.','Eine Brücke aus Gusseisen, über 200 Jahre alt, am nördlichen Ende des Karpfenteichs. Von hier sieht man das Schloss, das sich im Wasser spiegelt.']),()=>{
    const f=face([-70.4,-535.5],[-49.4,-537.3]),L=f.long,c=L/2,h=u=>1.32-1.35*((u-c)/c)**2,q=(u,o,y)=>spot(f,u,o,y),n=20,w=1.85
    k.using({ink:'#8b7d6c',kind:WOOD},()=>{for(let i=0;i<n;i++){const a=L*i/n,b=L*(i+1)/n;k.quad(q(a,w,h(a)),q(b,w,h(b)),q(b,-w,h(b)),q(a,-w,h(a)));k.quad(q(a,-w,h(a)-.2),q(b,-w,h(b)-.2),q(b,w,h(b)-.2),q(a,w,h(a)-.2))}})
    k.using({ink:RED,kind:PLAIN},()=>{for(const o of [-w,w])for(let i=0;i<n;i++){const a=L*i/n,b=L*(i+1)/n;k.beam(q(a,o,h(a)-.02),q(b,o,h(b)-.02),.1,.46);k.beam(q(a,o*1.04,h(a)-.28),q(b,o*1.04,h(b)-.28),.22,.1)}})
    // Arched ribs in three rings, struts that lean outwards, hoops between them.
    const foot=6.3,rib=(u,t)=>{const e=(u-c)/foot;return .62-t*.02-(2.15-t*.62)*e*e};loose('#6b3534',IRON,()=>{for(const o of [-1.75,-.9,0,.9,1.75]){for(let t=0;t<3;t++)for(let i=0;i<12;i++){const a=c-foot-t*.75+(foot+t*.75)*2*i/12,b=a+(foot+t*.75)*2/12;k.beam(q(a,o,Math.min(h(a)-.3,rib(a,t))),q(b,o,Math.min(h(b)-.3,rib(b,t))),.09,.12)}
      for(const s of [-1,1])for(let i=0;i<6;i++){const a=c+s*(2.2+i*.8),b=a+s*(.5+i*.14);k.beam(q(a,o,rib(a,0)),q(b,o,h(b)-.3),.07,.09)}}
      for(const s of [-1,1])for(const u of [3.4,5.2])k.beam(q(c+s*u,-1.75,rib(c+s*u,0)),q(c+s*u,1.75,rib(c+s*u,0)),.08,.08)})
    loose(RED,IRON,()=>{for(const o of [-w,w]){const posts=Array.from({length:12},(_,i)=>.4+(L-.8)*i/11);for(const u of posts){k.cone(...f.at(u,o),.07,.045,h(u)+.1,h(u)+1.15,6);k.cone(...f.at(u,o),.07,.01,h(u)+1.12,h(u)+1.32,5);for(let i=0;i<10;i++){const r=a=>q(u+Math.cos(a)*.17,o,h(u)+.76+Math.sin(a)*.3);k.beam(r(i*.628),r(i*.628+.628),.025,.025)}}for(let i=1;i<12;i++)for(const y of [.45,.78,1.1])k.beam(q(posts[i-1],o,h(posts[i-1])+y),q(posts[i],o,h(posts[i])+y),.035,.035)}})
    for(const s of [-1,1]){const a=c+s*6.35,b=c+s*10.6;k.using({ink:'#8f9084',kind:ASHLAR},()=>{k.solid([f.at(a,-2.3),f.at(b,-2.3),f.at(b,2.3),f.at(a,2.3)],-3.2,-1.35);for(const o of [-2.05,2.05])k.sweep([[a+s*.2,-1.2],[c+s*8.4,h(c+s*8.4)-.15],[b,-.1]].map(([u,y])=>[q(u,o-.25,-3),q(u,o+.25,-3),q(u,o+.25,y),q(u,o-.25,y)]));k.solid([f.at(c+s*8.2,-1.8),f.at(b,-1.8),f.at(b,1.8),f.at(c+s*8.2,1.8)],-3,h(b)-.22)})}
  })

  /** A plain bridge from a to b: planks, beams, railings with posts. */
  const bridge=(a,b,w=2.6,ink='#77695a',rise=.35)=>{const f=face(a,b),L=f.long,y0=ground(...f.at(-1.2))+.12,y1=ground(...f.at(L+1.2))+.12,h=u=>y0+(y1-y0)*u/L+rise*(1-(2*u/L-1)**2),q=(u,o,y)=>spot(f,u,o,h(u)+y),n=6
    k.using({ink,kind:WOOD},()=>{for(let i=0;i<n;i++){const s=L*i/n,t=L*(i+1)/n;k.quad(q(s,w/2,0),q(t,w/2,0),q(t,-w/2,0),q(s,-w/2,0));for(const o of [-w/2,w/2])k.beam(q(s,o,-.16),q(t,o,-.16),.16,.3)}});loose(ink,WOOD,()=>{for(const o of [-w/2,w/2]){const m=Math.max(2,Math.round(L/1.7));for(let i=0;i<=m;i++)k.beam(q(L*i/m,o,-.2),q(L*i/m,o,1.05),.1,.1);for(let i=0;i<n;i++)for(const y of [.5,1])k.beam(q(L*i/n,o,y),q(L*(i+1)/n,o,y),.07,.09)}})
    for(const u of [0,L])k.using({ink:GREY,kind:BRICK},()=>k.solid([f.at(u-.7,-w/2-.3),f.at(u+.7,-w/2-.3),f.at(u+.7,w/2+.3),f.at(u-.7,w/2+.3)],-3.2,h(u)-.3))}
  k.using(story(['Bridges of the park','Brücken im Park'],['Ditches fed by the Spree make islands of large parts of the park. Their small bridges are drawn in simple forms.','Gräben mit Spreewasser machen große Teile des Parks zu Inseln. Ihre kleinen Brücken sind in einfachen Formen gezeichnet.']),()=>{
    for(const [a,b,w] of [[[-23,-566.3],[-19.9,-577],3],[[16.9,-556.6],[13.9,-570.5],3],[[-99,-263.6],[-98.5,-257.9],3.4],[[32.8,-255.8],[32.2,-262.3],3],[[52,-250.3],[51.2,-238],3.4],[[-368.7,-386.5],[-369.1,-392.3]],[[-392.2,-619.3],[-393,-627.1]],[[-494,-607.1],[-488.5,-619.1]],[[-118.8,-782],[-123.9,-783.4]],[[-69.6,-825.2],[-72,-831]]])bridge(a,b,w)
  })
  k.using(story(['Luise Island','Luiseninsel'],['The island bears the name of Queen Luise. Bronze copies of ancient statues stand on it, among them the Venus de\' Medici and Cupid with his bow.','Die Insel trägt den Namen der Königin Luise. Auf ihr stehen bronzene Nachbildungen antiker Statuen, darunter die Venus Medici und Amor mit dem Bogen.']),()=>{
    bridge([-140.1,-324.1],[-130.1,-328.8],2.4,'#8a7f70',.5)
    people([-180,plinth(-180,-408.6,.75,1.35,'#a08d76'),-408.6],1.6,150,{ink:BRONZE});const y=plinth(-165.3,-320.9,.7,1.3,'#a08d76');people([-165.3,y,-320.9],1.4,110,{ink:BRONZE,arm:true});loose(BRONZE,PLAIN,()=>k.beam([-164.9,y+.5,-320.6],[-164.6,y+1.5,-320.5],.04))
  })
  k.using(story(['Ildefonso group','Ildefonso-Gruppe'],['Two youths, perhaps Castor and Pollux, or Sleep and Death. A cast after the ancient marble group in the Prado in Madrid.','Zwei Jünglinge, vielleicht Castor und Pollux oder Schlaf und Tod. Ein Abguss nach der antiken Marmorgruppe im Prado in Madrid.'],true),()=>{const y=plinth(-39.4,-541,1.3,1.2,'#9a9184',10);for(const s of [-1,1])figure(-39.4+s*.38,y,-541,1.65,{ink:'#5b6659',turn:190,arm:s>0,n:9})})
  k.using(story(['Terrace at the carp pond','Terrasse am Karpfenteich'],['White figures of children and vases stand on piers where the steps lead down to the water. Railings of cast iron join the piers at both ends.','Weiße Kinderfiguren und Vasen stehen auf Pfeilern, wo die Stufen zum Wasser führen. Geländer aus Gusseisen verbinden die Pfeiler an beiden Enden.'],true),()=>{
    const list=[[-52,-223.3,1],[-44.6,-229.9,0],[-44.7,-231.8,0],[-42.7,-232,1],[-37.8,-232.7,0],[-32.5,-233.2,0],[-27.3,-233.6,0],[-22.4,-234.1,0],[-17.5,-234.5,1],[-15.5,-234.6,0],[-15.4,-232.8,0],[-7,-227.8,1]]
    list.forEach(([x,z,urn],i)=>{const y=plinth(x,z,.62,1.15,'#75695c',6);loose(MARBLE,PLAIN,()=>k.box(frame(x,z,6),.6,.5,y,y+.12));if(urn){vase(x,y+.1,z,1.15,{ink:MARBLE});loose(MARBLE,PLAIN,()=>k.cone(x,z,.09,.02,y+1.2,y+1.45,6))}else people([x,y+.12,z],1.15,i<5?160:200,{ink:MARBLE,arm:i%3===0})})
    for(const [a,b] of [[1,2],[2,3],[8,9],[9,10]]){const f=face(list[a],list[b]),y=ground(...list[a]);loose('#6f9fa0',IRON,()=>{for(const t of [.12,.92])k.beam(spot(f,.3,0,y+t),spot(f,f.long-.3,0,y+t),.08,.09);for(const u of [.25,.5,.75])k.cone(...f.at(f.long*u),.1,.16,y+.15,y+.55,6);for(const u of [.25,.5,.75])k.cone(...f.at(f.long*u),.16,.07,y+.55,y+.9,6)})}
    for(const [x,z] of [[-73.5,-215.5],[15.9,-224.3]])people([x,plinth(x,z,.6,1.2,'#a39c8e',6),z],1.6,350,{ink:MARBLE,arm:x>0})
  })
  k.using(story(['Minerva and the hedge rooms','Minerva und die Heckenzimmer'],['A straight path west of the beds leads through clearings cut into the wood, as the Baroque garden had them. Minerva stands in a round bed.','Ein gerader Weg westlich der Beete führt durch Lichtungen im Wald, wie sie der barocke Garten hatte. Minerva steht in einem runden Beet.'],true),()=>{
    const [x,z]=[-154.9,-1.5],bank=(a,b,turn)=>{const h=ground(a,b);loose('#eeeae0',WOOD,()=>{k.box(frame(a,b,turn),1.8,.5,h+.42,h+.5);const [c,d]=at(frame(a,b,turn),0,-.25);k.box(frame(c,d,turn),1.8,.07,h+.5,h+.95);for(const s of [-.7,.7])k.box(frame(...at(frame(a,b,turn),s,0),turn),.08,.45,h,h+.44)})}
    disc(x,z,13.4,GRAVEL,.08,EARTH,3.7);disc(x,z,3.9,'#4f6d38',.12,LEAVES);{const r=arc(x,z,3.8,0,360,18);hedge([...r,r[0]],.22,.3)}for(let i=0;i<26;i++){const a=i*2.4,r=1+i%5*.5,q=[x+Math.sin(a)*r,z-Math.cos(a)*r],h=ground(...q);loose(['#b85a6e','#d9c26a','#e4e0d4','#8a6aa0'][i%4],LEAVES,()=>k.cone(...q,.22,.08,h+.3,h+.6,5));loose('#547a3b',LEAVES,()=>k.cone(...q,.25,.2,h,h+.36,5,{under:false}))}
    figure(x,plinth(x,z,.8,1.5,'#a39c8e'),z,2.1,{ink:BRONZE,turn:180,arm:true,n:9});const y=ground(x,z)+1.5;loose(BRONZE,PLAIN,()=>{k.beam([x-.58,y,z+.1],[x-.58,y+2.7,z+.1],.04);k.cone(x,z,.19,.05,y+1.95,y+2.3,7)})
    for(const a of [70,110,250,290,20,340,160,200])bank(x+Math.sin(a/57.2958)*13,z-Math.cos(a/57.2958)*13,a+90)
    disc(-170.5,-167,11.2,GRAVEL,.08,EARTH,2.5);disc(-170.5,-167,2.6,'#3c3a2f',.12);for(let i=0;i<18;i++){const a=i*2.4,r=.5+i%4*.55,q=[-170.5+Math.sin(a)*r,-167-Math.cos(a)*r],h=ground(...q);loose(['#6d8a45','#8a4a5a','#5d7c3c'][i%3],LEAVES,()=>k.cone(...q,.3,.12,h,h+.5,5))}
    const ring=(cx,cz,r,gaps)=>{for(let a=0;a<360;a+=12)if(!gaps.some(g=>Math.abs((a+6-g+540)%360-180)<16))hedge(arc(cx,cz,r,a,a+12,1),.4,1.5)};ring(-170.5,-167,11.7,[0,180]);ring(x,z,14,[356,176])
    const {P,box}=own(-163.5,-84.5,174.3);for(let i=0;i<6;i++)for(let j=0;j<8;j++)lay(box(-8.6+i*17.2/6,-11.7+j*23.4/8,-8.6+(i+1)*17.2/6,-11.7+(j+1)*23.4/8),GRAVEL,.08);for(const s of [-1,1]){hedge([P(-9,s*2.6),P(-9,s*9),P(-12,s*11),P(-10.5,s*14.5),P(-7.5,s*12.1),P(7.5,s*12.1),P(10.5,s*14.5),P(12,s*11),P(9,s*9),P(9,s*2.6)],.4,1.6)}
  })
  k.using(story(['Water lilies','Seerosen'],['Water lilies cover the pond before its western shore in summer, as the aerial picture of 2025 shows.','Vor dem westlichen Ufer bedecken im Sommer Seerosen den Teich, wie das Luftbild von 2025 zeigt.'],true),()=>{
    const bed=[[-86,-414],[-78,-419],[-69,-408],[-71,-390],[-67,-374],[-62.5,-362],[-62,-341],[-68,-326],[-75,-318],[-80,-333],[-84,-342],[-78,-360],[-79,-400]];let i=0
    for(let x=-86;x<-61;x+=.95)for(let z=-420;z<-317;z+=.95){const a=x+k.roll()*.9,b=z+k.roll()*.9,y=ground(a,b);if(!within(bed,a,b)||y>-1.55||k.roll()<.2)continue;const r=.32+k.roll()*.3;loose(['#6d9440','#86a445','#5f8a3e','#a3b04a'][i++%4],LEAVES,()=>k.polygon(arc(a,b,r,k.roll()*70,360,5).reverse().map(([c,d])=>[c,y+.05+i%3*.01,d])));if(i%9===0)loose('#f4efe2',PLAIN,()=>k.cone(a,b,.05,.17,y+.06,y+.2,5))}
  })
}

/** Goes into the land of charlottenburg.js with region.js, which knows it as the second of two that share one id. */
export const castle={id:'charlottenburg',name:['Palace park of Charlottenburg','Schlosspark Charlottenburg'],spot:[13.2957,52.5216],zero:33,seed:11,usual:2025,garden:true,land:(x,z,natural)=>natural,build,
  marks:[[['Belvedere','Belvedere'],[-22.7,26,-662.6]],[['Mausoleum','Mausoleum'],[-264,17,-285]],[['High Bridge','Hohe Brücke'],[-59.9,5,-536.4]],[['Luise Island','Luiseninsel'],[-165,8,-355]],[['Carp pond','Karpfenteich'],[-20,3,-390]],[['Minerva','Minerva'],[-154.9,7,-1.5]]]}
