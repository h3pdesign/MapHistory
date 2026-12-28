import {at,frame,PLASTER,rect,SOIL,WATER,within,WOOD} from './kit.js'
import {life} from './haithabuLife.js'
import {chance,heading,near,town} from './viking.js'

// Hedeby (Haithabu) in the Viking Age, in metres around 9.5672 E, 54.4912 N. Lanes, brook, jetties and burials follow data/plans/hedeby.txt.
// Lanes: [width, line, share of the plots that carry a house].
const LANES=[
  [4.6,[[-52,-312],[-32,-250],[-14,-214],[26,-164],[63,-119],[88,-75],[102,-30],[113,12],[124,84],[135,156],[152,200]],.95],[3.6,[[-120,-262],[-84,-196],[-40,-128],[-8,-66],[14,-12],[38,60],[52,112],[62,204]],.85],
  [3.4,[[-201,-128],[-120,-120],[-40,-112],[62,-103]],.55],[3.2,[[-186,-44],[-86,-7],[14,-7],[62,6],[104,32]],.95],[3.2,[[-180,-8],[-84,20],[10,21],[52,33],[112,62]],.95],
  [3.4,[[-233,111],[-129,106],[-13,92],[121,86]],.6],[3.4,[[-201,184],[-84,175],[-1,164],[134,156]],.5],[4.4,[[-277,-287],[-240,-206],[-190,-90],[-160,-26],[-110,86],[-62,186],[-39,249]],.3],
  // Side lanes: invented, to fill the ground between those known.
  [2.4,[[-26,-196],[8,-140],[40,-104]],.9],[2.4,[[36,-94],[56,-46],[64,4]],.9],[2.4,[[-62,-104],[-40,-60],[-34,-16]],.85],[2.4,[[82,38],[92,84]],.9],[2.4,[[-54,36],[-28,88]],.85],[2.4,[[20,38],[84,60]],.9],[2.4,[[4,94],[20,160]],.8]
]
const BROOK=[[-410,60],[-379,32],[-320,0],[-267,-26],[-233,-30],[-181,-24],[-86,6],[14,7],[57,19],[110,45],[158,62]]
const CORE=[[-71,-134],[-53,-184],[-40,-204],[-22,-218],[14,-225],[34,-219],[52,-208],[104,-156],[174,-95],[219,30],[217,134],[201,173],[168,184],[69,179],[25,164],[-19,128],[-51,78],[-78,0],[-84,-57]]
/* Jetties: from the shore outwards, width, first year. The first two are those of about 865 and 886. */
const JETTIES=[[[124,-31],[178,-43],9,0],[[98,-98],[134,-111],11,0],[[178,-43],[204,-48.5],13,1],[[134,-111],[168,-123],11,1],[[138,31],[206,20],9,1],[[150,112],[220,112],9,1],[[44,-169],[104,-216],7.5,1]]
const HARBOUR=[[-14,-398],[40,-404],[95,-378],[163,-322],[214,-272],[249,-218],[283,-146],[299,-96],[312,-28],[315,28],[308,80],[294,120],[270,160],[238,196],[202,214]]

