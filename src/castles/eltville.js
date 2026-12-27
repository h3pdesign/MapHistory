import {inValley} from './valley.js'
import town from './towns/eltville.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,grow,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// The electors' castle of Eltville. No survey is open for it: the ground plan is that of Ferdinand Luthmer (1902) laid on the map of today, all else is drawn by hand after photographs from the Rhine, the gardens and the air.
const STONE='#b09b7b',WHITE='#eeebe4',RED='#8c5145',DARK='#46403c',COURT=6.4
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z]
/** A place on Luthmer's plan, 14.7 of its points to a metre, in metres of the model. */
const Q=(px,py)=>{const a=(px-960)/14.7,b=(py-870)/14.7;return [48.5+a*.9645+b*.264,5.2-a*.264+b*.9645]}
const NW=Q(796,702),NE=Q(945,702),SE=Q(945,860),SW=Q(796,860),STAIR=Q(801,711),HALL=[Q(434,822),Q(722,770)]
const WALL=[Q(375,350),Q(400,540),Q(432,800)],MOAT=[Q(275,258),Q(312,520),Q(358,832)]
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:RED,roof:'#4a4d52',metal:'#3e4247'}),{loose,block}=m,R=roofer(k,m,{ink:'#4a4d52',edge:DARK}),S=battler(k,m,R,{stone:STONE,trim:'#b9a582',shade:'#6f624f',lead:'#777468',ground})
  const win=(a,b,more)=>({n:1,w:a,h:b,gap:.1,kind:'rect',over:false,sill:true,deep:0,frame:[RED,.14],bars:[1,2,'#5d4038'],...more})
  const bush=(x,z,r,h,ink='#4f6d34',y=ground(x,z)-.2)=>loose(ink,LEAVES,()=>{k.cone(x,z,r*.8,r,y,y+h*.45,8);k.cone(x,z,r,r*.3,y+h*.45,y+h,8)})
  const ivy=(f,u0,u1,y0,y1,much,seed)=>S.patches((u,v)=>P(f.at(u0+(u1-u0)*u,.08),y0+(y1-y0)*v),Math.ceil((u1-u0)/.5),Math.ceil((y1-y0)/.5),much,{ink:'#4a6a30',kind:LEAVES,seed})
  /** Pointed arches on corbels under the head of a wall. */
  const frieze=(f,y,{every=1.05,ink='#b9a582',out=.3}={})=>S.row(f,0,f.long,y,{every,ink,out})

  k.using(story(['Dwelling tower','Wohnturm'],['Archbishop Baldwin of Trier began the white tower in 1330, and Henry of Virneburg finished it by about 1350. It is 24 metres high, and 123 steps lead up to its platform. The archbishops of Mainz lived in its painted halls for 150 years.','Erzbischof Balduin von Trier begann den weißen Turm 1330, Heinrich von Virneburg vollendete ihn bis etwa 1350. Er ist 24 Meter hoch, 123 Stufen führen auf seine Wehrplatte. Die Mainzer Erzbischöfe wohnten 150 Jahre lang in seinen bemalten Sälen.']),()=>{
    const q=turned([NW,NE,SE,SW]),big=grow(q,.3),W=face(NW,SW),So=face(SW,SE),E=face(SE,NE),N=face(NE,NW),eave=23.6
    k.using({ink:WHITE,kind:PLASTER},()=>{k.solid(q,-3,20.9);k.solid(big,20.85,eave)})
    for(const f of [W,So,E,N])frieze(f,20.9,{every:1.22,ink:RED,out:.32});loose(DARK,PLAIN,()=>k.band(big,0,k.lengthOf(big),-.02,.1,21.55,21.72))
    const up={n:1,w:.72,h:.95,gap:.1,kind:'rect',over:false,sill:false,deep:0,frame:[WHITE,.02],bars:null};for(const f of [W,So,E,N]){const L=f.long;m.dress(f.part(0,L,.33),[[22.1,[.27,.5,.73].map(t=>t*L),up]])}
    // Windows of the halls: one above the other in the west, south and north, two side by side in the east.
    const tall=[[17.4,win(.95,1.9)],[13.3,win(.95,1.9)],[8.6,win(1,2.4)],[3.4,win(.95,1.8)]],put=(f,us,rows)=>m.dress(f.part(0,f.long,.03),rows.map(([y,o])=>[y,us.map(u=>u*f.long),o]))
    put(W,[.56],tall);put(So,[.5],[[17.4,win(.9,2)],[13.3,win(.9,2)],[8,win(1,3)],[3.2,win(.95,2.2)]]);put(E,[.33,.7],[[17.2,win(.95,1.9)],[13.3,win(.95,1.9)],[9,win(.95,2)],[5,win(.9,1.7)]]);put(N,[.42],[[17.4,win(.9,1.7)],[13.3,win(.9,1.7)],[9.6,win(.9,1.6)]])
    const c=[0,1].map(i=>(NW[i]+SE[i])/2),d=So.d,ra=[c[0]-d[0]*.5,c[1]-d[1]*.5],rb=[c[0]+d[0]*.5,c[1]+d[1]*.5],top=30.6;R.hip(big,ra,rb,eave,top,{over:.55});R.tip(...[c[0],top+.1,c[1]],1.7)
    for(const [f,run] of [[W,5],[So,5],[E,5],[N,5]])for(const u of f===W||f===E?[.34,.72]:[.5])R.dormer(f,u*f.long,25.1,[eave,top,run],{w:.75,h:.8,deep:1.3,ink:RED})
    k.using({ink:'#55585c',kind:SLATE},()=>k.solid(rect(W.frame(W.long*.56,-2.1),1.2,.8),24.5,29.4))
    // Six-sided turrets stand out of the corners from the third floor on; red stones mark the corner below them.
    for(const [[x,z],turn,b] of [[SW,16,[200,260]],[SE,16,[80,140,200]],[NE,16,[20,80]]]){
      const a=arc(x,z,1.22,turn,turn+360,6);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(a,13.2,27.1));loose(RED,PLAIN,()=>{k.cone(x,z,.4,.8,11.9,12.6,8);k.cone(x,z,.9,1.28,12.6,13.25,8);for(let i=0;i<13;i++)k.cone(x,z,i%2?.42:.3,i%2?.42:.3,.6+i*.88,1.48+i*.88,8)})
      loose(DARK,PLAIN,()=>{k.band(a,0,k.lengthOf(a),-.02,.09,21.55,21.72)});R.cap(x,z,1.22,27.1,30,{n:6,turn,lip:.32,knob:.9,foot:.12});for(let i=0;i<6;i++){const f=face(a[(i+1)%6],a[i]),g=f.n[0]*((f.at(.6)[0])-x)+f.n[1]*(f.at(.6)[1]-z)>0?f:face(a[i],a[(i+1)%6]),o=g.at(.6,1.2);if(o[0]>Math.min(NW[0],SW[0])&&!(o[0]>SE[0]||o[1]>SW[1])&&Math.hypot(o[0]-c[0],o[1]-c[1])<6.6)continue;m.dress(g.part(0,g.long,.04),[[24.7,[g.long/2],win(.55,1.45,{kind:'round',frame:[RED,.12],bars:[1,2,'#7d3a30'],sill:false})],[22.1,[g.long/2],win(.55,1.3,{kind:'round',frame:[RED,.12],bars:[1,2,'#7d3a30'],sill:false})]])}
    }
    const [x,z]=STAIR,a=arc(x,z,1.95,3,363,8);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(a,-3,27.1));loose(DARK,PLAIN,()=>k.band(a,0,k.lengthOf(a),-.02,.1,21.75,21.95));R.cap(x,z,1.95,27.1,30.8,{n:8,turn:3,lip:.38,knob:1,foot:.12})
    const e=face(a[7],a[6]);for(const i of [5,6,0]){const f=face(a[(i+1)%8],a[i]),g=f.n[0]*(f.at(.7)[0]-x)+f.n[1]*(f.at(.7)[1]-z)>0?f:face(a[i],a[(i+1)%8]);m.dress(g.part(0,g.long,.04),(i===5?[24.6,20,16.6,13.4]:i===6?[24.6,18.4]:[24.6]).map(y=>[y,[g.long/2],win(.55,1.15,{sill:false})]));if(i===5)m.dress(g.part(0,g.long,.04),[[8.6,[g.long/2],win(.8,1.8,{kind:'round'})]])}
  })
  k.using(story(['East wing','Ostflügel'],['Swedish soldiers wrecked the castle in 1635. The east wing was built again later in the 17th century for the officials of the electors. Weddings and meetings are held there today.','Schwedische Soldaten zerstörten die Burg 1635. Der Ostflügel wurde noch im 17. Jahrhundert für die Verwaltung der Kurfürsten wieder aufgebaut. Heute wird dort geheiratet und getagt.']),()=>{
    const a=Q(806,132),b=Q(940,130),c=Q(948,690),d=Q(820,692),q=turned([a,b,c,d]),mid=(u,v,t)=>[(u[0]+v[0])/2+t[0],(u[1]+v[1])/2+t[1]],s=face(b,c).d;k.using({ink:'#dccb9f',kind:PLASTER},()=>k.solid(q,0,12.9));loose('#b9a582',PLAIN,()=>k.band(q,0,k.lengthOf(q),-.02,.1,9.5,9.7))
    const t=[Math.abs(s[0])*4.4,Math.abs(s[1])*4.4];R.hip(q,mid(a,b,t),mid(c,d,[0,0]),12.9,17.4,{over:.4});const w=face(a,d),e=face(c,b),n=face(b,a),o=win(.95,1.65,{bars:[2,3,'#efe9dc']}),even=(L,c)=>Array.from({length:c},(_,i)=>(i+.5)*L/c)
    for(const [f,c] of [[w,11],[e,12],[n,3]]){m.dress(f.part(0,f.long,.03),[[10.2,even(f.long,c),o],[7.1,even(f.long,c),o]]);if(c>3)for(const u of even(f.long,5))R.gaube(f,u,13.7,1.1,1.05,[12.9,17.4,4.6],1)}m.dress(e.part(0,e.long,.03),[[3.2,even(e.long,6),win(.8,1)]]);S.door(w.part(0,w.long,.04),w.long*.545,COURT,.75,2.5,{ink:'#5a3b2c',edge:RED,round:true})
  })
  k.using(story(['Ruin of the hall','Ruine des Palas'],['The hall of three floors looked out over the Rhine. Its outer wall with stout buttresses and the round corner turret have stood open to the sky since 1635. A cellar for feasts lies below.','Der dreistöckige Palas schaute auf den Rhein. Seine Außenwand mit kräftigen Strebepfeilern und dem runden Eckturm steht seit 1635 unter freiem Himmel. Darunter liegt ein Keller für Feste.']),()=>{
    const f=face(...HALL),L=f.long,at=u=>f.at(u);S.ruin([[...at(0),10.7],[...at(L*.5),10.5],[...at(L-2.4),10],[...at(L),9.2]],{thick:1.1,rough:.3,sunk:1.6,holes:[[0,3.6,4.4,.9,2.3],[0,6.2,4.4,.9,2.3],[1,3.6,4.4,.9,2.3]]})
    // Buttresses carry shallow arches in front of the wall.
    const T=[[-.2,1.3],[8.7,10.1],[L-1.5,L-.1]];k.using({ink:STONE},()=>{for(const [i,[a,b]] of T.entries()){S.lump(f,a,b,-1.5,[10.9,10.8,9.6][i],2,-.4);loose('#c2ae8c',PLAIN,()=>S.lump(f,a-.04,b+.04,[10.8,10.7,9.5][i],[11,10.9,9.7][i],2.05,-.4))}
      for(const [i,[a,b,t]] of [[1.3,8.7,10.6],[10.1,L-1.5,9.8]].entries()){const w=b-a,W=f.frame((a+b)/2,1.05),edge=[[-w/2,t],...Array.from({length:13},(_,j)=>{const g=Math.PI-j/12*Math.PI;return [Math.cos(g)*w/2,t-w*.42-.7+Math.sin(g)*w*.42]}),[w/2,t-.2-i*.3]].reverse();k.plate(W,edge,[],.9)}})
    ivy(f.part(0,L,1.02),L-5,L-1.4,5.5,9.8,(u,v)=>.35+u*.6,5);const e=face(HALL[1],Q(715,655));S.ruin([[...HALL[1],9.2],[...e.at(4),8.6],[...e.at(e.long),8.4]],{thick:1.1,rough:.5,sunk:1});const n=face(Q(710,650),Q(432,705));S.ruin([[...n.at(0),8.2],[...n.at(7),7.6],[...n.at(n.long),8.8]],{thick:.9,rough:.6,sunk:1,holes:[[1,4,COURT,1.4,1.9,true]]})
    S.ruin([[...HALL[1],8.4],[...Q(797,790),8]],{thick:1,rough:.3,sunk:2});ivy(face(HALL[1],Q(797,790)),.2,4.6,0,7.6,()=>.75,9)
    // The round turret begins half way up the corner.
    const [x,z]=Q(442,806);k.using({ink:STONE},()=>{k.cone(x,z,1.9,1.9,-1,11.1,14);const a=arc(x,z,1.88,0,360,12).reverse();S.ruin([...a,a[0]].map((c,i)=>[...c,11.3+(i%3)*.12]),{thick:.5,rough:.2,foot:11,sunk:.2})});loose('#8f8069',PLAIN,()=>k.lid(arc(x,z,1.5,0,360,14),11.12))
  })
  k.using(story(['Inner wall','Innere Mauer'],['The western wall carries a row of pointed arches on corbels, which once bore a walk for the guards.','Die westliche Mauer trägt eine Reihe spitzer Bögen auf Konsolen, die einst einen Wehrgang hielten.']),()=>{
    for(let i=1;i<WALL.length;i++){const a=WALL[i-1],b=WALL[i],f=face(a,b);S.ruin([[...a,8.9],[...b,8.9]],{thick:1.1,rough:0,sunk:2,holes:i===1?[[0,8.4,5.2,1.6,2.2,true]]:[]});S.ruin([[...f.at(0,.3),11.2],[...f.at(f.long,.3),11.2]],{thick:1.4,rough:.12,foot:8.85,sunk:0});frieze(f,8.9,{every:1.1,out:.32})}
    const n=face(Q(468,352),Q(375,350));S.ruin([[...n.at(0),10.8],[...n.at(n.long),11.2]],{thick:1.1,rough:.15,sunk:2});frieze(n,8.9,{every:1.1,out:.3})
    // The low range behind the wall, seen from the court.
    const q=turned([Q(392,362),Q(470,362),Q(492,694),Q(436,700)]);k.using({ink:'#c7b48f',kind:PLASTER},()=>k.solid(q,4,9.2));loose('#85807a',PLAIN,()=>k.solid(grow(q,.15),9.2,9.45));const o=face(Q(492,694),Q(470,362));m.dress(o.part(0,o.long,.03),[[COURT+.9,Array.from({length:7},(_,i)=>(i+.5)*o.long/7),win(1.1,1.5,{bars:[2,2,'#efe9dc']})]])
  })
  k.using(story(['Upper ward','Oberer Zwinger'],['A second wall with merlons and buttresses stands before the inner one. Below it the dry moat, about five metres deep, is a rose garden.','Vor der inneren Mauer steht eine zweite mit Zinnen und Strebepfeilern. Darunter liegt der etwa fünf Meter tiefe trockene Graben als Rosengarten.']),()=>{
    const top=[7.2,6.9,6.2];for(let i=1;i<3;i++){const f=face(MOAT[i-1],MOAT[i]);S.ruin([[...MOAT[i-1],top[i-1]],[...MOAT[i],top[i]]],{thick:.9,rough:.1,sunk:2,ink:i===1?'#ac8d70':STONE});if(i===1)for(let u=.7;u<f.long-.8;u+=2.5)k.using({ink:'#ac8d70'},()=>S.lump(f,u,u+1.5,6.6,7.9,.02,-.92));else{frieze(f,5.4,{every:1.4,out:.24})}
      if(i===1)for(const u of [.6,6,11.6,16.6]){k.using({ink:'#ac8d70'},()=>{const y=ground(...f.at(u,2))-1,w=.55,a=f.at(u-w,0),b=f.at(u+w,0),c=f.at(u-w,1.5),d=f.at(u+w,1.5);k.polygon([P(c,y),P(d,y),P(b,5.8),P(a,5.8)]);k.polygon([P(a,y),P(c,y),P(a,5.8)]);k.polygon([P(d,y),P(b,y),P(b,5.8)])})}}
    const n=face(Q(808,264),MOAT[0]);S.ruin([[...n.at(0),8.6],[...n.at(9),8.4],[...n.at(n.long),7.4]],{thick:.9,rough:.12,sunk:2,holes:[[0,5.7,COURT,2.6,2.2,true]]});S.ruin([[...Q(810,378),10.4],[...Q(640,376),10.2],[...Q(470,375),10.4]],{thick:.9,rough:.2,sunk:1,holes:[[0,5.3,COURT,2.4,2.9,true]]})
    const br=face(Q(677,262),Q(677,28)),w=1.7,y=COURT+.3;k.using({ink:STONE},()=>{for(const s of [-w,w+.45])S.lump(br,0,br.long,y-.5,y+.95,s,s-.45);S.lump(br,0,br.long,y-1,y,w,-w);for(const u of [0,5.6,11.2])S.lump(br,u,u+2,-1,y-.9,w,-w)});loose('#9b9184',PAVING,()=>k.lid(turned([br.at(0,w),br.at(br.long,w),br.at(br.long,-w),br.at(0,-w)]),y+.03))
    const o=[Q(25,295),Q(28,28),Q(940,28)],far=[[...Q(65,898),2.6],[...o[0],7],[...o[1],8.4],[...o[2],8.4]];for(let i=1;i<4;i++)S.ruin([far[i-1],far[i]],{thick:.7,rough:.1,sunk:2})
  })
  k.using(story(['Covered wall walk and south gate','Wehrgang mit Südtor'],['A wooden walk with a slate roof, built anew after old models, runs along the wall between moat and garden. The gate below it leads to the Rhine.','Ein nach altem Vorbild erneuerter hölzerner Wehrgang mit Schieferdach läuft über die Mauer zwischen Graben und Garten. Das Tor darunter führt zum Rhein.']),()=>{
    const A=[-20.2,28.5],B=Q(358,832),f=face(A,B),L=f.long,y=3.1;k.using({ink:'#b8a37f'},()=>S.ruin([[...A,5.1],[...B,5.1]],{thick:.7,rough:0,sunk:1.6,holes:[[0,L-9.4,-.6,2.2,2.5,true]]}));S.door(f.part(0,L,.02),L-9.4,ground(...f.at(L-9.4,1))-.1,1.05,2.5,{ink:'#4b3427',edge:'#8f7a5c',round:true})
    loose('#7a5940',WOOD,()=>{for(let u=3.4;u<L-1;u+=4.6)if(Math.abs(u-L+9.4)>2)S.lump(f,u-.75,u+.75,3.2,4.5,.06,-.05);S.lump(f,.2,L-.2,y-.2,y,-.6,-2.5);S.lump(f,.2,L-.2,y+.35,y+1,-2.4,-2.5);for(let u=.4;u<L;u+=2.1){k.beam(P(f.at(u,-2.4),y-.1),P(f.at(u,-2.4),5.1),.16);k.beam(P(f.at(u,-.7),y-1.3),P(f.at(u,-2.2),y-.2),.14)}})
    k.using({ink:'#55565a',kind:SLATE},()=>{const a=(u,o,h)=>P(f.at(u,o),h);R.up([a(-.2,.45,5),a(L+.1,.45,5),a(L+.1,-1.1,6.3),a(-.2,-1.1,6.3)]);R.up([a(-.2,-2.8,5),a(L+.1,-2.8,5),a(L+.1,-1.1,6.3),a(-.2,-1.1,6.3)])});loose('#5d4636',WOOD,()=>{for(const u of [0,L])k.polygon([P(f.at(u,.3),5.05),P(f.at(u,-2.7),5.05),P(f.at(u,-1.1),6.2)]);for(const u of [0,L])k.polygon([P(f.at(u,-2.7),5.05),P(f.at(u,.3),5.05),P(f.at(u,-1.1),6.2)])});ivy(f,6,10,-.4,3.6,(u,v)=>.7-v*.4,21)
  })
  k.using(story(['Lower ward and river wall','Unterer Zwinger und Rheinmauer'],['A garden ground lies between the castle and the river. A small harbour is said to have been nearby. The tow path runs along the foot of the wall.','Zwischen Burg und Strom liegt ein Garten. In der Nähe soll ein kleiner Hafen gewesen sein. Am Fuß der Mauer führt der Leinpfad entlang.']),()=>{
    const r=Q(385,1190),a=[...arc(...r,1.6,40,320,9)].reverse(),w=[Q(405,1186),Q(530,1168),Q(655,1150)],j=[Q(660,1150),Q(664,1214)],e=Q(1010,1100);S.ruin([[...Q(360,836),3.4],[...Q(372,1010),2.2],[...Q(382,1172),2.8]],{thick:.7,rough:.4,sunk:2});S.ruin(a.map((c,i)=>[...c,3+(i%3)*.3]),{thick:.55,rough:.4,sunk:2});S.ruin([[...w[0],2.6],[...w[1],1.7],[...w[2],2.4]],{thick:.7,rough:.35,sunk:3,holes:[[1,3,-1.4,.7,1.3],[1,5.6,-1.4,.7,1.3]]})
    k.using({ink:STONE},()=>{const g=face(...j);S.lump(g,-.4,g.long+.4,-5,3.4,.5,-1.4);S.lump(g,-.4,.8,3.3,4.7,.5,-1.4);S.lump(g,g.long-.8,g.long+.4,3.3,4.9,.5,-1.4);const s=face(Q(645,1220),Q(690,1212));m.dress(s.part(0,s.long,.1),[[.6,[1.4],{n:1,w:.3,h:1.2,gap:.1,kind:'slit',over:false,sill:false,deep:0,frame:[STONE,.04],bars:null}]])});S.ruin([[...j[1],1.1],[...Q(830,1158),.9],[...e,.9],[68,13,1]],{thick:.7,rough:.12,sunk:3})
    const g=face(j[1],e);loose('#3f6b57',PLAIN,()=>{for(let u=1.6;u<g.long;u+=2){k.beam(P(g.at(u,-.35),.8),P(g.at(u,-.35),2.1),.06)}for(const y of [1.3,1.7,2.1])k.beam(P(g.at(1.6,-.35),y),P(g.at(g.long,-.35),y),.045)})
    for(const [px,py,rr,h] of [[690,1120,2,3],[740,1130,1.6,2.4],[600,900,1.6,2.2],[660,930,1.8,2.4],[540,880,1.4,1.8],[480,1130,1.5,2]])bush(...Q(px,py),rr,h)
  })
  // Garden with roses, a bronze couple, seats and lanterns.
  const inks=['#c03a44','#e2a5b4','#e5c94c','#b8336a','#efe6da'];for(const [ax,az,bx,bz] of [[-3,24.5,7,20.5],[-1,28,8.5,24.5],[-12,-8,-7.5,5],[-15.5,-8.5,-11,4.5],[-23,-26,-12,-29],[-27,-10,-21,8]])for(let i=0;i<14;i++){const x=ax+(bx-ax)*((i*.618)%1),z=az+(bz-az)*((i*.383+.2)%1),y=ground(x,z);bush(x,z,.42,.8,'#557338',y-.1);loose(inks[i%5],LEAVES,()=>{for(const [a,b] of [[.2,.1],[-.18,.2],[.05,-.24]])k.cone(x+a,z+b,.12,.09,y+.6,y+.74,6)})}
  loose('#6e5a3f',PLAIN,()=>{for(const [x,z] of [[9.4,22.6],[10.3,22.2]]){const y=ground(x,z);k.cone(x,z,.3,.16,y,y+1,8);k.cone(x,z,.2,.16,y+1,y+1.45,8);k.cone(x,z,.13,.11,y+1.45,y+1.75,8);k.cone(x,z,.3,.3,y+1.68,y+1.74,8)}});p.person(-14,40,120,{coat:'#7d4a4a'});p.person(-15,41,120,{coat:'#4f6a86'});p.person(6,41.6,70,{coat:'#5b6b50'})
  const tree=(c,h,ink)=>p.tree(...c,{kind:'crown',h,ink});tree([20.5,-10.7],17,'#6b8040');tree(Q(842,945),11.5,'#4a6a30');tree(Q(1000,975),12,'#56743a');tree(Q(1015,860),14,'#4f6d34');for(const [x,z] of [[56,-6],[58,-18],[55,-30],[62,4]])tree([x,z],12,'#4f6d34');for(let i=0;i<9;i++)tree([-26-i*4.6+(i%2)*2,42+i*2.7+(i%2)*4.4],8.5,i%2?'#6f8a45':'#64803c')
}
export const castle=inValley(town,{river:-5.8},{
  id:'eltville',name:['Eltville Castle','Kurfürstliche Burg Eltville'],place:['Eltville, Germany','Eltville, Deutschland'],spot:[8.12255,50.0248],zero:84,office:'ie',park:70,reach:120,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  // The satellite sees roofs and trees: court, wards, moat, garden and tow path are set by hand.
  // The first ring counts. The mesh of the land is coarse, so high ground ends a little behind its walls.
  level:[
    [[[-64,44],[-20,26.6],[8,12.6],[12.6,19],[17,34],[33,28],[36,31],[56,17.5],[72,8],[90,2],[84,14],[60,32],[38,43],[10,56],[-46,88],[-70,74]],(x,z)=>Math.max(-3.5,Math.min(-.8,-.8-(x*.52+z*.854-37)*.24))],
    [[MOAT[2],Q(440,770),Q(722,735),Q(780,820),Q(960,835),[66,0],[74,7],[56,19],[36,32],[33,29],[17,35]],-.4],
    [grow(turned([Q(806,130),Q(945,130),Q(975,690),Q(790,700),HALL[1],HALL[0],WALL[1],WALL[0],Q(470,376),Q(806,378)]),-1.4),COURT],
    [grow(turned([MOAT[0],Q(850,262),Q(850,640),Q(722,700),HALL[0],MOAT[2],MOAT[1]]),-2),5],
    [[Q(24,26),Q(850,26),Q(850,700),HALL[1],MOAT[2],[-20.2,28.5]],1.6]],
  clear:(x,z)=>x>-40&&x<72&&z>-50&&z<34-x*.45+14||x>-75&&x<=-20&&z>28&&z<84,mini:{view:[[28,12,0],215,14,100],foot:0},
  soil:{uGrass:'#6d8442',uDry:'#97865f',uSoil:'#94795c',uRock:'#857a69',uTree:'#4f6533',uPath:'#c0b08f',uWater:'#50695c'},
  look:{wall:[STONE,RUBBLE]},more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground,p)),
  about:['The ground plan is that of Ferdinand Luthmer of 1902, laid on the map of today. The tower is 24 metres high, as the town gives it, and all other heights are read off photographs against it, to about one metre. There is no open survey for this castle: levels of court, moat and garden are estimated, and so are the sides of the wings towards the court.','Der Grundriss ist der von Ferdinand Luthmer von 1902, auf die heutige Karte gelegt. Der Turm ist 24 Meter hoch, wie die Stadt angibt, alle anderen Höhen sind auf Fotografien an ihm abgelesen, auf etwa einen Meter. Eine offene Vermessung gibt es für diese Burg nicht: Die Höhen von Hof, Graben und Garten sind geschätzt, ebenso die Hofseiten der Flügel.'],
  stages:[[2025,['Today','Heute'],['The tower and the east wing stand, the hall is a ruin and the moat a rose garden.','Turm und Ostflügel stehen, der Palas ist Ruine und der Graben ein Rosengarten.']]],
  home:[[30,11,6],222,8,82],
  sights:[[['From the Rhine','Vom Rhein'],[36,12,12],152,3,78],[['Top of the tower','Turmkrone'],[42,25,1],232,-4,24],[['Hall and round turret','Palas und Rundturm'],[20,6,10],218,6,34],[['Walls above the rose garden','Mauern über dem Rosengarten'],[2,6,-4],268,14,42],[['Court','Burghof'],[26,10,-8],318,30,50],[['From above','Von oben'],[26,6,-2],205,55,125]],
  story:[
    ['An older castle was destroyed in the toll war of 1301. The new one was the residence of the archbishops and electors of Mainz for about 150 years, until they moved to the Martinsburg in Mainz in 1480.','Eine ältere Burg wurde 1301 im Zollkrieg zerstört. Die neue war etwa 150 Jahre lang Residenz der Erzbischöfe und Kurfürsten von Mainz, bis sie 1480 in die Mainzer Martinsburg zogen.'],
    ['In 1465 archbishop Adolf of Nassau made Johannes Gutenberg, the printer, a member of his court. The honour is thought to have been given in this tower.','1465 nahm Erzbischof Adolf von Nassau den Drucker Johannes Gutenberg in seinen Hofstaat auf. Die Ehrung soll in diesem Turm stattgefunden haben.'],
    ['Swedish troops destroyed the castle in 1635. Only the tower survived. The town has owned it since 1936 and keeps a small museum for Gutenberg in it.','Schwedische Truppen zerstörten die Burg 1635. Nur der Turm blieb erhalten. Seit 1936 gehört sie der Stadt, die im Turm eine kleine Gutenberg-Ausstellung zeigt.']],
  sources:[['Stadt Eltville: Burgrundgang (2024)','https://eltville.de/pdf-dokumente/freizeit-tourismus/erleben-entdecken/sehenswuerdigkeiten/folder-burgrundgang-neue-version-2024.pdf?cid=9op'],['Burgenwelt: Eltville','https://burgenwelt.org/deutschland/eltville/Burgenwelt-Eltville-Deutschland.pdf']]
})
