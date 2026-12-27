import {pave,surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,grow,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. In the main plan u runs along the gallery to the
// south-east, v across it to the south-west. 0 is 91 m above the sea; the court of honour lies at 0.7, the garden at -0.5, the moat at -3.
const D=turned(0,0,133),{P,box,ring}=D,K=turned(47,-50.5,111)
const STONE='#d8ccb2',TRIM='#e4dbc6',OLD='#c6bba3',DARK='#aaa089',SLATES='#5e646c',LEAD='#87929a',BRICKS='#a99d8a',TILE='#94604f',GRASS='#78885a',HEDGE='#4c6635',SAND='#cdb68c',NEW='#e3dfd4'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-46,-4],[4,-60],[20,-76],[76,-72],[76,-46],[60,-14],[36,18],[-28,44],[-46,30]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** The four sides of a plan T, as seen from outside; c gives the place along a side for its u or v. */
const sides=T=>({north:(v,a,b)=>Object.assign(T.F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(T.F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(T.F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(T.F(u,a,u,b),{c:v=>v-a})})
const {north,south,east,west}=sides(D)
const YARD=[ring([[-3.6,-50],[31.6,-50],[31.6,-18.4],[-3.6,-18.4]]),ring([[-11,-8],[-1,-7],[29,-3],[30,9],[21,23],[7,39.5],[-5,28.6],[-14,31],[-8.4,22]])]

function more(k,ground,p,data){YARD.forEach(r=>pave(data,r));k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m,o)}
  gallery(kit);museum(kit);vironne(kit);houses(kit);gate(kit);barn(kit);keep(kit);walls(kit);garden(kit)
})}

function tools(k,m,o){
  const {loose,block}=m
  const win=(f,c,y,w=1.35,h=2,more={})=>o.cross(f,f.c?f.c(c):c,y,w,h,{n:w>1?2:1,cross:h>1.5?[.6]:[],rim:.18,post:.14,panes:3,deep:.3,...more})
  /** A plain window with shutters folded back. */
  const shut=(f,c,y,w=1,h=1.8,ink='#c9cbc8')=>{const u=f.c?f.c(c):c,q=o.cross(f,u,y,w,h,{n:2,post:.07,cross:[.66],rim:.12,panes:0,deep:.22});loose(ink,WOOD,()=>{for(const s of [-1,1])block(f,u+s*(w*.78)-w*.24,u+s*(w*.78)+w*.24,y,y+h,.08)});return q}
  const door=(f,c,y,w=1.1,h=2.3,kind='segment',back='door')=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.04,.2,.08,10));return [[f.at(u),y,kind,w,h,.35,back]]}
  /** A chimney of brick and stone. */
  const stack=(T,u,v,l,w,y0,y1,ink=BRICKS)=>{const [x,z]=T.P(u,v),g=frame(x,z,T.turn);k.using({ink,kind:ink===BRICKS?BRICK:ASHLAR},()=>k.box(g,l,w,y0,y1-.2));loose(ink===BRICKS?'#c9a596':TRIM,PLAIN,()=>{k.box(g,l+.16,w+.16,y1-1.1,y1-.95);k.box(g,l+.24,w+.24,y1-.3,y1)});loose('#2f2c2a',PLAIN,()=>k.box(g,l-.35,w-.35,y1-.05,y1+.03));loose('#a5684f',PLAIN,()=>{const n=Math.max(1,Math.round(l/.7));for(let i=0;i<n;i++){const [a,b]=T.P(u+(T.flat?0:(i-(n-1)/2)*l/n),v);k.cone(a,b,.16,.13,y1,y1+.5,8)}})}
  const spike=(x,y,z,h=1.6)=>loose('#4a525b',IRON,()=>{k.cone(x,z,.12,.05,y-.2,y+h*.4,6);k.cone(x,z,.07,.18,y+h*.35,y+h*.45,7);k.cone(x,z,.18,.03,y+h*.45,y+h*.6,7);k.cone(x,z,.04,.02,y+h*.6,y+h,6)})
  /** Fields of a front between small pilasters, on two floors. */
  const bays=(f,us,list,w=.34)=>{for(const [a,b] of list)o.strips(f,us.map(u=>f.c?f.c(u):u),a,b,{w,out:.1})}
  /** A gentle or steep roof on one side: from a to b at y, up to c and d at top. */
  const slope=(a,b,y,c,d,top,ink=SLATES,kind=SLATE)=>k.using({ink,kind},()=>{o.up(at(a,y),at(b,y),at(d,top),at(c,top));const l=v=>[v[0],v[1]-.18,v[2]];k.polygon([at(a,y),at(b,y),l(at(b,y)),l(at(a,y))]);k.polygon([at(b,y),at(a,y),l(at(a,y)),l(at(b,y))])})
  /** A wall along a line of places, its foot below, its top at `y` and a flat stone on it. */
  const kerb=(line,foot,y,{t=.6,ink=OLD,kind=ASHLAR,cap=true,out=0}={})=>{for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),a=f.at(-.02),b=f.at(f.long+.02),c=f.at(f.long+.02,-t),d=f.at(-.02,-t);k.using({ink,kind},()=>k.solid([a,b,c,d],foot,y,{out}));if(cap)loose(TRIM,PLAIN,()=>block(f,-.05,f.long+.05,y,y+.16,.08,-t-.08))}}
  return {win,shut,door,stack,spike,bays,slope,kerb}
}

