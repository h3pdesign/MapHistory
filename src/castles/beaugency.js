import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {logis} from './logis.js'
import {ruins} from './ruin.js'
import {ASHLAR,BRICK,GLASS,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the garden front to the south-east, v from
// the garden through the court to the keep in the south-west. The zero lies 91 m above the sea, in the court.
const D=turned(0,0,126),{P,F,box,ring,bear}=D
const LIME='#dcd3bf',STONE='#e6decc',GREY='#c2b8a4',ROUGH='#c0b49c',SLATES='#5b626a',LEAD='#8b9298',BRICKS='#b0705a',RED='#7a2f3a',OLD='#c3b69c',PALE='#d3c8b1'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-1.5,-25],[29.5,-1],[23,8],[7,30],[-1,32],[-18,42],[-31,34],[-26,13],[-16,-2],[-17,-10]],[[-48,57],[-36,41],[-17,57],[-30,75]],[[-6,55],[8,36],[22,29],[34,8],[60,12],[62,30],[50,40],[34,56],[14,76]]]
const at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]},story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  pave(data,ring([[14,1],[24,1],[31,24],[31,60],[24,56],[-2,54],[12,44],[13,30]]));pave(data,ring([[-8,0],[7,0],[5,23],[-8,23]]))
  k.using({ink:LIME,kind:PLAIN},()=>{
    const t=logis(k,D,{wall:LIME,stone:STONE,shade:'#c4baa5',pane:'#6d6a60',slate:SLATES,lead:LEAD,brick:BRICKS})
    /** A window painted on a wall that has no openings. */
    const flat=(f,c,y,w,h,o={})=>{const u=f.c?f.c(c):c;t.win(f,c,y,w,h,{hood:'none',rim:.16,rows:4,...o,blind:true});t.loose('#363e45',GLASS,()=>{const q=o.round?[[u-w/2,y],[u+w/2,y],...t.arcs(u,y+h-w/2,w,w/2,8)]:[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]];k.polygon(q.map(([a,b])=>t.spot(f,a,.025,b)))});if(o.cross)t.loose(STONE,PLAIN,()=>{t.block(f,u-.07,u+.07,y,y+h,.07);t.block(f,u-w/2,u+w/2,y+h*.58,y+h*.58+.13,.07)})}
    /** A body with the outline `pts` [[u, y]] seen from the south, from v0 to v1. */
    const prism=(pts,v0,v1)=>t.slab(Object.assign(t.south(v1,0,1)),pts,0,v0-v1)
    /** Slopes of slate over such an outline. */
    const skin=(pts,v0,v1,over=.2)=>k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<pts.length-1;i++){const [[a,b],[c,d]]=[pts[i],pts[i+1]],q=[at(a,b+.1,v0-over),at(c,d+.1,v0-over),at(c,d+.1,v1+over),at(a,b+.1,v1+over)],l=q.map(([x,y,z])=>[x,y-.16,z]);t.o.up(...q);k.polygon(l);k.polygon([...l].reverse());for(let j=0;j<4;j++){const n=(j+1)%4;k.quad(q[j],q[n],l[n],l[j]);k.quad(q[n],q[j],l[j],l[n])}}})
    const all=[k,t,{flat,prism,skin}]
    house(...all);west(...all);chapel(...all);gallery(...all);tower(...all);keep(k,t,ruins(k,ground));church(k)
    for(const [u,v,h] of [[33,-13,11],[-6,52,15],[-23,20,13]]){const [x,z]=P(u,v);p.tree(x,z,{h,kind:'round',ink:'#5c7340'})}
    // Garden below the north front, shrubs before the gallery.
    t.loose('#4f6d37',LEAVES,()=>{k.solid(box(-14,-37.4,14.6,-36.2),-1.4,1);k.solid(ring([[13,-36],[14.4,-36],[15,-21],[13.8,-21]]),-1.4,1.3);const [x,z]=P(4,-26);k.cone(x,z,.9,1,-.8,1,9);k.cone(x,z,1,.05,1,6.5,9)
      for(const [u,v,r] of [[14.6,4,1.1],[14.4,6.4,1.2],[13.9,8.6,1],[13.2,14.6,1.2],[12.9,17,1.3],[12.5,19.4,1.1]]){const [x,z]=P(u,v);k.cone(x,z,r,r*1.05,-1.4,.3,9);k.cone(x,z,r*1.05,r*.4,.3,1,9)}
      for(const [u,v] of [[14.3,9.8],[13.6,13.1],[12.7,21]]){const [x,z]=P(u,v);k.cone(x,z,.32,.38,-1,.6,7);k.cone(x,z,.38,.03,.6,3.6,7)}})
    t.loose('#a99e87',PLAIN,()=>{for(const [u,v] of [[-6,-29],[-1,-29],[4,-29],[8,-29]])k.solid(box(u-1.5,v-2,u+1.5,v+2),-1,-.1)});t.loose('#7b9a56',LEAVES,()=>{for(const [u,v] of [[-6,-29],[-1,-29],[8,-29]])k.solid(box(u-1.3,v-1.8,u+1.3,v+1.8),-.4,.35)})
  })
}
const lit=(o={})=>({cross:1,rows:5,cols:4,hood:'none',rim:.16,...o})

