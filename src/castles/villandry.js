import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {arc,area,ASHLAR,CLOTH,GLASS,grow,LEAVES,PAVING,PLAIN,PLASTER,SLATE,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on a measured outline and heights measured by laser. No two wings stand quite square, so the
// house is set out in metres on the map, x east and z south. The gardens lie in rows: G(u, v), u along the kitchen garden towards
// the castle, v up the slope. 0 is 47 m above the sea, the kitchen garden; the moat lies 1 m below, the court 2.5 m above it.
const G=turned(-60,37.4,62.6)
const STONE='#efe9dc',BASE='#cfc4aa',TRIM='#f3eee2',OLD='#d9ceb6',SLATES='#7b8087',LEAD='#4b5058',SAND='#dccdb0',WALL='#cdc2a8',BOX='#4c6b35',WET='#62786f'
// Houses of the map within these rings are left out, and no trees of the survey grow there, see scripts/castle_france.py.
const KITCHEN=[[-139.9,45.9],[-91.5,138.3],[9.6,84.6],[-40.4,-10.8]],MUSIC=[[-69.1,179.5],[28.5,128],[8.6,86.6],[-91.5,138.3]]
const LOVE=[[-5.2,29],[-.4,24.5],[3,17],[10,11],[22.7,3.2],[59.3,56.7],[86,96.5],[41,121.5],[14.5,80],[-5.4,41]]
const BARE=[[[-140,46],[-91.5,138.3],[-69,180],[34,136],[92,102],[36,0],[14,-42],[-20,-78],[-60,-50],[-46,-10]],[[-60,-50],[-20,-78],[14,-42],[34,0],[92,100],[40,124],[-8,40],[-46,-10]],[[-108,-34],[-62,-54],[-42,-10],[-90,14]],[[22,154],[66,130],[104,196],[52,212]],[[-148,-6],[-98,-34],[-78,7],[-140,40]]]
const MOAT=[[1.3,-37.2],[1.2,-43],[-18.4,-69.3],[-16.4,-72.9],[-17.2,-74.8],[.5,-86.7],[-1.9,-91.3],[-23.1,-76.8],[-27.6,-73.4],[-42.3,-63.9],[-63.3,-54.4],[-97.1,-38.1],[-98.7,-41],[-102.9,-42.5],[-133,-31.4],[-135.7,-23.7],[-132.1,-16.8],[-64.5,-47.6],[-61.5,-45.8],[-58.9,-45.9],[9,82.8],[14.4,80],[-6,41],[-5.7,36.6],[-6.2,34.4],[-11.7,25],[-9.9,24],[-12.3,18.9],[-11.6,18.6],[-20.5,-.1],[-22.4,.8],[-27.9,-9.8],[-26.2,-11.1],[-25.4,-9.9],[-14.9,-17.7],[-15.9,-19.5],[-9.1,-24.5],[-8,-22.9],[-3.6,-26.4],[-3,-25.5],[3.8,-30.2],[1,-33.9],[2.7,-35.1]]
const ISLE=[[-41.6,-25.5],[-55.3,-48.1],[-53.6,-49.6],[-53,-52],[-53.4,-53.3],[-40,-60.2],[-27.4,-68.4],[-25.7,-67.2],[-23.9,-67],[-22.3,-67.5],[-6.1,-41.9],[-6.8,-40.5],[-6.7,-38.6],[-5.7,-36.5],[-30.2,-22.4],[-33.2,-24.9],[-37.3,-26.1]],UPPER=[[10.6,85.9],[34.2,131.1],[36.3,131.8],[39,130.4],[39.6,128.2],[16,83.1]]
const COURT=[[-26.4,-8.6],[-15,-17.6],[-15.9,-19.4],[-9.1,-24.4],[-8,-22.8],[-3.2,-26],[13.5,-3],[-2,10.5]]
const HOUSE=[[-26.8,-8],[-20.5,0],[-11.7,25],[-8.8,30.2],[-3.8,27.5],[-.4,23.2],[-.6,19.5],[24.2,-.2],[9,-24.2],[4.5,-30.7],[-3,-25.5],[12.6,-3.4],[-2.5,9.3],[-17.2,-13.7]],SLOPE=[[22.9,3],[59.3,56.7],[86.5,97.5],[59.3,56.7]]
const near=(x,z)=>x>-145&&x<95&&z>-95&&z<185,edge=(ring,x,z)=>{let d=1e9;ring.forEach(([a,b],i)=>{const [c,e]=ring[(i+1)%ring.length],u=c-a,v=e-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))});return d}
const story=(name,text)=>({item:{name,text}})
const YARD=2.55,EAVES=13.2,FLOOR=7.3,LOW=[4.75,2.4],HIGH=[8.95,2.4]

function more(k,ground){k.using({ink:STONE,kind:PLASTER},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:LEAD}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#a58f80'}),{loose,block}=m
  const spike=(x,y,z,h=2)=>loose(LEAD,PLAIN,()=>{k.cone(x,z,.16,.07,y-.3,y+h*.4,7);for(const [t,r] of [[.3,.2],[.5,.16],[.68,.12]]){k.cone(x,z,.05,r,y+h*(t-.06),y+h*t,7);k.cone(x,z,r,.05,y+h*t,y+h*(t+.08),7)}k.cone(x,z,.05,.02,y+h*.4,y+h,5)})
  /** A window with a cross of stone between two carved pilasters. */
  const win=(f,u,[y,h],w=1.6,strip=true)=>{if(strip)o.strips(f,[u-w/2-.42,u+w/2+.42],y-.25,y+h+.6,{w:.3,out:.12});return o.cross(f,u,y,w,h,{cross:[.6],panes:4,rim:.13,sill:!strip})}
  const kit={k,m,o,spike,win,ground};house(kit);keep(kit);water(kit);kitchen(kit);love(kit);music(kit)
})}

/** A dormer in front of the roof, its gable curved in at both sides. */
function dormer({k,m,o},f,u,y=EAVES,{w=2.9,wide=1.55,h=3.05,row=[.35,2.2],crest=2.5,deep=3.4}={}){
  const {loose,block}=m,g=f.part(u-w/2,u+w/2,.04),c=w/2,q=g.at,top=y+h+.3
  k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.1,y+h,{openings:o.cross(g,c,y+row[0],wide,row[1],{cross:[.62],panes:3,rim:.1,sill:false,deep:.2})})
  o.lines(g,[[y+h,.3,.24],[y+h-.4,.1,.08]]);for(const s of [face(q(w),q(w,-deep)),face(q(0,-deep),q(0))])o.lines(s,[[y+h,.3,.2]])
  o.strips(g,[.27,w-.27],y,y+h-.02,{w:.32,out:.15});o.hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),top-.1,top+crest*.5,{over:.03,gables:[1,1],ridge:SLATES})
  k.plate(g.frame(c,-.17),[[-.42,0],[.42,0],[.33,.1],[.24,.28],[.17,.5],[.16,.62],[-.16,.62],[-.17,.5],[-.24,.28],[-.33,.1]].map(([a,b])=>[a*w,top+b*crest]),[],.34)
  loose(TRIM,PLAIN,()=>{block(g,c-w*.2,c+w*.2,top+crest*.62,top+crest*.69,.14,-.42);m.arch(g,c,top+crest*.26,top+crest*.26,w*.075,w*.035,.08,8,0,360)
    const p=(a,b)=>{const [x,z]=q(c+a*w,-.12);return [x,top+b*crest,z]};for(const s of [-1,1]){k.beam(p(s*.42,.02),p(s*.29,.17),.34,.15);k.beam(p(s*.29,.17),p(s*.17,.55),.34,.13);for(const [a,b] of [[.34,.13],[.25,.32]]){const v=p(s*a,b);k.cone(v[0],v[2],.13,.03,v[1],v[1]+.32,5)}}})
  for(const s of [.16,w-.16]){const v=q(s,-.1);o.pinnacle(v[0],top,v[1],crest*.62,.16)}for(const [s,t] of [[0,.36],[-.12,.24],[.12,.24]]){const v=q(c+s*w,-.12);o.pinnacle(v[0],top+crest*.68,v[1],crest*t,.12)}
}

