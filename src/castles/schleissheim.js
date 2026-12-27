import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {ASHLAR,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,TILES} from './kit.js'

// Two palaces, each in its own axes: p runs east towards the canal, q south, in metres from the middle of its front.
// Plan and heights come from the official survey, the fronts are drawn by hand after photographs, the gardens after the aerial picture.
const WHITE='#ebe7db',YELLOW='#e1ca8b',WARM='#ecdcab',STONE='#c9c0aa',ROOF='#94573f',DARK='#6e4a3c',GREEN='#7fa08c',LEAD='#5f666b',GOLD='#c8a55c',GLASSY='#39424b',LAWN='#5a7639',HEDGE='#48612f',OCHRE='#e3c985'
const axes=(X,Z,S)=>{const A=Math.sqrt(1-S*S),at=(p,q)=>[X+p*A+q*S,Z-p*S+q*A],G=(a,b)=>F(at(...a),at(...b));return {at,G,M:(s,a,b)=>s>0?G(a,b):G([b[0],-b[1]],[a[0],-a[1]]),back:(x,z)=>[(x-X)*A-(z-Z)*S,(x-X)*S+(z-Z)*A],turn:-Math.asin(S)*57.3}}
const NEW=axes(-13.65,0,-.01485),OLD=axes(-143.1,-1.9,-.0358)
const line=(a,b,n)=>Array.from({length:n},(_,i)=>n>1?a+(b-a)*i/(n-1):(a+b)/2),EYES=[-26.9,-22,-16.6,-11.1,-5.5,0,5.5,11.1,16.6,22,26.9]

