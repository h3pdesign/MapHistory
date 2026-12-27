import {BRICK,frame,IRON,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'

// Spøttrup. Outlines of walls, moats and ramparts from OpenStreetMap in metres around 8.78267 E, 56.63963 N; heights and openings by scale from
// straight views of the south and the east front, the others from photographs of the gate side, the north and the court. Level 0 is the foot
// of the brick walls.
const WATER=-.55,EAVES=10.3,RIDGE=17.4,DECK=1.15,CREST=6.1
/* The frame of the house: s along the south front from its west corner, a towards the north. */
const P=(s,a)=>[-23+s*.954+a*.3,10.3+s*.3-a*.954]
const outer=[[87,-39.3],[83,-47.7],[-10,-72.9],[-48.1,-79.2],[-64.8,-20.2],[-73.9,34.7],[-72.7,41.9],[-69.6,45.1],[38.7,78.9],[46.6,75.6]]
const bank=[[-44,-57.8],[-40.6,-62.7],[-34.8,-65],[68.2,-41.8],[72,-37.9],[72.4,-33.7],[41.3,59.6],[37.2,62.4],[30.6,62.4],[-57.1,33.7],[-62.2,29.6],[-63.6,27.2]]
const inner=[[14.1,31.2],[31.2,-21.7],[-30.2,-39.1],[-44.2,13.4]]
const isle=[P(0,0),P(32.4,0),P(32.4,36.6),P(1.1,36.8),P(.75,22.6),P(-3.3,22.6),P(-3.3,14.3),P(0,14.3)]
/* The way from the west through the rampart to the gate: along and across. */
const gate=P(-3.3,18.45),way=(l,o=0)=>[gate[0]-.954*l+.3*o,gate[1]-.3*l-.954*o]
const tunnel=[way(18.4,-1.9),way(18.4,1.9),way(32.8,1.9),way(32.8,-1.9)]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  if(within(isle,x,z))return -.35
  if(within(inner,x,z))return WATER-Math.min(1.8,.3+Math.min(far(inner,x,z),far(isle,x,z))*.7)
  if(within(tunnel,x,z))return DECK-.35
  if(within(bank,x,z)){const a=far(inner,x,z),b=far(bank,x,z);return WATER+.35+(CREST-WATER-.35)*Math.min(soft(a,-1.5,10.5),soft(b,-2.5,10.5))}
  const d=far(outer,x,z)
  if(within(outer,x,z))return WATER-Math.min(1.8,.3+Math.min(d,far(bank,x,z))*.7)
  const flat=.7+(Math.max(-.6,natural)-.7)*soft(d,45,170);return WATER-.2+(flat-WATER+.2)*soft(d,0,3)
}
const RED='#b07f68',GREY='#a48c7a',YELLOW='#bb9880',TILE='#bd6f4d',SHUT='#8e2f2b',FRAME='#8e2f2b',DARK='#2c2422',LIME='#d9d2c4',STONE='#8b877d'

