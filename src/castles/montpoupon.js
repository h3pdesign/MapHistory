import {PAVED,SIDE,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {arc,ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,WOOD,within} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the north-east,
// v to the court in the south-east. The court lies at 0, 101 m above the sea, the terrace behind the house at -3.
const Q=turned(0,0,55),{P,F,box,ring,bear}=Q
const PLASTER='#cdb896',STONE='#e8dfc8',GREY='#d6ccb4',SLATES='#5b6068',LEAD='#8d949b',PANE='#6f6a60',ROUGH='#b5a88d',SAND='#d3c3a6',GRASS='#7c9150',BRICKS='#bf9f8f',RED='#8d4a48'
const EAVE=11,RIDGE=18.4
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-35,-20],[14,-30],[30,-25],[36,10],[36,38],[-12,43],[-40,28]],[[30,-26],[42,-36],[80,-44],[112,-60],[130,-32],[96,8],[56,34],[50,22]]]
const story=(name,text)=>({item:{name,text}})
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
const GARDEN=[[-19.4,9.6],[-25,15.4],[-28.6,22],[-30,26],[-30,29.6],[-20.3,40.4],[-8.4,40.2],[-9.4,33],[-13.6,17.2],[-15,12.4]]
const DITCH=[[-13.6,16.6],[-11.4,16.6],[-5.4,35.4],[-9,36.4]]

const COURT=[[-9.5,16],[-3.5,34],[24,31],[31.5,25],[31,8],[27,-9],[20,-10],[12,2]]
const YARD=[[50,-13],[90,-28],[106,-31],[111,-28],[91,-4],[92,4],[80,2]]

function more(k,ground,p,data){
  // Gravel where shadows or trees hid it from the air.
  const paved=data.around?.paved;if(paved)for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const x=((i+.5)/PAVED-.5)*SIDE,z=((j+.5)/PAVED-.5)*SIDE;if(x>-12&&x<112&&z>-34&&z<36&&(within(COURT,x,z)||within(YARD,x,z)))paved[j*PAVED+i]=1} k.using({ink:PLASTER,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  house(...all);towers(...all);pavilion(...all);gate(...all);road(...all);garden(...all,ground,p);farm(...all,ground,p)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,hip}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  /** Bars of stone and lead before the panes of a window. */
  const bars=(f,u,y,w,h,deep,n,cross)=>loose(STONE,PLAIN,()=>{const q=(a,b,c,d,ink)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));if(n>1)block(f,u-.07,u+.07,y,y+h,-.05,.04-deep);if(cross)block(f,u-w/2,u+w/2,y+h*.62-.07,y+h*.62+.07,-.05,.04-deep);loose(PANE,PLAIN,()=>{for(let i=1;i<6;i++)if(i!==3||n<2)q(u-w/2+w*i/6-.012,u-w/2+w*i/6+.012,y,y+h);for(let i=1;i<7;i++)q(u-w/2,u+w/2,y+h*i/7-.012,y+h*i/7+.012)})})
  /** Toothed white stones, dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.62,h=.38,out=.035,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.42:w;block(f,dir>0?u:u-l,dir>0?u+l:u,y,Math.min(y1,y+h),out)}})
  /** A window with a cross of stone, toothed frame and a moulding that ends on small figures. */
  function win(f,u,y,w=1.6,h=2.4,{n=w>1.1?2:1,cross=h>1.3,hood=true,tooth=.55,deep=.3}={}){
    bars(f,u,y,w,h,deep,n,cross);for(const s of [-1,1])teeth(f,u+s*w/2,s,y,y+h+.32,{w:tooth})
    loose(STONE,PLAIN,()=>{block(f,u-w/2,u+w/2,y+h,y+h+.32,.035);block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.13)
      if(hood){const e=w/2+.26,Y=y+h+.34;block(f,u-e,u+e,Y,Y+.13,.16);for(const s of [-1,1]){block(f,u+s*e-.07,u+s*e+.07,Y-.3,Y+.1,.14);block(f,u+s*e-.13,u+s*e+.13,Y-.62,Y-.3,.2)}}})
    return [[f.at(u),y,'rect',w,h,deep,'pane']]
  }
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  /** A chimney of brick with a head of stone on small arches. */
  const flue=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK}={})=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>k.solid(r(0),y0,y1-.9));loose(STONE,PLAIN,()=>{k.solid(r(.04),y1-.9,y1-.35);k.solid(r(.14),y1-1,y1-.88);k.solid(r(.24),y1-.35,y1-.12);k.solid(r(.12),y1-.12,y1)});for(const f of [north(v-w/2,u-l/2,u+l/2),south(v+w/2,u-l/2,u+l/2),east(u+l/2,v-w/2,v+w/2),west(u-l/2,v-w/2,v+w/2)]){const n=Math.max(2,Math.round(f.long/.38));loose('#a39a86',PLAIN,()=>{for(let i=0;i<n;i++)block(f,(i+.5)*f.long/n-.09,(i+.5)*f.long/n+.09,y1-.82,y1-.5,.06)})}}
  /** A dormer of white stone under a pointed gable with leaves along its slopes and a cross on top. */
  function dormer(f,u,y,{w=1.95,h=2.35,crest=2.7,deep=3.2,out=.02,wide=1.25,tall=1.6}={}){
    const g=f.part(u-w/2,u+w/2,out),q=g.at,c=w/2,T=y+h
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.5,T,{openings:[[q(c),y+.42,'rect',wide,tall,.26,'pane']]});m.gable(g,T,T+crest,{thick:.32,cope:null,mid:c})})
    bars(g,c,y+.42,wide,tall,.26,2,true)
    loose(STONE,PLAIN,()=>{block(g,-.08,w+.08,y+.12,y+.3,.12);block(g,-.1,w+.1,T-.06,T+.12,.14)
      for(const s of [-1,1]){const at=j=>[c+s*(c+.05)*(1-j),T+.05+(crest+.05)*j];k.beam(spot(g,at(0)[0],-.08,at(0)[1]),spot(g,at(1)[0],-.08,at(1)[1]),.4,.14);for(let j=1;j<6;j++){const [a,b]=at(j/6.4);const [x,,z]=spot(g,a+s*.1,-.08,0);k.cone(x,z,.05,.15,b+.02,b+.2,5);k.cone(x,z,.15,.03,b+.2,b+.36,5)}
        const [x,,z]=spot(g,c+s*(c-.02),-.05,0);k.cone(x,z,.15,.12,T,T+.45,6);k.cone(x,z,.18,.02,T+.45,T+.9,6)}
      const L=T+crest;for(let i=0;i<3;i++)for(const s of [-1,1])k.beam(spot(g,c+s*(.52-i*.16),.03,T+.25+i*.5),spot(g,c,.03,T+.75+i*.55),.07,.08)
      const [x,,z]=spot(g,c,-.1,0);k.cone(x,z,.12,.09,L,L+.5,6);k.cone(x,z,.09,.2,L+.35,L+.5,6);block(g,c-.3,c+.3,L+.52,L+.7,0,-.2);block(g,c-.1,c+.1,L+.4,L+.95,0,-.2)})
    hip([q(0,-.2),q(0,-deep-1.6),q(w,-deep-1.6),q(w,-.2)],q(c,-.2),q(c,-deep-1.6),T+.06,T+crest*.72,{over:.05,gables:[1,1]})
  }
  /** A round wall with openings, given as [bearing, width, [[y, height, more]]]. */
  function round(x,z,r,y0,y1,list,{ink=PLASTER,kind=PLAIN,n=36,tooth=.45}={}){
    const open=list.flatMap(([b,w,all])=>{const f=side(x,z,r,b,w+1.3);return all.flatMap(([y,h,more])=>win(f,f.long/2,y,w,h,{tooth,...more}))})
    k.using({ink,kind},()=>k.solid(drum(x,z,r,list.map(([b,w])=>[b,w+1.3]),n),y0,y1,{openings:open}))
  }
  const cone=(x,z,r,y0,y1,{n=36,tip=1.7,flare=.32}={})=>{k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,r+flare,r*.93,y0-.12,y0+.45,n);k.cone(x,z,r*.93,.1,y0+.45,y1,n,{under:false})});loose(LEAD,PLAIN,()=>k.cone(x,z,.24,.07,y1-.8,y1+.15,8));m.finial(x,y1+.1,z,tip)}
  const hoop=(x,z,list,ink=STONE)=>loose(ink,PLAIN,()=>{for(const [r0,r1,y0,y1] of list)k.cone(x,z,r0,r1,y0,y1,36)})
  return {slab,bars,teeth,win,belt,flue,dormer,round,cone,hoop}
}

