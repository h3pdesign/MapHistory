import {inValley} from './valley.js'
import town from './towns/linz.js'
import {pave} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {palace} from './electors.js'
import {arc,frame,grow,IRON,LEAVES,middle,PLAIN,PLASTER,rect,RUBBLE,SLATE,within} from './kit.js'
import {roofer,turned} from './roofs.js'

// Linz Castle. Drawn by hand on the measured outlines, eaves and ridges, after photographs from the square, the car park and the air.
// Four wings around a court: along the Rhine, to the square, to the east and to the north, a tall house in the north-east, a round-cornered tower in the north-west.
const WHITE='#f0eee8',BASALT='#8f8a82',SLATES='#55565a',TUFF='#ab9b7e',OAK='#3c342f',PLINTH='#8b9097'
const WEST=[[-17,.2],[-8.4,28.6],[-1.1,25.8],[-10.3,-4.9]],SOUTH=[[-3.2,18.9],[-1.1,25.8],[16.5,18.5],[14.1,12.9]],EAST=[[3.3,-9.2],[16.5,18.5],[25.3,14.8],[11.2,-14.4]],NORTH=[[-11.1,-7.7],[-8.6,1],[2.3,-8.3],[-2.2,-17.3]],HOUSE=[[-2.1,-17.4],[2.3,-8.4],[10.6,-15.3],[5.4,-25.5]],TOWER=[-16.5,-3.8]
const RAIL=[[-116,-235],[-83,-165],[-51,-82],[-42,-48],[-33,-6],[-22,47],[-4,101],[13,150],[38,216]]
const story=(name,text)=>({item:{name,text}})
// Iron letters that hold the walls: strokes in a box one wide and two high.
const LETTERS={P:[[0,0,0,2],[0,2,1,1.8],[1,1.8,1,1.2],[1,1.2,0,1]],K:[[0,0,0,2],[0,.9,1,2],[.3,1.2,1,0]],F:[[0,0,0,2],[0,2,1,2],[0,1.1,.7,1.1]],E:[[0,0,0,2],[0,2,1,2],[0,1.1,.7,1.1],[0,0,1,0]],I:[[.5,0,.5,2]],T:[[.5,0,.5,2],[0,2,1,2]],H:[[0,0,0,2],[1,0,1,2],[0,1,1,1]],1:[[.5,0,.5,2],[.5,2,.1,1.5]],7:[[0,2,1,2],[1,2,.4,0]],0:[[.2,.2,0,1],[0,1,.2,1.8],[.2,1.8,.8,1.8],[.8,1.8,1,1],[1,1,.8,.2],[.8,.2,.2,.2]]}

