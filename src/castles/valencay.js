import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the entrance front to the east, v from
// there across the court to the south; the inner corner of the two wings is 0. The west wing stands a little askew: it has a frame of its own.
const D=turned(-16,-11,65.7),{P,F,box,bear}=D,V=turned(...P(-.75,0),64.5)
const STONE='#efe8d6',TRIM='#f3eddd',OLD='#ddd2b8',WALL='#b5ab94',SLATES='#4f565f',DOME='#4a5058',LEAD='#6d767f',URN='#66645c'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-48,-16],[46,-59],[58,-31],[64,16],[12,47],[18,59],[-9,71]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces by the side they look to; c gives the place along the face for u or v. */
const sides=F=>({north:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const {north,south,east,west}=sides(F),R=sides(V.F),YARD=.62,LOW=-2.85

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cfc4aa'}),t=tools(k,m,o)
  westWing(k,m,o,t);towers(k,m,o,t);gallery(k,m,o,t);pavilion(k,m,o,t);lodging(k,m,o,t);k.using({loose:true},()=>{terrace(k,m,o,t);garden(k,m,o,t)})
})}

function tools(k,m,o){
  const {loose,block}=m,{spot}=o
  /** A window with a white frame and small panes; arch: round above. */
  const win=(f,u,y,w,h,{arch,across=4,up=Math.round(h/.55),rim=.16}={})=>m.lights(f,u,y,{n:1,w,h,over:false,kind:arch?'round':'rect',deep:.32,sill:false,ink:TRIM,frame:arch||!rim?undefined:[TRIM,rim],bars:[across,up,'#dedbd2']})
  /** Stones that carry a walk. */
  const teeth=(f,y,{h=1.1,out=.5,every=.8,from=0,to=f.long}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every));for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;block(f,u-.17,u+.17,y-h*.45,y+.02,out,-.1,out*.65);block(f,u-.15,u+.15,y-h,y-h*.45,out*.6,-.1,.05)}})
  /** Flat strips up a wall between two mouldings, seven faces each. */
  const thin=(f,us,y0,y1,w=.5,out=.09)=>loose(TRIM,PLAIN,()=>{for(const u of us){block(f,u-w/2,u+w/2,y0,y1-.4,out);block(f,u-w*.66,u+w*.66,y1-.4,y1,out+.08)}})
  /** An urn with a lid and garlands before the slate. */
  const urn=(x,y,z,h=1.8,ink=URN)=>{const c=(a,b,d,e)=>k.cone(x,z,a*h,b*h,y+d*h,y+e*h,9,{under:false,over:false});loose('#c9c0ab',PLAIN,()=>{k.box(frame(x,z,D.turn),h*.3,h*.3,y,y+h*.05);c(.1,.05,.05,.2);c(.07,.18,.2,.42)});loose(ink,PLAIN,()=>{c(.26,.27,.42,.54);c(.27,.17,.54,.62);c(.19,.17,.62,.8);c(.17,.06,.8,.92);k.cone(x,z,h*.06,h*.03,y+h*.92,y+h,6)})}
  const ring=(f,u,y,a,b,t,out,n=16,from=0,to=1)=>{const p=i=>spot(f,u+Math.cos((from+(to-from)*i/n)*6.2832)*a,out,y+Math.sin((from+(to-from)*i/n)*6.2832)*b);for(let i=0;i<n;i++)k.beam(p(i),p(i+1),t,t)}
  const disc=(f,u,y,a,b,out,n=18)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*a,out,y+Math.sin(i/n*6.2832)*b)))
  /** A low chimney under a curved hood. */
  const stack=(frame_,u,v,l,w,y0,y1,{ink=OLD,hood=true,turn=frame_.turn}={})=>{const [x,z]=frame_.P(u,v),g=frame(x,z,turn);k.using({ink,kind:ASHLAR},()=>k.box(g,l,w,y0,y1-.9));loose(TRIM,PLAIN,()=>{k.box(g,l+.3,w+.3,y1-1.05,y1-.8);k.box(g,l+.05,w+.05,y1-.8,y1-.45);k.box(g,l+.45,w+.45,y1-.45,y1-.28)});loose(hood?LEAD:TRIM,PLAIN,()=>{if(hood){k.box(g,l+.3,w+.1,y1-.28,y1-.1);k.box(g,l*.75,w+.1,y1-.1,y1+.08);k.box(g,l*.35,w+.1,y1+.08,y1+.18)}else k.box(g,l+.15,w+.15,y1-.28,y1)})}
  /** Low flowers in several colours at n places that `spot_` gives. */
  const bloom=(n,spot_,y,inks,size=1)=>{for(let i=0;i<n;i++){const [x,z]=spot_(i),s_=size*(.6+k.roll()*.6);loose(inks[Math.floor(k.roll()*inks.length)],LEAVES,()=>{k.cone(x,z,.3*s_,.42*s_,y,y+.3*s_,5,{under:false,over:false});k.cone(x,z,.42*s_,0,y+.3*s_,y+.62*s_,5,{under:false})})}}
  return {win,bloom,teeth,thin,urn,ring,disc,stack}
}