function house(k,m,o,t){
  const {loose,block}=m,a=-15.8,b=12.7,N=-4.7,S=6.7,s=south(S,a,b),n=north(N,a,b),w=west(a,N,S),e=east(b,N,S)
  k.using(story(['Main house','Wohnhaus'],['Antoine de Prie and Madeleine d’Amboise restored the castle from 1460, after the Hundred Years’ War. Cross windows in toothed white stone and dormers with pointed gables look onto the court.','Antoine de Prie und Madeleine d’Amboise stellten die Burg ab 1460 nach dem Hundertjährigen Krieg wieder her. Kreuzfenster in verzahntem weißem Stein und Gauben mit spitzen Giebeln blicken in den Hof.']),()=>{
    const open=[],col=(f,u,q,q0=q)=>open.push(...t.win(f,f.c(u),.55,q0,2.45),...t.win(f,f.c(u),4.35,q,2.4),...t.win(f,f.c(u),7.9,q,2.15))
    col(s,-12.9,1.6);col(s,-2.7,1.6);col(s,3.5,.85,1.6);col(s,10.1,1.45)
    const d=s.c(-6.6);open.push(...t.win(s,d,4.5,1.6,2.35),...t.win(s,d,7.9,1.6,2.15),[s.at(d),.02,'rect',1.5,2.55,.4,'door'])
    // The door: small lights above it, a pointed frame and leaves.
    for(const q of [-1,1])t.teeth(s,d+q*.75,q,0,3.9,{w:.6});loose(STONE,PLAIN,()=>{block(s,d-1,d+1,2.57,4.2,.05);block(s,d-1.15,d+1.15,2.6,2.75,.16);block(s,d-1.15,d+1.15,3.5,3.66,.16);for(const q of [-1,1]){block(s,d+q*1.15-.1,d+q*1.15+.1,2.7,4.7,.18);const [x,z]=s.at(d+q*1.15,.1);k.cone(x,z,.2,.02,4.7,5.5,5);k.beam(o.spot(s,d+q*.75,.1,3.7),o.spot(s,d,.1,4.3),.14,.12)}});loose('#4b423a',PLAIN,()=>{for(let i=0;i<6;i++)block(s,d-.75+i*.27,d-.75+i*.27+.16,2.85,3.4,.07)})
    // Court cornice with small arches.
    t.belt(s,[[10.1,.14,.08],[10.75,.16,.24],[10.9,.12,.34]],1.4);loose(STONE,PLAIN,()=>{block(s,1.4,s.long,10.2,10.75,.05);for(let u=1.7;u<s.long-.2;u+=.62)block(s,u,u+.34,10.32,10.75,.14)})
    // The back towards the meadow.
    const back=(u,q)=>open.push(...t.win(n,n.c(u),.4,q,2.5),...t.win(n,n.c(u),4.6,q,2.3),...t.win(n,n.c(u),8,q,1.9));back(4,1.5);back(-4,1.7);back(9.6,.9);open.push(...t.win(n,n.c(-1.4),4.7,.8,1.2,{hood:false}),...t.win(n,n.c(-8),8,.9,1.7),...t.win(n,n.c(-7.3),1,.7,1.4,{hood:false}),...t.win(n,n.c(-9.2),3.6,.7,1.6,{hood:false}))
    for(const u of [6,1,-3])open.push([n.at(n.c(u)),-2.3,'rect',.7,.7,.3,'dark']);t.belt(n,[[10.7,.18,.2]]);t.teeth(n,0,1,-3.2,10.6)
    loose('#d9cfb4',PLAIN,()=>{const c=n.c(7);k.polygon(Array.from({length:18},(_,i)=>o.spot(n,c+Math.cos(i/18*6.2832)*1.05,.03,6.6+Math.sin(i/18*6.2832)*1.05)))})
    open.push(...t.win(w,w.c(4),4.4,.8,1.5,{hood:false}))
    k.solid(box(a,N,b,S),-4.2,EAVE,{openings:open})
    for(const f of [w,e])m.steps(f,EAVE,RIDGE+.4,{n:11,mid:f.c(.7),half:5.9,ink:STONE,out:.03})
    o.hip([P(b-.4,S),P(a+.4,S),P(a+.4,N),P(b-.4,N)],P(b-.4,.7),P(a+.4,.7),EAVE+.1,RIDGE,{over:.32,gables:[1,1]})
    for(const u of [-12.9,-6.6,3.5,10.1])t.dormer(s,s.c(u),10.95);for(const u of [4,-4])t.dormer(n,n.c(u),10.9,{crest:2.3})
    t.flue(-.5,2.2,2.6,1.15,16,22.2);t.flue(a+.7,1.4,1.3,2.7,17.4,21.8);t.flue(b-.5,.4,1.2,2.2,17.4,21.2)
    // The little stair in the corner: a turret on a pillar.
    const c=s.c(7.4),[x,z]=s.at(c,.55);loose(STONE,ASHLAR,()=>{block(s,c-.62,c+.62,0,3.4,1.05);block(s,c-.5,c+.5,3.4,6.2,.85,-.1,.95);k.cone(x,z,.55,1.02,6.1,7.1,16)});k.using({ink:STONE,kind:ASHLAR},()=>{const f=side(x,z,1.02,bear(180),.8);k.solid(drum(x,z,1.02,[[bear(180),.8]],16),7.1,12.9,{openings:[[f.at(.4),8.1,'rect',.5,1,.2,'pane'],[f.at(.4),11.5,'rect',.5,1,.2,'pane']]})});t.hoop(x,z,[[1.02,1.14,7,7.16],[1.05,1.22,12.75,12.95]]);t.cone(x,z,1.05,12.95,15.8,{n:16,tip:1.1,flare:.22})
  })
}

