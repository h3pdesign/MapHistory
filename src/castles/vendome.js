import {pave,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 119 m above the sea; the park within the walls lies at 1, the town below at -38.
const STONE='#cfc7b2',TRIM='#dcd4c0',OLD='#beb49d',DARK='#a0967f',ROCK='#c8bd9e',SLATES='#5e646c',LEAD='#87929a',GRASS='#78885a',SAND='#dccfaf'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-6,-30],[8,-30],[10,-17],[20,-17],[20,-43],[34,-43],[56,-36],[66,-32],[100,-20],[96,8],[94,30],[82,56],[66,63],[50,58],[37,42],[37,18],[50,10],[52,-12],[40,-24],[24,-16],[8,-12],[-6,-15]],[[14,56],[34,56],[34,72],[24,78],[14,72]]]
const COURT=[[[72,-21],[90,-12],[89,-6],[80,2],[66,3],[56,13],[47,19],[43,18],[54,10],[62,2],[66,-6]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]

function more(k,ground,p,data){COURT.forEach(r=>pave(data,r));k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m)}
  poitiers(kit);towers(kit);house(kit);terrace(kit);north(kit);south(kit);park(kit)
})}

function tools(k,m){
  const {loose,block}=m
  /** Small square holes that the scaffolds of the builders left. */
  const holes=(f,ys,step=2.4,from=.8,skip=()=>false)=>loose('#4a4238',PLAIN,()=>ys.forEach((y,i)=>{for(let u=from+(i%2)*step*.4;u<f.long-.3;u+=step)if(!skip(u,y))block(f,u,u+.18,y,y+.2,.02)}))
  const rimmed=(f,u,y,w,h,t=.18)=>loose(TRIM,PLAIN,()=>{block(f,u-w/2-t,u-w/2,y,y+h,.04);block(f,u+w/2,u+w/2+t,y,y+h,.04);block(f,u-w/2-t,u+w/2+t,y+h,y+h+.24,.05);block(f,u-w/2-t,u+w/2+t,y-.18,y,.1)})
  /** Points of an arc, bearings as on a compass. */
  const bow=(x,z,q,from,to,n)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)*Math.PI/180;return [x+Math.sin(a)*q,z-Math.cos(a)*q]})
  /** Part of a round tower: a wall between two radii. */
  const shell=(x,z,q,thick,from,to,n)=>[...bow(x,z,q,from,to,n),...bow(x,z,q-thick,from,to,Math.max(3,n-3)).reverse()]
  return {holes,rimmed,bow,shell}
}

