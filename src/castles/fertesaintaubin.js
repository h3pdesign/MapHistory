import {PAVED,SIDE,surveyed} from './survey.js'
import {facesOf,mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the entrance to the house and on to the east,
// v to the south; the main house stands around u 0. The stable court lies at 0, 104 m above the sea, the water at -2.25.
const Q=turned(47.2,-9.64,73.7),{P,F,box,ring,bear}=Q
const BRICKS='#cfa48b',STONE='#e4d6b0',GREY='#d5cebd',SLATES='#5c626b',LEAD='#8b959f',PANE='#c9c9c2',ROUGH='#b1a690',SAND='#d9cdb4',GRASS='#7d8f52',FLUE='#bf9079'
const EAVE=11.3,WATER=-2.25,BED=-3.6
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-86,-26],[55,-67],[82,24],[-59,65]]]
const story=(name,text)=>({item:{name,text}})
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
// The island after the aerial picture.
const ISLE=[[-120.7,-47.7],[-111.7,-47.7],[-111.7,-45.1],[10.8,-45.1],[10.8,-46.4],[21.4,-46.4],[21.4,-38.2],[19.5,-38.2],[19.5,28.9],[21.9,28.9],[21.9,38],[12.8,38],[12.8,35.7],[-17.8,35.7],[-109.6,38.5],[-109.6,41.5],[-118.5,41.5],[-118.5,32.5],[-117.8,32.5],[-117.8,-39.4],[-120.7,-39.4]]
const MOAT=ring([[-146,-46],[-244,-46],[-244,-75],[-44,-75],[51,-75],[111,-66],[162,-66],[204,-52],[204,14],[206,67],[-19,64],[-124,63],[-244,60],[-244,40],[-146,39]])
const FARISLE=ring([[166,-39],[172,-19],[165,8],[154,21],[126,22],[66,25],[51,22],[46,12],[48,-10],[50,-34],[52,-42],[104,-42],[141,-47]])

function more(k,ground,p,data){
  // The dry meadow before the bridge looked like sand from the air.
  const paved=data.around?.paved;if(paved)for(let u=-245;u<-147;u+=.35)for(let v=-46;v<41;v+=.35)if(Math.abs(v+3.05)>3.2){const [x,z]=P(u,v),i=Math.floor((x/SIDE+.5)*PAVED),j=Math.floor((z/SIDE+.5)*PAVED);if(i>=0&&j>=0&&i<PAVED&&j<PAVED)paved[j*PAVED+i]=0}
  k.using({ink:BRICKS,kind:BRICK},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  pavilion(...all);house(...all);old(...all)
  stable(...all,{w:[-114.6,-103.6],e:[-80.4,-68.4],front:-25,mid:-25.6,back:-35.2,rear:-41.2,to:1})
  stable(...all,{w:[-113.9,-102.4],e:[-79.6,-67.4],front:16.8,mid:17.4,back:27.8,rear:33,to:-1})
  gate(...all);island(...all,ground,p)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,hip}=o
  /** A body before a face, from an outline [[u, y]] against the clock, between o1 and o0. */
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const bow=(u,y,w,h,n=8)=>[[u-w/2,y],[u+w/2,y],...Array.from({length:n-1},(_,i)=>{const a=(i+1)/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*h]})]
  const disc=(f,u,y,r,out,n=12)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*r,out,y+Math.sin(i/n*6.2832)*r)))
  const hoop=(f,u,y,r,t,out,n=12)=>{const p=i=>spot(f,u+Math.cos(i/n*6.2832)*r,out,y+Math.sin(i/n*6.2832)*r);for(let i=0;i<n;i++)k.beam(p(i),p(i+1),t,t)}
  /** Pale wooden bars of a window. */
  const bars=(f,u,y,w,h,deep,rows,cols=4)=>loose(PANE,PLAIN,()=>{const q=(a,b,p,r,d=.04)=>{const e=[[a,p],[b,p],[b,r],[a,r]].map(([s,v])=>spot(f,s,d-deep,v));k.quad(...e)};for(let i=1;i<cols;i++){const c=u-w/2+w*i/cols,e=i===cols/2?.05:.022;q(c-e,c+e,y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.022,y+h*i/rows+.022);for(const s of [-1,1])q(u+s*(w/2-.03)-.03,u+s*(w/2-.03)+.03,y,y+h)})
  /** Toothed stones, dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.55,h=.36,out=.04,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.45:w;block(f,dir>0?u:u-l,dir>0?u+l:u,y,Math.min(y1,y+h),out)}})
  /** A tall window between toothed stones; top: 'peak' or 'bow' a low gable on it, 'band' a carved band. */
  function win(f,u,y,w=1.55,h=2.7,{top,rows=Math.round(h/.52),deep=.28,rim=.2}={}){
    bars(f,u,y,w,h,deep,rows);for(const s of [-1,1])teeth(f,u+s*w/2,s,y,y+h+.3)
    loose(STONE,PLAIN,()=>{block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+.32,.07);block(f,u-w/2-.25,u+w/2+.25,y-.17,y,.13);const Y=y+h+.32,e=w/2+.42
      if(top)block(f,u-e,u+e,Y,Y+.16,.2);if(top==='band')block(f,u-w/2-.3,u+w/2+.3,Y+.16,Y+.5,.09)
      if(top==='peak'){slab(f,[[u-e,Y+.16],[u+e,Y+.16],[u,Y+.62]],.08,-.05);for(const s of [-1,1])k.beam(spot(f,u+s*e,.08,Y+.2),spot(f,u,.08,Y+.68),.2,.12)}
      if(top==='bow'){slab(f,bow(u,Y+.16,2*e,.62),.08,-.05);for(let i=0;i<6;i++){const p=j=>spot(f,u+Math.cos(j/6*Math.PI)*e,.08,Y+.18+Math.sin(j/6*Math.PI)*.62);k.beam(p(i),p(i+1),.22,.12)}}})
    return [[f.at(u),y,'rect',w,h,deep,'pane']]
  }
  /** A flat pilaster through both floors, with a scroll under the cornice. */
  const strip=(f,u,y0,y1,w=.68)=>loose(GREY,PLAIN,()=>{block(f,u-w*.6,u+w*.6,y0,y0+1.75,.2);block(f,u-w/2,u+w/2,y0+1.75,y1-1,.13);block(f,u-w*.6,u+w*.6,y1-.95,y1-.8,.2);for(const s of [-1,1])block(f,u+s*w*.27-.13,u+s*w*.27+.13,y1-.8,y1-.12,.34,-.1,.16)})
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  const cornice=(f,y)=>{belt(f,[[y-.34,.16,.2],[y-.18,.2,.38]]);loose('#6b7177',PLAIN,()=>block(f,-.42,f.long+.42,y+.02,y+.12,.46,.05))}
  /** A dormer of stone: cross window, scrolls at both sides, a broken bow with a vase. */
  function dormer(f,u,y=EAVE,{deep=3.4}={}){
    const w=1.95,g=f.part(u-w/2,u+w/2,-.12),q=g.at,c=w/2,T=y+3.05
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.4,T,{openings:[[g.at(c),y+.72,'rect',1.28,1.95,.26,'pane']]}))
    loose(STONE,PLAIN,()=>{block(g,c-.07,c+.07,y+.72,y+2.67,-.05,-.26);block(g,c-.64,c+.64,y+1.95,y+2.08,-.05,-.26);block(g,-.12,w+.12,y,y+.55,.1);block(g,-.05,w+.05,y+2.72,T,.05);block(g,-.22,w+.22,T,T+.2,.26,-.4)
      for(const s of [-1,1]){const a=v=>c+s*v;k.beam(spot(g,a(c+.3),-.12,y+.55),spot(g,a(c+.14),-.12,y+1.5),.3,.22);k.beam(spot(g,a(c+.14),-.12,y+1.5),spot(g,a(c+.05),-.12,y+2.3),.26,.2);hoop(g,a(c+.2),y+.72,.14,.09,.02,7)
        const e=j=>spot(g,a((c+.24)*Math.cos(j/8*Math.PI)),0,T+.24+Math.sin(j/8*Math.PI)*.78);for(let j=0;j<3;j++)k.beam(e(j),e(j+1),.5,.15);slab(g,s>0?[[a(.35),T+.2],[a(c+.1),T+.2],[a(c*.72),T+.6],[a(.35),T+.86]]:[[a(c+.1),T+.2],[a(.35),T+.2],[a(.35),T+.86],[a(c*.72),T+.6]],-.02,-.3)}
      const [x,,z]=spot(g,c,-.1,0);k.cone(x,z,.24,.1,T+.2,T+.5,7);k.cone(x,z,.1,.28,T+.5,T+.85,7);k.cone(x,z,.27,.2,T+.85,T+1.15,7);k.cone(x,z,.2,.04,T+1.15,T+1.5,7)})
    hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),T+.08,T+.75,{over:.06,gables:[1,1],ridge:SLATES})
  }
  /** A round window in a ring of stone that stands on the slate. */
  const eye=(f,u,y,r=.45,inset=.1)=>{const g=f.part(u-1,u+1,-inset);loose(STONE,PLAIN,()=>{slab(g,[[1-r-.42,y-.1],[1+r+.42,y-.1],[1+r+.32,y+r],[1+r*.86+.2,y+r*1.7+.1],[1,y+2*r+.42],[1-r*.86-.2,y+r*1.7+.1],[1-r-.32,y+r]],.02,-1.3);hoop(g,1,y+r+.1,r+.1,.17,.04);block(g,1-r-.55,1+r+.55,y-.2,y,.14)});loose('#3a434b',GLASS,()=>disc(g,1,y+r+.1,r,.03));loose(PANE,PLAIN,()=>{block(g,.975,1.025,y+.1,y+2*r+.1,.05,0);block(g,1-r,1+r,y+r+.075,y+r+.125,.05,0)})}
  const flue=(u,v,l,w,y0,y1)=>k.using({ink:FLUE,kind:BRICK},()=>{k.solid(box(u-l/2,v-w/2,u+l/2,v+w/2),y0,y1);k.solid(box(u-l/2-.1,v-w/2-.1,u+l/2+.1,v+w/2+.1),y1-.28,y1+.06)})
  const point=(u,v,y,h=1)=>{const [x,z]=P(u,v);m.finial(x,y,z,h)}
  return {slab,bow,disc,hoop,bars,teeth,win,strip,belt,cornice,dormer,eye,flue,point}
}

