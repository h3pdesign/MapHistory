import {ASHLAR,BRICK,frame,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'

// Frederiksborg. Outlines and most heights of roofs and towers from OpenStreetMap in metres around 12.3013 E, 55.935 N, storeys by the scale of
// a straight view of the garden front, windows from photographs of every side. Level 0 is the court, the lake lies 3.6 m lower.
const LAKE=-3.6,EAVES=19.9,RIDGE=30.7,TURN=31.16
// The axes of the palace: u metres along the garden front to the east and v metres from it to the south, 0 in the middle of the front.
const P=(u,v)=>[15.15+u*.8557-v*.5175,-22.8+u*.5175+v*.8557]
const mere=[[86,547],[137,496],[180,472],[201,442],[244,410],[258,361],[254,266],[368,142],[391,86],[350,4],[278,-54],[286,-84],[67,-221],[-23,-88],[-75,-130],[-98,-104],[-114,-115],[-164,-37],[-169,-4],[-161,18],[-174,45],[-167,53],[-251,132],[-270,126],[-276,169],[-256,194],[-162,198],[-141,226],[-140,249],[-97,258],[-29,298],[4,290],[19,398],[-5,421],[-1,517],[23,543],[62,555]]
const yard=[[-36.9,-58.4],[-67.9,20.9],[14.4,74.8],[20,77.1],[25.2,68.9],[29.7,69.4],[60.5,81.8],[39.9,102.1],[14.1,118.8],[6.8,137.1],[-7.3,156.9],[-28.2,111.7],[-50.5,98.4],[-52.9,103.3],[-64.8,95.6],[-62,91.7],[-110.8,59.9],[-122.2,69.3],[-158.7,54.4],[-151.6,48.8],[-142.9,19.7],[-134.3,18.6],[-135.6,-18.4],[-102.6,-49.5],[-69,-95.6],[-61.7,-95.8],[-41.9,-78.1],[-48.9,-65.5]]
const south=[[-153.5,168.1],[-163.1,182.9],[-186,183.9],[-151.6,129.9],[-125.5,89.6],[-119,79.1],[-108.3,85.2],[-85.6,103],[-77.1,110.2],[-55.8,130.1],[-45.5,138.8],[-91.5,193.5],[-119.7,226],[-125,205.5],[-115.9,190.8],[-139.1,176.4],[-150.2,168.5]]
const green=[[-2.7,-82],[15,-95.4],[29.7,-69.2],[33.8,-61],[72.3,-61.4],[67.1,-33.6],[58.6,-16.7],[-15.1,-62.7]]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const water=lakes([mere],{water:LAKE,deep:2.6,bank:5})
export function land(x,z,natural){
  for(const [ring,top] of [[yard,-.1],[south,-.1],[green,LAKE+1.7]])if(within(ring,x,z))return LAKE-1.4+(top-LAKE+1.4)*soft(far(ring,x,z),.3,ring===green?5:2.6)
  const d=Math.hypot(x+30,z-30),y=Math.max(natural,LAKE+.7);return water(x,z,LAKE+1.3+(y-LAKE-1.3)*soft(d,180,420))
}
const BRICKS='#a87462',STONE='#c3b292',GREYSTONE='#b0a287',COPPER='#86bda9',LEAD='#8d9294',BLACK='#4f4a4c',TILE='#c06f4c',DARKBRONZE='#45564f',GOLD='#d6ac3e',GRANITE='#a29b90'
// The four storeys: sill and height of their windows.
const LEVELS=[[1.8,2.6],[6.7,2.55],[12.35,2.6],[17,1.85]],BELTS=[1.45,6.1,11.8,16.6],LINES=[-1.2,.4,2.9,4.55,5.35,7.8,9.4,10.6,13.5,15.1,15.9,17.8,18.95]

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:'#38423f'}),{rows,ledge,block,arch,loose,balustrade,figure,quoins,saddle}=m,n=nordic(k,m,{brick:BRICKS,pale:STONE,copper:COPPER,tile:TILE,gold:GOLD}),p=props(k,ground),r=renaissance(k,m,n,{stone:STONE,brick:BRICKS,roof:COPPER,turn:TURN})
  const {cross,bands,peaked,scrolled,dormer,hatches,stack,oct,eight,turned,belt,dressed,gallery,lantern,span,lit}=r
  const story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const wing=face(P(33.4,0),P(-34.1,0)),N=wing,W=face(P(-34.1,0),P(-34.1,62.7)),SW=face(P(-34.1,62.7),P(-20,62.7)),SE=face(P(20.6,62.7),P(33.4,62.7)),E=face(P(33.4,62.7),P(33.4,0))
  const cN=face(P(-20,12.7),P(20.6,12.7)),cW=face(P(-20,62.7),P(-20,12.7)),cE=face(P(20.6,12.7),P(20.6,62.7))
  const slope=(RIDGE-EAVES)/6.4,up={eaves:EAVES,slope}
  const storeys=(f,list,from=0)=>LEVELS.slice(from).flatMap(([y,h],i)=>cross(f,y,list(i+from),{h}))
  const pipes=(f,list,y0=-3)=>loose('#4d5a55',PLAIN,()=>{for(const u of list){const [x,z]=f.at(u,.14);k.cone(x,z,.08,.08,y0,EAVES-.4,6);k.cone(x,z,.1,.22,EAVES-.5,EAVES-.1,6)}})
  const deck=(ring,ink,y,kind=PAVING)=>k.using({ink,kind,loose:true},()=>k.lid(ring,y))

  /* ---- The three wings ---- */
  k.using({ink:BRICKS,kind:BRICK},()=>{
    const nA=[5.95,9.67,14.2,18.35,23.2,28.25,31.9,34.2,38.7,43.4,48.15,53.05,57.6,61.7],mid=u=>u>29.5&&u<36.8
    const north=storeys(N,i=>nA.filter(u=>!mid(u)&&!(i===1&&(u===14.2||u===53.05))).map(u=>i===0||u===5.95||u===38.7?[u,i?1.75:1.35,undefined,i?3:2]:u))
    const east=storeys(E,i=>[4.2,8.6,13,17.4,21.8,26.2,30.6,35,39.4,43.8,48.2,52.6].map(u=>i?u:[u,1.4,undefined,2]))
    const chapel=f=>u=>[...rows(f,[[6.2,[u],{n:1,w:1.75,h:4.8,kind:'pointed',over:true,sill:true,deep:.45,bars:[3,4,STONE]}]]),...cross(f,13.6,[u],{w:1.8,h:3.7,m:3})]
    const west=[8.5,13.3,18.1,22.9,27.7,32.5,37.3,42.1,46.9,51.7,56.5].flatMap(chapel(W)),low=[13.3,22.9,32.5,42.1,51.7].flatMap(u=>rows(W,[[1.9,[u],{n:1,w:1,h:1.5,kind:'round',over:true,sill:true}]]))
    const southW=[...[3.3,10.8].flatMap(chapel(SW)),...rows(SW,[[1.9,[3.3,10.8],{n:1,w:1.5,h:1.7,kind:'round',over:true}]])],southE=storeys(SE,()=>[2.9,10.1])
    const court=[
      ...storeys(cN,i=>i<2?[]:[2.2,11.6,15.6,20.4,25.5,30.4,38.8]),...cross(cN,5.6,[2.2,11.3,15.8,24.8,29.3,38.4],{h:2.9,w:1.9}),...rows(cN,[[5.05,[20.35],{n:1,w:2.4,h:3.6,kind:'round',back:'dark',over:true,sill:false}],[.05,[15.8,20.35],{n:1,w:1.7,h:2.9,kind:'round',back:'door',over:true,sill:false}]]),...cross(cN,1.1,[2.2,11.3,24.8,29.3,38.4],{w:1.4,h:1.7}),
      ...[3.6,8.8,14,19.4].flatMap(u=>[...cross(cW,13.6,[u],{w:1.8,h:3.7,m:3}),...u===14?[]:rows(cW,[[6.2,[u],{n:1,w:1.75,h:4.8,kind:'pointed',over:true,deep:.45,bars:[3,4,STONE]}]])]),...[37.2,41.6].flatMap(chapel(cW)),...rows(cW,[[.05,[36.8],{n:1,w:1.7,h:2.9,kind:'round',back:'door',over:true,sill:false}]]),
      ...storeys(cE,i=>[4.6,9,13.4,28.2,32.4,36.6,40.8,45].filter(u=>i||u<44).map(u=>u===4.6?[u,1.35,undefined,2]:u)),...rows(cE,[[.05,[16.6],{n:1,w:1.4,h:2.7,kind:'round',back:'door',over:true,sill:false}]])]
    story(['Three wings round a court','Drei Flügel um einen Hof'],['Christian IV pulled down the hunting lodge of his father and built this palace between 1602 and about 1620: the King’s Wing in the middle, the Chapel Wing in the west and the Princess Wing in the east. A fire in the night of 17 December 1859 left little but the walls and the chapel; the palace was rebuilt and opened as a museum of national history in 1878.','Christian IV. riss das Jagdschloss seines Vaters ab und baute zwischen 1602 und etwa 1620 dieses Schloss: in der Mitte den Königsflügel, im Westen den Kirchenflügel und im Osten den Prinzessinnenflügel. Ein Brand in der Nacht des 17. Dezember 1859 ließ kaum mehr als die Mauern und die Kirche übrig; das Schloss wurde wieder aufgebaut und 1878 als nationalhistorisches Museum eröffnet.'],()=>{
      const body=[P(-34.1,0),P(-34.1,62.7),P(-20,62.7),P(-20,12.7),P(20.6,12.7),P(20.6,62.7),P(33.4,62.7),P(33.4,0)]
      const slits=[...rows(N,[[-1.35,[...nA.filter(u=>u<29)],{n:1,w:.85,h:.55,kind:'rect',over:false,sill:false,back:'dark'}]]),...rows(E,[[-1.35,[4.2,13,21.8,30.6,39.4,48.2],{n:1,w:.85,h:.55,kind:'rect',over:false,sill:false,back:'dark'}]])]
      k.solid(body,LAKE-1.5,EAVES,{openings:[...north,...east,...west,...low,...southW,...southE,...court,...slits],under:false})
      for(const [f,o] of [[N,north],[E,east]])bands(f,0,f.long,LINES,o)
      bands(W,0,W.long,LINES,west);bands(SW,0,SW.long,LINES,southW);bands(SE,0,SE.long,LINES,southE);for(const f of [cN,cW,cE])bands(f,0,f.long,LINES.slice(1),court)
      loose(STONE,PLAIN,()=>{for(const f of [N,E,SE,cE])for(const y of BELTS)ledge(f,0,f.long,y,.2,.1);for(const f of [W,SW,cW])for(const y of [5.2,12.7])ledge(f,0,f.long,y,.24,.12);for(const y of BELTS.slice(2))ledge(cN,0,cN.long,y,.2,.1);for(const f of [N,E,SE,SW,W,cN,cE,cW])ledge(f,0,f.long,EAVES-.35,.35,.2)})
      for(const [f,u] of [[SW,0],[SW,SW.long],[SE,0],[SE,SE.long],[W,W.long],[E,0],[cW,0],[cE,cE.long]])quoins(f,u,LAKE+1.6,EAVES-.4,{ink:STONE,w:.75,h:.47,out:.05})
      k.using({ink:GRANITE,kind:ASHLAR},()=>k.band(body,0,1e3,-.1,.16,LAKE-1.5,LAKE+1.4))
      pipes(N,[12,24.6,51.4]);pipes(E,[15.2,28.4,41.6]);pipes(cE,[11.2,30.3],0);pipes(W,[16,30.2,44.5]);pipes(cW,[11.3],6)
    })
    /* ---- Roofs ---- */
    k.using({ink:COPPER,kind:PLAIN},()=>{saddle(P(-34.1,.5),P(-20,.5),P(-34.1,62.2),P(-20,62.2),P(-27.05,.5),P(-27.05,62.2),EAVES,RIDGE,{ink:COPPER,seams:0});
      saddle(P(20.6,.5),P(33.4,.5),P(20.6,62.2),P(33.4,62.2),P(27,.5),P(27,62.2),EAVES,RIDGE,{ink:COPPER,seams:1.05});saddle(P(-27,0),P(-27,12.7),P(27,0),P(27,12.7),P(-27,6.35),P(27,6.35),EAVES,RIDGE,{ink:COPPER,seams:1.05})})
    loose('#79ad9a',PLAIN,()=>{for(const [f,w] of [[W,7.05],[cW,7.05]])for(let i=1;i<59;i++){const u=i*1.05;if(f===cW&&u>50)continue;k.beam(n.at(f,u,EAVES+.02,.2),n.at(f,u,RIDGE-.05,-w+.05),.06,.08)}})
    /* ---- Gables ---- */
    const big=(f,u,a,o={})=>{
      scrolled(f,u,[[a,EAVES],[a,21.3],[a*.97,21.9],[a*.86,22.4],[a*.76,23.1],[a*.7,24.1],[a*.63,24.4],[a*.62,25.2],[a*.58,26.1],[a*.48,27],[a*.35,27.6],[a*.23,27.95],[a*.2,28.9],[a*.13,29.6]],{thick:.8,curls:[[a*.88,21.6,.5],[a*.6,24.75,.42],[a*.24,27.5,.36]],spikes:[[a*.94,21.9,1.5],[a*.66,24.35,1.6]],belts:[[22.75,a*.76],[25.35,a*.6],[27.75,a*.27]],cap:.55,tip:1.9})
      const g=f.part(u-a,u+a,.06);loose('#36404a',PLAIN,()=>{for(const v of o.pair||[-.27,.27])n.sheet(g,[[a+v*a-.72,20.75],[a+v*a+.72,20.75],[a+v*a+.72,22.3],[a+v*a-.72,22.3]],.02)});cross(g,20.75,(o.pair||[-.27,.27]).map(v=>[a+v*a,1.44,1.55,2,2]),{});for(const v of o.pair||[-.27,.27])lit(g,a+v*a,23.25,.85,1.35)
      bands(g,a*.12,a*1.88,[20.4,21.4],[]);bands(g,a*.36,a*1.64,[23.6,24.1,24.9]);bands(g,a*.5,a*1.5,[26.1,26.9]);bands(g,a*.8,a*1.2,[28.4])
      loose('#5b4a42',IRON,()=>{for(const [q,y] of [[-.22,26.6],[.22,26.6],[0,25.2]]){block(g,a+q*a-.04,a+q*a+.04,y-.4,y+.4,.08);block(g,a+q*a-.22,a+q*a+.22,y+.1,y+.17,.08)}})
    }
    story(['Scroll gables','Schweifgiebel'],['Curved gables with bands, scrolls and spikes of sandstone on red brick: the style came from the Netherlands, and so did the family of the builder Hans van Steenwinckel.','Geschwungene Giebel mit Bändern, Voluten und Spitzen aus Sandstein auf rotem Backstein: Der Stil kam aus den Niederlanden, wie die Familie des Baumeisters Hans van Steenwinckel.'],()=>{
      big(SW,SW.long/2,SW.long/2-.02);big(SE,SE.long/2,SE.long/2-.02);big(N,6.4,6.38,{pair:[.12,.5]});big(N,N.long-7.05,7.03,{pair:[-.5,-.12]})
      for(const u of [21.1,43.9])dormer(N,u,up);dormer(N,33.15,{...up,balcony:true});dormer(cN,20.4,up)
      for(const u of [16.9,34.75,52.4])dormer(W,u,{...up,slope:(RIDGE-EAVES)/7.05});dormer(cW,10.3,{...up,slope:(RIDGE-EAVES)/7.05});dormer(cW,45.8,{...up,w:4.4,slope:(RIDGE-EAVES)/7.05})
      for(const u of [13.45,42.9])dormer(E,u,up);for(const u of [7.1,36.5])dormer(cE,u,up)
    })
    hatches(N,up,[[15.6,.9],[18,3],[27,.9],[26.5,4.6],[15.8,6],[31.6,6.2],[39.8,4.6],[36,6.2],[48.6,.9],[47.2,3.2],[52.8,.9],[41.5,6.3],[51,4.8]]);hatches(cN,up,[[11,1],[14,3.4],[16.4,5.8],[24.6,1],[26,5.6],[27.6,3.3],[3,1],[4.4,4],[36.6,1],[35.6,4],[31.2,1.1]])
    const lat={eaves:EAVES,slope:(RIDGE-EAVES)/7.05};hatches(W,lat,[[10,1],[12,4],[22,1],[24.5,4],[27.5,1],[30,5.6],[40,1],[42,4],[46,1],[48,5.6],[58,1]]);hatches(cW,lat,[[3.4,1],[4.8,4],[6,1.2],[15.4,1],[17,4.4],[19.8,1.2],[38,1],[39.5,4.6]])
    hatches(E,up,[[6,1],[8,4],[18,1],[20.5,4],[24,1],[26.5,5.6],[30,1],[32.5,4],[36,1],[49,1],[50.5,4]]);hatches(cE,up,[[12,1],[14.5,4],[28,1],[30,4],[31.5,1],[41.5,1],[43.5,4.4],[46.5,1]])
    for(const [u,v,y] of [[24.8,6.35,33],[10.8,6.35,33],[2.8,6.35,32.9],[-2.4,6.35,32.9],[-26,6.35,32.6],[27,24,33],[27,38,33],[27,56,32.8],[-27,24,33],[-27,58,32.6]])stack(...P(u,v),RIDGE-1.6,y,{along:u>25||u<-25?90:0});stack(...P(27.6,3.4),24,37.2);stack(...P(-28.6,3.4),24,37.2)
    /* ---- Projection and closets of the garden front ---- */
    story(['Garden front','Gartenseite'],['The King’s Wing looks over the lake to the Baroque garden, which Johan Cornelius Krieger laid out on the other shore in the 1720s. Two closets of sandstone hang on its first floor.','Der Königsflügel blickt über den See auf den Barockgarten, den Johan Cornelius Krieger in den 1720er Jahren am anderen Ufer anlegte. Am ersten Stock hängen zwei Erker aus Sandstein.'],()=>{
      const f=N.part(29.5,36.8,5.1),a=f.long,o=LEVELS.flatMap(([y,h],i)=>cross(f,y,[a/2-1.15,a/2+1.15].map(u=>[u,1.4,h,2]),{})),l=face(P(33.4-29.5,0),P(33.4-29.5,-5.1)),q=face(P(33.4-36.8,-5.1),P(33.4-36.8,0)),s=[l,q].flatMap(g=>LEVELS.flatMap(([y,h])=>cross(g,y,[[2.5,1.1,h,2]],{})))
      k.solid([N.at(29.5,-.1),f.at(0),f.at(a),N.at(36.8,-.1)],LAKE-1.5,EAVES,{openings:[...o,...s],under:false});for(const g of [f,l,q]){bands(g,0,g.long,LINES,[...o,...s]);loose(STONE,PLAIN,()=>{for(const y of BELTS)ledge(g,0,g.long,y,.2,.1);ledge(g,0,g.long,EAVES-.3,.36,.25)});for(const u of [0,g.long])if(g===f)quoins(g,u,LAKE+1.6,EAVES-.4,{ink:STONE,h:.47})}
      for(const g of [f.part(0,a,-.2),l,q])balustrade(g,.1,g.long-.1,EAVES+.06,{h:1,every:2.4,step:.34})
      for(const u of [14.2,53.05]){
        const w=3.7,g=N.part(u-w/2,u+w/2,1.35),c=[N.at(u-w/2,-.1),g.at(.55),g.at(.55),g.at(w-.55),N.at(u+w/2,-.1)];c.splice(1,2,g.at(.55));const e=[face(N.at(u-w/2,.02),g.at(.55)),g.part(.55,w-.55),face(g.at(w-.55),N.at(u+w/2,.02))],oo=e.flatMap((h,i)=>cross(h,6.75,[[h.long/2,i===1?2:.85,2.7,i===1?3:1]],{hat:i===1}))
        k.using({ink:STONE,kind:ASHLAR},()=>k.solid(c,6,11.8,{openings:oo}));loose(STONE,PLAIN,()=>{for(const h of e){ledge(h,0,h.long,6.1,.25,.12);ledge(h,0,h.long,10,.2,.12);ledge(h,0,h.long,11.6,.25,.2);block(h,.1,h.long-.1,10.4,11.3,.06)}for(const s of [-1.2,0,1.2])for(let j=0;j<4;j++)block(N,u+s-.22,u+s+.22,4.9+j*.28,5.2+j*.28,.35+j*.3);for(let j=0;j<3;j++)block(N,u-1.7+j*.15-.1,u+1.7-j*.15+.1,5.75-j*.3,6.05-j*.3,1.15-j*.35)});for(const h of e)balustrade(h,0,h.long,11.85,{h:.85,every:9,step:.3,out:-.1})
      }
      // The low passage along the water.
      const t=N.part(36.9,63.2,3),z=rows(t,[[-.2,span(1.5,24.8,2.75),{n:1,w:.7,h:.55,kind:'rect',over:false,sill:false,frame:[STONE,.12]}]]);k.solid([N.at(36.9,-.1),t.at(0),t.at(t.long),N.at(63.2,-.1)],LAKE-1.5,.75,{openings:[...z,...rows(t,[[LAKE-.2,[15.2,18.4,21.6,24.8],{n:1,w:2.5,h:1.9,kind:'round',over:false,sill:false,back:'dark',deep:1.2}]])],under:false});loose(COPPER,PLAIN,()=>{const A=t.at(-.1,.2),B=t.at(t.long,.2),C=N.at(63.2,0),D=N.at(36.8,0);k.quad([A[0],.7,A[1]],[B[0],.7,B[1]],[C[0],1.75,C[1]],[D[0],1.75,D[1]])});loose(STONE,PLAIN,()=>ledge(t,0,t.long,.55,.16,.12))
    })
    /* ---- Bay windows of the south gables ---- */
    for(const [f,u,list,top] of [[SW,6.7,[[1.8,2.4],[6.5,2.5],[9.3,2.5],[13.7,3.6]],18.6],[SE,6.7,[[1.8,2.5],[6.6,2.7],[12.2,2.8],[17.2,2.1]],20.2]]){
      const w=4,o=1.7,c=[f.at(u-w/2,-.1),f.at(u-1.15,o),f.at(u+1.15,o),f.at(u+w/2,-.1)],e=[face(f.at(u-w/2,.02),c[1]),face(c[1],c[2]),face(c[2],f.at(u+w/2,.02))],oo=e.flatMap((h,i)=>list.flatMap(([y,b])=>cross(h,y,[[h.long/2,i===1?1.75:1.35,b,i===1?3:2]],{hat:false,edge:.1})))
      k.using({ink:STONE,kind:ASHLAR},()=>k.solid(c,LAKE-1.5,top,{openings:oo,under:false}));loose(GREYSTONE,PLAIN,()=>{for(const h of e){for(const [y,b] of list){ledge(h,0,h.long,y-.45,.2,.12);ledge(h,0,h.long,y+b+.25,.22,.16)}ledge(h,0,h.long,top-.3,.32,.25)}})
      const [x,z]=f.at(u,.35);k.using({ink:COPPER,loose:true},()=>{const R=[[1.18,0],[1.12,.35],[.85,1.05],[.42,1.5],[.12,1.75],[.1,2.3],[.05,4.6]];const at=([q,y])=>c.map(([a,b])=>[x+(a-x)*q,top+y,z+(b-z)*q]);for(let i=0;i<R.length-1;i++){const A=at(R[i]),B=at(R[i+1]);for(let j=0;j<3;j++)k.quad(A[j],A[j+1],B[j+1],B[j])}});n.knob(x,z,top+4.4,.7)
    }
  })
  towers(k,m,n,r,{P,story,N});gallerywing(k,m,n,r,p,{P,story,cN,deck});outer(k,ground,m,n,r,p,{P,story,deck})
}

