import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {ASHLAR,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,TILES,WOOD} from './kit.js'

// The palace is the same on both sides of an axis from the stables to the garden: p runs along the front to the east, q to the stables, both in metres.
// Its plan and heights come from the official survey, the fronts, roofs and figures are drawn by hand after photographs.
const STONE='#b8a68b',TRIM='#998769',PALE='#c4b499',WORN='#8a7d69',ROOF='#6a4b44',NEW='#92604f',LEAD='#4f5054',BAR='#e9e6dc',BLUE='#a3b3c6',[X,Z,A,S]=[1.5,0,.9966,.0823]
const at=(p,q)=>[X+p*A+q*S,Z-p*S+q*A],G=(a,b)=>F(at(...a),at(...b)),back=(x,z)=>[(x-X)*A-(z-Z)*S,(x-X)*S+(z-Z)*A]
/** A wall of the eastern half, or its mirror image in the western one. */
const M=(s,a,b)=>s>0?G(a,b):G([-b[0],b[1]],[-a[0],a[1]])
const TURN=4.72,EAVES=20.9,LOW=14.9
/** The front of the stables: from its middle to the east. */
const CURVE=[[7.1,85.9],[10.7,85.4],[14.4,84.4],[18,82.8],[21,80.8],[23.9,78.4],[26.4,75.7],[29.4,71]]
/** The four beds of the court, one of them: the others are its mirror images. */
const BED=[[1.5,7.3],[1.5,13.4],[17.6,13.4],[17.9,12.2],[20.3,12],[20.6,10.8],[22.6,10.6],[22.9,9.2],[24.3,9],[24.6,7.4],[25.4,7.2],[25.4,1.5],[11.4,1.5],[10.6,3.4],[8.6,5.2],[5.4,6.6]],MID=[.2,51.6]
const beds=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>{const r=BED.map(([p,q])=>[MID[0]+p*a,MID[1]+q*b]);return a*b>0?r:r.reverse()})
const oval=(a,b,n=20)=>Array.from({length:n},(_,i)=>[MID[0]+Math.cos(i/n*6.2832)*a,MID[1]-Math.sin(i/n*6.2832)*b])