function towers(k,m,o,t){
  const {loose}=m,[x,z]=P(-17,-6),[a,b]=P(-17.5,5.8)
  k.using(story(['Great tower','Großer Turm'],['The oldest part of the castle, from the 13th century. It rises from the slope above the valley and ends in a crown of white stone that stands out on corbels.','Der älteste Teil der Burg aus dem 13. Jahrhundert. Er steigt aus dem Hang über dem Tal auf und endet in einem Kranz aus weißem Stein, der auf Konsolen vorsteht.']),()=>{
    const small=(y,h=1.5)=>[y,h,{hood:false,cross:true}];t.round(x,z,5.1,-5.5,12.6,[[352,.9,[small(4),small(7.6,1.7),small(10.8,1.2)]],[256,.85,[small(3.6),small(7,1.6)]],[212,.85,[small(4.6),small(8.1,1.6),small(11,1.1)]]],{ink:'#d2c5a6',kind:RUBBLE,n:44})
    t.hoop(x,z,[[5.5,5.12,-5.6,-1.5]],'#c9bd9f')
    k.using({ink:STONE,kind:ASHLAR},()=>{const list=[0,45,90,135,180,225,270,315].map(q=>q+22),r=5.68,ring=drum(x,z,r,list.map(q=>[q,1]),40),open=list.map((q,i)=>{const f=side(x,z,r,q,1);return [f.at(.5),i%2?14.1:14.6,'rect',i%2?.75:.4,i%2?1.35:.6,.35,'dark']});k.cone(x,z,5.2,5.68,12.7,13.1,44);k.solid(ring,13.1,16.6,{openings:open})
      for(let i=0;i<46;i++){const g=i/46*360,f=side(x,z,5.08,g,.34);m.block(f,.02,.32,11.9,13.1,.62,-.1,.1)}})
    t.hoop(x,z,[[5.7,5.82,13,13.16],[5.7,5.95,16.45,16.65]]);t.cone(x,z,5.75,16.65,24.4,{n:44,tip:2.6,flare:.4});t.flue(-16.4,-2.6,1.1,1.1,17.5,23.2)
  })
  k.using(story(['Corner tower','Eckturm'],['A slimmer tower at the southern corner of the house, plastered up to a band of white stone under its roof.','Ein schlankerer Turm an der Südecke des Hauses, verputzt bis zu einem Band aus weißem Stein unter dem Dach.']),()=>{
    t.round(a,b,2.6,-3,11.3,[[bear(262),1.15,[[.8,2.2],[4.6,2.2],[8.1,2]]],[bear(160),.65,[[8.6,1.1,{hood:false}]]]])
    k.using({ink:STONE,kind:ASHLAR},()=>{const bs=[bear(262),bear(205),bear(160),bear(310)];k.solid(drum(a,b,2.75,bs.map(q=>[q,.7]),32),11.3,13.6,{openings:bs.map(q=>[side(a,b,2.75,q,.7).at(.35),12.2,'rect',.45,.75,.3,'dark'])})})
    t.hoop(a,b,[[2.62,2.9,11.15,11.4],[2.78,2.98,13.45,13.65]]);t.cone(a,b,2.8,13.65,20.4,{tip:2.2});loose(STONE,PLAIN,()=>{const f=side(a,b,2.6,bear(160),1);m.block(f,.05,.95,10.1,11.1,.1)})
  })
}

