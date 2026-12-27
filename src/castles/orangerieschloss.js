import {pave,surveyed} from './survey.js'
import {arc as circle,BRICK,EARTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,WATER} from './kit.js'
import {face,mason} from './facade.js'
import {parts} from './palace.js'

// Drawn by hand after photographs, on the measured plan. P(u, v): metres to the east along the front and to the south, from the
// middle between the towers. East and west halves mirror each other. The floor lies at 0.
const BRICKS='#d6bd88',PALE='#d8caa6',STONE='#cfc09c',GREY='#a79f8c',DARK='#4a443b',COPPER='#86b09b',FELT='#6a655f',WHITE='#e9e4d6',MARBLE='#e2ddcf',IVY='#4c6135',RUST='#a98068'
const T=17.9/57.2958,C=Math.cos(T),S=Math.sin(T),P=(u,v)=>[34+(u-.15)*C-v*S,44+(u-.15)*S+v*C],TURN=107.9
const BEAM=11,TOP=12.25,RAIL=13.3,LOW=-4.1,DEEP=-9.2
const story=(name,text)=>({item:{name,text}}),box=(u0,v0,u1,v1)=>[[u0,v1],[u1,v1],[u1,v0],[u0,v0]].map(q=>P(...q))

function more(k,ground,p,data){
  pave(data,box(-119,21,119,50));pave(data,box(-13,50,13,90));for(const s of [-1,1])pave(data,s>0?box(12,50,27,112):box(-27,50,-12,112))
  // The pools are drawn below, not taken from the map.
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[ring]])=>kind!==1||Math.hypot(ring[0][0]-16,ring[0][1]-90)>75||ring[0][1]>150)
  k.using({ink:BRICKS,kind:BRICK},()=>{house(k);k.using({loose:true},()=>garden(k))})
}

