import {ASHLAR,BRICK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WATER,within,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {fieldwork,lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/gammelestrup.js'

// Gammel Estrup near Auning. Outlines from OpenStreetMap in metres around 10.34451 E, 56.4379 N. Heights and windows from four photographs
// of the west, north and south sides, solved together with the plan. Level 0 is the foot of the granite plinth, the court lies higher.
const POOL=-1.3,COURT=1.5
const MOAT=[[44,-33],[-15,-51],[-20,-50],[-32,-16],[-36,13],[-33,22],[-24,34],[-15,40],[-8,42],[18,44],[26,39],[37,11],[48,-24],[47,-29]],ISLAND=[[-24,23],[-21,11],[-13,-30],[-9,-32],[27,-24],[31,-20],[33,-12],[26,16],[19,25],[15,27],[-6,24],[-17,27]]
const LAKE=[[-43,-67],[-47,-71],[-55,-74],[-65,-74],[-68,-71],[-77,-12],[-76,17],[-73,30],[-57,47],[-47,63],[-30,77],[-31,89],[-27,97],[-21,100],[-11,100],[-2,95],[0,91],[-7,89],[-12,77],[-12,58],[-21,47],[-44,27],[-49,20],[-51,-21],[-43,-57]],HOLM=[[-12,96],[-24,94],[-28,90],[-27,82],[-25,80],[-18,81],[-11,91]]
const CANAL=[[59,-307],[128,-313],[129,-316],[126,-334],[124,-336],[96,-329],[57,-325],[50,-322],[38,-323],[-86,-291],[-86,-272],[-67,-166],[-54,-94],[-50,-87],[37,-69],[38,-75],[-46,-93],[-48,-95],[-81,-283],[-77,-286],[36,-315],[46,-314]]
const PONDS=[[[30,145],[30,138],[-8,149],[-4,163],[27,154]],[[38,162],[-17,178],[-13,191],[44,174],[43,168]],[[48,184],[-11,203],[-7,217],[52,197]],[[-3,227],[1,240],[58,222],[54,209]]]
const WOODS=[
  [[-418,-291],[-613,-375],[-352,-112],[-328,-97],[-272,-99],[-273,-209],[-279,-218]],[[-504,334],[-497,394],[-401,400],[-439,349],[-451,311],[-166,183],[-369,-105],[-640,-364],[-640,395],[-569,374]],
  [[-295,510],[-334,481],[-376,467],[-429,494],[-419,626],[-402,640],[-281,640]],[[33,-616],[-39,-509],[56,-415],[102,-613]],
  [[126,-334],[128,-313],[102,-310],[86,-183],[118,-177],[143,-220],[159,-270],[146,-344],[113,-349],[108,-362],[116,-380],[136,-388],[146,-410],[260,-514],[281,-525],[277,-543],[225,-537],[112,-585],[56,-339],[57,-325]],
  [[236,15],[223,2],[180,-16],[167,-42],[139,-47],[179,37],[196,26],[225,31]],[[486,-298],[432,-344],[406,-343],[367,-330],[311,-295],[256,-228],[248,-206],[250,-184],[346,162],[382,246],[422,300],[533,410],[640,439],[640,-123],[611,-136],[561,-241],[501,-304]],
  [[64,150],[45,190],[62,230],[-10,250],[-24,196],[-32,150],[-60,75],[-83,66],[-61,189],[-46,201],[-38,250],[63,280],[117,286],[108,274],[96,197]],[[412,399],[429,489],[476,558],[475,584],[456,611],[426,634],[428,640],[640,640],[640,464],[518,430],[509,472],[483,465],[459,449],[460,413]],
  [[5,524],[-3,557],[25,640],[342,640],[147,524],[49,478],[1,443]],[[27,-305],[-69,-282],[-70,-278],[-36,-251],[28,-287]],[[59,-130],[74,-101],[105,-155],[66,-171]]
]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
/* The frame of the house: u metres to the east from the west front, v to the south along it. */
const L=(u,v)=>[-11.65+u*.97977-v*.20011,-2.55+u*.20011+v*.97977],back=(x,z)=>[(x+11.65)*.97977+(z+2.55)*.20011,-(x+11.65)*.20011+(z+2.55)*.97977]
const town=townOf(around),ringed=(a,b)=>[...a,a[0],b[0],...[...b].reverse()],waters=lakes([ringed(MOAT,ISLAND),ringed(LAKE,HOLM),CANAL,...PONDS],{water:POOL,deep:1.5,bank:2.2})
export function land(x,z,natural){
  const r=Math.hypot(x+30,z+20),far=Math.max(-.6,natural)
  if(r>360)return town.dry(x,z)?far:POOL-1
  const [u,v]=back(x,z);let y=mix(.6,far,soft(r,210,350))
  if(within(ISLAND,x,z)){y=mix(.25,1.1,soft(-v,12,20)*soft(u,0,7));if(u>9&&u<36.4&&v>-12&&v<9.5)y=COURT-.25}
  // The way over the two bridges.
  if(u<0&&u>-90&&Math.abs(v+2)<6)y=mix(y,1,(1-soft(Math.abs(v+2),2.5,6))*(1-soft(-u,73,81)))
  return waters(x,z,y)
}
const RED='#b58b76',DEEP='#93604c',PALE='#c39d88',ROOF='#b2674a',BROWN='#8e6c55',WHITE='#e6e3dc',SASH='#8c98a3',FOOT='#2b2a2a',GRANITE='#a3a09a',COPPER='#7f9a90',LEAD='#8f979a',GRAVEL='#b3aa9e',DOOR='#9a3a34'

export function build(k,ground){
  const m=mason(k,{stone:GRANITE,trim:WHITE,roof:ROOF,metal:'#2e3133'}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:DEEP,pale:WHITE,copper:COPPER,tile:ROOF,iron:'#33393a',gold:'#6f7f78'}),{put,slope}=fieldwork(k,m,n),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),P=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(u0,u1,v0,v1)=>[L(u0,v0),L(u0,v1),L(u1,v1),L(u1,v0)],even=(a,b,c)=>Array.from({length:c},(_,i)=>mix(a,b,(i+.5)/c))
  const flat=(ring,ink,kind,y)=>loose(ink,kind,()=>k.lid(ring,typeof y==='number'?y:(x,z)=>ground(x,z)+.06))
  /* Windows with blue-grey frames under a flat arch of bricks; field: brick on the west front and the towers, plaster everywhere else. */
  const win=(f,y,list,{w=1.3,h=2.3,field=WHITE,bars=[4,6,SASH],sill=true}={})=>{
    loose(SASH,PLAIN,()=>{for(const u of list){block(f,u-.06,u+.06,y,y+h,-.06,-.17);block(f,u-w/2,u+w/2,y+h*.62-.05,y+h*.62+.05,-.06,-.17)}});if(sill)loose(DEEP,PLAIN,()=>{for(const u of list)block(f,u-w/2-.1,u+w/2+.1,y-.13,y,.08)})
    return n.bowed(f,y,list,{w,h,rise:.3,field,arch:DEEP,sill:false,rim:0,frame:[SASH,.07],bars,deep:.18})
  }
  const cellar=(f,y,list)=>list.map(u=>[f.at(u),y,'round',.62,.66,.5,'dark'])
  /* Wall anchors like lilies, and the plainer forks on the garden and court sides. */
  const lily=(f,u,y,s=.42)=>loose('#4a4039',IRON,()=>{const q=(a,b)=>n.at(f,u+a,y+b,.05);k.beam(q(0,-s*1.2),q(0,s*.8),.045);for(const e of [-1,1]){k.beam(q(0,-s*.1),q(e*s*.42,s*.4),.04);k.beam(q(e*s*.42,s*.4),q(e*s*.75,s*.18),.04)}}),fork=(f,u,y,s=.3)=>loose('#4a4039',IRON,()=>{const q=(a,b)=>n.at(f,u+a,y+b,.05);k.beam(q(0,-s),q(0,.05),.045);for(const e of [-1,1])k.beam(q(0,.05),q(e*s*.9,s*.8),.045)})
  const pipe=(f,u,y0,y1)=>loose('#3f3a36',PLAIN,()=>{const [x,z]=f.at(u,.14);k.cone(x,z,.07,.07,y0,y1-.4,6);k.beam(n.at(f,u,y1-.4,.14),n.at(f,u,y1-.08,.42),.13)})
  const cornice=(f,u0,u1,y)=>loose(WHITE,PLAIN,()=>{block(f,u0,u1,y-.62,y-.44,.1);const c=Math.round((u1-u0)/.36);for(let i=0;i<c;i++)block(f,u0+(i+.2)*(u1-u0)/c,u0+(i+.75)*(u1-u0)/c,y-.44,y-.26,.18);block(f,u0,u1,y-.26,y-.02,.3)})
  const worn=(f,y0,y1,open=[],many=.5)=>n.patches(f,0,f.long,y0,y1,Math.round(f.long*(y1-y0)*many),open,{inks:[DEEP,PALE,'#a4735f','#8a5a49','#c7a694']})
  /** A chimney with a brick collar, turned with the house. */
  const chimney=(u,v,y0,y1,l=1.15,w=1.15)=>{const [x,z]=L(u,v),g={x,z,ux:.97977,uz:.20011,turn:0};k.using({ink:RED,kind:BRICK},()=>k.box(g,l,w,y0,y1));loose(DEEP,PLAIN,()=>{k.box(g,l+.18,w+.18,y1-.5,y1-.36);k.box(g,l+.3,w+.3,y1-.36,y1-.1);k.box(g,l+.12,w+.12,y1-.1,y1+.06)});loose('#262322',PLAIN,()=>k.box(g,l-.35,w-.35,y1+.04,y1+.08));loose(DEEP,PLAIN,()=>k.box(g,l+.16,w+.16,y0+(y1-y0)*.4,y0+(y1-y0)*.4+.18))}
  /**
   * A gable in steps before the end of a roof: mid its middle, list [[half its width, top]] from below. holes: small windows [place, foot, wide, high].
   */
  const crow=(f,mid,y,list,{holes=[],thick=.62,out=0,cope=BROWN}={})=>{
    const right=[],left=[];let foot=y;for(const [h,t] of list){right.push([h,foot],[h,t]);left.unshift([-h,t],[-h,foot]);foot=t}
    const edge=[...right,...left].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.001);k.using({ink:RED,kind:BRICK},()=>k.plate(f.frame(mid,out-thick/2),edge,holes.map(([u,v,w,h])=>[[u-w/2,v],[u+w/2,v],[u+w/2,v+h],[u-w/2,v+h]]),thick))
    list.forEach(([h,t],i)=>{const g=list[i+1]?.[0]||0;for(const s of g?[-1,1]:[0]){const [a,b]=s?s<0?[mid-h,mid-g]:[mid+g,mid+h]:[mid-h,mid+h];loose(cope,TILES,()=>block(f,a-(s<=0?.07:0),b+(s>=0?.07:0),t,t+.13,out+.1,out-thick-.1));loose(DEEP,PLAIN,()=>block(f,a,b,t-.34,t-.2,out+.05,out-.05))}})
    for(const [u,v,w,h] of holes){loose('#3a4249',GLASS,()=>n.sheet(f,[[mid+u-w/2,v],[mid+u+w/2,v],[mid+u+w/2,v+h],[mid+u-w/2,v+h]],-.3));loose(SASH,PLAIN,()=>{for(const a of [-w/2+.04,0,w/2-.04])block(f,mid+u+a-.045,mid+u+a+.045,v,v+h,-.1,-.29);for(const a of [.03,.33,.66,.97])block(f,mid+u-w/2,mid+u+w/2,v+h*a-.035,v+h*a+.035,-.1,-.29)});loose(WHITE,PLAIN,()=>n.sheet(f,[[mid+u-w/2-.05,v+h],[mid+u+w/2+.05,v+h],...n.bow(mid+u,v+h,w+.1,.24)],out+.025))}
  }
  const ridge=(p,q)=>loose('#97563f',PLAIN,()=>k.beam(p,q,.32,.2))

  /* ---- Heights ---- */
  const E=15.3,EN=12.15,R=1.07,WR=E+5.6*R,SR=E+6.1*R,NR=17.3,A=11.8,B=7,C=3.1
  const west=face(L(0,-21),L(0,21)),at=v=>v+21,court=face(L(11.2,8.8),L(11.2,-11.3)),cv=v=>8.8-v,north=face(L(11.2,-21),L(0,-21)),nu=u=>11.2-u,south=face(L(0,21),L(31.2,21)),east=face(L(31.2,21),L(31.2,8.8)),yard=face(L(31.2,8.8),L(11.2,8.8)),yu=u=>31.2-u
  const NN=face(L(32.5,-21),L(11.2,-21)),nn=u=>32.5-u,NS=face(L(11.2,-11.3),L(32.5,-11.3)),NE=face(L(32.5,-11.3),L(32.5,-21))
  const dark=(ring,y0,y1)=>k.using({ink:FOOT,kind:PLAIN},()=>k.solid(ring,y0,y1,{under:false})),GATE=-3.5

  story(['West wing','Westflügel'],['This is the main house. Its two lower storeys go back to the castle begun in the 1490s. Eske Brock had the third storey built in the early seventeenth century.','Dies ist das Haupthaus. Seine beiden unteren Geschosse gehen auf die in den 1490er Jahren begonnene Burg zurück. Eske Brock ließ im frühen 17. Jahrhundert das dritte Geschoss aufsetzen.'],()=>{
    const list=[-16.9,-12.3,-8.6,5.4,12.3,17.1].map(at),B1={field:DEEP},open=[...win(west,A,list,B1),...win(west,B,list,B1),...win(west,C,list,{h:1.95,...B1})]
    const cw=[5.6,2.4,-.7,-3.9,-7.4].map(cv),co=[...win(court,A,cw),...win(court,B,cw),...win(court,C-.4,[5.6,2.7,-7.4].map(cv),{h:1.75,w:1.15})]
    const no=[8.2,3.4].map(nu),nw=[...win(north,A+.1,no,{h:2.35,w:1.35}),...win(north,B-.1,no,{h:2.4,w:1.35}),...win(north,C-.2,[nu(8.2)],{h:1.95,w:1.35})]
    const way=[[west.at(at(GATE)),COURT-.1,'round',3.5,4,.5,'open'],[court.at(cv(GATE)),COURT-.05,'round',3.5,3.75,.5,'open']]
    k.using({ink:RED,kind:BRICK},()=>k.solid([L(0,-21),L(0,21),L(11.2,21),L(11.2,-21)],1,E+.3,{under:false,openings:[...open.map(o=>o),...co,...nw,...way]}));k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([L(-.1,-21.1),L(-.1,21),L(11.2,21),L(11.2,-21.1)],-1.7,1.02,{under:false,openings:cellar(west,.35,[-14.6,8,14.6].map(at))}))
    worn(west,1.2,E-.8,[...open,way[0]]);worn(court,1.9,E-.8,[...co,way[1]]);worn(north,1.2,E-.8,nw)
    cornice(west,0,at(-7.3),E);cornice(west,at(1.6),42,E);cornice(court,0,20.1,E);cornice(north,0,11.2,E)
    // The gateway under the house with its vault.
    loose(WHITE,PLASTER,()=>{const p=(t,u)=>P(u,GATE+Math.cos(t)*1.75,3.6+Math.sin(t)*1.75);for(let i=0;i<10;i++){const a=i*Math.PI/10,b=a+Math.PI/10;put([p(a,-1.2),p(a,10.8),p(b,10.8),p(b,-1.2)],[0,-1,0])}for(const s of [-1,1])put([P(-1.2,GATE+s*1.75,COURT-.2),P(10.8,GATE+s*1.75,COURT-.2),P(10.8,GATE+s*1.75,3.6),P(-1.2,GATE+s*1.75,3.6)],[s*.2,0,-s])})
    flat(box(-1.5,11.3,GATE-1.75,GATE+1.75),GRAVEL,PAVING,COURT+.08);loose(DEEP,PLAIN,()=>arch(court,cv(GATE),3.35,3.35,1.77,.4,.05,14))
    // A white blind door and the old round arches in the wall of the court.
    loose(WHITE,PLAIN,()=>{const u=cv(1.35);n.sheet(court,[[u-.5,COURT+.1],[u+.5,COURT+.1],[u+.5,3.6],[u-.5,3.6]],.03);n.sheet(court,[[u-.5,3.85],[u+.5,3.85],...n.bow(u,3.85,1,.48)],.03)});loose('#a5735f',PLAIN,()=>{for(const [v,y] of [[.8,4.9],[-1.9,5.2]])arch(court,cv(v),y,y,1.2,.16,.015,10);arch(court,cv(-4.9),7.6,7.6,1.1,.16,.015,10)})
    loose(FOOT,PLAIN,()=>{for(const [a,b] of [[0,cv(GATE)-1.78],[cv(GATE)+1.78,20]])block(court,a,b,COURT-.4,COURT+.42,.03)});loose(WHITE,PLAIN,()=>{for(const [a,b] of [[0,cv(GATE)-1.78],[cv(GATE)+1.78,20]])block(court,a,b,COURT+.42,COURT+.5,.035)})
    for(const v of [-18.6,-14.7,-10.3,3.4,7.5,14.8])for(const y of [10.7,6])if(v>-18||y>8)lily(west,at(v),y+(v>0?.1:0),.36);for(const u of [cv(4),cv(.8),cv(-5.6)])fork(court,u,6.2);pipe(west,at(1.85),.2,E);pipe(court,.3,COURT,E)
    // Lean-to in the corner of the court.
    const h=box(11.2,13.2,6.6,8.8),d=face(h[3],h[0]),q=face(h[2],h[3]);k.using({ink:RED,kind:BRICK},()=>k.solid(h,COURT-.3,3.7,{under:false,openings:[[q.at(1.1),COURT+.05,'segment',.95,2,.2,'door']]}));slope('#6f6a45',TILES,P(13.5,6.4,3.55),P(13.5,8.8,3.55),P(11.2,8.8,5.3),P(11.2,6.4,5.3));loose(DOOR,WOOD,()=>block(q,.64,1.56,COURT+.05,3.45,-.1,-.2));k.using({ink:RED,kind:BRICK},()=>put([P(13.2,6.6,3.6),P(11.2,6.6,3.6),P(11.2,6.6,5.15)],[...d.n.slice(0,1),0,-1]))
  })
  story(['North gable','Nordgiebel'],['The main house ends in a stepped gable beside the north-west tower.','Das Haupthaus endet neben dem Nordwestturm in einem Treppengiebel.'],()=>{
    crow(north,5.6,E,[[5.6,17],[4.4,18.8],[3.1,20.5],[1.9,22.2]],{holes:[[-1.5,16.55,1.05,1.65],[1.55,16.55,1.05,1.65]]});chimney(5.6,-20.3,22,24.6,1.45,1.05);for(const u of [2.6,8.6])fork(north,u,16.6,.25)
  })
  story(['Gate tower and clock','Torbau und Uhr'],['The gate bay stands out from the west front. In its stepped gable with white niches hangs a bell, and below it is a blue clock with the date 1801.','Der Torbau tritt aus der Westfront hervor. In seinem Treppengiebel mit weißen Blenden hängt eine Glocke, darunter sitzt eine blaue Uhr mit der Jahreszahl 1801.'],()=>{
    const f=face(L(-1.45,-7.3),L(-1.45,1.6)),mid=4.45,g=GATE+7.3,top=17.6,o=[...win(f,12.1,[g],{h:2.35,w:1.4,field:DEEP}),...win(f,7.3,[g],{h:2.2,w:1.35,field:DEEP})],gate=[f.at(g),COURT-.2,'round',3.5,4,.5,'open']
    k.using({ink:RED,kind:BRICK},()=>k.solid(box(-1.45,2.4,-7.3,1.6),5.9,top+.02,{under:true,openings:o}));k.using({ink:RED,kind:BRICK},()=>{for(const [a,b] of [[-7.3,GATE-1.75],[GATE+1.75,1.6]])k.solid(box(-1.45,.1,a,b),-1.6,5.92,{under:false});const c=16,q=[];for(let i=0;i<=c;i++){const t=Math.PI*i/c;q.push([Math.cos(t)*1.75,3.55+Math.sin(t)*1.75])}for(let i=0;i<c;i++){const [a,b]=[q[i],q[i+1]];put([n.at(f,g+a[0],a[1]),n.at(f,g+b[0],b[1]),n.at(f,g+b[0],5.95),n.at(f,g+a[0],5.95)],[f.n[0],0,f.n[1]])}})
    worn(f,1.8,17.2,[...o,gate]);loose(DEEP,PLAIN,()=>block(f,-.02,8.92,17.42,17.6,.1))
    // The gable: a plate with the opening for the bell, its niches in white.
    const steps=[[4.45,19.6],[3.1,21.3],[2,23.1],[.9,25.1]],edge=[];let y=top;for(const [h,t] of steps){edge.push([h,y],[h,t]);y=t}for(const [h,t] of [...steps].reverse()){edge.push([-h,t],[-h,t===19.6?top:steps[steps.findIndex(s=>s[1]===t)-1][1]])}
    k.using({ink:RED,kind:BRICK},()=>k.plate(f.frame(mid,-.3),edge.filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]),[[[-.4,22.85],[.4,22.85],[.4,24.3],[-.4,24.3]]],.6))
    steps.forEach(([h,t],i)=>{const q=steps[i+1]?.[0];for(const s of q?[-1,1]:[0]){const [a,b]=s?s<0?[-h,-q]:[q,h]:[-h,h];loose(BROWN,TILES,()=>block(f,mid+a-.06,mid+b+.06,t,t+.13,.1,-.7));loose(DEEP,PLAIN,()=>{block(f,mid+a,mid+b,t-.32,t-.18,.05,-.05)})}})
    const niche=(u,w,a,b)=>{loose('#efeeea',PLAIN,()=>n.sheet(f,[[mid+u-w/2,a],[mid+u+w/2,a],[mid+u+w/2,b-.12],[mid+u+w/4,b],[mid+u,b-.18],[mid+u-w/4,b],[mid+u-w/2,b-.12]],.015));loose('#8c5c4a',PLAIN,()=>{for(const s of [-1,1])block(f,mid+u+s*(w/2+.045)-.045,mid+u+s*(w/2+.045)+.045,a,b,.05)})}
    for(const s of [-1,1]){niche(s*1.2,.6,17.98,22.1);niche(s*2.3,.56,17.98,20.95);niche(s*3.4,.56,17.98,19.1)}loose('#efeeea',PLAIN,()=>n.sheet(f,[[mid-.4,19.3],[mid+.4,19.3],[mid+.4,22.8],[mid-.4,22.8]],.015));loose('#8c5c4a',PLAIN,()=>{for(const s of [-1,1])block(f,mid+s*.45-.05,mid+s*.45+.05,19.3,24.3,.05)})
    lily(f,mid,22.1,.32);lily(f,mid-1.72,19.75,.3);lily(f,mid+1.72,19.75,.3);for(const u of [.9,3.9,7.9])lily(f,u,15.8,.36);for(const u of [.8,4.9,8.2])lily(f,u,11.2,.36);for(const u of [.5,7.6])lily(f,u,6.6,.36)
    loose('#4d5a50',PLAIN,()=>{const [x,z]=f.at(mid,-.3),c=(a,b,p,q)=>k.cone(x,z,a,b,p,q,12,{under:false});c(.33,.24,23.02,23.2);c(.24,.17,23.2,23.55);c(.17,.03,23.55,23.72);block(f,mid-.4,mid+.4,23.85,23.98,-.2,-.4);k.beam(n.at(f,mid,23.65,-.3),n.at(f,mid,23.9,-.3),.1)})
    // The clock.
    const c=18.1,on=(r,a,o)=>n.at(f,mid+Math.sin(a)*r,c+Math.cos(a)*r,o),disc=(r,o,ink)=>loose(ink,PLAIN,()=>n.sheet(f,Array.from({length:24},(_,i)=>[mid+Math.cos(i*.2618)*r,c+Math.sin(i*.2618)*r]),o));loose('#b9a98f',PLAIN,()=>block(f,mid-.76,mid+.76,c-.76,c+.76,.08));loose('#2f6d8e',PLAIN,()=>block(f,mid-.68,mid+.68,c-.68,c+.68,.12));disc(.6,.13,'#20272d');disc(.42,.14,'#2f6d8e');loose('#d8c27a',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(on(.46,i*.5236,.15),on(.57,i*.5236,.15),i%3?.035:.06,.02);k.beam(on(.1,1.45,.16),on(.5,1.45,.16),.05,.02);k.beam(on(.1,4.75,.16),on(.44,4.75,.16),.05,.02)})
    // White frame of the gate, where the drawbridge lay.
    loose(WHITE,PLAIN,()=>{for(const s of [-1,1])block(f,g+s*2.4-.12,g+s*2.4+.12,2,6.05,.16);block(f,g-2.62,g+2.62,6,6.24,.24);arch(f,g,3.55,3.55,1.73,.24,.08,14);for(const s of [-1,1])block(f,g+s*1.86-.13,g+s*1.86+.13,2,3.55,.08)});loose(DEEP,PLAIN,()=>{for(const s of [-1,1])block(f,g+s*2.4-.12,g+s*2.4+.12,1.6,2.4,.18)});loose('#4a3a33',WOOD,()=>block(f,g-.8,g+.8,6.25,7.15,.06))
    // Its roof runs back to the ridge of the house.
    const a=-1.1,e=top-.05,t=WR-.05,w=4.75;for(const s of [-1,1])slope(ROOF,TILES,P(a,mid-7.3+s*w,e),P(a,mid-7.3,t),P(5.6,mid-7.3,t),P(2.1,mid-7.3+s*w,e));ridge(P(a,mid-7.3,t),P(5.4,mid-7.3,t));for(const s of [-1,1]){const h=s<0?face(L(2,-7.3),L(-1.45,-7.3)):face(L(-1.45,1.6),L(2,1.6));loose(WHITE,PLAIN,()=>block(h,0,h.long,17.2,17.5,.22));loose(LEAD,PLAIN,()=>k.beam(P(-.3,mid-7.3+s*4.6,E+.15),P(2.2,mid-7.3+s*4.6,top+.1),.3,.1))}
  })
  story(['Roofs of the main house','Dächer des Haupthauses'],['Two chimneys stand on the ridge. The roofs carry curved red tiles, called pantiles.','Zwei Schornsteine stehen auf dem First. Die Dächer tragen geschwungene rote Ziegel, die Hohlpfannen heißen.'],()=>{
    const o=.42,y=E-o*R+.08;slope(ROOF,TILES,P(-o,-20.4,y),P(-o,8.8,y),P(5.6,14.9,WR+.08),P(5.6,-20.4,WR+.08));slope(ROOF,TILES,P(11.2+o,-20.4,y),P(11.2+o,8.8,y),P(5.6,14.9,WR+.08),P(5.6,-20.4,WR+.08));ridge(P(5.6,-20.4,WR+.12),P(5.6,14.4,WR+.12));chimney(5.6,-9.6,20.6,24.4,1.25,1.3);chimney(5.6,1.9,20.6,24.4,1.25,1.3)
  })

  story(['South wing','Südflügel'],['Eske Brock built this wing in the early seventeenth century. Its south wall keeps remains of the late medieval wing.','Eske Brock errichtete diesen Flügel im frühen 17. Jahrhundert. In seiner Südmauer stecken Reste des spätmittelalterlichen Flügels.'],()=>{
    const list=[8.4,12.3,16.3,20.3,24,27.6],so=[...win(south,12.05,list,{h:2.5}),...win(south,7.1,list,{h:2.45}),...win(south,C,[12.3,20.3,24,27.6],{h:2.25})],ev=[3.7,8.7],eo=[...win(east,12,ev,{h:2.45,w:1.4}),...win(east,7.1,ev,{h:2.45,w:1.4}),...win(east,C,ev,{h:2.25,w:1.4})]
    const yo=[...win(yard,A,[24.6,28.4].map(yu)),...win(yard,B-.4,[27.2].map(yu)),[yard.at(yu(24.3)),COURT+.05,'round',1.15,2.75,.25,'door']]
    k.using({ink:RED,kind:BRICK},()=>k.solid([L(11.1,21),L(31.2,21),L(31.2,8.8),L(11.1,8.8)],1,E+.3,{under:false,openings:[...so.filter(o=>back(...o[0])[0]>11.4),...eo,...yo]}));const lowf=[...cellar(south,.4,[4.5,13.8,18.4,25.6]),...cellar(east,.4,[4.2])];k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([L(-.1,21.1),L(31.3,21.1),L(31.3,8.8),L(11,8.8),L(11,20)],-1.7,1.02,{under:false,openings:lowf}))
    // The one window that lies in the corner block of the main house.
    for(const [y,h] of [[12.05,2.5],[7.1,2.45]])loose('#3a4249',GLASS,()=>n.sheet(south,[[7.75,y],[9.05,y],[9.05,y+h],[7.75,y+h]],.012));loose(SASH,PLAIN,()=>{for(const [y,h] of [[12.05,2.5],[7.1,2.45]])for(const u of [7.78,8.4,9.02])block(south,u-.04,u+.04,y,y+h,.05);for(const [y,h] of [[12.05,2.5],[7.1,2.45]])for(const t of [0,.31,.62,1])block(south,7.75,9.05,y+h*t-.03,y+h*t+.03,.05)})
    worn(south,1.2,E-.8,so);worn(east,1.2,E-.8,eo);worn(yard,2,E-.8,yo);cornice(south,1.6,31.2,E);cornice(east,0,12.2,E);cornice(yard,0,20,E);loose(WHITE,PLAIN,()=>block(yard,0,13.4,10.1,10.5,.16));loose(BROWN,TILES,()=>block(yard,0,13.4,10.5,10.65,.22))
    loose(FOOT,PLAIN,()=>block(yard,0,20,COURT-.4,COURT+.42,.03));loose(DOOR,WOOD,()=>{const u=yu(24.3);block(yard,u-.55,u+.55,COURT+.08,3.85,-.12,-.24)});for(const u of [7,14.3,22.2,29.4])for(const y of [11.2,6.3])lily(south,u,y,.3);for(const u of [1.2,6.2,11.2])fork(east,u,11);pipe(south,30.9,.2,E);pipe(yard,yu(23.1),COURT,E)
    // A narrow stair with a copper roof beside the corner tower.
    const t=box(4.1,6.2,20.8,22.3),q=face(t[1],t[2]);k.using({ink:RED,kind:BRICK},()=>k.solid(t,-1.6,12.4,{under:false,openings:[2.6,6.9,10.4].map(y=>[q.at(1.05),y,'segment',.62,1.5,.2,'pane'])}));loose(COPPER,PLAIN,()=>{put([P(3.9,22.5,12.3),P(6.4,22.5,12.3),P(6.4,21,13.7),P(3.9,21,13.7)],[0,1,0]);for(const s of [4,6.3])put([P(s,22.4,12.3),P(s,21,12.3),P(s,21,13.65)],[s>5?1:-1,0,0])})
  })
  story(['Gables of the south wing','Giebel des Südflügels'],['The south wing has a stepped gable at each end. The western one stands in line with the front of the main house.','Der Südflügel hat an beiden Enden einen Treppengiebel. Der westliche steht in einer Flucht mit der Front des Haupthauses.'],()=>{
    const s=[[6.1,18.05],[4.7,19.4],[3.3,20.95],[1.95,22.5]],h=[[-1.9,16.65,1.05,1.45],[1.65,16.65,1.05,1.45]];crow(west,at(14.9),E,s,{holes:h});crow(east,6.1,E,s,{holes:h});for(const f of [[west,at(14.9)],[east,6.1]])for(const u of [-3.4,0,3.4])lily(f[0],f[1]+u,19-(u?.5:-.8),.26);chimney(.75,14.9,22.3,24.8,1.05,1.3)
    const o=.42,y=E-o*R+.08;slope(ROOF,TILES,P(.5,21+o,y),P(30.7,21+o,y),P(30.7,14.9,SR),P(.5,14.9,SR));slope(ROOF,TILES,P(8,8.8-o,y),P(30.7,8.8-o,y),P(30.7,14.9,SR),P(5.8,14.9,SR),P(5,12.6,E+3.8*R+.08));slope(ROOF,TILES,P(.5,9.2,E+.5),P(5.8,14.9,SR),P(.5,14.9,SR));ridge(P(.5,14.9,SR+.04),P(30.7,14.9,SR+.04))
    chimney(29.4,14.9,21.2,24.7);chimney(17,14.9,21.2,24.4);const yr=v=>E+(21-v)*R,d=face(L(13.4,20.2),L(15,20.2));loose(DOOR,WOOD,()=>k.solid(box(13.5,14.9,18.2,20.2),yr(20.2)-.3,yr(20.2)+1,{under:false}));loose(ROOF,TILES,()=>put([P(13.2,20.6,yr(20.2)+.95),P(15.2,20.6,yr(20.2)+.95),P(15.2,18.4,yr(18.4)+.05),P(13.2,18.4,yr(18.4)+.05)],[0,1,0]));loose('#39343a',PLAIN,()=>block(d,.35,1.25,yr(20.2)+.1,yr(20.2)+.75,.03))
  })

  story(['North wing','Nordflügel'],['The architect N. H. Riemann designed this wing of three low storeys. It replaced its late medieval forerunner between 1748 and 1751.','Der Architekt N. H. Riemann entwarf diesen Flügel mit drei niedrigen Geschossen. Er ersetzte zwischen 1748 und 1751 seinen spätmittelalterlichen Vorgänger.'],()=>{
    const list=[14,16.7,19.4,22.1,24.8,27.5,30.1],o3={bars:[4,4,SASH]},a=list.map(nn),no=[...win(NN,10,a,{h:1.65,...o3}),...win(NN,6.4,a,{h:1.8,...o3}),...rows(NN,[[2.5,a,{n:1,w:1.25,h:1.5,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.07],bars:[4,4,SASH],deep:.18}]])]
    const c=[14.6,17,19.4,21.9,24.6,27.4,30.3].map(u=>u-11.2),dr=[[14.7,.95],[18.6,1.05],[26,1.35]],so=[...win(NS,9.95,c,{h:1.55,...o3}),...win(NS,6.45,c,{h:1.6,...o3}),...rows(NS,[[2.45,[16.8,21,23.5,29.4].map(u=>u-11.2),{n:1,w:1.4,h:1.45,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.07],bars:[4,4,SASH],deep:.18}]]),...dr.map(([u,w])=>[NS.at(u-11.2),COURT+.05,'rect',w,2.3,.25,'dark'])]
    k.using({ink:RED,kind:BRICK},()=>k.solid([L(32.5,-11.3),L(32.5,-21),L(11.1,-21),L(11.1,-11.3)],1,EN+.3,{under:false,openings:[...no,...so]}));k.using({ink:'#9c7565',kind:BRICK},()=>k.solid([L(32.56,-11.3),L(32.56,-21.06),L(11.1,-21.06),L(11.1,-11.3)],-1.7,1.6,{under:false,openings:cellar(NN,.75,[9,17].map(u=>u))}))
    worn(NN,1.7,EN-.7,no,.7);worn(NS,2,EN-.7,so,.7);worn(NE,1.7,EN,[],.7);cornice(NN,0,21.3,EN);cornice(NS,0,21.3,EN);loose(DOOR,WOOD,()=>{for(const [u,w] of [dr[0],dr[2]])block(NS,u-11.2-w/2,u-11.2+w/2,COURT+.08,3.8,-.12,-.24);k.beam(n.at(NS,7.4-.55,COURT+.1,.05),n.at(NS,7.4-1.2,COURT+.1,.7),.06,.1)})
    loose(FOOT,PLAIN,()=>{let u0=2;for(const [u,w] of [...dr,[33.1,1.2]]){block(NS,u0,u-11.2-w/2-.05,COURT-.4,COURT+.42,.03);u0=u-11.2+w/2+.05}});for(const u of [15.4,18,20.7,23.4,26.1,28.8])for(const y of [9.1,5.3]){fork(NN,nn(u),y,.24);fork(NS,u-11.2,y+.1,.24)}pipe(NN,21,.9,EN);pipe(NS,6.4,COURT,EN)
    loose(DEEP,PLAIN,()=>{for(const v of [2.9,6.6])arch(NE,v,11,11,.6,.16,.05,8)})
    crow(NE,4.85,EN-.02,[[4.85,13.75],[3.6,15.1],[2.4,16.6],[1.2,17.9]]);cornice(NE,0,9.7,EN);chimney(31.5,-16.15,17.5,19.6,1.05,1.1);chimney(25,-16.15,16.6,19.5,1.1,1.1);chimney(16.5,-16.15,16.6,19.3,1.1,1.1)
    const s=(NR-EN)/4.85,q=.42,y=EN-q*s+.08;slope(BROWN,TILES,P(11.1,-21-q,y),P(32,-21-q,y),P(32,-16.15,NR),P(9,-16.15,NR),P(11.1,-17.4,E+.7));slope(ROOF,TILES,P(11.1,-11.3+q,y),P(32,-11.3+q,y),P(32,-16.15,NR),P(9,-16.15,NR),P(11.1,-14.8,E+.7));ridge(P(9.4,-16.15,NR+.05),P(32,-16.15,NR+.05))
  })

  /* ---- The four eight-sided towers ---- */
  const ring8=(u,v,r,turn)=>Array.from({length:8},(_,i)=>{const a=(turn-i*45)/57.2958;return L(u+Math.sin(a)*r,v-Math.cos(a)*r)})
  /* The faces of such a tower, by the bearing of their middle in the frame of the house. */
  const flank=(u,v,r,turn)=>b=>{const p=a=>L(u+Math.sin(a/57.2958)*r,v-Math.cos(a/57.2958)*r);return face(p(b+22.5),p(b-22.5))}
  const corner=(u,v,lit,blind,name,text)=>story(name,text,()=>{
    const r=4.35,T=21,ring=ring8(u,v,r,0),f=flank(u,v,r,0),open=lit.flatMap(b=>[17.75,13.05,7.95,3.2].flatMap((y,i)=>win(f(b),y,[f(b).long/2+(lit.length>2?0:0)],{w:i?1.45:1.35,h:[2.05,2.3,2.4,2.1][i],field:DEEP}))),all=[22.5,67.5,112.5,157.5,202.5,247.5,292.5,337.5]
    k.using({ink:RED,kind:BRICK},()=>k.solid(ring,.95,20.1,{under:false,openings:open}));k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid(ring8(u,v,r+.14,0),-1.8,.97,{under:false,openings:lit.flatMap(b=>cellar(flank(u,v,r+.14,0)(b),.3,[1.7]))}))
    // The crown: four small arches in each side, open to the air under the roof.
    for(const b of all){const g=f(b),w=g.long;worn(g,1.2,20,open,.55);k.using({ink:RED,kind:BRICK},()=>k.plate(g.frame(w/2,-.13),[[-w/2,20.05],[w/2,20.05],[w/2,T],[-w/2,T]],[-1.05,-.35,.35,1.05].map(a=>[[a-.2,20.25],[a+.2,20.25],[a+.2,20.5],[a+.14,20.64],[a,20.7],[a-.14,20.64],[a-.2,20.5]]),.42))
      loose(DEEP,PLAIN,()=>{block(g,-.04,w+.04,20,20.14,.16);block(g,-.05,w+.05,20.8,20.95,.16);block(g,-.1,w+.1,20.95,21.08,.26);for(const s of [.55,w-.55])k.beam(n.at(g,s,20.18,.02),n.at(g,s,20.19,.02),.05)});for(const s of [.42,w-.42])for(const y of [16.3,11.4,6.55])lily(g,s,y,.36)}
    const tip=P(u,v,22.35);loose('#3a3230',PLAIN,()=>k.lid(ring,20.1));all.forEach(b=>{const p=a=>P(u+Math.sin(a/57.2958)*(r+.42),v-Math.cos(a/57.2958)*(r+.42),T+.05);slope(ROOF,TILES,p(b-22.5),p(b+22.5),tip);loose('#97563f',PLAIN,()=>k.beam(p(b+22.5),tip,.2,.12))})
  })
  corner(-1.9,-23.2,[337.5,247.5,22.5],0,['North-west tower','Nordwestturm'],['Under its flat tiled roof the tower is ringed by small arches. Like its twin in the south-west it was built for Eske Brock in the early seventeenth century.','Unter dem flachen Ziegeldach umgibt den Turm ein Kranz kleiner Bögen. Wie sein Gegenstück im Südwesten entstand er im frühen 17. Jahrhundert für Eske Brock.']);chimney(-3.4,-25.6,21.2,24.2,1.05,1.05)
  corner(-.9,23.2,[202.5,292.5,157.5],0,['South-west tower','Südwestturm'],['The tower stands on a tall plinth of granite close to the moat. A window on every floor looks over the bridge.','Der Turm steht auf einem hohen Granitsockel dicht am Graben. In jedem Geschoss blickt ein Fenster über die Brücke.']);chimney(-1.2,26,21.2,24.6,1.05,1.05)

  /** A stair tower with a copper roof in two bells: y its eaves; rows of small red windows by the bearing of their side. */
  const stairs=(u,v,r,turn,y,wins,door,name,text)=>story(name,text,()=>{
    const ring=ring8(u,v,r,turn),f=flank(u,v,r,0),open=wins.flatMap(([b,l])=>l.map(h=>[f(b).at(f(b).long/2),h,'rect',.6,.85,.16,'pane'])),[x,z]=L(u,v),sides=Array.from({length:8},(_,i)=>turn+22.5+i*45)
    if(door)open.push([f(door).at(f(door).long/2),COURT+.05,'segment',1.05,2.35,.2,'stone'])
    k.using({ink:RED,kind:BRICK},()=>k.solid(ring,1,y,{under:false,openings:open}));k.using({ink:FOOT,kind:PLAIN},()=>k.solid(ring8(u,v,r+.05,turn),-.5,COURT+.42,{under:false,openings:door?[[flank(u,v,r+.05,0)(door).at(1),COURT+.02,'rect',1.05,.39,.25,'stone']]:[]}))
    for(const [b,l] of wins)loose('#84403a',PLAIN,()=>{const g=f(b),c=g.long/2;for(const h of l){for(const s of [-1,1])block(g,c+s*.3-.05,c+s*.3+.05,h,h+.85,.03);block(g,c-.35,c+.35,h-.05,h+.04,.04);block(g,c-.35,c+.35,h+.8,h+.9,.03);block(g,c-.02,c+.02,h,h+.85,-.05,-.14);block(g,c-.3,c+.3,h+.4,h+.45,-.05,-.14)}})
    if(door)loose('#9aa0a4',WOOD,()=>{const g=f(door),c=g.long/2;block(g,c-.5,c+.5,COURT+.08,COURT+2.15,-.08,-.18)})
    for(const b of sides){const g=f(b),w=g.long;worn(g,2,y-.8,open,.7);loose(DEEP,PLAIN,()=>{block(g,0,w,y-.62,y-.48,.08);const c=Math.round(w/.24);for(let i=0;i<c;i++)block(g,(i+.15)*w/c,(i+.75)*w/c,y-.48,y-.3,.14);block(g,-.05,w+.05,y-.3,y-.12,.2);block(g,-.08,w+.08,y-.12,y,.28)})}
    loose('#454b49',PLAIN,()=>{for(const b of sides){const p=a=>P(u+Math.sin(a/57.2958)*(r+.42),v-Math.cos(a/57.2958)*(r+.42),y+.03);k.beam(p(b-22.5),p(b+22.5),.16,.12)}});const o=y+.02
    n.turned(x,z,[[r+.36,o],[r*.93,o+.42],[r*.88,o+.9],[r*.9,o+1.35],[r*.85,o+1.85],[r*.7,o+2.35],[r*.5,o+2.75],[r*.4,o+3.1],[r*.38,o+3.4]],{n:24,seams:24,ink:COPPER})
    // Open lantern with eight posts.
    const q=o+3.4,a=r*.37,bs=Array.from({length:8},(_,i)=>i*45+22.5);loose('#5f7a70',PLAIN,()=>{for(const b of bs){const p=(d,h)=>[x+Math.sin(b/57.2958)*d,h,z-Math.cos(b/57.2958)*d];k.beam(p(a,q),p(a,q+1.6),.17);const g=side(x,z,a*.94,b+22.5,a*.78);block(g,0,g.long,q,q+.3,.03);block(g,0,g.long,q+1.32,q+1.62,.03);for(const s of [0,1])k.beam(n.at(g,s*g.long,q+1.05,0),n.at(g,g.long/2,q+1.38,0),.08)}k.cone(x,z,.16,.16,q,q+1.6,8)})
    n.turned(x,z,[[a+.42,q+1.55],[a+.08,q+1.78],[a-.02,q+2.05],[a+.03,q+2.35],[a-.08,q+2.75],[a*.55,q+3.1],[a*.22,q+3.4],[.1,q+3.75],[.06,q+4.3]],{n:24,seams:16,ink:COPPER})
    loose('#4c5b55',IRON,()=>{k.cone(x,z,.06,.035,q+4.2,q+7.1,6);k.cone(x,z,.05,.25,q+5.05,q+5.25,9);k.cone(x,z,.25,.05,q+5.25,q+5.48,9);const h=q+6.45,c=[[x+.05,h,z],[x+.75,h+.12,z+.1],[x+.62,h+.3,z+.09],[x+.72,h+.46,z+.1],[x+.05,h+.34,z]];k.polygon(c);k.polygon([...c].reverse());for(let i=0;i<8;i++){const t=i*.785;k.beam([x+Math.cos(t)*.2,q+7.05,z+Math.sin(t)*.2],[x+Math.cos(t+.785)*.2,q+7.05,z+Math.sin(t+.785)*.2],.04)}})
  })
  stairs(11.1,-12.1,2.65,22.5,18.2,[[135,[5.4,8.3,11.4,14.2]],[180,[3.9,6.8,9.9]],[90,[16.3]]],135,['Stair tower in the corner','Treppenturm im Winkel'],['The taller stair tower stands where the main house and the north wing meet. A grey door opens to the court. Its copper roof carries an open lantern.','Der höhere Treppenturm steht im Winkel von Haupthaus und Nordflügel. Eine graue Tür führt auf den Hof. Sein Kupferdach trägt eine offene Laterne.'])
  stairs(20,6.35,2.8,0,17.2,[[22.5,[5.2,9.6,14]],[337.5,[4.2,8.2,12.4]],[67.5,[7.1,11.6]]],0,['Stair tower of the south wing','Treppenturm des Südflügels'],['This stair tower stands free before the south wing with seven sides and a broad copper dome.','Dieser Treppenturm steht mit sieben freien Seiten vor dem Südflügel und trägt eine breite Kupferhaube.'])

  /* ---- Court, wall and island ---- */
  story(['Court','Hof'],['A low wall closes the paved court in the east. It took the place of an earlier east wing.','Eine niedrige Mauer schließt den gepflasterten Hof im Osten. Sie ersetzte einen früheren Ostflügel.'],()=>{
    flat([L(11.2,-11.3),L(11.2,8.8),L(37.2,9.3),L(37.6,-20.4),L(32.5,-20.6),L(32.5,-11.3)],'#a8a097',PAVING,COURT);flat(box(13,33,-3.4,-1.2),'#bdb4a6',PAVING,COURT+.02)
    const w=[[32.5,-20.6],[37.9,-20.5],[37.3,9.4],[31.2,9.3]].map(q=>L(...q));for(let i=0;i<3;i++){const f=face(w[i+1],w[i]);k.using({ink:RED,kind:BRICK},()=>k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-.5),f.at(0,-.5)],-1.3,2.55,{under:false}));loose(BROWN,TILES,()=>{block(f,-.05,f.long+.05,2.55,2.68,.14,-.64);block(f,-.05,f.long+.05,2.68,2.82,-.05,-.45)});worn(f,0,2.4,[],.8)}
    // Benches, barrels and tubs as on photographs.
    const bench=(u,v)=>loose('#e4e4e0',WOOD,()=>{for(const [a,b,y0,y1] of [[0,.45,.42,.48],[0,.05,.5,.95]])k.solid([L(u,v+a),L(u,v+b),L(u+1.7,v+b),L(u+1.7,v+a)],COURT+y0,COURT+y1);for(const a of [.05,1.6])k.beam(P(u+a,v+.4,COURT),P(u+a,v+.4,COURT+.45),.07)});bench(19.9,-10.9);bench(12.6,-8.2);bench(26,7.9)
    for(const [u,v] of [[28.6,-10.6],[29.4,-10.5]]){const [x,z]=L(u,v);loose('#6f7a78',WOOD,()=>{k.cone(x,z,.28,.35,COURT,COURT+.45,10);k.cone(x,z,.35,.28,COURT+.45,COURT+.9,10)})}for(const [u,v] of [[12.1,-.9],[12.1,-6.1],[18.1,-10.6],[24.6,-10.5]]){const [x,z]=L(u,v);loose('#8a5a48',PLAIN,()=>k.cone(x,z,.2,.28,COURT,COURT+.4,9));tree(x,z,{h:1,kind:'bush',y:COURT+.2,ink:'#5a7a3c'})}
    for(const [u,v] of [[15,-2],[22,1.5],[24,-6],[17.5,-7]])person(...L(u,v),k.roll()*360,{y:COURT+.02,coat:['#7a4a42','#4a5a72','#8a8472','#3f5a4a'][Math.floor(k.roll()*4)]})
  })
  /* Boulders along a bank, water to the outside or the inside of the ring. */
  const boulders=(r,s,every=.95)=>loose('#a39e94',RUBBLE,()=>r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]),c=Math.round(f.long/every);for(let j=0;j<c;j++){const [x,z]=f.at((j+k.roll()*.7)*every,s*(k.roll()-.1)*.6),h=.3+k.roll()*.24;n.boulder(x,z,h*1.15,POOL-.12+k.roll()*.12)}}))
  const lawn=(r,s,only=()=>true)=>loose('#75964a',EARTH,()=>r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]),c=Math.max(1,Math.round(f.long/3)),p=(u,o)=>{const [x,z]=f.at(u,s*o);return [x,o<.5?POOL+.22:Math.max(POOL+.3,ground(x,z)+.05),z]};for(let j=0;j<c;j++)if(only(...f.at((j+.5)*f.long/c)))put([p(j*f.long/c,.1),p((j+1)*f.long/c,.1),p((j+1)*f.long/c,2.6),p(j*f.long/c,2.6)],[0,1,0])}))
  const turnOf=r=>within(r,...face(r[0],r[1]).at(face(r[0],r[1]).long/2,.6))?1:-1,road=(x,z)=>Math.abs(back(x,z)[1]+2)<3.2
  story(['Moat','Wassergraben'],['Two rings of water surround the castle in low, marshy meadows. Boulders line the banks.','Zwei Wasserringe umgeben das Schloss in sumpfigen Wiesen. Findlinge säumen die Ufer.'],()=>{
    boulders(ISLAND,1);boulders(MOAT,1);boulders(LAKE,1,1.5);lawn(ISLAND,turnOf(ISLAND),(x,z)=>!road(x,z));lawn(MOAT,-turnOf(MOAT),(x,z)=>!road(x,z));lawn(LAKE,-turnOf(LAKE),(x,z)=>!road(x,z));lawn(HOLM,turnOf(HOLM))
  })
  /** A brick bridge along the way to the gate: from u0 to u1, its deck from y0 to y1, with c round arches. */
  const bridge=(u0,u1,y0,y1,c,flare)=>{
    const mv=u=>mix(-3.45,-1.4,Math.min(1,-u/68)),a=L(u0,mv(u0)-2.55),b=L(u1,mv(u1)-2.55),f=face(a,b),l=f.long,W=5.1,top=u=>mix(y0,y1,u/l),e=l/c,s=e-1.1,spring=POOL+.25,holes=Array.from({length:c},(_,i)=>{const m=(i+.5)*e-l/2,h=Math.min(s/2,top((i+.5)*e)-.55-spring);return [[m-s/2,-2.6],[m+s/2,-2.6],...Array.from({length:11},(_,j)=>{const t=Math.PI*j/10;return [m+Math.cos(t)*s/2,spring+Math.sin(t)*h]}),[m-s/2,spring]]})
    k.using({ink:RED,kind:BRICK},()=>k.plate(f.frame(l/2,-W/2),[[-l/2,-3],[l/2,-3],[l/2,y1-.05],[-l/2,y0-.05]],holes,W));const g=face(f.at(l,-W),f.at(0,-W))
    loose(DEEP,PLAIN,()=>{for(const [q,z] of [[f,u=>u],[g,u=>l-u]])for(let i=0;i<c;i++){const m=(i+.5)*e,h=Math.min(s/2,top(m)-.55-spring);for(let j=0;j<10;j++){const p=t=>n.at(q,z(m+Math.cos(t)*(s/2+.12)),spring+Math.sin(t)*(h+.12),.04);k.beam(p(j*Math.PI/10),p((j+1)*Math.PI/10),.26,.08)}}for(const [q,z] of [[f,u=>u],[g,u=>l-u]])for(let i=1;i<c;i++){const u=z(i*e);k.beam(n.at(q,u,-.4,.04),n.at(q,u,.9,.04),.07);k.beam(n.at(q,u-.3,.55,.04),n.at(q,u+.3,.55,.04),.07)}})
    const wall=(p,q,h0,h1)=>{const w=face(p,q);k.using({ink:RED,kind:BRICK},()=>{const d=Math.max(1,Math.round(w.long/4));for(let i=0;i<d;i++){const A=w.at(i*w.long/d,.2),B=w.at((i+1)*w.long/d,.2),C2=w.at((i+1)*w.long/d,-.2),D=w.at(i*w.long/d,-.2),t=mix(h0,h1,(i+.5)/d);k.solid([A,B,C2,D],t-1.1,t+1,{under:false});loose(BROWN,TILES,()=>k.beam(...[[i,0],[i+1,0]].map(([j])=>{const [x,z]=w.at(j*w.long/d);return [x,mix(h0,h1,j/d)+1.08,z]}),.62,.16))}})}
    wall(f.at(0,-.2),f.at(l,-.2),y0,y1);wall(f.at(0,-W+.2),f.at(l,-W+.2),y0,y1);if(flare)for(const s of [0,1])wall(f.at(l,s?-W+.2:-.2),f.at(l+flare,s?-W-2.4:2.4),y1,y1)
    const strip=(o0,o1,ink,dy)=>loose(ink,PAVING,()=>{const d=Math.ceil(l/3);for(let i=0;i<d;i++){const u=i*l/d,v=(i+1)*l/d;put([n.at(f,u,top(u)+dy,o0),n.at(f,v,top(v)+dy,o0),n.at(f,v,top(v)+dy,o1),n.at(f,u,top(u)+dy,o1)],[0,1,0])}});strip(-.3,-W+.3,'#aaa399',.02);for(const o of [-1.95,-2.75])strip(o,o-.4,'#cdc8be',.05);for(const o of [-1.1,-3.75])strip(o,o-.22,'#c1a79c',.05)
  }
  story(['Bridges','Brücken'],['Two brick bridges carry the paved way from the farm over the lake and the moat to the gate.','Zwei Ziegelbrücken führen den gepflasterten Weg vom Gutshof über See und Graben zum Tor.'],()=>{
    bridge(-1.3,-25.6,1.55,1.15,4,4);bridge(-36.9,-69,1.1,1.05,6,4);const s=(u0,u1,v0,v1,ink,dy)=>loose(ink,PAVING,()=>{const c=Math.round((u0-u1)/3);for(let i=0;i<c;i++){const a=mix(u0,u1,i/c),b=mix(u0,u1,(i+1)/c),p=(u,v)=>{const q=P(u,v,0);return [q[0],ground(q[0],q[2])+dy,q[2]]};put([p(a,v0),p(b,v0),p(b,v1),p(a,v1)],[0,1,0])}});s(-25.5,-37,-4.8,.8,'#aaa399',.12);s(-25.5,-37,-2.5,-2.1,'#cdc8be',.16);s(-25.5,-37,-1.7,-1.3,'#cdc8be',.16);flat([[-155,-37.8],[-142.6,11.4],[-132,9],[-135,-9],[-90,-9],[-89,-26],[-82,-44.5],[-116,-41]],'#bdb5a9',EARTH);s(-69,-142,-4.5,1.6,GRAVEL,.12);s(-69,-142,-1.9,-1.5,'#cdc8be',.16);s(-69,-142,-1.1,-.7,'#cdc8be',.16)
    // Two flagpoles before the moat.
    for(const v of [-7.6,3.6]){const [x,z]=L(-26,v),y=ground(x,z);loose('#eceae5',PLAIN,()=>k.cone(x,z,.07,.04,y,y+9,7));const h=y+7.5,f=(a,b)=>[x+a*.7,h+b-a*.35,z+a*.7];for(const [ink,q] of [['#b8252c',[[0,0],[1.9,0],[1.9,1.2],[0,1.2]]],['#f1f0ec',[[.58,0],[.76,0],[.76,1.2],[.58,1.2]]],['#f1f0ec',[[0,.52],[1.9,.52],[1.9,.68],[0,.68]]]])loose(ink,PLAIN,()=>{const o=ink==='#b8252c'?0:.015,l=q.map(([a,b])=>f(a,b)),up=l.map(p=>[p[0]+o,p[1],p[2]-o]),lo=l.map(p=>[p[0]-o,p[1],p[2]+o]);for(const q of [up,lo]){k.polygon(q);k.polygon([...q].reverse())}})}
    for(const [u,v] of [[-12,-2],[-30,-1],[-52,-2.4],[-80,1]])person(...L(u,v),k.roll()*360,{y:u>-24||u<-36&&u>-69?mix(1.55,1.1,Math.min(1,-u/24)):undefined,coat:['#6a4a52','#4a5a72','#8a8472','#3f5a4a'][Math.floor(k.roll()*4)]})
  })
  /* Limes cut to round heads on the bank between the waters. */
  const heap=['#5c7a36','#668640','#52702f','#5f7f38'],lime=(x,z,h)=>{const y=ground(x,z)-.1,ink=heap[Math.floor(k.roll()*4)];loose('#6a5a48',WOOD,()=>k.cone(x,z,.27,.2,y,y+h*.45,7));loose(ink,LEAVES,()=>{for(let i=0;i<6;i++){const a=i*1.257+k.roll()*.4,d=i<5?h*.2:0,r=h*(.23+k.roll()*.04),c=[x+Math.cos(a)*d,z+Math.sin(a)*d],v=y+h*(i<5?.58:.74);k.cone(...c,r*.6,r,v-r*.7,v,7,{under:false});k.cone(...c,r,r*.72,v,v+r*.55,7,{under:false});k.cone(...c,r*.72,0,v+r*.55,v+r*.95,7,{under:false})}})}
  const row=(list,every,h,big)=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),c=Math.max(1,Math.round(f.long/every));for(let j=0;j<c;j++){const [x,z]=f.at((j+.5)*f.long/c,(k.roll()-.5)*.4);if(!road(x,z)||x<-160)big?tree(x,z,{h:h*(.9+k.roll()*.2),kind:'round',ink:heap[Math.floor(k.roll()*4)]}):lime(x,z,h*(.92+k.roll()*.16))}}}
  row([[-46,-15.1],[-23.2,-64.3]],5,5.6);row([[-38.5,-13.3],[-21.2,-51.4]],5,5.6);row([[-47.4,-8],[-43.3,24.6],[-10.1,54.2],[-9.3,69.3]],5,5.6);row([[-39.2,-2.8],[-36.5,18.9],[-33.2,25.6],[-26.8,32.7]],5,5.6);row([[-167.7,-3.8],[-144.5,86]],9,13,1);row([[-224.1,-219.7],[-172.3,-20.6]],9,14,1);row([[-141.9,94.5],[-120.4,202.8]],9,13,1);row([[137.7,-52],[278.4,-31.4]],10,12,1)
  for(const [x,z,h] of [[25,31,6],[35,8,7],[38.5,-3,5.5],[18.7,-60.8,16],[51,-77.9,15],[68,-58,13],[69,-24,14],[68,4,11],[29.5,17,5],[52,30,12],[44,52,13],[30,60,12],[8,62,11],[-18,88,12],[-22,85,9],[-60,-90,14],[-88,-62,15],[-92,-34,3]])if(!waters.wet(x,z))tree(x,z,{h,kind:h<4?'bush':'round',ink:heap[Math.floor(k.roll()*4)]})

  /* ---- The farm: long barns and the gatehouse ---- */
  /* The curved gable of the barns: half wide w, from the eaves to the ridge. */
  const curved=(f,y,top,holes=[])=>{const w=f.long/2,h=top-y,r=[[w,y],[w,y+h*.1],[w*.9,y+h*.1],[w*.84,y+h*.27],[w*.7,y+h*.42],[w*.5,y+h*.52],[w*.5,y+h*.58],[w*.42,y+h*.62],[w*.34,y+h*.76],[w*.2,y+h*.88],[w*.12,y+h*.92],[w*.12,y+h*1.04]],edge=[...r,...[...r].reverse().map(([a,b])=>[-a,b])];k.using({ink:RED,kind:BRICK},()=>k.plate(f.frame(w,-.25),edge,[],.6));loose(BROWN,TILES,()=>{for(const s of [-1,1])for(let i=1;i<r.length-1;i++)k.beam(n.at(f,w+s*r[i][0],r[i][1]+.05,-.25),n.at(f,w+s*r[i+1][0],r[i+1][1]+.05,-.25),.75,.1);k.beam(n.at(f,w*.88,top+h*.05,-.25),n.at(f,w*1.12,top+h*.05,-.25),.75,.12)});loose('#30353a',GLASS,()=>{for(const [u,v] of holes)n.sheet(f,[[u-.35,v],[u+.35,v],[u+.35,v+.8],[u,v+1.1],[u-.35,v+.8]],.07)})}
  /** A barn: front from a to b, deep; y the ground. own(f, y): openings of its front, rear: of its back. */
  const barn=(a,b,deep,eaves,top,tile,own,{left=true,right=true,rear=()=>[]}={})=>{
    const f=face(a,b),y=ground(...f.at(f.long/2,2)),r=face(f.at(f.long,-deep),f.at(0,-deep)),ls=face(f.at(0,-deep),a),rs=face(b,f.at(f.long,-deep));k.using({ink:RED,kind:BRICK},()=>k.solid([a,b,f.at(f.long,-deep),f.at(0,-deep)],y-1,y+eaves,{under:false,openings:[...own(f,y),...rear(r,y)]}));loose('#97918a',RUBBLE,()=>{block(f,0,f.long,y-.6,y+.35,.1);block(r,0,r.long,y-.6,y+.35,.1)});cornice(f,0,f.long,y+eaves);loose(WHITE,PLAIN,()=>block(r,0,r.long,y+eaves-.4,y+eaves,.2))
    const p=(u,o,h)=>n.at(f,u,y+h,o);for(const [o,s] of [[.4,1],[-deep-.4,-1]])slope(tile,TILES,p(.3,o,eaves-.3),p(f.long-.3,o,eaves-.3),p(f.long-.3,-deep/2,top),p(.3,-deep/2,top));ridge(p(.3,-deep/2,top+.03),p(f.long-.3,-deep/2,top+.03))
    for(const [g,on] of [[ls,left],[rs,right]])if(on)curved(g,y+eaves-.1,y+top+.1,[[g.long/2-1.1,y+eaves+.5],[g.long/2+1.1,y+eaves+.5]]);return {f,y,r}
  }
  const pots=(list,ink,y0)=>loose(ink,WOOD,()=>{for(const [f,u,w,h,o] of list)block(f,u-w/2,u+w/2,y0,y0+h,o??-.1,-.2)}),small={n:1,w:.7,h:1.25,kind:'round',over:false,sill:false,rim:0,bars:[2,3,'#d9d6cd'],deep:.25}
  story(['Farm buildings','Gutshof'],['The oldest farm buildings date from the early seventeenth century. Since 1969 they have housed the Danish museum of agriculture.','Die ältesten Gutsgebäude stammen aus dem frühen 17. Jahrhundert. Seit 1969 beherbergen sie das dänische Landwirtschaftsmuseum.'],()=>{
    // North side: the house of two storeys and the barn with red doors.
    const h1=barn([-105,-42.5],[-76.3,-44.9],9.2,6.2,11.4,ROOF,(f,y)=>rows(f,[[y+.9,even(1,27.8,10).filter((_,i)=>i!==2&&i!==9),{n:1,w:1.15,h:1.7,kind:'rect',over:false,sill:false,rim:0,frame:[WHITE,.08],bars:[3,3,WHITE],deep:.16}],[y+3.8,even(1,27.8,10),{n:1,w:1.15,h:1.7,kind:'rect',over:false,sill:false,rim:0,frame:[WHITE,.08],bars:[3,3,WHITE],deep:.16}]]).concat(even(1,27.8,10).filter((_,i)=>i===2||i===9).map(u=>[f.at(u),y+.3,'rect',1.05,2.4,.2,'door'])));pots([2,9].map(i=>[h1.f,even(1,27.8,10)[i],1,2.3]),'#dfe0dc',h1.y+.35);for(let i=0;i<9;i++)lily(h1.f,2.4+i*2.7,h1.y+3.15,.3)
    const stack=(f,u,o,y)=>{const g=f.frame(u,o);k.using({ink:RED,kind:BRICK},()=>k.box(g,.9,.9,y-1.5,y+1.4));loose(DEEP,PLAIN,()=>k.box(g,1.15,1.15,y+1.2,y+1.45))};stack(h1.f,9,-4.6,h1.y+11.4);stack(h1.f,24,-4.6,h1.y+11.4)
    const doors=[5,14,27,37],h2=barn([-155.2,-37.8],[-115,-41],9.8,4.3,10.2,ROOF,(f,y)=>[...rows(f,[[y+1.6,[2.5,8,11,17,20,23,30.5,33.5],small]]),...doors.map(u=>[f.at(u),y+.4,'segment',1.5,2.6,.2,'door'])],{left:false});pots(doors.map(u=>[h2.f,u,1.44,2.4]),DOOR,h2.y+.45);for(const u of [12,24]){const f=h2.f,y=h2.y+4.9;loose(DOOR,WOOD,()=>k.solid([f.at(u-.8,-.4),f.at(u+.8,-.4),f.at(u+.8,-2.6),f.at(u-.8,-2.6)],y-.5,y+1.7,{under:false}));loose(ROOF,TILES,()=>put([n.at(f,u-1.1,y+1.65,.1),n.at(f,u+1.1,y+1.65,.1),n.at(f,u+1.1,y+2.5,-3),n.at(f,u-1.1,y+2.5,-3)],[0,1,0]))}
    barn([-71.9,53.6],[-116.3,64.9],9.3,4.2,9.8,BROWN,(f,y)=>[...rows(f,[[y+1.6,even(1,45,9).filter((_,i)=>i%4!==2),small]]),...[2,6].map(i=>[f.at(even(1,45,9)[i]),y+.3,'segment',2.4,3,.2,'door'])])
    // The long west range.
    const w=barn([-142.8,11.6],[-155.2,-37.8],9.9,4.3,10,BROWN,(f,y)=>{const g=gateAt(f);return [...rows(f,[[y+1.6,even(1.5,f.long-1.5,12).filter(u=>Math.abs(u-g)>4.2),small]])]},{left:false});gatehouse(w.f,gateAt(w.f),w.y)
    barn([-107.9,115.4],[-136.1,9.9],16.6,4.6,13,BROWN,(f,y)=>[...rows(f,[[y+1.7,even(2,f.long-2,24).filter((_,i)=>i%6!==3),small]]),...even(2,f.long-2,24).filter((_,i)=>i%6===3).map(u=>[f.at(u),y+.2,'segment',2.8,3.3,.25,'door'])],{rear:(f,y)=>rows(f,[[y+1.7,even(2,f.long-2,18),small]])})
  })
  /** Where the way from the bridge meets a front. */
  function gateAt(f){const [x,z]=L(-138,-1.2),[a,b]=f.at(0);return (x-a)*f.d[0]+(z-b)*f.d[1]}
  function gatehouse(f,u,y){
    const w=4.1,g=f.part(u-w,u+w,.6),b=face(f.at(u+w,-10.5),f.at(u-w,-10.5)),o=(q,h)=>[[q.at(w-.95),y+h,'segment',.8,1.25,.2,'pane'],[q.at(w+.95),y+h,'segment',.8,1.25,.2,'pane'],[q.at(w),y+.05,'round',3.6,4,1.6,'dark']]
    k.using({ink:RED,kind:BRICK},()=>k.solid([g.at(0),g.at(g.long),b.at(0),b.at(b.long)],y-.6,y+8.6,{under:false,openings:[...o(g,5.9),...o(b,5.9)]}))
    for(const q of [g,b]){loose(WHITE,PLAIN,()=>block(q,-.15,q.long+.15,y+8.45,y+8.75,.14));arch(q,w,y+2.2,y+2.2,1.85,.35,.05,14);const s=[[w,8.7],[w,9.5],[w*.75,9.6],[w*.68,10.2],[w*.55,10.9],[w*.38,11.5],[w*.28,12.1],[w*.25,13],[w*.3,13.1],[0,15]],edge=[...s,...s.slice(0,-1).reverse().map(([a,c])=>[-a,c])].map(([a,c])=>[a,y+c]);k.using({ink:RED,kind:BRICK},()=>k.plate(q.frame(w,-.3),edge,[],.6));loose(WHITE,PLAIN,()=>{for(const e of [-1,1])for(let i=1;i<s.length-1;i++)k.beam(n.at(q,w+e*s[i][0],y+s[i][1],0),n.at(q,w+e*s[i+1][0],y+s[i+1][1],0),.18,.14);n.sheet(q,[[w-.35,y+9.3],[w+.35,y+9.3],...n.bow(w,y+9.7,.7,.34)],.02);block(q,w-.95,w+.95,y+13,y+13.15,.1)});loose('#42505a',GLASS,()=>{for(const e of [-1,1])n.sheet(q,[[w+e*.95-.36,y+5.95],[w+e*.95+.36,y+5.95],[w+e*.95+.36,y+7],[w+e*.95-.36,y+7]],-.12)});for(const e of [.6,w,g.long-.6])lily(q,e,y+7.9,.3)}
    const p=(a,o2,h)=>n.at(f,u+a,y+h,o2);for(const s of [-1,1])slope(BROWN,TILES,p(s*(w+.3),.3,8.6),p(s*(w+.3),-10.2,8.6),p(0,-10.2,12.3),p(0,.3,12.3));ridge(p(0,.3,12.35),p(0,-10.2,12.35))
  }

  /* ---- The baroque garden in the north ---- */
  const G0=face([-13.5,-82],[12.2,-198]),way=(pts,w,ink=GRAVEL,dy=.08)=>loose(ink,EARTH,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.ceil(f.long/3)),p=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+dy,z]};for(let j=0;j<c;j++)put([p(j*f.long/c,-w),p((j+1)*f.long/c,-w),p((j+1)*f.long/c,w),p(j*f.long/c,w)],[0,1,0])}})
  const Q=(u,o)=>G0.at(u,o)
  story(['Garden','Garten'],['A straight path leads from the canal past a round pool with a fountain to the two orangeries. Tall hedges frame the lawns.','Ein gerader Weg führt vom Kanal an einem runden Becken mit Fontäne vorbei zu den beiden Orangerien. Hohe Hecken rahmen die Rasenflächen.'],()=>{
    way([Q(5,0),Q(118,0)],1.9);for(const s of [-1,1])way([Q(12,s*21.5),Q(112,s*21.5)],1.3);for(const u of [12,36,84,112])way([Q(u,-28),Q(u,28)],1.2);const [cx,cz]=[.3,-141.2],y=ground(cx,cz);flat(Array.from({length:28},(_,i)=>[cx+Math.sin(-i*.2244)*8.2,cz-Math.cos(-i*.2244)*8.2]),GRAVEL,EARTH,y+.1)
    loose('#a39c8e',PAVING,()=>{for(let i=0;i<32;i++){const f=side(cx,cz,5.2,i*11.25,1.06);block(f,0,1.06,y-.1,y+.42,0,-.45)}});loose('#6f9197',WATER,()=>k.cone(cx,cz,4.9,4.9,y-.1,y+.28,28));loose('#e8eff1',PLAIN,()=>{k.cone(cx,cz,.14,.09,y+.25,y+3.4,6);k.cone(cx,cz,.09,.3,y+3.4,y+3.8,6);for(let i=0;i<14;i++){const a=i*.449;k.beam([cx+Math.cos(a)*.15,y+3.7,cz+Math.sin(a)*.15],[cx+Math.cos(a)*.75,y+.4+k.roll(),cz+Math.sin(a)*.75],.05)}})
    const hedge=(a,b,h=2.6,w=1.5)=>n.hedge([a,b],ground(...a),{h,w,ink:'#48632f'});for(const s of [-1,1]){hedge(Q(9,s*31),Q(113,s*31),3.2,1.8);hedge(Q(9,s*3.4),Q(9,s*30),1.8);for(const u of [15,34,38,56,64,82,87,109])for(const o of [5,18]){const [x,z]=Q(u,s*o);loose('#4f6d33',LEAVES,()=>{const g=ground(x,z);k.cone(x,z,.75,1.05,g,g+.8,9,{under:false});k.cone(x,z,1.05,.7,g+.8,g+1.5,9,{under:false});k.cone(x,z,.7,0,g+1.5,g+1.85,9,{under:false})})}}
    for(let u=14;u<112;u+=4)if(Math.abs(u-60)>9)for(const s of [-1,1]){const [x,z]=Q(u,s*2.6),g=ground(x,z);loose('#4a4540',WOOD,()=>k.cone(x,z,.34,.42,g,g+.5,9));loose('#6c8f45',LEAVES,()=>{for(let i=0;i<7;i++){const a=i*.9+k.roll();k.beam([x,g+.45,z],[x+Math.cos(a)*.6,g+.9+k.roll()*.3,z+Math.sin(a)*.6],.16,.05)}})}
    for(const [u,o,h] of [[40,-36,17],[20,-38,14],[70,-37,13],[95,-38,14],[30,38,13],[58,38,15],[84,38,12],[106,37,13]])tree(...Q(u,o),{h,kind:'round',ink:u===40?'#5a3a3c':heap[Math.floor(k.roll()*4)]})
  })
  story(['Orangeries','Orangerien'],['The two white orangeries of 1725 and 1726 stand side by side at the end of the garden.','Die beiden weißen Orangerien von 1725 und 1726 stehen nebeneinander am Ende des Gartens.'],()=>{for(const [a,b] of [[[-3.4,-194.1],[9.6,-191.4]],[[14.2,-189.9],[26.9,-187.1]]]){
    const f=face(a,b),y=ground(...f.at(6,1)),l=f.long,d=5.1,us=even(1,l-1,4);k.using({ink:'#eeede8',kind:PLASTER},()=>k.solid([a,b,f.at(l,-d),f.at(0,-d)],y-.6,y+3.7,{under:false,openings:rows(f,[[y+.75,us,{n:1,w:1.45,h:2.35,kind:'round',over:false,sill:false,rim:0,bars:[4,5,'#e8e6e0'],deep:.2}]])}));loose(FOOT,PLAIN,()=>block(f,0,l,y-.5,y+.4,.05));loose('#f4f3ef',PLAIN,()=>{for(let i=0;i<5;i++){const u=mix(.25,l-.25,i/4);block(f,u-.22,u+.22,y+.4,y+3.3,.1);block(f,u-.3,u+.3,y+3.3,y+3.45,.16)}block(f,-.1,l+.1,y+3.45,y+3.75,.2)})
    for(const g of [face(f.at(0,-d),a),face(b,f.at(l,-d))]){k.using({ink:'#eeede8',kind:PLASTER},()=>n.sheet(g,[[0,y+3.7],[d,y+3.7],[d/2,y+6.7]],.01));loose('#8d949b',WOOD,()=>n.sheet(g,[[d/2-.7,y],[d/2+.7,y],...n.bow(d/2,y+2.1,1.4,.68)],.03));loose('#f4f3ef',PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(g,d/2+s*(d/2+.25),y+3.65,.1),n.at(g,d/2,y+6.85,.1),.2,.14);block(g,-.1,d+.1,y+3.45,y+3.7,.16)});loose('#4d555b',PLAIN,()=>{for(const s of [-.42,.42])n.sheet(g,[[d/2+s-.25,y+4.1],[d/2+s+.25,y+4.1],...n.bow(d/2+s,y+4.7,.5,.24)],.03)})}
    const p=(u,o,h)=>n.at(f,u,y+h,o);for(const o of [.35,-d-.35])slope('#a7644a',TILES,p(-.2,o,3.45),p(l+.2,o,3.45),p(l+.2,-d/2,6.8),p(-.2,-d/2,6.8));ridge(p(-.2,-d/2,6.83),p(l+.2,-d/2,6.83))
  }})

  /* ---- Woods as a roof of leaves over their real outlines, with whole trees along the edge ---- */
  const rough=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},S=12,cells=new Set();for(let i=-54;i<54;i++)for(let j=-54;j<54;j++)if(WOODS.some(r=>within(r,(i+.5)*S,(j+.5)*S)))cells.add(i+','+j)
  const inside=(i,j)=>[[0,0],[-1,0],[0,-1],[-1,-1]].every(([a,b])=>cells.has((i+a)+','+(j+b))),crown=(i,j)=>{const x=(i+(rough(i,j)-.5)*.7)*S,z=(j+(rough(j,i)-.5)*.7)*S;return [x,ground(x,z)+(inside(i,j)?8+rough(i+9,j)*7:1.5),z]}
  for(const [q,ink] of ['#5a7538','#66803d','#4f6a34','#728a44'].entries())loose(ink,LEAVES,()=>{for(const c of cells){const [i,j]=c.split(',').map(Number);if(Math.floor(rough(i*3,j*7)*4)!==q)continue;const [a,b,d,e]=[crown(i,j),crown(i,j+1),crown(i+1,j+1),crown(i+1,j)];put([a,b,d],[0,1,0]);put([a,d,e],[0,1,0])}})
  WOODS.forEach(r=>r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]);for(let u=5;u<f.long;u+=12+k.roll()*9){const [x,z]=f.at(u,(k.roll()-.5)*8);if(Math.hypot(x,z)<620)tree(x,z,{h:12+k.roll()*6,kind:k.roll()<.7?'crown':'round',ink:['#5a7538','#66803d','#4f6a34'][i%3]})}}))
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:POOL,clear:(x,z)=>x>-108&&x<62&&z>-206&&z<62||x>-172&&x<-60&&z>-58&&z<122,tree,trees:240,street:'#a59f95',ground:'#9a9c78',roofs:[[ROOF,TILES],['#8a5a4a',TILES],['#5b5d61',TILES],['#94604c',TILES]],walls:['#a86f5b','#dcd6c8','#a4705d','#cbb79c','#b27a64']})
}