function house(kit){
  const {k,m,o,spike,win}=kit,{loose,block}=m,mix=([a,b],[c,d],t)=>[a+(c-a)*t,b+(d-b)*t]
  const course=(f,lower=true)=>o.lines(f,[...lower?[[FLOOR+.4,.2,.18],[8.55,.2,.2]]:[],[12,.16,.14],[12.45,.14,.16],[EAVES-.35,.4,.42]])
  /** The side of a wing to the court: ten arches before a gallery, windows and dormers over every second one. */
  function arcade(f,odd){
    const n=10,e=(f.long-1)/n,at=i=>.5+(i+.5)*e,open=[],r=1.02,holes=Array.from({length:n},(_,i)=>{const q=[[at(i)-r-f.long/2,YARD-.05],[at(i)+r-f.long/2,YARD-.05]];for(let j=0;j<=12;j++){const a=j/12*Math.PI;q.push([at(i)-f.long/2+Math.cos(a)*r,5.95+Math.sin(a)*r])}return q})
    k.plate(f.frame(f.long/2,-.45),[[-f.long/2,YARD-.4],[f.long/2,YARD-.4],[f.long/2,FLOOR+.1],[-f.long/2,FLOOR+.1]],holes,.9)
    for(let i=0;i<n;i++){loose(TRIM,PLAIN,()=>{m.arch(f,at(i),5.95,5.95,r,.2,.1,12);block(f,at(i)-.16,at(i)+.16,6.85,7.25,.2);for(const s of [-1,1])block(f,at(i)+s*(r+.02)-.1,at(i)+s*(r+.02)+.1,5.75,5.95,.12,-.9)});if(i%2===odd){open.push(...win(f,at(i),HIGH));dormer(kit,f,at(i))}}
    const piers=Array.from({length:n+1},(_,i)=>.5+i*e);o.strips(f,piers,YARD+1,FLOOR+.35,{w:.34,out:.16});loose(BASE,PLAIN,()=>{for(const u of piers)block(f,Math.max(0,u-.42),Math.min(f.long,u+.42),YARD,YARD+1,.26,-1,.34)})
    loose(TRIM,PLAIN,()=>{for(const u of piers)block(f,u-.12,u+.12,FLOOR+.65,8.5,.08)});course(f);return open
  }
  // Glass and doors at the back of a gallery.
  const back=(f,list)=>loose('#3f464b',GLASS,()=>{for(const [u,y,h,w=1.3] of list){const p=(a,b)=>{const [x,z]=f.at(u+a,.04);return [x,y+b,z]};k.quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y,y+h+.2,.1);block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.2,.1);block(f,u-.05,u+.05,y,y+h,.07);for(const t of [.35,.68])block(f,u-w/2,u+w/2,y+h*t-.03,y+h*t+.03,.07)})}})
  /** A pavilion at the head of a wing under its own steep roof with two points. */
  const pavilion=(c,depth,top)=>{const l=mix(c[0],c[3],depth),r=mix(c[1],c[2],depth),a=mix(l,r,.38),b=mix(l,r,.62);o.hip(c,a,b,EAVES,top,{over:.4,ridge:SLATES});for(const p of [a,b])spike(p[0],top,p[1],2.1)}
  const stack=(x,z,t,y,l,w)=>o.stack(x,z,t,15,y,{l,w,style:'plain',hat:false})
  k.using(story(['West wing','Westflügel'],['Three wings around a court that opens to the valley: this is the house Jean Le Breton, finance minister of Francis I, had built from 1532. The wings differ a little in length and the middle windows stand off centre, on purpose.','Drei Flügel um einen Hof, der sich zum Tal öffnet: So ließ Jean Le Breton, Finanzminister Franz’ I., ab 1532 bauen. Die Flügel sind mit Absicht nicht ganz gleich lang, und die mittleren Fenster sitzen neben der Mitte.']),()=>{
    const Q=[[-26.8,-8],[-22.4,.8],[-20.5,-.1],[-11.6,18.6],[-3,17],[-2.5,9.3],[-17.2,-13.7]],C=face([-2.5,9.3],[-17.2,-13.7]),N=face([-17.2,-13.7],[-26.8,-8]),W1=face([-26.8,-8],[-22.4,.8]),W2=face([-20.5,-.1],[-11.6,18.6])
    const up=arcade(C,0),down=[],WS=[1.8,5.7,9.7,14.4,19.1];for(const [f,us] of [[N,[N.long/2]],[W1,[5]],[W2,WS]])for(const u of us){for(const r of [HIGH,LOW])(r===HIGH?up:down).push(...win(f,u,r));if(f!==N||u)dormer(kit,f,u)}
    const inner=[C.at(0,-2.7),C.at(C.long-1.9,-2.7),C.at(C.long-1.9,0),C.at(C.long,0)];k.solid([...Q.slice(0,5),...inner],-2.6,FLOOR+.05,{openings:down});k.solid(Q,FLOOR,EAVES,{openings:up})
    back(face(inner[0],inner[1]),[[5,YARD+.1,2.7,1.5],[13,YARD+.1,3.3,1.7],[18.5,YARD+1.2,2.1],[8.8,YARD+1.2,2.1]])
    for(const f of [N,W1,W2]){course(f);o.lines(f,[[4.05,.18,.16],[3,.22,.22]]);o.strips(f,[.25,f.long-.25],YARD+.6,FLOOR+.4,{w:.36});o.strips(f,[.25,f.long-.25],8.7,12,{w:.36})}
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(grow(Q.slice(0,4).concat([[-10,17],[-24,-9]]),.18),-2.8,1.6,{out:.3}))
    o.hip([[1,14.8],[-13.7,-8.2],[-22.6,-3.5],[-11.6,18.6]],[-6.6,16.4],[-17.9,-5.4],EAVES,19.9,{gables:[1,1]});pavilion([[-17.2,-13.7],[-26.8,-8],[-22.3,.7],[-12.4,-6.2]],.46,21.2)
    for(const [s,y] of [[-.3,22],[4.9,22.5],[11.6,22.3]]){const [x,z]=W2.at(s,-3.6);stack(x,z,W2.frame(0).turn,y,1.45,1.3)}
  })
  k.using(story(['East wing','Ostflügel'],['It leans against the terrace on the slope. Like the west wing it has an open gallery of arches towards the court.','Er lehnt sich an die Terrasse am Hang. Wie der Westflügel hat er zum Hof eine offene Bogenhalle.']),()=>{
    const Q=[[-3,-25.5],[12.6,-3.4],[18.2,4.5],[24.2,-.2],[9.6,-24.4],[8.8,-24],[4.5,-30.7]],C=face([-3,-25.5],[12.6,-3.4]),N=face([4.5,-30.7],[-3,-25.5]),E=face([24.2,-.2],[9.6,-24.4])
    const up=arcade(C,1),down=[...win(N,N.long/2,LOW)];up.push(...win(N,N.long/2,HIGH));dormer(kit,N,N.long/2);dormer(kit,face([8.8,-24],[4.5,-30.7]),4)
    const S=face([18.2,4.5],[24.2,-.2]);down.push(...win(S,2,[4,2.3],1.45,false));for(const y of [7.4,10.35])up.push(...win(S,2,[y,2],1.45,false))
    const i=[C.at(0),C.at(1.9),C.at(1.9,-2.7),C.at(C.long,-2.7)];k.solid([...i,[18.2,4.5],[24.2,-.2],[9.6,-24.4],[8.8,-24],[4.5,-30.7]],-2.6,FLOOR+.05,{openings:down});k.solid(Q,FLOOR,EAVES,{openings:up})
    back(face(i[2],i[3]),[[6,YARD+1.2,2.1],[10.6,YARD+.1,2.9,1.5],[16,YARD+1.2,2.1]])
    for(const f of [N,E])course(f,f===N);o.lines(N,[[4.05,.18,.16],[3,.22,.22]]);o.strips(N,[.25,N.long-.25],YARD+.6,FLOOR+.4,{w:.36});o.strips(N,[.25,N.long-.25],8.7,12,{w:.36})
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(grow([[4.5,-30.7],[-3,-25.5],[-1.5,-23.5],[7,-27]],.18),-2.8,1.6,{out:.3}))
    o.hip([[18.2,4.5],[1.6,-19],[10.6,-22.7],[24.2,-.2]],[17.6,-4.2],[6.2,-20.8],EAVES,18.6,{gables:[0,1]});pavilion([[4.5,-30.7],[-3,-25.5],[1.9,-18.6],[9.4,-23.8]],.46,20.6)
    const [x,z]=C.at(5.4,-6.6);stack(x,z,C.frame(0).turn,21,1.4,1.2)
  })
  k.using(story(['Main building','Hauptbau'],['The windows have crosses of stone, between carved pilasters. On the garden side the house stays plain.','Die Fenster haben Kreuze aus Stein und sitzen zwischen verzierten Pilastern. Zur Gartenseite bleibt das Haus schlicht.']),()=>{
    const Q=[[12.6,-3.4],[-2.5,9.3],[-3.5,17],[-.6,19.5],[21.6,1.8],[18.2,-1]],C=face([12.6,-3.4],[-2.5,9.3]),S=face([-.6,19.5],[21.6,1.8]),open=[],us=[4.1,9.6,15.4]
    for(const u of us){open.push(...win(C,u,HIGH));if(u!==9.6)open.push(...win(C,u,[YARD+1.5,3]));dormer(kit,C,u)}
    open.push([C.at(9.6),YARD+.1,'rect',1.9,4.2,.4,'pane']);o.strips(C,[8.2,11],YARD+.6,FLOOR+.35,{w:.3});loose(TRIM,PLAIN,()=>{block(C,9.5,9.7,YARD+.1,YARD+4.3,-.1,-.34);for(const t of [2.6,1])block(C,8.65,10.55,YARD+t,YARD+t+.12,-.12,-.36);for(const u of us)for(const s of [-1,1])for(const y of u===9.6?[HIGH[0]+1.9]:[HIGH[0]+1.9,YARD+4])m.arch(C,u+s*.42,y,y,.28,.06,-.08,6)});loose('#e3e0d8',WOOD,()=>block(C,8.65,10.55,YARD+.1,YARD+1,-.3,-.38))
    for(const u of [3.4,9.2,14.6,20.2])for(const [y,h] of [[4,2.3],[7.4,2.05],[10.35,2]])if(u!==14.6||y>4)open.push(...win(S,u,[y,h],1.45,false));open.push([S.at(14.6),3.1,'rect',1.4,2.6,.35,'door']);for(const y of [3.8,7.5,10.8])open.push([S.at(1.2),y,'rect',.5,1.3,.35,'pane'])
    k.solid(Q,-1,EAVES,{openings:open});course(C);o.lines(C,[[YARD+.9,.2,.16]]);o.lines(S,[[EAVES-.3,.34,.34]])
    o.hip([[-2.5,9.3],[17,-7],[22.6,1],[-.6,19.5]],[-3.6,17.2],[17.8,-1.6],EAVES,18.8,{gables:[1,1]})
    const [x,z]=S.at(24.2,-4);stack(x,z,S.frame(0).turn,22.2,1.3,1.1)
    // Two small windows in the slates.
    for(const u of [6.9,12.6]){const f=C.part(u-.5,u+.5,-2.1);k.solid([f.at(0),f.at(1),f.at(1,-2),f.at(0,-2)],15.2,16.7);loose('#3f464b',GLASS,()=>{const p=(a,b)=>{const [x,z]=f.at(a,.02);return [x,b,z]};k.quad(p(.25,15.5),p(.75,15.5),p(.75,16.4),p(.25,16.4))});loose(SLATES,PLAIN,()=>m.arch(f,.5,16.55,16.55,.55,.14,.12,8,0,180))}
  })
  k.using(story(['Court','Ehrenhof'],['The court opens to the valley of the Cher. A wooden bridge over the moat leads to it.','Der Hof öffnet sich zum Tal des Cher. Eine Holzbrücke über den Wassergraben führt hinein.']),()=>{
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(COURT,-2.8,YARD,{out:.25,top:['#c9b9a6',PAVING]}));const edge=[COURT[0],COURT[1],COURT[2],COURT[3],COURT[4],COURT[5]]
    loose(BASE,PLAIN,()=>{for(let i=0;i<5;i++){const f=face(edge[i+1],edge[i]);if(i===2){block(f,0,2.6,YARD,YARD+1.1,.12,-.35);block(f,5.4,f.long,YARD,YARD+1.1,.12,-.35)}else{block(f,0,f.long,YARD,YARD+1.1,.12,-.35);block(f,0,f.long,YARD+1.1,YARD+1.25,.2,-.43)}block(f,0,f.long,YARD-.3,YARD-.05,.2)}
      for(const [x,z] of [COURT[0],COURT[1]]){for(let i=0;i<4;i++)k.cone(x,z,.5+i*.35,.8+i*.35,YARD-2+i*.45,YARD-1.6+i*.45,12);k.solid(round(x,z,1.75,4,18),YARD-.2,YARD+1.25)}})
    const a=[-12.6,-22.2],b=[-19.4,-31.6],f=face(a,b),r=f.part(0,f.long,1.5),l=f.part(0,f.long,-1.5);loose('#8d7a63',WOOD,()=>{k.solid([r.at(-.5),r.at(f.long),l.at(f.long),l.at(-.5)],1.2,1.5);for(const s of [r,l]){for(let i=0;i<=6;i++){const [x,z]=s.at(i*f.long/6);k.beam([x,1.4,z],[x,2.6,z],.13)}for(const y of [2,2.6]){const p=u=>{const [x,z]=s.at(u);return [x,y,z]};k.beam(p(0),p(f.long),.1)}}for(const t of [.33,.67])for(const s of [r,l]){const [x,z]=s.at(f.long*t);k.beam([x,-2,z],[x,1.3,z],.22)}})
    loose(BASE,PLAIN,()=>k.solid(round(-4.5,-6.5,.75,4,20),YARD,YARD+.8));m.vase(-4.5,YARD+.8,-6.5,1.7,{fill:'#6d7f3e'})
    // Wall with an arch between the east wing and the terrace on the slope, and the long wall of the terrace above the gardens.
    const w=face([14.4,-38],[4.5,-30.7]);k.using({ink:WALL,kind:ASHLAR},()=>k.plate(w.frame(w.long/2,-.8),[[-w.long/2,0],[w.long/2,0],[w.long/2,11.2],[-w.long/2,11.2]],[[[1.2,1.1],[4,1.1],...Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [2.6+1.4*Math.cos(a),3.8+1.4*Math.sin(a)]})]],1.6));m.balustrade(w,0,w.long,11.2,{h:.95,step:.4,out:-.5})
  })
}

