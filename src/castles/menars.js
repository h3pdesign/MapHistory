import {pave,surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD,within} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the north-east, v towards
// the river in the south-east. The garden lies at 0, 89 m above the sea, the court at 4.3.
const Q=turned(0,0,51.8),{P,F,box,ring,bear}=Q
const WALL='#f3ecde',STONE='#e3dac6',WHITE='#f4efe4',SLATES='#606871',LEAD='#98a1a9',BARS='#f1efe8',BRICKS='#c3a394',ROUGH='#cfc5b0',SAND='#c9ac8c',GRASS='#7d9560',HEDGE='#44603a',FL=4.7
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-46,22],[32,-40],[45,-23],[-33,38]],[[-72,70],[-39,45],[-29,57],[-62,83]],[[-103,-49],[-80,-67],[-36,-12],[-60,6]],[[-29,-71],[-6,-89],[20,-56],[-3,-38]]]
const GARDEN=rect(-60,8,56.5,67),WEST=rect(-60,-10,-49,5.4),EAST=rect(49.5,-10,60,5.4),RAMP=rect(-60,67,57,76)
const story=(name,text)=>({item:{name,text}})
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

// The bank of the Loire after the aerial picture, its far side rounded off.
const LOIRE=ring([[-700,800],[-700,440],[-500,352],[-260,250],[-190,226],[-100,198],[0,176],[100,157],[160,148],[260,126],[420,96],[700,30],[700,220],[500,295],[200,380],[0,432],[-200,520],[-500,650]])

function more(k,ground,p,data){
  k.water(LOIRE,-19.6);pave(data,ring([[-22,-9],[22,-9],[22,-58],[8,-56],[-8,-56],[-22,-58]]));k.using({ink:WALL,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#6c757d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  main(...all);pavilion(...all,-25.2,-14.9,-20,[-21.7,-17]);pavilion(...all,15.4,25.4,20.4,[18.05,22.65]);wing(...all,-1);wing(...all,1);court(...all,ground);orangery(...all);garden(...all,ground,p)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,hip}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const disc=(f,u,y,r,out,n=12)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*r,out,y+Math.sin(i/n*6.2832)*r)))
  const hoop=(f,u,y,r,t,out,n=12)=>{const p=i=>spot(f,u+Math.cos(i/n*6.2832)*r,out,y+Math.sin(i/n*6.2832)*r);for(let i=0;i<n;i++)k.beam(p(i),p(i+1),t,t)}
  const bars=(f,u,y,w,h,deep,rows=Math.round(h/.45),cols=4)=>loose(BARS,PLAIN,()=>{const q=(a,b,c,d)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));for(let i=1;i<cols;i++){const c=u-w/2+w*i/cols,e=i*2===cols?.06:.022;q(c-e,c+e,y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.022,y+h*i/rows+.022);for(const s of [-1,1])q(u+s*(w/2-.04)-.04,u+s*(w/2-.04)+.04,y,y+h);q(u-w/2,u+w/2,y+h-.09,y+h);q(u-w/2,u+w/2,y,y+.1)})
  const teeth=(f,u,dir,y0,y1,{w=.5,h=.42,out=.04,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.5:w;const a=dir>0?u:u-l,b=dir>0?u+l:u,Y=Math.min(y1,y+h);k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([s,v])=>spot(f,s,out,v)))}})
  /** A pier of toothed stones between two windows. */
  const pier=(f,u,y0,y1)=>{teeth(f,u,-1,y0,y1,{w:.42});teeth(f,u,1,y0,y1,{w:.42})}
  /** A tall window with white bars between toothed stones, with a keystone. */
  function win(f,u,y,w=1.3,h=2.6,{sill=true,deep=.24,edge=.42}={}){
    bars(f,u,y,w,h,deep);for(const s of [-1,1])teeth(f,u+s*w/2,s,y,y+h+.36,{w:edge})
    loose(STONE,PLAIN,()=>{block(f,u-w/2,u+w/2,y+h,y+h+.36,.04);block(f,u-.16,u+.16,y+h-.02,y+h+.44,.1);if(sill)block(f,u-w/2-.16,u+w/2+.16,y-.15,y,.12)})
    return [[f.at(u),y,'rect',w,h,deep,'pane']]
  }
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  /** A cornice on small blocks. */
  const cornice=(f,y,teethed=true)=>{belt(f,[[y-.62,.14,.08],[y-.3,.16,.32],[y-.14,.14,.44]]);if(teethed)loose(STONE,PLAIN,()=>{for(let u=.15;u<f.long;u+=.46)block(f,u-.09,u+.09,y-.46,y-.3,.24)})}
  /** A dormer of white stone between scrolls, under a bow or a low gable. */
  function dormer(f,u,y,bow,{w=1.75,h=2.75,deep=3,big=1,out=-.25}={}){
    w*=big;h*=big;const g=f.part(u-w/2,u+w/2,out),q=g.at,c=w/2,T=y+h;k.using({ink:WHITE,kind:PLAIN},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,T,{openings:[[q(c),y+.3,'rect',1.05*big,2*big,.2,'pane']]}))
    bars(g,c,y+.3,1.05*big,2*big,.2);loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){block(g,c+s*(c-.16)-.14,c+s*(c-.16)+.14,y,T-.3,.08);k.beam(spot(g,c+s*(c+.3),-.15,y+.05),spot(g,c+s*(c+.04),-.15,y+1),.26,.2)}block(g,-.12,w+.12,T-.3,T-.12,.14);block(g,-.22,w+.22,T,T+.16,.26,-.4)
      const e=c+.24;if(bow){const a=j=>[c+Math.cos(j/8*Math.PI)*e,T+.16+Math.sin(j/8*Math.PI)*.5];slab(g,[[c-e,T+.16],[c+e,T+.16],...Array.from({length:7},(_,j)=>a(j+1))],.12,-1);for(let j=0;j<8;j++)k.beam(spot(g,...((p)=>[p[0],.1,p[1]])(a(j))),spot(g,...((p)=>[p[0],.1,p[1]])(a(j+1))),.34,.12)}
      else{slab(g,[[c-e,T+.16],[c+e,T+.16],[c,T+.72]],.12,-1);for(const s of [-1,1])k.beam(spot(g,c+s*e,.1,T+.2),spot(g,c,.1,T+.78),.34,.12)}})
    hip([q(0,-.4),q(0,-deep-1),q(w,-deep-1),q(w,-.4)],q(c,-.4),q(c,-deep-1),T+.1,T+.6,{over:.04,gables:[1,1],ridge:SLATES})
  }
  /** A round window of white stone in the slate. */
  const eye=(f,u,y)=>{const g=f.part(u-.75,u+.75,-.55);loose(WHITE,PLAIN,()=>{slab(g,[[.1,y-.3],[1.4,y-.3],[1.4,y+.75],...Array.from({length:7},(_,i)=>{const a=(i+1)/8*Math.PI;return [.75+Math.cos(a)*.65,y+.75+Math.sin(a)*.62]}),[.1,y+.75]],0,-1.4);hoop(g,.75,y+.62,.4,.14,.04);block(g,-.02,1.52,y-.4,y-.26,.12);for(let i=0;i<6;i++){const p=j=>spot(g,.75+Math.cos(j/6*Math.PI)*.74,-.1,y+.78+Math.sin(j/6*Math.PI)*.68);k.beam(p(i),p(i+1),.4,.1)}});loose('#39424a',GLASS,()=>disc(g,.75,y+.62,.38,.02));loose(BARS,PLAIN,()=>{block(g,.72,.78,y+.24,y+1,.05,0);block(g,.37,1.13,y+.59,y+.65,.05,0)})}
  const flue=(u,v,l,w,y0,y1)=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink:BRICKS,kind:BRICK},()=>k.solid(r(0),y0,y1));loose('#d3c0b0',PLAIN,()=>{k.solid(r(.05),y1-1.1,y1-.95);k.solid(r(.12),y1-.16,y1+.08)})}
  const urn=(u,v,y,h=1)=>{const [x,z]=P(u,v);m.finial(x,y,z,h);loose(LEAD,PLAIN,()=>{k.cone(x,z,.12,.22,y+.1,y+.5,8);k.cone(x,z,.22,.08,y+.5,y+.75,8)})}
  return {slab,disc,hoop,bars,teeth,pier,win,belt,cornice,dormer,eye,flue,urn}
}

