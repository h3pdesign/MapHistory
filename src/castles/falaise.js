import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,turned} from './valois.js'
import {area,ASHLAR,CLOTH,DARK,EARTH,frame,GLASS,grow,IRON,LEAVES,outline,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'
import {chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is the middle of the court, 152 m above the sea.
const STONE='#dcd6c6',PALE='#e2dccf',ROUGH='#c3bba9',INFILL='#b0a695',DARKER='#a0978a',GOLD='#d2c5a6',TRIM='#e2d9c4',CONCRETE='#b9b8b1',PANEL='#979ea2',GRASS='#71874a',ROCK='#a59a90'
const BARE=[[[-104,-40],[-96,-56],[-80,-64],[-56,-68],[-20,-48],[10,-42],[40,-38],[54,-44],[58,-60],[70,-64],[88,-50],[104,-44],[122,-28],[130,-6],[134,6],[118,22],[100,34],[60,42],[8,48],[-20,52],[-56,58],[-66,62],[-74,54],[-84,20],[-96,-14]]]
const K=turned(-68,-41,69),{P,F}=K,TALBOT=[-76.8,-11.8]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r

// Walls around the court, seen from outside from right to left: [x, z, top].
const WEST=[[-91.4,-21.6,-.4],[-89.6,-15,-5.6],[-84.6,3,-7.4],[-82.6,11,-6.8],[-77.6,18,-6.6],[-73.8,28,-7],[-70.2,38.4,.8],[-67.4,46,2.1],[-67,50,2.2]]
const SOUTH=[[-61,53.4,2],[-52,51.4,2.1],[-44.2,49.8,2.4],[-43.8,45.8,2.3],[-30,45.8,2.2],[-24.6,45.5,1.6],[-15,44.5,1],[-4,43.6,.5],[7,42.4,-.6],[20,40.4,-.9],[54,35.4,-1.3],[70,33.2,-1.8],[85,30.4,-2.3],[94,27.6,-2.3],[105,22,-3],[115,17.2,-2.6],[122,12.8,-1.2],[128.4,7.2,.8]]
const EAST=[[118.4,-9,1.5],[118.2,-13,3.3],[117.6,-20,3],[114.4,-25.6,-1.2],[107,-31.4,-.4],[98.4,-36,.8],[90,-40.4,.5],[83.4,-42.8,.4],[76,-47.6,-.8],[69,-52.2,-1]]
const NORTH=[[57.4,-38,5.7],[50,-34.6,5.6],[41,-30.2,5.3],[36,-28,6.6],[26,-29.2,6.3],[16,-31.2,6.4]],GAP=[[10.6,-32.6,5.6],[6,-33.4,4.4],[1,-34.2,5.2],[-4,-35,4.8],[-8,-35.8,3.4]]
const FRONT=[[-12.8,-38.2,2.8],[-20,-41.2,3],[-28,-46,3.8],[-35,-50.2,4.4],[-44.6,-52.6,5.4],[-49,-55.4,3.4],[-53,-58.8,1.8],[-57.2,-62.4,1.6],[-60.4,-61,1.2],[-60,-57,3]]

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:'#777c80',metal:'#5b5f60'}),r=ruins(k,ground),t=tools(k,m,r,ground)
  keep(k,m,t);entrance(k,m);talbot(k,m);walls(k,m,r,t);gate(k,m,r,t);court(k,m,r,t,p);rocks(k,r,ground,p)
})}