function more(k,ground,_,data){
  const m=carpenter(k,{stone:PALE,trim:TRIM,roof:ROOF,dark:'#33302c',bar:BAR}),{block,loose,lights,arch,ledge,pillar,figure,finial,vase,hood}=m
  const p3=(p,q,y)=>{const [x,z]=at(p,q);return [x,y,z]},item=(name,text,draw)=>k.using({item:{name,text}},draw),tile=(ink,pts)=>k.using({ink,kind:TILES},()=>k.polygon(pts))
  const wall=(f,ring,list,ink=STONE)=>k.using({ink,kind:ASHLAR},()=>front(k,f,ring,list)),box=(f,y0,y1,list)=>wall(f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list)
  const cone=([x,z],...q)=>k.cone(x,z,...q)
  const court=[[-55.9,24],[-43,24],[-43,-.5],[43,-.5],[43,24],[43,38],[57,38],[57,66],[42.5,66],[42.5,71],[29.5,71],[24,78.4],[14.4,84.6],[0,86],[-14.4,84.6],[-24,78.4],[-29.5,71],[-42.5,71],[-42.5,66],[-57,66],[-57,38.7],[-43,38]]
  pave(data,court.map(q=>at(...q)))
  /** A window with a frame of darker stone. top: gable, bow or none. */
  function win(f,u,y,w,h,top,o={}){
    const a=w/2+.3,b=y+h+.24
    if(top)loose(TRIM,PLAIN,()=>{
      for(const e of [-1,1])block(f,u+e*(a+.02)-.14,u+e*(a+.02)+.14,b-.3,b+.24,.24)
      block(f,u-a-.1,u+a+.1,b+.22,b+.36,.34)
      if(top==='gable')for(const e of [-1,1])k.beam(spot(f,u+e*(a+.22),.18,b+.4),spot(f,u,.18,b+.88),.36,.14)
      else{const g=Array.from({length:6},(_,i)=>{const c=i/5*2-1;return [u+c*(a+.18),b+.38+.46*(1-c*c)]});g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.18,g[i][1]),spot(f,c,.18,d),.36,.14))}
      k.polygon([spot(f,u-a,.05,b+.36),spot(f,u+a,.05,b+.36),spot(f,u,.05,b+.84)])
    })
    return lights(f,u,y,{n:1,w,h,kind:'rect',deep:.24,over:false,ink:TRIM,frame:[TRIM,.24],bars:[2,h>2?4:3,BAR],...o})
  }
  const eye=(f,u,y,a,b)=>{loose('#39414a',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i*.4488)*a,.03,y+Math.sin(i*.4488)*b))));loose(TRIM,PLAIN,()=>{for(let i=0;i<14;i++){const g=j=>spot(f,u+Math.cos(j*.4488)*(a+.13),.05,y+Math.sin(j*.4488)*(b+.13));k.beam(g(i),g(i+1),.17,.26)}});loose(BAR,PLAIN,()=>{block(f,u-.035,u+.035,y-b,y+b,.06,0);for(const d of [-.33,.33])block(f,u-a*.92,u+a*.92,y+d*b-.03,y+d*b+.03,.06,0)})}
  /** A flat pillar with a capital of leaves. */
  const strip=(f,u,y0,y1,w=1,o=.2,ink=STONE)=>{const h=w*.95;k.using({ink,kind:ASHLAR},()=>block(f,u-w/2,u+w/2,y0,y1-h,o));loose(TRIM,PLAIN,()=>{block(f,u-w*.6,u+w*.6,y0,y0+.4,o+.1);block(f,u-w*.52,u+w*.52,y1-h,y1-h*.6,o+.16,-.05,o+.04);block(f,u-w*.6,u+w*.6,y1-h*.6,y1-.18,o+.28,-.05,o+.08);block(f,u-w*.72,u+w*.72,y1-.18,y1,o+.32);for(const e of [-.42,0,.42])block(f,u+e*w-.1,u+e*w+.1,y1-h*.8,y1-h*.3,o+.32,o,o+.12)})}
  const cornices=(f,list,a=0,b=f.long)=>loose(TRIM,PLAIN,()=>{for(const [y,big] of list){ledge(f,a,b,y,big?.22:.26,big?.3:.18);if(big){ledge(f,a,b,y+.22,.24,.55);block(f,a,b,y-.6,y-.48,.09)}}})
  const plinth=(f,a=0,b=f.long,y=.35)=>k.using({ink:WORN,kind:ASHLAR},()=>{block(f,a,b,-2.6,y,.16);block(f,a,b,y,y+.12,.1,-.1,.16)})
  const pipe=(f,u,y0,y1)=>loose('#4e4a42',IRON,()=>{block(f,u-.07,u+.07,y0,y1,.2,.05);block(f,u-.17,u+.17,y1-.1,y1+.3,.3,.02)})
  const chimney=(p,q,y,h)=>{const g=frame(...at(p,q),TURN);loose('#dcd8cd',PLASTER,()=>k.box(g,.95,1.25,y-1.4,y+h));loose('#dcd8cd',PLAIN,()=>k.box(g,1.12,1.42,y+h-.35,y+h-.22));loose('#6f665f',PLAIN,()=>k.box(g,1.22,1.52,y+h,y+h+.1))}
  /** A dormer of stone in the steep part of a roof: o its front, y its foot, s how far the roof goes back in a metre of height. */
  function dormer(f,u,o,y,s,top){
    const w=1.75,h=1.95,b=o-h*s-.5
    loose(LEAD,SLATE,()=>{block(f,u-w/2,u+w/2,y-.5,y+h,o-.02,b);k.quad(spot(f,u-w/2-.7,o-.1,y-.35),spot(f,u-w/2,o+.02,y-.35),spot(f,u-w/2,o-h*s+.1,y+h),spot(f,u-w/2-.3,o-h*s+.05,y+h));k.quad(spot(f,u+w/2,o+.02,y-.35),spot(f,u+w/2+.7,o-.1,y-.35),spot(f,u+w/2+.3,o-h*s+.05,y+h),spot(f,u+w/2,o-h*s+.1,y+h));for(const e of [-1,1]){const r=[spot(f,u+e*(w/2+.2),o+.2,y+h+.05),spot(f,u,o+.2,y+h+.6),spot(f,u,b-.3,y+h+.6),spot(f,u+e*(w/2+.2),b,y+h+.05)];k.quad(...e>0?r:r.reverse())}})
    loose(TRIM,PLAIN,()=>{block(f,u-w/2,u-.5,y,y+h,o+.08,o-.1);block(f,u+.5,u+w/2,y,y+h,o+.08,o-.1);block(f,u-w/2-.1,u+w/2+.1,y-.18,y+.12,o+.2,o-.1);block(f,u-w/2-.2,u+w/2+.2,y+h-.24,y+h,o+.24,o-.1);k.polygon([spot(f,u-w/2-.1,o+.1,y+h),spot(f,u+w/2+.1,o+.1,y+h),spot(f,u,o+.1,y+h+.56)])
      const g=top==='bow'?[-1,-.5,0,.5,1].map(c=>[u+c*(w/2+.15),y+h+.05+.5*(1-c*c)]):[-1,0,1].map(c=>[u+c*(w/2+.2),y+h+.05+.6*(1-Math.abs(c))]);g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],o+.14,g[i][1]),spot(f,c,o+.14,d),.3,.14))})
    loose('#39414a',GLASS,()=>k.quad(spot(f,u-.5,o+.02,y+.1),spot(f,u+.5,o+.02,y+.1),spot(f,u+.5,o+.02,y+h-.24),spot(f,u-.5,o+.02,y+h-.24)));loose(BAR,PLAIN,()=>{block(f,u-.05,u+.05,y+.1,y+h-.24,o+.05,o);block(f,u-.5,u+.5,y+h*.55,y+h*.55+.07,o+.05,o);for(const e of [-.47,.47])block(f,u+e-.04,u+e+.04,y+.1,y+h-.24,o+.05,o)})
  }
  /** A round light in the upper part of a roof. */
  const bull=(f,u,o,y)=>{loose(LEAD,SLATE,()=>{block(f,u-.62,u+.62,y-.4,y+.35,o,o-1.6);for(const e of [-1,1]){const r=[spot(f,u+e*.95,o+.05,y+.2),spot(f,u,o+.05,y+.75),spot(f,u,o-2.2,y+.75),spot(f,u+e*.95,o-1.5,y+.2)];k.quad(...e>0?r:r.reverse())}});loose(TRIM,PLAIN,()=>{k.polygon([spot(f,u-.85,o+.02,y-.35),spot(f,u+.85,o+.02,y-.35),spot(f,u+.6,o+.02,y+.4),spot(f,u,o+.02,y+.66),spot(f,u-.6,o+.02,y+.4)]);block(f,u-.9,u+.9,y-.5,y-.35,o+.14,o-.1);for(let i=0;i<10;i++){const g=j=>spot(f,u+Math.cos(j*.6283)*.38,o+.06,y+Math.sin(j*.6283)*.36);k.beam(g(i),g(i+1),.12,.1)}});loose('#39414a',GLASS,()=>k.polygon(Array.from({length:10},(_,i)=>spot(f,u+Math.cos(i*.6283)*.33,o+.04,y+Math.sin(i*.6283)*.31))))}
  /** A roof with a steep lower and a flat upper part over a wing. */
  const mansard=(f,a,b,deep,ridge,ink)=>{const list=[[.5,LOW],[-.15,LOW+.65],[-1.45,19.5],[-1.3,19.58],[-deep,ridge]];for(let i=1;i<list.length;i++){const [o,y]=list[i-1],[p,z]=list[i];tile(ink,[spot(f,a,o,y),spot(f,b,o,y),spot(f,b,p,z),spot(f,a,p,z)])}loose(LEAD,PLAIN,()=>k.beam(spot(f,a,-1.28,19.52),spot(f,b,-1.28,19.52),.16,.14))}
  const people=(f,u,o,y,h,n=2,ink=WORN)=>{const g=f.at(u,o);loose(ink,ASHLAR,()=>cone(g,h*.42,h*.2,y,y+h*.42,8));for(let i=0;i<n;i++)figure(...spot(f,u+(i-(n-1)/2)*h*.42,o+.12*(i%2),y+h*(i%2?.1:.2)),h*(i%2?.86:.8),{ink,turn:f.turn+(i%2?25:-20),arm:!i,n:6})}
  /** Somebody who leans on a gable. */
  const leaner=(f,u,o,y,h,e,ink=WORN)=>{loose(ink,PLAIN,()=>{k.beam(spot(f,u-e*h*.55,o,y+h*.12),spot(f,u,o,y+h*.3),h*.24,h*.24);k.beam(spot(f,u,o,y+h*.25),spot(f,u+e*h*.12,o,y+h*.72),h*.3,h*.26);cone(f.at(u+e*h*.14,o),h*.1,h*.07,y+h*.74,y+h*.96,7);k.beam(spot(f,u+e*h*.12,o,y+h*.66),spot(f,u-e*h*.22,o,y+h*.86),h*.1,h*.1)})}
  const lion=(f,u,o,y,h,e,ink=PALE)=>loose(ink,PLAIN,()=>{k.beam(spot(f,u+e*h*.42,o,y+h*.2),spot(f,u-e*h*.05,o,y+h*.72),h*.32,h*.3);cone(f.at(u-e*h*.14,o),h*.23,h*.12,y+h*.66,y+h*1.02,8);for(const [a,b,c,d] of [[.05,.6,-.36,.62],[.05,.5,-.3,.36],[.4,.2,.18,0],[.45,.22,.5,0]])k.beam(spot(f,u+e*h*a,o,y+h*b),spot(f,u+e*h*c,o,y+h*d),h*.12,h*.12);k.beam(spot(f,u+e*h*.55,o,y+h*.2),spot(f,u+e*h*.72,o,y+h*.6),h*.07,h*.07)})
  const alt=i=>i%2?'gable':'bow'

  item(['Palace','Schloss'],['Three wings with taller corner buildings around an open court, finished in 1718.','Drei Flügel mit höheren Eckbauten um einen offenen Hof, 1718 vollendet.'],()=>{
    for(const s of [1,-1]){
      const flip=(f,u)=>s>0?u:f.long-u
      // The wing beside the middle, eight windows long on both sides.
      for(const [a,b] of [[[12.6,-.8],[43.1,-.8]],[[42.7,-17.7],[12.5,-17.7]]]){
        const f=M(s,a,b),yard=a[1]>-5,L=f.long,us=Array.from({length:8},(_,i)=>2+i*(L-4)/7),e=(L-4)/7
        box(f,-2.6,LOW,us.flatMap((u,i)=>[...win(f,u,1.65,1.4,2.45),...win(f,u,6.65,1.4,2.75,alt(i+(yard?0:1))),...win(f,u,12.05,1.4,1.55)]));plinth(f);cornices(f,[[5.75],[10.95],[14.35,1]])
        for(const i of [1,2,4,5]){k.using({ink:STONE,kind:ASHLAR},()=>block(f,us[i]+e/2-.5,us[i]+e/2+.5,-1,5.75,.2));strip(f,us[i]+e/2,6,14.35)}pipe(f,s>0===yard?.35:L-.35,-.4,14.2)
        mansard(f,s>0===yard?0:-.9,s>0===yard?L+.9:L,8.45,23.7,s<0&&!yard?NEW:ROOF);[us[1],(us[3]+us[4])/2,us[6]].forEach((u,i)=>{dormer(f,u,-.25,15.75,.3,alt(i));bull(f,u,-2.4,20.35)})
      }
      for(const [i,p] of [14.4,20.2,28,35.4,41].entries())chimney(s*p,-9.25+(i%2?1.1:-.4),23.5,1.7)
      // The side wing: arches to the court, seven windows outside.
      {
        const f=M(s,[43.1,-.8],[43.1,23.1]),L=f.long,e=(L-1.6)/7,us=Array.from({length:7},(_,i)=>.8+e*(i+.5)),list=us.flatMap((u,i)=>[...win(f,u,6.65,1.4,2.75,alt(i)),...win(f,u,12.05,1.4,1.55),[f.at(u),i===3?.35:1.25,'round',2.35,i===3?4.75:3.85,2.9,'stone']])
        box(f,-2.6,LOW,list);cornices(f,[[5.75],[10.95],[14.35,1]]);for(const [a,b] of [[0,us[3]-1.2],[us[3]+1.2,L]])plinth(f,a,b)
        loose(TRIM,PLAIN,()=>{for(const [i,u] of us.entries()){arch(f,u,3.4,3.92,1.18,.28,.09,10);block(f,u-.2,u+.2,5,5.6,.2);block(f,u-e/2-.42,u-e/2+.42,3.2,3.45,.1);if(i!==3)block(f,u-1.18,u+1.18,1.1,1.28,.12,-.5)}block(f,L-1.22,L-.4,3.2,3.45,.1)})
        for(const [i,u] of us.entries()){loose(TRIM,PLAIN,()=>block(f,u-.72,u+.72,i%2?.5:1.7,4.3,-2.8,-2.9));loose(i%2?'#5b4636':'#39414a',i%2?WOOD:GLASS,()=>block(f,u-.52,u+.52,i%2?.5:1.9,4.1,-2.76,-2.85))}
        loose(WORN,ASHLAR,()=>{for(let i=0;i<5;i++)block(f,us[3]-1.7-i*.32,us[3]+1.7+i*.32,-1.6,.32-i*.24,.35+i*.36)});for(const i of [2,4]){const [x,z]=f.at(us[i],2.6);palm(x,z)}
        pipe(f,s>0?.3:L-.3,-.4,14.2);mansard(f,s>0?-3.5:0,s>0?L:L+3.5,6.75,23.7,s<0?'#74524a':ROOF)
        const g=M(s,[56.1,23.1],[56.1,-4.3]),l=g.long,vs=Array.from({length:7},(_,i)=>2+i*(l-4)/6),d=(l-4)/6;box(g,-2.6,LOW,vs.flatMap((u,i)=>[...win(g,u,1.65,1.4,2.45),...win(g,u,6.65,1.4,2.75,alt(i)),...win(g,u,12.05,1.4,1.55)]));plinth(g);cornices(g,[[5.75],[10.95],[14.35,1]]);for(const i of [1,2,3,4])strip(g,vs[i]+d/2,6,14.35);mansard(g,0,l,6.25,23.7,ROOF)
        ;[us[1],us[3],us[5]].forEach((u,i)=>{dormer(f,u,-.25,15.75,.3,alt(i));bull(f,u,-2.4,20.35)});[vs[1],vs[3],vs[5]].forEach((u,i)=>{dormer(g,u,-.25,15.75,.3,alt(i));bull(g,u,-2.4,20.35)});for(const [i,q] of [-1.5,4.6,10.4,16,21.4].entries())chimney(s*(49.8+(i%2?.9:-.5)),q,23.5,1.7)
      }
      // Corner buildings, a storey higher.
      const high=(f,us,from,to=EAVES)=>{const L=f.long;box(f,from,to,us.flatMap((u,i)=>[...win(f,u,1.65,1.4,2.45),...win(f,u,6.65,1.4,2.75,alt(i)),...win(f,u,12.1,1.4,2.7,alt(i+1)),...win(f,u,17.35,1.4,1.55)]));cornices(f,us.length?[[5.75],[10.95],[16.35],[20.35,1]]:[[20.35,1]]);if(us.length)plinth(f)},corner=(f,...us)=>{for(const u of us){k.using({ink:STONE,kind:ASHLAR},()=>block(f,u-.55,u+.55,-1,5.75,.22));loose(WORN,PLAIN,()=>{for(let y=.9;y<5.6;y+=.8)block(f,u-.56,u+.56,y,y+.06,.235)});strip(f,u,6,20.35,1.1,.22)}}
      const bays=(f,n,e=2.9)=>Array.from({length:n},(_,i)=>e+i*(f.long-2*e)/Math.max(1,n-1))
      const top=(ring,ridge,ink)=>{const r=ring.map(([p,q])=>at(s*p,q));if(s<0)r.reverse();k.using({ink,kind:TILES},()=>{});hood(r,[[-.55,EAVES],[.1,EAVES+.7],[1.45,24.7],[1.25,24.78]],{ink,kind:TILES,seams:0,cap:false})
        const [w,e,n,t]=[Math.min(...ring.map(v=>v[0]))+1.25,Math.max(...ring.map(v=>v[0]))-1.25,Math.min(...ring.map(v=>v[1]))+1.25,Math.max(...ring.map(v=>v[1]))-1.25],P=(p,q,y=24.78)=>p3(s*p,q,y),face=pts=>tile(ink,s>0?pts:pts.reverse()),[a,b]=ridge,c=(w+e)/2,y=29.1
        face([P(w,t),P(e,t),P(c,b,y)]);face([P(e,n),P(w,n),P(c,a,y)]);face(a===b?[P(e,t),P(e,n),P(c,a,y)]:[P(e,t),P(e,n),P(c,a,y),P(c,b,y)]);face(a===b?[P(w,n),P(w,t),P(c,a,y)]:[P(w,n),P(w,t),P(c,b,y),P(c,a,y)]);const o=at(s*c,b);finial(o[0],y,o[1],1.7);loose(LEAD,PLAIN,()=>{const v=[P(w,t),P(e,t),P(e,n),P(w,n)];v.forEach((g,i)=>k.beam(g,v[(i+1)%4],.16,.14))})}
      const N=[[42.7,-4.3],[57.1,-4.3],[57.1,-23.4],[42.7,-23.4]],T=[[42.2,38.5],[57.2,38.5],[57.2,23.1],[42.2,23.1]]
      {const f=M(s,N[2],N[3]),g=M(s,N[1],N[2]);high(f,bays(f,3),-2.6);corner(f,.75,f.long-.75);dormer(f,f.long/2,-.3,21.8,.35,'gable');high(g,bays(g,4,2.6),-2.6);corner(g,.75,g.long-.75);strip(g,g.long/2,6,20.35,1.1,.22);dormer(g,g.long/2,-.3,21.8,.35,'bow');const h=M(s,N[3],[42.7,-17.7]);high(h,[h.long/2+.3*s],-2.6);corner(h,s>0?.75:h.long-.75);dormer(M(s,N[3],N[0]),9.5,-.3,21.8,.35,'gable');for(const [a,b] of [[[42.7,-17.7],N[0]],[N[0],N[1]]])high(M(s,a,b),[],12);top(N,[-15.9,-11.2],s<0?NEW:ROOF);chimney(s*50,-16.4,28.6,1.7);chimney(s*50,-10.4,28.6,1.7)}
      {const f=M(s,T[0],T[1]),g=M(s,T[1],T[2]),h=M(s,T[3],T[0]);for(const [v,i] of [[f,0],[g,1],[h,2]]){high(v,bays(v,3),-2.6);corner(v,.75,v.long-.75);dormer(v,v.long/2,-.3,21.8,.35,alt(i))}high(M(s,T[2],T[3]),[],-2.6);top(T,[30.8,30.8],s<0?'#7d564b':ROOF);chimney(s*49.7,31.6,28.4,1.8)}
    }
  })

  item(['Middle building','Mittelbau'],['Behind the front lies a staircase as large as a church. The garden room below is a grotto of shells and stones, above it is the Marble Hall.','Hinter der Front liegt ein Treppenhaus, groß wie eine Kirche. Der Gartensaal unten ist eine Grotte aus Muscheln und Steinen, darüber liegt der Marmorsaal.'],()=>{
    const RING=[[-10.4,11.9],[10.4,11.9],[11.1,11.6],[12.55,9.4],[12.7,8.6],[12.7,-24.1],[12.4,-24.8],[10.9,-26.3],[10.3,-26.5],[-10.3,-26.5],[-10.9,-26.3],[-12.4,-24.8],[-12.7,-24.1],[-12.7,8.6],[-12.55,9.4],[-11.1,11.6]]
    /** Two storeys of tall windows, a grille below. grand: with the busts of the court side. */
    const bay=(f,u,o={})=>{
      const list=[[f.at(u),-.1,'round',o.wide||2.4,4.9,.6,'dark']];loose(TRIM,PLAIN,()=>{arch(f,u,-.1,4.8-(o.wide||2.4)/2,(o.wide||2.4)/2,.2,.08,10);block(f,u-.24,u+.24,4.75,5.5,.18)})
      loose('#6d6759',IRON,()=>{const w=(o.wide||2.4)/2-.1;for(let i=-3;i<=3;i++)block(f,u+i*w/3.4-.03,u+i*w/3.4+.03,0,i%3?4.2:4.6,-.24,-.3);for(let y=.2;y<4;y+=.55)block(f,u-w,u+w,y,y+.06,-.24,-.3);block(f,u-w,u+w,3.5,3.7,-.2,-.3)})
      const tall=(y,w,h,crest)=>{loose(TRIM,PLAIN,()=>{const r=w/2,b=y+h;for(const e of [-1,1]){block(f,u+e*(r+.2)-.16,u+e*(r+.2)+.16,y-.15,b-.1,.14);block(f,u+e*(r+.36)-.2,u+e*(r+.36)+.2,b-.35,b+.12,.3)}const g=Array.from({length:7},(_,i)=>{const c=i/3-1;return [u+c*(r+.55),b+.14+.55*(1-c*c)]});g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.22,g[i][1]),spot(f,c,.22,d),.44,.2));block(f,u-r-.1,u+r+.1,b-.1,b+.3,.1);if(crest)block(f,u-.3,u+.3,b+.1,b+.75,.36);block(f,u-r-.45,u+r+.45,y-.3,y-.1,.2)});return lights(f,u,y,{n:1,w,h,kind:'round',deep:.28,over:false,sill:false,bars:[w>2?4:3,5,BAR]})}
      list.push(...tall(6.75,o.big||1.6,o.big?4.2:3.2,1),...tall(12.35,1.6,3.2,1));loose(TRIM,PLAIN,()=>{block(f,u-.3,u+.3,16.3,16.6,.36);cone(f.at(u,.2),.24,.14,16.6,17,7);cone(f.at(u,.2),.17,.1,17,17.4,7)});return list
    }
    const order=(f,list,us=[],w=1.5,from=0,to=f.long)=>{box(f,-2.6,EAVES,list);plinth(f,from,to,.1);cornices(f,[[5.75],[11.2],[20.25,1]],from,to);loose(TRIM,PLAIN,()=>ledge(f,from,to,18.65,.3,.14));loose('#35312c',PLAIN,()=>{for(const u of list.vents||[])block(f,u-.5,u+.5,19.3,19.75,.03)});for(const u of us){k.using({ink:STONE,kind:ASHLAR},()=>{block(f,u-w*.55,u+w*.55,-1,5.75,.3);block(f,u-w*.55,u+w*.55,6,7.2,.34)});strip(f,u,7.2,18.65,w,.24)}}
    const f=G([-10.4,11.9],[10.4,11.9]),c=f.long/2,L=[...bay(f,c-7),...bay(f,c,{big:2.2}),...bay(f,c+7)];L.vents=[c-7,c,c+7];order(f,L,[1.05,f.long-1.05],1.9)
    // The columns before the middle, on high blocks.
    k.using({ink:STONE,kind:ASHLAR},()=>{for(const s of [-1,1]){block(f,c+s*3.42-1.85,c+s*3.42+1.85,-1.2,5.75,1.25);block(f,c+s*3.42-1.75,c+s*3.42+1.75,6,7.3,1.2);block(f,c+s*3.42-1.6,c+s*3.42+1.6,18.65,20.25,1.15)}});loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const a=c+s*3.42-1.95,b=c+s*3.42+1.95;block(f,a,b,5.75,6.02,1.45);block(f,a,b,7.25,7.45,1.35);block(f,a,b,20.25,20.5,1.5);block(f,a,b,20.5,20.75,1.75);block(f,a,b,18.65,18.9,1.3)}})
    for(const s of [-1,1])for(const u of [2.45,4.38]){const o=c+s*u,[x,z]=f.at(o,.62);k.using({ink:PALE,kind:ASHLAR},()=>k.cone(x,z,.56,.48,7.8,17.4,18));loose(TRIM,PLAIN,()=>{k.cone(x,z,.74,.6,7.4,7.85,16);k.cone(x,z,.5,.62,17.35,17.9,12);k.cone(x,z,.6,.78,17.85,18.4,12);k.box(f.frame(o,.62),1.6,1.35,18.4,18.65);for(let i=0;i<8;i++){const a=i*.785;k.cone(x+Math.sin(a)*.6,z+Math.cos(a)*.6,.1,.16,17.6,18.2,5)}})}
    // The arms over the great window.
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(spot(f,c+s*1.5,.3,9.6),spot(f,c+s*1.75,.4,11.5),.4,.34);k.beam(spot(f,c+s*1.75,.4,11.5),spot(f,c+s*.7,.5,12.05),.45,.36);cone(f.at(c+s*1.7,.45),.28,.34,11.6,12.1,8);cone(f.at(c+s*1.7,.45),.2,.1,12.1,12.5,7)}cone(f.at(c,.45),.5,.65,11.3,11.9,9);cone(f.at(c,.45),.55,.3,11.9,12.4,9)})
    for(const s of [-1,1]){k.using({ink:WORN,kind:ASHLAR},()=>block(f,c+s*3.42-1.65,c+s*3.42+1.65,-1.5,1.05,2.7,1.2));loose(TRIM,PLAIN,()=>block(f,c+s*3.42-1.78,c+s*3.42+1.78,1.05,1.25,2.85,1.2));people(f,c+s*3.42,2,1.25,2.9)}
    loose(WORN,ASHLAR,()=>{for(let i=0;i<5;i++)block(f,c-1.55-i*.02,c+1.55+i*.02,-1.8,-.14-i*.2,.4+i*.42)})
    // The gable with the arms of Schönborn between two lions.
    k.using({ink:STONE,kind:ASHLAR},()=>{k.plate(f.frame(c,.05),[[-10.9,20.9],[10.9,20.9],[0,25.5]],[],1);k.plate(f.frame(c,.6),[[-5.3,20.9],[5.3,20.9],[5.3,23.2],[0,25.4],[-5.3,23.2]],[],1)})
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(spot(f,c+s*11.4,.5,20.95),spot(f,c+s*5.4,.5,23.45),1.15,.42);k.beam(spot(f,c+s*5.4,1,23.45),spot(f,c,1,25.75),1.35,.45);k.beam(spot(f,c+s*11.4,.62,20.78),spot(f,c+s*5.4,.62,23.28),1.5,.14);k.beam(spot(f,c+s*5.4,1.14,23.28),spot(f,c,1.14,25.58),1.7,.14);block(f,c+s*5.4-.3,c+s*5.4+.3,20.9,23.2,1.25);for(let i=0;i<3;i++)k.beam(spot(f,c+s*(9.4-i*1.3),.6,21.2),spot(f,c+s*(8.3-i*1.1),.6,21.5+i*.34),.16,.12)}block(f,c-5.6,c+5.6,20.7,20.95,1.85)})
    loose(PALE,PLAIN,()=>{const o=1.25;k.polygon(Array.from({length:12},(_,i)=>spot(f,c+Math.cos(i*.5236)*1.15,o+.1,22.3+Math.sin(i*.5236)*1.3)));for(let i=0;i<12;i++){const g=j=>spot(f,c+Math.cos(j*.5236)*1.25,o,22.3+Math.sin(j*.5236)*1.4);k.beam(g(i),g(i+1),.34,.4)}cone(f.at(c,o+.1),.75,.95,23.6,24.1,9);cone(f.at(c,o+.1),.9,.25,24.1,24.7,9);for(const s of [-1,1])for(let i=0;i<4;i++)k.beam(spot(f,c+s*.5,o,21.05),spot(f,c+s*(2+i*.75),o,21.1+i*.25),.2,.24)});loose('#8d7a55',PLAIN,()=>{block(f,c-.55,c+.55,21.8,22.9,1.42,1.3);block(f,c-.05,c+.05,21.6,23.1,1.46,1.3);block(f,c-.75,c+.75,22.3,22.4,1.46,1.3)})
    for(const s of [-1,1])lion(f,c+s*2.9,1.35,21.1,2.3,s)
    // Mercury, the figures beside him, and warriors at both ends.
    loose(TRIM,PLAIN,()=>block(f,c-.6,c+.6,25.6,26.3,1.3,-.2));figure(...spot(f,c,.6,26.25),2.8,{ink:WORN,turn:f.turn,arm:true});loose(WORN,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*.2,.4,28.3),spot(f,c+s*1.05,.2,28.9),.22,.1);k.beam(spot(f,c+.3,.6,27),spot(f,c+.9,.3,26.6),.5,.3)});loose('#c9a24a',PLAIN,()=>{k.beam(spot(f,c-.76,.7,28.8),spot(f,c-.8,.7,30.3),.06);cone(f.at(c-.8,.7),.16,.05,29.8,30.2,6)})
    for(const s of [-1,1]){leaner(f,c+s*4.2,.5,24,2,-s);if(s>0)leaner(f,c+5.4,.5,23.5,1.8,-s);k.using({ink:STONE,kind:ASHLAR},()=>block(f,c+s*9.7-.55,c+s*9.7+.55,20.9,22.3,.5,-.7));figure(...spot(f,c+s*9.7,-.1,22.3),2.9,{ink:WORN,turn:f.turn+s*15,arm:s>0});loose('#c9a24a',PLAIN,()=>k.beam(spot(f,c+s*9.7-.9,.1,22.6),spot(f,c+s*9.7-.95,.1,26),.05))}
    // Rounded corners and sides.
    for(const s of [-1,1]){
      const e=M(s,[11.1,11.6],[12.55,9.4]),list=bay(e,e.long/2,{wide:1.7});list.vents=[e.long/2];order(e,list);for(const [a,b] of [[[10.4,11.9],[11.1,11.6]],[[12.55,9.4],[12.7,8.6]]])order(M(s,a,b),[])
      const g=M(s,[12.7,8.6],[12.7,-.8]),h=g.long,us=[2.9,6.6].map(u=>s>0?u:h-u),q=us.flatMap(u=>bay(g,u,{wide:1.9}));q.vents=us;order(g,q,[.75,4.75,8.7].map(u=>s>0?u:h-u),1.2)
      const n=M(s,[12.7,-17.7],[12.7,-24.1]);order(n,[],[.8,5.6].map(u=>s>0?u:n.long-u),1.2);box(M(s,[12.7,-.8],[12.7,-17.7]),12,EAVES,[]);cornices(M(s,[12.7,-.8],[12.7,-17.7]),[[20.25,1]])
      const v=M(s,[12.4,-24.8],[10.9,-26.3]),w=[M(s,[12.7,-24.1],[12.4,-24.8]),M(s,[10.9,-26.3],[10.3,-26.5])];w.forEach(f=>order(f,[]));order(v,garden(v,v.long/2,1.3));people(v,s>0?v.long+.1:-.1,1.1,.6,2.6);loose(WORN,ASHLAR,()=>block(v,(s>0?v.long+.1:-.1)-1,(s>0?v.long+.1:-.1)+1,-2.4,.6,1.9,-.2))
    }
    // The garden front.
    function garden(f,u,w=1.5){
      const list=[[f.at(u),.1,'round',w,3.2,.4,'pane']];loose(TRIM,PLAIN,()=>{arch(f,u,.1,3.3-w/2,w/2,.2,.08,10);block(f,u-.8,u+.8,4,4.9,.08);const b=9.95;for(const e of [-1,1])block(f,u+e*(w/2+.2)-.14,u+e*(w/2+.2)+.14,6.4,b,.12);block(f,u-w/2-.5,u+w/2+.5,6.2,6.4,.18);const g=[-1,-.5,0,.5,1].map(c=>[u+c*(w/2+.5),b+.15+.5*(1-c*c)]);g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.18,g[i][1]),spot(f,c,.18,d),.4,.2));block(f,u-w/2,u+w/2,b,b+.25,.08)
        k.polygon([[-.7,12.4],[0,12],[.7,12.4],[.95,13.6],[1.05,15],[.8,16.3],[0,17],[-.8,16.3],[-1.05,15],[-.95,13.6]].map(([a,y])=>spot(f,u+a*w/1.5,.06,y)));for(const e of [-1,1])k.beam(spot(f,u+e*w*.6,.15,12.6),spot(f,u+e*w*.25,.15,13.3),.2,.2);block(f,u-.25,u+.25,16.6,17.5,.24)})
      const y=14.9;loose('#39414a',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i*.4488)*w*.4,.09,y+Math.sin(i*.4488)*.95))));loose(PALE,PLAIN,()=>{for(let i=0;i<14;i++){const g=j=>spot(f,u+Math.cos(j*.4488)*(w*.4+.12),.1,y+Math.sin(j*.4488)*1.08);k.beam(g(i),g(i+1),.2,.18)}});loose(BAR,PLAIN,()=>{block(f,u-.03,u+.03,y-.9,y+.9,.11,.08);for(const d of [-.4,0,.4])block(f,u-w*.35,u+w*.35,y+d-.03,y+d+.03,.11,.08)})
      list.push(...lights(f,u,6.4,{n:1,w:w*.95,h:3.55,kind:'rect',deep:.28,over:false,sill:false,bars:[3,5,BAR]}));return list
    }
    const n=G([6.15,-27.3],[-6.15,-27.3]),o=n.long/2;order(n,[-3.9,0,3.9].flatMap(d=>garden(n,o+d)),[.55,o-1.95,o+1.95,n.long-.55],1)
    for(const s of [-1,1]){const g=M(s,[10.3,-26.5],[6.15,-26.5]);order(g,garden(g,s>0?2:g.long-2),[s>0?.45:g.long-.45],.9);order(M(s,[6.15,-26.5],[6.15,-27.3]),[])}
    k.using({ink:STONE,kind:ASHLAR},()=>k.plate(n.frame(o,-.5),[[-6.1,20.9],[6.1,20.9],[0,24]],[],1.2));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(n,o+s*6.7,0,20.95),spot(n,o,0,24.25),1.4,.42)});for(const s of [-1,1])leaner(n,o+s*1.1,.25,21.2,1.7,-s,PALE);loose(PALE,PLAIN,()=>cone(n.at(o,.25),.6,.45,21.2,22.9,9))
    tile(NEW,[spot(n,o-6.4,0,20.95),spot(n,o,0,24.1),spot(n,o,-4,24.1)]);tile(NEW,[spot(n,o,0,24.1),spot(n,o+6.4,0,20.95),spot(n,o,-4,24.1)])
    // Atlas with the sphere of the heavens.
    loose(TRIM,PLAIN,()=>block(n,o-.6,o+.6,24,24.9,.5,-.7));figure(...spot(n,o,-.1,24.9),2.8,{ink:PALE,turn:n.turn,arm:true});for(const s of [-1,1])leaner(n,o+s*3.1,-.1,22.9,1.8,-s,PALE)
    {const [x,z]=n.at(o,-.1),y=29.1,r=1.55,ring=(a,b)=>{let q=null;for(let i=0;i<=20;i++){const t=i*.31416,u=Math.cos(t)*r,v=Math.sin(t)*r,p=[x+u*Math.cos(a)-v*Math.sin(b)*Math.sin(a),y+v*Math.cos(b),z+u*Math.sin(a)+v*Math.sin(b)*Math.cos(a)];if(q)k.beam(q,p,.05);q=p}};loose('#5d5f5c',IRON,()=>{ring(0,0);ring(1.05,0);ring(2.1,0);ring(.4,1.57);ring(.4,1.2);k.beam([x,y-r,z],[x,y+r,z],.05)});loose('#c9a24a',PLAIN,()=>{k.cone(x,z,.08,.28,y-.25,y,9);k.cone(x,z,.28,.08,y,y+.25,9)})}
    for(const s of [-1,1]){figure(...spot(n,o+s*7.6,-1.5,22),2.5,{ink:PALE,turn:n.turn+s*20,arm:s<0});loose(STONE,ASHLAR,()=>block(n,o+s*7.6-.5,o+s*7.6+.5,20.9,22,-1,-2.1))}
    // The great roof.
    hood(RING.map(q=>at(...q)),[[-.65,EAVES+.05],[.15,21.8],[2.4,26.1]],{ink:NEW,kind:TILES,seams:0,cap:false})
    const [w,t,b]=[10.4,9.2,-24.1],P=(p,q,y=26.15)=>p3(p,q,y),R=33.2;tile(NEW,[P(-w,t),P(w,t),P(0,-1.1,R)]);tile(NEW,[P(w,b),P(-w,b),P(0,-13.9,R)]);tile(NEW,[P(w,t),P(w,b),P(0,-13.9,R),P(0,-1.1,R)]);tile(NEW,[P(-w,b),P(-w,t),P(0,-1.1,R),P(0,-13.9,R)]);loose(LEAD,PLAIN,()=>{const v=[P(-w,t,26.1),P(w,t,26.1),P(w,b,26.1),P(-w,b,26.1)];v.forEach((g,i)=>k.beam(g,v[(i+1)%4],.26,.3))})
    for(const q of [-1.1,-13.9]){const [x,z]=at(0,q);loose('#c9a24a',PLAIN,()=>{k.cone(x,z,.2,.4,33.3,33.7,10);k.cone(x,z,.4,.12,33.7,34.15,10)});loose('#5d5f5c',IRON,()=>{k.cone(x,z,.2,.1,33,33.4,8);k.beam([x,34,z],[x,35.4,z],.06);k.beam([x,35.1,z],[x+.8,35.1,z+.1],.04,.35)})}
    // Dormers of stone with round tops, in the steep part of the roof.
    const round=(f,u,o,y)=>{loose(LEAD,SLATE,()=>block(f,u-.85,u+.85,y-.6,y+2.3,o-.02,o-2.4));loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){block(f,u+e*.85-.25,u+e*.85+.25,y-.1,y+2,o+.12,o-.2);k.beam(spot(f,u+e*1.15,o,y-.1),spot(f,u+e*1,o,y+1.1),.34,.3)}block(f,u-1.25,u+1.25,y-.4,y-.1,o+.25,o-.2);const g=[...Array(9)].map((_,i)=>{const a=i*.3927;return [u-Math.cos(a)*.86,y+1.8+Math.sin(a)*.85]});g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],o,g[i][1]),spot(f,c,o,d),.5,.34));cone(f.at(u,o),.3,.42,y+2.75,y+3.1,8);cone(f.at(u,o),.4,.12,y+3.1,y+3.5,8)});loose('#39414a',GLASS,()=>k.polygon([[-.62,0],[.62,0],[.62,1.6],[.42,2.15],[0,2.4],[-.42,2.15],[-.62,1.6]].map(([a,b])=>spot(f,u+a,o+.03,y+b))));loose(BAR,PLAIN,()=>{for(const d of [-.2,.2])block(f,u+d-.03,u+d+.03,y,y+2.2,o+.06,o+.02);for(const d of [.6,1.2,1.8])block(f,u-.6,u+.6,y+d,y+d+.05,o+.06,o+.02)})}
    for(const s of [-1,1]){round(f,c+s*6.9,-.9,22.8);round(n,o+s*5.6,-1.6,22.4);const g=M(s,[12.7,-14],[12.7,-24.1]);round(g,s>0?5.2:g.long-5.2,-.8,22.3)}
  })

  item(['Stables','Marstall'],['A curved front by Maximilian von Welsch facing the palace, with an oval hall for the horses to be shown in.','Eine geschwungene Front von Maximilian von Welsch gegenüber dem Schloss, mit ovalem Saal zum Vorführen der Pferde.'],()=>{
    const attic=(f,a=0,b=f.long)=>{k.using({ink:STONE,kind:ASHLAR},()=>{block(f,a,b,9.35,11.4,.05,-.55)});loose('#8f939a',PLAIN,()=>block(f,a-.06,b+.06,11.4,11.58,.22,-.7));loose(TRIM,PLAIN,()=>{ledge(f,a,b,8.75,.3,.2);ledge(f,a,b,9.05,.3,.5);block(f,a,b,8.3,8.42,.08);for(const u of [a,b])block(f,Math.max(a,u-.45),Math.min(b,u+.45),9.35,11.4,.16,-.6)})}
    const top=(f,u,kind)=>{const [x,y,z]=spot(f,u,-.25,11.55);if(kind==='vase'){loose('#7f868e',PLAIN,()=>{k.cone(x,z,.34,.2,y,y+.3,9);k.cone(x,z,.14,.42,y+.3,y+.75,9);k.cone(x,z,.42,.14,y+.75,y+1,9);k.cone(x,z,.12,.3,y+1,y+1.25,9);k.cone(x,z,.3,.05,y+1.25,y+1.75,9)})}else if(kind==='arms')loose(WORN,PLAIN,()=>{k.cone(x,z,.5,.4,y,y+.4,8);k.cone(x,z,.42,.5,y+.4,y+1.1,8);k.cone(x,z,.3,.36,y+1.1,y+1.6,8);k.cone(x,z,.36,.1,y+1.6,y+2,8);for(const e of [-1,1])for(const d of [.5,.95])k.beam(spot(f,u,-.25,y+.4),spot(f,u+e*d,-.25,y+1.75-d*.4),.09)});else if(kind==='beast')lion(f,u,-.25,y,1.3,1,WORN);else{loose(WORN,PLAIN,()=>k.box(f.frame(u,-.25),.8,.8,y,y+.45));figure(x,y+.45,z,kind==='tall'?2.7:2.2,{ink:WORN,turn:f.turn,arm:kind==='tall',n:7})}}
    /** One bay: a flat arch with an oval light, below it a window or a door. */
    const bay=(f,u,door)=>{
      eye(f,u,6.35,.5,.68);loose(TRIM,PLAIN,()=>{arch(f,u,6.1,6.1,1.35,.2,.1,12)})
      if(!door)return m.round(f,u,1.1,1.15,2.65,{bars:[2,5],bar:BAR,deep:.28})
      loose(TRIM,PLAIN,()=>{for(const e of [-1,1])block(f,u+e*.85-.14,u+e*.85+.14,-1,2.6,.14);block(f,u-1.05,u+1.05,2.6,3,.18);block(f,u-1.2,u+1.2,3,3.14,.34);k.polygon([spot(f,u-1.15,.14,3.14),spot(f,u+1.15,.14,3.14),spot(f,u,.14,3.8)]);for(const e of [-1,1])k.beam(spot(f,u+e*1.25,.2,3.18),spot(f,u,.2,3.88),.36,.14)});loose(BLUE,WOOD,()=>block(f,u-.72,u+.72,-1,2.6,.05,0));loose('#7f90a5',PLAIN,()=>{block(f,u-.03,u+.03,-1,2.6,.07,.05);for(const y of [.1,1.3])block(f,u-.7,u+.7,y,y+.06,.07,.05)});return []
    }
    const run=(f,us)=>{const list=us.flatMap(([u,d])=>bay(f,u,d)),L=f.long;box(f,-2.6,9.4,list);plinth(f,0,L,.2);const e=[0,...us.slice(1).map(([u],i)=>(u+us[i][0])/2),L];loose(TRIM,PLAIN,()=>{e.forEach((v,i)=>{const a=i?v-(us[i-1][0]+1.35):0,b=i<us.length?us[i][0]-1.35-v:0;block(f,v-a,v+b,5.85,6.1,.13)})});k.using({ink:STONE,kind:ASHLAR},()=>e.forEach((v,i)=>{const a=i?v-(us[i-1][0]+1.35):0,b=i<us.length?us[i][0]-1.35-v:0;block(f,v-a,v+b,.3,5.85,.06)}));attic(f)}
    for(const s of [1,-1]){
      const doors=[1,5],crowns=['vase','vase','arms','vase','vase','arms','vase','tall']
      CURVE.slice(1).forEach((b,i)=>{const f=M(s,b,CURVE[i]);run(f,[[f.long/2,doors.includes(i)]]);top(f,s>0?.3:f.long-.3,crowns[i+1])})
      {const f=M(s,[42.2,71],[29.4,71]),us=[2.2,6.4,10.6].map((u,i)=>[u,(s>0?i:2-i)===1]);run(f,us);top(f,f.long/2-2,'vase');top(f,f.long/2+2.2,'arms')}
      {const g=G(...s>0?[[42.2,65.2],[42.2,71]]:[[-42.2,71],[-42.2,65.2]]);run(g,[[g.long/2]])}
      {const f=G(...s>0?[[57.2,65.2],[42.2,65.2]]:[[-42.2,65.2],[-57.2,65.2]]),L=f.long;run(f,[[2.6],[L/2,true],[L-2.6]]);for(const u of [.3,L-.3])top(f,u,'tall');top(f,L/2-2.4,'vase');top(f,L/2+2.4,'vase')}
      {const f=G(...s>0?[[57.2,79.2],[57.2,65.2]]:[[-57.2,65.2],[-57.2,79.2]]),L=f.long;run(f,[[2.6],[L/2],[L-2.6]]);for(const u of s>0?[.4,L/2]:[L/2,L-.4])top(f,u,'figure');top(f,L*.28,'vase');top(f,L*.74,'vase')
        const g=G(...s>0?[[42.2,79.2],[57.2,79.2]]:[[-57.2,79.2],[-42.2,79.2]]);if(0)box(g,0,1,[])}
    }
    // Small windows at the back.
    const rear='-28.9,88.8 -27.3,90.4 -25.5,91.9 -23.6,93.3 -21.7,94.7 -19.7,95.9 -17.6,97 -15.5,98 -13.3,98.8 -11.1,99.5 -8.9,100.1 -6.6,100.6 -4.3,100.9 -2,101.1 .3,101.2 16.4,100.1 18.7,99.8 20.9,99.3 23.1,98.8 25.3,98.1 27.4,97.3 29.5,96.4 31.5,95.4 33.5,94.3 35.5,93 37.5,91.5 39.3,90 41.1,88.3 42.7,86.6 44.3,84.7'.split(' ').map(v=>v.split(',').map(Number))
    for(const i of [0,2,4,6,8,10,12,15,17,19,21,23,25,27]){const g=F(rear[i],rear[i+1]);m.dress(g,[[-.6,[g.long/2],{n:1,w:.8,h:1.15,kind:'rect',over:false,frame:[TRIM,.14]}]])}
    // The middle: two slanting bays and the entrance between columns, with the clock and the bell above.
    const f=G([2.75,82.7],[-2.75,82.7]),c=f.long/2
    for(const s of [1,-1]){
      const g=M(s,[7.1,85.9],[2.75,82.7]),L=g.long,u=s>0?L-1.95:1.95,e=s>0?.9:L-.9;eye(g,u,6.5,.55,.75);loose(TRIM,PLAIN,()=>{arch(g,u,-1,2.6,.62,.2,.12,10);block(g,u-.4,u+.4,3.3,3.9,.24)});loose(BLUE,WOOD,()=>block(g,u-.62,u+.62,-1,2.2,.05,0));loose('#39414a',GLASS,()=>block(g,u-.55,u+.55,2.25,2.85,.05,0));box(g,-2.6,9.4,[]);plinth(g,0,L,.6);attic(g)
      pillar(g,e,.62,.4,1,7.6,{ink:PALE,step:3});k.using({ink:STONE,kind:ASHLAR},()=>{block(g,e-.75,e+.75,-2,.9,1.25);block(g,e-.7,e+.7,7.6,8.8,1.15)});loose(TRIM,PLAIN,()=>{block(g,e-.85,e+.85,.85,1,1.35);block(g,e-.85,e+.85,8.8,9.35,1.5)});top(g,e,'figure');top(g,e+s*-1.1*1,'beast')
    }
    box(f,-2.6,9.4,[]);plinth(f,0,f.long,.6);eye(f,c,6.6,.66,.78);loose(TRIM,PLAIN,()=>{arch(f,c,-1,2.7,.75,.22,.12,10);block(f,c-.45,c+.45,3.6,4.3,.26)});loose(BAR,WOOD,()=>block(f,c-.75,c+.75,-1,2.3,.05,0));loose('#39414a',GLASS,()=>{for(const e of [-.36,.36])block(f,c+e-.26,c+e+.26,0,2,.07,0);block(f,c-.6,c+.6,2.4,3.1,.05,0)})
    for(const s of [-1,1]){for(const u of [1.75,2.75])pillar(f,c+s*u,.75,.4,1,7.6,{ink:PALE,step:3});k.using({ink:STONE,kind:ASHLAR},()=>{block(f,c+s*2.25-1,c+s*2.25+1,-2,.9,1.4);block(f,c+s*2.25-.95,c+s*2.25+.95,7.6,8.8,1.3);block(f,c+s*2.25-.8,c+s*2.25+.8,-2,.9,2.6,1.3)});loose(TRIM,PLAIN,()=>{block(f,c+s*2.25-1.1,c+s*2.25+1.1,.85,1.02,1.5);block(f,c+s*2.25-.9,c+s*2.25+.9,.85,1.02,2.7,1.4);block(f,c+s*2.25-1.1,c+s*2.25+1.1,8.8,9.3,1.7)});figure(...spot(f,c+s*2.25,2,1),2.7,{ink:WORN,turn:f.turn,arm:s>0})}
    // The curved gable, the clock, the arch of the bell and two men who carry the globe.
    k.using({ink:STONE,kind:ASHLAR},()=>k.plate(f.frame(c,-.05),[[-2.9,9.3],[2.9,9.3],[2.9,11.7],[2.5,12.9],[1.6,13.2],[1.15,14.1],[.95,15.5],[.35,16.1],[-.35,16.1],[-.95,15.5],[-1.15,14.1],[-1.6,13.2],[-2.5,12.9],[-2.9,11.7]],[Array.from({length:14},(_,i)=>[Math.cos(i*.4488)*.55,14.3+Math.sin(i*.4488)*.95])],.9))
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const g=[[3.4,9.4],[2.6,9.9],[2,10.8],[1.2,11.2],[.9,10.6]];g.slice(1).forEach(([a,b],i)=>k.beam(spot(f,c+s*g[i][0],.9,g[i][1]),spot(f,c+s*a,.9,b),1.1,.24));const q=[[2.95,11.8],[2.5,13],[1.6,13.3],[1.2,14.2],[1.02,15.6],[.4,16.2],[0,16.2]];q.slice(1).forEach(([a,b],i)=>k.beam(spot(f,c+s*q[i][0],.1,q[i][1]),spot(f,c+s*a,.1,b),1.3,.18))}});people(f,c,.8,9.4,1.5,2)
    loose('#8a2f27',PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>spot(f,c+Math.cos(i*.3491)*.8,.5,12.1+Math.sin(i*.3491)*.8))));loose('#d0b052',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236;k.beam(spot(f,c+Math.cos(a)*.6,.53,12.1+Math.sin(a)*.6),spot(f,c+Math.cos(a)*.78,.53,12.1+Math.sin(a)*.78),.08,.04)}k.beam(spot(f,c,.55,12.1),spot(f,c+.3,.55,12.5),.06);k.beam(spot(f,c,.55,12.1),spot(f,c-.1,.55,12.7),.05)});loose('#33302c',IRON,()=>{const b=f.at(c,-.05);cone(b,.34,.24,13.6,14.1,9);cone(b,.24,.06,14.1,14.4,9);k.beam(spot(f,c-.55,-.05,14.42),spot(f,c+.55,-.05,14.42),.08);cone(b,.2,.05,14.6,14.95,8)})
    for(const s of [-1,1])leaner(f,c+s*2,0,13,1.7,-s);people(f,c,-.05,16.2,1.9,2);loose('#c9a24a',PLAIN,()=>{k.beam(spot(f,c,-.05,17.9),spot(f,c,-.05,19.6),.05);block(f,c,c+.75,19.1,19.5,-.03,-.07)})
  })

  // The beds of the court with their flowers.
  item(['Flower beds in the court','Beete im Hof'],['Four beds around an oval, with palms in tubs in summer.','Vier Beete um ein Oval, im Sommer mit Palmen in Kübeln.'],()=>{
    for(const ring of [...beds,oval(8,5)]){
      const r=ring.map(q=>at(...q)),y=Math.max(...r.map(q=>ground(...q)))
      k.using({ink:'#6f8f45',kind:LEAVES},()=>k.solid(r,y-.8,y+.08));const n=r.length,turn=i=>{const [a,b,c]=[r[(i+n-1)%n],r[i%n],r[(i+1)%n]];return Math.sign((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))},way=Math.sign(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%n];return s+x*v-u*z},0)),cut=i=>turn(i)*way>0?1:-1
      r.forEach((a,i)=>{const f=F(a,r[(i+1)%n]),L=f.long,e=n===20?0:1,row=(ink,d,q,h,l)=>{const u=cut(i)*d*e,v=L-cut(i+1)*d*e;if(v-u>.05)loose(ink,LEAVES,()=>block(f,u,v,l,h,-d,-q))};row('#4f7034',.3,1.3,y+.24,y-.1);row(i%2?'#c8501f':'#b7432a',.5,1.05,y+.4,y)})
    }
    palm(...at(...MID),1.3)
  })
  for(const [p,q] of [[-13.6,13.4],[13.6,13.4]])palm(...at(p,q))
  // Benches beside the entrance.
  loose('#e8e6df',WOOD,()=>{const f=G([-10.4,12.4],[10.4,12.4]);for(const u of [1.4,4.1,16.8,19.4]){const y=ground(...f.at(u,.8));block(f,u-.95,u+.95,y+.42,y+.5,1.05,.5);block(f,u-.95,u+.95,y+.6,y+.95,.5,.42);for(const e of [-.8,.8])block(f,u+e-.04,u+e+.04,y-.1,y+.6,1,.45)}})
  // The gate to the west: stone posts and an iron fence.
  item(['Gate of the court','Tor zum Ehrenhof'],['The way in from the village.','Der Zugang vom Dorf.'],()=>{
    const f=G([-56.6,38.9],[-56.6,65]),us=[.6,4.6,8.6,12.4,17.2,21.4,25.6];for(const u of us){const [x,z]=f.at(u),y=ground(x,z),g=f.frame(u);k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,1,1,y-1,y+3.1));loose(TRIM,PLAIN,()=>k.box(g,1.3,1.3,y+3.1,y+3.35));vase(x,y+3.35,z,1.2,{ink:WORN})}
    loose('#3a3d3c',IRON,()=>{for(let i=1;i<us.length;i++){if(i===4)continue;const y=ground(...f.at(us[i]));for(let u=us[i-1]+.6;u<us[i]-.5;u+=.24)block(f,u-.02,u+.02,y-.2,y+2.5,.02,-.02);for(const h of [.3,2.2])block(f,us[i-1]+.5,us[i]-.5,y+h,y+h+.06,.04,-.04)}})
  })
  function palm(x,z,h=1){
    const y=ground(x,z);loose('#77604a',WOOD,()=>k.cone(x,z,.45,.55,y-.1,y+.85,10));loose('#6a5a40',WOOD,()=>k.cone(x,z,.16,.13,y+.8,y+1.2+h*.9,7))
    loose('#5f7d3a',LEAVES,()=>{for(let i=0;i<13;i++){const a=i*2.4,r=1.1+(i%3)*.35,t=y+1.2+h*.9,u=(i%4)*.3,p=(d,e,w)=>[x+Math.cos(a)*d-Math.sin(a)*w,t+e,z+Math.sin(a)*d+Math.cos(a)*w];k.quad(p(0,0,-.06),p(0,0,.06),p(r*.6,.6+u,.16),p(r*.6,.6+u,-.16));k.quad(p(r*.6,.6+u,-.16),p(r*.6,.6+u,.16),p(r,.25+u,.03),p(r,.25+u,-.03))}})
  }
}

