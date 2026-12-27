import {surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {side} from './facade.js'
import {ruins} from './ruin.js'
import {ASHLAR,DARK,LEAVES,PLAIN,RUBBLE,SLATE} from './kit.js'
import {manor,story,strip} from './loire.js'

// Drawn by hand after photographs, on heights measured by laser: x to the east, z to the south, the court lies at 0, 124 m above the sea.
const BARE=[[[-33,-29],[-15,-30],[-15,-43],[0,-43],[10,-45],[16,-36],[27,-33],[25,-18],[17,-8],[13,10],[6,15],[-3,13],[-14,1],[-23,-6],[-33,-13]]]
const WALL='#ddd6c4',TRIM='#e4decd',OLD='#b3a88f',K=[-6.3,-32.2],T=[-24.6,-20.6]
const spot=([x,z],r,b)=>[x+Math.sin(b/57.3)*r,z-Math.cos(b/57.3)*r]

function more(k,ground){
  const t=manor(k,turned(0,0,90),{wall:[WALL,ASHLAR],trim:TRIM,slate:'#565b61'}),raw=ruins(k,ground),wall=(ink,kind=RUBBLE)=>(...q)=>k.using({ink,kind},()=>raw.wall(...q))
  k.using({ink:WALL,kind:PLAIN},()=>{keep(k,t,wall);tower(k,t,wall);walls(k,t,wall,ground)})
}
/** Brackets joined by small arches, with a plain parapet on them, between two bearings. */
function crown(k,t,c,r,y,high,out,from=0,to=360){
  const n=Math.round((to-from)/57.3*r/1.25),at=i=>from+(to-from)*i/n
  for(let i=0;i<=n-(to-from===360?1:0);i++){const f=side(...c,r,at(i),1);t.loose(TRIM,PLAIN,()=>{for(let j=0;j<3;j++)t.block(f,.5-.17,.5+.17,y-1.5+j*.45,y-1.05+j*.45,out*(j+1)/3)})}
  for(let i=0;i<n;i++){const f=side(...c,r+out-.04,(at(i)+at(i+1))/2,1.3);t.loose(TRIM,PLAIN,()=>{t.m.arch(f,.65,y-.1,y-.1,.34,.16,.04,6)})}
  const R=Array.from({length:n+1},(_,i)=>spot(c,r+out,at(i))),I=Array.from({length:n+1},(_,i)=>spot(c,r-.2,at(i)))
  k.using({ink:WALL,kind:ASHLAR},()=>{if(to-from===360)k.cone(...c,r+out,r+out,y-.1,y+high,40);else for(let i=0;i<n;i++)k.solid([R[i],R[i+1],I[i+1],I[i]],y-.1,y+high)})
}

function keep(k,t,wall){
  const {loose,block}=t,[x,z]=K,r=6.5,p={style:'pointed',edge:.2,sill:false}
  k.using(story(['Great tower','Großer Turm'],['The great tower was built for Duke Jean de Berry in the late 14th century. Here Charles VII lived, and he died in the castle on 22 July 1461. Pointed windows with two lights look over the moat, a stair in a flat projection climbs the side of the court.','Der große Turm entstand im späten 14. Jahrhundert für Herzog Johann von Berry. Hier lebte Karl VII., und er starb in der Burg am 22. Juli 1461. Spitzbogenfenster mit zwei Bahnen blicken über den Graben, eine Treppe in einem flachen Vorbau steigt an der Hofseite auf.']),()=>{
    const list=[[346,.6,1.3,2.4,{style:'mullion',edge:.18,sill:false}],[346,7,1.5,3.9,p],[346,14.3,1.5,3.9,p],[304,22.4,1.4,3.2,p],[205,5,.35,1.6,{style:'slit'}],[190,1.6,.35,1.6,{style:'slit'}],[215,11,.35,1.6,{style:'slit'}],[60,9,.35,1.6,{style:'slit'}],[270,2,.35,1.6,{style:'slit'}]]
    t.tower(x,z,r,-9.5,27.5,{n:36,belts:[20.4],win:list,eaves:false});k.using({ink:OLD,kind:ASHLAR},()=>k.cone(x,z,7.7,6.55,-9.8,-1,36));crown(k,t,K,r,27.7,1.4,.85)
    for(const [b,y,h] of [[346,7,3.9],[346,14.3,3.9],[304,22.4,3.2]]){const f=side(x,z,r,b,2);loose(TRIM,PLAIN,()=>{block(f,.95,1.05,y,y+h-.9,-.1,-.24);for(const q of [-1,1])t.m.arch(f,1+q*.36,y+h-1.25,y+h-1.25,.32,.08,-.1,6);block(f,.2,1.8,y+.02,y+.14,.06)})}
    // Flat projection of the stair, above it the little house on the platform.
    const g=side(x,z,r+.9,151,3.4),q=(u,o)=>g.at(u,o);k.using({ink:WALL,kind:ASHLAR},()=>k.solid([q(0,0),q(3.4,0),q(3.4,-3.4),q(0,-3.4)],-3,31,{openings:[...t.win(g,2.5,.1,.95,2.1,{style:'door',edge:.16}),...[4,8.4,12.6].flatMap(y=>t.win(g,.7,y,.32,1.1,{style:'slit'})),...[17,20.4,23.6].flatMap(y=>t.win(g,.7,y,.55,.9,{style:'plain',edge:.1,sill:false}))]}));t.hip([q(3.4,0),q(3.4,-3.4),q(0,-3.4),q(0,0)],q(1.7,0),q(1.7,-3.4),31,32.4,{over:.2,ink:'#3f4348',gables:[1,1]});loose(TRIM,PLAIN,()=>block(g,-.1,3.5,30.7,31,.12))
    k.using({ink:'#c9c0ac',kind:SLATE},()=>k.solid(round(x+.5,z-3.4,.9,10),29,30.6));k.using({ink:WALL,kind:ASHLAR},()=>{const [a,b]=spot(K,4.6,40);k.cone(a,b,.7,.7,29,30.7,4)})
    // Torn stones where the lost wings joined the tower.
    const torn=(b,a,c,w,seed)=>{for(let y=a,i=0;y<c;y+=.75,i++){const e=Math.sin(i*2.3+seed),f=side(x,z,r,b+e*4+(i%3-1)*3,w),o=.18+.36*Math.abs(Math.sin(i*1.7+seed));k.using({ink:i%2?'#c9bfa8':'#beb299',kind:RUBBLE},()=>k.solid([f.at(.1+.2*(i%2),o),f.at(w-.2*((i+1)%2),o*.8),f.at(w,-.5),f.at(0,-.5)],y,y+.85))}};torn(82,3,22,1.7,1);torn(256,9,18.5,1.5,4);torn(118,-1,9,1.3,2);torn(238,-1,5,1.4,6)
    for(const [b,y] of [[20,27.4],[110,27.4],[200,27.4],[290,27.4]]){const f=side(x,z,r+.85,b,1);loose('#8c8676',PLAIN,()=>k.beam(t.spot(f,.5,0,y+.2),t.spot(f,.5,1.4,y+.5),.24,.26))}
  })
}

function tower(k,t,wall){
  const {loose,block}=t,arc=[12,340,310,285,260,235,212].map(b=>spot(T,4.3,b)),W=[]
  k.using(story(['Broken western tower','Zerbrochener Westturm'],['Only the outer half of this tower stands. Its open side shows a vault with pointed arches and fireplaces one above the other. A tall chimney still rises from the crown.','Von diesem Turm steht nur die äußere Hälfte. Seine offene Seite zeigt ein Gewölbe mit Spitzbogen und Kamine übereinander. Aus der Krone ragt noch ein hoher Schornstein.']),()=>{
    const top=[[...arc[0],7],[...arc[1],15],[...arc[2],22.5],[...arc[3],23],[...arc[4],23],[...arc[5],23],[...arc[6],22.6]];for(const [b,y] of [[285,4],[262,12],[300,17.5]])W.push([...spot(T,4.95,b),y,.35,1.6])
    wall(WALL,ASHLAR)(strip(arc,1.4),top,{foot:-9.5,rag:.7,step:1,windows:W,seed:3});k.using({ink:OLD,kind:ASHLAR},()=>{for(let i=0;i<9;i++){const a=205+i*15,b=a+15;k.solid([spot(T,5.6,a),spot(T,5.6,b),spot(T,4.4,b),spot(T,4.4,a)].reverse(),-9.6,1.4)}});crown(k,t,T,5,21.6,1.3,.7,232,318);loose(TRIM,PLAIN,()=>{for(let a=215;a<330;a+=10)k.beam([spot(T,5.05,a)[0],15,spot(T,5.05,a)[1]],[spot(T,5.05,a+10)[0],15,spot(T,5.05,a+10)[1]],.3,.24)})
    // Southern wall with its torn end and holes of floors and windows.
    const A=[-27.4,-17.6],B=[-18.4,-14.6],f=t.face(A,B),path=strip([A,B],2.5);wall('#d3cab5')(path,[[...A,22.8],[-24,-16.6,22.4],[-22,-16,21],[-20.4,-15.4,18],[-19,-14.8,13.5],[-18.2,-14.4,8]],{foot:-9,rag:1,step:.8,seed:7,windows:[[...f.at(4.4,1.25),3.6,.9,1.8],[...f.at(6.6,1.25),9.4,.8,1.7],[...f.at(4,1.25),15.2,.8,1.7]]});for(let i=0;i<10;i++)k.using({ink:'#c5baa2',kind:RUBBLE},()=>{const y=-.6+i*1.5,u=8.8+.7*Math.sin(i*2.1),g=f;k.solid([g.at(u-.8,1.3),g.at(u+.6,1.1),g.at(u+.5,-1.1),g.at(u-.8,-1.2)],y,y+1.55)})
    wall('#c9bfa8')(strip([[-24.4,-25],[-21.4,-23.6]],1.8),[[-24.4,-25,8],[-23,-24.2,6.4],[-21.6,-23.6,2.4]],{foot:-8,rag:1.1,step:.7,seed:9})
    // Inside: fireplaces, wall arches and springing ribs of the vault.
    const h=side(...T,-3.55,98,3),g=t.face(h.at(3),h.at(0)),inside=b=>{const p=spot(T,3.6,b),n=side(...p,.01,b+180,2);return n};for(const [y,s] of [[1.4,1.5],[9.2,1.5]]){const n=inside(278);loose(TRIM,PLAIN,()=>{block(n,-.1,.3,y,y+1.9,.35);block(n,1.7,2.1,y,y+1.9,.35);block(n,-.3,2.3,y+1.9,y+2.5,.5)});loose('#3d3833',DARK,()=>block(n,.3,1.7,y,y+1.9,.05))}
    for(const b of [240,278,316]){const n=inside(b),s=(u,y)=>t.spot(n,u,.12,y);loose(TRIM,PLAIN,()=>{for(const q of [-1,1])for(let i=0;i<5;i++){const e=j=>j/5*1.05,p=j=>s(1+q*(2.1*Math.cos(e(j))-1.05),15.4+2.3*Math.sin(e(j)));k.beam(p(i),p(i+1),.2,.22)}})}
    for(const b of [222,259,297,332]){const p=spot(T,3.5,b),c=spot(T,.9,b),n=side(...p,.01,b+180,1);loose(TRIM,PLAIN,()=>{k.cone(...p,.17,.17,6,15,6);k.cone(...p,.17,.4,15,15.6,6);const q=i=>[p[0]+(c[0]-p[0])*(1-Math.cos(i/5*1.25)),15.5+3.8*Math.sin(i/5*1.25),p[1]+(c[1]-p[1])*(1-Math.cos(i/5*1.25))];for(let i=0;i<(b>300?3:4);i++)k.beam(q(i),q(i+1),.2,.24)})}
    // Stepped spire with the last chimney.
    const [x,z]=[-27.6,-20.5];k.using({ink:WALL,kind:ASHLAR},()=>{k.cone(x,z,.5,2.2,20.4,22.5,8);for(const [r,y0,y1] of [[2.3,22.4,23.6],[1.9,23.6,24.8],[1.5,24.8,26],[1.15,26,27.2],[.85,27.2,33]]){const a=.32,c=Math.cos(a),s=Math.sin(a);k.solid([[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>[x+(u*c-v*s)*.85,z+(u*s+v*c)*.85]),y0,y1)}});loose(TRIM,PLAIN,()=>{for(const y of [27.2,32.6])k.cone(x,z,1.12,1.12,y,y+.28,4)})
  })
}

function walls(k,t,wall,ground){
  const w=wall('#c6bca4'),low=(path,top,wide=1.2,own={})=>w(strip(path,wide),top,{foot:-10,rag:.45,step:1.3,...own})
  k.using(story(['Bridge and barbican','Zugang und Vorwerk'],['A causeway of stone replaced the drawbridge. Beside it lie the foundations of the round towers at the entrance.','Ein Damm aus Stein ersetzte die Zugbrücke. Daneben liegen die Fundamente der Rundtürme am Eingang.']),()=>{
    low([[1,-36.4],[8.6,-37.6],[10.6,-43],[17.6,-57]],[[1,-36,.6],[9,-38,.7],[14,-50,.3],[17.6,-57,.3]],1,{seed:21});low([[12.6,-33],[13.6,-41],[22.4,-56]],[[13,-33,.5],[14,-41,.2],[22,-56,.2]],1,{seed:22})
    w(round(17,-24.8,5.2,20),[[17,-30,-.6],[22,-25,-.8],[17,-20,-.6],[12,-25,1.1]],{inner:[round(17,-24.8,3.6,16)],foot:-10,rag:.5,seed:23});const arc=[-20,5,30,55,80,105].map(b=>spot([16.6,-26],9,b));low(arc,-5.2,1,{seed:24,rag:.4});low([[4.4,-25.4],[1.2,-17.4],[-.4,-10.4]],.5,.9,{foot:-1.4,rag:.3,seed:25});low([[8.4,-29],[5,-21.4]],.6,.8,{foot:-1.4,rag:.3,seed:26})
  })
  k.using(story(['Point of the rock','Spitze des Felsens'],['The plan is a long triangle. At its tip stood a round tower, of which the lower walls remain.','Der Grundriss ist ein langes Dreieck. An seiner Spitze stand ein Rundturm, von dem die unteren Mauern erhalten sind.']),()=>{
    low([[14,-19.4],[12.2,-9],[6.2,4.4]],[[14,-19,-1],[12,-9,.3],[6,4,.2]],1.1,{seed:27});low([[-17,-13.6],[-17.6,-8],[-12.4,-4.4],[-1.4,4]],[[-17,-13.6,1.2],[-17,-8,.9],[-12,-4,.2],[-1,4,-.4]],1.1,{seed:28});w(round(2,8,3.5,18),[[2,4,.5],[2,12,-1.4]],{inner:[round(2,8,2,14)],foot:-9,rag:.4,seed:29})
    low([[16.4,-8],[14.6,-2],[11.4,8],[7.6,16.4],[2,25.4]],[[16,-8,-4.6],[11,8,-5],[2,25,-3.6]],1,{seed:30});low([[-20,-5],[-17,3],[-9,13.6],[-3,20],[2,25.4]],[[-20,-5,-2],[-9,13,-3.6],[2,25,-3.6]],1,{seed:31});low([[-13,-26.8],[-19.6,-26.6],[-23,-25]],[[-13,-27,.2],[-20,-26.6,-.2]],1.3,{seed:32});low([[-12.6,-22.4],[-17.6,-18.4]],.9,1,{foot:-3.8,seed:33})
  })
  for(const [x,z,r] of [[-13.4,-29.4,1.1],[-2,-40.4,1.2],[-9.6,-39.6,1],[-20,-28.4,1.3],[2.4,-39,1],[14.8,-6,1.1],[-12,2.6,1.4],[-19.6,-11.6,1]])t.loose('#5f7a44',LEAVES,()=>{const y=ground(x,z);for(let i=0;i<4;i++){const [a,b]=spot([x,z],i?r*.7:0,i*120),s=r*(.7+.1*i);k.cone(a,b,s*.7,s,y-.4,y+s*.6,6);k.cone(a,b,s,s*.3,y+s*.6,y+s*1.5,6)}})
}

export const castle=surveyed({
  id:'mehun',name:['Château de Mehun-sur-Yèvre','Burg Mehun-sur-Yèvre'],place:['Mehun-sur-Yèvre, France','Mehun-sur-Yèvre, Frankreich'],spot:[2.2167,47.1426],zero:124,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e4dac4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, trees and houses come from the laser survey of the French mapping agency, and so do the place and height of both towers and the lines of the foundations. The towers are drawn by hand after photographs. The low walls are simplified, and the inside of the broken tower is partly estimated.','Boden, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe beider Türme und die Linien der Fundamente. Die Türme sind von Hand nach Fotografien gezeichnet. Die niedrigen Mauern sind vereinfacht, das Innere des zerbrochenen Turms ist teils geschätzt.'],
  stages:[[2026,['Today','Heute'],['The great tower, half of another and the foundations of the rest.','Der große Turm, die Hälfte eines zweiten und die Fundamente der übrigen Burg.']]],
  mini:{view:[[-6,3,-18],150,20,138],foot:-10},home:[[-14,10,-28],350,9,56],cover:[[-14,12,-28],352,5,52],
  sights:[[['Great tower from the court','Großer Turm vom Hof'],[-6,13,-31],160,-2,46],[['Broken western tower','Zerbrochener Westturm'],[-24,11,-20],88,6,38],[['Moat and windows','Graben und Fenster'],[-8,9,-32],338,1,48],[['Point of the rock','Spitze des Felsens'],[-2,2,-8],172,26,72],[['From above','Von oben'],[0,0,-18],140,52,100]],
  story:[['A castle stood on this rock between two rivers long before. In 1360 it came to Jean, Duke of Berry, a brother of the king.','Schon lange zuvor stand auf diesem Felsen zwischen zwei Flüssen eine Burg. 1360 kam sie an Johann, Herzog von Berry, einen Bruder des Königs.'],
    ['From 1367 the duke had it rebuilt under Guy de Dammartin as one of the most splendid castles of its time, with windows, gables and pinnacles high above the walls.','Ab 1367 ließ der Herzog sie unter Guy de Dammartin zu einer der prächtigsten Burgen ihrer Zeit umbauen, mit Fenstern, Giebeln und Fialen hoch über den Mauern.'],
    ['Charles VII lived here, received Joan of Arc in 1429 and died here in 1461. Fire, war and neglect ruined the castle later. The town bought the remains in 1817 and today shows a museum in the great tower.','Karl VII. lebte hier, empfing 1429 Jeanne d’Arc und starb hier 1461. Später zerstörten Brand, Krieg und Verfall die Burg. Die Stadt kaufte die Reste 1817 und zeigt heute im großen Turm ein Museum.']],
  sources:[['Ancient History Sites: Château de Mehun-sur-Yèvre','https://www.ancient-history-sites.com/sites/chateau-de-mehun-sur-yevre/'],['Loire Valley France: Château Charles VII','https://loirevalley-france.co.uk/cultural-sites/chateau-charles-vii'],['Structurae: Château de Mehun','https://structurae.net/fr/ouvrages/chateau-de-mehun']]
})
