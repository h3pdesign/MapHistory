import {pave,surveyed} from './survey.js'
import {arc,ASHLAR,BRICK,EARTH,frame,GLASS,grow,LEAVES,PAVING,PLAIN,PLASTER,WATER} from './kit.js'
import {drum,face,facesOf,mason} from './facade.js'
import {parts} from './palace.js'

// Drawn by hand after photographs, on lines and heights read from the survey and the aerial picture.
// P(u, v): metres from the middle of the main house, u to the lake in the east-southeast, v to the south-southwest.
const TURN=24.6,T=TURN/57.2958,C=Math.cos(T),S=Math.sin(T),P=(u,v)=>[-4.6+u*C-v*S,-42.4+u*S+v*C],ALONG=90+TURN
const RED='#a86b55',MARBLE='#c4c6c4',PALE='#dcd7cb',GREY='#a9b0b2',RELIEF='#cdbd9c',ROOF='#7f8f8b',BLIND='#2b3b33',GOLD='#c99d34',WHITE='#eeece5',GRASS='#667d3e',SAND='#d6c6a8',OCHRE='#dcc793'
const G=2.5,LAKE=15.3
const story=(name,text)=>({item:{name,text}}),box=(u0,v0,u1,v1)=>[[u0,v1],[u1,v1],[u1,v0],[u0,v0]].map(q=>P(...q))
/** The front that looks to n (0 north, 90 east, as on the plan), at the line c from a to b, with the place of u or v on it. */
const front=(n,c,a,b)=>{const f=n===180?face(P(a,c),P(b,c)):n===0?face(P(b,c),P(a,c)):n===90?face(P(c,b),P(c,a)):face(P(c,a),P(c,b));f.on=w=>n===180||n===270?w-a:b-w;return f}