/** The tall pavilion at the south end. */
function pavilion(k,m,o,t){
  const {loose,block}=m,a=-10.9,b=10.9,N=11.2,S=27.2,s=south(S,a,b),w=west(a,N,S),e=east(b,N,S),n=north(N,a,b)
  k.using(story(['Great pavilion','Großer Pavillon'],['The south end of the main house stands close above the moat: brick between flat pilasters of pale stone, and a dormer with a broken gable and a vase over every window.','Das Südende des Haupthauses steht dicht über dem Graben: Ziegel zwischen flachen Pilastern aus hellem Stein, und über jedem Fenster eine Gaube mit gesprengtem Giebel und Vase.']),()=>{
    const open=[],line=(f,us,posts)=>{for(const u of us){open.push(...t.win(f,u,2.35,1.6,3.72,{top:'peak'}),...t.win(f,u,7.5,1.6,2.7,{top:'band'}),[f.at(u),1,'rect',1.3,.55,.3,'dark']);loose(STONE,PLAIN,()=>block(f,u-.85,u+.85,1.55,1.8,.05));t.dormer(f,u)}for(const u of posts)t.strip(f,u,.4,EAVE);t.belt(f,[[2,.2,.12],[6.62,.2,.12],[7.2,.18,.1]]);t.cornice(f,EAVE)}
    line(s,[-7.6,-3.15,.15,3.45,7.75].map(s.c),[-10.5,-5.4,-1.5,1.8,5.6,10.5].map(s.c));line(w,[15.1,19.2,24.2].map(w.c),[11.6,17.1,21.6,26.8].map(w.c));line(e,[15.1,19.2,24.2].map(e.c),[11.6,17.1,21.6,26.8].map(e.c))
    for(const u of [-9]){const c=n.c(u);open.push(...t.win(n,c,2.6,1,3.4,{top:'peak'}),...t.win(n,c,7.5,1,2.7))}t.belt(n,[[6.62,.2,.12],[7.2,.18,.1]]);t.cornice(n,EAVE)
    k.solid(box(a,N,b,S),-1.5,EAVE,{openings:open})
    loose(STONE,PLAIN,()=>block(s,s.c(.15)-.62,s.c(.15)+.62,.4,2,.06));loose('#3b3a37',PLAIN,()=>block(s,s.c(.15)-.42,s.c(.15)+.42,.45,1.75,.08))
    m.hood(box(a-.45,N-.45,b+.45,S+.45).reverse(),[[0,EAVE+.1],[1,EAVE+1.35],[5.6,20.85]],{ink:SLATES,kind:SLATE,seams:0});m.hood(box(-5.75,16.35,5.75,22.05).reverse(),[[0,20.8],[2.6,21.7]],{ink:LEAD,seams:0})
    loose(LEAD,PLAIN,()=>facesOf(box(-5.75,16.35,5.75,22.05).reverse()).forEach(f=>block(f,-.1,f.long+.1,20.75,20.98,.12)))
    t.flue(-4.35,26,1.75,1.25,EAVE+1,22.5);t.flue(3.95,26,1.65,1.25,EAVE+1,22.4);t.flue(-4.4,20.6,1.3,.9,20.5,22.6);t.flue(4.9,19.4,1.3,.9,20.5,22.5)
  })
}

