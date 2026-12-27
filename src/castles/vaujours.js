import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {between,chance,ruins} from './ruin.js'
import {CLOTH,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. x runs to the east, z to the south.
// 0 is 78 m above the sea, the level of both yards. The old moat around them, today a marsh, lies at -3.
const LIME='#c9baa0',STONE='#a39987',TRIM='#dcd3bf',OLD='#978d7e',RED='#cdb5a0',IVY='#54703a',IVY2='#476132',DRY='#8f8258',BEAMS='#6f6454'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-8,-27],[56,-27],[61,-10],[61,28],[44,34],[30,50],[3,50],[3,16],[-5,8]],[[-42,-21],[-15,-21],[-15,-5],[-42,-5]],[[-51,-10],[-43,-10],[-43,7],[-51,7]],[[-44,21],[-40,21],[-36,40],[-36,52],[-51,52],[-51,39]]]
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:'#5f656b',metal:'#6b6f70'}),o=valois(k,m,{stone:STONE,trim:TRIM}),kit={k,m,o,p,ground,r:ruins(k,ground)};Object.assign(kit,tools(kit))
  gate(kit);curtain(kit);twin(kit);east(kit);north(kit);keep(kit);inner(kit);outwork(kit);bailey(kit);house(kit);wild(kit)
})}

function tools({k,m,r}){
  const {loose,block}=m
  /** A wall of two layers: smooth plaster up to `y`, rough stone above it. */
  const two=(ring,y,top,{foot,seed=1,rag=.4,step=1,low=[],high=[],ink=LIME}={})=>{k.using({ink,kind:PLASTER},()=>r.wall(ring,y,{rag:0,step:2,foot,windows:low}));r.wall(ring,top,{rag,step,foot:y-.02,seed,windows:high})}
  /** Dressed stones around an opening on a face, ends in turn long and short. */
  const quoin=(f,u,y,w,h,{sill=true,lintel=.4,l=.42}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(2,Math.round(h/.42)),e=h/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=u+s*w/2,b=a+s*(i%2?l:l*.55);block(f,Math.min(a,b),Math.max(a,b),y+i*e+.015,y+(i+1)*e-.015,.04)}if(lintel)block(f,u-w/2-l,u+w/2+l,y+h,y+h+lintel,.05);if(sill)block(f,u-w/2-l*.6,u+w/2+l*.6,y-.22,y,.07)})
  /** Rests of the red paint on the plaster of a round wall. */
  const stain=(x,z,q,b0,b1,y0,y1,seed=0)=>loose(RED,PLASTER,()=>{const n=Math.max(3,Math.round((b1-b0)/9)),at=(b,y)=>{const a=b*Math.PI/180;return [x+Math.sin(a)*(q+.025),y,z-Math.cos(a)*(q+.025)]};for(let i=0;i<n;i++){const a=b0+(b1-b0)*i/n,c=b0+(b1-b0)*(i+1)/n,g=(t,s)=>{const e=Math.sin(Math.PI*(t+.0)/n);return [y0+(y1-y0)*(.5-.5*e*(1+.35*chance(t,s,seed))),y0+(y1-y0)*(.5+.5*e*(1+.35*chance(s,t,seed+2)))]},[l0,h0]=g(i,3),[l1,h1]=g(i+1,3);k.quad(at(c,l1),at(a,l0),at(a,h0),at(c,h1))}})
  /** Ivy over a wall: a leafy body around the ring and cushions on it. */
  const ivy=(ring,top,{foot=-1,seed=0,n=8,big=1.1}={})=>{
    k.using({ink:IVY,kind:LEAVES,loose:'roof'},()=>r.wall(ring,top,{rag:.9,step:.7,foot,seed}))
    loose(IVY2,LEAVES,()=>{let t=0;const L=ring.map((p,i)=>{const q=ring[(i+1)%ring.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);t+=l;return [p,q,l]});for(let i=0;i<n;i++){let s=(i+.5)/n*t,j=0;while(s>L[j][2]&&j<L.length-1){s-=L[j][2];j++}const [p,q,l]=L[j],x=p[0]+(q[0]-p[0])*s/l,z=p[1]+(q[1]-p[1])*s/l,h=between(top)(x,z),y=foot+(h-foot)*(.35+.6*Math.abs(chance(i,seed,4))),w=big*(.5+.3*Math.abs(chance(i,seed,7)));k.cone(x,z,w*.35,w,y-w*.9,y,7,{under:true});k.cone(x,z,w,w*.2,y,y+w*.8,7)}})
  }
  /** Dry grass that grows on the top of a wall. */
  const tufts=(points,seed=0,h=.55)=>loose(DRY,LEAVES,()=>points.forEach(([x,z,y],i)=>k.cone(x+.25*chance(i,seed),z+.25*chance(seed,i),.75+.2*chance(i,seed,3),.3,y-.45,y+h*.5*(1+.5*chance(i,seed,2)),6)))
  return {two,quoin,stain,ivy,tufts}
}
const arcOf=(x,z,q,from,to,n)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)*Math.PI/180;return [x+Math.sin(a)*q,z-Math.cos(a)*q]})
/** Part of a round wall with flat places [bearing, width]; from and to as on a compass, against the clock. */
const bow=(x,z,q,from,to,flats,n)=>{const a=[];for(let i=0;i<=n;i++)a.push(from+(to-from)*i/n);const h=w=>Math.asin(w/2/q)*57.3;const l=a.filter(b=>!flats.some(([c,w])=>Math.abs(b-c)<h(w)+3));for(const [c,w] of flats)l.push(c-h(w),c+h(w));return l.sort((s,t)=>to>from?s-t:t-s).map(b=>[x+Math.sin(b/57.3)*q,z-Math.cos(b/57.3)*q])}

