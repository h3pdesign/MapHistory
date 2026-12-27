import {pave,surveyed} from './survey.js'
import {face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,frame,GLASS,grow,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 90 m above the sea, a little below the yard; the keep stands on a mound of 5 to 7 m, the street of the town lies at -19.
const STONE='#c8c0ae',TRIM='#ddd6c5',OLD='#bfb7a5',DARK='#a39c8c',SLATES='#5e646c',LEAD='#87929a',GRASS='#78885a',SAND='#c4b793'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-92,2],[-60,2],[-20,-12],[14,-16],[18,18],[10,40],[9,57],[2,68],[-30,68],[-34,44],[-60,54],[-72,54],[-92,20]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
const north=(z,a,b)=>Object.assign(face([b,z],[a,z]),{c:x=>b-x}),south=(z,a,b)=>Object.assign(face([a,z],[b,z]),{c:x=>x-a}),east=(x,a,b)=>Object.assign(face([x,b],[x,a]),{c:z=>b-z}),west=(x,a,b)=>Object.assign(face([x,a],[x,b]),{c:z=>z-a})
const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m,o)}
  keep(kit);chemise(kit);curtain(kit);terrace(kit);tower(kit);church(kit);yard(kit)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** A wall along a line of places, its foot below, its top at `y` and a flat stone on it. */
  const kerb=(line,foot,y,{t=.6,ink=OLD,kind=ASHLAR,cap=true,out=0}={})=>{for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),a=f.at(-.02),b=f.at(f.long+.02),c=f.at(f.long+.02,-t),d=f.at(-.02,-t);k.using({ink,kind},()=>k.solid([a,b,c,d],foot,y,{out}));if(cap)loose(TRIM,PLAIN,()=>block(f,-.05,f.long+.05,y,y+.16,.08,-t-.08))}}
  /** A round arch of cut stones with its sides around an opening. */
  const frameOf=(f,u,y,w,h,t=.24)=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((h-w/2)/.5)),e=(h-w/2)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const l=i%2?t*1.7:t;block(f,s<0?u-w/2-l:u+w/2,s<0?u-w/2:u+w/2+l,y+i*e+.02,y+(i+1)*e-.02,.04)}m.arch(f,u,y+h-w/2,y+h-w/2,w/2,t,.05,10)})
  /** Small square holes that the scaffolds of the builders left. */
  const holes=(f,ys,step=2.4,from=.8,skip=()=>false)=>loose('#3b352e',PLAIN,()=>ys.forEach((y,i)=>{for(let u=from+(i%2)*step*.4;u<f.long-.4;u+=step)if(!skip(u,y))block(f,u,u+.2,y,y+.22,.02)}))
  return {kerb,frameOf,holes}
}

