import {pave,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,EARTH,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. One frame for all: u to the east along the fronts,
// v to the south along the great axis, 0 the middle of the garden front. 0 is 60 m above the sea: the court lies at 6.9, the
// platform of the house at 8.3, the garden south of the moat at 4.4, the water at 2.7. Nearly everything is a mirror image: s is
// -1 in the west, 1 in the east.
const V=turned(1.19,10.83,83.45),P=V.P
const STONE='#ead9b6',TRIM='#efe2c6',OLD='#c9bea6',BRICKS='#b9806c',SLATES='#5a6068',DARK='#4b5159',GREY='#7b7e80',WHITE='#ebe8df',GOLD='#d9ad42',BOX='#4a6a33',GRAVEL='#c8bca2',REDS='#b5745c',YEW='#33502c'
const G0=8.3,FLOOR=9.75,EAVE=22.1,WET=2.7,COURT=6.9,DECK=8.05
const MOAT=V.ring([[-50.5,-112.3],[51,-111.5],[51,32.5],[-50.5,32.5]])
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-190,-112],[-178,-212],[-95,-212],[-95,-222],[-60,-222],[20,-226],[20,-248],[100,-248],[104,-222],[138,-226],[146,-196],[136,-116],[60,-108],[60,60],[-60,60],[-70,-94]]]
const story=(name,text)=>({item:{name,text}}),G={cross:[.62],panes:4,rim:0,post:.1,sill:false,ink:WHITE,deep:.3},RED={...G,ink:'#8d5a50'}
const range=(n,a,e)=>Array.from({length:n},(_,i)=>a+i*e),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),SIDES=[-1,1]
/** A box u0..u1, v0..v1 on the side s, its corners always in the same order. */
const box=(s,a,v0,b,v1)=>s>0?V.box(a,v0,b,v1):V.box(-b,v0,-a,v1)

function more(k,ground,p,data){
  // Gravel where the aerial picture showed shadows and tents; lawns stay.
  const lawn=(x,z)=>{const [u,v]=UV(x,z),a=Math.abs(u);return v<-129&&v>-224&&a>4.4&&a<40.5&&(v<-173||v>-169.5)};pave(data,V.ring([[-51,-226],[51,-226],[51,-112],[-51,-112]]),lawn)
  pave(data,V.ring([[-100,33],[100,33],[100,58],[-100,58]]));for(const s of SIDES)pave(data,box(s,51,-112,56,33))
  k.using({ink:STONE,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#454b50'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:DARK}),t=tools(k,m,o),plain=o.hip
    // The ridge of hip() must end between corners 3 and 0, and 1 and 2: turn the corners until it does.
    o.hip=(c,r,s,...more)=>{const far=i=>{const q=j=>c[(i+j)%4],d=(p,a,b)=>Math.hypot(p[0]-(a[0]+b[0])/2,p[1]-(a[1]+b[1])/2);return d(r,q(3),q(0))+d(s,q(1),q(2))},i=[0,1,2,3].sort((a,b)=>far(a)-far(b))[0];plain([0,1,2,3].map(j=>c[(i+j)%4]),r,s,...more)}
    for(const part of [moat,court,house,dome,north,bridges])part(k,m,o,t,ground,p)
    k.using({loose:true},()=>{for(const part of [yards,grille,embroidery,flanks,east])part(k,m,o,t,ground,p)})
  })
}
const UV=(x,z)=>{const a=x-1.19,b=z-10.83,r=83.45*Math.PI/180,ux=Math.sin(r),uz=-Math.cos(r);return [a*ux+b*uz,-a*uz+b*ux]}
/** A place on the aerial picture of 1500 pixels, 3 to the metre. */
const Q=(px,py)=>[px/3-250,py/3-250]

function tools(k,m,o){
  const {loose,block}=m,{spot,cross,lines,strips}=o
  const body=q=>({q,f:[face(q[3],q[2]),face(q[2],q[1]),face(q[1],q[0]),face(q[0],q[3])]})
  /** A house over a box: faces south, east, north, west. */
  const wall=(b,y0,y1,open=[],ink=STONE,kind=PLAIN,top)=>k.using({ink,kind},()=>k.solid(b.q,y0,y1,{openings:open.filter(x=>x.length),top}))
  const win=(f,u,y,w,h,s='g')=>s==='a'?m.lights(f,u,y,{n:1,w,h,over:false,kind:'round',deep:.35,sill:false,bars:[4,5,WHITE]}):s==='ar'?m.lights(f,u,y,{n:1,w,h,over:false,kind:'round',deep:.3,sill:false,bars:[4,5,'#8d5a50']}):s==='o'?[[f.at(u),y,'round',w,h,1.6,'dark']]:s==='d'?[[f.at(u),y,'rect',w,h,.35,'door']]:s==='D'?[[f.at(u),y,'round',w,h,.3,'door']]:s==='s'?[[f.at(u),y,'rect',w,h,.35,'dark']]:cross(f,u,y,w,h,{...s==='r'?RED:G,...h<2.4?{cross:[.6],panes:3}:{}})
  const row=(f,us,y,w,h,s)=>us.flatMap(u=>win(f,u,y,w,h,s))
  const cornice=(f,y,h=.6,out=.55,own)=>lines(f,[[y-h*1.6,h*.3,out*.2],[y-h*.9,h*.4,out*.4],[y-h*.45,h*.45,out*.75],[y-.02,.16,out]],{from:-out*.6,to:f.long+out*.6,...own})
  const courses=(f,y0,y1,e=.76,ink='#cbb58d')=>loose(ink,PLAIN,()=>{for(let y=y0;y<y1;y+=e)k.quad(spot(f,0,.02,y),spot(f,f.long,.02,y),spot(f,f.long,.02,y+.07),spot(f,0,.02,y+.07))})
  const panels=(f,edges,y0,y1,e)=>loose(BRICKS,BRICK,()=>{for(let i=0;i<edges.length-1;i++){const a=edges[i]+e,b=edges[i+1]-e;if(b-a>.25)block(f,a,b,y0,y1,.035,-.02)}})
  const chim=(u,v,y0,y1,l,w,{ink='#d9ccb0',kind=ASHLAR,pots=0}={})=>{const q=e=>V.box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>k.solid(q(0),y0,y1-.3));loose(kind===BRICK?'#a98a78':ink,PLAIN,()=>{k.solid(q(.1),y1-.75,y1-.55);k.solid(q(.2),y1-.3,y1)});loose('#a87a66',PLAIN,()=>{for(let i=0;i<pots;i++){const [x,z]=P(u+(l>w?(i+.5)/pots*l-l/2:0),v+(l>w?0:(i+.5)/pots*w-w/2));k.cone(x,z,.18,.15,y1,y1+.4,6,{under:false})}})}
  /** An urn with flames, of stone or gilded. */
  const urn=(x,y,z,h,ink=OLD)=>loose(ink,PLAIN,()=>{k.box(frame(x,z,83),h*.24,h*.24,y,y+h*.1);k.cone(x,z,h*.05,h*.15,y+h*.1,y+h*.36,8,{under:false});k.cone(x,z,h*.15,h*.17,y+h*.36,y+h*.56,8,{under:false});k.cone(x,z,h*.17,h*.07,y+h*.56,y+h*.68,8,{under:false});k.cone(x,z,h*.09,h*.07,y+h*.68,y+h*.8,7);k.cone(x,z,h*.08,.01,y+h*.8,y+h,7)})
  const gilt=(u,v,y,h=1.8)=>{const [x,z]=P(u,v);loose(DARK,PLAIN,()=>k.cone(x,z,.16,.08,y-.1,y+h*.25,7));loose(GOLD,PLAIN,()=>{k.cone(x,z,.1,.2,y+h*.2,y+h*.45,7);k.cone(x,z,.2,.24,y+h*.45,y+h*.65,7);k.cone(x,z,.24,.08,y+h*.65,y+h*.8,7);k.cone(x,z,.13,.02,y+h*.8,y+h,7)})}
  /** A round window of lead that stands on the roof, before the face f. */
  const eye=(f,u,y,r=.62,out=-.35,ink=DARK)=>{const n=9,e=j=>{const a=Math.PI*(1.12-j/n*1.24);return [u+Math.cos(a)*(r+.32),y+Math.sin(a)*(r+.32)]};loose(ink,PLAIN,()=>{for(let i=0;i<n;i++){const [a,b]=e(i),[c,d]=e(i+1);k.quad(spot(f,a,out,b),spot(f,c,out,d),spot(f,c,out-2.6,d),spot(f,a,out-2.6,b));k.beam(spot(f,a,out+.02,b),spot(f,c,out+.02,d),.34,.3)}k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i/14*6.2832)*(r+.3),out-.04,y+Math.sin(i/14*6.2832)*(r+.3))));for(const s of [-1,1])k.beam(spot(f,u+s*(r+.1),out,y-r*.75),spot(f,u+s*(r+.75),out,y-r-.12),.3,.3)})
    loose('#5c6770',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i/14*6.2832)*r,out+.03,y+Math.sin(i/14*6.2832)*r))));loose(WHITE,PLAIN,()=>{k.beam(spot(f,u-r,out+.05,y),spot(f,u+r,out+.05,y),.05,.06);k.beam(spot(f,u,out+.05,y-r),spot(f,u,out+.05,y+r),.05,.06)})}
  /** A bust on a bracket. */
  const bust=(f,u,y,ink='#eeebe2')=>{const [x,z]=f.at(u,.3);loose('#d3c4a0',PLAIN,()=>{k.cone(x,z,.06,.3,y-1,y,7)});loose(ink,PLAIN,()=>{k.cone(x,z,.14,.34,y,y+.42,8);k.cone(x,z,.34,.1,y+.42,y+.58,8);k.cone(x,z,.1,.17,y+.58,y+.72,7);k.cone(x,z,.17,.09,y+.72,y+.98,7)})}
  /** Rail along points [x, y, z]; piers between bundles of round balusters. */
  const rail=(pts,{ink=OLD,every=2.7,h=1,out=0}={})=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(Math.abs(a[1]-b[1])<.02){const f=face([a[0],a[2]],[b[0],b[2]]);if(f.long>.8)m.balustrade(f,0,f.long,a[1],{h,every:f.long<4?99:every,step:.44,ink,pier:.6,out})}else loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.5)),q=d=>[[a[0],a[1]+d,a[2]],[b[0],b[1]+d,b[2]]];k.beam(...q(h-.08),.36,.2);k.beam(...q(.06),.34,.14);for(let j=0;j<n;j++){const c=mix(a,b,(j+.5)/n);k.cone(c[0],c[2],.1,.05,c[1]+.1,c[1]+h-.12,5,{under:false,over:false})}for(const c of [a,b])k.box(frame(c[0],c[2],83),.5,.5,c[1]-.1,c[1]+h+.05)})}}
  /** A closed ribbon over the ground: box, brick edges, paths. */
  const band=(pts,w,h,ink,ground,kind=LEAVES)=>loose(ink,kind,()=>{const n=pts.length,e=pts.map((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],y=ground(...q)+h;return [[q[0]+d[0],y,q[1]+d[1]],[q[0]-d[0],y,q[1]-d[1]]]});for(let i=0;i<n-1;i++){const [a,b]=e[i],[c,d]=e[i+1],lo=v=>[v[0],v[1]-h-.12,v[2]];o.up(a,b,d,c);k.quad(lo(a),lo(c),c,a);k.quad(lo(d),lo(b),b,d)}})
  return {body,wall,win,row,cornice,courses,panels,chim,urn,gilt,eye,bust,rail,band}
}

