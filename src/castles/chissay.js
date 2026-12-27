import {pave,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 76 m above the sea, the terrace before the south front. The court lies at 4, the park with the pool at -7.
const STONE='#ece6d6',TRIM='#e6dfcc',PLASTER='#e2d8c4',ROUGH='#c4b9a3',KEEP='#bdb4a2',SLATES='#5b626c',LEAD='#7c8794',RED='#8d3b34',DARK='#39342d'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-64,40],[-46,14],[-32,0],[-30,-15],[-22,-20],[14,-30],[24,-24],[36,-14],[36,4],[48,20],[46,50],[30,74],[-20,74],[-62,66]]]
const DRIVE=[[[-19,15],[-25,18.4],[-34,22.2],[-44,26.6],[-58,32.6],[-62,22],[-50,13],[-40,6],[-33,-2],[-27.4,-4],[-23,3],[-19,10]],[[-26,28],[-18,23],[-10,22],[4,24],[12,26],[14,29],[2,28],[-8,26],[-18,30],[-32,40],[-50,58],[-53,56]]]
const E=[.968,-.252],N=[-.252,-.968],Q=(u,v)=>[-11.9+u*E[0]+v*N[0],12.1+u*E[1]+v*N[1]],box=(a,b,c,d)=>[Q(a,b),Q(c,b),Q(c,d),Q(a,d)],L=35.5
const A=[-26.5,-4.2],D=[.465,.885],O=[-.885,.465],W=(t,o=0)=>[A[0]+t*D[0]+o*O[0],A[1]+t*D[1]+o*O[1]]
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){DRIVE.forEach(r=>pave(data,r));k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m)}
  wings(kit);west(kit);tower(kit);keep(kit);corner(kit);gallery(kit);court(kit);terraces(kit);garden(kit)
})}

function tools(k,m){
  const {loose,block}=m
  /** Ivy on a round wall between two bearings, up to a height that rises and falls. */
  const ivy=(x,z,r,from,to,y0,top)=>loose('#647c46',LEAVES,()=>{const at=(b,y,o)=>[x+Math.sin(b/57.29578)*(r+o),y,z-Math.cos(b/57.29578)*(r+o)],h=b=>top*(.82+.12*Math.sin(b*.09)+.06*Math.sin(b*.31+1)),o=b=>b<=from||b>=to?0:.22+.07*Math.sin(b*.4);for(let b=from;b<to;b+=4){const c=Math.min(to,b+4),n=5;for(let j=0;j<n;j++){const y=(v,i)=>y0+(h(v)-y0)*i/n,q=(v,i)=>i===n?0:o(v)+.06*Math.sin(i*2.3+v);k.quad(at(c,y(c,j),q(c,j)),at(b,y(b,j),q(b,j)),at(b,y(b,j+1),q(b,j+1)),at(c,y(c,j+1),q(c,j+1)))}}})
  /** Stones in steps under a walk that stands out, with small arches between them. */
  const corbels=(f,y,{every=.8,from=0,to=f.long}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every)),e=(to-from)/n;for(let i=0;i<n;i++){const u=from+(i+.5)*e;for(let j=0;j<3;j++)block(f,u-.15,u+.15,y-1.2+j*.4,y-.8+j*.4,.16+j*.15,-.1,.06+j*.15)}})
  /** A small window with one light. */
  const small=(f,u,y,w,h,back='pane')=>{loose(TRIM,PLAIN,()=>{block(f,u-w/2-.16,u-w/2,y,y+h,.05);block(f,u+w/2,u+w/2+.16,y,y+h,.05);block(f,u-w/2-.16,u+w/2+.16,y+h,y+h+.2,.06);block(f,u-w/2-.2,u+w/2+.2,y-.16,y,.1)});return [f.at(u),y,'rect',w,h,.28,back]}
  return {ivy,corbels,small}
}