/** The keep with its flat buttresses and the turret at its south-west corner. */
function keep({k,m,o,r,frameOf,holes}){
  const {loose,block}=m,W=-9.3,E=5.9,N=-4.4,S=10.5,Y=28.3
  k.using(story(['Keep','Bergfried'],['Hugh I of Amboise had this square keep built of stone from about 1110. Its walls are nearly three metres thick at the foot. King Henry IV had it lowered by about four metres after 1589.','Hugo I. von Amboise ließ diesen viereckigen Bergfried ab etwa 1110 aus Stein bauen. Seine Mauern sind am Fuß fast drei Meter dick. König Heinrich IV. ließ ihn nach 1589 um etwa vier Meter kürzen.']),()=>{
    const out=box(W,N,E,S),inn=box(W+2.4,N+2.3,E-2.6,S-2.4),w=west(W,N,S),s=south(S,W,E),n=north(N,W,E),e=east(E,N,S),L=[],add=(f,c,y,wd,h,back,kind='round')=>{const u=f.c(c);frameOf(f,u,y,wd,h);L.push([...f.at(u),y,wd,h,kind,back,1.1])}
    add(w,-.1,22,1.5,1.9);add(w,5.4,22,1.4,1.9);add(w,-.4,16,1.1,2.4,'dark');add(w,6,16.2,.6,2,'dark');add(w,.6,8.4,1.7,2.6,'dark');add(s,-3.4,20.9,1.7,1.6);add(s,1.9,20.8,1.7,2.2,undefined,'pointed');add(n,-4,21.6,1.3,1.8);add(n,1.4,21.6,1.3,1.8);add(n,-1.4,15.4,1.2,2.3,'dark');add(e,1,21.8,1.4,1.9);add(e,6.4,21.8,1.4,1.9);add(e,3.6,17.4,1,2,'dark')
    r.wall(out,Y,{rag:.45,step:1.1,foot:3,inner:[inn],windows:L,seed:3});k.solid(inn,4,13.6,{top:[OLD,CLOTH]})
    // Buttresses, and the turret that rises over the south-west corner.
    const list=[[w,[[0,1.7],[6.4,7.7]]],[s,[[6.2,7.3],[12,13.2],[13.8,15.2]]],[n,[[0,1.6],[7,8.2],[13.6,15.2]]],[e,[[0,1.6],[6.8,8],[13.3,14.9]]]];for(const [f,l] of list)for(const [a,b] of l)r.wall([f.at(a,.42),f.at(b,.42),f.at(b,-.3),f.at(a,-.3)],Y-.15,{rag:.5,step:.8,foot:3,seed:a+7})
    r.wall([[W-.75,S-1.5],[W-.75,S+2],[W+2.9,S+2],[W+2.9,S-.4],[W+.2,S-.4],[W+.2,S-1.5]],30.4,{rag:.35,step:.9,foot:2.4,seed:12,windows:[[W+1,S+2,26.6,.35,.8,'rect','dark',.6],[W-.75,S+.4,24,.3,.9,'rect','dark',.6],[W-.75,S+.4,17,.3,.9,'rect','dark',.6]]})
    const near=(f)=>(u,y)=>L.some(q=>Math.abs((q[0]-f.at(0)[0])*f.d[0]+(q[1]-f.at(0)[1])*f.d[1]-u)<1.3&&Math.abs((q[0]-f.at(0)[0])*f.n[0]+(q[1]-f.at(0)[1])*f.n[1])<.4&&y>q[2]-.5&&y<q[2]+q[4]+.4);for(const f of [w,s,n,e])holes(f,[9.6,12.2,14.8,19.4,24.8,26.6],2.3,.9,near(f))
    // Ledges for the floors and the window niches inside.
    for(const f of [east(W+2.4,N+2.3,S-2.4),west(E-2.6,N+2.3,S-2.4),south(N+2.3,W+2.4,E-2.6),north(S-2.4,W+2.4,E-2.6)]){loose(TRIM,PLAIN,()=>block(f,0,f.long,20.3,20.55,.16));holes(f,[19.8],1.1,.5)}
    loose('#5b5f64',IRON,()=>{k.cone(W+.6,S+.6,.06,.04,30,34.4,6)});loose('#b8543f',CLOTH,()=>{const q=[[W+.6,32.9,S+.6],[W+2.6,32.9,S+.2],[W+2.6,34.3,S+.2],[W+.6,34.3,S+.6]];k.quad(...q);k.quad(...[...q].reverse())})
  })
}