function house(k,t,{flat}){
  const {loose,block}=t,W=-13.3,E=14.2,N=-19.1,S=-8.8,Y=14.2
  k.using(story(['House of Dunois','Logis des Dunois'],['The tall house over the garden was enlarged for Dunois from about 1452 to 1460 and changed again around 1520. Parts of its walls are older, with traces of Romanesque windows.','Das hohe Haus über dem Garten wurde für Dunois von etwa 1452 bis 1460 vergrößert und um 1520 nochmals verändert. Teile der Mauern sind älter und zeigen Reste romanischer Fenster.']),()=>{
    const n=t.north(N,W,E),s=t.south(S,W,E),w=t.west(W,N,S),op=[]
    for(const u of [9.2,3.5])op.push(...t.win(n,u,11.1,1.35,2.2,lit()),...t.win(n,u,6.1,1.35,2.5,lit()),...t.win(n,u,1.6,1.35,2.5,lit()))
    for(const [y,h] of [[11,2],[6.1,2.5],[1.5,2.6]])op.push(...t.win(n,-9,y,1.45,h,lit()))
    op.push(...t.win(n,12.4,12,.7,.9,lit({cross:0,cols:2,rows:2})),...t.win(n,6.4,11.3,.65,2,lit({cross:0,cols:2})),...t.win(n,11.9,-.5,.9,2.1,lit({door:'wood',cross:0})),...t.win(n,-4.6,-.6,.9,2.1,lit({door:'wood',cross:0})),...t.win(w,-14,9.6,.5,.8,lit({cross:0,cols:2,rows:2})))
    for(const u of [3.6,6.3])for(const [y,h] of [[1,2.4],[5.6,2.4],[10.4,2]])op.push(...t.win(s,u,y,1.2,h,lit()))
    k.using({kind:PLASTER},()=>k.solid(box(W,N,E,S),-5,Y,{openings:op}))
    t.belt(n,[[Y-.28,.28,.2]]);t.belt(s,[[Y-.28,.28,.2]]);for(const u of [0,n.long])t.m.quoins(n,u,-1,Y-.4,{w:.7,h:.5})
    k.using({ink:OLD,kind:RUBBLE},()=>t.end(w,Y,22.1,.6));k.using({kind:PLASTER},()=>t.end(t.east(E,N,S),Y,21.7,.4));t.along(W+.4,N,E+.1,S,Y,21.8,{over:.35,ends:.02})
    for(const u of [9.2,-4.9,-8.9])t.dorm(n,u,Y-.1,{w:.8,h:1.25,side:.28,foot:.35,deep:2,top:'gable',crest:.95,ink:'#8d8270',kind:WOOD,head:.15});for(const u of [-6.2,5.4])t.dorm(s,u,Y-.1,{w:.7,h:1.1,side:.25,foot:.3,deep:2,top:'gable',crest:.8,ink:'#8d8270',kind:WOOD,head:.15})
    t.flue(-2.4,-13.6,1.7,1.1,19,24.3,{ink:'#a59a86'});t.flue(-12.4,-13.4,.8,1.8,17,24.2);t.flue(13.4,-13.8,.7,1.1,20,23.4)
    // The round turret of the garden front, its head clad in slate.
    const [x,z]=t.tower(-1.7,-19.7,1.8,-3,13.4,[[0,1.4,.4,1,{slit:1}],[0,5.6,.45,1.1,{slit:1}],[10,9.6,.4,.9,{slit:1}]],{n:24,kind:PLASTER});k.using({ink:'#646b72',kind:SLATE},()=>{k.cone(x,z,1.85,2.15,13.2,13.7,8);k.cone(x,z,2.15,2.15,13.7,15.9,8)});t.o.bell(x,z,[[2.45,15.8],[1.35,18.2],[.05,22.2]],{n:8});t.point(x,z,22,1.1)
  })
  k.using(story(['Stair tower','Treppenturm'],['A six-sided tower in the corner of the court holds the spiral stair.','Ein sechsseitiger Turm in der Hofecke birgt die Wendeltreppe.']),()=>{
    const [x,z]=P(-1.2,-6.9),r=2.75,c=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return P(-1.2+Math.cos(a)*r,-6.9+Math.sin(a)*r)}),f=t.south(-6.9+r*.866,-2.5,.2)
    k.solid(c,-1,14.9,{openings:[...t.win(f,-1.2,.1,1.1,2.2,lit({door:'wood',cross:0})),...[4,7.4,11].flatMap(y=>t.win(f,-1.2,y,.7,1.5,lit({cross:0,cols:2})))]})
    k.using({ink:STONE},()=>k.solid(c.map(([a,b])=>[x+(a-x)*1.05,z+(b-z)*1.05]),14.6,14.95));t.o.bell(x,z,[[3.05,14.9],[1.5,18.2],[.06,21.6]],{n:6});t.point(x,z,21.4,1.6);t.across(-2.6,-13,.2,-6.9,15.4,19.6,{over:.1})
    loose('#e9e5da',PLAIN,()=>{const g=t.south(-4.7,-1.7,-.7);t.slab(g,Array.from({length:14},(_,i)=>[.5+Math.cos(i/14*6.2832)*.42,16+Math.sin(i/14*6.2832)*.42]),.25,-1.2)})
  })
}

