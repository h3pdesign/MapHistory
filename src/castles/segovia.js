import {arc,ASHLAR,DARK,EARTH,frame,grow,IRON,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,BRICK,within} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {props} from './props.js'
import {southern} from './southern.js'

// The Alcázar of Segovia. Outlines of all parts from OpenStreetMap (ODbL). Heights and windows are measured in three photographs:
// the south side from afar at eye level with the outer wall, the north side from the Eresma, and the tower of Juan II straight on.
// Level 0 is the square before the moat.
const DITCH=[[24,50],[38,62],[52,45],[62,31],[69,19],[73,5],[66,-9],[55,-4],[52,8],[30,46]]
const ROCK=[[21,41],[27,52],[56,2],[60,-3],[45,-6],[35.6,-8],[8,-21.5],[-11,-28.3],[-25,-33],[-31,-33.5],[-46,-41],[-61,-45],[-62,-30],[-71,-13],[-68,-10],[-53,-15],[-44,-9],[-35,-1],[-22,6],[-22,18]]
const SQUARE=[[69,19],[73,5],[69,-3],[100,-8],[140,-20],[190,-22],[260,-30],[260,75],[190,80],[130,78],[80,84],[45,72],[38,62],[52,45],[62,31]]
const away=(ring,x,z)=>{let best=1e9;ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length],ex=c-a,ez=d-b,t=Math.max(0,Math.min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez)));best=Math.min(best,Math.hypot(a+ex*t-x,b+ez*t-z))});return best}
const soft=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
export function land(x,z,natural){
  if(Math.hypot(x-40,z-10)>330)return natural
  if(within(DITCH,x,z))return -26
  if(within(SQUARE,x,z))return -.1
  const inside=within(ROCK,x,z),r=inside?0:away(ROCK,x,z),q=away(SQUARE,x,z)
  // Steep rock below the walls, less steep to the south, where a second wall holds a strip of level ground.
  const south=soft((z-10)-(x+20)*.55,-4,8)*soft(-x,-30,0)+soft((z-10)-(x+20)*.55,-4,8)*(x>-30&&x<30?1:0),level=r<11&&south>.5&&x<24?-9.7:-13.5-Math.max(0,r-(south>.5?11:0))*1.05-Math.sin(x*.31)*Math.sin(z*.27)*1.6
  const rock=inside?-9.7:level,down=rock+(Math.min(natural,rock+4)-rock)*soft(r,14,46),deep=natural+(down-natural)*(1-soft(r,30,70))
  return q<34?deep+(-.1-deep)*(1-soft(q,1,34)):deep
}