function keep({k,m,o,spike}){
  const {loose,block}=m,body=[[-12.3,18.7],[-9.9,24],[-4.4,26.3],[-2.3,25.7],[-1,24.7],[-.4,23.2],[-.4,21.7],[-.6,19.5],[-3,15.5],[-9,16.6]],tower=[[-11.7,25],[-8.8,30.2],[-3.8,27.5],[-5,22.6],[-9.9,23.6]]
  k.using(story(['Keep','Bergfried'],['The only part of the medieval fortress that Le Breton kept. Holes cut into it in the 18th century were closed again by Joachim Carvallo. Its platform has the best view over the gardens.','Der einzige Teil der mittelalterlichen Burg, den Le Breton stehen ließ. Öffnungen aus dem 18. Jahrhundert ließ Joachim Carvallo wieder schließen. Von seiner Plattform überblickt man die Gärten.']),()=>{
    const W=face(body[0],body[1]),T=face(tower[0],tower[1]),S=face(tower[1],tower[2]),open=[],[cx,cz]=[-3.6,22.4]
    for(const [u,y] of [[4.4,17.6],[4.4,14],[2.4,9.4]])open.push(...o.cross(W,u,y,.75,1.6,{n:1,cross:[.6],panes:3,rim:.14}))
    const slits=[[T,3.5,17.4],[T,2.4,13.2],[T,3,8.6],[S,3.4,16.2]].map(([f,u,y])=>[f.at(u),y,'rect',.32,1.2,.4,'dark'])
    k.using({ink:OLD,kind:ASHLAR},()=>{k.solid(body,-2.8,19.6,{openings:open});k.solid(tower,-2.8,19.9,{openings:slits,out:.55})})
    // The round side to the garden is rendered lighter.
    const lit=[190,152].flatMap(b=>{const f=side(cx,cz,3.62,b,1.3);return (b===190?[5.8,9,12.6,16]:[6.5,13.6]).map(y=>[f.at(.65),y,'rect',.5,1.3,.35,'pane'])});k.solid(drum(cx,cz,3.62,[[190,1.3],[152,1.3]],40),2,19.5,{openings:lit})
    // The crown: stones that carry the walk, a breastwork and merlons with sloping tops.
    k.using({ink:OLD,kind:PLAIN},()=>{for(const [r,y] of [[body,19.6],[tower,20]]){const ring=grow(r,.55),path=area(ring)<0?[...ring].reverse():ring
      k.corbels(area(r)<0?[...r].reverse():r,y-.75,{out:.6,high:.75,wide:.34,every:.8});k.solid(ring,y,y+.3,{top:['#cfc5af',CLOTH]});k.parapet(path,y+.25,{thick:.42,breast:.75,high:.85,merlon:1.15,gap:.62,loops:false,cope:'#c4b9a0'})}})
    k.using({ink:STONE,kind:PLAIN},()=>{k.corbels(arc(cx,cz,3.62,60,230,24),18.85,{closed:false,out:.6,high:.75,wide:.34,every:.8})})
    // The stair rises over the platform as a turret with a cone.
    const [x,z]=[-1.9,18.4],f=side(x,z,2,20,1.7);k.solid(drum(x,z,1.95,[[20,1.7]],28),11,23.4,{openings:o.cross(f,.85,20.4,1,1.8,{cross:[.6],panes:3,rim:.12})});o.strips(f,[.1,1.6],20.2,22.6,{w:.22});loose(TRIM,PLAIN,()=>{for(const y of [16,19.8,22.6])k.cone(x,z,2,2.14,y,y+.22,28);k.cone(x,z,2,2.3,23,23.45,28);block(f,.15,1.55,23.4,24.7,.06,-.5);m.arch(f,.85,24.7,24.7,.45,.25,.06,6)})
    k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,2.45,1.95,23.45,24.3,28);k.cone(x,z,1.95,.08,24.3,28.3,28,{under:false})});spike(x,28.2,z,2.4)
  })
}

