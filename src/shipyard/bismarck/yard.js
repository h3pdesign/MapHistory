// Superstructure, guns and rooms of the Bismarck, measured on the general plans of the yard (sheets 4 to 16).
// x is the frame, z the height above the keel, y the distance from the middle line, port is positive. All in metres.
const oval=(x,x2,h,n=8)=>Array.from({length:2*n+1},(_,i)=>{const a=Math.PI-i*Math.PI/(2*n);return [(x+x2)/2+(x2-x)/2*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.8,h*Math.sin(a)**.8]})
const scoop=(x,y,r,from,to)=>Array.from({length:9},(_,i)=>{const q=from+(to-from)*i/8;return [q,y-Math.sqrt(Math.max(0,r*r-(q-x)**2))]})

/** Decks of the superstructure with their names on the plan. */
export const storeys={house:17.85,lowerBridge:20.2,bridge:23.1,lowerMast:25.45,upperMast:27.95,admiral:30.8,weather:32.9,lamps:35,foretop:37.4,roof:38.9}
const towerOval=oval(133.65,140.15,2),wingBridge=[[132.7,0],[132.7,4.1],[136.5,4.1],[136.5,6.6],[137.4,7],[138.4,6.9],[139.8,5.7],[140.8,3.6],[141.3,0]],openBridge=[[140.2,7.4],[141.3,7.5],[153.8,4.75],[154,5.9],[155.4,5.7],[157.3,2.4],[157.5,0]]
const gallery=[[132.85,0],[132.85,4.4],[138.4,4.55],[140.4,3.2],[141.1,1.5],[141.1,0]],afterRoof=[[74.9,3.6],[78.1,8],[87.5,8],[90.6,6.25],[94.05,6.25]]
export const shipDeck=[[61,4.3],[63.2,7.55],[67.2,9.8],[72,10.2],[92.5,12.05],...scoop(97.8,14,4.4,93.6,101.9),[103,13.3],[113.1,13.3],[115.2,10.4],[119.4,10.4],[122,13.5],[126.9,13.5],...scoop(131.4,14.4,4.4,127.2,135.2),[135.8,12.7],[140.7,12.7],[145.1,10.3],[146.2,7.5],...scoop(150.3,9.35,4.4,146.4,154.2),[154.6,7.5],[158.2,7.5],[168.5,6.6],[172.5,6.35],[174.35,5.3]]
/** Houses and walls: part, lower and upper height, half breadth along the ship. */
export const houses=[
  ['house',15.35,17.85,shipDeck],
  ['deckhouse',17.85,20.2,[[75,3.6],[78.2,8],[87.8,8],[89.2,6.6],[91.5,6.35],[91.5,4.8],[97.1,4.8]]],
  ['hangar',17.85,22.9,[[97.1,6.35],[105.4,6.35],[106.2,3],[106.4,0]]],
  ['deckhouse',20.2,22.6,[[79.8,2.4],[80.2,3.3],[81.2,4],[94.05,4],[94.05,6.35],[97.1,6.35]]],
  ['nightPost',22.6,24.7,[[84.2,3],[86.4,4.65],[87.2,4.55],[87.5,4],[89,4]]],
  ['aftConning',22.6,25.4,[[81.8,1.75],[82.7,1.9],[84.5,1.9],[87,1.25],[87.4,0]]],
  ['hangar',17.85,22.9,[[122.3,7.65],[133.7,7.65]]],
  ['tower',17.85,20.2,[[133.7,7.65],[137.7,7.65],[139.4,6.95],[146.1,6.95],[146.4,4.95],[154.4,4.95],[154.7,7.55],[157.7,7.55],[164.25,2.9],[164.4,0]]],
  ['tower',20.2,23.1,[[133.7,7.65],[137.7,7.65],[139.4,6.95],[146.1,6.95],[146.8,7.55],[157.7,7.55],[164.25,2.9],[164.4,0]]],
  ['tower',23.1,25.45,[[133.8,4.55],[140.2,4.55],[140.2,6.8],[144.3,6.8],[154.4,4.5],[154,5.6],[155.3,5.4],[157.2,2],[157.3,0]]],
  ['tower',25.45,27.95,[[133.7,4],[144.4,4]]],
  ['conning',25.4,28.2,oval(145.9,155.1,3)],
  ['mast',27.95,37.5,towerOval],
  ['admiralBridge',30.8,32.4,wingBridge],
  ['foretop',37.4,38.9,gallery],
  ['foretop',38.9,39.65,[[133.85,0],[133.85,2.3],[134.8,2.6],[139.8,.8],[140.2,0]]]
]
/** Open decks that reach beyond the walls below them. */
export const roofs=[['deckhouse',20.2,afterRoof],['bridge',25.45,openBridge],['foretop',37.4,gallery],['admiralBridge',30.8,wingBridge]]
export const funnel={side:[[116.25,17.85],[116.25,32.3],[116,32.4],[116,32.9],[126.4,32.9],[126.4,32.3],[126.1,32],[126.2,29],[126.6,27.2],[127.6,25.7],[129,24.5],[131.6,22.9],[133.7,21.7],[133.7,17.85]],cap:[[117,32.9],[117,33.2],[119,34],[122,34.7],[125.8,35.05],[126,34.4],[125.9,32.9]],half:2.75}

