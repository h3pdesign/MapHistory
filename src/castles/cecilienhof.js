import {pave,surveyed} from './survey.js'
import {ASHLAR,BRICK,EARTH,frame,GLASS,LEAVES,PAVING,PLAIN,PLASTER,TILES,WATER} from './kit.js'
import {face,mason} from './facade.js'

// The measured houses keep their walls and roofs. Timber, windows, gables and chimneys are drawn on them by hand after photographs.
// P(u, v): metres along the wings, u to the east-southeast and v to the south-southwest, both from the measured outlines.
const T=30.4/57.2958,C=Math.cos(T),S=Math.sin(T),P=(u,v)=>[10+u*C-v*S,-20+u*S+v*C],ALONG=120.4,ACROSS=30.4
const WALL='#cda574',FILL='#d9bd8c',WOOD='#3f342c',TILE='#80594d',RED='#96614f',DARKRED='#875647',STONE='#d8caa4',RUBBLE='#cdbb8f',PANE='#46525a',IVY='#4c6a30'
const SOIL=2.1
const story=(name,text)=>({item:{name,text}}),box=(u0,v0,u1,v1)=>[[u0,v1],[u1,v1],[u1,v0],[u0,v0]].map(q=>P(...q))
/** The front that looks to n (0 north, 90 east, as on the plan), at the line c from a to b, with the place of u or v on it. */
const front=(n,c,a,b)=>{const f=n===180?face(P(a,c),P(b,c)):n===0?face(P(b,c),P(a,c)):n===90?face(P(c,b),P(c,a)):face(P(c,a),P(c,b));f.on=w=>n===180||n===270?w-a:b-w;return f}
/** What is left of a convex outline inside another one that runs against the clock. */
const cut=(shape,clip)=>clip.reduce((points,a,i)=>{const b=clip[(i+1)%clip.length],side=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),out=[];points.forEach((p,j)=>{const q=points[(j+1)%points.length],s=side(p),t=side(q);if(s>=0)out.push(p);if(s*t<0)out.push([p[0]+(q[0]-p[0])*s/(s-t),p[1]+(q[1]-p[1])*s/(s-t)])});return out},shape)

