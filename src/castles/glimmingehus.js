import {ASHLAR,EARTH,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/glimmingehus.js'

// Glimmingehus. Outlines of house, farm buildings and moat from OpenStreetMap in metres around 14.2309 E, 55.5009 N. The house stands in its own frame:
// s along its length to the east, q to the south. Heights by the scale of photographs of the north front and both gables. The walls lean inwards.
const SEA=-3.3,EAVES=17,TOP=26,LEAN=1.15,HALF=14.8,DEEP=5.5
const P=(s,q)=>[2.05+s*.975-q*.222,-.55+s*.222+q*.975]
const moat=[[-49,13],[-48,16],[25,32],[28,30],[40,-33],[32,-32],[25,19],[21,24],[-40,11],[-15,-60],[30,-47],[32,-40],[39,-38],[36,-51],[-18,-69],[-21,-67]]
const isle=[[-40,11],[21,24],[25,19],[32,-32],[32,-40],[30,-47],[-15,-60]],outer=[[-49,13],[-48,16],[25,32],[28,30],[40,-33],[39,-38],[36,-51],[-18,-69],[-21,-67]]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const town=townOf(around)
export function land(x,z,natural){
  if(within(isle,x,z))return far(isle,x,z)<3.2&&!(x>28&&z<-31&&z>-41)?SEA-.6:-.02
  if(within(moat,x,z))return x>28&&z<-31&&z>-41?-.1:SEA-1.2
  const d=far(outer,x,z),t=Math.min(1,Math.max(0,(d-8)/60)),bank=SEA-.5+Math.min(1,d/5)*3;return bank+(Math.min(natural,natural)-bank)*t*t*(3-2*t)
}
const STONE='#a59a80',SAND='#b8a67f',RED='#8f5c48',TILE='#b0614a',WHITE='#ece9e0',YELLOW='#d8b36c',PALE='#cfc4a4',OAK='#4f4238',GRILLE='#3f4246'

export function build(k,ground){
  const m=mason(k,{stone:SAND,trim:SAND,roof:TILE,metal:'#3a3d3f'}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:RED,pale:SAND,copper:'#7f9a8f',tile:TILE,gold:'#c9a44a'}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),V=(s,q,y)=>{const [x,z]=P(s,q);return [x,y,z]}
  // Faces of the wall at its top; lower down the wall stands out by lean(y).
  const ring=[P(-HALF,DEEP),P(HALF,DEEP),P(HALF,-DEEP),P(-HALF,-DEEP)],[S,E,N,W]=ring.map((p,i)=>face(p,ring[(i+1)%4])),lean=y=>LEAN*(1-y/EAVES)
  const none={n:1,kind:'rect',over:false,sill:false,rim:0},pane={...none,w:.85,h:1.05,bars:[4,4,GRILLE],deep:.5},slit={...none,w:.28,h:.85,back:'dark',deep:.8},loft={...none,w:.95,h:1.1,kind:'round',back:'dark',deep:.8},hole={...none,w:.32,h:.32,back:'dark',deep:.6},door={...none,w:1.35,h:2.5,back:'door',deep:.7}
  /* Openings of each side: [kind, [[place, height] …]]. */
  const plan=[
    [S,[[loft,[-12,-8.6,-5.2,-1.6,1.8,5.2,8.6],15.2],[pane,[-12,-9],12.4],[slit,[-6,-3,3.5,7,10.5],12.2],[pane,[-11.2],8],[slit,[-5.6,-3.2,1.6,5,9.5],8],[slit,[-11.6,-7.4,-1.6,3,8,12],1.2],[hole,[-10.4,-7,-.4,4.2,9.2],10.4],[hole,[-12.6,-4,.6,6.6,11],14.2]]],
    [E,[[loft,[-2.4,2.4],15.3],[pane,[-2.6,2.8],12],[pane,[-2.6,2.8],7.6],[slit,[-2,2.6],1.2],[hole,[-4,.2,4],13.8],[hole,[-3.8,0,3.6],9.8]]],
    [N,[[loft,[-12.1,-7.8,-3.7,0,8,11.3],15.2],[pane,[-11.3,-6.8,-1.6,7.6,11.4],12],[{...loft,w:1.1,h:1.8},[4.1],11.6],[pane,[-10.6,-5.7,.6,8.1,11.1],7.3],[slit,[-12.4,-3.9,.4,8.6,12.6],1.1],[hole,[-13.2,-9.4,-2.2,2,5.8,9.8,13],10.2],[hole,[-10,-5.6,-1.8,6.2,9.6,12.9],14.1],[door,[5.3],1.75]]],
    [W,[[loft,[-2.4,2.4],15.3],[pane,[-2.4,2.6],12],[pane,[-2.8,2.8],7.6],[slit,[-2,2.6],1.2],[hole,[-4,.2,4],13.8],[hole,[-3.8,0,3.6],9.8]]]]
  const holes=plan.map(([f,list])=>[f,list.flatMap(([o,us,y])=>us.map(u=>[u+f.long/2,y,o]))])
  /* Stones of the wall, no two alike, lying on the leaning face. */
  const stones=(f,c,y0,y1,clear,inks)=>{for(let i=0;i<c;i++){const u=.8+k.roll()*(f.long-1.6),y=y0+k.roll()*(y1-y0),a=.22+k.roll()*.34,b=a*(.45+k.roll()*.35),t=k.roll()*6;if(clear.some(([v,w,o])=>Math.abs(u-v)<o.w/2+a+.22&&y+b>w-.25&&y-b<w+o.h+.3))continue
    loose(inks[Math.floor(k.roll()*inks.length)],PLAIN,()=>k.polygon(Array.from({length:6},(_,j)=>{const e=t+j*1.0472+k.roll()*.35,r=.8+k.roll()*.25,v=y+Math.sin(e)*b*r;return [u+Math.cos(e)*a*r,v]}).map(([w,v])=>n.at(f,w,v,lean(v)+.035))))}}
  const inks=['#b7a988','#958a74','#8b8f8c','#c2b18a','#a58d6c','#7f7a70','#a9a79c','#b69a76']
  story(['Stone house','Steinhaus'],['Jens Holgersen Ulfstand laid the foundation stone in 1499. The house has a cellar, two floors to live on and a loft for the defenders. Windows are few and small, and some are loopholes.','Jens Holgersen Ulfstand legte 1499 den Grundstein. Das Haus hat einen Keller, zwei Wohngeschosse und einen Wehrboden. Fenster sind wenige und klein, manche sind Schießscharten.'],()=>{
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,-.6,EAVES,{out:LEAN,under:false,openings:holes.flatMap(([f,l])=>l.flatMap(([u,y,o])=>rows(f,[[y,[u],{...o,bars:undefined}]])))}))
    for(const [f,l] of holes){
      stones(f,f===S||f===N?620:270,.2,16.6,l,inks)
      for(const [u,y,o] of l){const w=o.w/2,p=(a,b,e=.05)=>n.at(f,u+a,b,lean(b)+e)
        if(o===pane){loose(SAND,PLAIN,()=>{for(const s of [-1,1])k.beam(p(s*(w+.12),y-.05),p(s*(w+.12),y+o.h+.05),.22,.1);k.beam(p(-w-.22,y+o.h+.12),p(w+.22,y+o.h+.12),.22,.12);k.beam(p(-w-.22,y-.1),p(w+.22,y-.1),.18,.16)});loose(GRILLE,IRON,()=>{for(let i=1;i<4;i++){k.beam(p(-w+i*w/2,y,-.05),p(-w+i*w/2,y+o.h,-.05),.035);k.beam(p(-w,y+i*o.h/4,-.05),p(w,y+i*o.h/4,-.05),.035)}})}
        if(o===loft||o.kind==='round'&&o!==loft)loose(RED,PLAIN,()=>{const h=y+o.h-w;for(const s of [-1,1])k.beam(p(s*(w+.12),y),p(s*(w+.12),h),.24,.08);for(let i=0;i<8;i++){const g=t=>p(Math.cos(t)*(w+.12),h+Math.sin(t)*(w+.12));k.beam(g(i/8*Math.PI),g((i+1)/8*Math.PI),.24,.08)}})}
      // Blocks of sandstone at the corners.
      loose(SAND,ASHLAR,()=>{for(let y=0,i=0;y<16.6;y+=.62,i++)for(const e of [0,1]){const w=i%2===e?1.05:.6,u=e?f.long+lean(y)-w/2:w/2-lean(y),o=lean(y+.28)-.09;const [x0,z0]=f.at(u-w/2,o+.06),[x1,z1]=f.at(u+w/2,o+.06),up=lean(y+.56)-lean(y);const a=f.at(u-w/2,o+.06+up),b=f.at(u+w/2,o+.06+up);k.quad([x0,y,z0],[x1,y,z1],[b[0],y+.56,b[1]],[a[0],y+.56,a[1]])}})
    }
    // Course of brick below the roof.
    loose('#9a6a54',PLAIN,()=>{for(const f of [N,S]){block(f,.2,f.long-.2,EAVES-.3,EAVES,.12);for(let u=.4;u<f.long-.4;u+=.55)block(f,u,u+.28,EAVES-.55,EAVES-.3,.1)}})
  })
  story(['Stepped gables','Treppengiebel'],['Two tall gables with steps close the house at its ends.','Zwei hohe Treppengiebel schließen das Haus an den Enden.'],()=>{
    for(const f of [E,W]){
      const c=f.long/2,N0=7,rise=(TOP-EAVES-.6)/N0,g=[[-c-.02,EAVES]],right=[];for(let i=0;i<=N0;i++){const h=c*(1-i/(N0+.75)),y=EAVES+.9+i*rise;g.push([-h,y]);if(i<N0)g.push([-c*(1-(i+1)/(N0+.75)),y]);right.unshift([h,y]);if(i<N0)right.unshift([c*(1-(i+1)/(N0+.75)),y])}
      const line=[[-c,EAVES],...g.slice(1),...right,[c,EAVES]].reverse(),open=(u,y,w,h)=>[[u-w/2,y],[u-w/2,y+h],[u+w/2,y+h],[u+w/2,y]],cut=[open(0,19.4,.95,1.15),open(-1.9,18,.3,.3),open(1.9,18,.3,.3),open(-.9,21.6,.3,.3),open(.9,21.6,.3,.3),open(0,23.6,.3,.45)]
      k.using({ink:STONE,kind:RUBBLE},()=>k.plate(f.frame(c,-.5),line,cut,1));loose('#221f1c',PLAIN,()=>cut.forEach(h=>n.sheet(f.part(0,f.long,-.6),h.map(([u,y])=>[u+c,y]),0)))
      loose(SAND,PLAIN,()=>{for(let i=0;i<=N0;i++){const h=c*(1-i/(N0+.75)),e=i<N0?c*(1-(i+1)/(N0+.75)):0,y=EAVES+.9+i*rise;for(const s of [-1,1]){const a=c+s*h+s*.12,b=c+s*(e-.05);block(f,Math.min(a,b),Math.max(a,b),y,y+.16,.12,-1.1)}}})
      loose(RED,PLAIN,()=>arch(f,c,19.4,20.1,.5,.2,.08,8))
      stones(f.part(0,f.long,-.0),1,17,17,[],inks);for(let i=0;i<150;i++){const y=17.1+k.roll()*7.6,h=c*(1-(y-EAVES)/(TOP-EAVES+.6))-.35,u=c+(k.roll()*2-1)*h,a=.18+k.roll()*.25,b=a*.6;if(cut.some(q=>u-c>q[0][0]-a-.1&&u-c<q[2][0]+a+.1&&y>q[0][1]-b-.1&&y<q[1][1]+b+.1))continue;loose(inks[i%8],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>{const e=j*1.0472+k.roll()*.35;return [u+Math.cos(e)*a,y+Math.sin(e)*b]}),.03))}
    }
    k.using({ink:TILE,kind:TILES},()=>{const L=HALF-.9,o=DEEP+.45,y=EAVES-.05,R=EAVES+7.2;for(const s of [-1,1]){const q=[V(-L,s*o,y),V(L,s*o,y),V(L,0,R),V(-L,0,R)];k.polygon(s>0?q:q.reverse())}});loose('#8d4c3b',TILES,()=>k.beam(V(-HALF+.9,0,EAVES+7.25),V(HALF-.9,0,EAVES+7.25),.4,.25))
  })
  story(['Entrance and bay','Eingang und Wehrerker'],['The only entrance lies above the court. From the timber bay high over the door, defenders could reach attackers below.','Der einzige Eingang liegt über dem Hof. Vom hölzernen Erker hoch über der Tür konnten Verteidiger Angreifer unter sich treffen.'],()=>{
    const c=N.long/2,u=c+4.1,w=1.25;loose(SAND,PLAIN,()=>{for(const s of [-.85,.85]){block(N,u+s-.2,u+s+.2,13.9,14.3,.45);block(N,u+s-.2,u+s+.2,14.3,14.8,1)}});const f=N.part(u-w,u+w,1.15);k.using({ink:'#d8cdb8',kind:PLASTER},()=>k.solid([f.at(0),f.at(2*w),f.at(2*w,-1.3),f.at(0,-1.3)],14.8,17.6,{under:true}))
    loose('#5b3f33',WOOD,()=>{for(const a of [.08,2*w/3,4*w/3,2*w-.08])block(f,a-.08,a+.08,14.8,17.6,.05);for(const y of [14.8,15.9,17.45])block(f,0,2*w,y,y+.16,.06);for(const s of [0,1]){const g=f.at(s*2*w,0);for(const y of [14.85,15.95,17.5])k.beam([g[0],y+.05,g[1]],n.at(f,s*2*w,y+.05,-1.2),.14)}});loose('#23201d',PLAIN,()=>{for(const a of [w/3,w,5*w/3])n.sheet(f,[[a-.18,16.3],[a+.18,16.3],[a+.18,17],[a-.18,17]],.03)})
    const fr=n.inwards(f,w,-1.4);k.using({ink:TILE,kind:TILES},()=>k.roof(fr,3.7,2*w,17.6,1.9,{over:.2,gable:{ink:'#d8cdb8',kind:PLASTER}}));loose('#5b3f33',WOOD,()=>{k.beam(n.at(f,w,17.6,.62),n.at(f,w,19.3,.62),.14);k.beam(n.at(f,-.1,17.6,.62),n.at(f,w,19.5,.62),.14);k.beam(n.at(f,2*w+.1,17.6,.62),n.at(f,w,19.5,.62),.14)})
    // Stairs of stone with rails of iron, a relief above the door.
    const v=c+5.3;loose('#a8a191',PLAIN,()=>{for(let i=0;i<9;i++)block(N,v-1.3-i*.32,v+1.3+i*.32,-.1,1.75-i*.2,LEAN+1.1+i*.33,.4)});loose('#33373a',IRON,()=>{for(const s of [-1,1]){const p=(a,y,o)=>n.at(N,v+s*a,y,LEAN+o);k.beam(p(1.25,2.75,1),p(1.25,1,3.8),.05);k.beam(p(1.25,1.7,1),p(1.25,2.75,1),.05);k.beam(p(1.25,0,3.8),p(1.25,1,3.8),.05)}});loose('#b9ad92',PLAIN,()=>{const y=4.7,o=lean(5)+.1;for(const [a,b,h,e] of [[-1.1,1.1,1.7,0],[-.9,-.12,1.4,.08],[.12,.9,1.4,.08]])k.polygon([[a,y+(e?.15:0)],[b,y+(e?.15:0)],[b,y+h+(e?.15:0)],[a,y+h+(e?.15:0)]].map(([q,t])=>n.at(N,v+q,t,o+e+.05)))})
    // Corbels of two closets that are gone.
    loose(SAND,PLAIN,()=>{const d=S.long/2;for(const [q,y] of [[d-6.9,6.6],[d-2.4,10.2],[d-.9,10.2]])for(const s of [-.3,.3])for(const [t,r] of [[0,.55],[.3,.95]])k.beam(n.at(S,q+s,y+t,lean(y)-.3),n.at(S,q+s,y+t,lean(y)+r),.28,.3)})
  })
  /* ---- Farm buildings round the court ---- */
  const sash={...none,w:1,h:1.5,frame:['#3c3f3f',.08],bars:[2,3,WHITE],deep:.2},small={...sash,h:1.1,bars:[2,2,WHITE]}
  story(['Farm buildings','Wirtschaftsgebäude'],['Low buildings of later centuries close the court in the north. Glimmingehus was a farm for a long time.','Niedrige Gebäude späterer Jahrhunderte schließen den Hof im Norden. Glimmingehus war lange ein Bauernhof.'],()=>{
    const w=n.house([-9.2,-53.5],[-20.6,-22.5],10.7,-.5,3.7,8.9,{ink:WHITE,roof:TILE,kind:PLASTER,front:[[1.1,[3,6,9,12,15,18,21,24,27,30],sash]],back:[[1.1,[4,8,12,20,24,28],sash]]}),g=face(w.at(w.long),w.at(w.long,-10.7))
    loose('#2f3234',PLAIN,()=>{block(w,0,w.long,-.4,.45,.06);block(g,0,g.long,-.4,.45,.06)});loose(WHITE,PLAIN,()=>{for(const u of [.35,10.35])block(g,u-.35,u+.35,.4,3.7,.12);block(g,0,10.7,3.5,3.75,.14)});const c=5.35,win=(u,y,a,h)=>{loose('#d9d6cc',PLAIN,()=>n.sheet(g,[[u-a-.12,y-.12],[u+a+.12,y-.12],[u+a+.12,y+h+.12],[u-a-.12,y+h+.12]],.04));loose('#33404a',PLAIN,()=>n.sheet(g,[[u-a,y],[u+a,y],[u+a,y+h],[u-a,y+h]],.07));loose(WHITE,PLAIN,()=>{k.beam(n.at(g,u,y,.1),n.at(g,u,y+h,.1),.07);for(const t of [1,2])k.beam(n.at(g,u-a,y+h*t/3,.1),n.at(g,u+a,y+h*t/3,.1),.05)})};win(c-2.4,1.1,.55,1.6);win(c+2.4,1.1,.55,1.6);win(c,4.2,.5,1.3)
    loose('#33404a',PLAIN,()=>n.sheet(g,Array.from({length:9},(_,i)=>[c+Math.cos(i/8*Math.PI)*.75,6.4+Math.sin(i/8*Math.PI)*.75]),.06));loose(WHITE,PLAIN,()=>{arch(g,c,6.4,6.4,.75,.16,.1,8);for(const s of [-1,1])k.beam(n.at(g,c+s*5.6,3.7,.1),n.at(g,c,9,.1),.28,.25)})
    n.house([29.2,-40.4],[0,-50.4],9.5,-.5,3.6,8,{ink:YELLOW,roof:TILE,kind:PLASTER,front:[[1.2,[4,9,14,19,24],small]],back:[[1.2,[8,11,17,20],small],[.05,[14],{...none,w:1.2,h:2.1,back:'door',deep:.3}]]});const e=n.house([25.7,-4.2],[29.2,-40.4],8.8,-.5,5.6,10.2,{ink:YELLOW,roof:TILE,kind:PLASTER,front:[[3.6,[4,9,14,19,24,29],small],[1,[4,9,19,24],small]],back:[[3.6,[7,11,16,21,26,31],small],[1,[7,16,21,31],small],[.05,[26],{...none,w:1.3,h:2.2,back:'door',deep:.3}]]})
    for(const [f,u,y] of [[w,9,8.6],[w,23,8.6],[e,8,9.9],[e,26,9.9]])n.stack(...f.at(u,f===w?-5.35:-4.4),f.turn,y-1,y+1.4,{l:.9,w:.7,ink:f===w?WHITE:RED})
    k.using({ink:'#b5ae9f',kind:PAVING,loose:true},()=>k.lid([[-9.5,-19],[-2.2,-39.6],[18.4,-32.8],[16.6,-6.6],[-11,-13.2]],.04))
  })
  /* ---- Moat ---- */
  story(['Moat and bridge','Wassergraben und Brücke'],['A moat between stone walls surrounds the castle yard, crossed by a timber bridge.','Ein Wassergraben zwischen Steinmauern umgibt den Burghof, darüber führt eine Holzbrücke.'],()=>{
    k.using({ink:'#a59c88',kind:RUBBLE},()=>k.band(isle,0,1e4,-.7,0,SEA-1.6,.02));k.using({ink:'#8b9a52',kind:EARTH,loose:true},()=>k.band(isle,0,1e4,-6.5,-.6,-1,-.01));k.water([[-55,-72],[-55,36],[44,36],[44,-72]],SEA)
    const f=face([-35.5,24.5],[-29.6,10.5]),d=.05;loose('#3e3732',WOOD,()=>{k.solid([f.at(0,1.7),f.at(f.long,1.7),f.at(f.long,-1.7),f.at(0,-1.7)],d-.3,d);for(let u=0;u<=f.long+.1;u+=f.long/6)for(const o of [-1.7,1.7]){k.beam(n.at(f,u,d-.3,o),n.at(f,u,d+1.1,o),.16);if(u+f.long/6<=f.long+.1)for(const h of [.55,1.05])k.beam(n.at(f,u,d+h,o),n.at(f,u+f.long/6,d+h,o),.11)}for(const u of [f.long*.3,f.long*.62])for(const o of [-1.4,1.4])k.beam(n.at(f,u,SEA-1.2,o*1.3),n.at(f,u,d-.2,o),.26)})
    // Reeds along the outer bank.
    for(let i=0;i<260;i++){const j=Math.floor(k.roll()*4),a=outer[j],b=outer[j+1],t=k.roll(),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,cx=-5,cz=-20,l=Math.hypot(cx-x,cz-z),o=.6+k.roll()*1.3,px=x+(cx-x)/l*o,pz=z+(cz-z)/l*o;loose(['#8a8a52','#6f7d43','#9a9360'][i%3],LEAVES,()=>k.cone(px,pz,.1,.02,SEA-.2,SEA+.7+k.roll()*.9,3))}
  })
  const path=(pts,w,ink='#b3a88f')=>loose(ink,PAVING,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.round(f.long/3));for(let j=0;j<c;j++){const g=(u,q)=>{const [x,z]=f.at(u,q);return [x,ground(x,z)+.1,z]},a=f.long*j/c,b=f.long*(j+1)/c;k.quad(g(a,w/2),g(b,w/2),g(b,-w/2),g(a,-w/2))}}});path([[-29,9],[-22,-6],[-14,-14]],2.6);loose('#b3a88f',PAVING,()=>k.quad([-28.6,.03,12.6],[-27.4,.03,6.6],[-29.7,.03,5.6],[-31.4,.03,11.4]));path([[-36,26],[-52,24],[-85,11]],3);path([[-37,28],[-40,45],[-74,106]],3.4)
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<14;i++){const [x,z]=i<9?[-7+k.roll()*20,-30+k.roll()*15]:[-50+k.roll()*22,20+k.roll()*24];if(!within(moat,x,z))person(x,z,k.roll()*360,{coat:coats[i%5]})}
  for(let i=0;i<30;i++){const x=-50+k.roll()*110,z=-84-k.roll()*50;tree(x,z,{h:12+k.roll()*6})}for(const [x,z] of [[60,-60],[66,-42],[72,-70],[-60,-50],[-66,-66],[58,-84]])tree(x,z,{h:12+k.roll()*4})
  drawTown(k,town,{y:(x,z)=>ground(x,z),clear:(x,z)=>within(outer,x,z)||far(outer,x,z)<6,tree,lawn:null,street:'#b3a88f'})
}

