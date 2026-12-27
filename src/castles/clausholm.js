import {ASHLAR,EARTH,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WATER,within,WOOD} from './kit.js'
import {face,facesOf,mason} from './facade.js'
import {fieldwork,lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/clausholm.js'

// Clausholm south-east of Randers. Outlines from OpenStreetMap in metres around 10.17014 E, 56.38472 N. Heights and windows from four photographs
// of both fronts, solved together with the plan. Level 0 is the paved court.
const POOL=-1.3,EAVES=10.8
const MOAT=[[-17,-53.7],[38,-67.3],[59.1,6.7],[22.7,16.1],[23.3,18.2],[21.8,18.5],[24.1,27.1],[10.8,30.8],[10.2,29.5],[-10.2,35.3],[-9.7,36.5],[-22.7,40.1],[-26.1,31.2],[-62,40.3],[-82.6,-33.4],[-29.7,-50.2],[-38.2,-77.5],[-52.1,-73.1],[-51.2,-68.5],[-60.8,-65.3],[-61.8,-67.7],[-72.9,-64.9],[-100.6,-42],[-102,-38.3],[-95.4,9.9],[-95.2,13.1],[-89.5,51.6],[-85.2,56.1],[-72.7,60.2],[-34.6,53.2],[-32.6,50.7],[-27,49.6],[-24.5,51.4],[-.4,47.2],[-.5,46.4],[8.4,44.1],[8.7,45.3],[27,40.7],[30.4,36.8],[37,34.5],[42.3,37.5],[71.3,30.2],[77.3,25.6],[80.9,19.6],[81.8,12.1],[81.6,3.5],[79,-8.1],[62.4,-54.1],[57.5,-65],[50.2,-75.1],[41.8,-83.9],[32.6,-88.8],[25.5,-90.7],[16.7,-90.7],[-.2,-86],[-.6,-84.1],[-10,-81.7],[-12.7,-84.8],[-25.1,-81.4]]
const PONDS=[[[37.3,51.7],[43,74.4],[98.8,66.4],[89.5,37.3],[85.3,42.7]],[[-16.9,83.8],[-20.8,64],[-61.3,71],[-56.1,89.7]],[[-106.5,80.1],[-131,85],[-128.6,100.2],[-104,96.8]]],LEVELS=[-.3,.2,.2]
const WOODS=[
  [[360,31],[400,200],[511,308],[522,330],[517,374],[553,404],[602,401],[640,439],[640,0],[553,-14],[407,17]],
  [[435,-244],[436,-218],[405,-208],[400,-183],[411,-166],[446,-159],[475,-128],[479,-108],[504,-101],[593,-105],[633,-24],[640,-112],[598,-169],[569,-292],[516,-288],[488,-276],[470,-295],[433,-286],[447,-254]],
  [[268,268],[395,259],[411,269],[430,311],[437,363],[479,387],[558,456],[564,435],[494,373],[504,337],[496,321],[374,196],[362,127],[291,70],[303,137],[328,191],[291,192],[254,260]],
  [[109,-165],[98,-177],[60,-190],[96,-104],[211,-128],[224,-156],[178,-171]],[[115,70],[112,106],[96,146],[117,131],[120,118],[119,78]],[[-81,321],[-48,307],[-48,279],[-130,294],[-128,323]],
  [[-640,72],[-640,366],[-444,352],[-453,156],[-460,135],[-497,149],[-530,132],[-403,100],[-270,89],[-257,66],[-256,50],[-265,49],[-255,-91],[-272,-104],[-281,-125],[-293,-130],[-319,-115],[-348,-120],[-360,-153],[-406,-194],[-409,-226],[-325,-235],[-276,-284],[-220,-312],[-187,-307],[-163,-313],[-137,-353],[-161,-419],[-226,-394],[-302,-385],[-352,-358],[-448,-369],[-504,-365],[-533,-340],[-590,-336],[-640,-323]],
  [[-224,275],[-150,267],[-152,200],[-165,141],[-381,150],[-437,160],[-428,348],[-218,331]],[[-300,-456],[-425,-453],[-443,-444],[-421,-377],[-370,-410],[-337,-373],[-256,-410],[-290,-420]]
]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
/* The axis of the house: u metres to the east and v to the south of the middle of the court front. */
const L=(u,v)=>[-7.5+u*.9646+v*.2635,3.05-u*.2635+v*.9646],back=(x,z)=>[(x+7.5)*.9646-(z-3.05)*.2635,(x+7.5)*.2635+(z-3.05)*.9646]
/* Heights of the garden: terraces that climb the slope in the south, by the distance t from the moat. */
const RISE=[[44,.3],[56,.6],[86,1.2],[96.3,4.7],[118,5.9],[125.6,10],[148,10.8],[157.4,13.6],[172,14]],terrace=t=>{if(t<=44)return .3;for(let i=1;i<RISE.length;i++)if(t<RISE[i][0])return mix(RISE[i-1][1],RISE[i][1],(t-RISE[i-1][0])/(RISE[i][0]-RISE[i-1][0]));return 14}
const T=(x,z)=>.155*x+.988*z,town=townOf(around),moat=lakes([MOAT],{water:POOL,deep:1.4,bank:1.5}),ponds=PONDS.map((r,i)=>lakes([r],{water:LEVELS[i],deep:1.2,bank:2}))
export function land(x,z,natural){
  const r=Math.hypot(x,z-30),far=Math.max(-.6,natural)
  if(r>330)return town.dry(x,z)?far:POOL-1
  const [u,v]=back(x,z),t=T(x,z);let y=mix(Math.min(terrace(t),t>150?Math.max(14,natural-4):99),far,soft(r,150,320))
  if(Math.abs(u)<62&&v>-56&&v<30)y=mix(-.02,-.95,soft(v,8,16))-.25*soft(Math.abs(u),24,34)*(1-soft(v,8,16))
  y=moat(x,z,y);for(const p of ponds)y=p(x,z,y);return y
}
const WHITE='#e9e6e0',STONE='#a59c89',SASH='#3a2c29',PLINTH='#a08a7c',ROOF='#735549',WARM='#8d5d4c',LEAD='#5f6468',GREY='#a29d98',LAWN='#75964a',GRAVEL='#b5aca2'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:ROOF,metal:'#2e3133'}),{rows,block,arch,loose,vase}=m,n=nordic(k,m,{tile:ROOF}),{put,slope}=fieldwork(k,m,n),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),P=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(u0,u1,v0,v1)=>[L(u0,v0),L(u0,v1),L(u1,v1),L(u1,v0)],even=(a,b,c)=>Array.from({length:c},(_,i)=>mix(a,b,(i+.5)/c))
  /* Tall windows with dark brown frames, flush with the white wall; `trim`: a flat frame of stone as on the garden front. */
  const win=(f,y,list,{h=2.28,w=1.33,trim}={})=>{
    loose(SASH,PLAIN,()=>{for(const u of list){block(f,u-.055,u+.055,y,y+h,-.02,-.12);block(f,u-w/2,u+w/2,y+h*.5-.05,y+h*.5+.05,-.02,-.12);block(f,u-w/2-.1,u+w/2+.1,y-.11,y,.09)}})
    if(trim)loose(GREY,PLAIN,()=>{for(const u of list){for(const s of [-1,1])block(f,u+s*(w/2+.15)-.09,u+s*(w/2+.15)+.09,y-.2,y+h+.22,.05);block(f,u-w/2-.06,u+w/2+.06,y+h+.05,y+h+.22,.05);block(f,u-w/2-.06,u+w/2+.06,y-.22,y-.08,.07)}})
    return rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.06],bars:[4,6,SASH],deep:.14}]])
  }
  const cellar=(f,y,list,w=1.15)=>{loose('#2f2a29',PLAIN,()=>{for(const u of list)for(const q of [-.25,0,.25])block(f,u+q*w-.02,u+q*w+.02,y,y+.62,0,-.08)});return list.map(u=>[f.at(u),y,'rect',w,.62,.3,'dark'])}
  const pipe=(f,u,y0=.1)=>loose('#4b4f52',PLAIN,()=>{const [x,z]=f.at(u,.13);k.cone(x,z,.065,.065,y0,EAVES-.45,6);k.beam(n.at(f,u,EAVES-.45,.13),n.at(f,u,EAVES-.12,.42),.12)})
  const cross=(f,u,y,s=.33)=>loose('#2b2b2c',IRON,()=>{block(f,u-s,u+s,y-.035,y+.035,.07,0);block(f,u-.035,u+.035,y-s,y+s,.07,0)}),fork=(f,u,y,s=.3)=>loose('#2b2b2c',IRON,()=>{const q=(a,b)=>n.at(f,u+a,y+b,.05);k.beam(q(0,-s),q(0,.05),.07);for(const e of [-1,1])k.beam(q(0,.05),q(e*s*.6,s+.05),.07)})
  const rail=(pts,h=.95,every=1.1)=>loose('#26282a',IRON,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[2]-a[2]),c=Math.max(1,Math.round(l/every)),p=(t,e)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)+e,mix(a[2],b[2],t)];k.beam(p(0,h),p(1,h),.06);k.beam(p(0,h*.5),p(1,h*.5),.04);for(let j=0;j<=c;j++)k.beam(p(j/c,0),p(j/c,h),.045)}})
  const lamp=(f,u,y)=>loose('#26282a',IRON,()=>{const [x,z]=f.at(u,.5);k.beam(n.at(f,u,y-1,.02),n.at(f,u,y-.35,.5),.05);arch(f,u,y-1.05,y-1.05,.14,.05,.08,10,0,360);k.cone(x,z,.09,.2,y-.35,y+.35,6);k.cone(x,z,.25,.05,y+.35,y+.55,6);k.cone(x,z,.03,.06,y+.55,y+.75,6)})
  /* A flight straight out from a face with `splay` on both sides. */
  const flight=(f,u,y0,y1,w,run,out,splay=0,ink='#8d7f77')=>{const c=Math.round((y1-y0)/.165);k.using({ink,kind:PAVING},()=>{for(let i=0;i<c;i++){const o=out+run*(1-(i+1)/c),s=splay*(1-(i+1)/c),y=y0+(i+1)*(y1-y0)/c;k.solid([f.at(u-w/2-s,o),f.at(u+w/2+s,o),f.at(u+w/2+s,-.05),f.at(u-w/2-s,-.05)],i?y-(y1-y0)/c:y0-.4,y,{under:false})}})}
  const ivy=(f,c,u0,u1,high,y0)=>{for(let i=0;i<c;i++){const u=u0+k.roll()*(u1-u0),y=y0+(high(u)-y0)*k.roll()**.9,q=.2+k.roll()*.24,t=k.roll();loose(['#4d6a34','#5b7a3c','#42592e','#678a45'][i%4],LEAVES,()=>n.sheet(f,[[u-q,y+q*(t-.5)],[u+q*(t-.5),y-q],[u+q,y+q*(.5-t)],[u+q*(.5-t),y+q]],.05+k.roll()*.13))}}
  const flat=(ring,ink,kind,y)=>loose(ink,kind,()=>k.lid(ring,typeof y==='number'?y:(x,z)=>ground(x,z)+.06))

  /* ---- The house: three wings round the court, with two short wings on the garden ---- */
  const G=.35,ring=[[-21.1,-33.3],[-21.1,28.2],[-13,28.2],[-13,17.5],[13,17.5],[13,28.2],[21.1,28.2],[21.1,-33.3],[11.2,-33.3],[11.2,0],[7.6,0],[7.6,-G],[-7.6,-G],[-7.6,0],[-11.2,0],[-11.2,-33.3]].map(q=>L(...q))
  const [W,sw,swIn,S,seIn,se,E,ne,ceast,ca,,M,,cb,cwest,nw]=facesOf(ring)
  const S1=2.53,S2=6.98,mid=M.long/2,bays=[-6.02,-3.02,0,3.02,6.02],nine=[-31.05,-27.45,-23.95,-20.45,-17,-13.4,-9.6,-5.8,-1.95],south=[-12.1,-9.08,-6.06,-3.04,.05,3.08,6.08,9.06,12.08].map(u=>u+13),eastU=nine.map(v=>v+33.3),westU=nine.map(v=>-v)
  const open=[],low=[],put_=(...l)=>open.push(...l.flat()),outer=even(0,61.5,17)
  put_(win(M,S1,bays.filter(Boolean).map(u=>mid+u)),win(M,S2,bays.map(u=>mid+u)),win(ca,S1,[2.15]),win(ca,S2,[2.15]),win(cb,S1,[1.45]),win(cb,S2,[1.45]))
  for(const [f,l] of [[ceast,eastU],[cwest,westU]]){put_(win(f,S1,l.filter((_,i)=>i!==4)),win(f,S2,l));low.push(...cellar(f,.12,l.filter((_,i)=>i!==4&&i!==3)))}
  put_(win(ne,S1,[2.9,6.8]),win(ne,S2,[2.9,6.8]),win(nw,S1,[3.1,7]),win(nw,S2,[3.1,7]))
  for(const f of [W,E]){put_(win(f,S1,outer),win(f,S2,outer));low.push(...cellar(f,.05,outer.filter((_,i)=>i%2)))}
  put_(win(S,S1,south.filter((_,i)=>i!==4),{trim:true}),win(S,S2,south,{trim:true}));for(const f of [swIn,seIn])put_(win(f,S1,[1.9,5.35,8.8],{trim:true}),win(f,S2,[1.9,5.35,8.8],{trim:true}))
  low.push(...cellar(M,.12,[mid-6,mid+6,mid-3.6]),...cellar(ca,.12,[2.1]),...cellar(cb,.12,[1.5]),...cellar(S,.1,[south[1],south[2],south[6],south[7]]),...cellar(sw,-.2,[4]),...cellar(se,-.2,[4]))
  const doorway=[[M.at(mid),1.63,'rect',1.55,2.85,.45,'door'],[S.at(south[4]),1.55,'rect',1.35,3.2,.16,'glass'],[ceast.at(33.3-16.35),1.78,'rect',1.15,2.75,.3,'door'],[cwest.at(16.35),1.78,'rect',1.15,2.75,.3,'door']]
  story(['Main building','Hauptgebäude'],['Ernst Brandenburger built this house of two storeys between 1693 and 1699 for the grand chancellor Conrad Reventlow. It took the place of an older house with four wings.','Ernst Brandenburger baute dieses zweigeschossige Haus zwischen 1693 und 1699 für den Großkanzler Conrad Reventlow. Es ersetzte ein älteres Haus mit vier Flügeln.'],()=>{
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring,.9,EAVES+.3,{openings:[...open,...doorway],under:false}));k.using({ink:PLINTH,kind:ASHLAR},()=>k.solid(grow(ring,.07),-1.7,.92,{openings:low,under:false}))
    const edge=[...ring.slice(13),...ring.slice(0,11)],band=(o,a,b)=>k.band(edge,0,1e3,-.1,o,EAVES+a,EAVES+b,{closed:false});loose('#f1efea',PLAIN,()=>{band(.1,-.62,-.5);band(.2,-.5,-.28);band(.34,-.28,-.12)});loose('#55504e',PLAIN,()=>band(.5,-.12,.02))
    for(const [f,l] of [[ceast,[.35,19,33]],[cwest,[.3,14.3,32.95]],[S,[.25,8.5,17.6,25.75]],[W,[.4,20,41,61.1]],[E,[.4,20,41,61.1]],[sw,[.3]],[se,[7.8]]])for(const u of l)pipe(f,u,f===S||f===sw||f===se?-.9:0)
    for(const u of [-4.4,-3.3,-1.5,1.6,2.7,4.05])cross(M,mid+u,6.02);for(const u of [-4.45,-2.68,-1.45,1.6,3.35,4.55])cross(S,13+u,5.95)
    ivy(sw,1500,.1,8,u=>9.6-Math.abs(u-3)*.5+Math.sin(u*2)*.5,-1);ivy(se,1500,.1,8,u=>9.3-Math.abs(u-5)*.6+Math.sin(u*2.3)*.5,-1);ivy(swIn,260,0,2.2,u=>7-u*2.6,-1);ivy(seIn,260,8.5,10.7,u=>7-(10.7-u)*2.6,-1)
  })
  story(['Gable and clock','Giebel und Uhr'],['The Swedish architect Nicodemus Tessin the Younger drew the wide gable and the portal of the court front in 1695.','Der schwedische Architekt Nicodemus Tessin der Jüngere entwarf 1695 den breiten Giebel und das Portal der Hofseite.'],()=>{
    const attic=box(-7.6,7.6,-G,2.4),f=face(L(7.6,-G),L(-7.6,-G)),y=12.95,A=16.72;k.using({ink:WHITE,kind:PLASTER},()=>{k.solid(attic,EAVES-.32,y,{under:false,openings:bays.map(u=>[f.at(mid+u),11.12,'ring',.92,.92,.2,'glass'])});n.sheet(f,[[0,y],[f.long,y],[mid,A]],.02)})
    loose('#f4f2ee',PLAIN,()=>{for(const u of bays){arch(f,mid+u,11.58,11.58,.6,.1,.04,20,0,360)}block(f,-.12,f.long+.12,y-.34,y-.16,.14);block(f,-.25,f.long+.25,y-.16,y+.05,.34);for(const s of [-1,1]){k.beam(n.at(f,mid+s*(mid+.35),y+.12,.12),n.at(f,mid,A+.16,.12),.5,.2);k.beam(n.at(f,mid+s*(mid-.5),y+.16,.04),n.at(f,mid,A-.1,.04),.16,.12)}arch(f,mid,14.1,14.1,.86,.05,.05,24,0,360)})
    loose(LEAD,PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(f,mid+s*(mid+.4),y+.2,.12),n.at(f,mid,A+.28,.12),.56,.05)})
    loose('#3a3c3e',PLAIN,()=>{for(const u of bays)for(let i=0;i<6;i++){const a=i*Math.PI/3;k.beam(n.at(f,mid+u,11.58,-.12),n.at(f,mid+u+Math.cos(a)*.45,11.58+Math.sin(a)*.45,-.12),.035)}})
    const dial=(r,o,ink)=>loose(ink,PLAIN,()=>n.sheet(f,Array.from({length:20},(_,i)=>[mid+Math.cos(i*.31416)*r,14.1+Math.sin(i*.31416)*r]),o));dial(.38,.05,'#8b8f90');dial(.2,.06,'#b9bbb9');loose('#1f2123',PLAIN,()=>{k.beam(n.at(f,mid,14.1,.08),n.at(f,mid+.05,14.4,.08),.05);k.beam(n.at(f,mid,14.1,.08),n.at(f,mid-.2,14.2,.08),.05);for(let i=0;i<12;i++){const a=i*.5236;k.beam(n.at(f,mid+Math.cos(a)*.28,14.1+Math.sin(a)*.28,.07),n.at(f,mid+Math.cos(a)*.35,14.1+Math.sin(a)*.35,.07),.03)}})
    loose('#26211f',PLAIN,()=>block(f,mid-.28,mid+.28,15.2,15.7,.03));for(const u of [-4.42,4.42])fork(f,mid+u,13.45);for(const u of [-1.55,1.55])fork(f,mid+u,13.35,.2);for(const u of [-1.17,1.17])fork(f,mid+u,15.05);for(const u of [-6.77,-4.51,-1.5,1.5,4.51,6.77])cross(f,mid+u,10.95)
    // The roof behind the gable runs back into the main roof.
    for(const s of [-1,1])slope(ROOF,TILES,P(s*7.95,-.45,y+.02),P(0,-.45,A+.14),P(0,7.1,A+.14),P(s*7.95,2.75,y+.02));loose('#e9e8e4',PLAIN,()=>k.cone(...L(0,.4),.05,.03,A,A+5.2,6))
  })
  const main=18.4,crest=16.5
  story(['Roofs','Dächer'],['The roofs of red tiles are hipped at every end. The ridge over the middle stands two metres above those of the side wings.','Die roten Ziegeldächer sind an allen Enden abgewalmt. Der First der Mitte liegt zwei Meter über denen der Seitenflügel.'],()=>{
    const o=.48,Y=EAVES,a=[P(-14,8.75,main),P(14,8.75,main)],c=[P(-21.1-o,-o,Y),P(-21.1-o,17.5+o,Y),P(21.1+o,17.5+o,Y),P(21.1+o,-o,Y)]
    const on=(u,v)=>P(u,v,Y+(v+o)*(main-Y)/(8.75+o));for(const s of [-1,1])slope(ROOF,TILES,on(s*21.58,-o),on(s*7.6,-o),on(s*7.6,8.75),on(s*14,8.75));slope(ROOF,TILES,on(-7.6,.6),on(7.6,.6),on(7.6,8.75),on(-7.6,8.75));slope(WARM,TILES,c[1],c[2],a[1],a[0]);slope(ROOF,TILES,c[0],c[1],a[0]);slope(ROOF,TILES,c[2],c[3],a[1])
    const ridge=(p,q)=>loose('#8b5a4b',PLAIN,()=>k.beam(p,q,.3,.2));ridge(...a);for(const [i,j] of [[0,0],[1,0],[2,1],[3,1]])ridge(c[i],a[j])
    for(const s of [-1,1]){
      const u0=s*(21.1+o),u1=s*(11.2-o),u2=s*(13-o),c0=s*16.15,p=P(c0,-29.3,crest),q=P(s*17.05,24.2,crest-.4),h=P(c0,8,crest),A=P(u0,-33.3-o,Y),B=P(u1,-33.3-o,Y),C=P(u0,28.2+o,Y),D=P(u2,28.2+o,Y)
      slope(ROOF,TILES,A,B,p);slope(ROOF,TILES,B,P(u1,8,Y),h,p);slope(ROOF,TILES,A,P(u0,8,Y),h,p);slope(WARM,TILES,P(u0,8,Y),C,q,h);slope(WARM,TILES,P(u2,8,Y),D,q,h);slope(WARM,TILES,C,D,q)
      ridge(p,h);ridge(h,q);for(const e of [A,B])ridge(e,p);for(const e of [C,D])ridge(e,q)
      loose(LEAD,PLAIN,()=>{const v=(5.7/5.45),w=7.6/9.23;k.beam(P(s*(11.2-o),-o,Y+.06),P(s*(11.2-o+5.2*w/v),-o+5.2,Y+5.2*w),.3,.08);k.beam(P(s*(13-o),17.5+o,Y+.06),P(s*(13-o+3.4),17.5+o-4.1,Y+3.4),.3,.08)})
      const g=W.frame(0),stack=(v,y0,y1,l,w)=>{const [x,z]=L(v[0],v[1]),e={...g,x,z};k.using({ink:'#cfc9c1',kind:PLASTER},()=>k.box(e,l,w,y0,y1,{under:false}));loose('#8d8883',PLAIN,()=>{k.box(e,l+.16,w+.16,y0+1.1,y0+1.25);k.box(e,l+.2,w+.2,y1-.28,y1-.12);k.box(e,l+.1,w+.1,y1-.12,y1);});loose('#2b2725',PLAIN,()=>k.box(e,l-.4,w-.4,y1-.02,y1+.02))}
      stack([s*10.95,8.75],17.6,20.75,1.15,1.75);stack([c0,-24.6],15.6,18.2,1.3,.95);stack([c0,-15.8],15.6,18,1.2,.95);stack([c0,-4.3],15.6,18.4,2,1.15)
      for(const [u,v] of [[s*9.3,1.4],[s*9.3,16.1],[s*4.3,15.9]]){const y=Y+(v<8?v+o:17.5+o-v)*7.6/9.23;loose('#c9ced2',GLASS,()=>put([[u-.22,v-.2],[u+.22,v-.2],[u+.22,v+.2],[u-.22,v+.2]].map(([a,b])=>P(a,b,y+.1+(b-v)*(v<8?1:-1)*.823)),[0,1,0]))}
    }
  })
  story(['Portal','Portal'],['A sandstone portal leads into the house. Above it stand the arms in a wreath with garlands and, over the window, a second coat of arms.','Ein Portal aus Sandstein führt ins Haus. Darüber stehen ein Wappen im Kranz mit Girlanden und über dem Fenster ein zweites Wappen.'],()=>{
    loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const c=mid+s*1.12;block(M,c-.27,c+.27,1.6,4.55,.2);block(M,c-.33,c+.33,1.6,2.35,.3);block(M,c-.17,c+.17,2.6,4.2,.27);block(M,c-.34,c+.34,4.5,4.72,.33)}block(M,mid-.86,mid+.86,4.45,4.72,.16);block(M,mid-1.46,mid+1.46,4.72,5.05,.24);block(M,mid-1.42,mid+1.42,5.05,5.32,.2);block(M,mid-1.62,mid+1.62,5.32,5.5,.5)})
    const knot=(u,y,r)=>{const [x,z]=M.at(mid+u,.16);k.cone(x,z,r*.5,r,y-r,y,6,{under:false});k.cone(x,z,r,r*.3,y,y+r,6)};loose('#6d6455',PLAIN,()=>{
      arch(M,mid,6.35,6.35,.42,.2,.22,16,0,360);for(let i=0;i<18;i++){const a=i*.349;knot(Math.cos(a)*.56,6.35+Math.sin(a)*.56,.12)}for(const s of [-1,1]){const q=[[1.5,5.62],[1.32,5.75],[1.18,5.95],[1.08,6.18],[1,6.42],[.93,6.65],[.9,6.86],[1,7.02],[1.16,7.04],[1.28,6.94],[1.33,6.78]];q.forEach(([a,b],i)=>knot(s*a,b,i<7?.17-.006*i:.1))}block(M,mid-.22,mid+.22,6.85,7.2,.24);block(M,mid-.75,mid+.75,5.5,5.72,.22)
      const y=10,c=[[-.55,-.62],[.55,-.62],[.62,-.1],[.78,.1],[.55,.2],[.6,.5],[.25,.55],[0,.82],[-.25,.55],[-.6,.5],[-.55,.2],[-.78,.1],[-.62,-.1]];n.sheet(M,c.map(([a,b])=>[mid+a,y+b]),.16);block(M,mid-.5,mid+.5,y-.6,y+.45,.15);block(M,mid-.3,mid+.3,y+.35,y+.7,.2);for(const s of [-1,1])for(const [a,b,e] of [[.5,-.5,.14],[.6,-.2,.15],[.66,.12,.16],[.5,.4,.14],[.25,.6,.12]])knot(s*a,y+b,e);knot(0,y+.82,.12)
    });loose('#8c8271',PLAIN,()=>{n.sheet(M,Array.from({length:14},(_,i)=>[mid+Math.cos(i*.4488)*.42,6.35+Math.sin(i*.4488)*.42]),.2);k.beam(n.at(M,mid,6.05,.25),n.at(M,mid,6.55,.25),.24);block(M,mid-.3,mid+.3,9.55,10.2,.2);block(M,mid-.04,mid+.04,9.55,10.2,.25);block(M,mid-.3,mid+.3,9.85,9.92,.25)})
    loose('#3b4147',WOOD,()=>{for(const s of [-1,1]){block(M,mid+s*.39-.37,mid+s*.39+.37,1.66,4.45,-.24,-.4);for(let i=0;i<9;i++)k.beam(n.at(M,mid+s*.06,2+i*.27,-.22),n.at(M,mid+s*.72,1.8+i*.27,-.22),.03)}})
    for(const s of [-1.86,1.86])lamp(M,mid+s,4.1)
    flight(M,mid,0,1.63,3,2.7,.75,1.9);rail([n.at(M,mid-3.2,.2,3.2),n.at(M,mid-1.62,1.63,.85),n.at(M,mid-1.62,1.63,.1)]);rail([n.at(M,mid+3.2,.2,3.2),n.at(M,mid+1.62,1.63,.85),n.at(M,mid+1.62,1.63,.1)])
  })
  // The doors of the side wings, reached by stairs along the wall.
  story(['Doors of the side wings','Türen der Seitenflügel'],['A flight of steps along the wall leads up to a door under a small pediment in each side wing.','Eine Treppe entlang der Mauer führt in jedem Seitenflügel zu einer Tür unter einem kleinen Giebel.'],()=>{for(const [f,u,d] of [[ceast,33.3-16.35,-1],[cwest,16.35,1]]){
    loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.72-.14,u+s*.72+.14,1.78,4.6,.14);block(f,u-.95,u+.95,4.55,4.8,.22);n.sheet(f,[[u-.95,4.8],[u+.95,4.8],[u,5.45]],.14);for(const s of [-1,1])k.beam(n.at(f,u+s*1.02,4.82,.12),n.at(f,u,5.5,.12),.26,.12)});loose('#51433a',WOOD,()=>{block(f,u-.56,u+.56,1.8,4.5,-.16,-.28);for(const [a,b] of [[2,2.9],[3.1,4.2]])for(const s of [-1,1])block(f,u+s*.27-.19,u+s*.27+.19,a,b,-.13,-.2)})
    k.using({ink:'#8d7f77',kind:PAVING},()=>{k.solid([f.at(u-1.35,1.75),f.at(u+1.35,1.75),f.at(u+1.35,-.05),f.at(u-1.35,-.05)],-.4,1.76,{under:false});for(let i=0;i<10;i++){const a=u+d*1.35,b=a+d*(3-i*.3);k.solid((d>0?[[a,1.75],[b,1.75],[b,-.05],[a,-.05]]:[[b,1.75],[a,1.75],[a,-.05],[b,-.05]]).map(q=>f.at(...q)),-.4,(i+1)*.16,{under:false})}})
    rail([n.at(f,u+d*4.3,.1,1.65),n.at(f,u+d*1.35,1.76,1.65),n.at(f,u-d*1.3,1.76,1.65),n.at(f,u-d*1.3,1.76,.1)]);lamp(f,u-d*1.25,4)
  }})
  story(['Garden front','Gartenseite'],['Behind the garden front lie the dining hall and, above it, a larger hall with a high vaulted stucco ceiling. Frederik IV had the two short wings beside it added after he took over Clausholm in 1718.','Hinter der Gartenseite liegen der Speisesaal und darüber ein größerer Saal mit hoch gewölbter Stuckdecke. Friedrich IV. ließ die beiden kurzen Flügel daneben anfügen, nachdem er Clausholm 1718 übernommen hatte.'],()=>{
    const c=south[4],y=1.5,w='#eeece6';loose('#cfcac2',PLAIN,()=>block(S,c-4.15,c+4.15,y-.14,y,2.1,0));loose(w,PLAIN,()=>{
      for(const s of [-1,1]){const a=c+s*1.1,b=c+s*4.1,q=(u,h,o)=>n.at(S,u,y+h,o);for(const [p,r] of [[q(a,0,2),q(b,0,2)],[q(b,0,2),q(b,0,.1)]])for(const h of [.12,.95])k.beam(p.map((v,i)=>i===1?v+h:v),r.map((v,i)=>i===1?v+h:v),.12,.1);for(let i=0;i<14;i++){const [x,z]=S.at(mix(a,b,(i+.5)/14),2);k.cone(x,z,.05,.075,y+.15,y+.45,5,{under:false});k.cone(x,z,.075,.045,y+.45,y+.92,5,{under:false})}for(let i=0;i<8;i++){const [x,z]=S.at(b,mix(.2,1.9,(i+.5)/8));k.cone(x,z,.05,.075,y+.15,y+.45,5,{under:false});k.cone(x,z,.075,.045,y+.45,y+.92,5,{under:false})}
        for(const u of [a,b])k.box(S.frame(u,2),.16,.16,-1.2,y+1.05);k.beam(n.at(S,a,y-.05,2.05),n.at(S,a,-.9,5.1),.1,.34)}
    });loose('#5d5a56',WOOD,()=>{const d=15;for(let i=0;i<d;i++)block(S,c-1.02,c+1.02,mix(-.95,y,(i+.4)/d),mix(-.95,y,(i+.75)/d),2.05+(d-i)*.2,2.05+(d-i-1.25)*.2)})
    loose(SASH,PLAIN,()=>{block(S,c-.04,c+.04,1.55,4.75,-.03,-.13);for(const y of [2.4,3.1,3.8,4.3])block(S,c-.66,c+.66,y-.03,y+.03,-.03,-.13)});loose(GREY,PLAIN,()=>{for(const s of [-1,1])block(S,c+s*.8-.09,c+s*.8+.09,1.5,5,.06);block(S,c-.89,c+.89,4.8,5,.06)})
    for(let i=0;i<34;i++){const u=k.roll()*26;if(Math.abs(u-c)>1.6)tree(...S.at(u,.7+k.roll()*.5),{h:.9+k.roll()*.7,kind:'bush',ink:['#4f6a35','#5f7a3e','#3f5930'][i%3]})}
  })

  /* ---- Court, drive and island ---- */
  const strip=(a,b,o0,o1,ink,kind,dy=.05,y)=>{const f=face(a,b),c=Math.max(1,Math.ceil(f.long/1.6)),p=(u,o)=>{const [x,z]=f.at(u,o);return [x,(y??ground(x,z))+dy,z]};loose(ink,kind,()=>{for(let i=0;i<c;i++)put([p(i*f.long/c,o0),p((i+1)*f.long/c,o0),p((i+1)*f.long/c,o1),p(i*f.long/c,o1)],[0,1,0])})}
  story(['Court and drive','Hof und Zufahrt'],['The drive crosses the moat from the north and runs straight to the portal. House, stables, farm and garden follow one long axis.','Die Zufahrt überquert den Graben von Norden und führt gerade auf das Portal zu. Haus, Ställe, Gutshof und Garten folgen einer langen Achse.'],()=>{
    flat(box(-11.1,11.1,-30.2,-.1),'#a8a199',PAVING,.03);flat(box(-2.4,2.4,-30.2,-4),'#bdb6ac',PAVING,.05);strip(L(0,-30),L(-.6,-91),-2.9,2.9,GRAVEL,EARTH,.07);for(const s of [-1,1])strip(L(s*3.05,-30),L(-.6+s*3.05,-86),-.2,.2,'#c9c2b6',PAVING,.12)
    for(const s of [-1,1]){const [x,z]=L(s*2.95,-29.3);k.using({ink:STONE,kind:PLAIN},()=>k.box({...M.frame(0),x,z},.85,.85,-.1,.5));vase(x,.5,z,1.25,{ink:STONE,fill:'#9a4a3c'})}
    strip([-3,-93.5],[-56,-77.5],-2,2,GRAVEL,EARTH,.08);strip([-56,-77.5],[-72,-75],-1.8,1.8,GRAVEL,EARTH,.08);strip([0,-94.5],[81,-119],-2,2,GRAVEL,EARTH,.08);strip([-34.8,-88],[-49,-138],-2.6,2.6,GRAVEL,EARTH,.09)
  })
  const inset=(r,d)=>grow(r,-d),EASTI=[[-13.6,-51.3],[36.2,-63.6],[55.8,5.2],[23.5,13.6]],WESTI=[[-29.4,-47.2],[-79.4,-31.3],[-60.3,37.2],[-27.6,28.9]]
  story(['Moat and island','Graben und Insel'],['The name goes back to a man called Klak and his islet, first written down in 1330. Hedges and clipped lime trees line the island inside the broad moat.','Der Name geht auf einen Mann namens Klak und seinen Holm zurück, erstmals 1330 geschrieben. Hecken und gestutzte Linden säumen die Insel im breiten Graben.'],()=>{
    for(const r of [EASTI,WESTI])n.hedge(r,-.1,{h:1.75,w:1.5,ink:'#4a6130'})
    loose('#a89f92',PAVING,()=>{for(let i=0;i<17;i++){const f=face(MOAT[i],MOAT[i+1]),c=Math.max(1,Math.round(f.long/1.5));for(let j=0;j<c;j++){const a=j*f.long/c+.03,b=(j+1)*f.long/c-.03;k.solid([f.at(a,.5),f.at(b,.5),f.at(b,-.35),f.at(a,-.35)],POOL-.8,POOL+.42+k.roll()*.06,{under:false})}}})
    // Lawn from the stones at the water up to the level of the island.
    loose(LAWN,EARTH,()=>{for(let i=0;i<16;i++){const f=face(MOAT[i],MOAT[i+1]),s=within(MOAT,...f.at(f.long/2,.8))?-1:1,c=Math.max(1,Math.round(f.long/3)),p=(u,o)=>{const [x,z]=f.at(u,s*o);return [x,o<1?POOL+.38:Math.max(POOL+.4,ground(x,z)+.05),z]};for(let j=0;j<c;j++)put([p(j*f.long/c,.3),p((j+1)*f.long/c,.3),p((j+1)*f.long/c,2.3),p(j*f.long/c,2.3)],[0,1,0])}})
  })
  /* An old lime tree: a crown of many heaps of leaves that hangs low over a thick trunk. */
  const great=(x,z,h)=>{const y=ground(x,z)-.2,ink=['#557233','#5f7d3a','#4c682f'];loose('#5b4a39',WOOD,()=>{k.cone(x,z,h*.035,h*.024,y,y+h*.42,7);for(let i=0;i<4;i++){const a=i*1.57+k.roll();k.beam([x,y+h*.24,z],[x+Math.cos(a)*h*.16,y+h*.46,z+Math.sin(a)*h*.16],h*.022)}})
    for(let i=0;i<26;i++){const t=i/25,a=i*2.4+k.roll()*.6,d=h*(i<10?.27:i<20?.21:.07)*(.8+k.roll()*.35),v=y+h*(i<10?.33+k.roll()*.12:i<20?.5+k.roll()*.14:.7+k.roll()*.12),r=h*(.12+k.roll()*.04),c=[x+Math.cos(a)*d,z+Math.sin(a)*d],w=[k.roll()*.12+.9,k.roll()*.25+.6];loose(ink[i%3],LEAVES,()=>{k.cone(...c,r*.5,r,v-r*.75,v-r*.05,7,{under:false});k.cone(...c,r,r*w[1],v-r*.05,v+r*.55,7,{under:false});k.cone(...c,r*w[1],0,v+r*.55,v+r*w[0],7,{under:false})})}}
  const lime=(x,z,h)=>tree(x,z,{h,kind:'round',ink:['#5c7a36','#668640','#52702f'][Math.floor(k.roll()*3)]}),row=(list,every,h)=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),c=Math.round(f.long/every);for(let j=0;j<c;j++)lime(...f.at((j+.5)*f.long/c,(k.roll()-.5)*.5),h*(.9+k.roll()*.2))}}
  row([[21.5,12.3],[53.2,3.2],[35.1,-61],[-12.7,-49.3]],7.5,7);row([[22,7.4],[47.4,.2],[31.8,-56.4],[-13.1,-45.1]],7.5,6.6);row([[-29.9,-44.5],[-76.2,-29.6],[-59.2,34],[-28.6,26.2]],7.5,7);row([[-28.3,21.5],[-56,28.8],[-71.2,-26.8],[-28.6,-40.4]],7.5,6.6)
  row([[-105.8,-316.7],[-55,-145.5]],11,15);row([[-98.9,-317.6],[-48.3,-148.3]],11,15);row([[56.9,-128.1],[38,-193.7]],10,13);row([[-21.7,61.1],[-95.2,75.4],[-251.8,105.6]],10,16);row([[-20.7,55.7],[-98,69.9],[-269.6,101.3]],10,16);row([[33.1,46.2],[75.4,36.7],[85.6,28.7],[89.9,8.2],[85.5,-10.7],[66.5,-57.5],[56.3,-75],[41.9,-88.4],[18.1,-94.5]],8.5,12);row([[39.8,49.3],[84.4,41.1]],8.5,12)

  /* ---- The cascade garden ---- */
  const Q=[[5.5,48.6],[14.6,81.7],[16.1,87],[18.6,96],[23.4,113],[25.1,118],[26.9,125.4],[31.8,144],[34.7,156.5]]
  story(['Bridge over the moat','Brücke über den Graben'],['A narrow bridge leads from the garden front over the moat to the terraces.','Eine schmale Brücke führt von der Gartenseite über den Graben zu den Terrassen.'],()=>{
    strip(L(0,23),L(.2,30.6),-1.2,1.2,'#a9a199',PAVING,.06);strip(L(-22,28.9),L(22,28.9),-.8,.8,'#b9aa9c',EARTH,.12)
    n.vaulted(L(.35,29.8),L(.35,44.2),3.2,3,-.45,.25,{sea:POOL,pier:1.1,foot:-2.8,spring:-1.2,ink:'#8d857b',edge:'#a9a199'});rail([P(-1.1,30,-.3),P(-1.1,44,-.1)],.95,2.4);rail([P(1.8,30,-.3),P(1.8,44,-.1)],.95,2.4)
  })
  story(['Cascades','Kaskaden'],['Tessin sent drawings for a cascade garden on the steep slope. Frederik IV had it laid out around 1725 to plans by Johan Cornelius Krieger. C. Th. Sørensen gave it its present modern form from 1972 to 1976.','Tessin lieferte Zeichnungen für einen Kaskadengarten am steilen Hang. Friedrich IV. ließ ihn um 1725 nach Plänen von Johan Cornelius Krieger anlegen. C. Th. Sørensen gab ihm 1972 bis 1976 seine heutige moderne Form.'],()=>{
    for(const [i,j] of [[0,1],[3,4],[6,7]]){const [a,b]=[Q[i],Q[j]];strip(a,b,-.75,.75,'#7d8d90',WATER,.07);const f=face(a,b),c=Math.round(f.long/.62);loose('#a9a4a0',PAVING,()=>{for(let e=0;e<c;e++)for(const s of [-1,1]){const u=e*f.long/c+.02,w=u+f.long/c-.05,p=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+.11,z]};put([p(u,s*.75),p(w,s*.75),p(w,s*2.05),p(u,s*2.05)],[0,1,0])}});for(let u=2.5;u<f.long-1;u+=5.2)for(const s of [-1,1]){const [x,z]=f.at(u,s*3.3),y=ground(x,z),r=.62;loose(['#4a6a30','#547638'][u%2>1?1:0],LEAVES,()=>{k.cone(x,z,r*.6,r,y-.05,y+r*.75,9,{under:false});k.cone(x,z,r,r*.72,y+r*.75,y+r*1.4,9,{under:false});k.cone(x,z,r*.72,0,y+r*1.4,y+r*1.8,9,{under:false})})}}
    // Stairs on both sides of the falls.
    for(const [i,j] of [[1,3],[4,6],[7,8]]){const f=face(Q[i],Q[j]),y0=ground(...f.at(0)),y1=ground(...f.at(f.long)),c=Math.round((y1-y0)/.17);k.using({ink:'#9f9992',kind:PAVING},()=>{for(let e=0;e<c;e++)for(const s of [-1,1]){const u=e*f.long/c,w=f.long,q=s>0?[1.9,3.5]:[-3.5,-1.9];k.solid([f.at(u,q[1]),f.at(w,q[1]),f.at(w,q[0]),f.at(u,q[0])],y0+(e-1)*(y1-y0)/c-.3,y0+(e+1)*(y1-y0)/c+.03,{under:false})}})
      loose('#8a8580',PAVING,()=>{for(let e=0;e<6;e++){const u=f.long*(.42+e*.095);k.solid([f.at(u,.95),f.at(f.long,.95),f.at(f.long,-.95),f.at(u,-.95)],y0-.5,mix(y0,y1,.45+e*.105),{under:false})}});loose('#aebbbd',WATER,()=>{for(let e=0;e<6;e++){const a=f.long*(.42+e*.095),b=a+f.long*.095,y=mix(y0,y1,.45+e*.105)+.03;put([n.at(f,a,y,.7),n.at(f,b,y,.7),n.at(f,b,y,-.7),n.at(f,a,y,-.7)],[0,1,0])}})
      // Basin with a bowl on a square pillar, inside a ring of ivy.
      const [x,z]=f.at(f.long*.12),y=y0+.1,spray=(r,y0,y1,c)=>{for(let e=0;e<c;e++){const a=e/c*6.283+k.roll()*.2,h=r+k.roll()*.05;loose('#e6edef',PLAIN,()=>k.beam([x+Math.cos(a)*h,y1,z+Math.sin(a)*h],[x+Math.cos(a)*(h+.1),y0+k.roll()*.3,z+Math.sin(a)*(h+.1)],.05))}}
      loose('#4d6430',LEAVES,()=>{for(let e=0;e<20;e++){const a=e/20*6.283,p=[x+Math.cos(a)*2.75,z+Math.sin(a)*2.75];k.cone(...p,.55,.5,y-.7,y+.42+k.roll()*.15,6,{under:false})}});loose('#5f8285',WATER,()=>k.cone(x,z,2.5,2.5,y-.4,y+.06,24));const big=i===4,R=big?1.35:.8,H=big?1.75:.75;loose('#6d6052',PLAIN,()=>{k.box({...f.frame(0),x,z},big?.55:.4,big?.55:.4,y-.3,y+H-.2);k.cone(x,z,.5*R,R,y+H-.25,y+H,24);k.cone(x,z,R,R*.96,y+H,y+H+.14,24)});loose('#dfe9ec',WATER,()=>k.cone(x,z,R*.9,R*.9,y+H+.1,y+H+.16,20));loose('#eef3f4',PLAIN,()=>{k.cone(x,z,.3*R,.2*R,y+H+.15,y+H+.5,9);k.cone(x,z,.2*R,0,y+H+.5,y+H+.95,9)});spray(R,y+.05,y+H,big?44:26)
    }
    const J=L(.35,44.7);for(const s of [-1,1]){n.hedge([[5.5+s*3.1+0,52.4-s*.8],[5.5+s*22,52.4-s*3.6]],.55,{h:.55,w:.9,ink:'#46602f'});for(const [a,b] of [[[17.6+s*2.4,94.7-s*.4],[17.6+s*9,94.7-s*1.4]]])n.hedge([a,b],ground(...a)+.05,{h:.55,w:1,ink:'#46602f'})}
    for(const [a,b,h] of [[[-64,106],[12.6,94.1],1.1],[[23.9,92.1],[99.1,79.6],1.1],[[-78.6,139.1],[22,123.5],1.1],[[108.6,108.2],[31.2,120.9],1.1],[[30.8,153.1],[-31.1,161.4],1.4],[[39.3,152],[72.2,148.1],1.4]]){const f=face(a,b),c=Math.round(f.long/8);for(let e=0;e<c;e++){const p=f.at(e*f.long/c),q=f.at((e+1)*f.long/c);n.hedge([p,q],(ground(...p)+ground(...q))/2,{h,w:.9,ink:'#4b6431'})}}
    const bench=(x,z)=>{const y=ground(x,z),g={...S.frame(0),x,z};loose('#d6d2c8',PLAIN,()=>{k.box(g,.55,2.2,y+.42,y+.55);for(const s of [-1,1])k.box({...g,x:x+s*.75*g.uz*-1,z:z+s*.75*g.ux},.45,.25,y-.1,y+.42)})};for(const [x,z] of [[27.5,97.5],[9.5,100.3],[31,117.6],[-8,51.5],[18,48.6]])bench(x,z)
    strip([-86,105.9],[-67,108.3],-1.1,1.1,GRAVEL,EARTH,.06);strip([-67.4,108.3],[13.8,95.4],-1.1,1.1,GRAVEL,EARTH,.06);strip([22.6,94],[106.9,78.8],-1.1,1.1,GRAVEL,EARTH,.06);strip([-59.8,162.1],[31,154.6],-1.2,1.2,GRAVEL,EARTH,.06);strip([39,153.4],[88,143.6],-1.2,1.2,GRAVEL,EARTH,.06);strip([-105,77.5],[30.4,51.2],-1.3,1.3,'#bfae9e',EARTH,.06);strip([-107,-39],[-86,105.9],-1.3,1.3,GRAVEL,EARTH,.06)
  })
  loose('#4c5c4c',WATER,()=>PONDS.forEach((r,i)=>k.lid(r,LEVELS[i])))
  // Great limes that frame the view, trees of the park.
  for(const [x,z,h] of [[4,71,19],[25,65,19],[1,79,18],[29.5,76,18],[-9,69,16],[2,113,17],[41,104,17],[-14,117,16],[56,99,15],[8,137,15],[47,131,15],[-30,133,16],[72,122,16],[-55,130,15],[-70,122,14],[92,112,14],[118,40,12],[104,-22,13],[112,8,14],[-112,20,13],[-118,-20,12],[-124,60,14],[-6,-100,9],[-116,-70,12],[72,-96,13],[84,-70,12],[20,-128,10]])great(x,z,h)
  const coats=['#8c3b33','#35507a','#d8d2c4','#4c6b4a','#b98a3c'];[[2,-6],[-3,-9],[5,-16],[-6,-20],[1,-26],[-1,-44],[1.5,-48],[-.5,-70],[4,29],[-9,29],[12,29],[0,37],[.8,20.8],[8,-12]].forEach(([u,v],i)=>{const [x,z]=L(u,v);person(x,z,k.roll()*360,{coat:coats[i%5],y:v>30&&v<44?-.15:ground(x,z)+.06})});[[8,57],[12,92.5],[20,95],[26,103],[17,106],[34,128],[24,133],[-20,102],[50,89],[-40,65],[30,51],[13,70]].forEach(([x,z],i)=>person(x,z,k.roll()*360,{coat:coats[i%5]}))

  /* ---- Woods as a roof of leaves over their real outlines, with whole trees along the edge ---- */
  const rough=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},C=12,cells=new Set();for(let i=-54;i<54;i++)for(let j=-54;j<54;j++)if(WOODS.some(r=>within(r,(i+.5)*C,(j+.5)*C)))cells.add(i+','+j)
  const inside=(i,j)=>[[0,0],[-1,0],[0,-1],[-1,-1]].every(([a,b])=>cells.has((i+a)+','+(j+b))),crown=(i,j)=>{const x=(i+(rough(i,j)-.5)*.7)*C,z=(j+(rough(j,i)-.5)*.7)*C;return [x,ground(x,z)+(inside(i,j)?7+rough(i+9,j)*7:1.5),z]}
  ;['#5a7538','#66803d','#4f6a34','#728a44'].forEach((ink,q)=>loose(ink,LEAVES,()=>{for(const c of cells){const [i,j]=c.split(',').map(Number);if(Math.floor(rough(i*3,j*7)*4)!==q)continue;const [a,b,d,e]=[crown(i,j),crown(i,j+1),crown(i+1,j+1),crown(i+1,j)];put([a,b,d],[0,1,0]);put([a,d,e],[0,1,0])}}))
  WOODS.forEach(r=>r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]);for(let u=5;u<f.long;u+=12+k.roll()*9){const [x,z]=f.at(u,(k.roll()-.5)*8);if(Math.hypot(x,z)<620)tree(x,z,{h:12+k.roll()*6,kind:k.roll()<.7?'crown':'round',ink:['#5a7538','#66803d','#4f6a34'][i%3]})}}))
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:POOL,clear:(x,z)=>x>-140&&x<122&&z>-98&&z<172,tree,trees:200,street:'#a59f95',ground:'#9a9c78',roofs:[[ROOF,TILES],['#8a5a4a',TILES],['#5b5d61',TILES],['#94604c',TILES]],walls:['#e4e0d8','#dcd6c8','#cbb79c','#a86f5b','#d8c9a8']})
}