/** Moat, walls of the banks, forecourt, and the long terrace on the slope. */
function water({k,m,o,ground}){
  const {loose,block}=m
  k.using(story(['Moat and forecourt','Wassergraben und Vorhof'],['The moat runs along the house and the gardens. Paths of stone divide the forecourt, an island in the water.','Der Wassergraben zieht sich an Haus und Gärten entlang. Wege aus Stein teilen den Vorhof, eine Insel im Wasser.']),()=>{
    k.using({ink:WET,kind:WATER,loose:true},()=>{k.lid(MOAT,-.95,[ISLE]);k.lid(UPPER,1)})
    const rim=(ring,s,skip=()=>false)=>{for(const f of facesOf(ring)){const [x,z]=f.at(f.long/2,s*1.6),[a,b]=f.at(f.long/2);if(f.long<.6||skip(a,b))continue;const y=within(KITCHEN,x,z)?.12:within(LOVE,x,z)?3.1:within(MUSIC,x,z)?2.6:within(ISLE,x,z)?1.12:Math.max(-.2,...[.2,.5,.8].map(t=>ground(...f.at(f.long*t,s*4))))+.12;loose(WALL,PLAIN,()=>k.solid([f.at(-.1),f.at(f.long+.1),f.at(f.long+.1,s*.55),f.at(-.1,s*.55)],-2.4,Math.min(y,4)))}}
    const near=(x,z)=>x>-29&&x<5&&z>-31&&z<31&&!within([[-60,-50],[-28,8],[-14,38],[-40,40]],x,z)
    rim(MOAT,area(MOAT)>0?1:-1,near);rim(ISLE,area(ISLE)>0?-1:1);rim(UPPER,area(UPPER)>0?1:-1)
    // Fields of gravel on the island, framed in pale stone.
    const field=r=>{k.using({ink:'#c4ad8e',kind:CLOTH,loose:true},()=>k.lid(r,1.14));loose('#ece4d0',PLAIN,()=>k.band(r,0,k.lengthOf(r),-.05,.7,.4,1.22))},box=(a,b,c,d)=>{const r=G.box(a,b,c,d);return area(r)<0?r.reverse():r}
    for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){const u=64.7,v=-61.5,q=[[2,2],[16.2,2],[16.2,10.6],[13.4,13.2],[2,13.2]].map(([a,b])=>[u+i*a,v+j*b]),w=G.ring(q);field(area(w)<0?w.reverse():w)}
    for(const r of [box(4.5,-79.5,42,-62.5),box(4.5,-58,42,-40.5)])field(r)
    k.using({ink:'#d9cbb3',kind:CLOTH,loose:true},()=>k.lid(area(ISLE)<0?[...ISLE].reverse():ISLE,1))
  })
  // The service buildings around their yard, with slate roofs.
  k.using(story(['Outbuildings','Nebengebäude'],['Four ranges around a yard, on the way from the village to the castle.','Vier Trakte um einen Hof, auf dem Weg vom Dorf zum Schloss.']),()=>{
    const X=[[-146,-7],[-98.5,-31.5],[-79.5,6.5],[-139,38]],Q=[[-131,-4.5],[-105,-17.5],[-93.5,4.5],[-125,21]],top=[10,12.6,12.4,9.4]
    for(let i=0;i<4;i++){const j=(i+1)%4,a=X[i],b=X[j],c=Q[j],d=Q[i],mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],e=i===3?5.6:6.8,out=face(b,a),inn=face(d,c);k.solid([a,b,c,d],-.4,e);o.hip([a,b,c,d],mid(a,d),mid(b,c),e,top[i],{gables:[1,1],over:.3,ridge:SLATES});for(const f of [out,inn]){const n=Math.round(f.long/4.2),us=Array.from({length:n},(_,h)=>(h+.5)*f.long/n);m.dress(f,[[1.6,us,{n:1,w:1.1,h:1.8,kind:'rect'}],[4.4,us,{n:1,w:1,h:1.3,kind:'rect'}]]);o.lines(f,[[3.7,.18,.1],[e-.25,.3,.25]])}}
  })
  k.using(story(['Terrace on the slope','Terrasse am Hang'],['From this walk above the ornamental garden the patterns of the beds show best.','Von diesem Weg über dem Ziergarten sind die Muster der Beete am besten zu sehen.']),()=>{
    const pts=[[22.9,3],[59.3,56.7],[86.5,97.5]];for(let i=0;i<2;i++){const f=face(pts[i],pts[i+1]);k.using({ink:WALL,kind:ASHLAR,loose:true},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-7.6),f.at(0,-7.6)],1.5,10.7,{top:[SAND,CLOTH]}));loose('#dcd2ba',PLAIN,()=>block(f,0,f.long,10.45,10.7,.18));if(!i)m.balustrade(f,.4,34,10.7,{h:1,step:.42,every:3.2,out:-.25});hedge(k,m,[f.at(i?0:35,-1.4),f.at(f.long,-1.4)],1.2,10.7,13.2)}
  })
}
/** A clipped hedge along a line. */
const hedge=(k,m,path,w,y0,y1,ink=BOX,closed=false)=>m.loose(ink,LEAVES,()=>k.band(path,0,k.lengthOf(path,closed),-w/2,w/2,y0,y1,{closed}))