/** The wall close around the keep, whose south-east corner is rounded and leans inwards. */
function chemise({k,m,o,r,kerb,frameOf,holes}){
  const {loose,block}=m
  k.using(story(['Shirt wall','Mantelmauer'],['A second wall wraps the keep at less than four metres distance, like a shirt. It was restored together with the keep; the work was finished in July 2024.','Eine zweite Mauer umhüllt den Bergfried in weniger als vier Metern Abstand wie ein Hemd. Sie wurde zusammen mit dem Bergfried restauriert; die Arbeiten endeten im Juli 2024.']),()=>{
    const top=[[11,-9.5,19.6],[11.4,-2,18.6],[11.4,5,18.1],[11.6,11,17.8],[9.8,15.6,17.6],[6.2,17.6,18.4],[2,17.9,18.2],[-1.6,17.6,17.4]]
    r.wall([[8.6,-9.9],[11.5,-10.1],[11.7,4],[11.9,9.6],[11.7,13],[10.4,16],[7.9,17.8],[4.6,18.3],[-1.6,18.6],[-1.6,16.3],[3.6,16],[6.6,15.4],[8.6,13.6],[9.3,10.4],[9.1,0]],top,{rag:.5,step:1.1,foot:9,seed:31,windows:[[2.4,18.4,10.6,1.5,2.7,'rect','dark',.8],[-1,18.5,14.4,.5,.9,'rect','dark',.6]]})
    // Its foot leans outwards.
    k.solid([[8.8,-9.8],[11.5,-10],[11.7,4],[11.9,9.6],[11.7,13],[10.4,16],[7.9,17.8],[4.6,18.3],[-1.4,18.6],[-1.4,16.5],[3.6,16.2],[6.6,15.6],[8.8,13.6],[9.4,10.4]],2,9.4,{out:.8})
    // The fill between both walls, at different heights.
    k.using({ink:OLD,kind:RUBBLE},()=>{k.solid(box(5.6,-8,9.6,11),6,16.2,{top:[GRASS,CLOTH]});k.solid([[-8,10.4],[9.4,10.4],[8,14.4],[4,16.6],[-1.4,16.8],[-7,14.6]],3,11.2,{top:[GRASS,CLOTH]});k.solid(box(-10.4,-7.8,8.8,-4.2),0,13.4,{top:[GRASS,CLOTH]})})
    r.wall([[-11.2,-9.2],[-11.4,-10.6],[-5.6,-10.8],[-5.6,-8.8],[-9.4,-8.4]],16.2,{rag:.5,step:.9,foot:-1,seed:34});r.wall([[-5.7,-10.7],[8.8,-10.4],[8.8,-8.8],[-5.7,-8.9]],[[-4,-10,9.6],[0,-10,14],[5,-10,15.2],[8,-10,17.6]],{rag:.9,step:1,foot:-1,seed:35})
    // A torn end above the terrace.
    r.wall([[-6.6,14.6],[-4.2,16.6],[-1.4,18.4],[-1.4,16.4],[-3.4,14.8],[-5.6,13.4]],[[-6,14.4,9.6],[-1.6,17.6,15.6]],{rag:1.1,step:.8,foot:1,seed:36});const s=face([-1.6,18.6],[4.6,18.3]);loose(TRIM,PLAIN,()=>{for(const u of [2.6,5.3])for(let y=5.6,i=0;y<17;y+=.55,i++)block(s,u-(i%2?.35:.18),u+(i%2?.35:.18),y,y+.5,.14)});holes(s,[8,13.6],1.7,.6)
    r.wall([[3.2,18.2],[8.6,18],[8.4,20.6],[7.2,20.4],[6.8,19],[4.4,19.2],[4.3,20.4],[3.2,20.4]],[[4,19,10.2],[8,19.6,11.6]],{rag:1,step:.7,foot:0,seed:37})
  })
  k.using({...story(['Mound','Hügel der Burg'],['The keep stands on a mound held by low walls. Fulk Nerra of Anjou had put a wooden tower here soon after the year 1000.','Der Bergfried steht auf einem Hügel, den niedrige Mauern stützen. Fulko Nerra von Anjou hatte hier bald nach dem Jahr 1000 einen Holzturm errichtet.']),ink:DARK,kind:RUBBLE},()=>{kerb([[-20.4,2.4],[-16.4,-1.4],[-13.4,-5],[-11.4,-9]],1.4,8,{t:.7,ink:DARK,kind:RUBBLE,cap:false});loose('#8f9499',IRON,()=>{const f=face([-20,8],[-12,12]);for(let i=0;i<=6;i++)block(f,i*f.long/6,i*f.long/6+.06,7,8.6,0,-.06);block(f,0,f.long,8.5,8.6,0,-.06)})})
}

