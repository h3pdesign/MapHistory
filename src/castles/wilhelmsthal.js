import {pave,surveyed} from './survey.js'
import {ASHLAR,IRON,LEAVES,outline,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'
import {face,facesOf,mason} from './facade.js'
import {palace} from './electors.js'
import {turned} from './roofs.js'

// Drawn by hand after photographs; outlines, roofs, chimneys and ground after the state survey of Hesse. The palace has axes of its own:
// u south along the fronts from their middle, w from the court front towards the garden. Level 0 is 255 m above the sea.
const S=.11702,C=.99313,L=(u,w)=>[1.4023+u*S+w*C,-1.0996+u*C-w*S],own=(x,z)=>[(x-1.4023)*S+(z+1.0996)*C,(x-1.4023)*C-(z+1.0996)*S],at=(u,w,y)=>{const [x,z]=L(u,w);return [x,y,z]}
const box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)],plan=ring=>ring.map(q=>L(...q))
/** A front that looks to the court, the garden, north or south, from a to b, at c on the other axis; of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='court'?face(L(a,c),L(b,c)):d==='garden'?face(L(b,c),L(a,c)):d==='north'?face(L(c,b),L(c,a)):face(L(c,a),L(c,b));f.of=q=>d==='court'||d==='south'?q-a:b-q;return f}
/** A smooth closed line through places. */
const smooth=(ring,n=5)=>ring.flatMap((b,i)=>{const m=ring.length,a=ring[(i+m-1)%m],c=ring[(i+1)%m],d=ring[(i+2)%m];return Array.from({length:n},(_,j)=>{const t=j/n;return [0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t))})})
const POND=smooth([[94.8,-17.1],[96.7,-7.8],[93.6,.6],[79.7,16.2],[70.9,21.5],[59.7,20.4],[50.1,10.2],[45.6,-6.9],[45.7,-22.4],[52.6,-34.1],[61.4,-40.4],[68.9,-39.6]])
const round=(u,w,r,q=r,n=36)=>Array.from({length:n},(_,i)=>L(u+Math.cos(i/n*6.28319)*r,w+Math.sin(i/n*6.28319)*q))
// The great basin before the grotto, the canal and the small basin at its other end.
const BASIN=round(198,184,12.4),CANAL=plan([[161,96],[166.2,96],[196.5,173.5],[191.3,175]]),HEAD=round(163.4,93,5.6,5.6,24),GROTTO=[202.5,194.8]
const PATHS=[[[-28,23],[-45,45],[-52,60],[-53,74],[-49,89],[-38,104]],[[-37,111],[-53,128],[-62,142]],[[27,31],[38,46],[41.5,63],[43,75],[40,88],[33,99]],[[33,19],[51,16],[77,13],[101,13],[116,14],[138,17],[195,22]],[[-29,18],[-46,26],[-61,33]],[[103,13],[95,2],[82,-13],[97,-30],[105,-45]],[[78,-17],[60,-28],[37,-30],[30,-27]],[[40,50],[57,58],[62,62],[71,82],[80,85.5],[101,83],[127,82]]]
const WATERS=[[POND,-1.05],[BASIN,1.45],[CANAL,1.45],[HEAD,1.45]],WALK=round(198,184,14.6),TOWER=[386,34]
const WHITE='#ebe7de',TRIM='#dad5ca',PINK='#d8ae9f',TEAL='#84aaa3',DEEP='#3d8a7e',SHADE='#a5a897',COPPER='#8fb5a8',SLATES='#454a54',UPPER='#5b5954',YELLOW='#ecc76e',GREY='#c3c1bb',ROSE='#ecdad0',STEP='#8d867b'
const EAVE=13,KNEE=16.1,TOP=18.8