function tools(k,m,r,ground){
  const {loose,block}=m
  /** A wall of one piece along a path, its outer line given; the inner side follows at `thick` metres. */
  const strip=(path,thick,{lift=0,out=0,...own}={})=>{
    const n=path.map((_,i)=>{const e=[i-1,i].filter(j=>j>=0&&j<path.length-1).map(j=>{const a=path[j],b=path[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),[a,b]=e.length>1?e:[e[0],e[0]],q=Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]})
    const line=o=>path.map(([x,z],i)=>[x+n[i][0]*o,z+n[i][1]*o])
    r.wall(pos([...line(-out),...line(thick).reverse()]),path.map(([x,z,y])=>[x,z,y+lift]),{rag:.18,step:1.6,...own})
  }
  /** The same with a walk behind a breastwork. */
  const rampart=(path,{thick=2,breast=1.15,...own}={})=>{strip(path,thick,{lift:-breast,rag:.05,...own});strip(path,.55,{rag:.16,foot:path.map(([x,z,y])=>[x,z,y-breast-.4]),step:1.4})}
  /** A round tower open at the top: leaning foot, shaft and a broken rim. holes: [bearing, y, w, h, kind]. */
  const drum=(x,z,rad,y0,y1,{out=.5,low=(y0+y1)/2,thick=1.3,floor=y1-1.4,rag=.25,holes=[],rings=[]}={})=>{
    const R=round(x,z,rad,36),w=holes.map(([b,y,a=.25,h=1.4,kind='rect'])=>[side(x,z,rad,b,1).at(.5),y,kind,a,h,.7,'dark'])
    k.solid(R,y0,low,{out,openings:w});k.solid(R,low,floor,{openings:w,top:['#b8ad97',PAVING]})
    r.wall(R,y1,{rag,step:1.1,foot:floor-.3,inner:[round(x,z,rad-thick,28)]})
    loose(TRIM,PLAIN,()=>{for(const y of rings)k.cone(x,z,rad+.12,rad+.02,y,y+.22,36)})
  }
  return {strip,rampart,drum,block,ground}
}

/** Lights with round heads as openings, with a frame. */
const twin=(m,f,u,y,h=1.9,w=.62,own={})=>m.lights(f,u,y,{n:2,w,h,gap:.26,over:false,kind:'round',deep:.6,back:'pane',ink:TRIM,...own})

function keep(k,m,t){
  const {loose,block}=m
  const box=(u0,v0,u1,v1)=>pos(K.box(u0,v0,u1,v1)),panel=(f,u0,u1,y0,y1,ink,kind=RUBBLE,o=.03)=>k.using({ink,kind,loose:true},()=>block(f,u0,u1,y0,y1,o,-.05))
  /** A flat buttress with a step at both sides, leaning out at its foot. */
  const strip=(f,u,w,y0,y1,out=.85)=>{for(const [a,o] of [[w,out*.55],[w-.7,out]])k.solid(pos([f.at(u-a/2,-.1),f.at(u+a/2,-.1),f.at(u+a/2,o),f.at(u-a/2,o)]),y0+4,y1);k.solid(pos([f.at(u-w/2-.05,-.1),f.at(u+w/2+.05,-.1),f.at(u+w/2+.05,out),f.at(u-w/2-.05,out)]),y0-2,y0+4,{out:.35})
    loose(TRIM,PLAIN,()=>block(f,u-w/2-.02,u+w/2+.02,10.85,11.1,out+.1))}
  /** A tight roof of white cloth over a hall, drawn up along ridges [u0, u1, v]. */
  const tent=([u0,v0,u1,v1],y,high,ridges,sag=2.6)=>{
    const n=26,h=(u,v)=>{let q=0;for(const [a,b,c] of ridges){const d=Math.hypot(Math.max(0,a-u,u-b),(v-c));q=Math.max(q,Math.exp(-d/sag))}const e=Math.min(1,Math.min(u-u0,u1-u,v-v0,v1-v)/1.2+.02);return y+high*q*e+.12*Math.min(1,e)},q=(i,j)=>{const u=u0+(u1-u0)*i/n,v=v0+(v1-v0)*j/n;return at(P(u,v),h(u,v))}
    k.using({ink:'#f1f1ee',kind:CLOTH,loose:'roof'},()=>{for(let i=0;i<n;i++)for(let j=0;j<n;j++)k.quad(q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j))})
    loose('#9da2a4',IRON,()=>{for(const [a,b,c] of ridges)k.beam(at(P(a,c),y+high+.08),at(P(b,c),y+high+.08),.12)})
  }
  k.using(story(['Great keep','Großer Wohnturm'],['Built around 1123 under Henry I of England, duke of Normandy. Flat buttresses climb the walls. The lower floor has no windows; the rooms of the duke lay above it. The white roof of cloth is modern.','Um 1123 unter Heinrich I. von England, Herzog der Normandie, gebaut. Flache Strebepfeiler laufen an den Mauern hoch. Das untere Geschoss hat keine Fenster, darüber lagen die Räume des Herzogs. Das weiße Dach aus Tuch ist modern.']),()=>{
    const A=[[-12.7,-11.3],[13.6,-11.3],[13.6,9.4],[14.2,9.4],[14.2,17],[4.2,17],[4.2,11.6],[-12.7,11.6]],ring=pos(A.map(q=>P(...q)))
    const N=F(13.6,-11.3,-12.7,-11.3),W=F(-12.7,-11.3,-12.7,11.6),S=F(-12.7,11.6,4.2,11.6),T=F(4.2,17,14.2,17),E=F(14.2,17,14.2,9.4),B=F(13.6,9.4,13.6,-11.3)
    const n=u=>13.6-u,W1=[...[3.1,-2.7,-8.4].flatMap(u=>twin(m,N,n(u),11.5,2.1,.8)),...[8.9,3.1,-2.7,-8.4].map(u=>[N.at(n(u)),7.4,'slit',.22,1.5,.6]),...m.lights(W,8,12.4,{n:1,w:1,h:2.2,deep:.6}),...m.lights(W,11,12.6,{n:1,w:.55,h:1.1,deep:.5}),[W.at(21.2),14.1,'round',1.1,2.1,.7,'dark']]
    const W2=[...twin(m,S,5.3,11.5,2.3,.75),[S.at(5.3),6.2,'slit',.2,1.4,.6],[T.at(3.9),12.6,'slit',.18,1.8,.6],[T.at(3.9),6.6,'slit',.18,1.5,.6],[E.at(1.6),12.8,'slit',.2,1.7,.6],[E.at(6.6),4.9,'round',1.1,2.2,.6,'dark'],[B.at(5),12.2,'slit',.24,1.7,.6],[B.at(9),12.2,'slit',.24,1.7,.6],[B.at(16.4),13.2,'round',.8,1.5,.6,'dark']]
    k.solid(ring,-9,11,{out:.12,openings:[...W1,...W2]});k.solid(ring,11,16.5,{openings:[...W1,...W2],top:['#b9b3a5',PAVING]});k.band(ring,0,k.lengthOf(ring),-1.25,0,16.4,17.75)
    loose(TRIM,PLAIN,()=>{k.band(ring,0,k.lengthOf(ring),-.05,.16,10.9,11.14);k.band(ring,0,k.lengthOf(ring),-1.33,.08,17.7,17.88)})
    // Buttresses, and between them panels of rough stone where the face has gone
    for(const u of [6,.2,-5.6])strip(N,n(u),2.5,-6,16.8);strip(N,n(12.2),3.4,-6,17.7,1);strip(N,n(-11.9),3.6,-6,17.7,1)
    for(const [a,b] of [[7.4,10.4],[1.6,4.6],[-4.2,-1.2],[-10,-7]]){panel(N,n(b),n(a),6.4,10.6,INFILL);panel(N,n(b),n(a),-5.6,-2.6,DARKER);panel(N,n(b),n(a),14.1,17.4,ROUGH);loose('#2c261f',DARK,()=>block(N,n((a+b)/2)-.12,n((a+b)/2)+.12,7.5,8.9,.05));loose(PALE,PLAIN,()=>{for(const s of [-1,1])block(N,n((a+b)/2)+s*.32-.2,n((a+b)/2)+s*.32+.2,7.2,9.4,.05)})}
    strip(W,2,4.2,-6,17.7,1);panel(W,4.2,12.6,11.2,17.6,'#e6d8c4',ASHLAR);panel(W,4.2,7.4,-4,10.8,'#e6d8c4',ASHLAR);panel(W,12.6,20,11.6,17.4,ROUGH)
    loose('#363e45',GLASS,()=>{for(const [u,y,w,h] of [[8,12.4,1,2.2],[11,12.6,.55,1.1]])k.polygon(outline('round',w,h).map(([a,b])=>at(W.at(u+a,.06),y+b)));});loose('#2c261f',DARK,()=>k.polygon(outline('round',.7,2.2).map(([a,b])=>at(W.at(21.2+a,.04),14.1+b))))
    strip(S,1.5,3,-1,17.7);strip(S,9.4,3.3,-1,17.7,1);panel(S,3.4,4.1,2,17,ROUGH);panel(S,3.8,6.9,3.6,6,DARKER);panel(S,3.6,7.4,14,17.4,ROUGH);panel(S,11.4,16.2,11.4,17.3,ROUGH);panel(S,11.4,16.2,3.4,10.6,INFILL)
    strip(T,1,2,0,17.7,.7);strip(T,8.1,3.8,0,17.7,.8);panel(T,2.2,6,4.2,10.6,INFILL);panel(T,2.2,6,11.4,17.4,ROUGH);panel(T,2.2,6,0,2.6,DARKER)
    loose('#2c261f',DARK,()=>{for(const y of [6.6,12.6])block(T,4,4.18,y,y+1.6,.06)})
    panel(B,.2,17.2,11.5,17.4,ROUGH);strip(B,18.9,3.4,-3,17.7,.6);loose('#2c261f',DARK,()=>{for(const u of [5,9])block(B,u-.12,u+.12,12.6,14.3,.06)})
    // Gargoyles, and the holes that the scaffolding left
    loose('#6e675b',PLAIN,()=>{for(const [f,u] of [[T,1.9],[T,6],[S,7.2],[N,3.2],[N,9],[N,14.8],[N,20.4]])k.beam(at(f.at(u,-.1),16.2),at(f.at(u,1.25),16.1),.24,.2)})
    loose('#4b4338',DARK,()=>{for(const [f,us] of [[N,[4.2,9.9,15.6,21.4]],[T,[7,9.2]],[E,[1,3,5.4]],[S,[8.6,10.2]],[B,[18.2,19.8]]])for(const u of us)for(let y=2;y<16;y+=1.75){const o=(f===N?.02:f===T?.82:f===S?1.02:f===B?.62:.02);block(f,u-.09,u+.09,y,y+.18,o,o-.1)}})
    tent([-11.4,-10,11.6,8.7],17,3.3,[[-4.6,6,-4.4],[-5.6,6.6,3.6]]);k.using({ink:'#a9b1b2',kind:GLASS,loose:true},()=>k.lid(box(5.6,9.2,12.8,15.6),16.75))
    k.using({ink:STONE},()=>k.solid(round(...P(12,-9.9),1.3,18),16.4,18.1))
  })
  k.using(story(['Small keep','Kleiner Wohnturm'],['Built onto the great keep in the middle of the 12th century. It holds further rooms.','In der Mitte des 12. Jahrhunderts an den großen Wohnturm angebaut. Er enthält weitere Räume.']),()=>{
    const ring=box(-27.2,-1.1,-12.6,9.4),W=F(-27.2,-1.1,-27.2,9.4),S=F(-27.2,9.4,-12.6,9.4),N=F(-12.6,-1.1,-27.2,-1.1)
    const w=[...twin(m,W,3.1,7,2.6,.55),...twin(m,W,7.4,7,2.6,.55),...twin(m,S,4.6,7.6,2,.6),...twin(m,N,10.6,6.8,2,.6),[S.at(7.6),2.5,'slit',.18,1.3,.5]]
    k.solid(ring,-8,0,{out:.9});k.solid(ring,0,12.2,{openings:w,top:['#b9b3a5',PAVING]});k.band(ring,0,k.lengthOf(ring),-1,0,12.1,13.3)
    loose(TRIM,PLAIN,()=>{k.band(ring,0,k.lengthOf(ring),-.05,.14,5.6,5.82);k.band(ring,0,k.lengthOf(ring),-1.05,.1,13.25,13.42)})
    for(const u of [.75,9.75])for(const y0 of [0])k.solid(pos([W.at(u-.75,-.1),W.at(u+.75,-.1),W.at(u+.75,.3),W.at(u-.75,.3)]),y0,13.2);k.solid(pos([S.at(7.4,-.1),S.at(8.6,-.1),S.at(8.6,.35),S.at(7.4,.35)]),-6,13.2)
    panel(W,3.6,7,-1,3,INFILL,RUBBLE,.06);tent([-26.2,-.2,-13.2,8.4],12.9,2.4,[[-21,-18.6,4]],2.2)
    k.using({ink:PALE},()=>{const c=box(-19.4,-4.6,-13.4,-1);k.solid(c,-9,11.2,{openings:[[F(-13.4,-4.6,-19.4,-4.6).at(4.6),4,'slit',.18,1.2,.4],[F(-13.4,-4.6,-19.4,-4.6).at(5),-4.2,'round',.6,1.2,.6,'dark']],top:['#b9b3a5',PAVING]});loose(TRIM,PLAIN,()=>{k.band(c,0,k.lengthOf(c),-.05,.12,1.6,1.82);k.band(c,0,k.lengthOf(c),-.5,.08,11.2,11.5)})})
  })
  k.using({...story(['Passage to the round tower','Gang zum Rundturm'],['A high wall with a passage in it joins the keeps to the round tower. Visitors step out onto its top.','Eine hohe Mauer mit einem Gang verbindet die Wohntürme mit dem Rundturm. Oben können Besucher hinaustreten.']),ink:'#cdbf9f'},()=>{
    const c=pos([[-80.6,-25.6],[-75.2,-27.6],[-74.4,-17],[-79.6,-16]]),e=face([-74.4,-17],[-75.2,-27.6]),w=face([-80.6,-25.6],[-79.6,-16])
    k.solid(c,-11,13,{out:.3,openings:[[e.at(5),6.4,'rect',1.2,.28,.6],[e.at(5.4),1,'rect',.8,.25,.6],[w.at(4),7,'rect',.9,.3,.6]],top:['#c4bba8',PAVING]});for(const f of [e,w])k.solid(pos([f.at(1.6),f.at(f.long-.6),f.at(f.long-.6,-.5),f.at(1.6,-.5)]),12.9,13.9)
  })
}

