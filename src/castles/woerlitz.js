import {ASHLAR,PLAIN,PLASTER,arc} from './kit.js'
import {axes} from './axes.js'
import {carpenter,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {park} from './woerlitzPark.js'

// Wörlitz with its lake and the whole park. Land, waters, ways and houses lie in public/castles/woerlitz.region.dem, see region.js.
// The palace by hand on its mapped outline after photographs: u along the front from its middle, v towards the town, metres above the lawn.
const P=axes(.05,-.5,34.3),{L,W,at,box}=P,YELLOW='#efd58b',WHITE='#f3efe4',PLINTH='#ddd8ca',SLATE='#474c53'

function build(k,ground){
  const m=carpenter(k,{stone:WHITE,trim:WHITE,roof:SLATE}),{loose,block,arch,figure,vase,balustrade}=m
  const s=scrollwork(k,m,ground,{wall:YELLOW,trim:WHITE,tile:'#9c5a45',slate:SLATE,pale:[WHITE]}),{u,item,wall,roof,some,gothic}=s
  const both=draw=>{draw(1);draw(-1)},ring=(list,y0,y1,ink,kind=PLASTER,o)=>u({ink,kind,...o},()=>k.solid(list,y0,y1))
  /** Consoles and the plate above them. */
  const cornice=(f,y,{a=0,b=f.long,out=.75,step=.55}={})=>loose(WHITE,PLAIN,()=>{block(f,a-.1,b+.1,y-.85,y-.62,.22);for(let q=a+.1;q<b-.2;q+=step)block(f,q,q+.24,y-.62,y-.36,out*.8);block(f,a-out,b+out,y-.36,y-.16,out);block(f,a-out-.1,b+out+.1,y-.16,y,out+.12)})
  const flat=(f,c,y,w)=>loose(WHITE,PLAIN,()=>{block(f,c-w/2,c+w/2,y,y+.16,.32);block(f,c-w/2+.12,c+w/2-.12,y-.24,y,.16)})
  const peak=(f,c,y,w)=>loose(WHITE,PLAIN,()=>{block(f,c-w/2,c+w/2,y,y+.15,.34);for(const e of [-1,1]){k.beam(spot(f,c+e*w/2,.17,y+.18),spot(f,c,.17,y+.72),.34,.15);block(f,c+e*(w/2-.28)-.1,c+e*(w/2-.28)+.1,y-.42,y,.24)}k.polygon([spot(f,c-w/2+.1,.06,y+.15),spot(f,c+w/2-.1,.06,y+.15),spot(f,c,.06,y+.66)])})

  item(['Wörlitz Palace','Schloss Wörlitz'],['Built from 1769 to 1773 by Friedrich Wilhelm von Erdmannsdorff for Prince Franz of Anhalt-Dessau, after English country houses. It is the founding building of German Classicism. The inscription says that the prince built it for his wife Louise.','Von 1769 bis 1773 von Friedrich Wilhelm von Erdmannsdorff für Fürst Franz von Anhalt-Dessau nach dem Vorbild englischer Landhäuser gebaut, der Gründungsbau des deutschen Klassizismus. Die Inschrift sagt, dass der Fürst es für seine Frau Louise errichtete.'],()=>{
    const A=18.7,B=12.6,E=14.2,low={bars:[3,4],ink:WHITE},up={bars:[2,3],ink:WHITE},cell={bars:[3,2],ink:WHITE,frame:.12}
    const front=(d,a,b,c,list,{skip=()=>false,attic}={})=>{const f=W(d,a,b,c),us=list.map(f.of),some_=us.filter(q=>!skip(q));wall(f,E,[...some(f,some_.map(q=>[q,.62,1.25,.85]),cell),...some(f,some_.map(q=>[q,2.95,1.45,2.95]),low),...some(f,us.map(q=>[q,8.75,1.35,1.75]),up),...attic?some(f,us.map(q=>[q,12.3,.85,.6]),{bars:[2,1],frame:0}):[]],{y0:-1.5})
      loose(PLINTH,PLAIN,()=>block(f,-.12,f.long+.12,-1,.5,.12));loose(WHITE,PLAIN,()=>{block(f,-.1,f.long+.1,1.75,2.1,.16);block(f,0,f.long,11.4,11.75,.12);block(f,0,f.long,11.75,12.05,.07)});cornice(f,E);for(const q of us)flat(f,q,10.95,2.1);for(const q of some_){peak(f,q,6.5,2.3);loose(WHITE,PLAIN,()=>block(f,q-1,q+1,2.62,2.8,.2))}return f}
    const S=front('s',-A,A,B,[-16.4,-13.3,-10.2,-7.1,-3.4,3.4,7.1,10.2,13.3,16.4],{skip:q=>Math.abs(q-A)<4}),N=front('n',-A,A,-B,[-16.2,-13,-9.8,-6.6,-3.4,0,3.4,6.6,9.8,13,16.2],{skip:q=>Math.abs(q-A)<1,attic:true})
    for(const [d,c] of [['w',-A],['e',A]])front(d,-B,B,c,[-10.6,-7.1,-3.55,0,3.55,7.1,10.6],{attic:true})
    // Doors, and niches with Apollo and Diana behind the columns.
    for(const f of [S,N]){const c=f.long/2,w=f===S?1:1.25;loose(WHITE,PLAIN,()=>{for(const e of [-1,1])block(f,c+e*(w+.2)-.2,c+e*(w+.2)+.2,2.1,6,.14);block(f,c-w-.4,c+w+.4,6,6.4,.16);for(const e of [-1,1])block(f,c+e*(w+.25)-.13,c+e*(w+.25)+.13,6,6.7,.3)});flat(f,c,6.8,w*2+1.5);loose('#7c4a2c',PLAIN,()=>{block(f,c-w,c+w,2.1,6,.03);for(const e of [-1,1])for(const [y,h] of [[2.3,1],[3.5,1.1],[4.8,1]])block(f,c+e*w/2-w*.36,c+e*w/2+w*.36,y,y+h,.07)})}
    both(e=>{const c=S.long/2+e*3.4;loose('#cfc9ba',PLAIN,()=>{block(S,c-.72,c+.72,2.5,5.3,.02);k.polygon(Array.from({length:9},(_,i)=>spot(S,c+Math.cos(i/8*Math.PI)*.72,.02,5.3+Math.sin(i/8*Math.PI)*.72)))});loose(WHITE,PLAIN,()=>{arch(S,c,2.5,5.3,.75,.2,.12,10);block(S,c-1,c+1,2.3,2.5,.35)});const [x,z]=S.at(c,.35);figure(x,2.5,z,2.5,{ink:WHITE,turn:214,arm:e>0})})
    // Portico of four Corinthian columns.
    const V=16.2,c=[-5.3,-1.85,1.85,5.3];ring(box(-6.3,6.3,B-.3,V+.5),-1.5,1.9,PLINTH);ring(box(-6.4,6.4,B-.3,V+.6),1.9,2.1,WHITE);for(let i=0;i<9;i++)ring(box(-4.7,4.7,V+.2,V+3.6-i*.38),-1,.23*(i+1)-.02,'#a89f8e',ASHLAR);both(e=>ring(box(...[e*4.7,e*6.3].sort((p,q)=>p-q),V,V+3.4),-1,2.05,PLINTH))
    const column=(x,z)=>{loose(WHITE,PLAIN,()=>{k.cone(x,z,.72,.6,2.1,2.45,14);k.column(x,z,.52,2.4,10.55,{n:16});k.cone(x,z,.46,.58,10.5,10.95,10);k.cone(x,z,.52,.82,10.9,11.5,8);k.cone(x,z,.6,.75,11.2,11.5,4)});for(let i=0;i<8;i++){const a=i*.7854;loose(WHITE,PLAIN,()=>k.beam([x+Math.cos(a)*.52,10.65,z+Math.sin(a)*.52],[x+Math.cos(a)*.76,11.3,z+Math.sin(a)*.76],.16,.1))}}
    for(const q of c)column(...L(q,V-.4));for(const q of [-5.3,5.3])loose(WHITE,PLAIN,()=>block(S,q+A-.45,q+A+.45,2.1,11.5,.2))
    ring(box(-6,6,B-.4,V+.15),11.5,13.6,WHITE,PLAIN);for(const [d,a,b,q] of [['s',-6,6,V+.15],['w',B,V+.15,-6],['e',B,V+.15,6]])cornice(W(d,a,b,q),14.2);ring(box(-6,6,B-.4,V+.1),13.55,14.15,WHITE,PLAIN)
    const G=W('s',-6.9,6.9,V+.15);loose('#8d8877',PLAIN,()=>{for(let i=0;i<43;i++)if(![10,14,20,29,38].includes(i))block(G,1.75+i*.24,1.75+i*.24+.13,12.5,12.86,.04)});u({ink:YELLOW,kind:PLASTER},()=>k.polygon([spot(G,.3,.05,14.2),spot(G,13.5,.05,14.2),spot(G,6.9,.05,17.4)]));loose(WHITE,PLAIN,()=>{for(const e of [-1,1]){k.beam(spot(G,6.9+e*6.9,.4,14.35),spot(G,6.9,.4,17.9),1,.34);for(let i=1;i<16;i++){const t=i/16;block(G,6.9+e*6.9*t-.12,6.9+e*6.9*t+.12,14.2+3.5*(1-t)-.28,14.2+3.5*(1-t)-.05,.5)}}})
    roof([[spot(G,-.1,.7,14.3),spot(G,6.9,.7,17.95),spot(G,6.9,-9,17.95),spot(G,-.1,-4.5,14.3)],[spot(G,13.9,.7,14.3),spot(G,6.9,.7,17.95),spot(G,6.9,-9,17.95),spot(G,13.9,-4.5,14.3)]],SLATE)
    // Hipped roof, chimneys, the belvedere on the side of the lake and the low dome over the round hall.
    const e=E+.02,a=[at(-A-.7,-B-.7,e),at(A+.7,-B-.7,e),at(A+.7,B+.7,e),at(-A-.7,B+.7,e)],t=[at(-9.5,-2.2,17.6),at(9.5,-2.2,17.6),at(9.5,2.6,17.6),at(-9.5,2.6,17.6)];roof([[a[1],a[0],t[0],t[1]],[a[2],a[1],t[1],t[2]],[a[3],a[2],t[2],t[3]],[a[0],a[3],t[3],t[0]],[t[0],t[3],t[2],t[1]].reverse()],SLATE)
    for(const [p,q] of [[-11.5,3.6],[11.5,3.6],[-11.5,-3.6],[11.5,-3.6]]){ring(box(p-.7,p+.7,q-.5,q+.5),15,19.3,YELLOW,PLASTER,{loose:'roof'});loose(WHITE,PLAIN,()=>k.solid(box(p-.85,p+.85,q-.65,q+.65),19.3,19.5));loose('#5b6063',PLAIN,()=>k.solid(box(p-.5,p+.5,q-.3,q+.3),19.5,19.8))}
    const top=[-5.5,5.5,-10.4,-3.2];for(const [d,p,q,w,l] of [['n',top[0],top[1],top[2],11],['s',top[0],top[1],top[3],11],['w',top[2],top[3],top[0],7.2],['e',top[2],top[3],top[1],7.2]]){const f=W(d,p,q,w),n=l>8?3:2,us=Array.from({length:n},(_,i)=>l*(i+.5)/n);wall(f,21.2,us.flatMap(c=>gothic(f,c,18,1.75,2.4,{kind:'round',ink:WHITE,rim:.2})),{ink:WHITE,y0:14});loose(WHITE,PLAIN,()=>{block(f,-.1,l+.1,17.1,17.4,.16);block(f,-.1,l+.1,20.75,20.95,.14);block(f,-.35,l+.35,21.05,21.3,.4);for(const c of us)for(const s of [-1.35,1.35])if(c+s>.2&&c+s<l-.2)block(f,c+s-.16,c+s+.16,17.4,20.75,.1)});balustrade(f,-.2,l+.2,21.3,{h:.9,every:3.6,step:.24,ink:WHITE})}
    ring(box(top[0],top[1],top[2],top[3]),21,21.28,'#a9adad',PLAIN);const dome=(x,z,r,y,ink)=>u({ink,kind:PLAIN,loose:'roof'},()=>k.sweep([[1,0],[.94,.3],[.76,.58],[.45,.78],[.05,.88]].map(([p,h])=>arc(x,z,r*p,0,360,20).map(([a_,b])=>[a_,y+h*r,b]))));dome(...L(0,-6.8),1.7,21.7,'#c3cdd2');ring(arc(...L(0,-6.8),1.8,0,360,20),21.2,21.75,WHITE,PLAIN);dome(...L(0,4.4),3.1,16.2,'#7f9c92')
    // Rear terrace with its curved ramps, vases beside the steps.
    for(let i=0;i<5;i++)ring([...arc(...L(0,-B-.4),5.6-i*.2,34.3-90,34.3+90,20)].reverse(),-1,.4*(i+1),i<4?'#a89f8e':PLINTH,ASHLAR);both(q=>{for(const v of [V+1.2]){const [x,z]=L(q*5.5,v);vase(x,2.05,z,1.1,{ink:'#6d7a74',fill:'#486a34'})}const [x,z]=L(q*9.5,-B-1.6);vase(x,.1,z,1.5,{ink:'#8b8d86'})})
  })
  park(k,ground,{m,s,both,ring,P})
}

export const castle={
  id:'woerlitz',region:'woerlitz',dem:'woerlitz',name:['Wörlitz: palace, lake and park','Wörlitz: Schloss, See und Park'],place:['Germany','Deutschland'],spot:[12.42127,51.84602],zero:61.6,
  usual:2025,seed:5,reach:190,farthest:2600,haze:.0001,air:['#7fa8d2','#dbe4e8'],sun:[212,42],
  soil:{uGrass:'#5d7a3e',uDry:'#7d8a50',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#c3b28f'},land:(x,z,natural)=>natural,themes:[['A',['Germany','Deutschland']]],cuts:[],
  about:['Palace, lake and park stand together as today. The outlines of buildings, waters, islands and ways come from OpenStreetMap. No official 3D survey was used: the ground is drawn level with a few mounds, and most trees are set by chance inside the mapped woods and the park, with the known views kept open. Palace, Gothic House, church, synagogue, temples, the rock island and eight of the seventeen crossings are drawn by hand; their heights are read from photographs, their backs are partly estimated. Other houses are plain boxes. The rooms are not shown.','Schloss, See und Park stehen zusammen da wie heute. Die Umrisse von Gebäuden, Gewässern, Inseln und Wegen stammen aus OpenStreetMap. Eine amtliche 3D-Vermessung wurde nicht verwendet: Das Gelände ist eben gezeichnet, mit einigen Hügeln, und die meisten Bäume sind innerhalb der erfassten Gehölze und des Parks zufällig gesetzt, wobei die bekannten Blickachsen frei bleiben. Schloss, Gotisches Haus, Kirche, Synagoge, Tempel, Felseninsel und acht der siebzehn Übergänge sind von Hand gezeichnet; ihre Höhen sind aus Fotografien abgelesen, ihre Rückseiten teils geschätzt. Andere Häuser sind einfache Körper. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The landscape garden that Prince Franz of Anhalt-Dessau laid out from 1765 on, with the palace of 1773 at the lake.','Der Landschaftsgarten, den Fürst Franz von Anhalt-Dessau ab 1765 anlegen ließ, mit dem Schloss von 1773 am See.']]],
  home:[[10,6,0],214,16,150],mini:{view:[[0,8,0],214,14,80],foot:1.1},cover:[[0,8,0],214,9,85],table:[0,2,60,214],
  sights:[
    [['Palace, garden side','Schloss, Gartenseite'],[0,8,0],214,5,70],
    [['Palace, lake side','Schloss, Seeseite'],[0,8,0],34,6,100],
    [['Gothic House, canal side','Gotisches Haus, Kanalseite'],[-12,6,-356],345,8,46],
    [['Gothic House, garden side','Gotisches Haus, Gartenseite'],[6,7,-322],143,6,42],
    [['St Peter\'s Church and Bible Tower','Kirche St. Petri und Bibelturm'],[46,26,131],150,8,110],
    [['Synagogue','Synagoge'],[197,6,56],20,8,44],
    [['Nymphaeum','Nymphäum'],[177,3,-182],204,8,32],
    [['Pantheon','Pantheon'],[840,6,-222],210,5,38],
    [['Rock island Stein','Felseninsel Stein'],[626,5,432],212,10,60],
    [['Villa Hamilton','Villa Hamilton'],[650,4,440],150,10,34],
    [['Eisenhart','Eisenhart'],[-419,4,107],236,8,45],
    [['Temple of Flora','Floratempel'],[-82,4,-558],150,6,38],
    [['Temple of Venus','Venustempel'],[106.5,8,-721],172,3,24],
    [['Monument','Monument'],[306,5,-486],150,5,34],
    [['White Bridge','Weiße Brücke'],[145,1,-444],150,8,34],
    [['High Bridge','Hohe Brücke'],[143.7,3,-590],110,6,30],
    [['Iron Bridge','Eiserne Brücke'],[717,3,181],180,10,28],
    [['Rousseau Island','Rousseau-Insel'],[-510,6,-122],60,14,60],
    [['Palace and lake','Schloss und See'],[0,0,-150],160,28,560]],
  story:[
    ['Prince Franz of Anhalt-Dessau travelled to England and Italy with his friend, the architect Friedrich Wilhelm von Erdmannsdorff. From 1765 on he had the first large landscape garden after the English model on the continent laid out on an old arm of the Elbe. It was open to everybody from the beginning.','Fürst Franz von Anhalt-Dessau reiste mit seinem Freund, dem Architekten Friedrich Wilhelm von Erdmannsdorff, nach England und Italien. Ab 1765 ließ er an einem alten Elbarm den ersten großen Landschaftsgarten nach englischem Vorbild auf dem Kontinent anlegen. Er stand von Anfang an allen offen.'],
    ['Erdmannsdorff built the palace from 1769 to 1773. After decades of rococo it returned to the calm forms of antiquity and of Palladio, and became the founding building of German Classicism. From 1773 on the Gothic House rose on the other side of the lake, one of the first neo-Gothic buildings in Germany.','Erdmannsdorff baute das Schloss von 1769 bis 1773. Nach Jahrzehnten des Rokoko kehrte es zu den ruhigen Formen der Antike und Palladios zurück und wurde zum Gründungsbau des deutschen Klassizismus. Ab 1773 entstand auf der anderen Seite des Sees das Gotische Haus, einer der ersten neugotischen Bauten in Deutschland.'],
    ['The garden was meant to teach as well as to please: bridges show how building in wood, stone and iron progressed, church and synagogue stand in one view, and an artificial Vesuvius spits fire. Since 2000 the Garden Kingdom of Dessau-Wörlitz has been a UNESCO World Heritage Site.','Der Garten sollte bilden und erfreuen: Brücken zeigen den Fortschritt des Bauens in Holz, Stein und Eisen, Kirche und Synagoge stehen in einem Blick, und ein künstlicher Vesuv speit Feuer. Seit 2000 gehört das Gartenreich Dessau-Wörlitz zum UNESCO-Welterbe.']],
  sources:[['UNESCO: Garden Kingdom of Dessau-Wörlitz','https://whc.unesco.org/en/list/534/'],['Monumente Online: the Garden Kingdom','https://www.monumente-online.de/de/ausgaben/2022/3/Denkmale-am-Wegesrand-Gartenreich-Dessau-Woerlitz.php'],['Saxony-Anhalt: beginnings of the Garden Kingdom','https://artsandculture.google.com/story/SgURJLWH58sjLg'],['Tourism region: island Stein with Villa Hamilton','https://www.anhalt-dessau-wittenberg.de/en/staedte-sehenswuerdigkeiten-landschaften/island-stein-villa-hamilton'],['Open Monument Day: St Peter\'s Church with Bible Tower','https://www.tag-des-offenen-denkmals.de/denkmal/57f3f589-c696-11ea-ab68-960000611c47/st-petri-kirche-mit-bibelturm'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  build
}