function west(k,t){
  k.using(story(['West wing and round tower','Westflügel und Rundturm'],['A wing under a single slope and a round tower close the court to the west.','Ein Flügel unter einem einseitigen Dach und ein runder Turm schließen den Hof nach Westen.']),()=>{
    const e=t.east(-5.8,-8.8,-.6),s=t.south(-.6,-13.3,-5.8),op=[];for(const [y,h] of [[1,2.3],[5.6,2.3],[9.8,1.8]])op.push(...t.win(e,-4.2,y,1.2,h,lit()));op.push(...t.win(e,-6.9,.05,1,2.2,lit({door:'wood',cross:0})))
    k.using({kind:PLASTER},()=>k.solid(box(-13.3,-9,-5.8,-.6),-4,12.5,{openings:op}));k.using({ink:OLD,kind:RUBBLE},()=>{t.slab(s,[[0,12.5],[7.5,12.5],[7.5,12.6],[0,18.8]],0,-8.6);t.slab(t.west(-13.3,-14,-.6),[[0,12.5],[13.4,12.5],[13.4,19.3],[5.4,19.3],[0,22.2]],0,-.55)})
    const q=[at(-13,18.95,-12),at(-5.4,12.55,-12),at(-5.4,12.55,-.4),at(-13,18.95,-.4)],l=q.map(([x,y,z])=>[x,y-.18,z]);k.using({ink:SLATES,kind:SLATE},()=>{t.o.up(...q);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],l[j],l[i]);k.quad(q[j],q[i],l[i],l[j])}})
    const [x,z]=t.tower(-16.4,-3.3,3.5,-4,14.4,[[300,10.2,1,1.6,lit({cross:0})],[330,5.4,.7,1.1,lit({cross:0,cols:2})],[262,6.8,.7,1.1,lit({cross:0,cols:2})]],{n:32,kind:PLASTER});k.using({ink:STONE},()=>k.cone(x,z,3.52,3.72,14.1,14.45,32));t.o.bell(x,z,[[3.95,14.3],[2.6,17],[.1,20.6]],{n:32})
  })
}

function chapel(k,t,{flat,prism,skin}){
  const {loose,block}=t,H=[[8,11.6],[14.5,18.2],[18.2,15.1],[22.3,8.4]],G=[[15.4,9.3],[18.9,15],[22.3,8.4]]
  /** An arch at an end of the passage. */
  const gate=(f,y0,top)=>{const u=f.c(19.7),r=1.5,g=f.frame(u,-.3);k.plate(g,[[-r,top-r],...Array.from({length:13},(_,i)=>{const a=Math.PI*(1-i/12);return [Math.cos(a)*r,top-r+Math.sin(a)*r]}),[r,top-r],[r,1.7],[-r,1.7]],[],.6);loose(STONE,PLAIN,()=>t.m.arch(f,u,y0,top-r,r,.32,.06,12))}
  k.using(story(['Gate and chapel of Saint George','Torweg und Georgskapelle'],['The lane from the town passes under the castle. Above it lies the chapel of Saint George, probably of the second quarter of the 14th century, with a tall window in its gable.','Die Gasse aus der Stadt führt unter dem Schloss hindurch. Darüber liegt die Georgskapelle, wohl aus dem zweiten Viertel des 14. Jahrhunderts, mit einem hohen Fenster im Giebel.']),()=>{
    const n=t.north(-19.1,15.4,22.3),s=t.south(-4,8,22.3),e=t.east(22.3,-19.1,-4)
    k.using({ink:LIME,kind:ASHLAR},()=>{k.solid(box(14,-19.1,18.2,-4),-7,1.6);k.solid(box(21.2,-19.1,22.3,-4),-7,1.6);k.solid(box(14.2,-19.1,22.3,-13.5),1.6,8.4);prism([[15.4,8.4],...G.slice().reverse()],-19.1,-13.5)})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(box(8,-13.5,22.3,-4),1.6,8.4);k.solid(box(8,-13.5,14,-4),-3,1.6);prism([[8,8.4],[22.3,8.4],[18.2,15.1],[14.5,18.2],[8,11.6]],-13.5,-4);gate(s,-3,1.5)});k.using({ink:LIME,kind:ASHLAR},()=>gate(n,-6,.6))
    skin(G,-19.1,-13.5,0);skin(H,-13.5,-4.4,0)
    const u=n.c(19);loose('#363e45',GLASS,()=>k.polygon([[u-1.1,5.8],[u+1.1,5.8],[u+1.1,8.6],[u+.75,9.7],[u,10.6],[u-.75,9.7],[u-1.1,8.6]].map(([a,b])=>t.spot(n,a,.03,b))));loose(STONE,PLAIN,()=>{const L=(a,b,w=.14)=>k.beam(t.spot(n,...a),t.spot(n,...b),w);const o=(p)=>[u+p[0],.08,p[1]];const R=[[-1.15,5.7],[-1.15,8.6],[-.8,9.75],[0,10.7],[.8,9.75],[1.15,8.6],[1.15,5.7],[-1.15,5.7]];R.forEach((p,i)=>i&&L(o(R[i-1]),o(p),.28));for(const a of [-.38,.38])L(o([a,5.7]),o([a,8.4]),.1);for(let i=0;i<12;i++){const c=i/12*6.2832,d=(i+1)/12*6.2832;L(o([Math.cos(c)*.62,9.2+Math.sin(c)*.62]),o([Math.cos(d)*.62,9.2+Math.sin(d)*.62]),.1)}for(const q of [-.38,.38])for(const [a,b] of [[-.38,0],[0,.38]])L(o([q+(a||0),a?8.4:8.75]),o([q+(b||0),b?8.4:8.75]),.09)})
    flat(n,19.6,1.4,1.2,1.7,{cols:3,rows:3});flat(s,18.1,8.7,.9,1.7,{rows:3});loose('#4a4640',PLAIN,()=>block(s,s.c(17.9)-.3,s.c(17.9)+.3,12.4,13.1,.02));for(const v of [-16,-11,-7])flat(e,v,4.4,.7,2.2,{round:true,cols:2})
    loose(ROUGH,RUBBLE,()=>{for(const [f,a,o] of [[n,21.9,.6],[e,-13.4,.6],[e,-4.8,.6],[s,21.9,.7]]){const c=f.c(a);block(f,c-.45,c+.45,-6,6,o,-.1,o+.35);t.slab(f,[[c-.45,6],[c+.45,6],[c+.45,6.9],[c-.45,6.9]],o*.5,-.1)}});loose(STONE,PLAIN,()=>k.beam(at(18.9,15.1,-19),at(18.9,16,-19),.16))
    // The small bell gable, open to the sky.
    const g=s.frame(s.c(17.4),-.3);k.using({ink:ROUGH,kind:RUBBLE},()=>k.plate(g,[[-1,14.8],[1,14.8],[1,17.6],[0,18.9],[-1,17.6]],[[[-.42,16],[.42,16],[.42,17],[.25,17.4],[0,17.55],[-.25,17.4],[-.42,17]]],.6));loose(STONE,PLAIN,()=>{for(const q of [-1,1])k.beam(t.spot(s,s.c(17.4)+q*1.1,-.3,17.6),t.spot(s,s.c(17.4),-.3,19),.7,.14)})
  })
  k.using(story(['House of Longueville','Logis des Longueville'],['The part towards the square belongs to the building time of Jean d’Orléans-Longueville, early in the 16th century.','Der Teil zum Platz hin gehört in die Bauzeit von Jean d’Orléans-Longueville im frühen 16. Jahrhundert.']),()=>{
    const s=t.south(.7,8.2,17.2),e=t.east(17.2,-4,.7),q={cross:0,cols:2,rows:2},op=[];for(const [v,y,w,h] of [[-.8,9.9,.5,1.1],[-2.7,10.2,.35,.55],[-1,5.2,.5,1.1],[-2.9,1.4,.4,.8]])op.push(...t.win(e,v,y,w,h,lit(q)))
    k.using({ink:GREY,kind:PLASTER},()=>{k.solid(box(8.2,-4.1,17.2,.7),-3,12,{openings:op});t.end(s,12,16.8,.4,s.c(12))});t.across(8.2,-4.4,17.2,.7,12,16.9,{mid:12,over:.3});t.m.quoins(s,s.long,-1.6,11.8,{w:.8,h:.55});t.m.quoins(e,0,-1.6,11.8,{w:.8,h:.55});t.m.quoins(s,0,8.6,11.8)
    t.flue(13,.95,1.3,.8,8,18.9)
    const w=t.west(8,-9,0);for(const [v,y] of [[-6,1],[-3,1],[-6,5.4],[-3,5.4]])flat(w,v,y,1.1,2.1,{cross:true})
  })
}