function kitchen({k,m}){
  const {loose}=m,Y=0
  k.using(story(['Ornamental kitchen garden','Zierküchengarten'],['Nine squares, each with its own pattern of low box, filled with vegetables of different colours. They are planted twice a year. Joachim Carvallo laid the garden out anew after 1906, in the spirit of the Renaissance.','Neun Quadrate, jedes mit eigenem Muster aus niedrigem Buchs, gefüllt mit Gemüse in verschiedenen Farben. Bepflanzt wird zweimal im Jahr. Joachim Carvallo legte den Garten nach 1906 im Geist der Renaissance neu an.']),()=>{
    k.using({ink:SAND,kind:CLOTH,loose:true},()=>k.lid(KITCHEN,Y))
    const N={g:'#6b8f45',l:'#93b457',d:'#4a6b4c',t:'#58806a',p:'#6d4a5c',b:'#8f6a50',o:'#b06a48',s:'#8c9a62',r:'#b2473f'}
    const R=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],L=(a,b,c,d,e,f)=>[[a,b],[c,b],[c,d],[e,d],[e,f],[a,f]]
    // Beds of a quarter from the middle of a square outwards: [colour, corners]. The other quarters mirror it.
    const steps=[[['l'],[[1.4,.8],[4.5,.8],[4.5,4.4],[.8,4.4],[.8,1.4]]],[['g'],R(5.8,.8,11.6,2.6)],[['g'],R(.8,5.7,2.6,10.6)],[['p'],[[5.8,3.6],[11.6,3.6],[11.6,6.8],[7.4,6.8],[7.4,10.6],[3.7,10.6],[3.7,5.7],[5.8,5.7]]],[['s'],R(8.4,7.8,11.6,10.6)],[['d'],R(12.4,.8,13.1,11.6)]]
    const S=[
      [-55.5,-15.6,steps],
      [-18.9,-16.8,[[['b'],R(.9,.9,3.4,3.4)],[['s'],[[.7,4.3],[4.3,4.3],[4.3,.7],[6.7,.7],[6.7,6.8],[.7,6.8]]],[['b'],R(7.7,.7,12.4,3.5)],[['g'],R(.7,7.8,3.5,10.8)],[['d'],[[7.7,4.5],[12.4,4.5],[12.4,10.8],[4.5,10.8],[4.5,7.8],[7.7,7.8]]]]],
      [18.6,-17.4,[[['g'],R(.9,.9,3.5,3.5)],[['p'],R(.7,4.5,3.6,11.4)],[['p'],R(4.5,.8,11.7,3.5)],[['b'],R(4.5,4.6,7.6,7.6)],[['s'],[[8.5,4.6],[11.7,4.6],[11.7,11.4],[4.5,11.4],[4.5,8.5],[8.5,8.5]]],[['d'],R(12.6,.8,13.4,11.6)]]],
      [-55.5,16.5,[[['s'],R(8.3,8.5,11.6,11.5)],[['g'],R(8.3,6.2,11.6,7.4)],[['b'],R(8.3,2.5,11.6,5.5)],[['o'],R(8.3,.7,11.6,1.7)],[['d'],R(6.4,.7,7.4,11.5)],[['t'],R(2.3,2.6,5.6,5.8)],[['g'],R(.7,2.6,1.6,5.8)],[['d'],R(.9,.7,5.6,1.7)],[['g'],[[.7,10.4],[2.3,10.4],[2.3,7.8],[.7,7.8],[.7,6.7],[5.6,6.7],[5.6,7.8],[3.4,7.8],[3.4,10.4],[5.6,10.4],[5.6,11.5],[.7,11.5]]],[['b'],R(.7,8.5,1.7,9.7)],[['b'],R(4.2,8.5,5.6,9.7)]]],
      [-18.6,16.5,[...[[1,1],[-1,1],[1,-1],[-1,-1]].map(([i,j])=>[[i*j>0?'b':'d'],[[5.6,.5],[5.6,3.2],[3.2,3.2],[3.2,5.4],[.5,5.4],[.5,2.4],[1.5,2.4],[1.5,1.5],[2.4,1.5],[2.4,.5]].map(([a,b])=>[6.3+i*a,6+j*b])]),[['t'],[[.7,-1.5],[.7,-.7],[1.5,-.7],[1.5,.7],[.7,.7],[.7,1.5],[-.7,1.5],[-.7,.7],[-1.5,.7],[-1.5,-.7],[-.7,-.7],[-.7,-1.5]].map(([a,b])=>[6.3+a,6+b])]].map(([c,p],i)=>i<4?[c,p.map(([a,b])=>[Math.max(.7,a),Math.max(.6,b)])]:[c,p])],
      [18.8,16.3,[[['b'],R(2.4,8.6,5.6,11.4)],[['p'],R(8.4,8.6,11.6,11.4)],[['p'],R(2.4,2.6,5.6,5.6)],[['b'],R(8.4,2.6,11.6,5.6)],[['t'],[[6.4,2.6],[7.6,2.6],[7.6,6.4],[11.6,6.4],[11.6,7.7],[7.6,7.7],[7.6,11.4],[6.4,11.4],[6.4,7.7],[2.4,7.7],[2.4,6.4],[6.4,6.4]]],[['g'],R(.6,1.9,1.5,11.4)],[['g'],R(2.4,.6,11.6,1.6)]]],
      [-55.5,50.6,[[['g'],[[1.6,.7],[7,.7],[7,1.7],[5.2,1.7],[5.2,3.6],[3.4,3.6],[3.4,1.7],[1.6,1.7]]],[['g'],[[.7,2.5],[2.5,2.5],[2.5,4.4],[4.4,4.4],[4.4,6.2],[2.6,6.2],[2.6,5.3],[.7,5.3]]],[['d'],[[6.1,2.6],[8,2.6],[8,.7],[10,.7],[10,1.8],[9,1.8],[9,3.6],[7.1,3.6],[7.1,5.4],[5.3,5.4],[5.3,7.2],[3.4,7.2],[3.4,9],[1.5,9],[1.5,10],[.7,10],[.7,7.9],[2.5,7.9],[2.5,7.1],[4.4,7.1],[4.4,4.5],[6.1,4.5]]],[['o'],R(8.1,4.6,9.4,5.9)],[['o'],R(5.2,8.1,6.5,9.4)],[['o'],R(8.1,8.1,9.4,9.4)],[['g'],[[10.3,3],[11.4,3],[11.4,10.4],[4.2,10.4],[4.2,9.9],[10.3,9.9]]],[['b'],R(6.4,6.4,7.4,7.4)],[['d'],R(12.4,.8,13.2,11)]]],
      [19,50.5,[[['g'],R(.6,1.9,1.5,9.6)],[['g'],R(2.4,.6,9.8,1.5)],[['b'],[[4,2.6],[6.2,2.6],[6.2,5.8],[3.2,5.8],[3.2,3.8],[4,3.8]]],[['b'],R(4.6,8.8,7.4,11.4)],[['p'],R(8.6,8.8,11.6,11.4)],[['p'],R(8.6,4.8,11.6,7.6)],[['d'],[[1.9,11.4],[1.9,10.4],[2.5,10.4],[2.5,6.8],[7.3,6.8],[7.3,2.6],[10.8,2.6],[10.8,.6],[11.7,.6],[11.7,3.7],[8,3.7],[8,7.9],[3.7,7.9],[3.7,11.4]]]]]
    ]
    const bed=(ring,ink,low=.34)=>{if(area(ring)<0)ring=[...ring].reverse();loose('#567539',LEAVES,()=>k.band(ring,0,k.lengthOf(ring),-.3,0,Y,Y+.36));loose(ink,LEAVES,()=>k.solid(grow(ring,-.36),Y,Y+low,{under:false}))}
    for(const [u,v,list] of S)for(const [[c],q] of list)for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]])bed(q.map(([a,b])=>G.P(u+i*a,v+j*b)),N[c],c==='l'||c==='p'?.3:.42)
    // The labyrinth: a hedge that winds in at each corner.
    {const [u,v]=[-18.5,50.4],key=[[.7,1],[10.4,1],[10.4,10.6],[1.2,10.6],[1.2,3.4],[7.9,3.4],[7.9,8.2],[3.8,8.2],[3.8,5.8],[5.6,5.8]];for(let i=0;i<4;i++){const t=i*Math.PI/2,c=Math.round(Math.cos(t)),s=Math.round(Math.sin(t)),p=key.map(([a,b])=>G.P(u+c*a-s*b,v+s*a+c*b));hedge(k,m,p,1.15,Y,Y+.45,'#64843f');for(const e of [-.72,.72])loose('#567539',LEAVES,()=>k.band(p,0,k.lengthOf(p,false),e-.12,e+.12,Y,Y+.34,{closed:false}))}}
    // Around every square: a hedge, a strip of flowers, a second hedge, open at the middle of each side.
    const roses=['#a8504f','#c497a4','#94709a','#a8564a','#cdb56a'];let n=0
    for(const [u,v] of [...S.map(q=>q.slice(0,2)),[-18.5,50.5]]){
      const A=16,B=14.2;n++
      for(const s of [-1,1])for(const t of [-1,1]){
        const h=(a,b,c,d,w,y,ink)=>hedge(k,m,[G.P(u+s*a,v+t*b),G.P(u+s*c,v+t*d)],w,Y,Y+y,ink)
        h(1,B,A,B,.55,.7,'#4d6d38');h(A,1,A,B,.55,.7,'#4d6d38');h(1.6,B-1.3,A-1.2,B-1.3,1.1,.42,roses[(n+(s>0))%5]);h(A-1.3,1.4,A-1.3,B-1.6,1,.42,roses[(n+2+(t>0))%5])
        // Pear trees at the ends and roses on stems between them.
        for(const [a,b,big] of [[1.5,B-.3,1],[A-.3,1.5,1],[A-.7,B-.7,1],[6,B-1.3,0],[10.5,B-1.3,0],[A-1.3,6,0],[A-1.3,10,0]]){const [x,z]=G.P(u+s*a,v+t*b);loose('#6a5a45',PLAIN,()=>k.cone(x,z,.06,.05,Y,Y+(big?.9:1.2),5));loose(big?'#56763a':'#7f8f4c',LEAVES,()=>{if(big){k.cone(x,z,.5,.75,Y+.8,Y+1.5,7);k.cone(x,z,.75,.1,Y+1.5,Y+2.7,7)}else{k.cone(x,z,.25,.42,Y+1.1,Y+1.45,6);k.cone(x,z,.42,.05,Y+1.45,Y+1.95,6)}})}
      }
      const [x,z]=G.P(u,v);loose('#d8cdb4',PLAIN,()=>k.solid(round(x,z,.55,4,20),Y,Y+.7));m.vase(x,Y+.7,z,1,{fill:'#8a5a4a'})
    }
    // Four fountains where the paths cross, each among four arbours of lattice grown with roses.
    for(const [a,b] of [[0,0],[-37,0],[0,33.4],[-37,33.4]]){
      const [x,z]=G.P(a,b);loose('#ece3cf',PLAIN,()=>k.lid(arc(x,z,2,0,360,24),Y+.05));loose('#cfc3a8',PLAIN,()=>{const r=arc(x,z,1.15,0,360,16);k.band(r,0,k.lengthOf(r),-.2,.1,Y,Y+.3)});loose('#7d9aa0',WATER,()=>k.lid(arc(x,z,1,0,360,16),Y+.2));loose('#e8eef0',WATER,()=>k.cone(x,z,.07,.03,Y,Y+1.1,6))
      for(const i of [-1,1])for(const j of [-1,1]){const [c,d]=G.P(a+i*4.3,b+j*4.2),r=1.75;loose('#8a7a63',WOOD,()=>{for(let e=0;e<8;e++){const p=(t,q,y)=>{const w=t/8*6.2832;return [c+Math.sin(w)*q,Y+y,d-Math.cos(w)*q]};k.beam(p(e,r,0),p(e,r,2),.09);k.beam(p(e,r,2),p(e,r*.62,2.85),.09);k.beam(p(e,r*.62,2.85),p(e,.05,3.15),.09);for(const y of [.9,2])k.beam(p(e,r,y),p(e+1,r,y),.08);if(e%2){k.beam(p(e,r,0),p(e+1,r,2),.05);k.beam(p(e+1,r,0),p(e,r,2),.05)}}});loose('#5f8040',LEAVES,()=>{k.cone(c,d,r*1.02,r*.66,Y+1.95,Y+2.85,10);k.cone(c,d,r*.66,.1,Y+2.85,Y+3.25,10,{under:false})});m.finial(c,Y+3.1,d,.8)}
    }
  })
}

