import {BRICK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/broholm.js'

// Broholm on Funen. Outlines from OpenStreetMap in metres around 10.72793 E, 55.13717 N. Heights and windows of the north and east sides from
// two photographs taken from the road, solved together with that plan. The court lies at -1, the lawn east of the house at -0.5.
const SEA=-3.2,MOAT=[[-35.1,-5.1],[-34.7,4.1],[-35.7,5.6],[-32.9,24.3],[-30.8,51.5],[-33,53.5],[-51.1,57.8],[-56.8,59.9],[-66.1,60.4],[-69.7,59.2],[-72.1,56.6],[-72,49.8],[-69.5,41.6],[-68.4,33.3],[-74.1,14.9],[-74.8,2.7],[-80.5,-3.5],[-81.8,-15.4],[-83.7,-18.4],[-92.8,-27],[-98.6,-35.1],[-104.2,-50.1],[-101.9,-66.1],[-99.5,-74.2],[-82.4,-88.7],[-72.9,-95.1],[-70.6,-117.5],[-72.3,-119.8],[-87.6,-120.7],[-116.5,-125.3],[-122.6,-123],[-124,-118.5],[-122.7,-114],[-109.1,-107],[-107.2,-101],[-108.9,-94.4],[-120.5,-78.2],[-119.7,-72.4],[-115.8,-66.9],[-114.7,-60.9],[-116.3,-57.3],[-119.8,-56.3],[-121.2,-53.4],[-122.1,-44.5],[-116.3,-22.7],[-97.3,1.9],[-97,10.1],[-99.8,22.3],[-110.4,21],[-110.7,30.3],[-100.8,33.4],[-100.7,38.1],[-98.2,43.9],[-99.4,50.4],[-97.2,79],[-93.2,88.3],[-87.2,93.2],[-49.7,99.7],[16.8,110.1],[33.9,109.3],[44.4,103.1],[65.2,66.4],[131.6,5.6],[129.4,-2.5],[108.6,-25.9],[83.3,-48.2],[28.3,-83.8],[7,-94.3],[-56.3,-114.8],[-61.3,-99.3],[-59.8,-92.7],[12,-81.3],[20.1,-77.4],[74,-38.7],[73.8,-37.1],[-3,-36.4],[-31.3,-37.5],[-34.6,-36.1],[-38.4,-30.7],[-37.2,-7.2]],
  ISLE=[[-19.4,46.9],[-20.3,43.8],[-21.7,23.3],[-24.7,18.4],[-24.3,16.1],[-24.4,8.4],[-29.9,3.9],[-30.2,-6],[-26.6,-10.4],[-27.2,-22.2],[-26.2,-23.3],[69.7,-24.9],[71,-20],[67.2,-4.7],[64.7,4.1],[57.9,17.3],[-16.3,48.4]],WOODS=[[[342,-616],[355,-640],[268,-640],[274,-624],[310,-607]],
  [[-486,-419],[-505,-424],[-477,-389],[-354,-391],[-376,-427],[-445,-394],[-470,-395]],
  [[421,-257],[483,-291],[526,-360],[605,-410],[640,-410],[640,-464],[616,-476],[596,-435],[532,-414],[503,-385],[471,-306],[439,-303],[347,-210],[286,-232],[265,-186],[280,-179],[288,-190],[333,-170]],
  [[143,-246],[175,-213],[198,-220],[250,-202],[262,-242],[168,-288]],
  [[492,39],[610,-84],[553,-56],[507,0]],
  [[44,103],[17,110],[-93,88],[-101,33],[-111,30],[-110,21],[-100,22],[-97,2],[-116,-23],[-122,-45],[-115,-61],[-121,-78],[-107,-101],[-124,-119],[-117,-125],[-71,-118],[-61,-134],[-77,-164],[-103,-180],[-124,-175],[-135,-185],[-180,-165],[-166,-142],[-282,-92],[-313,-62],[-344,79],[-123,54],[-104,93],[-16,144],[-3,197],[53,194],[70,204],[84,200],[96,181],[172,155],[150,29],[140,7],[132,6],[65,66]],
  [[-640,294],[-556,246],[-542,332],[-511,328],[-487,389],[-420,363],[-455,361],[-462,300],[-489,234],[-476,137],[-535,82],[-541,37],[-496,24],[-473,-34],[-519,-30],[-543,-39],[-640,-32]]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const near=(line,x,z,closed)=>Math.min(...line.map((a,i)=>{const b=line[i+1]||(closed?line[0]:a),ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));return Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z)}))
const wet=(x,z)=>within(MOAT,x,z)&&!within(ISLE,x,z),shore=(x,z)=>Math.min(near(MOAT,x,z,true),near(ISLE,x,z,true))
const YARD=[[13,-80.5],[20,-77],[74,-39],[74,-36.8],[-31,-38.2],[-36,-35],[-38.5,-31],[-30.8,51],[-56,59],[-71,57],[-68,33],[-75,3],[-82,-16],[-99,-36],[-103,-52],[-99,-74],[-73,-94],[-62,-92]]
const town=townOf(around)
export function land(x,z,natural){
  const r=Math.hypot(x,z),s=r<330?shore(x,z):99
  if(s<99&&wet(x,z))return mix(SEA-.2,SEA-1.6,soft(s,0,3))
  let y=mix(-.4,Math.max(SEA+1,Math.min(natural-(WOODS.some(w=>within(w,x,z))?7:1),24)),soft(r,120,330))
  if(within(ISLE,x,z))y=mix(-.5,-1,soft(-x,-24,-12))
  else if(within(YARD,x,z))y=mix(-.2,-.9,soft(Math.hypot(x-18,z+78),6,34))
  return mix(SEA+.1,y,soft(s,0,x>27&&within(ISLE,x,z)?7:3.4))
}
const RED='#bb8a74',GREY='#ab9486',ROSE='#c49580',FIRE='#bf7c62',SASH='#f0ede5',ROOF='#a0644c',VERGE='#8d5542',LEAD='#8d9aa2',LIME='#dcd8cd',GRANITE='#96918a',GRAVEL='#b3a894'