/** The Renaissance gallery between the two courts, with the stair tower and the pavilion of Honorat of Savoy. */
function gallery({k,m,o,win,stack,spike}){
  const {loose,block}=m,A=-5,B=31.5,N=-18.2,S=-8.6,Y=12.6
  k.using(story(['Renaissance gallery','Renaissancegalerie'],['Arches below, tall windows above: this gallery closes the court of honour. Honorat of Savoy, who restored the castle from about 1560, had it built. The museum of prehistory uses its rooms.','Unten Bögen, darüber hohe Fenster: Diese Galerie schließt den Ehrenhof ab. Honorat von Savoyen, der die Burg ab etwa 1560 erneuerte, ließ sie bauen. Das Museum für Vorgeschichte nutzt ihre Räume.']),()=>{
    const n=north(N,A,B),s=south(S,A,B),e=east(B,N,S),U=[28.7,23.5,18.2,13,7.8,2.8,-2.1],O=U.flatMap((u,i)=>[[n.at(n.c(u)),i===3?.72:1.9,'round',2.9,i===3?4.9:3.75,i===3?2.5:.55,i===3?'dark':'pane'],...win(n,u,7.25,1.55,3.2,{cross:[.62],panes:4})]),Q=[2.2,8,20,26].flatMap(u=>win(s,u,6.9,1.6,3.6,{cross:[.36,.7],panes:3}))
    const mine=(l,a,b)=>l.filter(q=>{const u=(q[0][0]-P(0,0)[0])*(P(1,0)[0]-P(0,0)[0])+(q[0][1]-P(0,0)[1])*(P(1,0)[1]-P(0,0)[1]);return u>a&&u<b}),all=[...O.filter(q=>q[6]!=='dark'),...Q]
    k.solid(box(A,N,11,S),-9,Y,{openings:mine(all,A,11)});k.solid(box(15,N,B,S),-9,Y,{openings:mine(all,15,B)});k.solid(box(11,N,15,S),6.3,Y,{openings:mine(all,11,15)});k.solid(box(11,N,15,S),-3,.1,{top:[SAND,CLOTH]});hollow(k,n,n.c(13),2,-.2,6.4,1.45,4.2);hollow(k,s,s.c(13),2,-.6,6.4,1.3,2.35)
    loose(TRIM,PLAIN,()=>{for(const u of U){const c=n.c(u);m.arch(n,c,u===13?.7:1.9,4.2,1.48,.3,.09,14);for(const q of [-1,1])block(n,c+q*1.7-.32,c+q*1.7+.32,3.95,4.2,.16)}m.arch(s,s.c(13),-.4,2.35,1.33,.4,.1,14);block(s,s.c(13)-2.2,s.c(13)+2.2,4.4,4.7,.16)})
    const mid=[...U.slice(1).map((u,i)=>(u+U[i])/2),31,-4.4];o.strips(n,mid.map(u=>n.c(u)),.9,6.1,{w:.5,out:.18});o.strips(n,mid.map(u=>n.c(u)),7.1,11,{w:.46,out:.16});o.lines(n,[[.3,.65,.14],[6.1,.28,.2],[6.75,.3,.28],[11,.25,.18],[Y-.75,.3,.2],[Y-.4,.4,.38]]);o.lines(s,[[5.6,.25,.12],[Y-.4,.4,.26]]);for(const [f,u] of [[n,0],[e,0],[e,e.long],[s,s.long]])m.quoins(f,u,.9,Y-.8,{w:.8,h:.5});o.lines(e,[[6.1,.28,.14]])
    // Panes of the great arches in thin frames.
    loose('#8d8a80',PLAIN,()=>{for(const u of U)if(u!==13){const c=n.c(u);for(const q of [-.5,.5])block(n,c+q-.03,c+q+.03,1.9,5.3,-.42,-.5);block(n,c-1.4,c+1.4,4.15,4.22,-.42,-.5)}})
    o.hip([P(B,S),P(A,S),P(A,N),P(B,N)],P(B-.2,-13.4),P(A+.2,-13.4),Y,16.1,{over:.3,gables:[1,1]});for(const f of [e,west(A,N,S)])m.gable(f,Y-.1,16.4,{thick:.6,cope:TRIM,copeWide:.3});stack(D,31.1,-13.4,.9,2.1,15,18,STONE);stack(D,-4.6,-13.4,.8,1.7,15,17.8,STONE)
    for(const [x,y] of [[2.5,9],[30.8,8.8]]){const c=east(B,N,S);void x;void y;void c}
  })
  k.using(story(['Stair tower','Treppenturm'],['A slim eight-sided tower with a pointed roof holds the stair to the upper floor of the gallery.','In einem schlanken achteckigen Turm mit spitzem Dach führt die Treppe ins Obergeschoss der Galerie.']),()=>{
    const [x,z]=P(29.4,-7.6),r=2.15,q=round(x,z,r,8,D.bear(22.5)),fs=facesOf(q),O=fs.flatMap((f,i)=>i%2?[[f.at(f.long/2),4.5+i*.9,'rect',.5,1,.3,'pane']]:[[f.at(f.long/2),12.4,'rect',.5,1.1,.3,'pane']]);k.solid(q,-3,16.6,{openings:O});loose(TRIM,PLAIN,()=>{for(const f of fs){for(const y of [6,11.4,15])block(f,-.05,f.long+.05,y,y+.22,.12);for(let i=0;i<4;i++)block(f,.15+i*.42,.4+i*.42,15.9,16.6,.24,-.1,.05)}});k.solid(round(x,z,r+.28,8,D.bear(22.5)),16.6,17.4);o.bell(x,z,[[r+.5,17.35],[1.4,19.2],[.05,23.6]],{n:8});spike(x,23.5,z,2.2)
    const f=south(-4.8,24.4,28.6);k.solid(box(24.4,-9,28.6,-4.8),-2,3.2,{openings:[[f.at(f.c(26.4)),-.4,'rect',1,2.3,.3,'door']]});k.using({ink:SLATES,kind:SLATE},()=>o.up(at(P(24.2,-4.5),3.1),at(P(28.8,-4.5),3.1),at(P(28.8,-8.5),6.2),at(P(24.2,-8.5),6.2)))
  })
  k.using(story(['Savoy pavilion','Savoyen-Pavillon'],['The small pavilion stands over the outer wall and looks far across the valley. A domed roof covers it; a broken wall beside it shows that the building once went on.','Der kleine Pavillon steht über der Außenmauer und blickt weit ins Tal. Ihn deckt ein gewölbtes Dach; eine abgebrochene Mauer daneben zeigt, dass der Bau einst weiterging.']),()=>{
    const a=31.2,b=35.2,c=-10.6,d=-6.6,Y=10.9,f=south(d,a,b),e=east(b,c,d),n=north(c,a,b),O=[...win(f,33.2,7.7,1,1.7,{n:2}),...win(e,-8.6,7.7,1,1.7,{n:2}),[e.at(2),4.3,'rect',.7,1.4,.35,'pane'],[e.at(2.7),-1,'rect',.8,1.9,.35,'dark'],[f.at(2),4,'rect',.6,1.1,.35,'pane']];k.solid(box(a,c,b,d),-8,Y,{openings:O});k.solid(box(a-1,c-.6,b+.7,d+.7),-10.5,-3.4,{out:.7});for(const q of [f,e,n]){o.lines(q,[[6.9,.28,.18],[Y-.4,.4,.3]]);for(const u of [0,q.long])m.quoins(q,u,-3,Y-.5,{w:.7,h:.5})}
    const [x,z]=P((a+b)/2,(c+d)/2);m.cupola(x,z,[[3.25,Y-.05],[2.85,Y+1.1],[1.9,Y+2.2],[.3,Y+3]],{n:4,turn:D.bear(45),ink:SLATES,ribs:LEAD});spike(x,Y+2.9,z,1.4)
  })
}

/** A wall 2 r wide on both sides of u with a round arch that lets the view through: half: half of its width, r: that of the arch. */
function hollow(k,f,u,half,y0,y1,r,spring,thick=.8){const h=[[-r,y0+.05],[r,y0+.05]];for(let i=0;i<=12;i++){const a=i/12*Math.PI;h.push([Math.cos(a)*r,spring+Math.sin(a)*r])}k.plate(f.frame(u,-thick/2),[[-half,y0],[half,y0],[half,y1],[-half,y1]],[h],thick)}