export const castle={
  id:'glimmingehus',name:['Glimmingehus','Glimmingehus'],place:['Sweden','Schweden'],spot:[14.2309,55.5009],zero:38,dem:'glimmingehus',usual:2025,seed:61,reach:130,
  soil:{uGrass:'#728a45',uDry:'#979a5b',uSoil:'#827a5c',uRock:'#7c7c58',uTree:'#4a6030'},sun:[218,36],air:['#86acd2','#dbe4e6'],haze:.00016,
  stages:[[2025,['Today','Heute'],['The stone house of 1499 in its moat among the fields of Scania.','Das Steinhaus von 1499 in seinem Wassergraben zwischen den Feldern Schonens.']]],
  home:[[0,10,-4],232,13,82],cover:[[0,11,-4],228,11,66],mini:{view:[[0,7,-10],228,26,110],foot:-1},
  sights:[
    [['South side','Südseite'],[2,11,3],192,5,46],[['Entrance and bay','Eingang und Wehrerker'],[-1,9,-5],8,9,30],[['West gable','Westgiebel'],[-10,12,-3],262,6,44],[['Court','Hof'],[4,6,-22],300,24,62],[['Moat and bridge','Wassergraben und Brücke'],[-26,2,10],222,12,42]
  ],
  cuts:[],
  story:[
    ['Glimmingehus stands in Scania, which belonged to Denmark until 1658. The Danish nobleman Jens Holgersen Ulfstand laid its foundation stone in 1499. The house joins living rooms with many devices for defence: small openings, a single door high above the court and a stair that could become a trap for attackers.','Glimmingehus steht in Schonen, das bis 1658 zu Dänemark gehörte. Der dänische Adlige Jens Holgersen Ulfstand legte 1499 den Grundstein. Das Haus verbindet Wohnräume mit vielen Vorrichtungen zur Verteidigung: kleine Öffnungen, eine einzige Tür hoch über dem Hof und eine Treppe, die für Angreifer zur Falle werden konnte.'],
    ['Its carved figures and reliefs are thought to be the work of the Westphalian stonemason Adam van Düren, who may also have led the building. Some worked stones were brought from Gotland, where the owner had been the Danish governor.','Die Figuren und Reliefs gelten als Werk des westfälischen Steinmetzen Adam van Düren, der vielleicht auch den Bau leitete. Einige behauene Steine kamen aus Gotland, wo der Bauherr dänischer Lehnsmann gewesen war.']
  ],
  themes:[],
  sources:[['lex.dk: Glimmingehus','https://lex.dk/Glimmingehus'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['House, farm buildings and moat follow the outlines in OpenStreetMap. Heights were read by the scale of photographs of the north front and the gables, and openings, stepped gables and the timber bay drawn after photographs. Expected error of the heights: about one metre. The east gable is drawn like the west one, and the north and east farm buildings are simplified.','Haus, Wirtschaftsgebäude und Graben folgen den Umrissen in OpenStreetMap. Die Höhen sind nach dem Maßstab von Fotografien der Nordfront und der Giebel bestimmt, Öffnungen, Treppengiebel und der hölzerne Erker nach Fotografien gezeichnet. Erwarteter Fehler der Höhen: etwa ein Meter. Der Ostgiebel ist wie der westliche gezeichnet, die Wirtschaftsgebäude im Norden und Osten sind vereinfacht.'],
  land,build
}
