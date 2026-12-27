import {arc,ASHLAR,CLOTH,DARK,frame,grow,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,within} from './kit.js'
import {face,mason,side} from './facade.js'
import {props} from './props.js'
import {southern} from './southern.js'

// Pena Palace above Sintra. Outlines from OpenStreetMap (ODbL); the great round tower is missing there and stands where the outline
// of its neighbours leaves a round gap. Heights are measured in photographs from the south and the north-east.
// Level 0 is the terrace before the tiled palace.
const ROAD=[[52,48,-16],[42,41,-14.8],[39.8,36,-14.4],[39.8,23.5,-13.8],[42,6,-13.2],[41,-3,-13],[35,-6,-12.8],[29.8,-4,-12.7],[27.3,1.5,-12.6],[26.2,7,-12.5],[23.6,14.6,-12.4],[21.2,20.5,-12.3],[17,26.5,-12.2],[13,28.5,-12.1]]
const BASE=[[-23.3,7.2],[-25,20],[-26,38],[-20,42],[-10,53],[-3.2,53.3],[10,36.6],[12.5,21],[18.6,13],[17.5,-8],[24,-8],[33,-9],[40.5,-14],[43,-22],[43,-53],[8,-55],[-9,-41],[-12,-30],[-16.1,-21.7]]
const LOOP=[[39.8,36],[42,6],[41,-3],[35,-6],[29.8,-4],[26.2,7],[23.6,14.6],[17,26.5]]
const toRoad=(x,z)=>{let best=1e9,y=0;for(let i=0;i<ROAD.length-1;i++){const [a,b,p]=ROAD[i],[c,d,q]=ROAD[i+1],ex=c-a,ez=d-b,t=Math.max(0,Math.min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez))),r=Math.hypot(a+ex*t-x,b+ez*t-z);if(r<best){best=r;y=p+(q-p)*t}}return [best,y]}
const soft=t=>{const k=Math.max(0,Math.min(1,t));return k*k*(3-2*k)}
const IN=grow(BASE,-3)
export function land(x,z,natural){
  if(within(IN,x,z))return -15
  const [r,y]=toRoad(x,z)
  if(r<3.2)return y-.12
  if(within(LOOP,x,z))return y+.25
  // The hill falls away around the palace; the rocks to the west reach up to the Courtyard of Arches.
  const near=Math.hypot(x,z),low=x>-6?Math.min(natural,-11.5+Math.max(0,near-60)*.02):Math.min(natural,-3.5),h=natural+(low-natural)*(1-soft((near-55)/50))
  return y-.12+(h-y+.12)*soft((r-3.2)/9)
}

