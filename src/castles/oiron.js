import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,DARK,PLAIN,RUBBLE,WOOD} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Seen from the court, u runs to the right and v towards
// the entrance; the court lies at 0, 88 m above the sea, the ditch three metres lower.
const Q=turned(0,0,240.5),{P,F,ring,box}=Q
const BARE=[[[-72,-20],[16,-73],[66,25],[-17,65]]]
const WALL='#efe6cd',TRIM='#e2d6b8',DEEP='#cfc2a2',RED='#8d3532',DOME='#4a4f55'

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,PLAIN],trim:TRIM,slate:'#565b63',lead:'#7f868d',bars:RED}),r=ruins(k,ground);pave(data,ring(area4(-44,-43,44,50)))
  k.using({ink:WALL,kind:PLAIN},()=>{centre(k,t);pavilions(k,t);painted(k,t,r);south(k,t,r);ditch(k,t)})
}

/** Toothed stones on both sides of openings, as rusticated walls have them. */
const rust=(t,f,us,w,y0,y1)=>t.loose(TRIM,PLAIN,()=>{for(const u of us){for(let y=y0,i=0;y<y1-.1;y+=.42,i++){const l=i%2?.5:.86;for(const s of [-1,1])t.block(f,u+s*(w/2+.02)-(s<0?l:0),u+s*(w/2+.02)+(s>0?l:0),y,Math.min(y1,y+.39),.05)}for(const a of [-1,0,1])t.block(f,u+a*.42-.18,u+a*.42+.18,y1+.02,y1+.5+(a?0:.16),a?.06:.12)}})
const crest=(k,t,x,y,z,h)=>t.loose(DEEP,PLAIN,()=>{k.cone(x,z,h*.2,h*.27,y,y+h*.16,8);k.cone(x,z,h*.18,h*.34,y+h*.16,y+h*.6,8);k.cone(x,z,h*.34,h*.24,y+h*.6,y+h*.94,8);for(const a of [0,1,2,3])k.beam([x,y+h*.35,z],[x+Math.cos(a*1.57+.4)*h*.36,y+h*.98,z+Math.sin(a*1.57+.4)*h*.36],.1)})

function centre(k,t){
  const {loose,block,spot}=t,E=11.6,at=[-13.5,-10,-6.4,-2.8,.6,4,7.5,10.9,14.3],w={rows:6,edge:.02,sill:false}
  k.using(story(['Main house','Haupthaus'],['The house between the two pavilions looks to the court with nine windows, a balustrade with carved trophies and a gable above the door.','Das Haus zwischen den beiden Pavillons blickt mit neun Fenstern zum Hof, darüber eine Balustrade mit gemeißelten Trophäen und ein Giebel über der Tür.']),()=>{
    const doors=at.filter(u=>u!==.6),f=t.house(-15.4,-30.5,16.6,-18.4,-1,E,{faces:['n','s'],eaves:'teeth',belts:[.5,5.3,5.8],win:{s:[[.7,doors,1.6,3.8,w],[.2,[.6],1.9,4.3,{style:'door',edge:.3}],[6.2,at,1.6,3.8,w]],n:[[.7,doors,1.5,3.7,w],[.2,[.6],1.8,4,{style:'door',edge:.3}],[6.2,at,1.5,3.7,w]]}}),s=f.s,c=s.c(.6)
    for(const g of [f.s,f.n]){rust(t,g,doors.map(u=>g.c(u)),1.6,.7,4.5);rust(t,g,at.map(u=>g.c(u)),1.6,6.2,10)}
    // Attic with three windows and a carved gable; beside it the balustrade with trophies.
    const g=F(-4.6,-18.5,5.8,-18.5),open=[1.8,5.2,8.6].flatMap(u=>t.win(g,u,E+.7,1.5,2.3,w));k.solid(box(-4.6,-22,5.8,-18.5),E-.2,E+3.9,{openings:open});t.cornice(g,E+4,'teeth');t.pediment(g,-.1,10.5,E+4,2.7,{out:.32,ink:DEEP})
    loose(DEEP,PLAIN,()=>{for(let i=0;i<15;i++){const a=(i-7)/7,[x,y,z]=spot(g,5.2+a*3.6,.22,E+4.4+(1-Math.abs(a))*.9);k.cone(x,z,.3,.06,y-.35,y+.35,6)}for(const u of [.5,3.5,6.9,9.9])block(g,u-.18,u+.18,E+1,E+3,.12)})
    t.balustrade(s,.2,s.c(-4.8),E,{h:1.15,step:.45,every:2.7});t.balustrade(s,s.c(6),s.long-.2,E,{h:1.15,step:.45,every:2.7});for(const u of [-11.4,-8,-5.3,6.5,9.2,12.6]){const [x,z]=s.at(s.c(u),.05);crest(k,t,x,E+1.1,z,1.7)}
    t.roof(-15.4,-30.5,16.6,-19.2,E,23,{ends:[4.6,4.6],over:.1,shift:0});loose(TRIM,PLAIN,()=>{for(const q of [-1,1])block(s,c+q*1.35-.2,c+q*1.35+.2,.2,4.8,.16);block(s,c-1.75,c+1.75,4.75,5.1,.3)});
  })
}