/** The three ranges round the court. */
function wings({k,m,o,small}){
  const {loose,block}=m,{cross}=o,Y=13.6
  k.using(story(['South front','Südfassade'],['The long white front looks over the valley of the Cher. Pierre Bérard, treasurer of King Charles VII, had the castle built around 1450. Two steep gables frame it, two stone dormers rise from the wall.','Die lange weiße Fassade blickt über das Tal des Cher. Pierre Bérard, Schatzmeister König Karls VII., ließ das Schloss um 1450 bauen. Zwei steile Giebel fassen sie ein, zwei steinerne Gauben wachsen aus der Wand.']),()=>{
    const s=face(Q(0,0),Q(L,0)),open=[]
    for(const u of [1.9,4.5,8.5,13.9,22.2,28.8,33.1]){open.push(...cross(s,u,7.2,1.5,2.6));open.push(...cross(s,u,11.2,1.4,1.75,{cross:[.5]}))}
    open.push(...cross(s,1.4,3,1.3,2.2),small(s,7.2,2.7,.6,2),small(s,14.6,2.7,.6,2),small(s,21.4,2.7,.6,2));for(const u of [11.1,18.2])open.push(...cross(s,u,2.7,1.6,2,{cross:[.7]}));for(const u of [25.6,28.9,33.3])open.push(...cross(s,u,2.8,1.35,2.5))
    k.solid(box(0,0,L,5.6),2.4,Y,{openings:open});k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid([s.at(0,.12),s.at(L,.12),s.at(L,-5),s.at(0,-5)],-1.6,2.5));loose(TRIM,PLAIN,()=>{block(s,0,L,2.4,2.62,.16);block(s,5.8,28,Y-.3,Y,.2);for(const u of [7.2,11.1,14.6,18.2,21.4,33.3])for(let i=-3;i<=3;i++)if(Math.abs(i)*.2<(u===11.1||u===18.2||u===33.3?.8:.4))block(s,u+i*.2-.05,u+i*.2+.05,2.7,3.3,.1,-.05)})
    // Roof, gables and dormers of the south range.
    o.hip([Q(2,0),Q(33,0),Q(33,5.6),Q(2,5.6)],Q(2,2.8),Q(33,2.8),Y,18.2,{over:.3,gables:[1,1]})
    const g1=face(Q(0,0),Q(5.8,0)),g2=face(Q(28,0),Q(L+.3,0));m.gable(g1,Y,20.2,{thick:.6,openings:[[2.9,15,'rect',.7,1.3]],copeWide:.3});m.gable(g2,Y,20.4,{thick:.6,openings:[[3.9,14.9,'rect',.85,1.5]],copeWide:.3});for(const [f,t] of [[g1,20.2],[g2,20.4]]){const [x,z]=f.at(f.long/2,-.3);o.pinnacle(x,t+.1,z,1.5,.2)}
    const S=165.4;for(const u of [8.5,22.2]){const [x,z]=s.at(u,.1);o.lucarne(x,z,S,13.3,{w:2.1,h:.5,rows:[],deep:2.4,crest:2.6,fancy:false});m.finial(x,16.2,z,.9);for(const d of [-1,1])o.pinnacle(...[s.at(u+d*.95,0)].map(q=>q)[0].flatMap((v,i)=>i?[13.9,v]:[v]),1.1,.12)}
    for(const u of [11.4,18,25.2]){const [x,z]=s.at(u,-.9);m.dormer(x,z,S,14.7,{w:.8,h:1,ink:RED,deep:1.6})}
    for(const u of [13.8,27.4]){const [x,z]=s.at(u,-3.2);o.stack(x,z,75.4,16.4,19.6,{l:1.4,w:.8,style:'plain',hat:false})}
  })
  k.using(story(['East range','Ostflügel'],['The east range has a stair tower in the court and a round tower at each outer corner.','Der Ostflügel hat einen Treppenturm im Hof und einen Rundturm an jeder äußeren Ecke.']),()=>{
    const e=face(Q(35.8,0),Q(35.8,23)),c=face(Q(27.9,23),Q(27.9,5.6)),open=[];for(const u of [6,10.6,15.2])for(const [y,h] of [[6.2,2.2],[10,2.2]])open.push(...cross(e,u,y,1.3,h));for(const u of [2.2,6,13,16])for(const [y,h] of [[5.4,2],[9.6,2.2]])open.push(...cross(c,u,y,1.25,h))
    k.solid(box(27.9,1,35.8,23),1,Y,{openings:open});loose(TRIM,PLAIN,()=>{for(const f of [e,c])block(f,0,f.long,Y-.28,Y,.18)});o.hip([Q(27.9,0),Q(27.9,23),Q(35.8,23),Q(35.8,0)],Q(31.85,0),Q(31.85,21),Y,20.2,{gables:[1,0]})
    for(const [u,v,b] of [[34.6,8,75.4],[34.6,14,75.4],[29.1,10,255.4],[29.1,18,255.4]])m.dormer(...Q(u,v),b,15,{w:.85,h:1.05,ink:RED,deep:1.8});o.stack(...Q(31,15.4),165,18,22.4,{l:1.6,w:.9,style:'plain',hat:false});o.stack(...Q(32.4,5),165,18.4,22.2,{l:1.4,w:.8,style:'plain',hat:false})
    // The stair tower in the court.
    const [x,z]=Q(27,12.6),r=2.2,ring=round(x,z,r,28),f=side(x,z,r,255,.9),g=side(x,z,r,225,.9);k.solid(ring,3,13.4);loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.05,r+.22,13.1,13.4,28);for(const q of [f,g])for(const y of [5,8.4,11])block(q,-.05,.95,y-.1,y+1.6,.05)});loose('#39424a',PLAIN,()=>{for(const q of [f,g])for(const y of [5,8.4,11])block(q,.12,.78,y,y+1.45,.09)});o.bell(x,z,[[r+.35,13.35],[.05,18.4]],{n:28});m.finial(x,18.3,z,1)
  })
  k.using(story(['West range','Westflügel'],['The gate leads through the west range into the court.','Das Tor führt durch den Westflügel in den Hof.']),()=>{
    const c=face(Q(5.6,5.6),Q(5.6,22)),open=[];for(const u of [2.4,9.8,13.4])for(const [y,h] of [[5,2.1],[9.2,2.2]])open.push(...cross(c,u,y,1.25,h));k.solid(box(0,1,5.6,22),1,Y,{openings:open});o.hip([Q(0,0),Q(0,22),Q(5.6,22),Q(5.6,0)],Q(2.8,0),Q(2.8,20),Y,19.8,{gables:[1,0]});loose(TRIM,PLAIN,()=>block(c,0,c.long,Y-.28,Y,.18))
    const [x,z]=Q(6.2,11),r=2.1,f=side(x,z,r,75,.9),g=side(x,z,r,110,1.1);k.solid(round(x,z,r,28),3,13);loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.05,r+.22,12.7,13,28);for(const y of [7.6,10.4])block(f,-.05,.95,y-.1,y+1.6,.05);m.arch(g,.55,4,5.9,.5,.24,.08,10)});loose('#39424a',PLAIN,()=>{for(const y of [7.6,10.4])block(f,.12,.78,y,y+1.45,.09)});loose('#5b4636',PLAIN,()=>block(g,.08,1.02,4,6.1,.03));o.bell(x,z,[[r+.35,12.95],[.05,17.6]],{n:28});m.finial(x,17.5,z,1);for(const v of [7.4,16.4])m.dormer(...Q(4.7,v),75.4,15,{w:.85,h:1.05,ink:RED,deep:1.6})
  })
}

