import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {logis} from './logis.js'
import {ASHLAR,BRICK,GLASS,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD,grow} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Every building has its own axes: K the keep on its
// island, N the houses along the northern bank, S the stables, C the kitchens. The zero lies 119 m above the sea, at the north bank;
// the water in the moat is three metres lower.
const K=turned(0,0,104),N=turned(0,0,60.4),S=turned(62.2,-80,120.6),C=turned(42,-109,146)
const PINK='#cdaa94',STONE='#e0d2b2',RED='#bb9a88',SLATES='#59606a',LEAD='#8d959d',BRICKS='#b08570',WHITE='#e9e5da',ROUGH='#c3b79d',TILE='#93766a',WATER=-3,BED=-4.6
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-20,-12],[16,-12],[16,24],[-20,24]],[[-60,-34],[-74,-52],[18,-121],[30,-107],[-18,-64]],[[30,-108],[46,-120],[68,-92],[126,-56],[118,-36],[52,-74]]]
const WEST=[[-4,-58],[-36,-55.5],[-48.6,-47.5],[-50,-41],[-57,-39.6],[-62.4,-37.6],[-60,-20],[-55.4,-2],[-57.6,18],[-61.6,34],[-44,38],[-30,44],[-18,50],[-13.6,38.5],[-17,20],[-20,8],[-24.4,-10],[-24,-18],[-28.6,-18],[-28.6,-28],[-17,-28],[-17,-23.6],[0,-25.4],[1,-31],[4,-33],[5.6,-38],[4,-43],[0,-48],[-2.4,-54]]
const EAST=[[15,-23],[24,-21.6],[33,-23],[33,-13],[26,-10.6],[24,0],[22,12],[19,20],[8,27],[0,33],[-7.6,38.5],[-6,50],[2,62],[36,62],[45,42],[51,28],[57,14],[58,-10],[56.6,-31],[52,-39],[46,-43],[38,-46],[32,-48.6],[24,-43],[16,-38],[13.6,-31]]
const at=(D,u,y,v)=>{const [x,z]=D.P(u,v);return [x,y,z]},story=(name,text)=>({item:{name,text}})
const inks={wall:PINK,stone:STONE,shade:'#c9bb9d',pane:WHITE,slate:SLATES,lead:LEAD,brick:BRICKS}
const brick=f=>({ink:RED,kind:BRICK,...f})

function more(k,ground,p,data){
  pave(data,[[-2,-54],[8,-62],[24,-104],[34,-108],[56,-70],[50,-56],[34,-46],[24,-42],[15,-36],[14,-24],[26,-20],[26,-10],[23,8],[18,20],[4,27],[-8,36],[-14,36],[-19,10],[-24,-10],[-24,-17],[-16,-22],[2,-25],[6,-34],[6,-42]])
  k.using({ink:PINK,kind:PLAIN},()=>{
    keep(k);pavilion(k);captain(k);hall(k);stables(k);moat(k)
    k.water(WEST,WATER);k.water(EAST,WATER)
    for(const [x,z,h] of [[-6,-76,17],[2,-80,15],[-10,-70,14],[2,-65,12],[-52,44,18],[-40,47,16],[-66,42,17],[-26,54,14],[70,16,15],[76,24,14]])p.tree(x,z,{h,kind:'round',ink:'#4f6a37'})
    const loose=(ink,f)=>k.using({ink,kind:LEAVES,loose:true},f)
    // The overgrown corner of the eastern moat.
    loose('#5f7c46',()=>{for(let i=0;i<26;i++){const x=6+(i*7.3%26),z=31+(i*4.7%24);k.cone(x,z,1.7,1.5,-3.2,-1.6,7);k.cone(x,z,1.5,.4,-1.6,-.6,7)}})
  })
}
const pane=(o={})=>({hood:'none',rim:.14,rows:5,cols:4,tooth:.55,...o})
/** A roof with a steep lower and a flat upper slope. */
function mansard(k,t,D,a0,b0,a1,b1,y,mid,top,{e=5,inset=1}={}){
  const o=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],c=[(a0+a1)/2,(b0+b1)/2],low=o.map(([u,v])=>at(D,u+Math.sign(u-c[0])*.3,y,v+Math.sign(v-c[1])*.3)),up=o.map(([u,v])=>at(D,u-Math.sign(u-c[0])*inset,mid,v-Math.sign(v-c[1])*inset))
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(low[i],low[j],up[j],up[i])}k.polygon(low);k.polygon([...low].reverse())})
  t.along(a0+inset,b0+inset,a1-inset,b1-inset,mid,top,{e0:e,e1:e,over:.12})
}