/** The long wing with the giant order, rebuilt towards the court in the 18th century. */
function westWing(k,m,o,t){
  const {loose,block}=m,{lines,spot}=o,C=29.7,AX=[5.7,9.95,14.2,18.45,22.7,26.95],E=11.75,BREAK=15,S=58.8,END=63.6,W=-14.5
  k.using(story(['West wing','Westflügel'],['The front to the court was rebuilt in the 18th century by Philippe-Charles Legendre de Villemorien: tall Ionic pilasters join both storeys, urns and round windows stand before the slate.','Die Hoffront ließ Philippe-Charles Legendre de Villemorien im 18. Jahrhundert neu bauen: Hohe ionische Pilaster fassen beide Geschosse zusammen, vor dem Schiefer stehen Vasen und Rundfenster.']),()=>{
    const f=R.east(0,.3,S),c=f.c(C),all=[...AX.map(a=>-a),0,...AX],open=[],mid=[]
    const bay=(g,u,list)=>{list.push(...t.win(g,u,1.45,1.95,4.1,{arch:true,across:6,up:6}),...t.win(g,u,6.95,1.42,2.15));m.loose(TRIM,PLAIN,()=>{m.arch(g,u,4.5,4.575,1.02,.3,.12,12);for(const s of [-1,1])block(g,u+s*1.32-.32,u+s*1.32+.32,4.3,4.52,.14);block(g,u-1.05,u+1.05,6.62,6.8,.16);block(g,u-1.95,u+1.95,6.05,6.2,.1);block(g,u-.95,u+.95,9.35,9.5,.1);block(g,u-1.08,u-.88,6.8,9.5,.07);block(g,u+.88,u+1.08,6.8,9.5,.07)});loose('#e4e1d8',PLAIN,()=>block(g,u-1,u+1,4.42,4.56,-.12,-.28))}
    /** A tall Ionic pilaster with flutes. */
    const pil=(g,u,w=.98)=>loose(TRIM,PLAIN,()=>{block(g,u-w*.68,u+w*.68,1.35,2.1,.3);block(g,u-w*.6,u+w*.6,2.1,2.35,.28);block(g,u-w/2,u+w/2,2.35,9.1,.13);for(let i=0;i<5;i++){const a=u-w/2+.04+i*(w-.08)/5;block(g,a+.02,a+(w-.08)/5-.05,2.6,8.9,.2,.1)}block(g,u-w*.62,u+w*.62,9.42,9.65,.3);block(g,u-w*.5,u+w*.5,9.05,9.42,.22);for(const s of [-1,1])t.ring(g,u+s*w*.52,9.2,.17,.17,.16,.25,7)})
    for(const a of all)if(a)bay(f,c+a,open);for(const a of [7.8,12.1,16.3,20.6,24.8])for(const s of [-1,1])pil(f,c+s*a);pil(f,c+28.6,.85);pil(f,c-28.6,.85)
    k.solid(V.box(W+.95,-3,0,S),-3.5,E,{openings:open})
    // The middle stands forward a little and carries the clock.
    const mf=R.east(.35,C-4.3,C+4.3),n=4.3;bay(mf,n,mid);for(const s of [-1,1]){pil(mf,n+s*2.05);pil(mf,n+s*3.55)}k.solid(V.box(-.4,C-4.3,.35,C+4.3),-1,E,{openings:mid})
    const entab=(g,from=0,to=g.long)=>{lines(g,[[9.68,.18,.2],[9.86,.28,.26],[10.75,.16,.3],[11.05,.18,.55],[11.23,.32,.72]],{from,to});loose(TRIM,PLAIN,()=>{const q=Math.round((to-from)/.42);for(let i=0;i<q;i++)block(g,from+(i+.2)*(to-from)/q,from+(i+.8)*(to-from)/q,10.9,11.05,.42)});loose(LEAD,PLAIN,()=>block(g,from-.6,to+.6,11.55,11.95,.85,-.2,.75))}
    entab(f,0,c-4.35);entab(f,c+4.35,f.long);entab(mf)
    // The last bay to the south, set back beside the tower.
    const e=R.east(-.85,S,END),s=R.south(END,W+4,-.85),q=[...t.win(e,2.4,1.5,1.45,3.9),...t.win(e,2.4,6.95,1.4,2.3),...t.win(s,8.2,1.5,1.4,3.8),...t.win(s,8.2,6.95,1.4,2.3)];k.solid(V.box(W,S-.1,-.85,END),-4,E,{openings:q});for(const g of [e,s]){entab(g);lines(g,[[6.1,.2,.14],[6.5,.2,.14],[1.2,.25,.14]]);t.thin(g,[.4,g.long-.4],1.45,6.1,.55);t.thin(g,[.4,g.long-.4],6.7,9.7,.55)}
    // Mansard roof: steep slopes, then a low saddle; lead over the end by the tower.
    const eave=V.box(W-.35,-3.4,.35,END+.2);m.hood([...eave].reverse(),[[0,E+.1],[.8,E+.32],[1.15,BREAK-.1],[1.25,BREAK]],{ink:SLATES,kind:SLATE,seams:0,cap:false});k.using({ink:LEAD,kind:PLAIN},()=>k.lid(grow(eave,-1.2),BREAK))
    o.hip([V.P(W+.8,-2.2),V.P(-.8,-2.2),V.P(-.8,58),V.P(W+.8,58)],V.P(-7.3,2),V.P(-7.3,53),BREAK,17.75,{over:.05});loose(LEAD,PLAIN,()=>{for(const g of facesOf([...grow(eave,-1.12)].reverse()))k.beam(spot(g,0,0,BREAK),spot(g,g.long,0,BREAK),.3,.3)})
    /** A dormer with a curved gable. back: how far its front stands behind the wall. */
    const dorm=(g,u,{back=.1,y=E+.35,w=1.95,h=2.55,wide=1.3,high=1.95}={})=>{const d=g.part(u-w/2,u+w/2,-back),q=d.at,T=y+h;k.solid([q(0),q(w),q(w,-1.9),q(0,-1.9)],y-.3,T,{openings:t.win(d,w/2,y+.1,wide,high,{rim:0})})
      loose(TRIM,PLAIN,()=>{block(d,-.2,w+.2,T-.05,T+.16,.26,-.3);const p=(a,o_)=>spot(d,w/2+Math.cos(a)*(w/2+.08),o_,T+.14+Math.sin(a)*.72);k.polygon(Array.from({length:9},(_,i)=>p(i/8*Math.PI,.08)));for(let i=0;i<8;i++)k.beam(p(i/8*Math.PI,.08),p((i+1)/8*Math.PI,.08),.34,.14);block(d,w/2-.12,w/2+.12,T-.45,T-.05,.16);t.ring(d,w/2,T+.36,.26,.2,.09,.1,7)})
      k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<8;i++){const p=(j,o_)=>spot(d,w/2+Math.cos(j/8*Math.PI)*(w/2+.1),o_,T+.16+Math.sin(j/8*Math.PI)*.74);o.up(p(i,.05),p(i+1,.05),p(i+1,-2),p(i,-2))}})}
    /** A round window in a stone frame on the slate. */
    const eye=(g,u,{back=.1,y=E+.35,r=.52}={})=>{const w=2*r+.85,d=g.part(u-w/2,u+w/2,-back),q=d.at,Y=y+1.05;k.solid([q(.1),q(w-.1),q(w-.1,-1.5),q(.1,-1.5)],y-.3,Y+.55);loose(TRIM,PLAIN,()=>{t.ring(d,w/2,Y,r+.14,r+.26,.24,.08,14);const p=(a,o_)=>spot(d,w/2+Math.cos(a)*(r+.42),o_,Y+.35+Math.sin(a)*(r+.35));for(let i=0;i<7;i++)k.beam(p(i/7*Math.PI,.05),p((i+1)/7*Math.PI,.05),.3,.14);for(const s_ of [-1,1])block(d,w/2+s_*(r+.55)-.16,w/2+s_*(r+.55)+.16,Y+.28,Y+.42,.22)});k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<7;i++){const p=(j,o_)=>spot(d,w/2+Math.cos(j/7*Math.PI)*(r+.4),o_,Y+.4+Math.sin(j/7*Math.PI)*(r+.4));o.up(p(i,.1),p(i+1,.1),p(i+1,-1.6),p(i,-1.6))}});loose('#39434b',GLASS,()=>t.disc(d,w/2,Y,r,r+.12,.03));loose('#e4e1d8',PLAIN,()=>{t.ring(d,w/2,Y,r*.45,r*.55,.05,.05,8);for(let i=0;i<5;i++){const a=i/5*Math.PI;k.beam(spot(d,w/2+Math.cos(a)*r,.05,Y+Math.sin(a)*r*1.2),spot(d,w/2-Math.cos(a)*r,.05,Y-Math.sin(a)*r*1.2),.05,.05)}})}
    AX.forEach((a,i)=>{for(const s_ of [-1,1]){const u=c+s_*a;i%2?dorm(f,u):eye(f,u);const [x,z]=f.at(u+s_*2.12,-.05);t.urn(x,E+.35,z,1.85)}});for(const s_ of [-1,1]){const [x,z]=f.at(c+s_*3.55,.05);t.urn(x,E+.35,z,1.85)}
    // The clock between scrolls, with the bell above.
    const g=mf.part(0,mf.long,-.15),q2=Array.from({length:13},(_,i)=>{const a=i/12*Math.PI;return [Math.cos(a)*1.75,2.2+Math.sin(a)*1.65]});k.plate(g.frame(n,-.4),[[-2.7,E+.2],[2.7,E+.2],[2.1,E+1],[1.85,E+1.7],...q2.map(([a,b])=>[a,E+b]),[-1.85,E+1.7],[-2.1,E+1]],[],.8)
    k.solid(V.box(-1.9,C-1.6,-.6,C+1.6),E,E+3.4);loose(TRIM,PLAIN,()=>{t.ring(g,n,E+2.05,.98,.98,.22,.05,20);t.ring(g,n,E+2.1,1.7,1.75,.24,.06,16,-.03,.53);for(const s_ of [-1,1]){t.ring(g,n+s_*2.35,E+.6,.38,.38,.24,.08,9);t.ring(g,n+s_*1.75,E+1.25,.24,.3,.2,.08,8);k.beam(spot(g,n+s_*1.3,.08,E+.7),spot(g,n+s_*.3,.08,E+.35),.26,.2)}block(g,n-3,n+3,E+.12,E+.34,.2);block(g,n-.35,n+.35,E+3.5,E+4.1,.18)});loose('#cbb88a',PLAIN,()=>t.disc(g,n,E+2.05,.9,.9,.04));loose('#6e5c36',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832;k.beam(spot(g,n+Math.cos(a)*.62,.06,E+2.05+Math.sin(a)*.62),spot(g,n+Math.cos(a)*.8,.06,E+2.05+Math.sin(a)*.8),.07,.05)}k.beam(spot(g,n,.08,E+2.05),spot(g,n+.3,.08,E+2.5),.06,.05);k.beam(spot(g,n,.08,E+2.05),spot(g,n-.1,.08,E+1.4),.05,.05)})
    loose('#2f3438',IRON,()=>{for(const s_ of [-.75,.75])for(const d of [-.6,-1.6])k.beam(spot(g,n+s_,d,E+3.6),spot(g,n+s_,d,E+5.5),.08);for(const d of [-.6,-1.6])k.beam(spot(g,n-.75,d,E+5.5),spot(g,n+.75,d,E+5.5),.08);const [x,z]=g.at(n,-1.1);k.cone(x,z,.42,.28,E+4.3,E+4.8,10);k.cone(x,z,.28,.12,E+4.8,E+5.15,10);k.cone(x,z,.05,.03,E+5.1,E+6,5)})
    // Broad steps along the whole front.
    k.using({ink:'#a29b8a',kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.solid(V.box(-1,.7,2.5-i*.38,i?63.4:63.8),-1.5,YARD+(i+1)*.18)})
    // Garden front over the dry moat.
    const wf=R.west(W,-1,END-4),wc=C-.2,xs=[-25.6,-21.3,-16.8,-12.3,-7.8,-3,0,3,7.8,12.3,16.8,21.3,25.6],B=[]
    for(const x of [...xs,-29]){const u=wf.c(wc+x),w=Math.abs(x)===3||x===-29?1.1:1.45;B.push(...t.win(wf,u,2.45,w,2.95),...t.win(wf,u,7,w,2.3));loose(TRIM,PLAIN,()=>{block(wf,u-w/2-.25,u+w/2+.25,2.2,2.36,.18);block(wf,u-w/2-.25,u+w/2+.25,6.76,6.9,.18)});const d=wf.part(u-1.3,u+1.3);if(x!==-29&&Math.abs(x)!==3)t.thin(d,[.1,2.5],2.1,5.7,.4),t.thin(d,[.1,2.5],6.75,9.7,.4)}
    for(const x of [-7.8,-3,16.8,25.6])B.push([wf.at(wf.c(wc+x)),-.3,'rect',1.2,1.7,.4,'pane'])
    k.solid(V.box(W-.02,-1,W+1,END-4),-7,E,{openings:B});lines(wf,[[1.85,.25,.16],[5.75,.2,.16],[6.2,.24,.18],[9.75,.18,.14],[11.1,.55,.6]]);t.teeth(wf,11.1,{h:.95,out:.5,every:.75});loose(TRIM,PLAIN,()=>block(wf,0,wf.long,-7,-.45,.18));loose(LEAD,PLAIN,()=>block(wf,-.2,wf.long+.2,11.6,11.9,.8,-.2))
    xs.forEach((x,i)=>{const u=wf.c(wc+x);if(i===6)dorm(wf,u,{w:2.6,h:3,wide:1.4,high:2.3});else i%2?eye(wf,u):dorm(wf,u)})
    for(const [u,v] of [[-9.6,9.2],[-9.7,24.8],[-9.6,33],[-8.9,48.3],[-11.6,.6]])t.stack(V,u+.4,v,1.4,1.9,15.6,20.2,{ink:'#b9aa90'})
  })
  // Steps and bridge from the west wing over the moat to the garden.
  k.using(story(['Bridge to the garden','Brücke zum Garten'],['Steps and a short iron bridge lead from the west wing over the dry moat.','Stufen und eine kurze eiserne Brücke führen vom Westflügel über den trockenen Graben.']),()=>{
    const deck=(u0,u1,y0,y1,foot)=>{const a=28,b=32.6,p=(u,v,h)=>at(P(u,v),h);k.using({ink:'#c9bfa8',kind:ASHLAR},()=>{k.polygon([p(u0,b,foot),p(u1,b,foot),p(u1,b,y1),p(u0,b,y0)]);k.polygon([p(u1,a,foot),p(u0,a,foot),p(u0,a,y0),p(u1,a,y1)]);k.polygon([p(u0,a,foot),p(u0,b,foot),p(u0,b,y0),p(u0,a,y0)]);k.polygon([p(u1,b,foot),p(u1,a,foot),p(u1,a,y1),p(u1,b,y1)]);o.up(p(u0,a,y0),p(u0,b,y0),p(u1,b,y1),p(u1,a,y1))});for(const v of [a,b])loose(TRIM,PLAIN,()=>{k.beam(p(u0,v,y0+.95),p(u1,v,y1+.95),.36,.2);k.beam(p(u0,v,y0+.12),p(u1,v,y1+.12),.3,.24);const n=Math.max(2,Math.round((u1-u0)/.38));for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,h=y0+(y1-y0)*i/n,[x,z]=P(u,v);k.box(frame(x,z,D.turn),i%6?.14:.34,.2,h+.1,h+(i%6?.9:1.1))}})}
    deck(-18.6,-15.4,1.35,1.35,-7);deck(-21.6,-18.6,.15,1.35,-7);deck(-31.5,-25.4,.15,.15,-7);deck(-34.8,-31.5,-1.2,.15,-7);k.using({ink:'#8e8877',kind:PAVING},()=>k.solid(box(-25.5,28.2,-21.5,32.4),-.15,.15));loose('#3d4247',IRON,()=>{for(const v of [28.2,32.4]){for(const h of [.3,1.1])k.beam(at(P(-25.4,v),h),at(P(-21.6,v),h),.07);for(let i=0;i<=10;i++){const p=P(-25.4+i*.38,v);k.beam(at(p,.15),at(p,1.1),.04)}}})
  })
}