function gallery(k,t,{flat,prism,skin}){
  const {loose,block}=t,A=[13.7,1],B=[10.5,22.6],l=Math.hypot(B[0]-A[0],B[1]-A[1]),f=F(B[0],B[1],A[0],A[1]),c=s=>f.long-s
  k.using(story(['Entrance wing','Eingangsflügel'],['The wing towards Place Dunois has the main gate under a pointed arch. Windows with stone crosses stand below, small square ones above.','Im Flügel zur Place Dunois liegt das Haupttor unter einem Spitzbogen. Unten sitzen Fenster mit Steinkreuz, darüber kleine quadratische.']),()=>{
    const op=[],w=6.2,u=c(10)
    for(const s of [2.2,6.1,10,13.9,17.9]){op.push(...t.framed(f,c(s),6.1,1.25,1.4,{ink:STONE,cols:4,rows:3,tooth:.4}));if(s!==10)op.push(...t.framed(f,c(s),2.7,1.3,2.1,{cross:1,rows:4,cols:4,tooth:.4}))}
    op.push([f.at(u),-1.6,'segment',3,4.1,.7,'door'])
    k.using({ink:GREY,kind:PLASTER},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],-3,8.6,{openings:op}))
    t.belt(f,[[8.3,.3,.24]]);const q=[f.at(f.long+.2),f.at(-6.4),f.at(-6.4,-w),f.at(f.long+.2,-w)]
    k.using({ink:GREY,kind:PLASTER},()=>k.solid([f.at(-6.4,-3),f.at(.05,-3),f.at(.05,-w),f.at(-6.4,-w)],-2,8.5))
    t.gabled([q[1],q[0],q[3],q[2]],f.at(-6.4,-w/2),f.at(f.long+.2,-w/2),8.55,11,{over:.3})
    t.m.gable(F(...uv(f.at(-6.4,-w)),...uv(f.at(-6.4))),8.5,10.9,{thick:.4,cope:null})
    // The gate: a pointed arch on small columns around the door.
    const half=Array.from({length:9},(_,i)=>{const a=i/8*Math.acos(.6/2.55);return [2.55*Math.cos(a)-.6,2.55*Math.sin(a)]})
    loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*1.72-.24,u+s*1.72+.24,-1.6,3.1,.06);t.slab(f,[[u-1.95,2.95],[u+1.95,2.95],...half.map(([x,y])=>[u+x,3.05+y]),...half.slice(0,8).reverse().map(([x,y])=>[u-x,3.05+y])],.05,-.02);for(const s of [-1,1]){for(let i=0;i<8;i++)k.beam(t.spot(f,u+s*half[i][0],.12,3.05+half[i][1]),t.spot(f,u+s*half[i+1][0],.12,3.05+half[i+1][1]),.24);block(f,u+s*1.95-.1,u+s*1.95+.1,-1.4,2.8,.22);block(f,u+s*1.95-.2,u+s*1.95+.2,2.75,3.1,.3)}t.m.arch(f,u,1.5,1.5,1.52,.16,.09,10)})
    loose('#a83440',PLAIN,()=>{for(const [s,y] of [[4.1,4.4],[8.1,5.1],[12,5.1],[16,4.4],[20.2,3.4]]){const a=c(s);t.slab(f,[[a-.38,y+.5],[a,y],[a+.38,y+.5],[a+.38,8.1],[a-.38,8.1]],.1,.05)}});loose('#efe3d6',PLAIN,()=>{for(const [s,y] of [[4.1,6.2],[8.1,6.6],[12,6.6],[16,6.2],[20.2,5.4]])block(f,c(s)-.2,c(s)+.2,y,y+.35,.13,.1)})
    const b=F(...uv(f.at(f.long,-w)),...uv(f.at(0,-w)));for(const s of [4,8.2,15,19])for(const [y,h] of [[1,2],[5.6,1.4]])flat(b,s,y,1.15,h,{rows:3})
    loose(RED,WOOD,()=>t.slab(b,[[b.long-14,0],[b.long-9.8,0],[b.long-9.8,2.8],[b.long-14,2.8]],.04,-.05))
  })
  k.using(story(['Court','Hof'],['A long wing closes the court to the west. The building at its south end dates from the 19th century.','Ein langer Flügel schließt den Hof nach Westen. Der Bau am Südende stammt aus dem 19. Jahrhundert.']),()=>{
    const e=t.east(-8.3,-.6,23.6),op=[];for(const v of [2,5.8,9.6,13.4,17.2,21])op.push(...t.win(e,v,1,1.2,2.2,lit()),...t.win(e,v,5.7,1.2,1.8,lit({cross:0})))
    k.using({kind:PLASTER},()=>{k.solid(box(-14.7,-.6,-8.3,23.6),-3,10,{openings:op});prism([[-14.7,10],[-8.3,10],[-8.3,10.1],[-12,11.7],[-14.7,11.2]],-.6,23.6)});skin([[-14.7,11.2],[-12,11.7],[-8,9.95]],-.6,23.6,0)
    const n=t.north(23.6,-15.4,4.6),qs=[];for(const u of [-7,-3.4,.2])qs.push(...t.win(n,u,1.6,1.1,2.1,lit({cross:0})));k.using({ink:'#cdc3ae',kind:PLASTER},()=>k.solid(box(-15.4,23.6,4.6,31.8),-2,6.2,{openings:qs}));k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const u of [-15.4,4.2])t.slab(t.east(u+.4,23.6,31.8),[[8.2,6.1],[0,6.1],[0,11.9]],0,-.4);k.solid(box(-15.4,31.2,4.6,31.8),6.1,11.8)})
    const q=[at(-15.7,6.2,23.3),at(4.9,6.2,23.3),at(4.9,12.05,32),at(-15.7,12.05,32)],d=q.map(([x,y,z])=>[x,y-.18,z]);k.using({ink:SLATES,kind:SLATE},()=>{t.o.up(...q);k.polygon(d);k.polygon([...d].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],d[j],d[i]);k.quad(q[j],q[i],d[i],d[j])}})
  })
}
/** Back from the map to the plan. */
const [CX,SX]=P(1,0),uv=([x,z])=>[x*CX+z*SX,z*CX-x*SX]

