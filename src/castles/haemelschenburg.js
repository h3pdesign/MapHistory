import {surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,DARK,GLASS,IRON,outline,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,WOOD} from './kit.js'

// Drawn by hand after 29 photographs; outline, roofs, towers, moat and bridge after the survey of Lower Saxony. The castle has axes of its own:
// u from the park to the street, v from the pond to the hill, the corner of street and hill at 0, 0. Heights are metres over 90: the moat lies at 5.9, the court at 11 to 12.7.
const SAND='#c0ac8b',CARVED='#c9b797',TRIM='#b8a688',ROUGH='#a29483',BASE='#a89682',SLATES='#7e8182',COPPER='#86b5a4',WHITE='#f0eee6',EAVE=22.7
const C=.9125,S=-.409,L=(u,v)=>[25.1+u*C+v*S,24.9-u*S+v*C],at=(u,v,y)=>[...L(u,v)].toSpliced(1,0,y),own=(x,z)=>[(x-25.1)*C-(z-24.9)*S,(x-25.1)*S+(z-24.9)*C]
/** A face looking n (pond), s (hill), e (street) or w (park), from a to b, at c on the other axis. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
const between=(list,x)=>{let i=1;while(i<list.length-1&&x>list[i][0])i++;const [a,b]=[list[i-1],list[i]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))}
/** The court falls from the oldest wing to the street. */
const court=(x,z)=>between([[-50,12.65],[-40,12.5],[-32,12.2],[-24,11.9],[-19,11.6],[-13,11.2],[0,11.1]],own(x,z)[0])
const E0=[36.9,-1.2],N0=[27.1,-9.3],BASTION=[E0,[38.8,-4.2],[40.1,-7],[40.3,-10],[38.8,-12.8],[35.6,-14.6],[32.2,-14.4]],POND=[[28.4,-16.9],[24.8,-17.1],[21,-19.1],[18.8,-20.7],[16.4,-22.7],[13.4,-25.2]]
const LOW=[[13,-28],[10.8,-24.6],[15.2,-19.9],[20,-16.5],[24.6,-13.8],[28.6,-12.3],[28.9,-8.2],[37.2,-1],[43,-1],[45,-12],[45,-23],[38,-30],[20,-30]]
/** The yard from u to u: gravel up to the wall over the pond and the way out to the park. */
const EDGE=[[-50.6,-37],[-46,-41],[-40,-44],[-36,-43],[-31.2,-40.7],[-27.4,-39.7],[-24.4,-38.8],[-21.7,-38.3],[-17.5,-38],[-12,-38]]
const MOAT=[[48.9,-20.8],[49.8,-15],[48.6,-10],[46.4,-4.5],[44.3,0],[41.8,5],[39,10.6],[36.6,15.6],[33.6,21],[30.6,26.6],[27.2,33],[24.4,37.6],[19.5,36],[20,33.5],[24.5,28],[24.5,24],[35.5,0],[36,-10],[37,-12],[44,-20]]
const TERRACE=[L(0,0),L(1.5,4.8),[21,35],[13,31.6],[7,28.2],L(-15.2,8.2),L(-15.2,0)]

