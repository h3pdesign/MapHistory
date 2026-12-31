import {pave,surveyed} from './survey.js'
import {axes,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {ASHLAR,BRICK,DARK,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,TURF,WATER,within} from './kit.js'

// Drawn by hand: plan, eaves and ridges after the 3D survey and surface model of Baden-Württemberg, the fronts after aerial photographs.
// Own axes: u along the main house, v from the garden (minus) over the court to the town (plus). Heights are metres over the court. The court mirrors itself at u = MID.
const ORANGE='#dc9770',TRIM='#d18a66',LIGHT='#e3aa88',PALE='#dfb294',SASH='#e4e2da',SLATES='#565961',COPPER='#8fbfa9',WORN='#79998a',GOLD='#d5a22f',CHURCH='#b5613f',IRONS='#34393b',HEDGE='#4a642f',GRAVEL='#cbb9a6',STONES='#a98a78'
const C=.52697,S=.84989,MID=11.35,L=(u,v)=>[u*C-v*S,u*S+v*C],own=(x,z)=>[x*C+z*S,-x*S+z*C],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
const M=axes(L),SIDES=[1,-1].map(s=>axes((a,b)=>L(MID+s*a,b)))
const span=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)]
/** What is drawn here by hand: the survey leaves these places out. */
const HOUSES=[[-107,67.6,-47,-3],[-54,75,-24,75],[67,78.4,-23,-3],[-33,56,-47,-18]]
/** The way from the street up to the court, and the sunk yards beside it. */
const ramp=(x,z,n)=>{const [u,v]=own(x,z),a=Math.abs(u-MID);return a<2.4?-.6-2.4*Math.max(0,Math.min(1,(v-57.5)/16)):v<58.9?.1:-2.35-Math.max(0,v-70)*.12}