function tower(k,t){
  k.using(story(['Corner pavilion','Eckpavillon'],['A square pavilion of the early 16th century with carved bands and a window in a rich frame. Torn stones on its side show where another building stood.','Ein quadratischer Pavillon des frühen 16. Jahrhunderts mit verzierten Bändern und einem reich gerahmten Fenster. Ausgerissene Steine an seiner Seite zeigen, wo ein weiterer Bau stand.']),()=>{
    const a=8.3,b=14.4,n=22.5,s=28.6,E=t.east(b,n,s),S=t.south(s,a,b),N=t.north(n,a,b),W=t.west(a,n,s),op=[...t.win(E,25.4,8.25,1,1.75,lit({cross:0,rim:.3,rows:4,cols:2})),...t.win(E,25.4,5.4,.4,1.15,{hood:'none',rim:.12,cols:2}),...t.win(S,10.4,2.4,.28,.8,{hood:'none',rim:.1,cols:2})]
    k.using({kind:PLASTER},()=>k.solid(box(a,n,b,s),-3,10.6,{openings:op}));for(const f of [E,S,N])t.belt(f,[[4.4,.16,.16],[7.9,.18,.2],[10.25,.35,.24]]);t.loose(STONE,PLAIN,()=>{t.block(E,E.c(25.4)-.95,E.c(25.4)+.95,8.1,8.25,.16);t.block(E,E.c(25.4)-.07,E.c(25.4)+.07,8.25,8.25,.03);t.block(E,E.c(25.4)-.5,E.c(25.4)+.5,9.25,9.4,-.02,-.2)})
    const [x,z]=P((a+b)/2,(n+s)/2),m=(n+s)/2;t.o.hip([P(b,s),P(a,s),P(a,n),P(b,n)],P((a+b)/2+.02,m),P((a+b)/2-.02,m),10.6,15.9,{over:.35});t.point(x,z,15.8,1.7);t.flue(9.2,27.2,.9,1.7,10.2,16.8)
    // The low house beside it.
    const w=t.east(8.2,32.2,42),g=t.south(42,-5,8.2),oq=[];for(const v of [34.4,37,39.6])oq.push(...t.win(w,v,1.7,1.2,2.3,{hood:'none',cols:4,rows:4,door:v===37}));k.using({ink:PALE,kind:RUBBLE},()=>{k.solid(box(-5,32.2,8.2,42),-2,5.3,{openings:oq});t.end(g,5.3,10.9,.5)});t.across(-5,32.2,8.2,42,5.3,11,{over:.3});t.flue(1.6,41.4,1,.6,9.5,12.4);for(const v of [34.6,38.9])t.dorm(w,v,5.3,{w:.8,h:1.2,side:.2,foot:.3,deep:1.8,top:'gable',crest:.6,ink:'#e4dfd3',kind:WOOD,head:.1})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(let i=0;i<9;i++)k.solid(box(a-.35-(i*.37%.5),s-.9,a+.1,s-.05),-1+i*1.1,-.2+i*1.1)})
  })
}

