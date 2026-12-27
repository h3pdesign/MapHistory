import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {arc,CLOTH,EARTH,GLASS,IRON,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {ruins} from './ruin.js'

// Chillon in metres around 6.92763 E, 46.41417 N; level 0 is 372 m above the sea, just under the lake. Plan, eaves and ridges follow
// the 3D buildings of swisstopo. Windows, corbels and turrets were measured in photographs, whose cameras were found from those roofs.
const STONE='#d9ccb4',PALE='#dccdb3',WHITE='#ebe6da',DAMP='#a89d8a',TRIM='#cbbfa9',OCHRE='#94745a',BROWN='#6b6058',DARKRED='#6d564c',OAK='#6d543d',RED='#7d4337',BRIDGE='#8f6550'
// Walls towards the lake and the shore, against the clock.
const A0=[-11.2,-55.4],A=[-17.9,-57.2],B=[-23.7,-51.8],C=[-28.2,-46.6],D=[-31.2,-41.6],E=[-30.1,-41.2],F=[-32.4,-33.9],G=[-35.9,-12],H=[-33.4,-2.8],I=[-31.1,5],J=[-20.3,32.7],K=[-13.9,38],N0=[-3.6,-43.2]
const P=[[-16.2,38.1],[-11.2,41.8],[-6,43.9],[9.6,49.3],[11.8,40.1]]
const OUT=[A0,A,B,C,D,F,G,H,I,J,K,...P.slice(1),[20.7,38.2],[21.2,27.7],[20.3,21.8],[21.7,18.3],[18,14],[15.3,14],[14.1,7],[14.1,3],[12.7,-5],[18,-9],[14,-13.6],[10.8,-13],[7.9,-21.5],[2.4,-31.7],[5,-33],[6.2,-36],[2,-40],N0]
const TERRACE=[[-11,42],[-8,47.4],[8,51],[14,55],[16.4,52.4],[18,47],[20.4,42.6],[21.7,38],[11,39]]
const SHORE=[[-9,-100],[.5,-80],[2.5,-77],[1.5,-74.5],[4,-73.5],[5.5,-71],[3,-65.5],[1,-64],[3,-49.5],[4.5,-46],[9,-41],[18.5,-21.5],[20.5,-19.5],[24,-10.5],[32,13.5],[36,22],[37,31],[35.5,35.5],[42.5,38],[46,43],[56.5,49],[64.5,55.5],[69,59.5],[77.5,66],[90,82],[110,120],[300,120],[300,-100]]
const edge=(ring,x,z)=>Math.min(...ring.map(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length],l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))}))
const near=(x,z)=>x>-46&&x<30&&z>-72&&z<66
function land(x,z,natural){
  if(near(x,z)&&!within(SHORE,x,z)){
    if(within(OUT,x,z))return edge(OUT,x,z)>3?5.4:-1
    if(within(TERRACE,x,z))return edge(TERRACE,x,z)>1?1.7:.3
    // Boulders and grass join the northern end to the shore.
    if(z<-50&&x>-24&&x<4)return natural<.45?-3:Math.min(natural,1.9)
    const d=edge(OUT,x,z);return x<0||z>40?Math.max(-3,.9-d*.55):-1.6
  }
  return natural<.45?-3:natural
}
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:OCHRE,metal:'#5b5f60'}),mr=mason(k,{stone:WHITE,trim:PALE,roof:RED,metal:'#5b5f60'}),{rows,block,loose}=m,{crag}=ruins(k,ground),{roll}=k
  const wall=(ring,y0,y1,openings=[],o)=>k.solid(ring,y0,y1,{openings,...o}),paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  /**
   * A roof over a ring: faces of [x, z, y] that share their edges, closed down to `base`, with eaves that stand out by `over`.
   * dry: edges, by the middle of them, that need no eaves.
   */
  function cap(faces,base,{ink=BROWN,over=.4,skirt,bare=()=>false}={}){
    const edges=new Map(),key=q=>q.join()
    const up=faces.map(f=>{let s=0;f.forEach((a,i)=>{const b=f[(i+1)%f.length];s+=a[0]*b[1]-a[1]*b[0]});return s>0?[...f].reverse():f})
    for(const f of up)f.forEach((a,i)=>{const b=f[(i+1)%f.length],back=key(b)+key(a);edges.has(back)?edges.delete(back):edges.set(key(a)+key(b),[a,b,f])})
    const V=q=>[q[0],q[2],q[1]],normal=f=>{let x=0,y=0,z=0;f.forEach((a,i)=>{const b=f[(i+1)%f.length];x+=(a[2]-b[2])*(a[1]+b[1]);y+=(a[1]-b[1])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[2]+b[2])});const l=Math.hypot(x,y,z);return [x/l,y/l,z/l]}
    const lay=(f,n)=>{const l=Math.hypot(n[0],n[2])||1,u=[n[2]/l,-n[0]/l],t=q=>l<.03?[q[0],q[1]]:[q[0]*u[0]+q[1]*u[1],q[2]/Math.max(l,.2)];for(let i=1;i<f.length-1;i++)k.tri(V(f[0]),V(f[i]),V(f[i+1]),[t(f[0]),t(f[i]),t(f[i+1])])}
    paint(ink,SLATE,()=>{for(const f of up)lay(f,normal(f))})
    k.using({...skirt},()=>{
      for(const [a,b] of edges.values())if(a[2]>base+.01||b[2]>base+.01)k.quad([a[0],base,a[1]],[b[0],base,b[1]],V(b),V(a))
      const ring=[],left=[...edges.values()];let q=left[0][0];while(left.length){const i=left.findIndex(e=>key(e[0])===key(q));if(i<0)break;ring.push([q[0],q[1]]);q=left.splice(i,1)[0][1]}
      k.lid(ring,base,[],true)
    })
    if(over)k.using({ink,kind:SLATE,loose:true},()=>{
      for(const [a,b,f] of edges.values()){
        const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=normal(f),o=[-(b[1]-a[1])/l,(b[0]-a[0])/l],fall=n[0]*o[0]+n[2]*o[1]
        if(l<.6||fall<.2||bare((a[0]+b[0])/2,(a[1]+b[1])/2))continue
        const d=over*fall/n[1],out=q=>[q[0]+o[0]*over,q[1]+o[1]*over,q[2]-d],A=out(a),B=out(b),low=q=>[q[0],q[1],q[2]-.13]
        lay([A,B,b,a],n);lay([low(a),low(b),low(B),low(A)],[-n[0],-n[1],-n[2]]);k.quad(V(low(A)),V(low(B)),V(B),V(A))
      }
    })
  }
  /** A gallery roof along a wall: outer edge, ridge and inner edge as lists of [x, z, y]. */
  const ridge=(outer,top,inner,base,o)=>{const f=[];for(let i=0;i<top.length-1;i++)f.push([outer[i],outer[i+1],top[i+1],top[i]],[top[i],top[i+1],inner[i+1],inner[i]]);cap(f,base,o)}
  /** Corbels in three steps with small arches between them, that carry a storey standing out by `out`; y0 to y1. */
  function throat(f,y0,y1,{every=1.05,out=.5,ink=STONE,u0=0,u1=f.long}={}){
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n,h=y1-y0,at=(u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]}
    loose('#5f5546',PLAIN,()=>{const v=(u,y)=>at(u,y,.03);k.quad(v(u0,y0+h*.45),v(u1,y0+h*.45),v(u1,y1),v(u0,y1))})
    loose(ink,PLAIN,()=>{
      for(let i=0;i<=n;i++){const u=u0+i*e,w=Math.min(.14,e*.15);if(n>1||i===0)for(let j=0;j<3;j++)block(f,u-w,u+w,y0+h*.2*j,y0+h*.2*(j+1)+.02,out*(j+1)/3)}
      for(let i=0;i<n;i++){const c=u0+(i+.5)*e,r=e/2-Math.min(.13,e*.14),s=y0+h*.6,top=h*.4-.08,q=6
        for(let j=0;j<q;j++){const a=Math.PI*(1-j/q),b=Math.PI*(1-(j+1)/q),x0=c+r*Math.cos(a),x1=c+r*Math.cos(b),h0=s+Math.min(top,r*Math.sin(a)*1.05),h1=s+Math.min(top,r*Math.sin(b)*1.05);k.quad(at(x0,h0,out),at(x1,h1,out),at(x1,y1,out),at(x0,y1,out));k.quad(at(x0,h0,0),at(x1,h1,0),at(x1,h1,out),at(x0,h0,out))}
        for(const [a,b] of [[c-e/2,c-r],[c+r,c+e/2]])k.quad(at(a,s,out),at(b,s,out),at(b,y1,out),at(a,y1,out))}
    })
  }
  /** A plain iron spike with a knob near its foot. */
  const spike=(x,y,z,h)=>loose('#565a5c',IRON,()=>{k.cone(x,z,.1,.025,y-.3,y+h,6);k.cone(x,z,.05,.17,y+h*.16,y+h*.22,8);k.cone(x,z,.17,.05,y+h*.22,y+h*.28,8)})
  const pane={n:1,w:.5,h:.8,kind:'rect',over:false,back:'dark',deep:.5,sill:false},slit={...pane,w:.18,h:1.2,deep:.7},loop=(w,h,o)=>({...pane,w,h,...o})
  const cross=(w,h)=>({n:2,w:w/2-.06,h,gap:.12,kind:'rect',over:false,back:'pane',deep:.3,frame:[TRIM,.2],bars:[1,2,TRIM]}),twin=(w,h)=>({n:2,w:w/2-.06,h,gap:.12,kind:'pointed',over:false,back:'pane',deep:.35,frame:[TRIM,.18],shaft:TRIM})
  /** Windows of two lights with a pointed arch and a small opening over them. */
  const gothic=(f,u,y,w=1.35,h=2.6)=>{const o=rows(f,[[y,[[u,{n:2,w:w*.38,h:h*.76,gap:w*.1,kind:'pointed',over:false,back:'pane',deep:.35,shaft:TRIM}]]]]);loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h*.72,w/2,.2,.07,10);block(f,u-w/2-.25,u+w/2+.25,y-.18,y,.14)});loose('#3b4248',GLASS,()=>{const q=[];for(let i=0;i<8;i++){const a=i/8*6.283,[x,z]=f.at(u+Math.cos(a)*w*.13,.03);q.push([x,y+h*.86+Math.sin(a)*w*.13,z])}k.polygon(q)});return o}
  /** Steps of a gable from [x, z, y] up to another place, each with a flat stone. */
  function steps(a,b,n,thick=.55){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=face([a[0],a[1]],[b[0],b[1]]);for(let i=0;i<n;i++){const u=l*i/n,v=l*(i+1)/n,y=a[2]+(b[2]-a[2])*(i+1)/n;k.solid([f.at(u,thick/2),f.at(v,thick/2),f.at(v,-thick/2),f.at(u,-thick/2)],y-(b[2]-a[2])/n-1.2,y+.45);loose('#8c7f6f',SLATE,()=>block(f,u-.12,v+.02,y+.45,y+.58,thick/2+.12,-thick/2-.12))}}
  /** A square chimney with a small open lantern. */
  const flue=(x,z,y0,y1,w=.85,turn=22,ink=STONE)=>{const g=s=>rect({x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)},w*s,w*s);paint(ink,PLASTER,()=>wall(g(1),y0,y1-.75));loose(ink,PLAIN,()=>{wall(g(1.25),y1-.8,y1-.68);for(const [a,b] of g(.8))k.box({x:a,z:b,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)},.2,.2,y1-.7,y1-.25);wall(g(1.3),y1-.25,y1-.12)});paint(DARKRED,SLATE,()=>k.cone(x,z,w*.75,0,y1-.12,y1+.3,4))}
  /** A slender round chimney with a stone point. */
  const reed=(x,z,y0,y1)=>paint(PALE,PLAIN,()=>{k.cone(x,z,.5,.42,y0,y1-2.6,8);k.cone(x,z,.55,.55,y1-2.65,y1-2.45,8);for(let i=0;i<6;i++){const a=i*1.047;k.beam([x+Math.cos(a)*.32,y1-2.5,z+Math.sin(a)*.32],[x+Math.cos(a)*.32,y1-1.5,z+Math.sin(a)*.32],.14)}k.cone(x,z,.5,.5,y1-1.5,y1-1.35,8);k.cone(x,z,.42,0,y1-1.35,y1,8)})
  const grid=(f,u,y,w,h)=>loose('#4a4541',IRON,()=>{const o=.32,q=(a,b)=>{const [x,z]=f.at(a,o);return [x,b,z]};for(let i=0;i<=6;i++)k.beam(q(u-w/2+w*i/6,y),q(u-w/2+w*i/6,y+h),.045);for(let i=0;i<=11;i++)k.beam(q(u-w/2,y+h*i/11),q(u+w/2,y+h*i/11),.045);for(const a of [-w/2,w/2])for(const b of [.1,h-.1]){const [x,z]=f.at(u+a);k.beam(q(u+a,y+b),[x,y+b,z],.05)}})
  /** A little roof of boards or tiles on a wall, and a closed wooden box with windows below it, on struts. */
  function bay(f,u0,u1,y0,y1,out,{ink=OAK,roof=OCHRE,rise=1,strut=2.6}={}){
    const q=(u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]},w=u1-u0
    loose(ink,WOOD,()=>{block(f,u0,u1,y0,y0+(y1-y0)*.5,out);block(f,u0,u1,y1-.18,y1,out);const n=Math.max(2,Math.round(w/.95));for(let i=0;i<=n;i++){const u=u0+(w-.12)*i/n;block(f,u,u+.12,y0,y1,out+.02,out-.12)}for(const u of [u0,u1-.1])block(f,u,u+.1,y0,y1,out);const s=Math.max(2,Math.round(w/1.7));for(let i=0;i<s;i++){const u=u0+.2+(w-.4)*i/(s-1);k.beam(q(u,y0-strut,.05),q(u,y0,out-.15),.16);k.beam(q(u,y0-.05,0),q(u,y0-.05,out),.16)}})
    loose('#5f6b70',GLASS,()=>block(f,u0+.05,u1-.05,y0+(y1-y0)*.5,y1-.18,out-.08))
    loose(roof,SLATE,()=>{const a=q(u0-.25,y1-.05,out+.35),b=q(u1+.25,y1-.05,out+.35),c=q(u1+.25,y1+rise,0),d=q(u0-.25,y1+rise,0);k.quad(a,b,c,d);k.quad(d,c,b,a);k.tri(a,d,q(u0-.25,y1-.05,0),[[0,0],[1,1],[1,0]]);k.tri(b,q(u1+.25,y1-.05,0),c,[[0,0],[1,0],[1,1]])})
  }
  /** A gallery of wood on the inner side of a wall: floor, posts, breast of boards. path: its open edge, back: metres to the wall. */
  function gallery(path,y,top,back,{every=2.4,high=1.05,legs}={}){
    loose(OAK,WOOD,()=>{for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]),n=Math.max(1,Math.round(f.long/every)),q=(u,h,o)=>{const [x,z]=f.at(u,o);return [x,h,z]}
      block(f,0,f.long,y-.16,y,.05,-back);block(f,0,f.long,y,y+high,.04,-.04);block(f,0,f.long,y+high,y+high+.1,.08,-.08);block(f,0,f.long,top-.2,top,.1,-.1)
      for(let j=0;j<=n;j++){const u=Math.min(f.long-.09,Math.max(.09,f.long*j/n));k.beam(q(u,legs??y-.2,0),q(u,top,0),.18);k.beam(q(u,top-.9,0),q(Math.min(f.long,u+.7),top-.1,0),.11);if(legs===undefined)k.beam(q(u,y-1.1,-back),q(u,y-.15,-.1),.14)}}})
  }

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The old heart of the castle, begun in the 11th century and raised later. It was treasury and last refuge; its door lay high above the court.','Der alte Kern der Burg, im 11. Jahrhundert begonnen und später erhöht. Er war Schatzkammer und letzte Zuflucht, seine Tür lag hoch über dem Hof.']),()=>paint(STONE,RUBBLE,()=>{
    const top=[[-4.4,-14.1,35.6],[-15.7,-9.4,35.6],[-11.9,-.3,35.6],[-.6,-5,35.6]],ring=[[-4.8,-13.1],[-14.7,-9],[-11.5,-1.3],[-1.6,-5.4]],a=[-7.2,-7.8,41.3],b=[-9.3,-7,41.3]
    const open=ring.flatMap((q,i)=>{const f=face(q,ring[(i+1)%4]),w=loop(.62,.75);return [...rows(f,[[33.9,[f.long*.17,f.long*.5,f.long*.84],w]]),...rows(f,[[23+i,[f.long*.55],loop(.25,.8)]])]})
    wall(ring,5,35.7,open);cap([[top[0],top[1],b,a],[top[1],top[2],b],[top[2],top[3],a,b],[top[3],top[0],a]],35.4,{ink:BROWN,over:.15,skirt:{ink:OAK,kind:WOOD}})
    spike(a[0],41.2,a[1],3);spike(b[0],41.2,b[1],3)
    loose('#cfcfca',PLAIN,()=>k.cone(-8.25,-7.4,.09,.05,41,51.2,8));for(const [ink,v,o] of [['#f3f2ec',0,.0],['#3f8a5a',.75,0]])loose(ink,CLOTH,()=>{const q=[];for(let i=0;i<=5;i++)q.push([-8.2+i*.42,Math.sin(i*1.1)*.16]);for(let i=0;i<5;i++){const [a,b]=[q[i],q[i+1]],y=50.9-v-i*.1,s=[[a[0],y-.75,-7.4+a[1]+o],[b[0],y-.85,-7.4+b[1]+o],[b[0],y-.1,-7.4+b[1]+o],[a[0],y,-7.4+a[1]+o]];k.quad(...s);k.quad(...[...s].reverse())}})
    const f=face(ring[1],ring[2]);block(f,-.2,1.6,8,19.5,.7,-.1,1.6)
  }))

  /* ---- The halls towards the lake ---- */
  k.using(story(['Halls of the counts of Savoy','Säle der Grafen von Savoyen'],['Behind the pointed windows lie the great halls and chambers of the 13th to 15th century. Below them, at the level of the lake, is the vaulted cellar in which François Bonivard was chained to a pillar from 1532 to 1536. Lord Byron wrote “The Prisoner of Chillon” about him.','Hinter den Spitzbogenfenstern liegen die großen Säle und Kammern des 13. bis 15. Jahrhunderts. Darunter, auf Höhe des Sees, ist der gewölbte Keller, in dem François Bonivard von 1532 bis 1536 an einen Pfeiler gekettet war. Lord Byron schrieb über ihn „Der Gefangene von Chillon“.']),()=>paint(PALE,PLASTER,()=>{
    // North hall with the chamber of the duke.
    const n1=[-25.7,-40.4],e1=[-20.4,-30.8],f1=[-23.3,-11.5],d2=[-21,-6.2],w1=face(E,F),w2=face(F,G),w3=face(G,H),in1=face(d2,f1),in2=face(f1,e1),r1=[-26,-34.2,28],r2=[-29.2,-12.2,28],r3=[-27.4,-4.9,28],y=(q,h)=>[...q,h]
    const open=[...rows(w1,[[17.3,[3.65],twin(1.25,2)],[11.8,[3.5],twin(1.2,1.9)],[14.6,[3],loop(.3,.8)],[14,[1.2],loop(.25,.6)]]),...[3.17,7.95,12.79,17.59].flatMap(u=>gothic(w2,u,12.4)),...rows(w2,[[17.4,[5.3,15.4],cross(1.5,2.15)],[7,[.72,5.31,9.89,13.97,17.93],loop(.26,1.4,{deep:.8})]]),...rows(w3,[[17.55,[4.5],twin(1.05,2)],[6.4,[2.2,6],loop(.22,1.2)]]),
      ...rows(in2,[[16.4,[3,8,14.5],cross(1.3,1.8)],[12,[2,11,17.5],loop(1.1,2.1,{back:'door',kind:'round'})],[12.9,[5,8,14],twin(1.3,1.7)]]),...rows(in1,[[16.4,[2.6],cross(1.2,1.7)]])]
    wall([E,F,G,H,d2,f1,e1,n1],-3,20.5,open)
    cap([[y(E,21.2),y(F,21.2),r1],[y(F,21.2),y(G,21.1),r2,r1],[y(G,21.1),y(H,21),r3,r2],[y(d2,20.8),y(f1,20.8),r2,r3],[y(f1,20.8),y(e1,20.6),r1,r2],[y(e1,20.6),y(n1,21.2),r1],[y(n1,21.2),y(E,21.2),r1]],20.5,{ink:BROWN})
    steps([...H,20.6],[-27.4,-4.9,27.9],9);steps([...d2,20.6],[-27.4,-4.9,27.9],8);spike(-26,27.9,-34.2,2.4)
    reed(-31.4,-35.6,20,28);reed(-28.2,-7.4,26,32.6)
    // Remains of the sheds that hung on the wall.
    loose('#8c7f6d',WOOD,()=>{block(w2,-1.2,16.4,11.35,11.55,.5);block(w2,.6,13.8,11.75,11.9,.35);block(w2,2,18.6,10.15,10.35,.5)})
    // The small house between two stepped gables.
    const i2=[-19.3,1.8],w4=face(H,I),r4=[-24.3,3.2,26.4],r5=[-27.4,-4.9,26.3]
    wall([H,I,i2,d2],-3,19.3,[...rows(w4,[[17.6,[2.9],twin(1,1.35)],[5.9,[2.8],loop(.3,1.3)]]),...rows(face(i2,d2),[[16.6,[4],cross(1.1,1.6)]])]);cap([[y(H,20.6),y(I,20.6),r4,r5],[y(i2,19.5),y(d2,19.5),r5,r4]],19.3,{ink:BROWN})
    steps([...I,19.6],[-24.3,3.2,26.5],9);steps([...i2,19.6],[-24.3,3.2,26.5],8)
    bay(w3,4.6,9.6,10.9,13.8,1.3,{ink:'#54473b',roof:'#6b5d50'});bay(w4,0,4,10.6,13.2,1.1,{ink:'#54473b',roof:'#6b5d50'})
    // South hall.
    const j2=[-11.9,23.3],w5=face(I,J),in5=face(j2,i2),r6=[-16,27,26.8],l=w5.long,at=u=>u*l/32.11-2
    wall([I,J,j2,i2],-3,18.7,[...rows(w5,[[13.4,[at(6.6)],loop(.75,2.2,{back:'pane',frame:[TRIM,.18]})],[10,[at(6.4)],loop(.75,2.1,{back:'pane',frame:[TRIM,.18]})],[15.6,[at(16.8)],cross(1.15,1.9)],[16.2,[at(24.4)],cross(1.45,2.05)],[16.2,[at(27.9)],twin(1.1,1.35)],[9.75,[at(11.6),at(15.8)],twin(1.1,2.35)],[12.6,[at(28.2)],slit],[4.7,[at(17.4)],slit],[5.25,[at(21.9),at(26.5)],loop(.2,1.35,{deep:.8})],[2.5,[at(21.8)],{n:1,w:.9,h:1.95,kind:'rect',back:'door',over:false,sill:false,frame:[TRIM,.18]}],[2.1,[at(8.5)],loop(.8,2.4)]]),...gothic(w5,at(20.7),10.5,1.35,2.8),...gothic(w5,at(25.1),10.5,1.35,2.8),
      ...rows(in5,[[15.6,[6,12,17],cross(1.2,1.7)],[10.4,[4,9,14.5,18.5],twin(1.3,1.8)],[7.6,[7],{n:1,w:1.2,h:2.4,kind:'pointed',back:'door',over:true,sill:false}]])])
    grid(w5,at(20.8),10.1,2.1,4.4);grid(w5,at(25.1),10.2,2.1,3.7);loose('#8c7f6d',WOOD,()=>{block(w5,at(19.6),at(22),14.6,14.72,.5);block(w5,at(23.9),at(26.4),14,14.12,.5)})
    cap([[y(I,19.2),y(J,18.9),r6,r4],[y(j2,19.6),y(i2,19.5),r4,r6]],18.7,{ink:BROWN,bare:(x,z)=>x<-26&&z<1})
    bay(w5,at(8.6),at(12.2),14.6,17.1,1,{ink:'#54473b',roof:'#6b5d50',strut:1.2});loose(PALE,PLASTER,()=>block(w5,at(2.2),at(4.4),15.6,18.4,.9));loose(PALE,PLASTER,()=>block(w5,at(3.6),at(4.8),9.4,11,.6))
    flue(-18.9,5.8,20.5,26,1,22,'#a3947d');flue(-17.8,8.8,20.4,25.6,1,22,'#a3947d');flue(-24.6,-.6,25,29.3,1)
    // Its southern end, with the wooden balcony over the lake.
    const s1=[-11.6,35],s2=[-7.2,30.3],s3=[-6.3,28.2],r7=[-11.4,30.4,25.6],w6=face(J,K)
    wall([J,K,s1,s2,s3,j2],-3,18.5,[...rows(w6,[[15.7,[1.7],loop(.5,.75)],[15.65,[4.33],twin(1,.85)],[13.1,[1.95,4.45],loop(.68,1.45,{back:'pane',frame:[TRIM,.18],bars:[2,3]})],[10.3,[7],loop(.6,1.45,{back:'pane'})],[5,[4],loop(.2,1.35)]]),...rows(face(s2,s3),[[13,[1.1],loop(.7,1.2)]]),...rows(face(s3,j2),[[14.5,[3.4],twin(1.1,1.4)],[8,[2],{n:1,w:1.2,h:2.3,kind:'round',back:'door',over:true,sill:false}]]),...rows(face(s1,s2),[[12.6,[3.2],twin(1.1,1.4)]])])
    cap([[y(J,18.9),y(K,18.6),[-11.6,35,22.3],r7,r6],[y(s1,22.3),y(s2,22.3),r7],[y(s2,22.3),y(s3,21),y(j2,22.2),r6,r7]],18.5,{ink:OCHRE});steps([...J,18.9],[-16,27,27],8)
    // The wall stands higher than the tiles behind it.
    paint(STONE,RUBBLE,()=>{const f=face(K,s1),l=f.long/2;k.plate(f.frame(l),[[-l-.1,15.8],[l,15.8],[l,23],[-l-.1,20.2]],[],.5)});steps([...j2,22],[-16,27,27],4)
    bay(face(w5.at(l-1.5),w5.at(l)),0,1.5,9.2,11.3,1.5,{rise:1.3});bay(w6,0,5.9,9.2,11.3,1.5,{rise:1.3})
    flue(-17.3,28.8,22,28.6,.9,22,'#a3947d');flue(-13.6,27.2,25,28.6,.8,22,'#a3947d');flue(-10.2,27.2,22,25.6,.8,22,'#a3947d')
  }))
  // The wall of two arches between the keep and the halls.
  paint(STONE,RUBBLE,()=>{
    for(const [a,b,h] of [[[-21,-6.4],[-14.4,-8.9],19.3],[[-19.6,2.1],[-12.2,-1],21.3]]){const f=face(a,b),r=[[-1.9,5],[1.9,5]];for(let i=0;i<=8;i++)r.push([Math.cos(i/8*Math.PI)*1.9,11.9+Math.sin(i/8*Math.PI)*1.9]);k.plate(f.frame(f.long/2),[[-f.long/2,5],[f.long/2,5],[f.long/2,h],[-f.long/2,h]],[r],.8)}
    cap([[[-19.5,1.4,18.6],[-13.2,-1.2,18.6],[-14.8,-3.6,19.2],[-20,-1.2,19.2]]],18.2,{over:.1})
  })

  /* ---- The north end: chapel, chambers and the tower ---- */
  k.using(story(['North tower and chapel','Nordturm und Kapelle'],['The chapel of the counts keeps wall paintings of the 14th century. The rooms of the duke lie above the lake.','Die Kapelle der Grafen bewahrt Wandmalereien des 14. Jahrhunderts. Die Gemächer des Herzogs liegen über dem See.']),()=>paint(PALE,PLASTER,()=>{
    const Q=[-22.3,-53.4],R=[-16.3,-44.8],S=[-19.7,-49.6],T=[-12.1,-50.3],U=[-17.2,-46],V=[-6.8,-41.5],X0=[-25.7,-40.4],w0=face(N0,A0),wA=face(A0,A),wB=face(A,B),wC=face(B,C),wD=face(C,D),y=(q,h)=>[...q,h]
    wall([N0,A0,T,V],-3,15.6,[...gothic(w0,2.5,9,1.2,2.4),...gothic(w0,11.3,9,1.2,2.4),...rows(w0,[[13.9,[2.2,8.6],{n:1,w:1.35,h:1.6,kind:'rect',back:'stone',deep:.12,over:false,frame:[TRIM,.2]}]])])
    cap([[y(N0,17),y(A0,17),[-10.9,-54.2,17.7],[-4.3,-42.6,17.7]],[[-4.3,-42.6,17.7],[-10.9,-54.2,17.7],y(T,15.9),y(V,15.9)]],15.6,{ink:DARKRED})
    wall([A0,A,Q,S,U,T],-3,15.7,[...gothic(wA,3.8,9,1.45,2.5),...rows(wA,[[14,[4],{...cross(1.05,.75),n:1,w:.55,h:.6,bars:null}]])])
    cap([[y(A0,19.2),y(A,16.6),y(Q,16.8),y(S,19.3)],[y(A0,19.2),y(S,19.3),y(U,15.9),y(T,15.9)]],15.7,{ink:DARKRED})
    const six=(x,h,q)=>rows(wC,[[x,[2.15,4.05,5.9],{n:2,w:.52,h,gap:.13,kind:'rect',over:false,back:'pane',deep:.3,frame:[TRIM,.22],bars:q,shaft:TRIM}]])
    const arch=rows(wD,[[1.2,[2.7],{n:1,w:3,h:2.3,kind:'round',back:'stone',deep:1.4,over:true,sill:false}],[16,[4.4],loop(.24,.65)]])
    wall([Q,B,C,D,[-28,-41.2],X0,R],-3,16.4,[...gothic(wB,3.75,9,1.45,2.5),...rows(wB,[[14,[3.2],loop(.8,.7,{back:'stone',frame:[TRIM,.18]})]]),...six(14,2.15,[1,2,TRIM]),...six(9.15,2.85,[1,2,TRIM]),...arch])
    cap([[y(Q,17),y(B,16.6),y(C,17.3),y(D,17.5),[-28,-41.2,19.6],y(X0,21),y(R,22.4)]],16.4,{ink:DARKRED})
    steps([...Q,17],[-16.7,-45.4,23.8],10);steps([...C,17],[-24.6,-42.1,21.4],7);flue(-17.4,-45.9,21,27,.9)
    for(const [f,u,y0,y1] of [[wC,-.1,13,15.7],[wC,.75,7.6,10.6],[w0,7.1,11.8,16]])loose(PALE,PLASTER,()=>{block(f,u-.6,u+.6,y0,y1,.85);block(f,u-.75,u+.75,y1,y1+.14,1);for(const q of [-.4,.4])block(f,u+q-.12,u+q+.12,y0-.55,y0,.6,-.1,.1)})
    paint(DAMP,RUBBLE,()=>{for(const f of [w0,wA,wB])block(f,-.35,f.long+.35,-2.5,8,.12,-.2,.7);block(wC,-.35,2.2,-2.5,7.4,.12,-.2,.6);block(wC,2.2,4.4,-2.5,4.6,.12,-.2,.5)})
    wall([U,T,V,[-12.7,-38.4]],5,13.6,[],{top:['#b3aa9a',PAVING]})
    // The house beside the round tower.
    const y1=[-12.7,-38.4],y2=[-1.2,-39],y3=[.4,-33.9],y4=[-7.3,-30.1],y5=[-10.8,-34]
    wall([N0,y1,y5,y4,y3,y2],-3,18.6,[...rows(face(y4,y3),[[14.4,[2.4,5.6],twin(1.1,1.5)]]),...rows(face(y1,N0),[[15,[3,7],loop(.6,1)]])]);cap([[y(N0,19.1),y(y1,19.1),y(y5,22.6),y(y2,22.6)],[y(y5,22.6),y(y4,18.8),y(y3,18.8),y(y2,22.6)]],18.6,{ink:DARKRED})
    steps([...N0,19.1],[-1.2,-39,23],6);steps([...y3,18.8],[-1.2,-39,23],6);flue(-1.5,-39.6,22,25.2,.6)
    // The square tower with its wooden gallery to the court.
    const t=[[-16.1,-44.9,24.4],[-26.3,-40.2,24.4],[-22.3,-30,24.4],[-11,-35.3,24.4]],ring=[[-16.3,-44.3],[-25.6,-40.1],[-22.3,-31.8],[-12.1,-36.4]],a=[-17.9,-39.2,30.7],b=[-18.9,-38.6,30.7]
    const f0=face(ring[0],ring[1]),f1=face(ring[1],ring[2]),f2=face(ring[2],ring[3]),f3=face(ring[3],ring[0]),w=loop(.5,.85)
    paint(STONE,RUBBLE,()=>wall(ring,5,24.5,[...rows(f0,[[22.6,[1.8,4,6.2,8.6],w]]),...rows(f1,[[22.6,[1.5,4.4,7.4],w]]),...rows(f3,[[22.6,[2,4.6,7],w]]),...rows(f2,[[17.4,[6.4],cross(1.7,2.6)],[18.6,[4],loop(.6,.8)],[13.6,[4.2],loop(.4,.9)]]),...gothic(f2,6.8,12.4,1.4,2.2)]))
    cap([[t[0],t[1],b,a],[t[1],t[2],b],[t[2],t[3],a,b],[t[3],t[0],a]],24.2,{ink:DARKRED,over:.2,skirt:{ink:OAK,kind:WOOD}});spike(a[0],30.6,a[1],3);spike(b[0],30.6,b[1],3)
    gallery([[-22.2,-30.3],[-11.4,-35.2]],21.3,24.3,1.3,{every:1.8});flue(-22.8,-39.4,23,29,1.25);flue(-20.4,-41.2,23,28.7,1.25)
    mr.turret(-12.4,-54.5,1.05,[15,16.6,21.3,24.9],{n:16,ink:PALE,crenel:false,openings:[[330,18,'rect',.42,.75,.4],[20,18,'rect',.42,.75,.4],[90,18,'rect',.42,.75,.4]]})
  }))

  /* ---- The inner wall with its galleries ---- */
  k.using(story(['Inner wall','Innere Mauer'],['A second wall, higher than the first, divides the outer court from the inner ones. Covered wall walks lead around the whole castle.','Eine zweite, höhere Mauer trennt den äußeren Hof von den inneren. Gedeckte Wehrgänge führen um die ganze Burg.']),()=>paint(STONE,RUBBLE,()=>{
    const small=(f,y,n=Math.round(f.long/3))=>rows(f,[[y,Array.from({length:n},(_,i)=>f.long*(i+.5)/n),loop(.4,.55)]])
    /** outer: line of the wall in the order of the ring, w: its width. */
    const run=(outer,top,inner,floor,w=1.1)=>{
      const flat=l=>l.map(q=>[q[0],q[1]]),o=flat(outer),n=flat(inner),mid=o.map((q,i)=>{const l=Math.hypot(n[i][0]-q[0],n[i][1]-q[1]);return [q[0]+(n[i][0]-q[0])*w/l,q[1]+(n[i][1]-q[1])*w/l]}),base=Math.min(...outer.map(q=>q[2]))-.05
      wall([...o,...[...mid].reverse()],5,base,o.slice(1).flatMap((q,i)=>small(face(q,o[i]),base-1.3)));ridge(outer,top,inner,Math.min(base,...inner.map(q=>q[2]))-.02,{ink:OCHRE,over:.25,skirt:{ink:OAK,kind:WOOD}})
      gallery(n,floor,Math.min(...inner.map(q=>q[2])),Math.min(...o.map((q,i)=>Math.hypot(q[0]-n[i][0],q[1]-n[i][1])))-w)
    }
    run([[-9.1,-33,21.6],[-.5,-19,21.6],[.6,-16.3,21.6]],[[-10,-33.4,22.6],[-1.4,-18.6,22.6],[-.1,-16.1,22.6]],[[-11.6,-34,20.2],[-3,-17.8,20.2],[-1.6,-15.4,20.2]],17.7)
    // Stair and shed below that gallery, on posts.
    cap([[[-13.2,-34,17.3],[-3.9,-17.4,17.3],[-6.2,-15,16.2],[-15.9,-32.6,16.2]]],16.1,{over:.2,skirt:{ink:OAK,kind:WOOD}});loose(OAK,WOOD,()=>{for(let i=0;i<=6;i++){const x=-15.7+i*1.58,z=-32.4+i*2.87;k.beam([x,11.8,z],[x,16.2,z],.24);k.beam([x+.1,15.2,z],[x+.5,16.1,z+.8],.13)}})
    k.stairs([-11.4,-27,11.8],[-14.6,-32.6,15],1.6,{solidTo:11.6})
    run([[2.7,-9.5,21.8],[3.6,-6,21.8],[3.1,3,21.8],[3.5,15.6,21.8]],[[1.8,-9.2,22.5],[2.8,-5.8,22.5],[2.5,3,22.5],[2.6,16,22.3]],[[.1,-8.8,21.1],[.8,-5,21.1],[.5,4,21.1],[.5,14.8,21.1]],18.6)
    run([[3.5,15.6,21.8],[-.4,21.4,20.2],[-4.4,27.9,18.9]],[[2.6,16,22.3],[-1.1,20.4,21.3],[-4.9,26.7,20]],[[.5,14.8,21.1],[-2.4,19.8,19.8],[-5.9,25.6,18.4]],15.4)
    // Towards the gate a storey of wood stands out over the court.
    {const f=face([1.6,18.3],[13.3,18.6]);wall([[13.3,15.7],[3.5,15.3],[1.6,18.3],[13.3,18.6]],5,19.5,[...rows(f,[[6.4,[8.6],{n:1,w:2.8,h:3.6,kind:'round',back:'dark',deep:2,over:true,sill:false}],[12,[6.6],loop(.7,1.2,{kind:'round'})],[11.4,[2.4],loop(.6,1.2)],[15.4,[3.4,5],loop(.3,.6)]]),...small(face([13.3,15.7],[3.5,15.3]),17.6)])
      cap([[[13.3,15.6,21.8],[3.5,15.2,21.8],[2.6,16.1,22.4],[14.2,16.3,22.4]],[[2.6,16.1,22.4],[1,19.5,20.1],[13.2,19.9,20.1],[14.2,16.3,22.4]]],19.5,{ink:OCHRE,over:.3,skirt:{ink:OAK,kind:WOOD}});gallery([[1.4,19.3],[13.2,19.7]],17.4,20,1.1,{high:1.5})
      loose(TRIM,PLAIN,()=>{block(f,6.4,7.1,6.2,10.6,.3);block(f,10.1,10.8,6.2,10.6,.3)})}
    // The house against the keep.
    const h=[[-5,-14,24.5],[-3.4,-9.7,24.5],[2.5,-9.6,24.5],[1.7,-12.7,26.8],[.6,-16.3,24.5],[-3.4,-10.9,26.8]]
    wall([[.6,-16.2],[-5.1,-13.9],[-2,-7.8],[2.6,-9.6]],5,24.3,[...rows(face([2.6,-9.6],[.6,-16.2]),[[21.4,[2,4.8],loop(.45,.8)],[16,[3.4],twin(1,1.3)]]),...rows(face([.6,-16.2],[-5.1,-13.9]),[[21,[2],loop(.6,1)]])]);cap([[h[0],h[4],h[3],h[5]],[h[5],h[3],h[2],[-2,-7.8,24.5]]],24.2,{ink:BROWN,over:.25})
    // Stair house in the corner of the south hall.
    wall([[-9.6,19.4],[-10.4,20.6],[-11.8,23.4],[-5.6,25.4],[-4.2,23.4]],5,16.8,rows(face([-4.2,23.4],[-9.6,19.4]),[[8,[3.4],{n:1,w:1,h:2.2,kind:'round',back:'door',over:true,sill:false}],[12,[3.4],twin(.9,1.3)]]));cap([[[-9.6,19.4,17],[-10.4,20.6,18.3],[-11.8,23.4,22],[-5.6,25.4,19],[-4.2,23.4,17]]],16.8,{ink:BROWN})
  }))

  /* ---- The three round towers and the outer wall ---- */
  /** back: the corners of its flat side, turn: bearing of the middle of its round side. R: reach of the eaves. */
  function round(name,[x,z],turn,R,back,[low,high,eave,tip],open,flags,shaft=STONE){
    const ring=(r,b)=>[...arc(x,z,r,turn+90,turn-90,18),...back.map(([p,q])=>{const l=Math.hypot(p-x,q-z);return [x+(p-x)*(1-b/l),z+(q-z)*(1-b/l)]})],inner=ring(R-.95,1.1),storey=ring(R-.42,.5),hat=ring(R,0),face_=(b,r,w)=>side(x,z,r,b,w)
    k.using({...name,ink:shaft,kind:RUBBLE},()=>{
      wall(inner,-3,high,open.flatMap(([b,y,w,h,o])=>rows(face_(b,R-.95,1.2),[[y,[.6],loop(w,h,{deep:.55,...o})]])))
      wall(storey,high,eave,flags.map(b=>[side(x,z,R-.42,b,1).at(.5),eave-1.05,'rect',.36,.6,.4]))
      const n=Math.round(Math.PI*(R-.95)/1.02);for(let i=0;i<n;i++){const a=turn-90+180*(i+.5)/n,w=2*(R-.95)*Math.tan(Math.PI/2/n);throat(face_(a,R-.97,w),low,high+.02,{every:9,out:.55,ink:shaft})}
      const s=[inner.at(-2),inner.at(-1)];for(const [a,b] of [[inner[18],s[0]],[s[1],inner[0]]])throat(face(a,b),low,high+.02,{out:.5,ink:shaft})
      loose(TRIM,PLAIN,()=>k.band(storey,0,k.lengthOf(storey),-.05,.1,high+1.05,high+1.22))
      // Shutters with the cross of Savoy.
      for(const b of flags)for(const d of [-1])loose('#a8413a',WOOD,()=>{const f=face_(b,R-.4,1);block(f,.31,.69,eave-1.08,eave-.42,.05);loose('#f0ece2',PLAIN,()=>{block(f,.46,.54,eave-1.05,eave-.45,.08);block(f,.33,.67,eave-.8,eave-.7,.08)});void d})
      cap(hat.map((q,i)=>[[...q,eave],[...hat[(i+1)%hat.length],eave],[x,z,tip]]),eave-.2,{ink:OCHRE,over:.12})
    })
    spike(x,tip-.1,z,2.6)
  }
  const TOWERS=story(['Round towers','Rundtürme'],['Three towers of the 13th century guard the side of the shore. Their tops with machicolations came later. The red shutters bear the white cross of Savoy.','Drei Türme des 13. Jahrhunderts sichern die Seite zum Ufer. Ihre Kronen mit Pechnasen kamen später hinzu. Die roten Läden tragen das weiße Kreuz von Savoyen.']),iron={back:'pane',frame:[TRIM,.16],bars:[3,3,'#3c3936']}
  round(TOWERS,[17.5,18.3],90,4.25,[[13.1,22.3],[13.3,14.2]],[18.2,19.3,21.4,26.8],[[21,16.4,.7,.95,iron],[21,15.6,.55,.4],[80,16,.5,.95,iron],[80,15,.4,.55],[77,13.1,.75,.45],[52,15.9,.28,.25],[30,8.5,.2,1.6],[150,12.9,.7,.4]],[108,74,37,5,142])
  round(TOWERS,[13.7,-9.3],76,4.3,[[10.4,-4.3],[8.4,-12.3]],[18.3,19.4,21.4,27.4],[[135,15.8,.65,.85,iron],[178,16,.45,1],[85,15.7,.45,1,iron],[108,14.8,.3,.25],[147,12.5,.8,.4],[137,9.2,.75,.3]],[158,132,98,56,20])
  round(TOWERS,[2.4,-36.1],65,3.85,[[1.1,-31],[-2,-37.7]],[18.9,20,21.9,28.3],[[142,16.4,.55,.9],[100,16.4,.55,.9],[120,13,.2,1.2]],[142,100,60,20])
  loose(OAK,WOOD,()=>{for(const b of [142,60])for(const o of [-.6,.6]){const f=side(2.4,-36.1,2.9,b,2),[x,z]=f.at(1+o,-.2),[u,v]=f.at(1+o,1.1);k.beam([x,17.9,z],[u,17.9,v],.18)}})
  k.using(story(['Outer wall','Äußere Mauer'],['The wall above the moat has loopholes for crossbows and, lower down, for guns.','Die Mauer über dem Graben hat Scharten für Armbrüste und weiter unten für Geschütze.']),()=>paint(STONE,RUBBLE,()=>{
    const f=face([15,13.4],[12.8,-4.7]),key=loop(.2,.6),lit=[[1.8,14.9,.4,.5],[3,14.9,.4,.45],[5.5,14.95,.2,.55],[8.1,14.85,.42,.5],[9.8,14.8,.2,.6],[11.5,14.8,.2,.6],[16.2,14.6,.24,.5],[3.3,13.1,.75,.6],[4.7,13.8,.24,.25],[8.8,13.3,.26,.65],[12.2,13.3,.5,.55],[14.8,13.3,.22,.6],[16.5,13.1,.36,.45],[7.7,7.5,.45,.45]]
    const ring=[[15.2,14],[14.3,7],[14,3],[12.8,-5],[11.4,-4.8],[12.4,3],[12.7,7],[13.4,14]],g=[face(ring[1],ring[0]),face(ring[2],ring[1]),face(ring[3],ring[2])]
    // Places read along one line are laid on the three pieces of the wall.
    const put=(u)=>{const [x,z]=f.at(18.2-u);const e=g.find(q=>{const a=q.at(0),b=q.at(q.long);return z<=Math.max(a[1],b[1])&&z>=Math.min(a[1],b[1])})||g[0],a=e.at(0);return [e,Math.max(.6,Math.min(e.long-.6,Math.hypot(x-a[0],z-a[1])))]},spots=lit.map(([u,y,w,h])=>[18.2-u,y,w,h])
    const back=u=>18.2-u
    wall(ring,-3,15.4,[...spots.flatMap(([u,y,w,h])=>{const [e,v]=put(back(u));return rows(e,[[y,[v],w>.3?loop(w,h):key]])}),...(()=>{const [e,v]=put(2.3);return rows(e,[[10,[v],{n:1,w:.42,h:2.3,kind:'pointed',back:'dark',deep:.6,over:true,sill:false}]])})()])
    ridge([[15.3,14,15.9],[14.4,7,15.9],[14.1,3,15.9],[12.9,-5,15.9]],[[14.4,14,16.5],[13.6,7,16.5],[13.3,3,16.5],[12,-4.8,16.4]],[[13.1,14,15.4],[11.2,6.8,15.4],[10.8,2.7,15.4],[9.5,-4.6,15.4]],15.3,{ink:OCHRE,over:.2,skirt:{ink:OAK,kind:WOOD}});gallery([[13.1,14],[11.2,6.8],[10.8,2.7],[9.5,-4.6]],12.8,15.4,1.4)
    {const [e,v]=put(14.2);loose('#3c3936',IRON,()=>{const q=(a,b)=>{const [x,z]=e.at(a,.16);return [x,b,z]};for(let i=0;i<=8;i++)k.beam(q(v-1.2+i*.3,14.4),q(v-1.2+i*.3,15.35),.04);for(let i=0;i<=3;i++)k.beam(q(v-1.2,14.4+i*.31),q(v+1.2,14.4+i*.31),.04)})}
    const n1=[[10.7,-13],[7.8,-21.5],[2.4,-31.7],[1.2,-31],[6.4,-21],[9.4,-12.6]],a=face(n1[1],n1[0]),b=face(n1[2],n1[1]);wall(n1,-3,14.9,[...rows(a,[[12.8,[5.4],slit],[12,[3.6],loop(.8,.4)]]),...rows(b,[[12.8,[2.4,5.4,8.6],slit]])])
    ridge([[10.8,-13,15.4],[7.9,-21.5,15.4],[2.4,-31.7,15.6]],[[10,-12.8,16.2],[7.1,-21.1,16.2],[1.6,-31.3,16.2]],[[7.9,-11.8,14.9],[5,-20.2,14.9],[-.6,-30.4,14.9]],14.85,{ink:OCHRE,over:.2,skirt:{ink:OAK,kind:WOOD}});loose(OAK,WOOD,()=>{for(const [x,z] of [[8,-12.2],[6.5,-16.2],[5.1,-20.2],[3.2,-23.8],[1.3,-27.2],[-.4,-30.4]])k.beam([x,10,z],[x,14.9,z],.2)})
    paint(DAMP,RUBBLE,()=>{for(const e of g)block(e,.1,e.long-.1,-2.5,9,.06,-.2,.35);for(const e of [a,b])block(e,.1,e.long-.1,-2.5,9.5,.06,-.2,.35)})
    // Sheds in the outer court.
    wall([[3.2,-1],[3.2,12.4],[7.1,6.7],[7.9,-.6]],5,12.9,rows(face([7.1,6.7],[7.9,-.6]),[[8.6,[2,5.2],loop(1.1,2.2,{back:'door'})]]));cap([[[3.1,-1.3,13.1],[3,2.9,16.2],[8.1,-.8,13.2]],[[8.1,-.8,13.2],[3,2.9,16.2],[3.3,12.4,16],[7.3,6.7,13.4]]],12.9,{ink:OCHRE})
    wall([[5.6,6.8],[3.4,12.4],[3.5,15.3],[13.2,15.5],[11.4,6.7]],5,14.2,rows(face([11.4,6.7],[5.6,6.8]),[[7.4,[1.6,4.4],loop(1.2,2.3,{back:'door'})],[11,[3],twin(1.1,1.2)]]));cap([[[5.5,6.7,14.4],[3.3,12.4,16],[3.5,15.3,16],[13.2,15.5,16],[11.3,6.6,14.4]]],14.2,{ink:OCHRE})
  }))

  /* ---- Gate, bridge and the clock tower ---- */
  k.using(story(['Gate','Tor'],['Until the 18th century a drawbridge closed the only way in. The house on the bridge now sells the tickets.','Bis ins 18. Jahrhundert verschloss eine Zugbrücke den einzigen Zugang. Im Haus auf der Brücke werden heute die Karten verkauft.']),()=>paint(STONE,RUBBLE,()=>{
    const f=face([20.9,27.9],[20,21.8]),ring=[[12.4,22.3],[12.4,28.3],f.at(0),f.at(f.long)],up=face(f.at(0,.45),f.at(f.long,.45))
    wall(ring,-3,15.6,[...rows(f,[[10.7,[3.2],{...loop(.55,1.4),...iron}],[10.8,[1.6,4.9],slit],[4.9,[3.9],{n:1,w:1.5,h:2.5,kind:'round',back:'dark',deep:2.2,over:true,sill:false}],[5.6,[1.7],loop(.45,1.1)],[1.6,[2.2],slit]]),...rows(face(ring[0],ring[1]),[[6.4,[3],{n:1,w:2.4,h:3,kind:'round',back:'dark',deep:2,over:true,sill:false}]])])
    wall([[12.4,22.3],[12.4,28.3],up.at(0),up.at(up.long)],15.6,17.5,rows(up,[[16.5,[1.5,3.2,4.9],loop(.24,.65)]]));throat(f,14.3,15.62,{out:.45});loose(TRIM,PLAIN,()=>block(up,0,up.long,16.05,16.2,.08))
    cap([[[...up.at(0),17.8],[...up.at(up.long),17.7],[16.8,22.3,20.9],[17.9,28.3,20.9]],[[16.8,22.3,20.9],[12.4,22.3,18],[12.4,28.3,17.6],[17.9,28.3,20.9]]],17.5,{ink:BROWN,over:.3})
    // The arms of Savoy and the corner of pale stone.
    loose('#b06a58',PLASTER,()=>block(f,2.65,3.75,12.4,14.1,.04));loose('#eee9dd',PLAIN,()=>{block(f,3.12,3.28,12.45,14.05,.06);block(f,2.7,3.7,13.2,13.36,.06)});m.quoins(f,0,-1,14,{ink:PALE,w:.9,h:.55})
    cap([[[10,20,12.6],[12.4,20,13.7],[12.4,28.2,13.7],[10,28.2,12.6]]],12.4,{ink:BRIDGE,over:.2});loose(OAK,WOOD,()=>{for(const z of [20.3,22.8,25.4,28])k.beam([10.1,6.4,z],[10.1,12.5,z],.24)})
  }))
  k.using(story(['Clock tower','Uhrturm'],['The square tower beside the gate carries a painted clock. The great blind arch towards the lake belongs to an older, lower building.','Der viereckige Turm neben dem Tor trägt eine gemalte Uhr. Der große blinde Bogen zum See gehört zu einem älteren, niedrigeren Bau.']),()=>paint(STONE,RUBBLE,()=>{
    const hat=[[8.1,28,21.6],[8.3,40.2,21.6],[20.7,38.2,21.6],[19.6,28.3,21.6]],storey=[[9.7,28.4],[9.8,39.6],[20.4,37.9],[19.3,28.7]],shaft=[[10.2,28.9],[10.3,38.95],[19.9,37.4],[18.8,29.2]],q=(r,i)=>face(r[i],r[(i+1)%4]),S=q(shaft,1),O=q(shaft,2)
    const niche=[S.at(5.1),14.9,'pointed',5.4,3.25,1.1,'stone']
    wall(shaft,8,19.3,[niche,...rows(S,[[11.1,[5.7],{...loop(.75,1.4),...iron}]]),...rows(O,[[10.6,[5.3],{...loop(.85,1.5),...iron}]])])
    // The foot leans out and is dark with damp.
    paint(DAMP,RUBBLE,()=>wall(shaft,-3,8,[],{out:.75}));for(const [f,u] of [[S,5.4],[O,6.4]])loose('#2a221b',GLASS,()=>block(f,u-.5,u+.5,6.7,7.4,.2));loose('#2a221b',GLASS,()=>block(S,4.65,5.35,16,17.2,-1,-1.2))
    wall(storey,19.3,21.5,[0,1,2,3].flatMap(i=>{const f=q(storey,i);return i?rows(f,[[20.55,[f.long*.24,f.long*.5,f.long*.77],loop(.3,.65)]]):[]}));for(const i of [1,2])throat(q(shaft,i),17.9,19.32,{out:.5});loose(TRIM,PLAIN,()=>{for(const i of [1,2,3])block(q(storey,i),0,q(storey,i).long,20,20.16,.09)})
    paint(WHITE,PLASTER,()=>{wall([[8.6,28.4],[8.8,39.4],[10.2,39.2],[10.2,28.4]],5,21.4,rows(face([8.6,28.4],[8.8,39.4]),[[17.4,[3,8],loop(.7,1.2,{back:'pane'})],[13.6,[2.6,5.6],loop(.7,1.2,{back:'pane'})]]))})
    cap(hat.map((a,i)=>[a,hat[(i+1)%4],[13.9,33.3,29.4]]),21.3,{ink:OCHRE,over:.12});spike(13.9,29.3,33.3,3);flue(9.2,32.6,22,28.6,1.1,0,WHITE)
    // The painted clock.
    const c=5.1,y=16.35,at=(u,v,o=.07)=>{const [x,z]=O.at(u,o);return [x,v,z]},disc=(r,o)=>k.polygon(Array.from({length:24},(_,i)=>at(c+Math.cos(i/24*6.283)*r,y+Math.sin(i/24*6.283)*r,o)))
    loose('#9c6f58',PLASTER,()=>block(O,c-1.7,c+1.7,14.5,18.15,.03));loose('#b8a27a',PLASTER,()=>block(O,c-1.3,c+1.3,14.95,17.75,.05));loose('#8a6a54',PLAIN,()=>disc(1.24,.07));loose('#c4ad7c',PLAIN,()=>disc(1.02,.085));loose('#a9875a',PLAIN,()=>disc(.55,.1))
    loose('#5b4636',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.283;k.beam(at(c+Math.cos(a)*1.05,y+Math.sin(a)*1.05,.1),at(c+Math.cos(a)*1.2,y+Math.sin(a)*1.2,.1),.07,.03)}k.beam(at(c-.25,y+.45,.13),at(c+.45,y-.8,.13),.08,.03)})
    // Shed towards the first court.
    paint(PALE,PLASTER,()=>{wall([[6.4,31.2],[6.8,38.2],[8.6,39],[8.6,31]],5,11.8,rows(face([6.4,31.2],[6.8,38.2]),[[6.5,[2],loop(1,2.1,{back:'door'})],[9.4,[4.6],loop(.8,.9,{back:'pane'})]]));cap([[[6.1,31,11.9],[6.6,38.4,11.9],[8.6,39,12.8],[8.6,30.8,12.8]]],11.7,{ink:OCHRE})})
  }))
  // The bridge on stone piers, with its open roof.
  k.using(story(['Bridge','Brücke'],['The covered bridge crosses the natural moat between the rock and the shore.','Die gedeckte Brücke überquert den natürlichen Graben zwischen Fels und Ufer.']),()=>{
    const f=face([20.6,26.9],[38,21.3]),n=f.part(0,f.long,-4.6),L=f.long,Y=4.9
    const pier=(e,u,o)=>paint('#c9c2b4',PLAIN,()=>{const [x,z]=e.at(u,o),g=s=>rect({x,z,turn:e.turn,ux:e.d[0],uz:e.d[1]},s,s);k.solid(g(1.5),-3,1.1);k.solid(g(.85),1.1,4.05,{out:.17});k.solid(g(1.15),4.05,4.4)})
    const us=[2.9,6.2,9.5,12.8];for(const u of us){pier(f,u,-.55);pier(n,u,.55)}
    loose('#7b6a57',WOOD,()=>{block(f,-.2,L,Y-.5,Y,-.1,-4.5);for(const [e,o] of [[f,-.25],[n,.25]]){block(e,-.2,L,Y-.55,Y-.2,o+.12,o-.12);const q=(u,h,d=0)=>{const [x,z]=e.at(u,o+d);return [x,h,z]};for(const u of [0,...us,L-.4]){k.beam(q(u,Y-.2),q(u,7.7),.22);for(const s of [-1,1])if(u+s*1>-.1&&u+s<L)k.beam(q(u,6.7),q(u+s,7.6),.14)}k.beam(q(-.2,7.65),q(L,7.65),.24);if(e===f||u0(e))for(const h of [.3,.55,.8,1.05])k.beam(q(0,Y+h),q(L-.4,Y+h),h>1?.12:.06)}})
    cap([[[...f.at(-.3),7.8],[...f.at(L),7.8],[34.4,19.8,10.4],[19.8,24.5,10.4]],[[...n.at(L-1.6),7.8],[...n.at(-.3),7.8],[19.8,24.5,10.4],[34.4,19.8,10.4]],[[...f.at(L),7.8],[...n.at(L-1.6),7.8],[34.4,19.8,10.4]]],7.7,{ink:BRIDGE,over:.55,skirt:{ink:OAK,kind:WOOD}})
    // The ticket house in timber framing.
    const h=[n.at(3.6),n.at(7.8),n.at(7.8,-3),n.at(3.6,-3)];paint('#d9b970',PLASTER,()=>wall(h,Y-.4,7.7));for(const u of [4.2,7.2])pier(n,u,-2.2);for(let i=0;i<4;i++){const e=face(h[(i+1)%4],h[i]);loose('#7c4335',WOOD,()=>{for(const u of [0,e.long/3,e.long*2/3,e.long-.16])block(e,u,u+.16,Y-.4,7.7,.05);for(const v of [Y-.4,Y+1.1,7.5])block(e,0,e.long,v,v+.16,.05)})}
    const c=n.at(5.7,-1.4),o=h.map(q=>[c[0]+(q[0]-c[0])*1.16,c[1]+(q[1]-c[1])*1.16,7.8]);cap(o.map((q,i)=>[q,o[(i+1)%4],[...c,9.7]]),7.7,{ink:BRIDGE,over:.2})
    function u0(){return true}
  })

  /* ---- The south wall ---- */
  k.using(story(['South wall','Südmauer'],['The wall towards the lake carries a covered walk on corbels. A painted figure of red and ochre has faded on it.','Die Mauer zum See trägt einen gedeckten Wehrgang auf Kragsteinen. Auf ihr verblasst ein Bild in Rot und Ocker.']),()=>{
    const inset=[[-15.7,37.8],[-10.9,41.3],[-5.8,43.4],[9.15,48.6],[11.2,40]],fs=[0,1,2,3].map(i=>face(P[i],P[i+1])),gs=[0,1,2,3].map(i=>face(inset[i],inset[i+1]))
    const holes=[...rows(gs[2],[[8.4,[.7],loop(.85,.75)],[8.95,[6.6],loop(1.05,.8)],[7.4,[7],loop(1.15,.65)],[6,[.75],loop(.8,.7)],[4.85,[3.6],{n:1,w:1,h:1.5,kind:'round',back:'stone',deep:.4,over:false,sill:false}],[4.75,[9],{n:1,w:1.1,h:1.8,kind:'round',back:'stone',deep:.4,over:false,sill:false}],[7.9,[12],slit]]),...rows(gs[3],[[10.05,[2.4,7.6],loop(.16,.85)],[8.4,[4.3,6.8],loop(.16,.8)],[5.35,[6.2],loop(1.2,.42)],[3.1,[8],loop(.6,1.5)]])]
    paint(WHITE,PLASTER,()=>{
      wall([...inset,[9.6,40],[7.6,46.4],[-5.3,41.8],[-9.9,40],[-13.5,37]],-3,15.6,holes)
      wall([...P,[9.2,40],[7.9,46],[-5,41.5],[-9.5,39.7],[-13,37]],15.6,16.7,[...rows(fs[0],[[16,[1.2,3,4.9],loop(.26,.5)]]),...rows(fs[1],[[15.95,[2.4,4.6],loop(.3,.55)]]),...rows(fs[2],[[15.95,[.8,3,5.4,7.7,9.9,12.1,14.4],loop(.3,.55)]]),...rows(fs[3],[[15.95,[1.8,3.6,5.2,7.6],loop(.24,.55)]])])
    })
    gs.forEach((g,i)=>throat(g,14.2,15.62,{out:.45,every:i<3?.72:1.15,ink:i<3?'#c9bfae':STONE}));loose(TRIM,PLAIN,()=>fs.forEach(f=>block(f,0,f.long,15.6,15.72,.07)))
    const y=16.9,top=[[-14.6,37.6,18.4],[-10.3,40.6,18.5],[-5.6,42.7,18.5],[8.7,47.4,18.5],[10.6,39.8,18.4]];ridge(P.map(q=>[...q,y]),top,[[-12.8,37.1,y],[-9.4,39.6,y],[-5,41.4,y],[7.9,46,y],[9.1,39.7,y]],16.7,{ink:OCHRE,over:.3,skirt:{ink:WHITE,kind:PLASTER}})
    paint(STONE,RUBBLE,()=>block(gs[3],.05,gs[3].long,-2.5,14.2,.05,-.2,.12));paint(DAMP,RUBBLE,()=>block(gs[3],.05,gs[3].long,-2.5,5.8,.14,-.2,.4))
    paint('#a4a795',RUBBLE,()=>{block(gs[1],-.6,1.6,-2,9.4,1.2,-.3,2);block(gs[1],-.6,1.6,9.4,11.2,.05,-.3,1.2)})
    // What is left of the painting.
    loose('#b8705a',PLASTER,()=>{for(const [u,v,w,h] of [[5.4,11.1,1.9,.75],[7,10.4,1.1,1],[7.7,9.3,.5,1.3],[4.9,10.9,.8,.6]])block(gs[2],u-w/2,u+w/2,v,v+h,.02)});loose('#cdb07a',PLASTER,()=>{for(const [u,v,w,h] of [[4.7,10,1,1.2],[4.3,8.9,.6,1.3],[5.8,10.6,1,.6],[4,8.2,.35,.9]])block(gs[2],u-w/2,u+w/2,v,v+h,.03)})
    mr.turret(9.5,48.6,1.12,[12.9,14.2,18.5,22.1],{n:16,ink:WHITE,crenel:false,openings:[[160,15.6,'rect',.45,.75,.4],[205,15.6,'rect',.45,.75,.4],[100,15.6,'rect',.45,.75,.4]]})
    // The building on the inner side, with three curved dormers.
    paint(PALE,PLASTER,()=>{
      const a=[-7.4,30.7],b=[.6,35.3],c=[.2,36],d=[8.4,39],f=face([.6,35.3],[-7.4,30.7]),g=face([8.4,39],[.2,36]),door=(w,h,o)=>({n:1,w,h,kind:'rect',back:'door',over:false,sill:false,...o})
      wall([a,b,c,d,[7.9,46],[-9.4,39.7],[-11.4,35.2]].reverse(),5,11.7,[...rows(f,[[6.4,[2,5.6],door(1.1,2.1)],[7.4,[3.8],loop(.5,.5)]]),...rows(g,[[6.4,[2.1],door(2.6,2.9,{kind:'round'})],[6.4,[6],door(1.2,2.2)]])])
      cap([[[-7.4,30.7,11.9],[.6,35.3,11.9],[-3.6,42.1,15.5],[-9.4,39.7,15.6],[-11.4,35.2,14.6]],[[.6,35.3,11.9],[.2,36,11.9],[-3.6,42.1,15.5]],[[.2,36,11.9],[8.4,39,11.9],[7.9,46,15.4],[-3.6,42.1,15.5]]],11.7,{ink:OCHRE})
      for(const [e,u] of [[f,4.6],[g,2.2],[g,5.7]]){const q=(s,h,o)=>{const [x,z]=e.at(u+s,o);return [x,h,z]},list=[[-1.6,12.3],[-1.1,12.6],[-.8,13.3],[0,14],[.8,13.3],[1.1,12.6],[1.6,12.3]];loose(OAK,WOOD,()=>{block(e,u-.95,u+.95,10.6,12.9,.25);block(e,u-1.1,u+1.1,10.5,10.65,.45)});loose('#4c5357',GLASS,()=>block(e,u-.75,u+.75,10.9,12.5,.3));loose('#5a4433',WOOD,()=>{for(let i=1;i<6;i++)block(e,u-.75+i*.25-.02,u-.75+i*.25+.02,10.9,12.5,.33);for(let i=1;i<5;i++)block(e,u-.75,u+.75,10.9+i*.32,10.94+i*.32,.33)});loose(OCHRE,SLATE,()=>{for(let i=0;i<6;i++){const [a,h]=list[i],[b,j]=list[i+1];k.quad(q(a,h,.6),q(b,j,.6),q(b,j+.2,-3),q(a,h+.2,-3));k.quad(q(b,j-.08,.6),q(a,h-.08,.6),q(a,h-.08,-1),q(b,j-.08,-1))}})}
    })
    flue(-3.6,41.5,15,18.6,.5)
  })

  /* ---- Courts, terrace, rocks and the shore ---- */
  const court=(ring,y,ink='#b7ad9c')=>paint(ink,PAVING,()=>{k.lid(ring,y)})
  court([[13,21],[13,28],[9,40],[-12,36],[-7,28],[2,18]],6.4)
  k.using({loose:true},()=>{
    court([[-23,1],[-10,24],[-2,24],[2.5,15],[2.5,-6],[-12,-2],[-20,0]],(x,z)=>7.3+Math.max(0,15-z)*.09);paint('#6f8747',EARTH,()=>k.lid([[-9.5,17],[-1.4,16.6],[-.3,0],[-8.4,-.4],[-13.4,3.2]],(x,z)=>7.75+Math.max(0,15-z)*.09))
    court([[-24,-6],[-24,-33],[-12,-37],[0,-17],[-3,-12],[-14,-6]],11.8)
    court([[1,-31],[-8,-31],[0,-16],[3,-8],[3,16],[14,16],[13,3],[11,-5],[9,-13]],(x,z)=>z<-17?12.3:z<-10?12.3-(z+17)*.19:z<13?11-(z+10)*.17:7)
    for(const [x,z,h] of [[-6.4,4,4.2],[-9,8.6,2.2],[-4,13,2.6]])p.tree(x,z,{h,y:8.2,ink:'#5f7a3c'});for(const [x,z] of [[-10,14],[-11.8,7],[-3,2],[-3,8]])p.tree(x,z,{kind:'bush',h:1.4,y:8,ink:'#55703a'})
  })
  // Garden wall of the terrace, landing stage and causeway.
  paint('#aaa08d',RUBBLE,()=>{
    const t=TERRACE.slice(1,-1);t.slice(1).forEach((b,i)=>{const f=face(t[i],b);block(f,-.2,f.long+.2,-3,2.1,.35,-.35,.6)})
    const c=face([21.4,38.4],[36.4,36.4]);block(c,0,c.long,-3,.75,.4,-.4,.6)
    // The quay, with its low wall towards the moat.
    const q=SHORE.slice(9,22);q.slice(1).forEach((b,i)=>{const a=q[i],f=face(b,a),n=Math.max(1,Math.round(f.long/5));for(let j=0;j<n;j++){const u=f.long*j/n,v=f.long*(j+1)/n,[x,z]=f.at((u+v)/2,-2.4),y=Math.max(1.4,ground(x,z));if(x>34.6&&x<38.4&&z>17&&z<24.5)continue;block(f,u-.1,v+.1,-3,y+(z<20?.85:.5),.1,-.45,.3)}})
  })
  loose('#8b7f6e',WOOD,()=>{const f=face([36.4,36.6],[34.2,52.4]);block(f,0,f.long,.85,1,.65,-.65);for(let i=0;i<=5;i++)for(const o of [-.6,.6]){const [x,z]=f.at(f.long*i/5,o);k.beam([x,-3,z],[x,i>1?1.7:1,z],.2)}})
  k.using({ink:'#77736a',kind:PLAIN},()=>{
    const along=(list,n,draw)=>list.slice(1).forEach((b,i)=>{const a=list[i],f=face(a,b),c=Math.round(f.long/n);for(let j=0;j<c;j++)draw(f,f.long*(j+roll())/c)})
    along([A,B,C,D,F,G,H,I,J,K],1.7,(f,u)=>{const [x,z]=f.at(u,.4+roll()*1.4);crag(x,z,2+roll()*1.6,.9+roll()*.9,f.turn+roll()*24-12,-3,.5+roll()*.9,{lean:.4,tip:.45,n:7,rows:3})})
    // Boulders before the south wall and at the northern end.
    along([[-16,41],[-9,48.6],[6,52.6],[14,57],[18.6,53],[20.4,46]],.9,(f,u)=>{const [x,z]=f.at(u,-.8+roll()*4);crag(x,z,.7+roll()*.9,.6+roll()*.6,roll()*180,-3,.3+roll()*1.1,{lean:.3,tip:.5,n:7,rows:2})})
    along([[2,-52],[-4,-62],[-16,-61],[-24,-55]],1.1,(f,u)=>{const [x,z]=f.at(u,-1+roll()*4);crag(x,z,.8+roll()*.8,.6+roll()*.6,roll()*180,-3,.5+roll()*1.2,{lean:.3,tip:.5,n:7,rows:2})})
    along([[37,36.6],[44,41.6],[56.6,49.8],[66,58]],1.2,(f,u)=>{const [x,z]=f.at(u,roll()*2);crag(x,z,.7+roll()*.9,.6+roll()*.6,roll()*180,-3,.3+roll()*1,{lean:.3,tip:.5,n:7,rows:2})})
  })
  for(const [x,z] of [[-34,8],[-35.5,-18],[-34.6,-24],[-28,20]])p.tree(x,z,{kind:'bush',h:1.6,y:.9,ink:'#5b7440'})
  // The formal garden beside the bridge.
  k.using({loose:true},()=>{paint('#5f7f3c',EARTH,()=>{for(const [x,z] of [[54.5,33.4],[62.6,37.4],[51.4,38.4],[57.2,42.2]]){const y=Math.max(ground(x-2,z),ground(x+2,z),ground(x,z-2),ground(x,z+2))+.12;k.solid([[x-3,z-.6],[x+.2,z-3],[x+3,z+.5],[x-.2,z+3]],y-.5,y)}})})
  const coats=['#8a5a4a','#4f6a86','#c0b49a','#5b6b50','#a44f4a'];for(const [x,z,y] of [[27,24,4.9],[31,22.6,4.9],[4,27,6.4],[1.6,30,6.4],[6,34,6.4],[-13,-20,11.8],[-17,-26,11.8],[-11,-12.6,11.8],[40,16],[43,10],[46,14],[36,2],[33,-4],[48,20],[50,31],[27,-22]])p.person(x,z,y??ground(x,z)+.02,{coat:coats[Math.floor(roll()*5)],turn:roll()*360})
  // The wooded slope above the road.
  for(let i=0,n=0;i<4000&&n<1000;i++){const x=60+roll()*440,z=-330+roll()*760;if(ground(x,z)<16||x<108+z*.35&&Math.max(Math.abs(x),Math.abs(z))<246)continue;n++;p.tree(x,z,{kind:roll()<.82?'crown':'spruce',h:12+roll()*9,ink:['#40582f','#4a6536','#38502b','#526e3b'][Math.floor(roll()*4)]})}
  p.boat(-62,38,.25,8.5,{sail:'#efeade',turn:20})
}