function main(k,m,o,t){
  const {loose,block}=m,a=-14.9,b=15.4,N=-2.8,S=7.5,E=15.5,s=south(S,a,b),n=north(N,a,b),US=[-12.8,-8.5,-4.2,.4,5.2,9.6,13.8],UN=[-13.2,-8.7,-4.3,.25,5,9.6,14]
  k.using(story(['Main house','Haupthaus'],['The manor of Guillaume Charron, begun in the 17th century, is the core of the house. From the court it stands behind a low hall with a flat roof; towards the river a double flight of steps leads down to the garden.','Das im 17. Jahrhundert für Guillaume Charron begonnene Herrenhaus ist der Kern des Schlosses. Zum Hof liegt davor ein niedriger Saal mit flachem Dach, zum Fluss führt eine doppelte Treppe in den Garten.']),()=>{
    const open=[];US.forEach((u,i)=>{const c=s.c(u);open.push(...t.win(s,c,10.55,1.3,2.7));if(i!==3)open.push(...t.win(s,c,5.75,1.3,2.9));t.dormer(s,c,E,i%2===0)});const d=s.c(.4);open.push(...t.win(s,d,4.95,1.9,3.5,{sill:false}))
    loose(STONE,PLAIN,()=>{block(s,d-1.75,d+1.75,9.1,9.25,.3);for(const q of [-1,1])block(s,d+q*1.4-.16,d+q*1.4+.16,8.6,9.1,.24)});loose(STONE,PLAIN,()=>{const p=j=>o.spot(s,d+Math.cos(j/8*Math.PI)*1.9,.14,9.25+Math.sin(j/8*Math.PI)*.75);for(let i=0;i<8;i++)k.beam(p(i),p(i+1),.36,.17)})
    UN.forEach((u,i)=>{const c=n.c(u);open.push(...t.win(n,c,10.9,1.3,2.5));i===3?t.dormer(n,c,E,true,{big:1.2,w:1.9}):t.dormer(n,c,E,i%2===0)})
    k.solid(box(a,N,b,S),-1,E,{openings:open});for(const f of [s,n])t.cornice(f,E);t.belt(s,[[4.25,.4,.12],[9.5,.24,.12]]);for(const u of [2.2,b-.5,a+.5,-1.6]){const c=s.c(u);t.teeth(s,c,1,4.7,E-.7,{w:.35});t.teeth(s,c,-1,4.7,E-.7,{w:.35})}
    k.using({ink:SLATES,kind:SLATE},()=>o.hip([P(b,S),P(a,S),P(a,N),P(b,N)],P(12.2,2.3),P(-11.4,2.3),E,22.1,{over:.35}));loose(LEAD,PLAIN,()=>{k.solid(box(-11.4,1.95,12.2,2.65),21.6,22.2)});for(const u of [-11.4,12.2])t.urn(u,2.3,22,1.6)
    t.flue(-6.7,4.2,.9,1.3,17.5,23.4);t.flue(7.2,4.2,.9,1.3,17.5,23.4)
    // The low hall towards the court.
    const h=north(-9.4,a,b),low=[];UN.forEach((u,i)=>low.push(...(i===3?t.win(h,h.c(u),4.5,1.9,3.7,{sill:false}):t.win(h,h.c(u),5.1,1.3,2.9))));k.solid(box(a,-9.4,b,N+.1),2,9.6,{openings:low,top:['#a9b2ba',PLAIN]});t.cornice(h,9.7,false);t.belt(h,[[4.3,.4,.1]])
    const c=h.c(.25);loose(STONE,PLAIN,()=>{for(let y=4.6,i=0;y<8.8;y+=.42,i++)for(const q of [-1,1])block(h,c+q*1.75-.75,c+q*1.75+.75,y,y+.36,.14);for(let i=0;i<9;i++){const p=j=>o.spot(h,c+Math.cos(j/9*Math.PI)*2.7,.2,9.6+Math.sin(j/9*Math.PI)*1.15);k.beam(p(i),p(i+1),.4,.22)}block(h,c-2.5,c+2.5,8.8,9.7,.16);t.slab(h,[[c-2.6,9.65],[c+2.6,9.65],...Array.from({length:7},(_,j)=>[c+Math.cos((j+1)/8*Math.PI)*2.6,9.65+Math.sin((j+1)/8*Math.PI)*1.05])],.1,-.5);for(let i=0;i<8;i++){const u=.4+i*(h.long-.8)/7;if(i!==3&&i!==4){const [x,z]=h.at(u,-.2);k.cone(x,z,.2,.28,9.7,10.3,8);k.cone(x,z,.28,.05,10.3,10.6,8)}}})
    // Double steps to the garden.
    const g=(u0,u1,y)=>k.solid(box(Math.min(u0,u1),S-.05,Math.max(u0,u1),S+2),-.6,y);k.using({ink:STONE,kind:ASHLAR},()=>{g(-1.8,2.6,4.7);for(const q of [-1,1])for(let i=0;i<15;i++){const u=.4+q*(2.2+i*.55);g(u,u+q*.55,4.7-(i+1)*.29)}})
    for(const q of [-1,1]){const y=i=>o.spot(s,d+q*(2.2+i*8.2),1.85,5.55-i*4.25);loose(STONE,PLAIN,()=>{k.beam(y(0),y(1),.24,.2);for(let i=0;i<22;i++){const c=(i+.5)/22,[x,h,z]=y(c);k.cone(x,z,.08,.06,h-.75,h,5)}const [x,,z]=o.spot(s,d+q*10.6,1.85,0);k.cone(x,z,.28,.28,0,1.3,8);k.cone(x,z,.15,.34,1.3,1.8,8)})}m.balustrade(Object.assign(F(-1.8,S+1.85,2.6,S+1.85)),0,4.4,4.7,{h:.9,out:-.1,step:.3,ink:STONE})
    k.using({ink:'#5b5348',kind:WOOD},()=>block(F(-1.8,S+2,2.6,S+2),1.5,2.9,.1,2.6,.05));loose('#4d6b3a',LEAVES,()=>{for(const [u,h] of [[-12,1.6],[-9.6,2.2],[-7,1.5],[-2.6,2.6],[3.6,2.7],[8,1.6],[10.4,2.3],[13,1.7]]){const [x,z]=P(u,S+2.6);k.cone(x,z,.9,1.1,.1,h*.6,8);k.cone(x,z,1.1,.2,h*.6,h,8)}})
  })
}