/** The front with two round towers, once the gate, and its tall gable. */
function gate({k,m,r,two,quoin,stain,tufts}){
  const {loose,block}=m,W=[13.1,28],E=[22.1,27.6],q=2.95,Z=29.6
  k.using(story(['Front with two towers','Front mit zwei Türmen'],['The dwelling of the lords stood on the south side of the inner castle. Its front with two round towers still shows a tall opening with dressed stones and the holes of a window that lost its floor. The thin piece of wall above it is the front of a dormer.','Der Wohnbau der Herren stand an der Südseite der inneren Burg. Seine Front mit zwei Rundtürmen zeigt noch eine hohe Öffnung mit behauenen Steinen und Fenster, denen die Geschosse fehlen. Das dünne Mauerstück darüber ist die Front einer Gaube.']),()=>{
    const wf=[[158,1.5],[194,1.1]],ef=[[196,1.1],[172,1.0]]
    const ring=[[21.1,19.2],[22.6,19.4],[22.9,24.8],...bow(...E,q,20,222,ef,14),[19.6,Z],[15.6,Z],...bow(...W,q,140,345,wf,14),[11.6,22.2],[12.9,22],[13.6,25.2],...arcOf(...W,1.85,10,-190,9),[15.4,Z-1.15],[19.8,Z-1.15],...arcOf(...E,1.8,215,30,9),[21.3,24.4]]
    const s=(c,b,u=.5)=>{const f=side(c[0],c[1],q,b,1);return f.at(u)},mid=17.55,front=face([15.6,Z],[19.6,Z])
    two(ring,7.5,(x,z)=>z<22?9.6+(x<15?-.8:.2):z<25?(x<15?8.6:9.4):x<16?11.3:x>19.3?11.1:11.9,{foot:-3.2,seed:3,rag:.45,step:.8,
      low:[[mid,Z,-.4,1.55,6.5],[...s(W,158),2.6,.9,2.2,'rect','dark',.8],[...s(E,196),3.8,.4,1.4,'rect','dark',.8],[...s(E,196),6.2,.45,.8,'rect','dark',.8],[...s(E,172),-.2,.35,.45,'rect','dark',.7],[21.8,22,2.4,1.1,2.4,'rect','dark',.7]],
      high:[[mid,Z,8.1,1.45,2.6],[...s(W,194),9,.55,1.15,'round','dark',.8],[22.7,22,8,.8,1.1,'rect','dark',.7]]})
    quoin(front,mid-15.6,-.4,1.55,6.5,{sill:false,lintel:.75});quoin(front,mid-15.6,8.1,1.45,2.6,{lintel:.3});loose(TRIM,PLAIN,()=>block(front,mid-15.6-.73,mid-15.6+.73,9.75,9.92,-.3,-.5))
    // The low arch on brackets that carried the wall over the opening.
    loose(TRIM,PLAIN,()=>{for(let i=0;i<9;i++){const g=t=>{const a=Math.PI*(1-t/9);return [2+Math.cos(a)*1.95,10.75+Math.sin(a)*.65]},[a,b]=[g(i),g(i+1)],w=v=>{const [x,z]=front.at(v[0],.14);return [x,v[1],z]};k.beam(w(a),w(b),.3,.34)}for(const u of [-.1,3.75])for(let j=0;j<3;j++)block(front,u,u+.35,10.1+j*.25,10.35+j*.25,.12*(j+1))})
    for(const [c,b,y,w,h] of [[W,158,2.6,.9,2.2],[E,196,3.8,.4,1.4],[E,196,6.2,.45,.8],[W,194,9,.55,1.15]]){const f=side(c[0],c[1],q,b,b===158?1.5:1.1);quoin(f,f.long/2,y,w,h,{lintel:.24,l:.24})}
    // The front of the dormer, broken at its top; one lintel still hangs between the two horns.
    const g=[[15,Z-.1],[19.9,Z-.1],[19.9,Z-.85],[15,Z-.85]]
    r.wall(g,[[15.1,Z,16.3],[15.7,Z,16.9],[16.4,Z,17.4],[16.85,Z,18.7],[17.15,Z,18.4],[17.4,Z,16.4],[18.3,Z,16.3],[18.62,Z,18.3],[19,Z,18.2],[19.5,Z,17.1],[19.85,Z,16]],{rag:.12,step:.32,foot:9.9,seed:9,windows:[[17.45,Z,12.7,.95,2.3,'round']]});quoin(face([15,Z-.1],[19.9,Z-.1]),2.45,12.7,.95,2.1,{lintel:0,l:.3});loose(TRIM,PLAIN,()=>{m.arch(face([15,Z-.1],[19.9,Z-.1]),2.45,14.4,14.5,.49,.26,.05,8);block(face([15,Z-.1],[19.9,Z-.1]),0,.4,12,16.2,.04)});loose(BEAMS,WOOD,()=>k.beam([16.9,17.7,Z-.5],[18.7,17.65,Z-.5],.16))
    stain(...W,q,150,200,.5,2.2,1);stain(...W,q,172,186,3.8,6.4,2);stain(...E,q,110,165,.2,3.8,3);stain(...E,q,175,215,2.6,4.6,4);stain(...W,q,185,240,5.6,6.6,5)
    tufts([...arcOf(...W,2.4,150,330,10),...arcOf(...E,2.4,40,210,10)].map(([x,z])=>[x,z,11.3]),2,.8);tufts([15.5,16.4,17.6,18.6,19.4].map(x=>[x,Z-.9,12]),3,.8)
  })
}