function keep(k,t,r){
  const C=[7.03,64.1],q=(a,b)=>[C[0]+a,C[1]+b],c=[[-8.6,-6.6],[13.6,-4.5],[12.7,12.6],[-9.3,10.7]],lerp=(a,b,s)=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s]
  k.using(story(['Keep, the Tour de César','Wohnturm, die Tour de César'],['The square keep was begun between 1015 and 1030. It is a shell today: floors and roof are gone, and a gallery inside looks into the open middle.','Der viereckige Wohnturm wurde zwischen 1015 und 1030 begonnen. Heute ist er eine leere Hülle: Böden und Dach fehlen, und ein Umgang im Inneren blickt in die offene Mitte.']),()=>{
    const out=c.map(p=>P(...q(...p))),mid=[2.1,3.05],inn=c.map(([a,b])=>P(...q(mid[0]+(a-mid[0])*.77,mid[1]+(b-mid[1])*.71))),wins=[]
    // Windows of the four sides, by the part of the side from left to right seen from outside.
    const sides=[[c[1],c[0],[[.27,35.3,1.5,2.4,'rect',1],[.8,34.4,1.3,2.1,'rect',1],[.25,28.9,1.2,1.5,'rect'],[.25,22.4,1.1,1.5,'round'],[.27,16.6,1,1.9,'round'],[.62,15.8,.9,1.6,'round'],[.26,10,.35,1.6,'rect'],[.8,10,.3,1.4,'rect']]],[c[2],c[1],[[.3,34.8,1.3,2.1,'rect',1],[.68,28.6,1.1,1.6,'round'],[.3,21.6,1.1,1.7,'round'],[.7,16,1,1.7,'round'],[.5,9.5,.35,1.5,'rect']]],[c[3],c[2],[[.3,34.6,1.3,2.1,'rect',1],[.7,28.4,1.1,1.6,'round'],[.28,22,1.1,1.6,'round'],[.7,16,1,1.7,'round'],[.3,10.6,.4,1.5,'rect']]],[c[0],c[3],[[.3,34.8,1.3,2.1,'rect',1],[.3,28.6,1.1,1.6,'rect'],[.72,28.6,1.1,1.6,'round'],[.3,21.6,1.1,1.7,'round'],[.72,15.6,1,1.7,'round']]]]
    for(const [a,b,list] of sides)for(const [s,y,w,h,kind,open] of list){const p=P(...q(...lerp(a,b,s)));wins.push([...p,y,w,h,kind,...open?[]:['dark',1.2]])}
    k.using({ink:OLD,kind:RUBBLE},()=>{r.wall(out,39,{rag:.55,step:1.3,inner:[inn],foot:-3,windows:wins})
      // Flat buttresses that rise the whole height, and the corners.
      const post=(p,d,w,o,top)=>{const n=[d[1],-d[0]],Q=(s,e)=>P(...q(p[0]+d[0]*s+n[0]*e,p[1]+d[1]*s+n[1]*e));r.wall([Q(-w/2,.05),Q(w/2,.05),Q(w/2,-o),Q(-w/2,-o)].reverse(),top,{rag:.5,step:.8,foot:-3,seed:p[0]})}
      sides.forEach(([a,b],i)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(const s of l>19?[.055,.36,.66,.945]:[.07,.5,.93])post(lerp(a,b,s),[-d[0],-d[1]],1.5,-.75,s>.1&&s<.9?37.4:38.9)})})
    k.using({ink:PALE,kind:RUBBLE},()=>k.solid(c.map(([a,b])=>P(...q(mid[0]+(a-mid[0])*1.045,mid[1]+(b-mid[1])*1.05))),-3,3.4))
    // The floor inside and the gallery around the open middle.
    const hole=[.42,.42],g=c.map(([a,b])=>P(...q(mid[0]+(a-mid[0])*hole[0]+1,mid[1]+(b-mid[1])*hole[1]+1)));k.using({ink:'#a59c8a',kind:PLAIN},()=>{k.lid(inn,5);k.solid(inn,14.6,14.95,{holes:[g]})})
  })
}

