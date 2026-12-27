import {inValley} from './valley.js'
import town from './towns/mainzzitadelle.js'
import {builder} from './upper.js'
import {GLASS,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE} from './kit.js'
import {drum,side} from './facade.js'

// Walls, ditch, roofs and heights follow the laser survey and the building model of the state, fronts the photographs. Level 0 is the parade ground, 115 m above the sea.
const WHITE='#efece4',RED='#a66d5e',DARK='#7c4032',ROOF='#53565b',STONE='#a59d8a',GREEN='#75904f',GOLD='#cfa650',rad=v=>v/57.2958,line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
// The outer wall, seen from outside from left to right: [x, z, top].
const E=[207,18,-2],N=[-5,-218,-8.4],W=[-211,-38,6.3]
const RING=[[84,-52,-1.6],[50,-90,-1.6],[18,-122,-2.4],[18,-122,-4.4],[36,-140,-6.3],N,[-54,-148,-2.8],[-41,-126,-2.2],[-114,-63,1.4],[-136,-77,2.2],W,[-134,17,5.8],[-107,15,5.4],[-40,93,5.2],[-49,118,4.5],[-16,184,3.6],[12,185,4],[51,130,3.2],[40,104,2.8],[108,43,1.3],[126,60,.4],E,[139,-32,-2],[116,-16,-.7],[84,-52,-.7]]
/** Axes of a building: from [x, z], p along the bearing of (c, s), q to the left of it on the map or to the right. */
const axes=(X,Z,c,s,t=1)=>(p,q)=>[X+p*c+q*s*t,Z+p*s-q*c*t],K=axes(35.6,-70,.681,.732),L=axes(-6.4,53.6,.7415,-.671,-1),M=axes(-39.1,45.6,.671,.7415)
function more(k,ground,p){
  const B=builder(k,ground,{stone:STONE,roof:ROOF,white:WHITE,trim:RED,bar:'#f1efe8',edge:'#4a4c50'}),{m,R,u:use,item,pane,loose,block,F,spot,wall}=B,up=(...w)=>use({ink:ROOF,kind:SLATE},()=>R.up(w)),P=([x,z],y)=>[x,y,z]
  const win=(f,u,y,w=1.15,h=2.1,{kind='rect',bars=[2,3]}={})=>{loose(RED,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.1)-.12,u+s*(w/2+.1)+.12,y-.05,y+h+.05,.06);block(f,u-w/2-.22,u+w/2+.22,y+h,y+h+.22,.08);block(f,u-w/2-.28,u+w/2+.28,y-.2,y,.12)});return pane(f,u,y,w,h,{ink:RED,kind,frame:.06,bars})}
  const quoins=(f,y0,y1,both=true)=>loose(RED,PLAIN,()=>{for(const e of both?[0,1]:[0])for(let y=y0,i=0;y<y1-.3;y+=.55,i++){const w=i%2?.95:.6;block(f,e?f.long-w:0,e?f.long:w,y+.03,Math.min(y1,y+.52),.07)}})
  const eaves=(f,y)=>loose(RED,PLAIN,()=>{block(f,-.1,f.long+.1,y-.55,y-.2,.18);block(f,-.35,f.long+.35,y-.2,y+.04,.45)})
  /** A dormer with a low arch on the steep part of a roof. */
  const dorm=(f,u,y,s=1)=>{const w=.62*s,h=1.45*s;loose(ROOF,SLATE,()=>block(f,u-w-.05,u+w+.05,y,y+h+.12,.02,-1.5));loose(RED,PLAIN,()=>{for(const e of [-1,1])block(f,u+e*w-.1,u+e*w+.1,y,y+h,.1);block(f,u-w-.18,u+w+.18,y+h,y+h+.14,.18);block(f,u-w*.6,u+w*.6,y+h+.14,y+h+.28,.16);block(f,u-w-.12,u+w+.12,y-.08,y+.06,.16)});loose('#eceae3',PLAIN,()=>block(f,u-w+.08,u+w-.08,y+.06,y+h,.04));loose('#74828a',GLASS,()=>{for(const e of [-1,1])for(const v of [.14,.78])block(f,u+e*.25*s-.19*s,u+e*.25*s+.19*s,y+v*s,y+(v+.54)*s,.06)})}
  /** A mansard roof over four corners, the first two at the ends of a long side. steep: height and depth of its lower part. */
  const mansard=(c,e,[h,d],rise,over=.45)=>{
    const low=B.grow(c,over),mid=B.grow(c,-d),far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),long=far(mid[0],mid[1]),wide=far(mid[1],mid[2]),t=Math.min(.5,wide/2/long),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),a=mix(mid[0],mid[3],.5),b=mix(mid[1],mid[2],.5),x=P(mix(a,b,t),e+h+rise),y=P(mix(a,b,1-t),e+h+rise),q=mid.map(v=>P(v,e+h)),o=low.map(v=>P(v,e-.05))
    for(let i=0;i<4;i++){const j=(i+1)%4;up(o[i],o[j],q[j],q[i])}up(q[0],q[1],y,x);up(q[1],q[2],y);up(q[2],q[3],x,y);up(q[3],q[0],x);loose(DARK,PLAIN,()=>{for(let i=0;i<4;i++)k.beam(P(mid[i],e+h),P(mid[(i+1)%4],e+h),.22,.16)})
    return c.map((v,i)=>F(B.grow(c,-.18)[i],B.grow(c,-.18)[(i+1)%4]))
  }
  const stack=(x,z,y0,y1,w=.9,turn=43)=>B.stack(x,z,turn,y0,y1,w*1.5,w,'#8b8378'),box=(A,p0,p1,q0,q1)=>[A(p0,q0),A(p1,q0),A(p1,q1),A(p0,q1)]

  item(['Walls and bastions','Mauern und Bastionen'],['Elector Johann Philipp von Schönborn had a regular square built around an older fort from 1655. Four pointed bastions, named Germanicus, Drusus, Tacitus and Alarm, cover each stretch of the wall from the side. A dry ditch 30 to 50 metres wide surrounds them.','Kurfürst Johann Philipp von Schönborn ließ ab 1655 um eine ältere Schanze ein regelmäßiges Viereck bauen. Vier spitze Bastionen, Germanicus, Drusus, Tacitus und Alarm, decken jedes Stück der Mauer von der Seite. Ein trockener Graben von 30 bis 50 Metern Breite umgibt sie.'],()=>{
    for(let i=1;i<RING.length;i++){
      const [x0,z0,t0]=RING[i-1],[x1,z1,t1]=RING[i],l=Math.hypot(x1-x0,z1-z0);if(l<1)continue
      const f=F([x0,z0],[x1,z1]),n=Math.max(1,Math.round(l/7)),cuts=i===1?[0,6.4,12.8,19.2,29.6,36,43.5,l]:line(0,l,n+1),top=u=>t0+(t1-t0)*u/l,foot=u=>Math.min(ground(...f.at(u,1.6)),ground(...f.at(u,3)),top(u)-2)-1.2
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],b=cuts[j],q=(u,o,y)=>spot(f,u,o,y),c=u=>top(u)-1.5,s=u=>.35+(c(u)-foot(u))*.13
        if(i===1&&j===4)continue // the main gate stands here
        // The sloping wall, a red moulding, the upright parapet above it.
        use({ink:STONE,kind:RUBBLE},()=>{k.quad(q(a,s(a),foot(a)),q(b,s(b),foot(b)),q(b,.35,c(b)),q(a,.35,c(a)));k.quad(q(a,.3,c(a)),q(b,.3,c(b)),q(b,.3,top(b)),q(a,.3,top(a)));k.quad(q(b,-1.2,c(b)-1.5),q(a,-1.2,c(a)-1.5),q(a,-1.2,top(a)),q(b,-1.2,top(b)))})
        loose('#b3ab99',PLAIN,()=>k.quad(q(a,.36,top(a)),q(b,.36,top(b)),q(b,-1.25,top(b)+.12),q(a,-1.25,top(a)+.12)));loose('#94604e',PLAIN,()=>k.beam(q(a,.38,c(a)),q(b,.38,c(b)),.3,.26))
      }
    }
    // Red corner stones and the remains of the sentry boxes on the points.
    for(const i of [4,5,6,9,10,11,14,17,20,21,22]){
      const [x,z,t]=RING[i],a=RING[i-1],b=RING[i+1],u=(q)=>{const l=Math.hypot(x-q[0],z-q[1]);return [(x-q[0])/l,(z-q[1])/l]},[d,e]=[u(a),u(b)],l=Math.hypot(d[0]+e[0],d[1]+e[1]),o=[(d[0]+e[0])/l,(d[1]+e[1])/l],g=ground(x+o[0]*3,z+o[1]*3)-1,h=t-1.5-g
      loose('#8d5546',RUBBLE,()=>{for(let v=0;v<h;v+=.9){const s=.5+(h-v)*.13*1.25,w=(v/.9|0)%2?1.5:1;for(const r of [d,e]){const c=[x+o[0]*s,z+o[1]*s];k.beam([c[0]-r[0]*w+o[0]*.08,g+v+.42,c[1]-r[1]*w+o[1]*.08],[c[0]+o[0]*.08,g+v+.42,c[1]+o[1]*.08],.5,.84)}}})
      const X=x+o[0]*.5,Z=z+o[1]*.5;loose('#94604e',PLAIN,()=>{for(const [r,y] of [[.7,-2.7],[1,-2.2],[1.3,-1.7]])k.cone(X,Z,r-.12,r,t+y,t+y+.5,14)});use({ink:'#aba28f',kind:RUBBLE},()=>k.cone(X,Z,1.2,1.2,t-1.2,t+.75+(i%3)*.3,14))
    }
  })
  item(["Commandant's building",'Kommandantenbau'],['This building of 1696 stands on the wall above the gate. Two short wings frame a terrace. The sundial on the side of the court is much younger.','Dieser Bau von 1696 steht auf der Mauer über dem Tor. Zwei kurze Flügel rahmen eine Terrasse. Die Sonnenuhr auf der Hofseite ist viel jünger.'],()=>{
    const e=10.3,main=box(K,0,43.5,0,16.3),f=[0,1,2,3].map(i=>F(main[i],main[(i+1)%4])),us=line(1.9,41.6,14),y0=-6
    wall(f[0],e,[...us.flatMap(u=>win(f[0],u,6.3,1.15,2.3)),...us.slice(0,6).flatMap(u=>[...win(f[0],u,.8,1.1,2.2),...win(f[0],u,-3.5,.8,1.2,{bars:[2,2]})]),...win(f[0],us[8],-3.2,.9,1.3,{bars:[2,2]}),[f[0].at(us[6]),-4.4,'rect',1.4,3,.3,'door'],[f[0].at(32.4),-4.6,'round',3.9,4.9,2.2,'dark'],[f[0].at(38.6),-4.2,'rect',1.6,2.6,.3,'door']],{y0});eaves(f[0],e)
    loose(RED,PLAIN,()=>{const g=f[0];m.arch(g,32.4,-4.6,-1.65,1.95,.55,.14,16);block(g,32.05,32.75,.2,1.1,.3);for(const s of [-1,1]){block(g,us[6]+s*.95-.2,us[6]+s*.95+.2,-4.6,-1.2,.2);block(g,37.7+(s+1)*.95-.05,37.7+(s+1)*.95+.18,-4.3,-1.5,.08)}block(g,us[6]-1.4,us[6]+1.4,-1.2,-.85,.4);block(g,us[6]-.95,us[6]+.95,-.85,-.2,.2);block(g,us[6]-.6,us[6]+.6,-.2,.35,.24);block(g,37.5,39.8,-1.5,-1.25,.1)});[win(f[0],us[6],.6,.8,1.1,{bars:[2,2]})]
    // The sundial between two busts.
    const s=(u,y,r,o,ink,n=24)=>loose(ink,PLAIN,()=>k.polygon(line(0,360-360/n,n).map(a=>spot(f[0],u+Math.cos(rad(a))*r,o,y+Math.sin(rad(a))*r))));s(37.4,2.9,1.75,.03,'#d9c17e');s(37.4,2.9,1.55,.04,GOLD);s(37.4,2.9,.38,.06,'#f0e8cf');loose(RED,PLAIN,()=>{for(let i=0;i<10;i++){const a=195+i*15;k.beam(spot(f[0],37.4+Math.cos(rad(a))*1.05,.06,2.9+Math.sin(rad(a))*1.05),spot(f[0],37.4+Math.cos(rad(a+15))*1.05,.06,2.9+Math.sin(rad(a+15))*1.05),.34,.03)}for(const d of [-2.7,2.7]){block(f[0],37.4+d-.4,37.4+d+.4,.9,1.1,.42);block(f[0],37.4+d-.22,37.4+d+.22,1.1,1.5,.36);const [x,z]=f[0].at(37.4+d,.2);k.cone(x,z,.16,.14,1.5,1.85,8)}});loose('#4a463e',IRON,()=>k.beam(spot(f[0],37.4,.05,3),spot(f[0],37.4,.8,2.2),.05,.05))
    wall(f[1],e,line(2,14.4,5).flatMap(u=>[...win(f[1],u,6.3),...win(f[1],u,1.2)]),{y0});eaves(f[1],e);wall(f[3],e,line(2,14.4,5).flatMap(u=>[...win(f[3],u,6.3),...win(f[3],u,.8)]),{y0});eaves(f[3],e)
    const back=F(K(32.7,16.3),K(10.8,16.3));wall(back,e,line(2.2,19.7,7).flatMap(u=>[...win(back,u,6.3),...win(back,u,2.9,1.15,2.3)]),{y0:0});eaves(back,e)
    const r=mansard(main,e,[2.9,1],2.6);for(const u of us)dorm(r[0],u,e+.75);for(const u of line(2.4,14,4)){dorm(r[1],u,e+.75);dorm(r[3],u,e+.75)}for(const u of line(12.6,30.9,6))dorm(r[2],u,e+.75)
    for(const [a,b] of [[0,10.8],[32.7,43.5]]){
      const c=box(K,a,b,9,23.5),q=[1,2,3].map(i=>F(c[i],c[(i+1)%4])),[g,n,w]=q,wide=[2,5.4,8.8];for(const [h,us] of [[g,[8.6,12.2]],[n,wide],[w,[2.3,5.9]]]){wall(h,e,us.flatMap(u=>[...win(h,u,6.3,1.2,2.4),...h===n||a===(h===w?0:32.7)?win(h,u,.8,1.2,2.3):win(h,u,3.1,1.2,2.1)]),{y0:-2.4});eaves(h,e);loose(RED,PLAIN,()=>block(h,0,h.long,-1.7,-1.35,.12))}
      quoins(n,-1.3,e-.6);quoins(F(g.at(g.long-7.2),g.at(g.long)),-1.3,e-.6);quoins(F(w.at(0),w.at(7.2)),-1.3,e-.6)
      const h=mansard([c[1],c[2],c[3],c[0]],e,[2.9,1],2.6);for(const u of wide)dorm(h[1],u,e+.75);for(const u of [9,12.2])dorm(h[0],u,e+.75);for(const u of [2.3,5.5])dorm(h[2],u,e+.75)
    }
    // The terrace with its balustrade.
    const t=F(K(32.7,23.5),K(10.8,23.5)),T=2.6;wall(t,T,[3,18.9].flatMap(u=>win(t,u,-.6,1.2,2)),{y0:-2.4});use({ink:'#b8afa0',kind:PLASTER},()=>k.lid(box(K,10.8,32.7,16.3,23.5),T));loose(RED,PLAIN,()=>{block(t,0,21.9,T-.3,T+.05,.22);block(t,0,21.9,T+.95,T+1.15,.12,-.3);for(let u=.3;u<21.9;u+=.42)if(Math.abs(u-10.95)>4.6)block(t,u-.09,u+.09,T,T+1,-.02,-.2);for(const u of [.4,3.6,6.2,15.7,18.3,21.5])block(t,u-.25,u+.25,T,T+1.2,.1,-.32);block(t,0,21.9,-1.7,-1.35,.12)})
    stack(...K(5,8),13.5,17.2);stack(...K(38,8.4),13.5,17.2);stack(...K(22,9.5),14,17,1.1)
  })
  item(['Main gate','Haupttor'],['The gate of red sandstone dates from 1660. Lions hold the arms of Schönborn under the pediment, a grim mask looks down from the keystone, and a saint stands on top.','Das Tor aus rotem Sandstein stammt von 1660. Unter dem Giebel halten Löwen das Wappen Schönborns, vom Schlussstein blickt eine grimmige Maske, und oben steht ein Heiliger.'],()=>{
    const f=F(K(26.9,24.7),K(16.6,24.7)),c=f.long/2,g=Math.min(-8.8,ground(...f.at(c,2))),RS='#c08b77';wall(f,-1.4,[[f.at(c),g+.05,'round',3.7,4.6,4,'dark']],{ink:RS,y0:g-1.5})
    loose(RS,PLAIN,()=>{m.arch(f,c,g,g+2.8,1.85,.6,.16,14);for(const s of [-1,1])for(let y=g,i=0;y<-2.4;y+=.72,i++){const w=i%2?.1:0;block(f,c+s*3.6-1-w,c+s*3.6+1+w,y+.05,y+.68,.75);block(f,c+s*4.75-.35,c+s*4.75+.35,y+.05,y+.68,.4)}
      for(let i=0;i<9;i++){const a=rad(18+i*18);k.beam(spot(f,c+Math.cos(a)*2.4,.2,g+2.8+Math.sin(a)*2.4),spot(f,c+Math.cos(a)*3,.2,g+2.8+Math.sin(a)*3),.62,.3)}
      block(f,c-5,c+5,-2.4,-2,.95);block(f,c-4.8,c+4.8,-2,-1,.7);block(f,c-5.4,c+5.4,-1,-.55,1.3);k.polygon([spot(f,c-4.6,.6,-.55),spot(f,c+4.6,.6,-.55),spot(f,c,.6,2.05)]);for(const s of [-1,1])k.beam(spot(f,c+s*5.3,.7,-.45),spot(f,c,.7,2.55),1.2,.42);block(f,c-.6,c+.6,2.4,3,.95,-.3);block(f,c-.42,c+.42,g+4.9,g+6.1,.5)})
    loose('#8a4334',PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*.18-.09,c+s*.18+.09,g+5.6,g+5.75,.55);block(f,c+s*2.1-.75,c+s*2.1+.75,-.4,.35,.85);block(f,c+s*1.35-.28,c+s*1.35+.28,.1,.85,.9)}block(f,c-.2,c+.2,g+5.05,g+5.25,.55)})
    loose(GOLD,PLAIN,()=>k.polygon(line(0,345,16).map(a=>spot(f,c+Math.cos(rad(a))*.95,.76,.62+Math.sin(rad(a))*1.05))));for(const [a,b,ink] of [[-.62,0,'#efece4'],[0,.62,'#5877a8']])loose(ink,PLAIN,()=>block(f,c+a,c+b,.62,1.4,.82));for(const [a,b,ink] of [[-.62,0,'#5877a8'],[0,.62,'#b6413a']])loose(ink,PLAIN,()=>block(f,c+a,c+b,-.1,.62,.82))
    const [x,z]=f.at(c,.35);loose('#c9bba4',PLAIN,()=>{k.cone(x,z,.42,.3,3,4.3,9);k.cone(x,z,.34,.18,4.3,4.85,9);k.cone(x,z,.17,.15,4.85,5.25,8);k.beam([x+.45,3.2,z],[x+.45,5.6,z],.06,.06)})
  })
  item(['Barracks of 1914','Kaserne von 1914'],['This long building was put up for two companies in 1914. Prisoners of war were held in the citadel in both World Wars. City offices use it today.','Dieser lange Bau entstand 1914 für zwei Kompanien. In beiden Weltkriegen waren in der Zitadelle Kriegsgefangene untergebracht. Heute arbeiten hier Ämter der Stadt.'],()=>{
    const e=8.9,H=(p0,p1,q0,q1)=>[L(p0,q1),L(p1,q1),L(p1,q0),L(p0,q0)],rows=(f,us,skip)=>us.flatMap(u=>[4.9,.9,-2.9].filter(y=>!(skip&&y<0)).flatMap(y=>win(f,u,y,1.05,y<0?1.9:2.1,{bars:[2,2]}))),o={y0:-6}
    const c=H(0,105,0,18.6),f=[0,1,2,3].map(i=>F(c[i],c[(i+1)%4]));wall(f[0],e,rows(f[0],line(2.6,102.4,34).filter(u=>u<44.5||u>60.5)),o);wall(f[1],e,rows(f[1],[3,6.6,12,15.6]),o);wall(f[3],e,rows(f[3],[3,6.6,12,15.6]),o);const n=F(L(82.8,0),L(22.4,0));wall(n,e,rows(n,line(2.2,58.2,19),true),o)
    // The covered walk of glass between the wings.
    loose('#777c7e',PLAIN,()=>{block(n,0,60.4,.15,.5,2.6);for(const u of line(.3,60.1,21))block(n,u-.14,u+.14,-4.5,.2,2.6,2.3)});loose('#56666c',GLASS,()=>block(n,.2,60.2,-4.5,.15,2.35,2.25))
    const ridge=[P(L(9.3,9.3),15.7),P(L(95.7,9.3),15.7)],w=B.grow(c,.6).map(v=>P(v,e-.1));up(w[0],w[1],ridge[1],ridge[0]);up(w[1],w[2],ridge[1]);up(w[2],w[3],ridge[0],ridge[1]);up(w[3],w[0],ridge[0]);for(const g of [f[0],f[1],f[3],n])eaves(g,e)
    for(const [a,b] of [[-.6,22.4],[82.8,105.6]]){const d=H(a,b,-5.6,1),g=[1,2,3].map(i=>F(d[i],d[(i+1)%4]));wall(g[1],e,rows(g[1],line(2.4,20.4,6)),o);wall(g[0],e,rows(g[0],[2.6]),o);wall(g[2],e,rows(g[2],[4]),o);for(const h of g)eaves(h,e);quoins(g[1],-4.4,e-.6)
      const s=(a+b)/2,q=B.grow(H(a,b,-5.6,12),.6).map(v=>P(v,e-.1)),t=P(L(s,5.2),14.7),z=P(L(s,9.3),14.7);up(q[2],q[3],t);up(q[1],q[2],t,z);up(q[3],q[0],z,t);for(const u of [4,9.2,13.8,19])dorm(F(L(b-.4,-5),L(a+.4,-5)),u,e+.7,.9)}
    const j=H(45.4,59.5,18,25.8),g=[3,0,1].map(i=>F(j[i],j[(i+1)%4]));for(const h of g){wall(h,8.3,rows(h,h.long>10?[2.4,7,11.6]:[4]),o);eaves(h,8.3)}const J=B.grow(j,.6).map(v=>P(v,8.2)),a=P(L(52.4,18.8),15.2),b=P(L(52.4,10),15.2);up(J[0],J[1],a);up(J[1],P(L(60,10),8.2),b,a);up(P(L(44.8,10),8.2),J[0],a,b)
    const sl=(q0,dir)=>u=>dorm(F(...dir>0?[L(0,q0),L(105,q0)]:[L(105,q0),L(0,q0)]),u,e+.7,.9);line(4,101,24).filter(u=>u<43||u>62).forEach(sl(18,1));line(25,80,13).forEach(sl(.6,-1))
    for(const u of [18,38,68,90])stack(...L(u,8.2),13,17,.8,-42)
  })
  item(['Low building with a mansard roof','Flacher Bau mit Mansarddach'],['The museum of the history of the city was opened here. Red frames of sandstone surround the tall windows.','Hier wurde das Stadthistorische Museum eingerichtet. Rote Rahmen aus Sandstein fassen die hohen Fenster ein.'],()=>{
    const c=[M(0,0),M(53,0),M(53,8.9),M(0,8.9)],e=4.1,f=[0,1,2,3].map(i=>F(c[i],c[(i+1)%4]));f.forEach((g,i)=>{wall(g,e,i%2?[...[4.45,7].flatMap(u=>win(g,u,.8,1.2,2.5)),[g.at(1.9),.1,'segment',1.4,3.1,.25,'door']]:line(2,51,17).flatMap(u=>win(g,u,.8,1.1,2.5)),{y0:-1.5});eaves(g,e);loose(RED,PLAIN,()=>block(g,0,g.long,-1.4,.3,.07))});const r=mansard(c,e,[2.9,1.1],2.7);for(const i of [0,2])for(const u of line(3,50,15))dorm(r[i],u,e+.75,.8);for(const i of [1,3])dorm(r[i],4.4,e+.75,.8);stack(...M(17,4.4),8,10.6,.7)
  })
  item(['Drusus Stone','Drususstein'],['This core of Roman concrete is older than everything around it. It is held to be the memorial that the legions built for the general Drusus, who died in 9 BC. It has lost its facing of cut stone.','Dieser Kern aus römischem Gussmauerwerk ist älter als alles um ihn herum. Er gilt als das Denkmal, das die Legionen dem Feldherrn Drusus errichteten, der 9 vor Christus starb. Die Verkleidung aus Quadern ist verloren.'],()=>{
    const [x,z]=[-14,99.4],g=Math.min(...[0,90,180,270].map(a=>ground(x+Math.sin(rad(a))*6,z+Math.cos(rad(a))*6)))-1,roll=i=>{const s=Math.sin(i*91.7)*4375.5;return s-Math.floor(s)},n=26
    const rings=[[g,5.6],[g+3.5,5.9],[g+4.2,5.1],[g+8,5.3],[g+12,5.05],[g+15,5.4],[19.4,5.2],[21,4.9]].map(([y,r],i)=>Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n,q=r+(roll(i*n+j)-.5)*.75;return [x+Math.sin(a)*q,y+(roll(i*31+j*7)-.5)*(i===7?.5:.3),z-Math.cos(a)*q]}));use({ink:'#8f8878',kind:RUBBLE},()=>{for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){const h=(j+1)%n;k.quad(rings[i-1][h],rings[i-1][j],rings[i][j],rings[i][h])}});use({ink:'#a29b8d',kind:RUBBLE},()=>k.cone(x,z,4.9,.3,20.8,21.3,n))
    const f=side(x,z,5.6,60,1.6);loose('#2f2a26',PLAIN,()=>block(f,.3,1.3,ground(...f.at(.8,1))-.2,ground(...f.at(.8,1))+2,.35,-.5));loose(GREEN,LEAVES,()=>{for(let i=0;i<9;i++){const a=i*40;k.cone(x+Math.sin(rad(a))*4.3,z+Math.cos(rad(a))*4.3,.5,.1,20.9,21.5+roll(i)*.4,6)}})
  })
  for(const [x,z,t,c] of [[50,-47,30,'#4f6a86'],[53,-44,210,'#8a5a4a'],[78,-86,220,'#5a5f7a'],[76,-83,40,'#7a5f86'],[10,30,100,'#4a5f4a'],[-20,20,60,'#a08a5a'],[-2,93,250,'#6d5a4a']])p.person(x,z,t,{coat:c})
}
const OWN=[box2(K,-1,45,-1,25),box2(L,-2,107,-8,27),box2(M,-2,55,-1,14)]
function box2(A,p0,p1,q0,q1){return [A(p0,q0),A(p1,q0),A(p1,q1),A(p0,q1)]}
const inside=(ring,x,z)=>{let h=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)h=!h}return h}
export const castle=inValley(town,{river:-32},{
  id:'mainzzitadelle',name:['Mainz Citadel','Zitadelle Mainz'],place:['Mainz, Germany','Mainz, Deutschland'],spot:[8.27436,49.99304],zero:115,survey:250,office:'rp',park:40,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e6e2d8',PLASTER],trim:'#a5705f',roof:['#585b61',SLATE],finial:0,loose:'roof',openings:(k,ground,data)=>{data.forEach(b=>{const r=b.foot[0];if(!r)return;const x=r.reduce((s,v)=>s+v[0]/r.length,0),z=r.reduce((s,v)=>s+v[1]/r.length,0);if(OWN.some(o=>inside(o,x,z)))b.skip=true});return []}},
  clear:(x,z)=>OWN.some(o=>inside(o,x,z))||Math.hypot(x+14,z-99.4)<11||x>-10&&x<34&&Math.abs(z-91+x*.36)<9||x-z>24&&x-z<104&&Math.abs(x+z)<17||x>60&&z<-40&&x-z<190&&x-z>118||x>14&&x<62&&z>-98&&z<-20&&x-z>66&&x-z<136,
  mini:{view:[[0,0,-14],38,40,430],foot:-1},table:[0,-14,226,38],
  more,
  about:['Walls, ditch and roofs follow the official survey of today. The Commandant’s building, the gate, the barracks and the museum are drawn by hand after photographs, to about half a metre. The southern bastion was changed by later building, so its point is approximate. The houses at the western corner keep the plain shapes of the survey.','Mauern, Graben und Dächer folgen der amtlichen Vermessung von heute. Kommandantenbau, Tor, Kaserne und Museum sind nach Fotografien von Hand gezeichnet, auf etwa einen halben Meter genau. Die südliche Bastion wurde später überbaut, ihre Spitze ist nur ungefähr richtig. Die Häuser an der Westecke behalten die schlichten Formen der Vermessung.'],
  stages:[[2025,['Today','Heute'],['The citadel today, with offices of the city inside its walls.','Die Zitadelle heute, mit Ämtern der Stadt innerhalb ihrer Mauern.']]],
  home:[[40,-2,-60],48,20,190],
  sights:[[['From above','Von oben'],[0,0,-14],38,38,430],[['Commandant’s building','Kommandantenbau'],[64,1,-68],62,5,62],[['Main gate','Haupttor'],[68,-4,-72],47,3,24],[['Sundial and court','Sonnenuhr und Hof'],[52,1,-52],225,4,38],[['Drusus Stone','Drususstein'],[-14,9,99],70,8,42],[['Northern bastion','Nordbastion'],[-5,-10,-205],10,10,75]],
  story:[
    ['A Benedictine monastery had stood on this hill since 1050. From 1620 a first fort, the Schweickhardtsburg, was built beside it.','Auf diesem Hügel stand seit 1050 ein Benediktinerkloster. Ab 1620 entstand daneben eine erste Festung, die Schweickhardtsburg.'],
    ['Elector Johann Philipp von Schönborn replaced it from 1655 with a citadel after the fashion of his time. The gate dates from 1660, the last two bastions from 1661.','Kurfürst Johann Philipp von Schönborn ersetzte sie ab 1655 durch eine Zitadelle nach der Mode der Zeit. Das Tor stammt von 1660, die letzten beiden Bastionen von 1661.'],
    ['The monastery was destroyed in 1793, when Prussian and Austrian troops besieged the French in Mainz. In the 19th century Mainz was a fortress of the German Confederation, and Austria built barracks here.','1793 wurde das Kloster zerstört, als preußische und österreichische Truppen die Franzosen in Mainz belagerten. Im 19. Jahrhundert war Mainz Festung des Deutschen Bundes, und Österreich baute hier Kasernen.'],
    ['Prisoners of war were held here in both World Wars. French troops used the citadel until 1955. Today offices of the city and a museum are inside.','In beiden Weltkriegen waren hier Kriegsgefangene untergebracht. Bis 1955 nutzten französische Truppen die Zitadelle. Heute sind dort städtische Ämter und ein Museum.']],
  sources:[['KuLaDig: Zitadelle Mainz','https://www.kuladig.de/Objektansicht/O-118792-20150321-2']]
})