/** The entrance of concrete, steel and glass that stands where the eastern front works were lost. */
function entrance(k,m){
  const {loose,block}=m,box=(u0,v0,u1,v1)=>pos(K.box(u0,v0,u1,v1)),paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  k.using(story(['New entrance','Neuer Eingang'],['The eastern front of the keep was lost. In the last restoration the architect Bruno Decaris set grey blocks here, plainly of our time, that give access to the keep.','Die Ostseite des Wohnturms war verloren. Bei der letzten Restaurierung setzte der Architekt Bruno Decaris hier graue Blöcke, deutlich aus unserer Zeit, durch die man in den Wohnturm gelangt.']),()=>{
    const slab=(u0,v0,u1,v1,y0,y1)=>{const c=box(u0,v0,u1,v1);paint(PANEL,PLAIN,()=>k.solid(c,y0,y1));loose('#747c81',PLAIN,()=>{for(let y=y0+1.6;y<y1-.5;y+=1.6)k.band(c,0,k.lengthOf(c),-.05,.025,y,y+.07)})}
    slab(17.4,-6,20.2,.2,-2,14.5);slab(17.6,7.8,19.6,10,2,13.6)
    const f=F(20.2,.2,20.2,-6),s=F(17.4,.2,20.2,.2);loose('#747c81',PLAIN,()=>{block(f,3.05,3.13,-1,14.4,.03);block(s,1.4,1.46,2,14.4,.03)});loose('#2a2f33',DARK,()=>{for(const u of [1.5,4.6])block(f,u,u+.12,11,12.2,.04)})
    paint(CONCRETE,PLAIN,()=>{
      // Upright folds of concrete between the two blocks
      for(let i=0;i<7;i++){const v=.3+i*.86;k.solid(pos([P(16.6,v),P(17.9,v+.1),P(17.4,v+.86),P(16.6,v+.86)]),3,i===1?12.6:i===0?13.2:9.6-(i>4?.5:0))}
      k.solid(box(13.4,-5.6,17.5,.3),2,10.6);k.solid(box(13.4,.3,16.7,6.2),2,8.6);k.solid(box(13.7,-3,17.5,-1),10.5,11.6);k.solid(box(15.2,9.9,17.6,11.3),8.2,11.6);k.solid(box(16,10.1,16.8,11.1),7.4,8.3);k.solid(box(13.4,8,15,9.2),3,12.4)
      k.solid(box(16.8,.9,17.5,1.9),3,12.8);k.solid(box(16.8,3.4,17.4,3.9),3,11.8)
    })
    paint('#c9c8c0',PLAIN,()=>k.solid(box(17.8,-7.2,19.4,-5.9),7.6,11.8))
    loose('#24282b',DARK,()=>{const g=F(16.75,7.8,16.75,6.2);block(g,0,1.6,4.4,9.2,.03,-3)})
    // Banners with the arms of England, Normandy and France
    const b=F(17.95,7.7,17.95,1.9);for(let i=0;i<6;i++){const u=.1+i*.96,red=[1,2,3].includes(i);loose(red?'#b3332c':'#2e4d86',CLOTH,()=>{k.polygon([[0,1.55],[0,.5],[.4,0],[.8,.5],[.8,1.55]].map(([a,y])=>at(b.at(u+a,.05),10.1+y)));k.polygon([[.8,1.55],[.8,.5],[.4,0],[0,.5],[0,1.55]].map(([a,y])=>at(b.at(u+a,.03),10.1+y)))});loose('#dfb84a',CLOTH,()=>{for(const [a,y] of red?[[.2,1.1],[.2,.6]]:[[.14,1.15],[.5,1.15],[.32,.6]])block(b,u+a,u+a+(red?.4:.16),10.1+y,10.1+y+.22,.07,.05)})}
    loose('#5f676c',IRON,()=>{k.beam(at(b.at(0,.04),11.7),at(b.at(5.8,.04),11.7),.07);const q=(v,o,y)=>at(P(18+o,v),y);k.beam(q(6.4,0,9.2),q(5.2,3.6,8.6),.16,.3);k.beam(q(6.4,0,7.4),q(5.2,3.6,8.5),.1);k.beam(q(5.2,3.6,8.6),q(5.2,3.6,7.2),.07)})
  })
}