function more(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:STONE,roof:TILE}),{block,loose,arch}=m,spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  if(data.around){data.around.areas=data.around.areas.filter(([kind,[ring]])=>kind>3||kind===2||Math.hypot(ring[0][0]-8,ring[0][1]+18)>60)}
  pave(data,box(-29,-14,3.5,20));pave(data,box(21,9,34,26));pave(data,box(17,-30,45,-1))

  /** A timber from one point of a front to another, flat on the wall. */
  const bar=(f,[u0,y0],[u1,y1],w=.14,clip,o=.07)=>{const l=Math.hypot(u1-u0,y1-y0),a=(y1-y0)/l*w/2,b=(u1-u0)/l*w/2;let q=[[u0+a,y0-b],[u1+a,y1-b],[u1-a,y1+b],[u0-a,y0+b]];if(clip)q=cut(q,clip);if(q.length>2)k.polygon(q.map(([u,y])=>spot(f,u,o,y)))}
  const wood=draw=>loose(WOOD,PLAIN,draw),rect=(u0,u1,y0,y1)=>[[u0,y0],[u1,y0],[u1,y1],[u0,y1]]
  /** Timber in a field: close studs, herringbone, crosses, or studs with brick between them. */
  function field(f,u0,u1,y0,y1,kind='herring',clip){
    const w=u1-u0,h=y1-y0;if(w<.12||h<.2)return
    const inside=clip?cut(rect(u0,u1,y0,y1),clip):rect(u0,u1,y0,y1);if(inside.length<3)return
    if(kind==='brick')loose(RED,BRICK,()=>k.polygon(inside.map(([u,y])=>spot(f,u,.03,y))))
    wood(()=>{
      const n=Math.max(1,Math.round(w/({studs:.44,brick:.62,cross:.92}[kind]||.78))),e=w/n
      for(let i=0;i<=n;i++)bar(f,[u0+i*e,y0],[u0+i*e,y1],kind==='studs'?.15:.13,inside)
      if(kind==='herring')for(let i=0;i<n;i++)for(let y=y0-e;y<y1;y+=.46){const a=u0+i*e,up=i%2;bar(f,[a,up?y+e*.8:y],[a+e,up?y:y+e*.8],.13,inside)}
      if(kind==='cross'){const r=Math.max(1,Math.round(h/.92)),t=h/r;for(let j=0;j<r;j++){if(j)bar(f,[u0,y0+j*t],[u1,y0+j*t],.12,inside);for(let i=0;i<n;i++){const a=u0+i*e,b=y0+j*t,c=[[a+e/2,b],[a+e,b+t/2],[a+e/2,b+t],[a,b+t/2]];for(let q=0;q<4;q++)bar(f,c[q],c[(q+1)%4],.13,inside)}}}
    })
  }
  /** A window of n lights with small panes. */
  function window(f,u,y,w,h,n,{ink=WOOD,rows=1,o=.05}={}){
    loose(PANE,GLASS,()=>k.polygon(rect(u-w/2,u+w/2,y,y+h).map(([a,b])=>spot(f,a,o,b))))
    loose('#8f958f',PLAIN,()=>{for(let i=0;i<n;i++)for(const t of [.33,.67])bar(f,[u-w/2+(i+t)*w/n,y],[u-w/2+(i+t)*w/n,y+h],.022,undefined,o+.012);for(let j=1;j<Math.round(h/.32);j++)bar(f,[u-w/2,y+j*.32],[u+w/2,y+j*.32],.022,undefined,o+.012)})
    loose(ink,PLAIN,()=>{const t=ink===WOOD?.1:.16,q=o+.03;for(let i=0;i<=n;i++)block(f,u-w/2+i*w/n-(i&&i<n?.045:t/2),u-w/2+i*w/n+(i&&i<n?.045:t/2),y,y+h,q+.03,0);for(let i=0;i<=rows;i++)block(f,u-w/2-t/2,u+w/2+t/2,y+i*h/rows-(i&&i<rows?.05:t/2),y+i*h/rows+(i&&i<rows?.05:t/2),q+(i?.05:.12),0)})
  }
  const spread=(a,b,every)=>{const n=Math.max(1,Math.floor((b-a)/every));return Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n)}
  /** An upper storey of timber under eaves at y: windows [place, width, lights], herringbone between them, short studs below. */
  function upper(f,y,{wins,kind='herring',low='studs',h=2.75,wh=1.25,a=0,b=f.long,every=3.1,sill=.95}={}){
    const y0=y-h,y1=y0+sill,y2=Math.min(y-.3,y1+wh),list=(wins||spread(a+.3,b-.3,every).map(u=>[u,Math.min(1.5,b-a-.9),3])).sort((p,q)=>p[0]-q[0])
    wood(()=>{block(f,a-.05,b+.05,y0-.16,y0+.1,.26);block(f,a-.03,b+.03,y1-.12,y1+.02,.12);block(f,a-.03,b+.03,y2,y2+.14,.1);block(f,a-.03,b+.03,y-.2,y,.14);for(let u=a+.3;u<b;u+=.85)block(f,u-.09,u+.09,y0-.36,y0-.14,.24)})
    field(f,a,b,y0+.1,y1-.12,low);if(y-.2-y2-.14>.15)field(f,a,b,y2+.14,y-.2,'studs')
    let at=a;for(const [u,w,n] of list){field(f,at,u-w/2-.06,y1,y2,kind);window(f,u,y1+.03,w,y2-y1-.03,n);at=u+w/2+.06}field(f,at,b,y1,y2,kind)
  }
  /** Windows in stone frames on the ground floor. */
  const lower=(f,list,{y=SOIL+.95,h=1.35,ink=STONE,o}={})=>list.forEach(([u,w=1.5,n=3])=>window(f,u,y,w,h,n,{ink,o}))
  /** A gable of timber: middle, half width, foot and top, a window, carved boards along the roof. */
  function gable(f,c,r,y0,y1,{win=[1.6,.85,3],kind='herring',at=.75,over=.5,boards=.34}={}){
    const clip=[[c-r,y0],[c+r,y0],[c,y1]],tie=y0+at+(win?win[1]:0)+.12,wide=y=>r*(y1-y)/(y1-y0)
    loose(FILL,PLASTER,()=>k.polygon(clip.map(([u,y])=>spot(f,u,.02,y))))
    if(win){field(f,c-r,c+r,y0+.1,y0+at-.08,'studs',clip);field(f,c-r,c-win[0]/2-.06,y0+at,tie-.08,kind,clip);field(f,c+win[0]/2+.06,c+r,y0+at,tie-.08,kind,clip);window(f,c,y0+at+.02,win[0],win[1],win[2]);wood(()=>{const w=wide(y0+at);block(f,c-w,c+w,y0+at-.1,y0+at+.02,.1);const t=wide(tie);block(f,c-t,c+t,tie-.08,tie+.08,.16)});field(f,c-r,c+r,tie+.08,y1,kind,clip)}else field(f,c-r,c+r,y0+.1,y1,kind,clip)
    wood(()=>{
      block(f,c-r-.05,c+r+.05,y0-.12,y0+.12,.22)
      for(const s of [-1,1]){const d=(y1-y0)/r,low=[c+s*(r+.42),y0-.42*d+.12];k.beam(spot(f,low[0],over,low[1]),spot(f,c,over,y1+.12),.1,boards)}
      k.beam(spot(f,c,over,y1-boards*2.3),spot(f,c,over,y1+.55),.16,.16)
    })
    // The tiles reach over the boards.
    loose(TILE,TILES,()=>{for(const s of [-1,1]){const d=(y1-y0)/r,q=[[c+s*(r+.5),y0-.5*d+.3],[c,y1+.3]],[a,b]=s>0?q:[q[1],q[0]],e=over+.12;k.quad(spot(f,a[0],e,a[1]),spot(f,a[0],-.4,a[1]),spot(f,b[0],-.4,b[1]),spot(f,b[0],e,b[1]));k.quad(spot(f,b[0],e,b[1]-.14),spot(f,b[0],-.4,b[1]-.14),spot(f,a[0],-.4,a[1]-.14),spot(f,a[0],e,a[1]-.14))}})
  }
  const roofAcross=(c,v0,v1,w,y,rise)=>{const [x,z]=P(c,(v0+v1)/2);loose(TILE,TILES,()=>k.roof(frame(x,z,ACROSS),Math.abs(v1-v0),w,y,rise,{hip:0,over:.3,gable:{ink:FILL,kind:PLASTER}}))}
  /** Brick shafts, plain or carved in a row on a common foot. */
  function chimney(u,v,top,n=1,turn=ALONG,foot=top-5){
    const [x,z]=P(u,v),f=frame(x,z,turn),ink=n%2?DARKRED:RED
    k.using({ink,kind:BRICK},()=>{
      if(n===1){k.box(f,1,.82,foot,top-.55);loose(ink,BRICK,()=>{k.box(f,1.14,.96,top-1.9,top-1.72);k.box(f,1.16,.98,top-.75,top-.55);k.box(f,1.32,1.14,top-.55,top-.28);k.box(f,1.16,.98,top-.28,top)});return}
      const l=n*.86+.15;k.box(f,l,1.05,foot,top-2.7);loose(ink,BRICK,()=>{k.box(f,l+.22,1.27,top-2.95,top-2.65)
        const [dx,dz]=[Math.sin(turn/57.2958),-Math.cos(turn/57.2958)]
        for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.86,a=x+dx*o,b=z+dz*o,y0=top-2.65;k.cone(a,b,.41,.36,y0,y0+.3,8,{under:false});k.cone(a,b,.29,.29,y0+.3,top-.5,8,{under:false});k.cone(a,b,.3,.43,top-.5,top-.22,8);k.cone(a,b,.43,.39,top-.22,top,8)
          for(let t=0;t<3;t++)for(let j=0;j<6;j++){const p=q=>{const w=(i%2?-1:1)*q*.62+t*2.0944;return [a+Math.cos(w)*.3,y0+.3+q*.31,b+Math.sin(w)*.3]};k.beam(p(j),p(j+1),.13,.09)}}})
    })
  }
  const ivy=(f,list)=>k.using({ink:IVY,kind:LEAVES,loose:true},()=>list.forEach(([u0,u1,y0,y1])=>{block(f,u0,u1,y0,y1,.2);block(f,u0+.25,u1-.3,y1,y1+.5,.16);block(f,u0-.25,u0,y0,y0+(y1-y0)*.6,.15)}))
  const g=SOIL

  k.using(story(['Great hall','Große Halle'],['Behind this gable lies the great hall, two storeys high. From 17 July to 2 August 1945 the leaders of the United States, Britain and the Soviet Union met here at a round table.','Hinter diesem Giebel liegt die große Halle, zwei Stockwerke hoch. Vom 17. Juli bis 2. August 1945 berieten hier die Staats- und Regierungschefs der USA, Großbritanniens und der Sowjetunion an einem runden Tisch.']),()=>{
    const f=front(180,-6.9,-18.4,-6.8),L=f.long,c=L/2,ways=[c-3.35,c,c+3.35]
    k.using({ink:WALL,kind:PLASTER},()=>{k.solid(box(-18.4,-35.1,-6.8,-10.2),-1,9.7);k.solid(box(-18.4,-10.2,-6.8,-6.9),6,9.7);for(const s of [0,1])k.solid(box(s?-7.4:-18.4,-10.2,s?-6.8:-17.8,-7.6),0,6)})
    // Three pointed arches of stone before the porch.
    const pointed=(u,w=2.55,y=4,h=1.15)=>[[u-w/2,g],[u+w/2,g],...Array.from({length:11},(_,i)=>{const t=i/5-1;return [u-t*w/2,y+h*(1-Math.abs(t)**2.2)+.12*(1-Math.abs(t))]})]
    k.using({ink:RUBBLE,kind:ASHLAR},()=>k.plate(f.frame(c,-.35),[[-c,0],[c,0],[c,8.1],[-c,8.1]],ways.map(u=>pointed(u).map(([a,b])=>[a-c,b])),.7))
    loose(STONE,PLAIN,()=>{for(const u of ways){const q=pointed(u),big=pointed(u,3.05,4,1.42);for(let i=1;i<q.length;i++){const j=(i+1)%q.length;if(j<2&&i>1){k.quad(spot(f,...[q[i][0],0],q[i][1]),spot(f,q[0][0],0,q[0][1]),spot(f,q[0][0],-.7,q[0][1]),spot(f,q[i][0],-.7,q[i][1]));continue}
      k.quad(spot(f,q[i][0],0,q[i][1]),spot(f,q[j][0],0,q[j][1]),spot(f,q[j][0],-.7,q[j][1]),spot(f,q[i][0],-.7,q[i][1]));if(i>1)k.quad(spot(f,big[i][0],.08,big[i][1]),spot(f,big[j][0],.08,big[j][1]),spot(f,q[j][0],.08,q[j][1]),spot(f,q[i][0],.08,q[i][1]))}}})
    const back=front(180,-10.2,-17.8,-7.4);window(back,2,g+1,1.7,1.7,3,{ink:STONE});window(back,8.4,g+1,1.7,1.7,3,{ink:STONE});loose('#4b3a2c',PLAIN,()=>block(back,4.3,6.1,g,g+2.7,.08));loose(STONE,PLAIN,()=>{block(back,4,4.3,g,g+2.9,.18);block(back,6.1,6.4,g,g+2.9,.18);block(back,4,6.4,g+2.7,g+3,.2)});k.using({ink:'#a89c84',kind:PAVING},()=>k.solid(box(-18.4,-10.2,-6.8,-6.6),1,g+.12))
    k.using({ink:RUBBLE,kind:ASHLAR},()=>{for(const u of [-.45,L-.55])loose(RUBBLE,ASHLAR,()=>{block(f,u,u+1,0,5.6,1);block(f,u+.1,u+.9,5.6,7.4,.55);block(f,u+.1,u+.9,7.4,8.5,.25)})})
    for(const u of [c-1.7,c+1.7])window(f,u,6.75,2.3,1.35,4,{ink:STONE})
    const roof=P(-12.6,-21);k.using({ink:TILE,kind:TILES},()=>k.roof(frame(...roof,ACROSS),28.2,11.6,9.7,8.1,{hip:0,over:.05,gable:{ink:FILL,kind:PLASTER}}))
    const big=(f)=>{gable(f,c,c,9.7,17.8,{win:[2.7,1.3,5],at:1.35,over:.75,boards:.46});wood(()=>{const y=14.6,w=c*(17.8-y)/8.1;block(f,c-w,c+w,y-.1,y+.1,.16);block(f,c-1.6,c+1.6,10.2,10.9,.2);for(const s of [-1,1])block(f,c+s*1.55-.12,c+s*1.55+.12,9.9,11,.34)});loose(FILL,PLAIN,()=>{for(let i=-2;i<=2;i++){const q=(a,b)=>spot(f,c+i*.56+a,.22,10.55+b);k.polygon([q(0,-.2),q(.2,0),q(0,.2),q(-.2,0)])}})}
    big(f)
    // The side to the lake with the tall bay of the hall.
    const n=front(0,-35.1,-18.4,-6.8);big(n);const bay=[[-9.3,-36.2],[-10.7,-37.6],[-14.6,-37.6],[-16,-36.2],[-16,-35.1],[-9.3,-35.1]];for(let i=0;i<3;i++){const q=face(P(...bay[i]),P(...bay[i+1])),l=q.long;window(q,l/2,2.2,l-.3,5.6,i===1?6:3,{ink:STONE,rows:5});loose(STONE,PLAIN,()=>{block(q,0,l,8.3,8.6,.18);block(q,0,l,9.6,10.3,.12)})}
    for(const u of [1.4,10.2])window(n,u,5.6,1.3,1.6,2,{ink:STONE})
    const e=front(90,-6.8,-35.1,-26.4);for(const v of [-32.5,-29.5])window(e,e.on(v),4.5,1.8,3.4,3,{ink:STONE,rows:3});for(const [n,c] of [[90,-6.8],[270,-18.4]]){const q=front(n,c,-14.4,-7);window(q,q.on(-11.8),6.8,1.4,1.3,3,{ink:STONE})}
  })

  k.using(story(['Main court','Ehrenhof'],['The red star was planted for the conference of 1945 and is still renewed every year. The palace has 176 rooms and 55 chimneys, no two of the same pattern.','Der rote Stern wurde zur Konferenz von 1945 gepflanzt und wird bis heute jedes Jahr erneuert. Das Schloss hat 176 Zimmer und 55 Schornsteine, von denen keine zwei gleich gemustert sind.']),()=>{
    // West wing towards the court, with two bays.
    const f=front(90,-30.1,-22.9,20.8),at=f.on
    for(const [a,b,list] of [[9.9,20.7,[12,15.3,18.7]],[-6.7,4.5,[3.2,.2,-3,-5.7]],[-22.8,-12.1,[-13.6,-16.8,-20.2]]]){upper(f,7.85,{a:at(b),b:at(a),wins:list.map(v=>[at(v),v%1?1.5:1.9,3])});lower(f,list.map(v=>[at(v),1.1,2]))}
    const one=front(90,-29.1,4.6,9.8),two=front(90,-29.1,-12,-6.8);for(const [q,h] of [[one,12.5],[two,12.1]]){upper(q,8,{wins:[[2.6,3.6,6]],h:2.8});gable(q,2.6,2.6,8,h,{win:null})}
    window(one,1.7,g+.4,2.9,2.2,5,{rows:3});field(one,3.3,5.1,g+.1,5,'cross');loose(RUBBLE,ASHLAR,()=>block(two,0,5.2,0,5,.06));window(two,2.6,g+.9,2,1.9,4,{ink:STONE,rows:3,o:.1})
    // The corner beside the great hall.
    const b=front(180,-22.8,-30,-21.2);upper(b,6,{h:2.4,sill:.8,wh:1.1,every:2.2});const c=front(180,-22.2,-28.3,-23);upper(c,6,{wins:[[2.65,3.4,6]],h:2.4,sill:.8,wh:1.1});gable(c,2.65,2.65,6,10.2,{win:null});window(c,2.65,1.4,3.6,1.4,7);wood(()=>{block(c,0,5.3,1.2,1.4,.12);block(c,0,5.3,2.8,3,.12)});field(c,0,5.3,-.4,1.2,'studs')
    // The wing to the right of the hall and the wing beside the garden.
    const d=front(180,-14.45,-6.8,4.8);loose(RUBBLE,ASHLAR,()=>block(d,0,d.long,0,6.2,.05));upper(d,9.65,{wins:[[3.3,5.4,9],[8.6,2.2,4]],h:3.1,sill:1.1,wh:1.4});lower(d,[[3.2,4.4,7],[9,2,3]],{y:g+.8,h:1.6,o:.09})
    const w=front(270,4.8,-14.4,18.3);for(const [a,b,list] of [[-14.3,-6.2,[-12.7,-9.8,-7.4]],[-.8,8.2,[.8,3.8,6.8]],[13.5,18.2,[15.8]]]){upper(w,8.8,{a:w.on(a),b:w.on(b),wins:list.map(v=>[w.on(v),1.6,3])});lower(w,list.map(v=>[w.on(v),1.3,2]))}
    for(const [a,b] of [[-6.1,-.9],[8.3,13.4]]){const q=front(270,3.8,a,b);upper(q,8.9,{wins:[[q.long/2,3.3,6]]});gable(q,q.long/2,q.long/2,8.9,11.8,{win:[1,.7,2],at:.55});loose(RUBBLE,ASHLAR,()=>block(q,0,q.long,0,5.9,.05));window(q,q.long/2,g+.8,2.4,1.9,4,{ink:STONE,rows:3,o:.09})}
    // The low south wing with the gatehouse.
    const s=front(0,20.8,-30.1,4.7),t=front(180,28.1,-30.2,5.2),list=[-27,-23.8,-20.5,-17.6,-7.3,-4.2,-1.2,2.2];for(const q of [s,t])for(const [a,b,L] of [[-30,-16.2,list.slice(0,4)],[-9.1,q===s?1.1:5.1,list.slice(4,q===s?7:8)]]){const u=[q.on(a),q.on(b)].sort((a,b)=>a-b);upper(q,q===s?4.85:5.15,{a:u[0],b:u[1],h:q===s?2.35:2.65,sill:.85,wh:1.15,wins:L.map(v=>[q.on(v),1.7,3])})}
    for(const [n,v] of [[0,19.6],[180,29.4]]){const q=front(n,v,-15.6,-9.7),c=q.long/2;loose(RUBBLE,ASHLAR,()=>{block(q,.2,c-1.65,0,5.6,.12);block(q,c+1.65,q.long-.2,0,5.6,.12);block(q,.2,q.long-.2,4.9,6,.1)});loose('#2f2a26',PLAIN,()=>k.polygon([[-1.65,g],[1.65,g],[1.65,3.9],[.95,4.65],[0,4.95],[-.95,4.65],[-1.65,3.9]].map(([a,b])=>spot(q,c+a,.03,b))));loose(STONE,PLAIN,()=>arch(q,c,3.4,3.4,1.62,.36,.2,12));upper(q,9.3,{h:3,sill:1,wh:1.4,wins:[[c,3.4,6]],a:.3,b:q.long-.3})}
    // The lawn: a hedge, a ring of white flowers and the star.
    const lawn=[...Array.from({length:19},(_,i)=>{const a=(i*10)/57.2958;return [-12.8+Math.cos(a)*10.8,3.6+Math.sin(a)*10.8]}),[-23.6,-2.6],[-21.6,-4.8],[-4.2,-4.8],[-2,-2.6]].map(q=>P(...q)).reverse(),inner=lawn.map(([x,z])=>{const [a,b]=P(-12.8,3.6);return [a+(x-a)*.955,b+(z-b)*.955]})
    k.using({ink:'#69803f',kind:EARTH,loose:true},()=>k.solid(lawn,1.4,2.5,{under:false}));k.using({ink:'#4d6a2e',kind:LEAVES,loose:true},()=>k.solid(lawn,1.4,2.95,{holes:[inner],under:false}))
    const [x,z]=P(-12.8,3.6),round=(r,n,draw)=>{for(let i=0;i<n;i++){const a=i*6.2832/n;draw(x+Math.cos(a)*r,z+Math.sin(a)*r,i)}}
    loose('#e4e6df',LEAVES,()=>round(5.3,64,(a,b)=>k.cone(a,b,.3,.14,2.45,2.82,5,{under:false})));k.using({ink:'#c23527',kind:LEAVES,loose:true},()=>{const tip=i=>{const a=(i*36-90+30.4)/57.2958,r=i%2?1.15:2.9;return [x+Math.cos(a)*r,2.72,z+Math.sin(a)*r]};for(let i=0;i<10;i++)k.tri(...[[x,2.95,z],tip(i+1),tip(i)],[[0,0],[1,0],[0,1]])})
    for(const [u,v,t] of [[-27.4,-2,ACROSS],[-27.4,8,ACROSS],[2.4,2,ACROSS]]){const [a,b]=P(u,v);loose('#cfc8b6',PLAIN,()=>{k.box(frame(a,b,t),2.4,.45,2.5,2.62);for(const s of [-1,1]){const [c,d]=[a+Math.sin(t/57.2958)*s*.9,b-Math.cos(t/57.2958)*s*.9];k.box(frame(c,d,t),.25,.38,1.9,2.5)}})}
  })

  k.using(story(['Garden front and arches','Gartenseite und Bögen'],['Paul Schultze-Naumburg built the palace like an English country house of the Tudor time, for Crown Prince William and his wife Cecilie. It was finished in 1917, in the middle of the First World War.','Paul Schultze-Naumburg baute das Schloss wie ein englisches Landhaus der Tudorzeit, für Kronprinz Wilhelm und seine Frau Cecilie. Fertig wurde es 1917, mitten im Ersten Weltkrieg.']),()=>{
    // The wing with the three arches is built anew, for one looks through it. Its measured roof stays.
    for(const b of data)if(b.skip&&b.foot[0][0][0]>15)k.using({ink:TILE,kind:TILES},()=>{for(const [kind,[r]] of b.faces)if(kind===0)k.polygon(r)})
    k.using({ink:WALL,kind:PLASTER},()=>{k.solid(box(13.9,.5,34.6,8.1),6.1,8.9);k.solid(box(13.9,.5,18.5,8.1),0,6.1)})
    const ways=[[22.6,1.8,4.2],[27.3,1.25,4.4],[32.3,1.8,4.2]],shape=([u,r,y])=>[[u-r,g],[u+r,g],...Array.from({length:13},(_,i)=>{const a=i*Math.PI/12;return [u+r*Math.cos(a),y-(r>1.5?.25:0)+r*.95*Math.sin(a)]})]
    for(const [n,v] of [[0,.5],[180,8.1]]){const f=front(n,v,18.5,34.6),L=f.long,flip=n?1:-1
      k.using({ink:RED,kind:BRICK},()=>k.plate(f.frame(L/2,-.02),[[-L/2,0],[L/2,0],[L/2,6.15],[-L/2,6.15]],ways.map(w=>{const s=shape([f.on(w[0])-L/2,w[1],w[2]]);return s}),.04))
      loose(STONE,PLAIN,()=>{for(const [u,r,y] of ways)arch(f,f.on(u),y-.25,y-.25,r,.42,.1,14)});void flip
      ivy(f,[[f.on(24.95)-.55,f.on(24.95)+.5,g,5.5],[f.on(29.9)-.4,f.on(29.9)+.5,g,5.2]])
    }
    // The vaults of the ways.
    k.using({ink:WALL,kind:PLASTER},()=>{for(const w of ways){const q=shape(w),A=q.map(([u,y])=>{const [x,z]=P(u,.5);return [x,y,z]}),B=q.map(([u,y])=>{const [x,z]=P(u,8.1);return [x,y,z]});for(let i=1;i<q.length;i++){const j=(i+1)%q.length;k.quad(A[i],A[j],B[j],B[i]);k.quad(B[i],B[j],A[j],A[i])}}});k.using({ink:'#b7ab94',kind:PAVING},()=>k.solid(box(18.5,.3,34.6,8.3),1,g+.03))
    const f=front(0,.5,18.9,34.5),at=f.on;upper(f,8.9,{kind:'brick',low:'brick',wins:[[at(22.9),3.2,6],[at(32.2),3.2,6]],h:2.75});for(const c of [22.9,32.2]){roofAcross(c,.6,4,7.2,8.9,4);gable(f,at(c),3.75,8.9,13.3,{win:[2.1,.95,4],at:1.15})}
    for(const [a,b,v] of [[13.8,19,0],[36.3,40.9,.05]]){const q=front(0,v,a,b),c=q.long/2;upper(q,8.9,{kind:'cross',low:'cross',wins:[[c,1.6,3]],h:2.75,sill:.92});gable(q,c,c,8.9,11.45,{win:[1,.75,2],at:.6});window(q,c,g+1,2,1.4,4,{ink:STONE})}
    {const q=front(0,.55,34.4,36.4);upper(q,8.9,{kind:'cross',low:'cross',wins:[],h:2.75,sill:.92})}const s=front(180,8.1,13.9,34.6);upper(s,8.9,{wins:[16.5,20,23.5,27.3,31].map(u=>[s.on(u),1.7,3])});window(s,s.on(16.2),g+1,1.7,1.4,3,{ink:STONE})
    // Towards the garden: the oriel, the great chimney and the tower-like bay.
    const e=front(90,13.7,-14.3,0),o=e.on(-7.2);upper(e,8.9,{wins:[-1.6,-4.4,-10.2,-12.4].map(v=>[e.on(v),1.35,2])});lower(e,[[e.on(-3),2,4],[e.on(-10.5),1.6,3]]);loose('#4a3a2c',PLAIN,()=>block(e,e.on(-6.6)-.6,e.on(-6.6)+.6,g,g+2.2,.05))
    k.using({ink:FILL,kind:PLASTER},()=>k.solid([[o-1.3,0],[o-1,.8],[o+1,.8],[o+1.3,0]].map(([u,q])=>e.at(u,q)).reverse(),6.2,8.7));{const q=face(e.at(o-1,.8),e.at(o+1,.8));window(q,1,7.1,1.9,1.4,3);wood(()=>{block(q,-.2,2.2,6,6.25,.12,-.8);block(q,-.2,2.2,6.95,7.1,.08,-.8);block(q,-.2,2.2,8.5,8.8,.2,-.8)});loose('#ddd3b8',PLAIN,()=>{for(let i=0;i<6;i++)block(q,.1+i*.34,.26+i*.34,6.3,6.9,.05)})}
    const h=front(90,15.75,-22.9,-14.2);upper(h,9.6,{wins:[[h.on(-19.6),3.4,5]],h:3.4,sill:1.2,wh:1.5,low:'cross'});lower(h,[[h.on(-17),1.3,2],[h.on(-20.6),1.3,2]]);ivy(h,[[.3,1.7,g,5.4],[4,5.3,g,5.1]])
    // The bay of eight sides: two rows of tall windows, and a storey that stands out above them.
    const ring=[[12.4,-26.7],[13.8,-28.2],[16,-28.2],[17.5,-26.7],[17.5,-24.6],[16,-23.1]],sides=[[12.1,-26.4],...ring,[15.8,-22.9]];for(let i=0;i<sides.length-1;i++){const q=face(P(...sides[i+1]),P(...sides[i])),l=q.long;if(l<1.4)continue
      window(q,l/2,g+.9,l-.45,2.5,3,{rows:3});window(q,l/2,7.4,l-.45,2.1,3,{rows:2});loose('#e0d5ba',PLAIN,()=>{for(let j=0;j<3;j++)block(q,.35+j*(l-.7)/3+.06,.35+(j+1)*(l-.7)/3-.06,6.5,7.2,.07)});wood(()=>{block(q,-.05,l+.05,5.9,6.4,.3);block(q,-.05,l+.05,7.2,7.36,.1);block(q,-.05,l+.05,9.6,9.95,.12);block(q,-.2,l+.2,9.95,10.25,.45);block(q,0,.16,g,9.9,.09);block(q,l-.16,l,g,9.9,.09)})
      const up=face(q.at(-.18,.42),q.at(l+.18,.42));loose(FILL,PLASTER,()=>block(up,0,up.long,10.25,12.45,0,-.5));field(up,0,up.long,10.3,12.3,i%2?'studs':'herring');wood(()=>{block(up,0,up.long,12.25,12.5,.12);block(up,0,up.long,10.2,10.4,.08)})}
  })

  k.using(story(['Outer fronts','Außenseiten'],['The palace has five courts, so that its great size is never seen at once. The low wings in the west were made for the household.','Das Schloss umschließt fünf Höfe, damit man seine Größe nie auf einmal sieht. Die niedrigen Flügel im Westen waren für die Wirtschaft bestimmt.']),()=>{
    const long=(n,c,a,b,y,o={})=>{const f=front(n,c,a,b),{base=g,ground:low=true,...r}=o;upper(f,y,{every:3.3,...r});if(low&&y>7.4)lower(f,spread(.5,f.long-.5,3.6).map(u=>[u,1.5,3]),{y:base+.95});return f}
    // Gable ends.
    for(const [n,c,a,b,y,top,o] of [[180,35.55,-40.2,-30.2,8,15.6,{}],[180,29.6,5.2,14,8.9,13.7,{}],[0,-36.4,-38.9,-33.4,9.7,13.5,{base:1}],[90,44.7,1.9,7,8.9,11.8,{}]]){const f=long(n,c,a,b,y,o),w=f.long/2;gable(f,w,w,y,top,{win:w>4?[2.2,1,4]:[1.1,.8,2],at:w>4?1:.65});if(w>4)wood(()=>{const q=y+(top-y)*.58,r=w*(top-q)/(top-y);block(f,w-r,w+r,q-.09,q+.09,.14)})}
    long(90,-30.2,28.1,35.5,7.95);long(270,-40.2,27.9,35.4,7.9);long(90,42.15,7,29.1,8.9);long(180,34.6,14,37.4,8.9);long(270,14,29.6,34.6,8.9);long(270,34.6,8.1,27,8.9);long(0,27.05,20.7,34.6,8.9);long(90,20.7,21,27,8.9);long(0,21,13.9,20.7,8.9);long(90,13.6,8.1,21,8.95)
    long(270,-42.05,-16,-9.5,10.7,{h:3.4,sill:1.2,wh:1.4});long(270,-39.95,-22.5,-16.1,8)
    // Towards the lake, one storey under a high roof, and the wing with the conference rooms.
    for(const [a,b] of [[-46.5,-38.9],[-30,-21.4]]){const f=front(0,-33.55,a,b);lower(f,spread(.4,f.long-.4,2.7).map(u=>[u,1.9,4]),{y:1.9,h:2.2});wood(()=>block(f,0,f.long,5.6,5.9,.12))}
    {const f=front(270,-46.5,-33.6,-22.2);lower(f,spread(.4,f.long-.4,3.6).map(u=>[u,1.9,4]),{y:2.6,h:1.9});const n=front(0,-26.4,-6.7,12);upper(n,9.65,{h:3.1,sill:1.1,wh:1.4,every:3.4});lower(n,spread(.5,n.long-.5,3.6).map(u=>[u,2.1,4]),{y:g+.7,h:2.1,o:.09});loose(RUBBLE,ASHLAR,()=>block(n,0,n.long,0,g+.5,.06))}
    // The low courts of the west.
    for(const [n,c,a,b,every] of [[270,-73.2,-9.4,19.3,3.6],[90,-66.3,-3.8,14.9,3.4],[180,23.55,-69.5,-43,3.3],[0,14.9,-66.3,-55.1,3.4],[0,-9.5,-66.3,-42.1,3.5],[0,-9.5,-73.2,-66.3,3.4],[180,-3.8,-66.3,-55.1,3.4],[270,-55.1,-3.8,14.9,3.4]]){const f=front(n,c,a,b);upper(f,5.15,{h:2.35,sill:.75,wh:1.2,every})}
  })

  k.using(story(['Chimneys','Schornsteine'],['The chimneys are laid in brick like those of English palaces of the 16th century, each group with patterns of its own.','Die Schornsteine sind aus Ziegeln gemauert wie an englischen Schlössern des 16. Jahrhunderts, jede Gruppe mit eigenem Muster.']),()=>{
    for(const [u,v,y,n=1,turn=ALONG,foot] of [[-39.2,-28,20.5,3,ACROSS],[-28.2,-29.3,17.8,2,ACROSS],[-19.4,-34.1,16.7,2],[-19.8,-26.6,18.7],[-20.4,-20.7,9.7],[-20.7,-16.6,9.5],[-33.4,-17.1,17.7],[-35.1,-12.2,17.5],[-33.5,-.1,16.7],[-33.8,5.1,20.2],[-33.8,8.5,18],[-33.8,19.9,20.3],[-36.3,27.5,17],[-16.4,24.5,16.4],[-9.2,24.5,15.2],[5.2,24.3,15.3],[-20.1,23.6,14.3],[-12.7,-12.6,20.8],[-7.2,-19.2,21,2],[2.4,-18.9,21.1,5],[12.9,-14,16.8,3,ALONG,2],[19.7,4.2,16.7],[16.8,22.6,14.6],[13.5,27.6,14.6,2],[21.4,30.6,16.9],[38.4,7.6,16.4],[38.4,14.1,16.2],[38.4,27.2,16.8],[39.4,34.7,15.5,2],[-58.5,-7,11.2],[-55.8,19.1,11.2],[-42.7,19.2,11]])chimney(u,v,y,n,turn,foot??y-5.5)
  })

  // The garden court with its fountain, and the parterre before the arches.
  k.using({loose:true},()=>{
    const flat=(ring,y,ink='#69803f')=>k.using({ink,kind:EARTH,loose:true},()=>k.solid(ring,1.2,y,{under:false})),hedge=(ring,h)=>k.using({ink:'#4a642c',kind:LEAVES,loose:true},()=>k.solid(ring,1.4,g+h,{under:false}))
    for(const [a,b,c,d] of [[21.4,9,25.6,12.4],[29.4,9,33.8,12.4],[21.4,19.4,25.6,26.2],[29.4,19.4,33.8,26.2]]){flat(box(a,b,c,d),g+.12);hedge(box(a,b,a+.4,d),.45);hedge(box(c-.4,b,c,d),.45)}
    const ringOf=(u,v,r,n=24)=>Array.from({length:n},(_,i)=>{const a=-i*6.2832/n,[x,z]=P(u,v);return [x+Math.cos(a)*r,z+Math.sin(a)*r]}),[x,z]=P(27.5,15.6);loose('#b8ae99',PLAIN,()=>{k.solid(ringOf(27.5,15.6,1.6),1.5,g+.55,{holes:[ringOf(27.5,15.6,1.3)]});k.cone(x,z,.3,.2,g,g+1,8);k.cone(x,z,.2,.75,g+1,g+1.25,12);k.cone(x,z,.12,.08,g+1.25,g+1.8,6)});k.using({ink:'#33474a',kind:WATER},()=>k.lid(ringOf(27.5,15.6,1.32),g+.42))
    const bloom=(a,b,c,d)=>{flat(box(a,b,c,d),g+.12,'#5d4a35');const inks=['#a8546a','#6d7f3c','#c29a4c','#6b3444','#587038','#d3cbb8','#7f7196','#5f7a3a','#b0604c'],nu=Math.max(1,Math.round((c-a)/.5)),nv=Math.max(1,Math.round((d-b)/.5));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const [x,z]=P(a+(i+.5)*(c-a)/nu,b+(j+.5)*(d-b)/nv);loose(inks[(i*7+j*5+(i*j)%4)%9],LEAVES,()=>k.cone(x,z,.33,.17,g+.08,g+.3+((i*3+j)%4)*.08,5,{under:false}))}}
    flat(box(23.4,-27.2,31.2,-15.2),g+.1);for(const q of [[22.2,-28.4,23.4,-14],[31.2,-28.4,32.4,-14],[23.4,-15.2,31.2,-14],[23.4,-28.4,31.2,-27.2],[23.2,-11.8,31.6,-10.8],[23.2,-7.8,31.6,-6.8],[23.2,-10.8,24.2,-7.8],[30.6,-10.8,31.6,-7.8]])bloom(...q);flat(box(24.2,-10.8,30.6,-7.8),g+.1)
    const yew=(u,v,kind)=>{const [x,z]=P(u,v);k.using({ink:'#4a5f2a',kind:LEAVES,loose:true},()=>{if(kind){k.cone(x,z,.62,.62,g,g+1.7,12,{under:false});k.cone(x,z,.42,.42,g+1.7,g+2,10);k.cone(x,z,.4,.5,g+2,g+2.3,10);for(let i=0;i<12;i++){const p=j=>{const a=j*.5236,[dx,dz]=[C,S];return [x+dx*Math.cos(a)*.42,g+2.75+Math.sin(a)*.42,z+dz*Math.cos(a)*.42]};k.beam(p(i),p(i+1),.3,.3)}}else{k.cone(x,z,.75,.55,g,g+1.3,10,{under:false});k.cone(x,z,.28,.5,g+1.3,g+1.65,9);k.cone(x,z,.5,.3,g+1.65,g+2,9);k.cone(x,z,.3,.05,g+2,g+2.7,8)}})}
    yew(26,-9.3,1);yew(28.8,-9.3,1);for(const [u,v] of [[22,-13],[32.6,-13],[22,-29],[32.6,-29]])yew(u,v);for(const [u,v,t] of [[20.2,-9,ACROSS],[34.4,-9,ACROSS]]){const [a,b]=P(u,v);loose('#cfc8b6',PLAIN,()=>{k.box(frame(a,b,t),3,.5,g+.4,g+.54);k.box(frame(a,b,t),2.2,.35,g-.4,g+.4)})}
    // Bushes along the walls of the main court.
    const bush=(u,v,r,i)=>{const [x,z]=P(u,v),y=ground(x,z);k.using({ink:['#55732f','#486529','#64803a'][i%3],kind:LEAVES,loose:true},()=>{k.cone(x,z,r,r*.95,y-.3,y+r*.8,8,{under:false});k.cone(x,z,r*.95,r*.35,y+r*.8,y+r*1.5,8)})};[[-28.7,12],[-28.6,14.4],[-28.8,16.6],[-28.8,1.6],[-28.9,-1.4],[-28.9,-4.6],[-28.9,-14.4],[-28.8,-17],[3.5,-12.6],[3.4,-9.8],[3.5,1.2],[3.6,3.6],[3.5,6],[1.6,-13.3],[-1.4,-13.4],[-4.2,-13.4],[-26,19.6],[-22.6,19.6],[-19.4,19.7],[-6.4,19.6],[-3,19.7]].forEach(([u,v],i)=>bush(u,v,.75+(i*7%5)*.09,i))
  })
}