function church(k){
  // Its own axis leans about four degrees from the castle: a to the east, b along the nave to the west door.
  const o=P(51.7,12),E=turned(o[0],o[1],130.1),t=logis(k,E,{wall:LIME,stone:STONE,shade:'#c4baa5',pane:'#6d6a60',slate:SLATES,lead:LEAD}),{ring:R,box:B}=E
  const q={hood:'none',rim:.16,round:true,cols:2,rows:4},cone=(a,b,r,y0,y1)=>{const [x,z]=E.P(a,b);t.o.bell(x,z,[[r+.3,y0],[.1,y1]],{n:28})}
  k.using(story(['Abbey church of Notre-Dame','Abteikirche Notre-Dame'],['The church of the Augustinian abbey was built in the 1140s. It is drawn here in simple form.','Die Kirche der Augustinerabtei entstand in den 1140er Jahren. Sie ist hier vereinfacht gezeichnet.']),()=>{
    const w=t.west(-5.7,6,38),e=t.east(5.6,6,38),ow=[],oe=[],vs=[9.6,14,18.4,22.8,27.2,31.6];for(const v of vs){ow.push(...t.win(w,v,12.3,1.1,2.2,q));oe.push(...t.win(e,v,12.3,1.1,2.2,q))}
    k.using({kind:ASHLAR},()=>{k.solid(B(-5.7,5,5.6,38),-3,15.6,{openings:[...ow,...oe]});k.solid(B(-5.7,-15,5.6,-5),-3,15.4);k.solid(B(-9.8,-6.2,10.6,6.2),-3,14.6)
      const s=t.south(38,-5.7,5.6);t.end(s,15.6,22.2,.8);for(const f of [t.west(-9.8,-6.2,6.2),t.east(10.6,-6.2,6.2)])t.end(f,14.6,21.8,.6)
      const [x,z]=E.P(0,-15);k.cone(x,z,5.7,5.7,-3,15.4,36);k.cone(x,z,11.4,11.4,-6,6.8,40);for(const [a,b] of [[0,-28],[-9.4,-24.6],[10.6,-23]]){const [x,z]=E.P(a,b);k.cone(x,z,3.1,3.1,-6,5.4,20);t.o.bell(x,z,[[3.4,5.3],[.1,7.8]],{n:20})}
      k.solid(B(-11.4,-15,11.4,-5),-4,7);k.solid(B(-11.2,6,-5.5,38),-3,8.4);k.solid(B(5.4,6,11,38),-3,8.2)
      t.o.bell(x,z,[[11.8,6.7],[5.6,11]],{n:40})})
    k.using({ink:PALE,kind:ASHLAR},()=>{for(let i=0;i<11;i++){const f=face(E,0,-15,5.74,-100+i*20);pane(k,t,f,.8,11.7,1.1,2.2);if(i%2===0){const g=face(E,0,-15,11.45,-100+i*20);pane(k,t,g,.8,2,1.1,2.6)}}})
    // Lean-to roofs of the aisles, then the high roofs.
    const lean=(a0,y0,a1,y1,b0,b1)=>{const c=[[a0,y0,b0],[a1,y1,b0],[a1,y1,b1],[a0,y0,b1]].map(([a,y,b])=>{const [x,z]=E.P(a,b);return [x,y,z]});k.using({ink:SLATES,kind:SLATE},()=>{t.o.up(...c);k.polygon(c.map(([x,y,z])=>[x,y-.15,z]));k.polygon(c.map(([x,y,z])=>[x,y-.15,z]).reverse())});k.using({kind:ASHLAR},()=>{for(const b of [b1,b0]){const f=t.south(b,-20,20);t.slab(f,[[a0+20,y0-.1],[a1+20,y1-.1],[a1+20,y0-.15]],-.05,-.3)}})}
    lean(-11.6,8.3,-5.6,11.8,6,38);lean(11.4,8.1,5.5,11.6,6,38);lean(-11.6,6.9,-5.6,11,-15,-6);lean(11.6,6.9,5.5,11,-15,-6)
    t.across(-5.7,0,5.6,38,15.6,22,{over:.35});t.across(-5.7,-15,5.6,0,15.4,21.6,{over:.35});t.along(-9.8,-6.2,10.6,6.2,14.6,21.8,{over:.35});cone(0,-15,5.7,15.3,21.5)
    const n=t.west(-11.2,6,16);pane(k,t,t.west(-9.8,-6.2,6.2),6.2,9.4,1.4,3);for(const v of vs)pane(k,t,t.east(11,6,38),38-v,3,1,2.6);for(const v of [2.5,7])pane(k,t,n,v,3,1,2.6)
    const s=t.south(38,-5.7,5.6);pane(k,t,s,4,9.6,1.7,4);k.using({kind:ASHLAR},()=>t.m.arch(s,4,0,2.6,1.4,.7,.2,12));t.loose('#6b5545',WOOD,()=>t.slab(s,[[2.7,-.2],[5.3,-.2],...t.arcs(4,2.6,2.6,1.3,8)],.04,-.05))
    // The square tower beside the west door and the building on the side of the square.
    const T=[4.6,32.6,10.8,39],bell=[t.north(T[1],T[0],T[2]),t.south(T[3],T[0],T[2]),t.east(T[2],T[1],T[3]),t.west(T[0],T[1],T[3])],op=[];for(const f of bell)for(const s of [f.long*.3,f.long*.7])op.push(...t.win({...f,c:null},s,20,1,2.8,q))
    k.using({kind:ASHLAR},()=>k.solid(B(...T),-4,24.6,{openings:op}));for(const f of bell)t.belt(f,[[19,.25,.15],[24.3,.3,.2]]);const M=(T[1]+T[3])/2;t.o.hip([E.P(T[2],T[3]),E.P(T[0],T[3]),E.P(T[0],T[1]),E.P(T[2],T[1])],E.P(7.72,M),E.P(7.68,M),24.6,30.4,{over:.3})
    const h=t.west(-19.6,17.4,36.6),qs=[];for(const v of [20,24,28,32])qs.push(...t.win(h,v,4,1.1,2.4,q));k.using({kind:PLASTER},()=>{k.solid(B(-19.6,17.4,-11,36.6),-2,9.9,{openings:qs});for(const f of [t.south(36.6,-19.6,-11),t.north(17.4,-19.6,-11)])t.end(f,9.9,13.1,.4)});t.across(-19.6,17.4,-11,36.6,9.9,13.3,{over:.3})
  })
}
/** A side of a round body in the axes of the church. */
const face=(E,a,b,r,g)=>{const c=(g-90)*Math.PI/180,n=[Math.cos(c),Math.sin(c)],p=[a+n[0]*r,b+n[1]*r],d=[n[1],-n[0]];return E.F(p[0]-d[0]*.8,p[1]-d[1]*.8,p[0]+d[0]*.8,p[1]+d[1]*.8)}
const pane=(k,t,f,u,y,w,h)=>{const o=[[u-w/2,y],[u+w/2,y],...t.arcs(u,y+h-w/2,w,w/2,8)];t.loose('#363e45',GLASS,()=>k.polygon(o.map(([a,b])=>t.spot(f,a,.06,b))));t.loose(STONE,PLAIN,()=>{for(const q of [-1,1])t.block(f,u+q*(w/2+.1)-.1,u+q*(w/2+.1)+.1,y,y+h-w/2,.1);t.m.arch(f,u,y+h-w/2,y+h-w/2,w/2,.2,.1,8)})}