function talbot(k,m){
  const {loose}=m,[X,Z]=TALBOT,R=6.55
  k.using(story(['Talbot tower','Talbotturm'],['King Philip II of France had this round tower begun in 1207, after he had taken Normandy, as a sign of his power. It is about 37 metres high.','König Philipp II. von Frankreich ließ diesen Rundturm 1207 beginnen, nachdem er die Normandie erobert hatte, als Zeichen seiner Macht. Er ist etwa 37 Meter hoch.']),()=>{
    // Openings as [bearing, foot, wide, high]
    const slits=[[122,12.6,.18,2],[110,5,.18,2.2],[140,-.6,.18,2.6],[200,12,.18,2],[215,3,.18,2.2],[258,11,.18,2],[272,2,.18,2.2],[300,9,.18,1.8]],wins=[[163,14.4,.8,1],[137,9.8,.9,1.1],[226,18.4,.7,1.1],[285,17.6,.7,1.1]],open=[...slits.map(([b,y,w,h])=>[b,y,'slit',w,h,.7]),]
    k.solid(round(X,Z,R+.25,48),-14,-6.6,{out:.55});k.cone(X,Z,R+.25,R+.02,-6.6,-6.1,48);k.solid(round(X,Z,R,48),-6.6,23.6,{openings:open,centre:[X,Z]})
    loose(TRIM,PLAIN,()=>{for(const [y,h] of [[-6.55,.3],[8,.26],[19,.22],[21.6,.24]])k.cone(X,Z,R+.14,R+.02,y,y+h,48)})
    loose(TRIM,PLAIN,()=>{for(const [b,y,w,h] of wins){const f=side(X,Z,R,b,2);k.using({ink:'#2b2620',kind:DARK},()=>m.block(f,1-w/2,1+w/2,y,y+h,.05));m.block(f,1-w/2-.12,1-w/2,y-.1,y+h+.1,.1);m.block(f,1+w/2,1+w/2+.12,y-.1,y+h+.1,.1);m.block(f,1-w/2-.12,1+w/2+.12,y+h,y+h+.14,.1)}})
    // The window with a stone cross and the tall one beside it, under the crown
    for(const [b,y,w,h,cross] of [[97,19.3,1.35,1.75,1],[134,21.9,.7,1.6,0]]){const f=side(X,Z,R,b,3),c=1.5;loose('#2b2f33',DARK,()=>m.block(f,c-w/2,c+w/2,y,y+h,.06));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])m.block(f,c+s*(w/2+.09)-.09,c+s*(w/2+.09)+.09,y-.1,y+h+.1,.13);m.block(f,c-w/2-.18,c+w/2+.18,y+h,y+h+.18,.13);m.block(f,c-w/2-.18,c+w/2+.18,y-.18,y,.15);if(cross){m.block(f,c-.07,c+.07,y,y+h,.12);m.block(f,c-w/2,c+w/2,y+h*.55,y+h*.55+.13,.12)}})}
    const ring=round(X,Z,R,48);k.corbels(ring,23,{out:.66,high:1.55,wide:.38,every:.86});loose('#3a332b',DARK,()=>k.band(ring,0,k.lengthOf(ring),-.02,.03,23.4,24.5))
    const C=round(X,Z,R+.68,48);k.solid(C,24.5,24.9,{top:['#c4bba8',PAVING]});k.band(C,0,k.lengthOf(C),-.55,0,24.85,27.2);loose(TRIM,PLAIN,()=>k.band(C,0,k.lengthOf(C),-.62,.08,27.15,27.35))
    k.solid(round(X,Z,5.5,40),24.8,25.3);k.using({ink:'#a8a7ab',kind:PLAIN},()=>k.cone(X,Z,5.45,.2,25.3,26.3,40));loose('#6f7276',PLAIN,()=>k.cone(X,Z,.5,.3,26.1,26.8,10))
    const [a,b]=[X-1.4,Z-4.6];k.using({ink:PALE},()=>k.solid(round(a,b,1.15,16),24.8,26.9));k.using({ink:'#77767a',kind:SLATE},()=>k.cone(a,b,1.25,.05,26.9,27.5,16))
    loose('#6e675b',PLAIN,()=>{for(const g of [35,80,125,170,215,260,305]){const s=side(X,Z,R,g,1);k.beam(at(s.at(.5),24),at(s.at(.5,1.7),23.9),.24)}})
    // The flag of Normandy: two leopards on red
    const [u,v]=[X+1.6,Z-4.2];loose('#cfd0cd',IRON,()=>k.cone(u,v,.07,.04,24.9,32,6));loose('#c4302a',CLOTH,()=>{const q=(a,y)=>[u-a*.75,y+Math.sin(a*2)*.1,v+a*.65],Q=[q(0,30),q(2.6,29.8),q(2.6,31.5),q(0,31.7)];k.quad(...Q);k.quad(...Q.reverse())})
    loose('#e0b23a',CLOTH,()=>{for(const y of [30.2,31])for(const o of [.03,-.03]){const q=(a,e)=>[u-a*.75+o,y+e,v+a*.65+o],Q=[q(.6,0),q(2,-.02),q(2,.42),q(.6,.44)];o<0?k.quad(...Q):k.quad(...Q.reverse())}})
  })
}