// Main turrets: name, frame, top of the barbette, direction.
export const main=[['A',192.55,16.75,1],['B',174.35,20.15,1],['C',64.35,20.15,-1],['D',46.15,16.9,-1]]
export const barbette={r:5.3,wall:.34}
/** Outline of a main turret from the side, s forward of its middle and height over the barbette. */
export const turretSide=[[5.26,0],[4.87,2.36],[2.7,3.44],[-6.6,3.44],[-7.8,2.95],[-8.8,2.56],[-8.8,.25],[-5.3,0]]
export const turretTop=[[5.2,3.75],[1.7,4.3],[-7.3,4.3],[-8.3,2.5],[-8.85,0]],turretRoof=[[2.75,2.95],[-6.7,2.95]]
export const second=[[150.3,9.4,1],[131.4,14.4,1],[97.8,14,-1]].map(([x,y,s])=>({x,y,s,z:16.4}))
export const heavy=[[140.2,10.8,1],[124.5,11.6,1],[104.5,11.25,-1],[91.6,9.95,-1]].map(([x,y,s])=>({x,y,s,z:17.85}))
export const medium=[[164.6,5.6,17.85,1],[142,2.4,27.95,1],[86.9,6.25,20.2,-1],[74.1,6.45,17.85,-1]].map(([x,y,z,s])=>({x,y,s,z}))
export const light=[[167.6,9.95,15.35],[141.8,5.7,25.45],[137,3.75,37.4],[115.1,1.7,27.3],[80.3,5.4,20.2],[56.4,9.8,15.5],[33.9,5.4,15.8]].map(([x,y,z])=>({x,y,z}))
/** Rangefinders under round roofs: frame of the middle, foot, top, arms to each side, half width of the drum. */
export const finders=[[136.15,39.65,42.1,5.25,1.45],[147.8,28.2,30.75,3.75,1.45],[85.9,25.4,28,5.25,1.5]]
/** Anti-aircraft directors: frame, distance from the middle, foot of the column, middle of the ball. */
export const directors=[[137.65,7,20.2,26.6],[95.65,0,22.6,27.3],[75.7,0,15.5,22.9]]
export const lamps=[[143,0,36],[124.5,4.2,29.5],[117.4,4,28.6],[95.6,4.3,25.2]]
export const crane={x:116.4,y:12.2,foot:15.7,head:[117.7,21],heel:[116.3,17.8],tip:[100.8,29.4]}
export const catapult={x:111.85,x2:112.9,y:14.5,z:17.95,z2:18.9}