/** The wall between the two pairs of towers. */
function curtain({k,m,r,two,quoin,ivy,tufts}){
  k.using(story(['South wall','Südmauer'],['This high wall between the two pairs of towers belonged to the dwelling. A break in the west still has its frame of white stone.','Diese hohe Mauer zwischen den beiden Turmpaaren gehörte zum Wohnbau. Eine Lücke im Westen hat noch ihre Einfassung aus weißem Stein.']),()=>{
    const A=[22.6,19.9],B=[36.2,16.9],f=face(A,B),L=f.long,four=(a,b)=>[f.at(a,.1),f.at(b,.1),f.at(b,-1.5),f.at(a,-1.5)]
    two(four(0,4.4),6.5,[[23,20,9.2],[27,19,8.8]],{foot:-3,seed:21});two(four(4.4,6.4),2.9,3.6,{foot:-3,seed:22});two(four(6.4,L),6.5,[[29,18.5,9],[32,18,9.6],[36,17,8.6]],{foot:-3,seed:23,low:[[...f.at(L-1.2),-.6,.6,.7,'rect','dark',.7]]})
    for(const [u,w] of [[5.4,2]])quoin(f.part(0,L,.1),u,3.2,w,5.2,{lintel:0,l:.35});quoin(f.part(0,L,.1),L+.3,-1,.6,9,{sill:false,lintel:0,l:.4})
    // Lower wall in the gap, and the cross wall towards the yard.
    r.line([36,17],[39.6,15.2],1.3,[[36,17,4.4],[39.4,15.4,5.4]],{rag:.8,foot:-2.6,seed:24});ivy([[35.8,18],[38,16.9],[38.4,15.2],[36,15.6]],4.6,{foot:-1,seed:25,n:7});ivy(f.ring||[f.at(4.5,.35),f.at(6.3,.35),f.at(6.3,-.2),f.at(4.5,-.2)],3.6,{foot:-1,seed:26,n:4,big:.7})
    tufts(Array.from({length:18},(_,i)=>[...f.at(.4+i*.78,-.7),i>4&&i<8?3.6:9.1]),27,.9)
  })
  k.using({...story(['Room by the yard','Raum am Hof'],['Pieces of the inner walls of the dwelling.','Reste der Innenmauern des Wohnbaus.']),ink:OLD},()=>{
    r.line([25,8.8],[33.6,7.6],1.1,[[25,9,2],[28,8.5,4.4],[31,8,3.4],[33.5,7.6,6]],{rag:.5,foot:-.6,seed:31});r.line([30,9],[30.4,16.8],1.1,[[30,9,4],[30.2,12,2.2],[30.4,16,3]],{rag:.6,foot:-.6,seed:32})
  })
}

/** The second pair of towers in the south-east. */
function twin({k,m,r,two,quoin,stain,ivy,tufts}){
  const {loose,block}=m,W=[41.9,23.3],E=[53.4,22.6],q=2.8,Z=23.4
  k.using(story(['South-east towers','Südosttürme'],['Two more round towers at the south-east corner. A row of white brackets between them carried a covered walk.','Zwei weitere Rundtürme an der Südostecke. Eine Reihe weißer Kragsteine zwischen ihnen trug einen gedeckten Wehrgang.']),()=>{
    const wf=[[188,1.1],[214,1]],ef=[[158,1.1],[186,1]],ring=[[52,13.4],[53.4,13.6],[53.7,19.9],...bow(...E,q,6,232,ef,14),[51,Z-.2],[44.4,Z],...bow(...W,q,118,345,wf,14),[40.2,16.6],[41.7,16.4],[42,20.4],...arcOf(...W,1.6,0,-200,8),[44.6,Z-1.25],[50.6,Z-1.4],...arcOf(...E,1.6,225,30,8),[52.3,19.8]],s=(c,b)=>side(c[0],c[1],q,b,1).at(.5),f=face([44.4,Z],[51,Z-.2])
    two(ring,6.2,(x,z)=>z<17?(x<45?7.4:6):z<20?(x<45?9:6.4):x>44.6&&x<49?9.2:x>=49&&x<52?11.6:10.5,{foot:-3.2,seed:41,step:.8,
      low:[[46.6,Z,1.4,1.3,2.9,'rect'],[49.7,Z,2.4,.7,2,'rect','dark',.8],[...s(W,188),3.4,.35,1.1,'rect','dark',.7],[...s(E,158),4.2,.45,1.1,'rect','dark',.7],[...s(W,214),1.2,.3,.8,'rect','dark',.7]],high:[[...s(E,158),7.4,.45,.9,'rect','dark',.7]]})
    quoin(f,2.2,1.4,1.3,2.9,{lintel:.9});quoin(f,5.3,2.4,.7,2,{l:.3});for(const [c,b,y,w,h] of [[W,188,3.4,.35,1.1],[E,158,4.2,.45,1.1],[E,158,7.4,.45,.9]]){const g=side(c[0],c[1],q,b,1.1);quoin(g,.55,y,w,h,{lintel:.22,l:.22})}
    loose(TRIM,PLAIN,()=>{for(let i=0;i<9;i++){const u=.25+i*.74;for(let j=0;j<3;j++)block(f,u-.15,u+.15,7.7+j*.28,7.98+j*.28,.2*(j+1),-.1,.2*j)}block(f,0,f.long,7.4,7.52,.06)})
    r.line([50.2,21],[52.4,19.6],.9,[[50.4,21,12],[52.2,19.8,10.6]],{rag:.5,step:.5,foot:6,seed:43})
    stain(...W,q,150,200,.6,2.6,6);stain(...E,q,170,215,1,3,7)
    ivy([[47.6,Z+.5],[48.6,Z+.5],[48.4,Z-.1],[47.7,Z-.1]],5.4,{foot:-2.4,seed:44,n:5,big:.6});ivy([[50.4,Z+.6],[51.6,Z+.9],[51.6,Z],[50.4,Z-.1]],4,{foot:-2.4,seed:45,n:4,big:.7});ivy([[45.4,Z+1.6],[50.2,Z+2],[50,Z],[45.4,Z]],0,{foot:-3,seed:46,n:9})
    loose('#c9cbc8',IRON,()=>k.cone(53.6,21.4,.07,.04,9,17.2,7))
    tufts([...arcOf(...W,2.2,100,330,10),...arcOf(...E,2.2,30,210,10)].map(([x,z])=>[x,z,10.5]),47,.8)
  })
}

