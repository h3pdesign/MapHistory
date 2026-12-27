import {arc,ASHLAR,BRICK,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {drum,face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'

// Kronborg. Outlines from OpenStreetMap in metres around 12.6215 E, 56.039 N. Heights from three air photographs, fitted to the corners of
// castle and moat, and windows from photographs of every front. Level 0 is the court, about 9 m above the sea.
const SEA=-9,MOAT=-8.2,LOW=-6,EAVES=13.4
const coast=[[-282.5,-335.7],[-296.2,-306.7],[-257.6,-241.4],[-216.1,-250.3],[-171.3,-233],[-61.4,-223.2],[-14.3,-189.6],[83.5,-142.6],[128.7,-97.4],[180,-34],[200.1,-3.6],[201,14],[194.1,28.8],[131.2,91.5],[135.4,104.6],[128.1,131.1],[84,192],[44,258.9],[19.2,269.1],[-27.2,251.9],[-59.5,269.8]]
const outer=[[-107.8,259.3],[-115.6,185.4],[-108.5,180.6],[-93.5,188.5],[-77.8,168.5],[-132.6,86.2],[-134.9,72.2],[-158.1,75.3],[-159.1,92.6],[-171.7,95.7],[-230,50.2],[-192,-12.1],[-178.4,-12.2],[-172.9,4.3],[-149.4,.4],[-152.2,-13.2],[-129.3,-112.8],[-150.9,-125.5],[-162.6,-113.3],[-175.1,-119.1],[-188.6,-184.6]]
const land_=[...coast,[-70,302.5],[-72.7,387.8],[-102.6,416.4],[-136,411.2],[-120.6,357.8],[-133.8,354.2],[-139.9,282],...outer,[-218.1,-184.8],[-210.6,-154.7],[-304.8,-107.3],[-322,-91.2],[-317.8,-64.4],[-241.2,12.7],[-331.8,157.7],[-319.8,195.6],[-326.8,197.6],[-355.7,103.2],[-369.9,87.3],[-375.5,107.3],[-344.9,203.3],[-386.1,148.3],[-411.7,163.9],[-310.4,330.2],[-348.4,297],[-400.7,233.3],[-439.6,160.7],[-463.5,82],[-469.6,-41.1],[-439.6,-160.7],[-376.2,-266.4],[-287.4,-347.3]]
const scarp=[[41,-52.2],[7.6,-70.2],[-33.2,-83.1],[-29.7,-91.9],[-64.9,-113],[-69.3,-111.6],[-63.7,-62.7],[-49.4,-56.8],[-51.2,26.6],[-66.1,24.8],[-74.1,70.1],[-28,67.7],[-25.7,55.7],[38.1,62.4],[36.1,81.6],[69,95.1]]
const moat=[...scarp,[70.2,104],[66,106.1],[-3.4,82],[-83.1,78.3],[-85.6,75.9],[-85.9,65.7],[-70.8,-17],[-80.4,-95.5],[-79.3,-111.2],[-78.1,-121.9],[-71.9,-126.8],[-64.2,-125.2],[9.5,-79.7],[34.6,-68.1],[42.5,-58]]
const battery=[[52,-44],[41,-51.8],[79,-67],[86,-62],[82,-21],[62,-23]]
const platform=[...scarp,[74,88],[69,64],[60,48],[62.5,30],[64,0],[63,-22],[82,-21],[86,-62],[79,-67]]
const far=(path,x,z,closed)=>{let d=1e9;for(let i=0;i<path.length-(closed?0:1);i++){const [ax,az]=path[i],[bx,bz]=path[(i+1)%path.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  const d=Math.hypot(x,z)
  if(d>620)return natural<.6-9?-12+Math.min(0,natural+9):natural
  if(!within(land_,x,z)){const e=far(land_,x,z,true);return d>430&&natural>-7.6?natural:-9.4-Math.min(3,e*.35)}
  const shore=far(coast,x,z),level=-9.2+soft(shore,0,26)*(LOW+9.2),rest=Math.min(natural,-4.5);let y=level+(rest-level)*soft(d,240,420)
  if(d>330)return Math.max(y,-9.3)
  // The outer rampart with its bastions.
  const o=far(outer,x,z);if(o<26&&x<-70)y=o<1.6?-11:Math.max(y,-3.4+soft(o,14,26)*(LOW+3.4))
  if(within(moat,x,z))return -10.4
  if(within(platform,x,z)){
    const e=far(scarp,x,z),b=far(platform,x,z,true);if(e<1.8&&!within(battery,x,z))return -10.4
    const up=x>40&&z<0?.6:1.5-1.5*soft(e,7,17);return b<e-.01?(within(battery,x,z)?(b<1.8?LOW-1:0):LOW+soft(b,0,7)*-LOW):up
  }
  // Mounds of the outer works towards the Sound.
  for(const [a,b,r,h] of [[79,-89,13,3],[60,-112,13,3],[100,-52,13,3.4],[112,-22,15,3.6],[95,62,15,4],[28,-140,14,2.6]])y+=h*Math.max(0,1-Math.hypot(x-a,z-b)/r)**.7*(d<220?1:0)
  const m=far(moat,x,z,true);return m<2.4?Math.min(y,-8.4+(y+8.4)*soft(m,.2,2.4)):y
}
const SAND='#cfc5b3',TRIM='#bfb3a0',DARKER='#a59b8b',COPPER='#8cbca9',BROWN='#8a7570',GREY='#7d8488',RED='#a8443c',GOLD='#d2ab45'

export function build(k,ground){
  const m=mason(k,{stone:SAND,trim:TRIM,roof:BROWN,metal:'#38423f'}),{rows,ledge,block,arch,loose,balustrade}=m,n=nordic(k,m,{brick:TRIM,pale:SAND,copper:COPPER,tile:'#b9654a',gold:GOLD}),p=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const SW=[-30.1,35.9],SE=[49.8,42.9],NE=[57,-38.5],NW=[-22.9,-45.5],S=face(SW,SE),E=face(SE,NE),N=face(NE,NW),W=face(NW,SW)
  const cSW=[-12.1,18.7],cSE=[44,23.6],cNE=[48.4,-27.6],cNW=[-7.7,-32.5],cS=face(cSE,cSW),cE=face(cNE,cSE),cN=face(cNW,cNE),cW=face(cSW,cNW)
  /* Stone windows with mullions: list [[middle, wide, high, lights across, lights up]]. */
  function cross(f,y,list,{w=2,h=3.2,n:a=3,m:b=3,hat=false,back='pane',sill=true}={}){
    return list.flatMap(q=>{
      const [u,W=w,H=h,A=a,B=b]=Array.isArray(q)?q:[q]
      loose(TRIM,PLAIN,()=>{const e=.17;block(f,u-W/2-e,u-W/2,y,y+H,.05);block(f,u+W/2,u+W/2+e,y,y+H,.05);block(f,u-W/2-e,u+W/2+e,y+H,y+H+e,.05);if(sill)ledge(f,u-W/2-.1,u+W/2+.1,y-.18,.18,.12)
        for(let i=1;i<A;i++)block(f,u-W/2+W*i/A-.07,u-W/2+W*i/A+.07,y,y+H,-.08,-.3);for(let i=1;i<B;i++){const v=y+H*(i/B)*(B===2?1.15:1);block(f,u-W/2,u+W/2,v-.07,v+.07,-.07,-.3)}})
      if(hat)peaked(f,u,y+H+.2,W+.7)
      return [[f.at(u),y,'rect',W,H,.32,back]]
    })
  }
  /* A low pediment over a window or door. */
  function peaked(f,u,y,w,rise=w*.2,out=.22){loose(TRIM,PLAIN,()=>{block(f,u-w/2,u+w/2,y,y+.13,out);n.sheet(f,[[u-w/2,y+.13],[u+w/2,y+.13],[u,y+.13+rise]],.06);const q=[u,y+.16+rise];for(const s of [-1,1]){const a=[u+s*w/2,y+.1],e=[n.at(f,...a,out),n.at(f,...q,out),n.at(f,...q,-.02),n.at(f,...a,-.02)],b=[n.at(f,a[0],a[1]+.05,out),n.at(f,a[0]-s*.3,a[1]+.05,out),n.at(f,u,q[1]-.13,out),n.at(f,...q,out)];s<0?k.quad(...e):k.quad(...[...e].reverse());s<0?k.quad(...b):k.quad(...[...b].reverse())}})}
  /* The frieze under the roof: consoles, a band of roundels and strapwork. */
  function frieze(f,u0,u1,{deep=1.75,every=1.7}={}){
    const y=EAVES-deep,c=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/c
    k.using({ink:TRIM},()=>k.solid([f.at(u0,.42),f.at(u0,-.2),f.at(u1,-.2),f.at(u1,.42)],y,EAVES-.2))
    loose(TRIM,PLAIN,()=>{ledge(f,u0,u1,EAVES-.24,.26,.62);ledge(f,u0,u1,y-.06,.16,.52);for(let i=0;i<=c;i++){const u=Math.max(u0+.12,Math.min(u1-.12,u0+i*e));block(f,u-.12,u+.12,y-.55,y-.05,.42,-.05,.06);block(f,u-.13,u+.13,y+.12,EAVES-.26,.52)}})
    loose(DARKER,PLAIN,()=>{for(let i=0;i<c;i++){const u=u0+(i+.5)*e,v=y+deep*.48;if(i%2)arch(f,u,v,v,.26,.16,.5,8,0,360);else{block(f,u-.34,u+.34,v-.3,v+.3,.48);block(f,u-.16,u+.16,v-.14,v+.14,.56)}}})
  }
  /* The gable with scrolls that crowns every dormer: half its width a, its foot y and its height h. */
  function scrolls(f,u,a,y,h,{thick=.45,ink=TRIM,red=true,spikes=true}={}){
    const half=[[1.04,0],[1.12,.07],[1.1,.17],[.98,.25],[.82,.24],[.72,.33],[.68,.45],[.6,.52],[.44,.56],[.36,.64],[.33,.8],[.4,.84],[.38,.88]],ring=[...half.map(([b,v])=>[b*a,y+v*h]),[0,y+h*.97],...half.map(([b,v])=>[-b*a,y+v*h]).reverse()]
    k.using({ink},()=>k.plate(f.frame(u,-thick/2+.08),ring,[],thick))
    loose(TRIM,PLAIN,()=>{ledge(f,u-a*1.04,u+a*1.04,y-.1,.22,.2);ledge(f,u-a*.6,u+a*.6,y+h*.51,.13,.16);ledge(f,u-a*.36,u+a*.36,y+h*.82,.13,.18);for(const s of [-1,1]){arch(f,u+s*a*.94,y+h*.13,y+h*.13,a*.09,.1,.2,8,0,360);arch(f,u+s*a*.5,y+h*.42,y+h*.42,a*.08,.08,.18,8,0,360)}const [x,z]=f.at(u,-.12);k.cone(x,z,.1,.1,y+h*.95,y+h*1.02,6);k.cone(x,z,.1,.2,y+h*1.02,y+h*1.06,8);k.cone(x,z,.2,.04,y+h*1.06,y+h*1.11,8);if(spikes)for(const s of [-1,1]){const [q,r]=f.at(u+s*a*.92,-.12);k.cone(q,r,.15,.02,y+h*.24,y+h*.52,6)}})
    if(red)opened(f,u,y+h*.14,a*.42,h*.25,true)
  }
  /* A red shutter in a stone frame. */
  function opened(f,u,y,w,h,round){loose(TRIM,PLAIN,()=>{block(f,u-w/2-.12,u+w/2+.12,y-.12,y+h+.12,.14)});loose(RED,WOOD,()=>{if(round)n.sheet(f,[[u-w/2,y],[u+w/2,y],...Array.from({length:7},(_,i)=>[u+Math.cos(i/6*Math.PI)*w/2,y+h-w/2+Math.sin(i/6*Math.PI)*w/2])],.17);else n.sheet(f,[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],.17)})}
  /* A dormer of stone with its gable and roof, standing on the wall. */
  function dormer(f,u,{w=4.4,top=18.3,high=4.9,slope,list=[],shut=[],cover=BROWN,ink=SAND,out=.02}={}){
    const g=f.part(u-w/2,u+w/2,out),rise=w*.52,deep=(top-EAVES)/slope+.6,long=(top+rise-EAVES)/slope+.3,open=list.flatMap(([y,places,o])=>cross(g,y,places,{n:1,m:1,sill:false,...o}))
    k.using({ink},()=>k.solid([g.at(0),g.at(w),g.at(w,-deep),g.at(0,-deep)],EAVES-.3,top,{openings:open}))
    for(const [v,y,a,b] of shut)opened(g,v,y,a,b)
    k.using({ink:cover,kind:PLAIN},()=>k.roof(frame(...g.at(w/2,-long/2-.3),f.turn+90),long,w-.1,top,rise,{over:.12}))
    loose(TRIM,PLAIN,()=>{if(top>18)ledge(g,0,w,(EAVES+top)/2-.1,.14,.08);ledge(g,0,w,EAVES-.05,.2,.1)})
    scrolls(g,w/2,w/2,top,high)
  }
  /* The small copper dormers with pointed hoods. */
  function hoods(f,slope,list,ink=BROWN){for(const [u,up] of list){const o=-up/slope,y=EAVES+up,g=f.part(u-.42,u+.42,o+.35),c=f.frame(u,o-.25);loose(ink,PLAIN,()=>{k.solid([g.at(0),g.at(.84),g.at(.84,-1.1),g.at(0,-1.1)],y-.35,y+.95,{under:false});const q=[[-.62,.62],[.62,.62],[.62,-.6],[-.62,-.6]].map(([a,b])=>{const [x,z]=f.at(u+a,o-.25+b);return [x,y+.9,z]}),t=[c.x,y+1.75,c.z];for(let i=0;i<4;i++)k.polygon([q[i],q[(i+1)%4],t]);k.cone(c.x,c.z,.05,.01,y+1.65,y+2.3,4)});loose('#33373a',GLASS,()=>n.sheet(g,[[.14,y+.05],[.7,y+.05],[.7,y+.75],[.14,y+.75]],.02))}}
  const pipes=(f,list,y0=0,y1=EAVES-1.8)=>loose('#7ba596',PLAIN,()=>{for(const u of list){const [x,z]=f.at(u,.14);k.cone(x,z,.08,.08,y0,y1,6);k.cone(x,z,.1,.2,y1,y1+.4,6)}})
  const stack=(x,z,y0,y1,{l=1.3,w=.9,ink='#54504c'}={})=>{const g=frame(x,z,S.turn);k.using({ink},()=>k.box(g,l,w,y0,y1));loose(ink,PLAIN,()=>{k.box(g,l+.24,w+.24,y1-.25,y1);k.box(g,l+.12,w+.12,y1-.7,y1-.58)})}
  /* An eight-sided body on the axes of the castle with windows: [[side, [[sill, options]]]], side 0 looks north. */
  const T=5.05,oct=(x,z,r,y0,y1,list=[],o={})=>{const open=list.flatMap(([i,own])=>{const f=eight(x,z,r,i);return own.flatMap(([y,q])=>rows(f,[[y,q.at||[f.long/2],{n:1,over:false,sill:false,deep:.3,frame:null,...q}]]))});k.solid(arc(x,z,r,22.5+T,382.5+T,8),y0,y1,{openings:open,...o})}
  const eight=(x,z,r,i)=>side(x,z,r*Math.cos(Math.PI/8),i*45+T,2*r*Math.sin(Math.PI/8))
  const turned=(x,z,list,o={})=>n.turned(x,z,list,{n:8,turn:22.5+T,...o})
  const belt=(x,z,r,y,h=.3,out=.18,ink=TRIM)=>turned(x,z,[[r,y-out],[r+out,y],[r+out,y+h],[r,y+h+out*.6]],{ink})
  const gallery=(x,z,r,y,own)=>{loose(TRIM,PLAIN,()=>{turned(x,z,[[r-.75,y-1],[r-.35,y-.55],[r,y-.3],[r,y],[.2,y+.02]],{ink:TRIM});for(let i=0;i<8;i++){const f=eight(x,z,r-.72,i);for(const u of [.15,f.long/2,f.long-.15])block(f,u-.13,u+.13,y-1,y-.28,.66,-.05,.05)}});for(let i=0;i<8;i++){const f=eight(x,z,r-.1,i);balustrade(f,0,f.long,y,{h:1.15,every:9,step:.34,out:-.1,...own})}}
  /* An open lantern of eight posts under arches. */
  const lantern=(x,z,r,y0,y1,{ink=COPPER,w=.2}={})=>loose(ink,PLAIN,()=>{const c=arc(x,z,r,22.5+T,382.5+T,8);for(const [a,b] of c)k.beam([a,y0,b],[a,y1,b],w);for(let i=0;i<8;i++){const f=eight(x,z,r,i),h=f.long/2-w*.5;arch(f,f.long/2,y1-h-.12,y1-h-.12,h,.14,.03,6);k.beam(n.at(f,0,y0+(y1-y0)*.28),n.at(f,f.long,y0+(y1-y0)*.28),.07)}})

  /* ---- The four wings ---- */
  k.using({ink:SAND,kind:ASHLAR},()=>{
    const south=[...cross(S,6.8,[19.8,28.6,37.4,46,55.3,62.5,69.6],{w:2,h:3.8}),...rows(S,[[.6,[[54.8,{w:1.4,h:2.7}],[62.2,{w:2.1,h:3.2}],[69.3,{w:2.1,h:3.1}]],{n:1,kind:'pointed',over:false,ink:TRIM,bars:[3,2,TRIM],deep:.45}]])]
    const west=[...cross(W,6.9,[14.3,21.4,[26.9,1.5,3.6,2],[29.7,1.5,3.6,2],35.9,44.3,54.2,[61.8,1.7,3.6,2]],{w:2,h:3.6}),...cross(W,2.7,[[21.4,1.3],36,[44.3,1.3],[54.2,1.3]],{w:1.8,h:1.5,m:1}),...cross(W,10.3,[8.4],{w:1.5,h:.95,m:1}),...rows(W,[[6.8,[12,28.3,33],{n:1,w:.3,h:1.1,kind:'rect',over:false,sill:false,back:'dark'}],[1.4,[11.6,17.6,48.5],{n:1,w:.3,h:1.1,kind:'rect',over:false,sill:false,back:'dark'}]])]
    const north=[...cross(N,8.2,[[9.3,1.5,3.2,2],[14.7,2.5],[21.1,1.5,3.2,2],28.5,35.3,42.5,56.6,[61,1.5,3.2,2],64.8,71.5],{w:2.1,h:3.2}),...cross(N,4.9,[10.2,15.6,[21.9,1.5,2.2,2],29.2,[50.3,1.4,2.2,2],57,65,71.9,76],{w:1.9,h:2.2,m:2}),...cross(N,1.2,[50.7,[62.4,1.3],[65.4,1.3],[68.1,1.3],[72.3,1.3]],{w:1.4,h:1.7,n:2,m:2}),...rows(N,[[5.2,[48.4],{n:1,w:.45,h:1.2,kind:'rect',over:false,sill:false}],[.05,[40.1],{n:1,w:3.5,h:4,kind:'round',over:false,sill:false,deep:3.2}]]),...cross(N,5.45,[35.9,44.3],{w:1.7,h:1.9,m:2,hat:true})]
    const east=[...cross(E,6.2,[26,38.2,49.9,61.8,[74.4,2.3]],{w:2,h:4.2}),...cross(E,.5,[38.2,49.9,61.8,74.4],{w:1.9,h:3,back:'dark'}),...rows(E,[[8.6,[69.6],{n:1,w:.7,h:1.7,kind:'rect',over:false,sill:false}],[1.4,[30,55.2],{n:1,w:.3,h:1,kind:'rect',over:false,sill:false,back:'dark'}]])]
    // The end of the south wing towards the Sound, in storeys with pilasters and figures.
    east.push(...cross(E,8.8,[5.5,12.4],{w:2,h:2.4}),...cross(E,4.9,[5.5,12.4],{w:2,h:2.6}),...cross(E,4.9,[[15.9,1.2,2.6,2]]),...cross(E,8.8,[[15.9,1.2,2.4,2]],{}),...rows(E,[[.4,[[4.6,{w:1.5,h:3}],[9.2,{w:2.1,h:3.6}],[13.6,{w:1.5,h:3}]],{n:1,kind:'pointed',over:false,ink:TRIM,bars:[3,2,TRIM],deep:.45}],[9,[9],{n:1,w:.9,h:1.9,kind:'round',back:'stone',deep:.35,over:true}],[5.1,[9],{n:1,w:.9,h:2,kind:'round',back:'stone',deep:.35,over:true}]]))
    // Court fronts: three storeys.
    const up=9.15,mid=5.25,low=1.15,cw=[6.5,13,19.4,24.8,27.6,30.7,36.8,39.4,41.8],cwW={24.8:1.3,6.5:1.3,41.8:1.3},wide=(list,o)=>list.map(u=>o[u]?[u,o[u],undefined,2]:u)
    const cnx=[-1.8,.6,3,5.7,8.4,10.6,13,17,21,24.6,28.6,31.6,40.6,43.6,46.4].map(x=>(x+7.7)*1.004),cnW=u=>[-1.8,.6,10.6,31.6,40.6].some(x=>Math.abs((x+7.7)*1.004-u)<.01)?[u,1.25,undefined,2]:u
    const cex=Array.from({length:14},(_,i)=>2.2+i*3.62),csx=[1.5,4.2,6.9,9.6,12.4,15.1,18.1],csn=[20.9,23.6],csw=[35.2,38.9,[41.6,1.3,undefined,2],44.7,[48,1.4,undefined,2],[51,1.3,undefined,2]]
    const yard=[...cross(cW,up,wide(cw,cwW),{w:1.95,h:2.95}),...cross(cW,mid,wide(cw,cwW),{w:1.95,h:2.35,m:2,hat:true}),...cross(cW,low,[6.6,19.4,[24.8,1.3,undefined,2],30.7,36.8,39.4,[41.8,1.3,undefined,2]],{w:1.9,h:2,m:2,hat:true}),...rows(cW,[[.05,[10.6],{n:1,w:1.1,h:2.4,kind:'round',back:'door',over:false,sill:false}],[.05,[27.6],{n:1,w:1.2,h:2.1,kind:'rect',back:'dark',over:false,sill:false}],[1.3,[12.4,32.1],{n:1,w:.6,h:1.4,kind:'rect',over:false,sill:false}]]),
      ...cross(cN,up,cnx.map(cnW),{w:1.95,h:2.95}),...cross(cN,mid,cnx.map(cnW),{w:1.95,h:2.35,m:2,hat:true}),...cross(cN,low,cnx.filter(u=>u<17.5||u>29).map(cnW),{w:1.9,h:2,m:2,hat:true}),...rows(cN,[[.05,[23.3],{n:1,w:3.6,h:4.3,kind:'round',over:false,sill:false,deep:3.2}]]),
      ...cross(cE,up,cex,{w:1.95,h:3}),...cross(cE,mid+.35,cex,{w:1.95,h:2.35,m:2,hat:true}),...rows(cE,cex.flatMap((u,i)=>[4,7,11].includes(i)?[]:[[1.35,[u-.75,u+.75],{n:1,w:.72,h:1.75,kind:'round',over:false,sill:false,bars:[2,3,'#4a4640']}],[.12,[u-.75,u+.75],{n:1,w:.6,h:.5,kind:'rect',over:false,sill:false,back:'dark'}]])),...rows(cE,[[.05,[cex[4],cex[7],cex[11]],{n:1,w:1.4,h:2.7,kind:'round',back:'door',over:false,sill:false}]]),
      ...cross(cS,up,[...csx,...csn.map(u=>[u,1.4,undefined,2]),...csw],{w:1.95,h:2.95}),...rows(cS,[[2.5,[[3.6,{h:3.7}],[9.4,{h:4.2}],[15.7,{h:4.1}]],{n:1,w:1.75,kind:'pointed',over:false,ink:TRIM,bars:[3,3,TRIM],deep:.45}],[2.8,[18.3],{n:1,w:.7,h:1.9,kind:'rect',over:false,sill:false}],[.05,[12.8],{n:1,w:1.6,h:2.7,kind:'round',back:'dark',over:false,sill:false}],[.05,[42.4],{n:1,w:1.2,h:2.3,kind:'round',back:'door',over:false,sill:false}]]),...cross(cS,mid,[...csn.map(u=>[u,1.35,undefined,2]),...csw],{w:1.9,h:2.35,m:2,hat:true}),...cross(cS,low,[...csn.map(u=>[u,1.35,undefined,2]),35.2,38.9,44.7,[48,1.4,undefined,2],[51,1.3,undefined,2]],{w:1.9,h:2,m:2,hat:true})]
    story(['Four wings','Vier Flügel'],['Between 1574 and 1585 Frederik II turned the old castle of Krogen into a palace round a court. First it was brick with bands of sandstone; from 1580 all of it was faced with sandstone from Scania.','Zwischen 1574 und 1585 machte Friedrich II. aus der alten Burg Krogen ein Schloss um einen Hof. Erst war es aus Backstein mit Bändern aus Sandstein, ab 1580 wurde es ganz mit Sandstein aus Schonen verkleidet.'],()=>{
      k.solid([SW,SE,NE,NW],-3,EAVES,{openings:[...south,...west,...north,...east],holes:[[cSW,cSE,cNE,cNW]],yard,under:false})
      frieze(S,16.2,77.2);frieze(W,5.2,65);frieze(N,3.4,76.6);frieze(E,18.9,78)
      loose(TRIM,PLAIN,()=>{ledge(S,16,77.4,6.1,.22,.12);ledge(W,5,65,6.2,.22,.12);ledge(N,3,76.5,7.75,.22,.12);ledge(E,18.8,78,5.75,.22,.12);for(const [f,a,b] of [[cW,2.4,44.8],[cN,4.5,56],[cS,2.4-2.3,56],[cE,0,51.3]]){ledge(f,a,b,EAVES-.42,.42,.22);ledge(f,a,b,8.85,.2,.12);if(f!==cS)ledge(f,a,b,f===cE?5.2:4.75,.2,.12)}ledge(cS,19.6,23.8,4.75,.2,.12);ledge(cS,33,54,4.75,.2,.12)})
      pipes(S,[24.3,41.8,58.9,74.1]);pipes(E,[24,44.6,55.9,71.4]);pipes(N,[13.2,24.5,46.1,70.2]);pipes(W,[18.6,34.3,52.2]);pipes(cW,[11.4,28.9,40.2],0,12.9);pipes(cE,[12,31],5.4,12.9);pipes(cS,[5.5,19.7,36.9,49.3],0,12.9);pipes(cN,[15.6,28.1,37],0,12.9)
      loose('#3d3b38',IRON,()=>{for(const u of [8.8,12.4,19.6,26.8,30.4,41.2]){block(cE,u-.04,u+.04,8,8.8,.14,.05);for(const s of [-1,1])arch(cE,u+s*.18,8.55,8.55,.12,.05,.14,6,0,360)}})
    })
    story(['East wing','Ostflügel'],['The east wing closed the court last, by 1585. Pillars and blocks cut like diamonds line its ground floor.','Der Ostflügel schloss den Hof zuletzt, bis 1585. Pfeiler und Diamantquader gliedern sein Erdgeschoss.'],()=>{
      loose(TRIM,PLAIN,()=>{
        for(let i=0;i<=14;i++){const u=Math.min(51,Math.max(.4,.39+i*3.62));block(cE,u-.42,u+.42,0,.5,.42);block(cE,u-.33,u+.33,.5,3.7,.3);block(cE,u-.46,u+.46,3.7,4,.46)}
        block(cE,0,cE.long,4,4.5,.4);ledge(cE,0,cE.long,5,.28,.55);for(let i=0;i<14;i++){const u=2.2+i*3.62;for(const v of [-.9,.9])arch(cE,u+v,4.75,4.75,.13,.08,.12,6,0,360);block(cE,u-.14,u+.14,3.55,4.05,.4,-.05,.1)}
      })
      loose('#bba98b',PLAIN,()=>{for(let i=0;i<14;i++)for(let j=0;j<5;j++){const u0=2.2+i*3.62,y=.72+j*.6;for(const [a,b] of [[-1.42,-1.2],[-.3,.3],[1.2,1.42]]){if([4,7,11].includes(i)&&a===-.3)continue;const c=[[a,y],[b,y],[b,y+.5],[a,y+.5]].map(([u,v])=>n.at(cE,u0+u,v,.01)),t=n.at(cE,u0+(a+b)/2,y+.25,.17);for(let q=0;q<4;q++)k.polygon([c[q],c[(q+1)%4],t])}}})
      const g=cE.part(cex[4]-1.5,cex[4]+1.5,1.5);k.using({ink:'#d8d0bd'},()=>k.solid([g.at(0),g.at(3),g.at(3,-1.5),g.at(0,-1.5)],-.1,3.3,{openings:rows(g,[[.05,[1.5],{n:1,w:1.9,h:2.6,kind:'round',back:'door',over:false,sill:false}]])}));peaked(g,1.5,3.3,3.4,.9,.2);loose('#d8d0bd',PLAIN,()=>k.roof(frame(...g.at(1.5,-.75),cE.turn+90),1.6,3.1,3.3,.95,{over:.1}))
    })

    /* ---- Roofs ---- */
    const sS=10.2/9.35,sW=1,sN=6.6/5.8,sE=4/3.75,mid_=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
    const roof=(a0,a1,b0,b1,top,ink)=>m.saddle(a0,a1,b0,b1,mid_(a0,a1),mid_(b0,b1),EAVES,top,{ink,over:.05})
    const strip=(f,u0,u1,slope,top,ink)=>loose(ink,PLAIN,()=>{const o=(top-EAVES)/slope;k.quad(n.at(f,u0,EAVES+.08,.03),n.at(f,u1,EAVES+.08,.03),n.at(f,u1,top+.08,-o),n.at(f,u0,top+.08,-o));const c=Math.round((u1-u0)/1.15);for(let i=0;i<=c;i++){const u=u0+(u1-u0)*i/c;k.beam(n.at(f,u,EAVES+.1,0),n.at(f,u,top+.12,-o),.06,.08)}})
    roof(S.at(15.5),S.at(15.5,-18.7),S.at(79.7),S.at(79.7,-18.7),23.6,BROWN);roof(W.at(11.6),W.at(11.6,-16.4),W.at(70),W.at(70,-16.4),21.6,BROWN);roof(N.at(.3),N.at(.3,-11.6),N.at(79.9),N.at(79.9,-11.6),20,BROWN);roof(E.at(14),E.at(14,-7.5),E.at(74),E.at(74,-7.5),17.4,BROWN)
    strip(S,15.6,27,sS,23.6,'#93ab9c');strip(cS,-.2,52.5,sS,23.6,'#87a596');strip(W,46.6,51.4,sW,21.6,COPPER);strip(N,6,32,sN,20,GREY);strip(N,62.4,66.6,sN,20,'#8fb3a5');strip(E,19.6,33,sE,17.4,'#92bfae');strip(E,58,66,sE,17.4,'#92bfae')
    // The brown side of the court roof by the cannon tower starts where the green ends.
    strip(cS,52.5,56,sS,23.6,BROWN)
    hoods(S,sS,[[18.5,1],[23.5,1],[34.4,1],[39.5,1],[51.5,1],[59.2,1],[73,1],[21.9,5],[37.1,5],[55.1,5],[70.1,5],[20,8],[24.8,8],[35,8],[40,8],[51.4,8],[58.8,8],[67.4,8],[72,8]])
    hoods(cS,sS,[[1.6,1],[5.4,1],[16.8,1],[20.4,1],[36.6,1],[43,1],[53,1],[3.4,3.8],[7.6,3.8],[18.8,3.8],[22,4.6],[5,6.4],[8.4,6.4],[17.6,6.8],[35.6,5],[51.5,5]],'#7f9a8d')
    hoods(W,sW,[[13.3,.9],[18.1,.9],[22.8,.9],[29.4,.9],[34.2,.9],[38.7,.9],[49.3,.9],[56.6,.9],[63.4,.9],[15.9,3.9],[20.6,3.9],[31.9,3.9],[36.6,3.9],[52.8,3.9],[59.5,3.9],[14,6],[18.7,6],[34.5,6],[38.7,6],[49.3,6],[56.3,6],[63.2,6]])
    hoods(cW,sW,[[5,1],[10,1],[15.5,1],[25.6,1],[29.6,1],[40.4,1],[42.8,1],[7.5,3.8],[12.5,3.8],[27,3.8],[32.4,3.8],[41.5,3.8],[4.6,6],[10,6],[26,6],[30,6],[34,6]])
    hoods(N,sN,[[8,1],[13.4,1],[21.5,1],[31.4,1],[38.6,1],[44.2,1],[54,1],[59,1],[69,1],[73.5,1],[12.6,3.9],[20.8,3.9],[26,3.9],[41,3.9],[56,3.9],[70.6,3.9],[30.6,5],[38,5],[43,5],[53,5],[68,5],[72.4,5]])
    hoods(cN,sN,[[13.4,1],[16,1],[22.6,1],[27.6,1],[35.6,1],[38,1],[46,1],[14.6,3.8],[21,3.8],[24.4,3.8],[29.4,3.8],[37,3.8]]);hoods(E,sE,[[21.6,.8],[25.5,.8],[37.4,.8],[41.3,.8],[44.6,.8],[54.5,.8],[58.4,.8],[64.8,.8]],'#6f9384');hoods(cE,sE,[[3,.7],[8,.7],[13.8,.7],[27,.7],[31.4,.7],[42.4,.7],[46.4,.7]])
    { const c=(f,u,o)=>f.at(u,o);stack(...c(W,20,-8.3),19,23.4);stack(...c(W,41.2,-7.6),19,23.4);stack(...c(W,12,-8.6),19,23.4);stack(...c(N,22.6,-7.4),18,22);stack(...c(N,50,-7.4),18,22);stack(...c(N,58.6,-7.4),18,22);stack(...c(N,10,-2.4),14,21,{ink:'#c4bca9',l:1.2});stack(...c(E,31,-5.4),15.5,19.4,{l:1,w:.8});stack(...c(cW,31,-7.2),19,23) }

    /* ---- Dormers and gables ---- */
    const three=(w,a,b)=>[w*.22,w*.5,w*.78].map(u=>[u,a,b])
    story(['Great Hall','Großer Saal'],['The dance hall on the upper floor is 62 metres long. Tapestries with all the kings of Denmark hung here; 15 of the 43 survive. In the 18th century it was cut into two storeys and used as a granary.','Der Tanzsaal im Obergeschoss ist 62 Meter lang. Hier hingen Wandteppiche mit allen Königen Dänemarks, von 43 sind 15 erhalten. Im 18. Jahrhundert teilte man ihn in zwei Geschosse und lagerte Korn darin.'],()=>{
      for(const [u,cover] of [[29.3,BROWN],[46.7,'#8fb3a5'],[64.3,'#8fb3a5']])dormer(S,u,{w:5.4,top:20.3,high:4.7,slope:sS,cover,list:[[14.4,three(5.4,.85,1.55),{}],[18.1,three(5.4,.8,.8),{}]]})
      for(const [u,cover] of [[10,'#87a596'],[45.5,'#87a596']])dormer(cS,u,{w:4.5,top:19.6,high:4,slope:sS,cover,ink:'#dcd4c2',list:[[14.2,[[.75,.7,1.4],[3.75,.7,1.4]],{}],[17.7,[[.75,.7,.7],[3.75,.7,.7]],{}]],shut:[[2.25,14,1.35,1.8],[2.25,17.3,1.15,1.35]]})
    })
    for(const u of [26.1,44])dormer(W,u,{w:4.6,top:18.3,high:4.8,slope:sW,list:[[14,three(4.6,.75,1.4),{}]],shut:three(4.6,0,0).map(([v])=>[v,16.7,.75,.8])})
    for(const u of [20.2,37.3])dormer(cW,u,{w:4,top:19,high:4,slope:sW,ink:'#dcd4c2',list:[[14.2,[[.65,.65,1.3],[3.35,.65,1.3]],{}],[17.3,[[.65,.65,.65],[3.35,.65,.65]],{}]],shut:[[2,14,1.2,1.7],[2,17,1,1.3]]})
    for(const [u,shut] of [[17.6,0],[34.2,1],[47.8,1],[64.4,0]])dormer(N,u,{w:4,top:17,high:4.2,slope:sN,cover:u>60?'#8fb3a5':BROWN,ink:shut?SAND:'#d6cdb9',list:[[13.9,three(4,.7,.9),{}],...shut?[]:[[15.7,three(4,.65,.75),{}]]],shut:shut?three(4,0,0).map(([v])=>[v,15.6,.75,.9]):[]})
    for(const u of [17.2,32.2,50.4])dormer(cN,u,{w:3.8,top:18.2,high:3.9,slope:sN,list:[[15.9,three(3.8,.6,.8),{}]],shut:[[1.9,13.9,1.1,1.5]]})
    for(const u of [31,48.4,69.6])dormer(E,u,{w:3.9,top:15.6,high:3.8,slope:sE,cover:'#8b8a86',list:[[14.1,three(3.9,.75,1),{}]]})
    for(const u of [21.8,38.4])dormer(cE,u,{w:3.6,top:15.9,high:3.2,slope:sE,list:[[14.4,three(3.6,.65,.95),{}]]})
    // Gables at the ends of the wings.
    story(['Gable towards the Sound','Giebel zum Sund'],['Herman Gertsen carved this gable in 1577 and 1578 after plans of Anthonis van Obbergen. It was to show every ship in the Sound what the Danish king could build. The three pointed windows light the chapel.','Herman Gertsen schuf diesen Giebel 1577 und 1578 nach Plänen von Anthonis van Obbergen. Er sollte jedem Schiff im Sund zeigen, was der dänische König bauen konnte. Die drei Spitzbogenfenster erhellen die Kapelle.'],()=>{
      const c=9.4,half=[[9.3,13.2],[9.35,15.7],[8.2,16],[7.6,16.6],[6.9,17.8],[5.3,18.7],[5.2,19.3],[4.6,19.5],[4.3,20.4],[3.4,21.3],[2,21.7],[1.75,22],[1.7,23.9],[1.95,24.1],[1.8,24.7]]
      k.using({ink:'#c6bba8'},()=>k.plate(E.frame(c,-.3),[...half.map(([u,y])=>[u,y]),[0,25.5],...half.map(([u,y])=>[-u,y]).reverse()],[],.75))
      const g=E.part(0,18.8,.08);m.dress(g,[[13.6,[12.4,5.5],{n:1,w:2,h:1.7,kind:'rect',over:false,sill:false,frame:[TRIM,.16],bars:[3,2,TRIM]}],[16.6,[12.4,6.3],{n:1,w:1.7,h:1.7,kind:'rect',over:false,sill:false,bars:[3,2,TRIM]}]]);loose(TRIM,PLAIN,()=>{for(const [u,y,w] of [[12.4,13.6,2],[5.5,13.6,2],[12.4,16.6,1.7],[6.3,16.6,1.7]]){for(const i of [-1,1])block(g,u+i*w/6-.07,u+i*w/6+.07,y,y+1.7,.1);block(g,u-w/2,u+w/2,y+.8,y+.94,.1)}});for(const y of [13.7,16.6,19.7,22.2])niche(g,c,y,y>22?.7:.85,1.7)
      loose(TRIM,PLAIN,()=>{for(const [y,a,b] of [[4.2,.2,18.7],[8.1,.2,18.7],[12.3,.2,18.7],[15.6,.1,18.7],[18.9,4,14.8],[21.6,7.2,11.6],[24,7.4,11.4]])ledge(g,a,b,y,.26,.24);for(const u of [3.2,7.5,10.9,14.3,17.8])for(const [y,v] of [[4.5,8.1],[8.4,12.3],[12.6,15.6]])m.pilaster(g,u,y,v,{w:.42,step:9});for(const u of [5,7.7,11,13.7])m.pilaster(g,u,15.9,18.9,{w:.36,step:9});for(const u of [12.4,5.5])for(const y of [7.6,11.35])peaked(g,u,y,2.6,.4,.16);for(const s of [-1,1]){arch(g,c+s*4.8,18.6-.9,18.6-.9,.35,.12,.12,9,0,360);arch(g,c+s*2.6,20.5,20.5,.35,.12,.12,9,0,360);const [x,z]=E.at(c+s*8.9,-.3);k.cone(x,z,.24,.04,15.9,17.6,6)}const [x,z]=E.at(c,-.3);k.cone(x,z,.12,.3,25.3,25.8,8);k.cone(x,z,.3,.05,25.8,26.3,8)})
      for(const y of [5.1,9])m.figure(E.at(9,-.12)[0],y+.05,E.at(9,-.12)[1],1.5,{ink:TRIM,turn:95})
    })
    const end=(f,u)=>{const half=[[6.4,13.2],[6.5,15.2],[5.6,15.6],[4.9,16.4],[3.9,17.2],[3.6,18.2],[2.6,18.8],[1.5,19.6],[1.15,20.2],[1.1,21],[1.35,21.2]];k.using({ink:SAND},()=>k.plate(f.frame(u,-.3),[...half,[0,21.9],...half.map(([a,y])=>[-a,y]).reverse()],[],.7));loose(TRIM,PLAIN,()=>{ledge(f,u-3.7,u+3.7,17.8,.2,.2);ledge(f,u-1.2,u+1.2,20.6,.16,.2);for(const s of [-1,1])arch(f,u+s*3,18.1+.4,18.5,.28,.1,.14,8,0,360)});opened(f,u,18.4,.8,1.3,true)}
    end(W,5.9);end(E,75.6);
    {const a=W.at(11.5,.1),b=W.at(11.5,-16.5),q=face(a,b);k.using({ink:DARKER},()=>k.plate(q.frame(q.long/2),[[-8.3,13.2],[8.3,13.2],[0,22]],[],.6))}

    /* ---- Portals ---- */
    story(['Main portal','Hauptportal'],['The sculptor Gert van Groningen carved it for Skanderborg Castle in 1573. In 1576 it was put up here instead.','Der Bildhauer Gert van Groningen schuf es 1573 für Schloss Skanderborg. 1576 wurde es stattdessen hier errichtet.'],()=>{
      portal(N,40.1,{w:3.5,h:4,reach:4.9,top:4.5});portal(cN,23.3,{w:3.6,h:4.3,reach:4.2,top:4.75,plain:true})
      const f=N;niche(f,40.1,5.6,1.1,2.2);m.figure(...(([x,z])=>[x,5.65,z])(f.at(40.1,.1)),1.8,{ink:TRIM,turn:5});loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,40.1+s*1-.14,40.1+s*1+.14,5.3,8,.3);ledge(f,38.9,41.3,8,.3,.4)});{const [x,z]=f.at(40.1,.2);k.using({ink:COPPER,loose:true},()=>{k.cone(x,z,1.3,.7,8.3,9,8);k.cone(x,z,.7,.12,9,9.9,8);k.cone(x,z,.1,.02,9.9,10.9,6)})}
    })
    story(['Chapel','Kapelle'],['It came through the fire of 1629, so its carved and painted furniture of the 1580s is still there. The army used it as a fencing hall for a time.','Sie überstand den Brand von 1629, und so ist ihre geschnitzte und bemalte Ausstattung der 1580er Jahre erhalten. Zeitweise diente sie dem Militär als Fechtsaal.'],()=>{
      const f=cS,u=12.8;loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(const v of [1.15,2.35]){const [x,z]=f.at(u+s*v,.4);k.column(x,z,.16,.3,3.6,{n:8});block(f,u+s*v-.3,u+s*v+.3,0,.3,.7)}block(f,u-2.8,u+2.8,3.6,4.1,.65);ledge(f,u-2.8,u+2.8,4.1,.2,.75);arch(f,u,.1,1.95,.85,.22,.14);block(f,u-1.2,u+1.2,4.3,4.7,.4);for(const s of [-1,1]){block(f,u+s*.95-.18,u+s*.95+.18,4.7,7.2,.35);k.beam(n.at(f,u+s*2.6,4.5,.2),n.at(f,u+s*1.2,6,.2),.35)}ledge(f,u-1.3,u+1.3,7.2,.25,.4);block(f,u-.6,u+.6,7.4,8.4,.25);arch(f,u,8.1,8.1,.42,.12,.32,10,0,360)});niche(f,u,4.75,1.2,2.2);for(const [v,y,h] of [[0,4.8,1.7],[-1.75,.35,1.9],[1.75,.35,1.9]]){const [x,z]=f.at(u+v,.18);m.figure(x,y,z,h,{ink:'#d8cdb8',turn:5})}
    })
  })
  function niche(f,u,y,w,h){loose(DARKER,PLAIN,()=>{n.sheet(f,[[u-w/2,y],[u+w/2,y],...Array.from({length:9},(_,i)=>[u+Math.cos(i/8*Math.PI)*w/2,y+h-w/2+Math.sin(i/8*Math.PI)*w/2])],.03)});loose(TRIM,PLAIN,()=>{arch(f,u,y,y+h-w/2,w/2,.13,.1,8);ledge(f,u-w/2,u+w/2,y-.16,.16,.14)})}
  function portal(f,u,{w,h,reach,top,plain}){
    loose(TRIM,PLAIN,()=>{arch(f,u,0,h-w/2,w/2,.42,.16,14);block(f,u-.3,u+.3,h,top+.05,.5);for(const s of [-1,1])for(const v of [w/2+.75,reach-.35]){const [x,z]=f.at(u+s*v,.62);block(f,u+s*v-.45,u+s*v+.45,0,.9,1.05);k.column(x,z,.27,.9,top,{n:10})}block(f,u-reach,u+reach,top,top+.55,1);ledge(f,u-reach,u+reach,top+.55,.22,1.12)})
    if(!plain)for(const s of [-1,1]){const v=u+s*(w/2+reach+.4)/2;niche(f,v,1.2,.9,2.2);const [x,z]=f.at(v,.12);m.figure(x,1.25,z,1.7,{ink:'#d8cdb8',turn:5})}
  }

  towers(k,m,n,{S,E,N,W,cS,cW,cN,cSW,cNW,story,oct,eight,turned,belt,gallery,lantern,rows,ledge,block,arch,loose,cross,peaked,opened})
  k.using({loose:true},()=>works(k,ground,m,n,p,story))
}