function keep(k){
  const t=logis(k,K,inks),{box,P}=K,{loose,block}=t,W=-7,E=10.3,A=-4.9,B=12,Y=16.6
  k.using(story(['Keep','Wohnturm'],['Nicolas Braque, treasurer of King Charles V, built the keep; it was inaugurated in 1376. Round turrets sit on the buttresses at its corners. The Duke of Antin gave it the tall windows in the 18th century.','Nicolas Braque, Schatzmeister König Karls V., baute den Wohnturm; er wurde 1376 eingeweiht. Runde Türmchen sitzen auf den Strebepfeilern der Ecken. Der Herzog von Antin gab ihm im 18. Jahrhundert die hohen Fenster.']),()=>{
    const n=t.north(A,W,E),s=t.south(B,W,E),e=t.east(E,A,B),w=t.west(W,A,B),op=[]
    for(const u of [5.4,-3.3])op.push(...t.framed(n,u,11.4,1.8,3.7,pane()),...t.framed(n,u,4.6,1.8,4.2,pane({rows:6})))
    op.push(...t.framed(n,.8,10.8,1,2.6,pane({cols:2})),...t.framed(n,.8,4.6,1,3,pane({cols:2})),...t.framed(n,-3.3,.7,1.8,3,pane()),...t.framed(n,7.7,.2,1.3,2.8,pane({door:'wood'})),...t.framed(n,.9,.7,.9,2.3,pane({door:'wood'})),...t.framed(n,-5.7,.2,1.1,2.8,pane({door:'wood'})))
    for(const v of [6.4,.2])op.push(...t.framed(e,v,11.4,1.7,3.9,pane()),...t.framed(e,v,4.7,1.7,4,pane({rows:6})),...t.framed(e,v,.5,1.6,2.2,pane({rows:3})))
    op.push(...t.framed(e,-2.6,1.1,.7,1.5,pane({cols:2,rows:3})));for(const v of [8.7,-2.4])t.framed(e,v,5.7,.7,1.1,pane({blind:true}))
    for(const u of [-1.6,5.2])op.push(...t.framed(s,u,11.2,1.7,3.7,pane()));op.push(...t.framed(s,-1.6,4.7,1.8,3.9,pane({rows:6,sill:false})),...t.framed(s,5.2,5.4,1.7,3.2,pane()),...t.win(s,1.7,11.4,.9,1.2,pane({cols:2,rows:2})),...t.framed(s,1.7,1.2,1,2.2,pane({door:'wood'})))
    op.push(...t.framed(w,9.6,.3,1.1,2.6,pane({door:'wood'})))
    k.using({kind:PLASTER},()=>k.solid(box(W,A,E,B),-1,Y,{openings:op}))
    for(const f of [n,s,e,w])t.belt(f,[[Y-.3,.3,.22]],0,f.long,PINK);for(const [a,b] of [[1.6,3.7],[13.8,15.2]])t.belt(e,[[4.25,.16,.1]],a,b);k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(W-.08,A-.08,E+.08,B+.08),-1,.7))
    // Stumps of old supports, broken off half way up.
    const stump=(f,c,y,o=.55)=>k.using({ink:ROUGH,kind:ASHLAR,loose:true},()=>{const u=f.c(c);block(f,u-.55,u+.55,-.6,y,o);block(f,u-.4,u+.35,y,y+.7,o*.6);block(f,u-.2,u+.3,y+.7,y+1,o*.4)});stump(n,-.75,7.4);stump(n,-5,3.4);stump(e,2.9,7);stump(s,3.4,4.6)
    t.along(W,A,E,B,Y,27.6,{e0:6.5,e1:6,mid:3.7,over:.35});for(const u of [-.5,4.3]){const [x,z]=P(u,3.7);t.point(x,z,27.6,2.4)}
    for(const [f,c] of [[n,5.4],[n,-3.1],[e,6.4],[e,.3],[s,-3.4],[s,4.6]])t.dorm(f,c,Y,{w:.95,h:1.45,side:.28,foot:.35,deep:2,top:'ped',crest:.62,head:.2})
    t.flue(-.5,6.6,2,1.3,21,29.4,{ink:'#a9795f'});t.flue(8.7,-1.3,1,1.4,17,24.6,{ink:'#a9795f'});t.flue(8.4,9,1.2,.9,17,25,{ink:'#a9795f'})
    // The four round turrets on their buttresses.
    for(const [u,v,a] of [[9.9,-4.5,45],[-6.6,-4.5,315],[9.9,11.6,135],[-6.6,11.6,225]]){
      const [x,z]=t.tower(u,v,1.72,11.8,20.4,[[a,14.6,.5,.8,{hood:'none',rim:.14,cols:2,rows:2}],[a+38,17.6,.35,.5,{slit:1}]],{n:28,kind:PLASTER}),g=K.bear(a),c=Math.cos((a-90)*Math.PI/180),q=Math.sin((a-90)*Math.PI/180)
      k.using({ink:STONE,kind:ASHLAR},()=>{k.cone(x,z,1.05,1.3,10.1,10.7,24);k.cone(x,z,1.3,1.55,10.7,11.3,24);k.cone(x,z,1.55,1.8,11.3,11.85,28);const h=.85,o=[u+c*.75,v+q*.75];k.solid(K.ring([[o[0]-c*1.6+q*h,o[1]-q*1.6-c*h],[o[0]+c*.45+q*h,o[1]+q*.45-c*h],[o[0]+c*.45-q*h,o[1]+q*.45+c*h],[o[0]-c*1.6-q*h,o[1]-q*1.6+c*h]]),-1,10.4)
        for(let i=0;i<10;i++){const r=i*.6283;k.beam([x+Math.cos(r)*1.1,10.75,z+Math.sin(r)*1.1],[x+Math.cos(r)*1.68,11.6,z+Math.sin(r)*1.68],.28,.45)}k.cone(x,z,1.74,1.95,20.1,20.45,28)})
      t.o.bell(x,z,[[2.15,20.35],[1.25,23],[.5,25.2],[.05,26.4]],{n:28});t.point(x,z,26.2,2.2)
    }
    // The terrace on the south side with its two stairs.
    k.using(brick(),()=>{k.solid(box(-8.6,B-.1,10.4,14.5),-1,4.45,{openings:[...t.framed(t.east(10.4,B,14.5),13.3,.3,1.1,2.6,pane({door:'wood'})),...t.framed(t.south(14.5,-8.6,10.4),1.7,.4,1.3,2.5,pane({door:'wood'}))]})});k.using({ink:STONE},()=>k.solid(box(-8.8,B-.1,10.6,14.7),4.45,4.7))
    for(const [u,o] of [[-6,-1],[7.8,1]]){k.using({ink:STONE},()=>k.stairs([...P(u,14.6),4.6],[...P(u+o*2.2,22),.5],2.6,{solidTo:-.6}));loose('#6f5a48',IRON,()=>{for(const q of [-1.3,1.3]){k.beam(at(K,u+q,5.6,14.6),at(K,u+o*2.2+q,1.5,22),.06);for(let i=0;i<=10;i++)k.beam(at(K,u+q+o*.22*i,5.6-i*.41,14.6+i*.74),at(K,u+q+o*.22*i,4.5-i*.41,14.6+i*.74),.04)}})}
    loose('#6f5a48',IRON,()=>{for(const [a,b] of [[-4.6,6.4]]){k.beam(at(K,a,5.6,14.4),at(K,b,5.6,14.4),.06);for(let u=a;u<=b;u+=.45)k.beam(at(K,u,4.7,14.4),at(K,u,5.6,14.4),.035)}})
    for(const q of [-1,1])t.m.pillar(s,s.c(-1.6)+q*1.5,.5,.24,4.7,9.2);loose(STONE,PLAIN,()=>block(s,s.c(-1.6)-2,s.c(-1.6)+2,9.2,9.7,.85))
  })
  k.using(story(['West tower','Westturm'],['Jacques de L’Hospital added the tower on the west side about 200 years after the keep. It is brick with corners of stone.','Jacques de L’Hospital fügte den Turm auf der Westseite rund 200 Jahre nach dem Wohnturm an. Er ist aus Ziegeln mit Ecken aus Stein.']),()=>{
    const a=-13.8,b=W+.1,c=-1.9,d=7.6,H=19.8,w=t.west(a,c,d),s=t.south(d,a,b),n=t.north(c,a,b),op=[],on=[]
    for(const v of [.8,4.6])for(const [y,h] of [[.8,2.9],[4.8,3.9],[11,3.5],[16.6,2.2]])op.push(...t.framed(w,v,y,1.4,h,pane({rows:Math.round(h*1.4),tooth:.8})))
    for(const [y,h] of [[4.8,3.6],[11,3.2],[16.7,2]])op.push(...t.framed(s,-10.6,y,1.1,h,pane({tooth:.7,cols:2})));op.push(...t.framed(n,-12,16.7,.9,2,pane({cols:2})))
    k.using(brick(),()=>k.solid(box(a,c,b,d),-1,H,{openings:op}));for(const f of [w,s,n]){t.belt(f,[[H-.4,.4,.28],[.5,.2,.12]]);t.m.quoins(f,0,-.6,H-.4,{w:1,h:.5});t.m.quoins(f,f===w?f.long:0,-.6,H-.4,{w:1,h:.5})}
    t.across(a,c,-6.6,d,H,25.1,{e0:3.2,e1:3.2,mid:-10,over:.4});for(const v of [1.3,4.4]){const [x,z]=P(-10,v);t.point(x,z,25,1.3)};t.along(-10,.2,-3,6,19.6,22.3,{over:0});t.flue(-8.3,5.6,.9,1.5,20,25.6,{ink:'#a9795f'})
    // A narrow strip beside it towards the entrance, with a roof of its own.
    const g=t.north(-3.9,-11.4,-6.8),x=t.west(-11.4,-3.9,-1.9);for(const [y,h] of [[4.8,3.4],[10.8,3],[15.4,1.8]])on.push(...t.framed(g,-9.4,y,1,h,pane({tooth:.6,cols:2})));on.push(...t.framed(g,-9.6,.2,1.1,2.6,pane({door:'wood'})))
    k.using(brick(),()=>k.solid(box(-11.4,-3.9,-6.8,-1.8),-1,18.2,{openings:on}));for(const f of [g,x])t.belt(f,[[17.85,.35,.25]]);t.m.quoins(g,g.long,-.6,17.8,{w:.9,h:.5});t.o.hip([P(-6.8,0),P(-11.4,0),P(-11.4,-3.9),P(-6.8,-3.9)],P(-9.08,-1.9),P(-9.12,-1.9),18.2,22.6,{over:.3})
  })
}
/** A spire of slate on a square or round roof. */
const spire=(k,t,x,z,y,top)=>k.using({ink:SLATES,kind:SLATE},()=>{const h=top-y;k.cone(x,z,.95,.8,y,y+h*.32,8);k.cone(x,z,.98,.62,y+h*.32,y+h*.4,8);k.cone(x,z,.62,.03,y+h*.4,top,8)})||t.point(x,z,top-.2,1.2)