/** The moat, the walls of the island and the quays around. */
function moat(k,m,o,t,ground){
  const {loose}=m
  k.using(story(['Moat','Wassergraben'],['The house and its court stand on an island of stone. The water mirrors the fronts on all sides.','Haus und Hof stehen auf einer Insel aus Stein. Auf allen Seiten spiegeln sich die Fronten im Wasser.']),()=>{
    k.using({ink:'#52696a',kind:WATER,loose:true},()=>k.lid(grow(MOAT,.6),WET))
    // Quays: north 7.1, west and east falling from 5.2 to 4.5, south 4.45.
    const wall=(u0,v0,u1,v1,y)=>k.using({ink:'#b3a88f',kind:ASHLAR,loose:true},()=>k.solid(V.box(u0,v0,u1,v1),0,y,{top:[GRAVEL,EARTH]}))
    wall(-51.2,-116,-9.2,-112,7.12);wall(9.2,-116,51.7,-111.6,7.12);wall(-51.5,32.5,-9.5,36,4.5);wall(9.5,32.5,52,36,4.5)
    for(const s of SIDES)for(let i=0;i<8;i++){const a=-111.8+i*18.1,y=5.25-.1*i,[u,w]=s<0?[-54,-50.5]:[51,54.5];wall(u,a,w,a+18.1,y);const q=v=>{const [x,z]=P(s<0?-50.8:51.3,v);return [x,y,z]};t.rail(s<0?[q(a+18.1),q(a)]:[q(a),q(a+18.1)])}
    const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};t.rail([q(-50.5,-112.5,7.12),q(-9.4,-112.5,7.12)]);t.rail([q(9.4,-112,7.12),q(51,-112,7.12)]);t.rail([q(-9.6,32.9,4.5),q(-50.5,32.9,4.5)]);t.rail([q(51,32.9,4.5),q(9.6,32.9,4.5)])
    // The island: walls that lean a little, with a round moulding half way up.
    const half=[[33.8,10.3],[33.8,-76],[35.6,-76],[35.6,-93.2],[18.4,-93.2],[18.4,-91],[10.6,-91],[9.6,-93.8],[7.2,-96.2],[4,-97.8]],island=[...half.map(([u,v])=>[u,v]),...[...half].reverse().map(([u,v])=>[-u,v]),[-17,10.3],[-17,17],[17,17],[17,10.3]]
    const ring=V.ring(island),top=[GRAVEL,EARTH];k.using({ink:OLD,kind:ASHLAR},()=>{k.solid(ring,0,WET+2.7,{out:.5,under:false});k.solid(ring,WET+2.7,COURT,{top})
      for(const s of SIDES){k.solid(box(s,19.2,-91.1,33.8,-34.4),COURT-.2,DECK,{top});k.solid(box(s,18.4,-93.2,35.6,-76),COURT-.2,DECK+.02,{top});for(const [u,v] of [[16.6,16.8]])k.solid(box(s,u-2.1,v-1.9,u+2.1,v+2.1),0,8.4,{out:.4});k.solid(box(s,31,-10,36,-19.8+10.4),0,8)}
      k.solid(V.ring([[-33.8,-35.4],[33.8,-35.4],[33.8,10.3],[17,10.3],[17,17],[-17,17],[-17,10.3],[-33.8,10.3]]),COURT-.2,G0,{top:['#c9bfa8',PAVING]})})
    loose('#b8ad95',PLAIN,()=>{for(const f of facesOf([...ring]))for(const [y,e] of [[WET+2.55,.22]]){const g=f.long>1&&f;if(g)k.beam([g.at(0,e)[0],y,g.at(0,e)[1]],[g.at(g.long,e)[0],y,g.at(g.long,e)[1]],.42,.34)}})
    const at=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
    for(const s of SIDES){const line=list=>t.rail((s>0?list:[...list].reverse()).map(([u,v,y])=>at(s*u,v,y)));line([[33.5,-76.3,DECK],[33.5,-31.6,DECK]]);line([[18.7,-92.9,DECK],[35.3,-92.9,DECK],[35.3,-76.2,DECK]]);line([[3.9,-97.3,COURT],[7,-95.8,COURT],[9.3,-93.5,COURT],[10.4,-90.7,COURT],[18.4,-90.7,COURT]]);line([[33.5,2.2,G0],[33.5,10,G0],[17.3,10,G0],[16.7,14.6,G0]]);line([[14.6,16.7,G0],[2.2,16.7,G0]])
      // Lion-like sphinx groups on the corner piers.
      const [x,z]=P(s*16.6,16.8);loose('#aca289',PLAIN,()=>{k.box(frame(x,z,83.45),2.6,1.3,8.4,8.7);k.beam([P(s*17.5,16.8)[0],9,P(s*17.5,16.8)[1]],[P(s*15.8,16.8)[0],9.4,P(s*15.8,16.8)[1]],.8,.6);k.cone(...P(s*15.9,16.8),.36,.2,9.3,10.1,8);k.cone(...P(s*15.9,16.8),.22,.17,10.1,10.5,8)})}
  })
}

/** The sunken court with raised lawns and two basins. */
function court(k,m,o,t){
  const {loose}=m
  k.using(story(['Court of Honour','Ehrenhof'],['The court lies a little lower than the terraces with their basins at both sides. Two wide flights of steps lead up to the door.','Der Hof liegt etwas tiefer als die Terrassen mit ihren Becken an beiden Seiten. Zwei breite Treppenläufe führen zur Tür hinauf.']),()=>{
    k.using({ink:'#bfb8a8',kind:PAVING,loose:true},()=>{k.lid(V.box(-4.8,-98,4.8,-50),COURT+.04);k.lid(V.ring([[-9.6,-50],[-12.6,-46],[-13,-38.4],[13,-38.4],[12.6,-46],[9.6,-50]]),COURT+.05)})
    for(const s of SIDES){k.using({ink:'#5d7040',kind:EARTH,loose:true},()=>{k.lid(box(s,21.6,-75.6,31,-38),DECK+.05);k.lid(box(s,20.6,-90.6,33,-78.2),DECK+.05)})
      const [x,z]=P(s*26.8,-84.4),r=round(x,z,5.2,32);k.using({ink:'#ddd6c6',kind:ASHLAR,loose:true},()=>k.band(r,0,k.lengthOf(r),0,.55,DECK-.3,DECK+.5));k.using({ink:'#627a5c',kind:WATER,loose:true},()=>k.lid(round(x,z,4.7,32),DECK+.3))
      // Steps between court and terrace beside the gate.
      k.using({ink:OLD,kind:ASHLAR},()=>{for(let i=0;i<5;i++)k.solid(box(s,18.4-1.6+i*.32,-90.8,19.4,-88),COURT-.1,COURT+.23*(i+1))})}
    // Lower flight 6.9 to 8.3, upper flight to the floor of the house.
    k.using({ink:'#cfc5b0',kind:ASHLAR},()=>{for(let i=0;i<8;i++)k.solid(V.box(-8.6-1.9*(1-i/8),-38.5+i*.4,8.6+1.9*(1-i/8),-35.2),COURT-.3,COURT+(i+1)*.175);for(let i=0;i<8;i++)k.solid(V.ring([[-13+i*.12,-28+i*.42],[13-i*.12,-28+i*.42],[12.4,-24.2],[11.4,-20],[-11.4,-20],[-12.4,-24.2]]),G0-.2,G0+(i+1)*(FLOOR-G0)/8)})
    void loose
  })
}

/** Windows and ornament of the two main storeys on a face. us: windows, busts: places of busts, pilasters at `cols`. */
function dress(k,m,o,t,f,us,{busts=[],cols=[],w=1.75,cellar=true,relief=true,first=true}={}){
  const {loose,block}=m,open=[...t.row(f,us,FLOOR+.2,w,3.9),...first?t.row(f,us,16.75,w*.92,2.55):[],...cellar?t.row(f,us,G0+.25,1.15,.75,'s'):[]]
  t.courses(f,G0+.3,EAVE-2.9);o.lines(f,[[FLOOR-.2,.3,.22],[14.95,.24,.12],[16.1,.36,.24]])
  if(relief)loose('#d9c6a0',PLAIN,()=>{for(const u of us){block(f,u-.62,u+.62,14.05,14.8,.12);block(f,u-.3,u+.3,14.15,14.95,.2);block(f,u-w/2-.25,u+w/2+.25,13.82,13.98,.1)}})
  loose('#c9b78f',PLAIN,()=>{for(const u of us)for(const s of [-1,1])block(f,u+s*(w/2+.12)-.06,u+s*(w/2+.12)+.06,FLOOR+.2,13.8,.05)})
  for(const u of busts){t.bust(f,u,12.6);t.bust(f,u,18)}
  if(cols.length)o.strips(f,cols,FLOOR+.1,19.75,{w:1,out:.22,ink:'#e6d6b2'})
  return open
}

