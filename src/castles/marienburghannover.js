import {surveyed} from './survey.js'
import {askew,axes,wings} from './wings.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,BRICK,COBBLE,DARK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after 18 photographs from the ground and the air; plan and heights after the surface model of Lower Saxony. The castle has axes of its own:
// u along the south front to the east, v to the south, 0, 0 in the court before the keep. Heights are metres over 130: the court lies at 6.2, the terrace at 6.5.
const WALL='#ccc2a7',FINE='#d5caad',ROUGH='#bfb498',TRIM='#dcd2b8',SLATES='#6c727b',TILE='#69645f',RED='#8d4b36',WINE='#6f3a30',LEAD='#8fa0ae',COPPER='#7fb39c',BRICKS='#c08a6c',COURT=6.2,TERRACE=6.5
const L=askew(.9588,.284),{W,box}=axes(L),WEST=axes(L,[-29.75,-24.1],[-.729,-.684]),EAST=axes(L,[23.6,-23.1],[.753,-.658])
const RONDEL=[-2.9,-50],LIBRARY=[-33.9,21.2]
const EDGE=[[-20,25],[-20,34],[-10.3,44.2],[4.2,44.2],[14,34.5],[14,25]]

function more(k,ground,p){
  const m=carpenter(k,{stone:WALL,trim:TRIM,roof:SLATES,bar:RED}),{loose,block,arch,frieze,finial,figure}=m
  const {item,solid,wall,plane,tube,ridge,bell,vane,smoke,band,win,pair,shaped}=wings(k,m,L,{wall:WALL,trim:TRIM,tile:TILE,slate:SLATES,copper:COPPER,casement:RED,door:'#743631',chimney:'#c49a72'})
  /** Breastwork with merlons on small arches. */
  const crenel=(f,y,{a=0,b=f.long,o=.28,merlon=.95,gap=.62,h=.62,breast=.5,thick=.5,hang=true,ink=WALL}={})=>{
    const n=Math.max(1,Math.round((b-a-merlon)/(merlon+gap))),e=(b-a-merlon)/n
    if(hang)frieze(f,a,b,y-.2,{every:.7,drop:.5,out:o-.04,top:.2,ink:FINE});k.using({ink,kind:ASHLAR},()=>{block(f,a-o,b+o,y,y+breast,o,o-thick);for(let i=0;i<=n;i++)block(f,a+i*e-(i?0:o),a+i*e+merlon+(i===n?o:0),y+breast-.02,y+breast+h,o,o-thick)})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++)block(f,a+i*e-.05-(i?0:o),a+i*e+merlon+.05+(i===n?o:0),y+breast+h,y+breast+h+.12,o+.07,o-thick-.07);for(let i=0;i<n;i++)block(f,a+i*e+merlon,a+(i+1)*e,y+breast,y+breast+.08,o+.04,o-thick-.04)})}
  /** The same around a round or eight-sided body. */
  const crown=(ring,y,{out=.35,merlon=.8,gap=.55,breast=.5,high=.6,thick=.32}={})=>k.using({ink:WALL,kind:ASHLAR},()=>{k.corbels(ring,y-.75,{out,high:.75,wide:.26,every:.75});const big=ring.map(([x,z])=>{const c=ring.reduce((q,r)=>[q[0]+r[0]/ring.length,q[1]+r[1]/ring.length],[0,0]),l=Math.hypot(x-c[0],z-c[1]);return [x+(x-c[0])/l*(out+.05),z+(z-c[1])/l*(out+.05)]});k.solid(big,y-.05,y+.12);k.parapet(big,y+.1,{thick,breast,high,merlon,gap,loops:false,cope:TRIM})})

  /** Three lights, the middle one higher, under a stepped frame. */
  const steps=(f,c,y,h=2.1)=>{loose(TRIM,PLAIN,()=>{block(f,c-1.75,c-.62,y+h+.02,y+h+.24,.12);block(f,c+.62,c+1.75,y+h+.02,y+h+.24,.12);for(const s of [-1,1]){block(f,c+s*.75-.12,c+s*.75+.12,y+h+.02,y+h+1.05,.12);block(f,c+s*1.65-.1,c+s*1.65+.1,y+h-.3,y+h+.1,.1)}block(f,c-.85,c+.85,y+h+1,y+h+1.22,.12)});return [...win(f,c-.98,y,h,{n:1,w:.7}),...win(f,c,y,h+.75,{n:1,w:.7}),...win(f,c+.98,y,h,{n:1,w:.7})]}
  /** A tall pointed window with tracery. */
  const tracery=(f,c,y,w,h,{n=2,ink=TRIM,glass='pane'}={})=>{const s=y+h-w*.95,o=-.1;loose(ink,PLAIN,()=>{for(const e of [-1,1])block(f,c+e*(w/2+.12)-.12,c+e*(w/2+.12)+.12,y,s+.1,.09);block(f,c-w/2-.3,c+w/2+.3,y-.22,y,.18)
      const P=(q,y1,d)=>spot(f,c+q,d,y1),R=w;for(const e of [-1,1])for(let i=0;i<5;i++){const t=j=>{const a=j/5*1.047;return [e*(w/2-w*(1-Math.cos(a)))*1.02+e*.1*(1-j/5),s+Math.sin(a)*R+.12*j/5]},[a,b]=[t(i),t(i+1)];k.beam(P(a[0],a[1],.03),P(b[0],b[1],.03),.24,.2)}
      for(let i=1;i<n;i++)block(f,c-w/2+w*i/n-.05,c-w/2+w*i/n+.05,y,s+.1,o,-.34);block(f,c-w/2,c+w/2,y+(s-y)*.45,y+(s-y)*.45+.09,o,-.34);const e=w/n/2;for(let i=0;i<n;i++){const q=-w/2+w*(i+.5)/n;for(const d of [-1,1])k.beam(P(q+d*e,s,o-.1),P(q,s+e*1.5,o-.1),.08,.12)}
      const r=w*.18;for(let i=0;i<8;i++){const a=i*.7854;k.beam(P(Math.cos(a)*r,s+w*.42+Math.sin(a)*r,o-.1),P(Math.cos(a+.7854)*r,s+w*.42+Math.sin(a+.7854)*r,o-.1),.08,.12)}})
    return [[f.at(c),y,'pointed',w,h,.42,glass]]}
  /** A pointed or round recess whose back carries a small window: an outline of stone on the wall. */
  const niche=(f,c,y,w,h,ink=TRIM)=>loose(ink,PLAIN,()=>{const s=y+h-w*.86,q=[];for(const e of [-1,1])for(let i=0;i<6;i++){const t=j=>[c+e*(w/2-w*(1-Math.cos(j/6*1.047))),s+Math.sin(j/6*1.047)*w];q.push([t(i),t(i+1)])}for(const [a,b] of q)k.beam(spot(f,a[0],.05,a[1]),spot(f,b[0],.05,b[1]),.2,.18);for(const e of [-1,1])block(f,c+e*w/2-.1,c+e*w/2+.1,y,s,.12)})
  /** A gate: a pointed way through, its arch in dressed stone. */
  const gate=(f,c,y,w,h,deep=4)=>{niche(f,c,y,w+.5,h+.35,FINE);niche(f,c,y,w+1.1,h+.75,TRIM);return [[f.at(c),y,'pointed',w,h,deep,'dark']]}
  /** The wall of a gable in steps over a face, top its highest step. */
  const stepped=(f,y,top,n,{c=f.long/2,half=f.long/2,narrow=.8,ops=[],y0=y-1,thick=.55}={})=>{
    const side=[];for(let i=0;i<=n;i++){const w=half-(half-narrow)*i/n,b=y+(top-y)*(i+.55)/(n+.55),a=i?y+(top-y)*(i-.45)/(n+.55):y0;side.push([w,a],[w,b])}
    shaped(f,side,{c,ops,thick,cope:0})
    loose(TRIM,PLAIN,()=>{for(let i=1;i<side.length;i+=2){const [w,q]=side[i],v=side[i+1]?.[0]??0;for(const s of [-1,1])block(f,Math.min(c+s*w+s*.08,c+s*v-s*.02),Math.max(c+s*w+s*.08,c+s*v-s*.02),q,q+.14,.09,-thick-.09)}})}
  /** Two-part cross of stone on a wall. */
  const cross=(f,c,y,s=.45)=>loose('#3a342c',DARK,()=>{block(f,c-.07,c+.07,y-s,y+s,.02);block(f,c-s*.6,c+s*.6,y+.02,y+.16,.02)})
  /** Dormers. red: a wooden one under a steep gable; else of stone with a pointed roof. o: how far its front lies behind the face. */
  const dormer=(f,c,y,o,{slope,red=false,w=1.1,h=1.35}={})=>{
    const g=f.part(c-w/2,c+w/2,-o),back=t=>-(y+t-y)/slope-.1,q=(a,d,t)=>spot(g,w/2+a,d,y+t)
    loose(red?RED:FINE,red?WOOD:ASHLAR,()=>{block(g,0,w,-.6+y,y+h,0,-h/slope-.3);k.polygon([q(-w/2-.05,.02,h),q(w/2+.05,.02,h),q(0,.02,h+w*(red?1.25:.95))])})
    loose('#343b41',GLASS,()=>{for(const s of [-1,1])k.quad(q(s*w*.21-w*.16,.035,.2),q(s*w*.21+w*.16,.035,.2),q(s*w*.21+w*.16,.035,h-.1),q(s*w*.21-w*.16,.035,h-.1))})
    const t=h+w*(red?1.3:1);loose(red?TILE:SLATES,PLAIN,()=>{k.quad(q(-w/2-.16,.14,h-.14),q(0,.14,t),q(0,back(t),t),q(-w/2-.16,back(h),h-.14));k.quad(q(w/2+.16,.14,h-.14),q(w/2+.16,back(h),h-.14),q(0,back(t),t),q(0,.14,t))})
    if(!red)loose(TRIM,PLAIN,()=>{const [x,z]=g.at(w/2,0);k.cone(x,z,.1,.05,y+t-.1,y+t+.5,6);k.cone(x,z,.16,.05,y+t+.5,y+t+.72,6)})}
  /** A dormer of the south front under a tall pointed roof of lead. */
  const hat=(f,c,y,o)=>{const [x,z]=f.at(c,-o);loose('#93806a',WOOD,()=>k.solid(arc(x,z,.95,f.turn+45,f.turn+405,4),y-.3,y+1.05));loose('#2e3338',GLASS,()=>{const g=f.part(c-.5,c+.5,-o+.69);block(g,.08,.46,y+.1,y+.95,.02);block(g,.54,.92,y+.1,y+.95,.02)});loose('#8c98a5',PLAIN,()=>{const r=(q,t)=>arc(x,z,q,f.turn+22.5,f.turn+382.5,8).map(([a,b])=>[a,t,b]),list=[[1.4,y+1],[.88,y+1.6],[.44,y+2.6],[.02,y+3.8]].map(([a,b])=>r(a,b));for(let i=1;i<4;i++)for(let j=0;j<8;j++){const e=(j+1)%8,[A,B]=[list[i-1],list[i]];k.quad(A[e],A[j],B[j],B[e])}k.cone(x,z,.04,.02,y+3.7,y+4.5,5)})}
  /** A slim corner turret under a pointed roof. */
  const pinnacle=(q,r,[y0,y1,y2,y3],n=8)=>{k.using({ink:FINE,kind:ASHLAR},()=>{k.cone(...q,.12,r,y0,y1,n);k.solid(arc(...q,r,0,360,n),y1,y2)});loose(TRIM,PLAIN,()=>{for(const y of [y1,y2-.25])k.cone(...q,r+.12,r+.12,y,y+.2,n)});loose('#2e3338',DARK,()=>{for(let i=0;i<4;i++){const a=i*1.5708+.6,g=F([q[0]+Math.sin(a)*(r-.02)-Math.cos(a)*.15,q[1]-Math.cos(a)*(r-.02)-Math.sin(a)*.15],[q[0]+Math.sin(a)*(r-.02)+Math.cos(a)*.15,q[1]-Math.cos(a)*(r-.02)+Math.sin(a)*.15]);block(g,.02,.28,y2-1.4,y2-.6,.03)}});bell(q,[[r+.22,y2],[r*.72,y2+(y3-y2)*.14],[r*.36,y2+(y3-y2)*.42],[.03,y3]],'#8c98a5',n);vane(q,y3,1.1)}

  item(['Main tower','Hauptturm'],['The tower holds the great staircase. An eight-sided tower stands on its battlements, four round turrets hang at its corners.','Der Turm birgt das große Treppenhaus. Auf seinen Zinnen steht ein achteckiger Turm, an seinen Ecken hängen vier runde Türmchen.'],keep)
  item(['South wing','Südflügel'],['The front towards the Leine valley, with the rooms of the royal family. In its middle a stepped gable, and before it the polygonal bay that opens on the terrace.','Die Schauseite zum Leinetal mit den Räumen der königlichen Familie. In ihrer Mitte ein Staffelgiebel, davor der vieleckige Erker, der sich zur Terrasse öffnet.'],south)
  item(['Library tower','Bibliotheksturm'],['The round tower at the southwest corner. The Queen’s Library lies in it, a round room under a painted vault that rests on one column in the middle.','Der runde Turm an der Südwestecke. In ihm liegt die Bibliothek der Königin, ein runder Raum unter einem bemalten Gewölbe, das auf einer Säule in der Mitte ruht.'],library)
  item(['West wing','Westflügel'],['Two storeys of rooms towards the garden, with a bay window under small stepped gables.','Zwei Geschosse mit Räumen zum Garten, mit einem Erker unter kleinen Staffelgiebeln.'],west)
  item(['Western gate','Westliches Tor'],['Two stout round towers guard the way out to the west. On the side of the court, stair turrets with rising windows stand on both sides of the arch.','Zwei mächtige Rundtürme bewachen den Ausgang nach Westen. Zum Hof stehen Treppentürme mit ansteigenden Fenstern zu beiden Seiten des Bogens.'],westGate)
  item(['North wing','Nordflügel'],['Rooms for the household, with wooden galleries towards the court and the clock gable over the way to the stables.','Wirtschaftsräume mit hölzernen Galerien zum Hof und dem Uhrengiebel über dem Weg zu den Ställen.'],north)
  item(['Rondel','Rondell'],['A curved wall closes the yard of the stables in the north. Its battlements stand on wide flat arches.','Eine gebogene Mauer schließt im Norden den Hof der Ställe ab. Ihre Zinnen stehen auf weiten flachen Bögen.'],rondel)
  item(['Bridge gate','Brückentor'],['The main way in: a bridge, a square gate tower with a bay window over the arms, and a slim round tower on either side.','Der Hauptzugang: eine Brücke, ein viereckiger Torturm mit einem Erker über dem Wappen und ein schlanker Rundturm auf jeder Seite.'],eastGate)
  item(['Chapel','Schlosskapelle'],['The chapel stands in the middle of the east wing. A rose window lights it from the court, tall windows from its choir over the slope. The slender copper spire rides on its roof.','Die Kapelle steht in der Mitte des Ostflügels. Vom Hof erhellt sie eine Fensterrose, vom Chor über dem Hang hohe Fenster. Auf ihrem Dach reitet der schlanke Dachreiter aus Kupfer.'],chapel)
  item(['East wing and corner tower','Ostflügel und Eckturm'],['The slope falls away here, so the wing has a storey more. The eight-sided corner tower carries the steepest roof of the castle.','Hier fällt der Hang ab, darum hat der Flügel ein Geschoss mehr. Der achteckige Eckturm trägt das steilste Dach des Schlosses.'],east)
  item(['Terrace','Terrasse'],['A terrace over arched walls before the south front, with battlements and round corner turrets, partly of red brick.','Eine Terrasse über gewölbten Mauern vor der Südfront, mit Zinnen und runden Ecktürmchen, zum Teil aus rotem Backstein.'],terrace)

  function keep(){
    const [a,b,c,d]=[-9.7,3.6,.6,13.9],y1=31.3,top=34.5
    for(const s of ['n','w','e','s']){
      const f=W(s,...s==='n'||s==='s'?[a,b]:[c,d],{n:c,s:d,w:a,e:b}[s]),h=f.long/2,ops=[]
      const mid=s==='n'||s==='w'
      if(s==='n'){ops.push([f.at(h),7.3,'pointed',1.9,3.9,.9,'door'],...tracery(f,h,13.3,1.9,6.2,{n:3}));loose(FINE,PLAIN,()=>{for(const e of [-1,1]){block(f,h+e*1.75-.32,h+e*1.75+.32,6.2,12.2,.5);const [x,z]=f.at(h+e*1.75,.25);k.cone(x,z,.3,.02,12.2,14.6,4)}block(f,h-2.1,h+2.1,12,12.7,.42);for(let i=0;i<5;i++)block(f,h-2.3-(4-i)*.12,h+2.3+(4-i)*.12,6.1+i*.22,6.32+i*.22,.5+(4-i)*.36)});for(let i=0;i<3;i++)niche(f,h,7.3,2.1+i*.36,4.05+i*.3,i%2?TRIM:FINE)}
      if(s!=='s')for(const e of s==='n'?[-4.1,4.1]:[-4.1,0,4.1]){niche(f,h+e,12.4,2.3,6.9);ops.push(...win(f,h+e,13.6,3.5,{n:1,w:.55,ink:null}))}
      if(mid||s==='e')for(const e of [-4.1,0,4.1])ops.push(...win(f,h+e,23,3.3,{n:1,w:.8,kind:'pointed',ink:null}))
      wall(f,s==='s'?20:5,y1,ops);k.using({ink:ROUGH,kind:ASHLAR},()=>{for(const e of s==='n'?[[-.35,h-2.1],[h+2.1,f.long+.35]]:s==='s'?[]:[[-.35,f.long+.35]])block(f,...e,5,11.3,.35)});if(s!=='s'){band(f,11.2,{o:.42,h:.24,a:s==='n'?0:0,...s==='n'?{b:h-2.2}:{}});if(s==='n')band(f,11.2,{o:.42,h:.24,a:h+2.2})}
      for(const [q,y] of [[-5.6,28],[-2,28.6],[2,28.6],[5.6,28],[-2,21.6],[2,21.6]])if(s!=='s'||y>25)cross(f,h+q,y)
      // The upper storey stands out on corbels, with small square windows.
      loose(FINE,PLAIN,()=>{for(let q=1.6;q<f.long-1.4;q+=.92){block(f,q-.2,q+.2,y1-1.15,y1-.55,.28);block(f,q-.2,q+.2,y1-.55,y1,.5)}})
      const g=f.part(-.5,f.long+.5,.5),o=[];for(let i=0;i<6;i++)o.push([g.at(2.6+i*(g.long-5.2)/5),32.1,'rect',.55,.75,.3,'dark']);wall(g,y1,top-.4,o);band(g,y1-.05,{h:.22,o:.08});band(g,33.4,{h:.16,o:.08});crenel(g,top-.4,{a:1.2,b:g.long-1.2,o:.05,merlon:1.05,gap:.7,breast:.75,h:.75,hang:false})}
    k.using({ink:LEAD,kind:PLAIN},()=>k.lid(box(a-.4,b+.4,c-.4,d+.4),top-.3))
    for(const [i,[u,v]] of [[a-.2,c-.2],[b+.2,c-.2],[a-.2,d+.2],[b+.2,d+.2]].entries()){
      const q=L(u,v),r=1.5;k.using({ink:WALL,kind:ASHLAR},()=>{k.cone(...q,.2,1.1,27.4,29,16);k.cone(...q,1.1,1.62,29,30.4,16);tube(q,r,14,30.4,39.3,{openings:[20,110,200,290].flatMap(t=>[[t,32.2,'rect',.5,.75,.3,'dark'],[t+30,37.6,'round',.5,1.2,.3,'dark']])})})
      loose(TRIM,PLAIN,()=>{for(const [y,o] of [[30.3,.26],[31.6,.12],[33.6,.14],[35.6,.14],[39,.2]])k.cone(...q,r+o,r+o,y,y+.24,20);k.cone(...q,r+.16,r+.16,36.4,37.1,20)})
      bell(q,[[2.05,39.2],[1.35,40],[.8,41.6],[.38,43.8],[.12,45.6],[.05,46.6]],SLATES,20);vane(q,46.6,2.2);void i}
    // The eight-sided tower.
    const q=L(-3,7.5),r=4.55,ring=arc(...q,r,6,366,8),t=ring.map((s,i)=>F(ring[(i+1)%8],s))
    for(const [i,f] of t.entries()){const h=f.long/2,o=i%2?win(f,h,35.2,2.5,{n:2,w:.62,gap:.35,kind:'pointed',ink:null}):[[f.at(h),34.5,'pointed',.9,2.2,.4,i===4?'door':'pane']];o.push(...win(f,h,44.4,1.9,{n:1,w:.55,kind:'pointed',ink:null}),[f.at(h-.7),40+(i%3)*.8,'rect',.24,.9,.3,'dark']);wall(f,34,50.2,o);band(f,38.6,{h:.14,o:.06});band(f,47.2,{h:.16,o:.08})
      loose(FINE,PLAIN,()=>{for(const e of [-1,0,1])arch(f,h+e*1.1,47.4,48.5,.4,.15,.24,6);block(f,-.05,f.long+.05,49.1,49.6,.3)});crenel(f.part(-.1,f.long+.1,.25),49.6,{o:.06,merlon:.8,gap:.55,breast:.8,h:.8,hang:false,thick:.4})}
    for(const s of arc(...q,r+.42,6,366,8))loose(FINE,PLAIN,()=>{k.cone(...s,.1,.34,46.6,48.2,8);k.solid(arc(...s,.32,0,360,4),48.2,52.4);k.cone(...s,.4,.02,52.4,53.9,4);k.cone(...s,.05,.16,53.7,54,6);k.cone(...s,.16,.02,54,54.4,6)})
    k.using({ink:LEAD,kind:PLAIN},()=>k.lid(ring,50.3));loose('#a9b4bb',IRON,()=>{const g=arc(...q,2.7,51,411,4);g.forEach((s,i)=>{const e=g[(i+1)%4];for(const y of [51,51.5,52.1])k.beam([s[0],y,s[1]],[e[0],y,e[1]],.04);k.beam([s[0],50.3,s[1]],[s[0],52.1,s[1]],.06)})})
    m.flag(q[0],50.3,q[1],8.5,['#f2efe4','#d9a92f'],70)
  }

  function south(){
    const ridgeV=16.4,high=26.6
    // Front to the terrace, with crenellated parapet.
    for(const [a,b,list] of [[-26.6,-10,[-24.2,-21,-17.7,-14.4,-11.6]],[3.7,20,[5.2,8.2,11.4,14.8,17.9]]]){
      const f=W('s',a,b,25.2),q=list.map(f.of),east=a>0;wall(f,east?1.5:4.5,19.1,[...pair(f,q,13.7,2.3,{w:.68}),...(east?q.flatMap((c,i)=>i===2?[[f.at(c),6.6,'rect',1.35,2.7,.35,'door']]:win(f,c,8.2,2.3,{w:.68})):pair(f,q,8.2,2.3,{w:.68})),...(east?pair(f,q.slice(3),3.6,1.4,{w:.5}):[])])
      band(f,12.6,{h:.12,o:.05});band(f,7.2,{h:.24,o:.2});crenel(f,19.1,{merlon:.9,gap:.65})
      for(const c of [-23.2,-19.6,-16.2,-12.9].map(t=>east?-6.2-t+.3:t))hat(f,f.of(c),20.2,2.4)
      if(east)loose(TRIM,PLAIN,()=>block(f,q[2]-1,q[2]+1,9.6,10.6,.06))}
    k.using({ink:LEAD,kind:PLAIN},()=>{k.lid(box(-26.6,-9.8,22.6,25.2),19.15);k.lid(box(3.6,20,22.6,25.2),19.15)})
    plane([[-28,23.3,19.4],[21,23.3,19.4],[21,ridgeV,high],[-28,ridgeV,high]]);plane([[21,7.7,17.7],[-28,7.7,17.7],[-28,ridgeV,high],[21,ridgeV,high]]);ridge([-28,ridgeV],[21,ridgeV],high)
    // Sides towards the court, left and right of the keep.
    const w=W('n',-26,-9.7,8);wall(w,5,17.9,[...[-11.8,-14.6,-17.5,-20.4,-23.2].flatMap(c=>[...win(w,w.of(c),8.2,3.5,{n:1,w:1.5,kind:'pointed',rail:.66}),...win(w,w.of(c),13.6,1.9,{w:.68}),...(c<-15?[[w.at(w.of(c)),6.5,'rect',.9,.45,.4,'dark']]:[])])])
    const e=W('n',3.6,20.4,8);wall(e,5,17.9,[...[6,9.2,12.4,15.6].flatMap(c=>[...win(e,e.of(c),8.2,3.3,{n:1,w:1.4,kind:'pointed',rail:.66}),...win(e,e.of(c),13.6,1.9,{w:.68})])])
    for(const f of [w,e]){band(f,7.4,{o:.16});band(f,17.6,{h:.26,o:.22})}
    for(const [f,l,r] of [[w,[-13.2,-20.6],[-11.4,-15.2,-18.6,-22.8]],[e,[8,14.6],[6,10.6,12.6]]]){for(const c of l)dormer(f,f.of(c),18,-.02,{slope:1.02,w:1.5,h:1.6});for(const c of r)dormer(f,f.of(c),19.9,2.1,{slope:1.02,red:true})}
    for(const [u,y] of [[-15,26.6],[-16.5,26.6],[-24,26.4],[11,26.6],[8,26.6],[17.4,26.4]])smoke(u,ridgeV+(y>26.5?-.5:.6),y+.3)
    // The middle with its gable.
    const a=-10,b=3.7,v=29.6,mid=(a+b)/2,f=W('s',a,b,v),h=f.long/2
    wall(f,4.5,21.5,[[f.at(h),15.6,'rect',1.7,3.4,.4,'door'],...tracery(f,h-3.6,16.2,1.3,3.4),...tracery(f,h+3.6,16.2,1.3,3.4)]);stepped(f,21.5,29.4,6,{narrow:.95,y0:21.5,ops:[...win(f,h,22.2,2.1,{w:.62}),...tracery(f,h,25,1.3,2.6)]});niche(f,h,21.6,2.3,6.9)
    for(const s of ['w','e']){const g=W(s,25.2,v,s==='w'?a:b),c=g.long/2;wall(g,4.5,21.2,[...tracery(g,c,8.2,1.5,5,{n:2}),...win(g,c,15.6,2.4,{w:.6})]);crenel(g,20.9,{merlon:.8,gap:.55})}
    band(f,12.6,{h:.14,o:.06});band(f,7.2,{h:.24,o:.2})
    plane([[a+.5,v-.5,21.6],[a+.5,ridgeV,21.6],[mid,ridgeV,28.1],[mid,v-.5,28.1]]);plane([[b-.5,ridgeV,21.6],[b-.5,v-.5,21.6],[mid,v-.5,28.1],[mid,ridgeV,28.1]]);plane([[a+.5,ridgeV,21.6],[b-.5,ridgeV,21.6],[mid,14,28.1]]);ridge([mid,14],[mid,v-.5],28.1);smoke(mid+.2,19.5,28.2)
    for(const u of [a+.1,b-.1])pinnacle(L(u,v),1,[13.6,16.2,23.4,29.4]);const top=L(mid,v-.3);k.using({ink:FINE,kind:ASHLAR},()=>k.solid(arc(...top,.75,6,366,8),28.6,31.2));loose('#2e3338',DARK,()=>k.cone(...top,.77,.77,29.8,30.7,8));bell(top,[[1,31.2],[.5,32],[.04,34.3]],'#8c98a5',8);vane(top,34.3,1)
    // The bay on the terrace: five sides, open work of windows below a balcony.
    const bay=[[-7.9,29.6],[-7.9,31.6],[-5.6,34.3],[-.7,34.3],[1.6,31.6],[1.6,29.6]].map(q=>L(...q))
    for(let i=1;i<bay.length;i++){const g=F(bay[i-1],bay[i]),n=i===3?2:1;const c=n===2?[g.long*.27,g.long*.73]:[g.long/2],s=i===1||i===5?1:1.6;wall(g,5,14.2,[...c.flatMap(q=>tracery(g,q,10.1,s,3.5)),...c.map(q=>[g.at(q),6.6,'rect',s,2.6,.35,i===1||i===5?'pane':'door'])],FINE);band(g,9.5,{h:.2,o:.12});band(g,14.1,{h:.3,o:.28});m.balustrade(g,.1,g.long-.1,14.4,{h:.95,every:1.8,step:.26,out:.05,ink:TRIM})
      loose(TRIM,PLAIN,()=>{for(const u of [.02,g.long-.02]){const [x,z]=g.at(u,.18);k.solid(arc(x,z,.36,g.turn+45,g.turn+405,4),5,12.8);k.cone(x,z,.42,.02,12.8,14.6,4)}})}
    k.using({ink:LEAD,kind:PLAIN},()=>k.lid(bay,14.42))
    // Way through to the terrace.
    loose('#8f8371',PLAIN,()=>{for(let i=0;i<9;i++){const g=W('s',10.4,13.6,26+i*.34);block(g,0,3.2,3+0*i,6.4-i*.02,.34,0)}})
  }

  function library(){
    const q=L(...LIBRARY),r=6.15,open=[],turns=[118,152,186,220,254,288,322],side=(t,w)=>{const a=(t-16.5+16.5)*Math.PI/180,x=q[0]+Math.sin(a)*r,z=q[1]-Math.cos(a)*r;return F([x-Math.cos(a)*-w/2*-1*-1,z+Math.sin(a)*w/2*-1],[x+Math.cos(a)*w/2*-1,z+Math.sin(a)*w/2*-1*-1])}
    // Flat places on the round wall for its windows.
    const flat=t=>{const a=t/57.2958,n=[Math.sin(a),-Math.cos(a)],d=[n[1],-n[0]],c=[q[0]+n[0]*(r-.03),q[1]+n[1]*(r-.03)];return F([c[0]-d[0]*1.45,c[1]-d[1]*1.45],[c[0]+d[0]*1.45,c[1]+d[1]*1.45])};void side
    const ring=[];for(const t of Array.from({length:12},(_,i)=>i*30-1)){const f=flat(t);ring.push(f.at(2.9),f.at(0))}
    const shaft=ring;k.using({ink:ROUGH,kind:ASHLAR},()=>k.cone(...q,r+.35,r+.12,1.5,7.6,40))
    for(let i=0;i<12;i++){const t=i*30-1,f=flat(t),h=1.45,out=t>85&&t<350,ops=[]
      if(out){ops.push([f.at(h),7.9,'round',1.1,2.5,.4,'door']);ops.push(...win(f,h,13,1.9,{n:2,w:.74,gap:.3,kind:'round',frame:false,ink:null}),[f.at(h),15.25,'rect',.001,.001,.1,'dark']);ops.push(...win(f,h,22.6,2,{n:2,w:.78,gap:.24}))
        loose(TRIM,PLAIN,()=>{block(f,h-1.05,h+1.05,12.75,13,.16);for(const e of [-1,1])block(f,h+e*.98-.12,h+e*.98+.12,13,15.6,.14);arch(f,h,15.6,15.6,.98,.26,.16,10);const c=(a,o)=>spot(f,h+Math.cos(a)*o,.09,15.75+Math.sin(a)*o);for(let j=0;j<10;j++)k.beam(c(j*.628,.6),c(j*.628+.628,.6),.12,.12)})
        loose('#2f363c',GLASS,()=>k.polygon(Array.from({length:14},(_,j)=>spot(f,h+Math.cos(j*.4488)*.56,.04,15.75+Math.sin(j*.4488)*.56))));loose(RED,PLAIN,()=>k.polygon([spot(f,h-.35,.08,25.1),spot(f,h+.35,.08,25.1),spot(f,h,.08,25.7)]))}
      wall(f,7.5,27.4,ops.filter(o=>o[3]>.1));const g=F(shaft[i*2],shaft[(i*2+23)%24]),e=F(shaft[(i*2+2)%24+1],shaft[i*2]);void g;wall(e,7.5,27.4,[]);for(const s of [f,e]){band(s,11.6,{h:.2,o:.12});band(s,18.9,{h:.26,o:.16});band(s,7.5,{h:.22,o:.2})}
      if(out)cross(f,h,20.6)}
    // Cornice on corbels and the wide roof.
    const top=arc(...q,r+.02,0,360,48);k.using({ink:FINE,kind:ASHLAR},()=>{k.corbels(top,27,{out:.75,high:1.1,wide:.34,every:.95});k.cone(...q,r+.85,r+.85,28.1,29.4,48)});loose(TRIM,PLAIN,()=>{k.cone(...q,r+.95,r+.95,28.05,28.25,48);k.cone(...q,r+1,r+1,29.2,29.45,48)});loose('#322c26',DARK,()=>{for(let i=0;i<30;i++){const a=i*.2094,x=q[0]+Math.sin(a)*(r+.86),z=q[1]-Math.cos(a)*(r+.86);k.beam([x,28.45,z],[x,29.05,z],.3,.04)}})
    bell(q,[[r+1.35,29.4],[r+.2,30.1],[5.45,30.9]],SLATES,48);loose(LEAD,PLAIN,()=>k.cone(...q,5.55,5.5,30.8,31.1,48));bell(q,[[5.45,31],[4.4,33],[3.1,36],[1.7,39.3],[.5,41.9],[.08,42.8]],SLATES,48);vane(q,42.8,2.6)
    // Stair turret behind it.
    const s=L(-27.4,15.1);k.using({ink:WALL,kind:ASHLAR},()=>tube(s,2.55,24,5,27.7,{openings:[20,60,340].map((t,i)=>[t,23+i*.8,'rect',.4,1.3,.3,'dark'])}));crown(arc(...s,2.55,0,360,24),27.8);k.using({ink:LEAD,kind:PLAIN},()=>k.lid(arc(...s,2.6,0,360,24),28));loose('#dfe5e8',PLAIN,()=>k.cone(...s,1.3,.9,28,28.4,20))
  }

  function west(){
    const f=W('w',-14.4,15.2,-37.3),q=f.of,list=[-12.2,-8.6,-4.9,5.2,8.6,12.4]
    wall(f,4.5,18.7,[...pair(f,list.map(q),13.6,2.2,{w:.7}),...pair(f,list.map(q),8,2.2,{w:.7})]);band(f,7.2,{o:.18,h:.24});band(f,12.5,{h:.14,o:.06});crenel(f,18.7,{a:0,b:q(-2.9),merlon:.8,gap:.55});crenel(f,18.7,{a:q(3.6),b:f.long,merlon:.8,gap:.55})
    // Small gables on the parapet, and the bay under its own.
    for(const c of [-10.4,8.6]){const g=f.part(q(c)-1.5,q(c)+1.5,.25);stepped(g,19.6,22.6,2,{narrow:.5,y0:18.7,ops:win(g,1.5,19.9,1.4,{n:2,w:.45}),thick:.8})}
    const b=W('w',-2.6,3.4,-39.4),c=b.long/2;wall(b,4.5,18.7,[...[-1.7,0,1.7].map(e=>[b.at(c+e),7.3,'rect',1.25,3.9,.35,'pane']),...win(b,c,13.3,2.9,{n:4,w:.85,gap:.3})],FINE);band(b,12.3,{h:.3,o:.18});band(b,18,{h:.2,o:.14});loose(WINE,PLAIN,()=>{for(const e of [-1.7,0,1.7]){block(b,c+e-.04,c+e+.04,7.3,11.2,-.2,-.35);for(const y of [9.6])block(b,c+e-.62,c+e+.62,y,y+.1,-.2,-.35)}})
    for(const s of ['n','s']){const g=W(s,-39.4,-37.3,s==='n'?-2.6:3.4);wall(g,4.5,18.7,[[g.at(1.05),7.3,'rect',1,3.9,.35,'pane'],...win(g,1.05,13.3,2.9,{n:1,w:.8})],FINE);band(g,12.3,{h:.3,o:.18})}
    stepped(b,18.7,22.9,3,{narrow:.8,y0:18.7,ops:[...win(b,c-1.2,19.2,1.5,{n:2,w:.42}),...win(b,c+1.2,19.2,1.5,{n:2,w:.42})],thick:.6})
    for(const [s,e] of [[-2.4,.4],[3.2,.4]])plane([[-38.9,s,19],[-34.6,s,21.4],[-34.4,e,22.6],[-38.9,e,22.2]])
    plane([[-36.6,-14.4,19],[-36.6,16,19],[-31.6,16,24],[-31.6,-14.4,24]]);plane([[-25.7,16,17.9],[-25.7,-14.4,17.9],[-31.6,-14.4,24],[-31.6,16,24]]);ridge([-31.6,-14.4],[-31.6,14],24)
    const n=W('n',-37.3,-26,-14.4),h=n.long/2;wall(n,5,[[0,5],[n.long,5],[n.long,18.9],[h+.1,24.6],[0,18.2]],[]);loose(TRIM,PLAIN,()=>{k.beam(spot(n,0,-.2,18.3),spot(n,h,-.2,24.8),.6,.22);k.beam(spot(n,h,-.2,24.8),spot(n,n.long,-.2,19),.6,.22)});finial(...[n.at(h,-.2)[0],24.8,n.at(h,-.2)[1]],1.4)
    const e=W('e',-14.4,7.8,-26),r=e.of,row=[-11.8,-8.4,-4.9,-1.4,2.1,5.2];wall(e,5,17.9,[...row.flatMap(v=>win(e,r(v),8.2,v%2?3.5:3.5,{n:1,w:1.4,kind:'pointed',rail:.66})),...pair(e,row.map(r),13.6,2,{w:.68})]);band(e,7.4,{o:.16});band(e,12.7,{h:.16,o:.07});band(e,17.6,{h:.26,o:.22})
    for(const v of [-2.6,2.6]){const g=e.part(r(v)-1.1,r(v)+1.1,.2);stepped(g,19.2,22.2,2,{narrow:.45,y0:17.7,ops:win(g,1.1,18.4,1.5,{n:2,w:.5}),thick:.9});plane([[-26.6,v-1,19.6],[-29,v-1,20.9],[-29,v,21.6],[-26.6,v,21.2]]);plane([[-26.6,v+1,19.6],[-29,v+1,20.9],[-29,v,21.6],[-26.6,v,21.2]])}
    for(const [v,u] of [[-10,-32.6],[-5.5,-30.6],[2,-32.4],[6.6,-30.8]])smoke(u,v,24)
    // The corner of the court: a narrow bay with a pointed gable.
    const x=axes(L,[-25,8.9],[.707,-.707]),g=x.W('s',-1.5,1.5,1.35);wall(g,5,20.6,[...win(g,1.5,8.2,2.9,{n:1,w:1.3,kind:'round',rail:.66}),...win(g,1.5,13.2,2.5,{n:3,w:.55,gap:.14}),...win(g,1.5,17.8,1.7,{w:.6})],FINE);arch(g,1.5,8,10.5,1.2,.24,.2,10);loose(FINE,ASHLAR,()=>k.polygon([spot(g,-.1,0,20.5),spot(g,3.1,0,20.5),spot(g,1.5,0,23.3)]));for(const s of [-1,1])plane([[s*1.7,1.5,20.4],[s*1.7,-2,20.4],[0,-3,23.4],[0,1.5,23.4]],SLATES,PLAIN,x.P);band(g,16.6,{h:.2,o:.16});band(g,20.4,{h:.2,o:.14})
  }

  function westGate(){
    const {P,W:G}=WEST
    for(const s of [-1,1]){
      const q=P(s*5.48,0),r=3.7;k.using({ink:WALL,kind:ASHLAR},()=>tube(q,r,36,5,18.6,{openings:[205,235,265,295,325,355,25].flatMap((t,i)=>i%2?[[t,8.4,'pointed',.6,1.7,.35,'pane']]:[[t-10,13.4,'round',.5,1.9,.35,'pane'],[t,13.4,'round',.5,1.9,.35,'pane'],[t+10,13.4,'round',.5,1.9,.35,'pane'],[t,17.5,'rect',.4,.7,.3,'dark']])}))
      loose(TRIM,PLAIN,()=>{for(const [y,o] of [[7.6,.16],[12.4,.12],[16.6,.1]])k.cone(...q,r+o,r+o,y,y+.2,36);k.corbels(arc(...q,r,0,360,36),16.1,{out:.16,high:.5,wide:.34,every:.6})})
      bell(q,[[r+.75,18.4],[r-.2,19.3],[2,20.9],[1.45,21.5]],SLATES,36);bell(q,[[1.5,21.4],[1.05,23],[.5,25.4],[.06,27.4]],SLATES,20);vane(q,27.4,1.7);loose(RED,WOOD,()=>{for(let i=0;i<4;i++){const a=i*1.57+.8;k.cone(q[0]+Math.sin(a)*1.35,q[1]-Math.cos(a)*1.35,.34,.02,21.8,23.4,4)}})
      // Stair turret of the court, its windows rise with the steps.
      const t=P(s*4.2,-8.9),R=2.15,ring=arc(...t,R,0,360,8),y1=21;for(const [i,c] of ring.entries()){const f=F(ring[(i+1)%8],c),h=f.long/2,to=f.n[0]*WEST.W('n',0,1,0).n[0]+f.n[1]*WEST.W('n',0,1,0).n[1],ops=[];if(to>-.3){for(const y of [8.6,12.2,15.8])for(const e of [-1,1]){const o=y+(i*2+(e>0?0:1))%8*.34*1-(1.2);ops.push(...win(f,h+e*.38,Math.max(7.6,o),1.95,{n:1,w:.52,frame:false,ink:null}));loose(TRIM,PLAIN,()=>{block(f,h+e*.38-.4,h+e*.38+.4,Math.max(7.6,o)+2.0,Math.max(7.6,o)+2.24,.16);block(f,h+e*.38-.4,h+e*.38+.4,Math.max(7.6,o)-.24,Math.max(7.6,o),.12)})}ops.push(...win(f,h,19,1.3,{w:.42,gap:.3,kind:'round',frame:false,ink:null}))}wall(f,5,y1,ops,FINE);band(f,18.6,{h:.2,o:.12});band(f,7,{h:.2,o:.14});band(f,y1-.3,{h:.3,o:.26});crenel(f,y1,{o:.2,merlon:.5,gap:.3,breast:.2,h:.4,hang:false,thick:.35})}
      bell(t,[[R+.05,21.3],[1.1,22.1],[.35,22.9],[.05,24]],LEAD,8);loose(LEAD,PLAIN,()=>k.cone(...t,.2,.2,23.9,24.3,8))}
    // Outer front with its gable, and the front to the court.
    const f=G('s',-2.5,2.5,1.1),c=2.5;wall(f,5,17.6,[...gate(f,c,6.2,2.9,5,6),...win(f,c,13.4,1.5,{n:1,w:.7}),...win(f,c-1,13.4,1.1,{n:1,w:.6}),...win(f,c+1,13.4,1.1,{n:1,w:.6})]);stepped(f,18.6,23.4,3,{narrow:.8,y0:17.6,ops:win(f,c,18.9,2.1,{w:.55,gap:.3,kind:'round',ink:null})});frieze(f,0,5,17.6,{every:.6});band(f,11.9,{h:.24,o:.16});loose(FINE,PLAIN,()=>{k.solid(arc(...f.at(c,.05),.5,f.turn+45,f.turn+405,4),12.1,12.9);arch(f,c,13.2,14.7,1.7,.2,.12,10)})
    const b=G('n',-2.6,2.6,-9.4),d=2.6;wall(b,5,18.8,[...gate(b,d,6.2,2.9,4.9,6),...steps(b,d,13.2,2)],'#b3a283');k.using({ink:FINE,kind:ASHLAR},()=>front(k,b,[[0,18.8],[5.2,18.8],[d,24.2]],[[b.at(d),19.9,Array.from({length:12},(_,i)=>{const r=i%2?.34:.62;return [Math.cos(i*.5236)*r,.6+Math.sin(i*.5236)*r]}),1.24,1.24,.3,'pane']]))
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(b,d+s*2.75,-.1,18.8),spot(b,d,-.1,24.4),.5,.24);for(let i=0;i<14;i++){const q=j=>spot(b,d+Math.cos(j*.4488)*.95,.08,20.5+Math.sin(j*.4488)*.95);k.beam(q(i),q(i+1),.16,.14)}for(const [u,y] of [[.2,19.4],[1.4,21.9],[d,24.3],[3.8,21.9],[5,19.4]]){const [x,z]=b.at(u,-.1);k.solid(arc(x,z,.22,b.turn,b.turn+360,4),y-.4,y+.9);k.cone(x,z,.34,.3,y+.9,y+1.15,4)}});frieze(b,0,5.2,17.3,{every:.55});band(b,18.6,{h:.2,o:.14});band(b,11.8,{h:.2,o:.14});loose(FINE,PLAIN,()=>{for(const e of [-.98,0,.98])block(b,d+e-.42,d+e+.42,12.2,12.95,.08)})
    for(const s of [-1,1]){plane([[s*3.4,.8,17.9],[s*3.4,-9.2,17.9],[0,-9.2,22.8],[0,.8,22.8]],SLATES,SLATE,P)};ridge([0,.6],[0,-9.2],22.8,P)
    for(const [a,b,c] of [['w',-3.6,1],['e',3.6,1]])wall(G(a,-9.4,c,b),5,18.2,[])
    // Roofs that join it to the wings.
    plane([[-22.5,-20,17],[-14,-20,17],[-14,-26,23],[-23.5,-27,20.5]]);solid(ROUGH,ASHLAR,[L(-22,-32),L(-14,-32),L(-14,-20.2),L(-20,-20.2),L(-26,-26)],5,17)
    solid(ROUGH,ASHLAR,[L(-37,-17),L(-30,-19),L(-26.2,-14.4),L(-37,-14.4)],5,17.8,{top:[LEAD,PLAIN]})
  }

  function north(){
    const [a,b]=[-20,14.3],f=W('s',a,b,-20),q=f.of,mid=-2.9
    // The ground floor with arches, above it the wooden gallery on both sides of the clock gable.
    const holes=[-17.5,-13.4,-9.6,3.6,7.4,11.6].map(u=>[f.at(q(u)),6.1,'round',2.7,3.4,1.6,'dark']),rooms=[-17,-15.4,-12.2,-10.4,4.4,6.2,9.2,11].map(u=>[f.at(q(u)),10.15,'rect',.7,.8,.3,'pane'])
    wall(f,5,11.2,[...holes,...rooms]);for(const u of [-17.5,-13.4,-9.6,3.6,7.4,11.6])arch(f,q(u),6.1,8.15,1.36,.28,.08,10)
    const back=W('s',a,b,-22.2);wall(back,11,16.6,[-16.5,-12.5,-9.5,3.5,7.5,11.5].map(u=>[back.at(back.of(u)),11.4,'rect',1,2.1,.3,'door']),'#7e4a36',WOOD);k.using({ink:'#8f5c42',kind:WOOD},()=>k.solid(box(a,b,-22.2,-19.7),11.1,11.35))
    for(const [u0,u1] of [[a,-7.9],[2.1,b]]){const g=f.part(q(u0),q(u1),.35),n=Math.round(g.long/3.9),e=g.long/n;loose('#a4543a',PLAIN,()=>{block(g,0,g.long,11.05,11.4,.06,-.2);block(g,0,g.long,12.35,12.5,.08,-.14);block(g,0,g.long,15.15,15.45,.06,-.2);for(let i=0;i<=n;i++){const u=Math.min(g.long-.14,Math.max(.14,i*e));block(g,u-.14,u+.14,11.2,15.4,.05,-.22);for(const s of [-1,1])if(i*e+s>0&&i*e+s<g.long)for(let j=0;j<4;j++){const t=c=>{const r=c/4*1.5708;return spot(g,u+s*(1.35-Math.cos(Math.PI/2-r)*0-1.35*Math.cos(r)),-.08,13.75+1.4*Math.sin(r))};k.beam(t(j),t(j+1),.14,.16)}}
          for(let u=.2;u<g.long;u+=.3)block(g,u-.08,u+.08,11.4,12.35,.0,-.05);for(let u=.15;u<g.long;u+=.3){k.polygon([spot(g,u-.14,.1,15.2),spot(g,u,.1,14.9),spot(g,u+.14,.1,15.2)])}});loose('#f1eef0',LEAVES,()=>{for(let u=.3;u<g.long;u+=.34){const [x,z]=g.at(u,.14);k.cone(x,z,.2,.1,12.4,12.75,5)}});loose(TRIM,PLAIN,()=>{for(let i=0;i<=n*2;i++){const u=Math.min(g.long-.2,.2+i*e/2);block(g,u-.18,u+.18,10.5,11.05,.0,-.4)}})}
    // Climbing leaves on the court side.
    for(const [u0,u1,h] of [[-10.5,-4.4,3.7],[-1.2,3.4,3.2],[-19,-16,2.4]])for(let i=0;i<150;i++){const u=u0+(i*.618%1)*(u1-u0),y=6.4+(i*.381%1)*h;loose(['#58793a','#6b8c45','#4b6b33'][i%3],LEAVES,()=>k.polygon(Array.from({length:6},(_,j)=>{const t=j*1.047+i,r=.26+(i*3+j*5)%7*.03;return spot(f,q(u)+Math.cos(t)*r,.75+(i%5)*.06,y+Math.sin(t)*r)})))}
    // Clock gable.
    const g=W('s',-7.9,2.1,-19.3),c=g.long/2;wall(g,5,[[0,5],[10,5],[10,16.2],[c+1.9,19.8],[c-1.9,19.8],[0,16.2]],[...gate(g,c,6.2,3,4.6,7),[g.at(c),12.4,'round',2.3,1.9,1.4,'dark'],...win(g,c-3.2,12.2,1.8,{w:.6,gap:.24,kind:'round',ink:null}),...win(g,c+3.2,12.2,1.8,{w:.6,gap:.24,kind:'round',ink:null})])
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(spot(g,c+s*5.1,-.1,16.3),spot(g,c+s*1.7,-.1,20),.6,.24);block(g,c+s*4.75-.5,c+s*4.75+.5,5,13,.55,-.1,.8);block(g,c+s*4.75-.42,c+s*4.75+.42,13,16.4,.4);k.polygon([spot(g,c+s*4.75-.5,.42,16.4),spot(g,c+s*4.75+.5,.42,16.4),spot(g,c+s*4.75,.42,17.9)]);block(g,c+s*3.2-1,c+s*3.2+1,14.4,14.62,.1);block(g,c+s*3.2-.45,c+s*3.2+.45,14.6,15.5,.06)}
      arch(g,c,12.4,13.2,1.18,.42,.16,14);arch(g,c,13.2,13.2,1.7,.2,.3,14);block(g,c-2.1,c+2.1,11.2,12.35,.75);for(const e of [-1.9,-.65,.65,1.9]){block(g,c+e-.2,c+e+.2,10.2,11.2,.55);block(g,c+e-.15,c+e+.15,9.3,10.2,.3)}})
    solid(WALL,ASHLAR,box(mid-1.85,mid+1.85,-21.2,-19.05),16,24);const t=W('s',mid-1.85,mid+1.85,-19.05),d=1.85;for(const [s,x0,x1,y] of [['s',mid-1.85,mid+1.85,-19.05],['n',mid-1.85,mid+1.85,-21.2],['e',-21.2,-19.05,mid+1.85],['w',-21.2,-19.05,mid-1.85]])crenel(W(s,x0,x1,y),23.9,{o:.08,merlon:.62,gap:.5,breast:.4,h:.6,hang:false,thick:.4})
    solid(WALL,ASHLAR,box(mid-.95,mid+.95,-20.6,-19.2),24,24.6);for(const e of [-.8,0,.8])solid(WALL,ASHLAR,box(mid+e-.16,mid+e+.16,-20.5,-19.3),24.6,26);solid(WALL,ASHLAR,box(mid-1,mid+1,-20.6,-19.2),26,26.6);solid(TRIM,ASHLAR,box(mid-.95,mid-.45,-20.5,-19.3),26.6,27.1);solid(TRIM,ASHLAR,box(mid+.45,mid+.95,-20.5,-19.3),26.6,27.1);solid(TRIM,ASHLAR,box(mid-.3,mid+.3,-20.5,-19.3),26.6,27.6)
    loose(FINE,PLAIN,()=>{for(const e of [-1.7,-.62,.62,1.7])block(t,d+e-.13,d+e+.13,14.9,Math.abs(e)<1?18.2:21.4,.4);for(const e of [-1.16,0,1.16]){for(const [y0,y1] of [[15.3,17.3]]){arch(t,d+e,y0,y1,.34,.12,.3,6)}}for(const s of [-1,1]){k.beam(spot(t,d+s*1.15,.42,19.8),spot(t,d,.42,22.6),.18,.24);const [x,z]=t.at(d+s*1.7,.4);k.cone(x,z,.24,.02,21.4,23,4)}block(t,-.1,3.8,21,21.3,.3);const [x,z]=t.at(d,.42);k.cone(x,z,.22,.02,22.4,23.4,4)})
    loose('#2c2a28',DARK,()=>{k.polygon(Array.from({length:20},(_,i)=>spot(t,d+Math.cos(i*.31416)*.88,.3,19.3+Math.sin(i*.31416)*.88)));for(const e of [-1.16,0,1.16])block(t,d+e-.3,d+e+.3,15.3,17.2,.04)});loose('#d3aa4a',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236;k.beam(spot(t,d+Math.cos(a)*.62,.33,19.3+Math.sin(a)*.62),spot(t,d+Math.cos(a)*.8,.33,19.3+Math.sin(a)*.8),.07,.03)}k.beam(spot(t,d,.35,19.3),spot(t,d+.38,.35,19.5),.07,.03);k.beam(spot(t,d,.35,19.3),spot(t,d-.3,.35,19.86),.06,.03);for(let i=0;i<20;i++)k.beam(spot(t,d+Math.cos(i*.31416)*.92,.32,19.3+Math.sin(i*.31416)*.92),spot(t,d+Math.cos(i*.31416+.31416)*.92,.32,19.3+Math.sin(i*.31416+.31416)*.92),.08,.06)})
    for(const s of [-1,1])plane([[mid+s*4.9,-19.4,16.2],[mid+s*4.9,-23,17.6],[mid,-26,22.9],[mid,-19.6,20.4]]);for(const e of [-3.6,3.6]){const [x,z]=g.at(c+e,.7);loose('#b9ab8c',PLAIN,()=>k.solid(arc(x,z,.42,0,360,4),6,6.9));figure(x,6.9,z,1.9,{ink:'#c5b797',turn:163})}
    // Roof, and the front to the yard of the stables.
    plane([[-20,-19.2,15.5],[b+.3,-19.2,15.5],[b+.3,-26,23],[-20,-26,23]]);plane([[b+.3,-32.8,16],[-20,-32.8,16],[-20,-26,23],[b+.3,-26,23]]);ridge([-20,-26],[b+.3,-26],23)
    for(const u of [-17.6,-14.6,-11.4,9.4])dormer(f,q(u),17.7,1.9,{slope:1.1,red:true,w:1.3,h:1.4});for(const u of [5])hat(f,q(u),17.4,2)
    const e=W('e',-32.4,-19.6,b),h=e.long/2;wall(e,3,[[0,3],[e.long,3],[e.long,16.6],[h,24],[0,16]],[...win(e,h-2.6,12.6,1.8,{w:.6}),...win(e,h+2.6,12.6,1.8,{w:.6})]);loose(TRIM,PLAIN,()=>{k.beam(spot(e,-.2,-.2,16),spot(e,h,-.2,24.1),.6,.24);k.beam(spot(e,h,-.2,24.1),spot(e,e.long+.2,-.2,16.5),.6,.24)})
    const n=W('n',a,b,-32.4),r=n.of;wall(n,3,16.2,[...[-5.4,-1,11.6].flatMap(u=>[...win(n,r(u),8,1.8,{w:.6}),...win(n,r(u),12.4,1.9,{w:.6})]),...gate(n,r(mid),6.2,2.6,3.6,3),...[-18.6,-16.8].flatMap(u=>win(n,r(u),12.4,1.9,{w:.6}))]);band(n,16,{h:.26,o:.24})
    // The stair bay with its pointed roof between the stables.
    const y=W('n',-5.3,-.4,-34.2);wall(y,5,19,[...win(y,2.45,12.6,1.9,{n:3,w:.55}),...win(y,2.45,16.4,1.5,{n:3,w:.5}),...gate(y,2.45,6.2,2.5,3.6,3)]);wall(W('w',-34.2,-30,-5.3),5,19,[]);wall(W('e',-34.2,-30,-.4),5,19,[]);{const o=[-2.85,-31.6],e=[[-5.7,-34.6],[0,-34.6],[0,-28.6],[-5.7,-28.6]];for(let i=0;i<4;i++){const [A,B]=[e[i],e[(i+1)%4]];plane([[...A,18.9],[...B,18.9],[...o,24.4]],SLATES,SLATE)}vane(L(...o),24.3,1.6)}
    // The two houses of the stables.
    for(const [u0,u1] of [[-15.5,-6.8],[.9,10.1]]){
      const x=(u0+u1)/2,s=W('n',u0,u1,-43.1),h=s.long/2;wall(s,5,16.3,[...(u0<0?[...[-2.9,-1,.9].flatMap(e=>win(s,h+e,9.6,1.7,{n:1,w:.55,kind:'pointed',ink:null})),...gate(s,h+2.9,6.2,1.3,2.5,1)]:pair(s,[h-2.4,h+2.4],7.6,1.7,{w:.55})),...pair(s,[h-1.8,h+1.8],12.8,1.7,{w:.55})]);stepped(s,16.6,23.3,5,{narrow:.8,y0:16.3,ops:win(s,h,17.4,2.1,{w:.6,gap:.24,kind:'pointed',ink:null})});cross(s,h,21);for(const e of [-1.9,1.9])cross(s,h+e,18.6,.35);band(s,12,{h:.16,o:.08})
      for(const [d,u] of [['w',u0],['e',u1]]){const g=W(d,-43.1,-32.4,u);wall(g,3.5,16.3,[...pair(g,[1.8,4.4,7],12.4,1.8,{w:.55,gap:.2,kind:'round',ink:null,frame:false}),...pair(g,[2.8,6.8],7.8,1.7,{w:.6})]);frieze(g,0,g.long,16,{every:.62});for(const c of [1.8,4.4,7])arch(g,c,13.7,13.7,.8,.2,.08,8)}
      for(const s of [-1,1])plane([[x+s*(x-u0+.4),-42.6,16],[x+s*(x-u0+.4),-30,16],[x,-27,21.6],[x,-42.6,21.6]]);ridge([x,-42.6],[x,-27],21.6)
      for(const e of [-39,-34.5])smoke(x+(u0<0?-.8:.8),e,21.4);const g=W('w',-43.1,-32.4,u0);dormer(g,4.6,17.4,1.2,{slope:1.28,red:true,w:1.2,h:1.3})}
    pinnacle(L(-8.6,-26),.55,[20.6,22,24.2,27],4)
  }

  function rondel(){
    const q=L(...RONDEL),r=12.45,A=[250,470],P=(t,o)=>[q[0]+Math.sin(t/57.2958)*o,q[1]-Math.cos(t/57.2958)*o],from=A[0]+16.5-33+23,to=A[1]+16.5-33-10
    // The curved wall, side by side in flat pieces, with paired windows and flat arches under the battlements.
    const n=20,t=i=>from+(to-from)*i/n
    for(let i=0;i<n;i++){const f=F(P(t(i+1),r),P(t(i),r)),h=f.long/2;wall(f,3,11.4,i%3===1||i%3===2&&i%6!==5?win(f,h,8.6,1,{n:2,w:.36,gap:.22,ink:null,lead:false}):[]);k.using({ink:ROUGH,kind:RUBBLE},()=>block(f,0,f.long,2,5.6,.12,-.1,.8));band(f,5.5,{h:.14,o:.16});loose(WALL,ASHLAR,()=>block(f,0,f.long,11.35,12.1,.42));loose(FINE,PLAIN,()=>{arch(f,h,10.95,10.95-.62,h*1.08,.2,.44,8,28,152);block(f,-.16,.16,10.5,11.1,.44)});crenel(f,12,{o:.42,merlon:1,gap:.96,breast:.35,h:.55,hang:false,thick:.6})}
    const inner=Array.from({length:n+1},(_,i)=>P(t(i),r-.4)),mid=L(-2.9,-57),W0=inner[0],E0=inner.at(-1),c=L(-2.9,-50.4)
    // Roof of zinc sheets, ridged in the middle, and the low front to the yard.
    k.using({ink:'#a9b3bb',kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<n;i++){const [a,b]=[inner[i],inner[i+1]],y=j=>11.7-Math.abs(j-n/2)/n*2.4;const tri=[[a[0],y(i),a[1]],[c[0],12.4,c[1]],[b[0],y(i+1),b[1]]],up=(tri[1][2]-tri[0][2])*(tri[2][0]-tri[0][0])-(tri[1][0]-tri[0][0])*(tri[2][2]-tri[0][2]);k.polygon(up>0?tri:tri.reverse())}})
    void mid;for(const [a,b] of [[W0,c],[c,E0]]){const f=F(a,b).long>1?F(a,b):null;wall(f,5,[[0,5],[f.long,5],[f.long,a===W0?12.4:10.3],[0,a===W0?10.3:12.4]],pair(f,[f.long*.25,f.long*.55],7.4,1.5,{w:.6}))}
    for(const u of [-15.1,9.6]){const s=L(u,-47.9);k.using({ink:WALL,kind:ASHLAR},()=>{k.cone(...s,2.15,2,2.5,7.4,20);tube(s,1.85,20,7.4,13.6,{openings:[250,340,70].map(a=>[a,10,'rect',.3,1.1,.3,'dark'])})});loose(TRIM,PLAIN,()=>k.cone(...s,2,2,7.3,7.5,20));crown(arc(...s,1.85,0,360,20),13.7,{out:.3,merlon:.6,gap:.45,breast:.35,high:.5});k.using({ink:LEAD,kind:PLAIN},()=>k.lid(arc(...s,1.9,0,360,20),13.8))}
    // Gate of the yard and the small house before it.
    const g=W('n',-20.6,-16.6,-46.9),h=g.long/2;solid(WALL,ASHLAR,box(-20.6,-16.6,-46.8,-46),5,9.2);wall(g,5,9.8,[[g.at(h),6.1,'round',2.5,2.9,.3,'door']]);crenel(g,9.8,{o:.1,merlon:.7,gap:.5,breast:.2,h:.5,hang:false});solid(WALL,ASHLAR,box(12,13.2,-47,-33),2.5,8.2)
    solid('#c9bb9b',ASHLAR,box(-29.6,-21.6,-47.6,-37.6),5.4,8.6);for(const s of [-1,1])plane([[-25.6+s*4.4,-48,8.5],[-25.6+s*4.4,-37.2,8.5],[-25.6,-37.2,12.4],[-25.6,-48,12.4]]);for(const [s,v] of [['n',-47.6],['s',-37.6]]){const f=W(s,-29.6,-21.6,v);wall(f,8.5,[[0,8.5],[8,8.5],[4,12.2]],[])}
  }

  function eastGate(){
    const {P,W:G}=EAST,h=3.6,f=G('s',-h,h,.6),c=h,top=22.4
    wall(f,2,top,[...gate(f,c,6.1,3.2,5,8),...[-2.1,-.7,.7,2.1].flatMap(e=>win(f,c+e,13.6,2,{n:1,w:.5,ink:null,lead:false}))]);const b=G('n',-h,h,-9.8);wall(b,5,top,[...gate(b,c,6.2,3,4.6,8),...steps(b,c,12.6,2),...win(b,c,18.4,2.1,{n:4,w:.66,gap:.2,kind:'pointed'})]);arch(b,c,18.4,19.4,1.95,.22,.1,12)
    for(const s of ['e','w'])wall(G(s,-9.8,.6,s==='e'?h:-h),3,top,[]);for(const g of [f,b,G('e',-9.8,.6,h),G('w',-9.8,.6,-h)]){frieze(g,0,g.long,17.7,{every:.55,drop:.45});band(g,top-.2,{h:.24,o:.2})}
    loose(FINE,PLAIN,()=>{block(f,c-2.6,c+2.6,12.4,13.1,.1);block(f,c-2.5,c+2.5,13.2,13.36,.16);const q=[[0,-1],[.62,-.45],[.7,.6],[-.7,.6],[-.62,-.45]].map(([a,y])=>spot(f,c+a,.16,17+y*.75));k.polygon(q);for(const s of [-1,1]){k.beam(spot(f,c+s*.8,.12,16.4),spot(f,c+s*1.5,.12,17.4),.3,.12);k.beam(spot(f,c+s*.5,.12,17.6),spot(f,c+s*1,.12,17.9),.24,.12)}})
    // Bay window over the arms.
    const g=G('s',-1.4,1.4,1.5);wall(g,18.8,21.8,win(g,1.4,19.6,1.9,{n:3,w:.6,gap:.18,kind:'pointed'}),FINE);wall(G('e',.6,1.5,1.4),18.8,21.8,[],FINE);wall(G('w',.6,1.5,-1.4),18.8,21.8,[],FINE);loose(TRIM,PLAIN,()=>{block(f,c-1.6,c+1.6,18.5,18.8,1.05);block(f,c-1.4,c+1.4,18.1,18.5,.7);block(f,c-1.2,c+1.2,17.8,18.1,.35)})
    // Its roof has a short ridge with a point at either end.
    const e=[[-h-.5,1.1],[h+.5,1.1],[h+.5,-10.3],[-h-.5,-10.3]],i=[[-h+.7,-.4],[h-.7,-.4],[h-.7,-8.8],[-h+.7,-8.8]];for(let j=0;j<4;j++){const a=e[j],d=e[(j+1)%4],u=i[(j+1)%4],v=i[j];plane([[...a,top-.1],[...d,top-.1],[...u,top+1.5],[...v,top+1.5]],SLATES,SLATE,P)}
    const r0=[0,-2.6],r1=[0,-6.7];plane([[...i[0],top+1.5],[...i[1],top+1.5],[...r0,29.6]],SLATES,SLATE,P);plane([[...i[2],top+1.5],[...i[3],top+1.5],[...r1,29.6]],SLATES,SLATE,P);plane([[...i[1],top+1.5],[...i[2],top+1.5],[...r1,29.6],[...r0,29.6]],SLATES,SLATE,P);plane([[...i[3],top+1.5],[...i[0],top+1.5],[...r0,29.6],[...r1,29.6]],SLATES,SLATE,P);for(const q of [r0,r1])vane(P(...q),29.7,3)
    for(const s of [-1,1])plane([[s*1.6,1.7,21.7],[s*1.6,-1,21.7+.4],[0,-1.6,24.4],[0,1.7,23.9]],SLATES,SLATE,P)
    // Lower parts and the round towers beside them.
    for(const s of [-1,1]){const x=s<0?[-7,-h]:[h,7],g=G('s',...x,-.4),d=g.long/2;wall(g,2,16.6,[...win(g,d,13.6,2,{w:.6,gap:.2,kind:'round'}),...win(g,d,7.4,2.6,{w:.42,gap:.3,ink:null,lead:false})]);frieze(g,0,g.long,12.6,{every:.5,drop:.4});crenel(g,16.6,{merlon:.7,gap:.5});const i=G('n',...x,-8.6),t=i.long/2;wall(i,5,16,[...win(i,t,12.6,2,{w:.5,gap:.2,kind:'pointed'}),...win(i,t,7,2.4,{w:.5,ink:null})]);frieze(i,0,i.long,11.8,{every:.5,drop:.4});crenel(i,16,{merlon:.55,gap:.4});plane([[x[0],-.8,17],[x[1],-.8,17],[x[1],-4.6,20],[x[0],-4.6,20]],TILE,TILES,P);plane([[x[1],-8.4,16.4],[x[0],-8.4,16.4],[x[0],-4.6,20],[x[1],-4.6,20]],TILE,TILES,P)
      const o=P(s*7,-8.7);loose(FINE,PLAIN,()=>{k.cone(...o,.12,.5,11,11.9,8);k.solid(arc(...o,.45,0,360,8),11.9,17.6);k.cone(...o,.62,.62,17,17.6,8)});loose(COPPER,PLAIN,()=>{k.cone(...o,.3,.08,17.6,18.3,8);k.cone(...o,.08,.3,18.3,18.6,8);k.cone(...o,.3,.04,18.6,19,8);k.cone(...o,.05,.02,19,20,5)})
      const q=P(s*7.3,0),r=2.35;k.using({ink:WALL,kind:ASHLAR},()=>tube(q,r,22,-1,17.4,{openings:[20,60,100,350].flatMap((a,j)=>[[a,7.4,'rect',.42,2.6,.35,'dark'],[a+18,11,'rect',.42,1.7,.35,'dark'],[a,14.2,'rect',.42,1.6,.35,'dark']])}))
      crown(arc(...q,r,0,360,28),17,{out:.3,breast:0.02,high:.02,merlon:3,gap:.01});k.using({ink:FINE,kind:ASHLAR},()=>tube(q,r+.36,28,17,18.8,{openings:Array.from({length:10},(_,j)=>[j*36+4,17.6,'round',.42,.8,.3,'dark'])}))
      bell(q,[[r+.8,18.7],[r-.35,19.7],[1.2,21.3],[.55,23.4],[.2,25.2],[.03,26.6]],SLATES,28);loose(TRIM,PLAIN,()=>k.cone(...q,r+.5,r+.5,18.6,18.8,28));vane(q,26.5,1)}
    // The bridge.
    const y=5.95,l=17;k.using({ink:'#a9a292',kind:PAVING},()=>k.solid([P(-2.4,.6),P(2.4,.6),P(2.9,l),P(-2.9,l)],y-.7,y));for(const s of [-1,1]){const a=P(s*2.6,1.2),d=P(s*3.1,l),g=s>0?F(d,a):F(a,d);k.using({ink:ROUGH,kind:RUBBLE},()=>block(g,0,g.long,1,y+.95,.25,-.3));loose(TRIM,PLAIN,()=>block(g,-.05,g.long+.05,y+.95,y+1.12,.34,-.38));loose('#4b3a30',IRON,()=>{const [q,z]=P(s*1.9,1.1);k.cone(q,z,.25,.2,6,7,8)})}
  }

  function chapel(){
    const [a,b]=[-5.4,3.4],mid=-1,f=W('w',a,b,20),c=f.long/2,E=33.4
    // Front to the court: porch of three arches, a row of windows under small gables, the rose.
    const rose=Array.from({length:24},(_,i)=>[Math.cos(i*.2618)*1.45,1.45+Math.sin(i*.2618)*1.45])
    wall(f,5,[[0,5],[f.long,5],[f.long,20.6],[c,29.6],[0,20.6]],[...[-1.75,0,1.75].map(e=>[f.at(c+e),7.3,'pointed',1.4,3.6,1.6,e?'pane':'door']),...Array.from({length:7},(_,i)=>[f.at(c-2.1+i*.7),12.4,'pointed',.48,1.5,.3,'pane']),[f.at(c),16.1,rose,2.9,2.9,.35,'pane']])
    loose(TRIM,PLAIN,()=>{for(const e of [-1.75,0,1.75]){const s=8.75;for(const d of [-1,1])for(let i=0;i<5;i++){const t=j=>[c+e+d*(.72-1.44*(1-Math.cos(j/5*1.047))),s+1.0+Math.sin(j/5*1.047)*1.44];const [p,q]=[t(i),t(i+1)];k.beam(spot(f,p[0],.06,p[1]),spot(f,q[0],.06,q[1]),.2,.2)}}for(const e of [-.875,.875]){const [x,z]=f.at(c+e,.1);k.column(x,z,.16,7.3,9.9,{n:8})}
      block(f,c-2.7,c+2.7,11.2,11.5,.18);block(f,c-2.7,c+2.7,12.1,12.35,.14);for(let i=0;i<7;i++){const u=c-2.1+i*.7;for(const d of [-1,1])k.beam(spot(f,u+d*.33,.1,13.7),spot(f,u,.1,14.6),.1,.14);const [x,z]=f.at(u,.12);k.cone(x,z,.09,.02,14.5,15,5)}
      for(let i=0;i<24;i++){const q=(j,r)=>spot(f,c+Math.cos(j*.2618)*r,.08,17.55+Math.sin(j*.2618)*r);k.beam(q(i,1.55),q(i+1,1.55),.24,.2);k.beam(q(i,1.86),q(i+1,1.86),.14,.12)}
      for(let i=0;i<8;i++){const w=i*.7854+.39,p=(r,g)=>spot(f,c+Math.cos(g)*r,-.14,17.55+Math.sin(g)*r);k.beam(p(.42,w),p(1.45,w),.09,.12);k.beam(p(.42,w),p(.42,w+.7854),.09,.12);const m=w+.39;for(let j=0;j<6;j++){const o=t=>{const g=t*1.047;return spot(f,c+Math.cos(m)*1.03+Math.cos(g)*.33,-.14,17.55+Math.sin(m)*1.03+Math.sin(g)*.33)};k.beam(o(j),o(j+1),.06,.1)}}
      for(const s of [-1,1]){k.beam(spot(f,c+s*(c+.2),-.15,20.6),spot(f,c,-.15,29.9),.7,.28)}block(f,c-.09,c+.09,22.4,24,.08);block(f,c-.5,c+.5,23.2,23.38,.08)})
    for(const v of [a-.15,b+.15])solid(WALL,ASHLAR,box(20.1,22,v-.3,v+.3),5,20);niche(f,c,12,5.2,9);for(let i=0;i<6;i++)loose('#bdb092',PLAIN,()=>block(f,c-3-(5-i)*.1,c+3+(5-i)*.1,6.1+i*.2,6.3+i*.2,.3+(5-i)*.38))
    // Buttresses with pinnacles, and the small open bell cote.
    for(const s of [-1,1]){const u=c+s*(c-.1);k.using({ink:FINE,kind:ASHLAR},()=>{block(f,u-.55,u+.55,5,11,1.5);block(f,u-.45,u+.45,11,16,.95);block(f,u-.4,u+.4,16,21.5,.45)});loose(TRIM,PLAIN,()=>{for(const [y,o,t] of [[11,1.2,2.4],[16,.7,2.2],[21.5,.05,2.6]]){const [x,z]=f.at(u,o);k.solid(arc(x,z,.36,f.turn+45,f.turn+405,4),y,y+.9);k.cone(x,z,.36,.03,y+.9,y+t,4)}})}
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const [x,z]=f.at(c+s*.62,-.2);k.solid(arc(x,z,.17,f.turn+45,f.turn+405,4),28.8,31.4);k.cone(x,z,.2,.02,31.4,32.2,4)}block(f,c-.7,c+.7,30.9,31.15,.05,-.45);const [x,z]=f.at(c,-.2);k.solid(arc(x,z,.4,f.turn+45,f.turn+405,4),29.6,31.6);k.cone(x,z,.4,.14,31.6,33,4);k.beam([x,32.9,z],[x,34.6,z],.12);k.beam(spot(f,c-.4,-.2,34),spot(f,c+.4,-.2,34),.12)})
    for(const s of [-1,1])plane([[20.3,mid+s*4.6,20.4],[E,mid+s*4.6,20.4],[E,mid,28.2],[20.3,mid,28.2]]);ridge([20.4,mid],[E,mid],28.3,L,LEAD);loose(LEAD,PLAIN,()=>{for(let u=21;u<33;u+=.45){const [x,z]=L(u,mid);k.cone(x,z,.05,.1,28.35,28.8,4)}})
    // The choir over the slope.
    const R=[[32.6,-5.3],[36,-5.3],[38.6,-2.9],[38.6,.9],[36,3.3],[32.6,3.3]],q=R.map(s=>L(...s)),top=[35.4,mid]
    for(let i=0;i<5;i++){const g=F(q[i+1],q[i]),h=g.long/2;wall(g,-1,20.4,[...tracery(g,h,10.2,1.75,7.4,{n:2}),...win(g,h,4.6,2.1,{n:2,w:.6,gap:.24,kind:'pointed',ink:null})]);wall(g,20.4,[[0,20.4],[g.long,20.4],[h,24.4]],[],FINE);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(g,h+s*(h+.1),-.1,20.3),spot(g,h,-.1,24.6),.4,.22);const [x,z]=g.at(h,-.1);k.cone(x,z,.12,.3,24.5,24.9,6);k.cone(x,z,.3,.03,24.9,25.4,6)});band(g,8.6,{h:.24,o:.18});band(g,19.9,{h:.24,o:.16})
      const o=R[i],p=R[i+1],m=[(o[0]+p[0])/2,(o[1]+p[1])/2];plane([[...o,20.6],[...m,24.3],[...top,28.2]],TILE,TILES);plane([[...p,20.6],[...m,24.3],[...top,28.2]],TILE,TILES)}
    plane([[33,-5.3,20.5],[36,-5.3,20.6],[...top,28.2],[33,mid,28.2]]);plane([[33,3.3,20.5],[36,3.3,20.6],[...top,28.2],[33,mid,28.2]])
    for(const [i,s] of R.slice(1,5).entries()){const l=Math.hypot(s[0]-35.2,s[1]-mid),n=[(s[0]-35.2)/l,(s[1]-mid)/l],A=axes(L,s,n),g=A.W('s',-.4,.4,.0);k.using({ink:FINE,kind:ASHLAR},()=>{block(g,0,.8,-3,9,1.9,-.3,2.2);block(g,.04,.76,9,16,1.3,-.3);block(g,.1,.7,16,20.5,.6,-.3)});loose(TRIM,PLAIN,()=>{for(const [y,o,t] of [[9,1.55,2],[16,.95,2.2],[20.5,.25,3.6]]){const [x,z]=g.at(.4,o);k.solid(arc(x,z,.34,g.turn+45,g.turn+405,4),y,y+.8);k.cone(x,z,.36,.03,y+.8,y+t,4)}});void i}
    // Spire on the roof.
    const s=L(33.4,mid);loose(COPPER,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854+.2,x=s[0]+Math.sin(a)*.62,z=s[1]-Math.cos(a)*.62;k.cone(x,z,.08,.08,28,33,5);k.cone(x,z,.11,.02,33,34.4,4);k.beam([x,31.8,z],[s[0]+Math.sin(a+.7854)*.62,31.8,s[1]-Math.cos(a+.7854)*.62],.1)}k.cone(...s,.75,.75,29.6,29.8,8);k.cone(...s,.7,.68,32.9,33.2,8);k.cone(...s,.55,.04,33.2,40.8,8)});loose('#7d8b86',PLAIN,()=>k.cone(...s,.9,.7,27.4,29.6,8));vane(s,40.7,2)
  }

  function east(){
    const E=32.7,[N0,S0]=[-13.9,25.7]
    // Northern part beside the chapel.
    const w=W('w',N0,-5.6,21.4),q=w.of;wall(w,5,18.6,[...win(w,q(-11.6),13.4,1.9,{w:.6}),...win(w,q(-8),13.4,1.9,{w:.6}),...win(w,q(-9.8),7.6,3,{n:1,w:1.3,kind:'pointed'})]);band(w,18.3,{h:.28,o:.22});band(w,7.2,{o:.16});{const g=w.part(q(-9.8)-1,q(-9.8)+1,.15);stepped(g,20.2,22.6,2,{narrow:.45,y0:18.4,ops:win(g,1,18.9,1.4,{n:2,w:.5}),thick:.9})}
    const n=W('n',21.4,E,N0),h=n.long/2;wall(n,1,[[0,1],[n.long,1],[n.long,18.8],[h,24.6],[0,18.8]],[...pair(n,[2.8,8.4],13.4,1.9,{w:.6}),...pair(n,[2.8,8.4],8,1.9,{w:.6}),...win(n,h,19.4,1.7,{w:.5})]);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(n,h+s*(h+.15),-.2,18.8),spot(n,h,-.2,24.8),.6,.24)})
    const e=W('e',N0,S0,E),r=e.of;wall(e,-2,18.7,[...[-11.6,-8,6,9.6,13.2,18.4,22].flatMap(v=>[...win(e,r(v),13.6,2.1,{w:.62}),...win(e,r(v),8.2,2.1,{w:.62}),...win(e,r(v),3.6,1.5,{w:.5})])]);band(e,12.4,{h:.14,o:.06});band(e,7,{h:.24,o:.2});crenel(e,18.7,{a:0,b:r(3.8),merlon:.8,gap:.55});crenel(e,18.7,{a:r(-5.8),b:e.long,merlon:.8,gap:.55})
    plane([[21,N0,18.4],[21,16,18.4],[27,16,24.1],[27,N0,24.1]]);plane([[32.2,16,19],[32.2,N0,19],[27,N0,24.1],[27,12.5,24.1]]);plane([[21,17.6,18.6],[32.2,17.6,18.6],[27,12.5,24.1]]);ridge([27,N0],[27,12.5],24.12)
    for(const [u,v] of [[26,-11],[28,-7.5],[28,5.5],[26.3,10]])smoke(u,v,24)
    {const g=W('e',4.6,8.4,E+.1);stepped(g,20.6,24.4,3,{narrow:.5,y0:18.6,ops:win(g,1.9,20,1.7,{n:2,w:.55}),thick:.7});plane([[32.2,4.7,20.6],[28.2,4.7,22.6],[27.4,6.5,23.8],[32.2,6.5,23.6]]);plane([[32.2,8.3,20.6],[28.2,8.3,22.6],[27.4,6.5,23.8],[32.2,6.5,23.6]])}
    // Court side with the round stair tower in the corner.
    const c=W('w',3.6,8,21);wall(c,5,18.6,[...win(c,2.2,8,3,{n:1,w:1.2,kind:'pointed'}),...win(c,2.2,13.6,1.9,{w:.6})]);const t=L(21.2,9.6),R=3.5;k.using({ink:WALL,kind:ASHLAR},()=>tube(t,R,32,5,20,{openings:[255,285,315,345].flatMap(a=>[[a-7,8.4,'rect',.6,2,.35,'pane'],[a+7,8.4,'rect',.6,2,.35,'pane'],[a-7,13.4,'rect',.6,2.1,.35,'pane'],[a+7,13.4,'rect',.6,2.1,.35,'pane'],[a-8,18.3,'rect',.45,.8,.3,'pane'],[a,18.3,'rect',.45,.8,.3,'pane'],[a+8,18.3,'rect',.45,.8,.3,'pane']])}));loose(TRIM,PLAIN,()=>{for(const [y,o] of [[7,.16],[12.2,.14],[17.6,.12],[19.8,.3]])k.cone(...t,R+o,R+o,y,y+.24,32)});bell(t,[[R+.5,19.9],[2.6,21.4],[1,23.4],[.3,24.4]],SLATES,32);loose(LEAD,PLAIN,()=>{k.cone(...t,.55,.5,23.6,24.6,12);k.cone(...t,.5,.05,24.6,25.4,12)});vane(t,25.2,1.4)
    // Flat roof over the great bay windows of the south end.
    const f=W('s',24.6,E,S0),d=f.long/2;wall(f,-2,18.2,[...win(f,d,14,2.9,{n:2,w:2.1,gap:.4,kind:'round',lead:true,rail:.5}),...win(f,d,8.7,2.8,{n:5,w:.66,gap:.2,kind:'pointed',ink:null}),...win(f,d,2.4,2.6,{n:3,w:.7,gap:.2})],FINE);loose(TRIM,PLAIN,()=>{for(const [y,o] of [[13.2,.5],[8,.55],[17.5,.2]])block(f,d-3.2,d+3.2,y,y+.3,o);for(const s of [-2.6,0,2.6])block(f,d+s-.2,d+s+.2,12.5,13.2,.4)});m.balustrade(f,d-3.1,d+3.1,13.5,{h:.7,every:1.6,step:.3,out:.35,ink:TRIM});crenel(f,18.2,{merlon:.8,gap:.55});k.using({ink:LEAD,kind:PLAIN},()=>k.lid(box(22,E,17,S0),18.25))
    const o=L(E,S0);k.using({ink:FINE,kind:ASHLAR},()=>{const g=axes(L,[E,S0],[.707,.707]).W('s',-.6,.6,0);block(g,0,1.2,-3,9,1.1,-.3,1.7);block(g,.08,1.12,9,18.4,.7,-.3)});pinnacle(o,.55,[17,18.4,21.2,24.6],8)
    {const g=W('w',17.5,S0,20.4);wall(g,5,19,[]);const s=W('n',20,E,17.4);void s;stepped(W('w',12.8,20,20.6),19.8,28.4,6,{narrow:.8,y0:17,ops:[]})}
    // Corner tower.
    const T=L(22.6,25.4),ring=arc(...T,3.3,6,366,8);for(const [i,s] of ring.entries()){const g=F(ring[(i+1)%8],s),h=g.long/2,out=(g.n[0]*L(0,1)[0]+g.n[1]*L(0,1)[1])>-.3;wall(g,-3,24.2,out?[...win(g,h,20.6,1.7,{n:1,w:.75}),...win(g,h,13.7,2.3,{n:1,w:.85}),...win(g,h,8.6,1.9,{n:1,w:.75}),...win(g,h,3.4,1.7,{n:1,w:.42,ink:null})]:[]);k.using({ink:ROUGH,kind:ASHLAR},()=>block(g,-.1,g.long+.1,-3,2.6,.25,-.1,.8));for(const [y,o] of [[7.4,.16],[18.4,.12],[24,.34]])band(g,y,{h:.24,o});frieze(g,0,g.long,23.6,{every:.6,drop:.45});if(out){loose(TRIM,PLAIN,()=>{block(g,-.35,g.long+.35,12.2,12.5,.95);block(g,-.25,g.long+.25,11.8,12.2,.6);block(g,-.1,g.long+.1,11.3,11.8,.3)});m.balustrade(g.part(-.3,g.long+.3,.8),0,g.long+.6,12.5,{h:.8,every:2.8,step:.28,ink:TRIM})}}
    const l=[[3.95,24.1],[3.1,25.6],[1.55,34],[.06,44.2]].map(([r,y])=>arc(...T,r,6,366,8).map(([x,z])=>[x,y,z]));k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{for(let i=1;i<4;i++)for(let j=0;j<8;j++){const v=(j+1)%8;k.quad(l[i-1][v],l[i-1][j],l[i][j],l[i][v])}});loose(LEAD,PLAIN,()=>{for(let i=1;i<4;i++)for(let j=0;j<8;j++)k.beam(l[i-1][j],l[i][j],.12,.1)});vane(T,44.1,2.6)
  }

  function terrace(){
    k.using({ink:'#d8cbaa',kind:EARTH},()=>k.lid([...YARD].reverse(),COURT+.04));k.using({ink:'#b3ab9b',kind:COBBLE},()=>{k.lid([...STABLES].reverse(),6.34);for(const [q,a,b,c,d] of [[EAST.P,-1.7,1.7,-10.4,1],[WEST.P,-2,2,-12,1],[WEST.P,-2.6,2.6,1,16],[L,-4.6,-1.2,-34.4,-19]])k.lid([q(a,c),q(a,d),q(b,d),q(b,c)],6.36)})
    const ring=EDGE.map(q=>L(...q));k.using({ink:'#b9b09c',kind:PAVING},()=>k.lid([...ring].reverse(),TERRACE+.02))
    for(let i=1;i<ring.length;i++){const f=F(ring[i-1],ring[i]);k.using({ink:'#b59a7d',kind:RUBBLE},()=>block(f,0,f.long,-4,TERRACE-.2,.05,-.4,1));band(f,TERRACE-.25,{h:.22,o:.14});crenel(f,TERRACE,{o:.06,merlon:1.1,gap:.6,breast:.5,h:.45,hang:false,thick:.45,ink:i===2||i===4?BRICKS:ROUGH})}
    for(const [u,v] of EDGE.slice(1,5)){const q=L(u,v);k.using({ink:BRICKS,kind:BRICK},()=>k.cone(...q,1.65,1.35,-4,6.4,18));crown(arc(...q,1.35,0,360,18),6.6,{out:.2,merlon:.6,gap:.4,breast:.35,high:.4,thick:.28})}
    // The walk around the library tower.
    const c=L(...LIBRARY),r=9,A=Array.from({length:13},(_,i)=>{const a=(124+i*12)/57.2958;return [c[0]+Math.sin(a)*r,c[1]-Math.cos(a)*r]}),B=[...A.slice(0),];for(let i=1;i<B.length;i++){const f=F(B[i],B[i-1]).n[0]*(B[i][0]-c[0])+F(B[i],B[i-1]).n[1]*(B[i][1]-c[1])>0?F(B[i],B[i-1]):F(B[i-1],B[i]);k.using({ink:ROUGH,kind:RUBBLE},()=>block(f,0,f.long,0,7.3,.05,-.4,.5));loose(TRIM,PLAIN,()=>block(f,0,f.long,7.3,7.45,.12,-.48))}
    k.using({ink:'#b5ab94',kind:PAVING},()=>k.lid(arc(...c,r,0,360,30),6.45))
    // Tables and shades in the court.
    for(const [u,v,s] of [[-15,-16.6,1],[-11.4,-15.4,1],[-8.6,-17,1],[3.8,-15.6,1],[7,-17,1],[10.4,-15.8,1],[13,-13.4,1],[-12.6,-12.6,1]]){const [x,z]=L(u,v),y=COURT;loose('#c27a72',LEAVES,()=>{if(s)k.cone(x,z,1.5,.05,y+2.2,y+2.9,8)});loose('#8a5c3c',WOOD,()=>{k.cone(x,z,.05,.05,y,y+2.9,6);k.cone(x,z,.55,.55,y+.7,y+.76,8);for(let i=0;i<4;i++){const a=i*1.57+.5;k.cone(x+Math.sin(a)*1.05,z+Math.cos(a)*1.05,.22,.22,y+.4,y+.46,6)}})}
    for(const [u,v,h] of [[-24,-6,1.4],[-24.4,-1,1.8],[-24.2,3.6,1.4],[-21,6.6,1.6],[-13.4,6.8,1.5],[7,6.7,1.6],[14.6,6.6,1.5]])p.tree(...L(u,v),{y:COURT-.1,h,kind:'bush'});for(const [u,v] of [[-10.6,-.6],[-1.4,-.7],[18.6,-6.4],[18.6,4.6]])p.tree(...L(u,v),{y:COURT-.1,h:2.3,kind:'cypress'})
    for(const [u,v] of [[-4,-9],[1,-6.5],[8,-4],[-14,-3],[24,46]])p.person(...L(u,v),undefined,u>20?{}:{y:COURT})
  }
}