/** The two great round towers under domes. */
function towers(k,m,o,t){
  const {loose}=m
  /** r: the shaft; big, small: [bearing in the plan, rows]. */
  const tower=(u,v,foot,wins,extra)=>{
    const [x,z]=P(u,v),r=7.15,rows=[[2.4,3.2],[7.4,2.5],[11.6,2.5]],flats=[],open=[]
    for(const [b,w,h,which=[0,1,2],own={}] of wins){flats.push([bear(b),w+.9]);const f=side(x,z,r,bear(b),w+.9);for(const i of which)open.push(...t.win(f,f.long/2,rows[i][0]+(h?.4:0),w,h||rows[i][1],{across:w<1?2:4,...own}))}
    k.solid(drum(x,z,r,flats,52),1.4,16.1,{openings:open});k.cone(x,z,r+.55,r+.02,foot,1.4,52)
    loose(TRIM,PLAIN,()=>{for(const [y,h,q] of [[1.3,.22,.12],[5.95,.22,.16],[6.4,.26,.2],[10.7,.22,.16],[11.05,.26,.2],[14.35,.25,.18]])k.cone(x,z,r+q*.6,r+q,y,y+h,52)})
    for(let i=0;i<18;i++){const b=i*20+6;if(wins.some(q=>Math.abs((b-q[0]+540)%360-180)<q[1]*4+6))continue;const f=side(x,z,r-.03,bear(b),1);for(const [a,c] of [[1.55,5.95],[6.65,10.7],[11.3,14.35]])t.thin(f,[.5],a,c,.42,.12)}
    // The walk on carved stones with its row of small square windows, open behind the slate edge of the dome.
    for(const f of facesOf(round(x,z,r,56)))t.teeth(f,16,{h:1.25,out:.75,every:9})
    const a=r+.8,hole=Array.from({length:20},(_,i)=>bear(i*18+3));k.solid(drum(x,z,a,hole.map(b=>[b,1.2]),60),16,17.85,{openings:hole.map(b=>[side(x,z,a,b,1.2).at(.6),16.75,'rect',.72,.75,.4,'dark'])});loose(TRIM,PLAIN,()=>{k.cone(x,z,a+.02,a+.14,16,16.2,56);k.cone(x,z,a+.05,a+.22,17.65,17.88,56)})
    o.bell(x,z,[[a+.35,17.8],[r+.12,18.45],[r-.06,19.3],[r-.22,20.2],[r-.72,21.6],[r-1.6,23.1],[r-2.75,24.45],[r-3.95,25.4],[r-5.05,26.15],[1.45,26.75],[1.1,27.5],[1.05,28.2]],{ink:DOME,n:56})
    o.lantern(x,z,1.12,28.1,31.2,{n:8,ink:DOME,tip:2.6});extra?.(x,z)
  }
  k.using(story(['North tower','Nordturm'],['Built with the entrance pavilion, by the d’Estampes family. The dome was added later on the walk with its carved stones.','Zusammen mit dem Eingangspavillon von der Familie d’Estampes errichtet. Die Haube sitzt auf dem Wehrgang mit seinen gemeißelten Steinen.']),()=>tower(-14.9,-7.3,-6,[[48,1.5],[-88,1.5],[-3,.62,1],[-38,.62,1,[1,2]]],()=>{
    const [x,z]=P(-16.9,-11.3),g=frame(x,z,D.turn);k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,2.4,1.7,22.5,29.4));loose(TRIM,PLAIN,()=>{for(const [d,a,b] of [[.35,25.6,25.85],[.3,28.5,28.7],[.5,28.95,29.25],[.75,29.4,29.62]])k.box(g,2.4+d,1.7+d,a,b);for(const f of facesOf([...boxOf(g,2.4,1.7)].reverse())){for(const u of f.long>2?[.75,1.65]:[.85])t.ring(f,u,27.4,.32,.42,.1,.05,10);for(const u of [.12,f.long-.12])m.block(f,u-.12,u+.12,25.85,28.5,.08)}})
  }))
  k.using(story(['South tower','Südturm'],['Villemorien had it built in the 18th century as a match to the older tower in the north.','Villemorien ließ ihn im 18. Jahrhundert als Gegenstück zum älteren Nordturm bauen.']),()=>tower(-13,65.9,-7.5,[[97,1.5],[140,1.5],[190,1.5],[238,1.5],[272,1.5],[305,1.4]],()=>{}))
}
const boxOf=(g,l,w)=>{const p=(a,b)=>[g.x+a*g.ux-b*g.uz,g.z+a*g.uz+b*g.ux];return [p(-l/2,-w/2),p(l/2,-w/2),p(l/2,w/2),p(-l/2,w/2)]}