/** The new building of the museum on the ruins of the house of the lord. */
function museum({k,m,o,r,stack}){
  const {loose,block}=m,A=-24,B=-4
  k.using({...story(['Museum of 2009','Museum von 2009'],['Part of the house of the lord was pulled down after the Revolution. A new building of pale stone, finished in 2009, now protects its remains and forms the entrance of the museum of prehistory.','Nach der Revolution wurde ein Teil des Wohnbaus abgebrochen. Ein Neubau aus hellem Stein, 2009 vollendet, schützt heute seine Reste und bildet den Eingang des Museums für Vorgeschichte.']),ink:NEW,kind:ASHLAR},()=>{
    const e=east(B,-45.3,-18.2),n=north(-45.3,A,B),w=west(A,-45.3,-23.6),O=[[e.at(e.c(-27.3)),.72,'rect',2.6,4.7,1,'dark'],...[[-21,1.2,2.4],[-23.4,4.6,2.6],[-31,1.2,2.6],[-33.4,4.4,2.6],[-35.6,7,2.2],[-38.6,1.2,2.6],[-41,6.4,2.6],[-43,3.4,2.4],[-29.4,7.1,2.2],[-20,7,2.2]].map(([v,y,h])=>[e.at(e.c(v)),y,'rect',.42,h,.4,'dark'])]
    const W=[...[-29,-34,-39].map(v=>[w.at(w.c(v)),7,'rect',.5,2.4,.4,'dark']),[w.at(w.c(-42.6)),6.2,'rect',1.7,2.7,.4,'pane'],...[-26,-31.5].map(v=>[w.at(w.c(v)),3.4,'rect',.4,1.6,.4,'dark'])]
    k.solid(box(-23.2,-45.3,B,-9.6),-1,10.5,{openings:O});k.solid(box(A,-45.3,-18.6,-23.6),4.6,10.6,{openings:W.slice(0,4)});k.using({ink:OLD},()=>{k.solid(box(A-.1,-45.1,-20,-23.6),-3.6,4.6,{openings:W.slice(4)})});k.using({ink:DARK,kind:RUBBLE},()=>k.solid(box(A-.2,-34.6,-21,-23.5),-4,.6,{out:.7}))
    loose('#93614a',WOOD,()=>{const c=e.c(-27.3);block(e,c-1.3,c+.1,.75,5.4,-.3,-.45)});loose('#9a9a96',PLAIN,()=>{const c=e.c(-27.3);block(e,c-1.6,c-1.3,.7,5.7,.35);block(e,c+1.3,c+1.6,.7,5.7,.35);block(e,c-1.6,c+1.6,5.4,5.7,.35)})
    // Roofs of glass.
    k.using({ink:NEW},()=>{k.solid(box(-18.4,-39,-10.6,-23.8),10.4,12.9);for(const [f,h] of [[e,11.1],[n,11.1]])void f,h});const pane=(q)=>{k.using({ink:'#9fc9c6',kind:PLAIN},()=>o.up(...q.map(([u,v,y])=>at(P(u,v),y))))};pane([[-24.1,-45.2,10.7],[-18.5,-45.2,12.5],[-18.5,-23.6,12.5],[-24.1,-23.6,10.7]]);pane([[-18.4,-39.1,13.3],[-10.5,-39.1,13.3],[-10.5,-23.7,13.3],[-18.4,-23.7,13.3]]);k.using({ink:NEW},()=>{k.solid(box(-18.9,-45.3,-18.4,-23.6),10.5,12.6);k.solid(box(-18.4,-39.2,-10.5,-23.7),12.8,13.25);o.up(at(P(-24,-45.3),10.6),at(P(-18.5,-45.3),10.6),at(P(-18.5,-45.3),12.5),at(P(-24,-45.3),10.7))})
    loose('#b9c0c2',PLAIN,()=>{for(let v=-44;v<-24;v+=2.4)k.beam(at(P(-24,v),10.8),at(P(-18.5,v),12.58),.08,.08);for(let u=-17.4;u<-11;u+=1.6)k.beam(at(P(u,-39),13.36),at(P(u,-23.8),13.36),.08,.08);for(const v of [-42,-36.4,-30.6,-23.6])k.box(frame(...P(-7,v),D.turn),1.5,1.5,10.5,11)});for(const f of [e])loose(NEW,PLAIN,()=>block(f,0,f.long,10.5,11,.02,-.3));k.solid(box(-8.4,-46.6,-5,-45.2),.4,9.7)
  })
  k.using(story(['Remains of the house of the lord','Reste des Wohnbaus'],['A great arched window and a balustrade are left of the Renaissance house above the moat.','Vom Renaissancebau über dem Graben blieben ein großes Bogenfenster und eine Balustrade.']),()=>{
    const V0=-23.6,V1=-10.6,w=west(A-.15,V0,V1),O=[[w.at(w.c(-14.7)),.9,'segment',5,4.1,.5,'pane'],[w.at(w.c(-21.3)),1.6,'segment',1.35,2.6,.45,'pane']];k.solid(box(A-.15,V0,-18,V1),-1,5.9,{openings:O});k.using({ink:DARK,kind:RUBBLE},()=>k.solid(box(A-.15,V0,-20,V1),-4.2,-.9,{out:.6}));o.lines(w,[[-.9,.3,.2],[5.5,.4,.3]]);loose(TRIM,PLAIN,()=>{const c=w.c(-14.7);block(w,c-2.95,c-2.5,.7,4.2,.12);block(w,c+2.5,c+2.95,.7,4.2,.12);block(w,w.c(-17.9)-.3,w.c(-17.9)+.3,-.6,5.5,.2)});loose('#6d675d',PLAIN,()=>{const c=w.c(-14.7);for(let i=-4;i<=4;i++)block(w,c+i*.55-.03,c+i*.55+.03,.9,i%4===0?4.3:4.7,-.3,-.45);for(let i=1;i<6;i++)block(w,c-2.45,c+2.45,.9+i*.6-.03,.9+i*.6+.03,-.3,-.45)})
    m.balustrade(w,0,w.long,5.95,{h:1,step:.32,every:3});r.line(P(-18.9,V0),P(-18.9,V1),1,[[...P(-18.9,V0),11.2],[...P(-18.9,V1),11]],{rag:.35,foot:0,seed:3})
  })
}

function vironne({k,m,o,r,spike}){
  const {loose,block}=m,[x,z]=P(-17.7,-8.1),R=2.3
  k.using(story(['Vironne tower','Vironne-Turm'],['This eight-sided stair tower belonged to the Renaissance house. Carved brackets carry a balcony with a balustrade under its little dome. The broken walls beside it were its rooms.','Dieser achteckige Treppenturm gehörte zum Renaissanceschloss. Geschnitzte Konsolen tragen einen Umgang mit Balustrade unter der kleinen Kuppel. Die zerbrochenen Mauern daneben waren seine Räume.']),()=>{
    const q=round(x,z,R,8,D.bear(22.5)),fs=facesOf(q),O=fs.flatMap((f,i)=>i%2?[[f.at(f.long/2),9+i,'rect',.5,1.1,.35,'dark'],[f.at(f.long/2),16.6-i*.3,'rect',.45,1,.35,'dark']]:[]);k.solid(q,-3,20.4,{openings:O});loose(TRIM,PLAIN,()=>{for(const f of fs){for(const y of [8.6,14.2,19.4])block(f,-.05,f.long+.05,y,y+.25,.13);for(let i=0;i<4;i++){const u=.12+i*.42;for(let j=0;j<3;j++)block(f,u,u+.26,19.7+j*.28,20+j*.28,.16+j*.17,-.1,.1+j*.12)}}})
    const g=round(x,z,R+.62,8,D.bear(22.5));k.solid(g,20.5,20.95);for(const f of facesOf(g))m.balustrade(f,0,f.long,20.95,{h:.95,step:.26,every:9,out:-.2});k.solid(round(x,z,1.5,8,D.bear(22.5)),20.9,23.2,{openings:facesOf(round(x,z,1.5,8,D.bear(22.5))).filter((f,i)=>i%2).map(f=>[f.at(f.long/2),21.3,'rect',.6,1.5,.3,'dark'])});loose(OLD,PLAIN,()=>{k.cone(x,z,1.72,1.72,23.2,23.45,8);for(const [a,y,b,y2] of [[1.5,23.4,1.25,24.1],[1.25,24.1,.75,24.7],[.75,24.7,.1,25]])k.cone(x,z,a,b,y,y2,8)});spike(x,24.9,z,1.6)
  })
  // Broken walls that lean on the tower.
  k.using({ink:OLD},()=>{const a=P(-15.6,-9.4),b=P(-12.4,-9.4),c=P(-10,-9.4);r.line(a,b,1.5,[[...a,18.6],[...b,16.6]],{rag:.9,foot:0,step:.8,seed:4});r.line(b,c,1.2,[[...b,14.8],[...c,10.9]],{rag:.7,foot:0,step:.8,seed:8});r.line(P(-15.4,-10),P(-15.4,-13),1.1,[[...P(-15.4,-10),17],[...P(-15.4,-13),11.4]],{rag:.8,foot:6,step:.8,seed:9})
    const f=south(-8.62,-15,-10);loose('#2f2c2a',PLAIN,()=>{for(const y of [6.2,9.6,12.8])block(f,1.2,2,y,y+1.4,.03);block(f,3.2,3.8,8,9.1,.03)});const s=south(-8.6,-11.6,-5);k.solid(box(-11.6,-9.8,-5,-8.6),-1,6.4,{openings:[[s.at(4),-.2,'rect',1.2,2.4,.3,'door']]})})
}