function pavilion(k){
  const t=logis(k,N,inks),{box,P}=N,A=-33.4,B=-20,c=-77,d=-63,Y=12.6
  k.using(story(['Pavilion of Antin','Pavillon d’Antin'],['The tall pavilion of brick and stone stands with its foot in the moat. The Duke of Antin, a son of Madame de Montespan, bought Bellegarde in 1692 and rebuilt what lies around the keep.','Der hohe Pavillon aus Ziegel und Stein steht mit dem Fuß im Graben. Der Herzog von Antin, ein Sohn der Madame de Montespan, kaufte Bellegarde 1692 und baute die Anlage um den Wohnturm neu.']),()=>{
    const s=t.south(d,A,B),e=t.east(B,c,d),n=t.north(c,A,B),w=t.west(A,c,d),op=[],rows=[[.9,2.6],[5.2,2.5],[9.3,2.2]]
    const go=(f,cs)=>{for(const u of cs)for(const [y,h] of rows)op.push(...t.framed(f,u,y,1.2,h,pane({rows:4,tooth:.6})))};go(s,[-30.2,-23.2]);go(e,[-66,-69.6,-73.4]);go(w,[-66.5,-73.5]);go(n,[-30.2,-23.2])
    k.using({ink:'#c9a998',kind:BRICK},()=>k.solid(box(A,c,B,d),-5,Y,{openings:op}));for(const f of [s,e,n,w]){t.belt(f,[[Y-.45,.45,.35],[4.3,.22,.14],[8.4,.22,.14],[-.3,.3,.18]]);for(const u of [0,f.long])t.m.quoins(f,u,-3.4,Y-.5,{w:1.1,h:.5})}
    t.o.hip([P(B,c),P(B,d),P(A,d),P(A,c)],P(-26.7,-73.4),P(-26.7,-66.6),Y,19,{over:.45})
    for(const [f,cs] of [[s,[-30.8,-26.7,-22.6]],[e,[-66,-70,-74]],[w,[-66,-74]],[n,[-30.8,-22.6]]])for(const u of cs)t.dorm(f,u,Y,{w:.95,h:1.2,side:.25,foot:.35,deep:1.6,top:'arc',crest:.3,ink:WHITE,kind:PLAIN,head:.12})
    t.flue(-28.6,-65,2.7,1.2,13.6,21.4,{ink:'#b98c78'});t.flue(-23.4,-73.6,1,1.7,14,20.6);const [x,z]=P(-26.7,-70);spire(k,t,x,z,18.6,26)
  })
  k.using(story(['Range along the bank','Flügel am Ufer'],['A low range with a broken roof joins the pavilion to the round tower.','Ein niedriger Flügel mit geknicktem Dach verbindet den Pavillon mit dem Rundturm.']),()=>{
    const a=-20,b=.6,c=-82.2,d=-75.6,s=t.south(d,a,b),n=t.north(c,a,b),op=[];for(let i=0;i<6;i++)op.push(...t.framed(s,-18+i*3.35,.4,1.3,2.5,pane({rows:4,door:i===0})),...t.framed(n,-18+i*3.35,.8,1.2,2.1,pane({rows:4})))
    k.using(brick(),()=>k.solid(box(a,c,b,d),-2,4.9,{openings:op}));for(const f of [s,n,t.east(b,c,d)])t.belt(f,[[4.6,.3,.25],[4,.14,.1]]);mansard(k,t,N,a,c,b,d,4.9,8.4,10.7,{inset:.9,e:2});for(let i=0;i<6;i++)t.dorm(s,-18+i*3.35,5,{w:1.05,h:1.5,side:.18,foot:.45,deep:1,top:'arc',crest:.3,ink:WHITE,kind:PLAIN,head:.1})
    t.flue(-15,-79,1.3,.9,9.5,12.6);t.flue(-8,-79,1.3,.9,9.5,12.8);t.flue(.2,-79,.8,1.6,5,13)
  })
}

