import {surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,DARK,EARTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,within} from './kit.js'

// The official 3D model has only a block with a few roofs here, so the whole castle is drawn by hand: outlines after the aerial picture,
// heights after the surface model, fronts after photographs. The court lies at 31.6, the main house stands on the rock over the Danube.
const WALL='#d3c6aa',TRIM='#c4b798',RED='#b0664d',COPPER='#76a591',LEAD='#7d938b',WHITE='#ebe6da',TUFF='#cfc09a',GREY='#a59c88',ROCK='#b3a88f',INK='#a83a34',YARD=31.6
const steps=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)

function more(k,ground,p,data){
  const m=carpenter(k,{stone:WALL,trim:TRIM,roof:RED,dark:'#4a4138',shutter:[INK,WHITE],bar:'#6c4039'}),{pane,loose,block,arch,finial,balustrade,figure,cupola,sheds,quoins}=m,u=(o,draw)=>k.using(o,draw)
  const red=carpenter(k,{stone:WALL,trim:TRIM,roof:RED,bar:'#a8322e'})
  const item=(name,text,draw)=>u({item:{name,text}},draw)
  const deep=f=>Math.max(Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.3))))-1.5,f.n[1]<.2&&f.at(0)[0]>-6&&f.at(0)[1]<-4?22:0)
  /** A wall from the ground up to y1. */
  const wall=(f,y1,ops=[],{ink=WALL,kind=PLASTER,y0=deep(f),foot}={})=>{u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops));if(foot)loose(ROCK,RUBBLE,()=>block(f,0,f.long,y0,foot,.12,-.1,.35))}
  const row=(f,us,y,w,h,o)=>us.flatMap(c=>Array.isArray(c)?pane(f,c[0],y,w,h,{...o,...c[1]}):pane(f,c,y,w,h,o)),shut=c=>[c,{shut:true}]
  /** Faces of a roof, each seen from above. */
  const slopes=(list,ink=RED,kind=TILES)=>u({ink,kind},()=>{for(const q of list){const [a,b,c]=q,n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),r=n<0?[...q].reverse():q;r.length===4?k.quad(...r):k.polygon(r)}})
  const P=([x,z],y)=>[x,y,z]
  const eaves=(f,y,{a=0,b=f.long,out=.42}={})=>loose(TRIM,PLAIN,()=>{block(f,a,b,y-.42,y-.14,out*.55);block(f,a,b,y-.14,y+.04,out)})
  const string=(f,y,a=0,b=f.long)=>loose(TRIM,PLAIN,()=>block(f,a,b,y,y+.2,.12))
  const stack=(x,z,turn,y0,y1,l=1.2,w=.8)=>{const g=frame(x,z,turn);u({ink:'#b3a188',kind:PLASTER},()=>k.box(g,l,w,y0,y1-.45));loose(TRIM,PLAIN,()=>{k.box(g,l+.24,w+.24,y1-.55,y1-.35);k.box(g,l*.7,w*.7,y1-.35,y1-.12);k.box(g,l+.2,w+.2,y1-.12,y1)})}
  /** A dormer with a pointed hat of copper. */
  const hatted=(f,c,o,y,{w=1.15,h=1.5,hat=COPPER}={})=>{const q=f.part(c-w/2,c+w/2,-o);loose('#51483d',PLAIN,()=>{block(q,0,w,y-.3,y+h,0,-1.9)});loose('#363e45',GLASS,()=>k.quad(...[[.2,y+.2],[w-.2,y+.2],[w-.2,y+h-.15],[.2,y+h-.15]].map(([a,b])=>spot(q,a,.02,b))));loose(TRIM,PLAIN,()=>{block(q,w/2-.03,w/2+.03,y+.2,y+h-.15,.05);block(q,.2,w-.2,y+h*.58,y+h*.58+.05,.05)})
    loose(hat,PLAIN,()=>{const R=(r,b)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,o2])=>spot(q,w/2+a,-w/2+o2,b)),l=[[w*.68,y+h],[w*.4,y+h+.42],[.13,y+h+1.05],[.01,y+h+1.5]].map(([r,b])=>R(r,b));for(let i=1;i<4;i++)for(let j=0;j<4;j++){const a=l[i-1],b=l[i],n=(j+1)%4;k.quad(a[n],a[j],b[j],b[n]);k.quad(a[j],a[n],b[n],b[j])}})}
  /** A gable with scrolls: c its middle, h half its width, from y to top; shape: [part of h, part of the height]. */
  const BIG=[[1,0],[1,.2],[.93,.23],[.8,.27],[.73,.34],[.7,.42],[.7,.58],[.62,.6],[.52,.64],[.46,.7],[.44,.76],[.44,.87],[.5,.885],[.5,.91],[.36,.94],[.2,.985],[0,1]],SMALL=[[1,0],[1,.1],[.86,.16],[.78,.28],[.74,.36],[.6,.42],[.52,.55],[.5,.72],[.56,.74],[.54,.8],[.36,.88],[.2,.97],[0,1]]
  const scroll=(f,c,h,y,top,ops,{shape=BIG,ink=WALL,thick=.5,low=y,bands=[.2,.58,.87],pins=[[1,.2],[.64,.6]],crest=true}={})=>{
    const H=top-y,right=shape.map(([a,b])=>[c+h*a,y+H*b]),left=shape.slice(0,-1).reverse().map(([a,b])=>[c-h*a,y+H*b]),edge=[...right,...left],ring=low<y?[[c-h,low],[c+h,low],...edge]:edge
    u({ink,kind:PLASTER},()=>{front(k,f,ring,ops);const g=F(f.at(f.long,-thick),f.at(0,-thick));front(k,g,edge.map(([a,b])=>[f.long-a,b]).reverse())})
    loose(TRIM,PLAIN,()=>{for(let i=1;i<edge.length;i++)k.beam(spot(f,edge[i-1][0],-thick/2,edge[i-1][1]),spot(f,edge[i][0],-thick/2,edge[i][1]),thick+.3,.18);const wide=t=>{let r=0;for(const [a,b] of shape)if(b<=t+.001)r=a;return r*h};for(const b of bands)block(f,c-wide(b)-.12,c+wide(b)+.12,y+H*b-.12,y+H*b+.12,.24)})
    for(const [a,b] of pins)for(const s of [-1,1]){const [x,z]=f.at(c+s*h*a*.95,-thick/2);loose(TRIM,PLAIN,()=>{k.box(frame(x,z,f.turn),.4,.4,y+H*b,y+H*b+.35);k.cone(x,z,.17,.03,y+H*b+.35,y+H*b+1.7,5)})}
    if(crest){const [x,z]=f.at(c,-thick/2);loose(TRIM,PLAIN,()=>{k.cone(x,z,.3,.18,top,top+.3,8);k.cone(x,z,.1,.3,top+.3,top+.6,8);k.cone(x,z,.3,.05,top+.6,top+1.05,8)})}
  }
  // Outlines, as seen from outside each front runs from left to right.
  const N=[34.9,-63.7],W1=[27.5,-54.5],W2=[21.5,-45],W3=[17,-34.6],W4=[15,-29],W5=[11.4,-19.7],W6=[5.5,-16.4],W7=[0,-8.4],E1=[38.8,-60.5],E2=[46.3,-51.6],E3=[48.8,-47.4],E4=[42.9,-37.8],E5=[36.7,-22.7]
  const B0=[-12,-3.4],NG=F(N,W1),NW1=F(W1,W2),NW2=F(W2,W3),OR=F(W3,W4),NW3=F(W4,W5),B1=F(W5,W6),B2=F(W6,W7),SEW=F(E5,E4),SG=F(E4,E3),EC=F(E3,E2),EG=F(E2,E1),EN=F(E1,N)
  data.around.trees=data.around.trees.filter(([x,z])=>!within([[22,-66],[52,-62],[62,-20],[24,20],[-50,26],[-50,8],[-8,-10]],x,z))

  rock()
  item(['Main house over the Danube','Hauptbau über der Donau'],['The high house on the end of the rock with its three scrolled gables. It was rebuilt after the great fire of 1893, which badly damaged the upper parts of the castle.','Das hohe Haus an der Spitze des Felsens mit seinen drei Schweifgiebeln. Nach dem großen Brand von 1893, der die oberen Teile des Schlosses schwer beschädigte, wurde es wieder aufgebaut.'],main)
  item(['Link and river terrace','Verbindungsbau und Donauterrasse'],['The long house between the main house and the keep, with a round tower and a terrace on tall arches over the river.','Das lange Haus zwischen Hauptbau und Bergfried, mit Rundturm und einer Terrasse auf hohen Bögen über dem Fluss.'],link)
  item(['Keep','Bergfried'],['The square keep goes back to the castle of about 1200. On it stands an octagon in Gothic Revival style with a stone spire; the clocks have red and golden faces.','Der viereckige Bergfried geht auf die Burg der Zeit um 1200 zurück. Auf ihm steht ein neugotisches Achteck mit steinernem Helm; die Uhren haben rote und goldene Zifferblätter.'],keep)
  item(['West wing','Westflügel'],['The wing towards the town church, white where the two towers stand beside the gate.','Der Flügel zur Stadtkirche, weiß an den beiden Türmen neben dem Tor.'],west)
  item(['South house and court tower','Südhaus und Hofturm'],['Between keep and court: a gabled house, the stair tower with its red cap and the tower of the court with a dome of copper.','Zwischen Bergfried und Hof: ein Giebelhaus, der Treppenturm mit roter Haube und der Hofturm mit Kupferkuppel.'],south)
  item(['Portuguese Gallery','Portugiesische Galerie'],['The wing on the slope towards the town, completed in 1902. Its flat roof is a terrace.','Der Flügel am Hang zur Stadt, 1902 vollendet. Sein flaches Dach ist eine Terrasse.'],gallery)
  item(['Arch to the museum','Bogen zum Museum'],['A passage over a wide arch joins the castle and the museum.','Ein Gang über einem weiten Bogen verbindet Schloss und Museum.'],archway)
  item(['Church of St John','Kirche St. Johann'],['The town church under the castle, with an onion dome on its tower.','Die Stadtkirche unter dem Schloss, mit einer Zwiebelhaube auf dem Turm.'],church)
  court();town()

  function main(){
    const e=48.4
    // Towards the river: the gable at the corner, then the long front in two parts.
    wall(NG,e,[...row(NG,[4,7.2],44,1.15,2.1),...row(NG,[4,7.2],38.9,1.25,2.5),...row(NG,[4.1,7.1],36.1,1.1,1,{bars:[2,2]})]);eaves(NG,e,{out:.3})
    scroll(NG,5.7,5.7,e,60,[...row(NG,[3.9,7.5],51.6,.85,1.3),...row(NG,[5.7],54.6,.85,1.3)])
    loose(TRIM,PLAIN,()=>{for(const [f,L] of [[NG,NG.long],[EG,EG.long],[SG,SG.long]]){for(let i=0;i<=7;i++)block(f,Math.max(0,L*i/7-.09),Math.min(L,L*i/7+.09),e,e+2.2,.1);for(let i=0;i<7;i++)arch(f,L*(i+.5)/7,e+1.5,e+1.5,L/14-.14,.1,.08,6)}})
    wall(NW1,e,[...row(NW1,[1.3,shut(4.2),shut(9.7)],44,1.1,2.1),...row(NW1,[1.3,4.2,9.7],38.7,1.1,2.4),...row(NW1,[1.1],36,.6,1,{bars:null}),[NW1.at(6.9),36,'segment',2,.95,.35,'pane']]);eaves(NW1,e)
    wall(NW2,e,[...row(NW2,[shut(2.6),shut(6.5),shut(9.9)],44,1.1,2.1),...row(NW2,[2.6,6.5,9.8],38.7,1.15,2.5),...row(NW2,[2.6,6.4],35.4,1.1,1.1,{bars:[2,2]})]);eaves(NW2,e)
    balcony(NW2,9.8,38.4,2.9)
    // The bay with its own gable.
    const q=OR.part(-.2,OR.long+.2,.75),L=q.long,g=q.part(0,L),sides=[F(q.at(0,-1),q.at(0)),F(q.at(L),q.at(L,-1))]
    wall(g,48.6,[...pane(g,L/2,44,1.1,2.1,{shut:true,n:2,gap:.12}),...pane(g,L/2,38.9,1.15,2.5),...pane(g,L/2,46.6,.9,.01+1.3,{n:2,gap:.12})],{y0:36.4});for(const s of sides)wall(s,48.6,[],{y0:36.4});string(g,46.2);string(g,43.2);eaves(g,48.6,{out:.3})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++){const c=L*(i+.5)/5;block(g,c-L/10,c-L/10+.22,35.2,36.5,.06,-.8,-.5);arch(g,c,36.2,36.2,.42,.16,.06,6)}block(g,0,L,36.35,36.6,.1)});wall(OR,48,[...row(OR,[2.8],33.6,.8,1.2,{bars:[2,2]})])
    scroll(g,L/2,L/2,48.6,54.8,pane(g,L/2,49.4,.9,1.5,{n:2,gap:.12,shut:true}),{shape:SMALL,bands:[.1,.72],pins:[[1,.1]]})
    wall(NW3,e,[...row(NW3,[1],44,.7,2),...row(NW3,[shut(4.9)],44,1.1,2.1,{n:1}),...row(NW3,[8.3],44.2,.6,1.6,{bars:null}),...row(NW3,[4.9],38.8,1.15,2.5),...row(NW3,[5.1],35.4,.8,1,{bars:null})]);eaves(NW3,e)
    // Towards the valley in the east, with a second gable and a balcony beside the corner.
    wall(EN,e,[...row(EN,[2.7],44.2,1,2),...row(EN,[2.7],39.4,1,2.3),...row(EN,[2.6],36.2,.8,1)]);eaves(EN,e);balcony(EN,2.7,43.9,2.6)
    wall(EG,e,[...row(EG,[2.3,5.8,9.3],44,1.1,2.1),...row(EG,[shut(4.4),shut(7.4)],39,1.1,2.4,{n:2,gap:.12}),...row(EG,[1.6,10.2],39,1,2.2),...row(EG,[3,5.8,8.6],35.6,.9,1.1,{bars:[2,2]})]);eaves(EG,e,{out:.3})
    scroll(EG,EG.long/2,EG.long/2,e,59.6,[...row(EG,[4,7.6],51.4,.85,1.3),...row(EG,[5.8],54.4,.8,1.2)])
    {const [x,z]=EG.at(EG.long/2,-.25);loose(TRIM,PLAIN,()=>{k.cone(x,z,.55,.5,59.5,60.3,8);for(let i=0;i<6;i++){const a=i*1.047;k.cone(x+Math.sin(a)*.38,z+Math.cos(a)*.38,.07,.07,60.3,61.5,5)}k.cone(x,z,.6,.6,61.5,61.7,8);k.cone(x,z,.55,.08,61.7,62.4,8)})}
    wall(EC,e,[...row(EC,[2.4],44,1.05,2.1),...row(EC,[2.4],39.4,1.05,2.3),...row(EC,[2.4],35.4,1,1.8)]);eaves(EC,e)
    // The gable towards the town.
    wall(SG,e,[...row(SG,[3.2,8.2],44,1.15,2.1),...row(SG,[3.2,8.2],39,1.2,2.5),...[2.6,7.3].flatMap(c=>m.lights(SG,c,34.2,{n:2,w:.5,h:2.4,gap:.14,kind:'pointed',over:false,bars:[1,3,'#6c4039']}))],{foot:30});eaves(SG,e,{out:.3})
    scroll(SG,SG.long/2,SG.long/2,e,60,[...row(SG,[3.8,7.5],51.6,.85,1.3),...row(SG,[SG.long/2],54.6,.85,1.3)])
    wall(SEW,e,[...row(SEW,[4.6,8,12.3,15.2].map(shut),44,1.05,2.1),...row(SEW,[8,12.3,15.2],39,1.1,2.4),...pane(SEW,4.6,38.2,1.1,3.2),...[11.9,15.2].flatMap(c=>red.pane(SEW,c,33.6,1.7,3,{kind:'round',bars:[3,3]}))]);eaves(SEW,e)
    wall(F([31.3,-24.9],E5),e,[...row(F([31.3,-24.9],E5),[2.8],44,1.05,2.1),...row(F([31.3,-24.9],E5),[2.8],39.4,1.05,2.3)],{y0:30});eaves(F([31.3,-24.9],E5),e)
    wall(F([28.6,-31],[31.3,-24.9]),e,[],{y0:30});wall(F([25.4,-24.2],[28.6,-31]),e,[],{y0:30})
    // Roofs around the flat one of copper.
    const T1=[34,-52,59],T2=[41,-47.5,59],T3=[33.5,-34,59],T4=[25.5,-39.5,59],v=q=>[q[0],q[2],q[1]],E=c=>P(c,e+.02),G1=P(NG.at(5.7),58.6),G2=P(EG.at(EG.long/2),58.6),G3=P(SG.at(SG.long/2),58.6),I1=[36.8,58.8,-52.8],I2=[39,58.8,-51.4],I3=[41.2,58.8,-47.8],R0=[22.8,56,-33],R5=[33.9,58,-28.6],V=[27.4,53,-30.5]
    slopes([[E(W1),E(W2),v(T4),v(T1)],[E(W2),E(W3),v(T4)],[E(W3),E(W4),R0],[E(W3),R0,v(T4)],[v(T4),v(T3),V,R0],[E(E4),E(E5),R5,v(T3)],[E(E4),v(T3),v(T2)],[E(E5),E([31.3,-24.9]),R5],[E([31.3,-24.9]),E([28.6,-31]),v(T3),R5],[E(W1),G1,I1,v(T1)],[E(N),E(E1),I1,G1],[E(E1),I2,G2],[E(E1),I1,I2],[E(E2),G2,I2],[E(E2),E(E3),I3,I2],[E(E3),G3,I3],[E(E4),v(T2),I3,G3],[V,v(T3),E([28.6,-31])],[V,E([28.6,-31]),E([25.4,-24.2])]])
    slopes([[v(T1),v(T2),v(T3),v(T4)]],LEAD,PLAIN);slopes([[v(T1),I1,I2,I3,v(T2)]],LEAD,PLAIN)
    loose(LEAD,PLAIN,()=>{for(let i=1;i<9;i++){const t=i/9,a=T4.map((c,j)=>c+(T3[j]-c)*t),b=T1.map((c,j)=>c+(T2[j]-c)*t);k.beam([a[0],59.05,a[1]],[b[0],59.05,b[1]],.07,.08)}})
    for(const c of [1.6,4.2,7,9.8])hatted(NW1,c,1.35,50.3);for(const c of [2.2,6.2,10])hatted(NW2,c,1.35,50.3);hatted(NW3,5,1.3,50);for(const c of [4.6,7.6,11.7,14.4])hatted(SEW,c,1.3,50.4)
    sheds(NW1,e,59,7.2,[[1.2,54.6],[4.6,54.6],[8,54.6]]);sheds(NW2,e,59,8,[[2,54.8],[6,54.8]]);sheds(SEW,e,59,6.6,[[6,54.8],[9.4,54.8],[13,54.8]])
    for(const [x,z,h] of [[27.4,-41.6,62.4],[25.4,-37.6,62.2],[33.6,-35.4,61.6],[37.4,-40.8,61.8],[36.6,-48.6,61.2],[39.6,-46,61.4],[42.6,-57.8,60.4]])stack(x,z,150,55,h,1.6,.9)
    loose('#6d6a62',IRON,()=>k.cone(31,-44,.1,.04,59,74,6))
    // The bell turret where the three gables meet.
    const [x,z]=[37.6,-51.5],ring=arc(x,z,1.15,22.5,382.5,8);u({ink:'#4d5a55',kind:PLAIN},()=>{k.solid(arc(x,z,1.35,22.5,382.5,8),56,60.3);k.solid(ring,64.2,64.6)});loose('#4d5a55',PLAIN,()=>{for(const [a,b] of ring)k.cone(a,b,.13,.13,60.3,64.3,5);k.cone(x,z,1.5,1.5,60.2,60.45,8);k.cone(x,z,1.35,1.35,61.2,61.35,8);k.cone(x,z,.9,.9,64.4,64.6,8)});cupola(x,z,[[1.75,64.5],[1.1,65.4],[.45,67.4],[.06,69.6]],{ink:COPPER,kind:PLAIN});finial(x,69.4,z,1.6);loose('#7d6a3a',IRON,()=>k.cone(x,z,.5,.28,61.6,62.7,9))
    {const [a,b]=NG.at(-.1,.35);loose(GREY,PLAIN,()=>k.cone(a,b,.55,.75,34.5,39.4,9));figure(a,39.4,b,2.3,{ink:GREY,turn:320})}
    loose(TRIM,PLAIN,()=>{for(const c of [2.6,5.6]){block(NG,c-.55,c+.55,40.4,41.5,.12);block(NG,c-.35,c+.35,41.5,41.8,.09);block(NG,c-.3,c+.3,40.6,41.3,.2)}})
    
  }
  /** The rock under the river side, steep from the foot of the walls down to the meadow: each line [corner, its height there]. */
  function rock(){
    const line=[[[47.6,-46.6],30],[E2,31],[[42.5,-56.4],32.5],[E1,33.5],[N,34.6],[[31.2,-59.1],34.8],[W1,34.4],[W2,33.8],[[19,-39.6],33.2],[W3,32.6],[W4,31.4],[[13,-24],30],[W5,28],[W6,26.5],[[1.6,-18],25.4],[[-2.4,-11.6],24.6],[[-6.3,-7.6],24.4],[[-9,-4.4],25],[B0,25]],pts=[]
    for(let i=0;i<line.length;i++){const [a,y]=line[i],[b,y2]=line[Math.min(i+1,line.length-1)],n=i===line.length-1?1:Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.15));for(let j=0;j<n;j++){const t=j/n;pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,y+(y2-y)*t])}}
    const n=pts.length,noise=(i,j)=>(Math.sin(i*12.9+j*78.2)*43758.5%1+1)%1,out=[-1.2,.5,1.4,2.2,2.9,3.7,4.6,5.8,7.2,9],rows=out.map((o,j)=>pts.map(([x,z,y],i)=>{const a=pts[Math.max(0,i-2)],b=pts[Math.min(n-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[-(b[1]-a[1])/l,(b[0]-a[0])/l],q=o+(j>1?(noise(i,j)-.5)*1.1:0),X=x+d[0]*q,Z=z+d[1]*q,g=ground(X,Z),t=[0,0,.1,.26,.42,.57,.72,.86,.98,1.03][j];return [X,j<2?y-(j?.5:0)+noise(i,j)*.5:y+(Math.min(g,y)-y)*t-(j===9?.6:0)+(j<8?(noise(i,j+9)-.5)*1.1:0),Z]}))
    for(let j=1;j<rows.length;j++)for(let i=1;i<n;i++){const a=rows[j-1][i-1],b=rows[j-1][i],c=rows[j][i],d=rows[j][i-1],v=Math.sin(i*.55+j*.9)+Math.sin(i*.23-j*.6+2)*1.2+(noise(i,j+3)-.5)*.9,w=noise(i+7,j),green=v>(j>7?-1.4:i<11?-.5:.55);u(green?{ink:['#59673f','#667347','#4d5a38'][Math.floor(w*3)],kind:LEAVES}:{ink:['#b9ad95','#a99d88','#c4b9a2'][Math.floor(w*3)],kind:EARTH},()=>{k.polygon([a,c,b]);k.polygon([a,d,c])})}
  }
  function balcony(f,c,y,w,o=1.15){loose(TRIM,PLAIN,()=>{block(f,c-w/2,c+w/2,y-.25,y,o);for(const s of [-1,1])block(f,c+s*w*.36-.14,c+s*w*.36+.14,y-1.1,y-.25,o*.85,-.1,.1)});const q=f.part(c-w/2,c+w/2,o-.12);balustrade(q,0,w,y,{h:.95,every:3,step:.34});for(const s of [0,w]){const g=s?F(q.at(w),q.at(w,-o)):F(q.at(0,-o),q.at(0));balustrade(g,0,g.long,y,{h:.95,every:3,step:.34})}}

  function link(){
    const e=46.4
    wall(B1,e,[...row(B1,[1.3],42.4,.5,1.6,{bars:null}),...row(B1,[3.6,shut(5.4)],42.2,1,2),...row(B1,[1.9,5.1],37.2,1.1,2.4),...row(B1,[5.1],32.4,.9,1.9)]);eaves(B1,e)
    wall(B2,e,[...row(B2,[3.6,6.6],43,1,1.7,{shut:true,n:2,gap:.12}),...row(B2,[1],42.4,1,1.9),...row(B2,[9],42.4,.9,1.9)]);eaves(B2,e)
    // The terrace on its two tall arches.
    const a=[1.8,-17.8],b=[-2.2,-11],T=F(a,b),S=F(W6,a),L=T.long,o=[]
    for(const c of [2,5.6])o.push(...pane(T,c,38.3,1.2,2.5),[T.at(c),30,'round',2.3,6.6,1.6,'dark'],[T.at(c),22.5,'round',2.2,3.4,1.2,'dark']);wall(T,42,o,{kind:ASHLAR,ink:'#cdbfa1'});wall(S,42,row(S,[1.9],38.3,1.1,2.4),{kind:ASHLAR,ink:'#cdbfa1'});wall(F(b,W7),42,[],{kind:ASHLAR,ink:'#cdbfa1'})
    loose(TRIM,PLAIN,()=>{for(const c of [2,5.6]){arch(T,c,34,35.45,1.2,.26,.1,12);block(T,c-1.1,c+1.1,31.2,31.4,-.3,-.45);for(let i=-3;i<=3;i++)block(T,c+i*.33-.05,c+i*.33+.05,30.1,31.2,-.33,-.42)}});for(const f of [T,S]){string(f,37.4);string(f,41);loose(TRIM,PLAIN,()=>block(f,-.2,f.long+.2,41.85,42.1,.3))}lattice(T,0,L,42.1);lattice(S,0,S.long,42.1)
    slopes([[P(a,42.02),P(b,42.02),P(W7,42.02),P(W6,42.02)]],GREY,PAVING)
    // The round tower beside it.
    const x=-3.6,z=-8,R=2.35,flats=[[300,1.3],[340,1.3],[250,1.3]],w=[];for(const [t,l] of [[300,[44.6,40.4,35.6,31]],[340,[44.6,38]],[250,[44.6,41,33]]])for(const y of l)w.push([side(x,z,R,t,1.3).at(.65),y,'rect',.6,y>44?1.4:1,.35,'pane'])
    u({ink:WALL,kind:PLASTER},()=>k.solid(drum(x,z,R,flats,36),ground(x-2,z)-6,47,{openings:w}));loose(TRIM,PLAIN,()=>{for(const [r,y] of [[2.5,43.9],[2.6,46.7],[2.8,46.95]])k.cone(x,z,r,r,y,y+.22,32)});u({ink:RED,kind:TILES},()=>{k.cone(x,z,2.95,1.7,47.1,48.9,28);k.cone(x,z,1.7,.05,48.9,52.4,28)});finial(x,52.3,z,1.1)
    // Towards the court.
    const C1=F([10.7,-5.3],[17.5,-11.4]),C2=F([17.5,-11.4],[21.4,-14.5]),C3=F([21.4,-14.5],[25.4,-24.2]),q=[]
    for(const [c,n] of [[1.1,2],[4.5,3],[8,3]])q.push(...red.pane(C1,c,43.6,n===3?.62:.6,1.5,{n,gap:.12,bars:[1,2]}));for(const c of [1.9,7.4])q.push(...red.pane(C1,c,38.6,2.6,2.6,{kind:'segment',bars:[4,3]}));for(const c of [2.8,6.2])q.push(...m.door(C1,c,YARD+.1,1.2,2.4,'round'));for(const c of [1,4.6,8.2])q.push(...red.pane(C1,c,34.6,.8,1.5))
    wall(C1,e,q,{y0:29});eaves(C1,e);string(C1,42.8);string(C1,38);wall(C2,e,[...red.pane(C2,1.4,43.6,.62,1.5,{n:2,gap:.12,bars:[1,2]}),...red.pane(C2,3.9,43.4,.9,1.7),...red.pane(C2,2.6,38.6,1.1,2.4)],{y0:29});eaves(C2,e);string(C2,42.8)
    const c3=[];for(const c of [2.4,6.4]){c3.push(...red.pane(C3,c,44,1,1.9),...red.pane(C3,c,39,1,2.2),...red.pane(C3,c,34.6,1,1.9))}wall(C3,48.2,c3,{y0:29});eaves(C3,48.2)
    const r1=[17.6,53.4,-18.4],r0=[20.3,54.2,-21.4],R0=[22.8,56,-33],r2=[8.4,52,-6.2],K=[2,51.2,-2.6],E=(c,y=e+.02)=>P(c,y),h=48.22
    slopes([[E(W5),E(W6),r2,r1],[E(W6),E(W7),K,r2],[E([21.4,-14.5]),E([17.5,-11.4]),r1],[E([17.5,-11.4]),E([10.7,-5.3]),r2,r1],[E(W4,48.42),E(W5,48.42),r1,r0],[E(W4,48.42),r0,R0],[E([25.4,-24.2],h),E([21.4,-14.5],h),r1,r0],[E([25.4,-24.2],h),r0,R0,[27.4,53,-30.5]]])
    // The wall between the two roofs.
    u({ink:'#c0ae90',kind:PLASTER},()=>{const f=F(W5,[21.4,-14.5]),L=f.long,mid=6.4;for(const [g,s] of [[F([21.4,-14.5],W5),1],[f,0]])front(k,g,[[0,45],[L,45],[L,48.7],[s?L-mid:mid,54.3],[0,48.7]],[],s?0:.3);k.beam(P(W5,48.8),spot(f,mid,.15,54.4),.5,.2);k.beam(spot(f,mid,.15,54.4),spot(f,L,.15,48.8),.5,.2)})
    sheds(C1,e,52.4,6.4,[[2,49],[5.4,49]]);sheds(B1,e,53,6.6,[[1.6,49.4],[4.6,49.4]]);hatted(C3,3.2,1.2,49.8);hatted(C3,7.4,1.2,49.8)
    for(const [x,z,y,t] of [[17.2,-17.6,56.6,120],[11.6,-9.6,54.6,40],[5.4,-4.6,54,40],[20.6,-24,57,150]])stack(x,z,t,49,y,1,.7)
    // The stair tower in the corner of the court.
    const s=[27,-25.4],D=arc(...s,2.1,22.5,382.5,8),d=[];D.forEach((c,i)=>{const f=F(D[(i+1)%8],c);if(f.n[1]>.2)for(const y of [35.4,40.4,45.2,48.7])d.push([f.at(f.long/2),y,y>48?'round':'rect',.6,1.35,.3,'pane'])});u({ink:WALL,kind:PLASTER},()=>k.solid(D,29,51,{openings:d}));loose(TRIM,PLAIN,()=>{for(const y of [43.6,48.1,50.7])k.cone(...s,2.35,2.35,y,y+.28,8)});cupola(...s,[[2.6,50.95],[1.75,52.2],[1.05,53.8],[.75,55],[.06,57.6]],{ink:COPPER,kind:PLAIN});finial(s[0],57.5,s[1],1.2)
  }
  /** A breastwork with a woven pattern of stone. */
  function lattice(f,a,b,y,h=1){const n=Math.max(1,Math.round((b-a)/2.6)),e=(b-a)/n;loose(TRIM,PLAIN,()=>{block(f,a,b,y,y+.14,.1,-.22);block(f,a-.04,b+.04,y+h-.14,y+h,.16,-.28);for(let i=0;i<=n;i++)block(f,Math.max(a,a+i*e-.24),Math.min(b,a+i*e+.24),y,y+h+.05,.14,-.26);for(let i=0;i<n;i++){const o=a+i*e+.3,m=Math.max(2,Math.round((e-.6)/.55)),s=(e-.6)/m;for(let j=0;j<m;j++)for(const d of [0,1])k.beam(spot(f,o+j*s,-.06,y+(d?h-.16:.14)),spot(f,o+(j+1)*s,-.06,y+(d?.14:h-.16)),.12,.11)}})}

  function keep(){
    const K=[[-4.2,10.8],[4,8.8],[1.5,1.2],[-6.4,3.6]],c=[-1.3,6.1],R=3.7,o=[]
    for(let i=0;i<4;i++){const f=F(K[i],K[(i+1)%4]),L=f.long,w=[...pane(f,L/2,49.4,.5,1.2,{n:3,gap:.2,bars:[1,2]})];if(i!==2)w.push(...pane(f,L/2,52.8,.42,.8,{n:4,gap:.24,bars:null}));wall(f,58.8,w,{y0:38});loose(TRIM,PLAIN,()=>{block(f,-.3,L+.3,58.4,58.7,.35);block(f,-.6,L+.6,58.7,59.05,.7);for(let j=0;j<9;j++)block(f,L*(j+.5)/9-.12,L*(j+.5)/9+.12,58,58.5,.6,-.1,.1)});quoins(f,0,42,58,{w:.8,h:.55,out:.04});quoins(f,L,42,58,{w:.8,h:.55,out:.04})
      rails(f.part(-.5,L+.5,.55),59.05);dial(f,L/2,55.9,1.45)}
    slopes([K.map(q=>P(q,58.9))],GREY,PAVING)
    const O=arc(...c,R,14,374,8),sides=O.map((a,i)=>F(O[(i+1)%8],a));sides.forEach((f,i)=>{const h=f.long/2;o.push([f.at(h),59.3,i%2?'round':'pointed',1.05,3.4,.5,'pane'],[f.at(h),65,'pointed',.62,1.8,.4,'dark'])})
    u({ink:'#c2b69d',kind:ASHLAR},()=>k.solid(O,58,69,{openings:o}));loose('#c2b69d',PLAIN,()=>{k.cone(...c,R+.22,R+.22,64.1,64.4,8);for(const f of sides){const h=f.long/2;arch(f,h,59.3,62.2,.55,.16,.08,8);k.beam(spot(f,h-1.15,.1,67),spot(f,h,.1,69.6),.35,.2);k.beam(spot(f,h,.1,69.6),spot(f,h+1.15,.1,67),.35,.2);k.polygon([[h-1.1,67],[h+1.1,67],[h,69.5]].map(([a,y])=>spot(f,a,.02,y)));arch(f,h,65,66.2,.42,.12,.06,8)}
      for(const [x,z] of O){k.cone(x,z,.3,.3,64.4,69.1,6);k.cone(x,z,.36,.06,69.1,70.4,6)}})
    u({ink:'#b3a88f',kind:ASHLAR},()=>k.cone(...c,3.3,.32,68.9,77.6,8));loose('#a79c84',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;k.beam([c[0]+Math.sin(a)*3.3,68.9,c[1]-Math.cos(a)*3.3],[c[0]+Math.sin(a)*.3,77.6,c[1]-Math.cos(a)*.3],.16,.14)}k.cone(...c,.5,.5,77.4,77.7,8)});loose(COPPER,PLAIN,()=>k.cone(...c,.36,.05,77.6,79.8,8));loose('#8a6f38',IRON,()=>{k.cone(...c,.08,.34,79.6,80,8);k.cone(...c,.34,.08,80,80.4,8);k.cone(...c,.04,.03,80.4,82.4,5);k.beam([c[0]-.7,81.6,c[1]],[c[0]+.8,81.6,c[1]],.1,.3)})
  }
  function rails(f,y,h=1.05){loose('#4c4a45',IRON,()=>{const L=f.long,n=Math.round(L/.32);k.beam(spot(f,0,0,y+h),spot(f,L,0,y+h),.09,.09);k.beam(spot(f,0,0,y+.15),spot(f,L,0,y+.15),.06,.06);for(let i=0;i<=n;i++)k.beam(spot(f,L*i/n,0,y),spot(f,L*i/n,0,y+h),.045,.045);for(let i=0;i<n;i+=2)k.beam(spot(f,L*i/n,0,y+.2),spot(f,L*(i+1)/n,0,y+h-.1),.04,.04)})}
  function dial(f,c,y,r){const q=(t,s,o)=>spot(f,c+Math.sin(t)*r*s,o,y+Math.cos(t)*r*s);loose('#8e3029',PLAIN,()=>block(f,c-r*1.12,c+r*1.12,y-r*1.3,y+r*1.3,.06));loose('#d3a63f',PLAIN,()=>{for(let i=0;i<24;i++)k.beam(q(i*.2618,1,.09),q(i*.2618+.2618,1,.09),.12,.05);for(let i=0;i<12;i++)k.beam(q(i*.5236,.72,.1),q(i*.5236,.92,.1),.13,.05);for(let i=0;i<8;i++)k.beam(q(i*.785,.12,.09),q(i*.785,.5,.09),.09,.04);k.beam(q(.9,0,.13),q(.9,.6,.13),.12,.05);k.beam(q(5.1,0,.13),q(5.1,.85,.13),.09,.05)})}

  function west(){
    const e=43.2,A=[-5,-4.8],B=[-12,-3.4],C=[-23.5,.5],D=[-32,11.6],G=F(A,B),Nn=F(B,C),Ww=F(C,D),s0=[-20,20.4],s1=[-5.4,16.1],S=F(s0,s1),g=[]
    wall(F(W7,A),45,row(F(W7,A),[4.2],41,.8,1.6))
    // The gable towards the river and the front beside it.
    for(const y of [39.4,35])g.push(...row(G,[1.2,3.4,5.8],y,1.1,2.3));g.push([G.at(4.6),29,'segment',3.6,2.2,.6,'pane']);wall(G,e,g);loose(TRIM,PLAIN,()=>{arch(G,4.6,30.6,30.6,1.86,.2,.08,12,20,160);for(const a of [-.9,0,.9])block(G,4.6+a-.05,4.6+a+.05,29,31,-.4,-.55)})
    const L=G.long,edge=[[L,e],[L,e+.7],[L-1.2,e+1.6],[L-1.4,e+2.6],[L/2+1,e+5.4],[L/2+.6,e+6.6],[L/2-.6,e+6.6],[L/2-1,e+5.4],[1.4,e+2.6],[1.2,e+1.6],[0,e+.7],[0,e]],w2=[2.7,4.4].flatMap(c=>{const r=pane(G,c,e+.8,.85,1.7,{kind:'round',bars:[2,3]});loose(TRIM,PLAIN,()=>arch(G,c,e+.8,e+2.1,.45,.16,.06,8));return r})
    u({ink:WALL,kind:PLASTER},()=>{front(k,G,edge,w2);front(k,F(G.at(L,-.5),G.at(0,-.5)),edge.map(([a,y])=>[L-a,y]).reverse())});loose(TRIM,PLAIN,()=>{for(let i=1;i<edge.length;i++)k.beam(spot(G,edge[i-1][0],-.25,edge[i-1][1]),spot(G,edge[i][0],-.25,edge[i][1]),.75,.2);for(const c of [1.2,L/2,L-1.2]){const y=c===L/2?e+6.6:e+1.6,[x,z]=G.at(c,-.25);k.box(frame(x,z,G.turn),.5,.5,y,y+.6);k.cone(x,z,.25,.05,y+.6,y+1.2,5)}for(const c of [1.9,3.55,5.2])block(G,c-.1,c+.1,e+.3,e+3.4,.08);block(G,0,L,e-.1,e+.12,.14)})
    slopes([[spot(G,0,-.5,e+.6),spot(G,L/2,-.5,e+6),spot(G,L/2,-9,e+6.2),spot(G,0,-4,e+3)],[spot(G,L,-.5,e+.6),spot(G,L/2,-.5,e+6),spot(G,L/2,-9,e+6.2),spot(G,L,-4,e+3)]])
    const n=[];for(const y of [39.4,35])n.push(...row(Nn,steps(.4,12,4),y,1.1,2.3));n.push(...row(Nn,[4.6,7.6],30.8,.95,1.4));wall(Nn,e,n);eaves(Nn,e);const w=[];for(const y of [39.4,35])w.push(...row(Ww,[2,5.4,8.8,12],y,1.15,2.3));w.push(...row(Ww,[1.4,4,6.6],30.8,.8,1.3),...row(Ww,[12],30.2,1.15,2.2),...row(Ww,[6.6,12],27,.95,1.6));wall(Ww,e,w);eaves(Ww,e);loose(WALL,PLASTER,()=>{block(Ww,3.4,4.3,34.4,40.6,.7);block(Ww,3.5,4.2,33.8,34.4,.45)})
    // The town side with nine windows in a row, and the loggia.
    const t=steps(.4,19,8),o=[...row(S,t.filter(c=>c<14.4),39.2,1.15,2.3),...row(S,t.filter(c=>c<13.6),34.6,1.15,2.3)];o.push([S.at(3.6),27.6,'round',4.2,4.2,1,'wall'],...row(S,[8.4,11.6],30.4,.9,1.3));wall(S,e,o);eaves(S,e);loose(WALL,PLASTER,()=>{for(const c of [6.3,9.9]){block(S,c-.6,c+.6,deep(S),31.4,.35,-.1,1.1)}});loose(TRIM,PLAIN,()=>arch(S,3.6,30,29.7,2.1,.2,.08,12))
    const T0=[-3.2,15.6],Y=F(s1,[4.2,14.2]),U0=[-2.7,21.4],U1=[4.9,19.4],U2=[3.4,14.4],TT=F(U0,U1),lt=TT.long;wall(Y,e,[...row(Y,[1.2,6.2,8.6],39.2,1.1,2.3),...red.pane(Y,3.7,38.1,1.2,3.4)]);eaves(Y,e)
    const tt=[[TT.at(2.9),33,'segment',4,3.2,1.8,'dark'],...pane(TT,6.4,33.4,.7,1.6,{n:2,gap:.12}),...pane(TT,4,28.6,.8,1.5,{n:2,gap:.12,shut:true}),...row(TT,[1.6],28.4,.7,1.1),...row(TT,[2.2,5.6],23.6,.9,1.5)];wall(TT,37.6,tt);wall(F(T0,U0),37.6,row(F(T0,U0),[3],33.4,.9,1.7));wall(F(U1,U2),37.6);for(const f of [TT,F(T0,U0),F(U1,U2)]){string(f,32);loose(TRIM,PLAIN,()=>block(f,-.2,f.long+.2,37.4,37.7,.3));lattice(f,0,f.long,37.7)}loose(TRIM,PLAIN,()=>{arch(TT,2.9,33.2,34.9,2,.25,.1,12,18,162)});balustrade(TT,1,4.8,33,{h:1,out:-.4,every:4});slopes([[T0,U0,U1,U2].map(q=>P(q,37.62))],'#6f6a63',PAVING)
    // Roofs.
    const R1=[-6.4,52.8,8],R2=[-20.6,53.6,10.8],R3=[-24.4,53.6,14.2],E=c=>P(c,e+.02),sw=[-33.6,17.6],s=[-26,21.6];slopes([[E(A),E(B),R2,R1],[E(B),E(C),R2],[E(C),E(D),R3,R2],[E(D),E(sw),R3],[E(sw),E(s),R3],[E(s),E(s0),R3],[E(s0),E(s1),R1,R2],[E(s0),R2,R3],[E(s1),E([4.2,14.2]),[4,48.4,8.8],[-4.2,48.4,10.8]],[E(s1),[-4.2,48.4,10.8],[-6.4,50,5],R1],[E(A),R1,[-6.4,51,3.6],[2,51.2,-2.6]],[E(A),P(W7,46.42),[2,51.2,-2.6]]])
    const list=steps(1,14.6,5);for(const c of [...list])hatted(S,c,1.6,45,{w:1,h:1.05,hat:'#8b4a38'});for(const c of [2.6,6,9.4])hatted(Nn,c,1.7,45,{w:1,h:1.05,hat:'#8b4a38'});for(const c of [4,8,11.6])hatted(Ww,c,1.7,45.2,{w:1,h:1.05,hat:'#8b4a38'});sheds(S,e,53.4,10.4,[[3,48.6],[8,49.2],[13,48.6]]);sheds(Nn,e,53,11,[[2,48.4],[6,48.4],[9.6,48.4]])
    for(const [x,z,y,q] of [[-9,7,56.4,60],[-14.4,8.6,56.6,75],[-19.6,10.4,56,75],[-24.6,12,56.2,40],[-27.6,15,55.4,40],[-29.4,16.8,53,40]])stack(x,z,q,48,y,1.1,.75);loose('#6d6a62',IRON,()=>k.cone(-22,12,.1,.04,53,70,6))
    {const f=Ww.part(12.9,14,0);u({ink:'#a5916f',kind:RUBBLE},()=>block(f,0,1.05,deep(Ww),50.4,.75))}
    // The two white towers and the wall between them.
    const pol=[-34.2,17],Q=arc(...pol,2.9,22.5,382.5,8),a=[];Q.forEach((c,i)=>{const f=F(Q[(i+1)%8],c);if(f.n[0]*.5+-f.n[1]*.2<.35&&!(f.n[0]>.6))for(const y of [39.4,35.2,31])a.push([f.at(f.long/2),y,'rect',.85,y>38?2.1:1.7,.35,'pane'])});u({ink:WALL,kind:PLASTER},()=>k.solid(Q,12,e,{openings:a}));loose(TRIM,PLAIN,()=>k.cone(...pol,3.15,3.2,e-.3,e+.05,8));u({ink:RED,kind:TILES},()=>k.cone(...pol,3.45,.05,e+.05,49,8));finial(pol[0],48.9,pol[1],.9)
    const M=F([-34.6,19.8],[-25.6,23]),mw=[...row(M,[1.7,8],39.4,1.05,2.1),...red.pane(M,5,38.2,1.3,3.3),...row(M,[1.7,7.6],35,1,1.9),[M.at(5),24,'round',2.6,4.4,1,'door']];wall(M,e,mw,{ink:WHITE});eaves(M,e);balcony(M,5,38,6.6,1);const rt=[-22.8,21.7],r=3.15,fl=[[215,1.6],[180,1.6],[145,1.6]],rw=[];for(const [t2] of fl){const f=side(...rt,r,t2,1.6);for(const y of [39.4,35.2,31.8,28.4])rw.push(...(y>31?pane(f,.8,y,.9,y>38?2.1:1.7):pane(f,.8,y,.9,1.1)))}
    u({ink:WHITE,kind:PLASTER},()=>k.solid(drum(...rt,r,fl,36),17,e,{openings:rw}));loose('#d9d3c4',PLAIN,()=>{k.cone(...rt,3.4,3.45,e-.3,e+.05,32);k.cone(...rt,3.3,3.22,30.4,30.7,32)});u({ink:RED,kind:TILES},()=>k.cone(...rt,3.65,.05,e+.05,49.2,28));finial(rt[0],49.1,rt[1],.9)
    slopes([[P(M.at(0),e),P(M.at(M.long),e),R3,P(sw,e+.4)]])
    // The covered steps down to the town.
    u({ink:WALL,kind:PLASTER},()=>k.solid([[-3.1,20.6],[-.9,20.3],[2.5,33.2],[.3,33.8]],14,23.6));{const f=F([-3.1,20.6],[.3,33.8]),h=F([2.5,33.2],[-.9,20.3]);slopes([[spot(f,0,.35,23.4),spot(f,f.long,.35,23.4),[1.4,25,33.6],[-2,25.4,20.3]],[spot(h,0,.35,23.4),spot(h,h.long,.35,23.4),[-2,25.4,20.3],[1.4,25,33.6]]])}
  }
  function south(){
    const e=44.4,a=[4.2,17],b=[15.3,13.8],S=F(a,b),L=S.long,o=[]
    o.push(...row(S,[2.6,8.9],39.6,1.1,2.2),...row(S,[2.6,8.9],35,1.05,2),...m.round(S,2.6,30.4,1.1,1.8),...m.round(S,8.9,30.4,1.1,1.8),...row(S,[2.8,7],25.6,1,1.9),[S.at(5.9),36.4,'round',.9,1.7,.35,'wall'],[S.at(5),40.6,'ring',.6,.6,.3,'wall'],[S.at(6.8),40.6,'ring',.6,.6,.3,'wall'])
    wall(S,e,o,{foot:21});eaves(S,e);scroll(S,7.2,3.6,e,51.4,[...m.round(S,5.9,45.6,1.1,1.8),...m.round(S,8.5,45.6,1.1,1.8)],{shape:SMALL,bands:[.1,.42,.72],pins:[[1,.1],[.56,.42]]});loose(TRIM,PLAIN,()=>m.oval(S,7.2,49.2,.35,.35))
    wall(F([3.4,14.4],a),e);const X=F(b,[14.6,6]),H=F([14.6,6],[13.2,2.7]);wall(X,e+1.6);wall(H,46.4);const Z=F([13.2,2.7],[10.7,-5.3])
    // Over the passage of the court two wide windows and dormers of stone.
    const z=[];for(const c of [2.4,6])z.push(...red.pane(Z,c,38.6,1.7,2.7,{kind:'segment',bars:[3,3]}));z.push([Z.at(4.2),YARD+.02,'round',5.6,4.9,4.5,'dark']);wall(Z,46.4,z,{y0:29});string(Z,38);string(Z,43);loose(GREY,PLAIN,()=>{for(let i=0;i<=16;i++){const t=i/16*Math.PI,q=spot(Z,4.2+Math.cos(t)*2.95,.08,YARD+2.1+Math.sin(t)*2.95);k.beam([q[0],q[1]-.2,q[2]],[q[0],q[1]+.2,q[2]],.36,.3)}})
    for(const c of [2.4,6]){const f=Z.part(c-.95,c+.95,.05);u({ink:WALL,kind:PLASTER},()=>k.solid([f.at(0),f.at(1.9),f.at(1.9,-2.4),f.at(0,-2.4)],43.2,47,{openings:red.pane(f,.95,43.8,1.15,2.3,{kind:'segment'})}));u({ink:WALL,kind:PLASTER},()=>front(k,f,[[0,47],[1.9,47],[.95,48.6]],[]));slopes([[spot(f,0,.1,46.95),spot(f,.95,.1,48.6),spot(f,.95,-3,48.6),spot(f,0,-3,46.95)],[spot(f,1.9,.1,46.95),spot(f,.95,.1,48.6),spot(f,.95,-3,48.6),spot(f,1.9,-3,46.95)]],GREY,PLAIN)}
    // Roofs with the flat part of copper beside the keep.
    const f0=[2,51.2,-2.6],f1=[8.4,51.2,-6.2],f2=[9.6,51.2,6],f3=[4.2,51.2,7.6],E=(c,y=e+.02)=>P(c,y);slopes([[f0,f1,f2,f3]],LEAD,PLAIN);slopes([[E([10.7,-5.3],46.42),E([13.2,2.7],46.42),f2,f1],[E([13.2,2.7],46.42),E([14.6,6],46.2),f2],[E([14.6,6],46.2),E(b),f2],[E(a),E(b),f2,f3],[E(a),E([3.4,14.4]),f3]]);loose(LEAD,PLAIN,()=>{for(let i=1;i<6;i++){const t=i/6,q=(a,b)=>a.map((c,j)=>c+(b[j]-c)*t);const [p,r]=[q(f0,f1),q(f3,f2)];k.beam([p[0],51.25,p[2]],[r[0],51.25,r[2]],.07,.08)}})
    {const y=e+5.4,p1=spot(S,7.2,-.4,y),p2=spot(S,7.2,-7,y);slopes([[spot(S,3.7,-.4,e+.4),p1,p2,spot(S,3.7,-.8,e+.6)],[spot(S,10.7,-.4,e+.4),p1,p2,spot(S,10.7,-.8,e+.6)]])}
    // The square stair tower with a red cap.
    const q=[S.at(10.7,1.6),S.at(14.3,1.6),S.at(14.3,-2),S.at(10.7,-2)],w=[];for(let i=0;i<4;i++){const f=F(q[i],q[(i+1)%4]);if(i<2)w.push(...pane(f,1.8,43.2,.9,1.6),...pane(f,1.8,38.8,.42,1,{n:3,gap:.16,bars:null}),...pane(f,1.8,34.6,.42,1.3,{n:2,gap:.16,kind:'round',bars:null}),...pane(f,1.8,29.6,.45,1.1,{n:2,gap:.16,bars:null}),...pane(f,1.8,24.6,.45,1.1,{n:2,gap:.16,bars:null}))}
    u({ink:WALL,kind:PLASTER},()=>k.solid(q,12,46.6,{openings:w}));u({ink:'#c0ad88',kind:ASHLAR},()=>{for(let i=0;i<2;i++)block(F(q[i],q[i+1]),0,3.6,12,23,.1,-.1,.4)});const c=[(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2];for(let i=0;i<4;i++){const f=F(q[i],q[(i+1)%4]);eaves(f,46.6,{a:-.3,b:3.9,out:.3});string(f,41.8);string(f,33.4)}
    slopes([0,1,2,3].flatMap(i=>{const f=F(q[i],q[(i+1)%4]),t=[[-.4,.4,46.6],[4,.4,46.6],[2.9,-.7,48],[.7,-.7,48]].map(([a,o,y])=>spot(f,a,o,y));return [t,[t[3],t[2],[c[0],51,c[1]]]]}));finial(c[0],50.9,c[1],1)
    wall(F(q[1],[22.4,16.8]),37.9)
    // A low annex with a rounded end over the gallery.
    const an=[[16.2,6.2],[20.2,5.6],[21.8,9.6],[22.8,13],[22.5,15],[21.2,16.3],[19.4,16.2],[17,12.6]],ao=[];for(let i=0;i<7;i++){const f=F(an[(i+1)%8],an[i]);if(f.n[0]>.3&&f.long>2.5)ao.push(...red.pane(f,f.long/2,38.8,.9,1.8))}u({ink:WALL,kind:PLASTER},()=>k.solid(an,11,41.6,{openings:ao,top:['#6f6a63',PAVING]}));loose(TRIM,PLAIN,()=>k.band(an,0,k.lengthOf(an),-.1,.25,41.4,41.8))
    // The tower of the court with a rider under a hood of copper.
    const t=[17.2,3.4],O=arc(...t,2.35,22.5,382.5,8),d=[];O.forEach((c,i)=>{const f=F(O[(i+1)%8],c);if(f.n[0]>-.2&&f.n[1]<.8){d.push([f.at(f.long/2),44.6,'rect',.8,1.6,.3,'pane']);if(f.n[0]>.5&&Math.abs(f.n[1])<.5)rider(f);else if(f.n[1]<0)d.push([f.at(f.long/2),41.4,'rect',.45,.8,.3,'pane'])}})
    u({ink:WALL,kind:PLASTER},()=>k.solid(O,29,48.2,{openings:d}));loose(TRIM,PLAIN,()=>{for(const y of [37.4,43.2,47.9])k.cone(...t,2.6,2.6,y,y+.28,8)});cupola(...t,[[2.8,48.15],[2.6,49.3],[2.1,50.5],[1.2,51.4],[.3,51.9]],{n:16,turn:0,ink:COPPER,kind:PLAIN});finial(t[0],51.8,t[1],1.4)
  }
  function rider(f){const h=f.long/2;loose(GREY,PLAIN,()=>{block(f,h-.85,h+.85,39.4,39.65,.5);const s=(a,b,c,d,w)=>k.beam(spot(f,h+a,.3,b),spot(f,h+c,.3,d),w,w);s(-.6,40.5,.4,40.55,.5);for(const a of [-.6,-.4,.3,.5])s(a,40.4,a+.1,39.65,.14);s(.4,40.6,.75,41.1,.26);s(.7,41.1,1,40.9,.2);s(-.1,40.7,-.1,41.4,.34);s(-.1,41.4,-.1,41.7,.22);s(-.4,40.9,1,41.6,.07)});loose(COPPER,PLAIN,()=>arch(f,h,41.6,41.7,.95,.14,.7,8));const c=h;loose(TRIM,PLAIN,()=>{block(f,c-.9,c-.62,YARD,35,.2);block(f,c+.62,c+.9,YARD,35,.2);block(f,c-1,c+1,35,35.4,.3);arch(f,c,35.4,35.4,.6,.2,.14,8)});loose('#5e2f2b',PLAIN,()=>block(f,c-.6,c+.6,YARD,34.4,.04))}

  function gallery(){
    const a=[23.4,15.8],b=[56.2,-20.1],S=F(a,b),L=S.long,ax=steps(1.4,40.6,7),o=[]
    for(const c of ax)o.push(...red.pane(S,c,32.7,2,3.3,{kind:'round',bars:[3,3]}));for(const c of ax.slice(0,6))o.push(...red.pane(S,c,26.9,1.15,2.5,{bars:[2,3]}))
    const ring=[a,b,[48.7,-26.2],[46.9,-27.6],[44.4,-24.9],[38.8,-29.1],[36.8,-23],[38.4,-15.2],[37.2,-14.4],[20.2,4.6],[20.2,15.2]],top=37.9;wall(S,top,o,{foot:18.5});const end=[[20.2,15.2],[21.2,16.8],[22.6,16.6],a];for(let i=1;i<4;i++)wall(F(end[i-1],end[i]),top);for(const [p1,p2] of [[b,[48.7,-26.2]],[[48.7,-26.2],[46.9,-27.6]],[[46.9,-27.6],[44.4,-24.9]],[[44.4,-24.9],[38.8,-29.1]]])wall(F(p1,p2),top,[],{y0:20})
    slopes([[a,b,[48.7,-26.2],[44.4,-24.9]].map(q=>P(q,top)),[a,[44.4,-24.9],[38.8,-29.1],[37.2,-14.4]].map(q=>P(q,top)),[a,[37.2,-14.4],[20.2,4.6]].map(q=>P(q,top)),[a,[20.2,4.6],[20.2,15.2]].map(q=>P(q,top)),[[38.8,-29.1],[36.6,-22.8],[37.2,-14.4]].map(q=>P(q,top)),[[48.7,-26.2],[46.9,-27.6],[44.4,-24.9]].map(q=>P(q,top))],'#5d5f60',PAVING)
    // Pairs of pilasters between the windows, garlands over them, and the pierced breastwork.
    loose(TRIM,PLAIN,()=>{block(S,0,L,31.2,31.6,.3);block(S,0,L,31.6,31.8,.18);block(S,0,L,36.7,37,.22);block(S,0,L,37.5,37.9,.5);for(let i=0;i<=6;i++){const c=i?ax[i]-2.8:.5;for(const s of i?[-.42,.42]:[0]){block(S,c+s-.22,c+s+.22,31.8,36.4,.16);block(S,c+s-.3,c+s+.3,36.4,36.7,.22)}}for(const c of ax){arch(S,c,32.7,35,1.02,.22,.1,12);block(S,c-.22,c+.22,35.9,36.6,.24);block(S,c-1.3,c+1.3,32.2,32.5,.36);for(const s of [-1,1])block(S,c+s*.95-.12,c+s*.95+.12,31.8,32.2,.3)}for(const c of ax.slice(0,6)){block(S,c-.75,c+.75,29.6,29.85,.16);block(S,c-.2,c+.2,29.85,30.1,.14)}})
    loose('#c7ad72',PLAIN,()=>{for(const c of ax)for(const s of [-1,1])k.beam(spot(S,c+s*.5,.06,36.45),spot(S,c+s*1.35,.06,35.6),.34,.12)});lattice(S,0,L,37.9,1.05)
    // The side to the court with arches between pilasters.
    const C=F([37.2,-14.4],[20.2,4.6]),l=C.long,ar=steps(.4,l-.8,6),w=ar.map(c=>[C.at(c),YARD+.4,'round',1.9,3.8,.35,'wall']);wall(C,top,w,{y0:29,ink:'#cbb994'});loose(TRIM,PLAIN,()=>{for(const c of ar){arch(C,c,YARD+.4,34.85,.98,.2,.1,10)}for(let i=0;i<=6;i++){const c=.4+(l-1.2)*i/6;block(C,c-.25,c+.25,YARD,36.4,.16)}block(C,0,l,36.4,36.8,.25);block(C,0,l,37.5,37.9,.4)});lattice(C,0,l,37.9,1.05);wall(F([36.8,-23],[37.2,-14.4]),top,[],{y0:29});lattice(F([36.8,-23],[37.2,-14.4]),0,8.6,37.9,1.05)
  }
  function court(){
    u({ink:'#cfc3a6',kind:PAVING},()=>k.solid([[10.7,-5.3],[13.2,2.7],[20.2,4.6],[37.2,-14.4],[36.8,-23],[25.4,-24.2],[21.4,-14.5],[17.5,-11.4]],28,YARD))
    // Twisted columns with lanterns around the flower beds.
    for(const [x,z] of [[18.6,-3.4],[21.6,-6.6],[24.8,-9.8],[20.8,-1]]){loose(TRIM,PLAIN,()=>{k.box(frame(x,z,40),.8,.8,YARD,YARD+.4);k.cone(x,z,.27,.2,YARD+.4,YARD+3.4,9);for(let i=0;i<12;i++){const p=(j,s)=>{const a=j*.75+s;return [x+Math.sin(a)*.24,YARD+.45+j*.24,z+Math.cos(a)*.24]};for(const s of [0,2.09,4.19])k.beam(p(i,s),p(i+1,s),.09,.09)}k.box(frame(x,z,40),.6,.6,YARD+3.4,YARD+3.6)});loose('#56786c',IRON,()=>{k.cone(x,z,.12,.24,YARD+3.6,YARD+3.75,6);k.cone(x,z,.3,.06,YARD+4.3,YARD+4.6,6);k.cone(x,z,.05,.13,YARD+4.6,YARD+4.8,6)});loose('#d8dcd2',GLASS,()=>k.cone(x,z,.18,.22,YARD+3.75,YARD+4.3,6))}
    p.tree(33.5,-17.5,{y:YARD,h:13,ink:'#6d8a46'});for(const [x,z] of [[15.4,-6.2],[18.6,-8.8],[22.4,-11.6]])p.tree(x,z,{y:YARD-.2,h:1.5,kind:'bush',ink:'#5c7a3c'})
  }

  /** The museum with its stepped gables and the terraces of the Princes' Building, on the measured houses. */
  function town(){
    for(const [a,b] of [[[-59.4,21.5],[-63.6,22.3]],[[-64.2,22.4],[-68.4,23.2]],[[-69,23.3],[-73.1,24.1]],[[-61.5,36.6],[-56.7,35.7]],[[-66.3,37.5],[-61.4,36.6]],[[-71.1,38.4],[-66.2,37.5]]]){
      const f=F(a,b),L=f.long;u({ink:TUFF,kind:ASHLAR},()=>m.steps(f,30.5,34.8,{n:4,out:.2,thick:.6}));u({ink:TUFF},()=>m.dress(f.part(0,L,.2),[[31.1,[L/2],{n:2,w:.8,h:2,gap:.16,kind:'pointed',over:false}]]))
      slopes([[spot(f,.3,-.3,30.6),spot(f,L/2,-.3,34),spot(f,L/2,-5.6,34),spot(f,.3,-1,30.8)],[spot(f,L-.3,-.3,30.6),spot(f,L/2,-.3,34),spot(f,L/2,-5.6,34),spot(f,L-.3,-1,30.8)]])}
    const T=[[45.2,-8],[56.3,-20.1],[65.4,-11.8],[54.1,.2]],rim=(list,y)=>{for(let i=1;i<list.length;i++){const f=F(list[i],list[i-1]);loose(TRIM,PLAIN,()=>block(f,0,f.long,y-.35,y,.25));balustrade(f,0,f.long,y,{h:.9,every:3.4,step:.5,out:-.1})}}
    const o=[];for(const f of [F(T[0],T[3]),F(T[2],T[1])])for(const c of steps(.5,f.long-.5,3))o.push(...pane(f,c,30.4,.9,1.4));u({ink:WALL,kind:PLASTER},()=>k.solid(T,29,32.6,{openings:o,top:['#8a8880',PAVING]}));rim([T[2],T[3],T[0]],32.6);rim([[92.1,12.2],[87.1,16.9],[79.7,23.9],[54.1,.2]],29.7);rim([[83.4,4.1],[92.1,12.2]],29.7);rim([[79.7,23.9],[77.5,25.9],[70.6,16.8],[67.3,12.5]],25.9);rim([[81,-43.9],[73.3,-34.5],[62.8,-21.5]],25.8)
  }
  function archway(){
    const S=F([-47.6,21.6],[-36.2,19.6]),L=S.long,o=[[S.at(6),27.4,'pointed',6.4,6.6,3,'open']],up=[];for(const c of [1.5,4.9,7.2,10])up.push(...pane(S,c,35,.7,1.5,{bars:[2,3]}));up.push([S.at(6.05),35.2,'pointed',.8,1.9,.3,'pane'])
    const N2=F([-36.6,16.8],[-48,18.8]),back=[[N2.at(5.4),27.4,'pointed',6.4,6.6,.1,'open'],...steps(1,L-1,5).flatMap(c=>pane(N2,c,35,.7,1.5,{bars:[2,3]}))],y=37.4
    u({ink:TUFF,kind:ASHLAR},()=>{front(k,S,[[0,15],[L,15],[L,y],[0,y]],[...o,...up]);front(k,N2,[[0,15],[N2.long,15],[N2.long,y],[0,y]],back);slopes([[P(S.at(0),y),P(S.at(L),y),P(N2.at(0),y),P(N2.at(N2.long),y)]],'#5a5f63',PLAIN)})
    loose(TRIM,PLAIN,()=>{for(const [f,c] of [[S,6],[N2,5.4]]){block(f,0,f.long,34.4,34.7,.2);block(f,0,f.long,y-.2,y+.05,.25);const w=6.4,a=w/2,h=6.6,sp=27.4+h-w*.86;for(const s of [-1,1])for(let i=0;i<9;i++){const p=j=>{const t=j/9*Math.PI/3;return spot(f,c+s*(-a+w*1.05*Math.cos(t)),.08,sp+w*1.0*Math.sin(t)*.99)};k.beam(p(i),p(i+1),.6,.3)}}})
    for(const c of [6.05]){u({ink:TUFF,kind:ASHLAR},()=>m.steps(S,y,40.6,{n:4,mid:c,half:1.9,thick:.5}))}
    // Bays on consoles, the round tower with its slate spire and the small gabled turret beside it.
    for(const c of [1.4,10]){const f=S.part(c-.8,c+.8,.7);u({ink:TUFF,kind:ASHLAR},()=>k.solid([f.at(0),f.at(1.6),f.at(1.6,-.9),f.at(0,-.9)],34.6,38,{openings:[[f.at(.8),35.2,'pointed',.6,1.7,.25,'pane']]}));loose(TRIM,PLAIN,()=>{block(f,-.08,1.68,34.4,34.7,.08,-.8);block(f,.2,1.4,33.3,34.4,-.05,-.8,-.6)});loose('#565c61',PLAIN,()=>{const a=[spot(f,-.15,.15,38),spot(f,1.75,.15,38),spot(f,1.75,-.9,38),spot(f,-.15,-.9,38)],t=spot(f,.8,-.6,39);for(const [q,r] of [[0,1],[1,2],[3,0]]){k.polygon([a[q],a[r],t]);k.polygon([a[r],a[q],t])}})}
    const [x,z]=[-46.4,20.6],r=1.7,b=arc(x,z,2.6,22.5,382.5,8);u({ink:TUFF,kind:ASHLAR},()=>{k.solid(b,14,38.2);k.solid(arc(x,z,r,0,360,20),38,46.6,{openings:[180,60,300].map(t=>[t,42,'slit',.3,1.3,.3,'dark']).filter(()=>false)});const c=arc(x,z,2.15,22.5,382.5,8);k.solid(c,46.6,48.8,{openings:c.map((q,i)=>F(c[(i+1)%8],q)).map(f=>[f.at(f.long/2),47.4,'rect',.7,.75,.3,'dark'])});k.cone(x,z,1.7,2.2,45.6,46.7,16)})
    loose(TRIM,PLAIN,()=>{k.cone(x,z,2.35,2.35,47,47.2,8);k.cone(x,z,2.4,2.4,48.7,48.95,8);k.cone(x,z,2.85,2.85,33,33.3,8);k.cone(x,z,2.85,2.85,38.1,38.35,8);for(let i=0;i<8;i++){const f=side(x,z,1.72,i*45+22,.8);arch(f,.4,45.2,45.9,.28,.12,.3,6)}});u({ink:'#5a6268',kind:PLAIN},()=>{k.cone(x,z,2.45,1.55,48.95,50,8);k.cone(x,z,1.55,.06,50,57.4,8)});finial(x,57.2,z,1.4)
    for(const t of [180,90,270,0]){const f=side(x,z,2.45,t,1.7);u({ink:TUFF,kind:ASHLAR},()=>{k.solid([f.at(0),f.at(1.7),f.at(1.7,-1.2),f.at(0,-1.2)],38.2,40.4,{openings:[[f.at(.85),38.6,'pointed',.75,1.6,.2,'pane']]});front(k,f,[[0,40.4],[1.7,40.4],[.85,42.2]])});slopes([[spot(f,-.1,.15,40.3),spot(f,.85,.15,42.25),spot(f,.85,-1.3,42.25),spot(f,-.1,-1.3,40.3)],[spot(f,1.8,.15,40.3),spot(f,.85,.15,42.25),spot(f,.85,-1.3,42.25),spot(f,1.8,-1.3,40.3)]],'#5a6268',PLAIN)}
    // The low hall under the arch, open to both sides, and the terrace house over the slope.
    const low=S.part(1.4,10.6,1.6),q=[1.6,4.6,7.6].map(c=>[low.at(c),21.4,'segment',2,3.9,.7,'pane']);u({ink:TUFF,kind:ASHLAR},()=>k.solid([low.at(0),low.at(9.2),low.at(9.2,-4.6),low.at(0,-4.6)],15,27,{openings:q}));loose(TRIM,PLAIN,()=>{block(low,-.1,9.3,26.6,26.9,.25);for(const c of [.2,3.1,6.1,9])block(low,c-.35,c+.35,20,26.6,.35)});k.using({ink:TUFF,kind:ASHLAR},()=>k.parapet([low.at(0,-.1),low.at(9.2,-.1)],26.9,{closed:false,thick:.3,breast:.55,high:.25,merlon:1.4,gap:.4,loops:false}))
    const H=[[-47.4,13.4],[-39,10.8],[-36.8,16.7],[-45.2,19.6]],h=F(H[1],H[0]),ho=[2.6,6.1].map(c=>[h.at(c),18.4,'round',2.2,3.6,1.2,'dark']);ho.push(...row(h,[1.4,3.1,5.7,7.4],23.4,.8,1.3));u({ink:TUFF,kind:ASHLAR},()=>k.solid(H,8,26,{openings:ho,top:[GREY,PAVING]}));string(h,22.6);loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++){const f=F(H[(i+1)%4],H[i]);block(f,-.2,f.long+.2,25.8,26.1,.3)}});for(const i of [0,1,3])lattice(F(H[(i+1)%4],H[i]),0,F(H[(i+1)%4],H[i]).long,26.1,.9)
  }
  function church(){
    const c=[-35,54.3],Y='#e3c56a',list=[[-39.3,51.4],[-33.1,49.5],[-30.7,57.2],[-37,59]]
    for(let i=0;i<4;i++){const a=list[(i+1)%4],b=list[i],f=F(a,b),L=f.long,y=52.8;loose(WHITE,PLASTER,()=>block(f,0,L,14,37.2,.1));loose('#f0ead9',PLASTER,()=>block(f,0,L,37.4,y,.1));loose(Y,PLAIN,()=>{for(const s of [.1,L-1.4])block(f,s,s+1.3,38,51.4,.28)});loose('#ddd2b4',PLAIN,()=>{block(f,-.25,L+.25,37,37.5,.4);for(const s of [.1,L-1.4])block(f,s-.12,s+1.42,51.4,51.9,.42);block(f,-.3,L+.3,y-.4,y,.5);arch(f,L/2,39.6,42.6,.95,.3,.24,10)})
      loose('#3b3a36',DARK,()=>{k.polygon(Array.from({length:12},(_,j)=>j<2?[j?1:-1,39.6]:[Math.cos((j-2)/9*Math.PI)*.95,42.6+Math.sin((j-2)/9*Math.PI)*.95]).map(([a,b])=>spot(f,L/2+a*.98,.13,b)));k.polygon(Array.from({length:10},(_,j)=>j<2?[j?.6:-.6,27]:[Math.cos((j-2)/7*Math.PI)*.6,29.3+Math.sin((j-2)/7*Math.PI)*.6]).map(([a,b])=>spot(f,L/2+a,.13,b)));for(let j=0;j<6;j++){const t=j*1.047;k.tri(spot(f,L/2,.13,46.4),spot(f,L/2+Math.cos(t)*.5,.13,46.4+Math.sin(t)*.5),spot(f,L/2+Math.cos(t+1.047)*.5,.13,46.4+Math.sin(t+1.047)*.5),[[0,0],[1,0],[0,1]])}})
      const o=(r,j)=>spot(f,L/2+Math.cos(j)*r,.2,49.6+Math.sin(j)*r);loose('#3d463c',PLAIN,()=>k.polygon(Array.from({length:20},(_,j)=>o(1.15,j*.31416))));loose('#cda94e',PLAIN,()=>{for(let j=0;j<20;j++)k.beam(o(1.2,j*.31416),o(1.2,j*.31416+.31416),.16,.12);for(let j=0;j<12;j++)k.beam(o(.85,j*.5236),o(1.05,j*.5236),.09,.08);k.beam(o(0,0),o(.8,1.1),.1,.1);k.beam(o(0,0),o(.55,2.9),.12,.1)})}
    cupola(...c,[[3.9,52.8],[4.6,54.2],[4.85,55.8],[4.4,57.8],[3.2,59.4],[1.7,60.8],[.75,62.4],[.2,65]],{n:16,turn:17,ink:'#64352d',kind:TILES});loose('#c9a24c',IRON,()=>{k.cone(...c,.12,.5,64.8,65.3,9);k.cone(...c,.5,.12,65.3,65.8,9);k.cone(...c,.05,.05,65.8,67.6,5);k.beam([c[0]-.5,67,c[1]],[c[0]+.5,67,c[1]],.09,.09)})
  }
}