/** The west front with the gate. */
function west({k,m,o,small,corbels}){
  const {loose,block}=m,{cross}=o,Y=12.9
  k.using(story(['Gate and west front','Tor und Westfront'],['Visitors arrive here from the drive. Above the arch stand a window and a dormer with a coat of arms.','Hier kommen Besucher über die Auffahrt an. Über dem Bogen sitzen ein Fenster und eine Gaube mit Wappen.']),()=>{
    const a=face(W(0),W(8.6)),b=face(W(8.6,.45),W(14.9,.45)),c=face(W(14.9),W(18.6)),open=[];for(const u of [2.3,6.6]){open.push(...cross(a,u,3.7,1.45,1.8,{cross:[.5]}),...cross(a,u,6.6,1.45,2.3),...cross(a,u,10.1,1.45,2))}
    k.solid([W(0),W(8.8),W(8.8,-8),W(0,-8)],1,Y,{openings:open});loose(TRIM,PLAIN,()=>{block(a,0,8.6,Y-.28,Y,.2);block(a,0,8.6,5.9,6.1,.1)})
    // The pavilion over the gate.
    const u=b.long/2;k.solid([W(8.6,.45),W(14.9,.45),W(14.9,-7),W(8.6,-7)],1,Y+.5,{openings:[[b.at(u),3.2,'round',2.5,3.1,1.6,'door'],...cross(b,u,7.3,1.4,2),...cross(b,u,10.7,1.45,2.3)]});loose(TRIM,PLAIN,()=>{block(b,-.1,b.long+.1,Y+.2,Y+.5,.24);block(b,0,b.long,9.9,10.15,.14);m.arch(b,u,3.2,5.05,1.27,.3,.12,14);for(const s of [-1,1]){block(b,u+s*1.55-.34,u+s*1.55+.34,6.9,7.7,.1);block(b,u+s*1.55-.2,u+s*1.55+.2,7.7,7.95,.14)}});m.figure(...[b.at(u,.25)].flatMap(([x,z])=>[x,6.35,z]),.95,{turn:242});{const [x,z]=b.at(u,.12);o.lucarne(x,z,242.3,Y+.3,{w:2.5,h:.8,rows:[],deep:3,crest:3.2,fancy:false});loose('#b7ad97',PLAIN,()=>m.arch(b,u,Y+2.3,Y+2.3,.42,.16,.2,14,0,360));m.finial(x,17.1,z,1)}
    // The narrow piece beside the round tower carries the same walk.
    const q=[W(14.9),W(18.4),W(18.4,-7),W(14.9,-7)];k.solid(q,1,11.9,{openings:[small(c,1,8.4,.6,1.2)]});k.solid([c.at(-.02,.5),c.at(3.5,.5),c.at(3.5,-6),c.at(-.02,-6)],11.9,14.4,{openings:[small(face(c.at(-.02,.5),c.at(3.5,.5)),1.1,12.9,.6,.8)]});corbels(c,11.95,{from:0,to:2.9})
    // Roofs: a low one, a steep one over the gate, a wide one that runs into the tower.
    o.hip([W(0),W(8.8),W(8.8,-8),W(0,-8)],W(3,-4),W(8.8,-4),Y,17.6,{gables:[0,1]});o.hip([W(8.6,.45),W(14.9,.45),W(14.9,-7),W(8.6,-7)],W(10.9,-3.2),W(12.5,-3.2),Y+.5,21.8,{over:.4});o.hip([W(14.8,.5),W(20,.5),W(20,-8),W(14.8,-8)],W(15.6,-3.9),W(19.6,-3.9),14.4,21.2,{over:.2,gables:[1,1]})
    m.dormer(...W(4.4,-1),242,14,{w:.95,h:1.15,ink:RED,deep:1.8});m.dormer(...W(16.6,-.5),242,16,{w:.95,h:1.15,ink:RED,deep:1.8});o.stack(...W(7.4,-4.6),152,16,22,{l:1.5,w:.9,style:'plain',hat:false});o.stack(...W(16,-5),152,19,23.2,{l:2.1,w:1,style:'plain',hat:false});o.stack(...W(3.6,-6),152,15.6,19.4,{l:1.4,w:.8,style:'plain',hat:false})
  })
}