function house(k){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:DARK}),{block,loose,rows,balustrade,saddle,figure,vase,arch}=m,{spot,mask,beam,column}=parts(k,m,{stone:STONE,pale:PALE,dark:DARK,white:WHITE})
  const front=(a,b)=>face(P(...a),P(...b)),both=(a,b,draw)=>{const f=front(a,b),g=front([-b[0],b[1]],[-a[0],a[1]]);draw(f,u=>u,1);draw(g,u=>g.long-u,-1)}
  /** Balusters between piers, with vases on the piers and figures where asked. */
  const parade=(f,places,{y=TOP,people=[],vases=true}={})=>places.forEach((u,i)=>{loose(STONE,PLAIN,()=>block(f,u-.45,u+.45,y,y+1.1,.32,-.32));const q=spot(f,u,0,y+1.1);people.includes(i)?figure(...q,2.4,{ink:MARBLE,turn:f.turn+90,arm:i%2>0,n:6}):vases&&vase(...q,1.35,{ink:STONE});if(i)balustrade(f,Math.min(places[i-1],u)+.42,Math.max(places[i-1],u)-.42,y,{h:1.05,every:9,step:.42,ink:STONE,pier:.2})})
  /** A tall window of iron and glass between brick piers. */
  const tall=(f,u,w=2,h=6.1,y=.85)=>rows(f,[[y,[u],{n:1,w,h,kind:'rect',over:false,sill:false,back:'glass',deep:.35,bars:[5,8,'#8d8f86']}]])
  const small=(f,u,y=9.2)=>{const o=rows(f,[[y,[u],{n:1,w:1.05,h:1.05,kind:'rect',over:false,sill:false,back:'pane',deep:.35}]]);loose(PALE,PLAIN,()=>{for(const [a,b,c,d] of [[-.75,.75,-.24,0],[-.75,.75,1.05,1.29],[-.75,-.52,0,1.05],[.52,.75,0,1.05]])block(f,u+a,u+b,y+c,y+d,.1)});return o}
  /** The ledge between the storeys, and a pilaster above it. */
  const ledge=(f,u0,u1,y=7.55)=>loose(PALE,PLAIN,()=>{block(f,u0,u1,y,y+.2,.14);block(f,u0,u1,y+.2,y+.42,.3,-.1,.2);block(f,u0,u1,y+.42,y+.55,.4)})
  const strip=(f,u,w=.9,y0=8.1,y1=BEAM)=>loose(PALE,PLAIN,()=>{block(f,u-w/2,u+w/2,y0,y1,.13);block(f,u-w/2-.08,u+w/2+.08,y1-.35,y1,.22);block(f,u-w/2-.06,u+w/2+.06,y0,y0+.25,.2)})
  const pier=(f,u,w=1.2,y1=7.55)=>loose(PALE,PLAIN,()=>{block(f,u-w/2-.1,u+w/2+.1,-.2,.75,.3);block(f,u-w/2,u+w/2,.75,y1,.16);block(f,u-w/2-.12,u+w/2+.12,y1-.5,y1,.3)})
  /** A niche with a round head and a bench, and a figure in it if asked. */
  const niche=(f,u,y,w,h,who)=>{loose('#b9a884',PLAIN,()=>{const p=(a,b)=>spot(f,u+a,.17,y+b),r=w/2;k.polygon([p(-r,0),p(r,0),...Array.from({length:9},(_,i)=>p(r*Math.cos(i*Math.PI/8),h-r+r*Math.sin(i*Math.PI/8)))])});loose(PALE,PLAIN,()=>{arch(f,u,y,y+h-w/2,w/2,.16,.3,8);block(f,u-w/2-.25,u+w/2+.25,y-.3,y,.45)});if(who)figure(...spot(f,u,.3,y),h*.72,{ink:MARBLE,turn:f.turn+90,n:6})}
  /** A wall with arched ways through it: [middle, width, spring]. */
  const pierced=(f,y0,y1,holes,thick=1.1)=>{
    const L=f.long;k.plate(f.frame(L/2,-thick/2),[[-L/2,y0],[L/2,y0],[L/2,y1],[-L/2,y1]],holes.map(([u,w,spring,foot=.02])=>[[u-L/2-w/2,foot],[u-L/2+w/2,foot],...Array.from({length:13},(_,i)=>[u-L/2+w/2*Math.cos(i*Math.PI/12),spring+w/2*Math.sin(i*Math.PI/12)])]),thick)
    // The inside of each way.
    for(const [u,w,spring] of holes)loose(PALE,PLAIN,()=>{const q=[[w/2,0],...Array.from({length:13},(_,i)=>[w/2*Math.cos(i*Math.PI/12),spring+w/2*Math.sin(i*Math.PI/12)]),[-w/2,0]],p=([a,b],o)=>spot(f,u+a,o,b);for(let i=0;i<q.length-1;i++)k.quad(p(q[i],0),p(q[i],-thick),p(q[i+1],-thick),p(q[i+1],0));arch(f,u,spring,spring,w/2,.42,.14,12);for(const s of [-1,1])block(f,u+s*(w/2+.35)-.5,u+s*(w/2+.35)+.5,spring-.4,spring,.3)})
  }
  const spandrels=(f,u,w=2.5)=>loose(RUST,PLAIN,()=>{for(const s of [-1,1])k.polygon([[s*(w+.35),10.6],[s*1.5,10.6],[s*(w+.35),9]].map(([a,b])=>spot(f,u+a,.05,b)).sort(()=>s>0?0:0)[s>0?'slice':'reverse']())})

  k.using(story(['Arcade and court','Arkaden und Hof'],['Frederick William IV loved Italy and drew the outline himself. The Villa Medici in Rome and the Uffizi in Florence were models. Behind the court lies the Raphael Hall with 50 copies after paintings of Raphael.','Friedrich Wilhelm IV. liebte Italien und zeichnete die Umrisse selbst. Vorbilder waren die Villa Medici in Rom und die Uffizien in Florenz. Hinter dem Hof liegt der Raffaelsaal mit 50 Kopien nach Gemälden Raffaels.']),()=>{
    const A=front([-17.7,27.7],[-8.4,27.7]),B=front([8.4,27.7],[17.7,27.7]),M=front([-8.4,25.9],[8.4,25.9])
    for(const f of [A,B]){pierced(f,-.6,TOP,[[4.65,5,7.6]]);spandrels(f,4.65);for(const u of [1.05,8.25]){strip(f,u,1.9);pier(f,u,1.9);niche(f,u,8.75,.75,1.7,true);niche(f,u,2,.9,2.6)}ledge(f,0,2.15);ledge(f,7.15,9.3)}
    pierced(M,-.6,TOP,[[8.4,5.2,7.6],[4.25,1.5,5.2],[12.55,1.5,5.2]]);spandrels(M,8.4,2.6);for(const u of [2.3,5.1,11.7,14.5]){pier(M,u,.8);strip(M,u,.7)}for(const u of [3.7,13.1])small(M,u);ledge(M,0,5.6);ledge(M,11.2,16.8);for(const u of [3.2,5.3,11.5,13.6]){const [x,z]=M.at(u,.55);column(x,z,.3,0,7.5,{turn:TURN,ink:PALE})}
    both([8.4,27.7],[8.4,25.9],(f)=>pierced(f,-.6,TOP,[],.6))
    both([17.7,27.7],[17.7,21],(f,w)=>{pierced(f,-.6,TOP,[[3.35,4.6,7.6]]);spandrels(f,3.35,2.3);for(const u of [.5,6.2]){strip(f,w(u),.9);pier(f,w(u),.9)}ledge(f,0,1.05);ledge(f,5.65,f.long)})
    // The wall of the arcade towards the court, and its ceiling.
    const I=front([-17.7,20.6],[17.7,20.6]),N=front([7.6,19.6],[-7.6,19.6]);pierced(I,-.6,TOP,[[4.65,2.6,5.2],[10.6,2.2,5.2],[13.95,2.2,5.2],[17.7,4,7],[21.45,2.2,5.2],[24.8,2.2,5.2],[30.75,2.6,5.2]],.9);for(const u of [4.4,10.8]){small(N,u,8.8)}
    loose(PALE,PLAIN,()=>{k.lid([[-17.5,27.5],[17.5,27.5],[17.5,20.8],[-17.5,20.8]].map(q=>P(...q)),10.6,[],true)});k.using({ink:'#bdb29b',kind:PAVING},()=>k.solid(box(-17.7,8.8,17.7,28.3),-1.2,.02))
    for(const s of [-1,1])k.solid(s>0?box(7.6,8.8,17.7,20):box(-17.7,8.8,-7.6,20),-.6,TOP,{openings:[...[11,14,17].flatMap(v=>rows(s>0?front([7.6,8.8],[7.6,20]):front([-7.6,20],[-7.6,8.8]),[[1,[v-8.8],{n:1,w:1.5,h:4.6,kind:'round',over:true,back:'glass',deep:.3}]]))]})
    for(const f of [A,B])beam(f,1,1,BEAM,.42);beam(M,0,0,BEAM,.42);both([17.7,27.7],[17.7,21],(f,w,s)=>beam(f,s>0?1:0,s>0?0:1,BEAM,.42));both([8.4,27.7],[8.4,25.9],(f,w,s)=>0)
    k.using({ink:COPPER,kind:PLAIN},()=>{const ring=[[-17.9,27.8],[-8.2,27.8],[-8.2,26],[8.2,26],[8.2,27.8],[17.9,27.8],[17.9,8.8],[-17.9,8.8]].map(q=>P(...q)),court=box(-7.7,8.9,7.7,19.7);k.solid(ring,TOP-.05,TOP+.1,{holes:[court]});k.solid(court.map((p,i)=>p),12.3,12.6,{holes:[box(-7.2,9.4,7.2,19.2)]})})
    parade(A,[.4,4.65,8.9],{people:[0]});parade(B,[.4,4.65,8.9],{people:[2]});parade(M,[.6,4.6,8.4,12.2,16.2],{people:[1,3]});both([17.7,27.7],[17.7,21],(f,w)=>parade(f,[w(.4),w(6.3)],{vases:false}))
    // The king in the court? Only a pole with a flag stands before the middle.
    loose('#6d6a62',IRON,()=>{const [x,z]=P(0,27.2);k.cone(x,z,.09,.05,TOP,25,7);k.cone(x,z,.16,.05,25,25.4,7)})
  })
  // The blocks beside the court.
  both([17.7,21],[28.7,21],(f,w)=>{
    const o=[];for(const u of [2,4.6,7.2]){o.push(...tall(f,w(u)),...small(f,w(u)))}for(const u of [.55,3.3,5.9]){pier(f,w(u),.55);strip(f,w(u),.5)}pier(f,w(9.75),2.3);strip(f,w(9.75),2.2);niche(f,w(9.75),2.4,1.1,3.2);niche(f,w(9.75),8.7,.8,1.75,true);ledge(f,0,f.long);both.open=(both.open||[]).concat(o)
    parade(f,[w(1),w(4.6),w(7.4),w(10.4)],{people:[3]})
  })
  const side=[],back=[]
  both([28.7,21],[28.7,-10.8],(f,w,s)=>{for(const u of [2.2,6.2,10.2,14.2])side.push(...small(f,w(u),9.6));for(const u of [20.4,24.4,28.4])side.push(...tall(f,w(u),1.7,5),...small(f,w(u)));for(const u of [.6,4.2,8.2,12.2,16.2,18.4,22.4,26.4,31.2])strip(f,w(u),.6);for(const u of [18.6,22.4,26.4,31.2])pier(f,w(u),.7);ledge(f,s>0?18:0,s>0?f.long:f.long-18);beam(f,1,1,BEAM,.42);parade(f,[.5,5.6,10.7,15.9,21,26.1,31.3].map(w))})
  both([28.7,-10.8],[18,-10.8],(f,w)=>{for(const u of [2.8,5.4,8])back.push(...tall(f,w(u),1.5,4.6,1.2),...small(f,w(u)));ledge(f,0,f.long);beam(f,1,0,BEAM,.42);parade(f,[.5,5.4,10].map(w))})
  both([18,-10.8],[18,-19.7],(f,w,s)=>{for(const u of [2.6,6.2])back.push(...tall(f,w(u),1.5,4.6,1.2),...small(f,w(u)));ledge(f,0,f.long);beam(f,s>0?0:1,s>0?1:0,BEAM,.42);parade(f,[w(.8),w(8.4)])})
  {const f=front([18,-19.7],[-18,-19.7]);for(let i=0;i<9;i++)if(i!==4)back.push(...tall(f,2+i*4,1.6,4.8,1.2),...small(f,2+i*4));back.push(...rows(f,[[.05,[18],{n:1,w:2.4,h:5.4,kind:'round',over:true,back:'door',deep:.5}]]));for(let i=0;i<=8;i++)strip(f,i*4+(i?i===8?-.6:0:.6)+(i===8?4:0),.7);ledge(f,0,f.long);beam(f,1,1,BEAM,.42);parade(f,[.5,6.3,12.2,18,23.8,29.7,35.5])}
  both([17.7,21],[28.7,21],(f,w,s)=>beam(f,s>0?0:1,s>0?1:0,BEAM,.42))
  for(const s of [-1,1])k.solid(s>0?box(17.7,-10.8,28.7,21):box(-28.7,-10.8,-17.7,21),-1.5,TOP+.02,{openings:[...both.open,...side,...back].filter(([q])=>{const u=(q[0]-34)*C+(q[1]-44)*S;return s>0?u>17.6:u<-17.3}),top:[FELT,PLAIN]})
  k.solid(box(-18,-19.7,18,8.8),-1.5,TOP+.03,{openings:back.filter(([q])=>{const u=(q[0]-34)*C+(q[1]-44)*S,v=-(q[0]-34)*S+(q[1]-44)*C;return v<-10.9}),top:[FELT,PLAIN]})
  // The glass roof over the Raphael Hall.
  {const [x,z]=P(0,-5.6);loose('#b9c9c2',GLASS,()=>k.roof(frame(x,z,TURN),12.6,4.6,12.9,1.3,{hip:0,over:.1,gable:{ink:WHITE,kind:PLAIN}}));loose(WHITE,PLAIN,()=>k.solid(box(-6.4,-8,6.4,-3.2),TOP,12.95))}

  k.using(story(['Towers','Türme'],['The two towers and the open colonnade between them were built as a place to look out. From there one sees over the park to the New Palace and to the lakes.','Die beiden Türme und der offene Säulengang dazwischen sind als Aussichtsplatz gebaut. Von dort reicht der Blick über den Park bis zum Neuen Palais und zu den Seen.']),()=>{
    for(const s of [-1,1]){
      const c=s*13.2,F=[[[c-4.25,8.9],[c+4.25,8.9]],[[c+4.25,8.9],[c+4.25,.4]],[[c+4.25,.4],[c-4.25,.4]],[[c-4.25,.4],[c-4.25,8.9]]].map(([a,b])=>front(a,b)),open=[]
      for(const f of F){
        const L=f.long/2;open.push(...rows(f,[[14.2,[L],{n:1,w:1.75,h:4.5,kind:'rect',over:false,sill:false,back:'glass',deep:.35,bars:[3,6,WHITE]}]]))
        loose(PALE,PLAIN,()=>{for(const q of [-1,1]){block(f,L+q*1.05-.16,L+q*1.05+.16,14,18.9,.1);block(f,L+q*(L-.35)-.35,L+q*(L-.35)+.35,TOP,21.4,.1);const a=L+q*2.75;block(f,a-.75,a-.6,14.1,19.6,.07);block(f,a+.6,a+.75,14.1,19.6,.07);block(f,a-.75,a+.75,14,14.15,.07);block(f,a-.75,a+.75,19.5,19.65,.07)}block(f,L-1.5,L+1.5,18.9,19.25,.25);block(f,L-1.4,L+1.4,13.75,14.05,.3);block(f,-.12,f.long+.12,20.3,20.6,.12);block(f,-.3,f.long+.3,21.4,21.75,.3);block(f,-.15,f.long+.15,21.75,22.6,.15);block(f,0,f.long,TOP,13.2,.1)
          // The open room on top: piers at the corners and two pairs of dark columns on each side.
          block(f,0,1.5,22.6,27.2,.02,-1.5);block(f,1.5,f.long-1.5,26.75,27.2,-.05,-.7);block(f,-.1,f.long+.1,27.2,28,.1,-1.5)})
        for(const u of [2,3.15,f.long-3.15,f.long-2]){const [x,z]=f.at(u,-.45);column(x,z,.24,22.6,26.8,{ink:DARK,turn:TURN})}
        loose(DARK,IRON,()=>{for(const y of [23.1,23.6])k.beam(spot(f,1.5,-.4,y),spot(f,f.long-1.5,-.4,y),.06)})
      }
      k.solid(box(c-4.25,.4,c+4.25,8.9),TOP-.5,22.6,{openings:open,top:[GREY,PLAIN]});k.solid(box(c-3.5,1.1,c+3.5,8.2),27.6,28.1)
      loose('#6f665a',PLAIN,()=>{k.solid(box(c-4.6,.05,c+4.6,9.25),28,28.25);k.solid(box(c-5.05,-.4,c+5.05,9.7),28.25,28.5)});const [x,z]=P(c,4.65);k.using({ink:'#a9b6b0',kind:PLAIN},()=>k.roof(frame(x,z,TURN),10.1,10.1,28.5,1.35,{hip:5,over:.05}));m.finial(x,29.8,z,2)
    }
    // The colonnade between them.
    const f=front([-8.95,8.4],[8.95,8.4]),g=front([8.95,.8],[-8.95,.8]);for(const w of [f,g]){for(let i=0;i<7;i++){const [x,z]=w.at(8.95+(i-3)*2.24,-.5);column(x,z,.36,13.1,19.7,{ink:DARK,turn:TURN})}loose(PALE,PLAIN,()=>{block(w,0,17.9,TOP,13.1,.1,-1.1);block(w,0,17.9,19.7,20.9,.02,-1);block(w,0,17.9,20.9,21.2,.35,-1);block(w,0,17.9,21.2,21.4,.5,-1)});balustrade(w,0,17.9,21.4,{h:1.05,every:3,step:.38,ink:STONE,out:-.1})}
    loose(PALE,PLAIN,()=>k.lid(box(-8.95,.8,8.95,8.4),20.4,[],true));k.using({ink:'#8f8a80',kind:PLAIN},()=>k.solid(box(-8.95,.5,8.95,8.7),21.1,21.45));for(const u of [-4.5,4.5])vase(...(([x,z])=>[x,TOP+.1,z])(P(u,24.4)),1.8,{ink:STONE})
  })

  k.using(story(['Plant halls','Pflanzenhallen'],['Each hall is 103 metres long. Palms and citrus trees in tubs still spend the winter here, as they did when the building was finished in 1864. The south wall is almost entirely glass, warmed by the low sun.','Jede Halle ist 103 Meter lang. Noch immer überwintern hier Palmen und Zitrusbäume in Kübeln, wie seit der Fertigstellung 1864. Die Südwand ist fast ganz aus Glas und lässt die tiefe Sonne herein.']),()=>both([28.7,21],[120.7,21],(f,w,s)=>{
    const open=[],n=27,e=f.long/n;for(let i=0;i<n;i++)open.push(...tall(f,w((i+.5)*e),2.35,6,.8));for(let i=1;i<n;i++)loose(PALE,PLAIN,()=>{const u=w(i*e);block(f,u-.5,u+.5,-.3,.7,.22);block(f,u-.56,u+.56,6.75,7.05,.2)})
    loose(PALE,PLAIN,()=>block(f,0,f.long,-.3,.6,.12));beam(f,0,0,7.05,.36);const b=s>0?front([120.7,3],[28.7,3]):front([-28.7,3],[-120.7,3]),back=[];for(let i=0;i<14;i++)back.push(...rows(b,[[3.6,[(i+.5)*b.long/14],{n:1,w:1.8,h:1.8,kind:'round',over:true,back:'pane',deep:.3}]]));beam(b,0,0,7.2,.3,{blocks:false})
    const u0=s>0?28.7:-120.7,u1=u0+92;k.solid(box(u0,3,u1,21),-1.5,8.1,{openings:[...open,...back]});saddle(P(u0,2.6),P(u0,21.7),P(u1,2.6),P(u1,21.7),P(u0,11.4),P(u1,11.4),8.1,10,{ink:s>0?COPPER:FELT,over:.1,seams:s>0?1.3:3})
    loose('#74897c',PLAIN,()=>block(f,0,f.long,8.05,8.2,.75))
  }))

  k.using(story(['Corner pavilions','Eckpavillons'],['The pavilions at both ends stand around small courts. They were meant for gardeners, servants and guests. Archives moved in later.','Die Pavillons an beiden Enden stehen um kleine Höfe. Sie waren für Gärtner, Dienerschaft und Gäste gedacht, später zogen Archive ein.']),()=>{for(const s of [-1,1]){
    const M=s*136.3,W=15.7,open=[],faces=[front([M-W,52.4],[M+W,52.4]),front([M+W,52.4],[M+W,7.1]),front([M+W,7.1],[M-W,7.1]),front([M-W,7.1],[M-W,52.4])],inner=s>0?3:1
    faces.forEach((f,i)=>{
      const L=f.long,n=i%2?10:7,e=(L-3)/n;for(let j=0;j<n;j++){const u=1.5+(j+.5)*e,v=i===inner?(s>0?7.1+u:52.4-u):0;if(i===inner&&v<22.5&&v>1.5){if(v>2)open.push(...small(f,u,9.6));continue}if(i===0&&j===3)continue;open.push(...rows(f,[[1.1,[u],{n:1,w:1.75,h:5,kind:'round',over:true,back:'glass',deep:.35,bars:[4,7,WHITE],ink:PALE}]]),...small(f,u))}
      for(let j=0;j<=n;j++){const u=1.5+j*e,v=i===inner?(s>0?7.1+u:52.4-u):99;strip(f,Math.max(.7,Math.min(L-.7,j?j===n?L-.7:u:.7)),j&&j<n?.6:1.3);if(v>22.5)pier(f,Math.max(.7,Math.min(L-.7,j?j===n?L-.7:u:.7)),j&&j<n?.6:1.3)}
      if(i===inner)ledge(f,s>0?15.5:0,s>0?L:L-15.5);else ledge(f,-.2,L+.2);beam(f,1,1,BEAM,.42);const c=Math.round(L/6),list=Array.from({length:c+1},(_,j)=>.45+j*(L-.9)/c);parade(f,list,{people:[0]})
    })
    if(1){const f=faces[0];open.push(...rows(f,[[8.7,[W],{n:3,w:.9,h:2,gap:.3,kind:'round',over:false,back:'glass',deep:.3,ink:PALE}]]))}
    const ring=box(M-W,7.1,M+W,52.4),yard=box(M-8.7,21.2,M+8.7,38.4);k.solid(ring,-5.6,TOP+.02,{openings:open,holes:[yard],yard:[90,180,270,0].flatMap(()=>[]),top:[COPPER,PLAIN]})
    for(const [a,b] of [[7.9,20.8],[38.8,51.6]])saddle(P(M-W+.9,a),P(M-W+.9,b),P(M+W-.9,a),P(M+W-.9,b),P(M-9,(a+b)/2),P(M+9,(a+b)/2),TOP+.15,14.7,{ink:COPPER,over:0,seams:1.6})
    // The porch over the slope.
    const Q=front([M-4.25,55.4],[M+4.25,55.4]);k.using({ink:PALE,kind:PLAIN},()=>{k.solid(box(M-4.25,52,M+4.25,55.4),-5.6,.02);k.solid(box(M-4.4,52,M+4.4,55.6),7.1,7.7)});for(const u of [.5,2.9,5.6,8]){const [x,z]=Q.at(u,-.5);column(x,z,.33,.02,7.1,{turn:TURN,ink:PALE})}balustrade(Q,0,Q.long,7.7,{h:1,every:2.8,step:.4,ink:STONE,out:-.1});balustrade(Q,0,Q.long,.02,{h:.9,every:2.8,step:.4,ink:STONE,out:-.3})
  }})
}