function pavilion(k,m,o,t,a,b,c,US){
  const N=-9.7,S=8.4,E=15.6,s=south(S,a,b),n=north(N,a,b),w=west(a,N,S),e=east(b,N,S),left=c<0
  k.using(story(left?['Western pavilion','Westlicher Pavillon']:['Eastern pavilion','Östlicher Pavillon'],['Two tall pavilions of the 17th century frame the main house. Under the Marquise de Pompadour, Ange-Jacques Gabriel added lower wings on their outer sides.','Zwei hohe Pavillons des 17. Jahrhunderts rahmen das Haupthaus. Für die Marquise de Pompadour fügte Ange-Jacques Gabriel an ihren Außenseiten niedrigere Flügel an.']),()=>{
    const open=[];for(const u of US)open.push(...t.win(s,s.c(u),4.95,1.3,3.75,{sill:false}),...t.win(s,s.c(u),9.9,1.3,3.4,{sill:false}),...t.win(n,n.c(u),5.1,1.3,3),...t.win(n,n.c(u),10.5,1.3,2.8))
    k.solid(box(a,N,b,S),-1,E,{openings:open});for(const f of [s,n]){t.cornice(f,E);t.belt(f,[[4.25,.4,.12],[9.5,.24,.12],[14,.14,.08]]);for(const [u,d] of [[0,1],[f.long,-1]])t.teeth(f,u,d,4.7,E-.7,{w:1.5,h:.42});t.dormer(f,f.c(c),E,false)}for(const f of [w,e])t.cornice(f,E,false)
    o.hip([P(a,N),P(b,N),P(b,S),P(a,S)],P(c,-4.7),P(c,4.2),E,21.9,{over:.4});t.urn(c,-4.7,21.8,2);t.urn(c,4.2,21.8,2.2)
    for(const [u,v,q] of left?[[a+1.1,.8,23.7],[b+.1,.8,23.5]]:[[a+.1,1.6,23.4],[b-1.1,.8,23.8]])t.flue(u,v,.85,1.7,15.5,q);if(!left)t.flue(c+.3,-3.6,1.5,.9,18,23.3)
  })
}