function more(k,ground,p,data){
  // Water as measured, with smoother shores than on the map.
  data.around.areas=[...data.around.areas.filter(a=>a[0]!==1),...WATERS.map(([r])=>[1,[r]])]
  pave(data,plan([[-16,-1],[16,-1],[16,-27.5],[27,-28],[32,-24],[34.5,-24],[34.5,24],[29,26],[20,33],[0,35.5],[-22,31.5],[-31,25],[-31,-26],[-16,-27.5]]));pave(data,plan([[-27,-28],[28,-28],[10,-42],[8,-70],[-7,-70],[-9,-42]]))
  pave(data,box(-16.5,16.5,-30,0));for(const line of PATHS)for(let i=1;i<line.length;i++){const f=face(L(...line[i-1]),L(...line[i]));pave(data,[f.at(-.5,1.3),f.at(f.long+.5,1.3),f.at(f.long+.5,-1.3),f.at(-.5,-1.3)])}
  const m=mason(k,{stone:WHITE,trim:TRIM,roof:SLATES}),{block,loose}=m,white=palace(k,m,{trim:TRIM,pale:'#f1eee6',slate:SLATES,iron:COPPER}),gold=palace(k,m,{trim:GREY,pale:'#f1eee6',slate:SLATES,iron:COPPER}),{P}=white
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),plain=(ink,draw)=>loose(ink,PLAIN,draw),plaster=(ink,draw)=>k.using({ink,kind:PLASTER},draw)

  /* ---- What the fronts share ---- */
  /** Two closed leaves of a shutter, also in the small picture on the map, with slats; round ones have a fan of wood above. */
  const shut=(f,u,y,w,h,ink,kind='rect')=>{
    const top=kind==='round'?h-w/2:h;if(kind==='round')k.using({ink,kind:PLAIN},()=>{k.polygon(outline('round',w,h).map(([a,b])=>P(f,u+a,y+b,.03)));for(const a of [.6,1.05,1.57,2.09,2.54])k.beam(P(f,u,y+top,.06),P(f,u+Math.cos(a)*w*.46,y+top+Math.sin(a)*w*.46,.06),.05);block(f,u-w/2,u+w/2,y+top-.06,y+top+.08,.1)})
    k.using({ink,kind:PLAIN},()=>{for(const s of [-1,1]){const a=u+s*.02,b=u+s*(w/2-.02);block(f,Math.min(a,b),Math.max(a,b),y,y+top-.06,.05)}})
    leaves(f,u,y,w,top,ink)
  }
  const dark=ink=>'#'+[1,3,5].map(i=>Math.round(parseInt(ink.slice(i,i+2),16)*.86).toString(16).padStart(2,'0')).join('')
  function leaves(f,u,y,w,h,ink,o=.056){plain(dark(ink),()=>{for(const s of [-1,1])for(let q=y+.14,i=0;q<y+h-.2;q+=.17,i++){if(Math.abs(q-y-h*.5)<.1)continue;const [a,b]=[u+s*.12,u+s*(w/2-.12)].sort((c,d)=>c-d);k.quad(P(f,a,q,o),P(f,b,q,o),P(f,b,q+.08,o),P(f,a,q+.08,o))}})}
  /** Leaves that stand open on both sides of a window. */
  const wings=(f,u,y,w,h,ink)=>{for(const s of [-1,1]){const c=u+s*(w*.75+.12);plain(ink,()=>block(f,c-w/4,c+w/4,y,y+h,.12,.02));plain(dark(ink),()=>{for(let q=y+.14;q<y+h-.2;q+=.17)if(Math.abs(q-y-h*.5)>.1)k.quad(P(f,c-w/4+.08,q,.125),P(f,c+w/4-.08,q,.125),P(f,c+w/4-.08,q+.08,.125),P(f,c-w/4+.08,q+.08,.125))})}}
  /** Pink stucco: a shell under a curved hood, and a garland. */
  const crest=(f,u,y,w,s=1)=>plain(PINK,()=>{const q=(a,b,o=.14)=>P(f,u+a,y+b,o);let last;for(let i=0;i<=6;i++){const a=(i/6-.5)*w,b=(.34-(i/6-.5)**2*1.1)*s;if(last)k.beam(q(...last),q(a,b),.12,.13);last=[a,b]}for(let i=-2;i<=2;i++)k.beam(q(0,-.12,.1),q(i*.15*s,(.24-Math.abs(i)*.05)*s,.18),.12,.09);for(const e of [-1,1])k.beam(q(e*w*.5,.05*s,.12),q(e*(w*.5+.06),-.24*s,.1),.16,.13)})
  const shell=(f,u,y,s=1)=>plain(PINK,()=>{for(let i=-2;i<=2;i++)k.beam(P(f,u,y-.14*s,.1),P(f,u+i*.13*s,y+(.24-Math.abs(i)*.06)*s,.16),.12*s,.09)})
  const garland=(f,u,y,w)=>plain(PINK,()=>{const q=(a,b)=>P(f,u+a,y+b,.12);for(const e of [-1,1]){let last;for(let i=0;i<=4;i++){const t=i/4,a=e*w/2*(1-t),b=.2-Math.sin(t*Math.PI)*.26;if(last)k.beam(q(...last),q(a,b),.13,.15);last=[a,b]}block(f,u+e*w/2-.09,u+e*w/2+.09,y-.24,y+.3,.13)}block(f,u-.12,u+.12,y-.08,y+.32,.17)})
  /** Smooth courses of stone with grooves between. */
  const rustic=(f,u0,u1,y0,y1,ink=TRIM,o=.1,h=.5)=>plain(ink,()=>{const n=Math.max(1,Math.round((y1-y0)/h)),e=(y1-y0)/n;for(let i=0;i<n;i++)block(f,u0,u1,y0+i*e+.05,y0+(i+1)*e,o)})
  const bands=(f,list,ink)=>plain(ink,()=>{for(const [y0,y1,o,e=o] of list)block(f,-e,f.long+e,y0,y1,o)})
  const pipe=(f,u,y0,y1,ink='#5f7f78')=>loose(ink,IRON,()=>{const [x,z]=f.at(u,.16);k.cone(x,z,.075,.075,y0,y1,6)})
  /** Copper railing with scrolls along a front, o metres before it, with ends that turn back to it. */
  const railing=(f,a,b,y,o,back=0)=>{white.scrolls(f,[a,y],[b,y],{h:.95,out:o,every:.95});if(back)for(const u of [a,b]){const g=face(f.at(u,o-back),f.at(u,o));white.scrolls(g,[0,y],[g.long,y],{h:.95,out:0,every:.95})}}
  const posts=(f,list,y,ink=TRIM)=>plain(ink,()=>{for(const u of list){block(f,u-.35,u+.35,y,y+1,.02,-.6);block(f,u-.42,u+.42,y+.94,y+1.08,.08,-.68)}})
  /** A curved dormer on a mansard. */
  const dormer=(f,u,y,back,q=1)=>{white.dormer(f,u,y,back,{w:1.42*q,h:1.72*q,deep:1.9,wide:.92*q,high:1.36*q,rise:.1,ink:'#eeebe2'});plain('#eeebe2',()=>{const w=1.42*q,t=y+1.72*q,o=.12-back;let last;for(let i=0;i<=6;i++){const a=(i/6-.5)*(w+.26),b=.3-(i/6-.5)**2*1.1;if(last)k.beam(P(f,u+last[0],t+last[1],o),P(f,u+a,t+b,o),.3,.13);last=[a,b]}for(const s of [-.23,.23])block(f,u+s*q-.02,u+s*q+.02,y,y+1.36*q,.05-back,-back);for(const s of [.33,.66])block(f,u-.46*q,u+.46*q,y+1.36*q*s-.02,y+1.36*q*s+.02,.05-back,-back)})}
  const stack=(u,w,a,b,y0,y1)=>{plaster('#a9a69e',()=>k.solid(box(u-a/2,u+a/2,w-b/2,w+b/2),y0,y1,{under:false}));plain('#c6c4bd',()=>k.solid(box(u-a/2-.1,u+a/2+.1,w-b/2-.1,w+b/2+.1),y1-.12,y1+.06))}
  /** Mansard over a rectangle [u0,u1,w0,w1]: steep slates from y0 to y1, then a hipped top to its ridge. along: the ridge runs along w. */
  const mansard=([a,b,c,d],y0,y1,y2,inn,hip,along)=>{
    const r=(e,y)=>box(a+e,b-e,c+e,d-e).map(([x,z])=>[x,y,z]),rings=[[-.35,y0],[-.05,y0+.32],[inn*.5,y0+(y1-y0)*.45],[inn,y1]].map(([e,y])=>r(e,y)),e=inn-.16,m=along?(a+b)/2:(c+d)/2
    k.using({ink:SLATES,kind:SLATE},()=>{for(let i=1;i<rings.length;i++)for(let j=0;j<4;j++){const n=(j+1)%4;k.quad(rings[i-1][j],rings[i-1][n],rings[i][n],rings[i][j])}})
    const [q0,q1,q2,q3]=r(e,y1+.08),s=along?at(m,c+e+hip,y2):at(a+e+hip,m,y2),t=along?at(m,d-e-hip,y2):at(b-e-hip,m,y2)
    k.using({ink:UPPER,kind:SLATE},()=>(along?[[q0,q1,s],[q1,q2,t,s],[q2,q3,t],[q3,q0,s,t]]:[[q0,q1,t,s],[q1,q2,t],[q2,q3,s,t],[q3,q0,s]]).forEach(v=>white.up(v)))
    plain('#4b4c50',()=>{const u=r(e,y1);for(let j=0;j<4;j++){k.beam(u[j],u[(j+1)%4],.24,.2);for(let i=1;i<rings.length;i++)k.beam(rings[i-1][j],rings[i][j],.16,.1)}});plain('#85827a',()=>{for(const [g,h] of along?[[q0,s],[q1,s],[q2,t],[q3,t],[s,t]]:[[q0,s],[q3,s],[q1,t],[q2,t],[s,t]])k.beam(g,h,.24,.12)})
  }

  item(['Palace','Corps de Logis'],['The main house for the landgrave’s family and guests. Johann August Nahl the Elder carved the rooms in the finest rococo, and Johann Heinrich Tischbein painted a gallery of beautiful ladies of the court.','Das Haupthaus für die Familie und die Gäste des Landgrafen. Johann August Nahl der Ältere schnitzte die Räume in feinstem Rokoko aus, Johann Heinrich Tischbein malte eine Galerie schöner Damen des Hofes.'],house)
  item(['Terraces','Seitliche Altane'],['One storey only, so that the rooms above can step out onto a copper roof with a railing.','Nur ein Geschoss hoch, sodass die Räume darüber auf ein Kupferdach mit Geländer hinausführen.'],terraces)
  item(['Garden stairs','Gartentreppen'],['Two curved flights lead from the doors beside the hall down to the pond.','Zwei geschwungene Läufe führen von den Türen neben dem Saal hinab zum Teich.'],stairs)
  item(['Side wings','Seitenflügel'],['The two yellow wings held the palace chapel and the kitchen. Low links join them to the main house.','Die beiden gelben Flügel nahmen Schlosskirche und Küche auf. Niedrige Gänge verbinden sie mit dem Haupthaus.'],sides)
  item(['Guard houses','Wachhäuser'],['Two small houses with four columns each, by the Kassel architect Simon Louis du Ry. They close the court of honour towards the avenue.','Zwei kleine Häuser mit je vier Säulen vom Kasseler Baumeister Simon Louis du Ry. Sie schließen den Ehrenhof zur Allee ab.'],guards)
  item(['Grotto','Grotte'],['The grotto ends the long canal. It was planned after a design by Georg Wenzeslaus von Knobelsdorff, the architect of Sanssouci, and lost its rooms later. Gilded children, delivered from the Netherlands, play around the water.','Die Grotte schließt den langen Kanal ab. Sie folgt einem Entwurf von Georg Wenzeslaus von Knobelsdorff, dem Architekten von Sanssouci, und verlor später ihre Innenräume. Rund um das Wasser spielen vergoldete Kinder, die aus den Niederlanden geliefert wurden.'],grotto)
  item(['Watchtower','Wartturm'],['Simon Louis du Ry built this tower in 1799 to look like a medieval ruin, when the garden was turned into a landscape park.','Simon Louis du Ry baute diesen Turm 1799 im Stil des Mittelalters, als der Garten zum Landschaftspark wurde.'],tower)
  waters()

  function house(){
    const f=W('garden',-17.1,17.1,17),c=W('court',-17.1,17.1,0),n=W('north',0,17,-17.1),s=W('south',0,17,17.1),open=[],cellar=(g,u,y=-.25,h=1.55)=>white.win(g,u,y,1.2,h,{e:.12,o:.05,key:false,sill:0,bars:[4,4],cross:0})
    const tall=(g,u,ink)=>{shut(g,u,7.75,1.4,3.05,ink);white.rim(g,u,7.75,1.4,3.05,{kind:'rect',e:.2,o:.1});crest(g,u,11.12,1.75);plain(TRIM,()=>block(g,u-1,u+1,7.55,7.72,.16));garland(g,u,7.18,1.5)}
    const low=(g,u,ink)=>{shut(g,u,2.6,1.4,2.85,ink);white.rim(g,u,2.6,1.4,2.85,{kind:'rect',e:.2,o:.1});shell(g,u,5.74);plain(TRIM,()=>block(g,u-1,u+1,2.42,2.58,.16))}
    const seen=(g,u,y,h,ink)=>{open.push(white.win(g,u,y,1.4,h,{kind:'rect',e:.2,o:.1,key:false,bars:[4,7],cross:.66}));if(ink)wings(g,u,y,1.4,h,ink)}
    // Garden front: four axes on each side of the hall, all shutters closed.
    for(const e of [-1,1]){for(const u of [15.1,12.4,9.2,6.35]){tall(f,f.of(e*u),TEAL);low(f,f.of(e*u),TEAL)}for(const u of [15.1,12.4])open.push(cellar(f,f.of(e*u)))}
    // Court front, some shutters open.
    for(const u of [-13.95,-9.15,-6.2,6.2,9.15,13.95]){const g=u;if(u===6.2||u===-13.95)seen(c,c.of(g),2.6,2.85,u>0&&DEEP);else low(c,c.of(g),u<0?DEEP:SHADE);if(u===6.2){seen(c,c.of(g),7.75,3.05,DEEP);crest(c,c.of(g),11.12,1.75);garland(c,c.of(g),7.18,1.5)}else tall(c,c.of(g),Math.abs(u)>13?'#8d9384':SHADE);open.push(cellar(c,c.of(g),.5,.85))}
    for(const g of [n,s])for(const w of [2.1,5.2,8.4,11.6,14.8])tall(g,g.of(w),TEAL)
    plaster(WHITE,()=>k.solid(box(-17.1,17.1,0,17),-2.4,EAVE,{openings:open,under:false,top:['#55575a',PLAIN]}))
    // Edges with grooves below and flat strips above; the outer axes stand out a little.
    for(const g of [f,c]){for(const e of [-1,1]){const a=g.of(e*17.1),b=g.of(e*10.55),d=Math.sign(b-a),z=(u,w)=>[u,u+d*w].sort((p,q)=>p-q);for(const [u,w] of [[a,.95],[b,-.75]]){rustic(g,...z(u,w),1.7,6.45);plain(TRIM,()=>{block(g,...z(u,w),6.95,12.25,.1);block(g,...z(u+d*.12*Math.sign(w),w*.74),7.3,11.9,.14)})}pipe(g,b+d*.25,-1,12.4)}}
    for(const g of [n,s])for(const u of [.5,16.5])plain(TRIM,()=>block(g,u-.48,u+.48,6.95,12.25,.1))
    for(const g of [f,c,n,s])bands(g,[[1.45,1.68,.16],[6.45,6.62,.12],[6.62,6.92,.24],[12.2,12.36,.1],[12.36,12.62,.2],[12.62,12.86,.42],[12.86,13.04,.55]],TRIM);for(const g of [f,c,n,s])loose('#51625e',PLAIN,()=>block(g,-.5,g.long+.5,13.04,13.2,.6))
    mansard([-17.1,17.1,0,17],13.1,KNEE,TOP,1.1,4.4,false)
    for(const u of [6.45,9.3,12.2,14.75])for(const e of [-1,1])dormer(f,f.of(e*u),13.85,.55)
    for(const u of [6.1,9.1,13.5])for(const e of [-1,1])dormer(c,c.of(e*u),13.85,.55);for(const g of [n,s])for(const w of [4.6,8.5,12.4])dormer(g,g.of(w),13.85,.55)
    for(const u of [-8.5,-4.8,4.8,8.5])stack(u,8.6,1.25,2.7,17.4,20.05)
    hall();porch(c)
  }
  /** The middle of the garden front: two rows of arches, three round windows and a pediment with the arms of Hesse. */
  function hall(){
    const R=5.15,D=20.4,f=W('garden',-R,R,D),c=R,open=[];for(const a of [-2.6,0,2.6]){for(const [y,h] of [[1.7,3.75],[6.98,3.75]]){shut(f,c+a,y,1.55,h,TEAL,'round');white.rim(f,c+a,y,1.55,h,{kind:'round',e:.2,o:.1});crest(f,c+a,y+h+.42,1.8,1.05)}open.push(white.win(f,c+a,-.25,1.2,1.55,{e:.12,o:.05,key:false,sill:0,bars:[4,4],cross:0}))}
    // Doors at the sides open onto the stairs.
    const flank=['north','south'].map((d,i)=>W(d,17,D,i?R:-R));for(const g of flank){for(const [y,h] of [[1.55,3.6],[7.75,3]]){shut(g,1.75,y,1.25,h,TEAL,'round');white.rim(g,1.75,y,1.25,h,{kind:'round',e:.18,o:.1})}crest(g,1.75,11.15,1.5)}
    plaster(WHITE,()=>k.solid(box(-R,R,15,D),-2.4,16,{openings:open,under:false,top:['#55575a',PLAIN]}))
    for(const g of [f,...flank])bands(g,[[1.4,1.58,.12],[12.2,12.36,.1],[12.36,12.62,.2],[12.62,12.86,.42],[12.86,13.1,.52],[13.1,13.35,.12],[15.55,15.72,.12],[15.72,15.9,.3],[15.9,16.12,.46]],TRIM)
    for(const u of [.5,2*R-.5]){rustic(f,u-.5,u+.5,1.6,6.3);plain(TRIM,()=>{block(f,u-.5,u+.5,6.9,12.2,.12);block(f,u-.45,u+.45,13.35,15.55,.1)})}for(const u of [3.9,6.4])plain(TRIM,()=>{block(f,u-.42,u+.42,6.95,12.2,.07);block(f,u-.42,u+.42,1.6,6.2,.07)})
    // Balcony on brackets.
    plain(TRIM,()=>{block(f,-.05,2*R+.05,6.62,6.93,1.25);block(f,.05,2*R-.05,6.45,6.62,1.05);for(const u of [.5,1.3,3.9,6.4,9,9.8]){block(f,u-.16,u+.16,5.85,6.45,.35,-.1,.12);block(f,u-.16,u+.16,6.15,6.45,.85,.2,.35)}});railing(f,.03,2*R-.03,6.93,1.15,1.15)
    for(const a of [-2.6,0,2.6]){const q=(e,r,o)=>P(f,c+a+Math.cos(e)*r*.62,14.45+Math.sin(e)*r*.86,o),n=16;loose('#aeb9bb',PLAIN,()=>k.polygon(Array.from({length:n},(_,i)=>q(i/n*6.2832,1,.03))));plain(PINK,()=>{for(let i=0;i<n;i++){const e=i/n*6.2832,g=e+6.2832/n;k.beam(q(e,1.2,.1),q(g,1.2,.1),.26,.2);const b=q(e+.2,1.22+(i%2)*.16,.22);k.cone(b[0],b[2],.13,.05,b[1]-.1,b[1]+.12,5)}});plain('#f1eee6',()=>{block(f,c+a-.03,c+a+.03,13.65,15.25,.05);block(f,c+a-.56,c+a+.56,14.42,14.48,.05)})}
    // Pediment and the saddle roof behind it.
    plaster('#e6dfd6',()=>k.polygon([P(f,-.1,16.1,.05),P(f,2*R+.1,16.1,.05),P(f,c,18.85,.05)]));plain(TRIM,()=>{for(const s of [-1,1]){k.beam(P(f,c+s*(R+.5),16.2,.2),P(f,c,19,.2),.7,.26);k.beam(P(f,c+s*(R+.2),16.1,.1),P(f,c,18.8,.1),.4,.2)}})
    k.using({ink:UPPER,kind:SLATE},()=>{for(const s of [-1,1])white.up([at(s*(R+.45),D+.55,16.32),at(0,D+.55,19.18),at(0,8.6,19.1),at(s*(R+.45),8.6,16.32)])})
    white.arms(f.part(0,2*R,.02),c,16.2,2.7,{ink:PINK,beasts:false,gold:'#e4d6b4'});plain(PINK,()=>{for(const s of [-1,1])for(let i=0;i<7;i++){const u=c+s*(.75+i*.38),h=(1.5-i*.2);k.beam(P(f,u,16.2,.16),P(f,u+s*.32,16.2+h,.22),.34,.2);const b=P(f,u+s*.1,16.2+h*.7,.24);k.cone(b[0],b[2],.2,.08,b[1]-.12,b[1]+.2,6)}})
  }
  /** The middle of the court front: door between columns, balcony, two round windows in the slates and a roof of copper. */
  function porch(c){
    const R=[[-5.2,.2],[-4.35,-.9],[4.35,-.9],[5.2,.2]],ring=[...R,[5.2,2],[-5.2,2]],f=W('court',-4.35,4.35,-.9),u=q=>f.of(q),open=[],F=facesOf(plan(ring)).filter((_,i)=>i<3)
    for(const a of [-2.65,2.65]){open.push(white.win(f,u(a),2.1,1.35,3.2,{kind:'rect',e:.16,o:.08,key:false,bars:[4,7],cross:.7}));wings(f,u(a),2.1,1.35,3.2,DEEP);shut(f,u(a),7.0,1.35,3.6,SHADE,'round');white.rim(f,u(a),7,1.35,3.6,{kind:'round',e:.18});crest(f,u(a),11,1.6)}
    open.push(white.win(f,u(0),7,1.4,3.75,{kind:'round',e:.2,key:false,bars:[4,8],cross:.62,sill:0}));wings(f,u(0),7,1.4,3,DEEP);crest(f,u(0),11.2,1.8)
    open.push([f.at(u(0)),1.55,'segment',2,3.95,.45,'dark']);white.rim(f,u(0),1.55,2,3.95,{e:.24,o:.12});shell(f,u(0),5.8,1.3)
    loose('#5b3a2b',WOOD,()=>{for(const s of [-1,1]){const [a,b]=[u(0)+s*.03,u(0)+s*.97].sort((p,q)=>p-q);block(f,a,b,1.6,5.1,-.24,-.4);for(const [y0,y1] of [[1.8,2.9],[3.1,4.85]])block(f,a+.14,b-.14,y0,y1,-.18,-.3)}block(f,u(-1),u(1),5.05,5.35,-.26,-.4)})
    plaster(WHITE,()=>k.solid(plan(ring),-1,EAVE,{openings:open,under:false,top:['#55575a',PLAIN]}))
    for(const g of F){bands(g,[[-.5,1.45,.06],[1.45,1.68,.14],[6.45,6.92,.16],[12.2,12.36,.1],[12.36,12.62,.2],[12.62,12.86,.42],[12.86,13.04,.55]],TRIM);loose('#51625e',PLAIN,()=>block(g,-.2,g.long+.2,13.04,13.2,.6))}
    plain(TRIM,()=>{for(const a of [-4,-1.45,1.45,4])block(f,u(a)-.33,u(a)+.33,6.95,12.2,.1);block(f,-.1,f.long+.1,6.35,6.93,1.35);block(f,0,f.long,6.05,6.35,1.2)});for(const a of [-4,-1.45,1.45,4]){shell(f,u(a),11.95,1.3);const [x,z]=f.at(u(a),.85);k.using({ink:'#dedacf',kind:PLAIN},()=>k.column(x,z,.24,1.5,6.05))}
    railing(f,.02,f.long-.02,6.93,1.28,1.28)
    // The slates bend around the middle; above them lies the copper.
    const r=(d,y)=>[[-5.2,.2-1.2+d],[-4.35+d*.35,-.9+d],[4.35-d*.35,-.9+d],[5.2,.2-1.2+d]].map(([a,b],i)=>i%3?at(a,b,y):at(a,Math.max(b,.2+d),y)),s=[r(-.55,13.1),r(-.1,13.5),r(.5,14.6),r(1,KNEE)]
    k.using({ink:SLATES,kind:SLATE},()=>{for(let i=1;i<4;i++)for(let j=0;j<3;j++)k.quad(s[i-1][j],s[i-1][j+1],s[i][j+1],s[i][j])});loose(COPPER,PLAIN,()=>{for(let j=0;j<3;j++)k.beam(s[3][j],s[3][j+1],.24,.2);const [a,b,g,h]=s[3].map(([x,y,z])=>[x,y+.1,z]),t=at(0,8.4,TOP+.06);for(const v of [[a,b,t],[b,g,t],[g,h,t]])white.up(v);for(const q of [b,g])k.beam(q,t,.12,.1)})
    plain('#eeebe2',()=>{for(const a of [-2.55,2.55]){const q=(e,r,o)=>P(f,u(a)+Math.cos(e)*r,14.75+Math.sin(e)*r*1.08,o),n=16;for(let i=0;i<n;i++)k.beam(q(i/n*6.2832,.82,-.02),q((i+1)/n*6.2832,.82,-.02),.34,.24);block(f,u(a)-.95,u(a)+.95,13.75,13.95,0,-.5);for(let i=0;i<n;i++)k.quad(q((i+1)/n*6.2832,.86,-.05),q(i/n*6.2832,.86,-.05),q(i/n*6.2832,.86,-1.6),q((i+1)/n*6.2832,.86,-1.6));loose('#9fb0b8',PLAIN,()=>k.polygon(Array.from({length:n},(_,i)=>q(i/n*6.2832,.76,-.04))));for(const s of [-.25,.25])k.beam(q(Math.acos(s/.76),.76,-.02),q(-Math.acos(s/.76),.76,-.02),.05);k.beam(q(0,.76,-.02),q(3.1416,.76,-.02),.05)}})
    // Broad steps to the court.
    k.using({ink:STEP,kind:ASHLAR},()=>{for(let i=0;i<8;i++)k.solid(box(-4.7-i*.36,4.7+i*.36,-2.9-i*.36,-.2),-.6,1.52-i*.165,{under:false,top:['#a19b90',PAVING]})})
  }
  function terraces(){
    for(const e of [-1,1]){
      const u0=e<0?-21:17.1,u1=e<0?-17.1:21,f=W('garden',u0,u1,17),c=W('court',u0,u1,.25),s=W(e<0?'north':'south',.25,17,e*21),open=[],low=(g,u)=>{shut(g,u,2.6,1.4,2.85,TEAL);white.rim(g,u,2.6,1.4,2.85,{kind:'rect',e:.2,o:.1});shell(g,u,5.74);open.push(white.win(g,u,-.25,1.2,1.55,{e:.12,o:.05,key:false,sill:0,bars:[4,4],cross:0}))}
      low(f,f.of(e*18.95));for(const w of [2.3,5.35,8.5,11.6,14.8])low(s,s.of(w))
      plaster(WHITE,()=>k.solid(box(u0,u1,.25,17),-2.4,6.7,{openings:open,under:false,top:[COPPER,PLAIN]}))
      for(const g of [f,c,s]){bands(g,[[1.45,1.68,.16],[6.1,6.35,.12],[6.35,6.62,.28],[6.62,6.78,.4]],TRIM);for(const u of [.42,g.long-.42])rustic(g,u-.42,u+.42,1.7,6.1)}
      for(const g of [f,s,c]){railing(g,.75,g.long-.6,6.78,-.25);posts(g,[.35,g.long-.35],6.78)}
    }
  }
  /** Curved flights beside the hall, over a low arch. */
  function stairs(){
    for(const e of [-1,1]){
      const edge=u=>17+3.55*Math.sqrt(Math.max(0,1-((u-5.15)/8.3)**2)),A=(a,b)=>L(e*a,b),n=14,X=i=>8+i*.335,h=i=>1.5-i*.165
      const land=turned([A(5.1,17),A(8,17),A(8,edge(8)),A(6.6,edge(6.6)),A(5.1,edge(5.15))]),g=face(...e<0?[A(5.15,edge(5.15)),A(8,edge(8))]:[A(8,edge(8)),A(5.15,edge(5.15))])
      k.using({ink:'#a9a297',kind:ASHLAR},()=>{k.solid(land,-2.2,1.5,{under:false,top:['#a19b90',PAVING]});for(let i=0;i<n;i++)k.solid(turned([A(X(i),17),A(X(i+1)+.02,17),A(X(i+1)+.02,edge(X(i+1))+i*.05),A(X(i),edge(X(i))+i*.05)]),-2.2,h(i+1),{under:false,top:['#a19b90',PAVING]})})
      plain('#3a3a38',()=>k.polygon(outline('segment',2.3,1.75).map(([a,b])=>P(g,g.long/2+a,-.75+b,.22))));plain(TRIM,()=>m.arch(g,g.long/2,-.8,.4,1.15,.2,.26,10,18,162))
      const line=[[5.2,1.5],[6.6,1.5],[8,1.5],...[2,5,8,11,14].map(i=>[X(i),h(i)])];for(let i=1;i<line.length;i++){const [a,y]=line[i-1],[b,q]=line[i],r=face(A(a,edge(a)-.08+Math.max(0,a-8)*.15),A(b,edge(b)-.08+Math.max(0,b-8)*.15));white.scrolls(r,[0,y],[r.long,q],{h:.92,out:0,every:.8})}
    }
    // Plants in tubs along the garden front.
    for(const u of [-19.6,-16.4,-13.6,-11,-5.8,-3.4,-1.2,1.2,3.4,5.8,11,13.6,16.4,19.6]){const w=Math.abs(u)<9?23:21.2-Math.max(0,Math.abs(u)-15)*.2,[x,z]=L(u,w),big=Math.abs(u)%3>1.9,y=ground(x,z);white.tub(x,z,y,{r:.34,h:.5,pot:'#dcd8cd',ink:'#6c8a45'});if(big){loose('#6b5a49',PLAIN,()=>k.cone(x,z,.05,.04,y+.8,y+1.8,5));loose('#4f7038',LEAVES,()=>{k.cone(x,z,.3,.55,y+1.5,y+1.95,9);k.cone(x,z,.55,.25,y+1.95,y+2.5,9)})}}
  }
  function sides(){
    const B=8.75,knee=12,low=(g,u,o={})=>{shell(g,u,4.4,.9);return gold.win(g,u,1.35,1.2,2.65,{e:.22,key:false,bars:[4,6],cross:.6,...o})},up=(g,u)=>{shell(g,u,8.25,.7);return gold.win(g,u,5.95,1.2,2,{kind:'rect',e:.22,key:false,bars:[4,5],cross:.6})},cellar=(g,u)=>gold.win(g,u,-.35,1.15,.8,{e:.1,o:.04,key:false,sill:0,bars:[4,2],cross:0})
    const door=(g,u)=>{plain('#dfe1df',()=>{for(const s of [-1,1]){const [a,b]=[u+s*.02,u+s*.66].sort((p,q)=>p-q);block(g,a,b,.45,3.05,-.16,-.3);block(g,a+.1,b-.1,.7,1.5,-.11,-.2);block(g,a+.1,b-.1,1.7,2.85,-.11,-.2)}block(g,u-.68,u+.68,3.05,3.2,-.1,-.3)});shell(g,u,4.4,1.15);return gold.win(g,u,.42,1.36,3.6,{e:.24,key:true,bars:[4,9],cross:.8,sill:0})}
    const skirt=(g,y=-1.6)=>{bands(g,[[.68,.88,.12],[4.85,4.98,.1],[4.98,5.22,.2],[8.2,8.38,.1],[8.38,8.6,.26],[8.6,8.8,.42]],GREY);for(const u of [.45,g.long-.45])rustic(g,u-.45,u+.45,.9,4.85,GREY,.12);for(const u of [.45,g.long-.45])rustic(g,u-.45,u+.45,5.25,8.2,GREY,.12)}
    for(const [e,a,b,c,d,top,ridge,smoke] of [[-1,-26.3,-15.9,-27.3,-3.7,12,15.6,[-8.3,-13,-16.6,-20]],[1,16,27,-27.2,-3.5,12.1,16,[-9.8,-13.4,-16.7,-20]]]){
      const inn=W(e<0?'south':'north',c,d,e<0?b:a),out=W(e<0?'north':'south',c,d,e<0?a:b),west=W('court',a,b,c),east=W('garden',a,b,d),axes=[-25,-21.9,-18.7,-15.4,-12.1,-8.9,-5.9],m=(a+b)/2,open=[]
      axes.forEach((w,i)=>{open.push(up(inn,inn.of(w)),up(out,out.of(w)));open.push(i===3?door(inn,inn.of(w)):low(inn,inn.of(w)));if(e<0||w<-11)open.push(low(out,out.of(w)));if(e>0&&w<-11)open.push(cellar(out,out.of(w)))})
      for(const u of [m-3,m+3])open.push(up(west,west.of(u)),low(west,west.of(u)),up(east,east.of(u)));open.push(up(west,west.of(m)),door(west,west.of(m)),up(east,east.of(m)));if(e>0)open.push(low(east,east.of(m+2.9)));else open.push(low(east,east.of(m-3)))
      plaster(YELLOW,()=>k.solid(box(a,b,c,d),-2,B,{openings:open,under:false,top:['#55575a',PLAIN]}));for(const g of [inn,out,west,east])skirt(g)
      mansard([a,b,c,d],B+.05,top,ridge,1.05,4.4,true);for(const w of axes)for(const g of [inn,out])dormer(g,g.of(w),9.6,.55,.82);for(const u of [m-3,m,m+3])for(const g of [west,east])dormer(g,g.of(u),9.6,.55,.82);smoke.forEach((w,i)=>stack(m,w,i===1?2:1.2,1,ridge-1,ridge+1.15))
      for(const g of [inn,west])plain('#8f897f',()=>{const u=g===inn?g.of(-15.4):g.long/2;for(const i of [0,1])block(g,u-1.1-i*.3,u+1.1+i*.3,-.4,.4-i*.18+.02,.5+i*.35)})
      // The link to the main house with steps to the court and to the park.
      const [p0,p1]=e<0?[-20.3,-16]:[16,20.4],T=e<0?6.4:6.2,q=[W(e<0?'south':'north',-3.75,.25,e<0?p1:p0),W(e<0?'north':'south',-3.75,.25,e<0?p0:p1)],gates=q.map(g=>{shell(g,1.9,5,.9);return white.win(g,1.9,1.55,1.3,3.05,{e:.2,key:false,bars:[2,6],cross:.72,sill:0})})
      plaster(WHITE,()=>k.solid(box(p0,p1,-3.75,.35),-2,T,{openings:gates,under:false,top:[COPPER,PLAIN]}));for(const g of q){bands(g,[[-1.6,1.3,.06],[T-.5,T-.2,.14],[T-.2,T,.28]],TRIM);railing(g,.1,g.long-.1,T,-.2)}
      q.forEach((g,i)=>{const o=1.15,n=i?13:8,foot=i?-.75:.25,x=i?.33:.34,y=1.5;k.using({ink:'#a9a297',kind:ASHLAR},()=>{k.solid(turned([g.at(.9,o+.4),g.at(2.9,o+.4),g.at(2.9,-.1),g.at(.9,-.1)]),-2,y,{under:false,top:['#a19b90',PAVING]});for(let j=0;j<n;j++)k.solid(turned([g.at(.9,o+.4+j*x),g.at(2.9,o+.4+j*x),g.at(2.9,o+.44+(j+1)*x),g.at(.9,o+.44+(j+1)*x)]),-2,y-(j+1)*(y-foot)/(n+1),{under:false,top:['#a19b90',PAVING]})});for(const u of [.95,2.85]){const r=face(g.at(u,.1),g.at(u,o+.4)),t=face(g.at(u,o+.4),g.at(u,o+.4+n*x));white.scrolls(r,[0,y],[r.long,y],{h:.9,out:0,every:.8});white.scrolls(t,[0,y],[t.long,foot+.1],{h:.9,out:0,every:.8})}})
    }
    // The low room with a terrace on the south wing.
    const a=27,b=31.3,c=-10.7,d=-3.6,g=W('south',c,d,b),w=W('court',a,b,c),e=W('garden',a,b,d),open=[g.of(-8.9),g.of(-5.4)].flatMap(u=>[low(g,u),cellar(g,u)]);open.push(low(w,w.long/2),low(e,e.long/2));plaster(YELLOW,()=>k.solid(box(a,b,c,d),-2,5.55,{openings:open,under:false,top:[COPPER,PLAIN]}))
    for(const f of [g,w,e]){bands(f,[[.68,.88,.12],[5,5.2,.14],[5.2,5.45,.3],[5.45,5.6,.4]],GREY);for(const u of [.4,f.long-.4])rustic(f,u-.4,u+.4,.9,5,GREY,.12);railing(f,.7,f.long-.7,5.6,-.25);posts(f,[.35,f.long-.35],5.6,GREY)}
  }
  function guards(){
    for(const [u0,e] of [[-11.8,1],[12.3,-1]]){
      const a=u0-3.6,b=u0+3.6,c=-67.8,d=-57.3,y=Math.min(ground(...L(u0,c)),ground(...L(u0,d))),z=.75,front=W(e>0?'south':'north',c,d,e>0?b:a),back=W(e>0?'north':'south',c,d,e>0?a:b),ends=[W('court',a,b,c),W('garden',a,b,d)],h=5.1,m=front.long/2
      const win=(g,u)=>gold.win(g,u,1.5,1.15,2.2,{kind:'rect',e:.2,key:false,bars:[4,6],cross:.6}),open=[[front.at(m),z,'rect',4.9,3.55,1.7,'dark'],...ends.flatMap(g=>[win(g,2.1),win(g,5.1)]),win(back,2),win(back,m),win(back,8.5)]
      plaster(ROSE,()=>k.solid(box(a,b,c,d),y-1,h,{openings:open,under:false,top:['#55575a',PLAIN]}))
      for(const g of [front,back,...ends]){for(let q=1;q<h-.6;q+=.42)plain('#d3bfb4',()=>block(g,-.02,g===front?m-2.6:g.long+.02,q,q+.04,.012));if(g===front)for(let q=1;q<h-.6;q+=.42)plain('#d3bfb4',()=>block(g,m+2.6,g.long+.02,q,q+.04,.012));bands(g,[[y-1,z,.1],[4.5,4.7,.1],[4.7,4.9,.24],[4.9,5.1,.4]],GREY)}
      // Four columns under a pediment full of flags and shields, a niche on each side.
      plaster('#efe3cf',()=>{const q=(u,v,o)=>P(front,u,v,o);k.quad(q(m-2.4,z,-1.62),q(m+2.4,z,-1.62),q(m+2.4,4.25,-1.62),q(m-2.4,4.25,-1.62))});loose('#54402f',WOOD,()=>block(front,m-.55,m+.55,z,3.1,-1.5,-1.65))
      plain(GREY,()=>{for(const s of [-1,1])block(front,m+s*2.45-.28,m+s*2.45+.28,z,4.3,.14,-.3);block(front,m-2.8,m+2.8,4.3,4.75,.3);block(front,m-3,m+3,4.75,4.95,.55);for(const s of [-1,1])k.beam(P(front,m+s*3,5.05,.3),P(front,m,6.75,.3),.65,.24)});for(const s of [-.8,.8]){const [x,w]=front.at(m+s,-.02);k.using({ink:'#cdc5b8',kind:PLAIN},()=>k.column(x,w,.27,z,4.3))}
      plaster(ROSE,()=>k.polygon([P(front,m-2.8,4.95,.12),P(front,m+2.8,4.95,.12),P(front,m,6.6,.12)]));plain('#d8bdb0',()=>{for(let i=-5;i<=5;i++){const v=1.35*(1-Math.abs(i)/6.5);k.beam(P(front,m+i*.12,5.05,.2),P(front,m+i*.36,5.05+v,.26),.22,.16)}});k.using({ink:SLATES,kind:SLATE},()=>{for(const s of [-1,1])white.up([P(front,m+s*3.1,5.18,.6),P(front,m,6.9,.6),P(front,m,6.9,-2.4),P(front,m+s*3.1,5.18,-2.4)])})
      for(const s of [-1,1]){loose('#c9b2a6',PLASTER,()=>k.polygon(outline('round',.95,2.4).map(([q,v])=>P(front,m+s*3.95+q,1.35+v,.03))));plain(GREY,()=>m2(front,m+s*3.95))}
      mansard([a,b,c,d],h+.02,7.35,8.85,.75,2.6,true);for(const w of [-65.4,-62.55,-59.7])dormer(back,back.of(w),5.65,.42,.72);for(const g of ends)for(const u of [2.3,4.9])dormer(g,u,5.65,.42,.72);for(const w of [-64,-61.1]){stack(u0,w,.8,.8,8.2,9.6);loose('#3d3b3a',PLAIN,()=>{const [x,v]=L(u0,w);k.cone(x,v,.62,.1,9.65,10.5,4)})}
    }
    function m2(f,u){for(const s of [-1,1])block(f,u+s*.53-.05,u+s*.53+.05,1.35,3.2,.06);block(f,u-.6,u+.6,1.2,1.35,.12)}
  }
  /** Drum of rough stone with three arches behind the basin, a platform on top, and gilded children on the edge of the water. */
  function grotto(){
    const [gu,gw]=GROTTO,R=6.9,n=20,ring=Array.from({length:n},(_,i)=>L(gu+Math.cos((i+.5)/n*6.28319)*R,gw+Math.sin((i+.5)/n*6.28319)*R)),fs=facesOf(turned(ring)),[bx,bz]=L(196,178),near=fs.map(f=>{const [x,z]=f.at(f.long/2);return [Math.hypot(x-bx,z-bz),f]}).sort((a,b)=>a[0]-b[0]).slice(0,5).map(q=>q[1]),open=near.map((f,i)=>[f.at(f.long/2),1.55,'round',i<3?1.7:1.1,i<3?3.1:2.2,1,'dark'])
    k.using({ink:'#9a8f7d',kind:RUBBLE},()=>k.solid(turned(ring),-1,5.55,{openings:open,under:false,top:['#b5ab98',PAVING]}))
    loose('#8b8171',RUBBLE,()=>{for(const f of near)for(let i=0;i<7;i++){const u=f.long*((i*.37)%1),y=1.4+(i*.83)%3.6;if(Math.abs(u-f.long/2)<.95&&y<4.7)continue;const [x,z]=f.at(u,.05);k.cone(x,z,.3,.12,y,y+.5,5)}})
    plain('#cbbfa8',()=>{for(const f of fs){block(f,0,f.long,5.3,5.62,.22);m.block(f,0,f.long,5.62,5.7,.1)}near.slice(0,3).forEach(f=>m.arch(f,f.long/2,1.5,3.8,.85,.22,.14))});fs.forEach(f=>{const [x,z]=f.at(f.long/2),[u,w]=own(x,z);if(w<gw+3)m.balustrade(f,0,f.long,5.62,{h:.85,every:3,out:-.2,ink:'#cbbfa8'})})
    // Steps on both sides up to the platform.
    for(const s of [-1,1]){const dir=[Math.cos(-.52+(s>0?0:Math.PI)),Math.sin(-.52+(s>0?0:Math.PI))];k.using({ink:'#aaa08e',kind:ASHLAR},()=>{for(let i=0;i<9;i++){const r=R+.1+i*.42,q=(a,b)=>L(gu+dir[0]*a-dir[1]*b,gw+dir[1]*a+dir[0]*b),[x,z]=q(r,2),y=5.45-i*.17;if(y>ground(x,z)-.1)k.solid(turned([q(r,1.2),q(r+.45,1.2),q(r+.45,3.4),q(r,3.4)]),y-2,y,{under:false})}})}
    // Rim of the waters.
    const rim=(ring,skip=()=>false)=>facesOf(turned(ring)).forEach(f=>{const [x,z]=f.at(f.long/2);if(!skip(x,z))k.using({ink:'#c9bda7',kind:ASHLAR,loose:true},()=>block(f,-.04,f.long+.04,.6,1.95,.55,-.1))})
    rim(BASIN,(x,z)=>within(CANAL,x,z)||Math.hypot(...own(x,z).map((q,i)=>q-GROTTO[i]))<R);rim(HEAD,(x,z)=>within(CANAL,x,z));rim(CANAL,(x,z)=>within(BASIN,x,z)||within(HEAD,x,z))
    // A wall holds the bank around the walk.
    for(const f of facesOf(turned(WALK))){const [x,z]=f.at(f.long/2,1.6),y=ground(x,z);if(y>2.9&&!within(CANAL,...f.at(f.long/2))&&Math.hypot(...own(x,z).map((q,i)=>q-GROTTO[i]))>R)k.using({ink:'#b3a893',kind:ASHLAR,loose:true},()=>k.solid(turned([f.at(-.05,1.1),f.at(f.long+.05,1.1),f.at(f.long+.05,-.3),f.at(-.05,-.3)]),1,Math.max(y,ground(...f.at(f.long/2,2.8)))+.25,{under:false}))}
    for(const a of [-2.75,-2.2,-1.1,-.45,.1]){const [x,z]=L(198+Math.cos(a)*12.75,184+Math.sin(a)*12.75);plain('#cfc4ae',()=>{k.cone(x,z,.45,.42,1.9,2.6,8);k.cone(x,z,.52,.52,2.6,2.72,8)});m.figure(x,2.72,z,1.15,{ink:'#d8ac3c',turn:a*57.3+180,arm:true,n:8})}
    for(const a of [-2.2,-.9]){const [x,z]=L(gu+Math.cos(a)*(R-.4),gw+Math.sin(a)*(R-.4));m.figure(x,6.5,z,1.15,{ink:'#d8ac3c',turn:200,arm:true,n:8})}
    loose('#e7eef0',PLAIN,()=>{const [x,z]=L(196,182);k.cone(x,z,.1,.05,1.4,4.4,6);for(let i=0;i<8;i++){const a=i*.785;k.beam([x,4.35,z],[x+Math.cos(a)*.7,3.4,z+Math.sin(a)*.7],.05);k.beam([x+Math.cos(a)*.7,3.4,z+Math.sin(a)*.7],[x+Math.cos(a)*1,1.5,z+Math.sin(a)*1],.05)}})
    // Clipped hedges between the canal and the four rows of field maples.
    for(const s of [-1,1])for(const [t0,t1] of [[.04,.46],[.54,.97]]){const q=t=>[163.8+30.2*t+s*(s>0?6.4:6.4),96+78*t-s*2.4];const a=L(...q(t0)),b=L(...q(t1)),f=face(a,b);k.using({ink:'#4a6a33',kind:LEAVES,loose:true},()=>{const n=10;for(let i=0;i<n;i++){const u=f.long*i/n,v=f.long*(i+1)/n,y=ground(...f.at((u+v)/2));k.solid(turned([f.at(u,.5),f.at(v,.5),f.at(v,-.5),f.at(u,-.5)]),y-.6,y+1.5,{under:false})}})}
  }
  function tower(){
    for(let i=0;i<26;i++){const a=i*2.4,d=13+i*1.25,q=[TOWER[0]+Math.cos(a)*d,TOWER[1]+Math.sin(a)*d];if(Math.abs(a%6.283-3.3)>.35)p.tree(...q,{kind:'crown',h:9+(i*7%9)})}
    // Lime trees in two double rows end the view from the hall.
    for(const u of [-19,-12.5,-2.5,4])for(let w=248;w<418;w+=8)p.tree(...L(u,w+Math.sin(w+u)),{kind:'crown',h:19+Math.sin(w*3+u)*2,ink:'#557036'})
    const [x,z]=TOWER,y=Math.min(...[-4,4].flatMap(a=>[-4,4].map(b=>ground(x+a,z+b)))),n=8,ring=r=>turned(Array.from({length:n},(_,i)=>[x+Math.cos((i+.5)*.7854)*r,z+Math.sin((i+.5)*.7854)*r])),low=ring(3.35),fs=facesOf(low),open=[],T=y+17.2,g=palace(k,m,{trim:'#a79c88',pale:'#eceae2'})
    fs.forEach((f,i)=>{if(i%2<1)return;const c=f.long/2,o={e:.2,key:false,sill:0,deep:.3};open.push(g.win(f,c,y+.2,1.35,3.5,{...o,kind:'pointed',bars:[2,3]}),g.win(f,c,y+7.7,1.1,1.1,{...o,kind:'ring',cross:.5,bars:[2,2]}),g.win(f,c,y+11,1.1,.95,{...o,kind:'rect',sill:.1,bars:[4,2],cross:0}),g.win(f,c,y+13.6,1.25,2.1,{...o,kind:'pointed',bars:[4,4]}));plain('#eceae2',()=>{block(f,c-1,c+1,y+12.75,y+13.6,.75,.62);if(i<4)block(f,c-.62,c+.62,y+.25,y+2.6,-.1,-.25)});plain('#8d8372',()=>{block(f,c-1.05,c+1.05,y+12.5,y+12.75,.8);for(const s of [-.7,.7])block(f,c+s-.14,c+s+.14,y+11.95,y+12.5,.6,-.1,.1)})})
    k.using({ink:'#aaa08a',kind:RUBBLE},()=>{k.solid(low,y-2.5,T,{openings:open,under:false});const top=ring(3.65);k.solid(top,T,T+1.7,{top:['#8a8171',PAVING]});for(const f of facesOf(top))for(const u of [.42,1.4,2.38])k.solid(turned([f.at(u-.3,0),f.at(u+.3,0),f.at(u+.3,-.4),f.at(u-.3,-.4)]),T+1.7,T+2.4)});plain('#a79c88',()=>{for(const f of facesOf(ring(3.5)))block(f,-.05,f.long+.05,T-.25,T+.05,.2)})
  }
  function waters(){
    for(const [ring,y] of WATERS)k.using({ink:ring===POND?'#4d5a4c':'#56645c',kind:WATER,loose:true},()=>k.lid(ring,y))
    // Island with its willow, reeds along the shore.
    const [x,z]=L(10,81);loose('#6d6a50',RUBBLE,()=>k.cone(x,z,2.2,1.5,-1.6,-.65,12));p.tree(x,z,{y:-.8,h:5,kind:'round',ink:'#7d8a4c'})
    facesOf(POND).forEach((f,i)=>{const [u,w]=own(...f.at(f.long/2)),front=w<55;if(front?Math.sin(i*1.9)>.1&&Math.abs(u-1)>3:Math.sin(i*1.3)>.55)return;loose(i%2?'#b09a66':'#9c9a5c',LEAVES,()=>{for(let j=0;j<f.long*3.4;j++){const [a,b]=f.at(j/3.4,-.3+(j*7%5)*.28),h=1.1+(j*13%7)*.12;for(const q of [0,2.1,4.2]){const c=a+Math.cos(q+j)*.22,d=b+Math.sin(q+j)*.22,e=.12+(j%3)*.05;k.beam([c,-1.4,d],[c+Math.cos(q+j)*e,-1.2+h,d+Math.sin(q+j)*e],.07,.05)}}})})
    for(const [u,w,t] of [[7.6,37,0],[-9,36,0],[-13,-9,90],[13.6,-9,90]]){const [a,b]=L(u,w),y=ground(a,b),f=face(L(u-.8*(t?0:1),w-(t?.8:0)),L(u+.8*(t?0:1),w+(t?.8:0)));loose('#3f7f63',WOOD,()=>{block(f,0,1.6,y+.4,y+.47,.25,-.2);block(f,0,1.6,y+.6,y+.9,-.18,-.24);for(const q of [.12,1.48])block(f,q-.04,q+.04,y-.1,y+.42,.2,-.2)})}
  }
}