/** The low wing between tower and entrance: arcade to the court, closed wall to the moat. */
function gallery(k,m,o,t){
  const {loose,block}=m,{lines}=o,N=-5.7,S=.7,E=11.2
  k.using(story(['Arcade','Arkade'],['Round arches open to the court beside the entrance; the outer wall is nearly closed.','Rundbögen öffnen sich neben dem Eingang zum Hof; die Außenwand ist fast geschlossen.']),()=>{
    const f=south(S,-1.2,20),us=[.9,5.15,9.4,13.65,17.9],open=[];for(const u of us){const c=f.c(u);open.push([f.at(c),YARD+.45,'round',3.35,4.05,2.7,'stone'],...t.win(f,c,6.75,1.25,2.35));loose(TRIM,PLAIN,()=>{m.arch(f,c,3.4,3.44,1.69,.28,.14,12);block(f,c-.85,c+.85,6.45,6.62,.16)})}
    for(let i=0;i<=5;i++){const c=f.c(-1.22+i*4.25);loose(TRIM,PLAIN,()=>{block(f,c-.5,c+.5,YARD,1.3,.2);block(f,c-.42,c+.42,1.3,3.1,.1);block(f,c-.55,c+.55,3.1,3.42,.22);block(f,c-.22,c+.22,3.42,5.6,.12);block(f,c-.22,c+.22,6.4,9.5,.12);block(f,c-.32,c+.32,9.2,9.5,.2)})}
    k.solid(box(-9,-2.9,20.3,S),-3,E,{openings:open});lines(f,[[5.6,.2,.14],[6.1,.24,.2],[9.55,.18,.14],[10.4,.16,.2],[10.75,.45,.5]]);t.teeth(f,10.75,{h:.7,out:.4,every:.8});loose(LEAD,PLAIN,()=>block(f,0,f.long,E,E+.18,.62,-.1))
    k.using({ink:'#a29b8a',kind:ASHLAR},()=>{for(let i=0;i<2;i++)k.solid(box(-1,.5,20.2,1.9-i*.5),-1,YARD+.2+i*.2)});for(const u of [5.15,13.65]){const [x,z]=P(u,-1.2);k.box(frame(x,z,D.turn),.7,.7,.9,1.9);m.figure(x,1.9,z,1.9,{ink:'#b7a98f',turn:bear(180)})}
    // Towards the moat.
    const n=north(N,-9,20.3),A=[];for(const u of [17.6,12.8,7.8,2.6])A.push(...t.win(n,n.c(u),7,1.35,2.35));A.push(...t.win(n,n.c(-2.5),7,1.5,2.35),...t.win(n,n.c(-2.5),2.5,1.5,2.4),...t.win(n,n.c(-5.6),7,.7,2.35,{across:2}),...t.win(n,n.c(-5.6),2.5,.7,2.4,{across:2}));k.solid(box(-9,N,20.3,-2.8),-6,E,{openings:A})
    lines(n,[[1.75,.24,.16],[5.95,.2,.14],[6.45,.24,.18],[9.65,.18,.14],[10.75,.45,.45]]);t.teeth(n,10.75,{h:.8,out:.4,every:.8});const mids=[20,15.2,10.3,5.2,.3];t.thin(n,mids.flatMap(u=>[n.c(u)-.5,n.c(u)+.5]).filter(u=>u>.3),6.7,9.65,.42);t.thin(n,mids.flatMap(u=>[n.c(u)-.5,n.c(u)+.5]).filter(u=>u>.3),2,5.95,.42);loose(TRIM,PLAIN,()=>block(n,0,n.long,-6,-1,.35))
    o.hip([P(-8.5,N-.3),P(21,N-.3),P(21,S+.35),P(-8.5,S+.35)],P(-6,-2.4),P(21,-2.4),E+.15,15.45,{gables:[0,1],over:.25})
    for(let i=0;i<7;i++)m.dormer(...P(17.8-i*2.68,-4.9),bear(0),11.9,{w:.75,h:.5,deep:1.6,ink:'#4b525a'})
    o.lucarne(...P(-2.5,N+.15),bear(0),E,{w:2.6,h:2.7,rows:[[.3,2.1]],wide:1.45,deep:3,crest:1.5,cross:[],fancy:false})
  })
}