/** Tower and walls along the eastern moat. */
function east({k,r,two,ivy,tufts}){
  k.using(story(['East tower and wall','Ostturm und Ostmauer'],['A third round tower and a tall wall stand along the eastern moat, thickly overgrown.','Ein dritter Rundturm und eine hohe Mauer stehen am östlichen Graben, dicht überwachsen.']),()=>{
    const [x,z,q]=[52.3,10.8,2.9],ring=[...arcOf(x,z,q,-70,195,16),[51,13.5],...arcOf(x,z,1.7,190,-60,10)]
    two(ring,5.8,[[x,8,10.4],[55,11,9.8],[52,13.6,10.8]],{foot:-3,seed:51,low:[[...side(x,z,q,96,1).at(.5),3,.4,1,'rect','dark',.7]]});two([[45.2,8.6],[50,8.2],[50,9.6],[46.6,9.8],[46.6,12.6],[51.4,12.8],[51.4,14],[45,13.8]],5,[[46,9,8.4],[49.6,9,10],[46,13,5.4],[51,13.4,9.4]],{foot:-2,seed:52})
    two([[45.4,-4],[47.6,-4],[47.9,8.4],[45.4,8.6]],5,[[46,-4,7],[46.4,0,8.2],[46.4,5,7.4],[46.6,8,6]],{foot:-2.8,seed:53,low:[[47.8,2,1.2,1,2.2,'rect'],[47.8,5.6,1,.5,1.6,'rect','dark',.7]]})
    ivy(arcOf(x,z,q+.35,-40,150,9).concat(arcOf(x,z,q-.5,150,-40,8)),[[52,8,10.8],[55,11,8],[54,13,5]],{foot:-2,seed:54,n:14});ivy([[45,-4.4],[48,-4.4],[48.2,-1],[45,-1]],7.6,{foot:-1,seed:55,n:8})
    tufts(Array.from({length:12},(_,i)=>[46.6,-3+i,8]),56,.8)
  })
}

