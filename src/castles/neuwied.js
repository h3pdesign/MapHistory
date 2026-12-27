import {inValley} from './valley.js'
import town from './towns/neuwied.js'
import {pave,PAVED,SIDE} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {palace} from './electors.js'
import {grow,IRON,LEAVES,middle,PAVING,PLAIN,PLASTER,rect,frame,SLATE} from './kit.js'

// Neuwied Palace. Drawn by hand on the measured outlines, eaves and ridges, after photographs from the court, the gate and the air.
// All places are [u, v]: u metres along the front to the court, to the right as seen from there, v metres from that front towards the gate.
const L=(u,v)=>[-60.9+u*.8955+v*.4449,-18.7-u*.4449+v*.8955],R=list=>list.map(p=>L(...p)),back=(x,z)=>[(x+60.9)*.8955-(z+18.7)*.4449,(x+60.9)*.4449+(z+18.7)*.8955],AXIS=-26.42
const YELLOW='#eecb82',WHITE='#f0f0ec',STONE='#a9adb3',SLATES='#4f545c',IRONS='#2b3033',GOLD='#d9a637',ROSE='#c48b7e',TOP='#e6e3da'
/** A ring over [u0, u1] × [v0, v1]; its faces look to the left, to the gate, to the right and to the back. */
const box=(u0,u1,v0,v1)=>R([[u0,v0],[u0,v1],[u1,v1],[u1,v0]])
const GATE=.7,HOUSES=[[-8,93.7],[9.4,93.7]],PAVILIONS=[[44.4,57.7,34.2,47.6],[44.6,57.8,73.4,86.5],[-56.6,-43.7,35,48.4],[-56.5,-43.4,73.6,87]],WINGS=[[45,57.3,47.6,73.4],[-56.1,-44,48.4,73.6]]
const story=(name,text)=>({item:{name,text}})

