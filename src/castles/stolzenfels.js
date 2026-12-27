import {inValley} from './valley.js'
import town from './towns/stolzenfels.js'
import {face,facesOf,mason,side} from './facade.js'
import {roofer,turned} from './roofs.js'
import {arc,CLOTH,DARK,frame,grow,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE} from './kit.js'

// Every house, tower and battlement drawn by hand on the measured outlines, after photographs from the Rhine, the hill and the air.
const CREAM='#f1ddbd',PALE='#d9d2c4',OCHRE='#dcc3a0',RUST='#a89a86',BASALT='#4b494c',SAND='#dccdae',COPPER='#69736e',LEAD='#8b8f8f',FRAME='#aab0ad',RED='#6e2f2a'
const story=(name,text)=>({item:{name,text}})
const KEEP=turned([[-4.1,9.9],[4.2,10],[1.8,16.4],[-.3,19.4],[-1.6,19.7],[-4.2,16]])
const SOUTH=turned([[9,4.9],[16.4,5],[19.6,14.9],[18.9,16.4],[9.2,19.6],[7.8,18.8],[6.3,11.6],[7.7,7.8]]),MIDDLE=turned([[7.4,-3],[16.5,-5.5],[18.8,2.6],[9.9,5.5]]),LINK=turned([[5.1,-6.3],[14.7,-10],[16.2,-5.2],[7.2,-2.7]])
const NORTH=turned([[0,-22.4],[9.4,-25],[14.1,-9.7],[5.1,-6.3]]),BRIDGE=turned([[-6.2,-20.5],[.1,-22.1],[1.7,-15.4],[-4.9,-14.4]])
const WEST=turned([[-15.9,-20.3],[-6.1,-20.5],[-4.9,-2.5],[-14.4,-1.7]]),WEST2=turned([[-14.4,-1.7],[-4.9,-2.5],[-4.4,4.9],[-5.9,6.9],[-13.7,7.5]]),WEST3=turned([[-13.7,7.5],[-5.9,7],[-7,17.8],[-10.6,18.7],[-12.9,17.7]])
const GATE=turned([[5,36.3],[8.4,29.3],[13.5,30.4],[14.2,31.9],[11.9,37.9],[11.4,39]]),GATE2=turned([[4.2,27.6],[6.5,22],[12.1,24.4],[9.8,30]])
const YARD=turned([[17.5,16.8],[23.2,15],[25.6,18.6],[27.3,24],[26.6,30.4],[23.4,34.6],[17,33],[13.4,31],[11,27],[12,22]]),TERRACE=turned([[14,-10],[9.5,-26],[13.4,-31.4],[17.6,-29.2],[21.8,-25.2],[24.4,-20.6],[24,-14.6],[20.6,-8.6],[17,-4.6]])
// The horseshoe wall around the pergola garden, from the west wing round the tower to the north wing.
const GARDEN=[[-15.8,-20],[-15.9,-30],[-15.2,-35],[-12.8,-39],[-9,-41.6],[-5.5,-42.4],[-2,-41.6],[2,-39.4],[5,-35.6],[6.8,-31],[7.8,-26.6]],BED=[[-12.7,-20],[-12.8,-30],[-12.2,-33.8],[-10.4,-36.6],[-7.6,-38.4],[-5.5,-38.8],[-3.2,-38.4],[-.2,-36.8],[2,-34],[3.6,-30],[4.4,-24.2]]
function draw(k,ground){
  const m=mason(k,{stone:CREAM,trim:PALE,roof:COPPER,metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:COPPER,edge:PALE})
  const w=(n,a,b,more)=>({n,w:a,h:b,gap:.12,kind:'rect',over:false,sill:false,deep:0,frame:[FRAME,.1],bars:[2,3,FRAME],...more}),hole=(a,b,more)=>w(1,a,b,{bars:null,...more})
  const dress=(f,list)=>m.dress(f.part(0,f.long,.07),list)
  const row=(f,u0,u1,y,every=.75,ink=CREAM,out=.24)=>{loose('#a08e78',PLAIN,()=>block(f,u0,u1,y-.42,y+.01,.03,-.05));loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)arch(f,u0+(i+.5)*e,y-.6,y-e*.36,e*.5-.07,.14,out,5)})}
  const pipe=(f,u,y0,y1)=>loose('#4a4a4a',PLAIN,()=>{block(f,u-.06,u+.06,y0,y1,.16,.03);block(f,u-.16,u+.16,y1-.35,y1,.28,.03)})
  const front=(ring,b)=>{const a=b/57.2958,d=[Math.sin(a),-Math.cos(a)];return facesOf(ring).filter(q=>q.long>.6).sort((p,q)=>d[0]*q.n[0]+d[1]*q.n[1]-d[0]*p.n[0]-d[1]*p.n[1])[0]}
  /** A house whose top stands out on a row of small arches: foot, row of arches, walk, height of the merlons. */
  const hall=(ring,y0,y,top,{out=.24,every,ink,kind,merlon=1.05,gap=.72,high=.95,breast=1.05,discs=0,skirt=3}={})=>{
    const big=grow(ring,out),own=ink?{ink,kind}:{}
    k.using(own,()=>{k.solid(ring,y0,y);k.solid(big,y-.02,top);R.crest(big,top-.02,{breast,high,merlon,gap,thick:.42})});loose('#6d7773',PLAIN,()=>k.lid(grow(ring,-.1),top+.03))
    for(const f of facesOf(ring))if(f.long>.5)row(f,0,f.long,y,every??Math.min(.78,f.long),ink||CREAM,out)
    if(discs)for(const f of facesOf(big))if(f.long>skirt)loose('#a39c90',PLAIN,()=>{const n=Math.round(f.long/2.1);for(let i=0;i<n;i++){const [x,z]=f.at((i+.5)*f.long/n,.03),y=top+.45;k.polygon(Array.from({length:8},(_,j)=>{const a=j/8*Math.PI*2;return [x+f.d[0]*Math.cos(a)*.17,y+Math.sin(a)*.17,z+f.d[1]*Math.cos(a)*.17]}))}})
  }
  const tower=(x,z,r,y0,y,top,{n=8,turn=22.5,...own}={})=>{hall(arc(x,z,r,turn,turn+360,n),y0,y,top,{out:.2,breast:.55,high:.85,merlon:.75,gap:.5,...own})}
  const ridge=(ring,a,b,y,top,d=-1)=>R.hip(grow(ring,d),a,b,y,top,{over:0})
  const rose=(f,u,y,r,ink=SAND)=>{const [x,z]=f.at(u,.05),p=(a,q,o=0)=>[x+f.d[0]*Math.cos(a)*q+f.n[0]*o,y+Math.sin(a)*q,z+f.d[1]*Math.cos(a)*q+f.n[1]*o];loose('#363e45',DARK,()=>k.polygon(Array.from({length:14},(_,i)=>p(i/7*Math.PI,r))));loose(ink,PLAIN,()=>{for(let i=0;i<14;i++)k.beam(p(i/7*Math.PI,r,.03),p((i+1)/7*Math.PI,r,.03),r*.2);for(let i=0;i<3;i++)k.beam(p(i/3*Math.PI,r,.03),p(i/3*Math.PI+Math.PI,r,.03),r*.13)})}
  const door=(f,u,y,a,h,{ink=RED,kind='pointed'}={})=>{const p=(q,v)=>{const [x,z]=f.at(q,.05);return [x,v,z]};loose(ink,PLAIN,()=>k.polygon([p(u-a,y),p(u+a,y),...Array.from({length:9},(_,i)=>{const t=i/8*Math.PI,s=kind==='pointed'?1.5:1;return p(u+Math.cos(t)*a,y+h-a*s+Math.sin(t)**(kind==='pointed'?.8:1)*a*s)})]));loose(PALE,PLAIN,()=>{if(kind==='round')arch(f,u,y,y+h-a,a,.22,.1,12);else for(const s of [-1,1])k.beam(p(u+s*a,y),p(u+s*a,y+h-a*1.4),.12,.1)})}

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The five-sided keep of the medieval castle turns its edge to the hill, the side from which an attack was easiest.','Der fünfeckige Bergfried der mittelalterlichen Burg wendet seine Kante dem Berg zu, der Seite, von der ein Angriff am leichtesten war.']),()=>{
    hall(KEEP,3,44.7,46.1,{out:.5,every:.95,breast:.65,high:.95,merlon:1.15,gap:.75});loose(PALE,PLAIN,()=>k.band(KEEP,0,k.lengthOf(KEEP),-.05,.09,34.3,34.5))
    const e=face([1.8,16.4],[4.2,10]),s=face([-.3,19.4],[1.8,16.4]),n=face([4.2,10],[-4.1,9.9]),o=face([-4.1,9.9],[-4.2,16]);dress(e,[[39.5,[3.2],w(1,.75,1.6)],[36,[2.6],hole(.18,.8)]]);dress(s,[[39.5,[1.5],w(1,.6,1.5)],[29,[2.4],w(1,.8,1.6)]]);dress(n,[[39.5,[4.1],w(1,.9,2)],[36.2,[4.1],hole(.18,.8)],[32.4,[4.1],hole(.18,.8)],[22.6,[4.1],w(1,1.1,2.5,{kind:'pointed'})]]);dress(o,[[39.5,[3],w(1,.7,1.5)],[30,[3],hole(.2,.9)]])
    for(const [y,a] of [[38.4,1],[21.7,1.25]])k.using({ink:PALE},()=>{block(n,4.1-a,4.1+a,y,y+.25,1);for(const u of [-a+.1,a-.1])block(n,4.1+u-.1,4.1+u+.1,y-.7,y,.8,-.05,.1);block(n,4.1-a,4.1+a,y+.95,y+1.1,1,.86);for(let i=0;i<=5;i++)block(n,4.1-a+i*a*.38,4.1-a+i*a*.38+.12,y+.2,y+1,.98,.88)})
    k.using({ink:LEAD,kind:PLAIN},()=>{k.solid(arc(-.5,12.6,1.35,0,360,16),46,47);k.cone(-.5,12.6,1.5,.2,47,47.8,16)});loose('#d8d8d6',PLAIN,()=>k.cone(-.5,12.6,.1,.06,47,60,8));loose('#f0eee8',CLOTH,()=>k.solid(rect(frame(.7,12.6,90),2.2,.04),57.8,59.4))
  })

  /* ---- The south wing over the court ---- */
  k.using(story(['South wing','Südflügel'],['The stone bay window over the outer court is the richest piece of the front, in the style of the English Gothic.','Der steinerne Erker über dem Vorhof ist das reichste Stück der Front, im Stil der englischen Gotik.']),()=>{
    hall(SOUTH,4,23.7,24.9,{discs:1});ridge(SOUTH,[12.2,8.6],[13.4,14.6],24.95,27)
    const f=face([19.6,14.9],[16.4,5]),s=face([9.2,19.6],[18.9,16.4]),c=face([18.9,16.4],[19.6,14.9]),two=(b,more)=>w(1,.85,b,{bars:[2,4,FRAME],...more})
    dress(f,[[19.6,[1.5,8.8],two(2.75)],[16.5,[1.5,8.8],two(1.5)],[13,[1.5,8.8],two(1.55)]]);dress(f,[[14.8,[10],w(1,.5,2,{kind:'pointed',bars:null})]]);dress(c,[[19.6,[.8],hole(.45,2.7)],[13,[.8],hole(.45,1.5)]]);dress(s,[[19.6,[2,5,8],two(2.75)],[15.6,[2,5,8],two(2.3)],[12.2,[3.5,6.5],two(1.7)]]);pipe(f,2.9,11.5,23.6);pipe(f,7.8,11.5,23.6)
    // The bay window: three sides with tracery on corbels, a small open arch below.
    const [x,z]=f.at(5.35,-.3),ring=turned([f.at(3.75,-.1),f.at(4.25,1.05),f.at(6.45,1.05),f.at(6.95,-.1)]),INK='#b7b9b2'
    k.using({ink:INK,kind:PLAIN},()=>{k.solid(ring,18.1,24.1);const big=grow(ring,.12);k.solid(big,17.9,18.15);k.solid(big,19.3,19.5);k.solid(big,23.7,24.25);R.peak(big,[x,z],[[0,24.25],[.95,24.9]]);for(const u of [3.95,4.8,5.9,6.75]){for(const [y,o] of [[17.1,.9],[16.3,.6],[15.6,.35]])block(f,u-.2,u+.2,y,y+.85,o,-.05,o*.4);const [a,b]=f.at(u,u>4.2&&u<6.5?1.1:.4);k.cone(a,b,.12,.03,24.1,25.8,5)}})
    for(const g of facesOf(ring))if(g.long>1&&g.n[0]*f.n[0]+g.n[1]*f.n[1]>.2)dress(g,[[19.7,g.long>2?[.65,g.long-.65]:[g.long/2],w(1,g.long>2?.85:.7,3.7,{kind:'pointed',bars:[2,4,INK],frame:[INK,.12]})]]);dress(f,[[16.2,[5.35],hole(1,1.6,{kind:'pointed',frame:[INK,.1]})]])
    // Two turrets on the side of the keep and the round stair of rough stone between the houses.
    tower(9.4,18,1.9,24,28.4,29.1);tower(7.3,10.6,2.3,4,28.4,29.1);dress(front(arc(9.4,18,1.9,22.5,382.5,8),90),[[26.6,[.7],hole(.5,1)]]);k.solid(turned([[4.2,10],[5.6,10.6],[7.4,18.6],[6.5,22],[2,21],[-.3,19.4],[1.8,16.4]]),4,17);
    k.using({ink:RUST,kind:RUBBLE},()=>tower(13.6,4.9,1.75,20,35.2,36,{ink:RUST,kind:RUBBLE,n:16,turn:0,every:.55,breast:.7}));for(const b of [100,10,280])dress(side(13.6,4.9,1.78,b),[[30.6,[1],hole(.5,1)]])
  })

  /* ---- The middle block with its four turrets ---- */
  k.using(story(['Middle block','Mittelbau'],['The tallest house of the palace, with a turret on each corner. A covered way leads from it into the chapel.','Der höchste Bau des Schlosses mit einem Türmchen an jeder Ecke. Von hier führt ein gedeckter Gang in die Kapelle.']),()=>{
    hall(MIDDLE,3,28.5,29.4,{discs:0,breast:.6,high:.95});R.up([[8.4,29.6,-2.6],[16,29.6,-4.6],[13.8,30.2,.1]]);const f=face([18.8,2.6],[16.5,-5.5])
    dress(f,[[24.3,[2.9,5.7],w(1,.95,2.1,{bars:[2,4,FRAME]})],[19.4,[2.9,5.7],w(1,1.4,3,{bars:[3,4,FRAME]})],[12.2,[2.9,5.7],w(1,1,4.5,{bars:[2,5,FRAME]})]])
    for(const [x,z,r,y] of [[17.3,2,1.6,24.8],[15.4,-4.9,1.9,24.8],[8.7,-3.1,1.65,22],[10.6,4.4,1.7,22]]){const ring=arc(x,z,r-.12,22.5,382.5,8);k.solid(ring,4,y);tower(x,z,r,y-.05,31,31.9);for(const q of facesOf(ring))row(q,0,q.long,y,q.long,CREAM,.14);for(const b of [90,180,0,270])dress(front(arc(x,z,r,22.5,382.5,8),b),[[29.6,[.62],hole(.5,1)]])}
    hall(LINK,3,23.7,24.9,{discs:0});const g=face([16.2,-5.2],[14.7,-10]);dress(g,[[24.7,[3.3],hole(.6,.95)],[20,[3.3],hole(.4,.8)],[14.3,[3.3],w(1,.75,1.9)],[11.3,[3.3],w(1,.75,2)]]);k.using({ink:PALE},()=>{block(g,2.3,4.4,10.4,10.65,.85);block(g,2.3,4.4,11.4,11.55,.85,.72);for(let i=0;i<8;i++)block(g,2.35+i*.28,2.45+i*.28,10.6,11.5,.82,.74);for(const u of [2.6,4.1])block(g,u-.12,u+.12,9.8,10.4,.7,-.05,.1)})
    const c=face([7.4,-3],[9.9,5.5]);dress(c,[[24.4,[2.6,5.8],w(1,.9,2)],[19.4,[2.6,5.8],w(1,1.2,2.8)],[13.6,[4.2],w(1,1.2,3)]])
  })

  /* ---- The north wing with the great halls ---- */
  k.using(story(['North wing','Nordflügel'],['Below lies a hall that opens to the terrace over the Rhine. The painting on the wall is a fresco under a gilded roof.','Unten liegt eine Halle, die sich zur Terrasse über dem Rhein öffnet. Das Bild an der Wand ist ein Fresko unter einem vergoldeten Dach.']),()=>{
    hall(NORTH,3,23.7,24.9,{discs:1});ridge(NORTH,[4.9,-20.6],[9,-9.6],24.95,27.1)
    const f=face([14.1,-9.7],[9.4,-25]),n=face([9.4,-25],[0,-22.4]),c=face([0,-22.4],[5.1,-6.3]),big=(n,a=1.45)=>w(1,a,3,{bars:[n,5,FRAME]})
    dress(f,[[19.4,[1.4],big(3,2)],[19.4,[5.4,9.9],big(2)],[13.2,[1.4,4,11],big(2,1.35)]]);dress(n,[[19.4,[5.2],w(1,2.3,2.8,{bars:[4,3,FRAME]})],[19.4,[8.4],big(1,.8)],[13.6,[4.4,7.6],w(1,1.1,2.6)],[24.6,[3,6],hole(.4,.5)]]);dress(c,[[19.4,[8,11,14],big(2,1.2)],[14,[8,11,14],w(1,1.1,2.4)]]);pipe(f,2.8,7,23.6);pipe(f,12.9,7,23.6)
    loose('#a8694c',PLAIN,()=>block(f,4.95,10.05,12.8,16.5,.05));loose('#b9835a',PLAIN,()=>{for(const [u,y,a,h] of [[5.6,13,.5,2],[6.5,13.1,.45,2.2],[7.4,13,.6,2.5],[8.4,13.2,.4,2],[9.3,13,.5,1.9]])block(f,u-a*.4,u+a*.4,y,y+h,.07);block(f,5,10,15.6,16.1,.065)});loose('#c79f4f',PLAIN,()=>{block(f,4.8,10.2,16.7,17.2,.9,-.02,.7);block(f,4.8,10.2,17.2,17.55,.7,.55);for(const u of [4.9,10.1])block(f,u-.08,u+.08,16.2,17.8,.95,.8)})
    for(const u of [1.7,3.8,11.4])door(f,u,7,.55,2.9);door(f,7.5,7,1.7,3.6,{ink:'#4a3530',kind:'round'});loose(PALE,PLAIN,()=>{for(const u of [6.6,7.5,8.4])block(f,u-.05,u+.05,7,10.2,.1)})
    // The corner tower: eight-sided above, round at the foot.
    const T=[10.9,-24.8];k.solid(arc(...T,3.3,0,360,28),2,12);k.solid(arc(...T,3.25,22.5,382.5,8),12,14.2,{out:0});tower(...T,3.2,11.9,24.2,26.4,{merlon:.95,gap:.62,breast:.85});for(const b of [90,45,0,135]){dress(front(arc(...T,3.2,22.5,382.5,8),b),[[24.7,[1.22],hole(.55,1)],[19.4,[1.22],w(1,.8,3)],[13,[1.22],w(1,.8,3.3)]]);if(b<100)dress(side(...T,3.31,b),[[7.8,[1],hole(.75,2.1,{kind:'round'})]])}
  })

  /* ---- The hall that joins the two wings, over the way to the garden ---- */
  k.using(story(['Way to the garden','Durchgang zum Garten'],['Under this house a wide arch opens from the court to the pergola garden.','Unter diesem Bau öffnet sich der Hof mit einem weiten Bogen zum Pergolagarten.']),()=>{
    hall(BRIDGE,16.8,23.7,24.9,{});const n=face([.1,-22.1],[-6.2,-20.5]),s=face([-4.9,-14.4],[1.7,-15.4])
    for(const [f,top] of [[n,15.8],[s,15.2]]){const a=2.55,h=1.5,c=f.long/2;k.plate(f.frame(c,-.4),[[-c-.4,7],[c+.4,7],[c+.4,16.9],[-c-.4,16.9]],[[[-a,7.2],[a,7.2],...Array.from({length:11},(_,i)=>{const t=i/10*Math.PI;return [Math.cos(t)*a,top-h+Math.sin(t)*h]})]],.8);dress(f,[[19.4,[c],w(1,2.2,2.6,{bars:[4,3,FRAME]})]])}
    loose('#a99c88',PAVING,()=>k.lid(BRIDGE,11.6))
  })

  /* ---- The west wing ---- */
  k.using(story(['West wing','Westflügel'],['The old houses on the side of the hill, joined into one wing. Its stair tower shows the rough stone of the medieval castle.','Die alten Häuser auf der Bergseite, zu einem Flügel verbunden. Der Treppenturm zeigt den Bruchstein der mittelalterlichen Burg.']),()=>{
    hall(WEST,4,22.6,23.7,{discs:1});ridge(WEST,[-11.2,-17],[-9.5,-5.4],23.75,25.4);hall(WEST2,4,21.5,22.5,{});ridge(WEST2,[-9.6,.6],[-9.2,4.6],22.55,24.3);hall(WEST3,4,19.2,20.3,{})
    const o=face([-15.9,-20.3],[-14.4,-1.7]),n=face([-6.1,-20.5],[-15.9,-20.3]),c=face([-4.9,-2.5],[-6.1,-20.5]),p=face([-14.4,-1.7],[-13.7,7.5]),q=face([-13.7,7.5],[-12.9,17.7]),d=face([-4.4,4.9],[-4.9,-2.5])
    for(const u of [1,6,9,14])k.using({ink:CREAM},()=>block(o,u-.6,u+.6,4,20.6,1.1,-.1,.5));dress(o,[[18.3,[3.4,7.5,11.5,16.4],w(1,1.1,2.4)],[13.4,[3.4,7.5,11.5,16.4],w(1,1,2)]]);dress(n,[[18.4,[2.4,6.8],w(1,1.4,2.7,{bars:[3,4,FRAME]})],[13.4,[2.4,6.8],w(1,1.1,2.3)]]);dress(p,[[18,[2.4,6.6],w(1,1,2)],[13.4,[2.4,6.6],hole(.6,1.2)]]);dress(q,[[15.6,[2.4,5.2,8],hole(.6,1.2)]])
    dress(c,[[18.4,[2,5,8.4,14.6],w(1,1.05,2.4)],[13.4,[2,5,14.6],w(1,1,2.2)]]);dress(d,[[17.6,[2,5],w(1,1,2)],[13.2,[2,5],w(1,.9,1.8)]])
    k.using({ink:RUST,kind:RUBBLE},()=>tower(-5.7,-12.8,1.75,4,30,31,{ink:RUST,kind:RUBBLE,every:.6,breast:.6}));for(const [b,y] of [[90,27.4],[90,21],[45,17],[90,13],[0,28]])dress(front(arc(-5.7,-12.8,1.75,22.5,382.5,8),b),[[y,[.67],hole(.5,1)]]);m.chimney(-9,-3.4,0,24,27,{l:.9,w:.7,flues:0,hat:false,ink:PALE,box:1})
    // The covered walk bends round the keep to the gatehouse.
    const walk=turned([[-12.6,17.6],[-9.4,21.2],[-4.6,24.2],[.4,26.2],[5,27.4],[6.2,22.6],[2,22],[-3,20.8],[-7.2,17.6]]);k.solid(walk,4,19.6);loose('#77695b',SLATE,()=>k.lid(grow(walk,-.4),19.66));const g=[[-7.2,18.6],[-11.2,19.4],[-9.4,21.2],[-4.6,24.2],[.4,26.2],[5,27.4]].slice(1);k.parapet(g,19.5,{closed:false,thick:.45,breast:.9,high:.95,merlon:1.05,gap:.72,loops:false});for(let i=1;i<g.length;i++){const f=face(g[i-1],g[i]);row(f,0,f.long,19.5,.8,CREAM,.2);dress(f,[[15,[f.long/2],hole(.5,1)]])}
    k.solid(turned([[-13,17.7],[-19,17.6],[-21.6,16.6],[-21.2,18.2],[-12,21.6]]),4,12.6)
  })

  /* ---- The gatehouse ---- */
  k.using({ink:OCHRE,kind:PLASTER,...story(['Gatehouse','Torbau'],['The way crosses a bridge and passes through this gatehouse into the outer court.','Der Weg führt über eine Brücke und durch diesen Torbau in den Vorhof.'])},()=>{
    const own={ink:OCHRE,kind:PLASTER};hall(GATE,1,19.6,20.4,own);hall(GATE2,3,18.4,19.2,own);tower(14.2,31,1.85,3,22.6,23.3,own);tower(12.3,38.2,1.5,0,21.6,22.4,{ink:RUST,kind:RUBBLE,every:.5});tower(5.4,35.9,1.3,1,21.4,22.2,own)
    const e=face([11.9,37.9],[14.2,31.9]),i=face([13.5,30.4],[8.4,29.3]),n=face([12.1,24.4],[6.5,22]),t=face([9.8,30],[12.1,24.4]),s=face([5,36.3],[11.4,39]),o=face([8.4,29.3],[5,36.3]),two=w(2,.55,1.5)
    dress(e,[[16.2,[1.7,4.2],two],[12.6,[2.8],two]]);dress(t,[[15.4,[1.4,3.6,5.2],two],[11.4,[1.2,2.4],hole(.7,2.1,{kind:'pointed'})]]);dress(i,[[16,[2.6],two]]);dress(n,[[15,[3],two]]);dress(o,[[16,[2,5.4],two],[11.6,[2,5.4],hole(.6,1.2)]]);door(e,3,11,1.35,3.4,{ink:'#3b332d',kind:'round'});door(s,3.6,8,1.5,4.2,{ink:'#3b332d',kind:'round'});dress(s,[[16,[2,5],two]]);dress(front(arc(14.2,31,1.85,22.5,382.5,8),90),[[19.4,[.7],hole(.55,1)],[14.4,[.7],hole(.55,1)]])
  })

  /* ---- The chapel: dark basalt with panels of light stone ---- */
  k.using({ink:SAND,kind:PLASTER,...story(['Chapel','Kapelle'],['The palace chapel, the last part to be built: dark basalt with light stone, two slender towers of eight sides and a choir with many pinnacles.','Die Schlosskapelle, der letzte Bau der Anlage: dunkler Basalt mit hellem Stein, zwei schlanke achteckige Türme und ein Chor mit vielen Fialen.'])},()=>{
    const dark=d=>loose(BASALT,PLAIN,d),nave=turned([[17.5,-4.1],[24.8,-6.1],[24.1,-8.5],[28.3,-9.7],[30.7,-1],[26.5,.1],[25.8,-2.3],[18.4,-.3]]),apse=turned([[28.8,-7.8],[32.7,-8.7],[34.4,-7.7],[34.9,-5.8],[34.1,-4],[30,-2.8]])
    const spire=(x,z,h=1.6,y=11.4)=>dark(()=>{k.solid(rect(frame(x,z,15),.42,.42),y-3,y+.8);k.cone(x,z,.34,.03,y+.8,y+.8+h,4);k.cone(x,z,.16,.16,y+h+.2,y+h+.4,4)})
    k.using({ink:BASALT,kind:RUBBLE},()=>{k.solid(nave,-6,3.6,{out:.4});k.solid(apse,-7,2.6,{out:.45})});k.solid(nave,3.5,10.2);k.solid(apse,2.5,10.4)
    for(const [ring,top] of [[nave,10.2],[apse,10.4]]){dark(()=>{k.band(ring,0,k.lengthOf(ring),-.05,.18,top-.35,top);k.band(ring,0,k.lengthOf(ring),-.05,.14,6.1,6.3)});k.using({ink:BASALT,kind:PLAIN},()=>R.crest(ring,top,{thick:.3,breast:.35,high:.45,merlon:.5,gap:.4,out:.1}));for(const f of facesOf(ring))if(f.long>1.2)dark(()=>{for(const u of [.02,f.long-.02]){block(f,u-.2,u+.2,-4,10.6,.42,-.1,.3);for(let y=3;y<9.8;y+=.62)block(f,u<1?u:u-.42,u<1?u+.42:u,y,y+.31,.06)}})}
    ridge(turned([[17.5,-4.1],[29.5,-7.5],[30.6,-3.2],[18.4,-.3]]),[19,-2.5],[29,-5.2],10.3,12.1,-.35);ridge(turned([[24.1,-8.5],[28.3,-9.7],[30.7,-1],[26.5,.1]]),[26.4,-8.3],[28.4,-1.2],10.3,12.1,-.35);k.using({ink:COPPER,kind:SLATE},()=>R.peak(grow(apse,-.3),[30.6,-5.9],[[0,10.5],[.97,13]]))
    for(const f of facesOf(apse))if(f.long>1.2&&f.n[0]>-.3){dress(f,[[4,[f.long/2],w(1,f.long>2.6?.8:.7,4.9,{kind:'pointed',bars:[2,5,SAND],frame:['#d8b98a',.22]})]]);rose(f,f.long/2,-.6,.42,'#77736e');loose('#ddd2bb',PLAIN,()=>block(f,f.long/2-.5,f.long/2+.5,2.6,3.6,.05))}
    for(const [f,u] of [[face([26.5,.1],[30.7,-1]),2.2],[face([28.3,-9.7],[24.1,-8.5]),2.2]]){rose(f,u,7.4,1.15);door(f,u,1.4,.6,2.6,{ink:'#3b332d'})}
    for(const [x,z] of [[32.7,-8.7],[34.4,-7.7],[34.9,-5.8],[34.1,-4],[24.1,-8.5],[26.5,.1],[25.8,-2.3],[24.8,-6.1]])spire(x,z)
    for(const [x,z] of [[30.1,-8.9],[31.6,-2.6]]){
      const ring=arc(x,z,1.3,22.5,382.5,8),up=arc(x,z,1.12,22.5,382.5,8);k.using({ink:BASALT,kind:RUBBLE},()=>k.solid(arc(x,z,1.55,22.5,382.5,8),-7,3,{out:.2}));k.solid(ring,2.9,11.6);k.solid(up,11.5,19);dark(()=>{for(const [r,o,ys] of [[ring,.12,[6.1,11.3]],[up,.12,[14.9,18.8]]])for(const y of ys)k.band(r,0,k.lengthOf(r),-.05,o+.08,y,y+.25);for(const [px,pz] of ring)k.solid(rect(frame(px,pz,Math.atan2(px-x,-(pz-z))*57.2958),.3,.24),0,11.4)})
      for(const f of facesOf(ring))dark(()=>{for(const u of [0,f.long])for(let y=3.2;y<11;y+=.62)block(f,u?u-.24:u,u||.24,y,y+.31,.05)});for(const f of facesOf(up))dress(f,[[15.6,[f.long/2],hole(.42,2.1,{kind:'pointed',frame:[SAND,.08]})]]);dark(()=>{for(const [px,pz] of arc(x,z,1.32,22.5,382.5,8)){k.cone(px,pz,.12,.12,18.6,19.9,4);k.cone(px,pz,.16,.02,19.9,20.8,4)}})
      const S=(r,y)=>arc(x,z,r,22.5,382.5,8).map(([a,b])=>[a,y,b]),A=S(1.05,19),B=S(.16,26.4);k.using({ink:'#8b7d66',kind:PLAIN},()=>k.cone(x,z,1,.14,19,26.4,8));dark(()=>{A.forEach((a,i)=>{k.beam(a,B[i],.15);for(const t of [.2,.36,.52,.68,.84]){const p=a.map((v,j)=>v+(B[i][j]-v)*t),o=[(p[0]-x)*.16+p[0],p[1]+.12,(p[2]-z)*.16+p[2]];k.beam(p,o,.2)}});k.cone(x,z,.16,.1,26.3,27.2,6);k.cone(x,z,.12,.36,27.1,27.35,6);k.cone(x,z,.36,.06,27.35,27.6,6);k.cone(x,z,.05,.04,27.5,28.2,5)})
    }
  })

  /* ---- Terrace, garden and outer walls ---- */
  k.using({ink:PALE,kind:PLASTER,...story(['Terrace over the Rhine','Rheinterrasse'],['A terrace with a fountain lies before the great halls, high over the river.','Vor den großen Sälen liegt hoch über dem Fluss eine Terrasse mit einem Brunnen.'])},()=>{
    k.solid(TERRACE,-2,6.95,{out:.3});loose('#cdbfa6',PAVING,()=>k.lid(TERRACE,7));const path=[[13.4,-31.4],[17.6,-29.2],[21.8,-25.2],[24.4,-20.6],[24,-14.6],[20.6,-8.6]]
    loose(PALE,PLAIN,()=>{for(let i=1;i<path.length;i++){const f=face(path[i],path[i-1]);block(f,0,f.long,7.8,8.02,.06,-.3);block(f,0,f.long,6.95,7.15,.06,-.3);for(let u=.25;u<f.long;u+=.42)block(f,u-.09,u+.09,7.1,7.85,-.04,-.2);block(f,-.25,.25,6.9,8.2,.12,-.36)}})
    k.solid(arc(23.6,-22,1.5,0,360,10),0,7.05,{out:.3});k.cone(23.6,-22,1.1,1.55,-1.6,.1,10);R.crest(arc(23.6,-22,1.5,0,360,10),7,{breast:.9,high:0,merlon:9,gap:.01,thick:.25})
    loose('#8f8b83',PLAIN,()=>{k.solid(arc(17.8,-18.8,1.7,0,360,20),7,7.5);k.cone(17.8,-18.8,.25,.2,7.4,8.6,8);k.cone(17.8,-18.8,.2,.8,8.5,8.8,10)});k.water(arc(17.8,-18.8,1.45,0,360,20),7.52)
    k.solid(turned([[13.2,-32.4],[14.8,-31.6],[14.2,-30.2],[12.6,-31]]),2,9.8)
  })
  k.using(story(['Pergola garden','Pergolagarten'],['A garden in a horseshoe of walls, with a fountain in the middle and a pergola around it. The ring wall and the eight-sided tower at its end, the Adjutants’ Tower, go back to the years 1336 to 1338.','Ein Garten im Hufeisen der Mauern, mit einem Brunnen in der Mitte und einer Pergola ringsum. Ringmauer und Adjutantenturm am Ende gehen auf die Jahre 1336 bis 1338 zurück.']),()=>{
    const ring=turned([...GARDEN,...[...BED].reverse()]),top=[13,12.6,12.4,12.4,12.4,12.4,12.4,12.4,12.6,13.6,15.2]
    k.solid(ring,2,12.1);GARDEN.slice(1).forEach((b,i)=>{const a=GARDEN[i],f=face(b,a);const hi=Math.max(top[i],top[i+1]);k.solid(turned([f.at(0,.02),f.at(f.long,.02),f.at(f.long,-.5),f.at(0,-.5)]),11,hi);k.parapet([f.at(f.long),f.at(0)],hi,{closed:false,thick:.42,breast:.55,high:.8,merlon:1,gap:.65,loops:false});row(f,0,f.long,hi-.3,.8,CREAM,.14)})
    loose('#b9ab93',PAVING,()=>k.lid(turned(BED),8.9));loose('#6f8248',LEAVES,()=>{for(let i=1;i<BED.length;i++){const f=face(BED[i-1],BED[i]);if(i%2)block(f,0,f.long*.4,9.4,11.4,.75,.5)}for(const [r,n] of [[4.4,16],[2.6,8]])for(let i=0;i<n;i++){if(i%4===0)continue;const a=i/n*Math.PI*2;k.solid(rect(frame(-4.2+Math.sin(a)*r,-29.6-Math.cos(a)*r,i/n*360+90),r*3.6/n,.55),8.8,9.35)}});loose(PALE,PLAIN,()=>{for(let i=1;i<BED.length;i++){const f=face(BED[i-1],BED[i]),n=Math.max(1,Math.round(f.long/2.4));for(let j=0;j<n;j++){const [x,z]=f.at((j+.5)*f.long/n,.8);for(const e of [-.17,.17]){const [a,b]=f.at((j+.5)*f.long/n+e,.8);k.cone(a,b,.1,.09,8.9,11.3,6)}const [p,q]=f.at((j+.5)*f.long/n,1.1);k.beam([x,11.2,z],[p,11.2,q],.16)}block(f,0,f.long,11.25,11.5,.95,.65);for(let u=.2;u<f.long;u+=.45){const p=o=>{const [x,z]=f.at(u,o);return [x,11.62,z]};k.beam(p(-.1),p(1.25),.1,.14)}}});loose('#4d4a48',PLAIN,()=>{k.solid(arc(-4.2,-29.6,1.7,22.5,382.5,8),8.9,9.5);k.cone(-4.2,-29.6,.22,.16,9.4,10.9,7);k.cone(-4.2,-29.6,.25,.85,10.9,11.15,10)});k.water(arc(-4.2,-29.6,1.5,22.5,382.5,8),9.53)
    const T=[-5.6,-43.2];k.solid(arc(...T,3.5,0,360,28),2,12.4);tower(...T,3.25,12.3,22.4,23.2,{merlon:.95,gap:.62,every:.62});loose(CREAM,PLAIN,()=>k.cone(...T,3.5,3.1,12.35,13.1,28));for(const b of [0,45,90,315,270])dress(front(arc(...T,3.25,22.5,382.5,8),b),[[19.6,[1.24],hole(.65,1.2)],[16.2,[1.24],hole(.65,1.2)]]);dress(front(arc(...T,3.25,22.5,382.5,8),90),[[13.2,[1.24],hole(.8,1.6,{kind:'round'})]]);loose('#d8d8d6',PLAIN,()=>k.cone(...T,.06,.03,23,26,6))
    const O={ink:PALE,kind:PLASTER,thick:.6,merlon:[1,.55,.7]};R.rampart([[13.4,-31.4,7.4],[10.6,-38.4,7.2],[6.4,-45,7.4],[0,-49.6,7.6],[-7,-50.4,7.8],[-14,-47.4,7.6],[-18.6,-41,7.6],[-19.8,-32,7.6],[-19.8,-20,8]],ground,O);R.rampart([[-20.4,-20,7.6],[-21,-4,9.6],[-21.4,12,10.8],[-21.4,17.4,12]],ground,{ink:PALE,kind:PLASTER,thick:.6})
  })
  k.using({ink:PALE,kind:PLASTER,...story(['Outer court','Vorhof'],['The terrace before the south wing, with stairs down to the chapel.','Die Terrasse vor dem Südflügel, von der Treppen zur Kapelle hinabführen.'])},()=>{
    k.solid(YARD,1,11,{out:.25});loose('#b4a995',PAVING,()=>k.lid(YARD,11.05));const edge=[[20.6,16],[23.2,15],[25.6,18.6],[27.3,24],[26.6,30.4],[23.4,34.6]];loose('#55555a',PLAIN,()=>{for(let i=1;i<edge.length;i++){const f=face(edge[i],edge[i-1]);block(f,0,f.long,11.95,12.03,-.1,-.18);for(let u=.2;u<f.long;u+=.5)block(f,u-.03,u+.03,11,12,-.11,-.17)}});for(const [x,z] of [[24.6,18.6],[26.2,22.4],[26.2,26.6],[25,31],[22.4,33]]){loose('#8a8272',PLAIN,()=>k.cone(x,z,.45,.55,11,11.6,8));loose('#5f7a41',LEAVES,()=>{k.cone(x,z,.5,.85,12,12.7,8);k.cone(x,z,.85,.2,12.7,13.4,8)})}
    // Stairs between the planted steps, from the court down to the bridge of the chapel.
    const f=face([25.4,16.4],[21,.6]);for(let i=0;i<22;i++)block(f,i*.7,i*.7+.72,0,11-i*.2,0,-2.6);k.using({ink:PALE},()=>block(f,0,f.long,1,9,.3,0,.3));loose('#6f8248',LEAVES,()=>{for(const [x,z] of [[19.8,8],[19,5.4],[20.8,11]])k.solid(rect(frame(x,z,15),1.6,.9),6.4,7.8)})
  })
  k.using({ink:PALE,kind:PLASTER,...story(['Outer wall','Zwingermauer'],['The wall climbs in steps to its corner tower above the way from the Rhine.','Die Mauer steigt in Stufen zu ihrem Eckturm über dem Weg vom Rhein.'])},()=>{
    const O={ink:PALE,kind:PLASTER,thick:.8,merlon:[1,.55,.75]},P=[[25.4,1.2,7.8],[28,4.4,7.8],[31.6,10.6,7.8],[34,17.4,7.8]];R.rampart(P,ground,O);const Q=[[34,17.4],[36.6,31.6]],n=9;for(let i=0;i<n;i++){const a=t=>[Q[0][0]+(Q[1][0]-Q[0][0])*t/n,Q[0][1]+(Q[1][1]-Q[0][1])*t/n];R.rampart([[...a(i),8.4+i*.42],[...a(i+1),8.4+i*.42]],ground,{...O,merlon:[.7,.5,.7]})}
    {const f=face([34.4,18.6],[33.6,16.2]);block(f,.4,2,-4,8.9,1,-.2);const [x,z]=f.at(1.2,.3);R.crest(turned(rect(frame(x,z,f.turn),1.7,1.5)),8.8,{breast:.3,high:.7,merlon:.6,gap:.4,thick:.3})}
    const x=37,z=34,own={ink:PALE,kind:PLASTER};k.using({ink:PALE},()=>k.solid(arc(x,z,2.3,0,360,24),-6,10.4,{out:.35}));tower(x,z,2.55,10.3,15,15.7,{...own,every:.65});for(const q of facesOf(arc(x,z,2.3,22.5,382.5,8)))row(q,0,q.long,10.5,q.long,PALE,.3);for(const b of [45,90,135,180])dress(front(arc(x,z,2.55,22.5,382.5,8),b),[[12.2,[.97],hole(.7,1.3)]])
    R.rampart([[35.2,35.4,9.2],[29,35.8,9.8],[23.4,34.6,11.2],[17.6,33.2,12.2]],ground,O);R.rampart([[37.6,36.4,5],[38.6,43,3.6],[37,46,3.4]],ground,O);R.rampart([[12.4,39.6,7],[22,45.6,6.6],[33,45,5.2]],ground,{ink:RUST,thick:.7});k.using({ink:RUST,kind:RUBBLE},()=>{for(const x of [16.4,20.4,24.4])k.solid(rect(frame(x,38.8+(x-16)*.12,0),1.3,1.3),2,9)})
    // The bridge of the way over the ditch.
    const f=face([10.6,40.4],[7.2,38.8]);k.solid(turned([f.at(0),f.at(f.long),f.at(f.long,13),f.at(0,13)]),1,8.1)
  })
  loose('#a99c88',PAVING,()=>k.lid(turned([[-5.2,-14.6],[1.4,-15.4],[5,-6.4],[9.6,5],[7.6,8],[4,9.8],[-4.2,9.8],[-7,17],[-4.6,5]]),12.1))
}
const skip=[[-.5,12.5],[-2,14],[9,33],[8,25],[27,-5],[23,-3.5],[32.5,-6],[31.8,-3.7],[7,-15],[10.8,4.6],[12.5,-2],[19,-2.5],[14,12],[13,6],[9.5,15],[14.5,6],[8.6,-3.2],[17.6,2],[10.8,-25],[15.6,-5],[-9.5,2],[-10,12],[-11,-11],[-5.7,-12.8]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-67.4},{
  id:'stolzenfels',name:['Stolzenfels Castle','Schloss Stolzenfels'],place:['Germany','Deutschland'],spot:[7.59206,50.30308],zero:130,survey:110,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[CREAM,PLASTER],trim:PALE,roof:[COPPER,SLATE],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>x>-24&&x<41&&z>-54&&z<47&&!(x>30&&z<-12),mini:{view:[[10,16,-4],70,14,150],foot:0},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#8d8375',uTree:'#465a30',uPath:'#b9ae99',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:CREAM,kind:PLASTER},()=>draw(k,ground)),
  about:['Outlines, heights and ground come from the official 3D survey of today. Walls, towers, battlements, windows, chapel and terraces are drawn by hand after photographs from the Rhine side and from the air, to about half a metre. The sides towards the hill and the inner court are estimated, and the rooms are not shown.','Umrisse, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Mauern, Türme, Zinnen, Fenster, Kapelle und Terrassen sind von Hand nach Fotografien von der Rheinseite und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Die Seiten zum Berg und zum inneren Hof sind geschätzt, die Räume fehlen.'],
  home:[[8,18,-6],65,14,170],
  sights:[[['From the Rhine','Vom Rhein'],[12,16,-6],85,3,150],[['Chapel','Kapelle'],[29,11,-5],70,6,60],[['Bay window','Erker'],[16,19,9],100,8,55],[['Pergola garden','Pergolagarten'],[-2,14,-28],20,32,85],[['Gatehouse','Torbau'],[12,15,30],95,14,80],[['From above','Von oben'],[4,16,-4],45,48,150]],
  stages:[[2025,['Today','Heute'],['A palace in Gothic forms on the walls of a castle of the archbishops of Trier.','Ein Schloss in gotischen Formen auf den Mauern einer Burg der Erzbischöfe von Trier.']]],
  story:[['Archbishop Arnold of Isenburg built the castle from 1242 to hold the left bank of the Rhine for Trier and to collect a toll, across the river from Lahneck. The French destroyed it in 1688, and for a century the ruin served as a quarry.','Erzbischof Arnold von Isenburg ließ die Burg ab 1242 bauen, um das linke Rheinufer für Trier zu sichern und Zoll zu erheben, gegenüber von Lahneck. Die Franzosen zerstörten sie 1688, danach diente die Ruine ein Jahrhundert lang als Steinbruch.'],
    ['In 1823 the town of Koblenz gave the ruin to Crown Prince Frederick William of Prussia. After ideas of Karl Friedrich Schinkel it became his summer palace, finished in 1842; Friedrich August Stüler planned the chapel, built from 1843 to 1847.','1823 schenkte die Stadt Koblenz die Ruine dem preußischen Kronprinzen Friedrich Wilhelm. Nach Ideen Karl Friedrich Schinkels wurde sie bis 1842 sein Sommerschloss; die Kapelle plante Friedrich August Stüler, gebaut wurde sie von 1843 bis 1847.']],
  sources:[['KuLaDig: Schloss Stolzenfels','https://www.kuladig.de/Objektansicht/Drucken/O-59539-20130122-2']]
})