/** Walls on the north side, with the place of the chapel. */
function north({k,m,r,ivy}){
  const {loose,block}=m
  k.using({...story(['North wall and chapel','Nordmauer und Kapelle'],['The ruin of the chapel lies on the north side of the inner castle. It was rebuilt in the 15th century.','An der Nordseite der inneren Burg liegt die Ruine der Kapelle. Sie wurde im 15. Jahrhundert neu errichtet.']),ink:OLD},()=>{
    r.wall([[18.4,-17.6],[24,-17.4],[30,-16.8],[38.4,-16.2],[38.4,-14.8],[30,-15.3],[24,-15.9],[18.4,-16]],[[18.6,-17,5.6],[20.4,-17,3],[25,-16.6,3.2],[30,-16,5.8],[35,-15.6,6.4],[38,-15.4,4.6]],{rag:.7,step:.9,foot:-3,seed:61,windows:[[27,-15.8,.6,1,2,'round','dark',.8],[32.6,-15,.8,1.2,3,'pointed','dark',.9],[36,-15,.8,1.2,3,'pointed','dark',.9]]})
    r.wall([[42.8,-20.4],[45,-20.6],[45.4,-16],[45,-12.4],[40.2,-12.2],[40.2,-13.8],[43.4,-14],[43.6,-16]],[[44,-20,6.8],[44,-16,7],[44.4,-13,6],[40.4,-13,5]],{rag:.7,step:.8,foot:-2.6,seed:62,windows:[[45.2,-17.6,1.6,.9,2,'rect','dark',.8]]})
    r.wall([[42.4,-10],[50.6,-9.4],[50.8,-16.8],[47.6,-17.2],[47.6,-18.6],[52.6,-18.2],[53,-8.4],[51,-5.6],[46.6,-4.6],[46.4,-6],[50,-7.4],[42.4,-8.2]],[[43,-9,4.6],[48,-8.6,4.2],[52,-10,3],[52,-14,2.4],[50,-17.6,5],[48,-5.4,4.4]],{rag:.7,step:1,foot:-2.8,seed:63});ivy([[42,-10.6],[48,-10.2],[48,-8],[42,-7.8]],4.4,{foot:-.6,seed:64,n:10});ivy([[47.4,-19],[53,-18.6],[53.2,-15.6],[47.6,-16]],4.6,{foot:-2,seed:65,n:9});ivy([[34.4,-14.8],[38.8,-14.4],[38.8,-13.2],[34.4,-13.4]],3.6,{foot:-.4,seed:66,n:6,big:.8})
    r.line([22.6,-11],[32.8,-10.6],1,[[23,-11,.7],[28,-11,.9],[31,-10.6,2.6],[32.6,-10.6,1.8]],{rag:.4,foot:-.7,seed:67})
  })
  // A small shelter of the volunteers behind the wall.
  k.using({ink:'#8f9296',kind:PLAIN},()=>{k.solid([[37.8,-20],[41.6,-20],[41.6,-17.2],[37.8,-17.2]],-1.2,1.9);loose('#a9abac',PLAIN,()=>k.box({x:39.7,z:-18.6,ux:1,uz:0,turn:90},4.3,3.3,1.9,2.02))});void block
}

/** The great round tower in the north-west corner. */
function keep({k,r,ivy,tufts}){
  k.using(story(['Round keep','Runder Bergfried'],['The keep of about 1250, a wide round tower at the north-west corner of the inner castle. Its shell is broken into tall pieces.','Der Bergfried aus der Zeit um 1250, ein weiter Rundturm an der Nordwestecke der inneren Burg. Seine Schale ist in hohe Stücke zerbrochen.']),()=>{
    const [x,z]=[1.6,-19.2],ring=round(x,z,6.4,40),inn=round(x,z,4.3,30)
    r.wall(ring,(a,b)=>{const t=(Math.atan2(a-x,z-b)*57.3+360)%360;return t<30?7.6:t<62?11.6:t<92?7.4:t<150?5.4:t<176?6.4:t<200?8.6:t<222?6.4:t<318?11.5:t<340?8.2:7.2},{rag:.8,step:.95,foot:-4,inner:[inn],seed:71,windows:[[...side(x,z,6.4,262,1).at(.5),6.8,.5,1.4,'rect','dark',.8],[...side(x,z,6.4,232,1).at(.5),3,.4,1.2,'rect','dark',.8]]});k.using({ink:'#7a8456'},()=>k.solid(inn,0,4.9,{top:['#77834f',CLOTH]}))
    ivy(arcOf(x,z,6.7,120,200,8).concat(arcOf(x,z,5.6,200,120,8)),5.6,{foot:-1,seed:72,n:10});tufts(arcOf(x,z,5.4,215,315,9).map(([a,b])=>[a,b,11.4]),73,.8)
  })
  k.using({...story(['West wall','Westmauer'],['The wall between keep and entrance looks over the ditch that divides the two yards.','Die Mauer zwischen Bergfried und Eingang blickt auf den Graben, der die beiden Höfe trennt.']),ink:OLD},()=>{
    r.wall([[1.4,-13.6],[4.2,-13.6],[4.4,-6],[4.6,1.6],[2.8,1.8],[1.4,-6]],[[2.6,-13,5.6],[3,-9,4],[3,-4,6.4],[3.6,1,2.8]],{rag:.7,step:.9,foot:-2.6,seed:74});ivy([[1,-6.4],[4.9,-6.4],[5,-1],[1.6,-1]],6.6,{foot:-1.4,seed:75,n:9});r.wall([[-2.8,4.2],[4.8,3.6],[4.9,5.4],[-2.8,6]],[[-2.4,5,3.4],[1,5,5.4],[4.6,4.6,5]],{rag:.6,step:.8,foot:-1.8,seed:76});ivy([[-3,3.8],[2.4,3.4],[2.4,6.2],[-3,6.4]],4.8,{foot:-1.6,seed:77,n:9})
  })
}

/** The entrance to the inner yard and the ivy-clad stumps beside it. */
function inner({k,r,two,ivy,quoin}){
  k.using(story(['Entrance to the inner castle','Eingang zur inneren Burg'],['A second drawbridge led from the outer yard to this side. The two tall stumps of wall are covered with ivy.','Eine zweite Zugbrücke führte vom äußeren Hof auf diese Seite. Die beiden hohen Mauerstümpfe sind von Efeu bedeckt.']),()=>{
    two([[4.6,8.6],[9.6,8.2],[9.6,13.4],[4.9,13.6]],4,[[5,9,8.6],[9,13,7.6]],{foot:-2,seed:81,low:[[9.6,11,1.2,.9,2.4,'rect','dark',.8]]});ivy([[4.2,8.4],[8.2,7.9],[8.2,13.9],[4.4,14]],[[5,9,9.2],[8,13,8.8]],{foot:-2,seed:82,n:18})
    two([[5.6,19.6],[9.6,20],[12.2,21.6],[11.8,22.8],[9,22.6],[8.4,28.4],[7,28.4],[5.6,23]],4.6,(x,z)=>z>25?4:x>10?6:9.6,{foot:-3,seed:83,low:[[10.9,22.3,1,.8,2,'rect','dark',.6]]});ivy([[5.1,19.4],[9.4,19.6],[9.8,23.4],[8.8,28.8],[6.4,28.6],[5.1,23]],(x,z)=>z>26?4.2:z>24?6.4:9.8,{foot:-2.6,seed:84,n:24});quoin(face([8.6,23],[12,23]),2.3,1,.8,2,{l:.3})
  })
}