function more(k,ground,p,data){
  const m=carpenter(k,{stone:'#c9b895',trim:TRIM,roof:SLATES}),{loose,block,arch,cupola,figure}=m,{u,item,roof,ball}=scrollwork(k,m,ground,{wall:SAND,trim:TRIM,slate:SLATES,tile:'#8d6f5f'})
  const cone=(q,r0,r1,y0,y1,n=8)=>k.cone(...q,r0,r1,y0,y1,n),wall=(f,y0,y1,ops=[],ink=ROUGH,kind=RUBBLE)=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops))
  const solid=(ink,kind,ring,y0,y1,o)=>u({ink,kind},()=>k.solid(ring,y0,y1,o))

  /** Windows side by side in a stone frame, each with a white wooden one. cross: how high its rail lies. */
  const win=(f,c,y,h,{n=2,w=.76,gap=.3,cross=.62,frame=true,panes=[2,2],pointed}={})=>{
    const all=n*w+(n-1)*gap,open=[]
    if(frame)loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(all/2+.1)-.12,c+s*(all/2+.1)+.12,y,y+h,.06);block(f,c-all/2-.26,c+all/2+.26,y+h,y+h+.24,.08);block(f,c-all/2-.26,c+all/2+.26,y-.18,y,.13)})
    for(let i=0;i<n;i++){const a=c-all/2+i*(w+gap),b=a+w;open.push([f.at((a+b)/2),y,'rect',w,h,.3,'pane'])
      loose(WHITE,PLAIN,()=>{for(const [q,s] of [[a,a+.08],[b-.08,b]])block(f,q,s,y,y+h,-.13,-.3);for(const [q,s] of [[y,y+.09],[y+h-.09,y+h],...cross?[[y+h*cross-.05,y+h*cross+.05]]:[]])block(f,a,b,q,s,-.12,-.3)
        const bar=(a,b,y0,y1)=>k.quad(spot(f,a,-.2,y0),spot(f,b,-.2,y0),spot(f,b,-.2,y1),spot(f,a,-.2,y1));for(let j=1;j<panes[0];j++)bar(a+w*j/panes[0]-.02,a+w*j/panes[0]+.02,y,y+h);const t=cross?h*cross:h;for(let j=1;j<panes[1];j++)bar(a,b,y+t*j/panes[1]-.02,y+t*j/panes[1]+.02)
        if(pointed)for(const s of [-1,1])for(let j=0;j<5;j++){const q=t=>[(a+b)/2+s*w/2*(1-t*t),y+h*.6+h*.36*Math.sin(t*1.57)],[g,e]=[q(j/5),q((j+1)/5)];k.beam(spot(f,g[0],-.17,g[1]),spot(f,e[0],-.17,e[1]),.05,.05)}})}
    return open}
  /** A course of blocks with small pyramids cut into them. */
  const carve=(f,a,b,y,h=.34)=>{if(b-a<.25)return;loose(CARVED,PLAIN,()=>{block(f,a,b,y,y+h,.05);const n=Math.max(1,Math.round((b-a)/(h*.8))),e=(b-a)/n;for(let i=0;i<n;i++){const q=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>spot(f,a+(i+.06+s*.88)*e,.055,y+h*(.06+t*.88))),t=spot(f,a+(i+.5)*e,.115,y+h/2);q.forEach((c,j)=>k.tri(c,q[(j+1)%4],t,[[0,0],[.3,0],[.15,.2]]))}})}
  /** Carved and plain courses by turns beside the windows; free: [[middle, half width]]. */
  const courses=(f,y0,y1,free,{a=0,b=f.long,step=.42}={})=>{const cuts=[...free].sort((q,r)=>q[0]-r[0]);for(let y=y0,i=0;y+.3<y1;y+=step,i++){let from=a;for(const [c,h] of [...cuts,[b+9,9]]){const to=Math.min(b,c-h);if(to-from>.2)i%2?loose('#b7a280',PLAIN,()=>block(f,from,to,y+.04,y+step-.06,.035)):carve(f,from,to,y);from=Math.max(from,c+h)}}}
  /** A cornice in two steps, on small brackets if wanted. */
  const cornice=(f,y,{a=0,b=f.long,o=.2,h=.3,every=0,ink=TRIM}={})=>loose(ink,PLAIN,()=>{block(f,a-o*.4,b+o*.4,y,y+h*.5,o*.55);block(f,a-o*.8,b+o*.8,y+h*.5,y+h,o);if(every)for(let q=a+every/2;q<b;q+=every)block(f,q-.1,q+.1,y-.34,y,o*.75,-.05,.06)})
  /** The rolled end of a scroll, a round stone on the wall. */
  const curl=(f,c,y,r=.3,o=.16)=>loose(CARVED,PLAIN,()=>{const n=10,q=(i,s,d)=>spot(f,c+Math.cos(i/n*6.2832)*r*s,d,y+Math.sin(i/n*6.2832)*r*s);for(let i=0;i<n;i++){k.quad(q(i,1,-.3),q(i+1,1,-.3),q(i+1,1,o),q(i,1,o));k.quad(q(i,1,o),q(i+1,1,o),q(i+1,.55,o),q(i,.55,o));k.tri(q(i,.55,o),q(i+1,.55,o),spot(f,c,o+.1,y),[[0,0],[.1,0],[.05,.1]])}})
  /** What crowns a gable: a small arch between posts with a ball. */
  const crown=(f,c,y,s=1,o=-.22)=>{loose(CARVED,PLAIN,()=>{const g=f.part(0,f.long,o+.2);block(g,c-.42*s,c+.42*s,y,y+.2*s,.05,-.45);for(const e of [-1,1])block(g,c+e*.27*s-.09*s,c+e*.27*s+.09*s,y+.2*s,y+.62*s,0,-.36);arch(g,c,y+.6*s,y+.6*s,.18*s,.2*s,0,6);arch(g,c,y+.6*s,y+.6*s,.18*s,.2*s,-.3,6);block(g,c-.36*s,c+.36*s,y+.98*s,y+1.06*s,.02,-.38);const q=f.at(c,o);cone(q,.05*s,.17*s,y+1.06*s,y+1.2*s,7);cone(q,.17*s,.12*s,y+1.2*s,y+1.38*s,7);cone(q,.1*s,.02,y+1.38*s,y+1.62*s,6)})}
  /** A gable wall with a curved outline. side: [[half its width, height]...] from the foot up; marks: heights of its cornices; curls: [[half, height, radius]]. */
  const gable=(f,c,side,{ops=[],marks=[],curls=[],top=1,ink=SAND,kind=ASHLAR,thick=.5}={})=>{
    const ring=[...side.map(([w,y])=>[c+w,y]),...[...side].reverse().map(([w,y])=>[c-w,y])],b=F(f.at(f.long,-thick),f.at(0,-thick)),half=y=>{for(let i=side.length-1;i>0;i--){const [p,q]=[side[i-1],side[i]];if(y>=p[1]-.001&&y<=q[1]+.001)return q[1]-p[1]<.01?Math.max(p[0],q[0]):p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}return side.at(-1)[0]}
    u({ink,kind},()=>{front(k,f,ring,ops);front(k,b,ring.map(([q,y])=>[f.long-q,y]).reverse(),[])})
    loose(CARVED,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<side.length;i++){const [p,q]=[side[i-1],side[i]];if(Math.hypot(q[0]-p[0],q[1]-p[1])>.05)k.beam(spot(f,c+s*p[0],-thick/2,p[1]),spot(f,c+s*q[0],-thick/2,q[1]),thick+.16,.16)}
      for(const y of marks){const w=half(y);block(f,c-w-.1,c+w+.1,y,y+.13,.12,-thick-.12);block(f,c-w-.2,c+w+.2,y+.13,y+.28,.24,-thick-.24)}})
    for(const [w,y,r] of curls)for(const s of [-1,1])curl(f,c+s*w,y,r)
    crown(f,c,side.at(-1)[1],top,-thick/2);return half}

  /** The outline of the small gables above the eaves, and of the large ones at the ends of the wings. */
  const SMALL=[[2.7,EAVE],[2.7,26.1],[2.7,26.4],[2.5,26.75],[2.52,27.1],[2.15,27.12],[1.82,27.45],[1.66,27.95],[1.62,28.5],[1.45,28.72],[1.42,29.05],[1.08,29.12],[.82,29.5],[.72,30.15],[.62,30.4],[.55,30.8],[.42,31]]
  const LARGE=[[1,EAVE],[1,23.3],[.965,24],[.96,24.7],[.89,25],[.8,25.35],[.73,25.95],[.705,26.8],[.66,27.1],[.645,27.75],[.56,27.9],[.485,28.45],[.44,29.35],[.41,29.65],[.385,30.15],[.3,30.35],[.21,31],[.165,31.9],[.13,32.2],[.12,32.9]]
  /** A small gable with its roof. run, ridge: half the depth of the wing and the height of its ridge. */
  const bay=(f,c,{run=6,ridge=30.3,ops=true,fine=false,n=2,w=2.7}={})=>{
    const s=(ridge-EAVE)/run,back=y=>-(y-EAVE)/s,e=26,t=29.9,k0=w/2.7,ring=[f.at(c-w+.05,-.5),f.at(c+w-.05,-.5),f.at(c+w-.05,back(e)-.3),f.at(c-w+.05,back(e)-.3)]
    solid(ROUGH,RUBBLE,ring,EAVE-.4,e);const q=(d,o,y)=>spot(f,c+d,o,y);roof([[q(-w-.1,-.3,e-.1),q(-w-.1,back(e),e-.1),q(0,back(t)+.1,t),q(0,-.3,t)],[q(w+.1,-.3,e-.1),q(0,-.3,t),q(0,back(t)+.1,t),q(w+.1,back(e),e-.1)]],SLATES)
    const half=n*.7+(n-1)*.26
    gable(f,c,SMALL.map(([a,y])=>[a*k0,y]),{ops:ops?win(f,c,24.25,1.35,{n,w:.7,gap:.26,cross:.55}):[],marks:[23.72,26.05,28.45,30.12],curls:[[2.3*k0,26.75,.3],[1.32*k0,28.95,.22]],top:.95,ink:fine?SAND:'#b0a08a'})
    if(fine){courses(f,24.25,25.7,[[c,half/2+.3]],{a:c-w,b:c+w});courses(f,26.45,28.1,[],{a:c-1.75*k0,b:c+1.75*k0,step:.5});carve(f,c-1.2*k0,c+1.2*k0,28.78,.3)}else for(const [a,y] of [[2.6,22.9],[2.6,24.4],[2.6,25.3],[1.6,26.7],[1.55,27.5]])for(const d of [-1,1])carve(f,...(d>0?[c+(a-.75)*k0,c+a*k0]:[c-a*k0,c-(a-.75)*k0]),y,.36)}
  /** A narrow dormer under a pointed lead cap. */
  const spike=(f,c,{run,ridge},y=24.1)=>{const s=(ridge-EAVE)/run,o=-(y-EAVE)/s+.15,g=f.part(0,f.long,o),n=6,mid=f.at(c,o-.28);loose('#a8adb0',PLAIN,()=>{block(g,c-.42,c+.42,y-.1,y+1.15,.05,-1)});loose(WHITE,PLAIN,()=>block(g,c-.32,c+.32,y+.1,y+1,.08,0));loose('#3b434a',GLASS,()=>{for(const d of [-.15,.15])block(g,c+d-.11,c+d+.11,y+.18,y+.92,.1,0)});loose('#7d8790',PLAIN,()=>{cone(mid,.72,.5,y+1.1,y+1.4,n);cone(mid,.5,.12,y+1.4,y+2.2,n);cone(mid,.12,.02,y+2.2,y+3,5);ball(f,c,y+2.15,o-.28)})}
  /** A chimney with an arched stone cap on the ridge. */
  const stack=(f,c,y)=>{const o=-.3;u({ink:'#b5a48c',kind:ASHLAR,loose:'roof'},()=>k.solid([f.at(c-.5,o+.4),f.at(c+.5,o+.4),f.at(c+.5,o-.4),f.at(c-.5,o-.4)],y-1.3,y+.75));loose(CARVED,PLAIN,()=>block(f,c-.62,c+.62,y+.75,y+.92,o+.52,o-.52));crown(f,c,y+.92,1.05,o)}
  /** Roof over a wing: planes through given places [u, v, y]. */
  const planes=list=>roof(list.map(q=>q.map(([a,b,y])=>{const [x,z]=L(a,b);return [x,y,z]})),SLATES)
  const ridge=(a,b,y)=>loose('#5d646c',PLAIN,()=>k.beam([...L(...a)].toSpliced(1,0,y),[...L(...b)].toSpliced(1,0,y),.34,.2))
  const pair=(f,list,y,h,o)=>list.flatMap(c=>win(f,c,y,h,o)),free=(list,h=1.16)=>list.map(c=>[c,h])

  /** A shield between leaves. */
  const arms=(f,c,y,r,o=0)=>loose(CARVED,PLAIN,()=>{const q=[[0,-1],[.62,-.5],[.7,.55],[0,.75],[-.7,.55],[-.62,-.5]].map(([a,b])=>[c+a*r,y+b*r]);k.polygon(q.map(([a,b])=>spot(f,a,.13+o,b)));q.forEach((a,i)=>{const b=q[(i+1)%6];k.quad(spot(f,a[0],o,a[1]),spot(f,b[0],o,b[1]),spot(f,b[0],.13+o,b[1]),spot(f,a[0],.13+o,a[1]))});for(let i=0;i<8;i++){const t=i*.785+.4;k.beam(spot(f,c+Math.cos(t)*r*.75,.05+o,y+Math.sin(t)*r*.8),spot(f,c+Math.cos(t+.5)*r*1.08,.08+o,y+Math.sin(t+.5)*r*1.05),.09,.1)}})
  item(['North wing','Nordflügel'],['The oldest wing, begun in 1588. A fireplace inside bears the date 1593. The great hall took up its whole upper floor, below it the lord of the manor held court.','Der älteste Flügel, 1588 begonnen. Ein Kamin im Inneren trägt die Jahreszahl 1593. Der Rittersaal nahm das ganze Obergeschoss ein, darunter hielt der Gutsherr Gericht.'],()=>u({span:[1588,9999]},north))
  item(['Middle wing','Mittelflügel'],['Built between 1592 and 1599 with stables, kitchen and stores. Its rubble walls once carried painted plaster, which was removed in the 19th and 20th centuries.','Zwischen 1592 und 1599 mit Ställen, Küche und Vorräten gebaut. Die Bruchsteinmauern trugen einst bemalten Putz, der im 19. und 20. Jahrhundert abgenommen wurde.'],()=>u({span:[1599,9999]},middle))
  item(['South wing','Südflügel'],['The family lived here. The front to the old trade road is the finest of the castle: bands of carved stone, an oriel, four gables and spouts shaped like dragons.','Hier wohnte die Familie. Die Seite zur alten Handelsstraße ist die prächtigste des Schlosses: Bänder aus Schmuckquadern, ein Erker, vier Zwerchhäuser und Wasserspeier wie Drachen.'],()=>u({span:[1610,9999]},south))
  item(['Stair tower','Treppenturm'],['One of two eight-sided stair towers under curved copper roofs. The slanting windows follow the stairs inside. The arms above the door are those of the builders.','Einer der beiden achteckigen Treppentürme unter geschweiften Kupferhauben. Die schrägen Fenster folgen der Treppe im Inneren. Über der Tür stehen die Wappen der Bauherren.'],()=>{u({span:[1599,9999]},()=>tower(-49.5,-10.7,45,0));u({span:[1610,9999]},()=>tower(-14.1,-12.4,0,.4))})
  item(['Bridge and gate','Brücke und Brückentor'],['The gate of 1613 finished the castle. The archangel Michael stands on it. The bridge leads over the moat, which joins the large pond here.','Das Tor von 1613 schloss den Bau des Schlosses ab. Auf ihm steht der Erzengel Michael. Die Brücke führt über den Graben, der hier in den großen Teich übergeht.'],()=>u({loose:true},()=>{u({span:[1610,9999]},gate);bridge()}))
  item(['Walls and moat','Mauern und Graben'],['Water still stands in the moat along the street. On the hill side it is dry, on the park side it was filled in between 1845 and 1850, when the ramparts were removed.','Entlang der Straße steht noch Wasser im Graben. Zum Hang hin ist er trocken, zum Park hin wurde er zwischen 1845 und 1850 zugeschüttet, als man die Wälle abtrug.'],()=>u({loose:true},walls))

  function south(){
    const f=W('e',-28.6,0,0),low=[2.5,6.4,10.2,18.2,23.1,26],mid=[2.4,6.2,10.1,14,18,23,26],high=[2.4,6.2,10.1,14,18,23,26]
    // The street front, floor by floor.
    wall(f,4.6,12.1,[[8,10.2],[12,10.2],[17,10.3],[23.4,10.3],[24.6,10.3]].flatMap(([c,y])=>win(f,c,y,.95,{n:1,w:.5,cross:0,panes:[3,4]})),BASE)
    wall(f,12.1,EAVE,[...pair(f,low.slice(0,4),13.3,2.1,{cross:.66}),...pair(f,low.slice(4),13.3,2.1,{cross:.58,pointed:true}),...pair(f,mid,17.3,1.6),...pair(f,high,20.75,1.35,{cross:.5}),...win(f,20.4,17.75,.6,{n:1,w:.5,cross:0}),...win(f,20.8,21.1,.6,{n:1,w:.6,cross:0})],SAND,ASHLAR)
    courses(f,13.3,15.4,[...free(low),[14,1.95]]);courses(f,17.3,18.9,[...free(mid),[20.4,.5]]);courses(f,20.75,22.1,[...free(high),[20.8,.55]])
    cornice(f,12.1,{o:.16});cornice(f,12.85,{o:.24});cornice(f,15.75,{o:.12,h:.2});cornice(f,16.55,{o:.28,every:1.95});cornice(f,19.2,{o:.12,h:.2});cornice(f,19.95,{o:.28,every:1.95});cornice(f,EAVE-.28,{o:.32,h:.34,every:.98})
    for(const [y0,y1] of [[12.4,12.85],[16.05,16.5],[19.45,19.9]])for(const c of [.4,4.45,8.3,12.1,16.1,20.3,24.5,28.2])loose('#b7a280',PLAIN,()=>block(f,c-.24,c+.24,y0,y1,.1))
    for(const v of [-4.6,-11.1,-17.9,-24.5])bay(f,f.of(v),{fine:true})
    // Spouts of dark metal, each on a rod.
    for(const v of [-1.5,-7.9,-14.4,-21.4,-27.6]){const c=f.of(v);loose('#57605a',IRON,()=>{k.beam(spot(f,c,0,22.2),spot(f,c,2.6,21.75),.2,.2);k.beam(spot(f,c,2.6,21.82),spot(f,c,3,21.75),.34,.3);k.beam(spot(f,c,3,21.9),spot(f,c,3.25,22),.12,.1);k.beam(spot(f,c,3,21.68),spot(f,c,3.22,21.6),.12,.08);k.beam(spot(f,c,.1,20.6),spot(f,c,1.7,21.8),.05,.05);for(const s of [-1,1])k.beam(spot(f,c,2,21.95),spot(f,c+s*.4,1.7,22.25),.16,.04)})}
    oriel(f,14)
    // The end towards the hill.
    const g=W('s',-12,0,0),gw=[3.2,8.8];wall(g,4.6,12.1,[],BASE);wall(g,12.1,EAVE,[...pair(g,gw,13.3,2.1,{cross:.66}),...pair(g,gw,17.3,1.6),...pair(g,gw,20.75,1.35,{cross:.5})],SAND,ASHLAR)
    for(const [y0,y1] of [[13.3,15.4],[17.3,18.9],[20.75,22.1]])courses(g,y0,y1,free(gw));for(const [y,o,e] of [[12.1,.16],[12.85,.24],[15.75,.12],[16.55,.28,2],[19.2,.12],[19.95,.28,2],[EAVE-.28,.32,1]])cornice(g,y,{o,every:e||0})
    end(g,6,6,true)
    // The slanting end towards the bridge.
    const n=F(E0,N0),c=n.long/2;wall(n,4.6,EAVE,[...pair(n,[2.95,9.3],20.8,1.4,{cross:.5}),...door(n)],ROUGH)
    loose(TRIM,PLAIN,()=>{for(const [y0,y1] of [[17.9,22.4]])for(let y=y0,i=0;y<y1;y+=.42,i++){const w=i%2?1.7:1.1;block(n,-.03,w,y,y+.38,.045);block(n,n.long-w,n.long+.03,y,y+.38,.045)}})
    cornice(n,17.55,{o:.14});cornice(n,EAVE-.28,{o:.28});end(n,c,c,false);portal(n,9.6,11.1,1.25,2.5,{plain:true})
    for(let i=0,s=7;i<900;i++){s=(s*73+41)%1009;const a=s/1009*4.6;s=(s*73+41)%1009;const y=11.2+s/1009*(5.9-a*.5);loose(['#5f8040','#6d8f49','#527238'][i%7%3],PLAIN,()=>k.polygon(Array.from({length:6},(_,j)=>{const t=j*1.0472+i,r=.24+((i*3+j*5)%7)*.035;return spot(n,a+.1+Math.cos(t)*r,.06+(i%7)*.045,y+Math.sin(t)*r)})))}
    for(const [a,h] of [[3.9,7.5],[4.9,6.5],[11.6,5.5]]){const [x,z]=n.at(a,1.3);p.tree(x,z,{kind:'cypress',h,ink:'#4f7a3a'})}
    // Towards the court.
    const w=W('w',-32,-9.8,-12),cs=[2.4,6.6,10.6,13.8];wall(w,9.6,EAVE,[...pair(w,cs,20.4,1.55),...pair(w,cs,16.9,1.7),...pair(w,cs.slice(1),13,1.9)]);cornice(w,EAVE-.28,{o:.26});cornice(w,19.4,{o:.12});loose(TRIM,PLAIN,()=>{for(let y=11.4,i=0;y<22.2;y+=.42,i++)block(w,-.03,i%2?1.1:.6,y,y+.38,.045)})
    for(const v of [-25.3,-18.6])bay(w,w.of(v))
    planes([[[.35,0,EAVE],[.35,-28.7,EAVE],[-6,-30.35,30.3],[-6,0,30.3]],[[-12.35,-32.2,EAVE],[-12.35,0,EAVE],[-6,0,30.3],[-6,-30.35,30.3]],[[-12,.5,EAVE],[-6.2,-4.75,30.3],[-12,-4.75,30.75]],[[-12,-10,EAVE],[-12,-4.75,30.75],[-6.2,-4.75,30.3]]]);ridge([-6,-.4],[-6,-30],30.32);ridge([-12,-4.75],[-6,-4.75],30.6)
    stack(W('e',-28.6,0,-6),17.3,30.6)
  }
  /** The door in the end wall that opens on the balcony, with a red frame. */
  function door(n){
    const c=5.45,y=16;loose('#a5463c',PLAIN,()=>{for(const s of [-1,1])block(n,c+s*.72-.14,c+s*.72+.14,y,y+2.1,.1);arch(n,c,y+2.1,y+2.1,.6,.26,.1,8)});loose(TRIM,PLAIN,()=>{block(n,c-1.35,c+1.35,y+3,y+3.18,.35);for(const s of [-1,1]){block(n,c+s*1.2-.13,c+s*1.2+.13,y+1.9,y+3,.16)}for(let i=0;i<4;i++)block(n,c-1.35+i*.33,c+1.35-i*.33,y+3.18+i*.09,y+3.27+i*.09,.35)})
    loose(WHITE,PLAIN,()=>{block(n,c-.04,c+.04,y,y+2.6,-.1,-.3);for(const s of [-1,1])block(n,c+s*.5-.06,c+s*.5+.06,y,y+2.2,-.1,-.3);for(const t of [0,.75,1.5,2.1])block(n,c-.55,c+.55,y+t,y+t+.09,-.1,-.3)})
    loose('#6b6256',PLAIN,()=>block(n,c-1.7,c+1.7,y-.18,y,1.35));loose('#2f3133',IRON,()=>{const g=n.part(c-1.7,c+1.7,1.3);k.beam(spot(g,0,0,y+.95),spot(g,3.4,0,y+.95),.05);for(let i=0;i<=22;i++)k.beam(spot(g,i*3.4/22,0,y),spot(g,i*3.4/22,0,y+.95),.03);for(const s of [0,3.4]){k.beam(spot(g,s,0,y+.95),spot(g,s,-1.3,y+.95),.05);for(let i=1;i<8;i++)k.beam(spot(g,s,-i*.16,y),spot(g,s,-i*.16,y+.95),.03);k.beam(spot(g,s,-.1,y-.15),spot(g,s,-1.3,y-1.3),.07)}})
    return [[n.at(c),y,'round',1.2,2.7,.3,'pane']]}
  /** The large gable at the end of a wing: c its middle, r half its width. */
  function end(f,c,r,fine){
    const s=LARGE.map(([a,y])=>[a*r,y]);gable(f,c,s,{ink:fine?SAND:'#afa089',ops:[...win(f,c-2.55*r/6,24.5,1.35,{w:.7,cross:.5}),...win(f,c+2.55*r/6,24.5,1.35,{w:.7,cross:.5}),...win(f,c-1.4*r/6,27.25,1.15,{n:1,w:.72,cross:.5}),...win(f,c+1.4*r/6,27.25,1.15,{n:1,w:.72,cross:.5})],marks:[23.7,26.75,29.4,31.95],curls:[[.9*r,24.65,.42],[.6*r,27.45,.32],[.35*r,29.95,.26]],top:1.3})
    const w=[[c-2.55*r/6,1.15],[c+2.55*r/6,1.15]],g=[[c-1.4*r/6,.62],[c+1.4*r/6,.62]]
    if(fine){courses(f,24.4,26.3,w,{a:c-.78*r,b:c+.78*r});courses(f,27.2,28.4,g,{a:c-.52*r,b:c+.52*r});courses(f,29.8,31,[],{a:c-.22*r,b:c+.22*r})}else for(const d of [-1,1])for(const [a,y] of [[.94,23.1],[.84,24.6],[.72,25.5],[.6,27.3],[.4,28.8],[.3,29.8]])carve(f,...(d>0?[c+(a-.14)*r,c+a*r]:[c-a*r,c-(a-.14)*r]),y,.38)}

  /** The oriel over the street on four brackets, with carved panels. */
  function oriel(f,c){
    const w=1.78,o=.78,y0=12.05,top=17.05,g=f.part(c-w,c+w,o),e=[F(f.at(c-w,0),f.at(c-w,o)),F(f.at(c+w,o),f.at(c+w,0))],ops=win(g,w,13.75,2.65,{n:3,w:.8,gap:.26,cross:.68,frame:false,panes:[3,5]})
    for(const s of e)wall(s,y0,top,win(s,s.long/2,13.75,2.65,{n:1,w:.42,cross:.68,frame:false,panes:[2,5]}),SAND,ASHLAR);wall(g,y0,top,ops,SAND,ASHLAR)
    loose('#d8c49d',PLAIN,()=>{k.polygon([f.at(c-w),f.at(c+w),f.at(c+w,o),f.at(c-w,o)].map(([x,z])=>[x,y0,z]).reverse());k.solid([f.at(c-w-.12),f.at(c+w+.12),f.at(c+w+.12,o+.14),f.at(c-w-.12,o+.14)],top,top+.22);k.solid([f.at(c-w-.25),f.at(c+w+.25),f.at(c+w+.25,o+.3),f.at(c-w-.25,o+.3)],top+.22,top+.4)
      for(const q of [0,1.18,2.36,3.44]){const a=c-w+.02+q*.985;for(let i=0;i<4;i++)block(f,a-.16,a+.24,11.1+i*.24,11.34+i*.24,.18+i*.2)}
      for(const t of [[y0,y0+.14],[13.42,13.6],[16.55,16.7]])block(g,-.08,w*2+.08,...t,.13,-.05);for(let q=0;q<=3;q++){const [x,z]=g.at(.13+q*1.1,.08);k.cone(x,z,.09,.075,13.6,16.45,8);block(g,.13+q*1.1-.13,.13+q*1.1+.13,12.2,13.42,.08);block(g,.13+q*1.1-.13,.13+q*1.1+.13,16.4,16.58,.18)}})
    for(let i=0;i<3;i++)arms(g,.68+i*1.1,12.78,.42)}
  /** A door between half columns, with arms and a pediment. */
  function portal(f,c,y,w,h,{plain=false}={}){
    loose('#25282b',WOOD,()=>{block(f,c-w/2,c+w/2,y,y+h,.03);for(const s of [-1,1])for(const [a,b] of [[.12,.9],[1,1.7]])block(f,c+s*w*.24-w*.17,c+s*w*.24+w*.17,y+a,y+Math.min(b,h-.2),.07)})
    loose(CARVED,PLAIN,()=>{const e=w/2+.12,t=y+h;for(const s of [-1,1]){block(f,c+s*(e+.02)-.14,c+s*(e+.02)+.14,y,t,.12);const [x,z]=f.at(c+s*(e+.42),.2);k.solid(arc(x,z,.3,f.turn+45,f.turn+405,4).reverse(),y,y+.7);k.cone(x,z,.15,.12,y+.7,t-.1,10);k.cone(x,z,.13,.24,t-.1,t+.12,8)}
      block(f,c-e-.7,c+e+.7,t+.1,t+.3,.32);const b=t+(plain?.3:1.15);if(!plain){block(f,c-e-.55,c+e+.55,t+.3,b,.14);block(f,c-e-.75,c+e+.75,b,b+.2,.36);for(const s of [-1,0,1])block(f,c+s*(e+.4)-.12,c+s*(e+.4)+.12,t+.3,b,.24)}
      const g=b+(plain?0:.2),r=e+.6,H=plain?.85:1.05;k.polygon([spot(f,c-r,.12,g),spot(f,c+r,.12,g),spot(f,c,.12,g+H)]);for(const s of [-1,1])k.beam(spot(f,c+s*(r+.1),.16,g+.05),spot(f,c,.16,g+H+.08),.4,.16);ball(f,c,g+H+.1,.1,CARVED)})
    if(!plain)for(const s of [-1,1])arms(f,c+s*.52,y+h+.72,.36,.14);loose('#c2b08e',PLAIN,()=>block(f,c-w/2-.7,c+w/2+.7,y-.5,y+.06,.75))}

  function tower(cu,cv,way,dy){
    const R=3,T=(a,r)=>L(cu+Math.sin(a*Math.PI/180)*r,cv-Math.cos(a*Math.PI/180)*r),ring=r=>Array.from({length:8},(_,i)=>T(22.5-i*45,r)),y1=32.3+dy,foot=court(...T(way,4)),sides=Array.from({length:8},(_,i)=>[i*45,F(T(i*45+22.5,R),T(i*45-22.5,R))])
    const strings=[17.15,19,20.75,22.6,24.6,26.3,28.1,29.8].map(y=>y+dy*.5)
    for(const [a,f] of sides){
      const d=Math.abs(((a-way)%360+540)%360-180),out=d<100,c=f.long/2,ops=[]
      if(out){for(const q of [-.36,.36])ops.push([f.at(c+q),30.35+dy,'round',.44,1.05,.3,'pane']);if(d<10)for(const y of [19.3,23.05,26.65])ops.push([f.at(c),y+dy*.5,'rect',.85,.95,.3,'pane']);if(d>10&&d<50)for(const y of [21.2,24.95])ops.push([f.at(c),y+dy*.5,'rect',.7,.85,.3,'pane'])}
      wall(f,foot-2.5,y1,ops,d<10?'#b7a48d':ROUGH);if(!out)continue
      loose(TRIM,PLAIN,()=>{for(const [,y,kind,w,h] of ops)if(kind==='rect'){block(f,c-w/2-.2,c+w/2+.2,y+h,y+h+.2,.07);block(f,c-w/2-.2,c+w/2+.2,y-.18,y,.09);for(const s of [-1,1])block(f,c+s*(w/2+.1)-.1,c+s*(w/2+.1)+.1,y,y+h,.06);k.beam(spot(f,c-w/2,-.12,y+.06),spot(f,c+w/2,-.12,y+.26),.08,.2)}})
      loose(WHITE,PLAIN,()=>{for(const q of [-.36,.36]){block(f,c+q-.02,c+q+.02,30.35+dy,31.3+dy,-.18,-.28);block(f,c+q-.2,c+q+.2,30.85+dy,30.9+dy,-.18,-.28)}})
      for(let y=foot+.2,i=0;y<y1-.8;y+=.62,i++)for(const e of [0,1]){const w=i%2?.52:.34;i%2?loose('#cdb893',PLAIN,()=>block(f,e?f.long-w:-.02,e?f.long+.02:w,y,y+.56,.05)):carve(f,e?f.long-w:0,e?f.long:w,y,.5)}}
    loose(TRIM,PLAIN,()=>{for(const y of strings){k.solid(ring(R+.16),y,y+.12);k.solid(ring(R+.3),y+.12,y+.27)}k.solid(ring(R+.2),y1-.3,y1-.12);k.solid(ring(R+.36),y1-.12,y1+.05)})
    const [,f]=sides.find(q=>q[0]===way),[x,z]=L(cu,cv);portal(f,f.long/2,foot+.05,1.15,2.75)
    const [ax,az]=T(0,1),turn=Math.atan2(ax-x,z-az)*57.2958+22.5
    cupola(x,z,[[3.6,32.3],[3.2,32.65],[2.96,33.2],[2.9,34.4],[2.74,35.4],[2.36,36.3],[1.75,37.1],[1.05,37.7],[.55,38.15],[.3,38.6],[.16,39.2]].map(([r,y])=>[r,y+dy]),{turn,ink:COPPER,kind:PLAIN,ribs:'#75a393'})
    loose('#75a393',PLAIN,()=>k.solid(ring(3.55),y1+.02,y1+.1))
    for(let i=0;i<8;i+=2){const a=i*45+45,g=F(T(a+12,2.98),T(a-12,2.98)),c=g.long/2;loose(COPPER,PLAIN,()=>{block(g,c-.5,c+.5,34.1+dy,35.35+dy,.12,-.6);k.beam(spot(g,c-.6,.05,35.35+dy),spot(g,c,.05,35.85+dy),.5,.1);k.beam(spot(g,c+.6,.05,35.35+dy),spot(g,c,.05,35.85+dy),.5,.1)});loose('#2d3331',DARK,()=>block(g,c-.33,c+.33,34.25+dy,35.2+dy,.15,0))}
    loose('#6d9c8c',IRON,()=>{k.cone(x,z,.12,.09,39.1+dy,40+dy,7);k.cone(x,z,.09,.26,40+dy,40.2+dy,9);k.cone(x,z,.26,.07,40.2+dy,40.45+dy,9);k.cone(x,z,.06,.02,40.45+dy,42.3+dy,6);k.beam([x-.05,41.6+dy,z],[x+.7,41.6+dy,z+.2],.3,.03)})}

  function middle(){
    const f=W('n',-50.6,-12,-9.8),q=v=>f.of(v),o={run:5.1,ridge:30.75}
    const big=[-23.9,-28.3,-36.1].map(q);wall(f,9.8,EAVE,[...pair(f,[-18.6,-23.9,-28.3,-36].map(q),19.5,1.75),...win(f,q(-43.9),19.5,1.75,{n:2,w:.95}),...win(f,q(-33.5),19.3,1.5,{n:1,w:.6,cross:0,panes:[2,4]}),...win(f,q(-18.7),14.2,1.7,{n:3,w:.6,gap:.24}),...pair(f,big,13.3,3,{w:.82,gap:.3,cross:.6}),...win(f,q(-44.2),13.5,2.3,{n:1,w:.75}),...win(f,q(-45.8),13.5,2.3,{n:1,w:.7})])
    loose(TRIM,PLAIN,()=>{for(const c of big)for(const e of [-.9,.9])for(const y of [13.3,14.3,15.3])block(f,c+Math.sign(e)*1.26-.18,c+Math.sign(e)*1.26+.18,y,y+.4,.05)})
    cornice(f,EAVE-.22,{o:.22,h:.26});portal(f,q(-32.2),court(...f.at(q(-32.2),1)),1.35,2.5,{plain:true});arbour(f,q(-40.2))
    for(const c of [-23.3,-33.4,-43.6])bay(f,q(c),{...o,n:c===-33.4?1:2});for(const c of [-18.4,-28.4,-38.4])spike(f,q(c),o)
    loose('#4a4743',IRON,()=>{for(const c of [-20.9,-30.9,-38])cone(f.at(q(c),.13),.07,.07,12,22.4,6);for(const [c,y] of [[-22,17.6],[-26.4,17.6],[-31.3,18],[-35,17.6],[-41.5,18]]){block(f,q(c)-.03,q(c)+.03,y-.5,y+.5,.05);block(f,q(c)-.2,q(c)+.2,y+.1,y+.16,.05)}})
    // Towards the hill, seen in no photograph.
    const s=F(L(-50.6,.6),L(-12,.2)),r=v=>v+50.6,row=[-47.5,-43.8,-38.6,-33.4,-28.2,-23,-17.6].map(r);wall(s,8,EAVE,[...pair(s,row,19.5,1.6),...row.slice(1,-1).flatMap(c=>win(s,c,17,1.2,{n:1,w:.7}))]);cornice(s,EAVE-.22,{o:.22,h:.26});for(const c of [-43.8,-33.4,-23])bay(s,r(c),o)
    planes([[[-50.6,.95,EAVE],[-12,.55,EAVE],[-12,-4.75,30.75],[-56,-4.75,30.75]],[[-12,-10.15,EAVE],[-50.6,-10.15,EAVE],[-56,-4.75,30.75],[-12,-4.75,30.75]]]);ridge([-55.5,-4.75],[-12,-4.75],30.77)
    const g=W('n',-50.6,-12,-4.75);for(const c of [-45.7,-35,-21.5,-14])stack(g,q(c),30.95)
    u({span:[1599,1609]},()=>{const e=W('e',-9.8,.2,-12);u({ink:ROUGH,kind:RUBBLE},()=>front(k,e,[[0,8],[10,8],[10,EAVE],[4.95,30.7],[0,EAVE]],[]))})}
  /** The small stone hall before the court wall, with dark openings between pillars. */
  function arbour(f,c){
    const w=1.75,o=.95,g=f.part(c-w,c+w,o),y=12.3,t=17;wall(g,10.5,14.2,[],'#c3ae8c',ASHLAR);for(const s of [F(f.at(c-w,0),f.at(c-w,o)),F(f.at(c+w,o),f.at(c+w,0))]){wall(s,10.5,t,[],'#c3ae8c',ASHLAR);loose('#2e2c2a',DARK,()=>block(s,.25,s.long-.2,14.35,16.3,.02))}
    loose('#2e2c2a',DARK,()=>block(g,0,w*2,14.2,16.5,-.15,-.3));loose(CARVED,PLAIN,()=>{for(let i=0;i<=4;i++){const a=.15+i*.8,[x,z]=g.at(a,.02);k.cone(x,z,.13,.1,14.3,16.2,9);block(g,a-.17,a+.17,14.15,14.35,.12,-.3);block(g,a-.17,a+.17,16.2,16.42,.12,-.3)}block(g,-.05,w*2+.05,16.4,t,.06,-.95);block(g,-.2,w*2+.2,t,t+.22,.24,-.95);block(g,-.06,w*2+.06,14.02,14.18,.14)})
    roof([[spot(g,-.2,.24,t+.22),spot(g,w*2+.2,.24,t+.22),spot(g,w*2+.2,-.95,t+.65),spot(g,-.2,-.95,t+.65)]],SLATES);for(let i=0;i<3;i++)arms(g,.62+i*1.13,13.1,.38)}

  function north(){
    const o={run:5.5,ridge:30.8},f=W('e',-32.9,-9.8,-50.6),q=v=>f.of(-v),ups=[15.8,19.9,23.9,27.5,30].map(q),lows=[15.9,20,24.3,29.6].map(q)
    wall(f,10.3,EAVE,[...pair(f,ups,20.3,1.85),...pair(f,lows,15.8,2.2,{cross:.6}),...win(f,q(13.5),15.9,2,{n:1,w:.7,cross:.6})]);courses(f,20.3,22.1,free(ups),{a:3.2});cornice(f,15.15,{a:3,o:.1,h:.2});cornice(f,18.35,{a:3,o:.16});cornice(f,19.75,{a:3,o:.24,every:1.3});cornice(f,EAVE-.28,{o:.28,every:1.3})
    for(const v of [13.6,27]){const c=q(v),y=court(...f.at(c,1));loose('#25282b',WOOD,()=>{block(f,c-.55,c+.55,y,y+1.75,.02);arch(f,c,y+1.75,y+1.75,.01,.54,.02,8)});loose(TRIM,PLAIN,()=>arch(f,c,y,y+1.75,.56,.24,.1,8))}
    for(const v of [16.7,28.5])bay(f,q(v),{...o,fine:v>20});for(const v of [22.6])spike(f,q(v),o)
    const w=W('w',-32.9,.9,-61.6),r=v=>w.of(v),row=[-30.5,-26.5,-21.5,-16.7,-11,-7,-3].map(r);wall(w,12,EAVE,[...pair(w,row,20.3,1.7)]);cornice(w,EAVE-.28,{o:.26});cornice(w,19.75,{o:.18});for(const v of [-28.5,-16.7,-3.2])bay(w,r(v),o)
    solid(ROUGH,RUBBLE,[w.at(r(-25.2)),w.at(r(-23.2)),w.at(r(-23.2),.8),w.at(r(-25.2),.8)],12,EAVE);for(const v of [-19.8,-12.1,-7.8,-2.7])solid('#a99a86',RUBBLE,[w.at(r(v)-.9),w.at(r(v)+.9),w.at(r(v)+.9,1.6),w.at(r(v)-.9,1.6)],14,19)
    const n=W('n',-61.6,-50.6,-32.9),s=W('s',-61.6,-50.6,.9),c=[2.6,8.4]
    for(const e of [n,s]){wall(e,e===n?10:12,EAVE,[...pair(e,c,20.3,1.7),...pair(e,c,e===n?16.2:18,e===n?2:1.1,e===n?{cross:.6}:{cross:0})]);cornice(e,19.75,{o:.18});cornice(e,EAVE-.28,{o:.28});end(e,5.5,5.5,false);for(const d of [0,1])loose(TRIM,PLAIN,()=>{for(let y=17.6,i=0;y<22.2;y+=.42,i++){const w=i%2?1.1:.6;d?block(e,e.long-w,e.long+.03,y,y+.38,.045):block(e,-.03,w,y,y+.38,.045)}})}
    u({span:[1588,1598]},()=>{wall(W('e',-9.8,.9,-50.6),9,EAVE)})
    planes([[[-61.95,.6,EAVE],[-61.95,-32.6,EAVE],[-56.1,-32.6,30.8],[-56.1,.6,30.8]],[[-50.25,-32.6,EAVE],[-50.25,.6,EAVE],[-56.1,.6,30.8],[-56.1,-32.6,30.8]]]);ridge([-56.1,.4],[-56.1,-32.4],30.82);const g=W('e',-32.9,.9,-56.1);for(const v of [-21.4,-10.9])stack(g,g.of(v),31)}

  function gate(){
    const f=F([48.6,-21.4],[45.8,-27]),g=f.frame(f.long/2,-.7),h=f.long/2,y=7.2,top=11.9,hole=outline('round',3.1,4).map(([a,b])=>[a,b+y+.1])
    u({ink:'#c7b18c',kind:ASHLAR},()=>k.plate(g,[[-h,5],[h,5],[h,top],[-h,top]],[hole],1.4))
    const b=F(f.at(f.long,-1.4),f.at(0,-1.4));for(const e of [f,b]){const c=e.long/2;loose(CARVED,PLAIN,()=>{arch(e,c,9.7,9.75,1.55,.36,.1,12);block(e,-.15,e.long+.15,top-.75,top-.6,.16);block(e,-.1,e.long+.1,9.55,9.75,.12)});for(const [a,z] of [[.05,1.35],[e.long-1.35,e.long-.05]])for(let t=y+.3,i=0;t<top-1;t+=.44,i++)if(t<9.2||t>9.8)i%2?loose('#c9b48d',PLAIN,()=>block(e,a,z,t,t+.38,.05)):carve(e,a,z,t,.38);for(const s of [-1,1])arms(e,c+s*1.55,10.95,.3)
      loose('#cdb893',PLAIN,()=>{for(const s of [.7,e.long-.7]){const [x,z]=e.at(s,.05);k.cone(x,z,.12,.2,9.2,9.5,7)}})}
    loose(TRIM,PLAIN,()=>{const r=o=>[f.at(-o,o),f.at(f.long+o,o),f.at(f.long+o,-1.4-o),f.at(-o,-1.4-o)];k.solid(r(.1),top,top+.35);k.solid(r(.3),top+.35,top+.6);k.solid(r(.12),top+.6,top+.75);k.solid([f.at(h-.55,-.25),f.at(h+.55,-.25),f.at(h+.55,-1.15),f.at(h-.55,-1.15)],top+.75,top+1.35);for(const s of [.45,f.long-.45]){const q=f.at(s,-.7);k.solid(arc(...q,.42,f.turn+45,f.turn+405,4).reverse(),top+.75,top+1.05);cone(q,.12,.34,top+1.05,top+1.3,10);cone(q,.34,.3,top+1.3,top+1.55,10);cone(q,.3,.05,top+1.55,top+1.8,10)}})
    const [mx,mz]=f.at(h,-.7);figure(mx,top+1.35,mz,1.75,{ink:'#b9a78a',turn:f.turn+90,arm:true});loose('#a9987e',PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<4;i++)k.beam(spot(f,h+s*.1,-.92,top+2.72-i*.09),spot(f,h+s*(.62-i*.07),-1.05,top+3.12-i*.3),.12,.05)
      k.beam(spot(f,h-.42,-.3,top+1.5),spot(f,h-.5,-.62,top+3.75),.05);block(f,h+.16,h+.52,top+1.95,top+2.55,-.35,-.45)})
    // Iron leaves of the gate, open.
    for(const s of [-1,1])loose('#2c2f31',IRON,()=>{const a=f.at(h+s*1.5,-.7),e=f.at(h+s*1.3,-2.2),l=F(a,e);for(let i=0;i<=8;i++)k.beam(spot(l,i*l.long/8,0,y+.35),spot(l,i*l.long/8,0,y+2.6+Math.sin(i/8*1.57)*-.5+.5),.035);for(const q of [y+.35,y+1.3,y+2.4])k.beam(spot(l,0,0,q),spot(l,l.long,0,q),.05)})
  }
  /** The bridge climbs from the gate to the court on two arches. */
  function bridge(){
    const A=[31,-15],B=[46.6,-23.7],s=F(A,B),D=s.long,deck=a=>between([[-1,10],[1.5,10],[6,9.45],[12,8.7],[D,7.75]],a),W0=2.35,arches=[[8.2,2],[14.4,1.85]],foot=4.6
    const holes=arches.map(([c,r])=>[[c-r,foot+.3],[c+r,foot+.3],...Array.from({length:13},(_,i)=>[c+Math.cos(i/12*Math.PI)*r,5.75+Math.sin(i/12*Math.PI)*r])]),steps=[0,2,4,6,8,10,12,14,16,D],shift=q=>q.map(([a,y])=>[a-D/2,y])
    u({ink:BASE,kind:RUBBLE},()=>{for(const o of [-W0+.25,W0-.25])k.plate(s.frame(D/2,o),shift([[0,foot],[D,foot],...[...steps].reverse().map(a=>[a,deck(a)+.05])]),holes.map(shift),.5)
      for(const [c,r] of arches)for(let i=0;i<12;i++){const q=(t,o)=>spot(s,c+Math.cos(t/12*Math.PI)*r,o,5.75+Math.sin(t/12*Math.PI)*r);k.quad(q(i,W0-.4),q(i+1,W0-.4),q(i+1,-W0+.4),q(i,-W0+.4))}})
    for(const e of [-1,1]){const o=e*W0,g=e>0?s:F(s.at(D,-0),s.at(0,-0));loose('#c0a98a',PLAIN,()=>{for(const [c,r] of arches)arch(g.part(0,D,W0),e>0?c:D-c,5.75,5.75,r,.42,.05,14)})
      loose('#b7a68c',PLAIN,()=>{for(let i=1;i<steps.length;i++){const [a,b]=[steps[i-1],steps[i]];k.beam(spot(s,a,o-e*.2,deck(a)+.12),spot(s,b,o-e*.2,deck(b)+.12),.62,.2)}
        for(let i=0;i<=7;i++){const a=.4+i*(D-1)/7,q=s.at(a,o-e*.2),y=deck(a)+.2;k.solid(arc(...q,.3,s.turn+45,s.turn+405,4).reverse(),y,y+.95);k.solid(arc(...q,.4,s.turn+45,s.turn+405,4).reverse(),y+.95,y+1.1);if(i<7){const b=a+(D-1)/7;for(const t of [.4,.8])k.beam(spot(s,a,o-e*.2,deck(a)+.2+t),spot(s,b,o-e*.2,deck(b)+.2+t),.12,.1)}}})}
    u({ink:'#b5a48e',kind:PAVING,loose:true},()=>{for(let i=1;i<steps.length;i++){const [a,b]=[steps[i-1],steps[i]],q=(t,o)=>spot(s,t,o,deck(t));k.quad(q(a,W0-.3),q(b,W0-.3),q(b,-W0+.3),q(a,-W0+.3))}const q=(t,o,y)=>spot(s,t,o,y);k.quad(q(D-.1,W0-.3,deck(D)),q(D+4.2,W0-.4,7),q(D+4.2,-W0+.4,7),q(D-.1,-W0+.3,deck(D)));{const a=s.at(-1.7,0),b=s.at(1.9,0);k.stairs([...a,11.16],[...b,10],W0*2-.7,{solidTo:7})}})
    // Steps beside the bridge down to the pond.
    u({ink:'#b3a28a',kind:RUBBLE,loose:true},()=>{const a=s.at(-1.2,-W0-1),b=s.at(7.2,-W0-1);k.stairs([a[0],a[1],11],[b[0],b[1],6.1],1.7,{solidTo:4.6})})}

  function walls(){
    // The court behind its wall over the pond, and the rounded bastion before the south wing.
    u({ink:'#b5aa98',kind:PLAIN,loose:true},()=>{k.lid([...BASTION,L(-12,-38),N0],(x,z)=>court(x,z)+.05)
      const g=(u,v)=>{const [x,z]=L(u,v);return [x,court(x,z)+.05,z]};for(let u=-50.6;u<-12;u+=.965){const e=Math.min(-12,u+.965),a=between(EDGE,u),b=between(EDGE,e);for(let i=0;i<4;i++){const t=q=>-9.8+(q+9.8)*i/4,n=q=>-9.8+(q+9.8)*(i+1)/4;k.quad(g(u,t(a)),g(e,t(b)),g(e,n(b)),g(u,n(a)))}}})
    const run=(path,y0,top,o=.35,ink=BASE,t=.7)=>path.slice(1).forEach((b,i)=>{const a=path[i],f=F(a,b),q=top(a),r=top(b);u({ink,kind:RUBBLE},()=>{const p=(c,d,y)=>spot(f,c,d,y),A=[p(0,o,y0),p(f.long,o,y0),p(f.long,0,r),p(0,0,q)],B=[p(f.long,-t,y0),p(0,-t,y0),p(0,-t,q),p(f.long,-t,r)];k.quad(...A);k.quad(...B);k.quad(A[3],A[2],B[3],B[2]);k.quad(B[1],A[0],A[3],B[2]);k.quad(A[1],B[0],B[3],A[2])});loose('#c5b595',PLAIN,()=>k.beam(spot(f,-.1,-t/2,q+.05),spot(f,f.long+.1,-t/2,r+.05),t+.2,.16))})
    run(BASTION.slice(0,-1),4.4,([x,z])=>court(x,z)+.75,.55);run(POND.slice(0,4),4.4,([x,z])=>court(x,z)+.95,1.3);run(POND.slice(3),4.4,([x,z])=>court(x,z)+.95,.5)
    loose('#34383a',IRON,()=>{for(let i=1;i<BASTION.length-2;i++){const f=F(BASTION[i-1],BASTION[i]);for(let a=0;a<f.long;a+=.5)k.beam(spot(f,a,-.35,11.9),spot(f,a,-.35,12.9),.035);k.beam(spot(f,0,-.35,12.7),spot(f,f.long,-.35,12.7),.05)}})
    // The terrace on the hill side.
    solid(BASE,RUBBLE,TERRACE,3.5,12.35,{out:.5,top:['#7d8c57',PLAIN]});solid('#d9b27c',PLASTER,[L(-5,0),L(-.25,0),L(-.25,2.3),L(-5,2.3)],12,14.9,{top:['#8b857a',SLATE]});solid('#c4ad8c',RUBBLE,[L(-16.8,.3),L(-5,.3),L(-5,3.4),L(-7.6,6.8),L(-16.8,6.8)],9,15.4,{top:['#cfae97',PAVING]})
    {const f=W('e',0,2.3,-.25);loose(TRIM,PLAIN,()=>block(f,.8,1.5,13.1,14.2,.05));loose('#2f3437',GLASS,()=>block(f,.9,1.4,13.2,14.1,.07))}
    for(const [a,b,h] of [[-1.5,6,3.6],[-4,6.5,4.2],[-6.2,8.6,3.8],[-1,9,3.2],[-9.5,8.8,2.8],[-3.6,4,3.2]]){const [x,z]=L(a,b);p.tree(x,z,{kind:'bush',h,y:12.3,ink:'#5e7a3a'})}
    for(const [a,b] of [[-15,2.5],[-12.4,5.2],[-9.6,2.6]]){const q=L(a,b);loose('#e9e4d8',PLAIN,()=>{cone(q,.05,.05,15.4,16.1,6);cone(q,.55,.55,16.1,16.15,12)})}
    run([[-24.4,14.6],[-19,17.4],[-14.5,19.5],[-9,21.8],[-5,23.4],[1,25.8],[7,28.2]],7,([x])=>between([[-24,14.2],[-19,13],[-5,12.7],[7,12.4]],x),.3)
    // The grass ledge at the foot of the castle, beside the water.
    solid('#a08f78',RUBBLE,[[42.2,-8.4],[22.5,33.4],[20,32],[24,25],[36,0],[36,-12.5],[39.6,-13],[41.1,-12.2],[42,-10.5]],4.7,6.6,{top:['#7d8c57',PLAIN]})
    // Walls between water and road.
    const wide=.55,line=(path,y=7.6)=>{for(let i=1;i<path.length;i++){const f=F(path[i-1],path[i]);u({ink:BASE,kind:RUBBLE},()=>k.solid([f.at(-.1,wide/2),f.at(f.long+.1,wide/2),f.at(f.long+.1,-wide/2),f.at(-.1,-wide/2)],4.8,y));loose('#bdac8f',PLAIN,()=>block(f,-.1,f.long+.1,y,y+.14,wide/2+.08,-wide/2-.08))}}
    line([[57.4,-60],[55.4,-46],[54.3,-40],[52.6,-34],[50.4,-29],[46.4,-27]]);line([[48.7,-21.3],[48.9,-20.8],[49.8,-15],[48.6,-10],[46.4,-4.5],[44.3,0],[41.8,5],[39,10.6],[36.6,15.6],[33.6,21],[30.6,26.6],[27.2,33],[24,38.4],[21.4,43]])
    // Lawn with a round basin in the court.
    const [cx,cz]=L(-31.6,-22.3),y=court(cx,cz);u({ink:'#7f9a55',kind:PLAIN,loose:true},()=>{const [a,b]=own(cx,cz),g=(u,v,h)=>{const [x,z]=L(u,v);return [x,court(x,z)+h,z]},r=7.6,n=24;for(let i=0;i<n;i++){const [p,q]=[i,i+1].map(j=>-Math.cos(j/n*Math.PI)*r),[c,d]=[p,q].map(t=>Math.sqrt(Math.max(0,r*r-t*t)));k.quad(g(a+p,b+c,.16),g(a+q,b+d,.16),g(a+q,b-d,.16),g(a+p,b-c,.16));k.quad(g(a+q,b+d,0),g(a+q,b+d,.16),g(a+p,b+c,.16),g(a+p,b+c,0));k.quad(g(a+p,b-c,0),g(a+p,b-c,.16),g(a+q,b-d,.16),g(a+q,b-d,0))}});loose(TRIM,PLAIN,()=>k.band(arc(cx,cz,2.3,0,360,28),0,99,0,.35,y-.3,y+.42));u({ink:'#5b6156',kind:WATER,loose:true},()=>k.lid(arc(cx,cz,2.3,0,360,28),y+.28))
    loose('#eceae4',PLAIN,()=>{for(let i=0;i<16;i++){const [x,z]=arc(cx,cz,8.4,i*22.5,i*22.5+1,1)[0],g=court(x,z);k.cone(x,z,.16,.14,g-.1,g+.55,8);k.cone(x,z,.14,.03,g+.55,g+.68,8)}})}

  // The church of 1563: its little tower, windows and doors.
  item(['Church of St Mary','St. Marienkirche'],['Consecrated in 1563 on the remains of a Gothic church, one of the oldest churches in Germany built for Protestant worship.','1563 auf den Resten einer gotischen Kirche geweiht, einer der ältesten für den evangelischen Gottesdienst gebauten Kirchen Deutschlands.'],()=>{
    const [x,z]=[65.2,-19.7];solid('#8a5b4c',WOOD,arc(x,z,1.25,22.5,382.5,8).reverse(),16.5,20.4);loose('#3a2f2b',DARK,()=>{for(let i=0;i<8;i++){const r=arc(x,z,1.25,22.5,382.5,8),f=F(r[(i+1)%8],r[i]),g=f.n[0]*(f.at(0)[0]-x)+f.n[1]*(f.at(0)[1]-z)>0?f:F(r[i],r[(i+1)%8]);k.polygon(outline('round',.5,1.5).map(([a,b])=>spot(g,g.long/2+a,.03,18.4+b)))}})
    cupola(x,z,[[1.6,20.35],[1.35,20.6],[1.35,21],[1.55,21.5],[1.35,22.1],[.8,22.6],[.35,23],[.12,23.6]],{ink:COPPER,kind:PLAIN,ribs:'#75a393'});loose('#4f5a57',IRON,()=>{k.cone(x,z,.06,.02,23.5,25.6,6);k.cone(x,z,.16,.16,24,24.2,8)})
    const f=F([59.9,-17.6],[69.6,-17.3]).part(0,9.7,.05),pane=(g,c,y,w,h)=>{loose('#d9c6a2',PLAIN,()=>arch(g,c,y,y+h-w/2,w/2,.2,.06,8));loose('#3a4248',GLASS,()=>k.polygon(outline('round',w,h).map(([a,b])=>spot(g,c+a,.03,y+b))))}
    for(const s of [-.42,.42])pane(f,f.long/2+s,13.9,.55,1.5);loose('#b23a34',PLAIN,()=>block(f,6.7,7.8,5.6,8,.06));loose('#d9c6a2',PLAIN,()=>block(f,6.5,8,5.6,8.25,.03));loose('#39424a',GLASS,()=>block(f,3.9,4.7,9.6,10.4,.05));for(const g of [F([60,-31.1],[59.9,-21.3]),F([70.2,-21.3],[70.4,-31.3])])for(const c of [1.8,4.9,8])pane(g.part(0,g.long,.12),c,7.4,1.1,2.5)})
  // The half-timbered house beside the moat.
  const TB='#3d332c';for(const [f,top] of [[F([5.6,48.2],[10.3,38.4]),[[0,16.2],[5.4,21.7],[10.87,16.2]]],[F([10.3,38.4],[-7,30.9]),[[0,16],[18.8,16]]]]){f.part&&m.truss(f,8.4,top,[8.4,11.2,13.8,...top.length>2?[16.3,18.6]:[]],{ink:TB,step:1.35,w:.18});for(const y of [9,11.9,14.4])for(let c=2;c<f.long-1;c+=2.7){loose(WHITE,PLAIN,()=>block(f,c-.55,c+.55,y,y+1.35,.1));loose('#39424a',GLASS,()=>{for(const s of [-.26,.26])block(f,c+s-.2,c+s+.2,y+.1,y+1.25,.12)})}}
  // The large trees at the end of the pond wall.
  for(const [x,z,h] of [[7.5,-40,15],[1.5,-45,17]])p.tree(x,z,{kind:'crown',h,ink:'#5c7a3c'})
  // Bushes on the bank of the pond.
  for(const [x,z,h] of [[12,-27.5,3.6],[9.5,-30.5,4.5],[13.6,-29.6,2.6],[7.6,-34.5,5],[11.5,-33,3]])p.tree(x,z,{kind:'bush',h,ink:'#55753a'})
}

