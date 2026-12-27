import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {chance,ruins} from './ruin.js'
import {ASHLAR,DARK,EARTH,frame,GLASS,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,TILES,WOOD} from './kit.js'

// A castle that is still being built. Outlines and heights are measured by laser; what has grown since then, the gate and the wall
// in the east, is drawn after photographs of 2025 and 2026 and the report of the builders of March 2026.
// 0 is 257 m above the sea, the clearing in the west; the court lies at 2.2. L is the grid of the lord's lodging, G that of the gate.
const L=turned(-2.7,-11.2,69),G=turned(4.8,18.3,78)
const STONE='#bfa680',BROWN='#a38c6c',FOOT='#c7b38c',PALE='#e3d5b2',TILE='#8a6450',OLD='#75594c',GREY='#8d8578',SHINGLE='#77736c',FRESH='#b08e5f',DAUB='#dcb878',SAND='#c79d62',NIGHT='#2a221b'
const COURT=2.2
// Houses of the map within these rings are left out, see scripts/castle_france.py: the huts are drawn by hand.
const BARE=[[[-62,-44],[-14,-44],[-14,-72],[24,-72],[24,-44],[44,-44],[72,10],[72,38],[42,42],[42,99],[14,99],[14,52],[-26,58],[-62,48]],[[-94,30],[-74,30],[-74,66],[-98,66]],[[64,82],[80,82],[80,98],[64,98]],[[-12,-102],[4,-102],[4,-86],[-12,-86]]]
const story=(name,text)=>({item:{name,text}}),at3=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}

function more(k,ground){
  k.using({ink:STONE,kind:RUBBLE},()=>{
    const m=mason(k,{stone:STONE,trim:PALE,roof:TILE,metal:'#4b4b48'}),o=valois(k,m,{stone:STONE,trim:PALE,slate:TILE,lead:OLD}),R=ruins(k,ground),t=tools(k,m,o,R,ground)
    great(k,m,o,R,t);lodging(k,m,o,R,t);chapel(k,m,o,R,t);walls(k,m,o,R,t);gate(k,m,o,R,t);k.using({loose:true},()=>{ways(k,m,t,ground);huts(k,m,t,ground);yard(k,m,R,t,ground)})
  })
}