function house(k,m,o,t){
  const {loose,block}=m
  for(const s of SIDES){
    k.using(story(['Garden pavilion','Gartenpavillon'],['Flat pilasters run through two storeys, urns stand before the steep slate roof.','Flache Pilaster laufen durch zwei Geschosse, vor dem steilen Schieferdach stehen Vasen.']),()=>{
      const b=t.body(box(s,19.6,-9.5,35.5,1.7)),us=[3.05,7.95,12.85],[S,E,N,W]=b.f,out=s>0?E:W,side=[2.6,8.6],mir=u=>s>0?u:S.long-u,open=[...dress(k,m,o,t,S,us,{cols:[.6,5.5,10.4,15.3]}),...dress(k,m,o,t,out,side,{busts:[5.6],cols:[.6,10.6]}),...dress(k,m,o,t,N,[mir(13.2)],{})]
      void N;t.wall(b,3,EAVE,open);for(const f of [S,out,N,s>0?W:E])t.cornice(f,EAVE,.75,.8);o.lines(S,[[20,.5,.14]]);k.using({ink:OLD,kind:ASHLAR},()=>k.solid(grow(b.q,.25),0,G0+.1,{out:.5}))
      o.hip(b.q,P(s*20.4,-3.9),P(s*30.3,-3.9),EAVE+.15,31.4,{over:.55,ridge:DARK});t.gilt(s*20.6,-3.9,31.5);t.gilt(s*30.2,-3.9,31.5)
      for(const u of us)t.eye(S,u,23.35);for(const u of side)t.eye(out,u,23.35);for(const u of [.6,5.5,10.4,15.3]){const [x,z]=S.at(u,-.2);t.urn(x,EAVE+.1,z,2.9,'#d9ccad')}
      t.chim(s*18.9,-3.4,22,32.6,1.1,3);t.chim(s*27.8,-3.6,28,33.2,.9,2.4)
      // The bridge of the platform that carries the pavilion over the moat.
    })
    k.using(story(['Court pavilion','Hofpavillon'],['The rooms towards the court. A flat gable crowns the front of each pavilion.','Die Räume zum Hof. Ein flacher Giebel krönt die Front jedes Pavillons.']),()=>{
      const b=t.body(box(s,21.7,-31,35.5,-20)),[S,E,N,W]=b.f,out=s>0?E:W,inn=s>0?W:E,L=N.long,open=[...dress(k,m,o,t,N,[4.4,L-4.4],{cols:[.6,L/2,L-.6]}),...dress(k,m,o,t,out,[2.6,8.4],{busts:[5.5],cols:[.6,10.4]}),...dress(k,m,o,t,inn,s>0?[1.9]:[inn.long-1.9],{w:1.5}),...dress(k,m,o,t,S,[s>0?S.long-2.2:2.2],{w:1.5})]
      t.wall(b,3,EAVE,open);for(const f of b.f)t.cornice(f,EAVE,.75,.8);o.lines(N,[[20,.5,.14]]);k.using({ink:OLD,kind:ASHLAR},()=>k.solid(grow(b.q,.25),0,G0+.1,{out:.5}))
      o.hip(b.q,P(s*24.6,-25.2),P(s*30.2,-25.2),EAVE+.15,31.4,{over:.55,ridge:DARK});t.gilt(s*24.8,-25.2,31.5);t.gilt(s*30,-25.2,31.5);t.chim(s*29.2,-25.2,28,33,.9,2.4)
      gable(k,m,o,N,.6,L-.6,EAVE+.1,2.5);t.eye(inn,s>0?inn.long-4.2:4.2,23.3);for(const u of [3,8])t.eye(out,u,23.3)
    })
    k.using(story(['Main block','Hauptbau'],['Between the pavilions the state rooms open to the garden, on both sides of the round salon.','Zwischen den Pavillons öffnen sich die Prunkräume zum Garten, zu beiden Seiten des runden Salons.']),()=>{
      // Inner block towards the court, with the flank over the moat between both pavilions.
      const b=t.body(box(s,12.2,-24.3,31,-8)),[,E,N,W]=b.f,out=s>0?E:W,inn=s>0?W:E,nu=s>0?[N.long-7.4,N.long-2.7]:[2.7,7.4],ou=s>0?[7.2,11.2]:[out.long-7.2,out.long-11.2],open=[...dress(k,m,o,t,N,nu,{busts:[(nu[0]+nu[1])/2]}),...dress(k,m,o,t,out,ou,{}),...t.row(inn,s>0?[2,4.6]:[inn.long-2,inn.long-4.6],16.75,1.5,2.55)]
      t.wall(b,3,EAVE,open);o.lines(inn,[[16.1,.36,.24]]);for(const f of [N,inn,out]){t.cornice(f,EAVE-1.35,.6,.6);o.lines(f,[[EAVE-.2,.35,.3]])}k.using({ink:OLD,kind:ASHLAR},()=>k.solid(grow(b.q,.25),0,G0+.1,{out:.5}))
      loose('#d3c29b',PLAIN,()=>{for(const u of nu)block(N,u-1.6,u+1.6,21.1,21.8,.08)})
      m.hood(b.q,[[-.3,EAVE+.1],[4.4,29.2],[4.7,29.35],[8.1,31.9]],{ink:SLATES,kind:SLATE,seams:0});for(const u of nu)t.eye(N,u,23.3);t.eye(inn,s>0?3:inn.long-3,23.3);for(const u of ou)t.eye(out,u,23.3);for(const v of [-17.6,-14.8])t.gilt(s*21.6,v,31.9)
      t.chim(s*19,-15,29,33.2,.9,2);t.chim(s*24.8,-11.8,28.5,33,2.4,.9);t.chim(s*15.8,-10,28,32.4,1,1.8)
      // The long range behind, garden front with two windows, and its roof.
      const c=t.body(box(s,5,-17.3,19.7,.8)),[S,,n]=c.f,su=s>0?[7.4,12.2]:[S.long-7.4,S.long-12.2],mu=s>0?[n.long-2.6,n.long-6]:[2.6,6],op=[...dress(k,m,o,t,S,su,{busts:[(su[0]+su[1])/2]}),...t.row(n,mu,16.75,1.55,2.55)];t.bust(n,(mu[0]+mu[1])/2,18);t.courses(n,16.5,20)
      t.wall(c,3,EAVE,op);for(const f of [S,n]){t.cornice(f,EAVE-1.35,.6,.6);o.lines(f,[[EAVE-.2,.35,.3]])}
      const q=(u,v,y)=>{const [x,z]=P(s*u,v);return [x,y,z]};k.using({ink:SLATES,kind:SLATE},()=>{for(const [a,b,y0,y1] of [[1.2,-.8,EAVE+.1,25.2],[-.8,-8.7,25.2,29.8],[-17.7,-12.8,EAVE+.1,28],[-12.8,-8.7,28,29.8]])o.up(q(4,a,y0),q(19.8,a,y0),q(19.8,b,y1),q(4,b,y1))});loose(DARK,PLAIN,()=>{k.beam(q(4,-8.7,29.8),q(20,-8.7,29.8),.3,.2);k.beam(q(5,-12.8,28.03),q(18,-12.8,28.03),.26,.16)})
      for(const u of su)t.eye(S,u,23.3);for(const u of mu)t.eye(n,u,23.3);for(const u of [8,11.8])loose(DARK,PLAIN,()=>k.cone(...P(s*u,-10.8),.4,.1,28.7,29.5,8))
    })
  }
}
/** A low gable with mouldings before a face, from a to b. */
function gable(k,m,o,f,a,b,y,h,{out=.5,ink='#ddcba5',eye=true}={}){
  const c=(a+b)/2,p=(u,v,d=out)=>o.spot(f,u,d,v);m.loose(ink,PLAIN,()=>{k.polygon([p(a,y,.12),p(b,y,.12),p(c,y+h,.12)]);m.block(f,a-.5,b+.5,y-.02,y+.22,out+.25);for(const [u,v] of [[a-.5,1],[b+.5,-1]]){void v;k.beam(p(u,y+.3,.2),p(c,y+h+.2,.2),out*1.8,.36)}if(eye)m.arch(f,c,y+h*.42,y+h*.42,.42,.16,.2,14,0,360)
    k.quad(p(a-.4,y+.35,.2),p(c,y+h+.3,.2),p(c,y+h+.3,-2.6),p(a-.4,y+.35,-2.6));k.quad(p(c,y+h+.3,.2),p(b+.4,y+.35,.2),p(b+.4,y+.35,-2.6),p(c,y+h+.3,-2.6))})
  if(eye)m.loose('#5c6770',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>p(c+Math.cos(i/14*6.2832)*.42,y+h*.42+Math.sin(i/14*6.2832)*.42,.15))))
}

/** The oval salon with its dome and lantern. */
function dome(k,m,o,t){
  const {loose,block}=m,C=-1.2,A=10.3,B=7.5,el=(a,b,n=48)=>Array.from({length:n},(_,i)=>P(Math.sin(i/n*6.2832)*a,C-Math.cos(i/n*6.2832)*b))
  k.using(story(['Grand Salon','Großer Salon'],['The oval room pushes out into the garden and carries the great dome. Three open arches lead into it, with statues above them.','Der ovale Saal schiebt sich in den Garten vor und trägt die große Kuppel. Drei offene Bögen führen hinein, darüber stehen Statuen.']),()=>{
    // Its curved wall in five faces to each side.
    const angles=[180,155,133,112,92,60,0,-60,-92,-112,-133,-155],ring=angles.map(a=>{const r=a*Math.PI/180;return P(Math.sin(r)*A,C-Math.cos(r)*B)}).reverse(),open=[]
    for(const f of facesOf(ring)){const [u,v]=UV(...f.at(f.long/2));if(v<1||Math.abs(u)<5.6)continue;if(f.long>2.4)open.push(...dress(k,m,o,t,f,[f.long/2],{w:1.6}));t.cornice(f,EAVE-1.35,.6,.6,{from:0,to:f.long});o.lines(f,[[EAVE-.2,.4,.3],[EAVE+.7,.3,.3]])}
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(ring,3,EAVE+1,{openings:open}))
    // The front of three arches, columns before it, statues and a gable.
    const b=t.body(V.box(-5.9,0,5.9,6.7)),f=b.f[0],c=5.9,us=[c-3.3,c,c+3.3],op=[...us.flatMap(u=>[[f.at(u),FLOOR,'round',2.1,5,2.2,'dark']]),...t.row(f,us,16.9,1.7,2.6)];for(const g of [b.f[1],b.f[3]])op.push(...t.row(g,g===b.f[1]?[1.6]:[g.long-1.6],FLOOR+.1,1.3,4.2,'a'));k.using({ink:STONE,kind:PLAIN},()=>k.solid(b.q,3,23.4,{openings:op}))
    loose(WHITE,PLAIN,()=>{for(const u of us){for(const e of [-.98,0,.98])block(f,u+e-.05,u+e+.05,FLOOR,13,-1.2,-1.35);for(const y of [FLOOR+.9,FLOOR+2.4,13])block(f,u-1,u+1,y-.05,y+.05,-1.2,-1.35);m.arch(f,u,FLOOR,13.7,1.05,.24,.14,12)}})
    for(const u of [c-4.95,c-1.65,c+1.65,c+4.95]){m.pillar(f,u,1.05,.42,FLOOR-.4,15.2,{step:.72,ink:'#dccdaa'});loose('#dccdaa',PLAIN,()=>block(f,u-.62,u+.62,FLOOR-1.4,FLOOR-.35,1.65));const [x,z]=f.at(u,1);m.figure(x,16.6,z,2.7,{ink:'#eeebe2',turn:173.45,n:8});o.strips(f,[u],16.7,22.4,{w:.7,out:.2,ink:'#e6d6b2'})}
    k.using({ink:TRIM,kind:PLAIN},()=>k.solid([f.at(-.2),f.at(12),f.at(12,1.7),f.at(-.2,1.7)],15.2,16.35));o.lines(f,[[15.95,.4,.6]],{from:-.5,to:12.3});loose(TRIM,PLAIN,()=>block(f,-.6,12.4,16.2,16.45,2.1));loose('#d9c6a0',PLAIN,()=>{for(let u=.4;u<12;u+=.75)block(f,u-.14,u+.14,15.45,15.9,1.78,1.6);for(const u of us){block(f,u-.75,u+.75,20.1,21.3,.1);m.arch(f,u,20,20.4,.95,.14,.12,10)}})
    for(const g of [f,b.f[1],b.f[3]]){t.cornice(g,23.4,.7,.6)}gable(k,m,o,f,0,11.8,23.5,2.6,{eye:false,out:.5});loose('#d2c09a',PLAIN,()=>{const [x,z]=f.at(c,.4);k.cone(x,z,.4,.3,23.9,25.2,8);k.cone(x,z,.2,.16,25.2,25.6,8);for(const s of [-1,1])k.beam(o.spot(f,c+s*.4,.35,24.4),o.spot(f,c+s*3.2,.3,24),.35,.45)})
    k.using({ink:DARK,kind:SLATE},()=>{const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};o.up(q(-6.2,6.7,23.7),q(0,6.7,26.2),q(0,0,26.2),q(-6.2,0,23.7));o.up(q(6.2,6.7,23.7),q(0,6.7,26.2),q(0,0,26.2),q(6.2,0,23.7))})
    // Steps of the garden door.
    k.using({ink:'#cfc5b0',kind:ASHLAR},()=>{for(let i=0;i<8;i++){const r=(7-i)*.36;k.solid(V.ring([[-6.6-r*.7,6],[-6.6-r*.7,8.6+r*.4],[-4.6-r*.3,8.9+r],[4.6+r*.3,8.9+r],[6.6+r*.7,8.6+r*.4],[6.6+r*.7,6]]),G0-.1,G0+(i+1)*(FLOOR-.35-G0)/8)}})
  })
  k.using(story(['Dome','Kuppel'],['An oval dome covered with slate. A bell hangs in the open lantern on top.','Eine ovale Kuppel unter Schiefer. In der offenen Laterne darauf hängt eine Glocke.']),()=>{
    const n=48,rows=Array.from({length:13},(_,i)=>{const a=i/12*Math.PI/2,c=Math.cos(a);return el(2.9+(A+.35-2.9)*c,2.9+(B+.25-2.9)*c,n).map(([x,z])=>[x,EAVE+1.1+9.6*Math.sin(a),z])});k.using({ink:DARK,kind:SLATE},()=>{for(let i=0;i<12;i++)for(let j=0;j<n;j++){const q=(j+1)%n;k.quad(rows[i][q],rows[i][j],rows[i+1][j],rows[i+1][q])}})
    loose(DARK,PLAIN,()=>{for(let j=0;j<n;j++)k.beam(rows[0][j],rows[0][(j+1)%n],.5,.3)})
    const [x,z]=P(0,C),D='#454b53';k.using({ink:D,kind:PLAIN},()=>{k.cone(x,z,3.1,3,32.4,33,32);k.cone(x,z,2.9,2.9,33.9,34.05,32);for(let i=0;i<36;i++){const a=i/36*6.2832;k.cone(x+Math.sin(a)*2.85,z+Math.cos(a)*2.85,.07,.07,33,33.95,5,{under:false,over:false})}
      k.cone(x,z,1.95,1.95,33,34.2,24);for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,c=x+Math.sin(a)*1.72,d=z+Math.cos(a)*1.72;k.box(frame(c,d,-a*57.2958),.55,.42,34.2,37.7);const e=(i+1.5)/8*6.2832,f=face([x+Math.sin(a)*1.95,z+Math.cos(a)*1.95],[x+Math.sin(e)*1.95,z+Math.cos(e)*1.95]);m.arch(f,f.long/2,36.6,36.6,.5,.2,.02,8)}
      k.cone(x,z,2,2,37.3,37.8,24);k.cone(x,z,2.05,2.5,37.8,38.2,24);k.cone(x,z,2.5,2.45,38.2,38.45,24);for(let i=0;i<6;i++){const a=i/6*Math.PI/2,b=(i+1)/6*Math.PI/2;k.cone(x,z,2.15*Math.cos(a)+.08,2.15*Math.cos(b)+.08,38.45+1.9*Math.sin(a),38.45+1.9*Math.sin(b),24,{under:false})}k.cone(x,z,.4,.2,40.3,40.7,10);k.cone(x,z,.25,.1,34.9,35.6,8);k.beam([x-1.5,36.2,z],[x+1.5,36.2,z],.1)})
    loose(GOLD,PLAIN,()=>{k.cone(x,z,.28,.5,40.6,41,12);k.cone(x,z,.5,.42,41,41.6,12);k.cone(x,z,.42,.06,41.6,42.3,12)});loose('#5c6570',IRON,()=>{k.cone(x,z,.05,.02,42.2,45,5);for(const a of [0,1.57]){const c=Math.cos(a)*.7,d=Math.sin(a)*.7;k.beam([x-c,43.6,z-d],[x+c,43.6,z+d],.05)}})
  })
}