/** The great entrance pavilion, built like a keep. */
function pavilion(k,m,o,t){
  const {loose,block}=m,{lines,cross,spot}=o,A=19.9,B=36.5,N=-10.6,S=.75,C=28.2,E=18.75
  k.using(story(['Entrance pavilion','Eingangspavillon'],['It looks like a keep with corner turrets, walk and high roof, but it was built for show: around 1520 Louis d’Estampes and Marie Hurault began the new castle, at about the same time as Chambord.','Er sieht aus wie ein Wohnturm mit Ecktürmchen, Wehrgang und hohem Dach, war aber zum Vorzeigen da: Um 1520 begannen Louis d’Estampes und Marie Hurault das neue Schloss, etwa zur selben Zeit wie Chambord.']),()=>{
    const nf=north(N,A,B),sf=south(S,A,B),ef=east(B,N,S),wf=west(A,N,S),open=[],X={n:1,panes:3,rim:.14}
    // Three axes to both fronts, two to the sides.
    for(const [f,g] of [[nf,5.7],[sf,5.45]]){const c=f.long/2;for(const s of [-1,1])for(const [y,h] of [[2.4,2.9],[7.1,2.8],[11.55,2.8]])open.push(...cross(f,c+s*g,y,.9,h,{...X,cross:[.58]}));for(const [y,h] of [[7.1,2.8],[11.55,2.8]])open.push(...cross(f,c,y,1.55,h,{n:2,rim:.16,panes:3,cross:[.58]}))
      open.push([f.at(c),YARD+.05,'round',2.7,3.75,1.6,'dark']);m.loose(TRIM,PLAIN,()=>{m.arch(f,c,YARD,3.05,1.36,.35,.16,12);if(f===nf){block(f,c-1.5,c+1.5,5,6.3,.12);block(f,c-1.1,c+1.1,5.2,6.1,.2)}else block(f,c-.45,c+.45,5,6.2,.14)});open.push([f.at(c+(f===nf?-1:1)*-2.6),YARD+.05,'rect',.95,2.1,.4,'door'])}
    for(const [f,us] of [[ef,[2.3,7.7]],[wf,[3.6,9]]])for(const u of us)for(const [y,h] of [[2.4,2.6],[7.1,2.8],[11.55,2.8]])if(y>11||f===wf&&u<4||f===ef&&u>4&&y>7)open.push(...cross(f,u,y,.9,h,{...X,cross:[.58]}))
    k.solid(box(A,N,B,S),-6.5,E-.2,{openings:open})
    for(const f of [nf,sf,ef,wf]){const low=f===nf||f===sf?f.long/2-3.2:f.long/2;for(const [a,b] of [[0,low],[f.long-low,f.long]])lines(f,[[1.8,.24,.16]],{from:a,to:b});lines(f,[[6.35,.22,.16],[6.8,.24,.2],[10.75,.22,.16],[11.2,.24,.2],[14.7,.22,.16]]);const L=f.long,us=f===nf||f===sf?[L/2-6.9,L/2-4.5,L/2-1.6,L/2+1.6,L/2+4.5,L/2+6.9]:[1.2,3.5,6.5,8.9];for(const [y0,y1] of [[2.05,6.35],[7.05,10.75],[11.45,14.7]])t.thin(f,us,y0,y1,.42,.1)
      // Attic over the carved stones.
      t.teeth(f,16,{h:1.25,out:.72,every:.78})}
    const w=.75,attic=box(A-w,N-w,B+w,S+w),small=[[north(N-w,A-w,B+w),[-5.7,-3.1,3.1,5.7],0],[south(S+w,A-w,B+w),[-5.45,-3,3,5.45],0],[east(B+w,N-w,S+w),[-3.6,-1,2.6],1],[west(A-w,N-w,S+w),[-3.6,1,3.6],1]]
    k.solid(attic,16,E,{openings:small.flatMap(([f,us,only])=>[...us.map(u=>[f.at(f.long/2+u),17.05,'rect',.72,.95,.4,'dark']),...only?[]:cross(f,f.long/2,17.05,1.35,.95,{n:2,cross:[],rim:.1,panes:0,sill:false})])});for(const [f] of small)lines(f,[[16,.2,.12],[16.65,.14,.1],[18.45,.32,.28]])
    // Round turrets: up the whole height to the moat, only on the walk to the court.
    for(const u of [A-.15,B+.15]){const [x,z]=P(u,N-.1),r=1.3,b=u<C?-28:28,flat=bear(b),f=side(x,z,r,flat,1);k.solid(drum(x,z,r,[[flat,1]],20),-3,16,{openings:[2.9,7.9,12.3].map(y=>[f.at(.5),y,'rect',.55,1.2,.35,'dark'])});k.cone(x,z,r+.5,r+.02,-6.5,-2.4,20);loose(TRIM,PLAIN,()=>{for(const [y,h,q] of [[1.8,.24,.16],[6.35,.22,.16],[6.8,.24,.2],[10.75,.22,.16],[11.2,.24,.2],[14.7,.22,.16]])k.cone(x,z,r+q*.6,r+q,y,y+h,20)})
      for(const g of facesOf(round(x,z,r,11)))t.teeth(g,16,{h:1.25,out:.6,every:9});const a=side(x,z,r+.62,flat,1);k.solid(drum(x,z,r+.62,[[flat,1]],24),16,19.3,{openings:[[a.at(.5),17.05,'rect',.65,.95,.4,'dark']]});loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.66,r+.74,16,16.2,24);k.cone(x,z,r+.66,r+.82,19,19.3,24)});o.bell(x,z,[[r+1,19.2],[r+.3,20.1],[.75,22.6],[.08,25.3]],{n:22});m.finial(x,25.2,z,1.9)}
    for(const u of [A-.35,B+.35]){const [x,z]=P(u,S+.35);k.cone(x,z,.3,1.05,18,18.9,16);k.cone(x,z,1.05,1.05,18.9,19.7,18);o.bell(x,z,[[1.35,19.6],[.95,20.4],[.5,22.4],[.06,24.6]],{n:18});m.finial(x,24.5,z,1.9)}
    // Steep roof, dormers and the two great chimneys.
    o.hip(box(A-.7,N-.7,B+.7,S+.7),P(23.6,-4.95),P(33.2,-4.95),E,28.3,{over:.3})
    /** A dormer of the early Renaissance: pilasters, a small upper storey between scrolls and a shell under a knob. */
    const shell=(x,z,b,{w=2.05,wide=.85,n=1,h=3.05,top=1.15})=>{const f=side(x,z,0,bear(b),w),c=w/2,y=19.25,T=y+h,q=f.at,rear=n>1?-4:-3.6;k.solid([q(0),q(w),q(w,rear),q(0,rear)],y-.5,T,{openings:cross(f,c,y+.75,wide,1.9,{n,cross:[.6],rim:.13,panes:3,sill:false})})
      lines(f,[[y+.3,.22,.16],[T,.16,.12],[T+.16,.2,.28]],{from:-.08,to:w+.08});t.thin(f,[.24,w-.24],y+.55,T,.34,.16)
      const a=w*.3,Y=T+.36;k.solid([q(c-a),q(c+a),q(c+a,-1.2),q(c-a,-1.2)],T,Y+top);lines(f,[[Y+top,.18,.2]],{from:c-a-.05,to:c+a+.05});loose(TRIM,PLAIN,()=>{const p=(i,o_,R)=>spot(f,c+Math.cos(i/8*Math.PI)*R,o_,Y+top+.18+Math.sin(i/8*Math.PI)*R);k.polygon(Array.from({length:9},(_,i)=>p(i,.04,a)));k.polygon(Array.from({length:9},(_,i)=>p(8-i,-.4,a)));for(let i=0;i<8;i++)k.beam(p(i,-.15,a),p(i+1,-.15,a),.55,.16);for(let i=1;i<8;i+=2)k.beam(p(i,.06,a*.2),p(i,.06,a*.9),.07,.06)
        for(const e of [-1,1]){k.beam(spot(f,c+e*(c-.1),-.15,Y+.1),spot(f,c+e*(a+.12),-.15,Y+top*.55),.35,.24);k.beam(spot(f,c+e*(a+.12),-.15,Y+top*.55),spot(f,c+e*(a+.05),-.15,Y+top),.35,.16);const [i,j]=f.at(c+e*(c-.18),-.1);k.cone(i,j,.13,.18,Y,Y+.35,6);k.cone(i,j,.18,.03,Y+.35,Y+.85,6)}t.ring(f,c,Y+top*.5,a*.45,top*.3,.1,.05,8);const [i,j]=f.at(c,-.15);k.cone(i,j,.1,.24,Y+top+a+.2,Y+top+a+.45,8);k.cone(i,j,.24,.04,Y+top+a+.45,Y+top+a+.75,8)})
      o.hip([q(0,-.2),q(0,rear-1.6),q(w,rear-1.6),q(w,-.2)],q(c,-.2),q(c,rear-1.6),T+.3,T+1.3,{over:.05,gables:[1,1],ridge:SLATES})}
    const mid={w:2.9,wide:1.5,n:2,h:3.3,top:1.3}
    for(const [v,b,g] of [[N+.25,0,5.6],[S-.25,180,5.4]]){shell(...P(C,v),b,mid);for(const e of [-1,1])shell(...P(C+e*g,v),b,{})}
    for(const v of [-7.6,-2.5]){shell(...P(A+.15,v),270,{});shell(...P(B-.15,v),90,{})}
    for(const [u,l] of [[24.4,2.2],[32.1,3]]){const [x,z]=P(u,-6.3),g=frame(x,z,D.turn);k.box(g,l,1.5,22,31.7);loose(TRIM,PLAIN,()=>{for(const [d,a,b] of [[.25,27.8,28],[.2,30.6,30.8],[.35,31.2,31.5],[.6,31.7,31.95]])k.box(g,l+d,1.5+d,a,b);for(const f of facesOf([...boxOf(g,l,1.5)].reverse()))for(const q of [.14,f.long-.14])block(f,q-.14,q+.14,28,30.6,.08)})}
  })
  // Bridge from the garden to the gate.
  k.using(story(['Bridge','Brücke'],['The way in leads from the garden straight over the dry moat through the pavilion into the court.','Der Weg führt vom Garten gerade über den trockenen Graben und durch den Pavillon in den Hof.']),()=>{
    k.using({ink:'#b9ab90',kind:PAVING},()=>k.solid(box(26.1,-30.5,30.4,-10.4),.25,YARD));k.using({ink:WALL,kind:RUBBLE},()=>{for(const v of [-17.6,-24])k.solid(box(26.6,v-.5,29.9,v+.5),-7,.3);k.solid(box(25,-14,31.4,-10.5),-7,.25)});loose('#3a3f44',IRON,()=>{for(const u of [26.2,30.3]){for(const h of [.95,1.25,1.65])k.beam(at(P(u,-30.4),h),at(P(u,-13),h),.05);for(let i=0;i<=15;i++){const p=P(u,-30.4+i*1.16);k.beam(at(p,.5),at(p,1.72),.07)}}})
  })
}