function tools(k,m,o,R,ground){
  const {loose,block}=m,wood=(draw,ink=GREY)=>loose(ink,WOOD,draw)
  /** A round tower with a sloping foot; wins: [bearing, y, kind, wide, high]: 'slit' or 'lancet'. Gives its ring. */
  const tower=(x,z,r,y0,y1,wins=[],{ink=STONE,batter=.75,foot=3.2}={})=>{
    const flats=[...new Set(wins.map(w=>w[0]))].map(b=>[b,1]),ring=drum(x,z,r,flats,40),open=wins.map(([b,y,kind,w=.16,h=1.7])=>[side(x,z,r*Math.cos(.5/r),b,1).at(.5),y,kind==='lancet'?'round':'rect',w,h,.7,'dark']);k.using({ink,kind:RUBBLE},()=>k.solid(ring,y0,y1,{openings:open}))
    k.using({ink:FOOT,kind:ASHLAR},()=>k.cone(x,z,r+batter,r+.02,y0,foot,40,{over:false}))
    for(const [b,y,kind,w=.16,h=1.7] of wins){const f=side(x,z,r*Math.cos(.5/r),b,1.8);loose(PALE,PLAIN,()=>{if(kind==='lancet'){m.arch(f,.9,y,y+h-w/2,w/2,.26,.05,8);block(f,.9-w/2-.4,.9+w/2+.4,y-.25,y,.06);for(let i=0;i<4;i+=2)for(const e of [-1,1])block(f,.9+e*(w/2+.4)-.16,.9+e*(w/2+.4)+.16,y+.1+i*h*.22,y+.1+(i+1)*h*.22,.04)}else if(w>.25){for(const e of [-1,1])block(f,.9+e*(w/2+.16)-.16,.9+e*(w/2+.16)+.16,y,y+h,.02);block(f,.6,1.2,y+h,y+h+.22,.03)}})}
    return ring}
  /** The open storey under a pointed roof: broad merlons with pale corners carry the eaves. */
  const crown=(x,z,r,y,eave,top,{n=8,ink=STONE,tile=TILE,kind=TILES,from=10}={})=>{
    const ring=round(x,z,r,48,from),all=k.lengthOf(ring),s=all/n;k.using({ink:NIGHT,kind:DARK},()=>k.cone(x,z,r-.5,r-.5,y,eave,24));k.using({ink,kind:RUBBLE},()=>{for(let i=0;i<n;i++)k.band(ring,i*s+.45,(i+1)*s-.45,-.5,0,y-.05,eave)});loose(PALE,PLAIN,()=>{for(let i=0;i<n;i++)for(const [a,b] of [[.44,.85],[s-.85,s-.44]])for(const j of [0,2])k.band(ring,i*s+a,i*s+b,-.5,.03,y+j*(eave-y)/4,y+(j+1)*(eave-y)/4)})
    k.using({ink:tile,kind},()=>{k.cone(x,z,r+.5,r*.82,eave-.25,eave+(top-eave)*.24,36);k.cone(x,z,r*.82,.05,eave+(top-eave)*.24,top,36,{under:false})});wood(()=>{k.cone(x,z,r+.42,r-.3,eave-.3,eave-.12,36,{over:false});k.cone(x,z,.2,.07,top-.35,top+.5,8);k.cone(x,z,.07,.02,top+.5,top+1.6,6)},'#6d655a')}
  /** A lead of posts, boards and rails on brackets, along places given by at(i, out), i from 0 to n. y: its floor. */
  const rig=(at,n,y,{out=1.35,high=2.1,ink=GREY,step=1}={})=>{const p=(i,o,h)=>{const [x,z]=at(i,o);return [x,h,z]};wood(()=>{
    for(let i=0;i<n;i++){k.quad(p(i,.05,y),p(i,out,y),p(i+1,out,y),p(i+1,.05,y));k.quad(p(i+1,.05,y-.09),p(i+1,out,y-.09),p(i,out,y-.09),p(i,.05,y-.09));k.beam(p(i,out,y-.02),p(i+1,out,y-.02),.12,.16)
      for(const h of [.55,1.15,1.75].filter(h=>h<high))k.beam(p(i,out+.02,y+h+.06*chance(i,h)),p(i+1,out+.02,y+h+.06*chance(i+1,h)),.075)}
    for(let i=0;i<=n;i+=step){const c=chance(i,y)*.25;k.beam(p(i,out,y-.9),p(i,out+c*.3,y+high+c+.2),.14);k.beam(p(i,-.05,y-1.75),p(i,out,y-.2),.13);k.beam(p(i,-.2,y-.2),p(i,out+.35,y-.16),.15)}},ink)}
  const ringRig=(x,z,r,b0,b1,n,y,own)=>rig((i,o)=>{const a=(b0+(b1-b0)*i/n)/57.2958;return [x+Math.sin(a)*(r+o),z-Math.cos(a)*(r+o)]},n,y,own)
  const lineRig=(f,n,y,own)=>rig((i,o)=>f.at(f.long*i/n,o),n,y,own)
  /** A finished wall with a walk and merlons, seen from outside from a on the left to b on the right. */
  const curtain=(a,b,walk,{thick=2.6,foot=-1.5,merlons,openings,ink=STONE,batter=.5}={})=>{const f=face(a,b),l=f.long,n=merlons||Math.round(l/2.35),s=l/n;k.using({ink,kind:RUBBLE},()=>{k.solid([f.at(0),f.at(l),f.at(l,-thick),f.at(0,-thick)],foot,walk,{openings:openings?.(f),top:['#b9a075',RUBBLE]});block(f,0,l,walk-.02,walk+1.05,.0,-.55);for(let i=0;i<n;i++)block(f,i*s+.36,(i+1)*s-.36,walk+1,walk+2,0,-.55);const g=face(f.at(l,-.55),f.at(0,-.55));block(g,0,l,walk-.02,walk+1.05,0,-.1);for(let i=0;i<n;i++)block(g,l-(i+1)*s+.36,l-i*s-.36,walk+1,walk+2,0,-.1)})
    loose('#d2c096',PLAIN,()=>{for(let i=0;i<n;i++){for(const [c,d] of [[.35,.72],[s-.72,s-.35]])for(const j of [0,2])block(f,i*s+c,i*s+d,walk+1.05+j*.32,walk+1.05+(j+1)*.32,.03,-.57);block(f,i*s+.3,(i+1)*s-.3,walk+2,walk+2.1,.05,-.6);block(f,Math.max(0,i*s-.36),i*s+.36,walk+.93,walk+1.08,.03,-.57)}});if(batter)k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,l,foot,1.6,.02,-.1,batter));return f}
  /** A hut of oak posts under shingles; daub: which of its sides, 0 south, 1 east, 2 north, 3 west, have low walls. */
  const hut=(x,z,turn,l,w,eave,rise,{daub=[],hip=0,full=false,ink=SHINGLE,base}={})=>{const g=base??ground(x,z),V=turned(x,z,turn),fs=[V.F(-l/2,w/2,l/2,w/2),V.F(l/2,w/2,l/2,-w/2),V.F(l/2,-w/2,-l/2,-w/2),V.F(-l/2,-w/2,-l/2,w/2)];wood(()=>{for(const f of fs){const n=Math.max(1,Math.round(f.long/2.6));for(let i=0;i<n;i++){const p=(h,u=0)=>at3(f,i*f.long/n+u,-.1,g+h);k.beam(p(-.4),p(eave),.2);k.beam(p(eave-.9),p(eave-.05,.8),.12);if(i)k.beam(p(eave-.9),p(eave-.05,-.8),.12)}k.beam(at3(f,0,-.1,g+eave),at3(f,f.long,-.1,g+eave),.2)}},'#7f6a50')
    k.using({ink:DAUB,kind:PLASTER},()=>{for(const i of daub){const f=fs[i],n=Math.max(1,Math.round(f.long/2.6)),s=f.long/n;for(let j=0;j<n;j++)if(!(i%2===0&&j===Math.floor(n/2)))block(f,j*s+.1,(j+1)*s-.1,g-.3,g+(full||(j+i)%3===0?eave-.1:1.25),.0,-.2)}});k.using({ink,kind:WOOD},()=>k.roof(frame(x,z,turn),l,w,g+eave,rise,{over:.55,hip,ends:[0,0]}));return {V,g}}
  /** A crane with two wheels that men tread, in a cage of beams; jib: where it points to on the compass. */
  const crane=(x,z,y,turn,jib,{mast=true}={})=>{const V=turned(x,z,turn),p=(u,h,v)=>{const [a,b]=V.P(u,v);return [a,y+h,b]};wood(()=>{const a=2.1,b=1.9,h=4.3;for(const s of [-1,1])for(const e of [-1,1]){k.beam(p(s*a,-.1,e*b),p(s*a,h+.3,e*b),.24);k.beam(p(s*a,h-1.1,e*b),p(s*(a-1.1),h,e*b),.14);k.beam(p(s*a,h-1.1,e*b),p(s*a,h,e*(b-1)),.14);k.beam(p(s*a,.1,e*b),p(s*(a-1.1),1.2,e*b),.14)}
      for(const y1 of [0,h]){for(const e of [-1,1]){k.beam(p(-a-.3,y1,e*b),p(a+.3,y1,e*b),.24);k.beam(p(e*a,y1,-b-.3),p(e*a,y1,b+.3),.24)}}for(let i=0;i<9;i++)k.beam(p(-a+i*a/4,.1,-b),p(-a+i*a/4,.1,b),.48,.08);for(const e of [-1,1]){k.beam(p(-a,1,e*b),p(a,1,e*b),.09);k.beam(p(e*a,1,-b),p(e*a,1,b),.09)}
      for(const s of [-1,1])for(let i=0;i<8;i++)k.beam(p(-a+.2+i*a/3.8,h+.2,s*.35),p(-a+.2+i*a/3.8,h+.75,s*(b+.35)),.42,.06)
      wheel(p,2.15)})
    if(mast)wood(()=>{const j=jib/57.2958,d=[Math.sin(j),-Math.cos(j)],[a,b]=V.P(0,0),q=(l,h)=>[a+d[0]*l,y+h,b+d[1]*l];k.beam(q(0,3.6),q(0,9.3),.26);for(const e of [-.14,.14]){const n=[-d[1]*e,d[0]*e],r=(l,h)=>{const c=q(l,h);return [c[0]+n[0],c[1],c[2]+n[1]]};k.beam(r(.1,4.6),r(5.1,10),.15);k.beam(r(-1.5,5.6),r(5.3,10.1),.13)}for(let i=0;i<9;i++){const c=q(.4+i*.55,5+i*.58);k.beam([c[0]+d[1]*.35,c[1],c[2]-d[0]*.35],[c[0]-d[1]*.35,c[1],c[2]+d[0]*.35],.05)}for(let i=0;i<8;i++){const c=q(0,5+i*.55);k.beam([c[0]+d[1]*.3,c[1],c[2]-d[0]*.3],[c[0]-d[1]*.3,c[1],c[2]+d[0]*.3],.05)}
      for(const e of [4.85,5.2])k.beam(q(e,10),q(e,e<5?1.6:-1.2),.04);k.beam(q(5.2,-1.2),q(5.2,-1.7),.5,.4);k.beam(q(5.2,10),q(0,9.2),.03)},'#a29a8c')}
  /** The two tread wheels with their axle. */
  const wheel=(p,c,r=1.62)=>{const n=18;for(const v of [-1,1]){const e=(i,q,o)=>p(Math.cos(i/n*6.2832)*q,c+Math.sin(i/n*6.2832)*q,v*.95+o);for(let i=0;i<n;i++){k.quad(e(i,r,-.5),e(i+1,r,-.5),e(i+1,r,.5),e(i,r,.5));k.quad(e(i,r,.5),e(i+1,r,.5),e(i+1,r,-.5),e(i,r,-.5));for(const o of [-.5,.5])k.beam(e(i,r-.08,o),e(i+1,r-.08,o),.09,.22)}for(const o of [-.45,.45])for(const d of [-.3,.3])for(const t of [0,1]){const g=(s)=>t?p(d,c+s*r*.96,v*.95+o):p(s*r*.96,c+d,v*.95+o);k.beam(g(-1),g(1),.1)}}k.beam(p(0,c,-1.8),p(0,c,1.8),.32)}
  /** A pointed window of two lights with a pale frame. */
  const twin=(f,u,y,{w=.5,h=1.5}={})=>{const all=2*w+.2,open=m.lights(f,u,y,{n:2,w,h,gap:.2,kind:'rect',over:false,sill:false,back:'pane',deep:.35});loose(PALE,PLAIN,()=>{for(const e of [-1,1]){block(f,u+e*(all/2+.17)-.17,u+e*(all/2+.17)+.17,y,y+h,.05);for(let i=0;i<4;i+=2)block(f,u+e*(all/2+.5)-.2,u+e*(all/2+.5)+.2,y+.1+i*.42,y+.5+i*.42,.03)}block(f,u-.1,u+.1,y,y+h,.03,-.3);block(f,u-all/2-.5,u+all/2+.5,y-.28,y,.1)
      const r=all/2+.36,c=y+h,l=[];for(let i=0;i<=5;i++){const a=i/5;l.push([r*Math.cos(a*1.05),r*1.45*Math.sin(a*1.05)])}const e=r*Math.cos(1.05),right=l.map(([a,b])=>[a-e*(b/(r*1.45*Math.sin(1.05))),b]);k.polygon([...right,...[...right].reverse().slice(1).map(([a,b])=>[-a,b])].map(([a,b])=>at3(f,u+a,.05,c+b)));for(let i=0;i<5;i++)for(const s of [-1,1])k.beam(at3(f,u+s*right[i][0],.06,c+right[i][1]),at3(f,u+s*right[i+1][0],.06,c+right[i+1][1]),.16,.12)});loose('#4a4238',GLASS,()=>{for(const [a,b] of [[0,.36],[0,.74],[-.19,.55],[.19,.55]])k.polygon(Array.from({length:8},(_,i)=>at3(f,u+a+Math.cos(i/8*6.2832)*.17,.065,y+h+b+Math.sin(i/8*6.2832)*.17)))});return open}
  /** A railing of posts and two rails over the ground. */
  const fence=(list,h=1,own)=>wood(()=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.round(l/1.9)),q=j=>{const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;return [x,own??ground(x,z),z]};for(let j=0;j<n;j++){const [c,d]=[q(j),q(j+1)];k.beam([c[0],c[1]-.3,c[2]],[c[0],c[1]+h+.12*chance(j,i),c[2]],.13);for(const r of [.5,.92])k.beam([c[0],c[1]+h*r,c[2]],[d[0],d[1]+h*r,d[2]],.09)}}})
  return {wood,tower,crown,rig,ringRig,lineRig,curtain,hut,crane,wheel,twin,fence}
}