/** The great tower with its flat side to the park. */
function poitiers({k,m,o,r,holes,rimmed,bow}){
  const {loose,block}=m,NW=[69.5,38.4],SW=[66.1,51.1],C=[73.3,46.1],R=7.05,Y=35
  k.using(story(['Poitiers tower','Turm von Poitiers'],['The strongest tower of the castle stands at the highest point of the walls. It was strengthened in the 14th century. Towards the enemy it is round, towards the yard flat. A small turret covers the end of its stair.','Der stärkste Turm der Burg steht an der höchsten Stelle der Mauern. Er wurde im 14. Jahrhundert verstärkt. Zum Feind hin ist er rund, zum Hof hin flach. Ein Türmchen deckt das Ende seiner Treppe.']),()=>{
    const ring=[NW,...bow(...C,R,14,192,30),SW],w=face(NW,SW),n=face(bow(...C,R,14,15,1)[0],NW),s=face(SW,bow(...C,R,192,193,1)[0]),win=[],add=(f,u,y,a,h,back='dark')=>{win.push([f.at(u),y,'rect',a,h,.8,back]);rimmed(f,u,y,a,h)}
    add(w,4.6,30.8,.9,1.9);add(w,9.6,28,.7,1.2);add(w,2.2,31,.35,.8);add(w,8,21.4,.7,1.6);add(w,5.4,14.2,1,2.3);add(w,10.4,18,.6,1.2);add(n,3.7,27.6,.8,1.1);add(n,3.9,17,.5,1.1);add(s,3,24,.6,1.3);for(const [b,y,h] of [[62,31.6,1.5],[118,30.4,1.5],[95,20,1.3],[150,26,1.3]]){const f=side(...C,R,b,.62);win.push([f.at(.31),y,'rect',.55,h,.7,'dark'])}
    k.solid([...ring].reverse(),-3,Y,{openings:win});holes(w,[4,7,10,12.6,16.6,20,23.6,26,29.4,33.6],2.7,1.1,(u,y)=>win.slice(0,6).some(q=>Math.abs((q[0][0]-w.at(0)[0])*w.d[0]+(q[0][1]-w.at(0)[1])*w.d[1]-u)<.9&&y>q[1]-.4&&y<q[1]+q[4]+.4));holes(n,[11,15,19.6,23,30],1.7,.8)
    loose(TRIM,PLAIN,()=>{for(let i=0;i<36;i++){const f=side(...C,R,16+i*4.95,.3);block(f,0,.3,Y-1.1,Y-.75,.2,-.1,.06);block(f,0,.3,Y-.75,Y-.35,.4)}for(const u of [.6,1.5,2.4,3.3]){block(n,u,u+.3,Y-1.1,Y-.75,.2,-.1,.06);block(n,u,u+.3,Y-.75,Y-.35,.4)}});m.quoins(w,0,1,Y-.6,{ink:TRIM,w:.8,h:.55,out:.03});m.quoins(w,w.long,14,Y-.6,{ink:TRIM,w:.8,h:.55,out:.03})
    // A cross-shaped slit towards the town.
    loose('#3b352e',PLAIN,()=>{const f=side(...C,R,38,1);block(f,.44,.56,22,24,.02);block(f,.2,.8,23,23.14,.02)})
    // The thin roof laid over the ruin.
    const over=[[NW[0]-.3,NW[1]-.5],...bow(...C,R+.75,12,194,30),[SW[0]-.6,SW[1]+.4]].reverse();k.using({ink:'#6f6a62'},()=>k.solid(over,Y-.35,Y-.05));k.using({ink:'#c9ccca'},()=>k.solid(over,Y-.05,Y+.3,{top:['#cfd2d0',CLOTH]}));loose('#8e9698',PLAIN,()=>{for(let i=0;i<13;i++){const u=.5+i;const a=w.at(u,.1);k.beam([a[0],Y+.3,a[1]],[...[w.at(u,-1.7)[0],Y+1.1,w.at(u,-1.7)[1]]],.06)}const a=w.at(4.6,-.2),b=w.at(12.8,-.2),c=w.at(12.8,-1.8),d=w.at(4.6,-1.8);k.quad(at(a,Y+.35),at(b,Y+.35),at(c,Y+1.15),at(d,Y+1.15));k.quad(at(d,Y+1.15),at(c,Y+1.15),at(b,Y+.35),at(a,Y+.35))})
    const [x,z]=[70.9,40.4];k.solid(round(x,z,1.35,20),Y-1,38.2);loose(TRIM,PLAIN,()=>k.cone(x,z,1.42,1.5,38,38.3,20));m.cupola(x,z,[[1.45,38.3],[1.3,39],[.85,39.6],[.02,39.95]],{n:16,ink:'#8d9294'});loose('#4a525b',IRON,()=>{k.cone(x,z,.05,.03,39.8,42.6,6);for(const d of [0,1])k.quad([x,41.5,z],[x+1.2,41.7,z],[x+1.2,42.1,z],[x,42.2,z].map((v,i)=>v+(i===2?d*.02:0)))})
    // Foot and lower walls on the side of the yard.
    k.using({ink:OLD},()=>{r.wall([[69.9,37.4],[72.2,38.2],[69.8,46],[67.4,45.6],[66,42.4]],[[70,38,13],[68,42,12],[68,45.6,14]],{rag:.6,foot:-2,step:1,seed:3});r.line([69.4,37.6],[65.6,40.4],1,[[69,38,8],[65.6,40.4,4]],{rag:.7,foot:-2,seed:4})})
  })
  k.using({...story(['Curved wall','Geschwungene Mauer'],['This wall swings from the tower to the south-west. Its broken end shows a niche.','Diese Mauer schwingt vom Turm nach Südwesten. Ihr abgebrochenes Ende zeigt eine Nische.'])},()=>{
    r.wall([[66.1,50.6],[70.4,52.6],[69.2,57.2],[66.8,61.2],[59.2,60.2],[59.2,58.2],[63.4,56.8],[65.4,54.4]],[[68,52,25.6],[67,56,24.6],[62,59.4,25.6],[59.4,59.6,24.4]],{rag:.35,step:1,foot:8,seed:7,windows:[[59.2,59.2,17.6,1,2.4,'rect','dark',.6],[65.8,52.4,15.6,.8,2,'rect','dark',.7]]})
  })
  // Fallen pieces of the wall lie on the slope.
  k.using({...story(['Fallen masonry','Herabgestürztes Mauerwerk'],['Great pieces of curved wall lie on the slope below the tower.','Große Stücke einer gerundeten Mauer liegen auf dem Hang unter dem Turm.']),ink:TRIM},()=>{
    for(const [x,z,y,l,q,seed] of [[60.4,52.6,12.6,5.4,3.6,1],[56.4,50.8,10.2,5.6,3.4,2],[55,44.6,6.6,2.4,2,3]]){const rows=[];for(let j=0;j<=3;j++){const s=(j/3-.5)*l,ring=[];for(let i=0;i<=8;i++){const a=(-62+i*15.5)*Math.PI/180,e=q*(1+.05*Math.sin(i*3+j*2+seed));ring.push([x+s*.92-Math.sin(a)*e*.38,y+Math.cos(a)*e*.75-1.2+s*.22,z+s*.38+Math.sin(a)*e*.92])}for(let i=8;i>=0;i--){const a=(-62+i*15.5)*Math.PI/180,e=q*.62;ring.push([x+s*.92-Math.sin(a)*e*.38,y+Math.cos(a)*e*.75-1.2+s*.22,z+s*.38+Math.sin(a)*e*.92])}rows.push(ring)}k.sweep(rows)}
  })
}