function more(k,ground,p,data){
  const m=carpenter(k,{stone:TRIM,trim:TRIM,roof:SLATES,bar:SASH}),{loose,block,arch,figure,vase}=m
  const {item,wall,plane,bell,vane,smoke}=wings(k,m,L,{wall:ORANGE,trim:TRIM,tile:SLATES,slate:SLATES,copper:COPPER,casement:SASH,door:'#7d5238',chimney:'#9a5a45',kind:PLASTER})
  data.around.trees=data.around.trees.filter(([x,z])=>{const [u,v]=own(x,z);return !(u>-108&&u<79&&v>-58&&v<76||Math.abs(u-MID)<13&&v>70&&v<96||v<=-58&&v>-215&&u>-34&&u<58||v<=-104&&v>-215&&u>-44&&u<68)})
  data.around.areas=data.around.areas.filter(([n])=>n!==1&&n!==3)
  for(const q of [[-28,51,-22,59],[MID-3.6,MID+3.6,56,77],[-30,57,-106,-43],[-14,-8.6,-210,-104],[32.6,37.5,-210,-104],[-14,37.5,-111.5,-104],[-14,37.5,-210,-204],[-40,-16,-140,-111],[-40,-16,-204,-180],[40,65,-140,-111],[40,65,-204,-180],[-54,-45,-16,72],[68.5,82,-2,60]])pave(data,box(...q))
  const plain=(ink,draw)=>loose(ink,PLAIN,draw),both=draw=>SIDES.forEach((A,i)=>draw(A,i?-1:1)),turned=q=>{let d=0;q.forEach(([x,z],i)=>{const [a,b]=q[(i+1)%q.length];d+=x*b-a*z});return d<0?q:[...q].reverse()}
  const prism=(ink,kind,q,y0,y1,o)=>k.using({ink,kind},()=>k.solid(turned(q),y0,y1,o)),lay=(q,y,ink,kind)=>k.using({ink,kind,loose:true},()=>k.lid(turned(q),y))
  const roof=(P,list,ink=SLATES,kind=SLATE)=>{for(const q of list)plane(q,ink,kind,P)}
  const line=(P,a,b,ink='#878d93',w=.24)=>plain(ink,()=>{const [x,z]=P(a[0],a[1]),[u,v]=P(b[0],b[1]);k.beam([x,a[2]+.03,z],[u,b[2]+.03,v],w,.14)})
  const poly=(f,list,o)=>k.polygon(list.map(([a,y])=>spot(f,a,o,y)))

  /* ---- What all fronts share ---- */
  /** A window with a white cross and small panes in a moulded frame. */
  const win=(f,c,y,w,h,{rim=.16,rail=.6,ink=TRIM,deep=.3,sill=true}={})=>{const a=c-w/2,b=c+w/2
    if(rim)plain(ink,()=>{for(const t of [a-rim,b])block(f,t,t+rim,y,y+h,.07);block(f,a-rim,b+rim,y+h,y+h+rim,.07);if(sill)block(f,a-rim-.08,b+rim+.08,y-.16,y,.14)})
    plain(SASH,()=>{block(f,c-.06,c+.06,y,y+h,-.13,-deep);if(h>1.3)block(f,a,b,y+h*rail,y+h*rail+.1,-.13,-deep);for(const t of [a,b-.07])block(f,t,t+.07,y,y+h,-.15,-deep);for(const g of h>2.2?[.2,.4,.8]:h>1.3?[.3,.8]:[.5])k.quad(spot(f,a,-.2,y+h*g-.025),spot(f,b,-.2,y+h*g-.025),spot(f,b,-.2,y+h*g+.025),spot(f,a,-.2,y+h*g+.025))})
    return [f.at(c),y,'rect',w,h,deep,'pane']}
  /** A raised panel of plaster round an opening, which stays free. */
  const panel=(f,c,y0,y1,w,q,a,b,ink=LIGHT,o=.05)=>loose(ink,PLASTER,()=>{for(const s of [-1,1])block(f,s<0?c-w/2:c+q/2,s<0?c-q/2:c+w/2,a,b,o);block(f,c-w/2,c+w/2,y0,a,o);block(f,c-w/2,c+w/2,b,y1,o)})
  /** A cornice in steps under a strip of weathered copper. */
  const cornice=(f,y,{h=.5,o=.3,a=0,b=f.long,ink=WORN}={})=>{plain(TRIM,()=>{block(f,a-o*.4,b+o*.4,y-h,y-h*.55,o*.4);block(f,a-o*.8,b+o*.8,y-h*.55,y-.06,o*.8)});plain(ink,()=>block(f,a-o,b+o,y-.06,y+.05,o))}
  const strips=(f,list,y0,y1,w=.62,o=.1,ink=TRIM)=>loose(ink,PLASTER,()=>{for(const c of list)block(f,c-w/2,c+w/2,y0,y1,o)})
  /** Pilasters: shafts with a foot and a small capital. */
  const piers=(f,list,y0,y1,w=.62,o=.12)=>{strips(f,list,y0,y1,w,o);plain(LIGHT,()=>{for(const c of list){block(f,c-w*.62,c+w*.62,y0,y0+.32,o+.05);block(f,c-w*.6,c+w*.6,y1-.36,y1-.1,o+.07)}})}
  /** Balusters between posts, o before a face; figures or urns stand on the posts. */
  const rail=(f,a,b,y,o,{h=.95,every=3.2,ink=TRIM,step=.45,tops,posts}={})=>{const n=Math.max(1,Math.round((b-a)/every)),list=posts||span(a+.2,b-.2,n+1);plain(ink,()=>{block(f,a,b,y,y+.16,o+.08,o-.14);block(f,a,b,y+h-.15,y+h,o+.12,o-.18)
      list.forEach((c,i)=>{block(f,c-.22,c+.22,y,y+h+.06,o+.15,o-.21);const e=list[i+1];if(e){const l=Math.round((e-c-.44)/step);for(let j=0;j<l;j++){const [x,z]=f.at(c+.22+(j+.5)*(e-c-.44)/l,o-.03);k.cone(x,z,.1,.06,y+.16,y+h-.15,4,{under:false,over:false})}}})})
    if(tops)list.forEach((c,i)=>{const [x,z]=f.at(c,o-.03);tops(x,y+h+.06,z,i)})}
  const statue=turn=>(x,y,z,i)=>figure(x,y,z,1.75,{ink:TRIM,turn:turn+(i%3-1)*30,arm:i%2===1,n:6}),urn=(x,y,z)=>vase(x,y,z,1.1,{ink:TRIM})
  const pipe=(f,c,y0,y1)=>loose('#4d4a47',IRON,()=>{const [x,z]=f.at(c,.16);k.cone(x,z,.06,.06,y0,y1,5,{under:false,over:false})})
  /** A brow of slate or plaster in the shape of a low arch over a window. */
  const brow=(f,c,y,w,ink=TRIM,o=.16,rise=.42,t=.17)=>plain(ink,()=>{let last;for(let i=0;i<=8;i++){const e=i/4-1,q=spot(f,c+e*w/2,o/2,y+rise*(1-e*e));if(last)k.beam(last,q,o+.08,t);last=q}for(const s of [-1,1])block(f,c+s*w/2-.14,c+s*w/2+.14,y-.16,y+.04,o)})
  /** The recess of a tall window: arch and jambs stand out, balusters below the sill. */
  const bay=(f,c,y0,w,top,rods=true)=>{plain(TRIM,()=>{const r=w/2,s=top-r;arch(f,c,y0,s,r,.2,.18,10);if(rods){block(f,c-r,c+r,y0+.95,y0+1.08,.14);for(let i=-2;i<=2;i++)block(f,c+i*.32-.07,c+i*.32+.07,y0+.25,y0+.95,.1)}})}

  const mids=(list,a,b)=>[a,...list.slice(1).map((c,i)=>(c+list[i])/2),b]
  const text=(e,g,a,b)=>[[e,g],[a,b]]
  item(...text('Main house','Corps de Logis','The main house of 1698 to 1705 was the residence of Margrave Ludwig Wilhelm of Baden-Baden. Figures stand on the balustrade towards the court.','Das Corps de Logis von 1698 bis 1705 war die Residenz des Markgrafen Ludwig Wilhelm von Baden-Baden. Auf der Balustrade zum Hof stehen Figuren.'),main)
  item(...text('Golden Jupiter','Goldener Jupiter','A gilded Jupiter with thunderbolts stands on the lantern above the middle of the house.','Ein vergoldeter Jupiter mit Blitzen steht auf der Laterne über der Mitte des Hauses.'),crown)
  item(...text('Side wings with arcades','Seitenflügel mit Arkaden','Open arcades with a terrace on top run along both sides of the court and join the higher ends of the wings.','Offene Arkaden mit einer Terrasse darüber begleiten beide Seiten des Hofs und verbinden die höheren Kopfbauten der Flügel.'),()=>both(wing))
  item(...text('Terraces towards the town','Terrassen zur Stadt','Low guard rooms with a balustrade close the court. Groups of figures flank the way up from the street.','Niedrige Wachräume mit Balustrade schließen den Hof ab. Figurengruppen begleiten den Aufgang von der Straße.'),()=>both(terrace))
  item(...text('North wing','Nordbau','The buildings between the main house and the palace church stand around two small yards.','Die Bauten zwischen Corps de Logis und Schlosskirche umgeben zwei kleine Höfe.'),annex)
  item(...text('Palace Church of the Holy Cross','Schlosskirche Heilig Kreuz','The church of the residence goes back to Margravine Sibylla Augusta. It has a red roof and an eight-sided turret of green copper.','Die Kirche der Residenz geht auf Markgräfin Sibylla Augusta zurück. Sie trägt ein rotes Dach und ein achteckiges Türmchen aus grünem Kupfer.'),church)
  item(...text('South annexes','Südliche Anbauten','Smaller buildings join the right wing with the houses of the town.','Kleinere Bauten verbinden den rechten Flügel mit den Häusern der Stadt.'),south)
  item(...text('Garden terrace','Gartenterrasse','Two round basins lie before the garden front. Behind them the lawn runs between beds cut in box.','Zwei runde Becken liegen vor der Gartenfront. Dahinter zieht sich der Rasen zwischen Beeten aus Buchs hin.'),grounds)

  /** Three storeys of the main house. list: axes along the face; plan: how the ground floor window of an axis is framed. */
  function floors(f,list,{shown=()=>true,ground:low=()=>'square',top=18.3,tall=false,o=0}={}){
    const ops=[],half=1.76
    list.forEach((c,i)=>{const kind=low(i,c);if(shown(c,0)&&kind){ops.push(win(f,c,2.35,1.35,2.35));if(kind==='round'){bay(f,c,.45,2.35,5.5,false)}else panel(f,c,1.1,5.35,2.5,1.35,2.35,4.7)}
      if(shown(c,1)){ops.push(win(f,c,8.1,1.4,2.75));bay(f,c,6.65,2.2,12.35)}
      if(tall){ops.push(win(f,c,14.75,1.35,2.5));plain(TRIM,()=>{block(f,c-1,c+1,14.35,14.5,.12);for(let j=-2;j<=2;j++)block(f,c+j*.32-.07,c+j*.32+.07,13.75,14.35,.1)})}else{ops.push(win(f,c,14.95,1.35,1.55));panel(f,c,14.2,16.95,2.25,1.35,14.95,16.5)}})
    return ops}
  function dress(f,list,{ends=.42,top=18.3}={}){
    const posts=mids(list,ends,f.long-ends);piers(f,posts,.5,5.95,.6,.1);piers(f,posts,6.6,12.75,.6,.13);piers(f,posts,13.6,17.45,.56,.1);plain(TRIM,()=>block(f,-.12,f.long+.12,-.6,.5,.14))
    cornice(f,6.5,{h:.55,o:.34});cornice(f,13.45,{h:.6,o:.36});cornice(f,top,{h:.85,o:.62,ink:COPPER})}

  function main(){
    const A=-32.7,B=55.4,c0=-22.9,g0=-43.5,axis=span(10.7,35.3,8),row=[...axis,40.2]
    const sides=[...row.map(t=>MID-t).reverse(),...row.map(t=>MID+t)]
    // Court front: the ends of the ground floor lie behind the side wings.
    {const f=M.W('s',A,B,c0),us=sides.map(f.of),ops=floors(f,us,{shown:(c,l)=>Math.abs(c-f.long/2)<38,ground:(i,c)=>Math.abs(c-f.long/2)<19?'round':'square'});wall(f,-1,17.6,ops);dress(f,us)
      for(const t of [18.6,39])for(const s of [-1,1])pipe(f,f.long/2+s*t,0,17.4)
      for(const [a,b] of [[0,f.of(1.3)],[f.of(20.9),f.long]])rail(f,a,b,18.35,.2,{h:1.05,posts:mids(us.filter(c=>c>a&&c<b),a+.4,b-.4),tops:statue(f.turn)})}
    // Garden front.
    {const f=M.W('n',A,B,g0),us=sides.map(f.of).sort((a,b)=>a-b),porch=f.of(MID-40.2);wall(f,-1,17.6,[...floors(f,us,{shown:(c,l)=>c!==porch||l}),[f.at(porch),.15,'rect',1.7,4.2,.4,'pane']]);dress(f,us);for(const s of [-1,1])pipe(f,f.long/2+s*25,0,17.4)
      loose(TRIM,PLASTER,()=>{for(const s of [-1,1]){const [x,z]=f.at(porch+s*1.75,1.75);k.column(x,z,.27,.1,5.9,{n:10})}});prism(TRIM,PLAIN,[f.at(porch-2.25),f.at(porch-2.25,2.2),f.at(porch+2.25,2.2),f.at(porch+2.25)],5.9,6.75);cornice(f.part(porch-2.2,porch+2.2,2.1),6.8,{h:.4,o:.2});rail(f,porch-2.2,porch+2.2,6.85,2.1,{h:.95});for(const s of [-1,1])plain(TRIM,()=>block(f,porch+s*2.1-.1,porch+s*2.1+.1,6.85,7.8,2.1,.1))
      plain(SASH,()=>{block(f,porch-.06,porch+.06,.15,4.35,-.2,-.38);block(f,porch-.85,porch+.85,2.9,3,-.2,-.38)})}
    // The narrow ends.
    for(const [s,u] of [['w',A],['e',B]]){const f=M.W(s,g0,c0,u),us=span(2.6,f.long-2.6,5),low=s==='e'?0:7;const ops=floors(f,us,{shown:(c,l)=>s==='e'&&(l||c!==us[3])});if(s==='e')ops.push([f.at(us[3]),.1,'round',2,4.3,.5,'dark']);wall(f,-1,17.6,ops);dress(f,us)}
    middle(1);middle(-1)
    // Slate up to the flat roof of copper; it hides behind the balustrade on the court side.
    const a=-33.3,b=56,x0=-28.4,x1=51.1,n=-44.15,s=-22.3,y=18.35,q=22.15,copper=(l)=>roof(L,l,COPPER,PLAIN)
    copper([[[a,s,y],[b,s,y],[b-1.6,-24.6,19.55],[a+1.6,-24.6,19.55]]]);const e=[[a,n,y],[b,n,y],[b-1.6,-24.6,19.55],[a+1.6,-24.6,19.55]],r=[[x0,-38.3,q],[x1,-38.3,q],[x1,-28.4,q],[x0,-28.4,q]];roof(L,[0,1,2,3].map(i=>[e[i],e[(i+1)%4],r[(i+1)%4],r[i]]))
    copper([[r[0],r[1],[x1-5,-33.3,23],[x0+5,-33.3,23]],[r[3],r[2],[x1-5,-33.3,23],[x0+5,-33.3,23]],[r[0],r[3],[x0+5,-33.3,23]],[r[1],r[2],[x1-5,-33.3,23]]]);for(let i=0;i<4;i++){line(L,e[i],r[i],'#7c8288');line(L,r[i],r[(i+1)%4],COPPER,.3)}
    plain('#7fae99',()=>{for(let u=x0+1.2;u<x1-1;u+=1.3){if(u>1&&u<21.6)continue;const d=Math.max(0,x0+5-u,u-x1+5)/5;for(const v of [-38.3,-28.4]){const w=-33.3+(v+33.3)*d;k.beam(at(u,v,q+.03),at(u,w,23-.85*d+.03),.06,.06)}}})
    for(const [u,v] of [[-27.4,-32],[-19.4,-36.2],[-8.4,-31],[-.9,-36.2],[24.2,-36.2],[32.1,-31],[42.9,-36.6],[46.7,-29.4]])smoke(u,v,22.6,{h:1.1,w:.75,turn:-13.2})
    plain('#59605f',()=>{for(const [u,v] of [[-22,-36.6],[-15,-29.6],[-7,-36.6],[-2,-29.6],[25.4,-29.6],[30.8,-36.6],[36,-29.6],[45,-36.6]])k.solid(turned(box(u-.35,u+.35,v-.35,v+.35)),22,22.95)})
    // Two low domes with open lanterns and gilded stars.
    for(const s of [-1,1]){const c=L(MID+s*26.8,-33.5),o=(r,t=0)=>Array.from({length:8},(_,i)=>{const g=(i+.5+t)*Math.PI/4;return [c[0]+Math.cos(g)*r,c[1]+Math.sin(g)*r]});plain('#6f5248',()=>k.cone(...c,3.1,3.1,22.4,23.85,8));plain(COPPER,()=>{for(const [x,z] of o(3.1))k.cone(x,z,.14,.14,22.6,23.8,4)});bell(c,[[3.75,23.7],[3.75,23.85],[3.1,24.4],[1.9,24.95],[1.1,25.15],[1.05,25.4]],COPPER,8)
      plain(COPPER,()=>{for(const [x,z] of o(.85))k.cone(x,z,.11,.11,25.3,26.8,5)});loose('#3d5a52',DARK,()=>k.cone(...c,.6,.6,25.3,26.8,8));bell(c,[[1.35,26.75],[1.2,26.95],[.75,27.25],[.6,27.6],[.12,28],[.08,28.6]],COPPER,8);star(c,28.95,.55)}
  }
  function star([x,z],y,r){plain(GOLD,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/4,b=[Math.cos(a)*r,Math.sin(a)*r];k.beam([x-b[0]*C,y-b[1],z-b[0]*S],[x+b[0]*C,y+b[1],z+b[0]*S],.09,.09)}k.cone(x,z,.05,.05,y-r-.3,y,5)})}
  /** The higher middle of five axes: 1 towards the court, -1 towards the garden. */
  function middle(e){
    const f=M.W(e>0?'s':'n',1.75,20.95,e>0?-22:-44.35),c=f.of(MID),us=[-7.25,-3.65,0,3.65,7.25].map(t=>c+t),ops=[],deep=e>0?2.7:2.2,E=e>0?20.35:18.3
    for(const [i,u] of us.entries()){
      if(e>0&&(i===0||i===4))ops.push(win(f,u,2.35,1.35,2.35));else if(e<0&&i%4===0)ops.push(win(f,u,2.35,1.35,2.35));else ops.push([f.at(u),.15,'rect',i===2?2.9:1.7,i===2?4.9:4.3,.7,'dark'])
      if(i===2){ops.push([f.at(u),6.95,'rect',1.5,4,.3,'pane']);plain(SASH,()=>{block(f,u-.06,u+.06,6.95,10.95,-.13,-.3);for(const y of [8.1,9.6])block(f,u-.75,u+.75,y,y+.09,-.13,-.3)});plain(TRIM,()=>{for(const s of [-1,1])block(f,u+s*.85-.1,u+s*.85+.1,6.8,11.1,.1)});if(e>0){plain(GOLD,()=>{for(const s of [-1,1]){for(let j=0;j<4;j++)k.beam(spot(f,u+s*(.25+j*.3),.2,11.75+(j%2)*.25),spot(f,u+s*(.55+j*.3),.24,12.1-j*.12),.24,.16)}})}else bay(f,u,6.65,2.2,12.35,false)}
      else{ops.push(win(f,u,8.1,1.4,2.75));bay(f,u,6.65,2.2,12.35)}
      if(e>0){ops.push(win(f,u,14.75,1.35,2.5));plain(TRIM,()=>{block(f,u-.95,u+.95,14.35,14.5,.12);for(let j=-2;j<=2;j++)block(f,u+j*.32-.07,u+j*.32+.07,13.75,14.35,.1)})}else{ops.push(win(f,u,14.95,1.35,1.55));panel(f,u,14.2,16.95,2.25,1.35,14.95,16.5)}
    }
    wall(f,-1,e>0?20.4:18.3,ops);const posts=[.45,...[1,2,3,4].map(i=>(us[i]+us[i-1])/2),f.long-.45];piers(f,posts,6.6,12.75,.75,.2);piers(f,posts,13.6,17.45,.7,.16);cornice(f,6.5,{h:.55,o:.3});cornice(f,13.45,{h:.6,o:.4});cornice(f,18.3,{h:.85,o:.55,ink:COPPER})
    for(const [s,u] of [['w',1.75],['e',20.95]])wall(M.W(s,...(e>0?[-23.4,-22]:[-44.35,-43.2]),u),-1,E,[])
    // Columns with the balcony on top.
    loose(LIGHT,PLASTER,()=>{for(const t of [-9.1,-5.45,-1.85,1.85,5.45,9.1]){const [x,z]=f.at(c+t,deep-.5);k.column(x,z,.36,.05,5.75,{n:12});block(f,c+t-.36,c+t+.36,.1,5.75,.16)}});prism(TRIM,PLASTER,[f.at(c-9.6),f.at(c-9.6,deep),f.at(c+9.6,deep),f.at(c+9.6)],5.75,6.75);cornice(f.part(c-9.6,c+9.6,deep),6.8,{h:.42,o:.28});lay([f.at(c-9.5),f.at(c-9.5,deep-.1),f.at(c+9.5,deep-.1),f.at(c+9.5)],6.83,'#8c7a6e',PAVING)
    rail(f,c-9.6,c+9.6,6.85,deep-.05,{h:1,posts:[-9.4,-7.3,-5.45,-3.6,-1.85,0,1.85,3.6,5.45,7.3,9.4].map(t=>c+t)});for(const s of [-1,1]){const g=F(f.at(c+s*9.5,.1),f.at(c+s*9.5,deep));rail(g,0,g.long,6.85,0,{h:1})}
    if(e>0){
      // Attic with small ovals and the flat gable with gilded arms.
      plain('#5b4036',()=>{for(const t of [-7.25,-3.65,3.65,7.25])poly(f,Array.from({length:10},(_,i)=>[c+t+Math.cos(i*.6283)*.55,19.3+Math.sin(i*.6283)*.28]),.04)});plain(LIGHT,()=>{for(const t of posts)block(f,t-.3,t+.3,18.4,20.1,.12);for(const s of [-1,1])arch(f,c+s*2,19.3,19.3,.36,.2,.14,8,0,360)});cornice(f,20.4,{h:.4,o:.4,ink:SLATES})
      const peak=23.35,w=6.6;loose(LIGHT,PLASTER,()=>poly(f,[[c-w,20.4],[c+w,20.4],[c,peak]],.02));plain(TRIM,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*(w+.3),.2,20.5),spot(f,c,.2,peak+.12),.7,.3)});roof(L,[-1,1].map(s=>[[MID+s*7,-21.45,20.6],[MID,-21.45,peak+.32],[MID,-26,peak+.5],[MID+s*5.6,-26,24.4]].slice(0,4).map((q,i)=>i===3?[MID+s*7,-22.6,21]:q)))
      plain(GOLD,()=>{poly(f,Array.from({length:12},(_,i)=>[c+Math.cos(i*.5236)*.75,21.3+Math.sin(i*.5236)*.85]),.3);for(const s of [-1,1])for(let j=0;j<5;j++)k.beam(spot(f,c+s*(.7+j*.45),.24,20.7+(j%2)*.3),spot(f,c+s*(1+j*.45),.3,21.45-j*.14),.36,.22);block(f,c-.5,c+.5,22.1,22.35,.36);for(let j=-2;j<=2;j++)block(f,c+j*.2-.06,c+j*.2+.06,22.35,22.6,.34)});loose('#7c3b30',PLAIN,()=>poly(f,Array.from({length:10},(_,i)=>[c+Math.cos(i*.6283)*.42,21.25+Math.sin(i*.6283)*.5]),.34));plain('#5b4036',()=>poly(f,Array.from({length:12},(_,i)=>[c+Math.cos(i*.5236)*1.1,19.25+Math.sin(i*.5236)*.62]),.05))
    }else{
      // Towards the garden a gable with scrolls stands before the roof, with five windows.
      const g=f.part(0,f.long,-.6),w=4.9;wall(g,18.2,20.7,[0,1,3,4].map(i=>win(g,us[i],18.95,1.05,1.25)));piers(g,posts,18.45,20.4,.5,.1);cornice(g,20.75,{h:.35,o:.35,ink:SLATES});const h=g.part(0,g.long,.35),top=Array.from({length:9},(_,i)=>{const t=i/4-1;return [c-t*w,21.9+1.75*(1-t*t)]});k.using({ink:ORANGE,kind:PLASTER},()=>{poly(h,[[c-w,18.4],[c+w,18.4],...top],0)})
      panelled(h,c);plain(TRIM,()=>{for(let i=1;i<top.length;i++)k.beam(spot(h,top[i-1][0],.12,top[i-1][1]),spot(h,top[i][0],.12,top[i][1]),.6,.26);block(h,c-w-.3,c+w+.3,21.55,21.85,.25);for(const s of [-1,1]){arch(h,c+s*(w+.55),21.4,21.4,.32,.26,.16,10,0,360);block(h,c+s*(w-.25)-.28,c+s*(w-.25)+.28,18.5,21.55,.14)}});for(let i=1;i<top.length;i++){const [a,b]=[top[i-1],top[i]].map(([u,y])=>[MID+(c-u),-44.6,y+.14]);roof(L,[[a,b,[b[0],-41,b[2]+.9],[a[0],-41,a[2]+.9]]])}
      for(const s of [-1,1]){const [x,z]=h.at(c+s*(w+.1),-.2);vase(x,21.9,z,1.1,{ink:'#c9cec8'})}
    }
  }
  function panelled(h,c){for(const [t,y,q] of [[0,18.95,1.7],[-3.2,18.95,1.25],[3.2,18.95,1.25]]){plain(TRIM,()=>{for(const s of [-1,1])block(h,c+t+s*.62-.09,c+t+s*.62+.09,y,y+q,.09);block(h,c+t-.75,c+t+.75,y+q,y+q+.16,.12)});loose('#3a4349',GLASS,()=>k.quad(spot(h,c+t-.53,.03,y),spot(h,c+t+.53,.03,y),spot(h,c+t+.53,.03,y+q),spot(h,c+t-.53,.03,y+q)));plain(SASH,()=>{block(h,c+t-.05,c+t+.05,y,y+q,.07);block(h,c+t-.53,c+t+.53,y+q*.55,y+q*.55+.08,.07)})}}

  /** Slate roof of the middle, its terrace with a balustrade, the lantern and Jupiter. */
  function crown(){
    const e=[[1.4,-44.1,20.6],[21.3,-44.1,20.6],[21.3,-21.5,20.5],[1.4,-21.5,20.5]],i=[[3.7,-41.6,22.5],[19,-41.6,22.5],[19,-24,22.5],[3.7,-24,22.5]],t=[[5.6,-39.6,25],[17.1,-39.6,25],[17.1,-26,25],[5.6,-26,25]]
    for(let j=0;j<4;j++){const n=(j+1)%4;roof(L,[[e[j],e[n],i[n],i[j]],[i[j],i[n],t[n],t[j]]]);line(L,e[j],i[j]);line(L,i[j],t[j])}
    lay(t.map(([u,v])=>L(u,v)),25,'#86a892',PLAIN);both(()=>0);for(const [s,a,b,c] of [['s',5.6,17.1,-26],['n',5.6,17.1,-39.6],['e',-39.6,-26,17.1],['w',-39.6,-26,5.6]]){const f=M.W(s,a,b,c);cornice(f,25.02,{h:.4,o:.25,ink:COPPER});rail(f,0,f.long,25,-.1,{h:.95,every:2.8,ink:'#a08a5e'})}
    const m0=box(7.1,15.6,-37.5,-28.2),hub=L(MID,-32.8),o=(r,y,turn=.5)=>Array.from({length:8},(_,j)=>{const g=(j+turn)*Math.PI/4+.555;return [hub[0]+Math.cos(g)*r,y,hub[1]+Math.sin(g)*r]});lay(m0,25.15,'#9fcab5',PLAIN);k.using({ink:'#9fcab5',kind:PLAIN,loose:'roof'},()=>{const q=turned(m0);q.forEach((a,j)=>{const b=q[(j+1)%4];k.polygon([[b[0],25.16,b[1]],[a[0],25.16,a[1]],[hub[0],27,hub[1]]].reverse())})})
    // Eight-sided lantern: dark openings between copper piers.
    plain(COPPER,()=>k.cone(...hub,2.35,2.35,25.2,29.4,8));for(let j=0;j<8;j++){const r=2.35,q=t=>{const g=t/8*Math.PI*2;return [hub[0]+Math.sin(g)*r,hub[1]-Math.cos(g)*r]},f0=F(q(j),q(j+1)),[x,z]=f0.at(f0.long/2,1),f=Math.hypot(x-hub[0],z-hub[1])>2.4?f0:F(q(j+1),q(j)),c=f.long/2;loose('#26302e',DARK,()=>poly(f,[[c-.42,26.6],[c+.42,26.6],...Array.from({length:7},(_,i)=>[c+Math.cos(i*Math.PI/6)*.42,28.1+Math.sin(i*Math.PI/6)*.42])],.03));plain('#7fae99',()=>{arch(f,c,26.6,28.1,.42,.12,.09,7);block(f,-.12,.14,25.4,29.3,.1);block(f,0,f.long,29,29.35,.16)})}
    bell(hub,[[3.35,29.35],[3.2,29.55],[2.6,30.1],[1.75,31.1]],'#5d4a45',8);bell(hub,[[3.4,29.28],[3.4,29.4]],COPPER,8);bell(hub,[[1.8,31.05],[1.35,31.35],[1.25,32.3],[1.4,32.4],[.9,32.85],[.5,33.3],[.42,33.5]],COPPER,8)
    const [x,z]=hub;plain(GOLD,()=>k.cone(x,z,.5,.4,33.4,33.7,10));figure(x,33.7,z,2.5,{ink:GOLD,turn:F(L(0,0),L(1,0)).turn,arm:true,n:8});plain(GOLD,()=>{const q=[at(MID+.55,-32.6,35.7),at(MID+.95,-32.4,36),at(MID+.8,-32.4,36.25),at(MID+1.25,-32.2,36.6)];for(let i=1;i<4;i++)k.beam(q[i-1],q[i],.1,.08);k.beam(at(MID-.35,-33.1,34.2),at(MID-.7,-33.5,35.1),.5,.2)})
  }
  /** A side wing in its own axes: a outwards from the middle of the court, b towards the town. s 1: right, -1: left. */
  function wing(A,s){
    const {P,W}=A,HEAD=12.3,own=(f,l)=>l.map(f.of),up=(f,c,o={})=>{brow(f,c,10.75,1.75,TRIM,.2);return win(f,c,7.75,1.2,2.45,o)}
    // The long part: windows over the arcade, brows of slate at the eaves.
    const bays=[...span(-2.1,22.3,8),25.6,...span(28.9,53.3,8)],f=W('s',0,1,0),court=W('w',-3.9,55,42),mid=25.6
    {const g=court,ops=[];for(const b of bays){if(b===mid){ops.push([g.at(g.of(b)),6.75,'round',1.5,3.9,.35,'pane']);plain(SASH,()=>{block(g,g.of(b)-.06,g.of(b)+.06,6.75,10.4,-.15,-.34);block(g,g.of(b)-.75,g.of(b)+.75,9.3,9.4,-.15,-.34)});plain(TRIM,()=>arch(g,g.of(b),6.75,9.9,.75,.2,.12,10))}else ops.push(win(g,g.of(b),7.95,1.2,2.5));ops.push(win(g,g.of(b),1.7,1.1,1.6,{rim:.12}))}
      wall(g,-1,12.3,ops);cornice(g,12.35,{h:.3,o:.25,ink:SLATES});for(const b of bays)if(b!==mid)brow(g,g.of(b),11.35,1.9,SLATES,.26,.5,.14);strips(g,bays.slice(1).map((b,i)=>g.of((b+bays[i])/2)).filter((_,i)=>i%3===1),6.7,12,.3,.1);for(const t of [-1.6,1.6])strips(g,[g.of(mid+t)],6.7,12.3,.6,.2)
      const c=g.of(mid),h=g.part(0,g.long,.25);loose(ORANGE,PLASTER,()=>poly(h,[[c-2,12.3],[c+2,12.3],[c,13.75]],0));plain(TRIM,()=>{for(const e of [-1,1])k.beam(spot(h,c+e*2.2,.1,12.4),spot(h,c,.1,13.85),.5,.24)});for(const e of [-1,1])roof(P,[[[41.4,mid+e*2.3,12.45],[41.4,mid,14],[46.4,mid,14],[42.3,mid+e*2.3,12.45]]])}
    // Arcade with its terrace; a small porch stands out in the middle.
    {const g=W('w',-3.9,55,39.55),ops=bays.filter(b=>b!==mid).map(b=>[g.at(g.of(b)),0,'round',2.35,5.05,.95,'open']);ops.push([g.at(g.of(mid)),0,'round',2.2,5.2,.95,'open']);wall(g,-1,5.95,ops);const h=W('e',-3.9,55,40.5);wall(h,-1,5.95,[...bays.map(b=>[h.at(h.of(b)),0,'round',b===mid?2.2:2.35,b===mid?5.2:5.05,.02,'open'])],PALE)
      prism(PALE,PLASTER,[P(39.55,-3.9),P(42,-3.9),P(42,55),P(39.55,55)],5.9,6.6);lay([P(39.7,-3.9),P(42,-3.9),P(42,55),P(39.7,55)],6.63,'#6d5c53',PAVING);lay([P(39.6,-3.9),P(42,-3.9),P(42,55),P(39.6,55)],.5,'#9c6b57',PAVING);const j=bays.slice(1).map((b,i)=>g.of((b+bays[i])/2));plain(TRIM,()=>{for(const b of bays)if(b!==mid)arch(g,g.of(b),3.8,3.85,1.175,.16,.07,8)})
      strips(g,j,.1,5.6,.42,.1);cornice(g,6.55,{h:.5,o:.35});const c=g.of(mid);rail(g,0,c-1.75,6.6,.1,{h:.95,every:3.48});rail(g,c+1.75,g.long,6.6,.1,{h:.95,every:3.48})
      loose(TRIM,PLASTER,()=>{for(const e of [-1,1])for(const o of [.35,.85]){const [x,z]=g.at(c+e*1.5,o);k.column(x,z,.22,.05,5.85,{n:8})}});prism(TRIM,PLASTER,[g.at(c-1.9),g.at(c-1.9,1.05),g.at(c+1.9,1.05),g.at(c+1.9)],5.85,6.6);cornice(g.part(c-1.9,c+1.9,1.05),6.62,{h:.35,o:.2});rail(g,c-1.9,c+1.9,6.65,1.05,{h:.95});const [x,z]=P(39.2,0);void x;void z}
    // Outer side, plain, with a row of small windows; its middle has a passage.
    {const g=W('e',-3.9,55,55.6),l=span(-1.9,53,17),ops=l.flatMap((b,i)=>i===8?[[g.at(g.of(b)),-.4,'round',2.6,4,.5,'dark'],win(g,g.of(b),6.2,1.05,1.9)]:[win(g,g.of(b),6.2,1.05,1.9),win(g,g.of(b),1.7,.95,1.25,{rim:.1,sill:false})]);wall(g,-1.6,9.95,ops,PALE);cornice(g,10,{h:.3,o:.25,ink:SLATES})
      const top=14.35,R=47.65;roof(P,[[[41.7,-3.9,12.35],[41.7,55.5,12.35],[R,55.5,top],[R,-3.9,top]],[[56,-3.9,9.95],[56,55.5,9.95],[R,55.5,top],[R,-3.9,top]]]);line(P,[R,-3.9,top],[R,55.5,top]);const h=g.part(0,g.long,.15),c=g.of(mid);loose(PALE,PLASTER,()=>poly(h,[[c-2,9.9],[c+2,9.9],[c,12]],0));for(const e of [-1,1])roof(P,[[[56.2,mid+e*2.3,10],[56.2,mid,12.2],[51.8,mid,12.2],[55.8,mid+e*2.3,10]]])
      if(s>0)plain('#6a625c',()=>{for(const b of [2.6,8.4,14.5,31,37,43,49]){for(const r of [50.6,53]){const [x,z]=P(r,b+(r>52?2:0)),y=r<52?13:11.75;k.cone(x,z,.45,.4,y-.6,y+.25,5)}}})
      for(const [b,o] of s>0?[[20.5,49.7],[46.4,49.7]]:[[7.9,51.5],[34,51.5]])smoke(o,b,13,{h:1.9,w:.7,P})}
    // The two ends of the wing: loggia of three arches between two projections.
    for(const [b0,b1,front] of [[-22.8,-3.9,0],[55,73.4,1]]){
      const n0=front?60.7:-16.4,n1=front?67.8:-9.8,g=W('w',n0,n1,39.35),bs=span(n0+1.25,n1-1.25,3),pillars=own(g,[n0+.1,...bs.slice(1).map((b,i)=>(b+bs[i])/2),n1-.1]);wall(g,-1,HEAD,[...bs.map(b=>[g.at(g.of(b)),.05,'round',1.75,4.6,1.3,'dark']),...bs.map(b=>up(g,g.of(b)))]);piers(g,pillars,6.7,11.7,.36,.12);strips(g,pillars,.1,5.7,.36,.08);cornice(g,6.5,{h:.55,o:.3});cornice(g,HEAD+.05,{h:.55,o:.42,ink:COPPER})
      for(const [c0,c1] of [[b0,n0],[n1,b1]]){const h=W('w',c0,c1,38.5),c=h.long/2;wall(h,-3.4*front-1,HEAD,[up(h,c),...[-1.15,1.15].map(t=>win(h,c+t,1.9,1.05,2.2))]);piers(h,[.35,h.long-.35],6.7,11.7,.5,.12);strips(h,[.35,h.long-.35],.1,5.7,.5,.1);cornice(h,6.5,{h:.55,o:.3});cornice(h,HEAD+.05,{h:.55,o:.42,ink:COPPER});for(const [d,b] of [['s',c1],['n',c0]])if(b!==b0&&b!==b1){const q=W(d,38.5,39.5,b);wall(q,-1,HEAD,[]);cornice(q,HEAD+.05,{h:.55,o:.42,ink:COPPER});cornice(q,6.5,{h:.55,o:.3})}
        // Small gable with urns.
        const w=1.95;loose(ORANGE,PLASTER,()=>poly(h.part(0,h.long,.15),[[c-w,HEAD],[c+w,HEAD],[c,HEAD+1.05]],0));plain(TRIM,()=>{for(const e of [-1,1])k.beam(spot(h,c+e*(w+.2),.2,HEAD+.12),spot(h,c,.2,HEAD+1.15),.6,.22)});const m1=(c0+c1)/2;for(const e of [-1,1])roof(P,[[[38,m1+e*(w+.4),HEAD+.15],[38,m1,HEAD+1.35],[41.4,m1,HEAD+1.35],[38.5,m1+e*(w+.4),HEAD+.15]]],COPPER,PLAIN);for(const e of [-1,1]){const [x,z]=h.at(c+e*(w+.3),.1);urn(x,HEAD+.1,z)}}
      const T=HEAD+.05,h0=b0-(front?0:.1),h1=b1+(front?.5:0),R=47.5,rm=front?[60.5,67.2]:[-15.6,-10],out=56;roof(P,[[[38,h0,T],[38,h1,T],[R,rm[1],16.1],[R,rm[0],16.1]],[[out,h0,T-.3],[out,h1,T-.3],[R,rm[1],16.1],[R,rm[0],16.1]],[[38,h0,T],[out,h0,T-.3],[R,rm[0],16.1]],[[38,h1,T],[out,h1,T-.3],[R,rm[1],16.1]]]);line(P,[R,rm[0],16.1],[R,rm[1],16.1]);for(const [q,b] of [[[38,h0,T],0],[[38,h1,T],1],[[out,h0,T-.3],0],[[out,h1,T-.3],1]])line(P,q,[R,rm[b],16.1])
      const z=front?64:-12;vane(P(R,z),16.2,4.2);const e=W('e',b0,b1,55.6);wall(e,-3.4*front-1,T-.2,front?[]:(s>0?[]:[]),PALE);const d=W(front?'n':'s',38.5,55.6,front?55:-3.9);wall(d,-1,T-.2,[],ORANGE);if(!front){const d1=W('n',38.5,55.6,b0);wall(d1,8,T-.2,[],PALE)}}
    // Street front: basement, two floors, and the addition with the gate to the outer yard.
    {const g=W('s',38.5,56,73.4),l=[40,42.4,45.3,48.2,51.1,54],x=l.map(g.of);wall(g,-4,HEAD,x.flatMap(c=>[up(g,c),win(g,c,1.75,1.15,2.15),[g.at(c),-1.75,'rect',1,.5,.3,'dark']]));piers(g,[g.of(38.9),g.of(41.2),g.of(55.6)],6.7,11.7,.42,.1);strips(g,[g.of(38.9),g.of(41.2),g.of(55.6)],-.3,5.7,.42,.1);plain(TRIM,()=>block(g,-.1,g.long+.1,-3.6,-.35,.14));cornice(g,6.5,{h:.55,o:.3});cornice(g,HEAD+.05,{h:.55,o:.42,ink:COPPER});pipe(g,g.of(52.5),-3,12)
      const e1=s>0?63.35:64.2,q=W('s',56,e1,73.2),r=W('n',55.6,e1,67.6),o=W('e',67.6,73.2,e1),gt=q.of(59.9);wall(q,-4,11.6,[[q.at(gt),-3.2,'round',2.9,4.6,.9,'dark'],up(q,gt),up(q,q.of(56.9+(e1-56)*.72)),win(q,q.of(56.9+(e1-56)*.72),1.75,1.15,2.15)]);plain(TRIM,()=>arch(q,gt,-3.2,-.05,1.45,.34,.16,12));wall(r,-4,11.6,[[r.at(r.of(59.9)),-3.2,'round',2.9,4.6,.9,'dark'],win(r,r.of(59.9),7,1.1,1.9)],PALE);wall(o,-4,11.6,[],PALE);for(const f2 of [q,r,o])cornice(f2,11.65,{h:.4,o:.35,ink:COPPER});cornice(q,6.5,{h:.5,o:.25});roof(P,[[[53,73.7,11.7],[e1+.4,73.7,11.7],[e1-2.5,70.4,14.6],[50.5,70.4,14.6]],[[53,67.1,11.7],[e1+.4,67.1,11.7],[e1-2.5,70.4,14.6],[50.5,70.4,14.6]],[[e1+.4,73.7,11.7],[e1+.4,67.1,11.7],[e1-2.5,70.4,14.6]]])}
  }
  /** Guard rooms under a terrace towards the street, a sunk yard and half of the way up. */
  function terrace(A){
    const {P,W}=A,Y=.62,box=(a,b,c,d)=>[P(a,c),P(b,c),P(b,d),P(a,d)],deck='#7b675c'
    for(const [q,o] of [[[9.7,38.5,67.6,73.4],[10.4,38.5,67.6,72.7]],[[9.7,12.7,58.4,67.7],[10.4,12.7,58.4,67.7]],[[3.6,9.8,58.4,61.5],[3.6,10.4,58.4,60.8]]]){prism(ORANGE,PLASTER,box(...o),-3.8,Y-.02);lay(box(...q),Y,deck,PAVING)}
    const f=W('s',9.7,38.5,73.4),us=span(12.4,35.8,6).map(f.of);wall(f,-4,Y,us.map((c,i)=>i===1||i===4?[f.at(c),-3,'rect',1.15,2.5,.3,'door']:win(f,c,-2.1,1.15,1.35)));strips(f,[.4,...us.slice(1).map((c,i)=>(c+us[i])/2),f.long-.4],-3.3,.2,.5,.1);cornice(f,Y,{h:.45,o:.28,ink:'#9b7a68'})
    const posts=[.3,...us.slice(1).map((c,i)=>(c+us[i])/2),f.long-.3],low=(g,a,b,list)=>{plain(TRIM,()=>{block(g,a,b,Y,Y+.62,.1,-.18);block(g,a-.05,b+.05,Y+.62,Y+.74,.15,-.23);for(const c of list)block(g,c-.28,c+.28,Y,Y+.95,.17,-.25)});for(const c of list){const [x,z]=g.at(c,-.04);urn(x,Y+.95,z)}}
    low(f,0,f.long,posts)
    // Walls round the sunk yard with blind arches, figures on their corners.
    const e=W('w',61.5,73.4,9.7),n=W('s',3.6,9.7,61.5),i=W('w',58.4,73.4,3.6),j=W('e',61.5,73.4,4.05);for(const [g,l] of [[e,3],[n,2]]){const c=span(g.long/l/2,g.long-g.long/l/2,l);wall(g,-4,Y,c.map(u=>[g.at(u),-2.3,'round',1.7,2.3,.5,'stone']));strips(g,[.25,...c.slice(1).map((u,q)=>(u+c[q])/2),g.long-.25],-2.4,.2,.42,.1);cornice(g,Y,{h:.35,o:.2,ink:'#9b7a68'});low(g,0,g.long,l===3?[.3,g.long/2,g.long-.3]:[g.long/2])}
    prism(ORANGE,PLASTER,box(3.6,4.05,61.5,73.4),-4,-.5);prism(TRIM,PLAIN,box(3.5,4.15,61.4,73.5),-.5,-.34);void i;void j
    const t=W('w',58.4,61.5,3.6);low(t,0,t.long,[.3,t.long-.3]);const b=W('n',3.6,12.7,58.4);low(b,0,b.long,[.3,b.long/2,b.long-.3]);const y=W('e',58.4,67.6,12.7);low(y,0,y.long,[]);plain(TRIM,()=>block(W('s',4,9.7,73.4),0,5.7,-3,-2.3,0,-.35))
    // Groups of figures: at the foot of the way, and on tall pedestals over the terrace.
    const group=(a,b,y,h,turn)=>{const [x,z]=P(a,b),r=q=>turned([[a-q,b-q],[a+q,b-q],[a+q,b+q],[a-q,b+q]].map(v=>P(...v)));loose(TRIM,ASHLAR,()=>{k.solid(r(1.05),y-1,y+.35);k.solid(r(.85),y+.35,y+1.5);k.solid(r(1),y+1.5,y+1.72)});figure(x,y+1.72,z,h,{ink:TRIM,turn,arm:true,n:7});for(const [u,v] of [[-.55,-.4],[.55,.3],[-.1,.6]]){const [X,Z]=P(a+u,b+v);figure(X,y+1.72,Z,h*.55,{ink:'#c67452',turn:turn+u*150,n:6})}}
    const T=F(L(0,0),L(1,0)).turn;group(4.6,75.2,-2.9,2.2,T);{const [x,z]=P(24.6,66.9);loose(TRIM,ASHLAR,()=>{const r=q=>turned([[24.6-q,66.9-q],[24.6+q,66.9-q],[24.6+q,66.9+q],[24.6-q,66.9+q]].map(v=>P(...v)));k.solid(r(1.15),-.2,.9);k.solid(r(.95),.9,1.9);k.solid(r(.7),1.9,3);k.solid(r(.85),3,3.2)});vase(x,3.2,z,1.5,{ink:TRIM})}
    const gd=W('n',12.7,38.5,67.6);plain('#4a4542',()=>block(gd,0,gd.long,Y,Y+.35,.02,-.2))
  }

  /** Buildings between the main house and the church, round two yards. */
  function annex(){
    const W=M.W,E=12.55,axis=(a,b,n)=>span(a,b,n),two=(f,list,{arches=[],ink=ORANGE,plainly=false,y=E}={})=>{wall(f,-1,y,list.flatMap(c=>[arches.includes(c)?[f.at(c),.05,'round',2,4.6,.8,'dark']:win(f,c,2.1,1.2,2.2),win(f,c,7.6,1.2,2.5)]),ink);if(!plainly){for(const c of list)brow(f,c,10.6,1.8,TRIM,.2,.5);piers(f,mids(list,.35,f.long-.35),6.7,11.8,.4,.1);strips(f,mids(list,.35,f.long-.35),.2,5.8,.4,.08)}cornice(f,6.5,{h:.5,o:.28});cornice(f,y+.05,{h:.5,o:.4,ink:SLATES})}
    const g1=W('n',-54.6,-32.7,-42.5),g2=W('n',-75.6,-54.6,-43.6),us=axis(1.6,g2.long-1.6,7);two(g1,axis(1.6,g1.long-1.6,7));two(g2,us,{arches:[]});void us
    const a=g2.of(-65.1);void a
    const w=W('w',-43.6,-19.8,-75.6);two(w,axis(1.7,w.long-1.7,7));const e=W('e',-43.6,-42.5,-54.6);wall(e,-1,E,[])
    const yard=(x0,x1,z0,z1,n,m)=>{for(const [s,p,q,c,l] of [['n',x0,x1,z1,n],['s',x0,x1,z0,n],['e',z0,z1,x0,m],['w',z0,z1,x1,m]]){const f=W(s,p,q,c);wall(f,-1,E,axis(1.6,f.long-1.6,l).flatMap(u=>[win(f,u,2.1,1.1,1.9,{rim:.12}),win(f,u,7.8,1.1,2.1,{rim:.12})]));cornice(f,E+.05,{h:.3,o:.25,ink:SLATES})}}
    yard(-52.1,-35.9,-39.6,-26.9,5,4);yard(-67.5,-60.8,-38.8,-27.5,2,3);yard(-70,-60.8,-19.4,-12.3,3,2)
    lay(box(-52,-36,-39.5,-27),.25,'#8b6b5c',PAVING);k.using({ink:'#cfd3cf',kind:GLASS,loose:'roof'},()=>k.solid(turned(box(-67.4,-60.9,-38.7,-27.6)),9.5,11.4));plain('#8f979b',()=>{for(let u=-67;u<-60.9;u+=1.02)k.beam(at(u,-38.7,11.45),at(u,-27.6,11.45),.08,.1)})
    const s1=W('s',-52.1,-45,-16.7),s2=W('s',-61,-54.7,-4.4),o=W('e',-16.5,-4.4,-54.9),r=W('s',-75.4,-60.8,-4.4);for(const [f,n] of [[s1,2],[s2,2],[o,4],[r,4]])wall(f,-1.3,E,axis(1.6,f.long-1.6,n).flatMap(u=>[win(f,u,2,1.05,1.5,{rim:.1}),win(f,u,7.4,1.1,2.5,{rim:.12})]),PALE);for(const f of [s1,s2,o,r])cornice(f,E+.05,{h:.35,o:.3,ink:SLATES})
    const H=E+.05,R=roof.bind(null,L);
    R([[[-54.6,-43,H],[-33,-43,H],[-33,-41.2,14],[-55.6,-41.2,14]],[[-54.6,-39.3,H],[-33,-39.3,H],[-33,-41.2,14],[-55.6,-41.2,14]]]);R([[[-36,-43,H],[-36,-22,H],[-33,-22,14.2],[-33,-43,14.2]]])
    R([[[-54,-27.2,H],[-33,-27.2,H],[-33,-21.8,15.2],[-57,-21.8,15.2]],[[-54.6,-16.4,H],[-33,-16.4,H],[-33,-21.8,15.2],[-57,-21.8,15.2]]]);line(L,[-57,-21.8,15.2],[-33,-21.8,15.2]);line(L,[-55.6,-41.2,14],[-33,-41.2,14])
    R([[[-61.2,-44,H],[-61.2,-4,H],[-57.6,-7,15],[-57.6,-41,15]],[[-54.3,-44,H],[-54.3,-4,H],[-57.6,-7,15],[-57.6,-41,15]],[[-61.2,-44,H],[-54.3,-44,H],[-57.6,-41,15]],[[-61.2,-4,H],[-54.3,-4,H],[-57.6,-7,15]]]);line(L,[-57.6,-41,15],[-57.6,-7,15])
    R([[[-76.1,-44.1,H],[-76.1,-19.4,H],[-71.8,-23.4,15.2],[-71.8,-41,15.2]],[[-67.2,-44.1,H],[-67.2,-19.4,H],[-71.8,-23.4,15.2],[-71.8,-41,15.2]],[[-76.1,-44.1,H],[-55,-44.1,H],[-57.6,-41,15],[-71.8,-41,15.2]],[[-70,-38.6,H],[-59,-38.6,H],[-57.6,-41,15],[-71.8,-41,15.2]],[[-76.1,-19.3,H],[-58,-19.3,H],[-57.6,-23.4,15],[-71.8,-23.4,15.2]],[[-70,-27.7,H],[-58,-27.7,H],[-57.6,-23.4,15],[-71.8,-23.4,15.2]]]);line(L,[-71.8,-41,15.2],[-71.8,-23.4,15.2]);line(L,[-71.8,-23.4,15.2],[-57.6,-23.4,15]);line(L,[-71.8,-41,15.2],[-57.6,-41,15])
    R([[[-76,-4,H],[-57,-4,H],[-57.6,-8.2,14.8],[-76,-8.2,14.8]],[[-76,-12.5,H],[-57,-12.5,H],[-57.6,-8.2,14.8],[-76,-8.2,14.8]]]);line(L,[-76,-8.2,14.8],[-57.6,-8.2,14.8])
    // Three arches at the end of the garden front.
    plain(TRIM,()=>{for(const c of us.slice(2,5)){arch(g2,c,.05,3.7,1.05,.24,.14,10)}});loose('#241f1d',DARK,()=>{for(const c of us.slice(2,5))poly(g2,[[c-1,.05],[c+1,.05],...Array.from({length:9},(_,i)=>[c+Math.cos(i*Math.PI/8),3.7+Math.sin(i*Math.PI/8)])],.05)})
  }
  function church(){
    const W=M.W,E=13.6,x0=-104.4,x1=-75.9,n0=-19.7,s0=-4.4,n=W('n',x0,x1,n0),s=W('s',x0,x1,s0),w=W('w',n0,s0,x0),blind=(f,c,y,ww,h)=>{plain(LIGHT,()=>{for(const e of [-1,1])block(f,c+e*ww/2-.09,c+e*ww/2+.09,y,y+h,.07);for(const t of [0,h])block(f,c-ww/2-.09,c+ww/2+.09,y+t-.09,y+t+.09,.07)})},dark=(f,c,y,ww,h)=>{plain(TRIM,()=>{for(const e of [-1,1])block(f,c+e*(ww/2+.1)-.1,c+e*(ww/2+.1)+.1,y,y+h,.07);block(f,c-ww/2-.2,c+ww/2+.2,y+h,y+h+.18,.09)});return [f.at(c),y,'rect',ww,h,.4,'dark']}
    const us=span(-102.4,-78.4,9);wall(s,-5.5,E,us.flatMap((u,i)=>i%2&&i<6?[]:[dark(s,s.of(u),8.2,1.25,3.1)]),PALE);us.forEach((u,i)=>{if(i%2&&i<6)blind(s,s.of(u),8.2,1.25,3.1);blind(s,s.of(u),2.4,1.15,1.7)});wall(n,-5.5,E,us.map(u=>dark(n,n.of(u),8.2,1.25,3.1)));for(const u of us){brow(n,n.of(u),11.7,1.9,TRIM,.2,.5);blind(n,n.of(u),2.4,1.15,1.7)}piers(n,mids(us.map(n.of).sort((a,b)=>a-b),.4,n.long-.4),6.8,12.8,.45,.1);cornice(n,6.6,{h:.5,o:.3})
    const c=w.long/2,three=[c-5.4,c,c+5.4];wall(w,-5.5,E,[...three.map(u=>dark(w,u,8.3,1.5,3.1)),[w.at(c),-2.9,'rect',1.7,4.6,.6,'door']]);for(const u of three)brow(w,u,11.9,2.3,TRIM,.26,.6);piers(w,[.5,c-2.7,c+2.7,w.long-.5],6.8,12.8,.55,.14);cornice(w,6.6,{h:.6,o:.5});for(const f of [n,s,w])cornice(f,E+.05,{h:.45,o:.4,ink:CHURCH})
    // Portal between pairs of columns under a broken gable.
    loose(LIGHT,PLASTER,()=>{for(const e of [-1,1])for(const t of [1.55,2.45]){const [x,z]=w.at(c+e*t,.6);k.column(x,z,.26,-2.4,4.2,{n:10})}});prism(TRIM,PLASTER,[w.at(c-3),w.at(c-3,1),w.at(c+3,1),w.at(c+3)],4.2,4.9);for(const e of [-1,1])prism(TRIM,PLASTER,[w.at(c+e*1.1),w.at(c+e*1.1,1.05),w.at(c+e*2.95,1.05),w.at(c+e*2.95)],-4.5,-2.4);plain(TRIM,()=>{for(const e of [-1,1])k.beam(spot(w,c+e*3,.6,5),spot(w,c+e*1,.6,6.1),.9,.28)});{const [x,z]=w.at(c,.5);figure(x,5,z,2.1,{ink:LIGHT,turn:w.turn,n:7})}
    k.using({ink:STONES,kind:PAVING},()=>{for(let i=0;i<5;i++){const r=1.3+i*.42;k.solid(turned([w.at(c-1.4-i*.25,0),w.at(c-1.4-i*.25,r*.7),w.at(c-.8,r),w.at(c+.8,r),w.at(c+1.4+i*.25,r*.7),w.at(c+1.4+i*.25,0)]),-5.4,-2.95-i*.3)}})
    // Red roof round a sunk gutter that three beams cross.
    const y=E+.05,t=16.9,g=14.75,a=x0-.5,b=x1+.4,N=n0-.45,Z=s0+.4,q0=-100,q1=-78.6;roof(L,[[[a,N,y],[b,N,y],[b,-15.2,t],[q0,-15.2,t]],[[a,Z,y],[b,Z,y],[b,-8.2,t],[q0,-8.2,t]],[[a,N,y],[a,Z,y],[q0,-8.2,t],[q0,-15.2,t]]],CHURCH,3)
    k.using({ink:'#c0714e',kind:PLASTER,loose:'roof'},()=>{const v=(u,w_,h)=>at(u,w_,h);k.quad(v(q0,-15.2,g),v(q1,-15.2,g),v(q1,-15.2,t),v(q0,-15.2,t));k.quad(v(q1,-8.2,g),v(q0,-8.2,g),v(q0,-8.2,t),v(q1,-8.2,t));k.quad(v(q0,-8.2,g),v(q0,-15.2,g),v(q0,-15.2,t),v(q0,-8.2,t));k.quad(v(q1,-15.2,g),v(q1,-8.2,g),v(q1,-8.2,t),v(q1,-15.2,t))});lay(box(q0,q1,-15.2,-8.2),g,'#7b8288',PLAIN);for(const u of [-94.6,-89.2,-83.8])prism('#8d6f58',PLAIN,box(u-.35,u+.35,-15.3,-8.1),15.9,16.95)
    for(const v of [-15.2,-8.2])line(L,[q0,v,t],[b,v,t],'#a3593c');line(L,[q0,-15.2,t],[q0,-8.2,t],'#a3593c');roof(L,[[[q1,-15.2,t],[b,-15.2,t],[b,-11.7,17.6],[q1,-11.7,17.6]],[[q1,-8.2,t],[b,-8.2,t],[b,-11.7,17.6],[q1,-11.7,17.6]]]);smoke(-85.2,-6.9,15.4,{h:1.6,w:.75,turn:-13.2})
    const wr=W('e',n0,s0,x1);wall(wr,E-1.2,E,[],PALE);loose(PALE,PLASTER,()=>poly(wr,[[0,E],[wr.long,E],[wr.of(-8.2),t],[wr.of(-15.2),t]].sort((p,q)=>p[1]-q[1]||(p[1]===E?p[0]-q[0]:q[0]-p[0])),0))
    // Turret with eight sides, a swelling dome with round windows, and an open lantern.
    const h=L(-74.2,-12),ring=(r,yy)=>Array.from({length:8},(_,i)=>{const e=(i+.5)*Math.PI/4;return [h[0]+Math.cos(e)*r,yy,h[1]+Math.sin(e)*r]});prism('#4c525a',SLATE,box(-77.5,-70.9,-15.3,-8.7),13,18);loose(LIGHT,PLASTER,()=>k.cone(...h,3,3,17.4,19.7,8));plain('#33383a',()=>{for(let i=0;i<8;i++){const e=i*Math.PI/4+Math.PI/8,p0=[Math.sin(e),-Math.cos(e)],r=2.79,f0=F([h[0]+p0[0]*r-p0[1]*.75,h[1]+p0[1]*r+p0[0]*.75],[h[0]+p0[0]*r+p0[1]*.75,h[1]+p0[1]*r-p0[0]*.75]);block(f0,.1,1.4,18.3,19.3,.03,-.03)}})
    bell(h,[[3.5,19.6],[3.55,19.8],[3.1,20.05],[3.15,20.9],[2.95,21.7],[2.3,22.6],[1.5,23.1],[1.05,23.3]],COPPER,8);plain('#2d3f3a',()=>{for(let i=0;i<8;i++){const e=i*Math.PI/4+Math.PI/8,x=h[0]+Math.sin(e)*2.93,z=h[1]-Math.cos(e)*2.93;k.cone(x,z,.34,.34,20.45,21.1,7)}});plain(COPPER,()=>{for(const [x,,z] of ring(.85,0))k.cone(x,z,.12,.12,23.2,24.6,5)});bell(h,[[1.45,24.5],[1.35,24.7],[.8,25.05],[.6,25.4],[.15,25.8]],COPPER,8);vane(h,25.8,1.9)
  }
  function south(){
    const W=M.W;{const n=W('n',67.3,77.7,-21.9),s=W('s',67.3,77.7,-16.2);for(const [f,l] of [[n,3],[s,3]]){wall(f,-1,11.6,span(1.6,f.long-1.6,l).flatMap(u=>[win(f,u,2,1.1,1.9),win(f,u,7.4,1.1,2.3)]));cornice(f,11.65,{h:.35,o:.3,ink:SLATES})}roof(L,[[[66,-22.3,11.6],[78,-22.3,11.6],[78,-19,14.3],[66,-19,14.3]],[[66,-15.8,11.6],[78,-15.8,11.6],[78,-19,14.3],[66,-19,14.3]]]);line(L,[66,-19,14.3],[78,-19,14.3])}
    {const s=W('s',67.3,77.7,-3.4),n=W('n',67.3,77.7,-5.9);wall(s,-1.5,6.6,[[s.at(2.6),-.4,'round',2.4,4,.8,'dark'],win(s,6,2,1,1.6),win(s,8.6,2,1,1.6)],PALE);wall(n,-1.5,6.6,[],PALE);roof(L,[[[67.3,-3,6.6],[78,-3,6.6],[78,-4.65,7.3],[67.3,-4.65,7.3]],[[67.3,-6.3,6.6],[78,-6.3,6.6],[78,-4.65,7.3],[67.3,-4.65,7.3]]])}
  }

  function grounds(){
    const ringed=(c,r,n=40)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832;return [c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r]}),band=(c,r0,r1,y0,y1,ink)=>k.using({ink,kind:ASHLAR,loose:true},()=>{const a=ringed(c,r0),b=ringed(c,r1),q=(p_,y)=>[p_[0],y,p_[1]];a.forEach((_,i)=>{const j=(i+1)%a.length;k.quad(q(a[j],y1),q(a[i],y1),q(b[i],y1),q(b[j],y1));k.quad(q(b[j],y0),q(b[i],y0),q(b[i],y1),q(b[j],y1).slice());k.quad(q(b[i],y0),q(b[j],y0),q(b[j],y1),q(b[i],y1));k.quad(q(a[j],y0),q(a[i],y0),q(a[i],y1),q(a[j],y1))})})
    for(const [u,v] of [[-11.3,-76.6],[34.7,-76.5]]){const c=L(u,v);lay(ringed(c,8.5),.14,'#d9cfae',PAVING);band(c,8.4,9.1,-.4,.45,'#d2c39c');band(c,4.7,5.1,-.2,.36,'#c9ba94');k.using({ink:'#a9c3bd',kind:WATER,loose:true},()=>k.lid(turned(ringed(c,4.75)),.24));loose('#8d8b83',PLAIN,()=>k.cone(...c,.45,.3,.1,.6,10))}
    for(const q of [[7.9,14.8,-4,58],[-26.8,49.5,-21.9,-4],[-26.8,-23,-4,58],[45.8,49.5,-4,58],[-23,7.9,55,58.3],[14.8,45.8,55,58.3]]){const [a,b,c,d]=q;for(let v=c;v<d-.1;v+=9){const e=Math.min(d,v+9),h=(u,w)=>{const [x,z]=L(u,w);return [x,ground(x,z)+.07,z]},g=b-a>20?4:1;for(let i=0;i<g;i++){const l=a+(b-a)*i/g,r=a+(b-a)*(i+1)/g;k.using({ink:'#a98775',kind:PAVING,loose:true},()=>k.quad(h(l,e),h(r,e),h(r,v),h(l,v)))}}}
    k.using({ink:'#a98775',kind:PAVING,loose:true},()=>{const w=3.62;k.quad(at(MID-w,75,-2.82),at(MID+w,75,-2.82),at(MID+w,58,-.16),at(MID-w,58,-.16));k.quad(at(MID-w,58,-.16),at(MID+w,58,-.16),at(MID+w,56.6,.02),at(MID-w,56.6,.02))})
    // Tubs with clipped trees before the court front.
    for(const t of [3.4,6.9,15,22,29,34].flatMap(t=>[MID+t,MID-t])){if(Math.abs(t-MID)<9)continue;const [x,z]=L(t,-17.7);plain('#e6e2d8',()=>k.solid(turned(box(t-.42,t+.42,-18.1,-17.3)),.1,.85));plain('#5a4632',()=>k.cone(x,z,.06,.06,.85,1.7,5));loose('#2f4627',LEAVES,()=>{k.cone(x,z,.45,.78,1.6,2.1,8);k.cone(x,z,.78,.62,2.1,2.7,8);k.cone(x,z,.62,.15,2.7,3.05,8)})}
    // Lawn, beds of box and clipped hedges.
    const Y=(u,v)=>{const [x,z]=L(u,v);return ground(x,z)},Q=(a,b,c,d)=>box(a,b,c,d),hedge=(a,b,c,d,h=1.5,ink=HEDGE)=>k.using({ink,kind:LEAVES,loose:true},()=>{const y=Y((a+b)/2,(c+d)/2);k.solid(turned(Q(a,b,c,d)),y-.3,y+h,{under:false})}),flat=(a,b,c,d,ink,kind,e=.1)=>{const y=Math.max(Y(a,c),Y(b,c),Y(a,d),Y(b,d),Y((a+b)/2,(c+d)/2));lay(Q(a,b,c,d),y+e,ink,kind)}
    flat(-8.5,32.5,-203.8,-112,'#6d8a42',TURF,.12)
    both(({P})=>{const strip=(a,b,c,d,h,ink)=>{const [x,z]=P((a+b)/2,(c+d)/2),y=ground(x,z);k.using({ink:ink||HEDGE,kind:LEAVES,loose:true},()=>k.solid(turned([P(a,c),P(b,c),P(b,d),P(a,d)]),y-.3,y+h,{under:false}))}
      for(const [v0,v1] of [[-140,-110],[-203,-180]]){for(const a of [30,35.4,41.8,46.6])for(const v of v0<-190?[-199.5,-194.6,-188.4,-183.6]:[-135.8,-130.4,-124.2,-118.6]){const w=1.75;strip(a-w,a+w,v-w,v-w+.45,.55);strip(a-w,a+w,v+w-.45,v+w,.55);strip(a-w,a-w+.45,v-w,v+w,.55);strip(a+w-.45,a+w,v-w,v+w,.55);strip(a-w+.5,a+w-.5,v-w+.5,v+w-.5,.22,'#71604a')}}
      for(let v=-203;v<-111;v+=6.3){strip(24.8,27.8,v,v+4.9,1.7);strip(53.6,56.6,v,v+4.9,1.7)}for(const v of [-112,-140.5,-179,-206.5]){strip(28.6,40,v-1.2,v+1.2,1.5);strip(42.6,53,v-1.2,v+1.2,1.5)}
      for(const v of [-143.6,-175.4])for(let a=29.5;a<53;a+=4.6){const [x,z]=P(a,v);p.tree(x,z,{kind:'round',h:6.5,ink:'#56753a'})}
      for(const [a,v,h] of [[32,-149,6],[40,-152,7],[48,-150,6],[34,-159,7],[43,-161,6],[50,-160,7],[31,-168,7],[39,-169,6],[47,-168,7]]){const [x,z]=P(a,v);p.tree(x,z,{kind:'round',h,ink:'#5f7a3c'})}})
    for(const [u,v] of [[4,-10],[6,-8],[19,12],[13,48],[-6,-60],[2,-62],[28,-56],[12,-100],[40,-14]])p.person(...L(u,v),undefined,{y:Y(u,v)+.02})
    for(const [u,v,ink] of [[6.5,8,'#e8e5de'],[18.5,10,'#c23b34']]){const [x,z]=L(u,v),y=Y(u,v);plain('#dcdedb',()=>k.cone(x,z,.07,.04,y,y+8,6));k.using({ink,kind:PLAIN,loose:true},()=>k.beam([x+.08,y+6.4,z],[x+1.1,y+6.4,z+.3],.04,2.6))}
  }
}