/** The middle of the court front with its columns and clock, and the curved walls beside it. */
function north(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Entrance','Eingang'],['Two reclining figures lean on the gable above the door, a clock sits on the balustrade. In the curved walls the court seems to draw the visitor in.','Zwei ruhende Figuren lehnen auf dem Giebel über der Tür, auf der Balustrade sitzt eine Uhr. Mit den geschwungenen Mauern scheint der Hof den Besucher hineinzuziehen.']),()=>{
    const b=t.body(V.box(-5.5,-21.7,5.5,-6)),f=b.f[2],c=5.5,us=[c-3.3,c,c+3.3],open=[...us.flatMap(u=>t.win(f,u,FLOOR,2,5,'a')),...t.row(f,[c-3,c+3],17.9,1.5,2.6,'a')];k.using({ink:STONE,kind:PLAIN},()=>k.solid(b.q,3,24.4,{openings:open}))
    loose('#c9c3b4',PLAIN,()=>{for(const u of us){block(f,u-1,u+1,FLOOR,FLOOR+1.2,-.2,-.3);for(const e of [-.96,0,.96])block(f,u+e-.06,u+e+.06,FLOOR,13.7,-.18,-.3);block(f,u-1,u+1,13.6,13.8,-.18,-.3)}})
    for(const g of [f,b.f[1],b.f[3]]){t.cornice(g,22.9,.7,.55);t.courses(g,16.6,21.6);o.lines(g,[[24.3,.2,.2]])}m.balustrade(f,.1,3.3,24.45,{h:1.3,every:99,step:.4,pier:.9,ink:TRIM});m.balustrade(f,7.7,10.9,24.45,{h:1.3,every:99,step:.4,pier:.9,ink:TRIM})
    // Clock in a round gable.
    loose(TRIM,PLAIN,()=>{block(f,3.6,7.4,24.4,26.2,.2,-.7);k.polygon(Array.from({length:13},(_,i)=>o.spot(f,c+Math.cos(i/12*Math.PI)*1.75,.2,26.2+Math.sin(i/12*Math.PI)*1.4)));k.polygon(Array.from({length:13},(_,i)=>o.spot(f,c+Math.cos(i/12*Math.PI)*1.75,-.7,26.2+Math.sin(i/12*Math.PI)*1.4)).reverse());for(let i=0;i<12;i++){const e=j=>o.spot(f,c+Math.cos(j/12*Math.PI)*1.85,-.25,26.2+Math.sin(j/12*Math.PI)*1.5);k.beam(e(i),e(i+1),1.2,.26)}m.arch(f,c,26,26,1.05,.2,.32,18,0,360)})
    loose('#33383b',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>o.spot(f,c+Math.cos(i/20*6.2832)*1.03,.24,26+Math.sin(i/20*6.2832)*1.03))));loose(GOLD,PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832;k.beam(o.spot(f,c+Math.cos(a)*.78,.27,26+Math.sin(a)*.78),o.spot(f,c+Math.cos(a)*.95,.27,26+Math.sin(a)*.95),.08,.04);k.beam(o.spot(f,c,.27,26),o.spot(f,c+Math.cos(a)*.32,.27,26+Math.sin(a)*.32),.08,.04)}k.beam(o.spot(f,c,.3,26),o.spot(f,c+.7,.3,26.35),.07,.04);k.beam(o.spot(f,c,.3,26),o.spot(f,c-.4,.3,26.3),.09,.04)})
    // Columns and gable.
    for(const u of [c-4.95,c-1.65,c+1.65,c+4.95]){m.pillar(f,u,1.05,.42,FLOOR+.9,15.1,{step:.7,ink:'#dccdaa'});loose('#dccdaa',PLAIN,()=>block(f,u-.6,u+.6,FLOOR-.3,FLOOR+.95,1.62));for(const s of [0])void s}
    for(const u of [c-5.9,c+5.9])m.pillar(f,u,.2,.42,FLOOR+.5,15.1,{step:.7,ink:'#dccdaa'})
    k.using({ink:TRIM,kind:PLAIN},()=>k.solid([f.at(-.6,1.65),f.at(11.6,1.65),f.at(11.6),f.at(-.6)],15.1,16.3));loose(TRIM,PLAIN,()=>block(f,-1,12,16.15,16.45,2.1));loose('#d9c6a0',PLAIN,()=>{for(let u=0;u<11.2;u+=.8)block(f,u-.15,u+.15,15.4,15.95,1.75,1.6);for(const u of us){m.arch(f,u,FLOOR,13.75,1.02,.22,.12,12);block(f,u-.25,u+.25,14.5,15.1,.5)}})
    const g=face(f.at(-.6,1.3),f.at(11.6,1.3));gable(k,m,o,g,.4,11.8,16.45,2.7,{eye:false,out:.45});loose('#d2c09a',PLAIN,()=>{const [x,z]=g.at(6.1,.35);m.arch(g,6.1,17.55,17.55,.62,.22,.3,14,0,360);k.cone(x,z,.45,.45,17.2,17.9,9);for(const s of [-1,1])k.beam(o.spot(g,6.1+s*.8,.35,17.4),o.spot(g,6.1+s*3.6,.3,16.9),.35,.55)
      // Reclining figures and the shield between them.
      for(const s of [-1,1]){const q=(a,y,d=-.2)=>o.spot(g,6.1+s*a,d,y);k.beam(q(4.6,17.6),q(3,18.7),.7,.7);k.beam(q(3,18.6),q(2.3,19.9),.75,.8);k.beam(q(2.2,19.7),q(1.5,19.3),.3,.3);k.beam(q(2.6,19.6),q(3.6,19.2),.28,.28);k.cone(q(2.2,0)[0],q(2.2,0)[2],.28,.2,19.95,20.5,8)}block(g,5.3,6.9,18.9,20.3,.1,-.5);block(g,5.6,6.6,20.3,20.8,.1,-.5)})
    m.hood(V.box(-5.4,-20.8,5.4,-4),[[0,24.4],[2.7,29.9],[2.9,30],[5.3,31.6]],{ink:SLATES,kind:SLATE,seams:0});t.gilt(0,-15.4,31.6,2.4)
    for(const s of SIDES){
      const pts=[[12.2,-24],[11.3,-21.9],[9.3,-20.3],[7.1,-19.8],[5.4,-20.6]],r=V.ring([...pts.map(([u,v])=>[s*u,v]),[s*5.4,-17],[s*12.2,-17]]),fs=pts.slice(0,-1).map((q,i)=>{const a=P(s*q[0],q[1]),b=P(s*pts[i+1][0],pts[i+1][1]);return s>0?face(a,b):face(b,a)}),op=[]
      fs.forEach((f,i)=>{t.courses(f,G0+.3,15);o.lines(f,[[FLOOR-.2,.3,.2],[14.95,.24,.12]]);t.cornice(f,16.3,.5,.45,{from:0,to:f.long});if(i===1||i===2)op.push(...t.win(f,f.long/2,FLOOR+.2,1.55,3.9));loose('#d9c6a0',PLAIN,()=>{if(i===1||i===2)block(f,f.long/2-.6,f.long/2+.6,14.05,14.8,.12)})})
      {const [a,b]=s>0?[fs[1],fs[2]]:[fs[2],fs[1]];t.bust(face(a.at(0),b.at(b.long)),(a.long+b.long)/2-.1,12.6)};k.using({ink:STONE,kind:PLAIN},()=>k.solid(r,3,16.35,{openings:op,top:['#b9b2a2',CLOTH]}));t.rail((s>0?pts:[...pts].reverse()).map(([u,v])=>{const [x,z]=P(s*u,v+.25);return [x,16.4,z]}),{ink:TRIM,h:.9})
    }
  })
}

