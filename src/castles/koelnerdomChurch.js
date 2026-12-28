import {F} from './timber.js'
import {gothic} from './gothic.js'
import {ASHLAR,BRICK,DARK,GLASS,PLAIN,TILES,WOOD} from './kit.js'

// Cologne Cathedral. Drawn along its own axis: u to the choir, v to the south, metres from the crossing; y 0 is the square before the west front,
// 55 m above the sea. Places of walls, piers and buttresses from OpenStreetMap, heights and openings from the measured elevations of the finished church
// (Meyers Konversations-Lexikon, 1888) and of the unfinished one (Boisserée, 1823), checked with photographs.
export const LEAD='#b9bfc4',IRON='#6f767c',GOLD='#d8b04a',turn=-1.654
const A=Math.cos(turn/57.29578),B=Math.sin(turn/57.29578)
export const D=(u,v)=>[.207+u*A-v*B,-1.512+u*B+v*A]
// Edges of the bays. HI: wall of the high vessel, LOW: of the aisles, X: of the aisles of the transept, END: its fronts, C: middle of the apse.
const NAVE=[-53.4,-45.7,-38.2,-30.6,-23.1,-15.3,-7.3],CHOIR=[7.3,15.3,22.7,30.2,37.7],HI=7.3,LOW=23.6,X=15.35,END=38.8,C=41.8,BASE=21.2,TOP=48.9,EAVE=49.3,RIDGE=61.4
const CHOIRS=['#ada496','#c0b8aa'],BODY=['#9f9990','#b3ada3'],TOWERS=['#8f8a83','#a39e96'],DEEP='#77736c'
// Years: the choir alone, the finished body, the finished towers.
const BEFORE=[-1e4,1862],BUILT=[1863,1e4],TALL=[1880,1e4],STUMP=[1437,1879],sides=[1,-1]