/** Three high stumps of two round towers over the broken wall along the park. */
function towers({k,m,r,holes,shell}){
  const {loose,block}=m
  k.using(story(['Ruined eastern towers','Zerstörte Osttürme'],['The walls of the 12th century had round towers on the outer side. Pieces of two of them still rise twenty metres over the park. Behind the broken wall lay rooms of the house of the counts.','Die Mauern des 12. Jahrhunderts hatten Rundtürme an der Außenseite. Stücke von zweien ragen noch zwanzig Meter über den Park. Hinter der zerbrochenen Wand lagen Räume des gräflichen Wohnbaus.']),()=>{
    r.wall(shell(88.2,12.6,4.8,2.3,-6,172,12),[[87.6,7.8,10.2],[92,10.4,9],[92.4,14,11.6],[90.6,16.4,14],[88,17.4,15]],{rag:.7,step:.9,foot:-9,seed:21});r.wall(shell(83.4,24.8,4.7,2.2,42,226,12),[[86.6,21.4,13],[88,25,13.6],[86.4,28.4,15],[80,28.4,14]],{rag:.7,step:.9,foot:-2,seed:22})
    r.wall([[86,14],[90.4,12.8],[92,14.8],[91,16.8],[88.6,18],[86.4,17.4]],21.4,{rag:.55,step:.8,foot:6,seed:23,windows:[[86.2,15.6,14.6,.5,.9,'rect','dark',.5]]});r.wall([[84.9,20.6],[86.6,20],[88.1,22.8],[87.6,25],[85.3,24.6]],20.8,{rag:.5,step:.7,foot:6,seed:24});r.wall([[79.4,26.4],[85.8,26],[87.2,27.8],[84.4,29.8],[79.8,29.6]],20.2,{rag:.45,step:.8,foot:6,seed:25,windows:[[81.8,26.3,15.6,1.5,2.7,'round','wall',.9]]})
    // Dressed corners of the stumps.
    loose(TRIM,PLAIN,()=>{const a=face([86,14],[86.4,17.4]),b=face([90.4,12.8],[86,14]);block(a,0,a.long,14.2,14.5,.12);block(b,0,b.long,14.2,14.5,.12);const c=face([85.8,26],[79.4,26.4]);m.arch(c,4,15.6,17.55,.78,.25,.05,10)})
    r.wall([[84,3.6],[87.2,4],[87.8,8.4],[84.8,9.8],[83,9.2]],[[85,4.4,11.2],[87,7,10.4],[84,9,9]],{rag:.8,step:.7,foot:-4,seed:26,windows:[[83.6,6.4,5.6,.7,1.3,'rect','dark',.6]]})
  })
  k.using({...story(['Broken wall along the park','Zerbrochene Wand am Park'],['Behind this wall were rooms on several floors. The holes of the beams and doorways cut into the rock can still be seen.','Hinter dieser Wand lagen Räume auf mehreren Geschossen. Balkenlöcher und in den Fels gehauene Türen sind noch zu sehen.']),ink:ROCK,kind:RUBBLE},()=>{
    const line=[[83.4,9.6],[80.6,16],[77.6,22.6],[75.8,28],[73.8,32.6],[71.8,38]];r.wall([...line,[75.4,39.4],[78.4,32],[80.4,29.4],[84.6,28],[87,24],[86.4,18],[88.6,12],[87.6,8.6]],[[83,10,7.4],[81,15.4,9.6],[79,19.6,12.6],[77,24,13.4],[75.8,28,13],[75,31,12],[73.4,34,9.4],[72,37.6,10.4],[80,24,14],[85,15,13.4],[84,22,14.4]],{rag:.7,step:1.1,foot:-2,seed:31,windows:[[79.4,18.8,.9,1.5,2.2,'rect','dark',1.2],[76.9,24.8,1.2,1.1,1.7,'rect','dark',1.2],[74.6,30.8,1,1,1.8,'rect','dark',1],[78.6,20.6,6.6,1,1.2,'rect','dark',.8],[76.6,25.6,7.4,1.4,1.6,'segment','wall',.6],[82.2,12.4,3,.8,1.2,'rect','dark',.7]]})
    const f=face(line[1],line[2]),g=face(line[2],line[3]),h=face(line[3],line[5]);holes(f,[3.8,5.2,8.8,10.6],.95,.6);holes(g,[4.2,6.2,9.8,11.4],1.1,.5);holes(h,[3.6,5.6,7.4],1.3,.6);k.using({ink:STONE,kind:ASHLAR},()=>{r.wall([f.at(.6,.5),f.at(1.6,.5),f.at(1.6,-1),f.at(.6,-1)],11.6,{rag:.8,step:.6,foot:-1,seed:33});r.wall([f.at(6.2,.35),f.at(7.2,.35),f.at(7.2,-1),f.at(6.2,-1)],10.6,{rag:.9,step:.6,foot:-1,seed:34})})
    r.line([76.6,18],[81,19],1.6,[[77,18,8.6],[80.6,19,12]],{rag:.7,foot:-1,step:.8,seed:35})
  })
  k.using({ink:'#54713a',kind:LEAVES,loose:true},()=>{for(const [x,z,y,q] of [[79.6,26,13.4,1.5],[78,29.4,13,1.3],[81.4,22.6,13.8,1.4],[84.6,17.4,13.2,1.2],[76.4,33.4,11,1.1]]){k.cone(x,z,q*.6,q,y,y+q*.6,8);k.cone(x,z,q,q*.35,y+q*.6,y+q*1.4,8)}})
}