function bridges(k,m,o,t,ground){
  const {loose}=m,at=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},stone={ink:OLD,kind:ASHLAR},vaulted=(u,v0,v1,y,arches)=>{const f=face(P(-u,v0),P(-u,v1));k.using(stone,()=>k.solid(V.box(-u,v0,u,v1),0,y,{top:['#bfb8a8',PAVING],openings:arches.flatMap(([v,w,h])=>[[f.at(v),.5,'round',w,h,1.2,'dark'],[P(u,v0+v),.5,'round',w,h,1.2,'dark']])}))}
  k.using(story(['Bridge to the court','Brücke zum Hof'],['The only way in for coaches: an iron gate between two scrolls stands in the middle of the moat.','Der einzige Weg für Kutschen: Mitten im Graben steht ein eisernes Tor zwischen zwei Voluten.']),()=>{
    vaulted(2.5,-104.4,-97.6,COURT+.03,[[3.4,4.2,4.6]]);k.using(stone,()=>k.solid(V.ring([[-9.4,-115.8],[-9.4,-110.4],[-4.3,-104.2],[4.3,-104.2],[9.4,-110.4],[9.4,-115.8]]),0,COURT+.08,{top:['#c6bca6',PAVING]}))
    for(const s of SIDES)t.rail((s>0?[[2.4,-104.2],[4,-104.4],[9.1,-110.6],[9.2,-112]].reverse():[[2.4,-104.2],[4,-104.4],[9.1,-110.6],[9.2,-112]]).map(([u,v])=>at(s*u,v,COURT+.08)));for(const s of SIDES)t.rail(s>0?[at(2.3,-104.3,COURT+.05),at(2.3,-97.8,COURT+.05)]:[at(-2.3,-97.8,COURT+.05),at(-2.3,-104.3,COURT+.05)])
    loose('#33383b',IRON,()=>{const y=COURT;for(const s of SIDES){k.box(frame(...P(s*2.2,-101),83),.24,.24,y,y+5.2);for(let i=0;i<9;i++)k.beam(at(s*2.2,-101+i*.22,y+.2),at(s*2.2,-101+i*.22,y+4),.04);let last;for(let i=0;i<=16;i++){const a=i/16*8.5,r=1.05*(1-i/19),q=at(s*(3.3+Math.cos(a)*r),-101,y+2.6+Math.sin(a)*r);if(last)k.beam(last,q,.09);last=q}k.beam(at(s*2.2,-101,y+3.9),at(s*4.4,-101,y+3.2),.08);last=null;for(let i=0;i<=14;i++){const a=i/14*7.5,r=.8*(1-i/18),q=at(s*(1.2+Math.cos(a)*r),-101,y+5.9+Math.sin(a)*r);if(last)k.beam(last,q,.08);last=q}}
      k.beam(at(-2.2,-101,y+5),at(2.2,-101,y+5),.12);k.beam(at(-2.2,-101,y+4.6),at(2.2,-101,y+4.6),.08);k.beam(at(0,-101,y+5),at(0,-101,y+7.7),.08);k.beam(at(-.4,-101,y+7),at(.4,-101,y+7),.07)})
  })
  k.using(story(['Bridge to the garden','Brücke zum Garten'],['A narrow drawbridge, then a stair that opens wide towards the parterres.','Eine schmale Zugbrücke, dann eine Treppe, die sich weit zu den Parterres öffnet.']),()=>{
    k.using({ink:'#8d8574',kind:PLAIN},()=>k.solid(V.box(-1.7,16.6,1.7,21.6),7.75,8.1));k.using(stone,()=>{k.solid(V.box(-3.4,21.4,3.4,28),0,8.05,{top:['#bfb8a8',PAVING]});for(const s of SIDES)k.solid(box(s,1.9,15.4,3.1,17.6),0,G0+1.1);const n=15;for(let i=0;i<n;i++){const a=i/n,w=3.6+7.6*Math.sqrt(a);k.solid(V.box(-w,26.5,w,28+(i+1)*.46),0,8.05-(i+1)*(3.6/n))}})
    k.using(stone,()=>k.solid(V.box(-11.8,32.6,11.8,36.4),2,4.46,{top:[GRAVEL,EARTH]}));vaulted(3.38,22,27.6,7.9,[[2.8,3.4,3.6]]);for(const s of SIDES){const pts=[[3.1,21.6,8.05],[3.1,28,8.05],[6.2,30,6.9],[9.8,32.6,5],[11.4,34.8,4.5]].map(([u,v,y])=>at(s*u,v,y));t.rail(s>0?[...pts].reverse():pts);const [x,z]=P(s*4.6,29.2);loose(OLD,PLAIN,()=>{k.box(frame(x,z,83),1,1,4,9);k.cone(x,z,.4,.3,9,9.7,8);k.cone(x,z,.24,.18,9.7,10.2,8)})}
    // Wide low steps down to the parterres.
    k.using({ink:'#cfc5b0',kind:ASHLAR},()=>{const y=ground(...P(0,56)),e=ground(...P(0,70));for(let i=0;i<4;i++)k.solid(V.ring([[-14.8+i*.4,57],[14.8-i*.4,57],[14.6-i*.4,61],[10.8-i*.4,66-i*.5],[-10.8+i*.4,66-i*.5],[-14.6+i*.4,61]]),e-1,e+(y-e)*(i+1)/4)})
    for(const s of SIDES){const [x,z]=P(s*14.6,58),y=ground(x,z);loose(OLD,PLAIN,()=>{k.box(frame(x,z,83),1.7,1.7,y-.6,y+1);k.cone(x,z,.75,.6,y+1,y+2.4,9);k.cone(x,z,.6,.3,y+2.4,y+3,9);k.cone(x,z,.4,.3,y+3,y+3.8,9)})}
  })
}