function more(k,ground,_,data){
  const m=carpenter(k,{stone:YELLOW,trim:YELLOW,roof:ROOF,dark:'#4a4a46',bar:'#efede6'}),{block,loose,lights,arch,ledge,balustrade,figure,vase,cupola,quoins}=m
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),wall=(f,y0,y1,list,ink=WHITE,kind=PLASTER)=>k.using({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list))
  const up=(ink,kind,...w)=>k.using({ink,kind},()=>k.polygon((w[1][2]-w[0][2])*(w[2][0]-w[0][0])-(w[1][0]-w[0][0])*(w[2][2]-w[0][2])>0?w:w.reverse())),cone=([x,z],...q)=>k.cone(x,z,...q)
  const disc=(f,u,y,rx,ry,o,n=14)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i*6.2832/n)*rx,o,y+Math.sin(i*6.2832/n)*ry))),hoop=(f,u,y,rx,ry,o,w,d,n=14)=>{for(let i=0;i<n;i++){const g=j=>spot(f,u+Math.cos(j*6.2832/n)*rx,o,y+Math.sin(j*6.2832/n)*ry);k.beam(g(i),g(i+1),w,d)}}
  /** A window in its frame. top: bow, gable or ears. */
  function win(f,u,y,w,h,{top,ink=YELLOW,edge=.24,kind='rect',bars}={}){
    const a=w/2+edge,b=y+h+edge,bow=(r,at,rise)=>{const g=[-1,-.5,0,.5,1].map(c=>[u+c*r,at+rise*(1-c*c)]);g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.16,g[i][1]),spot(f,c,.16,d),.36,.18))}
    loose(ink,PLAIN,()=>{
      if(kind==='rect'){block(f,u-a,u-w/2,y,b,.09);block(f,u+w/2,u+a,y,b,.09);block(f,u-w/2,u+w/2,y+h,b,.09)}else arch(f,u,y,y+h-w/2,w/2,edge,.09,8)
      block(f,u-a-.1,u+a+.1,y-.2,y,.18)
      if(top==='ears'){block(f,u-a-.12,u-a,y+h-.5,b,.09);block(f,u+a,u+a+.12,y+h-.5,b,.09);for(const e of [-1,1])block(f,u+e*(a-.1)-.09,u+e*(a-.1)+.09,y-.75,y-.2,.09)}
      if(top==='bow'){block(f,u-a-.2,u+a+.2,b+.3,b+.46,.3);bow(a+.2,b+.5,.42)}
      if(top==='gable'){block(f,u-a-.2,u+a+.2,b+.3,b+.46,.3);for(const e of [-1,1])k.beam(spot(f,u+e*(a+.25),.16,b+.5),spot(f,u,.16,b+1.05),.36,.18)}
    })
    return lights(f,u,y,{n:1,w,h,kind,deep:.24,over:false,sill:false,bars:[...bars||[2,h>2.4?4:h>1.4?3:2],'#efede6']})
  }
  /** The great entablature on consoles, y is its foot. */
  const entab=(f,y,h=1.75)=>{const L=f.long,n=Math.round(L/.98);loose(YELLOW,PLAIN,()=>{ledge(f,0,L,y,.22,.12);block(f,0,L,y+.22,y+h-.35,.05);ledge(f,0,L,y+h-.35,.18,.72);ledge(f,0,L,y+h-.17,.17,.9)});loose(WARM,PLAIN,()=>{for(let i=0;i<=n;i++){const u=Math.min(L-.16,Math.max(.16,i*L/n));block(f,u-.15,u+.15,y+.35,y+h-.35,.58,0,.18)}})}
  const pilaster=(f,u,w,y0,y1,{o=.22,ink=YELLOW,cap=1.35}={})=>{loose(ink,PLASTER,()=>{block(f,u-w/2,u+w/2,y0+.9,y1-cap,o);block(f,u-w/2-.12,u+w/2+.12,y0-.6,y0+.65,o+.12);block(f,u-w/2-.06,u+w/2+.06,y0+.65,y0+.9,o+.07)});loose(YELLOW,PLAIN,()=>{block(f,u-w*.52,u+w*.52,y1-cap,y1-cap*.45,o+.14,0,o);block(f,u-w*.62,u+w*.62,y1-cap*.45,y1-.14,o+.28,0,o+.1);block(f,u-w*.68,u+w*.68,y1-.14,y1,o+.34)})}
  /** The low attic below the roof: white with small windows and painted scrolls. */
  const attic=(f,us)=>{loose(WHITE,PLASTER,()=>block(f,0,f.long,15.7,17.4,-.05,-.4));loose(GLASSY,GLASS,()=>{for(const u of us)block(f,u-.62,u+.62,16.2,16.95,-.02,-.06)});loose('#b9b7ab',PLAIN,()=>{for(const u of us)for(const e of [-1.35,1.35])if(u+e>.4&&u+e<f.long-.4)for(const [a,b] of [[.42,.1],[.14,.36]])block(f,u+e-a,u+e+a,16.58-b,16.58+b,-.01,-.06)});loose('#d5cdb8',PLAIN,()=>ledge(f,-.3,f.long+.3,17.4,.26,.42))}
  /** The three rows of the wings and pavilions. */
  const rows=(f,us,{from=-2.5,cut}={})=>{wall(f,from,15.75,us.flatMap(u=>[...cut?.(u)?[]:[...win(f,u,1.25,1.35,3.1,{top:'bow'}),...win(f,u,6.75,1.3,1.35,{})],...win(f,u,10,1.35,2.95,{top:'ears'})]));loose(STONE,ASHLAR,()=>block(f,0,f.long,from,.75,.1,0))}
  const roof=(s,...w)=>up(ROOF,TILES,...w.map(([p,q,y])=>{const [x,z]=NEW.at(p,s*q);return [x,y,z]}))
  function hip([p0,q0,p1,q1],y,top,r0,r1,ink,ax=NEW){
    const P=(v,h=y)=>{const [x,z]=ax.at(...v);return [x,h,z]},v=[[p0,q1],[p1,q1],[p1,q0],[p0,q0]],R=P(r0,top),T=P(r1,top),long=Math.abs(r1[0]-r0[0])>Math.abs(r1[1]-r0[1]),e=long?[[0,1,T,R],[1,2,T],[2,3,R,T],[3,0,R]]:[[0,1,R],[1,2,T,R],[2,3,T],[3,0,R,T]]
    for(const [a,b,...r] of e)up(ink,TILES,P(v[a]),P(v[b]),...r);loose(ink,PLAIN,()=>{k.beam(R,T,.3,.2);(long?[R,T,T,R]:[R,R,T,T]).forEach((r,i)=>k.beam(P(v[i]),r,.24,.14))})
  }
  /** A chimney that widens to the top, white with a pattern of lozenges. */
  const chimney=(p,q,y,h,w=1.7)=>{const [x,z]=NEW.at(p,q),r=w*.707;cupola(x,z,[[r,y-1.6],[r,y+h*.6],[r*1.38,y+h],[r*1.5,y+h],[r*1.5,y+h+.2],[.02,y+h+.25]],{n:4,turn:45+NEW.turn,ink:'#e6e0d0',kind:PLASTER});loose('#b5a988',PLAIN,()=>{for(let i=0;i<4;i++){const c=[[1,0],[0,1],[-1,0],[0,-1]][i],o=w/2+.03,at=(a,b)=>[x+c[0]*o-c[1]*a,b,z+c[1]*o+c[0]*a];k.beam(at(-.45,y+h*.3),at(0,y+h*.56),.1,.06);k.beam(at(0,y+h*.56),at(.45,y+h*.3),.1,.06);k.beam(at(.45,y+h*.3),at(0,y+.1),.1,.06);k.beam(at(0,y+.1),at(-.45,y+h*.3),.1,.06)}})}

  item(['New Palace, middle','Neues Schloss, Mittelbau'],['Behind the tall windows lie the state staircase and the Great Hall. The three arched storeys go back to Enrico Zuccalli; Joseph Effner gave the front its ornament from 1719.','Hinter den hohen Fenstern liegen das Prunktreppenhaus und der Große Saal. Die drei Geschosse mit Bogenfenstern gehen auf Enrico Zuccalli zurück, Joseph Effner gab der Front ab 1719 ihren Schmuck.'],()=>{
    const w=NEW.G([0,-30],[0,30]),e=NEW.G([27.65,30],[27.65,-30]),posts=[-29.2,-24.4,-19.3,-14.5,-13.4,-8.3,-2.75,2.75,8.3,13.4,14.5,19.3,24.4,29.2]
    // Town side: all in yellow, with oval windows and balconies.
    const list=[];for(const d of EYES){
      const u=30+d,near=Math.abs(d)<12
      if(d)list.push(...win(w,u,.55,near?2.5:1.95,near?4.1:4.3,{kind:'round',ink:YELLOW,edge:.3,bars:[near?4:3,5]}));else{list.push([w.at(u),.4,'round',3.3,5.6,.7,'door']);loose(YELLOW,PLAIN,()=>arch(w,u,.4,4.35,1.65,.4,.2,12));loose('#5b4636',PLAIN,()=>{for(const g of [-.85,.85])for(const [a,b] of [[.9,2.2],[2.6,4.2]])block(w,u+g-.5,u+g+.5,a,b,-.52,-.6)})}
      list.push(...win(w,u,9.9,2.05,3.75,{kind:'round',edge:.36,bars:[3,5]}));list.push(...win(w,u,18.7,2.25,4.5,{kind:'round',edge:.5,bars:[4,6]}))
      if(near&&d){loose(YELLOW,PLAIN,()=>hoop(w,u,7.5,1,1,.12,.26,.2));loose(WARM,PLAIN,()=>disc(w,u,7.5,.95,.95,.03))}else{loose('#2e3338',GLASS,()=>disc(w,u,7.5,1.05,.72,.04));loose(YELLOW,PLAIN,()=>hoop(w,u,7.5,1.2,.86,.1,.26,.2));loose('#d8c48e',IRON,()=>{hoop(w,u,7.5,.62,.4,.08,.05,.05,10);block(w,u-1,u+1,7.47,7.53,.08,.03);block(w,u-.03,u+.03,6.8,8.2,.08,.03)})}
      // Balcony with its iron rail on two consoles.
      loose(WARM,PLAIN,()=>{block(w,u-1.5,u+1.5,9.45,9.65,.75,0);for(const g of [-1,1])block(w,u+g*1.1-.16,u+g*1.1+.16,8.75,9.45,.62,0,.12)});loose('#5d5a50',IRON,()=>{block(w,u-1.45,u+1.45,10.5,10.56,.72,.67);for(let i=0;i<=12;i++)block(w,u-1.45+i*.2417-.018,u-1.45+i*.2417+.018,9.65,10.5,.71,.67);for(const g of [-1.45,1.45])block(w,u+g-.03,u+g+.03,10.5,10.56,.72,0)})
      loose(YELLOW,PLAIN,()=>{block(w,u-.3,u+.3,13.75,14,.2);arch(w,u,12.6,12.6,1.55,.16,.12,8);for(const [y,r] of [[21.9,1.75]]){arch(w,u,18.4,y+.15,r+.05,.2,.18,8);block(w,u-.34,u+.34,23.5,24.1,.3)}})
      if(!d)loose(WARM,PLAIN,()=>{for(const g of [-1,1]){const q=w.at(u+g*1.1,.45);figure(q[0],10.6,q[1],1.5,{ink:WARM,turn:w.turn+g*20,n:6})}})
      if(Math.abs(d)>16)loose('#3d4247',GLASS,()=>disc(w,u,25.1,.66,.36,.1,10))
    }
    wall(w,-2.5,15.75,list.filter(o=>o[1]<17),WARM);const top=NEW.G([.1,-30],[.1,30]);wall(top,15.6,26.3,list.filter(o=>o[1]>17))
    loose(STONE,ASHLAR,()=>{block(w,0,28.3,-2.5,.35,.12,0);block(w,31.7,60,-2.5,.35,.12,0)})
    for(const d of posts){const near=Math.abs(d)<14;pilaster(w,30+d,1.05,.6,14,{o:near?.34:.24});if(near)pilaster(w,30+d,1.15,.6,6.9,{o:.46,cap:.7})}
    loose(YELLOW,PLASTER,()=>{for(const d of [-29.75,29.75])block(w,30+d-.25,30+d+.25,.35,14,.2)})
    // Garden side: white between yellow pilasters.
    const east=[];for(const d of EYES){
      const u=30+d,near=Math.abs(d)<12;if(d)east.push(...win(e,u,.9,near?2.3:1.9,3.9,{kind:'round',bars:[near?4:3,4]}));else{east.push([e.at(u),.4,'round',2.9,5,.7,'door']);loose(YELLOW,PLAIN,()=>arch(e,u,.4,3.95,1.45,.4,.2,12))}
      loose(YELLOW,PLAIN,()=>{const y=d?5.6:6.1,b=[-1,-.5,0,.5,1].map(c=>[u+c*1.7,y+.2+(near&&d?.75*(1-Math.abs(c)):.65*(1-c*c))]);block(e,u-1.8,u+1.8,y,y+.18,.4);b.slice(1).forEach(([c,v],i)=>k.beam(spot(e,b[i][0],.2,b[i][1]),spot(e,c,.2,v),.42,.2));block(e,u-.5,u+.5,y-.55,y,.16);block(e,u-.25,u+.25,8.6,9.5,.14);block(e,u-1.35,u+1.35,9.25,9.5,.24);block(e,u-.3,u+.3,13.75,14,.2)})
      east.push(...win(e,u,9.6,2.05,4,{kind:'round',edge:.34,bars:[3,5]}))
    }
    wall(e,-2.5,15.75,east);loose(STONE,ASHLAR,()=>{block(e,0,28.4,-2.5,.45,.14,0);block(e,31.6,60,-2.5,.45,.14,0)});for(const d of posts)pilaster(e,30+d,1.05,.9,14,{o:.28})
    for(const s of [1,-1]){const f=s>0?NEW.G([22.8,30],[27.65,30]):NEW.G([27.65,-30],[22.8,-30]);wall(f,-2.5,15.75,win(f,2.4,10,1.35,2.95));entab(f,14);loose(WHITE,PLASTER,()=>block(f,0,f.long,15.7,17.5,-.05,-.4));loose('#d5cdb8',PLAIN,()=>ledge(f,-.3,f.long+.3,17.5,.3,.4))}
    entab(w,14);entab(e,14);for(const f of [w,e])attic(f,[]);loose('#b9b7ab',PLAIN,()=>{for(const f of [w,e])for(let u=1;u<59.5;u+=1.45)for(const [a,b] of [[.44,.1],[.14,.36],[.3,.22]])block(f,u-a,u+a,16.6-b,16.6+b,0,-.06)})
    // Upper storey with its three other sides, set back from the garden front behind a terrace.
    const back=NEW.G([18.3,30],[18.3,-30]),high=[];for(const d of EYES){const u=30+d;high.push(...win(back,u,18.7,2.1,4.4,{kind:'round',edge:.5,bars:[4,6]}));loose(YELLOW,PLAIN,()=>{arch(back,u,18.4,22,1.75,.2,.18,8);block(back,u-.34,u+.34,23.4,24,.3)});if(Math.abs(d)>16)loose('#3d4247',GLASS,()=>disc(back,u,25.1,.66,.36,.1,10))}
    wall(back,17.6,26.3,high);for(const f of [top,back]){loose(YELLOW,PLASTER,()=>{for(const d of posts){block(f,30+d-.42,30+d+.42,18.1,23.4,.16);block(f,30+d-.6,30+d+.6,23.4,24.1,.34,0,.2)}});loose(YELLOW,PLAIN,()=>{ledge(f,0,60,17.75,.3,.22);ledge(f,0,60,24.2,.2,.24)});entab(f,24.35,2)}
    for(const s of [1,-1]){const f=s>0?NEW.G([.1,30],[18.3,30]):NEW.G([18.3,-30],[.1,-30]);wall(f,15,26.3);entab(f,24.35,2);loose(YELLOW,PLAIN,()=>{for(const [a,b,c,d] of [[.4,1.6,18,24.2],[16.6,17.8,18,24.2],[2.4,15.8,23.4,23.7]])block(f,a,b,c,d,.14);block(f,2.4,2.7,19,23.4,.14);block(f,15.5,15.8,19,23.4,.14)});loose('#3d4247',GLASS,()=>{for(const u of [4,9.1,14.2])disc(f,u,25.1,.6,.34,.1,10)})
      loose(YELLOW,PLAIN,()=>{const g=s>0?NEW.G([18.3,29.4],[27.4,29.4]):NEW.G([27.4,-29.4],[18.3,-29.4]),y=s>0?u=>u:u=>g.long-u;for(const [a,b,h] of [[0,1.6,21.4],[1.6,3,19.9],[3,4.6,19]])block(g,Math.min(y(a),y(b)),Math.max(y(a),y(b)),17.6,h,0,-.7)})}
    up(LEAD,PLAIN,...[[18.3,-30],[27.7,-30],[27.7,30],[18.3,30]].map(([p,q])=>{const [x,z]=NEW.at(p,q);return [x,17.75,z]}))
    hip([-.95,-30.95,19.25,30.95],26.35,31.2,[9.1,20.7],[9.1,-20.7],DARK);loose('#5b564e',PLAIN,()=>{for(const f of [top,back])ledge(f,-.9,60.9,26.2,.16,1)})
    for(const q of [-14.4,14.4]){const [x,z]=NEW.at(9.1,q);cupola(x,z,[[1.35,29.6],[1.35,32.7],[1.7,32.7],[1.7,32.95],[.02,33]],{n:4,turn:45+NEW.turn,ink:'#e6e0d0',kind:PLASTER});loose(GREEN,PLAIN,()=>{k.cone(x,z,1.5,.75,32.95,33.8,8);k.cone(x,z,.6,.6,33.8,34.4,8);k.cone(x,z,.85,.2,34.4,35.1,8)});loose(GOLD,PLAIN,()=>{k.cone(x,z,.1,.3,35.1,35.4,8);k.cone(x,z,.3,.06,35.4,35.75,8);k.cone(x,z,.05,.03,35.7,37,5);for(const a of [0,1.571,3.142,4.712])k.cone(x+Math.cos(a+.785)*1.3,z+Math.sin(a+.785)*1.3,.16,.05,32.95,33.8,6)})}
    loose('#8a8f8c',IRON,()=>cone(NEW.at(9.1,0),.09,.04,31,41,6));for(const [f,us] of [[top,[14,30,46]],[back,[10,22,38,50]]])m.sheds(f,26.35,31.2,10,us.map(u=>[u,28]),{w:.8,h:.4,ink:DARK,wall:'#9b8f80'})
  })
  for(const s of [1,-1]){
    const side=(a,b)=>NEW.M(s,a,b),mir=(f,us)=>s>0?us:us.map(u=>f.long-u)
    item(['Wings of the New Palace','Flügel des Neuen Schlosses'],['Apartments of the elector in the south and of the electress in the north. A small gallery with bedrooms of state lies towards the garden.','Im Süden lagen die Räume des Kurfürsten, im Norden die der Kurfürstin. Nach dem Garten zu liegen die Paradezimmer.'],()=>{
      const w=side([0,30],[0,84.2]),us=mir(w,[...line(1.95,28.85,8),...line(33.35,51.9,6)]);rows(w,us);entab(w,14);attic(w,us);for(const u of mir(w,[31.1,53.5]))pilaster(w,u,1.2,.6,14)
      const e=side([22.75,61],[22.75,30]),ue=mir(e,line(2.2,29,7));rows(e,ue);entab(e,14);attic(e,ue)
      const o=side([27.05,84.2],[27.05,61]),uo=mir(o,line(3,20.2,5));rows(o,uo);entab(o,14);attic(o,uo);for(const u of [.65,22.55])pilaster(o,u,1.2,.6,14)
      const n=side([27.05,61],[22.75,61]);rows(n,[2.15]);entab(n,14);attic(n,[]);const end=side([0,84.2],[27.05,84.2]),un=mir(end,[2.9,6.7,10.5,14.3,18.1,21.9,25]);rows(end,un,{cut:u=>s>0?u>16:u<11});entab(end,14);attic(end,un);for(const u of [.65,26.4])pilaster(end,u,1.2,.6,14)
      const E=17.7;roof(s,[-.45,30,E],[-.45,84.65,E],[11.5,72.5,25.2],[11.5,30,25.2]);roof(s,[-.45,84.65,E],[27.5,84.65,E],[15.9,72.5,25.2],[11.5,72.5,25.2]);roof(s,[27.5,84.65,E],[27.5,60.6,E],[15.9,72.5,25.2]);roof(s,[27.5,60.6,E],[15.9,72.5,25.2],[11.5,72.5,25.2],[23.2,60.6,E]);roof(s,[23.2,30,E],[11.5,30,25.2],[11.5,72.5,25.2],[23.2,60.6,E])
      for(const q of [36.1,45.1,54.4,63.5])chimney(11.5,s*q,25,2.6);chimney(13.6,s*72.4,25,3.1,2)
      m.sheds(w,17.7,25.2,11.9,mir(w,[4,12,20,28.5,38,48]).map((u,i)=>[u,i%2?20.4:19.4]),{w:.9,h:.5,ink:ROOF,wall:'#8c5a48'});m.sheds(e,17.7,25.2,11.7,[[6,19.5],[13,21],[20,19.5]],{w:.9,h:.5,ink:ROOF,wall:'#8c5a48'})
    })
    item(['Arcade','Bogengang'],['Arches with statues in niches join the palace to its two outer pavilions.','Bogen und Nischen mit Statuen verbinden das Schloss mit den beiden äußeren Pavillons.'],()=>{
      for(const [a,b,open] of [[[23.4,145.2],[23.4,84.2],1],[[16.4,84.2],[16.4,145.2],0]]){
        const f=side(a,b),us=line(4.75,56.25,7),mids=[.9,...us.slice(1).map((u,i)=>(u+us[i])/2),60.1],list=us.flatMap(u=>open?[[f.at(u),1.1,'round',3.3,6.5,3.2,'wall']]:lights(f,u,1.2,{n:1,w:2.6,h:5.6,kind:'round',deep:.3,over:false,sill:false,bars:[4,6,'#efede6']}))
        mids.forEach((u,i)=>{if(i&&i<7)list.push([f.at(u),2.7,'round',1.3,2.9,.7,'wall'])});wall(f,-2.5,8.3,list);loose(STONE,ASHLAR,()=>block(f,0,61,-2.5,.95,.1,0))
        loose(open?'#d9d0b8':YELLOW,PLAIN,()=>{for(const u of us){arch(f,u,1.1,5.95,1.65,.5,.16,12);for(const e of [-1,1])block(f,u+e*1.95-.42,u+e*1.95+.42,5.75,6,.26)}for(const u of mids.slice(1,7)){block(f,u-1.25,u+1.25,2.35,2.6,.14);block(f,u-1.25,u+1.25,6,6.18,.1);for(const [a,b,c,d] of [[-.8,.8,6.7,6.8],[-.8,.8,7.7,7.8],[-.8,-.7,6.8,7.7],[.7,.8,6.8,7.7]])block(f,u+a,u+b,c,d,.06)}})
        loose(YELLOW,PLAIN,()=>{ledge(f,0,61,8.2,.22,.2);ledge(f,0,61,8.42,.24,.5)});for(const u of mids.slice(1,7)){const [x,z]=f.at(u,-.3);figure(x,2.7,z,2.3,{ink:'#eceae2',turn:f.turn,n:7})}
        balustrade(f,0,61,8.66,{h:1,every:2.9,out:.05,ink:'#ddd8ca',step:.45})
      }
      up(s>0?LEAD:'#9a4a3c',PLAIN,...[[16.5,84.2],[23.3,84.2],[23.3,145.2],[16.5,145.2]].map(([p,q])=>{const [x,z]=NEW.at(p,s*q);return [x,8.8,z]}))
    })
    item(s>0?['South pavilion','Südlicher Pavillon']:['North pavilion','Nördlicher Pavillon'],['The outermost pavilions end a front of 330 metres.','Die äußersten Pavillons schließen eine Front von 330 Metern ab.'],()=>{
      const c=[[0,145.2],[0,165.2],[27.05,165.2],[27.05,145.2]];c.forEach((a,i)=>{const f=side(a,c[(i+1)%4]),L=f.long,us=mir(f,L>25?line(2.95,L-2.95,6):line(2.7,L-2.7,5));rows(f,us,{cut:u=>i===3&&(s>0?u>2&&u<13:u>14&&u<25)});entab(f,14.2,1.95);for(const u of [.7,L-.7])pilaster(f,u,1.4,.6,14.2,{ink:WHITE})})
      hip(s>0?[-.95,144.25,28,166.15]:[-.95,-166.15,28,-144.25],16.2,23.7,[9.9,s*155.2],[17.3,s*155.2],s>0?ROOF:'#8d5743');for(const p of [10.9,16.2])chimney(p,s*155.2,23.6,3.2,2)
    })
  }

  item(['Old Palace','Altes Schloss'],['Built from 1617 for Duke Maximilian in the manner of an Italian villa, with stairs on both sides to the hall under the gable. Bombs destroyed it in 1944; the outside was rebuilt around 1970.','Ab 1617 für Herzog Maximilian nach Art einer italienischen Villa gebaut, mit Treppen auf beiden Seiten zum Saal unter dem Giebel. Bomben zerstörten es 1944, das Äußere wurde um 1970 wiederhergestellt.'],()=>{
    const W='#efece2',D=8.26,N=-32.7,E=31.6,quoin=(f,u,w,y0,y1,o=.12)=>loose(W,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=.62,i++)block(f,u-w/2-(i%2)*.1,u+w/2+(i%2)*.1,y,Math.min(y1,y+.54),o)})
    for(const town of [1,0]){
      // The court lies west, the flower garden east.
      const f=town?OLD.G([-D,N],[-D,E]):OLD.G([D,E],[D,N]),c=town?-N:E,o0=town?.02:4,list=[],eyes=town?[-28.6,-23.5,-18,-12.6,-7.9,7.9,12.6,18.3,23.9,29]:[-28.9,-22.9,-17,-9.6,9.6,17,22.6,29]
      const gate=town?29:-28.9
      eyes.forEach((d,i)=>{const u=c+d,up=d===gate,two=!town&&Math.abs(d)===9.6;for(const e of two?[-1.05,1.05]:[0])list.push(...win(f,u+e,up?5.5:4.15,1.55,up?1.9:2.9,{ink:W,edge:.3,bars:[2,4]}))
        loose(W,PLAIN,()=>{const b=7.45,r=two?2.3:1.25;block(f,u-r,u+r,b,b+.2,.3);if(i%2===(town?1:0)||up){const g=[-1,-.5,0,.5,1].map(q=>[u+q*(r-.1),b+.25+.5*(1-q*q)]);g.slice(1).forEach(([a,v],j)=>k.beam(spot(f,g[j][0],.14,g[j][1]),spot(f,a,.14,v),.3,.2))}else for(const q of [-1,1])k.beam(spot(f,u+q*(r-.1),.14,b+.25),spot(f,u,.14,b+.8),.3,.2);block(f,u-.95,u+.95,7,7.45,.05)})
        if(!up)list.push(...lights(f,u,.75,{n:1,w:1.5,h:1.45,kind:'rect',deep:.3,over:false,sill:false,bars:[4,1,'#8a8672']}))
        else{list.push([f.at(u),0,'round',2.5,3.9,town?.5:5,town?'door':'dark']);for(const e of [-1,1])quoin(f,u+e*1.8,.75,0,4,.2);loose(W,PLAIN,()=>{arch(f,u,2.6,2.6,1.25,.45,.2,10);block(f,u-2.4,u+2.4,4,4.2,.5);for(const e of [-1,1])k.beam(spot(f,u+e*2.3,.25,4.3),spot(f,u,.25,5.15),.5,.22)})}
      })
      wall(f,-2,9.45,list,OCHRE);loose('#d9bb78',ASHLAR,()=>{const cuts=[[0,.02],...eyes.map(d=>[c+d-(d===gate?2.2:.78),c+d+(d===gate?2.2:.78)]),[c-5.8,c+5.8],[f.long-.02,f.long]].sort((a,b)=>a[0]-b[0]);cuts.slice(1).forEach(([a],i)=>block(f,cuts[i][1],a,-1.5,3.45,.07,0));for(const d of eyes)if(d!==gate){block(f,c+d-.78,c+d+.78,2.25,3.45,.07,0);block(f,c+d-.78,c+d+.78,-1.5,.7,.07,0)}})
      loose(W,PLAIN,()=>{for(const [a,b] of [[0,c-5.9],[c+5.9,f.long]]){block(f,a,b,3.45,3.75,.14);block(f,a,b,8.4,8.6,.1);ledge(f,a,b,9.15,.3,.35);for(let u=a+.8;u<b-.4;u+=1.55)block(f,u-.15,u+.15,8.65,9.12,.12)}})
      eyes.slice(1).forEach((d,i)=>{const a=eyes[i];if(a<0&&d>0)return;const u=c+(a+d)/2;loose(W,PLAIN,()=>{if(d-a>4.9){block(f,u-.62,u+.62,3.75,8.4,.08)}});if(d-a>4.9)loose(OCHRE,PLAIN,()=>{for(let y=4.4;y<7.9;y+=.62)block(f,u-.3,u+.3,y,y+.4,.12)})});for(const u of [.5,f.long-.5])quoin(f,u,.9,-.5,8.3)
      // Wall of the gable, standing forward on the garden side.
      const g=f.part(c-5.8,c+5.8,o0),P=(u,o,y)=>spot(g,u,o,y),door=[[g.at(5.8),4.05,'rect',1.7,2.6,.3,'door'],...win(g,2.2,4.15,1.5,2.9,{ink:W,edge:.25,bars:[2,4]}),...win(g,9.4,4.15,1.5,2.9,{ink:W,edge:.25,bars:[2,4]}),...lights(g,5.8,14.9,{n:1,w:1.5,h:1.25,kind:'rect',deep:.2,over:false,sill:false,bars:[2,1,'#6b5138']})]
      k.using({ink:OCHRE,kind:PLASTER},()=>front(k,g,[[0,-2],[11.6,-2],[11.6,13.7],[5.8,19.2],[0,13.7]],door))
      loose(GLASSY,GLASS,()=>disc(g,5.8,12,.95,.95,.05,18));loose(W,PLAIN,()=>{hoop(g,5.8,12,1.22,1.22,.1,.5,.2,18);block(g,5.76,5.84,11.1,12.9,.09,.03);block(g,4.9,6.7,11.96,12.04,.09,.03);block(g,0,11.6,13.6,13.8,.12);for(const e of [-1,1]){k.beam(P(5.8+e*6.2,.2,13.5),P(5.8,.2,19.3),.55,.4);block(g,5.8+e*1.08-.2,5.8+e*1.08+.2,14.6,16.3,.1)}block(g,4.5,7.1,16.4,16.6,.25);const b=[-1,-.5,0,.5,1].map(q=>[5.8+q*1.25,16.65+.5*(1-q*q)]);b.slice(1).forEach(([a,v],j)=>k.beam(P(b[j][0],.12,b[j][1]),P(a,.12,v),.28,.18))});for(const u of [.45,11.15])quoin(g,u,.8,3.8,13.5)
      if(!town)for(const [a,b] of [[[D,5.8],[D+4,5.8]],[[D+4,-5.8],[D,-5.8]]]){const h=OLD.G(a,b);wall(h,-2,13.6,[],OCHRE);loose(W,PLAIN,()=>ledge(h,0,h.long,13.3,.3,.3))}
      // Porch on four pillars, with a flight of stairs from each side.
      const O=2.4;for(const u of [.55,3.95,7.65,11.05]){k.using({ink:OCHRE,kind:PLASTER},()=>block(g,u-.4,u+.4,-1,7.6,O,O-.8));for(let y=-.4,i=0;y<7.5;y+=.62,i++)loose(W,PLAIN,()=>block(g,u-.46-(i%2)*.05,u+.46+(i%2)*.05,y,Math.min(7.6,y+.53),O+.08+(i%2)*.05,O-.88))}
      loose(W,PLAIN,()=>{for(const [a,b] of [[0,4.4],[7.2,11.6]])block(g,a,b,7.55,7.85,O+.15,0)});const ring=[[0,7.85],[4.4,7.85],...line(0,Math.PI,9).map(a=>[5.8-Math.cos(a)*1.4,7.6+Math.sin(a)*1.4]).slice(1,-1),[7.2,7.85],[11.6,7.85],[5.8,10.7]];k.using({ink:OCHRE,kind:PLASTER},()=>k.plate(g.frame(5.8,O-.35),ring.map(([a,y])=>[a-5.8,y]),[],.35))
      loose(W,PLAIN,()=>{line(0,Math.PI,10).slice(1).forEach((a,i)=>{const b=i*Math.PI/9,q=r=>P(5.8-Math.cos(r)*1.75,O+.05,7.6+Math.sin(r)*1.75);k.beam(q(b),q(a),.24,.6)});for(const e of [-1,1])k.beam(P(5.8+e*5.9,O,7.95),P(5.8,O,10.8),.6,.3)});for(const e of [-1,1])up(ROOF,TILES,P(5.8+e*6.1,O+.35,7.95),P(5.8+e*6.1,0,7.95),P(5.8,0,11),P(5.8,O+.35,11))
      k.using({ink:'#d9bb78',kind:ASHLAR},()=>{block(g,3.9,7.7,-1,3.9,O-.05,0)});loose('#7c7a72',PLAIN,()=>{block(g,5,6.6,-.3,1.9,O,O-.05);disc(g,5.8,1.9,.8,.8,O-.02,12)});loose(W,PLAIN,()=>{block(g,3.9,7.7,3.85,4.05,O+.05,0);block(g,4.35,7.25,4.8,4.95,O+.05,O-.3)});loose(OCHRE,PLASTER,()=>block(g,4.35,7.25,4.05,4.8,O,O-.25))
      for(const e of [-1,1]){const q=(d,o,y)=>P(5.8+e*d,o,y),n=12;k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<n;i++){const a=5.8+e*(1.9+i*.43),b=5.8+e*(1.9+(i+1)*.43);block(g,Math.min(a,b),Math.max(a,b),-1,3.9-i*.33,O-.3,.1)}});k.using({ink:OCHRE,kind:PLASTER},()=>{const w=[q(1.9,O-.05,-1),q(7.2,O-.05,-1),q(7.2,O-.05,.9),q(1.9,O-.05,4.75)];k.polygon(e>0?w:w.reverse())});loose(W,PLAIN,()=>k.beam(q(1.9,O-.1,4.8),q(7.2,O-.1,.95),.35,.2));loose(STONE,PLAIN,()=>block(g,5.8+e*7.4-.4,5.8+e*7.4+.4,-.6,1.4,O+.05,O-.75))}
    }
    // Roof with hipped ends, crossed by the roof of the gables.
    hip([-8.7,-33,8.7,31.9],9.5,19.1,[0,27],[0,-28],DARK,OLD);const T=(p,q,y)=>{const [x,z]=OLD.at(p,q);return [x,y,z]};for(const s of [1,-1])up('#8a4f3d',TILES,T(-8.5,s*6.1,13.6),T(12.5,s*6.1,13.6),T(12.5,0,19.35),T(-8.5,0,19.35));
    for(const q of [-4.9,4.9]){const g=frame(...OLD.at(0,q),OLD.turn);loose(OCHRE,PLASTER,()=>k.box(g,.95,.95,17,21));loose(ROOF,PLAIN,()=>k.box(g,1.15,1.15,21,21.15));const [x,z]=OLD.at(0,q);cupola(x,z,[[.8,21.15],[.03,21.8]],{n:4,turn:45+OLD.turn,ink:ROOF,kind:PLAIN})}
    loose('#5b564e',IRON,()=>cone(OLD.at(0,0),.08,.04,19,25,6));for(const town of [1,0]){const f=town?OLD.G([-D,N],[-D,E]):OLD.G([D,E],[D,N]);m.sheds(f,9.5,19.1,8.7,[[8,11.2],[13,14.2],[21,11.2],[43,11.2],[49,14.2],[56,11.2]],{w:1,h:.55,ink:DARK,wall:'#6b4a3a'})}
    // Two belfries beside its ends.
    for(const [x,z] of [[-142.6,-35.9],[-144.6,30.6]]){const g=frame(x,z,OLD.turn),fs=[[[-1.3,-1.3],[-1.3,1.3]],[[-1.3,1.3],[1.3,1.3]],[[1.3,1.3],[1.3,-1.3]],[[1.3,-1.3],[-1.3,-1.3]]].map(v=>F(...v.map(([a,b])=>[x+a,z+b])));k.using({ink:WHITE,kind:PLASTER},()=>k.box(g,2.6,2.6,13,20.6));for(const f of fs){for(const u of [.2,2.4])quoin(f,u,.34,15.4,20.4,.06);loose('#55595a',PLAIN,()=>{block(f,.85,1.75,17.4,18.8,.05);disc(f,1.3,18.8,.45,.45,.05,10)});loose(W,PLAIN,()=>{arch(f,1.3,17.4,18.8,.45,.16,.08,8);ledge(f,0,2.6,20.5,.25,.3)})}cupola(x,z,[[2.25,20.75],[1.2,21.7],[.08,23]],{n:4,turn:45,ink:GREEN,kind:PLAIN});loose(GOLD,PLAIN,()=>{k.cone(x,z,.05,.22,22.9,23.1,7);k.cone(x,z,.22,.05,23.1,23.35,7)});loose('#4a4a46',IRON,()=>{k.cone(x,z,.05,.04,23.3,25.2,5);k.beam([x,24.5,z-.45],[x,24.5,z+.45],.07)})}
  })
  item(['Gate tower','Torturm'],['Tower with clock and bell over the way between the two courts.','Turm mit Uhr und Glocke über der Durchfahrt zwischen den beiden Höfen.'],()=>{
    const x=-213.3,z=-3.35,r=4.12,C=[[-r,-r+.7],[-r,r-.7],[r,r-.7],[r,-r+.7]].map(([a,b])=>[x+a+b*-.03,z+b+a*.03]);C.forEach((a,i)=>{const f=F(a,C[(i+1)%4]),L=f.long,c=L/2;wall(f,-1,15.7,i%2?lights(f,c,10.3,{n:1,w:1,h:1.6,kind:'rect',deep:.3,over:false,bars:[2,3,'#efede6']}):[[f.at(c),-.5,'round',3,4.6,1.4,'dark'],...lights(f,c,6.7,{n:1,w:1.2,h:1.9,kind:'rect',deep:.3,over:false,bars:[2,3,'#efede6']})],'#e9dcb8');loose(WHITE,PLAIN,()=>{ledge(f,0,L,5.6,.25,.15);ledge(f,0,L,15.3,.45,.45);if(!(i%2))arch(f,c,-.5,2.6,1.5,.4,.12,10);for(const e of [-1,1])for(let y=0;y<15;y+=.7)block(f,c+e*(L/2-.42)-.4,c+e*(L/2-.42)+.4,y,y+.6,.09)});loose('#33383c',PLAIN,()=>disc(f,c,13.2,1.1,1.1,.08,18));loose(GOLD,PLAIN,()=>{hoop(f,c,13.2,1.15,1.15,.1,.12,.12,18);k.beam(spot(f,c,.12,13.2),spot(f,c,.12,14.1),.1);k.beam(spot(f,c,.12,13.2),spot(f,c+.55,.12,13),.12)})})
    for(const [a,b] of [[[-207,.1],[-207.1,-6.75]],[[-222.3,-6.75],[-222.15,.1]]]){const f=F(a,b),L=f.long,c=L/2;k.using({ink:'#e9dcb8',kind:PLASTER},()=>front(k,f,[[0,-1],[L,-1],[L,6.6],[c,8.4],[0,6.6]],[[f.at(c),-.7,'round',3,4.7,.1,'dark']]));loose(WHITE,PLAIN,()=>{arch(f,c,-.7,2.5,1.5,.45,.15,10);for(const e of [-1,1]){k.beam(spot(f,c+e*c,.15,6.6),spot(f,c,.15,8.45),.45,.25);for(let y=-.5;y<6.2;y+=.7)block(f,c+e*(c-.4)-.4,c+e*(c-.4)+.4,y,y+.6,.1)}});loose('#33383c',PLAIN,()=>disc(f,c,6,.6,.6,.05,12))}
    cupola(x+.7,z,[[5.9,15.75],[4.9,16.5],[4.2,18.2],[2.7,19.4]],{n:8,turn:22.5,ink:DARK,kind:TILES});cupola(x+.7,z,[[2.35,18.4],[2.35,22.6]],{n:8,turn:22.5,ink:'#e9dcb8',kind:PLASTER});loose('#4a4a46',PLAIN,()=>{for(let i=0;i<4;i++){const a=i*1.571,c=[x+.7+Math.cos(a)*2.2,z+Math.sin(a)*2.2];k.box(frame(...c,i%2?0:90),.8,.12,19.8,21.6)}});cupola(x+.7,z,[[2.85,22.6],[2.6,23.5],[2.75,24.6],[1.95,25.9],[1.15,26.9],[1.15,27.8],[.45,29.6],[.05,31.2]],{n:12,ink:GREEN,kind:PLAIN});loose(GOLD,PLAIN,()=>{k.cone(x+.7,z,.05,.28,31,31.3,7);k.cone(x+.7,z,.28,.04,31.3,31.7,7)})
  })
  // Gravel first, then lawns, hedges and flowers in the shapes of the aerial picture.
  const flowers=data.around.areas.filter(a=>a[0]===3&&(([p,q])=>p>-105&&p<200&&Math.abs(q)<85)(NEW.back(...a[1][0][0]))),kept=flowers.filter(([,[r]])=>r.some(q=>{const [a,b]=NEW.back(...q);return a<-20||a>199||Math.abs(a-126.6)<46&&Math.abs(Math.abs(b)-45.7)<14}));data.around.areas=data.around.areas.filter(a=>!flowers.includes(a))
  for(const r of [[[-15,-168],[0,-168],[0,168],[-15,168]],[[0,84],[16.4,84],[16.4,145],[0,145]],[[0,-145],[16.4,-145],[16.4,-84],[0,-84]],[[22,-168],[44,-168],[44,168],[22,168]],[[44,-14],[50,-14],[50,14],[44,14]],[[49.5,-82],[188,-82],[188,82],[49.5,82]],[[-108,-38],[-15,-38],[-15,38],[-108,38]]])pave(data,r.map(q=>NEW.at(...q)))
  for(const r of [[[8,-33],[18,-33],[18,32],[8,32]],[[-15,-31],[-8,-31],[-8,31],[-15,31]]])pave(data,r.map(q=>OLD.at(...q)))
  const flat=(ink,pts,h,kind=LEAVES,base)=>{const r=pts.map(q=>NEW.at(...q)),a=r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-u*z},0),y=base??r.reduce((s,q)=>s+ground(...q),0)/r.length;k.using({ink,kind,loose:true},()=>k.solid(a>0?r:r.reverse(),y-.7,y+h,{under:false}))}
  const rect=(p0,p1,q0,q1)=>[[p0,q0],[p1,q0],[p1,q1],[p0,q1]],oval=(p,q,a,b,n=20)=>Array.from({length:n},(_,i)=>[p+Math.cos(i*6.2832/n)*a,q+Math.sin(i*6.2832/n)*b]),yew=(p,q,r,h)=>{const [x,z]=NEW.at(p,q),y=ground(x,z);loose(HEDGE,LEAVES,()=>k.cone(x,z,r,.12,y-.1,y+h,8))}
  const jet=(p,q,h)=>{const [x,z]=NEW.at(p,q),y=ground(x,z);loose('#e9f0f2',PLAIN,()=>{k.cone(x,z,.1,.22,y-.3,y+h*.7,6);k.cone(x,z,.22,.03,y+h*.7,y+h,6)})},urn=(p,q)=>{const [x,z]=NEW.at(p,q),y=ground(x,z);k.using({ink:'#b9ab95',kind:ASHLAR},()=>k.box(frame(x,z,NEW.turn),1.1,1.1,y-.3,y+1.3));vase(x,y+1.3,z,2,{ink:'#c9c2b2'})}
  item(['Garden between the palaces','Garten zwischen den Schlössern'],['Four lawns with borders of summer flowers around a small basin, vases and round-cut hornbeams.','Vier Rasenstücke mit Rabatten aus Sommerblumen um ein kleines Becken, dazu Vasen und rund geschnittene Hainbuchen.'],()=>{
    const c=-64,o=-1.2;for(const s of [1,-1]){
      for(const [e,pts] of [[1,[[8.1,23.4],[37,23.4],[37,12],[33.5,7.9],[15.6,7.9],[12.8,12],[7.6,15.8]]],[-1,[[-8.1,23.6],[-36.2,23.6],[-36.2,8.3],[-15.5,8.3],[-12.7,12],[-8.1,15.6]]]]){const a=c+e*22.7,b=o+s*16.1,y=Math.max(...pts.map(([d,g])=>ground(...NEW.at(c+d,o+s*g))),...[-9,-5,0,5,9].flatMap(d=>[-5,0,5].map(g=>ground(...NEW.at(a+d,b+g)))));flat(LAWN,pts.map(([a,b])=>[c+a,o+s*b]),.1,LEAVES,y);flat('#d8d0bd',oval(a,b,8.8,4.5),.13,PAVING,y);flat(LAWN,oval(a,b,7.2,3),.17,LEAVES,y);for(const d of [-1,1])flat('#d8d0bd',rect(a-.6,a+.6,b+d*4.3,b+d*7.2),.15,PAVING,y);urn(a,b);flat(LAWN,rect(c+e*8.1,c+e*36.4,o+s*25.6,o+s*27.3),.1);flat(LAWN,rect(c+e*7.2,c+e*40.5,o+s*30.5,o+s*38.3),.1);for(const d of e>0?[12.4,23,33]:[12.2,22.6,32.4]){const [x,z]=NEW.at(c+e*d,o+s*34.6),y=ground(x,z);loose(HEDGE,LEAVES,()=>{k.cone(x,z,2.7,3.1,y-.1,y+2.6,12);k.cone(x,z,3.1,2.6,y+2.6,y+4.4,12);k.cone(x,z,2.6,.9,y+4.4,y+5.3,12)})}}
      flat(LAWN,rect(c-3,c+3,o+s*30.5,o+s*38.3),.1);urn(c,o+s*34.6);flat(LAWN,rect(c-43.4,c-37.8,o+s*3.6,o+s*38.5),.1);flat(LAWN,rect(c+38.6,c+40.6,o+s*9,o+s*27),.1)
    }
    flat(LAWN,oval(c,o,7,7,24),.12);flat('#cfc8b7',oval(c,o,5,5,24),.45,ASHLAR);flat('#5c7a78',oval(c,o,4.5,4.5,24),.5,PLAIN);jet(c,o,5)
  })
  item(['Great parterre','Großes Parterre'],['Dominique Girard laid out these ornaments of box, gravel and flowers from 1715. They were restored after the old plan.','Dominique Girard legte diese Muster aus Buchs, Kies und Blumen ab 1715 an. Sie wurden nach dem alten Plan wiederhergestellt.'],()=>{
    for(const s of [1,-1]){
      flat('#d0a63c',rect(72,182,s*6.9,s*18.6),.3);flat(LAWN,rect(72.9,181.1,s*7.8,s*17.7),.34)
      const c=126.6,v=45.7;for(const e of [-1,1]){
        const P=(a,b)=>[c+e*a,s*(v+b)],bar=(a,b,w=.75)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L*w,(b[0]-a[0])/L*w];flat(HEDGE,[P(a[0]+n[0],a[1]+n[1]),P(b[0]+n[0],b[1]+n[1]),P(b[0]-n[0],b[1]-n[1]),P(a[0]-n[0],a[1]-n[1])],.7)}
        for(const d of [-1,1]){bar([1.2,d*18.6],[49.4,d*18.6]);bar([51.6,d*18.6],[62.6,d*18.6]);const g=[[61.9,18.3],[61.6,15.6],[64.6,12.3],[67.4,8],[69.2,4],[69.9,1.6]];g.slice(1).forEach((b,i)=>bar([g[i][0],d*g[i][1]],[b[0],d*b[1]]))}
        const oct=r=>Array.from({length:8},(_,i)=>{const a=(i+.5)*.7854,q=r/Math.cos(.3927);return P(50.2+Math.cos(a)*q,Math.sin(a)*q)}),out=oct(14.7),inn=oct(11.9);out.forEach((a,i)=>{const j=(i+1)%8;flat(LAWN,[a,out[j],inn[j],inn[i]],.12)});jet(c+e*50.2,s*v,7)
        for(const q of [69.6,77.4]){flat(LAWN,rect(c+e*1.2,c+e*(e>0?71:62),s*(q-1.2),s*(q+1.2)),.1);for(let i=0;i<5;i++)yew(c+e*(3+i*(e>0?16:14.4)),s*q,.75,2.1)}
      }
      flat(LAWN,oval(51.2,s*17.2,2.6,2.8,14),.12)
      {const [x,z]=NEW.at(c,s*v),y=ground(x,z);k.using({ink:'#cfc8b7',kind:ASHLAR},()=>k.box(frame(x,z,0),1.6,1.6,y-.3,y+1.7));figure(x,y+1.7,z,2.6,{ink:'#eceae2',turn:s*60,arm:true,n:7});figure(x+.7,y+1.7,z+.4,1.7,{ink:'#eceae2',turn:200,n:6})}
    }
  })
  // Flower beds and box ornaments come from the map.
  kept.forEach(([,[r]],i)=>{const near=NEW.back(...r[0])[0]<-20,y=near?Math.max(...r.map(q=>ground(...q)))-.15:ground(...r[0]),box=!near&&r.length>40;k.using({ink:near?'#6f7a42':box?(r.length>60?'#6f5a3a':HEDGE):['#8d3f3a','#9a86a0','#c79a3a','#7a5a40'][i%4],kind:LEAVES,loose:true},()=>k.solid(r,y-.8,y+(box?.35:.4),{under:false}));if(near){const turn=r.reduce((s,[x,z],j)=>{const [u,v]=r[(j+1)%r.length];return s+x*v-u*z},0)>0?1:-1;for(const [ink,from] of [['#c8603f',.5],['#c79a3a',1.6]])loose(ink,LEAVES,()=>r.forEach((a,j)=>{const b=r[(j+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>2)for(let d=from;d<L-.3;d+=2.2)k.cone(a[0]+((b[0]-a[0])*d-(b[1]-a[1])*turn*.7)/L,a[1]+((b[1]-a[1])*d+(b[0]-a[0])*turn*.7)/L,.42,.2,y+.3,y+.7,5)}))}})
}