function wing(k,m,o,t,q){
  const {loose}=m,W=q<0,a=W?-49:25.4,b=W?-25.2:49.5,x0=W?-49:40.3,x1=W?-40:49.5,N=-3.8,M=-9.6,S=7.3,E=13.5,s=south(S,a,b),n=W?north(N,x1,b):north(N,a,x0),p=north(M,x0,x1),i=W?east(x1,M,N):west(x0,M,N),out=W?west(a,M,S):east(b,M,S),US=W?[-44.6,-38.9,-33.1,-27.4]:[28.4,33.9,39.8,45.3]
  k.using(story(W?['West wing','Westflügel']:['East wing','Ostflügel'],['Ange-Jacques Gabriel, the king’s architect, added the wings for Madame de Pompadour, who bought Ménars in 1760. Round windows look out of the slate.','Ange-Jacques Gabriel, der Architekt des Königs, fügte die Flügel für Madame de Pompadour an, die Ménars 1760 kaufte. Aus dem Schiefer blicken runde Fenster.']),()=>{
    const open=[];for(const u of US){open.push(...t.win(s,s.c(u),4.95,1.3,4,{sill:false}),...t.win(s,s.c(u),10.3,1.3,2.1));t.eye(s,s.c(u),E+.55)}for(let j=0;j<3;j++)t.pier(s,s.c((US[j]+US[j+1])/2),4.7,E-.6)
    if(!W)for(const u of [37,40.6,44.4,47.6])open.push([s.at(s.c(u)),.6,'round',1.6,2.4,.3,'pane'])
    const L=n.long;for(let j=0;j<5;j++){const u=L*(j+.5)/5;open.push(...t.win(n,u,4.9,1.25,3.4,{sill:false}),...t.win(n,u,10.3,1.25,2.1));if(j>0&&j<4)t.eye(n,u,E+.55)}
    const c=p.long/2,own=[...t.win(p,c,5,1.25,3.2),...t.win(p,c,10.3,1.25,2.1),...t.win(i,i.long/2,5,1.1,3.2),...t.win(i,i.long/2,10.3,1.1,2.1)];for(const v of [-5.5,-1,3.5])own.push(...t.win(out,out.c(v),5.2,1.25,3.2),...t.win(out,out.c(v),10.3,1.25,2.1))
    k.solid(box(W?x1-.02:a,N,W?b:x0+.02,S),-1,E,{openings:open.filter(([[x,z],y,,w])=>true).filter(([at])=>within(box(W?x1-.2:a-.2,N-.3,W?b+.2:x0+.2,S+.3),...at))})
    k.solid(box(x0,M,x1,S),-1,E,{openings:[...own,...open.filter(([at])=>!within(box(W?x1-.2:a-.2,N-.3,W?b+.2:x0+.2,S+.3),...at))]})
    for(const f of [s,n,p,i,out]){t.cornice(f,E,false);t.belt(f,[[4.25,.4,.12],[9.6,.22,.1]])}for(const [f,u,d] of [[s,W?0:s.long,W?1:-1],[p,0,1],[p,p.long,-1],[out,0,1],[out,out.long,-1]])t.teeth(f,u,d,4.7,E-.6,{w:.9})
    // Roof: a ridge along the wing and a hip over the arm to the court.
    const A=W?-44.6:44.9,B=W?-28:28.8,T=17.6;o.hip(W?[P(a,N),P(a,S),P(b,S),P(b,N)].reverse():[P(b,S),P(a,S),P(a,N),P(b,N)],P(W?B:A,1.75),P(W?A:B,1.75),E,T,{over:.3})
    o.hip([P(x0,M),P(x1,M),P(x1,3),P(x0,3)],P((x0+x1)/2,-5.2),P((x0+x1)/2,2),E,T-.1,{over:.3,gables:[0,1]});for(const u of [A,B])t.urn(u,1.75,17.5,1.1)
    for(const [u,v,l,h] of W?[[-44,-2,2.7,20.7],[-44,1.5,2.7,20.7],[-30.7,4.3,1.3,20.7]]:[[44,-4.2,2.8,20.4],[44,-.8,2.8,20.4],[32,2.8,.9,20.4],[38,3.4,1.3,20.5]])t.flue(u,v,l,1.1,14.5,h)
  })
}