/** The brick yards at both sides of the forecourt, mirror images of each other. */
function yards(k,m,o,t,ground){
  const {loose,block}=m
  for(const s of SIDES)k.using(story(s<0?['Stables','Marstall']:['Farm court','Wirtschaftshof'],s<0?['Coach houses and stables of brick and stone around a yard. Today they hold a museum of carriages.','Remisen und Ställe aus Backstein und Stein um einen Hof. Heute ist hier ein Kutschenmuseum untergebracht.']:['The yard for the household lies opposite the stables, built to the same plan of brick and stone.','Der Hof für die Wirtschaft liegt den Ställen gegenüber, nach demselben Plan aus Backstein und Stein gebaut.']),()=>{
    const hold=(a,v0,b,v1)=>t.body(box(s,a,v0,b,v1)),low=q=>Math.min(...q.map(([x,z])=>ground(x,z)))
    /** A house of brick and stone. n: windows per face south, east, north, west. */
    const brick=(b,g,eave,top,n,{tall=false,hips=[4,4],kind='pav',arcs=[]}={})=>{const open=[];b.f.forEach((f,i)=>{const c=n[i];if(!c)return;const us=range(c,f.long/c/2,f.long/c),edges=[-.4,...us,f.long+.4]
        if(arcs.includes(i)){open.push(...t.row(f,us,g+.05,2,3.7,kind==='doors'?'D':'ar'));loose(BRICKS,BRICK,()=>{for(let j=0;j<=c;j++){const u=j*f.long/c;if(u>.5&&u<f.long-.5)k.polygon(Array.from({length:12},(_,e)=>o.spot(f,u+Math.cos(e/12*6.2832)*.45,.04,g+3.9+Math.sin(e/12*6.2832)*.45)))}});loose(TRIM,PLAIN,()=>{for(const u of us)m.arch(f,u,g,g+2.75,1.02,.22,.07,8)})}
        else{open.push(...t.row(f,us,g+.9,1.3,tall||eave-g>7?2.7:2.5,'r'));t.panels(f,edges,g+.6,g+4.2,1.05)}
        if(eave-g>7){open.push(...t.row(f,us,g+5.7,1.25,2,'r'));t.panels(f,edges,g+5.5,g+7.9,1);t.panels(f,edges,g+4.75,g+5.2,1.05);o.lines(f,[[g+4.4,.22,.12],[g+5.28,.2,.12]])}})
      for(const f of b.f){t.cornice(f,eave,.5,.45);o.lines(f,[[g-.4,.6,.1]]);if(eave-g>7)for(const u of [0,f.long])m.quoins(f,u,g+.3,eave-.8,{ink:'#d8cbb0',w:.8,h:.55})}
      t.wall(b,g-2.5,eave,open,'#e6d8b8',PLAIN)
      if(top){const q=b.q,f=b.f[0],L=f.long,D=b.f[1].long,wide=L>=D,r=wide?[f.at(hips[0],-D/2),f.at(L-hips[1],-D/2)]:[f.at(L/2,-hips[1]),f.at(L/2,-D+hips[0])];const c=wide?[q[0],q[1],q[2],q[3]]:[q[3],q[0],q[1],q[2]];o.hip(c,...r,eave+.1,top,{over:.35,ink:GREY,ridge:'#a7b0b4',gables:[hips[0]?0:1,hips[1]?0:1]})}}
    const g1=low(box(s,52,-137,137,-127)),gs=Math.max(6.8,g1),gn=10.3
    // South range: three pavilions, two low links; its long side to the garden.
    for(const [a,b] of [[51.5,64.5],[88,101.5],[124.5,138]])brick(hold(a,-137.8,b,-126.4),a>120?gs+.6:gs,16.4,21.8,[a>80&&a<100?3:2,2,2,2],{hips:[5.4,5.4],arcs:a>80&&a<100?[0]:[]})
    for(const [a,b] of [[64.5,88],[101.5,124.5]]){const h=hold(a,-137.2,b,-127);brick(h,gs+.2,12.7,17.6,[5,0,5,0],{hips:[0,0],arcs:[0]});for(const i of [0,2])for(const u of [4,11.7,19.4])lucarne(k,m,o,t,h.f[i],u,13,i?'tri':'arc')}
    // North range, higher up the slope.
    for(const [a,b] of [[51.5,64.5],[88,101.5],[124.5,138]])brick(hold(a,-214.2,b,-203),gn,18.6,24.6,[2,2,2,2],{hips:[5.2,5.2]})
    for(const [a,b] of [[64.5,88],[101.5,124.5]]){const h=hold(a,-213.6,b,-203.6);brick(h,gn,15.4,20.4,[6,0,5,0],{hips:[0,0],arcs:[0]});for(const u of [4,11.7,19.4])lucarne(k,m,o,t,h.f[0],u,15.7,'tri')}
    // The coach houses in the west close the yard; the east has only a wall there.
    if(s<0){for(const [v0,v1] of [[-203,-176.4],[-165.6,-138]]){const h=hold(135.6,v0,144.6,v1),f=h.f[1],n=7;brick(h,10.1,14.8,18.4,[0,n,0,0],{hips:[v0<-200?0:0,0],arcs:[1],kind:'doors'});for(const u of [.3,.72])lucarne(k,m,o,t,f,f.long*u,15,'tri')}
      const c=hold(134.8,-176.4,145,-165.6);brick(c,10.1,18.8,24,[0,2,0,0],{hips:[5.1,5.1],arcs:[1],kind:'doors'});gable(k,m,o,c.f[1],1.4,9.4,18.9,1.7,{eye:false,out:.3});for(const y of [15.8]){const f=c.f[1];t.panels(f,[-.4,2.7,8.1,f.long+.4],y,y+2,1);loose(TRIM,PLAIN,()=>block(f,0,f.long,15,15.2,.12))}}
    else{const b=hold(134.6,-176,150.6,-163.6);brick(b,8.6,13.2,17.4,[3,2,3,2],{hips:[0,0]})}
    // The tall lodge beside the northern grille, its stone front with three arches to the forecourt.
    const l=hold(51.7,-230.6,66,-214.2),inn=s>0?l.f[3]:l.f[1],g=10.5;{const open=[];l.f.forEach((f,i)=>{if(f===inn){const us=[3.5,8.2,12.9];for(const u of us){open.push(...t.win(f,u,g+.5,1.4,3.4,'r'));loose(BRICKS,BRICK,()=>{const r=1.55;k.polygon([...Array.from({length:11},(_,j)=>o.spot(f,u+Math.cos(j/10*Math.PI)*r,.03,g+5.3+Math.sin(j/10*Math.PI)*r)),o.spot(f,u-r,.03,g+4.2),o.spot(f,u+r,.03,g+4.2)]);for(const e of [-1,1])block(f,u+e*1.18-.36,u+e*1.18+.36,g+.2,g+4.2,.03,-.02);block(f,u-1.1,u+1.1,g+8.3,g+9.1,.05,-.02)});loose(TRIM,PLAIN,()=>{m.arch(f,u,g,g+5.3,1.6,.5,.18,12);m.arch(f,u,g+5.5,g+5.5,.55,.2,.12,12,0,360)});loose('#3c444b',GLASS,()=>k.polygon(Array.from({length:12},(_,j)=>o.spot(f,u+Math.cos(j/12*6.2832)*.55,.07,g+5.5+Math.sin(j/12*6.2832)*.55))))}
        for(const u of [1.1,5.85,10.55,15.3]){t.bust(f,u,g+6.6);const [x,z]=f.at(u,-.3);t.urn(x,g+10,z,2.6)}t.courses(f,g+.4,g+8,.55)}else if(i!==0){const us=[3.4,f.long/2,f.long-3.4];open.push(...t.row(f,us,g+.9,1.3,2.7,'r'),...t.row(f,us,g+5.9,1.25,2.1,'r'));t.panels(f,[-.4,...us,f.long+.4],g+.6,g+4.3,1.05);t.panels(f,[-.4,...us,f.long+.4],g+5.6,g+8.6,1.05)}t.cornice(f,g+9.7,.7,.6);if(f!==inn)for(const u of [0,f.long])m.quoins(f,u,g,g+8.8,{ink:'#d8cbb0',w:.9,h:.55})})
      t.wall(l,g-2,g+9.7,open,'#e6d8b8',ASHLAR);m.hood(l.q,[[-.5,g+9.8],[3.7,28.2],[4,28.4],[7,29.3]],{ink:GREY,kind:SLATE,seams:0});loose('#a7b0b4',PLAIN,()=>{const q=grow(l.q,-3.7);q.forEach((a,i)=>k.beam([a[0],28.35,a[1]],[q[(i+1)%4][0],28.35,q[(i+1)%4][1]],.3,.2))});for(const v of [-225,-219.4])t.chim(s*59.4,v,27.5,31.6,1.9,1.3,{ink:BRICKS,kind:BRICK,pots:3})}
    for(const [u,v,y0,y1] of [[58,-132,18,23.6],[131,-132,18,23.6],[58,-208.6,20,26],[77,-211,17,22.4],[114,-211,17,22.4],[95,-208.6,21,26],[73,-131.4,15,19.4],[82,-134,14,19]])t.chim(s*u,v,y0,y1,1.6,1,{ink:BRICKS,kind:BRICK,pots:2})
    // Gables over the pavilions towards the forecourt, then the great gateway of three arches.
    for(const [v0,v1,y] of [[-137.8,-126.4,16.5],[-214.2,-203,18.7]]){const f=s>0?face(P(51.5,v0),P(51.5,v1)):face(P(-51.5,v1),P(-51.5,v0));gable(k,m,o,f,2,f.long-2,y,1.7,{eye:false,out:.3})}
    {const a=[s*51.6,-126.6],b=[s*51.6,-112.6],f=s>0?face(P(...a),P(...b)):face(P(...b),P(...a)),y=7,L=f.long,us=[2.85,7,11.15],q=[f.at(0),f.at(L),f.at(L,-2),f.at(0,-2)],back=face(f.at(L,-2),f.at(0,-2)),arch=u=>[...Array.from({length:13},(_,i)=>[u-1.45*Math.cos(i/12*Math.PI),y+5.4+1.45*Math.sin(i/12*Math.PI)])]
      k.using({ink:'#e0d2b2',kind:ASHLAR},()=>{const edge=[[0,y-1]];for(const u of us)edge.push([u-1.45,y-1],...arch(u),[u+1.45,y-1]);edge.push([L,y-1],[L,y+11],[0,y+11]);const h=f.frame(0,-1);k.plate(h,edge,[],2)})
      for(const g of [f,back]){t.cornice(g,y+11,.7,.6);t.courses(g,y+6.9,y+8.4,.6);for(const u of [0,4.93,9.07,L])loose('#c9bb99',PLAIN,()=>{for(let e=y+.5;e<y+5.4;e+=.6)block(g,Math.max(0,u-.62),Math.min(L,u+.62),e,e+.42,.1)});loose(BRICKS,BRICK,()=>{for(const u of us)block(g,u-1.2,u+1.2,y+8.9,y+9.7,.05,-.02)});loose(TRIM,PLAIN,()=>{for(const u of us)m.arch(g,u,y+5.4,y+5.4,1.5,.5,.14,12)});for(const u of [.6,4.93,9.07,L-.6])t.bust(g,u,y+6.6)}
      for(const u of [.6,4.93,9.07,L-.6]){const [x,z]=f.at(u,-1);t.urn(x,y+11.1,z,2.9)}loose('#33383b',IRON,()=>{for(const u of us){for(let e=-1.3;e<=1.31;e+=.2){const [x,z]=f.at(u+e,-1);k.beam([x,y,z],[x,y+4.6,z],.04)}for(const h of [.3,2.2,4.1])k.beam(o.spot(f,u-1.4,-1,y+h),o.spot(f,u+1.4,-1,y+h),.07)}})}
    // Wall between yard and forecourt, brick with piers of stone, a small gate in its middle.
    {const f=s>0?face(P(51.8,-203),P(51.8,-137.8)):face(P(-51.8,-137.8),P(-51.8,-203)),L=f.long,c=s>0?33:L-33;for(let i=0;i<14;i++){const a=i*L/14,b=(i+1)*L/14;if(Math.abs((a+b)/2-c)<2.4)continue;const y=ground(...f.at((a+b)/2,.6));k.using({ink:BRICKS,kind:BRICK},()=>k.solid([f.at(a),f.at(b),f.at(b,-.55),f.at(a,-.55)],y-1,y+3.2,{top:['#b8ad95',PLAIN]}));loose('#cfc4ab',PLAIN,()=>{block(f,a,b,y+3.1,y+3.4,.1,-.65);block(f,a,b,y-.3,y+.6,.07,-.6);block(f,a,a+.8,y,y+3.1,.08,-.62)})}
      const y=ground(...f.at(c,.6));k.using({ink:'#dccfb0',kind:ASHLAR},()=>k.solid([f.at(c-2.6,.2),f.at(c+2.6,.2),f.at(c+2.6,-.8),f.at(c-2.6,-.8)],y-1,y+4.6,{openings:[[f.at(c,.2),y-.2,'round',2.7,3.6,.9,'dark']]}));t.cornice(face(f.at(c-2.6,.2),f.at(c+2.6,.2)),y+4.6,.4,.3)}
    // Curb stones along the lawns.
    loose('#bcb29b',PLAIN,()=>{for(let v=-222;v<-129;v+=3.1){const [x,z]=P(s*41.6,v),y=ground(x,z);k.cone(x,z,.24,.2,y-.1,y+.75,6);k.cone(x,z,.2,.06,y+.75,y+.9,6)}})
  })
}
/** A dormer of stone on a low roof. */
function lucarne(k,m,o,t,f,u,y,top){
  const g=f.part(u-.95,u+.95,-.3),q=g.at;k.using({ink:TRIM,kind:PLAIN},()=>k.solid([q(0),q(1.9),q(1.9,-2.6),q(0,-2.6)],y-.4,y+2.1,{under:false,openings:t.win(g,.95,y+.2,1.1,1.6,'r')}));const T=y+2.1
  m.loose(TRIM,PLAIN,()=>{m.block(g,-.15,2.05,T,T+.16,.2,-.2);if(top==='tri'){k.polygon([o.spot(g,-.1,.04,T+.16),o.spot(g,2,.04,T+.16),o.spot(g,.95,.04,T+.8)]);for(const e of [-.15,2.05])k.beam(o.spot(g,e,.05,T+.2),o.spot(g,.95,.05,T+.86),.3,.14)}else k.polygon(Array.from({length:9},(_,i)=>o.spot(g,.95+Math.cos(i/8*Math.PI),.05,T+.16+Math.sin(i/8*Math.PI)*.7)))})
  m.loose(GREY,SLATE,()=>{const h=.8;o.up(o.spot(g,-.15,0,T+.2),o.spot(g,.95,0,T+h),o.spot(g,.95,-3.2,T+h),o.spot(g,-.15,-2.8,T+.2));o.up(o.spot(g,2.05,0,T+.2),o.spot(g,.95,0,T+h),o.spot(g,.95,-3.2,T+h),o.spot(g,2.05,-2.8,T+.2))})
}

