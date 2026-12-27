import {inValley} from './valley.js'
import town from './towns/biebrich.js'
import {pave} from './survey.js'
import {builder} from './upper.js'
import {IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE} from './kit.js'

// Biebrich Palace in its own axes: p runs along the Rhine to the east, q from the river to the garden, in metres from the middle of the rotunda.
// Plan and heights follow the laser survey of the state across the river, the fronts are drawn by hand after photographs.
// Level 0 lies at 80 m above the sea; the terrace at the river at 6.2, the garden at 10.7. East and west mirror each other, but for the crowns of the wings.
const RED='#c68b7d',DEEP='#ad7163',WHITE='#f1e8da',ROOF='#4c4e55',BROWN='#8d5a4a',COPPER='#6fa595'
const X=-6.91,Z=20.44,T=13/57.2958,C=Math.cos(T),S=Math.sin(T),at=(p,q)=>[X+p*C+q*S,Z+p*S-q*C],back=(x,z)=>[(x-X)*C+(z-Z)*S,(x-X)*S-(z-Z)*C]
const box=(p0,p1,q0,q1)=>[[p0,q0],[p1,q0],[p1,q1],[p0,q1]].map(v=>at(...v)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),HIGH=11.15
function more(k,ground,p,data){
  const B=builder(k,ground,{stone:RED,roof:ROOF,white:WHITE,trim:RED,bar:'#f3efe6',timber:'#5b4a40'}),{m,R,u:use,item,P,pane,loose,block,F,spot,arc}=B,G=(a,b)=>F(at(...a),at(...b)),Q=(a,b,y)=>P(at(a,b),y)
  const wall=(f,y0,y1,ops=[],ink=WHITE,top)=>B.wall(f,y1,ops,{y0,ink,...top&&{top}}),slope=(...w)=>use({ink:ROOF,kind:SLATE},()=>R.up(w,at(0,0))),flat=(...w)=>use({ink:ROOF,kind:SLATE},()=>R.up(w))
  const belt=(f,y,h=.3,o=.16,ink=RED)=>loose(ink,PLAIN,()=>block(f,0,f.long,y,y+h,o))
  /** The strips of cut stone at the corners, with joints. */
  const quoin=(f,a,b,y0,y1,o=.12)=>{loose(RED,PLAIN,()=>block(f,a,b,y0,y1,o));loose(DEEP,PLAIN,()=>{for(let y=y0+.55;y<y1-.2;y+=.58)block(f,a,b,y,y+.05,o+.012)})}
  /** A window in its red frame; garland: carved ribbons above it. */
  const win=(f,u,y,w=1.3,h=2.8,{kind='segment',garland=false,back='pane',bars}={})=>{
    loose(RED,PLAIN,()=>{const a=w/2;for(const s of [-1,1])block(f,u+s*(a+.15)-.15,u+s*(a+.15)+.15,y-.1,y+h+.05,.07);block(f,u-a-.3,u+a+.3,y+h-(kind==='round'?0:.02),y+h+.3,.07);block(f,u-a-.36,u+a+.36,y-.28,y-.08,.16)})
    if(garland)loose(DEEP,PLAIN,()=>{const v=y+h+.45;block(f,u-.66,u+.66,v+.55,v+.72,.08);block(f,u-.24,u+.24,v+.02,v+.6,.12);for(const s of [-1,1]){block(f,u+s*.55-.12,u+s*.55+.12,v-.1,v+.62,.09);block(f,u+s*.38-.12,u+s*.38+.12,v+.2,v+.42,.08)}})
    return pane(f,u,y,w,h,{ink:RED,kind,back,frame:.06,bars:bars||[w>2?4:3,Math.max(2,Math.round(h/.62))]})
  }
  /** A round window with its frame. */
  const oculus=(f,u,y,r)=>{const q=(i,d,o)=>spot(f,u+Math.cos(i*.3927)*d,o,y+Math.sin(i*.3927)*d);loose(RED,PLAIN,()=>{for(let i=0;i<16;i++){k.quad(q(i,r,.14),q(i,r+.26,.14),q(i+1,r+.26,.14),q(i+1,r,.14));k.quad(q(i,r+.26,.14),q(i,r+.26,0),q(i+1,r+.26,0),q(i+1,r+.26,.14));k.quad(q(i,r,.02),q(i,r,.14),q(i+1,r,.14),q(i+1,r,.02))}});loose('#66757d',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>q(i,r,.03))));loose('#f3efe6',PLAIN,()=>{for(const d of [-r*.36,r*.36]){const h=r*.9;block(f,u+d-.03,u+d+.03,y-h,y+h,.05);block(f,u-h,u+h,y+d-.03,y+d+.03,.05)}})}
  const grille=(f,a,b,y,o=.95)=>{loose('#c98a75',PLAIN,()=>{block(f,a,b,y-.22,y,o);for(const u of [a+.3,b-.3])block(f,u-.14,u+.14,y-.75,y-.2,o*.7)});loose('#33353a',IRON,()=>{for(const v of [.06,.98])block(f,a,b,y+v,y+v+.06,o,o-.05);for(let u=a+.04;u<b;u+=.17)block(f,u-.012,u+.012,y+.1,y+1,o-.01,o-.035);for(const u of [a,b-.05])block(f,u,u+.05,y,y+1.04,o,0)})}
  const knob=(x,z,y,h=1.5)=>loose(BROWN,PLAIN,()=>{k.cone(x,z,.34,.26,y,y+h*.2,7);k.cone(x,z,.16,.38,y+h*.2,y+h*.45,8);k.cone(x,z,.38,.05,y+h*.45,y+h,8)})
  const lamp=(f,u,y)=>{loose('#26282b',IRON,()=>{block(f,u-.03,u+.03,y,y+.08,.7);const [x,z]=f.at(u,.65);k.cone(x,z,.05,.2,y-.1,y+.05,6);k.cone(x,z,.24,.04,y+.6,y+.85,6)});const [x,z]=f.at(u,.65);loose('#efe3c0',PLAIN,()=>k.cone(x,z,.14,.22,y+.05,y+.6,6))}
  /** A round-topped dormer on the steep foot of a mansard roof. */
  const hood=(f,u,y,w=1.05,h=1.35,deep=1.7)=>{
    const a=w/2+.24;loose(ROOF,PLAIN,()=>{block(f,u-a-.05,u+a+.05,y+h+.32,y+h+.44,.16,-deep);block(f,u-a*.6,u+a*.6,y+h+.44,y+h+.58,.14,-deep)});loose(RED,PLAIN,()=>{block(f,u-a,u-a+.24,y-.3,y+h+.1,.06,-deep);block(f,u+a-.24,u+a,y-.3,y+h+.1,.06,-deep);block(f,u-a,u+a,y+h,y+h+.34,.09,-deep);block(f,u-a*.55,u+a*.55,y+h+.3,y+h+.48,.09,-.3);block(f,u-a,u+a,y-.3,y,.1,-deep)})
    loose('#6f7f88',PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h,-.08,-.12));loose('#f3efe6',PLAIN,()=>{for(const v of [-.02,-w/4-.02,w/4-.02])block(f,u+v,u+v+.045,y,y+h,-.04,-.08);for(const v of [.33,.66])block(f,u-w/2,u+w/2,y+h*v,y+h*v+.045,-.04,-.08)})
  }
  const figure=(x,z,y,turn,h=2.6)=>{loose(BROWN,PLAIN,()=>k.cone(x,z,.4,.36,y,y+.2,8));m.figure(x,y+.2,z,h,{ink:BROWN,turn,n:6})}

  item(['Rotunda','Rotunde'],['Maximilian von Welsch joined two older garden houses with galleries and this round hall, begun in 1708. Eight pairs of tall pilasters divide it and gods stand on its parapet. The double steps to the Rhine date from 1826 and 1827.','Maximilian von Welsch verband zwei ältere Gartenhäuser durch Galerien und diesen runden Saal, begonnen 1708. Acht Paare hoher Pilaster gliedern ihn, auf der Attika stehen Götter. Die doppelte Treppe zum Rhein stammt von 1826/27.'],()=>{
    const r=9.9,ring=(d,n=48)=>arc(...at(0,0),r+d,360,0,n).map(v=>v),n=48,turn=v=>v-13+13*2
    // Forty-eight narrow faces; bearing 0 is the garden side.
    const face=(b,w,o=0)=>{const q=(t)=>{const a=t/57.2958;return at(Math.sin(a)*(r+o),Math.cos(a)*(r+o))};return F(q(b+w/2),q(b-w/2))}
    const bays=[[0,1],[47,0],[-47,0],[180,1],[133,0],[-133,0]],inBay=b=>bays.find(([c,w])=>Math.abs(((b-c+540)%360)-180)<(w?10:7.6))
    for(let i=0;i<72;i++){const b=i*5+2.5;if(!inBay(b)){const f=face(b,5.02);wall(f,5.4,HIGH-.4,[],RED);wall(f,HIGH-.4,24)}}
    for(const [b,big] of bays){
      const f=face(b,big?20:15),c=f.long/2,w=big?2.7:1.7,garden=Math.cos(b/57.3)>0,y=garden?10.75:HIGH+.05
      wall(f,5.4,HIGH-.4,garden?[]:big?[[f.at(c),6.7,'round',1.6,2.6,.5,'dark']]:[],RED)
      wall(f,HIGH-.4,24,[...pane(f,c,y,w,garden?4:3.6,{ink:RED,frame:.1,bars:[big?4:3,6]})]);oculus(f,c,19.6,.75)
      loose(RED,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.2)-.2,c+s*(w/2+.2)+.2,y-.2,15,.12);block(f,c-w/2-.55,c+w/2+.55,15,15.35,.25);m.arch(f,c,15.35,15.35,w/2+.05,.35,.16,10)
        for(const s of [-1,1]){block(f,c+s*1.05-.22,c+s*1.05+.22,18.9,20.3,.2);block(f,c+s*.62-.3,c+s*.62+.3,18.55,18.85,.18)}block(f,c-.4,c+.4,18.4,18.7,.2);block(f,c-.4,c+.4,20.45,20.8,.24)})
      loose(DEEP,PLAIN,()=>{const w0=w/2;k.polygon(Array.from({length:11},(_,i)=>spot(f,c+Math.cos(i*.314)*w0,.06,15.36+Math.sin(i*.314)*w0)))});loose(RED,PLAIN,()=>{for(let i=0;i<5;i++)block(f,c+(i-2)*w*.17-.12,c+(i-2)*w*.17+.12,15.4,15.5+w*(.42-Math.abs(i-2)*.08),.13)})
      if(big||garden)for(const s of [-1,1])lamp(f,c+s*(w/2+.75),13.4)
    }
    // Pilasters in pairs, belts, the main cornice and the parapet with panels.
    const strip=(b,w,y0,y1,o,ink=RED)=>loose(ink,PLAIN,()=>block(face(b,w+.6),.05,face(b,w+.6).long-.05,y0,y1,o))
    for(const b of [25.8,67,113,154.2].flatMap(b=>[b,-b]))for(const s of [-1,1]){const c=b+s*5.9;if(Math.abs(Math.abs(c)-90)<20)continue;strip(c,6.2,5.8,21.2,.22);strip(c,7.4,10.7,11.6,.32);strip(c,7.4,20.4,21.3,.36);strip(c,8.2,21.2,21.45,.42)}
    const hoop=(y0,y1,o,ink=RED)=>use({ink,kind:PLAIN},()=>k.solid(ring(o),y0,y1));for(const [a,b,o] of [[21.45,21.7,.12],[22.6,22.9,.18],[22.9,23.25,.45],[23.25,23.6,.75],[23.6,23.95,.5]])hoop(a,b,o)
    for(let i=0;i<36;i++){const b=i*10+5;strip(b,2.6,21.7,22.6,.14);const f=face(b+5,10);wall(f,23.9,28.1);loose(RED,PLAIN,()=>{block(f,0,f.long,23.95,24.6,.06);block(f,0,f.long,27.5,27.85,.08);block(f,0,f.long,27.85,28.15,.28);block(f,-.28,.28,24.5,27.6,.14)});const g=F(f.at(f.long,-.7),f.at(0,-.7));wall(g,25.9,28.1,[],RED);k.lid([f.at(0,.28),f.at(f.long,.28),g.at(0),g.at(g.long)].reverse(),28.14)}
    for(const b of [0,47,-47,90,-90,133,-133,180]){const f=face(b,4),[x,z]=f.at(f.long/2,-.3);loose(RED,PLAIN,()=>block(f,f.long/2-.42,f.long/2+.42,28.1,28.5,.12,-.7));knob(x,z,28.5,1.4)}
    for(const b of [25.8,69,111,154.2].flatMap(b=>[b,-b]))for(const s of [-1,1]){const [x,z]=at(Math.sin((b+s*4.6)/57.2958)*(r-.3),Math.cos((b+s*4.6)/57.2958)*(r-.3));figure(x,z,28.1,b+s*4.6+103,2.5)}
    use({ink:'#8f9a92',kind:PLAIN},()=>{const o=ring(-.6,36),[x,z]=at(0,0);for(let i=0;i<36;i++)R.up([P(o[i],25.9),P(o[(i+1)%36],25.9),[x,28,z]])});use({ink:'#8f9a92',kind:PLAIN},()=>k.cone(...at(0,0),1.1,.9,27.6,28.5,16))
    // Steps to the river: a landing before the middle door and two curved flights.
    const path=s=>line(0,1,17).map(t=>{const a=t*2.05;return [s*(3.1+Math.sin(a)*4.4-t*1.2),-13.1-(1-Math.cos(a))*4.6]}),land=[[-3.1,-9],[-3.1,-14.6],[3.1,-14.6],[3.1,-9]].map(v=>at(...v));use({ink:RED,kind:PLASTER},()=>k.solid(land,5,HIGH));loose('#b9a896',PAVING,()=>k.lid(land,HIGH+.02))
    const fr=G([-3.1,-14.6],[3.1,-14.6]);loose(DEEP,PLAIN,()=>{block(fr,0,6.2,10.7,11.05,.14);block(fr,2.3,3.9,6.6,8.6,.03,0);m.arch(fr,3.1,8.6,8.6,.8,.3,.1,8)});loose('#33353a',IRON,()=>{for(const v of [.1,1])block(fr,0,6.2,HIGH+v,HIGH+v+.06,-.05,-.1);for(let u=.05;u<6.2;u+=.2)block(fr,u-.013,u+.013,HIGH+.1,HIGH+1,-.06,-.09)})
    for(const s of [-1,1]){
      const c=path(s),N=c.length-1,side=(i,d)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(N,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return at(c[i][0]-(b[1]-a[1])/l*d,c[i][1]+(b[0]-a[0])/l*d)}
      for(let i=0;i<N;i++){const y=HIGH-(HIGH-6.3)*(i+1)/(N+1),q=[side(i,1.5),side(i+1,1.5),side(i+1,-1.5),side(i,-1.5)],a=q.reduce((v,e,j)=>v+e[0]*q[(j+1)%4][1]-q[(j+1)%4][0]*e[1],0),w=a>0?q.reverse():q;use({ink:RED,kind:PLASTER},()=>k.solid(w,5,y));use({ink:'#b9a896',kind:PLAIN},()=>k.solid(w,y-.16,y+.02))
        for(const d of [1.42,-1.42]){const e=side(i,d),g=side(i+1,d),y2=y-(HIGH-6.3)/(N+1);loose('#33353a',IRON,()=>{k.beam(P(e,y+1),P(g,y2+1),.07,.06);k.beam(P(e,y+.15),P(g,y2+.15),.04,.04);for(const t of [0,.33,.66]){const x=e[0]+(g[0]-e[0])*t,z=e[1]+(g[1]-e[1])*t,v=y+(y2-y)*t;k.cone(x,z,.018,.018,v,v+1,4)}})}}
    }
  })
  for(const s of [1,-1]){
    const M=(a,b)=>s>0?G(a,b):G([-b[0],b[1]],[-a[0],a[1]]),U=(f,us)=>s>0?us:us.map(u=>f.long-u),QQ=(a,b,y)=>Q(s*a,b,y),up=(...w)=>flat(...w.map(v=>QQ(...v))),bx=(a,b,c,d)=>s>0?box(a,b,c,d):box(-b,-a,c,d)
    item(['Gallery','Galerie'],['Galleries link the rotunda with the two pavilions. They were raised by a storey in 1719. Towards the Rhine, where the ground is lower, a further storey lies below.','Galerien verbinden die Rotunde mit den beiden Pavillons. Sie wurden 1719 um ein Geschoss erhöht. Zum Rhein, wo das Gelände tiefer liegt, kommt darunter ein weiteres Geschoss hinzu.'],()=>{
      const a=9,b=37.4,n=9,us=line(10.8-a,36-a,n),gap=(us[1]-us[0])
      const south=M([a,-4.3],[b,-4.3]),north=M([b,4.3],[a,4.3])
      const range=(f,list,river)=>{
        const ops=list.flatMap(u=>[...river?win(f,u,7,1.15,2.3,{bars:[3,4]}):[],...river?win(f,u,11.95,1.4,2.75,{kind:'round',bars:[4,5]}):pane(f,u,10.8,1.45,3.4,{kind:'round',ink:RED,frame:.1,bars:[4,6]}),...win(f,u,16.75,1.05,1.95,{bars:[3,4]})])
        wall(f,5,river?11.3:10.75,river?ops.filter(o=>o[1]<11):[],RED);wall(f,river?11.3:10.75,20.1,ops.filter(o=>o[1]>10.7))
        loose(RED,PLAIN,()=>{for(const u of list){m.arch(f,u,river?14:13.5,river?14:13.5,.82,.24,.1,10);block(f,u-.12,u+.12,river?14.6:14.15,river?15.3:15,.16)}
          for(const e of [list[0]-gap*(s>0===river?1:1)/2*Math.sign(list[1]-list[0]),...list.map(u=>u+gap/2*Math.sign(list[1]-list[0]))]){if(e<.3||e>f.long-.2)continue;block(f,e-.42,e+.42,river?11.6:10.75,15,.1);for(const d of [-.27,.27])block(f,e+d-.17,e+d+.17,river?11.7:10.8,15,.2);block(f,e-.5,e+.5,14.85,15.15,.26);for(const d of [-.42,0,.42])block(f,e+d-.11,e+d+.11,16.2,19.4,.13)}
          block(f,0,f.long,15.15,15.5,.14);block(f,0,f.long,15.5,15.85,.3);block(f,0,f.long,15.85,16.25,.1);block(f,0,f.long,19.35,19.7,.14);block(f,0,f.long,19.7,20.1,.42)})
        if(river){loose(DEEP,PLAIN,()=>{for(let y=6.7;y<11;y+=.6)for(const [i,u] of list.entries()){const e=u+gap/2;if(e<f.long-.3&&i<n)block(f,e-.7,e+.7,y,y+.05,.02)}});belt(f,11.05,.45,.22)}
      }
      range(south,U(south,us),true);range(north,U(north,us),false)
      up([a,-4.8,20.05],[b,-4.8,20.05],[b,0,22],[a,0,22]);up([a,4.8,20.05],[a,0,22],[b,0,22],[b,4.8,20.05])
    })
    item(s>0?['Eastern pavilion','Östlicher Pavillon']:['Western pavilion','Westlicher Pavillon'],s>0?['Friedrich Sonnemann finished the eastern pavilion by 1707 as a twin of the western one. It burned out in the last days of the war in 1945. Film institutions moved in from 1949, which saved the building.','Friedrich Sonnemann vollendete den östlichen Pavillon bis 1707 als Gegenstück zum westlichen. In den letzten Kriegstagen 1945 brannte er aus. Ab 1949 zogen Filmeinrichtungen ein und retteten so das Gebäude.']:['The western pavilion is the oldest part of the palace, finished by 1703, probably to plans of the Mainz master builder Johann Weid.','Der westliche Pavillon ist der älteste Teil des Schlosses, bis 1703 fertig, vermutlich nach Plänen des Mainzer Baumeisters Johann Weid.'],()=>{
      const three=(f,us,y0=6.2,ops=[])=>us.flatMap(u=>[...y0<9?win(f,u,7.2,1.3,3,{garland:true}):[],...win(f,u,12.5,1.3,2.8,{garland:true}),...win(f,u,18,1.3,2.8,{garland:true})])
      const trim=(f,top)=>{belt(f,11.55,.3,.12);belt(f,17.1,.3,.12);belt(f,top-.65,.3,.14);belt(f,top-.35,.4,.4)}
      // Main body, five axes to the river.
      const a=44,b=64,q0=-10.7,q1=4.9,f=M([a,q0],[b,q0]),L=f.long,mid=L/2,us=U(f,[3.1,7.3,10,12.7,16.9])
      wall(f,5,23.2,[...three(f,us.filter(u=>Math.abs(u-mid)>.5)),[f.at(mid),6.3,'rect',1.9,3.7,.4,'door'],...win(f,mid,12.1,1.3,3.2,{garland:false}),...win(f,mid,17.6,1.3,3.2,{garland:true})]);trim(f,23.2)
      for(const [x,y] of [[0,.95],[4.65,5.65],[L-5.65,L-4.65],[L-.95,L]])quoin(f,x,y,5.6,22.6,.16)
      loose(RED,PLAIN,()=>{for(const y of [10,16.1]){block(f,mid-1.4,mid+1.4,y+.1,y+.3,.3);for(const e of [-1,1])k.beam(spot(f,mid+e*1.5,.2,y+.35),spot(f,mid+e*.15,.2,y+.95),.4,.18)}for(const e of [-1,1])block(f,mid+e*1.2-.2,mid+e*1.2+.2,6.2,10.1,.16)});grille(f,mid-1.45,mid+1.45,12.05,1);grille(f,mid-1.45,mid+1.45,17.55,1)
      // Pediment with its window, pine cones on the corners.
      const g=[[4.6,23.25],[L-4.6,23.25],[mid,26.7]];wall(f,23.2,23.3,win(f,mid,23.85,1.4,1.15,{bars:[4,2]}),WHITE,g.slice(1).concat([g[0]]).map(v=>v));loose(RED,PLAIN,()=>{for(const e of [-1,1])k.beam(spot(f,mid+e*(mid-4.3),.12,23.45),spot(f,mid,.12,26.9),.6,.34);for(const e of [-1,1])for(let i=0;i<4;i++)block(f,mid+e*(1.3+i*.62)-.24,mid+e*(1.3+i*.62)+.24,23.95+(i%2)*.12,24.75-i*.17,.1)})
      flat(spot(f,4.3,.2,23.5),spot(f,mid,.2,27),spot(f,mid,-5.5,27));flat(spot(f,mid,.2,27),spot(f,L-4.3,.2,23.5),spot(f,mid,-5.5,27))
      for(const [u,y] of [[4.9,23.6],[L-4.9,23.6],[mid,27]]){const [x,z]=f.at(u,.05);knob(x,z,y,1.7)}
      // Sides, back, and the links at both ends with their long balconies.
      const w=M([a,-4.9],[a,q0]),e=M([b,q0],[b,-4.9]);for(const h of [w,e]){wall(h,5,23.2,three(h,[2.9]));trim(h,23.2);quoin(h,0,.9,5.6,22.6,.16);quoin(h,h.long-.4,h.long,5.6,22.6,.1)}
      const i0=M([37.4,-4.9],[a,-4.9]),i1=M([b,-4.9],[70,-4.9]);for(const h of [i0,i1]){const us=[h.long*.3,h.long*.74];wall(h,5,22.4,three(h,us));trim(h,22.4);quoin(h,0,.7,5.6,21.8,.12);quoin(h,h.long-.7,h.long,5.6,21.8,.12);grille(h,.7,h.long-.1,12.2,.9);grille(h,.7,h.long-.1,17.7,.9)}
      const nn=M([64,4.9],[37.4,4.9]),un=U(nn,[2.4,5.4,8.4,11.4,14.4,17.4,21,24]);wall(nn,8,22.4,un.flatMap(u=>[...win(nn,u,12.1,1.3,2.8),...win(nn,u,18,1.3,2.7)]));trim(nn,22.4);quoin(nn,0,.8,10.6,21.8);quoin(nn,nn.long-.8,nn.long,10.6,21.8)
      const inner=M([37.4,4.9],[37.4,-4.9]);wall(inner,19,22.4,[],WHITE,[[inner.long,22.4],[inner.long/2,25.2],[0,22.4]])
      // The gable at the outer end with a round window.
      const o=M([70,-4.9],[70,4.9]);wall(o,5,22.4,[...three(o,[2.6,7.2])],WHITE,[[o.long,22.4],[o.long/2,25.6],[0,22.4]]);belt(o,11.55,.3,.12);belt(o,17.1,.3,.12);belt(o,22.1,.35,.25);quoin(o,0,.9,5.6,22);quoin(o,o.long-.9,o.long,5.6,22);loose(RED,PLAIN,()=>{for(const d of [-1,1])k.beam(spot(o,4.9+d*5.3,.1,22.35),spot(o,4.9,.1,25.75),.6,.32);});oculus(o,4.9,23.7,.55)
      // Roofs: ridges of the links, the mansard over the main body.
      up([37.2,-5.3,22.3],[70.3,-5.3,22.3],[70.3,0,25.5],[37.2,0,25.5]);up([37.2,5.3,22.3],[37.2,0,25.5],[70.3,0,25.5],[70.3,5.3,22.3])
      const lo=[[43.6,-11.1],[64.4,-11.1],[64.4,5.2],[43.6,5.2]],hi=[[45.2,-9.4],[62.8,-9.4],[62.8,3.6],[45.2,3.6]],ri=[[49.8,-3],[58.2,-3]]
      for(let i=0;i<4;i++){const j=(i+1)%4;up([...lo[i],23.1],[...lo[j],23.1],[...hi[j],25.5],[...hi[i],25.5])}
      const y=27.7;up([...hi[0],25.5],[...hi[1],25.5],[...ri[1],y],[...ri[0],y]);up([...hi[2],25.5],[...hi[3],25.5],[...ri[0],y],[...ri[1],y]);up([...hi[1],25.5],[...hi[2],25.5],[...ri[1],y]);up([...hi[3],25.5],[...hi[0],25.5],[...ri[0],y])
      loose(RED,PLAIN,()=>{for(let i=0;i<4;i++)k.beam(QQ(...hi[i],25.52),QQ(...hi[(i+1)%4],25.52),.24,.2)});for(const u of us.filter(u=>Math.abs(u-mid)>6))hood(f,u,23.85,.95,1.2,1.9)
      for(const c of [49.6,58.4]){const [x,z]=at(s*c,-3);loose(COPPER,PLAIN,()=>{k.cone(x,z,.72,.62,26.6,27.9,8);k.cone(x,z,.8,.8,27.9,28.05,8);for(let i=0;i<8;i++)k.cone(x+Math.cos(i*.785)*.5,z+Math.sin(i*.785)*.5,.07,.07,28.05,28.8,4);k.cone(x,z,.78,.25,28.8,29.15,8);k.cone(x,z,.16,.14,29.15,29.4,8);for(const [r0,r1,a,b] of [[.2,.46,29.4,29.65],[.46,.52,29.65,29.95],[.52,.4,29.95,30.25],[.4,.05,30.25,30.45]])k.cone(x,z,r0,r1,a,b,10)});loose('#2b3f3a',PLAIN,()=>k.cone(x,z,.4,.4,28.05,28.8,8))}
      for(const h of [i0,i1,f])lamp(h,h===f?mid-4.2:h.long*.1,9.6)
    })
    item(s>0?['East wing','Ostflügel']:['West wing','Westflügel'],s>0?['Friedrich Joachim Stengel built stables here from 1733 to 1737, later raised by a floor of rooms. The wing burned out in 1945 and its walls were pulled down. It was rebuilt in 1981 and 1982.','Friedrich Joachim Stengel baute hier von 1733 bis 1737 einen Marstall, der später ein Wohngeschoss erhielt. 1945 brannte der Flügel aus, seine Mauern wurden abgetragen. 1981/82 wurde er wieder aufgebaut.']:['The west wing was built from 1740 to 1750 on French models, when the court of Nassau moved to the Rhine. Trophies crown the middle of its outer front. The state office for monuments works here today.','Der Westflügel entstand von 1740 bis 1750 nach französischem Vorbild, als der nassauische Hof an den Rhein zog. Trophäen krönen die Mitte seiner Außenfront. Heute arbeitet hier das Landesamt für Denkmalpflege.'],()=>{
      const p0=64,p1=79.8,a=9.4,b=54.4,ma=27,mb=36.4,plain=(f,us,y0,{top=20.2,attic=false}={})=>us.flatMap(u=>[...y0<9?win(f,u,7.5,1.2,2.1,{bars:[3,4]}):win(f,u,11.6,1.3,2.5),...y0<9?win(f,u,12.1,1.35,2.75):[],...win(f,u,16.2,1.3,2.7),...attic?win(f,u,20.9,1.15,1.75,{bars:[3,3]}):[]])
      const band=(f,y0,top)=>{if(y0<9){loose(DEEP,PLAIN,()=>{for(let y=6.9;y<11;y+=.62)block(f,0,f.long,y,y+.04,.012)});belt(f,11.1,.4,.16)}belt(f,15.35,.32,.12);belt(f,top-.5,.25,.14);belt(f,top-.25,.3,.42)},put=(f,y0,top,ops)=>{if(y0<9){wall(f,y0,11.2,ops.filter(o=>o[1]<11),RED);wall(f,11.2,top,ops.filter(o=>o[1]>=11))}else wall(f,y0,top,ops);band(f,y0,top)}
      // Outer front with three bays in the middle, one storey higher.
      const parts=[[a,ma],[mb,b]],five=L=>line(2.2,L-2.2,5)
      for(const [c,d] of parts){
        const o=M([p1,c],[p1,d]);put(o,5.8,20.2,plain(o,five(o.long),6));quoin(o,c===a?0:o.long-.9,c===a?.9:o.long,11.5,19.7);for(const u of five(o.long))hood(o,u,20.85)
        const g=M([p0,d],[p0,c]);put(g,9.8,20.2,plain(g,five(g.long),11));quoin(g,c===a?g.long-.9:0,c===a?g.long:.9,10.7,19.7);for(const u of five(g.long))hood(g,u,20.85)
      }
      const o=M([p1+.7,ma],[p1+.7,mb]),L=o.long,us=[2,L/2,L-2],g=M([p0-.7,mb],[p0-.7,ma])
      put(o,5.8,24.4,[...us.flatMap(u=>[[o.at(u),6.75,'round',1.5,3,.4,'door'],...pane(o,u,11.95,1.4,3,{kind:'round',ink:RED,frame:.1,bars:[4,5]}),...win(o,u,16.2,1.3,2.7),...win(o,u,20.8,1.2,2)])]);belt(o,20,.3,.14);quoin(o,0,.8,6.4,23.8);quoin(o,L-.8,L,6.4,23.8);grille(o,.3,L-.3,11.75,1.6);loose(RED,PLAIN,()=>{for(const u of us)m.arch(o,u,14.2,14.2,.75,.26,.1,8)})
      put(g,9.8,23.6,[...us.flatMap(u=>[...pane(g,u,10.85,1.45,3.4,{kind:'round',ink:RED,frame:.1,bars:[4,6]}),...win(g,u,16.2,1.3,2.7),...win(g,u,20.6,1.15,1.9)])]);belt(g,19.8,.3,.14);quoin(g,0,.8,10.7,23);quoin(g,L-.8,L,10.7,23);loose(RED,PLAIN,()=>{for(const u of us)m.arch(g,u,13.5,13.5,.78,.26,.1,8)})
      for(const h of [M([p1+.7,mb],[p1-1,mb]),M([p1-1,ma],[p1+.7,ma])])wall(h,5.8,24.4,[],RED);for(const h of [M([p0-.7,ma],[p0+1,ma]),M([p0+1,mb],[p0-.7,mb])])wall(h,9.8,23.6,[],RED)
      wall(g,23.5,23.6,win(g,L/2,24.1,.7,.9,{bars:[2,2]}),WHITE,[[L,23.6],[L/2,26.4],[0,23.6]]);loose(RED,PLAIN,()=>{for(const e of [-1,1])k.beam(spot(g,L/2+e*(L/2+.2),.1,23.7),spot(g,L/2,.1,26.55),.6,.3)});flat(spot(g,-.3,.3,23.65),spot(g,L/2,.3,26.6),spot(g,L/2,-4.5,26.6));flat(spot(g,L/2,.3,26.6),spot(g,L+.3,.3,23.65),spot(g,L/2,-4.5,26.6))
      if(s<0){loose(RED,PLAIN,()=>{// Trophies: a shield between banners, and two seated figures.
          const c=L/2;block(o,.2,L-.2,24.4,24.9,.1,-.8);for(let i=0;i<9;i++){const v=(i-4)*.62;k.beam(spot(o,c+v*.35,-.25,24.9),spot(o,c+v*1.05,-.25,27-Math.abs(i-4)*.32),.34,.3)}k.polygon(Array.from({length:14},(_,i)=>spot(o,c+Math.cos(i*.4488)*.9,.16,26+Math.sin(i*.4488)*1.15)));block(o,c-.85,c+.85,25,27,.12,-.4)});for(const u of [1.2,L-1.2]){const [x,z]=o.at(u,-.35);m.figure(x,24.9,z,1.9,{ink:RED,turn:o.turn+90,n:6})}}
      else{wall(o,24.3,24.4,win(o,L/2,24.8,.7,.8,{bars:[2,2]}),WHITE,[[L,24.4],[L/2,27],[0,24.4]]);loose(RED,PLAIN,()=>{for(const e of [-1,1])k.beam(spot(o,L/2+e*(L/2+.2),.1,24.5),spot(o,L/2,.1,27.15),.6,.3)});flat(spot(o,-.3,.3,24.45),spot(o,L/2,.3,27.2),spot(o,L/2,-4.5,27.2));flat(spot(o,L/2,.3,27.2),spot(o,L+.3,.3,24.45),spot(o,L/2,-4.5,27.2))}
      // Ends: arched doors to the garden road in the north, windows to the river in the south.
      const n=M([p1,b],[p0,b]),un=[3.2,n.long/2,n.long-3.2];wall(n,6,20.2,[...un.flatMap(u=>[...pane(n,u,10.85,1.45,3.2,{kind:'round',ink:RED,frame:.1,bars:[4,5]}),...win(n,u,16.2,1.3,2.7)])]);band(n,11,20.2);quoin(n,0,.9,6.2,19.7);quoin(n,n.long-.9,n.long,6.2,19.7);for(const u of un)hood(n,u,20.85)
      const q=M([70,a],[p1,a]),uq=U(q,[2.6,7]);put(q,5.8,20.2,plain(q,uq,6));quoin(q,s>0?q.long-.9:0,s>0?q.long:.9,11.5,19.7);for(const u of uq)hood(q,u,20.85)
      const slab=(c,d,e0,e1)=>{const P0=p0-.4,P1=p1+.4,I=1.35,c0=c-(e0?.4:0),d0=d+(e1?.4:0),c1=e0?c+I:c,d1=e1?d-I:d,cr=e0?c+6.8:c,dr=e1?d-6.8:d,m0=71.9,y=[20.1,23,26]
        up([P0,c0,y[0]],[P0,d0,y[0]],[p0+I,d1,y[1]],[p0+I,c1,y[1]]);up([P1,c0,y[0]],[P1,d0,y[0]],[p1-I,d1,y[1]],[p1-I,c1,y[1]]);up([p0+I,c1,y[1]],[p0+I,d1,y[1]],[m0,dr,y[2]],[m0,cr,y[2]]);up([p1-I,c1,y[1]],[p1-I,d1,y[1]],[m0,dr,y[2]],[m0,cr,y[2]])
        for(const [on,h0,h1,hr] of [[e0,c0,c1,cr],[e1,d0,d1,dr]])if(on){up([P0,h0,y[0]],[P1,h0,y[0]],[p1-I,h1,y[1]],[p0+I,h1,y[1]]);up([p0+I,h1,y[1]],[p1-I,h1,y[1]],[m0,hr,y[2]])}}
      slab(a,ma,true,false);slab(mb,b,false,true)
      const top=[p0-1,p1+1],A=[[top[0],ma-.3],[top[1],ma-.3],[top[1],mb+.3],[top[0],mb+.3]],z=[24,29.4];up([...A[0],z[0]],[...A[1],z[0]],[75,31.7,z[1]],[69,31.7,z[1]]);up([...A[2],z[0]],[...A[3],z[0]],[69,31.7,z[1]],[75,31.7,z[1]]);up([...A[1],z[0]],[...A[2],z[0]],[75,31.7,z[1]]);up([...A[3],z[0]],[...A[0],z[0]],[69,31.7,z[1]])
      for(const h of [M([p0-.5,ma],[p1+.5,ma]),M([p1+.5,mb],[p0-.5,mb])])wall(h,19,24.1,[],ROOF)
      for(const [c,d] of [[72.2,16.5],[71.6,21.5],[72.2,45],[72,30.6]])use({ink:DEEP,kind:PLASTER},()=>{const r=bx(c-.6,c+.6,d-.5,d+.5);k.solid(r,24,d===30.6?30.6:27.2)})
      // The narrow house between pavilion and wing.
      const j=M([70,4.9],[70,a]);put(j,5.8,20.2,plain(j,[1.3,3.2],6));const t=M([p0,a],[p0,4.9]);put(t,9.8,20.2,plain(t,[1.3,3.2],11));up([p0-.3,4.4,20.1],[p0-.3,a+.4,20.1],[67,a+.4,23.6],[67,4.4,23.6]);up([70.3,4.4,20.1],[70.3,a+.4,20.1],[67,a+.4,23.6],[67,4.4,23.6]);for(const h of [j,t])for(const u of [1.4,3.2])hood(h,u,20.75,.8,1.2,1.4)
    })
    // Clipped trees in tubs along the fronts.
    const tub=(a,b,ball=true,h=0)=>{const [x,z]=at(s*a,b),y=ground(x,z)+h;loose('#9a5b3f',PLAIN,()=>k.cone(x,z,.42,.5,y,y+.75,10));loose('#5b4634',PLAIN,()=>k.cone(x,z,.05,.05,y+.7,y+1.6,5));loose('#48692f',LEAVES,()=>{if(ball){k.cone(x,z,.3,.72,y+1.3,y+1.75,8);k.cone(x,z,.72,.72,y+1.75,y+2.1,8);k.cone(x,z,.72,.2,y+2.1,y+2.6,8)}else k.cone(x,z,.6,.05,y+.75,y+3,8)})}
    for(const b of line(12,52,11))if(b<26||b>37){tub(82.4,b);tub(61.6,b,false)}for(const a of [12,18,24,30,36,46,52,60,67])tub(a,-13.4-(a%4)*.4,a%12>0);for(const a of [15,21,27,33])tub(a,6.4,false)
  }
  item(['Terrace at the river','Terrasse am Rhein'],['A balustrade of red sandstone separates the terrace from the road along the Rhine. Orange trees and palms stand here in summer.','Eine Balustrade aus rotem Sandstein trennt die Terrasse von der Straße am Rhein. Im Sommer stehen hier Orangenbäume und Palmen.'],()=>{
    const west=[[-92,-27.6],[-13,-27.6],[-8.6,-30.6],[-3.4,-30.6]],east=[[3.4,-30.6],[8.6,-30.6],[13,-27.6],[58,-27.6],[68,-26],[76,-23],[83,-18.6],[88,-13]];const post=(a,b,h=1.75)=>{const [x,z]=at(a,b);use({ink:BROWN,kind:PLAIN},()=>k.box({...F(at(a,b),at(a+1,b)).frame(0,0)},.95,.95,4,5.75+h))}
    for(const r of [west,east])for(let i=1;i<r.length;i++){const f=G(r[i-1],r[i]),L=f.long;use({ink:'#97604f',kind:PLASTER},()=>k.solid([f.at(0),f.at(L),f.at(L,-.5),f.at(0,-.5)],4,5.95));loose(BROWN,PLAIN,()=>{block(f,0,L,5.85,6.1,.1,-.6);block(f,0,L,6.95,7.18,.06,-.56);const n=Math.max(1,Math.round(L/4.6));for(let j=0;j<=n;j++)block(f,Math.max(0,L*j/n-.3),Math.min(L,L*j/n+.3),5.95,7.02,.04,-.54);for(let j=0;j<n;j++)for(let v=.62;v<L/n-.4;v+=.42){const [x,z]=f.at(L*j/n+v,-.25);k.cone(x,z,.07,.13,6.1,6.45,5);k.cone(x,z,.13,.06,6.45,6.95,5)}})}
    for(const a of [-3.9,3.9]){post(a,-30.4);const [x,z]=at(a,-30.4);loose('#26282b',IRON,()=>{k.cone(x,z,.07,.05,7.5,9.6,6);k.cone(x,z,.34,.05,10.35,10.65,6)});loose('#efe3c0',PLAIN,()=>k.cone(x,z,.18,.32,9.6,10.35,6))}
    const f=G([-3.4,-30.6],[3.4,-30.6]);use({ink:'#a88f7d',kind:PLAIN},()=>{for(let i=0;i<4;i++)k.solid([f.at(0,.35*i+.35),f.at(6.8,.35*i+.35),f.at(6.8,.35*i),f.at(0,.35*i)].reverse(),4,5.7-i*.17)})
    for(const [a,ink] of [[-39,'e'],[-43.5,'d'],[-48,'h']]){const [x,z]=at(-a,-24);B.flags(x,z,6,11,ink==='e'?['#1f3f94']:ink==='d'?['#1c1c1c','#c8242b','#efc02c']:['#c8242b','#efece4'],-13,2.2,3)}
  })
  item(['Garden court','Gartenhof'],['The lawn between the wings opens to the landscape park that the dukes of Nassau had laid out in the 19th century.','Der Rasen zwischen den Flügeln öffnet sich zum Landschaftspark, den die Herzöge von Nassau im 19. Jahrhundert anlegen ließen.'],()=>{
    for(const a of [-26,26]){const [x,z]=at(a,35.4),y=10;use({ink:'#c9c1b2',kind:PLAIN},()=>{k.solid(arc(x,z,4.1,360,0,28),8.6,y+.35);});loose('#5f8a93',PLAIN,()=>k.lid(arc(x,z,3.7,360,0,28),y+.37));loose('#b7afa0',PLAIN,()=>{k.cone(x,z,.5,.3,y,y+1,8);k.cone(x,z,.3,1.1,y+1,y+1.3,12);k.cone(x,z,.18,.16,y+1.3,y+2,8);k.cone(x,z,.16,.6,y+2,y+2.2,10);k.cone(x,z,.12,.04,y+2.2,y+2.8,6)})}
    for(const a of [-8.4,8.4])m.vase(...(([x,z])=>[x,10.7,z])(at(a,13)),1.9,{ink:'#d8d0c0'})
  })
  // The clipped plane trees along the bank.
  for(let a=-86;a<62;a+=6.4)if(Math.abs(a+9)>4)for(const b of [-43.5,-49.5])p.tree(...at(a,b),.85)
  for(const [a,b,t,c] of [[8,-22,20,'#46607a'],[-20,-19,200,'#8a3d34'],[34,-20,90,'#6a7a42'],[6,18,190,'#b08a3a'],[-34,12,60,'#5a5f70'],[-86,24,90,'#8a3d34']])p.person(...at(a,b),t,{coat:c})
}
const PATHS=[
  [[-62.5,5.2],[62.5,5.2],[62.5,57],[50,60],[20,64],[-20,64],[-50,60],[-62.5,57]],[[-95,-27],[-13,-27],[-8.4,-30],[8.4,-30],[13,-27],[58,-27],[80,-20],[90,-10],[84,57],[80.6,57],[80.6,-4],[-81,-4],[-81,57],[-90,57]]
]
for(const r of PATHS)r.forEach((v,i)=>{r[i]=at(...v)})
export const castle=inValley(town,{river:1.9},{
  id:'biebrich',name:['Biebrich Palace','Schloss Biebrich'],place:['Wiesbaden-Biebrich, Germany','Wiesbaden-Biebrich'],spot:[8.23421,50.0376],zero:80,survey:140,office:'rp',themes:[['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[WHITE,PLASTER],trim:RED,roof:[ROOF,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{const paved=data.around.paved;for(let j=0;j<1000;j++)for(let i=0;i<1000;i++){const [a,b]=back((i+.5)/2-250,(j+.5)/2-250);if(Math.abs(a)<62&&b>5&&b<62)paved[j*1000+i]=0}pave(data,PATHS[0],(x,z)=>{const [a,b]=back(x,z);return Math.abs(a/54)**2.6+Math.abs((b-36)/23)**2.6<1});pave(data,PATHS[1]);return []}},
  level:[[[[-71,-27.5],[71,-27.5],[71,-3],[-71,-3]].map(v=>at(...v)),(x,z,y)=>Math.min(y,6.2)],[[[-63.5,2],[63.5,2],[63.5,55],[-63.5,55]].map(v=>at(...v)),(x,z,y)=>{const [,q]=back(x,z);return q<14?10.68:y}],[[[-90,-5],[-73,-5],[-73,55],[-90,55]].map(v=>at(...v)),(x,z,y)=>Math.min(y,6.8)],[[[73,-5],[84,-5],[84,55],[73,55]].map(v=>at(...v)),(x,z,y)=>Math.min(y,7)]],
  clear:(x,z)=>{const [a,b]=back(x,z);return Math.abs(a)<84&&b>-30&&b<56||a>-95&&a<62&&b<-30&&b>-54},mini:{view:[[-7,14,14],197,30,250],foot:0},table:[-10,2,96,193],more,
  about:['Outline, heights and roofs were read from the laser survey of Rhineland-Palatinate, which reaches across the Rhine, to about half a metre. All fronts are drawn by hand after photographs. The outer front of the east wing and the garden front of the west wing are assumed after their counterparts.','Umriss, Höhen und Dächer wurden aus der Laservermessung von Rheinland-Pfalz gelesen, die über den Rhein reicht, auf etwa einen halben Meter genau. Alle Fronten sind nach Fotos von Hand gezeichnet. Die Außenfront des Ostflügels und die Gartenfront des Westflügels sind nach ihren Gegenstücken angenommen.'],
  stages:[[2025,['Today','Heute'],['The palace as it stands by the Rhine today.','Das Schloss, wie es heute am Rhein steht.']]],
  home:[[-10,16,14],188,16,190],
  sights:[[['Rotunda from the river','Rotunde vom Rhein'],[-10,16,26],193,8,50],[['Garden side','Gartenseite'],[-4,16,10],13,6,62],[['Eastern pavilion','Östlicher Pavillon'],[47,16,40],193,6,46],[['West wing','Westflügel'],[-70,15,-22],283,6,66]],
  story:[
    ['Around 1700 Prince Georg August Samuel of Nassau-Idstein had a garden house built on the bank of the Rhine. A second one followed by 1707, and Maximilian von Welsch joined both to a palace with a garden to the north. When the prince died in 1721 the hall was still unfinished, and work stopped for years.','Um 1700 ließ Fürst Georg August Samuel von Nassau-Idstein am Rheinufer ein Gartenhaus bauen. Bis 1707 folgte ein zweites, und Maximilian von Welsch verband beide zu einem Schloss mit einem Garten im Norden. Als der Fürst 1721 starb, war der Saal noch unfertig, und die Arbeiten ruhten jahrelang.'],
    ['From 1733 Friedrich Joachim Stengel completed it and added the wings. In 1744 government and court moved to Biebrich, which stayed the main residence of Nassau until about 1842. Prussia annexed the duchy in 1866 and the duke never lived here again.','Ab 1733 vollendete Friedrich Joachim Stengel den Bau und fügte die Flügel an. 1744 zogen Regierung und Hof nach Biebrich, das bis etwa 1842 Hauptresidenz von Nassau blieb. 1866 annektierte Preußen das Herzogtum, der Herzog wohnte nie wieder hier.']],
  sources:[['Stadt Wiesbaden: Schloss Biebrich','https://www.wiesbaden.de/en/microsite/stadtlexikon/import/a-z/Schloss_Biebrich']]
})