function captain(k){
  const t=logis(k,N,inks),{P}=N
  k.using(story(['Captain’s tower','Hauptmannsturm'],['Jacques de L’Hospital built the round tower at the outer court. It is brick, with chains of stone around the windows.','Jacques de L’Hospital baute den Rundturm am äußeren Hof. Er ist aus Ziegeln, mit Ketten aus Stein um die Fenster.']),()=>{
    const list=[];for(const b of [128,176,232])for(const [y,h] of [[.4,2.6],[4.4,2.8],[8.6,2.1]])list.push([b,y,1.15,h,pane({rows:4,rim:.3,ink:STONE,door:b===128&&y<1})])
    const [x,z]=t.tower(8,-75,6.25,-1.5,12,list,{n:48,ink:RED,kind:BRICK});k.using({ink:STONE},()=>{k.cone(x,z,6.27,6.6,11.6,12.05,48);k.cone(x,z,6.4,6.36,-1.5,.1,48)})
    t.o.bell(x,z,[[6.9,11.95],[3.4,14],[.7,15.6]],{n:40});spire(k,t,x,z,14.6,25.5);t.flue(8.4,-70.4,2,1,11.8,18.6,{ink:'#b98c78'});t.flue(2.6,-75.4,.9,1.5,11.8,17.4,{ink:'#b98c78'})
  })
}