export function build(k,ground){
  const {person,tree,rock,banner}=props(k,ground),{town}=southern(k,ground),{roll}=k,u=k.using
  const STONE='#dcbd9c',PALE='#e8d8b8',TOWER='#e3c6a4',ROOF='#7f8792',GREEN='#2f6457',m=mason(k,{stone:PALE,trim:PALE,roof:ROOF,metal:'#4a4640'}),{block,arch,ledge,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),pale=draw=>loose(PALE,PLAIN,draw),spot=(f,v,y,o=0)=>{const [x,z]=f.at(v,o);return [x,y,z]},pointAt=(f,v)=>f.at(v)
  const slate=draw=>u({ink:ROOF,kind:SLATE},draw)
  /** Windows of one wall: [along, sill, width, height, kind]. Kinds: 'rect', 'round', 'twin' (two round lights), 'gothic' (tracery), 'glass' (white bars). */
  const windows=(f,list)=>list.flatMap(([v,y,w=.95,h=1.8,kind='round'])=>{
    if(kind==='twin'){pale(()=>{for(const s of [-1,1])arch(f,v+s*(w/2+.08),y,y+h-w/2,w/2,.16,.06,6);block(f,v-w-.4,v+w+.4,y-.22,y,.16)});loose(PALE,PLAIN,()=>{const [x,z]=f.at(v,-.05);k.column(x,z,.09,y,y+h-w/2,{n:7})});return [-1,1].map(s=>[f.at(v+s*(w/2+.08)),y,'round',w,h,.5,'dark'])}
    if(kind==='gothic'){
      pale(()=>{const o=t=>[Math.cos(t),Math.sin(t)],n=7,R=w+.75,q=y+h*.6,p=(a,b,out)=>spot(f,v+a,b,out),side=s=>{let e=[s*R/2,y];for(let i=0;i<=n;i++){const [c,d]=o(i/n*Math.PI/3),g=[s*(-R/2+R*c),q+R*d];k.beam(p(...e,.05),p(...g,.05),.26,.22);e=g}};side(1);side(-1);block(f,v-w/2-.6,v+w/2+.6,y-.2,y,.2);for(const s of [-1,1])arch(f,v+s*w/4,y,q-.2,w/4-.07,.12,.03,6)
        const e=[[-w/2-.1,q-.1],[w/2+.1,q-.1]];for(let i=0;i<=6;i++){const [c,d]=o(i/6*Math.PI/3);e.push([-w/2+w*c,q+w*d])}for(let i=5;i>=0;i--){const [c,d]=o(i/6*Math.PI/3);e.push([w/2-w*c,q+w*d])}const ring=(a,b,r)=>Array.from({length:8},(_,i)=>[a+Math.cos(i*.785)*r,b+Math.sin(i*.785)*r]);k.plate(f.frame(v,-.12),e,[ring(0,q+w*.42,w*.09),...[0,1,2,3,4].map(i=>ring(Math.sin(i*1.2566)*w*.17,q+w*.42+Math.cos(i*1.2566)*w*.17,w*.055))],.12);const [x,z]=f.at(v,-.1);k.column(x,z,.09,y,q,{n:7})})
      return [[f.at(v),y,'pointed',w,h,.55,'dark']]}
    if(kind==='glass'){pale(()=>{arch(f,v,y,y+h-w/2,w/2,.26,.05,9)});loose('#eef0ec',PLAIN,()=>{for(const s of [-.33,0,.33])block(f,v+s*w-.03,v+s*w+.03,y,y+h-w*.2,-.28,-.31);for(const s of [.24,.62])block(f,v-w/2,v+w/2,y+h*s-.03,y+h*s+.03,-.28,-.31)});return [[f.at(v),y,'round',w,h,.36,'pane']]}
    pale(()=>{if(kind==='round')arch(f,v,y,y+h-w/2,w/2,.17,.05,6);else{block(f,v-w/2-.16,v-w/2,y,y+h+.16,.05);block(f,v+w/2,v+w/2+.16,y,y+h+.16,.05);block(f,v-w/2,v+w/2,y+h,y+h+.16,.05)}block(f,v-w/2-.24,v+w/2+.24,y-.18,y,.13)})
    return [[f.at(v),y,kind,w,h,.42,w<.7?'dark':'pane']]
  })
  const balcony=(f,v,w,y,deep=1.1)=>{loose('#a2937d',PLAIN,()=>{block(f,v-w/2,v+w/2,y-.22,y,deep);for(let i=0;i<4;i++){const c=v-w/2+.3+i*(w-.6)/3;for(let j=0;j<3;j++)block(f,c-.16,c+.16,y-1.3+j*.36,y-.9+j*.36,deep*(j+1)/3.2)}});loose('#3a3733',IRON,()=>{const q=(a,b,o)=>spot(f,v+a,y+b,o);for(const b of [.1,1]){k.beam(q(-w/2,b,deep-.05),q(w/2,b,deep-.05),.05);for(const s of [-1,1])k.beam(q(s*w/2,b,0),q(s*w/2,b,deep-.05),.05)}for(let i=0;i<=w/.2;i++)k.beam(q(-w/2+i*.2,.1,deep-.05),q(-w/2+i*.2,1,deep-.05),.028)})}
  /** A cone of slate with a wider foot, small dormers, a ball and a cross. */
  const cap=(x,z,r,y0,y1,{dormers=0,turn=0,n=28,cross=true}={})=>{
    slate(()=>{const h=y1-y0;for(const [a,b,c,d] of [[1.13,.93,0,.075],[.93,.76,.075,.2],[.76,0,.2,1]])k.cone(x,z,r*a,r*b,y0+h*c,y0+h*d,n)})
    loose('#4a4d52',IRON,()=>{k.cone(x,z,.07,.05,y1-.5,y1+1.9,6);k.cone(x,z,.05,.26,y1,y1+.26,8);k.cone(x,z,.26,.05,y1+.26,y1+.52,8);if(cross){k.beam([x-.45,y1+1.35,z],[x+.45,y1+1.35,z],.06);k.beam([x,y1+1.35,z-.45],[x,y1+1.35,z+.45],.06);k.beam([x-.3,y1+1.7,z],[x+.3,y1+1.7,z],.05)}})
    for(let i=0;i<dormers;i++){const t=turn+i*360/dormers,a=t/57.2958,h=y0+(y1-y0)*.27,d=r*.76*.88+.28;lucarne(x+Math.sin(a)*d,z-Math.cos(a)*d,t,h,.62,.95)}
  }
  /** A small dormer of slate with a green shutter: the middle of its front, the direction it looks to. */
  const lucarne=(x,z,turn,y,w=.95,h=1.15,deep=1.5)=>{
    const a=turn/57.2958,d=[Math.sin(a),-Math.cos(a)],g=frame(x-d[0]*deep/2,z-d[1]*deep/2,turn),f=face([x-d[1]*w/2*-1*-1,z+d[0]*w/2],[x+d[1]*w/2*-1*-1,z-d[0]*w/2])
    loose(ROOF,SLATE,()=>{k.box(g,deep,w+.2,y-.5,y+h);k.roof(g,deep+.3,w+.2,y+h,w*.38,{over:.16,hip:.3})})
    loose(GREEN,PLAIN,()=>{const p=(s,b)=>[x+d[0]*.02-d[1]*s,b,z+d[1]*.02+d[0]*s];k.quad(p(w/2,y),p(-w/2,y),p(-w/2,y+h-.08),p(w/2,y+h-.08));k.quad(p(-w/2,y),p(w/2,y),p(w/2,y+h-.08),p(-w/2,y+h-.08))})
  }
  /** A gabled roof between two eaves, each [end, end], with its own slope of dormers: [share along, side 0 or 1]. */
  const roof=(e0,e1,y,top,{dormers=[],size=.95,at=.16,ridge}={})=>{
    const mid=i=>ridge?ridge[i]:[(e0[i][0]+e1[i][0])/2,(e0[i][1]+e1[i][1])/2],[ra,rb]=[mid(0),mid(1)];u({loose:true},()=>m.saddle(e0[0],e1[0],e0[1],e1[1],ra,rb,y,top,{ink:ROOF,kind:SLATE,over:.35,seams:0}))
    loose('#a9afb6',PLAIN,()=>k.beam([ra[0],top+.1,ra[1]],[rb[0],top+.1,rb[1]],.24,.16))
    for(const [t,s] of dormers){const e=s?e1:e0,p=[e[0][0]+(e[1][0]-e[0][0])*t,e[0][1]+(e[1][1]-e[0][1])*t],r=[ra[0]+(rb[0]-ra[0])*t,ra[1]+(rb[1]-ra[1])*t],q=[p[0]+(r[0]-p[0])*at,p[1]+(r[1]-p[1])*at],turn=Math.atan2(p[0]-r[0],-(p[1]-r[1]))*57.2958;lucarne(q[0],q[1],turn,y+(top-y)*at-.05,size,1.15,2.1)}
    return [ra,rb]
  }
  /** A stepped gable of stone across a roof between two points of the eaves. */
  const steps=(a,b,y,top,{n=13,thick=.7,rise=.75}={})=>{const f=face(a,b),L=f.long;u({ink:STONE},()=>{const e=[[0,y-1],[L,y-1]];for(let i=0;i<n;i++){const h=y+(top-y)*(i+1)/n+rise,p=L-L/2*i/n,q=L-L/2*(i+1)/n;e.push([p,h],[Math.max(q,L/2+.4),h])}for(let i=n-1;i>=0;i--){const h=y+(top-y)*(i+1)/n+rise,p=L/2*i/n,q=L/2*(i+1)/n;e.push([Math.min(q,L/2-.4),h],[p,h])}k.plate(f.frame(L/2,0),e.map(([v,h])=>[v-L/2,h]),[],thick)});pale(()=>{for(let i=0;i<n;i++){const h=y+(top-y)*(i+1)/n+rise;for(const [p,q] of [[L/2*i/n,L/2*(i+1)/n],[L-L/2*(i+1)/n,L-L/2*i/n]])block(f,p-.06,q+.06,h,h+.16,thick/2+.12,-thick/2-.12)}})}
  const chimney=(x,z,y0,y1)=>loose('#b5674a',BRICK,()=>{const g=frame(x,z,28);k.box(g,1.1,.9,y0,y1);k.box(g,1.3,1.1,y1-.5,y1-.3);k.box(g,1.3,1.1,y1,y1+.2);k.box(g,.9,.7,y1+.2,y1+.6)})
  /** Merlons with small pointed caps on the edge of a wall. */
  const crest=(path,y,{closed=false,gap=.75,merlon=.7,high=1.05,breast=.35,thick=.5,from=0,to}={})=>{const L=to??k.lengthOf(path,closed);k.parapet(path,y,{closed,thick,breast,high,merlon,gap,loops:false,from,to:L,cope:'#a29884'});const n=Math.max(1,Math.round((L-from+gap)/(merlon+gap))),s=(L-from+gap)/n;loose('#a29884',PLAIN,()=>{for(let i=0;i<n;i++){const v=from+i*s+(s-gap)/2;k.band(path,v-.16,v+.16,-thick*.75,-thick*.25,y+breast+high+.1,y+breast+high+.5,{closed})}})}
  const round=(x,z,r,y0,y1,o={})=>k.solid(arc(x,z,r,0,360,32),y0,y1,o)

  const S=face([-21.4,17.4],[19.1,39.7]),N1=face([35.6,-7.4],[8,-20.7]),N2=face([8,-20.7],[-10.9,-27.5]),N3=face([-10.9,-27.5],[-25,-32.2]),W1=face([-44.5,-11.5],[-35.2,-1.9]),W2=face([-35.2,-1.9],[-16.6,8.7]),N0=face([43.5,-4.3],[35.6,-7.4])
  u({ink:STONE,kind:PLASTER},()=>{
    /* ---- Rock and base ---- */
    u({ink:'#c3a988',kind:EARTH},()=>k.solid([[22,38],[27,46],[54,1],[44,-3],[35,-6],[8,-19],[-10,-25.5],[-24,-30],[-31,-26],[-37,-21],[-29,-9],[-17,5],[-19,16]],-30,-.6,{out:0}))
    k.solid([[-4.9,13.3],[13,22.8],[19.2,11],[1,1.6]],-1,.02,{top:['#cfc3ad',PAVING]});k.solid([[-12.3,-11.6],[-17,-3.2],[-29.4,-9.8],[-39,-19.2],[-31,-22],[-25.5,-17.7]],-1,.02,{top:['#cfc3ad',PAVING]})

    /* ---- The wings ---- */
    named(['South wing','Südflügel'],['The long side above the Clamores holds rooms of the Artillery College, which Charles III founded here in 1764.','Die lange Seite über dem Clamores birgt Räume der Artillerieschule, die Karl III. hier 1764 gründete.'],()=>{
      const A=[2.6,5.9,13.8,20.2,25,32.3,42].map(v=>[v,6.9]),B=[2.3,5.7,12.4,20,33.6,42.5].map(v=>[v,.4]),C=[2,5.4,12.1].map(v=>[v,-4.6,.7,1.4,'rect']),D=[2,5.4,12.2,18,24.2,28.1,32.3,39.5,45.1].map(v=>[v,-7.6,.6,1.3,'rect'])
      const ring=[[-21.4,17.4],[19.1,39.7],[24.9,29.2],[-15.6,6.9]],w=face([-15.6,6.9],[-21.4,17.4])
      k.solid(ring,-13,12.5,{openings:[...windows(S,[...A,...B,...C,...D,[27.1,.2,.7,2,'twin']]),...windows(w,[[5,6.9],[5,.4]])]});pale(()=>{block(S,0,S.long,12.3,12.6,.25);for(const f of [S,w])block(f,f.long-.6,f.long,-9,12.3,.05)})
      const [ra]=roof([[-21.4,17.4],[19.1,39.7]],[[-15.6,6.9],[24.9,29.2]],12.5,19.3,{dormers:[6.3,12.3,18,23.9,30,35.6,40.7,44.6].map(v=>[v/46.2,0])});steps([6.4,32.7],[12.2,22.2],12.5,19.3);steps([-21.2,17.5],[-15.4,7],12.5,19.3,{rise:.4});chimney(9,26,16,21.6);chimney(12.5,28,16,21.6);chimney(-10,17.5,17,20.6)
    })
    named(['Halls of the kings','Säle der Könige'],['Behind these windows lie the Galley Hall, the Hall of the Pineapples and the Throne Hall. Their gilded ceilings burned in 1862 and were made again.','Hinter diesen Fenstern liegen der Galeerensaal, der Ananassaal und der Thronsaal. Ihre vergoldeten Decken verbrannten 1862 und wurden neu geschaffen.'],()=>{
      const up=(l,y=9.6)=>l.map(v=>[v,y,.6,1.5]),great=l=>l.map(v=>[v,-.1,1.35,2.7,'glass'])
      k.solid([[35.6,-7.4],[8,-20.7],[-2.5,.8],[1.1,2.1],[18.6,11.3],[25.1,14.1]],-16,12.5,{openings:windows(N1,[...up([3,9.5,16.4,25.6]),...great([3,16.8,26]),[9.2,-.1,1.6,3.6,'gothic'],[26,5.2,.6,1.4],[4,-9.6,.7,1.7],[14.7,-9.6,.7,1.7]])});balcony(N1,9.2,2.9,-.2)
      k.solid([[8,-20.7],[-10.9,-27.5],[-17.5,-14.2],[-12.5,-11.9],[-17,-3.5],[-9.9,-3.4],[-2.5,.8]],-16,12.5,{openings:windows(N2,[...up([7.6,12.6]),[3.3,.2,.55,2,'twin'],[7.6,-.1,1.7,3.7,'gothic'],[12.2,-.1,1.7,3.7,'gothic'],[16.1,.2,.55,2,'twin'],[13.2,-9.6,.7,1.7]])});balcony(N2,9.9,7.6,-.2)
      k.solid([[-15.6,6.9],[-4.7,12.9],[1.1,2.1],[-9.9,-3.4]],-6,12.5)
      pale(()=>{for(const f of [N1,N2]){block(f,0,f.long,12.25,12.6,.25);block(f,0,f.long,-1.2,-1,.1)}});
      roof([[35.6,-7.4],[8,-20.7]],[[25.1,14.1],[-2.5,.8]],12.5,23,{at:.1,dormers:[4,9.5,14.5,19.5,24,28.6].map(v=>[v/30.6,0]).concat([[.35,1],[.62,1]])});roof([[8,-20.7],[-10.9,-27.5]],[[1.2,-6.7],[-17.5,-14.2]],12.5,21.3,{at:.13,dormers:[2.5,6,10,14,18].map(v=>[v/20,0])})
      steps([35.4,-7.4],[24.9,14.1],12.5,23,{n:17});steps([8,-20.7],[-2.5,.8],12.5,23,{n:17});steps([-10.9,-27.5],[-17.5,-14.2],12.5,21.3,{n:14});chimney(-1,-13,19,23.4)
      roof([[4.5,-5],[-6,14.6]],[[-7.5,-9.6],[-18.5,8]],12.5,19.3,{dormers:[[.5,0],[.63,0],[.76,0]],at:.25});roof([[24.4,2.6],[12.8,22.2]],[[34,9],[22.7,28.6]],12.4,17.6,{dormers:[[.4,0],[.7,0]],at:.2});k.solid([[22.6,28.6],[33.2,9.5],[23.5,4.5],[12.9,23.4]],-6,12.4)
    })
    named(['Glazed gallery','Verglaste Galerie'],['A lower wing with five large windows over the Eresma valley. The bedroom of the kings lay here.','Ein niedriger Flügel mit fünf großen Fenstern über dem Tal des Eresma. Hier lag das Schlafgemach der Könige.'],()=>{
      const p=[[-10.9,-27.5],[-25,-32.2],[-31.7,-20.8],[-17.5,-14.2]];k.solid(p,-14,6.5,{openings:windows(N3,[1.8,4.4,7,9.6,12.6].map(v=>[v,-1.1,1.75,2.5,'glass']))});pale(()=>{block(N3,0,N3.long,6.3,6.6,.35);block(N3,0,N3.long,-1.9,-1.7,.1);for(let i=0;i<24;i++)block(N3,.3+i*.61,.55+i*.61,6,6.3,.25)})
      roof([p[0],p[1]],[p[3],p[2]],6.5,14.4,{dormers:[[.3,0],[.75,0]],at:.16,ridge:[[-14.2,-20.8],[-23.2,-25]]});slate(()=>k.polygon([[-25.2,6.4,-32.4],[-31.9,6.4,-20.7],[-23.2,14.4,-25]].reverse()));slate(()=>k.polygon([[-25.2,6.4,-32.4],[-31.9,6.4,-20.7],[-23.2,14.4,-25]]))
      const q=[[-25,-30.4],[-31.4,-31.6],[-35.1,-22.4],[-28,-19]],f=facesOf(q);k.solid(q,-10,9.4,{openings:windows(f[0],[[3.2,5.2,.6,1.9,'twin'],[3.2,-2.9,1.1,2.4]])});u({loose:true},()=>m.hood(grow(q,.35),[[0,9.4],[3.4,12.8]],{ink:ROOF,seams:0,kind:SLATE}));lucarne(-28.3,-29.6,345,10.4)
    })
    named(['Western wing','Westflügel'],['The range between the Court of the Clock and the southern slope.','Der Trakt zwischen dem Uhrenhof und dem Südhang.'],()=>{
      k.solid([[-44.5,-11.5],[-35.2,-1.9],[-16.6,8.7],[-11.5,-.5],[-29.2,-10],[-38.9,-19.4]],-13,12.8,{openings:[...windows(W1,[[4,6.9],[9.5,6.9]]),...windows(W2,[[2.5,6.9],[6.6,6.9],[11,6.9],[15.2,6.9],[19.2,6.9],[9.5,.5],[2.5,-1.2,.6,1.4,'rect']])]});pale(()=>{for(const f of [W1,W2])block(f,0,f.long,12.6,12.9,.22)})
      roof([[-44.5,-11.5],[-35.2,-1.9]],[[-38.9,-19.4],[-29.2,-10]],12.8,17.4,{at:.2,dormers:[[.35,0],[.75,0]]});roof([[-35.2,-1.9],[-16.6,8.7]],[[-29.2,-10],[-11.5,-.5]],12.8,17.4,{at:.2,dormers:[[.1,0],[.35,0],[.62,0],[.87,0],[.3,1],[.6,1]]});steps([-16.8,8.6],[-11.7,-.6],12.8,17.4,{n:9})
    })
    /* ---- The courts ---- */
    named(['Court of arms','Waffenhof'],['Francisco de Mora, a pupil of Juan de Herrera, gave the court its granite arcades under Philip II.','Francisco de Mora, ein Schüler von Juan de Herrera, gab dem Hof unter Philipp II. seine Arkaden aus Granit.'],()=>{
      const c=[[-4.7,12.9],[12.8,22.2],[18.6,11.3],[1.1,2.1]],G='#d5cfc2';for(let i=0;i<4;i++){const f=face(c[(i+1)%4],c[i]),n=Math.round(f.long/3.4),e=f.long/n
        loose('#6b5d4c',PLASTER,()=>{for(let j=0;j<n;j++){const a=.45,b=e-.45,r=(b-a)/2;k.polygon([[a,0],[b,0],...Array.from({length:9},(_,q)=>[(a+b)/2+Math.cos(q/8*Math.PI)*r,3.1+Math.sin(q/8*Math.PI)*r])].map(([s,y])=>spot(f,j*e+s,y,.03)));k.polygon([[a,6.3],[b,6.3],[b,10.4],[a,10.4]].map(([s,y])=>spot(f,j*e+s,y,.03)))}})
        loose(G,PLAIN,()=>{for(let j=0;j<=n;j++){const v=Math.min(f.long-.4,Math.max(0,j*e-.4));block(f,v,v+.8,0,5.2,.3);block(f,v+.1,v+.7,5.9,11.2,.25);block(f,v-.08,v+.88,2.9,3.15,.4);block(f,v,v+.8,10.4,10.8,.35)}for(let j=0;j<n;j++)arch(f,(j+.5)*e,3.1,3.1,e/2-.45,.35,.25,8);block(f,0,f.long,5.2,5.9,.5);block(f,0,f.long,5.9,6.9,.2);block(f,0,f.long,10.8,12.3,.32)})}
      loose(G,PLAIN,()=>{k.cone(8,11.5,1.5,1.4,0,.7,12);k.cone(8,11.5,.2,.2,.7,2,8)})
    })

    /* ---- Tower of Juan II ---- */
    named(['Tower of Juan II','Turm Johanns II.'],['The great tower with its twelve turrets served as a state prison. King John II of Castile gave it its present shape in the 15th century. A stair of 152 steps leads to the top.','Der große Turm mit seinen zwölf Türmchen diente als Staatsgefängnis. König Johann II. von Kastilien gab ihm im 15. Jahrhundert seine Gestalt. 152 Stufen führen hinauf.'],()=>{
      const c=[[22.6,28.6],[31.3,33.4],[42,14.3],[33.2,9.5]],[s,e,n,w]=facesOf(c),win=(f,v,y,h=1.85,g=1.05)=>{loose('#4f4a42',IRON,()=>{for(let i=0;i<4;i++)block(f,v-g/2+.12+i*.27,v-g/2+.15+i*.27,y,y+h,.1);for(let i=0;i<5;i++)block(f,v-g/2,v+g/2,y+.2+i*.36,y+.23+i*.36,.1)});pale(()=>{block(f,v-g/2-.12,v+g/2+.12,y-.14,y,.1);block(f,v-g/2-.1,v+g/2+.1,y+h,y+h+.12,.08)});return [f.at(v),y,'rect',g,h,.6,'dark']}
      const three=f=>f.long>15?[5.6,10.8,16.1]:[f.long/2],o=[...three(e).map(v=>win(e,v,21.2)),win(e,11.2,14.9,1.6),win(e,16.6,14.9,1.6),win(e,11,5.6,1.3),...three(w).map(v=>win(w,v,21.2)),win(w,8,15),win(s,5,21.2),win(s,5,14.9),win(n,5,21.2),...windows(e,[[5.8,17.4,.45,1.9,'twin']])]
      u({ink:TOWER},()=>k.solid(c,-26,34.6,{openings:o}));loose('#ecd6c6',PLAIN,()=>{block(e,4.6,4.98,16.8,20.3,.03);block(e,6.6,7,16.8,20.3,.03);block(e,4.6,7,20,20.5,.03);arch(e,5.8,19.2,19.2,.75,.22,.05,8)})
      pale(()=>{for(const f of [s,e,n,w]){for(const y of [21,13.8]){block(f,-.05,f.long+.05,y,y+.16,.12);for(let i=0;i<f.long/.42;i++)block(f,i*.42,i*.42+.2,y-.12,y,.1)}for(const a of [0,f.long-.55])block(f,a,a+.55,0,29,.03);block(f,10.9*(f.long>15?1:0),(f.long>15?11.2:0),5,13.8,.02)}})
      // Walk and merlons on rounded corbels between the turrets.
      const big=grow(c,.75);u({ink:TOWER,kind:ASHLAR},()=>{k.solid(big,34.55,34.9,{top:['#c9b795',PAVING]});k.parapet(big,34.85,{thick:.5,breast:1.25,high:.95,merlon:1.1,gap:.95,loops:false,cope:PALE})});loose('#d6c5a8',PLAIN,()=>{for(const f of [s,e,n,w])for(let i=0;i<f.long/.62-.5;i++)for(let j=0;j<3;j++)block(f,i*.62+.18,i*.62+.46,33.55+j*.35,33.9+j*.35,.25*(j+1))})
      // The oriels of the guards: long hoods over the windows, the middle one with the lion of León.
      const oriel=(f,v,tall)=>loose('#e0cfb0',PLAIN,()=>{const w=tall?1:.72;block(f,v-w,v+w,24.4,24.8,.85);for(let i=0;i<4;i++)block(f,v-w*(1-i*.16),v+w*(1-i*.16),24.4-(i+1)*.22,24.4-i*.22,.75-i*.18);block(f,v-w*.82,v+w*.82,24.8,tall?28.2:27.3,.8);block(f,v-w,v+w,tall?28.2:27.3,tall?28.5:27.6,.95);if(tall){block(f,v-w*.6,v+w*.6,28.5,29.6,.6);const [x,z]=f.at(v,.4);k.cone(x,z,.4,.3,29.6,30.6,8);k.box(f.frame(v,.45),.5,1,30.5,31.4)}else{for(const q of [-w,0,w]){const [x,z]=f.at(v+q*.85,.6);k.cone(x,z,.13,0,27.6,28.4+(q?0:1.1),6)}}for(const q of [-w-.1,w-.1])block(f,v+q,v+q+.2,23.9,28.4,.5);loose('#3a3028',DARK,()=>block(f,v-.07,v+.07,25.6,26.4,.82))})
      for(const f of [e,w])three(f).forEach((v,i)=>oriel(f,v,i===1));oriel(s,5,true);oriel(n,5,true)
      for(const [f,list] of [[e,[1.5,7.9,13.9,20.4]],[w,[1.5,7.9,13.9,20.4]],[s,[1.7,8.1]],[n,[1.7,8.1]]])for(const v of list){
        const [x,z]=f.at(v,.75);u({ink:'#dccab0',kind:ASHLAR},()=>{for(let i=0;i<6;i++)k.cone(x,z,.25+i*.2,.3+i*.2+.12,27.5+i*.27,27.77+i*.27,14);round(x,z,1.4,29.1,37.4);k.cone(x,z,1.4,1.62,37.2,37.6,20)})
        loose('#dccab0',PLAIN,()=>{k.cone(x,z,1.5,1.55,29,29.25,20);for(let r=0;r<3;r++)for(let i=0;i<14;i++){const a=(i+r*.5)/14*6.2832,q=1.58,p=(d,y,o)=>[x+Math.sin(a+d)*(q+o),y,z-Math.cos(a+d)*(q+o)];k.polygon([p(.21,38.05+r*.5,.02),p(-.21,38.05+r*.5,.02),p(-.2,37.8+r*.5,.1),p(0,37.55+r*.5,.14),p(.2,37.8+r*.5,.1)].reverse())}for(let i=0;i<16;i++){const g=side(x,z,1.42,i*22.5,.25);block(g,.02,.23,37.15,37.55,.18)}})
        u({ink:'#b5a893',kind:ASHLAR},()=>round(x,z,1.6,37.55,39.4));loose('#55504a',IRON,()=>k.beam([x,39.3,z],[x,42.6,z],.05))}
      const [bx,bz]=e.at(10.8,-1);banner(bx,bz,35,{h:8,wide:2.2,high:1.4,ink:'#c8252c',mark:'band',markInk:'#f1bf2c'});loose('#c8b48e',ASHLAR,()=>k.box(frame(...w.at(6,-3),-29),4,3,34.8,38))
    })

    /* ---- Outer towers and gate ---- */
    const front=(x,z,y0)=>{
      round(x,z,2.9,y0,8.3,{openings:[[side(x,z,2.9,110,1).at(.5),4.7,'rect',.5,1.5,.5,'dark']]});for(let i=0;i<22;i++){const f=side(x,z,2.86,i*360/22,.8);loose(PALE,PLAIN,()=>{block(f,.24,.56,7.5,7.9,.12);block(f,.24,.56,7.9,8.3,.24)})}
      u({ink:PALE,kind:ASHLAR},()=>round(x,z,3.15,8.28,12.3));pale(()=>{k.band(arc(x,z,3.15,0,360,32),0,19.8,-.05,.14,11.95,12.3);k.band(arc(x,z,3.15,0,360,32),0,19.8,-.05,.1,8.28,8.5)})
      for(const b of [20,75,130,185,240,300]){const f=side(x,z,3.13,b,1.4);loose('#33413c',DARK,()=>block(f,.35,1.05,9.6,11.1,.05));pale(()=>{block(f,.2,1.2,9.42,9.6,.14);block(f,.2,1.2,11.1,11.25,.1)})}
      cap(x,z,3.15,12.3,22.6,{dormers:4,turn:20})
      const f=side(x,z,2.88,130,2.2);loose('#33413c',DARK,()=>block(f,.7,1.5,4.6,6.3,.06));loose('#3a3733',IRON,()=>{for(let i=0;i<=8;i++)block(f,.4+i*.17,.43+i*.17,4.5,5.4,.5,.46);block(f,.4,1.8,5.38,5.44,.52,-.1);block(f,.4,1.8,4.42,4.5,.52,-.1)})
    }
    u({kind:RUBBLE},()=>named(['Outer wall and gate','Vormauer und Tor'],['A stone bridge with a drawbridge at its end crosses the moat, which is cut some 26 metres deep into the rock.','Eine Steinbrücke mit einer Zugbrücke am Ende quert den rund 26 Meter tief in den Fels geschlagenen Graben.'],()=>{
      front(26.6,49.3,-26);front(57.2,-.4,-26)
      const E=face([28.2,47],[55.4,2]),G=face([22.4,44.8],[27.6,46.6]),v=E.long*.665;k.solid([[23.5,44],[28.2,47],[55.4,2],[46.5,-3.4],[42,14.5],[31.3,33.4]],-26,1,{top:['#cbb999',PAVING]})
      const rim=(a,b,y1)=>{const p=[E.at(a,-1.3),E.at(a),E.at(b),E.at(b,-1.3)];return k.solid(p,.95,y1)}
      rim(0,v-1.7,4.4);rim(v+1.7,E.long,4.4);rim(v-1.75,v+1.75,5);loose('#a99c86',PLAIN,()=>{for(const [a,b,y] of [[0,v-1.7,4.4],[v+1.7,E.long,4.4]]){const p=(u_,o,y)=>spot(E,u_,y,o);const q=[[.2,y],[.12,y+.45],[-.35,y+.75],[-.95,y+.75],[-1.4,y+.45],[-1.5,y]];for(let i=0;i<5;i++)k.quad(p(a,...q[i]),p(b,...q[i]),p(b,...q[i+1]),p(a,...q[i+1]))}})
      const T=E.part(v-1.6,v+1.6,.01);pale(()=>{block(T,-.5,3.7,4.9,5.3,.35);for(const s of [.2,3])block(T,s-.35,s+.35,-.6,4.9,.12);arch(T,1.6,0,1.9,1.15,.45,.14,10)});loose('#2a221b',DARK,()=>k.polygon([[.45,0],[2.75,0],...Array.from({length:9},(_,i)=>[1.6+Math.cos(i/8*Math.PI)*1.15,1.9+Math.sin(i/8*Math.PI)*1.15])].map(([a,b])=>spot(T,a,b,.04))))
      for(const [x,z] of [[36,34],[45,19.9],[48.4,14.2]]){round(x,z,1.3,-8,4.9);k.cone(x,z,.15,1.3,-10.2,-8,20);pale(()=>k.band(arc(x,z,1.3,0,360,20),0,8.1,-.05,.12,4.7,4.95))}
      // The bridge over the moat.
      const B=face(E.at(v,0),[62.5,26]);u({ink:'#cdb795',kind:ASHLAR},()=>{const r=3.6,L=B.long,e=[[-L/2,-26]];for(const c of [-L/2+5.2,L/2-5]){e.push([c-r,-26]);for(let i=0;i<=8;i++)e.push([c-Math.cos(i/8*Math.PI)*r,-5.5+Math.sin(i/8*Math.PI)*r]);e.push([c+r,-26])}k.plate(B.frame(L/2,0),[...e,[L/2,-26],[L/2,-.05],[-L/2+3.2,-.05],[-L/2+3.2,-3],[-L/2,-3]],[],4.2)});loose('#8a6a4a',WOOD,()=>k.box(B.frame(1.7,0),3.6,3,-.3,.02));for(const o of [-1.95,1.95])loose('#c9bb9f',PLAIN,()=>{const p=B.part(3.2,B.long,o);block(p,0,p.long,-.05,.85,.18,-.18);block(p,0,p.long,.85,1.02,.26,-.26)})
    }))
    named(['Tower of Alfonso X','Turm Alfons’ X.'],['An eight-sided tower with a steep roof of slate. Philip II liked such roofs from his travels in the north, and slaters came from Flanders. Legend says King Alfonso the Wise watched the stars here.','Ein achteckiger Turm mit steilem Schieferdach. Philipp II. kannte solche Dächer von seinen Reisen im Norden und holte Schieferdecker aus Flandern. Der Sage nach beobachtete König Alfons der Weise hier die Sterne.'],()=>{
      const o=[[37.6,4.5],[41.4,3.2],[43.1,-.4],[41.8,-4.1],[38.2,-5.9],[34.4,-4.6],[32.7,-1],[34,2.8]],[x,z]=[37.9,-.7];u({ink:TOWER},()=>k.solid(o,-8,19));pale(()=>{k.band(o,0,k.lengthOf(o),-.05,.35,18.7,19.1);for(const f of facesOf(o)){block(f,0,.4,12,18.7,.04);block(f,f.long-.4,f.long,12,18.7,.04)}})
      slate(()=>{const r=(q,y)=>o.map(([a,b])=>[x+(a-x)*q,y,z+(b-z)*q]);for(const [a,b,c,d] of [[1.12,.9,19,20.2],[.9,.004,20.2,31.2]]){const A=r(a,c),B=r(b,d);A.forEach((p,i)=>{const j=(i+1)%8;k.quad(p,A[j],B[j],B[i])});k.polygon([...B]);k.polygon([...A].reverse())}});for(const f of [1,3,5,7]){const g=facesOf(o)[f],[a,b]=g.at(g.long/2,-1.55);lucarne(a,b,g.turn,22,.7,1)}
      loose('#4a4d52',IRON,()=>{k.cone(x,z,.09,.05,30.6,33.4,6);k.cone(x,z,.06,.32,31.2,31.5,8);k.cone(x,z,.32,.06,31.5,31.8,8);k.beam([x-.6,32.8,z],[x+.6,32.8,z],.07);k.beam([x,32.8,z-.6],[x,32.8,z+.6],.07)})
      round(44.9,-3.6,1.75,-18,16.6,{openings:[[side(44.9,-3.6,1.75,340,1).at(.5),14.8,'rect',.24,.9,.4,'dark']]});for(const b of [330,20,70])loose('#33413c',DARK,()=>block(side(44.9,-3.6,1.74,b,.9),.2,.7,15,16.1,.04));pale(()=>k.band(arc(44.9,-3.6,1.75,0,360,24),0,10.9,-.05,.12,14.3,14.45));cap(44.9,-3.6,1.75,16.6,23.8,{cross:false})
      const q=[[43.5,-4.3],[35.6,-7.4],[28.6,7],[40.5,13.2],[44.2,-2]];k.solid(q,-16,10,{openings:windows(N0,[[4.4,-.1,1.35,2.7,'glass'],[4.4,5,.9,.9,'rect']])});crest([[43.5,-4.3],[35.6,-7.4]],10,{});
      loose(PALE,PLAIN,()=>{for(let i=0;i<13;i++)block(N0,.3+i*.62,.6+i*.62,9.4,10,.3)});u({loose:true},()=>m.hood([[41.5,3],[40.4,13.2],[33.4,9.4],[34.2,3.5]],[[0,12],[2.6,15]],{ink:ROOF,seams:0,kind:SLATE}));k.solid([[41.5,3.2],[40.4,13],[33.4,9.3],[34.4,3.3]],0,12.05,{openings:[]})
    })
    named(['South-east tower','Südostturm'],['A round tower of rubble at the corner of the moat. The small house on the rock beside it guards the way down.','Ein runder Turm aus Bruchstein an der Ecke des Grabens.'],()=>{
      const [x,z]=[18.7,39.4];round(x,z,3,-14,12.4,{openings:[...[150,178].map(b=>[side(x,z,3,b,1).at(.5),5.2,'round',.42,1.5,.5,'dark'])]});u({ink:TOWER,kind:PLASTER},()=>round(x,z,3.1,12.38,16.8));pale(()=>k.band(arc(x,z,3.1,0,360,32),0,19.4,-.05,.15,16.5,16.85));cap(x,z,3.1,16.8,28,{dormers:4,turn:45})
      const q=[[20.6,37],[18.8,40.2],[22.6,45],[27.5,46],[30.5,33.4],[24.9,29.4]],f=facesOf([[19.6,40.6],[23.4,45.6],[28.6,36],[24.9,30]]);k.solid(q,-26,5);u({ink:TOWER},()=>k.solid([[19.6,40.6],[23.2,43.4],[27.6,35.4],[24.6,30]],4.9,12.6,{openings:windows(face([19.6,40.6],[23.2,43.4]),[[2.5,8.4,.9,1.6,'rect']])}));u({loose:true},()=>m.hood([[19.4,40.8],[23.3,43.8],[27.9,35.5],[24.5,29.8]],[[0,12.6],[2.2,16.4]],{ink:ROOF,seams:0,kind:SLATE}))
    })

    /* ---- Keep and terrace ---- */
    named(['Keep','Bergfried'],['The oldest residential tower, from the 12th and 13th century. The hall inside later showed the weapons of knights. Its round stair tower ends in the tallest slate cone.','Der älteste Wohnturm, aus dem 12. und 13. Jahrhundert. Im Saal darin standen später Ritterrüstungen. Sein runder Turm endet im höchsten Schieferkegel.'],()=>{
      const c=[[-40.8,-35],[-53.3,-17.4],[-43.9,-10.9],[-31.3,-28.3]],[w,s,e,n]=facesOf(c),two=v=>[v,6.4,.7,2.1,'twin']
      k.solid(c,-14,18.8,{openings:[...windows(s,[[5.7,9.6,.7,2.1,'twin'],[5.7,.8,.75,2.4,'twin'],[4,16.8,.45,1],[7.4,16.8,.45,1]]),...windows(n,[[5.5,7,.7,2.2,'twin'],[4.2,16.7,.45,1],[7,16.7,.45,1],[5.5,-2.2,.7,2,'twin']]),...windows(w,[[3.4,6.6,.7,2.2,'twin'],[18.3,6.6,.7,2.2,'twin'],[3.4,16.4,.5,1.2],[18.3,16.4,.5,1.2]]),...windows(e,[[2,7],[19,7],[2,1.5],[19,1.5]])]});pale(()=>{for(const f of [w,s,e,n])block(f,0,f.long,18.5,18.85,.25)})
      // Half round below, with a bell-shaped cone on top.
      const [x,z]=[-46.9,-25.6];round(x,z,5.55,-14,25.6,{openings:[[side(x,z,5.55,262,1).at(.5),21.8,'round',.7,1.7,.5,'dark']]});for(const b of [205,235,265,295,325,355])loose('#33302b',DARK,()=>{const f=side(x,z,5.53,b,1.4);k.polygon([[-.35,21.7],[.35,21.7],...Array.from({length:7},(_,i)=>[Math.cos(i/6*Math.PI)*.35,23+Math.sin(i/6*Math.PI)*.35])].map(([a,y])=>spot(f,.7+a,y,.05)))});for(const b of [235,280,325])loose('#33302b',DARK,()=>{const f=side(x,z,5.55,b,1);block(f,.44,.56,6.6,7.9,.03);block(f,.32,.68,6.4,6.75,.03)})
      pale(()=>{k.band(arc(x,z,5.55,0,360,40),0,34.8,-.05,.4,25.4,25.75);for(let i=0;i<44;i++)block(side(x,z,5.53,i*360/44,.4),.05,.33,25,25.4,.3)});cap(x,z,5.75,25.7,37.6,{dormers:6,turn:25,n:36})
      const R=[[-44.7,-30],[-49.3,-23.5]];slate(()=>{const e_=[[...c[0]],[...c[1]],[...c[2]],[...c[3]]].map(([a,b])=>[a+(a+42.3)*.03,18.8,b+(b+22.9)*.03]),r=[[-39,25,-27.2],[-45.6,25,-17.9]];k.quad(e_[0],e_[1],r[1],r[0]);k.polygon([e_[1],e_[2],r[1]]);k.quad(e_[2],e_[3],r[0],r[1]);k.polygon([e_[3],e_[0],r[0]]);k.polygon([...e_].reverse())})
      // The front to the court with a sundial.
      const f=e.part(6.6,15.2,0),q=[f.at(0,-3),f.at(0,3.2),f.at(f.long,3.2),f.at(f.long,-3)],g=face(q[1],q[2]);u({ink:TOWER},()=>k.solid(q,-1,16.6,{openings:windows(g,[[2.7,12.6,.9,1.5,'rect'],[5.9,12.6,.9,1.5,'rect'],[2.7,9.3,.8,.9,'rect'],[5.9,9.3,.8,.9,'rect'],[2.7,5,.9,1.6,'rect'],[5.9,5,.9,1.6,'rect'],[4.3,0,1.8,3.1]])}));loose('#efe6d0',PLAIN,()=>block(g,3.5,5.1,12.2,14.6,.06));pale(()=>block(g,0,g.long,16.3,16.65,.25))
      const y=[g.at(0,.3),g.at(g.long,.3),[g.at(g.long/2,-3.2),g.at(g.long/2,-9)]].flat(0);slate(()=>{const a=[...g.at(-.3,.35)],b=[...g.at(g.long+.3,.35)],r0=y[2][0],r1=y[2][1],A=g.at(-.3,-7),B=g.at(g.long+.3,-7),P=([i,j],h)=>[i,h,j];k.polygon([P(a,16.6),P(b,16.6),P(r0,22)]);k.quad(P(b,16.6),P(B,16.6),P(r1,22),P(r0,22));k.quad(P(A,16.6),P(a,16.6),P(r0,22),P(r1,22))});{const [a,b]=g.at(g.long/2,-.9);lucarne(a,b,g.turn,18.2,.9,1.1)}
      for(const [a,b] of [[-32.2,-28.3],[-40.7,-34.2],[-44.1,-11.7],[-52.4,-17.6]]){u({ink:TOWER,kind:ASHLAR},()=>{k.cone(a,b,.9,1.42,1.2,3.2,18);round(a,b,1.42,3.1,21.6)});loose(TOWER,ASHLAR,()=>{const t=Math.atan2(a+42.3,-(b+22.9))*57.2958;k.box(frame(a-Math.sin(t/57.3)*.2,b+Math.cos(t/57.3)*.2,t),1.5,1.3,-14,1.8)});loose('#33302b',DARK,()=>{for(let i=0;i<8;i++){const f=side(a,b,1.41,i*45,.6);block(f,.13,.47,19.6,20.7,.04);if(i%2)block(f,.13,.47,15.4,16.5,.04)}});pale(()=>k.band(arc(a,b,1.42,0,360,20),0,8.8,-.05,.18,21.3,21.65));cap(a,b,1.5,21.6,28.6,{cross:false,n:20})}
    })
    named(['Western terrace','Westterrasse'],['The rock ends like the bow of a ship above the meeting of the rivers Eresma and Clamores.','Der Fels endet wie der Bug eines Schiffes über dem Zusammenfluss von Eresma und Clamores.'],()=>{
      const t=[[-31,-30.5],[-42.2,-37.4],[-46.1,-38.8],[-59.9,-43.4],[-61.2,-42.2],[-59.9,-29.4],[-56.5,-19.6],[-52.5,-16.5],[-43,-22]];k.solid(t,-26,-3,{out:1,top:['#cdbfa4',PAVING]});crest([[-31.2,-31],[-42.2,-37.4],[-46.1,-38.8],[-59.9,-43.4]].map(([a,b])=>[a,b]),-3.02,{});crest([[-61.2,-42.2],[-59.9,-29.4],[-56.5,-19.6]],-3.02,{})
      round(-61.2,-43.6,1.15,-20,3);cap(-61.2,-43.6,1.15,3,8.4,{cross:false,n:16});loose('#33302b',DARK,()=>{for(const b of [250,300,350])block(side(-61.2,-43.6,1.14,b,.6),.2,.4,1,1.9,.04)})
      const a=[-57,-20],b=[-69.4,-12.8];k.solid([[-57.4,-21.5],[-70,-14],[-69,-11.6],[-55.6,-18.6]],-28,-11.6);crest([a,b].map(([x,z])=>[x-.7,z-1]),-11.62,{});round(-69.6,-12.3,1.35,-30,-7);cap(-69.6,-12.3,1.35,-7,-.8,{cross:false,n:16})
      // The low wall along the southern slope with its small turrets.
      const w=[[-54,-8],[-40,3],[-27,16],[-24,24],[16,46.5]];k.band(w,0,k.lengthOf(w,false),0,1.1,-24,-9.6,{closed:false});crest(w.map(([x,z])=>[x-.5,z+.9]),-9.62,{});for(const [x,z] of [[-28.5,14],[4,41.4]]){round(x,z,1,-26,-7.4);cap(x,z,1,-7.4,-3.2,{cross:false,n:14})}
      const q=[[15.5,44],[18,51.5],[27,56.2],[31.5,49.5],[24,41]];k.solid(q,-27,-6.6,{});crest([q[0],q[1],q[2],q[3]],-6.62,{})
    })
  })

  /* ---- Around ---- */
  loose('#c4ae8c',RUBBLE,()=>{const p=[...DITCH.slice(1,7)].reverse();k.band(p,0,k.lengthOf(p,false),-1,3.4,-27.5,-.02,{closed:false});k.band(p,0,k.lengthOf(p,false),-.6,.4,-.1,.95,{closed:false,top:[PALE,PLAIN]})})
  loose('#d9cdb8',PAVING,()=>{k.lid([[62.5,29],[69,19],[72,10],[140,18],[196,24],[240,18],[240,36],[190,44],[140,40],[76,38],[60,46]],.03)});loose('#8f9b62',EARTH,()=>{k.lid([[78,12],[82,0],[140,-10],[190,-12],[186,8],[140,10]],.02);k.lid([[70,48],[140,44],[180,50],[180,68],[130,70],[82,76],[56,64]],.02)})
  town(HOUSES,{near:330,base:(x,z)=>ground(x,z),walls:['#dcc39a','#e4d3b2','#d3b48c','#cfae86','#e6dac2'],tiles:'#c39b7c',floor:3.1,step:3.4})
  for(const [x,z] of [[84,4],[96,-1],[112,-4],[128,-3],[146,-6],[165,-2],[180,-4],[88,8],[120,6],[70,58],[86,54],[104,60],[122,56],[140,62],[158,58],[80,66],[112,68]])tree(x,z,{y:-.1,h:9+roll()*8,kind:['fir','round','round'][Math.floor(roll()*3)],ink:['#4f6240','#61724a','#6f7c4c'][Math.floor(roll()*3)]})
  // Woods on the slopes and poplars by the rivers.
  let n=0;for(let i=0;i<5200&&n<1350;i++){const x=-330+roll()*620,z=-300+roll()*600,y=ground(x,z);if(y>-9||y<-75)continue;const d=away(ROCK,x,z);if(within(ROCK,x,z)||d<7||within(DITCH,x,z))continue;const e=Math.abs(ground(x+4,z)-y)+Math.abs(ground(x,z+4)-y);if(d>160&&(e<1.2&&y>-45||roll()<.35))continue;n++;const low=y<-48&&roll()<.55;tree(x,z,{h:low?13+roll()*8:5+roll()*5,kind:low?'crown':roll()<.25?'cypress':'round',ink:['#5b6d3f','#6b7a45','#4d6039','#8a8a48','#a19146'][Math.floor(roll()*5)]})}
  for(let i=0;i<80;i++){const a=roll()*6.28,b=ROCK[Math.floor(roll()*ROCK.length)],x=b[0]+Math.sin(a)*(2+roll()*7),z=b[1]-Math.cos(a)*(2+roll()*7);if(within(ROCK,x,z)||within(DITCH,x,z)||within(SQUARE,x,z))continue;rock(x,z,1+roll()*1.6,['#bfa684','#b0977a','#cbb491'][i%3])}
  for(let i=0;i<24;i++){const x=68+roll()*90,z=22+roll()*14;person(x,z,roll()*360,{y:.05,coat:['#3f5a78','#a44b3c','#d9d4c7','#54603f','#3b3b40'][i%5]})}
  for(const [x,z] of [[56,22.4],[59,24.2],[6,9],[9,15],[2,10],[-30,-15]])person(x,z,roll()*360,{y:.03,coat:'#7a3b34'})
}
const HOUSES='10 113 90 3 -16 -59 -10 -3 16;6 -133 -251 11 9 15 -18 -12 -9;4 -113 -250 8 6 6 -7 -8 -6;8 -83 -222 0 3 4 -1 1 -3 -3 -3 2 -6 -2 -3 -3 -1 -19 4 2 12 10 -2 1 3;4 -78 -248 5 7 5 -4 -3 -6;9 -55 -238 2 -38 -21 6 -15 8 11 12 14 -4 0 15;2 -25 -328 -8 0 -2 8 5 1;4 -56 -227 -1 -8 -9 5 3 6 3 1;9 -27 -207 -11 11 8 7 9 -14;9 -27 -214 -2 -6 -13 4 5 5;9 -35 -210 -9 9 6 5 9 -9;9 -44 -217 -8 9 8 7 9 -9;9 -45 -194 -8 8 13 12 8 -8;9 -21 -174 -11 -8 -8 8 12 8;9 -34 -140 2 6 7 -5 -5 -5;2 -28 -124 -3 -4 -15 8 2 3;9 -59 -155 9 10 8 -8 -4 -4 10 -9 -5 -5;9 -58 -205 -9 10 10 9 1 -2 3 2 7 -8;7 -79 -183 10 11 10 -8 -12 -10;6 -84 -212 6 10 10 -6 -6 -10;10 -79 -60 -11 1 0 12 7 0 0 -6 4 0;9 -20 -152 -10 8 5 5 10 -7;9 -12 -168 -9 -6 -7 8 7 5;9 -8 -204 -11 -9 -7 6 4 3 3 -3 9 7;9 -16 -181 5 3 7 -10 -6 -3;9 -5 -184 -4 7 4 3 8 1 7 -3 -3 -7;9 2 -206 -6 -4 -4 6 6 4;8 14 -207 -10 7 9 12 9 -7;6 17 -171 5 10 14 -9 -4 -8;4 18 -213 10 12 3 -3 -10 -12;9 7 -182 3 6 36 -14 -2 -6;9 52 -205 -6 2 4 10 6 -2;6 118 -211 3 7 15 -7 -4 -10 -11 7;9 100 -216 2 10 9 -3 -5 -10;9 77 -214 4 11 21 -2 -1 -8 -5 1 -3 -8;9 72 -201 -4 -7 -6 3 4 7;9 111 -209 7 -7 -3 -9 -5 2 -1 -2 -2 1 1 2 -3 1;9 115 -225 3 9 10 -7 -4 -7;9 122 -233 5 8 5 -2 -4 -9;9 128 -258 -7 4 8 12 6 -3 -3 -6 1 -6;9 16 -222 -7 -7 -5 5 7 7;9 10 -272 -6 -3 -10 17 5 4;9 -3 -250 -6 -3 -4 10 5 3;2 157 -220 -6 -10 -9 5 5 11;9 151 -246 4 10 6 -3 -5 -10;9 160 -253 6 12 8 -3 -5 -13;9 156 -249 5 10 5 -2 -5 -11;4 201 -151 13 -9 -4 -6 -13 9;9 232 -145 0 -6 -15 1 -1 -1 -10 5 5 10 9 -4 -1 -4;9 203 -43 -2 -6 -14 5 1 3 3 -1 1 3;9 235 40 8 -21 -22 -10 -10 0 3 21 5 -1 0 3;9 243 3 -1 -9 -6 0 -1 -7 -2 0 -2 -4 -6 2 2 7 -6 0 1 5 -3 0 -1 4;9 247 45 11 -20 -15 -6 -8 21;9 263 12 1 -4 -25 -3 -2 7 25 11 3 -10;9 242 -7 1 10 11 1 2 -20 -3 1 -1 -8 -11 1 1 11 4 0 0 4;9 276 -28 -3 0 -7 34 16 1 4 -22 -12 -1;9 254 4 12 2 7 -34 -18 -1 1 13;9 267 61 16 -25 -8 -3 -4 6 -8 -6 3 -5 -8 -3 -7 14 15 10 -5 9;9 270 15 -5 10 14 7 4 -10;9 283 22 -4 10 15 6 6 -9;9 299 12 -7 -1 -4 13 13 7 1 -4 -1 0 4 -8 -7 -3;9 299 30 -5 8 19 10 4 -9 -8 -5 4 -8 9 3 3 -12 -17 -3 -7 13 1 0 -1 4;7 292 8 32 6 1 -6 -4 -1 1 -7 -19 -4 -1 7 -9 -1;9 305 -65 -11 4 3 18 13 -3;9 329 11 25 5 1 -6 -12 -2 1 -6 -7 -1 1 -4 -11 -1 -3 18 5 1;9 345 40 0 -21 -14 -2 -3 20;7 311 85 -8 6 11 12 11 -5;9 315 78 17 -17 -17 -9 -9 9 3 4 -2 5;9 306 61 9 -9 -6 -3 -6 6 1 2 -1 1 -2 -1 -8 8 10 8 6 -8;9 304 54 5 -5 -12 -7 -8 10 2 1 -5 9 5 5 11 -11 -5 -3 2 -2;9 289 52 7 -9 -13 -7 -10 15 12 12 6 -10'