function draw(k,ground,p,data){
  const m=mason(k,{stone:WHITE,trim:WHITE,roof:SLATES,metal:'#3b3d42'}),{block,loose}=m,t=palace(k,m,{trim:WHITE,pale:'#fbfaf5',iron:IRONS,slate:SLATES}),{P}=t,wall=(ring,y0,y1,openings=[])=>k.using({ink:YELLOW,kind:PLASTER},()=>k.solid(ring,y0,y1,{openings}))
  const V=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},solid=(ring,y0,y1,ink=WHITE)=>loose(ink,PLAIN,()=>k.solid(ring,y0,y1)),at=(u,v,w,d,y0,y1,ink)=>solid(rect(frame(...L(u,v),AXIS+90),w,d),y0,y1,ink)
  // The gravel of the court runs round two lawns.
  const lawn=(u,v)=>Math.abs(u)>3+Math.max(0,3-Math.abs(v-18))+Math.max(0,3-Math.abs(v-80))&&Math.abs(u)<33&&v>18&&v<80
  pave(data,R([[-43,1],[-43,92],[43,92],[43,1]]),(x,z)=>lawn(...back(x,z)));pave(data,R([[-45,95],[-45,112],[45,112],[45,95]]))

  const paved=data.around?.paved;if(paved)for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++)if(lawn(...back(((i+.5)/PAVED-.5)*SIDE,((j+.5)/PAVED-.5)*SIDE)))paved[j*PAVED+i]=0

  const win=(f,u,y,w,h,o)=>t.win(f,u,y,w,h,{kind:'rect',key:false,bars:[4,5],cross:.6,e:.2,...o}),door=(f,u,y,w=1.25,h=3)=>[t.win(f,u,y,w,h,{kind:'rect',key:false,sill:0,wood:null,back:'rough'}),loose('#e9e8e2',PLAIN,()=>{block(f,u-w/2,u+w/2,y,y+h*.74,-.12,-.3);for(const s of [-1,1])block(f,u+s*w/4-w*.19,u+s*w/4+w*.19,y+.25,y+h*.68,-.08,-.14);block(f,u-w/2,u+w/2,y+h*.74,y+h*.79,-.05,-.3)}),loose('#3b444b',15,()=>block(f,u-w/2,u+w/2,y+h*.79,y+h,-.16,-.3))][0]
  /** Corner stones as a flat strip with joints. */
  const quoin=(f,u0,u1,y0,y1,o=.09)=>loose(WHITE,PLAIN,()=>{const n=Math.round((y1-y0)/.52),h=(y1-y0)/n;for(let i=0;i<n;i++)block(f,u0,u1,y0+i*h+.025,y0+(i+1)*h-.025,o)})
  const plinth=(ring,y0,y1)=>loose(STONE,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.1,y0,y1)),low=(f,u,y,back=.62)=>t.dormer(f,u,y,back,{w:1.35,h:1.75,wide:.85,high:1.35,deep:1.7,rise:.5})
  const chimney=(u,v,w,d,y0,y1)=>{k.using({ink:YELLOW,kind:PLASTER},()=>k.solid(rect(frame(...L(u,v),AXIS+90),w,d),y0,y1));at(u,v,w+.3,d+.3,y1-.35,y1);at(u,v,w+.34,d+.34,y1+.12,y1+.26,'#34373b')}
  const roof=t.mansard,hip=(ring,y,A,B)=>{const b=ring.map(([x,z])=>[x,y,z]);t.slopes([[b[0],b[1],A],[b[1],b[2],B,A],[b[2],b[3],B],[b[3],b[0],A,B]]);t.ridge(b[0],A);t.ridge(b[1],A);t.ridge(b[2],B);t.ridge(b[3],B);t.ridge(A,B)}
  const rim=(ring,y)=>loose(WHITE,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.1,.1,y-.12,y+.1))

  k.using(story(['Main building','Hauptbau'],['The home of the counts and later princes of Wied, finished in 1713 after plans of Julius Ludwig Rothweil. The family still lives here, so the house is not open to visitors.','Der Sitz der Grafen und späteren Fürsten zu Wied, 1713 nach Plänen von Julius Ludwig Rothweil vollendet. Die Familie wohnt noch heute hier, das Haus ist nicht zu besichtigen.']),()=>{
    const E=15.4,ring=box(-26.55,26.55,-16.8,0),F=facesOf(ring),mid=26.55,open=[],[W,S,O,N]=F
    for(const a of [8.7,11.5,15.1,19.1,23.4])for(const s of [-1,1]){open.push(win(S,mid+s*a,9.95,1.2,2.65));open.push(a===19.1?door(S,mid+s*a,2.95,1.35,3.4):win(S,mid+s*a,3.85,1.2,2.65))}
    for(const u of [-23.4,-19.2,-15,-10.8,-7.2,-3.6,0,3.6,7.2,10.8,15,19.2,23.4])open.push(win(N,mid+u,9.95,1.2,2.65),u?win(N,mid+u,3.85,1.2,2.65):door(N,mid,2.95,1.6,3.5))
    for(const f of [W,O])for(const u of [2.7,8.4,14.1]){open.push(win(f,u,u===8.4?9.2:9.95,u===8.4?1.35:1.2,u===8.4?3.4:2.65));if(f===W||u>12)open.push(win(f,u,3.85,1.2,2.65))}
    wall(ring,1.2,E,open);plinth(ring,1.2,3.05);t.belt(ring,8.25,.45,.1);t.cornice(ring,E,{o:.5})
    for(const f of F)for(const u of [0,f.long-1.1]){quoin(f,u,u+1.1,3.05,8.2);quoin(f,u,u+1.1,8.75,E-.75)}
    // The balconies on the two ends, under small gables.
    for(const f of [W,O]){loose(WHITE,PLAIN,()=>{block(f,6.7,10.1,8.95,9.2,1.2);for(const u of [7.1,9.7])block(f,u-.16,u+.16,8.3,8.95,.8);k.polygon([P(f,6.4,E,.66),P(f,10.4,E,.66),P(f,8.4,E+1.6,.66)])});t.scrolls(f,[6.8,9.2],[10,9.2],{h:.95,out:1.1,every:.8});for(const [a,b,c,d] of [[6.8,.05,6.8,1.1],[10,1.1,10,.05]])t.scrolls(face(f.at(a,b),f.at(c,d)),[0,9.2],[1.05,9.2],{h:.95,out:0,every:.55});t.slopes([[P(f,6.3,E,.9),P(f,8.4,E+1.7,.9),P(f,8.4,E+1.7,-1),P(f,6.3,E,-1)],[P(f,10.5,E,.9),P(f,8.4,E+1.7,.9),P(f,8.4,E+1.7,-1),P(f,10.5,E,-1)]])}
    const g=(d,y)=>[grow(ring,d),y];roof([g(.62,15.3),g(.1,15.75),g(-.5,16.9),g(-1,18.3),g(-1.25,19.25),g(-1,19.32),g(-1.1,19.55)]);rim(grow(ring,-1.05),19.4)
    hip(grow(ring,-1.1),19.53,V(-19.4,-8.4,23.75),V(19.4,-8.4,23.75))
    for(const a of [8.7,11.5,15.1,19.1,23.4])for(const s of [-1,1])low(S,mid+s*a,16.85);for(const u of [-22,-16.5,-11,-5.5,0,5.5,11,16.5,22])low(N,mid+u,16.85);for(const f of [W,O])for(const u of [3.2,13.6])low(f,u,16.85)
    const high=(f,u)=>t.dormer(f,u,20.35,2.15,{w:1.15,h:1.35,wide:.75,high:1,deep:2.8,rise:.42});for(const u of [-19,-9.5,0,9.5,19])high(S,mid+u);for(const u of [-14,-4.7,4.7,14])high(N,mid+u);for(const f of [W,O])high(f,8.4)
    for(const u of [-21.6,-14.5,-7.4,6.8,14.4,21.4])chimney(u,u*u>400?-7.4:-7.6,1.7,1.15,Math.abs(u)>20?21.6:22.6,Math.abs(u)>20?24.6:25.2)
    t.flag(...L(0,-8.4),23.6,8.4,'#c8382f');for(const u of [-19.4,19.4]){const [x,z]=L(u,-8.4);m.finial(x,23.8,z,2.6)}

    // The middle: a flat bay with a gable, three tall windows and the portico.
    const bay=box(-7.7,7.7,-2,.45),B=facesOf(bay)[1],c=7.7,holes=[]
    for(const a of [-3.8,0,3.8]){holes.push(win(B,c+a,9.2,1.4,3.35,{e:.28,bars:[2,5]}));loose(WHITE,PLAIN,()=>{block(B,c+a-1.25,c+a+1.25,12.95,13.2,.2);block(B,c+a-1.4,c+a+1.4,13.2,13.42,.42)});holes.push(a?win(B,c+a,3.3,1.5,3.1,{e:.28}):door(B,c,2.95,2,3.7))}
    wall(bay,1.2,E,holes);plinth(bay,1.2,3.05);for(const u of [0,2*c-1.4]){quoin(B,u,u+1.4,3.05,8.2,.12);quoin(B,u,u+1.4,8.75,E-.75,.12)}loose(WHITE,PLAIN,()=>{block(B,0,2*c,8.25,8.7,.14);block(B,-.1,2*c+.1,E-.75,E-.5,.2);block(B,-.3,2*c+.3,E-.25,E+.05,.62)})
    const tip=P(B,c,19.1,.12);k.using({ink:YELLOW,kind:PLASTER},()=>k.polygon([P(B,.2,E,.12),P(B,2*c-.2,E,.12),tip]))
    loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){k.beam(P(B,c+s*8.2,E+.18,.35),P(B,c,19.35,.35),.34,.55)}m.arch(B,c,E+.75,E+.75,1.62,.3,.2,12)})
    loose('#39434b',15,()=>k.polygon(Array.from({length:13},(_,i)=>P(B,c+Math.cos(i*.2618)*1.6,E+.75+Math.sin(i*.2618)*1.6,.15))));loose('#fbfaf5',PLAIN,()=>{for(let i=1;i<6;i++)k.beam(P(B,c,E+.75,.17),P(B,c+Math.cos(i*.5236)*1.6,E+.75+Math.sin(i*.5236)*1.6,.17),.06,.04);for(let i=0;i<12;i++)k.beam(P(B,c+Math.cos(i*.2618)*.8,E+.75+Math.sin(i*.2618)*.8,.17),P(B,c+Math.cos((i+1)*.2618)*.8,E+.75+Math.sin((i+1)*.2618)*.8,.17),.06,.04);block(B,c-1.9,c+1.9,E+.6,E+.76,.22)})
    t.slopes([-1,1].map(s=>[P(B,c+s*8.5,E+.12,.7),P(B,c,19.55,.7),P(B,c,19.55,-2),P(B,c+s*8.5,E+.12,-2)]))
  })

  k.using(story(['Portico','Portikus'],['Four Doric columns of red sandstone carry the balcony before the hall.','Vier dorische Säulen aus rotem Sandstein tragen den Balkon vor dem Saal.']),()=>{
    const v=4.4,f=face(L(-6.75,4.95),L(6.75,4.95))
    for(let i=0;i<3;i++)at(0,2.9+(.36*(2-i))/2,13.4+.5*(2-i),4.6+.36*(2-i),1.6,2.42+i*.17,'#6d6e70')
    for(const u of [-6,-2,2,6]){const [x,z]=L(u,v);solid(rect(frame(x,z,AXIS+90),1.15,1.15),2.4,2.95,'#cfa99a');loose(ROSE,PLAIN,()=>{k.cone(x,z,.52,.44,2.95,3.25,14);k.cone(x,z,.42,.35,3.25,7.45,14);k.cone(x,z,.4,.4,7.2,7.28,14);k.cone(x,z,.36,.54,7.45,7.7,14)});at(u,v,1.12,1.12,7.7,7.9);const [a,b]=L(u,4.55);at(u,4.55,.6,.6,9.1,10);m.vase(a,10,b,.95,{ink:WHITE})}
    k.using({ink:WHITE,kind:PLAIN},()=>k.solid(rect(frame(...L(0,2.6),AXIS+90),13.3,4.7),7.9,8.75));at(0,2.6,14.1,5.4,8.75,9.1)
    loose(WHITE,PLAIN,()=>{for(let i=0;i<22;i++){const u=.35+i*.61;block(f,u-.13,u+.13,8.3,8.72,.09,-.1);block(f,u-.17,u+.17,8.62,8.75,.24,-.1)}});loose('#d8b66e',PLAIN,()=>block(f,0,f.long,8.32,8.68,.02,-.05))
    for(const [a,b] of [[-5.7,-2.3],[-1.7,1.7],[2.3,5.7]])t.scrolls(face(L(a,4.6),L(b,4.6)),[0,9.1],[b-a,9.1],{h:.85,out:0,every:.68});for(const s of [-1,1]){const q=s<0?face(L(-6.1,.5),L(-6.1,4.3)):face(L(6.1,4.3),L(6.1,.5));t.scrolls(q,[0,9.1],[q.long,9.1],{h:.85,out:0,every:.76})}
  })

  k.using(story(['Side wings','Seitenflügel'],['Two wings with stables, kitchen and washhouse stand free on both sides of the court. Bridges to the main building were planned but never paid for. They were finished by 1756 under Karl Behaghel von Adlerskron.','Zwei Flügel mit Ställen, Küche und Waschhaus stehen frei zu beiden Seiten des Hofs. Verbindungen zum Hauptbau waren geplant, aber es fehlte das Geld. Vollendet wurden die Flügel bis 1756 unter Karl Behaghel von Adlerskron.']),()=>{
    for(const [u0,u1,v0,v1] of PAVILIONS){
      const E=15.95,ring=box(u0,u1,v0,v1),F=facesOf(ring),open=[],cu=(u0+u1)/2,cv=(v0+v1)/2,right=u0>0,court=F[right?0:2],inner=F[v0<60?1:3],gate=v0>60&&F[1]
      F.forEach(f=>{const c=f.long/2;for(const a of [-3.6,0,3.6]){if(f!==inner)open.push(win(f,c+a,10.7,1.25,2.75));if(f===inner)continue;if(f===court&&!a)open.push(door(f,c,3.1,1.35,3.75));else if(f===gate&&!a)open.push(t.win(f,c,1.95,1.9,2,{kind:'round',key:false,sill:0,wood:null,back:'door',ink:TOP}));else open.push(win(f,c+a,4,1.25,2.8,f===gate?{bars:[6,8],wood:'#3c4144'}:{}))}})
      wall(ring,.8,E,open);plinth(ring,.8,3.45);t.belt(ring,9.1,.36,.1);t.cornice(ring,E,{o:.5});for(const f of F)for(const u of [0,f.long-1.3]){quoin(f,u,u+1.3,3.45,9.05);quoin(f,u,u+1.3,9.5,E-.75)}
      const g=(d,y)=>[grow(ring,d),y];roof([g(.62,15.85),g(.1,16.3),g(-.45,17.3),g(-.9,18.5),g(-1.1,19.3),g(-.85,19.36),g(-.95,19.6)]);rim(grow(ring,-.9),19.45);hip(grow(ring,-.95),19.58,V(cu,cv-.4,22.8),V(cu,cv+.4,22.8));chimney(cu,cv,2.1,1.7,21.5,23.7)
      for(const f of F)for(const a of [-3.6,0,3.6])low(f,f.long/2+a,17.15,.5)
      // Steps of dark stone before the door.
      const c=court.long/2;for(let i=0;i<5;i++)loose('#5d5f62',PLAIN,()=>block(court,c-1.1-(4-i)*.32,c+1.1+(4-i)*.32,1.7,2.35+i*.17,1+(4-i)*.32))
    }
    for(const [u0,u1,v0,v1] of WINGS){
      const E=9.35,ring=box(u0,u1,v0,v1),F=facesOf(ring),right=u0>0,court=F[right?0:2],street=F[right?2:0],c=court.long/2,open=[]
      for(const f of [court,street])for(const s of [-1,1])for(const a of [4.6,7.4,10.2])open.push(win(f,c+s*a,4,1.25,2.8));open.push(win(street,c,4,1.25,2.8))
      open.push(t.win(court,c,2.75,2.5,4.7,{kind:'round',e:.42,sill:0,back:'rough',wood:null}))
      wall(ring,.8,E,open);for(const f of [court,street])loose(STONE,PLAIN,()=>block(f,0,f.long,.8,3.45,.1));for(const f of [court,street])loose(WHITE,PLAIN,()=>{block(f,0,f.long,E-.7,E-.52,.16);block(f,0,f.long,E-.36,E-.18,.28);block(f,0,f.long,E-.18,E+.02,.48)})
      // Portal: a round door between rusticated piers under a small gable with an oval window.
      loose('#eceae4',PLAIN,()=>{for(const s of [-1,1]){block(court,c+s*.63-.58,c+s*.63+.58,2.75,6.15,-.1,-.26);block(court,c+s*.63-.42,c+s*.63+.42,3.1,4.2,-.04,-.12);block(court,c+s*.63-.42,c+s*.63+.42,4.4,5.9,-.04,-.12)}});loose('#39434b',15,()=>k.polygon(Array.from({length:11},(_,i)=>P(court,c+Math.cos(i*.31416)*1.25,6.2+Math.sin(i*.31416)*1.25,-.12))));loose('#fbfaf5',PLAIN,()=>{for(let i=1;i<7;i++)k.beam(P(court,c,6.2,-.08),P(court,c+Math.cos(i*.4488)*1.25,6.2+Math.sin(i*.4488)*1.25,-.08),.06,.05);block(court,c-1.3,c+1.3,6.1,6.28,.02,-.26)})
      for(const s of [-1,1]){quoin(court,c+s*2.35-.52,c+s*2.35+.52,3.3,E-.95,.28);loose(WHITE,PLAIN,()=>{block(court,c+s*2.35-.62,c+s*2.35+.62,E-.95,E-.6,.4);block(court,c+s*2.35-.62,c+s*2.35+.62,1.9,3.3,.36)})}loose(WHITE,PLAIN,()=>{block(court,c-.2,c+.2,7.4,8.6,.3);block(court,c-3,c+3,E-.6,E-.2,.34);block(court,c-3.2,c+3.2,E-.2,E+.08,.72);for(const s of [-1,1])k.beam(P(court,c+s*3.1,E+.15,.4),P(court,c,E+2.2,.4),.26,.55)});k.using({ink:YELLOW,kind:PLASTER},()=>k.polygon([P(court,c-2.9,E+.05,.25),P(court,c+2.9,E+.05,.25),P(court,c,E+2,.25)]));loose('#6f86a8',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>P(court,c+Math.cos(i*.5236)*.42,E+.85+Math.sin(i*.5236)*.48,.3))));t.slopes([-1,1].map(s=>[P(court,c+s*3.3,E+.1,.75),P(court,c,E+2.35,.75),P(court,c,E+2.35,-1.6),P(court,c+s*3.3,E+.1,-1.6)]))
      const g=(d,y)=>[box(u0-d,u1+d,v0,v1),y];t.mansard([g(.6,E-.1),g(.1,E+.3),g(-.5,E+1.4),g(-.95,E+2.5),g(-1.1,12.75),g(-.9,12.8),g(-1,13)],{skip:j=>j%2===1});for(const s of [0,1])loose(WHITE,PLAIN,()=>{const a=V(s?u1-1:u0+1,v0,12.85),b=V(s?u1-1:u0+1,v1,12.85);k.beam(a,b,.2,.2)})
      const cu=(u0+u1)/2,A=V(cu,v0,14.9),B=V(cu,v1,14.9);t.slopes([[V(u0+1,v0,13),V(u0+1,v1,13),B,A],[V(u1-1,v0,13),V(u1-1,v1,13),B,A]]);t.ridge(A,B);chimney(cu,(v0+v1)/2+(right?-4:4),1.7,1.1,14,15.8)
      for(const f of [court,street])for(const s of [-1,1])for(const a of [4.6,7.4,10.2])low(f,c+s*a,10.35,.5)
      solid(rect(frame(...court.at(c,.5),court.turn),4,1),1.7,2.75,'#5d5f62')
    }
  })

  k.using(story(['Gate and guard houses','Tor und Wachhäuser'],['The gate and its two guard houses date from 1719 and 1720. The gilded lions with the arms of Wied followed in the middle of the century.','Das Tor und seine beiden Wachhäuser entstanden 1719 und 1720. Die vergoldeten Löwen mit dem Wappen der Wied kamen Mitte des Jahrhunderts dazu.']),()=>{
    for(const [cu,cv] of HOUSES){
      const a=4.1,b=.62,E=7.2,ring=R([[-a,-b],[-a,b],[-b,a],[b,a],[a,b],[a,-b],[b,-a],[-b,-a]].map(([u,v])=>[cu+u,cv+v])),F=facesOf(ring),open=[]
      F.forEach((f,i)=>{const c=f.long/2;if(i%2){open.push(win(f,c,3.5,1.45,2.65,{e:.26,bars:[2,3]}));t.rail(f,c,3.5,1.45,2.6);for(const u of [0,f.long-.45])quoin(f,u,u+.45,2.4,E-.7);t.dormer(f,c,7.95,.4,{w:1.1,h:1.4,wide:.7,high:1.05,deep:1.3,rise:.42})}else quoin(f,0,f.long,2.4,E-.7)})
      wall(ring,.4,E,open);plinth(ring,.4,2.4);t.cornice(ring,E,{o:.5});const g=(d,y)=>[grow(ring,d),y];roof([g(.62,7.1),g(.1,7.45),g(-.3,8.2),g(-.62,9),g(-.75,9.6),g(-.55,9.65),g(-.62,9.8)]);rim(grow(ring,-.6),9.72)
      const top=[...L(cu,cv)],tip=[top[0],11.1,top[1]],q=grow(ring,-.62).map(([x,z])=>[x,9.78,z]);t.slopes(q.map((s,i)=>[s,q[(i+1)%8],tip]));q.forEach(s=>t.ridge(s,tip));loose('#6b6f72',PLAIN,()=>k.cone(top[0],top[1],.08,.05,11,16.6,6));loose(GOLD,PLAIN,()=>k.cone(top[0],top[1],.17,.17,16.5,16.85,7))
    }
    const v=93.7,y=1.75,f=face(L(GATE-5,v),L(GATE+5,v)),c=5
    // Piers with caps and lanterns.
    for(const s of [-1,1]){
      const [x,z]=L(GATE+s*2.65,v),e=.8,n=.35,eight=(d,y0,y1,ink,kind)=>k.using({ink,kind,loose:true},()=>k.solid(R([[-e,-n],[-e,n],[-n,e],[n,e],[e,n],[e,-n],[n,-e],[-n,-e]].map(([a,b])=>[GATE+s*2.65+a*d,v+b*d])),y0,y1));eight(1.04,.8,2.5,STONE,PLAIN);eight(1,2.5,5.5,YELLOW,PLASTER);eight(1.1,5.5,5.75,WHITE,PLAIN);eight(1.24,5.75,6,WHITE,PLAIN);eight(1.38,6,6.2,TOP,PLAIN)
      loose(IRONS,IRON,()=>{k.cone(x,z,.4,.1,6.2,6.6,8);k.cone(x,z,.07,.07,6.6,7.2,6);k.cone(x,z,.22,.38,7.2,7.35,6);for(let i=0;i<6;i++){const a=i*1.0472;k.beam([x+Math.sin(a)*.24,7.35,z+Math.cos(a)*.24],[x+Math.sin(a)*.38,8.2,z+Math.cos(a)*.38],.05,.05)}k.cone(x,z,.44,.12,8.2,8.6,6)});loose(GOLD,PLAIN,()=>k.cone(x,z,.12,.03,8.6,8.95,6));loose('#e9e4cf',15,()=>k.cone(x,z,.2,.34,7.36,8.18,6))
      // The walls to the guard houses, the right one with a small door.
      const g=s<0?face(L(GATE-4.7,v),L(GATE-3.4,v)):face(L(GATE+3.4,v),L(GATE+4.7,v)),w=g.long;k.using({ink:YELLOW,kind:PLASTER},()=>s<0?k.solid(rect(g.frame(w/2),w,.6),.8,4.9):(block(g,0,.12,.8,4.9,.3,-.3),block(g,w-.12,w,.8,4.9,.3,-.3),block(g,0,w,4.1,4.9,.3,-.3)));loose(STONE,PLAIN,()=>block(g,0,w,4.9,5.1,.4,-.4));t.scrolls(g,[0,5.1],[w,5.1],{h:.75,out:0,every:.65});if(s>0)loose(IRONS,IRON,()=>{for(let u=.2;u<w-.1;u+=.16)k.beam(P(g,u,1.8),P(g,u,3.6),.035);for(const h of [2,3.5])k.beam(P(g,.12,h),P(g,w-.12,h),.05)})
    }
    // Two wings of the gate stand open under an arch of scrolls.
    for(const s of [-1,1]){const g=face(L(GATE+s*1.75,v),L(GATE+s*1.62,v-1.8));loose(IRONS,IRON,()=>{for(let u=0;u<=g.long;u+=.15)k.beam(P(g,u,y+.1),P(g,u,y+3.2),.035);for(const h of [.15,1.1,2.2,3.15])k.beam(P(g,0,y+h),P(g,g.long,y+h),.06)})}
    loose(IRONS,IRON,()=>{const q=(u,h)=>P(f,c+u,y+h),bow=u=>1-(u/1.85)**2;for(let i=0;i<16;i++){const a=-1.85+i*.23125,b=a+.23125;k.beam(q(a,3.3+bow(a)*.45),q(b,3.3+bow(b)*.45),.08,.07);k.beam(q(a,3.75+bow(a)*.75),q(b,3.75+bow(b)*.75),.09,.09)}for(let i=0;i<9;i++){const a=-1.6+i*.4,h=3.52+bow(a)*.6;let last;for(let j=0;j<=8;j++){const s=j*.85,r=(1-j*.09)*.24,e=q(a+Math.cos(s)*r*(i%2?1:-1),h+Math.sin(s)*r);if(last)k.beam(last,e,.045,.045);last=e}}for(let i=0;i<9;i++){const a=i*.69813;k.beam(q(Math.cos(a)*.62,5.5+Math.sin(a)*.85),q(Math.cos(a+.7)*.62,5.5+Math.sin(a+.7)*.85),.12,.1)}})
    t.arms(f.part(0,10,.02),c,y+4.4,2.9,{ink:GOLD});loose('#b3262c',PLAIN,()=>{for(let i=0;i<4;i++)k.beam(P(f,c-.36+i*.02,y+5.05+i*.2,.42),P(f,c+.36-i*.02,y+5.25+i*.2,.42),.1,.05);const [x,,z]=P(f,c,0);k.cone(x,z,.42,.3,y+6.25,y+6.6,9)});loose('#f0efe8',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>P(f,c+Math.cos(i*.5236)*.42,y+5.5+Math.sin(i*.5236)*.6,.38))))
    // Two old cannons with their balls stand before the gate.
    for(const s of [-1,1]){const u=GATE+s*3.4,[x,z]=L(u,98.6),h=ground(x,z);loose('#50565a',PLAIN,()=>{const q=(a,b,e)=>{const [x,z]=L(u+e,98.6+a);return [x,h+b,z]};k.beam(q(-1.1,.75,0),q(1.5,1.25,0),.36,.36);k.beam(q(-1.3,.7,0),q(-1,.77,0),.46,.46);for(const e of [-.38,.38]){k.beam(q(-1.3,.25,e),q(.7,.75,e),.14,.5);for(const a of [-.9,.45])k.beam(q(a,.25,e-.1),q(a,.25,e+.1),.5,.5)}});const [a,b]=L(u+s*1.1,98.8);loose('#3b4043',PLAIN,()=>k.cone(a,b,.55,.05,ground(a,b),ground(a,b)+.7,8))}
  })

  k.using(story(['Court','Ehrenhof'],['Two lawns with vases of stone and corners of box lie before the palace. An iron fence with gilded points closes the court towards the town.','Zwei Rasenflächen mit Steinvasen und Ecken aus Buchs liegen vor dem Schloss. Ein Eisenzaun mit vergoldeten Spitzen schließt den Hof zur Stadt ab.']),()=>{
    for(const u of [-17,17]){const [x,z]=L(u,47.6),h=ground(x,z);for(const [w,a,b] of [[1.5,-.5,.25],[1.15,.25,1.35],[1.4,1.35,1.55]])at(u,47.6,w,w,h+a,h+b,TOP);loose(TOP,PLAIN,()=>{k.cone(x,z,.3,.16,h+1.55,h+1.85,10);k.cone(x,z,.16,.55,h+1.85,h+2.3,12);k.cone(x,z,.55,.5,h+2.3,h+2.9,12);k.cone(x,z,.5,.72,h+2.9,h+3.1,12)})}
    for(const [u,v] of [[-29.2,21],[29.2,21],[-29,76],[29,76]]){const e=3.9,h=ground(...L(u,v)),q=(a,b)=>L(u+a,v+b),hedge=(a,b)=>loose('#476430',LEAVES,()=>k.solid(rect(face(a,b).frame(Math.hypot(b[0]-a[0],b[1]-a[1])/2),Math.hypot(b[0]-a[0],b[1]-a[1])+.6,.75),h-.2,h+.75));loose('#dcd6c6',PAVING,()=>t.up([q(-e,-e),q(e,-e),q(e,e),q(-e,e)].map(([x,z])=>[x,h+.09,z])));for(const [a,b,c,d] of [[-e,-e,e,-e],[e,-e,e,e],[e,e,-e,e],[-e,e,-e,-e],[-e,-e,-1,-1],[e,-e,1,-1],[e,e,1,1],[-e,e,-1,1]])hedge(q(a,b),q(c,d));const [x,z]=q(0,0);t.tub(x,z,h,{r:.75,h:.5,ink:'#4d6b34',pot:TOP})}
    const pier=(u,v)=>{const [x,z]=L(u,v),h=ground(x,z),g=frame(x,z,AXIS+90);solid(rect(g,1,1),h-1,h+.75,WHITE);k.using({ink:YELLOW,kind:PLASTER,loose:true},()=>k.solid(rect(g,.9,.9),h+.75,h+3));for(const [w,a,b] of [[1.05,.75,.95],[1,3,3.2],[1.2,3.2,3.35],[1.4,3.35,3.5]])solid(rect(g,w,w),h+a,h+b,WHITE)}
    const fence=(a,b)=>{const f=face(L(...a),L(...b)),h=ground(...f.at(f.long/2));k.using({ink:'#e9e8e4',kind:PLASTER},()=>k.solid(rect(f.frame(f.long/2),f.long,.5),h-1,h+.8));loose(IRONS,IRON,()=>{for(const y of [.95,1.6,2.45])k.beam(P(f,.4,h+y),P(f,f.long-.4,h+y),.05);for(let u=.6;u<f.long-.5;u+=.27)k.beam(P(f,u,h+.8),P(f,u,h+2.75),.034)});loose(GOLD,PLAIN,()=>{for(let u=.6;u<f.long-.5;u+=.27)k.beam(P(f,u,h+2.75),P(f,u,h+2.98),.06)})}
    for(const s of [-1,1]){const from=s<0?-12.6:14,to=s*45,n=5,at=i=>[from+(to-from)*i/n,93.6];for(let i=0;i<=n;i++){pier(...at(i));if(i)s<0?fence(at(i),at(i-1)):fence(at(i-1),at(i))}}
    // The tall iron gate beside the wing on the right, with gilded ovals.
    const f=face(L(45,92.6),L(45,87)),h=ground(...f.at(2.8)),c=f.long/2;loose(IRONS,IRON,()=>{for(const u of [.1,f.long-.1])k.beam(P(f,u,h),P(f,u,h+4.4),.24,.24);for(let u=.35;u<f.long-.2;u+=.2)k.beam(P(f,u,h+.1),P(f,u,h+4.1),.034);for(const y of [.15,1.1,3.5,4.1])k.beam(P(f,.1,h+y),P(f,f.long-.1,h+y),.06);for(const s of [-1,1]){k.beam(P(f,c+s*2.2,h+4.15),P(f,c+s*1.2,h+4.75),.07);k.beam(P(f,c+s*1.2,h+4.75),P(f,c,h+5.3),.07)}});loose(GOLD,PLAIN,()=>{for(const u of [.1,f.long-.1]){const [x,z]=f.at(u);k.cone(x,z,.16,.05,h+4.4,h+4.8,7)}const [x,z]=f.at(c);k.cone(x,z,.05,.22,h+5.3,h+5.6,7);k.cone(x,z,.22,.03,h+5.6,h+5.9,7);for(const s of [-1,1])for(let i=0;i<12;i++){const a=i*.5236,q=(a,r)=>P(f,c+s*1.15+Math.cos(a)*.5*r,h+2.2+Math.sin(a)*.8*r,0);k.beam(q(a,1),q(a+.5236,1),.06);k.beam(q(a,.6),q(a+1.05,.95),.04)}})
    for(const [u,v,b,c] of [[2,12,200,'#5b5148'],[1.2,12.6,190,'#7a4a44'],[-1.5,60,30,'#4a5a72'],[3,106,210,'#4f6a5a']]){const [x,z]=L(u,v);p.person(x,z,b,{coat:c})}
  })
}