function hall(k){
  const t=logis(k,N,inks),{box,P}=N,{block}=t
  k.using(story(['Kitchen range','Flügel neben dem Turm'],['The range between the round tower and the Salamander pavilion has the same tall ground floor and roof.','Der Flügel zwischen Rundturm und Salamanderpavillon hat das gleiche hohe Erdgeschoss und Dach.']),()=>{
    const a=9.4,b=33,c=-90,d=-80.6,s=t.south(d,a,b),n=t.north(c,a,b),op=[];for(let i=0;i<5;i++)op.push(...t.framed(s,16+i*3.6,.3,1.4,2.7,pane({rows:4})));for(let i=0;i<6;i++)op.push(...t.framed(n,11.5+i*3.8,.6,1.3,2.4,pane({rows:4})))
    k.using(brick(),()=>k.solid(box(a,c,b,d),-3,5.2,{openings:op}));for(const f of [s,n,t.east(b,c,d)])t.belt(f,[[4.9,.3,.25],[4.2,.14,.1]]);mansard(k,t,N,a,c,b,d,5.2,8.8,11,{e:3});for(const [f,x0] of [[s,16],[n,13.5]])for(let i=0;i<5;i++)t.dorm(f,x0+i*3.6,5.3,{w:1,h:1.4,side:.18,foot:.45,deep:1,top:'arc',crest:.25,ink:'#7e858c',kind:PLAIN,head:.1});t.flue(14,-87.6,.9,1.6,8,13);t.flue(28,-85.6,1.3,.9,10,12.8)
    k.using(brick(),()=>k.solid(box(33,-89.4,42.4,-83.4),-3,4.4,{openings:t.framed(t.south(-83.4,33,42.4),38,.2,1.2,2.4,pane({door:'wood'}))}));t.along(33,-89.4,42.4,-83.4,4.4,7.6,{over:.2})
  })
  k.using(story(['Salamander pavilion, town hall','Salamanderpavillon, Rathaus'],['The Duke of Antin lived here because he found the keep too cold and draughty. A salamander is carved above the door. Today it is the town hall; its wedding room keeps the old panelling.','Hier wohnte der Herzog von Antin, weil ihm der Wohnturm zu kalt und zugig war. Über der Tür ist ein Salamander eingemeißelt. Heute ist es das Rathaus; im Trausaal blieb die alte Täfelung.']),()=>{
    const a=42.4,b=75,c=-91,d=-81.6,s=t.south(d,a,b),n=t.north(c,a,b),e=t.east(b,c,d),op=[],M=58.7,cs=[-13.6,-10.2,-6.8,1.7,5.2,8.6,12,15].map(q=>M+q).concat(M-1.7)
    for(const f of [s,n]){for(const u of cs)if(!(f===s&&u===M+1.7))op.push(...t.framed(f,u,.7,1.35,2.8,pane({rows:5,tooth:.7})))};op.push(...t.framed(s,M+1.7,-.1,1.3,3.5,pane({door:'wood',tooth:.7})));for(const v of [-84,-88.6])op.push(...t.framed(e,v,.7,1.3,2.8,pane()))
    k.using({ink:PINK,kind:PLASTER},()=>k.solid(box(a,c,b,d),-3,5.4,{openings:op}));for(const f of [s,n,e])t.belt(f,[[5.1,.3,.28],[4.45,.16,.12]],0,f.long,'#c0998a');k.using({ink:ROUGH,kind:ASHLAR},()=>k.solid(box(a-.06,c-.06,b+.06,d+.06),-3,.1))
    for(const f of [s,n,e])for(const u of [0,f.long])t.m.quoins(f,u,.1,5,{w:.9,h:.5});mansard(k,t,N,a,c,b,d,5.4,9,11.2,{e:4})
    // The middle with its gable on both long sides.
    for(const [f,v0,v1] of [[s,d-3,d+.12],[n,c-.12,c+3]]){const u=f.c(M),g=f.part(u-3.2,u+3.2,.12),oq=[];for(const q of [1.5,4.9])oq.push(...t.framed(g,q,5.95,1.3,2.2,pane({rows:4,tooth:.6})));k.using({ink:PINK,kind:PLASTER},()=>k.solid(box(M-3.2,v0,M+3.2,v1),5.3,8.9,{openings:oq}));for(const q of [0,g.long])t.m.quoins(g,q,.1,8.8,{w:.9,h:.5});t.belt(g,[[8.75,.3,.3]]);t.slab(g,[[-.3,9.05],[6.7,9.05],[3.2,10.8]],.02,-3);t.loose(STONE,PLAIN,()=>{for(const q of [-.45,6.85])k.beam(t.spot(g,q,.05,9.05),t.spot(g,3.2,.05,10.95),.6,.28)});k.using({ink:SLATES,kind:SLATE},()=>{for(const q of [-.45,6.85])t.o.up(t.spot(g,q,.3,9.15),t.spot(g,3.2,.3,11.05),t.spot(g,3.2,-4.5,11.05),t.spot(g,q,-4.5,9.15))})
      for(const u of cs)if(Math.abs(u-M)>3)t.dorm(f,u,5.4,{w:1.3,h:1.75,side:.2,foot:.4,deep:.9,top:'arc',crest:.4,ink:WHITE,kind:PLAIN,head:.12})}
    t.loose(STONE,PLAIN,()=>{const u=s.c(M+1.7);block(s,u-.9,u+.9,4,4.9,.2);block(s,u-1.1,u+1.1,-.4,-.1,1.3);block(s,u-1.1,u+1.1,-.7,-.35,1.7)});t.loose('#c9b893',PLAIN,()=>{const u=s.c(M+1.7);k.beam(t.spot(s,u-.6,.24,4.4),t.spot(s,u+.5,.24,4.5),.2);k.beam(t.spot(s,u+.5,.24,4.5),t.spot(s,u+.65,.24,4.75),.14)})
    t.loose('#c0566a',LEAVES,()=>{for(const u of cs)if(u<M||u>M+3){const q=s.c(u);block(s,q-.6,q+.6,.3,.7,.42)}})
    for(const [u,v] of [[46.5,-87],[55,-87.6],[66.6,-87],[71,-85.4]])t.flue(u,v,1.4,.8,9.6,12.9)
  })
}