function walls(k,m,r,{strip,rampart,drum}){
  const {loose}=m
  // `loose`: the small picture on the map shows only the keep, its forecourt and the round tower.
  k.using({loose:true,...story(['Curtain wall','Ringmauer'],['The wall around the lower court is partly from the 12th century. Half-round towers of the 12th and 13th centuries strengthen it, and it was changed again in the 15th.','Die Mauer um den unteren Hof stammt teils aus dem 12. Jahrhundert. Halbrunde Türme des 12. und 13. Jahrhunderts verstärken sie, im 15. wurde sie noch einmal verändert.']),ink:GOLD,kind:RUBBLE},()=>{
    const foot=(path,y)=>path.map(([x,z],i)=>[x,z,Array.isArray(y)?y[Math.min(i,y.length-1)]:y])
    rampart(SOUTH,{thick:2.1,foot:foot(SOUTH,[-7,-8,-8,-8,-9,-9.6,-10.6,-12,-14,-15,-15.6,-16,-16.6,-17,-17,-17,-17,-15])})
    k.using({ink:ROUGH},()=>strip(WEST,1.5,{rag:.4,foot:foot(WEST,[-9,-14,-21,-21,-19,-17,-14.4,-14,-14])}))
    strip([[-70.2,38.4,1.2],[-61.6,37.8,1]],1.2,{rag:.3,foot:-8});k.using({ink:ROUGH},()=>strip([[-60.8,41,1],[-66.4,29,-2.6]],.9,{rag:.4,foot:-6}))
    rampart(EAST.slice(0,3),{thick:2.4,foot:-9.6});for(const l of [EAST.slice(2,5),EAST.slice(4,7),EAST.slice(6)])rampart(l,{thick:2.2,foot:foot(l,-9.4)})
    strip([[62.6,-51.6,0],[60,-46,-.2],[56.8,-38.6,.8]],1.6,{rag:.3,foot:-10})
    k.using({ink:ROUGH},()=>{strip(NORTH,1.3,{rag:.5,foot:foot(NORTH,[-8,-8,-7,-6,-4,-4]),windows:[[22,-30,3,.8,1.1,'rect','dark'],[28.6,-28.9,3.2,.8,1.1,'rect','dark'],[47,-33,2.6,.8,1.1,'rect','dark']]});r.wall(pos([[56.4,-39],[59.4,-39.6],[59.8,-37.2],[57,-36.4]]),[[57,-38,9.4],[59.4,-38.4,7.2]],{rag:.7,step:.8,foot:-6});strip(GAP,1.2,{rag:.7,foot:foot(GAP,[-3,-6,-7,-7,-5]),windows:[[1,-34.2,2.4,1.5,2,'round']]})})
    k.using({ink:ROUGH},()=>{strip(FRONT,1.3,{rag:.25,foot:foot(FRONT,[-5,-5,-5,-5,-6,-7,-8,-8.6,-8.6,-8])});strip([[-60.6,-56.4,3],[-60.4,-61.4,1.4]],1,{foot:-8})})
    k.using({ink:PALE,kind:ASHLAR,loose:false},()=>{const S=[[-49.4,-31.6,5.4],[-42,-32.8,5.4],[-36,-33.6,5.2],[-30,-33.4,4.9],[-24,-32.6,4.5],[-18,-31.4,4],[-13,-30.4,3.8]];strip(S,1.1,{rag:.12,foot:foot(S,[-1,-2,-2.6,-3,-3.6,-4.4,-5.6])})})
  })
  const name=story(['Round towers','Rundtürme'],['Many round and half-round towers stand along the walls. Narrow slits in them allowed archers to cover the foot of the wall.','An den Mauern stehen viele runde und halbrunde Türme. Durch schmale Scharten konnten Schützen den Mauerfuß decken.'])
  k.using({...name,ink:GOLD,kind:RUBBLE,loose:true},()=>{
    k.using({ink:'#dacba9',kind:ASHLAR},()=>drum(-63.6,53.2,5,-15,2.5,{out:1.9,low:-3,floor:-1,holes:[[225,-2.4,.2,1.4],[180,-4.6,.2,1.3],[270,-4.6,.2,1.3],[205,.2,.25,.9]],rings:[-3]}))
    for(const x of [-31.6,-25.8])drum(x,46.6,1.75,-10,x<-28?2.7:2,{out:.3,thick:.8});drum(7.2,42.8,2.4,-16,-.9,{out:.4,holes:[[180,-5,.2,1.2]]});drum(54.4,36.4,3.3,-17,-1.2,{out:.5,holes:[[180,-5.6,.2,1.3],[230,-9.6,.2,1.3],[130,-9.6,.2,1.3]]});drum(96.6,27.4,3.7,-17,-1.8,{out:.7,floor:-6.6,holes:[[180,-11,.2,1.3],[120,-9.6,.2,1.3],[230,-9.6,.2,1.3]]})
    k.using({ink:ROUGH},()=>drum(-83,15,3.5,-24,-15,{out:.4,rag:.5}))
    // Along the ravine on the north side
    k.using({ink:PALE,kind:ASHLAR},()=>{drum(103,-34.6,4.6,-13,3,{out:.6,holes:[[60,-3,.9,.4],[20,-6,.9,.4],[330,-3,.9,.4]],floor:.6});drum(87,-41.4,3.4,-11,.9,{holes:[[20,-3,.9,.4],[330,-6,.25,1.2]]});drum(64.4,-54.8,4.6,-15,-.4,{rag:.6,floor:-3,holes:[[0,-6,.3,1.3],[300,-7,.3,1.3],[60,-7,.3,1.3]]});drum(13.4,-31.4,3.3,-6,6.4,{rag:.5,holes:[[350,2.2,1.1,.35],[300,2,1.1,.35]],floor:4.8});drum(-10.2,-36.2,2.9,-6,4.6,{rag:.35,floor:2.6,holes:[[10,.4,.9,.35]]})})
    drum(116,-22,3.3,-11,1.4,{rag:.5,holes:[[50,-4,.25,1.3]]})
    // The tower beside the ditch was built up again in steps of narrow courses
    k.using({ink:PALE,kind:ASHLAR,loose:false},()=>{const [x,z]=[-10.8,-27.8];for(const [i,y] of [-7,-3.6,-1.6,.6].entries())k.solid(round(x,z,3.75-i*.2,36),y,[-3.6,-1.6,.6,3.6][i],{out:.05,top:['#c9bfa9',PAVING]});loose('#8f979b',IRON,()=>{for(let a=90;a<270;a+=15){const q=b=>[x+Math.sin(b/57.3)*2.9,z-Math.cos(b/57.3)*2.9];for(const y of [4.1,4.6])k.beam(at(q(a),y),at(q(a+15),y),.05);k.beam(at(q(a),3.6),at(q(a),4.6),.05)}})})
  })
  // The high forecourt of the keep and the footbridge over the ditch
  k.using({ink:'#cfc4ab',kind:RUBBLE},()=>{k.solid(pos([[-48,-33],[-36,-34.6],[-24,-33.6],[-13,-31.4],[-9.4,-33],[-11.6,-36.6],[-20,-40.2],[-28,-45],[-35,-49],[-44,-51.4],[-50,-49]]),-4,2,{top:['#d3c9b2',PAVING]})
    k.using({ink:'#d6ccb5',kind:PAVING,loose:true},()=>{const L=[[-50,-32.8,-50],[-42,-33.4,-51.6],[-35,-34.4,-49.2],[-28,-34,-45],[-20,-32.8,-40.2],[-13,-31.6,-37.2],[-9,-32.2,-35]],y=[4.8,4.6,4.1,3.7,3.2,2.9,2.8];for(let i=0;i<6;i++){const [a,b]=[L[i],L[i+1]];k.quad([a[0],y[i],a[1]],[b[0],y[i+1],b[1]],[b[0],y[i+1],b[2]],[a[0],y[i],a[2]])}})})
  k.using(story(['Footbridge','Steg'],['The way to the keep crosses a ditch between the lower court and the high forecourt.','Der Weg zum Wohnturm führt über einen Graben zwischen unterem Hof und hohem Vorhof.']),()=>{
    const f=face([-9.4,-32.2],[9.6,-28.6]),q=(u,o,y)=>at(f.at(u,o),y);loose('#7d6c5c',WOOD,()=>k.beam(q(0,0,2.72),q(f.long,0,2),2.5,.14));loose('#9aa1a5',IRON,()=>{for(const o of [-1.25,1.25]){k.beam(q(0,o,2.5),q(f.long,o,1.8),.14,.34);for(const y of [.4,.75,1.1])k.beam(q(0,o,2.8+y),q(f.long,o,2.05+y),y>1?.08:.04);for(let i=0;i<=12;i++){const u=f.long*i/12;k.beam(q(u,o,2.6-.72*i/12),q(u,o,3.9-.72*i/12),.06)}}});k.using({ink:CONCRETE,kind:PLAIN},()=>{for(const u of [6,12.4])k.solid(rect(frame(...f.at(u,0),f.turn),.5,2),-8,2.1)})
  })
}

