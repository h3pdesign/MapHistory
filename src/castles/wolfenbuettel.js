import {surveyed} from './survey.js'
import {axes,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs from the ground and the air; plan and roofs after the surface model of Lower Saxony, windows after a camera solved on an
// aerial photograph with that model. x to the east, z to the south; heights are metres over 77, the level of the square and of the court.
const FRAME='#c6bbab',GREY='#a69c8f',PALE='#dcd3c4',RED='#94564c',ROSE='#b27a70',ROOF='#94604c',BRIGHT='#c0664a',DEEP='#a4523c',LEAD='#6f757b',WHITE='#efeee8',SASH='#f5f4ef',SAND='#c9b28e',COBBLE='#a39b90'
const P=(x,z)=>[x,z],RIDGE=21.9,EAVE=14.7
/** Storeys: sill and height of the windows. */
const ROWS=[[2.6,2.7],[7.4,3.1],[12.5,1.95]],YARD=[[1.7,2.7],[6.9,2.6],[11.9,2]]
/** Corners of the outer walls from the gate front round by the river, corners of the court, ends of the ridges. */
const A=[56.5,-5.8],B=[39.7,-20.7],C=[-.4,-37.8],D=[-28.5,-30.3],E=[-45.6,-21.6],E2=[-43.3,-16.6],Fo=[-54.3,-9.4],G=[-37.3,16.5],G2=[-38.8,19.8],H=[-4.1,37.7],H2=[-2.9,35.6],I=[10,41.1],J=[20.4,46.5],K=[31.6,29.5],K2=[29.1,27.5]
const c1=[-24.5,.9],c2=[-2.3,-15],c3=[28.5,-.6],c4=[6.8,24.6],c5=[1.6,19.2],c6=[-22.4,5.3],MID=[1,3]
const X=[37,-4],RA=[33.6,-10.5],RB=[32,-24.1],RN=[-1.9,-26.3],RD=[-24,-16],V=[-43.2,-5.9],WN=[-48.3,-13],WS=[-31.5,12.6],SA=[-31.2,12.6],SB=[-4.6,26.4],RS=[8,35.3],RT=[-3.4,29.8],R1=[14.2,27.8]
/** Axes of the gate front: a along it to the right from K2, b out to the square; and of the tower. */
const T=axes(P,K2,[.772,.635]),TOWER=[30,-10.4]

function more(k,ground,p){
  const m=carpenter(k,{stone:PALE,trim:PALE,roof:ROOF,bar:SASH}),{loose,block,arch,figure,vase}=m
  const {item,solid,wall,plane,tube,ridge,bell,vane,band,win}=wings(k,m,P,{wall:FRAME,trim:FRAME,tile:ROOF,slate:LEAD,copper:LEAD,casement:SASH,door:'#5c4a40',chimney:'#9a5a47',kind:PLASTER})
  /** The face between two places that looks away from the middle of the court, or into it. */
  const side=(a,b,inside=false)=>{let f=F(a,b);const o=[(a[0]+b[0])/2-MID[0],(a[1]+b[1])/2-MID[1]];if((f.n[0]*o[0]+f.n[1]*o[1]>0)===inside)f=F(b,a);const [x,z]=f.at(0),own=Math.hypot(x-a[0],z-a[1])<.01;f.of=t=>own?t:f.long-t;return f}
  const lid=(q,y,ink,kind,low=.5)=>k.using({ink,kind,loose:true},()=>k.solid(q,y-low,y,{under:false}))
  const slope=(a,b,c,d,ink=ROOF)=>{plane([a,b,c],ink,TILES);if(d)plane([a,c,d],ink,TILES)},at=(q,y)=>[...q,y]
  const out=(q,o)=>{const d=Math.hypot(q[0]-MID[0],q[1]-MID[1]);return [q[0]+(q[0]-MID[0])/d*o,q[1]+(q[1]-MID[1])/d*o]}
  /** A window in the timber frame: white casement, red boards beside and below it. */
  const light=(f,c,[y,h],{w=1.42,red=RED,panel=true,kind='rect'}={})=>{
    loose(red,PLAIN,()=>{for(const e of [-1,1])block(f,c+e*(w/2+.1)-.1,c+e*(w/2+.1)+.1,y-.05,y+h,.05);if(panel)block(f,c-w/2-.2,c+w/2+.2,y-.95,y-.12,.05)});loose(PALE,PLAIN,()=>block(f,c-w/2-.22,c+w/2+.22,y-.12,y,.12))
    return win(f,c,y,h,{n:1,w,cross:true,lead:false,frame:false,kind,deep:.18,rail:h>2.3?.66:.55})
  }
  /** Posts between the windows and bands between the storeys; n axes, or the places of the axes. */
  const front=(f,axis,{eave=EAVE,ink=FRAME,red=RED,low=-1.6,skip=()=>false,ops=[],rows=ROWS,foot=.25,posts=true,white=[]}={})=>{
    const q=(Array.isArray(axis)?axis:Array.from({length:axis},(_,i)=>f.long*(i+.5)/axis)).map(c=>f.of(c)).sort((a,b)=>a-b),post=[.24,...q.slice(1).map((c,i)=>(c+q[i])/2),f.long-.24]
    wall(f,foot,eave,[...rows.flatMap((r,j)=>q.flatMap((c,i)=>skip(j,c)?[]:light(f,c,r,{red}))),...ops],ink,PLASTER);if(low!==null)wall(f,low,foot,white,'#e4e1d9',PLASTER)
    if(posts)loose(ink===GREY?'#b3a99b':PALE,PLAIN,()=>{for(const [y0,y1] of [[foot,5.5],[6.2,10.85],[11.5,eave-.4]])for(const c of post){if(y0<8&&skip(y0<1?0:1,c))continue;block(f,c-.19,c+.19,y0,y1,.13);block(f,c-.25,c+.25,y1-.22,y1,.2)}})
    loose(PALE,PLAIN,()=>{for(const [y,h,o] of [[foot-.05,.25,.14],[5.5,.35,.2],[5.85,.35,.42],[10.85,.35,.2],[11.2,.3,.4],[eave-.42,.25,.25]])block(f,-o*.5,f.long+o*.5,y,y+h,o)});loose('#6d6259',PLAIN,()=>block(f,-.2,f.long+.2,eave-.17,eave-.03,.5))
  }
  const stack=(x,z,y,h=1.8,w=.6)=>{solid('#9a5a47',PLASTER,arc(x,z,w,-6,354,4),y-1.4,y+h);loose(PALE,PLAIN,()=>k.solid(arc(x,z,w+.12,-6,354,4),y+h-.2,y+h))}
  /** A dormer of slate with a white window, its front o metres behind the face. */
  const lucarne=(f,c,y,o,rise,w=1.35,h=1.6)=>{const g=f.part(c-w/2,c+w/2,-o),q=(a,d,t)=>spot(g,w/2+a,d,y+t),far=t=>-t/rise-.2
    loose(LEAD,WOOD,()=>block(g,0,w,y-.7,y+h,0,-h/rise));loose('#39424a',GLASS,()=>k.quad(q(-w*.32,.03,.2),q(w*.32,.03,.2),q(w*.32,.03,h-.15),q(-w*.32,.03,h-.15)));loose(SASH,PLAIN,()=>{for(const a of [-.36,0,.36])block(g,w/2+w*a-.06,w/2+w*a+.06,y+.1,y+h-.08,.08);for(const t of [.1,h*.6,h-.18])block(g,w*.12,w*.88,y+t,y+t+.1,.08)})
    loose('#5f656c',PLAIN,()=>{const t=h+w*.45,e=w/2+.2;k.quad(q(-e,.25,h-.05),q(0,.25,t),q(0,far(t),t),q(-e,far(h),h-.05));k.quad(q(e,.25,h-.05),q(e,far(h),h-.05),q(0,far(t),t),q(0,.25,t));k.polygon([q(-e,.23,h-.05),q(e,.23,h-.05),q(0,.23,t)])})}

  item(['Gate front','Torfront'],['The front of 1714 to 1716 looks like stone, but it is timber framing with a dressing of boards. It hides the older castle behind it.','Die Front von 1714 bis 1716 sieht nach Stein aus, ist aber Fachwerk mit einer Verkleidung aus Brettern. Sie verbirgt die ältere Burg dahinter.'],gateFront)
  item(['South pavilion','Südlicher Vorbau'],['Here the front steps forward to the moat.','Hier springt die Front zum Wassergraben vor.'],pavilion)
  item(['River wings','Flügel an der Oker'],['The long wings follow the bend of the water in blunt angles, as the walls of the old castle did.','Die langen Flügel folgen in stumpfen Winkeln dem Bogen des Wassers, wie einst die Mauern der alten Burg.'],river)
  item(['School side','Schulseite'],['A grammar school has used a part of the palace since the 19th century.','Einen Teil des Schlosses nutzt seit dem 19. Jahrhundert ein Gymnasium.'],school)
  item(['Inner court','Innenhof'],['Arcades after an Italian model came with the rebuilding of the 16th century. Red boards fill the frames of the later storeys.','Arkaden nach italienischem Vorbild kamen mit dem Wiederaufbau im 16. Jahrhundert. Rote Bretter füllen das Fachwerk der späteren Geschosse.'],court)
  item(['Hausmannsturm','Hausmannsturm'],['The tower was finished in 1613. It is 48 metres high; its watchman looked out for enemies and fires.','Der Turm wurde 1613 vollendet. Er ist 48 Meter hoch; sein Wächter hielt Ausschau nach Feinden und Feuer.'],tower)
  item(['Bridge with statues','Brücke mit Statuen'],['Figures of stone stand on the balustrades along the bridge and the moat.','Figuren aus Stein stehen auf den Balustraden an Brücke und Wassergraben.'],bridge)

  function gateFront(){
    const top=15.8,f=side(K2,A),q=Array.from({length:17},(_,i)=>1.75+i*2.455),g=f.of(20.9)
    front(f,q,{eave:top,ink:'#d6c9b9',red:ROSE,skip:(j,c)=>j===0&&Math.abs(c-g)<4.6||j===1&&Math.abs(c-g)<1.6,ops:[[f.at(g),.3,'round',2.6,4.5,4.5,'dark']],low:-2.6,foot:.3,white:[28.6,33.6,38.6].map(c=>[f.at(f.of(c)),-2.2,'round',3.4,2.1,1.6,'dark'])})
    loose('#e4e1d9',PLAIN,()=>{for(const c of [28.6,33.6,38.6])arch(f,f.of(c),-2.2,-1.8,1.75,.3,.12,10)})
    // The gate of sandstone: pairs of columns, an entablature, trophies and the arms of the duke above.
    loose('#c4bbab',ASHLAR,()=>{for(const e of [-1,1]){block(f,g+e*3.1-1.35,g+e*3.1+1.35,.2,5.4,.55);block(f,g+e*3.1-1.45,g+e*3.1+1.45,.2,1.5,.95)}block(f,g-4.5,g+4.5,5.4,6.2,.75);block(f,g-4.75,g+4.75,6.2,6.5,1.15)});loose(PALE,PLAIN,()=>{for(const e of [-1,1])for(const o of [2.3,3.9]){const [x,z]=f.at(g+e*o,.72);k.cone(x,z,.27,.23,1.5,4.9,12);k.solid(arc(x,z,.4,0,360,4),1.45,1.65);k.cone(x,z,.23,.4,4.8,5.25,10);k.solid(arc(x,z,.42,0,360,4),5.2,5.42)}arch(f,g,.3,3.5,1.32,.36,.35,12);block(f,g-.25,g+.25,4.6,5.4,.62)})
    for(const [o,h] of [[-4,1.9],[-2.2,1.5],[2.2,1.5],[4,1.9]]){const [x,z]=f.at(g+o,.6);figure(x,6.5,z,h,{ink:'#d8d1c3',turn:129.5,arm:Math.abs(o)>3,n:6})}
    loose(SAND,PLAIN,()=>{block(f,g-1.1,g+1.1,6.5,7.1,.4);k.solid(Array.from({length:14},(_,i)=>f.at(g+Math.cos(i*.4488)*1.05,.18+Math.max(0,Math.sin(i*.4488))*.3)),7.1,9.4);block(f,g-1.3,g+1.3,9.4,9.65,.4)});for(const [ink,w,h,o] of [['#a5803f',.52,.75,.5],['#8f4038',.4,.6,.54]])loose(ink,PLAIN,()=>{for(const e of [-1,1])k.polygon([[-1,1],[-1,-.2],[-.6,-.8],[0,-1.1],[.6,-.8],[1,-.2],[1,1]].map(([a,y])=>spot(f,g+e*.55+a*w,o,8.35+y*h)))});loose('#a5803f',PLAIN,()=>{block(f,g-.6,g+.6,9.65,9.9,.4);for(const a of [-.5,-.25,0,.25,.5])block(f,g+a-.07,g+a+.07,9.9,10.35-Math.abs(a)*.4,.34);for(const [a,b] of [[-.5,0],[0,.5]])k.beam(spot(f,g+a,.25,a?10.1:10.3),spot(f,g+b,.25,b?10.1:10.3),.1,.1)})
    // Three broad gables with a cartouche, figures and vases between them on the cornice.
    for(const [c,h,tip] of [[6.6,5,18.9],[20.9,6.3,19.5],[36,5.7,19.1]]){const u=f.of(c),n=f.part(u-h,u+h,.12);wall(n,top-.1,[[0,top-.1],[2*h,top-.1],[h,tip]],[],'#d6c9b9',PLASTER)
      loose(PALE,PLAIN,()=>{block(n,-.2,2*h+.2,top-.1,top+.2,.35);for(const e of [-1,1])k.beam(spot(n,h+e*(h+.3),.2,top+.1),spot(n,h,.2,tip+.15),.36,.3)})
      loose(ROSE,PLAIN,()=>{for(const e of [-1,1]){k.polygon((e<0?q=>q:q=>[...q].reverse())([[h+e*(h*.68),top+.45],[h+e*(h*.26),top+.45],[h+e*(h*.26),top+(tip-top)*.55]].map(([a,y])=>spot(n,a,.04,y))))}});loose(SAND,PLAIN,()=>{k.solid(Array.from({length:12},(_,i)=>n.at(h+Math.cos(i*.5236)*.75,.05+Math.max(0,Math.sin(i*.5236))*.25)),top+.5,top+1.9);block(n,h-.55,h+.55,top+1.9,top+2.15,.25)})
      const back=y=>-(y-top)/.6-.4,q=(a,d,y)=>spot(n,h+a,d,y);k.using({ink:ROOF,kind:TILES,loose:'roof'},()=>{for(const e of [-1,1]){const l=[q(e*(h+.3),.4,top+.1),q(0,.4,tip+.3),q(0,back(tip+.3),tip+.3),q(e*(h+.3),back(top+.2),top+.1)];k.polygon(e<0?l:l.reverse())}})}
    for(const [c,h,o] of [[.7,2.1,1],[12.2,2.2,1],[13.7,2.2,-1],[27.9,2.2,1],[29.5,2.2,-1],[42.4,2.1,-1]]){const [x,z]=f.at(f.of(c),.05);loose(PALE,PLAIN,()=>block(f,f.of(c)-.5,f.of(c)+.5,top,top+.75,.45,-.5));figure(x,top+.75,z,h,{ink:WHITE,turn:129.5,arm:o>0,n:6})}for(const c of [13,28.7]){const [x,z]=f.at(f.of(c),.05);loose(PALE,PLAIN,()=>block(f,f.of(c)-.35,f.of(c)+.35,top,top+.6,.35,-.4));vase(x,top+.6,z,1.3,{ink:WHITE})}
    for(const c of [2.6,14.6,29.9])lucarne(f,f.of(c),16.9,1.9,.6)
    slope(at(out(K2,.3),top),at(out(A,.5),top),at(X,RIDGE),at(R1,RIDGE));slope(at(c3,EAVE),at(c4,EAVE),at(RS,RIDGE),at(X,RIDGE),DEEP);ridge(RS,X,RIDGE,P,'#6b6560');for(const [a,b] of [[14.6,-10.7],[.8,-11.2]])stack(...T.P(a,b),21.7)
  }

  function pavilion(){
    const e=15.2,f=side(J,K),s=side(K,K2),t=side(I,J),v=side(H2,I);front(f,8,{eave:e,low:-2.6,white:[2.6,17.6].map(c=>[f.at(f.of(c)),-2.1,'round',3.2,1.9,1.4,'dark'])});const w=F(K,K2),g=w.n[0]*.635-w.n[1]*.772>0?w:F(K2,K);g.of=u=>u;front(g,1,{eave:e});front(t,4,{eave:e,ink:GREY});front(v,5,{eave:14.4,ink:GREY})
    const o=q=>at(out(q,.45),e);slope(o(J),o(K),at(R1,RIDGE));slope(o(K),at(K2,e),at(R1,RIDGE));slope(o(I),o(J),at(R1,RIDGE),at(RS,RIDGE));for(const c of [5.6,14.4])lucarne(f,f.of(c),16.9,2.2,.62)
    // The short wing beside it, higher than its neighbour.
    slope(at(out(H2,.4),14.4),at(out(I,.4),14.4),at(RS,RIDGE),at(RT,RIDGE),BRIGHT);slope(at(c5,EAVE),at(c4,EAVE),at(RS,RIDGE),at(RT,RIDGE),DEEP);ridge(RT,RS,RIDGE,P,'#6b6560');solid('#a4553d',PLASTER,arc(11,39.6,.95,28,388,4),13,23.6);loose(PALE,PLAIN,()=>k.solid(arc(11,39.6,1.1,28,388,4),23.3,23.6))
    gableEnd(H2,RT,c5,14.4,RIDGE,EAVE)
  }
  /** The upright end of a roof over a lower one: foot, tip and other foot. */
  function gableEnd(a,b,c,ya,yb,yc,ink='#b0a596'){k.using({ink,kind:PLASTER,loose:true},()=>{const l=[[a[0],ya,a[1]],[b[0],yb,b[1]],[c[0],yc,c[1]],[c[0],yc-3,c[1]],[a[0],ya-3,a[1]]];k.polygon(l);k.polygon([...l].reverse())})}

  function river(){
    front(side(A,B),9,{eave:15.2,low:-2.6,white:[3,8,13].map(c=>[side(A,B).at(side(A,B).of(c)),-2.2,'round',3,2,1.4,'dark'])});const long=side(B,C);front(long,17,{ink:GREY,low:-2.6,white:[6.4,11.5,16.7,24.4,32,37.2].map(c=>[long.at(long.of(c)),-2.2,'round',3,2,1.4,'dark'])});front(side(C,D),11,{ink:GREY,low:-2.6});front(side(D,E),7,{ink:GREY})
    const o=(q,y=EAVE)=>at(out(q,.45),y);slope(o(A,15.3),o(B,15),at(RA,RIDGE),at(X,RIDGE));slope(o(B,15),o(RB),at(RA,RIDGE));slope(o(RB),o(C),at(RN,RIDGE),at(RA,RIDGE));slope(o(C),o(D),at(RD,RIDGE),at(RN,RIDGE),DEEP);slope(o(D),o(E),at(V,RIDGE),at(RD,RIDGE),DEEP)
    slope(at(c2,EAVE),at(c3,EAVE),at(X,RIDGE),at(RN,RIDGE),BRIGHT);slope(at(c1,EAVE),at(c2,EAVE),at(RN,RIDGE),at(RD,RIDGE),BRIGHT);slope(at(c1,EAVE),at(RD,RIDGE),at(V,RIDGE),null,BRIGHT)
    for(const [a,b] of [[X,RA],[RA,RN],[RN,RD],[RD,V]])ridge(a,b,RIDGE,P,'#6b6560');loose(LEAD,PLAIN,()=>{for(const [a,b,y] of [[A,X,15.4],[RB,RA,14.8],[C,RN,14.8]]){const q=out(a,.45);k.beam([q[0],y,q[1]],[b[0],RIDGE+.05,b[1]],.3,.16)}})
    for(const [x,z] of [[13.4,-19.4],[25.6,-14]])stack(x,z,21.6);stack(10.2,-25.6,18.4,4.6,.55)
    // The end of this wing over the lower corner, and the stair of the school beside the old gable.
    gableEnd(E,V,E2,EAVE,RIDGE,EAVE);const f=side(E,E2);wall(f,-1.6,EAVE,[[f.at(f.long/2),1.6,'rect',1.2,2.4,.3,'pane'],[f.at(f.long/2),7.4,'rect',1.2,2.4,.3,'pane']],GREY,PLASTER)
  }

  function school(){
    const y=16.6,t=23.3,w=side(Fo,G),n=side(E2,Fo),s=side(G2,H);front(w,10,{eave:y,ink:GREY,rows:[[2.6,2.7],[7.8,2.9],[13.1,2]]});front(s,14,{ink:GREY})
    // The gable of old stone towards the river.
    wall(n,-1.6,[[0,-1.6],[n.long,-1.6],[n.long,y],[n.long/2,t],[0,y]],[[3.4,2.4],[6.6,2.4],[9.7,2.4],[3.4,7.6],[6.6,7.6],[9.7,7.6],[4.4,12.6],[8.7,12.6],[6.5,17.6]].flatMap(([c,h])=>win(n,c,h,h>17?1.4:1.9,{n:1,w:1,cross:true,lead:false,deep:.2})),'#aaa496',ASHLAR);loose('#7d6f63',PLAIN,()=>{for(const [a,b] of [[-.3,n.long/2],[n.long+.3,n.long/2]])k.beam(spot(n,a,.1,y-.1),spot(n,b,.1,t+.1),.35,.25)})
    loose('#6d7478',PLAIN,()=>{for(let i=0;i<3;i++){const h=.4+i*5;block(n,n.long-4.4,n.long-.6,h+4.6,h+4.75,2.4);for(let j=0;j<12;j++)block(n,n.long-4.4+j*.3,n.long-4.1+j*.3,h+j*.38,h+j*.38+.08,1.2,.1)}for(const a of [4.4,2.5,.6])for(const o of [.2,2.3]){const [x,z]=n.at(n.long-a,o);k.beam([x,-1.4,z],[x,16,z],.12,.12)}})
    const o=q=>at(out(q,.45),y);slope(o(Fo),o(G),at(WS,t),at(WN,t),BRIGHT);slope(at(E2,y),at(c1,EAVE),at(WS,t),at(WN,t),DEEP);slope(at(c1,EAVE),at(c6,EAVE),at([-25.7,8.7],16),at(WS,t),DEEP);ridge(WN,WS,t,P,'#6b6560');gableEnd(G,WS,[-25.7,8.7],y,t,16)
    wall(side(G,G2),-.5,y,[],GREY,PLASTER);slope(at(out(G2,.45),EAVE+.2),at(out(H,.45),EAVE+.2),at(SB,19.8),at(SA,19.8),BRIGHT);slope(at(c6,EAVE),at(c5,EAVE),at(SB,19.8),at(SA,19.8),DEEP);slope(at(c6,EAVE),at(SA,19.8),at([-26.6,10],16.4),null,DEEP);ridge(SA,SB,19.8,P,'#6b6560');stack(-10.4,22.8,19.4);wall(side(H,H2),0,EAVE,[],GREY,PLASTER)
    // The hall before the entrance to the school.
    lid([[-10.2,41],[-3.4,44.4],[-1.4,40],[-8.2,36.8]],4.3,'#7d8286',PLAIN,.35);loose('#5d666c',GLASS,()=>k.solid([[-9.8,40.8],[-3.6,43.9],[-1.9,40.1],[-8,37]],.2,4))
  }

  function court(){
    lid([c1,c2,c3,c4,[4.6,21.9],[2.1,19.5],c6],.32,COBBLE,PAVING,.6)
    const yard=(a,b,axis,{twin=false,gates=[],arcade=false,skip=()=>false}={})=>{const f=side(a,b,true),q=axis.map(c=>f.of(c)).sort((x,y)=>x-y),ink='#b57f73',post=[.22,...q.slice(1).map((c,i)=>(c+q[i])/2),f.long-.22],gate=c=>gates.some(g=>Math.abs(f.of(g)-c)<1.6)
      const low=arcade?q.flatMap(c=>gate(c)?[]:[[f.at(c),.35,'round',Math.min(2.5,f.long/axis.length-.75),3.9,2.6,'dark']]):q.flatMap(c=>gate(c)||skip(c)?[]:light(f,c,YARD[0],{w:1.55,panel:false,kind:'round'}))
      wall(f,.2,EAVE,[...q.flatMap(c=>twin?[-.72,.72].flatMap(e=>light(f,c+e,YARD[2],{w:1.12})):light(f,c,YARD[2],{w:1.5})),...q.flatMap(c=>skip(c)?[]:light(f,c,YARD[1],{w:1.6})),...low,...gates.map(g=>[f.at(f.of(g)),.3,'round',2.7,4.1,4,'dark'])],ink,PLASTER)
      loose(SAND,PLAIN,()=>{for(const c of post){block(f,c-.2,c+.2,.3,4.7,.22);block(f,c-.17,c+.17,5.9,9.9,.16);block(f,c-.15,c+.15,11.3,14.2,.12);for(const y of [4.7,9.9]){block(f,c-.24,c+.24,y,y+.35,.36);block(f,c-.24,c+.24,y+.35,y+.65,.55)}}for(const c of q)if(arcade||gate(c))arch(f,c,.35,2.95,arcade?Math.min(1.25,f.long/axis.length/2-.37):1.35,.24,.14,10)})
      loose(FRAME,PLAIN,()=>{for(const [y,h,o] of [[5.35,.4,.6],[10.55,.4,.6],[14.2,.25,.3]])block(f,0,f.long,y,y+h,o)});loose('#6d6259',PLAIN,()=>block(f,0,f.long,EAVE-.2,EAVE-.03,.5));return f}
    yard(c6,c5,[2.6,6.2,9.8,13.4,17,20.6,24.2],{gates:[9.8]});yard(c1,c2,[1.7,4.7,7.8,10.8,13.8,16.8,19.8,22.8,25.6],{twin:true,gates:[19.8,22.8]});yard(c2,c3,Array.from({length:10},(_,i)=>1.75+i*3.39),{twin:true,arcade:true});yard(c3,c4,Array.from({length:10},(_,i)=>1.65+i*3.33),{twin:true,arcade:true});yard(c4,c5,[2,5.4])
    const w=side(c6,c1,true);yard(c6,c1,[1.25,3.65],{twin:false,skip:c=>c>w.of(2.5)===(w.of(3)>w.of(2))})
    // The box on the first floor in the north-west corner, under a roof of lead.
    const b=side(c1,c6,true),q=[b.at(b.of(.2),0),b.at(b.of(2.9),0),b.at(b.of(2.9),2.7),b.at(b.of(.2),2.7)],mid=q.reduce((s,a)=>[s[0]+a[0]/4,s[1]+a[1]/4],[0,0]);for(let i=1;i<4;i++){const a=q[i],d=q[(i+1)%4];let f=F(a,d);if((f.at(f.long/2)[0]-mid[0])*f.n[0]+(f.at(f.long/2)[1]-mid[1])*f.n[1]<0)f=F(d,a);wall(f,5.2,10.3,[-.62,.62].flatMap(e=>light(f,f.long/2+e,[6.6,2.6],{w:1,panel:false})),RED,PLASTER);loose(PALE,PLAIN,()=>{block(f,-.05,f.long+.05,5.1,5.4,.12);block(f,-.05,f.long+.05,10.1,10.35,.25)});plane([[...a,10.35],[...d,10.35],[...b.at(b.of(1.5),0),11.9]],'#8d949a',SLATE)}lid(q,5.2,RED,PLASTER,.2)
    // Stair turret above the corner: eight sides, a dome of lead.
    const t=[-26.7,9.9];k.using({ink:'#b57f73',kind:PLASTER},()=>k.solid(arc(...t,2,22.5,382.5,8),14.5,19.4,{openings:[45,90,135,180,0].map(a=>[a,17.3,'rect',.95,1.3,.2,'pane'])}));loose(PALE,PLAIN,()=>{k.solid(arc(...t,2.15,22.5,382.5,8),16.8,17.05);k.solid(arc(...t,2.3,22.5,382.5,8),19.2,19.5)});bell(t,[[2.6,19.4],[2.45,20],[2.1,20.9],[1.4,21.7],[.5,22.3],[.12,22.7],[.06,23.8]],LEAD,8);lucarne(side(c1,c6,true),2.6,16.4,1.6,.6,1.3,1.5)
    // Lime trees in the middle, and visitors.
    for(const [x,z,h] of [[4.2,-5.4,10.5],[5.4,3,11.5],[1,-1,9.5]])p.tree(x,z,{y:.3,h,kind:'round',ink:'#557038'});for(const [x,z,a,c] of [[-8,2,40,'#46607a'],[-7,3,210,'#8a3d34'],[12,6,300,'#5a5f70'],[-14,1,100,'#b08a3a']])p.person(x,z,a,{coat:c,y:.33})
  }

  function tower(){
    const [a0,b0]=TOWER,h=3.75,ring=r=>[[a0-r,b0-r],[a0+r,b0-r],[a0+r,b0+r],[a0-r,b0+r]].map(q=>T.P(...q)),mid=T.P(a0,b0),four=r=>[T.W('s',a0-r,a0+r,b0+r),T.W('e',b0-r,b0+r,a0+r),T.W('n',a0-r,a0+r,b0-r),T.W('w',b0-r,b0+r,a0-r)]
    for(const f of four(h)){const c=f.long/2;wall(f,14,25,[[f.at(c),17.2,'rect',.95,1.1,.3,'pane'],...[-.85,0,.85].map(o=>[f.at(c+o),21,'rect',.42,1.6,.35,'dark'])],WHITE,PLASTER);loose(PALE,PLAIN,()=>{for(let i=0;i<7;i++){const u=.3+i*(f.long-.6)/6;block(f,u-.15,u+.15,24.2,24.7,.8);block(f,u-.12,u+.12,23.8,24.2,.4)}});loose('#d9d6cd',PLAIN,()=>block(f,-1,f.long+1,24.7,25,1))}
    loose('#5d6468',PLAIN,()=>{const q=ring(h+.85);for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];for(const y of [25.55,26.15])k.beam([a[0],y,a[1]],[b[0],y,b[1]],.07,.07);for(let j=0;j<14;j++){const t=j/14,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;k.beam([x,25,z],[x,26.2,z],.05,.05)}}})
    for(const f of four(3.25))wall(f,24.9,29.7,[-1,0,1].map(o=>[f.at(f.long/2+o),26.3,'rect',.5,1.9,.3,'dark']),WHITE,PLASTER);loose('#cfccc3',PLAIN,()=>k.solid(ring(3.5),29.5,29.85))
    // Four gables with the clock, scrolled at the sides, before a steep roof of slate.
    for(const f of four(3)){const c=f.long/2,l=[[1.75,29.8],[1.75,33.6],[1.9,33.8],[1.45,34.3],[1.3,35.1],[.8,35.5],[.72,36.2],[.3,36.6],[.14,37.6],[0,37.8]];k.using({ink:'#e2ddd0',kind:PLASTER},()=>{const q=l.flatMap(([w,y])=>w?[[c+w,y]]:[[c,y]]).concat([...l].reverse().filter(([w])=>w).map(([w,y])=>[c-w,y])),p3=q.map(([u,y])=>spot(f,u,0,y)),p4=q.map(([u,y])=>spot(f,u,-.5,y));k.polygon(p3);k.polygon([...p4].reverse());for(let i=0;i<q.length;i++){const j=(i+1)%q.length;k.quad(p3[j],p3[i],p4[i],p4[j])}})
      loose('#c9b896',PLAIN,()=>{block(f,c-1.85,c+1.85,33.5,33.75,.15);for(const e of [-1,1]){block(f,c+e*1.55-.18,c+e*1.55+.18,29.9,33.5,.12);k.cone(...f.at(c+e*1.7,-.2),.18,.03,33.8,35.1,6)}});const disc=(r,o,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>spot(f,c+Math.cos(i*.31416)*r,o,31.8+Math.sin(i*.31416)*r))));disc(1.25,.05,'#c9a04a');disc(1.1,.08,'#26292c');loose('#d9ac4d',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236;k.beam(spot(f,c+Math.cos(a)*.8,.11,31.8+Math.sin(a)*.8),spot(f,c+Math.cos(a)*1,.11,31.8+Math.sin(a)*1),.08,.06)}k.beam(spot(f,c,.12,31.8),spot(f,c+.3,.12,32.6),.09,.06);k.beam(spot(f,c,.12,31.8),spot(f,c-.5,.12,31.5),.09,.06)})}
    const turn=(-(.772*180/Math.PI)*0)+50.6-45,oct=(r,o=turn+22.5)=>arc(...mid,r,o,360+o,8);bell(mid,[[2.95,29.8],[2.85,31.5],[2.6,34],[2.25,36],[2.05,36.9]],'#5d646b',8);k.using({ink:LEAD,kind:PLAIN,loose:true},()=>{k.solid(oct(2.15),36.8,37.4);k.solid(oct(2),39.3,39.7);for(const [x,z] of oct(1.6))k.beam([x,37.3,z],[x,39.4,z],.3,.3);k.solid(oct(1.1),37.3,39.4)})
    bell(mid,[[2.2,39.6],[1.95,40],[2.05,40.8],[1.9,41.9],[1.4,43],[.7,43.7],[.3,44.1],[.2,45],[.08,46.6]],'#5d646b',16);loose('#d2a63f',PLAIN,()=>{const [x,z]=mid;for(const [a,b,c,d] of [[.05,.36,46.3,46.6],[.36,.36,46.6,46.85],[.36,.05,46.85,47.15],[.05,.03,47.1,48.4]])k.cone(x,z,a,b,c,d,10);k.beam([x-.4,47.9,z],[x+.5,47.9,z+.1],.05,.35)})}

  function bridge(){
    const Q=(a,b)=>T.P(a,b),y=.32,l=15.3,r=24.8;lid([Q(l,-.2),Q(r,-.2),Q(r+.3,15.6),Q(l-.2,15.6)],y,COBBLE,PAVING,.8)
    for(const [s,a] of [['w',l],['e',r]]){const f=T.W(s,0,15,a);wall(f,-3,y,[3,7.6,12.2].map(b=>[f.at(f.of(b)),-2.5,'round',3.2,2.4,3.4,'dark']),'#b5ab9b',ASHLAR);loose(PALE,PLAIN,()=>{for(const b of [3,7.6,12.2])arch(f,f.of(b),-2.5,-1.7,1.65,.32,.1,10)})}
    /** A low balustrade from place to place with a statue on every pier. */
    const rail=(list,turn)=>{for(let i=0;i<list.length;i++){const q=Q(...list[i]),[x,z]=q;loose('#cfc7b7',ASHLAR,()=>{k.solid(arc(x,z,.62,-6,354,4),-1.5,1.35);k.solid(arc(x,z,.74,-6,354,4),1.35,1.5)});figure(x,1.5,z,1.95,{ink:'#e2ddd2',turn:turn+(i%3-1)*25,arm:i%2===1,n:7})
      if(i){const f=F(Q(...list[i-1]),q),n=Math.round(f.long/.42);loose('#cfc7b7',PLAIN,()=>{block(f,.4,f.long-.4,-1.4,.55,.18,-.18);block(f,.4,f.long-.4,1.1,1.27,.17,-.17)});loose(PALE,PLAIN,()=>{for(let j=1;j<n;j++){const [u,v]=f.at(f.long*j/n);k.cone(u,v,.06,.11,.55,.8,5,{under:false,over:false});k.cone(u,v,.11,.06,.8,1.1,5,{under:false,over:false})}})}}}
    rail([[l,1.6],[l,6],[l-.1,10.6],[l-.3,15.2],[9.4,15.7],[3.2,16.1],[-2.6,16.4]],110);rail([[r,1.6],[r,6],[r+.1,10.6],[r+.3,15.2],[31,14.8],[37,14.2],[43,13.6]],150)
    for(const [a,b,t,c] of [[18,8,300,'#46607a'],[19,9,120,'#8a3d34'],[22,5,310,'#5a5f70'],[21,20,130,'#6a7a42'],[17,22,90,'#b08a3a'],[20,3,310,'#3d4650']])p.person(...Q(a,b),t,{coat:c,y:b<15?y+.01:undefined})
    loose('#d9dadb',PLAIN,()=>{for(const [a,c] of [[1,'#6a55a0'],[4,'#d7e3ee'],[7,'#e8eef4']]){const [x,z]=Q(a,18);k.cone(x,z,.07,.04,0,7.6,6);k.using({ink:c,kind:PLAIN,loose:true},()=>k.beam([x+.05,5.6,z],[x+.95,5.6,z+.3],.04,3.4))}})
  }
}