/** The large round tower at the south-western corner. */
function tower({k,m,o,corbels}){
  const {loose,block}=m,x=-15.4,z=13.9,q=3.55
  k.using({...story(['South-west tower','Südwestturm'],['A walk on stone brackets runs round this strong tower beside the gate. From its openings the foot of the wall could be defended.','Um diesen starken Turm neben dem Tor läuft ein Wehrgang auf steinernen Kragsteinen. Aus seinen Öffnungen ließ sich der Mauerfuß verteidigen.']),ink:PLASTER,kind:PLAIN},()=>{
    k.cone(x,z,q+.45,q,-5,4,44);k.solid(round(x,z,q,44),3.9,11.9);k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(round(x,z,q+.5,44),11.85,14.4)});loose(TRIM,PLAIN,()=>{k.cone(x,z,q+.55,q+.72,14.2,14.45,44);k.cone(x,z,q+.55,q+.6,11.85,12.05,44)})
    for(let b=88;b<268;b+=12.6)corbels(side(x,z,q-.02,b,.8),11.95)
    for(const [b,y,w,h,e] of [[232,4.4,.8,1.4,0],[222,8.5,.65,1.3,0],[165,4.6,.7,1.3,0],[150,8.4,.65,1.3,0],[238,12.9,.6,.85,.5],[200,12.9,.6,.85,.5],[160,12.9,.6,.85,.5],[125,12.9,.6,.85,.5]]){const f=side(x,z,q+e-.02,b,w+.4);loose(TRIM,PLAIN,()=>{block(f,0,w+.4,y-.2,y+h+.2,.05)});loose('#343c43',PLAIN,()=>block(f,.2,w+.2,y,y+h,.08))}
    o.bell(x,z,[[q+.95,14.35],[q*.62,17.6],[.12,21.4]],{n:44});m.finial(x,21.2,z,1.8)
  })
}