/** The main house between the pavilion and the old wing. */
function house(k,m,o,t){
  const {loose,block}=m,a=-6.9,b=3.8,N=-7.5,S=11.3,w=west(a,N,S),e=east(b,N,S),WV=[-4.9,-.35,4.1,8.6],PV=[-7.1,-2.65,1.85,6.35,10.7]
  k.using(story(['Main house','Haupthaus'],['The large house of the 17th century, of pink brick and stone from Apremont, took the place of an older small one. A flight of steps leads up to the terrace and the door.','Das große Haus des 17. Jahrhunderts aus rosa Ziegeln und Stein aus Apremont trat an die Stelle eines älteren, kleineren. Eine Freitreppe führt zur Terrasse und zur Tür.']),()=>{
    const open=[];for(const v of WV){const c=w.c(v);if(v!==-4.9)open.push(...t.win(w,c,2.75,1.6,3.35,{top:'peak'}));open.push(...t.win(w,c,7.45,1.6,2.75,{top:'band'}));t.dormer(w,c)}
    for(const v of [-5,-.3,4.2,8.6]){const c=e.c(v);open.push(...(v===-5?t.win(e,c,4.9,1.5,1.5,{top:'peak'}):t.win(e,c,2.35,1.6,3.72,{top:'peak'})),...t.win(e,c,7.5,1.6,2.7,{top:'band'}));if(v!==-5)open.push([e.at(c),1,'rect',1.3,.55,.3,'dark']);t.dormer(e,c)}
    const d=w.c(-4.9),g=e.c(-5);t.bars(w,d,2.05,1.6,3.5,.3,6,4);open.push([w.at(d),2.05,'rect',1.6,3.5,.3,'pane'],[e.at(g),.65,'rect',1.3,2.1,.3,'door'])
    loose(STONE,PLAIN,()=>{for(const s of [-1,1]){block(w,d+s*1.12-.3,d+s*1.12+.3,2,6.2,.12)}block(w,d-1.45,d+1.45,5.55,6.6,.12);block(e,g-.95,g+.95,2.75,3.05,.12);block(e,g-.6,g+.6,3.2,4.5,.08)});loose('#8d8478',PLAIN,()=>block(w,d-1.8,d+1.8,6.75,7,.5))
    for(const v of PV)t.strip(w,w.c(v),2,EAVE,.62);for(const v of PV)t.strip(e,e.c(v),.4,EAVE,.62)
    for(const f of [w,e]){t.belt(f,[[6.62,.2,.12],[7.2,.18,.1]]);t.cornice(f,EAVE)}t.belt(e,[[2,.2,.12]])
    k.solid(box(a,N,b,S),-1.5,EAVE,{openings:open})
    // The gable to the north with its chimney.
    const n=north(N,a,b);m.gable(n,EAVE,20.1,{thick:.5,cope:SLATES,copeWide:.3})
    o.hip([P(b+.35,N),P(b+.35,13.6),P(a-.35,13.6),P(a-.35,N)],P(-1.55,N),P(-1.55,8.2),EAVE+.1,20.1,{over:.1,gables:[1,0]})
    t.flue(-2.3,N+.55,1.9,1.1,12,21.4);t.flue(-3.6,10.2,1.5,1.15,13,21.2);t.point(-1.55,8.2,20,1.1)
  })
  k.using(story(['Terrace and steps','Terrasse und Freitreppe'],['Half-round steps rise to the terrace before the door. Its balustrade joins the old wing to the great pavilion.','Halbrunde Stufen steigen zur Terrasse vor der Tür. Ihre Brüstung verbindet den alten Flügel mit dem großen Pavillon.']),()=>{
    k.solid(box(-11.2,-18.7,a+.1,N+18.8),-1.5,2,{top:['#d2c9b6',PAVING]});const f=west(-11.2,-18.7,11.2);loose(GREY,PLAIN,()=>{block(f,0,f.long,1.75,2.02,.12);block(f,0,f.long,.4,.75,.1);for(let i=0;i<8;i++){const u=1.2+i*4;if(Math.abs(u-f.c(-4.5))>5)block(f,u-.3,u+.3,.4,1.8,.1)}})
    for(const [p,q] of [[0,f.c(-8.3)],[f.c(-.7),f.long]])m.balustrade(f,p,q,2,{h:.95,out:-.25,step:.42,every:4,ink:GREY})
    k.using({ink:'#cfc7b5',kind:PLAIN},()=>{for(let i=0;i<8;i++){const r=(7-i)*.52;k.solid([[-11.1,-8.2-r*.35],[-11.1,-.8+r*.35],...Array.from({length:9},(_,j)=>{const g=Math.PI*(j+1)/10;return [-11.2-(.5+r)*Math.sin(g)**.6,-4.5+Math.cos(g)*(3.7+r*.35)]})].map(([u,v])=>P(u,v)),.2,.62+i*.196)}})
    for(const v of [-8.6,-.4]){const [x,z]=P(-11.05,v);loose(GREY,PLAIN,()=>{k.box(frame(x,z,Q.turn),.6,.6,2,3);k.cone(x,z,.18,.42,3,3.3,9);k.cone(x,z,.42,.42,3.3,3.55,9);k.cone(x,z,.42,.1,3.55,3.85,9)})}
  })
}