/** The house with the slate roof on the northern wall and the open rooms behind it. */
function house({k,m,o,r,rimmed}){
  const {loose,block}=m,A=[64,-28],B=[73.6,-23],C=[69.7,-14.9],D=[59.9,-20.2]
  k.using(story(['House on the wall','Haus auf der Mauer'],['A tall house with a slate roof stands on the northern wall. Towards the town it shows four floors.','Ein hohes Haus mit Schieferdach steht auf der Nordmauer. Zur Stadt hin zeigt es vier Geschosse.']),()=>{
    const n=face(B,A),e=face(C,B),w=face(A,D),s=face(D,C),Y=5.2,O=[...o.cross(n,2.9,.3,1.35,2.9,{kind:'round',n:2,cross:[],post:.12,panes:4}),...[[2.7,-3.5,1,1.5],[7.6,-3.4,1.2,1.7],[2.8,-6.2,.95,1.5],[8.2,-6,.75,1.6]].flatMap(([u,y,a,h])=>o.cross(n,u,y,a,h,{n:2,cross:[],post:.08,panes:3})),...[[4.8,-9.2,1.15,1.6],[4.8,-11.4,1.3,1.9]].flatMap(([u,y,a,h])=>o.cross(n,u,y,a,h,{n:2,cross:[.5],post:.1,panes:0}))]
    O.push(...o.cross(e,5,.5,1.1,2.4,{kind:'round',n:1,cross:[],panes:3}),[s.at(2.6),1,'rect',1.1,2.3,.3,'door'],[w.at(4),-3,'rect',.8,1.4,.4,'pane'],[w.at(5),1.6,'rect',.9,1.6,.4,'pane'],[e.at(3),1,'rect',1,2.2,.3,'door']);k.solid([D,C,B,A],-15,Y,{openings:O});for(const f of [n,e,w,s])o.lines(f,[[Y-.35,.35,.28]]);for(const f of [n,e,w])for(const u of [0,f.long])m.quoins(f,u,f===n?-13:1,Y-.4,{w:.6,h:.45,out:.03});k.using({ink:DARK},()=>k.solid([[60.3,-20.4],[69.5,-15.6],[73.8,-23.1],[64,-28.3]],-16,-11.6,{out:.5}))
    o.hip([C,B,A,D],[68.6,-20.4],[65.2,-22.2],Y,9.3,{over:.4});k.box({x:72.2,z:-22.4,ux:.88,uz:.47,turn:118},1.2,.8,5,8.6)
  })
  k.using({...story(['Open rooms','Offene Räume'],['Low walls of older buildings behind the house are covered against the rain.','Niedrige Mauern älterer Bauten hinter dem Haus sind gegen den Regen abgedeckt.']),ink:OLD},()=>{
    const E=[64.2,-2.4],F=[54.6,-6.6],w=(a,b,y,s,t=.7)=>r.line(a,b,t,y,{rag:.25,step:1.2,foot:-2,seed:40+s});w(D,F,3.2,1);w(F,E,2.4,2);w(E,C,2.8,3);w([62.6,-17.8],[57.6,-7.6],2.6,4,.5);w([58.4,-13.4],[66.8,-9.2],2.2,5,.5);loose('#aeb8b8',PLAIN,()=>{for(const q of [[[60.6,-18.8],[62.6,-18],[60.6,-14.2],[58.6,-15]],[[58.2,-14],[61,-12.8],[58.6,-7.8],[56.2,-8.8]],[[64,-16.2],[68.6,-13.8],[65.6,-8],[61.4,-10]]])k.solid(q.reverse(),1.9,2.1)});loose('#d8c08c',CLOTH,()=>k.cone(62.6,-7.8,1,1,1,1.7,18));k.using({ink:'#8f8872'},()=>k.solid([[74.4,-17.6],[81.6,-14],[79,-8.2],[71.6,-12]].reverse(),.4,1.6,{top:['#9aa07a',CLOTH]}))
  })
}