function curtain({k,m,o,r,frameOf,holes}){
  const {loose,block}=m
  k.using(story(['North wall','Nordmauer'],['The high wall with its battlements ran from the keep to the west. Walls of the 13th century closed the yard between keep and river.','Die hohe Mauer mit ihren Zinnen zog sich vom Bergfried nach Westen. Mauern des 13. Jahrhunderts schlossen den Hof zwischen Bergfried und Fluss.']),()=>{
    const a=[-15.4,8.6],b=[-46.4,10.4],c=[-58.6,12.9],f=face(a,b),t=1.1,g=face(b,a);k.solid([f.at(0,t),f.at(f.long,t),f.at(f.long,-t),f.at(0,-t)],-7,1);r.line(a,b,2.1,[[-16,8.6,10.4],[-24,9,11],[-34,9.6,11.6],[-46,10.4,11.2]],{rag:.3,step:1.2,foot:.8,seed:41,windows:[[-27.6,8.4,7,1,1.6,'round'],[-36.6,8.6,6.6,1,1.6,'round'],[-21,10,2.4,1.7,2,'segment','dark'],[-41,11.3,1.2,1.2,1.7,'rect','dark']]})
    // Battlements, broken here and there.
    for(let u=1;u<f.long-1.6;u+=2.55){const [x,z]=f.at(u,-t+.45);void x;void z;const y=11+Math.sin(u*.13)*.5;r.wall([f.at(u,t-.02),f.at(u+1.5,t-.02),f.at(u+1.5,t-.75),f.at(u,t-.75)],y+1.35,{rag:.5,step:.8,foot:y-.8,seed:u})}
    k.solid((()=>{const h=face(b,c);return [h.at(0,1.5),h.at(h.long,1.5),h.at(h.long,-1),h.at(0,-1)]})(),-13,0);r.line(b,c,2.5,[[-46.4,10.4,12],[-52,11.6,11.8],[-58,12.8,10.4]],{rag:.55,step:1,foot:-.3,seed:43});holes(g,[3,5.4,8.6],2.9,1.4);holes(f,[2.4,5,8.4],2.7,1.2);const h=face(c,b);void h
    loose('#4a6438',LEAVES,()=>{const q=face(b,c);block(q,q.long-3.4,q.long+.5,-6,8,.45,-.2,1.2);block(q,q.long-5,q.long-3.2,-6,3.6,.4,-.2,1)})
  })
  k.using({...story(['West wall','Westmauer'],['The wall above the lower slope closed the yard to the west.','Die Mauer über dem unteren Hang schloss den Hof nach Westen.']),ink:STONE},()=>{
    r.line([-61.6,17.4],[-64.6,33],2.1,[[-61.6,18,.2],[-62.6,25,1.3],[-63.6,29,.4],[-64.6,33,-.8]],{rag:.5,foot:-11.6,step:1.1,seed:51});r.line([-64.5,32.6],[-66.2,47],2.3,[[-64.6,33,-.8],[-65,37,.4],[-65.4,41,2.6],[-66,46,2.8]],{rag:.5,foot:-11.6,step:1.1,seed:52});r.line([-58.8,12.8],[-61.8,17.6],1.8,[[-59,13,-1.6],[-61.8,17.6,-1.2]],{rag:.5,foot:-12,seed:53})
    // The chapel-like corner with its pointed door.
    const s=face([-68.4,48.6],[-57,49.6]);r.wall([[-68.4,48.6],[-57,49.6],[-56.8,47.6],[-64.6,46.8],[-64.4,42],[-67.6,41.8]],[[-68,48.6,3.8],[-62,49,4.2],[-57.6,49.4,1],[-66,43,2.8]],{rag:.7,step:1,foot:-13,seed:54,windows:[[...s.at(3.8),-9.6,2.2,3.9,'pointed','dark',1],[...s.at(7.6),-2.6,.7,1.5,'round','dark',.8]]});loose(TRIM,PLAIN,()=>m.arch(s,3.8,-9.6,-7,1.15,.35,.12,12));holes(s,[-4,-1,1.4],2.1,.7)
  })
}

function terrace({k,m,o,r,holes}){
  const {loose,block}=m
  k.using({...story(['South wall','Südmauer'],['The wall above the church holds the yard high over the town and the Cher.','Die Mauer über der Kirche hält den Hof hoch über der Stadt und dem Cher.']),ink:STONE},()=>{
    r.line([-57,48.8],[-45,45.8],1.7,[[-57,48.8,.9],[-52,47.6,-.6],[-45,46,.3]],{rag:.5,foot:-12,step:1.1,seed:61});r.line([-45.2,45.9],[-30,40.8],1.6,[[-45,46,.3],[-38,43.4,1.7],[-30,41,2.5]],{rag:.45,foot:-11,step:1.1,seed:62});r.line([-30.2,40.8],[-13,38.2],1.5,[[-30,40.8,2.5],[-20,39,2.4],[-13,38,2.3]],{rag:.35,foot:-7,step:1.1,seed:63});r.line([-13,38.2],[6.6,37.6],1.4,[[-13,38,2.3],[0,37.8,2.5],[6.6,37.6,1.6]],{rag:.4,foot:-7,step:1.1,seed:64});for(const [a,b] of [[[-57,49.6],[-45,46.7]],[[-45.2,46.8],[-30,41.7]]])holes(face(a,b),[-6,-2.6],2.4,1)
    r.line([-29.6,41.4],[-28,56],1.1,[[-29.6,41,.4],[-29,48,-2.8],[-28,56,-9]],{rag:.4,foot:-15,seed:65});r.line([4.6,20.6],[5.4,36],1.2,[[4.6,21,5.4],[5.2,30,4.8],[5.4,36,3.4]],{rag:.7,foot:0,seed:66});r.line([5.6,36.2],[17,31.4],1.1,[[6,36,2.4],[17,31,1.4]],{rag:.6,foot:-9,seed:67});r.line([-1.8,22.6],[-1.4,27.6],1.3,[[-1.8,22.6,7.2],[-1.4,27.6,3.6]],{rag:.9,foot:1,step:.8,seed:68})
    r.line([-36.4,18],[-36,33],.7,[[-36.4,18,1.6],[-36,33,.4]],{rag:.4,foot:-3,seed:69});r.line([-57.6,31],[-51,22.6],.7,[[-57,31,-2.8],[-51,22.6,-1.2]],{rag:.4,foot:-5,seed:70});r.line([-36,33.4],[-29,33],.7,.9,{rag:.4,foot:-3,seed:72});r.line([-51,22.6],[-37,19],.6,[[-51,22.6,-.8],[-37,19,1.2]],{rag:.4,foot:-4,seed:73})
  })
}