function pavilions(k,t){
  const {loose,block,spot}=t,T=17.6,w={rows:6,edge:.02,sill:false},tiers=[[.8,3.8],[6.2,3.9],[11.8,3.8]]
  // Blind bays between the windows: hollows, garlands and little gables.
  const blind=(f,u,kind)=>loose(DEEP,PLAIN,()=>{
    const oval=(y,a,b)=>{for(let i=0;i<12;i++){const p=j=>spot(f,u+Math.cos(j/12*6.2832)*a,.03,y+Math.sin(j/12*6.2832)*b);k.beam(p(i),p(i+1),.2,.12)}},drop=(y,h)=>{const [x,,z]=spot(f,u,.05,y);k.cone(x,z,.05,.26,y-h/2,y+h*.1,6);k.cone(x,z,.26,.08,y+h*.1,y+h/2,6)}
    if(kind){oval(13.9,.55,.85);block(f,u-1,u+1,12,12.2,.2);for(const s of [-1,1])k.beam(spot(f,u+s*1.15,.12,9.6),spot(f,u,.12,10.3),.24,.16);block(f,u-1.1,u+1.1,9.45,9.6,.2);t.m.arch(f,u,15.4,15.4,1,.16,.16,8);for(const y of [1.6,6.6]){block(f,u-.62,u-.48,y,y+2.2,.08);block(f,u+.48,u+.62,y,y+2.2,.08);t.m.arch(f,u,y+2.2,y+2.2,.48,.15,.08,6)}}
    else{for(const [y,h] of [[2.2,4],[8.1,4.2],[13.8,4]])for(const s of [-1,1])block(f,u+s*.95-.05,u+s*.95+.05,y-h/2+.4,y+h/2+.2,.05);oval(8.1,.55,.8);for(const y of [4,10.1,15.6,12.6,1.6])drop(y,1)}
  })
  const block3=(a,b,c,d,win,blanks,name)=>k.using(name,()=>{
    const rows=l=>tiers.map(([y,h])=>[y,l,1.6,h,w]),f=t.house(a,b,c,d,-1,T,{faces:['n','s','w','e'],eaves:'teeth',belts:[.5,5.3,5.8,11,11.3],flat:'#8e8f8c',win:Object.fromEntries(Object.entries(win).map(([n,l])=>[n,Array.isArray(l[0])?l.flatMap(([i,at])=>[[tiers[i][0],at,1.6,tiers[i][1],w]]):rows(l)]))})
    for(const [n,l] of Object.entries(win)){const e=Array.isArray(l[0])?l:[0,1,2].map(i=>[i,l]);for(const [i,at] of e)rust(t,f[n],at.map(x=>f[n].c(x)),1.6,tiers[i][0],tiers[i][0]+tiers[i][1])}
    for(const [n,l] of Object.entries(blanks))l.forEach(([x,q])=>blind(f[n],f[n].c(x),q));for(const n of ['n','s','w','e']){t.teeth(f[n],.8,T-1,{w:1.1,h:.42});t.balustrade(f[n],.1,f[n].long-.1,T,{h:1.5,step:.5,every:3.1,out:-.2})}return f
  })
  block3(16.4,-38.6,39.3,-15.3,{s:[[0,[19.2]],[1,[19.2,24.8,28,33.6,37]],[2,[19.2,24.8,28,33.6,37]]],e:[-18.2,-23.6,-28.4,-35.6].slice(0,3).concat(-36.4),n:[19.4,25,30.6,36.4],w:[[2,[-34.6]],[1,[-34.6]],[0,[-34.6]]]},{e:[[-20.9,0],[-26,1],[-32.4,0]],s:[[22,0],[30.8,0]].map(q=>[...q]),n:[[22.2,0],[27.8,1],[33.5,0]]},story(['King’s pavilion','Pavillon des Königs'],['The great pavilion in the south has three floors under a balustrade. Its walls carry hollows, garlands and little gables. It was restored in 2020 and 2021.','Der große Pavillon im Süden hat drei Geschosse unter einer Balustrade. Seine Wände tragen Mulden, Girlanden und kleine Giebel. Er wurde 2020 und 2021 restauriert.']))
  block3(-37.6,-37.7,-15.4,-15.6,{n:[-34.8,-29,-23.4,-18.2],w:[-34.6,-29.4,-24,-18.8],e:[[0,[-34.4]],[1,[-34.4]],[2,[-34.4,-17.2]]]},{n:[[-32,0],[-26.2,1],[-20.8,0]],w:[[-32,0],[-26.6,1],[-21.4,0]]},story(['Old pavilion','Alter Pavillon'],['The pavilion in the north joins the painted gallery to the main house.','Der Pavillon im Norden verbindet die Gemäldegalerie mit dem Haupthaus.']))
  // Corner turret on the court beside the gallery, with one window to each floor.
  const f=t.house(-20.2,-16.2,-15.2,-12.6,-1,T,{faces:['s','e'],eaves:'teeth',belts:[.5,5.3,5.8,11,11.3],flat:'#8e8f8c',win:{s:tiers.map(([y,h])=>[y,[-17.8],1.4,h,w])}});rust(t,f.s,[f.s.c(-17.8)],1.4,.8,4.6);rust(t,f.s,[f.s.c(-17.8)],1.4,6.2,10.1);rust(t,f.s,[f.s.c(-17.8)],1.4,11.8,15.6);for(const n of ['s','e'])t.balustrade(f[n],.1,f[n].long-.1,T,{h:1.4,step:.5,every:2.4,out:-.2})
  const top=(u,v,h)=>{const [x,z]=P(u,v);k.using({ink:DEEP,kind:PLAIN},()=>k.solid(box(u-.7,v-.7,u+.7,v+.7),T,T+1.5));crest(k,t,x,T+1.4,z,h)};top(-16.1,-13.4,2.4);top(-20,-15,1.6);t.flue(17.4,-19.6,1.8,2.2,T,22.6,{ink:DEEP,kind:ASHLAR});for(const [u,v] of [[24,-24],[33,-19.6],[31.4,-31]])t.flue(u,v,1.6,1.1,T,19.6,{ink:DEEP,kind:ASHLAR});loose('#a9abaa',PLAIN,()=>{k.solid(box(27.6,-38,28,-16),T,T+.25);k.solid(box(17,-27.2,39,-26.8),T,T+.25);k.solid(box(-26.8,-37,-26.4,-16),T,T+.25);k.solid(box(-37,-27.8,-16,-27.4),T,T+.25)})
}