function stables(k){
  const t=logis(k,S,inks),{box}=S
  k.using(story(['Stables','Stallungen'],['The long building of brick under a roof of tiles once held the horses.','Der lange Ziegelbau unter einem Dach aus Tonziegeln beherbergte einst die Pferde.']),()=>{
    const L=67.5,f=t.south(5.6,0,L),n=t.north(-5.6,0,L),op=[];for(const u of [8,17,26,43,52,61])op.push(...t.framed(f,u,2.2,1.5,1.6,pane({rows:2})));for(const u of [13,34.5,57])op.push(...t.framed(f,u,-.2,2.2,3.6,pane({door:'wood'})))
    k.using({ink:'#b3978a',kind:BRICK},()=>{k.solid(box(0,-5.6,L,5.6),-3,5.6,{openings:op});for(const g of [t.east(L,-5.6,5.6),t.west(0,-5.6,5.6)])t.end(g,5.6,12.3,.4)});t.belt(f,[[4.3,.16,.08],[5.3,.3,.2]],0,L,'#c4a490');t.belt(n,[[5.3,.3,.2]],0,L,'#c4a490');t.along(0,-5.6,L,5.6,5.6,12.6,{ink:TILE,kind:TILES,ridge:'#a58373',over:.4})
  })
  const q=logis(k,C,inks)
  k.using(story(['Kitchens','Küchen'],['The Duke of Antin had the kitchens built in 1720. Their fireplaces are among the largest of their time.','Der Herzog von Antin ließ die Küchen 1720 bauen. Ihre Kamine zählen zu den größten ihrer Zeit.']),()=>{
    const L=35,f=q.south(5.8,0,L),op=[];for(let i=0;i<8;i++)op.push(...q.framed(f,2.6+i*4.25,.6,1.4,2.8,pane({rows:5,door:i===4?'wood':false})))
    k.using({ink:PINK,kind:PLASTER},()=>k.solid(C.box(0,-5.8,L,5.8),-3,5.4,{openings:op}));q.belt(f,[[5.1,.3,.28],[4.4,.14,.1]]);mansard(k,q,C,0,-5.8,L,5.8,5.4,9.2,12,{e:4});for(let i=0;i<8;i++)q.dorm(f,2.6+i*4.25,5.4,{w:1.2,h:1.7,side:.2,foot:.4,deep:.9,top:'arc',crest:.35,ink:WHITE,kind:PLAIN,head:.12});for(const u of [7,19,30])q.flue(u,-1.6,1.5,.9,10,14)
  })
}