/** The low wing of the older house to the north. */
function old(k,m,o,t){
  const {loose,block}=m,E=9,N=-26.2,S=-7.4,w=west(-6.9,N,S),e=east(10.7,N,S-.1),n=north(N,-6.9,10.7),s=south(-7.4,3.8,10.7),pw=west(-11.6,N,-18.9),pn=north(N,-11.6,-6.9),ps=south(-18.9,-11.6,-6.9)
  k.using(story(['Old wing','Alter Flügel'],['Lower and plainer than the main house: brick with frames of stone, a corner pavilion under a pointed roof and leaves of wild vine in autumn.','Niedriger und schlichter als das Haupthaus: Ziegel mit steinernen Rahmen, ein Eckpavillon unter spitzem Dach und im Herbst das rote Laub von wildem Wein.']),()=>{
    const open=[],small=(f,u,y,h,q=.8)=>open.push(...t.win(f,u,y,q,h,{rows:3,rim:.12}))
    for(const [v,q] of [[-15.2,1.35],[-10.7,1.35]]){open.push(...t.win(w,w.c(v),2.6,q,1.9,{top:'peak'}),...t.win(w,w.c(v),6.2,q,1.75,{top:'band'}))}for(const v of [-17,-9]){small(w,w.c(v),2.6,1.9);small(w,w.c(v),6.2,1.75)}
    const own=[...t.win(pw,pw.c(-22.5),2.6,1.45,1.9,{top:'peak'}),...t.win(pw,pw.c(-22.5),6.1,1.45,1.9)];for(const y of [2.6,6.2])own.push(...t.win(ps,2.3,y,.9,1.8,{rows:3,rim:.12}));own.push([pw.at(pw.c(-22)),.8,'rect',.6,.9,.3,'dark'],...t.win(pn,2.3,2.6,1.2,1.8),...t.win(pn,2.3,6.1,1.2,1.8))
    for(const v of [-23.5,-19.2,-14.8,-10.5]){open.push(...t.win(e,e.c(v),2.4,1.1,2.1,{top:'peak'}),...t.win(e,e.c(v),6.1,1.1,1.9))}for(const u of [-3,1.5,6])open.push(...t.win(n,n.c(u),2.4,1.1,1.9),...t.win(n,n.c(u),6.1,1.1,1.9));for(const u of [6,8.8])open.push(...t.win(s,s.c(u),2.4,1,1.9),...t.win(s,s.c(u),6.1,1,1.9))
    k.solid(box(-6.9,N,10.7,S),-1.5,E,{openings:open});k.solid(box(-11.6,N,-6.8,-18.9),-1.5,E-.01,{openings:own})
    for(const f of [w,e,n,s,pw,pn,ps]){t.belt(f,[[5.45,.2,.1],[E-.3,.3,.26]]);for(const u of [0,f.long])t.teeth(f,u,u?-1:1,.6,E-.4,{w:.7,ink:GREY})}for(const f of [pw,ps])t.belt(f,[[1.9,.2,.1]])
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(-11.72,N-.1,-6.8,-18.8),-1.5,1.9))
    // Roof in the shape of a horseshoe around a low flat piece.
    const A=[[-7.3,-26.6],[11.1,-26.6],[11.1,S-.02],[-7.3,S-.02]].map(([u,v])=>[...P(u,v),E]),R=[[-1.9,-17.6],[6,-17.6],[6,-12],[-1.9,-10.8]].map(([u,v])=>[...P(u,v),15.5]),B=[[-.3,-14.9],[4.5,-14.9],[4.5,-7.6],[-.3,-7.6]].map(([u,v])=>[...P(u,v),12.1]),q=([x,z,y])=>[x,y,z],up=(...l)=>o.up(...l.map(q))
    k.using({ink:SLATES,kind:SLATE},()=>{up(A[0],A[1],R[1],R[0]);up(A[1],A[2],R[2],R[1]);up(A[3],A[0],R[0],R[3]);up(A[2],R[2],[...P(4.5,S),11.6]);up(R[2],B[2],[...P(4.5,S),11.6]);up(A[3],R[3],[...P(-.3,S),11.8]);up(R[0],R[1],B[1],B[0]);up(R[1],R[2],B[2],B[1]);up(R[3],R[0],B[0],B[3])});loose(LEAD,PLAIN,()=>{k.polygon(B.map(q).reverse());for(const [i,j] of [[0,1],[1,2],[0,3]])k.beam(q(R[i]),q(R[j]),.26,.2)})
    o.hip([P(-6.2,-26.5),P(-6.2,-18.6),P(-11.9,-18.6),P(-11.9,-26.5)],P(-9,-23.4),P(-9,-21.8),E,14.2,{over:.12});for(const v of [-23.4,-21.8])t.point(-9,v,14.1,.7)
    t.flue(-3.6,-14.1,1.3,1.3,12,17.6);t.flue(6.6,-14,1.3,.9,13,17.2);t.flue(5.6,-9.6,.9,1.2,10,15.8);t.flue(-9,-25.7,1.2,.7,9,13);t.flue(1,-26,1.4,.7,E,12.6)
    loose('#76714c',LEAVES,()=>{for(const [u,y,q,h] of [[.9,2,1.7,5.6],[4.9,3.6,1.5,4.6],[6.9,2.2,1.3,6]]){block(pw,u-q/2,u+q/2,y,y+h,.12,0);block(pw,u-q*.8,u-q*.2,y+h*.4,y+h*.8,.16,0)}})
  })
}