/** The older house beyond the pavilion, with the small tower at its end. */
function lodging(k,m,o,t){
  const {loose,block}=m,{lines}=o,N=-5.4,S=4.9,L=64.6,E=6.9
  k.using(story(['East wing','Ostflügel'],['A lower and plainer house with a small domed tower at its corner.','Ein niedrigeres, schlichteres Haus mit einem kleinen Kuppelturm an der Ecke.']),()=>{k.using({ink:OLD,kind:ASHLAR},()=>{
    const s=south(S,41.2,L),n=north(N,36.8,L),A=[],B=[];[43.6,47.8,50.5,54,57.1,60.2,63].forEach((u,i)=>{A.push(...t.win(s,s.c(u),3.95,1.2,1.6),i%3===1?[s.at(s.c(u)),YARD+.1,'rect',1.2,2.2,.4,'door']:[s.at(s.c(u)),1.1,'rect',1,1.5,.35,'pane'])})
    for(const u of [59.5,52.5,45])B.push([n.at(n.c(u)),3.6,'rect',.45,1.1,.35,'dark']);B.push(...t.win(n,n.c(44.2),3.7,1.2,1.7));k.solid(box(41.2,N,L,S),-6,E,{openings:[...A,...B]});lines(s,[[3.3,.18,.1],[6.55,.35,.28]]);lines(n,[[1.7,.22,.14],[5.6,.18,.12],[6.55,.35,.28]]);t.thin(n,[4,10,16,22].map(x=>x),2,5.6,.4)
    o.hip(box(40.9,N-.2,L+.3,S+.2),P(45.4,-.3),P(61.6,-.3),E,14.9,{over:.3});for(const u of [45.4,61.6])m.finial(...at(P(u,-.3),14.8),1.2)
    for(const u of [47.2,57.4])o.lucarne(...P(u,S-.35),bear(180),E+.3,{w:1.75,h:1.9,rows:[[.35,1.35]],wide:1,crest:1.4,deep:2.6,cross:[],ink:OLD});for(const u of [49.9,52.9,60.4])m.dormer(...P(u,2.4),bear(180),10,{w:.7,h:.8,deep:1.5,ink:OLD});for(const u of [47.6,52.5,57.4,61.8])m.dormer(...P(u,-3.6),bear(0),9.3,{w:.8,h:.8,deep:1.5,ink:OLD})
    t.stack(D,59.4,-.3,2.6,1.4,12,17.6,{hood:false,ink:OLD});loose('#a5806a',PLAIN,()=>{const [x,z]=P(56.6,-.3);k.box(frame(x,z,D.turn),1.3,.8,14,16.6)})
    // The narrow link with its pointed roof.
    const q=south(2.6,37.2,41.3),j=[...t.win(q,2.2,4.3,.9,1.5,{across:2}),[q.at(2),YARD+.1,'rect',1,2.1,.4,'door']];k.solid(box(36.4,N+.3,41.3,2.6),-6,7.4,{openings:j});lines(q,[[7,.35,.28],[3.5,.2,.12]]);m.gable(q.part(.9,3.1),3.7,4.5,{thick:.3,copeWide:.16});o.hip(box(37,N+.1,41.2,2.8),P(39.1,-1.8),P(39.1,-1.4),7.4,13.2,{over:.25});m.finial(...at(P(39.1,-1.6),13.1),1.4)
  })
  // The little round tower.
    const [x,z]=P(67.4,-4.4),r=3.3,b=[-20,55,120],flat=b.map(a=>[bear(a),1.6]);k.solid(drum(x,z,r,flat,32),-6,11.3,{openings:b.flatMap(a=>{const f=side(x,z,r,bear(a),1.6);return [2.6,7.2].flatMap(y=>t.win(f,.8,y,.9,1.7,{across:2}))})});loose(TRIM,PLAIN,()=>{for(const [y,h,q] of [[1.7,.22,.12],[5.8,.22,.16],[6.3,.22,.18],[10.6,.2,.14],[11,.35,.32]])k.cone(x,z,r+q*.5,r+q,y,y+h,32)})
    o.bell(x,z,[[r+.45,11.3],[r+.05,11.8],[r-.05,12.8],[r-.5,14.1],[r-1.4,15.3],[1.15,16],[.85,16.5],[.8,17.6]],{ink:DOME,n:32});o.lantern(x,z,.82,17.4,20,{n:6,ink:DOME,tip:2});const [a,c]=P(68.4,-3);k.box(frame(a,c,D.turn),1.1,.8,13,18.2)
  })
}