function moat(k){
  const loose=(ink,kind,f)=>k.using({ink,kind,loose:true},f)
  k.using(story(['Moat','Wassergraben'],['Walls of stone and brick hold the banks of the wide moat. A causeway leads from the outer court to the island, a narrow one to the park.','Mauern aus Stein und Ziegeln fassen die Ufer des breiten Grabens. Ein Damm führt vom äußeren Hof auf die Insel, ein schmaler zum Park.']),()=>{
    const bank=(R,skip)=>R.forEach((a,i)=>{const b=R[(i+1)%R.length];if(skip.includes(i))return;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=side,n=[d[1]*s,-d[0]*s],q=(t,o)=>[a[0]+d[0]*t+n[0]*o,a[1]+d[1]*t+n[1]*o],r=(o,p,e)=>[q(-e,o),q(l+e,o),q(l+e,p),q(-e,p)]
      k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(r(-.1,.65,.2),-5,.05));k.using({ink:RED,kind:BRICK},()=>k.solid(r(-.05,.55,.15),.05,.85));loose(STONE,PLAIN,()=>k.solid(r(-.16,.68,.22),.85,1.05))})
    let side=1;const turn=R=>R.reduce((s,[x,z],i)=>{const [u,v]=R[(i+1)%R.length];return s+x*v-u*z},0)>0?1:-1
    side=turn(WEST);bank(WEST,[2,3,4,10,11,12]);side=turn(EAST);bank(EAST,[11,12,13])
  })
}