/** One of the two long stable ranges; to: 1 when its front looks south, -1 north. */
function stable(k,m,o,t,{w:[w0,w1],e:[e0,e1],front,mid,back,rear,to}){
  const {loose,block}=m,E=7.2,look=to>0?south:north,behind=to>0?north:south,mf=look(mid,w1,e0),half=(w1+e0)/2,lo=(a,b)=>[Math.min(a,b),Math.max(a,b)]
  const rect=(u0,u1,a,b)=>{const [p,q]=lo(a,b);return box(u0,p,u1,q)}
  const text=to>0?story(['North range','Nordflügel'],['Two long ranges for stables and servants face each other across the outer court. Each has a door under a low gable in the middle and a pavilion at both ends. They were built between 1625 and 1670.','Zwei lange Flügel für Ställe und Dienerschaft stehen sich am Vorhof gegenüber. Jeder hat in der Mitte eine Tür unter flachem Giebel und an beiden Enden einen Pavillon. Sie entstanden zwischen 1625 und 1670.']):story(['South range','Südflügel'],['The twin of the north range. Round windows in stone rings sit in the slate, and white panels between the windows wait for reliefs.','Das Gegenstück zum Nordflügel. Runde Fenster in steinernen Ringen sitzen im Schiefer, zwischen den Fenstern liegen glatte weiße Felder.'])
  /** A window that breaks through the eaves under a round top. */
  const high=(f,u)=>{const g=f.part(u-.92,u+.92,.46),q=g.at;t.bars(g,.92,5.1,1.05,2.6,.26,5,4);k.using({ink:STONE,kind:PLAIN},()=>k.solid([q(0),q(1.84),q(1.84,-2),q(0,-2)],4.9,8,{openings:[[g.at(.92),5.1,'round',1.05,2.65,.26,'pane']]}));loose(STONE,PLAIN,()=>{t.slab(g,t.bow(.92,8,1.84,.42),0,-2.6);for(let i=0;i<6;i++){const p=j=>o.spot(g,.92+Math.cos(j/6*Math.PI)*1.04,.02,7.95+Math.sin(j/6*Math.PI)*.52);k.beam(p(i),p(i+1),.3,.16)}});return [f.at(u),4.95,'rect',1.7,2.15,.4,'open']}
  k.using(text,()=>{
    // The long middle.
    const open=[],m0=mf.c(half);for(const d of [-9.35,-5.2,5.2,9.35]){const u=m0+d;open.push(...t.win(mf,u,1.3,1.3,2.75,{top:'peak'}));loose('#ece4cf',PLAIN,()=>block(mf,u-1,u+1,5.65,6.5,.06));t.eye(mf,u,E+.4,.42,-.05)}
    t.bars(mf,m0,.05,1.9,3.85,.35,6,4);open.push([mf.at(m0),.05,'rect',1.9,3.85,.35,'pane']);loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(mf,m0+s*1.2-.25,m0+s*1.2+.25,0,3.95,.1);block(mf,m0-1.55,m0+1.55,3.95,4.35,.12);block(mf,m0-1.4,m0+1.4,5,6.85,.06);for(let i=0;i<6;i++){const p=j=>o.spot(mf,m0+Math.cos(j/6*Math.PI)*1.85,.12,4.42+Math.sin(j/6*Math.PI)*.8);k.beam(p(i),p(i+1),.34,.16)}t.slab(mf,t.bow(m0,4.35,3.5,.85),.1,-.05);t.hoop(mf,m0,6.05,.62,.14,.1);t.slab(mf,[[m0-3.7,E+.05],[m0+3.7,E+.05],[m0,E+1.5]],.2,-3);for(const s of [-1,1])k.beam(o.spot(mf,m0+s*3.95,.15,E+.1),o.spot(mf,m0,.15,E+1.68),.5,.2)});loose('#b7a98c',PLAIN,()=>t.disc(mf,m0,6.05,.55,.08));const [fx,fz]=mf.at(m0,.12);m.figure(fx,5.5,fz,1.05,{ink:'#a89a7d',turn:bear(to>0?180:0)})
    for(const s of [-1,1])for(const [y0,y1] of [[0,4.55],[4.75,E-.3]])loose(GREY,PLAIN,()=>block(mf,m0+s*3-.42,m0+s*3+.42,y0,y1,.16))
    for(const u of [.6,mf.long-.6])t.teeth(mf,u,u<2?1:-1,.2,E-.4,{w:.6})
    const bf=behind(back,w1,e0);for(let i=0;i<5;i++){const u=(i+.5)*bf.long/5;open.push(...t.win(bf,u,1.3,1.2,2.4),[bf.at(u),5.4,'rect',1,1,.3,'pane'])}
    k.solid(rect(w1-.1,e0+.1,mid,back),-1,E,{openings:open});for(const f of [mf,bf]){t.belt(f,[[.9,.2,.1],[4.5,.22,.12]],0,f===mf?m0-3.4:f.long);if(f===mf)t.belt(f,[[.9,.2,.1],[4.5,.22,.12]],m0+3.4);t.cornice(f,E)}
    // The pavilions at the ends.
    for(const [u0,u1,out] of [[w0,w1,-1],[e0,e1,1]]){
      const f=look(front,u0,u1),b=behind(rear,u0,u1),v=lo(front,rear),s=out<0?west(u0,...v):east(u1,...v),n=out<0?east(u1,...v):west(u0,...v),op=[],L=f.long
      for(const u of [3,L-3]){op.push(...t.win(f,u,1.3,1.3,2.75),high(f,u))}for(const u of [3,L-3])op.push(...t.win(b,u,1.3,1.2,2.5),...t.win(b,u,5,1.2,1.7,{rows:3}))
      const c=s.long/2;for(const d of [-5.5,5.5])op.push(...t.win(s,c+d,1.3,1.45,2.9),high(s,c+d));op.push(...t.win(s,c,.35,1.6,3.6),...t.win(s,c,5.1,1.3,1.75,{rows:3}))
      for(const d of [-2.9,2.9])loose(GREY,PLAIN,()=>{block(s,c+d-.4,c+d+.4,0,4.5,.16);block(s,c+d-.4,c+d+.4,4.75,E-.3,.16)});loose(STONE,PLAIN,()=>{t.slab(s,[[c-3.5,E+.05],[c+3.5,E+.05],[c,E+1.45]],.2,-3);for(const q of [-1,1])k.beam(o.spot(s,c+q*3.75,.15,E+.1),o.spot(s,c,.15,E+1.63),.5,.2)})
      for(const g of [f,s,b])for(const u of [.5,g.long-.5])loose(GREY,PLAIN,()=>{block(g,u-.5,u+.5,0,4.45,.18);block(g,u-.4,u+.4,4.75,E-.3,.16)})
      k.solid(rect(u0,u1,front,rear),-1,E,{openings:op});for(const g of [f,b,s,n]){t.belt(g,[[.9,.2,.1],[4.5,.22,.12]]);t.cornice(g,E)}
      const inn=Math.min(u1-u0,Math.abs(front-rear))/2-.6;m.hood(rect(u0-.4,u1+.4,front+to*.4,rear-to*.4).reverse(),[[0,E+.1],[.9,E+1.3],[3.1,10.95],[inn+.4,11.75]],{ink:SLATES,kind:SLATE,seams:0});loose(LEAD,PLAIN,()=>facesOf(rect(u0+2.7,u1-2.7,front-to*2.7,rear+to*2.7).reverse()).forEach(g=>block(g,-.05,g.long+.05,10.85,11.02,.1)))
      t.flue((u0+u1)/2-(out<0?-.6:.6),front-to*3.4,1.2,.9,10.5,13.4);t.flue((u0+u1)/2,rear+to*3,1.2,.9,10.5,13.1)
    }
    m.hood(rect(w1-4,e0+4,mid+to*.4,back-to*.4).reverse(),[[0,E+.1],[.9,E+1.3],[3.1,10.9],[4.9,11.3]],{ink:SLATES,kind:SLATE,seams:0})
    const g=look(mid+to*.4-to*3.1,w1+1,e0-1);loose(LEAD,PLAIN,()=>block(g,0,g.long,10.82,11,.1))
  })
}