/** The great round tower in the north-east. */
function great(k,m,o,R,t){
  const {block,loose}=m,x=11.6,z=-23.4,r=7,top=16.6
  k.using(story(['Great tower','Großer Turm'],['The largest of the towers. Its last storey is still open and covered with boards, a lead of oak runs around it.','Der größte der Türme. Sein oberstes Geschoss ist noch offen und mit Brettern gedeckt, ein Gerüst aus Eichenholz läuft ringsum.']),()=>{
    const slits=[[80,4,'slit'],[125,8.2,'slit'],[60,9,'slit'],[20,4.4,'slit'],[340,8.6,'slit'],[180,12.4,'slit'],[300,5,'slit'],[105,12.6,'slit'],[215,9.6,'slit',.7,1.2]];t.tower(x,z,r,-1.8,15.2,slits,{batter:.8,foot:3})
    R.wall(round(x,z,r,44),top,{inner:[round(x,z,r-1.6,28)],rag:.35,foot:15.1,step:1});k.using({ink:'#8b7a5f',kind:WOOD},()=>k.lid(round(x,z,r-1.5,28),15.25))
    k.using({ink:'#8f8b83',kind:WOOD},()=>{const n=16,p=(i,q,y)=>[x+Math.sin(i/n*6.2832)*q,y,z-Math.cos(i/n*6.2832)*q];for(let i=0;i<n;i++){o.up(p(i,r-.35,16.9),p(i+1,r-.35,16.9),[x-.5,20,z]);k.polygon([p(i+1,r-.35,16.9),p(i,r-.35,16.9),[x-.5,19.8,z]])}});t.wood(()=>{for(let i=0;i<16;i++){const a=i/16*6.2832;k.beam([x+Math.sin(a)*(r-.6),15.2,z-Math.cos(a)*(r-.6)],[x+Math.sin(a)*(r-.6),16.9,z-Math.cos(a)*(r-.6)],.16)}})
    t.ringRig(x,z,r,0,360,22,15.2,{out:1.4,high:2.3})
    // A privy of stone on the outside.
    const f=side(x,z,r-.1,52,1.7);k.using({ink:BROWN,kind:ASHLAR},()=>{k.solid([f.at(0,.95),f.at(1.7,.95),f.at(1.7,-.2),f.at(0,-.2)],8.4,11);for(const u of [.2,1.5])block(f,u-.2,u+.2,7.5,8.4,.9,-.1,.15)});loose(PALE,PLAIN,()=>{block(f,-.08,1.78,8.3,8.5,1);block(f,-.1,1.8,11,11.15,1.05)})
    // Door to the court.
    const d=side(x,z,r-.06,196,2);loose(PALE,PLAIN,()=>m.arch(d,1,COURT,COURT+1.9,.6,.3,.1,8));k.using({ink:'#6d5238',kind:WOOD,loose:true},()=>{block(d,.42,1.58,COURT,COURT+2,.03)})
  })
  k.using(story(['Oak gallery','Eichengalerie'],['The carpenters make this curved gallery of oak in 2026. It joins the walks on the east and north walls, so that visitors can go all the way around for the first time.','Die Zimmerleute bauen 2026 diese gebogene Galerie aus Eiche. Sie verbindet die Wehrgänge der Ost- und der Nordmauer, sodass Besucher zum ersten Mal ganz herumgehen können.']),()=>{const n=8;t.ringRig(x,z,r,150,222,n,8.3,{out:1.5,high:1.2,ink:FRESH});t.wood(()=>{const p=(i,q,y)=>{const a=(150+72*i/n)/57.2958;return [x+Math.sin(a)*(r+q),y,z-Math.cos(a)*(r+q)]};for(let i=0;i<=n;i+=2)k.beam(p(i,1.4,8.3),p(i,1.4,10.6),.16);for(let i=0;i<n;i++){k.beam(p(i,1.4,10.6),p(i+1,1.4,10.6),.16);o.up(p(i,0,11.3),p(i+1,0,11.3),p(i+1,1.75,10.55),p(i,1.75,10.55));k.quad(p(i,1.75,10.5),p(i+1,1.75,10.5),p(i+1,0,11.25),p(i,0,11.25));k.quad(p(i+1,1.75,10.5),p(i,1.75,10.5),p(i,0,11.25),p(i+1,0,11.25))}},FRESH)})
}

