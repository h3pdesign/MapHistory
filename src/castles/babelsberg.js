import {pave,surveyed} from './survey.js'
import {arc,ASHLAR,BRICK,EARTH,frame,GLASS,grow,IRON,LEAVES,outline,PAVING,PLAIN,PLASTER,WATER} from './kit.js'
import {drum,face,facesOf,mason} from './facade.js'

// Everything is drawn by hand after photographs, on lines and heights read from the survey and the aerial picture.
// P(u, v): metres along the castle, u to the east-northeast and v to the south-southeast, away from the river.
const TURN=-24.4,T=TURN/57.2958,C=Math.cos(T),S=Math.sin(T),P=(u,v)=>[20+u*C-v*S,-25+u*S+v*C],ALONG=90+TURN
const WOOD='#8d7656',WALL='#dcc99b',STONE='#d5c59d',FOOT='#bdb6a4',METAL='#8fa1ae',RUBBLE='#c9c0a8',MOSAIC='#d9d5ca',GRASS='#6c853f',IVY='#4b6b2d',GOLD='#c59b3c',BRONZE='#4c5a50'
const YARD=11.6,TERRACE=14,HIGH=14.9
const story=(name,text)=>({item:{name,text}}),box=(u0,v0,u1,v1)=>[[u0,v1],[u1,v1],[u1,v0],[u0,v0]].map(q=>P(...q))
/** The front that looks to n (0 north, 90 east, as on the plan), at the line c from a to b, with the place of u or v on it. */
const front=(n,c,a,b)=>{const f=n===180?face(P(a,c),P(b,c)):n===0?face(P(b,c),P(a,c)):n===90?face(P(c,b),P(c,a)):face(P(c,a),P(c,b));f.on=w=>n===180||n===270?w-a:b-w;return f}
/** An octagon with sides to all eight winds. Its fronts: 0 north, then against the clock. */
const eight=(u,v,r)=>arc(...P(u,v),r,22.5+TURN,TURN-337.5,8)
const TOWER=P(-20.4,-2.2),SLIM=P(-14.8,-5.8),BALL=[19.6,-4],SMALL=[19.4,-23.6]