const mine=b=>{if(!b.foot[0])return false;const r=b.foot[0],n=r.length,[u,w]=own(r.reduce((s,q)=>s+q[0]/n,0),r.reduce((s,q)=>s+q[1]/n,0));return u>-32&&u<34&&w>-72&&w<30}
export const castle=surveyed({
  id:'wilhelmsthal',name:['Wilhelmsthal Palace','Schloss Wilhelmsthal'],place:['Germany','Deutschland'],spot:[9.41579,51.39307],zero:255,survey:250,reach:250,park:150,office:'he',more,
  look:{loose:true,wall:['#e3d9c3',PLASTER],roof:['#8d5140',3],openings:(k,ground,data)=>{for(const b of data)if(mine(b))b.skip=true;return []}},
  woods:[420,.05],
  level:[...WATERS.map(([r,y])=>[r,y-.75]),[WALK,1.9]],
  // The view from the hall over the pond to the avenue of limes, and the tower on its hill.
  clear:(x,z)=>{const [u,w]=own(x,z);return Math.hypot(x-TOWER[0],z-TOWER[1])<40||w>0&&w<230&&Math.abs(u)<9||w>=230&&w<560&&u>-24&&u<9||u>-33&&u<35&&w>-34&&w<30||Math.abs(u)<17&&w>-250&&w<-40&&Math.abs(u)<(w<-72?6:17)},
  sun:[140,38],
  home:[at(0,8,7),83,9,92],mini:{view:[at(0,0,6),75,22,120],foot:-6},table:[...L(0,-3),44,82],
  about:['Outlines, roofs, chimneys, ground, pond and trees come from the official 3D survey, surface model and aerial picture of Hesse. All fronts are drawn by hand after photographs in which every window was measured; the north side repeats the south side. The canal and the grotto were a building site when the picture was taken: they are shown finished and full of water. The basin, the canal and the round platform stand where they were measured, but the front of the grotto and the places of the gilded children are free drawing. The watchtower stands in its real place, the wood around it is only hinted at. The rooms are not shown.','Umrisse, Dächer, Schornsteine, Gelände, Teich und Bäume stammen aus der amtlichen 3D-Vermessung, dem Oberflächenmodell und dem Luftbild von Hessen. Alle Fronten sind von Hand nach Fotografien gezeichnet, in denen jedes Fenster gemessen wurde; die Nordseite wiederholt die Südseite. Kanal und Grotte waren zur Zeit des Luftbilds eine Baustelle: Sie sind fertig und mit Wasser gefüllt gezeigt. Becken, Kanal und runde Plattform stehen, wo sie gemessen wurden, die Front der Grotte und die Plätze der vergoldeten Kinder sind jedoch frei gezeichnet. Der Wartturm steht an seinem wirklichen Ort, der Wald um ihn ist nur angedeutet. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace with its court of honour, the pond, the canal with the grotto and the watchtower.','Das Schloss mit Ehrenhof, Teich, Kanal mit Grotte und Wartturm.']]],
  sights:[[['Garden front','Gartenfront'],at(0,17,8),88,5,56],[['Pediment and round windows','Giebel und Ovalfenster'],at(0,20,14),100,8,20],[['Garden stairs','Gartentreppe'],at(6,20,4),62,10,22],[['Court of honour','Ehrenhof'],at(0,-4,7),268,9,66,undefined,[235,36]],[['Portal','Portal'],at(0,-1,6),276,4,24,undefined,[245,34]],[['Guard house','Wachhaus'],at(-11.8,-62.5,4),195,8,24],[['Side wing and terrace','Seitenflügel und Altan'],at(20,4,6),135,12,52],[['Pond','Teich'],at(6,52,2),70,14,78],[['Grotto and canal','Grotte und Kanal'],[205,3,180],300,9,42],[['Watchtower','Wartturm'],[386,47,34],264,8,44],[['From above','Von oben'],at(4,10,2),40,44,150]],
  story:[['In 1643 Landgravine Amalie Elisabeth of Hesse-Kassel bought an estate here and named it Amalienthal. A century later Landgrave William VIII chose the place for a summer palace. He had the gardens begun in 1743, and from 1753 the place bore his own name.','1643 kaufte Landgräfin Amalie Elisabeth von Hessen-Kassel hier ein Gut und nannte es Amalienthal. Ein Jahrhundert später wählte Landgraf Wilhelm VIII. den Ort für ein Sommerschloss. 1743 ließ er die Gärten beginnen, seit 1753 trug der Ort seinen eigenen Namen.'],
    ['The plans came from François de Cuvilliés, the court architect in Munich. The palace rose from 1747, and Simon Louis du Ry of Kassel led the work in its later years. By 1761 it was largely finished. Its rooms are among the finest of the German rococo.','Die Pläne lieferte François de Cuvilliés, der Hofbaumeister in München. Ab 1747 wuchs das Schloss empor, in den späteren Jahren leitete der Kasseler Simon Louis du Ry die Arbeiten. Um 1761 war es weitgehend vollendet. Seine Räume zählen zu den schönsten des deutschen Rokoko.'],
    ['The Seven Years’ War reached the palace soon after it was built. On 24 June 1762 Duke Ferdinand of Brunswick beat the French army here. French soldiers lie buried in a mass grave in the park.','Der Siebenjährige Krieg erreichte das Schloss kurz nach seinem Bau. Am 24. Juni 1762 schlug Herzog Ferdinand von Braunschweig hier das französische Heer. Französische Soldaten liegen in einem Massengrab im Park.'],
    ['The garden was once laid out along straight axes with a canal, basins and Chinese houses for rare birds. A great cascade was planned but never completed. From 1796 Landgrave William IX turned the garden into a landscape park. The canal was filled in, and a tower in medieval dress went up on the hill. The canal has since been restored. Today the palace is a museum.','Der Garten folgte einst geraden Achsen mit Kanal, Becken und chinesischen Häusern für seltene Vögel. Eine große Kaskade war geplant, wurde aber nie vollendet. Ab 1796 machte Landgraf Wilhelm IX. aus dem Garten einen Landschaftspark. Der Kanal wurde zugeschüttet, und auf dem Hügel entstand ein Turm in mittelalterlichem Gewand. Inzwischen ist der Kanal wiederhergestellt. Heute ist das Schloss ein Museum.']],
  sources:[['Hessen Kassel Heritage: Wilhelmsthal Palace','https://www.heritage-kassel.de/en/locations/schloss-wilhelmsthal'],['Hessen Kassel Heritage: Wilhelmsthal Park','https://heritage-kassel.de/en/locations/park-wilhelmsthal'],['European Garden Heritage Network: Schlosspark Wilhelmsthal','https://www.eghn.org/en/schlosspark-wilhelmsthal-2/'],['Burgenwelt: Schloss Wilhelmsthal (German)','https://www.burgenwelt.org/deutschland/wilhelmsthal/object.php']]
})
