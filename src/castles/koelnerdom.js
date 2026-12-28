import {abbey} from './abbey.js'
import {props} from './props.js'
import {IRON as RUST,PAVING,PLAIN,RUBBLE,SLATE,TILES,within} from './kit.js'
import {drawTown,townOf} from './town.js'
import {D,LEAD,cathedral} from './koelnerdomChurch.js'
import around from './towns/koelnerdom.js'

// Cologne Cathedral on its hill above the Rhine, with its sacristy, the city and the railway bridge. The church is in koelnerdomChurch.js.
const water=-17,town=townOf(around),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
/** The hill of the cathedral, level at the top and falling to the river. */
const hill=(x,z)=>-9*clamp((x-80)/200,0,1)-4*clamp((Math.hypot(x+10,z)-110)/320,0,1)*clamp((280-x)/200,0,1)
export const land=(x,z)=>x<250||town.dry(x,z)?hill(x,z)-.25:water-3
const chance=i=>{const s=Math.sin(i*91.7+1.3)*43758.5453;return s-Math.floor(s)},area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-p[1]*q[0]},0))/2
/** Houses before the war, made up: narrow ones with steep roofs, set in rows on the ground that houses cover today. Not where the station stands. */
const old=()=>{
  const out=[];town.houses.forEach(({rings:[r]},n)=>{
    let a=0,l=0;r.forEach((p,i)=>{const q=r[(i+1)%r.length],e=Math.hypot(q[0]-p[0],q[1]-p[1]);if(e>l){l=e;a=Math.atan2(q[1]-p[1],q[0]-p[0])}})
    const c=Math.cos(a),s=Math.sin(a),to=([x,z])=>[x*c+z*s,z*c-x*s],back=([u,v])=>[u*c-v*s,u*s+v*c],m=r.map(to),[u0,u1]=[0,1].map(i=>Math[i?'max':'min'](...m.map(p=>p[0]))),[v0,v1]=[0,1].map(i=>Math[i?'max':'min'](...m.map(p=>p[1])))
    if(area(r)<45)return
    const rows=Math.max(1,Math.round((v1-v0)/19)),deep=(v1-v0)/rows,cols=Math.max(1,Math.round((u1-u0)/8.5)),wide=(u1-u0)/cols
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=u0+(i+.5)*wide,v=v0+(j+.5)*deep,mid=back([u,v]),e=out.length+n,dv=Math.min(deep*.45,6.5);if(!within(r,...mid)||Math.hypot(...mid)>350||wide<4||dv<2.6)continue
      const w=wide/2-.05;out.push({high:9.5+chance(e)*4.5,lean:100+w,rings:[[[u-w,v+dv],[u+w,v+dv],[u+w,v-dv],[u-w,v-dv]].map(back)]})
    }
  });return out
}
export function build(k,ground){
  const {person,tree}=props(k,ground),{roll}=k,ab=abbey(k,ground,{stone:'#ada496',trim:'#c0b8aa',tile:LEAD,slate:LEAD,tiled:SLATE}),{sides,lights,wall,P,slab}=ab,box=(u0,u1,v0,v1)=>[D(u0,v1),D(u1,v1),D(u1,v0),D(u0,v0)],during=(span,draw)=>k.using({span},draw)
  cathedral(k)
  k.using({item:{name:['Sacristy and treasury','Sakristei und Schatzkammer'],text:['On the north side of the choir. The oldest sacristy goes back to the 13th century; the treasury of the cathedral lies in its vaults. Drawn here in simple form.','An der Nordseite des Chors. Die älteste Sakristei reicht ins 13. Jahrhundert zurück; in den Gewölben liegt die Domschatzkammer. Hier vereinfacht gezeichnet.']}},()=>{for(const [u0,u1,v0,v1,y,r] of [[20.2,45.4,-38.6,-28.2,11.6,18.6],[33.8,45.4,-46,-38.4,10.4,16.4]]){
    const c=box(u0,u1,v0,v1),h=(v1-v0)/2,m=(v0+v1)/2;for(const f of sides(c)){const n=Math.max(1,Math.round(f.long/4.6)),at=ab.bays(.4,f.long-.4,n);wall(f,-1,y,lights(f,at,3,2.1,6.2,{n:1,rows:2}));k.using({ink:'#c0b8aa',kind:PLAIN,loose:true},()=>{ab.block(f,-.1,f.long+.1,y-.5,y+.6,.35);for(let i=0;i<=n;i++){const u=.4+(f.long-.8)*i/n;ab.block(f,u-.45,u+.45,-1,y-1.4,.9)}})}
    const q=(u,v,e)=>P(D(u,v),e),a=c.map(p=>P(p,y+.2)),r0=q(u0+h,m,r),r1=q(u1-h,m,r);slab([a[0],a[1],r1,r0]);slab([a[1],a[2],r1]);slab([a[2],a[3],r0,r1]);slab([a[3],a[0],r0])
  }})
  const cloth={y:hill,sea:water,ground:null,tree},rows=old()
  // Streets and trees for every year, then the houses of each time.
  drawTown(k,{...town,houses:[]},{...cloth,street:'#87827a',trees:200})
  const homes=(houses,look)=>drawTown(k,{...town,houses,streets:[]},{...cloth,trees:0,...look})
  k.using({item:{name:['Cologne today','Köln heute'],text:['Outlines and heights of today’s houses, streets and trees around the cathedral. The fronts are made up.','Umrisse und Höhen der heutigen Häuser, Straßen und Bäume rings um den Dom. Die Fassaden sind erfunden.']},span:[1948,1e4]},()=>{
    homes(town.houses,{walls:['#d6cfbf','#c4b7a4','#e1dcd0','#b9a894','#cfc6b4','#a9a79f'],roofs:[['#7d5a4d',TILES],['#5d5f63',SLATE],['#6e6a66',SLATE]],flat:[['#6a6c6f',SLATE],['#85867f',SLATE],['#74706a',SLATE]]})
    k.using({ink:'#a8a49b',kind:PAVING,loose:true},()=>k.solid([[-128,38],[-100,52],[62,52],[78,20],[78,-44],[40,-62],[-104,-62],[-128,-30]],-.7,0))
  })
  k.using({item:{name:['Old Cologne','Altes Köln'],text:['Until the 19th century houses stood close around the cathedral. These ones are made up: narrow, with steep gables, in rows along the streets of today.','Bis ins 19. Jahrhundert standen Häuser dicht um den Dom. Diese hier sind erfunden: schmal, mit steilen Giebeln, in Reihen an den Straßen von heute.']},span:[-1e4,1942]},()=>homes(rows,{chimneys:false,walls:['#d9cdb2','#c9b28f','#e0d8c4','#b99f80','#cfc09f'],roofs:[['#6a6d72',SLATE],['#8d5140',TILES],['#75655c',TILES],['#5f6267',SLATE]]}))
  k.using({item:{name:['Ruined city','Zerstörte Stadt'],text:['By the end of the war most of the old city lay in ruins, and the cathedral stood upright among them, hit by about 70 bombs. The broken walls here are made up.','Am Ende des Krieges lag der größte Teil der Altstadt in Trümmern, und der Dom ragte daraus auf, von etwa 70 Bomben getroffen. Die zerbrochenen Mauern hier sind erfunden.']},span:[1943,1947]},()=>{
    homes(rows.filter((_,i)=>chance(i+.4)<.12),{walls:['#b7a88e','#a99a84','#beb29a'],roofs:[['#5b5956',SLATE],['#6e4d40',TILES]]})
    rows.forEach(({high,rings:[r]},i)=>{
      if(chance(i+.4)<.12)return;const [x,z]=r[0],y=hill(x,z)-.6;if(!town.dry(x,z))return
      k.using({ink:['#aaa294','#9d9486','#b5ad9f','#958377'][i%4],kind:RUBBLE,loose:true},()=>r.forEach((a,j)=>{const b=r[(j+1)%4],h=e=>y+1+high*(.12+.75*chance(i*7+e*3)**1.4),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],g=[[a[0],y,a[1]],[b[0],y,b[1]],[b[0],h((j+1)%4),b[1]],[m[0],h(j+5),m[1]],[a[0],h(j),a[1]]];if(chance(i+j*.31)<.2)return;k.polygon(g);k.polygon(g.toReversed())}))
      if(i%3===0)k.using({ink:'#8f877b',kind:RUBBLE,loose:true},()=>{const c=[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2];k.cone(...c,3+chance(i)*2.4,.6,y,y+1+chance(i+.7)*2.2,5,{under:false})})
    })
  })
  // The railway bridge in line with the choir.
  const crossing=up=>{
    const at=[322,440,608,731],deck=-3.6,Z=[-17,-1,15.5]
    k.using({ink:'#9c9486',kind:RUBBLE,loose:true},()=>{for(const x of at)k.solid([[x-5,24],[x+5,24],[x+5,-24],[x-5,-24]],water-3,deck-.9)});if(!up)return
    k.using({ink:'#6d7a74',kind:RUST,loose:true},()=>{k.solid([[250,18],[738,18],[738,-20],[250,-20]],deck-.9,deck);for(let i=0;i<3;i++){const [a,b]=[at[i]+3,at[i+1]-3],n=9,h=i===1?27:21,y=t=>deck-3+h*4*t*(1-t);for(const z of Z)for(let j=0;j<n;j++){const [t,u]=[j/n,(j+1)/n],x=v=>a+(b-a)*v;for(const e of [0,2.6])k.beam([x(t),y(t)+e,z],[x(u),y(u)+e,z],.9);k.beam([x(t),y(t),z],[x(u),y(u)+2.6,z],.3);if(y(u)>deck+1)k.beam([x(u),y(u),z],[x(u),deck,z],.35)}}})
  }
  k.using({item:{name:['Hohenzollern Bridge','Hohenzollernbrücke'],text:['The railway crosses the Rhine exactly in line with the choir. The bridge of three arches was opened in 1911, blown up in March 1945 and rebuilt after the war.','Die Eisenbahn überquert den Rhein genau in der Achse des Chors. Die Brücke mit drei Bögen wurde 1911 eröffnet, im März 1945 gesprengt und nach dem Krieg wieder aufgebaut.']}},()=>{during([1911,1944],()=>crossing(true));during([1945,1947],()=>crossing(false));during([1948,1e4],()=>crossing(true))})
  for(let i=0;i<50;i++){const [x,z]=D(-82-roll()*34,(roll()-.5)*64);person(x,z,roll()*360,{coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#b9a06a'][i%6]})}
}

export const castle={
  id:'koelnerdom',name:['Cologne Cathedral','Kölner Dom'],place:['Cologne, Germany','Köln, Deutschland'],spot:[6.9582,50.9413],zero:55,dem:'koelnerdom',usual:2026,seed:1248,reach:150,sea:{y:water,ink:'#66736a'},fade:[420,700],fields:0,farthest:760,shade:[0,0,340],
  soil:{uGrass:'#96928a',uDry:'#9c978e',uSoil:'#8b877f',uRock:'#837d74',uTree:'#435a2c'},sun:[222,40],air:['#8aaccd','#dbe3e6'],haze:.00014,
  stages:[
    [1322,['Choir','Chor'],['Consecrated on 27 September 1322, closed by a wall to the west. The building site beyond it is empty here.','Am 27. September 1322 geweiht und nach Westen durch eine Wand geschlossen. Die Baustelle davor ist hier leer.']],
    [1560,['Unfinished','Unvollendet'],['The stump of the south tower with its crane, a low nave and the high choir. So it stood for about three hundred years.','Der Stumpf des Südturms mit seinem Kran, ein niedriges Langhaus und der hohe Chor. So stand der Dom rund dreihundert Jahre.']],
    [1863,['Nave finished','Langhaus vollendet'],['Nave, transepts, iron roof and crossing tower stand. The towers are still missing.','Langhaus, Querhäuser, eisernes Dach und Vierungsturm stehen. Noch fehlen die Türme.']],
    [1880,['Completed','Vollendet'],['The last stone was set on 15 October 1880, 632 years after the first.','Der letzte Stein wurde am 15. Oktober 1880 gesetzt, 632 Jahre nach dem ersten.']],
    [1945,['After the war','Nach dem Krieg'],['Bricks close the hole in the north tower, and the north transept has lost its roof.','Ziegel schließen das Loch im Nordturm, und dem nördlichen Querhaus fehlt das Dach.']],
    [2026,['Today','Heute'],['World Heritage since 1996, and still under repair by its own workshop.','Seit 1996 Welterbe und bis heute in der Obhut der eigenen Dombauhütte.']]
  ],
  home:[[-14,62,0],222,9,330],cover:[[-14,68,0],226,10,320],mini:{view:[[-12,72,0],216,18,470],foot:-1},
  sights:[
    [['West front','Westfassade'],[-72,70,1],271.6,6,235],
    [['Portals','Portale'],[-74,14,2],262,3,58],
    [['Spires and finials','Turmhelme und Kreuzblumen'],[-64,120,0],236,8,120],
    [['South transept','Südquerhaus'],[2,32,30],166,8,96],
    [['Flying buttresses of the choir','Strebewerk des Chors'],[38,34,6],118,20,88],
    [['Choir from the Rhine','Chor vom Rhein'],[36,40,0],84,8,190],
    [['Crossing tower','Vierungsturm'],[0,82,0],140,10,80],
    [['Crane on the stump of the tower','Kran auf dem Turmstumpf'],[-62,54,14],205,12,76,1560],
    [['Brick seal in the north tower','Domplombe im Nordturm'],[-75,8,-27],312,6,40,1945],
    [['City, bridge and Rhine','Stadt, Brücke und Rhein'],[60,20,0],232,26,520]
  ],cuts:[],
  story:[
    ['On 15 August 1248 Archbishop Konrad von Hochstaden laid the foundation stone. The new church was to hold the shrine of the Three Magi, whose relics had drawn pilgrims to Cologne since 1164. The plan of Master Gerhard followed the great cathedrals of France. The choir was consecrated on 27 September 1322.','Am 15. August 1248 legte Erzbischof Konrad von Hochstaden den Grundstein. Die neue Kirche sollte den Schrein der Heiligen Drei Könige aufnehmen, deren Reliquien seit 1164 Pilger nach Köln zogen. Der Plan von Meister Gerhard folgte den großen Kathedralen Frankreichs. Am 27. September 1322 wurde der Chor geweiht.'],
    ['Then the work slowed down. The south tower had not reached 60 metres when it stopped, and in the 16th century building ended altogether. The wooden crane on the stump became the landmark of the city. In 1794 French troops used the church as a store.','Dann ging es langsamer voran. Der Südturm war noch keine 60 Meter hoch, als er liegen blieb, und im 16. Jahrhundert endete der Bau ganz. Der hölzerne Kran auf dem Stumpf wurde zum Wahrzeichen der Stadt. 1794 nutzten französische Truppen die Kirche als Lager.'],
    ['The Romantics rediscovered the ruin, and the medieval drawing of the west front came to light again. On 4 September 1842 King Friedrich Wilhelm IV laid a second foundation stone. A society of citizens paid well over half of the cost. The nave was finished in 1863 and the whole church on 15 October 1880.','Die Romantiker entdeckten den Torso wieder, und der mittelalterliche Riss der Westfassade kam erneut ans Licht. Am 4. September 1842 legte König Friedrich Wilhelm IV. einen zweiten Grundstein. Ein Verein von Bürgern bezahlte weit mehr als die Hälfte der Kosten. 1863 war das Langhaus fertig, am 15. Oktober 1880 der ganze Dom.'],
    ['About 70 bombs struck the cathedral in the Second World War. It stood, but vaults had fallen, and bricks held up the north tower. Choir and transept opened again in 1948, the nave in 1956. Soot and weather have darkened the stone, and masons, sculptors and roofers work on it without end.','Etwa 70 Bomben trafen den Dom im Zweiten Weltkrieg. Er blieb stehen, doch Gewölbe waren eingestürzt, und Ziegel stützten den Nordturm. Chor und Querhaus öffneten 1948 wieder, das Langhaus 1956. Ruß und Wetter haben den Stein dunkel gefärbt, und Steinmetze, Bildhauer und Dachdecker arbeiten ohne Ende daran.']
  ],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[
    ['Kölner Dom: history of the cathedral workshop','https://www.koelner-dom.de/fileadmin/media/PDF/newsroom/Geschichte_der_Koelner_Dombauhuette.pdf'],
    ['Dombauhütte: report for 2005, the brick seal','https://www.koelner-dombauhuette.de/fileadmin/dombau-content/Dombauberichte/Dombaubericht_2005.pdf'],
    ['koeln.de: history of the cathedral','https://www.koeln.de/tourismus/sehenswertes/geschichte-des-koelner-doms/'],
    ['Planet Wissen: building the cathedral','https://www.planet-wissen.de/kultur/nordrhein_westfalen/koelner_dom/index.html'],
    ['Structurae: Kölner Dom','https://structurae.net/de/bauwerke/koelner-dom'],
    ['KuLaDig: Kölner Dom','https://www.kuladig.de/Objektansicht/O-FJK-20100614-0001'],
    ['Stadt Köln: the bridges over the Rhine','https://www.stadt-koeln.de/artikel/64520/index.html'],
    ['Structurae: Hohenzollern Bridge','https://structurae.net/en/structures/hohenzollernbrucke'],
    ['Sulpiz Boisserée: views and plans of the cathedral, 1823','https://commons.wikimedia.org/wiki/Category:Sulpiz_Boisser%C3%A9e'],
    ['Meyers Konversations-Lexikon, 1888: Kölner Dom, elevations and section','https://commons.wikimedia.org/wiki/File:Meyers_b9_s0945b.jpg'],
    ['Copernicus GLO-30 DEM','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],
    ['OpenStreetMap, Overture Maps','https://www.openstreetmap.org/copyright']
  ],
  about:['The outline of the church and the places of its piers and chapels come from OpenStreetMap. Heights, openings and towers were scaled from the elevations printed in 1888 and from the plates of Sulpiz Boisserée (1823), and checked with photographs. The laser survey of the state was not in reach, so a height may be off by about a metre. Tracery, statues and pinnacles are simplified, and reliefs only hinted at. The low nave of the unfinished church, the medieval ridge turret and the damage of 1945 are estimated in detail. The inside is not drawn. Streets follow the map of today in every year; the houses before the war and the ruins are made up.','Der Umriss der Kirche und die Lage ihrer Pfeiler und Kapellen stammen von OpenStreetMap. Höhen, Öffnungen und Türme sind maßstäblich den 1888 gedruckten Aufrissen und den Tafeln von Sulpiz Boisserée (1823) entnommen und an Fotos geprüft. Die Laservermessung des Landes war nicht erreichbar, daher kann eine Höhe um etwa einen Meter abweichen. Maßwerk, Statuen und Fialen sind vereinfacht, Reliefs nur angedeutet. Das niedrige Langhaus der unvollendeten Kirche, der mittelalterliche Dachreiter und die Schäden von 1945 sind im Einzelnen geschätzt. Der Innenraum ist nicht gezeichnet. Die Straßen folgen in jedem Jahr der heutigen Karte; die Häuser vor dem Krieg und die Ruinen sind erfunden.'],
  land,build
}