/** The lodging of the lord with its hall. */
function lodging(k,m,o,R,t){
  const {block,loose}=m,V=L,a=11.6,b=4.9,Y=10.7,top=15.9
  k.using(story(['Lord’s lodging','Wohnbau des Burgherrn'],['Hall and chamber lie on the upper floor under a roof of burnt tiles. In 2026 the joiners panel the ceiling of the lord’s chamber with oak and 2,000 nails, later it is to be painted.','Saal und Kammer liegen im Obergeschoss unter einem Dach aus gebrannten Ziegeln. 2026 täfeln die Tischler die Decke der Herrenkammer mit Eiche und 2000 Nägeln, später soll sie bemalt werden.']),()=>{
    const f=V.F(-a,b,a,b),e=V.F(a,b,a,-b),n=V.F(a,-b,-a,-b),w=V.F(-a,-b,-a,b),l=f.long,s=(g,u,y,q=.45,h=.5)=>{loose(PALE,PLAIN,()=>{for(const c of [-1,1])block(g,u+c*(q/2+.13)-.13,u+c*(q/2+.13)+.13,y-.05,y+h+.05,.03);block(g,u-q/2-.26,u+q/2+.26,y+h,y+h+.2,.03);block(g,u-q/2-.26,u+q/2+.26,y-.2,y,.03)});return [[g.at(u),y,'rect',q,h,.5,'dark']]}
    const open=[...t.twin(f,l-4,7),...t.twin(f,l-9.1,7),...t.twin(f,l-11.7,7),...t.twin(f,l-14.4,7),...s(f,l-8.8,4.6),...s(f,l-11.6,4.6),...s(f,l-15.4,4.6),...s(f,l-2.9,3.1,.8,1),[f.at(l-4.5),COURT,'rect',.95,2,.4,'door'],[f.at(1.5),6.05,'round',.95,2.2,.35,'door']],north=[3,8,13,18].map(u=>[n.at(u),6.6,'rect',.18,1.6,.7,'dark'])
    k.solid(V.box(-a,-b,a,b),-1.5,Y,{openings:[...open,...north]});loose(PALE,PLAIN,()=>{for(const c of [-1,1])block(f,l-4.5+c*.65-.17,l-4.5+c*.65+.17,COURT,COURT+2,.05);block(f,l-5.4,l-3.6,COURT+2,COURT+2.3,.05);m.arch(f,1.5,6.05,7.78,.48,.22,.06,8);block(f,0,l,Y-.28,Y-.05,.16)})
    for(const [g,u] of [[f,l],[f,0],[e,0],[w,0],[w,w.long],[n,l]])m.quoins(g,u,COURT-3,Y-.3,{w:.62,h:.42,out:.03,ink:'#cbb081'})
    // Gables of stone with a coping, the western one with a window of two lights.
    for(const [g,mid] of [[e,0],[w,1]]){m.gable(g,Y,top+.35,{thick:.7,cope:PALE,copeWide:.8});if(mid){t.twin(g,b,9.3,{w:.42,h:1.25}).forEach(([[x,z],y,,q,h])=>loose('#363e45',GLASS,()=>{const c=(x-g.at(0)[0])*g.d[0]+(z-g.at(0)[1])*g.d[1];k.quad(at3(g,c-q/2,.02,y),at3(g,c+q/2,.02,y),at3(g,c+q/2,.02,y+h),at3(g,c-q/2,.02,y+h))}))}else{loose(NIGHT,DARK,()=>k.quad(at3(g,b-.12,.02,12.4),at3(g,b+.12,.02,12.4),at3(g,b+.12,.02,13.4),at3(g,b-.12,.02,13.4)))}}
    o.hip(V.ring([[-a+.65,-b],[a-.65,-b],[a-.65,b],[-a+.65,b]]),V.P(-a+.65,0),V.P(a-.65,0),Y+.05,top,{over:.35,ink:OLD,kind:TILES,gables:[1,1],ridge:TILE})
    const [x,z]=V.P(a-5.3,-.2);k.using({ink:'#cfc3a4',kind:ASHLAR},()=>{k.box(frame(x,z,69),1,1,14.6,17);for(const p of [-1,1])for(const q of [-1,1]){const [c,d]=V.P(a-5.3+p*.38,-.2+q*.38);k.box(frame(c,d,69),.22,.22,17,17.5)}k.box(frame(x,z,69),1.25,1.25,17.5,17.68)})
    // Stair of stone up to the hall.
    k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(V.box(-a-.2,b-.05,-a+3,b+2.2),1,6,{openings:[[V.F(-a-.2,b+2.2,-a+3,b+2.2).at(1.6),COURT,'round',1.2,2,.9,'dark']]});const N=16;for(let i=0;i<N;i++)k.solid(V.box(-a+3+i*.33,b-.05,-a+3.34+i*.33,b+2.2),1,5.85-i*.235)});const c=V.F(-a-.2,b+2.2,-a+3,b+2.2);k.using({ink:STONE,kind:RUBBLE},()=>{block(c,0,3.2,5.95,6.8,0,-.35);for(let i=0;i<16;i++)block(c,3.2+i*.33,3.54+i*.33,5.6-i*.235,6.7-i*.235,0,-.35)});loose(PALE,PLAIN,()=>{m.arch(c,1.6,COURT,COURT+1.4,.62,.22,.05,8);block(c,-.05,3.25,6.8,6.95,.06,-.4)})
  })
}

/** Chapel tower, the lean-to beside it and its gallery. */
function chapel(k,m,o,R,t){
  const {block,loose}=m,x=-23.1,z=-7.7,r=4.6
  k.using(story(['Chapel tower','Kapellenturm'],['The chapel lies in the upper storey. Its wall paintings were finished for 2026 with Saint Francis and Hildegard of Bingen.','Im Obergeschoss liegt die Kapelle. Ihre Wandmalereien wurden für 2026 mit dem heiligen Franziskus und Hildegard von Bingen vollendet.']),()=>{
    t.tower(x,z,r,-1.6,15.9,[[255,10.2,'lancet',.55,2.5],[330,10.2,'lancet',.55,2.5],[40,10.4,'lancet',.55,2.4],[290,4,'slit'],[225,5,'slit'],[350,4.4,'slit'],[20,13.6,'slit',.3,.9]],{foot:2.6,ink:BROWN,batter:.7});loose('#bda06c',PLAIN,()=>k.cone(x,z,r+.1,r+.1,5.6,5.75,40));t.crown(x,z,r,15.9,17.2,21.9,{ink:BROWN})
  })
  k.using(story(['Kitchen roof','Dach neben der Kapelle'],['A low roof of new tiles fills the corner between tower and lodging. Above it a covered gallery of oak runs around the tower.','Ein niedriges Dach aus neuen Ziegeln füllt den Winkel zwischen Turm und Wohnbau. Darüber läuft eine gedeckte Galerie aus Eiche um den Turm.']),()=>{
    const Q=[[-20,-3.6],[-13.4,-4.6],[-15,-11.6],[-19.6,-11.8]];k.solid(Q,-1.4,5);const p=(x,y,z)=>[x,y,z];k.using({ink:'#bd8a63',kind:TILES},()=>o.up(p(-20.2,4.6,-3.1),p(-13.1,4.6,-4.1),p(-15.2,9.6,-10.6),p(-19.4,9.6,-10.6)));k.using({ink:BROWN,kind:RUBBLE},()=>{k.polygon([p(-13.3,4.5,-4.4),p(-15.1,5,-11.4),p(-15.1,9.5,-10.6)]);k.polygon([p(-15.1,9.5,-10.6),p(-15.1,5,-11.4),p(-13.3,4.5,-4.4)])})
    t.curtain([-15.2,-12.1],[-20,-12],8.6,{thick:1.4,ink:BROWN,batter:0,merlons:2})
    const n=6;t.ringRig(x,z,r,72,168,n,8.6,{out:1.4,high:1.2,ink:'#978872'});t.wood(()=>{const p=(i,q,y)=>{const a=(72+96*i/n)/57.2958;return [x+Math.sin(a)*(r+q),y,z-Math.cos(a)*(r+q)]};for(let i=0;i<=n;i+=2)k.beam(p(i,1.3,8.6),p(i,1.3,10.9),.17);for(let i=0;i<n;i++){const a=[p(i,0,11.6),p(i+1,0,11.6),p(i+1,1.8,10.8),p(i,1.8,10.8)];o.up(...a.map(q=>[q[0],q[1]+.04,q[2]]));k.quad(...a);k.quad(...a.reverse())}},'#7d7468')
  })
}