function towers(k,m,n,r,{P,story,N}){
  const {rows,ledge,block,arch,loose}=m,{oct,eight,turned,belt,dressed,gallery,lantern,bands,cross,lit}=r,slim=(w=.85,h=2.5,o)=>({w,h,...o})
  const vane=(x,z,y,h=3.6)=>{n.vane(x,z,y,h)}
  k.using({ink:BRICKS,kind:BRICK},()=>{
    /* ---- Corner towers ---- */
    story(['Corner towers','Ecktürme'],['Two eight-sided towers stand in the water at the corners of the King’s Wing, each with a gallery, a bell-shaped copper roof and an open lantern.','An den Ecken des Königsflügels stehen zwei achteckige Türme im Wasser, jeder mit Umgang, glockenförmigem Kupferdach und offener Laterne.'],()=>{
      for(const [c,sides] of [[P(33.9,-1.1),[7,0,1,2,3]],[P(-35.2,-1.35),[1,0,7,6,5]]]){
        const [x,z]=c,R=5.42,LV=[[1.8,2.6],[6.7,2.5],[12.4,2.6],[17.1,1.55],[21.4,1.6],[25,1.45]],o=oct(x,z,R,LAKE-1.5,27.6,sides.map(i=>[i,[...LV.map(([y,h])=>[y,slim(.95,h)]),[-1.4,{w:.7,h:.6,back:'dark',frame:null}]]]))
        dressed(x,z,R,[...LINES,20.7,21.8,22.8,24.2,25.3,26.3],o,sides,{y0:LAKE+1.6,y1:26.4,corner:.62});for(const i of sides){const f=eight(x,z,R,i);loose(STONE,PLAIN,()=>{for(const [y,h] of LV)block(f,f.long/2-.47,f.long/2+.47,y+h*.52,y+h*.52+.1,-.05,-.28)})}
        turned(x,z,[[R+.14,LAKE-1.4],[R+.14,LAKE+1.3],[R,LAKE+1.5]],{ink:GRANITE});for(const y of [...BELTS,20.3,24.4])belt(x,z,R,y,.22,.12);gallery(x,z,R+.85,27.7);const w=oct(x,z,4.75,27.6,30.6,Array.from({length:8},(_,i)=>[i,[[28.75,{w:.8,h:1.25,kind:'round'}]]]));dressed(x,z,4.75,[28.4,29.4],w,[0,1,2,3,4,5,6,7],{corner:0});belt(x,z,4.75,30.2,.35,.35)
        turned(x,z,[[5.5,30.45],[5.35,30.75],[4.75,31.6],[4.5,32.6],[4.25,33.6],[3.6,34.5],[2.6,35.1],[2.3,35.25]],{seams:32});for(let i=0;i<8;i+=2){const a=(i*45+TURN)/57.2958,s=Math.sin(a),q=-Math.cos(a);m.dormer(x+s*4.35,z+q*4.35,i*45+TURN,32,{w:.8,h:.75,deep:1,ink:'#5e8f7e',kind:PLAIN})}
        turned(x,z,[[2.3,35.1],[2.3,37.9]],{ink:'#5f9080'});for(let i=0;i<8;i++){const f=eight(x,z,2.3,i);loose(COPPER,PLAIN,()=>arch(f,f.long/2,35.5,36.9,.5,.13,.1,8))}
        turned(x,z,[[2.2,37.7],[2.8,38],[2.75,38.2],[2,38.7],[1.75,38.8]],{seams:8});lantern(x,z,1.7,38.7,42.7,{w:.3,core:.28});turned(x,z,[[1.7,42.5],[2.45,42.8],[2.4,43],[1.4,43.7],[.75,44.6],[.7,44.8],[1.05,45.2],[1.2,45.8],[1,46.4],[.55,46.9],[.38,47.8],[.2,49.6],[.06,51.6]],{seams:8});vane(x,z,51.4,4)
      }
    })
    /* ---- Stair towers of the court ---- */
    story(['Stair towers','Treppentürme'],['Three eight-sided stair towers lead from the court to all floors.','Drei achteckige Treppentürme führen vom Hof in alle Stockwerke.'],()=>{
      for(const [c,look,h] of [[P(-13.2,13.8),[3,4,5,2,6],25.3],[P(13.5,13.7),[3,4,5,2,6],25.3],[P(21.7,34.4),[5,6,7,4,0],24.8]]){
        const [x,z]=c,R=2.72,F=look[1],o=oct(x,z,R,-.4,h,look.map((i,j)=>[i,[...j<3?[2.9,6.4,9.7,13.1,16.4,20].map((y,q)=>[y+((j+q)%2?.55:0),slim(.65,1.5)]):[[20,slim(.65,1.5)]],...i===F?[[.05,{w:1.25,h:2.4,kind:'round',back:'door'}]]:[],[23.1,slim(.6,1.25)]]]))
        dressed(x,z,R,[1.2,2.3,3.4,4.5,7,8.1,9.2,10.4,12.9,14,15.2,17.8,18.9,19.7,21.2,22.4],o,look,{y0:0,y1:h-.6,corner:.42});for(const y of [5.6,11.8,17,22.4])belt(x,z,R,y,.2,.1);belt(x,z,R,h-.35,.32,.4)
        turned(x,z,[[3.35,h],[3.25,h+.25],[2.7,h+1.1],[2.5,h+1.9],[2.1,h+2.7],[1.35,h+3.15],[1.25,h+3.25],[1.25,h+3.7],[1.5,h+3.8],[1.45,h+4],[1.05,h+4.2]],{seams:16});lantern(x,z,1,h+4.1,h+6.2,{w:.2,core:.2});turned(x,z,[[1,h+6.1],[1.4,h+6.25],[1.35,h+6.4],[.6,h+6.9],[.45,h+7.1],[.72,h+7.5],[.65,h+7.9],[.3,h+8.3],[.05,h+11.6]],{seams:8});n.knob(x,z,h+11.4,.8)
        for(const i of [look[0],look[2]]){const a=(i*45+TURN)/57.2958;m.dormer(x+Math.sin(a)*2.65,z-Math.cos(a)*2.65,i*45+TURN,h+1.2,{w:.6,h:.6,deep:.9,ink:'#5e8f7e',kind:PLAIN})}
        const g=eight(x,z,R,F);loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(g,g.long/2+s*.85-.15,g.long/2+s*.85+.15,0,2.75,.22);ledge(g,g.long/2-1.05,g.long/2+1.05,2.75,.3,.28)});r.peaked(g,g.long/2,3.1,1.9,.55,.24)
      }
    })
    /* ---- Bell tower of the chapel ---- */
    story(['Bell tower','Glockenturm'],['The tower of the chapel rises to about 63 metres. Four obelisks stand on gilded balls round the open belfry, and above them the copper spire climbs in five stages to a gilded horse.','Der Turm der Schlosskirche ragt etwa 63 Meter auf. Vier Obelisken stehen auf vergoldeten Kugeln um die offene Glockenstube, darüber steigt die Kupferspitze in fünf Stufen zu einem vergoldeten Pferd auf.'],()=>{
      const c=[P(-21,30.2),P(-21,37.6),P(-13.7,37.6),P(-13.7,30.2)],f=[face(c[0],c[1]),face(c[1],c[2]),face(c[2],c[3]),face(c[3],c[0])],a=3.68,o=f.flatMap((g,i)=>rows(g,[...i?[[30.6,[a],{n:2,w:1,h:2.9,kind:'round',gap:.28,over:'low'}],[23.6,[a],{n:2,w:.75,h:1.5,kind:'round',gap:.25,over:'low'}],...i<3?[[16.4,[a],{n:1,w:.8,h:1.8,kind:'rect',over:false,frame:[STONE,.14]}],[10.4,[a],{n:1,w:.8,h:1.8,kind:'rect',over:false,frame:[STONE,.14]}]]:[]]:[[30.6,[a],{n:2,w:1,h:2.9,kind:'round',gap:.28,over:'low'}]],...i===2?[[.05,[a],{n:1,w:1.8,h:3,kind:'round',back:'door',over:true,sill:false}],[5.2,[a],{n:1,w:1.5,h:3.6,kind:'pointed',over:true}]]:[]]))
      k.solid(c,-.5,36,{openings:o,under:false});for(const g of f){bands(g,0,g.long,[1.2,2.6,4,5.4,6.8,8.2,9.6,11.2,12.6,14,15.4,17.2,18.6,20,21.4,24.4,25.6,29.2,31.2,32.4,33.6,34.8],o);for(const u of [0,g.long])m.quoins(g,u,0,35.6,{ink:STONE,w:.72,h:.47,out:.05});n.arches(g,.1,g.long-.1,34.55,{every:.9,rise:.3,out:.2,thick:.14,ink:BRICKS})
        loose(STONE,PLAIN,()=>{for(const y of [12.8,19.4,22.9,30,35.4])ledge(g,0,g.long,y,y>35?.45:.24,y>35?.42:.14)})}
      // Clocks in stone frames.
      for(const g of f.slice(0,3)){const y=27,disc=(q,e)=>k.polygon(Array.from({length:24},(_,j)=>n.at(g,a+Math.cos(j/24*6.2832)*q,y+Math.sin(j/24*6.2832)*q,e)));loose(STONE,PLAIN,()=>{block(g,a-1.6,a+1.6,25.3,28.7,.12);ledge(g,a-1.7,a+1.7,25.1,.2,.2);ledge(g,a-1.7,a+1.7,28.7,.2,.22);for(const s of [-1,1])arch(g,a+s*1.75,26.2,26.2,.18,.16,.18,8,0,360);block(g,a-.5,a+.5,29.1,29.6,.14)});r.peaked(g,a,28.9,3.2,.75,.22);loose('#2f3a38',PLAIN,()=>disc(1.38,.15));loose(GOLD,PLAIN,()=>{arch(g,a,y,y,1.24,.12,.18,24,0,360);arch(g,a,y,y,.72,.06,.18,16,0,360);for(let j=0;j<12;j++){const t=j/12*6.2832;k.beam(n.at(g,a+Math.cos(t)*.86,y+Math.sin(t)*.86,.19),n.at(g,a+Math.cos(t)*1.14,y+Math.sin(t)*1.14,.19),.09)}k.beam(n.at(g,a,y,.21),n.at(g,a+.45,y+.5,.21),.1);k.beam(n.at(g,a,y,.21),n.at(g,a-.35,y+.95,.21),.08)})}
      const [x,z]=P(-17.35,33.9),DARKER='#5f9080',ball=(bx,bz,y,q)=>loose(GOLD,IRON,()=>{for(const [s,t,u,v] of [[.3,.85,-1,-.5],[.85,1,-.5,0],[1,.85,0,.5],[.85,.3,.5,1]])k.cone(bx,bz,q*s,q*t,y+q*u,y+q*v,10)})
      deckTop(k,c);for(const [e,g] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const [q,w]=P(-17.35+e*2.95,33.9+g*2.95);for(const [s,t] of [[-.42,-.42],[.42,-.42],[-.42,.42],[.42,.42]]){const [b,d]=P(-17.35+e*2.95+s,33.9+g*2.95+t);ball(b,d,36.35,.26)}n.turned(q,w,[[.95,36.6],[.95,36.85],[.72,36.95],[.6,37.6],[.05,42.6]],{n:4,turn:45+TURN,ink:COPPER})}
      lantern(x,z,3.15,36,40.4,{w:.62,rail:false,core:.9});loose('#6b5a33',IRON,()=>{k.cone(x,z,.95,.55,37.6,38.8,14)});for(let i=0;i<8;i++){const f=eight(x,z,3.25,i);loose(DARKER,PLAIN,()=>{ledge(f,0,f.long,38.9,.16,.08);block(f,.1,f.long-.1,36,36.8,.05)})}
      turned(x,z,[[3.2,40.1],[3.8,40.4],[3.8,40.65],[2.9,40.9],[2.8,42.2],[3.3,42.4],[3.3,42.65],[2.7,42.7]],{seams:8});for(let i=0;i<8;i++){const t=(i*45+TURN)/57.2958;ball(x+Math.sin(t)*3.05,z-Math.cos(t)*3.05,41.45,.62)}
      for(let i=0;i<8;i++){const f=eight(x,z,3.15,i);m.balustrade(f,0,f.long,42.65,{h:.85,every:9,step:.32,ink:COPPER,pier:.2})}
      turned(x,z,[[2.6,42.6],[2.5,46.1]],{ink:DARKER});for(let i=0;i<8;i++){const f=eight(x,z,2.58,i);loose(COPPER,PLAIN,()=>{for(const u of [.5,1.45])arch(f,u,43.3,45,.3,.13,.08,6);ledge(f,0,f.long,45.6,.16,.1)})}turned(x,z,[[2.5,45.9],[2.95,46.3],[2.95,46.55],[2.1,46.95]],{seams:8})
      lantern(x,z,2.05,46.8,49.6,{w:.42,core:.5});turned(x,z,[[2,49.4],[2.5,49.7],[2.5,49.95],[2.15,50.3],[2.05,51],[1.85,51.7],[1.35,52.2],[1.55,52.4],[1.5,52.65],[1.1,52.8]],{seams:16});for(const i of [0,2,4,6]){const t=(i*45+TURN)/57.2958;m.dormer(x+Math.sin(t)*2,z-Math.cos(t)*2,i*45+TURN,50.6,{w:.5,h:.55,deep:.7,ink:DARKER,kind:PLAIN})}
      lantern(x,z,1.05,52.7,55.7,{w:.24,core:.22});turned(x,z,[[1.05,55.5],[1.4,55.8],[1.4,56],[1.15,56.4],[.95,56.9],[.45,57.4],[.12,58],[.07,59.2]],{seams:8});loose('#4a4a44',IRON,()=>k.cone(x,z,.06,.03,59,63.6,6));ball(x,z,59.4,.34);ball(x,z,60.7,.2);loose(GOLD,IRON,()=>{for(let i=0;i<8;i++){const t=i/8*6.2832;k.beam([x,61.2,z],[x+Math.cos(t)*.42,61.2+Math.sin(t)*.42,z],.07)}const y=62.3;k.beam([x-.75,y,z],[x+.7,y+.05,z],.16,.4);k.beam([x+.6,y+.15,z],[x+1,y+.65,z],.14,.24);k.beam([x+.95,y+.65,z],[x+1.25,y+.45,z],.12,.18);for(const [a,b] of [[-.65,-.9],[-.45,-.35],[.45,.35],[.6,1]])k.beam([x+a,y-.1,z],[x+b,y-.65,z],.08);k.beam([x-.75,y+.1,z],[x-1.05,y-.3,z],.08)})
    })
    /* ---- Pavilions at the south corners ---- */
    k.using({ink:BRICKS},()=>{for(const [c,sides] of [[P(-34.7,63.4),[2,3,4,5,6,7]],[P(35.2,64.5),[1,2,3,4,5,6]]]){const [x,z]=c,R=3.75,o=oct(x,z,R,LAKE-1.5,4.3,sides.map(i=>[i,[[1.5,{w:.95,h:1.75}]]]));dressed(x,z,R,[-.6,.6,1.8,3],o,sides,{y0:LAKE+1.5,y1:4,corner:.5});belt(x,z,R,1,.2,.1);belt(x,z,R,4,.35,.35);turned(x,z,[[4.4,4.3],[4.3,4.6],[3.8,5.5],[3.35,6.3],[2.5,7],[1.3,7.6],[.55,8],[.35,8.3],[.5,8.7],[.35,9.1],[.12,9.4],[.04,11.4]],{ink:LEAD,seams:32})}})
  })

}
const deckTop=(k,c)=>k.using({ink:'#7c8f86',kind:PLAIN},()=>k.lid(c,36.02))