/** The long house under its roof of tiles, the parts above the moat and the old wall behind it. */
function houses({k,m,o,r,shut,door,win,stack}){
  const {loose,block}=m
  k.using(story(['Long house in the garden','Langes Haus am Garten'],['A house with white shutters leans against the medieval wall. Outer steps lead to its upper floor.','Ein Haus mit weißen Fensterläden lehnt sich an die mittelalterliche Mauer. Außentreppen führen ins Obergeschoss.']),()=>{
    const E0=[-11.5,-8.2],E1=[-8.3,22.4],q=ring([E0,E1,[-14,26.6],[-16.9,10],[-17.6,-8.2]]),f=face(P(...E1),P(...E0)),Y=5.2,O=[...[3.6,16.2,25.2].flatMap(u=>shut(f,u,-.1+.6,1.1,1.6,'#eceae4')),...[7.2,13.4,20.6,28].flatMap(u=>[[f.at(u),-.4,'rect',1,2.4,.25,'pane']]),...[2.6,6,12.4,16.6,21,27.6].flatMap(u=>shut(f,u,3,1,1.5,'#eceae4'))];k.solid(q,-2,Y,{openings:O});loose(TRIM,PLAIN,()=>{block(f,0,f.long,Y-.25,Y,.18);for(const u of [7.2,13.4,20.6,28])block(f,u-.7,u+.7,2,2.25,.06)})
    k.using({ink:TILE,kind:TILES},()=>{const a=f.at(-.3,.45),b=f.at(f.long+.2,.45),c=P(-17.2,-8.2),d=P(-16,10),e=P(-14.3,25.6);o.up(at(a,4.95),at(b,4.95),at(c,9),at(d,9.2));o.up(at(a,4.95),at(d,9.2),at(e,8.7))})
    for(const [u,v,h] of [[-16.6,-1.6,10.6],[-16,7,11.4],[-15.4,13.4,10.4],[-15,17.6,10.6]])stack(D,u,v,1,1.1,6,h,OLD);{const g=face(P(...E1),P(-14,26.6));void g}
    // Outer steps and the hut with tiles.
    loose(OLD,PLAIN,()=>{for(let i=0;i<14;i++)k.solid([f.at(15.2-i*.32,.05),f.at(14.88-i*.32,.05),f.at(14.88-i*.32,1.2),f.at(15.2-i*.32,1.2)],-1,-.3+i*.24)});loose('#eceae4',WOOD,()=>block(f,10.2,11.1,2.9,4.9,.05))
    const h=box(-6.2,4.8,-1.2,7.6);k.solid(h,-1,1.3);k.using({ink:TILE,kind:TILES},()=>o.hip([P(-1.2,7.6),P(-6.2,7.6),P(-6.2,4.8),P(-1.2,4.8)],P(-1.2,6.2),P(-6.2,6.2),1.3,3,{over:.3,gables:[1,1],ink:TILE,kind:TILES,ridge:TILE}));for(const [a,b] of [[[-1.2,-6.6],[-1.2,4.6]],[[-1,9.6],[-6.8,19]]])wallet(a,b)
    function wallet(a,b){const g=face(P(...a),P(...b));k.solid([g.at(0),g.at(g.long),g.at(g.long,-.45),g.at(0,-.45)],-1.4,.9)}
  })
  k.using(story(['Buildings above the moat','Bauten über dem Graben'],['Walls of different age stand over the moat, among them a round tower that later became part of the house.','Über dem Graben stehen Mauern verschiedenen Alters, darunter ein runder Turm, der später Teil des Hauses wurde.']),()=>{
    const part=(u0,v0,v1,y,y1,ink,list)=>{const w=west(u0,v0,v1),O=list.map(([v,b,w1,h,back='pane'])=>[w.at(w.c(v)),b,'rect',w1,h,.35,back]);k.using({ink},()=>k.solid(box(u0,v0,-17,v1),-1.2,y,{openings:O}));k.using({ink:DARK,kind:RUBBLE},()=>k.solid(box(u0,v0,-18,v1),-5,-1.1,{out:.5}));k.using({ink:'#9a7a68',kind:TILES},()=>o.up(at(P(u0-.35,v0-.2),y-.1),at(P(u0-.35,v1+.2),y-.1),at(P(-17.2,v1+.2),y1),at(P(-17.2,v0-.2),y1)));for(const v of [v0+.2,v1-.2]){const a=[u0,v],b=[-17.2,v];k.using({ink},()=>{const t=[at(P(...a),y-.1),at(P(...b),y-.1),at(P(...b),y1-.05)];k.polygon(t);k.polygon([...t].reverse())})}return w}
    part(-26,-10.6,-2,4.6,8.5,'#ddd6c6',[[-4.4,.6,.8,1.4],[-8,-3,.6,.7,'dark']]);part(-22.8,-2,4.2,5.6,8.7,STONE,[[1.2,1.2,.9,1.7]])
    const [x,z]=P(-19.4,6.9),R=3.45,fl=[[D.bear(255),1.6]];const f=side(x,z,R,fl[0][0],1.6),O=[...win(f,.8,1.2,.95,2.3,{n:1,cross:[.55],panes:4}),...win(f,.8,5,.85,1.3,{n:1,cross:[]})];k.using({ink:OLD,kind:RUBBLE},()=>{k.solid(drum(x,z,R,fl,36),-1.5,8.6,{openings:O});k.cone(x,z,R+.75,R+.1,-5,-1.2,36)});loose('#4a4a48',PLAIN,()=>k.cone(x,z,R+.15,R+.15,8.55,8.75,36));k.using({ink:OLD},()=>r.line(P(-19.8,3.2),P(-16.6,3.6),1,[[...P(-19.8,3.2),10.4],[...P(-16.6,3.6),11.4]],{rag:.8,foot:4,step:.7,seed:21}))
  })
  k.using(story(['Western wall','Westmauer'],['Stepped stones under the crown of the wall once carried a walk for the defenders. Chimneys of the house behind it stand on the wall.','Kragsteine unter der Mauerkrone trugen einst einen Wehrgang. Auf der Mauer sitzen die Kamine des Hauses dahinter.']),()=>{
    const a=P(-17.2,9),b=P(-15.1,27.6),f=face(a,b);k.using({ink:OLD},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-1.4),f.at(0,-1.4)],1,6.6,{openings:[[f.at(9),4,'rect',.6,1,.4,'stone']]}));k.using({ink:DARK,kind:RUBBLE},()=>k.solid([f.at(0,.1),f.at(f.long,.1),f.at(f.long,-1.4),f.at(0,-1.4)],-5.4,1,{out:.35}));loose(TRIM,PLAIN,()=>{for(let u=.3;u<f.long;u+=.62){block(f,u,u+.26,5.9,6.25,.2);block(f,u,u+.26,6.25,6.6,.36)}});const c=f.at(0,-.35),d=f.at(f.long,-.35);r.line(c,d,1.3,8.9,{rag:.35,foot:6.55,step:1.1,seed:31,windows:[[...f.at(7,.3),7.2,.7,.9,'rect','dark'],[...f.at(12,.3),7.4,.5,.6,'rect','dark']]})
  })
}