function more(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:STONE,roof:METAL}),{block,loose,lights,figure,vase}=m,spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[ring]])=>kind!==1||Math.hypot(ring[0][0]-20,ring[0][1]+40)>60)
  pave(data,[[9,-40],[8,-46],[14,-50],[34,-53],[52,-49],[57,-42],[55,-37],[40,-37]].map(q=>P(...q)));pave(data,box(-18,5,12,8.6));pave(data,box(24.5,-16,56,6))
  const wall=(ring,y0,y1,openings=[],ink=WALL,kind=BRICK)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings}))
  /** A moulding round an opening, standing before the wall. */
  const rim=(f,u,y,kind,w,h,t=.14,o=.1,ink=STONE)=>loose(ink,PLAIN,()=>{
    const e=t/w*2
    const inner=outline(kind,w,h),outer=inner.map(([x,z])=>[x*(1+e),z>.01?z+t*(z/h):0])
    for(let i=1;i<inner.length;i++){const j=(i+1)%inner.length,q=(r,s)=>spot(f,u+r[0],s,y+r[1]);k.quad(q(inner[i],o),q(outer[i],o),q(outer[j],o),q(inner[j],o));k.quad(q(outer[i],o),q(outer[i],-.02),q(outer[j],-.02),q(outer[j],o))}
  })
  /** n pointed windows side by side under mouldings, those that are tall with tracery. */
  function pointed(f,u,y,w,h,{n=2,gap=.22,lace=h>3,out=.1,sill=true,back='pane',deep=.35}={}){
    const all=n*w+(n-1)*gap,open=[]
    for(let i=0;i<n;i++){
      const c=u-all/2+w/2+i*(w+gap);open.push([f.at(c),y,'pointed',w,h,deep,back]);rim(f,c,y,'pointed',w,h,Math.min(.2,gap*.55),out)
      if(lace)loose('#d8cba9',PLAIN,()=>{
        const o=-deep+.06,s=h-w*.86,q=(a,b)=>spot(f,c+a,o,y+b),line=(a,b,t=.08)=>k.beam(q(...a),q(...b),t,.08);line([0,0],[0,s],.1);for(const t of [.33,.66])line([-w/2,s*t],[w/2,s*t],.06)
        for(const e of [-1,1]){line([e*w/2,s-.1],[e*w*.25,s+w*.3]);line([0,s-.1],[e*w*.25,s+w*.3])}
        for(let j=0;j<8;j++){const g=t=>[Math.cos(t*Math.PI/4)*w*.17,s+w*.42+Math.sin(t*Math.PI/4)*w*.17];line(g(j),g(j+1),.07)}
      })
    }
    if(sill)loose(STONE,PLAIN,()=>block(f,u-all/2-.2,u+all/2+.2,y-.2,y,.16))
    return open
  }
  /** A window of n lights with straight tops in a stone frame. */
  const square=(f,u,y,w,h,n=2,hood='flat')=>lights(f,u,y,{n,w:(w-(n-1)*.16)/n,h,gap:.16,over:false,kind:'rect',deep:.28,frame:[STONE,.13],hood,bars:h>1.3?[2,3,WOOD]:undefined})
  /** Two broad lights with low round tops under a bent moulding. */
  const twin=(f,u,y,w,h)=>lights(f,u,y,{n:2,w:(w-.18)/2,h,gap:.18,over:false,kind:'round',deep:.3,frame:[STONE,.14],hood:'arc',bars:[2,4,WOOD]})
  /** Battlements up to y with a row of small stones under them. */
  const crest=(ring,y,{corb=true,from,to,closed=true}={})=>{
    k.using({ink:WALL,kind:BRICK},()=>k.parapet(ring,y-1.05,{thick:.32,breast:.48,high:.55,merlon:.6,gap:.42,loops:false,cope:METAL,from,to,closed}))
    loose(STONE,PLAIN,()=>{const l=to??k.lengthOf(ring,closed);k.band(ring,from||0,l,-.05,.14,y-1.2,y-1.02,{closed});if(corb)k.corbels(ring,y-1.6,{out:.13,high:.4,wide:.22,every:.62,from,to,closed})})
  }
  const string=(f,y,a=0,b=f.long,h=.2,o=.12)=>loose(STONE,PLAIN,()=>block(f,a,b,y,y+h,o,-.1,o*.5))
  const lead=(u0,v0,u1,v1,y,rise=.8)=>{const l=u1-u0,w=v1-v0,q=P((u0+u1)/2,(v0+v1)/2),long=l>=w;k.using({ink:METAL,kind:PLAIN},()=>k.roof(frame(...q,long?ALONG:TURN),long?l:w,long?w:l,y,rise,{hip:Math.min(l,w)*.45,over:0}))}
  /** A round pier with a crown of its own. */
  const pier=(u,v,y0,y1,r=.46)=>{const [x,z]=P(u,v);loose(STONE,PLAIN,()=>{k.cone(x,z,r*1.35,r*1.35,y0,y0+1.4,12,{under:false});k.cone(x,z,r,r,y0+1.4,y1-1.5,12,{under:false});k.cone(x,z,r,r*1.4,y1-1.75,y1-1.4,12);k.cone(x,z,r*1.3,r*1.3,y1-1.4,y1-.5,12);for(let i=0;i<6;i++){const a=i*60+ALONG,b=a/57.2958;k.box(frame(x+Math.sin(b)*r*1.12,z-Math.cos(b)*r*1.12,a),r*.36,r*.85,y1-.52,y1)}})}
  /** A square pier: with battlements, or with a pinnacle. */
  const post=(u,v,y0,y1,w=1.25,ink=WALL)=>{const g=frame(...P(u,v),ALONG),ring=box(u-w/2,v-w/2,u+w/2,v+w/2);k.using({ink,kind:ink===WALL?BRICK:PLAIN},()=>{k.box(g,w,w,y0,y1-.9);k.box(g,w+.28,w+.28,y1-1.5,y1-.5);k.parapet(grow(ring,.14),y1-.52,{thick:.24,breast:.08,high:.44,merlon:.38,gap:.26,loops:false})});loose(STONE,PLAIN,()=>k.corbels(ring,y1-1.95,{out:.14,high:.45,wide:.18,every:.4}))}
  const needle=(u,v,y0,y1,w=.62)=>{const [x,z]=P(u,v),g=frame(x,z,ALONG),n=Math.min(3,(y1-y0)*.34);loose(STONE,PLAIN,()=>{k.box(g,w,w,y0,y1-n);k.box(g,w+.2,w+.2,y1-n-.22,y1-n)});for(const t of [0,90])loose(STONE,PLAIN,()=>k.roof(frame(x,z,ALONG+t),w+.16,w+.16,y1-n,w*.95,{over:0}));m.spire(x,z,w*.6,y1-n+.2,y1,{n:4,turn:45+ALONG,lip:0,point:false,ink:STONE});loose(METAL,PLAIN,()=>k.cone(x,z,.1,.1,y1-.45,y1-.3,6))}
  /** A support at a corner with a gabled cap. */
  const prop=(u,v,out,y0,y1,w=.8,l=1.5)=>{const g=frame(...P(u,v),out);loose(STONE,PLAIN,()=>{k.box(g,l+.25,w+.25,y0,y0+1.1);k.box(g,l,w,y0,y1-.6)});loose(METAL,PLAIN,()=>k.roof(g,l,w,y1-.6,.7,{over:.08}))}
  /** Openwork below a rail: a row of rings between piers. */
  function rail(f,a,b,y,{h=.95,ink=STONE,every=3.4,out=0}={}){
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n
    loose(ink,PLAIN,()=>{
      block(f,a,b,y,y+.14,out+.12,out-.2);block(f,a,b,y+h-.16,y+h,out+.16,out-.24)
      for(let i=0;i<=n;i++)block(f,a+i*e-.16,a+i*e+.16,y,y+h+.05,out+.17,out-.25)
      const c=Math.max(2,Math.round((b-a)/.68)),s=(b-a)/c,r=(h-.3)/2
      for(let i=0;i<c;i++)for(let j=0;j<6;j++){const q=t=>spot(f,a+(i+.5)*s+Math.cos(t*Math.PI/3)*r*.98,out-.04,y+.14+r+Math.sin(t*Math.PI/3)*r);k.beam(q(j),q(j+1),.09,.09)}
    })
  }
  /** Creepers with an uneven edge on a wall, from u0 to u1 and up to y1. */
  const creeper=(f,u0,u1,y0,y1,o=.1)=>k.using({ink:IVY,kind:LEAVES,loose:true},()=>{const c=(u0+u1)/2,w=(u1-u0)/2,h=(y1-y0)/2,n=14,at=(i,s,d)=>{const a=i/n*2*Math.PI,q=s*(.92+.09*Math.sin(i*4.3+u0*7)+.06*Math.cos(i*9+y1*5));return spot(f,c+Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*w*q,o+d,y0+h+Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6*h*q)};for(let i=0;i<n;i++){const j=(i+1)%n;k.quad(at(i,1,0),at(j,1,0),at(j,.6,.2),at(i,.6,.2))}k.polygon(Array.from({length:n},(_,i)=>at(i,.6,.2)))})
  const holes=(f,y,list)=>loose('#4a4032',PLAIN,()=>list.forEach(u=>k.polygon([[-.13,0],[.13,0],[.13,.26],[-.13,.26]].map(([a,b])=>spot(f,u+a,.015,y+b)))))
  const spread=(l,n,edge=.6)=>Array.from({length:n},(_,i)=>edge+(l-2*edge)*i/(n-1))

  // ------------------------------------------------------------------ The two round towers
  k.using(story(['Round towers','Rundtürme'],['The broad tower has balconies towards the river. The stair tower beside it is 33 metres high and carries the flag, which once showed that William was at home.','Der breite Turm hat Balkone zum Fluss. Der Treppenturm daneben ist 33 Meter hoch und trägt die Fahne. Sie zeigte einst, dass Wilhelm im Haus war.']),()=>{
    const [x,z]=TOWER,r=4.55,ring=arc(x,z,r,0,360,40),at=(a,w)=>{const b=(a+TURN)/57.2958,c=[x+Math.sin(b)*r,z-Math.cos(b)*r],d=[-Math.cos(b)*w/2,-Math.sin(b)*w/2];return face([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]])},open=[],flats={}
    const add=(a,y,w,h,o={})=>{const W=w*(o.n||1)+(o.n>1?.8:.5),f=at(a,W);(flats[y]||=[]).push([a+TURN,W]);open.push(...pointed(f,f.long/2,y,w,h,{n:1,lace:false,out:.12,sill:false,...o}))}
    for(const a of [-20,-75,-130,170])add(a,13,.6,1.1,{});for(const a of [-20,-75,-130,170]){add(a,17.6,.72,1.7)}for(const [a,n] of [[-18,1],[-62,2],[-130,2],[165,2]])add(a,21.4,.6,1.6,{n})
    for(const a of [-24,-82,-140,163])add(a,24.7,.5,.85,{n:2});for(const a of [-24,-82,-140,163])add(a,26.6,.72,2.05,{n:3,gap:.3})
    for(const a of [-28,-66,-112,-152,165,120])add(a,31.4,.7,1.9)
    wall(drum(x,z,r+.12,flats[13],32),7,14.8,open.filter(o=>o[1]<14),FOOT,ASHLAR);for(const [y0,y1,y] of [[14.8,20.5,17.6],[20.5,24.2,21.4],[24.2,26.2,24.7],[26.2,30.5,26.6],[30.5,37,31.4]])wall(drum(x,z,r,flats[y],32),y0,y1,open.filter(o=>o[1]>y0&&o[1]<y1))
    loose(STONE,PLAIN,()=>{const l=k.lengthOf(ring);k.band(ring,0,l,-.05,.2,14.7,14.95);k.band(ring,0,l,-.05,.13,20.3,20.5);k.band(ring,0,l,-.05,.12,24.2,24.36);k.band(ring,0,l,-.05,.1,30.5,30.66)})
    loose('#5b4c38',PLAIN,()=>{for(let i=0;i<30;i++){const f=at(i*12,.3);k.polygon([[0,0],[.26,0],[.26,.26],[0,.26]].map(([a,b])=>spot(f,a,.05,30.05+b)))}})
    // Balconies on brackets before the triple windows, small ones higher up.
    for(const [a,w,y,o] of [[-24,3.5,26.35,1.05],[-82,3.5,26.35,1.05],[-140,3.5,26.35,1.05],[163,3.5,26.35,1.05],[-66,1.3,31.2,.7],[-152,1.3,31.2,.7],[165,1.3,31.2,.7]]){
      const f=at(a,w),n=w>2?5:2;loose('#c9a878',PLAIN,()=>{block(f,-.05,w+.05,y-.22,y,o,-.6);for(let i=0;i<n;i++){const u=.2+(w-.4)*i/(n-1);block(f,u-.12,u+.12,y-.62,y-.2,o*.85,-.6,.25);block(f,u-.1,u+.1,y-1.05,y-.6,.3,-.6,.05)}block(f,0,w,y+.62,y+.74,o,o-.16);for(let i=0;i<=n*2;i++){const u=.06+(w-.12)*i/(n*2);block(f,u-.06,u+.06,y,y+.64,o-.02,o-.14)}for(const u of [0,w-.14])block(f,u,u+.14,y,y+.74,o,-.6)})
    }
    m.crown(x,z,r,37.4,{ink:WALL,out:.5,drop:1.35,breast:.55,high:.62,merlon:.75,gap:.45,cope:METAL});k.using({ink:METAL,kind:PLAIN},()=>k.cone(x,z,4.7,.2,37.7,38.75,20));loose(METAL,PLAIN,()=>{for(let i=0;i<20;i++){const b=i*Math.PI/10;k.beam([x+Math.sin(b)*4.6,37.75,z-Math.cos(b)*4.6],[x,38.8,z],.06,.08)}})
    // The stair tower.
    const [a,b]=SLIM,s=1.95,round=arc(a,b,s,0,360,28),side=(t,w)=>{const c=(t+TURN)/57.2958,q=[a+Math.sin(c)*s,b-Math.cos(c)*s],d=[-Math.cos(c)*w/2,-Math.sin(c)*w/2];return face([q[0]-d[0],q[1]-d[1]],[q[0]+d[0],q[1]+d[1]])},gaps=[],bends=[[TURN,1.35]]
    const hits=[];for(const [t,y,n] of [[0,18,2],[0,22.6,2],[8,27,1],[-14,31,1],[-14,35.4,1],[-14,38.8,1],[70,29,1],[90,36,1],[180,33,1],[190,39,1]]){const f=side(t,n*.6+.3);bends.push([t+TURN,n*.6+.3]);hits.push(y);gaps.push(...pointed(f,f.long/2,y,.42,1.15,{n,gap:.16,lace:false,sill:n>1,out:.12}))}
    {const f=side(0,1.35);gaps.push([f.at(.675),15.3,'pointed',.95,2.05,.3,'dark']);rim(f,.675,15.3,'pointed',.95,2.05,.2,.14);gaps.push([f.at(.675),11.7,'rect',.95,2,.3,'dark'])}
    wall(drum(a,b,s+.08,[[TURN,1.35]],24),7,14.8,gaps.filter(o=>o[1]<14),FOOT,ASHLAR);for(const [y0,y1] of [[14.8,17.7],[17.7,26],[26,30.7],[30.7,35],[35,38.7],[38.7,42]])wall(drum(a,b,s,bends.filter((_,i)=>i&&hits[i-1]>y0&&hits[i-1]<y1||!i&&y0<15),24),y0,y1,gaps.filter(o=>o[1]>y0&&o[1]<y1));loose(STONE,PLAIN,()=>{for(const y of [14.7,20.3,24.2,37.6])k.band(round,0,k.lengthOf(round),-.05,.13,y,y+.2)})
    m.crown(a,b,s,42.6,{ink:WALL,out:.42,drop:1.2,breast:.6,high:.6,merlon:.62,gap:.4,cope:METAL});k.using({ink:METAL,kind:PLAIN},()=>k.cone(a,b,2.1,.1,42.85,43.4,16))
    loose('#e4e2dc',PLAIN,()=>k.cone(a,b,.09,.05,43.2,51,8));loose(GOLD,PLAIN,()=>k.cone(a,b,.12,.02,51,51.3,8));loose('#d8d6d0',PLAIN,()=>{const q=i=>[a+.07+i*.42,b+Math.sin(i*1.5)*.13-i*.12];for(const [h0,h1,ink] of [[48.9,49.5,'#b8433a'],[49.5,50.1,'#f0eee8'],[50.1,50.7,'#26262a']])k.using({ink},()=>{for(let i=0;i<6;i++){const [c,d]=q(i),[e,g]=q(i+1),o=i*.08;k.quad([c,h0-o,d],[e,h0-o-.08,g],[e,h1-o-.08,g],[c,h1-o,d]);k.quad([e,h0-o-.08,g],[c,h0-o,d],[c,h1-o,d],[e,h1-o-.08,g])}})})
    // Steps up to its door: along the tower to a landing, then back.
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(-16,-9.2,-13.6,-7),10,15.25);const q=(u,v,y)=>[...P(u,v),y];k.stairs(q(-19.2,-8.6,13.4),q(-16,-8.6,15.25),1.3,{solidTo:10});k.solid(box(-20.6,-10.8,-19.2,-7.9),10,13.4);k.stairs(q(-16,-10.1,11.5),q(-19.2,-10.1,13.4),1.3,{solidTo:10})})
    for(const [u,v,g,h,y0,y1] of [[-13.6,-9.2,-16,-9.2,15.25,15.25],[-16,-9.25,-19.2,-9.25,15.25,13.4],[-16,-10.75,-19.2,-10.75,11.5,13.4],[-19.2,-10.75,-20.55,-10.75,13.4,13.4],[-20.55,-10.75,-20.55,-8,13.4,13.4]])loose(STONE,PLAIN,()=>{const [a,b]=P(u,v),[c,d]=P(g,h),n=Math.max(2,Math.round(Math.hypot(a-c,b-d)/.5));k.beam([a,y0+.95,b],[c,y1+.95,d],.24,.16);for(let i=0;i<=n;i++){const t=i/n;k.beam([a+(c-a)*t,y0+(y1-y0)*t-.05,b+(d-b)*t],[a+(c-a)*t,y0+(y1-y0)*t+.92,b+(d-b)*t],i%n?.12:.3)}})
  })

  // ------------------------------------------------------------------ The long range between the towers
  k.using(story(['Main range','Haupttrakt'],['Persius and Strack enlarged the small house from 1844 to 1849, when William had become heir to the throne. Every section got another height, so that it looks as if it had grown over centuries.','Persius und Strack vergrößerten das kleine Haus von 1844 bis 1849, nachdem Wilhelm Thronfolger geworden war. Jeder Abschnitt bekam eine andere Höhe, als wäre er über Jahrhunderte gewachsen.']),()=>{
    const body=(u0,v0,u1,v1,top,north=[],south=[],other=[],own={})=>{const ring=box(u0,v0,u1,v1),open=[...north,...south,...other];wall(grow(ring,.1),7,14.9,open.filter(o=>o[1]<14.5),FOOT,ASHLAR);wall(ring,14.9,top-1,open.filter(o=>o[1]>14.5));crest(ring,top,own);lead(u0+.3,v0+.3,u1-.3,v1-.3,top-.95);return ring}
    // The wing beside the towers.
    let n=front(0,-6,-16,-9),s=front(180,4,-16,-9);const a=n.on(-11.6),b=n.on(-14)
    body(-16,-6,-9,4,27,[a,b+.3].flatMap(u=>[...square(n,u,12.4,1.1,1.5),...square(n,u,17,1.35,2.4),...square(n,u,21.6,1.35,2.2),...[-.3,.3].flatMap(d=>square(n,u+d,24.7,.3,.65,1,null))]),
      [1.9,4.9].flatMap(u=>[...square(s,u,12.6,1.2,1.3),...square(s,u,16.6,1.5,2.4),...square(s,u,21.4,1.5,2.4)]));for(const f of [n,s]){string(f,14.8,0,f.long,.22,.2);string(f,20.4)}
    holes(s,25,spread(7,6))
    // The higher block with the bay towards the river.
    n=front(0,-7.5,-9,-2);s=front(180,4.5,-9,-2);const w=front(270,-9,-7.5,4.5),e=front(90,-2,-7.5,4.5)
    body(-9,-7.5,-2,4.5,30,[1.6,3.5,5.4].flatMap(u=>square(n,u,25.9,.85,1.1,1)),[...square(s,3.5,12.6,2,1.3,3),...square(s,3.5,16.6,2.2,2.4,3),...square(s,3.5,21.4,2.2,2.5,3),...[1.6,3.5,5.4].flatMap(u=>square(s,u,26.2,.9,1.6,1))]);for(const f of [n,s,w,e]){string(f,14.8,0,f.long,.22,.2);string(f,20.4);string(f,25.2)}
    const bay=[[-7.9,-7.4],[-3.1,-7.4],[-3.9,-9.2],[-7.1,-9.2]].map(q=>P(...q)),fs=facesOf(bay),cut=[];wall(grow(bay,.1),8,14.9,[],FOOT,ASHLAR)
    fs.forEach((f,i)=>{if(i===0)return;const l=f.long,big=l>2.5;for(const y of [16,20.7])cut.push(...lights(f,l/2,y,{n:big?2:1,w:big?1.05:.95,h:2.9,gap:.24,over:false,kind:'round',deep:.3,frame:[STONE,.12],bars:[2,4,WOOD]}));loose('#48525a',GLASS,()=>{const u=l/2;for(const q of big?[-.7,.7]:[0])k.polygon([[-.5,0],[.5,0],[.5,1.5],[-.5,1.5]].map(([a,b])=>spot(f,u+q+a,.12,12.4+b)))});loose(STONE,PLAIN,()=>{for(const [y,h,o] of [[14.8,.3,.24],[19.1,.2,.12],[20.2,.35,.24],[23.8,.2,.12],[24.4,.3,.3]])block(f,-.05,l+.05,y,y+h,o,-.1,o*.5);for(let u=.35;u<l-.2;u+=.42)for(const y of [15.15,19.35])block(f,u-.13,u+.13,y+.05,y+.55,.09)})})
    wall(bay,14.9,24.6,cut,STONE,PLAIN);k.using({ink:'#e3dcc8',kind:PLAIN},()=>{const top=grow(bay,.22);k.parapet(top,24.7,{thick:.25,breast:.5,high:.6,merlon:.5,gap:.3,loops:false})});for(const q of bay){const [x,z]=q;m.spire(x,z,.22,24.6,27,{n:4,turn:45+ALONG,lip:.05,point:false,ink:STONE})}
    // Two narrow links, set back above.
    for(const [u0,u1,v0,v1,top] of [[-2,1.4,-6,4.2,27.4],[9.4,12.4,-6,2,27.6]]){
      n=front(0,v0,u0,u1);s=front(180,v1,u0,u1);const c=n.long/2,open=u0<0?[...square(n,c,12.4,1.4,1.5),...square(n,c,17,1.5,2.5),...pointed(n,c,21.6,.66,2.5,{n:3,gap:.16,lace:false})]:[...pointed(n,c,15,1.05,3,{n:1,lace:false,back:'dark'}),...twin(n,c,22.2,1.7,2)]
      body(u0,v0,u1,v1,top,open,u0<0?[...square(s,c,12.8,1.2,1.2),...square(s,c,16.6,1.4,2.3),...square(s,c,21.6,1.4,2.2)]:[]);string(n,20.4);string(n,14.8,0,n.long,.22,.2);if(u0<0)rail(n,.1,n.long-.1,20.7,{h:.8,every:3})
    }
    // The block with the griffin, between square piers.
    n=front(0,-7,1.2,9.6);s=front(180,6,1.2,9.6);const c=n.long/2
    body(1.2,-7,9.6,6,28.6,[-1.85,1.85].flatMap(d=>[...square(n,c+d,12.3,1.7,1.5,3),...twin(n,c+d,16.6,2.05,2.9),...twin(n,c+d,22.3,2.05,2.3)]),[...[-2.4,2.4].flatMap(d=>twin(s,c+d,22,1.6,2.4)),...pointed(s,c,21.7,1,2.9,{n:1,lace:false}),...[-2.4,0,2.4].flatMap(d=>twin(s,c+d,16.2,1.6,2.6))])
    for(const f of [n,s]){string(f,14.8,0,f.long,.22,.2);string(f,20.9,0,f.long,.25,.28);rail(f,.6,f.long-.6,21.15,{h:.95,out:.2,ink:'#d0b186'});holes(f,25.6,spread(f.long,5,1.4))
      loose('#c3a877',PLAIN,()=>{block(f,.6,f.long-.6,26.4,27.1,.07);for(let u=1;u<f.long-.7;u+=.62)for(let j=0;j<6;j++){const q=t=>spot(f,u+Math.cos(t*Math.PI/3)*.24,.09,26.75+Math.sin(t*Math.PI/3)*.24);k.beam(q(j),q(j+1),.07,.06)}})}
    for(const [u,v] of [[1.4,-7.3],[9.3,-7.3],[1.3,7.2],[9.4,7.2]])post(u,v,8,30.2)
    {const q=box(2,6,8.7,7.7);wall(q,11,20.9,[1.4,3.35,5.3].map(u=>[front(180,7.7,2,8.7).at(u),14.6,'round',1.45,4.4,.5,'dark']),STONE,PLAIN);const g=front(180,7.7,2,8.7);string(g,20.7,0,g.long,.25,.2);rail(g,.1,g.long-.1,21,{out:-.1})}
    // The griffin before the wall, on a fluted bracket.
    loose(STONE,PLAIN,()=>{block(n,c-.32,c+.32,15,21,.5,-.1);for(const d of [-.2,0,.2])block(n,c+d-.06,c+d+.06,15.4,20.4,.56);block(n,c-.5,c+.5,20.6,21.2,.75);block(n,c-.36,c+.36,21.2,22.4,.6,.0)})
    loose(BRONZE,PLAIN,()=>{const q=(a,b,o)=>spot(n,c+a,.35+o,22.4+b);k.beam(q(-.25,.45,0),q(.3,.85,.1),.42,.45);k.beam(q(.3,.8,.1),q(.5,1.35,.15),.24,.26);k.beam(q(.45,1.35,.15),q(.8,1.28,.2),.18,.2);k.beam(q(.3,.7,.1),q(.42,0,.2),.13);k.beam(q(-.25,.4,0),q(-.32,0,.1),.2);for(const o of [-.2,.25])for(let i=0;i<4;i++)k.beam(q(-.05,.95,o),q(-.75+i*.18,1.95+i*.12,o*2),.09,.22)})
    // The slate point at the outer corner.
    const [x,z]=P(-16.9,4.9),z4=box(-18,3.8,-15.8,6);wall(grow(z4,.08),7,15.5,[],FOOT,ASHLAR);wall(z4,15.5,27.2);for(const f of facesOf(z4)){string(f,20.4);string(f,27,0,f.long,.3,.2);loose('#4a4032',PLAIN,()=>{block(f,f.long/2-.09,f.long/2+.09,23,25.6,.02,-.1);block(f,f.long/2-.5,f.long/2+.5,24.6,24.78,.02,-.1)})}
    m.turret(x,z,1.05,[26.6,27.2,28.4,28.4],{n:8,ink:STONE,turn:22.5+TURN,crenel:false,stem:false});m.spire(x,z,1.15,28.5,33,{n:8,turn:22.5+TURN,lip:.25,ink:'#6f7d88'});loose('#a7b3bb',PLAIN,()=>{for(let i=0;i<8;i++)for(const d of [-1,1]){const q=(j,y)=>{const a=(j*45+22.5+TURN)/57.2958,r=1.22*(33-y)/4.5;return [x+Math.sin(a)*r,y,z-Math.cos(a)*r]};k.beam(q(i,28.9),q(i+d,30.4),.07);k.beam(q(i,30.4),q(i+d,31.6),.06)}})
    // The low part at the great octagon, with its glass turret.
    s=front(180,4,9.6,15.2);wall(box(9.6,0,15.2,4),8,21,[...twin(s,2.6,16.6,2,2.8),...square(s,2.6,12.6,1.5,1.1)]);string(s,14.8,0,s.long,.22,.2);crest(box(9.6,0,15.2,4),22);lead(9.8,.2,15,3.8,21.1,.4)
    {const [x,z]=P(11,.3);wall(arc(x,z,1.3,0,360,14),20,28.2);k.using({ink:METAL,kind:PLAIN},()=>k.cone(x,z,1.45,.7,28.2,28.9,14));k.using({ink:'#c8d3d6',kind:GLASS,loose:true},()=>k.cone(x,z,.7,.1,28.9,29.3,14))}
  })

  // ------------------------------------------------------------------ The great octagon
  k.using(story(['Ballroom tower','Tanzsaal'],['The ballroom fills two storeys of the great octagon, below a starry vault. From 1871 it belonged to the summer palace of an emperor.','Der Tanzsaal füllt zwei Geschosse des großen Achtecks, unter einem Sternengewölbe. Seit 1871 gehörte er zum Sommersitz eines Kaisers.']),()=>{
    const ring=eight(...BALL,8.2),fs=facesOf(ring),open=[]
    fs.forEach((f,i)=>{
      const c=f.long/2;open.push(...pointed(f,c,29.2,.74,1.85,{n:3,gap:.32,lace:false,sill:false}))
      loose('#c3a877',PLAIN,()=>{block(f,.05,f.long-.05,28,28.7,.08);for(let u=.4;u<f.long-.2;u+=.5)for(const d of [-1,1])k.beam(spot(f,u-.2*d,.1,28.08),spot(f,u+.2*d,.1,28.62),.07,.05)});string(f,28.7);string(f,27.85);holes(f,27.2,spread(f.long,3,1.2))
      if(i===0){return}
      // One broad window in two lights above, under a gable of stone, and a pair below.
      const w=2.7,h=4.5;open.push([f.at(c),21.9,'pointed',w,h,.45,'pane']);rim(f,c,21.9,'pointed',w,h,.28,.16);rim(f,c,21.9,'pointed',w+.7,h+.45,.13,.22)
      loose('#d8cba9',PLAIN,()=>{const o=-.36,s=h-w*.86,q=(a,b)=>spot(f,c+a,o,21.9+b),line=(a,b,t=.1)=>k.beam(q(...a),q(...b),t,.1);line([0,0],[0,s+.3],.16);for(const e of [-1,1]){line([e*w*.25,0],[e*w*.25,s],.06);line([0,s-.1],[e*w*.25,s+w*.33]);line([e*w/2,s-.1],[e*w*.25,s+w*.33])}for(const y of [1,2])line([-w/2,y],[w/2,y],.06);for(let j=0;j<10;j++){const g=t=>[Math.cos(t*Math.PI/5)*w*.17,s+w*.47+Math.sin(t*Math.PI/5)*w*.17];line(g(j),g(j+1),.09)}})
      if(i<7)open.push(...pointed(f,c,15.2,1.35,5,{gap:.3}))
      string(f,20.9,0,f.long,.28,.42);if(i<7)rail(f,.2,f.long-.2,21.15,{h:.9,out:.32,ink:'#d0b186'})
    })
    wall(grow(ring,.12),8,14.6,[],FOOT,ASHLAR);wall(ring,14.6,33.2,open)
    ring.forEach((q,i)=>{const [a,b]=[(q[0]-20)*C+(q[1]+25)*S,-(q[0]-20)*S+(q[1]+25)*C],o=22.5-i*45+TURN;if(i!==0){prop(a,b,o,8,21,.9,1.3);const d=(22.5-i*45)/57.2958,u=a+Math.sin(d)*.35,v=b-Math.cos(d)*.35;needle(u,v,21,25.2,.55)}})
    k.using({ink:WALL,kind:BRICK},()=>{k.corbels(ring,32.3,{out:.55,high:1,wide:.3,every:.72});const big=grow(ring,.55);k.solid(big,33.2,33.6);k.parapet(big,33.6,{thick:.35,breast:.62,high:.66,merlon:.72,gap:.45,loops:false,cope:METAL})});loose(STONE,PLAIN,()=>{const big=grow(ring,.55);k.band(big,0,k.lengthOf(big),-.05,.12,33.15,33.35)})
    const [x,z]=P(...BALL);m.spire(x,z,7.7,33.55,35.2,{n:8,turn:22.5+TURN,lip:.1,point:false,seams:true});loose('#cfd8dc',PLAIN,()=>{k.cone(x,z,.9,.8,34.9,35.3,14);k.cone(x,z,.8,.1,35.3,35.6,14)})
    // The stair turret on its corner.
    const [a,b]=P(24.3,-9.2),t=arc(a,b,1.75,0,360,20),slits=[];for(const [w,y] of [[60,22],[20,26],[95,29.5],[40,31],[100,17]])slits.push([w+TURN,y,'slit',.35,1.2,.3,'dark']);wall(t,8,37,slits);loose(STONE,PLAIN,()=>{for(const y of [21,28.7,34.6])k.band(t,0,k.lengthOf(t),-.05,.13,y,y+.2)});m.crown(a,b,1.75,37.4,{ink:WALL,out:.4,drop:1.1,breast:.5,high:.6,merlon:.6,gap:.4,cope:METAL});k.using({ink:METAL,kind:PLAIN},()=>k.cone(a,b,1.9,.1,37.6,38.2,14))
  })

  // ------------------------------------------------------------------ Schinkel's house
  k.using(story(['Schinkel\'s house','Schinkels Haus'],['The first and smaller part was built from 1834 to 1835 by Karl Friedrich Schinkel. Princess Augusta had studied English country houses and sketched ideas of her own.','Den ersten, kleineren Teil baute Karl Friedrich Schinkel von 1834 bis 1835. Prinzessin Augusta hatte englische Landhäuser studiert und eigene Ideen gezeichnet.']),()=>{
    // The small octagon with the tall windows.
    const ring=eight(...SMALL,5.35),fs=facesOf(ring),open=[];fs.forEach((f,i)=>{if(i>3&&i!==7)return;const c=f.long/2;open.push(...pointed(f,c,23.2,.72,2,{gap:.28,lace:false}));if(i<4)open.push(...pointed(f,c,15.1,1.12,4.7,{gap:.26}));loose(STONE,PLAIN,()=>{block(f,.45,f.long-.45,20.2,20.5,.14);block(f,.45,f.long-.45,21.4,21.6,.12)});string(f,26.3)})
    wall(grow(ring,.14),9,14.9,[],FOOT,ASHLAR);wall(ring,14.9,27,open);crest(ring,28,{corb:false});{const [x,z]=P(...SMALL);m.spire(x,z,5.1,27,28.9,{n:8,turn:22.5+TURN,lip:0,point:false,seams:true})}
    ring.forEach((q,i)=>{if(i>4&&i<7)return;const [a,b]=[(q[0]-20)*C+(q[1]+25)*S,-(q[0]-20)*S+(q[1]+25)*C],d=(22.5-i*45)/57.2958;prop(a+Math.sin(d)*.3,b-Math.cos(d)*.3,22.5-i*45+TURN,9,22.6,.85,1.5)})
    // The connecting wing between the two octagons.
    let f=front(270,17,-19.4,-10);const list=[1.6,4,6.4];wall(box(17,-20,25,-9.5),9,25,list.flatMap(u=>[...square(f,u,15.4,1.15,2.5),...square(f,u,21,1.15,2.2)]));string(f,20.2);string(f,14.7,0,f.long,.22,.16);crest(box(17,-20,25,-9.5),26);lead(17.3,-19.7,24.7,-9.8,25,1)
    // The small porch in the corner, with a gallery on it.
    {const q=arc(...P(16.2,-12.6),1.75,22.5+TURN,TURN-337.5,8),o=facesOf(q).flatMap((g,i)=>i<4?pointed(g,g.long/2,15,.8,3.2,{n:1,lace:false,sill:false}):[]);wall(q,9,20.9,o,STONE,PLAIN);for(const g of facesOf(q).slice(0,5)){string(g,20.7,0,g.long,.28,.2);rail(g,.05,g.long-.05,21,{h:.85,every:2,ink:'#d0b186'})}for(const w of [16.9])needle(w,-14.5,20.9,24,.4)}
    // The main block towards the garden.
    f=front(0,-29.6,24.2,40.4);const on=f.on,W=[]
    W.push(...square(f,on(28),20.7,3,2.4,3),...square(f,on(33.6),15.3,3,2.9,3),...square(f,on(33.6),20.8,2.3,1.9,3),...square(f,on(38.4),15.3,2.5,2.9,2),...square(f,on(38.4),20.8,1.7,1.9,2))
    const E=front(90,40.7,-29.6,-17),es=[2.4,6.3,10.2].flatMap(u=>[...square(E,u,15.3,1.7,2.7),...square(E,u,20.6,1.6,1.9)]),Q=box(24.2,-29.6,40.7,-17);wall(grow(Q,.12),9,14.8,[],FOOT,ASHLAR);wall(Q,14.8,24,[...W,...es]);string(f,14.7,0,f.long,.22,.2);string(E,14.7,0,E.long,.22,.2);crest(Q,25.1,{corb:false});string(f,23.7);string(E,23.7);lead(24.6,-29.2,40.3,-17.4,24.1,.9)
    loose('#4a4032',PLAIN,()=>{for(const y of [16.5,19.2,21.9])block(f,on(24.55)-.14,on(24.55)+.14,y,y+1,.02,-.1)})
    for(const [u,v] of [[25.4,-29.9],[31.2,-29.9]])pier(u,v,9,27.3);for(const [u,v] of [[36.2,-29.9],[40.5,-29.7]])needle(u,v,9,28.6,.95)
    pier(40.7,-17,9,27.4);pier(36.8,-10,9,27.4,.42);pier(27.2,-9.8,9,28.6,.45)
    // The bay window of the living room.
    const bay=[[25.9,-29.5],[30.2,-29.5],[29.4,-31.4],[26.7,-31.4]].map(q=>P(...q)),cut=facesOf(bay).flatMap((g,i)=>i?pointed(g,g.long/2,15.2,g.long>2?1:.95,2.9,{n:g.long>2?2:1,gap:.2,lace:true,deep:.2}):[]);wall(grow(bay,.12),9,14.9,[],FOOT,ASHLAR);wall(bay,14.9,18.7,cut,STONE,PLAIN);loose(STONE,PLAIN,()=>{const o=grow(bay,.2);k.solid(o,18.5,18.8);k.parapet(o,18.8,{thick:.2,breast:.2,high:.55,merlon:.36,gap:.24,loops:false})});k.using({ink:METAL,kind:PLAIN},()=>k.lid(grow(bay,-.05),18.95))
    // The rooms towards the yard.
    const y=front(180,-9.9,25,37),e=front(90,37,-17.4,-9.9),low=box(24.6,-17.4,37,-9.9);wall(low,9,22.6,[...[3.4,6.2,9].flatMap(u=>[...square(y,u,13.2,1.4,2.2),...square(y,u,18.6,1.4,2)]),...[2.2,5.2].flatMap(u=>square(e,u,18.6,1.3,2)),[y.at(11),12,'round',1.1,2.3,.3,'dark']]);crest(low,23.6,{corb:false});lead(25,-17,36.7,-10.2,22.6,.8)
    // Creepers on the front.
    for(const [u,w,h] of [[24.6,1,20.4],[30.6,1.2,19.6],[32,.8,18.6]])creeper(f,on(u)-w/2,on(u)+w/2,14.6,h);creeper(fs[1],.4,1.2,14.8,20.3);creeper(fs[0],3,3.8,14.8,19.6)
  })

  k.using(story(['Arbour with arches','Laubengang'],['Four arches frame the view over the river Havel to Glienicke Bridge.','Vier Bögen rahmen den Blick über die Havel zur Glienicker Brücke.']),()=>{
    const list=Array.from({length:4},(_,i)=>1.75+i*3.3),r=1.3,L=13.4,shape=c=>[[c-r,HIGH+.05],[c+r,HIGH+.05],...Array.from({length:11},(_,i)=>{const a=i*Math.PI/10;return [c+r*Math.cos(a),17.2+1*Math.sin(a)**.8]})]
    for(const [n,v] of [[0,-29.2],[180,-24.9]]){const f=front(n,v,41,41+L);k.using({ink:STONE,kind:PLAIN},()=>{k.plate(f.frame(L/2,-.2),[[-L/2,9],[L/2,9],[L/2,19.2],[-L/2,19.2]],list.map(c=>shape(c-L/2+.0)),.4);for(const c of list){const s=shape(c);for(let i=1;i<s.length;i++){const a=s[i],b=s[(i+1)%s.length];k.quad(spot(f,a[0],0,a[1]),spot(f,b[0],0,b[1]),spot(f,b[0],-.4,b[1]),spot(f,a[0],-.4,a[1]))}}});loose('#7f9bb5',PLAIN,()=>{block(f,-.05,L+.05,19.1,19.4,.12,-.45);for(let u=.25;u<L;u+=.5)block(f,u-.12,u+.12,18.8,19.1,.07)});for(const c of [...list.map(c=>c-1.65),L-.05]){const [x,z]=f.at(c,.15),u=(x-20)*C+(z+25)*S,w=-(x-20)*S+(z+25)*C;needle(u,w,10,21.8,.5)}}
    const f=front(90,54.4,-29.2,-24.9);k.using({ink:STONE,kind:PLAIN},()=>block(f,0,f.long,9,HIGH+.9,0,-.4));k.using({ink:STONE,kind:PLAIN},()=>block(f,0,f.long,18.4,19.2,0,-.4));k.using({ink:'#7a6446',kind:EARTH},()=>k.solid(box(41.2,-28.8,54.1,-25.3),18.75,19.15));k.using({ink:MOSAIC,kind:PAVING},()=>k.solid(box(41,-29,54.2,-25.1),11,HIGH+.06,{under:false}))
  })

  // ------------------------------------------------------------------ Gardens
  k.using(story(['Terraces','Terrassen'],['Prince Pückler laid out the park from 1843 on, after Lenné. White mosaic paths, flower beds and gilded baskets lie before the windows of the rooms.','Fürst Pückler gestaltete den Park ab 1843, nach Lenné. Weiße Mosaikwege, Blumenbeete und vergoldete Körbe liegen vor den Fenstern der Wohnräume.']),()=>{
    const slab=(ring,y,ink=MOSAIC,kind=PAVING,deep=1.6)=>k.using({ink,kind,loose:true},()=>k.solid(ring,y-deep,y,{under:false})),bed=(a,b,c,d,y)=>{slab(box(a,b,c,d),y+.1,'#69483f',EARTH,.4);k.using({ink:'#7d8f4c',kind:LEAVES,loose:true},()=>{const n=Math.max(1,Math.round((c-a)/1.9));for(let i=0;i<n;i++)for(let j=0;j<14;j++){const q=t=>{const g=t*.72,r=.72*(1-t/19)*Math.min(1.15,(d-b)/2.6),[x,z]=P(a+(i+.5)*(c-a)/n+Math.cos(g)*r*Math.min(1.1,(c-a)/n/1.7),(b+d)/2+Math.sin(g)*r*1.35);return [x,y+.14,z]};k.beam(q(j),q(j+1),.16,.1)}})}
    const tub=(u,v,y,s=1)=>{const [x,z]=P(u,v);loose('#7fa595',PLAIN,()=>k.cone(x,z,.34*s,.42*s,y,y+.55*s,10,{under:false}));loose('#6a5540',PLAIN,()=>k.cone(x,z,.06,.05,y+.5*s,y+1.6*s,6,{under:false}));k.using({ink:'#486a2f',kind:LEAVES,loose:true},()=>{k.cone(x,z,.3*s,.62*s,y+1.3*s,y+1.65*s,9);k.cone(x,z,.62*s,.62*s,y+1.65*s,y+1.95*s,9);k.cone(x,z,.62*s,.2*s,y+1.95*s,y+2.4*s,9)})}
    // Walls of the garden terrace with creepers and the rail above.
    const g=TERRACE+.06,h=HIGH+.06,low=[[0,-40,9.2,36],[270,9.2,-40,-26.4],[270,9.2,-20.6,-7.2]]
    slab(box(9.2,-40,36.2,-26),g);slab(box(9.2,-26.4,24,-7.4),g);slab(box(36,-37,41,-29.4),h);slab(box(40.8,-36.4,54.6,-29),h)
    for(const [n,c,a,b] of low){const f=front(n,c,a,b);k.using({ink:RUBBLE,kind:ASHLAR},()=>block(f,-.1,f.long+.1,9,g-.1,.22,-.3,.3));loose(STONE,PLAIN,()=>block(f,-.15,f.long+.15,g-.12,g+.06,.32,-.35));rail(f,0,f.long,g+.06);if(n===0)for(let u=.2,i=0;u<f.long-1.8;u+=1.5,i++)creeper(f,u,u+1.3+(i*5%4)*.24,11.3,13+(i*7%5)*.2,.24)}
    {const f=front(0,-36.4,40.6,54.6),e=front(90,54.6,-36.4,-29.3);for(const q of [f,e]){k.using({ink:RUBBLE,kind:ASHLAR},()=>block(q,-.1,q.long+.1,9,h-.1,.22,-.3,.3));loose(STONE,PLAIN,()=>block(q,-.15,q.long+.15,h-.12,h+.06,.32,-.35));rail(q,0,q.long,h+.06)}for(let u=.2,i=0;u<f.long-1.6;u+=1.35,i++)creeper(f,u,u+1.5+(i*5%4)*.1,11.4,13.7+(i*7%5)*.2,.24)}
    // The gatehouse under the terrace.
    {const q=box(35.9,-41.3,40.6,-36.5),f=front(0,-41.3,35.9,40.6),c=f.long/2;wall(q,9,h,[[f.at(c),11.9,'round',1.9,2.2,.5,'dark']],STONE,ASHLAR);loose(STONE,PLAIN,()=>m.arch(f,c,11.9,13.15,.98,.24,.14));for(const s of [[0,-41.3,35.9,40.6],[90,40.6,-41.3,-36.6],[270,35.9,-41.3,-35.4]]){const w=front(...s);string(w,h-.15,0,w.long,.2,.2);rail(w,0,w.long,h+.06)}for(const u of [36,40.5]){const [x,z]=P(u,-41.3);loose(STONE,PLAIN,()=>k.box(frame(x,z,ALONG),.75,.75,9,16.2))}slab(box(36.1,-41.1,40.4,-36.5),h+.02);k.using({ink:WOOD,kind:PLAIN,loose:true},()=>{block(f,c-.95,c-.03,11.9,13.6,-.3,-.45);block(f,c+.03,c+.95,11.9,13.6,-.3,-.45)})}
    k.using({ink:'#e8e4da',kind:PLAIN,loose:true},()=>{const q=(u,v,y)=>[...P(u,v),y];k.stairs(q(33.9,-33.4,g),q(36.1,-33.4,h),3);k.stairs(q(4.6,-23.5,YARD+.1),q(9.6,-23.5,g),5.6,{solidTo:10,tread:.38});for(const v of [-26.6,-20.4])k.solid(box(6.6,v-.3,9.6,v+.3),10,13)});for(const v of [-26.6,-20.4])for(const [u,y] of [[9.3,g],[6.9,13]]){const [x,z]=P(u,v);loose(STONE,PLAIN,()=>k.box(frame(x,z,ALONG),.8,.8,y-1,y+1));vase(x,y+1,z,.9,{fill:'#5d7a38'})}
    // Lawns, beds and dark lines of the mosaic.
    for(const [a,b,c,d] of [[16.6,-38.1,27,-34.1],[33.6,-38.1,35.6,-35.6],[23.8,-32.2,35.4,-30.8]])slab(box(a,b,c,d),g+.06,GRASS,EARTH,.5);bed(10.6,-38.1,15.5,-34,g);bed(28.2,-38.1,32.8,-34.1,g);bed(10.6,-32,15.2,-27.8,g);bed(10.6,-19.6,15.4,-16.6,g)
    slab(box(41.2,-35.8,53.4,-33.9),h+.06,GRASS,EARTH,.5);for(let i=0;i<4;i++)slab(box(41.3+i*3.2,-32,43.7+i*3.2,-29.6),h+.06,GRASS,EARTH,.5)
    loose('#59616a',PLAIN,()=>{const line=(a,b,c,d,y=g)=>k.solid(box(a,b,c,d),y-.2,y+.015,{under:false});line(9.9,-39,35.4,-38.86);line(9.9,-33.6,35,-33.46);line(9.9,-32.5,24,-32.36);line(9.9,-39,10.04,-27);line(16,-38,16.12,-34);line(27.5,-38,27.62,-34);line(33.1,-38,33.22,-34);line(37,-40.4,37.12,-30,h);line(39.6,-40.4,39.72,-30,h)
      for(const [u,v,y] of [[11.4,-23.5,g],[38.3,-39,h],[38.3,-35.4,h],[38.3,-31.8,h]]){const [x,z]=P(u,v),q=y>g?.62:1.3;for(let i=0;i<16;i++){const a=i*Math.PI/8,s=t=>[x+Math.cos(t)*q,y+.02,z+Math.sin(t)*q];k.beam(s(a),s(a+Math.PI/8),.12,.05);k.beam([x+Math.cos(a)*q*.3,y+.02,z+Math.sin(a)*q*.3],[x+Math.cos(a)*q*.9,y+.02,z+Math.sin(a)*q*.9],.08,.05)}}})
    // The gilded flower fountain.
    {const [x,z]=P(21.8,-36),y=g+.1;loose(GOLD,IRON,()=>{for(let i=0;i<28;i++){const a=i*Math.PI/14,b=a+Math.PI/14,q=(t,r,e)=>[x+Math.cos(t)*r,y+e,z+Math.sin(t)*r];k.beam(q(a,1.9,.85),q(b,1.9,.85),.07);k.beam(q(a,1.85,.05),q(b,1.85,.05),.06);k.beam(q(a,1.85,.05),q(b,1.9,.85),.045);k.beam(q(b,1.85,.05),q(a,1.9,.85),.045)}k.cone(x,z,.62,.38,y,y+1.3,14);k.cone(x,z,.38,.6,y+1.3,y+1.6,14);k.cone(x,z,.6,1.5,y+1.6,y+2.1,20);k.cone(x,z,.08,.06,y+2.1,y+4.2,8);k.cone(x,z,.1,.55,y+3.3,y+3.6,14);k.cone(x,z,.05,.3,y+4.2,y+4.5,10)});k.using({ink:'#6b8a45',kind:LEAVES,loose:true},()=>{k.cone(x,z,1.75,1.4,y,y+.55,18,{under:false});k.cone(x,z,1.35,.4,y+2.05,y+2.6,16);k.cone(x,z,.5,.15,y+3.58,y+3.85,12)});loose('#e7e3ee',LEAVES,()=>{for(let i=0;i<16;i++){const a=i*2.4,r=.45+(i%4)*.3;k.cone(x+Math.cos(a)*r,z+Math.sin(a)*r,.14,.05,y+2.3,y+2.75,5)}})}
    for(const [u,v,y] of [[10,-34.8,g],[10,-28.6,g],[16.2,-33.8,g],[13.2,-20,g],[10.2,-15,g],[10.3,-11.4,g],[13,-13,g],[27,-32,g],[31,-32,g],[42.7,-32.8,h],[46,-32.8,h],[49.2,-32.8,h],[52.4,-32.8,h]])tub(u,v,y)
    // Round pool below the stairs, with its Gothic fountain.
    {const [x,z]=P(-5.5,-23.6),y=YARD+.12,ring=arc(x,z,7.2,0,360,48),hole=arc(x,z,4.75,0,360,48);k.using({ink:MOSAIC,kind:PAVING,loose:true},()=>k.solid(ring,y-1.4,y,{holes:[hole],under:false}));slab(box(1,-25.6,4.9,-21.4),y);loose('#e4e0d6',PLAIN,()=>k.solid(arc(x,z,5,0,360,48),y-.5,y+.3,{holes:[arc(x,z,4.6,0,360,48)]}));k.using({ink:'#4b5a50',kind:WATER,loose:true},()=>k.lid(hole,y+.08))
      loose('#59616a',PLAIN,()=>{for(let i=0;i<24;i++){const a=i*Math.PI/12,q=t=>[x+Math.cos(t)*6.9,y+.01,z+Math.sin(t)*6.9];k.beam(q(a),q(a+Math.PI/12),.12,.05)}})
      loose('#a39c8a',PLAIN,()=>{k.cone(x,z,1.05,.8,y-.4,y+.9,8);k.cone(x,z,.95,.95,y+.9,y+1.05,8);k.cone(x,z,.6,.55,y+1.05,y+2.4,8);for(let i=0;i<4;i++){const a=(i*90+TURN+45)/57.2958;m.spire(x+Math.sin(a)*.62,z-Math.cos(a)*.62,.16,y+1.05,y+3.1,{n:4,lip:0,point:false,ink:'#a39c8a'})}k.cone(x,z,.75,.75,y+2.4,y+2.6,8)});figure(x,y+2.6,z,1.7,{ink:'#8f9a90',turn:300})
      for(const [u,v] of [[1.6,-19],[3.4,-17],[-2,-14.6],[-6,-13.4],[-10,-14.4],[3,-28.8],[.6,-31],[-3.4,-33],[-8,-33],[4.4,-32]]){const [a,b]=P(u,v);tub(u,v,ground(a,b)-.05,.95)}
      for(const [u,v,r,ink] of [[-.8,-16.4,1.1,'#b7506a'],[-10.6,-12,1,'#c4923f'],[3.6,-30.6,1.1,'#a8455f'],[-1,-35.4,1.2,'#c67a35']]){const [a,b]=P(u,v),y=ground(a,b);k.using({ink:'#5b4a35',kind:EARTH,loose:true},()=>k.cone(a,b,r,r*.8,y-.2,y+.16,14,{under:false}));loose(ink,LEAVES,()=>{for(let i=0;i<14;i++){const t=i*2.4,q=r*.85*Math.sqrt((i+.5)/14);k.cone(a+Math.cos(t)*q,b+Math.sin(t)*q,.2,.08,y+.1,y+.45,5,{under:false})}})}
    }
    // A bed in a ring of box before the stair tower.
    {const [x,z]=P(-19.4,-16.4),y=ground(x,z);k.using({ink:'#48672d',kind:LEAVES,loose:true},()=>{k.solid(arc(x,z,2.9,0,360,28),y-.4,y+.42,{holes:[arc(x,z,2.45,0,360,28)],under:false});k.cone(x,z,1,.8,y-.3,y+.45,12,{under:false})});loose(BRONZE,PLAIN,()=>k.cone(x,z,.15,.12,y,y+1.2,8));vase(x,y+1.1,z,1.1,{ink:BRONZE,fill:'#5f7d3a'})}
    // Stepped terraces with clipped limes behind the castle.
    for(let i=0;i<7;i++){
      const u0=-18.2+i*4.2,u1=u0+4.2,q=P(u0+2.1,12),r=P(u0+2.1,18),y=Math.max(11.2,ground(...q))+.25,w=ground(...r)+.25
      for(const [v0,v1,e] of [[9.4,13.8,y],[16.4,20.8,w]]){
        slab(box(u0,v0,u1,v1),e,GRASS,EARTH,1.8);const s=front(180,v1,u0,u1),n=front(0,v0,u0,u1),x=front(270,u0,v0,v1)
        for(const [f,on] of [[v0<10?n:s,true],[x,false]]){loose('#c2a57c',PLAIN,()=>{block(f,0,f.long,e-2,e+.12,.12,-.2);if(on){block(f,0,f.long,e+.66,e+.8,.14,-.18);for(let t=.3;t<f.long;t+=.42)block(f,t-.07,t+.07,e+.1,e+.68,.04,-.1)}});if(on){const [a,b]=f.at(v0<10?f.long:0,-.05);loose('#c2a57c',PLAIN,()=>k.box(frame(a,b,ALONG),.5,.5,e-1.5,e+1));vase(a,e+1,b,.75,{ink:'#c2a57c',fill:'#66813c'})}}
        const [a,b]=P(u0+2.1,v0<10?12.4:17.7);loose('#6d5a45',PLAIN,()=>k.cone(a,b,.13,.1,e-.2,e+2.2,7,{under:false}));k.using({ink:i%2?'#567a33':'#4f722f',kind:LEAVES,loose:true},()=>{k.cone(a,b,.7,1.5,e+1.7,e+2.4,10);k.cone(a,b,1.5,1.55,e+2.4,e+3.2,10);k.cone(a,b,1.55,.5,e+3.2,e+4.2,10)})
      }
    }
  })

  // ------------------------------------------------------------------ The kitchen building behind
  k.using(story(['Kitchen','Küche'],['The kitchen stood apart so that no smell and no fire could reach the rooms. A tunnel led from here to the castle.','Die Küche stand abseits, damit weder Geruch noch Feuer die Räume erreichten. Ein Gang führte von hier zum Schloss.']),()=>{
    const ring=[[8,58.3],[12.6,67.8],[21.3,63.8],[25.9,73.5],[36,68.9],[31.2,55.2],[27.4,47.6]],fs=facesOf(ring),open=[]
    for(const f of fs){const n=Math.max(1,Math.floor(f.long/3.1));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;open.push(...pointed(f,u,18,.7,1.9,{gap:.2,lace:false}),...square(f,u,22.2,1.2,1.7),...square(f,u,25.4,.9,1.1,1,null))}string(f,20.9);string(f,24.4)}
    wall(ring,12,28.4,open);crest(ring,29.4);k.using({ink:METAL,kind:PLAIN},()=>k.lid(grow(ring,-.3),28.6));for(const [x,z] of ring)post((x-20)*C+(z+25)*S,-(x-20)*S+(z+25)*C,12,31.4,1.1)
  })
}