/** The tall corner pavilion with a slanting side towards the court. */
function pavilion(k,m,o,t){
  const {loose,block}=m,E=13.9,plan=[[12.1,-1.7],[15.5,-1.7],[15.5,3.6],[17.8,3.6],[17.8,9],[13.9,9],[12.1,6.9]],f=F(12.1,6.9,13.9,9),s=south(9,13.9,17.8),e=east(17.8,3.6,9)
  k.using(story(['Corner pavilion','Eckpavillon'],['Four floors of single windows under a steep roof, with a small round tower behind. Its corner towards the court is cut off and holds a door.','Vier Geschosse mit einzelnen Fenstern unter steilem Dach, dahinter ein kleiner runder Turm. Die Ecke zum Hof ist abgeschrägt und trägt eine Tür.']),()=>{
    const open=[],c=f.long/2,q={hood:false,tooth:.5};for(const y of [4,7.35])open.push(...t.win(f,c,y,1.15,1.9,{...q,n:1}));open.push(...t.win(f,c,10.85,1.15,2.1,{...q,n:1}),[f.at(c),.02,'round',1.15,2.3,.35,'door'])
    for(const g of [s,e])for(const [y,h] of [[1.5,1.3],[4.2,1.8],[7.5,1.8],[10.8,1.8]])open.push(...t.win(g,g.long/2,y,.95,h,{...q,n:1}))
    k.solid(ring(plan),-1.2,E,{openings:open});for(const [g,u,d] of [[s,0,1],[s,s.long,-1],[e,0,1],[f,0,1],[f,f.long,-1]])t.teeth(g,u,d,0,E-.3,{w:.6});for(const g of [s,e,f])t.belt(g,[[E-.26,.14,.12],[E-.12,.14,.24]])
    loose(STONE,PLAIN,()=>{block(f,c-.8,c+.8,2.2,2.55,.05);for(const g of [-1,1])t.teeth(f,c+g*.58,g,0,2.3,{w:.35})})
    // Roof: a short ridge, slopes down to every corner.
    const R=[13.4,.2],S=[13.4,3.2],T=21.3,v=([u,w],y)=>{const [x,z]=P(u,w);return [x,y,z]},g=(a,b,i)=>[a+(a-14.4)*.05,b+(b-3)*.05],L=plan.map(([a,b])=>v(g(a,b),E-.05)),A=v(R,T),B=v(S,T),C=v([17.95,-.2],E-.05)
    k.using({ink:SLATES,kind:SLATE},()=>{const up=o.up;up(L[4],L[5],B);up(L[5],L[6],B);up(L[6],L[0],A,B);up(L[0],L[1],A);up(L[1],L[2],B,A);up(L[2],L[3],B);up(L[3],L[4],B);k.polygon([...L].reverse());k.polygon(L)})
    loose(LEAD,PLAIN,()=>{k.beam(A,B,.26,.2);for(const [i,q] of [[4,B],[5,B],[6,B],[0,A],[1,A]])k.beam(L[i],q,.14,.12)});for(const q of [R,S]){const [x,z]=P(...q);m.finial(x,T,z,2)}
    // The gable over the slanting side.
    k.using({ink:STONE,kind:ASHLAR},()=>m.gable(f.part(c-.95,c+.95,.03),E-.7,E+1.9,{thick:.5,cope:STONE,copeWide:.16}));for(const j of [.2,.45,.7,.95])for(const g of [-1,1]){const [x,,z]=o.spot(f,c+g*(1-j)*1.05,-.1,0);loose(STONE,PLAIN,()=>k.cone(x,z,.16,.03,E-.5+j*2.5,E-.12+j*2.5,5))}
    const [x,z]=P(18,3);t.round(x,z,1.3,-1,13.6,[[bear(80),.6,[[3.4,1,{hood:false}],[7.2,1,{hood:false}],[11.2,1,{hood:false}]]]],{n:20,tooth:.2});t.hoop(x,z,[[1.35,1.52,13.4,13.62]]);t.cone(x,z,1.35,13.6,18.2,{n:20,tip:1.2});t.flue(17.2,5,.85,1.3,14,18.9)
  })
}

