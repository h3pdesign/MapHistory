import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {roofer} from './roofs.js'
import {arc,ASHLAR,DARK,GLASS,PAVING,PLAIN,outline,PLASTER,SLATE as slateKind,TILES,within} from './kit.js'

// The castle is drawn by hand after plans of 1878 and 1996, photographs and the surface model (1 m); the canons' houses round the
// square come from the survey. Heights are metres over 100; the square lies at 45.6. Rings run as on a map against the clock.
const WHITE='#e9e6de',TRIM='#dedacf',LEAD='#8b959d',SLATE='#434a54',TILE='#a25b3f',DUSK='#6d6456',SAND='#867b68',BLACK='#5f564b',COPPER='#7fb09d',OCHRE='#d8c08a',WOODEN='#5a4336',EAVES=66.6
// Everything measured inside these outlines is drawn by hand.
const OWN=[[[-59,-14],[-27,-40],[-12,-54],[-12,-74],[14,-74],[24,-46],[36,-36],[52,-16],[38,-1],[24,-2],[0,-20],[-26,-26],[-46,2]]]

/** A place in the cathedral's own plan: a metres from the towers to the choir, b metres from north to south. */
const D=(a,b)=>[-13.8+a*.951+b*.3095,11.4-a*.311+b*.951]
const DOM=[[-31,-4],[36,-4],[36,4],[72,4],[72,19],[52,19],[52,24],[44,24],[44,30],[26,30],[26,28],[-31,28]].map(q=>D(...q))
const SQUARE=[[-61,16],[-51,-4],[-39.5,-14],[-25,-29.6],[-18.6,-28.6],[-10.6,-21],[-2.8,-28.6],[1.6,-28.6],[8,-19],[7,-10],[12,-7],[16,-1],[16,3],[36,24],[38,36],[18,46],[2,51],[-14,56],[-34,61],[-52,63],[-70,61],[-78,48]]
const mid=r=>[0,1].map(i=>r.reduce((n,q)=>n+q[i]/r.length,0))

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>!within(DOM,x,z)&&!OWN.some(q=>within(q,x,z)));pave(data,SQUARE)
  const m=carpenter(k,{stone:WHITE,trim:TRIM,roof:TILE,dark:'#4a4138',bar:WOODEN}),{pane,loose,block,arch}=m,R=roofer(k,m,{ink:TILE,edge:'#5b5f63',metal:'#c9a24a'}),{up}=R
  const u=(o,draw)=>k.using(o,draw),item=(name,text,draw)=>u({item:{name,text}},draw),P=([x,z],y)=>[x,y,z],sides=ring=>ring.map((q,i)=>F(q,ring[(i+1)%ring.length]))
  const low=f=>Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.4))))-1.6
  const wall=(f,y1,ops=[],{ink=WHITE,kind=PLASTER,y0=low(f),o=0}={})=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops,o))
  /** Several level or leaning faces of a roof. */
  const roof=(list,ink=TILE)=>u({ink,kind:ink===TILE?TILES:slateKind},()=>list.forEach(q=>q.length>3?(up([q[0],q[1],q[2]]),up([q[0],q[2],q[3]])):up(q)))
  const ledge=(f,y,a=0,b=f.long,out=.16)=>loose(LEAD,PLAIN,()=>block(f,a,b,y-.1,y+.14,out*.4,-.05,out))
  /** The curtain window of Arnold of Westphalia: hanging arcs that rise to a point. */
  const drape=(w,h)=>{const a=w/2,half=[[a,h-.38*w],[a*.36,h-.13*w],[0,h]],r=[];for(let j=0;j<2;j++)for(let i=0;i<4;i++){const t=i/4,[p,q]=[half[j],half[j+1]];r.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-Math.sin(t*Math.PI)*.07*w])}return [[-a,0],[a,0],...r,[0,h],...r.toReversed().map(([x,y])=>[-x,y])]}
  const vor=(f,c,y,w,h,{n=w>1.7?3:w>1?2:1,deep=.4,ink=TRIM,up:rows=Math.round(h/.95),back='pane',out=.09}={})=>{
    const ring=drape(w,h),t=.17+w*.03,big=drape(w+2*t,h+t),q=(r,o)=>spot(f,c+r[0],o,y+r[1]),e=ring.length
    loose(ink,PLAIN,()=>{for(let i=1;i<e;i++){const j=(i+1)%e;k.quad(q(big[i],out),q(big[j],out),q(ring[j],out),q(ring[i],out));k.quad(q(big[j],out),q(big[i],out),q(big[i],0),q(big[j],0))}block(f,c-w/2-t-.06,c+w/2+t+.06,y-.18,y,.16);for(let i=1;i<n;i++){const x=-w/2+w*i/n;block(f,c+x-.07,c+x+.07,y,y+h-(n>2||n===1?.17*w:.05),.1-deep,-deep)}})
    loose(WOODEN,PLAIN,()=>{for(let i=1;i<=rows;i++){const v=y+(h-.4*w)*i/rows;block(f,c-w/2,c+w/2,v-.04,v+.04,.06-deep,-deep)}})
    return [[f.at(c),y,ring,w,h,deep,back]]
  }
  /** A grille before a window of the ground floor. */
  const grille=(f,c,y,w,h)=>loose('#4b4d50',PLAIN,()=>{const n=Math.round(w/.34),e=w/n,rows=Math.round(h/e);for(let i=0;i<n;i++)for(let j=0;j<rows;j++)for(const s of [0,1]){const a=c-w/2+i*e;k.beam(spot(f,a+s*e,.16,y+j*h/rows),spot(f,a+(1-s)*e,.16,y+(j+1)*h/rows),.03,.03)}})
  /** The stone flower on a gable. */
  const flower=(x,y,z,s=1,ink=TRIM)=>loose(ink,PLAIN,()=>{k.cone(x,z,.12*s,.07*s,y-.2,y+1.2*s,6);for(const [v,r] of [[.55,.36],[.95,.2]]){k.cone(x,z,.09*s,r*s,y+(v-.14)*s,y+v*s,8);k.cone(x,z,r*s,.08*s,y+v*s,y+(v+.16)*s,8)}k.cone(x,z,.13*s,.02,y+1.15*s,y+1.45*s,6)})
  const cope=(f,a,b,ya,yb,o=.1,w=.42)=>loose(LEAD,PLAIN,()=>k.beam(spot(f,a,-.12,ya),spot(f,b,-.12,yb),w+o,.16))
  /** A tall gable of stone over the eaves; slope [eaves, ridge, way between]. */
  const lucarne=(f,c,[e,t,run],{w=2.9,h=5.9,top=77.2,sill=67.5}={})=>{
    const q=f.part(c-w/2,c+w/2,.06),d=y=>-(y-e)/(t-e)*run-.2,s=e+h,ring=[[0,e-.1],[w,e-.1],[w,s],[w/2+.2,top],[w/2-.2,top],[0,s]]
    u({ink:WHITE,kind:PLASTER},()=>{front(k,q,ring,[...vor(q,w/2,sill,1.3,3.9),...sill+8<top?[[q.at(w/2),sill+6.3,'segment',.62,1.05,.3,'pane']]:[]]);for(const [a,b] of [[0,0],[w,1]]){const r=[spot(q,a,0,e),spot(q,a,0,s),spot(q,a,d(s),s)];k.polygon(b?r.reverse():r)}})
    loose(TRIM,PLAIN,()=>{for(const a of [-.06,w-.3])block(q,a,a+.36,e-.1,s,.16);for(const s1 of [-1,1]){const [x,z]=q.at(w/2+s1*(w/2),.12);k.cone(x,z,.2,.14,s-.15,s+.3,6)}})
    cope(q,-.16,w/2,s-.1,top+.05);cope(q,w+.16,w/2,s-.1,top+.05);flower(...spot(q,w/2,-.1,top+.1),1.05)
    roof([[spot(q,-.12,-.3,s-.05),spot(q,-.12,d(s),s-.05),spot(q,w/2,d(top-.3),top-.3),spot(q,w/2,-.3,top-.3)],[spot(q,w+.12,-.3,s-.05),spot(q,w+.12,d(s),s-.05),spot(q,w/2,d(top-.3),top-.3),spot(q,w/2,-.3,top-.3)]])
  }
  const eaves=(f,y=EAVES,a=-.1,b=f.long+.1)=>loose(TRIM,PLAIN,()=>{block(f,a,b,y-.75,y-.45,.12);block(f,a,b,y-.45,y-.2,.24);loose('#5b5f63',PLAIN,()=>block(f,a,b,y-.2,y,.4))})
  const stack=(x,z,y0,y1,turn=45)=>{const c=Math.cos(turn/57.3)*.5,s=Math.sin(turn/57.3)*.5,ring=r=>[[x-c*r-s*r,z-s*r+c*r],[x+c*r-s*r,z+s*r+c*r],[x+c*r+s*r,z+s*r-c*r],[x-c*r+s*r,z-s*r-c*r]];u({ink:'#d8cdb6',kind:PLASTER},()=>k.solid(ring(1),y0,y1-.9));loose('#7d4a37',PLAIN,()=>{k.solid(ring(1.25),y1-.95,y1-.75);k.solid(ring(.8),y1-.75,y1-.2);k.solid(ring(1.2),y1-.2,y1)})}
  /** A slate spire over a ring, with a gilded ball and a rod. */
  const spire=(ring,x,z,y0,y1,rod=2.4)=>{const n=ring.length;roof(ring.flatMap((q,i)=>{const r=ring[(i+1)%n],b=c=>[x+(c[0]-x)*.74,z+(c[1]-z)*.74],h=y0+(y1-y0)*.12;return [[P(q,y0),P(r,y0),P(b(r),h),P(b(q),h)],[P(b(q),h),P(b(r),h),[x,y1,z]]]}).filter(Boolean),SLATE);loose('#c9a24a',PLAIN,()=>{k.cone(x,z,.1,.34,y1-.25,y1+.1,10);k.cone(x,z,.34,.08,y1+.1,y1+.45,10);k.cone(x,z,.05,.02,y1+.4,y1+rod,5)})}
  const oct=(x,z,r,turn,n)=>arc(x,z,r,turn,turn+360,n).reverse()

  item(['West wing and north block','Westflügel und Nordbau'],['The wing with the great gable on the square holds the court chamber with its five pillars on the first floor. The north block stands on the outermost edge of the rock.','Der Flügel mit dem großen Giebel am Platz enthält im ersten Stock die Hofstube mit ihren fünf Pfeilern. Der Nordbau steht auf der äußersten Kante des Felsens.'],west)
  item(['Middle wing','Mittelflügel'],['The great hall lies on the first floor behind the tall curtain windows. These windows, whose arcs hang like drawn curtains, are the mark of the master builder Arnold of Westphalia.','Der Große Saal liegt im ersten Stock hinter den hohen Vorhangbogenfenstern. Diese Fenster, deren Bögen wie geraffte Vorhänge hängen, sind das Kennzeichen des Baumeisters Arnold von Westfalen.'],middle)
  item(['Great stair tower','Großer Wendelstein'],['The stair winds up without a solid newel post, open to the square through arches with balconies. Their parapets carry reliefs added in the 1520s.','Die Treppe steigt ohne massive Spindel empor und öffnet sich mit Bögen und Altanen zum Platz. Deren Brüstungen tragen Reliefs aus den 1520er Jahren.'],stair)
  item(['Small stair tower','Kleiner Wendelstein'],['The second stair in the corner of the court.','Die zweite Treppe in der Ecke des Hofs.'],small)
  item(['Chapel tower','Kapellenturm'],['The bay of the castle chapel of Saint John, over the slope to the Elbe.','Der Erker der Johanneskapelle über dem Elbhang.'],chapel)
  item(['East block','Ostbau'],['The living rooms of the electors, up to the cathedral. Seen from the Elbe the block rises more than 30 metres to its eaves.','Die Wohnräume der Kurfürsten bis an den Dom. Von der Elbe her steigt der Block bis zur Traufe mehr als 30 Meter auf.'],east)

  item(['Cathedral','Dom'],['The Gothic cathedral of Saint John and Saint Donatus was begun about 1250. Its two western towers were finished only in 1909.','Der gotische Dom St. Johannis und St. Donatus wurde um 1250 begonnen. Seine beiden Westtürme wurden erst 1909 vollendet.'],cathedral)
  item(['Arcaded wing','Laubengang'],['The low wing with its gallery and the Gothic porch leads from the granary to the castle.','Der niedrige Flügel mit seinem Laubengang und der gotischen Vorhalle führt vom Kornhaus zur Burg.'],gallery)

  /** A pointed window with a moulded edge, mullions and simple tracery. */
  function gothic(f,c,y,w,h,{n=2,deep=.55,ink=BLACK,back='pane',out=.12,rim=.3,tracery=true}={}){
    const ring=outline('pointed',w,h),big=outline('pointed',w+2*rim,h+rim*1.6),q=(r,o)=>spot(f,c+r[0],o,y+r[1]),e=ring.length,spring=y+h-w*.86,o=.12-deep
    loose(ink,PLAIN,()=>{
      for(let i=1;i<e;i++){const j=(i+1)%e;k.quad(q(big[i],out),q(big[j],out),q(ring[j],out),q(ring[i],out));k.quad(q(big[j],out),q(big[i],out),q(big[i],0),q(big[j],0))}
      if(!tracery)return
      const g=w/n,arcs=(x,r,v)=>{const p=i=>{const t=i/3*Math.PI/3;return [r-2*r*(1-Math.cos(t)),v+2*r*Math.sin(t)]};for(const s of [-1,1])for(let i=0;i<3;i++){const [a,b]=[p(i),p(i+1)];k.beam(spot(f,x+s*a[0],o,a[1]),spot(f,x+s*b[0],o,b[1]),.12,.14)}}
      for(let i=1;i<n;i++)block(f,c-w/2+i*g-.07,c-w/2+i*g+.07,y,spring,o+.08,o-.08)
      for(let i=0;i<n;i++)arcs(c-w/2+(i+.5)*g,g/2,spring-.1)
      if(n>1)for(let i=0;i<8;i++){const a=i*Math.PI/4,r=w*.17,v=spring+w*.44;k.beam(spot(f,c+Math.cos(a)*r,o,v+Math.sin(a)*r),spot(f,c+Math.cos(a+.785)*r,o,v+Math.sin(a+.785)*r),.12,.14)}
    })
    return [[f.at(c),y,'pointed',w,h,deep,back]]
  }
  /** A pinnacle: shaft, pointed cap with crockets, knob. */
  function pin(x,z,y,s,shaft,cap,ink=BLACK){loose(ink,PLAIN,()=>{k.cone(x,z,s*.72,s*.66,y,y+shaft,4);k.cone(x,z,s*.95,s*.8,y+shaft-.1,y+shaft+.08,4);k.cone(x,z,s*.6,.05,y+shaft,y+shaft+cap,4);for(let i=1;i<4;i++){const r=s*.62*(1-i/4.2)+.1;k.cone(x,z,r,r*.7,y+shaft+cap*i/4.4,y+shaft+cap*i/4.4+.16,4)}k.cone(x,z,.07,.22*Math.max(1,s),y+shaft+cap-.1,y+shaft+cap+.18,6);k.cone(x,z,.22*Math.max(1,s),.04,y+shaft+cap+.18,y+shaft+cap+.4,6)})}
  /** An openwork breastwork. */
  function net(f,a,b,y,h=1.25,ink=BLACK){loose(ink,PLAIN,()=>{block(f,a,b,y,y+.18,.12,-.12);block(f,a,b,y+h-.18,y+h,.15,-.15);const n=Math.max(1,Math.round((b-a)/1)),e=(b-a)/n;for(let i=0;i<n;i++){const u0=a+i*e,p=(s,t)=>spot(f,u0+s*e,0,y+.1+t*(h-.2));k.beam(p(0,0),p(1,1),.12,.12);k.beam(p(0,1),p(1,0),.12,.12)}})}
  /** Four walls with openings right through; inner faces too, as one can look in. ops(face, i) gives the openings. */
  function shell(ring,y0,y1,thick,ops,ink=BLACK){sides(ring).forEach((f,i)=>{const o=ops(f,i);u({ink,kind:ASHLAR},()=>{front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],o);const g=F(f.at(f.long-thick,-thick),f.at(thick,-thick));front(k,g,[[0,y0],[g.long,y0],[g.long,y1],[0,y1]],o.map(([[x,z],y,kd,w,h])=>[[x-f.n[0]*thick,z-f.n[1]*thick],y,kd,w,h,.02,'open']))})})}
  /** A gable of straight mouldings with crockets over an arch. */
  function hood(f,c,w,y,top,ink=BLACK){loose(ink,PLAIN,()=>{for(const s of [-1,1]){k.beam(spot(f,c+s*w/2,.2,y),spot(f,c,.2,top),.3,.3);for(let i=1;i<6;i++){const t=i/6,[x,v,z]=spot(f,c+s*w/2*(1-t)+s*.2,.2,y+(top-y)*t+.12);k.cone(x,z,.2,.06,v-.1,v+.26,5)}}});const [x,,z]=spot(f,c,.2,0);flower(x,top,z,1.3,ink)}
  /** A small opening like a sleepy eye in the tiles. */
  function eye(f,c,y,[e,t,run]){const d=v=>-(v-e)/(t-e)*run,w=1.5,h=.5,p=i=>{const a=i/6,x=-w+2*w*a;return [c+x,d(y)+.55,y+.05+h*Math.sin(a*Math.PI)]};loose('#3a2c25',DARK,()=>k.polygon(Array.from({length:7},(_,i)=>{const [a,o,v]=p(i);return spot(f,a,o,v)})));roof(Array.from({length:6},(_,i)=>{const [a,o,v]=p(i),[b,q,x]=p(i+1);return [spot(f,a,o+.15,v),spot(f,b,q+.15,x),spot(f,c,d(y+2.2),y+2.2)]}))}
  /** A buttress in steps with sloping tops: [width, reach at the foot, top, pinnacle]. */
  function pier(f,c,w,reach,top,{ink=SAND,pinnacle=true}={}){const y0=low(f);u({ink,kind:ASHLAR},()=>{for(const [a,b,o] of [[y0,51.4,1],[51.4,58,.86],[58,top,.7]])block(f,c-w/2,c+w/2,a,b,reach*o)});loose(BLACK,PLAIN,()=>{for(const [y,o] of [[47.4,1.06],[51.4,1.02],[58,.88]])block(f,c-w/2-.08,c+w/2+.08,y,y+.25,reach*o*.86,-.05,reach*o+.1);const p=(v,o,y)=>spot(f,c+v*w/2,o,y);k.polygon([p(-1.1,reach*.74,top),p(1.1,reach*.74,top),p(1.1,-.05,top+1.5),p(-1.1,-.05,top+1.5)]);for(const s of [-1,1])k.polygon(s>0?[p(s,reach*.7,top),p(s,0,top),p(s,0,top+1.4)]:[p(s,0,top),p(s,reach*.7,top),p(s,0,top+1.4)])});if(pinnacle){const [x,z]=f.at(c,reach*.55);pin(x,z,top-.2,.5,1,1.4)}}

  function cathedral(){
    const box=(a0,b0,a1,b1)=>[D(a0,b0),D(a0,b1),D(a1,b1),D(a1,b0)],face=(p,q)=>F(D(...p),D(...q)),st={ink:SAND,kind:ASHLAR},e=65.4,t=81
    // Nave: a hall under one roof.
    const S=face([-.2,23.3],[36,23.3]),N=face([44,1.4],[-.2,1.4]),L=N.long,sb=[4.2,9.1,14,18.9,23.7,28.3],nb=[4.2,9,13.7,18.2,22.6,27.1,31.4]
    const so=[[1.9,1.5,2],...[6.6,11.5,16.4,21.3].map(c=>[c,3,4]),[26,2.6,4],[30.6,1.6,2]].flatMap(([c,w,n])=>gothic(S,c+.2,c===26?56.6:52.3,w,c===26?7.2:11.4,{n})),no=[[1.9,1.5,2],...[6.6,11.3,16,20.4,24.8].map(c=>[c,2.7,3]),[29.2,2.7,3]].flatMap(([c,w,n])=>gothic(N,L-.2-c,53,w,10.4,{n}))
    wall(S,e,[...so,...gothic(S,26.2,46.2,2,5,{n:2,back:'door',deep:.9})],{...st});wall(N,e,[...no,...gothic(N,L-29.4,46,1.7,3.2,{tracery:false,back:'door'})],{...st})
    for(const c of sb)pier(S,c+.2,1.15,2.1,63);for(const c of nb)pier(N,L-.2-c,1.1,1.5,63.2)
    for(const f of [S,N])loose(BLACK,PLAIN,()=>{block(f,0,f.long,44,47.2,.25,-.1,.35);block(f,0,f.long,51.6,51.9,.22);block(f,0,f.long,64.4,64.8,.25);block(f,0,f.long,64.8,65.3,.5)})
    // South portal with its gable and figures.
    hood(S,26.2,3.4,50.6,55.6);loose(BLACK,PLAIN,()=>{for(const s of [-1,1])for(const [o,d] of [[1.55,.35],[1.25,.8]]){const [x,z]=S.at(26.2+s*o*1.15,d);k.cone(x,z,.12,.28,50,50.6,6);k.cone(x,z,.24,.2,50.6,52,7);k.cone(x,z,.14,.12,52,52.35,7);k.cone(x,z,.34,.06,52.6,53.7,6)}});loose('#a8997c',PLAIN,()=>block(S,24.9,27.5,45.6,46.2,1.2))
    const o=(f,s,v=.6,y=e-.2)=>spot(f,s,v,y),R0=[...D(-.4,12.4)],R1=D(40.2,12.4),slope=[e,t,11.2]
    roof([[o(S,0),o(S,S.long+8),P(R1,t),P(R0,t)],[o(N,0),o(N,N.long),P(R0,t),P(R1,t)],[P(D(44.6,6),72.4),P(D(44.6,18.8),72.4),P(R1,t)]]);loose(TILE,PLAIN,()=>k.beam(P(R0,t),P(R1,t),.3,.2));for(const [c,y] of [[8,68],[18,68],[13,72.6],[24,72.6]])eye(S,c,y,slope);for(const [c,y] of [[L-8,68],[L-18,68],[L-13,72.6],[L-23,72.6]])eye(N,c,y,slope)
    // South transept with its gable.
    const TW=face([35,23.3],[35,28.3]),TS=face([35,28.3],[44.2,28.3]),TE=face([44.2,28.3],[44.2,23.3]),w=TS.long;wall(TW,66,[],st);wall(TE,66,[],st);u(st,()=>front(k,TS,[[0,44],[w,44],[w,66],[w/2+.2,73.6],[w/2-.2,73.6],[0,66]],[...gothic(TS,w/2,54,3.4,10.4,{n:4}),...gothic(TS,w/2,67.4,1.2,2.8,{tracery:false})]));for(const c of [.55,w-.55]){pier(TS,c,1.1,1.6,64,{pinnacle:false});pin(...TS.at(c,-.3),65.4,.9,5,3.2)}
    cope(TS,0,w/2,66,73.8,.1,.4);cope(TS,w,w/2,66,73.8,.1,.4);flower(...spot(TS,w/2,-.1,73.8),1.4,BLACK);loose(BLACK,PLAIN,()=>block(TS,0,w,65.7,66,.25));{const a=TS.at(w/2,-.3),b=D(39.6,17.5);roof([[spot(TW,TW.long,.3,65.9),spot(TW,-4,.3,65.9),P(b,73.2),P(a,73.2)],[spot(TE,0,.3,65.9),spot(TE,TE.long+4,.3,65.9),P(b,73.2),P(a,73.2)]])}
    // Eight-sided chapel in the corner.
    {const [x,z]=D(31.4,26),ring=oct(x,z,3.5,22.5+18,8),fs=sides(ring).filter(f=>f.n[1]>-.2&&f.n[0]<.75);u(st,()=>k.solid(ring,43,57.8,{openings:fs.flatMap((f,i)=>{const c=f.long/2;return [...gothic(f,c,53,1.05,3.8,{rim:.2}),...gothic(f,c,i===1?48.6:47.6,1.2,i===1?3:4,{rim:.25})]})}));loose(BLACK,PLAIN,()=>{for(const f of fs){block(f,0,f.long,52.2,52.5,.16);block(f,0,f.long,57.5,57.8,.3);const [a,b]=f.at(0,.05);k.solid(oct(a,b,.42,45,4),43,57)}k.polygon([[-.45,45.6],[.45,45.6],[.45,47.6],[0,48.2],[-.45,47.6]].map(([v,y])=>spot(fs[1],fs[1].long/2+v,.05,y)))});spireless(ring,x,z,57.8,64.6)}
    // Choir.
    const ring=[D(44.5,6.8),D(44.5,17.9),D(65.4,17.9),D(69.8,14.8),D(69.8,9.9),D(65.4,6.8)],fs=sides(ring),ce=64.6;u(st,()=>k.solid(ring,33,ce,{openings:fs.flatMap((f,i)=>i===1?[9.4,13.6,17.8].flatMap(c=>gothic(f,c,56.4,1.9,7,{n:2})):i===5?[3,7.2,11.4].flatMap(c=>gothic(f,c,54,1.9,9,{n:2})):i?gothic(f,f.long/2,52.4,2.1,10.6,{n:2}):[])}));for(const [i,l] of [[1,[7.3,11.5,15.7,19.9]],[5,[.6,5.1,9.3,13.5]],[2,[.2]],[3,[.1,4.8]],[4,[5.2]]])for(const c of l)pier(fs[i],c,.95,1.7,62.4)
    loose(BLACK,PLAIN,()=>{for(const f of fs.slice(1)){block(f,0,f.long,51.4,51.7,.2);block(f,0,f.long,ce-.8,ce,.35)}});{const a=P(D(43.8,12.4),73.2),b=P(D(66.4,12.4),73.2),q=fs.map(f=>[o(f,-.2,.5,ce-.1),o(f,f.long+.2,.5,ce-.1)]);roof([[...q[1],b,a],[...q[2],b],[...q[3],b],[...q[4],b],[...q[5],a,b]]);loose(TILE,PLAIN,()=>{k.beam(a,b,.3,.2);for(const i of [1,2,3,4])k.beam(q[i][1],b,.3,.2)});flower(b[0],73.3,b[2],1.4,BLACK)}
    southEast(D(47.2,20.2));westFront();chapelWest()
    // Low rooms on the slope behind the choir, white with ochre stone.
    {const r=[[45.8,-2.9],[50.7,-4.8],[56.6,-9.6],[49.4,-15.9],[43.3,-10.6]],q=sides(r);u({ink:'#e6dfce',kind:PLASTER},()=>k.solid(r,33,53,{openings:[...gothic(q[2],3,48.6,1.1,2.9,{ink:OCHRE,rim:.34}),...gothic(q[2],6.8,48.6,1.1,2.9,{ink:OCHRE,rim:.34}),...gothic(q[1],2.4,48.6,1.1,2.9,{ink:OCHRE,rim:.34}),...gothic(q[1],5.4,48.6,1.1,2.9,{ink:OCHRE,rim:.34})]}));loose(OCHRE,PLAIN,()=>{for(const f of [q[1],q[2]]){block(f,0,f.long,52.4,53,.3);for(const v of [.3,f.long-.3])block(f,v-.3,v+.3,36,52.4,.05)}});const a=[49,58,-10.4],b=[46.6,58,-6.4],g=i=>P(r[i],52.9);roof([[g(1),g(2),a,b],[g(2),g(3),a],[g(3),g(4),b,a],[g(0),g(1),b],[g(4),g(0),b]])}
  }
  /** A plain pointed roof of tiles over a ring. */
  function spireless(ring,x,z,y,top){roof(ring.map((q,i)=>{const r=ring[(i+1)%ring.length],g=c=>[x+(c[0]-x)*1.1,z+(c[1]-z)*1.1];return [P(g(q),y-.1),P(g(r),y-.1),[x,top,z]]}));R.tip(x,top-.1,z,1.2)}
  /** Stone spire of eight sides: levels [radius, height]; crockets on its ribs, or small pinnacles. */
  function needle(x,z,turn,levels,{ink=BLACK,every=1,thorn=true}={}){
    const at=(i,r,y)=>{const a=(turn+i*45)/57.29578;return [x+Math.sin(a)*r,y,z-Math.cos(a)*r]}
    u({ink,kind:ASHLAR},()=>{for(let l=1;l<levels.length;l++)for(let i=0;i<8;i++){const [r,y]=levels[l-1],[s,v]=levels[l];k.quad(at(i+1,r,y),at(i,r,y),at(i,s,v),at(i+1,s,v))}})
    loose('#4b443b',PLAIN,()=>{for(let i=0;i<8;i++){for(let l=1;l<levels.length;l++){const [r,y]=levels[l-1],[s,v]=levels[l];k.beam(at(i,r,y),at(i,s,v),.2,.2);const n=Math.round((v-y)/every);for(let j=0;j<n;j++){const h=(j+.5)/n,[a,b,c]=at(i,r+(s-r)*h+.16,y+(v-y)*h);if(thorn)k.cone(a,c,.2,.05,b-.1,b+.22,4,{over:false});else if((i+j+l)%2){k.cone(a,c,.13,.11,b-.2,b+.8,4,{under:false});k.cone(a,c,.16,.02,b+.8,b+1.7,4)}}}}})
  }
  function rose(x,y,z){loose('#4b443b',PLAIN,()=>{for(const [v,r] of [[0,.55],[.8,.7],[1.7,.4]]){k.cone(x,z,.25,r,y+v,y+v+.35,8);k.cone(x,z,r,.2,y+v+.35,y+v+.6,8)}k.cone(x,z,.3,.12,y,y+2.6,6)});loose('#c9a24a',PLAIN,()=>{k.cone(x,z,.05,.03,y+2.6,y+4.4,5);k.beam([x-.1,y+3.6,z],[x+.9,y+3.8,z+.2],.04,.42)})}
  /** The Höckrige Turm beside the choir. */
  function southEast([x,z]){
    const turn=18.1,q=arc(x,z,5.35,turn+45,turn+405,4).reverse(),o=oct(x,z,4,turn+22.5,8);u({ink:SAND,kind:ASHLAR},()=>k.solid(q,43,79.4,{openings:sides(q).flatMap(f=>[...gothic(f,f.long/2,73,1.5,4.4,{n:2}),...f.n[1]>.2||f.n[0]>.5?gothic(f,f.long/2,60,1.2,4.4,{n:2}):[]])}));for(const f of sides(q))loose(BLACK,PLAIN,()=>{for(const y of [58,70,79])block(f,-.1,f.long+.1,y,y+.4,.3)})
    u({ink:BLACK,kind:ASHLAR},()=>k.solid(o,79.4,87.6,{openings:sides(o).flatMap(f=>gothic(f,f.long/2,80.6,1.2,5.4,{n:2,back:'dark',rim:.22}))}));const big=oct(x,z,4.35,turn+22.5,8);loose(BLACK,PLAIN,()=>k.solid(big,87.2,87.7));sides(big).forEach((f,i)=>{net(f,.1,f.long-.1,87.7,1.2);pin(...f.at(0,-.1),87.7,.5,1.3,1.3);const [a,b]=f.at(0,.1),d=[(a-x)/4.4,(b-z)/4.4];loose('#4b443b',PLAIN,()=>k.beam([a,87.1,b],[a+d[0]*1.1,87.4,b+d[1]*1.1],.24,.28))})
    q.forEach(([a,b])=>{const d=[(a-x)/5.35,(b-z)/5.35];pin(a-d[0]*.55,b-d[1]*.55,79.7,.7,3.6,2.6);loose(BLACK,PLAIN,()=>k.beam([a-d[0]*.6,83.4,b-d[1]*.6],[x+d[0]*3.8,86.4,z+d[1]*3.8],.3,.4))});{const [a,b]=D(43.4,18.4);u({ink:SAND,kind:ASHLAR},()=>k.solid(oct(a,b,1.35,turn,8),60,88.6));spireless(oct(a,b,1.35,turn,8),a,b,88.6,90.6)}
    needle(x,z,turn+22.5,[[3,87.7],[2.3,92.4],[1.5,98],[.7,104.6],[.45,106]],{every:.85});loose('#2f2a25',DARK,()=>{for(let i=0;i<8;i++){const a=(turn+45+i*45)/57.29578,p=(r,y,s)=>[x+Math.sin(a)*r+Math.cos(a)*s,y,z-Math.cos(a)*r+Math.sin(a)*s];k.polygon([p(2.62,89,-.55),p(2.62,89,.55),p(1.47,97.6,.32),p(1.47,97.6,-.32)].reverse());k.polygon([p(1.36,98.6,-.28),p(1.36,98.6,.28),p(.7,104,.12),p(.7,104,-.12)].reverse())}});rose(x,106,z)
  }
  function westFront(){
    const w=9.4,y1=65,y2=81.8,y3=94.6
    for(const [b,main,thorn,tip] of [[3.9,3,false,123.6],[22.2,1,true,125]]){
      const a=-5,h=w/2,ring=[D(a-h,b-h),D(a-h,b+h),D(a+h,b+h),D(a+h,b-h)],foot=[D(a-h-.35,b-h-.35),D(a-h-.35,b+h+.35),D(a+h+.35,b+h+.35),D(a+h+.35,b-h-.35)],[x,z]=D(a,b),turn=108.1,inner=main===3?1:3
      u({ink:DUSK,kind:ASHLAR},()=>k.solid(foot,44,y1-.4,{openings:sides(foot).flatMap((f,i)=>i===main?gothic(f,f.long/2,57.6,1.3,4,{tracery:false}):[])}));sides(foot).forEach((f,i)=>{if(i===inner||i===2)return;loose(BLACK,PLAIN,()=>{for(const y of [44,56.2])block(f,-.1,f.long+.1,y,y+(y<50?2.6:.4),.25);for(const v of [.5,f.long/2-1.4,f.long/2+1.4,f.long-.5])block(f,v-.16,v+.16,46.6,63.6,.14);for(const c of [2.1,f.long-2.1])arch(f,c,61.6,61.6,1.1,.2,.14,8)})})
      loose('#7f878c',PLAIN,()=>sides(foot).forEach(f=>block(f,-.25,f.long+.25,y1-.45,y1,-.2,-.6,.45)))
      shell(ring,y1-.2,y2,1.15,(f,i)=>i===inner||i===2?[]:gothic(f,w/2,66,4,14.2,{n:1,tracery:false,deep:1.15,back:'open',rim:.45}),BLACK)
      shell(ring,y2,y3,1.15,(f,i)=>i===inner?[]:gothic(f,w/2,82.6,4,10.4,{n:3,deep:1.15,back:'open',rim:.45}),BLACK)
      // Piers at the corners, ledges with gargoyles, the stairs behind the openings.
      u({ink:DUSK,kind:ASHLAR},()=>sides(ring).forEach(f=>{for(const c of [.95,w-.95]){block(f,c-.75,c+.75,y1,y2,.45);block(f,c-.62,c+.62,y2,y3,.35)}}))
      loose('#4b443b',PLAIN,()=>sides(ring).forEach((f,i)=>{if(i===inner||i===2)return;for(const c of [.95,w-.95])for(const v of [-.75,-.26,.26,.75]){block(f,c+v-.08,c+v+.08,y1,y2-3.2,.56,.4);block(f,c+v*.82-.07,c+v*.82+.07,y2+.3,y3-3.5,.46,.3)}}))
      sides(ring).forEach((f,i)=>{loose(BLACK,PLAIN,()=>{for(const c of [.95,w-.95]){block(f,c-.4,c+.4,y2-3,y2-2.7,.55);block(f,c-.34,c+.34,y3-3.4,y3-3.1,.45);for(const y of [y2-2.6,y3-3])k.beam(spot(f,c-.4,.5,y),spot(f,c,.5,y+1.4),.12,.12),k.beam(spot(f,c+.4,.5,y),spot(f,c,.5,y+1.4),.12,.12)}block(f,-.4,w+.4,y2-.25,y2+.2,.65);block(f,-.4,w+.4,y3-.6,y3,.7);const p=f.at(-.2,.3),d=[f.n[0]-f.d[0],f.n[1]-f.d[1]];for(const y of [y2,y3-.3])k.beam([p[0],y,p[1]],[p[0]+d[0]*.9,y+.25,p[1]+d[1]*.9],.3,.34)});if(i!==inner&&i!==2){hood(f,w/2,4.6,y2-3,y2+3.4);for(const [v,y] of [[0,69.6],[1,86]])u({ink:DUSK,kind:ASHLAR},()=>k.beam(spot(f,2.6,-1.7,y+(v?0:3.6)),spot(f,w-2.6,-1.7,y+(v?3.4:0)+(v?0:1)),1.2,.9))}})
      u({ink:'#5a534a',kind:ASHLAR},()=>k.solid(oct(x,z,1.7,turn,8),y1-.2,y3-.3));loose('#6f675b',PLAIN,()=>k.lid([D(a-h-.4,b-h-.4),D(a-h-.4,b+h+.4),D(a+h+.4,b+h+.4),D(a+h+.4,b-h-.4)],y3))
      sides(ring).forEach(f=>{net(f,-.4,w+.4,y3,1.4);pin(...f.at(.1,.0),y3,.55,3,3.4)})
      // The eight-sided storey with its open windows, pinnacles on every corner, and the spire.
      const o=oct(x,z,4.4,turn+22.5,8);shell(o,y3,110,.7,f=>gothic(f,f.long/2,97.2,1.55,10.6,{n:2,deep:.7,back:'open',rim:.26}),BLACK);loose(BLACK,PLAIN,()=>k.solid(oct(x,z,4.75,turn+22.5,8),109.2,109.8))
      sides(o).forEach(f=>{hood(f,f.long/2,2.4,106,109.4);const [p,q]=f.at(0,.12),d=[(p-x)/4.5,(q-z)/4.5];pin(p+d[0]*.35,q+d[1]*.35,y3,.62,9.2,2.6);pin(p+d[0]*.1,q+d[1]*.1,104.6,.5,6.2,1.9);loose('#4b443b',PLAIN,()=>k.beam([p,109.2,q],[p+d[0]*1.3,109.5,q+d[1]*1.3],.24,.28))});sides(oct(x,z,4.55,turn+22.5,8)).forEach(f=>net(f,.2,f.long-.2,109.8,1.2))
      needle(x,z,turn+22.5,[[3.5,110.4],[2.35,114.5],[1.35,119],[.62,tip-.6],[.4,tip+1]],{every:thorn?.95:1.5,thorn});rose(x,tip+1,z)
    }
    // Between the towers: the great open window under its crocketed gable, a level walk behind.
    for(const [f,c] of [[F(D(-9.2,8.6),D(-9.2,17.5)),1],[F(D(-.8,17.5),D(-.8,8.6)),0]]){const l=f.long;u({ink:BLACK,kind:ASHLAR},()=>{const o=gothic(f,l/2,83.2,6,9.8,{n:4,deep:.9,back:'open',rim:.8});front(k,f,[[0,c?62:72],[l,c?62:72],[l,y3],[0,y3]],o);const g=F(f.at(l,-.9),f.at(0,-.9));front(k,g,[[0,82],[l,82],[l,y3],[0,y3]],[[g.at(l/2),83.2,'pointed',6,9.8,.02,'open']])})
      loose(BLACK,PLAIN,()=>{block(f,0,l,82.2,82.7,.35);block(f,0,l,y3-.5,y3,.4);if(c){for(const v of [1,2.75,4.45,6.15,7.9]){arch(f,v,78.6,79.8,.62,.16,.14,8);block(f,v-.7,v-.56,74.6,79.8,.14);block(f,v+.56,v+.7,74.6,79.8,.14)}block(f,0,l,74.3,74.6,.25);k.beam(spot(f,0,.12,80.4),spot(f,l,.12,80.4),.2,.2)}});hood(f,l/2,8.2,91,98.6);net(f,0,l/2-1.6,y3,1.4);net(f,l/2+1.6,l,y3,1.4);const [x,z]=f.at(l/2,.2);pin(x,z,98.4,.5,1,2.6)}
    loose('#6f675b',PLAIN,()=>{k.lid([D(-9.2,8.6),D(-9.2,17.5),D(-.8,17.5),D(-.8,8.6)],y3);k.lid([D(-9.2,8.6),D(-9.2,17.5),D(-.8,17.5),D(-.8,8.6)],82.4)})
    // The clock on the southern tower.
    const f=F(D(-9.7,17.5),D(-9.7,26.9));loose('#2b3336',PLAIN,()=>{const [x,z]=f.at(w/2,-.6);k.solid([f.at(w/2-1.1,-.5),f.at(w/2+1.1,-.5),f.at(w/2+1.1,-.9),f.at(w/2-1.1,-.9)],66.6,69);void x;void z});loose('#d2ab3f',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832;k.beam(spot(f,w/2+Math.cos(a)*.75,-.46,67.8+Math.sin(a)*.75),spot(f,w/2+Math.cos(a)*.95,-.46,67.8+Math.sin(a)*.95),.08,.05)}k.beam(spot(f,w/2,-.45,67.8),spot(f,w/2+.45,-.45,68.3),.07,.05);k.beam(spot(f,w/2,-.45,67.8),spot(f,w/2-.3,-.45,67.1),.07,.05)})
  }
  /** The princes' burial chapel before the west front. */
  function chapelWest(){
    const ring=[D(-9.6,7.6),D(-23.4,7.6),D(-26.4,10.3),D(-26.4,15.8),D(-23.4,18.5),D(-9.6,18.5)],fs=sides(ring).slice(0,5),W=fs[2],w=W.long,e=65.2,ink='#94835f'
    u({ink,kind:ASHLAR},()=>k.solid(ring,44,e,{openings:[...[4.6,9.4].flatMap(c=>[...gothic(fs[0],c,53.6,2.1,8.6,{n:3}),...gothic(fs[4],c,53.6,2.1,8.6,{n:3})]),...gothic(fs[1],fs[1].long/2,53.6,1.6,8.6),...gothic(fs[3],fs[3].long/2,53.6,1.6,8.6)]}))
    const piers=[[fs[0],2.2],[fs[0],7],[fs[0],11.8],[fs[1],.1],[fs[1],3.9],[fs[3],.1],[fs[3],3.9],[fs[4],2],[fs[4],6.8],[fs[4],11.6]];for(const [f,c] of piers){u({ink,kind:ASHLAR},()=>{block(f,c-.5,c+.5,44,55,1.3);block(f,c-.42,c+.42,55,60.6,.95)});for(const [o,y,s] of [[1,54.8,.62],[.65,60.4,.7]]){const [x,z]=f.at(c,o);pin(x,z,y,s,1.5,2)}}
    loose(BLACK,PLAIN,()=>{for(const f of fs){block(f,-.1,f.long+.1,44,47.6,.25,-.1,.35);block(f,0,f.long,52.4,52.7,.2);block(f,-.1,f.long+.1,63.6,63.8,.22);block(f,-.1,f.long+.1,64.9,65.3,.4);const n=Math.round(f.long/.9);for(let i=0;i<n;i++)arch(f,(i+.5)*f.long/n,64.05,64.05,.28,.1,.16,6,0,360)}})
    // Round blind window, porch with the west portal and its gable.
    loose(BLACK,PLAIN,()=>{arch(W,w/2,60.4,60.4,1.85,.3,.16,20,0,360);for(let i=0;i<6;i++){const a=i*1.0472;arch(W,w/2+Math.cos(a)*1.05,60.4+Math.sin(a)*1.05,60.4+Math.sin(a)*1.05,.62,.14,.12,7,0,360)}});loose('#4b443b',DARK,()=>k.polygon(Array.from({length:16},(_,i)=>spot(W,w/2+Math.cos(i*.3927)*1.85,.03,60.4+Math.sin(i*.3927)*1.85))))
    const q=W.part(-.2,w+.2,1.5),l=q.long,c=l/2,r=[q.at(0),q.at(l),q.at(l,-1.6),q.at(0,-1.6)];u({ink:'#b9a67d',kind:ASHLAR},()=>k.solid(r,44,56.4,{openings:gothic(q,c,46.8,1.9,5.6,{tracery:false,back:'door',deep:1.3,rim:.2,ink:'#8f7d5c'})}));loose('#a08e69',PLAIN,()=>{for(const [s,o] of [[1.35,.12],[1.8,.24]]){const g=outline('pointed',s*2,6.2+s*.6);for(let i=1;i<g.length-0;i++){const a=g[i],b=g[(i+1)%g.length];if(i<g.length-1||true)k.beam(spot(q,c+a[0],o,46.8+a[1]),spot(q,c+b[0],o,46.8+b[1]),.3,.26)}}})
    roof([[spot(q,-.2,.2,56.3),spot(q,l+.2,.2,56.3),spot(q,l+.2,-1.6,58),spot(q,-.2,-1.6,58)]],SLATE);hood(q,c,4.6,51.6,60.2,'#c0ad84');loose('#cbb88f',PLAIN,()=>k.polygon([spot(q,c-1.9,.1,53),spot(q,c+1.9,.1,53),spot(q,c,.1,59.6)]));loose('#8f7d5c',PLAIN,()=>{for(const [v,y] of [[-.7,54.2],[.7,54.2],[0,55.5]])arch(q,c+v,y,y,.5,.12,.2,8,0,360)})
    // Roof with the slender copper spire.
    const y=e+.1,A=P(D(-20.8,13),74.4),B=P(D(-9.6,13),74.4),g=fs.map(f=>[spot(f,-.2,.5,y),spot(f,f.long+.2,.5,y)]);roof([[...g[0],A,B],[...g[1],A],[...g[2],A],[...g[3],A],[...g[4],B,A]]);loose(TILE,PLAIN,()=>{k.beam(A,B,.26,.18);for(let i=0;i<4;i++)k.beam(g[i][1],A,.3,.2)})
    {const [x,,z]=A;loose(SLATE,slateKind,()=>k.cone(x,z,.95,.85,72.6,76,8));loose(COPPER,PLAIN,()=>{k.cone(x,z,1,1,76,76.3,8);for(const [a,b] of arc(x,z,.8,0,360,8))k.beam([a,76.2,b],[a,78.4,b],.16,.16);k.cone(x,z,1.05,1.05,78.4,78.7,8);k.cone(x,z,1.05,.55,78.7,80.4,8);k.cone(x,z,.55,.04,80.4,91.6,8)});loose('#c9a24a',PLAIN,()=>k.cone(x,z,.05,.2,91.4,91.9,8))}
    // Low chapel of Duke George on the south side.
    const j=[D(-15.6,18.5),D(-15.6,24.6),D(-9.8,24.6),D(-9.8,18.5)],js=sides(j);u({ink,kind:ASHLAR},()=>k.solid(j,44,51.8,{openings:pane(js[1],2.8,48,.9,1.2)}));loose('#7f878c',PLAIN,()=>{const v=(p,h)=>P(p,h);up([v(D(-16,18.5),56),v(D(-16,25),51.8),v(D(-9.8,25),51.8),v(D(-9.8,18.5),56)])});u({ink,kind:ASHLAR},()=>{const f=js[0];front(k,f,[[0,51.8],[f.long,51.8],[0,56]])})
  }
  function gallery(){
    const A=F([-51.3,-6.5],[-27.4,-29]),L=A.long,Y={ink:'#dccba4',kind:PLASTER},q=u0=>A.part(u0,L,-2.6),B=F([-28.3,-34.8],[-54.7,-10]),hall=q(0);wall(A,49.9,[2.2,5,8,11.2,21.6,25,28.4].flatMap(c=>[[A.at(c),46.6,'round',1.1,2.2,.35,'dark']]),{...Y,y0:44});wall(hall,55,[2.4,6.2,10,21.6,25.4,29].flatMap(c=>[...vor(hall,c,51.2,1.1,2.2)]),{...Y,ink:'#cbb488',y0:49});wall(B,55,[3,7.4,11.8,16.2,20.6,25,29.4,33].flatMap(c=>pane(B,c,51.4,1,1.5)),{ink:'#d8cbb0'})
    u({ink:'#a59f90',kind:PAVING},()=>k.lid([A.at(0),A.at(L),A.at(L,-2.6),A.at(0,-2.6)],49.92));wall(F(B.at(B.long),A.at(0)),55,[],{...Y})
    loose('#4e3b2e',PLAIN,()=>{for(let i=0;i<=11;i++){const c=.3+i*(L-.6)/11,[x,z]=A.at(c,-.25);if(c>13&&c<19.6)continue;k.cone(x,z,.16,.12,49.9,53.4,7);for(const s of [-1,1])k.beam(spot(A,c,-.25,52.7),spot(A,c+s*.7,-.25,53.5),.14,.14)}block(A,0,L,53.5,53.85,-.1,-.4);block(A,0,L,50.8,51,-.15,-.35);for(let c=.5;c<L;c+=.36)if(c<13||c>19.8)block(A,c-.05,c+.05,49.9,50.8,-.2,-.3)})
    const r0=P(A.at(-.3,-2.4),58.7),r1=P(A.at(L+3,-2.4),58.7);roof([[spot(A,-.3,.7,53.7),spot(A,L+1.5,.7,53.7),r1,r0],[spot(B,-1,.4,54.9),spot(B,B.long+.3,.4,54.9),r0,r1]])
    // Gothic porch in the middle.
    const p=A.part(13.2,19.4,1.7),w=p.long,S={ink:'#9b8a68',kind:ASHLAR};u(S,()=>{front(k,p,[[0,44],[w,44],[w,56],[w/2,61.6],[0,56]],[[p.at(w/2),50.4,'pointed',3.9,4.8,1.4,'dark'],[p.at(w/2-.9),45.4,'pointed',1.5,3,.7,'door']]);for(const [a,b] of [[p.at(0,-4),p.at(0)],[p.at(w),p.at(w,-4)]])front(k,F(a,b),[[0,44],[4,44],[4,56],[0,56]],[[F(a,b).at(2.6),50.6,'pointed',1.6,3.6,.6,'dark']])})
    hood(p,w/2,w,56,61.8,'#7d6f55');net(p,1.1,w-1.1,50.3,1.1,'#7d6f55');loose('#7d6f55',PLAIN,()=>{block(p,0,w,49.6,49.9,.2);arch(p,w/2,57.8,57.8,.6,.2,.14,10,0,360)});for(const c of [.1,w-.1]){u(S,()=>block(p,c-.45,c+.45,44,55,.6));pin(...p.at(c,.2),55,.75,2.4,2.4,'#7d6f55')}{const a=spot(p,w/2,-.2,61.2),b=spot(p,w/2,-6.6,61.2);roof([[spot(p,-.3,-.2,56),spot(p,-.3,-6.6,56),b,a],[spot(p,w+.3,-.2,56),spot(p,w+.3,-6.6,56),b,a]])}
    // Pavilion at the castle with its outer stair.
    const z=[[-27.4,-29],[-25,-29.4],[-20.4,-28.2],[-19.2,-31.2],[-21.4,-33.6],[-28,-34.6]],zs=sides(z);u({ink:'#dfcf9f',kind:PLASTER},()=>k.solid(z,44,54.4,{openings:[[zs[0].at(1.2),49.9,'pointed',1.3,3,.5,'door'],...vor(zs[1],2.4,50.6,1.1,1.9),[zs[1].at(2.4),46.2,'segment',1.1,1.8,.35,'pane'],...vor(zs[2],1.6,50.6,.9,1.8)]}));const c=[-23.6,-32];spirecap(z,c,54.4,58.9)
    u({ink:'#a9977a',kind:ASHLAR},()=>{const f=A.part(L-8.4,L-.6,1.7),n=20;for(let i=0;i<n;i++){const a=i*f.long/n;k.solid([f.at(a),f.at(f.long),f.at(f.long,-1.6),f.at(a,-1.6)],45,45.7+(i+1)*.21)}loose('#8a795f',PLAIN,()=>{for(let i=0;i<=10;i++){const v=i*f.long/10;block(f,v-.08,v+.08,45.7+v*.54,46.7+v*.54,.05,-.15)}k.beam(spot(f,0,-.05,46.9),spot(f,f.long,-.05,46.9+f.long*.54),.32,.2);block(f,-.4,.1,45,47.6,.2,-.3)})})
  }
  function spirecap(ring,[x,z],y,top){roof(ring.map((q,i)=>{const r=ring[(i+1)%ring.length],g=c=>[x+(c[0]-x)*1.13,z+(c[1]-z)*1.13];return [P(g(q),y-.1),P(g(r),y-.1),[x,top,z]]}))}

  function west(){
    const Wc=[-25.1,-37.3],Sc=[-10.6,-21.8],A=[-17.85,-29.55],B=[-2.2,-44.8],t=86.6,G=F(Wc,Sc),L=G.long,C=F(Sc,[-2.4,-29.7]),N=F([-7.5,-53.8],Wc)
    // Great gable on the square.
    const go=[...vor(G,6.5,67.4,2,3.4),...vor(G,13.9,67.4,2,3.4),...vor(G,6.5,73.6,.66,1.7),...vor(G,14.2,73.6,.66,1.7),...vor(G,10.2,78.1,.66,1.7),...[9.7,10.9].map(c=>[G.at(c),82,'rect',.26,.7,.3,'dark']),[G.at(10.4),84.4,'rect',.24,.7,.3,'dark'],...vor(G,7.05,60,.85,2.3),...vor(G,12.8,60,.85,2.3)]
    u({ink:WHITE,kind:PLASTER},()=>front(k,G,[[0,low(G)],[L,low(G)],[L,EAVES],[L/2+.25,t+.7],[L/2-.25,t+.7],[0,EAVES]],go))
    for(const [y,a] of [[EAVES-.1,0],[58.8,0],[50.8,11.2]]){ledge(G,y,a,9.6);ledge(G,y,11.2,L+.1)}
    cope(G,-.2,L/2,EAVES,t+.7,.2,.5);cope(G,L+.2,L/2,EAVES,t+.7,.2,.5);flower(...spot(G,L/2,-.1,t+.8),1.5)
    loose(TRIM,PLASTER,()=>{for(const [y0,y1,w,o,s] of [[44,50.8,1.9,1.5,1.9],[50.8,58.8,1.5,1.25,1.25],[58.8,66.6,1.3,1,1],[66.6,75,1.15,.8,.8]])block(G,10.4-w/2,10.4+w/2,y0,y1,o,-.05,s);const q=G.part(9.7,11.1,.85);k.polygon([spot(q,-.1,0,75),spot(q,1.5,0,75),spot(q,.7,0,76.7)]);up([spot(q,-.1,0,75),spot(q,.7,0,76.7),spot(q,.7,-1,76.7),spot(q,-.1,-1,75)]);up([spot(q,1.5,0,75),spot(q,.7,0,76.7),spot(q,.7,-1,76.7),spot(q,1.5,-1,75)]);block(G,16,L+.12,44,46.9,.3,-.1,.45);block(C,-.3,9,44,46.4,.2,-.1,.3)})
    // Glass door with its tall frame, sun dials, iron anchors and the little balcony.
    loose('#4a5054',PLAIN,()=>{block(G,12.7,13,45,55.2,.35);block(G,15.1,15.4,45,55.2,.35);block(G,12.7,15.4,55,55.3,.4)});loose('#363e45',GLASS,()=>k.polygon([[13,45.4],[15.1,45.4],[15.1,55],[13,55]].map(([a,y])=>spot(G,a,.12,y))));loose('#6c4433',PLAIN,()=>k.polygon([[13.5,45.4],[14.6,45.4],[14.6,48.3],[14.05,49.1],[13.5,48.3]].map(([a,y])=>spot(G,a,.16,y))))
    for(const [f,a,b] of [[G,16.8,20.9],[C,.35,3.6]]){loose('#c9cac8',PLAIN,()=>block(f,a,b,53.1,58.1,.03));loose('#f1efe8',PLAIN,()=>block(f,a+.8,b-.8,54,57.2,.05));loose('#55585a',PLAIN,()=>{const c=(a+b)/2;for(let i=0;i<7;i++){const s=(i-3)*.42;k.beam(spot(f,c,.07,57),spot(f,c+s*(b-a)*.25,.07,54.2),.03,.03)}k.beam(spot(f,c,.06,57),spot(f,c+.2,1.1,55.1),.06,.06)})}
    loose('#4b4d50',PLAIN,()=>{for(const [c,y] of [[4.1,71.8],[16.8,71.8],[8.8,80.2],[12,80.2]]){k.beam(spot(G,c,.06,y),spot(G,c,.06,y+1),.08,.05);for(const s of [-1,1])k.beam(spot(G,c,.06,y+.4),spot(G,c+s*.3,.06,y+.8),.06,.05)}block(G,11.2,14.9,73.2,73.35,.9);for(const y of [73.9,74.5])block(G,11.2,14.9,y,y+.05,.9,.84);for(let i=0;i<6;i++)block(G,11.25+i*.72,11.3+i*.72,73.3,74.5,.9,.84)})
    // Side to the court.
    wall(C,EAVES,[...vor(C,6,59.8,2.2,4.7),...vor(C,6,52,2.35,5.4),...vor(C,5.1,47,1.15,2.4),...vor(C,8.9,47,1.05,2.4)],{y0:44});grille(C,5.1,46.8,1.9,2.9);grille(C,8.9,46.8,1.7,2.9);for(const y of [58.8,50.8])ledge(C,y,-.1);eaves(C)
    lucarne(C,6.9,[EAVES,t,10.6])
    // North-west side on the slope.
    const lu=[5.9,12.2,18.6];wall(N,EAVES,lu.flatMap(c=>[...vor(N,c,59.7,1.9,4.8),...vor(N,c,51.5,1.9,5),...pane(N,c,45,.8,1.4)]));for(const y of [58.8,50.6])ledge(N,y);eaves(N);lu.forEach(c=>lucarne(N,c,[EAVES,t,11],{top:76.8}));loose(TRIM,PLASTER,()=>block(N,21.6,22.8,low(N),50.4,.9,-.1,1.6))
    // North block: gable with two small closets on corbels.
    const a=[-9.7,-68.1],b=[7.8,-71.7],c=[10.1,-49.8],d=[-7.7,-55.2],Q=F(b,a),V=F(a,d),E=F(c,b),q=Q.long,T=82.5,g=[(a[0]+b[0])/2,(a[1]+b[1])/2],I=[-.8,-47]
    u({ink:WHITE,kind:PLASTER},()=>front(k,Q,[[0,low(Q)],[q,low(Q)],[q,EAVES],[q/2+.2,T+.6],[q/2-.2,T+.6],[0,EAVES]],[...vor(Q,q/2,67.7,1.9,3.5),...vor(Q,q/2,59.9,1.9,5),...vor(Q,q/2,51.4,1.9,5),...vor(Q,q/2-2,73.5,.7,1.9),...vor(Q,q/2+2,73.5,.7,1.9),...vor(Q,q/2,78,.6,1.7),...pane(Q,q/2-3,45,.7,1.3),...pane(Q,q/2+3,45,.7,1.3)]))
    for(const y of [EAVES-.1,58.7,50.3])ledge(Q,y);cope(Q,-.2,q/2,EAVES,T+.6,.2,.5);cope(Q,q+.2,q/2,EAVES,T+.6,.2,.5);flower(...spot(Q,q/2,-.1,T+.7),1.4)
    for(const v of [3.1,q-3.1]){loose(WHITE,PLASTER,()=>{block(Q,v-.65,v+.65,67.6,69.8,.9);block(Q,v-.4,v+.4,66.9,67.6,.7,-.05,.1)});loose('#2f3438',DARK,()=>k.polygon([[v-.2,68.2],[v+.2,68.2],[v+.2,69.2],[v-.2,69.2]].map(([x,y])=>spot(Q,x,.93,y))));loose(LEAD,PLAIN,()=>{block(Q,v-.8,v+.8,67.5,67.65,1);k.polygon([spot(Q,v-.75,.95,69.8),spot(Q,v+.75,.95,69.8),spot(Q,v,.95,71)]);up([spot(Q,v-.75,.95,69.8),spot(Q,v,.95,71),spot(Q,v,-.1,71),spot(Q,v-.75,-.1,69.8)]);up([spot(Q,v+.75,.95,69.8),spot(Q,v,.95,71),spot(Q,v,-.1,71),spot(Q,v+.75,-.1,69.8)])})}
    wall(V,EAVES,[...vor(V,7.5,59.7,1.9,4.8),...vor(V,7.5,51.5,1.9,5)]);for(const y of [58.7,50.3])ledge(V,y);eaves(V);lucarne(V,7.5,[EAVES,T,9])
    wall(E,EAVES,[3.2,13].flatMap(x=>[...vor(E,x,59.7,1.9,4.6),...vor(E,x,51.4,1.9,5)]).concat(pane(E,8,45,.7,1.3)));for(const y of [58.7,50.3])ledge(E,y);eaves(E);lucarne(E,3.2,[EAVES,T,9.6],{top:76.6});lucarne(E,13,[EAVES,T,9],{top:76.6})
    {const r=E.part(7.4,9,-1.9);u({ink:WHITE,kind:PLASTER},()=>front(k,r,[[0,68.6],[1.6,68.6],[1.6,71],[0,71]],pane(r,.8,69,.5,.8)));roof([[spot(r,-.2,.3,71),spot(r,1.8,.3,71),spot(r,.8,-1.6,73.4)],[spot(r,-.2,.3,71),spot(r,.8,-1.6,73.4),spot(r,-.2,-2.2,71)],[spot(r,1.8,.3,71),spot(r,.8,-1.6,73.4),spot(r,1.8,-2.2,71)]])}
    // Roofs, chimneys and small triangular openings.
    const e=EAVES-.1,o=(f,s,v=.3)=>spot(f,s,v,e)
    roof([[o(N,-.1),o(N,N.long+.1),P(A,t),P(B,t)],[o(C,-.1),P([1.8,-33.8],e),P(B,t),P(A,t)],[P([-7.5,-53.8],e),P([6,-39.1],e),P(B,t)],[o(V,-.1),o(V,V.long+.6),P(I,T),P(g,T)],[o(E,-.4),o(E,E.long+.1),P(g,T),P(I,T)]])
    loose(TILE,PLAIN,()=>{k.beam(P(A,t),P(B,t),.3,.18);k.beam(P(g,T),P(I,T),.3,.18)})
    stack(-13.6,-33.8,83,88.2);stack(-10,-37.4,83,88.2);stack(-6.2,-41,83,88.2)
  }

  function middle(){
    const a=[1.4,-31],b=[21,-1.4],f=F(a,b),t=82.6,I=[-.8,-47],K=[24.6,-15.6],E=F([26.5,-26.9],[10.1,-49.8]),e=EAVES-.1
    const us=[4,8.1,12.9],ops=us.flatMap((c,i)=>[...vor(f,c,59.8,2.15,4.6),...vor(f,c,51.7,2.2,5.6),...i?vor(f,c,46.9,1.5,2.5):[]]),s=f.part(0,18.2)
    wall(s,EAVES,[...ops,[s.at(4.6),44.9,'pointed',1.2,3,.6,'door'],...vor(s,2.3,46.9,.8,2.4)],{y0:44});for(const c of us.slice(1))grille(s,c,46.6,2.4,3.1);grille(s,2.3,46.7,1.3,2.9);loose(TRIM,PLAIN,()=>{arch(s,4.6,44.9,47.2,.62,.28,.12,8);block(s,0,18,44,46.1,.12,-.1,.2)});for(const y of [58.6,50.65])ledge(s,y)
    eaves(f);const sl=[EAVES,t,14.6];for(const c of [3.3,7.4,12.2])lucarne(f,c,sl);lucarne(f,27.9,sl);lucarne(f,32.6,sl)
    // Two loggias between the stair tower and the cathedral.
    const q=f.part(26.2,f.long),L=q.long,c=L/2+.1,w=5.2;u({ink:WHITE,kind:ASHLAR},()=>front(k,q,[[0,44],[L,44],[L,EAVES],[0,EAVES]],[[q.at(c),50.9,'pointed',w,7,.7,'open'],[q.at(c),59.6,'pointed',w,6,.7,'open'],...vor(q,c,46.9,1.9,2.5)]));grille(q,c,46.6,2.8,3.1)
    const h=F(q.at(0,-2.8),q.at(L,-2.8));wall(h,EAVES,[...vor(h,c-1.4,52.2,1.8,4),...vor(h,c-1.4,60.6,1.6,3.6),[h.at(c+1.6),51,'pointed',.9,2.2,.4,'dark'],[h.at(c+1.6),59.8,'pointed',.9,2.2,.4,'dark']],{y0:49});u({ink:'#a59f90',kind:PAVING},()=>{for(const y of [51,59.7])k.solid([q.at(0,-.1),q.at(L,-.1),q.at(L,-2.8),q.at(0,-2.8)].reverse(),y-.3,y)});u({ink:'#cbc7bc',kind:PLASTER},()=>k.lid([q.at(0,-.1),q.at(L,-.1),q.at(L,-2.8),q.at(0,-2.8)],EAVES-.4,[],true));for(const y of [50.9,59.6]){gothic(q,c,y,w,y<55?7:6,{tracery:false,ink:TRIM});carved(q,.1,L-.1,y,1.3)}
    // Side to the Elbe.
    const list=[4.7,9.7,24.8];wall(E,EAVES,list.flatMap(c=>[...vor(E,c,59.7,1.8,4.4),...vor(E,c,51.5,1.8,4.8)]));for(const y of [58.7,50.4])ledge(E,y);eaves(E);for(const c of list)lucarne(E,c,[EAVES,t,14],{top:76,w:2.5})
    roof([[spot(f,-3,.35,e),spot(f,19,.35,e),P(K,t),P(I,t)],[spot(E,-.3,.35,e),spot(E,E.long+.2,.35,e),P(I,t),P(K,t)]]);loose(TILE,PLAIN,()=>k.beam(P(I,t),P(K,t),.3,.18));stack(22.2,-17.4,80,85.4,30)
    // Small three-cornered openings for air.
    loose('#4a3a31',DARK,()=>{for(const [x,y] of [[5.4,76],[10,76]]){const g=f.part(x-.5,x+.5,-(y-EAVES)/(t-EAVES)*14.6+.25);k.polygon([spot(g,0,0,y),spot(g,1,0,y),spot(g,.5,-.3,y+.8)])}})
  }
  /** A breastwork with carved panels. */
  function carved(f,a,b,y,h=1.3,ink='#b3a88e'){
    loose(TRIM,ASHLAR,()=>block(f,a,b,y-.25,y+h-.18,.12,-.22));loose(ink,PLAIN,()=>{const n=Math.max(2,Math.round((b-a)/.85)),e=(b-a)/n;for(let i=0;i<n;i++){block(f,a+i*e+.08,a+(i+1)*e-.08,y+.12,y+h-.3,.15,.1);const c=a+(i+.5)*e;block(f,c-.13,c+.13,y+.2,y+h*.55,.25,.14);const [x,z]=f.at(c,.2);k.cone(x,z,.11,.09,y+h*.55,y+h*.55+.2,5)}});loose(LEAD,PLAIN,()=>block(f,a,b,y+h-.18,y+h,.22,-.28))
  }
  /** The great stair: a hexagon of open balconies round the core with the stair, three free sides. */
  function stair(){
    const x=13.4,z=-13.2,r=5.3,T=248.8,V=i=>arc(x,z,r,T+i*60,T+i*60+1,1)[0],core=oct(x,z,3.5,T,6),faces=[F(V(1),V(0)),F(V(0),V(-1)),F(V(-1),V(-2)),F(V(2),V(1))],full=[0,1],ys=[51,59.5,67.5,74.7],tops=[58.4,66.5,73.5,78.8]
    // Ground floor with the gate under the corner.
    const [a,b]=[faces[0],faces[1]],c0=a.at(a.long-1.5),c1=b.at(1.5),ring=[V(2),V(1),c0,c1,V(-1),V(-2)],g=sides(ring);u({ink:WHITE,kind:ASHLAR},()=>k.solid(ring,44,50.6,{openings:[[g[1].at(g[1].long/2),45.3,'pointed',2.3,3.6,1.1,'wall'],[g[2].at(g[2].long/2),45.1,'pointed',1.9,3.6,.9,'door'],[g[3].at(g[3].long/2),45.3,'pointed',2.3,3.6,1.1,'wall']]}));loose('#2b2724',DARK,()=>k.polygon([[-.45,45.4],[.45,45.4],[.45,47.4],[0,48.1],[-.45,47.4]].map(([v,y])=>spot(g[1],g[1].long/2+.3+v,-1.05,y))))
    loose(TRIM,PLAIN,()=>{for(const [i,w] of [[1,1.15],[2,.95],[3,1.15]])arch(g[i],g[i].long/2,45.4,47.4,w,.24,.14,9);const [cx,cz]=V(0);k.cone(cx+.5,cz-.2,.2,1.1,48.9,50.6,7);for(const f of g.slice(1,4))block(f,-.1,f.long+.1,44,46.2,.14,-.1,.22)})
    u({ink:WHITE,kind:ASHLAR},()=>k.solid(core,44,80,{openings:sides(core).slice(0,6).flatMap(f=>f.n[0]*-.83+f.n[1]*.55>.3?[...vor(f,f.long/2,68.7,1.8,3.8,{n:3}),...vor(f,f.long/2,75.8,1.6,2,{n:3}),...[52,55.2,60.6].flatMap(y=>pane(f,f.long/2,y,.75,1.35,{n:2,gap:.12,bars:null}))]:[])}))
    ys.forEach((y,i)=>{
      const hex=[0,1,2,3,4,5].map(V).reverse(),hi=ys[i+1]??80.6;u({ink:'#b9b3a5',kind:PAVING},()=>k.solid(hex,y-.4,y))
      faces.forEach((f,j)=>{
        const L=f.long,part=j>1?L*.62:L,q=j===2?f.part(0,part):j===3?f.part(L-part,L):f,l=q.long,w=j>1?2.2:4,h=tops[i]-y-.1,peak=i===3,mid=l/2,o=[[q.at(mid),y,'pointed',w,h,.55,'open']]
        u({ink:WHITE,kind:ASHLAR},()=>front(k,q,peak&&j<2?[[0,y],[l,y],[l,hi-1.4],[mid+.15,83.4],[mid-.15,83.4],[0,hi-1.4]]:[[0,y],[l,y],[l,hi-.3],[0,hi-.3]],o))
        loose(TRIM,PLAIN,()=>{const n=10;for(let e=0;e<n;e++){const at=s=>{const v=Math.abs(s*2-1),ang=Math.acos(Math.max(-1,Math.min(1,(1+v)/2))),rise=w*.86;return [mid+(s-.5)*w*1.06,y+h-rise+rise*Math.sin(ang)/.866+.1]};k.beam(spot(q,at(e/n)[0],.08,at(e/n)[1]),spot(q,at((e+1)/n)[0],.08,at((e+1)/n)[1]),.2,.22)}})
        carved(q,.25,l-.25,y,i===3?1.75:1.35,i===3?'#cfcabd':'#b3a88e')
        if(peak&&j<2){cope(q,-.05,mid,hi-1.4,83.5);cope(q,l+.05,mid,hi-1.4,83.5);flower(...spot(q,mid,-.1,83.6),1.2);loose(TRIM,PLAIN,()=>arch(q,mid,80.6,80.6,.42,.12,.1,10,0,360));u({ink:SLATE,kind:slateKind},()=>{const [cx,cz]=[x,z],t=[cx+(q.at(mid)[0]-cx)*.3,83.2,cz+(q.at(mid)[1]-cz)*.3];up([spot(q,0,-.3,hi-1.5),spot(q,mid,-.3,83.2),t]);up([spot(q,l,-.3,hi-1.5),spot(q,mid,-.3,83.2),t])})}
      })
    })
    // Corner piers, gargoyles and pinnacles.
    for(const i of [-2,-1,0,1,2]){const [a1,b1]=V(i),d=[(a1-x)/r,(b1-z)/r],q=[a1+d[0]*.1,b1+d[1]*.1];u({ink:WHITE,kind:ASHLAR},()=>{for(const [y0,y1,s] of [[44,50.6,.72],[50.6,59.2,.6],[59.2,67.2,.52],[67.2,74.4,.45],[74.4,80.4,.36]])k.solid(oct(...q,s,45+T,4),y0,y1)})
      loose(TRIM,PLAIN,()=>{for(const y of [59.2,67.2])k.beam([a1,y-.5,b1],[a1+d[0]*1.35,y-.2,b1+d[1]*1.35],.3,.34);k.cone(...q,.36,.05,80.4,83,4);for(const y of [80.9,81.6,82.2])k.cone(...q,.3,.3,y,y+.14,4)})}
    // Roof of the tower and its saddle to the wing.
    spire(oct(x,z,4,T,6),x,z,79.6,98.9,3.4);loose('#c9a24a',PLAIN,()=>k.beam([x-.7,101.2,z-.3],[x+.7,101.7,z+.3],.05,.3));const n=[.833,-.553],w=[.553,.833],S=(o,v,y)=>[x+n[0]*o+w[0]*v,y,z+n[1]*o+w[1]*v];roof([[S(1.4,-3.4,76.4),S(8,-3.4,76.4),S(8,0,81),S(1.4,0,81)],[S(1.4,3.4,76.4),S(8,3.4,76.4),S(8,0,81),S(1.4,0,81)]],SLATE)
  }
  function small(){
    const x=-.5,z=-31.3,ring=oct(x,z,2.6,22.5+5,8),y=74.2,f=sides(ring).filter(q=>q.n[1]>.2),main=f.reduce((a,b)=>b.n[1]>a.n[1]?b:a),c=main.long/2,o=[[main.at(c),44.8,'pointed',1.05,2.7,.4,'door']]
    for(let i=0;i<5;i++)o.push(...pane(main,c,50.2+i*3.45,.62,1.35,{n:2,gap:.12,bars:null}));o.push([main.at(c),67.6,'pointed',1.15,4.6,.3,'pane']);u({ink:WHITE,kind:ASHLAR},()=>k.solid(ring,44,y,{openings:o}))
    loose(TRIM,PLAIN,()=>{for(const q of f)for(const v of [0,q.long]){const [a,b]=q.at(v,.05);k.solid(oct(a,b,.36,45,4),44,y-1.2)}for(const q of f){block(q,-.1,q.long+.1,y-.5,y,.22);block(q,0,q.long,66.6,66.9,.2);arch(q,q.long/2,72.6,72.6,q.long/2-.1,.16,.12,8)}block(main,c-.06,c+.06,67.6,71.6,-.2,-.3)});loose(WOODEN,PLAIN,()=>{for(let i=1;i<5;i++)block(main,c-.55,c+.55,67.6+i*.9,67.68+i*.9,-.22,-.3)})
    spire(oct(x,z,3,27.5,8),x,z,y,85.4,3);roof([[[-3.4,y+.6,-31.8],[2.6,y+.6,-31.6],[-.9,82.4,-44]]],SLATE)
  }
  function chapel(){
    const x=17.3,z=-40.7,b=54.2-22.5,ring=oct(x,z,3.75,b,8),fs=sides(ring),free=fs.filter(f=>f.n[0]*.81-f.n[1]*.586>-.1),y=73.4,o=free.flatMap(f=>{const c=f.long/2;return [...vor(f,c,69.2,.8,2.2),...vor(f,c,61,.9,3.2),...vor(f,c,52.2,.95,4.6),...pane(f,c,46,.5,1.1,{bars:null})]});u({ink:WHITE,kind:PLASTER},()=>k.solid(ring,30,y,{openings:o}))
    for(const f of free){for(const v of [66.4,58.8,50.4])ledge(f,v,-.12,f.long+.12,.26);const L=f.long;u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[0,y],[L,y],[L/2,78]],[[f.at(L/2),74.6,'rect',.5,.7,.25,'dark']]));loose(LEAD,PLAIN,()=>block(f,-.05,L+.05,y-.1,y+.05,.1));cope(f,-.05,L/2,y,78.1,.05,.3);cope(f,L+.05,L/2,y,78.1,.05,.3);flower(...spot(f,L/2,-.05,78.1),.9);const t=[x+(f.at(L/2)[0]-x)*.35,77.8,z+(f.at(L/2)[1]-z)*.35];roof([[spot(f,0,-.1,y),spot(f,L/2,-.1,77.9),t],[spot(f,L,-.1,y),spot(f,L/2,-.1,77.9),t]],SLATE)}
    spire(oct(x,z,3.5,b,8),x,z,74.4,98.4,2.6);roof([[[17.9,75.8,-36.2],[11.6,75.8,-42.6],[9.4,81.6,-34.6]],[[17.3,80.6,-40.7],[17.9,75.8,-36.2],[9.4,81.6,-34.6]],[[17.3,80.6,-40.7],[11.6,75.8,-42.6],[9.4,81.6,-34.6]]],SLATE)
  }
  function east(){
    const N=[34.1,-33],E=[49.7,-15.9],W=[26.4,-27],S=[36.6,-3.9],A=F(E,N),B=F(N,W),C=F(S,E),e=EAVES-.1,p=[28.3,-11.4,85.5],q=[33.4,-16,85.5],P1=[p[0],p[2],p[1]],P2=[q[0],q[2],q[1]],us=[7.6,17]
    wall(A,EAVES,us.flatMap(c=>[...vor(A,c,59.8,2.05,4.7),...vor(A,c,51.5,2.05,5.7),...vor(A,c,44,2,4.6),...pane(A,c,38.6,.9,1.5)]));for(const y of [58.7,50.6,42.6])ledge(A,y);eaves(A);for(const c of us)lucarne(A,c,[EAVES,85.5,13],{top:77.6,w:3.1})
    loose(WHITE,PLASTER,()=>{for(const c of [12.2,22.4])block(A,c-.7,c+.7,low(A),50.3,1,-.1,1.5)});loose(LEAD,PLAIN,()=>{for(const c of [12.2,22.4])k.polygon([spot(A,c-.8,1.1,50.3),spot(A,c+.8,1.1,50.3),spot(A,c+.8,0,51.1),spot(A,c-.8,0,51.1)])})
    wall(B,EAVES,[...vor(B,4.8,59.8,1.9,4.6),...vor(B,4.8,51.5,1.9,5),...pane(B,4.8,45,.8,1.4)]);for(const y of [58.7,50.6])ledge(B,y);eaves(B);lucarne(B,4.8,[EAVES,85.5,13],{top:76.6})
    wall(C,EAVES,[...vor(C,12.6,59.8,1,2.6),...vor(C,12.6,52,.9,3)]);for(const y of [58.7,50.6])ledge(C,y);eaves(C)
    // Box with a lean roof and the tall closets towards the choir.
    {const r=C.part(10.4,14.2,.05),L=r.long;u({ink:WHITE,kind:PLASTER},()=>{front(k,r,[[0,e],[L,e],[L,73],[0,73]],[...vor(r,2.4,68,1.3,4),[r.at(.8),68.6,'rect',.4,2.4,.3,'dark']]);for(const [a,b] of [[0,0],[L,1]]){const s=[spot(r,a,0,e),spot(r,a,0,73),spot(r,a,-5,73)];k.polygon(b?s.reverse():s)}});loose('#5b5f63',PLAIN,()=>block(r,-.2,L+.2,72.9,73.15,.35));roof([[spot(r,-.2,.4,73.1),spot(r,L+.2,.4,73.1),spot(r,L+.2,-7,77.4),spot(r,-.2,-7,77.4)]])}
    const c=[[38,-2.8],[43.9,-9.6],[39.4,-14.4],[33.2,-7.2]],cs=sides(c);u({ink:WHITE,kind:PLASTER},()=>k.solid(c,low(cs[0]),71.8,{openings:[...[2.4,6.6].flatMap(v=>[...vor(cs[0],v,68,.7,2),...vor(cs[0],v,60,.7,2),[cs[0].at(v),53,'slit',.3,1.2,.4,'dark']]),...vor(cs[1],2,60.4,.7,2),...vor(cs[1],2,68,.7,2)]}));for(const f of [cs[0],cs[1],cs[3]]){for(const y of [66,58.7,50.6])ledge(f,y);loose('#5b5f63',PLAIN,()=>block(f,-.2,f.long+.2,71.6,71.85,.35))}
    roof([[P([38.1,-2.4],71.8),P([44.4,-9.6],71.8),[39.4,80.2,-9.6],[37.4,80,-7.6]],[P([44.4,-9.6],71.8),P([39.4,-14.6],71.8),[39.4,80.2,-9.6]],[P([33,-7.2],71.8),P([38.1,-2.4],71.8),[37.4,80,-7.6]]]);stack(41,-11.4,74,82.6)
    // Main roof, hipped towards the Elbe, and the lower roof up to the cathedral.
    const T1=[28.9,78.5,-5.4],T2=[33.2,78.3,4.9],o=(f,s,v=.35)=>spot(f,s,v,e),K=[24.6,82.6,-15.6],c1=[15,e,-10.6],c2=[21.3,e,-1.4],c3=[24,65.8,8.6]
    roof([[o(A,-.2),o(A,A.long+.2),P2],[o(B,-.2),o(B,B.long),P1,P2],[o(C,0),o(C,C.long+.2),P2,P1],[c1,c2,T1],[c1,T1,P1],[c1,P1,K],[c2,c3,T2,T1],[[36.6,72.2,-4.4],P1,T1],[[35.6,72.2,-4.4],[36.2,72.2,4],T2,T1]]);loose(TILE,PLAIN,()=>{k.beam(P1,P2,.3,.18);k.beam(T1,T2,.3,.18);k.beam(o(A,-.1),P2,.26,.16);k.beam(o(A,A.long+.1),P2,.26,.16)})
    const w=F([35.2,4.2],[35.2,-4]);wall(w,72.3,[],{y0:44});wall(F([37.4,-3.6],[35.2,-2.4]),72,[],{y0:44});const g=F([24,8.6],[35.4,4]);u({ink:WHITE,kind:PLASTER},()=>front(k,g,[[0,65.6],[g.long,65.6],[g.long,72.3],[g.long*.81,78.9]],[]));cope(g,0,g.long*.81,65.8,79);cope(g,g.long,g.long*.81,72.3,79)
    stack(38,-22,76,81.4)
  }
}