function more(k,ground,p,data){
  const m=mason(k,{stone:MARBLE,trim:PALE,roof:ROOF}),{block,loose,arch,figure}=m,{column,pilaster}=parts(k,m,{stone:MARBLE,pale:PALE,white:WHITE}),spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  if(data.around)data.around.areas=data.around.areas.filter(([,[ring]])=>{const n=ring.length,x=ring.reduce((a,q)=>a+q[0]/n,0),z=ring.reduce((a,q)=>a+q[1]/n,0),u=(x+4.6)*C+(z+42.4)*S,v=-(x+4.6)*S+(z+42.4)*C;return !(u>-62&&u<13&&Math.abs(v)<36)})
  pave(data,box(-56,-38,12.6,38))
  const wall=(ring,y0,y1,openings=[],ink=RED,kind=BRICK,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings,...o})),bar=(f,u0,u1,y0,y1,o,ink=PALE,o0)=>loose(ink,PLAIN,()=>block(f,u0,u1,y0,y1,o,o0))
  /** Figures in low relief on a panel. */
  function relief(f,u,y,w,h,{garland=false,ink=RELIEF}={}){
    bar(f,u-w/2,u+w/2,y,y+h,.03,ink);loose(ink,PLAIN,()=>{
      for(const q of [y,y+h-.06])block(f,u-w/2,u+w/2,q,q+.06,.08)
      if(garland){for(const [a,b] of [[-1,1]]){let q=[a*w*.4,h*.75];for(let i=1;i<=6;i++){const t=i/6,s=[a*w*.4+(b-a)*w*.4*t,h*(.75-1.6*t*(1-t))];k.beam(spot(f,u+q[0],.07,y+q[1]),spot(f,u+s[0],.07,y+s[1]),h*.2,.1);q=s}}}
      else{const n=Math.max(2,Math.round(w/(h*.55)));for(let i=0;i<n;i++){const c=u-w/2+(i+.5)*w/n,l=((i*7)%3-1)*h*.12;k.beam(spot(f,c-l,.07,y+h*.1),spot(f,c+l,.08,y+h*.68),h*.2,.1);k.beam(spot(f,c+l-.04*h,.08,y+h*.72),spot(f,c+l+.12*h,.08,y+h*.88),h*.17,.1);k.beam(spot(f,c+l,.08,y+h*.55),spot(f,c+l+(i%2?-1:1)*h*.3,.07,y+h*.45),h*.09,.08)}}
    })
  }
  /** A tall window with a white cross in it, a green blind above, a marble frame and a slab below. */
  function window(f,u,y,w,h,{blind=.24,slab=.5,frame:e=.17}={}){
    loose(PALE,PLAIN,()=>{block(f,u-w/2-e,u-w/2,y,y+h,.07);block(f,u+w/2,u+w/2+e,y,y+h,.07);block(f,u-w/2-e,u+w/2+e,y+h,y+h+e,.08);block(f,u-w/2-e-.1,u+w/2+e+.1,y-.14,y,.18);if(slab)block(f,u-w/2-.08,u+w/2+.08,y-.14-slab,y-.14,.06)})
    loose(WHITE,PLAIN,()=>{const o=-.13;for(const [a,b] of [[-w/2,-w/2+.09],[-.09,.09],[w/2-.09,w/2]])block(f,u+a,u+b,y,y+h,o,-.24);const c=y+h*(1-blind)*.66;for(const [a,b] of [[y,y+.09],[c,c+.12]])block(f,u-w/2,u+w/2,a,b,o,-.24)})
    if(blind)loose(BLIND,PLAIN,()=>{block(f,u-w/2,u+w/2,y+h*(1-blind),y+h,-.1,-.26);for(let q=y+h*(1-blind)+.1;q<y+h;q+=.14)block(f,u-w/2,u+w/2,q,q+.05,-.07,-.12)})
    return [f.at(u),y,'rect',w,h,.3,'pane']
  }
  /** A door or window with a round top: ray: the fan of a light, art: a relief in the arch. */
  function round(f,u,y,w,h,{art=false,blind=0,door=true}={}){
    const s=y+h-w/2;loose(PALE,PLAIN,()=>{arch(f,u,s,s,w/2,.2,.12,12);block(f,u-w/2-.28,u-w/2,s-.16,s,.14);block(f,u+w/2,u+w/2+.28,s-.16,s,.14)})
    loose(WHITE,PLAIN,()=>{const o=-.13;block(f,u-w/2,u+w/2,s-.09,s+.09,o,-.26);for(const [a,b] of [[-w/2,-w/2+.1],[-.1,.1],[w/2-.1,w/2]])block(f,u+a,u+b,y,s,o,-.26);if(door)for(const q of [y,y+(s-y)*.32,y+(s-y)*.66])block(f,u-w/2,u+w/2,q,q+.12,o,-.26);if(!art)for(let i=1;i<6;i++){const a=i*Math.PI/6;k.beam(spot(f,u+Math.cos(a)*w*.12,-.16,s+Math.sin(a)*w*.12),spot(f,u+Math.cos(a)*w*.49,-.16,s+Math.sin(a)*w*.49),.05,.05)}})
    if(blind)loose(BLIND,PLAIN,()=>block(f,u-w/2,u+w/2,s-(s-y)*blind,s,-.1,-.26))
    if(art)loose(RELIEF,PLAIN,()=>{k.polygon(Array.from({length:13},(_,i)=>spot(f,u+Math.cos(i*Math.PI/12)*w/2,-.12,s+.09+Math.sin(i*Math.PI/12)*(w/2-.09))));for(const [a,b,c,d] of [[-.3,.1,.05,.32],[.32,.08,-.02,.36],[-.1,.12,.18,.2],[0,.3,0,.42]])k.beam(spot(f,u+a*w,-.08,s+.1+b*w),spot(f,u+c*w,-.05,s+.1+d*w),.16,.1)})
    return [f.at(u),y,'round',w,h,.34,'pane']
  }
  /** Beam, frieze and cornice in steps, y0 to y1. */
  const cornice=(f,a,b,y0,y1,{teeth=true,out=.5,e=0}={})=>loose(PALE,PLAIN,()=>{const h=y1-y0;block(f,a-e,b+e,y0,y0+h*.28,.1);loose(GREY,PLAIN,()=>block(f,a-e,b+e,y0+h*.28,y0+h*.58,.05));block(f,a-e*2,b+e*2,y0+h*.58,y0+h*.68,.18);if(teeth)for(let u=a+.12;u<b;u+=.36)block(f,u,u+.18,y0+h*.68,y0+h*.8,.3);block(f,a-e*4,b+e*4,y0+h*.8,y1,out,-.1,out*.72)})
  const medal=(f,u,y,r=.36)=>loose(RELIEF,PLAIN,()=>{k.polygon(Array.from({length:12},(_,i)=>spot(f,u+Math.cos(i*Math.PI/6)*r*.8,.06,y+Math.sin(i*Math.PI/6)*r)));k.beam(spot(f,u-.02,.08,y-r*.5),spot(f,u+.05,.09,y+r*.45),r*.55,.08)})
  const goldRail=(q,r,h=.95)=>{const l=Math.hypot(r[0]-q[0],r[2]-q[2]),n=Math.max(1,Math.round(l/.42)),at=(t,e)=>[q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t+e,q[2]+(r[2]-q[2])*t];loose(GOLD,PLAIN,()=>{k.beam(at(0,h),at(1,h),.07,.05);k.beam(at(0,.12),at(1,.12),.04,.04);for(let i=0;i<=n;i++)k.beam(at(i/n,0),at(i/n,h),i%4?.03:.06);for(let i=0;i<n;i++){k.beam(at(i/n,.2),at((i+1)/n,h-.08),.03);k.beam(at((i+1)/n,.2),at(i/n,h-.08),.03)}})}
  const [U0,U1,V0,V1]=[-10.2,10.4,-10.2,10]

  // ------------------------------------------------------------------ The main house
  k.using(story(['Main house','Haupthaus'],['Carl von Gontard began it in 1787 for King Frederick William II, Carl Gotthard Langhans finished the inside. Red Dutch brick is framed by grey and white marble from Silesia.','Carl von Gontard begann es 1787 für König Friedrich Wilhelm II., Carl Gotthard Langhans vollendete das Innere. Roter holländischer Backstein wird von grauem und weißem Marmor aus Schlesien gefasst.']),()=>{
    const N=front(0,V0,U0,U1),Z=front(180,V1,U0,U1),W=front(270,U0,V0,V1),E=front(90,U1,V0,V1),open=[],add=(...q)=>open.push(...q)
    for(const f of [N,Z,W,E]){
      const side=f===N||f===Z,c=side?f.on(0):f.on(-.1),mid=side?3.15:f===W?3.7:5.25,l=f.long
      // Middle part of marble.
      const from=open.length;bar(f,-.1,l+.1,G-1,3.4,.16);for(let u=.9;u<l-.5;u+=1.85)if(Math.abs(u-c)>1.4&&(side||f===W))loose('#40484a',PLAIN,()=>k.polygon([[-.45,2.75],[.45,2.75],[.45,3.1],[-.45,3.1]].map(([a,b])=>spot(f,u+a,.17,b))))
      cornice(f,0,l,8.25,9.3,{e:.1});bar(f,-.05,l+.05,9.3,10.15,.1,MARBLE);bar(f,-.12,l+.12,10.1,10.25,.18)
      cornice(f,0,l,14.25,15.25,{e:.12,out:.6});for(const [a,b] of [[-.1,c-mid],[c+mid,l+.1]])loose(MARBLE,PLAIN,()=>{block(f,a,b,15.25,16,.02,-.4);block(f,a-.04,b+.04,15.9,16.05,.1,-.48)});m.balustrade(f,c-mid,c+mid,15.25,{h:.78,step:.36,every:f===E?2.1:2.2,ink:PALE})
      // Windows in the brick.
      const wins=side?[c-8.1,c-4.95,c+4.95,c+8.1]:f===W?[c-7.55,c-5,c+5,c+7.55]:[c-7.6,c+7.6]
      for(const u of wins){
        // The curved wings hide the outer window below on the side of the court.
        const hid=side&&(f===N?u>c+6:u<c-6);if(!hid){add(window(f,u,4.35,1.3,2.75));relief(f,u,7.4,1.5,.62,{garland:true})}
        add(window(f,u,10.3,1.3,2.7,{slab:0}));if(f===W)relief(f,u,13.1,1.4,.38,{garland:true});else relief(f,u,13.25,1.6,.72)
      }
      if(f===W)for(const s of [-1,1])relief(f,c+s*6.27,13.62,4.3,.5)
      if(side){
        // The side doors, with golden rails on their steps.
        add(round(f,c,3.55,1.55,4.1));for(const s of [-1,1]){for(const u of [1.35,2.75])pilaster(f,c+s*u,3.5,8.25,{w:.42,out:.16,ink:MARBLE,cap:.3,flutes:1});medal(f,c+s*2.05,7.3);bar(f,c+s*2.05-.4,c+s*2.05+.4,6.3,6.38,.12);add(window(f,c+s*2.15,10.3,.9,2,{slab:0,blind:.2}));relief(f,c+s*2.15,12.6,1.25,.68);relief(f,c+s*2.15,13.45,1.25,.5);bar(f,c+s*2.15-.75,c+s*2.15+.75,12.3,12.5,.12)}
        add(round(f,c,10.2,1.45,3.65,{art:true,blind:.3}));m.balustrade(f,c-.95,c+.95,9.32,{h:.8,step:.24,every:4,ink:PALE,out:.12})
        const q=(u,o,y)=>spot(f,u,o,y);k.using({ink:GREY,kind:PLAIN},()=>{block(f,c-3.1,c+3.1,G-1,3.45,1.6,-.1);for(let i=0;i<5;i++)block(f,c-1.35,c+1.35,G-1,3.4-i*.17,2+i*.36,-.1)});for(const s of [-1,1]){goldRail(q(c+s*3,.1,3.45),q(c+s*3,1.55,3.45));goldRail(q(c+s*3,1.55,3.45),q(c+s*1.4,1.55,3.45));goldRail(q(c+s*1.4,1.55,3.45),q(c+s*1.5,3.3,2.6))}
      }
      if(f===W){
        // A deep porch with two columns before the door of the court.
        loose('#8f9695',PLAIN,()=>{for(const s of [-1,1])block(f,c+s*1.95-.95,c+s*1.95+.95,3.4,8.25,.1);block(f,c-1,c+1,7.75,8.25,.1)});add(round(f,c,3.55,1.5,3.9));for(const s of [-1,1]){const [x,z]=f.at(c+s*1.5,.75);column(x,z,.3,3.45,8.25,{ink:PALE,turn:TURN});loose(PALE,PLAIN,()=>block(f,c+s*3.25-.38,c+s*3.25+.38,3.4,8.25,1.05));bar(f,c+s*2.3-.42,c+s*2.3+.42,3.9,6.9,.12,RELIEF)}
        cornice(f,c-3.7,c+3.7,8.25,9.3,{e:.1,out:1.5});loose(PALE,PLAIN,()=>block(f,c-3.7,c+3.7,8.25,9.05,1.1));k.using({ink:GREY,kind:PLAIN},()=>{for(let i=0;i<5;i++)block(f,c-3.65+i*.05,c+3.65-i*.05,G-1,3.45-i*.18,1.2+i*.34,-.1)})
        bar(f,c-3.65,c+3.65,9.3,9.42,1.05,PALE);for(const s of [-1,1]){add(window(f,c+s*2.45,10.3,1.25,2.7,{slab:0}));relief(f,c+s*2.45,13.5,1.4,.55)}add(round(f,c,10.2,1.5,3.9,{art:true}));m.balustrade(f,c-1.6,c+1.6,9.42,{h:.75,step:.26,every:4,out:1,ink:PALE})
      }
      if(f===E)for(const s of [-1,0,1]){add(round(f,c+s*3.45,3.35,1.7,4.4));add(round(f,c+s*3.45,10.2,1.45,3.6,{blind:.35}));if(s)relief(f,c+s*1.72,13.25,1,.55)
        for(const d of [-1.15,1.15])if(s*d<=2)pilaster(f,c+s*3.45+d*.97,9.95,13.05,{w:.34,out:.18,ink:PALE,cap:.3,flutes:1})}
      // The marble stands a little before the brick, with the same openings.
      const slab=[f.at(c-mid,-.9),f.at(c-mid,.07),f.at(c+mid,.07),f.at(c+mid,-.9)],near=open.slice(from).filter(([q])=>Math.abs((q[0]-f.at(c)[0])*f.d[0]+(q[1]-f.at(c)[1])*f.d[1])<mid);wall(slab,G,8.4,near.filter(o=>o[1]<8),MARBLE,PLAIN);wall(slab,9.9,14.3,near.filter(o=>o[1]>8),MARBLE,PLAIN);for(const o of near)o[5]=.75
    }
    wall(box(U0,V0,U1,V1),G-1.5,15.3,open);bar(E,E.on(5.2),E.on(-5.4),12.95,13.12,.16)
    k.using({ink:'#8d959a',kind:PLAIN},()=>{k.lid(box(U0+.3,V0+.3,U1-.3,V1-.3),15.45);k.roof(frame(...P(7.1,-.1),TURN),19,5.4,15.45,.55,{hip:2.6,over:0});k.roof(frame(...P(-7.2,-.1),TURN),19,5,15.45,.35,{hip:2.4,over:0})})
  })

  // ------------------------------------------------------------------ The temple on the roof
  k.using(story(['Temple on the roof','Belvedere'],['Stairs lead over the roof to a round room with a view over lake and park. Three gilded children on top carry a basket of fruit.','Über das Dach führen Treppen zu einem runden Raum mit Blick über See und Park. Oben tragen drei vergoldete Kinder einen Fruchtkorb.']),()=>{
    const [x,z]=P(-.1,0)
    wall(box(-4.4,-4,4.1,3.9),15.3,18.1,[],PALE,PLASTER);k.using({ink:PALE,kind:PLAIN},()=>{k.solid(box(-4.9,-4.3,4.6,4.2),18.1,18.4);for(const f of facesOf(box(-4.4,-4,4.1,3.9)))for(let u=.5;u<f.long;u+=1.5)block(f,u-.14,u+.14,17.6,18.1,.4,-.1,.05)})
    for(const f of [front(270,-4.4,-4,3.9),front(90,4.1,-4,3.9)]){const u=f.long/2;loose(PALE,PLAIN,()=>arch(f,u,15.6,15.6,1.7,.3,.14,14));loose('#4a545b',GLASS,()=>k.polygon(Array.from({length:15},(_,i)=>spot(f,u+Math.cos(i*Math.PI/14)*1.7,.03,15.6+Math.sin(i*Math.PI/14)*1.7))));loose(WHITE,PLAIN,()=>{for(let i=1;i<8;i++){const a=i*Math.PI/8;k.beam(spot(f,u,.05,15.6),spot(f,u+Math.cos(a)*1.7,.05,15.6+Math.sin(a)*1.7),.06,.04)}})}
    k.using({ink:PALE,kind:PLAIN},()=>{for(const s of [-1,1])for(const u of [-3.1,2.8]){const a=P(u,s*8.6),b=P(u,s*4.2);k.stairs([...a,15.5],[...b,18.3],1.3,{solidTo:15.3,tread:.32});for(const d of [-.72,.72])goldRail([P(u+d,s*8.4)[0],15.7,P(u+d,s*8.4)[1]],[P(u+d,s*4.2)[0],18.4,P(u+d,s*4.2)[1]])}
      for(const u of [-5.1,4.9])for(const s of [-1,1]){const g=frame(...P(u,s*7),TURN);k.box(g,1.5,.9,15.3,17.3);k.box(g,1.7,1.1,17.3,17.5);for(const d of [-.4,.4]){const [a,b]=P(u,s*7+d);k.using({ink:'#4b4f52'},()=>k.box(frame(a,b,TURN),.4,.5,17.5,17.62))}}})
    {const q=(u,v)=>{const [a,b]=P(u,v);return [a,18.4,b]};goldRail(q(-4.8,-4.2),q(-4.8,4.1));goldRail(q(4.5,-4.2),q(4.5,4.1));for(const v of [-4.2,4.1])goldRail(q(-2.2,v),q(2,v))}
    // The round room: eight half columns, four arched doors, four windows with reliefs above.
    const r=3.2,flats=Array.from({length:8},(_,i)=>[i*45+TURN,i%2?1.25:1.85]),ring=drum(x,z,r,flats,24),open=[],at=(a,w)=>{const b=(a+TURN)/57.2958,h=Math.sqrt(r*r-w*w/4),q=[x+Math.sin(b)*h,z-Math.cos(b)*h],d=[-Math.cos(b)*w/2,-Math.sin(b)*w/2];return face([q[0]-d[0],q[1]-d[1]],[q[0]+d[0],q[1]+d[1]])}
    for(let i=0;i<8;i++){
      const f=at(i*45,i%2?1.25:1.85),c=f.long/2;if(i%2){open.push([f.at(c),19.3,'rect',1,2.1,.3,'pane']);loose(WHITE,PLAIN,()=>{for(const [a,b] of [[-.5,-.42],[-.05,.05],[.42,.5]])block(f,c+a,c+b,19.3,21.4,-.1,-.2);for(const y of [19.3,20.2,21.32])block(f,c-.5,c+.5,y,y+.08,-.1,-.2)});bar(f,c-.62,c+.62,21.4,21.55,.1);relief(f,c,21.8,1.1,1,{ink:PALE})}
      else open.push(round(f,c,18.5,1.55,4.2))
      const a=(i*45+22.5+TURN)/57.2958;loose(GREY,PLAIN,()=>{const [u,w]=[x+Math.sin(a)*(r+.02),z-Math.cos(a)*(r+.02)],g=frame(u,w,i*45+22.5+TURN);k.box(g,.3,.6,18.4,18.75);k.box(g,.24,.46,18.75,22.85);loose(PALE,PLAIN,()=>{k.box(g,.36,.66,23,23.15);const t=[Math.cos(a),Math.sin(a)];for(const s of [-1,1])k.beam([u+t[0]*s*.24,22.9,w+t[1]*s*.24],[u+t[0]*s*.24+Math.sin(a)*.22,22.9,w+t[1]*s*.24-Math.cos(a)*.22],.2,.22)})})
    }
    wall(ring,18.3,23.4,open,'#d3d0c8',PLASTER);const step=(a,b,y0,y1,ink=PALE)=>loose(ink,PLAIN,()=>k.cone(x,z,a,b,y0,y1,40))
    step(3.38,3.38,23.15,23.4);step(3.3,3.3,23.4,23.75,GREY);step(3.45,3.55,23.75,23.9);loose(PALE,PLAIN,()=>{for(let i=0;i<48;i++){const a=i*Math.PI/24;k.box(frame(x+Math.sin(a)*3.62,z-Math.cos(a)*3.62,a*57.2958),.3,.2,23.9,24.05)}});step(3.75,3.98,24.05,24.3)
    // The stepped dome with its golden frieze.
    for(let i=0;i<5;i++)step(3.75-i*.42,3.62-i*.42,24.3+i*.33,24.63+i*.33,'#cfcdc6');step(1.62,1.62,25.9,26.95,GOLD);loose('#dcb44a',PLAIN,()=>{for(let i=0;i<22;i++){const a=i*Math.PI/11,q=(d,y,o)=>[x+Math.sin(a+d)*(1.62+o),y,z-Math.cos(a+d)*(1.62+o)],l=(i%3-1)*.05;k.beam(q(-l,26,.05),q(l,26.55,.07),.13,.1);k.beam(q(l,26.6,.07),q(l+.03,26.76,.08),.13,.12);k.beam(q(l,26.45,.07),q(l+.13,26.4+(i%2)*.18,.06),.07,.07)}})
    step(1.75,1.95,26.95,27.12);step(1.9,.75,27.12,27.45,'#cfcdc6');step(.62,.55,27.45,27.7);step(.5,.5,27.7,28.1,GOLD)
    for(let i=0;i<3;i++){const a=(i*120+TURN+30)/57.2958,q=[x+Math.sin(a)*.3,z-Math.cos(a)*.3];figure(q[0],28.1,q[1],1.5,{ink:GOLD,turn:i*120+TURN+30,arm:true,n:7})}step(.3,.62,29.4,29.85,GOLD);step(.55,.2,29.85,30.15,'#dcb44a')
  })

  // ------------------------------------------------------------------ The colonnade to the lake
  k.using(story(['Portico and lake terrace','Säulengang und Seeterrasse'],['The house stands so close to the Holy Lake that the king could step from the portico into his boat.','Das Haus steht so nah am Heiligen See, dass der König vom Säulengang fast ins Boot steigen konnte.']),()=>{
    const v0=-5.75,v1=5.45,mid=(v0+v1)/2;for(const d of [-5.15,-2.55,-1.45,1.45,2.55,5.15])for(const u of [11.1,14.45]){if(u<12&&Math.abs(d)<5&&Math.abs(d)>2)continue;const [x,z]=P(u,mid+d);column(x,z,.31,G,8.1,{ink:PALE,turn:TURN})}
    for(const d of [-5.15,5.15]){const [x,z]=P(12.8,mid+d);column(x,z,.31,G,8.1,{ink:PALE,turn:TURN})}
    loose(PALE,PLAIN,()=>{k.solid(box(10.3,v0,14.9,v1),8.1,9);for(const v of [-3.9,-2,0,2,3.9])k.solid(box(10.4,mid+v-.16,14.6,mid+v+.16),7.85,8.12)});for(const f of [front(90,14.9,v0,v1),front(0,v0,10.4,14.9),front(180,v1,10.4,14.9)]){cornice(f,0,f.long,8.1,9.3,{out:.35,e:.08});m.balustrade(f,.05,f.long-.05,9.3,{h:.85,step:.34,every:2.3,ink:PALE,out:.05})}k.using({ink:MARBLE,kind:PAVING},()=>k.lid(box(10.3,v0+.1,14.8,v1-.1),9.33))
    // The quay wall, open where stairs lead down to the water.
    k.using({ink:SAND,kind:PAVING},()=>{k.solid(box(10.4,-25.8,LAKE,25.8),-3,G+.05);k.solid(box(10.3,-36.8,12,36.8),-3,G+.05)})
    const q=front(90,LAKE,-25.8,25.8);k.using({ink:'#b5ae9d',kind:ASHLAR},()=>block(q,-.02,q.long+.02,-3,G-.1,.12,-.3,.3));bar(q,-.1,q.long+.1,G-.12,G+.1,.24,PALE,-.4);m.balustrade(q,0,q.long,G+.1,{h:.95,step:.36,every:3.2,ink:'#cdc6b6'})
    for(const s of [-1,1]){
      k.using({ink:'#c0b9a9',kind:PLAIN},()=>{k.stairs([...P(13.65,s*25.8),G],[...P(13.65,s*32.6),-.75],3.3,{solidTo:-3,tread:.42});k.solid(box(12,Math.min(s*32.5,s*36.8),LAKE,Math.max(s*32.5,s*36.8)),-3,-.7)})
      const f=front(90,12,...(s<0?[-36.8,-25.8]:[25.8,36.8]));k.using({ink:'#b5ae9d',kind:ASHLAR},()=>block(f,0,f.long,-3,G,.05,-.3));m.balustrade(f,0,f.long,G+.05,{h:.95,step:.4,every:3.6,ink:'#cdc6b6'})
      // The slanting end of the terrace.
      const e=s<0?face(P(12,-36.8),P(4,-46)):face(P(4,46),P(12,36.8));k.using({ink:'#b5ae9d',kind:ASHLAR},()=>block(e,0,e.long,-3,G,.1,-.5));m.balustrade(e,0,e.long,G,{h:.95,step:.4,every:3.6,ink:'#cdc6b6'})
      // Handrail beside the steps.
      const a=P(LAKE-.15,s*25.9),b=P(LAKE-.15,s*32.6);loose('#cdc6b6',PLAIN,()=>{k.beam([a[0],G+.95,a[1]],[b[0],.2,b[1]],.26,.18);for(let i=0;i<=16;i++){const t=i/16;k.beam([a[0]+(b[0]-a[0])*t,G-3.25*t-.1,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t,G-3.25*t+.92,a[1]+(b[1]-a[1])*t],i%16?.13:.36)}})
    }
  })

  // ------------------------------------------------------------------ Wings with colonnades, joined by curves
  k.using(story(['Side wings','Seitenflügel'],['Michael Philipp Boumann added two wings from 1790 on, each with a row of marble columns towards the court. The king died in 1797 before the rooms were ready; they were finished only in the 1840s.','Michael Philipp Boumann fügte ab 1790 zwei Flügel an, jeder mit einer Reihe von Marmorsäulen zum Hof. Der König starb 1797, bevor die Räume fertig waren. Vollendet wurden sie erst in den 1840er Jahren.']),()=>{
    for(const s of [-1,1]){
      const M=list=>(s<0?[...list].reverse():list).map(([u,v])=>P(u,v*s))
      // Curve: outside, then back along the inside.
      const outer=[[-7.2,9.9],[-7.3,11.7],[-7.9,14],[-9,16.2],[-10.6,18.1],[-12.6,19.5],[-14.8,20.3],[-18.7,20.5]],inner=[[-18.7,15.5],[-15,15.4],[-13.4,14.9],[-12.1,13.9],[-11.2,12.6],[-10.8,9.9]]
      const ring=M([...outer,...inner].reverse()),open=[],fs=facesOf(ring)
      for(const f of fs){const w=f.long;if(w<1.55||w>3.95)continue;const [x,z]=f.at(w/2),u=(x+4.6)*C+(z+42.4)*S,v=Math.abs(-(x+4.6)*S+(z+42.4)*C),out=Math.hypot(u+18,v-9)>9.3;
        if(out&&(Math.abs(u+8.45)<.4||Math.abs(u+13.7)<.4)||!out&&(Math.abs(u+12.75)<.3||Math.abs(u+11)<.2))open.push(window(f,w/2,4.35,out?1.2:1,2.75))}
      wall(ring,G-1.5,8.4,open)
      const trimRun=(list,skip=()=>false)=>{for(const f of list){if(skip(f))continue;bar(f,-.05,f.long+.05,G-1,3.35,.16);cornice(f,0,f.long,8.1,9,{e:.06,out:.45});bar(f,0,f.long,9,9.85,.06,'#d6cdc3',-.35);bar(f,-.05,f.long+.05,9.78,9.92,.14,PALE,-.4)}}
      // The faces against the house and the wing stay plain.
      trimRun(fs,f=>{const [x,z]=f.at(f.long/2),u=(x+4.6)*C+(z+42.4)*S,v=Math.abs(-(x+4.6)*S+(z+42.4)*C);return v<10.2||u<-18.5})
      // The wing itself, with a covered walk to the court.
      const a=18,b=32.6,vs=(p,q)=>s<0?[-q,-p]:[p,q],[y0,y1]=vs(a,b),[c0,c1]=vs(15.5,b),L=box(-48,y0,-18.7,y1),out=front(s<0?0:180,s*b,-48,-18.7),end=front(270,-48,y0,y1),lake=front(90,-18.7,y0,y1),court=front(s<0?180:0,s*a,-48,-18.7),o=[]
      for(let i=0;i<8;i++){const u=out.on(-46.2+i*3.65);o.push(window(out,u,4.35,1.25,2.75));relief(out,u,7.32,1.45,.55,{garland:true})}
      for(const w of [-5.4,-2.7,0,2.7,5.4])o.push(window(end,end.long/2+w,4.35,1.25,2.75));relief(end,end.long/2,7.35,6.6,.68)
      for(const v of [24.6,29.6])o.push(window(lake,lake.on(s*v),4.35,1.25,2.75));loose(OCHRE,PLASTER,()=>block(court,0,court.long,3.3,8.2,.04))
      for(let i=0;i<9;i++){const u=court.on(-46+i*3.15);if(i===4)o.push(round(court,u,3.4,1.6,4));else o.push(window(court,u,4.2,1.25,2.9,{blind:0}));if(i<8){const p=u+(s<0?1:-1)*1.575;bar(court,p-.5,p+.5,4,7.6,.07,'#c7a96f');medal(court,p,6,.5)}}
      wall(L,G-1.5,8.4,o);k.using({ink:GREY,kind:PAVING},()=>k.solid(box(-48,vs(15.3,a)[0],-18.6,vs(15.3,a)[1]),G-1,3.35))
      const roofed=box(-48,c0,-18.7,c1);k.using({ink:PALE,kind:PLAIN},()=>k.solid(roofed,8.1,9.7));trimRun(facesOf(roofed))
      for(let i=0;i<11;i++){const [x,z]=P(-47.5+i*2.84,s*15.95);column(x,z,.36,3.35,8.1,{ink:i%3?'#c8c2ba':'#bfb4aa',turn:TURN})}
      k.using({ink:'#c0b9a9',kind:PLAIN},()=>{for(let i=0;i<4;i++){const e=.35+i*.33;k.solid(box(-48-e,vs(15.6,17.8)[0],-47.9,vs(15.6,17.8)[1]),G-1,3.18-i*.17)}})
      loose('#2a2e30',PLAIN,()=>{for(const [f,n] of [[out,6],[end,3]])for(let i=0;i<n;i++)k.polygon(Array.from({length:10},(_,j)=>spot(f,(i+.5)*f.long/n+Math.cos(j*Math.PI/5)*.17,.075,9.4+Math.sin(j*Math.PI/5)*.17)))})
      // Low copper roofs.
      k.using({ink:ROOF,kind:PLAIN},()=>{k.roof(frame(...P(-33.35,s*24.05),ALONG),29.3,17.1,9.75,1.85,{hip:8.4,over:.1});
        const even=(list,n)=>{const l=[0];list.slice(1).forEach((q,i)=>l.push(l[i]+Math.hypot(q[0]-list[i][0],q[1]-list[i][1])));return Array.from({length:n+1},(_,j)=>{const d=j/n*l.at(-1);let i=0;while(i<list.length-2&&l[i+1]<d)i++;const t=(d-l[i])/(l[i+1]-l[i]);return [list[i][0]+(list[i+1][0]-list[i][0])*t,list[i][1]+(list[i+1][1]-list[i][1])*t]})},A=even(outer,10),B=even([...inner].reverse(),10),q=([u,v],y)=>{const [x,z]=P(u,v*s);return [x,y,z]},lay=(...g)=>{const [a,b,c]=g;k.polygon((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0?g:[...g].reverse())}
        for(let i=0;i<10;i++){const mid=j=>q([(A[j][0]+B[j][0])/2,(A[j][1]+B[j][1])/2],10.65);lay(q(A[i],9.85),q(A[i+1],9.85),mid(i+1),mid(i));lay(q(B[i],9.85),q(B[i+1],9.85),mid(i+1),mid(i))}
      })
      loose('#6d7d79',PLAIN,()=>{for(let i=0;i<20;i++){const u=-47+i*1.45,h=t=>9.95+1.85*t,run=Math.min(1,Math.min(u+48,-18.7-u)/8.4);for(const e of [-1,1]){const [x,z]=P(u,s*24.05+e*8.4),[g,w]=P(u,s*24.05+e*8.5*(1-run));k.beam([x,h(0),z],[g,h(run),w],.05,.06)}}})
    }
  })

  // ------------------------------------------------------------------ Court and gardens
  k.using(story(['Court and flower gardens','Hof und Blumengärten'],['Orange trees in tubs stand in the court every summer, as in the king\'s day. The New Garden around the palace was one of the first landscape parks in Prussia.','Im Hof stehen jeden Sommer Orangenbäume in Kübeln, wie zur Zeit des Königs. Der Neue Garten um das Schloss war einer der ersten Landschaftsparks in Preußen.']),()=>{
    const curve=(u0,v0,u1,v1,r)=>[[u1-r,v1-r,0],[u0+r,v1-r,90],[u0+r,v0+r,180],[u1-r,v0+r,270]].flatMap(([u,v,a])=>Array.from({length:7},(_,i)=>{const t=(a+i*15)/57.2958;return P(u+Math.cos(t)*r,v+Math.sin(t)*r)})),lawn=(ring,y=G+.12)=>k.using({ink:GRASS,kind:EARTH,loose:true},()=>k.solid(ring,G-1,y,{under:false}))
    const pool=(u,v,r,lobes)=>{const [x,z]=P(u,v),ring=(q,n=48)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,l=lobes?q*(.86+.15*Math.abs(Math.cos(a*2))**.7*(Math.abs(Math.cos(2*a))>.35?1:.4)):q;return [x+Math.cos(a+T)*l,z+Math.sin(a+T)*l]}),y=G+.12;loose('#b9b2a2',PLAIN,()=>k.solid(ring(r),y-.6,y+.32,{holes:[ring(r-.34)]}));k.using({ink:'#46564f',kind:WATER,loose:true},()=>k.lid(ring(r-.3),y+.18));loose('#4f8a4c',PLAIN,()=>k.cone(x,z,.16,.24,y,y+.75,8));loose('#dfe8ec',PLAIN,()=>{k.cone(x,z,.05,.03,y+.7,y+2.3,6);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.beam([x,y+2.2,z],[x+Math.cos(a)*.4,y+1.4,z+Math.sin(a)*.4],.03)}})}
    const tub=(u,v,h=1)=>{const [x,z]=P(u,v),y=G;loose('#6f9b80',PLAIN,()=>k.cone(x,z,.42,.52,y,y+.72,10,{under:false}));loose('#6a5540',PLAIN,()=>k.cone(x,z,.06,.05,y+.6,y+2*h,6,{under:false}));k.using({ink:'#476c2f',kind:LEAVES,loose:true},()=>{k.cone(x,z,.4,.85,y+1.7*h,y+2.15*h,9);k.cone(x,z,.85,.85,y+2.15*h,y+2.6*h,9);k.cone(x,z,.85,.3,y+2.6*h,y+3.15*h,9)})}
    lawn(curve(-48.2,-8.2,-22.6,7.7,6.2));pool(-34.7,-.3,2.9,true);for(const s of [-1,1]){for(let i=0;i<8;i++)tub(-45.5+i*3.5,s*10.4-.3);
      // Flower garden beside the house.
      lawn(curve(-7.2,s<0?-32:18,7.2,s<0?-18:32,1.6));pool(0,s*24.8,1.2);const inks=['#7f7aa8','#e2e0d8','#c78fa6','#8f8bb0','#d9c14c','#dcdcd6','#b0607a'];let n=0
      const plant=(u,v,i)=>{const [x,z]=P(u,v),h=.28+(i*7%5)*.05;loose(inks[(i*3+(i>>2))%7],LEAVES,()=>k.cone(x,z,.27,.13,G+.1,G+.12+h,5,{under:false}))}
      for(const side of [0,1,2,3])for(const e of [-1,1])for(let i=0;i<9;i++)for(let j=0;j<3;j++){const a=e*(1.1+i*.42),b=6.35-j*.42,[u,w]=side<2?[a,side?b:-b]:[side===2?b:-b,a];plant(u,s*25+w,n++)}
      for(const a of [-1,1])for(const b of [-1,1]){const [x,z]=P(a*5.7,s*25+b*5.7);k.using({ink:'#a9b13c',kind:LEAVES,loose:true},()=>{k.cone(x,z,.65,.7,G,G+.6,9,{under:false});k.cone(x,z,.7,.2,G+.6,G+1,9)})}
    }
    // The bench in a hedge at the end of the court.
    {const [x,z]=P(-57.2,0),half=(r0,r1)=>[...Array.from({length:19},(_,i)=>{const a=(90+i*10)/57.2958;return [x+(Math.cos(a)*C-Math.sin(a)*S)*r1,z+(Math.cos(a)*S+Math.sin(a)*C)*r1]}),...Array.from({length:19},(_,i)=>{const a=(270-i*10)/57.2958;return [x+(Math.cos(a)*C-Math.sin(a)*S)*r0,z+(Math.cos(a)*S+Math.sin(a)*C)*r0]})],y=ground(x,z);k.using({ink:'#45622b',kind:LEAVES,loose:true},()=>k.solid(half(3.1,4),y-.3,y+1.5,{under:false}));loose(PALE,PLAIN,()=>{k.solid(half(2.4,2.95),y-.3,y+.5);k.solid(half(2.85,3),y-.3,y+1.2)})}
    // The obelisk of the four seasons.
    {const [x,z]=P(-38.4,64),g=frame(x,z,0),y=ground(x,z),b=(w,y0,y1,ink='#8d9190')=>k.using({ink,kind:PLAIN},()=>k.box(g,w,w,y+y0,y+y1));b(3.3,-.5,.3,'#6e7170');b(2.8,.3,.6,'#6e7170');b(2.3,.6,.9,'#6e7170');b(1.7,.9,2.7);b(2,2.7,2.95);b(1.45,2.95,3.5);b(1.7,3.5,3.7);b(1.3,3.7,4.7,'#a5a7a3');for(const f of facesOf([[x-.65,z+.65],[x+.65,z+.65],[x+.65,z-.65],[x-.65,z-.65]]))medal(f,.65,y+4.2,.42);m.spire(x,z,.82,y+4.7,y+12.6,{n:4,turn:45,lip:0,point:false,ink:'#9ea19e',seams:false})}
  })
}