/** The terrace above the town with its projecting block. */
function terrace({k,m,r}){
  const {loose}=m
  k.using({...story(['Terrace','Terrasse'],['From the terrace on the northern wall one looks over the whole town and the abbey of the Trinity.','Von der Terrasse auf der Nordmauer blickt man über die ganze Stadt und die Abtei der Dreifaltigkeit.']),ink:OLD},()=>{
    k.using({ink:'#b3a48c',kind:RUBBLE},()=>r.line([73.4,-22.6],[90.6,-13.6],1,1.9,{rag:.1,foot:-13,step:2,seed:51}));const q=[[90,-11.4],[95.4,-9.8],[98.6,-16.8],[91.4,-19.6]];k.using({ink:STONE},()=>{k.solid(q,-14,1,{top:[SAND,CLOTH],out:.5});for(let i=1;i<4;i++){const f=face(q[i],q[(i+1)%4]);if(i<3)k.solid([f.at(0),f.at(f.long),f.at(f.long,-.5),f.at(0,-.5)],.9,2)}});loose(TRIM,PLAIN,()=>{for(let i=0;i<3;i++){const f=face(q[i],q[i+1]);m.ledge(f,0,f.long,-1.4,.35,.2)}})
    r.line([91.4,-10],[89.4,-2],1.6,.9,{rag:.2,foot:-9,seed:52});r.line([89.4,-2],[88.4,5],1.7,[[89.4,-2,.9],[88.4,4,2.4]],{rag:.5,foot:-9,seed:53})
  })
}