const drawn=(u,v)=>Math.abs(u)<27.5&&v>-18&&v<6||Math.abs(u)>43&&Math.abs(u)<59&&v>34&&v<88||Math.abs(u)<14&&v>89&&v<98
export const castle=inValley(town,{river:-3,vines:600},{
  id:'neuwied',name:['Neuwied Palace','Schloss Neuwied'],place:['Neuwied, Germany','Neuwied, Deutschland'],spot:[7.4554,50.4294],zero:60,survey:120,office:'rp',park:120,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e6d6ae',PLASTER],trim:'#dcd8cc',roof:[SLATES,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{for(const b of data)if(b.foot.some(r=>drawn(...back(...middle(r)))))b.skip=true;return []}},
  clear:(x,z)=>{const [u,v]=back(x,z);return Math.abs(u)<43&&v>-19&&v<92||drawn(u,v)||Math.abs(u)<12&&v>97&&v<112},mini:{view:[[-39,6,24],154,30,190],foot:0},
  soil:{uGrass:'#6f8a45',uDry:'#7c8850',uSoil:'#8c8270',uRock:'#9a9384',uTree:'#4c6433',uPath:'#cfc5b0',uWater:'#4f6558'},
  more:draw,
  about:['Outlines and heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Fronts, roofs, portico, gate, fence and figures are drawn by hand after photographs from the court, the square and the air, to about a quarter of a metre. No photograph shows the garden front and the outer sides of the wings, so their windows are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Fronten, Dächer, Portikus, Tor, Zaun und Figuren sind von Hand nach Fotografien vom Hof, vom Platz und aus der Luft gezeichnet, auf etwa einen Viertelmeter genau. Die Gartenseite und die Außenseiten der Flügel zeigt keine Fotografie, ihre Fenster sind daher geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace of the 18th century, still the home of the family zu Wied.','Das Schloss des 18. Jahrhunderts, noch heute Wohnsitz der Familie zu Wied.']]],
  home:[[-45,8,10],162,14,112],
  sights:[[['Court and main building','Ehrenhof und Hauptbau'],[-54,9,-6],154,6,70],[['Portico','Portikus'],[-59,8.5,-15],166,5,28],[['Wing with its portal','Flügel mit Portal'],[8,8,16],262,7,46],[['Gate with the lions','Tor mit den Löwen'],[-18.6,5,65],154,3,24],[['Square before the gate','Platz vor dem Tor'],[-20,6,62],140,8,55],[['From above','Von oben'],[-40,4,20],120,42,190]],
  story:[
    ['Count Friedrich III of Wied founded a new town on the Rhine in 1653 and built his house beside it. French troops destroyed that house in 1694.','Graf Friedrich III. zu Wied gründete 1653 eine neue Stadt am Rhein und baute sein Haus daneben. Französische Truppen zerstörten es 1694.'],
    ['His son Friedrich Wilhelm began the present palace about 1707. The architect Julius Ludwig Rothweil planned it as a horseshoe after French models. The main building was ready in 1713.','Sein Sohn Friedrich Wilhelm begann um 1707 das heutige Schloss. Der Baumeister Julius Ludwig Rothweil plante es nach französischem Vorbild als Hufeisen. Der Hauptbau war 1713 fertig.'],
    ['The money ran out before the wings could be joined to the house. They were finished on their own by 1756.','Das Geld reichte nicht, um die Flügel mit dem Haus zu verbinden. Bis 1756 wurden sie für sich allein vollendet.'],
    ['Prince Maximilian of Wied, born here, travelled in Brazil and North America and wrote famous books about both. In 1948 a fire destroyed the middle of the right wing.','Der hier geborene Prinz Maximilian zu Wied reiste durch Brasilien und Nordamerika und schrieb berühmte Bücher darüber. 1948 zerstörte ein Brand die Mitte des rechten Flügels.']],
  sources:[['KuLaDig: Schloss Neuwied','https://www.kuladig.de/Objektansicht/O-99073-20140811-2'],['Romantischer Rhein: Schloss Neuwied','https://www.romantischer-rhein.de/en/a-schloss-neuwied'],['Ancient History Sites: Neuwied Castle','https://www.ancient-history-sites.com/?p=242390']]
})
