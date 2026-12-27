import {arc,ASHLAR,BRICK,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {drum,face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'

// Sønderborg. Outlines from OpenStreetMap in metres around 9.7838 E, 54.9069 N. Heights fitted to four photographs with the corners of the
// plan, windows from photographs of the fronts. Level 0 is the ground at the gate, about 3 m above the sound.
const SEA=-3,EAVES=12.9,RIDGE=19.5
const coast=[[29.2,-586.6],[42.1,-589.1],[102.4,-424.8],[105.1,-295.9],[94.6,-189.5],[57.3,-91.1],[47.7,-83],[-24.4,-70.8],[-23.9,-68.5],[-44.6,-64.1],[-42.1,-52.8],[-61.4,-41.9],[-74.3,-26],[-78.5,-15.7],[-78.5,-6],[-77.6,27.7],[-57,58.6],[-14.8,95.2],[63.2,149.1],[97.7,169.4],[105.8,177.8],[109.1,203.3],[105.6,218.5],[77,246.6],[79,252.4],[94.4,250],[121,255.3],[169.2,269.4],[281.7,313.4],[448.9,452.1],[567.3,564.2]]
const isle=[...coast,[700,700],[700,-700],[-26.6,-700]]
const west=[[-700,-700],[-700,629.4],[-545.9,510.7],[-422.5,405.4],[-352.9,352.5],[-342.3,334.9],[-281.5,298.3],[-252.5,285.8],[-253,262.2],[-222.3,227.4],[-193.9,235.5],[-220.6,213.4],[-220.6,191.9],[-205.3,154.5],[-198.5,142.6],[-221.9,142.4],[-237.3,105.9],[-245.7,61.8],[-264.1,29.6],[-268.2,-12.7],[-254.3,-44.2],[-189.8,-106.8],[-188.5,-140.6],[-171.7,-182.6],[-153.2,-223.4],[-116.5,-317.9],[-98.9,-373.2],[-89.9,-439.3],[-105.4,-471.1],[-179.3,-602.4],[-245.2,-700]]
const inner=[[92,-46],[90,-38],[92,-12],[94,14],[95.5,40],[96,66]],opposite=[[114,-54],[107,-38],[104.5,-12],[103.5,14],[105,40],[106,66]],moat=[...inner,...[...opposite].reverse()]
const far=(path,x,z,closed)=>{let d=1e9;for(let i=0;i<path.length-(closed?0:1);i++){const [ax,az]=path[i],[bx,bz]=path[(i+1)%path.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  const d=Math.hypot(x,z)
  if(d>640)return natural<.6+SEA?-6+Math.min(0,natural-SEA):natural
  const here=within(isle,x,z)
  if(!here&&!within(west,x,z))return SEA-.4-Math.min(4,Math.min(far(isle,x,z,true),far(west,x,z,true))*.35)
  if(!here)return Math.max(natural,SEA+.9)
  const shore=far(coast,x,z),quay=z<-38&&x<80?-1.25:-.75,near=quay+(0-quay)*soft(shore,14,34);let y=near+(Math.max(natural,-1)-near)*soft(d,150,300)
  // The dry moat before the rampart wall in the east.
  if(within(moat,x,z))return Math.min(y,-2.7)
  if(x>60&&x<96&&z>-46&&z<70&&far(inner,x,z)<20)y=Math.max(y,.55*soft(20-far(inner,x,z),0,9))
  if(z>66&&z<96&&x>84&&x<114)y=Math.min(y,-2.7+2.7*soft(z,68,92))
  return Math.max(y,SEA+.5)
}
const RED='#b28a7a',YELLOW='#b9997b',TILE='#b8765f',FRAME='#c9ced2',PLASTER='#c9c0b0',ZINC='#a9b0b3',DARK='#4b4a49'

export function build(k,ground){
  const m=mason(k,{stone:RED,trim:RED,roof:DARK,metal:'#3a3b3a'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:RED,tile:TILE}),p=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const NW=[-28.2,-29.1],K=[-22.7,8],SW=[-14,35.4],SE=[48.5,34.4],NE=[33.5,-28.6],outer=[NW,K,SW,SE,NE]
  const cNW=[-11.5,-15.7],cNE=[26.9,-15.2],cSE=[35.7,21.6],cSW=[-5.6,21.2],court=[cNW,cNE,cSE,cSW]
  const W1=face(NW,K),W2=face(K,SW),S=face(SW,SE),E=face(SE,NE),N=face(NE,NW),cN=face(cNW,cNE),cE=face(cNE,cSE),cS=face(cSE,cSW),cW=face(cSW,cNW)
  const rNW=[-19.8,-22.4],rSW=[-9.8,28.3],rSE=[42.1,28],rNE=[30.2,-21.9],rK=[rNW[0]+(rSW[0]-rNW[0])*.567,rNW[1]+(rSW[1]-rNW[1])*.567]
  const TOP=9.85,MID=5.75,H=2.45,BIG=1.72
  /* A window of the years around 1720: two wings with small panes in a pale frame, a board over it. */
  const win=(f,y,list,{w=BIG,h=H,b=4,back='pane'}={})=>list.flatMap(u=>{
    loose(FRAME,PLAIN,()=>{block(f,u-w/2-.2,u+w/2+.2,y+h+.1,y+h+.2,.17);block(f,u-w/2-.12,u+w/2+.12,y-.12,y,.12);block(f,u-.07,u+.07,y,y+h,-.02,-.16);if(b>2)block(f,u-w/2,u+w/2,y+h*.5-.06,y+h*.5+.06,-.02,-.16)})
    return rows(f,[[y,[u],{n:1,w,h,kind:'rect',over:false,sill:false,rim:0,frame:[FRAME,.12],bars:[4,b,FRAME],deep:.18,back}]])
  })
  /* A window that was walled up: a shallow field with plaster, or of brick. */
  const blind=(f,y,list,{w=BIG,h=H,ink=PLASTER,kind=PLAIN}={})=>list.flatMap(u=>{loose(ink,kind,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],-.1));return [[f.at(u),y,'rect',w,h,.12,'stone']]})
  const small=(f,y,list,{w=.95,h=1.15}={})=>{loose(DARK,IRON,()=>{for(const u of list){for(const q of [-.25,0,.25])block(f,u+q*w-.025,u+q*w+.025,y,y+h,-.06,-.1);for(const q of [.33,.66])block(f,u-w/2,u+w/2,y+h*q-.025,y+h*q+.025,-.06,-.1)}});return list.map(u=>[f.at(u),y,'rect',w,h,.5,'dark'])}
  /* Yellow brick between the windows, where the wall was mended: strips from u0 to u1 that leave the openings free. */
  const patch=(f,u0,u1,y0,y1,free=[],w=BIG+.3)=>loose(YELLOW,BRICK,()=>{
    const c=Math.max(1,Math.round((y1-y0)/.32)),e=(y1-y0)/c,near=free.filter(u=>u>u0-w&&u<u1+w)
    for(let i=0;i<c;i++){
      let a=u0+k.roll()*1.1;const end=u1-k.roll()*1.1,strip=(p,q)=>{for(;q-p>.1;){const r=Math.min(q,p+2+k.roll()*5);if(k.roll()<.8)n.sheet(f,[[p,y0+i*e],[r,y0+i*e],[r,y0+(i+1)*e],[p,y0+(i+1)*e]],.012);p=r}}
      for(const u of near){strip(a,Math.min(end,u-w/2));a=Math.max(a,u+w/2)}strip(a,end)
    }
  })
  const ties=(f,list,y)=>loose('#2f2c2a',IRON,()=>{for(const u of list)block(f,u-.035,u+.035,y,y+1.05,.05,-.02)})

  const w1=[7.1,16.8,21.7,26.6,31.4,35.9],w2=[4.5,9.4,14.5,19.6,24.8],s1=[5.5,9.7,13.8,18.4,22.8,26.3,30.4,34.7,39,43.4,47.6,51.9,56.8]
  const e1=[4.8,10,15,20.1,24,28,32,36.1,39.9,43.8,47.6,52,56.5,60.9],n1=[3.9,8.5,13,17.3,21.4,25.4,29.4,33.3,37.2,41.1,44.9,48.6,52.3,55.8],GATE=36.6
  const wb=[2.3,6.1,9.9,13.8,17.7,21.5,25.3,29.1],cw=[2,7.2,12.3,17.2,21.9,26.5,31],nb=[2.9,5.8,9,12.3,15.8,20.3,25.1,30.1].map(u=>u+1.2),eb=[4.6,8.6,12.2,16.1,20.3,24.4,28.5,32.3],sb=[2.2,6.6,10.9,15.3,19.3,28,32.2,36.4,40]
  /* ---- The four wings ---- */
  story(['Four wings','Vier Flügel'],['The walls of the castle of the 13th and 14th centuries still stand in these plain fronts. Hercules von Oberberg made them a palace of the Renaissance in the 1550s, with gables and spires. They were taken off from 1718 to 1720, when all windows were set in even rows.','In diesen schlichten Fronten stecken noch die Mauern der Burg des 13. und 14. Jahrhunderts. Hercules von Oberberg machte daraus in den 1550er Jahren ein Renaissanceschloss mit Giebeln und Türmen. Beides verschwand von 1718 bis 1720, als alle Fenster gleichmäßig gereiht wurden.'],()=>{
    const open=[
      ...win(W1,TOP,w1),...win(W1,MID,w1),...blind(W1,TOP-.1,[12],{h:2.7,ink:RED,kind:BRICK}),...blind(W1,MID-.1,[12],{h:2.7,ink:RED,kind:BRICK}),...small(W1,2.05,[7.1,16.9,21.8,26.6,31.4,35.9]),...blind(W1,2.05,[12],{w:1,h:1.2,ink:RED,kind:BRICK}),
      ...win(W2,TOP,w2),...win(W2,MID,w2.slice(0,4)),...blind(W2,MID-.1,[24.8],{h:2.7,ink:YELLOW,kind:BRICK}),...small(W2,2.05,[4.5,9.4,14.6,24]),[W2.at(19.3),.05,'rect',1.5,2.1,.5,'door'],
      ...win(S,TOP,s1),...win(S,MID,s1),...small(S,2.3,s1,{w:.7,h:1.3}),
      ...win(E,TOP,e1),...win(E,MID,e1.slice(1)),...blind(E,MID,[4.8],{ink:YELLOW,kind:BRICK}),...blind(E,2.9,e1.filter(u=>u!==36.1).concat(33.9).map(u=>u===32?30.6:u),{w:1.2,h:1.7}),[E.at(GATE),.02,'round',3.1,3.55,1,'dark'],
      ...win(N,TOP,n1.filter((_,i)=>i!==11)),...blind(N,TOP,[n1[11]]),...win(N,MID,n1.filter((_,i)=>![5,7,11,13].includes(i))),...blind(N,MID-.1,[n1[5],n1[7],n1[11]],{h:2.6}),
      ...blind(N,2.05,[n1[0],n1[4],n1[5],n1[6],n1[7],n1[8]],{w:1.05,h:1.35}),...small(N,2.05,[n1[1],n1[2],n1[9],n1[10],n1[11],n1[12]].map((u,i)=>u+(i===4?.3:0)),{w:.95,h:1.25}),...blind(N,.1,[18.9],{w:1.7,h:3.1,ink:RED,kind:BRICK}).map(o=>[o[0],o[1],'pointed',...o.slice(3)])]
    const yard=[
      ...win(cW,TOP,cw),...win(cW,MID,cw),...win(cW,1.35,[cw[1],cw[2],cw[4],cw[5]]),...win(cW,2.65,[cw[0],cw[3],cw[6]],{h:1.05,b:2}),...[cw[0],cw[3],cw[6]].map(u=>[cW.at(u),.05,'round',1.25,2.05,.6,'door']),...[24.6,28.7].map(u=>[cW.at(u),.08,'round',.7,.5,.4,'dark']),
      ...win(cN,TOP,nb),...win(cN,MID,[0,2,4,5,6,7].map(i=>nb[i])),...blind(cN,MID,[nb[1],nb[3]],{ink:RED,kind:BRICK}),...win(cN,1.35,[0,1,3,5,6,7].map(i=>nb[i])),...win(cN,2.65,[nb[4]],{h:1.05,b:2}),[cN.at(nb[4]),.05,'round',1.2,2.05,.6,'door'],[cN.at(nb[2]),1.05,'rect',1.35,2.75,.6,'door'],...[5.6,28.8].map(u=>[cN.at(u),.08,'round',.7,.5,.4,'dark']),
      ...win(cE,TOP,eb),...win(cE,MID,eb),...win(cE,1.35,[1,2,4,5,6].map(i=>eb[i])),...win(cE,2.65,[eb[0],eb[7]],{h:1.05,b:2}),...[eb[0],eb[7]].map(u=>[cE.at(u),.05,'round',1.25,2.05,.6,'door']),[cE.at(eb[3]),.02,'round',4,3.7,1,'dark'],...[10.4,13.4].map(u=>[cE.at(u),.08,'round',.7,.5,.4,'dark']),
      ...win(cS,TOP,sb),...win(cS,MID,sb),...win(cS,1.35,[1,2,3,4,5,6].map(i=>sb[i])),...win(cS,2.65,[sb[0],sb[7]],{h:1.05,b:2}),...[sb[0],sb[7]].map(u=>[cS.at(u),.05,'round',1.25,2.05,.6,'door'])]
    k.using({ink:RED,kind:BRICK},()=>k.solid(outer,-2.2,EAVES,{holes:[court],openings:open,yard,under:false}))
    // Cornice of bricks set out one over the other.
    const faces=[[W1,0,W1.long],[W2,0,W2.long],[S,0,S.long],[E,0,E.long],[N,0,N.long],[cN,0,cN.long],[cE,0,cE.long],[cS,0,cS.long],[cW,0,cW.long]]
    loose(RED,PLAIN,()=>{for(const [f,a,b] of faces){block(f,a,b,EAVES-.42,EAVES-.27,.07);block(f,a,b,EAVES-.27,EAVES-.12,.14);block(f,a,b,EAVES-.12,EAVES,.21)}})
    // Yellow bricks where the walls were mended.
    patch(W2,2,26.2,8.35,9.5);patch(W2,0,26.2,MID-.3,8.35,w2);patch(W2,0,12,3.4,5.1);patch(W1,27.6,W1.long,MID-.3,8.35,w1);patch(W1,25,W1.long,3.5,5,[]);patch(W2,12.5,26.2,.1,1.9,[19.3],1.7)
    patch(E,.1,9,2.5,2.75);patch(E,.1,3.6,.2,12);patch(E,6.3,14,8.4,9.4);patch(E,12,31,4.8,5.45);patch(E,17,30,8.45,9.45);patch(E,38,60,4.75,5.5);patch(E,58,64.6,8.5,9.5);patch(E,11,30,.3,1.5)
    patch(N,24,31,4.6,5.4);patch(N,30.5,54,4.4,5.5);patch(N,34.5,53,.3,1.85);patch(N,30.5,56,8.4,9.6);patch(N,38,53,MID-.2,8.3,n1.slice(8))
    for(const [f,l] of [[E,e1],[S,s1],[N,n1]]){ties(f,l.filter((_,i)=>i%3===1).map(u=>u+1.9),4.2);ties(f,l.filter((_,i)=>i%3===2).map(u=>u-2),8.5)}ties(W2,[2,12,22.2],8.6);ties(W1,[9.4,24.2,33.6],8.6);ties(cW,[4.6,14.8,24.2],8.5);ties(cN,[8.7,19,28.6],4.3);ties(cE,[6.6,14.2,22.4],8.5)
    // Granite boulders at the foot of the south front, from the first castle.
    loose('#8f8c86',RUBBLE,()=>{for(let i=0;i<40;i++){const u=4.8+(i%20)+k.roll()*.3,y=i<20?-.3:.65+k.roll()*.1;if(i>=20&&k.roll()<.25)continue;block(S,u,u+.85,y,y+.8,.09)}})
    loose('#57534f',IRON,()=>{for(const [f,u] of [[cW,4.5],[cW,28.8],[cN,8.4],[cN,28],[cE,6.3],[N,24.2]])block(f,u-.06,u+.06,.1,12.6,.16,.04)})
    // The old round window and the arch of a gate in the north front.
    loose(RED,PLAIN,()=>{arch(N,23.4,7.2,7.2,.55,.2,.05,14,0,360)})
  })
  /* ---- Roof ---- */
  story(['Roof of tiles','Ziegeldach'],['One hipped roof runs round the whole square since the rebuilding of 1718 to 1720. The gables and spires of the Renaissance were taken down for it.','Seit dem Umbau von 1718 bis 1720 läuft ein einziges Walmdach um das ganze Viereck. Dafür wurden die Giebel und Türme der Renaissance abgetragen.'],()=>{
    const out=grow(outer,.42),inn=grow(court,-.42),R=[rNW,rK,rSW,rSE,rNE],P=([x,z],y)=>[x,y,z],low=EAVES-.28
    k.using({ink:TILE,kind:TILES},()=>{
      for(let i=0;i<5;i++){const j=(i+1)%5;k.quad(P(out[i],low),P(out[j],low),P(R[j],RIDGE),P(R[i],RIDGE))}
      const r=[rNW,rNE,rSE,rSW];for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(P(inn[i],low),P(inn[j],low),P(r[j],RIDGE),P(r[i],RIDGE))}
    })
    loose('#8f5a49',PLAIN,()=>{
      for(const [q,g] of [[out,outer],[inn,court]])for(let i=0;i<q.length;i++){const j=(i+1)%q.length;k.quad(P(q[i],low-.16),P(q[j],low-.16),P(q[j],low),P(q[i],low));k.quad(P(g[i],low-.12),P(g[j],low-.12),P(q[j],low-.16),P(q[i],low-.16))}
      for(let i=0;i<5;i++){k.beam(P(R[i],RIDGE+.06),P(R[(i+1)%5],RIDGE+.06),.34,.24);if(i!==1)k.beam(P(out[i],low+.06),P(R[i],RIDGE+.06),.3,.22)}
    })
    // Chimneys on the ridge with a collar and a flat head, lead at their foot.
    const chimney=(a,b,list,w=1.75)=>{const f=face(a,b);for(const u of list){const g=f.frame(u);k.using({ink:RED,kind:BRICK},()=>{k.box(g,1.35,w,RIDGE-1.1,RIDGE+2.05);k.box(g,1.62,w+.27,RIDGE+2.05,RIDGE+2.32)});loose(RED,PLAIN,()=>{k.box(g,1.5,w+.15,RIDGE+1.85,RIDGE+2.05);k.box(g,1.5,w+.15,RIDGE+.75,RIDGE+.88)});loose('#8f9a9c',PLAIN,()=>k.box(g,1.65,w+.3,RIDGE-.55,RIDGE-.28));loose('#2a2522',PLAIN,()=>k.box(g,1,w-.35,RIDGE+2.3,RIDGE+2.36))}}
    chimney(rNW,rSW,[2.1,11.2,21.6,31.1,36.9,46.6]);chimney(rSW,rSE,[7.3,16.3,24.2,33.2,42.3]);chimney(rSE,rNE,[10,18.3,31,37.5]);chimney(rNE,rNW,[11,42])
    // Dormers: a dark wooden front under a small tiled saddle.
    const dormer=(f,u,deep,{w=1.35,h=1.35,up=1}={})=>{
      const slope=(RIDGE-low)/(deep+.42),y=low+up,o=.42-up/slope,back=o-(h+.75)/slope,A=(v,q,s)=>n.at(f,u+v,q,s),e=w/2+.28
      loose('#4e4038',WOOD,()=>{k.quad(A(-w/2,y,o),A(w/2,y,o),A(w/2,y+h,o),A(-w/2,y+h,o));k.polygon([A(-w/2,y+h,o),A(w/2,y+h,o),A(0,y+h+.75,o)]);const b=o-h/slope;k.polygon([A(-w/2,y+h,o),A(-w/2,y+h,b),A(-w/2,y,o)]);k.polygon([A(w/2,y,o),A(w/2,y+h,b),A(w/2,y+h,o)])})
      loose(TILE,TILES,()=>{const q=o+.25,b=o-h/slope;k.quad(A(-e,y+h-.12,q),A(0,y+h+.85,q),A(0,y+h+.85,back-.2),A(-e,y+h-.12,b));k.quad(A(0,y+h+.85,q),A(e,y+h-.12,q),A(e,y+h-.12,b),A(0,y+h+.85,back-.2))})
      loose('#4e4038',WOOD,()=>{for(const s of [-1,1])k.beam(A(s*e,y+h-.14,o+.25),A(0,y+h+.82,o+.25),.12,.16)})
      loose('#39424a',GLASS,()=>n.sheet(f,[[u-w*.36,y+.15],[u+w*.36,y+.15],[u+w*.36,y+h-.1],[u-w*.36,y+h-.1]],o+.03));loose(FRAME,PLAIN,()=>{for(const q of [0,1])block(f,u-w*.36+q*w*.72-.04,u-w*.36+q*w*.72+.04,y+.15,y+h-.1,o+.07,o);block(f,u-.03,u+.03,y+.15,y+h-.1,o+.07,o);for(const q of [.35,.7])block(f,u-w*.36,u+w*.36,y+h*q-.025,y+h*q+.025,o+.07,o)})
    }
    dormer(E,15.6,4.75);dormer(E,51.6,4.75);dormer(W1,17,7.7);dormer(W2,14.6,7.6);dormer(cW,cw[3],7.6,{w:1.7,h:2.1,up:.5})
  })

  /* ---- The round tower ---- */
  story(['North-west tower','Nordwestturm'],['The corner towers were pulled down in the 1750s. Only the two lower storeys of this one were left. The others are only marked in the grass.','Die Ecktürme wurden in den 1750er Jahren abgebrochen. Nur von diesem blieben die zwei unteren Geschosse stehen. Die übrigen sind nur noch im Gras markiert.'],()=>{
    const {roll}=k,x=-27.6,z=-28.5,r=4.5,hole={n:1,w:.55,h:.6,kind:'rect',over:false,sill:false,back:'dark',deep:.6}
    k.using({ink:RED,kind:BRICK},()=>n.round(x,z,r,-2.2,7.2,[[8,[[6,hole]]],[70,[[6,hole],[3.4,hole]]],[196,[[5.3,hole]]],[330,[[6,hole]]],[262,[[5.6,hole]]]],{n:40}))
    loose(YELLOW,BRICK,()=>{const ring=arc(x,z,r,0,360,40);for(const [a,b] of [[.6,.9],[.9,1.2],[1.2,1.5],[1.9,2.1],[2.1,2.3],[2.9,3.2],[4,4.25],[4.25,4.5],[5.1,5.3],[6.1,6.3]])for(let q=roll()*4;q<27;){const e=Math.min(27.9,q+2+roll()*6);k.band(ring,q,e,-.1,.02,a,b);q=e+roll()*3}})
    loose(RED,PLAIN,()=>{k.cone(x,z,r+.05,r+.12,6.75,6.95,40);k.cone(x,z,r+.12,r+.24,6.95,7.2,40)});k.using({ink:TILE,kind:TILES},()=>k.cone(x,z,r+.5,.05,7.05,12.55,40))
    loose('#8f5a49',PLAIN,()=>{for(let i=0;i<20;i++){const a=i/20*6.2832;k.beam([x+Math.sin(a)*(r+.45),7.18,z-Math.cos(a)*(r+.45)],[x+Math.sin(a)*.3,12.3,z-Math.cos(a)*.3],.12,.1)}})
  })
  /* ---- Stair towers in the court ---- */
  const steps=(x,z,list,belts,clock)=>{
    const a=2.65,R=a/Math.cos(Math.PI/8),T=15.8,f=b=>side(x,z,a,b,2.1),ring=q=>arc(x,z,q/Math.cos(Math.PI/8),22.5,382.5,8),o={n:1,w:.85,h:1.35,kind:'round',over:true,frame:0,bars:[2,3,DARK],sill:false,deep:.3}
    k.using({ink:RED,kind:BRICK},()=>k.solid(ring(a),-1,T,{openings:list.flatMap(([b,ys,d])=>[...rows(f(b),ys.map(y=>[y,[1.05],o])),...d?[[f(b).at(1.05),.04,'round',d,d>1.3?2.35:2.1,.4,'door']]:[],...[[f(b).at(1.05),T-1.15,'rect',.32,.55,.4,'dark']]])}))
    loose(RED,PLAIN,()=>{for(const y of belts){k.band(ring(a),0,1e3,-.05,.1,y,y+.22);k.band(ring(a),0,1e3,-.05,.05,y-.12,y)}k.band(ring(a),0,1e3,-.05,.1,T-.36,T-.18);k.band(ring(a),0,1e3,-.05,.2,T-.18,T)
      for(const [b,ys] of list)for(const y of ys)arch(f(b),1.05,y,y+1.35-.42,.62,.12,.05,8)})
    n.turned(x,z,[[a+.45,T-.03],[a+.4,T+.12],[1.55,T+1.55],[.55,T+2.75],[.12,T+3.35],[.06,T+3.6]],{n:8,ink:ZINC,turn:22.5,seams:8});n.vane(x,z,T+3.5,2.6)
    if(clock){const g=f(clock),s=.72;loose('#2c4a7c',PLAIN,()=>block(g,1.05-s,1.05+s,11.7,13.14,.12));loose('#d9b95c',PLAIN,()=>{for(let i=0;i<12;i++){const t=i/12*6.2832;k.beam(n.at(g,1.05+Math.cos(t)*.45,12.42+Math.sin(t)*.45,.15),n.at(g,1.05+Math.cos(t)*.62,12.42+Math.sin(t)*.62,.15),.07)}k.beam(n.at(g,1.05,12.42,.17),n.at(g,1.4,12.8,.17),.06);k.beam(n.at(g,1.05,12.42,.17),n.at(g,.95,11.95,.17),.07)});n.knob(...g.at(1.05,.1),13.1,.7)}
  }
  story(['Stair towers','Treppentürme'],['Three stair towers of the Renaissance stand in the court, the southern one half within the wing. Their spires became low roofs of sheet metal.','Drei Treppentürme der Renaissance stehen im Hof, der südliche steckt halb im Flügel. Ihre Spitzen wichen flachen Dächern aus Blech.'],()=>{
    steps(-9.4,-14.1,[[135,[4.1,7.8],1.35],[180,[4.1,7.9,11.9]],[90,[3.3,7.1,11.1],1]],[5.7,10.35],135)
    steps(25.4,-13.1,[[225,[4.4,8.6,12.6],1.35],[180,[3.5,7.4,11.4]],[270,[5.1,8.9,12.9]]],[6.6,11.3]);steps(11.6,19.6,[[0,[7.8,13],1.35],[45,[6.6,11.4]],[315,[4.4,9]]],[6.95])
  })
  /* ---- Gate ---- */
  story(['Gate','Tor'],['The only way into the court leads through the east wing. Christian II, once king of Denmark, Norway and Sweden, came here as a prisoner in 1532 and stayed until 1549.','Der einzige Weg in den Hof führt durch den Ostflügel. Christian II., einst König von Dänemark, Norwegen und Schweden, kam 1532 als Gefangener hierher und blieb bis 1549.'],()=>{
    loose(RED,PLAIN,()=>{arch(E,GATE,.02,2.02,1.6,.32,.1,16);arch(E,GATE,1.4,2.02,2.02,.16,.16,16);arch(cE,eb[3],.02,1.72,2.02,.3,.08,16)})
    const d=GATE-1.55;loose('#3d3b38',WOOD,()=>{for(const q of [d+.1,GATE+1.4])block(E,q,q+.08,.05,2.6,-.3,-.9)})
    loose('#33302d',WOOD,()=>{for(const u of [-6.6,-4.2,2.9,4.9])block(E,GATE+u,GATE+u+1.05,1.05,2.5,.16)});loose('#8fa3ad',PLAIN,()=>{for(const u of [-6.6,-4.2,2.9,4.9])block(E,GATE+u+.13,GATE+u+.92,1.2,2.35,.19)})
    loose('#e6e4de',PLAIN,()=>{for(const u of [-4,4.4])k.cone(...E.at(GATE+u,1.4),.08,.05,-.1,8,8)})
    const [ax,az]=E.at(GATE-3.1,3.4),[bx,bz]=E.at(GATE+3.2,3.4),gun={wood:'#34463c',barrel:'#2f3331'};n.gun(ax,az,E.turn-90,0,gun);n.gun(bx,bz,E.turn-90,0,gun)
    const [cx,cz]=cW.at(cw[3]-1.7,2.3),[ex,ez]=cW.at(cw[3]+1.7,2.3);n.gun(cx,cz,cW.turn-60,.03,gun);n.gun(ex,ez,cW.turn-120,.03,gun)
  })
  grounds(k,ground,{m,n,p,story,E,N,cN,nb,outer,court})
}

const TOWN=[[152,-77,14,13,55,8],[183,-12,25,17,91,8],[153,-130,18,5,122,5],[204,-56,24,16,39,9],[146,-153,32,10,37,7],[192,-112,15,14,104,8],[188,-143,12,8,118,6],[199,-129,16,10,28,8],[-242,-79,11,7,100,5],[256,25,15,10,99,7],[250,60,10,10,147,6],[243,-86,13,9,29,5],[262,-61,17,12,113,7],[265,54,20,10,11,8],[148,-228,9,8,1,6],[264,-72,24,9,131,7],[-257,-95,8,8,104,5],[282,27,18,13,95,8],[-273,-82,14,9,102,5],[166,-232,16,12,1,7],[283,-35,21,17,99,8],[-265,-109,21,9,105,6],[-284,-39,14,11,16,6],[-281,-64,21,13,17,5],[-290,24,16,10,84,6],[280,-77,42,13,134,9],[-287,52,16,10,92,6],[-294,-1,33,17,8,4],[-280,96,17,15,0,6],[227,208,17,10,131,6],[170,-259,19,12,95,4],[255,181,15,12,109,7],[306,71,14,9,8,7],[200,-244,20,8,112,5]]
function grounds(k,ground,{m,n,p,story,E,N,cN,nb,outer,court}){
  const {loose,block}=m,{person,tree,banner,boat}=p,{roll}=k,flat=(ring,ink,y,kind=PAVING)=>loose(ink,kind,()=>k.lid(ring,y)),u=(ink,kind,draw)=>k.using({ink,kind},draw)
  const road=(path,w,ink='#b3a994',up=.1)=>{for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]),c=Math.max(1,Math.round(f.long/3));loose(ink,PAVING,()=>{for(let j=0;j<c;j++){const a=f.long*j/c-(j?0:w*.2),b=f.long*(j+1)/c+(j===c-1?w*.2:0),q=[[a,w/2],[b,w/2],[b,-w/2],[a,-w/2]].map(([s,o])=>{const [x,z]=f.at(s,o);return [x,ground(x,z)+up+i*.004,z]});k.quad(...q)}})}}
  /* ---- Court: cobbles with lines of slabs towards the doors ---- */
  flat(court,'#9f9a90',.03);const g=[29.5,1];for(const [x,z] of [[-7.8,4],[-7,16],[-8,-9]]){const f=face(g,[x,z]);flat([f.at(1,.35),f.at(f.long-1,.35),f.at(f.long-1,-.35),f.at(1,-.35)],'#b5afa3',.05)}
  loose('#a9a397',ASHLAR,()=>{const c=nb[2];for(let i=0;i<5;i++)block(cN,c-1.1-i*.32,c+1.1+i*.32,0,1-i*.2,.9+i*.32,-.05)});loose('#35332f',IRON,()=>{for(const s of [-1,1]){k.beam(n.at(cN,nb[2]+s*1.05,1.9,.9),n.at(cN,nb[2]+s*2.3,.95,1.9),.05);for(const [a,b,o] of [[1.05,.9,.9],[2.3,0,1.9]])k.beam(n.at(cN,nb[2]+s*a,b,o),n.at(cN,nb[2]+s*a,b+1,o),.05)}})
  loose('#5a4a3a',WOOD,()=>{for(const q of [21.5,24.8]){block(cN,q,q+2.2,.4,.5,.75,.25);for(const s of [.2,1.9])block(cN,q+s,q+s+.1,0,.4,.7,.3)}})
  /* ---- Forecourt, moat, rampart wall and bridge ---- */
  const yard=[[38,-26.5],[48.9,24.7],[52.1,26.9],[55.3,34],[80.2,33.5],[81.6,-24.3],[77.1,-28.7],[70.9,-31],[56.6,-30.5]];flat(yard,'#b9ae99',.1);road([[80,14],[93,14]],5);road([[41,-30],[34,-62]],4)
  loose('#a8a197',PLAIN,()=>{for(let i=0;i<15;i++){const [x,z]=E.at(3+i*4.2,17.5);k.cone(x,z,.65,.35,0,.62,7)}})
  story(['Rampart and moat','Wall und Graben'],['Earthworks and a wide moat closed the castle off from the town. In the 1980s the ground was laid out again to show where wall and moat had been. The round bastion in the north-east is the best preserved piece.','Wälle und ein breiter Graben trennten die Burg von der Stadt. In den 1980er Jahren wurde das Gelände so gestaltet, dass man Wall und Graben wieder erkennt. Am besten erhalten ist das Rondell im Nordosten.'],()=>{
    const w=[...inner].reverse(),L=k.lengthOf(inner,false),cut=26+38.2;for(const [a,b] of [[0,51],[55.2,L]]){u(RED,BRICK,()=>k.band(w,a,b,-1.1,0,-3.6,.62,{closed:false}));loose('#99948a',RUBBLE,()=>k.band(w,a,b,-.3,.14,-3.6,-2.2,{closed:false}));loose('#b0aa9d',PLAIN,()=>k.band(w,a,b,-1.15,.08,.6,.78,{closed:false}))}
    loose('#8a7a66',WOOD,()=>{k.solid([[92.6,11.8],[104.6,11.8],[104.6,16.2],[92.6,16.2]],-.2,.12);for(const z of [12,16])k.beam([92.6,.25,z],[104.6,.25,z],.25,.3);for(const x of [96,100])for(const z of [12.4,15.6])k.beam([x,-3,z],[x,-.1,z],.3)})
    loose('#8a7a66',WOOD,()=>{k.solid([[89,-39.2],[107,-39.2],[107,-36.8],[89,-36.8]],-.25,.02);for(const z of [-39.1,-36.9]){k.beam([89,1.05,z],[107,1.05,z],.12);for(let x=89;x<=107;x+=2.25)k.beam([x,-.1,z],[x,1.05,z],.12)}for(const x of [94,100])for(const z of [-38.8,-37.2])k.beam([x,-3,z],[x,-.2,z],.25)})
    const x=97,z=-57,r=11.3;u('#9d978b',RUBBLE,()=>k.band(arc(x,z,r,0,360,22),0,1e3,-3,0,-3.4,1.3));loose('#8d877b',RUBBLE,()=>{for(let i=0;i<30;i++){const a=roll()*6.2832,q=r-1.5+roll()*1.6;k.cone(x+Math.sin(a)*q,z-Math.cos(a)*q,.6,.3,1.1,1.5+roll()*.5,6)}})
    u('#6d6258',WOOD,()=>k.cone(x,z,r-1,0,1.9,5.4,16));loose('#6d6258',WOOD,()=>{for(let i=0;i<8;i++){const a=i/8*6.2832+.2;k.beam([x+Math.sin(a)*(r-1.6),1.2,z-Math.cos(a)*(r-1.6)],[x+Math.sin(a)*(r-1.6),2.3,z-Math.cos(a)*(r-1.6)],.2)}})
  })
  // Rings of low stone where the towers of the two southern corners stood.
  story(['Foundations of the lost towers','Fundamente der verlorenen Türme'],['Low rings show where the towers of the southern corners stood until the 1750s. The Blue Tower in the south-east, built in the 14th century, was the strongest.','Niedrige Ringe zeigen, wo bis in die 1750er Jahre die Türme der südlichen Ecken standen. Der stärkste war der Blaue Turm im Südosten aus dem 14. Jahrhundert.'],()=>{
    for(const [x,z,a,b,r] of [[-16,35.6,70,330,6.4],[48.5,34.2,60,262,6.3]]){const q=arc(x,z,r,a===70?98:20,a===70?338:264,26);u(RED,BRICK,()=>k.band(q,0,1e3,-1,0,-1.5,.55,{closed:false}));loose('#a49d90',PLAIN,()=>k.band(q,0,1e3,-1.04,.04,.55,.66,{closed:false}))}
  })
  /* ---- Shore: brick wall, boulders and quay ---- */
  const wall=[[-76.7,-5],[-76.2,10],[-74.4,26],[-60,45],[-44.5,64.7],[-30.3,74.3],[-17.3,88.4]].reverse(),wl=k.lengthOf(wall,false);u(RED,BRICK,()=>k.band(wall,0,wl,-.6,0,-3.4,.3,{closed:false}));loose(TILE,TILES,()=>{k.band(wall,0,wl,-.7,.1,.3,.42,{closed:false});k.band(wall,0,wl,-.45,-.15,.42,.52,{closed:false})})
  n.shore(coast.slice(10,18),SEA-.7,-1.1,{ink:'#8f8c85',out:1,wide:2.6,every:1.1});const quay=coast.slice(5,11);u('#a09a8e',ASHLAR,()=>k.band([...quay].reverse(),0,1e3,-1.4,0,-6,-1,{closed:false}))
  flat([[57,-88],[47.5,-81.5],[-23,-69.5],[-43,-63],[-40.8,-52],[-60,-40.5],[-72.5,-25],[-75.5,-8],[-60,-19],[-34,-37],[34,-37.6],[46,-42],[74,-55.5],[79,-69]],'#a8a398',-.98)
  road([[-72,-4],[-71.5,14],[-69,25],[-41,62],[-26,74],[-6,92],[34,122],[92,164]],3.2);road([[42,-34],[-33,-35.6],[-44,-29],[-73,-4]],2.6);road([[76,30],[74,88],[72,108],[84,113],[94,116]],2.8);road([[74,88],[-8,62],[-19,81]],2.6);road([[111,-74],[116,-56],[114,-38],[107,15],[94,116],[90,150]],3)
  // The tilting posts and the white rail before the north front.
  loose('#ebe9e2',PLAIN,()=>{for(const a of [26,28.6,42.5,45.1]){const [x,z]=N.at(a,6.6);k.cone(x,z,.42,.3,-.9,-.3,8);k.cone(x,z,.17,.13,-.3,3.6,8)}for(let i=0;i<20;i++){const [x,z]=N.at(8+i*2.4,5.4);k.cone(x,z,.08,.07,-.9,.15,6);if(i<19)k.beam([x,.12,z],[N.at(10.4+i*2.4,5.4)[0],.12,N.at(10.4+i*2.4,5.4)[1]],.1)}})
  /* ---- Lawn in the west ---- */
  loose('#2f3436',IRON,()=>{const a=[-52,.25,-14],b=[-47.2,.45,-11.4];k.beam(a,b,.55);k.beam(b,[-46.3,.5,-10.9],.4);for(const t of [.25,.7])k.box(frame(-52+4.8*t,-14+2.6*t,28),1,.5,-.8,.1);const c=[-59,-11];k.beam([c[0]-.9,-.6,c[1]],[c[0]+.9,1.1,c[1]+.5],.16);k.beam([c[0]-1.5,-.1,c[1]+.6],[c[0]-.7,-.55,c[1]-.9],.2);k.beam([c[0]+.4,1.2,c[1]-.4],[c[0]+1.1,.8,c[1]+1.2],.12)})
  banner(-67,-16,-.9,{h:15,wide:4.2,high:2.7,ink:'#b52a30',mark:'cross',turn:110})
  n.house([-10.2,79.7],[-3.6,82.6],9.4,-1.2,2.2,4.8,{ink:'#cfc5b3',roof:TILE,kind:PLAIN,hip:0,front:[[.2,[1.8,5.2],{n:1,w:1,h:1.2,kind:'rect',over:false,sill:false,frame:[FRAME,.1],bars:[2,2,FRAME]}]]})
  const gardenWall=[[-12.2,82.1],[-5.5,69.2],[42,85.5],[41.2,87.7],[70.3,96.5]];u(RED,BRICK,()=>k.band(gardenWall,0,1e3,-.4,0,-1.6,1.3,{closed:false}));loose(TILE,TILES,()=>k.band(gardenWall,0,1e3,-.5,.1,1.3,1.45,{closed:false}))
  for(const [x,z,h,kind] of [[-44,11.5,8],[-41,2,7],[-39,18,7.5],[-52,20,5],[-33,41,8.5],[-28,54,11],[-12,56,12],[2,52,13],[16,57,12],[30,51,13],[44,55,14],[58,50,12],[68,60,13],[22,72,11],[50,74,12],[60,86,11],[10,96,11],[30,104,12],[52,112,12],[70,124,11],[78,96,12],[84,56,10],[62,42,9],[84.4,-92.2,10],[112,-84,11],[124,-34,11],[132,-2,12],[126,34,12],[121,58,13],[116,88,12],[108,122,11],[130,-60,10]])tree(x,z,{h,kind:kind||'round',ink:['#55703a','#4c6234','#64793e'][Math.floor(roll()*3)]})
  for(let i=0;i<330;i++){const e=roll()<.45,x=e?130+roll()*470:-230-roll()*380,z=-480+roll()*1000;if(ground(x,z)>-1&&!TOWN.some(([a,b,l])=>Math.hypot(a-x,b-z)<l*.8+3))tree(x,z,{h:7+roll()*6,kind:'crown'})}
  // Houses of the town at their places, simplified.
  for(const [x,z,l,w,t,h] of TOWN){const y=ground(x,z),f=frame(x,z,t),i=Math.floor(roll()*5);k.using({loose:true,ink:['#e4dccb','#c08a72','#e8d9a6','#efece4','#b77d68'][i],kind:PLAIN},()=>k.box(f,l,w,y-2,y+h*.62));k.using({loose:true,ink:i===3?'#7d7a78':TILE,kind:TILES},()=>k.roof(f,l,w,y+h*.62,Math.min(5,w*.42),{gable:{ink:'#d6c8b2',kind:PLAIN}}))}
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#a88a3e'];for(const [x,z,t] of [[56,2,280],[57,3.4,270],[62,-8,240],[60,16,300],[72,14,265],[86,13,270],[87.5,14.6,270],[52,-12,330],[12,-2,60],[13,-1,250],[2,8,280],[20,8,20],[17,-10,340],[-71,10,180],[-70,11,185],[-50,-44,60],[-10,-36,90],[20,-36,270],[-60,-20,200],[-20,-60,30],[30,-70,100]])person(x,z,t,{coat:coats[Math.floor(roll()*6)]})
  for(const [x,z,t,l] of [[-120,-120,200,9],[-140,60,170,10],[-80,150,140,8],[20,-190,15,11],[-160,240,150,9]])boat(x,z,SEA,t,{long:l,sail:'#f1ede2'})
}