function love({k,m}){
  const {loose}=m,Y=3,ball=(u,v,h=1.9,r=.5)=>{const [x,z]=G.P(u,v);loose('#40602f',LEAVES,()=>{for(let i=0;i<3;i++){const q=r*(1-i*.22),y=Y+i*h/3;k.cone(x,z,q*.8,q,y,y+h*.16,8);k.cone(x,z,q,q*.5,y+h*.16,y+h*.31,8)}})}
  const line=(list,w=.75,h=.8,ink=BOX)=>hedge(k,m,list.map(([u,v])=>G.P(u,v)),w,Y,Y+h,ink),fill=(list,ink)=>loose(ink,LEAVES,()=>{let r=G.ring(list);if(area(r)<0)r.reverse();k.solid(r,Y,Y+.35,{under:false})}),ringOf=(list,w=.75,h=.8)=>loose(BOX,LEAVES,()=>{let r=G.ring(list);if(area(r)<0)r.reverse();k.band(r,0,k.lengthOf(r),-w,0,Y,Y+h)})
  const cut=(a,b,c,d,e)=>[[a+e,b],[c-e,b],[c,b+e],[c,d-e],[c-e,d],[a+e,d],[a,d-e],[a,b+e]]
  k.using(story(['Love garden','Garten der Liebe'],['Four squares of clipped box tell of love: tender love with hearts and flames, passionate love with broken hearts, fickle love with fans, horns and letters, and tragic love with the blades of daggers and swords. Behind them lies the garden of the crosses.','Vier Quadrate aus geschnittenem Buchs erzählen von der Liebe: die zärtliche mit Herzen und Flammen, die leidenschaftliche mit gebrochenen Herzen, die flatterhafte mit Fächern, Hörnern und Briefen und die tragische mit den Klingen von Dolchen und Degen. Dahinter liegt der Garten der Kreuze.']),()=>{
    k.using({ink:WALL,kind:ASHLAR,loose:true},()=>k.solid(area(LOVE)>0?LOVE:[...LOVE].reverse(),-2.4,Y,{under:false,top:[SAND,CLOTH]}))
    const heart=(u,v,r,t,ink)=>{const p=Array.from({length:18},(_,i)=>{const a=i/18*6.2832,x=16*Math.sin(a)**3/17,y=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17,c=Math.cos(t),s=Math.sin(t);return [u+r*(x*c-y*s),v+r*(x*s+y*c)]});ringOf(p,.55,.75);fill(p.map(([a,b])=>[u+(a-u)*.62,v+(b-v)*.62]),ink)}
    const bow=(u,v,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)/57.2958;return [u+r*Math.cos(t),v+r*Math.sin(t)]})
    const RED='#a34f47',PINK='#c9849c',GOLD='#d6b34c',PALE='#dcdcc9',plots=[[51.5,27,67.8,43,3],[71.4,27,86.5,42.6,3],[51.5,46,68,63.5,3],[72.4,46.6,88.5,62,3]]
    for(const [a,b,c,d,e] of plots)ringOf(cut(a,b,c,d,e),.85,.9)
    // Tender love: hearts in the corners, flames between them, a round of masks in the middle.
    {const [u,v]=[59.7,35];for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){heart(u+i*4.5,v+j*4.4,2.5,Math.atan2(j,i)-Math.PI/2,PINK)}for(let i=0;i<4;i++){const t=i*90,p=(r,a)=>[u+r*Math.cos((t+a)/57.3),v+r*Math.sin((t+a)/57.3)];line([p(1.6,0),p(3.2,10),p(4.6,-8),p(6.6,0)],.6);line([p(1.6,45),p(2.6,45)],.6);fill([p(4.4,16),p(6.4,10),p(6.4,16)],RED)}ringOf(bow(u,v,1.5,0,330,11),.4)}
    // Fickle love: four fans in the corners, horns between them, letters in the middle.
    {const [u,v]=[79,34.8];for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){const c=[u+i*6.2,v+j*6.2],t0=Math.atan2(-j,-i)*57.3;for(const r of [2.2,4.4])line(bow(...c,r,t0-42,t0+42),.55);for(const a of [-40,-13,13,40]){const t=(t0+a)/57.3;line([[c[0]+1*Math.cos(t),c[1]+1*Math.sin(t)],[c[0]+4.3*Math.cos(t),c[1]+4.3*Math.sin(t)]],.45)}fill([...bow(...c,3.9,t0-36,t0+36,6),...bow(...c,2.7,t0+36,t0-36,6)],GOLD)}ringOf([[u-1.6,v-1.1],[u+1.6,v-1.1],[u+1.6,v+1.1],[u-1.6,v+1.1]],.4);line([[u-1.4,v-.9],[u,v+.2],[u+1.4,v-.9]],.35);for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])line(bow(u+i*4.4,v+j*4.4,1.6,Math.atan2(j,i)*57.3-100,Math.atan2(j,i)*57.3+100),.5)}
    // Passionate love: hearts broken by paths that cross the square like a dance.
    {const [u,v]=[59.8,54.7];for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){heart(u+i*4.3,v+j*4.6,2.1,Math.atan2(j,i)+Math.PI/2,RED);line(bow(u+i*4.3,v+j*4.6,3.4,Math.atan2(j,i)*57.3+70,Math.atan2(j,i)*57.3+290),.6)}line([[u-6,v-6],[u-1,v-1.6],[u+1,v+1.6],[u+6,v+6]],.6);line([[u-6,v+6.4],[u-1.6,v+1],[u+1.6,v-1],[u+6,v-6.4]],.6);line([[u-7,v],[u-3,v]],.6);line([[u+3,v],[u+7,v]],.6)}
    // Tragic love: blades that sweep out from the middle.
    {const [u,v]=[80.4,54.3];for(let i=0;i<8;i++){const t=i*45+12,p=(r,a)=>[u+r*Math.cos((t+a)/57.3),v+r*Math.sin((t+a)/57.3)*.95],l=i%2?6.4:7.4;line([p(1.8,0),p(4,9),p(l,2)],.5);line([p(1.8,16),p(4,28),p(l,24)],.5);if(i%2)fill([p(2.6,8),p(4.4,14),p(l-.6,12),p(4.4,22)],RED)}ringOf(bow(u,v,1.2,0,315,7),.4)}
    for(const [u,v] of [[68.4,24.5],[71,24.5],[68.4,30],[71,30],[68.6,38],[71.2,38],[69,50],[71.8,50],[69.4,58],[72,58],[56,44.4],[62,44.4],[77,44.4],[83,44.4],[56,65],[63,65],[78,64.3],[85,64.3]])ball(u,v)
    for(const [u,v] of [[69.8,44.4],[71.2,64.2]]){const [x,z]=G.P(u,v);loose('#cfc3a8',PLAIN,()=>{for(const [a,b] of [[.7,0],[-.7,0],[0,.7],[0,-.7]]){const r=arc(x+a,z+b,.8,0,360,12);k.band(r,0,k.lengthOf(r),-.05,.15,Y,Y+.3)}});loose('#7d9aa0',WATER,()=>{for(const [a,b] of [[.7,0],[-.7,0],[0,.7],[0,-.7]])k.lid(arc(x+a,z+b,.78,0,360,12),Y+.24+a*.004+b*.002)})}
    // Eight small beds, then the garden of the crosses.
    const plain=(r,w,h)=>loose(BOX,LEAVES,()=>{if(area(r)<0)r=[...r].reverse();k.band(r,0,k.lengthOf(r),-w,0,Y,Y+h)}),seg=(a,b,w=.6,h=.75)=>hedge(k,m,[a,b],w,Y,Y+h)
    for(const r of [[[34.6,63.2],[37.7,67.8],[45.7,63.6],[40.9,56.7],[35.5,60.3]],[[47.6,52.2],[42.6,55.6],[47.4,62.7],[55,58.7],[50.6,52.6]],[[24.2,67.6],[27.3,73.1],[35.3,68.9],[32.3,64.3],[30.3,63.7]],[[16.9,72.6],[16.5,75.2],[18,78],[25.8,73.9],[22.8,68.6]],[[39.3,70.7],[40.6,73.8],[43.9,74.5],[50.2,71.3],[47.3,66.7]],[[49,65.8],[52,70.4],[57.5,67.7],[58.2,64.6],[56.8,61.7]],[[29.1,76.3],[31.7,81],[37.5,78],[38.4,74.9],[37.1,72]],[[19.7,81.2],[21,84],[23.5,85.3],[30.2,81.9],[27.4,77.1]]]){plain(r,.7,.8);const c=[r.reduce((s,p)=>s+p[0]/r.length,0),r.reduce((s,p)=>s+p[1]/r.length,0)];for(const p of r)seg(p,[p[0]+(c[0]-p[0])*.75,p[1]+(c[1]-p[1])*.75],.5,.6);loose(PALE,LEAVES,()=>k.solid(round(...c,1,8),Y,Y+.35,{under:false}))}
    let i4=0;const q=[[62.4,67.3],[23.2,87.8],[39.4,117.6],[80.6,94.6]],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],at=(s,t)=>mix(mix(q[1],q[0],s),mix(q[2],q[3],s),t);plain(q,1,.95)
    const L=(a,b,w)=>seg(at(...a),at(...b),w);for(const [a,b] of [[[0,.06],[.94,1]],[[.06,0],[1,.94]],[[0,.94],[.94,0]],[[.06,1],[1,.06]]])L(a,b,.8);L([.5,0],[.5,.42]);L([.5,.58],[.5,1]);L([0,.5],[.42,.5]);L([.58,.5],[1,.5])
    const poly=(l,ink,h)=>loose(ink,LEAVES,()=>{let r=l.map(p=>at(...p));if(area(r)<0)r.reverse();k.solid(r,Y,Y+h,{under:false})})
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])for(const e of [-1,1]){const p=(d,w)=>x?[.5+x*d,.5+e*w]:[.5+e*w,.5+y*d];L(p(.2,.05),p(.46,.05),.55);L(p(.46,.05),p(.46,.36),.55);L(p(.46,.36),p(.2,.05),.55);poly([p(.27,.08),p(.43,.08),p(.43,.24)],i4++%3?RED:'#7e9a55',.4)}
    // A Maltese, a Basque and a Languedoc cross, simplified, on beds of red flowers.
    for(const [s,t,r] of [[.5,.5,4.2],[.24,.74,2.9],[.76,.74,2.9],[.5,.22,2.6]]){const [x,z]=at(s,t);loose(RED,LEAVES,()=>k.solid(round(x,z,r+.5,12),Y,Y+.4,{under:false}));loose(BOX,LEAVES,()=>{for(let i=0;i<4;i++){const a=i*1.5708+.5,p=(d,e)=>[x+Math.cos(a+e)*d,z+Math.sin(a+e)*d];k.solid([p(.3,0),p(r,-.38),p(r*.82,0),p(r,.38)].reverse(),Y,Y+.85,{under:false})}})}
    for(const [s,t] of [[.12,.5],[.88,.5],[.5,.88],[.2,.2],[.82,.24]]){const [x,z]=at(s,t);loose(RED,LEAVES,()=>k.solid(round(x,z,1.7,6),Y,Y+.35,{under:false}))}
    // Orange trees in white boxes before the house.
    for(const [u,v,big] of [[60.7,23.3,1],[65.8,22.7,1],[71,22.3,1],[76.8,21.7,1],[82.2,21.3,1],[64.4,15.6,0],[70.3,12.6,0],[75.4,11.5,0],[79.8,10.6,0]]){const [x,z]=G.P(u,v),r=big?.72:.6;loose('#f0ede4',WOOD,()=>k.solid(round(x,z,r*1.2,4,17),Y+.12,Y+1.05,{under:false}));loose('#6a5a45',PLAIN,()=>k.cone(x,z,.07,.06,Y+1,Y+1.9,5));loose('#3f6430',LEAVES,()=>{k.cone(x,z,r*.8,r*1.35,Y+1.7,Y+2.3,8);k.cone(x,z,r*1.35,r*.9,Y+2.3,Y+2.9,8);k.cone(x,z,r*.9,.1,Y+2.9,Y+3.3,8)})}
    // The vine on its frame along the moat.
    for(const [a,b] of [[[-4.6,42],[14.6,79]],[[17,85],[38.5,122]]]){hedge(k,m,[a,b],1.3,Y+.9,Y+2.5,'#5a7c39');loose('#8a7a63',WOOD,()=>{const f=face(a,b);for(let u=0;u<f.long;u+=3){const [x,z]=f.at(u);k.beam([x,Y,z],[x,Y+1,z],.12)}})}
  })
}

