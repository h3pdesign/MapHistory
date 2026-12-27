import {surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {ASHLAR,frame,LEAVES,PLAIN,PLASTER,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on the measured plan. The palace stands a little turned: P(along the garden front from its
// north end, behind it to the east) gives a place of the map.
const STONE='#ddd0ae',PALE='#e8dfc6',AGED='#b9ae95',ROOF='#59616b',GOLD='#c9a146',BRONZE='#5a564c',HEDGE='#48652f'
const O=[-33.5,-54.7],D=[-.1264,.992],P=(u,v)=>[O[0]+D[0]*u+D[1]*v,O[1]+D[1]*u-D[0]*v],AXIS=51.5
const FLOOR=-.2,FIRST=6.1,ATTIC=14.2,TOP=18.4
const story=(name,text)=>({item:{name,text}})
function more(k,ground){k.using({ink:STONE,kind:PLASTER},()=>{palace(k);k.using({loose:true},()=>garden(k,ground))})}
/** Arms, helmets and flags on a pedestal, and people with them for the large groups. */
const trophy=(k,m,x,y,z,s,turn,group)=>{const a=turn*Math.PI/180,p=(u,h,o=0)=>[x+Math.cos(a)*u*s+Math.sin(a)*o*s,y+h*s,z+Math.sin(a)*u*s-Math.cos(a)*o*s];m.loose(PALE,PLAIN,()=>{k.cone(x,z,.62*s,.4*s,y,y+.55*s,8);k.cone(x,z,.42*s,.45*s,y+.5*s,y+1.1*s,8);k.cone(x,z,.45*s,.12*s,y+1.1*s,y+1.4*s,8);k.cone(x,z,.25*s,.25*s,y+1.35*s,y+1.65*s,8);k.cone(x,z,.25*s,.05*s,y+1.65*s,y+1.95*s,8);for(const q of [-1,1]){k.beam(p(q*.3,.2),p(q*1.05,1.45),.1*s,.3*s);k.beam(p(q*.35,.15),p(q*1.2,.75),.12*s,.32*s);k.beam(p(q*.2,.6),p(q*.62,1.75),.08*s,.2*s)}});if(group)for(const q of [-1.15,1.15])m.figure(...p(q,0,.1),1.35*s,{ink:PALE,turn,arm:true})}

function palace(k){
  const m=mason(k,{stone:PALE,trim:PALE,roof:ROOF,metal:'#7d8a86'}),{rows,block,arch,loose,figure,vase,balustrade,pillar}=m
  const down=[],main=[],high=[]
  const door={n:1,w:1.75,h:4.5,kind:'round',over:false,back:'pane',sill:false,deep:.55,bars:[4,6]},large={n:1,w:1.75,h:4.75,kind:'round',over:'bare',back:'pane',sill:false,deep:.4,bars:[2,5]},small={n:1,w:1,h:1.9,kind:'rect',over:false,frame:[PALE,.17],bars:[2,3],sill:true}
  const spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** Shell and leaves over an arch. */
const leaves=(f,u,y,w,h,ink=PALE)=>loose(ink,PLAIN,()=>{const p=(a,b)=>spot(f,u+a*w,.1,y+b*h);block(f,u-w*.09,u+w*.09,y-.05,y+h,.22);for(const s of [-1,1])[[.08,.8],[.24,.86],[.37,.68],[.45,.38],[.47,0],[.44,-.35]].reduce((q,r,i)=>{k.beam(p(s*q[0],q[1]),p(s*r[0],r[1]),.17,[.42,.36,.3,.26,.2][i-1]*h/.9);return r})})
  /** The garden style after Versailles: arches between Ionic pilasters, an attic with trophies. pils: pilasters, cols: columns. */
  function grand(f,wins,{pils=[],cols=[],niches=[],gates=[]}={}){
    down.push(...rows(f,[[FLOOR+.05,wins.filter(u=>!gates.includes(u)),door],[FLOOR+.05,gates,{...door,w:2,h:4.7,back:'dark',bars:[6,9,GOLD]}]]));main.push(...rows(f,[[7.1,wins,large],[7.3,niches,{n:1,w:1.5,h:3.7,kind:'round',over:'bare',back:'stone',deep:.7,sill:false}]]));high.push(...rows(f,[[15.1,wins,small]]))
    for(const u of wins){
      loose(PALE,PLAIN,()=>{block(f,u-.2,u+.2,FLOOR+4.55,FLOOR+5.4,.3);const q=spot(f,u,.3,FLOOR+4.95);k.cone(q[0],q[2],.19,.08,q[1],q[1]+.3,7)});leaves(f,u,12,2.6,.75);balustrade(f,u-1,u+1,6.35,{h:.75,every:9,step:.3,out:.08,ink:AGED,pier:.2})
      loose(AGED,PLAIN,()=>{block(f,u-.85,u+.85,17.05,17.25,.24);for(const s of [-1,1]){k.beam(spot(f,u+s*.95,.07,15.1),spot(f,u+s*1.2,.07,16.2),.3,.16);k.beam(spot(f,u+s*1.2,.07,16.1),spot(f,u+s*.95,.07,17.4),.26,.16)}});leaves(f,u,17.3,1.5,.5,AGED)
    }
    for(const u of [...pils,...cols])loose(AGED,PLAIN,()=>block(f,u-.45,u+.45,FIRST+.2,7.2,cols.includes(u)?.95:.24))
    for(const u of pils){loose(AGED,PLAIN,()=>{block(f,u-.36,u+.36,7.2,12.35,.15);block(f,u-.45,u+.45,7.2,7.5,.22)});loose(PALE,PLAIN,()=>{block(f,u-.42,u+.42,12.35,12.6,.22);block(f,u-.52,u+.52,12.6,12.95,.26)});loose(AGED,PLAIN,()=>block(f,u-.32,u+.32,14.8,17.6,.13))}
    for(const u of cols){pillar(f,u,.5,.34,7.2,13,{ink:AGED,step:1.4});figure(...spot(f,u,.45,ATTIC+.35),2.1,{ink:PALE,turn:f.turn+90})}
    for(const u of niches){figure(...spot(f,u,-.25,7.4),2.4,{turn:f.turn+90,arm:true});leaves(f,u,11.4,2.2,.9);loose(PALE,PLAIN,()=>{for(const [a,b] of [[-.9,.9]])block(f,u+a,u+b,15,17.4,.1)});trophy(k,m,...spot(f,u,.15,15.2),.95,f.turn+90)}
  }
  /** The plainer fronts to the court. */
  function court(f,wins){
    down.push(...rows(f,[[FLOOR+.05,wins,{...door,w:1.65,h:4.2}]]));main.push(...rows(f,[[7.2,wins,{...large,w:1.6,h:4.2}]]));high.push(...rows(f,[[15,wins,{...small,w:1.15}]]))
    for(const u of wins){leaves(f,u,11.45,2.5,.95,'#c2b08a');balustrade(f,u-.85,u+.85,6.4,{h:.75,every:9,step:.28,out:.05,pier:.18});loose(PALE,PLAIN,()=>{block(f,u-.95,u+.95,17.2,17.4,.3);k.beam(spot(f,u-.8,.12,17.4),spot(f,u,.12,17.9),.3,.13);k.beam(spot(f,u,.12,17.9),spot(f,u+.8,.12,17.4),.3,.13)});leaves(f,u,17.35,1.1,.4,'#c2b08a')}
  }
  const line=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*(i+.5)/n),f=(a,b,c,d)=>face(P(a,b),P(c,d))
  k.using(story(['New Palace','Neues Schloss'],['The garden front copies that of Versailles. Behind the 17 windows in its middle lies the Hall of Mirrors. Of 70 rooms, 20 were finished.','Die Gartenfront wiederholt die von Versailles. Hinter den 17 mittleren Fenstern liegt die Spiegelgalerie. Von 70 Räumen wurden 20 fertig.']),()=>{
    const W=102.8,E=92,C=28.2,ring=[[0,0],[11.8,0],[11.8,-1.15],[20.4,-1.15],[20.4,0],[32.3,0],[32.3,-.3],[42.7,-.3],[42.7,-1.7],[60.3,-1.7],[60.3,-.3],[70.7,-.3],[70.7,0],[82.4,0],[82.4,-1.15],[91,-1.15],[91,0],[W,0]]
    for(const v of [11.4,28.4,45.3])ring.push([W,v],[W+1.15,v],[W+1.15,v+8.6],[W,v+8.6])
    ring.push([W,E],[72.6,E],[72.6,60],[71.2,60],[71.2,C],[58.8,C],[58.8,C+1.1],[44.2,C+1.1],[44.2,C],[31.6,C],[31.6,61.4],[30.1,61.4],[30.1,E],[0,E])
    for(const v of [45.3,28.4,11.4])ring.push([0,v+8.6],[-1.15,v+8.6],[-1.15,v],[0,v])
    // The garden front.
    const three=[3.1,6.65,10.2],bay=(a,b,c,d)=>f(a,b,c,d)
    const pairs=[.5,1.35,4.9,8.4,11.4]
    grand(bay(0,0,11.8,0),three,{pils:pairs});grand(bay(W-11.8,0,W,0),three.map(u=>11.8-u),{pils:pairs.map(u=>11.8-u)})
    grand(bay(20.4,0,32.3,0),[1.9,5.4,8.9],{pils:[.35,3.65,7.15,10.7,11.5]});grand(bay(70.7,0,82.4,0),[2.8,6.3,9.8],{pils:[.4,1.1,4.55,8.05,11.4]})
    grand(bay(32.3,-.3,42.7,-.3),[1.9,5.4,8.8],{pils:[.35,3.65,7.1,10.1]});grand(bay(60.3,-.3,70.7,-.3),[1.6,5,8.5],{pils:[.3,3.3,6.75,10.05]})
    for(const a of [11.8,82.4])grand(bay(a,-1.15,a+8.6,-1.15),[4.3],{cols:[.4,2.4,6.2,8.2]})
    grand(bay(42.7,-1.7,60.3,-1.7),[5.3,8.8,12.3],{cols:[.4,3.55,7.05,10.55,14.05,17.2],niches:[2,15.6],gates:[5.3,8.8,12.3]})
    // The sides, with three groups of columns each.
    const S=(a,b)=>f(W,a,W,b),N=(a,b)=>f(0,b,0,a)
    for(const [side,flip] of [[S,1],[N,0]]){
      const at=(a,b,l,o)=>{const L=b-a,q=v=>v.map(u=>flip?u:L-u);grand(side(a,b),q(l),{...o,pils:q(o.pils||[]),cols:q(o.cols||[])})}
      at(0,11.4,[3,6.5,9.9],{pils:[.5,1.3,4.75,8.2,11]});for(const v of [20,37])at(v,v+8.4,[2.4,6],{pils:[.4,4.2,8]});at(53.9,E,line(1,E-54.4,10),{pils:line(-.9,E-52.5,11).slice(0,11)})
      for(const v of [11.4,28.4,45.3]){const g=flip?f(W+1.15,v,W+1.15,v+8.6):f(-1.15,v+8.6,-1.15,v);grand(g,[4.3],{cols:[.4,2.4,6.2,8.2]})}
    }
    /* The court. */
    court(f(71.2,C,58.8,C),[3,6.2,9.4]);court(f(44.2,C,31.6,C),[3.2,6.4,9.6]);court(f(72.6,E,72.6,60),line(1,31,8));court(f(71.2,60,71.2,C),line(.6,31.4,9));court(f(31.6,C,31.6,61.4),line(.4,32.6,9));court(f(30.1,61.4,30.1,E),line(.4,30,8));court(f(W,E,72.6,E),line(1,29.2,7));court(f(30.1,E,0,E),line(1,29.1,7))
    const c=f(58.8,C+1.1,44.2,C+1.1),mid=7.3;court(c,[mid-3.2,mid,mid+3.2]);for(const [a,b] of [[.35,2.1],[12.5,14.25]])loose(STONE,PLAIN,()=>{for(let y=FLOOR;y<ATTIC-1.2;y+=.52)if(Math.abs(y+.26-FIRST)>.4)block(c,a,b,y+.03,y+.49,.14)})
    loose('#d6c6b4',PLAIN,()=>{for(const u of [-5.95,-5.15,-2.1,-1.4,1.4,2.1,5.15,5.95]){const [x,z]=c.at(mid+u,2.2);k.box(c.frame(mid+u,2.2),.85,.85,FLOOR,.75);k.cone(x,z,.36,.31,.75,.95,12);k.column(x,z,.29,.95,4.65,{n:12});k.box(c.frame(mid+u,2.2),.8,.8,4.65,4.9)}});loose(PALE,PLAIN,()=>{block(c,mid-6.5,mid+6.5,4.9,5.75,2.7,-.1);block(c,mid-6.7,mid+6.7,5.75,6.05,2.95,-.1)})
    loose(AGED,PLAIN,()=>{for(const [a,b] of [[-6.5,-5],[-2.4,-1.2],[1.2,2.4],[5,6.5]])block(c,mid+a,mid+b,6.05,7,2.6,2.2)});for(const [a,b] of [[-5,-2.4],[-1.2,1.2],[2.4,5]]){const p=(u,y)=>spot(c,mid+u,2.45,y);loose(GOLD,PLAIN,()=>{for(let i=0;i<4;i++){const u=a+(b-a)*(i+.5)/4;arch(c.part(0,c.long,2.45),mid+u,6.6,6.6,.18,.06,.03,8,0,360);k.beam(p(u-.3,6.15),p(u-.1,6.45),.06);k.beam(p(u+.3,6.15),p(u+.1,6.45),.06)}});loose('#34322e',PLAIN,()=>{k.beam(p(a,6.95),p(b,6.95),.1,.06);k.beam(p(a,6.12),p(b,6.12),.08,.05)})}
    // The clock over the court under a winged Fame, with resting figures at both sides.
    {const g=spot(c,mid,-.6,TOP+1),face_=(r,ink,o)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>spot(c,mid-Math.sin(i/18*6.2832)*r,o,TOP+2.4+Math.cos(i/18*6.2832)*r))));loose(PALE,PLAIN,()=>{block(c,0,c.long,TOP+.2,TOP+1.2,.1,-1.6);block(c,mid-1.1,mid+1.1,TOP+1.2,TOP+3.6,.15,-1.2);for(const s of [-1,1]){k.beam(spot(c,mid+s*1.1,-.4,TOP+3),spot(c,mid+s*3.6,-.4,TOP+1.3),.9,.6);k.beam(spot(c,mid+s*.2,-.5,TOP+5.3),spot(c,mid+s*1.5,-.7,TOP+6.6),.12,.75)}});face_(.95,PALE,.2);face_(.75,'#3a5a86',.24);face_(.42,GOLD,.28);figure(g[0],TOP+3.6,g[2],2.2,{turn:c.turn+90,arm:true});for(const s of [-1,1]){figure(...spot(c,mid+s*1.9,.1,TOP+1.7),1.7,{turn:c.turn+90});trophy(k,m,...spot(c,mid+s*5.9,-.6,TOP+1.2),1.15,c.turn+90,true)}}

    /* Walls in three storeys, their mouldings, balustrade and roof. */
    const R=ring.map(([u,v])=>P(u,v)),F=R.map((a,i)=>face(a,R[(i+1)%R.length])),wall=(y0,y1,o,kind)=>k.using({kind},()=>k.solid(R,y0,y1,{openings:o,under:false}));wall(-4,FIRST,down,ASHLAR);wall(FIRST-.05,ATTIC,main,PLASTER);wall(ATTIC-.05,TOP,high,PLASTER)
    const turn=i=>{const a=F[(i+F.length-1)%F.length],b=F[(i+F.length)%F.length];return a.d[0]*b.d[1]-a.d[1]*b.d[0]<0}
    F.forEach((q,i)=>{
      const garden=i<30||i>42,e=(y,h,o,low=o*.6,ink=PALE)=>loose(ink,PLAIN,()=>block(q,turn(i)?-o:0,q.long+(turn(i+1)?o:0),y,y+h,o,-.1,low))
      e(-2,1.8+FLOOR+.6,.1,.1);e(FIRST-.12,.2,.16);e(FIRST+.08,.16,.3);e(12.95,.22,.16);e(13.5,.2,.22);e(13.7,.2,.42);e(13.9,.24,.62);e(ATTIC+.1,.4,.12,.12,garden?AGED:PALE);e(17.75,.16,.12);e(18.05,.14,.3);e(18.19,.21,.46)
      if(garden&&q.long>5&&cols(i))for(const [a,b] of [[-.1,q.long+.1]])loose(PALE,PLAIN,()=>{block(q,a,b,13,13.75,1);block(q,a-.15,b+.15,13.75,14.2,1.35);block(q,a,b,FIRST+.05,FIRST+.3,1.05)})
      if(q.long>2){balustrade(q,.15,q.long-.15,TOP,{h:1.15,every:3.5,step:.34,out:-.25,ink:AGED,pier:.75})
        // Vases on the piers, trophies at the ends of the parts in front.
        if(garden){const n=Math.round((q.long-.3)/3.5),b=q.turn+90;for(let j=0;j<=n;j++){const u=.5+j*(q.long-1)/n;if(cols(i)||!i&&!j)(j===0||j===n)&&trophy(k,m,...spot(q,u,-.25,TOP+1.15),1.05,b,q.long>12);else if(j&&j<n)vase(...spot(q,u,-.25,TOP+1.15),1.45,{ink:PALE})}}}
    })
    function cols(i){return [2,8,14,19,23,27,44,48,52].includes(i)}
    const roof=(a,b,c_,d,inner)=>m.hood([P(a,b),P(c_,b),P(c_,d),P(a,d)],[[0,TOP+.05],[.05,TOP+.3],[inner,TOP+2]],{ink:ROOF,seams:0,kind:SLATE});roof(.8,.8,W-.8,C-.8,9.5);roof(.8,1,30.3,E-.8,9);roof(73,1,W-.8,E-.8,9)
    // Roofs of glass over the stairs and halls.
    for(const [u,v,l,w] of [[14.5,79,11.5,22],[87.5,79.5,11.5,22],[14,52,7,8],[88,53,6,9.5],[17,24,8.5,9],[85,22,8,9]]){const r=[P(u-l/2,v-w/2),P(u+l/2,v-w/2),P(u+l/2,v+w/2),P(u-l/2,v+w/2)];loose('#8fa09a',PLAIN,()=>k.solid(r,TOP,TOP+2.6));m.hood(r,[[0,TOP+2.6],[Math.min(l,w)*.36,TOP+4.2]],{ink:'#a9bab3',seams:1.6})}
    for(const [u,v] of [[4,30],[21,34],[80,32],[98,34],[52,14]]){const g=frame(...P(u,v),7);k.using({ink:AGED},()=>k.box(g,1.6,.9,TOP,TOP+3.4))}
  })
}

