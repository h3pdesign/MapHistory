import {ASHLAR,EARTH,PAVING,PLAIN,RUBBLE,IRON,grow,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,round,turn} from './crusader.js'

// Montfort (Starkenberg) of the Teutonic Order on its spur above the Kziv. The plan is that of the Survey of Western Palestine
// (1871-77) laid over a satellite picture. M turns a point of that sheet into metres; level 0 is the floor of the great hall.
const M=(p,q)=>[p*.15175-q*.05588-87.45,p*.05588+q*.15175-71.36],MM=l=>l.map(([p,q])=>M(p,q))
const HULL=MM([[60,80],[130,60],[350,50],[660,95],[860,235],[1040,235],[1390,235],[1430,330],[1420,520],[1290,520],[1000,560],[740,560],[430,480],[160,560],[60,530]])
// Single heights: outer ward, terrace, sides of the hall, domestic wing, natural gap, rock of the keep, great ditch.
const SPOTS=[...[[100,90,-40],[120,170,-37],[85,300,-38],[120,300,-34],[130,430,-35],[95,500,-38],[180,500,-35],[190,200,-34],[200,100,-39],[350,100,-37],[350,150,-32],[470,130,-33],[640,150,-29],[640,210,-20],
  [300,300,-17.6],[290,260,-17.6],[290,345,-17.6],[232,300,-27],[250,375,-27],[262,232,-27],[330,205,-26],[362,205,-24],[400,240,-20],[330,390,-20],[390,300,-14],[400,340,-12.4],[395,390,-13],[425,320,-10],[425,385,-10],[520,285,-10],[600,280,-7],[520,455,-12],[600,460,-10],
  [520,330,-9.6],[520,400,-9.6],[640,340,.4],[640,410,.2],[700,325,1.6],[760,340,2],[740,410,1.4],[800,420,2],[860,345,3],[850,420,3],[920,400,4.4],[980,410,5],[1015,400,4.2],[700,280,-5],[800,280,-4],[900,290,-3],[1000,290,-1],[700,480,-7],[800,540,-6],[900,515,-1.6],[1000,500,-1],
  [1085,300,-3],[1080,380,.4],[1085,470,-2],[1130,380,6],[1165,380,8.4],[1240,320,6.6],[1240,450,7],[1310,380,8],[1180,310,4.6],[1180,460,4.6],[1240,255,-3],[1240,510,-1]].map(([p,q,h])=>[...M(p,q),h]),
  [113,60,10],[111,80,10],[120,45,2],[121,62,2.4],[121,80,2.8],[120,98,3],[129,48,11],[130,62,12.6],[130,80,13],[130,96,13]]
export function land(x,z,natural){
  const inside=within(HULL,x,z),d=inside?0:apart(HULL,x,z);if(d>34)return natural
  let s=0,w=0;for(const [a,b,h] of SPOTS){const v=1/((x-a)**2+(z-b)**2+1.5)**1.7;s+=v*h;w+=v}
  const g=s/w+Math.sin(x*.71+z*.33)*Math.sin(z*.57-x*.21)*.35,t=d/34;return g+(natural-g)*t*t*(3-2*t)
}

