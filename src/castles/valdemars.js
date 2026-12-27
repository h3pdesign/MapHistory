import {ASHLAR,BRICK,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'

// Valdemars Slot. Outlines of the palace, the gatehouses, the barns, the pond, the walls and the coast from OpenStreetMap in metres around
// 10.6531 E, 55.02234 N; heights and windows by scale from a straight photograph of the east front, the others from photographs of the
// south, the north and the park side. Level 0 is the forecourt, the sea lies about 3.4 m below.
const SEA=-3.4,POND=-1.1,EAVES=14.1,PITCH=1.075,DOOR=32.3
/* The frame of the palace: s along the east front from its south corner, w away from it to the west. */
const P=(s,w)=>[16.1-.0653*s-.9979*w,31-.9979*s+.0653*w]
const pond=[[75,24.9],[88.3,24.5],[91.4,19.3],[192,12.1],[188.6,-38.3],[69.1,-30.4],[71,19.1]]
const small=[[106.9,-99],[108.6,-96.6],[121.4,-95.5],[124.3,-97.9],[126.3,-103.3],[125.9,-111.4],[123.6,-113],[107.7,-112.4]]
const park=[[-24.9,-93],[-38.1,-96.2],[-42.7,-95.8],[-49,-91.3],[-48.5,-88.4],[-46.6,-85.6],[-41.2,-84.2],[-32.2,-85.9],[-22.8,-82.4],[16.3,-84],[27.4,-86.4],[32.8,-90.8],[32.7,-94.3],[26.2,-97.7],[-17.4,-96.5]]
const sound=[[394.6,-405.2],[406.4,-374.2],[390.7,-272.5],[381.1,-238.1],[320.8,-98.6],[254.8,18],[222.6,80.5],[201,129.6],[214.7,190],[204.7,191.6],[183.7,104.4],[150.4,101.6],[124.4,108.4],[112.6,107.8],[97.8,101],[75.4,95.7],[54.4,101.6],[-24.7,138.7],[-61.2,158.7],[-77.2,172.1],[-100.9,199.2],[-135.7,192.2],[-205,191.3],[-264,222.7],[-285.4,246.4],[-307.7,288.5],[-363.4,420],[900,900],[1200,-420]]
const cove=[[-420,198.7],[-396.7,220],[-345.9,197.6],[-299.1,163.7],[-275.8,135.5],[-257.7,110.9],[-215.5,116],[-182.8,98.5],[-168.3,69.6],[-128.9,52.5],[-105,38],[-109.1,-24.6],[-96.1,-32.1],[-89.6,-44.4],[-82.8,-68],[-80.4,-99.4],[-74,-114.8],[-92.5,-199.3],[-168.3,-280.5],[-176.2,-303.5],[-244.9,-420],[-365,-420],[-382,-315.3],[-362,-275.8],[-370.7,-150],[-379.6,-92],[-389.8,-68.6],[-420,-31.3]]
const isle=(x,z)=>Math.hypot((x-131)/21,(z+9)/10.5)
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  for(const r of [sound,cove])if(within(r,x,z))return SEA-Math.min(2.5,.15+far(r,x,z)*.12)
  if(natural<SEA+.6&&Math.hypot(x,z)>430)return SEA-1.5
  const e=Math.min(far(sound,x,z),far(cove,x,z)),h=Math.hypot(x-90,z);let y=.05+(Math.max(SEA+1.2,Math.min(natural,1+h*.02))-.05)*soft(h,190,420)
  y=SEA-.15+(y-SEA+.15)*soft(e,-1,11)
  for(const r of [pond,small,park]){const d=far(r,x,z);if(within(r,x,z)){y=POND-Math.min(1.3,.25+d*.4);if(r===pond)y=Math.max(y,POND+.45*soft(1.15-isle(x,z),0,.4)-1.3*soft(isle(x,z),1,1.2))}else y=Math.min(y,POND-.1+(y-POND+.1)*soft(d,-.3,2.6))}
  return y
}
const RED='#b57f69',STONE='#b3ad9e',WHITE='#ebe9e2',DARK='#2b2523',SLAB='#7c8289',CREAM='#e8dfc9',LIMEW='#ece8dd',YELLOW='#dfb359',TILE='#c9704a',BROWN='#6d5448',GREEN='#2e4a3d',BELL='#9b3b36'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLAB,metal:'#33383a'}),{rows,block,arch,loose,quoins}=m,n=nordic(k,m,{brick:'#98583f',pale:RED,tile:TILE,iron:'#33383a'}),{person,tree,banner,boat}=props(k,ground),{peaked}=renaissance(k,m,n,{stone:STONE,brick:RED})
  const {roll}=k,wall=n.wall,story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=draw=>k.using({ink:RED,kind:BRICK},draw),mix=(a,b)=>a+(b-a)*roll(),V=([x,z],y)=>[x,y,z],up=(ink,kind,...q)=>{const [a,b,c]=q,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.using({ink,kind},()=>k.polygon(y>0?q:[...q].reverse()))}
  const tones={inks:['#a8715b','#c08b75','#9f6853','#ba8570','#c59784']},patches=(f,u0,u1,y0,y1,many,open)=>n.patches(f,u0,u1,y0,y1,many,open,tones)
  /* White casements in a sandstone frame with ears; below, a low pediment. */
  const win=(f,y,list,{w=1.5,h=3.15,peak=false}={})=>{for(const u of list){loose(STONE,PLAIN,()=>{const e=w/2+.09;for(const s of [-1,1]){const b=(a,c,y0,y1,o)=>block(f,Math.min(u+s*a,u+s*c),Math.max(u+s*a,u+s*c),y0,y1,o);b(e,e+.17,y,y+h,.06);for(const v of [0,.31,.62,.92])b(e,e+.27,y+h*v,y+h*v+.24,.08)}block(f,u-e-.27,u+e+.27,y+h+.09,y+h+.28,.09);block(f,u-e-.3,u+e+.3,y-.2,y,.16);block(f,u-.2,u+.2,y+h+.09,y+h+(peak?.3:.42),.13);for(const s of [-1,1])block(f,u+s*(e-.1)-.12,u+s*(e-.1)+.12,y-.4,y-.2,.1)});if(peak)peaked(f,u,y+h+.36,w+1.05,.42,.24)
      loose(WHITE,PLAIN,()=>{block(f,u-.07,u+.07,y,y+h,-.1,-.24);block(f,u-w/2,u+w/2,y+h*.32,y+h*.32+.07,-.1,-.24);block(f,u-w/2,u+w/2,y+h*.655,y+h*.655+.1,-.1,-.24)})}
    return rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,frame:[WHITE,.09],bars:[4,6,WHITE],deep:.22}]])}
  const LOWER=4.05,UPPER=9.35,two=(f,list)=>[...win(f,LOWER,list,{peak:true}),...win(f,UPPER,list,{h:3.4})]
  const cellar=(f,list,doors=[])=>[...n.bowed(f,.3,list,{rim:0,frame:[WHITE,.09],bars:[4,3,WHITE],deep:.2,sill:true,ink:STONE,w:1.3,h:1.25,rise:.22,field:RED}),...n.bowed(f,-.1,doors,{rim:0,frame:[WHITE,.11],bars:[4,5,WHITE],deep:.2,sill:false,w:1.4,h:1.75,rise:.22,field:RED})]
  /* A pointed window of the chapel with two lights. */
  const gothic=(f,list)=>{const y=4.9,w=2,h=5.2;for(const u of list){const L=t=>{const R=w*1.02,s=y+h-Math.sqrt(R*R-(R-w/2)**2),a=t*Math.acos((R-w/2)/R);return [w/2-R+R*Math.cos(a),s+R*Math.sin(a)]};loose('#9c5a44',PLAIN,()=>{for(const [q,o] of [[.16,.05],[.36,.09]])for(const s of [-1,1]){block(f,Math.min(u+s*(w/2+q-.18),u+s*(w/2+q)),Math.max(u+s*(w/2+q-.18),u+s*(w/2+q)),y,L(0)[1],o);for(let i=0;i<7;i++){const [a,b]=L(i/7),[c,d]=L((i+1)/7),g=1+q/w*1.75;const A=n.at(f,u+s*a*g,L(0)[1]+(b-L(0)[1])*g,o-.06),B=n.at(f,u+s*c*g,L(0)[1]+(d-L(0)[1])*g,o-.06);k.beam(A,B,.18,.16)}}
      block(f,u-.07,u+.07,y,y+h-1.75,-.12,-.3);for(const s of [-1,1])arch(f,u+s*w/4,y+h-1.9,y+h-1.9,w/4-.06,.11,-.1,7)});loose(STONE,PLAIN,()=>block(f,u-w/2-.3,u+w/2+.3,y-.22,y,.14))}
    return rows(f,[[y,list,{n:1,w,h,kind:'pointed',over:false,sill:false,deep:.4,bars:[6,12,'#4a4a47']}]])}
  const anchor=(f,list,y)=>loose('#3a2c28',IRON,()=>{for(const u of list){block(f,u-.05,u+.05,y,y+.85,.07);block(f,u-.24,u+.24,y+.52,y+.62,.07);for(const s of [-1,1])k.beam(n.at(f,u,y+.6,.05),n.at(f,u+s*.2,y+.85,.05),.06)}})
  const pipe=(f,u)=>loose('#56504c',IRON,()=>{const [x,z]=f.at(u,.16);k.cone(x,z,.075,.075,-.2,13.4,6);block(f,u-.14,u+.14,13.2,13.6,.28)})
  /* A small dormer with a pointed hat on a slope: y its sill. */
  const louver=(f,u,y)=>{const o=-(y-EAVES)/PITCH+.32,w=.44;loose('#6b3b36',WOOD,()=>block(f,u-w,u+w,y,y+1.05,o,o-1.5));loose('#262b30',GLASS,()=>n.sheet(f,[[u-w+.12,y+.14],[u+w-.12,y+.14],[u+w-.12,y+.92],[u-w+.12,y+.92]],o+.015));loose('#6b3b36',WOOD,()=>{block(f,u-.025,u+.025,y+.14,y+.92,o+.03,o);block(f,u-w+.1,u+w-.1,y+.5,y+.55,o+.03,o)})
    const p=(a,v,q)=>n.at(f,u+a,v,o+q),e=w+.3,a=p(-e,y+.98,.3),b=p(e,y+.98,.3),c=p(e,y+1.12,-1.5),d=p(-e,y+1.12,-1.5),t=p(0,y+1.75,-.35);for(const q of [[a,b,t],[b,c,t],[d,a,t]])up('#8f979d',PLAIN,...q);loose('#8f979d',PLAIN,()=>{k.quad(b,a,d,c)});loose('#6d757b',IRON,()=>k.cone(t[0],t[2],.07,.015,t[1]-.12,t[1]+.6,5))}
  const chimney=(s,w,y0,y1,l=1.35,b=1)=>{const g=frame(...P(s,w),-3.75);k.using({ink:'#a4604a',kind:BRICK},()=>k.box(g,l,b,y0,y1));loose('#8c4f3c',BRICK,()=>{k.box(g,l+.2,b+.2,y1-.5,y1-.36);k.box(g,l+.28,b+.28,y1-.16,y1)});loose(DARK,PLAIN,()=>k.box(g,l-.4,b-.4,y1,y1+.05))}

  const E=face(P(0,0),P(64.3,0)),S=face(P(0,33),P(0,0)),N=face(P(64.3,0),P(64.3,33)),WN=face(P(64.3,33),P(51.5,33)),CN=face(P(51.5,33),P(51.5,22.4)),W=face(P(51.5,22.4),P(13,22.4)),CS=face(P(13,22.4),P(13,33)),WS=face(P(13,33),P(0,33))
  brick(()=>{
    let open=[]
    story(['East front','Ostfront'],['The house was built from 1635 to 1643 to a design by Hans van Steenwinckel the Younger, for a son of King Christian IV. It first had curved gables; the plain hipped roof came with the changes after 1678.','Das Haus entstand von 1635 bis 1643 nach einem Entwurf Hans van Steenwinckels des Jüngeren für einen Sohn König Christians IV. Es hatte zunächst geschweifte Giebel; heute trägt es ein schlichtes Walmdach.'],()=>{
      const ax=[14.7,19.5,24.2,27.55,36.95,40.35,45.1,49.9,55.75,60.6]
      open=[...two(E,ax),...win(E,UPPER,[DOOR],{h:3.4}),...gothic(E,[3.4,8.45]),...cellar(E,[2.9,6.1,13.6,19.7,24,40.4,44.5,47.6,50.7,58.1,61.4],[9.2,16.7,55]),...rows(E,[[3.35,[DOOR],{n:1,w:1.75,h:3.7,kind:'round',over:false,sill:false,back:'door',deep:.55}]])]
      patches(E,.5,63.8,.6,13.2,2600,open);anchor(E,[1.4,6.1,11.1],10.8);anchor(E,[12.4,17.1,21.8,25.9,29.8,34.8,38.7,42.8,47.6,52.8,58.2],7.9);for(const u of [1,21.9,42.9,63.3])pipe(E,u)
    })
    story(['Palace chapel','Schlosskapelle'],['The chapel fills the south wing. Its pointed windows belong to the restoration of 1879 and 1880.','Die Kapelle füllt den Südflügel. Ihre Spitzbogenfenster gehören zur Restaurierung von 1879 und 1880.'],()=>{
      const o=[...gothic(S,[4,8.1,14,18.4,24.3,28.7]),...cellar(S,[4.2,8,18.4,24.4,28.6],[14])];open.push(...o);patches(S,.5,32.5,.6,13.2,1350,o);anchor(S,[2,6.1,11,16.2,21.4,26.5,31.2],10.9);pipe(S,16.1)
    })
    story(['Park side','Parkseite'],['Two short wings reach out towards the park in the west. The south one holds the chapel and shows a plain wall.','Zwei kurze Flügel greifen nach Westen zum Park aus. Der südliche enthält die Kapelle und zeigt eine glatte Wand.'],()=>{
      const cu=[2.2,6.9,11.6,16.4,21.1,25.8,30.5,35.2],o=[...two(W,cu),...cellar(W,cu.filter((_,i)=>i%2===1)),...two(WN,[2.7,8]),...cellar(WN,[2.7],[8]),...two(CN,[3.4,7.6]),...two(CS,[7.2]),...two(N,[2.6,7.3,12,16.7,21.4,26.1,30.6]),...cellar(N,[2.6,7.3,16.7,21.4,30.6],[12])]
      open.push(...o);patches(W,.3,38.2,.6,13.2,1300,o);patches(WN,.3,12.5,.6,13.2,480,o);patches(WS,.3,12.7,.6,13.2,480,[]);patches(N,.5,32.5,.6,13.2,1200,o);patches(CN,.2,10.4,.6,13.2,350,o);patches(CS,.2,10.4,.6,13.2,350,o);anchor(WS,[3,6.5,9.8],10.7);anchor(W,cu.map(u=>u+2.35).slice(0,7),7.9);anchor(WN,[.9,5.3,11],7.9);anchor(N,[5,9.6,14.3,19,23.7,28.4],7.9);pipe(W,.3);pipe(WN,12.5);pipe(CS,.3)
      loose('#4c4038',WOOD,()=>{k.solid([W.at(.2,0),W.at(.2,2.6),W.at(5,2.6),W.at(5,0)].reverse(),3.5,3.7);for(const u of [.4,2.6,4.8]){k.beam(n.at(W,u,-.2,2.4),n.at(W,u,4.7,2.4),.14);}for(const y of [4.2,4.7])k.beam(n.at(W,.2,y,2.5),n.at(W,5,y,2.5),.08);for(let i=0;i<10;i++)k.solid([W.at(5+i*.32,.9),W.at(5+i*.32,2.4),W.at(5.32+i*.32,2.4),W.at(5.32+i*.32,.9)].reverse(),3.2-i*.34,3.3-i*.34)})
    })
    wall([P(0,0),P(64.3,0),P(64.3,33),P(51.5,33),P(51.5,22.4),P(13,22.4),P(13,33),P(0,33)],-1.2,EAVES,open,{under:false})
    for(const f of [E,S,N,WN,CN,W,CS,WS]){const L=f.long;loose(CREAM,PLAIN,()=>{block(f,-.12,L+.12,13.25,13.5,.12);block(f,-.2,L+.2,13.5,13.75,.22);block(f,-.32,L+.32,13.75,EAVES-.12,.36)});loose('#a8705a',PLAIN,()=>{block(f,-.05,L+.05,3.2,3.42,.09)});loose('#a19b8e',ASHLAR,()=>block(f,-.05,L+.05,-1,.35,.07))
      for(const u of [0,L])if(!(f===CN&&u>0||f===W||f===CS&&u===0))quoins(f,u,.4,13.2,{ink:'#aaa394',w:.95,h:.62,out:.05})}
    roof()
    portal()
  })
  function roof(){story(['Slate roof','Schieferdach'],['A great hipped roof covers the main house and both wings. Three staggered rows of small dormers let air into the lofts.','Ein großes Walmdach deckt Haupthaus und Seitenflügel. Drei versetzte Reihen kleiner Gauben lassen Luft auf die Böden.'],()=>{
    const o=.55,e=EAVES-o*PITCH,H=(d)=>EAVES+d*PITCH,q=(s,w,y)=>V(P(s,w),y),M=11.2,T=H(M),sl=(...v)=>up(SLAB,SLATE,...v),A=q(M,M,T),B=q(64.3-M,M,T)
    sl(q(-o,-o,e),q(64.3+o,-o,e),B,A);sl(q(-o,-o,e),A,q(-o,22.4+o,e));sl(q(64.3+o,-o,e),q(64.3+o,22.4+o,e),B);sl(q(-o,22.4+o,e),A,B,q(64.3+o,22.4+o,e))
    for(const [a,b] of [[0,13],[51.5,64.3]]){const c=(a+b)/2,h=(b-a)/2,t=H(h),R1=q(c,33-h,t),R0=q(c,h+1,t);sl(q(a-o,33+o,e),q(b+o,33+o,e),R1);sl(q(a-o,33+o,e),R1,R0,q(a-o,8,e));sl(q(b+o,33+o,e),R1,R0,q(b+o,8,e));loose('#666c72',PLAIN,()=>{k.beam(R0,R1,.3,.18);for(const s of [a-o,b+o])k.beam(q(s,33+o,e),R1,.24,.14)});chimney(c,33-h-.8,t-1.4,t+1.7)}
    loose('#666c72',PLAIN,()=>{k.beam(A,B,.34,.2);k.beam(q(-o,-o,e),A,.26,.16);k.beam(q(64.3+o,-o,e),B,.26,.16);const g=(...v)=>{for(let i=0;i<v.length-1;i++)k.beam(q(...v[i],e+.02),q(...v[i+1],e+.02),.2,.16)};g([-o,-o],[64.3+o,-o],[64.3+o,33+o],[51.5-o,33+o],[51.5-o,22.4+o],[13+o,22.4+o],[13+o,33+o],[-o,33+o],[-o,-o])})
    for(const s of [11.6,22,32.6,42.9,52.9])chimney(s,M,T-1.6,T+1.8)
    for(const u of [6.1,16.2,26.9,37.6,48.5,58.4])louver(E,u,16.5);for(const u of [11,21.5,32.3,43.1,53.4])louver(E,u,19.5);for(const u of [16,26.9,37.6,48.6])louver(E,u,22.5)
    for(const u of [7.5,13,18.7,25.4])louver(S,u,16.4);louver(S,25.4,19.7);for(const u of [7.6,14.3,20,25.5])louver(N,u,16.4);louver(N,7.6,19.7);louver(WN,6.4,16.8);louver(WS,6.5,16.8);louver(CN,3.6,16.5);louver(CN,6.6,16.5)
    for(const u of [4.5,14,23.5,33])louver(W,u,16.5);for(const u of [9.2,18.8,28.4])louver(W,u,19.5);for(const u of [14,23.5])louver(W,u,22.4)
    // Lichen on the slates.
    for(let i=0;i<650;i++){const u=mix(3,61),d=mix(.8,9.8);if(u<d+1||u>63.3-d)continue;const w=mix(.2,.8),h=mix(.12,.3);loose(['#777866','#6b6f70','#8c9296','#84836c'][i%4],PLAIN,()=>k.quad(...[[u,d],[u+w,d],[u+w,d+h],[u,d+h]].map(([a,t])=>n.at(E,a,H(t)+.03,-t+.02))))}
  })}
  function portal(){story(['Portal and stairs','Portal und Freitreppe'],['The sandstone portal stands on the high main floor. Broad steps lead up to it from the forecourt.','Das Sandsteinportal liegt am hohen Hauptgeschoss. Breite Stufen führen vom Vorhof hinauf.'],()=>{
    const f=E,c=DOOR,S1='#c9c2b0';loose(S1,PLAIN,()=>{
      for(const s of [-1,1]){const b=(a,d,y0,y1,o)=>block(f,Math.min(c+s*a,c+s*d),Math.max(c+s*a,c+s*d),y0,y1,o);b(.88,1.82,3.3,7.75,.2);b(.86,1.86,3.3,3.9,.3);for(let i=0;i<7;i++)b(i%2?1.08:.98,1.8,4+i*.5,4.4+i*.5,.3);b(.84,1.88,6.1,6.28,.36);b(1.15,1.75,8.35,8.6,.32)}
      block(f,c-.95,c+.95,7.12,7.75,.2);arch(f,c,6.2,6.2,.88,.32,.3,12);block(f,c-.16,c+.16,6.95,7.6,.42);block(f,c-1.95,c+1.95,7.7,7.85,.4);block(f,c-1.85,c+1.85,7.85,8.2,.26);block(f,c-2.05,c+2.05,8.2,8.36,.5)
      for(const s of [-1,1]){const p=[[2.1,8.36],[2.1,8.5],[.75,9.15],[.75,8.36]].map(([a,y])=>[c+s*a,y]);n.sheet(f,s<0?p:p.reverse(),.34);k.beam(n.at(f,c+s*2.15,8.5,.2),n.at(f,c+s*.72,9.2,.2),.5,.16)}
      block(f,c-.62,c+.62,8.36,9.1,.36)});loose('#bb9a55',PLAIN,()=>{for(const s of [-1,1]){const [x,y,z]=n.at(f,c+s*.33,8.45,.4);k.cone(x,z,.2,.26,y,y+.4,8);k.cone(x,z,.26,.04,y+.4,y+.72,8)}})
    loose('#33302c',IRON,()=>{for(const s of [-1,1]){k.beam(n.at(f,c+s*2.55,5.3,.05),n.at(f,c+s*2.55,5.6,.75),.07);k.beam(n.at(f,c+s*2.55,6.1,.05),n.at(f,c+s*2.55,5.6,.75),.05);const [x,,z]=n.at(f,c+s*2.55,0,.75);k.cone(x,z,.1,.24,5.65,6.15,6);k.cone(x,z,.26,.02,6.15,6.5,6)}})
    // The landing over its cellar door, the narrow flight and the broad steps.
    const g=(a,b,o0,o1,y0,y1)=>k.solid([f.at(c+a,o1),f.at(c+b,o1),f.at(c+b,o0),f.at(c+a,o0)],y0,y1,{under:false}),PALE='#b9b4a7'
    brick(()=>g(-3.7,3.7,0,2.7,-.4,3.12));loose(PALE,ASHLAR,()=>{g(-3.8,3.8,0,2.85,3.1,3.3);g(-3.75,3.75,0,2.76,-.5,.35)});loose(DARK,PLAIN,()=>{for(const s of [-1,1])n.sheet(f,[[c+s*2.85-.45,.05],[c+s*2.85+.45,.05],...Array.from({length:7},(_,i)=>[c+s*2.85+Math.cos(i/6*Math.PI)*.45,1.6+Math.sin(i/6*Math.PI)*.45])],2.72)})
    loose('#9c9a93',ASHLAR,()=>{for(let i=0;i<11;i++)g(-1.65,1.65,2.7+i*.33,3.04+i*.33,-.3,3.3-(i+1)*.175);for(let i=0;i<8;i++)g(-3.7-i*.3,3.7+i*.3,2.7+i*.1,6.4+i*.36,-.3,1.35-i*.17)})
    loose('#cfcabd',ASHLAR,()=>{for(const [a,o,y0,y1] of [[3.55,2.6,3.3,4.45],[1.9,2.6,3.3,4.45],[1.9,6.1,.9,2.45],[3.55,.35,3.3,4.45]])for(const s of [-1,1]){const h=f.frame(c+s*a,o);k.box(h,.5,.5,y0,y1);k.box(h,.64,.64,y1,y1+.14)}})
    loose(DARK,IRON,()=>{const bar=(a,o,y,b,q,v)=>{const A=n.at(f,c+a,y+.95,o),B=n.at(f,c+b,v+.95,q);k.beam(A,B,.06);k.beam(n.at(f,c+a,y+.12,o),n.at(f,c+b,v+.12,q),.05);for(let i=1;i<12;i++){const t=i/12,p=n.at(f,c+a+(b-a)*t,y+(v-y)*t,o+(q-o)*t);k.beam([p[0],p[1]+.12,p[2]],[p[0],p[1]+.95,p[2]],.03)}};for(const s of [-1,1]){bar(s*1.9,2.6,3.3,s*3.55,2.6,3.3);bar(s*3.55,.35,3.3,s*3.55,2.6,3.3);bar(s*1.9,2.7,3.3,s*1.9,6.1,1.4)}})
    for(const s of [-1,1]){const [x,z]=f.at(c+s*6.9,8.6);m.vase(x,0,z,1.35,{ink:'#d7d4cb',fill:'#7a8f4a'});const [a,b]=f.at(c+s*5.9,9.6);loose(DARK,IRON,()=>{k.cone(a,b,.2,.1,0,.8,8);k.cone(a,b,.06,.05,.8,3.4,6);k.cone(a,b,.12,.26,3.4,3.95,6);k.cone(a,b,.28,.02,3.95,4.3,6)})}
  })}
  for(const u of [4.6,11.3,15.2,18.3,21.9,25.8,38.7,42.4,46.1,49.1,53,56.7,59.8,62.9]){const [x,z]=E.at(u,.9),h=mix(1.7,2.9);loose(['#4f6434','#5a7040','#47582e'][Math.floor(roll()*3)],LEAVES,()=>{k.cone(x,z,.5,.8,0,h*.45,7);k.cone(x,z,.8,.25,h*.45,h,7)})}

  /* ---- Gatehouses, barns, walls and the tea pavilion ---- */
  const lime=draw=>k.using({ink:LIMEW,kind:PLASTER},draw),yellow=draw=>loose(YELLOW,PLASTER,draw)
  const rustic=(f,a,b,y0,y1)=>yellow(()=>{for(let y=y0;y<y1-.1;y+=.42)block(f,a,b,y,Math.min(y1,y+.38),.07)})
  const pane=(f,list,y,w=1.05,h=1.5)=>{yellow(()=>{for(const u of list){for(const s of [-1,1])block(f,Math.min(u+s*(w/2+.08),u+s*(w/2+.3)),Math.max(u+s*(w/2+.08),u+s*(w/2+.3)),y-.1,y+h+.3,.06);block(f,u-w/2-.3,u+w/2+.3,y+h+.08,y+h+.3,.06);block(f,u-w/2-.3,u+w/2+.3,y-.28,y-.06,.09)}});return rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,frame:[WHITE,.08],bars:[4,4,WHITE],deep:.14}]])}
  story(['Gatehouses','Torhäuser'],['G. D. Tschierske added a new court with barns, two gatehouses and a tea pavilion from 1749 to 1754. The public road still runs through both gates.','G. D. Tschierske fügte von 1749 bis 1754 einen neuen Hof mit Scheunen, zwei Torhäusern und einem Teepavillon hinzu. Die Landstraße führt noch heute durch beide Tore.'],()=>{
    for(const [a,b,deep] of [[[74.9,38.7],[51.9,40.3],9.6],[[48.4,-47.7],[72.3,-48.8],10.9]]){
      const f=face(a,b),g=face(f.at(f.long,-deep),f.at(0,-deep)),l=face(f.at(0,-deep),f.at(0)),r=face(f.at(f.long),f.at(f.long,-deep)),L=f.long,c=L/2,H=6.3,x3=[2.2,5,7.8,L-7.8,L-5,L-2.2],A=x3.slice(0,3),B=x3.slice(3),low=[[...pane(f,A,.95),...pane(g,B,.95)],[...pane(f,B,.95),...pane(g,A,.95)]],o=[f,g].flatMap(q=>pane(q,[...x3,c],3.9,1.05,1.45)).concat([l,r].flatMap(q=>pane(q,[deep/2],3.9)))
      lime(()=>{for(const [i,[p,q]] of [[0,c-1.7],[c+1.7,L]].entries())wall([f.at(p),f.at(q),f.at(q,-deep),f.at(p,-deep)],-.8,3.6,low[i],{under:false});wall([f.at(0),f.at(L),f.at(L,-deep),f.at(0,-deep)],3.58,H,o)
        for(const q of [f,g]){const h=[[-1.6,-.3],[1.6,-.3]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([Math.cos(t)*1.6,1.75+Math.sin(t)*1.6])}k.plate(q.frame(c,-.3),[[-1.75,-.3],[1.75,-.3],[1.75,3.62],[-1.75,3.62]],[h],.6);yellow(()=>{arch(q,c,0,1.75,1.6,.35,.08,12);for(const s of [-1,1])block(q,c+s*2.55-.22,c+s*2.55+.22,0,H-.3,.07)})
          const t=3;k.plate(q.frame(c,-.1),[[-t,H],[t,H],[0,H+1.75]],[],.4);loose(LIMEW,PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(q,c+s*(t+.25),H+.02,.1),n.at(q,c,H+1.95,.1),.5,.2)});loose('#9d9a90',PLAIN,()=>arch(q,c,H+.75,H+.75,.32,.14,.14,10,0,360))
          for(const s of [-1,1]){const p=(u,y,o)=>n.at(q,c+u,y,o);up('#4d5055',TILES,p(s*(t+.35),H-.05,.2),p(0,H+1.95,.2),p(0,H+1.95,-1.9),p(s*(t+.35),H-.05,.1))}}})
      for(const q of [f,g,l,r]){rustic(q,0,.85,.45,H-.35);rustic(q,q.long-.85,q.long,.45,H-.35);loose('#6e747a',PLAIN,()=>{for(const [p,t] of q===f||q===g?[[0,c-1.7],[c+1.7,L]]:[[0,deep]])block(q,p,t,-.6,.45,.06)});loose(LIMEW,PLAIN,()=>{block(q,-.1,q.long+.1,H-.35,H-.1,.2);block(q,-.2,q.long+.2,H-.12,H+.05,.35)})}
      const e=(u,o,y)=>V(f.at(u,o),y),d=deep/2,t=.5,y1=H+d*1.05,R0=e(d,-d,y1),R1=e(L-d,-d,y1),k0=H-t*1.05+.1;for(const v of [[e(-t,t,k0),e(L+t,t,k0),R1,R0],[e(-t,-deep-t,k0),e(L+t,-deep-t,k0),R1,R0],[e(-t,t,k0),R0,e(-t,-deep-t,k0)],[e(L+t,t,k0),R1,e(L+t,-deep-t,k0)]])up('#4d5055',TILES,...v)
      for(const u of [d+1.2,L-d-1.2])loose('#d9d5ca',PLASTER,()=>{const h=f.frame(u,-d);k.box(h,1.3,.8,y1-1,y1+1);k.box(h,1.5,1,y1+.85,y1+1.05)})
      // The red bell turret.
      const h=f.frame(c,-d),q=1.75,ring=[f.at(c-q,-d+q),f.at(c+q,-d+q),f.at(c+q,-d-q),f.at(c-q,-d-q)];k.using({ink:BELL,kind:PLASTER},()=>{k.solid(ring,y1-3.2,y1+1.1,{under:false});for(const s of facesOf(ring)){const w=s.long,v=[[-.72,y1+1.3],[.72,y1+1.3]];for(let i=0;i<=10;i++){const a=i/10*Math.PI;v.push([Math.cos(a)*.72,y1+3.1+Math.sin(a)*.72])}k.plate(s.frame(w/2,-.17),[[-w/2,y1+1.05],[w/2,y1+1.05],[w/2,y1+4.6],[-w/2,y1+4.6]],[v],.34);block(s,-.08,w+.08,y1+1,y1+1.15,.1);block(s,-.15,w+.15,y1+4.35,y1+4.65,.2)
        loose('#e9e7df',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>n.at(s,w/2+Math.cos(i*.3927)*.5,y1+.2+Math.sin(i*.3927)*.5,.05))));loose('#3c5668',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>n.at(s,w/2+Math.cos(i*.3927)*.4,y1+.2+Math.sin(i*.3927)*.4,.06))))}})
      const [x,z]=[h.x,h.z],rr=(s,y)=>ring.map(([a,b])=>[x+(a-x)*s,y,z+(b-z)*s]),st=[[1.12,y1+4.62],[1.02,y1+5.1],[.78,y1+5.7],[.42,y1+6.1],[.05,y1+6.25]];for(let i=0;i<4;i++){const p=rr(...st[i]),v=rr(...st[i+1]);for(let j=0;j<4;j++){const w=(j+1)%4;up('#a34843',PLAIN,p[j],p[w],v[w],v[j])}}n.vane(x,z,y1+6.1,1.8);loose('#6d6a4c',IRON,()=>{k.cone(x,z,.42,.25,y1+2.4,y1+3,10);k.cone(x,z,.25,.08,y1+3,y1+3.3,10)})
      k.using({ink:'#a39d90',kind:PAVING,loose:true},()=>k.lid([f.at(c-1.7,.2),f.at(c+1.7,.2),f.at(c+1.7,-deep-.2),f.at(c-1.7,-deep-.2)],.1))
    }
  })
  /* A long barn with half-hipped ends and gabled doors in the eaves. */
  const barn=(a,b,deep,{roof=TILE,eaves=4.3,ridge=10.2,gates=[],every=4.2,ends=false}={})=>{
    const f=face(a,b),L=f.long,g=face(f.at(L,-deep),f.at(0,-deep)),l=face(f.at(0,-deep),f.at(0)),r=face(f.at(L),f.at(L,-deep)),d=deep/2,sl=(ridge-eaves)/d,at=Array.from({length:Math.floor((L-3)/every)},(_,i)=>2.4+i*every).filter(u=>!gates.some(q=>Math.abs(q-u)<2.1)),w={n:1,w:1.05,h:1.2,kind:'rect',over:false,sill:true,ink:'#d9d4c8',frame:['#7d3a35',.08],bars:[2,3,'#7d3a35'],deep:.15},o=[...rows(f,[[1.5,at,w],[.05,gates,{n:1,w:1.7,h:2.7,kind:'rect',over:false,sill:false,back:'door',deep:.2}]]),...rows(g,[[1.5,at,w]]),...ends?rows(l,[[.05,[deep*.29,deep*.71],{n:1,w:3,h:3.3,kind:'round',over:true,ink:'#d9d4c8',sill:false,back:'door',deep:.25}]]):[],...ends?rows(r,[[.05,[deep*.29,deep*.71],{n:1,w:3,h:3.3,kind:'round',over:true,ink:'#d9d4c8',sill:false,back:'door',deep:.25}]]):[]]
    lime(()=>wall([a,b,f.at(L,-deep),f.at(0,-deep)],-.8,eaves,o,{under:false}));loose('#777a7c',PLAIN,()=>{for(const q of [f,g])block(q,0,q.long,-.6,.4,.05)});yellow(()=>{for(const q of [f,g,l,r])for(const u of [.3,q.long-.3])block(q,u-.3,u+.3,.4,eaves-.05,.06);for(const q of gates)for(const s of [-1,1])block(f,q+s*1.15-.18,q+s*1.15+.18,.4,eaves-.1,.06)})
    const cut=.52,yc=eaves+(ridge-eaves)*cut,wc=d*(1-cut);lime(()=>{for(const q of [l,r])k.plate(q.frame(d,-.2),[[-d,eaves-.02],[d,eaves-.02],[wc,yc],[-wc,yc]],[],.4)});for(const q of [l,r])loose('#7d3a35',WOOD,()=>block(q,d-.6,d+.6,yc-1.9,yc-.6,.05))
    const e=(u,v,y)=>V(f.at(u,v),y),t=.4,low=eaves-t*sl,hx=wc*.95;for(const s of [1,-1]){const z=o=>s>0?o:-deep-o;up(roof,TILES,e(-t,z(t),low),e(L+t,z(t),low),e(L+t,z(-(d-wc)),yc),e(L-hx,-d,ridge),e(hx,-d,ridge),e(-t,z(-(d-wc)),yc))}
    for(const [u,s] of [[-t,1],[L+t,-1]])up(roof,TILES,e(u,-(d-wc)+.2,yc-.05),e(u,-(d+wc)-.2,yc-.05),e(u+s*(hx+t),-d,ridge));loose(roof,PLAIN,()=>k.beam(e(hx,-d,ridge+.06),e(L-hx,-d,ridge+.06),.3,.2))
    for(const u of gates){const w1=1.75,top=eaves+1.6,pk=top+2;lime(()=>{k.plate(f.frame(u,-.05),[[-w1,eaves-.1],[w1,eaves-.1],[w1,top],[0,pk],[-w1,top]],[],.4);});loose('#7d3a35',WOOD,()=>block(f,u-.65,u+.65,eaves+.25,eaves+1.75,.17));for(const s of [-1,1]){const p=(q,y,v)=>n.at(f,u+q,y,v);lime(()=>{const q=[p(s*w1,eaves,.1),p(s*w1,top,.1),p(s*w1,top,-(top-eaves)/sl-.1)];k.polygon(s>0?[...q].reverse():q)});up(roof,TILES,p(s*(w1+.25),top-.28,.35),p(0,pk+.12,.35),p(0,pk+.12,-(pk-eaves)/sl-.3),p(s*(w1+.25),top-.28,-(top-eaves)/sl))}}
  }
  story(['Barns','Scheunen'],['Two long barns with whitewashed walls face each other across the pond.','Zwei lange Scheunen mit gekalkten Mauern stehen sich am Teich gegenüber.'],()=>{
    barn([112.4,-43.7],[188.6,-48.5],9.5,{gates:[14,30,47,61],ends:true});barn([192.9,23.3],[117.1,28.5],9.8,{roof:BROWN,gates:[12,30,46,63]})
    barn([185.4,-95],[188,-56],15,{gates:[14,28]});barn([178.6,-164],[182.9,-96],12,{gates:[20,44]});barn([222.8,-111],[220.3,-145],10.4,{eaves:3.8,ridge:8.6});barn([189.1,-148],[241,-152],22,{eaves:4.6,ridge:10.5,roof:'#6d7276'})
    barn([-31.8,58.5],[-22.6,122.7],9.4,{eaves:3,ridge:7.8});barn([-22.6,122.7],[-48.1,126.5],9,{eaves:3,ridge:7.6})
  })
  const house=(a,b,d,e,t,o)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);n.house(a,b,d,-1,e,t,{ink:LIMEW,roof:TILE,kind:PLASTER,hip:o?.hip||0,front:[[1,Array.from({length:Math.max(1,Math.floor(L/2.7))},(_,i)=>1.5+i*2.7),{n:1,w:1,h:1.3,kind:'rect',over:false,frame:[WHITE,.08],bars:[2,3,WHITE]}]],...o})};house([80.3,-73.7],[98.9,-74.6],5.7,2.9,6);house([103.5,-74.7],[117.9,-75.4],5.6,2.9,6);house([105,56.3],[104.4,45.9],4.4,2.7,5,{ink:YELLOW,roof:'#5f6b75'});house([-11.5,95.1],[-13.3,82],7.6,3,6.6);house([77.3,-176.8],[89.6,-177.2],4,2.8,5.6)
  tea()
  function tea(){story(['Tea pavilion','Teepavillon'],['The pavilion with its eight-sided middle closes the axis of the pond. Behind it lies the sea.','Der Pavillon mit achteckigem Mittelteil schließt die Achse des Teichs ab. Dahinter liegt das Meer.'],()=>{
    const ring=[[222.9,-9],[223.2,-5],[229.2,-5.4],[228.9,-9.4],[230.8,-11.6],[230.4,-17.5],[228.2,-19.4],[227.9,-23.6],[221.9,-23.1],[222.2,-19.2],[220.5,-16.9],[220.9,-10.9]],F=facesOf(ring),H=5.7,g={n:1,w:1.35,h:2.6,kind:'rect',over:false,sill:true,ink:LIMEW,frame:[WHITE,.1],bars:[4,5,WHITE],deep:.15},o=[0,2,3,5,6,8,9,11].flatMap(i=>rows(F[i],[[1.75,[F[i].long/2],{...g,w:Math.min(1.45,F[i].long*.5)}]]));for(const i of [4,10])o.push(...rows(F[i],[[1.05,[F[i].long/2],{n:1,w:1.7,h:3.6,kind:'round',over:true,ink:LIMEW,sill:false,frame:[WHITE,.08],bars:[4,6,WHITE],deep:.2}]]))
    lime(()=>wall(ring,-1.2,H,o,{under:false}));for(const i of [1,7]){yellow(()=>block(F[i],.9,F[i].long-.9,1.4,4.9,.03))}
    F.forEach((f,i)=>{const L=f.long,mid=i===4||i===10,w=[3,5,9,11].includes(i)?(L-1.7)/2-.02:mid?.9:.75;rustic(f,0,w,1.05,H-.4);rustic(f,L-w,L,1.05,H-.4);loose('#7c8389',PLAIN,()=>block(f,0,L,-1,1.05,.06));loose(LIMEW,PLAIN,()=>{block(f,0,L,H-.38,H-.15,.14);block(f,-.1,L+.1,H-.15,H+.05,.35)})})
    const R='#3a3c40',c=[225.6,-14.3],y=H+.02,ax=([x,z],t)=>[c[0]+(x-c[0])*t,c[1]+(z-c[1])*t],W0=[[0,1,2],[6,7,8]];for(const w of W0){const [a,b,d,e]=[ring[w[0]],ring[w[1]],ring[w[2]],ring[(w[2]+1)%12]],q=(s,t)=>[a[0]+(b[0]-a[0])*s+(e[0]-a[0])*t,a[1]+(b[1]-a[1])*s+(e[1]-a[1])*t],A=V(q(-.5,-.07),y-.1),B=V(q(1.1,-.07),y-.1),C=V(q(1.1,1.07),y-.1),D=V(q(-.5,1.07),y-.1),r0=V(q(-.6,.5),y+2),r1=V(q(.45,.5),y+2);up(R,TILES,A,B,r1,r0);up(R,TILES,D,C,r1,r0);up(R,TILES,B,C,r1)}
    const oct=[0,11,10,9,8+1,6,5,4,3].filter((v,i,l)=>l.indexOf(v)===i).map(i=>ring[i]),tip=[c[0],y+4,c[1]];for(let i=0;i<oct.length;i++){const p=ax(oct[i],1.1),q=ax(oct[(i+1)%oct.length],1.1),mp=ax(oct[i],.5),mq=ax(oct[(i+1)%oct.length],.5);up(R,TILES,V(p,y-.05),V(q,y-.05),V(mq,y+1.75),V(mp,y+1.75));up(R,TILES,V(mp,y+1.75),V(mq,y+1.75),tip);loose('#8e8a80',PLAIN,()=>{k.beam(V(p,y),V(mp,y+1.78),.14,.1);k.beam(V(mp,y+1.78),tip,.14,.1)})}
    loose('#3c4a44',IRON,()=>{k.cone(tip[0],tip[2],.07,.04,tip[1]-.2,tip[1]+1.6,6);k.cone(tip[0],tip[2],.05,.24,tip[1]+1.4,tip[1]+1.65,8);k.cone(tip[0],tip[2],.24,.05,tip[1]+1.65,tip[1]+1.9,8)})
    // The curved gable towards the pond.
    {const f=F[10],m0=f.long/2,h=[[2.75,H],[2.75,H+.25],[2.1,H+.4],[1.6,H+.8],[1.35,H+1.4],[.9,H+1.85],[0,H+2.05]];lime(()=>k.plate(f.frame(m0,-.1),[...h,...h.slice(0,-1).reverse().map(([a,b])=>[-a,b])],[],.45));loose(YELLOW,PLASTER,()=>{for(const s of [-1,1])for(let i=1;i<6;i++)k.beam(n.at(f,m0+s*h[i][0],h[i][1]+.04,-.05),n.at(f,m0+s*h[i+1][0],h[i+1][1]+.04,-.05),.6,.16);arch(f,m0,H+1,H+1,.42,.14,.18,14,0,360)});loose('#363e45',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>n.at(f,m0+Math.cos(i*.4488)*.42,H+1+Math.sin(i*.4488)*.42,.14))))}
    const f=F[4],u=f.long/2;loose(WHITE,WOOD,()=>{const p=(a,y1,o)=>n.at(f,u+a,y1,o);k.solid([f.at(u-2,0),f.at(u-2,1.5),f.at(u+2,1.5),f.at(u+2,0)].reverse(),.9,1.03);for(let i=0;i<6;i++)k.solid([f.at(u-1.1,1.5+i*.32),f.at(u-1.1,1.84+i*.32),f.at(u+1.1,1.84+i*.32),f.at(u+1.1,1.5+i*.32)].reverse(),.76-i*.16,.86-i*.16);for(const s of [-1,1]){k.beam(p(s*1.1,1.95,1.5),p(s*1.1,1,3.4),.1);k.beam(p(s*1.1,1.45,1.5),p(s*1.1,.5,3.4),.07);k.beam(p(s*1.1,0,3.4),p(s*1.1,1.05,3.4),.12);k.beam(p(s*1.1,1.95,1.5),p(s*2,1.95,1.5),.1);k.beam(p(s*2,1.95,1.5),p(s*2,1.95,0),.1);for(const [a,o] of [[1.1,1.5],[2,1.5]])k.beam(p(s*a,0,o),p(s*a,2,o),.12)}})
    for(const s of [-1,1]){const [x,z]=f.at(u+s*2.9,3.2);m.vase(x,.05,z,1.1,{ink:'#e9e6de',fill:'#b05566'})}
  })}
  const garden=(p,h=2.15)=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),L=f.long,c=Math.max(1,Math.round(L/3)),b=face(p[i+1],p[i]);lime(()=>k.solid([f.at(0,.2),f.at(L,.2),f.at(L,-.2),f.at(0,-.2)],-.8,h));for(const q of [f,b]){loose('#6e747a',PLAIN,()=>block(q,0,L,-.6,.45,.27,.1));yellow(()=>{for(let j=0;j<=c;j++){const u=Math.min(L-.25,Math.max(.25,j*L/c));block(q,u-.3,u+.3,.45,h-.1,.27,.1)}block(q,0,L,h-.3,h-.08,.26,.1)})}
    k.using({ink:'#5a5250',kind:TILES},()=>{k.quad(n.at(f,-.1,h,.45),n.at(f,L+.1,h,.45),n.at(f,L+.1,h+.35,0),n.at(f,-.1,h+.35,0));k.quad(n.at(b,-.1,h,.45),n.at(b,L+.1,h,.45),n.at(b,L+.1,h+.35,0),n.at(b,-.1,h+.35,0))})}}
  story(['Garden walls','Hofmauern'],['Walls in white and yellow join the palace, the gatehouses and the barns into one court.','Mauern in Weiß und Gelb verbinden Schloss, Torhäuser und Scheunen zu einem Hof.'],()=>{for(const p of [[[35.7,-41.6],[32,-37.9],[29.3,-33],[15.7,-32.7]],[[20.4,30.8],[33.3,30],[37.2,34.1],[43.2,37.5],[51.9,40.3]],[[60.2,49.3],[60.5,63.9],[57.6,65.3]],[[75.6,48.2],[77,82.6]],[[97.4,38.8],[110.3,38.1],[117.4,37.8]],[[95.6,38.7],[77.2,40.1]],[[88.7,-51.2],[72.3,-50.2]],[[111.8,-53],[91.2,-51.3]],[[48.4,-47.7],[42.1,-46.3],[36.9,-43]]])garden(p)})
  // The green fence with gilt knobs between the forecourt and the road.
  const fence=p=>loose(GREEN,IRON,()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),L=f.long;for(const y of [.3,1.05])k.beam(n.at(f,0,y),n.at(f,L,y),.05);for(let u=0;u<L;u+=.42)k.beam(n.at(f,u,.1),n.at(f,u,1.25),.03);for(let u=0;u<=L;u+=4.2){const [x,z]=f.at(Math.min(L,u));k.cone(x,z,.09,.09,0,1.55,6);k.using({ink:'#c5a044'},()=>{k.cone(x,z,.05,.13,1.52,1.66,7);k.cone(x,z,.13,.03,1.66,1.8,7)})}}});fence([[54,-35.5],[56.5,-30],[58,24],[55.5,30]]);fence([[50.1,-46.8],[54,-35.5]]);fence([[52.3,39.5],[55.5,30]])

  for(const r of [pond,small,park])k.water(r,POND)
  const path=(p,w,ink='#c3bbab',kind=PLAIN,y=.09)=>k.using({ink,kind,loose:true},()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),c=Math.ceil(f.long/3),e=p=>Math.max(ground(...f.at(p,-w)),ground(...f.at(p)),ground(...f.at(p,w)))+y;for(let j=0;j<c;j++)k.polygon([[j,-1],[j+1,-1],[j+1,1],[j,1]].map(([t,o])=>V(f.at(t*f.long/c,o*w),e(t*f.long/c))).reverse());if(i){const h=e(0)-.01;k.polygon(Array.from({length:10},(_,j)=>V([p[i][0]+Math.sin(j*.6283)*w,p[i][1]+Math.cos(j*.6283)*w],h)))}}})
  const G='#c8c0b0';k.using({ink:G,kind:PLAIN,loose:true},()=>k.lid([[17,30],[51,38],[50,32],[43,28],[36.5,18],[33,3],[33.5,-19],[36,-28],[40,-35],[46,-40],[36,-41],[29,-32],[13.2,-32]],.06))
  path([[57,-180],[60.6,-57],[62,-20],[64,32],[64,80],[60,89],[51,95],[-51,142],[-102,172]],2.6,'#8f8d88',PLAIN,.12);path([[62,-43],[90,-42],[109,-40.5],[195,-46]],2.3,G);path([[63,33],[90,31.5],[108,28],[118,23],[200,17]],2.3,G);path([[190,-101],[196,-45],[201,18],[198,36],[187,53],[176,59],[83,87],[64,86]],2,G);path([[198,-34],[210,-33],[216,-28],[219,-14],[216,0],[211,5.5],[200,9]],1.6,G);path([[176,59],[187,97],[210,186]],2,'#a9a396',PLAIN,.15);path([[13,-35],[8,-43],[-29,-41],[-28,-14]],1.6,G);path([[34,45],[47,62],[64,69]],1.8,G);path([[-7,40],[-16,42],[-28,58],[-19,127]],1.6,G);path([[-14,1],[-60,3],[-102,8]],1.4,'#a8a783')
  k.using({ink:G,loose:true},()=>k.lid([[231.5,-6],[238,-9],[240,-15],[237,-22],[231,-24.5],[228.5,-24.5],[230.8,-17.5],[231.2,-11.5],[229.6,-5]].reverse(),.1))
  n.hedge([[50.9,28.2],[47.1,27.6],[42.4,24.2],[39.5,18.6],[35.2,6.1],[33.9,-5.2],[35,-17.7],[36.9,-25.6],[40.3,-32.1],[44.6,-35.2],[49.4,-36.1]],.05,{h:.75,w:.8});for(const p of [[[209.1,4.6],[212.1,-4.6],[208.7,-20.2],[210.8,-27.3],[207.3,-30.4]],[[215.1,-30.4],[206.1,-35.7],[205.5,-45.3],[211,-45.9],[218,-36.2],[223,-29.1],[231.7,-29.8],[238.7,-27.6],[244.8,-16.2],[243.9,-8.5],[235.6,-1.3],[224.3,1.2],[217,11.6],[214.4,18.6],[209.3,19.1],[209.1,9.8],[217.1,3.6]],[[54,88.1],[49.2,91.7],[-14.3,121]],[[86.7,89.3],[116.4,101.9],[143.2,96.6],[173,96.1]]])n.hedge(p,.05,{h:1.2,w:1})
  loose('#7b6a55',WOOD,()=>{const f=face([190.5,-13],[186,-12.8]);k.solid([f.at(0,-1),f.at(4.5,-1),f.at(4.5,1),f.at(0,1)].reverse(),POND+.35,POND+.5)});boat(183,-15,POND,20)
  // Stones on the shore and at the pier.
  for(let i=3;i<14;i++){const f=face(sound[i],sound[i+1]);for(let u=0;u<f.long;u+=i>6&&i<10?1.5:3.2){const [x,z]=f.at(u+roll(),mix(-1.5,1));loose(['#8d8a83','#a19d94','#7a7771'][Math.floor(roll()*3)],PLAIN,()=>n.boulder(x,z,mix(.35,.85),SEA-.35))}}
  for(let i=0;i<950;i++){const a=roll()*6.2832,t=mix(.35,1.05),x=131+Math.cos(a)*21*t,z=-9+Math.sin(a)*10.5*t;loose(['#7d8f45','#8f9c55','#6b7d3a'][i%3],LEAVES,()=>k.cone(x,z,.42,.05,POND,POND+mix(1.1,2),4))}
  for(let i=0;i<pond.length;i++){const f=face(pond[i],pond[(i+1)%pond.length]);for(let u=0;u<f.long;u+=.7)if(Math.sin(u*.11+i*2)>-.35){const [x,z]=f.at(u,mix(-1.4,.4));loose(['#7d8f45','#8f9c55','#6b7d3a'][Math.floor(roll()*3)],LEAVES,()=>k.cone(x,z,.4,.05,POND-.1,POND+mix(1.1,2.1),4))}}
  loose('#e9e7df',PLAIN,()=>k.cone(204,-20,.14,.06,0,19,8));banner(204,-20,10.4,{h:8.6,wide:3.6,high:2.6,ink:'#b3202c',mark:'cross',turn:70})
  const wet=(x,z)=>[pond,small,park,sound,cove].some(r=>within(r,x,z)||far(r,x,z)<4)
  tree(-38,-14,{h:18});tree(-52,30,{h:18});tree(-40,-40,{h:17});for(const [x,z] of [[-22,47],[-8,62],[-14,72],[4,78],[30,76],[16,88],[38,84],[2,100],[24,98]])tree(x,z,{h:mix(12,18)})
  for(let i=0;i<900;i++){const a=roll()*6.2832,d=60+roll()**.75*560,x=30+Math.cos(a)*d,z=Math.sin(a)*d;if(wet(x,z)||x>-26&&x<262&&z>-72&&z<104||x>54&&x<248&&z>-190&&z<-50||x>-60&&x<-14&&z>50&&z<134||Math.abs(x-60)<8||x>-62&&x<-20&&Math.abs(z)<34)continue;if(x<56&&z<40||x>200&&z<-60&&roll()<.5||Math.sin(x*.012)*Math.cos(z*.011)>.1)tree(x,z,{h:9+roll()*9,kind:d>200?'crown':'round',ink:['#56693a','#667a42','#4c6234'][i%3]})}
  for(let i=0;i<30;i++){const x=80+i*4.1,z=62-i*.3+Math.sin(i)*3;if(z>58&&x<170)tree(x,z+4,{h:mix(8,13)})}
  for(const [x,z,t] of [[...E.at(30.5,14),260],[...E.at(33.8,15.5),280],[...E.at(DOOR,4.4),270],[...E.at(12,6),200],[...E.at(50,7),20],[62,2,180],[64,44,0],[208,-14,90],[235,-13,270],[234,-18,200],[100,-41,90],[140,22,270],[-40,6,100]])person(x,z,t,{y:Math.abs(z-1)<2.5&&x>17&&x<20?1.6:ground(x,z),coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66','#c9b05a'][Math.floor(roll()*5)]})
}

export const castle={
  id:'valdemars',name:['Valdemar’s Castle','Schloss Valdemar'],place:['Denmark','Dänemark'],spot:[10.6531,55.02234],zero:3.5,dem:'valdemars',usual:2025,seed:47,reach:300,sea:{y:SEA,ink:'#4f7587'},
  soil:{uGrass:'#728a45',uDry:'#8f9356',uSoil:'#8a8063',uRock:'#8a8471',uTree:'#4a6030'},sun:[135,38],air:['#86acd2','#dbe4e6'],haze:.00015,
  stages:[[2025,['Today','Heute'],['The palace of the 1630s with its hipped roof, and the baroque court around the pond.','Das Schloss der 1630er Jahre mit seinem Walmdach und der barocke Hof um den Teich.']]],
  home:[[22,9,-1],70,19,125],cover:[[4,9,0],66,14,96],mini:{view:[[4,8,0],66,24,118],foot:-1},
  sights:[
    [['East front','Ostfront'],[14,11,-1],93.5,6,84],[['Portal and stairs','Portal und Freitreppe'],[14,5,-1],80,8,26],[['Palace chapel','Schlosskapelle'],[6,8,30],155,8,52],[['Park side','Parkseite'],[-14,9,0],272,16,76],
    [['Gatehouse','Torhaus'],[63,7,42],20,8,38],[['Barns and pond','Scheunen und Teich'],[140,3,-12],250,18,120],[['Tea pavilion','Teepavillon'],[224,4,-14],268,8,34],[['The whole estate','Die ganze Anlage'],[100,0,-5],140,42,300]
  ],
  cuts:[],
  story:[
    ['King Christian IV had this house built on the island of Tåsinge from 1635 to 1643 for his son Valdemar Christian. The plans came from Hans van Steenwinckel the Younger. It was a brick palace with sandstone trim, curved gables and a stair tower.','König Christian IV. ließ dieses Haus von 1635 bis 1643 auf der Insel Tåsinge für seinen Sohn Valdemar Christian bauen. Die Pläne stammten von Hans van Steenwinckel dem Jüngeren. Es war ein Backsteinschloss mit Sandstein, geschweiften Giebeln und einem Treppenturm.'],
    ['Admiral Niels Juel acquired it in 1678 and had it rebuilt. From 1749 to 1754 G. D. Tschierske laid out the court in the east with barns, two gatehouses, a pond with an oval island and a tea pavilion by the sea. The family of the admiral still owns the estate; art exhibitions are held in the palace.','Admiral Niels Juel erwarb es 1678 und ließ es umbauen. Von 1749 bis 1754 legte G. D. Tschierske den Hof im Osten an, mit Scheunen, zwei Torhäusern, einem Teich mit ovaler Insel und einem Teepavillon am Meer. Das Gut gehört noch immer der Familie des Admirals; im Schloss gibt es Kunstausstellungen.']
  ],
  themes:[],
  sources:[['lex.dk: Valdemars Slot','https://lex.dk/Valdemars_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines of all buildings, the pond, the walls and the coast follow OpenStreetMap. Heights and windows of the east front were read by scale from a straight photograph, the others from photographs of the south, the north and the park side. Expected error: about half a metre on the palace, about one metre on the other buildings. The windows of the north side and the size of the island in the pond are estimated. The inside is not shown.','Die Umrisse aller Gebäude, des Teichs, der Mauern und der Küste folgen OpenStreetMap. Höhen und Fenster der Ostfront wurden nach Maßstab aus einer geraden Fotografie abgelesen, die übrigen aus Fotografien der Südseite, der Nordseite und der Parkseite. Erwarteter Fehler: etwa ein halber Meter am Schloss, etwa ein Meter an den anderen Gebäuden. Die Fenster der Nordseite und die Größe der Insel im Teich sind geschätzt. Das Innere ist nicht dargestellt.'],
  land,build
}