/** Two small domed pavilions and the gate between them, with the bridge. */
function gate(k,m,o,t){
  const {loose,block}=m,c=-3.05
  k.using(story(['Gatehouse','Torhaus'],['Two small pavilions under domes of slate stand on the wall of the moat. Between them rises a gate of stone with fluted pilasters and a gable in three pieces. The slots beside its middle once took the arms of a drawbridge.','Zwei kleine Pavillons unter Hauben aus Schiefer stehen auf der Grabenmauer. Zwischen ihnen erhebt sich ein Tor aus Stein mit kannelierten Pilastern und einem Giebel in drei Teilen. Die Schlitze neben seiner Mitte nahmen einst die Arme einer Zugbrücke auf.']),()=>{
    for(const s of [-1,1]){
      const v=c+s*6.05,v0=v-2.55,v1=v+2.55,a=-119.7,b=-113.7,w=west(a,v0,v1),e=east(b,v0,v1),n=north(v0,a,b),u=south(v1,a,b),op=[]
      for(const f of [w,e])op.push(...t.win(f,f.long/2,1.45,.85,1.25,{rows:2,rim:.15}));const side=s<0?n:u;op.push(...t.win(side,3,1.45,.85,1.25,{rows:2,rim:.15}))
      k.solid(box(a,v0,b,v1),-.2,4.1,{openings:op});k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a-.02,v0-.02,b,v1+.02),BED-.2,-.1,{out:.4}))
      for(const f of [w,e,n,u]){t.belt(f,[[-.2,.2,.16],[.95,.2,.08],[2.95,.16,.06]],0,f.long,GREY);t.belt(f,[[3.75,.18,.14],[3.93,.17,.28]]);for(const q of [0,f.long])t.teeth(f,q,q?-1:1,-.1,3.7,{w:.75,h:.42,ink:GREY})}
      m.hood(box(a-.35,v0-.35,b+.35,v1+.35).reverse(),[[0,4.1],[.3,4.75],[.62,5.4],[1.1,6.05],[1.75,6.6],[2.35,6.9],[2.85,7]],{ink:SLATES,kind:SLATE,seams:0})
      for(const f of [w,e])t.eye(f,f.long/2,4.25,.42,-.3);const [x,z]=P((a+b)/2,v);loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.09,6.95,7.6,8);k.cone(x,z,.16,.16,7.6,7.85,8)});t.flue((a+b)/2+.6,v+s*1.9,.8,.7,5,7.6)
    }
    const f=west(-119.8,c-2.98,c+2.98),L=f.long,mid=L/2,d=1.5,q=f.at,g=f.frame(mid,-d/2),arcs=Array.from({length:13},(_,i)=>{const a=i/12*Math.PI;return [Math.cos(a)*1.45,3.8+Math.sin(a)*1.45]})
    k.using({ink:GREY,kind:ASHLAR},()=>{
      k.plate(g,[[-L/2,-.8],[-1.45,-.8],[-1.45,3.8],...arcs.slice(1,-1).reverse(),[1.45,3.8],[1.45,-.8],[L/2,-.8],[L/2,5.55],[-L/2,5.55]],[],d)
      for(const [a,b] of [[0,1.28],[L-1.28,L]])k.solid([q(a),q(b),q(b,-d),q(a,-d)],5.5,6.4);k.solid([q(mid-1.1),q(mid+1.1),q(mid+1.1,-d),q(mid-1.1,-d)],5.5,6.95)
    })
    loose(GREY,PLAIN,()=>{for(const [i,e] of [[.72,.62],[L-.72,.62]]){block(f,i-e-.05,i+e+.05,-.6,.5,.3);block(f,i-e,i+e,.5,4.75,.12);for(let j=0;j<5;j++)block(f,i-.42+j*.21-.05,i-.42+j*.21+.05,.7,4.6,.2);block(f,i-e-.05,i+e+.05,4.75,5,.24);block(f,i-e,i+e,5,5.75,.16);block(f,i-e-.12,i+e+.12,5.75,5.95,.3);block(f,i<2?i-e-.25:i-e,i<2?i+e:i+e+.25,6.2,6.45,.45,-d-.3)}
      t.slab(f,[[-.2,6.45],[1.28,6.45],[1.28,7.15]],.35,-d-.2);t.slab(f,[[L-1.28,6.45],[L+.2,6.45],[L-1.28,7.15]],.35,-d-.2)
      block(f,mid-1.12,mid+1.12,5.75,5.92,.12);block(f,mid-1.16,mid+1.16,6.8,7,.22,-d-.2);t.slab(f,[[mid-1.14,7],[mid+1.14,7],[mid+1.14,7.2],[mid,7.9],[mid-1.14,7.2]],.1,-d);for(const s of [-1,1])k.beam(o.spot(f,mid+s*1.25,-d/2+.2,7.2),o.spot(f,mid,-d/2+.2,8.02),d+.4,.18);m.arch(f,mid,3.8,3.8,1.47,.28,.08,12)})
    loose('#a9b3b3',WOOD,()=>{t.slab(f,[[mid-1.45,3.2],[mid+1.45,3.2],...arcs.map(([a,y])=>[mid+a,y])],-.55,-.7);for(let i=-3;i<4;i++)block(f,mid+i*.36-.02,mid+i*.36+.02,3.25,3.8+Math.sqrt(2.05-(i*.36)**2),-.5,-.56)})
    loose('#e8e6df',WOOD,()=>{for(let i=0;i<20;i++)block(f,mid-1.42+i*.143,mid-1.34+i*.143,-.35,.75+.12*Math.cos(i*.33),-.4,-.46);block(f,mid-1.45,mid+1.45,0,.12,-.42,-.5)})
  })
  k.using(story(['Bridge','Brücke'],['The old bridge of stone and brick leads over the moat to the gate. Slanting stones keep wheels away from its parapets.','Die alte Brücke aus Stein und Ziegeln führt über den Graben zum Tor. Schräge Steine halten Wagenräder von den Brüstungen fern.']),()=>{
    const a=-147,b=-119.6,f=south(c+2.9,a,b),edge=[[-13.7,BED]];for(let i=0;i<4;i++){const u=-10.2+i*6.8;edge.push([u-2.4,BED]);for(let j=0;j<=8;j++){const g=Math.PI*(1-j/8);edge.push([u+Math.cos(g)*2.4,WATER+.1+Math.sin(g)*1])}edge.push([u+2.4,BED])}edge.push([13.7,BED],[13.7,-.42],[-13.7,-.62])
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.plate(f.frame(13.7,-2.9),edge,[],5.8));loose('#c4bba6',PAVING,()=>{const r=[P(a,c+2.5),P(b+1,c+2.5),P(b+1,c-2.5),P(a,c-2.5)];o.up(...r.map(([x,z],i)=>[x,i===0||i===3?-.58:-.38,z]))})
    for(const s of [-1,1]){k.solid(box(a,c+s*2.7-.25,b,c+s*2.7+.25),-.9,.42);loose(GREY,PLAIN,()=>{k.solid(box(a-.2,c+s*2.7-.36,b,c+s*2.7+.36),.42,.6);for(let i=0;i<5;i++)k.beam([...P(a+3+i*5.4,c+s*1.75)].flatMap((v,j)=>j?[-.6,v]:[v]),[...P(a+3+i*5.4,c+s*2.45)].flatMap((v,j)=>j?[.3,v]:[v]),.4,.36)})}
  })
}