/** Low walls of the outwork in front of the towers. */
function outwork({k,m,r,ivy}){
  const {loose,block}=m
  k.using({...story(['Southern outwork','Südliches Vorwerk'],['A bastion on the south side led to an outer work in the marsh. Its low walls are drawn after photographs; ivy hides most of them.','Eine Bastion auf der Südseite führte zu einem Vorwerk im Sumpf. Seine niedrigen Mauern sind nach Fotografien gezeichnet, Efeu verdeckt sie großenteils.']),ink:'#b3a78f'},()=>{
    r.line([6.8,45.8],[20.6,44.6],1.2,[[7,46,.9],[12,45,1.1],[17,45,.7],[20.4,45,-.2]],{rag:.35,foot:-3.6,seed:91,step:1});r.line([7.2,45.4],[8.2,33],1.1,[[7.2,45,.9],[8,38,.1],[8,33,.6]],{rag:.4,foot:-3.6,seed:92});r.line([20.4,44.8],[19.6,32],1.1,[[20.4,45,-.3],[20,38,.3],[19.6,32,.4]],{rag:.4,foot:-3.6,seed:93});r.line([20.6,44.6],[27.6,46.6],1,-.9,{rag:.5,foot:-3.6,seed:94});r.line([22,33],[38,31.6],1,[[22,33,.5],[30,32,-.6],[38,32,-1.4]],{rag:.5,foot:-3.6,seed:95})
    loose(TRIM,PLAIN,()=>{const f=face([6.8,46.42],[20.6,45.2]);for(let i=0;i<9;i++)block(f,-.02,i%2?.75:.45,-3+i*.42,-2.6+i*.42,.05);for(const u of [9.2,9.75])block(f,u,u+.5,-.5,.1,.05)})
    ivy([[9.4,46.6],[14,46.2],[14,44.6],[9.4,45]],1.5,{foot:-1.8,seed:96,n:12,big:.9});ivy([[15.6,46],[20.8,45.4],[20.6,43.8],[15.6,44.2]],1,{foot:-3.2,seed:97,n:12,big:1});ivy([[6.6,40],[9,40],[9.2,34],[7,34]],.9,{foot:-3,seed:98,n:10});ivy([[19,40],[21,40],[20.6,33],[18.6,33]],1,{foot:-3,seed:99,n:8});ivy([[24,33.8],[31,33.2],[31,31.4],[24,31.8]],.6,{foot:-3.2,seed:100,n:10})
  })
}