/** The two service wings beside the court. */
function court(k,m,o,t,ground){
  const {loose}=m,Y=4.2,E=8.6
  k.using(story(['Service wings','Wirtschaftsflügel'],['Two low wings in the shape of an L frame the court before the house. White dormers sit in the steep lower part of their slate roofs.','Zwei niedrige Flügel in Form eines L rahmen den Hof vor dem Haus. Im steilen unteren Teil ihrer Schieferdächer sitzen weiße Gauben.']),()=>{
    for(const [a,b,c] of [[-49,-23.4,-31.4],[23.6,48.2,32]]){
      const W=a<0,arm=W?[c,b]:[a,c],parts=[[a,-42.6,b,-33.6],[arm[0],-64,arm[1],-33.6]]
      const f=south(-33.6,a,b),g=W?east(b,-64,-33.6):west(a,-64,-33.6),h=W?west(c,-64,-42.6):east(c,-64,-42.6),r=north(-42.6,W?a:c,W?c:b),end=north(-64,...arm),open=[[],[]]
      const row=(i,f,n,dorm=true)=>{for(let j=0;j<n;j++){const u=f.long*(j+.5)/n;open[i].push(...t.win(f,u,5.1,1.1,2.4));if(dorm){t.dormer(f,u,E,j%2,{w:1.45,h:2,deep:1.6,big:.86,out:.12})}}}
      row(0,f,6);row(1,g,7);row(1,h,5);row(0,r,4,false);row(1,end,2,false)
      const all=[...open[0],...open[1]],P0=box(parts[0][0]-.2,-42.8,parts[0][2]+.2,-33.4)
      const cut=W?box(a,-42.6,b,-33.6):box(a,-42.6,b,-33.6);k.solid(cut,Y-1.6,E,{openings:all.filter(([at])=>within(P0,...at))});k.solid(box(arm[0],-64,arm[1],-42.6),Y-1.6,E,{openings:all.filter(([at])=>!within(P0,...at))})
      for(const x of [f,g,h,r,end]){t.belt(x,[[E-.3,.3,.26]]);for(const [u,d] of [[0,1],[x.long,-1]])t.teeth(x,u,d,Y,E-.4)}
      m.hood(box(a-.25,-42.85,b+.25,-33.35).reverse(),[[0,E],[1.1,E+2.9],[4.7,13.1]],{ink:SLATES,kind:SLATE,seams:0});m.hood(box(arm[0]-.25,-64.25,arm[1]+.25,-33.4).reverse(),[[0,E],[1.1,E+2.9],[4,13]],{ink:SLATES,kind:SLATE,seams:0})
      for(const [u,v] of W?[[-46,-38],[-27.4,-49],[-27,-60]]:[[29,-38],[34,-38],[42,-38],[28,-49],[27,-59]])t.flue(u,v,1.5,.8,11.5,15)
    }
    const low=(a,b,c,d,y,E,T)=>{k.solid(box(a,b,c,d),y-1,E,{openings:[]});const long=d-b>c-a;long?o.hip([P(a,b),P(c,b),P(c,d),P(a,d)],P((a+c)/2,b+2),P((a+c)/2,d-1),E,T,{over:.25}):o.hip([P(c,b),P(c,d),P(a,d),P(a,b)].reverse(),P(a+2,(b+d)/2),P(c-2,(b+d)/2),E,T,{over:.25})}
    const e=east(-41,-86,-43),os=[];for(let i=0;i<9;i++)os.push(...t.win(e,3+i*4.6,4.3,1,1.9));k.solid(box(-48.6,-88.5,-41,-42.6),2,6.6,{openings:os});o.hip([P(-48.6,-88.5),P(-41,-88.5),P(-41,-42.6),P(-48.6,-42.6)],P(-44.8,-85),P(-44.8,-42.6),6.6,10.4,{over:.25,gables:[0,1]})
    low(-41.1,-88.5,-31,-80.2,3,6.8,10.2);low(-49,-100,-31,-88.6,3,6.2,9.2);low(43,-55,48.4,-42.5,4,9.4,12.6);low(43.4,-73,48.2,-55,4,7.4,9.8)
  })
}