/** The gatehouse between two round towers, its bridge and the outwork before it. */
function gate({k,m,o,r}){
  const {loose,block}=m,G=turned(...P(-14.3,33.4),193),q=sides(G)
  k.using(story(['Gatehouse','Torbau'],['Two round towers of the Middle Ages guard the way in. The arch between them has a frame of cut stone. A wooden bridge crosses the ditch from the outwork.','Zwei runde Türme des Mittelalters bewachen den Zugang. Der Bogen dazwischen hat einen Rahmen aus Haustein. Vom Vorwerk führt eine Holzbrücke über den Graben.']),()=>{
    for(const [u,top,s] of [[-4.05,9.4,1],[4.05,9.1,2]]){const [x,z]=G.P(u,.2),R=2.75,w=[[G.bear(u<0?215:150),5.6],[G.bear(u<0?230:130),1.1]].map(([b,y])=>{const f=side(x,z,R,b,.6);return [...f.at(.3),y,.6,.95,'rect','dark',.5]});k.using({ink:OLD},()=>r.wall(round(x,z,R,28),top,{rag:.35,step:.9,foot:-1.4,inner:[round(x,z,R-1.1,12)],windows:w,seed:s}));k.using({ink:DARK,kind:RUBBLE},()=>k.cone(x,z,R+.45,R+.06,-6.5,-1.2,28));k.using({ink:DARK},()=>k.solid(round(x,z,R-1.1,12),7.3,7.8));loose('#38322b',PLAIN,()=>{for(const b of [180,205])for(const y of [3.4]){const f=side(x,z,R+.02,G.bear(b),.14);block(f,0,.14,y,y+1.2,.02);block(f,-.14,.28,y+.45,y+.6,.02)}});loose(TRIM,PLAIN,()=>{const f=side(x,z,R,G.bear(u<0?200:160),.4);block(f,0,.3,8,8.3,1)})}
    const A=-2.4,B=2.4,s=q.south(1.6,A,B),n=q.north(-2.2,A,B),c=s.c(0);k.solid(G.box(A,-2.2,B,1.6),-6,-1.05,{top:[SAND,CLOTH]});k.solid(G.box(A,-2.2,B,1.6),4.2,8.2,{openings:[[s.at(c),6.3,'rect',.25,1.4,.4,'dark']]});for(const f of [s,n])hollow(k,f,f.c(0),2.4,-1.2,4.25,1.35,2.1);for(const e of [-1,1])k.solid(e<0?G.box(A,-2,-1.35,1.4):G.box(1.35,-2,B,1.4),-2,4.3);k.using({ink:OLD},()=>r.line(G.P(A,.6),G.P(B,.6),1.4,8.9,{rag:.4,foot:8,step:.8,seed:6}))
    loose(TRIM,PLAIN,()=>{m.arch(s,c,-1.05,2.1,1.38,.42,.2,16);for(const e of [-1,1])for(let y=-1,i=0;y<3.6;y+=.5,i++)block(s,c+e*2-.42-(i%2?.12:0),c+e*2+.42+(i%2?.12:0),y,y+.46,.3);block(s,c-2.5,c+2.5,3.75,4.05,.42);m.arch(n,n.c(0),-1,2.1,1.4,.35,.12,14);for(let i=0;i<6;i++)block(s,c-2.2+i*.8,c-1.9+i*.8,4.4,4.9,.35,-.1,.1)});loose('#e8e3d5',PLAIN,()=>block(s,c-.9,c+.9,2.4,3.3,-1.2,-1.35))
    // The bridge of wood.
    const V0=1.8,V1=13.2;k.using({ink:'#c0ab86',kind:PLAIN},()=>k.solid(G.box(-2,V0-1,2.2,V1),-1.4,-1.08));loose('#5a5047',WOOD,()=>{for(const u of [-2,2.2]){const g=u<0?q.west(u,V0,V1):q.east(u,V0,V1);block(g,0,g.long,-1.9,-1.35,.1,-.15);for(let i=0;i<=5;i++){const a=i*g.long/5;block(g,a-.08,a+.08,-1.1,.05,.06,-.1);if(i<5){k.beam(o.spot(g,a,0,-1),o.spot(g,a+g.long/5,0,-.1),.09);k.beam(o.spot(g,a,0,-.1),o.spot(g,a+g.long/5,0,-1),.09)}}block(g,0,g.long,0,.13,.1,-.12)}});k.solid(G.box(-1.8,6.2,2,7.2),-7,-1.9)
  })
  k.using({...story(['Outwork','Vorwerk'],['A low bulwark of stone protected the bridge.','Ein niedriges Bollwerk aus Stein schützte die Brücke.']),ink:STONE},()=>{const l=[[-30.6,38.4],[-25.4,41],[-22.4,44.6],[-21.2,47.4],[-22.6,50.6],[-25.4,52.8],[-33,53.4],[-42,53.2]].map(c=>P(...c));for(let i=0;i<l.length-1;i++){if(i===0){continue}const f=face(l[i+1],l[i]),t=.7;k.solid([f.at(0),f.at(f.long),f.at(f.long,-t),f.at(0,-t)],-7.5,-.55);loose(TRIM,PLAIN,()=>block(f,0,f.long,-.55,-.4,.06,-t-.06))}})
}