export const castle=surveyed({
  id:'chillon',office:'ch',survey:57,name:['Chillon Castle','Schloss Chillon'],place:['Veytaux, Switzerland','Veytaux, Schweiz'],spot:[6.92763,46.41417],zero:372,seed:9,reach:75,farthest:900,
  field:[-5,0,170,170],shade:[0,0,95],soil:{uGrass:'#5a7440',uDry:'#6f8050',uSoil:'#8a7d66',uRock:'#97938a',uTree:'#3f5a31'},sun:[218,38],air:['#79a6d4','#dfe8ec'],
  sea:{y:.25,ink:'#2f6672'},
  stages:[[1536,['Castle since the 13th century','Burg seit dem 13. Jahrhundert'],['Under Peter II of Savoy the castle took its present outline. Bern conquered it in 1536.','Unter Peter II. von Savoyen erhielt die Burg ihren heutigen Umriss. 1536 eroberte sie Bern.']]],
  home:[[-4,11,-2],208,15,165],mini:{view:[[-4,8,-2],205,28,190],foot:-3},
  sights:[
    [['From the lake in the south','Vom See im Süden'],[2,12,14],146,5,125],[['The halls towards the lake','Die Säle zum See'],[-22,11,-6],278,9,120],[['The north end','Das Nordende'],[-14,11,-32],342,10,85],[['The towers above the moat','Die Türme über dem Graben'],[10,11,-2],78,10,85],
    [['Bridge, gate and clock tower','Brücke, Tor und Uhrturm'],[21,8,27],112,10,48],[['First court','Erster Hof'],[1,8,31],186,52,52],[['The courts from above','Die Höfe von oben'],[-7,10,-6],160,58,110]],
  story:[
    ['Chillon stands on a rock in Lake Geneva, a few metres from the shore, where the road to Italy passes between lake and mountain. Whoever held it held the road.','Chillon steht auf einem Felsen im Genfersee, wenige Meter vor dem Ufer, wo die Straße nach Italien zwischen See und Berg verläuft. Wer die Burg hatte, hatte die Straße.'],
    ['The castle is first named around 1150 as a possession of the counts of Savoy. They enlarged it in the 13th century: towards the shore a fortress with three towers, towards the lake a palace with large windows.','Um 1150 wird die Burg zuerst als Besitz der Grafen von Savoyen genannt. Sie bauten sie im 13. Jahrhundert aus: zum Ufer hin eine Festung mit drei Türmen, zum See hin ein Palast mit großen Fenstern.'],
    ['François Bonivard, prior in Geneva, was held here from 1530 because he stood against Savoy. In 1536 the Bernese took the castle and freed him. Lord Byron saw the cellar in 1816 and wrote “The Prisoner of Chillon”.','François Bonivard, Prior in Genf, war hier ab 1530 gefangen, weil er sich gegen Savoyen stellte. 1536 nahmen die Berner die Burg ein und befreiten ihn. Lord Byron sah 1816 den Keller und schrieb „Der Gefangene von Chillon“.'],
    ['Bern used the castle as the seat of a bailiff, as a store and a prison until 1798. Since the end of the 19th century it has been restored.','Bern nutzte die Burg bis 1798 als Sitz eines Landvogts, als Lager und Gefängnis. Seit dem Ende des 19. Jahrhunderts wird sie restauriert.']],
  themes:[['A',['Switzerland','Schweiz']]],
  about:['Plan and roofs follow the official 3D buildings of Switzerland, the ground its terrain model. Windows, corbels, turrets and chimneys were measured in photographs from five sides, to within about half a metre. The fronts towards the courts and the ground inside are simplified, and the model does not show the rooms.','Grundriss und Dächer folgen den amtlichen 3D-Gebäuden der Schweiz, das Gelände ihrem Höhenmodell. Fenster, Kragsteine, Türmchen und Kamine wurden in Fotografien von fünf Seiten gemessen, auf etwa einen halben Meter genau. Die Fronten zu den Höfen und der Boden im Inneren sind vereinfacht, die Räume zeigt das Modell nicht.'],
  sources:[['Fondation du Château de Chillon','https://www.chillon.ch/en/'],['Historical Dictionary of Switzerland: Chillon','https://hls-dhs-dss.ch/en/articles/007641/']],
  look:{wall:['#d8ccb8',PLASTER],roof:['#8a5f4a']},woods:[60,.4],clear:(x,z)=>x<z*.45+20,land,more
})
