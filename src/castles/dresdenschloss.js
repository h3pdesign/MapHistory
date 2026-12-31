import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {ASHLAR,DARK,GLASS,IRON,outline,PLAIN,PLASTER,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs; outline, ridges and towers after Saxony's survey. The palace has axes of its own: the great tower
// stands at 0, u runs east along the wing it belongs to, v away from the river. Heights are metres over 112, the level of the courts.
const WHITE='#e9e7df',GREY='#7d8288',PALE='#a9adb0',SAND='#c3ad84',OCHRE='#dcbd86',CREAM='#dfd2b4',TILE='#b4573a',GREEN='#2f6552',DARKS='#4b4a48',COPPER='#6f9c88',GOLD='#c9a045',LIME='#ece6d9'
const EAVE=18.6,TOP=30.6,C=.9946,S=-.104,L=(u,v)=>[6.3+u*C+v*S,-45.3-u*S+v*C],own=(x,z)=>[(x-6.3)*C-(z+45.3)*S,(x-6.3)*S+(z+45.3)*C],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
/** A face from the own place p to q, left to right as seen from outside. of: its metres for an own u or v. */
const G=(p,q)=>{const f=F(L(...p),L(...q)),i=Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1])?0:1;f.of=c=>(c-p[i])/(q[i]-p[i])*f.long;return f}
const T=(cu,cv,r,a)=>L(cu+Math.sin(a*Math.PI/180)*r,cv-Math.cos(a*Math.PI/180)*r)
// Letters of the great inscription, each stroke from one point to another on a grid of two by four.
const ABC={A:'0014,1420,0222',B:'0004,0414,1423,2312,1202,1221,2110,1000',C:'2414,1403,0301,0110,1020',D:'0004,0413,1322,2221,2110,1000',E:'2404,0400,0020,0212',G:'2414,1403,0301,0110,1021,2122',H:'0004,2024,0222',I:'1014',L:'0400,0020',M:'0004,0412,1224,2420',N:'0004,0420,2024',O:'1403,0301,0110,1021,2123,2314',P:'0004,0414,1423,2312,1202',R:'0004,0414,1423,2312,1202,1220',S:'2314,1403,0312,1221,2110,1001',T:'0424,1410',V:'0410,1024',X:'0024,0420'}
const EAST=[[36,10],[27.6,47]],STREET=[[52.5,7.4],[50.2,18.2],[44.2,50.2],[39.2,73.8],[40.1,107]]