/** The great railing in the north with its terms, stone busts with two faces on tapering posts. */
function grille(k,m,o,t,ground){
  const {loose,block}=m,Z=-226.6,y=ground(...P(0,Z))
  k.using(story(['The grille','Das Gitter'],['Eight terms of stone, posts that end in heads, hold the iron railing. The avenue from the forest leads up to it.','Acht Hermen aus Stein, Pfosten, die in Köpfen enden, halten das eiserne Gitter. Die Allee aus dem Wald führt darauf zu.']),()=>{
    const us=[2.7,8.2,13.7,19.2],bars=(a,b,low)=>loose('#33383b',IRON,()=>{const n=Math.round(Math.abs(b-a)/.32);for(let i=1;i<n;i++){const [x,z]=P(a+(b-a)*i/n,Z);k.beam([x,y+low,z],[x,y+3.7,z],.045)}for(const h of [low+.2,3.3]){const c=P(a,Z),d=P(b,Z);k.beam([c[0],y+h,c[1]],[d[0],y+h,d[1]],.08)}})
    for(const s of SIDES){
      for(const u of us){const [x,z]=P(s*u,Z);loose('#c3b9a3',PLAIN,()=>{k.box(frame(x,z,83.45),1.3,1.3,y-1,y+.8);k.cone(x,z,.42,.66,y+.8,y+4.2,4);k.beam([P(s*u-.62,Z)[0],y+4.45,P(s*u-.62,Z)[1]],[P(s*u+.62,Z)[0],y+4.45,P(s*u+.62,Z)[1]],.75,.6);k.cone(x,z,.5,.2,y+4.6,y+5,9);k.cone(x,z,.2,.33,y+4.95,y+5.25,9);k.cone(x,z,.33,.34,y+5.25,y+5.6,9);k.cone(x,z,.4,.16,y+5.6,y+5.95,9)
        // A face to each side, hair, a garland over the shoulder and a wreath.
        for(const d of [-1,1]){const q=(a,h,e)=>{const [c,g]=P(s*u+a,Z+d*e);return [c,y+h,g]};k.beam(q(0,5.55,.3),q(0,5.32,.42),.09,.1);k.beam(q(-.14,5.6,.31),q(.14,5.6,.31),.07,.08);k.beam(q(-.1,5.2,.3),q(.1,5.2,.3),.06,.08);k.beam(q(-.55,4.75,.3),q(.35,4.15,.42),.2,.2);k.beam(q(0,3.9,.5),q(0,2.6,.46),.36,.16)}for(const e of [-1,1]){const [c,g]=P(s*u+e*.32,Z);k.cone(c,g,.13,.17,y+4.95,y+5.7,7)}k.cone(x,z,.42,.42,y+5.66,y+5.8,10)})}
      for(let i=0;i<us.length;i++){const a=us[i]+.7,b=i<3?us[i+1]-.7:24.4;k.using({ink:OLD,kind:ASHLAR},()=>k.solid(box(s,a-.1,Z-.35,b+.1,Z+.35),y-1,y+.7));bars(s*a,s*b,.7)}
      // Gateways with gables, brick walls up to the lodges.
      const q=box(s,24.4,Z-1.3,32.4,Z+1.3),b=t.body(q),g=y,ends=[b.f[0],b.f[2]],f=b.f[0],edge=[[0,g-1],[2.3,g-1],...Array.from({length:13},(_,i)=>[4-1.7*Math.cos(i/12*Math.PI),g+4.5+1.7*Math.sin(i/12*Math.PI)]),[5.7,g-1],[8,g-1],[8,g+7],[0,g+7]];k.using({ink:'#e0d2b2',kind:ASHLAR},()=>k.plate(f.frame(0,-1.3),edge,[],2.6))
      for(const e of ends){t.cornice(e,g+7,.6,.5);gable(k,m,o,e,.2,7.8,g+7.1,1.8,{eye:false,out:.35});for(const u of [.75,7.25])loose('#c9bb99',PLAIN,()=>{for(let h=g+.3;h<g+6;h+=.7)block(e,u-.65,u+.65,h,h+.5,.14)});loose(TRIM,PLAIN,()=>m.arch(e,4,g+4.5,g+4.5,1.75,.4,.14,12))}
      const w=s>0?face(P(32.4,Z+.3),P(51.7,Z+.3)):face(P(-51.7,Z+.3),P(-32.4,Z+.3));for(const [a,c] of [0,1,2,3].map(i=>[i*w.long/4,(i+1)*w.long/4])){k.using({ink:BRICKS,kind:BRICK},()=>k.solid([w.at(a),w.at(c),w.at(c,-.6),w.at(a,-.6)],g-1,g+3.4));for(const e of [w,face(w.at(w.long,-.6),w.at(0,-.6))])loose('#cfc4ab',PLAIN,()=>{block(e,a,c,g+3.2,g+3.55,.1);block(e,a,a+1,g,g+3.2,.07);block(e,a,c,g-.2,g+.7,.06)})}
    }
    // The gate in the middle with its scrolls.
    bars(-2,-.05,.25);bars(.05,2,.25);loose('#33383b',IRON,()=>{const at=(u,h)=>{const [x,z]=P(u,Z);return [x,y+h,z]};k.beam(at(-2,3.9),at(2,3.9),.1);k.beam(at(0,.1),at(0,6.2),.09);for(const s of SIDES)for(const [c,h,r,e] of [[1.15,4.5,.5,1],[.45,4.8,.36,-1]]){let last;for(let i=0;i<=12;i++){const a=i/12*7.4,q=at(s*(c+Math.cos(a)*r*(1-i/15)*e),h+Math.sin(a)*r*(1-i/15));if(last)k.beam(last,q,.07);last=q}}for(const h of [5.3,5.7,6])k.beam(at(-.3,h),at(.3,h+.1),.06)})
  })
}

/** A curl of box: from outside to its middle. c middle, r radius, a where it starts in turns, n turns. */
const curl=([u,v],r,a,n,dir=1,steps=8)=>Array.from({length:Math.ceil(n*steps)+1},(_,i)=>{const e=i/steps,b=(a+dir*e)*6.2832,q=r*(1-.82*e/n);return [u+Math.cos(b)*q,v+Math.sin(b)*q]})

/** The two parterres of box embroidery on crushed brick before the garden front. */
function embroidery(k,m,o,t,ground){
  const {loose}=m
  k.using(story(['Embroidered parterres','Parterres de broderie'],['Low box hedges draw scrolls and leaves on red crushed brick, like embroidery on cloth. Achille Duchêne designed them; the model shows them as in photographs of about 2010, today silvery ribbons mark the great scrolls.','Niedrige Buchshecken zeichnen Ranken und Blätter auf roten Ziegelsplitt, wie Stickerei auf Stoff. Achille Duchêne entwarf sie; das Modell zeigt sie wie auf Fotografien um 2010, heute zeichnen silberne Bänder die großen Ranken nach.']),()=>{
    const bed=[[33,71],[28,71],[27,74],[23.5,75],[18,81],[14,84],[11,85.5],[11,181],[13,184],[17,187],[26,188],[26,197],[33,197]]
    // The great scroll as on the aerial picture: spirals one behind the other, joined by a stem.
    const spine=[...curl([24,87],6.6,.44,2.1,1,14).reverse(),[20.4,97.5],[23,101],[23,107]],two=[[23,107],[27,109],[29,113],...curl([24.4,116.5],4.4,.02,1.6,1,14)],stem=[[25.4,119.5],[25.5,126],[22.4,128],[19.3,130.5],[19.3,140]],three=curl([20,143],3.9,.75,1.8,1,14),link=[[24.4,143],[25,150],[25,156]],four=curl([24.4,158.5],4,.75,1.8,1,14),down=[[28,161],[25,165.5],[20.8,169.5],[20.8,173]],five=[[20.8,173],[15.4,175.5],[13.6,179],...curl([18.6,182],3.9,.42,1.7,-1,14)],lines=[spine,two,stem,three,link,four,down,five]
    const main=lines.flat(),inside=(u,v)=>{let on=false;bed.forEach(([a,b],i)=>{const [c,d]=bed[(i+1)%bed.length];if(b>v!==d>v&&u<(c-a)*(v-b)/(d-b)+a)on=!on});return on},clear=(u,v,r)=>inside(u-r,v)&&inside(u+r,v)&&inside(u,v-r)&&inside(u,v+r)&&main.every(([a,b])=>Math.hypot(a-u,b-v)>r+.55)
    let seed=11;const roll=()=>(seed=seed*16807%2147483647)/2147483647,small=[],used=[]
    for(let i=0;i<9000&&small.length<260;i++){const u=11+roll()*22,v=71+roll()*126,r=i<3000?1.55:i<6000?1.15:.8;if(!clear(u,v,r)||used.some(([a,b,q])=>Math.hypot(a-u,b-v)<(r+q)*.98))continue;used.push([u,v,r]);small.push(curl([u,v],r,roll(),1.15,roll()<.5?-1:1,7))}
    // Feathers that fan out from the stems.
    for(let i=0;i<main.length;i+=3){const [u,v]=main[i],[a,b]=main[Math.min(i+1,main.length-1)],l=Math.hypot(a-u,b-v)||1,s=i%2?1:-1,q=[u-(b-v)/l*s*1.05,v+(a-u)/l*s*1.05];void q}
    for(const s of SIDES){const w=list=>list.map(([u,v])=>P(s*u,v)),y=(x,z)=>ground(x,z)+.04
      k.using({ink:REDS,kind:EARTH,loose:true},()=>{for(let v=71;v<197;v+=7){const e=Math.min(197,v+7),n=24;for(let i=0;i<4;i++){const v0=v+(e-v)*i/4,v1=v+(e-v)*(i+1)/4,c=(v0+v1)/2;let a=null,b=null;for(let j=0;j<=n*4;j++){const u=10.5+j*.24;if(inside(u,c)){a??=u;b=u}}if(a!==null)o.up(...[[a,v0],[b,v0],[b,v1],[a,v1]].map(([u,q])=>{const [x,z]=P(s*u,q);return [x,ground(x,z)+.05,z]}))}}})
      for(const list of lines){t.band(w(list),.62,.5,BOX,y);}for(const list of small)t.band(w(list),.34,.38,BOX,y);t.band(w([...bed,bed[0]]),.5,.45,BOX,y);t.band(w([...bed,bed[0]].map(([u,v])=>[22+(u-22)*1.07,134+(v-134)*1.012])),.4,.05,'#ddd2bd',ground,PLAIN)
      loose(YEW,LEAVES,()=>{for(const [u,v] of [[36,70],[36,94],[36,120],[36,147],[36,173],[36,196],[8.4,106],[8.4,133],[8.4,160],[24,69.4],[22,199.6]]){const [x,z]=P(s*u,v),h=ground(x,z);k.cone(x,z,.5,1,h,h+.6,10);k.cone(x,z,1,.75,h+.6,h+1.2,10);k.cone(x,z,.75,.1,h+1.2,h+1.6,10)}})
      // Hedges and urns along the walks.
      t.band(w([[41.6,57.5],[16.8,57.5]]),.8,.7,'#5b7436',ground);t.band(w([[42.6,60],[42.6,128],[42.6,199]]),.9,1,'#5b7436',ground);loose('#8a7f6d',PLAIN,()=>{for(let v=66;v<198;v+=14)for(const u of [43.8]){const [x,z]=P(s*u,v),h=ground(x,z);k.box(frame(x,z,83),.7,.7,h-.1,h+.8);k.cone(x,z,.15,.5,h+.8,h+1.5,9)}})}
    const [x,z]=P(0,214),r=round(x,z,13,44),h=Math.max(...r.map(q=>ground(...q)));k.using({ink:'#ddd6c6',kind:ASHLAR,loose:true},()=>k.band(r,0,k.lengthOf(r),0,.7,h-.5,h+.5));k.using({ink:'#7d9a80',kind:WATER,loose:true},()=>k.lid(round(x,z,12.4,44),h+.3))
  })
}