function barn({k,m,o,r,door}){
  const {loose,block}=m,T=turned(...P(-10,34.6),175.3),q=sides(T),L=15.6
  k.using(story(['Open hall','Offene Halle'],['Five round arches open this hall to the garden. Its back is the medieval wall, with stepped stones towards the ditch.','Fünf Rundbögen öffnen diese Halle zum Garten. Ihre Rückwand ist die mittelalterliche Mauer mit Kragsteinen zum Graben hin.']),()=>{
    const n=q.north(-7,.4,L+.2),Y=3.3;k.solid(T.box(.4,-7,L+.2,0),-2,Y,{openings:[1.9,4.9,7.9,10.9,13.9].map(u=>[n.at(n.c(u)),-1,'round',2.3,3.2,2.5,'dark'])});loose(TRIM,PLAIN,()=>{for(const u of [1.9,4.9,7.9,10.9,13.9]){const c=n.c(u);m.arch(n,c,1.05,1.05,1.17,.25,.06,14);for(const e of [-1,1])block(n,c+e*1.5-.3,c+e*1.5+.3,.8,1.05,.14)}block(n,0,n.long,Y-.3,Y,.2)})
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(T.P(.2,-7.4),3.2),at(T.P(L+.4,-7.4),3.2),at(T.P(L+.4,-.3),8),at(T.P(.2,-.3),8)));for(const u of [.4,L+.2]){const a=T.P(u,-7),b=T.P(u,0),t=[at(a,Y),at(b,Y),at(b,8)];k.using({},()=>{k.polygon(t);k.polygon([...t].reverse())});loose(TRIM,PLAIN,()=>k.beam(at(a,Y+.1),at(b,8.1),.5,.25))}
    const s=q.south(1,-1,L+1.4);k.solid(T.box(-1,-.6,L+1.4,1),.5,6.3);k.using({ink:STONE},()=>k.solid(T.box(-1,-.6,L+1.4,1.05),-9,.6,{out:.35}));loose(TRIM,PLAIN,()=>{for(let u=.4;u<s.long;u+=.62){block(s,u,u+.26,5.6,5.95,.2);block(s,u,u+.26,5.95,6.3,.36)}});r.line(T.P(-1,.5),T.P(L+1.4,.5),1.3,8.1,{rag:.25,foot:6.25,step:1.2,seed:41});loose('#38322b',PLAIN,()=>{for(const u of [4,9.4,14])block(s,u,u+.6,6.9,7.5,.03);block(s,7.3,7.45,2,3.2,.03)})
    k.using({ink:TILE,kind:TILES},()=>{const a=T.P(1,1.35),b=T.P(L+1,1.35),c=T.P(L+1,-.4),d=T.P(1,-.4);o.up(at(a,8),at(b,8),at(c,8.8),at(d,8.8))})
  })
  k.using(story(['South-west tower','Südwestturm'],['A round tower with a narrower top stands at the corner above the road.','Ein runder Turm steht an der Ecke über der Straße.']),()=>{const [x,z]=P(2.6,47),R=3.05;k.cone(x,z,R+.55,R+.02,-10.5,2.5,36);k.solid(round(x,z,R,36),2.4,5.6);k.solid(round(x,z,R+.24,36),5.6,7.5);loose(TRIM,PLAIN,()=>{for(let i=0;i<30;i++){const f=side(x,z,R,i*12,.28);block(f,0,.28,5.1,5.6,.24,-.1,.05)}});loose('#4a4a48',PLAIN,()=>k.cone(x,z,R+.42,R+.42,7.5,7.66,36));loose('#38322b',PLAIN,()=>{for(const b of [170,250]){const f=side(x,z,R+.1,D.bear(b),.14);block(f,0,.14,.8,2.2,.15)}});r.line(P(4,47.8),P(4.6,45.6),.8,8.4,{rag:.4,foot:7,seed:44})})
}

/** The keep: two of its walls still stand to their full height. */
function keep({k,m,o,r}){
  const {loose,block}=m,Q=K.P
  k.using({...story(['Keep','Bergfried'],['The square keep of the end of the 12th century was 35 metres high. Two of its walls still stand to the top, with stepped stones under the crown; of the others only the lower half is left.','Der viereckige Bergfried vom Ende des 12. Jahrhunderts war 35 Meter hoch. Zwei seiner Mauern stehen noch bis oben, mit Kragsteinen unter der Krone; von den anderen blieb nur die untere Hälfte.']),ink:STONE},()=>{
    const out=K.box(-4.4,-5.2,4.7,4.7),inn=K.box(-2.3,-3.1,2.6,2.6),W=sides(K),w=W.west(-4.4,-5.2,4.7),s=W.south(4.7,-4.4,4.7),n=W.north(-5.2,-4.4,4.7),e=W.east(4.7,-5.2,4.7),pt=(f,c,d=.05)=>f.at(f.c(c),d)
    const uv=(x,z)=>{const a=x-47,b=z+50.5,c=Math.cos(.3665),d=Math.sin(.3665);return [a*c+b*d,-a*d+b*c]}
    r.wall(out,(x,z)=>{const [u,v]=uv(x,z);return v<-2.9?17.2-(u+2.1)*.9:v>2.2?15.6-(u>3?.8:0):14.8+.5*Math.sin(v*1.7)},{rag:.7,step:.9,foot:2,inner:[inn],seed:7,windows:[[...pt(w,-.6),10.6,.6,1.5,'round','dark',.8],[...pt(s,-.8),11,.7,1.6,'round','dark',.8],[...pt(n,1.4),9.4,1,2.4,'rect','dark',.8],[...pt(n,-3.2),10.4,.9,2.4,'rect','dark',.8],[...pt(e,3),9.8,1.1,2.4,'rect','dark',.8]]})
    // The two high walls: they end in upright broken edges.
    r.wall([Q(-4.4,-5.2),Q(-4.4,4.7),Q(3.3,4.7),Q(3.1,3.7),Q(2.5,2.6),Q(-2.3,2.6),Q(-2.3,-4.7),Q(-2.9,-5)],(x,z)=>{const [u,v]=uv(x,z);return u<-2.2?28.9-(v<-4.3?.9:0):u<.9?28.5:u<2.2?27:25.4},{rag:.7,step:.9,foot:13.6,seed:19,windows:[[...pt(w,2.6),18.4,.7,1.6,'round','dark',.8],[...pt(w,-2.6),23.6,.8,1.6,'round','dark',.8],[...pt(s,-2),20,.8,1.8,'round','dark',.8],[...pt(s,.2),24.4,.7,1.3,'rect','dark',.8]]})
    r.wall([Q(-2.6,-5.1),Q(-2.6,-3.2),Q(-.4,-3.2),Q(-.8,-5.1)],20.4,{rag:1.3,step:.7,foot:13.4,seed:23});r.wall([Q(-1,-5.1),Q(-1,-3.2),Q(1.4,-3.2),Q(1.4,-5.1)],17.6,{rag:1.1,step:.7,foot:13.4,seed:24})
    // Inside: the holes of the beams, the line of a vault and the hollow of a stair in the broken end.
    {const iw=W.east(-2.3,-4.6,2.6),is=W.north(2.6,-2.3,2.5);loose('#38322b',PLAIN,()=>{for(const y of [17.6,22.8,25.6])for(const f of [iw,is])for(let u=.5;u<f.long-.3;u+=.95)block(f,u,u+.28,y,y+.32,.02);block(iw,2.6,3.6,18.8,20.7,.02);block(is,1.4,2.3,19.2,21,.02)});loose(TRIM,PLAIN,()=>{m.arch(iw,3.6,17.9,19.4,2.6,.35,.16,18);for(const f of [iw,is])block(f,0,f.long,21.9,22.15,.14)});const en=face(Q(3.36,4.6),Q(2.75,2.8));loose('#8c8371',PLAIN,()=>{for(let i=0;i<14;i++)block(en,.3+(i%2)*.35,1+(i%2)*.35,14.6+i*.75,15.05+i*.75,.12)})}
    loose(TRIM,PLAIN,()=>{for(const [f,a,b] of [[w,.4,9.4],[s,0,4.6]])for(let u=a;u<b;u+=.66){block(f,u,u+.3,27.1,27.5,.24);block(f,u,u+.3,27.5,27.9,.44)}});k.using({ink:STONE},()=>{const p=[[-4.85,-5],[-4.85,5.15],[.4,5.15]];r.line(Q(...p[0]),Q(...p[1]),.7,29.5,{rag:.5,foot:27.9,step:.9,seed:12});r.line(Q(...p[1]),Q(...p[2]),.7,29.1,{rag:.6,foot:27.9,step:.9,seed:13})})
    // Flat buttresses at the corners and in the middle of the sides.
    for(const [f,l] of [[w,[[0,1.6,26],[4.2,5.6,26.6],[8.3,9.9,26.8]]],[s,[[0,1.6,26.4],[3.8,5.1,24]]]])for(const [a,b,y] of l)k.solid([f.at(a,.32),f.at(b,.32),f.at(b,-.4),f.at(a,-.4)],2,y);for(const [f,l] of [[n,[[0,1.6,13.4],[3.8,5.1,14.4]]],[e,[[0,1.6,13.6],[4.2,5.6,13],[8.3,9.9,13]]],[s,[[7.5,9.1,13.8]]]])for(const [a,b,y] of l)k.solid([f.at(a,.32),f.at(b,.32),f.at(b,-.4),f.at(a,-.4)],2,y)
    k.solid(inn,4,6)
  })
  k.using({...story(['Walls around the keep','Mauern um den Bergfried'],['The keep stands on a platform behind walls of its own. Stumps of towers mark an outer ring.','Der Bergfried steht auf einer Plattform hinter eigenen Mauern. Turmstümpfe markieren einen äußeren Ring.']),ink:OLD},()=>{
    const plat=[[45.4,-37.2],[49.6,-36.6],[53.6,-37.6],[57.2,-36],[59,-41],[60.4,-46.6],[62.4,-54.6],[57.6,-57],[51.6,-59],[47.4,-60.6],[46.4,-57.6],[49,-44.4],[46.6,-42]];k.solid(plat,-1.6,5.3,{out:.2});r.wall(grow(plat,.1),[[62,-54,6.3],[59,-41,6.1],[46,-38,5.7],[48,-60,5.8]],{rag:.4,foot:4,inner:[grow(plat,-.9)],seed:17})
    const stump=(x,z,R,y,s,inner=1)=>r.wall(round(x,z,R,22),y,{rag:.4,step:.9,inner:inner?[round(x,z,R-.9,12)]:[],seed:s});stump(46.4,-68.4,2.6,3.4,51);stump(69.2,-60,3.1,5.1,52,0);stump(26,-67.4,3.7,3.2,53,0);r.line([71.2,-58.4],[71.4,-51.4],1.2,5,{rag:.5,seed:54});r.line([71.4,-51.4],[69.4,-50.6],1.1,4,{rag:.5,seed:55});r.line([61.4,-63],[66.6,-61],1.2,4.6,{rag:.7,seed:56})
    r.wall([[29.6,-44.4],[29.4,-46.6],[31,-48],[33.4,-47.2],[34.8,-50],[35.6,-49.6],[34.4,-45.6],[33.4,-43.4],[31.4,-42.6]],[[31,-46,4.2],[35,-49,5.4]],{rag:.7,step:.8,inner:[[[30.6,-44.6],[30.6,-46.2],[31.6,-46.8],[33.2,-45.8],[32.6,-44],[31.6,-43.6]]],seed:57});r.line([35.4,-42.6],[43,-37.6],1.1,4.8,{rag:.5,seed:58});r.line([43,-37.6],[45.6,-37],1.1,5.2,{rag:.3,seed:59});r.line([64.8,-42.6],[62.4,-35.4],1.1,3.8,{rag:.6,seed:60});r.line([72.8,-40.6],[68.6,-31],1,4.8,{rag:.5,seed:61})
    k.using({ink:STONE},()=>k.solid([[45,-36.8],[48.2,-34.4],[45.2,-31],[42,-33.4]],-.5,4.2));k.using({},()=>o.hip([[45,-36.8],[48.2,-34.4],[45.2,-31],[42,-33.4]],[45.6,-34.4],[44.6,-33.2],4.2,6.7,{over:.4}))
  })
}