/** The court with its round basin, the wall above the terrace and the Garden of the Duchess below. */
function terrace(k,m,o,t){
  const {loose,block}=m,Y=YARD,wall=(a,b,y0,y1,{w=.8,ink=WALL,kind=RUBBLE}={})=>{const f=face(P(...a),P(...b));k.using({ink,kind},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],y0,y1));loose(TRIM,PLAIN,()=>block(f,0,f.long,y1-.02,y1+.16,.12,-w-.12));return f}
  loose('#d9c7a4',CLOTH,()=>{k.lid([P(-.4,1),P(36.4,1),P(36.4,3),P(41,5),P(60,5),P(60,59.6),P(0,59.9)],Y);k.lid(box(60,5,60.01,6),Y)});loose('#7f9150',PLAIN,()=>k.lid(box(60,5.5,66.2,59.6),Y-.05))
  k.using({ink:'#4f6a34',kind:LEAVES,loose:true},()=>{k.solid(box(66,6,67.6,59),-.5,1.9);k.solid(box(38.4,6.6,49,8.2),0,2.1);k.solid(box(53,6.6,56.5,8),0,2)})
  for(let i=0;i<7;i++){const [x,z]=P(60.2,9+i*8);m.vase(x,Y,z,1.5,{ink:'#b9b09c',fill:'#6d7c45'})}
  // The round basin in its ring of flowers.
  {const [x,z]=P(29,28.7);loose('#7b9050',PLAIN,()=>k.cone(x,z,13.4,13.4,Y-.3,Y+.05,56));t.bloom(190,()=>{const a=k.roll()*6.2832,r=10.7+k.roll()*2;return [x+Math.sin(a)*r,z-Math.cos(a)*r]},Y,['#6a7a40','#5a6e38','#b03a56','#7a4560'],1.1);loose('#c9bfa9',PLAIN,()=>k.cone(x,z,10.3,10.3,Y-.2,Y+.22,56));k.water(round(x,z,9.9,48),Y+.24);for(const [a,b] of [[-5,0],[1,1],[6.5,0]]){const [p,q]=P(29+a,28.7+b);loose('#77736a',PLAIN,()=>k.cone(p,q,.8,.5,Y,Y+.7,8));m.figure(p,Y+.6,q,a===1?1.6:1.2,{ink:'#7d796e'})}for(let i=0;i<10;i++){const a=i/10*6.2832+.2;loose('#aaa392',PLAIN,()=>k.cone(x+Math.sin(a)*13.8,z-Math.cos(a)*13.8,.28,.2,Y-.2,Y+.65,7))}}
  // Orange trees and cut box in white tubs before the west wing.
  for(const v of [6.5,13,20,26.3,33.1,39.4,46.4,53]){const [x,z]=V.P(3.2,v),big=Math.abs(v-29.7)<4;loose('#e9e7e0',WOOD,()=>k.box(frame(x,z,V.turn),.95,.95,Y,Y+.95));loose('#4d6a35',LEAVES,()=>{if(big){k.cone(x,z,.55,.05,Y+.95,Y+3.6,9)}else{k.cone(x,z,.06,.06,Y+.95,Y+1.7,5);k.cone(x,z,.25,.5,Y+1.6,Y+1.9,8);k.cone(x,z,.5,.15,Y+1.9,Y+2.4,8)}})}
  k.using(story(['Garden of the Duchess','Garten der Herzogin'],['Under the wall of the court lies a terrace with flower beds, statues and a round basin. A stair in two arms leads down to it.','Unter der Hofmauer liegt eine Terrasse mit Blumenbeeten, Statuen und einem runden Becken. Eine zweiarmige Treppe führt hinab.']),()=>{
    const rail=(f,y)=>m.balustrade(f,0,f.long,y,{h:.95,step:.62,every:3.2,out:-.4,pier:.4})
    // Wall of the court with its balustrade; a gap where the stair begins.
    rail(face(P(27.6,60),P(70.5,60)),Y+.2);wall([23.8,60.2],[6.6,60.2],-5,Y+.05);wall([27.6,60.3],[70.5,59.8],-5,Y+.05);rail(face(P(6.6,60.2),P(23.8,60.2)),Y+.2)
    wall([6.6,60.2],[6.6,63.6],-5,-.4);wall([.2,63.9],[6.6,63.9],-5,-.4);rail(face(P(.2,63.9),P(6.6,63.9)),-.25)
    // The stair: a landing, then an arm to each side that turns towards the garden.
    const step=(a,b,y0,y1,w)=>k.stairs([...P(...a),y0],[...P(...b),y1],w,{solidTo:-4,tread:.36});k.solid(box(23.6,59.6,27.8,63.4),-4,Y);for(const s of [-1,1]){step([25.7+s*5.9,62.4],[25.7+s*2.1,62.4],-1.2,Y,2);k.solid(box(...s>0?[30.6,61.2,33.2,63.9]:[18.2,61.2,20.8,63.9]),-4,-1.2);step([25.7+s*6.2,67],[25.7+s*6.2,63.8],LOW,-1.2,2.2)
      const line=(a,b,ya,yb)=>loose(TRIM,PLAIN,()=>{const A=P(...a),B=P(...b),n=Math.max(2,Math.round(Math.hypot(A[0]-B[0],A[1]-B[1])/.5));k.beam(at(A,ya+.95),at(B,yb+.95),.34,.18);k.beam(at(A,ya+.1),at(B,yb+.1),.34,.25);for(let i=0;i<=n;i++){const q=i/n;k.box(frame(A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q,D.turn),.16,.16,ya+(yb-ya)*q,ya+(yb-ya)*q+.9)}});line([25.7+s*5.2,63.5],[25.7+s*2.1,63.5],-1.1,Y);line([25.7+s*5.9,61.3],[25.7+s*2.1,61.3],-1.1,Y);line([25.7+s*5.1,67],[25.7+s*5.1,63.6],LOW,-1.1);line([25.7+s*7.4,67],[25.7+s*7.4,61.3],LOW,-1.1);const [x,z]=P(25.7+s*5.1,67.2);m.vase(x,LOW,z,2.6,{ink:'#c2b8a2'});const [a,b]=P(25.7+s*2,60.2);m.vase(a,Y+1.1,b,1.4,{ink:'#a89f8c'})}
    line2();function line2(){const f=face(P(23.6,63.4),P(27.8,63.4));m.balustrade(f,0,f.long,Y,{h:.95,step:.4,every:2.1});loose('#3a3a34',PLAIN,()=>{m.block(f,1.5,2.7,LOW,-.6,.05)});loose(TRIM,PLAIN,()=>m.arch(f,2.1,LOW,-1,.65,.25,.12,8))}
    // Outer walls of the terrace.
    const outer=[[71,60],[71,80.6],[69.4,83.9],[30.4,87.3],[28.5,89.8],[21,89.8],[19.4,88.1],[-12,88.8]];for(let i=0;i<outer.length-1;i++){const f=wall(outer[i+1],outer[i],-15,LOW-.05);rail(f,LOW+.1);const n=Math.round(f.long/9);for(let j=0;j<n;j++){const [x,z]=f.at((j+.5)*f.long/n,-.4);t.urn(x,LOW+1.05,z,1.5,'#a59b86')}}
    {const [x,z]=P(71.8,83.2);k.using({ink:WALL,kind:RUBBLE},()=>k.solid(round(x,z,2.4,20),-15,LOW));for(const f of facesOf(round(x,z,2.3,9)))m.balustrade(f,0,f.long,LOW,{h:.95,step:.55,every:9})}
    loose('#d9c7a4',CLOTH,()=>k.lid([P(-12,88.2),P(19.4,87.6),P(22,89),P(28,89),P(30,86.6),P(69,83.4),P(70.4,80),P(70.4,60.6),P(0,64),P(-4,72),P(-4,86)],LOW));loose('#7d9450',PLAIN,()=>{for(const q of [[1,66,19.4,84],[33.6,63.5,51.2,82.5],[53,66,69.4,81]])k.lid(box(...q),LOW+.05);k.lid(box(-4,66,-1,86),LOW+.03)})
    for(const [a,b,c,d] of [[1.4,66.4,19,68],[1.4,72.6,19,73.8],[1.4,82.2,19,83.6],[34,63.9,50.8,65.4],[34,71,50.8,72.2],[34,80.8,50.8,82.1],[54,65.6,67,66.8]])t.bloom((c-a)*2.4,()=>P(a+k.roll()*(c-a),b+k.roll()*(d-b)),LOW,['#c08a34','#c08a34','#8d5f86','#6d8040'])
    t.bloom(48,i=>P(55+i%6*2.4+(i%6-2.5)*Math.floor(i/6)*.16,71.5+Math.floor(i/6)*1.15),LOW,['#8d5f86','#a8798f'])
    const [x,z]=P(26,77.7);loose('#6f8a45',PLAIN,()=>k.cone(x,z,4.2,4.2,LOW-.2,LOW+.08,40));loose('#b5ab96',PLAIN,()=>k.cone(x,z,3.4,3.4,LOW-.2,LOW+.3,40));k.water(round(x,z,3,32),LOW+.32);for(const [u,v] of [[10.4,79],[42.2,77.2],[-1.8,68]]){const [a,b]=P(u,v);k.box(frame(a,b,D.turn),.95,.95,LOW,LOW+1.5);m.figure(a,LOW+1.5,b,2,{ink:'#b79a76',turn:bear(90),arm:true})}
    // A round pavilion of trellis by the east end.
    const [p,q]=P(60,68);loose('#ece9e0',PLAIN,()=>{for(let i=0;i<8;i++){const a=i/8*6.2832;k.cone(p+Math.sin(a)*1.5,q-Math.cos(a)*1.5,.05,.05,LOW,LOW+2.4,5)}k.cone(p,q,1.8,.1,LOW+2.4,LOW+3.3,16)})
  })
  // Walls on the outer side of the dry moat.
  wall([-35.6,86.6],[-35.6,33.4],-9,-.75,{w:.9});wall([-35.6,28],[-35.6,-29],-9,-.6,{w:.9});for(const [a,b] of [[33.6,86],[-28.5,27.4]]){const f=west(-35.3,a,b);m.balustrade(f,0,f.long,-.7,{h:.8,step:.8,every:5,out:-.4})}
  wall([25.6,-31.1],[-35.6,-29.2],-7,1.05,{w:-.8});wall([60,-31.1],[30.9,-31.1],-7,1.05,{w:-.8});wall([-12,88.8],[-35.6,87.6],-12,-1.6)
}