/** Lawns with embroidered corners at both sides of the moat. */
function flanks(k,m,o,t,ground){
  const {loose}=m
  for(const [ring,scrolls] of [
    [[[466,520],[536,514],[578,860],[503,868]],[[474,536,1],[530,531,-1],[478,604,1],[536,601,-1],[492,742,1],[549,738,-1],[506,853,1],[566,848,-1]]],
    [[[921,474],[1088,456],[1124,790],[960,806]],[[945,497,1.7],[1068,484,-1.7],[950,638,1.7],[1088,622,-1.7],[978,778,1.7],[1100,764,-1.7]]]])k.using(story(['Side parterre','Seitenparterre'],['A lawn with scrolls of box in its corners, drawn after the aerial picture.','Ein Rasen mit Buchsranken in den Ecken, nach dem Luftbild gezeichnet.']),()=>{
    const q=ring.map(c=>Q(...c)),mid=q.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);t.band([...q,q[0]].flatMap((a,i,l)=>i<4?range(6,0,1/6).map(e=>mix(a,l[i+1],e)):[a]),.7,.06,'#c39a80',ground,PLAIN)
    for(const [px,py,e] of scrolls){const c=Q(px,py),s=Math.sign(e),r=3.4*Math.abs(e),up=c[1]<mid[1]?1:-1;for(const [d,w] of [[0,.5],[.75,.32]])t.band(curl(c,r-d,s>0?.5:0,1.7,s*up,12),w,.4,BOX,ground);t.band(curl([c[0]+s*r*1.5,c[1]-up*r*.1],r*.55,s>0?.5:0,1.4,-s*up,9),.36,.4,BOX,ground);t.band(curl([c[0]-s*r*.05,c[1]+up*r*1.55],r*.55,.75,1.4,s*up,9),.36,.4,BOX,ground);loose(REDS,PLAIN,()=>{const y=ground(...c)+.05,g=round(...c,r*.95,18);k.lid(g,y)})}
    loose(YEW,LEAVES,()=>{for(let i=0;i<4;i++)for(const e of [.02,.35,.68]){const a=mix(mid,q[i],1.12),b=mix(mid,q[(i+1)%4],1.12),[x,z]=mix(a,b,e),h=ground(x,z);if(Math.hypot(b[0]-a[0],b[1]-a[1])<40&&e>.1)continue;k.cone(x,z,.85,.04,h,h+2.3,8)}})
  })
}

/** The flower garden in the west, basins and lawns in the east. */
function east(k,m,o,t,ground){
  const {loose}=m
  k.using(story(['Flower parterre','Blumenparterre'],['Beds of flowers in the lawn around two small fountains.','Blumenbeete im Rasen um zwei kleine Brunnen.']),()=>{
    for(const [v0,v1] of [[62,85],[91.5,148],[155,178.5]]){const line=[[-79,v0],[-54.2,v0],[-54.2,v1],[-79,v1],[-79,v0]].map(q=>P(...q));t.band(line,.6,.35,BOX,ground);const c=(v0+v1)/2,dots=v1-v0>30?[[-66.5,v0+9,4],[-66.5,v1-9,4]]:[[-66.5,c,4]];loose('#8d8ba6',LEAVES,()=>{for(const [u,v,r] of dots){const [x,z]=P(u,v),h=ground(x,z);k.cone(x,z,r,r*.8,h-.2,h+.4,16)}for(const s of SIDES)for(const e of SIDES)for(let i=0;i<4;i++){const b=(i-1.5)*.42,[x,z]=P(-66.5+s*8.2*Math.cos(b),(v1-v0>30?(e<0?v0+10:v1-10):c+e*7)+Math.sin(b)*6),h=ground(x,z);k.cone(x,z,1.1,.7,h-.1,h+.45,7)}});if(v1-v0>30)t.band(Array.from({length:33},(_,i)=>P(-66.5+Math.cos(i/32*6.2832)*9,c+Math.sin(i/32*6.2832)*12)),1.6,.45,'#6f7f86',ground)}
    for(const v of [88.2,152]){const [x,z]=P(-66.5,v),h=ground(x,z);k.using({ink:'#ddd6c6',kind:ASHLAR,loose:true},()=>k.solid(round(x,z,2.2,8),h-.4,h+.45));loose('#c3b9a3',PLAIN,()=>k.cone(x,z,.3,.7,h+.4,h+1.5,9))}
  })
  k.using(story(['Basins in the east','Becken im Osten'],['Two lawns with round basins, and a large oval basin at the edge of the wood.','Zwei Rasenflächen mit runden Becken und ein großes ovales Becken am Waldrand.']),()=>{
    const pool=(ring,inner)=>{const h=Math.max(...ring.map(q=>ground(...q)));k.using({ink:'#ddd6c6',kind:ASHLAR,loose:true},()=>k.band(ring,0,k.lengthOf(ring),0,.7,h-1.5,h+.4));k.using({ink:'#5b7a70',kind:WATER,loose:true},()=>k.lid(inner,h+.15))}
    for(const v of [88.4,154])pool(round(...P(87,v),6.6,32),round(...P(87,v),6,32),ground(...P(87,v)));const oval=(a,b)=>Array.from({length:40},(_,i)=>P(131+Math.cos(-i/40*6.2832)*a,120.6+Math.sin(-i/40*6.2832)*b));pool(oval(16.6,23.4),oval(16,22.8),ground(...P(116,121)))
    for(const v of [88.4,154]){const e=v<100?1:-1,r=[[67,v-21.6*e],[106,v-21.6*e],[106,v-10*e],[115.5,v-10*e],[115.5,v+3*e],[105,v+19*e],[101,v+21*e],[72,v+21*e],[67,v+16*e]].map(q=>P(...q));t.band([...r,r[0]],.6,.4,BOX,ground);loose(YEW,LEAVES,()=>{for(const [u,w] of [[63.5,-20],[63.5,16],[70,24],[102,24],[110,-23],[118,-12],[70,-24]]){const [x,z]=P(u,v+w*e),h=ground(x,z);k.cone(x,z,1,.05,h,h+2.6,8)}})}
    t.band([[54,58],[54,100],[54,150],[54,199]].map(q=>P(...q)),1.4,1.5,'#4d6a33',ground)
  })
}

export const castle=surveyed({
  id:'vaux',name:['Château de Vaux-le-Vicomte','Schloss Vaux-le-Vicomte'],place:['France','Frankreich'],spot:[2.71415,48.56585],zero:60,survey:250,office:'fr',park:170,reach:250,woods:[420,.06],themes:[['5',['Baroque','Barock']]],
  clear:clearOf([...BARE,V.ring([[-96,-116],[96,-116],[96,60],[-96,60]]),V.ring([[-84,56],[122,56],[122,240],[-84,240]])]),
  level:[[grow(MOAT,-.4),1.2],[V.ring([[-13,-126],[13,-126],[13,-111],[-13,-111]]),6.86],[V.ring([[-14,31],[14,31],[14,42],[-14,42]]),4.38]],
  look:{loose:true,wall:['#e3d8c0',6],trim:'#e6dfcf',windows:{wide:1,high:1.5,every:3.6,story:3.1},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines of the house and the yards and the heights of their roofs. The fronts of the house, the dome, the bridges, the grille and the brick yards are drawn by hand after photographs, to about half a metre in place and a metre in height. The two halves are drawn as mirror images. The level of the water is read off photographs. Estimated are the sides over the moat, the backs of the yards and the inner side of the farm court. In the box parterres the great scrolls follow the aerial picture, the small leaves between them are only filled in. Reliefs, busts and statues are simplified. The garden ends at the first round basin, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse des Hauses und der Höfe und die Höhen ihrer Dächer. Die Fronten des Hauses, die Kuppel, die Brücken, das Gitter und die Backsteinhöfe sind von Hand nach Fotografien gezeichnet, in der Lage auf etwa einen halben, in der Höhe auf etwa einen Meter genau. Die beiden Hälften sind Spiegelbilder. Der Wasserstand ist von Fotografien abgelesen. Geschätzt sind die Seiten über dem Graben, die Rückseiten der Höfe und das Innere des Wirtschaftshofs. In den Buchsparterres folgen die großen Ranken dem Luftbild, die kleinen Blätter dazwischen sind nur aufgefüllt. Reliefs, Büsten und Statuen sind vereinfacht. Der Garten endet am ersten runden Becken, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle belongs to a family and has been open to visitors since 1968.','Das Schloss gehört einer Familie und ist seit 1968 für Besucher geöffnet.']]],
  home:[[0.0,12,0.9],205,20,210],cover:[[0.0,14,0.9],200,18,150],mini:{view:[[0.0,8,0.9],202,28,190],foot:-2},
  sights:[[['Court front', 'Hofseite'],[-1.1,14,-9],353,6,80],[['Garden front', 'Gartenseite'],[1.6,16,14.8],173,5,72],[['Across the moat', 'Über den Graben'],[11.5,12,-4.4],40,8,110],[['Dome and lantern', 'Kuppel und Laterne'],[1.1,32,9.8],195,14,40],[['Embroidered parterres', 'Parterres de broderie'],[14.9,4,130],350,38,150],[['Stables', 'Marstall'],[-142.4,11,-143.8],83,7,72],[['The grille', 'Das Gitter'],[-24.6,12,-213.7],5,8,45],[['From above', 'Von oben'],[0,4,0.9],175,50,330]],
  story:[['Nicolas Fouquet, who looked after the money of the young Louis XIV, bought the estate in 1641. In 1653 he called in the architect Louis Le Vau. André Le Nôtre laid out the garden and Charles Le Brun painted the rooms.','Nicolas Fouquet, der Finanzminister des jungen Ludwig XIV., kaufte das Gut 1641. 1653 holte er den Architekten Louis Le Vau. André Le Nôtre legte den Garten an, Charles Le Brun malte die Räume aus.'],
    ['On 17 August 1661 Fouquet gave a feast here for the king. In the same year he was arrested. His wife got the house back in 1673. In 1705 it went to Marshal de Villars, in 1764 to the Duke of Praslin.','Am 17. August 1661 gab Fouquet hier ein Fest für den König. Noch im selben Jahr wurde er verhaftet. Seine Frau bekam das Haus 1673 zurück. 1705 ging es an den Marschall de Villars, 1764 an den Herzog von Praslin.'],
    ['In 1875 Alfred Sommier bought the empty castle at an auction and had house and garden restored. The public has been let in since 1968.','1875 ersteigerte Alfred Sommier das leere Schloss und ließ Haus und Garten wiederherstellen. Seit 1968 ist es für Besucher offen.']],
  sources:[['Visit Paris Region: Château de Vaux-le-Vicomte','https://www.visitparisregion.com/en/chateau-de-vaux-le-vicomte'],['Château de Vaux-le-Vicomte: the carriage museum','https://vaux-le-vicomte.com/en/events/the-carriage-museum/'],['Château de Vaux-le-Vicomte: three centuries of history','https://vaux-le-vicomte.com/en/three-centuries-of-history/'],['Château de Vaux-le-Vicomte: press kit','https://vaux-le-vicomte.com/wp-content/uploads/2014/08/Presskit-Vaux-le-Vicomte.pdf']]
})