function towers(k,m,n,{S,E,W,story,oct,eight,turned,belt,gallery,lantern,rows,ledge,block,arch,loose,peaked}){
  const win=(w=.75,h=1.5,o)=>({w,h,kind:'rect',...o})
  k.using({ink:SAND,kind:ASHLAR},()=>{
    /* ---- Trumpeter's tower ---- */
    story(['Trumpeter’s Tower','Trompeterturm'],['The stair tower of the court has the highest spire of the castle today, in copper, with two open lanterns and a rider for a vane.','Der Treppenturm des Hofes trägt heute die höchste Spitze des Schlosses, aus Kupfer, mit zwei offenen Laternen und einem Reiter als Wetterfahne.'],()=>{
      const x=14.6,z=17.9,r=4.15,small=win(.75,1.35),look=[[0,[[7,small],[13.4,small],[18.6,small]]],[1,[[1.9,small],[5.6,small],[10.4,small],[14.2,small],[18.4,small]]],[7,[[1.9,small],[6.4,small],[9.7,small],[12.5,small],[15.6,small]]],[2,[[5.6,small],[14.2,small],[18.4,small]]],[6,[[6.4,small],[14.4,small],[18.6,small]]],[3,[[19,small]]],[4,[[19,small]]],[5,[[19,small]]]]
      look[0][1].push([.05,{w:1.3,h:2.5,kind:'round',back:'door'}]);oct(x,z,r,-.5,22.6,look);for(const y of [4.6,8.6,17])belt(x,z,r,y);gallery(x,z,r+.95,23.3)
      for(const [i,list] of look)for(const [y,o] of list){const f=eight(x,z,r,i);if(y>1)peaked(f,f.long/2,y+o.h+.08,1.15,.28,.14);else{loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,f.long/2+s*.95-.18,f.long/2+s*.95+.18,0,2.9,.28);ledge(f,f.long/2-1.2,f.long/2+1.2,2.9,.35,.35)});peaked(f,f.long/2,3.4,1.9,.5,.25)}}
      for(const i of [1,7]){const f=eight(x,z,r,i),disc=(q,o)=>k.polygon(Array.from({length:20},(_,j)=>n.at(f,f.long/2+Math.cos(j/20*6.2832)*q,20.9+Math.sin(j/20*6.2832)*q,o)));loose('#54796d',PLAIN,()=>disc(1.05,.12));loose('#33524a',PLAIN,()=>disc(.9,.15));loose(GOLD,PLAIN,()=>{for(let j=0;j<12;j++){const t=j/12*6.2832;k.beam(n.at(f,f.long/2+Math.cos(t)*.7,20.9+Math.sin(t)*.7,.18),n.at(f,f.long/2+Math.cos(t)*.84,20.9+Math.sin(t)*.84,.18),.07)}k.beam(n.at(f,f.long/2,20.9,.19),n.at(f,f.long/2+.35,21.4,.19),.07);k.beam(n.at(f,f.long/2,20.9,.19),n.at(f,f.long/2-.6,20.7,.19),.06)})}
      loose('#3d3b38',IRON,()=>{for(let i=0;i<8;i++){const f=eight(x,z,r,i);for(const y of [15.2,20])for(const u of [.35,f.long-.35])block(f,u-.025,u+.025,y,y+1,.1,.04)}})
      const up=3.2;oct(x,z,up,23.2,28.1,Array.from({length:8},(_,i)=>[i,[[24.2,{w:.9,h:2,kind:'round',back:'door'}]]]));for(let i=0;i<8;i++){const f=eight(x,z,up,i);peaked(f,f.long/2,26.5,1.5,.4,.2)}
      turned(x,z,[[up,27.6],[up+.5,28.1],[up+.5,28.35],[up+.3,28.5]],{ink:TRIM})
      turned(x,z,[[3.65,28.35],[3.55,28.55],[2.7,29.3],[2.35,29.7],[2.5,30.3],[2.95,31.2],[2.98,32],[2.7,33],[2.15,33.8],[1.85,34.2],[1.95,34.5],[2.5,35],[2.55,35.7],[2.1,36.5],[1.75,36.9],[1.9,37.1],[1.9,37.35],[1.55,37.5]],{seams:8});loose('#5f8578',PLAIN,()=>{for(let i=0;i<8;i++){const a=(i*45+27.55)/57.2958;k.beam([x+Math.sin(a)*2.55,34.2,z-Math.cos(a)*2.55],[x+Math.sin(a)*2.95,35.6,z-Math.cos(a)*2.95],.14);k.beam([x+Math.sin(a)*2.95,35.6,z-Math.cos(a)*2.95],[x+Math.sin(a)*2.2,36.8,z-Math.cos(a)*2.2],.14);k.cone(x+Math.sin(a)*1.95,z-Math.cos(a)*1.95,.13,.02,37.3,38.7,5)}})
      lantern(x,z,1.6,37.4,40.9,{w:.26});turned(x,z,[[1.55,40.7],[2,41],[2,41.2],[1.5,41.6],[1.45,42],[1.8,42.6],[1.8,43.2],[1.4,43.9],[1.1,44.3],[1.25,44.5],[1,44.7]],{seams:8});lantern(x,z,1,44.6,46.7,{w:.17});turned(x,z,[[1,46.6],[1.3,46.8],[1.3,46.95],[.85,47.2],[1.02,47.8],[.95,48.4],[.55,49.2],[.42,49.8],[.45,50],[.2,51.4],[.08,53]],{seams:8});for(const [q,y] of [[1.6,38.4],[1,45.2]])turned(x,z,[[q*.55,y-1.2],[q*.55,y]],{ink:'#50665c'})
      loose('#4b3f36',IRON,()=>{k.cone(x,z,.06,.04,52.8,55.6,6);k.cone(x,z,.08,.32,53.4,53.75,9);k.cone(x,z,.32,.05,53.75,54.1,9);k.beam([x-.7,55.3,z],[x+.6,55.4,z],.12,.42);k.beam([x+.5,55.5,z],[x+.95,56,z],.12,.2);for(const [a,b] of [[-.6,-.9],[-.35,-.3],[.35,.2],[.5,.85]])k.beam([x+a,55.2,z],[x+b,54.6,z],.07);k.beam([x-.05,55.5,z],[x+.05,56.4,z],.14,.24);k.beam([x+.05,56,z],[x+.7,56.7,z],.05)})
    })
    /* ---- Queen's stair and King's tower in the north-west ---- */
    story(['King’s Tower','Königsturm'],['Small rooms full of light for the king’s private use, stacked one above the other. A secret stair in the wall led from here to a tunnel and the stables. At first the tower hung on the corner without reaching the ground.','Kleine, lichtvolle Zimmer für den König, eines über dem anderen. Eine geheime Treppe in der Mauer führte von hier zu einem Gang und den Ställen. Anfangs hing der Turm an der Ecke, ohne den Boden zu erreichen.'],()=>{
      const x=-22.3,z=-44.2,r=3.75,pair=(y,f)=>[y,{w:.6,h:1.75,kind:'round',at:[f/2-.62,f/2+.62],bars:[2,3,'#4a4640']}],l=2*r*Math.sin(Math.PI/8)
      oct(x,z,r+.3,-3,4.6);turned(x,z,[[r+.3,4.6],[r,5.4]],{ink:SAND});oct(x,z,r,5.3,23,[0,1,2,5,6,7].map(i=>[i,[7.6,12,16.4,20.7].map(y=>pair(y,l))]));for(const y of [6.6,11,15.4,19.8]){belt(x,z,r,y,.22,.14);for(const i of [0,1,5,6,7]){const f=eight(x,z,r,i);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])arch(f,f.long/2+s*.62,y+1,y+2.45,.32,.12,.06,6);block(f,f.long/2-1.1,f.long/2+1.1,y+.72,y+.9,.12)})}}
      gallery(x,z,r+.8,23.9);const u=3.15;oct(x,z,u,23.8,28.1,Array.from({length:8},(_,i)=>[i,[[24.4,{w:.75,h:1.7,kind:'round',back:'door'}]]]));loose(RED,WOOD,()=>{for(let i=0;i<8;i++){const f=eight(x,z,u,i);n.sheet(f,[[f.long/2-.36,24.42],[f.long/2+.36,24.42],[f.long/2+.36,25.7],[f.long/2,26.05],[f.long/2-.36,25.7]],-.2)}});for(let i=0;i<8;i++){const f=eight(x,z,u,i);peaked(f,f.long/2,26.4,1.5,.42,.2)}
      turned(x,z,[[u,27.5],[u+.5,28.1],[u+.5,28.4],[u+.3,28.5]],{ink:TRIM});turned(x,z,[[3.85,28.35],[3.75,28.55],[3.05,29.5],[2.85,30.4],[2.7,31.3],[2.3,32],[1.8,32.4],[1.95,32.6],[1.95,32.8],[1.3,33]],{seams:16})
      for(let i=0;i<8;i++){const a=(i*45+T8)/57.2958,s=Math.sin(a),c=-Math.cos(a);if(!(i%2))m.dormer(x+s*2.95,z+c*2.95,i*45+T8,29.7,{w:.9,h:.9,deep:1.1,ink:'#6d9384',kind:PLAIN});loose(GOLD,IRON,()=>{k.cone(x+s*1.85,z+c*1.85,.14,.4,32.8,33.15,9);k.cone(x+s*1.85,z+c*1.85,.4,.14,33.15,33.55,9)})}
      lantern(x,z,1.35,32.9,36.2,{w:.24});turned(x,z,[[.75,32.9],[.75,36.2]],{ink:'#50665c'});turned(x,z,[[1.35,36],[1.6,36.2],[1.6,36.4],[1.25,36.7],[1.35,37.1],[1.1,37.5],[.75,37.7]],{seams:8});lantern(x,z,.7,37.6,39,{w:.13});turned(x,z,[[.7,38.9],[.9,39],[.9,39.1],[.35,39.5],[.42,39.9],[.2,40.6],[.06,42.4]]);loose(GOLD,IRON,()=>{k.cone(x,z,.05,.24,42.3,42.55,8);k.cone(x,z,.24,.05,42.55,42.8,8);k.cone(x,z,.04,.03,42.8,44.7,5);const q=[[x,43.6,z],[x-.75,43.55,z+.1],[x-.75,44.3,z+.1],[x,44.4,z]];k.quad(...q);k.quad(...[...q].reverse())})
      // The stair turret behind it.
      const [a,b]=W.at(7.6,-2.4);k.solid(drum(a,b,1.6,[],20),12.8,24.6);n.turned(a,b,[[1.6,23.6],[2.05,24.4],[2.05,24.7],[.1,24.72]],{n:20,ink:TRIM});loose(TRIM,PLAIN,()=>{for(let i=0;i<14;i++){const t=i/14*6.2832;k.cone(a+Math.sin(t)*1.85,b-Math.cos(t)*1.85,.09,.07,24.7,25.6,5)}k.band(drum(a,b,2,[],20),0,1e3,-.3,.05,25.6,25.8)})
    })
    /* ---- Lighthouse ---- */
    story(['Queen’s Tower','Königinnenturm'],['The counterpart of the King’s Tower, with small rooms for the queen. Since about 1770 it has also been a lighthouse for the narrowest part of the Sound.','Das Gegenstück zum Königsturm, mit kleinen Zimmern für die Königin. Seit etwa 1770 ist er auch Leuchtturm für die engste Stelle des Sundes.'],()=>{
      const x=55.6,z=-37.4,r=3.05,w=[0,1,2,3,7];oct(x,z,r+.25,-3,4.6,w.map(i=>[i,[[2.2,win(.8,1.2)]]]));turned(x,z,[[r+.25,4.6],[r,5.3]],{ink:SAND});oct(x,z,r,5.2,21.6,w.map(i=>[i,[[7.2,win(.95,2.6)],[13.6,win(.85,1.6)],[16.5,win(.85,1.6)],[19.4,win(.85,1.5)]]]));for(const y of [6.2,12.6,15.7,18.7])belt(x,z,r,y,.24,.16)
      for(const i of w){const f=eight(x,z,r,i);for(const [y,h] of [[7.2,2.6],[13.6,1.6],[16.5,1.6]])peaked(f,f.long/2,y+h+.08,1.35,.3,.14);loose(TRIM,PLAIN,()=>{for(const [y,h] of [[7.2,2.6],[13.6,1.6],[16.5,1.6],[19.4,1.5]])block(f,f.long/2-.45,f.long/2+.45,y+h*.55,y+h*.55+.12,-.1,-.28)})}
      gallery(x,z,r+.95,22.4);const u=2.15;oct(x,z,u,22.3,26,Array.from({length:8},(_,i)=>[i,[[22.9,{w:.75,h:1.7,kind:'round',back:'dark'}]]]));for(let i=0;i<8;i++){const f=eight(x,z,u,i);peaked(f,f.long/2,24.8,1.2,.3,.18)}turned(x,z,[[u,25.4],[u+.55,26],[u+.55,26.25],[.1,26.27]],{ink:TRIM})
      loose('#e9e7e0',PLAIN,()=>{k.cone(x,z,1.55,1.55,26.2,27.4,20)});loose('#d9d9d4',IRON,()=>{for(let i=0;i<16;i++){const t=i/16*6.2832;k.cone(x+Math.sin(t)*2.45,z-Math.cos(t)*2.45,.03,.03,26.2,27.3,4)}for(const y of [26.8,27.3])for(let i=0;i<16;i++){const p=j=>[x+Math.sin(j/16*6.2832)*2.45,y,z-Math.cos(j/16*6.2832)*2.45];k.beam(p(i),p(i+1),.04)}})
      loose('#6f8288',GLASS,()=>k.cone(x,z,1.45,1.45,27.4,29.2,20));loose('#f2eee2',PLAIN,()=>{for(let i=0;i<10;i++){const a=i/10*6.2832,b=(i+(i%2?1:-1)*.9)/10*6.2832;k.beam([x+Math.sin(a)*1.5,27.4,z-Math.cos(a)*1.5],[x+Math.sin(b)*1.5,29.2,z-Math.cos(b)*1.5],.07)}k.cone(x,z,.5,.5,27.6,28.9,10)})
      n.turned(x,z,[[1.75,29.1],[1.75,29.35],[1.65,29.9],[1.3,30.7],[.75,31.2],[.6,31.4],[.6,32.3],[.75,32.4],[.7,32.8],[.35,33.4],[.08,33.9]],{n:20,seams:10});loose(GOLD,IRON,()=>{k.cone(x,z,.05,.03,33.8,35.7,5);k.cone(x,z,.05,.18,34.1,34.3,8);k.cone(x,z,.18,.04,34.3,34.5,8);for(let i=0;i<4;i++){const a=i/4*Math.PI;k.beam([x-Math.cos(a)*.32,35+Math.sin(a)*.32,z],[x+Math.cos(a)*.32,35-Math.sin(a)*.32,z],.05)}})
    })
    /* ---- Turrets of the south-east corner ---- */
    story(['Kakkelborg','Kakkelborg'],['The slender turret at the corner balances the lopsided gable beside it. It still hangs on the wall, as all the corner towers once did.','Das schlanke Türmchen an der Ecke gleicht den schiefen Giebel daneben aus. Es hängt noch an der Mauer wie einst alle Ecktürme.'],()=>{
      const x=49.1,z=42.2,r=1.85,o=win(.62,1.5);turned(x,z,[[.5,3],[1.3,4.2],[r,5]],{ink:SAND});oct(x,z,r,4.9,22,[2,3,4,5].map(i=>[i,[5.8,9.2,12.6,16,19.2].map(y=>[y,o])]));for(const y of [5,8.3,11.7,15.1,18.4])belt(x,z,r,y,.2,.13);gallery(x,z,r+.75,22.8,{step:.4})
      oct(x,z,1.45,22.7,26.6,[1,2,3,4,5,6].map(i=>[i,[[23.2,{w:.62,h:1.8,kind:'round',back:'door'}]]]));loose(RED,WOOD,()=>{for(let i=1;i<7;i++){const f=eight(x,z,1.45,i);n.sheet(f,[[f.long/2-.28,23.22],[f.long/2+.28,23.22],[f.long/2+.28,24.7],[f.long/2-.28,24.7]],-.22)}});belt(x,z,1.4,26.4,.3,.3);n.turned(x,z,[[1.35,26.8],[1.35,29.3],[1.65,29.5],[1.65,29.7],[1.5,30.2],[1.1,30.9],[.6,31.3],[.55,31.5],[.55,32.2],[.7,32.3],[.55,32.8],[.15,33.4]],{n:16,ink:TRIM});loose(RED,WOOD,()=>{for(const b of [95,140,185,230])n.sheet(side(x,z,1.34,b,.56),[[0,27.2],[.56,27.2],[.56,28.4],[.28,28.75],[0,28.4]],.02)});n.vane(x,z,33.3,1.8,false)
      const [a,b]=S.at(76,-1.1);n.turned(a,b,[[.3,11.5],[1.35,13]],{n:16,ink:SAND});k.solid(drum(a,b,1.35,[],18),12.9,22.4,{openings:rows(side(a,b,1.33,185,.6),[[17,[.3],{n:1,w:.35,h:1.1,kind:'rect',over:false,sill:false,back:'dark'}]])});n.turned(a,b,[[1.35,21.8],[1.75,22.5],[1.75,22.8],[.1,22.82]],{n:18,ink:TRIM});loose(TRIM,PLAIN,()=>{for(let i=0;i<12;i++){const t=i/12*6.2832;k.cone(a+Math.sin(t)*1.58,b-Math.cos(t)*1.58,.09,.07,22.8,23.7,5)}k.band(drum(a,b,1.75,[],18),0,1e3,-.32,.05,23.7,23.9)})
    })
    /* ---- Cannon tower ---- */
    story(['Cannon tower','Kanonenturm'],['Built for guns about 1560, 15.8 metres square. It was once the highest tower of the castle and carried a domed spire, which is lost.','Um 1560 für Geschütze gebaut, 15,8 Meter im Quadrat. Er war einst der höchste Turm des Schlosses und trug eine kuppelförmige Spitze, die verloren ist.'],()=>{
      const c=[S.at(-.18,.18),S.at(15.6,.18),S.at(15.6,-16.4),S.at(-.18,-16.4)],f=face(c[0],c[1]),g=face(c[3],c[0]),t=face(c[2],c[3]),e=face(c[1],c[2]),hole={n:1,w:.55,h:1,kind:'round',over:false,sill:true,back:'dark',deep:.7}
      k.solid(c,-3,22.6,{openings:[...rows(f,[[19.3,[5.2,9.5],hole],[13.1,[5.2,9.5],hole],[8.6,[9.5],{...hole,w:.75,h:1.3,kind:'rect'}]]),...rows(g,[[18.6,[5.9,11.2],{...hole,w:.7,h:1.2}],[12.8,[5.9,11.2],hole],[8.2,[11.2],{...hole,w:.6,h:1.2,kind:'rect'}]]),...rows(e,[[19,[12.8],hole]])],under:false})
      for(const q of [f,g,t,e])loose(TRIM,PLAIN,()=>{if(q===f||q===g)ledge(q,.1,q.long-.1,6.1,.22,.12);for(let i=0;i<=11;i++){const u=.2+(q.long-.4)*i/11;block(q,u-.16,u+.16,21.9,22.6,.6,-.05,.08)}ledge(q,0,q.long,22.55,.3,.72);for(const u of [.1,q.long/3,q.long*2/3,q.long-.1])block(q,u-.45,u+.45,22.8,25,.8,-.2);ledge(q,0,q.long,24.8,.25,.78)})
      k.band(c,0,k.lengthOf(c),-.35,.62,22.8,24.85);k.using({ink:'#b98878',kind:PAVING},()=>k.lid(c,23.5))
      loose('#6c5a54',PLAIN,()=>{for(const [q,u] of [[f,7.6],[g,8.6]]){const [x,z]=q.at(u,.14);k.cone(x,z,.09,.09,0,22,6)}for(const [x,z] of c){const a=Math.atan2(z-28,x+21);k.beam([x+Math.cos(a)*.6,22.7,z+Math.sin(a)*.6],[x+Math.cos(a)*1.7,22.7,z+Math.sin(a)*1.7],.4)}})
    })
    /* ---- Stair turrets of the court ---- */
    const turret=(x,z,r,top,dome,ink,list,o={})=>{oct(x,z,r,-.5,top,list);for(const y of [4.75,8.85])belt(x,z,r,y,.2,.12);belt(x,z,r,top-.35,.3,.3);turned(x,z,dome.map(([q,y])=>[q*r,top+y]),{ink,seams:8});n.knob(x,z,top+dome.at(-1)[1],o.spike||.9)}
    const o=win(.6,1.2),door=[.05,{w:1.1,h:2.3,kind:'round',back:'door'}],green=[[1.14,0],[1.13,.15],[1.08,.9],[.9,1.9],[.55,2.7],[.05,3.1]]
    turret(-6.4,-31.1,3.1,16.8,green,COPPER,[[2,[[14.2,o],[6,o]]],[3,[door,[4,o],[7.6,o],[11.2,o],[14.2,o]]],[4,[[6,o],[14.2,o]]]]);turret(36.4,-28.6,3.1,16.8,green,COPPER,[[3,[[6,o],[10,o],[14.2,o]]],[4,[door,[5.8,o],[9.8,o],[14.2,o]]],[5,[[7.6,o],[12,o],[14.2,o]]]])
    turret(-9.4,-15.3,2.25,14.2,[[1.12,0],[1.12,.12],[1.05,.8],[.85,1.6],[.5,2.2],[.05,2.5]],'#8a7068',[[1,[[7,o],[12,win(.6,.95)]]],[2,[door,[5.8,o],[8.9,o],[12,win(.6,.95)]]],[3,[[6,o],[9.6,o],[12,win(.6,.95)]]]])
    {const x=-11.2,z=17.9,r=2.25;oct(x,z,r,-.5,21.4,[[0,[[6,o],[10.4,o],[14.6,o],[18.6,o]]],[1,[[3,o],[7.6,o],[12,o],[16.4,o]]]]);for(const y of [4.75,8.85,15.6])belt(x,z,r,y,.2,.12);oct(x,z,r+.1,21.3,22.9,Array.from({length:8},(_,i)=>[i,[]]),{});loose('#e4ded0',PLAIN,()=>turned(x,z,[[r,20.9],[r+.4,21.4],[r+.15,21.6],[r+.15,22.7],[r+.42,22.9],[r+.42,23.05]],{ink:'#e4ded0'}));turned(x,z,[[r+.35,23],[r+.38,23.6],[r+.15,24.5],[1.55,25.3],[.7,25.9],[.1,26.1]],{ink:'#8a6a66',seams:8});n.knob(x,z,26.1,2.2)}
  })
}
const T8=5.05

