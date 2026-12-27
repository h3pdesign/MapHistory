import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {ASHLAR,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,TILES,WOOD} from './kit.js'

// The palace is the same on both sides of its axis: p runs along the axis to the town, q to the side, both in metres from the middle.
// Plan and heights come from the official survey, the blocks around the two courts from the height model; the fronts are drawn by hand after photographs.
const WHITE='#e7e4db',GREY='#b1b4a9',TRIM='#f1eee6',SHADE='#c9c8be',GOLD='#c8a55c',STONE='#cfc8b7',DARK='#604840',ROOF='#94604f',BROWN='#75564c',COPPER='#8db0a0',BAR='#efede6',GLASSY='#39424b',[X,Z,A,S]=[14.55,6.5,.9981,.0617]
const at=(p,q)=>[X+p*A+q*S,Z-p*S+q*A],G=(a,b)=>F(at(...a),at(...b)),back=(x,z)=>[(x-X)*A-(z-Z)*S,(x-X)*S+(z-Z)*A]
/** A wall of the southern half, or its mirror image in the northern one. */
const M=(s,a,b)=>s>0?G(a,b):G([b[0],-b[1]],[a[0],-a[1]])
const TURN=41.46,line=(a,b,n)=>Array.from({length:n},(_,i)=>n>1?a+(b-a)*i/(n-1):(a+b)/2)
/** One of the two lawns before the palace, in its southern form. */
const BED=[[58,20.4],[62,14.5],[70,8.8],[128,8.5],[131,15.5],[138,25.5],[148.3,35.2],[148.4,62],[71,62.2],[63,58],[58.4,51]]