function more(k,ground,p,data){
  const inside=(u,v)=>u>-66&&v>-14&&v<116&&u<(v<62?60-v*.05:54)||u>45&&u<95&&v>-45&&v<14
  data.around.trees=data.around.trees.filter(([x,z])=>!inside(...own(x,z)))
  pave(data,[[-68,-18],[0,-16],[50,-45],[92,-40],[86,-21],[74,10],[63,12],[58,60],[52,118],[-22,114],[-68,84]].map(q=>L(...q)))
  pave(data,[[-35,8],[36,8],[27,48.6],[-35,48.6]].map(q=>L(...q)))
  const m=carpenter(k,{stone:SAND,trim:SAND,roof:TILE}),{loose,block,arch,pane}=m
  const {u,item,wall,roof,tiers,quoins,band,stack}=scrollwork(k,m,ground,{wall:OCHRE,trim:SAND,tile:TILE,pale:[]})
  const flat=(f,pts,o)=>k.polygon(pts.map(([a,b])=>spot(f,a,o,b)))
  const rail=(k,f,a,ya,b,yb,o,{h=.95,step=.4}={})=>{const n=Math.max(1,Math.round((b-a)/step*.8));k.beam(spot(f,a,o,ya+.08),spot(f,b,o,yb+.08),.2,.14);k.beam(spot(f,a,o,ya+h),spot(f,b,o,yb+h),.24,.14);for(let i=0;i<n;i++){const [x,z]=f.at(a+(b-a)*(i+.5)/n,o);k.cone(x,z,.1,.06,ya+.12,ya+h-.05,4,{under:false,over:false})}}
  const rect=(f,a,b,y0,y1,o)=>k.quad(spot(f,a,o,y0),spot(f,b,o,y0),spot(f,b,o,y1),spot(f,a,o,y1))
  const line=(f,a,b,c,d,w,o)=>{const l=Math.hypot(c-a,d-b)||1,x=-(d-b)/l*w/2,y=(c-a)/l*w/2;k.quad(spot(f,a-x,o,b-y),spot(f,c-x,o,d-y),spot(f,c+x,o,d+y),spot(f,a+x,o,b+y))}
  const say=(f,text,a,b,y,h,ink=WHITE)=>{const n=text.length,s=(b-a)/n,w=Math.min(h*.62,s*.74);loose(ink,PLAIN,()=>[...text].forEach((l,i)=>ABC[l]?.split(',').forEach(t=>{const [x0,y0,x1,y1]=[...t].map(Number),q=x=>a+(i+.5)*s+(x/2-.5)*w;line(f,q(x0),y+y0*h/4,q(x1),y+y1*h/4,h*.13,.06)})))}

  // ---- Sgraffito: white and grey plaster, scratched into pictures.
  /** Tendrils between two heights. */
  const scroll=(f,a,b,y0,y1,back=GREY)=>{loose(back,PLAIN,()=>rect(f,a,b,y0,y1,.03));loose(WHITE,PLAIN,()=>{const h=y1-y0,n=Math.max(1,Math.round((b-a)/h/1.5)),e=(b-a)/n,y=(y0+y1)/2;for(let i=0;i<n;i++){const s=i%2?1:-1,x=a+i*e;let o=[x,y];for(let j=1;j<=5;j++){const q=[x+e*j/5,y+s*Math.sin(j/5*Math.PI)*h*.34];line(f,...o,...q,h*.12,.06);o=q}line(f,x+e*.5,y+s*h*.3,x+e*.72,y-s*h*.2,h*.1,.06);flat(f,[[x+e*.3,y-s*h*.05],[x+e*.5,y-s*h*.34],[x+e*.6,y-s*h*.02]][s>0?'slice':'reverse'](),.06)}})}
  /** A person of the height h in white on grey, in one of six bearings. */
  const person=(f,c,y,h,i,ink=WHITE,o1=.06)=>{
    const s=i%2?1:-1,w=h*.98,q=(x,v)=>[c+s*x*w,y+v*h],poly=(pts,o=o1)=>flat(f,(s>0?pts:[...pts].reverse()).map(([x,v])=>q(x,v)),o),limb=(a,b,x,v,t=.055)=>line(f,...q(a,b),...q(x,v),t*h,o1),r=i%6
    loose(ink,PLAIN,()=>{
      flat(f,Array.from({length:7},(_,j)=>{const a=j*.8976;return [c+Math.cos(a)*.062*h+s*.02*h,y+.91*h+Math.sin(a)*.075*h]}),o1)
      poly([[-.1,.5],[.1,.5],[.13,.8],[.03,.86],[-.12,.8]])
      if(r%3===0)poly([[-.2,.02],[.17,.02],[.11,.52],[-.11,.52]]);else{poly([[-.13,.28],[.15,.3],[.11,.52],[-.11,.52]]);limb(-.06,.32,-.11,.02,.075);limb(.07,.32,.14,.02,.075)}
      limb(.11,.77,.24,r>2?.95:.6);limb(.24,r>2?.95:.6,.2,r>2?1.02:.44);limb(-.11,.77,-.23,.58);limb(-.23,.58,-.12,.47)
      if(r===1||r===4)limb(.25,.03,.25,1.02,.022);if(r===2)poly([[-.33,.35],[-.16,.32],[-.15,.6],[-.25,.68],[-.34,.6]]);if(r===5)poly([[-.13,.8],[-.3,.3],[-.22,.1],[-.12,.4]])
    })
    if(ink===WHITE)loose(PALE,PLAIN,()=>{const o=.075,l=(a,b,x,v)=>line(f,...q(a,b),...q(x,v),.014*h,o);l(-.09,.5,.1,.52);l(.01,.55,.03,.8);if(r%3===0){l(-.08,.06,-.03,.48);l(.05,.06,.03,.48);l(.12,.06,.07,.46)}else l(.01,.3,0,.48)})
  }
  const panel=(f,a,b,y0,y1,i)=>{if(b-a<.5)return;loose(GREY,PLAIN,()=>rect(f,a,b,y0,y1,.03));const h=y1-y0,n=Math.max(1,Math.round((b-a)/h/.5));for(let j=0;j<n;j++)person(f,a+(b-a)*(j+.5)/n,y0+.04*h,h*(.86+(i+j)%2*.05),i*5+j*3)}
  /** A window of the court: white frame, wooden cross and small panes. */
  const win=(f,c,y,w,h,ink=GREEN,bars=[4,6])=>{loose(WHITE,PLASTER,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.1)-.1,c+s*(w/2+.1)+.1,y-.2,y+h+.2,.1);block(f,c-w/2-.2,c+w/2+.2,y+h,y+h+.2,.12);block(f,c-w/2-.25,c+w/2+.25,y-.2,y,.18)});loose(ink,WOOD,()=>{block(f,c-.06,c+.06,y,y+h,-.2,-.34);block(f,c-w/2,c+w/2,y+h*.6-.06,y+h*.6+.06,-.2,-.34)});return pane(f,c,y,w,h,{bars:[...bars,ink],frame:0,deep:.34})}
  const RUST=[.45,5.05]
  /** One painted front. pairs: places of the double windows, low: [place, sill, width, height] of the ground floor, free: stretches without painting. */
  const painted=(f,{pairs=[],low=[],free=[],text,mid=pairs,ends=[.35,f.long-.35],ink=GREEN,seed=0,ops=[],from=0,to=f.long})=>{
    const out=(a,b,y=0)=>!free.some(q=>b>q[0]&&a<q[1]&&y<(q[2]??99)),open=[...ops]
    // Blocks with bevelled edges, only painted.
    loose(PALE,PLAIN,()=>{const h=.51,w=1.24;for(let r=0;r<9;r++)for(let x=from+(r%2?-w/2:0);x<to;x+=w){const a=Math.max(from+.05,x+.06),b=Math.min(to-.05,x+w-.06),y=RUST[0]+r*h;if(b-a<.3||!out(a,b)||low.some(q=>b>q[0]-q[2]/2-.22&&a<q[0]+q[2]/2+.22&&y+h>q[1]-.2&&y<q[1]+q[3]+.25))continue;rect(f,a,b,y+.04,y+.13,.03);flat(f,[[b-.1,y+.13],[b,y+.13],[b,y+h-.05],[b-.1,y+h-.12]],.03)}})
    const strip=(draw,y=0)=>{let a=from;for(const q of free.filter(q=>y<(q[2]??99)).sort((c,d)=>c[0]-d[0])){if(q[0]-a>.5)draw(a,q[0]);a=Math.max(a,q[1])}if(to-a>.5)draw(a,to)}
    strip((a,b)=>{
      loose(WHITE,PLASTER,()=>{block(f,a,b,5.08,5.24,.12);block(f,a,b,6.3,6.42,.08)})
      loose(GREY,PLAIN,()=>{const n=Math.round((b-a)/1.02),e=(b-a)/n;for(let i=0;i<n;i++){const x=a+(i+.5)*e;rect(f,x-.36,x+.36,5.44,6.14,.03)}})
      loose(WHITE,PLAIN,()=>{const n=Math.round((b-a)/1.02),e=(b-a)/n;for(let i=0;i<n;i++){const x=a+(i+.5)*e;rect(f,x-.2,x+.2,5.6,5.98,.06)}})
    });strip((a,b)=>{loose(WHITE,PLASTER,()=>{block(f,a,b,12.1,12.2,.07);block(f,a,b,10.75,10.85,.06)});scroll(f,a,b,10.98,11.95)},11)
    loose(GREY,PLAIN,()=>rect(f,from,to,17.35,18.3,.03));if(text)say(f,text,...ends,17.5,.62)
    loose(WHITE,PLASTER,()=>{block(f,from,to,18.3,18.45,.14);block(f,from,to,18.45,18.65,.32)})
    const row=(list,y,h,i0)=>{const solo=list.map(q=>Array.isArray(q)?q:[q,2]),edge=solo.map(([c,n])=>n===2?[c-1.75,c+1.75]:[c-.88,c+.88]);solo.forEach(([c,n])=>open.push(...(n===2?[-.87,.87]:[0]).flatMap(o=>win(f,c+o,y,1.26,h,ink,[4,h>3?6:4]))));let a=from+.25;[...edge,[to-.25,0]].forEach(([l,r],i)=>{const b=l-.12;if(out(a,b,y)&&b-a>.7)panel(f,a,b,y-.05,y+h+.1,seed+i+i0);a=r+.12})}
    row(mid,7.05,2.75,0);row(pairs,12.9,3.85,7)
    for(const [c,y,w,h,kind] of low)open.push(...kind==='door'?(()=>{loose(WHITE,PLASTER,()=>arch(f,c,y,y+h-w/2,w/2,.24,.1,8));return [[f.at(c),y,'round',w,h,.5,'door']]})():win(f,c,y,w,h,DARKS,[4,5]))
    wall(f,EAVE,open,{ink:WHITE})
  }
  /** Roof behind a gable: its side walls and two slopes that run back into the great one. */
  const behind=(f,c,w,y1,top,deep,ink=WHITE)=>{const P=(a,o,y)=>spot(f,c+a,-o,y);u({ink,kind:PLASTER},()=>{k.quad(P(w,.5,EAVE-.1),P(w,deep*.55,EAVE-.1),P(w,deep*.55,y1),P(w,.5,y1));k.quad(P(-w,deep*.55,EAVE-.1),P(-w,.5,EAVE-.1),P(-w,.5,y1),P(-w,deep*.55,y1))});roof([[P(w+.12,.45,y1),P(w+.12,deep,y1),P(0,deep,top),P(0,.45,top)],[P(-w-.12,deep,y1),P(-w-.12,.45,y1),P(0,.45,top),P(0,deep,top)]]);loose('#8f4630',TILES,()=>k.beam(P(0,.45,top+.05),P(0,deep,top+.05),.3,.18))}
  const disc=(f,c,y,r,ink,o,n=12)=>loose(ink,PLAIN,()=>flat(f,Array.from({length:n},(_,i)=>[c+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r]),o))
  /** The two shields of Saxony: crossed swords, and bars with a green crown. */
  const shields=(f,a,b,y)=>{disc(f,a,y,.52,'#2c2b2a',.05);loose(WHITE,PLAIN,()=>rect(f,a-.42,a+.42,y-.3,y,.07));loose('#b8322c',PLAIN,()=>{line(f,a-.36,y-.36,a+.36,y+.36,.09,.09);line(f,a+.36,y-.36,a-.36,y+.36,.09,.09)});disc(f,b,y,.52,GOLD,.05);loose('#2c2b2a',PLAIN,()=>{for(const v of [-.3,-.1,.1,.3])rect(f,b-.42*Math.sqrt(1-v*v*2),b+.42*Math.sqrt(1-v*v*2),y+v-.045,y+v+.045,.07)});loose('#3d7a45',PLAIN,()=>line(f,b-.36,y+.36,b+.36,y-.36,.11,.09))}
  /** A gable of the court. kind: wide with its double windows, or narrow. */
  const painting=(f,c,wide,text)=>{
    const w=wide?7.1:5.35,list=wide?[[7.1,EAVE,23.9],[5.4,23.9,27.2],[2.9,27.2,29.9]]:[[5.35,EAVE,23.4],[2.95,23.4,26.6],[1.5,26.6,28.6]],[,y1]=list[1],hs=wide?[-4.9,-1.1,.85,4.8]:[-.85,.85]
    const ops=[...hs.flatMap(o=>win(f,c+o,20,1.12,2.15,GREEN,[4,4])),...(wide?[-3,-1.7,1.7,3]:[-.62,.62]).flatMap(o=>{loose(WHITE,PLAIN,()=>arch(f,c+o,y1+.95,y1+2.05,.4,.16,.07,8));return pane(f,c+o,y1+.95,.78,1.5,{kind:'round',bars:[2,4,GREEN],frame:0})})]
    tiers(f,c,list,{ink:WHITE,trim:WHITE,ops,peak:wide?1.5:1.1,thick:.55});behind(f,c,w,list[0][2]-.2,wide?30.2:28.8,wide?11:7)
    scroll(f,c-w+.45,c+w-.45,y1-1.35,y1-.5);if(text){loose(GREY,PLAIN,()=>rect(f,c-w+.45,c+w-.45,18.85,19.55,.03));say(f,text,c-w+.7,c+w-.7,18.98,.44)}else scroll(f,c-w+.45,c+w-.45,18.8,19.5)
    if(wide){panel(f,c-3.95,c-2.05,19.95,22.2,2);panel(f,c+1.85,c+3.9,19.95,22.2,5);panel(f,c-.95,c+.95,y1+.5,y1+2.7,8);shields(f,c-4.35,c+4.35,y1+1.75);for(const s of [-1,1]){disc(f,c+s*1.15,28.4,.62,WHITE,.1);disc(f,c+s*1.15,28.4,.4,'#39434a',.13)}scroll(f,c-.45,c+.45,27.6,29.4);for(const s of [-1,1])loose(PALE,PLAIN,()=>rect(f,c+s*2.2-.12,c+s*2.2+.12,27.6,29.4,.05))}
    else{shields(f,c-3.2,c+3.2,21.1);for(const s of [-1,1])scroll(f,c+s*4.35-.45,c+s*4.35+.45,19.8,22);for(const s of [-1,1])loose(PALE,PLAIN,()=>rect(f,c+s*1.75-.35,c+s*1.75+.35,y1+.5,y1+2.4,.05));disc(f,c,27.55,.55,GREY,.05);disc(f,c,27.55,.3,WHITE,.08)}
  }

  const N=G([-34.3,7.3],[36.5,7.3]),O=G(...EAST),R=G([27.6,48.6],[-34.3,48.6]),Y=G([-34.3,48.6],[-34.3,7.3])
  const ladder=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*i/(n-1))
  item(['Great Court: north side','Großer Schlosshof: Nordseite'],['White and grey sgraffito covers the walls. The great inscription under the roofs gives the titles of Elector Maurice.','Weiß-graues Sgraffito bedeckt die Wände. Die große Inschrift unter den Dächern nennt die Titel des Kurfürsten Moritz.'],()=>{
    const e=v=>N.of(v),low=[[e(-26.5),1,1.4,2.4],[e(-20.5),1,1.4,2.4],[e(-15),.1,2.2,3.1,'door'],[e(-11),1,1.2,2.4],[e(11),1,1.2,2.4],[e(15.5),.1,2.2,3.1,'door'],[e(21),1,1.4,2.4],[e(26),1,1.4,2.4]]
    painted(N,{pairs:[-26.2,-20.4,-15.4,-10.6,10.6,15.6,21,26.4].map(e),low,free:[[e(-8.4),e(8.4)]],from:0,seed:3})
    say(N,'MAGDEBVRGENSIS',e(-28.5),e(-8.8),17.5,.62);say(N,'MAVRITIVS DEI',e(8.8),e(27.6),17.5,.62);painting(N,e(-22),false);painting(N,e(21.1),false)
  })
  item(['Great Court: east side','Großer Schlosshof: Ostseite'],['The broad gable says when it was rebuilt: “Reconstructus est 1986–2012”. The pictures were scratched anew after old views, because hardly any of the plaster of the 16th century had survived.','Der breite Giebel nennt die Zeit seines Wiederaufbaus: „Reconstructus est 1986–2012“. Die Bilder wurden nach alten Ansichten neu eingeritzt, denn vom Putz des 16. Jahrhunderts war kaum etwas erhalten.'],()=>{
    const e=v=>O.of(v);painted(O,{pairs:[15.2,21.8,28.6,35.4,41.9].map(e),low:[[13,1,1.2,2.5],[14.9,1,1.2,2.5],[19.7,1,1.3,2.5],[26.2,1,1.35,2.5],[30,1,1.35,2.5],[32,.1,1.35,3.3],[33.7,1,1.35,2.5],[38,1,1.4,2.7]].map(([v,...q])=>[e(v),...q]),text:'GRATIA DVX SAXONIAE SACRI ROMANI IMPERI',ends:[e(13.4),e(44)],seed:11});painting(O,e(28.4),true,'RECONSTRVCTVS EST MCMLXXXVI   MMXII')
  })
  item(['Great Court: south side','Großer Schlosshof: Südseite'],['Three painted gables stand over this front. A portal with columns, balcony and statues breaks the pattern of the pictures.','Drei bemalte Giebel stehen über dieser Front. Ein Portal mit Säulen, Balkon und Statuen unterbricht die Bilder.'],()=>{
    const e=v=>R.of(v),pairs=[19.2,13.2,6,1.1,-4.1,-8.9,-14.4,-20,-24.9].map(e);painted(R,{pairs,mid:pairs.filter((_,i)=>i!==1),low:[[17.5,1.6,.95,1.2],[5.9,1.6,.95,1.2],[1,.1,1.5,2.5,'door'],[-3.7,1.6,1.05,1.3],[-8.5,1.6,1.05,1.3],[-13.8,.1,1.5,2.5,'door'],[-16.7,1.6,1,1.2],[-19,1.6,1,1.2],[-22.9,.1,1.5,2.5,'door']].map(([v,...q])=>[e(v),...q]),free:[[e(16.2),e(8.4),10.9]],text:'ARCHIMARSCHALLVS ET ELECTOR LANDGRAVIVS',ends:[e(21),e(-28.6)],seed:21})
    for(const c of [13.5,-4.2,-20.3])painting(R,e(c),false);portal(R,e(12.3))
  })
  item(['Great Court: west side','Großer Schlosshof: Westseite'],['Behind these windows lay the state rooms, on the ground floor the Green Vault.','Hinter diesen Fenstern lagen die Paraderäume, im Erdgeschoss das Grüne Gewölbe.'],()=>{
    const e=v=>Y.of(v);painted(Y,{pairs:[42,36.6,31.2,26.8,22.4,17,12.7].map(e),low:[42,38.6,35.2,31.4,27.4,23.4,19.4,15.4].map((v,i)=>[e(v),i%2?.1:1,1.4,i%2?3.4:2.4]),text:'THVRINGIAE MARCHIO MISNIAE BVRGGRAVIVS',ends:[e(43.5),e(12.5)],seed:31});painting(Y,e(27.3),true)
  })

  /** The portal: columns on both sides, a heavy beam, and above it a small temple between statues. */
  function portal(f,c){
    const stone='#cdb68c';loose('#2b2622',DARK,()=>flat(f,outline('round',2.1,3.6).map(([a,b])=>[c+a,b+.2]),.05));loose(stone,PLAIN,()=>{arch(f,c,.2,2.75,1.05,.35,.16,12);for(const s of [-1,1])for(const d of [1.95,3]){block(f,c+s*d-.4,c+s*d+.4,0,1.15,1.35);const [x,z]=f.at(c+s*d,.95);k.column(x,z,.24,1.15,4.75,{n:10})}block(f,c-3.6,c+3.6,4.75,5.05,1.35);block(f,c-3.5,c+3.5,5.05,5.6,1.25);block(f,c-3.8,c+3.8,5.6,5.85,1.6)
      block(f,c-1.5,c+1.5,5.85,6.5,.7);for(const s of [-1,1]){const [x,z]=f.at(c+s*1.15,.5);k.column(x,z,.15,6.5,9.7,{n:8});block(f,c+s*1.15-.24,c+s*1.15+.24,5.85,6.6,.85)}block(f,c-1.6,c+1.6,9.7,10.25,.85);k.polygon([spot(f,c-1.7,.8,10.25),spot(f,c+1.7,.8,10.25),spot(f,c+1.05,.8,10.8),spot(f,c,.8,11.1),spot(f,c-1.05,.8,10.8)]);for(const s of [-1,1])k.beam(spot(f,c+s*1.7,.5,10.3),spot(f,c,.5,11.15),.7,.14)
      for(const [i,s] of [-2.95,-2.05,2.05,2.95].entries()){const [x,z]=f.at(c+s,.95);block(f,c+s-.26,c+s+.26,5.85,6.35,1.2,.7);k.cone(x,z,.27,.2,6.35,7.2,7);k.cone(x,z,.21,.25,7.2,7.8,7);k.cone(x,z,.25,.07,7.8,8,7);k.cone(x,z,.12,.12,8.02,8.32,7);k.beam(spot(f,c+s+.2,.95,7.8),spot(f,c+s+(i%2?.38:-.38),1.15,7.3),.1,.1)}})
    loose('#39443f',GLASS,()=>rect(f,c-.75,c+.75,6.5,9.4,.12));loose(GREEN,WOOD,()=>{for(const x of [-.75,0,.75])block(f,c+x-.05,c+x+.05,6.5,9.4,.2);for(const y of [7.4,8.4,9.3])block(f,c-.75,c+.75,y,y+.1,.2)});loose(COPPER,IRON,()=>rail(k,f,c-3.6,5.85,c+3.6,5.85,1.5,{h:.9,step:.24}))
  }

  // ---- Stair towers in the corners of the court.
  const lathe=(cu,cv,rows,n,a0=0)=>{for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const q=(d,[r,y])=>{const [x,z]=T(cu,cv,r,a0+d*360/n);return [x,y,z]};rows[j-1][0]<.02?k.polygon([q(i,rows[j-1]),q(i,rows[j]),q(i+1,rows[j])]):k.quad(q(i+1,rows[j-1]),q(i,rows[j-1]),q(i,rows[j]),q(i+1,rows[j]))}}
  const eight=(cu,cv,r,a0=22.5,n=8)=>Array.from({length:n},(_,i)=>F(T(cu,cv,r,a0+(i+1)*360/n),T(cu,cv,r,a0+i*360/n)))
  const spirelet=(cu,cv,y,s,ink=DARKS)=>{loose(ink,PLAIN,()=>{lathe(cu,cv,[[1.05*s,y-.1],[1.05*s,y+.25*s],[.62*s,y+.4*s],[.62*s,y+2.1*s],[.95*s,y+2.3*s],[.8*s,y+2.7*s],[.35*s,y+3.6*s],[.16*s,y+5.6*s],[.03,y+8.2*s]],10)});loose('#2a2c2d',DARK,()=>{for(const f of eight(cu,cv,.67*s,0))rect(f,.12*s,f.long-.12*s,y+.75*s,y+1.8*s,0)});loose(GOLD,PLAIN,()=>lathe(cu,cv,[[.02,y+7.7*s],[.16*s,y+7.9*s],[.02,y+8.1*s]],8))}
  const swag=(f,c,y)=>loose(WHITE,PLAIN,()=>{let o=[c-.75,y];for(let j=1;j<=4;j++){const q=[c-.75+j*.375,y-Math.sin(j/4*Math.PI)*.4];line(f,...o,...q,.14,.06);o=q}})
  /** The painted frame around a small window of a tower. */
  const framed=(f,c,y,w,h)=>{loose(WHITE,PLASTER,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.13)-.13,c+s*(w/2+.13)+.13,y-.15,y+h+.15,.09);block(f,c-w/2-.35,c+w/2+.35,y+h+.05,y+h+.28,.16);block(f,c-w/2-.35,c+w/2+.35,y-.32,y-.12,.14);flat(f,[[c-.62,y+h+.28],[c+.62,y+h+.28],[c+.3,y+h+.62],[c-.3,y+h+.62]],.07)});return pane(f,c,y,w,h,{bars:[2,3,GREEN],frame:0,deep:.3})}
  function stair(cu,cv,a,rich){
    const r=3.75,faces=eight(cu,cv,r),hid=i=>{const d=((i*45+45-a)%360+540)%360-180;return Math.abs(d)>100}
    faces.forEach((f,i)=>{
      const c=f.long/2,ops=[];if(!hid(i)){const k0=i%2;for(const y of [2,7.3,12.6])if((k0+Math.round(y/5))%2===0||rich)ops.push(...framed(f,c,y+k0*.6,.85,1.6));if(k0===0&&!rich)ops.push(...framed(f,c,15.6,.85,1.5))}
      wall(f,19.3,ops,{ink:hid(i)?WHITE:'#8b9095'});if(hid(i))return
      loose(WHITE,PLASTER,()=>{for(const y of [.5,5.1,11.1,17.2,18.9])block(f,-.04,f.long+.04,y,y+.34,.14);for(const e of [0,1])block(f,e?f.long-.3:-.04,e?f.long+.04:.3,.5,19,.09)});for(const y of [4.5,10.5,16.6])swag(f,c,y)
      if(rich)loose(CREAM,PLAIN,()=>{const [x,z]=f.at(0,.12);k.solid(eightRing(...own(x,z),.5),0,5.3);k.column(x,z,.3,5.5,17.3,{n:9})})
    })
    if(rich){loose(CREAM,PLAIN,()=>{lathe(cu,cv,[[3.8,4.7],[4.9,5.25],[4.9,5.55],[3.7,5.56]],8,22.5);lathe(cu,cv,[[3.8,17.2],[4.35,17.5],[4.35,18.9],[4.7,19.2],[4.7,19.45],[3.3,19.5]],8,22.5)});loose(COPPER,IRON,()=>eight(cu,cv,4.75).forEach((f,i)=>{if(!hid(i))rail(k,f,.05,5.55,f.long-.05,5.55,0,{h:.95,step:.28})}))}
    else loose(WHITE,PLASTER,()=>lathe(cu,cv,[[3.8,18.9],[4.15,19.2],[4.15,19.45],[3.2,19.5]],8,22.5))
    loose('#4d4a45',IRON,()=>eight(cu,cv,rich?4.5:4).forEach(f=>rail(k,f,0,19.45,f.long,19.45,0,{h:.95,step:.42})))
    // The round storeys above the roofs.
    u({ink:'#8b9095',kind:PLASTER},()=>{eight(cu,cv,3.28,11.25,16).forEach((f,i)=>front(k,f,[[0,19.2],[f.long,19.2],[f.long,26.2],[0,26.2]],i%4===1?framed(f,f.long/2,22.3,.72,1.6):[]))})
    eight(cu,cv,3.28,11.25,16).forEach((f,i)=>{if(i%4===3)loose(WHITE,PLASTER,()=>block(f,f.long/2-.24,f.long/2+.24,19.6,25,.09));if(i%4===1){disc(f,f.long/2,20.75,.42,WHITE,.09);disc(f,f.long/2,20.75,.24,'#39434a',.12)}if(i%2===0){loose(WHITE,PLAIN,()=>flat(f,[[f.long/2-.28,21.6],[f.long/2+.28,21.6],[f.long/2+.2,24],[f.long/2-.2,24]],.05));swag(f,f.long/2,24.9)}scroll(f,0,f.long,25,25.9)})
    loose(WHITE,PLASTER,()=>lathe(cu,cv,[[3.3,25.9],[3.6,26.1],[3.6,26.3]],24));u({ink:DARKS,kind:PLAIN,loose:'roof'},()=>lathe(cu,cv,[[3.75,26.25],[3.7,26.8],[3.45,27.7],[2.95,28.6],[2.2,29.35],[1.3,29.85],[.9,30]],24))
    for(const f of eight(cu,cv,3.2,0,4)){const c=f.long/2;loose(DARKS,PLAIN,()=>{block(f,c-.42,c+.42,27.1,28.2,1,0);k.beam(spot(f,c,1.1,28.3),spot(f,c,.2,28.3),1.1,.16)});loose('#2a2c2d',DARK,()=>rect(f,c-.26,c+.26,27.3,28,1.03))}
    spirelet(cu,cv,29.9,.95)
  }
  const eightRing=(cu,cv,r)=>Array.from({length:8},(_,i)=>T(cu,cv,r,22.5+i*45)).reverse()
  const stairs=['One of the four towers with winding stairs in the corners of the court. They lead to the upper floors.','Einer der vier Türme mit Wendeltreppen in den Ecken des Hofes. Sie führen in die oberen Geschosse.']
  item(['Stair towers','Treppentürme'],stairs,()=>{stair(-31.9,9.6,135,true);stair(30.9,10.3,225,true);stair(-31.9,46.6,45,false);stair(25.1,46.4,315,false)})

  // ---- The great tower and the loggia.
  item(['Hausmannsturm','Hausmannsturm'],['The oldest and tallest tower, begun around 1400. It got its slender helmet in 1676, lost it in 1945 and has carried it again since 1991.','Der älteste und höchste Turm, um 1400 begonnen. Seine schlanke Haube erhielt er 1676, verlor sie 1945 und trägt sie seit 1991 wieder.'],()=>{
    const H=7.5,B=4.4,K=Math.SQRT2-1,stone='#9d8f78',plan=o=>{const h=H+o,c=B+o*K;return [[c,-h],[h,-c],[h,c],[c,h],[-c,h],[-h,c],[-h,-c],[-c,-h]]}
    const ring=(a,ya,b,yb)=>a.forEach((p,i)=>{const j=(i+1)%8;k.quad(at(...a[j],ya),at(...p,ya),at(...b[i],yb),at(...b[j],yb))}),sidesOf=(o=0)=>plan(o).map((p,i,l)=>G(l[(i+1)%8],p)),P=plan(0)
    for(const f of [G([8,-8.3],[-8,-8.3]),G([-8,-8.3],[-8,7.2]),G([8,7.2],[8,-8.3]),G([-8,7.2],[8,7.2])])wall(f,24,[],{ink:stone,kind:ASHLAR})
    const Nf=G([8,-8.3],[-8,-8.3]);loose('#2b2622',DARK,()=>flat(Nf,outline('round',3.4,5.6).map(([a,b])=>[8+a,b+.1]),.05));loose(SAND,PLAIN,()=>arch(Nf,8,.1,4,1.7,.45,.2,12))
    for(const y of [9.5,15,20])for(const s of [-3.4,0,3.4])loose('#39434a',GLASS,()=>rect(Nf,8+s-.55,8+s+.55,y,y+2.3,.05))
    // From the square to the eight sides.
    u({ink:stone,kind:ASHLAR},()=>{const q=[[8,-8.3],[8,7.2],[-8,7.2],[-8,-8.3]];for(let i=0;i<4;i++){const a=P[i*2+1],b=P[i*2+2>7?0:i*2+2],c=q[i],d=q[(i+1)%4];k.quad(at(...d,24),at(...c,24),at(...a,28.5),at(...b,28.5));k.polygon([at(...c,24),at(...P[i*2],28.5),at(...a,28.5)])}})
    sidesOf().forEach((f,i)=>{const c=f.long/2,great=i%2===1
      u({ink:stone,kind:ASHLAR},()=>{front(k,f,[[0,28.5],[f.long,28.5],[f.long,39.2],[0,39.2]],great?[]:pane(f,c,31.5,1.1,1.7,{ink:stone,frame:.2}));front(k,f,[[0,40],[f.long,40],[f.long,55],[0,55]],[...pane(f,c,42.6,1.9,3.4,{ink:SAND,frame:.24,bars:[2,4]}),...[[f.at(c),48,'round',2.4,4.4,.7,'dark']]])})
      if(great){disc(f,c,35,1.85,SAND,.05,24);disc(f,c,35,1.7,'#9c3a2a',.09,24);disc(f,c,35,1.12,'#2f4f78',.12,24);loose(GOLD,PLAIN,()=>{for(let j=0;j<12;j++){const a=j/12*6.2832;line(f,c+Math.sin(a)*1.2,35+Math.cos(a)*1.2,c+Math.sin(a)*1.62,35+Math.cos(a)*1.62,.1,.14)}line(f,c,35,c+.95,35.75,.13,.16);line(f,c,35,c-.35,36.45,.1,.16)})}
      loose(SAND,PLAIN,()=>{arch(f,c,48,51.2,1.2,.45,.22,12);for(let j=0,n=Math.round(f.long/.95);j<n;j++){const x=f.long*(j+.5)/n;block(f,x-.2,x+.2,38.5,39.3,.55);block(f,x-.2,x+.2,39.3,39.85,1.05)}block(f,0,f.long,46.6,46.95,.2);for(const s of [0,1])block(f,s?f.long-.9:0,s?f.long:.9,41.2,54,.18);for(let j=0;j<5;j++){const x=f.long*(j+.5)/5;block(f,x-.2,x+.2,53.3,54.4,.5)}});loose('#6f675a',WOOD,()=>{for(let j=0;j<6;j++)block(f,c-1.15,c+1.15,48.2+j*.55,48.55+j*.55,-.35,-.5)})
    })
    loose(SAND,PLAIN,()=>{ring(plan(.3),39.75,plan(1.15),39.85);ring(plan(1.15),39.85,plan(1.15),40.25);ring(plan(1.15),40.25,plan(-.1),40.26);ring(plan(.1),54.3,plan(1.1),54.8);ring(plan(1.1),54.8,plan(1.25),55.4);ring(plan(1.25),55.4,plan(.5),55.5)});loose(GOLD,IRON,()=>sidesOf(1.05).forEach(f=>rail(k,f,0,40.25,f.long,40.25,0,{h:1.1,step:.42})))
    const helm=[[.95,55.4],[.75,56.6],[.35,58.6],[-.5,60.4],[-1.9,62],[-3.3,63],[-4,63.3]],HOOD='#54584f';u({ink:HOOD,kind:PLAIN,loose:'roof'},()=>{for(let i=1;i<helm.length;i++)ring(plan(helm[i-1][0]),helm[i-1][1],plan(helm[i][0]),helm[i][1])})
    loose(HOOD,PLAIN,()=>{for(let i=1;i<helm.length;i++)plan(helm[i-1][0]).forEach((p,j)=>k.beam(at(...p,helm[i-1][1]),at(...plan(helm[i][0])[j],helm[i][1]),.28,.18))});sidesOf(.2).forEach(f=>{disc(f,f.long/2,58.3,1,GOLD,.5,14);disc(f,f.long/2,58.3,.62,'#2a2c2d',.53,14)})
    u({ink:SAND,kind:PLAIN,loose:'roof'},()=>{for(const f of eight(0,0,3.35)){front(k,f,[[0,63],[f.long,63],[f.long,72.2],[0,72.2]],[[f.at(f.long/2),66.4,'round',1.4,4.5,.5,'dark']]);const [x,z]=f.at(0,.12);k.column(x,z,.2,65.8,71.6,{n:7})}lathe(0,0,[[3.4,65],[3.75,65.2],[3.75,65.6],[3.3,65.62]],8,22.5);lathe(0,0,[[3.4,71.8],[4.2,72.3],[4.2,72.7],[3,72.75]],8,22.5)})
    u({ink:HOOD,kind:PLAIN,loose:'roof'},()=>lathe(0,0,[[4.1,72.7],[2.6,73.6],[1.6,75],[1.2,75.8],[1.5,76.2],[2.35,77.2],[2.5,78.4],[2.2,79.6],[1.3,80.4],[.9,81.4],[.55,85],[.2,93.5],[.06,97.6]],8,22.5));loose(GOLD,PLAIN,()=>{lathe(0,0,[[.02,93.2],[.4,93.6],[.4,93.9],[.02,94.3]],8);k.beam(at(-.9,0,95.6),at(1.1,0,95.6),.08,.6)})
  })
  item(['Loggia, the “Altan”','Loggia, der „Altan“'],['Four galleries before the tower, from which the court watched feasts in the courtyard. The brothers Tola from Brescia painted its walls around 1550; the pictures were painted anew by 2023.','Vier Bogengänge vor dem Turm, von denen der Hofstaat den Festen im Hof zusah. Die Brüder Tola aus Brescia malten um 1550 die Wände aus; bis 2023 wurden die Bilder neu gemalt.'],()=>{
    const f=G([-8.2,9.9],[8.2,9.9]),b=G([-8.2,7.3],[8.2,7.3]),n=5,e=f.long/n,stone='#cdb993',lv=[0,5.9,11.6,17,21.2]
    const block3=(a,c,y0,y1,o0=0,o1=-2.6)=>k.solid([f.at(a,o0),f.at(c,o0),f.at(c,o1),f.at(a,o1)],y0,y1)
    u({ink:'#d8cdb6',kind:PLASTER},()=>{for(let i=1;i<4;i++)block3(0,f.long,lv[i]-.3,lv[i])});u({ink:TILE,kind:TILES},()=>k.quad(spot(f,-.3,.4,21.7),spot(f,f.long+.3,.4,21.7),spot(f,f.long+.3,-2.7,23.1),spot(f,-.3,-2.7,23.1)));loose('#6d4a33',WOOD,()=>block3(-.1,f.long+.1,21.35,21.6,.25))
    for(const [g,sd] of [[f,0],[G([8.2,9.9],[8.2,7.3]),1],[G([-8.2,7.3],[-8.2,9.9]),1]])for(let s=0;s<4;s++){
      const y0=lv[s],y1=lv[s+1],m2=sd?1:n,w=g.long/m2,spring=y1-.55-(sd?w/2-.25:w/2-.2)
      if(s<3){u({ink:stone,kind:PLASTER},()=>front(k,g,[[0,spring-.05],...Array.from({length:m2},(_,i)=>[[i*w+.22,spring-.05],...Array.from({length:13},(_,j)=>{const a=Math.PI*(1-j/12);return [(i+.5)*w+Math.cos(a)*(w/2-.22),spring+Math.sin(a)*(w/2-.22)]}),[(i+1)*w-.22,spring-.05]]).flat(),[g.long,spring-.05],[g.long,y1],[0,y1]]));loose(stone,PLAIN,()=>{for(let i=0;i<m2;i++)arch(g,(i+.5)*w,spring,spring,w/2-.24,.16,.08,12)})}
      loose(stone,PLAIN,()=>{for(let i=sd?1:0;i<=m2-(sd?1:0);i++){const [x,z]=g.at(Math.min(g.long-.25,Math.max(.25,i*w)),-.2);k.column(x,z,s<3?.27:.17,y0+(s?1:.7),s<3?spring:21.35,{n:9});if(!s)k.solid(eightRing(...own(x,z),.45),0,.72)}block(g,-.1,g.long+.1,y1-.32,y1+.02,.24)})
      if(s)loose(stone,PLAIN,()=>rail(k,g,.1,y0+.02,g.long-.1,y0+.02,-.15,{h:.95,step:.36}))
    }
    // The painted back walls, storey by storey, and the dark way through the tower.
    const cloth=['#96584a','#b8965a','#5f7480','#7d8259','#a97f63','#7f6872','#d5c6a4'];for(let s=1;s<4;s++)for(let i=0;i<n;i++){const a=i*e+.12,c=(i+1)*e-.12,y=lv[s]+.1,h=lv[s+1]-lv[s]-.6;loose('#a9b4b1',PLAIN,()=>rect(b,a,c,y,y+h,.05));loose('#a59c78',PLAIN,()=>flat(b,[[a,y],[c,y],[c,y+h*.45],[c-.8,y+h*.52],[(a+c)/2,y+h*.38],[a+.7,y+h*.56],[a,y+h*.5]],.07));loose('#d3c6a8',PLAIN,()=>{block(b,a,a+.4,y,y+h,.1,0);if((i+s)%2)rect(b,c-1,c-.2,y+h*.3,y+h*.82,.09)});for(let j=0;j<4;j++)person(b,a+.75+j*(c-a-1.1)/3.4,y+.12,h*(.52+(i+j)%3*.05),i*7+j*5+s,cloth[(i*2+j*3+s)%7],.11+j*.012)}
    loose('#e2d9c4',PLAIN,()=>rect(b,0,b.long,0,5.5,.05));loose('#2b2622',DARK,()=>flat(b,outline('round',2.7,4.6).map(([a,y])=>[8.2+a,y+.05]),.1))
  })

  // ---- Outer fronts: yellow plaster over a ground floor of sandstone, in the style of 1889 to 1901.
  const stoned=(f,c,y,w,h,{head,n=1,kind='rect',ink=SAND}={})=>{const all=n*w+(n-1)*.3;loose(ink,PLAIN,()=>{if(kind==='rect'){block(f,c-all/2-.36,c+all/2+.36,y+h+.22,y+h+.42,.24);if(head==='peak'){k.polygon([spot(f,c-all/2-.4,.2,y+h+.42),spot(f,c+all/2+.4,.2,y+h+.42),spot(f,c,.2,y+h+1.15)]);for(const s of [-1,1])k.beam(spot(f,c+s*(all/2+.45),.12,y+h+.45),spot(f,c,.12,y+h+1.2),.4,.15)}}else arch(f,c,y,y+h-w/2,w/2,.28,.12,8)});return pane(f,c,y,w,h,{n,gap:.3,kind,bars:[2,4,'#e8e2d2'],ink,frame:kind==='rect'?.24:0,deep:.36})}
  /** groups: [place, how many windows, head]; ground: places of arched openings below. */
  const outer=(f,{groups=[],base=groups.map(q=>q[0]),kind='rect',ends=[0,1],ink=OCHRE,floors=[[7.2,3],[12.7,3.5]],doors=[],eaves=EAVE,bw=1.5})=>{
    const ops=floors.flatMap(([y,h],s)=>groups.flatMap(([c,n=2,head])=>stoned(f,c,y,1.25,h,{n,head:s===0?head:undefined})));u({ink,kind:PLASTER},()=>front(k,f,[[0,6.2],[f.long,6.2],[f.long,eaves],[0,eaves]],ops))
    const lows=[...base.flatMap(c=>stoned(f,c,kind==='rect'?1.5:1.2,bw,kind==='rect'?2.6:3.3,{kind})),...doors.map(([c,w=2.2,h=3.8,back='door'])=>{loose(SAND,PLAIN,()=>arch(f,c,.05,h-w/2,w/2,.35,.16,10));return [f.at(c),.05,'round',w,h,back==='dark'?2:.6,back]})]
    wall(f,6.2,lows,{ink:SAND,kind:ASHLAR});loose(SAND,PLAIN,()=>{block(f,-.05,f.long+.05,5.95,6.4,.24);block(f,-.05,f.long+.05,.0,.7,.14);block(f,-.05,f.long+.05,eaves-.55,eaves-.2,.14);block(f,-.1,f.long+.1,eaves-.2,eaves+.05,.4);block(f,0,f.long,11.7,11.95,.1)});quoins(f,6.4,eaves-.6,ends,SAND,.78)
  }
  /** A gable of stone with scrolls; w its half width. */
  const crownStone=(f,c,w,{deep=7,top=30.2,n=2}={})=>{const h=w>5?[EAVE,22.9,26.3,28.9]:[EAVE,22.4,25.2],list=w>5?[[w,h[0],h[1]],[w*.62,h[1],h[2]],[w*.33,h[2],h[3]]]:[[w,h[0],h[1]],[w*.52,h[1],h[2]]],ops=[...(w>5?[-w*.55,0,w*.55]:n===1?[0]:[-1,1]).flatMap(o=>stoned(f,c+o,19.55,1.05,1.95)),...(w>5?[-1.1,1.1]:[0]).flatMap(o=>stoned(f,c+o,h[1]+.65,.75,1.5,{kind:'round'}))]
    tiers(f,c,list,{ink:CREAM,trim:SAND,ops,peak:w>5?1.6:1.3});behind(f,c,w,h[1]-.2,Math.min(top,list.at(-1)[2]+.4),deep,CREAM)}
  const small=(f,c)=>{const ops=stoned(f,c,19.3,.95,1.7);tiers(f,c,[[1.5,EAVE,21.6]],{ink:CREAM,trim:SAND,ops,peak:1.1});behind(f,c,1.5,21.4,22.5,3.2,CREAM)}
  const outside=['The outer fronts were unified for the 800th anniversary of the House of Wettin, from 1889 to 1901, in the style of the Saxon Renaissance.','Die Außenfronten wurden zur 800-Jahr-Feier des Hauses Wettin von 1889 bis 1901 im Stil der sächsischen Renaissance vereinheitlicht.']
  item(['Outer fronts','Außenfronten'],outside,()=>{
    const n1=G([-8,-6.3],[-53,-6.3]),n2=G([52.5,-6.3],[8,-6.3]),end=G([52.5,7.4],[52.5,-6.3]),w1=G([-57,-4],[-57,57.5]),s1=G([-54.5,61.2],[-37.5,61.2]),w2=G([-37.5,61.2],[-37.5,74]),s2=G([-37.5,74],[-15.8,74]),w3=G([-15.8,74],[-15.8,97.5]),a=(f,...q)=>q.map(([c,...o])=>[f.of(c),...o])
    outer(n1,{groups:a(n1,[-12.5],[-17.2,2,'peak'],[-22,2,'peak'],[-26.8,2,'peak'],[-31.4],[-36],[-41,2],[-45.2,2,'peak'],[-49.4,2])});crownStone(n1,n1.of(-22),6);crownStone(n1,n1.of(-45.2),6.4,{deep:10});for(const c of [-12,-31,-35.5])small(n1,n1.of(c))
    outer(n2,{groups:a(n2,[48.8],[45],[41.4,2,'peak'],[37],[32.6],[28.4],[24.4,2,'peak'],[20.6,2,'peak'],[16.6,2,'peak'],[12.2])});crownStone(n2,n2.of(21.1),6);crownStone(n2,n2.of(41.7),6);for(const c of [31.4,12])small(n2,n2.of(c));outer(end,{groups:[[3.4],[6.85],[10.3]],floors:[[7.2,3],[12.7,3.5]]})
    outer(w1,{groups:a(w1,[-1.6,2,'peak'],[3.4,2,'peak'],[8.6],[13.2],[17.8],[22.6,2,'peak'],[26.7,2,'peak'],[30.8,2,'peak'],[35.6],[40.2],[44.8],[49.6,2,'peak'],[54,2,'peak'])});crownStone(w1,w1.of(1.6),4.7,{deep:9});crownStone(w1,w1.of(26.7),6.4,{deep:10});crownStone(w1,w1.of(52.6),4.7,{deep:9});for(const c of [11,17,37,43])small(w1,w1.of(c))
    outer(s1,{groups:a(s1,[-50.4],[-46.2],[-42]),base:[]});crownStone(s1,s1.of(-46.2),5.6,{deep:9});for(const [f,q] of [[w2,[64,68,71.6]],[s2,[-34.4,-30.4,-26.6,-22.7,-18.8]],[w3,[76.5,80.5,84.5,88.5,93.5]]])outer(f,{groups:q.map(c=>[f.of(c)])});crownStone(s2,s2.of(-33.6),3.6,{deep:6});crownStone(s2,s2.of(-22.7),3.6,{deep:6});crownStone(w3,w3.of(93),4,{deep:6})
    // The open colonnade beside the south-west tower.
    loose(SAND,PLAIN,()=>{const f=G([-53.6,62.8],[-38,62.8]);for(let i=0;i<=5;i++)for(const s of [-.32,.32]){const [x,z]=f.at(Math.min(f.long-.3,Math.max(.3,i*f.long/5+s)),-.25);k.column(x,z,.24,.6,5.3,{n:9})}for(let i=0;i<=5;i++)block(f,Math.max(0,i*f.long/5-.65),Math.min(f.long,i*f.long/5+.65),0,.62,.1,-.6);block(f,-.1,f.long+.1,5.3,6,.15,-1.7);rail(k,f,0,6,f.long,6,-.15,{h:.95,step:.42})})
    // Along Schloßstraße.
    const [p,q,r,s,t]=STREET,e1=G(q,p),e2=G(r,q),e3=G(s,r),e4=G(t,s),b=(f,...l)=>l.map(([c,...o])=>[f.of(c),...o])
    outer(e1,{groups:b(e1,[16,2,'peak'],[12.6,2,'peak'],[9.4,2,'peak'])});crownStone(e1,e1.of(12.8),4.9);outer(e2,{groups:b(e2,[47.4,2,'peak'],[43,2,'peak'],[38.4],[34],[29.6],[25.4],[21.2])});crownStone(e2,e2.of(44.5),5.4);for(const c of [36,31.4,26])small(e2,e2.of(c))
    outer(e3,{groups:b(e3,[70,2],[66.4,2],[62.4,2],[57.4],[53]),base:b(e3,[71],[57.4],[53]).map(l=>l[0]),ink:OCHRE});crownStone(e3,e3.of(65.4),7.2,{deep:8});lion(e3,e3.of(65.4))
    outer(e4,{groups:b(e4,[101],[96.5],[92,2,'peak'],[87.5],[83],[78.5,2,'peak']),kind:'round',base:b(e4,[101],[96.5],[92],[87.5],[83],[78.5]).map(l=>l[0])});crownStone(e4,e4.of(99),4.6);for(const c of [90.5,83,77])small(e4,e4.of(c))
    // The south front towards Taschenberg.
    const f=G([-12.2,106.2],[34.6,113.4]),x=f.long;outer(f,{kind:'round',groups:[[4.4,2],[8.2,2],[13,1],[15.6,1,'peak'],[18.8,2],[23.6,2,'peak'],[28.4,2],[31.6,1,'peak'],[34.2,1],[39,2,'peak'],[43,2]],base:[4.4,8.2,12.4,15.4,18.4,21.4,29,32,35,39,43],doors:[[25.2]]});crownStone(f,6.3,4.3);crownStone(f,x-6.4,4.4);for(const c of [16.6,23.6,31])small(f,c)
  })
  /** The Lions’ Gate: a block of heavy stones with a balcony, and lions above the arch. */
  function lion(f,c){
    const g=f.part(c-4.6,c+4.6,2),w=9.2,mid=w/2;wall(g,12.6,[...[1.5,w-1.5].flatMap(a=>[...stoned(g,a,1.6,.95,2.7,{head:'peak'}),...stoned(g,a,7,1.05,2.8,{head:'peak'})]),[g.at(mid),.05,'round',2.6,4.7,.8,'door'],...stoned(g,mid,7.6,1.9,2.8,{head:'peak'})],{ink:'#a8987a',kind:ASHLAR});for(const s of [0,g.long])wall(s?F(g.at(s),g.at(s,-2.1)):F(g.at(s,-2.1),g.at(s)),12.6,[],{ink:'#a8987a',kind:ASHLAR})
    loose('#b7a786',PLAIN,()=>{for(let y=.3,i=0;y<11.8;y+=.62,i++)for(const e of [0,1]){const l=i%2?.95:.6;e?block(g,w-l,w+.12,y,y+.5,.14):block(g,-.12,l,y,y+.5,.14)}for(let y=.3,i=0;y<5.6;y+=.62,i++)for(const s of [-1,1]){const d=i%2?.95:.7;block(g,mid+s*1.95-d/2,mid+s*1.95+d/2,y,y+.5,.42)}arch(g,mid,.05,3.45,1.3,.55,.36,12);block(g,mid-2.7,mid+2.7,5.7,6.3,.75);block(g,-.2,w+.2,12.1,12.5,.4);k.solid([g.at(-.1,.3),g.at(w+.1,.3),g.at(w+.1,-2.1),g.at(-.1,-2.1)],12.4,12.62);rail(k,g,0,12.6,w,12.6,.05,{h:1,step:.42})
      for(const s of [-1,1]){const a=mid+s*1.75;block(g,a-.55,a+.55,6.3,6.6,.7,0);const [x,z]=g.at(a,.35);k.cone(x,z,.5,.3,6.6,7.6,9);k.cone(x,z,.3,.55,7.45,7.85,11);k.cone(x,z,.55,.5,7.85,8.2,11);k.cone(x,z,.5,.16,8.2,8.6,11);for(const t of [-.28,.28])block(g,a+t-.11,a+t+.11,6.6,7.5,.72,.35);block(g,a-.17,a+.17,7.75,8.1,.98,.5)}})
  }
  /** Towers on the outer corners: a balcony over the ground floor, another at the eaves, an open storey, a dome and a lantern. n: 8 sides or round. */
  function corner(cu,cv,n){
    const round=n>8,a0=round?0:22.5,big=eight(cu,cv,4.25,a0,round?12:8),up=eight(cu,cv,3.45,a0,round?12:8),st=round?'#c6b48f':'#b3a182',step=round?2:1
    big.forEach((f,i)=>{const c=f.long/2,w=round?.95:1.45,on=i%step===0;wall(f,6.2,on?stoned(f,c,1.5,w,3.1,{kind:'round',ink:st}):[],{ink:SAND,kind:ASHLAR});u({ink:st,kind:ASHLAR},()=>front(k,f,[[0,6.2],[f.long,6.2],[f.long,EAVE],[0,EAVE]],on?[...stoned(f,c,7.5,w,2.9,{ink:SAND}),...stoned(f,c,13.2,w,3.1,{ink:SAND})]:[]));if(on)loose('#d2c199',PLAIN,()=>{block(f,c-.5,c+.5,11,12.4,.16);flat(f,[[c-.32,11.5],[c,11.15],[c+.32,11.5],[c+.32,12.2],[c-.32,12.2]],.24)})
      u({ink:st,kind:ASHLAR},()=>front(k,up[i],[[0,EAVE],[up[i].long,EAVE],[up[i].long,28.6],[0,28.6]],on?[...stoned(up[i],up[i].long/2,20.2,round?.8:1.1,1.8,{ink:SAND}),...stoned(up[i],up[i].long/2,23.8,round?.8:1.3,3.4,{kind:'round',ink:SAND})]:[]));if(!round)loose(SAND,PLAIN,()=>{const [x,z]=up[i].at(0,.1);k.column(x,z,.2,23.3,27.8,{n:7})})})
    const m2=round?20:8;loose(SAND,PLAIN,()=>{lathe(cu,cv,[[4.3,5.3],[5.3,6.05],[5.3,6.35],[4.2,6.36]],m2,a0);lathe(cu,cv,[[4.3,11.9],[4.45,12],[4.45,12.3],[4.25,12.35]],m2,a0);lathe(cu,cv,[[4.3,17.3],[5.2,18.4],[5.2,18.75],[3.4,18.76]],m2,a0);lathe(cu,cv,[[3.5,22.7],[3.75,22.85],[3.75,23.15],[3.4,23.2]],m2,a0);lathe(cu,cv,[[3.5,27.9],[4.2,28.5],[4.2,28.85],[3.4,28.9]],m2,a0)
      for(const [r,y] of [[5.1,6.35],[5,18.75]])for(const f of eight(cu,cv,r,a0,round?12:8))rail(k,f,0,y,f.long,y,0,{h:.95,step:.62})})
    u({ink:DARKS,kind:PLAIN,loose:'roof'},()=>lathe(cu,cv,[[3.95,28.85],[3.85,29.6],[3.5,30.8],[2.8,32],[1.9,32.8],[1.1,33.2],[1.1,33.4]],m2,a0));for(const f of eight(cu,cv,3.3,0,4)){const c=f.long/2;loose(SAND,PLAIN,()=>block(f,c-.55,c+.55,29.3,30.6,1.2,0));disc(f,c,30,.36,'#2a2c2d',1.24)}
    spirelet(cu,cv,33.3,1.15,COPPER)
  }
  item(['Corner towers','Ecktürme'],['Four towers mark the outer corners. They were added when the palace was rebuilt from 1889 to 1901.','Vier Türme betonen die äußeren Ecken. Sie kamen beim Umbau von 1889 bis 1901 hinzu.'],()=>{corner(-56.6,-7.2,8);corner(-57.7,61.4,8);corner(-14,102.3,24);corner(36.5,109.2,24)})

  // ---- Small court under its roof of steel and film.
  item(['Small Court','Kleiner Schlosshof'],['A net of steel with cushions of clear film, designed by Peter Kulka, covers the court from the time of Elector Christian I (1586 to 1591). Today it is the entrance hall of the museums. The cushions are left out here so that you can look in.','Ein Stahlnetz mit Kissen aus klarer Folie, entworfen von Peter Kulka, überspannt den Hof aus der Zeit des Kurfürsten Christian I. (1586 bis 1591). Heute ist er die Eingangshalle der Museen. Die Kissen sind hier weggelassen, damit man hineinsehen kann.'],()=>{
    const a=-8,b=29.5,c=60,d=85,Nn=G([a,c],[b,c]),Ee=G([b,c],[b,d]),Ss=G([b,d],[a,d]),Ww=G([a,d],[a,c]),plain=(f,q,ys=[[7.2,2],[12.4,2],[20.6,1.7]],ops=[])=>wall(f,27.3,[...ops,...ys.flatMap(([y,h])=>q.flatMap(c=>stoned(f,c,y,1.05,h,{n:2,head:y<9?'peak':undefined})))],{ink:LIME})
    pave(data,[[a,c],[b,c],[b,d],[a,d]].map(q=>L(...q)))
    plain(Nn,[5,11,17,23,29,34],[[7.6,2.4],[14,1.7],[20.6,1.7]],[5,17,29].flatMap(c=>stoned(Nn,c,1.3,1.5,2.4)));plain(Ee,[4,9.5,15,20.5],undefined,[...stoned(Ee,6,1.3,1.4,2.4,{head:'peak'}),...stoned(Ee,16,1.3,1.4,2.4,{head:'peak'})]);plain(Ss,[5,11,17,23,29,34],undefined,[...[8,14,24,30].flatMap(c=>stoned(Ss,c,1.3,1.4,2.4,{head:'peak'})),[Ss.at(19),.05,'round',2.8,4.2,.8,'door']]);plain(Ww,[5,11,17,22],undefined,[[Ww.at(11),.05,'round',2.8,4.2,.8,'door']])
    for(const f of [Nn,Ee,Ss,Ww])loose(SAND,PLAIN,()=>{block(f,0,f.long,EAVE-.35,EAVE+.05,.3);block(f,0,f.long,11.4,11.6,.08)})
    // Two storeys of round arches before the north and the west side.
    for(const [f,n] of [[G([a+3.2,c+3.2],[b,c+3.2]),6],[G([a+3.2,d],[a+3.2,c+3.2]),4]]){const w=f.long/n;for(const [y0,sp,y1,r0] of [[0,3.1,5.8,.36],[5.8,8.7,11.2,.24]]){const r=Math.min(w/2-.35,y1-sp-.5),e=.95
      u({ink:SAND,kind:PLASTER},()=>front(k,f,[[0,sp],...Array.from({length:n},(_,i)=>[[(i+.5)*w-r,sp],...Array.from({length:13},(_,j)=>{const t=Math.PI*(1-j/12);return [(i+.5)*w+Math.cos(t)*r,sp+Math.sin(t)*r]}),[(i+.5)*w+r,sp]]).flat(),[f.long,sp],[f.long,y1],[0,y1]].filter((p,i,l)=>!i||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>.01)))
      loose(SAND,PLAIN,()=>{for(let i=0;i<n;i++)arch(f,(i+.5)*w,sp,sp,r-.02,.3,.1,12);for(let i=0;i<=n;i++){const [x,z]=f.at(Math.min(f.long-.3,Math.max(.3,i*w)),-.3);k.column(x,z,r0,y0+(y0?e:.5),sp,{n:10});if(!y0)k.solid(eightRing(...own(x,z),.55),0,.52)}block(f,0,f.long,y1-.3,y1+.05,.22);k.solid([f.at(0,.1),f.at(f.long,.1),f.at(f.long,-3.2),f.at(0,-3.2)],y1-.25,y1);rail(k,f,.1,y1,f.long-.1,y1,-.1,{h:.95,step:.5})})}}
    // Round stair tower and the oriel in the corners.
    u({ink:LIME,kind:PLASTER},()=>eight(27.2,62.6,2.5,11.25,16).forEach((f,i)=>front(k,f,[[0,-.5],[f.long,-.5],[f.long,21.5],[0,21.5]],[8,11].includes(i)?[3.4,8.5,14].flatMap(y=>stoned(f,f.long/2,y+(i-8)*.6,.6,1.2)):[])));u({ink:DARKS,kind:PLAIN},()=>lathe(27.2,62.6,[[2.8,21.4],[2.7,22.2],[2.1,23.2],[1.1,23.9],[.05,24.1]],20))
    loose(SAND,PLAIN,()=>{lathe(27.4,82.8,[[.2,5],[1.7,7],[1.7,16.2],[1.95,16.4],[1.95,16.7],[1.5,17.4],[.6,18.2],[.05,19]],8,22.5)});for(const f of eight(27.4,82.8,1.72))for(const y of [7.8,12.2])loose('#39434a',GLASS,()=>rect(f,.25,f.long-.25,y,y+2.6,.03))
    // The net: two families of ribs that cross at a slant.
    const cu=10.7,cv=72.4,ru=22,rv=14.6,H=(x,y)=>27.6+7.3*Math.max(0,1-((x-cu)/ru)**2)*(1-.55*((y-cv)/rv)**2),X0=a-2.6,X1=b+2.4,Y0=c-1.8,Y1=d+1.8
    u({ink:'#dfe5e8',kind:IRON,loose:'roof'},()=>{for(const s of [-1,1])for(let q=-60;q<=80;q+=3.6){let o=null;for(let i=0;i<=16;i++){const y=Y0+(Y1-Y0)*i/16,x=q+s*(y-cv)*1.05+cu-10;if(x<X0||x>X1){o=null;continue}const p=at(x,y,H(x,y));if(o)k.beam(o,p,.16,.2);o=p}}
      for(const l of [[[X0,Y0],[X1,Y0]],[[X1,Y0],[X1,Y1]],[[X1,Y1],[X0,Y1]],[[X0,Y1],[X0,Y0]]])for(let i=0;i<10;i++){const e=t=>[l[0][0]+(l[1][0]-l[0][0])*t,l[0][1]+(l[1][1]-l[0][1])*t],g=e(i/10),h=e((i+1)/10);k.beam(at(...g,H(...g)),at(...h,H(...h)),.4,.4)}})
  })

  // ---- Roofs.
  item(['Roofs','Dächer'],['Red tiles with dormers and chimneys. In 1945 all roofs burned; the palace stood open to the rain for decades.','Rote Ziegel mit Gauben und Schornsteinen. 1945 brannten alle Dächer; jahrzehntelang stand das Schloss offen im Regen.'],()=>{
    // A roof as strips between lines of places [u, v, height], each line from one end to the other.
    const strips=lines=>{for(let j=1;j<lines.length;j++)for(let i=1;i<lines[j].length;i++){const q=[lines[j-1][i-1],lines[j-1][i],lines[j][i],lines[j][i-1]].map(p=>at(...p)),n=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);roof([n>0?q:q.reverse()])}}
    const e=EAVE+.05,run=(a,b,rows)=>strips(rows.map(([v,y])=>[[a,v,y],[b,v,y]])),along=(a,b,rows)=>strips(rows.map(([u,y])=>[[u,a,y],[u,b,y]]))
    const n=[[-6.7,e],[.4,TOP],[7.7,e]],w=[[-57.4,e],[-49.6,28.4],[-45.7,30.2],[-41.8,28.4],[-33.9,e]]
    run(-46,-8,n);run(8,52.6,n);along(-6.7,61.3,w);run(-34,-11.6,[[48.2,e],[55,29.2],[67.2,29.2],[74.4,e]]);strips([[[-38,61.3,e],[-38,74.4,e]],[[-33.6,61.3,24],[-33.6,67.2,29.2]]]);run(-11.6,31,[[48.2,e],[55,29],[59.6,27.6]])
    // The skewed wing along Schloßstraße.
    const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],out=[[52.9,7.4],[50.6,18.2],[44.6,50.2],[39.6,73.8],[40.5,105]],inn=[[36.2,7.4],[33.9,18.2],[27,50.2],[30,73.8],[30,105]],line=(t,y)=>out.map((p,i)=>[...mix(inn[i],p,t),i>2&&t<.1?27.6:y]);strips([line(0,e),line(.42,29.6),line(.58,29.6),line(1,e)])
    // The southern block with a flat roof over a small light well.
    along(73.6,97.5,[[-16.2,e],[-10.6,27.6],[-8,27.4]]);run(-11,31,[[85,27.6],[87.5,27.4],[91.5,19.4],[95.4,19.4]]);strips([[[-13,95.4,19.4],[36,95.4,19.4]],[[-13,98.9,28.8],[36,103.8,28.8]],[[-13,106.7,e],[36,113.9,e]]]);for(const f of [G([30,85],[30,105]),G([-8,97.5],[-8,85])])u({ink:LIME,kind:PLASTER},()=>rect(f,0,f.long,19.2,27.55,0))
    for(const [a,b] of [[-40,.4],[-30,.4],[-14,.4],[14,.4],[30,.4],[48,.4]])stack(...L(a,b),29,32.4,.55,20,'#d3b489');for(const v of [9,18,36,45])for(const x of [-47,-44.2])stack(...L(x,v),28.5,32,.5,20,'#d3b489');for(const x of [-28,-14,-8,3,9,20])stack(...L(x,54.8),28,31,.5,20,'#d3b489');for(const [a,b] of [[42.3,20],[39.6,32],[37,46],[35.2,62],[35.4,80],[35.4,94]])stack(...L(a,b),28.6,31.8,.5,20,'#d3b489')
    // Dormers on both sides of the wings: small boxes with their own lean roof, over the court long bands of windows.
    const hatch=(f,c,y,[lo,hi,back],w=1.1,h=.9)=>{const o=-(y-lo)/(hi-lo)*back-.05,d=h/((hi-lo)/back-.25),q=(a,s,v)=>spot(f,c+a,o+s,v);loose('#5b3a2c',WOOD,()=>{block(f.part(0,f.long,o),c-w/2,c+w/2,y,y+h,.1,-d)});loose('#39434a',GLASS,()=>rect(f,c-w/2+.12,c+w/2-.12,y+.14,y+h-.1,o+.13));roof([[q(-w/2-.12,.3,y+h),q(w/2+.12,.3,y+h),q(w/2+.12,-d,y+h+d*.25),q(-w/2-.12,-d,y+h+d*.25)]])}
    const sl=[EAVE,TOP,7],ws=[EAVE,28.4,8],ss=[EAVE,29.2,6.6],os=[EAVE,29.6,7]
    for(const c of [16.8,8.6,3.6,-9.6,-14.2,-25.4])hatch(R,R.of(c),24.8,ss);for(const c of [4.8,-12])hatch(R,R.of(c),21.4,ss);for(const v of [14.5,17.6,38,41.5])hatch(O,O.of(v),23,os);for(const v of [16,39])hatch(O,O.of(v),19.9,os,6.4,1);for(const v of [14,17.6,37,41])hatch(Y,Y.of(v),22.8,ws);for(const v of [16,39.4])hatch(Y,Y.of(v),19.9,ws,6,1)
    for(const c of [-13.8,-11,11,13.6,28.6])hatch(N,N.of(c),23.4,sl);for(const c of [-12,12.4])hatch(N,N.of(c),19.9,sl,5,1)
    const n1=G([-8,-6.3],[-53,-6.3]),n2=G([52.5,-6.3],[8,-6.3]),w1=G([-57,-4],[-57,57.5]);for(const c of [-13,-31,-36])hatch(n1,n1.of(c),24.5,sl);for(const c of [30,34,50])hatch(n2,n2.of(c),24.5,sl);for(const v of [9,14,19,36,41,46])hatch(w1,w1.of(v),24.4,ws)
  })
  // ---- The gate wing towards the bridge, with a gable at both ends.
  item(GEORGE,note,()=>{
    const B=[[59.3,-25.7],[81.3,-18.6],[72.3,10],[50.2,3.3]],E2=22.6,fl=[[7.9,3.1],[12.9,3.1],[17.9,2.9]],nf=G(B[1],B[0]),wf=G(B[0],B[3]),sf=G(B[3],B[2]),ef=G(B[2],B[1])
    for(const f of [nf,sf]){
      const c=f.long/2;outer(f,{groups:[[3.4],[7.6],[c,1,'peak'],[f.long-7.6],[f.long-3.4]],base:[3.4,f.long-3.4],floors:fl,eaves:E2,doors:[[c,5.2,5.9,'dark']]})
      loose(SAND,PLAIN,()=>{for(const s of [-1,1]){for(const d of [3.5,4.8]){const [x,z]=f.at(c+s*d,.75);k.column(x,z,.36,1.2,6.7,{n:10})}block(f,c+s*4.15-1.15,c+s*4.15+1.15,0,1.2,1.25);const [x,z]=f.at(c+s*4.15,.75);k.cone(x,z,.42,.3,7.5,8.8,7);k.cone(x,z,.3,.38,8.8,9.7,7);k.cone(x,z,.16,.16,9.75,10.2,7);k.beam(spot(f,c+s*3.75,.8,9.6),spot(f,c+s*3.3,1.05,8.6),.14,.14)}block(f,c-5.6,c+5.6,6.7,7.5,1.35)})
      const hs=[E2,27.4,31.8,35.2],ops=[...[-6.2,-2.9,2.9,6.2].flatMap(o=>stoned(f,c+o,23.7,1.2,2.2)),...[-3,3].flatMap(o=>stoned(f,c+o,28.3,1,2)),...stoned(f,c,32.5,.9,1.6,{kind:'round'})];tiers(f,c,[[10.2,hs[0],hs[1]],[6,hs[1],hs[2]],[3.1,hs[2],hs[3]]],{ink:CREAM,trim:SAND,ops,peak:2.2})
      // Duke George on his horse, before the middle of the gable.
      loose('#b7a27a',PLAIN,()=>{block(f,c-1.7,c+1.7,22.7,23.3,.7);const P=(a,o,y)=>spot(f,c+a,o,y);k.beam(P(-.95,.45,25.1),P(.85,.45,25.3),.5,.75);k.beam(P(.75,.45,25.4),P(1.35,.45,26.3),.32,.45);k.beam(P(1.25,.45,26.35),P(1.75,.45,26),.26,.3);for(const [a,b] of [[-.85,-.95],[-.65,-.5],[.55,.5],[.8,1.25]])k.beam(P(a,.45,25),P(b,.45,b>1?24.5:23.3),.17,.17);const [x,z]=f.at(c-.1,.45);k.cone(x,z,.34,.28,25.5,26.9,7);k.cone(x,z,.18,.18,26.95,27.35,7);k.beam(P(.1,.5,26.7),P(.8,.6,26.2),.15,.15)})
    }
    for(const f of [wf,ef]){const n=f===ef?7:4,a=f===ef?0:0;outer(f,{groups:Array.from({length:n},(_,i)=>[a+(i+.5)*(f===ef?f.long:19)/n]),floors:fl,eaves:E2})}
    const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],r0=mid(B[0],B[1]),r1=mid(B[2],B[3]),y=E2+.05,R3=(p,v)=>at(...p,v);roof([[R3(B[2],y),R3(B[1],y),R3(r0,34.7),R3(r1,34.7)],[R3(B[0],y),R3(B[3],y),R3(r1,34.7),R3(r0,34.7)]])
    // Small round towers on the river side, and the lantern on the ridge.
    for(const [a,b] of [[58.9,-25.3],[81.4,-17.9]]){u({ink:SAND,kind:ASHLAR},()=>eight(a,b,1.9,0,16).forEach((f,i)=>front(k,f,[[0,-1],[f.long,-1],[f.long,24.6],[0,24.6]],i%3===1?[2,8,13,18.2].map(v=>[f.at(f.long/2),v,'rect',.45,1.9,.3,'pane']):[])));loose(SAND,PLAIN,()=>{for(const v of [6,11.8,17,24.4])lathe(a,b,[[1.9,v-.1],[2.2,v+.1],[2.2,v+.35],[1.9,v+.4]],16)});u({ink:COPPER,kind:PLAIN},()=>lathe(a,b,[[2.2,24.7],[2.05,25.5],[1.5,26.4],[.7,27],[.12,27.4],[.03,29.2]],16))}
    const [lu,lv2]=[67.4,-12.6];u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>{lathe(lu,lv2,[[2.5,32.8],[2.5,38.2],[3,38.4],[2.6,39.6],[1.7,40.8],[1.6,41.2]],8,22.5)});loose('#2a2c2d',DARK,()=>{for(const f of eight(lu,lv2,2.53))flat(f,outline('round',.95,2.6).map(([a,b])=>[f.long/2+a,35+b]),.02)});spirelet(lu,lv2,41,1.7,COPPER)
  })
  // The bridge to the Taschenbergpalais.
  item(['Bridge to the Taschenbergpalais','Brücke zum Taschenbergpalais'],['A covered bridge leads to the palace that Augustus the Strong built for his mistress, the Countess of Cosel.','Eine gedeckte Brücke führt zu dem Palais, das August der Starke für seine Mätresse, die Gräfin Cosel, bauen ließ.'],()=>{
    const w=G([-17.6,104],[-18.6,117.4]),e=G([-14.6,117.4],[-13.6,104]);for(const f of [w,e]){u({ink:SAND,kind:ASHLAR},()=>front(k,f,[[0,0],[1.6,0],[1.6,2.6],...Array.from({length:11},(_,j)=>{const t=Math.PI*(1-j/10);return [f.long/2+Math.cos(t)*(f.long/2-1.7),2.8+Math.sin(t)*2.7]}),[f.long-1.6,2.6],[f.long-1.6,0],[f.long,0],[f.long,11],[0,11]],[2.4,5.2,8,10.8].flatMap(c=>stoned(f,c,7,1.9,2.9,{kind:'round'}))));loose(SAND,PLAIN,()=>{block(f,0,f.long,6,6.3,.18);block(f,-.05,f.long+.05,10.8,11.1,.28)})}
    u({ink:SAND,kind:PLASTER},()=>k.solid([w.at(0),w.at(w.long),e.at(0),e.at(e.long)].reverse(),5.6,6));u({ink:COPPER,kind:PLAIN},()=>{const a=at(-15.6,104,12.2),b=at(-16.6,117.4,12.2),P=(f,c)=>spot(f,c,.3,11.05);k.quad(P(w,0),P(w,w.long),b,a);k.quad(P(e,0),P(e,e.long),a,b)})
  })
}