const YARD=[[-26,-14],[-20,-20],[14,-20],[20.5,-13],[21,8],[-26,8]].map(q=>L(...q)),STABLES=[[-20,-47],[-15,-47],[-15,-50],[10,-50],[10,-32],[-20,-32]].map(q=>L(...q)),ROOM=EDGE.map(q=>L(...q))
const BARE=[[-42,-24],[-31,-49],[-20,-49],[-17,-64],[11,-64],[15,-32],[24,-32],[34,-24],[42,-8],[42,8],[36,28],[18,36],[6,47],[-12,47],[-22,36],[-44,33]].map(q=>L(...q))
const APPROACH=[EAST,WEST].map(({P})=>[P(-13,-4),P(13,-4),P(9,27),P(-9,27)])
export const castle=surveyed({
  id:'marienburghannover',name:['Marienburg Castle','Schloss Marienburg'],place:['Pattensen, Lower Saxony','Pattensen, Niedersachsen'],spot:[9.766776,52.172315],zero:130,office:'ni',survey:260,reach:140,
  look:{wall:['#cfc6b0'],without:BARE},level:[[YARD,COURT],[[[-3,-13],[3,-13],[3,16],[-3,16]].map(q=>WEST.P(...q)),6.2],[STABLES,6.3],[ROOM,TERRACE-.2]],clear:(x,z)=>[BARE,...APPROACH].some(q=>within(q,x,z)),
  more:(k,ground,p,data)=>{more(k,ground,p)},sun:[205,40],woods:[260,.1],
  home:[[-1,17,2],168,20,140],mini:{view:[[0,14,-4],205,30,150],foot:-8},
  stages:[[1867,['Today','Heute'],['The castle as it was left in 1867 and as it stands today.','Das Schloss, wie es 1867 verlassen wurde und wie es heute steht.']]],
  sights:[[['South front','Südfront'],[3.9,17,23.9],163,14,72],[['Court','Schlosshof'],[-4.6,16,-4.9],25,38,46],[['Chapel','Schlosskapelle'],[19.9,17,-6.9],283,12,30],[['Library tower','Bibliotheksturm'],[-26.1,20,24.4],228,16,60],[['Bridge gate','Brückentor'],[16.4,15,-27.8],32,6,24],[['Rondel','Rondell'],[-16.5,10,-45.2],350,40,60]],
  story:[["King George V of Hanover gave the hill above the Leine to Queen Marie for her birthday in 1857, with the plan for a summer seat that carries her name. Conrad Wilhelm Hase, the leading architect of the Gothic revival in northern Germany, designed the four wings around a court. The foundation stone was laid on 9 October 1858. His pupil Edwin Oppler planned the rooms inside from 1865.",'König Georg V. von Hannover schenkte Königin Marie 1857 zum Geburtstag den Berg über der Leine mit dem Plan für einen Sommersitz, der ihren Namen trägt. Conrad Wilhelm Hase, der führende Baumeister der Neugotik in Norddeutschland, entwarf die vier Flügel um einen Hof. Der Grundstein wurde am 9. Oktober 1858 gelegt. Sein Schüler Edwin Oppler plante ab 1865 den Ausbau der Räume.'],
    ['In 1866 Prussia annexed the kingdom of Hanover and the king went into exile in Austria. The queen moved to the Marienburg in 1867 but soon followed him. Work stopped, and the knights’ hall was never finished. So the castle has stayed as its builders left it, a house of the Gothic revival almost without later changes.','1866 annektierte Preußen das Königreich Hannover, und der König ging nach Österreich ins Exil. Die Königin zog 1867 auf die Marienburg, folgte ihm aber bald. Die Arbeiten endeten, der Rittersaal wurde nie fertig. So blieb das Schloss, wie es die Bauleute verließen, ein Haus der Neugotik fast ohne spätere Veränderungen.']],
  sources:[['Alle Burgen: Schloss Marienburg','https://www.alleburgen.de/bd.php?id=17483'],['Conrad Wilhelm Hase: Marienburg','https://glass-portal.hier-im-netz.de/cwhase/m-r/marienburg.htm']],
  about:['Drawn by hand: the plan and all heights after the official surface model of today, the fronts after photographs from the ground and from the air. Estimated are the lower windows of the east side, which stand behind trees, the inner sides of the stables and small ornaments. Trees that hide the gates are left out. The inside is not shown.','Von Hand gezeichnet: Grundriss und alle Höhen nach dem amtlichen Oberflächenmodell von heute, die Fassaden nach Fotografien vom Boden und aus der Luft. Geschätzt sind die unteren Fenster der Ostseite, die hinter Bäumen stehen, die Innenseiten der Ställe und kleiner Schmuck. Bäume, die die Tore verdecken, sind weggelassen. Das Innere wird nicht gezeigt.']
})