function more(k,ground,_,data){
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:ROOF,dark:'#4a4a46',bar:BAR}),{block,loose,lights,arch,ledge,balustrade,figure,vase,cupola,hood}=m
  const p3=(p,q,y)=>{const [x,z]=at(p,q);return [x,y,z]},item=(name,text,draw)=>k.using({item:{name,text}},draw),tile=(ink,pts)=>k.using({ink,kind:TILES},()=>k.polygon(pts)),cone=([x,z],...q)=>k.cone(x,z,...q)
  const box=(f,y0,y1,list,ink=WHITE,kind=PLASTER)=>k.using({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list))
  // Flower beds of the map give way to the ones drawn here.
  data.around.areas=data.around.areas.filter(a=>a[0]!==3)
  for(const r of [[[-34,-60],[-14,-60],[-14,60],[-34,60]],[[14,-40],[57,-62],[57,62],[14,40]],[[20,38],[57,62],[57,84],[45,84],[45,62],[20,62]],[[20,-38],[20,-62],[45,-62],[45,-84],[57,-84],[57,-62]]])pave(data,r.map(q=>at(...q)))
  /** A window in a flat frame. top: gable, cap or bow. */
  function win(f,u,y,w,h,{top,ink=TRIM,bars=[2,h>2.2?4:h>1.6?3:2],edge=.2,kind='rect',gold}={}){
    const a=w/2+edge,b=y+h+edge
    loose(ink,PLAIN,()=>{
      if(kind==='rect'){block(f,u-a,u-w/2,y,b,.07);block(f,u+w/2,u+a,y,b,.07);block(f,u-w/2,u+w/2,y+h,b,.07)}else arch(f,u,y,y+h-w/2,w/2,edge,.07,8)
      block(f,u-a-.08,u+a+.08,y-.18,y,.14)
      if(top==='cap')block(f,u-a-.14,u+a+.14,b+.14,b+.3,.24)
      if(top==='gable'){block(f,u-a-.2,u+a+.2,b+.16,b+.28,.26);for(const e of [-1,1])k.beam(spot(f,u+e*(a+.3),.14,b+.32),spot(f,u,.14,b+.86),.28,.13)}
      if(top==='bow'){const g=[-1,-.5,0,.5,1].map(c=>[u+c*(a+.05),b+.02+.3*(1-c*c)]);g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.1,g[i][1]),spot(f,c,.1,d),.2,.16))}
    })
    if(gold)loose(GOLD,PLAIN,()=>{block(f,u-.13,u+.13,b-edge,b+.16,.14);if(top==='gable')block(f,u-.35,u+.35,b+.32,b+.5,.1)})
    return lights(f,u,y,{n:1,w,h,kind,deep:.2,over:false,sill:false,bars:[...bars,BAR]})
  }
  const cornice=(f,y,{a=0,b=f.long,big,ink=TRIM}={})=>loose(ink,PLAIN,()=>{ledge(f,a,b,y,.2,big?.2:.1);if(big)ledge(f,a,b,y+.2,.24,.42)}),band=(f,a,b,y0,y1,ink,o=.04)=>loose(ink,PLAIN,()=>block(f,a,b,y0,y1,o,0))
  const chimney=(p,q,y,h)=>{const g=frame(...at(p,q),-3.54);loose('#e2dfd6',PLASTER,()=>k.box(g,.85,1.15,y-2,y+h));loose('#77706a',PLAIN,()=>k.box(g,1.08,1.38,y+h,y+h+.12));loose('#e2dfd6',PLAIN,()=>k.box(g,1,1.3,y+h-.4,y+h-.25))}
  /** A roof with four slopes over a rectangle of the plan. ridge: its ends [p, q]. */
  function hip([p0,q0,p1,q1],y,top,r0,r1,ink,over=.45){
    const a=[p0-over,q1+over],b=[p1+over,q1+over],c=[p1+over,q0-over],d=[p0-over,q0-over],P=(v,h=y)=>p3(...v,h),R=P(r0,top),T=P(r1,top),long=Math.abs(r1[0]-r0[0])>Math.abs(r1[1]-r0[1])
    // r0 is the western or the southern end.
    const faces=long?[[P(a),P(b),T,R],[P(b),P(c),T],[P(c),P(d),R,T],[P(d),P(a),R]]:[[P(a),P(b),R],[P(b),P(c),T,R],[P(c),P(d),T],[P(d),P(a),R,T]]
    for(const f of faces)tile(ink,f);loose(TRIM,PLAIN,()=>{const v=[a,b,c,d];v.forEach((g,i)=>k.beam(P(g,y-.1),P(v[(i+1)%4],y-.1),.2,.2))});loose(ink,PLAIN,()=>{k.beam(R,T,.3,.2);for(const [v,w] of long?[[a,R],[b,T],[c,T],[d,R]]:[[a,R],[b,R],[c,T],[d,T]])k.beam(P(v),w,.24,.14)})
  }
  const shed=(f,list,low,high,deep)=>m.sheds(f,low,high,deep,list,{w:.95,h:.55,ink:ROOF,wall:TRIM})

  item(['Central pavilion','Mittelpavillon'],['The villa of 1664, with the Stone Hall two storeys high inside. The tall windows of its middle were added from 1702.','Die Villa von 1664, innen mit dem zwei Geschosse hohen Steinernen Saal. Die großen Fenster der Mitte kamen ab 1702 hinzu.'],()=>{
    const P=14.35,Q=16.65,TOP=23
    for(const s of [1,-1]){
      const town=s>0,f=town?G([P,Q],[P,-Q]):G([-P,-Q],[-P,Q]),c=Q,list=[],side=[-13.55,-10.95,-8.35,8.35,10.95,13.55].map(d=>c+d),mid=[-4.4,0,4.4].map(d=>c+d),posts=[-6.6,-2.2,2.2,6.6].map(d=>c+d)
      for(const u of side)list.push(...win(f,u,6.95,1.25,3.3),...win(f,u,12.2,1.25,2.7,{top:'gable',gold:1}),...win(f,u,16.75,1.25,1.8,{top:'cap',gold:1}),...win(f,u,19.6,1.25,1.5,{gold:1}))
      for(const u of mid){
        list.push([f.at(u),1.1,'round',2.7,4.6,3.4,'open'],...win(f,u,6.95,2.3,3.6,{kind:'round',bars:[5,6],edge:.32}),...win(f,u,11.85,2.3,3.85,{kind:'round',bars:[5,6],edge:.32}),...win(f,u,town?18.75:19.4,1.25,town?2.25:1.6,{top:'bow',gold:1}))
        loose(GOLD,PLAIN,()=>{for(const y of [10.75,15.9])block(f,u-.2,u+.2,y-.25,y+.4,.2);block(f,u-1.1,u+1.1,10.95,11.15,.12);for(const e of [-1,1])for(const y of [9.2,14.3])block(f,u+e*1.35-.2,u+e*1.35+.2,y,y+.18,.16)})
        if(town){loose(GLASSY,GLASS,()=>k.polygon(Array.from({length:16},(_,i)=>spot(f,u+Math.cos(i*.3927)*1.15,.03,17.6+Math.sin(i*.3927)*.62))));loose(TRIM,PLAIN,()=>{for(let i=0;i<16;i++){const g=j=>spot(f,u+Math.cos(j*.3927)*1.3,.06,17.6+Math.sin(j*.3927)*.76);k.beam(g(i),g(i+1),.22,.24)}for(const d of [-.6,-.2,.2,.6])block(f,u+d-.03,u+d+.03,17.1,18.1,.07,.03);block(f,u-1.1,u+1.1,17.57,17.63,.07,.03)})}
        else loose(SHADE,PLAIN,()=>{for(let i=0;i<14;i++){const g=j=>spot(f,u+Math.cos(j*.4488)*.95,.08,17.6+Math.sin(j*.4488)*.95);k.beam(g(i),g(i+1),.24,.2)}cone(f.at(u,.12),.38,.26,17,17.6,8);cone(f.at(u,.12),.26,.16,17.6,18.1,8)})
      }
      box(f,-1.5,TOP,list);band(f,0,f.long,1,5.6,STONE,.06)
      loose(GREY,PLASTER,()=>{for(const u of posts){block(f,u-.62,u+.62,6.6,town?16.2:21.2,.16);if(town)block(f,u-.55,u+.55,16.9,21.4,.14)}for(const u of [.55,f.long-.55])block(f,u-.55,u+.55,1,21.4,.09);for(const [a,b] of [[side[0],side[1]],[side[1],side[2]],[side[3],side[4]],[side[4],side[5]]])for(const [y0,y1] of [[6.8,10.4],[12,16],[16.7,18.6],[19.5,21.2]])block(f,(a+b)/2-.22,(a+b)/2+.22,y0,y1,.05)})
      // Capitals and garlands are gilded.
      loose(GOLD,PLAIN,()=>{for(const u of posts)for(const y of town?[14.75,20.55]:[19.7]){const big=!town||y<16?1:.75;block(f,u-.66*big,u+.66*big,y,y+.28,.24);block(f,u-.78*big,u+.78*big,y+.28,y+1,.34,.05,.22);for(const e of [-1,1])cone(f.at(u+e*.68*big,.3),.16,.24,y+.75,y+1.15,7);block(f,u-.9*big,u+.9*big,y+1.05,y+1.22,.4)}
        for(const e of [-1,1])for(const d of [8.35,10.95,13.55])for(let i=-2;i<=2;i++){const u=c+e*d+i*.45,y=11.05+(i%2?0:.14);block(f,u-.2,u+.2,y-.16,y+.2,.14)}for(const e of [-1,1])block(f,c+e*10.95-3.7,c+e*10.95+3.7,10.7,10.78,.12)})
      cornice(f,6.25,{ink:STONE});cornice(f,11.45,{a:0,b:c-7.3});cornice(f,11.45,{a:c+7.3,b:f.long});cornice(f,16.2,town?{}:{a:0,b:c-7.3});if(!town)cornice(f,16.2,{a:c+7.3,b:f.long});if(town)cornice(f,16.3,{a:c-7.4,b:c+7.4,big:1})
      stairs(f,c,town)
    }
    for(const s of [1,-1]){
      const f=M(s,[-P,Q],[P,Q]),c=P,list=[]
      for(const d of [-9,0,9])for(const e of [-1.3,1.3]){const u=c+d+e;list.push(...win(f,u,12.2,1.25,2.7,{top:'gable',gold:1}),...win(f,u,16.75,1.25,1.8,{top:'cap'}),...win(f,u,19.6,1.25,1.5));const on=u>(s>0?14.9:3.1)&&u<(s>0?25.6:13.8);if(!on)list.push(...win(f,u,6.95,1.25,3.3),...win(f,u,2.6,1.2,2.1))}
      box(f,-1.5,TOP,list);loose(GREY,PLASTER,()=>{for(const u of [.55,c-4.5,c+4.5,f.long-.55])block(f,u-.55,u+.55,6.5,21.4,.09);for(const d of [-9,0,9])for(const [y0,y1] of [[12,16],[16.7,18.6],[19.5,21.2]])block(f,c+d-.2,c+d+.2,y0,y1,.05)});band(f,0,f.long,1,6.2,GREY,.05);cornice(f,6.25,{ink:STONE});cornice(f,11.45);cornice(f,16.2)
      loose(GOLD,PLAIN,()=>{for(const d of [-9,9])for(let i=-5;i<=5;i++)block(f,c+d+i*.42-.18,c+d+i*.42+.18,10.9+(i%2?0:.12),11.25+(i%2?0:.1),.13)})
      loose('#6d6b63',IRON,()=>{for(const u of [1.4,f.long-1.4])block(f,u-.07,u+.07,1,22,.2,.05)})
    }
    // The heavy cornice on small blocks, and the roof behind a rim of copper.
    const R=[[-P,Q],[P,Q],[P,-Q],[-P,-Q]];R.forEach((a,i)=>{const f=G(a,R[(i+1)%4]),L=f.long,n=Math.round(L/.62);loose(TRIM,PLAIN,()=>{ledge(f,0,L,21.5,.22,.14);ledge(f,0,L,22.3,.2,.24);for(let j=0;j<=n;j++)block(f,j*L/n-.14,j*L/n+.14,22.5,22.86,.92,0,.5);ledge(f,0,L,22.86,.3,1.12);ledge(f,0,L,23.16,.24,1.32)});loose(COPPER,PLAIN,()=>k.quad(spot(f,-1.36,1.36,23.42),spot(f,L+1.36,1.36,23.42),spot(f,L-.2,-.4,24.05),spot(f,.2,-.4,24.05)))})
    hip([-13.75,-16.05,13.75,16.05],24,32.1,[0,2.4],[0,-2.4],DARK,.1)
    for(const [p,q] of [[-12,-15],[-3.5,-15.4],[4,-15.4],[12.4,-14.6],[11.2,-7.4],[11.4,7.6],[-9,-6],[-6.6,-3.6],[-6,10.4],[12.6,14.8]])chimney(p,q,24+Math.min((14-Math.abs(p))*.58,(16.2-Math.abs(q))*.58),2.3)
    for(const [a,b,o] of [[[P,3],[P,-3],-5.5],[[-P,-3],[-P,3],-5.5],[[-3,Q],[3,Q],-6]]){const f=G(a,b);loose(COPPER,PLAIN,()=>{block(f,2.2,3.8,24+(-o-.6)*.57-.2,24+(-o-.6)*.57+1,o,o-2)});loose(GLASSY,GLASS,()=>block(f,2.4,3.6,24+(-o-.6)*.57+.2,24+(-o-.6)*.57+.85,o+.04,o))}
    loose('#8a8f8c',IRON,()=>{const [x,z]=at(0,0);k.cone(x,z,.07,.04,32,39,6)})
  })
  /** Two flights of stairs on both sides to the balcony before the hall. */
  function stairs(f,c,town){
    const y0=1,Y=6.55,H=4.55,stone=(draw,ink=STONE)=>k.using({ink,kind:ASHLAR},draw),lamp=(u,o,y)=>{const [x,z]=f.at(u,o);loose(GOLD,PLAIN,()=>{k.cone(x,z,.16,.08,y,y+.3,7);k.cone(x,z,.2,.3,y+.3,y+.95,6);k.cone(x,z,.34,.05,y+.95,y+1.3,6)})}
    stone(()=>{for(const u of [c-6.6,c-2.2,c+2.2,c+6.6])block(f,u-.75,u+.75,-.5,Y-.35,3.7,0);block(f,c-7.4,c+7.4,5.5,Y-.3,3.7,0);for(const d of [-4.4,0,4.4])for(let i=0;i<10;i++){const g=j=>[c+d-Math.cos(j*.31416)*1.45,4.15+Math.sin(j*.31416)*1.45],[l,r]=[g(i),g(i+1)];k.quad(spot(f,l[0],3.7,l[1]),spot(f,r[0],3.7,r[1]),spot(f,r[0],3.7,5.62),spot(f,l[0],3.7,5.62))}})
    loose(TRIM,PLAIN,()=>{block(f,c-7.6,c+7.6,Y-.3,Y,3.9,0);for(const d of [-4.4,0,4.4]){arch(f.part(0,f.long,3.7),c+d,1,4.15,1.4,.22,.1,10)}});balustrade(f,c-7.3,c+7.3,Y,{h:1.05,every:4.8,out:3.6,ink:STONE,step:.42});for(const u of [c-7.2,c+7.2])lamp(u,3.6,Y+1.1);for(const u of [c-2.4,c+2.4]){const [x,z]=f.at(u,3.6);vase(x,Y+1.05,z,1.5,{ink:'#8f897c'})}
    for(const e of [-1,1]){
      const U=d=>c+e*d,slab=(a,b,ya,yb,o0,o1)=>{const [l,r]=e>0?[a,b]:[b,a],[yl,yr]=e>0?[ya,yb]:[yb,ya],q=(u,o,y)=>spot(f,U(u),o,y);stone(()=>{k.quad(q(l,o1,y0-1),q(r,o1,y0-1),q(r,o1,yr),q(l,o1,yl));k.quad(q(l,o1,yl),q(r,o1,yr),q(r,o0,yr),q(l,o0,yl))})}
      const rail=(a,b,ya,yb,o)=>{const n=Math.round(Math.abs(b-a)/.45);loose(STONE,PLAIN,()=>{k.beam(spot(f,U(a),o,ya+.12),spot(f,U(b),o,yb+.12),.34,.2);k.beam(spot(f,U(a),o,ya+1),spot(f,U(b),o,yb+1),.34,.18);for(let i=0;i<n;i++){const t=(i+.5)/n,y=ya+(yb-ya)*t,[x,z]=f.at(U(a+(b-a)*t),o);k.cone(x,z,.06,.12,y+.2,y+.45,5,{under:false,over:false});k.cone(x,z,.12,.06,y+.45,y+.95,5,{under:false,over:false})}})}
      slab(7.4,11.2,Y,H,0,3.4);rail(7.4,11.2,Y,H,3.3);slab(10.6,5.3,H,y0+.1,3.5,6.4);rail(10.6,5.3,H,y0+.1,6.3)
      const a=Math.min(U(10.9),U(17.4)),b=Math.max(U(10.9),U(17.4));stone(()=>block(f,a,b,-.5,H,6.6,0));loose(TRIM,PLAIN,()=>block(f,a-.1,b+.1,H-.1,H+.05,6.7,0));balustrade(f,a,b,H+.05,{h:1,every:3.4,out:6.35,ink:STONE,step:.42});const g=e>0?F(f.at(b,6.5),f.at(b,0)):F(f.at(a,0),f.at(a,6.5));balustrade(g,0,6.4,H+.05,{h:1,every:3.2,out:-.25,ink:STONE,step:.42})
      loose('#4c463e',PLAIN,()=>{for(const d of [1.6,4.6])for(const w of [g])k.polygon(Array.from({length:10},(_,i)=>spot(w,d+Math.cos(i*.6283)*.42,.05,2.7+Math.sin(i*.6283)*.42)))});loose('#4c463e',PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>spot(f,(a+b)/2+Math.cos(i*.6283)*.42,6.64,2.7+Math.sin(i*.6283)*.42))))
      for(const u of [U(11.1),U(16)])lamp(u,6.35,H+1.1);{const [x,z]=f.at(U(13.6),6.35);vase(x,H+1.05,z,1.5,{ink:'#8f897c'})}
      stone(()=>block(f,U(5)-.5,U(5)+.5,-.5,2.3,6.75,5.8));if(town){const u=U(3.4);stone(()=>block(f,Math.min(U(2.9),U(4.6)),Math.max(U(2.9),U(4.6)),-.5,4.1,5.5,3.7));loose('#3f3a34',PLAIN,()=>block(f,U(3.75)-.4,U(3.75)+.4,1,3.4,5.54,5.5));loose(COPPER,PLAIN,()=>{const v=U(3.75);block(f,v-1.2,v+1.2,4.1,4.25,5.8,3.6);k.polygon([spot(f,v-1.2,5.75,4.25),spot(f,v+1.2,5.75,4.25),spot(f,v,5.75,4.85)]);k.quad(spot(f,v+1.2,5.75,4.25),spot(f,v+1.2,3.6,4.25),spot(f,v,3.6,4.85),spot(f,v,5.75,4.85));k.quad(spot(f,v-1.2,3.6,4.25),spot(f,v-1.2,5.75,4.25),spot(f,v,5.75,4.85),spot(f,v,3.6,4.85))})}
      else{const [x,z]=f.at(U(5),6.3);figure(x,2.3,z,1.8,{ink:TRIM,turn:f.turn,n:6})}
    }
    loose('#a9a294',PAVING,()=>k.quad(spot(f,c-7.4,3.6,Y+.02),spot(f,c+7.4,3.6,Y+.02),spot(f,c+7.4,0,Y+.02),spot(f,c-7.4,0,Y+.02)))
  }

  for(const s of [1,-1]){
    const south=s>0
    item(['Gallery','Galerie'],['Open arches below, a covered way above. The galleries tie the villa to the pavilions.','Unten offene Bögen, darüber ein gedeckter Gang. Die Galerien verbinden die Villa mit den Pavillons.'],()=>{
      for(const [a,b] of [[[11.45,39.4],[11.45,16.65]],[[.6,16.65],[.6,39.4]]]){
        const f=M(s,a,b),L=f.long,us=line(2.3,L-2.3,5),list=us.flatMap(u=>[...win(f,u,7.1,1.25,2.75),[f.at(u),1,'round',2.9,4.5,10.9,'open']]);box(f,-1.5,10.6,list);band(f,0,L,5.95,6.3,TRIM,.12)
        loose(TRIM,PLAIN,()=>{for(const u of us)arch(f,u,1,4.05,1.46,.24,.08,10)});loose(GREY,PLASTER,()=>{for(const [i,u] of us.entries()){if(i)block(f,(u+us[i-1])/2-.7,(u+us[i-1])/2+.7,6.6,10.3,.05)}});cornice(f,10.35,{big:1});balustrade(f,0,L,10.8,{h:1,every:4.5,ink:STONE,step:.4,out:-.05})
      }
      k.using({ink:COPPER,kind:PLAIN},()=>{const v=[[.7,16.7],[11.3,16.7],[11.3,39.4],[.7,39.4]].map(([p,q])=>p3(p,s*q,10.85));k.polygon(south?v.reverse():v)});loose('#8d8a80',PAVING,()=>{const v=[[.7,16.7],[11.3,16.7],[11.3,39.4],[.7,39.4]].map(([p,q])=>p3(p,s*q,1.32));k.polygon(south?v.reverse():v)})
    })
    /** A plain front in three storeys. */
    const plain=(f,us,o={})=>{const L=f.long,list=us.flatMap(u=>[...o.low===false?[]:win(f,u,2.1,1.2,2.4),...win(f,u,6.9,1.2,2.95,{top:'cap'}),...win(f,u,12.6,1.2,1.9)]);box(f,-1.5,16.3,list);band(f,0,L,1,5.6,GREY,.03);cornice(f,5.6);cornice(f,16,{big:1});loose(SHADE,PLASTER,()=>{for(let i=1;i<us.length;i++){const u=(us[i]+us[i-1])/2;block(f,u-.42,u+.42,6.3,15.4,.05)}});loose(TRIM,PLAIN,()=>{for(const u of us){block(f,u-.6,u+.6,10.7,11.9,.04);block(f,u-.6,u+.6,5.95,6.55,.06)}});loose('#6d6b63',IRON,()=>block(f,L-.4,L-.28,1,15.9,.18,.05))}
    item(['Inner pavilion','Innerer Pavillon'],['One of the four pavilions that Max Emanuel had put up beside the villa from 1702.','Einer der vier Pavillons, die Max Emanuel ab 1702 neben der Villa errichten ließ.'],()=>{
      const [a,b,c,d]=[-3,20.2,39.4,64],N=M(s,[b,c],[a,c]),T=M(s,[a,d],[b,d]);plain(M(s,[b,d],[b,c]),line(2.2,d-c-2.2,6));plain(M(s,[a,c],[a,d]),line(2.2,d-c-2.2,6));plain(T,line(2.4,b-a-2.4,6))
      plain(N,(south?[2.3,6]:[b-a-2.3,b-a-6]).concat(south?[21.4]:[1.8]));hip(south?[a,c,b,d]:[a,-d,b,-c],16.5,26.3,[8.6,s*51.7+1.1],[8.6,s*51.7-1.1],ROOF);chimney(3.4,s*56.5,21,2.2);chimney(9.8,s*50,25,2.2);chimney(13.4,s*46.5,21.5,2)
      const f=M(s,[b,d],[b,c]);shed(f,[[7,18.9],[12.3,20.2],[17,18.9]],16.5,26.3,11.8)
    })
    item(['Outer pavilion','Äußerer Pavillon'],['The outer pavilions stand a step nearer to the town, so that the whole front opens like a stage.','Die äußeren Pavillons stehen einen Schritt näher zur Stadt, sodass sich die ganze Front wie eine Bühne öffnet.'],()=>{
      const [a,b,c,d]=[24,44.2,62.8,84.9];plain(M(s,[b,d],[b,c]),line(2.4,d-c-2.4,5));plain(M(s,[b,c],[20.2,c]),line(2.2,b-20.2-2.2,7));plain(M(s,[a,d],[b,d]),south?[2.6,6.4,10.2,14]:line(b-a-14,b-a-2.6,4));plain(M(s,[a,74],[a,d]),[2.6,5.6,8.6])
      const w=[[17.3,64],[17.3,67.9],[19.6,69.4],[21.3,73.7],[24,74]];w.slice(1).forEach((v,i)=>{const f=M(s,w[i],v);i%2?plain(f,[f.long/2]):plain(f,f.long>3?[f.long/2]:[])})
      hip(south?[a,c,b,d]:[a,-d,b,-c],16.5,24.1,[34.2,s*73.8+1.8],[34.2,s*73.8-1.8],south?ROOF:'#9b5948');{const y=16.5,r=[23.5,67.4,20.3];const P=([p,q],h=y)=>p3(p,s*q,h),R=P(r,20.3),T=P([33,72],20.2)
        const up=(...w)=>tile(ROOF,(w[1][2]-w[0][2])*(w[2][0]-w[0][0])-(w[1][0]-w[0][0])*(w[2][2]-w[0][2])>0?w:w.reverse())
        for(const [a,b] of [[[26,62.4],[16.9,62.4]],[[16.9,62.4],[16.9,68.2]],[[16.9,68.2],[19.2,69.8]],[[19.2,69.8],[21,74.2]],[[21,74.2],[25,75.2]]])up(P(a),P(b),R)
        up(T,R,P([26,62.4]));up(T,R,P([25,75.2]))}
      const g=frame(...at(34.2,s*74),-3.54);loose('#e2dfd6',PLASTER,()=>{for(const e of [-1.15,1.15])k.box(frame(...at(34.2,s*74+e),-3.54),1.5,1.3,22,26.3);k.box(g,1,3.6,22,24.7)});loose('#77706a',PLAIN,()=>{for(const e of [-1.15,1.15])k.box(frame(...at(34.2,s*74+e),-3.54),1.75,1.55,26.3,26.45)});shed(M(s,[b,d],[b,c]),[[5,18.4],[11,18.4],[17,18.4]],16.5,24.1,10);shed(M(s,[b,c],[a,c]),[[5,18.4],[15,18.4]],16.5,24.1,10)
    })
    item(['Connecting wings','Verbindungsflügel'],['Low wings lead to the great courts at both ends, over the canals that bring water around the palace.','Niedrige Flügel führen zu den großen Höfen an beiden Enden, über die Kanäle hinweg, die das Wasser um das Schloss leiten.'],()=>{
      const [a,b,c,d]=[43,56.3,84.2,139],low=(f,us,o={})=>{const L=f.long;box(f,-1.5,10.7,us.flatMap(u=>[...o.arch?[]:win(f,u,2,1.2,2.35,{top:'bow'}),...win(f,u,6.9,1.2,2.6)]).concat(o.open||[]));cornice(f,5.55);cornice(f,10.45,{big:1});loose(SHADE,PLASTER,()=>{for(let i=1;i<us.length;i++){const u=(us[i]+us[i-1])/2,w=(us[i]-us[i-1])/2-1.05;if(w>.1)block(f,u-w,u+w,6.3,10,.05)}});band(f,0,L,1,1.7,GREY,.05)}
      low(M(s,[b,d],[b,c]),line(2.2,d-c-2.2,14));low(M(s,[a,c],[a,d]),line(2.2,d-c-2.2,14));low(M(s,[b,c],[45,c]),line(3,9,3));low(M(s,[a,d],[b,d]),[2.4,5.4]);hip(south?[a,c,b,d]:[a,-d,b,-c],10.9,16.3,[49.7,s*111.6+20.8],[49.7,s*111.6-20.8],BROWN);for(const q of [94,100,116,122])chimney(49.7,s*q,16,1.7);shed(M(s,[b,d],[b,c]),[[8,12.1],[20,12.1],[34,12.1],[47,12.1]],10.9,16.3,6.6)
      for(const [u,v] of [[[56.3,176.6],[56.3,139]],[[52.2,139],[52.2,176.6]]]){const f=M(s,u,v),L=f.long,near=e=>u[0]>54===south?L-e:e,us=line(2,L-2,10),open=[[f.at(near(18.6)),.3,'round',6.4,4.2,4,'open'],...[26.5,30.5,34.5].map(e=>[f.at(near(e)),1,'round',2.3,3.7,4,'open'])];low(f,us,{arch:1,open});loose(TRIM,PLAIN,()=>{arch(f,near(18.6),.3,1.3,3.2,.35,.1,14);for(const e of [26.5,30.5,34.5])arch(f,near(e),1,3.55,1.17,.2,.08,8)})}
      const v=[[52.2,139],[56.3,139],[56.3,176.6],[52.2,176.6]],P=(p,q,y)=>p3(p,s*q,y),r=(...g)=>tile(ROOF,south?g:g.reverse());r(P(56.7,176.6,10.8),P(56.7,139,10.8),P(54.25,139,12.4),P(54.25,176.6,12.4));r(P(51.8,139,10.8),P(51.8,176.6,10.8),P(54.25,176.6,12.4),P(54.25,139,12.4))
    })
    item(south?['South block with the stables','Südlicher Trakt mit dem Marstall']:['North block','Nördlicher Trakt'],south?['Four wings around a court. In the former stables the electors’ carriages and sleighs are shown.','Vier Flügel um einen Hof. Im früheren Marstall stehen die Kutschen und Schlitten der Kurfürsten.']:['Four wings around a court, begun for the orangery. The Museum of Man and Nature is in this part.','Vier Flügel um einen Hof, begonnen für die Orangerie. In diesem Teil liegt das Museum Mensch und Natur.'],()=>{
      /** Two storeys in grey and white: round windows below in arches, above them flat ones or, where rounds has them, round ones. */
      const grand=(f,us,rounds=()=>false,{door=-1,simple}={})=>{
        const L=f.long,list=[];us.forEach((u,i)=>{if(i===door){list.push([f.at(u),1.2,'round',2.7,4.3,.6,'pane'])}else list.push(...win(f,u,2.3,1.25,2.85,{kind:'round',bars:[2,4]}));list.push(...rounds(i)?win(f,u,7.55,1.25,2.75,{kind:'round',bars:[2,4]}):win(f,u,7.55,1.25,2.5,{top:'bow'}))})
        box(f,-1.8,12,list,GREY);loose(TRIM,PLAIN,()=>{for(const [i,u] of us.entries()){arch(f,u,4.5,4.5,i===door?1.7:1.3,.24,.09,simple?6:10);if(rounds(i))arch(f,u,9.7,9.7,1.15,.2,.09,8);else if(!simple)for(const [a,b,c,d] of [[-1.05,-.83,7.1,10.95],[.83,1.05,7.1,10.95],[-.83,.83,10.55,10.95]])block(f,u+a,u+b,c,d,.05)}const e=[0,...us.slice(1).map((u,i)=>(u+us[i])/2),L];e.forEach((v,i)=>{const a=i?v-us[i-1]-1.5:0,b=i<us.length?us[i]-1.5-v:0;block(f,v-a,v+b,4.3,4.55,.12);if(!simple&&i&&i<us.length)block(f,v-.12,v+.12,6.9,11.2,.06)});block(f,0,L,6.35,6.6,.12);block(f,0,L,6.95,7.1,.08);block(f,0,L,11.25,11.4,.06)});band(f,0,L,1,1.7,STONE,.07);cornice(f,11.9,{big:1})
      }
      const E=(a,b)=>M(s,a,b),n=23,mid=line(1.95,90.2-1.95,n),pipes=(f,us)=>loose('#4c4b46',IRON,()=>{for(const u of us)block(f,u-.07,u+.07,1,11.9,.2,.05)})
      const front=E([148.1,176.6],[57.9,176.6]);grand(front,mid,i=>i>8&&i<14,{door:11});pipes(front,[mid[4]+1.96,mid[9]+1.96,mid[12]+1.96,mid[17]+1.96])
      // Towers at the four corners, seen on their two outer sides.
      const tower=([p0,q0,p1,q1],faces)=>{for(const [a,b,plainOne] of faces){const f=E(a,b);grand(f,line(2.7,f.long-2.7,3),()=>true);box(f,12.3,13.1,[],TRIM);cornice(f,13,{big:1})}
        const c=at((p0+p1)/2,s*(q0+q1)/2),h=(p1-p0+q1-q0)/4;cupola(...c,[[(h+.7)*1.414,13.4],[(h-.6)*1.414,14.5],[(h-2.6)*1.414,16.7],[2.05*1.414,20.2]],{n:4,turn:TURN,ink:ROOF,kind:TILES});cupola(...c,[[2.25*1.414,20.2],[2.25*1.414,20.35],[.02,20.9]],{n:4,turn:TURN,ink:COPPER,kind:PLAIN});loose('#8a8f8c',IRON,()=>k.cone(...c,.06,.03,20.8,26,5));k.using({ink:GREY,kind:PLASTER},()=>k.box(frame(...c,-3.54),h*2-.1,h*2-.1,11.5,13.1))}
      tower([44.4,176.6,57.9,190.2],[[[57.9,176.6],[44.4,176.6]],[[44.4,176.6],[44.4,190.2]]]);tower([148.1,176.6,161.7,190.2],[[[161.7,176.6],[148.1,176.6]],[[161.7,190.2],[161.7,176.6]]]);tower([44.4,255.5,57.9,269],[[[44.4,255.5],[44.4,269]],[[44.4,269],[57.9,269]]]);tower([148.1,255.5,161.7,269],[[[161.7,269],[161.7,255.5]],[[148.1,269],[161.7,269]]])
      const o=line(1.9,65.3-1.9,17);grand(E([161.4,255.5],[161.4,190.2]),o,i=>i>6&&i<10,{simple:1});grand(E([44.8,190.2],[44.8,255.5]),o,()=>false,{simple:1});grand(E([57.9,268.8],[148.1,268.8]),mid,()=>false,{simple:1})
      // The court.
      const inner=(a,b,n,door)=>{const f=E(a,b);grand(f,line(2,f.long-2,n),()=>false,{simple:1,door})};inner([57.9,190],[148.1,190],22,11);inner([148.1,255.7],[57.9,255.7],22,11);inner([57.9,255.7],[57.9,190],16);inner([148.1,190],[148.1,255.7],16)
      const w=south?1:-1,roof=(p0,q0,p1,q1,top,r0,r1)=>hip(south?[p0,q0,p1,q1]:[p0,-q1,p1,-q0],12.3,top,...south?[r0,r1]:[[r0[0],-r0[1]],[r1[0],-r1[1]]].sort((a,b)=>a[0]-b[0]||b[1]-a[1]),ROOF,.4)
      roof(57.9,176.6,148.1,190.2,17.6,[63,183.4],[143,183.4]);roof(57.9,255.5,148.1,269,17,[63,262.2],[143,262.2]);roof(45,190.2,57.9,255.5,16.7,[51.5,250],[51.5,196]);roof(148.1,190.2,161.4,255.5,17,[154.8,250],[154.8,196])
      shed(front,[14,24,34,56,66,76].map(u=>[u,14.4]),12.3,17.6,6.8);for(const p of [68,76,84,122,130,138])chimney(p,s*184,17.4,1.5);for(const q of [205,218,231,244])for(const p of [51.5,154.8])chimney(p,s*q,16.6,1.4);for(const p of [72,88,104,120,134])chimney(p,s*262,16.8,1.4)
      // The middle with its curved gable, and the clock in a tower on the roof.
      const c=front.long/2,rise=u=>12.4+2.5*Math.sqrt(Math.max(0,1-((u-c)/7.3)**2)),curve=line(c-7.3,c+7.3,17);k.using({ink:GREY,kind:PLASTER},()=>k.plate(front.frame(c,-.1),curve.map(u=>[u-c,rise(u)]),[],.5));loose(TRIM,PLAIN,()=>{curve.slice(1).forEach((u,i)=>k.beam(spot(front,curve[i],.2,rise(curve[i])),spot(front,u,.2,rise(u)),.9,.34));for(let i=0;i<12;i++){const g=j=>spot(front,c+Math.cos(j*.5236)*.75,.2,13.6+Math.sin(j*.5236)*.75);k.beam(g(i),g(i+1),.2,.2)}});loose(GLASSY,GLASS,()=>k.polygon(Array.from({length:12},(_,i)=>spot(front,c+Math.cos(i*.5236)*.7,.18,13.6+Math.sin(i*.5236)*.7))))
      loose(COPPER,PLAIN,()=>curve.slice(1).forEach((u,i)=>k.quad(spot(front,curve[i],.65,rise(curve[i])+.18),spot(front,u,.65,rise(u)+.18),spot(front,c+(u-c)*.62,-3.4,Math.min(16.4,rise(u)+1.2)),spot(front,c+(curve[i]-c)*.62,-3.4,Math.min(16.4,rise(curve[i])+1.2)))))
      const h=at(103,s*183.4);cupola(...h,[[7.7*1.414,12.3],[5.6*1.414,14.2],[3.9*1.414,16.6],[2.75*1.414,20.2]],{n:4,turn:TURN,ink:ROOF,kind:TILES});k.using({ink:GREY,kind:PLASTER},()=>k.box(frame(...h,-3.54),5,5,19.6,22.9));loose(TRIM,PLAIN,()=>{k.box(frame(...h,-3.54),5.3,5.3,20.1,20.35);k.box(frame(...h,-3.54),5.7,5.7,22.8,23.1)});cupola(...h,[[3.3*1.414,23.05],[2.1*1.414,24.1],[.05,25.7]],{n:4,turn:TURN,ink:ROOF,kind:TILES});loose(GOLD,PLAIN,()=>{k.cone(...h,.12,.34,25.6,26,8);k.cone(...h,.34,.08,26,26.4,8);k.cone(...h,.04,.03,26.4,28,5);k.beam([h[0],27.6,h[1]],[h[0]+.9,27.6,h[1]+.1],.05,.4)})
      for(let i=0;i<4;i++){const f=G(...[[[-2.5,2.5],[2.5,2.5]],[[2.5,2.5],[2.5,-2.5]],[[2.5,-2.5],[-2.5,-2.5]],[[-2.5,-2.5],[-2.5,2.5]]][i].map(([p,q])=>[103+p,s*183.4+q]));loose(TRIM,PLAIN,()=>k.polygon(Array.from({length:16},(_,j)=>spot(f,2.5+Math.cos(j*.3927)*1.25,.06,21.6+Math.sin(j*.3927)*1.25))));loose('#2f3236',PLAIN,()=>{k.polygon(Array.from({length:16},(_,j)=>spot(f,2.5+Math.cos(j*.3927)*.78,.09,21.6+Math.sin(j*.3927)*.78)));for(let j=0;j<12;j++){const a=j*.5236;k.beam(spot(f,2.5+Math.cos(a)*.92,.09,21.6+Math.sin(a)*.92),spot(f,2.5+Math.cos(a)*1.12,.09,21.6+Math.sin(a)*1.12),.1,.04)}});loose(GOLD,PLAIN,()=>{k.beam(spot(f,2.5,.12,21.6),spot(f,2.5,.12,22.5),.08);k.beam(spot(f,2.5,.12,21.6),spot(f,2.95,.12,21.3),.1)})}
      // The bridge over the canal.
      for(const [p,out] of [[south?100:99,-1],[south?106:105,1]]){const f=out>0?E([p,174],[p,150]):E([p,150],[p,174]);k.using({ink:STONE,kind:ASHLAR},()=>block(f,0,f.long,-1.5,1.5,.25,-.35));balustrade(f,0,f.long,1.5,{h:.95,every:4,ink:STONE,step:.5})}
    })
  }

  // The lawns before the palace with their hedges and flowers.
  item(['Flower parterre','Blumenparterre'],['Lawns with borders of flowers around the basin with the great fountain.','Rasenflächen mit Blumenrändern um das Becken mit der großen Fontäne.'],()=>{
    for(const s of [1,-1]){
      const r=BED.map(([p,q])=>at(p,s*q)),n=r.length,mid=[r.reduce((a,q)=>a+q[0],0)/n,r.reduce((a,q)=>a+q[1],0)/n]
      /** The outline moved inwards by d metres. */
      const inset=d=>r.map((v,i)=>{const u=r[(i+n-1)%n],w=r[(i+1)%n],e=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=[(b[1]-a[1])/l,(a[0]-b[0])/l],to=(mid[0]-a[0])*g[0]+(mid[1]-a[1])*g[1]>0?1:-1;return [g[0]*to,g[1]*to]},[a,b]=[e(u,v),e(v,w)],c=1+a[0]*b[0]+a[1]*b[1];return [v[0]+(a[0]+b[0])/c*d,v[1]+(a[1]+b[1])/c*d]})
      for(const [d0,d1,h,ink] of [[.2,1,.6,'#4b6b33'],[1.3,2.3,.42,'#a5463f'],[2.4,2.9,.3,'#d9cfae']]){const o=inset(d0),q=inset(d1);loose(ink,LEAVES,()=>r.forEach((_,i)=>{const j=(i+1)%n,v=[o[i],o[j],q[j],q[i]],y=ground(...o[i]),l=v.reduce((a,[x,z],m)=>{const [e,g]=v[(m+1)%4];return a+x*g-z*e},0);k.solid(l>0?v:v.reverse(),y-.4,y+h,{under:false})}))}
      const h=s>0?G([71,68.8],[149,68.8]):G([149,-68.8],[71,-68.8]);loose('#4f6f38',LEAVES,()=>{for(let u=0;u<h.long-1;u+=4){const y=ground(...h.at(u+2)),[x,z]=h.at(u+2,-1.2);k.cone(x,z,1.9,2.3,y-.2,y+1.6,8);k.cone(x,z,2.3,1,y+1.6,y+3.2,8)}})
      // Hedges, statues and vases of the garden side.
      for(const [p0,p1] of [[-68,-36],[-101,-70]])for(const [q,to] of [[10.3,1],[37.2,-1]]){const f=to>0===s>0?G([p1,s*q],[p0,s*q]):G([p0,s*q],[p1,s*q]),y=ground(...f.at(f.long/2));loose('#4b6b33',LEAVES,()=>block(f,0,f.long,y-.3,y+.55,0,-.7));loose('#b03a35',LEAVES,()=>block(f,.6,f.long-.6,y-.2,y+.4,-1,-1.8))}
      ;[-35,-69,-102].forEach((p,i)=>{for(const q of [9,38.2]){const [x,z]=at(p,s*q),y=ground(x,z),g=frame(x,z,-3.54);k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,1.3,1.3,y-.4,y+1.9));loose(STONE,PLAIN,()=>k.box(g,1.6,1.6,y+1.9,y+2.1));(i+(q>20))%2?vase(x,y+2.1,z,2.2,{ink:TRIM}):figure(x,y+2.1,z,2.5,{ink:TRIM,turn:s>0?0:180,arm:i>1,n:7})}})
      for(const p of [64,132]){const [x,z]=at(p,s*6.3),y=ground(x,z),g=frame(x,z,-3.54);k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,1.8,1.8,y-.4,y+2.2));loose(TRIM,PLAIN,()=>k.box(g,2.1,2.1,y+2.2,y+2.4));figure(x,y+2.4,z,2.2,{ink:'#a59d8d',turn:90,n:7});figure(...(([a,b])=>[a,y+2.4,b])(at(p+.6,s*6.3+.5)),1.6,{ink:'#a59d8d',turn:60,n:6})}
    }
    const [x,z]=at(165.8,.4),y=ground(x,z);loose('#8f887a',ASHLAR,()=>{for(let i=0;i<9;i++){const a=i*.698,r=1.4+(i%3)*.6;k.cone(x+Math.cos(a)*r,z+Math.sin(a)*r,1.1,.3,y-.6,y+1.1+(i%4)*.3,6)}});loose('#e9f0f2',PLAIN,()=>{k.cone(x,z,.16,.3,y+1,y+9,7);k.cone(x,z,.3,.05,y+9,y+13,7)})
  })
}