function gate(k,m,r,{strip,drum}){
  const {loose,block}=m,front=face([125.2,.8],[122.2,-3.6])
  k.using({...story(['Gate of Saint Nicholas','Nikolaustor'],['Two round towers guard a pointed arch, the way into the lower court from the town.','Zwei Rundtürme schützen einen Spitzbogen, den Weg von der Stadt in den unteren Hof.']),ink:GOLD,kind:RUBBLE},()=>{
    drum(120.4,-6,3.75,-11,1,{out:.7,floor:-1.2,holes:[[60,-4.4,.18,1.3]],rings:[-1.1],rag:.18});drum(126.4,4.2,3.9,-16,1.7,{out:.8,low:-6,floor:-1,holes:[[70,-4.6,.18,1.3]],rings:[-.9],rag:.2})
    // Slots cut down from the rim of both towers
    loose('#3a332b',DARK,()=>{for(const [x,z,R,y,l] of [[120.4,-6,3.75,1.1,[20,62,100]],[126.4,4.2,3.9,1.8,[28,70,112]]])for(const b of l){const f=side(x,z,R,b,1);block(f,.42,.58,y-1.9,y-.05,.03)}})
    const L=front.long,c=L/2,ring=(a,b)=>pos([front.at(-.9,a),front.at(L+.9,a),front.at(L+.9,b),front.at(-.9,b)]);k.using({ink:'#d2c8b2',kind:ASHLAR},()=>r.wall(ring(-.3,-2.6),.7,{rag:.05,foot:-9,windows:[[...front.at(c,-.3),-7,3,5.7,'pointed']]}))
    // The rings of the arch and its posts
    loose(TRIM,PLAIN,()=>{for(const [g,o] of [[.02,-.26],[.34,-.12]]){const e=outline('pointed',3+g*2,5.7+g).slice(1),q=(a,y)=>at(front.at(c+a,o),-7+y);for(let i=0;i<e.length-1;i++){k.beam(q(...e[i]),q(...e[i+1]),.3,.3)}k.beam(q(-1.5-g,0),q(-1.5-g,3),.3)}});loose('#b7443c',PLAIN,()=>block(front,c-.7,c+.7,-.5,.1,-.2));loose('#4d4c48',IRON,()=>{const f=front.part(0,L,-2.8);for(const s of [-1.45,.2])for(let i=0;i<6;i++)k.beam(at(f.at(c+s+i*.25),-7),at(f.at(c+s+i*.25),-3.6),.045)})
    // The house of the guard behind it, under a flat roof
    k.using({ink:ROUGH},()=>{const h=pos([[117.8,4],[122,1.2],[127.6,6.6],[122.4,10.6]]),w=face([117.8,4],[122,1.2]);k.solid(h,-9,-1.2,{openings:[[w.at(1.8),-5.6,'round',1,2.1,.6,'dark']],top:['#9aa0a6',PLAIN]});k.band(h,0,k.lengthOf(h),-.7,0,-1.3,-.7);r.wall(pos([[122.4,11.4],[126.6,9],[128,6.6],[126,6.4],[122.4,9.4]]),[[122,11,-1],[127.4,7.6,1.6]],{rag:.5,foot:-15})})
    k.using({ink:'#cabb98'},()=>strip([[119.6,-1.4,-.6],[122.8,-3,.6]],1,{rag:.4,foot:-8}))
  })
  // The bridge of timber before the gate, with its ramp
  k.using(story(['Timber bridge','Holzbrücke'],['The bridge crosses the outer ditch from the square below the town hall.','Die Brücke führt vom Platz unterhalb des Rathauses über den äußeren Graben.']),()=>{
    const f=face([129.4,-42],[129.4,-18.6]),y=u=>-11+2.6*u/f.long,q=(u,o,h)=>at(f.at(u,o),y(u)+h);loose('#9b9186',WOOD,()=>{k.beam(q(0,0,0),q(f.long,0,0),4.2,.18);for(const o of [-2.2,2.2]){k.beam(q(0,o,-.3),q(f.long,o,-.3),.3,.5);for(const h of [.6,1.1])k.beam(q(0,o,h),q(f.long,o,h),.12);for(let i=0;i<=14;i++)k.beam(q(f.long*i/14,o,-.4),q(f.long*i/14,o,1.2),.13)}});loose('#7b7168',WOOD,()=>{for(const u of [.4,.8])for(const o of [-1.8,1.8])k.beam(q(f.long*u,o,-.4),at(f.at(f.long*u,o),-19),.34)})
    k.using({ink:'#cfc8b8',kind:RUBBLE},()=>k.solid(pos([[126.6,-18.8],[131.8,-18.8],[133.2,-11],[131,-5],[127.8,-4],[127.4,-7]]),-16,-8.2,{top:['#c9c1b0',PAVING]}))
  })
}