function painted(k,t,r){
  const {loose,block,spot}=t,U=-19.8,E=13.1,v=[33.8,29.1,24.9,20.6,16.3,12,7.7,3.4,-1.1,-5.6,-10],w={rows:6,edge:.02,sill:false}
  k.using(story(['Painted gallery','Gemäldegalerie'],['Claude Gouffier, master of the royal horses, had the gallery of 55 metres painted from 1546 to 1549 with scenes from the Trojan War. It stands on an open arcade towards the court.','Claude Gouffier, Großstallmeister des Königs, ließ die 55 Meter lange Galerie von 1546 bis 1549 mit Szenen aus dem Trojanischen Krieg ausmalen. Sie steht auf einer offenen Arkade zum Hof.']),()=>{
    // Ground floor: nine open arches with the wall of the walk behind them, two rooms at the end.
    k.solid(box(-29.2,-14,-24.4,37.2),-1,5.4);const g=t.sides(-25,26.9,U,37.2);k.solid(box(-25,26.9,U,37.2),-1,5.4,{openings:[...t.rows(g.e,[[.8,[33.8,29.1],1.6,3.7,w]]),...t.rows(g.s,[[.8,[-22.2],1.6,3.7,w]])]})
    r.wall(ring([[U-.9,-14],[U,-14],[U,27],[U-.9,27]]),5.4,{rag:0,step:50,foot:-1,windows:v.slice(2).map(q=>[...P(U,q),-.4,3.2,5,'round'])})
    const f=t.sides(-29.2,-14,U,37.2),up=v.filter((_,i)=>!(i%2)),back=[31,24,17,10,3,-4]
    k.solid(box(-29.2,-14,U,37.2),5.38,E,{openings:[...t.rows(f.e,[[7.2,up,1.65,3.9,w]]),...t.rows(f.s,[[7.2,[-22.2],1.65,3.9,w]]),...t.rows(f.w,[[8,back,1.4,3,w]])]});for(const n of ['s','e','w'])t.cornice(f[n],E,'plain');t.belt(f.e,[[5.5,.25,.12],[6.4,.16,.1]]);t.belt(f.s,[[5.5,.25,.12],[6.4,.16,.1]])
    t.roof(-29.2,-14,U,37.2,E,19.1,{along:'v',ends:[0,3.6]})
    loose(TRIM,PLAIN,()=>{
      for(let i=0;i<=v.length;i++){const q=i?i<v.length?(v[i-1]+v[i])/2:-12.4:36.6,u=f.e.c(q);block(f.e,u-.5,u+.5,-.2,1,.75);block(f.e,u-.36,u+.36,1,4.6,.5);block(f.e,u-.42,u+.42,4.6,5.4,.42);block(f.e,u-.3,u+.3,5.4,9.2,.3);block(f.e,u-.42,u+.42,9.2,9.5,.45);block(f.e,u-.22,u+.22,9.5,11.4,.22);k.beam(spot(f.e,u-.5,.3,11.5),spot(f.e,u,.3,12.2),.3,.16);k.beam(spot(f.e,u+.5,.3,11.5),spot(f.e,u,.3,12.2),.3,.16);const [x,z]=f.e.at(u,.42);k.cone(x,z,.2,.06,9.5,10.5,6)}
      for(const q of v.slice(2))t.m.arch(f.e,f.e.c(q),3,3,1.6,.26,.08,8);for(const [i,q] of v.entries()){const u=f.e.c(q);if(i%2)for(const [a,b,c,d] of [[-1,-.9,7.4,10.8],[.9,1,7.4,10.8],[-1,1,7.3,7.4],[-1,1,10.8,10.9]])block(f.e,u+a,u+b,c,d,.05);const [x,y,z]=spot(f.e,u,.06,6.75);k.cone(x,z,.34,.3,y-.3,y+.05,8)}
    });loose(RED,WOOD,()=>{const h=f.e.part(f.e.c(12)-1.4,f.e.c(12)+1.4,-4.6);block(h,.2,2.6,0,3.6,0,-.1)})
    for(const q of up)t.dormer(f.e,q,E+.15,{style:'eye',w:2.1,deep:1.4,out:-.2,ink:DEEP});t.dormer(f.s,-22.2,E+.15,{style:'eye',w:2,deep:1.2,out:-.2,ink:DEEP});for(const q of [27,14,1])t.flue(-28.4,q,1.1,1.5,E-1,18,{ink:DEEP,kind:ASHLAR})
    // Lower rooms with a flat roof behind the gallery.
    t.house(-37.6,-15.6,-29.2,29,-1,6.3,{faces:['w','s'],flat:'#aeb0ae',eaves:'plain',belts:[.5],win:{w:[[1,[25,19,13,7,1,-5,-11],1.4,3.4,w]]}});t.house(-34.4,28.6,-29,34,-1,16,{faces:['w'],top:19.4,ends:[1.5,1.5],win:{w:[[7,[31],1.2,3,w]]}})
  })
  tower(k,t,-31,36.7,4.95,[[186,1.2,1.4,3.2],[186,7,1.4,3.2],[186,12.2,1.4,2.8],[268,7,1.3,3],[268,12.2,1.3,2.8]],['Tower of the gallery','Turm der Galerie'])
}
function tower(k,t,u,v,r,win,name){
  k.using(story(name,['Two round towers with domes of slate and lead end the wings towards the entrance.','Zwei Rundtürme mit Kuppeln aus Schiefer und Blei schließen die Flügel zum Eingang hin ab.']),()=>{
    const [x,z]=t.tower(u,v,r,-1,16.6,{kind:ASHLAR,n:36,belts:[6.2,15.5],win:win.map(([a,y,w,h])=>[Q.bear(a),y,w,h,{rows:5,edge:.1,sill:false}])}),R=r+.45
    t.loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.1,r+.5,16.1,16.6,36);k.cone(x,z,r+.55,r+.55,16.6,16.85,36)});t.bell(x,z,[[R,16.8],[R*.985,18],[R*.9,19.5],[R*.74,20.8],[R*.5,21.8],[1.2,22.3]],{n:32,ink:DOME});t.loose(DOME,PLAIN,()=>{k.cone(x,z,1.05,1,22.2,22.6,10);k.cone(x,z,.78,.78,22.6,24.6,10);k.cone(x,z,1,1,24.6,24.9,10);k.cone(x,z,.95,.3,24.9,25.8,10)});t.finial(x,25.7,z,1.4)
  })
}