/** Towers and walls above the town, west of the house. */
function north({k,m,o,r,holes,rimmed,shell}){
  const {loose,block}=m
  k.using(story(['Stump above the ramp','Turmstumpf über der Rampe'],['Of the towers over the ramp only the lower parts are left. In the 17th century César de Vendôme laid the ramp that leads from the town to the castle.','Von den Türmen über der Rampe blieben nur die unteren Teile. Die Rampe von der Stadt zur Burg ließ César de Vendôme im 17. Jahrhundert anlegen.']),()=>{
    r.wall([[47,-24.8],[46.8,-30],[48.6,-32.4],[52,-33],[54.4,-30.4],[54.8,-28.4],[53.4,-23.8],[51.6,-24.2],[52.6,-28.4],[51.4,-30],[49,-30],[48.6,-24.6]],[[47.6,-25,5.4],[47.8,-30.6,5.6],[50.4,-32,5.8],[53,-31,9],[54,-28,6.4],[52.6,-24,3.6]],{rag:.55,step:.8,foot:-16,seed:61,windows:[[53.4,-31.6,3.4,.6,1.1,'rect','dark',.6],[48.2,-31.8,2.6,.7,1.2,'rect','dark',.8],[48,-31.6,-1.2,.7,1.2,'rect','dark',.8],[48.1,-31.7,-4,.5,.6,'rect','dark',.8],[53.8,-31.2,-2,.4,1,'rect','dark',.8]]});k.using({ink:DARK},()=>k.solid([[47,-25],[53.8,-24.4],[55,-28.4],[54.6,-30.6],[52.2,-33.2],[48.4,-32.6],[46.7,-30]],-17,-7.4,{out:.8}));k.solid([[48.6,-24.8],[51.8,-24.4],[52.8,-28.4],[51.4,-30],[49,-30]],-10,1.2)
  })
  k.using(story(['Square tower','Viereckiger Turm'],['The square tower at the bend of the northern wall has a flat top today.','Der viereckige Turm am Knick der Nordmauer hat heute eine ebene Krone.']),()=>{
    const q=[[21.4,-33.4],[30.6,-32.6],[32.4,-38.6],[23.6,-41.6]],n=face(q[2],q[3]),w=face(q[3],q[0]),O=[[n.at(3.8),-.6,'rect',1,2,.6,'dark'],[n.at(4),-6.2,'rect',.8,2.2,.6,'dark'],[w.at(4),-1,'rect',.9,1.6,.6,'dark']];rimmed(n,3.8,-.6,1,2);rimmed(n,4,-6.2,.8,2.2);k.solid(q,-17,3,{openings:O,top:['#b49c7c',CLOTH]});for(const [i,y] of [[1,3.8],[2,4.2],[3,4],[0,3.6]]){const f=face(q[i],q[(i+1)%4]);r.wall([f.at(0),f.at(f.long),f.at(f.long,-1),f.at(0,-1)],y,{rag:.3,step:1.1,foot:2.9,seed:62+i})}m.quoins(n,0,-14,2.6,{w:.7,h:.5,out:.03});m.quoins(n,n.long,-14,2.6,{w:.7,h:.5,out:.03});holes(n,[-3,-8.4,-11],2.3,1)
  })
  k.using({...story(['Northern wall','Nordmauer'],['The wall of the 12th century follows the edge of the rock above the town.','Die Mauer des 12. Jahrhunderts folgt der Felskante über der Stadt.']),ink:STONE},()=>{
    r.line([32,-38.4],[40,-35.6],1.4,-3.2,{rag:.15,foot:-17,step:1.4,seed:71});r.line([40,-35.6],[47.4,-31.6],1.4,-3.3,{rag:.2,foot:-16,step:1.4,seed:72});r.line([54.4,-29],[62,-25],1.3,[[54.4,-29,-3.4],[62,-25,-3]],{rag:.3,foot:-15,seed:73})
    k.using({ink:'#bdaf97'},()=>{const s=[43.6,-27.6],e=[30.8,-32.2];r.line(s,e,1,[[43.6,-27.6,.6],[36,-30.4,1.6],[31,-32,1.8]],{rag:.25,foot:-5,seed:74,windows:[[33.8,-31.6,-2.6,1.4,2.6,'rect','dark',.6],[37.4,-30.4,-2.4,1.6,1.5,'round','dark',.6],[40.6,-29.2,-1.8,1.1,1.8,'rect','wall',.4]]});const f=face(s,e);rimmed(f,10.5,-2.6,1.4,2.6)})
    r.line([23.4,-41],[8,-43],1.2,[[23,-41,-3],[8,-43,-4]],{rag:.35,foot:-17,seed:75});r.line([8,-43],[-1,-44.4],1.1,-3.4,{rag:.2,foot:-15,seed:76});const l=[[-1,-44.4],[-15,-46.6],[-30,-42],[-42,-30],[-50,-12],[-52,3],[-48,20],[-40,32],[-25,43]],y=[-3.6,-3.4,-2.4,-2,-2,-1.4,-.4,.3,.6];k.using({ink:DARK,kind:RUBBLE},()=>{for(let i=0;i<8;i++)r.line(l[i],l[i+1],.9,[[...l[i],y[i]],[...l[i+1],y[i+1]]],{rag:.12,foot:-13,step:2,seed:77+i})})
  })
  // A roofless building by the path.
  k.using({ink:OLD},()=>{r.line([7.4,-26],[6,-18.4],1.4,[[7.4,-26,7.4],[6.6,-22,8.6],[6,-18.4,6.6]],{rag:.7,foot:-3,seed:91});r.line([-3.6,-20.4],[5.6,-18.4],1,3.4,{rag:.4,foot:-2,seed:92,windows:[[1,-18.8,.4,1.2,2.2,'rect','dark',.6]]});k.solid([[-3.8,-20.6],[4.9,-18.9],[6.4,-26],[-2.4,-27.2]],-5,3.4);o.hip([[4.9,-18.9],[6.4,-26],[-2.4,-27.2],[-3.8,-20.6]],[5.6,-22.4],[0,-23.4],3.4,7.6,{over:.25,gables:[1,0]})})
}