export const castle={
  id:'segovia',name:['Alcázar of Segovia','Alcázar von Segovia'],place:['Spain','Spanien'],spot:[-4.13252,40.95251],zero:974,dem:'segovia',usual:2026,seed:23,reach:110,
  soil:{uGrass:'#8c8f58',uDry:'#b3a473',uSoil:'#a98f6c',uRock:'#c0a581',uTree:'#4d5f39'},sun:[200,40],air:['#78a9dc','#e3e6e4'],haze:.00012,
  stages:[[2026,['Today','Heute'],['The castle as rebuilt after the fire of 1862, with the roofs of slate that Philip II had given it.','Die nach dem Brand von 1862 wiederhergestellte Burg mit den Schieferdächern, die ihr Philipp II. gegeben hatte.']]],
  home:[[-4,4,-4],318,10,150],cover:[[-6,3,-6],312,8,132],mini:{view:[[-4,4,4],148,26,165],foot:-12},
  sights:[
    [['From the square','Vom Vorplatz'],[34,16,16],108,3,78],[['North side','Nordseite'],[-8,2,-10],345,2,118],[['South side','Südseite'],[-6,4,14],186,2,130],[['Tower of Juan II','Turm Johanns II.'],[36,26,23],122,6,40],[['Court of arms','Waffenhof'],[8,5,13.5],298,20,13],[['From the air','Aus der Luft'],[-4,0,2],96,44,140],[['Bow of the rock','Bug des Felsens'],[-46,2,-22],284,2,80]
  ],
  cuts:[],
  story:[['The castle stands on a rock between two rivers. Kings of Castile lived here from the 12th century on. On 13 December 1474 Isabella left it to be proclaimed queen in the square of the town, and Philip II celebrated his wedding with Anna of Austria here in 1570.','Die Burg steht auf einem Fels zwischen zwei Flüssen. Seit dem 12. Jahrhundert wohnten hier die Könige von Kastilien. Am 13. Dezember 1474 zog Isabella von hier aus, um auf dem Platz der Stadt zur Königin ausgerufen zu werden, und Philipp II. feierte hier 1570 seine Hochzeit mit Anna von Österreich.'],['Later it was a state prison and from 1764 the college of the royal artillery. On 6 March 1862 fire destroyed roofs and ceilings. Rebuilding began in 1882.','Später war sie Staatsgefängnis und ab 1764 Schule der königlichen Artillerie. Am 6. März 1862 zerstörte ein Feuer Dächer und Decken. 1882 begann der Wiederaufbau.']],
  themes:[['i',['Spanish and Portuguese expansion','Spanische und portugiesische Expansion']]],
  about:['Outlines of all parts come from the map. Heights and windows were measured in photographs of the north, south and east side, so heights can be off by about a metre. The rock is shaped after pictures and an elevation model. Back walls in the courts are simplified.','Die Umrisse aller Teile stammen aus der Karte. Höhen und Fenster sind in Fotografien der Nord-, Süd- und Ostseite gemessen, Höhen können also um etwa einen Meter abweichen. Der Fels ist nach Bildern und einem Höhenmodell geformt. Hofseiten sind vereinfacht.'],
  sources:[['Turismo de Segovia','https://turismodesegovia.com/en/monuments/28-fortress-alcazar'],['Turismo Castilla y León','https://www.turismocastillayleon.com/en/heritage-culture/alcazar-segovia'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