export const castle={
  id:'gammelestrup',name:['Gammel Estrup','Gammel Estrup'],place:['Denmark','Dänemark'],spot:[10.34451,56.4379],zero:5,dem:'gammelestrup',usual:2025,seed:1490,reach:230,sea:{y:POOL,ink:'#46564a'},
  soil:{uGrass:'#6f9043',uDry:'#879650',uSoil:'#82765a',uRock:'#7f7768',uTree:'#4a6030'},sun:[245,34],air:['#8bb3d2','#dfe6e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The castle with its north wing of 1751 as it stands today, with farm, bridges and garden.','Das Schloss mit seinem Nordflügel von 1751, wie es heute steht, mit Gutshof, Brücken und Garten.']]],
  home:[[2,8,-1],292,16,124],cover:[[-3,9,-1],276,12,88],mini:{view:[[4,7,0],300,30,118],foot:-1.6},
  sights:[
    [['West front','Westfront'],[-12,10,-3],262,8,66],[['Clock and bell','Uhr und Glocke'],[-13,19,-5],262,4,24],[['North-west tower','Nordwestturm'],[-4,9,-20],330,6,58],[['North side','Nordseite'],[4,8,-18],350,8,58],
    [['South-west tower','Südwestturm'],[-6,9,18],218,8,64],[['Court','Hof'],[4,8,-2],96,24,44],[['Copper roofs','Kupferdächer'],[4,20,-6],70,14,42],[['Castle and farm from the air','Schloss und Gutshof aus der Luft'],[-55,0,-5],120,36,250],[['Garden','Garten'],[2,2,-140],172,18,110]
  ],
  cuts:[],
  story:[
    ['The estate is mentioned in 1340. Its old castle was probably destroyed in 1357 on the order of King Valdemar IV Atterdag.','Das Gut wird 1340 genannt. Die alte Burg wurde wohl 1357 auf Veranlassung König Waldemars IV. Atterdag zerstört.'],
    ['In the 1490s work began on a small castle with four wings, ringed by two moats in marshy meadows. The Brock family owned it.','In den 1490er Jahren begann der Bau einer kleinen Burg mit vier Flügeln, von zwei Gräben in sumpfigen Wiesen umgeben. Sie gehörte der Familie Brock.'],
    ['In the early seventeenth century Eske Brock added the south wing, a third storey on the main house, the corner towers and the stair towers.','Im frühen 17. Jahrhundert fügte Eske Brock den Südflügel, ein drittes Geschoss auf dem Haupthaus, die Ecktürme und die Treppentürme hinzu.'],
    ['After 1625 the Skeel family, later written Scheel, held Gammel Estrup for three hundred years, until 1926. A new north wing rose between 1748 and 1751.','Nach 1625 besaß die Familie Skeel, später Scheel geschrieben, Gammel Estrup dreihundert Jahre lang bis 1926. Zwischen 1748 und 1751 entstand ein neuer Nordflügel.'],
    ['Since 1930 the castle has been a museum of life in the manor houses of Jutland. The farm buildings have housed the museum of agriculture since 1969.','Seit 1930 ist das Schloss ein Museum über das Leben auf den Herrenhöfen Jütlands. In den Gutsgebäuden ist seit 1969 das Landwirtschaftsmuseum untergebracht.']
  ],
  themes:[],
  sources:[['Lex, the Danish national encyclopedia: Gammel Estrup (Danish)','https://lex.dk/Gammel_Estrup'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['House, towers, waters, bridges, farm and rows of trees follow the outlines in OpenStreetMap. Heights and windows of the west, north and south sides were worked out from four photographs solved together with that plan and agree within about half a metre. The court and the east side were drawn after photographs without such a calculation. Heights of the copper roofs, the farm buildings and the garden are estimates. Rooms inside are not shown.','Haus, Türme, Gewässer, Brücken, Gutshof und Baumreihen folgen den Umrissen in OpenStreetMap. Höhen und Fenster der West-, Nord- und Südseite wurden aus vier Fotografien bestimmt, die gemeinsam mit diesem Grundriss berechnet wurden, und stimmen auf etwa einen halben Meter überein. Hof und Ostseite sind nach Fotografien ohne eine solche Berechnung gezeichnet. Die Höhen der Kupferdächer, der Gutsgebäude und des Gartens sind geschätzt. Innenräume sind nicht gezeigt.'],
  land,build
}