/** The half-open round tower on the southern hill. */
function south({k,r,shell}){
  k.using(story(['South-west round tower','Runder Südwestturm'],['On the hill in the south one half of a round tower still stands. It guarded the side where the plateau goes on without a slope.','Auf der Anhöhe im Süden steht noch die Hälfte eines Rundturms. Er bewachte die Seite, auf der die Hochfläche ohne Abhang weitergeht.']),()=>{
    r.wall(shell(26.6,64.4,4.35,1.3,78,292,22),[[30.4,64,24.6],[28,68,26.4],[24.6,68,26.2],[22.6,65.4,22.4],[22.4,63,18.6]],{rag:.5,step:.8,foot:6,seed:101,windows:[[29.4,67.7,23,.8,1.1,'rect','dark',.8],[30.2,66.8,17.4,.6,.7,'rect','dark',.8],[27.4,68.8,20.6,.5,1.1,'rect','dark',.8],[23.6,67.6,16.6,.6,1,'rect','dark',.8]]});r.wall(shell(26.6,64.4,4.3,1.3,-66,76,14),[[25,60.4,16],[29,61,17.6],[30.4,63,20.4]],{rag:.6,step:.8,foot:7,seed:102})
  })
  k.using({ink:OLD,kind:RUBBLE},()=>{r.line([18,59.4],[32,57.2],.7,[[18,59.4,15],[32,57.2,15.6]],{rag:.2,foot:8,step:1.6,seed:103});r.line([32,57.2],[48,55.8],.6,[[32,57,15.6],[48,55.8,14.8]],{rag:.15,foot:9,step:1.6,seed:104});r.line([48,57.6],[59.4,59.6],.7,16.4,{rag:.2,foot:11,step:1.4,seed:105})});
}

function park({k,m,p,ground}){
  const {loose}=m
  k.using(story(['Cedar of 1807','Zeder von 1807'],['The cedar of Lebanon was planted in 1807, when the ruins became a pleasure park.','Die Libanonzeder wurde 1807 gepflanzt, als die Ruinen zu einem Lustgarten wurden.']),()=>{
    const [x,z]=[50.6,30.4];loose('#75665a',WOOD,()=>{k.cone(x,z,1.5,.9,0,15,12);for(let i=0;i<15;i++){const a=i*2.4,y=10+i*1.1,d=9.5-Math.abs(i-5)*.35;k.beam([x,y-4.4,z],[x+Math.cos(a)*d,y+.4,z+Math.sin(a)*d],.42)}})
    loose('#6f8263',LEAVES,()=>{for(let i=0;i<64;i++){const a=i*2.4,l=i/63,y=8.6+l*21,wide=l<.3?.8+l*.66:1-((l-.3)/.7)**1.8*.92,d=wide*9.6*(.35+.65*((i*5)%7)/6),q=3.1+((i*7)%5)*.32-l*.7,cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d,e=((i*3)%5)*.25;k.cone(cx,cz,q*.5,q,y+e,y+e+.45,8);k.cone(cx,cz,q,q*.4,y+e+.45,y+e+1.5,8)}})
  })
  // The weeping beech before the wall.
  const [x,z]=[68.6,25.4];loose('#5f7a45',LEAVES,()=>{for(const [a,b,h,q] of [[0,0,13.6,3.1],[2.4,1.8,11,2.3],[-2.2,1.6,10.4,2.2],[-1,-2.2,9.6,2.1],[2.4,-1.4,10,2]]){k.cone(x+a,z+b,q*1.05,q*.95,1.4,h*.75,11);k.cone(x+a,z+b,q*.95,.3,h*.75,h,11)}})
  for(const [a,b,h] of [[70,14,1.7],[73,21,3.4],[70.8,29.6,3],[79.6,12,3.6],[45,-2,8],[41,2,5],[33,-26,8],[27,-27,8],[36,-22,7],[42,-22,13],[49,-19,13],[44,-17,11],[13,-33,14],[9,-37,10],[17,-36,12],[-8,-21,15],[60,-34,5],[72,-30,6],[82,-24,6],[88,-24,6],[100,-12,7],[96,0,6],[96,10,5],[42,46,9],[60,46,12],[47,48,8]])p.tree(a,b,{kind:'round',h,ink:['#54713a','#5f7a42','#4d6a38'][h*10%3|0]})
  // Stones of the ruin laid out on it.
  loose('#c9bfa8',ASHLAR,()=>{for(let i=0;i<16;i++){const a=68+(i%4)*1.5+(i%3)*.3,b=1.4+(i>>2)*2.4,y=ground(a,b);k.box({x:a,z:b,ux:Math.sin(i),uz:-Math.cos(i),turn:i*57.3},1.4,.8,y-.2,y+.55)}})
}

