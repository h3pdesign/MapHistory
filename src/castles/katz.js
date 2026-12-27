import {surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,DARK,frame,LEAVES,PLAIN,rect,RUBBLE,SLATE,WATER,within} from './kit.js'

// The survey joins keep, palace and north range to one flat block: all is drawn by hand on the measured heights, after photographs and the plan of the castle.
const STONE='#9b8777',DARKER='#7e7164',PALE='#b0a695',LIGHT='#c0a78f',ROOF='#535a62',WOODEN='#8a3a33',WHITE='#ebe8e0',FRAME='#cbb9a4'
const story=(name,text)=>({item:{name,text}})
const KEEP=[13.5,-4],SOUTH=[-6.1,14.3],WEST=[-14.2,10.9],NORTH=[-2.4,-3.9]
const MAIN=turned([[-16.6,1.5],[-2.6,-5.7],[-1.2,-3],[3.2,9.9],[2.2,11.8],[-4,13.7],[-6,14],[-14,11.2]]),WALL=turned([[-4.4,15.3],[9.4,10.3],[16.2,1.4],[11.4,1.8],[7.6,7.2],[2.6,9.6],[-4,12]]),BAY=turned([[-20,3.5],[-16.4,1.6],[-14.4,8.4],[-15.8,10.2]])
const RANGE=turned([[-8.9,-6.3],[1.6,-16.2],[7.6,-10.1],[-1.2,-4]]),LONG=turned([[1.6,-16.2],[13.6,-25.2],[19.8,-19.2],[8.4,-10.8]]),TOWER=turned([[6,-13.6],[9,-16],[16.2,-9.6],[13.2,-7.6]])
const SERVICE=turned([[15.5,1.7],[32.8,5.2],[31.6,11.1],[11.9,7]]),HUT=turned([[33.8,2.4],[39.1,3.6],[37.8,9.6],[32.5,8.5]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:FRAME,roof:ROOF,metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:ROOF,edge:'#6b5a50'}),B=battler(k,m,R,{stone:STONE,trim:LIGHT,shade:'#574a40',lead:'#8b8177',ground}),{row,hall,ruin,door,flag}=B
  const dress=(f,list,out=.06)=>m.dress(f.part(0,f.long,out),list),win=(w=.95,h=1.7,more)=>({n:1,w,h,gap:.16,kind:'rect',over:false,sill:false,deep:0,frame:[FRAME,.12],bars:[2,3,WHITE],...more}),slit=(w=.4,h=1)=>win(w,h,{bars:null}),P=([x,z],y)=>[x,y,z],mids=(f,n,a=0,b=f.long)=>Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n)
  /** A round turret with a slender slate cap; list: [bearing, sill]. */
  const turret=([x,z],r,foot,eaves,top,list=[],h=1.2)=>{const ring=arc(x,z,r,0,360,r<2?16:20);k.solid(ring,foot,eaves);loose('#c9ab8f',PLAIN,()=>k.band(ring,0,k.lengthOf(ring),0,.14,eaves-.3,eaves));R.cap(x,z,r,eaves,top,{n:16,turn:0,lip:.45,knob:1.3,foot:.1});for(const [b,y] of list)dress(front(ring,b),[[y,[front(ring,b).long/2],win(.55,h,{bars:[1,2,WHITE]})]],.09)}

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The round keep was once much higher. The explosion of 1806 left this stump, and grass grows on its broken edge.','Der runde Bergfried war einst viel höher. Die Sprengung von 1806 ließ diesen Stumpf stehen, auf dessen Rand heute Gras wächst.']),()=>k.using({ink:DARKER},()=>{
    const n=28,out=(r,a)=>[KEEP[0]+Math.sin(a)*r,KEEP[1]-Math.cos(a)*r],top=i=>42.4+Math.sin(i*1.9)*.35+Math.sin(i*.7+1)*.5-(i%n===16||i%n===17?.8:0),A=i=>i/n*Math.PI*2;k.solid(arc(...KEEP,5.6,0,360,n),12,41)
    for(let i=0;i<n;i++){const [a,b]=[A(i),A(i+1)],p=out(5.6,a),q=out(5.6,b),s=out(2.6,b),t=out(2.6,a),[g,h]=[top(i),top((i+1)%n)];k.polygon([P(q,40.9),P(p,40.9),P(p,g),P(q,h)]);k.polygon([P(p,40.9),P(q,40.9),P(q,h),P(p,g)]);loose('#8c8a63',LEAVES,()=>R.up([P(p,g),P(q,h),P(s,h-.3),P(t,g-.3)]));loose('#5f5349',RUBBLE,()=>{k.polygon([P(t,g-.3),P(s,h-.3),P(s,41),P(t,41)]);k.polygon([P(s,h-.3),P(t,g-.3),P(t,41),P(s,41)])})}
    loose('#2c2723',DARK,()=>k.lid(arc(...KEEP,2.7,0,360,16),41.05));loose('#768048',LEAVES,()=>{for(let i=0;i<16;i++){const a=i*2.4,r=3.4+i%4*.65,[x,z]=out(r,a);k.cone(x,z,.45,.08,42,42.9+i%3*.35,6)}})
    const ring=arc(...KEEP,5.6,0,360,n);for(const [b,y,w,h] of [[222,38.2,.8,2],[180,38.4,.8,1.8],[95,37.6,.7,1.5],[95,31,.9,1.5],[75,24.6,.45,1.3],[300,39,.8,1.7],[262,31,.5,.7],[20,36,.6,1.4]])dress(front(ring,b),[[y,[.62],slit(w,h)]])
  }))
  k.using(story(['Stair turret','Treppenturm'],['A narrow stair beside the keep led to the walk on the wall.','Eine schmale Treppe neben dem Bergfried führte auf den Wehrgang.']),()=>{hall(arc(11.6,1.4,1.75,0,360,16),13,28.2,28.6,{out:.15,every:.7,breast:.5,high:.6,merlon:.7,gap:.4,thick:.3})})

  /* ---- The wall towards the Rhine ---- */
  k.using(story(['Curtain wall','Mantelmauer'],['The high wall of the old castle joins the palace to the keep. A row of small arches carries its walk.','Die hohe Mauer der alten Burg verbindet Palas und Bergfried. Ein Bogenfries trägt ihren Wehrgang.']),()=>{
    hall(WALL,8,28.1,28.4,{arches:f=>f.n[1]>.3,out:.34,every:.95,breast:.8,high:.8,merlon:9,gap:.01,thick:.5});const s=face([-4.4,15.3],[9.4,10.3]),e=face([9.4,10.3],[16.2,1.4]),c=face([7.6,7.2],[2.6,9.6])
    dress(s,[[23.9,[3.4,6.6],win(1.2,1.85)],[19.9,[3.8,6.2],win(1.25,1.85)],[16.1,[3.5,7.6],win(.95,1.4)],[20.3,[11.8],slit(.8,1.6)],[19,[11.6],slit(.35,.45)],[11.8,[2.6],slit(.6,.5)]]);dress(e,[[21,[4],slit(.35,1.4)],[28.5,[3.4],slit(.4,.4)]]);dress(c,[[22,[2.6],slit(.6,1.5)]]);loose('#6b5d50',PLAIN,()=>{for(const u of [1,3.4,5.6,8])block(e,u,u+.12,13+u,26,.03)})
  })

  /* ---- The palace ---- */
  k.using(story(['Palace','Palas'],['The house was built anew from 1896 to 1899 on the old walls, with steep slate roofs, dormers and chimneys.','Das Wohnhaus entstand von 1896 bis 1899 neu auf den alten Mauern, mit steilen Schieferdächern, Gauben und Kaminen.']),()=>{
    k.solid(MAIN,5,27.2);const y=27.1,tips=[[-8.8,3.6,35.2],[-3.8,4.6,35.2]];R.slates(MAIN,y,tips,{over:.45});const nw=face([-2.6,-5.7],[-16.6,1.5]),w=face([-16.6,1.5],[-14,11.2]),e=face([3.2,9.9],[-1.2,-3]);const L=nw.long
    dress(nw,[[23.6,[4.6,8.4,13],win(.95,1.9)],[19.2,[4.6,8.4,13],win(1,1.9)],[14.4,[4.8,9],win(1,1.8,{kind:'segment'})],[10.6,[10.6],win(.9,1.2)]]);dress(w,[[23.7,[3.6],win(1,2)]]);dress(e,[[24.4,[3,6.6,10.6],win(1,1.7)],[20.4,[3,6.6,10.6],win(1,1.8)],[17,[4.4,10.6],win(1,1.5)]]);door(e,7.6,16,.75,2.5,{ink:WOODEN,edge:FRAME})
    loose('#4a4642',PLAIN,()=>{for(const [f,u] of [[nw,2.4],[nw,L-.3],[w,5.6]])block(f,u-.06,u+.06,8,27,.16,.02)})
    // Dormers: a wide one to the river, one under a pointed cap to the valley, small ones around.
    R.gaube(w,3.4,28.2,2,1.6,[y,35.2,7.4]);R.gaube(e,6.6,28.2,2,1.5,[y,35.2,5.2])
    {const [x,z]=nw.at(6.6,-1.5),r=arc(x,z,1.15,nw.turn,nw.turn+360,6);loose('#4c535b',SLATE,()=>k.solid(r,27.4,29.7));R.cap(x,z,1.15,29.7,32.6,{n:6,turn:nw.turn,lip:.3,knob:1,foot:.12});for(const f of facesOf(r))if(f.n[0]*nw.n[0]+f.n[1]*nw.n[1]>.4)dress(f,[[28.2,[f.long/2],win(.75,1.15,{bars:[2,2,WHITE],frame:[WHITE,.08]})]])}
    for(const [f,u] of [[nw,9.4],[w,5]])loose('#39424c',PLAIN,()=>{const t=.62,g=(a,b)=>{const run=f===nw?6.4:7.6,[x,z]=f.at(u+a,-(t+b)*run);return [x,y+(t+b)*(35.2-y)+.12,z]};R.up([g(-.4,-.06),g(.4,-.06),g(.4,.06),g(-.4,.06)])})
    m.chimney(-3.4,7.4,18,28,36.4,{l:2.1,w:1.1,flues:0,hat:false,ink:'#b49a76',box:1});m.chimney(-10.6,2.6,60,31,37.6,{l:1.05,w:.75,flues:0,hat:false,ink:'#94806f',box:1});m.chimney(-13.6,7.4,-10,26,31.4,{l:1.1,w:.8,flues:0,hat:false,ink:'#94806f',box:1})
  })
  k.using(story(['Winter garden','Wintergarten'],['The bay looks through wide windows down the Rhine.','Der Vorbau blickt durch breite Fenster rheinabwärts.']),()=>{
    k.solid(BAY,4,20.9);loose(ROOF,SLATE,()=>R.up([[-20.5,20.9,3.2],[-16.1,20.95,10.6],[-13.8,22.6,9.4],[-16.4,22.6,1.4]]));loose('#5a4a42',PLAIN,()=>k.band(BAY,0,k.lengthOf(BAY),0,.4,20.7,20.95));const w=face([-20,3.5],[-15.8,10.2]),n=face([-16.4,1.6],[-20,3.5])
    const ribbon=(f,a,b,n)=>{loose(WOODEN,PLAIN,()=>block(f,a-.2,b+.2,17.95,20.5,.07));dress(f,[[18.2,mids(f,n,a,b),win((b-a)/n-.12,2,{bars:[4,4,WHITE],frame:[WHITE,.08]})]],.1)};ribbon(w,.9,7.4,2);ribbon(n,.8,3.3,1);dress(w,[[13.6,[1.4],win(.6,1)]]);dress(n,[[12,[1.2,2.6],slit(.45,1.1)]])
    const T=arc(-16.6,.4,1.5,0,360,16);k.solid(T,4,17.4);k.cone(-16.6,.4,1.55,.2,17.4,18.1,16)
  })
  k.using(story(['Two turrets and loggia','Zwei Türme und Loggia'],['Between the two pointed turrets lie balconies on three floors: arches of stone below, red timber above.','Zwischen den beiden Spitztürmen liegen Balkone in drei Geschossen: unten Steinbögen, oben rotes Holz.']),()=>{
    const f=face([-13.4,12.3],[-7.6,14.6]),L=f.long,W=turned([[-13.4,12.3],[-7.6,14.6],[-7,12.6],[-13,10.4]]);k.solid(W,2,26.6);turret(SOUTH,2.05,2,30.6,38.6,[[205,27.9],[205,24],[205,20.2],[250,24]]);turret(WEST,2.05,1,30.6,38,[[225,27.9],[225,24],[225,20.2],[300,27.4],[300,22.6],[300,17.4]])
    dress(f,[[16.2,[L/2],win(.8,1.2)],[12.4,[L/2],slit(.55,.9)]]);const u0=1.4,u1=L-1.4,mid=(u0+u1)/2,g=(u,v,e=.06)=>P(f.at(u,e),v),half=(u1-u0)/4
    // Balcony on corbels, two arches with a small column, then the timber floor with its rail.
    loose('#5b4a40',PLAIN,()=>{block(f,u0-.3,u1+.3,18.5,18.75,.95);for(let i=0;i<5;i++){const u=u0+(i+.5)*(u1-u0)/5;k.beam(g(u,17.4),g(u,18.5,.85),.16,.16)}});loose('#7d6a5c',PLAIN,()=>block(f,u0,u1,18.8,22.4,.05));for(const o of [-1,1]){const u=mid+o*half;loose('#3b332e',DARK,()=>k.polygon([g(u-half+.12,19,.09),g(u+half-.12,19,.09),...Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return g(u+Math.cos(t)*(half-.12),21.2+Math.sin(t)*(half-.12),.09)})]));arch(f,u,19,21.2,half-.1,.18,.2,9);dress(f,[[19.1,[u],win(.85,1.8,{frame:[WHITE,.08]})]],.1)}
    loose(LIGHT,PLAIN,()=>{k.cone(...f.at(mid,.28),.14,.12,18.8,21.1,8);block(f,u0,u1,18.75,19.5,.5,.38);block(f,u0-.2,u1+.2,22.4,22.7,.5)});loose('#5a3a35',PLAIN,()=>block(f,u0,u1,22.7,26.3,.06));for(const o of [-1,1])dress(f,[[23,[mid+o*half],win(.95,2.5,{frame:[WHITE,.1]})]],.08);loose(WOODEN,PLAIN,()=>{for(const y of [22.8,23.7,26.1])block(f,u0,u1,y,y+.18,.75,.6);for(let i=0;i<=2;i++){const u=u0+i*(u1-u0)/2;block(f,u-.09,u+.09,22.8,26.2,.75,.6)}for(let i=1;i<9;i++)block(f,u0+i*(u1-u0)/9-.03,u0+i*(u1-u0)/9+.03,22.9,23.8,.72,.66)})
    // The slated gable above, with a roof that runs back to the house.
    const a=u0-.35,b=u1+.35,back=f.long;loose('#565d65',SLATE,()=>{k.polygon([g(a,26.3,.8),g(b,26.3,.8),g(b,28.4,.8),g(mid,31.8,.8),g(a,28.4,.8)]);R.up([g(a-.2,28.2,.95),g(mid,31.9,.95),g(mid,31.9,-7),g(a-.2,28.2,-7)],[...f.at(mid,-3)]);R.up([g(mid,31.9,.95),g(b+.2,28.2,.95),g(b+.2,28.2,-7),g(mid,31.9,-7)],[...f.at(mid,-3)]);k.polygon([g(a,26.3,-1),g(a,26.3,.8),g(a,28.4,.8),g(a,28.4,-1)]);k.polygon([g(b,26.3,.8),g(b,26.3,-1),g(b,28.4,-1),g(b,28.4,.8)])});loose('#6b5a50',PLAIN,()=>{for(const [p,q] of [[a-.2,mid],[mid,b+.2]])k.beam(g(p,p===mid?31.9:28.2,1),g(q,q===mid?31.9:28.2,1),.2,.16)})
    dress(f,[[27.4,[mid-.75,mid+.75],win(.8,1.25,{bars:[2,2,WHITE],frame:[WHITE,.1]})]],.86)
  })
  k.using(story(['North turret','Nordturm'],['A small turret with the stair of the palace.','Ein kleiner Turm mit der Treppe des Palas.']),()=>turret(NORTH,1.75,10,29.3,35.4,[[60,25],[60,20]]))

  /* ---- North range ---- */
  k.using(story(['North range','Nordflügel'],['Two low houses follow the edge of the rock. The long roof at the end rests on a row of pillars.','Zwei niedrige Häuser folgen der Felskante. Das lange Dach am Ende ruht auf einer Reihe von Pfeilern.']),()=>{
    k.solid(RANGE,0,22);R.slates(RANGE,22,[[-1.6,-7.4,25.6],[3.6,-11.2,25.6]],{over:.4});const o=face([1.6,-16.2],[-8.9,-6.3]),s=face([-8.9,-6.3],[-1.2,-4]),c=face([-1.2,-4],[7.6,-10.1]),e=[1.6,5.2,8.6,12.4];dress(o,[[19.2,e,win(.95,1.5)],[14.8,[1.2,3.4,5.6,8.8,11.8],win(1.05,1.8,{kind:'segment'})]]);dress(s,[[19.6,[2.2],win(1,1.4)]]);dress(c,[[18.6,[2.2,5,7.8],win(1,1.6)]]);door(c,9.4,16,.7,2.4,{ink:WOODEN,edge:FRAME})
    k.solid(LONG,0,16.4);const w=face([13.6,-25.2],[1.6,-16.2]),n=face([19.8,-19.2],[13.6,-25.2]),q=face([8.4,-10.8],[19.8,-19.2]);loose('#4a3f38',DARK,()=>k.solid(turned([[2,-15.9],[13.6,-24.7],[19.3,-19.2],[8.4,-11.3]]),16.4,18.4));k.using({ink:LIGHT},()=>{for(let i=0;i<=13;i++)block(w,Math.min(w.long-.45,i*w.long/13-.05),i*w.long/13+.45,16.3,18.6,.03,-.5);block(w,0,w.long,18.3,18.6,.05,-.5);block(q,0,q.long,16.3,19.2,.03,-.5)})
    loose(ROOF,SLATE,()=>{const a=[1.2,-16.7],b=[13.4,-25.9],c=[17.4,-21.8],d=[5.4,-13.4],e=[20.2,-19],f=[8.7,-10.4];R.up([P(a,18.5),P(b,18.5),P(c,22.4),P(d,22.4)]);R.up([P(d,22.4),P(c,22.4),P(e,19.2),P(f,19.2)])});m.gable(n,18.4,22.9,{thick:.5,cope:'#d3cbbd'});block(n,0,n.long,16.3,18.5,.03,-.5);dress(n,[[16.6,[2.6,6],win(.9,1.4)]]);
  })
  k.using(story(['Gate tower','Torturm'],['The old gate lies between this tower and the keep. Its walk rests on small arches.','Das alte Tor liegt zwischen diesem Turm und dem Bergfried. Sein Wehrgang ruht auf kleinen Bögen.']),()=>{
    hall(TOWER,5,28.2,28.8,{out:.3,every:.9,breast:.7,high:.8,merlon:5,gap:.3,thick:.5,lid:'#8a8a63'});const e=face([16.2,-9.6],[9,-16]),w=face([6,-13.6],[13.2,-7.6]);door(e,3.6,15.8,1.3,3.6,{ink:WOODEN,edge:FRAME});dress(e,[[24.4,[2.6,6],win(.6,1.5,{bars:null})]]);dress(w,[[24.4,[2.6,6],slit(.5,1.3)]]);door(w,5.4,16,1.1,3.2,{ink:'#2b2622',edge:FRAME})
  })

  /* ---- Service house and terraces ---- */
  k.using(story(['Service house','Wirtschaftsgebäude'],['The long house outside the main gate looks over the terraces to Sankt Goar.','Das lange Haus vor dem Haupttor blickt über die Terrassen nach Sankt Goar.']),()=>{
    k.solid(SERVICE,9,21.4);const s=face([11.9,7],[31.6,11.1]),n=face([32.8,5.2],[15.5,1.7]),L=s.long;R.slates(SERVICE,21.4,[[15.4,4.6,24.9],[29,7.2,24.9]],{over:.4})
    dress(s,[[18.9,[2.4,5.6,8.7,13.1,17.6],win(.85,1.25)],[15.8,[17.9,19.3],win(.7,.95,{kind:'segment'})]]);for(const u of [13,16.2])door(s,u,15.3,.62,2,{ink:WOODEN,edge:FRAME});dress(n,[[18.6,mids(n,6),win(.9,1.3)]]);door(n,6,16,.8,2.4,{ink:WOODEN,edge:FRAME})
    R.gaube(s,4.6,22.1,2.7,1.3,[21.4,24.9,3]);for(const u of [13.1,17.4])R.gaube(s,u,22.1,1.3,1.6,[21.4,24.9,3],1);for(const u of [4,11])R.gaube(n,u,22.1,1.3,1.4,[21.4,24.9,3],1);m.chimney(25.4,6.6,101,24,26.4,{l:.8,w:.6,flues:0,hat:false,ink:'#9b6a58',box:1})
    // The open porch in front of it.
    loose(ROOF,SLATE,()=>R.up([P(s.at(.2,3.2),17),P(s.at(11.4,3.2),17),P(s.at(11,.05),18.3),P(s.at(.6,.05),18.3)]));loose('#41352f',PLAIN,()=>{block(s,.3,11.3,16.8,17,3.1,2.95);for(let i=0;i<=5;i++)block(s,.4+i*2.15,.54+i*2.15,15.3,17,3.05,2.9);block(s,.4,11.2,16.2,16.3,3.05,2.95);block(s,.6,11,15.3,17.9,.08)})
    k.solid(HUT,10,19.4);R.slates(HUT,19.4,[[35.4,5.2,22]],{over:.35});const h=turned([[32.4,8.5],[36,9.2],[35.4,11.9],[31.8,11.2]]);k.solid(h,10,17);loose(ROOF,SLATE,()=>R.up([[31.6,17,11.7],[35.6,17,12.4],[36.2,18.6,8.9],[32.3,18.6,8.1]]));dress(face([31.8,11.2],[35.4,11.9]),[[15.6,[1,2.4],win(.6,.8,{kind:'segment'})]]);dress(face([32.5,8.5],[37.8,9.6]),[[18,[4.4],win(.6,.8)]])
    const w=face([37.6,9.8],[44.6,11.4]);hall(turned([[37.6,9.8],[44.6,11.4],[44.8,10.3],[37.8,8.8]]),10,20.2,20.6,{arches:f=>f.n[1]>.4,out:.22,every:.85,breast:.5,high:.7,merlon:1.2,gap:.6,thick:.3,lid:null});door(w,5,ground(...w.at(5,1)),.8,2.3,{ink:'#2b2622',edge:FRAME})
  })
  k.using(story(['Terraces','Terrassen'],['Walls hold the steep ground in steps, as in the vineyards around.','Mauern stützen den steilen Hang in Stufen, wie in den Weinbergen ringsum.']),()=>{
    const T=turned([[10.6,9.8],[11.4,11.6],[23,12.9],[34.8,15.2],[35.6,11.6],[12,6.8]]);k.using({ink:PALE},()=>k.solid(T,6,15.25));loose('#a59d8c',PLAIN,()=>k.lid(T,15.3));const f=face([11.4,11.6],[23,12.9]),g=face([23,12.9],[34.8,15.2]);k.using({ink:PALE},()=>{for(const q of [f,g])block(q,0,q.long,15.2,15.9,.02,-.35)});dress(g,[[12.6,[1.4,4.8,9],win(.7,1.1)]]);dress(f,[[11.6,[4],slit(.6,.9)]]);loose('#4a4640',PLAIN,()=>block(g,3.4,5.6,11.7,11.85,.9))
    R.rampart([[8.8,14.6,10.2],[16,16.4,9.8],[24,18.4,9.4]],ground,{ink:PALE,thick:.6,sunk:2.6});R.rampart([[27,16.8,13],[34,17.6,13.8],[41,17.4,14.4]],ground,{ink:DARKER,thick:.6,sunk:2.4});R.rampart([[-4,23,2.4],[4,25.4,2.8]],ground,{ink:DARKER,thick:.5,sunk:2})
    loose('#6c8344',LEAVES,()=>{for(const [x,z,r] of [[-4,18.4,1.6],[0,17.4,1.2],[4.4,16.2,1.4],[8,13.6,1.1],[14,13.4,.9],[26,15.6,1],[-9,16.8,1.3]]){const y=ground(x,z);k.cone(x,z,r*.7,r,y-.3,y+r*.8,9);k.cone(x,z,r,r*.3,y+r*.8,y+r*1.7,9)}})
  })

  /* ---- Bastion and outer walls ---- */
  k.using(story(['Bastion','Bastion'],['A small round tower guards the tip of the rock over the town.','Ein kleiner Rundturm bewacht die Spitze des Felsens über der Stadt.']),()=>{
    const C=[-26.6,6.8];ruin(arc(...C,3,-60,240,14).map(([x,z],i)=>[x,z,12.4+(i%3)*.12]),{thick:.8,rough:.25,foot:0,holes:[[3,.7,8.4,.6,1.2],[7,.7,8.4,.6,1.2],[10,.7,8.4,.6,1.2]],dark:1});R.rampart([[-25.2,9.4,12.2],[-20.6,10.4,12.4],[-15.6,11.4,12.8]],ground,{ink:STONE,thick:.8,sunk:4});R.rampart([[-20,3.2,12.6],[-24.6,4.3,12.2]],ground,{ink:STONE,thick:.8,sunk:4});k.solid(turned([[-24.4,4.6],[-20,3.4],[-16,10.6],[-24.6,9]]),1,9.6);loose('#8f9366',LEAVES,()=>k.lid(turned([[-24.4,4.6],[-20,3.4],[-16,10.6],[-24.6,9]]),9.65))
    R.rampart([[-9,-6.4,11.4],[-13,-4.7,11.6],[-17.4,-3.6,12],[-21.4,-2.2,12.2],[-20,3.2,12.4]],ground,{ink:DARKER,thick:.9,sunk:4});R.rampart([[-5.4,-13.6,6.8],[-12,-11.4,7.2],[-17.4,-10,7.4],[-22.8,-8.4,7.6],[-23.4,-2.6,8]],ground,{ink:DARKER,thick:.9,sunk:4});R.rampart([[-2,-25.8,6.4],[-9,-24.8,4.6],[-17,-22.6,2.4],[-23.6,-19.8,2.6]],ground,{ink:DARKER,thick:.8,sunk:4});loose('#d9d6cd',PLAIN,()=>k.cone(-23.6,7.4,.06,.04,9.6,17.4,6))
    // Ivy under the winter garden and the tall spruces of the castle.
    const n=face([-13,-4.7],[-21.4,-2.2]);loose('#4d6a34',LEAVES,()=>{for(let i=0;i<9;i++){const [x,z]=n.at(1+i*.9,.35);k.cone(x,z,.9,.6,8.4,10+i%3*.8,7);k.cone(x,z,.6,.1,10+i%3*.8,11.4+i%3*.6,7)}});for(const [x,z,h,r] of [[-13.4,-12.6,14,2.7],[35.4,-10.4,17,3.4],[25,-13,7,2]]){const y=ground(x,z);loose('#5b4a3a',PLAIN,()=>k.cone(x,z,.3,.2,y-.4,y+2,7));loose('#3f5a35',LEAVES,()=>{for(let i=0;i<5;i++){const t=i/5;k.cone(x,z,r*(1-t*.82),r*(1-t)*.3,y+1.4+t*h*.86,y+1.4+(t+.28)*h*.86,10)}})}
  })
}
const skip=[[36,6],[29,12],[34,10],[24,6],[13.5,-1],[-6,4],[4,-13],[10,-18],[-10,6],[17,-7],[18.6,-4],[12,-20],[2,11],[16,5]].map(([x,z])=>[x,z,{skip:true}])
// The rivers below, 1.4 km around, from OpenStreetMap; the measured land ends at 250 m.
const RIVER=[[-1400,-789],[-1358,-670],[-1334,-634],[-1309,-617],[-1286,-537],[-1280,-450],[-1262,-393],[-1252,-391],[-1256,-369],[-1110,-157],[-1095,-150],[-1077,-164],[-1063,-212],[-1065,-248],[-1225,-450],[-1221,-474],[-1043,-264],[-945,-171],[-808,-64],[-617,51],[-612,66],[-598,73],[-606,83],[-592,108],[-515,174],[-448,215],[-433,208],[-356,267],[-350,259],[-163,382],[-73,459],[-57,489],[-40,569],[-39,650],[-90,1000],[-87,1090],[-69,1201],[-36,1300],[14,1400],[233,1400],[178,1223],[155,1087],[162,968],[207,682],[208,556],[235,609],[235,679],[185,1055],[203,1199],[220,1248],[240,1241],[331,836],[312,716],[283,611],[206,444],[102,286],[40,208],[-35,145],[-167,69],[-349,-72],[-397,-103],[-464,-127],[-464,-138],[-700,-291],[-830,-393],[-956,-521],[-1090,-698],[-1120,-757],[-1151,-789],[-1230,-986],[-1245,-1049],[-1271,-1107],[-1296,-1134],[-1308,-1204],[-1324,-1236],[-1378,-1294],[-1400,-1352]]
export const castle=surveyed({
  id:'katz',name:['Katz Castle','Burg Katz'],place:['Germany','Deutschland'],spot:[7.72397,50.15207],zero:150,survey:80,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:FRAME,roof:[ROOF,SLATE],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>within(RIVER,x,z)||x>-32&&x<46&&z>-17&&z<34||x>-10&&x<34&&z>-30&&z<0,woods:[380,.1],mini:{view:[[2,18,0],212,12,150],foot:-14},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#8b7c6c',uTree:'#465a30',uPath:'#a99e88',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>{draw(k,ground);k.using({ink:'#4f655f',kind:WATER,loose:true},()=>k.lid(RIVER,-83))}),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Keep, palace, turrets, loggia, windows, roofs and walls are drawn by hand after photographs from the Rhine, from Sankt Goar, the valley and the hill, and after a plan on the site, to about half a metre. The inner court is estimated, and the rooms are not shown.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Bergfried, Palas, Türme, Loggia, Fenster, Dächer und Mauern sind von Hand nach Fotografien vom Rhein, aus Sankt Goar, vom Tal und vom Berg sowie nach einem Plan vor Ort gezeichnet, auf etwa einen halben Meter genau. Der Innenhof ist geschätzt, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Rebuilt from 1896 to 1899 around the broken keep.','Von 1896 bis 1899 um den zerstörten Bergfried wieder aufgebaut.']]],
  home:[[4,19,0],210,12,135],
  sights:[[['From Sankt Goar','Von Sankt Goar'],[2,18,2],222,2,150],[['Turrets and loggia','Türme und Loggia'],[-9,23,12],202,5,42],[['From down the Rhine','Rheinabwärts gesehen'],[-6,18,0],300,3,85],[['Keep','Bergfried'],[13,30,-4],80,14,75],[['Service house','Wirtschaftsgebäude'],[23,18,8],185,8,50],[['From above','Von oben'],[4,18,-3],200,50,105]],
  story:[['Count William of Katzenelnbogen had the castle built around 1360 to 1370, across the Rhine from his great castle Rheinfels. Together they closed the river, where he took toll. It was called New Katzenelnbogen, and the people made it the Cat. After the counts died out in 1479 it went to Hesse.','Graf Wilhelm von Katzenelnbogen ließ die Burg um 1360 bis 1370 gegenüber seiner großen Burg Rheinfels errichten. Gemeinsam sperrten sie den Rhein, wo er Zoll erhob. Sie hieß Neu-Katzenelnbogen, das Volk machte daraus Katz. Nach dem Aussterben der Grafen 1479 kam sie an Hessen.'],
    ['It was besieged and partly destroyed in 1626 and 1647, and in 1806 Napoleon’s troops blew it up. Ferdinand Berg had it rebuilt from 1896 to 1899 after plans of Bodo Ebhardt and the Cologne architects Schreiterer and Below. Later it was a camp of the labour service and a school. Today it is private and can be seen from outside only.','1626 und 1647 wurde sie belagert und teilweise zerstört, 1806 sprengten sie Truppen Napoleons. Ferdinand Berg ließ sie von 1896 bis 1899 nach Plänen von Bodo Ebhardt und den Kölner Architekten Schreiterer und Below wieder aufbauen. Später diente sie dem Arbeitsdienst und als Schule. Heute ist sie in Privatbesitz und nur von außen zu sehen.']],
  sources:[['Burgenwelt: Burg Katz','https://www.burgenwelt.org/deutschland/katz/burgenwelt-katz-deutschland.pdf']]
})
