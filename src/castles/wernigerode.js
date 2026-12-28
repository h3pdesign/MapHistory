import {inValley} from './valley.js'
import town from './towns/wernigerode.js'
import {carpenter,F,spot} from './timber.js'
import {drum} from './facade.js'
import {turned} from './roofs.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,at,DARK,frame,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,within,WOOD} from './kit.js'

// Wernigerode Castle in metres, x to the east, z to the south. The plan is that of the map of today. Heights and windows are read from
// thirteen photographs whose cameras were solved together with that plan. Level 0 is the terrace before the gate tower.
const SLATES='#626772',COPPER='#9bcfbd',TRIM='#b8a585',FRAMES='#a08767',PINK='#c9ae9a',GOLDEN='#bfa68a',BROWN='#ab8d69',GREY='#978b77',OLD='#94866f',TIMBER='#684039',CREAM='#eadfc2',BOARDS='#5b4d42',ROCK='#a3957f',RED='#c1583a',DULL='#6f544b'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t)

// The hill: heights of the ways, terraces and slopes around the castle, [x, z, y]. Walls and floors drawn by hand take its steps.
const HILL=[[-93,-76,-17],[-82,-82,-14.5],[-70,-85,-12],[-50,-89,-8.5],[-38,-93,-6.5],[-26,-96,-4.6],[-11,-97,-3],[5,-98,-1.8],[18,-97,-.9],[28,-90,-.3],[38,-79,0],[45,-68,.2],[45,-58,.4],[40,-49,.6],[33,-35,.4],[21,-24.5,.1],[8,-19,0],[-4,-19.8,0],[-16,-24.5,0],[-27,-33,-.1],
  [70,-60,-3],[68,-90,-6],[50,-106,-7],[30,-112,-8],[4,-112,-9],[-30,-111,-13],[-58,-119,-21],[-80,-105,-21],[-97,-93,-20],[-103,-70,-19.5],[-99,-55,-20.3],[-91,-46,-21.2],[-82.5,-33.5,-22.6],[-78.5,-28.6,-23.3],[-67,-13.7,-25.5],[-54,1,-27.3],[-43,14,-29.2],[-29,33,-32],[-12,54,-36],[-134,-70,-27],[-123,-82,-21],[-121,-62,-21.6],[-106,-36,-22.4],[-108,-16,-30],
  [-62,-68,-9.5],[-78,-60,-10],[-85,-68,-15],[-70,-48,-9.5],[-86,-50,-15],[-48,-76,-7],[-5,-55,3],[-10,-62,4],[12,-60,4],[2,-78,1],[24,-66,3],[26,-48,3],[-24,-68,-1.5],[-38,-58,-1.4],[-20,-45,-1],[4,-34,-1],[-50,-42,-3],[-60,-28,-8],[-57,-15,-9],[-45,-26,-3],[-36,-27,-1.6],
  [-20,-16,-1.6],[-28,-20,-1.6],[-42,-16,-7],[4,-9,-1],[10,6,-5.5],[24,-3,-6],[24,-13,-2.5],[37,-20,-3],[45,-12,-6],[62,-30,-6],[10,18,-13],[38,20,-17],[4,36,-24],
  ...[[-14,-2.8],[-8.6,-5.9],[-2.8,-8.9],[2.6,-12.1],[8,-15.5]].flatMap(([o,y])=>[.1,.4,.7,1].map(t=>[-36+21.4*t-.686*o,-6.6+20.2*t+.727*o,y]))]
function land(x,z,n){
  let s=0,w=0;for(const [a,b,y] of HILL){const q=1/((x-a)**2+(z-b)**2+.3)**2;s+=y*q;w+=q}
  const t=clamp((Math.hypot(x+15,z+45)-75)/70);return s/w*(1-t)+n*t
}
const OUTER=[[-53.4,-50.3,0],[-50.8,-54.4,0],[-45.2,-63.3,.1],[-39.2,-72.7,.9],[-29.6,-83.2,2.8],[-17.5,-88.3,3.9],[1.2,-89.9,5.6],[16.9,-89.4,7],[27.8,-79.9,7.5],[38.5,-69.9,7.5],[39.4,-63.3,7.5],[35.1,-48.3,7.5],[31.4,-43.6,7.5],[16,-31.1,7.5]]
const GLADE=[[-130,-104],[-100,-112],[-60,-98],[-26,-104],[13,-107],[30,-112],[50,-108],[70,-88],[70,-52],[58,-28],[46,-10],[24,10],[10,24],[-12,31],[-34,14],[-48,6],[-66,0],[-88,-20],[-112,-22],[-130,-60]]
const COURT=8,STAND=10.6