function gallerywing(k,m,n,r,{banner},{P,story,cN,deck}){
  const {ledge,block,arch,loose,balustrade,figure,vase}=m,PALE='#d3c8b2',PINK='#b89a8c',GREY='#a59c8f'
  const fig=(f,u,y,o,h,own={})=>{const [x,z]=f.at(u,o);figure(x,y,z,h,{ink:'#c9c0ae',turn:f.turn+90,n:7,arm:k.roll()<.35,...own})}
  const niche=(f,u,y,w,h,o=.02)=>{loose(GREY,PLAIN,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],...Array.from({length:8},(_,i)=>[u+Math.cos(i/7*Math.PI)*w/2,y+h-w/2+Math.sin(i/7*Math.PI)*w/2])],o));loose(PALE,PLAIN,()=>{arch(f,u,y,y+h-w/2,w/2,.12,o+.08,7);block(f,u-w/2-.15,u+w/2+.15,y-.18,y,o+.28)})}
  /* ---- Marble gallery ---- */
  story(['Marble gallery','Marmorgalerie'],['The gallery before the King’s Wing links the two other wings. Hans van Steenwinckel the Younger designed it with statues of the gods of the planets; it was made from 1619 to 1621.','Die Galerie vor dem Königsflügel verbindet die beiden anderen Flügel. Hans van Steenwinckel der Jüngere entwarf sie mit Statuen der Planetengötter, ausgeführt wurde sie 1619 bis 1621.'],()=>{
    const f=cN.part(0,cN.long,2.1),C=[2.3,11.3,15.8,20.35,24.8,29.3,38.1],W=3.2,cut=(u,y,w,h)=>{const s=h-w/2;return [[u-w/2,y],[u+w/2,y],...Array.from({length:9},(_,i)=>[u+Math.cos(i/8*Math.PI)*w/2,y+s+Math.sin(i/8*Math.PI)*w/2])]}
    const parts=[[0,4.6,[C[0]]],[9.1,31.6,C.slice(1,6)],[36.1,f.long,[C[6]]]]
    for(const [a,b,list] of parts){
      const mid=(a+b)/2,to=q=>q.map(([u,y])=>[u-mid,y]),edge=[[a,0],[b,0],[b,10.2],...list.slice().reverse().flatMap(u=>[[Math.min(b,u+2.05),10.2],...Array.from({length:9},(_,i)=>[Math.max(a,Math.min(b,u+Math.cos(i/8*Math.PI)*2)),10.3+Math.sin(i/8*Math.PI)*1.55]),[Math.max(a,u-2.05),10.2]]),[a,10.2]]
      const clean=edge.filter((p,i)=>!i||Math.hypot(p[0]-edge[i-1][0],p[1]-edge[i-1][1])>.03)
      k.using({ink:PALE,kind:ASHLAR},()=>{k.plate(f.frame(mid,-.25),to(clean),list.flatMap(u=>[to(cut(u,.02,2.3,3.5)),to(cut(u,5.3,W,5.1))]),.5);k.solid([f.at(a,-.5),f.at(b,-.5),f.at(b,-2.1),f.at(a,-2.1)],4.3,4.95);k.solid([f.at(a,-.5),f.at(b,-.5),f.at(b,-2.1),f.at(a,-2.1)],10.5,10.75)})
      loose(PALE,PLAIN,()=>{ledge(f,a,b,4,.25,.25);ledge(f,a,b,4.85,.22,.35);for(const u of list){arch(f,u,10.35,10.35,1.65,.4,.42,12);arch(f,u,.05,2.35,1.17,.2,.12,10);block(f,u-.18,u+.18,3.4,4.1,.3);block(f,u-.35,u+.35,11.95,12.55,.3,-.4);block(f,u-.45,u+.45,12.55,12.7,.4,-.5)}})
      for(const u of list)balustrade(f,u-W/2,u+W/2,5.05,{h:1,every:9,step:.3,ink:PALE,pier:.2})
      loose('#c3baa8',PLAIN,()=>{for(const u of list){block(f,u-1.35,u+1.35,5.25,5.85,.1);const [x,z]=f.at(u,.12);k.cone(x,z,.16,.2,9.4,9.6,8);k.cone(x,z,.2,.05,9.05,9.4,8)}})
      const posts=list.flatMap(u=>[u-1.85,u+1.85]).filter(u=>u>a+.05&&u<b-.05);loose(PINK,PLAIN,()=>{for(const u of posts){const [x,z]=f.at(u,.28);for(const [y0,y1] of [[.9,3.7],[6.1,9.3]]){k.cone(x,z,.21,.17,y0,y1,9)}}});loose(PALE,PLAIN,()=>{for(const u of posts)for(const [y,h] of [[.05,.85],[3.65,.4],[5.05,1.05],[9.25,.45]]){block(f,u-.3,u+.3,y,y+h,.58)}})
      for(let i=0;i<list.length-1;i++){const u=(list[i]+list[i+1])/2;niche(f,u,1.25,.85,2.1,.03);niche(f,u,6.1,.85,2.2,.03);fig(f,u,1.25,.28,1.65);fig(f,u,6.1,.28,1.7);k.using({loose:true,ink:PALE,kind:PLAIN},()=>{block(f,u-.45,u+.45,10.2,10.5,.4,-.3)});r.peaked(f,u,10.5,1.1,.4,.3)}
      for(const u of list)if(u===20.35||u===24.8||u===29.3||u===15.8||u===11.3)fig(f,u,12.7,0,1.8)
    }
  })
  /* ---- Terrace wing with the gate ---- */
  const S=face(P(-20,62.8),P(20.6,62.8)),B=face(P(20.6,56.5),P(-20,56.5)),mid=19.6,TOP=5.4
  story(['Terrace and gate','Terrasse und Tor'],['A low wing with statues in niches closes the court towards the bridge. Over its gate sit the arms and the monogram of Christian IV.','Ein niedriger Flügel mit Statuen in Nischen schließt den Hof zur Brücke hin ab. Über dem Tor sitzen Wappen und Monogramm Christians IV.'],()=>{
    k.using({ink:BRICKS,kind:BRICK},()=>{for(const [a,b] of [[0,mid-1.75],[mid+1.75,S.long]])k.solid([S.at(a),S.at(b),S.at(b,-6.3),S.at(a,-6.3)],LAKE-1.5,TOP,{under:false});k.solid([S.at(mid-1.8),S.at(mid+1.8),S.at(mid+1.8,-6.3),S.at(mid-1.8,-6.3)],4.3,TOP);k.solid([S.at(mid-1.8,.3),S.at(mid+1.8,.3),S.at(mid+1.8,-6.3),S.at(mid-1.8,-6.3)],LAKE-1.5,.02,{under:false})})
    k.using({ink:'#b8b0a2',kind:PAVING,loose:true},()=>k.lid([S.at(0),S.at(S.long),S.at(S.long,-6.3),S.at(0,-6.3)],TOP+.03));k.using({ink:GRANITE,kind:ASHLAR},()=>{for(const [a,b] of [[0,mid-3.5],[mid+3.5,S.long]])block(S,a,b,LAKE-1.5,LAKE+2.2,.15)})
    for(const [u0,u1] of [[.35,15.2],[24,40.3]]){const e=(u1-u0)/6;for(let i=0;i<6;i++){const u=u0+(i+.5)*e;loose(STONE,PLAIN,()=>{arch(S,u,3.1,3.1,e/2-.32,.3,.24,10);block(S,u-e/2-.02,u-e/2+.24,2.6,3.15,.34);block(S,u+e/2-.24,u+e/2+.02,2.6,3.15,.34)});niche(S,u,.5,.95,2.2,.03);r.peaked(S,u,2.85,1.5,.35,.2);fig(S,u,.55,.22,1.7);loose(PINK,PLAIN,()=>{for(const q of i?[-1]:[-1,1]){const [x,z]=S.at(q<0?u-e/2+.11:u0+.11,.2);k.cone(x,z,.16,.13,-.1,2.6,7)}})}
      loose(STONE,PLAIN,()=>{ledge(S,u0,u1,-.5,.35,.3);ledge(S,u0-.2,u1+.2,4.75,.3,.3);for(let i=0;i<=12;i++){const u=u0+(u1-u0)*i/12;block(S,u-.1,u+.1,4.35,4.75,.3)}})}
    balustrade(S,0,15.4,TOP,{h:1.15,every:3.7,step:.42,ink:STONE});balustrade(S,23.8,S.long,TOP,{h:1.15,every:3.7,step:.42,ink:STONE});balustrade(B,0,B.long,TOP,{h:1.15,every:3.7,step:.42,ink:STONE});loose(STONE,PLAIN,()=>{ledge(B,0,B.long,4.8,.3,.25);r.bands(B,0,B.long,[1,2.2,3.4])})
    // The gate.
    const g=S.part(mid-4,mid+4,.45),c=4,half=[[4.2,9.3],[4.25,9.7],[3.4,10],[2.95,10.4],[2.9,11.1],[2.3,11.4],[1.7,11.7],[1.5,12.5],[.8,13]],hole=[[-1.7,.02],[1.7,.02],...Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*1.7,2.7+Math.sin(i/10*Math.PI)*1.7])]
    k.using({ink:STONE,kind:ASHLAR},()=>{k.plate(g.frame(c,-.6),[[-4,.02],[4,.02],[4,9.2],[-4,9.2]],[hole],1.2);k.plate(g.frame(c,-.6),[...half,...half.map(([a,y])=>[-a,y]).reverse()],[],.7);k.solid([g.at(0),g.at(8),g.at(8,-1.2),g.at(0,-1.2)],LAKE-1.5,.02,{under:false})})
    loose(STONE,PLAIN,()=>{for(const v of [1,1.75,6.25,7])for(let i=0;i<7;i++)block(g,v-.34,v+.34,.1+i*.6,.62+i*.6,v<1.2||v>6.8?.3:.2);arch(g,c,.05,2.7,1.72,.45,.2,14);ledge(g,-.1,8.1,4.75,.35,.4);ledge(g,-.1,8.1,9.05,.35,.5);ledge(g,.1,7.9,5.4,.2,.25);for(const v of [.35,2.2,c,5.8,7.65])block(g,v-.22,v+.22,5.6,9,.24)})
    loose(GREY,PLAIN,()=>{for(const v of [2.95+.05,5]){arch(g,v,7.2,7.2,.42,.3,.24,12,0,360);block(g,v-.3,v+.3,6.9,7.5,.2)}arch(g,c,11,11,.6,.3,-.1,14,0,360);for(const s of [-1,1]){arch(g,c+s*2.2,10.1,10.1,.35,.25,-.1,10,0,360);arch(g,c+s*3.6,9.85,9.85,.2,.2,-.1,8,0,360)}});for(const v of [1.25,3.7-.05,4.35,6.75])fig(g,v,5.65,.18,1.9);for(const s of [-1,1])fig(g,c+s*3.95,9.5,-.5,2);fig(g,c,13,-.5,1.7,{arm:true})
    deck([S.at(mid-1.75,.4),S.at(mid+1.75,.4),S.at(mid+1.75,-6.4),S.at(mid-1.75,-6.4)],'#a9a196',.05);loose('#5b4632',WOOD,()=>{for(const s of [-1,1]){const q=(d,y)=>n.at(S,mid+s*1.72,y,-.8-d);k.beam(q(0,1.9),q(1.7,1.9),.12,3.7)}})
    const [x,z]=S.at(mid-1.2,-3.6);banner(x,z,TOP,{h:13,wide:3,high:2,ink:'#b52a30',mark:'cross',turn:110})
  })
}