/** Terraces, pools, stairs and the grotto wall with its herms. */
function garden(k){
  const m=mason(k,{stone:GREY,trim:GREY}),{block,loose,balustrade,figure,vase,arch}=m,{spot}=parts(k,m,{stone:GREY}),front=(a,b)=>face(P(...a),P(...b)),stone=(ring,y0,y1,top='#b7a78a')=>k.using({ink:GREY,kind:BRICK},()=>k.solid(ring,y0,y1,{top:[top,EARTH]}))
  const green=(ring,y,ink='#66803f')=>k.using({ink,kind:EARTH},()=>k.lid(ring,y)),hedge=(ring,y,h=.5)=>k.using({ink:IVY,kind:LEAVES},()=>k.solid(ring,y,y+h,{under:false}))
  const rim=(ring,y,h=.35)=>loose(STONE,PLAIN,()=>{const n=ring.length;for(let i=0;i<n;i++){const [a,b]=[ring[i],ring[(i+1)%n]];k.beam([a[0],y+h/2,a[1]],[b[0],y+h/2,b[1]],.55,h)}}),water=(ring,y)=>k.using({ink:'#33474a',kind:WATER},()=>k.lid(ring,y))
  // The upper terrace with lawns, trees in tubs and the way before the halls.
  for(const s of [-1,1]){const b=(u0,v0,u1,v1)=>s>0?box(u0,v0,u1,v1):box(-u1,v0,-u0,v1);stone(b(27.2,44,120.7,51.6),-6,.06)
    green(b(38,30.8,111,35.8),.1);green(b(30.5,43,56,50),.12);green(b(60,43,71,50),.12);green(b(75,43,100,50),.12);hedge(b(27.2,51.1,113,51.7),.05,.75)
    for(let i=0;i<13;i++){const [x,z]=P(s*(34+i*6.7),24);tub(x,z,i%3===1)}for(let i=0;i<9;i++){const [x,z]=P(s*(36+i*9),58+i%2*3);k.using({ink:'#435b2f',kind:LEAVES},()=>{k.cone(x,z,1.3,1,LOW-.3,LOW+1.6,9);k.cone(x,z,1,.3,LOW+1.6,LOW+2.5,9)})}
    const [a,b0]=[P(s*23.4,51.4),P(s*23.4,64.4)];k.using({ink:GREY,kind:PAVING},()=>k.stairs([...a,.05],[...b0,LOW],7.4,{solidTo:LOW-1.5,tread:.42}))
    const side=s>0?front([27.3,64.4],[27.3,51.4]):front([-27.3,51.4],[-27.3,64.4]),near=s>0?front([19.5,51.4],[19.5,64.4]):front([-19.5,64.4],[-19.5,51.4]);for(const [f,down] of [[side,s>0],[near,s<0]])loose(GREY,PLAIN,()=>{const y=u=>(down?LOW+(u/f.long)*-LOW:(-LOW)*(-u/f.long))+.1;for(let i=0;i<8;i++){const u=i*f.long/8,v=u+f.long/8;k.beam(spot(f,u,0,y(u)+.35),spot(f,v,0,y(v)+.35),.5,.95)}})
    for(const v of [30,34]){const [x,z]=P(s*36.5,33);if(v===30){k.box(frame(x,z,TURN),1.1,1.1,0,1.5);vase(x,1.5,z,1.6,{ink:MARBLE})}}
  }
  stone(box(-11.8,36,11.8,86),-7,.05);for(const s of [-1,1])stone(s>0?box(11.8,44,27.2,51.6):box(-27.2,44,-11.8,51.6),-6,.02,'#b7a78a')
  const [cx,cz]=P(0,46.7),pool=circle(cx,cz,7.7,0,360,40);rim(pool,.05,.4);water(pool,.22);loose(STONE,PLAIN,()=>{k.cone(cx,cz,.5,.35,.1,.9,10);k.cone(cx,cz,.35,1.1,.9,1.3,14)});loose('#dfe9ea',GLASS,()=>k.cone(cx,cz,.12,.03,1.2,6,6))
  {const c=[[-.9,54.3],[-.9,59.6],[-2.3,60.4],[-2.3,63],[-.9,63.8],[-.9,68],[-5,68],[-5,76.6],[5,76.6],[5,68],[.9,68],[.9,63.8],[2.3,63],[2.3,60.4],[.9,59.6],[.9,54.3]].map(q=>P(...q));rim(c,.05,.3);water(c,.2)}
  for(const s of [-1,1]){const b=(u0,v0,u1,v1)=>s>0?box(u0,v0,u1,v1):box(-u1,v0,-u0,v1);green(b(3.6,56.5,11,66.5),.1);green(b(6.2,68,11,80),.1);hedge(b(11.1,56.5,11.7,80),.05,.55);hedge(b(9.2,38,13.6,45),.02,.3)}
  // Below it the middle garden with a fountain in the wall, then the long wall of ivy with the grotto and herms.
  const G=front([-11.8,86],[11.8,86]);loose(GREY,PLAIN,()=>{for(const u of [1,6.4,17.2,22.6])block(G,u-.4,u+.4,LOW-.5,.1,.25);block(G,0,G.long,-.25,.08,.3)});m.balustrade(G,0,G.long,.08,{h:1.05,every:4,step:.4,ink:STONE,pier:.7});for(const u of [.4,8,15.6,23.2])vase(...spot(G,u,0,1.15),1.1,{ink:STONE})
  loose('#8b7f68',PLAIN,()=>{const p=(a,b)=>spot(G,11.8+a,.06,b);k.polygon([p(-2,LOW),p(2,LOW),...Array.from({length:9},(_,i)=>p(2*Math.cos(i*Math.PI/8),LOW+1.6+2*Math.sin(i*Math.PI/8)))])});loose(STONE,PLAIN,()=>arch(G,11.8,LOW,LOW+1.6,2,.4,.35,12));{const [x,z]=G.at(11.8,1.7),b=circle(x,z,2.2,0,360,20);rim(b,LOW,.6);water(b,LOW+.45)}
  for(const s of [-1,1]){const f=s>0?front([11.8,86],[11.8,64.4]):front([-11.8,64.4],[-11.8,86]);balustrade(f,0,f.long,.08,{h:1.05,every:4.3,step:.42,ink:STONE,pier:.7})}
  stone(box(-27,99,27,109),-14,LOW+.06);for(const s of [-1,1])green(s>0?box(1.6,91,10.5,103):box(-10.5,91,-1.6,103),LOW+.12)
  const W=front([-27,109],[27,109]);k.using({ink:IVY,kind:LEAVES},()=>{for(const [a,b] of [[0,21.3],[32.7,54]])block(W,a,b,DEEP-3,LOW-.35,.25);block(W,21.3,32.7,DEEP-3,LOW-.35,.05)})
  loose('#d1b98d',PLAIN,()=>{const p=(a,b)=>spot(W,27+a,.08,b),r=5.2;k.polygon([p(-r,DEEP-1),p(r,DEEP-1),...Array.from({length:15},(_,i)=>p(r*Math.cos(i*Math.PI/14),DEEP-1+r*Math.sin(i*Math.PI/14)))])});loose(STONE,PLAIN,()=>{arch(W,27,DEEP-1,DEEP-1,5.2,.5,.4,18);block(W,0,W.long,LOW-.4,LOW+.05,.4)});loose(DARK,PLAIN,()=>{for(const a of [-3.2,-1.7,0,1.7,3.2]){const h=DEEP+2-Math.abs(a)*.12;const p=t=>spot(W,27+a+Math.cos(t)*.42,.12,h+Math.sin(t)*.5);k.polygon(Array.from({length:10},(_,i)=>p(i*.6283)))}})
  m.balustrade(W,0,W.long,LOW+.05,{h:1.05,every:4.5,step:.4,ink:STONE,pier:.75})
  for(let i=0;i<10;i++){const u=3+i*5.33,[x,z]=W.at(u,2.6),y=DEEP-.6;loose(GREY,PLAIN,()=>{k.box(frame(x,z,TURN),.62,.62,y-1.5,y+.4);k.box(frame(x,z,TURN),.42,.42,y+.4,y+3.1);k.cone(x,z,.3,.34,y+3.1,y+3.35,8);k.cone(x,z,.14,.25,y+3.35,y+3.65,8);k.cone(x,z,.25,.12,y+3.65,y+4,8)});if(i){const [a,b]=W.at(u-5.33,2.6);k.using({ink:'#55713a',kind:LEAVES},()=>{const at=j=>{const t=j/6;return [a+(x-a)*t,y+3.1-Math.sin(t*Math.PI)*.75,b+(z-b)*t]};for(let j=0;j<6;j++)k.beam(at(j),at(j+1),.35,.3+.12*(j%2))})}}
  function tub(x,z,palm){loose('#7fa08e',PLAIN,()=>{k.cone(x,z,.62,.72,.02,.95,12,{under:false});k.cone(x,z,.76,.76,.75,.9,12,{under:false})});if(palm){loose('#5b4c39',PLAIN,()=>k.cone(x,z,.17,.13,.9,4,7,{under:false}));k.using({ink:'#56713c',kind:LEAVES},()=>{for(let i=0;i<9;i++){const a=i*.698,p=(r,y)=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];k.beam(p(.05,4),p(1,4.7),.28,.06);k.beam(p(1,4.7),p(1.9,4),.24,.06)}})}else k.using({ink:'#3f5a2c',kind:LEAVES},()=>{k.cone(x,z,.55,.85,.95,1.5,9,{under:false});k.cone(x,z,.85,.75,1.5,2.5,9,{under:false});k.cone(x,z,.75,.2,2.5,3,9)})}
}