/** The church by itself. fine: false leaves out tracery, crockets and small figures, for a whole city around it. */
export function cathedral(k,{fine=true}={}){
  const {tint,block,P,paint,loose,small,item,bare,wall,along,flat,strip,bow,ogive,wheel,orders,fill,light,prism,buds,pinnacle,spike,figure,rail,ledge,gable,shaft,arcade,lead,comb,flyer}=gothic(k,{D,turn,fine,stone:BODY[0],pale:BODY[1],lead:LEAD,seam:'#cdd2d6',ridge:RIDGE,thin:2.1})
  let [STONE,PALE]=BODY
  const colour=inks=>{[STONE,PALE]=inks;tint(...inks)},span=(years,draw)=>k.using({span:years},draw),q=(u,v,y)=>{const [x,z]=D(u,v);return [x,y,z]},mids=l=>l.slice(1).map((b,i)=>[(b+l[i])/2,b-l[i]])
  /** The flower of stone on a tip: a stem with two crosses of leaves. */
  const bloom=(x,y,z,h,ink=PALE)=>k.using({ink,kind:PLAIN,loose:h>7?'roof':true},()=>{
    k.cone(x,z,h*.05,h*.045,y-h*.1,y+h,fine?6:4,bare)
    for(const [t,r] of fine?[[.34,.3],[.72,.22]]:[[.4,.28]])for(const [a,b] of [[1,0],[0,1]]){k.beam([x-a*r*h,y+t*h,z-b*r*h],[x+a*r*h,y+t*h,z+b*r*h],h*.12);if(fine)for(const s of sides)k.cone(x+a*r*h*s,z+b*r*h*s,h*.11,h*.04,y+(t-.06)*h,y+(t+.13)*h,5,bare)}
    k.cone(x,z,h*.09,h*.02,y+h*.9,y+h*1.04,5,bare)
  })
  /** Blind tracery: n tall panels with pointed heads. */
  const lace=(f,a,b,y0,y1,n,o)=>small(PALE,()=>{const e=(b-a)/n;for(let i=0;i<=n;i++)strip(f,[[a+i*e,y0],[a+i*e,y1]],.15,o+.02);for(let i=0;i<n;i++){const c=a+(i+.5)*e;strip(f,[[c-e/2,y1-e*.9],[c,y1-e*.05],[c+e/2,y1-e*.9]],.13,o+.03)}})
  /** A buttress before a wall, in stages [y0, y1, how far out], with panels and small gables. */
  function buttress(f,u,w,stages,{panels=3}={}){
    stages.forEach(([y0,y1,o],i)=>{
      const next=stages[i+1]?.[2]??.2
      paint(STONE,ASHLAR,()=>block(f,u-w/2,u+w/2,y0,y1,o,-.1,y0<0?o+.35:o))
      if(fine||panels)loose(PALE,()=>{block(f,u-w/2-.12,u+w/2+.12,y1-.35,y1,o+.18,-.05);if(o-next>.3)k.quad(P(f,u-w/2,y1,o),P(f,u+w/2,y1,o),P(f,u+w/2,y1+(o-next)*1.1,next),P(f,u-w/2,y1+(o-next)*1.1,next))})
      if(!panels)return
      const rows=Math.max(1,Math.round((y1-Math.max(y0,0))/11)),b0=Math.max(y0,1.6),h=(y1-.5-b0)/rows
      for(let r=0;r<rows;r++){lace(f,u-w/2+.12,u+w/2-.12,b0+r*h,b0+(r+1)*h-.3,panels,o);if(fine&&r%2===(i%2)){gable(f,u,w*.36,b0+(r+1)*h-3.4,b0+(r+1)*h-.6,{o:o+.18,w:.16})}}
      if(fine)for(const s of sides){const g=F(f.at(u+s*w/2,s>0?o:0),f.at(u+s*w/2,s>0?0:o));if(g.long>1.4)lace(g,.15,g.long-.15,b0,y1-.8,Math.max(1,Math.round(g.long/1.7)),0)}
    })
  }
  /** A free pier between the half arches: half its width, foot, shoulder, tip. */
  function pier(u,v,r,y0,y1,tip,ring=true){
    const [x,z]=D(u,v);paint(STONE,ASHLAR,()=>prism(x,z,[[r,y0],[r,y1]],4,{cap:true}));loose(PALE,()=>prism(x,z,[[r,y1-.4],[r+.2,y1-.2],[r+.2,y1],[r*.8,y1+.5]]))
    pinnacle(x,z,r*.62,y1,y1+(tip-y1)*.42,tip);if(ring&&fine)for(const a of sides)for(const b of sides)spike(u+a*r*.82,v+b*r*.82,r*.2,y1-3.5,y1+.6,y1+(tip-y1)*.5)
  }
  /** Two half arches above each other, pierced by quatrefoils, from the wall a to the pier b; l metres free between them. */
  function span2(a,b,l,upper,lower){for(const [t0,t1] of [upper,lower]){
    const at=x=>t0+(t1-t0)*x/l,holes=fine?Array.from({length:5},(_,i)=>{const x=l*(i+.7)/5.4,y=at(x)-.78,r=.46;return [[x-r,y-r*.5],[x,y-r],[x+r,y-r*.5-.1],[x+r,y+r*.35],[x,y+r],[x-r,y+r*.6]]}):[]
    flyer(a,b,[t0,t1],[t0-2.2,t1-5.4],[l,l+.25],t1-5.6,.55,holes);if(fine){const e=Math.hypot(b[0]-a[0],b[1]-a[1]),p=[b[0]-a[0],b[1]-a[1]].map(v=>v/e*l);buds([a[0],t0+.2,a[1]],[a[0]+p[0],t1+.2,a[1]+p[1]],6,.2)}
  }}
  const IN=[[45.4,41.6],[38.4,34.4]],OUT=[[39.6,37],[32.8,30]]
  /** The piers of one bay line of the aisles and their arches. at(d): the place d metres from the axis of the vessel. */
  function props(at,on,{outer=true}={}){
    span2(at(HI),at(15.2),7,...IN);pier(...on(15.2),.88,BASE-1,41.8,49.1);if(!outer)return
    span2(at(16),at(22.7),5.7,...OUT);pier(...on(22.7),1.05,BASE-1,38.6,46.6);if(fine)pier(...on(25.7),.8,BASE-1,33.8,42.5,false)
  }
  /** A wall of the high vessel over bays [middle, width]. */
  function upper(f,bays,{n=4,from=20}={}){
    wall(f,from,TOP,bays.map(([u,w])=>light(f,f.on?f.on(u):u,28.9,w-2.3,16.6,n,{deep:.8})))
    ledge(f,27.9,{h:.6,out:.5});ledge(f,TOP-.8,{h:.8,out:.6});rail(f,TOP,1.35,{o:.55})
    for(const [u,w] of bays){const c=f.on?f.on(u):u,r=w/2-.75;gable(f,c,r,44.2,52.6,{o:.6});if(w>4){bloom(...P(f,c,52.4,.6),1.7);small(PALE,()=>strip(f,bow(c,47.4,.9,0,360,8),.14,.6))}}
  }
  /** The lower wall of an aisle with its windows. */
  function lower(f,bays,{n=4,windows=true,top=BASE}={}){
    wall(f,-1,top,windows?bays.map(([u,w])=>light(f,f.on?f.on(u):u,5.7,w-2.5,13.9,n)):[]);ledge(f,4.7,{h:.35,out:.35});ledge(f,.9,{h:.3,out:.3})
    if(top===BASE){ledge(f,BASE-.9,{h:.9,out:.6});rail(f,BASE,1.3,{o:.5})}
  }
  /** A small roof of lead with a hip over one bay of the aisles, its ridge across the church. */
  const hut=(u0,u1,v0,v1,y=BASE)=>{const m=(u0+u1)/2,s=Math.sign(v0),e=[q(u0,v0,y),q(u1,v0,y),q(u1,v1,y),q(u0,v1,y)],r=[q(m,v0,y+6),q(m,v1-s*3.4,y+6)];s>0?(lead(e[1],e[0],r[0],r[0]),lead(e[2],e[1],r[0],r[1]),lead(e[3],e[2],r[1],r[1]),lead(e[0],e[3],r[1],r[0])):(lead(e[0],e[1],r[0],r[0]),lead(e[1],e[2],r[1],r[0]),lead(e[2],e[3],r[1],r[1]),lead(e[3],e[0],r[0],r[1]))}
  /** Aisles and high wall along one side of the church between the lines E of its bays. */
  function flank(E,s,lines){
    upper(along(E[0],E.at(-1),HI,s),mids(E))
    for(const u of lines){props(v=>D(u,s*v),v=>[u,s*v]);spike(u,s*(HI+.4),.45,44,53,58.4)}
  }
  function aisle(E,s,lines,opts){
    const f=along(E[0],E.at(-1),LOW,s);lower(f,mids(E),opts)
    for(const u of lines){const a=f.on(u);buttress(f,a,2.2,[[-1,5,3.9],[5,12.4,3.75],[12.4,opts?.top??BASE,3.6]],{panels:0});if(!opts?.top)paint(STONE,ASHLAR,()=>block(f,a-.95,a+.95,BASE,30,3.2,-2)),lace(f,a-.85,a+.85,BASE+.4,29.6,2,3.2),gable(f,a,1,29.4,32.2,{o:3.2})}
  }
  const deck=(u0,u1,s)=>flat(s>0?[D(u0,LOW),D(u1,LOW),D(u1,HI),D(u0,HI)]:[D(u0,-HI),D(u1,-HI),D(u1,-LOW),D(u0,-LOW)],BASE-.15,LEAD,PLAIN)

  /* ---- Choir ---- */
  const polar=(r,a)=>D(C+r*Math.cos(a/57.29578),r*Math.sin(a/57.29578)),on=(r,a)=>[C+r*Math.cos(a/57.29578),r*Math.sin(a/57.29578)],T=180/7,JOINTS=Array.from({length:8},(_,i)=>90-i*T)
  colour(CHOIRS)
  item(['Choir','Chor'],['Master Gerhard began it in 1248 after the great churches of France, and in 1322 it was consecrated. Seven chapels stand around the apse. The vault inside is 43.35 metres high, and the windows above are almost 18 metres tall.','Meister Gerhard begann ihn 1248 nach dem Vorbild der großen Kirchen Frankreichs, 1322 wurde er geweiht. Sieben Kapellen umgeben die Apsis. Das Gewölbe innen ist 43,35 Meter hoch, und die oberen Fenster messen fast 18 Meter.'],()=>{
    for(const s of sides){
      const E=[...CHOIR,C];flank(E,s,CHOIR.slice(2));aisle(E.slice(1),s,CHOIR.slice(2));deck(X,C,s);for(let i=1;i<E.length-1;i++)hut(E[i]+.4,E[i+1]-.4,s*8.2,s*22.4)
    }
    flat([D(C,LOW-2),...JOINTS.map(a=>polar(21.4,a)),D(C,2-LOW)],BASE-.15,LEAD,PLAIN)
    JOINTS.forEach((a,i)=>{
      props(d=>polar(d,a),d=>on(d,a));spike(...on(HI+.6,a),.45,44,53,58.4)
      const g=F(polar(23,a+2.2),polar(23,a-2.2)),c=g.long/2;buttress(g,c,1.9,[[-1,5,3.3],[5,12.4,3.1],[12.4,BASE,2.9]],{panels:0});paint(STONE,ASHLAR,()=>block(g,c-.95,c+.95,-1,30,1.4,-2.2));if(!i)return
      const b=JOINTS[i-1],m=(a+b)/2,h=F(polar(HI/Math.cos(T/114.6),b),polar(HI/Math.cos(T/114.6),a)),r=[b,m+6.2,m-6.2,a],R=[21.3,23.4,23.4,21.3]
      upper(h,[[h.long/2,4.4]],{n:2})
      for(let j=0;j<3;j++){const f=F(polar(R[j],r[j]),polar(R[j+1],r[j+1]));wall(f,-1,BASE,[light(f,f.long/2,5.7,Math.min(2.5,f.long-1),13.4,2)]);ledge(f,4.7,{h:.35,out:.35});ledge(f,BASE-.9,{h:.9,out:.6});rail(f,BASE,1.3,{o:.5})}
      for(const e of [6.2,-6.2]){const f=F(polar(23.5,m+e+1.1),polar(23.5,m+e-1.1));paint(STONE,ASHLAR,()=>{for(const [y0,y1,o] of [[-1,5,1.6],[5,12.4,1.45],[12.4,BASE,1.3]])block(f,0,f.long,y0,y1,o,-.4)});if(fine)pinnacle(...polar(24.2,m+e),.36,BASE,23.6,27)}
      const tip=polar(18.4,m),base=[b-1,m+6,m-6,a+1].map((t,j)=>polar(R[j]-.7,t)).concat([polar(12,a+3),polar(12,b-3)]);base.forEach((p,j)=>{const n=base[(j+1)%6];lead([p[0],BASE,p[1]],[n[0],BASE,n[1]],[tip[0],27.4,tip[1]],[tip[0],27.4,tip[1]],9)});loose(LEAD,()=>k.cone(...tip,.1,.02,27.2,29,4,bare))
    })
  })
  /** The roof over the choir. gable: it ends upright above the closing wall. */
  const apse=()=>{const e=JOINTS.map(a=>polar(HI+.15,a));for(let i=1;i<8;i++)lead([e[i-1][0],EAVE,e[i-1][1]],[e[i][0],EAVE,e[i][1]],q(C,0,RIDGE),q(C,0,RIDGE),1.1);const [x,z]=D(C,0);loose(IRON,()=>{k.cone(x,z,.4,.1,RIDGE,RIDGE+1.4,8);k.beam([x,RIDGE,z],[x,68.6,z],.2);k.beam([x-B*1.3,67,z+A*1.3],[x+B*1.3,67,z-A*1.3],.18)})}
  const slopes=(u0,u1,r0,r1)=>{lead(q(u0,HI,EAVE),q(u1,HI,EAVE),q(r1,0,RIDGE),q(r0,0,RIDGE));lead(q(u1,-HI,EAVE),q(u0,-HI,EAVE),q(r0,0,RIDGE),q(r1,0,RIDGE));comb(D(r0,0),D(r1,0))}
  span(BEFORE,()=>{
    item(['Closing wall of the choir','Abschlusswand des Chors'],['For more than five hundred years a wall closed the choir to the west, so that Mass could be said while the rest was missing. It came down when the nave was finished in 1863.','Mehr als fünfhundert Jahre schloss eine Wand den Chor nach Westen ab, damit darin Messe gefeiert werden konnte, während der Rest fehlte. Sie fiel, als 1863 das Langhaus fertig war.'],()=>{
      const f=F(D(HI,-HI-.6),D(HI,HI+.6)),c=f.long/2;wall(f,-1,0,[2.5,c,f.long-2.5].map((u,i)=>light(f,u,27,i===1?3.4:2.4,i===1?15:11,2,{rose:false})),{ring:[[0,-1],[f.long,-1],[f.long,EAVE],[c,RIDGE+.4],[0,EAVE]]});paint(STONE,ASHLAR,()=>k.polygon([P(f,f.long,20,-.8),P(f,0,20,-.8),P(f,0,EAVE,-.8),P(f,c,RIDGE,-.8),P(f,f.long,EAVE,-.8)]));for(const y of [14,24,42])ledge(f,y,{h:.4,out:.2})
      for(const s of sides){const g=s>0?F(D(X,HI),D(X,LOW)):F(D(X,-LOW),D(X,-HI));wall(g,-1,BASE);ledge(g,BASE-.5);const w=s>0?F(D(HI,HI),D(X,HI)):F(D(X,-HI),D(HI,-HI));wall(w,-1,20.2)}
    })
    item(['Medieval roof and ridge turret','Mittelalterliches Dach mit Dachreiter'],['A steep roof of timber and lead with a slender turret for a bell. The turret follows a view of 1809 and is estimated in detail.','Ein steiles Dach aus Holz und Blei mit einem schlanken Türmchen für eine Glocke. Das Türmchen folgt einer Ansicht von 1809 und ist im Einzelnen geschätzt.'],()=>{
      slopes(HI,C,HI,C);apse();const [x,z]=D(13,0);paint(LEAD,PLAIN,()=>prism(x,z,[[1.7,55],[1.5,64.4],[1.8,64.5],[1.8,64.9],[1.2,64.9]],8,{cap:true}));loose(IRON,()=>{const p=prism(x,z,[],8);for(let i=0;i<8;i++){k.beam(p(i,1.45,64.8),p(i,1.45,69.4),.26);const a=p(i,1.7,69.2);if(fine)pinnacle(a[0],a[2],.13,68.6,70,72.4,{ink:IRON})}});paint(LEAD,PLAIN,()=>{prism(x,z,[[.6,64.8],[.6,69.4]],8);prism(x,z,[[1.6,69.2],[1.8,69.3],[1.8,69.7],[1.3,70],[.06,83]],8)});loose(GOLD,()=>k.cone(x,z,.3,.1,82.8,83.4,8));loose(IRON,()=>k.beam([x,83,z],[x,85.4,z],.14))
    })
  })

  /* ---- Nave ---- */
  colour(BODY)
  const NORTH=NAVE.slice(0,-1)
  span(BUILT,()=>item(['Nave','Langhaus'],['The aisles had been begun in the Middle Ages. After the king laid a second foundation stone in 1842, the master builders Zwirner and Voigtel raised the nave to the old plan; it was finished in 1863. Inside it is about 120 metres long together with the choir.','Die Seitenschiffe waren schon im Mittelalter begonnen. Nach dem zweiten Grundstein des Königs von 1842 führten die Dombaumeister Zwirner und Voigtel das Langhaus nach dem alten Plan auf; 1863 war es fertig. Mit dem Chor zusammen misst es innen etwa 120 Meter.'],()=>{for(const s of sides){
    flank(NAVE,s,NAVE.slice(1,-2));aisle(NORTH,s,NAVE.slice(1,-2));deck(-53.4,-X,s);for(let i=0;i<NORTH.length-1;i++)hut(NORTH[i]+.4,NORTH[i+1]-.4,s*8.2,s*22.4)
  }}))
  span(BEFORE.with(0,1509),()=>item(['Unfinished nave','Unvollendetes Langhaus'],['The aisles stood only up to their vaults, the south side without its windows. A low roof covered them, and people went to church below it for centuries. Its form here is estimated.','Die Seitenschiffe standen nur bis zu den Gewölben, die Südseite ohne ihre Fenster. Ein niedriges Dach deckte sie, und darunter ging man jahrhundertelang in die Kirche. Seine Form ist hier geschätzt.'],()=>{
    aisle(NORTH,-1,NAVE.slice(1,-2),{top:19.6});aisle(NORTH,1,NAVE.slice(1,-2),{top:13.4,windows:false})
    const roof=(v0,y0,v1,y1,vr,yr)=>k.using({ink:'#7b726c',kind:TILES,loose:'roof'},()=>{k.quad(q(-53.4,v1,y1),q(-HI,v1,y1),q(-HI,vr,yr),q(-53.4,vr,yr));k.quad(q(-HI,v0,y0),q(-53.4,v0,y0),q(-53.4,vr,yr),q(-HI,vr,yr))})
    roof(-LOW,19.7,-HI,16.4,-15.5,22.4);roof(-HI,16.4,HI,16.4,0,24);roof(HI,16.4,LOW,13.5,14.6,20.4)
    for(const u of [-53.4,-HI]){const f=u<-10?F(D(u,-LOW),D(u,LOW)):F(D(u,LOW),D(u,-LOW)),l=u<-10?[[-LOW,-1],[LOW,-1],[LOW,13.4],[14.6,20.3],[HI,16.4],[0,23.9],[-HI,16.4],[-15.5,22.3],[-LOW,19.6]].map(([v,y])=>[v+LOW,y]):[[-LOW,-1],[LOW,-1],[LOW,19.6],[15.5,22.3],[HI,16.4],[0,23.9],[-HI,16.4],[-14.6,20.3],[-LOW,13.4]].map(([v,y])=>[v+LOW,y]);wall(f,0,0,[],{ring:l})}
  }))

  /* ---- Transept ---- */
  /** A portal: steps of its arch with statues, relief, doors and a gable above. */
  function portal(f,c,w,h,n,tip,{doors=2,ink='#5d4634'}={}){
    const step=.45,dw=.42,spring=h-w*.78,rings=Array.from({length:n+1},(_,i)=>ogive(w-2*dw*i,spring,h-dh(i))),o=-n*step,iw=w-2*dw*n,last=rings.at(-1),hole=orders(f,c,0,rings,step),door=spring-.4
    function dh(i){return i*.5}
    fill(f,c,0,last,o+.01,PALE);loose(ink,()=>{for(let i=0;i<doors;i++){const e=iw/doors,m=c-iw/2+(i+.5)*e;block(f,m-e*.42,m+e*.42,0,door,o+.12,o)}},WOOD);loose(PALE,()=>{block(f,c-iw/2,c+iw/2,door,door+.35,o+.3,o);if(doors>1)block(f,c-.25,c+.25,0,door,o+.45,o)})
    if(doors>1)figure(...f.at(c,o+.6).toSpliced(1,0,1.5),2.4,{turn:f.turn})
    for(let i=0;i<n-1;i++)for(const s of sides)figure(...f.at(c+s*(w/2-dw*(i+.6)),-(i+.55)*step).toSpliced(1,0,2),2.5,{turn:f.turn})
    small(DEEP,()=>{for(let i=0;i<4;i++){const y=door+.5+i*(h-door-n*.5)*.2,r=iw*.42*(1-i*.23);for(let g=-r;g<=r;g+=.5)k.cone(...f.at(c+g,o+.14),.17,.07,y,y+(h-door)*.15,4,bare)};for(let i=0;i<n;i++)for(let j=1;j<11;j++)for(const s of sides){const a=w/2-dw*(i+.5),t=j/11*Math.PI/3;k.cone(...f.at(c+s*(-a+2*a*Math.cos(t)),-(i+.75)*step),.15,.06,spring+(h-dh(i+.5)-spring)*Math.sin(t)/.866-.25,spring+(h-dh(i+.5)-spring)*Math.sin(t)/.866+.3,4,bare)}})
    gable(f,c,w*.55,h-w*.32,tip,{o:.75,w:.4});bloom(...P(f,c,tip,.75),(tip-h)*.28)
    small(PALE,()=>{const y=h-w*.32,g=tip-y;for(const [t,r] of [[.42,.17],[.62,.1],[.76,.06]])strip(f,bow(c,y+g*t,w*r,0,360,8),.14,.7);for(let i=-3;i<=3;i++)strip(f,[[c+i*w*.13,h+.4],[c+i*w*.13,tip-Math.abs(i)*w*.13*g/(w*.55)-.6]],.1,.6)})
    for(const s of sides)pinnacle(...f.at(c+s*w*.6,.6),.32,-1,h*.72,h+2.4)
    return hole
  }
  function arm(s){
    const f=along(-16.7,16.7,END,s),c=16.7,ops=[portal(f,c,8.6,15.4,5,26),...sides.map(e=>portal(f,c+e*11.2,5,11.4,3,19,{doors:1}))]
    wall(f,-1,BASE,ops);for(const e of sides){lace(f,c+e*11.2-2.5,c+e*11.2+2.5,13,20,5,.02);lace(f,c+Math.min(e*4.6,e*5.6),c+Math.max(e*4.6,e*5.6),1.6,20,1,.02)}ledge(f,BASE-.9,{h:.9,out:.7});rail(f,BASE,1.35,{o:.6})
    // The great window over a row of glass, and the gable.
    const g=along(-HI,HI,END-.6,s),m=HI,win=[ogive(9.8,8.8,17.4),ogive(9.1,8.8,16.9),ogive(8.4,8.8,16.4)]
    wall(g,20,TOP,[orders(g,m,28.9,win,.35)]);light(g,m,28.9,8.4,16.4,6,{deep:1.1,rim:false});fill(g,m,28.9,win.at(-1),-1.2,'#363e45',GLASS);small(PALE,()=>{strip(g,bow(m,41,2.2,0,360,16),.2,-.9);for(let i=0;i<8;i++){const t=i*Math.PI/4;strip(g,[[m,41],[m+2.2*Math.cos(t),41+2.2*Math.sin(t)]],.12,-.9)}})
    loose('#3b4349',()=>k.quad(P(g,m-4.4,22.8,.03),P(g,m+4.4,22.8,.03),P(g,m+4.4,27.2,.03),P(g,m-4.4,27.2,.03)),GLASS);arcade(g,m-4.4,m+4.4,8,22.6,25.8,27.4,{o:.3,r:.09,rose:false});ledge(g,27.9,{h:.6,out:.5});rail(g,28.5,1.2,{o:.45});ledge(g,TOP-.8,{h:.8,out:.6})
    gable(g,m,5.6,42.8,56.6,{o:.8,w:.4});bloom(...P(g,m,56.4,.8),2.6);small(PALE,()=>{for(const [y,r] of [[48.6,1.5],[51.6,.8]]){strip(g,bow(m,y,r,0,360,10),.16,.75);for(let i=0;i<6;i++){const t=i*Math.PI/3;strip(g,[[m,y],[m+r*Math.cos(t),y+r*Math.sin(t)]],.1,.75)}}})
    wall(g,0,0,[],{ring:[[.2,TOP],[2*m-.2,TOP],[m,65.6]]});paint(STONE,ASHLAR,()=>k.polygon([P(g,2*m-.2,TOP,-.9),P(g,.2,TOP,-.9),P(g,m,65.6,-.9)]));loose(PALE,()=>{for(const e of sides){k.beam(P(g,m+e*7.2,TOP,-.4),P(g,m,66,-.4),1.1,.45);buds(P(g,m+e*7.1,TOP+.5,-.1),P(g,m,66.2,-.1),10,.3)}});small(PALE,()=>{for(let i=-5;i<=5;i++)strip(g,[[m+i*1.15,TOP+.4],[m+i*1.15,TOP+16.4-Math.abs(i)*2.6]],.14,.04)});bloom(...P(g,m,65.8,-.4),4);rail(g,TOP,1.35,{o:.55})
    // Four great buttresses, the inner two under turrets.
    for(const e of sides){
      buttress(f,c+e*15.2,3.1,[[-1,BASE,4.5],[BASE,33,3.4],[33,39,2.6]],{panels:3});buttress(f,c+e*7.4,3.1,[[-1,BASE,4.6],[BASE,36,3],[36,TOP,1.9]],{panels:3})
      const [x,z]=f.at(c+e*7.4,.2);paint(STONE,ASHLAR,()=>prism(x,z,[[1.5,TOP-1],[1.35,54]],8,{cap:true}));pinnacle(x,z,1.05,54,56.4,64.6,{n:8});if(fine)for(let i=0;i<8;i++){const t=i*Math.PI/4+.4;pinnacle(x+Math.cos(t)*1.4,z+Math.sin(t)*1.4,.2,50,55,58.4)}
      const [a,b]=f.at(c+e*15.2,1.4);pinnacle(a,b,.95,39,43,50.4);if(fine)for(const p of sides)for(const r of sides)pinnacle(a+p*1.15,b+r*1.15,.24,37,40.6,44)
      // Open gallery before the aisle.
      arcade(f,Math.min(c+e*9,c+e*13.6),Math.max(c+e*9,c+e*13.6),4,BASE+1.3,25.4,27.6,{o:-.3,r:.1,rose:false});loose(PALE,()=>block(f,Math.min(c+e*9,c+e*13.6),Math.max(c+e*9,c+e*13.6),27.6,28.4,0,-.7));rail(f,28.4,1.1,{a:Math.min(c+e*9,c+e*13.6),b:Math.max(c+e*9,c+e*13.6),o:0})
      // East and west side of the arm.
      const V=[HI,15.2,22.7,30.2,END-.6],h=e*s>0?F(D(e*HI,s*(END-.6)),D(e*HI,s*HI)):F(D(e*HI,s*HI),D(e*HI,s*(END-.6))),w=e*s>0?F(D(e*X,s*END),D(e*X,s*LOW)):F(D(e*X,s*LOW),D(e*X,s*END)),far=e*s>0
      upper(h,mids(V).map(([v,l])=>[far?END-.6-v:v-HI,l]));const lo=v=>far?END-v:v-LOW;lower(w,[[lo(26.3),4.9],[lo(34.4),7.2]]);buttress(w,lo(30),2.8,[[-1,12,4.3],[12,BASE,4]],{panels:0})
      flat([D(Math.min(e*HI,e*X),s*LOW),D(Math.max(e*HI,e*X),s*LOW),D(Math.max(e*HI,e*X),s*END),D(Math.min(e*HI,e*X),s*END)].sort(()=>0)[s>0?'slice':'reverse'](),BASE-.1,LEAD,PLAIN)
      for(const v of V.slice(1,-1)){spike(e*(HI+.4),s*v,.45,44,53,58.4);span2(D(e*HI,s*v),D(e*20,s*v),v>25?8.6:6.9,...IN)}pier(e*17.2,s*30.2,1.25,BASE-1,39.6,48);pier(e*X,s*15.2,.95,BASE-1,42,49.6);pier(e*X,s*22.7,1.1,BASE-1,40,48)
    }
  }
  span(BUILT,()=>{
    item(['South transept','Südquerhaus'],['The south front was built from 1842 to 1855 under Ernst Friedrich Zwirner. Three portals, a great window and a gable between turrets repeat the order of the west front.','Die Südfassade entstand von 1842 bis 1855 unter Ernst Friedrich Zwirner. Drei Portale, ein großes Fenster und ein Giebel zwischen Türmchen wiederholen die Ordnung der Westfassade.'],()=>arm(1))
    item(['North transept','Nordquerhaus'],['The twin of the south front, towards the railway station. Its arm lost its roof in the Second World War, and vaults fell.','Das Gegenstück zur Südfassade, dem Bahnhof zugewandt. Dieser Arm verlor im Zweiten Weltkrieg sein Dach, und Gewölbe stürzten ein.'],()=>arm(-1))
  })

  /* ---- Roofs of the finished church ---- */
  const armRoof=s=>{const a=q(-HI,s*(END-1.4),EAVE),b=q(-HI,s*HI,EAVE),d=q(0,s*(END-1.4),RIDGE),o=q(0,0,RIDGE),a1=q(HI,s*(END-1.4),EAVE),b1=q(HI,s*HI,EAVE);s>0?(lead(b,a,d,o),lead(a1,b1,o,d)):(lead(a,b,o,d),lead(b1,a1,d,o));comb(D(0,s*(END-1.4)),D(0,s*4))}
  const ROOF=[['Roof of iron and lead','Dach aus Eisen und Blei'],['The frame is of iron, not of wood, one of the first large ones in Europe, and went up in 1860. That is why the roof did not burn in the war. More than 12,000 square metres of lead lie on it, about 600 tonnes.','Der Dachstuhl ist aus Eisen, nicht aus Holz, einer der ersten großen in Europa, und wurde 1860 aufgestellt. Darum brannte das Dach im Krieg nicht ab. Mehr als 12.000 Quadratmeter Blei liegen darauf, etwa 600 Tonnen.']]
  span(BUILT,()=>item(...ROOF,()=>{slopes(HI,C,0,C);apse();slopes(-53.6,-HI,-53.6,0);armRoof(1)}));span(TALL,()=>item(...ROOF,()=>slopes(-74.2,-53.6,-74.2,-53.6)))
  for(const y of [[1863,1942],[1949,1e4]])span(y,()=>item(...ROOF,()=>armRoof(-1)))
  if(fine)span([1943,1948],()=>item(['Roof frame laid bare','Freigelegter Dachstuhl'],['Bombs tore the roof from the north transept and broke vaults. The iron frame stayed. How much of the lead was missing is not known here in detail; the bare ribs stand for it.','Bomben rissen dem nördlichen Querhaus das Dach ab und durchschlugen Gewölbe. Das Eisengerüst blieb. Wie viel Blei im Einzelnen fehlte, ist hier nicht belegt; die nackten Rippen stehen dafür.'],()=>{
    loose('#54504b',()=>{for(let v=8;v<END-1;v+=2.45){for(const e of sides){k.beam(q(e*HI,-v,EAVE),q(0,-v,RIDGE),.22);k.beam(q(e*HI*.5,-v,EAVE+6),q(0,-v,EAVE+2),.12)}k.beam(q(-HI*.55,-v,55),q(HI*.55,-v,55),.14)}k.beam(q(0,-HI,RIDGE),q(0,1.4-END,RIDGE),.24);for(const e of sides)for(const t of [.33,.66])k.beam(q(e*HI*(1-t),-HI,EAVE+12.1*t),q(e*HI*(1-t),1.4-END,EAVE+12.1*t),.14)})
    flat([D(-HI,-HI),D(HI,-HI),D(HI,-END+1),D(-HI,-END+1)],46.6,'#8d8474');for(const [v,r] of [[-14,2.6],[-26,3.4]])flat(bow(0,v,r,0,330,11).map(([a,b])=>D(a,b)).reverse(),46.7,'#1d1a17',DARK)
  }))
  span(BUILT,()=>item(['Crossing tower','Vierungsturm'],['Iron under lead, 109 metres high, set above the crossing in 1860. The Middle Ages had planned a tower of stone here.','Eisen unter Blei, 109 Meter hoch, 1860 über der Vierung aufgestellt. Ein Turm aus Stein war hier im Mittelalter vorgesehen.'],()=>{
    const [x,z]=D(0,0),p=prism(x,z,[],8),ink='#a9afb4';paint(ink,PLAIN,()=>{prism(x,z,[[3.7,52],[3.7,66],[4.1,66.2],[4.1,66.9],[3.4,66.9]],8,{cap:true});prism(x,z,[[1,66.9],[1,75.4]],8);prism(x,z,[[3.5,74.6],[3.9,74.8],[3.9,75.6],[2.7,75.7],[2.5,80],[2.35,82],[.22,104.6]],8)})
    for(let i=0;i<8;i++){
      const a=p(i,3.45,0),b=p(i+1,3.45,0),f=F([b[0],b[2]],[a[0],a[2]]),L=f.long,e=p(i,3.95,0),t=p(i,3.3,0)
      loose(ink,()=>{k.beam([a[0],66.9,a[2]],[a[0],75,a[2]],.4);for(const o of fine?[.05,-.2]:[0])strip(f,[[0,72],[L*.24,73.7],[L/2,74.7],[L*.76,73.7],[L,72]],.32,o);if(fine){k.beam(P(f,L/2,66.9),P(f,L/2,72.4),.14);for(const c of [L*.27,L*.73])strip(f,[[c-L*.2,71.4],[c,72.7],[c+L*.2,71.4]],.14,0)}})
      if(fine){rail(f,66.9,1.1,{o:.35,every:.7,ink});for(const s of sides)loose(ink,()=>k.beam(P(f,L/2+s*L*.44,75.4,.5),P(f,L/2,80.6,.1),.2));bloom(...P(f,L/2,80.4,.1),1,ink)}
      pinnacle(e[0],e[2],.24,70,76.4,81.6,{ink});if(fine)figure(t[0],75.7,t[2],2.4,{ink,turn:F([b[0],b[2]],[a[0],a[2]]).turn+22.5})
      if(fine){loose('#d3d8db',()=>k.beam(p(i,2.36,82),p(i,.24,104.4),.16));buds(p(i,2.4,82),p(i,.3,104),16,.15);loose(IRON,()=>{for(let j=0;j<7;j++){const y=83.4+j*2.6,r=2.22-(j*2.6+1.4)*.094,m=p(i,r,y),n=p(i+1,r,y),h=[(m[0]+n[0])/2,y+.9,(m[2]+n[2])/2];k.beam(m,h,.09);k.beam(n,h,.09)}})}
    }
    bloom(x,104.6,z,3.2,ink);loose(GOLD,()=>{for(let i=0;i<4;i++){const t=i*Math.PI/4;k.beam([x-Math.cos(t)*.7*A,108.4-Math.sin(t)*.7,z-Math.cos(t)*.7*B],[x+Math.cos(t)*.7*A,108.4+Math.sin(t)*.7,z+Math.cos(t)*.7*B],.12)}})
  }))

  /* ---- Towers ---- */
  colour(TOWERS)
  const U=-64.3,V=15.9,H=10.3,storeys={}
  function tower(s){
    const [x,z]=D(U,s*V),box=r=>[[U-r,s*V+r],[U+r,s*V+r],[U+r,s*V-r],[U-r,s*V-r]].map(p=>D(...p)),ring=box(H),fs=ring.map((a,i)=>F(a,ring[(i+1)%4])),outer=s>0?0:2,inner=2-outer,c=H,cap=(r,y)=>flat(box(r),y,LEAD,PLAIN),deep=(w,spring,h)=>[ogive(w+2.2,spring,h+1.1),ogive(w+1.3,spring,h+.65),ogive(w+.4,spring,h+.2),ogive(w,spring,h)]
    /** A tall window that steps inwards, with its gable. */
    const window=(f,u,y,w,h,n,tip,foot,open)=>{const spring=h-w*.86,r=deep(w,spring,h);if(!open)fill(f,u,y,r.at(-1),-1.2,'#363e45',GLASS);light(f,u,y,w,h,n,{deep:1.25,rim:false});small(PALE,()=>{for(let e=y+2;e<y+spring;e+=2.2)strip(f,[[u-w/2,e],[u+w/2,e]],.07,-1.08)});gable(f,u,w/2+1.4,foot,tip,{o:.7,w:.34});bloom(...P(f,u,tip-.1,.7),2.3);small(PALE,()=>{strip(f,bow(u,foot+(tip-foot)*.42,.75,0,360,8),.14,.6);strip(f,[[u-w/2,y-.2],[u-w/2,y-2.6],[u+w/2,y-2.6],[u+w/2,y-.2]],.14,.05)});return orders(f,u,y,r,.4)}
    storeys[s]={
      first(){fs.forEach((f,i)=>{
        const west=i===3,hidden=i===inner||i===1,gate=west?c+s*3.7:null
        if(hidden)return wall(f,-1,BASE)
        wall(f,-1,BASE,[-3.7,3.7].map(e=>c+e===gate?portal(f,gate,5,10.2,3,17.6,{doors:1}):window(f,c+e,5.2,3.5,12.6,3,23.4,16.8)))
        if(gate!==null){small(PALE,()=>{for(const o of [-1.5,0,1.5])strip(f,[[gate+o,17.4],[gate+o,20]],.12,.05)});gable(f,gate,3,17,24.2,{o:.5})}
        for(const [u,o] of [[1.65,3.6],[2*H-1.65,3.6],[c,1.5]]){const w=o>2?3.3:1.5;buttress(f,u,w,[[-1,10.4,o],[10.4,BASE,o-.25]],{panels:o>2?4:2});if(o>2&&fine)for(const e of [-1.3,1.3])for(const y of [10.6])pinnacle(...f.at(u+e,o),.2,y-1,y+2.6,y+5.6)}
        ledge(f,BASE-.9,{h:.9,out:.9});rail(f,BASE,1.35,{o:.8})
      });for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]])if(b*s>0||a<0){const [i,j]=D(U+a*(H+.4),s*V+b*(H+.4));paint(STONE,ASHLAR,()=>prism(i,j,[[1.5,-1],[1.5,BASE]]))}},
      second(){fs.forEach((f,i)=>{
        wall(f,BASE,46.6,i===inner?[]:[-3.7,3.7].map(e=>window(f,c+e,27,3.5,16.3,3,51,43.2)));if(i===inner)return lace(f,1,2*H-1,24,45,12,.02)
        for(const [u,o] of [[1.65,2.7],[2*H-1.65,2.7],[c,1.4]]){const w=o>2?3.3:1.5;buttress(f,u,w,[[BASE,34,o],[34,46.6,o-.3]],{panels:o>2?4:2});if(o>2&&fine)for(const e of [-1.35,0,1.35])pinnacle(...f.at(u+e,o),.2,32,36,40)}
        ledge(f,45.7,{h:.9,out:.8});rail(f,46.6,1.35,{o:.7})
      });for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){const [i,j]=D(U+a*(H+.2),s*V+b*(H+.2));paint(STONE,ASHLAR,()=>prism(i,j,[[1.3,BASE],[1.3,46.6]]))}},
      third(){fs.forEach((f,i)=>{
        wall(f,46.6,72,[window(f,c,52.4,4,14.6,4,75.6,65.8)]);for(const u of [1.65,2*H-1.65]){buttress(f,u,3.3,[[46.6,59.5,1.9],[59.5,72,1.5]],{panels:4});if(fine)for(const e of [-1.35,0,1.35])pinnacle(...f.at(u+e,1.9),.2,56.4,60.6,65)}
        for(const e of [-1,1]){lace(f,c+Math.min(e*3.9,e*6.8),c+Math.max(e*3.9,e*6.8),48.4,70.6,3,.02);buttress(f,c+e*3.7,.9,[[46.6,72,.8]],{panels:1})}pinnacle(...f.at(c,1.2),.75,45,51.6,59.4);small(PALE,()=>k.beam(P(f,c,50,1.2),P(f,c,50.6,0),.3));ledge(f,71.1,{h:.9,out:.8});rail(f,72,1.35,{o:.7})
      });for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){const [i,j]=D(U+a*(H+.1),s*V+b*(H+.1));paint(STONE,ASHLAR,()=>prism(i,j,[[1,46.6],[1,72]]))}},
      octagon(){
        cap(H,72.1);const r=9.5,p=prism(x,z,[],8);for(let i=0;i<8;i++){
          const a=p(i,r,0),b=p(i+1,r,0),f=F([b[0],b[2]],[a[0],a[2]]),m=f.long/2
          wall(f,72,97,[window(f,m,78,3.7,14.6,4,100.4,92.4,true)]);small(PALE,()=>{for(const e of [-1.85,-.93,0,.93,1.85])k.beam(P(f,m+e,78,-1.3),P(f,m+e,89.6,-1.3),.14);strip(f,bow(m,90.2,.95,0,360,8),.16,-1.25)});if(fine)fill(f,m,78,ogive(3.7,11.4,14.6),-3.4,'#3f3a33',DARK)
          ledge(f,96.2,{h:.8,out:.6});rail(f,97,1.4,{o:.5});loose(PALE,()=>k.beam([a[0],72,a[2]],[a[0],97,a[2]],.7))
          const e=p(i,r+.5,0);pinnacle(e[0],e[2],.75,92,102.4,111);if(fine)for(const t of [-1,1]){const g=t<0?F([b[0],b[2]],[a[0],a[2]]).at(m*2-1.1,.6):F([a[0],a[2]],[b[0],b[2]]).at(1.1,-.6);pinnacle(g[0],g[1],.24,94,99,104)}
        }
        // Groups of free turrets over the four corners.
        for(const a of [-1,1])for(const b of [-1,1]){const [i,j]=D(U+a*8.9,s*V+b*8.9);paint(STONE,ASHLAR,()=>prism(i,j,[[2.1,72],[2,81.6]],4,{cap:true}));pinnacle(i,j,1.15,81.6,86,95);for(const e of [-1,1])for(const g of [-1,1])pinnacle(...D(U+a*8.9+e*1.8,s*V+b*8.9+g*1.8),.5,74,82.4,91);if(fine)for(let n=0;n<4;n++){const h=F(D(U+a*8.9+[-2,2,2,-2][n],s*V+b*8.9+[2,2,-2,-2][n]),D(U+a*8.9+[2,2,-2,-2][n],s*V+b*8.9+[2,-2,-2,2][n]));lace(h,.1,3.9,73,81.2,4,.1)}}
      },
      spire(){
        const y0=97,y1=149.6,R=y=>.75+6.55*(y1-y)/(y1-y0),p=prism(x,z,[],8),levels=[97,101.4,105.6,109.6,113.4,117,120.4,123.6,126.6,129.6]
        if(fine)cap(6.6,97.2);else paint(DEEP,PLAIN,()=>prism(x,z,[[6.4,97],[.6,y1]],8))
        // 'roof' keeps the open spire in the small picture for the map.
        k.using({ink:PALE,kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<8;i++){
          k.beam(p(i,R(y0),y0),p(i,R(y1),y1),fine?.62:.5);buds(p(i,R(y0)+.35,y0+1),p(i,R(y1)+.3,y1-1),25,.42);if(!fine){for(const y of [104,111,118,126]){const r=R(y)+.05;k.beam(p(i,r,y),p(i+1,r,y),.4)}continue}
          levels.forEach((y,j)=>{const r=R(y),next=levels[j+1],a=p(i,r,y),b=p(i+1,r,y);k.beam(a,b,.42);if(!next)return
            // One field: a flower of four leaves in a ring.
            const t=R(next),c=p(i,t,next),d=p(i+1,t,next),g=(u,v)=>a.map((_,e)=>(a[e]*(1-u)+b[e]*u)*(1-v)+(c[e]*(1-u)+d[e]*u)*v),n=8,h=o=>Array.from({length:n},(_,w)=>g(.5+o*Math.cos(w*Math.PI/4),.5+o*Math.sin(w*Math.PI/4))),ring=h(.42);for(let w=0;w<n;w++)k.beam(ring[w],ring[(w+1)%n],.2);for(let w=0;w<4;w++)k.beam(g(.5,.5),ring[w*2],.17)})
          const m=y=>{const a=p(i,R(y),y),b=p(i+1,R(y),y);return a.map((v,e)=>(v+b[e])/2)};k.beam(m(129.6),m(143),.2);for(const y of [133,136.4,139.8,143])k.beam(p(i,R(y),y),p(i+1,R(y),y),.24)
        }
        prism(x,z,[[.7,148.6],[1.25,149.2],[1.25,149.8],[.5,150]],8,{cap:true})});bloom(x,149.9,z,7.3)
      }
    }
    return storeys[s]
  }
  const S=['South tower','Südturm'],N=['North tower','Nordturm']
  const south=tower(1),north=tower(-1)
  span([1437,1e4],()=>item(S,['Begun in the 14th century. The Middle Ages brought it to not quite 60 metres, then work stopped for three centuries. Today it is 157 metres high. The bell of Saint Peter hangs in it, 24 tonnes in weight and cast in 1923.','Im 14. Jahrhundert begonnen. Das Mittelalter führte ihn knapp 60 Meter hoch, dann ruhte die Arbeit drei Jahrhunderte. Heute ist er 157 Meter hoch. In ihm hängt die Petersglocke, 24 Tonnen schwer und 1923 gegossen.'],()=>{south.first();south.second()}))
  span(BUILT,()=>item(N,['Only its foundations and a few metres of wall were medieval. It was built up in the 19th century, 157 metres high like its twin.','Mittelalterlich waren nur seine Fundamente und wenige Meter Mauer. Er wurde im 19. Jahrhundert aufgeführt, wie sein Zwilling 157 Meter hoch.'],()=>north.first()))
  span(TALL,()=>{
    item(S,['Its upper storeys were built from the old parchment drawing of the front, more than four metres tall, that had come to light again. The last stone of the finial was set on 15 October 1880.','Die oberen Geschosse entstanden nach dem alten Pergamentriss der Fassade, über vier Meter hoch, der wieder aufgetaucht war. Der letzte Stein der Kreuzblume wurde am 15. Oktober 1880 gesetzt.'],()=>{south.third();south.octagon()})
    item(N,['From a square the tower turns into an octagon, and four groups of turrets hide the change.','Aus dem Viereck geht der Turm in ein Achteck über, und vier Gruppen von Türmchen verdecken den Wechsel.'],()=>{north.second();north.third();north.octagon()})
    item(['Spires','Turmhelme'],['Eight ribs with crockets carry each spire, and between them the stone is cut through like lace. The flowers on top are more than seven metres high. For a few years these were the tallest buildings on earth.','Acht Rippen mit Krabben tragen jeden Helm, dazwischen ist der Stein durchbrochen wie Spitze. Die Kreuzblumen messen mehr als sieben Meter. Einige Jahre lang waren die Türme die höchsten Bauwerke der Erde.'],()=>{south.spire();north.spire()})
  })
  // Unfinished towers.
  span(STUMP,()=>item(S,['The stump of the tower. Its masonry ended in steps, open to the rain.','Der Stumpf des Turms. Sein Mauerwerk endete in Stufen, offen für den Regen.'],()=>{
    const b=(a,d,r,l,y)=>{const e=[[-r,l],[r,l],[r,-l],[-r,-l]].map(([i,j])=>D(U+a+i,V+d+j));paint(STONE,ASHLAR,()=>k.solid(e,46.4,y));loose(PALE,()=>e.forEach((p,i)=>{const f=F(p,e[(i+1)%4]);lace(f,.2,f.long-.2,47.6,y-.4,Math.max(2,Math.round(f.long/1.2)),.02)}))}
    for(const [a,d,y] of [[-10,10,57.6],[-10,-9.6,55.2],[10,10,53.4],[9.8,-9.6,51.4]])b(a,d,2.1,2.1,y);for(const [a,d,r,l,y] of [[-9.6,0,.9,8,50.6],[0,9.6,8,.9,52.2],[9.6,0,.9,8,49],[0,-9.6,8,.9,49.4],[-10,3.7,1,1.2,54],[3.7,10,1.2,1,54.6],[-3.7,10,1.2,1,55.4]])b(a,d,r,l,y);loose('#7d6f5c',()=>k.lid([[-9,9],[9,9],[9,-9],[-9,-9]].map(([i,j])=>D(U+i,V+j)),47.2),WOOD)
  }))
  span([1437,1868],()=>item(['Crane','Domkran'],['A crane of oak with a tread wheel lifted the stones. When work stopped, it stayed on the tower and became the landmark of the city for more than three hundred years.','Ein Kran aus Eichenholz mit einem Laufrad hob die Steine. Als die Arbeit ruhte, blieb er auf dem Turm stehen und war mehr als dreihundert Jahre das Wahrzeichen der Stadt.'],()=>{
    const [x,z]=D(U,V),r=[[-3,2.6],[3,2.6],[3,-2.6],[-3,-2.6]].map(([i,j])=>D(U+i,V+j)),t=[q(U-3,V,61.4),q(U+3,V,61.4)],e=r.map(p=>[p[0],57.4,p[1]]);paint('#7a6248',WOOD,()=>k.solid(r,47,57.4));k.using({ink:'#5e5650',kind:TILES,loose:'roof'},()=>{k.quad(e[0],e[1],t[1],t[0]);k.quad(e[2],e[3],t[0],t[1]);k.polygon([e[1],e[2],t[1]]);k.polygon([e[3],e[0],t[0]])})
    const tip=q(U+15,V+4,73),foot=[q(U-1.5,V-1.1,58),q(U-1.5,V+1.1,58)];loose('#6b543c',()=>{for(const f of foot)k.beam(f,tip,.42);for(let i=1;i<9;i++){const g=foot.map(f=>f.map((v,j)=>v+(tip[j]-v)*i/9));k.beam(...g,.2)}k.beam([x,56,z],[x,65,z],.6);k.beam([x,64.6,z],foot[0].map((v,j)=>v+(tip[j]-v)*.7),.2)},WOOD);loose('#4d4438',()=>{k.beam(tip,[tip[0],54,tip[2]],.1);k.box({x:tip[0],z:tip[2],ux:1,uz:0},1.4,1.1,52.8,54)})
  }))
  span([1509,1862],()=>item(['Foundation of the north tower','Anfang des Nordturms'],['Little more than its foundation and the first courses stood here.','Hier standen kaum mehr als das Fundament und die ersten Steinlagen.'],()=>{const box=(a,b,c,d,y)=>paint(STONE,ASHLAR,()=>k.solid([D(U+a,-V+d),D(U+b,-V+d),D(U+b,-V+c),D(U+a,-V+c)],-1,y));box(6.6,12,-12,-5.6,11);box(6.8,11.4,5,11,8.4);box(-13,-7.4,-12.6,-7,2.4);box(-12.6,-8.6,5.6,10,3.2);box(-2,2,-12,-9,1.6)}))
  span([1943,2004],()=>item(['Brick seal','Domplombe'],['A bomb tore a hole ten metres high into this pier on 3 November 1943 and put the whole tower in danger. Masons closed it within weeks with about 27,500 bricks. The patch remained as a memorial until new sandstone covered it by August 2005.','Eine Bombe riss am 3. November 1943 ein zehn Meter hohes Loch in diesen Pfeiler und gefährdete den ganzen Turm. Maurer schlossen es in den Wochen danach mit etwa 27.500 Ziegeln. Die Plombe blieb als Mahnmal, bis neuer Sandstein sie im August 2005 ganz verdeckte.'],()=>{
    const f=F(D(U-H,-V-H),D(U-H,-V+H)),g=F(D(U+H,-V-H),D(U-H,-V-H));k.using({ink:'#96756a',kind:BRICK,loose:true},()=>{for(const [h,a,b,o] of [[f,-.05,3.4,4.1],[g,2*H-3.4,2*H+.05,4.1]])k.polygon([[a,1.8],[b,1.4],[b,8.8],[b-.8,8.8],[b-.8,9.7],[a+1.2,9.7],[a+1.2,10.4],[a,10.4]].map(([u,y])=>P(h,u,y,o)))})
    k.using({ink:'#96756a',kind:BRICK,loose:true},()=>k.solid([D(U-H-4,-V-H+.1),D(U-H-.2,-V-H+.1),D(U-H-.2,-V-H-4),D(U-H-2.6,-V-H-4),D(U-H-4,-V-H-2.4)],1.4,9.6))
  }))

  /* ---- Middle of the west front ---- */
  const W=F(D(U-H,-6),D(U-H,6)),w=6
  span(BUILT,()=>item(['Main portal','Hauptportal'],['The portal of Mary between the towers, 9.30 metres wide. Its many figures are of the 19th century; medieval ones stand only at the portal of Saint Peter in the south tower.','Das Marienportal zwischen den Türmen, 9,30 Meter breit. Seine vielen Figuren stammen aus dem 19. Jahrhundert; mittelalterliche gibt es nur am Petersportal im Südturm.'],()=>{wall(W,-1,BASE,[portal(W,w,9.3,14.8,5,24.6)]);for(const e of sides)buttress(W,w+e*5.4,1.6,[[-1,BASE,2]],{panels:2});ledge(W,BASE-.9,{h:.9,out:.8});rail(W,BASE,1.35,{o:.7});flat([D(U-H,6),D(U+H,6),D(U+H,-6),D(U-H,-6)],BASE-.2,LEAD,PLAIN)}))
  span(TALL,()=>item(['West front','Westfassade'],['With its two towers it covers almost 7,000 square metres, the largest church front of its time. It follows a drawing on parchment made about 1280.','Mit ihren beiden Türmen misst sie fast 7.000 Quadratmeter und war die größte Kirchenfassade ihrer Zeit. Sie folgt einem Riss auf Pergament aus der Zeit um 1280.'],()=>{
    const r=[ogive(9,8.4,18.2),ogive(8.1,8.4,17.6),ogive(7.2,8.4,17),ogive(6.3,8.4,16.4)];light(W,w,27,6.3,16.4,6,{deep:1.25,rim:false});fill(W,w,27,r.at(-1),-1.2,'#363e45',GLASS)
    wall(W,0,0,[orders(W,w,27,r,.4)],{ring:[[0,BASE],[12,BASE],[12,47],[w,63.2],[0,47]]});paint(STONE,ASHLAR,()=>k.polygon([P(W,12,47,-1),P(W,0,47,-1),P(W,w,63.2,-1)]))
    for(const e of sides)buttress(W,w+e*5.3,1.5,[[BASE,34,1.6],[34,46.6,1.3]],{panels:2});ledge(W,45.7,{h:.9,out:.8});gable(W,w,4.9,43.4,52.4,{o:.9,w:.4});bloom(...P(W,w,52.2,.9),2.6);small(PALE,()=>{strip(W,bow(w,47,1.2,0,360,10),.16,.85);for(let i=-4;i<=4;i++)strip(W,[[w+i*1.15,47.6],[w+i*1.15,62.4-Math.abs(i)*3.1]],.14,.04)});loose(PALE,()=>{for(const e of sides){k.beam(P(W,w+e*6,47,-.4),P(W,w,63.6,-.4),1.1,.45);buds(P(W,w+e*5.9,47.6,-.1),P(W,w,63.8,-.1),10,.3)}});bloom(...P(W,w,63.4,-.4),3.4)
  }))
}
