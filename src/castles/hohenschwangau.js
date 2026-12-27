import {surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {arc,CLOTH,frame,PLAIN,PLASTER,TILES} from './kit.js'

// Drawn by hand on the measured plan: the main building after photographs. The lower building keeps its measured walls and roofs.
const YELLOW='#e9d08c',STONE='#a59d8c',TILE='#b4664a',BRICKS='#c69a7c',SLATE='#5b646c'
const story=(name,text)=>({item:{name,text}})
function more(k,ground){k.using({ink:YELLOW,kind:PLASTER},()=>draw(k,ground))}
function draw(k,ground){
  const m=mason(k,{stone:YELLOW,trim:STONE,roof:SLATE,metal:'#5d6264'}),{rows,dress,ledge,block,loose}=m,wall=(r,y0,y1,openings=[],o)=>k.solid(r,y0,y1,{openings,...o})
  const row={w:.62,h:2.1,n:2,gap:.1,kind:'rect',over:false,frame:[BRICKS,.22],hood:'flat'},small={n:1,w:.8,h:1.15,kind:'rect',over:false,hood:'arc'},one={...row,n:1,w:1.05}
  const awning=(f,u,y,w)=>loose('#8fa9c9',CLOTH,()=>{const p=(a,b,o)=>{const [x,z]=f.at(a,o);return [x,b,z]},n=Math.round(w/.24)|1;for(let i=0;i<n;i++)k.using({ink:i%2?'#dfe6ec':'#6f93bd'},()=>k.quad(p(u-w/2+i*w/n,y-.75,.34),p(u-w/2+(i+1)*w/n,y-.75,.34),p(u-w/2+(i+1)*w/n,y,.02),p(u-w/2+i*w/n,y,.02)))})
  const crest=(f,u,y,s=1)=>loose('#8a5a46',PLASTER,()=>{const p=(r,ink,o)=>k.using({ink},()=>k.polygon(r.map(([a,b])=>{const [x,z]=f.at(u+a*s,o);return [x,y+b*s,z]})));p([[-1.2,-.9],[0,-1.25],[1.2,-.9],[1.35,.3],[.7,1.2],[-.7,1.2],[-1.35,.3]],'#a98a72',.03);p([[-.5,-.6],[0,-.95],[.5,-.6],[.5,.4],[-.5,.4]],'#7fa0c4',.05);p([[-.38,.45],[.38,.45],[.5,.95],[0,.75],[-.5,.95]],'#c9a45e',.05);p([[-1.1,-.6],[-.62,-.5],[-.6,.4],[-1,.6]],'#b98a4a',.05);p([[.62,-.5],[1.1,-.6],[1,.6],[.6,.4]],'#b98a4a',.05)})
  /** A balcony with a pierced breastwork of stone. */
  const balcony=(f,u,y,w,o=1.1,legs=2)=>loose(STONE,PLAIN,()=>{
    block(f,u-w/2,u+w/2,y-.3,y,o);for(let i=0;i<legs;i++){const c=u-w/2+.2+(w-.4)*i/(legs-1);for(let j=0;j<3;j++)block(f,c-.14,c+.14,y-1.3+j*.34,y-.95+j*.34,.35+j*.3)}
    const sides=[[f.at(u-w/2,0),f.at(u-w/2,o)],[f.at(u-w/2,o),f.at(u+w/2,o)],[f.at(u+w/2,o),f.at(u+w/2,0)]]
    for(const [a,b] of sides){const g=face(a,b),n=Math.max(1,Math.round(g.long/.7));block(g,0,g.long,y+.85,y+1.02,.03,-.18);block(g,0,g.long,y,y+.12,.03,-.18);for(let i=0;i<=n;i++)block(g,Math.max(0,i*g.long/n-.07),Math.min(g.long,i*g.long/n+.07),y,y+.95,.02,-.14);for(let i=0;i<n;i++)m.arch(g,(i+.5)*g.long/n,y+.5,y+.5,.14,.08,0,8,0,360)}
  })
  const battle=(line,y,o={})=>k.parapet(line,y,{closed:false,thick:.5,breast:.9,high:.85,merlon:1.05,gap:.8,loops:false,cope:TILE,...o})

  /* ---- The main building ---- */
  const W=[-13.6,2.3],S=[-1.5,12.7],E=[15.9,1],N=[-3.5,-9.6],top=19.4,tower=[W,S,E]
  k.using(story(['Main building','Hauptbau'],['The old keep of the knights of Schwangau, rebuilt with four towers. The rooms of the royal family have more than 90 wall paintings of German legends.','Der alte Wohnturm der Ritter von Schwangau, mit vier Türmen neu gebaut. In den Räumen der Königsfamilie erzählen über 90 Wandbilder deutsche Sagen.']),()=>{
    const ring=[[-12.1,-.5],[-11,3.9],[-8.2,5.8],[-8.7,6.5],[-8.5,8.1],[-6.5,9.7],[-5,9.6],[-4.6,9.2],[-2.8,10.8],[.1,10.9],[13.1,2.4],[13.8,-1.5],[11.7,-4.9],[9.4,-6.2],[5.8,-8.3],[2.7,-9.3],[.8,-9.7],[-.8,-9.5],[-3.3,-7.8],[-8.7,-9.3],[-9.2,-7.4],[-8.5,-5.4]],f=facesOf(ring),SE=f[9],open=[]
    // The south-east front with the great window and the balcony on pillars.
    open.push(...rows(SE,[[15.7,[1.5,11.4,14.1],small],[15.7,[5.6,6.95,8.3],{...small,w:.7}],[11.5,[1.4,11.4,14.1],row],[11.5,[6.95],{n:3,w:1.12,h:2.7,gap:.14,kind:'rect',over:false,frame:[STONE,.2],hood:'arc'}],[6.4,[1.4,11.4,14.1],row],[6.3,[6.95],{n:3,w:1.05,h:2.5,gap:.14,kind:'rect',over:false,frame:[STONE,.2],hood:'flat'}],[1.5,[5.9,8],{n:1,w:1.1,h:2.6,kind:'pointed'}],[1.7,[12.6],{n:1,w:.9,h:1.1,kind:'rect',over:false}]]))
    const sw=[[1,1.7],[4,1.15],[5,.75],[7,.9]];for(const [i,u] of sw)open.push(...rows(f[i],[[15.7,[u],{...small,w:.66}],[11.3,[u],{...one,w:.95}],[6.4,[u],{...one,w:.95}],[2.3,[u],{n:1,w:.75,h:1,kind:'rect',over:false}]]))
    // The curved front to the court.
    const curve=(i,u,o)=>open.push(...rows(f[i],o.map(([y,s])=>[y,[u],s])));curve(11,1.6,[[15.7,small],[11.4,one],[6.4,one]]);curve(13,1.1,[[15.7,{...small,w:.7}],[11.4,{...one,back:'door'}],[6.4,one]]);curve(13,3,[[15.7,{...small,w:.7}],[11.4,{...one,back:'door'}],[6.4,one]]);curve(14,1.6,[[15.7,{...small,w:.7}],[11.4,one],[6.4,one],[1.6,{n:1,w:1,h:1.6,kind:'round'}]]);curve(20,1,[[11.4,{...one,w:.8}],[6.4,{...one,w:.8}]]);curve(21,3.2,[[15.7,small],[11.4,one],[6.4,one]])
    wall(ring,-9,top,open,{under:false});balcony(f[13],2.05,11.2,3.7)
    for(const [a,b] of [[0,0],[1,8],[9,9],[10,15],[18,21]]){const line=ring.slice(a,b+1).concat([ring[(b+1)%ring.length]]);line.left=false;battle([...line].reverse(),top-.05)}
    // Dark ledge above the foot of the bay, moulding above the great window.
    loose('#4a4f54',PLAIN,()=>{for(const i of [2,3,4,5,6,7])ledge(f[i],0,f[i].long,5.4,.26,.2)});loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++){const a=(20+i*17.5)*Math.PI/180,[x,z]=SE.at(6.95+Math.cos(a)*2.25,.18);k.cone(x,z,.05,.17,14.6+Math.sin(a)*.62,14.95+Math.sin(a)*.62,6)}const [x,z]=SE.at(6.95,.2);k.cone(x,z,.28,.06,15.2,15.75,7)})
    {const o=2;loose(STONE,PLAIN,()=>{for(const u of [4.6,6.95,9.3]){k.box(SE.frame(u,o-.3),.42,.5,-.8,4.7);k.box(SE.frame(u,o-.35),.7,.7,4.6,5.3)}block(SE,4.2,9.7,5.3,5.7,o+.2)});balcony(SE,6.95,6,5.5,o+.15,2);k.using({ink:YELLOW},()=>block(SE,4.4,9.5,4.7,5.3,o))}
    for(const u of [11.4,14.1,1.4])for(const y of [13.6,8.5])awning(SE,u,y,1.4);for(const d of [-1.26,0,1.26]){awning(SE,6.95+d,14.2,1.12);awning(SE,6.95+d,8.8,1.05)}
    loose('#4a4f54',PLAIN,()=>block(SE,15,15.14,0,19,.16))
    // The roof, its chimneys and the lantern with the swan.
    const eave=[[-11.3,1.9],[-1.3,9.6],[13.3,0],[11.5,-1.9],[8.6,-5.1],[5.1,-6.7],[2.9,-7.7],[-.5,-8],[-7.5,-3.4]],a=[-2.1,25.3,1.9],b=[3.9,25.3,-2.1],up=([x,z])=>[x,20.6,z]
    k.using({ink:SLATE,kind:PLAIN},()=>{const t=(...p)=>k.polygon(p);t(up(eave[0]),up(eave[1]),a);k.quad(up(eave[1]),up(eave[2]),b,a);for(let i=2;i<7;i++)t(up(eave[i]),up(eave[i+1]),b);k.quad(up(eave[7]),up(eave[8]),a,b);t(up(eave[8]),up(eave[0]),a)})
    loose(SLATE,PLAIN,()=>{for(const [p,q] of [[eave[1],a],[eave[0],a],[eave[8],a],[eave[2],b],[eave[7],b],[eave[4],b]])k.beam(up(p),q,.14,.14);k.beam(a,b,.24,.16);for(let i=1;i<14;i++){const t=i/14,p=eave[1].map((v,j)=>v+(eave[2][j]-v)*t),q=a.map((v,j)=>v+(b[j]-v)*t);k.beam(up(p),q,.05,.07)}})
    const L=frame(-.4,.9,56);loose('#4a4f54',PLAIN,()=>{k.box(L,1.9,1.9,23.4,26.4);k.box(L,2.3,2.3,26.4,26.6);k.roof(L,2.2,2.2,26.6,.4,{hip:1.05})})
    loose('#e8e8e2',PLAIN,()=>{const [x,z]=[-.4,.9];k.cone(x,z,.3,.55,26.9,27.5,9);k.cone(x,z,.55,.2,27.5,28.1,9);k.beam([x+.25,27.7,z],[x+.5,28.5,z],.18);k.beam([x+.5,28.5,z],[x+.3,29,z],.15);k.beam([x+.3,29,z],[x+.68,28.95,z],.15);for(const s of [-1,1])k.beam([x-.1,27.3,z+s*.4],[x-.55,28.5,z+s*.5],.6,.14)})
    for(const [x,z] of [[-5.6,-1.1],[2.5,-2.2],[-3.4,3.6]]){const g=frame(x,z,148);k.box(g,2.3,1.3,21,25.7);loose(STONE,PLAIN,()=>k.box(g,2.5,1.5,25,25.15));loose(TILE,TILES,()=>k.roof(g,2.5,1.5,25.7,.5,{over:.15}))}
    // The towers: round below, eight-sided above, each with its crown.
    for(const c of tower){
      const turn=c===S?20:c===W?8:-18,oct=arc(...c,2.55,turn+22.5,turn+382.5,8),ff=facesOf([...oct].reverse()),open=[]
      for(const q of ff){const u=q.long/2,away=q.n[0]*(c[0]-1)+q.n[1]*(c[1]-1)>2;if(!away)continue;const front=c===S&&q.n[1]>.93||c===W&&q.n[0]<-.98,arms=c===E&&q.n[1]<-.5&&q.n[0]>.5
        if(arms){crest(q,u,13.2,.8);open.push(...rows(q,[[16.6,[u],{...small,w:.5,h:.8,hood:false}]]));continue}
        open.push(...rows(q,[[16,[u],{...small,w:.62,h:1.05}],[front?11.7:11.5,[u],{...one,w:.92,h:front?2.5:2.1,...front?{back:'door'}:{}}],[6.6,[u],{...one,w:.95}]]));if(front)balcony(q,u,11.6,2.1,.95);else awning(q,u,13.6,.92);awning(q,u,8.7,.95)}
      wall(arc(...c,2.72,0,360,32),-9,5.6,[[c===E?20:c===S?200:250,1.6,'rect',.8,1.1,.4,'pane'],[c===E?120:c===S?130:200,1.8,'rect',.8,1.1,.4,'pane']],{under:false});loose('#4a4f54',PLAIN,()=>k.cone(...c,3,2.5,5.5,6,32));wall(oct,5.6,22,open)
      m.crown(...c,2.42,22.3,{out:.5,drop:1.2,n:8,turn:turn+22.5,breast:.9,high:1.05,merlon:1.25,gap:.85,thick:.4,ink:YELLOW,cope:TILE})
      loose(STONE,PLAIN,()=>k.band(oct,0,99,-.02,.05,14.5,14.6));if(c!==S)loose('#6a6d6e',PLAIN,()=>k.beam([c[0],23,c[1]],[c[0],28,c[1]],.06))
    }
    loose('#6a6d6e',PLAIN,()=>k.beam([S[0],23,S[1]],[S[0],32.5,S[1]],.1));loose('#7fa6cf',CLOTH,()=>k.quad([S[0],32.3,S[1]],[S[0]-.5,29.6,S[1]+.3],[S[0]-1.2,27.9,S[1]+.4],[S[0]-.2,30.6,S[1]+.1]));loose('#7fa6cf',CLOTH,()=>k.quad([S[0]-.2,30.6,S[1]+.1],[S[0]-1.2,27.9,S[1]+.4],[S[0]-.5,29.6,S[1]+.3],[S[0],32.3,S[1]]))
    // The tower over the entrance.
    {const oct=arc(...N,2.6,8,368,8),ff=facesOf([...oct].reverse()).filter(q=>q.n[1]<.35);wall(oct,-9,21,ff.flatMap(q=>rows(q,[[15.8,[q.long/2],{...small,w:.62}],[11.6,[q.long/2],{...one,w:.92}]])));m.crown(...N,2.48,21.4,{out:.45,drop:1.1,n:8,turn:8,breast:.85,high:1,merlon:1.2,gap:.85,thick:.4,ink:YELLOW,cope:TILE})}
  })

  /* ---- The gate wing in the north ---- */
  k.using(story(['Gate wing','Torflügel'],['The gate leads through this wing into the court. Two knights and the arms of Schwangau and Bavaria watch over it, a roof terrace lies above.','Das Tor führt durch diesen Flügel in den Hof. Zwei Ritter und die Wappen von Schwangau und Bayern wachen darüber, oben liegt eine Dachterrasse.']),()=>{
    const a=[-13.3,-17.1],b=[-8.7,-9.3],c=[-.6,-12.4],d=[-5.2,-21.3],w=face(a,b),n=face(d,a),e=face(c,d),win={n:2,w:.52,h:1.7,gap:.1,kind:'rect',over:false,frame:[STONE,.18]}
    wall([a,b,c,d],-9,9.2,[...rows(w,[[6.4,[3.4,7.2],win],[3.2,[3.4,7.2],win],[-.8,[3.4],{n:3,w:.4,h:1.7,gap:.1,kind:'pointed',over:false,frame:[STONE,.2]}],[-7.6,[3.4],{n:1,w:3,h:4.6,back:'dark',deep:2}]]),...rows(e,[[6.4,[3.2,6.6],win],[3,[3.2,6.6],win],[-7.4,[6],{n:1,w:3,h:4.6,back:'dark',deep:2}]]),...rows(n,[[6.4,[2.8,6.3],win],[3,[2.8,6.3],win],[-.6,[2.8,6.3],win]])],{under:false})
    crest(w,3.4,2,1);crest(w,7.2,1,.7);loose('#a8a192',PLAIN,()=>{for(const u of [1.5,5.3]){const [x,z]=w.at(u,.45);k.cone(x,z,.2,.5,-1.9,-1.1,8);k.cone(x,z,.34,.24,-1.1,.2,8);k.cone(x,z,.3,.14,.2,.8,8);k.cone(x,z,.16,.12,.8,1.2,8);k.beam([x-.4,-1.1,z],[x-.4,1.9,z],.06)}})
    for(const f of [w,n,e]){loose(STONE,PLAIN,()=>ledge(f,0,f.long,9,.25,.16));const g=f.part(.8,f.long-.2);loose(STONE,PLAIN,()=>{const q=Math.round(g.long/1.1);block(g,0,g.long,10.15,10.32,.06,-.2);for(let i=0;i<=q;i++)block(g,Math.max(0,i*g.long/q-.09),Math.min(g.long,i*g.long/q+.09),9.2,10.2,.03,-.17);for(let i=0;i<q;i++){const u=(i+.5)*g.long/q,p=(s,y)=>{const [x,z]=g.at(s,-.07);return [x,y,z]};k.beam(p(u-.4,9.3),p(u+.4,10.1),.08);k.beam(p(u+.4,9.3),p(u-.4,10.1),.08)}})}
    k.using({ink:'#b9b2a4'},()=>k.solid([[-12.6,-16.6],[-8.6,-9.8],[-1.2,-12.7],[-5.3,-20.4]],9.1,9.3))
    for(const [x,z] of [[-12.6,-16.9],[-5.2,-20.6]]){const r=arc(x,z,1.1,10,370,8);k.cone(x,z,.4,1.05,-1.6,1.6,10);wall(r,1.4,13.4,[...[270,0,90].map(q=>[q,11.2,'slit',.24,.9,.3])]);loose(STONE,PLAIN,()=>{for(const y of [7.6,9,13.1])k.band(r,0,99,-.04,.12,y,y+.2)});k.corbels(r,12.4,{out:.14,every:.4,high:.6,wide:.16});m.spire(x,z,1.12,13.4,17.6,{n:8,turn:10,lip:.28,ink:'#8b8f8e'})}
    // The higher part beside the tower, with its chimney.
    const q=[[-2.3,-15.6],[-.55,-12.3],[-5,-9.8],[-7,-13.4]],h=facesOf(q.reverse()).filter(f=>f.n[1]<.2||f.n[0]>.6);wall(q,8,12.6,h.filter(f=>f.n[0]>.6).flatMap(f=>rows(f,[[10,[f.long/2],{...win,n:1,w:.9}]])));for(const f of h)loose(STONE,PLAIN,()=>{ledge(f,0,f.long,12.4,.24,.16);block(f,0,f.long,13.3,13.45,.04,-.18);for(let u=.1;u<f.long;u+=.4)block(f,u-.05,u+.05,12.6,13.35,0,-.12)});m.chimney(-3.2,-15,60,12.6,15.4,{l:1,w:.8,flues:1,hat:false,ink:YELLOW})
  })
  // The steps up to the door, and the arch that props the west tower.
  {loose(STONE,PLAIN,()=>{const g=face([.8,-9.7],[-.8,-9.5]);block(g,-.2,1.8,0,3.6,.35);m.arch(g,.8,.3,2.6,.75,.35,.5,10)});loose('#3a2c22',PLAIN,()=>block(face([.8,-9.7],[-.8,-9.5]),.2,1.4,.3,3,.4))
    k.using({ink:'#bcb4a4'},()=>k.stairs([9,-14,-4.2],[1.2,-10.6,.2],2.4,{solidTo:-9}))}
  {const f=face([-19.6,-1.8],[-14.6,1]),y=8.6;k.plate(f.frame(f.long/2,-.6),[[-f.long/2-.5,-8],[f.long/2,-8],[f.long/2,y],[-f.long/2,y]],[(()=>{const r=[[-1.7,-7.9],[1.7,-7.9]],s=2.4;for(let i=0;i<=6;i++){const a=i/6*Math.PI/3;r.push([-1.7+3.4*Math.cos(a),s+3*Math.sin(a)])}for(let i=5;i>=0;i--){const a=i/6*Math.PI/3;r.push([1.7-3.4*Math.cos(a),s+3*Math.sin(a)])}return r})()],1.4);const line=[f.at(0,.1),f.at(f.long,.1)];line.left=true;battle([...line].reverse(),y-.05,{thick:1.6})}

  /* ---- The garden wall ---- */
  {const line=[[-25,26],[-15.7,16],[2,19.4],[19.8,23.4],[26.1,16.7]];for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),n=Math.ceil(f.long/6);for(let j=0;j<n;j++){const g=f.part(j*f.long/n,(j+1)*f.long/n),y=Math.max(ground(...g.at(0,-2.5)),ground(...g.at(g.long,-2.5)))+.3;wall([g.at(0,.35),g.at(g.long,.35),g.at(g.long,-.35),g.at(0,-.35)],y-7,y);battle([g.at(g.long,.35),g.at(0,.35)],y-.05,{thick:.7,breast:.5,high:.55,merlon:1.1,gap:.75})}}}

  /* ---- The lower building: windows, battlements and turrets on the measured walls ---- */
  k.using(story(['Lower building','Niederer Bau'],['Wing beside the main building, with battlements like it and rooms for the queen mother and the household.','Flügel neben dem Hauptbau, mit Zinnen wie dieser und Räumen für die Königinmutter und den Hofstaat.']),()=>{
    const win={n:2,w:.55,h:1.9,gap:.12,kind:'rect',over:false,frame:['#cdb98a',.16]},east=face([75.5,2],[78,-9.9]),north=face([78,-9.9],[55.8,-14.5]),south=face([49.4,-3.9],[75.5,2]),west=face([40,-19.9],[31,.7]),inner=face([37.9,3.1],[43,-8.8]),gable=face([47.9,-19.5],[40.2,-20.6])
    dress(east,[[-2.2,[2.3,6.1,9.9],win],[-6.4,[2.3,4.6,7.4,9.9],win],[-12.4,[2.6,6.1,9.6],{n:1,w:.95,h:2.6,kind:'pointed',ink:'#b8b2a2'}],[2.6,[4.5,7.6],{...win,n:1,w:.7,h:1.4}]])
    dress(north,[[-3.2,[5.2,10.4,16.6,20],win],[-7.6,[5.2,10.4],win]]);dress(south.part(0,south.long,.12),[[-3.4,[3,7.5,12,16.5,21,24.5],win]]);dress(west,[[3.4,[3.4,7.2,11,14.8,18.8],win],[-.6,[3.4,7.2,11,14.8,18.8],{...win,n:1,w:.8,h:1.1}]]);dress(inner,[[3.6,[2.4,5.4,8.4,11],win]])
    dress(gable.part(0,gable.long,.13),[[2.6,[3.9],{...win,n:3,w:.6,h:2.3}],[-1.6,[3.9],win],[8.6,[3.9],{...win,n:1,w:.6,h:1.3}]])
    for(const [f,y,a,b] of [[north,.4,.4,21],[south,.4,2,26],[west,7,.4,22],[inner,7,1,12]]){battle([f.at(b,.12),f.at(a,.12)],y,{breast:.5,high:.6,merlon:.8,gap:.55,thick:.4});loose('#cdb98a',PLAIN,()=>ledge(f,a,b,y-.3,.22,.14))}
    // The stepped gable with turrets and the wooden balcony.
    m.steps(east,.4,9.2,{ink:TILE});m.steps(gable,7.2,12.2,{ink:TILE});dress(east.part(0,east.long,.13),[[2.6,[4.5,7.6],{...win,n:1,w:.7,h:1.4}],[6,[6.1],{...win,n:1,w:.6,h:1}]])
    for(const u of [0,east.long])m.turret(...east.at(u,-.2),1.05,[-3.4,-1.2,2.8,7],{n:8,ink:YELLOW,turn:10,crenel:false,openings:[60,90,120].map(a=>[a,.4,'slit',.3,1.1,.3])})
    loose('#a98452',PLAIN,()=>{block(east,3.4,8.8,-2.9,-2.6,1.7);for(const u of [3.7,6.1,8.5])for(let j=0;j<3;j++)block(east,u-.14,u+.14,-4+j*.4,-3.6+j*.4,.5+j*.5);for(const u of [3.5,6.1,8.7])k.box(east.frame(u,1.55),.18,.18,-2.6,.4);block(east,3.4,8.8,-1.75,-1.6,1.68,1.5);for(let u=3.6;u<8.8;u+=.35)k.box(east.frame(u,1.6),.06,.06,-2.6,-1.7)})
    k.using({ink:SLATE,kind:PLAIN},()=>{const p=(u,o,y)=>{const [x,z]=east.at(u,o);return [x,y,z]};k.quad(p(3,2.2,.3),p(9.2,2.2,.3),p(8.6,0,1.7),p(3.6,0,1.7));k.tri(p(3,0,.3),p(3,2.2,.3),p(3.6,0,1.7),[[0,0],[2,0],[0,1]]);k.tri(p(9.2,2.2,.3),p(9.2,0,.3),p(8.6,0,1.7),[[0,0],[2,0],[2,1]])})
    // Dormers and chimneys on the red roofs.
    const ridge=face([51.6,-9.6],[76.7,-3.9]);for(const u of [4,9.5,15,20.5])for(const s of [-1,1])m.dormer(...ridge.at(u,s*2.9),ridge.turn+(s>0?90:-90),4.4,{w:1.2,h:1.1,ink:'#8d8b84',deep:2});for(const [u,o] of [[6,1.3],[13,-1.3],[19,1.3]]){const g=frame(...ridge.at(u,o),ridge.turn);k.box(g,2,1,6,10.2);loose(TILE,TILES,()=>k.roof(g,2.2,1.2,10.2,.45,{over:.12}))}
    // The two round towers get their crowns.
    for(const [x,z,y] of [[53.8,-14.2,12.4],[37.2,5.1,14.3]]){m.crown(x,z,2.02,y,{out:.35,drop:1.1,breast:.75,high:.8,merlon:1,gap:.7,ink:YELLOW,cope:TILE});for(const a of [20,60,110])for(const h of [y-4,y-8.5]){const b=a*Math.PI/180,c=[x+Math.sin(b)*2.04,z-Math.cos(b)*2.04],t=face([c[0]+Math.cos(b)*.5,c[1]+Math.sin(b)*.5],[c[0]-Math.cos(b)*.5,c[1]-Math.sin(b)*.5]);if(a!==60||h<y-5)dress(t,[[h,[.5],{n:1,w:.5,h:1.3,over:false}]])}}
  })
}
export const castle=surveyed({
  id:'hohenschwangau',name:['Hohenschwangau Castle','Schloss Hohenschwangau'],place:['Germany','Deutschland'],spot:[10.73606,47.55557],zero:859,survey:110,
  look:{wall:[YELLOW,PLASTER],trim:'#d9c58f',windows:{kind:'rect',wide:1,high:1.4,every:3.8,story:3.4},parts:[[0,3,{skip:true}],[3,-14,{windows:null}],[60,-8,{windows:null,dormers:null,chimneys:false,finial:0}],[53.8,-14.2,{windows:null}]]},
  more,clear:(x,z)=>Math.hypot(x+21,z+12)<13||Math.hypot(x-3,z+14)<7,
  about:['Plan and heights come from the official 3D survey of today. The main building, its towers and the gate wing are drawn by hand after photographs from all sides, with their windows and balconies in their real places, to about a metre. The lower building keeps its measured walls and roofs with hand-set windows, some of them estimated. The inside is not shown.','Grundriss und Höhen stammen aus der amtlichen 3D-Vermessung von heute. Hauptbau, Türme und Torflügel sind von Hand nach Fotografien von allen Seiten gezeichnet, Fenster und Balkone stehen auf etwa einen Meter genau an ihrem Platz. Der Niedere Bau behält seine vermessenen Mauern und Dächer, seine Fenster sind von Hand gesetzt, einige davon geschätzt. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The yellow castle of 1837 above the Alpsee, still owned by the house of Wittelsbach through a foundation.','Das gelbe Schloss von 1837 über dem Alpsee, über eine Stiftung bis heute im Besitz des Hauses Wittelsbach.']]],
  table:[12,-1,75,150],home:[[26,30,-2],250,9.5,190],
  sights:[[['South side','Südseite'],[24,6,-2],150,20,150],[['Alpsee and mountains','Alpsee und Berge'],[0,24,0],52,12,190,null,[120,42]],[['From the village','Vom Dorf'],[20,4,0],125,10,190],[['Garden front','Gartenseite'],[0,10,3],168,8,62],[['Lower building','Niederer Bau'],[56,4,-7],50,24,80],[['Gate wing','Torflügel'],[-9,5,-12],285,6,45],[['From above','Von oben'],[22,0,-4],180,58,150]],
  story:[['The castle of Schwanstein is recorded from the 12th century. The knights of Schwangau held it until the 16th century; the Napoleonic wars left a ruin. In 1832 Crown Prince Maximilian bought it on a walk through the mountains.','Die Burg Schwanstein ist seit dem 12. Jahrhundert bezeugt. Bis ins 16. Jahrhundert gehörte sie den Rittern von Schwangau, die napoleonischen Kriege ließen eine Ruine zurück. 1832 erwarb sie Kronprinz Maximilian.'],
    ['He had it rebuilt from 1833 to 1837, and gave the work not to an architect but to Domenico Quaglio, a painter of buildings and stage sets. Maximilian’s son Ludwig II spent his summers here among the pictures of the swan knight, and later watched Neuschwanstein rise from here.','Er ließ sie von 1833 bis 1837 neu aufbauen und betraute damit keinen Baumeister, sondern Domenico Quaglio, einen Maler von Architektur und Bühnenbildern. Maximilians Sohn Ludwig II. verbrachte hier seine Sommer unter Bildern des Schwanenritters und sah später von hier aus Neuschwanstein wachsen.']],
  sources:[['Hohenschwangau Castle','https://www.hohenschwangau.de/schloss-hohenschwangau']]
})