/** The old keep above the west range. */
function keep({k,m,o,ivy}){
  const {loose,block}=m,x=-20.6,z=-8.4,q=3.85
  k.using({...story(['Keep','Bergfried'],['The oldest part: a round keep of the 13th century, the rest of a castle that goes back to the 12th century. A slim turret with a stair leans against it.','Der älteste Teil: ein runder Bergfried des 13. Jahrhunderts, Rest einer Burg, die ins 12. Jahrhundert zurückreicht. Ein schlanker Treppenturm lehnt sich an ihn.']),ink:KEEP},()=>{
    k.solid(round(x,z,q,44),2,20.6);k.solid(round(x,z,q+.12,44),20.6,24.6);loose(TRIM,PLAIN,()=>{k.cone(x,z,q+.1,q+.22,20.5,20.75,44);k.cone(x,z,q+.15,q+.36,24.3,24.62,44)})
    for(const [b,y,w,h] of [[238,22.2,.75,1.3],[185,22.2,.7,1.3],[178,18.2,.8,1.6],[172,14.4,.8,1.6],[300,22.2,.7,1.3],[90,22.2,.7,1.3],[20,22.2,.7,1.3]]){const f=side(x,z,q+(y>21?.1:-.02),b,w+.4);loose(TRIM,PLAIN,()=>block(f,0,w+.4,y-.2,y+h+.25,.05));loose('#343c43',PLAIN,()=>block(f,.2,w+.2,y,y+h,.08))}
    o.bell(x,z,[[q+.55,24.5],[q*.6,28.9],[.1,34.4]],{n:44});loose(LEAD,PLAIN,()=>k.cone(x,z,.4,.05,33.4,35.2,10));m.finial(x,35,z,1)
    const [a,b,g]=[-17.2,-6.2,1.25];k.solid(round(a,b,g,12),2,26.2);loose(DARK,PLAIN,()=>{for(const y of [17,20,23.6]){const f=side(a,b,g-.02,185,.4);block(f,.1,.32,y,y+1,.03)}});o.bell(a,b,[[g+.25,26.1],[.06,30.8]],{n:12});loose(LEAD,PLAIN,()=>k.cone(a,b,.22,.03,30,31.4,8))
    ivy(x,z,q,196,250,3,20.4)
  })
}

/** The round towers at the eastern corners. */
function corner({k,m,o,ivy}){
  const {loose,block}=m
  for(const [u,v,q,Y,top,name,bs] of [[36.9,1.4,2.5,14.2,20.6,0,[190,140,235]],[35.6,21.6,2.4,14.6,21.6,1,[70,20,110]]]){const [x,z]=Q(u,v)
    k.using(name?story(['North-east tower','Nordostturm'],['A round tower between the east range and the hill.','Ein Rundturm zwischen Ostflügel und Hang.']):story(['South-east tower','Südostturm'],['This slimmer round tower closes the south front. Ivy climbs up its foot.','Dieser schlankere Rundturm schließt die Südfassade ab. Efeu klettert an seinem Fuß empor.']),()=>{
      k.solid(round(x,z,q,36),-2,10.6);k.solid(round(x,z,q+.14,36),10.6,Y);loose(TRIM,PLAIN,()=>{k.cone(x,z,q+.12,q+.26,10.5,10.75,36);k.cone(x,z,q+.18,q+.4,Y-.3,Y,36)});for(const b of bs)for(const [y,h] of [[4.6,1.4],[8,1.4],[12,1.2]]){const f=side(x,z,q+(y>11?.12:-.02),b,1.1);loose(TRIM,PLAIN,()=>block(f,0,1.1,y-.2,y+h+.2,.05));loose('#343c43',PLAIN,()=>block(f,.22,.88,y,y+h,.08))}
      o.bell(x,z,[[q+.6,Y-.08],[q*.6,Y+2.7],[.08,top]],{n:36});m.finial(x,top-.1,z,1.2)
    });if(!name)ivy(x,z,q,90,236,-1.4,7.4)}
}