function garden(k,ground){
  const m=mason(k,{stone:PALE,trim:PALE,roof:ROOF}),{loose,figure}=m,stone=(draw,ink='#c9c2b0')=>k.using({ink,kind:ASHLAR},draw),box=(a,b,c,d,y0,y1)=>k.solid([P(a,b),P(c,b),P(c,d),P(a,d)],y0,y1)
  // Terraces of a few steps before the garden front and in the court, with its pattern of black and white marble.
  stone(()=>{for(let i=0;i<5;i++)box(4-i*.45,-8-i*.45,98.8+i*.45,0,-3,FLOOR-i*.17);for(let i=0;i<4;i++)box(31.7,28.3,71.1,61.5+i*.45,-3,FLOOR-i*.17)})
  for(const [ink,odd] of [['#e4e1d8',0],['#55565a',1]])loose(ink,PLAIN,()=>{for(let q=0;q<2;q++)for(let r=0;r<3;r++)for(let i=0;i<9;i++)for(let j=0;j<11;j++)if((i+j)%2===odd){const u=33+r*12.9+i*1.28,v=30.3+q*15.4+j*1.28;k.quad(...[[u,v],[u+1.28,v],[u+1.28,v+1.28],[u,v+1.28]].map(([a,b])=>{const [x,z]=P(a,b);return [x,FLOOR+.03,z]}))}})
  /* The two large basins with their rocks: Fortune in the north, Fame in the south. */
  const N=[[-148.4,-38.6],[-152.1,-39.1],[-149.2,-60.6],[-145.5,-60.1],[-143.5,-63.2],[-140.2,-65.2],[-136.4,-65.1],[-136,-68],[-78.1,-60.3],[-78.4,-58.1],[-75,-56.5],[-72.5,-53.7],[-71.6,-50.2],[-67.3,-49.7],[-70.2,-28.1],[-74.5,-28.7],[-76.3,-25.6],[-79.1,-23.6],[-83.2,-22.8],[-83.5,-19.9],[-141.5,-27.2],[-141.1,-30.5],[-144.8,-31.6],[-147.1,-34.3]],S=[[-156.7,23],[-160.4,22.5],[-157.5,1.1],[-153.8,1.5],[-151.8,-1.5],[-148.6,-3.5],[-144.8,-3.4],[-144.3,-6.6],[-86.3,.7],[-86.7,3.5],[-83.4,5.1],[-80.9,7.9],[-79.9,11.5],[-75.6,12],[-78.5,33.5],[-82.8,32.9],[-84.6,35.9],[-87.5,38],[-91.5,38.7],[-91.9,41.9],[-149.8,34.2],[-149.4,31.1],[-153.2,30],[-155.4,27.4]]
  for(const [ring,x,z,name,text] of [[N,-109.6,-43.9,['Fountain of Fortune','Fortunabrunnen'],['Fortune stands on her wheel on top of the rock.','Oben auf dem Felsen steht Fortuna auf ihrem Rad.']],[S,-118,17.6,['Fountain of Fame','Famabrunnen'],['Fame rides over the rock on Pegasus, tumbling giants below her.','Fama reitet auf dem Pegasus über dem Felsen, unter ihr stürzen die Giganten.']]])k.using(story(name,text),()=>{
    stone(()=>k.band(ring,0,k.lengthOf(ring),-.1,.8,-4.5,-2.25),'#d9d3c4');const y=-3.5
    loose(BRONZE,PLAIN,()=>{let r=4.4,h=y;for(let i=0;i<9;i++){const a=i*2.4,o=.45*(1-i/10),q=r*.84;k.cone(x+Math.sin(a)*o,z+Math.cos(a)*o,r,q*.92,h-.2,h+1.05,7+i%3);r=q;h+=.98}});for(let i=0;i<14;i++){const a=i*1.9,t=i/14,r=4.2*(1-t*.75);figure(x+Math.sin(a)*r,y+.3+t*7.2,z+Math.cos(a)*r,1.5,{ink:BRONZE,turn:a*57,arm:i%2>0})}
    figure(x,y+8.7,z,2.6,{ink:BRONZE,turn:270,arm:true});loose('#e8eef0',WATER,()=>{k.cone(x,z,.1,.28,y+11,y+20,8);k.cone(x,z,.28,.06,y+20,y+22.5,8)})
    for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,c=[x+Math.cos(a)*22,z+Math.sin(a)*12];loose(BRONZE,PLAIN,()=>k.cone(...c,.9,.4,y-.2,y+.7,8));figure(c[0],y+.5,c[1],1.1,{ink:BRONZE,arm:true,turn:i*45})}
    ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>20)for(const t of l>40?[.2,.8]:[.5]){const c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],f=face(a,b);stone(()=>k.box(frame(...c,f.turn+90),3.6,1.4,-3,-1.6),'#d9d3c4');loose(BRONZE,PLAIN,()=>{const p=(u,h)=>[c[0]+f.d[0]*u,h,c[1]+f.d[1]*u];k.beam(p(1.4,-1.35),p(-.2,-1.3),.5,.45);k.beam(p(-.2,-1.35),p(-.75,-.5),.6,.5);k.beam(p(-.75,-.5),p(-.85,-.1),.3,.3);k.beam(p(-.5,-.7),p(-1.3,-1.4),.2,.2)})}})
  })
  /* The broad steps down to the fountain of Latona. */
  stone(()=>{for(let i=0;i<20;i++)box(AXIS-15,-130-i*.5,AXIS+15,-129,-9,-3.15-i*.155)})
  k.using(story(['Fountain of Latona','Latonabrunnen'],['Latona with her children stands over peasants who turn into frogs, as at Versailles.','Latona mit ihren Kindern steht wie in Versailles über Bauern, die zu Fröschen werden.']),()=>{
    const [x,z]=P(AXIS,-175.5),ring=[[-203.7,-34.8],[-202.9,-29.9],[-203.1,-23.8],[-204,-19.8],[-206.4,-14.3],[-210.3,-9.8],[-212.5,-8.6],[-214.9,-7.9],[-217.8,-8],[-220.7,-9],[-222.6,-10.6],[-224.4,-13.3],[-226,-17],[-227.1,-21.4],[-226.9,-26.4],[-225.8,-32.2],[-223.2,-38.2],[-219.7,-42.3],[-216.2,-44.1],[-212,-44.2],[-208.5,-42.7],[-205.5,-39.4]],y=ground(...P(AXIS,-159))
    stone(()=>{k.band(ring,0,k.lengthOf(ring),-.1,.7,y-1.5,y+.5);[[7.2,.9],[5.4,1.8],[3.7,2.7],[2.2,3.7]].forEach(([r,h])=>k.cone(x,z,r,r-.15,y-1.5,y+h,28))},'#d9d3c4');for(const [r,h,n,o] of [[6.4,.9,16,0],[4.6,1.8,12,.3],[3,2.7,8,.1]])for(let i=0;i<n;i++){const a=i/n*6.2832+o,c=[x+Math.sin(a)*r,z+Math.cos(a)*r];loose(GOLD,PLAIN,()=>{k.cone(...c,.34,.28,y+h,y+h+.28,7);k.cone(...c,.28,.1,y+h+.28,y+h+.5,7)})}
    figure(x,y+3.7,z,2.4,{arm:true,turn:270});for(const s of [-1,1])figure(x+s*.3,y+3.7,z+s*.9,1.35,{turn:270+s*50});loose('#e8eef0',WATER,()=>{for(let i=0;i<10;i++){const a=(i+.5)/10*6.2832,c=r=>[x+Math.sin(a)*r,z+Math.cos(a)*r];const [p,q,w]=[c(8.5),c(6.4),c(4.2)];k.beam([p[0],y+.6,p[1]],[q[0],y+4,q[1]],.09);k.beam([q[0],y+4,q[1]],[w[0],y+4.4,w[1]],.09)}})
  })
  // Clipped hedges along the steps and yews along the way to the canal.
  const hedge=(a,b,h,w=1.6)=>{const f=face(a,b),n=Math.ceil(f.long/8);loose(HEDGE,LEAVES,()=>{for(let i=0;i<n;i++){const g=f.part(i*f.long/n,(i+1)*f.long/n),y=ground(...g.at(g.long/2));k.solid([g.at(0,w/2),g.at(g.long,w/2),g.at(g.long,-w/2),g.at(0,-w/2)],y-2,y+h)}})}
  for(const s of [-1,1]){hedge(P(AXIS+s*16.5,-126),P(AXIS+s*50,-126),1.5);hedge(P(AXIS+s*16.5,-126),P(AXIS+s*16.5,-141),1.5);for(let i=0;i<11;i++){const [x,z]=P(AXIS+s*15,-192-i*4);if(Math.max(Math.abs(x),Math.abs(z))<246){const y=ground(x,z);loose(HEDGE,LEAVES,()=>{k.cone(x,z,.95,.75,y-.2,y+.9,9);k.cone(x,z,.75,.1,y+.9,y+2.3,9)})}}}
}
export const castle=surveyed({
  id:'herrenchiemsee',name:['Herrenchiemsee New Palace','Neues Schloss Herrenchiemsee'],place:['Germany','Deutschland'],spot:[12.40221,47.86045],zero:534,survey:170,park:80,
  look:{wall:['#e2d7bd',PLASTER],trim:'#efe7d2',windows:{wide:1,high:1.6,every:3.6,story:3.6},parts:[[0,-45,{skip:true}]]},
  level:[[[[31,27.5],[72,27.5],[72,60],[31,62]].map(q=>P(...q)),-.6]],
  more,clear:(x,z)=>{const u=(x-O[0])*D[0]+(z-O[1])*D[1],v=(x-O[0])*D[1]-(z-O[1])*D[0];return u>-9&&u<112&&v>-128&&v<102||Math.abs(u-AXIS)<30&&v<0},
  about:['Plan, heights and ground come from the official 3D survey of today. The palace and its fountains are drawn by hand after photographs, with the windows, pilasters, columns and figures of each axis, to about half a metre. The east ends of the wings and the last part of the north and south fronts are estimated, figures and ornament are simplified. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Schloss und Brunnen sind von Hand nach Fotografien gezeichnet, mit Fenstern, Pilastern, Säulen und Figuren jeder Achse, auf etwa einen halben Meter genau. Die Ostenden der Flügel und das letzte Stück der Nord- und Südfront sind geschätzt, Figuren und Schmuck vereinfacht. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The palace on the island Herreninsel. The side wings of the plan are missing.','Das Schloss auf der Herreninsel. Die Seitenflügel des Plans fehlen.']]],
  home:[[-10,8,0],235,17,240],
  sights:[[['Garden front','Gartenfront'],[-46,8,0],270,8,170],[['Fountains','Brunnen'],[-110,0,0],250,28,230],[['Court','Hof'],[10,8,0],90,30,150],[['From above','Von oben'],[-30,0,0],180,58,360]],
  story:[['Ludwig II bought the island in 1873, when timber dealers wanted to fell its forest. He admired Louis XIV and wanted a temple of kingship, not a home. Georg Dollmann went through thirteen stages of planning before the foundation stone was laid in 1878.','Ludwig II. kaufte die Insel 1873, als Holzhändler ihren Wald schlagen wollten. Er verehrte Ludwig XIV. und wollte einen Tempel des Königtums, keine Wohnung. Georg Dollmann durchlief dreizehn Planungen, ehe 1878 der Bau begann.'],
    ['The state bedroom and the Hall of Mirrors outdo those of Versailles, and next to them a staircase still stands in bare brick. The king spent only days here in 1885. After his death in 1886 the works stopped, and unfinished parts were pulled down later.','Paradeschlafzimmer und Spiegelgalerie übertreffen die von Versailles, gleich daneben steht ein Treppenhaus in rohem Backstein. Der König verbrachte 1885 nur wenige Tage hier. Nach seinem Tod 1886 ruhte der Bau, unfertige Teile wurden später abgetragen.']],
  sources:[['Bavarian Palace Administration: New Palace','https://www.herrenchiemsee.de/deutsch/n_schloss/index.htm']]
})