export const castle=surveyed({
  id:'bellegarde',name:['Château de Bellegarde','Schloss Bellegarde'],place:['Bellegarde, Loiret, France','Bellegarde, Loiret, Frankreich'],spot:[2.4418,47.987],zero:119,survey:200,office:'fr',park:150,reach:230,woods:[60,0.15],themes:[['5',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,WEST,EAST,[[-30,-60],[26,-110],[60,-75],[54,-40],[14,0],[14,36],[-24,36],[-30,-30]]]),
  level:[[N.ring([[-34.5,-67],[-19.4,-67],[-19.4,-60],[-34.5,-60]]),BED],[grow(WEST,.6),(x,z,y)=>Math.min(y,BED)],[grow(EAST,.6),(x,z,y)=>Math.min(y,BED)]],
  look:{loose:true,eaves:(x,y,z)=>Math.hypot(x,z)<110?.16:0,wall:['#d9cbb4',6],trim:'#e2d6bf',windows:{wide:1,high:1.4,every:9,story:3},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the buildings come from the laser survey of the French mapping agency. The keep with its turrets, the west tower, the pavilion in the water, the round tower and the town hall are drawn by hand after photographs, to about half a metre. The south side of the keep follows a photograph of 1892 and newer views from the side. Estimated are the street sides of the northern houses, the kitchens and the doors of the stables. The water level is taken from photographs. The inside is not shown.','Gelände, Umrisse und Höhen der Gebäude stammen aus der Laservermessung des französischen Kartenamts. Der Wohnturm mit seinen Türmchen, der Westturm, der Pavillon im Wasser, der Rundturm und das Rathaus sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Südseite des Wohnturms folgt einer Aufnahme von 1892 und neueren Ansichten von der Seite. Geschätzt sind die Straßenseiten der nördlichen Häuser, die Küchen und die Tore der Stallungen. Der Wasserstand ist aus Fotografien genommen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The keep on its island, with pavilions, round tower and stables around the outer court.','Der Wohnturm auf seiner Insel, mit Pavillons, Rundturm und Stallungen um den äußeren Hof.']]],
  mini:{view:[[-8,6,-30],225,24,170],foot:-6},home:[[-6,8,-6],236,17,92],cover:[[-2,11,2],242,6,62],
  sights:[[['Keep from the west','Wohnturm von Westen'],[-2,11,3],266,5,56],[['Keep from the entrance','Wohnturm vom Eingang'],[-1,11,2],8,6,48],[['Keep from the east','Wohnturm von Osten'],[0,11,4],100,5,58],[['Pavilion of Antin and round tower','Pavillon d’Antin und Rundturm'],[-42,6,-56],150,7,54],[['Town hall','Rathaus'],[12,5,-102],150,8,40],[['Stables','Stallungen'],[80,5,-66],200,10,62],[['From above','Von oben'],[-2,0,-36],205,42,170]],
  story:[['Nicolas Braque, minister of finance to Charles V, built the keep. It was inaugurated in 1376.','Nicolas Braque, Finanzminister Karls V., baute den Wohnturm. Er wurde 1376 eingeweiht.'],
    ['Over 200 years later Jacques de L’Hospital added the west tower, the captain’s tower and the outer court with its barns.','Über 200 Jahre später fügte Jacques de L’Hospital den Westturm, den Hauptmannsturm und den äußeren Hof mit seinen Scheunen hinzu.'],
    ['In 1692 the Duke of Antin bought the castle. He set new pavilions around the keep and in 1720 built the kitchens.','1692 kaufte der Herzog von Antin das Schloss. Er stellte neue Pavillons um den Wohnturm und baute 1720 die Küchen.']],
  sources:[['Town of Bellegarde: Heritage leaflet','https://www.bellegarde-45.fr/sites/default/files/media/document/2023-02/Maquette%20VDef%20UK.pdf']]
})