/** Tower and walls of the outer yard. */
function bailey({k,m,r,two,ivy,quoin}){
  const {loose,block}=m,[x,z,q]=[-44.2,45,4.7]
  k.using(story(['South-west tower','Südwestturm'],['A round tower guards the corner of the outer yard towards the marsh. Its upper edge still has brackets of white stone.','Ein Rundturm bewacht die Ecke des äußeren Hofs zum Sumpf hin. Sein oberer Rand hat noch Kragsteine aus weißem Stein.']),()=>{
    const flats=[[128,1.7],[205,1.1],[285,1.1]],f=side(x,z,q,128,1.7);r.wall(drum(x,z,q,flats,28),8.9,{rag:.35,step:.9,foot:-3.6,inner:[round(x,z,3.2,20)],seed:111,windows:[[...f.at(.85),3.4,1,2.1,'rect','dark',.9],[...side(x,z,q,205,1.1).at(.55),2.2,.4,1.1,'rect','dark',.8],[...side(x,z,q,285,1.1).at(.55),4,.4,1.1,'rect','dark',.8]]});k.using({ink:'#7a8456'},()=>k.solid(round(x,z,3.3,20),-1,7.2,{top:['#77834f',CLOTH]}));quoin(f,.85,3.4,1,2.1,{l:.32})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<32;i++)if(i%7!==3){const g=side(x,z,q,i*11.25,.32);for(let j=0;j<3;j++)block(g,0,.32,7.3+j*.3,7.6+j*.3,.17*(j+1),-.2,.17*j)}})
    ivy(arcOf(x,z,q+.3,285,20,8).concat(arcOf(x,z,q-.6,20,285,8)).map(p=>p),8.6,{foot:-2,seed:112,n:18});ivy(arcOf(x,z,q+.25,155,190,4).concat(arcOf(x,z,q-.5,190,155,4)),7.4,{foot:-2.6,seed:113,n:8})
  })
  k.using({...story(['Outer yard','Äußerer Hof'],['The western yard is surrounded by low walls above the old moat. The house in it is lived in today.','Den westlichen Hof umgeben niedrige Mauern über dem alten Wassergraben. Das Haus darin ist heute bewohnt.']),ink:OLD},()=>{
    r.wall([[-42.8,23],[-41.4,23],[-41,40.6],[-42.6,40.8]],[[-42,23,-.2],[-42,28,1],[-42,34,4.6],[-42,37,3],[-42,40,4.8]],{rag:.7,step:.9,foot:-3.6,seed:121,windows:[[-42.7,34,1.6,.8,1.6,'rect','dark',.8]]});r.line([-41,34.6],[-35.6,34.4],.9,1.4,{rag:.4,foot:-1.6,seed:122});r.line([-36.4,22.6],[-34.8,34],1,1.7,{rag:.5,foot:-1,seed:123});r.line([-41,45],[-35.4,44],1,[[-41,45,3],[-36,44,1]],{rag:.5,foot:-2.4,seed:124});r.line([-35.4,44.6],[-6,45],.9,.5,{rag:.35,foot:-3,step:1.5,seed:125})
  })
  k.using({...story(['West gate','Westtor'],['The main entrance in the west once had two round towers and a drawbridge. The path now crosses the moat on a bank of earth.','Der Haupteingang im Westen hatte einst zwei Rundtürme und eine Zugbrücke. Heute quert der Weg den Graben auf einem Erddamm.']),ink:OLD},()=>{
    const g=[-47.6,-3.6,2.2];r.wall([...arcOf(...g,170,370,12),[-45.4,-5.6],[-44.6,-2],[-44,2],[-43.4,5.2],[-45.4,5.4],[-46.4,1]],[[-48,-5,4],[-47,-2,3.6],[-45,0,3],[-44,5,3.8]],{rag:.6,step:.8,foot:-3.4,seed:131,windows:[[-49.7,-3.6,-.4,.5,.6,'rect','dark',.7]]});r.wall([[-49,-13.6],[-45,-13.8],[-44.8,-11.2],[-49,-11]],[[-48,-12,1.6],[-45,-12,2.6]],{rag:.6,step:.8,foot:-3.4,seed:132});ivy([[-46.4,-1],[-44,-1.4],[-43,5.6],[-45.6,5.8]],4,{foot:-1.6,seed:133,n:12});r.line([-66.4,-9.6],[-50,-9.4],.7,-.2,{rag:.25,foot:-2.8,seed:134})
    loose('#4c6156',IRON,()=>{const f=face([-49.6,-10.6],[-46.4,-10.6]);for(let i=0;i<=12;i++)block(f,i*f.long/12-.02,i*f.long/12+.02,.4,1.9,.02,-.02);for(const y of [.5,1.2,1.85])block(f,0,f.long,y,y+.05,.03,-.03)})
  })
}

/** The house in the outer yard. */
function house({k,m,o}){
  const {loose,block}=m
  k.using({...story(['House in the outer yard','Haus im äußeren Hof'],['A later house with slate roofs, simplified here.','Ein späteres Haus mit Schieferdächern, hier vereinfacht.']),ink:'#d6cab4',kind:PLASTER},()=>{
    const win=(f,list)=>list.map(([u,y,w,h,back='pane'])=>[f.at(u),y,'rect',w,h,.25,back]),one=(x0,z0,x1,z1,y,top,south,east,gables)=>{const c=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],long=x1-x0>z1-z0,mx=(x0+x1)/2,mz=(z0+z1)/2;k.solid(c,-2.6,y,{openings:[...win(face(c[0],c[1]),south),...win(face(c[1],c[2]),east)]});const q=long?[c[0],c[1],c[2],c[3]]:[c[1],c[2],c[3],c[0]],[r,s]=long?[[x0,mz],[x1,mz]]:[[mx,z1],[mx,z0]];o.hip(q,r,s,y,top,{gables,ink:'#6a6f75',ridge:'#858b90'});for(const [e,f] of [[0,long?face([x0,z0],[x0,z1]):face([x0,z1],[x1,z1])],[1,long?face([x1,z1],[x1,z0]):face([x1,z0],[x0,z0])]])if(gables[e]){const l=f.long/2;k.plate(f.frame(l,-.2),[[-l,y-.05],[l,y-.05],[0,top-.15]],[],.4)}}
    one(-40.4,-18.6,-29.8,-10,4.2,7,[[1.8,1,1.1,1.5],[4.4,.5,1.1,2.1,'door'],[6.6,1,1.1,1.5],[9,1,1.1,1.5]],[[2.4,1,1,1.4],[6,1,1,1.4]],[1,1]);one(-29.8,-19,-21.4,-14,2.6,4.6,[[2.4,.7,1,1.3],[5.6,.5,1,2,'door']],[],[1,1]);one(-21.6,-16.4,-16.6,-6.4,3,5,[[2.5,.5,2,2.2,'door']],[[2.4,1,1,1.2],[6.6,1,1,1.2]],[1,1]);loose('#b3a48c',PLAIN,()=>k.solid([[-34.4,-14.9],[-33.2,-14.9],[-33.2,-14.1],[-34.4,-14.1]],6,8.4));void block
  })
}