export const castle=surveyed({
  id:'sigmaringen',name:['Sigmaringen Castle','Schloss Sigmaringen'],place:['Germany','Deutschland'],spot:[9.21611,48.08768],zero:572,survey:150,reach:150,office:'bw',
  look:{wall:['#e2d9c6',PLASTER],roof:['#a5523a',TILES],trim:'#c9bda2',windows:{wide:.95,high:1.5,every:3.6,story:3.1},eaves:.4,finial:0,chimneys:false,openings:(k,ground,data)=>{data[132].skip=true;return []},parts:[[-60,28,{wall:[TUFF,ASHLAR],windows:{wide:1.5,high:2.6,every:4.6,story:6,from:2.4}}],...[[-20,54],[-5,50],[3,47]].map(([x,z])=>[x,z,{wall:['#efe4c4',PLASTER],windows:{wide:1.5,high:4,every:4.6,story:20,from:4,kind:'round'}}]),[-35,54.3,{windows:null}],...[[66,-12.2],[75,21],[81,1],[84,21],[70,1],[63,-30]].map(([x,z])=>[x,z,{wall:[WALL,PLASTER],roof:['#5f6062',PAVING],windows:{wide:1,high:1.7,every:3.2,story:4.1}}]),[88,-28,{wall:[WALL,PLASTER]}]]},
  more,woods:[260,.4],home:[[2,30,-10],318,14,150],mini:{view:[[-6,30,-6],318,18,228],foot:0},
  about:['The whole castle, the rock on the river side, the arch to the museum and the church tower are drawn by hand after photographs of every side, because the official 3D survey has only a block here. Outlines follow the aerial picture and heights the surface model of today. The town, the museum and the Princes’ Building keep their measured walls; their windows are set by rule. Doors and windows in hidden corners of the court, small ornaments and the shape of the rock are estimated. The inside is not shown.','Das ganze Schloss, der Fels zum Fluss, der Bogen zum Museum und der Kirchturm sind von Hand nach Fotografien aller Seiten gezeichnet, weil die amtliche 3D-Vermessung hier nur einen Block enthält. Die Umrisse folgen dem Luftbild, die Höhen dem Oberflächenmodell von heute. Stadt, Museum und Prinzenbau behalten ihre gemessenen Wände; ihre Fenster sind nach Regel gesetzt. Türen und Fenster in verdeckten Winkeln des Hofs, kleiner Schmuck und die Form des Felsens sind geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The castle on its rock over the Danube as it was rebuilt after the fire of 1893, up to the Portuguese Gallery of 1902.','Das Schloss auf seinem Felsen über der Donau, wie es nach dem Brand von 1893 bis zur Portugiesischen Galerie von 1902 wieder aufgebaut wurde.']]],
  sights:[[['Danube side','Donauseite'],[8,34,-22],318,8,105],[['Main house and rock','Hauptbau und Fels'],[32,40,-48],348,4,72],[['Keep','Bergfried'],[-1.3,62,6.1],205,8,46],[['Courtyard','Schlosshof'],[17,39,-10],128,30,46],[['Portuguese Gallery','Portugiesische Galerie'],[36,36,-6],138,12,72],[['Town side','Stadtseite'],[-4,36,14],172,18,84],[['Arch to the museum','Bogen zum Museum'],[-41,33,20],186,10,40],[['Church of St John','Kirche St. Johann'],[-35,44,54],215,12,62]],
  story:[['The castle on the rock is first named in 1077 in the chronicle of Petershausen Abbey. Gate, main building and keep go back to the time about 1200. The counts of Werdenberg enlarged it at the end of the 15th century, and the counts of Hohenzollern-Sigmaringen made a palace of it: Hans Alberthal rebuilt it in 1627 to 1630, and about 1650 Michael Beer brought two older houses under one roof.','Die Burg auf dem Felsen wird 1077 in der Chronik des Klosters Petershausen zuerst genannt. Tor, Palas und Bergfried gehen auf die Zeit um 1200 zurück. Die Grafen von Werdenberg bauten sie Ende des 15. Jahrhunderts aus, und die Grafen von Hohenzollern-Sigmaringen machten ein Schloss daraus: Hans Alberthal baute es 1627 bis 1630 um, und um 1650 brachte Michael Beer zwei ältere Häuser unter ein Dach.'],
    ['From 1860 to 1880 Josef Laur altered parts in Gothic Revival style. In 1893 a great fire damaged the upper parts; Johannes de Pay and Emanuel von Seidl from Munich rebuilt them in a mixture of historic styles and ended in 1902 with the Portuguese Gallery. In September 1944 the National Socialists turned the princely family out and brought Marshal Pétain and the remains of the Vichy government here. On 22 April 1945 French troops entered the town.','Von 1860 bis 1880 baute Josef Laur Teile neugotisch um. 1893 beschädigte ein großer Brand die oberen Teile; Johannes de Pay und Emanuel von Seidl aus München bauten sie in einer Mischung historischer Stile wieder auf und schlossen 1902 mit der Portugiesischen Galerie ab. Im September 1944 vertrieben die Nationalsozialisten die Fürstenfamilie und brachten Marschall Pétain und die Reste der Vichy-Regierung hierher. Am 22. April 1945 rückten französische Truppen in die Stadt ein.']],
  sources:[['Hohenzollern Castle Sigmaringen: history','https://en.hohenzollern-schloss.de/history/'],['Landeszentrale für politische Bildung Baden-Württemberg: Sigmaringen 1944','https://www.lpb-bw.de/1944-vichy-regime-in-sigmaringen']]
})