/** Curtain walls and corner towers. */
function walls(k,m,o,R,t){
  const {block,loose}=m
  k.using(story(['West and south walls','West- und Südmauer'],['These walls are finished up to their merlons. Their corners are of pale stone, the rest of brown stone.','Diese Mauern sind bis zu den Zinnen fertig. Die Ecken sind aus hellem Stein, der Rest aus braunem.']),()=>{
    t.curtain([-22.3,-4],[-21.3,18.4],7.3,{ink:BROWN});t.curtain([-15.6,21.6],[-4.2,19.4],7.3,{});const d=face([-19.1,17],[-19.9,-3]);t.fence([d.at(.5,.05),d.at(d.long-.5,.05)],1,7.3)
    // Wooden stair up to the walk.
    t.wood(()=>{const g=face([-18.4,4],[-19.1,-3]),p=(u,o,y)=>at3(g,u,o,y),n=20;for(let i=0;i<n;i++)k.beam(p(g.long*i/n,.1,COURT+(i+1)*5.1/n),p(g.long*i/n,1.2,COURT+(i+1)*5.1/n),.34,.07);for(const e of [.1,1.2]){k.beam(p(0,e,COURT),p(g.long,e,7.2),.1,.3);k.beam(p(0,e,COURT+1),p(g.long,e,8.2),.09)}for(const u of [2,4.2,6.6])for(const e of [.1,1.2])k.beam(p(u,e,COURT-.2),p(u,e,COURT+1+u*5/g.long),.13)})
  })
  k.using(story(['South-west tower','Südwestturm'],['Corner tower with long arrow slits. Photographs of 2025 show it finished under a pointed roof of wooden shingles.','Eckturm mit langen Schießscharten. Fotografien von 2025 zeigen ihn fertig unter einem spitzen Dach aus Holzschindeln.']),()=>{
    const [x,z,r]=[-18.6,21.9,3.9];t.tower(x,z,r,-1.8,12.6,[[180,3.2,'slit',.16,1.9],[250,3.6,'slit',.16,1.9],[215,8.4,'slit',.16,2.3],[165,8.6,'slit',.16,2.3],[280,8.4,'slit',.16,2.2],[20,8.2,'lancet',.8,2]],{foot:2.8});t.crown(x,z,r,12.6,13.9,17.6,{tile:SHINGLE,kind:WOOD,n:7})
  })
  k.using(story(['South-east tower','Südostturm'],['This tower has reached its first storeys. A roof of boards protects the masonry until the work goes on.','Von diesem Turm stehen die ersten Geschosse. Ein Dach aus Brettern schützt das Mauerwerk, bis weitergebaut wird.']),()=>{
    const [x,z,r]=[26,11,4.6];t.tower(x,z,r,-2.2,6.4,[[190,2.6,'slit',.16,1.7],[130,2.8,'slit',.16,1.7],[70,2.6,'slit',.16,1.7]],{foot:1.8});R.wall(round(x,z,r,36),7.6,{inner:[round(x,z,r-1.3,24)],rag:.4,foot:6.3,step:.9});t.ringRig(x,z,r,60,255,11,6.3,{high:1.9});k.using({ink:SHINGLE,kind:WOOD},()=>{const n=14;for(let i=0;i<n;i++){const p=(j,q,y)=>[x+Math.sin(j/n*6.2832)*q,y,z-Math.cos(j/n*6.2832)*q];o.up(p(i,r-.5,8.1),p(i+1,r-.5,8.1),[x,9.9,z]);k.polygon([p(i+1,r-.5,8.05),p(i,r-.5,8.05),[x,9.8,z]])}});t.wood(()=>{for(let i=0;i<7;i++){const a=i/7*6.2832;k.beam([x+Math.sin(a)*(r-.7),6.4,z-Math.cos(a)*(r-.7)],[x+Math.sin(a)*(r-.7),8.2,z-Math.cos(a)*(r-.7)],.16)}})
  })
  k.using(story(['East wall','Ostmauer'],['In 2026 the masons raise its walk and give it a breastwork with nine crenels. In 2023 it still ended in a broken slope.','2026 erhöhen die Maurer den Wehrgang und setzen ihm eine Brüstung mit neun Zinnenlücken auf. 2023 endete sie noch in einer Bruchkante.']),()=>{
    t.curtain([21.4,-1.6],[17.4,-16.2],8.2,{thick:2.4,merlons:6});const g=t.curtain([23.2,7.2],[21.4,-1.6],8.2,{thick:2.4,merlons:4,openings:f=>[[f.at(6),COURT+.3,'round',1.7,2.7,1.4,'door']]});loose(PALE,PLAIN,()=>m.arch(g,6,COURT+.3,COURT+2.15,.86,.32,.08,10));const h=face([19,-2],[20.8,6.8]);k.using({ink:'#6d5238',kind:WOOD,loose:true},()=>block(h,2,3.7,COURT,COURT+2.5,.04));loose(PALE,PLAIN,()=>m.arch(h,2.85,COURT,COURT+1.7,.86,.3,.07,10))
    const d=face([15,-15.4],[19,-2]);t.fence([d.at(1,.05),d.at(d.long,.05)],1,8.2);t.fence([h.at(0,.05),h.at(h.long,.05)],1,8.2)
  })
}

