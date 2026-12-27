import {caps} from './caps.js'
import {face,mason,side} from './facade.js'
import {arc,ASHLAR,frame,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {props} from './props.js'
import {between,chance,nearest,ruins} from './ruin.js'

// Bran Castle in metres around 25.36722 E, 45.51497 N; level 0 is 797 m above the sea, about the height of the galleries of the court.
// Corners, heights and windows were measured in six photographs, whose cameras were solved together with the outline of OpenStreetMap.
const GREY='#b9b2a3',WHITE='#ddd6c7',STONE='#988b76',TRIM='#aaa08d',TILE='#94573f',OLD='#7f5443',OAK='#40352c',DARK='#2a2622',ROCK=['#a19b8e','#999386','#a9a294','#918b7e']
const A=[10.4,-10.1],B=[14.1,-6.8],C=[5.7,3.7],D=[2,.4],H0=[10.2,-9.4],K1=[-1.6,-22.4],K2=[-9.7,-28.7],KW=[-15.1,-19.6],KS=[-8.9,-14.9],AR=[-17.3,-32.1],N0=[-24.4,-28.6],N1=[-31.8,-22.7]
const F0=[-2.3,-1.6],F1=[4.6,3.8],Q=[[-13.7,2],[-6.6,6],[-2.6,-1.1],[-9.7,-5.1]],S0=[-29.8,-11.8],S1=[-15.6,-2.4],E0=[2.8,-2.6],E1=[-5,-10.8],E2=[-9.3,-5.4],TOWER=[-31.8,-18.1],ROUND=[-34.4,-16.5],STAIR=[-14.9,-1.2]
const COURT=[[-24,-17.4],[-17.6,-20.1],[-12.4,-17.2],KS,E1,E2,[-21,-9.9]]
const OUT=[A,B,C,F1,Q[1],Q[0],S1,S0,...arc(...ROUND,6.6,150,330,14),N0,AR,K2,K1,H0]
const HILL=between([[-12,-46,-28],[6,-38,-25],[15,-24,-19],[21,-8,-14],[14,7,-13.4],[4,13,-13.8],[-8,15,-14.3],[-17,9,-14.6],[-26,0,-15],[-38,-5,-15],[-45,-16,-16.5],[-43,-28,-19.5],[-34,-36,-24],[-24,-42,-28],[-62,0,-32],[-50,24,-33],[-20,34,-23],[4,34,-17],[30,-32,-21],[40,2,-10]],3)
function land(x,z,natural){
  const {d}=nearest(OUT,x,z,true)
  if(within(OUT,x,z))return d<1.2?-15.5:within(COURT,x,z)?-4.7:-6
  const t=Math.max(0,Math.min(1,(d-16)/44)),s=t*t*(3-2*t)
  return HILL(x,z)*(1-s)+natural*s
}
const story=(name,text)=>({item:{name,text}})

export function build(k,ground){
  const m=mason(k,{stone:GREY,trim:TRIM,roof:TILE,metal:'#4c4f50'}),{rows,block,loose}=m,{cap,spike}=caps(k,m),{crag}=ruins(k,ground),{roll}=k,p=props(k,ground)
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),wall=(ring,y0,y1,openings=[],o)=>k.solid(ring,y0,y1,{openings,...o}),on=(q,y)=>[q[0],q[1],y]
  const pane={n:1,w:.9,h:1.4,kind:'rect',over:false,back:'pane',deep:.35,sill:false,bars:[2,2,'#3a332c']},hole=(w,h,o)=>({n:1,w,h,kind:'rect',over:false,back:'dark',deep:.6,sill:false,...o}),flat=(w,h)=>hole(w,h,{kind:'round'})
  const step=(f,u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A chimney with the small tiled gable that most of them have here. turn: way of its ridge. */
  function flue(x,z,y0,y1,l=1,w=.75,turn=50,ink=GREY){
    const g=frame(x,z,turn);paint(ink,PLASTER,()=>wall(rect(g,l,w),y0,y1-.35))
    loose(ink,PLAIN,()=>wall(rect(g,l+.2,w+.2),y1-1.15,y1-1.02));loose('#24201c',PLAIN,()=>{wall(rect(g,l*.5,w+.03),y1-.9,y1-.5);wall(rect(g,l+.03,w*.5),y1-.9,y1-.5)})
    k.using({ink:TILE,kind:SLATE},()=>k.roof(g,l+.1,w,y1-.35,.55,{over:.16,gable:{ink,kind:PLASTER}}))
  }
  /** Tiles along the top of a wall, sloping outwards. */
  const coping=(f,u0,u1,y,out=.22,back=.55,ink=TILE)=>loose(ink,SLATE,()=>{const a=step(f,u0,y,out),b=step(f,u1,y,out),c=step(f,u1,y+.32,-back),d=step(f,u0,y+.32,-back);k.quad(a,b,c,d,[[0,0],[u1-u0,0],[u1-u0,.9],[0,.9]]);k.quad(d,c,b,a);k.quad(step(f,u0,y-.1,out),step(f,u1,y-.1,out),b,a);k.quad(step(f,u0,y-.1,out-.4),step(f,u1,y-.1,out-.4),step(f,u1,y-.1,out),step(f,u0,y-.1,out))})
  /** Beams of a timbered wall between u0 and u1, with braces in the pieces named. */
  function beams(f,u0,u1,y0,y1,{every=1.1,mid=.5,brace=[],ink=OAK,out=.07}={}){
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n,y=y0+(y1-y0)*mid
    loose(ink,WOOD,()=>{for(const h of [y0,y-.08,y1-.18])block(f,u0,u1,h,h+.18,out);for(let i=0;i<=n;i++){const u=Math.min(u1-.18,u0+i*e);block(f,u,u+.18,y0,y1,out)}for(const [i,s,low] of brace){const a=u0+i*e+.1,b=a+e-.1,lo=low?y0:y,hi=low?y:y1;k.beam(step(f,s>0?a:b,lo,out*.5),step(f,s>0?b:a,hi,out*.5),.15,.1)}})
  }
  /** Arches in a row before a wall, on small columns; every second foot may hang free. */
  function arcade(f,u0,u1,y0,y1,n,{hang=false,out=.2,ink='#c9c2b3'}={}){
    const e=(u1-u0)/n,r=e/2-.09,s=y1-r-.18
    loose('#8d8678',PLASTER,()=>block(f,u0,u1,y0,y1-.05,.02))
    loose(ink,PLAIN,()=>{
      for(let i=0;i<n;i++){const c=u0+(i+.5)*e,q=6;for(let j=0;j<q;j++){const a=Math.PI*(1-j/q),b=Math.PI*(1-(j+1)/q),x0=c+r*Math.cos(a),x1=c+r*Math.cos(b),h0=s+r*Math.sin(a),h1=s+r*Math.sin(b);k.quad(step(f,x0,h0,out),step(f,x1,h1,out),step(f,x1,y1,out),step(f,x0,y1,out));k.quad(step(f,x0,h0,0),step(f,x1,h1,0),step(f,x1,h1,out),step(f,x0,h0,out))}
        for(const [a,b] of [[c-e/2,c-r],[c+r,c+e/2]])k.quad(step(f,a,s,out),step(f,b,s,out),step(f,b,y1,out),step(f,a,y1,out))}
      for(let i=0;i<=n;i++){const u=Math.max(u0+.13,Math.min(u1-.13,u0+i*e)),[x,z]=f.at(u,out*.55);if(hang&&i%2===0){k.cone(x,z,.03,.2,s-.62,s-.18,8);block(f,u-.2,u+.2,s-.18,s,out+.05);continue}
        k.cone(x,z,.13,.13,y0+.22,s-.2,8);block(f,u-.18,u+.18,y0,y0+.24,out+.05);block(f,u-.2,u+.2,s-.2,s,out+.05)}
    })
  }
  /** Rounded merlons along a face; horns: taller ones with a hollow top at the ends named. */
  function crest(f,u0,u1,y,{every=1.05,thick=.55,horns=[],low=.45,wide=2.15}={}){
    const a=u0+(horns[0]?wide:0),b=u1-(horns[1]?wide:0),n=Math.round((b-a)/every),e=(b-a)/n,g=f.frame(f.long/2,-thick/2),c=u=>u-f.long/2
    for(let i=0;i<n;i++){const t=a+(i+.5)*e,r=[[c(t-e/2),y-.05],[c(t+e/2),y-.05],[c(t+e/2),y+low]];for(let j=0;j<=8;j++){const w=j/8*Math.PI;r.push([c(t+Math.cos(w)*(e/2-.05)),y+low+Math.sin(w)*(e/2-.05)])}r.push([c(t-e/2),y+low]);k.plate(g,r,[],thick)}
    for(const [i,t] of [[0,u0],[1,u1-wide]])if(horns[i]){const r=[[c(t),y-.05],[c(t+wide),y-.05]],h=y+1.62;for(let j=0;j<=5;j++){r.push([c(t+wide),y+.55+(h-y-.55)*j/5])}for(let j=0;j<=10;j++){const v=j/10;r.push([c(t+wide*(1-v)),h-Math.sin(v*Math.PI)*.95+(v<.5?-.12*(1-v*2):.2*(v*2-1))])}k.plate(g,r.filter((q,j)=>!j||Math.hypot(q[0]-r[j-1][0],q[1]-r[j-1][1])>.02),[],thick)}
  }
  /** Blocks with rough faces in courses over a face. */
  function rustic(f,y0,y1,{h=.52,w=.95,out=.13,skip=()=>false,ink=STONE}={}){
    const rowsOf=Math.round((y1-y0)/h),e=(y1-y0)/rowsOf,n=Math.max(1,Math.round(f.long/w)),l=f.long/n
    loose(ink,ASHLAR,()=>{for(let i=0;i<rowsOf;i++)for(let j=0;j<=n;j++){const a=Math.max(0,(j-(i%2?.5:0))*l)+.03,b=Math.min(f.long,(j+1-(i%2?.5:0))*l)-.03,y=y0+i*e+.03,t=y0+(i+1)*e-.03;if(b-a<.2||skip((a+b)/2,(y+t)/2))continue
      const o=out*(.8+.35*Math.abs(chance(j,i))),A_=[step(f,a,y,0),step(f,b,y,0),step(f,b,t,0),step(f,a,t,0)],B_=[step(f,a+.12,y+.1,o),step(f,b-.12,y+.1,o),step(f,b-.12,t-.1,o),step(f,a+.12,t-.1,o)];k.quad(...B_);for(let q=0;q<4;q++)k.quad(A_[q],A_[(q+1)%4],B_[(q+1)%4],B_[q])}})
  }

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The keep stands on the highest point of the rock. Its front to Wallachia has blind arcades and tall merlons, its roof slopes steeply towards the court. The arcades and the crown of merlons belong to the rebuilding of 1622 to 1625 under Prince Gabriel Bethlen. A bell turret of wood stands on the roof.','Der Bergfried steht auf der höchsten Stelle des Felsens. Zur Walachei zeigt er Blendarkaden und hohe Zinnen, sein Dach fällt steil zum Hof ab. Bögen und Zinnenkranz gehören zum Umbau von 1622 bis 1625 unter Fürst Gabriel Bethlen. Auf dem Dach steht ein hölzerner Glockenstuhl.']),()=>paint(GREY,PLASTER,()=>{
    const ne=face(K1,K2),sw=face(KW,KS),es=face(KS,K1),wn=face(K2,KW)
    const open=[...rows(ne,[[11.8,[2.9,7.3],flat(1.4,.75)],[8.6,[3.6,7],flat(.9,1.1)]]),...rows(sw,[[11.8,[2.7,5.9],flat(1.25,.7)],[8.8,[2.4],flat(1.3,.6)]]),...rows(es,[[12,[4],flat(.6,.9)],[9.6,[7],flat(.5,.7)]]),...rows(wn,[[10,[5],flat(.8,.8)]])]
    wall([K1,K2,KW,KS],-8,14,open)
    cap([[on(K2,22.6),on(K1,22.6),on(KS,14.3),on(KW,14.3)]],14,{ink:TILE,over:.35,skirt:{ink:GREY,kind:PLASTER}})
    // The wall with the arcades, a little before the roof, and its merlons.
    const band=ne.part(0,ne.long);wall([band.at(0,.08),band.at(ne.long,.08),band.at(ne.long,-.8),band.at(0,-.8)],18.2,23.1)
    loose(TRIM,PLAIN,()=>{for(const [y,o] of [[18.05,.3],[20.62,.26],[22.95,.26]]){block(ne,-.12,ne.long+.12,y,y+.2,o,-.9);block(ne,-.06,ne.long+.06,y-.12,y,o-.13,-.85)}})
    const up0=ne.part(0,ne.long,.06);wall([up0.at(0),up0.at(ne.long),up0.at(ne.long,-.8),up0.at(0,-.8)],13.9,18.2,rows(up0,[[15.7,[3,7.3],{...flat(1.2,1),deep:.04}]]))
    const f=ne.part(0,ne.long,.08);arcade(f,.12,f.long-.12,18.3,20.5,10,{hang:true});arcade(f,.12,f.long-.12,20.85,22.85,10);loose('#241f1a',GLASS,()=>{for(const u of [2.6,3.65,6.65,7.65])block(f,u-.2,u+.2,21.15,21.85,.03)})
    crest(f,0,f.long,23.1,{horns:[1,1],every:.98,low:.5,thick:.6})
    // The chimney shaft on the side of the court, and a second one on the roof.
    block(sw,3.65,5.05,7.4,16.6,.55);flue(...sw.at(4.35,-.1),16.2,18,1.35,1.1,sw.turn+90);flue(...sw.at(1.9,-1.4),14.8,18.6,.85,.75,sw.turn+90)
    loose(TRIM,PLAIN,()=>block(sw,0,sw.long,13.75,14,.16));loose(GREY,PLASTER,()=>{for(const [g,l] of [[es,es.long],[wn,wn.long]])block(g,0,l,-6,8,.05,-.2,.55)})
    // Bell turret of wood.
    const g=frame(-6.7,-23.9,ne.turn),s=t=>rect(g,t,t);paint('#5a4535',WOOD,()=>{wall(s(2.9),17.5,24);for(const [x,z] of s(2.6))k.box(frame(x,z,ne.turn),.2,.2,24,26.3);const r=s(2.6);r.forEach((q,i)=>{const e=face(r[(i+1)%4],q),l=e.long;for(const c of [l/3,l*2/3])k.box(frame(...e.at(c),ne.turn),.15,.15,24,26);for(let j=0;j<3;j++){const a=j*l/3;for(let w=0;w<4;w++){const t=w/4*Math.PI,u=(w+1)/4*Math.PI;k.beam(step(e,a+l/6-Math.cos(t)*l/6,25.35+Math.sin(t)*.42,0),step(e,a+l/6-Math.cos(u)*l/6,25.35+Math.sin(u)*.42,0),.12)}}block(e,-.1,l+.1,25.9,26.3,.1)})})
    const hat=s(4.9),up=s(3.4),tip=[-6.7,-23.9,29.9];k.using({ink:TILE,kind:SLATE},()=>{hat.forEach((q,i)=>{const n=(i+1)%4,V=(a,y)=>[a[0],y,a[1]];k.quad(V(hat[n],26.05),V(q,26.05),V(up[i],27),V(up[n],27));k.tri(V(up[n],27),V(up[i],27),[tip[0],tip[2],tip[1]],[[0,0],[3.4,0],[1.7,3]])});k.lid(hat,26.04,[],true)})
    spike(-6.7,29.8,-23.9,3.4);loose('#4c4f50',IRON,()=>{k.cone(-6.7,-23.9,.05,.3,30.3,30.65,8);k.cone(-6.7,-23.9,.3,.05,30.65,31,8);k.solid([[-6.7,-23.92],[-5.9,-23.32],[-5.9,-23.28],[-6.7,-23.88]],32.2,32.6)})
  }))
  // The low round house at the foot of the keep.
  paint(WHITE,PLASTER,()=>{const r=arc(-12.7,-16.6,2.5,0,360,20);wall(r,-6,6.9);k.using({ink:TILE,kind:SLATE},()=>k.cone(-12.7,-16.6,2.85,.4,6.8,8.8,20))})

  /* ---- Tower of squared stone ---- */
  k.using(story(['East tower','Ostturm'],['The eastern tower has a coat of stones with rough faces. The castle dates its beginnings to the 1440s, others give 1622 to 1625. Two boxes on corbels guard its foot.','Den östlichen Turm umgeben Steine mit rauen Flächen. Die Burg selbst datiert seine Anfänge in die 1440er Jahre, andere nennen 1622 bis 1625. Zwei Erker auf Kragsteinen schützen seinen Fuß.']),()=>paint(STONE,ASHLAR,()=>{
    const ring=[A,B,C,D],ne=face(B,A),se=face(C,B),sw=face(D,C),nw=face(A,D),bay=[2.3,9.8]
    wall(ring,-16,13.1,[...rows(ne,[[10.6,[2.5],hole(.6,1.1)]]),...rows(sw,[[10.3,[2.6],flat(.85,.6)]])])
    const free=f=>(u,y)=>y>8.5&&y<9.2||f===ne&&Math.abs(u-2.5)<.75&&y>10.2&&y<12.1||f===sw&&Math.abs(u-2.6)<.8&&y>9.9&&y<11.3||f===se&&y>8.6&&bay.some(b=>Math.abs(u-b)<1.4)||y>12.5
    rustic(ne,-16,8.6,{skip:free(ne)});rustic(se,-16,8.6,{skip:free(se)});rustic(sw,-1,8.6,{skip:free(sw)});for(const f of [ne,se,sw])rustic(f,9.2,12.5,{skip:free(f),h:.6,w:1.1,out:.1});rustic(nw.part(0,1.6),-6,8.6);
    loose(TRIM,PLAIN,()=>{for(const f of [ne,se,sw,nw]){block(f,-.2,f.long+.2,8.65,8.9,.24);block(f,-.12,f.long+.12,8.9,9.05,.14);block(f,-.15,f.long+.15,12.65,12.85,.14);block(f,-.3,f.long+.3,12.85,13.1,.3)}})
    for(const u of bay){block(se,u-1.1,u+1.1,8.95,11.2,.95);loose(STONE,PLAIN,()=>{for(const v of [-.9,0,.9])for(let i=0;i<3;i++)block(se,u+v-.18,u+v+.18,7.55+i*.47,8.04+i*.47,.32*(i+1));block(se,u-1.2,u+1.2,11.2,11.4,1.05)});loose('#241f1a',GLASS,()=>block(se,u-.22,u+.22,9.9,10.5,.97))}
    const T0=[10.9,-6.9],T1=[4.7,.7];cap([[on(A,13.2),on(B,13.2),on(T0,17.6)],[on(B,13.2),on(C,13.2),on(T1,17.5),on(T0,17.6)],[on(C,13.2),on(D,13.2),on(T1,17.5)],[on(D,13.2),on(A,13.2),on(T0,17.6),on(T1,17.5)]],13.05,{ink:TILE,over:.45})
    spike(...[10.4,17.5,-6.3],2.4);flue(8,-6.4,14.2,17.6,1,.7,130,STONE);flue(3.6,-.9,14,17.7,.9,.7,40);flue(9.6,-1.3,13.6,16,.75,.6,40);flue(5.6,1.2,14,17,.6,.5,40)
  }))

  /* ---- The hall towards the pass ---- */
  k.using(story(['Halls and rooms of Queen Marie','Säle und Räume der Königin Maria'],['The east range holds the halls. From 1920 to 1932 the architect Karel Liman turned the fort into a summer residence for Queen Marie of Romania, with a balcony over the rock and a timbered upper floor.','Der Ostflügel birgt die Säle. Von 1920 bis 1932 machte der Architekt Karel Liman aus der Festung eine Sommerresidenz für Königin Maria von Rumänien, mit Balkon über dem Felsen und Fachwerkgeschoss.']),()=>paint(WHITE,PLASTER,()=>{
    const f=face(H0,K1),L=f.long,e=face(E2,E1)
    wall([H0,K1,KS,E1,E0,[7.2,-6]],-9,7.8,[...rows(f,[[-3.3,[2.5,6.4,11,13.4],{...pane,w:1.15,h:1.45}],[1.2,[1.6,4.6,13],{...pane,w:1.15,h:1.55}],[5.2,[3.1,6.7],hole(.8,1.6,{back:'door'})],[4.9,[11],{...pane,w:.8,h:1.3}],[5.2,[14.6,16.8],hole(.6,.9)],[3.9,[15.4],flat(.5,.7)]])])
    // Balcony of stone.
    loose(TRIM,PLAIN,()=>{block(f,1.8,7.2,3.35,3.65,1.15);for(const u of [2.1,3.75,5.4,6.9])for(let i=0;i<3;i++)block(f,u-.2,u+.2,2.45+i*.3,2.77+i*.3,.36*(i+1));block(f,1.8,7.2,5.1,5.3,1.18,.98);for(const u of [1.8,7])block(f,u,u+.2,3.6,5.3,1.18);for(let i=0;i<=8;i++){const u=1.8+i*.65;block(f,u,u+.2,3.6,5.2,1.13,1)}});loose(GREY,PLASTER,()=>{block(f,1.85,7.15,3.6,5.12,1.08,1.02);block(f,1.8,1.9,3.6,5.12,1.1);block(f,7.1,7.2,3.6,5.12,1.1)})
    // Roof: its ridge runs from the stone tower to the keep.
    const R=u=>f.at(u,-5),I=u=>f.at(u,-10.2),y=7.9
    cap([[on(f.at(0),y),on(f.at(8.8),y),on(R(8.8),15),on(R(0),15)],[on(f.at(8.8),y),on(f.at(9.9),10.9),on(R(11.6),15),on(R(8.8),15)],[on(f.at(9.9),10.9),on(f.at(L),10.9),on(R(L),15),on(R(11.6),15)],[on(R(0),15),on(R(8.8),15),on(I(8.8),9.4),on(I(0),9.4)],[on(R(8.8),15),on(R(11.6),15),on(I(11.6),9.4),on(I(8.8),9.4)],[on(R(11.6),15),on(R(L),15),on(I(L),9.4),on(I(11.6),9.4)]],7.75,{ink:OLD,over:.6,skirt:{ink:WHITE,kind:PLASTER}})
    loose(OAK,WOOD,()=>{for(let i=0;i<9;i++){const u=.35+i*1.02;block(f,u,u+.18,6.1,7.75,.14);k.beam(step(f,u+.09,6.2,.1),step(f,u+.09,7.6,.6),.16)}block(f,0,8.8,7.62,7.8,.45,.25)})
    // Upper floor in timber framing.
    const t=f.part(8.6,L,.32);paint('#e3d7bd',PLASTER,()=>k.plate(t.frame(t.long/2,-.2),[[-t.long/2,7.75],[t.long/2,7.75],[t.long/2,10.95],[-t.long/2+1.4,10.95]],[],.4))
    loose(OAK,WOOD,()=>{const l=t.long;for(const [a,b] of [[7.7,7.95],[9.15,9.3]])block(t,a>8?.65:0,l,a,b,.09);block(t,1.3,l,10.75,10.98,.12);k.beam(step(t,.05,7.8,.05),step(t,1.4,10.9,.05),.2,.12)
      for(const u of [2.2,3.1,4.3,5.4,6.5,7.1,8,l-.2])block(t,u,u+.18,7.8,10.9,.09);for(const [a,b,c,d] of [[1,8,1.6,9.1],[2.4,9.1,3,8],[3.3,8,4.2,9.1],[5.5,8,6.4,9.1],[6.4,8,5.6,9.1],[7.2,9.1,7.9,8],[4.5,9.3,5.4,10.7],[5.4,9.3,4.5,10.7]])k.beam(step(t,a,b,.05),step(t,c,d,.05),.16,.1);for(let i=0;i<9;i++)block(t,i*1.1,i*1.1+.2,7.45,7.72,.18,-.3)})
    loose('#39424a',GLASS,()=>{for(const [a,b] of [[2.35,4.3],[7.25,8.05],[8.15,9]])block(t,a,b,9.3,10.75,.03)});loose(OAK,WOOD,()=>{for(const u of [2.85,3.35,3.85,7.6,8.55])block(t,u,u+.07,9.3,10.75,.06);for(const [a,b] of [[2.35,4.3],[7.25,9]])block(t,a,b,9.95,10.02,.06)})
    // Broad dormer and the great chimney.
    const d=f.part(2.3,5.1,-.9);loose(TILE,SLATE,()=>{k.quad(step(d,-.3,10.7,.35),step(d,3.1,10.7,.35),step(d,2.7,12.1,-1.9),step(d,.1,12.1,-1.9),[[0,0],[3.4,0],[3,2.4],[.4,2.4]]);k.quad(step(d,.1,12.06,-1.9),step(d,2.7,12.06,-1.9),step(d,3.1,10.62,.35),step(d,-.3,10.62,.35))});loose(OLD,SLATE,()=>{for(const u of [.1,2.7]){k.tri(step(d,u,9.2,.02),step(d,u,10.7,.02),step(d,u,12,-1.7),[[0,0],[0,1.4],[1.7,2.4]]);k.tri(step(d,u,12,-1.7),step(d,u,10.7,.02),step(d,u,9.2,.02),[[1.7,2.4],[0,1.4],[0,0]])}});loose(OAK,WOOD,()=>{block(d,.1,2.7,9.1,10.7,.03,-.5);});loose('#39424a',GLASS,()=>{for(let i=0;i<4;i++)block(d,.25+i*.6,.75+i*.6,9.35,10.5,.05)})
    flue(...f.at(8.7,-1.5),8.6,14.9,2,1,f.turn,GREY);flue(...f.at(8.4,-2.6),12,15.5,.9,.9,f.turn);flue(...I(13.5),9,16,1,.8,40);flue(...I(3),9,14.6,.9,.7,40)
    // Middle part up to the terrace behind the merlons.
    paint(GREY,PLASTER,()=>wall([E0,E1,E2,Q[3],Q[2],F0,F1,D],-9,8.3,[...rows(e,[[4.6,[1.6,4.6],flat(1.9,1.7)],[1,[1.2,3,4.8],{...pane,w:.8,h:1.1}],[-4.6,[1.6,4.4],hole(2.2,3.4,{kind:'round',deep:1})]])],{top:['#8d8577',PAVING]}))
    const v=[[-3.4,-7.4],[-.2,-4.9],[-2.2,-2.3],[-5.4,-4.8]];paint('#e3d7bd',PLASTER,()=>wall(v,8.2,11.7));v.forEach((q,i)=>{const g=face(v[(i+1)%4],q);beams(g,0,g.long,8.4,11.7,{every:1.3,brace:[[0,1,1]]});loose('#39424a',GLASS,()=>block(g,.4,g.long-.4,10.1,11.4,.03))});cap([0,1,2,3].map(i=>[on(v[i],11.8),on(v[(i+1)%4],11.8),[-2.8,-4.85,13.9]]),11.65,{ink:TILE,over:.6})
  }))

  /* ---- Front above the gate ---- */
  k.using(story(['Stepped front','Staffelwand'],['The front above the path up has merlons with loopholes. From 1622 to 1625 Prince Gabriel Bethlen had the gate side rebuilt.','Die Front über dem Aufweg trägt Zinnen mit Scharten. Von 1622 bis 1625 ließ Fürst Gabriel Bethlen die Torseite erneuern.']),()=>paint(WHITE,PLASTER,()=>{
    const f=face(F0,F1),box=(u0,u1,y0,y1,open,o=.3,b=-.5)=>wall([f.at(u0,o),f.at(u1,o),f.at(u1,b),f.at(u0,b)],y0,y1,open),g=f.part(0,f.long,.3),big={...pane,w:1.1,h:1.55,deep:.22}
    box(-.2,f.long+.1,-16,.9,[...rows(g,[[-2.2,[2.3,5.2],big],[-6.6,[4.2],{...pane,w:1.2,h:2}],[-6.8,[1.6],hole(1.1,2,{kind:'round'})]])],.45,-1.6);coping(f.part(0,f.long,.3),-.2,f.long+.1,.85,.28,.3)
    box(-.2,7.9,.9,5,[...rows(g,[[1.9,[2.1,5.1],big]])]);box(-.2,6.5,5,8.5,[...rows(g,[[5.7,[.7,3.6],{...pane,w:1,h:1.35,kind:'round',deep:.22}]])]);coping(f.part(6.4,8,.3),0,1.55,5,.25,.5)
    for(const [a,b,t] of [[-1,.95,10],[1.7,3.15,9.8],[3.95,6.5,9.8]]){box(a,b,8.45,t,[...rows(g,[[8.75,[(a+b)/2],hole(.16,.7)]])]);coping(f.part(a,b,.3),-.12,b-a+.12,t,.2,.95)}
    loose('#8b8f90',IRON,()=>k.beam(step(f,6.5,7,.5),step(f,8.9,5.4,.5),.14));grid(f.part(0,f.long,.45),4.2,-6.8,1.7,2.5)
    // Corner towards the stone tower.
    wall([f.at(f.long-.4,.4),[6.3,4.7],C,D],-16,.4);loose(TILE,SLATE,()=>{const a=f.at(f.long-.6,.5),b=[6.5,4.9];k.quad([a[0],.3,a[1]],[b[0],.3,b[1]],[C[0]+.1,1.3,C[1]-.2],[4.4,1.3,2.9]);});m.quoins(f.part(0,f.long,.45),f.long,-15,-5,{ink:STONE,w:1,h:.6})
  }))
  function grid(f,u,y,w,h){loose('#2f2c29',IRON,()=>{for(let i=0;i<=7;i++)k.beam(step(f,u-w/2+w*i/7,y,.28),step(f,u-w/2+w*i/7,y+h,.28),.035);for(let i=0;i<=9;i++)k.beam(step(f,u-w/2,y+h*i/9,.28),step(f,u+w/2,y+h*i/9,.28),.035);for(const a of [-w/2,w/2])for(const b of [.1,h-.1])k.beam(step(f,u+a,y+b,0),step(f,u+a,y+b,.3),.05)})}

  /* ---- Square tower ---- */
  k.using(story(['Square tower','Viereckiger Turm'],['Under its two roofs lies a row of small windows. Painted inscriptions run along the side above the path.','Unter seinen zwei Dächern liegt eine Reihe kleiner Fenster. An der Seite über dem Weg stehen gemalte Inschriften.']),()=>paint(WHITE,PLASTER,()=>{
    const f=face(Q[0],Q[1]),s=face(Q[1],Q[2]),big={...pane,w:1.1,h:1.5}
    wall(Q,-16,5.3,[...rows(f,[[3.3,[4.3],hole(1,1.55,{back:'door'})],[-.6,[2.8,5.9],big],[-4.8,[2.4],{...pane,w:1.1,h:1.1,kind:'round'}],[-2.9,[4.3],hole(.35,.4)],[-8.7,[2.9,6.2],{...pane,w:1,h:1.35,kind:'round',deep:.8}],[-4.9,[5.9],flat(1.2,.7)]]),...rows(s,[[2.9,[4.6],hole(1,1.4,{back:'door'})],[-.7,[3],{...pane,w:.9,h:1.2}],[-3.6,[2.7],hole(.45,.5)],[-5,[1.2],hole(.7,.7)]])])
    for(const [g,l] of [[f,f.long],[s,s.long]]){coping(g,-.1,l+.1,2.25,.24,.02);loose(TRIM,PLAIN,()=>{block(g,-.05,l+.05,2.02,2.2,.13);block(g,-.05,l+.05,4.95,5.25,.16)})}coping(f,-.1,f.long+.1,-6.95,.24,.02)
    // Faded letters on the side wall.
    loose('#a59f92',PLAIN,()=>{for(const [y,a,b] of [[3.95,1,7.4],[.95,2.2,7.2],[.35,4.4,7.4],[-.1,4.4,7.3],[-.55,4.3,7.4],[-1,4.5,7.2]])for(let u=a;u<b;u+=.24+Math.abs(chance(u,y))*.12)if(chance(u*3,y)>-.7)block(s,u,u+.11,y,y+.26,.012)})
    const c=q=>Q.map(([x,z])=>[-8.15+(x+8.15)*q,.45+(z-.45)*q]).reverse(),mid=c(.7),V=(q,y)=>[q[0],y,q[1]]
    k.using({ink:TILE,kind:SLATE},()=>{const o=c(1.17);o.forEach((q,i)=>{const n=(i+1)%4;k.quad(V(o[n],4.75),V(q,4.75),V(mid[i],7),V(mid[n],7))});k.lid(o,4.72,[],true)})
    wall(mid,5.2,8);mid.forEach((q,i)=>{const g=face(mid[(i+1)%4],q);loose('#39424a',GLASS,()=>block(g,g.long/2-1.75,g.long/2+1.75,7.08,7.75,.04));loose(OAK,WOOD,()=>{for(let j=0;j<=6;j++)block(g,g.long/2-1.8+j*.58,g.long/2-1.68+j*.58,7,7.85,.08);block(g,g.long/2-1.8,g.long/2+1.8,7,7.1,.08)})})
    k.using({ink:TILE,kind:SLATE},()=>{const o=c(.8),u=c(.62);o.forEach((q,i)=>{const n=(i+1)%4,w=Math.hypot(q[0]-o[n][0],q[1]-o[n][1]);k.quad(V(o[n],7.75),V(q,7.75),V(u[i],8.75),V(u[n],8.75));k.tri(V(u[n],8.75),V(u[i],8.75),[-8.15,13.9,.45],[[0,0],[w*.73,0],[w*.36,5.7]])});k.lid(o,7.73,[],true)});spike(-8.15,13.8,.45,2)
    flue(-10.6,-6.2,-1,12.8,1.3,1,30);flue(-11.6,-6.9,4,11.8,.8,.8,30)
  }))
  k.using(story(['Stair tower','Treppenturm'],['A narrow stair winds up in the round tower beside the gate.','Im runden Turm neben dem Tor windet sich eine schmale Treppe hinauf.']),()=>paint('#d8cdb4',PLASTER,()=>{
    const [x,z]=STAIR,w=(b,y,o)=>[side(x,z,1.95,b,1).at(.5),y,'round',.75,1.25,.35,o]
    k.solid(arc(x,z,1.95,0,360,24),-16,3,{openings:[w(215,-1.6,'pane'),w(235,-5.5,'pane'),w(200,-9,'pane')]});loose(TRIM,PLAIN,()=>{k.cone(x,z,2,2.25,2.65,3,24);k.cone(x,z,2.1,2.1,-7.3,-7.05,24)})
    k.using({ink:TILE,kind:SLATE},()=>{k.cone(x,z,2.75,2,2.95,4.1,16);k.cone(x,z,2,0,4.1,8.2,16)});spike(x,8.1,z,1.6)
    const [a,b]=[x-1.55,z+.75];k.box(frame(a,b,30),1.1,1.1,3.2,4.9);loose('#39424a',GLASS,()=>k.box(frame(a,b,30),.7,1.14,4,4.7));k.using({ink:TILE,kind:SLATE},()=>k.cone(a,b,1.05,0,4.9,6.5,8));spike(a,6.4,b,.9)
  }))

  /* ---- Round tower with its bastion ---- */
  k.using(story(['Round tower','Runder Turm'],['The round tower with its high pointed roof looks to the north-west. A half-round bastion lies around its foot.','Der runde Turm mit dem hohen Spitzdach blickt nach Nordwesten. Um seinen Fuß liegt eine halbrunde Bastei.']),()=>paint(GREY,PLASTER,()=>{
    const [x,z]=TOWER,[bx,bz]=ROUND,R=6.6,w=(b,y,kind,wide,h,o='dark')=>[side(bx,bz,R,b,1).at(.5),y,kind,wide,h,.6,o]
    const ring=[...arc(bx,bz,R,150,330,26),[-27.5,-22.5],[-27,-14]]
    k.solid(ring,-5,2.2,{openings:[w(212,-.3,'round',.7,1.1),w(200,-1.1,'round',.7,1.1),w(226,-.3,'rect',.55,1),w(197,-3.6,'rect',.8,1.3),w(250,-.2,'rect',.55,1.3),w(262,-.3,'rect',.55,1.2),w(285,.1,'round',.6,.9),w(300,-.3,'round',.8,1.1),w(306,-2.7,'round',.9,1.2),w(275,-4.4,'round',.9,1.4)]})
    // The plaster has gone from the lower part.
    paint('#b3a896',RUBBLE,()=>k.solid(ring,-19,-5,{out:.7}));loose('#a5694f',RUBBLE,()=>{for(const [b,y,a,h] of [[288,-4,1.6,1.4],[300,-4.8,2.2,1],[262,-6,.7,2.6],[236,-2,.4,1.4],[208,-1.4,.35,1]]){const f=side(bx,bz,R+.02,b,a);block(f,0,a,y,y+h,.05)}})
    const eave=arc(bx,bz,R+.35,140,340,28),V=(q,y)=>[q[0],y,q[1]],top=q=>{const a=Math.atan2(q[0]-x,z-q[1]);return [x+Math.sin(a)*3.45,z-Math.cos(a)*3.45]}
    k.using({ink:TILE,kind:SLATE},()=>{const all=[[-27.3,-11],...eave,[-28,-25]];for(let i=0;i<all.length-1;i++){const p0=all[i],p1=all[i+1],a=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);k.quad(V(p1,1.95),V(p0,1.95),V(top(p0),7),V(top(p1),7),[[0,0],[a,0],[a*.8,6],[a*.2,6]])}k.lid([...all,[-27,-18]],1.92,[],true)})
    k.solid(arc(x,z,3.45,0,360,28),0,8.4,{openings:[60,140,196,330].map(b=>[side(x,z,3.45,b,1).at(.5),6.1,'rect',.75,.95,.35,'pane'])});loose(TRIM,PLAIN,()=>{k.cone(x,z,3.5,3.62,7.9,8.1,28);k.cone(x,z,3.62,3.85,8.35,8.75,28)})
    k.using({ink:TILE,kind:SLATE},()=>{k.cone(x,z,4.1,3.35,8.7,9.9,16);k.cone(x,z,3.35,.12,9.9,19.5,16)});loose('#b4694c',PLAIN,()=>{for(let i=0;i<16;i++){const a=(i+.5)/16*6.2832,q=(r,y)=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];k.beam(q(4.08,8.8),q(3.36,9.95),.2,.16);k.beam(q(3.36,9.95),q(.15,19.4),.2,.16)}})
    loose('#4c4f50',IRON,()=>{k.cone(x,z,.3,.12,19.2,19.9,10);k.cone(x,z,.05,.33,20.2,20.6,8);k.cone(x,z,.33,.05,20.6,21,8)});spike(x,19.5,z,4)
    flue(-37.4,-20.4,1,9.4,1.2,.9,20);flue(-37.4,-12.7,1,7.6,1.2,.9,110);flue(-34.4,-22.1,1,11.6,1.2,.9,20);flue(-29.6,-13.4,2,6.6,.7,.7,60)
    // Broad low window in the roof.
    const f=side(bx,bz,R-1.3,276,4.6);loose(OLD,SLATE,()=>{k.quad(step(f,-.5,4.5,.5),step(f,5.1,4.5,.5),step(f,4.6,5.6,-1.9),step(f,0,5.6,-1.9),[[0,0],[5.6,0],[5,2.5],[.5,2.5]]);k.quad(step(f,0,5.55,-1.9),step(f,4.6,5.55,-1.9),step(f,5.1,4.42,.5),step(f,-.5,4.42,.5))});loose(OAK,WOOD,()=>{block(f,0,4.6,2.8,4.5,.02,-.9);for(let i=0;i<=5;i++)block(f,i*.9,i*.9+.12,3.3,4.45,.1)});loose('#46525a',GLASS,()=>block(f,.1,4.5,3.4,4.35,.06))
  }))

  /* ---- Curtain walls and the ranges around the court ---- */
  k.using(story(['Court with galleries','Hof mit Galerien'],['Covered galleries of timber run around the small court with its well. They link the towers on every floor.','Gedeckte Galerien aus Fachwerk laufen um den kleinen Hof mit dem Brunnen. Sie verbinden die Türme auf jedem Geschoss.']),()=>paint(GREY,PLASTER,()=>{
    const s=face(S0,S1),n=face(AR,N0),nn=face(N0,N1),i0=[-24,-17.4],i1=[-21,-9.9],i2=E2,j1=[-17.6,-20.1],a=face(K2,AR)
    wall([S0,S1,Q[0],Q[3],i2,i1,i0,[-28.2,-14.6]],-7,2.1,[...rows(s,[[-.6,[3.6,7],flat(.6,1.3)],[-.3,[9.3,11.8],hole(.9,.8)],[-.2,[14.2],hole(.6,1)],[-.3,[16.2],hole(.7,1)]]),...rows(face(i1,i2),[[-4.6,[2.4,6.4,10],hole(2.9,3.6,{kind:'round',deep:.8})]])])
    paint('#b5ab99',RUBBLE,()=>block(s,-.2,s.long+.2,-18,-4.2,.06,-1.2,.9));loose('#a5694f',RUBBLE,()=>{for(const [u,y,w,h] of [[15,-5,1.8,3],[14.4,-7.5,2,2.6],[13.4,-2.8,1.3,1]])block(s,u-w/2,u+w/2,y,y+h,.12)})
    cap([[on(S0,3.7),on(S1,3.7),on(i2,1.9),on(i1,1.9)],[on(S0,3.7),on(i1,1.9),on(i0,1.9),[-28.2,-14.6,3.7]]],2,{ink:TILE,over:.35,skirt:{ink:GREY,kind:PLASTER}});coping(s,0,s.long,3.6,.25,.2)
    wall([N1,N0,AR,K2,KW,[-12.4,-17.2],j1,i0,[-28.2,-14.6],[-29,-19]],-7,2.1,[...rows(nn,[[-.5,[3,6.4],flat(.7,1)]]),...rows(face(j1,i0),[[-4.6,[1.8,5],hole(2.6,3.6,{kind:'round',deep:.8})]]),...rows(face([-12.4,-17.2],j1),[[-4.6,[2.6],hole(2.6,3.6,{kind:'round',deep:.8})]])])
    cap([[on(N1,3.2),[-28.2,-14.6,3],on(i0,1.9),on(j1,1.9),on(N0,3.6)],[on(N0,3.6),on(j1,1.9),[-12.4,-17.2,2.4],on(KW,3),on(K2,6),on(AR,6)]],2,{ink:TILE,over:.35,skirt:{ink:GREY,kind:PLASTER}})
    // The raised room beside the keep.
    const q=[[-19.6,-25.6],[-14.2,-21.4],[-12.4,-24],[-17.9,-28]];paint(WHITE,PLASTER,()=>wall(q,2,5.1,[...rows(face(q[0],q[1]),[[3.7,[1.2,4.9],{...pane,w:.8,h:.95}]])]));const r0=[-17.3,-25.7],r1=[-14.6,-23.6];cap([[on(q[0],5.2),on(q[1],5.2),on(r1,7.4),on(r0,7.4)],[on(q[1],5.2),on(q[2],5.2),on(r1,7.4)],[on(q[2],5.2),on(q[3],5.2),on(r0,7.4),on(r1,7.4)],[on(q[3],5.2),on(q[0],5.2),on(r0,7.4)]],5.05,{ink:TILE,over:.35});flue(...face(q[0],q[1]).at(3.3,.1),2.5,7.1,.8,.6,30);flue(-19,-26.8,3,8,.8,.7,30)
    // Wall with arcades beside the keep.
    wall([K2,AR,a.at(a.long,-.7),a.at(0,-.7)],-7,8.9,rows(a,[[.7,[6.4],hole(.6,1.1)]]));wall([a.at(3.6,.35),a.at(a.long+.3,.35),a.at(a.long+.3,-.4),a.at(3.6,-.4)],-9,3.1,rows(a.part(0,a.long,.35),[[.7,[6.4],hole(.6,1.1)]]));coping(a.part(3.6,a.long+.3,.35),0,a.long-3.3,3.1,.2,.4,OLD)
    loose(TRIM,PLAIN,()=>{for(const y of [5.35,8.75])block(a,0,a.long+.1,y,y+.2,.24)});arcade(a,.15,a.long-.1,5.55,8.7,9);arcade(a,3.9,a.long-.1,3.4,5.35,5);loose('#241f1a',GLASS,()=>{for(const [u,y] of [[1.5,6],[4.4,3.9],[5.8,3.9]])block(a,u-.25,u+.25,y,y+.85,.04)});crest(a,0,a.long,8.9,{every:1.02,low:.4,thick:.6})
    k.plate(face(AR,[-20.6,-27.6]).frame(2.8,-.35),[[-2.8,-6],[2.8,-6],[2.8,3],[-2.2,9.9],[-2.8,9.9]],[],.7);wall([a.at(.2,2.2),a.at(3.6,2.2),a.at(3.6,-.2),a.at(.2,-.2)],-6,4.2,rows(a.part(.2,3.6,2.2),[[1.4,[2],hole(.5,.7)]]));cap([[on(a.at(.2,2.2),4.3),on(a.at(3.6,2.2),4.3),on(a.at(3.6,-.2),5.9),on(a.at(.2,-.2),5.9)]],4.15,{ink:OLD,over:.3})
    // The hanging room on the south-west wall.
    const o=s.part(1.6,5,.9);paint(WHITE,PLASTER,()=>wall([o.at(0),o.at(3.4),o.at(3.4,-3),o.at(0,-3)],.9,5.2));beams(o,0,3.4,.9,5.2,{every:1.1,mid:.55,brace:[[0,1],[2,-1]]});loose('#39424a',GLASS,()=>block(o,.3,3.1,3.6,4.8,.03));cap([[on(o.at(0),5.3),on(o.at(3.4),5.3),on(o.at(1.7,-1.5),8.1)],[on(o.at(3.4),5.3),on(o.at(3.4,-3),5.3),on(o.at(1.7,-1.5),8.1)],[on(o.at(3.4,-3),5.3),on(o.at(0,-3),5.3),on(o.at(1.7,-1.5),8.1)],[on(o.at(0,-3),5.3),on(o.at(0),5.3),on(o.at(1.7,-1.5),8.1)]],5.15,{ink:TILE,over:.6})
    // Timbered galleries before the walls of the court.
    const path=[[-12.4,-17.2],j1,i0,i1,i2];for(let i=0;i<path.length-1;i++){const g=face(path[i],path[i+1]).part(0,Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]),.9);paint(WHITE,PLASTER,()=>{block(g,-.4,g.long+.4,-.6,.5,.05,-.05);block(g,-.4,g.long+.4,-.85,-.6,.1,-.95)});beams(g,-.4,g.long+.4,-.65,.55,{every:1.15,mid:.5,brace:Array.from({length:Math.round(g.long/1.15)},(_,j)=>[j,j%2?1:-1,1])});loose(OAK,WOOD,()=>{const c=Math.round(g.long/2.3);for(let j=0;j<=c;j++){const u=Math.min(g.long-.2,j*g.long/c);block(g,u,u+.2,.5,1.95,.08);k.beam(step(g,u+.1,1.2,0),step(g,Math.min(g.long,u+.7),1.9,0),.12)}block(g,-.4,g.long+.4,1.75,1.95,.1)});loose(TILE,SLATE,()=>{const b=[step(g,-.5,1.75,.5),step(g,g.long+.5,1.75,.5),step(g,g.long+.5,2.2,-1),step(g,-.5,2.2,-1)];k.quad(...b,[[0,0],[g.long+1,0],[g.long+1,1.6],[0,1.6]]);k.quad(...[...b].reverse())})}
    p.well(-14.6,-12.6,-4.7);paint('#b3a896',PAVING,()=>k.lid(COURT,-4.66));for(const [x,z,h] of [[-19.4,-17.4,3.4],[-10.5,-13.4,2.6]])p.tree(x,z,{kind:'bush',h,y:-4.7,ink:'#4f6b34'})
  }))

  /* ---- Gate house, path up and its shed ---- */
  k.using(story(['Entrance','Eingang'],['The only way in leads up a stair to the gate above the slope.','Der einzige Zugang führt über eine Treppe zum Tor über dem Hang.']),()=>paint('#efece4',PLASTER,()=>{
    const f=face([-24.6,.9],[-18.8,4.1]),L=f.long,g=f.frame(L/2,-.3),prof=[[-L/2,-17],[L/2,-17],[L/2,-9.2]];for(let j=0;j<=6;j++){const t=j/6;prof.push([L/2-t*(L/2-.75),-9.2+2.9*t*t])}prof.push([.75,-5.7]);for(let j=1;j<8;j++){const w=j/8*Math.PI;prof.push([.75*Math.cos(w),-5.7+Math.sin(w)*.5])}prof.push([-.75,-5.7]);for(let j=6;j>=0;j--){const t=j/6;prof.push([-L/2+t*(L/2-.75),-9.2+2.9*t*t])}
    const at=u=>u-L/2,big=[[at(1.4),-17],[at(5.2),-17],[at(5.2),-12.8]];for(let j=1;j<=8;j++){const w=j/8*Math.PI;big.push([at(3.3)+1.9*Math.cos(w),-12.8+Math.sin(w)*1.1])}
    const win=u=>[[at(u-.32),-8.8],[at(u+.32),-8.8],[at(u+.32),-7.6],[at(u-.32),-7.6]];k.plate(g,prof,[win(2.7),win(4.1),big].map(r=>r.map(([a,b])=>[a,Math.max(b,-16.9)])),.6)
    const r=[f.at(0,-.55),f.at(L,-.55),f.at(L,-6.5),f.at(0,-6.5)];wall(r,-17,-9.4,rows(f.part(0,L,-.55),[[-14.4,[3.3],flat(1.9,1.2)]]));loose('#39424a',GLASS,()=>{for(const u of [2.7,4.1])block(f,u-.32,u+.32,-8.8,-7.6,-.5,-.6)})
    const m0=f.at(L/2,-.5),m1=f.at(L/2,-6.5);cap([[on(r[1],-9.4),on(r[2],-9.4),on(m1,-6.4),on(m0,-6.4)],[on(r[3],-9.4),on(r[0],-9.4),on(m0,-6.4),on(m1,-6.4)]],-9.5,{ink:TILE,over:.25,skirt:{ink:'#efece4',kind:PLASTER}})
    // Wall beside it, up to the foot of the square tower.
    wall([f.at(L),[-13.6,4.6],[-13.9,3.6],f.at(L,-1)],-17,-11,rows(face(f.at(L),[-13.6,4.6]),[[-14.2,[1.8],hole(1.1,2.1,{kind:'round',back:'door'})]]));coping(face(f.at(L),[-13.6,4.6]),0,5,-11,.25,.8)
    paint('#a9a294',RUBBLE,()=>{const q=face(Q[0],Q[1]);block(q,-.3,q.long+.3,-17,-9.6,.15,-.5,1.5);block(q,2.6,3.6,-17,-9.4,1.6,-.3,1.4)})
    // The timbered shed where the way goes in.
    const h=face(F0,F1),e=h.part(3,8.6,3.4);paint(WHITE,PLASTER,()=>wall([e.at(0),e.at(5.6),e.at(5.6,-3),e.at(0,-3)],-17,-9.7,rows(e,[[-14,[1.5],hole(1.7,2.3,{deep:1.6})]])));beams(e,0,5.6,-11.7,-9.7,{every:.95,mid:.5,brace:[[3,1],[4,-1]]});loose('#241f1a',GLASS,()=>{for(const u of [.55,1.55])block(e,u,u+.65,-10.7,-9.85,.03)});cap([[on(e.at(-.3,.1),-9.6),on(e.at(5.9,.1),-9.6),on(e.at(5.9,-3.1),-8),on(e.at(-.3,-3.1),-8)]],-9.75,{ink:'#5b4a3f',over:.6});flue(...e.at(.6,-2.4),-9,-6.6,.8,.7,30)
    // The wall of field stones along the path.
    paint('#aaa498',RUBBLE,()=>{const way=[[-4,12.4],[4,11.2],[10,8.2],[16,2],[20,-5],[22,-13]];way.slice(1).forEach((b,i)=>{const w=face(way[i],b),y=Math.max(ground(...way[i]),ground(...b));block(w,-.2,w.long+.2,y-4,y+1.1,.3,-.3,.2)})})
  }))

  /* ---- The rock ---- */
  // Places along the foot of the walls: [x, z, top of the rock, reach to the foot, height of the foot].
  const cliff=[[7.5,4.2,-13.2,3,-14],[11.5,-1.8,-8.6,4,-14.4],[14.6,-6.4,-5.8,6,-17.5],[11.4,-9.9,-5.3,8.5,-20.5],[7,-13.2,-4.9,9.5,-23],[3,-17.6,-4.6,10,-24],[-.4,-21.2,-3.4,10.5,-24.8],[-2.4,-23.2,1.2,11,-25.4],[-4.2,-24.6,5.2,11.5,-25.8],[-6,-26,6.9,12,-26.3],[-7.8,-27.4,5.6,12.5,-27],[-9.9,-29.2,3.6,12,-27.8],[-13,-30.8,1,11,-28.4],[-17.6,-32.9,-1.6,10,-28.6],[-21,-31,-5.4,9,-27.4],[-25,-29,-8.6,8,-26],[-29.5,-25.8,-11,6,-23],[-34,-23.8,-13,5,-20],[-39,-22,-14,4,-18.5]]
  const N=cliff.length,ROWS=15,FINE=5,cols=(N-1)*FINE,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),spot=(c,r)=>{
    const i=Math.min(N-2,Math.floor(c/FINE)),q=mix(cliff[i],cliff[i+1],c/FINE-i),a=cliff[Math.max(0,i)],b=cliff[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(a[1]-b[1])/l,(b[0]-a[0])/l],t=r/ROWS
    const bulge=q[3]*(.12+.88*t**1.35),rough=r&&r<ROWS?1.15*chance(c,r,3)+.8*chance(Math.floor(c/3),Math.floor(r/3),8):0,o=r?bulge+rough:-1.2,ox=n[0],oz=n[1]
    return [q[0]+ox*o+.5*chance(r,c,5),q[2]+(q[4]-1.5-q[2])*t+(r&&r<ROWS?.7*chance(c,r,6):0)+(r===0?.5*chance(c,1,2):0),q[1]+oz*o+.5*chance(r,c,7)]
  }
  const P=Array.from({length:cols+1},(_,c)=>Array.from({length:ROWS+1},(_,r)=>spot(c,r)))
  for(let s=0;s<4;s++)k.using({ink:ROCK[s],kind:PLAIN},()=>{for(let c=0;c<cols;c++)for(let r=0;r<ROWS;r++)if(Math.floor((chance(c,r,9)+1)*2)===s){const a=P[c][r],b=P[c+1][r],d=P[c][r+1],e=P[c+1][r+1];for(const t of (c+r)%2?[[a,d,b],[b,d,e]]:[[a,e,b],[a,d,e]])k.polygon(t)}})
  k.using({ink:'#a39d91',kind:PLAIN},()=>{for(let i=0;i<46;i++){const c=Math.floor(roll()*cols),q=spot(c,ROWS-1-Math.floor(roll()*3));crag(q[0],q[2],.6+roll()*1.6,.5+roll()*1.1,roll()*180,q[1]-2.5,q[1]+.4+roll()*1.6,{lean:.4,tip:.3,n:7,rows:3})}
  })
  k.using({ink:'#a39d91',kind:PLAIN,loose:true},()=>{for(const [x,z,l,w,t,y] of [[30,14,9,5,60,4],[38,8,8,5,30,3],[40,22,12,7,70,8]])crag(x,z,l,w,t,ground(x,z)-5,ground(x,z)+y,{lean:.35,tip:.4,n:11,rows:6})})
  for(let i=0;i<26;i++){const c=Math.floor(roll()*cols),q=spot(c,3+Math.floor(roll()*10));p.tree(q[0],q[2],{kind:'bush',h:.8+roll()*1.3,y:q[1]-.3,ink:['#55703a','#647d42','#4b6535'][i%3]})}

  /* ---- House of logs below the rock ---- */
  k.using(story(['House in the park','Haus im Park'],['A house of logs with a shingled roof stands in the park below the castle.','Ein Blockhaus mit Schindeldach steht im Park unter der Burg.']),()=>{
    const c=[10.4,-46],g=frame(...c,95),y=Math.min(...rect(g,14,8).map(q=>ground(...q)))+.3;paint('#a9a294',RUBBLE,()=>wall(rect(g,14.4,8.6),y-4,y+.9));loose('#4a3527',WOOD,()=>{const r=rect(g,12.6,5.6);wall(r,y+.9,y+3.5);for(let i=0;i<8;i++)for(let j=0;j<4;j++){const e=face(r[(j+1)%4],r[j]);block(e,-.25,e.long+.25,y+.95+i*.32,y+1.2+i*.32,.1)}for(const q of rect(g,14,8))k.box(frame(...q,95),.22,.22,y+.9,y+3.5);const o=rect(g,14,8);o.forEach((q,j)=>{const e=face(o[(j+1)%4],q);block(e,0,e.long,y+1.7,y+1.85,.08,-.08);const n=Math.round(e.long/2.3);for(let i=0;i<=n;i++)block(e,Math.min(e.long-.2,i*e.long/n),Math.min(e.long-.2,i*e.long/n)+.2,y+.9,y+3.5,.08);block(e,0,e.long,y+.95,y+1.7,.04,-.04)})})
    k.using({ink:'#77736c',kind:SLATE},()=>k.roof(g,14,8,y+3.4,4.2,{over:.8,hip:.32}))
  })

  /* ---- Trees and people ---- */
  const clear=(x,z)=>within(OUT,x,z)||nearest(OUT,x,z,true).d<7||x>-20&&x<44&&z<-20&&z>-110&&x>-14-z*-.02
  for(const [x,z,h,kind] of [[-27,8,17,'pine'],[-34,3,15,'pine'],[-9,20,16,'spruce'],[0,18,13,'crown'],[-14,24,14,'crown'],[-41,-2,12,'crown'],[24,-22,8,'spruce'],[26,-30,13,'crown'],[14,-34,11,'crown'],[20,-37,14,'crown'],[-26,-48,13,'crown'],[-34,-46,14,'spruce']])p.tree(x,z,{kind:kind==='pine'?'spruce':kind,h,ink:kind==='crown'?'#5c7a3a':'#3e5a36'})
  for(let i=0,n=0;i<17000&&n<1500;i++){
    const x=-260+roll()*680,z=-240+roll()*620,h=ground(x,z);if(clear(x,z)||h<-34&&roll()<.85||x<-70&&roll()<.7)continue
    const slope=Math.abs(ground(x+3,z)-h)+Math.abs(ground(x,z+3)-h);if(slope<1.6&&roll()<.9)continue
    n++;p.tree(x,z,{kind:roll()<.55?'crown':'spruce',h:10+roll()*9,ink:['#466230','#527038','#3a5530','#5d7a3e'][Math.floor(roll()*4)]})
  }
  const coats=['#8a5a4a','#4f6a86','#c0b49a','#5b6b50','#a44f4a'];for(const [x,z,y] of [[-15,-15.5,-4.66],[-13,-10.5,-4.66],[-18,-13,-4.66],[-20,8],[-17,9.6],[-14,10.6],[-3,10.6],[6,9],[14,2.6],[17.6,-2.4],[2.6,-52],[5,-56],[-8,-66],[14,-70]])p.person(x,z,y??ground(x,z)+.02,{coat:coats[Math.floor(roll()*5)],turn:roll()*360})
}

