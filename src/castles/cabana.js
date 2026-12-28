import {ASHLAR,frame,IRON,PAVING,PLAIN,PLASTER,RUBBLE,TILES,within} from './kit.js'
import {face} from './facade.js'
import {apart,moved} from './fort.js'
import {bastions,ccw,curved} from './bastions.js'
import {props} from './props.js'
import {southern} from './southern.js'
import {drawTown,townOf} from './town.js'
import around from './towns/cabana.js'

// San Carlos de la Cabaña. The lines of all walls are from OpenStreetMap, checked against a satellite picture; heights come from the
// free elevation model and from photographs. Level 0 is the sea.
const YARD=30.5,DECK=38,FIELD=31.5
/** The front towards the harbour, from the north-west to the high south-eastern corner. */
const HARBOUR=[[-246,-132],[-249,-121],[-247,-116],[-237,-109],[-218,-88],[-209,-43],[-192,-28],[-187.6,-25],[-180,-32],[-169,-22],[-100,18],[-31,26],[10,72],[14,82],[15,91],[25,97],[34,108],[44,112],[54,118],[50,123],[118,174]],RISE=[[118,174],[133,185],[162,203],[169,226]]
/** The land front from west to east: bastion of the north-west, curtain with the gate, bastion in the middle, eastern curtain. */
const NW=[[-239,-134],[-242,-186],[-109,-124],[-106,-118],[-108,-111],[-121,-107],[-123,-99],[-124,-89],[-124,-78]],CURTAIN=[[-124,-78],[-42,-67],[32,-56],[41,-49]],MID=[[41,-49],[54,-65],[55,-79],[49,-83],[44,-86],[43,-94],[48,-98],[147,-109],[149,-96],[160,-13],[156,-4],[149,-3],[140,-13]],EAST=[[126,-8],[104,7],[123,12],[184,148],[193,161]]
const INNER=[[-226,-144],[-148,-106],[-153,-68],[-39,-49],[23,-39],[28,-30],[25,-10]],REAR=[[25,-10],[82,33]],STREET=[[82,33],[102,24],[112,26],[167,152],[165,162],[153,167],[158,189]]
const WESTBODY=[...NW,...CURTAIN.slice(1),...[...INNER].reverse()],MIDDLE=[...MID,...EAST.slice(0,2),[82,33],[25,-10],[28,-30]],EASTBODY=[...EAST.slice(1),[176,170],[158,189],...[...STREET].reverse().slice(1)]
const TAIL=[[193,161],[207,158],[216,152],[214,143],[218,135.5],[224,137],[290,208],[311,231],[270,240],[260,238],[169,226],[162,203],[176,170]]
const RAVELIN=[[-68,-138],[-59,-158],[-18,-179],[18,-137],[20,-118],[-3,-123],[-27,-128],[-47,-132]],COURT=[[-47,-132],[-44,-141],[-34,-149],[-21,-156],[-5,-135],[-3,-123],[-27,-128]]
const RAVELIN2=[[193,15],[209,10],[265,33],[247,86],[232,97],[222,83],[199,33]],COURT2=[[199,33],[209,31],[233,42],[236,48],[234,70],[222,83]]
const TENAILLE=[[-99,-116],[-59,-96],[-33,-89],[-12,-84],[32,-92],[30,-75],[-16,-73],[-37,-75.6],[-69,-84],[-102,-95]],TENAILLE2=[[145,15],[157,6],[162,4],[162,12],[166,48],[178,73],[191,99],[214,127],[198,132],[170,96],[152,57],[148,33]]
const EDGE=[[-254,-150],[-252,-200],[-246,-208],[-240,-209],[-116,-154],[-89,-144],[-61,-166],[-18,-191],[-14,-190],[38,-124],[150,-125],[157,-121],[160,-108],[171,-65],[187,-3],[200,-2],[273,28],[270,40],[245,113],[270,148],[330,224]]
const INSIDE=[...HARBOUR,...RISE.slice(1,3),[158,189],...[...STREET].reverse().slice(1),...[...REAR].reverse().slice(1),...[...INNER].reverse().slice(1),[-239,-134]]
const MOAT=[...moved(EDGE,-1.3),[311,231],[224,137],[193,161],[150,40],[104,7],[100,-50],[40,-49],[-60,-60],[-150,-80],[-230,-150]]
const COAST=[[-420,-330],[-330,-190],[-300,-120],[-272,-62],[-252,-20],[-228,-2],[-199,12],[-180,28],[-160,45],[-134,60],[-92,58],[-68,68],[-50,90],[-33,112],[-24,128],[5,152],[50,178],[80,203],[104,226],[112,250],[124,262],[90,268],[417,496],[520,560]]
// Heights on open ground: the field, the yard, the slope and the floor of the moat.
const SPOTS=[[-230,-240,25],[-200,-215,28.5],[-150,-190,30],[-116,-170,31],[-90,-160,FIELD],[-60,-185,FIELD],[-10,-210,FIELD],[40,-150,FIELD],[100,-140,FIELD],[160,-140,31.2],[180,-90,31.2],[190,-40,31.4],[200,-20,31.8],[230,-10,32],[280,10,33.5],[285,60,36],[265,100,38],[262,122,39.5],[290,150,41.5],[330,190,42],[330,60,35.5],[340,120,39],[300,-60,32],[240,-120,30.5],[-270,-150,14],[-262,-120,17],[-240,-90,19],[-226,-60,17.5],[-222,-30,13],[-195,-14,20],[-160,2,21],[-130,20,20],[-100,36,18],[-60,40,19],[-20,55,19.5],[0,80,18.5],[8,104,18],[30,118,19],[40,135,17],[80,160,17],[110,184,18.5],[140,203,20],[160,226,23],[200,246,25],[250,254,31],[300,248,35],[340,240,39],[160,262,12],[210,290,8.5],[300,300,14],[-150,30,9],[-100,50,7],[-60,60,8],[-20,120,5],[40,160,7],[90,200,7]]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),shore=(()=>{const W=COAST.slice(0,21);return [...W,[128,262],[417,480],[520,540],[900,540],[900,-900],[-420,-900]]})()
const near=(ring,x,z)=>within(ring,x,z)
const rise=(x,z)=>{const t=clamp((x*.55+z*.85-170)/110,0,1);return YARD+t*7}
export function land(x,z,natural){
  const far=Math.hypot(x,z);if(far>=890&&natural<1)return -8
  if(x<-330||x>350||z>330||z<-300)return natural<1.2?-3:natural
  if(!within(shore,x,z))return z>330||x>150&&z>280?natural<1.2?-3:natural:-1.6-Math.min(6,apart(COAST,x,z,false)*.12)
  let s=0,w=0;for(const [a,b,h] of SPOTS){const v=1/((x-a)**2+(z-b)**2+4)**1.7;s+=v*h;w+=v}
  const d=apart(COAST,x,z,false),edge=clamp(Math.max((Math.abs(x-10)-270)/65,(-z-235)/60,(z-250)/70),0,1),base=Math.min(.4+d*.95,s/w),h=base+(Math.max(.6,natural-(natural>20?1.5:0))-base)*edge*edge*(3-2*edge)
  if(near(TAIL,x,z))return Math.min(40.6,34)
  if(near(WESTBODY,x,z)||near(EASTBODY,x,z))return 28;if(near(MIDDLE,x,z))return 33
  if(near(RAVELIN,x,z)||near(TENAILLE,x,z)||near(TENAILLE2,x,z)||near(RAVELIN2,x,z))return 25
  if(near(INSIDE,x,z)&&apart(HARBOUR,x,z,false)>1.5&&apart(RISE,x,z,false)>1.5)return rise(x,z)-.05
  if(near(MOAT,x,z)&&!near(INSIDE,x,z))return 24.6+clamp((x-120)/160,0,1)*7+clamp((z-120)/100,0,1)*3-clamp((-x-150)/100,0,1)*3
  return h
}