export const castle=surveyed({
  id:'rastatt',name:['Rastatt Palace','Schloss Rastatt'],place:['Rastatt, Baden-Württemberg','Rastatt, Baden-Württemberg'],spot:[8.20492,48.85889],zero:122.3,office:'bw',survey:245,reach:215,park:120,
  look:{loose:true,parts:[[-58,30],[-58,72],[81,-20],[80,79],[85,40]].map(([u,v])=>[...L(u,v),{wall:[PALE,PLASTER]}]),wall:['#dfcfae',PLASTER],roof:['#8e5a47',3],windows:{wide:1.15,high:1.7,every:4.8,story:3.7},openings:(k,ground,data)=>{for(const b of data){const q=(b.foot[0]||b.points.map(o=>[o[0],o[2]])).map(o=>own(...o)),n=q.length,a=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(HOUSES.some(([c,d,e,f])=>a>c&&a<d&&v>e&&v<f))b.skip=true}return []}},
  level:[[box(MID-11.4,MID+11.4,57.5,75),ramp],[box(MID-38,MID+38,57.5,68.2),.02],[box(MID-38,MID+38,68.2,78),(x,z,n)=>Math.min(n,-2.95)]],clear:(x,z)=>{const [u,v]=own(x,z);return u>-108&&u<79&&v>-58&&v<76},
  more,sun:[210,42],woods:[170,.05],home:[at(11,10,6),238.2,34,185],mini:{view:[at(8,0,6),225,36,250],foot:-6},table:[...L(-4,8),122,72],
  stages:[[2025,['Today','Heute'],['The residence of the margraves of Baden-Baden, now home to museums.','Die Residenz der Markgrafen von Baden-Baden, heute Sitz von Museen.']]],
  sights:[[['Court front','Hofseite'],at(11.4,-22,9),238.2,10,72],[['Gable and Jupiter','Giebel und Jupiter'],at(11.4,-24,25),225,6,32],[['Arcades','Arkaden'],at(-28,25,6),140,10,46],[['Right wing','Rechter Flügel'],at(50,20,7),340,14,70],[['Roof and domes','Dach und Kuppeln'],at(11,-33,24),262,30,75],[['Palace church','Schlosskirche'],at(-90,-10,8),283,24,62],[['Garden front','Gartenseite'],at(4,-44,8),72,10,95],[['Way up from the town','Aufgang von der Stadt'],at(11.4,66,3),238.2,12,34],[['Garden','Garten'],at(12,-150,0),238.2,42,190],[['From above','Von oben'],at(5,10,0),238.2,62,230]],
  story:[['A hunting lodge was planned here at first. In 1700 Margrave Ludwig Wilhelm of Baden-Baden, called the Turkish Louis for his victories over the Ottomans, decided to turn it into a residence after the model of Versailles. His architect was the Italian Domenico Egidio Rossi.','Zuerst war hier ein Jagdschloss geplant. 1700 beschloss Markgraf Ludwig Wilhelm von Baden-Baden, wegen seiner Siege über die Osmanen Türkenlouis genannt, daraus eine Residenz nach dem Vorbild von Versailles zu machen. Sein Architekt war der Italiener Domenico Egidio Rossi.'],
    ['The family moved into a side wing in 1705. It is the oldest baroque residence on the Upper Rhine. The margrave’s widow Sibylla Augusta ruled the country after his death and gave the palace its church.','1705 zog die Familie in einen Seitenflügel. Es ist die älteste Barockresidenz am Oberrhein. Nach dem Tod des Markgrafen regierte seine Witwe Sibylla Augusta das Land und gab dem Schloss seine Kirche.'],
    ['Diplomats met here twice. In 1714 Villars and Prince Eugene agreed on the Peace of Rastatt after months of talks. From 1797 to 1799 a congress discussed the future of the Empire.','Zweimal trafen sich hier Diplomaten. 1714 einigten sich Villars und Prinz Eugen nach monatelangen Verhandlungen auf den Frieden von Rastatt. Von 1797 bis 1799 beriet ein Kongress über die Zukunft des Reichs.'],
    ['The court left in 1771, when the house of Baden-Baden died out and Baden-Durlach inherited. Rastatt became a fortress; in July 1849 the last troops of the Baden revolution surrendered here. A memorial to the freedom movements in German history has been in the palace since 1974.','1771 starb das Haus Baden-Baden aus, Baden-Durlach erbte, und der Hof verließ das Schloss. Rastatt wurde Festung; im Juli 1849 ergaben sich hier die letzten Truppen der badischen Revolution. Seit 1974 erinnert eine Gedenkstätte im Schloss an die Freiheitsbewegungen in der deutschen Geschichte.']],
  sources:[['LEO-BW: Schloss Rastatt (German)','https://www.leo-bw.de/detail-gis/-/Detail/details/DOKUMENT/lmb_museen/687/Schloss+Rastatt'],['Town of Rastatt: town history','https://rastatt.de/my-rastatt/city-portrait/city-history/history'],['Bundesarchiv: Revolutionsmuseum Rastatt (German)','https://www.bundesarchiv.de/revolutionsmuseum'],['Alle Burgen: Rastatt (German)','https://www.alleburgen.de/bd.php?id=11873']],
  about:['Plan, eaves, ridges and ground come from the official 3D survey and surface model of Baden-Württemberg, garden and court from its aerial picture. The fronts are drawn by hand after aerial photographs. Estimated are the south end of the main house, the outer sides of the wings, the yards between palace and church, the church front below its cornice, and how the figures and arms look. Two trees before the way up from the street are left out so that it can be seen. The houses of the town have real outlines and roofs, but windows by rule. The rooms are not shown.','Grundriss, Traufen, Firste und Gelände stammen aus der amtlichen 3D-Vermessung und dem Oberflächenmodell von Baden-Württemberg, Garten und Hof aus dem Luftbild. Die Fassaden sind von Hand nach Luftaufnahmen gezeichnet. Geschätzt sind die Südseite des Hauptbaus, die Außenseiten der Flügel, die Höfe zwischen Schloss und Kirche, die Kirchenfront unter dem Gesims sowie das Aussehen von Figuren und Wappen. Zwei Bäume vor dem Aufgang von der Straße fehlen, damit man ihn sieht. Die Häuser der Stadt haben echte Umrisse und Dächer, aber Fenster nach Regel. Die Räume sind nicht gezeigt.']
})