function draw(k,ground,p,data){
  const m=mason(k,{stone:WHITE,trim:BASALT,roof:SLATES,metal:'#3b3d42'}),{block,loose}=m,r=roofer(k,m,{ink:SLATES,edge:'#4a4440'}),t=palace(k,m,{trim:BASALT,pale:'#f7f5ee',iron:'#33383a',slate:SLATES}),{P}=t
  const wall=(ring,y0,y1,openings=[])=>k.using({ink:WHITE,kind:PLASTER},()=>k.solid(turned(ring),y0,y1,{openings})),slope=(...list)=>k.using({ink:SLATES,kind:SLATE},()=>list.forEach(q=>r.up(q))),stone=draw=>k.using({ink:TUFF,kind:RUBBLE},draw)
  const win=(f,u,y,w=.95,h=1.65,o)=>t.win(f,u,y,w,h,{kind:'rect',key:false,bars:[4,4],cross:.62,e:.2,o:.05,sill:.16,...o}),letters=(f,text,u,y,every)=>loose('#3a3634',IRON,()=>[...text].forEach((c,i)=>LETTERS[c]?.forEach(([a,b,d,e])=>k.beam(P(f,u+i*every+a*.36,y+b*.36,.05),P(f,u+i*every+d*.36,y+e*.36,.05),.06))))
  // Court, castle square, car park and the lane along the railway.
  for(const q of [[[-8,1],[2,-8],[13,12],[-3,18]],[[-13,30],[-2,27],[17,19],[26,15],[38,11],[42,26],[10,40],[-8,36]],[[-30,-78],[12,-72],[25,-52],[8,-30],[4,-27],[-12,-11],[-24,-2],[-36,-42]],[[-25,-3],[-20,1],[-11,30],[-13,50],[-19,50]]])pave(data,q)
  const lie=(a,b,o)=>{const f=face(a,b);return [f.at(0,o),f.at(f.long,o)]},high=([x,z],y)=>[x,y,z]
  /** White panels in dark timber under the slopes of a gable: roof(u) its height, rails from below, posts every so many metres. */
  function framing(f,roof,rails,every,{gaps=[],bend=true}={}){
    const n=Math.round(f.long/every),e=f.long/n,q=(u,y)=>P(f,u,y,.07),end=(y,s)=>{for(let u=s>0?0:f.long;s>0?u<f.long/2:u>f.long/2;u+=s*.05)if(roof(u)>=y)return u;return f.long/2},hole=(u,y)=>gaps.some(([a,b,c,d])=>u>a-.1&&u<b+.1&&y>c&&y<d)
    loose(OAK,PLAIN,()=>{
      for(const y of rails){const a=end(y,1),b=end(y,-1);if(b-a>.4)k.beam(q(a,y),q(b,y),.24,.12)}
      for(let j=0;j<rails.length;j++)for(let i=0;i<=n;i++){const u=i*e,y0=rails[j],y1=Math.min(rails[j+1]??1e3,roof(u));if(y1-y0>.35&&!hole(u,(y0+y1)/2))k.beam(q(u,y0),q(u,y1),.2,.1)}
      if(bend)for(let j=0;j<rails.length;j+=1)for(let i=0;i<n;i++){const a=i*e,b=a+e,y0=rails[j],y1=rails[j+1]??1e3,left=i<n/2,[u,v]=left?[a,b]:[b,a],h=Math.min(y1,roof(u),roof(v))-y0;if(h<.6||hole((a+b)/2,y0+h/2)||(i+j)%2)continue;let last=q(v,y0);for(const [s,w] of [[.35,.18],[.72,.5],[1,1]]){const c=q(v+(u-v)*s,y0+h*w*.95);k.beam(last,c,.16,.09);last=c}}
    })
  }
  const panel=(f,points,o=.03)=>loose(WHITE,PLASTER,()=>k.polygon(points.map(([u,y])=>P(f,u,y,o)))),rake=(f,points)=>loose(OAK,PLAIN,()=>{for(let i=1;i<points.length;i++)k.beam(P(f,...points[i-1],.32),P(f,...points[i],.32),.3,.5)})

  k.using(story(['Wing on the Rhine','Rheinflügel'],['The long wing for living towards the river was built from 1707, when the office of the elector of Cologne moved to Linz.','Der lange Wohnflügel zum Fluss entstand ab 1707, als das Amt des Kölner Kurfürsten nach Linz kam.']),()=>{
    const E=17.2,F=facesOf(turned(WEST)),w=F.find(f=>f.n[0]<-.8),s=F.find(f=>f.n[1]>.8),e=F.find(f=>f.n[0]>.8),L=w.long,open=[]
    for(let i=0;i<8;i++){const u=3+i*3.5;open.push(win(w,u,14.4));if(i!==4)open.push(win(w,u,10.4,1,2.05,{bars:[4,5]}))}
    open.push(win(s,5,14.5,.9,1.5),win(s,4.9,10.1,1,2.1,{bars:[4,5]}));for(const u of [8.6,12,15.4,25])open.push(win(e,u,14.6,.9,1.4),win(e,u,10.6,.95,1.7))
    wall(WEST,4.5,E,open);loose(PLINTH,PLAIN,()=>{block(s,0,s.long,4.5,7.6,.05);block(w,L*.55,L,4.5,7.4,.05)});for(const [f,a] of [[w,L-.55],[s,0]])loose('#b9b4aa',PLAIN,()=>{for(let i=0;i<13;i++)block(f,a,a+.55,11.1+i*.47,11.53+i*.47,.05)})
    letters(w,'1707',5.1,13.1,6.8)
    const mid=s.long/2,g=u=>E+6*Math.min(u,s.long-u)/mid,cut=20.2,a=mid*(cut-E)/6,o=.45,[w0]=lie([-17,.2],[-8.4,28.6],o),[,e0]=lie([-1.1,25.8],[-10.3,-4.9],o),low=E-.55,R0=[-14.6,23.2,-4.4],R1=[-5.9,23.2,23.9],ra=P(s,a,cut,.35),rb=P(s,s.long-a,cut,.35),x0=P(s,-.45,low,.35),x1=P(s,s.long+.45,low,.35)
    slope([high(w0,low),x0,ra,R1,R0],[high(e0,low),x1,rb,R1,R0],[ra,rb,R1]);loose(SLATES,PLAIN,()=>{k.beam(R0,R1,.24,.16);k.beam(ra,R1,.18,.14);k.beam(rb,R1,.18,.14)})
    panel(s,[[0,E],[s.long,E],[s.long-a,cut],[a,cut]]);const box=[2.9,4.9,18.7,19.35];framing(s,u=>Math.min(cut,g(u)),[E+.1,18.55,19.4,cut-.05],.78,{gaps:[box]});loose('#2f3338',15,()=>{for(let i=0;i<4;i++)block(s,3+i*.48,3.32+i*.48,18.75,19.2,.05)});rake(s,[[-.4,low],[a,cut],[s.long-a,cut],[s.long+.4,low]])
    r.tip(R1[0],23.2,R1[2],1.3);
    // The buttress at the corner to the square.
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(turned([[-8.5,28.4],[-8.1,29.95],[-6.5,29.5],[-6.8,27.9]]),4.5,10.6));slope([[-8.75,10.55,28.5],[-8.3,10.4,30.2],[-6.3,10.4,29.7],[-6.7,11.6,27.9],[-8.5,11.6,28.5]]);loose('#b9b4aa',PLAIN,()=>{for(const [x,z] of [[-8.12,29.86],[-6.6,29.42]])for(let i=0;i<8;i++)k.solid(rect(frame(x,z,70),.4,.4),7+i*.45,7.4+i*.45)});loose(PLINTH,PLAIN,()=>k.solid(turned([[-8.56,28.4],[-8.16,30.02],[-6.44,29.55],[-6.74,27.9]]),4.5,6.9))
  })

  k.using(story(['Entrance from the square','Eingang vom Burgplatz'],['Until 1823 a moat full of water lay here and a bridge led to the gate. It was filled in, and this stair took the place of the bridge.','Bis 1823 lag hier ein Wassergraben, und eine Brücke führte zum Tor. Er wurde zugeschüttet, und diese Treppe trat an die Stelle der Brücke.']),()=>{
    const E=17.3,F=facesOf(turned(SOUTH)),s=F.find(f=>f.n[1]>.8),n=F.find(f=>f.n[1]<-.8),e=F.find(f=>f.n[0]>.8),open=[]
    for(const u of [.9,3.8,7.4,10.4,13.4,17.2])open.push(win(s,u,14.4,1,1.75));for(const u of [.9,3.7])open.push(win(s,u,10,1,2.1,{bars:[4,5]}));for(const u of [6.9,13.1])open.push(win(s,u,9.7,.75,1.2));open.push(win(s,17.2,9.9,1.45,2.3,{bars:[4,5]}))
    open.push(t.win(s,10.1,8.1,2.1,3.1,{kind:'round',key:false,e:.38,o:.1,sill:0,back:'door',wood:null}))
    open.push(t.win(n,9.5,8.4,2.5,2.8,{kind:'round',key:false,e:.35,sill:0,back:'dark',wood:null}))
    wall(SOUTH,4.5,E,open);loose(PLINTH,PLAIN,()=>block(s,0,s.long,4.5,7.5,.05))
    m.saddle([-1.1,25.8],[-3.2,18.9],[16.5,18.5],[14.1,12.9],[-4.1,22.9],[15.35,15.7],E,20.2,{ink:SLATES,kind:SLATE,over:.45})
    panel(e,[[0,E],[e.long,E],[e.long*.5,20.1]],.01);loose('#3b3d42',PLAIN,()=>{const f=s.part(0,s.long,.55);k.beam(P(f,0,E-.45),P(f,s.long,E-.45),.16,.16)})
    // The side to the court has timber framing over a wall of stone.
    stone(()=>{block(n,5.6,s.long>18?13.5:12,8,8.02,.01)});panel(n,[[.4,14.1],[n.long-.2,14.1],[n.long-.2,17.3],[.4,17.3]],.04);const holes=[4,8,12.5].map(u=>[u-.6,u+.6,15,16.5]);framing(n,()=>17.3,[14.1,15,16.5,17.25],.72,{gaps:holes,bend:false});for(const [a,b] of holes)m.dress(n.part(a,b,.06),[[15.1,[.6],{n:2,w:.45,h:1.25,gap:.1,kind:'rect',over:false,sill:false,deep:0,ink:OAK}]])
    // Three shields and the name over the door, the stair with its walls, flags and signs.
    for(const [u,ink] of [[8.8,'#b8ad94'],[10.1,'#c2b69c'],[11.4,'#b8ad94']])loose(ink,PLAIN,()=>{k.polygon([[-.3,.4],[-.3,-.05],[0,-.45],[.3,-.05],[.3,.4]].map(([a,b])=>P(s,u+a,13+b,.1)));block(s,u-.3,u+.3,12.95,13.38,.09)})
    loose(OAK,PLAIN,()=>{for(let i=0;i<9;i++)if(i!==4){const a=(155-i*16.25)/57.2958;k.beam(P(s,10.1+Math.cos(a)*1.75,10.25+Math.sin(a)*1.75,.08),P(s,10.1+Math.cos(a)*2.1,10.25+Math.sin(a)*2.1,.08),.2,.06)}})
    t.steps(s,[4.9,5.9],[8.9,8.1],.05,2.2,{ink:'#77716a',under:[WHITE,PLASTER,4.8]});k.using({ink:WHITE,kind:PLASTER},()=>k.solid(turned([s.at(8.9,.02),s.at(11.6,.02),s.at(11.6,2.3),s.at(8.9,2.3)]),4.8,8.02));loose('#77716a',PLAIN,()=>k.solid(turned([s.at(8.85,.02),s.at(11.65,.02),s.at(11.65,2.36),s.at(8.85,2.36)]),8.02,8.12))
    loose('#33383a',IRON,()=>{const g=s.part(0,s.long,2.2),bar=(a,ya,b,yb)=>{k.beam(P(g,a,ya+1),P(g,b,yb+1),.06);const c=Math.round((b-a)/.16);for(let i=0;i<=c;i++){const u=a+(b-a)*i/c,y=ya+(yb-ya)*i/c;k.beam(P(g,u,y),P(g,u,y+1),.03)}};bar(4.9,5.9,8.9,8.1);bar(8.9,8.1,11.6,8.1);for(let i=0;i<=13;i++)k.beam(P(s,11.6,8.1,.1+i*.16),P(s,11.6,9.1,.1+i*.16),.03);k.beam(P(s,11.6,9.1,.1),P(s,11.6,9.1,2.2),.06)})
    for(const [u,o,ink] of [[6.2,2.6,'#b8322c'],[10.6,3.1,'#c23a30'],[13.6,3.1,'#efeee8']]){const [x,z]=s.at(u,o);t.flag(x,z,ground(x,z),7.6,ink)}
    for(const u of [5.7,13.9]){const [x,,z]=P(s,u,0,.7);loose('#33383a',IRON,()=>k.beam(P(s,u,12.2),P(s,u,12.2,1.3),.06));loose(u<9?'#5f7f8a':'#4a6f7c',PLAIN,()=>k.cone(x,z,.42,.42,10.9,11.95,10))}
  })

  k.using(story(['Office wing with its gable','Amtsflügel mit Giebel'],['To the right of the entrance sat the officials of the elector from 1707. The timber of the gable was hidden under slates for a long time, as old photographs show.','Rechts vom Eingang saßen ab 1707 die Beamten des Kurfürsten. Das Fachwerk des Giebels lag lange unter Schiefer, wie alte Fotografien zeigen.']),()=>{
    const E=13.6,F=facesOf(turned(EAST)),s=F.find(f=>f.n[1]>.8),e=F.find(f=>f.n[0]>.8),w=F.find(f=>f.n[0]<-.8),L=s.long,mid=L/2,g=u=>E+6.8*Math.min(u,L-u)/mid,open=[]
    for(const u of [2.55,6.8])open.push(win(s,u,10.2,1.3,2.35,{bars:[4,4]}));for(let i=0;i<8;i++)open.push(win(e,2.4+i*3.7,10.5,1.05,1.9));for(const u of [8,11.5,15])open.push(win(w,u,10.4,.95,1.6));open.push(t.win(w,20.2,8.6,1.5,2.5,{kind:'round',key:false,sill:0,back:'door',wood:null}))
    wall(EAST,5,E,open);loose(PLINTH,PLAIN,()=>block(s,0,L,4.8,7.4,.05));loose('#b9b4aa',PLAIN,()=>{for(let i=0;i<13;i++)for(const [f,a] of [[s,L-.5],[e,0]])block(f,a,a+.5,7.5+i*.46,7.92+i*.46,.05)})
    const s0=[6.8,-12.2],s1=s.at(mid,.35);m.saddle([3.3,-9.2],[11.2,-14.4],s.at(0,.35),s.at(L,.35),s0,s1,E,20.4,{ink:SLATES,kind:SLATE,over:.5})
    panel(s,[[0,E],[L,E],[mid,20.4]]);const gaps=[[2.4,3.4,14.9,16.4],[6.15,7.15,14.9,16.4],[4.35,5.2,17.5,18.6]];framing(s,g,[E+.1,14.8,16.75,17.45,18.65],.88,{gaps});loose(OAK,PLAIN,()=>block(s,4.4,5.15,17.55,18.55,.1))
    loose(BASALT,PLAIN,()=>{for(const [a,b,c,d] of gaps.slice(0,2)){block(s,a,b,c-.12,c,.14);block(s,a,b,c,d,.05)}});loose('#39424a',15,()=>{for(const [a,b,c,d] of gaps.slice(0,2))block(s,a+.12,b-.12,c+.08,d-.12,.07)});loose('#f7f5ee',PLAIN,()=>{for(const [a,b,c,d] of gaps.slice(0,2)){block(s,(a+b)/2-.05,(a+b)/2+.05,c+.08,d-.12,.09);for(const v of [.4,.7])block(s,a+.12,b-.12,c+(d-c)*v-.03,c+(d-c)*v+.03,.09)}})
    rake(s,[[-.55,E-.75],[mid,20.35],[L+.55,E-.75]]);r.vane(s1[0],20.4,s1[1],1.9);for(const [f,u,y] of [[s,2.55,9.95],[s,6.8,9.95],[s,2.9,14.75],[s,6.65,14.75]]){loose('#557a3c',LEAVES,()=>block(f,u-.62,u+.62,y,y+.3,.4,.08));loose('#c8372f',LEAVES,()=>{for(let i=0;i<5;i++){const [x,z]=f.at(u-.48+i*.24,.32);k.cone(x,z,.13,.07,y+.22,y+.45,6)}})}
  })

  k.using(story(['East tower house','Ostturm'],['The tall house with its round-arched frieze is the most visible part of the extension of 1896 for the Feith family, who owned the castle from 1821 to 1950. Its roof burned out in 1972.','Das hohe Haus mit dem Rundbogenfries ist der auffälligste Teil der Erweiterung von 1896 für die Familie Feith, der die Burg von 1821 bis 1950 gehörte. 1972 brannte der Dachstuhl aus.']),()=>{
    const ring=turned(HOUSE),F=facesOf(ring),open=[];for(const f of F){const n=f.n[0]>0&&f.n[1]>0?2:3,g=f.long/n;for(let i=0;i<n;i++){const u=(i+.5)*g*(n===3?.86:1)+(n===3?f.long*.07:0),court=f.n[0]<0&&f.n[1]>0;if(court&&u<6.5&&f.n[0]<-.3){if(i>0)open.push(win(f,u,18.8,1,1.9))}else{open.push(win(f,u,18.8,1,1.9),win(f,u,14.6,1,1.9));if(f.n[1]<0)open.push(win(f,u,10.6,1,1.8))}}}
    wall(HOUSE,5.5,23,open);for(const f of F)m.frieze(f,0,f.long,22.35,{every:.85,ink:'#b3ab9c'});const at=(d,y)=>[grow(ring,d),y];t.mansard([at(.5,22.85),at(.05,23.35),at(-.6,24.8),at(-1.15,26.15),at(-.95,26.2),at(-1.05,26.35)])
    const b=grow(ring,-1.05),A=[4.35,-18.6],B=[4.7,-14],near=p=>Math.hypot(p[0]-A[0],p[1]-A[1])<Math.hypot(p[0]-B[0],p[1]-B[1])?A:B;slope(...b.map((q,i)=>{const j=b[(i+1)%4],a=near(q),c=near(j);return a===c?[high(q,26.33),high(j,26.33),high(a,28.5)]:[high(q,26.33),high(j,26.33),high(c,28.5),high(a,28.5)]}));loose(SLATES,PLAIN,()=>{k.beam(high(A,28.5),high(B,28.5),.2,.14);b.forEach(q=>k.beam(high(q,26.35),high(near(q),28.5),.16,.12))})
    for(const [x,z,y] of [[2.4,-20.2,27.6],[3.6,-21.3,27.7],[2.2,-11.6,27.6]]){loose('#b9b0a2',PLAIN,()=>k.solid(rect(frame(x,z,45),.9,.6),25,y));loose('#5a5450',PLAIN,()=>k.solid(rect(frame(x,z,45),1.05,.75),y+.12,y+.24))}
  })

  k.using(story(['North wing','Nordflügel'],['This wing held a stable from 1707. Its iron letters name P. K. Feith. A stair leads up from the side where the town wall stood.','In diesem Flügel war ab 1707 ein Stall. Seine eisernen Buchstaben nennen P. K. Feith. Eine Treppe führt von der Seite hinauf, wo die Stadtmauer stand.']),()=>{
    const E=18.6,F=facesOf(turned(NORTH)),o=F.find(f=>f.n[0]<-.5&&f.n[1]<-.5),c=F.find(f=>f.n[0]>.5&&f.n[1]>.5),L=o.long,open=[]
    for(const u of [1.5,4.4,7.8,10.7])open.push(win(o,u,15.2,.95,1.75));for(const y of [15.5,11.4])open.push(win(o,12.5,y,.6,1));open.push(t.win(o,11.1,9.9,1.7,2.3,{kind:'round',key:false,e:.3,o:.08,sill:0,back:'door',wood:null}));for(const u of [2.5,6.5,10.5])open.push(win(c,u,14.9,1,1.9));for(const u of [4.6,6.5,8.4])open.push(win(c,u,10.4,.95,1.5));for(const u of [2.5,10.5])open.push(t.win(c,u,9,1.05,2.3,{kind:'rect',key:false,sill:0,back:'door',wood:null}))
    wall(NORTH,5,E,open);wall([[-10.9,-7.6],[-13.4,-5.4],[-11.5,-2.6],[-9.6,-3.5]],5,E-.4);slope([[-11.2,18.1,-8],[-13.7,18.1,-5.7],[-11.6,20.6,-2.9],[-9.9,21.3,-3.9]]);m.frieze(o,0,L,18,{every:.8,ink:'#b3ab9c'});m.frieze(c,0,c.long,18,{every:.8,ink:'#b3ab9c'});letters(o,'PKFEITH',1.45,16.95,1.45)
    m.saddle([-2.2,-17.3],[2.3,-8.3],[-11.1,-7.7],[-8.6,1],[.4,-13.4],[-10.8,-2.9],E,21.5,{ink:SLATES,kind:SLATE,over:.4});for(const u of [6.1,6.75]){const [x,z]=o.at(u,-1);loose('#a59a8a',PLAIN,()=>k.solid(rect(frame(x,z,o.turn),.32,.5),18.8,21.6))}
    k.using({ink:'#a99f8e',kind:RUBBLE},()=>{k.solid(turned([o.at(9.7,.02),o.at(L-.3,.02),o.at(L-.3,2.1),o.at(9.7,2.1)]),5,9.8)});t.steps(o,[4.9,6.9],[9.7,9.9],.05,1.9,{ink:'#77716a',under:['#a99f8e',RUBBLE,5.5]})
    loose('#33383a',IRON,()=>{const g=o.part(0,L,1.95),bar=(a,ya,b,yb)=>{k.beam(P(g,a,ya+1),P(g,b,yb+1),.06);const n=Math.round((b-a)/.16);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,y=ya+(yb-ya)*i/n;k.beam(P(g,u,y),P(g,u,y+1),.03)}};bar(4.9,6.9,9.7,9.9);bar(9.7,9.9,L-.35,9.9)})
  })

  k.using(story(['Corner tower','Eckturm'],['The tower stood at the corner of castle and town wall. It belongs to the first castle of 1365, like the main entrance.','Der Turm stand an der Ecke von Burg und Stadtmauer. Er gehört wie der Haupteingang zur ersten Burg von 1365.']),()=>{
    const [x,z]=TOWER,turn=22.5-47,low=turned(arc(x,z,4.3,turn,turn+360,8)),up=turned(arc(x,z,4.5,turn,turn+360,8)),open=[],top=[],pale={ink:'#cfc3a6',e:.12,sill:.1,bars:[2,3]}
    facesOf(low).forEach((f,i)=>{const c=f.long/2;if(f.n[0]>.75||f.n[1]>.5&&f.n[0]>0)return;if(i%2)open.push(win(f,c,16.7,.8,1.35,pale));else open.push(win(f,c,11.3,.85,1.5,pale));top.push(f)});const above=facesOf(up),holes=[];above.forEach((f,i)=>{if(i%2===0||f.n[0]<-.6)holes.push(win(f,f.long/2,21.7,.8,1.4,pale))})
    stone(()=>{k.solid(turned(arc(x,z,4.7,turn,turn+360,8)),4,7.2);k.solid(low,6.8,20.2,{openings:open});k.solid(up,20,26.55,{openings:holes})})
    for(const f of above){loose('#877a62',PLAIN,()=>{const n=4,e=f.long/n;for(let i=0;i<n;i++){const c=(i+.5)*e;for(const [y,o] of [[19.35,-.02],[24.55,.16]]){m.arch(f.part(0,f.long,o),c,y+.35,y+.35,e*.34,.16,.12,6);block(f,c-e*.5-.08,c-e*.5+.08,y,y+.4,o+.1,-.1)}}});stone(()=>block(f,0,f.long,24.95,26.5,.12,-.1))}
    r.cap(x,z,4.55,26.5,35.4,{n:8,turn,lip:.6,knob:1.4,foot:.13});loose('#c9b88c',PLAIN,()=>{const ring=arc(x,z,4.55+.6,turn,turn+360,8);for(const [a,b] of ring)k.beam([a+(x-a)*.2,27.7,b+(z-b)*.2],[x,35.3,z],.1,.1)});loose('#d9a637',PLAIN,()=>{k.cone(x,z,.28,.28,36.2,36.7,8);k.beam([x-.5,37.1,z],[x+.5,37.1,z],.3,.08);k.beam([x,37.1,z],[x,37.9,z],.06)})
    // Ivy up to the middle of the tower, thickest towards the railway.
    const rnd=(i,j)=>{const v=Math.sin(i*12.9+j*78.2)*4375.5;return v-Math.floor(v)};for(let i=0;i<150;i++){const a=(200+rnd(i,1)*150)/57.2958,h=1-Math.abs(a*57.2958-275)/95,y=6.6+rnd(i,2)*(4+9*Math.max(0,h)),q=.55+rnd(i,3)*.5,X=x+Math.sin(a)*4.2,Z=z-Math.cos(a)*4.2;if(open.some(o=>Math.hypot(o[0][0]-X,o[0][1]-Z)<.9&&y>o[1]-1.2&&y<o[1]+o[4]+.2))continue;k.using({ink:['#4d6b33','#587a3a','#456030'][i%3],kind:LEAVES,loose:true},()=>{k.cone(X,Z,q*.5,q,y-.5,y,6);k.cone(X,Z,q,q*.3,y,y+.7,6)})}
  })

  k.using(story(['Court','Innenhof'],['Timber-framed galleries and two small bays look into the paved court.','Fachwerk und zwei kleine Erker blicken in den gepflasterten Hof.']),()=>{
    const bay=(ring,y0,y1,y2,tips,windows)=>{const q=turned(ring);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(q,y1,y2));stone(()=>k.solid(grow(q,-.12),y0,y1));for(const f of facesOf(q)){framing(f,()=>y2,y2-y1>4?[y1+.1,y1+1.2,y1+2.9,y1+4,y2-.05]:[y1+.1,y1+1,y1+2.3,y2-.05],.8,{bend:y2-y1>4});for(const y of windows)loose('#39424a',15,()=>{const n=3,e=f.long/n;for(let i=0;i<n;i++)block(f,(i+.5)*e-.26,(i+.5)*e+.26,y,y+.95,.06)})}r.slates(q,y2,tips,{over:.4})}
    bay([[8.5,11.1],[10.1,14.7],[13.8,13],[12.2,9.5]],8,14.3,17.5,[[11.4,12.4,19.5]],[15.45]);bay([[-6.2,9.1],[-4.8,13.9],[-2.1,13.1],[-3.6,8.3]],8,10.4,17.3,[[-6.1,11.6,19],[-3.7,10.8,19]],[11.75,15.55])
    for(const [x,z] of [[1.5,2.5],[4.5,5.2],[2,8.5],[-3.6,1.6]]){const y=ground(x,z);t.parasol(x,z,y,1.5,'#b8442f');loose('#efece4',PLAIN,()=>k.cone(x,z,.6,.6,y+.72,y+.78,10));loose('#8a4a3a',PLAIN,()=>{for(let i=0;i<4;i++){const a=i*1.5708+.4;k.solid(rect(frame(x+Math.sin(a)*1.05,z+Math.cos(a)*1.05,a*57.3),.42,.42),y,y+.46)}})}
  })

  k.using(story(['Castle square and railway','Burgplatz und Eisenbahn'],['The square was paved with stones of the town wall. The railway along the right bank passes on a high wall between castle and river.','Der Platz wurde mit Steinen der Stadtmauer gepflastert. Die Bahn am rechten Ufer führt auf einer hohen Mauer zwischen Burg und Fluss vorbei.']),()=>{
    for(const [x,z] of [[2,34],[14,29],[24,24.5]]){const y=ground(x,z);loose('#33383a',IRON,()=>{k.cone(x,z,.13,.05,y,y+3.1,7);k.cone(x,z,.16,.3,y+3.1,y+3.7,6);k.cone(x,z,.34,.06,y+3.7,y+4,6)});loose('#4f7038',LEAVES,()=>k.cone(x,z,.45,.55,y+2,y+2.4,8));loose('#c8372f',LEAVES,()=>{k.cone(x,z,.6,.65,y+2.3,y+2.6,8);k.cone(x,z,.65,.3,y+2.6,y+2.9,8)})}
    const s=facesOf(turned(SOUTH)).find(f=>f.n[1]>.8),[kx,kz]=s.at(16.9,1.6);loose('#a59f94',PLAIN,()=>k.solid(rect(frame(kx,kz,s.turn),1,1),5,7.2));m.figure(kx,7.2,kz,2.1,{ink:'#8d9194',turn:200});for(const [u,o] of [[11.9,1.4],[13.6,1.4],[15.3,1.4]]){const [x,z]=s.at(u,o);t.tub(x,z,ground(x,z),{r:.5,h:.55,pot:'#7d766c'})}
    // The railway on its wall, with two tracks and masts.
    RAIL.slice(1).forEach((b,i)=>{const a=RAIL[i],f=face(a,b),n=Math.ceil(f.long/12),W=4.6;k.using({ink:'#8f877b',kind:RUBBLE},()=>{for(let j=0;j<n;j++){const u=f.long*j/n,v=f.long*(j+1)/n,g=Math.min(ground(...f.at(u)),ground(...f.at(v)))-1.5;if(g<9)k.solid(turned([f.at(u-.3,-W),f.at(v+.3,-W),f.at(v+.3,W),f.at(u-.3,W)]),g,10.1)}});loose('#7b7268',PLAIN,()=>k.solid(turned([f.at(-.3,-W+.5),f.at(f.long+.3,-W+.5),f.at(f.long+.3,W-.5),f.at(-.3,W-.5)]),10.1,10.22));loose('#6a5a50',IRON,()=>{for(const o of [-2.75,-1.3,1.3,2.75])k.beam(P(f,0,10.33,o),P(f,f.long,10.33,o),.12,.16)});for(const o of [-W+.2,W-.2])loose('#4a4f52',IRON,()=>{k.beam(P(f,0,11.2,o),P(f,f.long,11.2,o),.06);for(let u=0;u<f.long;u+=3)k.beam(P(f,u,10.1,o),P(f,u,11.2,o),.06)});for(let u=8;u<f.long;u+=42)loose('#6c7274',IRON,()=>{k.beam(P(f,u,10.1,W-.3),P(f,u,17.2,W-.3),.22);k.beam(P(f,u,16.4,W-.3),P(f,u,16.4,-2.4),.1);k.beam(P(f,u,17.1,W-.3),P(f,u,16.4,0),.07)})})
    for(const [x,z,b,c] of [[7,33,10,'#5b5148'],[8,32.6,350,'#7a4a44'],[19,28,300,'#4a5a72'],[3,4.5,120,'#4f6a5a']])p.person(x,z,b,{coat:c})
  })
}