export function build(k,ground){
  const {person,tree,rock,banner}=props(k,ground),{palm,machicoulis}=southern(k,ground),{roll}=k,u=k.using
  const GOLD='#e0b45a',RED='#a25a50',LILAC='#a99cab',GREY='#a5a39c',STONE='#cbc3b2',CREAM='#e8dba8',WHITE='#eeebe2',LEMON='#e6cf74',DOME='#77857f'
  const m=mason(k,{stone:STONE,trim:STONE,roof:DOME,metal:'#5b5a50'}),{block,arch,loose,dress,crown,finial,quoins,figure,balustrade,saddle,gable}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),on=(ink,draw,kind=PLASTER)=>u({ink,kind},draw)
  const wins=(f,y,us,{w=1.1,h=2,kind='round',ink=STONE}={})=>dress(f,[[y,us,{n:1,w,h,kind,deep:0,ink,bars:[1,3,'#eceae2']}]])
  const lathe=(x,z,row,n=32)=>{for(let i=0;i<row.length-1;i++)k.cone(x,z,row[i][0],row[i+1][0],row[i][1],row[i+1][1],n,{under:i===0,over:i===row.length-2})}
  const drum=(x,z,r,y0,y1,o={})=>k.solid(arc(x,z,r,0,360,o.n??40),y0,y1,o)
  const cupola=(x,z,r,y,h,{ink=LEMON,n=24,ribs=0,top=1.4}={})=>{const row=Array.from({length:9},(_,i)=>{const t=i/8*Math.PI/2;return [Math.max(.02,r*Math.cos(t)),y+h*Math.sin(t)]});loose(ink,PLAIN,()=>{lathe(x,z,row,n);for(let i=0;i<ribs;i++){const a=i/ribs*6.2832,p=([q,b])=>[x+Math.sin(a)*(q+.03),b,z-Math.cos(a)*(q+.03)];for(let j=0;j<7;j++)k.beam(p(row[j]),p(row[j+1]),.1,.1)}});if(top)finial(x,y+h,z,top)}
  /** Small arches on corbels with a breastwork and merlons above, as nearly every wall here ends. */
  const crest=(f,y,{ink=STONE,out=.4,merlon=.75,gap=.6,u0=0,u1=f.long,every=.95,breast=.45,high=.6}={})=>{machicoulis(f,u0,u1,y,{every,out,drop:.55,ink,stone:ink,thick:.22,steps:2});loose(ink,PLASTER,()=>{block(f,u0-out*.4,u1+out*.4,y,y+breast,out,-.15);const n=Math.max(1,Math.round((u1-u0+gap)/(merlon+gap))),e=(u1-u0+gap)/n;for(let i=0;i<n;i++)block(f,u0+i*e,u0+i*e+e-gap,y+breast,y+breast+high,out,out-.4)})}
  /** The stepped merlons of the old monastery. */
  const jagged=(f,y,{ink='#99958c',u0=0,u1=f.long,every=1.7}={})=>loose(ink,PLAIN,()=>{block(f,u0,u1,y-.3,y,.18,-.4);const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)for(const [a,h] of [[.62,0],[.42,.35],[.2,.7]])block(f,u0+(i+.5)*e-a,u0+(i+.5)*e+a,y+h,y+h+.36,.02,-.32)})
  const ringed=(x,z,r,y,h=.3,out=.2,ink=STONE)=>loose(ink,PLAIN,()=>{const p=arc(x,z,r,0,360,32);k.band(p,0,k.lengthOf(p),-.05,out,y,y+h)})
  const turretTop=(x,z,r,y0,y1,{ink=RED,tip=1.9}={})=>{loose(GREY,PLAIN,()=>{k.cone(x,z,.1,r,y0-1.5,y0,12);k.cone(x,z,r+.12,r+.12,y0,y0+.2,12);k.cone(x,z,r+.14,r+.14,y1-.2,y1,12);k.cone(x,z,r+.05,.05,y1,y1+tip,12);k.cone(x,z,.12,.02,y1+tip-.1,y1+tip+.5,6)});on(ink,()=>drum(x,z,r,y0,y1,{n:12}));loose('#3b332c',DARK,()=>{for(let i=0;i<4;i++){const f=side(x,z,r,i*90+45,.5);block(f,.14,.36,y1-1.1,y1-.45,.03)}})}
  const tube=(x,z,r,y0,y1,ink,o={})=>{on(ink,()=>drum(x,z,r,y0,y1));crown(x,z,r,y1,{out:.4,drop:.9,breast:.5,high:.6,merlon:.7,gap:.5,ink:STONE,...o})}

  /* ---- Rock, platforms and grey walls ---- */
  named(['Walls and wall walk','Mauern und Wehrgang'],['Grey walls with broad pointed arches and slender buttress towers carry the terraces. A walk runs along their top around the palace.','Graue Mauern mit weiten Spitzbögen und schlanken Pfeilertürmen tragen die Terrassen. Auf ihnen läuft ein Wehrgang um den Palast.'],()=>{
    const E=face([9.6,12.2],[16.9,-10.6])
    on('#a8a7a6',()=>{
      k.solid([[-13.7,26.3],[-3,27.4],[-.5,20],[9.6,12.2],[16.9,-10.6],[9.8,-19],[0,-20],[-9,-2],[-16,12]],-15,-3,{top:['#b9b1a2',PAVING],openings:[4.2,11.7,19.2].map(v=>[E.at(v),-12.5,'pointed',4.4,7.2,2.6,'stone'])})
      k.solid([[16.9,-10.6],[24,-8.5],[33,-9.5],[40.3,-14],[42.5,-22],[42.5,-53],[8,-55],[-1,-47],[4,-30],[9.8,-19]],-15,-3,{top:['#b9b1a2',PAVING]})
    })
    loose(WHITE,PLASTER,()=>{for(const v of [4.2,11.7,19.2]){const n=7,w=4.4,p=(a,b,o=.06)=>{const [x,z]=E.at(v+a,o);return [x,b,z]};for(const s of [-1,1]){let e=[s*w/2,-12.5];for(let i=0;i<=n;i++){const t=i/n*Math.PI/3,g=[s*(-w/2+w*Math.cos(t)),-12.5+7.2-w*.86+w*Math.sin(t)*.993];k.beam(p(...e),p(...g),.3,.25);e=g}}const [x,z]=E.at(v,-2.55),g=frame(x,z,E.turn);k.box(g,4.3,.1,-12.5,-7.6);const q=E.part(v-2.2,v+2.2,-.25);block(q,0,4.4,-12.5,-11.4,.05,-.3);for(let i=0;i<4;i++)block(q,.2+i*1.1,.9+i*1.1,-11.4,-10.9,.05,-.3)}})
    crest(E,-3,{ink:'#b3b1ac'})
    for(const v of [.4,7.95,15.45,22.9]){const [x,z]=E.at(v,.7);on('#a8a7a6',()=>{k.cone(x,z,2.5,1.45,-16,-8.6,20);k.cone(x,z,1.45,1.15,-8.6,-4,20)});for(const y of [-12.2,-8.7,-4.1])ringed(x,z,y<-12?1.98:y<-8?1.45:1.15,y,.22,.14);tube(x,z,1.25,-4,-1.4,CREAM,{ink:WHITE,out:.32,drop:.8,breast:.4,merlon:.55,gap:.45})}
    const N=[[16.9,-10.6],[24,-8.5],[33,-9.5],[40.3,-14],[42.5,-22],[42.5,-53],[8,-55]];for(let i=0;i<N.length-1;i++)crest(face(N[i],N[i+1]),-3,{ink:'#b3b1ac'})
    loose('#a8a7a6',PLASTER,()=>{for(let i=0;i<N.length-1;i++){const f=face(N[i],N[i+1]);block(f,0,f.long,-15.5,-8,.02,-.1,1.2)}})
    turretTop(40.6,-14,.8,-3.4,-.6,{ink:'#a8a7a6',tip:.9});turretTop(42.6,-53,.8,-3.4,-.6,{ink:'#a8a7a6',tip:.9})
  })
  // The upper terrace with its red breastwork.
  const UP=[[-13,27],[-5.9,21.4],[.8,12.9],[3.4,12],[5.6,7.4],[8,3.9],[11.6,-4],[12.6,-10.8],[9.8,-19],[0,-20],[-9,-2],[-16,12]]
  on(RED,()=>{k.solid(UP,-3.1,0,{top:['#c0b5a2',PAVING]});for(const i of [1,2,3,4,5,6]){const f=face(UP[i],UP[i+1]);block(f,0,f.long,0,.95,0,-.35);loose(STONE,PLAIN,()=>block(f,0,f.long,.95,1.1,.08,-.42))}})

  /* ---- The great tower ---- */
  named(['Great tower','Großer Turm'],['The mighty round tower with its ribbed dome belongs to the New Palace. Ferdinand II first planned rooms for the princes here.','Der mächtige runde Turm mit seiner gerippten Kuppel gehört zum Neuen Palast. Hier waren Gemächer der Prinzen vorgesehen.'],()=>{
    const [x,z,r]=[-17.6,20.2,7];on(GOLD,()=>drum(x,z,r,-15,18,{n:56}))
    for(const [y,h] of [[1,2.2],[6.6,2.2],[12.3,2.2]])for(const b of [62,92,122,152,182,212,300,330])wins(side(x,z,r,b,3),y,[1.5],{w:1.25,h})
    for(const y of [0,5.3,10.9,16.3])ringed(x,z,r,y,.32,.22,'#c9a55c');crown(x,z,r,18,{out:.55,drop:1.1,breast:.45,high:.55,merlon:.8,gap:.6,ink:'#d3b06c'})
    on(GOLD,()=>drum(x,z,6.1,17.9,19.4,{n:48}));cupola(x,z,6.1,19.3,5.9,{ink:DOME,n:40,ribs:20,top:0})
    loose('#66736c',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*45+20,f=side(x,z,5.75,a,1.5);k.plate(f.frame(.75,.1),[[-.7,19.3],[.7,19.3],[.7,20.6],[0,21.7],[-.7,20.6]],[],.5)}lathe(x,z,[[1.1,25],[1,25.5],[.7,25.6],[.62,27],[.9,27.1],[.75,27.5],[.3,28.2],[.05,28.6]],14)});loose('#2f3438',DARK,()=>{for(let i=0;i<8;i++){const f=side(x,z,5.75,i*45+20,1.5);block(f,.4,1.1,19.6,20.7,.38,.3)}});finial(x,28.4,z,2.2)
    // Stair tower on its western side.
    tube(-25,23.6,2.5,-15,21,GOLD,{ink:'#d3b06c',drop:.7,out:.3});for(const y of [4,9,14,18.5])for(const b of [215,270,325])m.oval(side(-25,23.6,2.5,b,1.6),.8,y,.38,.38,{ink:'#66655f'})
  })

  /* ---- Tiled palace ---- */
  named(['Tiled palace','Gekachelter Palast'],['The front of the New Palace is clad in tiles with a raised pattern, in violet grey between frames of stone. Ferdinand II built it beside the monastery after 1840; Baron von Eschwege led the works.','Die Front des Neuen Palastes ist mit Reliefkacheln in violettem Grau zwischen Steinrahmen verkleidet. Ferdinand II. ließ ihn nach 1840 neben dem Kloster bauen; die Arbeiten leitete Baron von Eschwege.'],()=>{
    const F=face([-7.9,14.7],[-.6,3.1]),W=face([-9.5,-2.3],[-16.8,9.3]);on(LILAC,()=>k.solid([[-7.7,-1.2],[-9.5,-2.3],[-16.8,9.3],[-14.9,10.5],[-17,14],[-12,17],[-9.7,13.6],[-7.9,14.7],[-.6,3.1],[-2.5,2],[-.9,-.5],[-6.1,-3.6]],-6,13.2,{openings:[[F.at(6.85),0,'pointed',2.6,4.3,1.2,'dark']]}),ASHLAR)
    wins(F,1.2,[2.3,11.4],{w:1.3,h:2.5});wins(F,6.3,[2.3,6.85,11.4],{w:1.4,h:2.7});wins(F,10.4,[2.3,4.6,9.1,11.4],{w:.9,h:1.5});m.oval(F,6.85,11.4,.75,.75)
    loose(STONE,PLAIN,()=>{arch(F,6.85,0,2.4,1.5,.55,.35,12);block(F,4.3,9.4,5.4,5.7,1.2);for(let i=0;i<4;i++)block(F,4.6+i*1.4,5+i*1.4,4.7,5.4,1.1,-.1,.2);for(const y of [5,9.6])block(F,0,F.long,y,y+.25,.15);for(const v of [0,F.long-.7])block(F,v,v+.7,0,13,.12);block(F,4,4.5,5.7,13,.1);block(F,9.2,9.7,5.7,13,.1)});balustrade(F,4.4,9.3,5.7,{h:.9,out:.95});crest(F,13.2)
    // Behind, to the Courtyard of Arches, one half is plain yellow with a bay.
    on('#dcb768',()=>{block(W,5.4,W.long,0,13,.18);block(W,7.4,12.2,0,12.6,1.5)});const B=W.part(7.4,12.2,1.5),Y=W.part(5.4,W.long,.18);wins(W,4.6,[1.5,3.8],{h:2.6});wins(W,9.4,[1.5,3.8],{h:1.5});wins(W,.6,[2.6],{h:2.2});wins(B,4.6,[1.4,3.4],{w:1.2,h:2.6});wins(B,.4,[1.4,3.4],{h:2});wins(Y,4.6,[1],{h:2.6});crest(W,13.2,{ink:'#8f8b80',merlon:.4,gap:.3});crest(B,12.5,{ink:'#8f8b80',merlon:.4,gap:.3})
    loose('#c08a72',TILES,()=>{const [x,z]=F.at(6.85,-5.4);k.roof(frame(x,z,F.turn),13,9.4,13.3,1.7,{over:.1,hip:4})});for(const v of [1,12.5]){const [x,z]=F.at(v,-9);loose('#d5b467',PLAIN,()=>{k.cone(x,z,.45,.4,12,16.2,10);k.cone(x,z,.65,.65,16.2,16.7,10)})}
  })
  named(['Triton gate','Tritonentor'],['A creature half man, half fish crouches in a shell of coral under the bay window and carries a tree on his shoulders. It stands for the creation of the world. The way to the Courtyard of Arches leads below him.','Ein Wesen, halb Mensch, halb Fisch, hockt unter dem Erker in einer Muschel aus Korallen und trägt einen Baum auf den Schultern. Es steht für die Erschaffung der Welt. Unter ihm führt der Weg in den Hof der Bögen.'],()=>{
    const G=face([-.9,-.5],[4.1,-8.9]),v=G.long/2;on(STONE,()=>k.solid([[4.1,-8.9],[-.4,-11.6],[-5.4,-3.2],[-.9,-.5]],-3,13,{openings:[[G.at(v),0,'pointed',2.8,4.2,4.6,'dark']]}),ASHLAR);crest(G,13,{u0:2.2,u1:G.long-2.2});const H=face([-.4,-11.6],[-5.4,-3.2]);on('#dcb768',()=>block(H,0,H.long,0,12.9,.15));const J=H.part(0,H.long,.15);wins(J,5.2,[2.2,4.9,7.6],{h:2.3});wins(J,9.6,[2.2,4.9,7.6],{h:1.5});crest(J,13);dress(J,[[0,[4.9],{n:1,w:2.6,h:3.8,kind:'pointed',deep:0,sill:false}]])
    const [x,z]=G.at(v,.1),o=arc(x,z,1.95,G.turn-90,G.turn+90,6),b=Math.atan2(G.n?.[0]??.86,-(G.n?.[1]??.51))*57.2958
    loose('#b7a88f',PLAIN,()=>{lathe(x,z,[[.3,4.3],[1,5],[1.5,5.9],[2.05,6.7],[2.1,7]],14);lathe(x,z,[[1.85,7],[1.85,10.6],[2.15,10.7],[2.15,11.1],[1.2,12]],8);arch(G,v,0,2.4,1.55,.6,.3,12);for(let i=0;i<16;i++){const a=(b-80+i*10.7)/57.2958,q=1.75+(i%3)*.12,y=5.5+(i*7%5)*.28;k.cone(x+Math.sin(a)*q,z-Math.cos(a)*q,.1,.2,y,y+.18,6);k.cone(x+Math.sin(a)*q,z-Math.cos(a)*q,.2,.08,y+.18,y+.34,6)}for(let i=0;i<9;i++){const a=(b-80+i*20)/57.2958;k.cone(x+Math.sin(a)*2,z-Math.cos(a)*2,.12,.12,7,10.6,6)}})
    for(const d of [-45,0,45])wins(side(x,z,1.86*.924,b+d,1.3),7.7,[.65],{w:.8,h:2.2});const [p,q]=G.at(v,2);figure(p,4.5,q,2.1,{ink:'#a4967e',turn:b})
    for(const [x,z] of [[1.2,.1],[5.6,-7.8]]){
      const R=arc(x,z,2.2,b+22.5,b+382.5,8);on(LILAC,()=>k.solid(R,-3,16.6),ASHLAR);loose(STONE,PLAIN,()=>{for(const [c,d] of R)k.cone(c,d,.26,.26,-.5,16.4,6);const L=k.lengthOf(R);for(const y of [0,4.6,9.2,13.4])k.band(R,0,L,-.05,.16,y,y+.24)})
      for(const d of [-90,-45,0,45,90]){const f=side(x,z,2.2*.924,b+d,1.6);if(!d)wins(f,1.4,[.8],{w:.85,h:1.7});if(d>-90&&d<90)wins(f,6,[.8],{w:.85,h:1.9});wins(f,14.2,[.8],{w:.75,h:1.5})}
      crown(x,z,2.2,16.6,{out:.35,drop:.9,n:8,turn:b+22.5,breast:.5,high:.45,merlon:.6,gap:.4,ink:STONE});on(LEMON,()=>drum(x,z,1.75,16.6,17.7,{n:24}));cupola(x,z,1.8,17.6,1.6)
    }
    on(LEMON,()=>drum(-1.2,-6.2,3.1,12.9,14,{n:28}));cupola(-1.2,-6.2,3.1,13.9,2.4,{n:28,top:1.8})
  })
  on(CREAM,()=>{const r=[[11.3,-23.8],[8.1,-23.7],[6,-23.3],[.5,-20.6],[-.2,-17.1],[1.5,-16],[-1,-11.9],[4.1,-8.9],[5.6,-11.9],[7.5,-11.5]];u({ink:GOLD},()=>k.solid(r,-3,10.6));const f=face([7.5,-11.5],[9.8,-19]),g=face([5.6,-11.9],[7.5,-11.5]);wins(f,1,[1.8,5.4]);wins(f,6,[1.8,5.4],{h:2.3});crest(f,10.6);crest(g,10.6);const w=face([1.5,-16],[-1,-11.9]);wins(w,5,[2.4]);crest(w,10.6)})

  /* ---- Courtyard of Arches ---- */
  named(['Courtyard of Arches','Hof der Bögen'],['An open yard on the western edge of the rock. Horseshoe arches frame the view over the hills to the Atlantic.','Ein offener Hof am Westrand des Felsens. Hufeisenbögen rahmen den Blick über die Hügel bis zum Atlantik.'],()=>{
    on('#d3a955',()=>k.solid([[-9.9,-27.7],[-16.1,-21.7],[-23.3,7.2],[-16.8,9.3],[-9.5,-2.3],[1.5,-16],[-.2,-17.1],[-4.7,-20.7]],-14,.02,{top:['#a79f94',PAVING]}))
    const A=face([-16.1,-21.7],[-23.3,7.2]),C=face([-9.9,-27.7],[-16.1,-21.7]),D=face([-23.3,7.2],[-16.8,9.3]),shoe=(c,y,r)=>{const s=.86;return [[c-r*s,y],[c+r*s,y],[c+r*s,y+2.05],...Array.from({length:13},(_,i)=>{const t=(-30+i*20)/57.2958;return [c+r*Math.cos(t),y+2.6+r*Math.sin(t)]}),[c-r*s,y+2.05]]},dot=(c,y,r)=>Array.from({length:8},(_,i)=>[c+Math.cos(i*.785)*r,y+Math.sin(i*.785)*r])
    const range=(f,n)=>{const e=(f.long-1.2)/n;for(let j=0;j<n;j++){const a=1.2+j*e,w=e-1.2,c=3,s=w/c,cs=[0,1,2].map(i=>-w/2+(i+.5)*s);on(GOLD,()=>k.plate(f.frame(a+w/2,-.3),[[-w/2,0],[w/2,0],[w/2,5.2],[-w/2,5.2]],[...cs.map(x=>shoe(x,1,s*.44)),...cs.slice(1).map(x=>dot(x-s/2,4.55,.3))],.55));for(const x of cs)for(const q of [-1,1]){const [g,h]=f.at(a+w/2+x+q*s*.45,-.3);loose('#8d897f',PLAIN,()=>k.column(g,h,.14,1,3.05,{n:8}))}
        loose('#96928a',PLAIN,()=>{block(f,a,a+w,5.2,5.45,.12,-.75);for(const x of cs){const m0=a+w/2+x;block(f,m0-.65,m0+.65,5.45,5.7,.1,-.7);block(f,m0-.42,m0+.42,5.7,6.3,-.1,-.5);block(f,m0-.6,m0+.6,6.3,6.75,.05,-.65);block(f,m0-.35,m0+.35,6.75,7,-.1,-.5)}})}
      for(let j=0;j<=n;j++){const v=j*e;on(GOLD,()=>block(f,v,v+1.2,-1,6,.35,-.9));loose('#96928a',PLAIN,()=>{const [x,z]=f.at(v+.6,-.28),g=frame(x,z,f.turn);k.roof(g,1.5,1.5,6,.7,{over:.05,hip:.74})})}}
    range(A,3);range(C,1);on(GOLD,()=>block(D,0,D.long,-1,4.6,.02,-.5));crest(D,4.6,{ink:'#96928a',out:.2})
    for(let i=0;i<9;i++)person(-14+roll()*5-i*.3,-14+i*2.2,roll()*360,.02);for(const [x,z] of [[-13,-17],[-19,0]])loose('#4c4a46',PLAIN,()=>{k.cone(x,z,.09,.05,0,3.2,6);k.cone(x,z,.2,.26,3.2,3.7,6);k.cone(x,z,.3,.03,3.7,4,6)})
  })

  /* ---- The monastery ---- */
  named(['Old monastery','Altes Kloster'],['King Manuel I founded the monastery of Our Lady of Pena in 1503 for the monks of Saint Jerome. The earthquake of 1755 damaged it. Ferdinand II bought it empty in 1838 and made it a home. Church and cloister still stand within the red walls.','König Manuel I. stiftete das Kloster Unserer Lieben Frau von Pena 1503 für die Hieronymiten. Das Erdbeben von 1755 beschädigte es. Ferdinand II. kaufte es 1838 leer und machte es zur Wohnung. Kirche und Kreuzgang stehen noch in den roten Mauern.'],()=>{
    const E=face([35,-23.8],[35,-50.8]),NN=face([35,-50.8],[8.9,-50.8]),S=face([9.8,-19],[35,-23.8]),yard=[[16,-42.6],[23.6,-42.6],[23.6,-34.9],[16,-34.9]]
    on(RED,()=>k.solid([[8.9,-50.8],[35,-50.8],[35,-23.8],[11.3,-23.8],[8.1,-23.7],[.7,-36.2],[13.2,-44.8]],-6,8.6,{holes:[yard],top:['#bca893',PAVING]}))
    k.using({ink:'#c9b99a',kind:PAVING},()=>k.lid(yard,.05));for(let i=0;i<4;i++){const q=[yard[0],yard[3],yard[2],yard[1]],f=face(q[(i+1)%4],q[i]);loose(CREAM,PLASTER,()=>{for(const y of [.1,4.2]){for(let j=0;j<3;j++)arch(f,1.27+j*2.53,y,y+2,1,.35,.3,8);for(let j=0;j<=3;j++)block(f,Math.max(0,j*2.53-.22),Math.min(f.long,j*2.53+.22),y,y+3.3,.32);block(f,0,f.long,y+3.3,y+4,.35)}});loose('#4b3d35',DARK,()=>{for(const y of [.1,4.2])for(let j=0;j<3;j++)block(f,.3+j*2.53,2.25+j*2.53,y,y+2.7,.03)})}
    wins(E,3.2,[4.5,7.6,17.5,20.6],{w:1.4,h:2.5});wins(E,-2,[4.5,7.6,17.5,20.6],{w:1.2,h:2});wins(NN,3.2,[4,8,12,16,20],{w:1.2,h:2.2});jagged(E,8.9);jagged(NN,8.9);loose(WHITE,CLOTH,()=>block(E,3.2,9.2,2.4,2.5,3,-.1));loose('#8d897f',PLAIN,()=>{for(const v of [3.3,6.2,9.1]){const [x,z]=E.at(v,2.9);k.cone(x,z,.06,.06,-3,2.4,6)}})
    // The two red towers and the bay between them.
    const keep=(r,y1,tips,step)=>{on(RED,()=>k.solid(r,-8,y1));for(let i=0;i<4;i++){const f=face(r[i],r[(i+1)%4]);quoins(f,0,-3,y1-1,{ink:GREY});quoins(f,f.long,-3,y1-1,{ink:GREY});crest(f,y1,{ink:GREY,high:.75});for(const y of step)wins(f,y,[f.long/2],{w:1,h:1.9})}for(const i of tips)turretTop(...r[i],.7,y1-1.4,y1+2.2,{tip:1.8})}
    keep([[35,-18.4],[39,-18.4],[39,-23.2],[35,-23.2]],14.6,[0,2],[1,6]);keep([[35,-33.2],[38.8,-33.2],[38.8,-37.4],[35,-37.4]],9.4,[1,2],[-1.5,4]);keep([[33.4,-47.2],[37.4,-47.2],[37.4,-51.6],[33.4,-51.6]],12.6,[1,2],[-1.5,4,8.6])
    loose('#c59170',TILES,()=>{k.roof(frame(29.6,-37,0),21,8,8.7,2.1,{hip:3.6,over:.1});k.roof(frame(20,-47,90),19,5.6,8.7,1.7,{hip:2.6,over:.1})})
    // Church range in the west with its gable, the grey turret and the striped spire.
    const c=[[4,-47.4],[-9.2,-38.8],[-4.9,-32.4],[8.2,-41.4]],G=face(c[1],c[2]);on(RED,()=>{k.solid(c,-14,7.6);gable(G,7.5,11.6,{thick:.6})});u({loose:true},()=>saddle(c[1],c[2],c[0],[8.2,-41.4],[-7,-35.6],[6.1,-44.4],7.6,11.4,{ink:'#c59170',kind:TILES,over:.15,seams:0}))
    wins(G,4.4,[G.long/2],{w:1.7,h:2.8});loose('#99958c',PLAIN,()=>{for(let i=0;i<9;i++){const v=.35+i*(G.long-.7)/8,y=7.6+(1-Math.abs(v-G.long/2)/(G.long/2))*4.1;block(G,v-.27,v+.27,y,y+.85,.1,-.5)}});const NW=face(c[0],c[1]);wins(NW,3.4,[3,7,11],{h:2.4});jagged(NW,7.9);quoins(G,0,-3,7.4,{ink:GREY});quoins(G,G.long,-3,7.4,{ink:GREY})
    on('#8f908f',()=>{drum(-10.8,-39.2,2.3,-14,3,{n:12});});on(RED,()=>drum(-10.8,-39.2,1.9,3,6.6,{n:12}));crown(-10.8,-39.2,2.3,3,{out:.5,drop:1,breast:.4,high:.4,ink:GREY,n:12});crown(-10.8,-39.2,1.9,6.6,{out:.4,drop:.8,breast:.5,high:.6,ink:GREY,n:12})
    const ch=[[14.4,-34.3],[9.9,-41.2],[2.2,-36.2],[6.6,-29.3]],gc=face(ch[2],ch[3]);on(RED,()=>{k.solid(ch,8,9.6);gable(gc,9.5,12.4,{thick:.5})});u({loose:true},()=>saddle(ch[2],ch[3],ch[1],ch[0],[4.4,-32.7],[12.2,-37.8],9.6,12.3,{ink:'#c59170',kind:TILES,over:.15,seams:0}))
    on(RED,()=>drum(1.6,-33.4,1.7,4,8.6,{n:8}));loose(GREY,PLAIN,()=>k.cone(1.6,-33.4,1.95,1.95,8.5,8.8,8));for(let i=0;i<22;i++)loose(i%2?'#6f7580':'#e4e3dd',PLAIN,()=>k.cone(1.6,-33.4,1.7*(1-i/22),1.7*(1-(i+1)/22)+.01,8.8+i*.4,9.2+i*.4,8));finial(1.6,17.4,-33.4,1.2)
  })
  named(['Clock tower','Uhrturm'],['The red tower of the monastery was rebuilt under Ferdinand II. Its four corner turrets hang on corbels, and shields form the breastwork below the clock.','Der rote Turm des Klosters wurde unter Ferdinand II. neu gestaltet. Seine vier Ecktürmchen hängen auf Konsolen, und Schilde bilden die Brüstung unter der Uhr.'],()=>{
    const a=[[8.2,-41.4],[13.2,-44.8],[8.9,-50.8],[4,-47.4]],b=[[8.5,-42.9],[11.8,-45.1],[8.7,-49.5],[5.4,-47.3]];on(RED,()=>{k.solid(a,-14,16.8);k.solid(b,16.7,26.4)})
    for(let i=0;i<4;i++){
      const f=face(a[i],a[(i+1)%4]),g=face(b[i],b[(i+1)%4]),v=f.long/2,w=g.long/2
      for(const s of [0,f.long])quoins(f,s,-4,16.4,{ink:'#c9c6bf',w:.9,h:.7});for(const s of [0,g.long])quoins(g,s,17,24.6,{ink:'#c9c6bf',w:.6,h:.6})
      dress(f,[[12.2,[v],{n:2,w:.75,h:2.3,gap:.3,kind:'pointed',deep:0,ink:'#c9c6bf'}],[7,[v],{n:1,w:1,h:2,kind:'pointed',deep:0}]]);loose(GREY,PLAIN,()=>{block(f,v-1.4,v+1.4,11.6,11.85,.9);for(const q of [-1,1])block(f,v+q-.15,v+q+.15,10.9,11.6,.8,-.1,.1);block(f,-.4,f.long+.4,16.4,16.8,.45);block(f,-.3,f.long+.3,16.1,16.4,.25);const n=Math.round(f.long/1.15),e=f.long/n;for(let j=0;j<n;j++)k.plate(f.frame((j+.5)*e,.25),[[-.42,17.1],[0,16.8],[.42,17.1],[.42,18.05],[-.42,18.05]],[],.28)});balustrade(f,v-1.35,v+1.35,11.85,{h:.8,out:.75,every:3,step:.35})
      const d=Math.min(1.45,w-.35);loose('#f1eee3',PLAIN,()=>block(g,w-d,w+d,20.4,20.4+2*d,.08));loose('#24211e',PLAIN,()=>{const p=(t,r,o=.1)=>{const [x,z]=g.at(w+Math.sin(t)*r,o);return [x,20.4+d+Math.cos(t)*r,z]};for(let j=0;j<24;j++)k.beam(p(j/24*6.2832,d*.94),p((j+1)/24*6.2832,d*.94),.05,.05);for(let j=0;j<12;j++)k.beam(p(j/12*6.2832,d*.68),p(j/12*6.2832,d*.88),.11,.05);k.beam(p(0,0),p(2.7,d*.55),.12,.05);k.beam(p(0,0),p(5.9,d*.8),.09,.05)});crest(g,25.4,{ink:'#c9c6bf',breast:.6,high:.75})
      turretTop(...grow(b,.25)[i],.72,23.2,27.6,{tip:2.1})
    }
    loose('#6a675f',PLAIN,()=>k.cone(8.6,-46.2,.05,.03,26.4,33,5))
  })
  // Yellow wing of the monastery with its two storeys of arcades between round bays.
  named(['Arcaded wing','Arkadenflügel'],['Two galleries, one above the other, look south over the terraces. The kitchen and rooms of the court lay behind.','Zwei Galerien übereinander blicken nach Süden über die Terrassen. Dahinter lagen Räume des Hofes.'],()=>{
    const F=face([25,-13.8],[33.4,-16.4]),S=face([9.8,-18.9],[22.6,-18.4]);on(GOLD,()=>k.solid([[9.8,-18.9],[22.6,-18.4],[22.6,-14.4],[25,-13.8],[33.4,-16.4],[35,-18],[35,-23.9],[11.3,-23.9]],-5,7.6,{top:['#bca893',PAVING],openings:[0,1].flatMap(j=>[0,1,2,3,4,5].map(i=>[F.at(1.4+i*1.28),j?4.4:-.6,'round',1.05,2.1,1.5,'dark']))}))
    loose(STONE,PLAIN,()=>{for(const y of [-.6,4.4])for(let i=0;i<6;i++){arch(F,1.4+i*1.28,y+1.55,y+1.55,.53,.12,.07,8);if(i<5){const [x,z]=F.at(2.04+i*1.28,-.1);k.column(x,z,.1,y,y+1.6,{n:8})}}for(const y of [-1.2,2.4,3.7])block(F,0,F.long,y,y+.3,.16);for(const v of [4.2]){block(F,v+.45,v+1.05,-5,7.4,.45)}})
    wins(S,.4,[2.5,6,9.5],{h:2.2});wins(S,4.6,[2.5,6,9.5],{h:1.9});for(const f of [F,S])balustrade(f,0,f.long,7.6,{h:.9,out:.1});on(GOLD,()=>k.solid([[11,-21],[34,-21],[34,-24.4],[11,-24.4]],7.5,11.2));const T=face([11,-21],[34,-21]);wins(T,8.3,[3,7,11,15,19],{w:1.1,h:1.8});jagged(T,11.4)
    for(const [x,z,r] of [[23.7,-14.2,1.95],[34,-16.8,2.4]]){on(GOLD,()=>drum(x,z,r,-7,7.6));ringed(x,z,r,-1.3);ringed(x,z,r,3.6);crown(x,z,r,7.6,{out:.35,drop:.8,breast:.8,high:.02,merlon:.6,gap:.3,ink:STONE});for(const b of r>2?[95,140,185]:[130,190])wins(side(x,z,r,b,2),.3,[1],{w:1.2,h:2.2});if(r>2)for(const b of [80,105,130,155,180,205])wins(side(x,z,r,b,1),4.5,[.5],{w:.75,h:2})}
  })
  on(GOLD,()=>{const r=[[5.9,-27.5],[.7,-36.2],[-9.9,-29.1],[-4.7,-20.7]],f=face(r[3],r[0]),g=face(r[2],r[3]);k.solid(r,-14,6.2,{top:['#b9ad98',PAVING]});loose(STONE,PLAIN,()=>arch(f,3.4,.9,2.5,.65,.3,.12,8));dress(f,[[.9,[3.4],{n:1,w:1.3,h:2.25,deep:0}]]);quoins(f,f.long,0,6.2,{ink:GREY});wins(g,2.6,[3,6.5]);loose('#96928a',PLAIN,()=>{for(const e of [f,g])block(e,0,e.long,6.2,6.6,.1,-.3)});loose(STONE,PLAIN,()=>{for(let i=0;i<3;i++)block(f,2.4,4.4,0,.9-i*.3,.4+i*.4)})})
  loose('#a9a498',PLAIN,()=>k.stairs([-1,-18.6,0],[6.6,-23.6,5.4],2.6))

  /* ---- Southern wing, kitchen terrace ---- */
  named(['Kitchen wing and terrace','Küchenflügel und Terrasse'],['The lowest wing holds the great kitchen. Its roof is a terrace with a wide view, today a café.','Der tiefste Flügel birgt die große Küche. Sein Dach ist eine Terrasse mit weitem Blick, heute ein Café.'],()=>{
    const s=[[-3,27.4],[-6.1,31.5],[-15.2,43.5],[-11.6,46.6],[-3.2,53.3],[10,36.6]],S=face(s[4],s[5]),N=face(s[5],s[0]),W=face(s[2],s[4]),b=[[-6.1,31.5],[-13.7,26.3],[-15.9,27.2],[-22.6,35.7],[-20.5,39.1],[-15.2,43.5]];on(GOLD,()=>{k.solid(s,-16,-1,{top:['#c3b7a2',PAVING]});k.solid(b,-16,-.4,{top:['#c3b7a2',PAVING]})})
    const us=[2.4,6.5,10.6,14.7,18.8];wins(S,-13.2,us,{w:1.3,h:2.1});loose('#b9c0c4',PLAIN,()=>{for(const v of us){block(S,v-.95,v+.95,-7.6,-4.6,.55);block(S,v-1.1,v+1.1,-4.6,-4.4,.7);block(S,v-1.1,v+1.1,-7.8,-7.6,.7)}});for(const v of us)wins(S.part(v-.95,v+.95,.55),-7.2,[.95],{w:1.4,h:2.2,kind:'rect',ink:WHITE})
    wins(N,-7.4,[4,8,12],{h:2.1});wins(W,-7.4,[3],{h:2});for(const f of [S,N,face(s[2],s[3])])crest(f,-1.2);loose(STONE,PLAIN,()=>block(S,0,S.long,-9.6,-9.3,.18))
    const L=face(b[3],b[4]),V=face(b[2],b[3]);crest(face(b[4],b[5]),-.4);crest(V,-.4);wins(V,-7,[3,7]);wins(L,-7,[2])
    tube(-9.3,49.3,3.6,-17,1.6,GOLD,{out:.45,ink:WHITE});for(const b of [130,180,230])for(const y of [-12,-6.5])wins(side(-9.3,49.3,3.6,b,2),y,[1]);ringed(-9.3,49.3,3.6,-8.6)
    tube(-23,38.3,2.65,-17,3.4,GOLD,{ink:WHITE});for(const y of [-10,-4])for(const b of [180,235,290])wins(side(-23,38.3,2.65,b,2),y,[1],{w:.9});on(GOLD,()=>drum(-23,38.3,1.15,3.4,6.6,{n:12}));crown(-23,38.3,1.15,6.6,{out:.25,drop:.5,breast:.3,high:.35,merlon:.4,gap:.3,ink:STONE})
    loose('#8d8877',PLAIN,()=>{for(let i=0;i<9;i++)for(let j=0;j<3;j++){const a=i*.7+j*2.094;k.cone(-23+Math.sin(a)*.28,38.3-Math.cos(a)*.28,.3,.3,6.8+i*.3,7.12+i*.3,7)}k.cone(-23,38.3,.7,.7,9.5,9.8,10);k.cone(-23,38.3,.5,.05,9.8,10.9,10)})
    loose(WHITE,CLOTH,()=>{for(const [x,z] of [[1,34],[4.6,37],[-1,39],[1,43],[-3.4,47],[-3.5,35.5]]){k.cone(x,z,1.7,.05,1.4,2.2,8);k.cone(x,z,.05,.05,-1,1.6,5)}});for(let i=0;i<10;i++)person(-3+roll()*8,34+roll()*9,roll()*360,-1)
    // The lemon turret with an onion dome on the kitchen wing.
    on(CREAM,()=>drum(9.6,36.4,1.15,-9,1.2,{n:16}));ringed(9.6,36.4,1.15,.9,.3,.15);cupola(9.6,36.4,1.3,1.2,1.7,{top:.9})
  })

  /* ---- Gates and road ---- */
  const horseshoe=(c,y0,r,y,n=14)=>[[c-r*.82,y0],[c+r*.82,y0],...Array.from({length:n+1},(_,i)=>{const t=(-35+i*250/n)/57.2958;return [c+r*Math.cos(t),y+r*Math.sin(t)]})]
  named(['Monumental gate','Monumentales Tor'],['Carriages reached the palace through this Moorish gate. Tiles fill the field between its two horseshoe arches, and a key is carved on the lower one, as at the Alhambra.','Durch dieses maurische Tor fuhren die Kutschen zum Palast. Kacheln füllen das Feld zwischen den zwei Hufeisenbögen, und auf dem unteren ist wie an der Alhambra ein Schlüssel eingemeißelt.'],()=>{
    const a=face([18,13.3],[29.4,16.6]),c=a.long/2;on('#dcc689',()=>k.plate(a.frame(c,-1.4),[[-c,-15],[c,-15],[c,-1.5],[-c,-1.5]],[horseshoe(0,-15,2.35,-8.6)],2.8))
    for(const f of [a,face([28.6,19.3-5.4],[17.2,10.6])]){const p=([s,y],o=.05)=>{const [x,z]=f.at(c+s,o);return [x,y,z]},fill=(ink,from,to)=>loose(ink,ASHLAR,()=>{for(let i=0;i<14;i++){const A=-1+i/7,B=-1+(i+1)/7,top=q=>-6.4+Math.sqrt(Math.max(0,9.6-(q*3.1)**2)),low=q=>Math.abs(q*3.1)<2.35?-8.6+Math.sqrt(Math.max(0,5.52-(q*3.1)**2)):-8.6,y0=q=>Math.max(from,low(q)),y1=q=>Math.min(to,top(q));if(y1((A+B)/2)>y0((A+B)/2))k.polygon([p([A*3.1,y0(A)]),p([B*3.1,y0(B)]),p([B*3.1,Math.max(y0(B),y1(B))]),p([A*3.1,Math.max(y0(A),y1(A))])])}})
      fill('#aab8c4',-10,-6.4);fill('#a9bba0',-6.4,-3);loose('#bdb19b',PLAIN,()=>{arch(f,c,-12.6,-6.4,3.1,.75,.35,18);arch(f,c,-8.6,-8.6,2.35,.55,.16,16,-35,215);block(f,c-3.9,c+3.9,-3.05,-2.75,.3);for(let i=0;i<20;i++){const t=(i+.5)/20*Math.PI,q=r=>p([Math.cos(t)*r,-6.4+Math.sin(t)*r],.37);k.beam(q(3.15),q(3.8),.12,.06)}for(const s of [-1,1]){const [x,z]=f.at(c+s*2.05,-.2);k.column(x,z,.22,-12.6,-9.9)}});loose('#8c7f6b',PLAIN,()=>{for(const [s,y] of [[0,-4.2],[-1.7,-5.6],[1.7,-5.6]]){const q=p([s,y]);k.cone(q[0],q[2],.32,.32,y-.3,y+.3,8)}})
      quoins(f,0,-12.5,-2,{ink:GREY,w:.9});quoins(f,f.long,-12.5,-2,{ink:GREY,w:.9});crest(f,-1.5,{ink:'#b9b3a5',out:.5,merlon:1.05,gap:.55,every:1.05,breast:.6,high:.8})}
    // The gate with diamond stones and a dry wall between them.
    const d=face([5.6,24.8],[12.9,19.4]),v=d.long/2;on('#cdbb8a',()=>{k.solid([[12.9,19.4],[18.6,14],[17.4,10.8],[9,11.5],[-.5,19],[-3,27.4],[0,29.4],[5.6,24.8]],-14,-3.1,{top:['#b5ac8d',PAVING],openings:[[d.at(v),-12,'round',2.7,4.4,1.6,'dark']]})})
    loose('#a79c88',PLAIN,()=>{const e=.62,q=(a,b,o)=>{const [x,z]=d.at(a,o);return [x,b,z]};for(let i=0;i<14;i++)for(let j=0;j<13;j++){const a=.35+(i+.5)*e,b=-11.6+(j+.5)*e;if(Math.hypot(a-v,Math.max(0,b+9))<2.1&&b<-6.7)continue;const s=e/2,t=q(a,b,.24),r=[q(a-s,b-s,.02),q(a+s,b-s,.02),q(a+s,b+s,.02),q(a-s,b+s,.02)];for(let n=0;n<4;n++)k.polygon([r[n],r[(n+1)%4],t])}arch(d,v,-12,-8.95,1.4,.5,.4,12);for(let i=0;i<16;i++){const t=i/15*Math.PI,[x,z]=d.at(v+Math.cos(t)*1.95,.35),y=-8.95+Math.sin(t)*1.95;k.cone(x,z,.05,.22,y-.2,y,6);k.cone(x,z,.22,.05,y,y+.2,6)}})
    for(const s of [0,d.long]){const [x,z]=d.at(s,.3);loose('#a79c88',PLAIN,()=>{k.cone(x,z,.15,.75,-9,-7.4,12);for(let y=-7.4;y<-2.8;y+=.42){k.cone(x,z,.72,.72,y,y+.42,12);for(let i=0;i<9;i++){const a=(i+(y*10%2?.5:0))/9*6.28;k.cone(x+Math.sin(a)*.76,z-Math.cos(a)*.76,.16,.04,y+.08,y+.34,4)}}k.cone(x,z,.95,.95,-2.8,-2.5,12);k.cone(x,z,.85,.1,-2.5,-1.6,12)})}crest(d,-3.3,{ink:'#a79c88',u0:.9,u1:d.long-.9});crest(face([12.9,19.4],[18.6,14]),-3.1,{ink:'#cdbb8a'})
  })
  // The road winds up through the gate.
  const w=2.5,edge=ROAD.map(([x,z,y],i)=>{const a=ROAD[Math.max(0,i-1)],b=ROAD[Math.min(ROAD.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return [1,-1].map(s=>[x+n[0]*w*s,y,z+n[1]*w*s])})
  loose('#a29d94',PAVING,()=>{for(let i=0;i<edge.length-1;i++){const [a,b]=edge[i],[c,d]=edge[i+1],q=[b,a,c,d];k.quad(...q);k.quad(...q.reverse())}})
  loose('#d8c386',PLASTER,()=>{for(let i=0;i<8;i++)for(const s of [0,1]){const a=edge[i][s],b=edge[i+1][s],up=v=>[v[0],v[1]+.4,v[2]];k.beam(up(a),up(b),.35,.9)}})
  for(let i=0;i<22;i++){const j=1+Math.floor(roll()*11),t=roll(),[a,b,p]=ROAD[j],[c,d,q]=ROAD[j+1];person(a+(c-a)*t+(roll()-.5)*3,b+(d-b)*t+(roll()-.5)*3,roll()*360,p+(q-p)*t)}
  for(let i=0;i<8;i++)person(3+roll()*7,-9+i*2,roll()*360,0)

  /* ---- Rocks and wood ---- */
  for(const [x,z,r] of [[-26,-14,5],[-24,-24,4],[-19,-30,5],[-14,-36,3.5],[-17,-44,4.5],[-27,4,4],[-29,14,4.5],[-3,-52,4],[5,-60,4],[-31,-34,5],[14,-60,3.5],[49,-40,3.5],[48,-20,3]])rock(x,z,r,'#a9a69c')
  for(const [x,z,h] of [[32,4,5],[34,14,5.5],[31,20,4.5],[36,26,5],[3,17,4],[10,15,4.5]])palm(x,z,h)
  for(let i=0;i<14;i++)tree(30+roll()*8,2+roll()*28,2+roll()*2.5,'bush')
  // A dense wood covers the hill. Close by stand whole trees, further away light crowns of two cones.
  const wide=grow(BASE,5),free=(x,z,d)=>!within(wide,x,z)&&!within(LOOP,x,z)&&toRoad(x,z)[0]>d,greens=['#55704a','#607a4e','#4c6645','#6d8452','#587250'];let n=0
  for(let i=0;n<95&&i<900;i++){const a=roll()*6.2832,r=38+roll()*50,x=4+Math.sin(a)*r,z=-4-Math.cos(a)*r;if(!free(x,z,5))continue;n++;tree(x,z,6+roll()*4,['round','round','crown','fir','cypress'][Math.floor(roll()*5)])}
  for(let i=0;i<2600;i++){const a=roll()*6.2832,r=44+roll()*185,x=4+Math.sin(a)*r,z=-4-Math.cos(a)*r;if(!free(x,z,6))continue;const h=6+roll()*5,y=ground(x,z),q=h*(.34+roll()*.1);loose(greens[i%5],LEAVES,()=>{k.cone(x,z,q*.7,q,y+h*.2,y+h*.5,6,{under:false,over:false});k.cone(x,z,q,q*.6,y+h*.5,y+h*.82,6,{under:false,over:false});k.cone(x,z,q*.6,0,y+h*.82,y+h,6,{under:false})})}
  banner(1.2,.1,20.6,{h:3.4,wide:1.6,high:1,ink:'#3b6a4a',mark:'band',markInk:'#b23b38'})
}

export const castle={
  id:'pena',name:['Pena Palace','Palácio da Pena'],place:['Sintra, Portugal','Sintra, Portugal'],spot:[-9.39055,38.78755],zero:492,dem:'pena',usual:2026,seed:23,reach:240,
  soil:{uGrass:'#76875a',uDry:'#a09a72',uSoil:'#a2957a',uRock:'#97948a',uTree:'#4a6138'},sun:[165,44],air:['#6ea6df','#dfe7ec'],haze:.00014,
  stages:[[2026,['Today','Heute'],['The palace in its bright colours, red for the old monastery and yellow for the parts Ferdinand II added.','Der Palast in seinen kräftigen Farben, Rot für das alte Kloster und Gelb für die Teile, die Ferdinand II. hinzufügte.']]],
  home:[[4,2,-4],140,16,150],cover:[[3,3,-2],152,9,125],mini:{view:[[4,2,-6],140,28,170],foot:-10},
  sights:[
    [['Triton gate','Tritonentor'],[2.5,8,-4],121,4,26],[['Great tower','Großer Turm'],[-14,12,18],150,4,52],[['Clock tower','Uhrturm'],[9,18,-45],195,6,42],[['Arcaded wing','Arkadenflügel'],[28,3,-17],165,6,40],[['Courtyard of Arches','Hof der Bögen'],[-17,4,-6],300,24,44],[['Monumental gate','Monumentales Tor'],[21,-7,16],155,8,34],[['Red monastery','Rotes Kloster'],[26,5,-38],60,14,75],[['From above','Von oben'],[4,0,-4],150,54,125]
  ],
  cuts:[],
  story:[['King Manuel I founded a monastery on this summit in 1503. The earthquake of 1755 damaged it, and in 1834 the orders were dissolved. In 1838 the consort of Queen Maria II, Ferdinand of Saxe-Coburg, bought the empty house.','König Manuel I. gründete 1503 ein Kloster auf diesem Gipfel. Das Erdbeben von 1755 beschädigte es, und 1834 wurden die Orden aufgelöst. 1838 kaufte Ferdinand von Sachsen-Coburg, der Gemahl von Königin Maria II., das leere Haus.'],['Ferdinand kept the monastery and set a new palace beside it, with Moorish gates, turrets and domes. The mining engineer Baron von Eschwege led the works. Queen Amélie was here on 5 October 1910, when the republic was declared, and left for exile.','Ferdinand behielt das Kloster und stellte einen neuen Palast daneben, mit maurischen Toren, Türmchen und Kuppeln. Die Arbeiten leitete der Bergbauingenieur Baron von Eschwege. Königin Amélie war hier, als am 5. Oktober 1910 die Republik ausgerufen wurde, und ging ins Exil.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Outlines come from the map, except for the great round tower, which is missing there. Heights are measured in photographs and may be one or two metres off. Walls and terraces below the palace are simplified, the carving of the Triton is only suggested, and the rooms are left out.','Die Umrisse stammen aus der Karte, nur der große runde Turm fehlt dort. Die Höhen sind an Fotografien gemessen und können ein bis zwei Meter abweichen. Mauern und Terrassen unter dem Palast sind vereinfacht, der Tritonenschmuck ist nur angedeutet, und die Räume fehlen.'],
  sources:[['Parques de Sintra','https://www.parquesdesintra.pt/en/parks-monuments/park-and-national-palace-of-pena/history/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