/** The round tower on the lower slope in the west. */
function tower({k,m,o,r,holes}){
  const {loose,block}=m,[x,z]=[-85.4,11.8]
  k.using({...story(['Round tower in the west','Rundturm im Westen'],['This tower stood on the outer wall above the town. It is broken open on one side.','Dieser Turm stand an der äußeren Mauer über der Stadt. Er ist auf einer Seite aufgebrochen.']),ink:STONE},()=>{
    r.wall(round(x,z,4.4,30),[[x-3,z,-6.2],[x+3,z-3,-6.6],[x+1,z+4.2,-10.4],[x+4,z+1,-8]],{rag:.5,step:1,foot:-19,inner:[round(x,z,3.1,16)],seed:81,windows:[[x-3,z-3.2,-10,.6,1.3,'rect','dark',.6],[x-4.2,z+1,-13.4,.4,1.2,'rect','dark',.6],[x+1,z+4.3,-16,1.2,2.2,'round','dark',.8]]});k.using({ink:DARK},()=>k.cone(x,z,5,4.45,-20,-15.6,30))
    r.line([-81.4,13.4],[-62,16.4],1.4,[[-81,13.4,-7],[-74,14.6,-5.4],[-68,15.4,-6.6],[-62,16.2,-3]],{rag:.7,foot:-17,step:1.1,seed:82});r.line([-80.6,15],[-78.2,31],1,[[-80.6,15,-9.6],[-78.4,31,-10.2]],{rag:.5,foot:-18,seed:83});r.line([-78.2,31],[-76.6,46],1,[[-78,31,-10.6],[-76.6,46,-11.4]],{rag:.7,foot:-18,seed:84})
  })
}

