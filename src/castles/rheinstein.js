import {inValley} from './valley.js'
import town from './towns/rheinstein.js'
import {face,facesOf,mason,side} from './facade.js'
import {roofer,turned} from './roofs.js'
import {arc,CLOTH,DARK,EARTH,frame,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// The survey has no houses here: everything is drawn by hand on the measured heights and the aerial picture, after photographs.
const STONE='#a79a88',DARKER='#8d806f',CREAM='#d9c39d',SAND='#d6bd8f',ROOF='#61646a',COPPER='#7fae9b',WHITE='#eee9de'
const story=(name,text)=>({item:{name,text}})
const HOUSE=turned([[-14,3],[-17.9,-7.2],...arc(-14.1,-11.2,4.1,262,358,9),[-10,-15.4],[-7,-12],[-5.6,-8.2],[-3.4,-4],[-2.8,-.6],[-5,1.3]])
const YARD=turned([[-8,-15],[2,-15],[8.4,-12.6],[12.4,-10.2],[12.6,-6],[9.6,-2.9],[-2.6,-2],[-5,-8]]),TERRACE=turned([[12.4,-.4],[14.8,-3.6],[22.7,.3],[22.7,6.4],[18.8,7.4]])
const GATE=turned([[-18,13],[-13.8,12.8],[-12.6,19.2],[-17.4,20.2]]),CHAPEL=turned([[-5.6,17],[-.9,19],[-.1,21],[-.9,23],[-3,24],[-7.9,21.8]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:SAND,roof:ROOF,metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:ROOF,edge:SAND})
  const w=(n,a,b,more)=>({n,w:a,h:b,gap:.14,kind:'rect',over:false,sill:false,deep:0,frame:[SAND,.16],bars:[2,3,'#6a5a4a'],...more}),hole=(a,b,more)=>w(1,a,b,{bars:null,...more}),gothic=(a,b,more)=>w(1,a,b,{kind:'pointed',...more})
  const dress=(f,list)=>m.dress(f.part(0,f.long,.06),list)
  const row=(f,u0,u1,y,every=.8,ink=SAND,out=.28)=>{loose('#6f6353',PLAIN,()=>block(f,u0,u1,y-.45,y+.01,.03,-.05));loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)arch(f,u0+(i+.5)*e,y-.7,y-e*.36,e*.5-.09,.18,out,6)})}
  const crown=(ring,y,{out=.28,ink=SAND,wall,high=.95,merlon=1,gap=.7,breast=.75,every,walk=.4}={})=>{const big=grow(ring,out);for(const f of facesOf(ring))if(f.long>.4)row(f,0,f.long,y,every??Math.min(.85,f.long),ink,out);k.using(wall||{},()=>{k.solid(big,y-.02,y+walk);R.crest(big,y+walk-.02,{breast,high,merlon,gap,thick:.42})});loose('#77797b',PLAIN,()=>k.lid(grow(ring,-.12),y+walk+.03))}
  const cream={ink:CREAM,kind:PLASTER},faces=ring=>facesOf(ring),front=(ring,b)=>{const a=b/57.2958,d=[Math.sin(a),-Math.cos(a)];return faces(ring).sort((p,q)=>d[0]*q.n[0]+d[1]*q.n[1]-d[0]*p.n[0]-d[1]*p.n[1])[0]}
  const flag=(x,z,y,h,ink)=>{loose('#d9d9d6',PLAIN,()=>k.cone(x,z,.07,.05,y,y+h,6));loose(ink,CLOTH,()=>k.solid(turned([[x+.05,z],[x+1.5,z+.5],[x+1.47,z+.55],[x+.05,z+.05]]),y+h-1.3,y+h-.1))}
  const portal=(f,u,y,a,h,ink='#4a3a30')=>{const p=(q,v,o=.05)=>{const [x,z]=f.at(q,o);return [x,v,z]},c=(s,o,t)=>p(u+Math.cos(t)*a*s,y+h-a*1.5+Math.sin(t)**.8*a*1.5*s,o);loose(ink,PLAIN,()=>k.polygon([p(u-a,y),p(u+a,y),...Array.from({length:11},(_,i)=>c(1,.05,i/10*Math.PI))]));loose(SAND,PLAIN,()=>{for(let i=0;i<10;i++)k.beam(c(1.08,.05,i/10*Math.PI),c(1.08,.05,(i+1)/10*Math.PI),.24,.2);for(const s of [-1.08,1.08])k.beam(p(u+s*a,y),p(u+s*a,y+h-a*1.5),.24,.2)})}

  /* ---- The main house ---- */
  k.using(story(['Main house','Wohnbau'],['The tall house on the rock, its west side rounded where an attack from the hill was feared. Two turrets with battlements stand on the side of the Rhine.','Das hohe Wohnhaus auf dem Felsen, nach Westen gerundet, wo ein Angriff vom Berg drohte. Zwei Türmchen mit Zinnen stehen zur Rheinseite.']),()=>{
    k.solid(HOUSE,-3,22.6)
    const s=face([-14,3],[-5,1.3]),e=face([-3.4,-4],[-7,-12]),o=face([-17.9,-7.2],[-14,3]),L=o.long
    // The south front rises to a row of small arches and battlements, the yard front to plain battlements.
    k.solid(turned([s.at(0),s.at(s.long),s.at(s.long,-.9),s.at(0,-.9)]),22.5,24.5);row(s,0,7.6,24.4,.95,SAND,.32);k.solid(turned([s.at(-.1,.32),s.at(7.6,.32),s.at(7.6,-.9),s.at(-.1,-.9)]),24.4,25);R.crest(turned([s.at(-.1,.32),s.at(7.6,.32),s.at(7.6,-.9),s.at(-.1,-.9)]),25,{breast:.7,high:.95,merlon:1.05,gap:.75,thick:.4})
    k.solid(turned([e.at(0),e.at(e.long),e.at(e.long,-.8),e.at(0,-.8)]),22.5,24.2);k.parapet([e.at(0),e.at(e.long)].reverse(),24.2,{closed:false,thick:.6,breast:.7,high:.85,merlon:.95,gap:.7,loops:false})
    const round=arc(-14.1,-11.2,4.1,262,358,9);k.solid(turned([...round,...arc(-14.1,-11.2,3.3,262,358,9).reverse()]),22.5,25);k.parapet([[-17.9,-7.2],...round,[-12.6,-15.4]].reverse(),25,{closed:false,thick:.6,breast:.55,high:.95,merlon:1,gap:.7,loops:false});k.parapet([[-17.9,-7.2],...round,[-12.6,-15.4]],25,{closed:false,thick:.6,breast:.55,high:.95,merlon:1,gap:.7,loops:false})
    // The west side ends in a stepped gable.
    const n=6,edge=[[-L/2,22],[L/2,22]];for(let i=0;i<n;i++){const u=L/2-i*L/2/(n+.3),y=22.9+i*.78;edge.push([u,y],[u-L/2/(n+.3),y])}for(let i=n-1;i>=0;i--){const u=-L/2+i*L/2/(n+.3),y=22.9+i*.78;edge.push([u+L/2/(n+.3),y],[u,y])}
    k.plate(o.frame(L/2,-.35),edge,[],.7);loose(STONE,PLAIN,()=>{const [x,z]=o.at(L/2,-.35);k.solid(rect(frame(x,z,o.turn),.8,.8),26.6,28.1)})
    k.using({ink:ROOF,kind:SLATE},()=>{const c=[-10,-5.4],[gx,gz]=o.at(L/2,-.7);R.peak(grow(HOUSE,-.85),c,[[0,22.65],[.98,26.2]]);const g=(u,y)=>{const [x,z]=o.at(u,-.7);return [x,y,z]};R.up([g(1.2,22.8),[gx,26.4,gz],[c[0],26.3,c[1]]],[gx+3,gz]);R.up([g(L-1.2,22.8),[gx,26.4,gz],[c[0],26.3,c[1]]],[gx+3,gz])});loose('#c3c8cc',PLAIN,()=>{const [gx,gz]=o.at(L/2,-.6);k.beam([gx,26.45,gz],[-10,26.4,-5.4],.22);for(const [x,z] of [[-13.4,1.6],[-6.6,-10.6],[-16.6,-11],[-5,-1.4]])k.beam([-10,26.35,-5.4],[x,22.95,z],.18)})
    m.chimney(-12.6,-1.4,20,24,27,{l:.8,w:.6,flues:0,hat:false,ink:STONE,box:1});m.chimney(-13.4,-10.4,20,23.6,26.2,{l:.7,w:.6,flues:0,hat:false,ink:STONE,box:1})
    dress(s,[[11,[5.6],gothic(1.25,3.5,{bars:[2,4,'#6a5a4a'],frame:[SAND,.28]})],[4.4,[4],hole(.6,.9)],[4.4,[6.1],w(2,.7,1.8)],[18,[3.4],hole(.4,.8)]]);k.using({ink:SAND},()=>{block(s,3.8,7.4,10.2,10.45,1.15);block(s,3.8,7.4,10.45,11.2,1.15,1);for(const u of [3.9,7.3])block(s,u-.1,u+.1,10.4,11.2,1.05);for(const u of [4.2,5.2,6.1,7])block(s,u-.13,u+.13,9.4,10.2,.95,-.05,.1)})
    k.solid(turned([o.at(-.2,.06),o.at(1.1,.06),o.at(1.1,-.8),o.at(-.2,-.8)]),22,25.2);
    dress(o,[[22.6,[L/2],w(3,.6,1.5,{kind:'arch',bars:[1,3,'#9b3f33']})],[18.6,[1.7],w(2,.75,1.5)],[14.2,[1.8],w(2,.85,2.4)],[13.2,[5],hole(.5,.8)],[9.4,[9.2],w(2,.75,1.2)],[17,[8],hole(.4,.7)]]);dress(e,[[18.4,[3.4],w(2,.8,2.1)],[13.6,[3.4],w(2,.8,2.2)],[13.6,[6.4],w(1,.7,2)],[18.4,[6.4],w(1,.7,2)]]);portal(e,.9,10.1,.55,2.5)
    for(const [b,y] of [[300,15],[320,19]])dress(side(-14.1,-11.2,4.06,b),[[y,[1],hole(.35,1)]])
    // The turrets: plastered, eight-sided, the southern one carried by arches over the garden.
    const T=[-4.7,-1.6],r=2.35,ring=arc(...T,r,22.5,382.5,8);k.solid(ring,-2,13.6);k.using(cream,()=>{k.solid(ring,13.5,27);crown(ring,27,{out:.3,wall:cream,breast:.7,high:1.05,merlon:.95,gap:.7,ink:CREAM})});for(const q of faces(ring))row(q,0,q.long,15,q.long/2,CREAM,.2);loose(SAND,PLAIN,()=>{for(const y of [19.4,23.2])k.band(ring,0,k.lengthOf(ring),-.05,.1,y,y+.16)});for(const b of [180,135,90])for(const [y,a,h,own] of [[24.6,.6,1.1,{kind:'round'}],[20.6,.7,1.3,{}],[16.4,.7,1.6,{}],[11.2,.7,1.5,{}]])if(b!==90||y>16)dress(front(ring,b),[[y,[r*.383],hole(a,h,own)]])
    const V=[-10.8,-13.8],q=arc(...V,2.4,22.5,382.5,8);k.solid(q,-3,13);k.using(cream,()=>{k.solid(q,12.9,27);crown(q,27,{out:.3,wall:cream,breast:.7,high:1.05,merlon:.95,gap:.7,ink:CREAM})});loose(SAND,PLAIN,()=>k.band(q,0,k.lengthOf(q),-.05,.1,17.4,17.56));for(const b of [0,45,90])for(const [y,h,own] of [[24.4,1.2,{kind:'round'}],[20,1.2,{}],[14.6,1.4,{}]])dress(front(q,b),[[y,[.92],hole(.55,h,own)]]);flag(-10.8,-13.8,27.4,7,'#c9443a')
  })

  /* ---- The yard over the Rhine with the hall below, and the wall towards the garden ---- */
  k.using(story(['Hall and yard','Saal und Hof'],['Under the small yard lies a hall whose wide window looks down on the Rhine.','Unter dem kleinen Hof liegt ein Saal, dessen breites Fenster auf den Rhein hinabblickt.']),()=>{
    k.solid(YARD,-14,10,{out:.2});loose('#c4b398',PAVING,()=>k.lid(YARD,10.04));loose('#6d7b45',LEAVES,()=>{k.lid(arc(1.3,-9.4,2.4,0,360,20),10.1);k.cone(1.3,-9.4,.2,.18,10,12,6);k.cone(1.3,-9.4,1.5,2.4,12,13.4,9);k.cone(1.3,-9.4,2.4,.6,13.4,15.4,9)})
    const P=[[-7.4,-15],[2,-15],[8.4,-12.6],[12.4,-10.2],[12.5,-7.2]];for(let i=1;i<P.length;i++){const f=face(P[i],P[i-1]);row(f,0,f.long,9.6,.85);loose('#e9e6de',IRON,()=>{block(f,0,f.long,11,11.12,-.08,-.18);for(let u=.1;u<f.long;u+=.32)block(f,u-.03,u+.03,10,11,-.1,-.16)})}
    const g=face([12.4,-10.2],[8.4,-12.6]);dress(g,[[1.6,[2.3],w(1,2.7,4.4,{kind:'round',bars:[3,4,SAND],frame:[SAND,.3]})]]);dress(face([8.4,-12.6],[2,-15]),[[3,[3.4],w(1,1.4,2.4,{kind:'round'})]])
    const f=face([-2.6,-2],[9.8,-3]),L=f.long;k.solid(turned([f.at(0),f.at(L),f.at(L,-1.1),f.at(0,-1.1)]),-2,15.6);k.parapet([f.at(0),f.at(L)].reverse(),15.6,{closed:false,thick:.55,breast:.5,high:.85,merlon:.95,gap:.7,loops:false});row(f,6.4,L,12.6,.9);k.using(cream,()=>{block(f,1.2,2.1,6.2,11,.03);block(f,.2,3.2,11.2,13.4,.03)})
    portal(f,7.2,3,1.15,5);loose(SAND,PLAIN,()=>{const p=(u,y)=>{const [x,z]=f.at(u,.09);return [x,y,z]};k.polygon([p(6.05,5.9),p(8.35,5.9),p(8.2,6.8),p(7.7,7.6),p(7.2,8),p(6.7,7.6),p(6.2,6.8)])});dress(f,[[14.2,[7.4],w(2,.5,.7,{kind:'round',bars:null})],[5.6,[1.6],hole(.5,.9)]]);dress(f,[[11.2,[1.9],w(1,.9,1.3)]])
    // A stair on arches climbs from this wall to the tower.
    loose('#45484a',IRON,()=>{for(let i=0;i<9;i++)block(f,L-3+i*.3,L-2.7+i*.3,16.4+i*.24,16.5+i*.24,-.1,-1);const p=(u,y)=>{const [x,z]=f.at(u,-.1);return [x,y,z]};k.beam(p(L-3,17.4),p(L-.2,19.6),.06)})
  })

  /* ---- The east tower ---- */
  k.using(story(['East tower','Ostturm'],['The round tower over the river. An iron basket for a signal fire hangs from its battlements.','Der Rundturm über dem Fluss. An seinen Zinnen hängt ein eiserner Korb für ein Signalfeuer.']),()=>{
    const [x,z]=[12.2,-4.7],r=2.75,ring=arc(x,z,r,0,360,28);k.solid(ring,-8,20.2);const big=arc(x,z,r+.3,0,360,28);for(let i=0;i<20;i++)row(side(x,z,r-.03,i*18,.87),0,.87,20.3,.87);k.solid(big,20.25,20.8);k.parapet(big,20.8,{thick:.45,breast:.8,high:1.05,merlon:1.05,gap:.72,loops:false});loose('#77797b',PLAIN,()=>k.lid(arc(x,z,r-.2,0,360,20),20.85))
    for(const b of [55,140,232])dress(side(x,z,r-.04,b,2),[[16.4,[1],w(1,.7,1.7)],[11.6,[1],gothic(.7,2)]]);const d=side(x,z,r-.02,120,2.4);loose('#3b332d',PLAIN,()=>{const p=(u,y)=>{const [a,b]=d.at(u,.1);return [a,y,b]};k.polygon([p(.6,6.9),p(1.8,6.9),...Array.from({length:7},(_,i)=>{const t=i/6*Math.PI;return p(1.2+Math.cos(t)*.6,8.5+Math.sin(t)*.6)})])})
    const e=side(x,z,r-.05,55,1.6);k.using({ink:SAND},()=>{block(e,.1,1.5,15.1,16.3,.75);block(e,.35,1.25,14.4,15.1,.5,-.05,.1)})
    loose('#3a3a3a',IRON,()=>{const p=(o,y)=>{const a=100/57.2958;return [x+Math.sin(a)*o,y,z-Math.cos(a)*o]};k.beam(p(r,21.6),p(r+2.2,21.9),.08);k.beam(p(r+2.2,21.9),p(r+2.2,21.4),.05);const [a,,c]=p(r+2.2,0);k.cone(a,c,.2,.42,20.4,20.8,8);k.cone(a,c,.42,.3,20.8,21.4,8)});loose('#5a4c40',PLAIN,()=>k.cone(x-1.6,z-1.2,.16,.14,20.8,23.6,6))
  })
  k.using(story(['East terrace','Ostterrasse'],['A platform on the edge of the cliff, high over the Rhine.','Eine Plattform an der Felskante, hoch über dem Rhein.']),()=>{
    k.solid(TERRACE,-13,5.6,{out:.15});for(const f of faces(TERRACE))row(f,0,f.long,5.7,.85);const big=grow(TERRACE,.28);k.solid(big,5.65,6.05);k.band(big,0,k.lengthOf(big),-.45,0,6,7);loose('#c9a390',PAVING,()=>k.lid(grow(TERRACE,-.1),6.1));flag(20.8,5.8,6,6.6,'#e6cf55')
  })

  /* ---- The gatehouse and the garden walls ---- */
  k.using(story(['Gatehouse','Torhaus'],['The way in passes a drawbridge below this square house.','Der Zugang führt über eine Zugbrücke unter diesem viereckigen Haus hindurch.']),()=>{
    k.solid(GATE,-8,6.4);crown(GATE,6.4,{out:.3,walk:.3,breast:.9,high:.8,merlon:1.2,gap:.6});const s=face([-17.4,20.2],[-12.6,19.2]),o=face([-18,13],[-17.4,20.2]),e=face([-12.6,19.2],[-13.8,12.8]);k.using({ink:'#8fa0ab',kind:SLATE},()=>k.lid(grow(GATE,-.3),7.3));dress(s,[[2.2,[2.4],gothic(.9,2.5,{frame:[SAND,.25]})],[6.6,[2.4],gothic(.5,1.1)],[-2.4,[3],hole(1.1,2.2)]]);dress(o,[[2.4,[3.4],w(1,.7,1.4)]]);dress(e,[[2.2,[3],gothic(.7,1.8)]]);k.solid(arc(-12.5,18.8,1.1,0,360,12),-8,8.2);R.crest(arc(-12.5,18.8,1.1,0,360,12),8.2,{breast:.2,high:.6,merlon:.7,gap:.5,thick:.35});portal(face([-13.8,12.8],[-18,13]),2.1,-1.9,1.05,3.2,'#3b332d')
    const O={ink:STONE,thick:.8,merlon:[1,.7,.8]};R.rampart([[-13.8,14.4,3.2],[-8,13.6,2.8],[-3.6,12.4,3],[-1.2,13.9,3.2]],ground,O);R.rampart([[-13.6,12.8,2.6],[-13.8,3,3.4]],ground,O);R.rampart([[3,11.6,1],[6.4,10.6,.2],[12,8.2,.2],[18.6,7.2,.2]],ground,{...O,thick:1});R.rampart([[-18,14.6,6.2],[-24,15.4,6],[-30,14,6.4]],ground,O)
    k.using({ink:STONE},()=>{const r=turned([[-1.4,13.4],[-.8,15.2],[3.4,15.4],[3.4,11.2],[1,11.4]]);k.solid(r,-12,4,{out:.4});R.crest(r,4,{breast:.4,high:.75,merlon:.95,gap:.65})})
    k.solid(turned([[-12.8,12],[-9,8.4],[2,1.6],[9.4,.2],[12.4,-.4],[9.6,-2.9],[-2.6,-2],[-5,1.3],[-13.2,3]]),-4,2.9);loose('#6d7b45',EARTH,()=>k.lid(turned([[-12.8,12],[-9,8.4],[2,1.6],[9.4,.2],[12.4,-.4],[9.6,-2.9],[-2.6,-2],[-5,1.3],[-13.2,3]]),2.95));loose('#b9a98f',PAVING,()=>k.lid(turned([[-12.4,11],[-11.6,9.6],[1.6,.4],[11.6,-1.2],[12.2,-.2],[9.4,.1],[2,1.5],[-9,8.3],[-11.6,11.4]]),2.98));k.band([[-9,8.4],[2,1.6],[9.4,.2],[12.4,-.4]].reverse(),0,24,-.35,0,2.9,3.7,{closed:false})
    // The garden with its fountain and vines, sunk below the yards.
    loose('#c9ab98',PAVING,()=>k.lid(turned([[-10,11.6],[-8.6,9],[2.2,2.2],[12.4,.4],[18,6.6],[11.6,7.6],[6,9.8],[2.6,10.8],[-1.6,12.6],[-4,11.6]]),-1.62));loose('#7d9150',EARTH,()=>k.lid(turned([[-7,9.6],[-2,6.4],[1.4,5.2],[2.2,6.6],[-1.6,9.4],[-5.6,10.8]]),-1.55));loose('#8e8578',PLAIN,()=>{k.solid(arc(4.6,5,1,0,360,8),-1.7,-1);k.cone(4.6,5,.3,.2,-1.2,.2,7);k.cone(4.6,5,.22,.12,.2,1.2,6)});loose('#77833f',LEAVES,()=>{for(const [x,z] of [[7,3],[9.4,2.6],[11.8,2.4],[9,5.4],[11.4,5],[14,4.4]])k.solid(rect(frame(x,z,80),2.1,2.1),.7,1.15)});loose('#6b5a49',WOOD,()=>{for(const [x,z] of [[6,2.2],[6,6.6],[10.4,1.6],[10.4,6],[15,2.6],[15,5.4]])k.cone(x,z,.09,.08,-1.7,.8,5)})
  })

  /* ---- The chapel ---- */
  k.using({ink:'#dccba8',kind:PLASTER,...story(['Chapel','Kapelle'],['The small Gothic chapel stands on a base with a gallery over the slope. Prince Frederick of Prussia added it for the graves of his family.','Die kleine gotische Kapelle steht auf einem Unterbau mit Umgang über dem Hang. Prinz Friedrich von Preußen ließ sie für die Gräber seiner Familie bauen.'])},()=>{
    const base=turned([[-9.2,21.2],[-8.9,23],[-3.4,25.6],[-.2,24.2],[1.3,21.2],[.2,18],[-1,17.4],[-4.6,16],[-9,19]]),F=-2.4,out=grow(base,.22);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(base,-16,F-1.2,{out:.5}));k.using({ink:SAND,kind:PLAIN},()=>{k.solid(out,F-1.25,F)});loose('#b9a98f',PAVING,()=>k.lid(base,F+.03))
    const walk=[[-9.2,21.2],[-8.9,23],[-3.4,25.6],[-.2,24.2],[1.3,21.2],[.2,18]];for(let i=1;i<walk.length;i++){const f=face(walk[i-1],walk[i]),L=f.long;k.using({ink:WHITE,kind:PLASTER},()=>k.parapet([f.at(L,.22),f.at(0,.22)],F,{closed:false,thick:.3,breast:.65,high:.6,merlon:.7,gap:.5,loops:false}));if(L>2){const n=Math.round(L/2.6);for(let j=0;j<n;j++){const u=(j+.5)*L/n;loose('#54483c',DARK,()=>{const p=(a,y)=>{const [x,z]=f.at(u+a,.27);return [x,y,z]};k.polygon([p(-.85,F-3.2),p(.85,F-3.2),...Array.from({length:9},(_,t)=>{const c=t/8*Math.PI;return p(Math.cos(c)*.85,F-1.9+Math.sin(c)**.85*1.05)})])});loose(SAND,PLAIN,()=>arch(f,u,F-3.2,F-1.95,.86,.2,.36,10))}}
      loose(SAND,PLAIN,()=>{block(f,-.3,.3,F-1.6,F+1.35,.42,-.1);block(f,-.42,.42,F-2.4,F-1.5,.4,-.05,.05);block(f,-.4,.4,F+1.3,F+1.45,.5,-.2)})}
    k.solid(CHAPEL,F-.2,2.5);loose(SAND,PLAIN,()=>{k.band(CHAPEL,0,k.lengthOf(CHAPEL),-.05,.16,2.3,2.6);k.band(CHAPEL,0,k.lengthOf(CHAPEL),-.05,.12,F+.9,F+1.02)})
    const ft=faces(CHAPEL),long=ft.filter(f=>f.long>4.5),apse=ft.filter(f=>f.long<4);for(const f of apse)dress(f,[[F+1.3,[f.long/2],gothic(Math.min(.85,f.long-1.1),3,{bars:[2,4,SAND],frame:[SAND,.2]})]])
    const pier=(f,u)=>loose(SAND,PLAIN,()=>{block(f,u-.17,u+.17,F,2.2,.45,-.1,.6);const [x,z]=f.at(u,.3);k.cone(x,z,.17,.02,2.2,3.7,4);k.cone(x,z,.1,.12,3.6,3.8,5)});for(const f of apse)pier(f,0);const s=face([-7.9,21.8],[-3,24]);for(const u of [.1,2.7,5.2])pier(s,u);const n=face([-.9,19],[-5.6,17]);for(const u of [2.5,5])pier(n,u);dress(n,[[F+1.3,[1.3,3.8],gothic(.8,3,{bars:[2,4,SAND]})]])
    const W=face([-5.6,17],[-7.9,21.8]),mid=W.at(W.long/2),end=[-2.9,21.4],P=([x,z],y)=>[x,y,z];k.polygon([P(W.at(0),2.4),P(W.at(W.long),2.4),P(mid,6.3)]);k.polygon([P(W.at(W.long),2.4),P(W.at(0),2.4),P(mid,6.3)]);dress(W,[[3.2,[W.long/2],gothic(.6,1.5)]]);portal(W,W.long/2,F,.75,2.7,'#5a3f2e')
    k.using({ink:ROOF,kind:SLATE},()=>{const g=grow(CHAPEL,.28),near=(x,z)=>g.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-z)<Math.hypot(a[0]-x,a[1]-z)?b:a),A=near(-5.6,17),B=near(-.9,19),C=near(-.1,21),D=near(-.9,23),E=near(-3,24),Q=near(-7.9,21.8);R.up([P(A,2.5),P(B,2.5),P(end,6.3),P(mid,6.3)]);R.up([P(Q,2.5),P(E,2.5),P(end,6.3),P(mid,6.3)]);for(const [a,b] of [[B,C],[C,D],[D,E]])R.up([P(a,2.5),P(b,2.5),P(end,6.3)],end)});loose(SAND,PLAIN,()=>k.beam([mid[0],6.35,mid[1]],[end[0],6.35,end[1]],.16))
    loose(COPPER,PLAIN,()=>{const [x,z]=end;k.cone(x,z,.42,.36,5.9,7,8);for(let i=0;i<6;i++){const a=i/6*6.283;k.cone(x+Math.sin(a)*.34,z+Math.cos(a)*.34,.05,.05,7,8.3,4);k.cone(x+Math.sin(a)*.4,z+Math.cos(a)*.4,.09,.01,8.2,9,4)}k.cone(x,z,.42,.42,8.3,8.45,8);k.cone(x,z,.34,.04,8.45,11.4,8);k.solid(rect(frame(x,z,60),.5,.06),11.7,11.8);k.cone(x,z,.04,.03,11.3,12.2,4)})
  })

  /* ---- The house by the way and the terrace of the inn ---- */
  k.using(story(['Houses by the way','Häuser am Weg'],['Later houses beside the way to the castle.','Jüngere Häuser am Weg zur Burg.']),()=>{
    const r=turned([[-29,-28.4],[-19.6,-29.4],[-17.6,-22],[-27.2,-23.8]]);k.using({ink:DARKER,kind:RUBBLE},()=>k.solid(r,-4,4.4));k.using({ink:'#5e4a3b',kind:WOOD},()=>k.solid(r,4.4,8));for(const f of faces(r))dress(f,[[5.2,[f.long*.25,f.long*.5,f.long*.75],w(1,.9,1.3,{frame:[WHITE,.09]})]]);R.hip(r,[-25.6,-26],[-20.6,-25.8],8,10.8,{over:.4})
    const p=turned([[-21,21],[-15,21.4],[-14.6,29.6],[-23.6,29.6]]);k.using({ink:'#d9d6cf',kind:PLASTER},()=>k.solid(p,-8,2.1));loose('#4a4d50',PLAIN,()=>k.lid(grow(p,.4),2.3));loose('#8a8d8e',PLAIN,()=>k.band(grow(p,.4),0,k.lengthOf(grow(p,.4)),-.05,.02,2.05,2.32));for(const f of [face([-23.6,29.6],[-14.6,29.6]),face([-14.6,29.6],[-15,21.4])])dress(f,[[-1.4,[f.long*.25,f.long*.7],w(1,f.long*.36,2.7,{bars:[4,2,'#4a4d50'],frame:['#4a4d50',.08]})]])
  })
}
export const castle=inValley(town,{river:-53.2},{
  id:'rheinstein',name:['Rheinstein Castle','Burg Rheinstein'],place:['Germany','Deutschland'],spot:[7.85847,49.99358],zero:130,survey:80,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:SAND,roof:[ROOF,SLATE],chimneys:false,finial:0},
  clear:(x,z)=>x>-32&&x<26&&z>-31&&z<31&&!(x>-14&&z<-18)&&!(x>6&&z>12),mini:{view:[[-2,10,0],150,8,95],foot:-14},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#7d7468',uTree:'#465a30',uPath:'#b9ae99',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground)),
  about:['Heights of walls and ground come from the official survey of the surface and from the aerial picture of today. All houses, towers, battlements, windows, the chapel and the walls are drawn by hand after photographs from all sides, to about half a metre. The north side over the cliff and the small inner yard are estimated, and the rooms are not shown.','Die Höhen von Mauern und Gelände stammen aus der amtlichen Vermessung der Oberfläche und aus dem Luftbild von heute. Alle Häuser, Türme, Zinnen, Fenster, die Kapelle und die Mauern sind von Hand nach Fotografien von allen Seiten gezeichnet, auf etwa einen halben Meter genau. Die Nordseite über dem Abgrund und der kleine innere Hof sind geschätzt, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Rebuilt from 1825 to 1829 as the summer seat of a Prussian prince.','Von 1825 bis 1829 als Sitz eines preußischen Prinzen wieder aufgebaut.']]],
  home:[[-1,11,1],150,9,105],
  sights:[[['From the Rhine','Vom Rhein'],[2,9,0],82,-4,120],[['Chapel','Kapelle'],[-3,1,21],150,10,42],[['Main house','Wohnbau'],[-9,16,-4],175,8,70],[['Rounded west side','Gerundete Westseite'],[-13,16,-5],265,6,62],[['Garden','Garten'],[3,3,2],170,40,60],[['From above','Von oben'],[-2,8,1],215,48,105]],
  story:[['The castle stands on a rock high over the Rhine below Bingen. It served the toll on the river and was a ruin when Prince Frederick of Prussia, a nephew of the king, bought it on 31 March 1823.','Die Burg steht auf einem Felsen hoch über dem Rhein unterhalb von Bingen. Sie diente dem Rheinzoll und war eine Ruine, als Prinz Friedrich von Preußen, ein Neffe des Königs, sie am 31. März 1823 kaufte.'],
    ['From 1825 to 1829 he had it rebuilt in the Gothic taste and gave it the name Rheinstein; the chapel with the family graves followed around 1842. In 1975 the opera singer Hermann Hecher bought the castle and had it repaired over many years.','Von 1825 bis 1829 ließ er sie im gotischen Geschmack wieder aufbauen und nannte sie Rheinstein; um 1842 folgte die Kapelle mit den Familiengräbern. 1975 kaufte der Opernsänger Hermann Hecher die Burg und ließ sie über viele Jahre instand setzen.']],
  sources:[['Burgenwelt: Burg Rheinstein','https://www.burgenwelt.org/deutschland/rheinstein/burgenwelt-rheinstein-deutschland.pdf']]
})
