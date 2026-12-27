import {ASHLAR,EARTH,frame,grow,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,round,turn} from './crusader.js'

// Saone, today the citadel of Saladin. Outlines of towers and walls from OpenStreetMap (ODbL) and our plan of the castle; heights read
// from photographs with the keep as a measure. Level 0 is the court at the foot of the keep.
const UPPER=[[108.6,-102.3],[88.4,-98.9],[71.4,-98.2],[59.9,-99.7],[42,-94.4],[16.4,-86.4],[.4,-84.4],[-34.9,-72.9],[-100.6,-46.3],[-107,40],[-100.6,109.8],[-76.9,98.9],[-52.5,72.9],[-35.6,56.2],[-3.8,34.1],[-3.8,42.7],[11.2,42.1],[11.2,35.4],[29.8,35.6],[33.9,47.9],[45.2,44.4],[42.9,36.7],[60.3,28.4],[79.1,20.4],[104.7,24.5],[122.4,21.3],[131.7,11.4],[132,-36.7],[126.5,-59.8],[120.5,-83.2]]
const LOWER=[[-100.6,-46.3],[-119,-38],[-170,-6],[-222,43],[-312,117],[-372,176],[-435,221],[-489,233],[-496,270],[-477,284],[-433,273],[-403,242],[-350,199],[-307,185],[-272,179],[-252,153],[-252,120],[-221,110],[-192,107],[-164,128],[-126,128],[-107,115]]
const DITCH=[[105,-103],[118.4,-81.6],[124,-59],[129.6,-36.4],[129.6,11],[125,24],[127,49],[152,49],[153.4,9.8],[151.7,-29.5],[145,-62],[136.4,-88.4],[120,-115]]
const hill=(x,z)=>Math.max(0,Math.min(1,(60-x)/160))*4+15*Math.exp(-(((x+55)/46)**2)-((z+14)/40)**2)
export function land(x,z,natural){
  const n=natural
  if(within(DITCH,x,z))return -26.5-(z>20?(z-20)*.03:0)
  if(within(UPPER,x,z))return apart(UPPER,x,z)<3?hill(x,z)-1.5:hill(x,z)
  if(within(LOWER,x,z)){const d=apart(LOWER,x,z);return n+3.5*Math.max(0,1-d/40)}
  const d=apart(UPPER,x,z),e=apart(DITCH,x,z)
  if(x>120&&e<70&&z<44){const lip=-Math.max(0,z-6)*.55-Math.max(0,-80-z)*.5,t=Math.min(1,e/70);return lip*(1-t)+n*t}
  if(d<34&&x>-108){const t=d/34;return (hill(x,z)-8-d*.35)*(1-t)+Math.min(n,-6)*t}
  return n
}