function more(k,ground,p){
  const m=carpenter(k,{stone:TRIM,trim:TRIM,roof:SLATES,beam:TIMBER,bar:'#5a4a3e'}),{loose,block,arch,pane,balustrade,truss}=m,S=scrollwork(k,m,ground,{wall:GOLDEN,trim:TRIM,tile:RED,slate:SLATES,roofs:{edge:'#5f5850'}}),{u:use,item,wall,roof,tip,up}=S
  const P=([x,z],y)=>[x,y,z],slate=(...f)=>roof(f,SLATES),bar=(a,b,ink=COPPER,w=.2)=>loose(ink,PLAIN,()=>k.beam(a,b,w,.14)),stone=(ink,kind=RUBBLE)=>({ink,kind})
  const low=f=>Math.min(...[0,.5,1].map(t=>ground(...f.at(f.long*t,.4))))-1.5,floor=(ring,y,ink='#a39c90')=>use({ink,kind:PAVING},()=>k.lid(turned(ring),y))
  /** A window of n lights: c its middle on the face, y its sill. */
  const win=(f,c,y,w,h,n=1,o={})=>pane(f,c,y,w,h,{n,gap:.16,frame:.16,deep:.34,bars:[1,h>1.7?3:2],ink:FRAMES,...o})
  /** n round lights under a flat relieving arch, as the old hall has them. */
  const trio=(f,c,y,h,n=3,w=.72)=>{const a=n*w/2+.35,r=a/.766;loose(BROWN,PLAIN,()=>{arch(f,c,y+h+.28-r*.643,y+h+.28-r*.643,r,.22,.07,8,40,140);block(f,c-a-.05,c+a+.05,y-.22,y-.02,.12)});return m.lights(f,c,y,{n,w,h,gap:.2,over:false,sill:false,ink:TRIM,shaft:TRIM,deep:.36,bars:[1,3,'#5a4a3e']})}
  /** A tall window with stone bars and small lights above a rail. */
  const cross=(f,c,y,w,h,n,o={})=>{const all=n*w+(n-1)*.18;loose(o.ink??FRAMES,PLAIN,()=>block(f,c-all/2,c+all/2,y+h*.62,y+h*.62+.16,-.05,-.3));return win(f,c,y,w,h,n,{gap:.18,frame:.22,...o})}
  const door=(f,c,y,w,h,kind='pointed',ink=TRIM)=>{loose(ink,PLAIN,()=>arch(f,c,y,y+h-w/2,w/2,.3,.1,8));return [[f.at(c),y,kind,w,h,.5,'door']]}
  const string=(f,y,h=.24,o=.14,ink=TRIM,a=0,b=f.long)=>loose(ink,PLAIN,()=>block(f,a-.03,b+.03,y,y+h,o))
  const eave=(f,y,ink='#6b665f')=>loose(ink,PLAIN,()=>{block(f,-.1,f.long+.1,y-.35,y-.05,.24);block(f,-.1,f.long+.1,y-.05,y+.08,.42)})
  /** A stone dormer with a steep gable; [e, t, run]: eaves, ridge and the way between them. */
  const lucarne=(f,c,y,[e,t,run],{w=1.2,h=1.3,ink=TRIM}={})=>{const o=-(y-e)/(t-e)*run+.35,g=f.part(0,f.long,o);m.dormer(...f.at(c,o),f.turn+90,y,{w,h,deep:2.4,ink,kind:PLAIN});loose(ink,PLAIN,()=>{const q=(a,v)=>spot(g,c+a,.05,v);for(const s of [-1,1])k.beam(q(s*(w/2+.2),y+h-.1),q(0,y+h+w*.72),.2,.2);block(g,c-.09,c+.09,y+h+w*.6,y+h+w*.6+.55,.12);block(g,c-w/2-.1,c+w/2+.1,y-.15,y,.14)})}
  /** A small dormer of slate with a copper ridge and a spike. */
  const small=(f,c,y,[e,t,run],w=.62,h=.75,ink='#5a4b40')=>{const o=-(y-e)/(t-e)*run+.3;m.dormer(...f.at(c,o),f.turn+90,y,{w,h,deep:1.8,ink,kind:WOOD});bar(spot(f,c,o+.15,y+h+w*.66),spot(f,c,o-1.6,y+h+w*.66),COPPER,.12);tip(...spot(f,c,o,y+h+w*.6),.9)}
  const stack=(x,z,y0,y1,turn=0,l=1.1,w=.8,ink='#b59a72')=>{use({ink,kind:ASHLAR,loose:'roof'},()=>k.box(frame(x,z,turn),l,w,y0,y1));loose(TRIM,PLAIN,()=>{k.box(frame(x,z,turn),l+.25,w+.25,y1-.45,y1-.28);k.box(frame(x,z,turn),l+.3,w+.3,y1,y1+.16)})}
  /** A round tower with openings [bearing, sill, w, h], rings of stone and a pointed roof. */
  const round=(x,z,r,y0,y1,top,{ink=OLD,kind=RUBBLE,list=[],rings=[],over=.45,n=24,spike=1.8,foot=.12}={})=>{use({ink,kind},()=>k.solid(drum(x,z,r,list.map(q=>[q[0],q[2]+.35]),n).reverse(),y0,y1,{openings:list.map(([b,y,w,h,q='rect'])=>[b,y,q,w,h,.3,'pane']),centre:[x,z],under:false}));loose(TRIM,PLAIN,()=>{for(const y of rings)k.cone(x,z,r+.16,r+.16,y,y+.24,n)});S.cap(x,z,r,y1,top,{n:n>12?16:n,lip:over,knob:0,foot});tip(x,top-.1,z,spike);loose(COPPER,PLAIN,()=>k.cone(x,z,.3,.05,top-.6,top+.2,8))}
  /** A house between a front A and a back B, both from left to right as seen from the front. */
  const row=(A,B,{y1,top,base,ink=CREAM,kind=PLASTER,tile=RED,frame:beam,panes=[],split,hip=[0,0],back=true,under}={})=>{
    const n=A.length-1,R=A.map((a,i)=>mid(a,B[i])),E=[F(B[0],A[0]),F(A[n],B[n])],fs=[...A.slice(1).map((q,i)=>F(A[i],q)),...(back?B.slice(1).map((q,i)=>F(q,B[i])):[])]
    ;[0,1].forEach(i=>{if(hip[i]){const a=R[i?n:0],b=R[i?n-1:1],l=Math.hypot(a[0]-b[0],a[1]-b[1]);R[i?n:0]=mid(a,b,hip[i]/l)}})
    const skin=(f,peak)=>{const y0=base??low(f),s=split??y0;if(s>y0)use({ink:under??ROCK,kind:RUBBLE},()=>front0(f,y0,s,0));use({ink,kind},()=>front0(f,s,y1,peak));if(beam&&s<y1-1){const q=[];for(let y=s;y<y1-1.6;y+=2.8)q.push(y);S.timber(f,.1,f.long-.1,[...q,y1-.1],{ink:beam,every:1.25,wide:.2,out:.05});if(peak)m.truss(f,y1,[[0,y1],[f.long/2,top],[f.long,y1]],[y1,y1+2.4],{ink:beam})}
      const c=Math.max(1,Math.round(f.long/2.5));m.dress(f,panes.map(([y,h=1.25])=>[y,line(f.long/c/2,f.long-f.long/c/2,Math.max(2,c)).slice(0,c),{n:2,w:.45,h,gap:.08,kind:'rect',over:false,sill:false,frame:[beam??'#ece6d8',.08],bars:[1,2,'#efeae0']}]))}
    fs.forEach(f=>skin(f,0));E.forEach((f,i)=>skin(f,hip[i]?0:1))
    const o=(a,i,s)=>{const b=A[Math.min(n,i+1)],c=A[Math.max(0,i-1)],l=Math.hypot(b[0]-c[0],b[1]-c[1]);return [a[0]-(b[1]-c[1])/l*s*.4,a[1]+(b[0]-c[0])/l*s*.4]},fa=A.map((q,i)=>P(o(q,i,1),y1-.2)),fb=B.map((q,i)=>P(o(q,i,-1),y1-.2)),r=R.map(q=>P(q,top))
    const list=[];for(let i=0;i<n;i++)list.push([fa[i],fa[i+1],r[i+1],r[i]],[fb[i],fb[i+1],r[i+1],r[i]]);if(hip[0])list.push([fa[0],fb[0],r[0]]);if(hip[1])list.push([fa[n],fb[n],r[n]]);roof(list,tile);for(let i=0;i<n;i++)bar(P(R[i],top+.03),P(R[i+1],top+.03),tile,.3)
    return {R,front:fs.slice(0,n)}
    function front0(f,a,b,peak){k.polygon([spot(f,0,0,a),spot(f,f.long,0,a),spot(f,f.long,0,b),...(peak?[spot(f,f.long/2,0,top)]:[]),spot(f,0,0,b)])}
  }

  /** The old hall in the north-west with its groups of round-headed windows. */
  function hall(){
    const A=[-17.1,-80.8],B=[-42.1,-62.6],C=[-36.8,-56.4],D=[-14.5,-70.4],E=18.3,T=26.6,r0=[-33.9,-62.8],r1=[-15.4,-76.2],f=F(A,B),g=F(B,C),c=F([-25.4,-62.4],[-16.8,-68.9]),run=[E,T,7.2]
    wall(f,E,[...[3.6,9.9,14.3,18.2,22.1,27].flatMap(q=>[...trio(f,q,14.6,2.5),...trio(f,q,10,2.1)]),...trio(f,3.7,6.2,1.7),...trio(f,22,6,1.8),...trio(f,27,6,1.8),...win(f,19,6.2,.8,1.7,1,{kind:'round'}),...door(f,2.9,ground(...f.at(3,1))>2.9?3.1:3,1.5,2),...door(f,22,.6,1.1,2.1)],stone(PINK))
    wall(g,E,[...trio(g,4.4,14.6,2.5),...trio(g,6.3,9.7,2.4,2),...trio(g,6.3,5.4,1.7)],stone('#d6c3b4'))
    wall(c,E+1.4,[2.2,5.4,8.6].flatMap(q=>[...win(c,q,16,.7,1.9,2),...win(c,q,12.2,.7,1.8,2)]),{...stone(PINK),y0:7});eave(f,E);eave(g,E);eave(c,E+1.4)
    slate([P(A,E),P(B,E),P(r0,T),P(r1,T)],[P(B,E),P(C,E),P(r0,T)],[P(C,E),P([-25.4,-62.4],E+1.4),P(r0,T)],[P([-25.4,-62.4],E+1.4),P(D,E+1.4),P(r1,T),P(r0,T)]);bar(P(r0,T+.05),P(r1,T+.05));bar(P(B,E),P(r0,T));bar(P(C,E),P(r0,T))
    for(const q of [3,10,14,17.6,22.3,26])lucarne(f,q,20.2,run,{w:1,h:1.2});for(const q of [2.5,7.5])small(c,q,21.6,[E+1.4,T,6])
    stack(-24.5,-69.8,24.5,28.6,-35);stack(-20.8,-71.2,24,28.4,-35)
    // Lean-to with a high slate roof, buttresses and the strong pier at the corner.
    const h=f.part(5.7,17,4.2),y0=low(h);use({ink:'#e0d5c9',kind:RUBBLE},()=>k.solid([f.at(5.7),f.at(5.7,4.2),f.at(17,4.2),f.at(17)],y0,4.3));slate([spot(f,5.4,4.5,4.1),spot(f,17.3,4.5,4.1),spot(f,17.3,0,9.8),spot(f,5.4,0,9.8)]);use({ink:'#e0d5c9',kind:RUBBLE,loose:'roof'},()=>{for(const q of [5.7,17])k.polygon([spot(f,q,0,4.2),spot(f,q,4.2,4.2),spot(f,q,0,9.6)])})
    use(stone(PINK),()=>{for(const [q,y] of [[20.4,4],[24.4,4]])m.buttress(f,q,1,low(f),y,{out:.6,low:1.2});m.buttress(f,29.9,2,low(f),12.8,{out:1.9,low:2.4,cap:2.2});m.buttress(g,.9,1.6,low(g),12.8,{out:.9,low:1.3,cap:1.2})})
    // Gothic oriel on the gable side.
    const o=3;loose('#cfb98c',PLAIN,()=>{for(let i=0;i<4;i++)block(g,o-.3-i*.42,o+.3+i*.42,.95+i*.3,1.25+i*.3,.3+i*.28);block(g,o-1.7,o+1.7,2.1,2.35,1.35);block(g,o-1.55,o+1.55,2.35,6.4,1.15);block(g,o-1.75,o+1.75,6.4,6.65,1.45);for(const q of [-1.45,0,1.45])block(g,o+q-.12,o+q+.12,2.4,6.3,1.3);for(const q of [-.72,.72])arch(g,o+q,3,5.3,.42,.13,1.27,8)})
    const q=g.part(o-1.4,o+1.4,1.17);m.dress(q,[[3.2,[.68,2.12],{n:1,w:.7,h:2.5,kind:'pointed',over:false,sill:false,bars:[2,4,'#6b5a4a']}]]);slate([spot(g,o-1.9,1.6,6.6),spot(g,o+1.9,1.6,6.6),spot(g,o,.2,8.7)],[spot(g,o-1.9,0,6.6),spot(g,o-1.9,1.6,6.6),spot(g,o,.2,8.7)],[spot(g,o+1.9,0,6.6),spot(g,o+1.9,1.6,6.6),spot(g,o,.2,8.7)])
  }

  /** The richly carved north front, its round tower and its stepped gables with twin chimneys. */
  function carved(){
    const A=[2.5,-85.9],B=[-14.2,-83.5],E=22.4,T=31.2,r1=[2.9,-79.6],r0=[-15.4,-77],f=F(A,B),e=F([3.6,-73.3],A),w=F([-16.4,-83.2],[-14.2,-70.2]),run=[E,T,6.2],g=f.at(9.6)
    const hood=(c,y,h)=>{for(const q of [-.92,.92])loose(TRIM,PLAIN,()=>arch(f,c+q,y+h-.25,y+h-.2,.8,.17,.16,6));return [...win(f,c-.92,y,.62,h,2,{ink:TRIM}),...win(f,c+.92,y,.62,h,2,{ink:TRIM})]}
    const L=[4.4,12.9]
    wall(f,E,[...L.flatMap(c=>[...hood(c,16.4,3.1),...win(f,c-1.1,11.8,.62,2,2),...win(f,c+1.1,11.8,.62,2,2),...[-1.1,1.1].flatMap(q=>win(f,c+q,7.2,1.25,2,1,{kind:'segment',frame:.3,ink:'#d8cbb0',bars:[2,2]}))]),...win(f,8.7,12.2,.7,1.2,2),...win(f,8.7,7.2,1,1.9,1,{kind:'segment',frame:.25,ink:'#d8cbb0'}),[f.at(8.7),15.1,'pointed',1.5,3.7,.7,'pane']],stone(GREY,ASHLAR))
    wall(e,E,[...win(e,9,16.4,.7,2.8,2),...win(e,9,11.8,.7,2,2)],stone(GREY,ASHLAR));for(const s of [f,e]){for(const y of [10.4,14.9])string(s,y);m.frieze(s,0,s.long,E-.55,{every:.8,drop:.45,out:.12});eave(s,E);string(s,6,.3,.22)}
    S.quoins(f,6,E-1,[0,1],TRIM);loose(TRIM,PLAIN,()=>{for(const q of [2,6.6,10.8,15.3])for(const y of [6.6,11,15.4])block(f,q-.2,q+.2,y,y+(y>15?5.6:3.4),.12)})
    // Balcony on brackets below a canopy with pinnacles and a figure.
    const c=8.7;loose('#b7a27e',PLAIN,()=>{for(const q of [-1.3,0,1.3])for(let i=0;i<4;i++)block(f,c+q-.18,c+q+.18,12.9+i*.35,13.25+i*.35,.4+i*.36);block(f,c-1.9,c+1.9,14.3,14.6,1.75);block(f,c-1.9,c+1.9,14.6,15.5,1.7,1.52);for(const q of [-1.9,1.72])block(f,c+q,c+q+.18,14.6,15.5,1.7);for(const y of [14.8,15.3])block(f,c-1.9,c+1.9,y,y+.1,1.78)
      for(const q of [-1.55,1.55]){const [x,z]=f.at(c+q,.55);k.cone(x,z,.2,.2,15,19,8);k.cone(x,z,.34,.34,19,19.4,6);k.cone(x,z,.27,.02,19.4,22.6,4);k.cone(x,z,.3,.3,16.9,17.1,6);m.figure(x,17.1,z,1.5,{turn:f.turn+90,ink:'#a9936e'})}
      arch(f,c,15.1,18,.78,.34,.55,10);for(const s of [-1,1])k.beam(spot(f,c+s*1.4,.4,19),spot(f,c,.4,22.2),.3,.28);for(let i=1;i<4;i++)for(const s of [-1,1])k.cone(...f.at(c+s*1.4*(1-i/4),.45),.16,.02,19.2+i*.8,19.9+i*.8,4);k.cone(...f.at(c,.4),.24,.03,22,24.3,5)});m.figure(...(([x,z])=>[x,20,z])(f.at(c,.5)),1.6,{turn:f.turn+90,ink:'#a9936e'})
    slate([P(A,E),P(B,E),P(r0,T),P(r1,T)],[P([4,-71.6],20.5),P([-14.4,-70.2],20.5),P(r0,T),P(r1,T)]);bar(P(r0,T+.05),P(r1,T+.05))
    for(const y of [24,27])for(const q of [2.6,6.4,10.4,14.2])small(f,q,y,run,.6,.7);const back=F([-14,-70.6],[4,-72]);for(const [q,y] of [[4,23.5],[9,23.5],[6.5,27]])small(back,q,y,[20.6,T,7])
    // Gables: the western one with twin round chimneys, the eastern one with a carved stack.
    const gab=(s,c,a,b)=>{use({ink:'#a9987c',kind:RUBBLE},()=>m.steps(s,E-1.6,T+.8,{n:8,mid:c,out:.1,thick:.7,ink:TRIM}));use({ink:'#a9987c',kind:RUBBLE},()=>k.solid([s.at(a,.1),s.at(b,.1),s.at(b,-.6),s.at(a,-.6)],16,E-1.5))}
    gab(w,6.4,0,w.long);S.gable(e,[0,20.4],[6.4,T+.4],[e.long,E],[],{ink:'#a3937a',trim:TRIM});for(const q of [5.3,7.5]){const [x,z]=w.at(q,-.25);loose('#a8926f',ASHLAR,()=>{k.cone(x,z,.72,.62,T-1.6,T-.9,12);k.column(x,z,.55,T-.9,T+1.9,{n:14});k.cone(x,z,.6,.8,T+1.7,T+2.1,12);k.cone(x,z,.8,.66,T+2.1,T+2.5,12);for(let i=0;i<8;i++)k.cone(x+Math.cos(i*.785)*.68,z+Math.sin(i*.785)*.68,.12,.1,T+2.3,T+2.75,5)})}
    const [ex,ez]=e.at(6.4,-.3);stack(ex,ez,T-1,T+3,e.turn,1.3,1.1);loose(TRIM,PLAIN,()=>{for(const [a,b] of [[-.5,-.4],[.5,-.4],[.5,.4],[-.5,.4]])k.cone(ex+a,ez+b,.16,.02,T+3.1,T+4,4)})
    round(-15.7,-82.3,2.3,low(f)-2,25.6,34.1,{ink:GREY,kind:ASHLAR,rings:[8.5,14.6,21.4],spike:2.2,over:.35,list:[...[-15,-65,30].flatMap(b=>[[b,16.4,.85,2.4],[b,10,.85,2]]),...[-80,-40,0,40].map(b=>[b,22.6,.7,1.3,'round'])]});loose(TRIM,PLAIN,()=>{k.cone(-15.7,-82.3,2.5,2.75,24.4,24.9,24);k.cone(-15.7,-82.3,2.75,2.75,24.9,25.6,24)})
  }

  /** The gate tower: a tall house of brown stone below a steep roof with corner turrets. */
  function gatehouse(){
    const W=[-37.6,-54.7],O=[-32.5,-48.9],d=mid(W,O),f=F(W,O),n=[-f.n[0],-f.n[1]],b=(q,l)=>[q[0]+n[0]*l,q[1]+n[1]*l],N=b(W,9.6),R=b(O,9.6),E=22.8,T=37.3,ring=[W,O,R,N],fs=S.sides(ring),c=f.long/2,face_=stone(BROWN,ASHLAR)
    wall(f,E,[...cross(f,c,14.6,.78,4.1,3),...cross(f,c,6.4,.78,4.7,3),[f.at(c),.1,'pointed',3,4.7,1.2,'dark']],{...face_,y0:-2});wall(fs[1],E,win(fs[1],6,19,.7,1.8,2),{...face_,y0:-2});wall(fs[2],E,[],{...face_,y0:16});wall(fs[3],E,[],{...face_,y0:-2})
    loose(TRIM,PLAIN,()=>{arch(f,c,-.2,3.3,1.55,.35,.3,12);arch(f,c,-.2,3.3,1.95,.3,.16,12);for(const s of [-1,1]){block(f,c+s*2.7-.3,c+s*2.7+.3,-1,5.2,.45);k.cone(...f.at(c+s*2.7,.25),.32,.03,5.2,7,4)}block(f,c-3,c+3,5.15,5.5,.35);for(let i=0;i<9;i++)block(f,c-2+i*.5-.13,c-2+i*.5+.13,5.55,6.1,.2)
      for(const y of [11.5,19])arch(f,c,y-1.2,y-1.2,1.75,.18,.12,8,35,145);for(const s of fs.slice(0,2)){block(s,-.1,s.long+.1,20.4,20.65,.24);block(s,-.1,s.long+.1,E-.3,E,.42);for(let i=0,j=Math.round(s.long/1.05);i<j;i++){const a=(i+.5)*s.long/j;block(s,a-.45,a+.45,20.8,22.3,.14);k.beam(spot(s,a-.32,.17,20.95),spot(s,a+.32,.17,22.15),.12,.08);k.beam(spot(s,a+.32,.17,20.95),spot(s,a-.32,.17,22.15),.12,.08)}}});S.quoins(f,0,20,[0,1],'#c7ab80')
    loose('#6d4a2c',WOOD,()=>block(f,c-1.45,c+1.45,.1,3.4,-.9,-1.05))
    // Roof: hipped, with a gable of stone towards the old hall.
    const q=([x,z],o)=>{const m0=mid(W,R);return [x+(x-m0[0])/6*o,z+(z-m0[1])/6*o]},e=ring.map(v=>P(q(v,.6),E-.1)),ra=b(f.at(c-1.1),4.4),rb=b(f.at(c+1.1),4.4);slate([e[0],e[1],P(rb,T),P(ra,T)],[e[1],e[2],P(rb,T)],[e[2],e[3],P(ra,T),P(rb,T)],[e[3],e[0],P(ra,T)])
    loose('#55585c',IRON,()=>{for(let i=0;i<=6;i++){const [x,z]=mid(ra,rb,i/6);k.beam([x,T,z],[x,T+.75,z],.06)}k.beam(P(ra,T+.7),P(rb,T+.7),.06);k.beam(P(ra,T+.35),P(rb,T+.35),.05);k.cone(...ra,.07,.03,T,T+4.6,6)})
    for(const v of [0,1,2,3])bar(e[v],P(v%3?rb:ra,T),SLATES,.16);for(const [a,y] of [[2.4,25.2],[5,25.2],[c,28]])small(f,a,y,[E,T,4.9],.75,.8)
    const g=fs[3],gc=4.8;use(face_,()=>k.solid([g.at(gc-2.6,-.1),g.at(gc+2.6,-.1),g.at(gc+2.6,-.8),g.at(gc-2.6,-.8)],E-.2,E+2));S.gable(g.part(gc-2.6,gc+2.6,-.1),[0,E+2],[2.6,30.6],[5.2,E+2],win(g.part(gc-2.6,gc+2.6,-.1),2.6,25,.6,1.8,2),{ink:'#bb9b74'});stack(...g.at(gc,-.7),29.4,33,g.turn,1.2,.9)
    for(const [x,z] of [W,O]){const r=1.05;use({ink:'#8f7657',kind:ASHLAR},()=>{k.cone(x,z,.15,.7,18.6,19.8,8);k.cone(x,z,.7,r+.05,19.8,21,8)});loose('#8f7657',PLAIN,()=>{const o=arc(x,z,r,22.5,382.5,8);for(const [a,s] of o)k.cone(a,s,.15,.13,21,25.3,6);k.solid([...o].reverse(),21,25.2,{openings:[0,45,90,135,180,225,270,315].map(g=>[g,22.6,'pointed',.42,1.7,.3,'dark'])});k.solid(arc(x,z,r+.12,22.5,382.5,8).reverse(),25.1,25.5)});S.cap(x,z,r+.1,25.5,29.2,{knob:0,lip:.22});tip(x,29,z,1.6);loose(COPPER,PLAIN,()=>k.cone(x,z,.24,.05,28.5,29.4,6))}
    // Court side with two slender spires.
    const h=F([-18,-53.9],[-23,-59.7]),ho=h.at;wall(h,20.4,[...cross(h,3.8,14.4,.7,3.3,3),...win(h,1.4,9.6,.7,2.4,1,{kind:'pointed'}),...door(h,4.6,COURT+.1,1.7,3.6)],{...face_,y0:7});eave(h,20.4);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(h,4.6+s*1.3,.15,11.2),spot(h,4.6,.15,13.8),.26,.2);k.cone(...h.at(4.6,.15),.2,.02,13.6,15,4)})
    slate([P(ho(-.3),20.3),P(ho(h.long+.3),20.3),P(N,25.5),P(R,25.5)],[P(ho(h.long+.3),20.3),P(N,25.5),P([-33.9,-62.8],23)],[P([-36.8,-56.4],18.3),P([-33,-52],18.3),P([-27.5,-57],26.6),P([-33.9,-62.8],26.6)])
    for(const u0 of [.1,h.long-.1]){const [x,z]=h.at(u0,.1);use(face_,()=>k.solid(arc(x,z,1,22.5,382.5,8).reverse(),13,22.6));loose(TRIM,PLAIN,()=>{k.cone(x,z,.2,1,11.8,13,8);for(const y of [16,20.4])k.cone(x,z,1.12,1.12,y,y+.22,8)});S.cap(x,z,1,22.6,27.6,{knob:0,lip:.25});tip(x,27.4,z,1.6);loose(COPPER,PLAIN,()=>k.cone(x,z,.26,.05,26.8,27.8,6))}
  }

  /** The new house with its oriel tower and the summer wing that bends around the court. */
  const SOUTH=[[-32.4,-49.1],[-16.7,-33.3],[-10.1,-31.6],[0,-31],[8,-32.8],[15,-36.6],[19.5,-41.6],[21.8,-48.5]],YARD=[[-20,-55.2],[-8.2,-41.6],[3.4,-42.1],[14.1,-50.2]],CREST=[[-25.8,-51.6],[-14.8,-37.9],[-5.5,-36.6],[4,-37.5],[10.4,-40.8],[15.4,-46],[18.6,-51.5]],Y=26.2
  function newHouse(){
    const f=F(SOUTH[0],SOUTH[1]),c=F([-8.2,-41.6],[-18.4,-53.3]),E=17.8,run=[E,Y,7.6],o=10.6
    const pairs=(q,w,n)=>[...win(f,q,13.4,w,2.5,n,{frame:.2}),...win(f,q,8.6,w,2.5,n,{frame:.2})]
    wall(f,E,[...pairs(2.4,.68,2),...pairs(5.2,.68,2),...pairs(15.6,.68,2),...pairs(18.7,.68,4),...[2.4,5.2,16].flatMap(q=>win(f,q,4.5,.75,2.1,2)),...win(f,19.2,4.5,.75,2.1,2),...door(f,1.9,0,1.2,2.2,'segment'),...door(f,7.4,0,1.3,2.4)],stone(GOLDEN));eave(f,E)
    slate([P(SOUTH[0],E),P(SOUTH[1],E),P(CREST[1],Y),P(CREST[0],Y)],[P([-20.4,-55.6],20.3),P(c.at(-.2),20.3),P(CREST[1],Y),P(CREST[0],Y)]);bar(P(CREST[0],Y+.05),P(CREST[1],Y+.05))
    for(const q of [2.6,5.4,16,19])lucarne(f,q,19.6,run,{w:1.1,h:1.3});for(const q of [3.2,8])small(f,q,22.6,run);for(const [x,z] of [[-22.6,-47.6],[-17.6,-41.4]])stack(x,z,24.6,28.6,45)
    // Oriel tower of five sides with a steep roof and open bays.
    const g=[8.7,9.6,11,12.6,14,14.8].map((u0,i)=>f.at(u0,[-.2,1.75,2.75,2.75,1.75,-.2][i])),top=19.2;g.slice(1).forEach((q,i)=>{const s=F(g[i],q),w=i===2?.95:.75;wall(s,top,i%4?[[14,3],[8.9,2.9],[4.6,2.3]].flatMap(([y,h])=>win(s,s.long/2,y,w,h,1,{frame:.18,bars:[1,3]})):[],stone('#d2bb98'));for(const y of [3.9,8,12.8,top-.45])string(s,y,.26,.16)})
    const cx=f.at(11.8,.4),hood=[...g,f.at(14.8,-2),f.at(8.7,-2)].map(([x,z])=>[x+(x-cx[0])*.1,z+(z-cx[1])*.1]);slate(...hood.map((q,i)=>[P(q,top-.1),P(hood[(i+1)%hood.length],top-.1),P(cx,27.4)]));hood.slice(0,6).forEach(q=>bar(P(q,top),P(cx,27.3),SLATES,.16));tip(cx[0],27.2,cx[1],2)
    for(const i of [1,2,3]){const s=F(g[i],g[i+1]),[x,z]=s.at(s.long/2,-.45);m.dormer(x,z,s.turn+90,20.6,{w:.95,h:1.3,deep:1.6,ink:'#4f4a44',kind:WOOD});tip(x,22.5,z,1)}
    // Court front with a stone oriel and a gabled bay.
    const h=(q,y,n=2)=>cross(c,q,y,.62,2.7,n);wall(c,20.4,[...[2,5.6].flatMap(q=>h(q,15.6)),...h(9.7,15.6,3),...h(13,15.6),...h(9.7,10.4,3),...[1.8,6].flatMap(q=>win(c,q,11,.7,1.8,2)),...h(13,10.6),...door(c,7.6,COURT+.1,1.2,2.4)],{...stone('#b58d66'),y0:7});eave(c,20.4)
    loose('#c39a72',PLAIN,()=>{block(c,3.1,5.2,10,10.4,.95);block(c,3.2,5.1,10.4,13.2,.8);block(c,3.05,5.25,13.2,13.5,1);block(c,3.5,4.8,9.3,10,.6)});m.dress(c.part(3.2,5.1,.82),[[10.7,[.95],{n:2,w:.55,h:2.2,gap:.2,kind:'rect',over:false,sill:false,bars:[1,3,'#6b5a4a']}]]);slate([spot(c,2.95,1.1,13.45),spot(c,5.35,1.1,13.45),spot(c,4.8,0,14.7),spot(c,3.5,0,14.7)],[spot(c,2.95,0,13.45),spot(c,2.95,1.1,13.45),spot(c,3.5,0,14.7)],[spot(c,5.35,0,13.45),spot(c,5.35,1.1,13.45),spot(c,4.8,0,14.7)])
    const s=c.part(8.2,11.2,.35);use(stone('#b58d66',ASHLAR),()=>k.solid([c.at(8.2),c.at(8.2,.35),c.at(11.2,.35),c.at(11.2)],14.2,20.4,{openings:cross(s,1.5,15.6,.62,2.7,3)}));S.gable(s,[0,20.4],[1.5,24.6],[3,20.4],win(s,1.5,20.9,.55,1.8,2),{ink:'#b58d66',trim:TRIM});slate(...[-1,1].map(d=>[spot(s,1.5+d*1.7,.1,20.2),spot(s,1.5,.1,24.5),spot(s,1.5,-4,24.5),spot(s,1.5+d*1.7,-1.3,20.2)]))
    for(const q of [2,5.4])lucarne(c,q,21.5,[20.4,Y,5.2],{w:1.1,h:1.3});small(c,3.8,23,[20.4,Y,5.2])
  }
  function summer(){
    const E=20,all=SOUTH.slice(1).map((q,i,r)=>r[i+1]&&F(q,r[i+1])).filter(Boolean)
    all.forEach((f,i)=>{const n=Math.max(1,Math.round(f.long/2.6)),us=line(f.long/n/2,f.long-f.long/n/2,Math.max(2,n)).slice(0,n),white=i>3
      wall(f,16.3,us.flatMap((q,j)=>i===1&&j===1?[]:[...win(f,q,12.6,.62,1.6,2,{frame:.12}),...(j%2?[]:win(f,q,8.6,.6,1.6,2,{frame:.12}))]),stone(GOLDEN));wall(f,E,us.flatMap(q=>win(f,q,17.2,.55,1.4,2,{frame:.1,ink:'#ece7da',bars:[2,2,'#f3efe4']})),{ink:white?'#ece4d2':BOARDS,kind:white?PLASTER:WOOD,y0:16.3});if(white)S.timber(f,.05,f.long-.05,[16.4,18.6,E-.15],{ink:'#6e4438',every:1.1,brace:false});string(f,16.15,.3,.16,white?'#6e4438':'#4a3e36');eave(f,E)})
    use(stone(GOLDEN),()=>{const f=all[0];m.buttress(f,1.1,1.8,low(f),13,{out:.9,low:3,cap:1.3});m.buttress(f,4.8,1.6,low(f),8,{out:.9,low:2.6,cap:2})})
    use(stone(GOLDEN),()=>{const q=[P(SOUTH[1],17.6),P(SOUTH[1],E),P(CREST[1],Y)];k.polygon(q);k.polygon(q.reverse())});const near=[1,2,3,3,4,5,6].map(i=>CREST[i]);slate(...all.map((f,i)=>[P(f.at(-.05,.4),E-.1),P(f.at(f.long+.05,.4),E-.1),P(near[i+1],Y),P(near[i],Y)]))
    const a=F([14.1,-50.2],[3.4,-42.1]),b=F([3.4,-42.1],[-8.2,-41.6]);slate([P(a.at(0,.4),20.2),P(a.at(a.long,.4),20.2),P(CREST[3],Y),P(CREST[4],Y),P(CREST[5],Y),P(CREST[6],Y)],[P(b.at(0,.4),20.2),P(b.at(b.long,.4),20.2),P(CREST[1],Y),P(CREST[2],Y),P(CREST[3],Y)]);for(let i=1;i<CREST.length-1;i++)bar(P(CREST[i],Y+.05),P(CREST[i+1],Y+.05))
    for(const f of [a,b]){
      const n=Math.round(f.long/2.2),us=line(f.long/n/2,f.long-f.long/n/2,n),odd=us.filter((_,i)=>i%2===1)
      wall(f,13,us.filter((_,i)=>i%2===0).flatMap(q=>win(f,q,9.6,.8,1.9,2)),{...stone(OLD),y0:7});wall(f,20.3,odd.flatMap(q=>[...win(f,q,17.6,.62,1.6,2,{frame:.12,ink:TIMBER,bars:[2,2,'#efe6d0']}),...win(f,q,13.9,.62,1.8,2,{frame:.12,ink:TIMBER,bars:[2,2,'#efe6d0']})]),{ink:CREAM,y0:13});framing(f,[13,16.7,20.3],us,odd,false);eave(f,20.4)
      for(let i=0;i<Math.round(f.long/3);i++)small(f,1.5+i*3,22,[20.3,Y,5.6],.8,.9)
    }
    stack(1.5,-37.6,25,28,0,.8,.7,'#a9634b');stack(8.4,-41.6,25,28,30,.8,.7,'#a9634b');stack(-9,-38.5,25,27.8,0)
    round(-7.8,-31.4,2.2,3,25.6,32.7,{ink:'#b89b78',kind:ASHLAR,rings:[7.6,11.6,16,20.4],spike:2,over:.6,foot:.2,n:16,list:[[150,17.2,.8,2],[205,17.2,.8,2],[150,12.8,.8,2],[205,12.8,.8,2],[165,8.6,.85,2.2],[225,8.6,.85,2.2],...[100,150,200,250].map(q=>[q,22,.7,1.6])]});loose(TRIM,PLAIN,()=>{k.cone(-7.8,-31.4,1,2.25,1.2,3.1,16);k.cone(-7.8,-31.4,2.2,2.7,23.8,24.4,16);k.cone(-7.8,-31.4,2.7,2.7,24.4,25.6,16)})
  }
  /** Painted half-timbering: rails at the heights ys, posts, and lozenges in the panels without a window. */
  function framing(f,ys,us,holes,rich=true){const step=us[1]-us[0]||f.long;loose(TIMBER,WOOD,()=>{
    ys.forEach((y,i)=>{const t=i===ys.length-1?.3:.55;block(f,0,f.long,y-(i?t:0),y+(i?.05:.3),i&&i<ys.length-1?.3:.14);if(i&&i<ys.length-1)for(let q=.4;q<f.long;q+=1.1)block(f,q-.13,q+.13,y-.95,y-.5,.26)})
    for(let i=0;i<=us.length;i++){const q=clamp(i*step,.12,f.long-.12);block(f,q-.12,q+.12,ys[0],ys.at(-1),.08)}
    for(let j=1;j<ys.length;j++){const y0=ys[j-1]+.35,y1=ys[j]-.6;block(f,0,f.long,y0+.35,y0+.5,.07);for(const c of us){if(holes.includes(c)){for(const s of [-1,1])block(f,c+s*.82-.08,c+s*.82+.08,y0,y1,.07);continue}const a=c-step/2+.15,b=c+step/2-.15;for(const [p0,p1] of [[[a,y0+.5],[b,y1]],[[b,y0+.5],[a,y1]],...(rich?[[[a,(y0+y1)/2+.2],[(a+b)/2,y1]],[[(a+b)/2,y0+.5],[b,(y0+y1)/2+.2]]]:[])])k.beam(spot(f,p0[0],.04,p0[1]),spot(f,p1[0],.04,p1[1]),.1,.06)}}})}

  /** The half-timbered house of 1494 in the court, with its stair towers. */
  function oldHouse(){
    const f=F([-8.4,-70.7],[-4.2,-62.7]),l=F([-12.6,-68.6],[-8.4,-70.7]),us=[1.1,2.9,4.6,6.3,8].map(v=>v*f.long/9.1),holes=us.slice(1,4),E=20.8,T=25.2
    wall(f,13,[...us.slice(1,4).flatMap(q=>win(f,q,10.2,.7,1.4,1,{ink:'#d8cbb0',frame:.24}))],{...stone(OLD),y0:7});wall(f,E,holes.flatMap(q=>[...win(f,q,18,.95,1.5,1,{ink:TIMBER,frame:.12,bars:[2,2,'#efe6d0']}),...win(f,q,14,.95,1.8,1,{ink:TIMBER,frame:.12,bars:[2,3,'#efe6d0']})]),{ink:CREAM,y0:13});framing(f,[13,17,E],us,holes)
    loose('#74483f',WOOD,()=>{for(const y of [12.9,16.2])block(f,-.1,f.long+.1,y,y+.75,.5);for(let q=.35;q<f.long;q+=.75)for(const y of [13.05,16.35])block(f,q-.2,q+.2,y,y+.45,.56)});wall(l,E,win(l,2.4,13.8,.8,1.6),{...stone(OLD),y0:7});eave(f,E)
    const n=[-f.n[0]*4.6,-f.n[1]*4.6],b=f.at(0),c=f.at(f.long),r=q=>[q[0]+n[0],q[1]+n[1]],a0=f.at(-.3,.6),a1=f.at(f.long+.2,.6);slate([P(a0,E-.2),P(a1,E-.2),P(r(c),T),P(r(b),T)],[P(r(b),T),P(r(c),T),P(r(r(c)),21),P(r(r(b)),21)]);bar(P(r(b),T+.04),P(r(c),T+.04));wall(F(b,r(r(b))),T-.3,[],{ink:'#6b5147',kind:WOOD,y0:19});for(const q of [2,4.5,7])small(f,q,21.9,[E,T,4.6],.75,.75,TIMBER)
    slate([P([-14.6,-70],20.6),P([-8,-71.5],20.6),P([-7,-77],24),P([-15,-76],24)]);use({ink:SLATES,kind:SLATE},()=>up([[-13,-70],[-4,-62],[3,-66],[9,-79],[2,-79]].map(q=>P(q,20.9))))
    round(-14.5,-68.4,2.4,7,20.6,25.9,{list:[[150,17.4,.7,1.3],[190,13.5,.7,1.3]]});loose('#4f6e33',LEAVES,()=>{for(let i=0;i<70;i++){const a=(110+i*47%140)/57.3,y=8.2+i*7.3%9.5;for(const t of [-.16,0,.16]){const g=a+t,h=y+Math.sin(i*5+t*30)*.4,n=[Math.sin(g),-Math.cos(g)],r=2.46+Math.abs(t)*.3;k.polygon(Array.from({length:6},(_,j)=>{const b=j*1.0472+i;return [-14.5+n[0]*r+n[1]*Math.cos(b)*.45,h+Math.sin(b)*.45,-68.4+n[1]*r-n[0]*Math.cos(b)*.45]}))}}})
    round(2.1,-61.3,3,7,23.2,30.2,{rings:[22.4],over:.5,foot:.16,list:[[255,20,.75,1.2],[255,16.4,.75,1.2],[225,13.8,.75,1.2]]});const g=F([-1.2,-61.9],[-.6,-59.6]);loose(TRIM,PLAIN,()=>arch(g,1.2,STAND,12.2,.6,.25,.2,8));loose('#5d3524',WOOD,()=>block(g,.65,1.75,STAND,12.6,.12,-.6))
  }

  /** The church of the palace: a tall roof, an apse of five sides and a copper spire. */
  function church(){
    const C=[13.2,-77.4],a=.7069,ax=[Math.sin(a),-Math.cos(a)],nx=[-ax[1],ax[0]],at=(t,s)=>[C[0]+ax[0]*t+nx[0]*s,C[1]+ax[1]*t+nx[1]*s],r=4.95,ring=[112.5,67.5,22.5,-22.5,-67.5,-112.5].map(g=>at(Math.cos(g/57.2958)*r,Math.sin(g/57.2958)*r)),E=20,T=33.4,w0=-17,back=[at(w0,4.6),at(w0,-4.6)],R0=at(w0,0),face_=stone('#a8977a',ASHLAR)
    const tall=(f,c,y,h,w=.62)=>{loose(TRIM,PLAIN,()=>{arch(f,c,y,y+h-w,w+.12,.2,.14,8);k.beam(spot(f,c-w-.3,.12,y+h),spot(f,c,.12,y+h+1.5),.2,.16);k.beam(spot(f,c+w+.3,.12,y+h),spot(f,c,.12,y+h+1.5),.2,.16)});return m.lights(f,c,y,{n:2,w,h:h-.5,gap:.14,kind:'pointed',over:false,sill:true,ink:TRIM,bars:[1,5,'#4a423a'],deep:.4})}
    ring.slice(1).forEach((q,i)=>{const f=F(ring[i],q);wall(f,E,[...tall(f,f.long/2,12,5.6),...tall(f,f.long/2,ground(...f.at(1,1))>0?8.3:8.4,2.2,.5)],face_);for(const y of [7.8,11.4,18.9])string(f,y,.26,.18);eave(f,E,TRIM);balustrade(f,.2,f.long-.2,E,{h:.7,every:f.long,step:.35,out:.1,ink:TRIM})})
    ring.forEach(q=>{const [x,z]=[C[0]+(q[0]-C[0])*1.17,C[1]+(q[1]-C[1])*1.17],t=Math.atan2(q[0]-C[0],C[1]-q[1])*57.3-90;use(face_,()=>{k.box(frame(x,z,t),1.7,.75,ground(x,z)-2,14.5);k.box(frame(x-(q[0]-C[0])*.05,z-(q[1]-C[1])*.05,t),1.2,.65,14.5,19.6)});loose(TRIM,PLAIN,()=>{k.cone(x,z,.55,.1,14.4,15.9,4);k.box(frame(x-(q[0]-C[0])*.04,z-(q[1]-C[1])*.04,t),.9,.8,19.6,21);k.cone(x-(q[0]-C[0])*.04,z-(q[1]-C[1])*.04,.62,.03,21,24.4,4);for(const y of [22,23])k.cone(x-(q[0]-C[0])*.04,z-(q[1]-C[1])*.04,.4,.2,y,y+.25,4)})})
    const s=F(back[0],ring[0]),n=F(ring[5],back[1]),g=F(back[1],back[0]);wall(s,E,[...tall(s,s.long-2.2,12,5.6)],face_);wall(n,E,[],{...face_,y0:10});eave(s,E,TRIM)
    wall(g,E,[],{ink:'#cdb594',kind:PLASTER,y0:7});wall(F([-4.2,-62.7],[-.4,-63.4]),21.6,[],{...stone(OLD),y0:7});const gc=g.long/2,open=[[g.at(gc),25,'round',.75,1.9,.4,'pane'],[g.at(gc),28.6,'ring',.95,.95,.4,'pane']];S.gable(g,[0,E],[gc,T+.6],[g.long,E],open,{ink:'#cdb594',trim:TRIM,back:false});loose(TRIM,PLAIN,()=>{arch(g,gc,25,26.5,.45,.18,.1,8);arch(g,gc,29.08,29.08,.55,.16,.1,14,0,360)})
    const o=ring.map(q=>[C[0]+(q[0]-C[0])*1.06,C[1]+(q[1]-C[1])*1.06]);slate([P(at(w0,4.9),E-.1),P(o[0],E-.1),P(C,T),P(R0,T)],[P(at(w0,-4.9),E-.1),P(o[5],E-.1),P(C,T),P(R0,T)],...o.slice(1).map((q,i)=>[P(o[i],E-.1),P(q,E-.1),P(C,T)]));o.forEach(q=>bar(P(q,E),P(C,T),COPPER,.34));bar(P(R0,T+.05),P(C,T+.05));tip(C[0],T,C[1],2.4)
    // Small gabled annexe between church and north wing.
    const w=F([10,-80],[3.8,-79]);wall(w,13.6,[...tall(w,1.6,9,2.3,.5),...tall(w,4.6,9,2.3,.5)],face_);slate([spot(w,-.3,.4,13.5),spot(w,w.long,.4,13.5),spot(w,w.long,-4,19),spot(w,-.3,-4,19)]);S.gable(w.part(1.6,4.8,.1),[0,13.5],[1.6,16.8],[3.2,13.5],[],{ink:'#a8977a'});slate(...[-1,1].map(d=>[spot(w,3.2+d*1.8,.2,13.4),spot(w,3.2,.2,16.8),spot(w,3.2,-3,16.8),spot(w,3.2+d*1.8,-.2,13.4)]));bar(spot(w,3.2,.2,16.9),spot(w,3.2,-2.4,16.9))
    // Cross roof towards the north wing.
    slate([P(at(-9.5,0),30.5),P(at(-12.5,-3),23),P([-3,-74],24),P([-2.5,-77.5],30.4)],[P(at(-9.5,0),30.5),P(at(-5,-3.4),23),P([3,-76],24),P([-2.5,-77.5],30.4)])
    const [x,z]=at(-7,0);use({ink:SLATES,kind:SLATE,loose:'roof'},()=>k.cone(x,z,1.35,.95,T-2,T+1.2,8));loose(COPPER,PLAIN,()=>{k.cone(x,z,1.2,1.2,T+1.1,T+1.4,8);k.cone(x,z,.42,.42,T+1.4,T+5,8);for(const [a0,b0] of arc(x,z,.92,22.5,382.5,8)){k.cone(a0,b0,.13,.11,T+1.4,T+4.6,5);k.cone(a0,b0,.17,.02,T+4.8,T+6.6,4)}k.cone(x,z,1.12,1.12,T+4.4,T+4.8,8);k.cone(x,z,.85,.5,T+4.8,T+7,8);k.cone(x,z,.6,.6,T+6.9,T+7.1,8);k.cone(x,z,.5,.05,T+7.1,T+12.2,8);for(let y=T+7.6;y<T+11.6;y+=.7)for(let i=0;i<4;i++){const q=i*1.571+.4,e=.5*(1-(y-T-7.1)/5.4)+.08;k.cone(x+Math.cos(q)*e,z+Math.sin(q)*e,.09,.02,y,y+.32,4)}});tip(x,T+12.1,z,1.6)
  }

  /** The keep that Fruehling raised over the court, 57 metres above the terrace. */
  function keep(){
    const X=4.9,Z=-57,u1=[.828,-.56],u2=[.56,.828],sq=h=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[X+(u1[0]*a+u2[0]*b)*h,Z+(u1[1]*a+u2[1]*b)*h]),fs=S.sides(sq(3.1)),turn=Math.atan2(u1[0],-u1[1])*57.3,crown=39.9,c=3.1,face_=stone(OLD)
    const slits=[[38.2,1.4],[33.8,1.7]].flatMap(([y,h])=>[y>35?1.7:c,...(y>35?[4.5]:[])].map(q=>[q,y,.42,h]))
    fs.forEach((f,i)=>{
      const cut=slits.map(([q,y,w,h])=>[f.at(q),y,'rect',w,h,.5,'dark']),extra=i===0?[...m.lights(f,c,30,{n:2,w:.62,h:1.9,gap:.18,kind:'pointed',over:true,ink:TRIM}),...m.lights(f,c,22.9,{n:2,w:.62,h:2.1,gap:.2,kind:'round',over:'high',ink:TRIM}),...cross(f,c,17.8,.6,2.9,3),...win(f,c,13.4,.65,2.2,2)]:i===1?[...win(f,2.6,17.8,.6,2,2),...door(f,3.6,STAND+.05,1.2,2.5)]:win(f,c,28,.7,1.9)
      wall(f,crown,[...cut,...extra],{...face_,y0:7});S.quoins(f,12,crown-2.4,[0,1],'#ab9c80',.7);for(const y of [35.3,39.2])m.frieze(f,.1,f.long-.1,y,{every:.78,drop:.6,out:y>39?.55:.18,top:.3});string(f,26.2,.26,.16)
    })
    use(face_,()=>{const f=fs[1];m.buttress(f,.9,1.6,7,24.5,{out:.6,low:2.4,cap:2.4});m.buttress(fs[0],f.long-.7,1.3,7,21,{out:.3,low:1.4,cap:1.6})})
    // Clock on a small balcony.
    const f=fs[0];loose('#c9b994',PLAIN,()=>{block(f,c-1.35,c+1.35,26.9,27.2,.85);for(const s of [-1,0,1])block(f,c+s-.14,c+s+.14,26.3,26.9,.6);balustrade(f,c-1.3,c+1.3,27.2,{h:.8,every:2.6,step:.3,out:.7,ink:'#c9b994',pier:.2})});loose('#e7e1d2',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>spot(f,c+Math.cos(i*.3927)*.72,.12,28.9+Math.sin(i*.3927)*.72))));loose('#33302c',PLAIN,()=>{arch(f,c,28.9,28.9,.7,.08,.14,14,0,360);k.beam(spot(f,c,.15,28.9),spot(f,c+.28,.15,29.3),.07,.03);k.beam(spot(f,c,.15,28.9),spot(f,c-.1,.15,28.35),.06,.03)})
    // Walk on brackets with battlements, a round lookout at its southern corner and the pointed roof.
    const big=sq(3.72);use({ink:'#9a8b73',kind:ASHLAR},()=>{k.solid(big,39.9,41.6);k.parapet(big,41.6,{thick:.4,breast:.9,high:.95,merlon:1.05,gap:.75,loops:false})});S.sides(big).forEach(g=>{string(g,41.4,.22,.14);m.frieze(g,0,g.long,40.2,{every:.9,drop:.5,out:.16})})
    const [tx,tz]=sq(3.3)[1];use({ink:'#9a8b73',kind:ASHLAR},()=>{k.cone(tx,tz,.5,1.15,38.6,40.2,14);k.cone(tx,tz,1.15,1.15,40.2,45,14)});loose(TRIM,PLAIN,()=>{for(const y of [40.1,42.4,44.8])k.cone(tx,tz,1.28,1.28,y,y+.22,14);k.cone(tx,tz,1.32,1.15,45,45.5,14)});loose('#2f2b28',DARK,()=>{for(let i=0;i<6;i++){const g=(turn+i*60)/57.3,h=F([tx+Math.sin(g)*1.15-Math.cos(g)*.25,tz-Math.cos(g)*1.15-Math.sin(g)*.25],[tx+Math.sin(g)*1.15+Math.cos(g)*.25,tz-Math.cos(g)*1.15+Math.sin(g)*.25]);block(h,.08,.42,43.2,44.6,.06)}})
    use({ink:'#595e6a',kind:SLATE},()=>{const L=[[2.75,41.8],[2.75,44],[2.95,44.4],[2.05,46.4],[.02,55.6]].map(([h,y])=>sq(h).map(q=>P(q,y)));for(let i=1;i<L.length;i++)for(let j=0;j<4;j++){const n=(j+1)%4;i===4?up([L[3][j],L[3][n],[X,55.6,Z]],[X,Z]):k.quad(L[i-1][j],L[i-1][n],L[i][n],L[i][j])}});sq(2.05).forEach(q=>bar(P(q,46.4),[X,55.5,Z],SLATES,.14));loose(COPPER,PLAIN,()=>k.cone(X,Z,.32,.1,55,56,8));tip(X,55.7,Z,2)
  }

  /** The wing over the arcade and the gabled house towards the eastern forecourt. */
  function east(){
    const f=F([10.5,-55.2],[14.1,-50.2]),E=18.6,T=27,o=F([25.8,-57.2],[16.9,-69]),r0=[14.3,-65.5],r1=[20.9,-56.5],face_=stone('#c6a877',ASHLAR)
    wall(f,E,[...[1.6,4.6].flatMap(q=>[[f.at(q),STAND+.05,'pointed',2.1,3,1.1,'dark'],...cross(f,q,14.7,.58,2.2,3)])],{...face_,y0:7});loose(TRIM,PLAIN,()=>{for(const q of [1.6,4.6])arch(f,q,STAND,12.6,1.07,.22,.1,10)});string(f,14.2);m.frieze(f,0,f.long,E-.5,{every:1,drop:.4,out:.2});eave(f,E)
    const n=Math.round(o.long/3),us=line(1.6,o.long-1.6,n);wall(o,E+1.4,us.flatMap(q=>[...cross(o,q,15,.62,2.6,2),...cross(o,q,10.6,.62,2.4,2)]),stone(GOLDEN));eave(o,E+1.4);for(const q of us.slice(1))lucarne(o,q,21.6,[E+1.4,T,7],{w:1.1,h:1.2})
    slate([P(f.at(-3.5,.4),E-.1),P(f.at(f.long+1,.4),E-.1),P(r1,T),P(r0,T)],[P(o.at(0,.4),E+1.3),P(o.at(o.long,.4),E+1.3),P(r0,T),P(r1,T)],[P(o.at(o.long,.3),E+1.3),P(f.at(-3.5,.3),E-.1),P(r0,T)]);bar(P(r0,T+.05),P(r1,T+.05));for(const q of [1.6,4.6])lucarne(f,q,20.2,[E,T,6.5],{w:1.2,h:1.3});stack(15.4,-59.4,25,29.4,-35);stack(20.5,-60.5,22.5,28.5,-35)
    use({ink:SLATES,kind:SLATE},()=>[[0,-66],[5.7,-61.3],[9.3,-56.5],[13,-62],[17,-69.2],[16.4,-74.8]].forEach((q,i,l)=>i>1&&up([l[0],l[i-1],q].map(v=>P(v,22.4)))));wall(F([16.9,-69],[16.4,-74.8]),22.4,[],stone(GOLDEN));use({ink:SLATES,kind:SLATE},()=>k.lid(turned([[11.5,-51],[21.6,-48.8],[25,-55],[20,-60],[12.5,-57]]),19.8))
    const g=F([21.8,-48.5],[28.2,-53.2]),s=F([28.2,-53.2],[25.6,-57.2]),w=F([19.5,-51.7],[21.8,-48.5]),G=21,A=28.4,c=g.long/2;wall(g,G,[...[2.1,5.8].flatMap(q=>[...cross(g,q,17.2,.6,2,2),...cross(g,q,12.4,.6,2.6,2)])],stone('#cbb083'));wall(s,G,cross(s,2.4,12.6,.6,2.5,2),stone('#cbb083'));wall(w,G,[],{...stone('#cbb083'),y0:15})
    S.gable(g,[0,G],[c,A],[g.long,G],win(g,c,22.4,.55,1.5,3),{ink:'#cbb083',trim:TRIM});string(g,G-.3);S.obelisk(g,c,A,1.6,-.2,TRIM);const h=b=>P(g.at(b?g.long+.3:-.3,-.2),G-.2);slate([h(0),P(g.at(c,-.2),A-.2),P(g.at(c,-7),A-.2),P(w.at(-2.5,.3),G-.2)],[h(1),P(g.at(c,-.2),A-.2),P(g.at(c,-7),A-.2),P(s.at(s.long+3,.3),G-.2)]);bar(P(g.at(c,-.2),A-.1),P(g.at(c,-7),A-.1));stack(...g.at(6.6,-4),24,30,g.turn)
  }

  /** The lower houses before the south side: one under ivy, one clad in slate. */
  function forebuildings(){
    const a=[[-5.9,-30.5],[-5.9,-24.9],[-2.9,-23.6],[.3,-21.3],[5.9,-21.6],[7,-31]],H=9.8;a.slice(1).forEach((q,i)=>{const f=F(a[i],q),n=f.long>4;wall(f,H,i>1?[...win(f,f.long/2,6.6,.62,1.8,n?4:2)]:[],stone('#c2a586'));eave(f,H);if(i<3)loose('#6f8638',LEAVES,()=>{for(let v=.3;v<f.long;v+=.55)for(let y=.6;y<H-.6;y+=.62){const q0=v+Math.sin(y*7+v)*.2;if(i>1&&y>6&&y<8.8&&Math.abs(q0-f.long/2)<1)continue;const [x,z]=f.at(q0,.08);k.cone(x,z,.42,.16,y,y+.5,5,{under:false})}})})
    slate(...a.slice(1).map((q,i)=>[P(a[i],H),P(q,H),P([1.5,-31],13.6)]))
    const A=[5.9,-21.8],B=[17.4,-24.6],C=[15,-36],D=[7.6,-33.6],f=F(A,B),e=F(B,C),w=F(D,A),E=12,T=17.4,split=4.6,cl={ink:'#4c505a',kind:SLATE},pal={ink:'#efeae0',frame:.12,bars:[2,2,'#f4f0e6']},c=f.long/2
    for(const g of [f,e,w]){const n=Math.round(g.long/3),us=line(g.long/n/2,g.long-g.long/n/2,n);wall(g,split,g===w?[]:us.flatMap(q=>win(g,q,1.9,.6,1.4,2,pal)),stone(ROCK));wall(g,E,us.flatMap(q=>[...win(g,q,9.2,.55,1.5,2,pal),...win(g,q,5.8,.55,1.5,2,pal)]),{...cl,y0:split})}
    S.gable(f,[0,E],[c,T],[f.long,E],win(f,c,13.2,.55,1.4,2,pal),{ink:'#4c505a',trim:SLATES,back:false});const m0=P(f.at(c,.3),T),m1=P(mid(C,D),T);slate([P(f.at(-.4,.3),E-.2),m0,m1,P(w.at(0,.4),E-.2)],[P(f.at(f.long+.4,.3),E-.2),m0,m1,P(e.at(e.long,.4),E-.2)]);stack(8,-27,14.5,18.6,0,.9,.8,'#b5533c');stack(9.6,-29.5,14.5,18.4,0,.9,.8,'#b5533c')
    // Ticket house with a low roof.
    row([[1.2,-18.6],[5.4,-18.9]],[[1,-22.4],[5.5,-22.4]],{y1:3,top:5,ink:'#c9b392',kind:RUBBLE,tile:SLATES,hip:[1.4,1.4],panes:[[1.1,1.2]]})
    // Garden gate beside the new house.
    const g=F([-15.6,-31.6],[-10.6,-22.6]);wall(g,4.4,[[g.at(5),-.1,'segment',3.4,3.4,.8,'open']],stone(GOLDEN));wall(F(g.at(g.long,-.8),g.at(0,-.8)),4.4,[[g.at(5,-.8),-.1,'segment',3.4,3.4,.8,'open']],stone(GOLDEN));slate([spot(g,-.2,.7,4.3),spot(g,g.long+.2,.7,4.3),spot(g,g.long+.2,-.4,5.6),spot(g,-.2,-.4,5.6)],[spot(g,-.2,-1.5,4.3),spot(g,g.long+.2,-1.5,4.3),spot(g,g.long+.2,-.4,5.6),spot(g,-.2,-.4,5.6)])
  }

  /** The ring wall with the way behind it, the Hausmann tower and the square tower. */
  function rampart(){
    const c=[-4,-58],inner=OUTER.map(([x,z])=>{const l=Math.hypot(c[0]-x,c[1]-z);return [x+(c[0]-x)/l*13,z+(c[1]-z)/l*13]})
    for(let i=1;i<OUTER.length;i++){const a=OUTER[i-1],b=OUTER[i],f=F(b,a),L=f.long,y=q=>b[2]+(a[2]-b[2])*q/L,foot=Math.min(low(f),ground(...f.at(L/2,2))-1.5)
      use({ink:'#a29a8d',kind:PAVING},()=>{up([P(a,a[2]),P(b,b[2]),P(inner[i],b[2])]);up([P(a,a[2]),P(inner[i],b[2]),P(inner[i-1],a[2])])})
      use({ink:ROCK,kind:RUBBLE},()=>{const e=i>1&&i<7?.6:.3,A=[f.at(-.1,e),f.at(L+.1,e),f.at(L+.1,.35),f.at(-.1,.35)],o=1,t0=y(0)+o,t1=y(L)+o,G=(q,v)=>P(q,v);k.quad(G(A[0],foot),G(A[1],foot),G(A[2],t1),G(A[3],t0));const B=[f.at(-.1,-.35),f.at(L+.1,-.35)];k.quad(G(B[1],y(L)-.3),G(B[0],y(0)-.3),G(B[0],t0),G(B[1],t1));k.quad(G(A[3],t0),G(A[2],t1),G(B[1],t1),G(B[0],t0))});loose(TRIM,PLAIN,()=>k.beam(spot(f,-.1,0,y(0)+1.05),spot(f,L+.1,0,y(L)+1.05),.9,.18))
      if(i>5&&i<10)use({ink:ROCK,kind:RUBBLE},()=>{for(const q of L>12?[L*.25,L*.75]:[L/2])m.buttress(f,q,2.8,foot,y(q)-1.6,{out:.9,low:4,cap:1.8})})}
    // Hausmann tower.
    const [x,z]=[-56.7,-51.9];use(stone('#ab8f74'),()=>k.solid(arc(x,z,3.55,0,360,28).reverse(),-11,9.2,{openings:[[20,5,'rect',.7,1.5,.5,'dark'],[140,4.6,'rect',.7,1.6,.5,'dark'],[230,3.6,'rect',.7,1.6,.5,'dark'],[320,4,'rect',.7,1.5,.5,'dark'],[185,.3,'rect',.8,1.9,.4,'door']]}));loose('#a58a6c',PLAIN,()=>{for(let i=0;i<26;i++){const g=i/26*6.2832,s=Math.sin(g),q=-Math.cos(g);k.beam([x+s*3.4,8.1,z+q*3.4],[x+s*4.2,9.35,z+q*4.2],.32,.4)}});use(stone('#b0967a'),()=>{k.solid(arc(x,z,4.35,0,360,28).reverse(),9.2,10.3);for(let i=0;i<14;i++){const g=i*360/14;k.box(frame(x+Math.sin(g/57.3)*4.15,z-Math.cos(g/57.3)*4.15,g),.42,1.05,10.3,11.3)}});loose('#2c2825',DARK,()=>k.cone(x,z,3.8,3.8,10.3,11.35,20));S.cap(x,z,4.4,11.35,15.2,{n:24,lip:.45,knob:0,foot:.1});tip(x,15,z,3);loose(COPPER,PLAIN,()=>k.cone(x,z,.35,.06,14.7,15.9,8))
    // Low round tower below the north-west corner.
    use(stone(ROCK),()=>k.solid(arc(-28,-88.8,2.75,0,360,22).reverse(),-9,6.2,{openings:[[300,3.4,'rect',.5,1,.4,'dark'],[30,3.4,'rect',.5,1,.4,'dark']]}));S.cap(-28,-88.8,2.75,6.2,9.2,{n:16,lip:.5,knob:0});tip(-28,9,-88.8,1.2)
    use({ink:'#a8705e',kind:RUBBLE},()=>{const f=F([-41,-72],[-31.2,-83.4]);k.quad(spot(f,0,5.4,-8.5),spot(f,f.long,5.4,-7.5),spot(f,f.long,1.2,2.4),spot(f,0,1.2,.4));k.polygon([spot(f,0,5.4,-8.5),spot(f,0,1.2,.4),spot(f,0,0,-9)]);k.polygon([spot(f,f.long,1.2,2.4),spot(f,f.long,5.4,-7.5),spot(f,f.long,0,-9)])})
    // The grey tower on the ring wall, with a timbered lookout on its corner.
    const Q=[[31.6,-43],[33.8,-40.6],[37.2,-45.2],[34.9,-47.4]],fs=S.sides(Q),t=[34.4,-44];fs.forEach((f,i)=>{wall(f,18,[[f.at(f.long/2),13.4,'rect',.5,1.1,.4,'dark'],[f.at(f.long/2),8.6,'rect',.5,1.1,.4,'dark'],...(i===3?door(f,f.long/2,7.6,.9,2,'rect').slice(0,0):[])],stone('#b39b86'));eave(f,18)});const o=Q.map(v=>[t[0]+(v[0]-t[0])*1.2,t[1]+(v[1]-t[1])*1.2]);slate(...o.map((v,i)=>[P(v,17.8),P(o[(i+1)%4],17.8),P(t,24.6)]));tip(...P(t,24.4),1.4)
    const v=Q[2],b=arc(...v,1,0,360,4);use({ink:'#e7dcc6',kind:PLASTER},()=>k.solid([...b].reverse(),15.4,18.6));loose(TIMBER,WOOD,()=>{for(const q of b)k.cone(...q,.12,.12,15.3,18.7,4);for(const y of [15.3,16.4,18.5])k.solid(arc(...v,1.06,0,360,4).reverse(),y,y+.16)});loose('#a58a6c',PLAIN,()=>k.cone(...v,.2,1,13.6,15.3,4));S.cap(...v,1,18.6,21.4,{n:4,turn:0,lip:.4,knob:.6})
  }

  /** The terrace with its fountain on the great bastion. */
  function terrace(){
    const B=[[-68.9,-34.9],[-72.4,-31.4],[-65,-20.4],[-59.2,-8.6],[-49.5,-11.8],[-48.9,-18.6]],top=[[-53,-51],[-45,-64],[-41,-61],[-30,-48],[-15.5,-33.5],[-15,-26],[-29,-31.6],[-36,-24],...B.slice(1).reverse(),B[0]]
    use({ink:'#d3c3a6',kind:PAVING},()=>{k.lid(turned(top),.03);top.forEach((q,i)=>up([[-46,-36],q,top[(i+1)%top.length]].map(v=>P(v,-.04))))})
    const skin=(a,b,ink,foot)=>{const f=F(a,b);use({ink,kind:ASHLAR},()=>k.solid([f.at(-.2),f.at(f.long+.2),f.at(f.long+.2,-1),f.at(-.2,-1)],foot??low(f)-1,.9,{out:foot?.0:1.1}));loose('#c9bfab',PLAIN,()=>{block(f,-.4,f.long+.4,-.2,.05,.35);block(f,-.4,f.long+.4,.9,1.12,.18,-1.15)});return f}
    skin([-53.4,-50.6],B[0],ROCK,-13);for(let i=1;i<B.length;i++)skin(B[i-1],B[i],i<5?'#c3bcae':ROCK);skin([-48.9,-18.6],[-36,-24.4],ROCK,-9);skin([-36,-24.4],[-29.3,-32],ROCK,-3)
    for(const [x,z] of [B[1],B[3]])loose('#c3bcae',PLAIN,()=>{k.cone(x,z,.5,1.5,-2.6,-.4,8);k.cone(x,z,1.5,1.5,-.4,1.1,8);k.cone(x,z,1.65,1.65,1.1,1.3,8)})
    // Round basin with a path of light gravel, beds and lawns.
    use({ink:'#a8a195',kind:PAVING},()=>k.lid(turned([[-16,-34],[-32,-50],[-42.2,-62.8],[-47,-60],[-46,-46],[-36,-37.5],[-29,-31.4],[-15,-26]]),.06));const lay=(ring,y,ink,kind=LEAVES)=>loose(ink,kind,()=>k.lid(ring,y)),O=[-57.5,-33];lay(arc(...O,6,0,360,28).reverse(),.03,'#c8b89b',PAVING);lay(arc(...O,3.6,0,360,24).reverse(),.05,'#b5ab98',PAVING);loose('#b7ab95',PLAIN,()=>{k.parapet(arc(...O,2.3,0,360,8).reverse(),.05,{thick:.3,breast:.5,high:0,merlon:9,gap:.01,loops:false});k.cone(...O,.4,.25,.1,.9,8);k.cone(...O,.25,.8,.9,1.15,10)});use({ink:'#6d8a86',kind:WATER,loose:true},()=>k.lid(arc(...O,2.15,0,360,8).reverse(),.42))
    for(const [ring,c] of [[[[-41.7,-31.4],[-41.4,-34.1],[-42.9,-36.2],[-44.8,-36.7],[-47.3,-35.4],[-48.5,-32.3],[-48,-30.3],[-49.7,-29.2],[-49.7,-26.8],[-53.4,-22.9],[-52.1,-20.4]],[-45,-32.6]],[arc(-57.5,-43.2,3.2,0,360,16).reverse(),[-57.5,-43.2]]]){loose('#6f8f3f',LEAVES,()=>k.lid(turned(ring),.09));for(const [r,ink] of [[1.7,'#a8705a'],[1.25,'#6b8a40'],[.7,'#b08a70']])loose(ink,LEAVES,()=>k.cone(...c,r,r*.8,.1,.2+(1.9-r)*.18,14))}
    for(const [x,z,h] of [[-63.5,-22,4.5],[-60.5,-18.4,4.2],[-58,-14,4.6],[-52.5,-16,5],[-47,-46.5,5.5]])p.tree(x,z,{y:0,h})
    loose('#5b4632',WOOD,()=>{for(const [x,z,t] of [[-66.8,-27,30],[-63.6,-31,60],[-52,-14.6,-20]]){k.box(frame(x,z,t),.45,1.9,.42,.5);for(const s of [-.7,.7])k.box(frame(...at(frame(x,z,t),0,s),t),.4,.12,0,.42)}})
  }

  /** Court and stand below the keep, with steps, balustrade and fountain. */
  function court(){
    use({ink:'#a59a8b',kind:PAVING},()=>k.lid([[-26,-63],[-17,-70],[-4,-74],[14,-60],[16,-50],[3.4,-41],[-9,-41]].reverse(),COURT));const f=[[-1,-61.6],[-4.6,-58.6],[-1.4,-54],[3.2,-49.4],[8,-46]];floor([[5,-56],...f,[13,-49.5],[12,-56],[5,-62]],STAND)
    for(let i=1;i<f.length;i++){const g=F(f[i-1],f[i]);if(i===1)continue;use(stone(OLD),()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-.6),g.at(0,-.6)],7,STAND));balustrade(g,0,g.long,STAND,{h:.95,every:g.long/2,step:.34,out:-.25,ink:TRIM})}
    use({ink:TRIM,kind:PLAIN},()=>k.stairs([-9,-61.4,COURT],[-3,-59.8,STAND],3.4,{solidTo:7}))
    const [x,z]=[-2.2,-50.2];loose('#b7a78c',PLAIN,()=>{k.cone(x,z,1.9,1.9,COURT,COURT+.7,8);k.cone(x,z,.3,.25,COURT+.6,COURT+2,8);k.cone(x,z,.25,.9,COURT+2,COURT+2.3,10)});loose('#7d9a94',WATER,()=>k.lid(arc(x,z,1.65,0,360,8).reverse(),COURT+.74))
    for(const [a,b] of [[-9,-49],[-12.5,-53.5]])loose('#efe9dc',PLAIN,()=>{k.cone(a,b,.05,.05,COURT,COURT+3,6);k.cone(a,b,2.3,.1,COURT+2.5,COURT+3.3,8)});p.tree(1.6,-45.4,{y:COURT-.1,h:7});for(const [a,b,t] of [[-14,-60,40],[-6,-55,120],[-19,-61,80]])p.person(a,b,t,{y:COURT})
  }

  /** Houses along the way around the castle. */
  function village(){
    const T='#3f3733';row([[45.2,-78.5],[51.4,-59.5]],[[55.5,-82.2],[61.8,-63]],{y1:6.6,top:12.2,ink:'#efeae0',frame:T,panes:[[1.3],[4.3]],split:.7});row([[52.4,-58.6],[41.9,-40.1]],[[61,-54.8],[49.2,-35.3]],{y1:5.4,top:11.4,ink:'#c8643f',frame:T,panes:[[1.6]],split:.4})
    row([[33.3,-90.5],[43.9,-79.6]],[[40.7,-98.2],[51.6,-87]],{y1:5.6,top:11.8,ink:'#ece6d8',frame:T,panes:[[3.7,1.1]],split:2.9,tile:DULL});row([[27,-97.5],[32.9,-91]],[[33.9,-104.8],[40.3,-98.4]],{y1:2.4,top:6.4,ink:ROCK,kind:RUBBLE,tile:DULL,panes:[[.6,1]]});row([[43.4,-33.6],[40.8,-29.6]],[[48,-30.5],[45.3,-26.6]],{y1:2.6,top:4.6,ink:'#e2d8c0'})
    const a=row([[-10.4,-5.8],[12.9,-2.7]],[[-8.4,-15.9],[12.9,-13.2]],{y1:2.2,top:8.4,ink:'#e8e1d1',panes:[[-.6,1.5]]}),f=a.front[0];row([[13.2,-3.2],[29.1,-12.3]],[[12.9,-13.2],[23.6,-19.8]],{y1:4,top:9.8,ink:'#e6d6a8',frame:T,panes:[[-1.4],[1.6]]});row([[6.3,2.9],[16.7,4.4]],[[6.8,-3.4],[17,-2.6]],{y1:-1.2,top:1.6,ink:'#e8e1d1',panes:[[-3.6,1.3]]})
    for(let i=0;i<7;i++)m.sheds(f,2.2,8.4,5,[[2+i*3.2,3.6]],{w:1.3,h:.9,ink:RED,wall:'#e8e1d1'})
    // West of the bastion: the red-roofed house below the terrace and the long bent house by the gate.
    const b=row([[-85.9,-54.4],[-68.9,-35.8]],[[-78.6,-61.2],[-62.2,-43]],{y1:-4,top:2,ink:'#d9c08c',panes:[[-7.6,1.6]]});m.sheds(b.front[0],-4,2,4.8,line(3,22,6).map(q=>[q,-2.6]),{w:1.3,h:.9,ink:RED,wall:'#d9c08c'});row([[-98.8,-64.4],[-93.6,-55.4]],[[-82.6,-74.4],[-76.6,-66]],{y1:-7,top:-3.4,ink:'#bfa57c',kind:RUBBLE,tile:SLATES,hip:[1.8,1.8],panes:[[-14,1.6],[-10,1.6]]})
    row([[-107.4,-99.8],[-117.7,-81],[-119,-72],[-113.7,-53.8],[-109,-44.6],[-96.8,-31]],[[-99.4,-95.4],[-108.6,-79.4],[-107.8,-73],[-104.8,-55.8],[-101.4,-49.6],[-88.6,-35.2]],{y1:-9.6,top:-5.4,base:-26,split:-20,ink:'#d9bd8c',tile:SLATES,panes:[[-12.4,1.6],[-16,1.6],[-19.4,1.5]],hip:[2,0]})
    row([[-10.1,39.4],[6.6,51.4],[16.6,56.4]].reverse(),[[-15,46.3],[2,58],[12.4,61.8]].reverse(),{y1:-21,top:-17,ink:'#cdb693',tile:SLATES,panes:[[-24,1.4]]})
    // Garden terraces on the south slope.
    const U=[-36,-6.6],V=[-14.6,13.6],n=[-.686,.727];for(const [o,y,l] of [[-11.5,-3.2,0],[-5.6,-6,0],[0,-9,0],[4.8,-12.2,-3]]){const q=(t,e)=>[U[0]+(V[0]-U[0])*t+n[0]*e,U[1]+(V[1]-U[1])*t+n[1]*e],a0=q(l?.12:0,o),b0=q(1,o),g=F(a0,b0);use(stone(ROCK),()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-.7),g.at(0,-.7)],y-6,y+.5));loose('#8a9150',LEAVES,()=>up([g.at(0,-.6),g.at(g.long,-.6),g.at(g.long,-6),g.at(0,-6)].map(v=>P(v,y))));loose('#5f7d38',LEAVES,()=>{const h=F(g.at(1,-2.4),g.at(g.long-1,-2.4));block(h,0,h.long,y,y+.6,.5,-.5)});}
    // The outer wall along the way up, with the gate at its lower end.
    const w=[[-92.6,-81.5],[-70,-87],[-50.7,-92.6],[-39,-97.6],[-26.4,-100],[-11.4,-102],[12.6,-103.4],[19.5,-101.8]];for(let i=1;i<w.length;i++){const f=F(w[i],w[i-1]),L=f.long,g=q=>land(...f.at(q,-3),0);use(stone(ROCK),()=>{const y=[g(L)+1.7,g(0)+1.7],o=[f.at(0),f.at(L),f.at(L,-.9),f.at(0,-.9)],h=Math.min(low(f),y[0]-6);k.quad(P(o[0],h),P(o[1],h),P(o[1],y[0]),P(o[0],y[1]));k.quad(P(o[2],h),P(o[3],h),P(o[3],y[1]),P(o[2],y[0]));k.quad(P(o[0],y[1]),P(o[1],y[0]),P(o[2],y[0]),P(o[3],y[1]))})}
    const g=F([-93.4,-81],[-90,-70]);wall(g,-10,[[g.at(5.4),-17.2,'pointed',4,5.2,1.2,'open']],{...stone(OLD),y0:-22});const h=F(g.at(g.long,-1.2),g.at(0,-1.2));wall(h,-10,[[h.at(h.long-5.4),-17.2,'pointed',4,5.2,1.2,'open']],{...stone(OLD),y0:-22});use(stone(OLD),()=>{k.solid([g.at(0),g.at(g.long),g.at(g.long,-1.2),g.at(0,-1.2)],-10.1,-9.9);for(let q=.7;q<g.long;q+=2)k.solid([g.at(q-.55),g.at(q+.55),g.at(q+.55,-.6),g.at(q-.55,-.6)],-9.9,-8.7)})
    // The way itself.
    const way=[[-96,-74],[-92,-76.6],[-82,-81.5],[-70,-84],[-50,-88.6],[-38,-93],[-26,-96],[-11,-98],[5,-98.6],[18,-97],[28,-90],[37.6,-78.6],[43.4,-67],[43.6,-57],[38.6,-47],[33,-37],[21,-24.6],[8,-19.4],[-4,-19.6],[-16,-24.4],[-28,-33]];use({ink:'#8b8a86',kind:PAVING,loose:true},()=>{for(let i=1;i<way.length;i++){const f=F(way[i-1],way[i]),c=Math.ceil(f.long/3);for(let j=0;j<c;j++)up([[j,2],[j+1,2],[j+1,-2],[j,-2]].map(([q,o])=>{const [x,z]=f.at(q*f.long/c,o);return [x,Math.max(ground(x,z),ground(...f.at(q*f.long/c)))+.12,z]}))}})
  }

  item(['Old hall','Steinernes Haus'],['The north-west side keeps the oldest walls of the castle, from the 12th and 15th centuries. Groups of three round-headed windows, a lean-to and strong piers mark it. A Gothic oriel hangs on its narrow side.','Im Nordwesten stehen die ältesten Mauern des Schlosses, aus dem 12. und 15. Jahrhundert. Gruppen von drei Rundbogenfenstern, ein Anbau und starke Pfeiler prägen sie. An der Schmalseite hängt ein gotischer Erker.'],hall)
  item(['North front','Nordfront'],['The side towards the town is the richest one: windows under hoods, a balcony below a canopy with pinnacles, two rows of spiked dormers and stepped gables with round chimneys.','Die Seite zur Stadt ist die reichste: Fenster unter Hauben, ein Balkon unter einem Baldachin mit Fialen, zwei Reihen spitzer Gauben und Treppengiebel mit runden Schornsteinen.'],carved)
  item(['Gate tower','Torturm'],['Behind the portal the way climbs into the inner court. Above it lie two tall windows, a carved frieze and a steep roof between two hanging turrets.','Hinter dem Portal steigt der Weg in den inneren Hof. Darüber liegen zwei hohe Fenster, ein geschnittener Fries und ein steiles Dach zwischen zwei hängenden Türmchen.'],gatehouse)
  item(['New house','Neues Haus'],['The wing beside the gate looks over the terrace. An oriel tower of five sides rises through all its storeys.','Der Flügel neben dem Tor blickt über die Terrasse. Ein fünfseitiger Erkerturm steigt durch alle Geschosse.'],newHouse)
  item(['Summer wing','Sommerbau'],['Count Ernst had this wing built between 1671 and 1676, when the castle became a residence. It follows the bend of the hilltop: dark boards outside, painted half-timbering towards the court.','Graf Ernst ließ diesen Flügel zwischen 1671 und 1676 bauen, als aus der Burg ein Wohnschloss wurde. Er folgt der Biegung der Kuppe: außen dunkle Bretter, zum Hof buntes Fachwerk.'],summer)
  item(['Old court house','Hofstubenhaus'],['The half-timbered house in the court stands on older walls of stone. A stone with arms names the year 1494, Count Heinrich and his wife Sophie of Württemberg.','Das Fachwerkhaus im Hof steht auf älteren Mauern aus Stein. Ein Wappenstein nennt das Jahr 1494, Graf Heinrich und seine Frau Sophie von Württemberg.'],oldHouse)
  item(['Palace church','Schlosskirche'],['The church of Saint Pantaleon and Saint Anne was built between about 1870 and 1880. Buttresses with pinnacles surround its apse, a copper spire stands on the ridge.','Die Kirche St. Pantaleon und Anna entstand etwa von 1870 bis 1880. Strebepfeiler mit Fialen umgeben ihren Chor, ein Dachreiter aus Kupfer steht auf dem First.'],church)
  item(['Keep','Bergfried'],['The main tower got its present shape in the 1870s. It carries a clock towards the court, a walk behind battlements and a round lookout.','Der Hauptturm erhielt seine heutige Gestalt in den 1870er Jahren. Er trägt eine Uhr zum Hof, einen Wehrgang hinter Zinnen und einen runden Ausguck.'],keep)
  item(['East wing','Ostflügel'],['Two pointed arches lead from the inner court to the eastern forecourt. Windows of three lights look down from above them.','Zwei Spitzbogen führen vom inneren Hof zum östlichen Vorhof. Darüber blicken dreiteilige Fenster herab.'],east)
  item(['Lower houses','Vorbauten'],['A house under climbing leaves and one clad in slate stand before the south side, where visitors arrive.','Ein Haus unter Kletterpflanzen und eines mit Schiefer stehen vor der Südseite, wo die Besucher ankommen.'],forebuildings)
  item(['Ring wall and towers','Ringmauer und Türme'],['The ring wall carries the way around the castle. The round Hausmann tower goes back to the 14th century and was altered in the 19th.','Die Ringmauer trägt den Weg um das Schloss. Der runde Hausmannsturm geht auf das 14. Jahrhundert zurück und wurde im 19. verändert.'],rampart)
  item(['Terrace','Terrasse'],['The great terrace on its bastion of pale stone was built between 1861 and 1883. It looks over the town and to the Brocken.','Die große Terrasse auf ihrer Bastion aus hellem Stein entstand zwischen 1861 und 1883. Sie blickt über die Stadt und zum Brocken.'],terrace)
  court();item(['Houses by the castle','Häuser am Schloss'],['Workshops, stables and homes of the court line the way that climbs around the castle.','Werkstätten, Ställe und Wohnungen des Hofes säumen den Weg, der um das Schloss hinaufführt.'],village)

  const tree=(x,z,h,ink)=>p.tree(x,z,{h,ink})
  for(const [x,z,h] of [[-22,-15,9],[-29,-22,8],[-15,-13.5,8],[-60,-66,9],[-54,-73,8],[-66,-70,10],[-74,-72,9],[-44,-82,8],[40,-26,9],[36,-28,7],[-88,-40,7],[-84,-90,10],[-50,4,9],[-46,-3,8],[-42,8,10],[-54,10,9],[-60,2,10],[-70,-106,9],[-90,-100,8]])tree(x,z,h,'#5b733b')
  for(let i=0;i<26;i++){const x=-44+i*3.9+i%3,z=27+Math.sin(i*1.9)*5-Math.abs(i-13)*.9-(i>16?(i-16)*2.4:0);tree(x,z,7+i*5%5,['#55703a','#647d41','#4b6535'][i%3])}
  for(const [x,z,t,c] of [[-40,-46,60,'#46607a'],[-38.6,-45.4,240,'#8a3d34'],[-50,-26,190,'#5a5f70'],[-61,-26,250,'#6a7a42'],[-35,-41,85,'#b08a3a']])p.person(x,z,t,{y:0,coat:c})
}