/** The town of the Viking Age. open: years before the rampart, walled: years with it, all: both. ring: the line of the rampart. */
export function drawHedeby(k,G,own,{open,walled,all,ring,sea}){
  const t=town(k,G),L=life(k,G,own,t),{loose,lane,fence,house,yard,stake,jetty,ship,beast,stall,mound}=t,{person,horse,tree,cart,barrel,well}=own,during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const EARTHY='#86724f',GRAVES=[[-227,78],[-156,56]]

  /* ---- Trodden ground, lanes and brook ---- */
  const trodden=(ring,mid)=>loose('#8a7853',SOIL,()=>{const n=9,line=ring.flatMap((p,i)=>[0,1/3,2/3].map(t=>p.map((v,e)=>v+(ring[(i+1)%ring.length][e]-v)*t))),q=(i,j)=>{const p=line[i%line.length],t=j/n*(j===n?.94+chance(i)*.12:1),x=mid[0]+(p[0]-mid[0])*t,z=mid[1]+(p[1]-mid[1])*t;return [[x,G(x,z)+(j===n?.03:.13),z],[1e4+.14+.86*(j/n)**3,0]]}
    for(let i=0;i<line.length;i++)for(let j=0;j<n;j++){const c=[q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j)];if(!j)k.tri(c[0][0],c[2][0],c[1][0],[c[0][1],c[2][1],c[1][1]]);else k.quad(c[0][0],c[3][0],c[2][0],c[1][0],[c[0][1],c[3][1],c[2][1],c[1][1]])}})
  during(all,()=>{
    trodden(CORE,[66,-14]);LANES.forEach(([w,line],i)=>{if(i&&i!==6&&i!==7)lane(line.filter(([x])=>x>-190),w,EARTHY,SOIL)})
    story(['Shore street','Uferstraße'],['Measured from the surface in 2002 with a magnetometer: a street about 530 metres long that follows the shore, with workshops on both sides. It is paved with split logs here, as other lanes of the town were.','2002 von der Oberfläche aus mit Magnetometern entdeckt: eine rund 530 Meter lange Straße am Ufer mit Werkstätten auf beiden Seiten. Hier ist sie mit Spalthölzern belegt, wie es andere Wege der Stadt waren.'],()=>{lane(LANES[0][1],LANES[0][0]+1.6,EARTHY,SOIL,{lift:.18});lane(LANES[0][1],2.7,'#8d7a5d',WOOD,{lift:.25})})
    story(['Hedeby brook','Haithabu-Bach'],['The stream ran through the middle of the town between walls of planks and gave water to the houses. A small bridge over it was built in 819.','Der Bach lief zwischen Bohlenwänden mitten durch die Stadt und gab den Häusern Wasser. Eine kleine Brücke darüber entstand 819.'],()=>{
      lane(BROOK,2.1,'#46605c',WATER,{lift:.27,every:5});const line=BROOK.slice(5);for(const s of [-1,1])loose('#7c6a50',WOOD,()=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=[-(b[1]-a[1])/l*1.15*s,(b[0]-a[0])/l*1.15*s],m=Math.ceil(l/6);for(let j=0;j<m;j++){const p=e=>{const x=a[0]+(b[0]-a[0])*e+o[0],z=a[1]+(b[1]-a[1])*e+o[1];return [x,G(x,z)+.24,z]};k.beam(p(j/m),p((j+1)/m),.16,.34);if(j%2)k.beam((([x,y,z])=>[x,y-.3,z])(p(j/m)),(([x,y,z])=>[x,y+.45,z])(p(j/m)),.13)}}})
      for(const [x,z,turn] of [[-124,-7,20],[-1,6.8,4],[39,13.6,14],[104,41,8]]){const f=frame(x,z,turn),y=G(x,z)+.42;loose('#8f7b5e',WOOD,()=>{k.solid(rect(f,5,2.4),y-.12,y,{under:false});for(const b of [-1.15,1.15]){k.beam((([p,q])=>[p,y+.8,q])(at(f,-2.4,b)),(([p,q])=>[p,y+.8,q])(at(f,2.4,b)),.09);for(const a of [-2.3,0,2.3])k.beam((([p,q])=>[p,y-.3,q])(at(f,a,b)),(([p,q])=>[p,y+.8,q])(at(f,a,b)),.1)}})}
    })
  })
  during(walled,()=>LANES.slice(6,8).forEach(([w,line])=>lane(line.slice(0,-1),w,EARTHY,SOIL)))

  // The jetties come first: what is drawn later in the same plane is lifted a little.
  const quay=['The first jetty was finished around 865, a platform of 385 square metres followed in the winter of 885 to 886. They grew into a quay that was a market as well. Digs found some 2,000 piles. Number, place and shape of the jetties are approximate.','Die erste Landebrücke war um 865 fertig, im Winter 885/886 folgte eine Plattform von 385 Quadratmetern. Sie wuchsen zu einem Kai zusammen, der auch Markt war. Grabungen fanden etwa 2.000 Pfähle. Zahl, Lage und Form der Brücken sind ungefähr.']
  for(const late of [0,1])during(late?walled:all,()=>story(['Jetties and market','Landebrücken und Markt'],quay,()=>JETTIES.filter(j=>j[3]===late).forEach(([a,b,w])=>jetty(a,b,w))))

  /* ---- Houses ---- */
  const known=new Map,cell=(x,z)=>Math.floor(x/14)*4096+Math.floor(z/14),spots=(f,l,w)=>[-1,-.5,0,.5,1].flatMap(a=>[-1,0,1].map(b=>at(f,a*l/2,b*w/2)))
  const free=(f,l,w,area,edge)=>spots(f,l,w).every(([x,z])=>within(area,x,z)&&near([...ring,ring[0]].slice(0,-1),x,z)>edge&&!sea(x,z,7)&&near(BROOK,x,z)>3&&!LANES.some(([v,line])=>near(line,x,z)<v/2+.5)&&!GRAVES.some(([a,b])=>Math.hypot(a-x,b-z)<26)&&![0,1,-1].some(i=>[0,1,-1].some(j=>known.get(cell(x+i*14,z+j*14))?.some(r=>within(r,x,z)))))
  const claim=(f,l,w)=>{const r=rect(f,l,w);for(const key of new Set(spots(f,l,w).map(p=>cell(...p))))known.set(key,[...known.get(key)||[],r])}
  /* A free place next to where it is wanted, kept for a workshop. */
  const spot=(x,z,turn,l,w,area=CORE,y=true)=>{for(let r=0;r<120;r+=3)for(let e=0;e<(r?14:1);e++){const f=frame(x+Math.cos(e*.449)*r,z+Math.sin(e*.449)*r,turn);if(free(f,l,w,area,26)){claim(f,l,w);if(y)yard(f,l-1,w-1,undefined,2.4);return f}}throw Error('no place for a workshop near '+[x,z])}
  const wear=['#7d2f2a','#39506b','#6d6a3e','#8a7a66','#9a7a3c','#5b4a3c'],folk=[]
  const plots=(area,from,edge)=>LANES.forEach(([v,line,share],n)=>{
    for(let j=1;j<line.length;j++){
      const [a,b]=[line[j-1],line[j]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=heading(a,b),f=frame(...a,turn)
      for(const s of [-1,1])for(let u=1;u<l-3;){
        const i=from+n*1000+j*100+(s>0?50:0)+u,r=chance(i),wide=5+chance(i+.1)*1.7,deep=9+chance(i+.2)*6.5,plot=wide+2.6
        if(r>share){u+=plot;continue}
        // The gable looks to the lane, a fenced yard lies behind.
        const g=frame(...at(f,u+wide/2,s*(v/2+1.4+deep/2)),turn+90*s),whole=frame(...at(f,u+wide/2,s*(v/2+3.6+deep/2)),turn+90*s)
        if(!free(whole,deep+4.4,plot-.4,area,edge)){u+=3;continue}
        claim(whole,deep+4.4,plot-.4);yard(whole,deep+5.4,plot+.4)
        const kind=chance(i+.4);house(g.x,g.z,g.turn,deep,wide,i,{roof:kind<.3?'hip':'gable',wall:chance(i+.5)<.72?'clay':'stave',gables:chance(i+.7)<.3?'board':undefined,props:chance(i+.6)<.3,doors:chance(i+.55)<.6?[[0,0]]:[[2,-deep*.2]]})
        const p=(x,y)=>at(g,x,y),d=deep/2;fence([p(-d+1,plot/2),p(d+4.6,plot/2),p(d+4.6,-plot/2+.6)],{h:1+chance(i+.45)*.3})
        L.clutter(g,d,plot,i);if(chance(i+.35)<.15)barrel(...p(d+.6,wide*.3))
        if(chance(i+.27)<.18)folk.push([...at(f,u+wide/2,s*(v/2-.9)),chance(i+.9)*360]);u+=plot
      }
    }
  })
  const text=['Only about five percent of the town has been excavated. The lanes and the brook lie where digs and measurements show them, the single houses are invented. Their form follows finds and the houses rebuilt here since 2005: walls of clay on wattle or of split planks, posts that lean against the wall, roofs of reed.','Nur etwa fünf Prozent der Stadt sind ausgegraben. Wege und Bach liegen, wo Grabungen und Messungen sie zeigen, die einzelnen Häuser sind erfunden. Ihre Form folgt den Funden und den Häusern, die hier seit 2005 nachgebaut wurden: Wände aus Lehm auf Flechtwerk oder aus Spaltbohlen, schräge Stützen, Dächer aus Reet.']
  during(all,()=>{
    const made=(x,z,turn,l,w,draw,name,text,area)=>{const f=spot(x,z,turn,l,w,area);story(name,text,()=>draw(f));return f}
    made(6,-172,24,9,8,L.smithy,['Smithy','Schmiede'],['Smiths worked iron from Sweden and bog ore from nearby at a raised hearth. Charcoal, bellows and an anvil on a block of oak were all it took. Such workshops lay apart because of the fire. This place is invented.','Schmiede verarbeiteten Eisen aus Schweden und Raseneisenerz aus der Umgebung an einer erhöhten Esse. Holzkohle, Blasebalg und ein Amboss auf einem Eichenklotz genügten. Solche Werkstätten lagen wegen des Feuers abseits. Der Platz ist erfunden.'])
    made(-22,-160,24,9,8,L.beads,['Beads of glass and amber','Perlen aus Glas und Bernstein'],['Rods of coloured glass were melted over a small furnace and wound into beads. Amber from the Baltic was sawn, drilled and polished. Waste of both crafts was dug up in the town. This place is invented.','Stäbe aus farbigem Glas wurden über einem kleinen Ofen geschmolzen und zu Perlen gewickelt. Bernstein von der Ostsee wurde gesägt, durchbohrt und poliert. Abfall beider Handwerke kam in der Stadt zutage. Der Platz ist erfunden.'])
    made(84,-84,320,9,8,L.combs,['Comb maker and shoemaker','Kammmacher und Schuhmacher'],['Combs were sawn from the antlers of red deer and held together by small rivets. Scraps of antler and worn shoes are among the most frequent finds. This place is invented.','Kämme wurden aus dem Geweih von Hirschen gesägt und mit kleinen Nieten verbunden. Geweihreste und abgetragene Schuhe gehören zu den häufigsten Funden. Der Platz ist erfunden.'])
    made(24,-30,90,15.5,9,L.hall,['Inside a house','In einem Haus'],['One slope of the roof is left off here to show the room. The hearth burns on the floor of clay, the smoke leaves by the gables. People slept and sat on the benches along the walls, a loom stands where light falls in. Furnished after the houses rebuilt here.','Hier fehlt eine Dachseite, damit man in den Raum sieht. Das Feuer brennt auf dem Lehmboden, der Rauch zieht durch die Giebel ab. Auf den Bänken an den Wänden schlief und saß man, ein Webstuhl steht im Licht. Eingerichtet nach den hier nachgebauten Häusern.'])
    made(28,86,10,16,10,L.site,['House being built','Hausbau'],['Posts dug into damp ground rotted, so houses were built anew every 15 to 20 years. Rods were woven between the posts, coated with clay, and the roof was covered with reed from the Noor. This place is invented.','Pfosten faulten im feuchten Boden, deshalb baute man die Häuser alle 15 bis 20 Jahre neu. Zwischen die Pfosten flocht man Ruten, bestrich sie mit Lehm und deckte das Dach mit Reet aus dem Noor. Der Platz ist erfunden.'])
    made(-40,30,90,8,8,L.offering,['Offering to the gods','Opfer für die Götter'],['Al-Tartushi, a traveller from Muslim Spain, came here around 965. Whoever slaughtered a beast for the gods, he wrote, hung it on a pole before the yard, so that the neighbours knew of it. He also found the singing dreadful, like the howling of dogs.','At-Tartuschi, ein Reisender aus dem muslimischen Spanien, kam um 965 hierher. Wer den Göttern ein Tier schlachtete, schrieb er, hängte es an einem Pfahl vor den Hof, damit die Nachbarn davon wussten. Den Gesang fand er schrecklich, wie Hundegeheul.'])
    made(-206,-178,95,22,18,L.church,['Church and bell','Kirche und Glocke'],['Around 850 the missionary Ansgar was allowed to build a church in Hedeby, and to ring a bell, which the heathens thought an abomination. The church has not been found. Its place and shape here are invented. A bell 51 centimetres high was lifted from the harbour in 1978.','Um 850 durfte der Missionar Ansgar in Haithabu eine Kirche bauen und eine Glocke läuten, die den Heiden ein Gräuel war. Die Kirche ist nicht gefunden. Platz und Form sind hier erfunden. Eine 51 Zentimeter hohe Glocke wurde 1978 aus dem Hafen geborgen.'],[[-420,-300],[60,-300],[60,240],[-420,240]])
    made(178,196,64,18,13,L.slip,['Boatyard on the shore','Bootsbau am Ufer'],['Ships were built on the open shore, the planks first and overlapping, then the ribs were fitted in. Here some ribs stand ahead, to show the form. Tar boils over the fire. Tools and waste of shipwrights were found, this place is invented.','Schiffe entstanden am offenen Ufer: erst die überlappenden Planken, dann passte man die Spanten ein. Hier stehen einige Spanten schon vorweg, um die Form zu zeigen. Über dem Feuer kocht Teer. Werkzeug und Abfall von Schiffbauern wurden gefunden, der Platz ist erfunden.'],[[60,-60],[400,-60],[400,300],[60,300]])
    story(['Fish, nets and boats','Fisch, Netze und Boote'],['The people live mostly on fish, for there is plenty of it, wrote Al-Tartushi. Racks, nets and boats are invented.','Die Leute leben vor allem von Fisch, denn davon gibt es viel, schrieb At-Tartuschi. Gestelle, Netze und Boote sind erfunden.'],()=>{for(const [x,z,turn,n] of [[142,-8,10,0],[144,84,5,1],[148,136,350,0],[100,-124,40,1],[64,-168,45,0]]){const f=spot(x,z,turn,7.5,6,[[0,-300],[260,-300],[260,240],[0,240]],false),c=(a,b)=>frame(...at(f,a,b),turn);L.rack(c(0,-1.8),5,n?'net':'fish');L.rack(c(.6,-.2),4.4,n?'fish':'net');ship(...at(f,0,1.9),turn+4,{l:5.6,w:1.4,deep:.3,side:.4,stem:.95,y:G(f.x,f.z)+.34});L.man(f,2.6,.6,200,{coat:wear[n]})}})
  })
  during(all,()=>story(['Houses in fenced plots','Häuser auf eingezäunten Parzellen'],text,()=>plots(CORE,0,24)))
  during(walled,()=>{
    story(['Houses in fenced plots','Häuser auf eingezäunten Parzellen'],text,()=>plots(ring,20000,26))
    story(['Pit houses of the craftsmen','Grubenhäuser der Handwerker'],['Small huts sunk into the ground, warm in winter. Smiths, weavers and glass workers used them, many in the north of the town. Their places are invented.','Kleine, in den Boden eingetiefte Hütten, im Winter warm. Schmiede, Weberinnen und Glasmacher arbeiteten darin, viele im Norden der Stadt. Ihre Plätze sind erfunden.'],()=>{for(let i=0,m=0;i<700&&m<58;i++){const x=-300+chance(i+.15)*330,z=-300+chance(i+.77)*470,f=frame(x,z,chance(i)*180);if(!(z<-60||x<-120)||!free(f,6,5,ring,30))continue;m++;claim(f,6,5);yard(f,5,4,undefined,1.8);house(x,z,f.turn,4,3.1,i,{roof:'low',rise:1.75,moss:false,fine:false})}})
  })
  during(open,()=>{
    story(['Southern settlement','Südsiedlung'],['The oldest part known, from the middle of the 8th century: some 33 pit houses and perhaps a longhouse were found. Around 890 only its western part was still lived in. The single huts are invented.','Der älteste bekannte Teil, aus der Mitte des 8. Jahrhunderts: Gefunden wurden etwa 33 Grubenhäuser und vielleicht ein Langhaus. Um 890 war nur noch der Westen bewohnt. Die einzelnen Hütten sind erfunden.'],()=>{
      yard(frame(92,322,100),27,12);house(92,322,100,22,6.2,4001,{roof:'hip',props:true,doors:[[2,-4],[3,4]]});fence([[86,303],[70,308],[80,348],[114,340],[106,299],[94,301.5]],{h:1.1})
      for(let i=0,m=0;i<300&&m<20;i++){const x=48+chance(i+.35)*112,z=272+chance(i+.57)*118,f=frame(x,z,chance(i+.2)*180);if(Math.hypot(x-92,z-322)<19||spots(f,9,9).some(([u,v])=>known.get(cell(u,v))?.some(r=>within(r,u,v))))continue;m++;claim(f,9,9);yard(f,5,4,undefined,1.8);house(x,z,f.turn,4.2,3.2,i+70,{roof:'low',rise:1.8,moss:false,fine:false})}
    })
    story(['Chamber graves','Kammergräber'],['Nine graves with chambers of timber, some within a ring ditch, from the 9th century. Later the town grew over them. Their mounds are assumed.','Neun Gräber mit Holzkammern, manche in einem Kreisgraben, aus dem 9. Jahrhundert. Später wuchs die Stadt darüber. Die Hügel sind angenommen.'],()=>{for(let i=0;i<9;i++)mound(-227+(i%3-1)*13+chance(i)*4,78+(Math.floor(i/3)-1)*12+chance(i+.5)*4,4.2+chance(i+.2)*1.6,1.3)})
  })
  during(all,()=>{
    story(['Southern cemetery','Südgräberfeld'],['About a thousand graves were excavated here between 1957 and 1970, burials with and without cremation of the 8th to 10th centuries. The mounds are assumed.','Etwa tausend Gräber wurden hier von 1957 bis 1970 ausgegraben, Brand- und Körpergräber des 8. bis 10. Jahrhunderts. Die Hügel sind angenommen.'],()=>{for(let i=0;i<46;i++){const a=chance(i+.21)*6.283,r=Math.sqrt(chance(i+.83));mound(-36+Math.cos(a)*r*88,345+Math.sin(a)*r*44,1.6+chance(i)*1.7,.5+chance(i+.4)*.5)}})
    story(['Boat chamber grave','Bootkammergrab'],['Around 840 a man of high rank was laid in a chamber under a ship, with swords, horses and two companions. It was found in 1908. The mound is drawn in its rough place.','Um 840 wurde ein hochrangiger Mann in einer Kammer unter einem Schiff bestattet, mit Schwertern, Pferden und zwei Begleitern. Gefunden wurde das Grab 1908. Der Hügel steht ungefähr an seiner Stelle.'],()=>mound(91,423,13,3.6))
  })

  /* ---- Harbour ---- */
  const deck=1.06,awning=['#d8cbb0','#b9a27a','#a8583f','#c9b48a','#6f7f7a']
  during(all,()=>{[[140,-32],[152,-36.6],[112,-101]].forEach(([x,z],i)=>stall(x,z,[257,77,20][i],awning[i],deck,i));for(const [x,z] of [[130,-30],[131.2,-30.6],[165,-42.6],[126,-106],[127,-107.2]])barrel(x,z,deck)})
  during(walled,()=>{[[192,-50],[196,-42.4],[150,-120],[154,31],[166,24.6],[176,28],[164,110],[178,114.4],[192,109.4],[70,-187]].forEach(([x,z],i)=>stall(x,z,[258,78,20,81,261,81,90,270,90,40][i],awning[i%5],deck,i+3));for(const [x,z] of [[199,-46],[200,-47.4],[160,-122],[188,23],[189.2,22],[206,111],[207,112.4],[92,-206]])barrel(x,z,deck)})
  const wool=['#c9b790','#9f5a45'],pale=['#d9cfb6','#c7b893']
  during(all,()=>{ship(150,-49.5,77,{l:15.5,w:4,deep:.8,side:1,stem:2.6,mast:9.5,sail:pale,set:false,cargo:true,oars:4});ship(127,-121.5,20+90,{l:9.5,w:2.3,stem:1.6,mast:6,sail:pale,set:false});for(const [x,z,r] of [[119,-20,70],[150,14,20],[158,84,80],[88,-126,130]])ship(x+8,z,r,{l:6.2,w:1.5,deep:.3,side:.45,stem:1.05});ship(430,-250,212,{l:16,w:4.2,deep:.8,side:1.1,stem:2.7,mast:10.5,sail:wool,cargo:true})})
  during(walled,()=>{
    story(['Royal longship','Königliches Langschiff'],['Drawn after wreck 1 of the harbour: a warship almost 31 metres long and only 2.7 metres wide, built around 985 for some sixty rowers. It was set on fire a few years later and sank before the town, perhaps as a fire ship.','Nach Wrack 1 aus dem Hafen gezeichnet: ein Kriegsschiff, fast 31 Meter lang und nur 2,7 Meter breit, um 985 für etwa sechzig Ruderer gebaut. Wenige Jahre später ging es in Flammen auf und sank vor der Stadt, vielleicht als Brander.'],()=>ship(184,40,80.6,{l:30.9,w:2.7,deep:.55,side:.75,stem:2.9,mast:11,sail:['#a5463a','#d8cbb0'],set:false,shields:15,dragon:true,oars:16}))
    story(['Merchant ship','Handelsschiff'],['Broad and deep cargo ships carried furs, iron, millstones, wine and slaves. A wreck of this kind, about 1025, lies in the harbour as well.','Breite, tiefe Frachtschiffe trugen Felle, Eisen, Mühlsteine, Wein und Sklaven. Ein Wrack dieser Art, um 1025 gebaut, lag ebenfalls im Hafen.'],()=>{ship(196,124,90,{l:21,w:5.8,deep:1.1,side:1.5,stem:3.3,mast:13,sail:pale,set:false,cargo:true});ship(184,-128,108+20,{l:16,w:4.4,deep:.9,side:1.1,stem:2.7,mast:10,sail:wool,set:false,cargo:true})})
    ship(384,-40,280,{l:21,w:5.6,deep:1,side:1.4,stem:3.2,mast:13,sail:pale,cargo:true});ship(262,-6,170,{l:11,w:2.6,stem:1.8,mast:7,sail:wool})
    for(const [x,z,r] of [[214,96,160],[176,2,60],[84,-214,40],[226,-20,15],[120,-162,35]])ship(x,z,r,{l:6.5,w:1.6,deep:.3,side:.45,stem:1.1})
    story(['Palisade in the harbour','Palisade im Hafen'],['Rows of piles seem to have carried the line of the rampart on through the water. The course drawn is presumed.','Pfahlreihen setzten die Linie des Walls wohl im Wasser fort. Der gezeichnete Verlauf ist vermutet.'],()=>loose('#66563f',WOOD,()=>{let i=0;for(let j=1;j<HARBOUR.length;j++){const [a,b]=[HARBOUR[j-1],HARBOUR[j]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<l;u+=1.05){const x=a[0]+(b[0]-a[0])*u/l,z=a[1]+(b[1]-a[1])*u/l;i++;if(Math.hypot(x-296,z+106)<11)continue;stake(x+chance(i)*.3,z+chance(i+.5)*.3,-1.8,1.3+chance(i+.2)*.8,.19)}}}))
  })

  /* Goods along both edges of the jetties, planks to the ships, ropes. */
  const taken=[[140,-32],[152,-36.6],[112,-101],[192,-50],[196,-42.4],[150,-120],[154,31],[166,24.6],[176,28],[164,110],[178,114.4],[192,109.4],[70,-187],[130,-30],[131,-30.6],[165,-42.6],[126,-106],[199,-46],[200,-47.4],[160,-122],[188,23],[206,111],[92,-206]]
  const wares=['Bales of wool cloth, millstones from the Eifel, wine in barrels from the Rhine, bars of iron from Sweden, furs, pots, sacks of grain, soapstone bowls and whetstones from Norway, ship timber. What lies where is invented.','Ballen von Wolltuch, Mühlsteine aus der Eifel, Wein in Fässern vom Rhein, Eisenbarren aus Schweden, Felle, Töpfe, Kornsäcke, Specksteinschalen und Wetzsteine aus Norwegen, Schiffsholz. Was wo liegt, ist erfunden.']
  for(const late of [0,1])during(late?walled:all,()=>story(['Goods on the quay','Waren am Kai'],wares,()=>JETTIES.forEach(([a,b,w,since],n)=>{if(since!==late)return;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=heading(a,b),f=frame(...a,turn)
    for(const s of [-1,1])for(let u=3;u<l-1.5;u+=3.1){const i=n*37+u*3+(s>0?7:0),q=at(f,u,s*(w/2-1.05));if(chance(i)<.42||taken.some(([x,z])=>Math.hypot(x-q[0],z-q[1])<2.9))continue;taken.push(q);L.goods(...q,turn+90+(chance(i+.4)-.5)*30,Math.floor(chance(i+.2)*9),1.06)}})))
  during(all,()=>{L.plank([149,1.08,-41.6],[149.4,.95,-47.6]);L.rope([143.4,1.8,-39.8],[143.4,1.7,-51]);L.rope([157,1.8,-43],[157,1.7,-48]);for(const [x,z,r,i] of [[147,-49.8,80,1],[152.6,-49,260,2]])person(x,z,r,{y:.14,coat:wear[i]})})
  during(walled,()=>{
    L.plank([176,1.08,28.8],[176.6,.72,39.8],.8);L.plank([192,1.08,116.6],[192,1.35,121.4],.9);L.rope([197,1.8,25.8],[198.6,2.3,37.4]);L.rope([170,1.8,29.4],[169.4,2.3,42.6]);L.rope([205,1.8,116.4],[206.2,2.6,123.6]);L.rope([186,1.8,116.4],[186.2,2.6,123.8])
    for(const [x,z,r,i] of [[190,39,80,0],[186,39.8,260,3],[180,40.9,90,5],[174,41.7,70,1],[194,38.2,85,2],[200,124.3,90,1],[191,123.7,20,4],[183.5,-128,30,0]])person(x,z,r,{y:.14,coat:wear[i],spear:x===194,helmet:x===194})
  })

  /* ---- Life ---- */
  during(all,()=>{
    folk.slice(0,26).forEach(([x,z,r],i)=>person(x,z,r,{y:G(x,z)+.2,coat:wear[i%6],cloak:i%3?undefined:wear[(i+2)%6],spear:i%9===4}))
    for(const [x,z,r,i] of [[136,-35,60,0],[146,-34.5,200,1],[160,-39,280,3],[120,-104,20,4],[118,-107,120,2]])person(x,z,r,{y:deck,coat:wear[i]})
    cart(70,-108,140,G(70,-108)+.2);horse(67.5,-111,320);for(const [x,z] of [[-20,-20],[44,44],[84,-40],[-50,30]])well(x,z)
    for(let i=0;i<16;i++){const x=-196+chance(i+.3)*60,z=250+chance(i+.6)*60;beast(x,z,chance(i)*360,i%4?.72:1.15,i%4?['#cfc5b2','#6b5a48','#b8ab94'][i%3]:'#6b4630',!(i%4))}
    // Few trees were left near the town: wood was needed for houses, ships and fires.
    for(let i=0;i<190;i++){const a=chance(i+.21)*6.283,r=500+chance(i+.83)*620,x=-60+Math.cos(a)*r,z=Math.sin(a)*r-60;if(!sea(x,z,12)&&G(x,z)>.6)tree(x,z,{y:G(x,z)-.2,h:7+chance(i+.4)*7,ink:['#56693a','#667a42','#4c6234'][i%3],kind:'crown'})}
  })
  during(walled,()=>{folk.slice(26,54).forEach(([x,z,r],i)=>person(x,z,r,{y:G(x,z)+.2,coat:wear[(i+3)%6],shield:i%11===3?'#a5463a':undefined,spear:i%11===3}));for(const [x,z,r,i] of [[186,-46,60,0],[190,24,200,1],[198,21,280,3],[172,112,20,4],[186,113,120,2],[212,110,260,5],[156,-119,40,1]])person(x,z,r,{y:deck,coat:wear[i]});for(const [x,z,r] of [[-265,-262,205],[-54,214,18]])cart(x,z,r,G(x,z)+.2)})
}