export const castle=surveyed({
  id:'cecilienhof',region:'potsdam',name:['Cecilienhof Palace','Schloss Cecilienhof'],place:['Germany','Deutschland'],spot:[13.0708,52.4191],zero:32,survey:120,park:90,office:'bb',
  look:{wall:[WALL,PLASTER],trim:WOOD,chimneys:false,windows:null,finial:0,roof:[TILE,TILES],parts:[[...P(24,4.3),{skip:true}],[...P(-12.6,-20),{skip:true}],[...P(14.5,-24.5),{paint:(x,y)=>y>12.6&&[TILE,TILES]}]]},
  more,level:[[box(-28.6,-13.8,3.4,19.4),2.2],[box(21,8.6,34.2,26.6),1.95],[box(18.5,-31,37,-.3),2]],clear:(x,z)=>{const u=(x-10)*C+(z+20)*S,v=-(x-10)*S+(z+20)*C;return u>-32&&u<44&&v>-24&&v<30||u>14&&u<41&&v>-46&&v<2||u>-20&&u<16&&v>-41&&v<=-24||u>-75&&u<-40&&v>-12&&v<25},
  about:['Plan, roofs and ground come from the official 3D survey of today. Timber, windows, gables, chimneys and gardens are drawn by hand after photographs and the aerial picture. The main court, the garden front with its arches and the great gable were compared with photographs. The outer fronts, the side to the lake and the low western courts are estimated after the same pattern. The patterns of the chimneys are simplified. The inside is not shown.','Grundriss, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Fachwerk, Fenster, Giebel, Schornsteine und Gärten sind von Hand nach Fotografien und dem Luftbild gezeichnet. Ehrenhof, Gartenseite mit den Bögen und der große Giebel wurden mit Fotografien verglichen. Außenseiten, Seeseite und die niedrigen Höfe im Westen sind nach demselben Muster geschätzt. Die Muster der Schornsteine sind vereinfacht. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The country house of the last crown prince, built from 1913 to 1917.','Das Landhaus des letzten Kronprinzen, gebaut von 1913 bis 1917.']]],
  home:[[2,4,-22],168,35,95],
  sights:[[['Great gable and star','Großer Giebel und Stern'],[...P(-12.6,-4)].flatMap((q,i)=>i?[6,q]:[q]),205,9,23],[['Garden front','Gartenseite'],[...P(27,0)].flatMap((q,i)=>i?[6,q]:[q]),30,10,36],[['Bay and chimneys','Erker und Schornsteine'],[...P(14,-18)].flatMap((q,i)=>i?[7,q]:[q]),85,10,32],[['West wing','Westflügel'],[...P(-30,2)].flatMap((q,i)=>i?[6,q]:[q]),140,10,34],[['Side to the lake','Seeseite'],[...P(-14,-35)].flatMap((q,i)=>i?[7,q]:[q]),20,12,52],[['From above','Von oben'],[4,4,-16],200,60,125]],
  story:[['The last palace of the Hohenzollern family was built from 1913 to 1917 for Crown Prince William and Crown Princess Cecilie. The family had to leave it in 1945.','Das letzte Schloss der Hohenzollern entstand von 1913 bis 1917 für Kronprinz Wilhelm und Kronprinzessin Cecilie. 1945 musste die Familie es verlassen.'],
    ['In the summer of 1945 Truman, Stalin and Churchill, later Attlee, met here and agreed on how to deal with the defeated Germany. The Potsdam Agreement was signed on 2 August 1945.','Im Sommer 1945 trafen sich hier Truman, Stalin und Churchill, später Attlee, und einigten sich über den Umgang mit dem besiegten Deutschland. Am 2. August 1945 wurde das Potsdamer Abkommen unterzeichnet.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/schloss-cecilienhof/']]
})