function build(k,ground){
  const S=bastions(k,ground,{stone:'#b8aa8f',trim:'#c9bda3',deck:'#a9a08e',lime:'#dcc9a4',dark:'#5c564c',pale:'#e3d3bd',old:.75}),{loose,block,skin,breast,tilted,bridge,retain,gun,hole,doorIn,box,patch,shot,arch,prism}=S,{roll}=k,p=props(k,ground),{palm}=southern(k,ground),q=([x,z],y)=>[x,y,z]
  const story=(name,text)=>({name,text}),part=(item,draw)=>k.using({item},draw),lid=(ring,y,ink='#a9a08e',kind=PAVING)=>k.using({ink,kind},()=>k.lid(ccw(ring),y)),back=r=>[...r].reverse()
  const PINK='#b57a72',WHITE='#ece7dc',way=(P,wide,ink,lift=.1)=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]);patch(f.at(-.3,wide/2),f.at(f.long+.3,wide/2),f.at(f.long+.3,-wide/2),f.at(-.3,-wide/2),ink,lift)}}
  /** The front of vaulted rooms: doors with white frames, small windows above, a pink base and ledge. */
  const rooms=(f,y0,y1,{every=3.6,skip=()=>false,plain=false}={})=>{const n=Math.floor((f.long-1.4)/every)
    loose(PINK,ASHLAR,()=>{block(f,0,f.long,y0,y0+1.5,.05);block(f,0,f.long,y1-1,y1,.07)});if(plain)return
    for(let i=0;i<n;i++){const v=f.long/2+(i-(n-1)/2)*every;if(skip(v))continue;hole(f,v,y0+.1,1.15,2.7,{ink:i%5===3?'#54463a':'#2f2a26',frame:WHITE,o:.09});if(i%2)hole(f,v,y0+4.5,.8,1,{ink:'#3a3430',frame:WHITE,o:.05})}}
  const barrack=(ring,y0,y1,roof,o={})=>{const r=ccw(ring);k.using({ink:'#cbb999',kind:RUBBLE},()=>k.solid(r,y0-1,y1,{top:[roof,PAVING]}));r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]);rooms(f,y0,y1,{...o,...o.sides?.[i]});k.using({ink:'#c5b494',kind:ASHLAR},()=>k.solid([f.at(0,.02),f.at(f.long,.02),f.at(f.long,-.6),f.at(0,-.6)],y1-.02,y1+.7))});return r}
  const tiled=(ring,y,top,{ink='#dcc79a',roof='#b95f3c',hip=0,over=.5,foot=2}={})=>{const r=ccw(ring),a=face(r[0],r[1]),b=face(r[1],r[2]),l=a.long>b.long?a:b,s=a.long>b.long?b:a,c=[0,1].map(i=>r.reduce((t,v)=>t+v[i]/4,0));k.using({ink,kind:PLASTER},()=>k.solid(r,ground(...c)-foot,y));k.using({ink:roof,kind:TILES},()=>k.roof(frame(c[0],c[1],Math.atan2(l.d[0],-l.d[1])*57.2958),l.long,s.long,y,top-y,{over,hip}));return r.map((v,i)=>face(v,r[(i+1)%4]))}
  const bearing=f=>Math.atan2(f.n[0],-f.n[1])*57.2958
  const row=(path,y,every,inset,o={})=>{for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),n=Math.floor((f.long-2)/every);for(let j=0;j<n;j++){const [x,z]=f.at(f.long/2+(j-(n-1)/2)*every,-inset);gun(x,z,y??ground(x,z),bearing(f),o)}}}

  part(story(['Harbour front','Hafenfront'],['More than 700 metres of wall follow the edge of the hill, high above the channel. From here Havana could be fired on, as the British had shown in 1762. Every evening at nine a gun is fired, once the sign that the town gates were closing.','Mehr als 700 Meter Mauer folgen dem Rand des Hügels, hoch über der Hafeneinfahrt. Von hier ließ sich Havanna beschießen, wie die Briten 1762 gezeigt hatten. Jeden Abend um neun fällt ein Schuss, einst das Zeichen, dass die Stadttore schlossen.']),()=>{
    skin(HARBOUR,(x,z)=>Math.min(ground(x,z),YARD-3)-7,YARD,{lean:.1});breast(HARBOUR,YARD,{thick:2.4,high:1.15,fall:.25,every:[0,0,0,7,7,6,0,0,0,12,14,9,0,0,0,0,0,0,9],throat:.8,mouth:1.5,sill:.3})
    skin(RISE,(x,z)=>ground(x+4*(x>160?-1:0),z+4)-6,(x,z)=>z>200?41:rise(x,z)+.4,{lean:.1});breast(RISE.slice(0,3),(x,z)=>z>200?41:rise(x,z)+.4,{thick:2.4,high:1.2,fall:.25})
    row([HARBOUR[3],HARBOUR[4],HARBOUR[5]],undefined,7,4.4,{long:3});row([HARBOUR[11],HARBOUR[12]],undefined,5.6,4.6,{long:3.2});row([HARBOUR[19],HARBOUR[20]],undefined,9,4.4,{long:3})
    for(const [x,z] of [[-240,-124],[-236,-132],[-232,-118]])gun(x,z,ground(x,z),250,{long:3.2})
  })
  part(story(['North-western bastion','Nordwestbastion'],['The half bastion next to El Morro ends in a rounded shoulder. The openings in its roof bring air and light into the vaults, which served as quarters and later as prison cells.','Die Halbbastion auf der Seite von El Morro endet in einer runden Schulter. Die Öffnungen im Dach bringen Luft und Licht in die Gewölbe, die als Unterkünfte und später als Gefängniszellen dienten.']),()=>{
    lid(WESTBODY,DECK);skin(back(NW),20,DECK,{lean:.13});const N=back(NW);breast(N,DECK,{thick:6,high:1.6,fall:.7,every:[7,7,0,0,0,0,8,0]})
    k.using({ink:'#c9b796',kind:RUBBLE},()=>{const f=face([-239,-134],[-226,-144]),g=within(WESTBODY,...f.at(f.long/2,1))?face([-226,-144],[-239,-134]):f;k.quad(q(g.at(0),24),q(g.at(g.long),24),q(g.at(g.long),DECK),q(g.at(0),DECK))})
    for(let i=0;i<8;i++)for(const [u,v] of [[0,0],[6,9],[-5,16]]){const x=-206+i*11.6+u-6,z=-159+i*5.6+v;if(within(WESTBODY,x,z)&&apart(WESTBODY,x,z)>3)k.using({ink:'#a8654a',kind:PLASTER},()=>k.solid(ccw([[x-1.3,z-.8],[x+.8,z-1.4],[x+1.4,z+.9],[x-.7,z+1.5]]),DECK-.1,DECK+.8,{top:['#8c5038',PLAIN]}))}
    box(-240.6,-184.6,DECK,{r:1.05,high:2.4,ink:'#cbbfa5'});box(-107.4,-119,DECK,{r:1.05,high:2.4,ink:'#cbbfa5'})
  })
  part(story(['Rampart with vaulted rooms','Wall mit gewölbten Räumen'],['The walls are hollow: behind the doors along the inner street lie bomb-proof vaults for soldiers and stores, and guns stood on their roof.','Die Wälle sind hohl: Hinter den Türen an der inneren Straße liegen bombensichere Gewölbe für Soldaten und Vorräte, und auf ihrem Dach standen Geschütze.']),()=>{
    skin(back(CURTAIN),20,DECK,{lean:.13});breast(back(CURTAIN),DECK,{thick:4.6,high:1.5,fall:.6,every:[0,8,8]})
    const inner=[...INNER,...REAR.slice(1),...STREET.slice(1)];k.using({ink:'#c9b796',kind:RUBBLE},()=>{for(let i=1;i<inner.length;i++){const f=face(inner[i-1],inner[i]);k.quad(q(f.at(0),YARD-1),q(f.at(f.long),YARD-1),q(f.at(f.long),DECK),q(f.at(0),DECK))}})
    for(let i=1;i<inner.length;i++){const f=face(inner[i-1],inner[i]);if(f.long>6)rooms(f,rise(...f.at(f.long/2)),DECK,{skip:v=>i===3&&Math.abs(v-f.long+3)<5||i===4&&v<4});loose('#c5b494',ASHLAR,()=>block(f,0,f.long,DECK,DECK+.7,.02,-.6))}
    const E=back(EAST.slice(1));lid(EASTBODY,DECK);skin(E,20,DECK,{lean:.13});breast(E,DECK,{thick:4.6,high:1.5,fall:.6,every:[0,8,0]})
    k.using({ink:'#b8aa8f',kind:ASHLAR},()=>{const f=face([158,189],[176,170]);k.quad(q(f.at(0),28),q(f.at(f.long),28),q(f.at(f.long),DECK),q(f.at(0),DECK))})
  })
  part(story(['Bastion in the middle','Mittlere Bastion'],['The largest bastion has rounded shoulders that hide the guns behind them. Big trees now stand between a restaurant and the old casemates, and a small bridge leads to the field.','Die größte Bastion hat runde Schultern, hinter denen Geschütze verborgen standen. Heute stehen große Bäume zwischen einem Restaurant und den alten Kasematten, und eine kleine Brücke führt zum Feld.']),()=>{
    const y=35.6,path=back(MID),wall=back([...MID,...EAST.slice(0,2)]);lid(MIDDLE,y,'#7f8a52',PLAIN);skin(wall,20,y,{lean:.13});breast(path,y,{thick:6.4,high:2.2,fall:.9,every:[0,0,0,0,7,0,6.6,0,0,0,0,0]})
    k.using({ink:'#c9b796',kind:RUBBLE},()=>{const f=face(...REAR);k.quad(q(f.at(f.long,-.6),y),q(f.at(0,-.6),y),q(f.at(0,-.6),DECK),q(f.at(f.long,-.6),DECK));k.quad(q(f.at(0),DECK),q(f.at(f.long),DECK),q(f.at(f.long,-.6),DECK),q(f.at(0,-.6),DECK))})
    box(45,-96.4,y+1.4,{r:1.1,high:2.4,ink:'#cbbfa5'});box(52.6,-66.4,y+1,{r:1.1,high:2.4,ink:'#cbbfa5'})
    const put=(ring,h,top,o)=>{const r=ccw(ring),a=face(r[0],r[1]),b=face(r[1],r[2]),l=a.long>b.long?a:b,s=a.long>b.long?b:a,c=[0,1].map(i=>r.reduce((t,v)=>t+v[i]/4,0));k.using({ink:'#e8d9b4',kind:PLASTER},()=>k.solid(r,y-.2,y+h));if(o)k.using({ink:'#c25f36',kind:TILES},()=>k.roof(frame(c[0],c[1],Math.atan2(l.d[0],-l.d[1])*57.2958),l.long,s.long,y+h,top,{over:.5,hip:4}));else lid(r,y+h+.02,'#b5674a');r.forEach((v,i)=>{const f=face(v,r[(i+1)%4]),n=Math.floor(f.long/4);for(let j=0;j<n;j++)hole(f,(j+.5)*f.long/n,y+.2,1.3,2.4,{ink:'#5b4a39',frame:WHITE})})}
    put([[113,-76],[126,-78],[133,-43],[119,-39]],4.6,3.4,true);put([[72,-80],[113,-86],[113,-74],[73,-68]],3.4,0);put([[126,-88],[136,-90],[138,-76],[128,-76]],3.2,0)
    // The arc of casemates at the southern shoulder.
    const A=curved([[103,-11],[112,-19],[124,-25],[137,-28]]),B=curved([[110,-4],[117,-10],[127,-16],[139,-18]]);k.using({ink:'#c9b796',kind:RUBBLE},()=>k.solid(ccw([...A,...back(B)]),y-.2,y+4,{top:['#a8694f',PAVING]}));for(let i=1;i<A.length;i++){const f=face(A[i],A[i-1]);if(f.long>1.6)hole(f,f.long/2,y+.1,1.2,2.4,{round:true,frame:WHITE})}
    for(const [x,z,h] of [[62,-55,12],[70,-46,13],[80,-52,14],[88,-42,13],[72,-30,12],[84,-24,12],[95,-32,11],[60,-34,11],[66,-66,11],[98,-54,12],[90,-62,10],[78,-14,9],[92,-6,8]])p.tree(x,z,{y,h,ink:['#46602f','#51703a','#3f5a2c'][Math.floor(x)%3]})
    const f=face([148.6,-97.4],[149.6,-93.6]);doorIn(f,f.long/2,FIELD,2.6,3.2,{rim:'#cbbfa5',o:.9});bridge([149,-96],[163,-99.6],23,FIELD,3.4,[[4,23.2,4,6.5],[10,23.2,4,6.5]])
  })
  part(story(['Main gate','Haupttor'],['The gate of 1774 is a work of art among bare walls: two pairs of heavy columns carry a broken cornice, and above the arch hangs the oval coat of arms of Spain. The bridge in front once had a drawbridge on chains.','Das Tor von 1774 ist ein Kunstwerk zwischen kahlen Mauern: Kräftige Säulen tragen ein verkröpftes Gesims, über dem Bogen hängt das ovale Wappen Spaniens. Die Brücke davor hatte einst eine Zugbrücke an Ketten.']),()=>{
    const c=[-37.4,-65.9],t=face([32,-56],[-42,-67]),v=(c[0]-32)*t.d[0]+(c[1]+56)*t.d[1],f=face(t.at(v-5.6,1.5),t.at(v+5.6,1.5)),L=f.long,m=L/2,y=FIELD,stone='#b5a78c',light='#cdc2aa'
    k.using({ink:stone,kind:ASHLAR},()=>k.solid(ccw([f.at(0),f.at(L),f.at(L,-6),f.at(0,-6)]),20,y+9.2));k.using({ink:'#a3977f',kind:PLASTER},()=>k.solid(ccw([f.at(1.6),f.at(L-1.6),f.at(L-1.6,-5),f.at(1.6,-5)]),y+9.2,y+10.2))
    loose('#2a2622',PLAIN,()=>block(f,m-1.7,m+1.7,y,y+3.3,.03));loose('#ddd6c6',PLASTER,()=>{for(let i=0;i<10;i++){const a=i*Math.PI/10,b=a+Math.PI/10,e=s=>q(f.at(m+Math.cos(s)*1.7,.05),y+3.4+Math.sin(s)*1.7);k.quad(q(f.at(m,.05),y+3.4),e(a),e(b),q(f.at(m,.05),y+3.4))}})
    loose(light,PLAIN,()=>{block(f,m-2.1,m-1.7,y,y+3.4,.18);block(f,m+1.7,m+2.1,y,y+3.4,.18);arch(f,m,y+3.4,y+3.4,1.7,.45,.2,12)
      for(const a of [-1,1])k.beam(q(f.at(m+a*1.3,.18),y+5.2),q(f.at(m+a*2.4,.18),y+7),.7,.2)
      for(const s of [1.75,L-1.75]){const [x,z]=f.at(s,.55);block(f,s-.85,s+.85,y-.2,y+.9,1.15);k.cone(x,z,.62,.5,y+.9,y+6.3,14);k.cone(x,z,.5,.75,y+6.3,y+6.7,14);block(f,s-.85,s+.85,y+6.7,y+7,1.2);block(f,s-.62,s+.62,y+7,y+8.3,.95);block(f,s-1,s+1,y+8.3,y+8.65,1.35);block(f,s-1.2,s+1.2,y+8.65,y+9.05,1.6)}
      block(f,-.2,L+.2,y+8.3,y+8.65,.35);block(f,-.3,L+.3,y+8.65,y+9.05,.6);block(f,2.6,L-2.6,y+7.7,y+7.85,.16)})
    // The arms of Spain in an oval, with the crown.
    const oval=(rx,ry,o,ink,cy=y+6.7)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>{const a=i*Math.PI/9;return q(f.at(m+Math.cos(a)*rx,o),cy+Math.sin(a)*ry)})));oval(1,1.35,.24,'#ddd4c0');oval(.62,.8,.27,'#b9ac93',y+6.45);loose('#d8cdb6',PLAIN,()=>{block(f,m-.45,m+.45,y+7.3,y+7.6,.36);block(f,m-.3,m+.3,y+7.6,y+7.9,.32);block(f,m-.03,m+.03,y+5.7,y+7.2,.3);block(f,m-.55,m+.55,y+6.4,y+6.46,.3)})
    k.using({ink:'#a3977f',kind:PLASTER},()=>prism(f,[[1.5,y+10.1],[L-1.5,y+10.1],[m,y+12]],-5,.05))
    const inner=face([-39,-49],[23,-39]);hole(inner,2.4,YARD+.05,3.4,4.6,{round:true,frame:WHITE,o:.08})
    bridge([-35.4,-75.4],[-36.9,-67.2],23,FIELD,4,[],{wall:.05,way:'#8b7a63'});bridge([-27.4,-127.6],[-33,-89.4],23,FIELD,4,[[5,23.2,5.4,6.6],[12.6,23.2,5.4,6.6],[20.2,23.2,5.4,6.6],[27.8,23.2,5.4,6.6],[34,23.2,4,6.4]],{wall:.1,way:'#a79c88'})
    loose('#4a4640',IRON,()=>{for(const [a,b] of [[[-35.4,-75.4],[-36.9,-67.2]],[[-27.4,-127.6],[-33,-89.4]],[[-33.2,-88],[-35.4,-76]]]){const g=face(a,b);for(const s of [-1.9,1.9]){for(const h of [.6,1.05])k.beam(q(g.at(0,s),FIELD+h),q(g.at(g.long,s),FIELD+h),.07,.07);for(let v=0;v<=g.long;v+=2)k.beam(q(g.at(v,s),FIELD),q(g.at(v,s),FIELD+1.05),.07,.07)}}})
  })
  part(story(['Ravelins','Ravelins'],['Before the curtain walls stand free triangular works in the moat. An attacker had to take them first, under fire from the bastions behind. The western one guards the road into the fortress; its inner wall is painted red.','Vor den Kurtinen stehen freie dreieckige Werke im Graben. Ein Angreifer musste sie zuerst nehmen, im Feuer der Bastionen dahinter. Das westliche schützt die Straße in die Festung; seine innere Mauer ist rot gestrichen.']),()=>{
    for(const [ring,court,y,top,cut,out] of [[RAVELIN,COURT,FIELD,37,[[-68,-138],[-47,-132],[-44,-141],[-34,-149],[-21,-156],[-5,-135],[-3,-123],[20,-118]],[[20,-118],[18,-137],[-18,-179],[-59,-158],[-68,-138]]],[RAVELIN2,COURT2,33.4,38.6,[[193,15],[199,33],[209,31],[233,42],[236,48],[234,70],[222,83],[232,97]],[[232,97],[247,86],[265,33],[209,10],[193,15]]]]){
      lid(court,y,y>33?'#8a9152':'#b3a893',y>33?PLAIN:PAVING);const body=[...cut,...out.slice(1,-1)];lid(body,top);skin(out,20,top,{lean:.13});breast(out,top,{thick:4.4,high:1.5,fall:.6,every:[0,8,8,0]})
      const inner=back(cut);k.using({ink:y>33?'#b3a68d':'#8e3a38',kind:PLASTER},()=>{for(let i=1;i<cut.length;i++){const f=face(cut[i-1],cut[i]),g=face(cut[i],cut[i-1]),c=f.at(f.long/2,.6),u=within(court,...c)?f:within(court,...g.at(g.long/2,.6))?g:null;if(u){k.quad(q(u.at(0),y),q(u.at(u.long),y),q(u.at(u.long),top),q(u.at(0),top));loose('#c4b799',PLAIN,()=>block(u,0,u.long,top-.3,top+.4,.12,-.4));if(y<33)for(let v=2;v<u.long-1;v+=3.4)hole(u,v,y+.1,1,2.3,{round:true,frame:WHITE,ink:'#4a3a30',o:.06})}}});void inner
      const rear=y<33?[[-68,-138],[-47,-132],[-27,-128],[-3,-123],[20,-118]]:[[193,15],[199,33],[222,83],[232,97]];skin(rear,20,(x,z)=>y,{lean:.05,ledge:false})
      for(const i of [0,rear.length-2]){const f=face(rear[i],rear[i+1]);k.using({ink:'#b8aa8f',kind:ASHLAR},()=>k.quad(q(f.at(0),y-.05),q(f.at(f.long),y-.05),q(f.at(f.long),top),q(f.at(0),top)))}
    }
    const g=face([-34,-149],[-44,-141]);void g;const r=face([-44,-141],[-34,-149]),e=within(COURT,...r.at(5,1))?r:face([-34,-149],[-44,-141]);hole(e,e.long/2,FIELD,3.8,4.4,{round:true,frame:WHITE,o:.1,ink:'#1f1b18'});bridge([-62,-167.4],[-55.4,-161],22,FIELD,4,[],{wall:.9})
    const h=face([-18,-179],[-59,-158]);hole(h,h.long-4.6,FIELD,3.6,4,{round:true,frame:'#cbbfa5',o:.9})
  })
  part(story(['Tenailles and moat','Tenaillen und Graben'],['Low earth works lie in the moat before the curtain walls. They hid the foot of the walls from the enemy guns and gave the infantry a second line of fire. The moat itself is dry and cut into rock.','Vor den Kurtinen liegen niedrige Erdwerke im Graben. Sie verbargen den Mauerfuß vor den feindlichen Kanonen und gaben der Infanterie eine zweite Feuerlinie. Der Graben selbst ist trocken und in den Fels gehauen.']),()=>{
    for(const [ring,y,wall] of [[TENAILLE,FIELD,[[32,-92],[-12,-84],[-33,-89],[-59,-96],[-99,-116]]],[TENAILLE2,33.6,[[214,127],[191,99],[178,73],[166,48],[162,12]]]]){const r=ccw(ring);skin(r,20,y,{closed:true,lean:.13,ledge:false});lid(r,y,'#7f8a4b',PLAIN);const f=y===FIELD?[wall.slice(0,3),wall.slice(2)]:[wall];f.forEach((w,i)=>breast(y===FIELD?i?[[-35.6,-89.8],...w.slice(1)]:[...w.slice(0,2),[-30.6,-88.4]]:w,y,{thick:1.6,high:1.4,fall:.2}))}
    way([[-33.2,-89],[-35.4,-75.6]],4,'#a79c88',.05);k.using({ink:'#a79c88',kind:PAVING},()=>k.lid(ccw([[-35.2,-89.4],[-31,-88.6],[-33.3,-75],[-37.4,-75.6]]),FIELD+.04))
    retain(EDGE,{above:.3,thick:2.6,lean:.05});for(const [x,z] of [[-60,-88],[4,-80],[-10,-80]])for(let a=0;a<3;a++)shot(x+a*.8,z,FIELD)
  })
  part(story(['Barracks and chapel','Kasernen und Kapelle'],['Three long blocks between streets housed several thousand men. The chapel of Saint Charles hides in one of them behind a baroque front with a small belfry. Cubans who fought for independence were shot in the moat outside, among them the poet Juan Clemente Zenea in 1871.','Drei lange Blöcke zwischen Straßen boten mehreren Tausend Mann Platz. In einem versteckt sich die Kapelle des heiligen Karl hinter einer barocken Front mit kleinem Glockengiebel. Draußen im Graben wurden Kubaner erschossen, die für die Unabhängigkeit kämpften, 1871 auch der Dichter Juan Clemente Zenea.']),()=>{
    const y=YARD,A=barrack([[-49,-40],[-160,-58],[-165,-27],[-54,-10]],y,DECK,'#c8a48b');void A
    const r=ccw([[15,-31],[-39,-39],[-44,-10],[10,-2]]),south=r.findIndex((a,i)=>{const f=face(a,r[(i+1)%4]);return f.long>40&&f.n[1]>.5});barrack(r,y,DECK,'#b8674a',{sides:{[south]:{skip:v=>v>38&&v<51}}})
    const B=ccw([[105,36],[79,46],[130,168],[156,157]]);barrack(B,31.4,DECK,'#8d8f82')
    for(const [x,z,l] of [[-128,-40,17],[-78,-32,17]]){const f=face([x-l/2,z-l*.08],[x+l/2,z+l*.08]);k.using({ink:'#a9603f',kind:TILES},()=>k.roof(frame(x,z,Math.atan2(f.d[0],-f.d[1])*57.2958),l,3,DECK+.6,1,{over:.2}))}
    // The front of the chapel.
    const f=face(r[south],r[(south+1)%4]),m=44.5,c='#efe6cc';loose(c,PLASTER,()=>{for(const v of [-4.6,-1.75,1.75,4.6]){block(f,m+v-.55,m+v+.55,y,y+.5,.75);block(f,m+v-.4,m+v+.4,y+.5,y+3.7,.6);block(f,m+v-.55,m+v+.55,y+3.7,y+4,.75)}
      block(f,m-5.4,m+5.4,y+4,y+4.5,.7);block(f,m-5.7,m+5.7,y+4.5,y+4.75,.95);for(const v of [-1.5,1.5])block(f,m+v-.35,m+v+.35,y+4.75,y+7.6,.45);block(f,m-2.2,m+2.2,y+7.6,y+7.95,.6);block(f,m-1.9,m+1.9,y+7.95,y+8.4,.4,-.6)
      for(const s of [-1,1]){for(let i=0;i<6;i++){const e=t=>q(f.at(m+s*(4.7-2.8*Math.sin(t*Math.PI/2)),.25),y+7.5-2.5*Math.cos(t*Math.PI/2));k.beam(e(i/6),e((i+1.05)/6),.5,.35)};const [x,z]=f.at(m+s*4.7,.35);k.cone(x,z,.4,.4,y+4.75,y+5.3,8);k.cone(x,z,.42,.05,y+5.3,y+6.3,8)}
      for(const s of [-1,1])block(f,m+s*.95-.35,m+s*.95+.35,y+8.4,y+10.4,.35,-.55);block(f,m-1.5,m+1.5,y+10.4,y+10.7,.5,-.7);const g=[[-1.7,10.7],[1.7,10.7],[0,11.9]];k.polygon(g.map(([v,h])=>q(f.at(m+v,.4),y+h)));k.polygon(back(g).map(([v,h])=>q(f.at(m+v,-.6),y+h)))})
    loose('#a5533e',TILES,()=>{const e=(v,h,o)=>q(f.at(m+v,o),y+h);k.quad(e(1.8,10.7,.5),e(1.8,10.7,-.7),e(0,11.98,-.7),e(0,11.98,.5));k.quad(e(-1.8,10.7,-.7),e(-1.8,10.7,.5),e(0,11.98,.5),e(0,11.98,-.7))})
    for(const v of [-3.2,0,3.2])hole(f,m+v,y+.1,v?1.5:2.4,3.3,{ink:'#352c26',o:.1});hole(f,m,y+5.1,1.1,2,{round:true,ink:'#cfc4a8',frame:'#f6efda',o:.1});loose('#5a4b32',IRON,()=>{const [x,z]=f.at(m,-.1);k.cone(x,z,.34,.16,y+8.75,y+9.3,10);k.beam([x,y+11.9,z],[x,y+13,z],.07,.07);k.beam(q(f.at(m-.3,-.1),y+12.6),q(f.at(m+.3,-.1),y+12.6),.07,.07)})
  })
  part(story(['House of the commander','Haus des Kommandanten'],['In 1959 this house with its tiled roof was the headquarters of Che Guevara, who commanded the fortress after the revolution. It is a museum today.','In diesem Haus mit dem Ziegeldach hatte 1959 Che Guevara sein Hauptquartier, der die Festung nach der Revolution befehligte. Heute ist es ein Museum.']),()=>{
    const F=tiled([[-28,2],[-76,-2],[-77,10],[-29,15]],YARD+4,YARD+7.2,{ink:'#eee6d3',hip:5,roof:'#bd6238'});for(const f of F){const n=Math.floor(f.long/3.6);for(let j=0;j<n;j++)hole(f,(j+.5)*f.long/n,YARD+(j%3?1:.1),1.2,j%3?1.6:2.6,{ink:'#5e3b2b',frame:'#fbf7ec'})}
    tiled([[-83,-5],[-82,-10],[-107,-14],[-108,-9]],YARD+3,YARD+4.4,{ink:'#e6d6b0'});tiled([[-96,18],[-90,19],[-91,23],[-97,22]].map(([x,z])=>[x+1,z-5]),YARD+2.6,YARD+3.6,{hip:1})
  })
  part(story(['Parade ground','Exerzierplatz'],['Lawns, guns and an obelisk lie between the barracks and the harbour front. The obelisk honours Spanish soldiers who fell at Cárdenas in 1850, when Narciso López landed there with an armed expedition.','Zwischen Kasernen und Hafenfront liegen Rasen, Geschütze und ein Obelisk. Er ehrt spanische Soldaten, die 1850 bei Cárdenas fielen, als Narciso López dort mit einer bewaffneten Expedition landete.']),()=>{
    const [x,z]=[83,110],y=ground(x,z);k.using({ink:'#e9e6dd',kind:PLAIN},()=>{k.solid(ccw([[x-1.8,z-1.8],[x+1.8,z-1.8],[x+1.8,z+1.8],[x-1.8,z+1.8]]),y-.5,y+.7);k.solid(ccw([[x-1.1,z-1.1],[x+1.1,z-1.1],[x+1.1,z+1.1],[x-1.1,z+1.1]]),y+.7,y+2.6);k.cone(x,z,1,.55,y+2.6,y+10.4,4);k.cone(x,z,.55,0,y+10.4,y+11.4,4)})
    const P='#b9ad97';way([[-166,-20],[-98,-4],[-45,-5],[14,4],[40,24],[72,52],[126,176],[146,184]],7,P);way([[-160,-62],[-40,-43.6],[20,-34.4]],8.4,P);way([[20,-34],[16,2]],6,P);way([[-51.5,-44],[-48,-6]],5,P);way([[-204,-46],[-176,-26],[-100,11],[-34,20],[4,60],[20,86],[48,110],[70,128],[130,176]],5,'#c4baa4',.14);way([[-232,-116],[-213,-90],[-204,-46]],6,'#c4baa4',.14);way([[-224,-138],[-150,-102],[-157,-66]],14,'#bfb49d',.08);way([[92,30],[108,30],[162,156]],4.4,P)
    way([[40,24],[52,58],[30,84]],2.6,'#c9bfaa',.13);for(const [x,z] of [[30,40],[36,46],[42,52],[25,36],[47,58],[-196,-100],[-206,-104],[-190,-92],[-182,-84],[-216,-112],[-172,-76],[-186,-72],[-198,-86]])p.tree(x,z,{h:4+roll()*2,ink:'#4f6e36'});p.tree(-176,-48,{h:12,ink:'#46622f'});p.tree(-170,-38,{h:10,ink:'#4b6833'})
  })
  part(story(['South-eastern bastion','Südostbastion'],['The ground is highest here. The last bastion closes the fortress above the steep bank and is overgrown today; only a curved row of casemates has kept its red roof.','Hier liegt das Gelände am höchsten. Die letzte Bastion schließt die Festung über dem steilen Hang und ist heute überwachsen; nur eine gebogene Reihe Kasematten hat ihr rotes Dach behalten.']),()=>{
    const y=41,path=back(TAIL.slice(0,10)).slice(0),south=[[169,226],[260,238],[270,240],[311,231]],north=[[311,231],[290,208],[224,137],[218,135.5],[214,143],[216,152],[207,158],[193,161]];void path;lid(TAIL,y,'#74843f',PLAIN)
    skin(south,(x,z)=>ground(x,z+6)-3,y,{lean:.1});breast(south,y,{thick:2.4,high:1.3,fall:.2});skin(north,24,y,{lean:.13});breast(north,y,{thick:5,high:1.5,fall:.7,every:[0,9,0,0,0,0,0]})
    k.using({ink:'#b8aa8f',kind:ASHLAR},()=>{for(const [a,b] of [[[193,161],[176,170]],[[176,170],[162,203]]]){const f=face(a,b);k.quad(q(f.at(0),YARD),q(f.at(f.long),YARD),q(f.at(f.long),y),q(f.at(0),y))}})
    const A=curved([[199,166],[208,164],[216,159],[224,152]]),B=curved([[200,174],[213,171],[222,166],[230,158]]);k.using({ink:'#cbb999',kind:RUBBLE},()=>k.solid(ccw([[189,167],...A,...back(B),[188,174]]),y-.3,y+3.6,{top:['#b8634a',PAVING]}));const g=face([188,174],[200,174]);for(let v=2;v<11;v+=3)hole(g,v,y,1.2,2.4,{round:true,frame:WHITE});for(let i=1;i<B.length;i++){const f=face(B[i-1],B[i]);if(f.long>2)hole(f,f.long/2,y,1.2,2.4,{round:true,frame:WHITE})}
    for(let i=0;i<60;i++){const x=190+roll()*110,z=172+roll()*62;if(within(TAIL,x,z)&&apart(TAIL,x,z)>7)p.tree(x,z,{y,h:1.4+roll()*2.4,kind:'bush',ink:['#56743a','#4a6832'][i%2]})}
  })
  part({name:['Slope to the harbour','Hang zum Hafen'],text:['Dense scrub covers the steep bank below the walls. In the time of the fortress it was kept bare, so that nobody could climb up unseen.','Dichtes Gebüsch bedeckt den steilen Hang unter den Mauern. In der Zeit der Festung hielt man ihn kahl, damit niemand ungesehen hinaufkam.']},()=>{
    for(let n=0,t=0;n<230&&t<9000;t++){const x=-262+roll()*560,z=-150+roll()*430;if(!within(shore,x,z)||within(INSIDE,x,z)||within(TAIL,x,z)||apart([...HARBOUR,...RISE.slice(1)],x,z,false)<6||within(MOAT,x,z)||apart(COAST,x,z,false)<5||apart([...HARBOUR,...RISE.slice(1),[260,238],[311,231]],x,z,false)>70||ground(x,z)>29)continue;n++;p.tree(x,z,{h:2.4+roll()**2*6,kind:n%4?'crown':'bush',ink:['#4c6a33','#587a3b','#41602d','#6b8242'][n%4]})}
    for(let n=0,t=0;n<200&&t<5000;t++){const x=-262+roll()*390,z=-110+roll()*370;if(!within(shore,x,z)||apart(COAST,x,z,false)>4)continue;n++;p.rock(x,z,.6+roll()*1.1,['#b3a68e','#a3967e','#c2b69e'][n%3])}
    way([[146,-190],[141,-172],[146,-160],[166,-134],[176,-122],[180,-104]],7,'#8c8984',.14);way([[180,-104],[188,-86],[212,-72],[236,-70],[257,-88]],7,'#8c8984',.15);way([[164,-99.6],[182,-103]],6,'#8c8984',.16);way([[162,-205],[212,-143],[260,-84],[330,0]],9,'#88857f',.12);way([[-96,-206],[-88,-184],[-76,-174],[-62,-168]],5,'#8f8b84',.15)
    for(const [x,z,h] of [[-92,-180,12],[262,100,9],[276,116,8],[284,96,9],[298,110,8],[270,72,7],[300,74,8],[262,128,9],[-280,-170,8],[-272,-190,7]])p.tree(x,z,{h,ink:'#48662f'});for(const [x,z] of [[258,140],[268,158],[232,122]])palm(x,z,7+roll()*2)
  })
  const PALE=['#eadfc4','#e3c79c','#d9b3a0','#cfd6c4','#e9e6dc','#c9d3d8','#e0b98a'];drawTown(k,townOf(around),{y:(x,z)=>ground(x,z),sea:.2,clear:(x,z)=>within(INSIDE,x,z)||within(MOAT,x,z)||within(TAIL,x,z)||apart(MOAT,x,z)<8,tree:p.tree,trees:260,ground:'#b5ab98',street:'#8f8b84',walls:PALE,roofs:[['#b0694a',TILES],['#c9bfac',PLAIN]],flat:[['#c9bfac',PLAIN],['#b8ae9d',PLAIN],['#d6cebd',PLAIN]]})
  const coats=['#3f5a78','#a44b3c','#54603f','#c9b27a','#d8d5cc','#7fa3b5']
  for(const [x,z,y] of [[-36,-46],[-30,-44],[-60,-46],[-100,-52],[6,2],[-2,4],[12,8],[30,22],[40,30],[60,46],[-60,16],[-120,4],[-180,-60],[-200,-110],[-210,-80],[-170,-90],[80,104],[88,112],[20,70],[-10,24],[-28,-124,FIELD],[-30,-110,FIELD],[-34,-82,FIELD],[-20,-134,FIELD],[-24,-130,FIELD],[-150,-90,DECK],[-90,-66,DECK],[0,-52,DECK],[150,60,DECK],[60,-100],[-60,-172],[176,-100],[170,-110]])p.person(x,z,roll()*360,{...(y!==undefined?{y}:{}),coat:coats[Math.floor(roll()*6)]})
  for(const [x,z,t,l] of [[-140,120,310,10],[-60,230,130,8],[-260,60,310,12]])p.boat(x,z,0,t,{long:l,sail:'#ece7da'})
}