function south(k,t,r){
  const {loose,block}=t,H=6.8,w={rows:6,edge:.02,sill:false}
  k.using(story(['Open gallery','Offene Galerie'],['A walk with nine arches on both sides leads from the king’s pavilion to the southern tower. Its roof is a terrace.','Ein Gang mit neun Bögen auf beiden Seiten führt vom Pavillon des Königs zum Südturm. Sein Dach ist eine Terrasse.']),()=>{
    const at=Array.from({length:9},(_,i)=>-12.6+i*4.72);for(const [u,s] of [[21.7,-1],[33.5,1]]){
      r.wall(ring([[u,-15.4],[u-s*.95,-15.4],[u-s*.95,28.8],[u,28.8]]),H-.5,{rag:0,step:50,foot:-1,windows:at.map(q=>[...P(u,q),-.4,3,5.4,'round'])});const f=t.sides(21.7,-15.4,33.5,28.8)[s<0?'w':'e'];t.cornice(f,H,'plain');t.belt(f,[[5.5,.18,.08]])
      loose(TRIM,PLAIN,()=>{at.forEach(q=>t.m.arch(f,f.c(q),3.5,3.5,1.5,.3,.07,8));for(let i=0;i<=9;i++){const c=f.c(-15+i*4.72)+(i?0:s<0?.3:-.3);if(s<0)for(const e of [-.42,.42]){const [x,z]=f.at(c+e,.3);k.cone(x,z,.24,.2,.5,5,8);k.cone(x,z,.32,.32,0,.5,8);k.cone(x,z,.22,.32,5,5.4,8)}else for(let y=.2,j=0;y<5.2;y+=.42,j++)block(f,c-(j%2?.6:.8),c+(j%2?.6:.8),y,y+.39,.06)}})
    }k.solid(box(21.7,-15.4,33.5,28.8),H-.55,H,{top:['#9a9b97',CLOTH]});const f=t.sides(21.7,-15.4,33.5,28.8);for(const n of ['w','e'])loose(TRIM,PLAIN,()=>block(f[n],0,f[n].long,H,H+.5,0,-.35))
  })
  k.using(story(['Pavilion of the southern tower','Pavillon des Südturms'],['A small house with a steep roof leans against the tower and ends the open gallery.','Ein kleines Haus mit steilem Dach lehnt am Turm und schließt die offene Galerie ab.']),()=>{
    const f=t.house(22.4,28.6,33.4,38.6,-1,12.6,{faces:['w','s','n'],belts:[.5,6.2,6.8],eaves:'plain',win:{w:[[.9,[33.6],1.6,3.8,w],[7.6,[33.6],1.6,3.8,w]],s:[[.9,[25.6],1.6,3.8,w],[7.6,[25.6],1.6,3.8,w]],n:[[7.6,[25.4,29.6],1.5,3.6,w]],e:[[7.6,[30.2],1.4,3.4,w]]}});for(const [n,x] of [['w',33.6],['s',25.6]])for(const y of [.9,7.6])rust(t,f[n],[f[n].c(x)],1.6,y,y+3.8)
    loose(TRIM,PLAIN,()=>{for(const n of ['w','s','n'])for(let i=0;i<2;i++){const c=i?f[n].long-.6:.6;for(const y of [.8,7]){block(f[n],c-.45,c+.45,y,y+5,.14);block(f[n],c-.55,c+.55,y+5,y+5.3,.2)}}});t.roof(22.4,28.6,33.4,38.6,12.6,20.6,{along:'u',ends:[4,4],over:.25});t.dormer(f.w,33.6,12.8,{style:'eye',w:2.1,deep:1.6,out:-.2,ink:DEEP});t.dormer(f.s,25.6,12.8,{style:'eye',w:2,deep:1.6,out:-.2,ink:DEEP});for(const u of [26,30])t.dormer(f.n,u,12.8,{style:'eye',w:2,deep:1.6,out:-.2,ink:DEEP});t.flue(28.4,30.6,2.4,1.2,15,22.4,{ink:DEEP,kind:ASHLAR})
  })
  tower(k,t,33.5,36.4,5.75,[[208,1.2,1.6,3.4],[208,11,1.6,3.6],[128,11,1.6,3.6],[70,11,1.6,3.6],[165,11,1.6,3.6]],['Southern tower','Südturm'])
}