export function build(k,ground){
  const {named,made,R,mass,hall,arch,block,loose,fallen,path,person,tree,rock,wall,line,crag,roll}=crusader(k,ground,{stone:'#cdb48c',trim:'#dcc7a0',roof:'#b3a585'})
  const OLD='#bda683',GREY='#a89d8a',G=(p,q)=>ground(...M(p,q)),at=(f,v,y,w,h,kind='pointed',d=.6)=>[f.at(v),y,kind,w,h,d,'dark'],L=(a,b,t,top,o)=>line(M(...a),M(...b),t,top,o)
  const known=l=>l.map(([p,q,y])=>[...M(p,q),y])
  // Rails of steel along the edges where visitors walk.
  const rail=(P,y)=>loose('#7d8083',IRON,()=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.ceil(f.long/2);for(const h of [.55,1.05]){const [a,b]=[f.at(0),f.at(f.long)];k.beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.05)}for(let j=0;j<=n;j++){const [x,z]=f.at(f.long*j/n);k.beam([x,y,z],[x,y+1.08,z],.05)}}})

  named(['Outer wall','Äußere Mauer'],['The outer wall ran from the keep down the northern slope and around the western foot. Its rooms had flat roofs on wooden beams; stables with paved floors lay just inside. In 1271 the Mamluks of Sultan Baybars broke in here first. Long pieces still stand to their full height.','Die äußere Mauer lief vom Bergfried den Nordhang hinab und um den westlichen Fuß. Ihre Räume hatten flache Dächer auf Holzbalken; gleich dahinter lagen Ställe mit gepflasterten Böden. 1271 brachen die Mamluken des Sultans Baibars hier zuerst ein. Lange Stücke stehen noch in voller Höhe.'],()=>{
    const up=(h,o={})=>[(x,z)=>ground(x,z)+h,{rag:.9,step:1.2,sink:3,...o}]
    made(()=>{L([92,300],[92,478],1.8,...up(4.6,{rag:1.4,windows:[[...M(92,330),G(92,330)+.6,1.1,2,'pointed'],[...M(92,392),G(92,392)+1,1.6,2.4,'pointed'],[...M(92,440),G(92,440)+1.4,.5,1.2]]}))
      L([97,140],[92,182],1.8,...up(5.4));L([92,182],[108,238],1.8,...up(3.4,{rag:1.4}));L([350,88],[430,99],1.8,...up(6,{rag:.6,windows:[[...M(385,93),G(385,93)+2,.4,1.2]]}));L([535,114],[600,124],1.7,...up(4.4))
      L([200,98],[262,94],1.6,...up(1.2));L([97,140],[125,106],1.6,...up(2));L([180,243],[246,250],1.5,...up(2.2));L([140,478],[205,408],1.6,...up(2.4));L([205,408],[250,356],1.5,...up(1.2,{rag:.7}))
    },'#cbb794',RUBBLE)
    const c=M(110,492);made(()=>wall(round(...c,4.9,20),(x,z)=>G(110,492)+(x<c[0]?4.4:2.6),{rag:1,step:1.1,inner:[round(...c,3.3,20)],foot:G(110,492)-3.6,windows:[[...M(134,476),G(110,492)+.1,1.3,2.1,'pointed']]}),'#c7b48f',RUBBLE)
    // Paved floor of the stables with stumps of the piers.
    loose('#c9c0ae',PAVING,()=>{for(let i=0;i<7;i++){const a=M(112,320+i*17),b=M(112,337+i*17),d=M(140,337+i*17),e=M(140,320+i*17),y=p=>[p[0],ground(...p)+.16,p[1]];k.quad(y(a),y(b),y(d),y(e))}});for(const q of [345,378,411])loose(OLD,ASHLAR,()=>{const [x,z]=M(127,q),y=ground(x,z);k.solid([[x-.4,z-.4],[x-.4,z+.4],[x+.4,z+.4],[x+.4,z-.4]],y-.5,y+1.3)})
  })
  named(['Gate tower and terrace','Torturm und Terrasse'],['The best preserved part of the castle, about seventeen metres high on the side of the valley. It had three storeys with deep vaulted niches on the inside. At its foot a half-round wall of rough stone holds up a terrace.','Der am besten erhaltene Teil der Burg, zur Talseite etwa siebzehn Meter hoch. Er hatte drei Geschosse mit tiefen gewölbten Nischen auf der Innenseite. An seinem Fuß stützt eine halbrunde Mauer aus groben Steinen eine Terrasse.'],()=>{
    mass(MM([[352,238],[318,241],[280,250],[254,272],[243,300],[247,328],[264,350],[290,362],[330,368],[338,392],[356,404],[374,398],[380,382],[352,366]]),-32,-17.2,{ink:'#c4a27a',kind:RUBBLE,high:.5,rag:.9,thick:1.6,top:['#8f8a5c',EARTH],openings:[at(face(M(243,300),M(247,328)),2.2,-22,.8,1.5,'segment')]})
    const q=MM([[340,226],[340,280],[386,280],[386,226]]),y=-17.2,s=face(q[1],q[2]),w=face(q[0],q[1]),n=face(q[3],q[0]);mass(q,-28,-5,{ink:'#c7b08a',kind:RUBBLE,high:0,openings:[at(s,3.9,y+5.3,2.5,4.6,'pointed',2.2),at(s,3.9,y+.1,2,2.4,'segment',1.8),at(w,4.4,y+5.4,.8,1.9,'pointed',1),at(n,3.7,y+8.6,.5,.6),at(n,3.7,y+3,.3,1.2)]})
    made(()=>wall(q,-3.7,{rag:.35,step:.9,inner:[grow(turn(q),-1.1)],foot:-5.4}),'#c7b08a',RUBBLE)
    for(const f of [s,w,n,face(q[2],q[3])])for(const [a,b] of [[0,1.4],[f.long/2-.8,f.long/2+.7],[f.long-1.4,f.long]])made(()=>k.solid(R(f,a,b,-.02,-1.05),-4,-2.6-roll()*.4),'#cbb58f',RUBBLE)
    loose('#dcc9a4',ASHLAR,()=>{arch(w,4.4,y+5.4,y+6.9,.4,.28,.04,6,12,170);block(w,3.6,5.2,y+5.2,y+5.42,.08);block(w,3.7,3.98,y+5.4,y+6.9,.04);block(w,4.82,5.1,y+5.4,y+6.9,.04)})
  })
  named(['Great hall','Großer Saal'],['The western wing rose in three storeys to more than thirty metres. Below lie two pointed barrel vaults. Above them was the hall of the order, whose ribbed vault rested on this one eight-sided pier, like the later halls of the Marienburg in Prussia. Of the storey above, only the high eastern wall is left, with the marks where the vault met it.','Der Westflügel ragte in drei Geschossen mehr als dreißig Meter auf. Unten liegen zwei spitze Tonnengewölbe. Darüber war der Saal des Ordens, dessen Rippengewölbe auf diesem einen achteckigen Pfeiler ruhte, wie später in den Sälen der Marienburg in Preußen. Vom Geschoss darüber steht nur die hohe Ostwand, mit den Spuren des Gewölbes.'],()=>{
    // Vaults below, floor above.
    hall(M(442,333),M(592,336),9.2,{y:-9.5,high:9.2,crown:7.8,spring:2.8,inner:.62,rough:.05,ink:'#c9b38c'});hall(M(448,396),M(592,399),11.4,{y:-9.5,high:9.2,crown:8,spring:2.2,inner:.68,rough:.05,ink:'#c6ae86'})
    made(()=>k.solid(turn(MM([[446,303],[446,433],[592,436],[592,306]])),-.32,0,{top:['#cfc3ab',PAVING]}),'#c9b793',RUBBLE)
    // Buttress of rubble at the south-western corner.
    made(()=>wall(turn(MM([[436,412],[438,446],[486,452],[520,436],[452,428]])),known([[438,446,-3],[486,452,-5.6],[452,428,-1.6],[520,436,-4.4]]),{rag:1.2,step:1.3,foot:-15}),OLD,RUBBLE)
    // High wall to the east, 21 metres long.
    const a=[602,303],b=[602,437];made(()=>L(a,b,3,known([[602,303,6.4],[602,312,8.2],[602,336,9.4],[602,352,10.6],[602,372,9.6],[602,400,9.8],[602,424,9.4],[602,437,7.4]]),{rag:.8,step:1,foot:-3,windows:[[...M(592,322),0.1,1.8,3,'pointed'],[...M(592,410),1.3,2.6,4.1,'pointed']]}),'#d4bd95',RUBBLE)
    const f=face(M(592,303),M(592,437)),ink='#d6c19b';loose(ink,ASHLAR,()=>{for(const c of [5.2,15.4])arch(f,c,0,3.6,4.5,.55,.14,14,8,172)})
    // Half pier at the middle of the wall, ruined corner piers.
    for(const [v,r] of [[10.4,1],[.6,.7],[20.2,.7]]){const [x,z]=f.at(v,.1);loose('#d8c096',ASHLAR,()=>{k.solid(round(x,z,r*1.15,8),-.2,.35);k.solid(round(x,z,r*.92,8),.35,2.9);k.solid(round(x,z,r*1.06,8),2.9,3.1);k.solid(round(x,z,r*1.25,8),3.1,3.5)})}
    // The pier.
    const [x,z]=M(522,372);loose('#c9a26c',PLAIN,()=>{k.solid(round(x,z,1.12,8),-.1,.32);k.solid(round(x,z,1.02,8),.32,.5);k.solid(round(x,z,.92,8),.5,2.55)});loose('#a99f8f',PLAIN,()=>{k.solid(round(x,z,1,8),2.55,2.72);k.solid(round(x,z,1.12,8),2.72,2.9);k.solid(round(x,z,1.26,8),2.9,3.2)});made(()=>wall(round(x,z,1.05,8),3.75,{rag:.4,step:.6,foot:3.1}),GREY,RUBBLE)
    fallen(34,()=>M(534+roll()*50,320+roll()*100),{size:[.25,.6],y:0,inks:['#d6c5a2','#c8b48e','#ddd0b4']});rail(MM([[452,308],[450,430],[584,433]]),0);rail(MM([[452,308],[584,310]]),0)
  })
  named(['Living quarters of the knights','Wohnbau der Ritter'],['Between hall and keep lay a long vaulted range with chapel, kitchen, workshops and dormitory. One great piece of the wall across it still stands, faced with fine ashlar. An expedition of the Metropolitan Museum from New York cleared it in 1926 and found armour, coins and stained glass.','Zwischen Saal und Bergfried lag ein langer gewölbter Trakt mit Kapelle, Küche, Werkstätten und Schlafsaal. Ein großes Stück der Wand steht noch, mit feinen Quadern verkleidet. Eine Expedition des Metropolitan Museum aus New York legte ihn 1926 frei und fand Rüstungen, Münzen und farbiges Glas.'],()=>{
    made(()=>L([692,362],[814,372],2.6,known([[692,362,4],[700,363,6.4],[716,364,9.4],[745,366,10.6],[765,367,10.8],[788,370,9.6],[803,371,7],[814,372,3.8]]),{rag:.7,step:.9,foot:-1}),'#d0ab78',ASHLAR)
    const f=face(M(814,363),M(692,353));loose('#c79a63',ASHLAR,()=>{for(const [v,h] of [[1,5],[15.2,3.6]]){block(f,v-.7,v+.7,.6,h,.55);block(f,v-.85,v+.85,h,h+.35,.75)}});for(const v of [5,7.4,9.8,12])loose('#5f5444',PLAIN,()=>block(f,v-.12,v+.12,5.6,5.86,.02))
    made(()=>{L([722,375],[721,436],1.6,known([[722,375,7],[722,395,4.6],[721,420,3.6],[721,436,2.4]]),{rag:.7,foot:-1,windows:[[...M(722,402),1.4,2.4,2.2,'segment']]})
      const up=(h,o={})=>[(x,z)=>ground(x,z)+h,{rag:.7,step:1.1,sink:4,...o}]
      L([612,306],[700,312],2.2,...up(1));L([742,318],[868,331],2.2,...up(1.1));L([612,438],[742,462],1.8,...up(1.2,{sink:7}));L([690,312],[692,352],1.4,...up(.9));L([818,378],[816,440],1.4,...up(1.3));L([640,345],[642,420],1,...up(.6))
      L([868,350],[884,412],1.9,...up(2.6,{rag:1}));L([845,488],[935,492],1.9,...up(3.2,{sink:6}));L([935,492],[985,478],1.9,...up(2.8,{sink:6}));L([985,478],[1024,448],1.9,...up(2,{sink:6}));L([930,430],[962,440],3,...up(2.2));L([890,342],[965,350],1.4,...up(.8));L([965,350],[1012,385],1.4,...up(.7))
    },OLD,RUBBLE)
    const c=M(778,476);made(()=>wall(round(...c,5.2,18),(x,z)=>.6,{rag:.6,step:1.2,inner:[round(...c,3.6,18)],foot:-9.5}),OLD,RUBBLE)
    loose('#cdbb97',PAVING,()=>{const a=M(834,452),b=M(836,420);k.stairs([a[0],1.4,a[1]],[b[0],3.4,b[1]],2.2);const c=M(690,344),d=M(700,344);k.stairs([c[0]-2.4,1.5,c[1]-.9],[d[0]-1,3.2,d[1]-.4],1.4)})
    for(const [p,q,h] of [[905,408,1.8],[872,357,2.8]]){const [x,z]=M(p,q);made(()=>k.solid([[x-.9,z-.9],[x-.9,z+.9],[x+.9,z+.9],[x+.9,z-.9]],0,ground(x,z)+h),'#bfa77f',ASHLAR)}
    // Mouth of a cistern under its grille, fallen drums of a wine press.
    const [x,z]=M(905,365),y=ground(x,z);loose(GREY,RUBBLE,()=>k.solid([[x-1.3,z-1.3],[x-1.3,z+1.3],[x+1.3,z+1.3],[x+1.3,z-1.3]],y-1,y+.5));loose('#3a3734',IRON,()=>{for(let i=-3;i<4;i++){k.beam([x+i*.34,y+.56,z-1.1],[x+i*.34,y+.56,z+1.1],.05);k.beam([x-1.1,y+.6,z+i*.34],[x+1.1,y+.6,z+i*.34],.05)}})
    {const [x,z]=M(850,340),y=ground(x,z);loose('#c2b8a5',PLAIN,()=>k.solid(round(x,z,1.25,8),y-.3,y+.75))}
    fallen(110,()=>M(640+roll()*370,325+roll()*140),{size:[.2,.65]})
  })
  named(['Keep','Bergfried'],['The keep stood on the highest rock, cut off by a ditch. Its lower courses are huge blocks, some almost three metres long. In 1271 Baybars had tunnels dug below the castle; the garrison gave up after two weeks and was allowed to leave for Acre with what it could carry. Of the tower a doorway and one corner still stand above the cistern.','Der Bergfried stand auf dem höchsten Felsen, durch einen Graben abgetrennt. Seine unteren Lagen sind riesige Blöcke, einige fast drei Meter lang. 1271 ließ Baibars Stollen unter die Burg graben; die Besatzung gab nach zwei Wochen auf und durfte mit dem, was sie tragen konnte, nach Akkon abziehen. Vom Turm stehen über der Zisterne noch eine Türöffnung und eine Ecke.'],()=>{
    const q=MM([[1190,330],[1190,436],[1290,436],[1290,330]]);mass(q,-2,13.4,{ink:'#b9ab92',kind:ASHLAR,high:0,top:['#cfc2a6',PAVING]});for(const [g,y] of [[1,11.2],[2.6,8.4]])made(()=>wall(grow(turn(q),g),y,{rag:1.9,step:1.9,foot:-2}),g<2?'#b3a68f':'#a69c8a',ASHLAR)
    // Courses of great blocks: along a face, [from, to] for each course, 0.95 metres high; gap is a doorway.
    const pile=(f,o,t,rows,gap)=>rows.forEach(([a,b],i)=>{const y=13.4+i*.95,n=Math.max(1,Math.round((b-a)/1.35));for(let j=0;j<n;j++){let s=a+(b-a)*(j+(i%2&&j?-.18:0))/n,e=a+(b-a)*(j+1-(i%2&&j<n-1?.18:0))/n;const cut=gap&&i<gap[2]&&s<gap[1]&&e>gap[0];if(cut){if(s<gap[0]-.3)e=gap[0];else if(e>gap[1]+.3)s=gap[1];else continue}const d=roll()*.08;made(()=>k.solid(R(f,s+.015,e-.015,o-d,o-t+d),y-.02,y+.93),['#b89b6e','#a8967a','#c0a679','#998d79'][Math.floor(roll()*4)],ASHLAR)}})
    pile(face(q[1],q[2]),-.6,1.5,[[8.6,14.6],[8.8,14.2],[9.6,14],[9.9,13.6],[10.2,13.4],[10.4,13],[10.8,12.6]],[11.1,12.6,3]);pile(face(q[0],q[1]),-.5,1.6,[[1,6.2],[1.3,6],[1.3,5.8],[1.9,5.9],[2.6,5.2]])
    rail([...MM([[1194,372],[1194,432]])],13.4);rail(MM([[1286,432],[1286,334],[1196,334]]),13.4)
    loose('#8b8d8f',IRON,()=>{const a=M(1172,382),b=M(1190,384);k.stairs([a[0],8.2,a[1]],[b[0],13.4,b[1]],1.3)})
    fallen(90,()=>M(1140+roll()*230,290+roll()*190),{size:[.5,1.3],inks:['#a49a89','#b3a890','#948c7f']})
    const c=M(1122,291);made(()=>wall(turn([[c[0]-2.6,c[1]-2.4],[c[0]-2.4,c[1]+2.6],[c[0]+2.6,c[1]+2.4],[c[0]+2.4,c[1]-2.6]]),(x,z)=>ground(...c)+2,{rag:1,inner:[turn([[c[0]-1.6,c[1]-1.5],[c[0]-1.5,c[1]+1.6],[c[0]+1.6,c[1]+1.5],[c[0]+1.5,c[1]-1.6]])],foot:ground(...c)-5}),OLD,RUBBLE)
  })
  named(['Mill and guest house by the stream','Mühle und Gästehaus am Bach'],['In the gorge stands a vaulted hall of the same time. It began as a watermill, with a dam that held back the stream, and was perhaps used for guests of the order later.','In der Schlucht steht ein gewölbter Saal aus derselben Zeit. Er begann als Wassermühle mit einem Damm, der den Bach staute, und nahm später vielleicht Gäste des Ordens auf.'],()=>{
    const a=M(700,-516),y=Math.max(ground(...M(700,-540)),ground(...M(890,-540))),q=MM([[690,-575],[690,-510],[890,-510],[890,-575]]);made(()=>wall(turn(q),known([[690,-575,y+8.4],[690,-510,y+7],[760,-510,y+4.6],[810,-510,y+7.8],[890,-510,y+8.6],[890,-575,y+9],[790,-575,y+8.8]]),{rag:.6,step:1.4,inner:[grow(turn(q),-1.5)],foot:Math.min(...q.map(p=>ground(...p)))-3,windows:[[...M(730,-575),y+4,1.6,2.8,'pointed'],[...M(790,-575),y+4,1.6,2.8,'pointed'],[...M(850,-575),y+4,1.6,2.8,'pointed'],[...M(740,-575),y+.2,1.6,2.4,'pointed']]}),'#cdb27f',ASHLAR);const f=face(q[3],q[0]);loose('#c4a872',ASHLAR,()=>{for(const v of [8.6,18.4,27])block(f,v-.8,v+.8,y-2,y+7.6,.8)})
    made(()=>line(M(790,-585),M(800,-690),3,known([[790,-585,y+4],[797,-650,y+2.4],[800,-690,y+1]]),{rag:1,step:1.4,sink:4}),'#b5a27c',RUBBLE)
  })

  // Rock: sides of the ditch, crags below the walls.
  const ROCK=['#a8a59d','#b7b2a7','#99958c','#bdb09a'],crest=(n,spot,size,o={})=>{for(let i=0;i<n;i++){const [x,z]=spot(),r=size[0]+roll()*(size[1]-size[0]),y=ground(x,z);loose(ROCK[i%4],PLAIN,()=>crag(x,z,r*1.3,r*(.7+roll()*.4),roll()*180,y-r*1.3,y+r*(.3+roll()*.5),{lean:.3,n:7,rows:3,tip:.5,...o}))}}
  crest(26,()=>[113.4+roll()*3-1.5,44+roll()*58],[1.6,3.2]);crest(30,()=>[128+roll()*3-1.5,44+roll()*60],[1.6,3.4]);crest(24,()=>M(1050+roll()*80,270+roll()*230),[1.2,3]);crest(20,()=>M(830+roll()*200,505+roll()*40),[1.2,2.6]);crest(16,()=>M(250+roll()*140,385+roll()*60),[1,2.6]);crest(60,()=>[134+roll()*190,40+roll()*100],[.8,3]);crest(24,()=>M(140+roll()*110,180+roll()*220),[.6,1.8])

  // Paths after OpenStreetMap, a bridge of planks over the gap and the stream in the gorge.
  const way={ink:'#c6b08a',kind:EARTH,lift:.2};path([[-41,14],[-37,24],[-9.6,52],[43.6,97],[63,115.5]],3,way);path([[63,115],[54,119.6],[34.8,113.7],[-5,101],[-22.4,96.5],[-47,79],[-97,53],[-133,26],[-152,10],[-156,-7],[-150,-40],[-145,-75],[-124,-128],[-102,-145],[-63,-158],[-29,-151],[-3,-143],[52,-141],[77,-146]],1.8,way);path(MM([[614,322],[700,328],[770,336],[850,345],[910,385],[980,395],[1050,385],[1110,380],[1165,380]]),2,way);path([[121,62],[120.6,91],[125,99],[131,102],[180,84],[213,103]],1.6,way)
  const water=[[277,152],[230,-40],[185,-96],[120,-140],[76,-151],[10,-166],[-60,-176],[-130,-170],[-180,-120],[-196,-40],[-212,30],[-250,70],[-320,96]];path(water,3.4,{ink:'#5f7466',kind:PLAIN,lift:.22})

  // Oak maquis covers every slope; thin on the rock and along the southern path.
  const INK=['#3f5a30','#4c6838','#5d7440','#6d7d48','#39522d'],box=(p,q,s,t)=>turn(MM([[p,q],[p,t],[s,t],[s,q]])),BARE=[box(236,215,395,410),box(395,290,1030,452),box(830,450,1030,505),box(1130,300,1330,470),box(640,-600,930,-480),box(70,95,150,250),box(70,290,150,530)],near=(P,x,z,d)=>apart(P,x,z)<d,ROADS=[[[-41,14],[-37,24],[-9.6,52],[43.6,97],[63,115.5]],[[54,119.6],[34.8,113.7],[-5,101],[-22.4,96.5],[-47,79],[-97,53],[-133,26],[-152,10],[-156,-7]],water]
  const open=(x,z)=>!BARE.some(r=>within(r,x,z))&&!ROADS.some(r=>r.some((p,i)=>i&&(()=>{const [a,b]=[r[i-1],p],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<3})()))&&!(x>114&&x<128&&z>40&&z<102)
  for(let i=0;i<7600;i++){const a=roll()*6.283,d=18+roll()**.56*385,x=10+Math.cos(a)*d,z=20+Math.sin(a)*d,south=z>30+x*.42;if(!open(x,z)||south&&d<150&&roll()<.3||x>130&&Math.abs(z-85)<45&&roll()<.7)continue;tree(x,z,{h:(south?3:4.4)+roll()*3.8,kind:south&&i%5===0?'bush':'crown',ink:INK[i%5]})}
  for(let i=0;i<150;i++){const [x,z]=M(160+roll()*1200,130+roll()*420);if(open(x,z))tree(x,z,{h:1.2+roll()*2.4,kind:'bush',ink:['#6f7c45','#8a8a4a','#56703a'][i%3]})}
  for(const [p,q,h] of [[880,470,5],[670,395,4],[1010,350,4.6],[400,395,3.4],[1000,430,4.2],[575,452,3.4],[300,330,2.2],[280,290,1.6],[1160,330,4.4],[1140,430,5]]){tree(...M(p,q),{h,kind:'round',ink:INK[1]})}
  for(let i=0;i<34;i++)rock(-60+roll()*190,30+roll()*90,.8+roll()*1.6,'#b4ada0')
  for(const [p,q] of [[628,350],[760,334],[830,346],[905,392],[1050,384],[1140,380],[320,310],[300,320],[660,330]])person(...M(p,q),roll()*360,{coat:['#3f5a78','#a44b3c','#e3ddd0','#c9824a'][Math.floor(roll()*4)]})
}