function works(k,ground,m,n,{person,tree,boat,banner},story){
  const u=(ink,kind,draw)=>k.using({ink,kind},draw),flat=(ring,ink,y,kind=PAVING)=>k.using({ink,kind,loose:true},()=>k.lid(ring,y)),{roll}=k,{loose,block,arch,ledge}=m
  /* ---- Court ---- */
  flat([[-12.1,18.7],[44,23.6],[48.4,-27.6],[-7.7,-32.5]],'#a39d92',.03);const c=[14,-8];u('#b1a798',PAVING,()=>k.solid(arc(...c,6.2,0,360,8),-.1,.2));u('#b7a98f',ASHLAR,()=>{k.cone(...c,2.6,2.6,.2,.45,8);k.cone(...c,.9,1.55,.45,1.3,8)});loose('#c0b196',PLAIN,()=>k.band(arc(...c,1.6,0,360,8),0,1e3,-.3,.12,1.3,1.5));loose('#5d6d6c',GLASS,()=>k.lid(arc(...c,1.35,0,360,8),1.42))
  for(const [x,z,t] of [[9,-2,80],[10.2,-1.4,260],[20,-15,10],[2,6,130],[28,8,200],[29,8.8,30],[33,18,0],[14,10,350],[24,-20,90],[38,-6,280],[-3,-4,60],[17,-3,320]])person(x,z,t,{coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'][Math.floor(roll()*5)]})

  /* ---- Rampart, moat and gate ---- */
  story(['Ramparts and moat','Wälle und Graben'],['Frederik II ringed the castle with earth walls faced in brick and four bastions. In 1658 the Swedes still took it after a siege of three weeks. The crownwork in the west followed in 1690.','Friedrich II. umgab das Schloss mit Erdwällen, verkleidet mit Backstein, und vier Bastionen. 1658 nahmen es die Schweden dennoch nach dreiwöchiger Belagerung ein. Das Kronwerk im Westen folgte 1690.'],()=>{
    const L=k.lengthOf(scarp,false),wall=[...scarp].reverse();u('#a98a7e',BRICK,()=>k.band(wall,0,L,-2.6,0,-7.2,1.15,{closed:false,taper:0}));u('#a39c8e',RUBBLE,()=>k.band(wall,0,L,-2.6,.35,-11,-7.2,{closed:false}));loose('#b9ab98',PLAIN,()=>k.band(wall,0,L,-.5,.14,1.1,1.28,{closed:false}));k.using({ink:'#6d8445',kind:LEAVES},()=>k.band(wall,0,L,-5.4,-.35,.9,1.5,{closed:false}))
    k.water(grow(moat,1.3),MOAT)
    const b=[[41,-51.8],[79,-67],[86,-62],[82,-21],[63,-22]],bl=k.lengthOf(b,false);u('#a98a7e',BRICK,()=>k.band(b,0,bl,-3.2,0,-9.5,1,{closed:false}));k.using({ink:'#6d8445',kind:LEAVES},()=>k.band(b,0,bl,-3.4,-.2,.9,1.25,{closed:false}))
    const ol=k.lengthOf(outer,false);u('#a58578',BRICK,()=>k.band(outer,0,ol,-2.4,0,-11,-4,{closed:false}));k.using({ink:'#6d8445',kind:LEAVES},()=>k.band(outer,0,ol,-2.6,-.2,-4.1,-3.3,{closed:false}))
    // The round posts on the points of the bastions.
    for(const [x,z] of [[-67.8,-110.9],[84.4,-63.8]]){u('#a98a7e',BRICK,()=>k.cone(x,z,3,2.8,-11,1.2,8));loose('#a39c8e',PLAIN,()=>{k.cone(x,z,2.9,2.95,1.1,1.4,8);k.band(arc(x,z,2.8,0,360,8),0,1e3,-.4,0,1.3,1.9)})}
    // The gate in the north and its bridge.
    const f=face([16.4,-65.6],[6.2,-70.6].map((v,i)=>v+(i?-.35:-.4))),mid=f.long/2
    u('#c3baa8',ASHLAR,()=>{k.solid([f.at(0,.9),f.at(f.long,.9),f.at(f.long,-2),f.at(0,-2)],-9,1.4,{openings:m.rows(f.part(0,f.long,.9),[[-5.6,[mid],{n:1,w:3.2,h:4.1,kind:'round',over:false,sill:false,back:'dark',deep:.8}]])});loose('#d0c8b6',PLAIN,()=>{const g=f.part(0,f.long,.9);arch(g,mid,-5.6,-3.1,1.6,.4,.16,12);for(const s of [-1,1])for(const v of [2.6,4.6])block(g,mid+s*v-.4,mid+s*v+.4,-6,.2,.28);block(g,mid-5.2,mid+5.2,.2,1,.36);ledge(g,mid-5.3,mid+5.3,1,.3,.5);for(const s of [-1,1]){const [x,z]=f.at(mid+s*4.6,.6);k.cone(x,z,.3,.6,1.4,1.9,10);k.cone(x,z,.6,.15,1.9,2.5,10)}block(g,mid-1.6,mid+1.6,1.3,2.6,.2)})})
    const B=(v,w)=>f.at(mid+v,.8+w);loose('#7d6a55',WOOD,()=>k.solid([B(-2,0),B(2,0),B(2,12.5),B(-2,12.5)].reverse(),-5.95,-5.6));loose('#6b5946',WOOD,()=>{for(const s of [-2,2]){const at=(w,y)=>{const [x,z]=B(s,w);return [x,y,z]};k.beam(at(0,-4.6),at(12.5,-4.6),.12);for(let i=0;i<=6;i++){k.beam(at(i*2.08,-5.7),at(i*2.08,-4.55),.12);if(i%2)k.beam(at(i*2.08,-10),at(i*2.08,-5.9),.3)}}})
  })
  /* ---- Flag battery ---- */
  story(['Flag battery','Flaggenbatterie'],['The guns were cast at Frederiksværk in the 1760s and have stood here since about 1900. They are still fired as a salute.','Die Geschütze wurden in den 1760er Jahren in Frederiksværk gegossen und stehen seit etwa 1900 hier. Noch heute feuern sie Salut.'],()=>{
    flat([[62,-24.5],[80,-23.5],[83.8,-59.5],[78,-64.4],[50,-53.5],[52,-46]],'#b0a797',.08)
    const gun=(x,z,t)=>{const a=t/57.2958,s=Math.sin(a),q=-Math.cos(a),p=(l,w,y)=>[x+s*l-q*w,y+.1,z+q*l+s*w];loose('#a5342c',WOOD,()=>{for(const w of [-.42,.42]){k.beam(p(.6,w*.7,.95),p(-2.2,w*.3,.25),.16,.34);for(let i=0;i<10;i++){const b=i/10*6.2832,d=(i+1)/10*6.2832;k.beam(p(Math.cos(b)*.75,w*1.7,.75+Math.sin(b)*.75),p(Math.cos(d)*.75,w*1.7,.75+Math.sin(d)*.75),.1);if(i%2)k.beam(p(0,w*1.7,.75),p(Math.cos(b)*.75,w*1.7,.75+Math.sin(b)*.75),.06)}}k.beam(p(0,-.75,.75),p(0,.75,.75),.12)});loose('#4d6a5c',IRON,()=>{k.beam(p(-1,0,1.1),p(.4,0,1.2),.4);k.beam(p(.4,0,1.2),p(1.9,0,1.32),.28)})}
    for(let i=0;i<10;i++)gun(77.4+i*.31,-26-i*3.2,95);for(let i=0;i<7;i++)gun(74-i*4,-59.2+i*1.6,22)
    banner(84.2,-63.6,1.3,{h:15,wide:4.4,high:2.8,ink:'#b52a30',mark:'cross',turn:200})
    for(const [x,z,t] of [[74,-40,80],[72,-50,120],[75,-33,95],[66,-46,300]])person(x,z,t,{y:.1})
  })
  k.using({ink:'#6d8445',kind:LEAVES,loose:true},()=>{k.lid([[60,-27],[73,-26],[74,-40],[60.5,-40]],.14)})
  /* ---- Ways, yard and sheds ---- */
  flat([[-31,36.8],[50.5,44],[52,47],[-32,39.6]],'#b3a894',.04);flat([[50.5,-46],[58,-40],[58,-46],[42,-51],[4,-60],[-24,-54],[-25,-46.6]],'#aba191',.05)
  const road=(path,w,y=LOW+.05,ink='#a9a192')=>{for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]);flat([f.at(-w*.2,w/2),f.at(f.long+w*.2,w/2),f.at(f.long+w*.2,-w/2),f.at(-w*.2,-w/2)],ink,y+i*.004)}}
  road([[38,-73],[12,-85.5],[-62,-131],[-78,-133],[-91,-122],[-96,-104],[-112,-66],[-116,-30],[-113,5],[-108,40],[-100,78],[-88,92]],8);road([[38,-73],[60,-79],[88,-74],[95,-60],[92,-24],[96,-10],[118,18],[104,40],[92,52]],4,LOW+.05,'#a9a59b')
  const yard=[[66,-5],[78,-7],[92,-5],[108,18],[91,36],[75,44]];u('#a98a7e',BRICK,()=>k.band(yard,0,k.lengthOf(yard,false),-.5,0,-8,-3.4,{closed:false}));loose('#a39c8e',PLAIN,()=>k.band(yard,0,k.lengthOf(yard,false),-.6,.1,-3.4,-3.2,{closed:false}))
  const green=(a,b,deep,y,h)=>n.house(a,b,deep,y-.4,y+h,y+h+1.5,{ink:'#a8705c',roof:'#86aaa0',kind:BRICK});green([48,-45.6],[39,-46.6],4.5,0,2);green([2,-51.2],[-7,-52],4.5,0,2)
  const ravelin=[[34,-77],[27,-114],[-10,-94]];u('#a98a7e',BRICK,()=>k.band(ravelin,0,k.lengthOf(ravelin,false),-.6,0,-8.4,-4.6,{closed:false}));k.using({ink:'#6d8445',kind:LEAVES},()=>k.band(ravelin,0,k.lengthOf(ravelin,false),-5,-.5,-6.6,-5,{closed:false}))
  /* ---- Barracks ---- */
  const win=(L,y,s=3.1)=>[[y,Array.from({length:Math.floor((L-2)/s)},(_,i)=>1.8+i*s),{n:1,w:.95,h:1.2,kind:'rect',over:false,sill:false,rim:0,frame:['#efe9da',.1],bars:[2,2,'#efe9da']}]]
  const row=(a,b,deep,o)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);n.house(a,b,deep,LOW-1.4,LOW+(o.up||3),LOW+(o.up||3)+deep*.42,{ink:o.ink,roof:o.roof||'#bd6a4c',front:[...win(L,LOW+1.1),...o.up>4?win(L,LOW+3.7):[]],back:[...win(L,LOW+1.1),...o.up>4?win(L,LOW+3.7):[]],kind:PLAIN});const f=face(a,b);for(let i=1;i<4;i++){const [x,z]=f.at(L*i/4,-deep/2);k.using({ink:'#e8e2d4'},()=>k.box(frame(x,z,f.turn),.8,.8,LOW+(o.up||3)+deep*.3,LOW+(o.up||3)+deep*.42+1.1))}}
  const yellow='#e5cf8e',ochre='#d58a55';story(['Barracks','Kasernen'],['From 1785 the castle belonged to the army, and up to 600 soldiers were housed in it until 1924. The low red and yellow houses stand behind the outer rampart.','Ab 1785 gehörte das Schloss dem Militär, bis 1924 waren hier bis zu 600 Soldaten untergebracht. Die niedrigen roten und gelben Häuser stehen hinter dem äußeren Wall.'],()=>{
    row([-68,99],[23,140],10,{ink:yellow});row([-74,117],[-4,149],10,{ink:'#9c4a3c'});row([42,134],[62,104],8,{ink:yellow});row([-101,102],[-86,108],10,{ink:yellow,up:5});row([-124,84],[-106,99],9,{ink:yellow});row([-128,18],[-122,72],12,{ink:yellow,up:5.2,roof:'#7a7f84'});row([-127,-42],[-130,-6],9,{ink:ochre});row([-100,-98],[-119,-68],9,{ink:ochre});row([-88,-132],[-98,-107],9,{ink:ochre})
    row([-120,-62],[-126,-46],13,{ink:ochre,up:3.6,roof:'#93bcae'})
  })
  /* ---- Shore ---- */
  const east=coast.slice(5,17);n.shore(east,SEA-1,SEA+1,{ink:'#a5a097',out:-1,wide:3,every:3})
  const clear=(x,z)=>within(platform,x,z)||within(moat,x,z)||far(moat,x,z,true)<6||!within(land_,x,z)||far(coast,x,z)<14
  for(const [x,z,h] of [[-100,130,13],[-78,150,14],[-62,162,12],[-150,40,13],[-168,58,14],[-176,40,12],[-160,-92,11],[-168,-104,12],[-120,-150,12],[-136,-160,13],[-150,-150,12],[-140,-140,11],[80,150,8],[96,128,8],[70,170,9],[84,60,5],[112,70,6],[-110,-165,10],[34,128,9],[28,122,9]])if(!clear(x,z))tree(x,z,{h,kind:'round',ink:['#4c6234','#5a6f3a','#435a30'][Math.floor(roll()*3)]})
  for(let i=0;i<420;i++){const a=2.2+roll()*2.4,d=640+roll()*520,x=Math.cos(a)*d,z=Math.sin(a)*d;if(ground(x,z)>-6)tree(x,z,{h:8+roll()*6,kind:'crown'})}
  for(const [x,z,t] of [[-40,-121,120],[-30,-115,300],[10,-84,170],[13,-78,175],[-100,-94,20],[92,-30,0],[-113,10,190]])person(x,z,t,{coat:['#7d2f2a','#39506b','#6d6a3e'][Math.floor(roll()*3)]})
  for(const [x,z,t,l] of [[270,-150,40,9],[330,60,200,8],[230,170,150,10],[150,-280,70,8],[420,-60,310,11]])boat(x,z,SEA,t,{long:l,sail:'#f1ede2'})
}