function court(k,m,r,t,p){
  const {loose,block}=m
  k.using(story(['Visitor building','Empfangsgebäude'],['A low modern building with a metal roof leans against the old north wall. Tickets are sold here.','Ein niedriger moderner Bau mit Metalldach lehnt sich an die alte Nordmauer. Hier gibt es die Eintrittskarten.']),()=>{
    const a=[12.8,-20.2],b=[33.4,-16.4],c=[35.6,-27],d=[15.6,-30],f=face(a,b),L=f.long
    k.using({ink:'#dfddd6',kind:PLAIN},()=>k.solid(pos([a,b,c,d]),.4,4.9));k.using({ink:'#a4adb4',kind:PLAIN},()=>{k.solid(pos(grow([a,b,c,d],.5)),5.4,5.95);k.solid(pos([a,b,c,d]),4.8,5.5)})
    loose('#59636a',GLASS,()=>{block(f,.4,5.4,1.2,4.6,.04);block(f,14.4,L-.3,1.2,4.6,.04)});loose('#7d868c',PLAIN,()=>{for(let i=0;i<30;i++)block(f,5.5+i*.3,5.62+i*.3,1.2,4.7,.14);for(const u of [.4,2,3.7,5.4,14.4,16,17.7,19.4])block(f,u-.05,u+.05,1.2,4.7,.1)});const g=face(b,c);loose('#59636a',GLASS,()=>block(g,.4,3.4,1.2,4.4,.04))
    k.using({ink:'#dcdad2',kind:PLAIN},()=>k.solid(pos([[35.4,-19.4],[42,-21.8],[58.2,-29.2],[55.8,-35],[41,-28.8],[35.6,-27]]),.2,4.5));k.using({ink:'#a4adb4',kind:PLAIN},()=>k.solid(pos([[35.2,-19],[42,-21.4],[58.6,-28.9],[56,-35.4],[41,-29],[35.4,-27.4]]),4.5,4.95));const h=face([42,-21.8],[58.2,-29.2]);loose('#59636a',GLASS,()=>{for(const u of [3,8,13])block(h,u,u+1.6,1.6,3.6,.04)})
    k.using({ink:'#cfc7b4',kind:PAVING},()=>k.solid(pos([[12,-13.4],[43.4,-14.8],[41.4,-21],[34,-18],[12.8,-21]]),-1,1.25))
  })
  k.using({...story(['Ruins in the court','Reste im Hof'],['Low walls of vanished houses and a chapel lie bare on the grass.','Niedrige Mauern verschwundener Häuser und einer Kapelle liegen frei im Gras.']),ink:ROUGH,kind:RUBBLE},()=>{
    const X=[[15.8,-1.6],[17.8,-4.8],[19,-4.8],[19,-7],[23.4,-7],[23.4,-4.6],[26.4,-4],[26.6,1.8],[16.4,2]];r.wall(pos(X),2.3,{rag:.35,foot:-1,inner:[grow(pos(X),-.9)]});r.wall(pos(round(21,-1.6,1.4,12)),1.9,{rag:.5,foot:-1})
    r.wall(pos([[-14,34],[-6,34],[-6,42],[-14,42]]),.5,{rag:.2,foot:-2,inner:[pos([[-13.3,34.7],[-6.7,34.7],[-6.7,41.3],[-13.3,41.3]])]});for(const [a,b] of [[[-71,16],[-68.6,23]],[[-66,10],[-63.6,26]]])r.line(a,b,.7,-4.2,{rag:.5,foot:-8});r.line([-29,2],[-28.4,36],.7,1.9,{rag:.3,foot:-2})
  })
  k.using({ink:'#4f6a38',kind:LEAVES,loose:true},()=>{const H=[[45,-7.4],[58.4,-8.6],[59.4,.6],[46.4,1.4]];for(let i=0;i<4;i++){const f=face(H[i],H[(i+1)%4]);k.box(f.frame(f.long/2,0),f.long+1.6,1.7,0,2.4)}k.box(frame(50,4,88),16,1.4,0,1.5)})
  k.using({ink:'#b5aca0',kind:PLAIN},()=>{for(const [x,z,l,w,t,y] of [[63,1,2.6,1.8,20,2],[66.4,3,2.6,1.6,70,1.7],[62.4,5.6,2,1.4,120,1.3],[67,6.6,1.8,1.3,30,1.1],[81,-6,1.6,1.2,0,.8]])r.crag(x,z,l,w,t,-2,y,{lean:.3,tip:.45})})
  for(const [x,z,h,ink] of [[-12.6,15.4,11.5,'#5c7340'],[13.4,16.6,12.5,'#4d6635'],[29,14.4,11,'#5c7340'],[34.6,10.4,12,'#677c46'],[61,-34.6,13.4,'#4d6635'],[66.6,-28.8,13.4,'#5c7340'],[70.6,-32,11,'#5c7340'],[3,7.4,3.6,'#667a45'],[7,9,3,'#5c7340']])p.tree(x,z,{h,kind:h<5?'bush':'round',ink})
}

function rocks(k,r,ground,p){
  /** A rock face between its upper and its lower edge, with slanting ledges. */
  const cliff=(top,foot,seed,rough=1)=>{
    const wide=(l,n)=>l.slice(0,-1).flatMap((a,i)=>Array.from({length:n},(_,j)=>a.map((v,e)=>v+(l[i+1][e]-v)*j/n))).concat([l.at(-1)]),A=wide(top,4),B=wide(foot,4),n=9,L=A.length
    const q=(i,j)=>{const t=j/n,[a,b]=[A[i],B[i]],s=(j+i*.45+seed*3)/2.6,step=(s-Math.floor(s))*.9-.45,e=Math.sin(t*Math.PI)**.5,f=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=e*rough*(step*1.3+.55*chance(i*1.7,j*2.3,seed)+.6*Math.sin(i*.55+seed)+.7),u=[(b[0]-a[0])/f,(b[1]-a[1])/f];return [a[0]+(b[0]-a[0])*t+u[0]*o,a[2]+(b[2]-a[2])*t+e*rough*(.7*chance(j,i,seed+4)+step*.5),a[1]+(b[1]-a[1])*t+u[1]*o]}
    // Stone and moss run into each other from corner to corner.
    const tint=(i,j)=>{const c=Math.max(0,Math.min(1,.3+.75*chance(i>>1,j>>1,seed+9)+(j<2?.35:0)+(j===n?.5:0))),l=.96+.06*chance(j,i,seed);return '#'+[[157,132],[146,137],[134,98]].map(([a,b])=>Math.round((a+(b-a)*c)*l/3)*3).map(v=>v.toString(16).padStart(2,'0')).join('')}
    for(let i=0;i<L-1;i++)for(let j=0;j<n;j++){const Q=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]].map(([a,b])=>[q(a,b),[a,b,tint(a,b)]]),t=(...e)=>k.tri(...e.map(v=>Q[v][0]),e.map(v=>Q[v][1]));t(0,1,2);t(0,2,3);t(2,1,0);t(3,2,0)}
  }
  k.using({ink:ROCK,kind:PLAIN},()=>{
    // The crag between the keep and the lower court: its upper edge under the walls, its foot in the grass
    cliff([[-74.4,-24.4,.4],[-70,-26.6,1.4],[-66,-28.6,2],[-62,-27.4,1.6],[-58,-25.4,1.4],[-53,-26.4,1.8],[-49.6,-29.8,2.6],[-43,-31.6,2.8],[-36,-32.6,2.4],[-30,-32.4,1.8],[-24,-31.6,1],[-18,-30.4,0],[-14,-29.4,-1]],[[-73.4,-18.4,-10],[-69,-18.4,-9.6],[-65,-18.6,-9.2],[-60.6,-17.4,-9],[-56,-17.6,-8.6],[-51,-18.4,-8.2],[-46,-20.4,-8],[-40,-22.6,-7.4],[-34.4,-24.4,-7],[-29,-25.4,-6.6],[-23,-25.4,-6.4],[-17.6,-25.4,-6.4],[-13.6,-26,-6.6]],1)
    for(const [x,z,l,w,t] of [[-62,-15.6,1.6,1,80],[-53,-15,1.4,.9,60],[-44,-18,1.6,1,100],[-36,-20.6,1.4,.9,90],[-25,-22.4,1.5,1,90]]){const y=ground(x,z);r.crag(x,z,l,w,t,y-1.5,y+.7,{lean:.4,tip:.4})}
    // The bare rock over the valley of the Ante
    const G=(x,z,o=0)=>[x,z,ground(x,z)+o]
    cliff([[-90.6,-20.6],[-93.4,-25],[-94.6,-30],[-94,-35.4],[-92,-40.4],[-90,-45.6],[-88.6,-51]].map(([x,z])=>G(x,z,1)),[[-96.4,-15.6],[-101.4,-22],[-104.4,-29],[-104.6,-36.6],[-103,-44],[-99.6,-52],[-95.6,-59]].map(([x,z])=>G(x,z,-1.6)),2,1.5)
    for(const [x,z,l,w,t,up,down] of [[-98,-27,3.4,2.2,165,2.4,7],[-100,-34,3.6,2.4,160,2.2,8],[-98,-42,3.4,2.2,150,1.8,7],[-83,-64,3.4,1.8,115,1.2,5],[-90,-67,3.2,1.8,110,1.2,5],[-76,-71,3.4,1.8,100,1.2,5]]){const y=ground(x,z);r.crag(x,z,l,w,t,y-down,y+up,{lean:.45,tip:.35,n:11,rows:6})}
  })
  k.using({ink:ROUGH,kind:RUBBLE},()=>{
    // Low walls on the slope below the keep, the wall down into the ravine, and a piece of the wall of the town
    r.line([-88,-52],[-70,-61],.8,[[-88,-52,-9.4],[-70,-61,-7.4]],{rag:.3});r.line([-70,-61],[-69.4,-65.4],.8,[[-70,-61,-7.4],[-69.4,-65,-8.4]],{rag:.3})
    const V=[[17.4,-35.6,-1.6],[21.4,-42.6,-5.4],[26,-48,-7.6],[31,-54,-8],[37.6,-60.8,-9.4],[46,-69,-13]];for(let i=0;i<V.length-1;i++)r.line(V[i],V[i+1],1.6,[V[i],V[i+1]],{rag:.4,foot:[[V[i][0],V[i][1],ground(...V[i])-3],[V[i+1][0],V[i+1][1],ground(...V[i+1])-3]]})
    r.wall(pos(round(63.4,-95,3.4,20)),-10.4,{rag:.5,inner:[round(63.4,-95,2.2,16)]});r.line([60.6,-93],[53,-80],1.5,-13.6,{rag:.4});r.line([66,-94],[84,-82],1.5,-9,{rag:.4});r.line([84,-82],[122,-57.6],1.2,[[84,-82,-9],[122,-57,-9.6]],{rag:.4})
  })
  for(const [x,z,h] of [[-91,-31.6,3.2],[-93.6,-28,3],[-92,-24,2.6],[-88,-38.6,3.4],[-84,-15,2],[-88,-19,2.6],[-95,-17,4],[-93,-8,4.4],[-90,0,4],[-88,7,4],[-80,24,3],[-86,30,3.6],[-50,57,3],[-40,54,2.6],[-28,51,2.4]])p.tree(x,z,{h,kind:'bush',ink:['#6a7f42','#5c7540','#58703a'][Math.floor(k.roll()*3)]})
}