export const castle=surveyed({
  id:'babelsberg',region:'potsdam',name:['Babelsberg Palace','Schloss Babelsberg'],place:['Germany','Deutschland'],spot:[13.0928,52.4073],zero:40,survey:120,park:90,office:'bb',
  look:{wall:[WALL,PLASTER],trim:STONE,chimneys:false,windows:null,finial:0,roof:[METAL,PLAIN],parts:[],without:[[-30,-32],[48,-75],[66,-62],[50,-20],[40,80],[0,80]]},
  more,level:[[box(11.8,-37.6,34,-13.5),13.7],[box(36,-34,52.4,-26),14.6],[box(8.6,-43.4,41.6,-37.6),11.9],[box(41.6,-42,58,-34),12.1],[arc(...P(-5.5,-23.6),8.4,0,360,24),11.4],[box(1,-28,9.4,-19),11.4]],
  clear:(x,z)=>{const u=(x-20)*C+(z+25)*S,v=-(x-20)*S+(z+25)*C;return u>-26&&u<56&&v>-12&&v<22||u>8&&u<57&&v>-52&&v<=-12||u>-24&&u<=8&&v>-36&&v<=-12||Math.hypot(x-21,z-60)<18},
  about:['Plan, heights and ground come from the official survey and aerial picture of today. The castle is drawn by hand on them. The side to the river, the two octagons, the round towers and the terrace were compared with photographs. The east side, the yard, the south side of the ballroom and the kitchen building are partly estimated. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus amtlicher Vermessung und Luftbild von heute. Das Schloss ist darauf von Hand gezeichnet. Flussseite, beide Achtecke, Rundtürme und Terrasse wurden mit Fotografien verglichen. Ostseite, Wirtschaftshof, Südseite des Tanzsaals und Küchenbau sind teilweise geschätzt. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The summer palace of Emperor William I, built from 1834 to 1849 in the English Gothic style.','Der Sommersitz Kaiser Wilhelms I., gebaut von 1834 bis 1849 im englisch-gotischen Stil.']]],
  mini:{view:[[20,20,-20],322,22,190],foot:10},
  home:[[22,20,-34],345,24,96],
  sights:[[['Side to the river','Flussseite'],[...P(8,-8)].flatMap((q,i)=>i?[21,q]:[q]),292,14,56],[['Round towers','Rundtürme'],[...P(-16,-3)].flatMap((q,i)=>i?[25,q]:[q]),200,8,58],[['Ballroom tower','Tanzsaal'],[...P(17,-10)].flatMap((q,i)=>i?[23,q]:[q]),290,16,34],[['Schinkel\'s house and garden','Schinkels Haus und Garten'],[...P(28,-31)].flatMap((q,i)=>i?[18,q]:[q]),345,15,40],[['Terraces with limes','Lindenterrassen'],[...P(-3,8)].flatMap((q,i)=>i?[17,q]:[q]),190,18,55],[['From above','Von oben'],[24,16,-32],325,55,125]],
  story:[['Prince William of Prussia and his wife Augusta had a small summer castle built here from 1834 on. Schinkel designed it, Persius and Strack enlarged it by 1849.','Prinz Wilhelm von Preußen und seine Frau Augusta ließen hier ab 1834 ein kleines Sommerschloss bauen. Schinkel entwarf es, Persius und Strack erweiterten es bis 1849.'],
    ['William spent more than fifty summers here, as prince, as king and from 1871 as German Emperor. In 1862 he met Otto von Bismarck in this park and made him head of the government.','Wilhelm verbrachte hier mehr als fünfzig Sommer, als Prinz, als König und ab 1871 als Deutscher Kaiser. 1862 traf er in diesem Park Otto von Bismarck und machte ihn zum Regierungschef.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/schloss-babelsberg/']]
})