const G=turned(30.1,30.2,88)
/** The gatehouse on the road. */
function gate(k,m,o,t){
  const {loose,block}=m,W=3.85,N=-3.9,S=4,g=G.box,E=8.8,f=G.F(-W,S,W,S),e=G.F(W,S,W,N),n=G.F(W,N,-W,N),w=G.F(-W,N,-W,S),L=f.long
  k.using(story(['Gatehouse','Torhaus'],['The old gate was turned into a small Renaissance lodging in 1500. Two round turrets hang at its corners above the road, and a rich dormer stands between them. It holds the library and a chapel today.','Das alte Tor wurde 1500 zu einer kleinen Renaissancewohnung umgebaut. Über der Straße hängen zwei runde Türmchen an seinen Ecken, dazwischen steht eine reiche Gaube. Heute enthält es die Bibliothek und eine Kapelle.']),()=>k.using({ink:STONE,kind:ASHLAR},()=>{
    const open=[[f.at(1.6),-.1,'rect',.95,2.1,.4,'open'],[f.at(4.9),-.6,'point',2.9,3.8,.7,'open']],q={hood:false,tooth:.22}
    open.push(...t.win(f,3.75,5.1,1.5,1.9,q),...t.win(n,3.8,4.9,1.3,1.8),...t.win(w,4.6,4.9,.8,1.3,q),[n.at(3.2),0,'point',2.8,3.5,.6,'open'])
    k.solid(g(-W,N,W,S),-1.6,E,{openings:open})
    for(const h of [f,e,n,w])t.belt(h,[[3.75,.16,.12],[7.45,.18,.14],[E-.16,.18,.2]],0,h.long,'#c9bfa8')
    loose(RED,WOOD,()=>{block(f,1.15,2.05,-.1,2,-.3,-.4);t.slab(f,[[3.45,2.3],[6.35,2.3],[5.8,2.75],[4.9,3.15],[4,2.75]],-.4,-.5);for(const s of [-1,1])for(let i=0;i<5;i++)block(f,4.9+s*(.16+i*.27)-.12,4.9+s*(.16+i*.27)+.12,-.55,2.3,-.45,-.52)})
    loose(STONE,PLAIN,()=>{block(f,2.75,4.75,4.95,5.1,.16);for(const s of [-1,1]){block(f,3.75+s*.95-.12,3.75+s*.95+.12,5.1,7.2,.1);block(f,3.75+s*.95-.18,3.75+s*.95+.18,7.05,7.3,.18)}block(f,3.4,4.1,4.1,4.75,.07);const a=j=>o.spot(f,4.9+Math.cos(j)*1.66,.03,.0);for(const s of [-1,1])for(let i=0;i<5;i++){const h=j=>[4.9+s*1.62*(1-(j/5)**1.7),1.2+Math.sin(j/5*Math.PI/2)*2.25];const [p,r]=[h(i),h(i+1)];k.beam(o.spot(f,p[0],.02,p[1]),o.spot(f,r[0],.02,r[1]),.1,.34)}})
    // Roof with a short ridge, the chimney in the east wall.
    o.hip([G.P(W,S),G.P(-W,S),G.P(-W,N),G.P(W,N)],G.P(1.4,-.4),G.P(-1.4,-.4),E,15.5,{over:.25})
    const c=G.box(W-1.5,-1.35,W+.02,1.1);k.solid(c,E-.5,16.2);loose(STONE,PLAIN,()=>{k.solid(G.box(W-1.6,-1.45,W+.12,1.2),15.6,15.75);k.solid(G.box(W-1.7,-1.55,W+.22,1.3),16.1,16.4)})
    // Dormers: to the road with pilasters and a scrolled top, to the court a plainer one.
    for(const [h,u,big] of [[f,3.75,1],[n,4,0]]){const y=8.55,l=h.part(u-1.25,u+1.25,.03),i=l.long/2,D=3.1;k.solid([l.at(0),l.at(2.5),l.at(2.5,-D),l.at(0,-D)],y-.4,y+3,{openings:[[l.at(i),y+.5,'rect',1.45,1.95,.3,'pane']]});t.bars(l,i,y+.5,1.45,1.95,.3,2,true)
      loose(STONE,PLAIN,()=>{block(l,-.1,2.6,y+.25,y+.45,.14);for(const s of [-1,1]){block(l,i+s*1.05-.15,i+s*1.05+.15,y+.45,y+2.4,.1);block(l,i+s*1.05-.2,i+s*1.05+.2,y+2.2,y+2.45,.18)}block(l,-.12,2.62,y+2.5,y+2.66,.14);block(l,-.2,2.7,y+2.95,y+3.15,.26)
        const T=y+3.15;t.slab(l,[[i-.62,T],[i+.62,T],[i+.4,T+.9],[i-.4,T+.9]],0,-.4);block(l,i-.55,i+.55,T+.9,T+1.05,.1,-.5);t.slab(l,[[i-.42,T+1.05],[i+.42,T+1.05],[i,T+1.45]],0,-.4);const v=(s,z)=>{const [x,,q]=o.spot(l,s,-.18,0);k.cone(x,q,.12,.2,z,z+.25,7);k.cone(x,q,.2,.05,z+.25,z+.65,7)};v(i,T+1.35);if(big)for(const s of [-1,1]){v(i+s*1.12,T);const j=z=>o.spot(l,i+s*(.62+Math.cos(z)*.24),-.15,T+.35+Math.sin(z)*.24);for(let z=0;z<6;z++)k.beam(j(z),j(z+1),.3,.12)}})
      o.hip([l.at(0,-.3),l.at(0,-D-1),l.at(2.5,-D-1),l.at(2.5,-.3)],l.at(i,-.3),l.at(i,-D-1),y+3.05,y+4.1,{over:.02,gables:[1,1]})}
    // Turrets on stems of rings at both corners.
    for(const s of [-1,1]){const [x,z]=G.P(s*(W-.05),S-.1),r=1.15,b=G.bear(s>0?125:235),b2=G.bear(s>0?95:262),list=[[b,.85],[b2,.85]],at=q=>side(x,z,r,q,.85).at(.42);for(let i=0;i<5;i++)k.cone(x,z,.2+i*.2,.36+i*.2,2.15+i*.34,2.5+i*.34,20)
      k.solid(drum(x,z,r,list,22),3.85,10.4,{openings:[[at(b),5.2,'rect',.55,1.05,.25,'pane'],[at(b),8.6,'rect',.55,1.05,.25,'pane']]});t.hoop(x,z,[[1.17,1.31,3.72,3.92],[1.17,1.31,7.45,7.63],[1.17,1.35,10.2,10.42]],'#c9bfa8');t.cone(x,z,1.19,10.4,14.4,{n:22,tip:1.5,flare:.26})}
    {const [x,z]=G.P(-W-.55,N-.35);k.solid(arc(x,z,1.5,22.5,382.5,8).reverse(),-1,9.7,{openings:[[side(x,z,1.38,315,1).at(.5),5,'rect',.4,1,.25,'dark'],[side(x,z,1.38,315,1).at(.5),1.2,'rect',.4,1,.25,'dark']]});t.hoop(x,z,[[1.48,1.6,3.75,3.9],[1.48,1.6,7.45,7.62],[1.48,1.62,9.5,9.72]],'#c9bfa8');t.cone(x,z,1.42,9.7,14,{n:16,tip:1.4,flare:.26})}
  }))
}

/** A wall with broad low merlons along points of the map, top and foot each [y at the start, y at its end]. */
function wall(k,m,pts,[t0,t1],[f0,f1],{thick=.6,every=2.6,gap=.8,high=.45,base='#b0a48b'}={}){
  const long=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])),all=long.reduce((a,b)=>a+b);let s=0
  pts.slice(1).forEach((p,i)=>{const f=face(pts[i],p),n=Math.max(1,Math.round(f.long/every)),e=f.long/n
    for(let j=0;j<n;j++){const q=(s+(j+.5)*e)/all,T=t0+(t1-t0)*q,B=f0+(f1-f0)*q,r=(a,b,y0,y1,o=0)=>k.solid([f.at(a,o),f.at(b,o),f.at(b,-thick-o),f.at(a,-thick-o)],y0,y1);k.using({ink:base,kind:RUBBLE},()=>r(j*e,(j+1)*e,B-1,T));k.using({ink:'#cbc2ad',kind:PLAIN},()=>{r(j*e,(j+1)*e,T,T+.12,.05);r(j*e+gap/2,(j+1)*e-gap/2,T+.12,T+high);r(j*e+gap/2,(j+1)*e-gap/2,T+high,T+high+.14,.06)})}
    s+=f.long})
}