/** The gate between two towers, the building site of 2026, with the crane. */
function gate(k,m,o,R,t){
  const {block,loose}=m,V=G,P=V.P,D=(s,r,n=16)=>{const c=[s*5.8,1],l=[[c[0]-r,-4.4]];for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);l.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r])}l.push([c[0]+r,-4.4]);return V.ring(l)}
  k.using(story(['Gate between two towers','Tor zwischen zwei Türmen'],['The building site of 2026: the stonemasons raise the two towers, between them lies the room of the portcullis, which visitors can now enter.','Die Baustelle von 2026: Die Maurer ziehen die beiden Türme hoch, dazwischen liegt die Kammer des Fallgitters, die Besucher nun betreten können.']),()=>{
    for(const s of [-1,1]){const top=s<0?12.7:13.1,ring=D(s,4.1);R.wall(ring,top,{foot:-1.8,step:1,rag:.55,seed:s+3,inner:[D(s,2.7,10)],windows:[[...P(s*5.8,5.1),3.3,.18,1.9,'rect','dark'],[...P(s*8.6,4),3,.18,1.9,'rect','dark'],[...P(s*5.8+s*1.2,4.9),8,.18,1.7,'rect','dark'],[...P(s*9.9,.2),6.2,.18,1.7,'rect','dark'],[...P(s*5.8,-4.4),COURT,1,2.1,'rect','dark']]});k.using({ink:'#8b7a5f',kind:WOOD},()=>k.lid(D(s,2.8,10),11.4))
      // Foot of larger blocks.
      k.using({ink:FOOT,kind:ASHLAR},()=>{const N=18,p=(i,q,y)=>{const a=Math.PI*(1-i/N),[x,z]=P(s*5.8+Math.cos(a)*q,1+Math.sin(a)*q);return [x,y,z]};for(let i=0;i<N;i++)k.quad(p(i,4.8,-1.8),p(i+1,4.8,-1.8),p(i+1,4.12,3),p(i,4.12,3))})
      // The lead around the front of the tower.
      const n=9;t.rig((i,q)=>{const a=Math.PI*(1-i/n);return P(s*5.8+Math.cos(a)*(4.1+q),1+Math.sin(a)*(4.1+q))},n,11.7,{high:2.4});t.lineRig(V.F(s*5.8+4.1,-4.4,s*5.8-4.1,-4.4),4,11.3,{high:1.9})}
    // Passage with the vault, arches on both sides.
    const f=V.F(-1.75,2.4,1.75,2.4),b=V.F(1.75,-4.4,-1.75,-4.4);k.solid(V.box(-1.8,-4.4,1.8,2.4),-1.8,10.4,{openings:[[f.at(1.75),COURT,'pointed',2.9,5,3.45,'open'],[b.at(1.75),COURT,'round',2.9,4.6,3.45,'open']]});for(const [g,h] of [[f,2.9],[b,3.1]]){loose(PALE,PLAIN,()=>{m.arch(g,1.75,COURT,COURT+h,1.3,.42,.06,12)})}
    R.line(P(-1.8,1.9),P(1.8,1.9),.9,11.6,{foot:10.3,rag:.4,step:.7});block(f,.55,.7,COURT,8.6,-.5,-.6);loose('#6d5238',WOOD,()=>{const y=5.6;for(let i=0;i<7;i++)k.beam(at3(f,.45+i*.43,-.9,y+.1),at3(f,.45+i*.43,-.9,8.4),.1);for(let i=0;i<4;i++)k.beam(at3(f,.35,-.9,y+.4+i*.6),at3(f,3.15,-.9,y+.4+i*.6),.1)});t.lineRig(V.F(-1.7,2.4,1.7,2.4),2,10.6,{high:2});t.lineRig(V.F(1.7,-4.4,-1.7,-4.4),2,10.2,{high:1.9})
    // Awnings over the masons.
    for(const [s,ink] of [[-1,'#c9a86a'],[1,'#c0602f']])loose(ink,EARTH,()=>{const p=(u,v,y)=>{const [x,z]=P(s*5.8+u,v);return [x,y,z]},a=p(-1.8,-2.6,14.2),b=p(1.8,-2.9,14.4),c=p(1.6,.6,15.1),d=p(-1.7,.3,15.3);k.quad(a,b,c,d);k.quad(d,c,b,a)});t.wood(()=>{for(const s of [-1,1])for(const [u,v,y] of [[-1.8,-2.6,14.2],[1.8,-2.9,14.4],[1.6,.6,15.1],[-1.7,.3,15.3]]){const [x,z]=P(s*5.8+u,v);k.beam([x,11.4,z],[x,y,z],.1)}})
  })
  k.using(story(['Unfinished wall and crane','Unfertige Mauer und Kran'],['Two people walk inside the wheels of this crane and lift stone and mortar to the masons.','In den Rädern dieses Krans laufen zwei Menschen und heben so Stein und Mörtel zu den Maurern.']),()=>{
    const a=[13.4,18.6],b=[22.6,14.2],f=face(a,b);R.wall([f.at(0),f.at(f.long),f.at(f.long,-2.6),f.at(0,-2.6)],[[13.5,18,9.8],[17,16,9.2],[20,15,8.4],[22.6,14,7.2]],{foot:-1.8,rag:.5,step:.8,windows:[[...f.at(5.6),2,.18,1.6,'rect','dark']]});k.using({ink:FOOT,kind:ASHLAR},()=>block(f,0,f.long,-1.8,1.6,.02,-.1,.55));t.lineRig(f.part(7,f.long),2,6.9,{high:1.9})
    // The platform on struts before the wall and the crane on it.
    const c=f.at(4.2,-1),y=10;t.wood(()=>{const g=(u,o,y)=>at3(f,4.2+u,o-1,y);for(const u of [-2.3,-.8,.8,2.3]){k.beam(g(u,-2.6,y-.25),g(u,3.2,y-.25),.26);k.beam(g(u,1,6.6),g(u,3,y-.3),.2);k.beam(g(u,1,8.3),g(u,2,y-.3),.16)}for(const u of [-2.3,2.3])k.beam(g(u,1.15,6.4),g(u,1.15,y),.2);for(let i=0;i<13;i++)k.beam(g(-2.7,-2.6+i*.48,y-.08),g(2.7,-2.6+i*.48,y-.08),.46,.08)});t.crane(c[0]+f.n[0]*.4,c[1]+f.n[1]*.4,y,f.turn,262)
    // Ladder and a shed for wood in the court.
    t.wood(()=>{const p=(u,h,s)=>at3(f,u+s,-2.7-(1-h/7)*2,COURT+h);for(const s of [0,.5])k.beam(p(7.6,0,s),p(7.6,7,s),.09);for(let i=1;i<17;i++)k.beam(p(7.6,i*.42,0),p(7.6,i*.42,.5),.06)})
  })
  k.using({loose:true},()=>t.hut(17.6,7.4,99,5.4,3.6,2.6,1.7,{base:COURT}))
}