/** The parish church below, in plain shapes. */
function church({k,m,o,frameOf}){
  const {loose,block}=m,T=turned(-14,57,86),{P}=T,F=T.F
  k.using({...story(['Church of Sainte-Croix','Kirche Sainte-Croix'],['Two daughters of King Louis XI were married in this church below the castle: Anne in 1474 and Jeanne in 1476.','In dieser Kirche unter der Burg heirateten zwei Töchter König Ludwigs XI.: Anne 1474 und Jeanne 1476.']),ink:STONE},()=>{
    const s=Object.assign(F(-12.4,9.4,9.4,9.4),{}),w=F(-12.4,-9.6,-12.4,9.4);k.solid(T.box(-12.4,-9.6,9.4,9.4),-20,-10,{openings:[2.6,7,11.4,15.8].map(u=>[s.at(u),-15,'round',1.2,3,.4,'pane']).concat([[w.at(11),-19.4,'round',2,3.4,.6,'door']])});for(const u of [0,4.8,9.2,13.6,18])m.quoins(s,u+.4,-19,-10.6,{w:.7,h:.55,out:.5})
    const ridge=-1.3,rows=[[-9.9,-10.2],[-1.2,-4.6],[1.4,ridge],[9.8,-10.2]];k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<3;i++){const [a,y]=rows[i],[b,z]=rows[i+1];o.up(at(P(-12.6,a),y),at(P(9.4,a),y),at(P(9.4,b),z),at(P(-12.6,b),z))}});for(const u of [-12.4,9.3]){const q=rows.map(([v,y])=>at(P(u,v),y));k.polygon(q);k.polygon([...q].reverse())}loose(TRIM,PLAIN,()=>{for(let i=0;i<3;i++)k.beam(at(P(-12.5,rows[i][0]),rows[i][1]+.1),at(P(-12.5,rows[i+1][0]),rows[i+1][1]+.1),.5,.3);m.arch(w,11,-9.4,-7.6,.9,.3,.1,10)});loose('#363e45',GLASS,()=>block(w,10.2,11.8,-9.4,-7.4,.03))
    k.solid(T.box(5.6,-11.6,20.6,1.6),-16,-8.4);o.hip([P(20.6,1.6),P(5.6,1.6),P(5.6,-11.6),P(20.6,-11.6)],P(14.4,-4),P(5.6,-4),-8.4,-1.7,{over:.3,gables:[0,0]})
    const a=7.4,b=2.4,c=14,d=9,q=T.box(a,b,c,d),fs=facesOf([...q].reverse());k.solid(q,-20,4.4,{openings:fs.flatMap(f=>[-1,1].flatMap(e=>[[f.at(f.long/2+e*.95),-.6,'round',1.1,3.4,.5,'dark']]))});for(const f of fs){o.lines(f,[[-1.4,.3,.2],[-9,.3,.2],[4,.4,.35]]);for(const u of [.35,f.long-.35])block2(f,u);loose(TRIM,PLAIN,()=>{for(const e of [-1,1])m.arch(f,f.long/2+e*.95,-.6,2.2,.6,.2,.12,10)})}
    function block2(f,u){loose(TRIM,ASHLAR,()=>{block(f,u-.45,u+.45,-20,-6,.9);block(f,u-.4,u+.4,-6,1.4,.5)})}
    const [x,z]=P((a+c)/2,(b+d)/2);k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,4.5,2.7,4.3,6,4);k.cone(x,z,3,.05,5.2,16.4,8)});loose('#4a525b',IRON,()=>{k.cone(x,z,.09,.05,16.2,18.6,6);k.box(frame(x,z,86),.9,.08,17.6,17.7)});k.solid(T.box(-17,3,-12.4,8.4),-20,-15);o.hip([P(-12.4,3),P(-12.4,8.4),P(-17,8.4),P(-17,3)],P(-14,5),P(-14,6.4),-15,-13,{over:.3})
  })
}

function yard({k,m,p,ground}){
  const {loose}=m
  // The great cedar with its flat layers of branches.
  k.using(story(['Cedar','Zeder'],['A mighty cedar hides part of the keep from the town.','Eine mächtige Zeder verdeckt von der Stadt aus einen Teil des Bergfrieds.']),()=>{const [x,z]=[-14.8,21.6];loose('#6a5844',WOOD,()=>{k.cone(x,z,.95,.6,.5,11,10);for(let i=0;i<9;i++){const a=i*2.4,y=6.5+i*1.1;k.beam([x,y-1.6,z],[x+Math.cos(a)*6.5,y+.3,z+Math.sin(a)*6.5],.36)}})
    loose('#3f5a45',LEAVES,()=>{for(let i=0;i<27;i++){const a=i*2.4,l=i/26,y=7+l*10.6,d=(1-l*l)*7.2+(i%3),r=3.5+((i*7)%5)*.32-l*.7,cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d;k.cone(cx,cz,r*.55,r,y,y+.65,9);k.cone(cx,cz,r,r*.35,y+.65,y+1.7,9)}})})
  for(const [x,z,h] of [[-46,22.6,8],[-44.6,28,8],[-50.6,37,8.6],[-44,39,9],[-39.6,36.6,8],[-47,42,8]])p.tree(x,z,{kind:'round',h,ink:['#5f8040','#56763b','#6a8a48'][h*5%3|0]});for(const [x,z,h] of [[-32.6,33,4],[-22,34.6,2.6],[-30.6,37.4,3.4],[6.2,29,3.4],[-66,4,12],[-50,2,10],[-42,3,11],[-34,1,10],[-29,-1,9],[-58,4,9],[-70,24,6],[-71,36,7],[-20,44,6],[-10,42.6,5],[-37,48,6]])p.tree(x,z,{kind:'round',h,ink:'#54713a'})
  loose(SAND,CLOTH,()=>{const l=[[-60,16],[-52,15.4],[-44,14.8],[-36,13.6],[-28,12.4],[-21,14]];for(let i=0;i<l.length-1;i++){const f=face(l[i],l[i+1]);k.lid([f.at(0,.7),f.at(f.long,.7),f.at(f.long,-.7),f.at(0,-.7)],(x,z)=>ground(x,z)+.09)}});void GRASS
}