/** The garden above the kitchen garden, with the wall and the pergola between them, and the rows of limes. */
function music({k,m,ground}){
  const {loose,block}=m,Y=2.5
  k.using(story(['Garden of music','Garten der Musik'],['The second room of the ornamental garden, one step higher than the kitchen garden.','Der zweite Raum des Ziergartens, eine Stufe höher als der Küchengarten.']),()=>{
    const T=[[-67.6,177],[27,127.4],[8.2,87.8],[-90.6,139]];k.using({ink:WALL,kind:ASHLAR,loose:true},()=>k.solid(T,-1.5,Y,{under:false,top:[SAND,CLOTH]}))
    const f=face([-90.6,139],[8.2,87.8]),stairs=[2.2,34.6,72.4,109]
    loose('#dcd2ba',PLAIN,()=>block(f,0,f.long,Y-.2,Y+.05,.16));for(let i=0;i<3;i++){const a=stairs[i]+2.6,b=stairs[i+1]-2.6;m.balustrade(f,a,b,Y,{h:.85,step:1.1,every:4.4,out:-.2});hedge(k,m,[f.at(a,-2.2),f.at(b,-2.2)],2,Y+1.6,Y+2.5,'#5a7c39');loose('#8a7a63',WOOD,()=>{for(let u=a;u<=b;u+=3.1)for(const o of [-1.4,-3]){const [x,z]=f.at(u,o);k.beam([x,Y,z],[x,Y+1.7,z],.11)}})}
    k.using({ink:'#ddd3ba',kind:ASHLAR,loose:true},()=>{for(const u of stairs)for(let i=0;i<7;i++)k.solid([f.at(u-1.9,.4+i*.42),f.at(u+1.9,.4+i*.42),f.at(u+1.9,-.4),f.at(u-1.9,-.4)],-.3,Y-(i+1)*Y/8)})
    const beds=[[[-64.9,148.6],[-70.7,137.5],[-84.1,144.5],[-76.4,159.1],[-66.6,154],[-68.4,150.5]],[[-60.2,157.5],[-63.8,159.3],[-65.6,155.8],[-75.4,160.9],[-67.7,175.5],[-54.4,168.5]],[[-58.4,156.5],[-52.6,167.6],[-39.3,160.6],[-47,146],[-56.8,151.1],[-54.9,154.7]],[[-63.1,147.7],[-59.6,145.8],[-57.7,149.4],[-47.9,144.2],[-55.6,129.6],[-68.9,136.6]]],step=[[0,0],[33.3,-17.2],[66.2,-34.6]]
    for(const [dx,dz] of step){
      const c=[-61.8+dx,152.8+dz];loose('#e0d6bd',PLAIN,()=>{const r=round(...c,1.9,4,17);k.band(r,0,k.lengthOf(r),-.3,0,Y,Y+.4)});loose('#7d9aa0',WATER,()=>k.lid(round(...c,1.7,4,17),Y+.3));loose('#e8eef0',WATER,()=>k.cone(...c,.08,.03,Y,Y+1.6,6))
      for(const b of beds){
        let r=b.map(([x,z])=>[x+dx,z+dz]);if(area(r)<0)r.reverse();loose('#456333',LEAVES,()=>k.band(r,0,k.lengthOf(r),-.8,0,Y,Y+.95))
        // Within: hedges like the strings of a lyre, lavender between them. The far corner is the one away from the basin.
        const far=r.reduce((a,p)=>Math.hypot(p[0]-c[0],p[1]-c[1])>Math.hypot(a[0]-c[0],a[1]-c[1])?p:a),i=r.indexOf(far),A=r[(i+1)%6],B=r[(i+5)%6],mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],e=mix(far,c,.72)
        loose('#5a7346',LEAVES,()=>k.solid(grow(r,-.9),Y,Y+.25,{under:false}));for(const p of [A,B])hedge(k,m,[mix(p,c,.1),mix(far,c,.32)],.6,Y,Y+.85,'#456333');hedge(k,m,[mix(far,c,.08),e],.6,Y,Y+.85,'#456333')
        for(const p of [A,B]){let s=[mix(mix(far,p,.2),c,.12),mix(mix(far,p,.72),c,.12),mix(mix(far,p,.4),c,.3)];if(area(s)<0)s.reverse();loose('#8c84b6',LEAVES,()=>k.solid(s,Y,Y+.5,{under:false}))}
        for(const p of [far,A,B]){const [x,z]=mix(p,c,.08);loose('#40602f',LEAVES,()=>{for(let j=0;j<3;j++)k.cone(x,z,.6-j*.13,.35-j*.12,Y+.6+j*.6,Y+1.2+j*.6,8)})}
      }
    }
  })
  // Limes clipped to long blocks on their trunks.
  k.using(story(['Rows of limes','Lindenreihen'],['Clipped lime trees close off the gardens like walls.','Geschnittene Linden schließen die Gärten wie Wände ab.']),()=>{
    for(const [a,b] of [[[-70,186],[31.5,133.4]],[[42.5,127.6],[95,101]],[[-24,172],[36,140.6]],[[47.5,134.6],[100,107.5]],[[-151,62],[-112,150]],[[-143,56],[-106,142]],[[-96,142],[-74,184]],[[57,40],[101,102]]]){
      const f=face(a,b),n=Math.max(1,Math.round(f.long/9));for(let i=0;i<n;i++){const p=[f.at(f.long*i/n),f.at(f.long*(i+1)/n)],y=ground(...f.at(f.long*(i+.5)/n));hedge(k,m,p,2.1,y+1.9,y+4.8,'#4f7038');loose('#6a5a45',PLAIN,()=>{for(const t of [.2,.7]){const [x,z]=f.at(f.long*(i+t)/n);k.cone(x,z,.14,.11,y-.4,y+2,6)}})}
    }
  })
}