export const castle=inValley(town,{river:-110,ground:'#7a8456',roofs:[['#b45b3e',TILES],['#a3513a',TILES],['#bd6646',TILES],['#94503c',TILES],['#55585f',SLATE]]},{
  id:'wernigerode',name:['Wernigerode Castle','Schloss Wernigerode'],place:['Wernigerode, Saxony-Anhalt','Wernigerode, Sachsen-Anhalt'],spot:[10.795,51.83],near:30,zero:342,office:'ie',park:160,reach:210,
  look:{wall:[GOLDEN,RUBBLE],trim:TRIM,roof:[SLATES,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[232,36],level:[[[[-190,-220],[-190,120],[160,120],[160,-220]],land]],clear:(x,z)=>within(GLADE,x,z)||Math.hypot(x,z-50)<19,mini:{view:[[-10,8,-50],214,24,215],foot:-5},table:[-12,-52,88,214],more,
  about:['The ground plan follows the map of today. Heights and most windows were measured in aerial and ground photographs whose cameras were solved together with that plan, to about half a metre. No usable open survey of the hill was at hand: the levels of roads, gardens and slopes are read from the same photographs. Estimated are parts that no photograph shows well, above all the lower court walls, the east side of the church and the details of the outbuildings. Carving is simplified.','Der Grundriss folgt der heutigen Karte. Höhen und die meisten Fenster wurden in Luft- und Bodenaufnahmen gemessen, deren Kameras zusammen mit diesem Plan berechnet wurden, auf etwa einen halben Meter genau. Eine nutzbare offene Vermessung des Berges lag nicht vor: Die Höhen von Wegen, Gärten und Hängen sind aus denselben Fotos gelesen. Geschätzt ist, was kein Foto gut zeigt, vor allem die unteren Hofwände, die Ostseite der Kirche und die Einzelheiten der Nebengebäude. Der Bauschmuck ist vereinfacht.'],
  stages:[[2025,['Today','Heute'],['The castle as Carl Frühling rebuilt it, with its ring wall, terrace and the houses along the way.','Das Schloss, wie Carl Frühling es umbaute, mit Ringmauer, Terrasse und den Häusern am Weg.']]],
  home:[[-14,9,-50],222,19,150],
  sights:[[['North front','Nordfront'],[-7,15,-84],352,8,46,undefined,[318,30]],[['Keep','Bergfried'],[4.9,38,-57],236,14,50],[['Inner court','Innerer Hof'],[-6,12,-58],196,60,44],[['Terrace','Terrasse'],[-46,4,-38],246,16,62],[['Church','Schlosskirche'],[12,18,-78],52,14,46,undefined,[85,34]],[['Half-timbered house','Fachwerkhaus'],[-6.5,14.5,-66.5],242,4,13],[['From the town','Von der Stadt'],[-10,8,-60],325,6,190,undefined,[285,24]]],
  story:[
    ['Counts named after Wernigerode are first recorded in 1121. Their castle stood on the hill Agnesberg above the town. After they died out in 1429 the counts of Stolberg inherited it.','Grafen, die sich nach Wernigerode nannten, sind zuerst 1121 belegt. Ihre Burg stand auf dem Agnesberg über der Stadt. Als sie 1429 ausstarben, erbten die Grafen zu Stolberg.'],
    ['Late Gothic houses followed around 1500, and between 1519 and 1527 the outer ring wall with its gate. After the Thirty Years’ War Count Ernst zu Stolberg-Wernigerode turned the castle into a baroque residence from 1671 to 1676.','Um 1500 kamen spätgotische Häuser hinzu, zwischen 1519 und 1527 die äußere Ringmauer mit ihrem Tor. Nach dem Dreißigjährigen Krieg machte Graf Ernst zu Stolberg-Wernigerode die Burg von 1671 bis 1676 zu einem barocken Wohnschloss.'],
    ['Count Otto, later vice chancellor under Bismarck, had it rebuilt from 1862 to 1885 by his architect Carl Frühling. Terrace, keep, church and the carved north front date from these years. The emperors Wilhelm I and Wilhelm II were guests here.','Graf Otto, später Vizekanzler unter Bismarck, ließ es von 1862 bis 1885 durch seinen Baumeister Carl Frühling umbauen. Terrasse, Bergfried, Kirche und die reiche Nordfront stammen aus diesen Jahren. Die Kaiser Wilhelm I. und Wilhelm II. waren hier zu Gast.'],
    ['The family first opened rooms to visitors in the 1930s. After 1945 it was dispossessed, and since 1949 the castle has been a museum. It shows how German nobility lived in the 19th century.','In den 1930er Jahren öffnete die Familie erstmals Räume für Besucher. Nach 1945 wurde sie enteignet, seit 1949 ist das Schloss Museum. Es zeigt, wie deutscher Adel im 19. Jahrhundert lebte.']],
  sources:[['Burgenarchiv: Burg Wernigerode','https://www.burgenarchiv.de/burg_wernigerode_in_sachsen-anhalt'],['Schloss Wernigerode','https://www.schloss-wernigerode.de/'],['Von Ort zu Ort: Wernigerode','https://vonortzuort.reisen/deutschland/sachsen-anhalt/harz-sachsen-anhalt/wernigerode/']]
})