export const castle={
  id:'montfort',name:['Montfort Castle (Starkenberg)','Burg Montfort (Starkenberg)'],place:['Upper Galilee, Israel','Obergaliläa, Israel'],spot:[35.2262,33.0448],zero:280,dem:'montfort',usual:2009,seed:57,reach:420,
  soil:{uGrass:'#5d6e3c',uDry:'#85834f',uSoil:'#8f7a54',uRock:'#b3ab9b',uTree:'#4d6638'},sun:[205,40],air:['#7fb0dc','#e4e9ea'],haze:.0001,
  stages:[[2009,['About 2009','Um 2009'],['The ruin as photographs from 2005 to 2014 show it.','Die Ruine, wie Fotografien von 2005 bis 2014 sie zeigen.']]],
  home:[[0,-2,16],318,16,210],cover:[[0,0,14],312,14,170],mini:{view:[[8,-6,18],310,34,440],foot:-60},table:[14,14,112,310],
  sights:[
    [['Gate tower and terrace','Torturm und Terrasse'],[-49,-12,-12],282,8,52],[['Great hall with its pier','Großer Saal mit seinem Pfeiler'],[-24,1,14],292,14,54],[['Living quarters','Wohnbau der Ritter'],[8,4,26],8,16,58],[['Keep','Bergfried'],[78,14,56],300,12,58],[['Great ditch','Großer Graben'],[121,8,66],180,28,74],[['Outer wall','Äußere Mauer'],[-88,-32,-14],262,14,84],[['Mill by the stream','Mühle am Bach'],[62,-70,-112],340,14,80],[['Whole spur from the south','Der ganze Sporn von Süden'],[20,0,24],200,26,240]
  ],
  cuts:[],
  story:[['The knights of the Teutonic Order bought this lonely spur above the Kziv in the 1220s and began to build around 1226, helped by gifts from the pope and pilgrims. Here, away from the quarrels of Acre, lay the treasury and archive of the order and the seat of its Grand Master. It called the castle Starkenberg, strong mountain, the German for Montfort.','Die Ritter des Deutschen Ordens kauften diesen einsamen Bergsporn über dem Kziv in den 1220er Jahren und begannen um 1226 zu bauen, unterstützt durch Gaben des Papstes und der Pilger. Abseits der Händel von Akkon lagen hier Schatz und Archiv des Ordens und der Sitz des Hochmeisters. Die Burg hieß Starkenberg, die deutsche Form von Montfort.'],['Sultan Baybars besieged it in vain in 1266 and took it in 1271. He had it torn down, and nobody lived here again. The archive had been brought to Acre in time and is now in Berlin. The order went on to Venice and then to Prussia, where the Marienburg became its new seat.','Sultan Baibars belagerte sie 1266 vergeblich und nahm sie 1271 ein. Er ließ sie abreißen, und niemand wohnte hier mehr. Das Archiv war rechtzeitig nach Akkon gebracht worden und liegt heute in Berlin. Der Orden zog weiter nach Venedig und dann nach Preußen, wo die Marienburg sein neuer Sitz wurde.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The plan is that of the Survey of Western Palestine of the 1870s, laid over a satellite picture; places are good to about four metres. Heights of walls were estimated from photographs to about two metres. The heights of the ground close to the walls are our estimates, for the open height data are too coarse for this narrow spur. Low walls between hall and keep are simplified, the mill is drawn from one photograph. Nothing lost has been rebuilt. Trees, loose stones and visitors are placed freely.','Der Plan ist der des Survey of Western Palestine aus den 1870er Jahren, über ein Satellitenbild gelegt; die Orte stimmen auf etwa vier Meter. Die Höhen der Mauern sind nach Fotografien auf etwa zwei Meter geschätzt. Die Höhen des Bodens nah an den Mauern sind unsere Schätzung, denn die offenen Höhendaten sind für diesen schmalen Sporn zu grob. Niedrige Mauern zwischen Saal und Bergfried sind vereinfacht, die Mühle ist nach einer Fotografie gezeichnet. Nichts Verlorenes wurde ergänzt. Bäume, lose Steine und Besucher sind frei gesetzt.'],
  sources:[['Montfort Castle Project: excavations','https://adrianjboas.wixsite.com/montfort-castle-proj/excavations'],['W. L. Calver, B. Dean: The Exploration of a Crusader\'s Fortress (Montfort) in Palestine, 1927','https://www.jstor.org/stable/3255835'],['Survey of Western Palestine: plan of Kulat el Kurein, 1871-77','https://commons.wikimedia.org/wiki/Category:Montfort_Castle_(Galilee)'],['OpenStreetMap','https://www.openstreetmap.org/#map=18/33.0448/35.2262'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Montfort_Castle_(Galilee)']],
  land,build
}