export const castle=surveyed({
  id:'montrichard',name:['Castle of Montrichard','Burg Montrichard'],place:['Montrichard, France','Montrichard, Frankreich'],spot:[1.1863,47.3437],zero:90,survey:170,office:'fr',park:110,reach:140,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf([...BARE,box(-20,36,14,72)]),land:(x,z,y)=>y,
  woods:[250,.03],look:{loose:true,wall:['#ddd4c0',6],trim:'#ddd2bd',eaves:(x,y,z)=>Math.hypot(x+20,z-30)<62?.32:0,windows:{wide:1,high:1.5,every:7,story:3.2},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the places and heights of the keep, of the wall around it and of the walls of the yard. Openings, buttresses and broken edges are drawn by hand after photographs. Most of these photographs are older than the restoration that ended in 2024, so the crowns of the walls may look tidier today. Estimated are the north and east fronts of the keep, the round tower in the west and the low walls in the yard. The church is drawn in plain shapes.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe des Bergfrieds, seiner Mantelmauer und der Hofmauern. Öffnungen, Strebepfeiler und Bruchkanten sind von Hand nach Fotografien gezeichnet. Die meisten dieser Fotografien sind älter als die Restaurierung, die 2024 endete; die Mauerkronen können heute ordentlicher aussehen. Geschätzt sind die Nord- und Ostseite des Bergfrieds, der Rundturm im Westen und die niedrigen Mauern im Hof. Die Kirche ist in einfachen Formen gezeichnet.'],
  stages:[[2026,['Today','Heute'],['The keep and its walls above the town.','Der Bergfried und seine Mauern über der Stadt.']]],
  mini:{view:[[-22,4,20],205,24,150],foot:-16},home:[[-16,2,22],205,14,122],
  sights:[[['Keep from the south-east','Bergfried von Südosten'],[1,14,8],168,3,52],[['Keep from the yard','Bergfried vom Hof'],[-14,10,12],250,4,48],[['North wall','Nordmauer'],[-32,8,8],300,4,52],[['Church and castle','Kirche und Burg'],[-14,2,40],190,8,100],[['Corner in the west','Ecke im Westen'],[-62,-2,40],212,6,46],[['From above','Von oben'],[-24,0,18],200,46,150]],
  story:[['Between 1005 and 1010 Fulk Nerra, count of Anjou, put a wooden tower on this rock to guard the valley of the Cher. In 1109 the place came to Hugh I of Amboise, who built the square keep of stone. King Philip II Augustus took the castle in 1188 after a long siege. In the 13th century a third wall was added.','Zwischen 1005 und 1010 stellte Fulko Nerra, Graf von Anjou, einen Holzturm auf diesen Felsen, um das Tal des Cher zu bewachen. 1109 kam der Ort an Hugo I. von Amboise, der den viereckigen Bergfried aus Stein baute. König Philipp II. August nahm die Burg 1188 nach langer Belagerung ein. Im 13. Jahrhundert kam eine dritte Mauer hinzu.'],
    ['Louis XI got the castle in 1461 and had a residence built in the yard; it collapsed in 1753. Henry IV had the keep lowered so that it could no longer serve against him. The ruin has been a protected monument since 1877. The keep and the wall around it were restored until 2024.','Ludwig XI. erhielt die Burg 1461 und ließ im Hof ein Wohnschloss bauen; es stürzte 1753 ein. Heinrich IV. ließ den Bergfried kürzen, damit er nicht mehr gegen ihn dienen konnte. Seit 1877 steht die Ruine unter Denkmalschutz. Bergfried und Mantelmauer wurden bis 2024 restauriert.']],
  sources:[['Great Castles: Montrichard Castle','https://great-castles.com/montrichard.html'],['Routard: Donjon de Montrichard (French)','https://www.routard.com/fr/guide/france/chateaux-de-la-loire/loir-et-cher/montrichard/donjon-de-montrichard']]
})