export const castle=surveyed({
  id:'schleissheim',name:['Schleissheim Palaces','Schlossanlage Schleißheim'],place:['Germany','Deutschland'],spot:[11.56101,48.24884],zero:484,survey:240,reach:200,park:100,
  clear:(x,z)=>{const [p,q]=NEW.back(x,z),a=Math.abs(q);return a<83&&p>-140&&p<190&&(p>-14||a<41)||p>-16&&p<44&&a<169||x<-128&&x>-156&&z>-62&&z<58},
  look:{wall:['#ece9df',PLASTER],roof:['#8a5140',TILES],trim:'#e2c98c',eaves:.3,windows:{kind:'rect',wide:1.15,high:1.5,every:3.3,story:2.9,from:1},parts:[[8,-114],[-5,0],[2,-155],[-143,-2],[-129,-1]].map(([x,z])=>[x,z,{skip:true}])},more,
  about:['The ground, the plan and the heights come from the official 3D survey of today. Fronts, windows, roofs and tower of both palaces are drawn by hand after about 36 photographs, the gardens after the aerial picture and a free map. Both halves of the New Palace are drawn alike; the town side of its arcades is estimated. The farm wings around the Old Palace get their windows by rule. The survey does not show the inside.','Gelände, Grundriss und Höhen stammen aus der amtlichen 3D-Vermessung von heute. Fronten, Fenster, Dächer und Turm beider Schlösser sind von Hand nach etwa 36 Fotografien gezeichnet, die Gärten nach dem Luftbild und einer freien Karte. Beide Hälften des Neuen Schlosses sind gleich gezeichnet, die Stadtseite seiner Bogengänge ist geschätzt. Die Wirtschaftsflügel um das Alte Schloss erhalten ihre Fenster nach einer Regel. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['Two palaces face each other across a small garden; to the east begins one of the few French gardens of the time of Louis XIV that kept its plan.','Zwei Schlösser stehen sich an einem kleinen Garten gegenüber, nach Osten beginnt einer der wenigen erhaltenen Barockgärten.']]],
  mini:{view:[[0,4,0],62,24,620],foot:-6},home:[[0,6,20],65,20,250],
  sights:[[['Garden front','Gartenseite'],[8,10,40],90,9,230],[['Flower beds','Blumenparterre'],[90,0,42],110,38,210],[['Between the palaces','Zwischen den Schlössern'],[-70,4,0],210,28,190],[['From above','Von oben'],[0,0,20],90,60,480]],
  story:[['Duke Wilhelm V, who had given up his throne, withdrew to farms and hermitages here around 1600; his son Maximilian built the Old Palace. Max Emanuel hoped for a crown and ordered a palace fit for that. The shell stood from 1701 to 1704; then he lost the war and lived in France until 1715.','Herzog Wilhelm V. zog sich um 1600 hierher zu Landgütern und Einsiedeleien zurück, sein Sohn Maximilian baute das Alte Schloss. Max Emanuel hoffte auf eine Königskrone und bestellte ein passendes Schloss. Von 1701 bis 1704 entstand der Rohbau, dann verlor er den Krieg und lebte bis 1715 in Frankreich.'],
    ['Joseph Effner finished it from 1719, with frescoes by Cosmas Damian Asam and Jacopo Amigoni and stucco by Johann Baptist Zimmermann. The elector died in 1726, when his palace had just been completed.','Joseph Effner vollendete es ab 1719, mit Fresken von Cosmas Damian Asam und Jacopo Amigoni und Stuck von Johann Baptist Zimmermann. Der Kurfürst starb 1726, als sein Schloss gerade fertig war.']],
  sources:[['Bavarian Palace Administration: New Palace','https://www.schloesser.bayern.de/deutsch/schloss/objekte/schl_ns.htm']]
})