function ditch(k,t){
  const {loose,block}=t,f=t.sides(-49.4,-52.6,50.6,52.4),low={h:.95,step:.62,every:4,ink:'#cdc4ae'}
  k.using(story(['Ditch and balustrade','Graben und Balustrade'],['A wide ditch, now mostly dry, surrounds the platform of the castle. Stone balustrades follow its edge, and gate piers with balls stand at the bridge.','Ein breiter, heute meist trockener Graben umgibt die Plattform des Schlosses. Steinerne Balustraden folgen seinem Rand, an der Brücke stehen Torpfeiler mit Kugeln.']),()=>{
    k.using({ink:'#d3c4a3',kind:RUBBLE},()=>{for(const g of Object.values(f))k.solid([g.at(-.2,.3),g.at(g.long+.2,.3),g.at(g.long+.2,-.5),g.at(-.2,-.5)],-4.6,.12)})
    for(const [n,cuts] of [['s',[1.4-6,1.4+6]],['n',[.6-3,.6+3]],['w',[]],['e',[]]]){const g=f[n];if(!cuts.length){t.balustrade(g,0,g.long,.1,low);continue}const [a,b]=cuts.map(u=>g.c(u)).sort((p,q)=>p-q);t.balustrade(g,0,a,.1,low);t.balustrade(g,b,g.long,.1,low)}
    // Bridges over the ditch; the piers of the main gate.
    k.using({ink:'#d3c4a3',kind:RUBBLE},()=>{k.solid(box(-1.4,51.8,4.2,72),-4.6,.04,{top:['#d9cdb4',CLOTH]});k.solid(box(-2,-72,3.2,-52),-4.6,.04,{top:['#d9cdb4',CLOTH]});for(const [a,b,q,s] of [[-1.7,-1.3,52,72],[4.1,4.5,52,72],[-2.3,-1.9,-72,-52],[3.1,3.5,-72,-52]])k.solid(box(a,q,b,s),-1,.75)})
    for(const s of [-1,1]){const u=1.4+s*2.9,[x,z]=P(u,51.6);k.using({ink:'#d9cfb8',kind:ASHLAR},()=>k.solid(box(u-.75,50.8,u+.75,52.4),0,4));loose(TRIM,PLAIN,()=>{k.solid(box(u-.95,50.6,u+.95,52.6),4,4.35);k.cone(x,z,.7,.3,4.35,4.8,8);k.cone(x,z,.3,.55,4.8,5.15,10);k.cone(x,z,.55,.5,5.15,5.5,10);k.cone(x,z,.5,.05,5.5,5.85,10)});const g=t.face(P(u+s*.75,51.9),P(u+s*5.2,51.9)),h=s>0?g:t.face(P(u+s*5.2,51.9),P(u+s*.75,51.9))
      k.using({ink:'#d9cfb8',kind:ASHLAR},()=>{for(let i=0;i<5;i++){const a=i*.9,b=a+.9,p=q=>s>0?q:h.long-q;const [l,m]=[p(a),p(b)].sort((x,y)=>x-y);k.solid([h.at(l,.2),h.at(m,.2),h.at(m,-.2),h.at(l,-.2)],0,1.9-i*.2)}})}
    loose(RED,DARK,()=>{for(const s of [-1,1]){const g=t.face(P(1.4+s*2.1,51.4),P(1.4+s*2.1,49.3));block(g,0,2,.1,2.6,.04,-.04)}})
  })
}