export const castle=surveyed({
  id:'orangerieschloss',region:'potsdam',name:['Orangery Palace','Orangerieschloss'],place:['Germany','Deutschland'],spot:[13.0293,52.4057],zero:50.8,survey:200,park:90,office:'bb',
  look:{wall:['#d0c09a',BRICK],trim:STONE,chimneys:false,roof:['#8a5a45',PLAIN],without:box(-156,-24,156,58)},
  more,level:[[box(-118,22,118,45),-.05],[box(-9,40,9,46),-.3],[box(-113,49,113,57),LOW-.3],[box(-29,55,29,101),LOW-.3],[box(-26,104.5,26,125),DEEP-.5]],
  clear:(x,z)=>{const u=(x-34)*C+(z-44)*S,v=-(x-34)*S+(z-44)*C;return Math.abs(u)<158&&v>-24&&v<54||Math.abs(u)<112&&v>=54&&v<66||Math.abs(u)<28&&v>=54&&v<126},
  about:['Plan, heights, terraces and ground come from the official 3D survey of today. The middle, the halls and the terraces are drawn by hand after photographs and the aerial picture, to about half a metre. The rear side and the windows of the corner pavilions are estimated. Figures and plants are simplified. The inside is not shown.','Grundriss, Höhen, Terrassen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Mittelbau, Hallen und Terrassen sind von Hand nach Fotografien und dem Luftbild gezeichnet, auf etwa einen halben Meter genau. Die Rückseite und die Fenster der Eckpavillons sind geschätzt. Figuren und Pflanzen sind vereinfacht. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The palace of 1851 to 1864 on its terraces above the park.','Das Schloss von 1851 bis 1864 auf seinen Terrassen über dem Park.']]],
  home:[[28,4,62],172,17,175],
  sights:[[['Middle and towers','Mittelbau und Türme'],[25,12,70],198,8,62],[['Arcade','Arkaden'],[26,6,71],215,6,34],[['Plant hall','Pflanzenhalle'],[100,4,88],165,7,40],[['Colonnade','Säulengang'],[32.5,20,50],198,8,30],[['Terraces and pools','Terrassen und Becken'],[16,-3,120],198,22,75],[['From above','Von oben'],[25,0,70],190,45,330]],
  story:[['Frederick William IV wanted a road of triumph with Italian buildings above Sanssouci. Only this palace was built, from 1851 to 1864, after plans of Persius by Friedrich August Stüler and Ludwig Ferdinand Hesse. It is more than 300 metres long.','Friedrich Wilhelm IV. träumte von einer Triumphstraße mit italienischen Bauten über Sanssouci. Verwirklicht wurde nur dieses Schloss, von 1851 bis 1864, nach Plänen von Persius durch Friedrich August Stüler und Ludwig Ferdinand Hesse. Es ist über 300 Meter lang.'],
    ['The king died in 1861 and never saw it finished. His sister Charlotte, Empress of Russia, was one of the guests for whom rooms were furnished here.','Der König starb 1861 und erlebte die Vollendung nicht. Zu den Gästen, für die hier Räume eingerichtet wurden, gehörte seine Schwester Charlotte, die Zarin von Russland.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/orangerieschloss/']]
})