/** The outer walls towards the valley, the bridge over the moat and the towers. */
function walls({k,m,o,r,kerb}){
  const {loose,block}=m,W=l=>l.map(q=>P(...q))
  k.using({...story(['Walls above the valley','Mauern über dem Tal'],['Walls and round towers of the Middle Ages hold up the terrace high above the little town.','Mauern und runde Türme des Mittelalters stützen die Terrasse hoch über der kleinen Stadt.']),ink:STONE},()=>{
    kerb(W([[31.4,-4.6],[31.2,8],[29.8,13.6],[25.6,18.6]]).reverse(),-11.6,.55,{t:.9,ink:STONE});kerb(W([[22,23.6],[8,40.2],[5.4,44.2]]).reverse(),-11.4,.35,{t:.9,ink:STONE});k.using({ink:DARK,kind:RUBBLE},()=>{for(const l of [W([[31.7,-4],[31.5,8],[30.1,13.7],[25.9,18.8]]),W([[22.3,23.8],[8.3,40.4],[5.6,44.4]])])for(let i=0;i<l.length-1;i++){const f=face(l[i+1],l[i]);k.solid([f.at(0,.05),f.at(f.long,.05),f.at(f.long,-.8),f.at(0,-.8)],-12.6,-8,{out:.3})}})
    const [x,z]=P(24.6,21.8),R=2.7;k.using({ink:STONE},()=>r.wall(round(x,z,R,26),-.3,{rag:.3,foot:-12,step:1,inner:[round(x,z,R-.9,14)],seed:71}));k.using({ink:DARK,kind:RUBBLE},()=>{k.cone(x,z,R+.5,R+.05,-12.5,-8,26);k.solid(round(x,z,R-.8,14),-6,-1.9)});loose('#38322b',PLAIN,()=>{const f=side(x,z,R+.02,D.bear(110),.14);block(f,0,.14,-5,-3.6,.03)})
    kerb(W([[32.6,-18.4],[32.4,-42.6]]).reverse(),-5,1.55,{t:.7,ink:OLD});kerb(W([[32.4,-48.4],[32.6,-52]]).reverse(),-4.6,1.4,{t:.7,ink:OLD});const [c,d]=P(33.6,-45.4),a=Array.from({length:11},(_,i)=>{const t=D.bear(-8+i*19.6)*Math.PI/180;return [c+Math.sin(t)*3,d-Math.cos(t)*3]});kerb([...a].reverse(),-6,1.5,{t:.6,ink:OLD})
    k.solid(box(31.4,-19.4,33.6,-6),-8,.4);k.solid(box(26,-19.4,33,-18),-3,1.4)
  })
  k.using({...story(['Bridge over the moat','Brücke über den Graben'],['An arched bridge leads from the fields to the house of the lord.','Eine Bogenbrücke führt von den Feldern zum Wohnbau.']),ink:STONE},()=>{const n=north(-39.3,-37,-23.4),s=south(-35.6,-37,-23.4),O=[[n.at(n.c(-29)),-2.2,'segment',6.4,3.6,1.5,'dark'],[s.at(s.c(-29)),-2.2,'segment',6.4,3.6,1.5,'dark']];k.solid(box(-37,-39.3,-23.4,-35.6),-4,2.7,{openings:O,top:[SAND,CLOTH]});for(const f of [n,s]){loose(TRIM,PLAIN,()=>{block(f,0,f.long,2.4,2.65,.12);block(f,0,f.long,2.6,3.3,0,-.35)})}})
}