export const castle=surveyed({
  id:'haemelschenburg',name:['Hämelschenburg Castle','Schloss Hämelschenburg'],place:['Germany','Deutschland'],spot:[9.34329,52.02784],zero:90,survey:250,reach:250,park:150,office:'ni',more,
  level:[[[[6,-36],[12,-28.5],[31,-17],[45,-29],[30,-62],[10,-62]],(x,z,n)=>Math.min(n,5.85)],[LOW,(x,z,n)=>Math.min(n,5.8)],[[L(-5,-28),L(-5,1),L(2.4,1),L(2.4,-28)],(x,z,n)=>Math.min(n,6.3)],[[L(-52,-33),L(-52,-8),L(-10.5,-8),L(-10.5,-27),L(-20,-34),L(-40,-40)],(x,z)=>court(x,z)-.3],[MOAT,(x,z,n)=>Math.min(n,5.2)]],
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-63.5&&u<4&&v>-46&&v<11||Math.hypot(x-46,z+25)<9||Math.hypot(x-52,z+27)<5},
  look:{loose:true,wall:['#d8ccb8',PLASTER],roof:['#a05c45',TILES],parts:[...[[68,-26],[66,-18],[68,-35],[64,-33],[71,-31],[62,-20],[71,-25]].map(([x,z])=>[x,z,{wall:['#ab9880',RUBBLE],windows:null,roof:['#85705f',TILES]}]),[67.9,-19.8,{wall:['#ab9880',RUBBLE],windows:null,roof:['#85705f',TILES]}],[65,-19.8,{skip:true}],[75,-16,{wall:['#ddd0a4',PLASTER],roof:['#85705f',TILES]}],...[[101,5],[94,-6],[83,37],[110,3],[113,7],[106,18],[100,-3],[60,51],[49,19],[41,32],[55,5],[35,47]].map(([x,z])=>[x,z,{wall:['#b0a08c',RUBBLE],roof:['#7f6f62',TILES]}]),[0,39.6,{wall:['#efece3',PLASTER],windows:null,roof:['#7f6b5f',TILES]}]],
    openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0].map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(u>-63&&u<3&&v>-34&&v<9)b.skip=true}return []}},
  home:[[8,15,2],52,16,92],mini:{view:[[4,14,2],52,24,105],foot:4},table:[6,-2,48,52],sun:[120,38],
  about:['Outline, roofs, towers and ground come from the official 3D survey and surface model of Lower Saxony, the moat and the lawn from its aerial picture. The front to the street, the end above the bridge, the court side of the middle and north wings and the gate are drawn by hand after 29 photographs. Not found in photographs: the court side of the south wing, the north end and the park side of the north wing and most of the side towards the hill; windows there are estimates. The arms, the archangel and the spouts are simplified. The church and the estate buildings are measured, their walls coloured after photographs. The two earlier stages show today’s surroundings, bridge and gables. The rooms are not shown.','Umriss, Dächer, Türme und Gelände stammen aus der amtlichen 3D-Vermessung und dem Oberflächenmodell von Niedersachsen, Graben und Rasen aus dem Luftbild. Die Straßenseite, die Seite über der Brücke, die Hofseiten von Mittel- und Nordflügel und das Tor sind von Hand nach 29 Fotografien gezeichnet. Auf keiner Fotografie fanden sich die Hofseite des Südflügels, die Nordseite und die Parkseite des Nordflügels und der größte Teil der Hangseite; Fenster dort sind geschätzt. Wappen, Erzengel und Wasserspeier sind vereinfacht. Kirche und Gutsgebäude sind vermessen, ihre Mauern nach Fotografien gefärbt. Die beiden früheren Bauzustände zeigen Umgebung, Brücke und Giebel von heute. Die Räume sind nicht gezeigt.'],
  stages:[[1593,['North wing','Nordflügel'],['Five years after the start the first wing stands, with its great hall. A fireplace in it bears this date.','Fünf Jahre nach Baubeginn steht der erste Flügel mit dem Rittersaal. Ein Kamin darin trägt diese Jahreszahl.']],
    [1599,['Middle wing','Mittelflügel'],['The middle wing with stables and kitchen is finished, a stair tower fills the corner.','Der Mittelflügel mit Ställen und Küche ist fertig, ein Treppenturm füllt die Ecke.']],
    [2025,['Today','Heute'],['All three wings around the court, with both towers, bridge, gate and the moat along the street.','Alle drei Flügel um den Hof, mit beiden Türmen, Brücke, Tor und dem Graben an der Straße.']]],
  sights:[[['Street front','Straßenseite'],at(0,-14,17),100,3,46],[['Oriel','Erker'],at(.6,-14.6,14.5),92,2,13],[['South gable from the road','Südgiebel von der Straße'],at(0,-6,18),128,1,31],[['Bridge and gate','Brücke und Brückentor'],[42,10,-20],38,9,36],[['Pond side','Teichseite'],[14,15,-14],22,5,72],[['Courtyard','Schlosshof'],at(-34,-11,17),30,12,36],[['Door of the stair tower','Portal des Treppenturms'],at(-47.4,-12.8,14.5),70,4,11],[['North wing','Nordflügel'],at(-50.6,-22,19),95,8,34],[['Roofs and towers','Dächer und Türme'],at(-28,-10,26),205,26,66],[['Church of St Mary','St. Marienkirche'],[65,11,-22],215,12,38],[['From above','Von oben'],at(-28,-16,10),52,50,110]],
  story:[['The Klencke family have held the estate since 1437, when it came to them after the counts of Everstein. The first castle was destroyed in 1487, and what followed burned down in 1544. Ludolf Klencke had the farm buildings put up from 1556 and the church in 1563. It is one of the oldest in Germany built for Protestant worship.','Seit 1437 gehört das Gut der Familie Klencke, vorher den Grafen von Everstein. Die erste Burg wurde 1487 zerstört, ihr Nachfolger brannte 1544 ab. Ludolf Klencke ließ ab 1556 die Wirtschaftsgebäude und 1563 die Kirche bauen, eine der ältesten für den evangelischen Gottesdienst errichteten Kirchen Deutschlands.'],
    ['In 1588 Jürgen von Klencke and his wife Anna von Holle began the new castle. The north wing came first, the middle wing followed from 1592 to 1599, the south wing towards the old trade road last. Jürgen died in 1609 and Anna finished the work with the bridge gate of 1613. Eberhard Wilkening is now thought to have been the master builder.','1588 begannen Jürgen von Klencke und seine Frau Anna von Holle das neue Schloss. Zuerst entstand der Nordflügel, von 1592 bis 1599 der Mittelflügel, zuletzt der Südflügel an der alten Handelsstraße. Jürgen starb 1609, Anna vollendete den Bau 1613 mit dem Brückentor. Als Baumeister gilt heute Eberhard Wilkening.'],
    ['With its carved blocks, scrolled gables and half columns the castle is a masterpiece of the Weser Renaissance. Four large gables end the wings, 17 smaller ones stand above the eaves. In the Thirty Years’ War Anna von Holle obtained a letter of protection from the general Tilly, and the castle survived.','Mit Schmuckquadern, Volutengiebeln und Halbsäulen ist das Schloss ein Hauptwerk der Weserrenaissance. Vier große Giebel schließen die Flügel ab, 17 kleinere stehen über der Traufe. Im Dreißigjährigen Krieg erwirkte Anna von Holle einen Schutzbrief des Feldherrn Tilly, und das Schloss blieb verschont.'],
    ['Between 1845 and 1850 the ramparts were taken down and the moat on the park side was filled in. During the restoration of 1887 slate replaced the sandstone slabs on the roofs. The castle opened as a museum in 1973 and still belongs to the family that built it.','Zwischen 1845 und 1850 wurden die Wälle abgetragen und der Graben zum Park hin zugeschüttet. Bei der Restaurierung von 1887 ersetzte Schiefer die Sandsteinplatten auf den Dächern. Seit 1973 ist das Schloss Museum, und noch immer gehört es der Familie, die es gebaut hat.']],
  sources:[['Burgenarchiv: Hämelschenburg (German, photographs)','https://burgenarchiv.de/burg_haemelschenburg_in_niedersachsen'],['EBIDAT, European Castles Institute: Hämelschenburg (German)','https://www.ms-visucom.de/cgi-bin/ebidat.pl?id=5995'],['German Fairy Tale Route: Hämelschenburg Castle','https://www.deutsche-maerchenstrasse.com/en/poi/schloss-haemelschenburg'],['Eupedia: Hämelschenburg Castle','https://eupedia.com/germany/haemelschenburg-guide.shtml'],['Deutsche Digitale Bibliothek: Hämelschenburg, photograph of 1955 (German)','https://www.deutsche-digitale-bibliothek.de/item/NBU4PHII5VVTIVI3Y2H3AXLRUNNL7NBB']]
})