export const castle={
  id:'bran',name:['Bran Castle','Schloss Bran'],place:['Bran, Romania','Bran, Rumänien'],spot:[25.36722,45.51497],zero:797,dem:'bran',usual:1932,seed:17,reach:80,farthest:1100,
  field:[-6,-14,200,200],shade:[-8,-12,85],soil:{uGrass:'#5f7d3c',uDry:'#7f8c50',uSoil:'#85765a',uRock:'#a39d91',uTree:'#3f5a31'},sun:[150,38],air:['#7ea9d3','#dde6ea'],haze:.0001,
  stages:[[1932,['Royal residence, about 1932','Königliche Residenz, um 1932'],['After 1920 Queen Marie had the old fort of the Saxons of Kronstadt turned into a residence. Its outline has hardly changed since.','Nach 1920 ließ Königin Maria die alte Burg der Kronstädter Sachsen zur Residenz umbauen. Seither hat sich der Umriss kaum verändert.']]],
  home:[[-9,3,-14],36,6,92],mini:{view:[[-9,2,-14],32,12,140],foot:-21},
  sights:[
    [['From the pass road','Von der Passstraße'],[-8,3,-18],38,3,95],[['Above the entrance','Über dem Eingang'],[-9,2,-6],205,4,95],[['The tower of rough stone','Der Turm aus rauem Stein'],[4,4,-8],78,8,70],[['Round tower and bastion','Runder Turm und Bastei'],[-28,4,-18],305,6,62],
    [['Into the court','In den Hof'],[-15,-2,-13],200,48,48],[['Keep and bell turret','Bergfried und Glockenstuhl'],[-7,21,-24],30,14,40],[['Balcony and timbered floor','Balkon und Fachwerk'],[4,5,-16],50,6,36]],
  cuts:[],
  story:[
    ['In 1377 King Louis I of Hungary allowed the townsmen of Kronstadt, today Brașov, to build a stone castle at the pass to Wallachia at their own cost. The castle gives 1388 as the year when it was finished.','1377 erlaubte König Ludwig I. von Ungarn den Bürgern von Kronstadt, heute Brașov, am Pass zur Walachei auf eigene Kosten eine steinerne Burg zu bauen. Als Jahr der Vollendung nennt die Burg 1388.'],
    ['Bran was a border fort and a customs post. Goods between Transylvania and Wallachia paid here. Kronstadt leased it from 1498 and owned it from 1651.','Bran war Grenzfeste und Zollstelle. Waren zwischen Siebenbürgen und der Walachei wurden hier verzollt. Kronstadt pachtete sie ab 1498 und besaß sie ab 1651.'],
    ['In 1920 the city gave the castle to Queen Marie of Romania. Her architect Karel Liman made it a summer residence with a park. In 1948 the royal family was driven out. In 2006 the castle was given back to her heirs.','1920 schenkte die Stadt die Burg Königin Maria von Rumänien. Ihr Architekt Karel Liman machte daraus eine Sommerresidenz mit Park. 1948 wurde die königliche Familie vertrieben. 2006 erhielten ihre Erben die Burg zurück.'],
    ['Tourists know it as Dracula’s castle. The link is loose: Prince Vlad III, called the Impaler, passed Bran with his army in 1459 on the way to Kronstadt, but it was not his castle.','Touristen kennen sie als Draculas Schloss. Die Verbindung ist lose: Fürst Vlad III., der Pfähler, zog 1459 mit seinem Heer auf dem Weg nach Kronstadt an Bran vorbei, doch es war nicht seine Burg.']],
  themes:[['A',['Romania','Rumänien']]],
  about:['Outline, heights and windows were measured in six photographs from three sides, together with the plan of OpenStreetMap, to within about one metre. The court, the roofs around it and the rock are simplified, and the model does not show the rooms.','Umriss, Höhen und Fenster wurden in sechs Fotografien von drei Seiten zusammen mit dem Plan von OpenStreetMap gemessen, auf etwa einen Meter genau. Der Hof, die Dächer um ihn und der Fels sind vereinfacht, die Räume zeigt das Modell nicht.'],
  sources:[['Bran Castle: historical chronology','https://bran-castle.com/pages/historical-chronology'],['Bran Castle: the fortress','https://bran-castle.com/pages/bran-fortress'],['Castles in Transylvania: Bran','https://castleintransylvania.ro/castle/castelul-bran-torcsvari-kastely-torcsvar-bran-castle-bran/?lang=en'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
