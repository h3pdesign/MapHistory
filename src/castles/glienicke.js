import {onPaving,pave,PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,front,leaves,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,DARK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,TILES,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs; outlines, eaves and ground after the official survey of Berlin. Every house has axes of its own:
// u along its main front from the middle, v out of it. Heights are metres over 30.
const plot=(ox,oz,C,S)=>{
  const L=(u,v)=>[ox+u*C+v*S,oz-u*S+v*C],own=(x,z)=>[(x-ox)*C-(z-oz)*S,(x-ox)*S+(z-oz)*C]
  // A face looking n (back), s (front), e or w, from a to b along the front or the depth, at c on the other axis. of: its own metres for a place.
  const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
  return {L,own,W,box:(a,b,c,d)=>[L(a,d),L(b,d),L(b,c),L(a,c)],at:(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}}
}
const M=plot(8.6,6.55,.8495,.5275),K=plot(-8.25,-28.3,.82,.574),Q=plot(-160.6,-97.15,.517,.856),N=plot(-53.7,44.45,.1395,.99),B=plot(22.4,45.1,.8495,.5275)
const CREAM='#ece0bd',TRIM='#e6d8b0',PALE='#efe9da',GREEN='#1f5a49',ZINC='#9ba5a6',STONE='#cdbb98',RED='#cfb08c',JOINT='#d3c69f',GOLD='#e6b53a',VINE='#53753a',TRELLIS='#47776b',BAR='#eceae2',LAWN='#6d8d45',SAND='#cbb79a'
/** Ground taken by the houses drawn here: the measured ones there are left out. */
const TAKEN=[[M,-22.5,25,-38,3],[K,-26.2,26.2,-10.8,3.4],[K,-14.5,-9,-14.6,-9],[Q,-9,9,-8,2],[N,-6,6,-7,1.5]],taken=(x,z,m=0)=>TAKEN.some(([P,a,b,c,d])=>{const [u,v]=P.own(x,z);return u>a-m&&u<b+m&&v>c-m&&v<d+m})
const centre=b=>[0,1].map(i=>b.foot[0].reduce((s,q)=>s+q[i],0)/b.foot[0].length),hidden=b=>{const [x,z]=centre(b);return [[95.4,48.2,3],[64,99,6],[106.5,20,4],[-107.9,-111.9,3]].some(([a,c,r])=>Math.hypot(x-a,z-c)<r)}
const px=list=>list.map(([a,b])=>[a*.13-65,b*.13-55])
/** A path of width w along places, as a ring. */
const way=(p,w)=>{const side=s=>p.map(([x,z],i)=>{const [a,b]=p[Math.max(0,i-1)],[c,d]=p[Math.min(p.length-1,i+1)],l=Math.hypot(c-a,d-b)||1;return [x+(d-b)/l*s*w/2,z-(c-a)/l*s*w/2]});return [...side(1),...side(-1).reverse()]}
const PATHS=[way(px([[20,130],[100,220],[180,300],[240,312],[285,360],[345,480],[410,585]]),3.2),way(px([[410,585],[330,580],[240,592],[150,640],[95,690],[130,740],[250,790],[420,830],[530,836],[606,800]]),2.8),[[-22,1],[-16,.4],[-3,.4],[4,2],[1,5],[-3,8],[-8,7],[-15,4]].map(q=>M.L(...q)),
  way([M.L(-5,4),M.L(-3,12),M.L(-1.5,20),B.L(.3,-15),B.L(0,-7)],3),way(px([[570,520],[640,505],[740,515],[830,600],[860,645],[800,680],[725,705]]),2.5),way(px([[560,-40],[600,60],[650,130],[720,230],[800,310],[870,440],[940,560],[1010,680]]),8),way(px([[790,330],[880,360],[1010,410]]),5),way(px([[530,840],[700,870],[860,890],[960,872],[990,838],[962,790],[925,745]]),2.4),
  [[-10,1],[9,1],[11,4],[8,7],[3,6],[-3,7],[-9,9]].map(q=>Q.L(...q)),way([Q.L(9,5),Q.L(14,12),Q.L(24,24),Q.L(48,38)],3),way([Q.L(-8,7),Q.L(-16,13),Q.L(-24,26),Q.L(-26,50)],3)]

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>{const [u,v]=M.own(x,z),[a,b]=B.own(x,z),[c,d]=Q.own(x,z);return !taken(x,z,2)&&!(u>18&&u<52&&v>-34&&v<-4)&&!(Math.abs(a)<12&&b>-14&&b<22)&&!(u>-20&&u<8&&v>0&&v<26)&&!(Math.abs(c)<29&&d>-14&&d<20)&&!(u<-21&&u>-60&&v>-26&&v<6)})
  // Leafless shrubs passed for gravel in the aerial picture: lawns first, then the paths.
  const paved=data.around.paved,e=SIDE/PAVED;if(paved)for(let x=-190;x<40;x+=e)for(let z=-130;z<48+(x+65)*.15;z+=e){const [u,v]=M.own(x,z),[a,b]=Q.own(x,z);if(v>0&&x>-65&&u<25||u<-22&&v>-26&&x>-65||a>-31&&a<34&&b>0&&b<32)paved[Math.floor((z/SIDE+.5)*PAVED)*PAVED+Math.floor((x/SIDE+.5)*PAVED)]=0}
  for(const r of PATHS)pave(data,r)
  // The survey was flown without leaves and missed the trees of the park: they are set here, thin on the lawns, dense on the hills and the bank.
  const lakes=data.around.areas.filter(a=>a[0]===1).map(a=>a[1][0]),noise=(i,j)=>{const t=Math.sin(i*127.1+j*311.7)*43758.5453;return t-Math.floor(t)},clear=castle.clear
  for(let i=-20;i<=20;i++)for(let j=-20;j<=20;j++){const x=i*12+noise(i,j)*10-5,z=j*12+noise(j,i+50)*10-5,open=x>-150&&x<-52&&z>-78&&z<75||x<=-52&&z>=40,dense=open?.06:x>18&&z<20?.8:z<-90||x<-150?.72:.5
    if(Math.abs(x)>244||Math.abs(z)>244||noise(i+9,j+9)>dense||clear(x,z)||onPaving(data.around.paved,x,z)||lakes.some(r=>within(r,x,z))||ground(x,z)<1.9||data.some(b=>b.foot[0]?.some(q=>Math.hypot(q[0]-x,q[1]-z)<6)))continue
    p.tree(x,z,{kind:noise(i,j+70)<.1?'fir':'round',h:10+noise(i+3,j)*9,ink:['#4d6635','#5c7340','#435b2f','#677c46'][(i*3+j*5+200)%4]})}
  const m=carpenter(k,{stone:PALE,trim:TRIM,roof:ZINC,dark:'#3b3a38'}),{loose,block,arch,balustrade,figure,vase}=m
  const {u,item,roof,some,wall:plain}=scrollwork(k,m,ground,{wall:CREAM,trim:TRIM,tile:'#a85f45',slate:ZINC,pale:[TRIM]})
  /** A plastered wall with the fine joints of cut stone, left out at its openings. */
  const wall=(f,y1,ops=[],{y0=5.2,...o}={})=>{
    plain(f,y1,ops,o);const [x0,z0]=f.at(0),holes=ops.map(([[x,z],y,,w,h])=>[(x-x0)*f.d[0]+(z-z0)*f.d[1],w/2+.02,y,y+h]),free=(a,b,y,t)=>!holes.some(([c,w,p,q])=>b>c-w&&a<c+w&&t>p&&y<q),flat=(a,b,y,t)=>k.quad(spot(f,a,.006,y),spot(f,b,.006,y),spot(f,b,.006,t),spot(f,a,.006,t))
    loose(JOINT,PLAIN,()=>{for(let y=y0,i=0;y<y1-.2;y+=.52,i++){let a=0;for(const [c,w] of [...holes.filter(q=>y+.03>q[2]&&y<q[3]).sort((p,q)=>p[0]-q[0]),[f.long+9,9]]){if(c-w>a)flat(a,c-w,y,y+.028);a=c+w}for(let c=.5+(i%2)*.8;c<f.long-.2;c+=1.6)if(free(c,c+.03,y,y+.52))flat(c,c+.028,y,y+.52)}})}
  const solid=(ring,a,b,ink,kind=PLAIN)=>loose(ink,kind,()=>k.solid(ring,a,b)),post=(P,a,b,s,y0,y1,ink=PALE,kind=PLAIN)=>solid(P.box(a-s,a+s,b-s,b+s),y0,y1,ink,kind)
  /** A round body along places [x, y, z, radius]. */
  const tube=(pts,n=6)=>{const m=pts.length,rings=pts.map(([x,y,z,r],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(m-1,i+1)],d=[0,1,2].map(j=>b[j]-a[j]),l=Math.hypot(...d)||1,w=d.map(v=>v/l),f=Math.hypot(w[0],w[2]),s=f>.05?[-w[2]/f,0,w[0]/f]:[1,0,0],t=[s[1]*w[2]-s[2]*w[1],s[2]*w[0]-s[0]*w[2],s[0]*w[1]-s[1]*w[0]];return Array.from({length:n},(_,q)=>{const e=q*6.2832/n,v=s.map((g,j)=>g*Math.cos(e)+t[j]*Math.sin(e));return [[x+v[0]*r,y+v[1]*r,z+v[2]*r],v]})})
    for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const A=rings[i],C=rings[i+1],e=(j+1)%n;k.quad(A[e][0],A[j][0],C[j][0],C[e][0],[[0,0],[0,.1],[.1,.1],[.1,0]],[A[e][1],A[j][1],C[j][1],C[e][1]])}
    if(pts[0][3]>.03)k.polygon(rings[0].map(v=>v[0]));if(pts[m-1][3]>.03)k.polygon(rings[m-1].map(v=>v[0]).reverse())}
  /** Leaves over a face between two places and heights. */
  const ivy=(f,a,b,y0,y1,n,ink=VINE)=>loose(ink,LEAVES,()=>{for(let i=0;i<n;i++)leaves(k,f,a+(b-a)*((i*.618)%1),y0+(y1-y0)*((i*.414+.2)%1),i)})
  /** A straight hood over a window, with its frame. */
  const hood=(f,c,y,w)=>loose(TRIM,PLAIN,()=>{block(f,c-w/2-.32,c+w/2+.32,y+.28,y+.4,.2);block(f,c-w/2-.42,c+w/2+.42,y+.4,y+.52,.32)})
  /** A leaf of a shutter with its slats. */
  const leaf=(f,a,b,y0,y1,o=.1)=>{loose(GREEN,WOOD,()=>block(f,a,b,y0,y1,o,.02));loose('#174638',PLAIN,()=>{for(let y=y0+.2;y<y1-.15;y+=.22)block(f,a+.07,b-.07,y,y+.05,o+.012,o)})}
  /** A window with green shutters: open, or shut; blind: a slatted panel over its upper part. */
  const bay=(f,c,y,w,h,{shut=false,blind=0,top=true,rows=4}={})=>{
    if(top)hood(f,c,y+h,w);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.08)-.08,c+s*(w/2+.08)+.08,y,y+h+.16,.05);block(f,c-w/2-.16,c+w/2+.16,y+h,y+h+.16,.05)})
    if(shut){for(const s of [-1,1])leaf(f,c+s*w/4-w/4+.02,c+s*w/4+w/4-.02,y+.04,y+h-.02,.04);loose('#2f3a36',DARK,()=>block(f,c-w/2,c+w/2,y,y+h,.015));return []}
    for(const s of [-1,1])leaf(f,c+s*(w*.76+.12)-w*.26,c+s*(w*.76+.12)+w*.26,y+.02,y+h-blind-.02);if(blind)leaf(f,c-w/2,c+w/2,y+h-blind,y+h,.07);return some(f,[[c,y,w,h]],{bars:[2,rows,BAR],ink:BAR,frame:.08,deep:.24})}
  /** A plain window of the ground floor, or a walled up one. */
  const low=(f,c,y=6.3,w=1.05,h=1.75,blind)=>{loose(TRIM,PLAIN,()=>block(f,c-w/2-.12,c+w/2+.12,y-.14,y,.12));return blind?(loose(TRIM,PLAIN,()=>block(f,c-w/2,c+w/2,y,y+h,.02)),[]):some(f,[[c,y,w,h]],{bars:[2,3,BAR],ink:BAR,frame:.08,deep:.28})}
  const twin=(f,c,y=10.9,h=1.15)=>{loose(TRIM,PLAIN,()=>block(f,c-.85,c+.85,y-.14,y,.1));return some(f,[[c-.4,y,.5,h],[c+.4,y,.5,h]],{bars:[1,2,BAR],ink:TRIM,frame:.08,deep:.2})}
  const line=(f,y,h=.2,o=.1)=>loose(TRIM,PLAIN,()=>block(f,-o,f.long+o,y,y+h,o))
  const cornice=(f,y,o=.42)=>loose(TRIM,PLAIN,()=>{block(f,-.05,f.long+.05,y-.42,y-.3,.07);block(f,-o*.4,f.long+o*.4,y-.3,y-.12,o*.45);block(f,-o,f.long+o,y-.12,y+.06,o)})
  /** An iron railing along a face. */
  const rail=(f,a,b,y,o=0,h=.95)=>loose('#2c3a36',IRON,()=>{const n=Math.max(2,Math.round((b-a)/.17));for(const t of [.06,h])k.beam(spot(f,a,o,y+t),spot(f,b,o,y+t),.05,.05);for(let i=0;i<=n;i++){const c=a+(b-a)*i/n;block(f,c-.014,c+.014,y+.06,y+h,o+.014,o-.014)}})
  const dish=(P,a,b,y,s=1)=>{const [x,z]=P.L(a,b);loose('#57534c',IRON,()=>{k.cone(x,z,.16*s,.1*s,y,y+.32*s,8);k.cone(x,z,.1*s,.52*s,y+.32*s,y+.5*s,12);k.cone(x,z,.52*s,.3*s,y+.5*s,y+.58*s,12)})}
  /** A round fluted column or a square post with base and capital. */
  const column=(P,a,b,y0,y1,r)=>{const [x,z]=P.L(a,b);loose(PALE,PLAIN,()=>{k.cone(x,z,r*1.3,r*1.25,y0,y0+r*.5,10);k.cone(x,z,r*1.08,r*.88,y0+r*.5,y1-r*.9,12);k.cone(x,z,r*.92,r*1.35,y1-r*.9,y1-r*.4,10);k.solid(P.box(a-r*1.35,a+r*1.35,b-r*1.35,b+r*1.35),y1-r*.4,y1)});loose('#d5ccb8',PLAIN,()=>{for(let i=0;i<10;i++){const t=i/10*6.283,[c,d]=[Math.cos(t),Math.sin(t)];k.beam([x+c*r*1.05,y0+r*.5,z+d*r*1.05],[x+c*r*.86,y1-r*.95,z+d*r*.86],r*.16,.02)}})}
  const T=14.6,E=13.35,F1=8.7
  // Small houses under trees: the survey gives them the height of the crowns, so they are drawn low here.
  for(const b of data)if(b.foot[0]&&hidden(b)){const r=b.foot[0].map(q=>[q[0],q[1]]),y=Math.min(...r.map(q=>ground(...q)));u({ink:CREAM,kind:PLASTER,loose:true},()=>k.solid(r,y-.5,y+3.6));u({ink:ZINC,kind:SLATE,loose:true},()=>k.solid(r,y+3.6,y+3.85))}

  item(['Palace','Schloss'],['Karl Friedrich Schinkel turned the old manor house into a classical villa for Prince Carl of Prussia between 1825 and 1827.','Karl Friedrich Schinkel baute das alte Gutshaus zwischen 1825 und 1827 für Prinz Carl von Preußen zur klassizistischen Villa um.'],palace)
  item(['Lion Fountain','Löwenfontäne'],['Two gilded lions spout water into the round basin. The fountain on the axis of the palace was finished in 1838.','Zwei vergoldete Löwen speien Wasser in das runde Becken. Der Brunnen auf der Achse des Schlosses wurde 1838 fertig.'],fountain)
  item(['Tower','Turm'],['The tower was added in 1832.','Der Turm kam 1832 dazu.'],tower)
  item(['Court wing','Hofflügel'],['The long wing closes the garden court towards the north. Round reliefs hang between its windows.','Der lange Flügel schließt den Gartenhof nach Norden. Zwischen den Fenstern hängen runde Reliefs.'],wing)
  item(['Garden court','Gartenhof'],['Trellised walks with climbing plants run along the walls, where Prince Carl had fragments of ancient sculptures set into the plaster.','An den Wänden laufen berankte Laubengänge entlang. Hier ließ Prinz Carl Bruchstücke antiker Skulpturen in den Putz einfügen.'],court)
  item(['Casino','Casino'],['Schinkel’s first building in Glienicke, of 1824: an old billiard house became an Italian villa above the lake, with long pergolas on both sides.','Schinkels erster Bau in Glienicke von 1824: Aus einem alten Billardhaus wurde eine italienische Villa über dem See, mit langen Pergolen an beiden Seiten.'],casino)
  item(['Little Curiosity','Kleine Neugierde'],['Schinkel gave the little pavilion at the edge of the park its classical form.','Schinkel gab dem kleinen Pavillon am Rand des Parks seine klassizistische Gestalt.'],curiosity)
  item(['Stibadium','Stibadium'],['A half-round covered bench beside the Lion Fountain.','Eine halbrunde überdachte Bank neben der Löwenfontäne.'],bench)

  function palace(){
    const S=M.W('s',-21.9,5.5,0),W=M.W('w',-29.8,0,-21.9),X=-8.1
    // Garden front: three tall windows between pillars over the porch, two windows and one with a balcony on both sides.
    const s=q=>S.of(X+q),flank=[-7.4,-4.95,4.95,7.4],c=s(0)
    wall(S,13.9,[...flank.flatMap(q=>bay(S,s(q),F1,1.15,3.05,{blind:.55})),...bay(S,s(11.4),F1,1.15,3.05,{blind:.55}),...bay(S,s(-11.4),F1,1.15,3.05,{shut:true}),...flank.flatMap(q=>low(S,s(q))),...low(S,s(11.4)),...low(S,s(-11.4),6.3,1.05,1.75,true),...[-1.95,0,1.95].flatMap(q=>some(S,[[s(q),F1,1.25,3.9]],{bars:[2,5,BAR],ink:BAR,frame:.08,deep:.34}))])
    loose(TRIM,PLAIN,()=>{for(const q of [-3.35,-.97,.97,3.35]){const w=Math.abs(q)>2?.36:.24;block(S,s(q)-w,s(q)+w,F1,12.65,.26);block(S,s(q)-w-.06,s(q)+w+.06,12.45,12.65,.34);block(S,s(q)-w-.05,s(q)+w+.05,F1,F1+.18,.32)}block(S,c-3.8,c+3.8,12.65,12.95,.3);block(S,c-3.75,c+3.75,12.95,13.48,.26);block(S,c-4,c+4,13.48,13.66,.4);block(S,c-4.15,c+4.15,13.66,13.98,.62)})
    loose('#b9a67e',PLAIN,()=>{for(const q of [-3.35,-1.95,0,1.95,3.35])arch(S,s(q),13.2,13.2,.13,.07,.3,10,0,360)})
    // Porch: four pillars with reliefs, a terrace with railing and two agaves in urns.
    for(const q of [-2.85,-.95,.95,2.85]){solid(M.box(X+q-.36,X+q+.36,1.75,2.45),4.6,7.55,TRIM,PLASTER);const f=M.W('s',X+q-.36,X+q+.36,2.45);loose('#d8c79c',PLAIN,()=>{block(f,.08,.64,5.9,7.4,.03);for(let y=6;y<7;y+=.24)block(f,.24,.48,y,y+.14,.07);arch(f,.36,7.2,7.2,.14,.07,.08,10,0,360)});loose(TRIM,PLAIN,()=>block(f,-.08,.8,7.4,7.55,.08))}
    for(const q of [-3.02,3.02])solid(M.box(X+q-.19,X+q+.19,0,1.8),4.6,7.55,TRIM,PLASTER);solid(M.box(X-3.05,X+3.05,-.02,.08),4.6,7.55,'#3b2e28',DARK);solid(M.box(X-3.3,X+3.3,0,2.55),7.55,8.2,TRIM);solid(M.box(X-3.5,X+3.5,0,2.75),8.2,8.36,TRIM)
    const R=M.W('s',X-3.3,X+3.3,2.5);rail(R,0,6.6,8.36);for(const d of ['e','w'])rail(M.W(d,0,2.5,d==='e'?X+3.3:X-3.3),0,2.5,8.36);for(const q of [-2.1,2.1]){post(M,X+q,2.3,.32,8.36,9.2,STONE);const [x,z]=M.L(X+q,2.3);vase(x,9.2,z,.75,{ink:STONE,fill:'#7c9a7a'})}
    const balcony=(f,a,b)=>{loose('#2c3a36',IRON,()=>block(f,a,b,F1-.28,F1-.12,.95));rail(f,a,b,F1-.14,.9)};balcony(S,s(10.2),s(12.6));for(const q of [10.2,12.6])loose('#2c3a36',IRON,()=>block(S,s(q)-.03,s(q)+.03,F1+.75,F1+.8,.9,0))
    // The balcony round the south-west corner and the three doors under it.
    balcony(S,-.9,3.6);balcony(W,W.long-7.6,W.long+.9);loose('#2c3a36',IRON,()=>{block(S,3.57,3.63,F1+.75,F1+.8,.9,0);block(W,W.long-7.63,W.long-7.57,F1+.75,F1+.8,.9,0)})
    const mid=14.9,west=[-12.9,-10.7,-7.6,-5.2,5.2,7.6,10.7,12.9].map(q=>mid+q);wall(W,13.9,[...west.flatMap(q=>bay(W,q,F1,1.15,3.05,{shut:true})),...[-1.95,0,1.95].flatMap(q=>bay(W,mid+q,F1,1.2,4,{shut:true,top:false})),...west.slice(0,6).concat(mid-1.95,mid+1.95).flatMap((q,i)=>low(W,q,6.2,1,1.7,i===5)),...[-2.2,-.05,2.1].flatMap(q=>[[W.at(mid+11.4+q-1.3),5.55,'rect',1.15,2.45,.4,'door']])])
    loose(TRIM,PLAIN,()=>{block(W,mid-3.1,mid+3.1,12.78,12.98,.16);for(const q of [-2.8,-.97,.97,2.8])block(W,mid+q-.2,mid+q+.2,F1,12.78,.12);arch(W,mid,6.3,7.6,.6,.14,.06,10)});loose('#c3b48c',PLAIN,()=>k.polygon(Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return spot(W,mid+Math.cos(t)*.6,.012,7.6+Math.sin(t)*.6)}).concat([spot(W,mid-.6,.012,6),spot(W,mid+.6,.012,6)])))
    {const [x,z]=W.at(mid,1.3),y=ground(x,z);solid(arc(x,z,.55,W.turn+45,W.turn+405,4).reverse(),y-.3,y+.75,'#8c8272');figure(x,y+.75,z,1.9,{ink:'#efece4',turn:W.turn,n:8})}
    // Sides towards the court.
    const A=M.W('e',-29.8,-10.4,-14.1),D=M.W('n',-14.1,5.5,-10.4),G=M.W('n',-21.9,-14.1,-29.8);wall(A,13.9,[2.2,5.6,9,12.4,15.8].flatMap(q=>[...bay(A,q,9.9,1.1,2.4),...low(A,q,6.5,1,1.9)]));wall(D,13.9,[2.4,5.8,9.2,12.6,16].flatMap((q,i)=>[...bay(D,q,9.9,1.1,2.4),...(i===2?[[D.at(q),6.25,'rect',1.4,2.6,.35,'door']]:low(D,q,6.5,1,1.9))]));wall(G,13.9,[2.2,5.6].flatMap(q=>[...bay(G,q,F1,1.1,3,{shut:q<3}),...low(G,q)]))
    for(const f of [S,W,A,D,G]){line(f,8.16,.2,.08);cornice(f,13.85);u({ink:CREAM,kind:PLASTER},()=>{const e=f.part(0,f.long,-.12);block(e,0,e.long,13.85,T,0,-.3)});loose(TRIM,PLAIN,()=>block(f,-.02,f.long+.02,T,T+.1,.02,-.52))}
    {const f=M.W('e',-10.4,0,5.5);u({ink:CREAM,kind:PLASTER},()=>front(k,f,[[0,13],[f.long,13],[f.long,T],[0,T]]));loose(TRIM,PLAIN,()=>block(f,-.02,f.long+.02,T,T+.1,.02,-.4))}
    const t=(a,b,y=14.25)=>M.at(a,b,y),z=14.8;roof([[t(-21.6,-.3),t(5.2,-.3),t(1.4,-4.1,z),t(-18,-3.9,z)],[t(5.2,-.3),t(5.2,-10.1),t(1.4,-4.1,z)],[t(5.2,-10.1),t(-14.4,-10.1),t(-18,-3.9,z),t(1.4,-4.1,z)],[t(-21.6,-29.5),t(-21.6,-.3),t(-18,-3.9,z),t(-18,-25.9,z)],[t(-14.4,-10.1),t(-14.4,-29.5),t(-18,-25.9,z),t(-18,-3.9,z)],[t(-14.4,-29.5),t(-21.6,-29.5),t(-18,-25.9,z)]],ZINC)
    for(const [a,b] of [[-21.7,-.2],[-12.2,-.2],[-4,-.2],[5.3,-.2],[-21.7,-29.6],[-21.7,-18.2],[-21.7,-11.6],[-14.3,-29.6]])dish(M,a,b,T+.1)
    // The low room on the roof.
    u({ink:'#a9b6b4',kind:PLAIN,loose:'roof'},()=>{k.solid(M.box(X-3.9,X+3.9,-8.4,-1.4),14.2,15.35);k.solid(M.box(X-3.4,X+3.4,-7.9,-1.9),15.5,16.1)});u({ink:PALE,kind:PLAIN,loose:'roof'},()=>{k.solid(M.box(X-4.1,X+4.1,-8.6,-1.2),15.35,15.5);k.solid(M.box(X-3.6,X+3.6,-8.1,-1.7),16.1,16.22)})
    for(const [a,b] of [[-15.5,-6],[1.5,-6.4],[-18.5,-14],[-18,-22]])solid(M.box(a-.4,a+.4,b-.3,b+.3),14.4,15.7,'#d9cfb6')

    // The lower eastern part with small double windows above.
    const Y=M.W('s',5.5,21.9,0),O=M.W('e',-26.1,0,21.9),I=M.W('w',-26.1,-10.4,12),V=M.W('n',12,21.9,-26.1),Z=M.W('n',5.5,12,-10.4),us=[7.1,11.1,15.2,19.2].map(q=>q-5.5),two=(f,q)=>bay(f,q,7.55,1.1,2.1,{blind:.6,rows:3})
    wall(Y,E,us.flatMap(q=>[...two(Y,q),...twin(Y,q)]));const vs=[3,6.9,10.8,14.7,18.6,22.7];wall(O,E,vs.flatMap((q,i)=>[...(i===4?[[O.at(q),6.1,'rect',1.5,2.9,.35,'door']]:two(O,q)),...(i===1||i===4?[]:twin(O,q))]))
    for(const q of [vs[1],vs[4]]){loose(PALE,PLAIN,()=>arch(O,q,11.45,11.45,.42,.12,.08,14,0,360));loose('#6e6552',DARK,()=>{block(O,q-.3,q+.3,11.38,11.52,.03);block(O,q-.07,q+.07,11.15,11.75,.03)})}
    wall(I,E,[2.4,6,9.6,13.2].flatMap(q=>[...bay(I,q,10.1,1,1.9,{blind:0}),...low(I,q,6.5,1,1.9)]));wall(V,E,[2.6,7.3].flatMap(q=>[...two(V,q),...bay(V,q,10.75,1,1.6,{shut:true,top:false})]));wall(Z,E,[3.2].flatMap(q=>[...bay(Z,q,10.1,1,1.9),...low(Z,q,6.5,1,1.9)]))
    for(const f of [Y,O,I,V,Z]){if(f!==I&&f!==Z){line(f,10.45,.2,.1)}cornice(f,E,.5)}
    const r=(a,b,y=E+.08)=>M.at(a,b,y),h=14.05,o=.5;roof([[r(5.5,o),r(21.9+o,o),r(16.95,-4.95,h),r(5.5,-4.95,h)],[r(21.9+o,o),r(21.9+o,-26.1-o),r(16.95,-21.15,h),r(16.95,-4.95,h)],[r(21.9+o,-26.1-o),r(12-o,-26.1-o),r(16.95,-21.15,h)],[r(12-o,-26.1-o),r(12-o,-10.4-o),r(16.95,-4.95,h),r(16.95,-21.15,h)],[r(12-o,-10.4-o),r(5.5,-10.4-o),r(5.5,-4.95,h),r(16.95,-4.95,h)]],ZINC)
    for(const [a,b] of [[13,-3.6],[13.6,-8],[17.6,-12.5]])solid(M.box(a-.4,a+.4,b-.35,b+.35),13.7,15,'#d9cfb6')
    // Entrance porch on four columns at the eastern side.
    const H=[23.5,-20.6],y=ground(...M.L(...H));solid(M.box(21.9,25,-22.2,-19),y-.4,y+.16,STONE);for(const [a,b] of [[24.6,-21.8],[24.6,-19.4],[22.4,-21.8],[22.4,-19.4]])column(M,a,b,y+.16,8.95,.21);solid(M.box(21.9,24.95,-22.15,-19.05),8.95,9.5,PALE);solid(M.box(21.9,25.15,-22.35,-18.85),9.5,9.65,PALE)
    const g=(a,b,q)=>M.at(a,b,q);roof([[g(25.25,-22.45,9.66),g(25.25,-20.6,10.35),g(21.9,-20.6,10.35),g(21.9,-22.45,9.66)],[g(25.25,-18.75,9.66),g(25.25,-20.6,10.35),g(21.9,-20.6,10.35),g(21.9,-18.75,9.66)]],ZINC);loose(PALE,PLAIN,()=>k.polygon([g(25.1,-18.95,9.65),g(25.1,-22.25,9.65),g(25.1,-20.6,10.26)]))
  }

  function tower(){
    const a=-14.1,b=-9.5,c=-14,d=-9.4,top=26.3,cx=(a+b)/2,cz=(c+d)/2
    for(const q of ['s','n','e','w']){const f=q==='s'?K.W('s',a,b,d):q==='n'?K.W('n',a,b,c):q==='e'?K.W('e',c,d,b):K.W('w',c,d,a),h=f.long/2
      wall(f,20.7,[[15.6,.45,.8],[18.2,.5,1.6]].flatMap(([y,w,t])=>some(f,[[h,y,w,t]],{ink:TRIM,frame:.1,deep:.3})),{y0:5});line(f,17.4,.12,.06);loose(TRIM,PLAIN,()=>{block(f,-.12,f.long+.12,20.5,20.7,.14);block(f,-.25,f.long+.25,20.7,20.9,.28)})
      // Belfry: an arch between two straight openings, with little columns and a balustrade.
      u({ink:CREAM,kind:PLASTER},()=>front(k,f,[[0,20.9],[f.long,20.9],[f.long,25.7],[0,25.7]],[[f.at(h),21.2,'round',1.15,3.5,.45,'open'],[f.at(h-1.12),21.2,'rect',.52,2.55,.45,'open'],[f.at(h+1.12),21.2,'rect',.52,2.55,.45,'open']]))
      const g=F(f.at(f.long-.46,-.46),f.at(.46,-.46)),e=g.long/2;u({ink:CREAM,kind:PLASTER},()=>front(k,g,[[0,20.9],[g.long,20.9],[g.long,25.7],[0,25.7]],[[g.at(e),21.2,'round',1.15,3.5,.45,'open'],[g.at(e-1.12),21.2,'rect',.52,2.55,.45,'open'],[g.at(e+1.12),21.2,'rect',.52,2.55,.45,'open']]))
      loose(PALE,PLAIN,()=>{arch(f,h,23.75,24.1,.6,.16,.07,10);block(f,h-1.5,h-.6,23.75,23.92,.1);block(f,h+.6,h+1.5,23.75,23.92,.1);for(const s of [-1,1])for(const t of [.72,1.5]){const [x,z]=f.at(h+s*t,.02);k.cone(x,z,.12,.1,21.2,23.75,7)}});balustrade(f,h-1.5,h+1.5,20.95,{h:.75,every:9,step:.2,out:-.05,ink:PALE,pier:.2})
      loose(TRIM,PLAIN,()=>{block(f,-.06,f.long+.06,25.5,25.7,.08);block(f,-.2,f.long+.2,25.7,25.95,.22);block(f,-.42,f.long+.42,25.95,26.15,.44);const p=(x,y,o=.34)=>spot(f,x,o,y);k.polygon([p(-.35,26.15),p(f.long+.35,26.15),p(h,26.95)]);k.beam(p(-.45,26.2),p(h,27),.3,.14);k.beam(p(h,27),p(f.long+.45,26.2),.3,.14)})
      loose(PALE,PLAIN,()=>{const [x,z]=f.at(h,.2);k.cone(x,z,.22,.05,27,27.5,6);const [i,j]=f.at(-.3,.3);k.cone(i,j,.24,.06,26.2,26.85,6)})
    }
    const q=(x,z,y)=>K.at(x,z,y),o=.45,r=26.16;solid(K.box(a+.4,b-.4,c+.4,d-.4),20.6,20.95,'#a89a7c');solid(K.box(a+.4,b-.4,c+.4,d-.4),25.6,25.75,'#b9ab8a');roof([[q(a-o,c-o,r),q(b+o,c-o,r),q(cx,cz,27.05)],[q(b+o,c-o,r),q(b+o,d+o,r),q(cx,cz,27.05)],[q(b+o,d+o,r),q(a-o,d+o,r),q(cx,cz,27.05)],[q(a-o,d+o,r),q(a-o,c-o,r),q(cx,cz,27.05)]],ZINC)
  }

  function wing(){
    const S=K.W('s',-25.8,25.8,0),X=K.W('e',-10.5,0,25.8),W=K.W('w',-10.5,0,-25.8),R=K.W('n',-25.8,25.8,-10.5),H=13.55,Y=10.35,up=(f,c)=>bay(f,c,Y,1.05,1.75,{top:false,rows:3}),list=[-23.4,-20.4,-13,-9.4,-5.6,-1.8,5.6,9.4,13.2,17,21],lows=[-23.4,-20.4,-17.2,17,21]
    // Two round windows side by side, and the door with its balcony.
    const pair=[-17.4,-16.3];loose(TRIM,PLAIN,()=>{for(const c of pair)arch(S,S.of(c),Y,Y+1.6,.42,.1,.06,8)})
    wall(S,H,[...list.flatMap(c=>up(S,S.of(c))),...pair.map(c=>[S.at(S.of(c)),Y,'round',.84,2,.25,'pane']),...bay(S,S.of(1.9),9.75,1.1,2.4,{top:false}),...lows.flatMap(c=>low(S,S.of(c),6.9,1,1.6))]);loose('#2c3a36',IRON,()=>block(S,S.of(1),S.of(2.8),9.5,9.64,.7));rail(S,S.of(1),S.of(2.8),9.62,.66,.9)
    for(const c of [-11.2,-7.5,-3.7,3.7,7.5]){const q=S.of(c);loose('#8d5a44',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>spot(S,q+Math.cos(i*.5236)*.38,.05,11.3+Math.sin(i*.5236)*.38))));loose('#a5725a',PLAIN,()=>{arch(S,q,11.3,11.3,.36,.09,.09,12,0,360);block(S,q-.1,q+.1,11.12,11.5,.12)})}
    for(const [f,n] of [[X,3],[W,3],[R,14]])wall(f,H,Array.from({length:n},(_,i)=>f.long*(i+.5)/n).flatMap(q=>f===R&&q>f.of(-8.8)-1&&q<f.of(-14.8)+1?[]:[...up(f,q),...low(f,q,6.9,1,1.6)]));for(const f of [S,X,W,R]){line(f,9.55,.16,.08);loose(TRIM,PLAIN,()=>block(f,0,f.long,H-.25,H,.1))}
    const o=.85,e=H+.02,q=(a,b,y)=>K.at(a,b,y),t=14.4;solid(K.box(-25.8-o,25.8+o,-10.5-o,o),H,H+.12,'#5c564c');roof([[q(-25.9-o,o+.1,e+.11),q(25.9+o,o+.1,e+.11),q(20.5,-5.25,t),q(-20.5,-5.25,t)],[q(25.9+o,o+.1,e+.11),q(25.9+o,-10.6-o,e+.11),q(20.5,-5.25,t)],[q(25.9+o,-10.6-o,e+.11),q(-25.9-o,-10.6-o,e+.11),q(-20.5,-5.25,t),q(20.5,-5.25,t)],[q(-25.9-o,-10.6-o,e+.11),q(-25.9-o,o+.1,e+.11),q(-20.5,-5.25,t)]],ZINC);for(const [a,b] of [[-19,-7],[17.4,-7.2],[-3.6,-5.4]])solid(K.box(a-.45,a+.45,b-.35,b+.35),14,15.2,'#d9cfb6')
    // Clipped hedge before the ground floor, and the overgrown porch at the eastern end.
    const G=K.W('s',-15.5,13.5,1);loose('#4c6b31',LEAVES,()=>k.solid(K.box(-15.5,13.5,.1,1),5.8,9.3));ivy(G,.3,28.7,6.4,9.2,190,'#58793a');for(const c of [18,20.4,22.8,25.2])post(K,c,2.8,.2,5.8,9.1,TRIM);u({ink:ZINC,kind:SLATE,loose:'roof'},()=>k.solid(K.box(17.5,25.7,0,3.2),9.1,9.3));ivy(K.W('s',17.5,25.7,3),.2,8,7.6,9.6,45)
  }

  function court(){
    // Trellised walks: posts, lattice above, slats as a roof.
    const walk=(f,w,wide,step=2.3,cover=true)=>{const n=Math.round(w/step),g=f.part(0,f.long,wide);loose(TRELLIS,WOOD,()=>{for(let i=0;i<=n;i++){const c=w*i/n;for(const s of [-.16,.16])block(g,c+s-.03,c+s+.03,5.9,9,.03,-.03);for(let y=6.6;y<8.6;y+=.62){const r=.14,p=(a,b)=>spot(g,c+a,0,y+b);k.beam(p(-r,0),p(0,r),.03,.03);k.beam(p(0,r),p(r,0),.03,.03);k.beam(p(r,0),p(0,-r),.03,.03);k.beam(p(0,-r),p(-r,0),.03,.03)}k.beam(spot(f,c,0,9.62),spot(f,c,wide+.3,9.02),.09,.12)}
        for(const y of [8.45,8.98])block(g,-.1,w+.1,y,y+.08,.05,-.05);for(let c=.25;c<w;c+=.5)k.beam(spot(g,c,0,8.5),spot(g,c+.25,0,8.98),.03,.03);if(cover)for(let o=.2;o<wide+.3;o+=.42)k.beam(spot(f,-.1,o,9.68-o/wide*.58),spot(f,w+.1,o,9.68-o/wide*.58),.14,.05)});ivy(g,0,w,8.1,9.4,Math.round(w*2.2));for(let i=0;i<=n;i+=2)ivy(g,w*i/n-.25,w*i/n+.25,6,9,9)}
    walk(M.W('e',-29.8,-10.4,-14.1),19.4,2);walk(M.W('n',-12.1,10,-10.4),22.1,2);walk(M.W('w',-26.1,-10.4,12),15.7,2);walk(M.W('w',-36.2,-26.1,12),10,2)
    // Covered link to the court wing with its stone piers.
    for(const [a,b] of [[-16.2,-30.2],[-12.3,-30.2],[-12.3,-33.3],[-12.3,-36.2],[-16.2,-36.5]])post(M,a,b,.3,5.4,9.5,PALE,ASHLAR);solid(M.box(-16.6,-11.9,-37,-29.85),9.5,9.8,PALE);{const f=M.W('w',-36.5,-30.2,-16.2);wall(f,9.5,[[f.at(3.1),5.7,'rect',1.4,2.7,.3,'door']])}
    // Lawn, basin with its jet, a flower bed and the group of two youths on a pedestal.
    const y=6.2,lawn=[[-10.8,-13.6],[8.8,-13.6],[8.8,-33],[2,-31.2],[-5,-31.2],[-10.8,-33.6]].map(q=>M.L(...q));pave(data,[[-12,-12.2],[10,-12.2],[10,-37],[-12,-38]].map(q=>M.L(...q)),(x,z)=>within(lawn,x,z));basin(M,-1.6,-21.5,2.5,y,1.9)
    {const [x,z]=M.L(-2.1,-34.4),t=M.W('s',0,1,0).turn;solid(M.box(-3,-1.2,-35.1,-33.7),y-.3,y+1.5,'#8f8a7c',ASHLAR);solid(M.box(-3.15,-1.05,-35.25,-33.55),y+1.5,y+1.66,'#a39e8f');const [a,b]=M.L(-2.5,-34.4),[c,d]=M.L(-1.7,-34.4);figure(a,y+1.66,b,1.75,{ink:'#3f4b42',turn:t,n:7});figure(c,y+1.66,d,1.7,{ink:'#3f4b42',turn:t,arm:true,n:7})}
    const bed=(a,b,r)=>{const [x,z]=M.L(a,b);loose('#d7d5cd',LEAVES,()=>k.cone(x,z,r,r*.9,y-.1,y+.28,12));loose('#5f8240',LEAVES,()=>k.cone(x,z,r*.86,r*.4,y+.2,y+.95,10));for(let i=0;i<46;i++){const t=i*2.4,q=r*.8*Math.sqrt(i/46),h=y+.95-q/r*.55;loose(['#c9543c','#e0b23c','#c88ab0','#e9e4da'][i%4],LEAVES,()=>k.cone(x+Math.cos(t)*q,z+Math.sin(t)*q,.05,.11,h,h+.14,5))}};bed(4.6,-27.6,1.6);bed(-7.8,-28.4,1);bed(-8,-15.6,1);bed(6.2,-15.6,1)
    for(const c of [-12.5,-8.5,3.5,7.5,11.5]){const [x,z]=K.L(c,2.1);solid(K.box(c-.35,c+.35,1.75,2.45),y-.1,y+.6,'#8a7a5c',WOOD);loose('#6d5a40',WOOD,()=>k.cone(x,z,.06,.05,y+.6,y+1.5,5));loose('#4e7034',LEAVES,()=>{k.cone(x,z,.3,.62,y+1.4,y+1.8,8);k.cone(x,z,.62,.2,y+1.8,y+2.5,8)})}
  }

  /** A round basin with a moulded rim and a jet of water. */
  function basin(P,a,b,r,y,h){const [x,z]=P.L(a,b),ring=q=>arc(x,z,q,0,360,28).reverse();loose(STONE,ASHLAR,()=>{k.cone(x,z,r,r,y-.3,y+.35,28,{under:false,over:false});k.cone(x,z,r+.12,r+.12,y+.35,y+.48,28);k.cone(x,z,r-.3,r-.32,y+.48,y+.485,28)});loose('#6f9198',WATER,()=>k.lid(ring(r-.28),y+.5));loose('#eef4f5',PLAIN,()=>{k.cone(x,z,.05,.03,y+.5,y+.5+h,6);k.cone(x,z,.22,.04,y+.5,y+.5+h*.3,7)})}

  function fountain(){
    const w=3.72,g=2,ring=(r,n=44)=>arc(...B.L(0,0),r,0,360,n).reverse(),[X,Z]=B.L(0,0),pt=(r,t)=>[Math.sin(t)*r,Math.cos(t)*r]
    // Basin wall, overflowing rim, water and the tall jet.
    loose(RED,ASHLAR,()=>k.cone(X,Z,5.8,5.8,g-1,3.5,44,{under:false,over:false}));loose('#8b7a62',ASHLAR,()=>{k.cone(X,Z,5.86,5.95,3.5,3.7,44,{under:false,over:false});k.cone(X,Z,5.95,5.6,3.7,3.76,44,{under:false,over:false})});loose('#5f8087',WATER,()=>k.lid(ring(5.62),w));loose('#eef4f6',PLAIN,()=>{k.cone(X,Z,.1,.2,w,w+4.2,8);k.cone(X,Z,.2,.05,w+4.2,w+6.4,8);k.cone(X,Z,.75,.15,w,w+.5,9)})
    // Lion masks that spit water over the lawn.
    for(const t of [-1.12,-.38,.38,1.12]){const [a,b]=pt(5.8,t),n=[Math.sin(t),Math.cos(t)],q=(o,y)=>{const [x,z]=B.L(a+n[0]*o,b+n[1]*o);return [x,y,z]};loose('#d9c79a',PLAIN,()=>{tube([[...q(0,3.05),.3],[...q(.1,3.05),.3]],12);tube([[...q(.08,3.05),.22],[...q(.24,3.02),.16],[...q(.34,2.98),.07]],8)});loose('#eef4f6',PLAIN,()=>tube([[...q(.34,2.96),.035],[...q(.7,2.75),.035],[...q(.95,2.35),.04],[...q(1.05,g),.05]],5))}
    // Terrace behind the basin with the balustrade in an arc and steps up to the palace.
    const arcs=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>B.L(...pt(r,Math.PI+a+(b-a)*i/n))),R=8.15,strip=(r0,r1,a,b,y0,y1,ink,kind,n=14)=>loose(ink,kind,()=>{const p=arcs(r0,a,b,n),q=arcs(r1,a,b,n);for(let i=0;i<n;i++)k.solid([p[i],p[i+1],q[i+1],q[i]].reverse(),y0,y1)})
    strip(5.75,R,-1.42,1.42,2,4.02,'#cfa996',PAVING,24)
    for(const s of [-1,1]){const n=6,p=arcs(R-.25,s*.2,s*1.36,n);for(let i=0;i<n;i++){const f=s>0?F(p[i],p[i+1]):F(p[i+1],p[i]);loose(STONE,PLAIN,()=>{block(f,0,f.long,4.02,4.2,.16,-.16);block(f,-.05,f.long+.05,4.82,4.98,.19,-.19);for(const c of i%2?[f.long]:[0])block(f,c-.2,c+.2,4.02,5.02,.21,-.21);const e=Math.round(f.long/.27);for(let j=1;j<e;j++){const [x,z]=f.at(f.long*j/e);k.cone(x,z,.05,.1,4.2,4.42,6,{under:false,over:false});k.cone(x,z,.1,.045,4.42,4.82,6,{under:false,over:false})}})}
      // Rough stones that hold the bank behind it.
      {const p=arcs(R+.7,s*.24,s*1.2,17);p.forEach(([x,z],i)=>{for(const [d,y,q] of [[0,4.15,.7],[.45,4.75,.6]])loose(['#aaa596','#989383','#b7b1a0'][(i+(d?1:0))%3],PLAIN,()=>k.cone(x+(x-X)*.09*(d?1:0),z+(z-Z)*.09*(d?1:0),q*(1+(i%4)*.1),q*.4,y-.6,y+.3+(i%3)*.12,6))})}
      const [a,b]=pt(R-.25,Math.PI+s*.2),[x,z]=B.L(a,b);vase(x,5.02,z,.95,{ink:STONE,fill:'#c5523f'});const [c,d]=B.L(s*3.2,-9.6);vase(c,Math.max(5.4,ground(c,d)),d,.8,{ink:'#5b5750'})}
    for(let i=0;i<7;i++)solid(B.box(-1.6,1.6,-R-3.1,-R+.15-i*.44),3.4,4.02+(i+1)*.16,'#8f877b',PAVING)
    // The two lions on their stands of four columns.
    for(const s of [-1,1]){
      const c=s*7.35,b=-.3,a0=c-1.2,a1=c+1.2;solid(B.box(a0-.06,a1+.06,b-1.2,b+1.2),g-1,3.75,RED,ASHLAR);solid(B.box(a0-.12,a1+.12,b-1.26,b+1.26),3.75,3.95,'#6f685c');solid(B.box(a0,a1,b-1.12,b+1.12),3.95,4.7,'#857c6d',ASHLAR);solid(B.box(a0-.05,a1+.05,b-1.17,b+1.17),4.7,4.86,STONE)
      for(const p of [-.92,.92])for(const q of [-.8,.8])column(B,c+p,b+q,4.86,7.1,.21);solid(B.box(a0-.02,a1+.02,b-1.08,b+1.08),7.1,7.62,PALE);solid(B.box(a0-.18,a1+.18,b-1.24,b+1.24),7.62,7.78,PALE);solid(B.box(a0-.02,a1+.02,b-.85,b+.85),7.78,7.96,'#5f8f7d')
      for(const f of [B.W('s',a0,a1,b+1.08),B.W('n',a0,a1,b-1.08)])loose('#d9cfbb',PLAIN,()=>{for(let i=0;i<4;i++){arch(f,.4+i*.54,7.36,7.36,.12,.05,.05,8,0,360);block(f,.56+i*.54,.68+i*.54,7.22,7.5,.04)}})
      vase(...(([x,z])=>[x,4.86,z])(B.L(c,b)),.85,{ink:STONE,fill:'#b9453a'});lion(c,b,7.96,-s)
      // Steps at the side down to the lawn.
      for(let i=0;i<7;i++)solid(s>0?B.box(8.4,9+i*.36,-2.7,-.6):B.box(-9-i*.36,-8.4,-2.7,-.6),g,3.95-i*.17,STONE)
    }
  }
  /** A striding lion of about 2.3 metres, d: the side it looks to; water springs from its mouth. */
  function lion(c,b,y,d){
    const q=(a,h,o,r)=>[...B.at(c+d*a,b+o,y+h),r];loose(GOLD,PLAIN,()=>{
      tube([q(-1,.8,0,.12),q(-.9,.86,0,.26),q(-.55,.86,0,.3),q(-.1,.82,0,.29),q(.35,.88,0,.34),q(.62,.96,0,.3)],9);tube([q(.85,1.2,0,.24),q(1.04,1.2,0,.2),q(1.18,1.13,0,.13),q(1.24,1.1,0,.07)],8);for(const s of [-1,1])tube([q(.9,1.38,s*.17,.07),q(.9,1.48,s*.2,.03)],5)
      for(const [a,s,e] of [[.48,.2,.86],[.42,-.2,.3],[-.78,.19,-.56],[-.82,-.19,-1.06]]){const back=a<0;tube([q(a,.78,s,back?.24:.18),q(a+(back?.08:.02),.5,s,.14),q((a+e)/2+(back?-.12:.04),.28,s,.09),q(e,.09,s,.08)],7);tube([q(e-.04,.07,s,.09),q(e+.18,.05,s,.07)],6)}
      tube([q(-1.02,.88,0,.05),q(-1.22,.72,0,.045),q(-1.3,.42,.04,.04),q(-1.18,.2,.1,.04),q(-1.05,.18,.14,.08)],6)});post(B,c+d*.86,b+.2,.1,y,y+.1,GOLD)
    loose('#cf9a2e',PLAIN,()=>{tube([q(.36,.92,0,.35),q(.6,1.04,0,.42),q(.82,1.2,0,.38),q(.96,1.25,0,.26)],9);for(let i=0;i<22;i++){const t=i*2.4,a=.42+(i%4)*.15,R=.4-(i%4)*.02,h=.98+(a-.42)*.5;tube([q(a+.06,h+Math.cos(t)*R*.8,Math.sin(t)*R*.8,.1),q(a-.12,h+Math.cos(t)*R*1.12,Math.sin(t)*R*1.12,.02)],5)}})
    loose('#eef4f6',PLAIN,()=>tube([q(1.24,1.1,0,.03),q(1.7,.95,0,.035),q(2.3,.2,0,.04),q(2.8,-1,0,.05),q(3.2,-2.7,0,.06),q(3.4,-4.2,0,.08)],5))
  }

  function casino(){
    const y0=6.4,top=15.25,ring=[[-8.3,0],[-3.4,0],[-3.4,1.25],[3.4,1.25],[3.4,0],[8.3,0]],S=Q.W('s',-3.4,3.4,1.25),A=Q.W('s',-8.3,-3.4,0),D=Q.W('s',3.4,8.3,0),c=3.4,side=(f,q)=>[...some(f,[[q,11.6,.95,1.3]],{bars:[2,2,BAR],ink:TRIM,frame:.1}),...some(f,[[q,7,1.2,2.2]],{bars:[2,3,BAR],ink:TRIM,frame:.1})],green=(f,q,y,w,h)=>{hood(f,q,y+h,w);for(const s of [-1,1])leaf(f,q+s*(w*.76+.14)-w*.26,q+s*(w*.76+.14)+w*.26,y,y+h)}
    for(const [f,q] of [[A,2.45],[D,2.45]]){wall(f,14.5,side(f,q));green(f,q,11.6,.95,1.3);green(f,q,7,1.2,2.2)}
    wall(S,14.8,[...[-2.2,0,2.2].flatMap(q=>some(S,[[c+q,11.6,.95,1.3]],{bars:[2,2,BAR],ink:TRIM,frame:.1})),[S.at(c),6.5,'rect',1.9,3.2,.45,'dark']]);for(const q of [-2.2,0,2.2])green(S,c+q,11.6,.95,1.3)
    // The glazed door in its marble frame, with a seated figure before it.
    loose('#7b6a58',PLAIN,()=>{for(const s of [-1,1])block(S,c+s*1.32-.3,c+s*1.32+.3,6.4,9.9,.22);block(S,c-1.75,c+1.75,9.9,10.35,.3)});loose(TRIM,PLAIN,()=>block(S,c-1.9,c+1.9,10.35,10.5,.42));loose('#b8792f',WOOD,()=>{for(const q of [-.92,-.46,.46,.92])block(S,c+q-.04,c+q+.04,6.5,9.7,-.2,-.3);for(const y of [7.3,8.9])block(S,c-.95,c+.95,y,y+.07,-.2,-.3);arch(S,c,8.95,8.95,.42,.05,-.2,10)})
    solid(Q.box(-2,2,1.7,2.5),y0-.2,y0+.45,'#77706a');solid(Q.box(-.45,.45,1.75,2.4),y0+.45,y0+1.1,'#8b857b');{const [x,z]=Q.L(0,2.05);figure(x,y0+1.1,z,1.35,{ink:'#4a5148',turn:S.turn,n:7})}for(const [a,w,h,i] of [[-3,.38,2.1,'#6e4038'],[3,.42,1.2,'#55504a']])solid(Q.box(a-w,a+w,1.6,2.2),y0-.2,y0+h,i)
    const lake=[[-8.3,-3.3],[3.1,8.3]],E1=Q.W('e',-7.1,0,8.3),W1=Q.W('w',-7.1,0,-8.3);for(const f of [E1,W1])wall(f,14.5,[1.9,5.1].flatMap(q=>side(f,q)));for(const [a,b] of lake){const f=Q.W('n',a,b,-7.1);wall(f,14.5,[1.35,3.75].flatMap(q=>side(f,q)))}
    const mid=Q.W('n',-3.3,3.1,-4.6);wall(mid,14.5,[1.2,3.2,5.2].flatMap(q=>[...some(mid,[[q,11.6,1,1.4]],{bars:[2,2,BAR],ink:TRIM,frame:.1}),[mid.at(q),6.5,'rect',1.3,2.9,.35,'pane']]));const inner=[Q.W('e',-7.1,-4.6,-3.3),Q.W('w',-7.1,-4.6,3.1)];for(const f of inner)wall(f,14.5)
    for(const d of [1,-1]){const f=Q.W(d>0?'e':'w',0,1.25,d*3.4);wall(f,14.8)}
    const all=[A,D,E1,W1,mid,...inner,...lake.map(([a,b])=>Q.W('n',a,b,-7.1))];for(const f of all){line(f,10.55,.24,.1);cornice(f,14.3,.32);u({ink:CREAM,kind:PLASTER},()=>block(f,0,f.long,14.36,top-.1,0,-.3));loose(TRIM,PLAIN,()=>block(f,-.04,f.long+.04,top-.1,top,.05,-.34))}
    line(S,10.55,.24,.1);cornice(S,14.7,.36);u({ink:CREAM,kind:PLASTER},()=>k.solid(Q.box(-3.4,3.4,-2,1.25),14.6,15.5));solid(Q.box(-3.5,3.5,-2.1,1.35),15.5,15.62,TRIM)
    u({ink:ZINC,kind:SLATE,loose:'roof'},()=>{k.solid(Q.box(-8.1,8.1,-4.5,-.1),14.3,14.75);for(const [a,b] of lake)k.solid(Q.box(a+.2,b-.2,-6.9,-4.5),14.3,14.75)});for(const [a,b] of [[-8.1,-.2],[8.1,-.2],[-3.2,1.05],[3.2,1.05]])dish(Q,a,b,Math.abs(a)>5?top:15.62,.95)
    // Two pergolas along the bank: three rows of posts, beams across, vines.
    for(const s of [-1,1]){const n=8,at=i=>s*(8.9+i*2.45);for(let i=0;i<=n;i++)for(const v of [-7,-4.6,-2.2]){if(v>-3&&i===0)continue;post(Q,at(i),v,.36,4.6,6.95,STONE);post(Q,at(i),v,.25,6.95,9.75,PALE);post(Q,at(i),v,.31,9.6,9.78,PALE)}
      loose(PALE,PLAIN,()=>{for(const v of [-7,-4.6,-2.2])k.solid(Q.box(...(s>0?[at(0)-.6,at(n)+.4]:[at(n)-.4,at(0)+.6]),v-.13,v+.13),9.78,9.98);for(let i=0;i<n*3;i++){const a=at(0)+s*i*.82;k.solid(Q.box(a-.07,a+.07,-7.6,-1.6),9.98,10.14)}})
      const f=s>0?Q.W('s',8.9,28.5,-1.8):Q.W('s',-28.5,-8.9,-1.8);ivy(f,0,19.6,9.7,10.35,20,'#6f9250');for(let i=1;i<=n;i+=2)ivy(f,Math.abs(at(i))-8.9+(s>0?-.3:0),Math.abs(at(i))-8.9+(s>0?.4:.6),7.4,10,7,'#6f9250')
      solid(s>0?Q.box(8.3,29.3,-7.7,-1.4):Q.box(-29.3,-8.3,-7.7,-1.4),3,6.36,STONE,ASHLAR);rail(s>0?Q.W('n',8.9,28.5,-7.3):Q.W('n',-28.5,-8.9,-7.3),0,19.6,6.36,0,1)}
    solid(Q.box(-8.3,8.3,-10.4,-7.1),3,6.3,STONE,ASHLAR);{const f=Q.W('n',-8.3,8.3,-10.3);balustrade(f,0,16.6,6.3,{h:.95,every:3.3,step:.3,out:-.1,ink:STONE})}
    basin(Q,-1,10.6,1.1,6.4,.9);{const [x,z]=Q.L(12.5,15.5),y=ground(x,z);solid(Q.box(12,13,15,16),y-.3,y+1.5,'#8f8b80',ASHLAR);figure(x,y+1.5,z,1.6,{ink:'#33413a',turn:Q.W('w',0,1,0).turn,arm:true,n:8})}
  }

  function curiosity(){
    // The tea pavilion: low gabled house, its long sides towards the park and the road from the bridge.
    const O=N.W('s',-4.3,4.3,0),I=N.W('n',-4.3,4.3,-5.7),A=N.W('e',-5.7,0,4.3),D=N.W('w',-5.7,0,-4.3),y=7.6;for(const f of [O,I]){wall(f,y,[1.7,4.3,6.9].flatMap(q=>bay(f,q,4,1.15,2.3,{shut:f===I,rows:3})));cornice(f,y,.35)}
    for(const f of [A,D]){u({ink:CREAM,kind:PLASTER},()=>front(k,f,[[0,.6],[5.7,.6],[5.7,y],[2.85,8.65],[0,y]],f===A?some(f,[[1.5,4,1,2.2],[4.2,4,1,2.2]],{ink:TRIM,frame:.1,bars:[2,3,BAR]}):[[f.at(2.85),2.3,'round',1.3,3.5,.6,'dark'],[f.at(1.2),2.3,'rect',.8,2.6,.6,'dark'],[f.at(4.5),2.3,'rect',.8,2.6,.6,'dark']]));loose(TRIM,PLAIN,()=>{k.beam(spot(f,-.4,.1,y),spot(f,2.85,.1,8.78),.4,.16);k.beam(spot(f,2.85,.1,8.78),spot(f,6.1,.1,y),.4,.16);block(f,-.1,5.8,y-.4,y-.2,.12)})}
    const q=(a,b,h)=>N.at(a,b,h),o=.4;roof([[q(-4.3-o,o,y-.02),q(4.3+o,o,y-.02),q(4.3+o,-2.85,8.75),q(-4.3-o,-2.85,8.75)],[q(-4.3-o,-5.7-o,y-.02),q(4.3+o,-5.7-o,y-.02),q(4.3+o,-2.85,8.75),q(-4.3-o,-2.85,8.75)]],ZINC)
  }

  function bench(){
    const [x,z]=[60.2,41],y=ground(x,z),turn=59,pt=(r,t)=>{const a=(turn+t)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]},n=12,half=(r0,r1,a,b,ink,kind)=>loose(ink,kind,()=>{for(let i=0;i<n;i++){const [s,t]=[-90+180*i/n,-90+180*(i+1)/n];k.solid([pt(r0,s),pt(r1,s),pt(r1,t),pt(r0,t)],a,b)}})
    half(3.1,3.45,y-.5,y+2.9,CREAM,ASHLAR);half(2.4,3.1,y-.2,y+.48,STONE,PLAIN);half(3,3.7,y+2.9,y+3.12,TRIM,PLAIN);roof(Array.from({length:n},(_,i)=>{const [s,t]=[-90+180*i/n,-90+180*(i+1)/n],a=pt(3.75,s),b=pt(3.75,t),c=pt(-.2,0);return [[a[0],y+3.1,a[1]],[b[0],y+3.1,b[1]],[c[0],y+4.1,c[1]]]}),ZINC)
    for(const t of [-3.1,-1.1,1.1,3.1]){const a=(turn+90)/57.2958,c=[x+Math.sin(a)*t,z-Math.cos(a)*t];loose(PALE,PLAIN,()=>{k.cone(...c,.2,.15,y,y+2.75,9);k.cone(...c,.15,.24,y+2.75,y+2.95,9)})}
  }
}