const GEORGE=['Georgenbau','Georgenbau'],note=['Gate wing towards the Augustus Bridge, first built around 1530 under Duke George and given its present gate and gable around 1900.','Torbau zur Augustusbrücke, zuerst um 1530 unter Herzog Georg errichtet. Tor und Giebel erhielt er um 1900.']
export const castle=surveyed({
  id:'dresdenschloss',name:['Dresden Palace','Residenzschloss Dresden'],place:['Germany','Deutschland'],spot:[13.73695,51.05261],zero:112,survey:250,reach:250,park:150,office:'sn',more,
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-68&&u<58&&v>-16&&v<120},
  sun:[218,40],
  look:{loose:true,windows:{wide:1.15,high:1.9,every:4.3,story:3.8},wall:['#e2cfa6',PLASTER],roof:['#a8573c',TILES],openings:(k,ground,data)=>{for(const b of data){const q=(b.foot[0]||b.points.map(o=>[o[0],o[2]])).map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);const W=[[56,-29],[84.5,-20],[76.8,.5],[73.6,11.5],[49,4.5]],hit=W.every(([a,c],i)=>{const [d,e]=W[(i+1)%5];return (d-a)*(v-c)-(e-c)*(u-a)>=0});if(hit||u>-66&&u<(v<62?56-v*.13:46)&&v>-14&&v<116)b.skip=true}return []}},
  home:[at(-4,24,12),205,42,150],mini:{view:[at(2,38,38),208,28,275],foot:0},table:[...L(-6,50),130,62],
  about:['Outline, ridges, towers and ground come from Saxony’s official 3D survey; the eaves were corrected after photographs, in which they lie higher. The painted court is drawn by hand after photographs of 2012: windows, gables, bands and inscription follow them, but the scratched figures are simplified and do not show the real scenes. On the north and west sides some letters and windows are completed by estimate, and all four stair towers are shown painted, although two were still bare or under scaffolding then. The outer fronts follow three photographs near the corner towers and the Lions’ Gate; the rest repeats their pattern. The paintings of the loggia and the place of the arcades in the Small Court are free. The rooms are not shown.','Umriss, Firste, Türme und Gelände stammen aus der amtlichen 3D-Vermessung Sachsens; die Traufen wurden nach Fotografien berichtigt, auf denen sie höher liegen. Der bemalte Hof ist von Hand nach Fotografien von 2012 gezeichnet: Fenster, Giebel, Bänder und Inschrift folgen ihnen, die eingeritzten Figuren sind aber vereinfacht und zeigen nicht die wirklichen Szenen. An Nord- und Westseite sind einige Buchstaben und Fenster geschätzt ergänzt, und alle vier Treppentürme sind bemalt gezeigt, obwohl zwei damals noch roh oder eingerüstet waren. Die Außenfronten folgen drei Fotografien bei den Ecktürmen und am Löwentor; der Rest wiederholt ihr Muster. Die Malereien der Loggia und die Lage der Arkaden im Kleinen Schlosshof sind frei gezeichnet. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The rebuilt palace with its painted court, the great tower and the covered small court.','Das wieder aufgebaute Schloss mit dem bemalten Hof, dem Hausmannsturm und dem überdachten Kleinen Schlosshof.']]],
  sights:[[['Great Court','Großer Schlosshof'],at(2,22,14),208,38,62],[['Loggia','Loggia'],at(0,10,12),184,12,34],[['East side and stair tower','Ostseite und Treppenturm'],at(33,24,14),272,10,42],[['Portal and south side','Portal und Südseite'],at(4,48,13),8,16,44],[['Gables and inscription','Giebel und Inschrift'],at(-24,14,19),150,16,34],[['Hausmannsturm','Hausmannsturm'],at(0,0,58),205,6,85],[['Corner tower','Eckturm'],at(-52,-4,17),300,10,58],[['Gate wing','Georgenbau'],at(70,-22,17),16,12,62],[['Lions’ Gate','Löwentor'],at(42.5,64.5,8),163,9,27],[['Front towards Taschenberg','Front am Taschenberg'],at(16,110,14),160,16,70],[['Small Court','Kleiner Schlosshof'],at(12,72,14),200,58,75],[['From above','Von oben'],at(-2,48,8),222,48,205]],
  story:[['A castle in Dresden is first named in 1289. The margraves of Meissen enlarged it step by step, and around 1400 the great tower was begun. In the 1530s Duke George added the gate wing towards the bridge over the Elbe.','Eine Burg in Dresden wird 1289 zum ersten Mal genannt. Die Markgrafen von Meißen bauten sie Schritt für Schritt aus, und um 1400 begann man den Hausmannsturm. In den 1530er-Jahren fügte Herzog Georg den Torbau zur Elbbrücke hinzu.'],
    ['In 1547 Maurice of Saxony became elector and had the castle turned into a Renaissance palace with four wings. Stair towers rose in the corners of the court, and all its walls were covered with sgraffito: grey plaster under white, into which the pictures were scratched.','1547 wurde Moritz von Sachsen Kurfürst und ließ die Burg zu einem Renaissanceschloss mit vier Flügeln umbauen. In den Hofecken entstanden Treppentürme, und alle Wände wurden mit Sgraffito überzogen: grauer Putz unter weißem, in den man die Bilder einritzte.'],
    ['A great fire in 1701 destroyed large parts. Augustus the Strong had the palace restored and opened new state rooms in 1719 for the wedding of his son with Maria Josepha of Austria. From 1889 to 1901, for the 800th anniversary of the House of Wettin, the outer fronts were given one common style.','Ein großer Brand zerstörte 1701 weite Teile. August der Starke ließ das Schloss wiederherstellen und eröffnete 1719 neue Paraderäume zur Hochzeit seines Sohnes mit Maria Josepha von Österreich. Von 1889 bis 1901, zur 800-Jahr-Feier des Hauses Wettin, erhielten die Außenfronten einen einheitlichen Stil.'],
    ['In the air raid of 13 February 1945 the palace burned out. It stood as a ruin for forty years; rebuilding was announced in 1985. The great tower got its helmet back in 1991, the New Green Vault opened in 2004 and the historic one in 2006. The paintings of the loggia were finished in 2023, and work on the court goes on.','Beim Luftangriff vom 13. Februar 1945 brannte das Schloss aus. Vierzig Jahre stand es als Ruine; 1985 wurde der Wiederaufbau angekündigt. 1991 bekam der Hausmannsturm seine Haube zurück, 2004 öffnete das Neue und 2006 das Historische Grüne Gewölbe. Die Malereien der Loggia wurden 2023 fertig, am Hof wird weiter gearbeitet.']],
  sources:[['City of Dresden: Royal Palace','https://www.dresden.de/en/tourism/attractions/sights/old_town/royal-palace.php'],['Stadtwiki Dresden: Residenzschloss (German)','https://www.stadtwikidd.de/wiki/Residenzschloss'],['Saxon Heritage Office: Das Residenzschloss zu Dresden, volume 2 (German)','https://www.denkmalpflege.sachsen.de/download/Medieninformation_2019-9_SchlossbuchBdII.pdf'],['The Art Newspaper: rebuilding of Dresden’s royal palace, 2025','https://www.theartnewspaper.com/2025/09/15/final-spurt-decades-long-rebuilding-of-dresdens-royal-palace-nears-completion'],['Dresden Magazin: The Royal Palace','https://dresden-magazin.com/en/culture/the-royal-palace/'],['Alle Burgen: Dresden (German)','https://www.alleburgen.de/bd.php?id=8735']]
})