export function build(k,ground){
  const LIME='#c3b594',GREY='#b8ae98',RUST='#c9a47d',PALE='#ddd0b0',c=crusader(k,ground,{stone:LIME,trim:PALE,roof:'#b3a688'}),{u,named,made,loose,block,wall,line,mass,wedges,hole,R,sides,slits,fallen,person,tree,rock,crag,roll,chance,rooms}=c
  const T8=turn([[88.1,-.1],[100.6,-.4],[101.6,21.9],[88.7,22.3]]),T6=turn([[29.5,32.5],[40.4,28.9],[45.2,44.4],[33.9,47.9]]),T4=turn([[-3.8,26.4],[10.9,26.2],[11.2,42.1],[-3.8,42.7]]),KEEP=turn([[103.5,-54],[126.9,-59.8],[132,-36.7],[108.9,-31.3]])
  // Iron in the stone and lichen have painted the sides to the south and east orange, the others grey.
  const rust=(f,y0,y1,{ink=RUST,from=.1,to=f.long-.1,o=.04}={})=>{
    const n=Math.max(2,Math.round((to-from)/1.3)),x=i=>from+(to-from)*i/n,edge=(y,h,e)=>Array.from({length:n+1},(_,i)=>[x(i)-f.long/2,y+h*chance(f.at(x(i))[0]+e,f.at(x(i))[1],e)]),h=y1-y0,g=f.frame(f.long/2,o/2)
    loose(ink,ASHLAR,()=>k.plate(g,[...edge(y0+h*.05,h*.04,1),...edge(y1-h*.13,h*.07,2).reverse()],[],o))
  }
  const teeth=(ring,y,{thick=1.1,low=.7,high=1.7,wide=1.5,gap=1.1}={})=>made(()=>{const r=turn(ring);wall(r,(x,z)=>y+low,{rag:.12,step:2,inner:[grow(r,-thick)],foot:y-.4});for(const f of sides(r)){const n=Math.floor(f.long/(wide+gap)),s=f.long/n;for(let i=0;i<=n;i++){const a=i?i*s-wide/2:.02,b=i===n?f.long-.02:i*s+wide/2,h=high+.35*chance(a,f.at(0)[0]);if(chance(f.at(0)[1],i)<-.72)continue;k.solid(R(f,a,b,-thick+.05,-.03),y+low-.5,y+h)}}},GREY)

  named(['Keep','Wohnturm'],['The keep stands right on the edge of the ditch. It is 24 metres square and 22 metres high, with walls more than four metres thick. Inside are two halls above each other, and in each a single mighty pillar carries four vaults. It was built after 1108 with stones whose faces are left bulging.','Der Wohnturm steht unmittelbar am Rand des Grabens. Er misst 24 Meter im Quadrat und ist 22 Meter hoch, seine Mauern sind über vier Meter stark. Innen liegen zwei Säle übereinander, und in jedem trägt ein einziger mächtiger Pfeiler vier Gewölbe. Er entstand nach 1108 aus Steinen mit vorgewölbten Seiten.'],()=>{
    const [,,,]=KEEP,F=sides(KEEP),w=F.find(f=>f.n[0]<-.8),s=F.find(f=>f.n[1]>.8),e=F.find(f=>f.n[0]>.8),n=F.find(f=>f.n[1]<-.8)
    made(()=>k.solid(KEEP,-9,20.6,{openings:[[w.at(8.6),-.1,'rect',1.5,2.9,1.6,'door'],[w.at(12.6),12.4,'rect',.8,1.5,1.2],[w.at(5),6.6,'rect',.35,1,1],[s.at(5.5),12,'rect',.9,1.3,1.2],[s.at(11.6),12,'rect',.9,1.3,1.2],[s.at(18),12,'rect',.9,1.3,1.2],[s.at(8),6.4,'slit',.2,1.2,1],[s.at(16),6.4,'slit',.2,1.2,1],[e.at(6),11.8,'slit',.22,1.3,1],[e.at(12),11.8,'slit',.22,1.3,1],[e.at(18),11.8,'slit',.22,1.3,1],[n.at(7),12,'rect',.8,1.2,1.2],[n.at(16),12,'rect',.8,1.2,1.2]],top:['#b3a688',EARTH]}),GREY);teeth(KEEP,20.5,{low:.8,high:1.8,wide:1.2,gap:1.35})
    rust(s,-1.4,19);rust(e,-6,19.4);loose(PALE,ASHLAR,()=>{block(w,7.5,9.7,2.8,3.5,.06)});loose(GREY,ASHLAR,()=>{for(const f of [s,e])for(const v of [6.6,8,9.4,14.6,16])block(f,v-.18,v+.18,17.4,17.9,.5)})
    // Two storeys with one pillar.
    const t=Math.atan2(23.4,5.8)*57.2958;u({ink:'#cdbf9f',kind:ASHLAR},()=>{for(const [y,h,m] of [[.05,5,9],[10.6,4.6,8.6]])for(const a of [-1,1])for(const b of [-1,1]){const x=117.8+a*3.6*.97+b*3.6*.235,z=-45.4-a*3.6*.24+b*3.6*.97;k.vault(frame(x,z,t),7.1,7.1,y,y+h*.55,y+m,{groin:true})}})
    made(()=>{for(const [y,h] of [[.05,5],[10.6,4.6]])k.solid(turn([[116.4,-46.5],[118.8,-47.1],[119.3,-44.4],[116.9,-43.8]]),y,y+h)})
  })
  named(['Rock-cut ditch and needle','Felsgraben und Felsnadel'],['A ditch about 150 metres long, up to 20 metres wide and up to 28 metres deep was cut out of the living rock. One pillar of rock was left standing in the middle to carry the drawbridge. Who dug it is not certain, perhaps already the Byzantines around the year 1000. Today the road runs through it.','Ein rund 150 Meter langer, bis 20 Meter breiter und bis 28 Meter tiefer Graben wurde aus dem Fels gehauen. Ein Felspfeiler blieb in der Mitte stehen und trug die Zugbrücke. Wer ihn grub, ist nicht sicher, vielleicht schon die Byzantiner um das Jahr 1000. Heute führt die Straße hindurch.'],()=>{
    // Upright walls of rock on both sides, with marks of the tools and dark streaks.
    const W=[[108.4,-104],[120.9,-83],[126.8,-60],[132.1,-37],[132.2,11.4],[126,24],[119,30]],E=[[118,-113],[133.6,-86.6],[142.4,-61],[149,-29],[150.6,10],[149,46]]
    const top=(x,z)=>-10.3-Math.max(0,z-13)*.55;c.cliff([...W].reverse(),top,-28,{ink:['#a89c88','#a19480','#ab9a83'],cap:'#a89c88'});c.cliff(E,(x,z)=>Math.max(ground(x+5,z),-19)+.05,-28,{cap:'#7b864f',lip:3.8})
    for(let i=0;i<60;i++){const j=Math.floor(roll()*4),f=face(E[j],E[j+1]),[x,z]=f.at(roll()*f.long,-1-roll()*3.4);tree(x,z,{h:.6+roll()*1.6,kind:'bush',ink:['#5f7340','#7a8550','#8f9152'][i%3],y:Math.max(ground(x+5,z),-19)})}
    // The needle, narrow and a little wider below, with a course of masonry on its head.
    const [x,z]=[136.4,-68];made(()=>{k.sweep([[-28,3.4,2.9],[-20,2.7,2.3],[-10,2.2,1.9],[-3,1.9,1.7]].map(([y,a,b])=>Array.from({length:12},(_,i)=>{const t=i/6*Math.PI,r=1+.09*chance(i,y);return [x+Math.cos(t)*a*r,y,z+Math.sin(t)*b*r]})))},'#aa9c85',PLAIN);made(()=>k.solid(turn([[x-1.6,z-1.4],[x+1.6,z-1.4],[x+1.6,z+1.4],[x-1.6,z+1.4]]),-3.1,-.5,{out:.1}))
    c.path([[145,120],[134,60],[133,32],[137,11],[140,-11],[134,-59],[122,-90],[108,-113],[108,-126]],6,{ink:'#8b8984'})
  })
  named(['Eastern wall with round towers','Ostmauer mit Rundtürmen'],['Towards the ditch the wall is strengthened by round towers. They grow straight out of the smooth rock, so that hardly a joint shows where work of nature ends and masonry begins.','Zum Graben hin ist die Mauer mit Rundtürmen verstärkt. Sie wachsen so glatt aus dem Fels, dass kaum eine Fuge zeigt, wo die Natur aufhört und das Mauerwerk beginnt.'],()=>{
    const go=(a,b,h,foot=-11)=>made(()=>line(a,b,2.6,h,{rag:.5,step:1.6,foot})),A=[131.2,10.6]
    go([131,-36.5],[131,10],(x,z)=>8.4+(z>-12&&z<0?-1.4:0));go(A,[121.6,20.4],8);go([121.6,20.4],[101.4,22.4],7.6);go([125.4,-60],[120,-82],6.4);go([120,-82],[108.4,-101],[[120,-82,5.4],[112,-95,3.2],[108,-101,5.6]])
    const drum=(x,z,r,y,o=[])=>{const g=round(x,z,r,24);made(()=>k.solid(g,-12,y,{out:.5,openings:o,top:['#b3a688',EARTH]}),'#c9a47d');made(()=>wall(g,(a,b)=>y+1+.7*chance(a,b,3),{rag:.3,step:.9,inner:[round(x,z,r-.8,24)],foot:y-.3}));made(()=>k.solid(round(x,z,r+.15,24),-30,-11.6,{out:.5}),'#a89c88',PLAIN)}
    drum(130.6,10.8,4,10.6,[[[133.4,13.6],2.4,'slit',.2,1.4,1]]);drum(131.6,-14,3.4,8.8,[[[135,-14],1.4,'slit',.2,1.4,1]]);drum(128.4,-64.4,2.6,7.4);drum(123.2,-78.6,2.8,8,[[[126,-78.6],1.6,'slit',.2,1.4,1]]);drum(109.4,-101,3.8,7.6,[[[111,-104.4],1.4,'slit',.2,1.4,1]])
    // Postern above the needle, where the drawbridge was let down.
    const p=face([125.4,-61],[120,-82]),g=face([120.4,-82],[126.4,-60]);hole(g.at?g:p,10.6,-.1,2,3.2,{o:1.6,round:true});
    for(const f of [face([132.3,9.6],[132.3,-36]),face([122,22],[131.6,12.2]),face([101.8,23.8],[121.8,21.8])])rust(f,-9.6,6.6)
  })
  named(['Stables and hall by the ditch','Ställe und Halle am Graben'],['A low hall with rows of square pillars lies behind the eastern wall. It is called the stables. Its flat roof serves as a terrace.','Hinter der Ostmauer liegt eine niedrige Halle mit Reihen viereckiger Pfeiler, die Ställe genannt wird. Ihr flaches Dach dient als Terrasse.'],()=>{
    const S=turn([[129.8,-34.5],[129.8,8.6],[121,17.6],[104,18.6],[103,6],[113.4,3],[112.4,-29]]),w=face([112.4,-29],[113.4,3]);made(()=>k.solid(S,-3,4.6,{openings:[4.5,10.5,16.5,22.5,28.5].map((v,i)=>[w.at(v),-.1,'pointed',2,3.1,i===2?3:2.2]),top:['#cfc4a8',PAVING]}));for(const v of [4.5,10.5,16.5,22.5,28.5])wedges(w,v,-.1,2,3.1,{wide:.35,n:4})
    u({ink:'#cdbf9f',kind:ASHLAR},()=>k.vault(frame(121.4,-13,-1),38,13,.1,2,4,{groin:true,ribs:6}));made(()=>line([104.6,18.2],[121,17.2],1,(x)=>6.6+.8*chance(x,1),{rag:.6,step:1.2,foot:4}))
  })
  named(['Vaults below the court','Gewölbe am Hof'],['A row of doors opens to the court before the keep. Behind them lie stores. Halls stood above them, of which only pointed arches remain.','Eine Reihe von Türen öffnet sich zum Hof vor dem Wohnturm. Dahinter liegen Lager. Darüber standen Säle, von denen nur spitze Bögen geblieben sind.'],()=>{
    const f=face([102.6,-51],[95.4,-20]),V=turn([[102.6,-51],[95.4,-20],[84,-19],[86,-34],[92,-53]]);made(()=>k.solid(V,-3,4.4,{openings:[[f.at(3.2),-.1,'pointed',1.5,2.5,1.4],[f.at(6.6),-.1,'pointed',1.5,2.5,1.4],[f.at(11),-.1,'rect',1.1,2.1,1,'door'],[f.at(16.4),-.1,'pointed',1.6,3,1.4],[f.at(21.4),-.1,'pointed',1.8,2.7,1.4],[f.at(27.4),-.1,'pointed',2.2,2.9,1.6]],top:['#b9a97c',EARTH]}),LIME,RUBBLE)
    c.hall([91.6,-47],[89.4,-39],8,{y:4.4,high:4.4,crown:3.7,spring:.9});c.hall([98.4,-52],[97.2,-46],5.2,{y:4.4,high:3.2,crown:2.6,spring:.6});made(()=>{line([88,-36],[85.4,-21],1.3,[[88,-36,7.6],[86,-24,5.6]],{rag:.9,step:1,foot:4});line([96,-24],[86,-21.6],1.1,6,{rag:.8,step:1,foot:4})},LIME,RUBBLE);u({ink:'#cdbf9f',kind:ASHLAR},()=>k.vault(frame(93,-36,-13),26,6.4,.05,1.8,3.8))
    loose('#d3c8ae',PAVING,()=>k.lid(turn([[103.4,-50],[108.9,-31.3],[112,-29],[113,3],[103,5.4],[101.4,-.6],[94.6,-.6],[95.6,-19.6]]),.07))
  })
  named(['Entrance tower','Torturm'],['Visitors climb a stair on the southern slope and enter through this tower. Its door lies hidden in the flank under a tall arch, so that attackers had to turn their unshielded side to the wall.','Besucher steigen am Südhang eine Treppe hinauf und treten durch diesen Turm ein. Seine Tür liegt verborgen in der Seite unter einem hohen Bogen, sodass Angreifer der Mauer ihre ungeschützte Seite zuwenden mussten.'],()=>{
    const F=sides(T8),w=F.find(f=>f.n[0]<-.8),s=F.find(f=>f.n[1]>.8),n=F.find(f=>f.n[1]<-.8),e=F.find(f=>f.n[0]>.8);made(()=>k.solid(T8,-14,13.4,{out:.4,openings:[[w.at(16.6),-3,'round',1.9,8.6,1],[n.at(6),-.1,'round',2.4,3.6,1.8],[s.at(6.4),5.6,'rect',.8,1.3,1],[w.at(6),8.4,'rect',.7,1.2,1],[w.at(16.6),7.6,'rect',1,1.2,1],[e.at(6),8,'slit',.2,1.3,1]],top:['#b3a688',EARTH]}),GREY);teeth(T8,13.3);rust(s,-12,12);rust(e,8,12.6);made(()=>k.solid(R(w,15.6,17.6,-.8,-.55),-3,-.4),'#8d6f4d',WOOD)
    const st=[[50,44],[70,33.4],[84.6,23.6]];made(()=>{k.stairs([st[0][0],st[0][1],ground(...st[0])+.3],[st[1][0],st[1][1],-7.4],2.6,{solidTo:-18});k.stairs([st[1][0],st[1][1],-7.4],[85.6,18,-3],2.6,{solidTo:-14})},'#b5a98d')
  })
  named(['Southern wall and towers','Südmauer und Türme'],['Two more square towers guard the southern slope. The larger ones have two floors and a well-cut door high above the ground.','Zwei weitere viereckige Türme schützen den Südhang. Sie haben zwei Stockwerke und Räume mit gut gefügten Tonnengewölben.'],()=>{
    for(const [T,y,o] of [[T6,13,4],[T4,12.6,0]]){const F=sides(T),s=F.find(f=>f.n[1]>.8),n=F.find(f=>f.n[1]<-.8),w=F.find(f=>f.n[0]<-.8),e=F.find(f=>f.n[0]>.8);made(()=>k.solid(T,-15,y,{out:.35,openings:[[n.at(n.long/2),1.6,'rect',1.3,2.4,1.2,'door'],[s.at(s.long*.35),6.4,'rect',.6,1.2,1],[s.at(s.long*.7),1.4,'slit',.2,1.3,1],[w.at(w.long/2),7,'rect',.6,1.1,1],[e.at(e.long*.4),7,'rect',.6,1.1,1]],top:['#b3a688',EARTH]}),GREY);teeth(T,y-.1,{low:.4,high:1.3});rust(s,-13,y-1.4);if(o)rust(e,-9,y-1.6)
      const m=T.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);u({ink:'#cdbf9f',kind:ASHLAR},()=>{k.vault(frame(...m,o?-17:0),9.6,5.6,1.6,3,5.4);k.vault(frame(...m,o?-17:0),9.6,5.6,6.6,8,11)})}
    made(()=>{line([101,22],[79,19.6],2.4,1.6,{rag:.6,step:1.6,foot:-9});line([79,19.6],[60.3,27.6],2.2,[[79,20,2.2],[60,28,.8]],{rag:.7,step:1.6,foot:-10});line([60.3,27.6],[43,36],2.2,[[60,28,1.2],[43,36,3]],{rag:.8,step:1.6,foot:-11});line([30.4,35],[11,34.4],2.2,3.6,{rag:.7,step:1.5,foot:-9});line([-3.6,33.4],[-35.6,55.4],2.2,[[-4,33,5],[-35,55,2]],{rag:.9,step:1.8,foot:-13});line([-35.6,55.4],[-52.5,72.2],2,[[-36,56,2],[-52,72,.2]],{rag:.9,step:2,foot:-15});line([-52.5,72.2],[-76.9,98],2,[[-52,72,.2],[-77,98,-1]],{rag:.9,step:2.2,foot:-17})},LIME,RUBBLE)
  })
  named(['Northern wall','Nordmauer'],['Above the northern gorge the cliff is so steep that a thin wall was enough.','Über der Nordschlucht ist der Fels so steil, dass eine dünne Mauer genügte.'],()=>{
    const P=UPPER.slice(0,9);made(()=>{for(let i=1;i<P.length;i++)line(P[i-1],P[i],2,(x,z)=>hill(x,z)+1.7+1*chance(Math.round(x/8),Math.round(z/8)),{rag:.6,step:2,foot:(x,z)=>hill(x,z)-12})},LIME,RUBBLE)
    const Q=[[9,-77.7],[16.4,-77.7],[29.5,-83.2],[31.8,-85],[58,-88.9],[66,-91.2],[79.5,-84],[91.6,-54]];made(()=>{for(let i=1;i<Q.length;i++)line(Q[i-1],Q[i],1.9,(x,z)=>hill(x,z)+2.4+1.4*chance(Math.round(x/7),Math.round(z/7),2),{rag:.7,step:1.7})},LIME,RUBBLE)
  })
  named(['Great cistern','Große Zisterne'],['On the northern side lies a huge cistern under a barrel vault. A stair leads down to the water. A castle without a spring lived from the rain of the winter.','An der Nordseite liegt eine riesige Zisterne unter einem Tonnengewölbe. Eine Treppe führt zum Wasser hinab. Eine Burg ohne Quelle lebte vom Regen des Winters.'],()=>{
    const Z=turn([[70,-94],[103,-96],[103.4,-85],[70.4,-82]]),f=face([103.4,-85],[70.4,-82]).part(0,0),g=face([70.4,-82],[103.4,-85]);made(()=>k.solid(Z,-9,2.4,{openings:[[g.at(16),-.4,'round',1.4,2.3,1.4]],top:['#cfc4a8',PAVING]}));void f
    u({ink:'#c9b998',kind:PLAIN},()=>k.vault(frame(86.6,-89.4,93),30,8.4,-8.5,-3.6,1.5,{round:true}));loose('#9a917c',PLAIN,()=>{for(const x of [76,86,96])k.lid(round(x,-89.6,.6,10),2.43)})
  })
  named(['Mosque and baths','Moschee und Bad'],['After Saladin took the castle in 1188 its new lords built a mosque, a palace and baths. The square minaret still stands. The small carved portal belongs to the palace.','Nachdem Saladin die Burg 1188 eingenommen hatte, bauten ihre neuen Herren eine Moschee, einen Palast und ein Bad. Das viereckige Minarett steht noch. Das kleine behauene Portal gehört zum Palast.'],()=>{
    const M=turn([[27.2,10.8],[38.6,8.8],[40.4,19.4],[25.6,22.3]]),F=sides(M),n=F.find(f=>f.n[1]<-.8),e=F.find(f=>f.n[0]>.8);made(()=>k.solid(M,-4,7,{openings:[[n.at(5),1.2,'rect',1.3,2.3,1,'door'],[e.at(5),4.6,'rect',.6,.8,.6]],top:['#ddd6c4',PAVING]}),LIME,RUBBLE);loose(PALE,PLAIN,()=>{for(const f of F)block(f,-.12,f.long+.12,6.8,7.15,.14)})
    const m=turn([[22,3],[27.2,2.2],[28.2,7.2],[23,8]]),G=sides(m);made(()=>{k.solid(m,-1,2.6);const q=turn([[23.2,3.4],[26.9,2.8],[27.5,6.6],[23.8,7.2]]);k.solid(q,2.5,16.6,{openings:sides(q).map(f=>[f.at(f.long/2),13.4,'round',.9,2,.7])});for(const f of sides(q))block(f,-.25,f.long+.25,16.4,17,.25)},'#cbbf9f');loose('#cbbf9f',ASHLAR,()=>k.lid(turn([[22.96,3.16],[27.14,2.52],[27.74,6.84],[23.56,7.44]]),17));void G
    for(const r of [[[11,8.1],[17.7,7.6],[17.9,11.4],[11.2,12]],[[11.2,15.3],[18.6,13],[20.2,17.5],[12.9,19.4]]]){const t=turn(r),y=hill(...r[0]),f=sides(t).find(f=>f.n[0]>.7);made(()=>k.solid(t,y-3,y+3.6,{openings:[[f.at(f.long/2),y+.1,'rect',1,2,.8,'door']],top:['#ddd6c4',PAVING]}),LIME,RUBBLE)}
    // Portal of the palace: a deep niche with a shell of small hanging arches.
    const P=turn([[12,-24],[21,-22.4],[19.6,-14.6],[10.6,-16.2]]),f=sides(P).find(f=>f.n[0]>.7),y=hill(18,-18);made(()=>k.solid(P,y-3,y+7,{openings:[[f.at(4),y+.1,'pointed',3.2,6,1.3,'stone']],top:['#b9a97c',EARTH]}),'#cbbf9f');loose('#5d4a38',PLAIN,()=>block(f,3.2,4.8,y+.1,y+2.5,-1.2,-1.3));loose(PALE,PLAIN,()=>{for(let r=0;r<4;r++)for(let i=0;i<5-r;i++)block(f,2.6+r*.28+i*.56,2.6+r*.28+i*.56+.44,y+4+r*.4,y+4.34+r*.4,-.9+r*.22,-1.3);block(f,.2,.6,y,y+6.8,.12);block(f,7.4,7.8,y,y+6.8,.12);block(f,.2,7.8,y+6.6,y+7,.16)})
    const H=turn([[5,-44],[16,-42],[14.6,-34.4],[3.6,-36.4]]),h=hill(10,-40);made(()=>k.solid(H,h-3,h+3.6,{openings:[[sides(H).find(f=>f.n[0]>.7).at(3.6),h+.1,'rect',1,2,.8,'door']],top:['#ddd6c4',PAVING]}),LIME,RUBBLE)
  })
  named(['Byzantine citadel','Byzantinische Zitadelle'],['On the highest point stand the ruins of the oldest castle, built by the Byzantines after they took the ridge in 975. Its walls of small stones look plain beside the giant blocks of the crusaders.','Auf dem höchsten Punkt stehen die Ruinen der ältesten Burg. Die Byzantiner bauten sie, nachdem sie den Bergrücken 975 eingenommen hatten. Ihre Mauern aus kleinen Steinen wirken schlicht neben den riesigen Blöcken der Kreuzfahrer.'],()=>{
    const B=turn([[-70,-24],[-46,-29],[-40,-6],[-64,-1]]),y=17.6;made(()=>{wall(B,[[-70,-24,28.4],[-58,-27,30.6],[-46,-29,29.6],[-42,-14,30.8],[-40,-6,29],[-52,-3,26.2],[-64,-1,27.6],[-68,-14,25]],{rag:1.3,step:1.2,inner:[grow(B,-2.4)],foot:y-7,windows:[[-43,-17,y+1,1.6,2.8,'round'],[-55,-3,y+.6,1.4,2.6,'round']]});k.solid(grow(B,-2.2),y-6,y+4)},'#bcae90',RUBBLE)
    // A corner that stands higher and a polygonal wall around the hilltop.
    made(()=>{k.solid(turn([[-52,-24],[-44,-25.6],[-42,-17],[-50,-15.4]]),y,30.2,{top:['#a89d6d',EARTH]});const P=[[-24,-26],[-32,-46],[-56,-54],[-84,-42],[-90,-12],[-78,16],[-50,26],[-26,14],[-20,-6],[-24,-26]];for(let i=1;i<P.length;i++)line(P[i-1],P[i],1.8,(x,z)=>hill(x,z)+3.6+1.6*chance(Math.round(x/7),Math.round(z/7),4),{rag:1,step:1.8,sink:4})},'#bcae90',RUBBLE)
  })
  named(['Lower ward','Unterburg'],['West of the citadel the long tongue of the ridge was walled in as well. Under the bushes lie a chapel and houses of a small town.','Westlich der Zitadelle war auch die lange Zunge des Bergrückens ummauert. Unter den Büschen liegen eine Kapelle und Häuser einer kleinen Stadt.'],()=>{
    made(()=>{for(let i=2;i<LOWER.length;i++)line(LOWER[i-1],LOWER[i],1.9,(x,z)=>ground(x,z)+2.2+1.2*chance(Math.round(x/9),Math.round(z/9)),{rag:.7,step:2.6,sink:12})},LIME,RUBBLE)
    for(const [r,h,v] of [[[[-139.5,10.2],[-147.1,13.9],[-141.2,25.8],[-133.6,22.1]],5,1],[[[-188.7,119.5],[-192.8,107.2],[-201,110],[-196.8,122.3]],7],[[[-240.7,112.3],[-249.5,120.3],[-239.5,131.2],[-230.7,123.2]],8,1],[[[-233,153.3],[-235.3,148.6],[-247.4,148.5],[-242.9,158]],4.5]]){const t=turn(r),y=Math.min(...t.map(p=>ground(...p))),f=sides(t).find(f=>f.n[0]>.6);mass(t,y-6,y+h,{ink:'#bcae90',kind:RUBBLE,high:.7,rag:.7,top:['#a89d6d',EARTH],openings:f?[[f.at(f.long/2),y+.4,'pointed',v?4:1.4,v?h-1:2.6,2]]:[]})}
    for(let i=0;i<26;i++){const x=-130-roll()*200,z=(-x-110)*.55+20+roll()*40;if(!within(LOWER,x,z)||apart(LOWER,x,z)<8)continue;const a=.5+roll()*.4,l=4+roll()*5,b=[x+Math.cos(a)*l,z+Math.sin(a)*l],d=[b[0]-Math.sin(a)*l*.7,b[1]+Math.cos(a)*l*.7];rooms([[[[x,z],b,d,[d[0]-Math.cos(a)*l,d[1]-Math.sin(a)*l]],1]],{ink:'#b3a78c'})}
  })

  // Ruins and stones in the ward, scrub, and pine woods on the slopes.
  for(const r of [[[60,-8],[70,-10],[71.6,-2],[61.6,0]],[[62,-60],[72,-62],[73.6,-52],[63.6,-50]],[[44,-40],[54,-42],[56,-32],[46,-30]],[[-14.7,-70],[-11,-73.8],[-6.4,-57],[-19.6,-53],[-24.7,-69.8]],[[48,-70],[58,-72],[59,-65],[49,-63]]])rooms([[r,1.4]],{ink:'#b3a78c'})
  fallen(240,()=>[20+roll()*66,-78+roll()*92],{size:[.25,.7]});fallen(90,()=>[-90+roll()*70,-50+roll()*72],{size:[.3,.8]})
  c.path([[94,-1.5],[82,2],[66,10],[50,18],[44,24],[30,26],[20,24],[6,10],[-4,-4],[-14,-18],[-26,-30]],2.4,{ink:'#bba27e',kind:EARTH})
  const G=['#5f7340','#6d7f4a','#52683a','#7a8550'],D=['#a39b62','#8f9152','#b0a56e'],P=['#4d6638','#56703d','#456032']
  for(let i=0;i<520;i++){const x=-104+roll()*206,z=-92+roll()*180;if(!within(UPPER,x,z)||apart(UPPER,x,z)<4||x>84&&z>-54||Math.hypot(x+55,z+15)<17)continue;tree(x,z,{h:.5+roll()*(i%6?1.1:3.2),kind:'bush',ink:i%6?D[i%3]:G[i%4]})}
  for(let i=0;i<420;i++){const x=-110-roll()*380,z=(-x-100)*.62+(roll()-.5)*110;if(!within(LOWER,x,z)||apart(LOWER,x,z)<5)continue;tree(x,z,{h:1+roll()*2.4,kind:'bush',ink:i%2?G[i%4]:D[i%3]})}
  for(let i=0;i<3000;i++){const a=roll()*6.283,d=10+roll()**1.7*300,j=Math.floor(roll()*UPPER.length),x=UPPER[j][0]+Math.cos(a)*d,z=UPPER[j][1]+Math.sin(a)*d;if(within(UPPER,x,z)||within(LOWER,x,z)||within(DITCH,x,z)||apart(UPPER,x,z)<7||apart(LOWER,x,z)<6||apart(DITCH,x,z)<7||Math.hypot(x-134,z-50)<14)continue;const pine=roll()<.55&&z>-60;tree(x,z,{h:pine?5+roll()*5:2+roll()*3,kind:pine?undefined:'bush',ink:pine?P[i%3]:G[i%4]})}
  // Broken rock under the southern and northern walls.
  for(let i=0;i<70;i++){const j=[12,13,14,20,21,22,23,24,1,2,3,4,5,6,7][i%15],p=UPPER[j],q=UPPER[(j+1)%UPPER.length],f=face(p,q),v=roll()*f.long,s=within(UPPER,...f.at(f.long/2,1))?-1:1,[x,z]=f.at(v,s*(4+roll()*7)),y=ground(x,z);made(()=>crag(x,z,2.6+roll()*2.6,2+roll()*2,roll()*180,y-4,y+1+roll()*3.4,{n:7,rows:3}),['#aaa08d','#9b917d','#b8a88d'][i%3],PLAIN)}
  for(let i=0;i<22;i++)person(97+roll()*12,-28+roll()*28,roll()*360,{y:.08,coat:['#c9824a','#3f5a78','#e3ddd0','#54603f','#a44b3c'][i%5]})
}