export const castle=surveyed({
  id:'weissenstein',name:['Weissenstein Palace, Pommersfelden','Schloss Weißenstein, Pommersfelden'],place:['Germany','Deutschland'],spot:[10.82087,49.76309],zero:284,survey:150,
  clear:(x,z)=>{const [p,q]=back(x,z);return Math.abs(p)<58&&q>-28&&q<73},
  look:{wall:['#d6c4a2',PLASTER],trim:'#c4b08e',eaves:(x,y)=>y>8?0:.5,windows:{wide:1.1,high:1.5,every:4.2,story:3.4},dormers:false,parts:[
    [0,0,{skip:true}],
    [0,92,{roof:['#8a5d50',TILES],windows:null,finial:0,chimneys:false,name:['Stables','Marstall'],text:['A curved front by Maximilian von Welsch facing the palace, with an oval hall for the horses to be shown in.','Eine geschwungene Front von Maximilian von Welsch gegenüber dem Schloss, mit ovalem Saal zum Vorführen der Pferde.'],bands:(x,y,z)=>{const [p,q]=back(x,z),a=Math.abs(p);return a>56.8||q<66||a<7.6&&q<86.2||a<43&&q<71.3||a<30&&Math.hypot(p,q-55)<35?[]:null}}]
  ]},more,
  about:['The ground, the ground plan and the heights come from the official 3D survey of today. Fronts, windows, roofs, dormers, figures and the court are drawn by hand after about 30 photographs. The carvings are simplified, small heights are estimated, and the west side repeats the east side. Houses around have windows by rule. The survey does not show the inside.','Gelände, Grundriss und Höhen stammen aus der amtlichen 3D-Vermessung von heute. Fronten, Fenster, Dächer, Gauben, Figuren und der Hof sind von Hand nach etwa 30 Fotografien gezeichnet. Die Bildwerke sind vereinfacht, kleine Höhen geschätzt, und die Westseite wiederholt die Ostseite. Die Häuser ringsum haben Fenster nach Regeln. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['Palace, court and stables of the counts of Schönborn, never damaged in a war.','Schloss, Hof und Marstall der Grafen von Schönborn, in keinem Krieg beschädigt.']]],
  home:[[0,6,24],208,30,205],
  sights:[[['Court of honour','Ehrenhof'],[0,8,20],180,10,130],[['Garden front','Gartenseite'],[0,8,-20],20,14,140],[['Stables','Marstall'],[5,4,80],10,24,130],[['From above','Von oben'],[0,0,35],180,58,300]],
  story:[['Lothar Franz of Schönborn, elector of Mainz and bishop of Bamberg, called himself bitten by the building worm. He had this palace put up from 1711 to 1718 for himself, not for his office.','Lothar Franz von Schönborn, Kurfürst von Mainz und Bischof von Bamberg, nannte sich selbst vom Bauwurm gebissen. Dieses Schloss ließ er von 1711 bis 1718 für sich bauen, nicht für sein Amt.'],
    ['Johann Dientzenhofer drew the plan, Johann Lukas von Hildebrandt sent ideas from Vienna, and the owner himself designed the staircase. Fitting out the rooms took another ten years.','Johann Dientzenhofer zeichnete den Plan, Johann Lukas von Hildebrandt schickte Ideen aus Wien, und der Bauherr selbst mischte beim Treppenhaus mit. Der Ausbau der Räume dauerte noch einmal zehn Jahre.']],
  sources:[['Counts of Schönborn: history of the palace','https://www.schoenborn.de/schloss-weissenstein/geschichte/']]
})