/** The formal garden before the castle: eight beds behind low hedges, two basins with eight sides. */
function garden(k,m,o,t){
  const {loose}=m,G=.78,cols=[[-32,-19.8],[-17,1.9],[5.6,24.7],[30.4,49.2],[52.8,66]],rows=[[-90,-65],[-61.5,-36]]
  k.using(story(['Formal garden','Formaler Garten'],['Low hedges, yews cut to cones and balls, statues and two basins with eight sides lie before the entrance.','Niedrige Hecken, zu Kegeln und Kugeln geschnittene Eiben, Statuen und zwei achteckige Becken liegen vor dem Eingang.']),()=>{
    loose('#d9c7a4',CLOTH,()=>k.lid([P(-34.4,-94.6),P(60,-94.6),P(60,-32.2),P(-34.4,-30.4)],G))
    cols.forEach(([a,b],i)=>rows.forEach(([c,d],j)=>{
      const cut=[i===2||i===4,i===1||i===3],e=5.4,low=!j,q=[];const near=low?d:c,far=low?c:d,s=low?-1:1
      if(cut[0])q.push([a,near+s*e],[a+e,near]);else q.push([a,near]);if(cut[1])q.push([b-e,near],[b,near+s*e]);else q.push([b,near]);q.push([b,far],[a,far])
      const ring=D.ring(q);if(i<4||j===0){loose('#7d9150',PLAIN,()=>k.lid(ring,G+.04));loose('#4e6b2e',LEAVES,()=>k.band(ring,0,k.lengthOf(ring),-.7,0,G,G+.65))}
      if(i===4)return
      const yew=(u,v,big)=>{const [x,z]=P(u,v);loose(big?'#3f5a2b':'#4a6832',LEAVES,()=>{if(big===2){k.cone(x,z,1.35,1.5,G,G+.6,12);k.cone(x,z,1.5,.95,G+.6,G+2.1,12);k.cone(x,z,.95,.12,G+2.1,G+3.4,12)}else if(big){k.cone(x,z,1,1.35,G,G+.6,12);k.cone(x,z,1.35,1,G+.6,G+1.4,12);k.cone(x,z,1,.2,G+1.4,G+1.95,12)}else{k.cone(x,z,.5,.72,G,G+.4,9);k.cone(x,z,.72,.5,G+.4,G+.9,9);k.cone(x,z,.5,.08,G+.9,G+1.2,9)}})}
      const w=b-a,h=d-c;for(const v of [c+1.6,c+h/2,d-1.6])for(const u of [a+1.6,b-1.6]){if((cut[0]&&u<a+2||cut[1]&&u>b-2)&&v===(low?d-1.6:c+1.6))continue;yew(u,v,v===c+h/2?1:2)}
      if(cut[0])yew(a+4.1,near+s*4.1,1);if(cut[1])yew(b-4.1,near+s*4.1,1);for(const v of [c+1.4,d-1.4])for(const u of [a+w/3+.4,b-w/3-.4])yew(u,v,0);for(const u of [a+1.4,b-1.4])for(const v of [c+h*.27,d-h*.27])yew(u,v,0)
      for(const v of i?[c+h/2]:[c+h*.27,c+h/2,d-h*.27]){const [x,z]=P((a+b)/2+(i?0:.8),v);loose('#b3a995',PLAIN,()=>{k.box(frame(x,z,D.turn),1,1,G,G+.3);k.box(frame(x,z,D.turn),.75,.75,G+.3,G+1.4);k.box(frame(x,z,D.turn),.95,.95,G+1.4,G+1.55)});m.figure(x,G+1.55,z,1.9,{ink:'#cfc7b5',turn:bear(180),arm:(i+j)%2>0})}
    }))
    for(const [u,v] of [[4,-63.2],[51,-63.4]]){const [x,z]=P(u,v),q=round(x,z,4.6,8,D.turn+22.5);loose('#c7bda8',PLAIN,()=>k.band([...q].reverse(),0,k.lengthOf(q),-.5,0,G-.2,G+.42));k.water(grow(q,-.4),G+.2);loose('#6d6a63',PLAIN,()=>{k.cone(x,z,1.3,1.1,G,G+.45,10);k.cone(x,z,.8,.5,G+.45,G+.95,8)});m.figure(x,G+.8,z,1.2,{ink:'#6d6a63'});m.figure(x+.4,G+.7,z+.2,1,{ink:'#75716a',turn:60})}
    // Roses along the moat, and the pillars and railings to the park in the west.
    t.bloom(90,i=>P(-34+i*.66,-31.4-k.roll()*1.1-(i*.014)),G,['#c25a78','#6d8040','#5a6e38'],1.4);for(let i=0;i<8;i++){const v=-93+i*8;if(Math.abs(v+63)<2)continue;const [x,z]=P(-35.2,v);k.box(frame(x,z,D.turn),1,1,-1.5,3.4);loose(TRIM,PLAIN,()=>k.box(frame(x,z,D.turn),1.35,1.35,3.4,3.65));m.vase(x,3.65,z,1.4,{ink:'#bdb39d'})}
    loose('#33383d',IRON,()=>{for(const [a,b] of [[-93,-68],[-59,-31]]){for(const h of [.2,1.9,2.2])k.beam(at(P(-35.2,a),h),at(P(-35.2,b),h),.06);for(let v=a;v<b;v+=.45){const p=P(-35.2,v);k.beam(at(p,.2),at(p,2.5),.035)}}})
  })
}

export const castle=surveyed({
  id:'valencay',name:['Château de Valençay','Schloss Valençay'],place:['Valençay, France','Valençay, Frankreich'],spot:[1.56322,47.15758],zero:130.5,survey:170,office:'fr',park:130,reach:170,themes:[['5',['Renaissance','Renaissance']],['6',['Baroque','Barock']]],
  clear:clearOf([...BARE,box(-37,-96,58,-30),box(-37,-30,20,90),box(-2,0,68,90)]),
  level:[[box(-1,2,60,59.4),.5],[box(-1,60.4,70.6,83),-3],[box(-34.6,-94.6,58,-32.4),.62],[box(-34.4,-28.6,-23,27),-5.2],[box(-34.4,34,-23,86),-6]],
  look:{loose:true,wall:['#e2d9c4',6],trim:'#e8e0cf',windows:{wide:.95,high:1.6,every:3.6,story:3.3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle, the heights of its walls and roofs, the moats and the terraces. Fronts, dormers, chimneys, turrets and lanterns are drawn by hand after photographs, to about half a metre. Estimated are the back of the entrance pavilion towards the east, the small tower at the end of the east wing, which stood in scaffolding when the laser passed, and parts of the stairs. Carvings, statues and flower beds are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses, die Höhen der Mauern und Dächer, die Gräben und die Terrassen. Fronten, Gauben, Kamine, Türmchen und Laternen sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Ostseite des Eingangspavillons, der kleine Turm am Ende des Ostflügels, der bei der Messung eingerüstet war, und Teile der Treppen. Bildhauerarbeiten, Statuen und Beete sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with its two domed towers, the court and the gardens.','Das Schloss mit seinen beiden Kuppeltürmen, dem Hof und den Gärten.']]],
  mini:{view:[[4,5,6],118,30,190],foot:-6},home:[[2,5,8],134,19,142],cover:[[-3,6,2],122,17,136],
  sights:[[['Entrance pavilion','Eingangspavillon'],[4,12,-30],-27,5,62],[['Court','Hof'],[-12,8,12],112,9,66],[['West wing','Westflügel'],[-9,8,14],84,3,48],[['Garden front','Gartenfront'],[-16,8,14],252,5,88],[['Terrace','Terrasse'],[8,2,46],146,16,58],[['From above','Von oben'],[2,0,4],150,52,190]],
  story:[['In 1451 Robert II d’Estampes bought Valençay. Around 1520 Louis d’Estampes and his wife Marie Hurault began the new castle, at about the same time as Chambord rose a few kilometres away. Work went on until about 1650.','1451 kaufte Robert II. d’Estampes Valençay. Um 1520 begannen Louis d’Estampes und seine Frau Marie Hurault das neue Schloss, etwa zur selben Zeit, als wenige Kilometer entfernt Chambord entstand. Gebaut wurde bis etwa 1650.'],
    ['Philippe-Charles Legendre de Villemorien, owner from 1766, built the south tower as a match to the north tower, took down a wing to open the view, and gave the court its present front.','Philippe-Charles Legendre de Villemorien, Besitzer seit 1766, baute den Südturm als Gegenstück zum Nordturm, ließ einen Flügel abreißen, um den Blick zu öffnen, und gab dem Hof seine heutige Front.'],
    ['In 1803 the minister Talleyrand bought the castle at the wish of Napoleon, to receive foreign guests. From 1808 to 1814 the exiled princes of Spain were held here. In the Second World War the Louvre stored works of art here, among them the Winged Victory of Samothrace and the Venus de Milo.','1803 kaufte der Minister Talleyrand das Schloss auf Wunsch Napoleons, um ausländische Gäste zu empfangen. Von 1808 bis 1814 wurden hier die verbannten Prinzen von Spanien festgehalten. Im Zweiten Weltkrieg lagerte der Louvre hier Kunstwerke, darunter die Nike von Samothrake und die Venus von Milo.']],
  sources:[['Cultures-J: history of Valençay castle','https://culturezvous.com/en/valencay-castle-talleyrand-history-visit/'],['France.fr: the Château of Valençay','https://au.france.fr/en/loire-valley/article/chateau-valencay']]
})
