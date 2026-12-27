import {surveyed} from './survey.js'
import {face} from './facade.js'
import {every,isles,wards} from './isles.js'
import {arc,ASHLAR,at,frame,grow,PAVING,PLAIN,rect,RUBBLE,SLATE} from './kit.js'

// Warwick Castle, drawn over the Environment Agency's laser scan, which gives the wall tops, roofs and ground, on outlines from
// OpenStreetMap. Level 0 lies 62 m above the sea; the court lies at 1.5, the Avon at -19.
const STONE='#b8aa91',TRIM='#cfc3a9',DARK='#aa9d86',LEAD='#949b9d'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,door,stack,flag,rampart}=isles(k,ground,{stone:STONE,trim:TRIM,roof:'#6b6a66'}),{rows,loose,block,ledge}=m,u=k.using
  const {tower,facing}=wards(k,{trim:TRIM,middle:[-12,0],paving:['#a89c86',PAVING]}),mid=r=>r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0])
  const crest={breast:.75,high:.85,merlon:1.4,gap:.7,thick:.45,cope:TRIM},slit=['slit',.2,1.6,.6],lamp=['pointed',.6,1.5,.5,'pane'],top=[LEAD,PLAIN]
  const light={n:2,w:.62,h:1.8,gap:.16,kind:'pointed',back:'glass',deep:.35,over:false,frame:[TRIM,.18]},square={...light,kind:'rect',h:1.7,hood:'flat'},great={n:3,w:.78,h:5.4,gap:.16,kind:'pointed',back:'glass',deep:.45,over:false,frame:[TRIM,.26],bars:[1,3,TRIM]}
  /** Battlements on corbels with holes between them: ring of the wall, its top, how far they stand out. */
  const crown=(ring,y,{out=.75,drop=1.5,every:step=1.15,crest:c={}}={})=>{
    const r=grow(ring,out);k.solid(r,y,y+.45,{top});k.parapet(r,y+.45,{...crest,...c})
    loose(TRIM,PLAIN,()=>{ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],f=face(a,b),n=Math.max(1,Math.round(f.long/step)),o=face(b,a),g=f.d&&Math.hypot(...f.at(0,1).map((v,j)=>v-a[j]))?((v)=>v)(area2(ring)<0?f:o):f;for(let j=0;j<n;j++){const c0=(j+.5)*f.long/n;block(g,c0-.17,c0+.17,y-drop,y+.05,out,-.05,.12)}})})
  }
  const area2=r=>r.reduce((s,[x,z],i)=>{const [a,b]=r[(i+1)%r.length];return s+x*b-a*z},0)

  u({ink:STONE,kind:ASHLAR},()=>{
    /* ---- Guy's Tower ---- */
    u(story(['Guy’s Tower','Guy-Turm'],['Finished by 1394 and named after the legendary hero Guy of Warwick. It has twelve sides and five floors and stands 39 m high above the ditch.','Bis 1394 vollendet und nach dem sagenhaften Helden Guy of Warwick benannt. Er hat zwölf Seiten und fünf Geschosse und steht 39 m hoch über dem Graben.']),()=>{
      const r=arc(-8.3,-68.6,6.2,15,375,12),b=[0,60,120,180,240,300];k.solid(r,-3,29,{out:.35,openings:b.flatMap(a=>[7,13,19,24.6].map((y,i)=>[a+(i%2)*30,y,...(i%2?lamp:slit)]))});crown(r,29,{out:.9,drop:1.8})
      loose(TRIM,PLAIN,()=>{for(const y of [5,28.6])k.band(r,0,k.lengthOf(r,true),-.05,.14,y,y+.28,{closed:true})})
      flag(-8.3,-68.6,29.4,9)
    })
    /* ---- Caesar's Tower ---- */
    u(story(['Caesar’s Tower','Caesar-Turm'],['Built from about 1330 to 1360 with several round lobes like a clover leaf, 44 m high from the foot of the rock by the river. Its foot spreads so that stones thrown from above bounced towards attackers. A dungeon lies at the bottom.','Etwa von 1330 bis 1360 mit mehreren Rundungen wie ein Kleeblatt gebaut, 44 m hoch vom Fuß des Felsens am Fluss. Sein Fuß lädt aus, sodass herabgeworfene Steine den Angreifern entgegensprangen. Ganz unten liegt ein Verlies.']),()=>{
      const c=[53.4,-24.6],leaf=[[56.3,-22.6],[52.6,-28],[50.3,-21.8]],ring=[];for(let i=0;i<36;i++){const a=i/36*Math.PI*2,d=[Math.sin(a),-Math.cos(a)];let best=0;for(const [x,z] of leaf){const px=x-c[0],pz=z-c[1],t=px*d[0]+pz*d[1],h=px*px+pz*pz-t*t;if(h<13)best=Math.max(best,t+Math.sqrt(13-h))}ring.push([c[0]+d[0]*best,c[1]+d[1]*best])}
      k.solid(grow(ring,.1),-15,-5,{out:3.2});k.solid(ring,-6,20.6,{openings:[60,110,160,330,20,250].flatMap((a,i)=>[-1.6,4,10,15.6].map((y,j)=>[a,y,...((i+j)%2?lamp:slit)]))});crown(ring,20.6,{out:.8,drop:1.7})
      const t=arc(...c,4.3,0,360,12);k.solid(t,20,25.4,{top,openings:every(15,345,12).map((a,i)=>[a,i%2?23.6:22,'rect',.5,.8,.4,'dark'])});loose(TRIM,PLAIN,()=>k.band(t,0,k.lengthOf(t,true),-.05,.16,24.9,25.2,{closed:true}));k.parapet(t,25.4,{...crest,breast:.5,high:.75,merlon:1.2,gap:.55})
    })
    /* ---- Gatehouse and barbican ---- */
    u(story(['Gatehouse and barbican','Torhaus und Vorwerk'],['The way in led over a drawbridge, through the barbican with two portcullises and holes in the vault, and on through the gatehouse of the 14th century.','Der Weg hinein führte über eine Zugbrücke, durch das Vorwerk mit zwei Fallgittern und Löchern im Gewölbe und weiter durch das Torhaus des 14. Jahrhunderts.']),()=>{
      const f=frame(24.6,-47.8,38),q=(a,b)=>at(f,a,b),box=(a0,a1,b0,b1)=>[q(a0,b0),q(a1,b0),q(a1,b1),q(a0,b1)],way={n:1,w:3,h:4.6,kind:'pointed',back:'dark',deep:2.2,over:true,sill:false},B=box(-4.6,4.6,-5.4,5.4),out=face(q(4.6,5.4),q(4.6,-5.4)),inn=face(q(-4.6,-5.4),q(-4.6,5.4))
      k.solid(B,-2,15.6,{top,openings:[...rows(out,[[1.4,[5.4],way],[7.4,[5.4],{...light,h:2.2}],[11.6,[5.4],light]]),...rows(inn,[[1.4,[5.4],way],[7.6,[3.4,7.4],{...light,h:2.2}],[12.4,[3.4,7.4],{...light,h:1.6}]])]});k.parapet(B,15.6,crest)
      loose('#efe9da',PLAIN,()=>{const c=inn.at(5.4,.12);k.beam([c[0],10.9,c[1]],[c[0]+(inn.at(0,1)[0]-inn.at(0,0)[0])*.12,10.9,c[1]+(inn.at(0,1)[1]-inn.at(0,0)[1])*.12],1.7)})
      for(const [a,b] of [[4.8,-5.4],[4.8,5.4],[-4.8,5.4],[-4.8,-5.4]]){const [x,z]=q(a,b),t=arc(x,z,2.5,22.5+38,382.5+38,8);k.solid(t,-3,20.4,{out:.3,openings:[38,128,218,308].flatMap(g=>[4,9,14,18].map((y,i)=>[g,y,...(i%2?lamp:slit)]))});k.parapet(t,20.4,{...crest,breast:.6,high:.8,merlon:1.1,gap:.6})}
      // Passage between high walls, then the barbican with its two round towers.
      for(const s of [-1,1])k.solid(box(4,12.4,s>0?2.4:-4,s>0?4:-2.4),-5,7.2,{top:['#a89c86',PAVING]})
      const b=box(12,17.4,-4,4),g=face(q(17.4,4),q(17.4,-4));k.solid(b,-7,9.2,{top,openings:rows(g,[[-1.6,[4],{...way,w:2.6,h:4.2}],[5,[4],light]])});k.parapet(b,9.2,crest);for(const s of [-1,1]){const t=arc(...q(17,s*4.2),2.5,0,360,16);k.solid(t,-9,10,{out:.6,openings:[38-50,38,38+50].flatMap(a=>[[a,-1,...slit],[a,5,...slit]])});k.parapet(t,10,{...crest,merlon:1.1,gap:.6})}
      // Bridge over the ditch.
      const w=box(18,31,-2.6,2.6);k.solid(w,-8,-1.7,{top:['#a0967f',PAVING],openings:[[q(24.5,-2.6),-6,'round',3.4,3.4,1,'dark'],[q(24.5,2.6),-6,'round',3.4,3.4,1,'dark']]});for(const s of [[w[1],w[0]],[w[3],w[2]]])k.parapet(s,-1.7,{...crest,closed:false,breast:1,high:.02,merlon:4,gap:.01,thick:.4})
    })
    /* ---- Curtain walls ---- */
    const wall=(points,o={})=>{rampart(points,{thick:1.9,batter:.3,cope:false});const line=points.map(([x,z,,y])=>[x,z,y]);for(let i=0;i<line.length-1;i++){const [a,b]=[line[i],line[i+1]];if(Math.abs(a[2]-b[2])<1.6)k.parapet([[a[0],a[1]],[b[0],b[1]]].reverse(),(a[2]+b[2])/2,{closed:false,...crest,...o})}}
    u(story(['Curtain walls','Ringmauern'],['The stone walls replaced the timber castle of 1068 in the 13th century and were raised in the 14th by the Beauchamp earls.','Die Steinmauern ersetzten im 13. Jahrhundert die Holzburg von 1068 und wurden im 14. von den Grafen aus dem Haus Beauchamp erhöht.']),()=>{
      wall([[-44,-46,-1,5.4],[-35.6,-51.6,-1,9],[-35,-52,-1,12.4],[-13.6,-67.4,0,12.4]]);wall([[-3.4,-67.6,0,11],[20.6,-55,-4,9.8]]);
      wall([[-61.6,-30.8,-1,7],[-60.8,-22.8,-1,7.4],[-72.4,-10,-1,7.4],[-79.2,10.4,-3,7.6],[-81,10.4,-3,8],[-85.4,27,0,12],[-86.8,32.6,0,18]]);wall([[-51,-48.8,-1,4.8],[-58.4,-40.4,-1,4.8]])
      wall([[-49,50.8,-6,8],[-71.8,45.8,0,14]]);wall([[-31.6,55,-9,9],[-40.6,53.9,-9,9]]);wall([[42,-2,-14,8],[50.2,-18.2,-14,9]])
    })
u({ink:DARK,...story(['Range at the eastern wall','Trakt an der Ostmauer'],['A low range with Gothic windows between the barbican and Caesar’s Tower.','Ein niedriger Trakt mit gotischen Fenstern zwischen Vorwerk und Caesar-Turm.'])},()=>{
      const r=[[35.4,-52.2],[33.4,-44],[45.6,-32.4],[49.4,-30.4],[54.6,-35.8],[37,-52.8]],f=face(r[4],r[5]);k.solid(r,-9,6,{top,openings:rows(f,[[.6,[4.4],{...great,n:4,h:3.6}],[.6,[9.4,12.6,15.8,20.4],{...light,h:2}],[-4.4,[4.4,9.4,14,19],{...light,h:1.2,kind:'rect'}]])});k.parapet(r,6,{...crest,merlon:1.8,gap:.8});loose(TRIM,PLAIN,()=>ledge(f,0,f.long,5.3,.25,.14))
    })
    u(story(['Clarence Tower and Bear Tower','Clarence-Turm und Bärenturm'],['Richard III began them after 1483 as part of a strong artillery tower with its own well. After his death in 1485 they were left unfinished. Bears for baiting are said to have been kept in one.','Richard III. begann sie nach 1483 als Teil eines starken Geschützturms mit eigenem Brunnen. Nach seinem Tod 1485 blieben sie unvollendet. In einem sollen Bären für Hetzkämpfe gehalten worden sein.']),()=>{
      for(const [x,z] of [[-48.6,-51.2],[-63.4,-34.8]]){const t=arc(x,z,4.6,0,360,8);tower(t,-3,7.4,{out:.4,crest,marks:false,openings:[270,315,0].flatMap(a=>[[a,1.4,'round',.6,.6,.5,'dark'],[a,4.6,...slit]])})}
      const g=face([-59.6,-39.8],[-52.4,-46.6]),b=[g.at(0,.4),g.at(g.long,.4),g.at(g.long,-2.4),g.at(0,-2.4)];k.solid(b,-3,6.6,{openings:rows(g,[[1.2,[g.long/2],{n:1,w:2.8,h:3.8,kind:'pointed',back:'dark',deep:2,over:true,sill:false}]])});k.parapet([g.at(0,.4),g.at(g.long,.4)],6.6,{...crest,closed:false});const w=[g.at(3,.4),g.at(g.long-3,.4),g.at(g.long-3,18),g.at(3,18)];k.solid(w,-4,1,{top:['#a0967f',PAVING]})
    })
    u(story(['Ethelfleda’s Mound','Ethelfledas Hügel'],['The mound of William the Conqueror’s castle of 1068. It bears the name of the daughter of King Alfred, who fortified Warwick in 914. The walls on top were rebuilt many times.','Der Erdhügel der Burg Wilhelms des Eroberers von 1068. Er trägt den Namen der Tochter König Alfreds, die Warwick 914 befestigte. Die Mauern darauf wurden viele Male neu gebaut.']),()=>{
      const f=face([-86.6,34.6],[-74.8,36.4]),r=[f.at(0,.7),f.at(f.long,.7),f.at(f.long,-.7),f.at(0,-.7)];k.solid(r,9,18.6,{openings:rows(f,[[14.6,[f.long/2],{n:1,w:2.2,h:3.2,kind:'pointed',back:'dark',deep:1.2,over:true,sill:false}]])});k.parapet([f.at(f.long,.7),f.at(0,.7)].reverse(),18.6,{...crest,closed:false})
      for(const [x,z] of [[-86.6,34.4],[-74.6,36.4]]){const t=arc(x,z,1.8,22.5,382.5,8);k.solid(t,8,22,{openings:[90,180,270,0].map(a=>[a,17,...slit])});k.parapet(t,22,{...crest,breast:.4,high:.6,merlon:.8,gap:.5})}
    })
    u(story(['Watergate Tower','Wassertorturm'],['Also called the Ghost Tower, after Fulke Greville, who was stabbed by a servant in 1628. He had turned the ruinous castle into a great house.','Auch Geisterturm genannt, nach Fulke Greville, den ein Diener 1628 erstach. Er hatte aus der verfallenen Burg ein großes Wohnhaus gemacht.']),()=>{
      const f=frame(-17.8,38.2,45),r=rect(f,7.4,7.8).reverse(),fs=facing(r).map(e=>e.f);k.solid(r,-2,18.2,{top,openings:fs.flatMap(e=>rows(e,[[3,[e.long/2],light],[8,[e.long/2],light],[14.4,[e.long/2],{...light,h:1.6}]]))});crown(r,18.2,{out:.35,drop:.8});const t=arc(-14.6,38.4,1.7,22.5,382.5,8);k.solid(t,12,22.6,{openings:[[200,20,...slit]]});k.parapet(t,22.6,{...crest,breast:.4,high:.6,merlon:.8,gap:.5})
    })
    u({},()=>{const t=[[-49.4,45.4],[-42.4,45.4],[-42.4,55.4],[-49.4,55.4]].reverse();tower(t,-9,9.2,{out:.5,crest,marks:false,openings:[[180,-4,...slit],[180,2,...slit],[0,3,...lamp]]})})

    /* ---- The great house above the river ---- */
    u(story(['Great Hall and state rooms','Große Halle und Prunkräume'],['The range above the Avon goes back to the 14th century and was furnished ever more richly from 1604. The Great Hall burned in 1871 and was restored by Anthony Salvin.','Der Flügel über dem Avon geht auf das 14. Jahrhundert zurück und wurde ab 1604 immer reicher ausgestattet. Die Große Halle brannte 1871 aus und wurde von Anthony Salvin wiederhergestellt.']),()=>{
      const river=[[-26.4,62.4],[-19.7,59.4],[17.2,22.1],[24.4,12],[32.4,3.6],[39.6,-1.1],[42.5,-5]],court=[[41.5,-12],[36.7,-9.6],[33,-12.6],[29.4,-9.3],[25.9,-12.5],[17.6,-4.4],[18.7,-3.3],[14.5,.4],[10.6,.9],[5.3,-4.5],[-8.5,9.6],[-6.4,12.3],[-14.8,21.1],[-17.3,18.4],[-21.4,22.8],[-14.2,31.3],[-22,40.6],[-31.1,51.1],[-32.4,55]],ring=[...river,...court],W=12.6
      const f=(a,b)=>face(a,b),R=[f(river[1],river[2]),f(river[2],river[3]),f(river[3],river[4]),f(river[4],river[5])],L=R[0].long
      const wins=e=>{const l=e.long,n=Math.max(1,Math.round(l/4.6)),c=every(l/n/2,l-l/n/2,n);return rows(e,[[-10.4,c,{...square,h:1.3}],[-5.4,c,square],[-.4,c,square],[8,c,light]]).concat(rows(e,[[3.4,c,{...light,w:.8,h:3.4,bars:[1,3,TRIM]}]]))}
      const hall=every(16,36,5),rest=[...every(2.4,12,3),...every(40.5,L-2.4,3)]
      const C=court.map((a,i)=>i?face(a,court[i-1]):null).filter(Boolean)
      k.solid(ring,-18,W,{out:.9,top,openings:[...rows(R[0],[[-10.8,rest,{...square,h:1.3}],[-5.6,[...rest,...hall],square],[-.6,rest,square],[3.4,rest,{...light,w:.8,h:3.4,bars:[1,3,TRIM]}],[8.6,rest,light],[.6,hall,great]]),...R.slice(1).flatMap(wins),...C.filter(e=>e.long>4.4).flatMap(e=>{const n=Math.max(1,Math.round(e.long/4.4)),c=every(e.long/n/2,e.long-e.long/n/2,n);return rows(e,[[2.4,c,light],[6.8,c,{...light,w:.8,h:3,bars:[1,3,TRIM]}]])})]})
      k.parapet(ring,W,crest);loose(TRIM,PLAIN,()=>{for(const e of [...R,...C])for(const y of [2.2,W-.5])if(e.long>2)ledge(e,0,e.long,y,.22,.14)})
      // Turrets and buttresses of the river front.
      for(const u0 of [14,38]){const [x,z]=R[0].at(u0,.6),t=arc(x,z,1.9,22.5,382.5,8);k.solid(t,-17,15.6,{out:.5,openings:[135].flatMap(a=>[-6,0,6,11].map(y=>[a,y,...slit]))});k.parapet(t,15.6,{...crest,breast:.5,high:.7,merlon:.9,gap:.5})}
      const H=[[5.3,-4.2],[-8.2,9.6],[.6,17.4],[14.6,2.4]];k.solid(H.slice().reverse(),W-.4,16.2,{top:['#7b8082',SLATE]});k.parapet(H.slice().reverse(),16.2,crest)
      // Porch with the steps to the hall.
      const P=face([-3.4,1.2],[2.4,-4.8]),q=[P.at(1.4,3.2),P.at(P.long-1.4,3.2),P.at(P.long-1.4,-2),P.at(1.4,-2)],G=face(q[0],q[1]);k.solid(q,-1,9.4,{top,openings:rows(G,[[2.2,[G.long/2],{n:1,w:2,h:3.6,kind:'pointed',back:'door',deep:.8,over:true,sill:false}],[6.4,[G.long/2],{...light,h:1.6}]])});k.parapet(q,9.4,{...crest,merlon:1,gap:.6});for(let i=0;i<3;i++)k.solid([G.at(-.6,1.6-i*.5),G.at(G.long+.6,1.6-i*.5),G.at(G.long+.6,-.3),G.at(-.6,-.3)],1,1.7+i*.2,{top:[TRIM,PAVING]})
      for(const [x,z] of [[30,-3],[21,6],[8,24],[-3,30],[-12,46],[-22,50]])stack(x,z,45,2.6,W-.2,W+3)
    })
  })
  // The mill by the weir.
  u({ink:'#b7a27f',kind:RUBBLE,...story(['Mill','Mühle'],['The mill ground corn for the castle from the 12th century; from 1894 its wheel drove the dynamo for the electric light.','Die Mühle mahlte seit dem 12. Jahrhundert Korn für die Burg; ab 1894 trieb ihr Rad den Dynamo für das elektrische Licht.'])},()=>{
    const r=[[43.8,-.8],[34,8.8],[36,13.4],[38.8,11.5],[47.6,25.1],[53.7,22.9],[57.6,18],[52.2,6.2]];k.solid(r,-20,-10.6,{top,openings:facing(r).filter(e=>e.l>5).flatMap(e=>{const n=Math.round(e.l/3.6);return rows(e.f,[[-14.6,every(e.l/n/2,e.l-e.l/n/2,n),{...light,h:1.5}]])})});k.parapet(r,-10.6,{...crest,merlon:1.1,gap:.6})
  })
  for(const [x,z] of [[-4,-26],[-2,-25],[10,-14],[-20,6],[18,-36],[20,-38]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'warwick',name:['Warwick Castle','Warwick Castle'],place:['England','England'],spot:[-1.58494,52.27948],zero:62,survey:240,reach:200,office:'eng',seed:12,woods:[1100,.04],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-94,30],[-82,6],[-76,-14],[-66,-26],[-72,-38],[-76,-62],[-68,-66],[-54,-58],[-34,-56],[-18,-70],[-14,-78],[-2,-78],[24,-60],[40,-76],[48,-70],[42,-58],[58,-38],[64,-22],[50,-4],[60,14],[56,28],[46,28],[36,16],[24,18],[-24,66],[-52,58],[-68,50],[-94,42]],"ledges":[[[-26,62],[-20,59],[17,22],[24,12],[32,4],[50,-14]],[[-49,56],[-40,55],[-32,56]],[[58,-22],[55,-36],[36,-55]]],"paving":[[[32,-40],[22,-44],[14,-40],[4,-20],[-2,-8],[-14,8],[-26,24],[-30,40],[-26,42],[-18,26],[-8,8],[8,-8],[16,-10],[28,-32]],[[18,-45],[-20,-58],[-46,-42],[-52,-36],[-46,-36],[-20,-52],[14,-41]],[[20,-41],[29,-35],[46,-73],[40,-77]]],"lawns":[],"keep":[[-5,-55,20],[5,-54,17],[40,-30,15],[36,-34,11],[-60,-2,23],[-54,-18,20],[-51,-27,12],[-40,-38,9],[-70,16,13],[-75,42,16],[-72,50,18],[-80,53,16],[-92,42,12],[-99,31,24],[-64,-12,9]]},
  soil:{uGrass:'#5d7d38',uDry:'#7d8d48',uSoil:'#7a6c52',uRock:'#a3947a',uTree:'#435e2f',uPath:'#b8a98a'},air:['#83a8cb','#dde5e8'],sun:[165,40],
  look:{wall:['#a98a72',ASHLAR],roof:['#6d5a50',SLATE],trim:'#e0d8c6',eaves:.25,windows:{wide:1.05,high:1.6,every:3.2,story:3.1}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['Two mighty towers of the 14th century and a great house above the Avon.','Zwei mächtige Türme des 14. Jahrhunderts und ein großes Wohnhaus über dem Avon.']]],
  home:[[6,2,-14],128,18,215],cover:[[8,6,-18],128,15,170],mini:{view:[[0,0,-6],128,36,270],foot:-22},
  sights:[
    [['From the Avon','Vom Avon'],[8,-1,20],134,15,150],[['Caesar’s Tower','Caesar-Turm'],[52,4,-26],85,10,84],[['Guy’s Tower','Guy-Turm'],[-8,14,-66],330,10,84],[['Gatehouse and barbican','Torhaus und Vorwerk'],[30,3,-54],30,28,56],
    [['Court','Hof'],[4,6,2],318,14,86],[['Ethelfleda’s Mound','Ethelfledas Hügel'],[-78,11,28],95,16,84],[['Bear Tower and Clarence Tower','Bärenturm und Clarence-Turm'],[-56,2,-42],318,16,62],[['From above','Von oben'],[-8,0,-8],180,66,300]
  ],
  story:[
    ['William the Conqueror raised a mound with a timber castle in a bend of the Avon in 1068. The Beauchamp earls of Warwick, who grew rich in the Hundred Years’ War, gave it the great gatehouse and the two towers. Earl Richard Neville, the Kingmaker, held King Edward IV prisoner here in 1469.','Wilhelm der Eroberer ließ 1068 in einer Schleife des Avon einen Hügel mit einer Holzburg aufwerfen. Die Grafen von Warwick aus dem Haus Beauchamp, im Hundertjährigen Krieg reich geworden, gaben ihr das große Torhaus und die beiden Türme. Graf Richard Neville, der Königsmacher, hielt hier 1469 König Eduard IV. gefangen.'],
    ['In 1604 Fulke Greville received the decayed castle from James I and turned it into a great house. In August 1642 it withstood a siege by the king’s men. Lancelot “Capability” Brown laid out the park from 1749. The Greville family lived here until 1978.','1604 erhielt Fulke Greville die verfallene Burg von Jakob I. und machte daraus ein großes Wohnhaus. Im August 1642 überstand sie eine Belagerung durch die Königlichen. Lancelot „Capability“ Brown legte ab 1749 den Park an. Die Familie Greville wohnte hier bis 1978.']
  ],
  about:['Outlines come from OpenStreetMap, the heights of walls, towers and roofs from a laser scan with a height every metre. The towers and the range at the eastern wall were compared with a photograph from the river, Guy’s Tower with one from the tower of St Mary’s Church. All other windows and doors are estimated and still need comparing. The houses of the town are simple bodies with windows added by rule.','Die Umrisse stammen aus OpenStreetMap, die Höhen von Mauern, Türmen und Dächern aus einem Laserscan mit einer Höhe je Meter. Die Türme und der Trakt an der Ostmauer wurden mit einer Fotografie vom Fluss aus verglichen, der Guy-Turm mit einer vom Turm der Marienkirche. Alle übrigen Fenster und Türen sind geschätzt und noch zu vergleichen. Die Häuser der Stadt sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['British History Online, Warwick Castle','https://archive.british-history.ac.uk/node/9429'],['Historic England, Warwick Castle','https://historicengland.org.uk/listing/the-list/list-entry/1364805']]
})