export const castle=surveyed({
  id:'villandry',name:['Château de Villandry','Schloss Villandry'],place:['France','Frankreich'],spot:[.51437,47.34056],zero:47,survey:170,office:'fr',park:150,reach:200,themes:[['5',['Renaissance','Renaissance']]],
  soil:{uGrass:'#5b7340',uDry:'#76844f',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#d3c5a8',uWater:'#4c5f56'},
  clear:clearOf(BARE),
  land:(x,z,y)=>{
    // The ground is a grid of 2.5 m, so it stays below the walls and floors drawn here, also a step beyond them.
    if(!near(x,z))return y
    const e=(ring,d)=>within(ring,x,z)||edge(ring,x,z)<d
    if(within(COURT,x,z)&&edge(COURT,x,z)>2.6)return 1.8
    if(e(HOUSE,3))return within(LOVE,x,z)&&edge(LOVE,x,z)>1?1.6:-2
    if(e(UPPER,2))return within(UPPER,x,z)?.4:Math.min(y,1.8)
    if(within(ISLE,x,z)&&edge(ISLE,x,z)>2.6)return .7
    if(e(MOAT,2.6)&&!within(ISLE,x,z)||within(ISLE,x,z))return x<-62||z<-60&&x>-22?Math.min(y,within(MOAT,x,z)?-1.6:.2):-1.6
    if(e(KITCHEN,.5))return -.5
    if(e(MUSIC,1))return 1.8
    if(within(LOVE,x,z)||edge(SLOPE,x,z)<5.2)return 2.2
    return y},
  look:{loose:true,wall:['#ddd2bc',6],trim:'#e6dfcf',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency. The outline of the castle, the moat and many of the beds come from OpenStreetMap, the heights of roofs, court and terraces from the laser. Fronts, dormers, keep and chimneys are drawn by hand after photographs, to about half a metre; the gallery of the east wing is partly hidden on them and drawn like that of the west wing. The nine squares of the kitchen garden follow the aerial picture bed by bed, their planting changes twice a year. The figures of the love garden, the crosses and the music garden are simplified. The garden at the great basin, the herb garden and the sun garden are left as lawn and paths. The inside is missing.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts. Der Umriss des Schlosses, der Wassergraben und viele Beete folgen OpenStreetMap, die Höhen von Dächern, Hof und Terrassen dem Laser. Fronten, Gauben, Bergfried und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; die Bogenhalle des Ostflügels ist dort teils verdeckt und wie die des Westflügels gezeichnet. Die neun Quadrate des Küchengartens folgen Beet für Beet dem Luftbild, bepflanzt werden sie zweimal im Jahr neu. Die Figuren im Garten der Liebe, die Kreuze und der Garten der Musik sind vereinfacht. Der Garten am großen Becken, der Kräutergarten und der Sonnengarten bleiben Rasen und Wege. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with the gardens laid out again in the 20th century.','Das Schloss mit den im 20. Jahrhundert neu angelegten Gärten.']]],
  mini:{view:[[-2,7,-2],205,42,82],foot:-2.6},
  home:[[-20,3,20],228,21,130],
  sights:[[['Kitchen garden','Küchengarten'],[-52,0,42],205,38,120],[['West front over the moat','Westfront über dem Wassergraben'],[-13,9,8],243,7,66],[['Court of arcades','Hof der Bogenhallen'],[-1,7,-4],325,16,44],[['Keep','Bergfried'],[-6,12,20],205,8,52],[['Love garden','Garten der Liebe'],[24,3,42],140,42,66],[['From above','Von oben'],[-20,0,55],200,55,260]],
  story:[['Jean Le Breton, finance minister of Francis I, turned an old fortress into this house from 1532. He kept only its keep and set three wings around a court that opens to the valley, with galleries of arches and dormers, but no defences any more.','Jean Le Breton, Finanzminister Franz’ I., machte ab 1532 aus einer alten Burg dieses Haus. Er ließ nur den Bergfried stehen und setzte drei Flügel um einen Hof, der sich zum Tal öffnet, mit Bogenhallen und Gauben, aber ohne Wehranlagen.'],
    ['In 1754 the marquis of Castellane bought Villandry and modernised it. In 1906 it came to Joachim Carvallo and Ann Coleman. They gave the house back its Renaissance look and laid out the gardens anew between 1908 and 1924: the kitchen garden with its nine squares, the ornamental garden above the moat and the water garden at the top.','1754 erwarb der Marquis de Castellane Villandry und modernisierte es. 1906 kam es an Joachim Carvallo und Ann Coleman. Sie gaben dem Haus sein Gesicht der Renaissance zurück und legten von 1908 bis 1924 die Gärten neu an: den Küchengarten mit neun Quadraten, den Ziergarten über dem Wassergraben und ganz oben den Wassergarten.']],
  sources:[['Château de Villandry: the château','https://www.chateauvillandry.fr/chateau-gardens/discovering-the-chateau-de-villandry/the-chateau/?lang=en'],['Château de Villandry: the kitchen garden','https://www.chateauvillandry.fr/chateau-gardens/virtual-tour-of-the-gardens/the-kitchen-garden/?lang=en'],['Château de Villandry: love garden and garden of the crosses','https://www.chateauvillandry.fr/chateau-gardens/virtual-tour-of-the-gardens/the-ornamental-garden-first-salon-love-garden-and-garden-of-the-crosses/?lang=en'],['Château de Villandry on Google Arts & Culture','https://artsandculture.google.com/story/rAVxQFWmwWwhLQ']]
})