export const castle={
  id:'kronborg',name:['Kronborg','Schloss Kronborg'],place:['Denmark','Dänemark'],spot:[12.6215,56.039],zero:9,dem:'kronborg',usual:2025,seed:21,reach:190,sea:{y:SEA,ink:'#4f7d86'},
  soil:{uGrass:'#647f3c',uDry:'#8a9152',uSoil:'#8a7d60',uRock:'#8b8468',uTree:'#435a2c'},sun:[212,40],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[[2025,['Today','Heute'],['The palace of Frederik II as rebuilt after the fire of 1629, within its bastions by the Sound.','Das Schloss Friedrichs II., nach dem Brand von 1629 wieder aufgebaut, in seinen Bastionen am Sund.']]],
  home:[[12,8,0],38,19,165],cover:[[12,9,-2],35,16,140],mini:{view:[[13,14,0],210,24,150],foot:0},
  sights:[
    [['South front','Südseite'],[12,11,40],188,14,88],[['Gable and Kakkelborg','Giebel und Kakkelborg'],[50,12,34],112,3,50],[['Lighthouse and battery','Leuchtturm und Batterie'],[60,8,-40],38,12,78],
    [['Court with the Trumpeter’s Tower','Hof mit dem Trompeterturm'],[13,19,14],2,-8,36],[['East wing from the court','Ostflügel vom Hof'],[44,8,-3],272,4,40],[['Main portal','Hauptportal'],[17,5,-44],8,5,26],
    [['West front','Westseite'],[-26,13,-4],275,4,95],[['Gate and moat','Tor und Graben'],[8,0,-64],18,12,52],[['From above','Von oben'],[5,0,0],20,48,250]
  ],
  cuts:[],
  story:[
    ['About 1400 the Danish kings walled in a square of 80 metres where the Sound is narrowest: the castle of Krogen. Eric of Pomerania added houses of brick in the 1420s and made every passing ship pay a toll. Frederik II turned Krogen into a palace from 1574 to 1585. In 1577 he named it Kronborg, and whoever used the old name had to pay a fine.','Um 1400 umgaben die dänischen Könige an der engsten Stelle des Sundes ein Quadrat von 80 Metern mit einer Mauer: die Burg Krogen. Erich von Pommern fügte in den 1420er Jahren Häuser aus Backstein hinzu und ließ jedes Schiff Zoll zahlen. Friedrich II. machte aus Krogen von 1574 bis 1585 ein Schloss. 1577 nannte er es Kronborg, und wer den alten Namen benutzte, musste Strafe zahlen.'],
    ['In 1629 the castle burnt out, all but the chapel and the cellars. Christian IV had the outside restored just as it had been and doubled the Sound toll to pay for it. Shakespeare had set Hamlet here in 1601. In the vaults below the bastions sleeps Holger the Dane, who will wake when Denmark is in danger. Since 2000 Kronborg has been a World Heritage Site.','1629 brannte das Schloss aus, bis auf die Kapelle und die Keller. Christian IV. ließ das Äußere genau wiederherstellen und verdoppelte dafür den Sundzoll. Shakespeare hatte hier 1601 seinen Hamlet spielen lassen. In den Gewölben unter den Bastionen schläft Holger Danske, der erwacht, wenn Dänemark in Gefahr ist. Seit 2000 ist Kronborg Welterbe.']
  ],
  themes:[],
  sources:[['lex.dk: Kronborg','https://lex.dk/Kronborg'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Walls, court and moat follow OpenStreetMap; heights were worked out from three air photographs and the windows drawn after photographs of every front. Expected error of the heights: about one metre. The north front is known only from the air, and parts of the court behind the Trumpeter’s Tower are filled in after the rest. Inside there are no rooms.','Mauern, Hof und Graben folgen OpenStreetMap; die Höhen sind aus drei Luftbildern errechnet, die Fenster nach Fotos aller Seiten gezeichnet. Erwarteter Fehler der Höhen: rund ein Meter. Die Nordseite ist nur aus der Luft bekannt, Teile des Hofes hinter dem Trompeterturm sind nach dem Übrigen ergänzt. Innen gibt es keine Räume.'],
  land,build
}