export const castle=surveyed({
  id:'beaugency',name:['Château de Beaugency','Schloss Beaugency'],place:['Beaugency, France','Beaugency, Frankreich'],spot:[1.6335,47.7778],zero:91,survey:200,office:'fr',park:150,reach:230,woods:[40,0.1],themes:[['5',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,ring([[-16,-38],[34,-38],[30,24],[76,30],[76,62],[-16,60]])]),
  look:{loose:true,eaves:(x,y,z)=>Math.hypot(x,z)<95?0.16:0,wall:['#d8cfbb',6],trim:'#e2dac8',windows:{wide:0.95,high:1.4,every:13,story:4},parts:[]},
  more,
  about:['The ground, the outlines and the heights of castle, keep and church come from the laser survey of the French mapping agency. The garden front, the front to Place Dunois, the gate with the chapel above it and the corner pavilion are drawn by hand after photographs, to about half a metre. Estimated are all windows towards the court, the west side, and the south and west sides of the keep. The abbey church is simplified. The inside is not shown.','Gelände, Umrisse und Höhen von Schloss, Wohnturm und Kirche stammen aus der Laservermessung des französischen Kartenamts. Gartenfront, Front zur Place Dunois, Torweg mit der Kapelle darüber und Eckpavillon sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind alle Fenster zum Hof, die Westseite sowie Süd- und Westseite des Wohnturms. Die Abteikirche ist vereinfacht. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house of Dunois around its court, the ruined keep and the abbey church.','Das Haus der Dunois um seinen Hof, die Ruine des Wohnturms und die Abteikirche.']]],
  mini:{view:[at(8,10,30),bear(149),24,160],foot:-6},home:[at(8,10,21),bear(149),25,82],cover:[at(8,10,17),bear(151),17,66],
  sights:[[['Front to the square','Front zum Platz'],at(12,6,11),bear(80),5,27],[['Garden front','Gartenfront'],at(1,9,-18),bear(8),12,48],[['Gate and chapel','Torweg und Kapelle'],at(17,8,-2),bear(150),4,34],[['Keep','Wohnturm'],at(8,19,63),bear(28),6,72],[['Into the keep','Blick in den Wohnturm'],at(9,30,66),bear(20),52,60],[['Abbey church','Abteikirche'],at(48,11,20),bear(300),18,80],[['From above','Von oben'],at(10,4,24),bear(110),45,150]],
  story:[['The square keep was begun between 1015 and 1030, on a limestone spur above the Loire.','Der viereckige Wohnturm wurde zwischen 1015 und 1030 auf einem Kalkfelsen über der Loire begonnen.'],
    ['Dunois, a companion of Joan of Arc, enlarged the old house from about 1452 to 1460. His successors built on until about 1523.','Dunois, ein Gefährte der Jeanne d’Arc, vergrößerte das alte Haus von etwa 1452 bis 1460. Seine Nachfolger bauten bis etwa 1523 weiter.'],
    ['In 1839 the castle became a poorhouse, later a museum.','1839 wurde das Schloss ein Armenhaus, später ein Museum.']],
  sources:[['Ministry of Culture, Mérimée IA45000134: Château de Beaugency','https://pop.culture.gouv.fr/notice/merimee/IA45000134']]
})