/** Bridges and railings. */
function ways(k,m,t,ground){
  k.using(story(['Bridge','Brücke'],['A bridge of oak on trestles leads over the ditch to the gate.','Eine Brücke aus Eichenholz auf Böcken führt über den Graben zum Tor.']),()=>{
    const V=G,p=(u,v,y)=>{const [x,z]=V.P(u,v);return [x,y,z]},y=COURT,e=13.5;t.wood(()=>{for(let i=0;i<28;i++)k.beam(p(-1.6,2+i*.42,y-.05),p(1.6,2+i*.42,y-.05),.39,.09);for(const u of [-1.35,0,1.35])k.beam(p(u,1.8,y-.28),p(u,e+.4,y-.28),.26,.34);for(const v of [5.6,9.6])for(const w of [-.6,.6]){for(const s of [-1,1]){k.beam(p(s*1.3,v+w,-1.6),p(s*1.3,v+w,y-.4),.24);k.beam(p(s*1.3,v+w,-1),p(-s*1.3,v+w,y-.6),.16)}k.beam(p(-1.7,v+w,y-.5),p(1.7,v+w,y-.5),.26);k.beam(p(-1.7,v+w,-1.1),p(1.7,v+w,-1.1),.22)}for(const s of [-1,1]){for(let i=0;i<7;i++){const v=2.7+i*1.8;k.beam(p(s*1.55,v,y-.4),p(s*1.6,v,y+1.15),.15)}for(const h of [.55,1.05])k.beam(p(s*1.58,2.6,y+h),p(s*1.58,e+.2,y+h),.1)}})
    const [a,b]=[V.P(-1.7,e+.2),V.P(1.7,e+.2)];t.fence([a,[6.2,38],[5,48],[1,58]]);t.fence([b,[10.2,38],[9,49],[5,59]])
  })
  t.fence([[23,-.6],[30,-3.6],[38,-7.2],[46,-12]]);t.fence([[23.6,1.6],[31,-1.2],[37,-4],[43,-4.4],[45.4,2],[46.6,20]]);t.fence([[-23.5,27],[-32,24],[-40,17],[-50,12]]);t.fence([[-25,28],[-10,28.6],[0,27.6]])
}

/** The huts of the trades in the clearing. */
function huts(k,m,t,ground){
  const {loose}=m
  k.using(story(['Workshops','Werkstätten'],['In huts of oak and daub around the castle work stonecutters, smiths, carpenters, tile makers and other trades. About 100 people are employed here, 45 of them as builders.','In Hütten aus Eiche und Lehm rings um die Burg arbeiten Steinmetze, Schmiede, Zimmerleute, Ziegler und andere Handwerker. Rund 100 Menschen sind hier beschäftigt, 45 davon als Bauleute.']),()=>{
    t.hut(-9.5,-34.4,0,11,5.4,2.9,2.7,{hip:2.8,daub:[0,1,2,3]});t.hut(-40.8,38.4,141,14.5,4.6,2.4,1.7,{daub:[2]});t.hut(-46,34,51,6,4,2.4,1.6);t.hut(-9.4,43.8,67,13.6,5,2.5,1.9,{daub:[0,3]});t.hut(-6.4,37.6,157,6,4,2.5,1.7)
    t.hut(20.4,46,4,9.2,4.6,2.6,1.6);t.hut(28.8,60.4,85,8.6,8.4,2.7,2.4,{daub:[1,2]});t.hut(31.6,87.4,4,16,8.6,2.9,3,{daub:[1]});t.hut(57.6,20,94,16.4,6,2.6,2.2,{hip:1.6,daub:[2]});t.hut(59.6,27,4,6,4.6,2.6,1.7);t.hut(57.8,29.6,94,12.4,3.6,2.4,1.5)
    t.hut(-82,42,176,16,4.4,2.5,1.7,{daub:[1]});t.hut(-88,60,80,16,4,2.5,1.6,{daub:[2]});t.hut(73,90,62,6.6,5,2.4,1.9,{hip:1.6,daub:[0,1,3]});t.hut(-4.6,-93.6,30,4,4,3.6,2,{hip:1.9,daub:[0,1,2,3],full:true});t.hut(2.4,-62.5,20,5.4,4,2.3,1.6)
    // The small roof at the west wall in the court and a shed for mortar at the foot of a tower.
    t.hut(-16.8,7.3,0,4.6,3.2,2.5,1.1,{base:COURT});t.hut(-14.4,25.6,80,5.4,2.6,2.2,.9)
  })
  // Oven of clay near the stonemasons.
  loose('#ddd2bd',PLASTER,()=>{const x=33,z=37,g=ground(x,z);k.cone(x,z,1.6,1.5,g-.2,g+.7,14);k.cone(x,z,1.5,.9,g+.7,g+1.5,14);k.cone(x,z,.9,.1,g+1.5,g+1.8,14)})
}

/** Stones, wood, the old tread wheel, a well and the quarry. */
function yard(k,m,R,t,ground){
  const {loose}=m
  k.using(story(['Quarry','Steinbruch'],['The stone for the walls is broken here, a few steps from the building site.','Der Stein für die Mauern wird hier gebrochen, wenige Schritte von der Baustelle.']),()=>{
    for(let i=0;i<90;i++){const a=chance(i,3)*Math.PI,r=(chance(i,7)+1)/2,x=-51+Math.cos(a)*r**.6*16,z=-24+Math.sin(a)*r**.6*17,g=ground(x,z),s=.35+(chance(i,11)+1)*.45;k.using({ink:['#a9713f','#94633c','#b98a55','#7d5a40'][i%4],kind:PLAIN},()=>R.crag(x,z,s*1.3,s,i*47,g-.3,g+s*(.5+.4*(chance(i,2)+1)/2),{n:6,rows:2,tip:.45}))}
  })
  k.using({ink:'#a07a52',kind:PLAIN},()=>{const heap=(x,z,n,w)=>{for(let i=0;i<n;i++){const a=x+chance(i,x)*w,b=z+chance(x,i)*w*.7,g=ground(a,b),s=.1+.07*(chance(i,z)+1);k.box(frame(a,b,i*37),s*2.4,s*1.7,g-.05,g+s*(1.2+(i%3)*.8))}};heap(14.6,21.4,26,1.8);heap(19.5,19.8,14,1.3);heap(-30,29.6,16,2.2);heap(17,1,14,1.6);heap(25,42,24,3);heap(-46,30,20,2.6)})
  t.wood(()=>{for(let i=0;i<22;i++){const x=17.5+chance(i,1)*1.8,z=11.4+chance(i,5)*1.2,a=chance(i,9);k.beam([x-1.3,COURT+.1+(i%4)*.16,z-a],[x+1.3,COURT+.1+(i%4)*.16,z+a],.16)}for(let i=0;i<9;i++){const x=-33+i*.36,g=ground(x,44);k.beam([x,g+.2,42],[x+.5,g+.2,47],.34)}},'#a58a66')
  // The first tread wheel stands on the ground before the chapel tower.
  k.using(story(['Old tread wheel','Altes Tretrad'],['Cranes with tread wheels like this one lift the loads on the site.','Kräne mit Treträdern wie diesem heben die Lasten auf der Baustelle.']),()=>{const x=-33.6,z=-1.6,g=ground(x,z),V=turned(x,z,120),p=(u,h,v)=>{const [a,b]=V.P(u,v);return [a,g+h,b]};t.wood(()=>{t.wheel(p,1.75,1.55);for(const v of [-1.8,1.8])for(const s of [-1,1])k.beam(p(s*1.4,0,v),p(0,2,v),.2);for(const v of [-1.8,1.8])k.beam(p(-1.8,.1,v),p(1.8,.1,v),.24);for(const u of [-1.6,1.6])k.beam(p(u,.1,-2),p(u,.1,2),.22)})})
  // Well in the court.
  {const x=-6.6,z=5.2,g=COURT;k.using({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,1.05,1,g-.2,g+.8,14));k.using({ink:NIGHT,kind:DARK},()=>k.lid(round(x,z,.72,14),g+.82));t.wood(()=>{for(const s of [-1,1]){k.beam([x+s*1.3,g,z],[x+s*1.3,g+2.3,z],.18);k.beam([x+s*1.3,g+1.4,z],[x+s*1.3,g+2.2,z+.8],.1);k.beam([x+s*1.3,g+1.4,z],[x+s*1.3,g+2.2,z-.8],.1)}k.beam([x-1.4,g+1.5,z],[x+1.4,g+1.5,z],.2)});k.using({ink:SHINGLE,kind:WOOD},()=>k.roof(frame(x,z,90),3,1.8,g+2.3,.9,{over:.25,ends:[0,0]}))}
  // Broom on the slopes in the east and south.
  k.using({ink:'#5c7238',kind:LEAVES},()=>{for(let i=0;i<70;i++){const [x0,z0,w,d]=[[30,-16,6,14],[36,14,6,12],[27,32,6,5],[13.5,38,2.4,9],[1.4,42,2.4,9]][i%5],x=x0+chance(i,4)*w,z=z0+chance(i,6)*d,g=ground(x,z),s=.7+.35*(chance(i,8)+1);k.cone(x,z,s*.8,s*1.15,g-.2,g+s*.7,7,{over:false,under:false});k.cone(x,z,s*1.15,s*.25,g+s*.7,g+s*1.7,7,{under:false})}})
}