export function build(k,ground){
  const m=mason(k,{stone:RED,trim:LIME,roof:ROOF,metal:LEAD}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:'#a2614b',pale:LIME,copper:LEAD,tile:ROOF,iron:'#33363a'}),{put,stones}=fieldwork(k,m,n),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=(ink,draw)=>k.using({ink,kind:BRICK},draw),pt=([x,z],y)=>[x,y,z]
  /* Windows with white bars under a flat arch of brick; field: what fills the arch. */
  const win=(f,y,list,{h=1.55,w=1.1,rise=.16,field=RED,bars=[4,4,SASH],deep=.14}={})=>{loose(SASH,PLAIN,()=>{for(const u of list){if(w>.7)block(f,u-.05,u+.05,y,y+h,-deep+.09,-deep-.02);block(f,u-w/2,u+w/2,y+h*.6-.05,y+h*.6+.05,-deep+.09,-deep-.02)}});return n.bowed(f,y,list,{w,h,rise,field,arch:'#a55f49',thick:.24,rim:0,sill:false,frame:[SASH,.09],bars,deep})}
  const anchors=(f,list)=>loose('#3a3533',IRON,()=>{for(const [u,y] of list){block(f,u-.035,u+.035,y-.32,y+.32,.05);block(f,u-.16,u+.16,y-.04,y+.04,.05)}})
  const slit=(f,y,list)=>rows(f,[[y,list,{n:1,w:.24,h:.5,kind:'rect',over:false,sill:false,rim:0,deep:.3,back:'dark'}]])
  /* White cornice with small blocks under the eaves. */
  const cornice=(f,y,u0=0,u1=f.long)=>{k.using({ink:LIME,kind:PLAIN},()=>block(f,u0,u1,y,y+.16,.12));loose(LIME,PLAIN,()=>{for(let u=u0+.1;u<u1-.1;u+=.3)block(f,u,u+.15,y+.16,y+.28,.16)});k.using({ink:'#9a6552',kind:PLAIN},()=>block(f,u0,u1,y+.28,y+.4,.24))}
  const box=(x,z,w,d,y0,y1,ink=RED)=>{const g=EN.frame(0);g.x=x;g.z=z;brick(ink,()=>k.box(g,w,d,y0,y1));loose('#8f5b49',PLAIN,()=>{k.box(g,w+.22,d+.22,y1-.32,y1-.16);k.box(g,w+.14,d+.14,y1-.16,y1+.02)});loose('#2e2a28',PLAIN,()=>k.box(g,w-.3,d-.3,y1+.02,y1+.05))}
  const pin=(f,u,o,y,h=1.1)=>{const [x,z]=f.at(u,o);loose('#7c5b4d',PLAIN,()=>{k.cone(x,z,.17,.13,y,y+h*.32,6);k.cone(x,z,.09,.07,y+h*.32,y+h*.6,6);k.cone(x,z,.07,.17,y+h*.6,y+h*.76,6);k.cone(x,z,.17,.02,y+h*.76,y+h,6)})}
  const bands=(f,c,list)=>k.using({ink:'#8b6354',kind:PLAIN},()=>{for(const [y,h,t=.14,o=.12] of list)block(f,c-h,c+h,y,y+t,o,-.05)})
  /* A gable from half an outline [[half its width, height]], from the foot to the top. */
  const gable=(f,c,half,thick=.6)=>brick(GREY,()=>k.plate(f.frame(c,-thick/2+.03),[...half,...half.map(([u,y])=>[-u,y]).reverse()],[],thick))
  const pipe=(f,u,y0,y1)=>loose('#7b8287',PLAIN,()=>{const [x,z]=f.at(u,.14);k.cone(x,z,.06,.06,y0,y1,6)})
  /* A tiled roof over a face: deep metres behind it lies the other eaves; ends 0 is a gable, else metres of hip. */
  function tiled(f,u0,u1,deep,y,rise,{hip=[0,0],over=.4,ink=ROOF,verge=true}={}){
    const d=over*rise/(deep/2),e0=u0-(hip[0]?over:0),e1=u1+(hip[1]?over:0),a=n.at(f,e0,y-d,over),b=n.at(f,e1,y-d,over),c=n.at(f,e1,y-d,-deep-over),g=n.at(f,e0,y-d,-deep-over),r0=n.at(f,u0+hip[0],y+rise,-deep/2),r1=n.at(f,u1-hip[1],y+rise,-deep/2)
    k.using({ink,kind:TILES},()=>{put([a,b,r1,r0],[f.n[0],1,f.n[1]]);put([c,g,r0,r1],[-f.n[0],1,-f.n[1]]);if(hip[0])put([g,a,r0],[-f.d[0],1,-f.d[1]]);if(hip[1])put([b,c,r1],[f.d[0],1,f.d[1]])})
    loose(VERGE,PLAIN,()=>{for(const [p,q] of [[a,b],[c,g],...hip[0]?[[g,a]]:[],...hip[1]?[[b,c]]:[]])k.beam([p[0],p[1]-.1,p[2]],[q[0],q[1]-.1,q[2]],.16,.2);if(verge)for(const [i,p,q,r] of [[0,a,g,r0],[1,b,c,r1]])if(!hip[i])for(const s of [p,q])k.beam([s[0],s[1]-.04,s[2]],[r[0],r[1]-.04,r[2]],.14,.24)})
    loose('#a34a31',PLAIN,()=>{k.beam([r0[0],r0[1]+.05,r0[2]],[r1[0],r1[1]+.05,r1[2]],.3,.16);if(hip[0])for(const p of [a,g])k.beam([p[0],p[1]+.06,p[2]],[r0[0],r0[1]+.05,r0[2]],.26,.14);if(hip[1])for(const p of [b,c])k.beam([p[0],p[1]+.06,p[2]],[r1[0],r1[1]+.05,r1[2]],.26,.14)})
    // Courses of tiles, so that the slopes don't look like one sheet.
    loose('#ad5434',PLAIN,()=>{for(const [s,p,q] of [[1,a,b],[-1,g,c]])for(let i=1;i<9;i++){const t=i/9,at=(p,r)=>[mix(p[0],r[0],t)+f.n[0]*s*.02,mix(p[1],r[1],t)+.03,mix(p[2],r[2],t)+f.n[1]*s*.02];k.beam(at(p,r0),at(q,r1),.05,.03)}})
  }
  /* ---- The house of Otte Skeel ---- */
  const nw=[10.9,-14.3],sw=[11.9,13.5],se=[24.9,12.9],ne=[23.5,-14.9],EN=face(ne,nw),EE=face(se,ne),ES=face(sw,se),EW=face(nw,sw),EY=9.35,RISE=7.1
  story(['Main house of the 1640s','Haupthaus der 1640er Jahre'],['Otte Skeel, who owned Broholm from 1641 to 1644, and his widow Ide Lunge built the main house and the gate wing.','Otte Skeel, dem Broholm von 1641 bis 1644 gehörte, und seine Witwe Ide Lunge ließen das Haupthaus und den Torflügel errichten.'],()=>{
    const cellar=(f,l)=>win(f,-.32,l,{h:.36,w:.85,rise:.12,bars:[4,2,SASH]}),up=[2.7,6.4,12.4,18.6,21.9,25.5],low=[2.3,5.6,18.2,21.6,24.9],l=EW.long
    const op=[...win(EN,5.6,[2.98],{h:1.55,w:1.12}),...win(EN,5.45,[9.8],{h:1.6,w:1.12}),...win(EN,1.68,[2.95],{h:1.65,w:1.12}),...win(EN,1.55,[8.6],{h:1.6,w:1.12}),
      ...win(EE,5.85,up,{h:1.65,w:1,field:ROSE,bars:[4,4,SASH]}),...win(EE,1.6,low,{h:1.72,w:1,field:ROSE}),...cellar(EE,[2,5.4,10.7,17.6,21.4,24.8]),
      ...win(EW,5.85,[2.6,6,9.4,18.6,22,25.3],{h:1.65,w:1}),...win(EW,1.6,[2.6,6,9.4,18.6,22,25.3],{h:1.72,w:1}),...win(ES,5.6,[2.9,6.5,10],{h:1.6,w:1.1}),...win(ES,1.6,[2.9,6.5,10],{h:1.65,w:1.1})]
    brick(RED,()=>k.solid([nw,sw,se,ne],-1.8,EY,{under:false,openings:op}))
    // The east side carries what is left of a rosy wash.
    n.patches(EE,.3,EE.long-.3,-.3,8.8,260,op,{inks:['#cf9b85','#d6a893','#c8907a','#bb7f69']});n.patches(EN,.2,EN.long-.2,-.3,9,90,op,{inks:['#a8664f','#b57a63','#9e6350','#c08a74']})
    for(const f of [EE,EW])k.using({ink:'#9a6552',kind:PLAIN},()=>{block(f,-.05,f.long+.05,EY-.3,EY-.12,.1);block(f,-.05,f.long+.05,EY-.12,EY,.2)})
    anchors(EE,[[4.6,8.1],[9.3,8.1],[13.1,8.1],[16.9,8.1],[21.5,8.1],[27.1,8.1],[1.4,4.4],[2.4,4.4],[5.2,4.4]]);anchors(EN,[[4.2,8],[7.4,7.9],[.8,4.6],[7.5,4.4],[4.5,.9]]);pipe(EE,EE.long-.15,-.5,EY);pipe(EW,.4,-1,EY)
    loose('#8f8478',PLAIN,()=>{for(const f of [EN,EE,ES])block(f,0,f.long,-1.8,-.42,.05)})
    loose('#cdbba8',PLAIN,()=>n.sheet(EE,[[11.45,1.7],[12.45,1.7],...Array.from({length:7},(_,i)=>[11.95+Math.cos(i*Math.PI/6)*.5,3.15+Math.sin(i*Math.PI/6)*.35])],.03));loose('#a55f49',PLAIN,()=>arch(EE,11.95,3.1,3.12,.52,.2,.05,8))
    // Both gables: scrolls, cornices, blind windows, pinnacles and a chimney as the top.
    const C=EN.long/2,half=[[6.34,9.6],[6.4,10.65],[6.05,10.72],[5.75,10.95],[5.45,11.35],[5.2,11.9],[5.02,12.72],[5.2,12.76],[5.2,13.34],[4.75,13.42],[4.3,13.62],[3.8,13.95],[3.35,14.4],[3.05,15.05],[3,15.12],[3,15.74],[2.6,15.8],[2.15,16],[1.78,16.4],[1.5,17],[1.36,17.78],[1.58,17.84],[1.58,18.16],[.85,18.9]]
    for(const f of [EN,ES]){
      gable(f,C,half);cornice(f,9.18);bands(f,C,[[10.38,6.42],[10.62,6.5,.1,.18],[12.72,5.25],[13.22,5.3,.12,.18],[15.1,3.05],[15.62,3.1,.12,.18],[17.8,1.64,.14,.16]])
      for(const s of [-1,1]){pin(f,C+s*6.2,-.27,10.7);pin(f,C+s*4.98,-.27,13.34,1);pin(f,C+s*2.78,-.27,15.74,1)}
      const blind=(u,y,w,h)=>loose('#b7a896',PLAIN,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],...Array.from({length:7},(_,i)=>[u+Math.cos(i*Math.PI/6)*w/2,y+h-w*.3+Math.sin(i*Math.PI/6)*w*.3])],.045));blind(3.6,11.25,.75,.95);blind(8.9,11.25,.75,.95);blind(4.6,13.62,.68,.78);blind(8,13.62,.68,.78)
      loose(SASH,PLAIN,()=>{for(const u of [3.6,8.8])block(f,u-.5,u+.5,9.72,10.32,.05)});loose('#3d474d',GLASS,()=>{for(const u of [3.6,8.8])for(let i=0;i<4;i++)for(const y of [9.77,10.05])block(f,u-.44+i*.225,u-.24+i*.225,y,y+.22,.07)})
      loose('#7c5344',PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(f,C+s*1.6,18.14,.02),n.at(f,C,18.98,.02),.2,.62)});anchors(f,[[C,16.6]]);const [x,z]=f.at(C-.05,-.45);box(x,z,1.7,.95,18.4,20,'#96705f')
    }
    tiled(EE,.35,EE.long-.35,EN.long,EY,RISE,{verge:false,over:.32})
    {const q=(u,o)=>EE.at(u,-EN.long/2+o);const [a,b]=[q(5.6,.3),q(22.3,-.6)];box(...a,1.1,.9,14.8,17.6);box(...b,1.2,1,14.6,17.8);const c=q(9,.4);box(...c,.8,.7,15,17)}
  })
  story(['Stair tower','Treppenturm'],['The round stair tower stands in the court before the main house. A dome of lead with an open lantern covers it.','Der runde Treppenturm steht im Hof vor dem Haupthaus. Ihn deckt eine Bleihaube mit offener Laterne.'],()=>{
    const x=10.2,z=-.2,R=2.02,small={n:1,w:.7,h:1.1,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.08],bars:[3,3,SASH],deep:.14}
    brick(RED,()=>n.round(x,z,R,-1.8,15,[[270,[[2.4,small],[6,small],[9.6,small],[13.4,{...small,h:.95,kind:'round'}],[-1,{n:1,w:1.15,h:2.3,kind:'round',over:false,sill:false,rim:0,deep:.3,back:'door'}]]],[0,[[13.4,{...small,h:.95,kind:'round'}]]],[45,[[13.4,{...small,h:.95,kind:'round'}]]]],{n:28}))
    k.using({ink:'#96604e',kind:PLAIN},()=>{k.cone(x,z,R+.06,R+.2,14.7,15,28);k.cone(x,z,R+.2,R+.2,15,15.14,28)})
    n.turned(x,z,[[2.3,15.12],[2.2,15.3],[1.98,16.1],[1.75,16.7],[1.3,17.3],[1.02,17.75],[.98,18]],{n:24,ink:LEAD,seams:12});k.using({ink:'#a7b1b7',kind:PLAIN},()=>{for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.cos(a)*.8,z+Math.sin(a)*.8,.1,.1,18,19.3,6)}k.cone(x,z,.98,.98,17.95,18.08,16)});loose('#4a555c',PLAIN,()=>k.cone(x,z,.42,.42,18,19.3,10))
    n.turned(x,z,[[1.08,19.25],[1.1,19.4],[1.02,19.95],[.78,20.5],[.38,20.95],[.12,21.3],[.09,21.7]],{n:20,ink:LEAD,seams:10});loose('#3b4045',IRON,()=>{k.cone(x,z,.05,.03,21.6,25.1,6);k.beam([x-.5,24.3,z],[x+.5,24.3,z],.06);k.beam([x-.26,23.2,z],[x+.26,23.2,z],.05);k.cone(x,z,.03,.2,21.75,21.95,8);k.cone(x,z,.2,.03,21.95,22.15,8)})
  })
  /* ---- Gate wing ---- */
  const NF=face([10.6,-20.3],[-13.8,-19.1]),NS=face([-13.2,-13.1],[10.1,-14.3]),NE=face([10.9,-14.3],[10.6,-20.3]),NW=6.05
  story(['Gate wing','Torflügel'],['The gate wing was built together with the main house. Its passage leads from the moat into the court, under a gable of its own.','Der Torflügel entstand zusammen mit dem Haupthaus. Seine Durchfahrt führt vom Graben in den Hof, darüber sitzt ein eigener Giebel.'],()=>{
    const gate=f=>[f.at(f===NF?9.6:NS.long-9.3),-1,'segment',2.9,2.75,.6,'open'],plain={h:1.4,w:.86,bars:[2,4,SASH]},o=[...win(NF,3.15,[1.85,5,14.1,17.2,20.1],plain),...win(NF,3.15,[8.4,10.7],{h:1.05,w:.95}),...win(NF,-.05,[1.9,5,14.1,17.3,20.4],{h:.85,w:.92,rise:.1,bars:[4,3,SASH]}),...slit(NF,5.35,[1.85,5.05,14.15,17.35,20]),gate(NF),
      ...win(NS,3.15,[2.4,5.6,8.8,12,18.6,21.4],plain),...win(NS,-.05,[2.4,5.6,8.8,18.6,21.4],{h:.95,w:.92,rise:.1,bars:[4,3,SASH]}),gate(NS),...win(NE,3.25,[4],{h:1.3,w:.95}),...win(NE,-.05,[4.2],{h:.8,w:.9,rise:.1})]
    brick(RED,()=>k.solid([[10.6,-20.3],[-14.4,-19.1],[-14.4,-13.05],[10.4,-14.3]],-1.8,NW,{under:false,openings:o}))
    n.patches(NF,.2,24,.5,5.9,120,o,{inks:['#a8664f','#b8836d','#9e6350','#c1907b']});k.using({ink:GRANITE,kind:RUBBLE},()=>{for(const [a,b] of [[0,8.1],[11.1,NF.long]])k.solid([NF.at(a,.05),NF.at(b,.05),NF.at(b,-.05),NF.at(a,-.05)],-1.8,-.12)});loose('#a55f49',PLAIN,()=>{arch(NF,9.6,-1,.62,1.5,.32,.08,10)})
    cornice(NF,NW-.05);cornice(NE,NW-.05);cornice(NS,NW-.05);tiled(NF,.05,24.4,6,NW+.3,1.55,{over:.15,verge:false})
    brick(RED,()=>k.polygon([pt(NE.at(0),6),pt(NE.at(NE.long),6),pt(NE.at(NE.long),6.4),pt(NE.at(NE.long/2),7.86),pt(NE.at(0),6.4)]))
    // Four small anchors and the arms over the passage, and the gable with its roof.
    loose('#33302e',IRON,()=>{for(const u of [8.6,9.25,9.95,10.6])block(NF,u-.03,u+.03,5.3,5.72,.05)});loose('#4f7fae',PLAIN,()=>block(NF,9.42,9.82,2.3,2.8,.09));loose('#d9b04a',PLAIN,()=>block(NF,9.44,9.8,2.8,2.95,.1))
    const c=9.7,h=[[2.5,6.35],[2.5,8.1],[2.2,8.16],[1.85,8.35],[1.6,8.75],[1.42,9.3],[1.55,9.34],[1.55,9.75],[1.2,9.85],[.92,10.15],[.72,10.7],[.62,11.3],[.72,11.34],[.72,11.5],[.3,11.9],[0.02,12]];gable(NF,c,h,.5);bands(NF,c,[[6.62,2.52],[7.2,2.55,.14,.16],[7.95,2.58,.14,.16],[9.36,1.6,.13,.12],[11.3,.8,.12,.14]])
    loose('#3a3431',PLAIN,()=>{for(const u of [8.6,10.8])block(NF,u-.1,u+.1,6.76,7.15,.05);n.sheet(NF,[[c-.18,8.35],[c+.18,8.35],...Array.from({length:7},(_,i)=>[c+Math.cos(i*.5236)*.18,8.85+Math.sin(i*.5236)*.18])],.05)});for(const s of [-1,1])pin(NF,c+s*2.3,-.22,8.12,.7)
    const G=face(NF.at(c+2.4,-.3),NF.at(c+2.4,-6)),gs=NF.at(c,-6);brick(RED,()=>k.polygon([pt(NF.at(c+2.4,-6),6.3),pt(NF.at(c-2.4,-6),6.3),[gs[0],10.55,gs[1]]]));tiled(G,0,5.95,4.8,7.1,3.4,{over:.12})
    // The small stair turret in the corner by the main house.
    {const x=11.9,z=-16.1,ring=Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [x+Math.cos(a)*1.62,z+Math.sin(a)*1.62]});brick(FIRE,()=>k.solid(ring,-1.8,4.2,{under:false}));k.using({ink:ROOF,kind:TILES},()=>{for(let i=0;i<8;i++){const a=ring[i],b=ring[(i+1)%8],g=q=>[x+(q[0]-x)*1.14,4.15,z+(q[1]-z)*1.14];put([g(a),g(b),[10.9,7,-14.5]],[0,1,0])}});loose('#9a6552',PLAIN,()=>{for(let i=0;i<8;i++){const f=face(ring[i],ring[(i+1)%8]);block(f,0,f.long,4,4.16,.12)}});loose('#d9d5ca',PLAIN,()=>block(face([13.4,-15.5],[13.4,-16.7]),.3,.9,2.1,2.8,.03))}
  })
  /* ---- Corner tower of 1895 ---- */
  const te=[-13.9,-21],tw=[-23.4,-20.5],ts=[-23,-12.8],tb=[-13.5,-13.2],TN=face(te,tw),TW=face(tw,ts),TS=face(ts,tb),TE=face(tb,te)
  story(['Corner tower of 1895','Eckturm von 1895'],['The tower with battlements at the corner dates from 1895.','Der Turm mit Zinnen an der Ecke stammt von 1895.'],()=>{
    const s={h:1.3,w:.86,bars:[2,4,SASH],field:FIRE},o=[...win(TN,6.5,[2.4,7.1],s),...win(TN,3.85,[2.3,4.7,7.1],s),...win(TN,1.05,[2.25,4.65,7.1],{...s,h:1.2}),...win(TN,-1,[2.3,5.1,7.1],{h:.6,w:.75,rise:.1,bars:[2,2,SASH],field:FIRE}),...win(TW,6.5,[2.2,5.6],s),...win(TW,3.85,[2.2,5.6],s),...win(TW,1.05,[2.2,5.6],s)]
    brick(FIRE,()=>k.solid([te,tw,ts,tb],-3,9.75,{under:false,openings:o}));for(const f of [TN,TW,TS,TE]){const c=Math.round(f.long/1.6),e=f.long/c;brick(FIRE,()=>{for(let i=0;i<c;i++)k.solid([f.at(i*e+(i?.22:0)),f.at((i+1)*e-(i<c-1?.22:0)),f.at((i+1)*e-(i<c-1?.22:0),-.42),f.at(i*e+(i?.22:0),-.42)],9.75,10.25,{under:false})});loose('#7f5647',PLAIN,()=>{block(f,-.05,f.long+.05,9.68,9.76,.07,-.46);for(let i=0;i<c;i++)block(f,i*e+(i?.18:-.04),(i+1)*e-(i<c-1?.18:-.04),10.25,10.33,.05,-.46)})}
    const [px,pz]=[-17.6,-17.4];loose('#e9e7e0',PLAIN,()=>k.cone(px,pz,.09,.05,9.7,17.4,6));for(const s of [1,-1])loose(s>0?'#f1efe8':'#5f8db5',PLAIN,()=>put([[px,17.2,pz],[px-.5,16.85,pz+1.6],[px-.4,16.5,pz+1.5],[px,16.2,pz]],[s,0,0]))
  })
  /* ---- West and south wings ---- */
  const wing=(name,text,a,b,deep,eave,rise,{front=[],back=[],ink=RED,ends=true}={})=>story(name,text,()=>{
    const f=face(a,b),g=face(f.at(f.long,-deep),f.at(0,-deep)),s={h:1.35,w:.95},o=[...front.length?[...win(f,3.1,front,s),...win(f,.1,front,{...s,h:1.25})]:[],...back.length?[...win(g,3.1,back,s),...win(g,.1,back,{...s,h:1.25})]:[]]
    brick(ink,()=>{k.solid([a,b,f.at(f.long,-deep),f.at(0,-deep)],-3,eave,{under:false,openings:o});if(ends)for(const [p,q] of [[b,f.at(f.long,-deep)],[f.at(0,-deep),a]]){const e=face(p,q);k.polygon([pt(p,eave),pt(q,eave),pt(e.at(e.long/2),eave+rise)])}});for(const e of [f,g])cornice(e,eave-.42);tiled(f,0,f.long,deep,eave,rise,{over:.25})
  })
  wing(['West wing','Westflügel'],['The west wing closes the court between the corner tower and the south wing.','Der Westflügel schließt den Hof zwischen Eckturm und Südflügel.'],[-23,-12.9],[-21.6,16.4],9.8,5.9,4.4,{front:[2.4,5.6,8.8,16,19.4,22.8,26.4],back:[4,7.2,10.4,13.6,16.8,20,23.2]})
  wing(['South wing of 1905','Südflügel von 1905'],['The south wing dates from 1905.','Der Südflügel stammt von 1905.'],[-11.6,22.9],[13.8,21.7],8.2,5.6,4.3,{front:[2.6,5.9,9.2,12.7,16.2,19.5,22.8],back:[3.6,6.8,10,13.2,16.4,19.6]})
  {const [x,z]=[-17,3];box(x,z,1,.8,9,11.4);box(1.4,18,1,.8,8.6,11)}

  /* ---- Museum of antiquities in the garden ---- */
  story(['Museum of Frederik Sehested','Museum Frederik Sehesteds'],['The archaeologist Frederik Sehested owned Broholm from 1839 to 1882. He built this museum for the ancient finds of the neighbourhood.','Der Archäologe Frederik Sehested besaß Broholm von 1839 bis 1882. Er baute dieses Museum für die Altertumsfunde der Umgebung.'],()=>{
    const arm=(p,q,wide)=>{const f=face(p,q),L=face(f.at(0,wide/2),f.at(f.long,wide/2)),R=face(f.at(f.long,-wide/2),f.at(0,-wide/2)),E=face(f.at(f.long,wide/2),f.at(f.long,-wide/2)),us=[f.long*.42,f.long*.74],o=[L,R].flatMap(g=>win(g,.35,g===L?us:us.map(u=>f.long-u),{h:1.5,w:.9}));brick('#b57b62',()=>{k.solid([L.at(0),L.at(L.long),R.at(0),R.at(R.long)],-1.8,2.9,{under:false,openings:[...o,...win(E,.35,[wide/2],{h:1.6,w:1.1})]});k.polygon([pt(E.at(0),2.9),pt(E.at(E.long),2.9),pt(E.at(E.long/2),5.7)])});tiled(L,0,L.long,wide,2.9,2.8,{over:.3})}
    arm([-12.2,37],[-16.6,30.5],5.5);arm([-12.2,37],[-16.4,44.2],5.3);arm([-12.2,37],[-4.8,37.6],5.4)
  })

  /* ---- Outer gate, walls, bridges, moat ---- */
  const O=face([20.3,-77.2],[15,-79.75])
  story(['Gate at the road','Tor an der Straße'],['Battlements crown the brick gate at the road, above a frieze of round arches on corbels.','Zinnen krönen das Backsteintor an der Straße, darunter läuft ein Fries aus Rundbögen auf Konsolen.'],()=>{
    const c=O.long/2,g=-.2,T=1.25,back=face(O.at(O.long,-T),O.at(0,-T)),hole=f=>[f.at(c),g,'segment',2.8,3.4,.62,'open'];brick('#a98370',()=>{k.solid([O.at(0),O.at(O.long),O.at(O.long,-T),O.at(0,-T)],-3.4,g+4.3,{under:false,openings:[hole(O),hole(back)]});k.solid([O.at(-.1,.16),O.at(O.long+.1,.16),O.at(O.long+.1,-T-.16),O.at(-.1,-T-.16)],g+4.1,g+4.75);for(const [a,b,h] of [[-.1,.68,.42],[1.05,1.75,.42],[2.12,3.78,.62],[4.15,4.85,.42],[5.2,6,.42]])k.solid([O.at(a,.16),O.at(b,.16),O.at(b,-T-.16),O.at(a,-T-.16)],g+4.75,g+4.75+h,{under:false})})
    loose('#6f5a50',PLAIN,()=>{for(const [a,b,h] of [[-.1,.68,.42],[1.05,1.75,.42],[2.12,3.78,.62],[4.15,4.85,.42],[5.2,6,.42]])block(O,a-.05,b+.05,g+4.75+h,g+4.84+h,.22,-T-.22);for(const [a,b] of [[.68,1.05],[1.75,2.12],[3.78,4.15],[4.85,5.2]])block(O,a,b,g+4.72,g+4.78,.2,-T-.2)})
    for(const f of [O,back]){n.arches(f,0,f.long,g+3.55,{every:.53,rise:.24,out:.16,thick:.12,foot:.3,ink:'#96705f'});loose('#8f6351',PLAIN,()=>arch(f,c,g+1.9,g+2.05,1.42,.28,.05,14))}
    loose('#2f62ad',PLAIN,()=>block(O,4.72,5.02,g+1.45,g+1.85,.05));loose(GRANITE,PLAIN,()=>{for(const u of [c-1.35,c+1.35]){const [x,z]=O.at(u,.25);k.cone(x,z,.17,.1,g-.1,g+.45,6)}})
    // Walls of brick on granite along the moat, with tiles on top.
    const fence=(a,b,y0,y1,top,{t=.55,foot=-1.2}={})=>{const f=face(a,b),q=[f.at(0),f.at(f.long),f.at(f.long,-t),f.at(0,-t)];if(top-foot>.2)brick('#ab7d69',()=>k.solid(q,Math.max(y0,foot),top,{under:false}));if(foot>y0){k.using({ink:GRANITE,kind:RUBBLE},()=>k.solid([f.at(0,.06),f.at(f.long,.06),f.at(f.long,-t-.06),f.at(0,-t-.06)],y0,foot));stones(f,y0,foot-.1,{many:.9,big:.9,lean:()=>.06})}k.using({ink:'#8a5442',kind:TILES},()=>{for(const e of [1,-1])put([n.at(f,0,top-.06,e>0?.14:-t-.14),n.at(f,f.long,top-.06,e>0?.14:-t-.14),n.at(f,f.long,top+.2,-t/2),n.at(f,0,top+.2,-t/2)],[e*f.n[0],1,e*f.n[1]])});if(foot>-2)n.patches(f,.2,f.long-.2,foot+.1,top-.15,Math.round(f.long*3),[],{inks:['#b17f6b','#b39a6d','#a8715d','#b98e7b']});return f}
    fence([36.2,-65.6],[20.2,-77.1],-4.2,0,.72);fence([15,-79.7],[12,-81],-4.2,0,.72);fence([12,-81],[-60,-93],-4.2,0,.72)
    fence([26.6,-37.6],[36.2,-65.6],-3.6,0,.95,{foot:-.85});for(const [i,h] of [[0,1.35],[1,1.75],[2,2.1]]){const f=face([26.6,-37.6],[36.2,-65.6]),u=f.long-2.6+i*.87;brick('#ab7d69',()=>k.solid([f.at(u,.02),f.at(u+.87,.02),f.at(u+.87,-.57),f.at(u,-.57)],.6,h,{under:false}));loose('#8a5442',PLAIN,()=>block(f,u-.04,u+.91,h,h+.1,.08,-.63))}
    // Shore of the island before the gate wing.
    fence([27,-23.9],[22.2,-23.8],-4,0,.95,{foot:-.4,t:.7});k.using({ink:GRANITE,kind:RUBBLE},()=>{for(const [a,b] of [[[22.2,-23.8],[3,-23.6]],[[-2.4,-23.5],[-26.2,-23.2]],[[-26.8,-22.4],[-26.8,-10.6]]]){const f=face(a,b);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.6),f.at(0,-.6)],-4,-.45)}});loose('#c9c4ba',RUBBLE,()=>{for(let x=28;x<60;x+=.55)k.cone(x,-24.1+k.roll()*.3,.3,.2,-.8,-.25-k.roll()*.2,6,{under:false})})
    // The wall with an arch by the farm yard, under climbing leaves.
    {const f=face([-33,-41.2],[-58,-38.4]);brick('#ab7d69',()=>{k.solid([f.at(0),f.at(2.4),f.at(2.4,-.5),f.at(0,-.5)],-1.6,1.9,{under:false});k.solid([f.at(5.2),f.at(f.long),f.at(f.long,-.5),f.at(5.2,-.5)],-1.6,1.5,{under:false})});loose('#a0705d',PLAIN,()=>{arch(f,3.8,-1,.8,1.4,.45,.03,12);arch(face(f.at(f.long,-.5),f.at(0,-.5)),f.long-3.8,-1,.8,1.4,.45,.03,12)});for(let i=0;i<34;i++){const [x,z]=f.at(6+k.roll()*14,-.25+(k.roll()-.5)*.9),y=.6+k.roll()*1.3,r=.6+k.roll()*.6;loose(['#6f8a34','#7f9a3c','#5f7a30'][i%3],LEAVES,()=>{k.cone(x,z,r*.6,r,y-r*.5,y,6);k.cone(x,z,r,0,y,y+r*.7,6)})}}
  })
  // Stone posts with iron chains, and bridges.
  const chain=(path,every=2.3,h=.95,sq=.13)=>{const P=[];path.slice(1).forEach((p,i)=>{const f=face(path[i],p),c=Math.max(1,Math.round(f.long/every));for(let j=i?1:0;j<=c;j++)P.push(f.at(f.long*j/c))});const y=([x,z])=>Math.max(wet(x,z)?-.75:-9,ground(x,z));loose('#a9a59c',PLAIN,()=>{for(const p of P){const v=y(p);k.cone(...p,sq*1.25,sq,v-.3,v+h,5)}});loose('#7a4a35',IRON,()=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],[u,v]=[y(a)+h*.86,y(b)+h*.86],q=t=>[mix(a[0],b[0],t),mix(u,v,t)-Math.sin(t*Math.PI)*.34,mix(a[1],b[1],t)];for(let j=0;j<5;j++)k.beam(q(j/5),q((j+1)/5),.055)}})}
  const bridge=(a,b,wide,y0,y1)=>{const f=face(a,b),l=f.long,s=wide/2,h=t=>mix(y0,y1,t);k.using({ink:GRANITE,kind:RUBBLE},()=>{for(const u of [0,l*.5-.45,l-.9])k.solid([f.at(u,s),f.at(u+.9,s),f.at(u+.9,-s),f.at(u,-s)],-5,Math.min(y0,y1)-.35,{under:false});k.solid([f.at(-.4,s),f.at(l+.4,s),f.at(l+.4,-s),f.at(-.4,-s)],Math.min(y0,y1)-.4,Math.min(y0,y1)-.04)});loose(GRAVEL,EARTH,()=>put([n.at(f,-1.2,y0+.05,s-.3),n.at(f,l+1.2,y1+.05,s-.3),n.at(f,l+1.2,y1+.05,-s+.3),n.at(f,-1.2,y0+.05,-s+.3)],[0,1,0]));loose('#b5b0a6',PLAIN,()=>{for(const e of [1,-1])k.beam(n.at(f,-.4,y0+.08,e*(s-.17)),n.at(f,l+.4,y1+.08,e*(s-.17)),.34,.26)});for(const e of [1,-1]){const P=Array.from({length:Math.round(l/1.5)+1},(_,i)=>i/Math.round(l/1.5));loose('#b5b0a6',PLAIN,()=>{for(const t of P){const [x,z]=f.at(l*t,e*(s-.17));k.cone(x,z,.17,.13,h(t),h(t)+1.05,5)}});loose('#7a4a35',IRON,()=>{for(let i=1;i<P.length;i++)for(const r of [.95,.5])for(let j=0;j<4;j++){const q=v=>{const t=mix(P[i-1],P[i],v);return n.at(f,l*t,h(t)+r-Math.sin(v*Math.PI)*.2,e*(s-.17))};k.beam(q(j/4),q((j+1)/4),.055)}})}}
  story(['Bridges over the moat','Brücken über den Graben'],['Water still surrounds the main buildings, as it did in the first layout of the manor.','Wasser umgibt die Hauptgebäude noch immer, wie in der ersten Anlage des Guts.'],()=>{bridge([21.7,-87.4],[17.9,-79.2],4.6,-.1,-.2);bridge([-.6,-37.3],[.5,-22.8],4.8,-.85,-.95);bridge([-35.4,-.4],[-29.4,-.8],2.6,-.8,-.9)})
  chain([[-35.8,-5.1],[-37.7,-7.2],[-38.8,-25.8],[-38.7,-31.5],[-36.7,-34.9],[-33.2,-37.9],[-28.2,-38.9],[-3.9,-38.2]],3.4);chain([[3.5,-38],[24,-38.2]],3.2);chain([[-29.6,-5.6],[-25.9,-10.1],[-25.9,-21.8]],3);chain([[30,-88.2],[62,-67]],6.4,.95,.2);chain([[13,-91.4],[-24,-103.4]],6.4,.95,.2);chain([[-9.5,-10],[-9.8,8]],2.6,.8)
  const strip=(path,wide,ink=GRAVEL,lift=.12)=>loose(ink,ink===GRAVEL?EARTH:PAVING,()=>path.slice(1).forEach((p,i)=>{const f=face(path[i],p),c=Math.max(1,Math.round(f.long/3));for(let j=0;j<c;j++){const q=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+lift,z]};put([q(f.long*j/c-.4,wide/2),q(f.long*(j+1)/c+.4,wide/2),q(f.long*(j+1)/c+.4,-wide/2),q(f.long*j/c-.4,-wide/2)],[0,1,0])}}))
  const WAYS=[[[17.5,-79],[13.3,-70.2],[8,-59.5],[0,-52.3],[-9.9,-47.5],[-27.2,-45],[-36.4,-45.4],[-48.8,-48.6],[-56.3,-55.8],[-61,-63.7],[-64.1,-74.9],[-64,-82.1]],[[-36.4,-45.4],[-39.5,-36],[-42,-14],[-45.3,14.4]],[[-42.7,-.3],[-35.5,-.4]],[[2,-51],[-.4,-38]],[[.5,-24.5],[.8,-19]]];WAYS.forEach((w,i)=>strip(w,[4.4,3.6,2,5,4][i]));strip([[15,-68],[-1,-42],[-26,-41.6]],6,GRAVEL,.1)
  loose('#a79c8a',PAVING,()=>k.quad([-13,-.93,14.4],[11.7,-.93,13.4],[10.8,-.93,-14.2],[-13.2,-.93,-13.1],[[-13,14],[12,13],[11,-14],[-13,-13]]));loose('#82994d',PLAIN,()=>put(Array.from({length:20},(_,i)=>[-2+Math.cos(i*.3142)*6,-.88,1+Math.sin(i*.3142)*7]),[0,1,0]))
  for(const [x,z] of [[-4.2,-21.8],[4.8,-22]])loose('#3f4448',IRON,()=>{const y=ground(x,z);k.cone(x,z,.07,.05,y,y+3,6);k.cone(x,z,.14,.2,y+3,y+3.45,6);k.cone(x,z,.24,.02,y+3.45,y+3.7,6)})
  const heap=['#5c7a36','#668640','#52702f','#5f7f38','#728a44'],free=(x,z)=>!wet(x,z)&&!within(ISLE,x,z),onWay=(x,z,w=3.6)=>WAYS.some(l=>near(l,x,z)<w)||Math.abs((x-60)*.594-(z+72)*.804)<6&&x>-160&&x<160,oak=(x,z,h,ink,kind='round')=>{if(free(x,z)&&shore(x,z)>2&&!town.houses.some(q=>within(q.rings[0],x,z)||Math.hypot(q.rings[0][0][0]-x,q.rings[0][0][1]-z)<7))tree(x,z,{h,kind,ink:ink||heap[Math.floor(k.roll()*5)]})}
  const great=(x,z,h)=>{const y=ground(x,z)-.2,ink=['#557233','#5f7d3a','#4c682f'];loose('#5b4a39',WOOD,()=>{k.cone(x,z,h*.035,h*.024,y,y+h*.42,7);for(let i=0;i<4;i++){const a=i*1.57+k.roll();k.beam([x,y+h*.24,z],[x+Math.cos(a)*h*.16,y+h*.46,z+Math.sin(a)*h*.16],h*.022)}})
    for(let i=0;i<26;i++){const t=i/25,a=i*2.4+k.roll()*.6,d=h*(i<10?.27:i<20?.21:.07)*(.8+k.roll()*.35),v=y+h*(i<10?.33+k.roll()*.12:i<20?.5+k.roll()*.14:.7+k.roll()*.12),r=h*(.12+k.roll()*.04),c=[x+Math.cos(a)*d,z+Math.sin(a)*d],w=[k.roll()*.12+.9,k.roll()*.25+.6];loose(ink[i%3],LEAVES,()=>{k.cone(...c,r*.5,r,v-r*.75,v-r*.05,7,{under:false});k.cone(...c,r,r*w[1],v-r*.05,v+r*.55,7,{under:false});k.cone(...c,r*w[1],0,v+r*.55,v+r*w[0],7,{under:false})})}}
  for(const [x,z,h] of [[-62,-32,15],[-74,-44,16],[-82,-58,15],[-52,-70,14],[-84,-70,13],[-50,24,12],[-58,46,14],[40,14,13],[-46,-86,12]])great(x,z,h);tree(27.8,-20,{h:1.2,kind:'bush',ink:heap[1]});for(let i=0;i<14;i++)tree(26.4+k.roll()*2,-12+i*1.9,{h:.5+k.roll()*.4,kind:'bush',ink:heap[i%5]})
  for(let i=0,c=0;i<500&&c<45;i++){const x=-300+k.roll()*600,z=-300+k.roll()*600;if(within(YARD,x,z)||onWay(x,z,6)||WOODS.some(w=>within(w,x,z))||Math.hypot(x,z)<105)continue;c++;oak(x,z,10+k.roll()*8,undefined,['round','round','crown'][i%3])}
  for(const [x,z,t] of [[1,-30,170],[2.2,-29.6,185],[-6,4,60],[17.4,-74,150],[40,-8,250],[41,-7.4,240],[-14,-44,100]])person(x,z,t,{coat:['#4b5a70','#8a6b52','#5d6b52','#7a4a48'][t%4]})

  /* ---- Woods as a roof of leaves over their real outlines, with whole trees along the edge ---- */
  const rough=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},Q=13,cells=new Set();for(let i=-50;i<50;i++)for(let j=-50;j<50;j++){const x=(i+.5)*Q,z=(j+.5)*Q;if(WOODS.some(r=>within(r,x,z))&&free(x,z)&&shore(x,z)>5&&Math.hypot(x,z)>235)cells.add(i+','+j)}
  const inside=(i,j)=>[[0,0],[-1,0],[0,-1],[-1,-1]].every(([a,b])=>cells.has((i+a)+','+(j+b))),crown=(i,j)=>{const x=(i+(rough(i,j)-.5)*.7)*Q,z=(j+(rough(j,i)-.5)*.7)*Q;return [x,ground(x,z)+(inside(i,j)?(10+rough(i+9,j)*7)*mix(1,.15,soft(Math.hypot(x,z),500,660)):1.5),z]}
  for(const [q,ink] of ['#5a7538','#66803d','#4f6a34','#728a44'].entries())loose(ink,LEAVES,()=>{for(const c of cells){const [i,j]=c.split(',').map(Number);if(Math.floor(rough(i*3,j*7)*4)!==q)continue;const [a,b,d,e]=[crown(i,j),crown(i,j+1),crown(i+1,j+1),crown(i+1,j)];put([a,b,d],[0,1,0]);put([a,d,e],[0,1,0])}})
  WOODS.forEach(r=>r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]);for(let u=5;u<f.long;u+=12+k.roll()*9){const [x,z]=f.at(u,(k.roll()-.5)*8);if(Math.hypot(x,z)<620&&free(x,z)&&shore(x,z)>3)tree(x,z,{h:13+k.roll()*6,kind:k.roll()<.7?'crown':'round',ink:['#5a7538','#66803d','#4f6a34'][i%3]})}}))
  WOODS.forEach(r=>{for(let x=-235;x<235;x+=9)for(let z=-235;z<235;z+=9){const X=x+k.roll()*7,Z=z+k.roll()*7;if(Math.hypot(X,Z)<238&&within(r,X,Z)&&shore(X,Z)>3&&Math.hypot(X,Z)>40&&!onWay(X,Z,2))oak(X,Z,13+k.roll()*7,undefined,k.roll()<.45?'crown':'round')}})
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA-6,clear:(x,z)=>within(ISLE,x,z)||wet(x,z),tree,trees:60,street:'#85827c',ground:'#8f9a68',roofs:[['#a35a40',TILES],['#9d5b44',TILES]],walls:['#d9d2c2','#b97a5e','#c9a48c']})
  // The road past the castle.
  strip([[-60,-160],[104.2,-38.5],[119.4,-25.4],[132.4,-11.1],[155,21.4]],6.4,'#74736f',.14)
}