/** Rooms in the hull: part, from, to, lower and upper height, fill, from and to abreast. Without the last two a room fills the space between the bulkheads. */
export const holds=[
  ['steering',21.5,27,7.95,10.3,'crew'],['steering',27,32,7.95,10.3,'crew'],['store',32,36,5.5,7.95,'crew'],
  ...[[36,41.9],[41.9,50.5],[50.5,60],[60,68.7]].flatMap(([a,b])=>[['magazine',a,b,7.95,10.3,'magazine'],['shellRoom',a,b,5.5,7.95,'shells']]),['shafts',27,72.3,3.1,5.5,'crew'],
  ['magazine',68.7,72.3,7.95,10.3,'magazine'],['plot',72.3,77.3,7.95,10.3,'plot'],['shafts',72.3,77.3,1.75,7.95,'crew'],
  ['turbine',77.3,91.3,1.75,10.3,'turbine',-6.7,6.7],['generator',77.3,91.3,1.75,5.9,'generator',6.7,99],['magazine',77.3,91.3,8.2,10.3,'magazine',6.7,99],['store',77.3,91.3,5.9,8.2,'crew',6.7,99],
  ['shafts',91.3,98.3,1.75,5.5,'crew'],['plot',91.3,98.3,5.5,7.95,'plot'],['magazine',91.3,98.3,7.95,10.3,'magazine'],
  ['turbine',98.3,112.3,1.75,10.3,'turbine',0,99],['boiler',112.3,126.2,1.75,10.3,'boiler'],
  ['store',126.2,131.7,1.75,5.5,'crew'],['shellRoom',126.2,131.7,5.5,7.95,'shells'],['magazine',126.2,131.7,7.95,10.3,'magazine'],['boiler',131.7,145.6,1.75,10.3,'boiler'],
  ['generator',145.6,154.6,1.75,7.95,'generator'],['plot',145.6,154.6,7.95,10.3,'plot'],
  ['store',154.6,166.4,1.75,5.5,'crew'],['plot',154.6,166.4,5.5,7.95,'plot'],['radio',154.6,162,7.95,10.3,'plot'],['magazine',162,166.4,7.95,10.3,'magazine'],
  ...[[166.4,169.9],[169.9,178.7],[178.7,188.2],[188.2,196.9],[196.9,202.7]].flatMap(([a,b])=>[['magazine',a,b,7.95,10.3,'magazine'],['shellRoom',a,b,5.5,7.95,'shells']]),['store',166.4,202.7,3.1,5.5,'crew'],
  ['store',202.7,215,3.1,7.95,'crew'],['chain',215,217.4,4.5,7.95,'crew'],['store',217.4,230,5.5,7.95,'crew']]