export const castle=surveyed({
  id:'albrechtsburg',name:['Albrechtsburg, Meissen','Albrechtsburg Meißen'],place:['Germany','Deutschland'],spot:[13.47130,51.16640],zero:100,survey:170,reach:170,office:'sn',
  look:{loose:true,wall:['#e3d9c4',PLASTER],trim:'#c9b896',windows:{story:3.6,every:3,wide:1,high:1.5},openings:(k,ground,data)=>{for(const b of data){const r=b.foot[0];if(r&&(within(DOM,...mid(r))||OWN.some(q=>r.filter(c=>within(q,...c)).length>r.length*.5)))b.skip=true}return []}},
  more,woods:[250,.1],home:[[0,80,-4],238,13,170],table:[4,2,74,238],mini:{view:[[4,80,-4],232,18,215],foot:44},
  about:['The castle and the cathedral are drawn by hand after photographs of all sides. Outlines, eaves, ridges and spires follow the surface model of the Saxon survey. The houses round the square come from the official 3D survey; their windows are set by rule. The low rooms and the cloister behind the choir, the inside of the towers, tracery and small figures are simplified, and windows in hidden corners are estimated. The inside is not shown.','Burg und Dom sind von Hand nach Fotografien aller Seiten gezeichnet. Umrisse, Traufen, Firste und Turmspitzen folgen dem Oberflächenmodell der sächsischen Landesvermessung. Die Häuser um den Platz stammen aus der amtlichen 3D-Vermessung; ihre Fenster sind nach Regel gesetzt. Die niedrigen Räume und der Kreuzgang hinter dem Chor, das Innere der Türme, Maßwerk und kleine Figuren sind vereinfacht, Fenster in verdeckten Ecken geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The castle of 1471 to 1524 beside the cathedral, whose western towers were completed only in 1909.','Die Burg von 1471 bis 1524 neben dem Dom, dessen Westtürme erst 1909 vollendet wurden.']]],
  sights:[[['Cathedral square','Domplatz'],[-14,70,12],240,12,100],[['Great stair tower','Großer Wendelstein'],[12,60,-13],258,6,36],[['Court of the castle','Burghof'],[5,58,-20],242,12,46],[['From the Elbe','Von der Elbe'],[14,58,-22],22,8,120],[['Princes’ chapel','Fürstenkapelle'],[-30,60,19],236,10,52],[['Openwork spires','Durchbrochene Turmhelme'],[-16,108,12],225,8,70],[['Choir and bishop’s tower','Chor und Bischofsturm'],[34,74,6],112,10,85],[['Arcaded wing','Laubengang'],[-34,53,-20],146,22,34]],
  story:[['In 1471 the brothers Ernst and Albrecht of Wettin, who ruled Saxony together, had the old margraves’ castle replaced by a palace. Their master builder Arnold of Westphalia gave it large windows instead of battlements; it is counted as the first palace of its kind in Germany. When the brothers divided their lands in 1485, Meissen lost its purpose as a residence and stayed unfinished. Jakob Heilmann vaulted the last halls between 1522 and 1524, and Christoph Walther carved the reliefs of the great stair.','1471 ließen die Brüder Ernst und Albrecht von Wettin, die Sachsen gemeinsam regierten, die alte Markgrafenburg durch ein Schloss ersetzen. Ihr Baumeister Arnold von Westfalen gab ihm große Fenster statt Zinnen; es gilt als das erste Schloss dieser Art in Deutschland. Als die Brüder 1485 ihre Länder teilten, verlor Meißen seine Aufgabe als Residenz und blieb unvollendet. Jakob Heilmann wölbte zwischen 1522 und 1524 die letzten Säle, und Christoph Walther schuf die Reliefs des Großen Wendelsteins.'],
    ['In 1710 Augustus the Strong moved the first porcelain works of Europe into the empty castle, where its secret could be guarded. The kilns stayed for more than 150 years. After the works had left in the 1860s the rooms were restored and painted with scenes from Saxon history, and in 1881 the castle opened to visitors.','1710 ließ August der Starke die erste Porzellanmanufaktur Europas in die leere Burg einziehen, wo sich ihr Geheimnis hüten ließ. Die Öfen blieben mehr als 150 Jahre. Nach dem Auszug der Manufaktur in den 1860er Jahren wurden die Räume wiederhergestellt und mit Bildern aus der sächsischen Geschichte ausgemalt, und 1881 öffnete die Burg für Besucher.'],
    ['The cathedral beside it is older. Its choir was built from about 1250, the nave was finished about 1410, and the Wettins added their burial chapel before the west door in the 1420s. Lightning destroyed the spires in 1547. For centuries the bent spire in the south-east was the only one, until the two western towers were built between 1903 and 1909 to designs by Carl Schäfer.','Der Dom daneben ist älter. Sein Chor entstand ab etwa 1250, das Langhaus war um 1410 fertig, und in den 1420er Jahren setzten die Wettiner ihre Grabkapelle vor das Westportal. 1547 zerstörte ein Blitz die Turmspitzen. Jahrhundertelang war der gekrümmte Helm im Südosten der einzige, bis von 1903 bis 1909 die beiden Westtürme nach Entwürfen von Carl Schäfer entstanden.']],
  sources:[['State of Saxony: Albrechtsburg Meissen (2010)','https://www.sib.sachsen.de/download/2010_NL_Dresden_I_Albrechtsburg_Meissen_Inhalt.pdf'],['Technical University of Dresden: Meissen Cathedral','https://tu-dresden.de/gsw/phil/ikm/kuge/ressourcen/dateien/rund/kunstgeschichte_dresden/meissen_dom'],['From Place to Place: Meissen Cathedral','https://fromplacetoplace.travel/germany/saxony/meissen/meissen-cathedral/'],['Elbe/Labe: Albrechtsburg Castle','https://www.elbelabe.eu/en/poi/b/albrechtsburg-castle/']]
})