export const castle={
  id:'broholm',name:['Broholm Castle','Schloss Broholm'],place:['Denmark','Dänemark'],spot:[10.72793,55.13717],zero:44,dem:'broholm',usual:2025,seed:1642,reach:215,sea:{y:SEA,ink:'#46585a'},
  soil:{uGrass:'#759446',uDry:'#8a9a50',uSoil:'#82765a',uRock:'#7f7768',uTree:'#4a6030'},sun:[62,34],air:['#86b1d6','#dfe7ea'],haze:.00014,fade:[540,980],fields:.55,farthest:580,
  stages:[[2025,['Today','Heute'],['The red brick manor on its island, as it stands today.','Das Herrenhaus aus rotem Backstein auf seiner Insel, wie es heute steht.']]],
  home:[[4,4,-10],32,22,112],cover:[[3,5,-9],30,19,86],table:[2,-3,42,28],mini:{view:[[2,5,1],30,28,96],foot:-2},
  sights:[
    [['From the road','Von der Straße'],[8,5,-20],37,1,60],[['Gate at the road','Tor an der Straße'],[16,3,-74],15,2,22],[['North gable','Nordgiebel'],[16,9,-15],12,4,34],[['Gate wing and bridge','Torflügel und Brücke'],[0,3.6,-20],6,7,30],
    [['East side','Ostseite'],[24,6,-1],78,5,36],[['Castle court','Schlosshof'],[7,5,0],262,14,20],[['Corner tower','Eckturm'],[-17,4,-18],340,6,30],[['Castle and moats from the air','Schloss und Gräben aus der Luft'],[-6,0,-12],24,36,215]
  ],
  cuts:[],
  story:[
    ['The name Broholm is recorded in 1326 and means islands joined by a bridge. The manor then belonged to Absalon Jonsen of the Ulfeldt family.','Der Name Broholm ist 1326 überliefert und bedeutet Inseln, die eine Brücke verbindet. Das Gut gehörte damals Absalon Jonsen aus dem Geschlecht Ulfeldt.'],
    ['Otte Skeel owned Broholm from 1641 to 1644. He and his widow Ide Lunge built the main house with its round stair tower and the unusual gate wing.','Otte Skeel gehörte Broholm von 1641 bis 1644. Er und seine Witwe Ide Lunge ließen das Haupthaus mit dem runden Treppenturm und den eigenwilligen Torflügel errichten.'],
    ['From 1839 G. F. Hetsch rebuilt the house in the Gothic style. The archaeologist Frederik Sehested, its owner until 1882, set up a museum in the garden for the ancient finds of the neighbourhood.','Ab 1839 baute G. F. Hetsch das Haus im gotischen Stil um. Der Archäologe Frederik Sehested, dem es bis 1882 gehörte, richtete im Garten ein Museum für die Altertumsfunde der Umgebung ein.'],
    ['The corner tower followed in 1895 and the south wing in 1905. Restorations in the 1920s and 1950s gave the castle back much of its original look.','1895 kam der Eckturm hinzu, 1905 der Südflügel. Restaurierungen in den 1920er und 1950er Jahren gaben dem Schloss viel von seinem ursprünglichen Aussehen zurück.'],
    ['The farm buildings on the rest of the island burned down in 1953. The manor has passed down in the families Skeel and Sehested since 1641. Today it hosts meetings, parties and overnight guests.','Die Wirtschaftsgebäude auf dem übrigen Teil der Insel brannten 1953 ab. Seit 1641 wird das Gut in den Familien Skeel und Sehested vererbt. Heute dient es für Tagungen, Feste und Übernachtungen.']
  ],
  themes:[],
  sources:[['Lex, the Danish national encyclopedia: Broholm (Danish)','https://lex.dk/Broholm'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The buildings, the moats and the ways follow the outlines in OpenStreetMap. Heights, gables and windows of the north and east sides come from two photographs taken from the road, solved together with that plan, so they should be right to about half a metre. No free photograph was found of the court, the south side, the west wing and the museum. They are drawn after the plan in the manner of the visible sides, so their windows and heights are an estimate. The farm buildings are simplified, and most single trees are placed freely. The rooms inside are not shown.','Gebäude, Gräben und Wege folgen den Umrissen in OpenStreetMap. Höhen, Giebel und Fenster der Nord- und der Ostseite stammen aus zwei Fotografien von der Straße aus, die zusammen mit diesem Grundriss ausgewertet wurden, und dürften auf etwa einen halben Meter stimmen. Von Hof, Südseite, Westflügel und Museum fand sich keine freie Fotografie. Sie sind nach dem Grundriss in der Art der sichtbaren Seiten gezeichnet, ihre Fenster und Höhen sind also geschätzt. Die Wirtschaftsgebäude sind vereinfacht, und die meisten einzelnen Bäume sind frei gesetzt. Die Innenräume sind nicht gezeigt.'],
  land,build
}