/* The plans of the superstructure, deck by deck. Rooms: part, from, to, y, y2, name as written on the plan. dx moves a small deck on the sheet. */
const twin=(list)=>list.flatMap(([id,x,x2,y,y2,a,b=a])=>[[id,x,x2,y,y2,a],[id,x,x2,-y2,-y,b]])
export const plans=[
  {name:'Aufbaudeck',z:storeys.house,row:0,edge:shipDeck,rooms:[
    ...twin([['flag',77,82.2,4.8,8,'Kommandant Arbeitszimmer','Admiral Arbeitszimmer'],['flag',82.2,86.1,5.7,8,'Schlafzimmer'],['service',83.2,86.2,2.9,5.6,'Bad u. WC'],['shelter',86.2,91.4,2.9,6.3,'Schutzhaus'],['shelter',75,77.2,1.5,3,'Schutzhaus']]),
    ['flag',77.2,82.2,-4.8,4.8,'Kajüte'],['service',82.2,87.2,-2,2,'Anrichte'],['service',87.2,90.6,-2.9,2.9,'Vorraum'],['shelter',91.4,94.1,-4.8,4.8,'Schutzhaus'],['service',94.1,97.1,-4.8,-3.3,'Lüfterraum'],['hangar',97.1,106.2,-6.35,6.35,'Flugzeughalle'],
    ['uptake',116.2,133.7,-3,3,'Rauchfang'],...twin([['hangar',122.3,133.7,3,7.65,'Flugzeughalle'],['service',133.7,140.1,3,4.8,'Schaltraum'],['shelter',134.8,139.3,4.8,7.4,'Schutzhaus'],['service',140.1,144.3,4.8,6.95,'Lz']]),
    ['uptake',133.7,140.1,-3,3,'Rauchfang'],['service',140.1,144.3,-1.8,4.8,'Hörübungsraum'],['service',140.1,144.3,-3.6,-1.8,'Offiziersbad'],['service',144.3,146.2,.7,2.9,'Hellegat'],['service',144.3,146.2,-2.9,-.7,'Hellegat'],['conning',146.6,154.2,-2.4,2.4,'Verfügbar'],
    ['cabins',154.7,158.9,4.1,7.5,'Obermusikmeister'],['offices',154.7,158,-3.1,3.1,'I. Verwaltungs- schreibstube'],['cabins',154.7,158.9,-7.5,-4.1,'II. Verwaltungs- offizier'],['offices',158,162.7,-1.5,1.5,'II. Verw.-Schreibstube'],['cabins',160.1,163.6,1.5,4,'Hilfsarzt'],['cabins',160.1,163.6,-4,-1.5,'III. Verw.-Offizier'],['shelter',162.7,164.4,-1.5,1.5,'Schutzhaus']]},
  {name:'Deckshausdecke',z:storeys.lowerBridge,row:1,edge:afterRoof,wall:houses[3][3],rooms:[
    ['cabins',79.8,82.2,-3.6,1.7,'Flaggleutnant'],['cabins',79.8,82.2,1.7,3.6,'Verfügbar'],['aftConning',82,87.3,-1.7,1.7,'Verfügbar'],['service',88.4,90.5,.5,4,'Bad u. WC'],['staff',90.5,94.05,.5,4,'Schlafzimmer'],['staff',90.9,94.05,-4,.5,'Chef d. Stabes Arbeitszimmer'],['shelter',87,90.9,-4,.5,'Schutzhaus'],['hangar',94.05,106.2,-6.35,6.35,'Flugzeughalle']]},
  {name:'Unteres Brückendeck',z:storeys.lowerBridge,row:1,edge:[[122.3,7.65],...houses[8][3]],rooms:[
    ...twin([['hangar',122.3,133.7,2.4,7.65,'Flugzeughalle'],['cabins',133.7,138,4.8,7.5,'Wachoffizier'],['cabins',133.7,138.3,2.4,4.8,'Meteorologe','II. Funkoffizier'],['service',140.1,144.3,4.8,6.95,'Lz']]),['uptake',122.3,135.9,-2.4,2.4,'Rauchfang'],
    ['cabins',135.9,140.1,0,2.4,'2 Leutnants z. See'],['cabins',135.9,140.1,-2.4,0,'2 Oberleutnants z. See'],['cabins',140.1,144.3,1.3,4.8,'2 Leutnants z. See'],['offices',140.1,144.3,-4,1.3,'Artillerie- schreibstube'],
    ['cabins',146.1,148.9,3.8,7.5,'II. ATO'],['cabins',148.9,151.6,3.8,7.5,'II. Hilfsarzt'],['cabins',151.6,154.4,3.8,7.5,'I. Hilfsarzt'],['cabins',154.4,157.9,3.8,7.5,'I. Navigations- offizier'],['cabins',157.9,160.9,2,5.4,'I. ATO'],
    ['cabins',146.1,148.9,-7.5,-3.8,'I. Funk- offizier'],['cabins',148.9,151.6,-7.5,-3.8,'IV. Art.- Offizier'],['cabins',151.6,154.4,-7.5,-3.8,'III. Art.- Offizier'],['cabins',154.4,157.9,-7.5,-3.8,'I. Artillerie- offizier'],['cabins',157.9,161.4,-5.1,-2.3,'II. Artillerie- offizier'],
    ['conning',146.7,150.3,-1.9,1.9,'Horchstelle'],['conning',151.8,154.4,-1.9,1.9,'UK-Stelle'],['service',154.8,157.2,-2,0,'Offiziersbad'],['service',154.8,157.9,1,2.9,'Abort'],['cabins',160.3,164.2,0,2.7,'2 Oberltn. z. See'],['cabins',160.3,164.2,-2.7,0,'2 Oberltn. z. See']]},
  {name:'Achterer Nachtleitstand',z:22.6,row:2,edge:[[79.8,2.4],[80.2,3.3],[81.2,4],[94.05,4],[94.05,5.4],[97.05,5.4],[97.05,6.35],[105.4,6.35],[106.4,0]],wall:houses[4][3],rooms:[['aftConning',82,87.2,-1.3,1.3,'Hinterer Kommandoturm'],...twin([['searchlights',94.05,97.05,1.6,5.4,'Scheinwerfer- versenkung']]),['directors',94.05,97.05,-1.6,1.6,'Fla-Leitstand'],['hangar',97.05,105.6,-6.35,6.35,'Flugzeughalle']]},
  {name:'Brückendeck',z:storeys.bridge,row:2,edge:[[122.3,7.65],...houses[8][3]],wall:houses[9][3],rooms:[
    ...twin([['hangar',122.3,133.7,2.4,7.65,'Flugzeughalle'],['cabins',140.2,144.4,3.2,6.7,'2 Beobachter / Wachoffizier'],['nightCrew',149.6,154.1,2.8,4.5,'Schutzstand Nachtleitstand']]),['uptake',122.3,133.7,-2.4,2.4,'Rauchfang'],
    ['cabins',133.8,140.2,2.4,4.55,'2 Leutnants z. See'],['cabins',133.8,140.2,0,2.4,'2 Leutnants z. See'],['cabins',133.8,140.2,-2.4,0,'2 Leutnants z. See (SK)'],['cabins',133.8,140.2,-4.55,-2.4,'III. Funkoffizier, 1 Leutnant'],['cabins',140.2,144.4,-1.8,3.2,'Flugzeugführer, Oberltn. z. See'],
    ['cabins',146.4,149.6,2.8,5.6,'II. Navigations- offizier'],['bridgeCabin',146.4,149.6,-5.6,-2.8,'Brückenkammer Kommandant'],['chart',146.8,150.2,-2.1,2.1,'Gefechts- Nachrichten- zentrale'],['chart',151.7,154.8,-2.1,2.1,'Schiffs- kartenhaus'],['bridge',155.2,157,-2.4,2.4,'Schutzstand Schiffsführung']]},
  {name:'Unteres Mastdeck',z:storeys.lowerMast,row:3,edge:openBridge,wall:houses[10][3],rooms:[...twin([['cabins',133.7,140,1.9,3.9,'2 Leutnants z. See']]),['cabins',133.7,137.2,-1.9,1.9,'Kapitän- leutnant'],['mast',137.2,140,-1.9,1.9,''],['cabins',140,144.3,0,3.9,'2 Oberleutnants z. See'],['bridgeCabin',140,144.3,-3.9,0,'Brückenkammer Admiral'],['conning',146.4,154.6,-1.7,1.7,'Vorderer Kommandoturm']]},
  {name:'Oberes Mastdeck',z:storeys.upperMast,row:3,dx:-72,edge:[[133.7,4],[144.4,4]],wall:towerOval,rooms:[['chart',134.2,138.1,-.2,1.75,'Nachrichtenzentrale'],['nightCrew',138.1,139.9,-.2,1.2,'Fla'],['mast',135.2,138.1,-1.75,-.2,'']]},
  {name:'Admiralsbrücke',z:storeys.admiral,row:3,dx:-58,edge:wingBridge,wall:towerOval,rooms:[['chart',134.6,138,-1.75,1.75,'Kartenhaus'],['admiralBridge',138,140,-1.1,1.1,'Schutzstand']]},
  {name:'Bordwetterwarte',z:storeys.weather,row:3,dx:-46,edge:towerOval,rooms:[['weather',134.3,136.9,-1.75,1.75,'Bordwetterwarte'],['weather',136.9,139.5,-1.75,1.75,'Bildfunkraum']]},
  {name:'Scheinwerferdeck',z:storeys.lamps,row:3,dx:-35,edge:[...towerOval.slice(0,-3),[139.7,1.3],[143.2,1.4],[144.3,.6],[144.3,0]],wall:towerOval,rooms:[['lookout',134.2,139.6,-1.7,1.7,'Luftmeldestand']]},
  {name:'Vormars',z:storeys.foretop,row:3,dx:-20,edge:gallery,wall:houses[15][3],rooms:[['foretop',134.1,138.2,-1.4,1.4,'Vormarsstand']]}
]