const near=(x,z)=>[WEST,SOUTH,EAST,NORTH,HOUSE].some(q=>within(turned(q),x,z))||Math.hypot(x-TOWER[0],z-TOWER[1])<5||within([[-10,-2],[4,-9],[14,14],[-4,19]],x,z)||x>2&&x<15&&z>19&&z<27||Math.hypot(x+11.8,z+5.6)<1.5
export const castle=inValley(town,{river:-3},{
  id:'linz',name:['Linz Castle','Burg Linz'],place:['Linz am Rhein, Germany','Linz am Rhein, Deutschland'],spot:[7.27866,50.56605],zero:50,survey:90,office:'rp',park:80,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e6dcc8',PLASTER],trim:'#c9c3b4',roof:[SLATES,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{for(const b of data)if(b.foot.some(q=>near(...middle(q))))b.skip=true;return []}},
  clear:(x,z)=>near(x,z)||RAIL.slice(1).some((b,i)=>{const a=RAIL[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l;return c>0&&c<l&&Math.abs((x-a[0])*(b[1]-a[1])-(z-a[1])*(b[0]-a[0]))/l<7})||x>-30&&x<27&&z>-28&&z<36,mini:{view:[[0,12,2],160,28,95],foot:4},
  soil:{uGrass:'#6f8a45',uDry:'#7c8850',uSoil:'#8c8270',uRock:'#9a9384',uTree:'#4c6433',uPath:'#a9a093',uWater:'#4f6558'},
  more:draw,
  about:['Outlines and heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Fronts, timber, tower and stairs are drawn by hand after photographs from the square, the car park and the air, to about a quarter of a metre. The east side and most of the court are known only from the air and from old photographs, so windows there are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Fronten, Fachwerk, Turm und Treppen sind von Hand nach Fotografien vom Burgplatz, vom Parkplatz und aus der Luft gezeichnet, auf etwa einen Viertelmeter genau. Ostseite und Hof sind fast nur aus der Luft und von alten Fotografien bekannt, ihre Fenster sind daher geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The castle of 1365 with its wings of 1707 and the extension of 1896.','Die Burg von 1365 mit den Flügeln von 1707 und der Erweiterung von 1896.']]],
  home:[[2,12,6],166,17,72],
  sights:[[['From the castle square','Vom Burgplatz'],[8,12,20],155,3,29],[['Timber gable','Fachwerkgiebel'],[19,14,17],160,4,27],[['Corner tower','Eckturm'],[-15,18,-4],322,5,46],[['From the north','Von Norden'],[-3,14,-10],318,8,56],[['Court','Innenhof'],[4,12,6],330,38,38],[['From above','Von oben'],[0,8,4],200,45,105]],
  story:[
    ['Engelbert von der Mark, archbishop of Cologne, built the castle in 1365 to keep the citizens in check and to guard the toll on the Rhine, which had just moved here from Andernach.','Engelbert von der Mark, Erzbischof von Köln, baute die Burg 1365, um die Bürger zu beherrschen und den Rheinzoll zu schützen, der gerade von Andernach hierher verlegt worden war.'],
    ['The archbishops were often short of money. They pawned the castle to Trier as early as 1366, and in 1456 three lords shared it as a pledge.','Den Erzbischöfen fehlte oft Geld. Schon 1366 verpfändeten sie die Burg an Trier, und 1456 teilten sich drei Herren das Pfand.'],
    ['From 1707 it was rebuilt as the seat of an office of the elector. Later the officials of Nassau and Prussia sat here.','Ab 1707 wurde sie zum Sitz eines kurfürstlichen Amtes umgebaut. Später saßen hier nassauische und preußische Beamte.'],
    ['Anton Feith bought the castle in 1821, and his family kept it until 1950. In the last decades it held a restaurant and a glassworks.','Anton Feith kaufte die Burg 1821, und seine Familie behielt sie bis 1950. In den letzten Jahrzehnten gab es hier ein Restaurant und eine Glashütte.']],
  sources:[['KuLaDig: Burg Linz','https://www.kuladig.de/Objektansicht/O-118116-20150318-2'],['Regionalgeschichte.net: Burg Linz','https://www.regionalgeschichte.net/mittelrhein/linz-am-rhein/kulturdenkmaeler/burg-linz.html']]
})