function garden({k,m,o,p,ground}){
  const {loose}=m
  loose('#e6e0d0',CLOTH,()=>{for(const [u,a,b] of [[1.2,-44.5,-30],[1.2,-25.5,-20],[6.2,-44.5,-30],[6.2,-25.5,-20.4],[11,-44.5,-30],[16,-44.5,-30],[16,-25.5,-20.4],[21,-44.5,-30],[21,-25.5,-20.4],[25.6,-44,-31]])k.lid(box(u-.9,a,u+.9,b),ground(...P(u,(a+b)/2))+.07)});loose('#b9b0a0',CLOTH,()=>k.lid(ring([[11.8,-50],[14.4,-50],[14.2,-18.4],[11.8,-18.4]]),.92));loose('#a9705a',PLAIN,()=>{for(const u of [31,26,20.8,15.4,10.3,5.2,.3]){const [x,z]=P(u,-19.6);k.cone(x,z,.22,.42,.6,1.2,10);k.cone(x,z,.42,.3,1.2,1.75,10)}})
  k.using(story(['Garden','Garten'],['Round balls of box and beds of grasses fill the lower court.','Buchskugeln und Beete mit Gräsern füllen den unteren Hof.']),()=>{
    for(const [u,v,q] of [[15.4,14,1.1],[18,15.8,1.1],[13.7,16.4,1],[16,18.2,1],[11,19.4,1],[9,21.8,1],[13.4,21.4,1],[11.4,23.8,1],[6.7,24.8,1],[9.2,26.8,1],[4.7,27,1],[2.6,29.6,1.1],[7.2,29,1.1],[5.2,31.8,1.2],[19.4,4.4,1],[22.4,4.6,1],[19,7.4,1.2],[22.2,7.6,1.2],[19.8,1,1],[22.8,1.4,1]]){const [x,z]=P(u-1,v-1.4),y=ground(x,z);loose('#5c7340',LEAVES,()=>{k.cone(x,z,q*.8,q,y-.2,y+q*.5,10);k.cone(x,z,q,q*.72,y+q*.5,y+q*1.05,10);k.cone(x,z,q*.72,q*.1,y+q*1.05,y+q*1.4,10)})}
    loose('#93945f',LEAVES,()=>{for(const [a,b,c,d] of [[1,17.6,9.4,18.8],[-1,21,6,22],[4,13.4,13,14.6],[10,3,17,3.9],[10,5.8,17,6.7],[10,.3,17,1.2],[24,.4,28,1.2],[24,4,27,4.8],[3,24.5,8.4,25.4]]){const q=box(a,b,c,d),y=ground(...P((a+c)/2,(b+d)/2));k.solid(q,y-.2,y+.5)}})
    // Clipped limes before the gallery.
    loose('#61503c',WOOD,()=>{for(let u=0;u<27;u+=3.2){const [x,z]=P(u,-5.4+u*.05);k.cone(x,z,.16,.12,-.3,2.4,7)}});loose('#58733c',LEAVES,()=>{for(let u=-1;u<27;u+=3.2)k.solid(box(u-.5,-6.7+u*.05,u+2.5,-4+u*.05),1.9+.1*(u%2),4.1+.12*(u%3))});loose(OLD,PLAIN,()=>{const [x,z]=P(18.6,10.2);k.solid(round(x,z,1.2,16),-.8,.2,{holes:[round(x,z,.85,12)]})})
  });p.tree(...P(-19,41),{kind:'crown',h:6.4,ink:'#35502c'});p.tree(...P(-13.6,42.4),{kind:'crown',h:6,ink:'#35502c'});for(const [u,v] of [[-37.6,-40.6],[-37.6,-31.4]])p.tree(...P(u,v),{kind:'round',h:5,ink:'#5c7a3c'});void HEDGE;void GRASS;void o
}

export const castle=surveyed({
  id:'grandpressigny',name:['Château du Grand-Pressigny','Schloss Le Grand-Pressigny'],place:['Le Grand-Pressigny, France','Le Grand-Pressigny, Frankreich'],spot:[.8031,46.9217],zero:91,survey:170,office:'fr',park:110,reach:140,themes:[['3',['High Middle Ages','Hochmittelalter']],['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-34,-6],[-60,10],[-50,40],[-14,60],[30,40],[62,-4],[84,-40],[70,-84],[6,-84]]]),land:(x,z,y)=>y,
  woods:[250,.03],look:{loose:true,wall:['#d6cdb8',6],trim:'#ddd2bd',eaves:(x,y,z)=>Math.hypot(x,z)<70?.32:0,windows:{wide:1,high:1.5,every:7,story:3.2},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the places and heights of the keep, the gallery, the gatehouse, the walls and the museum. Fronts, windows and roofs are drawn by hand after photographs. The laser missed the three slim towers beside the gallery; the height of the Vironne tower follows its shadow and photographs, to about two metres. Estimated are the inner sides of the keep, the way its walls are broken and the low ruins around it. The inside is not shown.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe von Bergfried, Galerie, Torbau, Mauern und Museum. Fronten, Fenster und Dächer sind von Hand nach Fotografien gezeichnet. Die drei schlanken Türme neben der Galerie fehlen in der Vermessung; die Höhe des Vironne-Turms folgt seinem Schatten und Fotografien, auf etwa zwei Meter genau. Geschätzt sind die Innenseiten des Bergfrieds, der Verlauf seiner Bruchkanten und die niedrigen Ruinen ringsum. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The broken keep, the Renaissance gallery and the new museum.','Der zerbrochene Bergfried, die Renaissancegalerie und das neue Museum.']]],
  mini:{view:[[10,4,-8],200,30,150],foot:-9},home:[[12,4,-14],196,22,112],
  sights:[[['Gallery from the court of honour','Galerie vom Ehrenhof'],[14,6,-10],38,5,40],[['Keep','Bergfried'],[47,13,-50],42,4,52],[['Garden and stair tower','Garten und Treppenturm'],[10,6,2],228,7,46],[['Gatehouse','Torbau'],[-33,2,13],252,4,44],[['Moat and Vironne tower','Graben und Vironne-Turm'],[-10,6,-16],300,5,62],[['From above','Von oben'],[14,0,-18],200,50,165]],
  story:[['The castle began in the 11th century on a spur of rock. Guillaume I de Pressigny and his heirs built the stone keep, ramparts, towers and the gatehouse. In 1417 the duke of Burgundy took the castle; a year later the future King Charles VII won it back.','Die Burg begann im 11. Jahrhundert auf einem Felssporn. Guillaume I. de Pressigny und seine Erben bauten den steinernen Bergfried, Mauern, Türme und den Torbau. 1417 nahm der Herzog von Burgund die Burg ein; ein Jahr später gewann der spätere König Karl VII. sie zurück.'],
    ['From about 1560 Honorat of Savoy turned it into a Renaissance residence with a gallery of arches. After the Revolution part of the house was pulled down. Today the castle holds a museum of prehistory: long flint blades made around here some 4,500 years ago were a famous product of the late Stone Age.','Ab etwa 1560 machte Honorat von Savoyen daraus eine Residenz der Renaissance mit einer Bogengalerie. Nach der Revolution wurde ein Teil des Wohnbaus abgebrochen. Heute ist hier ein Museum für Vorgeschichte: Lange Feuersteinklingen, vor rund 4500 Jahren in dieser Gegend hergestellt, waren ein berühmtes Erzeugnis der späten Steinzeit.']],
  sources:[['Département d’Indre-et-Loire: castle and museum of Le Grand-Pressigny (French)','https://cdt37.media.tourinsoft.eu/upload/depliant-Grand-Pressigny-VFINALE3-BD-2.pdf'],['Experience Loire: Le Grand-Pressigny','https://experienceloire.com/le-grand-pressigny-chateau.htm'],['Experience Loire: Château du Grand-Pressigny','https://experienceloire.blogspot.com/2026/04/mondays-chateau-chateau-du-grand.html']]
})