export function build(k,ground){
  const m=mason(k,{stone:RED,trim:RED,roof:TILE,metal:'#333'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:'#955f4b',pale:LIME,tile:TILE}),{person,tree}=props(k,ground),{roll}=k,wall=n.wall
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=(draw,ink=RED)=>k.using({ink,kind:BRICK},draw),mix=(a,b)=>a+(b-a)*roll(),V=([x,z],y)=>[x,y,z]
  const patches=(f,u0,u1,y0,y1,many,open,inside)=>n.patches(f,u0,u1,y0,y1,many*3,open,{inside}),{boulder,slope:up}=n
  const shutter=(f,u,y,w=.75,h=1.15)=>{loose(DARK,PLAIN,()=>block(f,u-w/2-.05,u+w/2+.05,y-.05,y+h+.05,.02));loose(SHUT,WOOD,()=>block(f,u-w/2,u+w/2,y,y+h,.06));loose('#3a2522',IRON,()=>{for(const t of [.2,.75])block(f,u-w/2,u+w/2,y+h*t,y+h*t+.05,.08)})}
  const cross=(f,u,y,s=.34)=>loose(DARK,IRON,()=>{for(const q of [-1,1])k.beam(n.at(f,u-s*.6*q,y-s,.06),n.at(f,u+s*.6*q,y+s,.06),.06)})
  /* An hourglass of white plaster. */
  const glass=(f,u,y,s=.3)=>loose('#ece7dc',PLAIN,()=>{n.sheet(f,[[u-s,y-s],[u+s,y-s],[u+.06,y],[u-.06,y]],.03);n.sheet(f,[[u-.06,y],[u+.06,y],[u+s,y+s],[u-s,y+s]],.03)})
  const pane={rim:0,frame:[FRAME,.09],bars:[3,3,FRAME],deep:.24,sill:false,ink:RED,n:1,over:false,kind:'rect'},slit={n:1,w:.28,h:1.15,kind:'rect',over:false,sill:false,back:'dark',deep:.5},hole={...slit,w:.42,h:.42},church={...pane,w:1,h:2.2,kind:'round',bars:[3,5,'#5a3330'],over:true,ink:'#9a6a55'}
  const chimney=(s,a,y0,y1,w=1,l=1)=>{const g=frame(...P(s,a),face(P(0,0),P(1,0)).turn);k.using({ink:'#9c7c68',kind:BRICK},()=>k.box(g,l,w,y0,y1));loose('#8a6a58',PLAIN,()=>{k.box(g,l+.16,w+.16,y1-.42,y1-.28);k.box(g,l+.24,w+.24,y1-.12,y1+.1)});loose(DARK,PLAIN,()=>k.box(g,l-.3,w-.3,y1+.08,y1+.13))}
  const buttress=(f,u,y1,w=1.05,out=.75,chute=true)=>{brick(()=>block(f,u-w/2,u+w/2,-.6,y1,out*.7,-.05,out),'#a98a76');k.using({ink:TILE,kind:TILES,loose:true},()=>{const p=(a,y,o)=>n.at(f,a,y,o);k.quad(p(u-w/2-.06,y1-.05,out*.7+.1),p(u+w/2+.06,y1-.05,out*.7+.1),p(u+w/2+.06,y1+.5,0),p(u-w/2-.06,y1+.5,0))});if(chute)loose(DARK,PLAIN,()=>n.sheet(f,[[u-.3,.5],[u+.3,.5],[u+.3,1],[u,1.25],[u-.3,1]],out+.01))}
  const stones=(f,u0,u1,y,out=.5)=>{k.using({ink:STONE,kind:RUBBLE},()=>block(f,u0,u1,-1.6,y,out*.4,-.05,out));loose('#a5a097',RUBBLE,()=>{for(let u=u0;u<u1;u+=.75){const [x,z]=f.at(u+roll()*.5,out*mix(.6,1.3)),s=mix(.28,.55);boulder(x,z,s,mix(-.75,-.2+y*.3))}})}
  const S=face(P(0,0),P(32.4,0)),E=face(P(32.4,0),P(32.4,36.6)),N=face(P(32.4,36.6),P(8.3,36.6)),WN=face(P(8.3,36.6),P(8.3,26.2)),WS=face(P(0,10.2),P(0,0)),T=face(P(-3.3,22.6),P(-3.3,14.3)),TC=face(P(3,14.3),P(3,22.6)),TN=face(P(3,22.6),P(-3.3,22.6)),TS=face(P(-3.3,14.3),P(3,14.3))
  const CS=face(P(22.2,10.2),P(0,10.2)),CE=face(P(22.2,26.2),P(22.2,10.2)),CN=face(P(8.3,26.2),P(22.2,26.2))
  const cope=(f,mid,y,top,thick=.55,L=f.long)=>k.using({ink:'#a0705a',kind:TILES,loose:true},()=>{const p=(u,b)=>n.at(f,u,b,-thick/2+.06);k.beam(p(-.12,y+.02),p(mid,top+.08),thick+.14,.16);k.beam(p(mid,top+.08),p(L+.12,y+.02),thick+.14,.16)})
  const gable=(f,y,top,mid=f.long/2)=>{brick(()=>k.plate(f.frame(f.long/2,-.275),[[-f.long/2,y-.02],[f.long/2,y-.02],[mid-f.long/2,top]],[],.55),GREY);cope(f,mid,y,top);const slope=(top-y)/(f.long/2);patches(f,.2,f.long-.2,y,top-.4,26,[],(a,b,c,d)=>d<y+slope*Math.min(a,f.long-b)-.2)}

  brick(()=>{
    /* ---- The three wings ---- */
    story(['South wing','Südflügel'],['The oldest wing, begun after 1521 under Jørgen Friis, the last Catholic bishop of Viborg. The straight front stands in the water. The box between the windows is a privy.','Der älteste Flügel, nach 1521 unter Jørgen Friis begonnen, dem letzten katholischen Bischof von Viborg. Die gerade Front steht im Wasser. Der Kasten zwischen den Fenstern ist ein Abtritt.'],()=>{
      const south=[...n.bowed(S,7.7,[3.67,12.6,20.1],{...pane,w:1.1,h:1.5,rise:.12,field:RED}),...n.bowed(S,3.75,[3.67,12.6,20.5,25.2,29],{...pane,w:1.1,h:1.65,rise:.12,field:RED}),...rows(S,[[1.5,[3.2],hole],[1.3,[25.7],{...slit,h:.6,w:.2}]])]
      const east=[...rows(E,[[7,[3.1,6.7],{...slit,w:.5,h:1.5}],[7,[14.1,17.7,24.4],{...church,h:2.1}],[6.9,[29.6,33.6],{...church,w:1.25,h:2.4}],[2.4,[30.2],{...slit,h:.7}],[1.6,[13.6,20.4,33.8],{...slit,h:.75}]])]
      const north=[...rows(N,[[6.8,[3],church],[2.6,[8,13.2,18.6],{...slit,h:.7}],[6.4,[12.8,20.4],{...slit,h:.8}]])]
      const court=[...n.bowed(CS,7.6,[4.6,8.8,14.4,19],{...pane,w:1.05,h:1.4,rise:.14,field:RED}),...n.bowed(CS,4,[8.8,14.4,19],{...pane,w:1.05,h:1.45,rise:.14,field:RED}),...rows(CS,[[1.2,[11.8],{n:1,w:1.25,h:2.3,kind:'round',over:true,back:'door',sill:false,deep:.45}]]),
        ...rows(CE,[[7,[5.6,8.4,11.6],{...church,w:.85,h:1.7}],[1.2,[8],{n:1,w:1.7,h:2.5,kind:'round',over:true,back:'dark',sill:false,deep:.9}],[4.6,[11.4,5.2],{...slit,w:.5,h:.8}]]),
        ...n.bowed(CN,6.9,[3.2,7.4,11],{...pane,w:1.05,h:1.5,rise:.14,field:RED}),...rows(CN,[[1.2,[10.6],{n:1,w:1.15,h:2.2,kind:'round',over:true,back:'door',sill:false,deep:.45}],[3.6,[3.4,7.2],{...slit,w:.5,h:.8}]])]
      const west=rows(WN,[[.95,[3.7],{n:1,w:1,h:2.1,kind:'rect',over:false,back:'door',sill:false,deep:.3}]])
      wall([P(0,0),P(32.4,0),P(32.4,36.6),P(8.3,36.6),P(8.3,26.2),P(22.2,26.2),P(22.2,10.2),P(0,10.2)],-1.6,EAVES,[...south,...east,...north,...court,...west],{under:false})
      patches(S,0,32.4,.2,9.8,260,south);patches(E,0,36.6,1.2,10,260,east);patches(N,0,N.long,1.2,9.8,150,north);patches(CS,0,22,1.5,9.8,90,court);patches(CE,0,16,1.5,9.8,70,court);patches(CN,0,14,1.5,9.8,60,court)
      for(const u of [8.5,16.3,24.1])buttress(S,u,9.9);loose(LIME,PLAIN,()=>{const c=[0,7.95,9.05,15.75,16.85,23.55,24.65,32.4];for(let i=0;i<8;i+=2){block(S,c[i],c[i+1],9.95,10.12,.1);block(S,c[i],c[i+1],10.12,10.3,.18)}})
      // The walled-up window, the iron ties and the privy.
      loose('#8f5f4c',PLAIN,()=>arch(S,10.9,7.4,9.1,.75,.14,.03,8));for(const [u,y] of [[10.6,6.6],[12.7,6.6],[18.6,6.6],[22.8,6.6]])cross(S,u,y,.2)
      loose('#6d5140',WOOD,()=>{block(S,25.95,27.25,6.7,8.8,.85);for(const u of [26.1,27.1])k.beam(n.at(S,u,6,.05),n.at(S,u,6.8,.75),.14)});loose(DARK,PLAIN,()=>n.sheet(S,[[26.25,7],[26.95,7],[26.95,8.3],[26.25,8.3]],.87));up(TILE,n.at(S,25.8,8.75,1.05),n.at(S,27.4,8.75,1.05),n.at(S,27.4,9.35,.02),n.at(S,25.8,9.35,.02))
      stones(S,0,32.4,.12,.3)
    })
    story(['East and north wings','Ost- und Nordflügel'],['Built about 1525 to 1530. The arched windows on the upper floor belong to the great hall of the bishop. Below it lies a cellar with cross vaults on four stout piers, the only room that has never been changed.','Um 1525 bis 1530 errichtet. Die Bogenfenster im Obergeschoss gehören zum großen Saal des Bischofs. Darunter liegt ein Keller mit Kreuzgewölben auf vier kräftigen Pfeilern, der einzige nie veränderte Raum.'],()=>{
      buttress(E,12,10);buttress(E,22,10);buttress(E,31.8,12.7);stones(E,10.2,36.8,1.35,.8);stones(N,-.2,24.3,1.2,.8);for(const [u,y,w] of [[5.6,9.9,1.5],[10.8,9.9,.9],[16.2,9.9,.9],[23.4,9.6,1.2]])buttress(N,u,y,w,.8,false)
      loose(LIME,PLAIN,()=>{block(N,0,24.1,10,10.28,.16)});loose('#9d7a63',PLAIN,()=>{for(const f of [CS,CE,CN])block(f,.2,f.long-.2,10,10.28,.14)})
      for(const [f,u,y] of [[E,3.1,11.6],[E,6.7,11.6]])shutter(f,u,y)
      // The west gable of the north wing with its ledge, where the wing burnt in 1534.
      loose('#9d8772',PLAIN,()=>{block(WN,.1,8.4,5.5,5.72,.28);block(WN,.1,8.4,5.72,5.95,.05,-.1,.28)});buttress(WN,.55,9.8,1.1,.5,false);loose(SHUT,WOOD,()=>block(WN,3.2,4.2,.95,3.05,-.18,-.3))
    })
    story(['Gables','Giebel'],['Smooth gables without steps. In the west gable of the south wing the great arched windows were walled up after the peasant army of Skipper Clement attacked in 1534; the castle held out.','Glatte Giebel ohne Stufen. Im Westgiebel des Südflügels wurden die großen Bogenfenster zugemauert, nachdem 1534 das Bauernheer von Skipper Clement angegriffen hatte; die Burg hielt stand.'],()=>{
      gable(WS,EAVES,RIDGE);gable(WN,EAVES,RIDGE);gable(E.part(0,10.2),EAVES,RIDGE);gable(E.part(26.2,36.6),EAVES,RIDGE)
      m.saddle(P(.2,0),P(.2,10.2),P(32.2,0),P(32.2,10.2),P(.2,5.1),P(32.2,5.1),EAVES,RIDGE,{ink:TILE,kind:TILES,over:.32});m.saddle(P(8.5,26.2),P(8.5,36.6),P(32.2,26.2),P(32.2,36.6),P(8.5,31.4),P(32.2,31.4),EAVES,RIDGE,{ink:TILE,kind:TILES,over:.32})
      m.saddle(P(22.2,10.4),P(32.4,10.4),P(22.2,26),P(32.4,26),P(27.3,5.9),P(27.3,30.5),EAVES,16.5,{ink:'#b0755c',kind:TILES,over:.32})
      for(const [u,y] of [[2.9,11.4],[6.3,11.4]]){shutter(WS,u+.5,y,.8,1.35);shutter(WN,u+.7,y,.65,1)}
      // Two arched windows, closed with darker bricks.
      for(const u of [3.05,7.05]){brick(()=>n.sheet(WS,[[u-.72,7],[u+.72,7],...Array.from({length:9},(_,i)=>[u+.72*Math.cos(i/8*Math.PI),9.05+.72*Math.sin(i/8*Math.PI)])],.02),'#98614d');loose('#8a5846',PLAIN,()=>arch(WS,u,7,9.05,.72,.22,.05,9))}
      patches(WS,0,10,.3,6.8,90);patches(WN,0,8.2,3.4,9.6,70,[]);stones(WS,0,10.2,.35,.7)
      chimney(.75,5.1,16.6,19,1.05);chimney(16.9,5.1,16.8,19.1,.95);chimney(9.05,31.4,16.6,18.9,1.05);chimney(27.3,27.4,15.8,18.3,.95)
    })
    k.using({ink:'#a89f91',kind:PAVING},()=>k.solid([P(0,10.2),P(22.2,10.2),P(22.2,26.2),P(3,26.2),P(3,14.3),P(0,14.3)],-.5,1.1))
    gatehouse()
    turrets()
  })

  function gatehouse(){
    story(['Gate tower','Torturm'],['The year 1762 and the initials in iron belong to a later owner. The white hourglasses and diamonds are recessed fields with plaster. The only way in leads over the wooden bridge and under this tower.','Die eiserne Jahreszahl 1762 und die Initialen gehören zu einem späteren Besitzer. Die weißen Stundengläser und Rauten sind verputzte Felder. Der einzige Zugang führt über die Holzbrücke und unter diesem Turm hindurch.'],()=>{
      const y=13,top=18.9,open=[...n.bowed(T,6.6,[4.15],{...pane,w:1.05,h:1.05,rise:.12,bars:[4,2,FRAME],field:RED}),...n.bowed(T,10.9,[4.15],{...pane,w:1.05,h:1.05,rise:.12,bars:[4,2,'#7c6a5e'],field:RED})],back=[...rows(TC,[[6.2,[3.4],{...pane,w:.75,h:1.3,bars:[2,3,FRAME],kind:'round'}],[9.7,[3.3],{...slit,w:.8,h:1.4,kind:'round',over:true,ink:'#8a5846'}],[5.6,[6.9],{...slit,h:1.1}]])],side=rows(TS,[[7.4,[2.2],hole]])
      const lower=[[14.3,17],[19.9,22.6]];for(const [a,b] of lower)wall([P(-3.3,a),P(3,a),P(3,b),P(-3.3,b)],-1.6,4.85,[],{under:false})
      wall([P(-3.3,14.3),P(3,14.3),P(3,22.6),P(-3.3,22.6)],4.8,y,[...open,...back,...side])
      for(const [f,mid,r,s] of [[T,4.15,1.4,2.9],[TC,4.15,1.4,3]]){const h=[[mid-4.15-r,DECK-.2],[mid-4.15+r,DECK-.2]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([Math.cos(t)*r,s+Math.sin(t)*(r+.25)])}k.plate(f.frame(4.15,-.4),[[-1.55,DECK-.2],[1.55,DECK-.2],[1.55,4.9],[-1.55,4.9]],[h],.8)
        loose('#8a5846',PLAIN,()=>{const q=(t,o)=>n.at(f,4.15+Math.cos(t)*(r+o),s+Math.sin(t)*(r+.25+o),.05);for(let i=0;i<14;i++){const a=i/14*Math.PI,b=(i+1)/14*Math.PI;k.quad(q(a,0),q(a,.42),q(b,.42),q(b,0))}})}
      loose(DARK,WOOD,()=>{for(const a of [17.02,19.88]){const f=a<18?face(P(2.2,a),P(.6,a)):face(P(.6,a),P(2.2,a));block(f,0,f.long,1.15,3.9,.1)}})
      loose('#8f8574',PAVING,()=>k.solid([P(-3.3,17),P(3.1,17),P(3.1,19.9),P(-3.3,19.9)],.4,DECK))
      for(const f of [T,TC]){gable(f,y,top)}
      m.saddle(P(-3.1,14.3),P(-3.1,22.6),P(2.8,14.3),P(2.8,22.6),P(-3.1,18.45),P(2.8,18.45),y,top,{ink:TILE,kind:TILES,over:.3})
      loose(LIME,PLAIN,()=>{for(const f of [TN,TS]){block(f,.1,f.long-.1,y-.42,y-.2,.12);block(f,.1,f.long-.1,y-.2,y,.2)}})
      // Hourglasses, diamonds, small bells, and the letters and numbers of iron.
      for(const u of [.95,1.65,2.35,6.3,7])glass(T,u,10.05,.3);for(let i=0;i<8;i++)glass(TC,1+i*.72,12.1,.28);for(let i=0;i<6;i++)glass(TN,1.4+i*.72,11.7,.28);for(const s of [-1,1])loose('#ece7dc',PLAIN,()=>{n.sheet(T,[[4.15+s*1.42,6.2],[4.15+s*1.42+.26,6.65],[4.15+s*1.42,7.1],[4.15+s*1.42-.26,6.65]],.03);n.sheet(T,[[4.15+s*3.1-.2,12.2],[4.15+s*3.1+.2,12.2],[4.15+s*3.1+.05,12.55],[4.15+s*3.1-.05,12.55]],.03);block(T,4.15+s*1.6-.55,4.15+s*1.6+.55,12.25,12.35,.03)})
      const line=(u,v,...p)=>loose(DARK,IRON,()=>{for(let i=0;i<p.length-1;i++)k.beam(n.at(T,u+p[i][0]*.36,v+p[i][1]*.55,.06),n.at(T,u+p[i+1][0]*.36,v+p[i+1][1]*.55,.06),.055)})
      line(2.8,9,[.5,0],[.5,1],[.2,.75]);line(3.45,9,[0,1],[1,1],[.35,0]);line(4.55,9,[.9,1],[.1,.55],[.1,0],[.9,0],[.9,.5],[.1,.5]);line(5.2,9,[.05,.8],[.4,1],[.9,.75],[0,0],[1,0])
      line(2.7,9.85,[0,0],[.5,1],[1,0],[.8,.4],[.2,.4]);line(3.3,9.85,[1,0],[.1,0],[.1,1],[.9,.8],[.9,.3]);line(4.55,9.85,[0,0],[0,1],[.8,1],[.8,.5],[0,.5]);line(5.15,9.85,[0,0],[0,1],[0,.5],[1,.5],[1,1],[1,0])
      for(const [u,v] of [[4.15,13.7],[2.3,13.7],[6,13.7],[3.3,15.7],[5,15.7],[2.3,5.3],[6,5.3]])cross(T,u,v,.2);for(const [u,v] of [[2,8.8],[5.6,8.8]])cross(TC,u,v,.2);shutter(T,4.15,14.7,.62,1.15);shutter(TC,4.15,14.6,.7,1.1)
      patches(T,0,8.3,4.6,12.8,120,open);patches(TC,0,8.3,4.9,11.7,60,back);patches(TN,0,6.3,.4,11.3,60);patches(TS,0,6.3,.4,12,60)
      for(const [f,u] of [[T,.5],[T,7.4]])loose(DARK,PLAIN,()=>n.sheet(f,Array.from({length:8},(_,i)=>[u+.17*Math.cos(i*.785),1.4+.17*Math.sin(i*.785)]),.02))
      // The tall chimney with a round top.
      const g=frame(...P(.4,15.4),T.turn);k.using({ink:'#9c7c68',kind:BRICK},()=>k.box(g,1,1.1,13.4,18));loose('#94705d',PLAIN,()=>{for(let i=0;i<6;i++){const p=(j,o)=>{const t=j/6*Math.PI,c=Math.cos(t)*.5,[x,z]=[g.x+g.ux*c+(-g.uz)*o,g.z+g.uz*c+g.ux*o];return [x,18+Math.sin(t)*.5,z]};up('#9c7c68',p(i,-.55),p(i+1,-.55),p(i+1,.55),p(i,.55))}k.box(g,.96,1.04,17.95,18.05)})
      stones(T,0,8.3,.2,.6)
    })
    story(['Curtain wall','Wehrmauer'],['The court was closed with a wall towards the land, with a covered walk and small openings for guns.','Zur Landseite schloss eine Mauer den Hof, mit überdachtem Wehrgang und kleinen Öffnungen für Geschütze.'],()=>{
      // South of the tower.
      const f=face(P(.1,14.3),P(.1,10.2)),b=face(P(2.5,10.2),P(2.5,14.3)),o=[...rows(f,[[8.1,[1.1,3.1],{...hole,w:.55,h:.6}],[.9,[1,3.1],{...hole,w:.35,h:.4}]]),...rows(b,[[8.2,[1.2,3],{...hole,w:.55,h:.6}]])];wall([P(.1,10.2),P(2.5,10.2),P(2.5,14.3),P(.1,14.3)],-1.6,9.2,o,{under:false});patches(f,0,4.1,.4,7.8,50,o)
      up(TILE,V(P(-.25,14.3),9.1),V(P(-.25,10.2),9.1),V(P(1.3,10.2),10.35),V(P(1.3,14.3),10.35));up(TILE,V(P(2.85,14.3),9.1),V(P(2.85,10.2),9.1),V(P(1.3,10.2),10.35),V(P(1.3,14.3),10.35));loose(SHUT,WOOD,()=>k.solid([f.at(1.45,.02),f.at(1.5,.02),f.at(1.5,.55),f.at(1.45,.55)],8.1,8.7));stones(f,0,4.1,.6,.9)
      // North of it: out again before the north wing, the top built later with yellow bricks.
      const w=face(P(.75,28.2),P(.75,22.6)),h=face(P(8.3,28.2),P(.75,28.2)),c=face(P(3,22.6),P(3,26.2)),d=face(P(3,26.2),P(8.3,26.2)),q={...hole,w:.6,h:.6},low=rows(h,[[.95,[1],{n:1,w:.95,h:2.1,kind:'round',over:true,back:'door',sill:false,deep:.4}]]),high=[...rows(w,[[8.2,[1.3,4],q]]),...rows(h,[[8.2,[1.4,4.2,6.6],q]]),...rows(c,[[8.2,[1.6],q]]),...rows(d,[[8.2,[1.4,3.6],q]])],ring=[P(.75,28.2),P(.75,22.6),P(3,22.6),P(3,26.2),P(8.3,26.2),P(8.3,28.2)]
      wall(ring,-1.6,7.3,low,{under:false});k.using({ink:YELLOW,kind:BRICK},()=>wall(ring,7.28,9.3,high,{under:false}));loose('#8f6a56',PLAIN,()=>{for(const g of [w,h])block(g,0,g.long,7.2,7.32,.06)})
      for(const g of [w,h])patches(g,.1,g.long-.1,.6,7,g===w?60:70,low);for(const [g,list] of [[w,[1.3,4]],[h,[4.2,6.6]]])for(const u of list)loose(SHUT,WOOD,()=>block(g,u-.3,u+.3,8.2,8.8,-.2,-.3))
      const e=9.2,r=10.45;for(const l of [[[.4,22.6,e],[.4,28.55,e],[1.9,27.2,r],[1.9,22.6,r]],[[.4,28.55,e],[8.3,28.55,e],[8.3,27.2,r],[1.9,27.2,r]],[[3.3,22.6,e],[3.3,25.9,e],[1.9,27.2,r],[1.9,22.6,r]],[[3.3,25.9,e],[8.3,25.9,e],[8.3,27.2,r],[1.9,27.2,r]]])up(TILE,...l.map(([s,a,y])=>V(P(s,a),y)))
      stones(w,0,5.6,.3,.7);brick(()=>block(h,6.75,7.55,-.5,7,.12,-.1,.35),'#a98a76')
      // The terrace in front of the north wing.
      k.using({ink:'#a59d8c',kind:PAVING},()=>k.solid([P(1.3,28.2),P(8.3,28.2),P(8.3,36.5),P(1.6,36.5)],-1.5,.85));for(const g of [face(P(1.3,36.5),P(1.3,28.2)),face(P(8.3,36.5),P(1.3,36.5))])stones(g,0,g.long,1,1.3)
    })
  }
  function turrets(){
    story(['Stair turrets','Treppentürme'],['The two stair towers in the corners of the court were added about 1560, when the nobleman’s house replaced the bishop’s castle. Mogens Clemmensen restored them with the whole house from 1937 to 1941.','Die beiden Treppentürme in den Ecken des Hofes kamen um 1560 hinzu, als aus der Bischofsburg ein Adelssitz wurde. Mogens Clemmensen stellte sie von 1937 bis 1941 mit dem ganzen Haus wieder her.'],()=>{
      const [x,z]=P(20.7,24.7),r=1.75,b=CS.turn;n.round(x,z,r,0,9.4,[[b-150,[[3.6,{...hole,w:.5,h:.6}],[6.6,{...hole,w:.5,h:.6}]]],[b-105,[[5.2,{...hole,w:.5,h:.6}]]]],{n:28});n.round(x,z,r+.12,9.4,13.9,[[b-160,[[10.6,{...pane,w:.5,h:.65,bars:[2,2,FRAME]}]]],[b-95,[[12,{...pane,w:.5,h:.65,bars:[2,2,FRAME]}]]]],{n:28})
      loose('#8a5846',PLAIN,()=>{k.cone(x,z,r+.05,r+.22,9.2,9.45,28);k.cone(x,z,r+.15,r+.35,13.65,13.95,28)});n.turned(x,z,[[r+.5,13.9],[1.6,14.6],[1.05,15.6],[.62,16.9],[.3,18.2],[.06,19]],{n:20,ink:'#8b9299',seams:16});n.vane(x,z,19,1.7)
      const ring=[P(18.6,10.2),P(22.3,10.2),P(22.3,13.4),P(18.6,13.4)],w=face(P(18.6,13.4),P(18.6,10.2)),h=face(P(22.3,13.4),P(18.6,13.4)),o=[...rows(w,[[8.2,[1.6],{...hole,w:.55,h:.8}],[4.6,[1.6],{...hole,w:.5,h:.6}]]),...rows(h,[[1.2,[1.85],{n:1,w:1.05,h:2.1,kind:'round',over:true,back:'door',sill:false,deep:.4}],[6.6,[1.85],{...hole,w:.5,h:.7}],[10.4,[1.85],{...hole,w:.5,h:.7}]])];wall(ring,0,13.2,o,{under:false});patches(h,0,3.7,1.4,12.8,40,o);patches(w,0,3.2,1.4,12.8,30,o)
      gable(w,13.2,15.7);gable(face(P(22.3,10.2),P(22.3,13.4)),13.2,15.7);m.saddle(P(18.8,10.2),P(18.8,13.4),P(22.1,10.2),P(22.1,13.4),P(18.8,11.8),P(22.1,11.8),13.2,15.7,{ink:TILE,kind:TILES,over:.25});shutter(w,1.6,13.4,.5,.75)
    })
  }

  /* ---- Bridges, rampart and what lies around ---- */
  const wood='#9a8f80',deck=(l0,l1,half)=>{const f=face(way(l1,-half),way(l0,-half)),L=f.long,g=face(way(l0,half),way(l1,half));loose(wood,WOOD,()=>{for(let i=0,c=Math.round(L/.42);i<c;i++){const u=i*L/c;k.solid([f.at(u+.02,0),f.at(u+L/c-.02,0),f.at(u+L/c-.02,-half*2),f.at(u+.02,-half*2)],DECK-.12,DECK)}for(const e of [f,g])k.beam(n.at(e,0,DECK-.26,-.2),n.at(e,L,DECK-.26,-.2),.24,.26)
      for(let u=1.6;u<L-.5;u+=2.9){k.beam(n.at(f,u,DECK-.5,.5),n.at(f,u,DECK-.5,-half*2-.5),.26,.24);for(const o of [-.25,-half*2+.25])k.beam(n.at(f,u,-2.6,o),n.at(f,u,DECK-.5,o),.26)}})
    loose('#54585a',IRON,()=>{for(const e of [f,g]){for(const y of [.35,.66,1.02])k.beam(n.at(e,0,DECK+y,-.06),n.at(e,L,DECK+y,-.06),.045);for(let u=.1;u<=L;u+=Math.max(1,L/Math.ceil(L/1.5))-.001)k.beam(n.at(e,Math.min(u,L-.05),DECK-.3,-.06),n.at(e,Math.min(u,L-.05),DECK+1.04,-.06),.055)}})}
  story(['Bridges','Brücken'],['Two bridges lead over the outer and the inner moat. Between them the way runs in a vault through the rampart.','Zwei Brücken führen über den äußeren und den inneren Graben. Dazwischen verläuft der Weg in einem Gewölbe durch den Wall.'],()=>{deck(0,19.2,1.35);deck(32.4,51.5,1.7)})
  story(['Ramparts','Wälle'],['The high banks of earth were thrown up against cannon. They hide the house so well that only its roofs show from outside, between an inner and an outer moat.','Die hohen Erdwälle wurden gegen Kanonen aufgeworfen. Zwischen innerem und äußerem Graben verdecken sie das Haus so gut, dass von außen nur seine Dächer zu sehen sind.'],()=>{
    // The passage: brick walls and a vault, with earth on top.
    const y1=5.35,l0=19.1,l1=32.4;brick(()=>{
      for(const s of [-1,1]){const r=[way(l0,s*1.6),way(l1,s*1.6),way(l1,s*2.75),way(l0,s*2.75)];wall(s>0?[...r].reverse():r,-1,y1,[],{under:false})}
      wall([way(l0,-1.7),way(l1,-1.7),way(l1,1.7),way(l0,1.7)],4.35,y1)
      for(const f of [face(way(l1,2.75),way(l1,-2.75)),face(way(l0,-2.75),way(l0,2.75))]){const mid=2.75,h=[[-1.6,DECK-.3],[1.6,DECK-.3]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([Math.cos(t)*1.6,2.75+Math.sin(t)*1.6])}k.plate(f.frame(mid,-.3),[[-1.8,DECK-.3],[1.8,DECK-.3],[1.8,y1-.05],[-1.8,y1-.05]],[h],.6)
        loose('#94614e',PLAIN,()=>arch(f,mid,DECK,2.75,1.6,.45,.06,12));loose('#a89a86',PLAIN,()=>{for(let i=0;i<8;i++)for(const u of [0,4.75])block(f,u,u+.75,1.2+i*.5,1.42+i*.5,.05)});loose('#8f8a7e',RUBBLE,()=>{for(let i=0;i<26;i++){const s=i%2?1:-1,o=2.9+roll()*3.4,[x,z]=f.at(mid+s*o,.2+roll()*1.2),q=mix(.25,.5);boulder(x,z,q,ground(x,z)-.1)}})}
    },'#a5806c')
    k.using({ink:'#6d8246',kind:PLAIN,loose:true},()=>k.solid([way(l0+.3,-2.7),way(l1-.3,-2.7),way(l1-.3,2.7),way(l0+.3,2.7)],y1,y1+.3));k.using({ink:'#a29887',kind:PAVING,loose:true},()=>k.lid([way(l0-.4,-1.65),way(l1+.4,-1.65),way(l1+.4,1.65),way(l0-.4,1.65)],DECK+.01))
  })
  k.water(outer,WATER)
  const flat=(ring,ink,y=.12)=>k.using({ink,loose:true},()=>{for(let i=0;i<ring.length-1;i++){const [a,b]=[ring[i],ring[i+1]],f=face(a,b),c=Math.ceil(f.long/4);for(let j=0;j<c;j++){const q=[[j,-1],[j+1,-1],[j+1,1],[j,1]].map(([t,o])=>f.at(t*f.long/c,o*(ring.w||1)));k.polygon(q.map(p=>V(p,ground(...p)+y)).reverse())}}})
  // The walk on the rampart, the ways outside.
  for(const p of [[[-33,-52.8],[48.2,-31],[50,-26],[26.5,43.6],[19,47.6],[-48,26.5],[-53,24],[-54.5,17],[-49,-9]],[[-33,-52.8],[-38,-48.5],[-46,-24]]])flat(Object.assign(p,{w:.6}),'#a49c7c',.1)
  const gravel='#b8b09c';flat(Object.assign([way(51,0),way(54.5,0)],{w:2}),gravel);flat(Object.assign([[-56,-122],[-63,-85],[-74,-26],[-86,55],[-89,75],[-89,90],[-85,104],[-69,130]],{w:1.7}),gravel);flat(Object.assign([[-76,38],[-69,49],[28,83],[57,91],[100,107]],{w:1.1}),gravel);flat(Object.assign([[57,91],[91,-1],[114,-63]],{w:1}),gravel);flat(Object.assign([[-63,-85],[15,-70],[107,-47]],{w:1}),gravel)
  story(['Tilting ground and garden','Turnierplatz und Garten'],['The herb and rose gardens were laid out beside the castle after its restoration. On the long lawn knights on horseback show a tournament in summer.','Kräuter- und Rosengarten entstanden nach der Restaurierung neben der Burg. Auf der langen Wiese zeigen Ritter zu Pferd im Sommer ein Turnier.'],()=>{
    const fence=p=>loose('#8d7d66',WOOD,()=>{for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]],y=ground(...a),v=ground(...b);k.beam([a[0],y+.95,a[1]],[b[0],v+.95,b[1]],.1);k.beam([a[0],y+.5,a[1]],[b[0],v+.5,b[1]],.08);k.beam([a[0],y-.2,a[1]],[a[0],y+1.1,a[1]],.14)}})
    fence([[-46,127],[-38,103],[-30,77],[-26,73],[-20,71],[-14,74],[-12,81],[-19,105],[-27,130]]);const c=[91,77];for(const r of [19,13,7])for(let q=0;q<4;q++)n.hedge(Array.from({length:6},(_,i)=>{const a=(q*90+20+i*14)/57.3;return [c[0]+Math.sin(a)*r,c[1]-Math.cos(a)*r]}),ground(...c),{h:r>15?1.5:.6,w:r>15?1:.6});n.hedge([[97,23],[123,32],[117,51]],.6,{h:1.6,w:1});n.hedge([[97,23],[90,40],[100,44]],.6,{h:1.6,w:1})
    for(let i=0;i<40;i++){const a=roll()*6.2832,r=[4,10,16][i%3],x=c[0]+Math.sin(a)*r,z=c[1]+Math.cos(a)*r;loose(['#a53a45','#d8c0c4','#c77a86'][i%3],PLAIN,()=>k.cone(x,z,.35,.12,ground(x,z)+.2,ground(x,z)+.8,6))}
  })
  for(const [a,b,d,e,r] of [[[72,-73],[80.8,-71.2],16.8,3.2,7.4],[[88.7,-70.1],[101,-67.7],15.6,3.4,8.2],[[38.4,108.8],[44.1,110.6],16.4,2.8,5.6],[[19.9,116.6],[39.6,122.9],8,3,7]]){const f=face(a,b);n.house(a,b,d,-.5,e+ground(...a),r+ground(...a),{ink:'#c5a48c',roof:TILE,kind:BRICK,front:[[ground(...a)+1.2,f.long>8?[2.5,6,f.long-2.5]:[f.long/2],{n:1,w:1,h:1.2,kind:'rect',over:false,frame:['#e6e0d2',.08]}]]})}
  const dry=(x,z)=>!within(outer,x,z)&&far(outer,x,z)>7&&!(x>66&&x<126&&z>16&&z<104)&&!(x>-50&&x<-6&&z>66&&z<135)&&!(x>66&&x<110&&z<-62&&z>-95)&&!(x>14&&x<54&&z>86&&z<126)&&Math.hypot(x+80,z)>9
  for(let i=0;i<620;i++){const a=roll()*6.2832,d=95+roll()**.8*480,x=Math.cos(a)*d,z=Math.sin(a)*d;if(dry(x,z)&&x>-70&&Math.sin(x*.014+1)*Math.cos(z*.012+.5)>-.15)tree(x,z,{h:8+roll()*8,kind:d>210?'crown':'round',ink:['#56693a','#667a42','#4c6234'][i%3]})}
  for(const [x,z] of [[-60.5,-80],[-62,-71],[-65,-58],[-66,-47],[-68,-42]])tree(x+0-4,z,{h:7})
  for(const [x,z,t] of [[...way(8,.4),110],[...way(8.4,-.5),110],[...way(14,.2),290],[...way(44,.5),110],[...P(12,18),40],[...P(13,18.6),210],[...P(8,21),120],[...P(17,15),300]])person(x,z,t,{y:Math.hypot(x+12,z)<16?1.12:DECK,coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66'][Math.floor(roll()*4)]})
  for(const [x,z,t] of [[-80,-20,60],[-79,-10,180],[50,-20,300],[95,60,20],[-22,60,200]])person(x,z,t,{})
}

export const castle={
  id:'spottrup',name:['Spøttrup Castle','Burg Spøttrup'],place:['Denmark','Dänemark'],spot:[8.78267,56.63963],zero:2.8,dem:'spottrup',usual:2025,seed:41,reach:130,
  soil:{uGrass:'#728a45',uDry:'#8b9155',uSoil:'#827a5c',uRock:'#7c7c58',uTree:'#4a6030'},sun:[232,36],air:['#86acd2','#dbe4e6'],haze:.00016,
  stages:[[2025,['Today','Heute'],['The bishop’s castle of about 1525 behind its ramparts, as restored from 1937 to 1941.','Die Bischofsburg von etwa 1525 hinter ihren Wällen, wie sie 1937 bis 1941 wiederhergestellt wurde.']]],
  home:[[-4,7,-2],250,15,82],cover:[[-6,7,-3],249,14,66],mini:{view:[[0,0,0],238,34,190],foot:-2.5},
  sights:[
    [['Gate tower','Torturm'],[-18,9,-7],262,4,40],[['South front','Südfront'],[-8,7,15],197,12,46],[['East front','Ostfront'],[13,7,2],107,13,50],[['Curtain wall and terrace','Wehrmauer und Terrasse'],[-12,7,-15],318,7,38],
    [['Court','Hof'],[1,6,-3],252,9,15],[['Way through the rampart','Weg durch den Wall'],[-42,4,-16],252,3,34],[['Moats and ramparts from above','Gräben und Wälle von oben'],[0,0,0],215,50,210]
  ],
  cuts:[],
  story:[
    ['Spøttrup came to the see of Viborg in 1404. Bishop Jørgen Friis began the castle after 1521 and gave it two moats and a rampart so high that it covers the walls against cannon. In 1534, in the civil war called the Count’s Feud, the peasant army of Skipper Clement attacked. The west end of the north wing burnt, but the castle held.','Spøttrup kam 1404 an das Bistum Viborg. Bischof Jørgen Friis begann die Burg nach 1521 und gab ihr zwei Gräben und einen so hohen Wall, dass er die Mauern gegen Kanonen deckt. 1534, im Bürgerkrieg der Grafenfehde, griff das Bauernheer von Skipper Clement an. Das Westende des Nordflügels brannte, doch die Burg hielt stand.'],
    ['With the Reformation the castle fell to the crown in 1536, and in 1579 to the councillor Henrik Below. Later owners had little money to change it, which is why so much is left. The state bought the decayed house in 1937; Mogens Clemmensen restored it and brought back part of its medieval shape. It opened as a museum in 1941.','Mit der Reformation fiel die Burg 1536 an die Krone und 1579 an den Reichsrat Henrik Below. Spätere Besitzer änderten wenig, deshalb ist so viel erhalten. 1937 kaufte der Staat das verfallene Haus; Mogens Clemmensen stellte es wieder her und gab ihm einen Teil seiner mittelalterlichen Gestalt zurück. 1941 wurde es als Museum eröffnet.']
  ],
  themes:[],
  sources:[['lex.dk: Spøttrup','https://lex.dk/Spøttrup'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines of walls, moats, ramparts and gardens follow OpenStreetMap. Heights and openings were read by scale from straight views of the south and the east front and from photographs of the gate side and the north. Expected error: about half a metre on the house, about one metre on the ramparts. Of the court only the corner with the round turret and the gate side are known from photographs; the other windows there are estimated. The inside is not shown.','Die Umrisse von Mauern, Gräben, Wällen und Gärten folgen OpenStreetMap. Höhen und Öffnungen wurden nach Maßstab aus geraden Ansichten der Süd- und der Ostfront und aus Fotografien der Torseite und der Nordseite abgelesen. Erwarteter Fehler: etwa ein halber Meter am Haus, etwa ein Meter an den Wällen. Vom Hof sind nur die Ecke mit dem runden Turm und die Torseite aus Fotografien bekannt; die übrigen Fenster dort sind geschätzt. Das Innere ist nicht dargestellt.'],
  land,build
}