export const castle={
  id:'clausholm',name:['Clausholm Castle','Schloss Clausholm'],place:['Denmark','Dänemark'],spot:[10.17014,56.38472],zero:7,dem:'clausholm',usual:2025,seed:1693,reach:210,sea:{y:POOL,ink:'#4a5a4c'},
  soil:{uGrass:'#6f9043',uDry:'#879650',uSoil:'#82765a',uRock:'#7f7768',uTree:'#4a6030'},sun:[287,33],air:['#8bb3d2','#dfe6e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The palace of the 1690s with the two garden wings of Frederik IV and the cascades as they were laid out anew in the 1970s.','Das Schloss der 1690er Jahre mit den beiden Gartenflügeln Friedrichs IV. und den Kaskaden in ihrer Neugestaltung der 1970er Jahre.']]],
  home:[[-7,5,0],4,14,106],cover:[[-10,6,-6],358,13,78],mini:{view:[[-7,5,2],24,30,112],foot:-1.6},
  sights:[
    [['Court and gable','Hof und Giebel'],[-8,7,2],344,4,62],[['Portal','Portal'],[-7.6,5,2.6],350,6,24],[['Garden front','Gartenseite'],[-3,6,20],171,8,43],[['Cascades','Kaskaden'],[14,3,70],165,12,84],
    [['View up the terraces','Blick die Terrassen hinauf'],[20,5,100],347,8,60],[['Across the moat','Über den Graben'],[-14,5,-4],318,5,112],[['Castle from the air','Schloss aus der Luft'],[-2,0,24],28,36,235],[['Castle and garden from the south-west','Schloss und Garten von Südwesten'],[0,2,45],222,26,190]
  ],
  cuts:[],
  story:[
    ['Clausholm is known from the fourteenth century. An older house with four wings stood on an islet between moats.','Clausholm ist seit dem 14. Jahrhundert bekannt. Ein älteres Haus mit vier Flügeln stand auf einem Holm zwischen Wassergräben.'],
    ['Between 1693 and 1699 Ernst Brandenburger built the present house for Count Conrad Reventlow, grand chancellor of Christian V. It is one of the earliest baroque ensembles in Denmark.','Zwischen 1693 und 1699 baute Ernst Brandenburger das heutige Haus für Graf Conrad Reventlow, den Großkanzler Christians V. Es gehört zu den frühesten Barockanlagen Dänemarks.'],
    ['King Frederik IV carried off Reventlow\'s daughter Anna Sophie in 1712. He bought Clausholm in 1718 and married her in 1721. As a widow she lived here from 1730 to 1743.','König Friedrich IV. entführte 1712 Reventlows Tochter Anna Sophie. 1718 erwarb er Clausholm, 1721 heiratete er sie. Als Witwe lebte sie von 1730 bis 1743 hier.'],
    ['The palace has belonged to the Schilden family and its heirs since 1800. In 1994 its careful restoration received the Europa Nostra prize.','Seit 1800 gehört das Schloss der Familie Schilden und ihren Erben. 1994 erhielt seine behutsame Restaurierung den Europa-Nostra-Preis.']
  ],
  themes:[],
  sources:[['Lex, the Danish national encyclopedia: Clausholm (Danish)','https://lex.dk/Clausholm'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['House, moat, ponds, paths and rows of trees follow the outlines in OpenStreetMap. Heights and windows of the court and garden fronts were worked out from four photographs solved together with that plan and agree within about half a metre. No photographs of the outer long sides were at hand: their windows are drawn by the rhythm of the court. Heights of the terraces are estimates. The stables and farm buildings are simplified, rooms inside are not shown.','Haus, Graben, Teiche, Wege und Baumreihen folgen den Umrissen in OpenStreetMap. Höhen und Fenster der Hof- und Gartenseite wurden aus vier Fotografien bestimmt, die gemeinsam mit diesem Grundriss berechnet wurden, und stimmen auf etwa einen halben Meter überein. Von den äußeren Längsseiten lagen keine Fotografien vor: Ihre Fenster sind im Takt der Hofseite gezeichnet. Die Höhen der Terrassen sind geschätzt. Ställe und Gutsgebäude sind vereinfacht, Innenräume sind nicht gezeigt.'],
  land,build
}