function island(k,m,o,t,ground,props){
  const {loose,block}=m,flat=(r,y,ink,kind=CLOTH)=>loose(ink,kind,()=>k.lid(ring(r),y)),b=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
  k.water(MOAT,WATER)
  k.using(story(['Moat and island','Graben und Insel'],['The whole castle stands on one long island. The site has guarded a crossing of the river Cosson since the 11th century.','Das ganze Schloss steht auf einer langen Insel. Seit dem 11. Jahrhundert bewachte der Platz einen Übergang über den Cosson.']),()=>k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring(ISLE),BED-.3,-.02,{out:.35,top:[SAND,CLOTH]});k.using({kind:PLAIN,ink:SAND},()=>k.solid(box(-68.7,-44.6,19.1,35.2),-.5,.42,{top:[SAND,CLOTH]}))}))
  // Low walls along the edge: brick to the south and north, balusters at the gate and to the east.
  const wall=(u0,v0,u1,v1,y=.9,base=-.1)=>{const f=F(u0,v0,u1,v1);k.using({ink:'#c09379',kind:BRICK},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.45),f.at(0,-.45)],base,y));loose(GREY,PLAIN,()=>block(f,-.05,f.long+.05,y,y+.17,.1,-.55))}
  wall(-109.6,38.4,-19.8,35.7,.95);wall(-15.8,35.6,12.8,35.6,1.15);wall(12.8,37.9,21.8,37.9,1.15);wall(21.8,37.9,21.8,29,1.15);wall(-118.4,41.4,-109.6,41.4,.95);wall(-19.8,-45,-111.7,-45,.5);wall(10.8,-45,-15.8,-45,.8)
  for(const [f,y] of [[west(-117.75,-39.4,-12),0],[west(-117.75,6,32.4),0],[east(19.4,-2.4,28.8),.4]]){loose(GREY,PLAIN,()=>block(f,0,f.long,y-.15,y+.02,.1));m.balustrade(f,0,f.long,y,{h:.95,out:-.25,step:.5,every:4.4,ink:GREY})}
  // Lawns, beds and hedges after the aerial picture.
  for(const [u,v] of [[-107.5,-18.3],[-88,-18.3],[-107.3,-.7],[-87.7,-.7]])flat(b(u,v,u+13.4,v+11.4),.03,GRASS)
  for(const [v0,v1,s] of [[-20.2,-7.2,1],[-1.2,11.4,-1]]){const cut=(d)=>s>0?[[-62+d,v0+d],[-22-d,v0+d],[-22-d,-14.6+d],[-27-d,v1-3-d],[-27.5-d,v1-d],[-62+d,v1-d]]:[[-62+d,v0+d],[-27.5-d,v0+d],[-26-d,2+d],[-22-d,5+d],[-22-d,v1-d],[-62+d,v1-d]];flat(cut(0),.45,'#b98f6c');flat(cut(.9),.48,'#e0d6bd');flat(cut(1.3),.51,GRASS)}
  flat(b(-12.2,-44,10.4,-29),.46,GRASS);flat(b(11,-37.8,19,-9.5),.46,GRASS);flat(b(4.4,-6,13,9.5),.46,GRASS);flat(b(13.2,-6,19,35),.5,'#b5a182')
  const hedge=(u0,v0,u1,v1,h=2.5,y=.3)=>loose('#4d6838',LEAVES,()=>k.solid(box(u0,v0,u1,v1),y,y+h))
  hedge(-63,-44,-61,-35.2);hedge(-63,-33.5,-61,-24);hedge(-61,-27,-42.6,-24.4);hedge(-41,-27,-20.6,-24.4);hedge(-22.6,-44,-20.6,-36.5);hedge(-22.6,-34,-20.6,-27);hedge(-13.4,-44,-12.2,-29,1.4);hedge(-54,15,-20.5,17);hedge(-62,30,-20.5,32.4);hedge(-22.4,17,-20.4,22);hedge(-22.4,25,-20.4,30);for(const [u0,v0,u1,v1] of [[11.2,-45.6,20.8,-43.8],[11.2,-43.8,13,-38.6]])hedge(u0,v0,u1,v1,2.6)
  loose('#4d6838',LEAVES,()=>{for(const s of [-1,1])for(let i=0;i<9;i++){const g=j=>{const q=(j/9*140+20)*Math.PI/180*s;return [-41.5+Math.sin(q)*10.6,-34.5+Math.cos(q)*10.6]},[p,q]=[g(i),g(i+1)],l=Math.hypot(p[0]-q[0],p[1]-q[1]),[x,z]=P((p[0]+q[0])/2,(p[1]+q[1])/2),[x0,z0]=P(...p),[x1,z1]=P(...q);k.box(frame(x,z,Math.atan2(x1-x0,z0-z1)*57.2958),l+.3,1.7,.3,2.6)}});loose('#b7a58a',CLOTH,()=>k.lid(Array.from({length:24},(_,i)=>P(-41.5+Math.cos(i/24*6.2832)*9.2,-34.5+Math.sin(i/24*6.2832)*9.2)).reverse(),.47))
  loose('#eceae4',CLOTH,()=>k.solid(box(-52.5,20,-23,25.4),.4,2.6));o.hip([P(-52.7,19.8),P(-22.8,19.8),P(-22.8,25.6),P(-52.7,25.6)],P(-52.7,22.7),P(-22.8,22.7),2.6,3.9,{ink:'#f0eee9',kind:PLAIN,over:.05,ridge:'#f0eee9'})
  loose('#3f5a34',LEAVES,()=>{for(const [u,v] of [[-22.2,-20.4],[-22.2,-14.6],[-26.2,-8.6],[-26.2,-1.4],[-21.8,4.8],[-21.8,10.4],[-61.5,-20.2],[-61.5,-7.4],[-61.5,-.8],[-59.5,11.6],[-12.6,-22.5],[-12.6,-15]]){const [x,z]=P(u,v);k.cone(x,z,.95,1.05,.4,.9,10,{under:false});k.cone(x,z,1.05,0,.9,3.8,10,{under:false})}})
  for(const [u,v,h] of [[-58.5,20.8,14.5],[14.8,-32.8,7],[-28.5,-30.5,6]]){const [x,z]=P(u,v);props.tree(x,z,{y:.3,h,kind:'round',ink:'#5b7340'})}
  // The low wall with an iron gate between stable court and garden.
  k.using(story(['Garden wall','Gartenmauer'],['A low wall of brick with an open gate of iron parts the stable court from the garden before the house.','Eine niedrige Mauer aus Ziegeln mit einem offenen eisernen Tor trennt den Stallhof vom Garten vor dem Haus.']),()=>{for(const [v0,v1] of [[-24.4,-5.3],[-.9,16.4]]){k.using({ink:'#c08a6d',kind:BRICK},()=>k.solid(box(-69,v0,-68.5,v1),-.1,1.35));loose(GREY,PLAIN,()=>{k.solid(box(-69.12,v0,-68.4,v1),1.35,1.55);for(let v=v0+.3;v<v1;v+=6.1)k.solid(box(-69.06,v,-68.44,v+.45),0,1.4)})}
    loose('#7a5446',IRON,()=>{for(const v of [-5,-1.2]){const q=(d,y)=>{const [x,z]=P(-68.7+d,v);return [x,y,z]};for(const d of [0,.9])k.beam(q(d,0),q(d,5),.09);for(let y=.6;y<5;y+=.7)k.beam(q(0,y),q(.9,y),.05)}const a=P(-68.7,-5),e=P(-68.7,-1.2);for(const y of [4.6,5])k.beam([a[0],y,a[1]],[e[0],y,e[1]],.07);for(let i=0;i<9;i++){const x=a[0]+(e[0]-a[0])*i/8,z=a[1]+(e[1]-a[1])*i/8;k.beam([x,4.6,z],[x,5.4,z],.045)}})})
  // Wooden bridges to the park.
  k.using(story(['Wooden bridges','Holzbrücken'],['Three narrow bridges of wood join the island with the park.','Drei schmale Holzbrücken verbinden die Insel mit dem Park.']),()=>{for(const [u0,v0,u1,v1] of [[-19.4,-75,-16.2,-45],[-19.4,35.6,-16.2,64],[19.4,-6.1,47.5,-3]]){const long=v1-v0>u1-u0,n=Math.round((long?v1-v0:u1-u0)/4);loose('#9a9184',WOOD,()=>{k.solid(box(u0,v0,u1,v1),.12,.36);for(let i=0;i<=n;i++)for(const s of [0,1]){const p=long?[s?u1-.15:u0+.15,v0+(v1-v0)*i/n]:[u0+(u1-u0)*i/n,s?v1-.15:v0+.15],[x,z]=P(...p);k.beam([x,BED,z],[x,1.35,z],.16)}});loose('#d9d8d2',WOOD,()=>{for(const s of [0,1])for(const y of [.8,1.3]){const [x,z]=P(...(long?[s?u1-.15:u0+.15,v0]:[u0,s?v1-.15:v0+.15])),[q,r]=P(...(long?[s?u1-.15:u0+.15,v1]:[u1,s?v1-.15:v0+.15]));k.beam([x,y,z],[q,y,r],.1)}})}})
}