export const castle=surveyed({
  id:'oiron',name:['Château d’Oiron','Schloss Oiron'],place:['Oiron, France','Oiron, Frankreich'],spot:[-0.0774,46.952],zero:88,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e8dfca',6],trim:'#d9cfba',windows:{wide:1,high:1.5,every:5,story:3.2},parts:[]},
  more,
  about:['The ground with its ditch, trees and houses come from the laser survey of the French mapping agency, and so do the outlines and heights of all buildings. The fronts are drawn by hand after photographs, window by window: court, painted gallery, open gallery, both towers and the outer side of the king’s pavilion. Estimated are the garden front of the main house and the north side. Carvings are simplified, and the inside with its paintings is not shown.','Gelände mit Graben, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen aller Gebäude. Die Fronten sind von Hand nach Fotografien gezeichnet, Fenster für Fenster: Hof, Gemäldegalerie, offene Galerie, beide Türme und die Außenseite des Pavillons des Königs. Geschätzt sind die Gartenfront des Haupthauses und die Nordseite. Der Bauschmuck ist vereinfacht, das Innere mit seinen Gemälden fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle of the Gouffier family on its platform, now with a collection of contemporary art.','Das Schloss der Familie Gouffier auf seiner Plattform, heute mit einer Sammlung zeitgenössischer Kunst.']]],
  mini:{view:[[0,6,0],Q.bear(198),32,170],foot:-3},home:[[0,6,0],Q.bear(196),20,132],cover:[[0,8,-4],Q.bear(190),12,112],
  sights:[[['Court','Hof'],[P(0,0)[0],7,P(0,0)[1]],Q.bear(178),8,60],[['Painted gallery','Gemäldegalerie'],[P(-20,12)[0],7,P(-20,12)[1]],Q.bear(96),6,46],[['Open gallery and southern tower','Offene Galerie und Südturm'],[P(33,22)[0],8,P(33,22)[1]],Q.bear(132),12,44],[['King’s pavilion','Pavillon des Königs'],[P(39,-27)[0],8,P(39,-27)[1]],Q.bear(112),13,40],[['From above','Von oben'],[0,0,0],Q.bear(190),52,190]],
  story:[['King Charles VII gave the land of Oiron to Guillaume Gouffier in 1449. His family built the castle over several generations.','König Karl VII. gab Guillaume Gouffier 1449 das Land Oiron. Seine Familie baute das Schloss über mehrere Generationen.'],
    ['Claude Gouffier became master of the royal horses in 1546 and had the long gallery painted until 1549. In the 17th century the castle was enlarged by the marquis of La Feuillade, who had married into the family.','Claude Gouffier wurde 1546 Großstallmeister des Königs und ließ bis 1549 die lange Galerie ausmalen. Im 17. Jahrhundert erweiterte der Marquis de La Feuillade, der in die Familie eingeheiratet hatte, das Schloss.'],
    ['Madame de Montespan, once the favourite of Louis XIV, bought it in 1700 for her son, the Duke of Antin. The state acquired it in 1941. Since 1993 a collection of contemporary art, a modern cabinet of wonders, fills its rooms.','Madame de Montespan, einst Favoritin Ludwigs XIV., kaufte es 1700 für ihren Sohn, den Herzog von Antin. Der Staat erwarb es 1941. Seit 1993 füllt eine Sammlung zeitgenössischer Kunst, eine moderne Wunderkammer, seine Räume.']],
  sources:[['Centre des monuments nationaux: History of the Château d’Oiron','https://www.chateau-oiron.fr/en/discover/history-of-chateau-d-oiron']]
})