function orangery(k,m,o,t){
  const {loose,block}=m,a=-98,b=-66.2,N=13.4,S=24,Y=-3,E=4,s=south(S,a,b),w=west(a,N,S)
  k.using(story(['Orangery and rotunda','Orangerie und Rotunde'],['The orangery looks south over its own lower garden. A round temple with columns joins it to the main terrace.','Die Orangerie blickt nach Süden über einen eigenen, tieferen Garten. Ein runder Tempel mit Säulen verbindet sie mit der großen Terrasse.']),()=>{
    const L=s.long,c=L/2-1.2,open=[];for(const d of [-12.4,-8.5,-4.7,4.7,8.5,12.4])open.push(...t.win(s,c+d,-2.1,1.7,3.6,{edge:.5}));open.push(...t.win(s,c,-2.95,2.3,4.45,{sill:false}))
    loose(STONE,PLAIN,()=>{for(let y=Y,i=0;y<2.6;y+=.44,i++)for(const q of [-1,1])block(s,c+q*2-.7,c+q*2+.7,y,y+.38,.16);block(s,c-2.9,c+2.9,2.6,3.2,.14)});k.solid(box(a,N,b,S),Y-1.4,E,{openings:open})
    for(const f of [s,w]){t.belt(f,[[-2.7,.3,.1],[2.2,.16,.08],[3.3,.2,.2],[3.5,.2,.42],[3.7,.34,.3]]);for(const [u,d] of [[0,1],[f.long,-1]])t.teeth(f,u,d,Y,2.9,{w:.8})}
    loose(STONE,PLAIN,()=>{t.slab(s,[[c-3.2,E],[c+3.2,E],[c,E+1.2]],.3,-.7);for(const q of [-1,1])k.beam(o.spot(s,c+q*3.4,.2,E+.05),o.spot(s,c,.2,E+1.35),.6,.2)})
    o.hip([P(b-.4,S-.8),P(a+.8,S-.8),P(a+.8,N+.3),P(b-.4,N+.3)],P(b-3,18.6),P(a+4,18.6),E,6.4,{over:.05})
    // The rotunda with its columns towards the terrace.
    const [x,z]=P(-62.6,15.2),R=4.3,B=.1,top=6;k.solid(box(-67,14,-60,24.4),Y-1,3.9,{openings:t.win(south(24.4,-67,-60),3.3,-.6,1.3,2.6),top:['#b9b2a2',PLAIN]});t.belt(south(24.4,-67,-60),[[-.9,.2,.1],[3.5,.36,.3]])
    k.using({ink:STONE,kind:ASHLAR},()=>k.cone(x,z,R,R,Y-1,B,32));loose('#5c5850',PLAIN,()=>k.cone(x,z,2.9,2.9,B,top-.4,24));for(let i=0;i<14;i++){const g=bear(90)+i*360/14,q=g/57.2958,[X,Z]=[x+Math.sin(q)*3.7,z-Math.cos(q)*3.7],f=side(x,z,R-.3,g,1);if(Math.cos((g-bear(100))/57.2958)>.15)loose(WHITE,PLAIN,()=>{k.cone(X,Z,.42,.36,B,B+.3,10);k.column(X,Z,.3,B+.3,top-.8,{n:10});k.cone(X,Z,.3,.45,top-.8,top-.45,10)});else k.using({ink:STONE,kind:ASHLAR},()=>block(f,-.5,1.5,B,top-.4,0,-.6))}
    t.hoop;loose(STONE,PLAIN,()=>{k.cone(x,z,4.15,4.15,top-.5,top,36);k.cone(x,z,4.2,4.6,top,top+.3,36);k.cone(x,z,3.85,3.85,top+.3,top+.75,32)});k.using({ink:'#8b98a6',kind:PLAIN},()=>{for(let i=0;i<7;i++){const p=j=>j/7*Math.PI/2;k.cone(x,z,3.7*Math.cos(p(i)),3.7*Math.cos(p(i+1)),top+.75+3.4*Math.sin(p(i)),top+.75+3.4*Math.sin(p(i+1)),32,{under:!i})}});loose(LEAD,PLAIN,()=>{for(let i=0;i<14;i++)for(let j=0;j<6;j++){const g=i/14*6.2832,p=q=>[x+Math.sin(g)*3.76*Math.cos(q/7*Math.PI/2),top+.78+3.44*Math.sin(q/7*Math.PI/2),z-Math.cos(g)*3.76*Math.cos(q/7*Math.PI/2)];k.beam(p(j),p(j+1),.16,.1)}k.cone(x,z,.5,.3,top+4,top+4.5,9);k.cone(x,z,.22,.3,top+4.5,top+5,9);k.cone(x,z,.3,.04,top+5,top+5.6,9)})
  })
}