export const castle=surveyed({
  id:'fertesaintaubin',name:['Château de La Ferté-Saint-Aubin','Schloss La Ferté-Saint-Aubin'],place:['La Ferté-Saint-Aubin, France','La Ferté-Saint-Aubin, Frankreich'],spot:[1.94299,47.726353],zero:104,survey:200,office:'fr',park:150,reach:230,woods:[60,.25],themes:[['6',['Baroque','Barock']]],
  clear:(x,z)=>Math.hypot(x,z)>195||clearOf([...BARE,ring(ISLE),MOAT])(x,z),
  level:[[FARISLE,(x,z,natural)=>natural],[MOAT,BED]],
  look:{loose:true,wall:['#cbb096',7],trim:'#ddd0b4',windows:{wide:1,high:1.6,every:4,story:3.2},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines of all buildings on the island and the heights of their roofs. The edge of the island, lawns, hedges and bridges follow the aerial picture. Fronts, dormers, chimneys and the gate are drawn by hand after photographs, to about half a metre. Estimated are the north and east sides of the old wing, the backs of the two stable ranges and the arches of the entrance bridge. Carvings are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse aller Gebäude auf der Insel und die Höhen ihrer Dächer. Der Rand der Insel, Rasen, Hecken und Brücken folgen dem Luftbild. Fronten, Gauben, Kamine und das Tor sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Nord- und die Ostseite des alten Flügels, die Rückseiten der beiden Stallflügel und die Bögen der Eingangsbrücke. Der Bauschmuck ist vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house, the stable ranges and the gate on their island in the park.','Haus, Stallflügel und Tor auf ihrer Insel im Park.']]],
  mini:{view:[[-2,5,2],222,30,215],foot:-3},home:[[4,5,-2],226,17,165],cover:[[42,8,-9],250,13,74],
  sights:[[['Court front','Hoffront'],[41,8,-10],254,5,62],[['Gatehouse','Torhaus'],[-66,3,23],254,3,38],[['Stable range','Stallflügel'],[-48,4,-8],164,7,41],[['Great pavilion','Großer Pavillon'],[52,9,6],186,3,52],[['Across the moat','Über den Graben'],[50,8,-4],128,4,64],[['Entrance front','Eingangsfront'],[-62,5,22],244,5,105],[['From above','Von oben'],[0,0,0],254,50,205]],
  story:[['A fortified place guarded the crossing of the river Cosson here from the 11th century. At the end of the 16th century the Saint-Nectaire family inherited the land and built a small house; the large one later took its place.','Seit dem 11. Jahrhundert bewachte hier ein befestigter Platz den Übergang über den Cosson. Ende des 16. Jahrhunderts erbte die Familie Saint-Nectaire das Land und baute ein kleines Haus, an dessen Stelle später das große trat.'],
    ['The two long ranges and the great entrance were built between 1625 and 1670, probably to plans by Théodore Lefèbvre of Orléans, architect to the duke. The gardens were begun around 1630, and the stone balustrades to the east and west followed at the start of the 18th century.','Die beiden langen Flügel und der große Eingang entstanden zwischen 1625 und 1670, wohl nach Plänen von Théodore Lefèbvre aus Orléans, dem Architekten des Herzogs. Um 1630 begann man mit den Gärten, Anfang des 18. Jahrhunderts folgten die steinernen Brüstungen im Osten und Westen.'],
    ['In 1822 the estate went to François Victor Masséna, son of Napoleon’s marshal, who sold it again in 1864. It is private today; house, stables and park are open for much of the year.','1822 kam das Gut an François Victor Masséna, den Sohn von Napoleons Marschall, der es 1864 wieder verkaufte. Heute ist es in Privatbesitz; Haus, Ställe und Park sind einen großen Teil des Jahres geöffnet.']],
  sources:[['Loiret tourism: heritage trail of La Ferté-Saint-Aubin','https://cdt45.media.tourinsoft.eu/upload/Parcours-Patrimoine-LFSA---Francais.pdf']]
})