function road(k,m,o,t){
  const {loose,block}=m,x=-5.7,z=38.7
  k.using(story(['Tower on the road','Turm an der Straße'],['A round tower guarded the southern corner of the outer wall. The stub of a broken wall still stands on its inner side.','Ein runder Turm bewachte die Südecke der äußeren Mauer. An seiner Innenseite steht noch der Rest einer abgebrochenen Mauer.']),()=>{
    t.round(x,z,3,-4.6,7.3,[[118,.7,[[4,1.8,{hood:false}],[.2,1.6,{hood:false}]]],[215,.5,[[1,.7,{hood:false,cross:false}]]]],{ink:'#c4b391',kind:RUBBLE,n:36});t.hoop(x,z,[[3,3.12,7,7.25],[3.12,3.3,7.25,7.5]]);t.cone(x,z,3.05,7.55,15.8,{tip:2.2})
    const w=(e,f)=>[[x-.75-e,z+f+e],[x+.75+e,z+f+e],[x+.75+e,z+f-1-e],[x-.75-e,z+f-1-e]];k.using({ink:BRICKS,kind:BRICK},()=>k.solid(w(0,2.75),7.2,12.7));loose(STONE,PLAIN,()=>{k.solid(w(.04,2.75),12.6,13.2);k.solid(w(.2,2.75),13.2,13.5)})
    k.using({ink:'#bcae90',kind:RUBBLE},()=>{const f=face([x+2.6,z-1.2],[x+1.9,z-5]);f.long;for(const [a,b,y] of [[0,.9,5.2],[.9,1.7,4],[1.7,2.5,2.6],[2.5,3.6,1.2]])k.solid([f.at(a),f.at(b),f.at(b,-.8),f.at(a,-.8)],-3,y)})
  })
}

function garden(k,m,o,t,ground,p){
  const {loose,block}=m,flat=(r,y,ink,kind=CLOTH)=>loose(ink,kind,()=>k.lid(r,y))
  k.using(story(['Bastion garden','Garten auf der Bastion'],['High walls hold the garden above the road and the valley. A sunken path separates it from the court.','Hohe Mauern halten den Garten über Straße und Tal. Ein vertiefter Weg trennt ihn vom Hof.']),()=>{
    k.using({ink:'#b8ab90',kind:RUBBLE},()=>k.solid(GARDEN,-8,-.45,{top:[SAND,CLOTH]}));wall(k,m,[...GARDEN.slice(0,7)],[-.4,-.4],[-6,-5],{thick:.55})
    const line=(a,b,w)=>{const f=face(a,b);flat([f.at(0,w),f.at(f.long,w),f.at(f.long,-w),f.at(0,-w)],-.36,SAND)};flat([[-24,16.6],[-18,14],[-15.6,18],[-12,31],[-12.6,36.5],[-20,38],[-27.6,29.5],[-27.2,24]],-.4,GRASS)
    line([-24.6,20.4],[-19.4,18],.42);line([-24,21.6],[-14.6,23.6],.42);line([-24.4,23],[-19.6,36],.42);line([-26,24],[-26,31],.42);line([-12.4,31.5],[-19,36.5],.42)
    loose('#4e6b3a',LEAVES,()=>{for(const [x,z,r] of [[-23.6,17.1,1.1],[-21.2,17.6,.8],[-19,18.1,1],[-16.6,18.5,.9],[-25.4,21.3,1.1],[-25.6,23,1.1],[-24.4,22.6,1],[-15.2,22.5,1],[-14.6,24.5,1.1],[-12.9,28.7,1.1],[-12.2,30.2,1],[-26.4,31,1.2],[-20.8,36.5,1],[-19.4,36.2,1.1],[-18.2,37.2,1]]){const y=-.4;k.cone(x,z,r*.75,r,y,y+r*.5,10);k.cone(x,z,r,r*.75,y+r*.5,y+r*1.05,10);k.cone(x,z,r*.75,.1,y+r*1.05,y+r*1.4,10)}})
  })
  // Court, sunken path, walls along the road.
  k.using({ink:'#b8ab90',kind:RUBBLE},()=>{const f=face([-11,17],[-4.9,35]);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.7),f.at(0,-.7)].reverse(),-3,.05);k.solid([f.at(0,.35),f.at(f.long,.35),f.at(f.long,-.35),f.at(0,-.35)],-3,.12)})
  wall(k,m,[[-2.9,39.8],[10,38.6],[26,35.4]],[.05,.35],[-3.4,-1.4]);wall(k,m,[[34.4,34.6],[53,30.8]],[1.6,2.3],[-1,-.2]);wall(k,m,[[33,-31.2],[21.5,-32.6],[-8.5,-12.9],[-15,-8.6]].reverse(),[-2.6,-2.6],[-6.5,-6.5],{thick:.5,high:.35})
  loose('#4e6b3a',LEAVES,()=>{for(let i=0;i<13;i++){const x=1+i*1.9,z=36-i*.24;k.cone(x,z,1,1.25,-.1,.7,9);k.cone(x,z,1.25,.8,.7,1.35,9);k.cone(x,z,.8,.1,1.35,1.65,9)}})
  // The flat annexe behind the pavilion.
  const an=[[4.4,-13.4],[15.6,-21.2],[22.4,-12.4],[17.5,-8.2],[11,-8]].reverse();k.using({ink:'#ece7da',kind:PLAIN},()=>{const w=face([15.6,-21.2],[4.4,-13.4]);k.solid(an.slice().reverse().reverse(),-4,.02,{top:['#e3dfd4',PAVING],openings:[2,4.6,7.2,9.8,12].map(u=>[w.at(u),-2.6,'rect',1.2,1.6,.25,'pane'])});m.balustrade(face([15.6,-21.2],[4.4,-13.4]),0,13.6,.02,{h:.9,out:-.25,step:.5,ink:'#ece7da'})})
  // The well on the court.
  const [x,z]=P(-10.5,20);k.using(story(['Well','Brunnen'],['A round well of carved stone on two steps, under a frame of wrought iron.','Ein runder Brunnen aus behauenem Stein auf zwei Stufen, darüber ein Gestell aus Schmiedeeisen.']),()=>{k.using({ink:'#a89f8c',kind:PLAIN},()=>{k.solid(arc(x,z,2.6,22,382,8).reverse(),-.4,.25);k.solid(arc(x,z,1.9,22,382,8).reverse(),.2,.5)});loose('#c3b594',ASHLAR,()=>{k.cone(x,z,.95,.88,.5,1.5,16);k.cone(x,z,1.02,1.02,1.5,1.66,16)});loose('#2f3230',IRON,()=>{for(const g of [0,120,240]){const a=g/57.3,c=[x+Math.sin(a)*.85,z-Math.cos(a)*.85];k.beam([c[0],1.6,c[1]],[c[0],3.9,c[1]],.06);k.beam([c[0],3.9,c[1]],[x,4.5,z],.06)}k.cone(x,z,.05,.05,3.4,5,6);k.cone(x,z,.16,.02,5,5.3,6)})})
  for(const u of [-9.6,-3.9]){const [a,b]=P(u,8.2);loose('#c08d5e',PLAIN,()=>k.cone(a,b,.35,.5,0,1.05,10));loose('#56703c',LEAVES,()=>{k.cone(a,b,.5,1,1.05,1.7,9);k.cone(a,b,1,.2,1.7,2.4,9)})}
}