export const castle={
  id:'cabana',name:['La Cabaña, Havana','La Cabaña, Havanna'],place:['Havana, Cuba','Havanna, Kuba'],spot:[-82.3498,23.1469],zero:0,dem:'cabana',usual:2025,seed:63,reach:560,
  soil:{uGrass:'#637a38',uDry:'#8c8449',uSoil:'#a08d6e',uRock:'#a0937b',uTree:'#4d6432',uPath:'#c2b69c'},sun:[215,46],air:['#5497d8','#e2e9ec'],haze:.00009,sea:{y:0,ink:'#154b69'},
  stages:[[2025,['Today','Heute'],['The Spanish fortress of 1774 as it stands today, with trees and later houses inside its walls.','Die spanische Festung von 1774 in ihrem heutigen Zustand, mit Bäumen und späteren Häusern in ihren Mauern.']]],
  home:[[10,28,10],212,17,520],cover:[[-20,30,-20],215,15,420],mini:{view:[[10,20,10],212,34,760],foot:-4},table:[20,20,345,212],
  sights:[
    [['From Old Havana','Von der Altstadt aus'],[-20,28,20],212,4,430],[['Main gate','Haupttor'],[-36,35,-66],8,10,46],[['Land front','Landfront'],[-20,32,-90],20,24,250],[['Chapel','Kapelle'],[0,35,-4],186,8,34],[['Inner street','Innere Straße'],[-70,33,-46],100,4,54],[['Harbour battery','Hafenbatterie'],[-8,32,48],308,14,80],[['Tenaille and moat','Tenaille und Graben'],[-30,31,-84],82,9,110],[['From above','Von oben'],[20,20,20],200,64,680]
  ],
  cuts:[],
  story:[
    ['In 1762 the British took the undefended hill of La Cabaña and shelled Havana from it. When Spain got the city back in the following year, it began the largest fortress that it ever built in America. The military engineer Silvestre Abarca directed the work from 4 November 1763. About 2,000 men laboured here, most of them enslaved people and convicts, until 1774.','1762 besetzten die Briten den unbefestigten Hügel La Cabaña und beschossen von dort Havanna. Als Spanien die Stadt im Jahr darauf zurückbekam, begann es die größte Festung, die es je in Amerika baute. Der Militäringenieur Silvestre Abarca leitete die Arbeiten ab dem 4. November 1763. Rund 2.000 Menschen schufteten hier bis 1774, die meisten von ihnen Versklavte und Sträflinge.'],
    ['The fortress was never attacked. It became a prison: José Martí was held here in 1870. After the revolution of 1959 Che Guevara commanded it, and tribunals sentenced officials of the old regime to death. The fortress opened to the public in 1991.','Die Festung wurde nie angegriffen. Sie wurde zum Gefängnis: 1870 saß José Martí hier ein. Nach der Revolution von 1959 befehligte sie Che Guevara, und Tribunale verurteilten Beamte des alten Regimes zum Tod. Seit 1991 ist die Festung für Besucher geöffnet.']
  ],
  themes:[['c',['Pirates of the Caribbean','Piraten der Karibik']]],
  about:['There is no open survey of this place. The lines of the walls come from OpenStreetMap and a satellite picture. Heights come from a free elevation model with a grid of 30 metres and from photographs; they can be wrong by two or three metres, most of all in the moat and in the south-east. Doors and windows are placed by rule, gate and chapel follow photographs. Trees, visitors and boats are invented; the houses of the town follow the map.','Für diesen Ort gibt es keine offene Vermessung. Die Linien der Mauern stammen aus OpenStreetMap und einem Satellitenbild. Die Höhen kommen aus einem freien Höhenmodell mit 30 Metern Raster und aus Fotografien; sie können um zwei bis drei Meter falsch sein, vor allem im Graben und im Südosten. Türen und Fenster sind nach Regeln gesetzt, Tor und Kapelle folgen Fotografien. Bäume, Besucher und Boote sind erfunden; die Häuser der Stadt folgen der Karte.'],
  sources:[['ICRT, La Fortaleza San Carlos de La Cabaña (Spanish)','https://www.cvi.icrt.cu/un-baluarte-de-la-defensa-de-la-ciudad-la-fortaleza-san-carlos-de-la-cabana/'],['Battlefield Travels, Fortress of San Carlos','https://battlefieldtravels.com/fortaleza-de-san-carlos/'],['UNESCO, Old Havana and its Fortification System','https://whc.unesco.org/en/list/204'],['OpenStreetMap','https://www.openstreetmap.org/#map=17/23.1469/-82.3498'],['Photographs of the fortress on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Fortaleza_de_San_Carlos_de_la_Caba%C3%B1a']],
  land,build
}