function garden(k,m,o,t,ground,p){
  const {loose,block}=m,G=.12,flat=(r,y,ink,kind=CLOTH)=>loose(ink,kind,()=>k.lid(ring(r),y))
  k.using(story(['Terrace garden','Terrassengarten'],['Eight lawns behind low hedges lie on the terrace, with urns and a statue where their paths cross. Marigny, director of the king’s buildings, remodelled house and park after the death of his sister, the Marquise de Pompadour.','Acht Rasenfelder hinter niedrigen Hecken liegen auf der Terrasse, mit Vasen und einer Statue an den Kreuzungen der Wege. Marigny, Direktor der königlichen Bauten, gestaltete Haus und Park nach dem Tod seiner Schwester, der Marquise de Pompadour, neu.']),()=>{
    k.using({ink:ROUGH,kind:ASHLAR},()=>k.solid(ring(rect(-60,8.6,56.5,67)),-7.5,G,{top:[SAND,CLOTH]}))
    // Lawns with cut corners, hedges around them.
    const lawn=(a,b,c,d,cut)=>{const q=(u,v,s,e)=>{const [r]=[cut[s]];return r?[[u+e[0]*r,v],[u+e[0]*r*.75,v+e[1]*r*.75],[u,v+e[1]*r]]:[[u,v]]};const L=[...q(a,b,0,[1,1]).reverse(),...q(c,b,1,[-1,1]),...q(c,d,2,[-1,-1]).reverse(),...q(a,d,3,[1,-1])];flat(L,G+.05,GRASS);loose(HEDGE,LEAVES,()=>L.forEach((p,i)=>{const e=L[(i+1)%L.length],f=F(...p,...e);if(f.long>.3)block(f,-.3,f.long+.3,G,G+.65,.3,-.3)}));loose(HEDGE,LEAVES,()=>L.filter((_,i)=>cut.some(Boolean)&&i%3!==1).forEach(([u,v])=>{const [x,z]=P(u,v);k.cone(x,z,.55,.6,G+.5,G+1.1,7);k.cone(x,z,.6,.1,G+1.1,G+1.5,7)}))}
    for(const [a,c] of [[-52.5,-29],[-27,-1.2],[1,26.4],[28.6,48.6]]){lawn(a,16.3,c,38.6,[3.6,3.6,3.6,3.6]);lawn(a,40.4,c,62.6,[3.6,3.6,3.6,3.6])}
    const strip=(a,b,c,d,h=.8,y=G)=>loose(HEDGE,LEAVES,()=>k.solid(box(a,b,c,d),y,y+h));for(const [a,b] of [[-48,-15],[-12.5,-9.6],[10.4,12.6],[15.6,33],[35.4,48]])strip(a,9.7,b,11.4,.7);strip(-58.6,18,-57.6,42);strip(-58.6,46.5,-57.6,67.4);strip(-51,65,48,66,.6)
    const vase=(u,v,h=1.5)=>{const [x,z]=P(u,v);loose('#c9c1ae',PLAIN,()=>k.solid(box(u-.6,v-.6,u+.6,v+.6),G,G+.9));m.vase(x,G+.9,z,h,{ink:WHITE})};vase(-28,39.5);vase(27.5,39.5);vase(0,58.5);{const [x,z]=P(0,39.5);loose('#c9c1ae',PLAIN,()=>{k.solid(box(-1.5,38,1.5,41),G,G+.4);k.solid(box(-.8,38.7,.8,40.3),G+.4,G+2)});m.figure(x,G+2,z,2.6,{ink:WHITE,turn:bear(180),arm:true})}
    for(const u of [-40,-20.5,20.5,38,-3.6,4.4]){const [x,z]=P(u,12);m.figure(x,G+1,z,1.3,{ink:WHITE,turn:bear(180)});loose(WHITE,PLAIN,()=>k.box(o.spot&&{...({x,z})}&&south(12,u-.3,u+.3).frame(.3,0),.6,.6,G,G+1))}
  })
  k.using(story(['Ramps to the river','Rampen zum Fluss'],['Two long ramps run down in front of the terrace wall and meet in the middle, about six metres below the lawns.','Zwei lange Rampen führen vor der Terrassenmauer hinab und treffen sich in der Mitte, etwa sechs Meter unter dem Rasen.']),()=>{
    const wall=(f,u0,u1,y0,y1,base,th=.7)=>{const n=14,e=(u1-u0)/n,Y=i=>y0+(y1-y0)*i/n;for(let i=0;i<n;i++){const y=Math.max(Y(i),Y(i+1));k.solid([f.at(u0+i*e),f.at(u0+(i+1)*e),f.at(u0+(i+1)*e,-th),f.at(u0+i*e,-th)],base,y)}}
    k.using({ink:ROUGH,kind:ASHLAR},()=>{const top=south(67.2,-60,56.5);k.solid([top.at(0),top.at(top.long),top.at(top.long,-.6),top.at(0,-.6)],-8,.9)});loose(STONE,PLAIN,()=>{const f=south(67.2,-60,56.5);block(f,0,f.long,.9,1.08,.08,-.7);block(f,0,f.long,-.3,-.1,.08);block(f,58.5,62.5,-5.6,-1.2,.12);for(let i=0;i<13;i++)block(f,2+i*9.3,2.6+i*9.3,.9,1.35,.08,-.7)});loose('#ece5d3',PLAIN,()=>block(south(67.2,-60,56.5),59.3,61.7,-5.5,-1.8,.2))
    // The sloping ways.
    for(const q of [-1,1]){const U0=q<0?-60:56.5,U1=q*8.5,v=(u,w,y)=>{const [x,z]=P(u,w);return [x,y,z]},U=i=>U0+q*-1*Math.abs(U0-q*50)+(U1-q*50)*i;const a=q*50,b=U1,A=-.8,B=-5.6;loose(SAND,CLOTH,()=>{o.up(v(a,67.1,A),v(b,67.1,B),v(b,74.4,B),v(a,74.4,A));o.up(v(U0,67.1,-.7),v(a,67.1,A),v(a,74.4,A),v(U0,74.4,-.7));if(q>0)o.up(v(-8.5,67.1,-5.6),v(8.5,67.1,-5.6),v(8.5,78,-5.9),v(-8.5,78,-5.9))})
      const f=south(74.8,Math.min(U0,b),Math.max(U0,b)),n=16,e=f.long/n;k.using({ink:ROUGH,kind:ASHLAR},()=>{for(let i=0;i<n;i++){const u=i*e,d=Math.abs((q<0?U0+u+e/2:b+u+e/2))-8.5,y=A+(B-A)*(1-Math.min(1,d/41.5))+.75;k.solid([f.at(u),f.at(u+e),f.at(u+e,-.6),f.at(u,-.6)],-9,y);loose(STONE,PLAIN,()=>block(f,u,u+e,y,y+.16,.07,-.67))}})}
    k.using({ink:ROUGH,kind:ASHLAR},()=>{for(const [u,s] of [[-60,-1],[56.5,1]])k.solid(box(Math.min(u,u+s*.6),24,Math.max(u,u+s*.6),74.8),-8,.9)});loose(HEDGE,LEAVES,()=>{for(const [a,b] of [[-47,-20.5],[20,48]]){k.solid(box(a,78,b,80),-8,-4.6)}})
    const hw=(a,b,c,d,y0,y1)=>k.using({ink:ROUGH,kind:ASHLAR},()=>k.solid(box(a,b,c,d),y0,y1));hw(-60,5.4,-49,6,-1,5.2);hw(49.5,5.4,60,6,-1,5.3);hw(59.4,-10,60,6,-1,5.3)
  })
  // Lower garden before the orangery and the lawn of the court.
  for(const [a,b,c,d] of [[-97,26.5,-83,35],[-79,26.5,-66,35],[-97,39.5,-83,50.5],[-79,39.5,-66,50.5],[-97,55,-83,66],[-79,55,-66,66]]){flat(rect(a,b,c,d),-2.95+.06,GRASS)}loose('#3f5a34',LEAVES,()=>{for(const d of [-10.5,-6.6,-2.6,2.6,6.6,10.5]){const [x,z]=P(-83.3+d,25);k.cone(x,z,.9,.05,-3.1,-.6,9)}})
  loose(HEDGE,LEAVES,()=>{for(const s of [-1,1])for(let i=0;i<8;i++){const [x,z]=P(s*21.6-.7,-20-i*5.4);k.cone(x,z,.45,.75,ground(x,z)+.6,ground(x,z)+1.4,7);k.cone(x,z,.75,.15,ground(x,z)+1.4,ground(x,z)+2.4,7)}});loose('#dcd8cd',WOOD,()=>{for(const s of [-1,1])for(let i=0;i<8;i++){const u=s*21.6-.7,v=-20-i*5.4,[x,z]=P(u,v);k.solid(box(u-.4,v-.4,u+.4,v+.4),ground(x,z)-.2,ground(x,z)+.7)}})
}