const y=(x,h,z)=>[x,h,z]
export const castle=surveyed({
  id:'guedelon',name:['Guédelon Castle','Burg Guédelon'],place:['Treigny, Burgundy, France','Treigny, Burgund, Frankreich'],spot:[3.15549,47.58367],zero:257,survey:230,office:'fr',soil:{uGrass:'#647a40',uDry:'#8f8c52',uSoil:'#a98a5c',uRock:'#a98560',uTree:'#3a5230',uPath:'#d2ab70'},park:85,reach:200,woods:[190,.05],themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf([[[-66,-36],[-30,-52],[-14,-46],[-4,-42],[24,-38],[40,-40],[48,-14],[50,6],[48,34],[26,34],[24,52],[14,34],[-2,32],[-4,60],[-50,52],[-66,20]],[[14,40],[25,40],[25,53],[14,53]]]),
  level:[[[[-19.6,-4],[-13.4,-4.4],[8.8,-11.6],[12,-16.6],[15.4,-15.4],[19.4,-2],[21,6.4],[20.4,11.6],[12.6,15],[3,16],[-15,18.6],[-18.8,17]],COURT]],
  look:{loose:true,wall:['#d8ccb4',6],trim:'#d5c6a6',windows:{wide:1.2,high:1.4,every:7,story:3.2},parts:[]},
  more,
  about:['The ground, the trees, the outline of the castle and the heights of the great tower, the lodging, the chapel tower and the west side come from the laser survey of the French mapping agency. That survey is some years old, and the work goes on. The roof of the south-west tower and the gate follow photographs of 2025 and 2026, the walk on the east wall and the gallery at the great tower are drawn finished, as the builders planned them in March 2026. No photograph of them was found. Their exact form and height are estimated, and so are the tower tops, the scaffolds and the crane, whose parts are moved again and again. The huts stand where the aerial picture shows them, their walls are simplified. The inside is not shown.','Gelände, Bäume, der Umriss der Burg und die Höhen von großem Turm, Wohnbau, Kapellenturm und Westseite stammen aus der Laservermessung des französischen Kartenamts. Sie ist einige Jahre alt, und der Bau geht weiter. Das Dach des Südwestturms und das Tor folgen Fotografien von 2025 und 2026, der Wehrgang der Ostmauer und die Galerie am großen Turm sind fertig gezeichnet, wie die Bauleute sie im März 2026 planten. Eine Fotografie davon fand sich nicht. Ihre genaue Form und Höhe sind geschätzt, ebenso die Turmkronen, die Gerüste und der Kran, deren Teile immer wieder versetzt werden. Die Hütten stehen dort, wo das Luftbild sie zeigt, ihre Wände sind vereinfacht. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['2026, still being built','2026, noch im Bau'],['The gate between two towers is growing, the east wall gets its walk, and visitors are to go around the whole castle on the walls.','Das Tor zwischen zwei Türmen wächst, die Ostmauer bekommt ihren Wehrgang, und Besucher sollen auf den Mauern um die ganze Burg gehen können.']]],
  home:[y(1,6,-1),212,24,92],cover:[y(1,6,-1),212,22,84],mini:{view:[y(1,6,-1),212,24,92],foot:-.5},table:[1,-2,44,212],
  sights:[[['Gate with crane','Tor mit Kran'],y(7,7,19),190,5,44],[['Great tower','Großer Turm'],y(9,9,-18),110,6,52],[['Lord’s lodging','Wohnbau des Burgherrn'],y(-1.4,6.6,-9),165,3,23],[['Chapel tower','Kapellenturm'],y(-23,10,-5),255,3,38],[['West wall and corner tower','Westmauer und Eckturm'],y(-19,8,14),232,3,46],[['Tread wheel crane','Tretradkran'],y(18,13,16),165,8,20],[['The court','Der Hof'],y(5,5.5,2),262,22,36],[['East wall','Ostmauer'],y(20,6,-3),75,10,40],[['Workshops','Werkstätten'],y(-9.5,2.5,-34),305,14,30],[['From above','Von oben'],y(0,2,0),200,54,130]],
  story:[['Work began in 1997 in a forest beside a quarry. The plan is a castle of the 13th century, built with the techniques of that time. Stone, wood, sand, earth and water come from the site itself.','Der Bau begann 1997 in einem Wald neben einem Steinbruch. Geplant ist eine Burg des 13. Jahrhunderts, gebaut mit den Techniken dieser Zeit. Stein, Holz, Sand, Erde und Wasser kommen vom Gelände selbst.'],
    ['About 100 people work here today, 45 of them as builders. In 2026 the stonemasons raise the gate between two towers, and the room of its portcullis is open to visitors.','Heute sind hier rund 100 Menschen beschäftigt, 45 davon als Bauleute. 2026 mauern sie am Tor zwischen zwei Türmen, die Kammer des Fallgitters ist für Besucher geöffnet.'],
    ['In the season of 2026 the east wall gets a breastwork with nine crenels. A curved gallery of oak is to join it to the north wall. The paintings in the chapel are finished.','In der Saison 2026 bekommt die Ostmauer eine Brüstung mit neun Zinnenlücken. Eine gebogene Galerie aus Eiche soll sie mit der Nordmauer verbinden. Die Malereien der Kapelle sind vollendet.']],
  sources:[['Guédelon: Communiqué, March 2026','https://www.guedelon.fr/wp-content/uploads/2026/04/GUEDELON-communique-2026-03-v5.pdf'],['Mes Infos, 4 May 2026: Le chantier du château de Guédelon','https://mesinfos.fr/89520-treigny/le-chantier-du-chateau-de-guedelon-rouvert-au-public-pour-2026-243764.html']]
})