/** The range with its open gallery on the side of the hill. */
function gallery({k,m,o}){
  const {loose,block}=m
  k.using(story(['Gallery','Galerie'],['On the side of the hill an open gallery in the Italian manner borders the court.','An der Hangseite begrenzt eine offene Galerie nach italienischer Art den Hof.']),()=>{
    const f=face(Q(5.4,20.8),Q(27.9,20.8)),n=8,e=f.long/n,w=e*.5-.2,Y=9.4;k.solid(box(.4,23.4,34.6,31),2,12.6)
    const open=[];const g=face(Q(5.4,23.3),Q(27.9,23.3));for(let i=0;i<n;i++)open.push([g.at((i+.5)*e),4.1,i%3===1?'round':'rect',1.1,i%3===1?2.6:2.2,.25,i%3===1?'door':'glass']);k.solid(box(5.4,23.3,27.9,24),3,10.6,{openings:open})
    const h=[];for(let i=0;i<n;i++){const c=-f.long/2+e*(i+.5);for(let j=0;j<=10;j++){const t=Math.PI*(1-j/10);h.push([c+Math.cos(t)*w,6.9+Math.sin(t)*w*.8])}}k.plate(f.frame(f.long/2,-.25),[[-f.long/2,6.9],...h,[f.long/2,6.9],[f.long/2,Y],[-f.long/2,Y]],[],.5)
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++){const [x,z]=f.at(Math.max(.25,Math.min(f.long-.25,i*e)),-.25);k.cone(x,z,.3,.24,4,4.3,12);k.cone(x,z,.21,.18,4.3,6.5,12);k.cone(x,z,.2,.33,6.5,6.92,12)}block(f,0,f.long,Y-.2,Y+.05,.2)})
    const a=Q(.4,20.6),b=Q(34.6,20.6),c=Q(34.6,31.3),d=Q(.4,31.3),R=[Q(3.4,27.6),Q(32,27.6)],P=([x,z],y)=>[x,y,z];k.using({ink:SLATES,kind:SLATE},()=>{o.up(P(a,9.4),P(b,9.4),P(R[1],17),P(R[0],17));o.up(P(b,9.4),P(c,13),P(R[1],17));o.up(P(c,13),P(d,13),P(R[0],17),P(R[1],17));o.up(P(d,13),P(a,9.4),P(R[0],17))});loose(LEAD,PLAIN,()=>k.beam(P(R[0],17.05),P(R[1],17.05),.28,.22))
    k.solid(box(.4,20.9,5.4,24),2,9.4);k.solid(box(27.9,20.9,34.6,24),2,9.4);for(const u of [11,22])o.stack(...Q(u,26.4),75.4,14,18.6,{l:1.3,w:.8,style:'plain',hat:false})
  })
}

function court({k,m,p}){
  const {loose}=m
  k.solid(box(5.6,5.6,27.9,23.3),2.8,4.05,{top:['#d8c3aa',PAVING]});k.using({ink:'#86985f',kind:CLOTH,loose:true},()=>{for(const r of [box(8.4,17.6,24,20.4),box(5.8,14,8.6,20.4)])k.solid(r,4,4.09)})
  k.using(story(['Court and fountain','Hof und Brunnen'],['The paved court has a small fountain in the middle.','Im gepflasterten Hof steht in der Mitte ein kleiner Brunnen.']),()=>{const [x,z]=[1.2,-4.4];k.solid(round(x,z,1.9,8),4,4.6,{holes:[round(x,z,1.55,8)]});loose('#9fc3c4',PLAIN,()=>k.solid(round(x,z,1.56,8),4,4.42));loose(TRIM,PLAIN,()=>{k.cone(x,z,.3,.18,4.2,5.4,10);k.cone(x,z,.18,.85,5.4,5.7,16);k.cone(x,z,.12,.08,5.7,6.3,8)})})
  for(const [x,z] of [[-1.6,-6.4],[2.6,-7],[4.6,-2.6],[-2,-2]]){loose('#a8764f',PLAIN,()=>k.cone(x,z,.3,.42,4,4.6,10));loose('#4f6b3a',LEAVES,()=>{k.cone(x,z,.55,.75,4.6,5.3,9);k.cone(x,z,.75,.1,5.3,6.2,9)})}
}