function outer(k,ground,m,n,r,{person,tree,boat},{P,story,deck}){
  const {rows,ledge,block,arch,loose,balustrade,figure,saddle}=m,{cross,bands,scrolled,dormer,lit,oct,eight,turned,belt,dressed,lantern,stack,span}=r,{roll}=k,RED='#a5705c'
  const bricks=draw=>k.using({ink:BRICKS,kind:BRICK},draw)
  /* A wall with tiles on top along a shore: water to the left hand of nobody, faces look out from a to b. */
  const shoreWall=(path,top,{ink=RED,base=LAKE+1.6,cope='#6a5f5c',thick=.8,holes=0}={})=>{for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]),q=(o,t)=>[f.at(-.1,o),f.at(f.long+.1,o),f.at(f.long+.1,-t),f.at(-.1,-t)];k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid(q(.2,thick+.3),LAKE-1.6,base,{under:false}));if(top>base){k.using({ink,kind:BRICK},()=>k.solid(q(0,thick),base,top,{under:false,openings:holes?rows(f,[[base+.7,span(3,f.long-3,holes),{n:1,w:.7,h:.65,kind:'round',over:false,sill:false,back:'dark'}]]):[]}));loose(cope,TILES,()=>k.roof(f.frame(f.long/2,-thick/2),f.long+.2,thick,top,.45,{over:.22}))}}}
  /* ---- Bridge from the outer court ---- */
  story(['Balustrades and bridge','Balustraden und Brücke'],['A balustrade of sandstone runs along the moat. Two columns with statues flank the bridge to the gate.','Eine Balustrade aus Sandstein begleitet den Graben. Zwei Säulen mit Statuen stehen an der Brücke zum Tor.'],()=>{
    const l=[P(-3.7,83.4),P(-3.7,62.6)],q=[P(2.8,62.6),P(2.8,83.4)],w=[face(...l),face(...q)];k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([l[1],l[0],q[1],q[0]],LAKE-1.6,.02,{under:false,openings:w.flatMap(f=>rows(f,[[LAKE-.4,[4.2,10.4,16.6],{n:1,w:4,h:2.9,kind:'round',over:false,sill:false,back:'dark',deep:3}]]))}));for(const f of w)balustrade(f,0,f.long,.03,{h:1.05,every:3.4,step:.42,ink:STONE,out:-.25});deck([l[1],l[0],q[1],q[0]],'#a9a196',.05)
    for(const line of [[P(2.8,83.4),P(32.4,83.4)],[P(-34.2,83.4),P(-3.7,83.4)]]){const f=face(line[1],line[0]);k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([f.at(0,.15),f.at(f.long,.15),f.at(f.long,-1),f.at(0,-1)],LAKE-1.6,.03,{under:false}));balustrade(f,0,f.long,.03,{h:1.05,every:3.7,step:.42,ink:STONE,out:-.25})}
    const f=face([-56.4,29.2],[-67.9,20.9]),g=face([-67.9,20.9],[-42.4,-49.6]);for(const h of [f,g]){k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([h.at(0,.15),h.at(h.long,.15),h.at(h.long,-1),h.at(0,-1)],LAKE-1.6,.03,{under:false}));balustrade(h,0,h.long,.03,{h:1.05,every:3.7,step:.42,ink:STONE,out:-.25})}
    for(const u of [-4.6,3.7]){const [x,z]=P(u,84.6),b={...f.frame(0),x,z};loose(STONE,PLAIN,()=>{k.box(b,1.5,1.5,0,.35);k.box(b,1.15,1.15,.35,1.5);k.cone(x,z,.55,.45,1.5,1.8,12);k.column(x,z,.38,1.8,6.3,{n:12});k.cone(x,z,.38,.6,6.3,6.8,10);k.box(b,1.3,1.3,6.8,7)});figure(x,7,z,2.1,{ink:'#8d8474',turn:TURN+180,arm:u>0})}
  })
  /* ---- The two houses of the outer court ---- */
  function court(f,name,text){
    // f: the front to the court; windows in two rows, the stair tower at half its length.
    const L=f.long,D=10.2,Y=8.9,TOP=16.2,sl=(TOP-Y)/(D/2),bk=face(f.at(L,-D),f.at(0,-D)),e0=face(f.at(0,-D),f.at(0)),e1=face(f.at(L),f.at(L,-D)),U=[2.6,5.4,8.3,11.8,15.4,22.3,24.9],V=[34.9,37.6,40.6,43.8,46.3,51.4],T=L/2,win=(g,l,y,h=1.9)=>cross(g,y,l,{w:1.75,h,hat:false,edge:.13})
    story(name,text,()=>{
      bricks(()=>{
        const fr=[...win(f,[...U,...V],2.1),...win(f,[...U,...V],6.35),...rows(f,[[.05,[19.1],{n:1,w:1.2,h:2.3,kind:'round',back:'door',over:true,sill:false}],[.35,span(4,L-4,5.8).filter(u=>Math.abs(u-T)>4&&Math.abs(u-19.1)>1.6),{n:1,w:.7,h:.5,kind:'rect',over:false,sill:false,back:'dark'}]])],ba=[...win(bk,span(3.4,L-3.4,4.4),2.1),...win(bk,span(3.4,L-3.4,4.4),6.35)],en=[e0,e1].flatMap(g=>[...win(g,[3,7.2],2.1),...win(g,[3,7.2],6.35)])
        k.solid([f.at(0),f.at(L),f.at(L,-D),f.at(0,-D)],LAKE-1.5,Y,{openings:[...fr,...ba,...en],under:false});k.using({ink:GRANITE,kind:ASHLAR},()=>k.band([f.at(0),f.at(L),f.at(L,-D),f.at(0,-D)],0,1e3,-.1,.14,LAKE-1.5,.3))
        for(const [g,o] of [[f,fr],[bk,ba],[e0,en],[e1,en]]){bands(g,0,g.long,[1.2,2.6,3.6,5.1,6.8,7.8],o);loose(STONE,PLAIN,()=>{ledge(g,0,g.long,4.5,.18,.1);ledge(g,0,g.long,Y-.3,.28,.2)});for(const u of [0,g.long])m.quoins(g,u,.4,Y-.4,{ink:STONE,h:.45,w:.6})}
        for(const g of [e0,e1]){scrolled(g,D/2,[[D/2,Y],[D/2,9.7],[4.7,10],[4,10.6],[3.7,11.4],[3.5,12.2],[3,13.1],[2.3,13.7],[1.9,14],[1.8,14.9],[1.2,15.6],[.8,16]],{thick:.6,curls:[[4.4,9.8,.34],[2.4,13.5,.28]],spikes:[[4.7,9.95,1],[3.2,12.9,1]],belts:[[10.4,4.1],[13.8,2]],cap:.45,tip:1.3});const q=g.part(0,D,.06);for(const u of [3.7,6.5])lit(q,u,10.9,.8,1.3);lit(q,5.1,14.3,.6,1)}
      })
      saddle(f.at(0,0),f.at(0,-D),f.at(L,0),f.at(L,-D),f.at(.3,-D/2),f.at(L-.3,-D/2),Y,TOP,{ink:BLACK,kind:TILES})
      for(const u of [13.5,41]){bricks(()=>dormer(f,u,{eaves:Y,slope:sl,w:4.2,top:Y+2.7,cover:BLACK,wide:[0]}));bricks(()=>dormer(bk,u,{eaves:Y,slope:sl,w:4.2,top:Y+2.7,cover:BLACK,wide:[0]}))}
      for(const [u,o] of [[6.2,1],[6.2,2.9],[21.5,1],[21.3,2.9],[33.5,1],[33,2.9],[47,1.1]])r.hatches(f,{eaves:Y,slope:sl},[[u,o]],'#8b5a4a');for(const u of [10,19.4,38.6,45.5])stack(...f.at(u,-D/2),TOP-1,TOP+2.1,{along:0})
      const [x,z]=f.at(T,-.7),R=3.2,back=Math.round((((f.turn+90-TURN)%360+360)%360)/45)%8,look=[back,(back+1)%8,(back+7)%8]
      bricks(()=>{const o=oct(x,z,R,-.4,15,Array.from({length:8},(_,i)=>i).filter(i=>![(back+4)%8,(back+3)%8,(back+5)%8].includes(i)).map(i=>[i,[...i===back?[[.05,{w:1.25,h:2.4,kind:'round',back:'door'}]]:[],[4.6,{w:.8,h:1.35}],[8.4,{w:.8,h:1.35}],[12.5,{w:.85,h:1.4}]]]));dressed(x,z,R,[1.4,3,4.2,6.3,7.4,9.2,10.4,11.5,13.2],o,[...look,(back+2)%8,(back+6)%8],{y0:.2,y1:14.4,corner:.45});for(const y of [7.9,11.9])belt(x,z,R,y,.2,.1);belt(x,z,R,14.6,.35,.35)})
      turned(x,z,[[3.75,15],[3.65,15.3],[3,16.2],[2.75,17.2],[2.3,18],[1.4,18.5],[1.2,18.6],[1.2,19.4],[1.45,19.5],[1.4,19.7],[1.05,19.9]],{ink:LEAD,seams:16});lantern(x,z,1,19.8,21.7,{w:.2,ink:LEAD,core:.2});turned(x,z,[[1,21.6],[1.4,21.8],[1.3,21.95],[.55,22.4],[.45,22.6],[.72,23],[.65,23.4],[.3,23.8],[.05,26.6]],{ink:LEAD,seams:8});n.knob(x,z,26.4,.7)
    })
  }
  court(face([.1,65.6],[-28.2,111.7]),['Chancellery House','Kanzleihaus'],['Seat of the royal offices on the east side of the outer court, with the Neptune Fountain before it.','Sitz der königlichen Kanzlei an der Ostseite des äußeren Hofes, davor der Neptunbrunnen.'])
  court(face([-84.7,76.5],[-56.2,29.3]),['Castellan’s House','Haus des Schlossherrn'],['The counterpart of the Chancellery on the west side of the outer court, home of the steward of the castle.','Das Gegenstück zur Kanzlei an der Westseite des äußeren Hofes, Wohnung des Schlossverwalters.'])
  /* ---- Gate tower ---- */
  story(['Gate tower','Torturm'],['The tower guards the way into the outer court, with the arms of the king over the arch. It was also a prison, hence its Danish name Fangetårnet.','Der Turm bewacht den Weg in den äußeren Hof, über dem Bogen sitzt das Wappen des Königs. Er war auch Gefängnis, daher sein dänischer Name Fangetårnet.'],()=>{
    const c=[[-57.3,84.3],[-64.8,95.6],[-52.9,103.3],[-46.6,91]],f=c.map((q,i)=>face(q,c[(i+1)%4])),TOP=25.4,o=[]
    f.forEach((g,i)=>{const a=g.long/2,s=g.long*.27;for(const y of [9.4,14.2,19.2])o.push(...cross(g,y,[a-s,a+s],{w:1.35,h:2.1,n:2,hat:false}));if(i%2)o.push(...rows(g,[[.05,[a],{n:1,w:3.6,h:4.9,kind:'round',over:false,sill:false,back:'dark',deep:3}]]));else o.push(...cross(g,3.6,[a-s,a+s],{w:1.2,h:1.9,n:2,hat:false}));o.push(...rows(g,[[23,[a-s,a,a+s],{n:1,w:.8,h:1.1,kind:'round',over:true,back:'dark'}]]))})
    bricks(()=>k.solid(c,LAKE-1.5,TOP,{openings:o,under:false}));k.using({ink:GRANITE,kind:ASHLAR},()=>k.band(c,0,1e3,-.1,.2,LAKE-1.5,.3))
    f.forEach((g,i)=>{bricks(()=>bands(g,0,g.long,[1.4,2.6,5.4,6.6,7.6,10.4,11.4,12.8,15.2,16.2,17.6,20.2,21.2],o));for(const u of [0,g.long])m.quoins(g,u,.4,24,{ink:STONE,w:.8,h:.47});n.arches(g,.1,g.long-.1,24,{every:1,rise:.35,out:.22,ink:BRICKS});loose(STONE,PLAIN,()=>{for(const y of [8.4,13.2,18.2,22.3])ledge(g,0,g.long,y,.22,.13);ledge(g,0,g.long,TOP-.35,.4,.45)})
      if(i%2){const a=g.long/2;loose(STONE,PLAIN,()=>{arch(g,a,.05,3.15,1.82,.45,.3,14);for(const s of [-1,1]){for(const v of [2.75,3.75])for(let j=0;j<8;j++)block(g,a+s*v-.33,a+s*v+.33,.1+j*.6,.62+j*.6,j%2?.45:.36);block(g,a+s*3.25-1,a+s*3.25+1,7.1,7.4,.5)}ledge(g,a-4.2,a+4.2,5.1,.6,.55);ledge(g,a-4.2,a+4.2,6,.3,.65);if(i===1){block(g,a-1.8,a+1.8,6.6,11,.3);ledge(g,a-2,a+2,11,.3,.4);block(g,a-2.4,a-1.95,6.6,10.6,.4);block(g,a+1.95,a+2.4,6.6,10.6,.4);arch(g,a,8.9,8.9,1,.25,.4,16,0,360)}});r.peaked(g,a,i===1?11.35:6.35,4.6,.9,.5);if(i===1)for(const s of [-3,3]){const [x,z]=g.at(a+s,.35);figure(x,6.4,z,1.8,{ink:'#c9c0ae',turn:g.turn+90,n:7})}}})
    const x=c.reduce((s,q)=>s+q[0]/4,0),z=c.reduce((s,q)=>s+q[1]/4,0),list=[[0,TOP],[.15,TOP+.4],[1,TOP+1.2],[1.6,TOP+2.6],[2,TOP+4.2],[2.6,TOP+5.6],[3.5,TOP+6.8],[4.2,TOP+7.3]]
    m.hood(c.map(([a,b])=>[x+(a-x)*1.07,z+(b-z)*1.07]),list,{ink:COPPER,seams:.9});for(const g of f){const [a,b]=g.at(g.long/2,-1.6);m.dormer(a,b,g.turn+90,TOP+3,{w:1.4,h:1.3,deep:1.8,ink:'#5e8f7e',kind:PLAIN})}
    const y=TOP+7.2,D='#5f9080';turned(x,z,[[2.9,y],[3.1,y+.25],[3,y+.5],[2.5,y+.7],[2.4,y+3]],{ink:D});for(let i=0;i<8;i++){const g=eight(x,z,2.45,i);loose(COPPER,PLAIN,()=>{arch(g,g.long/2,y+.9,y+1.9,.5,.14,.12,8);ledge(g,0,g.long,y+2.6,.2,.12)});balustrade(g,0,g.long,y+3.15,{h:.8,every:9,step:.32,ink:COPPER,pier:.2})}
    turned(x,z,[[2.4,y+2.8],[2.95,y+3.05],[2.95,y+3.2],[2,y+3.3]],{});lantern(x,z,1.9,y+3.2,y+6.3,{w:.42,core:.45});turned(x,z,[[1.9,y+6.1],[2.5,y+6.4],[2.45,y+6.65],[2,y+7.1],[1.8,y+7.9],[1.3,y+8.5],[1.1,y+8.6],[1.45,y+8.8],[1.4,y+9],[1,y+9.2]],{seams:16});lantern(x,z,1.05,y+9.1,y+11.7,{w:.26,core:.25});turned(x,z,[[1.05,y+11.5],[1.45,y+11.8],[1.4,y+12],[.95,y+12.5],[.75,y+13.2],[.35,y+13.8],[.55,y+14.2],[.5,y+14.6],[.2,y+15.1],[.06,y+18]],{seams:8});n.vane(x,z,y+17.8,3)
  })
  /* ---- Neptune Fountain ---- */
  story(['Neptune Fountain','Neptunbrunnen'],['Adriaen de Vries of Prague cast the figures for Christian IV, and the fountain was set up in 1622. The Swedes carried them off in 1659; they stand at Drottningholm today. The copy dates from 1888.','Adriaen de Vries aus Prag goss die Figuren für Christian IV., 1622 wurde der Brunnen aufgestellt. 1659 nahmen die Schweden sie als Beute mit, heute stehen sie in Drottningholm. Die Nachbildung ist von 1888.'],()=>{
    const [x,z]=[-41,68.9],q=(R,t)=>[x+Math.cos(t/57.2958)*R,z+Math.sin(t/57.2958)*R],ring=(a,b)=>Array.from({length:36},(_,i)=>q(i%6<1||i%6>4?a:b,-i*10));loose('#6f6f70',PLAIN,()=>{k.band(ring(4.9,4.55),0,1e3,-.45,.1,0,1.05);k.band(ring(4.9,4.55),0,1e3,-.55,.25,1.05,1.25);k.band(ring(5.5,5.1),0,1e3,-.9,.1,0,.18)});k.using({loose:true},()=>k.water(ring(4.5,4.15),.95))
    loose(GREYSTONE,PLAIN,()=>{const b=()=>frame(x,z,TURN);k.box(b(),2.6,2.6,.3,1.3);k.box(b(),2,2,1.3,2);k.box(b(),1.45,1.45,2,5);k.box(b(),2,2,5,5.25);k.box(b(),1.7,1.7,5.25,5.6);k.box(b(),1.1,1.1,5.6,6.3)});figure(x,6.3,z,2.6,{ink:DARKBRONZE,turn:TURN+180,arm:true,n:9})
    for(let i=0;i<4;i++){const [a,b]=q(1.45,i*90+TURN+45);figure(a,1.9,b,1.5,{ink:'#5f9484',turn:90+i*90+TURN+45,n:7})}for(let i=0;i<6;i++){const [a,b]=q(4.7,i*60);figure(a,1.2,b,1.45,{ink:'#5a6f66',turn:90+i*60,arm:i%2===0,n:7})}
    loose('#dfe9ec',PLAIN,()=>{for(let i=0;i<6;i++){let a=q(4.5,i*60),y=2.2;for(let j=1;j<=5;j++){const b=q(4.5-j*.6,i*60),v=2.2+j*.45-j*j*.13;k.beam([a[0],y,a[1]],[b[0],v,b[1]],.035);a=b;y=v}}})
  })
  /* ---- Audience House, Privy Passage and the riding gate ---- */
  story(['Audience House and Privy Passage','Audienzhaus und Geheimer Gang'],['A covered bridge on five arches leads from the King’s Wing to the Audience House, which Christian V had fitted out in the 1680s. The fire of 1859 stopped before it.','Eine überdachte Brücke auf fünf Bögen führt vom Königsflügel zum Audienzhaus, das Christian V. in den 1680er Jahren ausstatten ließ. Der Brand von 1859 machte davor halt.'],()=>{
    const a=[P(-78.3,-3.5),P(-78.3,6.8),P(-62.9,6.8),P(-62.9,-3.5)],f=a.map((q,i)=>face(q,a[(i+1)%4])),EV=10.5,RD=17.6,o=[];const ST='#b7ab95'
    o.push(...cross(f[3],6,[3,7.7,12.4],{w:2.1,h:2.6}),...cross(f[3],.2,[3,12.4],{w:1.6,h:2.6,n:2}),...cross(f[1],6,[3,7.7,12.4],{w:2.1,h:2.6}),...cross(f[0],6,[3,7.3],{w:1.8,h:2.6}),...cross(f[2],6,[8.6],{w:1.3,h:2.6,n:2}));for(const g of [f[3],f[1]])o.push(...rows(g,[[.05,[7.7],{n:1,w:2.6,h:3.8,kind:'round',over:false,sill:false,back:'dark',deep:3}]]))
    k.using({ink:ST,kind:ASHLAR},()=>k.solid(a,LAKE-1.5,EV,{openings:o,under:false}));loose(ST,PLAIN,()=>{for(const g of f){ledge(g,0,g.long,4.9,.22,.12);ledge(g,0,g.long,9.5,.2,.12);ledge(g,0,g.long,EV-.35,.35,.3)}for(const g of [f[3],f[1]]){arch(g,7.7,.05,2.5,1.32,.35,.16,12);for(const s of [-1,1]){const [x,z]=g.at(7.7+s*2.1,.4);k.cone(x,z,.26,.21,.1,4,9);block(g,7.7+s*2.1-.4,7.7+s*2.1+.4,4,4.5,.75)}ledge(g,5,10.4,4.5,.3,.7);block(g,6.9,8.5,5,6.1,.2)}
      const g=f[1];for(const s of [-1,1])for(const v of [3.2,5.4]){const [x,z]=g.at(7.7+s*v,.45);k.cone(x,z,.24,.2,.6,3.8,9);block(g,7.7+s*v-.35,7.7+s*v+.35,0,.6,.8)}block(g,1.6,13.8,4,4.6,.6);ledge(g,1.6,13.8,4.6,.25,.7);block(g,6.3,9.1,5,8.6,.25);arch(g,7.7,5.2,7.2,1,.28,.35,12);ledge(g,6,9.4,8.6,.3,.4)});for(const v of [3.4,5.2,10.2,12]){const [x,z]=f[1].at(v,.4);figure(x,4.9,z,1.7,{ink:'#8d8474',turn:TURN+180,n:7})}
    k.using({ink:ST},()=>{const H=5.15;for(const g of [f[0],f[2]])scrolled(g,H,[[H,EV],[H,11.2],[4.6,11.6],[4.1,12.3],[3.8,13.1],[3.3,13.8],[2.9,14.7],[2.2,15.5],[1.7,16.1],[1.5,16.9],[.9,17.4]],{ink:ST,thick:.7,curls:[[4.4,11.4,.3],[2.6,15,.28]],spikes:[[4.6,11.6,1.2],[3,14.6,1.1]],belts:[[13,3.9],[16.1,1.8]],cap:.5,tip:1.7});const s=(RD-EV)/5.15;for(const g of [f[3],f[1]]){const b=g.part(4.5,10.9,.03),oo=cross(b,11.4,[3.2],{w:1.9,h:1.8,hat:false});k.solid([b.at(0),b.at(6.4),b.at(6.4,-3.4),b.at(0,-3.4)],EV-.2,14.2,{openings:oo,under:false});scrolled(b,3.2,[[3.2,14.2],[3.25,14.8],[2.7,15.3],[2.4,15.9],[2.2,16.6],[1.5,17],[1.1,17.3],[1,18],[.5,18.4]],{ink:ST,thick:.45,curls:[[2.9,14.65,.26],[1.6,16.75,.2]],spikes:[[3,14.9,1],[0,18.9,1]],belts:[[14.05,3.2]],cap:.35,tip:.5});for(const u of [2.2,4.2])lit(b,u,14.75,.6,1.1);r.hatches(g,{eaves:EV,slope:s},[[2.4,1.4],[13,1.4]],'#4c5257')}})
    const c=P(-70.6,1.65);k.using({ink:'#565c61',kind:PLAIN},()=>k.roof(frame(...c,TURN),10.6,6.2,14.2,2.9,{over:.1}));saddle(a[0],a[1],a[3],a[2],P(-78,1.65),P(-63.2,1.65),EV,RD,{ink:'#565c61'});
    // The passage on arches.
    const G=face(P(-39.5,-2.1),P(-62.9,-2.1)),H=face(P(-62.9,2.1),P(-39.5,2.1)),five=span(2.4,21,4.65);k.using({ink:ST,kind:ASHLAR},()=>{const q=[G,H].flatMap(g=>{const v=g===G?five.map(u=>u):five.map(u=>g.long-u);return [...cross(g,1.1,v,{w:2.2,h:2.4,hat:false}),...cross(g,6,v,{w:2.2,h:2.4,hat:false}),...rows(g,[[LAKE-.9,v,{n:1,w:3.5,h:3.9,kind:'round',over:true,sill:false,back:'dark',deep:2.05}]])]});k.solid([P(-62.9,-2.1),P(-62.9,2.1),P(-39.5,2.1),P(-39.5,-2.1)],LAKE-1.5,9.1,{openings:q,under:false});for(const g of [G,H])loose(ST,PLAIN,()=>{for(const y of [.5,4.4,5.2,8.8])ledge(g,0,g.long,y,.2,.14);for(const u of five.slice(0,-1).map(u=>u+2.32))for(const [y,v] of [[.7,4.4],[5.4,8.8]])block(g,(g===G?u:g.long-u)-.16,(g===G?u:g.long-u)+.16,y,v,.12)})})
    saddle(P(-62.9,-2.1),P(-62.9,2.1),P(-39.5,-2.1),P(-39.5,2.1),P(-62.9,0),P(-39.5,0),9.1,11.4,{ink:COPPER,seams:1})
    // Bridge to the park.
    const B=[P(-72.6,-3.4),P(-72.6,-37),P(-68.6,-37),P(-68.6,-3.4)],l=face(B[1],B[0]),q=face(B[3],B[2]);k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([B[1],B[0],B[3],B[2]],LAKE-1.5,.02,{under:false,openings:[l,q].flatMap(g=>rows(g,[[LAKE-.8,span(4,29.6,5.1),{n:1,w:3.7,h:3.3,kind:'round',over:false,sill:false,back:'dark',deep:1.9}]]))}));deck([B[1],B[0],B[3],B[2]],'#a9a196',.05);loose('#6b3a34',IRON,()=>{for(const g of [l,q])for(let i=0;i<=16;i++){const u=i*2.1;k.beam(n.at(g,u,0,-.15),n.at(g,u,1.15,-.15),.08);if(i<16)for(const y of [.6,1.1])k.beam(n.at(g,u,y,-.15),n.at(g,u+2.1,y,-.15),.05)}})
  })
  {const f=face([-71.9,-7],[-60.9,-2.4]);const g=f.long/2;k.using({ink:STONE,kind:ASHLAR},()=>k.plate(f.frame(g,0),[[-g,0],[g,0],[g,3.2],[3.5,3.2],[3.4,3.9],...Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*2.6,3.9+Math.sin(i/10*Math.PI)*1.9]),[-3.4,3.9],[-3.5,3.2],[-g,3.2]],[[0,3.8,1.75],[-4.5,1.9,.75],[4.5,1.9,.75]].map(([c,s,R])=>[[c-R,.02],[c+R,.02],...Array.from({length:9},(_,i)=>[c+Math.cos(i/8*Math.PI)*R,s-.6+Math.sin(i/8*Math.PI)*R])]),.8))}
  /* ---- Long house of the servants ---- */
  story(['House of the pages and pantries','Haus der Bediensteten'],['Low ranges on the west side of the way to the Audience House.','Niedrige Häuser an der Westseite des Weges zum Audienzhaus.'],()=>{
    const row=(a,b,d,y,t)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=(s,h)=>[[s,span(2.6,L-2.6,4.2),{n:1,w:1.35,h,kind:'rect',over:false,sill:false,frame:[STONE,.14],bars:[3,2,'#e6dfcf']}]],f=n.house(a,b,d,LAKE-1.2,y,t,{ink:'#b98872',roof:BLACK,kind:BRICK,front:w(1.2,1.6),back:w(1.2,1.6)});bands(f,0,L,[.8,2,3.2],[]);for(const u of [.2,.5,.8]){const [x,z]=f.at(L*u,-d/2);stack(x,z,t-.6,t+1.3,{along:0})}}
    row([-82.6,20.8],[-63.7,-29.2],9.6,4.5,9.4);row([-63.7,-29.2],[-54.1,-54.6],7.3,4,7.9);row([-95.8,-26.7],[-110.9,6.1],5.4,2.6,5.4);row([-121.4,61.3],[-117.2,54.6],15,3.2,8)
  })
  /* ---- Walls round the islands ---- */
  story(['South island','Südinsel'],['The oldest part, begun by Frederik II in the 1560s: two round towers named after Herluf Trolle, stables and stores of brick, and a gate towards the town. Birgitte Gøye and Herluf Trolle had owned the manor of Hillerødsholm here before.','Der älteste Teil, von Friedrich II. in den 1560er Jahren begonnen: zwei Rundtürme, benannt nach Herluf Trolle, Ställe und Speicher aus Backstein und ein Tor zur Stadt. Zuvor gehörte das Gut Hillerødsholm Birgitte Gøye und Herluf Trolle.'],()=>{
    const house=(a,b,d,y,t,o={})=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=(s,e,W,H)=>[[s,span(2.4,L-2.4,e),{n:1,w:W,h:H,kind:'rect',over:false,sill:false,frame:[STONE,.1],bars:[3,3,'#d8d0c0']}]],f=n.house(a,b,d,LAKE-1.5,y,t,{ink:RED,roof:TILE,kind:BRICK,front:w(1.1,3.6,1.1,1.5),back:w(1.4,7,.8,1),...o});for(let u=9;u<L-4;u+=13){const [x,z]=f.at(u,-d*.5);stack(x,z,t-1,t+1.4,{along:0})}return f}
    house([-115.1,173.5],[-68.6,117.2],10.97,3.9,11.4);house([-119.4,169.7],[-91.5,193.5],10.9,3.9,11.6);house([-118.1,143],[-85.6,103],10.4,3.9,11.2);house([-145,134.5],[-118.7,94.1],8,3.6,8.6);house([-139.1,176.4],[-112.7,192.6],6.7,3.6,7.4);house([-146.2,171.6],[-134.6,162.1],5,3.6,6.8);house([-93,104.3],[-89.4,100],14.7,2.9,6.4);house([-75.1,118],[-64.7,126.6],4.9,2.9,6.2)
    for(const [x,z] of [[-105.4,89.4],[-59.5,126.6]]){k.using({ink:GRANITE,kind:RUBBLE},()=>k.cone(x,z,5.2,4.95,LAKE-1.5,LAKE+1.8,28));k.using({ink:RED,kind:BRICK},()=>k.cone(x,z,4.75,4.7,LAKE+1.8,11.2,28));loose(RED,PLAIN,()=>{k.cone(x,z,4.7,5.05,10.4,11,28);k.cone(x,z,5.05,5.05,11,11.6,28)});loose('#2a221b',PLAIN,()=>{for(let i=0;i<10;i++){const g=[x,z],t=i*36,f=face([g[0]+Math.sin((t+4)/57.3)*4.76,g[1]-Math.cos((t+4)/57.3)*4.76],[g[0]+Math.sin((t-4)/57.3)*4.76,g[1]-Math.cos((t-4)/57.3)*4.76]),h=face(f.at(f.long),f.at(0));for(const y of [3.4,8])n.sheet(h,[[0,y],[h.long,y],[h.long,y+.9],[0,y+.9]],.05)}});k.using({ink:TILE,kind:TILES},()=>k.cone(x,z,5.35,.1,11.5,15.6,28));n.knob(x,z,15.5,1)}
    shoreWall([[-91.5,193.5],[-45.5,138.8],[-55.8,130.1]],.4,{cope:TILE});shoreWall([[-115.9,190.8],[-125,205.5],[-119.7,226],[-91.5,193.5]],.4,{cope:TILE});shoreWall([[-108.3,85.2],[-119,79.1],[-125.5,89.6]],.4,{cope:TILE});shoreWall([[-151.6,129.9],[-186,183.9],[-163.1,182.9],[-153.5,168.1]],.4,{cope:TILE})
    // The gate to the town and the portal to the bridge.
    for(const [a,b,h] of [[[-146.6,171.3],[-139.3,176.3],6],[[-78.4,109],[-83.9,104.4],6.4]]){const f=face(a,b),c=f.long/2;k.using({ink:STONE,kind:ASHLAR},()=>k.plate(f.frame(c,-.2),[[-c,-.1],[c,-.1],[c,h-1],[-c,h-1]],[[[-1.6,.02],[1.6,.02],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*1.6,2.4+Math.sin(i/8*Math.PI)*1.6])]],1));for(const g of [f,face(b,a)])loose(STONE,PLAIN,()=>{const o=g===f?.3:.7;for(const v of [.55,f.long-.55])for(let i=0;i<7;i++)block(g,v-.32,v+.32,.1+i*.6,.62+i*.6,o+.25,0);ledge(g,0,f.long,h-1.2,.3,o+.3);n.sheet(g,[[0,h-.9],[f.long,h-.9],[c,h+.6]],o+.1);k.beam(n.at(g,-.2,h-.85,o),n.at(g,c,h+.75,o),.5,.2);k.beam(n.at(g,f.long+.2,h-.85,o),n.at(g,c,h+.75,o),.5,.2)})}
  })
  shoreWall([[-110.8,59.9],[-93.1,71.5]],2.9,{holes:4});shoreWall([[-84.7,76.5],[-64.8,90.2]],2.9,{holes:4});shoreWall([[-52,102.6],[-50.5,98.4],[-28.2,111.7]],2.9,{holes:4});
  /* The bridge in the shape of an S and the bridge to the town. */
  const way=(pts,w,arches)=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),e=i?0:.4;k.using({ink:GRANITE,kind:RUBBLE},()=>{const ring=[f.at(-e,w/2),f.at(f.long+.5,w/2),f.at(f.long+.5,-w/2),f.at(-e,-w/2)],g=face(f.at(f.long+.5,-w/2),f.at(-e,-w/2)),h=f.part(-e,f.long+.5,w/2);k.solid(ring,LAKE-1.6,.02+i*.004,{under:false,openings:arches[i]?[h,g].flatMap(q=>rows(q,[[LAKE-.6,arches[i].map(t=>q===h?t+e:q.long-t-e),{n:1,w:3.4,h:3,kind:'round',over:false,sill:false,back:'dark',deep:1.8}]])):[]});deck(ring,'#b3aa9c',.05+i*.004)});loose('#6b3a34',IRON,()=>{const c=Math.max(1,Math.round(f.long/1.8));for(const s of [-1,1])for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c;k.beam(n.at(f,a,0,s*(w/2-.15)),n.at(f,a,1.1,s*(w/2-.15)),.08);for(const y of [.6,1.05])k.beam(n.at(f,a,y,s*(w/2-.15)),n.at(f,b,y,s*(w/2-.15)),.05)}})}}
  way([[-80.9,106.2],[-77.6,103.8],[-72.5,103],[-65.5,102.3],[-61.6,100.6],[-59.4,98.8]],4.6,{2:[2.6],3:[]});way([[-161,201.5],[-143.6,174.2]],7,{0:[6,14,22,29]})

  /* ---- Ground of the islands ---- */
  k.using({loose:true},()=>{
    deck([[-68.2,20.9],[-31.4,46.2],[-25.6,49.7],[.1,65.6],[-28.2,111.7],[-50.5,98.4],[-46.6,91],[-57.3,84.3],[-62,91.7],[-84.7,76.5],[-56.2,29.3]],'#a89d8c',.02);deck([[-42.6,-49.4],[-67.5,20.6],[-82.4,20.6],[-54.3,-54.2],[-50,-52]],'#a89d8c',.025);deck([P(-20,12.8),P(-20,56.6),P(20.6,56.6),P(20.6,12.8)],'#a79a8a',.03)
    deck([[-147,171],[-138.6,176],[-109.4,187],[-119,170],[-123,166.4],[-77.2,110.4],[-85.6,103],[-118.2,143],[-126,136.6],[-144.8,134.6],[-150,150],[-139.6,158.2],[-134.6,162.1]],'#a89d8c',.02)
    for(const [ring,c] of [[[[8.6,71.2],[20,77.1],[25.2,68.9],[29.7,69.4],[60.5,81.8],[39.9,102.1],[14.1,118.8],[6.8,137.1],[-7.3,156.9],[-28,112.2],[-19.7,116.9]],1]]){n.shore([...ring.slice(1,9)],LAKE-1,LAKE+1,{out:-1,wide:1.4,every:3})}
    n.shore([...green,green[0]],LAKE-1,LAKE+.8,{out:-1,wide:.7,every:2.6});n.shore([[-41.9,-78.1],[-61.7,-95.8],[-69,-95.6],[-102.6,-49.5],[-135.6,-18.4],[-134.3,18.6]],LAKE-1,LAKE+1,{out:1,wide:1.4,every:3})
  })
  k.water(grow([...mere].reverse(),4),LAKE)
  /* ---- Trees, garden, people ---- */
  k.using({loose:true},()=>{
    const wet=(x,z)=>within(mere,x,z)&&![yard,south,green].some(q=>within(q,x,z)&&far(q,x,z)>3)
    for(let i=0;i<70;i++){const x=-136+roll()*92,z=-94+roll()*112;if(within(yard,x,z)&&far(yard,x,z)>3&&x<-93+(-z-20)*.55-(z>-20?22:0))tree(x,z,{h:9+roll()*7})}
    for(const [x,z,h] of [[22,82,9],[34,80,10],[44,88,9],[28,100,11],[14,108,10],[4,124,11],[-6,140,10],[-16,132,8],[-141,30,9],[-146,42,10],[-134,56,9],[-168,172,10],[-160,160,9],[-172,176,9],[-120,205,10],[-112,206,9],[-62,146,9],[-72,160,10],[-84,172,9],[-53,138,8],[-118,-4,9],[-128,8,10]])tree(x,z,{h})
    // The Baroque garden: its axis runs on from the middle of the front.
    const G=(u,v)=>P(u,v),B=-204,gy=(u,v,y=.1)=>{const [x,z]=G(u,v);return [x,Math.max(LAKE+.6,ground(x,z))+y,z]},strip=(u0,u1,v0,v1,ink,y=.1,kind=LEAVES)=>loose(ink,kind,()=>{const a=Math.max(1,Math.round(Math.abs(u1-u0)/14)),b=Math.max(1,Math.round(Math.abs(v1-v0)/14));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const e=(q,w)=>gy(u0+(u1-u0)*q/a,v0+(v1-v0)*w/b,y);k.quad(e(i,j+1),e(i+1,j+1),e(i+1,j),e(i,j))}}),hedge=(u0,v0,u1,v1,h=1,w=.9,ink='#4d6632')=>loose(ink,LEAVES,()=>{const c=Math.max(1,Math.round(Math.hypot(u1-u0,v1-v0)/12));for(let i=0;i<c;i++){const a=gy(u0+(u1-u0)*i/c,v0+(v1-v0)*i/c,h/2),b=gy(u0+(u1-u0)*(i+1)/c,v0+(v1-v0)*(i+1)/c,h/2);k.beam(a,b,w,h)}})
    story(['Baroque garden','Barockgarten'],['Terraces, box hedges and a cascade on the axis of the palace, laid out in the 1720s by Johan Cornelius Krieger and planted anew in the 1990s.','Terrassen, Buchshecken und eine Kaskade in der Achse des Schlosses, in den 1720er Jahren von Johan Cornelius Krieger angelegt und in den 1990er Jahren neu bepflanzt.'],()=>{
      strip(-62,66,B-9,B-1,'#b9a98c',.12,PAVING);strip(-9,12,-520,B-9,'#b9a98c',.1,PAVING);strip(-2.5,5.5,-440,B-6,'#7f98a0',.22,PLAIN);for(const s of [-1,1]){const c=1.5+s*36;for(const [v0,v1] of [[-262,-214],[-330,-272],[-398,-340]]){strip(c-22,c+22,v0,v1,'#76905a',.1);for(const q of [-22,22])hedge(c+q,v0,c+q,v1);for(const q of [v0,v1])hedge(c-22,q,c+22,q)}
        for(let i=0;i<4;i++)for(const w of [1,-1]){let q=null;for(let j=0;j<=16;j++){const t=j/16*7.5,R=1+t*.75,b=[c-15+i*10+Math.cos(t*w)*R*.55,-238+w*9+Math.sin(t)*R*.9];if(q)hedge(...q,...b,.45,.5,'#40562e');q=b}}
        for(const v of [-301,-369]){let q=null;for(let j=0;j<=20;j++){const t=j/20*6.2832,b=[c+Math.cos(t)*15,v+Math.sin(t)*20];if(q)hedge(...q,...b,2.2,1);q=b}}
        for(let v=-222;v>-520;v-=9)for(const q of [64,72,84]){const [x,z]=G(1.5+s*q,v);tree(x,z,{h:12,kind:'crown',ink:'#557236'})}}
    })
    for(const [a,b,c] of [[[-23,-92],[62,-226],9]]){const f=face(a,b);for(let u=6;u<f.long;u+=c)for(const o of [-6,3]){const [x,z]=f.at(u,o);if(!wet(x,z))tree(x,z,{h:12,kind:'crown'})}}
    for(let i=0;i<260;i++){const t=roll()*6.2832,R=150+roll()*330,x=-20+Math.cos(t)*R,z=20+Math.sin(t)*R;if(within(mere,x,z)||far(mere,x,z)<6||x>60&&z<-150&&x-z*.6<560&&z<-150&&x<360||z>150&&x<-150&&i%4)continue;tree(x,z,{h:11+roll()*6,kind:'crown'})}
    for(let i=0;i<34;i++){const x=-245+roll()*100,z=205+roll()*140,t=roll()*.6;if(within(mere,x,z)||far(mere,x,z)<14||Math.hypot(x+165,z-205)<26)continue;const a=[x,z],b=[x+Math.cos(t)*14,z+Math.sin(t)*14],y=ground(x,z);n.house(a,b,8,y-2,y+4.2,y+8,{ink:['#d9cdb6','#c98b62','#b7624a','#e2d9c4'][i%4],roof:i%3?'#a85f46':'#5a5658',kind:PLAIN})}
    for(let i=0;i<26;i++){const [x,z]=i<14?[-50+roll()*34,50+roll()*34]:i<20?P(-14+roll()*28,24+roll()*28):[-66+roll()*10,-20+roll()*30];if(Math.hypot(x+41,z-69)<6.5)continue;person(x,z,roll()*360,{y:.03,coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'][i%5]})}
    boat(74,20,LAKE,40)
  })
}

export const castle={
  id:'frederiksborg',name:['Frederiksborg Castle','Schloss Frederiksborg'],place:['Denmark','Dänemark'],spot:[12.3013,55.935],zero:27,dem:'frederiksborg',usual:2025,seed:23,reach:300,
  soil:{uGrass:'#6b8a40',uDry:'#7f8f4a',uSoil:'#837a62',uRock:'#7f7a62',uTree:'#435a2c'},sun:[215,40],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[[2025,['Today','Heute'],['The palace on its three islands, rebuilt after the fire of 1859.','Das Schloss auf seinen drei Inseln, nach dem Brand von 1859 wieder aufgebaut.']]],
  home:[[-22,12,26],168,15,175],cover:[[-8,17,8],186,11,125],mini:{view:[[-30,8,30],200,30,230],foot:-5},
  sights:[
    [['Palace over the outer court','Schloss über dem äußeren Hof'],[-6,16,12],211,4,86],[['Garden front','Gartenseite'],[14,16,-23],31,4,105],[['Marble gallery','Marmorgalerie'],[8,8,-9],211,3,34],[['Bell tower','Glockenturm'],[-17,45,-3],200,6,62],
    [['Gate with the king’s arms','Tor mit dem Königswappen'],[-16.6,5,30.4],211,4,26],[['Neptune Fountain','Neptunbrunnen'],[-41,4,69],176,12,24],[['Audience House and passage','Audienzhaus und Gang'],[-38,8,-46],330,8,72],[['Three islands from above','Drei Inseln von oben'],[-55,0,55],205,42,330]
  ],
  cuts:[],
  story:[
    ['Frederik II took over the manor of Hillerødsholm in 1560 and used it as a hunting lodge; his son Christian IV was born here in 1577. Christian had the old house pulled down and built the present palace between 1602 and about 1620, on three islands in the lake. From 1671 to 1848 its chapel served for the anointing of the absolute kings.','Friedrich II. übernahm 1560 das Gut Hillerødsholm und nutzte es als Jagdschloss; 1577 kam hier sein Sohn Christian IV. zur Welt. Christian ließ das alte Haus abreißen und baute zwischen 1602 und etwa 1620 das heutige Schloss auf drei Inseln im See. Von 1671 bis 1848 diente die Schlosskirche der Salbung der absoluten Könige.'],
    ['In the night of 17 December 1859, while Frederik VII and Countess Danner were staying here, fire broke out and destroyed almost all but the chapel and the Audience House. The palace was built up again and has been the Museum of National History since 1878.','In der Nacht des 17. Dezember 1859, als Friedrich VII. und Gräfin Danner hier wohnten, brach ein Feuer aus und zerstörte fast alles außer der Kirche und dem Audienzhaus. Das Schloss wurde wieder aufgebaut und ist seit 1878 das Nationalhistorische Museum.']
  ],
  themes:[],
  sources:[['lex.dk: Frederiksborg Slot','https://lex.dk/Frederiksborg_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Outlines and most heights of roofs and towers follow OpenStreetMap; the storeys were read by scale from a straight view of the garden front, windows and gables from photographs. Expected error of the heights: about one metre. The outer sides of the chapel wing and of the Princess Wing, the back of the outer houses and the south island are known only from afar, so their windows are evenly spaced. The garden is simplified. Inside there are no rooms.','Umrisse und die meisten Höhen von Dächern und Türmen folgen OpenStreetMap; die Stockwerke sind im Maßstab aus einer geraden Ansicht der Gartenseite abgelesen, Fenster und Giebel aus Fotos. Erwarteter Fehler der Höhen: etwa ein Meter. Die Außenseiten des Kirchenflügels und des Prinzessinnenflügels, die Rückseiten der äußeren Häuser und die Südinsel sind nur aus der Ferne bekannt, ihre Fenster sind daher gleichmäßig verteilt. Der Garten ist vereinfacht. Im Inneren gibt es keine Räume.'],
  land,build
}