export const castle=surveyed({
  id:'vendome',name:['Castle of Vendôme','Burg Vendôme'],place:['Vendôme, France','Vendôme, Frankreich'],spot:[1.0653,47.7891],zero:119,survey:210,office:'fr',park:110,reach:160,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),land:(x,z,y)=>x>76&&x<94&&z>4&&z<33?Math.min(y,Math.max(7,13-Math.max(0,Math.abs(x-83.5)-4))):y,
  woods:[250,.03],look:{loose:true,wall:['#e0d8c6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.5,every:18,story:6},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the places and heights of the tower of Poitiers, the ruined towers and the northern walls. The fronts to the park and to the town are drawn by hand after photographs. Estimated are the outer side in the east, which trees hide, the round tower in the south, the rooms behind the house and the parts on private ground in the north-west. The ramparts in the woods to the south are not drawn. Which small towers stood where is not always known.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe des Turms von Poitiers, der zerstörten Türme und der Nordmauern. Die Seiten zum Park und zur Stadt sind von Hand nach Fotografien gezeichnet. Geschätzt sind die Außenseite im Osten, die Bäume verdecken, der Rundturm im Süden, die Räume hinter dem Haus und die Teile auf Privatgrund im Nordwesten. Die Wälle im Wald südlich davon sind nicht gezeichnet. Wo welche kleinen Türme standen, ist nicht immer bekannt.'],
  stages:[[2026,['Today','Heute'],['The ruins in their park above the town.','Die Ruinen in ihrem Park über der Stadt.']]],
  mini:{view:[[76,8,14],292,16,120],foot:-3},home:[[62,3,4],338,17,140],
  sights:[[['Ruins from the park','Ruinen vom Park'],[80,11,23],314,2,46],[['Poitiers tower','Turm von Poitiers'],[73,21,44],343,-6,46],[['From the town','Von der Stadt'],[56,2,-14],2,1,140],[['House and northern towers','Haus und Nordtürme'],[50,-3,-28],358,8,62],[['Curved wall and fallen stones','Geschwungene Mauer und Trümmer'],[63,16,52],268,5,44],[['Round tower in the south','Rundturm im Süden'],[27,17,64],200,2,40],[['From above','Von oben'],[55,0,10],330,52,170]],
  story:[['The first fortified place of the 11th century was a square keep at the north-west tip of the rock. The walls, partly still visible, were built in the 12th century. The church of Saint-Georges within the walls held the tombs of the counts and dukes of Vendôme. In 1458 Charles VII held a court of justice here in which the duke of Alençon was convicted.','Der erste befestigte Platz des 11. Jahrhunderts war ein viereckiger Turm an der Nordwestspitze des Felsens. Die Mauern, zum Teil noch sichtbar, entstanden im 12. Jahrhundert. Die Kirche Saint-Georges in der Burg barg die Gräber der Grafen und Herzöge von Vendôme. 1458 hielt Karl VII. hier Gericht und ließ den Herzog von Alençon verurteilen.'],
    ['In November 1589 Henry IV besieged and took castle and town from the Catholic League. His parents, Jeanne d’Albret and Antoine de Bourbon, lay buried in Saint-Georges. The castle came to the crown in 1712, was neglected and sold in 1791; the church was attacked in 1793 and later pulled down. Since 1935 hedges of yew show its outline. In March 2001 a tower and a piece of the wall collapsed.','Im November 1589 belagerte Heinrich IV. Burg und Stadt und nahm sie der Katholischen Liga ab. Seine Eltern, Jeanne d’Albret und Antoine de Bourbon, lagen in Saint-Georges begraben. 1712 fiel die Burg an die Krone, verkam und wurde 1791 verkauft; die Kirche wurde 1793 verwüstet und später abgetragen. Seit 1935 zeigen Eibenhecken ihren Umriss. Im März 2001 stürzten ein Turm und ein Stück der Mauer ein.']],
  sources:[['Ministry of Culture and Town of Vendôme: Laissez-vous conter Vendôme (French, PDF)','https://www.culture.gouv.fr/Media/medias-creation-rapide/Laissez-vous-conter-Vendome.pdf']]
})