/** Walls, stairs and the long low house on the slope. */
function terraces({k,m,r}){
  const {loose,block}=m
  k.using({...story(['Drive and terrace wall','Auffahrt und Terrassenmauer'],['The drive climbs to the gate on a high wall. Doors at its foot lead to rooms; behind the castle more cellars are cut into the rock.','Die Auffahrt steigt auf einer hohen Mauer zum Tor an. Türen an ihrem Fuß führen in Räume; hinter dem Schloss sind weitere Keller in den Fels gehauen.']),ink:ROUGH,kind:RUBBLE},()=>{
    const l=[[-18.4,16.8],[-26,20],[-34,23.4],[-44,27.8],[-57,33.6]],y=[4,3.9,3.6,2.8,1.4];for(let i=0;i<4;i++){r.line(l[i],l[i+1],.9,[[...l[i],y[i]],[...l[i+1],y[i+1]]],{rag:.06,step:1.4,foot:-8,seed:200+i})}const f=face(l[2],l[0]);loose(DARK,PLAIN,()=>{for(const u of [2.6,6.4,9.8,13]){block(f,u-.45,u+.45,-4.4,-2.6,.47,.4);m.arch(f,u,-2.6,-2.6,.02,.42,.5,8)}})
    const s=[[-15.8,22.4],[-8,20],[0,17.6],[10,14.6],[20,11.6],[30.4,8.6]];for(let i=0;i<5;i++)r.line(s[i],s[i+1],.8,.35,{rag:.05,step:1.6,foot:-8,seed:210+i});r.line([30.4,8.6],[28.6,1.4],.8,.35,{rag:.05,step:1.6,foot:-8,seed:220})
  })
  k.using({ink:'#5f7f3c',kind:LEAVES,loose:true},()=>{const s=[[-14.8,21.2],[-8,19],[0,16.6],[10,13.6],[20,10.6],[29,7.8]];for(let i=0;i<5;i++){const f=face(s[i],s[i+1]);k.solid([f.at(0,.5),f.at(f.long,.5),f.at(f.long,-.5),f.at(0,-.5)],-.3,1.05)}for(let u=.6;u<34;u+=1.1){const [x,z]=Q(u,-.55);k.cone(x,z,.55,.4,-.3,1.3+.4*Math.sin(u*1.9),6)}})
  // The stairs from the drive to the park, with balustrades.
  k.using({...story(['Garden stairs','Gartentreppe'],['Stone stairs with balustrades lead from the gate down to the park.','Eine Steintreppe mit Balustraden führt vom Tor hinab in den Park.']),ink:'#cfc6b3',kind:ASHLAR},()=>{
    const fly=(a,b,w,y0,y1)=>{const f=face(a,b),n=Math.round(Math.abs(y1-y0)/.24),e=f.long/n;for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+1)/n;k.solid([f.at(i*e,w/2),f.at((i+1)*e+.02,w/2),f.at((i+1)*e+.02,-w/2),f.at(i*e,-w/2)],-8,y)}for(const s of [-1,1])loose(TRIM,PLAIN,()=>{const p=(u,y)=>{const [x,z]=f.at(u,s*w/2);return [x,y,z]},g=u=>y0+(y1-y0)*u/f.long;k.beam(p(0,g(0)+1),p(f.long,g(f.long)+1),.26,.16);for(let u=.15;u<f.long;u+=.36)k.beam(p(u,g(u)),p(u,g(u)+1),.12);for(const u of [0,f.long]){const [x,z]=f.at(u,s*w/2);k.cone(x,z,.24,.24,g(u)-.4,g(u)+1.25,8)}})}
    fly([-22.4,19.6],[-17.2,21.7],2.2,3.1,0);k.solid([[-18.2,20.2],[-15,21.4],[-16.2,24.4],[-19.4,23.2]],-8,0);fly([-17.6,23.6],[-19.8,29],2.6,0,-4.6)
  })
  // The long low house by the pool.
  k.using(story(['House by the pool','Haus am Pool'],['A long low house leans against the terrace wall beside the swimming pool of the hotel.','Ein langes niedriges Haus lehnt sich neben dem Schwimmbecken des Hotels an die Terrassenmauer.']),()=>{
    const f=face([3.6,22.6],[33.6,13.8]),B=5.2,open=[];for(let i=0;i<9;i++)open.push([f.at(1.8+i*3.3),-6.9,'rect',1.5,2.1,.2,'glass']);k.solid([f.at(0),f.at(f.long),f.at(f.long,-B),f.at(0,-B)],-8,-4.3,{openings:open});const P=(u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]},l=f.long;k.using({ink:'#69717b',kind:SLATE},()=>k.solid([f.at(-.3,.4),f.at(l+.3,.4),f.at(l+.3,-B),f.at(-.3,-B)],-4.3,-4.15));k.using({ink:'#69717b',kind:SLATE,loose:true},()=>{k.quad(P(-.3,.4,-4.2),P(l+.3,.4,-4.2),P(l+.3,-B,-1.6),P(-.3,-B,-1.6))});for(const u of [-.3,l+.3]){const t=[P(u,.4,-4.2),P(u,-B,-4.2),P(u,-B,-1.6)];k.polygon(t);k.polygon([...t].reverse())}
    k.solid([[11.6,28.2],[36,20.6],[40.6,36],[16.4,43.6]],-9,-6.85,{top:['#ddd5c2',PAVING],holes:[[[22.6,31.6],[32.6,28.4],[34,32.8],[24,36]]]});loose('#6fc3d6',PLAIN,()=>k.solid([[22.4,31.6],[32.7,28.3],[34.2,32.9],[23.9,36.2]],-9,-7.1));loose('#f1eee6',CLOTH,()=>{for(let i=0;i<7;i++){const [x,z]=[18.2+i*2.6,40.2-i*.82];k.solid([[x,z],[x+.7,z-.2],[x+1.2,z-1.9],[x+.5,z-2.1]],-6.6,-6.4)}})
  })
}