export const castle={
  id:'sonderborg',name:['Sønderborg Castle','Schloss Sonderburg'],place:['Denmark','Dänemark'],spot:[9.7838,54.9069],zero:3,dem:'sonderborg',usual:2025,seed:31,reach:170,sea:{y:SEA,ink:'#46687c'},
  soil:{uGrass:'#647f3c',uDry:'#87914f',uSoil:'#8a7d60',uRock:'#8b8468',uTree:'#435a2c'},sun:[228,40],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[[2025,['Today','Heute'],['The baroque castle of 1720, which holds the walls of the older ones, as restored from 1964 to 1973.','Das Barockschloss von 1720, in dem die älteren Mauern stecken, nach der Restaurierung von 1964 bis 1973.']]],
  home:[[8,5,2],292,17,150],cover:[[8,6,0],296,14,128],mini:{view:[[9,8,2],300,28,130],foot:0},
  sights:[
    [['From the sound','Vom Sund'],[-16,7,6],262,7,105],[['Round tower','Rundturm'],[-26,6,-26],312,6,38],[['East front with the gate','Ostseite mit dem Tor'],[40,7,2],78,7,62],[['North front','Nordseite'],[4,7,-29],8,6,66],
    [['Court with the clock tower','Hof mit dem Uhrturm'],[-2,7,-8],130,4,34],[['Court towards the gate','Hof zum Tor'],[28,6,-2],252,4,34],[['Rampart and bridge','Wall und Brücke'],[88,2,12],72,14,50],[['From above','Von oben'],[8,0,4],200,50,190]
  ],
  cuts:[],
  story:[
    ['A royal castle was built on the sound of Als about 1170. It grew into one of the strongest in Denmark, a square of thick walls with towers at the corners. King Christian II, driven from his three thrones, was held here from 1532 to 1549. Between 1550 and 1560 Hercules von Oberberg turned it into a palace with four wings, curved gables and spires.','Um 1170 entstand am Alsensund eine königliche Burg. Sie wuchs zu einer der stärksten Dänemarks heran, einem Viereck aus dicken Mauern mit Türmen an den Ecken. König Christian II., von drei Thronen vertrieben, wurde hier von 1532 bis 1549 festgehalten. Zwischen 1550 und 1560 machte Hercules von Oberberg daraus ein Schloss mit vier Flügeln, geschwungenen Giebeln und Türmen.'],
    ['For the queen dowager Dorothea he fitted out the chapel in the north wing from 1568 to 1570, the oldest princely Protestant chapel kept in Denmark. From 1718 to 1720 the gables and spires went and the windows were set in straight rows. The corner towers followed in the 1750s. The castle was restored from 1964 to 1973 and is a museum today.','Für die Königinwitwe Dorothea richtete er von 1568 bis 1570 die Kapelle im Nordflügel ein, die älteste erhaltene protestantische Fürstenkapelle Dänemarks. Von 1718 bis 1720 verschwanden Giebel und Türme, und die Fenster wurden gerade gereiht. In den 1750er Jahren folgten die Ecktürme. Von 1964 bis 1973 wurde das Schloss restauriert, heute ist es ein Museum.']
  ],
  themes:[],
  sources:[['lex.dk: Sønderborg Slot','https://lex.dk/S%C3%B8nderborg_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Walls, court, shore and ways follow OpenStreetMap; heights were worked out from four photographs and the windows drawn after photographs of all four fronts and the court. Expected error of the heights: about one metre. The last windows of the south front, which stand behind trees, and the court front of the south wing beside its tower are filled in after the rest. The moat is simplified. Inside there are no rooms.','Mauern, Hof, Ufer und Wege folgen OpenStreetMap; die Höhen sind aus vier Fotos errechnet, die Fenster nach Fotos aller vier Seiten und des Hofes gezeichnet. Erwarteter Fehler der Höhen: rund ein Meter. Die letzten Fenster der Südseite, die hinter Bäumen liegen, und die Hoffront des Südflügels neben seinem Turm sind nach dem Übrigen ergänzt. Der Graben ist vereinfacht. Innen gibt es keine Räume.'],
  land,build
}