export const castle=surveyed({
  id:'nymphenburg',name:['Nymphenburg Palace','Schloss Nymphenburg'],place:['Germany','Deutschland'],spot:[11.5031,48.1583],zero:517,survey:245,reach:200,park:120,
  clear:(x,z)=>{const [p,q]=back(x,z),a=Math.abs(q);return p>-34&&p<57&&a<65||p>16&&p<57&&a<141||p>42&&p<58&&a<192||p>42&&p<164&&a>174&&a<272&&!(p>62&&p<144&&a>194&&a<251)},
  look:{wall:['#ece5d2',PLASTER],trim:'#f6f1e4',eaves:.4,windows:{wide:1.2,high:2,every:3.9,story:4.2},parts:[[14,-3],[18,-20],[20,-45],[22,34],[25,57],[52,78],[70,115],[37,-70],[47,-70],[56,-110],[80,-181],[79,160],[58,-155]].map(([x,z])=>[x,z,{skip:true}])},more,
  about:['The ground, the plan and the heights of the palace come from the official 3D survey of today; the wings around the two courts follow the height model, because the survey lacks most of them. Fronts, windows, stairs, roofs and gardens are drawn by hand after about 35 photographs. Both sides of the axis are drawn alike. The fronts in the courts and at the back of the two blocks are estimated, further buildings behind them are left out. The survey does not show the inside.','Gelände, Grundriss und Höhen des Schlosses stammen aus der amtlichen 3D-Vermessung von heute; die Flügel um die beiden Höfe folgen dem Höhenmodell, weil sie dort größtenteils fehlen. Fronten, Fenster, Treppen, Dächer und Gärten sind von Hand nach etwa 35 Fotografien gezeichnet. Beide Seiten der Achse sind gleich gezeichnet. Die Fronten in den Höfen und an der Rückseite der beiden Trakte sind geschätzt, weitere Gebäude dahinter fehlen. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['The summer palace of the electors with canals on both sides. The whole front measures 538 metres.','Das Sommerschloss der Kurfürsten mit Kanälen auf beiden Seiten. Die ganze Front misst 538 Meter.']]],
  mini:{view:[[0,4,0],110,24,760],foot:-6},home:[[22,8,2],107,17,215],
  sights:[[['From the canal','Vom Kanal'],[10,8,0],90,6,180],[['Garden front','Gartenseite'],[10,6,0],290,14,190],[['From above','Von oben'],[10,0,0],180,55,420]],
  story:[['Elector Ferdinand Maria gave the estate to his wife Henriette Adelaide of Savoy after she had borne an heir. In 1664 Agostino Barelli began a square villa like those of her home near Turin.','Kurfürst Ferdinand Maria schenkte das Gut seiner Frau Henriette Adelaide von Savoyen nach der Geburt des Erben. 1664 begann Agostino Barelli eine würfelförmige Villa wie die ihrer Heimat bei Turin.'],
    ['The heir, Max Emanuel, made a palace of it: canals from 1701, galleries and pavilions from 1702, then years of exile. From 1715 Joseph Effner completed the plan. The Stone Hall got its present ceiling between 1755 and 1758.','Dieser Erbe, Max Emanuel, machte ein Schloss daraus: ab 1701 Kanäle, ab 1702 Galerien und Pavillons, dann Jahre des Exils. Ab 1715 vollendete Joseph Effner den Plan. Der Steinerne Saal erhielt zwischen 1755 und 1758 seine heutige Decke.']],
  sources:[['South German Baroque: Nymphenburg','https://www.sueddeutscher-barock.ch/In-Werke/h-r/Nymphenburg_Schloss.html']]
})