/** Reeds and bushes in the old moat. */
function wild({k,m,p,ground}){
  const {loose}=m,wet=(x,z)=>ground(x,z)<-2.2
  for(const [j,ink] of ['#7f9257','#93a066','#6d8449'].entries())loose(ink,LEAVES,()=>{for(let i=0;i<260;i++){const x=-74+k.roll()*136,z=-42+k.roll()*112;if(!wet(x,z)||within(BARE[0],x,z)&&z<30)continue;const y=ground(x,z)-.1,h=.7+k.roll()*(j===0?1.1:.7),w=.16+k.roll()*.2;k.cone(x,z,w*.5,w,y,y+h*.6,5);k.cone(x,z,w,.05,y+h*.6,y+h,5)}})
  for(const [x,z,h] of [[27,26,5],[31,30,4],[34,36,3.4],[24,37,3.6],[45,27,3.4],[3,36,2.6],[-4,32,4],[13.6,40,2.4],[58,2,3.6],[56,-4,3]])p.tree(x,z,{kind:'round',h,ink:['#58743c','#63803f','#4d6936'][Math.round(h*10)%3]})
}

export const castle=surveyed({
  id:'vaujours',name:['Château de Vaujours','Burg Vaujours'],place:['Château-la-Vallière, France','Château-la-Vallière, Frankreich'],spot:[.3472,47.528],zero:78,survey:200,office:'fr',park:110,reach:150,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),
  // The laser took two stumps of towers and a thicket for ground.
  land:(x,z,y)=>Math.hypot(x+44,z-45)<8?(x>-42&&z<45?Math.min(y,0):Math.min(y,-2.6)):x>46&&z<-17&&z>-34?Math.min(y,z<-20?-3.4:-1):Math.hypot(x-2,z+19)<9?(x<0||z<-23?Math.min(y,-2):Math.min(y,.6)):y,
  woods:[320,.05],look:{loose:true,wall:['#d8ccb6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:4.5,story:3},parts:[]},
  more,
  about:['Ground, trees and the house come from the laser survey of the French mapping agency, and so do the places and heights of the towers and walls. Windows, brackets and broken edges are drawn by hand after photographs from the south and west. Estimated are the north and east sides, the inside of the towers and the low walls of the southern outwork, which are hidden by ivy. The marsh in the moat is simplified.','Gelände, Bäume und das Haus stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe der Türme und Mauern. Fenster, Kragsteine und Bruchkanten sind von Hand nach Fotografien aus Süden und Westen gezeichnet. Geschätzt sind die Nord- und Ostseite, das Innere der Türme und die niedrigen, von Efeu verdeckten Mauern des südlichen Vorwerks. Der Sumpf im Graben ist vereinfacht.'],
  stages:[[2026,['Today','Heute'],['The ruin in its overgrown moat.','Die Ruine in ihrem überwachsenen Graben.']]],
  mini:{view:[[26,5,8],200,9,120],foot:-5},home:[[27,5,20],204,13,78],table:[24,8,48,196],
  sights:[[['Front with two towers','Front mit zwei Türmen'],[17.5,6.5,29],186,2,42],[['South-east towers','Südosttürme'],[48,5,23],186,4,40],[['Inner yard','Innerer Hof'],[26,3,6],330,22,62],[['Round keep','Runder Bergfried'],[2,6,-18],140,16,48],[['South-west tower','Südwestturm'],[-44,3,44],214,8,42],[['West gate','Westtor'],[-46,1,-4],250,24,30],[['From above','Von oben'],[6,0,10],190,50,170]],
  story:[['The first known lord of this place, Hugues d’Alluye, is recorded in 978. The castle itself was probably built around 1250, by another Hugues d’Alluye or by Rotrou de Montfort. It stood in a pond that filled its moats and had two walled yards, an outer one in the west and the castle proper in the east. The English never took it in the Hundred Years’ War.','Der erste bekannte Herr des Ortes, Hugues d’Alluye, wird 978 genannt. Die Burg selbst entstand wohl um 1250, durch einen anderen Hugues d’Alluye oder durch Rotrou de Montfort. Sie lag in einem Teich, der ihre Gräben füllte, und hatte zwei ummauerte Höfe, einen äußeren im Westen und die eigentliche Burg im Osten. Im Hundertjährigen Krieg nahmen die Engländer sie nie ein.'],
    ['In the 15th century Jean V de Bueil, called the scourge of the English, strengthened it; he died here in 1478. His son married a half-sister of King Louis XI, who came to stay several times. In 1666 Louis XIV bought Vaujours and a year later gave it to Louise de La Vallière, who became duchess of La Vallière and Vaujours. After the Revolution the castle stood empty, and in 1815 its new owner used it as a quarry.','Im 15. Jahrhundert verstärkte Johann V. von Bueil, genannt die Geißel der Engländer, die Burg; er starb hier 1478. Sein Sohn heiratete eine Halbschwester König Ludwigs XI., der mehrmals zu Gast war. 1666 kaufte Ludwig XIV. Vaujours und schenkte es ein Jahr später Louise de La Vallière, die Herzogin von La Vallière und Vaujours wurde. Nach der Revolution stand die Burg leer, und 1815 nutzte ihr neuer Besitzer sie als Steinbruch.']],
  sources:[['Ministry of Culture, Mérimée: Château de Vaujours (French)','https://pop.culture.gouv.fr/notice/merimee/PA00097642'],['Castles.nl: Vaujours Castle','https://castles.nl/vaujours-castle'],['Ancient History Sites: Château de Vaujours','https://www.ancient-history-sites.com/sites/chateau-de-vaujours']]
})