export const castle=surveyed({
  id:'menars',name:['Château de Ménars','Schloss Ménars'],place:['Ménars, France','Ménars, Frankreich'],spot:[1.41058,47.63872],zero:89,survey:200,office:'fr',park:150,reach:230,woods:[60,.25],themes:[['6',['Baroque','Barock']]],
  clear:(x,z)=>Math.hypot(x,z)>195||clearOf([...BARE,ring(GARDEN),ring(RAMP),LOIRE])(x,z),
  level:[[LOIRE,-22],[ring(rect(-58,9.5,54.5,61)),-.4],[ring(WEST),4.8],[ring(EAST),4.8],[ring(rect(-61,61,58,77)),-7.2]],
  look:{loose:true,wall:['#e2d8c4',6],trim:'#d9cfba',windows:{wide:1,high:1.5,every:4,story:3.2},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines and the heights of the roofs. Lawns, hedges and ramps follow the aerial picture. Fronts, dormers and chimneys are drawn by hand after photographs, to about half a metre: the river front after a sharp picture from the far bank, the court front after a picture from the air. Estimated are the ends of the wings, the service wings on their inner sides and the back of the orangery. The far bank of the Loire is only roughly traced, statues and carvings are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse und die Höhen der Dächer. Rasen, Hecken und Rampen folgen dem Luftbild. Fronten, Gauben und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau: die Flussfront nach einem scharfen Bild vom anderen Ufer, die Hoffront nach einem Bild aus der Luft. Geschätzt sind die Stirnseiten der Flügel, die Innenseiten der Wirtschaftsflügel und die Rückseite der Orangerie. Das andere Ufer der Loire ist nur grob gezogen, Statuen und Bauschmuck sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The long house on its terrace above the Loire, with the orangery and the court.','Das lange Haus auf seiner Terrasse über der Loire, mit Orangerie und Hof.']]],
  mini:{view:[[0,5,10],160,28,190],foot:-8},home:[[4,3,14],168,15,140],cover:[[-6,6,6],178,12,112],
  sights:[[['River front','Flussfront'],[1,8,3],142,6,88],[['Court front','Hoffront'],[-3,8,-5],322,12,84],[['Garden steps','Gartentreppe'],[5,4,6],142,3,30],[['Orangery','Orangerie'],[-43,2,64],150,8,42],[['Terrace garden','Terrassengarten'],[24,2,32],205,20,95],[['From the river','Vom Fluss aus'],[20,2,26],142,3,150],[['From above','Von oben'],[0,0,10],150,42,210]],
  story:[['Guillaume Charron, an adviser to the king, began a manor on the high bank of the Loire in the 17th century. In 1676 Ménars became a marquisate for Jean-Jacques Charron.','Guillaume Charron, ein Berater des Königs, begann im 17. Jahrhundert auf dem hohen Ufer der Loire ein Herrenhaus. 1676 wurde Ménars Marquisat für Jean-Jacques Charron.'],
    ['The Marquise de Pompadour bought the castle in 1760 and had it enlarged. Ange-Jacques Gabriel, architect to the king, added a wing on either side of the older pavilions. Soufflot worked here too.','Die Marquise de Pompadour kaufte das Schloss 1760 und ließ es vergrößern. Ange-Jacques Gabriel, der Architekt des Königs, setzte an beide Seiten der älteren Pavillons einen Flügel. Auch Soufflot arbeitete hier.'],
    ['Her brother, the Marquis de Marigny, director of the king’s buildings from 1751 to 1773, continued the work and laid out a new garden down to the smallest detail. The castle is private and has opened to the public only on a few special days.','Ihr Bruder, der Marquis de Marigny, von 1751 bis 1773 Direktor der königlichen Bauten, führte die Arbeiten fort und legte bis ins Kleinste einen neuen Garten an. Das Schloss ist in Privatbesitz und war nur an wenigen besonderen Tagen zugänglich.']],
  sources:[['Blois Chambord tourism: Ménars','https://www.bloischambord.com/en/tours-and-activities/our-heritage/menars-menars-en-1540507/'],['Blois Chambord tourism: Ménars castle','https://www.bloischambord.com/en/le-mag/ambience-notebook/menars-castle/'],['House Histree: Château de Menars','https://americanaristocracy.com/houses/chateau-de-menars'],['FranceArchives: Marigny at the castle of Ménars','https://francearchives.gouv.fr/article/81983179']]
})