export const castle=surveyed({
  id:'falaise',name:['Château de Falaise','Burg Falaise'],place:['France','Frankreich'],spot:[-.204,48.8932],zero:152,survey:250,office:'fr',woods:[250,.06],park:210,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(BARE),level:[[[[-47,-34],[-36,-35],[-24,-34],[-13,-32.4],[-11,-34],[-13,-36.6],[-20,-39.4],[-28,-44],[-35,-48],[-44,-50.6],[-48,-48]],1.6]],
  look:{loose:true,wall:['#e6dcc8',6],trim:'#e9e0cf',windows:{wide:1,high:1.6,every:4.6,story:3.1},parts:[]},
  soil:{uGrass:'#6b8a42',uDry:'#84945a',uSoil:'#a59a80',uRock:'#a89d90',uTree:'#41582f',uPath:'#b9b3a5'},
  home:[[-50,3,-16],146,12,132],mini:{view:[[-62,3,-22],140,22,120],foot:-16},
  sights:[[['Keeps and Talbot tower','Wohntürme und Talbotturm'],[-68,8,-28],116,4,78],[['Entrance of our time','Eingang unserer Zeit'],[-52,8,-40],88,10,48],[['Buttresses of the north front','Strebepfeiler der Nordseite'],[-74,5,-46],338,12,80,undefined,[290,38]],[['Over the Ante valley','Über dem Tal der Ante'],[-78,4,-26],262,8,92,undefined,[230,38]],[['Gate and east wall','Tor und Ostmauer'],[119,-5,-9],74,12,44,undefined,[110,38]],[['South wall','Südmauer'],[-18,-2,30],208,5,120],[['From above','Von oben'],[14,0,-4],186,52,270]],
  stages:[[2026,['Today','Heute'],['The two square keeps, the round tower and the long wall as restored since 1987.','Die beiden viereckigen Wohntürme, der Rundturm und die lange Mauer, wie sie seit 1987 wiederhergestellt wurden.']]],
  story:[['The castle stands on a rocky spur between the valleys of the Ante and the Marescot. It first appears in writing in 1027. William the Conqueror was born in Falaise.','Die Burg steht auf einem Felssporn zwischen den Tälern der Ante und des Marescot. 1027 wird sie erstmals schriftlich erwähnt. In Falaise wurde Wilhelm der Eroberer geboren.'],
    ['What stands today is later. Henry I of England, duke of Normandy, had the great keep built around 1123, and the small one was added in the middle of the century. After King Philip II of France had conquered Normandy, the round Talbot tower was begun in 1207.','Was heute steht, ist jünger. Heinrich I. von England, Herzog der Normandie, ließ um 1123 den großen Wohnturm bauen, um die Mitte des Jahrhunderts kam der kleine hinzu. Nachdem König Philipp II. von Frankreich die Normandie erobert hatte, begann 1207 der Bau des runden Talbotturms.'],
    ['The castle was given up in 1617, listed as a monument in 1840 and damaged in 1944. The town has restored it since 1987. The architect Bruno Decaris gave the keep a new eastern front of plain grey blocks, and the keeps opened to visitors in 1997.','1617 wurde die Burg aufgegeben, 1840 unter Denkmalschutz gestellt und 1944 beschädigt. Seit 1987 stellt die Stadt sie wieder her. Der Architekt Bruno Decaris gab dem Wohnturm eine neue Ostseite aus schlichten grauen Blöcken, und 1997 öffneten die Wohntürme für Besucher.']],
  about:['The ground and the place, width and height of keeps, towers and walls come from the laser survey of the French mapping agency. Windows, buttresses, corbels, rough patches of wall and the grey entrance are drawn by hand after photographs. Estimated are the slits on the far sides of the towers, the feet of the walls, the folds of the entrance block behind its front and the shape of the rocks, which are simplified. The rooms are not shown.','Gelände sowie Ort, Breite und Höhe von Wohntürmen, Türmen und Mauern stammen aus der Laservermessung des französischen Kartenamts. Fenster, Strebepfeiler, Kragsteine, raue Mauerflächen und der graue Eingang sind nach Fotografien von Hand gezeichnet. Geschätzt sind die Scharten auf den abgewandten Seiten der Türme, die Mauerfüße, die Falten des Eingangsblocks hinter seiner Vorderseite und die Form der Felsen, die vereinfacht sind. Das Innere ist nicht dargestellt.'],
  bare:BARE,more,
  sources:[['Ville de Falaise: Château Guillaume-le-Conquérant (French)','https://www.falaise.fr/tourisme/chateau-guillaume-le-conquerant'],['Ville de Caen, Mondes normands: Falaise, le château (French)','https://mondes-normands.caen.fr/angleterre/patrimoine_architectural/normandie/plaine_falaise/Falaise/0107chateau/index.htm']]
})