export const castle={
  id:'saone',name:['Saone Castle (Citadel of Saladin)','Burg Saone (Saladinsburg)'],place:['Haffa, Syria','Haffa, Syrien'],spot:[36.0572,35.5958],zero:427,dem:'saone',usual:2026,seed:53,reach:420,
  soil:{uGrass:'#6c7a45',uDry:'#8d8c58',uSoil:'#a88560',uRock:'#a3978a',uTree:'#55703f'},sun:[150,40],air:['#6ea2d8','#e8e6de'],haze:.00009,
  stages:[[2026,['Today','Heute'],['The ruin of today, after photographs from 1990 to 2010. Damage since then is not shown.','Die Ruine von heute, nach Fotografien von 1990 bis 2010. Spätere Schäden sind nicht gezeigt.']]],
  home:[[92,2,-18],126,13,210],cover:[[96,0,-22],124,11,180],mini:{view:[[60,0,-20],132,28,330],foot:-34},table:[62,-26,86,130],
  sights:[
    [['From the south-east','Von Südosten'],[84,2,-10],114,9,230],[['Keep','Wohnturm'],[117,8,-44],214,8,52],[['Needle in the ditch','Felsnadel im Graben'],[136,-12,-66],172,14,48],[['Round towers above the rock','Rundtürme auf dem Fels'],[128,-6,8],142,-8,46],[['Court of the keep','Hof am Wohnturm'],[108,5,-40],206,24,40],[['Mosque and minaret','Moschee und Minarett'],[26,8,6],52,14,56],[['Byzantine citadel','Byzantinische Zitadelle'],[-55,22,-14],84,8,84],[['The whole ridge','Der ganze Bergrücken'],[-60,0,30],118,30,520]
  ],
  cuts:[[['Through the keep','Durch den Wohnturm'],[0,1],-42,[[112,6,-46],176,8,74]]],
  story:[['The Byzantines fortified this ridge between two gorges after 975. Around 1108 it came to the crusaders, and the lords of Saone, vassals of Antioch, built one of the greatest castles of the 12th century. In July 1188 Saladin and his son attacked from two sides with stone-throwing machines. After three days the castle fell. It was never won back. Since 2006 it has been a World Heritage site together with Krak des Chevaliers.','Die Byzantiner befestigten diesen Bergrücken zwischen zwei Schluchten nach 975. Um 1108 kam er an die Kreuzfahrer, und die Herren von Saone, Vasallen von Antiochia, bauten eine der größten Burgen des 12. Jahrhunderts. Im Juli 1188 griffen Saladin und sein Sohn mit Wurfmaschinen von zwei Seiten an. Nach drei Tagen fiel die Burg. Sie wurde nie zurückgewonnen. Seit 2006 gehört sie zusammen mit dem Krak des Chevaliers zum Welterbe.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the ruin of today, nothing was completed. Towers and walls stand where OpenStreetMap has them. Heights were read from photographs, with the known height of the keep as a measure, and may be a few metres off. The citadel on the hilltop, the palace portal and the halls by the court were placed after photographs, their outlines are estimated. The ditch and its rock needle have their published size.','Das Modell zeigt die Ruine von heute, nichts wurde ergänzt. Türme und Mauern stehen dort, wo OpenStreetMap sie zeigt. Die Höhen wurden aus Fotografien abgelesen, mit der bekannten Höhe des Wohnturms als Maß, und können einige Meter abweichen. Die Zitadelle auf der Kuppe, das Palastportal und die Säle am Hof wurden nach Fotografien gesetzt, ihre Umrisse sind geschätzt. Graben und Felsnadel haben ihre veröffentlichte Größe.'],
  sources:[['UNESCO: Crac des Chevaliers and Qal’at Salah El-Din','https://whc.unesco.org/en/list/1229/'],['OpenStreetMap','https://www.openstreetmap.org/#map=17/35.5958/36.0572'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Qal%27at_Salah_ed-Din']],
  land,build
}