function garden({p,m,k}){
  for(const [x,z,h,kind] of [[-46,33,3,'round'],[-39,30,2,'round'],[-30,27.6,1.6,'round'],[-26,26,1.3,'round'],[-9,24.6,2.6,'round'],[-33,-8,6,'round'],[-31,-15,7,'round'],[40,10,6,'round'],[38,-2,5,'round'],[33,-18,7,'round'],[43,28,5,'round'],[-54,44,3,'round'],[14,60,17,'round'],[26,66,12,'round'],[-8,74,14,'round'],[-34,56,3,'round'],[-60,20,6,'round']])p.tree(x,z,{kind,h,ink:x===-46?'#7c3a40':['#54713a','#5f7a42','#68824a'][Math.round(h)%3]})
  // Tables on the eastern terrace.
  m.loose('#eeeae0',CLOTH,()=>{for(const [x,z] of [[22.4,-13],[25,-11],[24,-15.4],[26.4,-7]]){k.cone(x,z,1.3,.05,7.1,7.8,8);k.cone(x,z,.05,.05,4.6,7.2,6);k.cone(x,z,.5,.5,5.5,5.58,10)}})
}

export const castle=surveyed({
  id:'chissay',name:['Château de Chissay','Schloss Chissay'],place:['Chissay-en-Touraine, France','Chissay-en-Touraine, Frankreich'],spot:[1.1365,47.3369],zero:76,survey:200,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(BARE),land:(x,z,y)=>{const u=(x+11.9)*E[0]+(z-12.1)*E[1],v=(x+11.9)*N[0]+(z-12.1)*N[1];const a=(x-3.6)*.96-(z-22.6)*.28,b=-(x-3.6)*.28-(z-22.6)*.96;return u>.4&&u<35&&v>.4&&v<30.6?Math.min(y,3.6):a>-.6&&a<32&&b>-2&&b<5.4?Math.min(y,-7):y},
  woods:[350,.05],look:{loose:true,wall:['#e6dfce',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:14,story:3.6},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the plan and the heights of the castle. The south and west fronts, the gate, the roofs and the towers are drawn by hand after photographs from the south, south-west and west. Estimated are the fronts towards the court, the gallery, the east side and the north-east tower. The rooms cut into the rock are not shown.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Grundriss und Höhen des Schlosses. Süd- und Westfassade, Tor, Dächer und Türme sind von Hand nach Fotografien aus Süden, Südwesten und Westen gezeichnet. Geschätzt sind die Hoffassaden, die Galerie, die Ostseite und der Nordostturm. Die in den Fels gehauenen Räume sind nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The white castle above the Cher, today a hotel.','Das weiße Schloss über dem Cher, heute ein Hotel.']]],
  mini:{view:[[0,10,-2],212,18,96],foot:-2},home:[[-6,9,2],226,9,84],
  sights:[[['Gate and keep','Tor und Bergfried'],[-20,12,4],244,8,56],[['South front','Südfassade'],[5,8,8],168,3,66],[['Court with gallery','Hof mit Galerie'],[1,6,-8],172,42,52],[['Garden stairs','Gartentreppe'],[-17,3,18],214,8,40],[['South-east tower','Südostturm'],[22,9,2],140,8,46],[['Castle and pool','Schloss und Pool'],[6,2,14],150,26,110],[['From above','Von oben'],[0,4,0],210,50,130]],
  story:[['A castle stood here in the 12th century; the keep dates from the 13th. Around 1450 Pierre Bérard, treasurer of King Charles VII, had the present castle built. Charles VII and Louis XI stayed here. In 1543 it was sold to Philibert Babou.','Schon im 12. Jahrhundert stand hier eine Burg; der Bergfried stammt aus dem 13. Um 1450 ließ Pierre Bérard, Schatzmeister König Karls VII., das heutige Schloss bauen. Karl VII. und Ludwig XI. waren hier zu Gast. 1543 wurde es an Philibert Babou verkauft.'],
    ['In June 1940 the French prime minister Paul Reynaud had his quarters at Chissay while the government fled south. Charles de Gaulle met him here. The castle has been a hotel since 1986.','Im Juni 1940 hatte der französische Ministerpräsident Paul Reynaud in Chissay sein Quartier, während die Regierung nach Süden floh. Charles de Gaulle traf ihn hier. Seit 1986 ist das Schloss ein Hotel.']],
  sources:[['Waymarking: Le château de Chissay','https://waymarking.com/waymarks/wmVHQ2_Le_chteau_de_Chissay_Chissay_en_Touraine_France'],['Routard: Château de Chissay','https://www.routard.com/fr/guide/france/chateaux-de-la-loire/loir-et-cher/chissay-en-touraine/chateau-de-chissay']]
})