export const castle=surveyed({
  id:'marmorpalais',region:'potsdam',name:['Marble Palace','Marmorpalais'],place:['Germany','Deutschland'],spot:[13.0699,52.4123],zero:31,survey:120,park:90,office:'bb',
  look:{wall:[RED,BRICK],trim:PALE,chimneys:false,windows:null,finial:0,roof:[ROOF,PLAIN],parts:[],without:box(-52,-36,19,36)},
  more,level:[[box(-50,-36,11,36),G-.1]],
  clear:(x,z)=>{const u=(x+4.6)*C+(z+42.4)*S,v=-(x+4.6)*S+(z+42.4)*C;return u>-62&&u<18&&Math.abs(v)<36},
  about:['Plan, heights and ground come from the official survey and aerial picture of today. The palace is drawn by hand on them, after about 25 photographs. The rooms behind the columns, the paintings there and the outer side of the north wing are estimated. The reliefs are simplified. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus amtlicher Vermessung und Luftbild von heute. Das Schloss ist darauf von Hand nach etwa 25 Fotografien gezeichnet. Die Räume hinter den Säulen, die Malereien dort und die Außenseite des Nordflügels sind geschätzt. Die Reliefs sind vereinfacht. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The summer palace of King Frederick William II on the Holy Lake, built from 1787 on.','Das Sommerschloss König Friedrich Wilhelms II. am Heiligen See, gebaut ab 1787.']]],
  mini:{view:[[-15,8,-46],300,24,190],foot:1},
  home:[[-13,8,-46],62,22,92],
  sights:[[['Court with colonnades','Hof mit Säulengängen'],[...P(-20,0)].flatMap((q,i)=>i?[8,q]:[q]),270+TURN,12,60],[['Lake side','Seeseite'],[...P(5,0)].flatMap((q,i)=>i?[10,q]:[q]),90+TURN,8,58],[['Flower garden and side door','Blumengarten und Seitentür'],[...P(-3,12)].flatMap((q,i)=>i?[9,q]:[q]),180+TURN,10,38],[['Temple on the roof','Belvedere auf dem Dach'],[...P(0,0)].flatMap((q,i)=>i?[23,q]:[q]),240,14,26],[['Side wing','Seitenflügel'],[...P(-40,17)].flatMap((q,i)=>i?[6,q]:[q]),320,10,30],[['From above','Von oben'],[-15,4,-46],70,55,125]],
  story:[['King Frederick William II wanted a house by the water, away from the rococo of his uncle Frederick the Great. It became the first palace in the new classical style in Prussia.','König Friedrich Wilhelm II. wünschte sich ein Haus am Wasser, fern vom Rokoko seines Onkels Friedrich des Großen. Es wurde das erste Schloss im neuen klassizistischen Stil in Preußen.'],
    ['The king died here in November 1797. Later princes lived in the palace, last Crown Prince William until Cecilienhof was ready in 1917. From 1961 to 1989 it was an army museum.','Der König starb hier im November 1797. Später wohnten Prinzen im Schloss, zuletzt Kronprinz Wilhelm, bis 1917 Cecilienhof fertig war. Von 1961 bis 1989 war es ein Armeemuseum.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/marmorpalais-im-neuen-garten/']]
})