const BARE=[A,B,C,D,E,Fo,G,G2,H,[-3,44.5],I,J,K,[58,-4]].map(([x,z])=>{const d=Math.hypot(x-MID[0],z-MID[1]);return [x+(x-MID[0])/d*1.6,z+(z-MID[1])/d*1.6]})
export const castle=surveyed({
  id:'wolfenbuettel',name:['Wolfenbüttel Palace','Schloss Wolfenbüttel'],place:['Wolfenbüttel, Lower Saxony','Wolfenbüttel, Niedersachsen'],spot:[10.52981,52.16274],zero:77,office:'ni',survey:300,reach:190,
  look:{wall:[FRAME,PLASTER],roof:['#a4583f'],without:BARE,windows:{wide:1.15,high:1.7,every:4.1,story:3.4}},level:[[[c1,c2,c3,c4,[4.6,21.9],c6],0]],clear:(x,z)=>within(BARE,x,z),
  more,sun:[140,42],woods:[300,.1],home:[[4,8,2],128,30,150],mini:{view:[[2,8,2],128,32,175],foot:-7},table:[2,3,66,128],
  stages:[[2025,['Today','Heute'],['The residence of the dukes of Brunswick-Wolfenbüttel, now museum and school.','Die Residenz der Herzöge von Braunschweig-Wolfenbüttel, heute Museum und Schule.']]],
  sights:[[['Gate front','Torfront'],[43,9,11],128,9,64],[['Gate','Schlosstor'],[42.5,5,11.5],128,6,24],[['Hausmannsturm','Hausmannsturm'],[40,33,-2.4],120,6,36],[['Inner court','Innenhof'],[-6,5,2],100,32,50],[['Corner box','Erker im Hof'],[-22,7,3],80,10,20],[['By the river','An der Oker'],[8,8,-32],10,20,95],[['Castle and town','Schloss und Stadt'],[0,0,0],150,34,330]],
  story:[
    ['Widekind of Wolfenbüttel had a moated castle in the marshes of the Oker in the 12th century. In 1432 it became the seat of the Guelph dukes.','Widekind von Wolfenbüttel hatte im 12. Jahrhundert eine Wasserburg in den Sümpfen der Oker. 1432 wurde sie Sitz der welfischen Herzöge.'],
    ['In the war of the Schmalkaldic League the castle was taken and ruined. It was built up again with arcades in the court after an Italian model. The tower was finished in 1613.','Im Krieg des Schmalkaldischen Bundes wurde die Burg erobert und zerstört. Beim Wiederaufbau erhielt der Hof Arkaden nach italienischem Vorbild. 1613 war der Turm fertig.'],
    ['From 1714 to 1716 the old walls got the front that stands today: timber framing dressed to look like stone, with 477 windows in even rows, some of them only painted.','Von 1714 bis 1716 erhielten die alten Mauern die heutige Front: Fachwerk, verkleidet wie Stein, mit 477 Fenstern in gleichen Reihen, einige davon nur aufgemalt.'],
    ['In 1753 and 1754 the dukes moved to Brunswick. The state rooms are now a museum, and a grammar school uses another part.','1753 und 1754 zogen die Herzöge nach Braunschweig. Die Staatsgemächer sind heute Museum, einen anderen Teil nutzt ein Gymnasium.']],
  sources:[['Deutsche Stiftung Denkmalschutz: Schloss Wolfenbüttel','https://www.denkmalschutz.de/denkmal/schloss-wolfenbuettel.html'],['Alle Burgen: Schloss Wolfenbüttel','https://www.alleburgen.de/bd.php?id=18572']],
  about:['Drawn by hand: plan and roofs after the official surface model of today, the fronts after photographs from the ground and the air. Estimated are the fronts towards the school and the north-west, the arcades on the east side of the court, and how the figures stand and look. The inside is not shown.','Von Hand gezeichnet: Grundriss und Dächer nach dem amtlichen Oberflächenmodell von heute, die Fassaden nach Fotografien vom Boden und aus der Luft. Geschätzt sind die Fronten zur Schule und nach Nordwesten, die Arkaden an der Ostseite des Hofs sowie Haltung und Aussehen der Figuren. Das Innere wird nicht gezeigt.']
})