function farm(k,m,o,t,ground,p){
  const {loose,block}=m,WHITE='#e6dec9'
  /** A long range: the ends of its ridge on the map, half its width, foot, eaves and ridge. to: openings of its right side as seen from a to b, [u, y, kind, w, h, back]. */
  const range=(a,b,half,y0,E,T,right=[],left=[],{hip=[0,0],ink=WHITE}={})=>{
    const c=face(a,b),q=c.at,L=c.long,r=face(q(0,half),q(L,half)),l=face(q(L,-half),q(0,-half)),open=[...right.map(([u,...p])=>[r.at(u),...p]),...left.map(([u,...p])=>[l.at(u),...p])]
    k.using({ink,kind:ASHLAR},()=>k.solid([q(0,half),q(L,half),q(L,-half),q(0,-half)],y0-1.5,E,{openings:open}))
    for(const f of [r,l]){t.belt(f,[[E-.22,.24,.24]]);t.belt(f,[[y0+.6,.14,.05]],0,f.long,GREY)}
    for(const [f,list] of [[r,right],[l,left]])for(const [u,y,kind,w,h] of list)loose(STONE,PLAIN,()=>{block(f,u-w/2-.2,u+w/2+.2,y+h+.02,y+h+.24,.06);if(kind==='rect')block(f,u-w/2-.12,u+w/2+.12,y-.14,y,.1)})
    k.using({ink,kind:ASHLAR},()=>{for(const [f,h] of [[face(q(0,-half),q(0,half)),hip[0]],[face(q(L,half),q(L,-half)),hip[1]]])if(!h){m.gable(f,E,T+.35,{thick:.45,cope:STONE,copeWide:.2});const [x,,z]=o.spot(f,half,-.2,0);k.cone(x,z,.16,.28,T+.5,T+1.15,7)}})
    o.hip([q(L,half),q(0,half),q(0,-half),q(L,-half)].reverse().reverse(),q(L-hip[1],0),q(hip[0],0),E,T,{over:.2,gables:[!hip[1],!hip[0]]})
  }
  k.using(story(['Outbuildings','Wirtschaftshof'],['The long ranges around the farmyard were built in 1840 for M. de Farville. They hold a museum of hunting.','Die langen Flügel um den Wirtschaftshof entstanden 1840 für M. de Farville. Sie enthalten ein Jagdmuseum.']),()=>{
    const slit=(us,y)=>us.map(u=>[u,y,'round',1.1,.6,.25,'dark'])
    range([80.4,11.8],[57.2,25.6],4.35,2.6,8,12.6,[],[...slit([5,10,15,20],6.4),[24.5,3.6,'rect',.8,1.5,.25,'door'],[22.2,3.6,'rect',.8,1.5,.25,'door']].map(([u,...p])=>[27-u,...p]))
    range([94.7,-.3],[122,-31.8],4.6,3,9.3,13.8,[[6,4.4,'round',1.1,1.8,.3,'dark'],[10,4.4,'round',1.1,1.8,.3,'dark'],[14.5,4.4,'round',1.1,1.8,.3,'dark'],...slit([4.5,9,14,21,26,31],7.6),[27,3,'round',2.6,3.4,.35,'door'],[34,4.4,'rect',.9,1.5,.3,'door']],[])
    const row=(y,h,from,to,n)=>Array.from({length:n},(_,i)=>[from+(to-from)*i/(n-1),y,'rect',1,h,.25,'pane'])
    range([48.5,-19],[88.4,-34],4.5,2,7.4,11.4,[...row(2.7,1.7,3,38,10),...row(5.2,1.4,3,38,10)],[]);range([87.6,-39],[110.4,-46.5],7.6,2,8.2,14.2,[],[],{hip:[0,5]});range([37.6,-26.8],[45.5,-15.2],4.4,0,5.2,8.2,[[9,1,'rect',1,1.6,.25,'pane'],[5,1,'rect',1,1.6,.25,'pane']],[])
    for(const [a,b,h] of [[64,-26.6,12.4],[82,-31.6,13],[55.5,-29,11]])k.using({ink:BRICKS,kind:BRICK},()=>k.box(frame(a,b,69),1.2,.7,8,h))
  })
  const x=88.4,z=6.7;if(p.tree)for(const [a,b,h,kind] of [[53,-1,18,'round'],[62,-1,19,'round'],[73,-1,17,'round'],[51,13,19,'fir'],[50,23,17,'fir'],[55,17,17,'fir']])p.tree(a,b,{y:ground(a,b),h,kind})
  k.using(story(['Dovecote','Taubenturm'],['A round dovecote with a roof of tiles stands beside the red gate of the farmyard.','Ein runder Taubenturm mit Ziegeldach steht neben dem roten Tor des Wirtschaftshofs.']),()=>{k.using({ink:'#cdb99a',kind:PLAIN},()=>k.cone(x,z,4.05,3.95,1.5,13,34));t.hoop(x,z,[[4.02,4.12,8.7,8.9],[4,4.25,12.75,13]]);k.using({ink:'#8a6455',kind:TILES},()=>k.cone(x,z,4.4,.1,12.95,17.2,34));m.finial(x,17.1,z,1.1)
    const f=face([82.6,15.4],[98,3]),q=f.at,L=f.long;k.using({ink:WHITE,kind:ASHLAR},()=>k.solid([q(0),q(L),q(L,-.7),q(0,-.7)],1.6,8.7,{openings:[[q(16.6),3,'round',3.8,4.5,.45,'door'],[q(12.7),3.3,'round',1.1,2.5,.35,'door'],[q(2),4,'rect',.8,1.6,.3,'door']]}));loose('#a29a88',PLAIN,()=>block(f,0,L,8.7,8.95,.15,-.85));m.arch(f,16.6,5.6,5.6,1.98,.4,.05,12)
    loose(RED,WOOD,()=>{for(let i=0;i<10;i++)block(f,16.6-1.8+i*.37,16.6-1.8+i*.37+.32,3.05,5.6+Math.sqrt(Math.max(0,3.5-(i*.37-1.65)**2)),-.38,-.5);block(f,12.2,13.2,3.35,5.2,-.28,-.4)})})
}