export const castle=surveyed({
  id:'glienicke',region:'potsdam',name:['Glienicke Palace','Schloss Glienicke'],place:['Germany','Deutschland'],spot:[13.0953,52.4139],zero:30,survey:250,reach:250,park:150,office:'be',more,woods:[900,.12],
  level:[[arc(...B.L(0,0),7.4,0,360,24),(x,z)=>{const [a,b]=B.own(x,z);return b>-.4?2:3.4}],[Q.box(-29,29,-6.4,-1.2),()=>6.2],[M.box(-14,12,-37,-10.4),()=>6.2]],
  clear:(x,z)=>{const [u,v]=M.own(x,z),[a,b]=B.own(x,z),[c,d]=Q.own(x,z);return taken(x,z,3)||u>18&&u<52&&v>-34&&v<-4||Math.abs(a)<14&&b>-14&&b<26||u>-22&&u<8&&v>0&&v<30||Math.abs(c)<30&&d>-40&&d<30||u<-21&&u>-70&&v>-30&&v<14},
  look:{loose:true,wall:['#e6dabb',PLAIN],roof:['#98a0a1',SLATE],openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const [x,z]=centre(b);if(taken(x,z)||Math.hypot(x-60.4,z-39.8)<4||hidden(b))b.skip=true}return []}},
  home:[M.at(-4,4,8),160,14,66],mini:{view:[M.at(0,-10,9),150,28,95],foot:5},table:[...M.L(0,4),62,160],
  about:['Outlines, eaves, the tower and the ground come from the official 3D survey of Berlin, the paths, the court and the pergolas from its aerial picture. The garden front, the front towards the lake, the tower, the Lion Fountain and the garden side of the casino are drawn by hand after about 25 photographs by the palace foundation, and their windows are measured in them. No good photographs were found of the eastern front, the walls of the court, the lake side of the casino, the Little Curiosity and the Stibadium: windows and details there are partly estimates. The survey was flown without leaves and missed most trees, so they are placed freely, and some before the fronts are left out. Four small houses under trees are plain blocks. The reliefs are simplified and the rooms are not shown.','Umrisse, Traufen, Turm und Gelände stammen aus der amtlichen 3D-Vermessung von Berlin, Wege, Gartenhof und Pergolen aus deren Luftbild. Gartenseite, Seeseite, Turm, Löwenfontäne und die Gartenseite des Casinos sind von Hand nach etwa 25 Fotografien der Schlösserstiftung gezeichnet, die Fenster sind darin gemessen. Von der Ostseite, den Hofwänden, der Seeseite des Casinos, der Kleinen Neugierde und dem Stibadium fanden sich keine guten Fotografien: Fenster und Einzelheiten sind dort teilweise geschätzt. Der Flug fand ohne Laub statt und erfasste die meisten Bäume nicht. Sie sind frei gesetzt, und einige vor den Fassaden fehlen. Vier kleine Häuser unter Bäumen sind schlichte Blöcke. Die Reliefs sind vereinfacht, die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The villa with tower and garden court, the Lion Fountain and the casino above the Havel.','Die Villa mit Turm und Gartenhof, die Löwenfontäne und das Casino über der Havel.']]],
  sights:[[['Garden front','Gartenseite'],M.at(-6,2,9),158,9,42],[['Lion Fountain','Löwenfontäne'],B.at(0,0,6),150,8,24],[['Golden lion','Goldener Löwe'],B.at(-7,0,7.6),165,3,10],[['Porch','Portalvorbau'],M.at(-8,2,9),140,5,15],[['Front towards the lake','Seite zum See'],M.at(-20,-14,9),238,8,36],[['Garden court','Gartenhof'],M.at(-1,-24,7),160,36,42],[['Tower','Turm'],K.at(-11.8,-11.7,22),130,6,24],[['Casino','Casino'],Q.at(0,0,10),121,8,40],[['Pergola above the lake','Pergola über dem See'],Q.at(16,-4,8),340,14,34],[['From above','Von oben'],M.at(0,-10,5),165,40,115]],
  story:[['In 1814 the Prussian chancellor Karl August von Hardenberg bought the estate of Glienicke. From 1816 the young Peter Joseph Lenné laid out the pleasure ground between the manor house and the Havel for him.','1814 erwarb der preußische Staatskanzler Karl August von Hardenberg das Landgut Glienicke. Ab 1816 legte der junge Peter Joseph Lenné für ihn den Pleasureground zwischen Gutshaus und Havel an.'],
    ['Prince Carl of Prussia came back from Italy at 21 with the dream of a villa of his own in a southern landscape. He bought Glienicke in 1824. Karl Friedrich Schinkel first turned the billiard house on the high bank into the casino, then the manor house into a classical villa from 1825 to 1827. The tower followed in 1832, the Lion Fountain in 1838.','Prinz Carl von Preußen kam mit 21 Jahren aus Italien zurück und träumte von einer eigenen Villa in südlicher Landschaft. 1824 kaufte er Glienicke. Karl Friedrich Schinkel machte erst aus dem Billardhaus am hohen Ufer das Casino, dann von 1825 bis 1827 aus dem Gutshaus eine klassizistische Villa. 1832 folgte der Turm, 1838 die Löwenfontäne.'],
    ['Carl was a passionate collector of antiquities. He had fragments of ancient sculptures and sarcophagi set into the walls of the palace and the casino or placed in the garden.','Carl sammelte leidenschaftlich Antiken. Bruchstücke antiker Skulpturen und Sarkophage ließ er in die Wände von Schloss und Casino einsetzen oder im Garten aufstellen.'],
    ['In the Nazi era Julius Lippert, who drove Jewish people out of Berlin’s economy and administration, took hold of the estate. The park was obtained in exchange for shares in a brewery that had been extorted from its Jewish main shareholder Ignatz Nacher. In 1939 Carl’s great-grandson sold the palace far below its value under threat of expropriation. Today it is a museum, with an exhibition on the court gardeners in the west wing.','In der NS-Zeit brachte Julius Lippert, der jüdische Menschen aus Wirtschaft und Verwaltung Berlins vertrieb, das Anwesen an sich. Der Park wurde gegen Anteile einer Brauerei getauscht, die man ihrem jüdischen Hauptaktionär Ignatz Nacher abgepresst hatte. 1939 verkaufte Carls Urenkel das Schloss unter Androhung der Enteignung weit unter Wert. Heute ist es Museum, mit einer Ausstellung über die Hofgärtner im Westflügel.']],
  sources:[['Prussian Palaces and Gardens Foundation: Glienicke Palace (German)','https://www.spsg.de/schloesser-gaerten/objekt/schloss-glienicke'],['Prussian Palaces and Gardens Foundation: Glienicke Villa and Park','https://www.spsg.de/en/press-photo-film/press-material-palaces-gardens-foundation/berlin/press-material-glienicke-villa-and-park'],['Prussian Palaces and Gardens Foundation: Casino Glienicke (German)','https://www.spsg.de/schloesser-gaerten/objekt/casino-glienicke'],['Prussian Palaces and Gardens Foundation: Glienicke in 1936 (German)','https://www.spsg.de/schauplaetze-der-geschichte/schloss-glienicke-1936']]
})