export const castle=surveyed({
  id:'montpoupon',name:['Château de Montpoupon','Schloss Montpoupon'],place:['Céré-la-Ronde, France','Céré-la-Ronde, Frankreich'],spot:[1.14124,47.25302],zero:101,survey:200,office:'fr',park:150,reach:230,woods:[60,.25],themes:[['5',['Late Gothic and Renaissance','Spätgotik und Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>195||clearOf([...BARE])(x,z),
  level:[[DITCH,-2.2]],
  look:{loose:true,wall:['#d8ccb2',6],trim:'#e2d9c4',windows:{wide:1,high:1.4,every:4.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines and the heights of the roofs. The laser missed the tower on the road; its place follows the aerial picture and its height the photographs. Fronts, dormers, chimneys and the gatehouse are drawn by hand after photographs, to about half a metre. Estimated are the north-east gable of the house, the small tower behind the pavilion, the court side of the gatehouse and the yard side of the outbuildings. Carvings are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse und die Höhen der Dächer. Den Turm an der Straße hat der Laser verfehlt; seine Lage folgt dem Luftbild, seine Höhe den Fotografien. Fronten, Gauben, Kamine und das Torhaus sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind der Nordostgiebel des Hauses, der kleine Turm hinter dem Pavillon, die Hofseite des Torhauses und die Hofseite der Nebengebäude. Der Bauschmuck ist vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house with its towers, the gatehouse and the outbuildings above the valley.','Das Haus mit seinen Türmen, Torhaus und Nebengebäude über dem Tal.']]],
  mini:{view:[[0,5,10],200,30,125],foot:-8},home:[[2,4,14],199,13,118],cover:[[-3,8,12],206,8,92],
  sights:[[['Court front','Hoffront'],[1,6,2],150,4,52],[['Gatehouse','Torhaus'],[29,6,31],158,3,27],[['Great tower','Großer Turm'],[-12,6,1],285,2,52],[['Seen from the road','Von der Straße aus'],[-3,4,14],214,3,84],[['Court door','Hoftür'],[-3,4,8],150,2,17],[['Outbuildings','Nebengebäude'],[86,7,2],150,10,40],[['From above','Von oben'],[20,0,0],165,48,190]],
  story:[['The name goes back to the Germanic clan of the Poppo, who settled here in the time of Charlemagne: Mons Poppo, the hill of the Poppo. The great round tower is what remains of the fortress of the 13th century.','Der Name geht auf die germanische Sippe der Poppo zurück, die sich zur Zeit Karls des Großen hier niederließ: Mons Poppo, der Hügel der Poppo. Von der Festung des 13. Jahrhunderts blieb der große runde Turm.'],
    ['The castle came out of the Hundred Years’ War in poor shape. Antoine de Prie and Madeleine d’Amboise restored it from 1460, and Aymar de Prie took it over in 1490. In 1500 the gatehouse became a Renaissance lodging.','Den Hundertjährigen Krieg überstand die Burg in schlechtem Zustand. Antoine de Prie und Madeleine d’Amboise stellten sie ab 1460 wieder her, 1490 übernahm sie Aymar de Prie. Um 1500 wurde das Torhaus zu einer Renaissancewohnung.'],
    ['The Marquis de Tristan bought the castle in 1763 and began to restore it, until the Revolution interrupted the work; only the chapel was destroyed. In 1857 it went to Jean Baptiste de la Motte Saint Pierre, and work in the late 19th and early 20th century gave it back its Renaissance look.','Der Marquis de Tristan kaufte das Schloss 1763 und begann mit der Erneuerung, bis die Revolution die Arbeiten unterbrach; zerstört wurde nur die Kapelle. 1857 kam es an Jean Baptiste de la Motte Saint Pierre, und Arbeiten im späten 19. und frühen 20. Jahrhundert gaben ihm sein Renaissancebild zurück.']],
  sources:[['Blois Chambord tourism: Château de Montpoupon','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/montpoupon-castle/'],['Château de Montpoupon: school dossier','https://www.montpoupon.com/wp-content/uploads/2023/03/Dossier-pedagogique-cycle-2-montpoupon-.pdf'],['Château de Montpoupon: press kit 2026','https://www.montpoupon.com/wp-content/uploads/2026/05/DP-Mtpp-2026.pdf']]
})
