import {F,spot} from './timber.js'
import {abbey} from './abbey.js'
import {props} from './props.js'
import {ASHLAR,GLASS,PLAIN,SLATE} from './kit.js'
import {drawTown,townOf} from './town.js'
import {BRONZE,D,DEEP,IRON,LEAD,PALE,STONE,cathedral,turn} from './notredameChurch.js'
import around from './towns/notredame.js'

// Notre-Dame de Paris with the Île de la Cité around it, its sacristy and the garden on the Seine. The cathedral is in notredameChurch.js.
const water=-7.3,town=townOf(around)
// The map counts moored barges as houses.
town.houses=town.houses.filter(({rings:[r]})=>r.some(p=>town.dry(...p)))

export const land=(x,z)=>town.dry(x,z)?-.3:water-3
export function build(k,ground){
  const {person,tree}=props(k,ground),{roll}=k,ab=abbey(k,ground,{stone:STONE,trim:PALE,tile:LEAD,slate:LEAD,tiled:SLATE}),{house,sides,light,lights,wall,pin,chimney,dormer,P,slab}=ab,box=(u0,u1,v0,v1)=>[D(u0,v1),D(u1,v1),D(u1,v0),D(u0,v0)]
  cathedral(k)
  k.using({span:[1850,1e4]},()=>{
    k.using({item:{name:['Sacristy','Sakristei'],text:['Rebuilt by Lassus and Viollet-le-Duc from 1845 in Gothic forms, around a small cloister. The treasury of the cathedral is kept here.','Ab 1845 von Lassus und Viollet-le-Duc in gotischen Formen neu um einen kleinen Kreuzgang gebaut. Hier liegt der Domschatz.']}},()=>{
      const c=box(23,39.6,34,52.4),fs=sides(c);for(const f of fs){const w=f.long,at=[.2,.5,.8].map(t=>w*t);wall(f,-1,12.6,[...lights(f,at,5.6,2.3,5.6,{n:2,rows:5}),...lights(f,at,1.2,1.1,2,{kind:'segment'})]);k.using({ink:PALE,kind:PLAIN,loose:true},()=>{ab.block(f,-.2,w+.2,12.2,12.8,.4);for(const t of [.02,.35,.65,.98])ab.block(f,w*t-.4,w*t+.4,-1,12.6,.7);for(const u of at)for(const s of [-1,1])k.beam(spot(f,u+s*1.8,.3,10.4),spot(f,u,.3,14.6),.25,.3)});for(const t of [.02,.35,.65])pin(...f.at(w*t,.4),12.6,.4,1,2.6)}
      const q=(u,v,y)=>P(D(u,v),y),a=c.map(p=>P(p,12.7)),r=[q(31.3,41,20.4),q(31.3,45.4,20.4)];slab([a[0],a[1],r[1]]);slab([a[1],a[2],r[0],r[1]]);slab([a[2],a[3],r[0]]);slab([a[3],a[0],r[1],r[0]]);ab.tip(...r[1].map((v,i)=>i===1?v+.3:v),1.2,IRON)
      for(const [u0,u1,v0,v1] of [[9.6,20.6,30,45],[20.6,35,25.2,34]]){const b=box(u0,u1,v0,v1),y=u0<10?8.6:7;for(const f of sides(b)){const n=Math.max(1,Math.round(f.long/3.4));wall(f,-1,y,lights(f,ab.bays(.4,f.long-.4,n),1.4,1.7,4.4,{n:2}));k.using({ink:PALE,kind:PLAIN,loose:true},()=>ab.block(f,-.1,f.long+.1,y-.2,y+.5,.25))}k.using({ink:LEAD,kind:PLAIN,loose:true},()=>k.lid(b,y+.1))}
      const [x,z]=D(20.8,43.8);k.using({ink:STONE,kind:ASHLAR},()=>k.cone(x,z,1.5,1.5,-1,14.4,8));ab.needle(x,z,[[1.7,14.4],[.05,18.6]])
    })
    k.using({item:{name:['Presbytery','Pfarrhaus'],text:['House of the priests in the garden on the Seine.','Haus der Priester im Garten an der Seine.']}},()=>{
      const row=f=>[...lights(f,ab.bays(1,f.long-1,Math.round(f.long/3)),1.2,1.2,2.4,{kind:'rect',rows:3}),...lights(f,ab.bays(1,f.long-1,Math.round(f.long/3)),5.2,1.2,2.3,{kind:'rect',rows:3})],h=house(box(-44.6,-31.8,37.4,46),{e:9.4,r:16.2,y0:-1,ends:['gable','gable'],ops:[row,row,row,row],plate:null,roof:{kind:SLATE,ink:'#6a727b'}}),g=house(box(-44.2,-32.2,48.2,53.4),{e:9.2,r:14.8,y0:-1,ends:['gable','gable'],ops:[row,,row],plate:null,roof:{kind:SLATE,ink:'#6a727b'}})
      house(box(-41,-35.6,45.6,48.6),{e:9.2,r:12,y0:-1,ends:['open','open'],plate:null,roof:{kind:SLATE,ink:'#6a727b'}});for(const f of [h.f[2],g.f[0]])for(const c of [3.2,8.6])dormer(f,c,9.9,y=>(y-9.4)*.63,{w:1.4,h:1.5,kind:'gable',ink:PALE,n:2});for(const [u,v] of [[-44,41.7],[-32.4,41.7],[-43.6,50.8],[-32.8,50.8]]){const [x,z]=D(u,v);chimney(x,z,12,18.4,{turn})}
    })
  })
  k.using({item:{name:['Paris','Paris'],text:['Houses, streets, quays and trees of today around the cathedral on the Île de la Cité.','Häuser, Straßen, Kais und Bäume von heute rings um die Kathedrale auf der Île de la Cité.']}},()=>drawTown(k,town,{y:0,sea:water,ground:'#b3ab99',street:'#8b8780',tree,trees:420,walls:['#dcd0b6','#d2c5a8','#e2d8c2','#cdbf9f','#d9ccb0','#c9b896'],roofs:[['#6f7780',SLATE],['#7c848c',SLATE],['#5f666e',SLATE]],flat:[['#7b838b',SLATE],['#6d757d',SLATE],['#888f95',SLATE]]}))
  // The streets on the bridges get arches of stone below them.
  k.using({ink:'#b9ae98',kind:ASHLAR,loose:true},()=>{for(const [w,line] of town.streets)for(let i=1;i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(w<6||l<8||Math.min(Math.hypot(...a),Math.hypot(...b))>520)continue
    const n=Math.ceil(l/4),on=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],wet=Array.from({length:n+1},(_,j)=>!town.dry(...on(j/n)));let from=-1
    for(let j=0;j<=n+1;j++){if(wet[j]&&from<0)from=j;if(from<0||wet[j]&&j<=n)continue
      const p=on(from/n),q=on((j-1)/n),long=Math.hypot(q[0]-p[0],q[1]-p[1]);from=-1;if(long<14)continue
      const spans=Math.max(1,Math.round(long/24)),e=long/spans,f=F(p,q),ring=[[0,-.05],[0,water-1]];for(let g=0;g<spans;g++){ring.push([g*e+1.2,water-1]);for(let h=0;h<=8;h++){const t=Math.PI*(1-h/8);ring.push([(g+.5)*e+(e/2-1.2)*Math.cos(t),water+1+(-water-2.4)*Math.sin(t)])}ring.push([(g+1)*e-1.2,water-1])}ring.push([long,water-1],[long,-.05])
      k.plate({x:p[0],z:p[1],ux:f.d[0],uz:f.d[1]},ring,[],w+1.6);for(const s of [-1,1]){const o=s*(w/2+.6);k.solid([f.at(0,o-.18),f.at(long,o-.18),f.at(long,o+.18),f.at(0,o+.18)],-.1,.95)}}
  }})
  for(let i=0;i<60;i++){const [x,z]=D(-76-roll()*46,(roll()-.5)*54);person(x,z,roll()*360,{coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#b9a06a'][i%6]})}
}

export const castle={
  id:'notredame',name:['Notre-Dame de Paris','Notre-Dame de Paris'],place:['Paris, France','Paris, Frankreich'],spot:[2.34991,48.85297],zero:34,dem:'notredame',usual:2026,seed:77,reach:150,sea:{y:water,ink:'#5d6f63'},fade:[560,860],fields:0,farthest:700,shade:[0,0,320],
  soil:{uGrass:'#8c8b83',uDry:'#96938a',uSoil:'#85827a',uRock:'#7f7a72',uTree:'#435a2c'},sun:[222,40],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[
    [1750,['Before the Revolution','Vor der Revolution'],['With the first spire and the old kings on the west front.','Mit dem ersten Dachreiter und den alten Königen an der Westfassade.']],
    [1840,['Without spire and kings','Ohne Dachreiter und Könige'],['The cathedral of Victor Hugo, whose novel of 1831 stirred the call for its repair.','Die Kathedrale zur Zeit Victor Hugos, dessen Roman von 1831 den Ruf nach ihrer Rettung laut werden ließ.']],
    [2020,['After the fire','Nach dem Brand'],['Roof and spire are gone since 15 April 2019. Scaffolds and covers are left out here.','Dach und Dachreiter fehlen seit dem 15. April 2019. Gerüste und Schutzdächer sind hier weggelassen.']],
    [2026,['Today','Heute'],['Built again as it was before the fire.','Wieder aufgebaut, wie sie vor dem Brand war.']]
  ],
  home:[[-8,30,4],222,13,205],cover:[[-10,34,4],228,14,190],mini:{view:[[0,34,0],205,24,330],foot:-1},
  sights:[
    [['West front','Westfassade'],[-66,33,-32],245.6,5,108],
    [['Portals and Gallery of Kings','Portale und Königsgalerie'],[-66,13,-32],238,3,44],
    [['Chimeras and towers','Chimären und Türme'],[-62,52,-26],232,12,52],
    [['Flying buttresses of the nave','Strebebögen des Langhauses'],[-30,22,-2],172,24,74],
    [['Rose of the south transept','Südrose'],[-6,24,18],155,8,66],
    [['Apse and garden','Apsis und Garten'],[38,22,18],100,20,105],
    [['Spire and statues','Dachreiter und Statuen'],[3,60,-2],128,12,74],
    [['Vaults after the fire','Gewölbe nach dem Brand'],[0,34,-2],150,42,120,2020],
    [['Île de la Cité and the Seine','Île de la Cité und Seine'],[0,10,-10],140,34,460]
  ],cuts:[],
  story:[
    ['Bishop Maurice de Sully began the cathedral in 1163. The choir stood by 1182, the nave and the west front followed, and by 1250 the towers were built as far as they ever went. The transepts then received their great roses, and chapels closed the gaps between the buttresses.','Bischof Maurice de Sully begann die Kathedrale 1163. Der Chor stand 1182, Langhaus und Westfassade folgten, und bis 1250 waren die Türme so weit, wie sie je kommen sollten. Danach erhielten die Querhäuser ihre großen Rosen, und Kapellen füllten die Lücken zwischen den Strebepfeilern.'],
    ['In the Revolution the kings of the west front lost their heads. Workers found many of the heads in 1977 below a street of the 9th arrondissement; they are now in the Musée de Cluny. When Napoleon was crowned here in 1804, porches of wood, cardboard and stucco hid a worn building.','In der Revolution verloren die Könige der Westfassade ihre Köpfe. Arbeiter fanden viele davon 1977 unter einer Straße im 9. Arrondissement; heute sind sie im Musée de Cluny. Als Napoleon hier 1804 gekrönt wurde, verbargen Vorbauten aus Holz, Pappe und Stuck ein verfallenes Gebäude.'],
    ['Victor Hugo’s novel of 1831 made the cathedral famous and its decay a scandal. Lassus and Viollet-le-Duc restored it from the 1840s on. They gave it back its kings and a spire, and added chimeras that the Middle Ages had never known.','Victor Hugos Roman von 1831 machte die Kathedrale berühmt und ihren Verfall zum Skandal. Lassus und Viollet-le-Duc stellten sie ab den 1840er Jahren wieder her. Sie gaben ihr Könige und einen Dachreiter zurück und fügten Chimären hinzu, die das Mittelalter nie gekannt hatte.'],
    ['On 15 April 2019 the roof caught fire, and the spire fell through the vault. Towers, walls, roses and most of the vaults held. Five years of work brought back the oak frame, the lead and the spire. Visitors returned on 8 December 2024.','Am 15. April 2019 brannte der Dachstuhl, und der Dachreiter stürzte durch das Gewölbe. Türme, Mauern, Rosen und die meisten Gewölbe hielten. Fünf Jahre Arbeit brachten Eichendach, Blei und Dachreiter zurück. Seit dem 8. Dezember 2024 ist die Kathedrale wieder für Besucher geöffnet.']
  ],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[
    ['Notre-Dame de Paris: the building in numbers','https://notredamedeparis.fr/en/?p=3424'],
    ['Notre-Dame de Paris: history of the building','https://notredamedeparis.fr/en/?p=3423'],
    ['Notre-Dame de Paris: the 19th century','https://www.notredamedeparis.fr/en/?p=3421'],
    ['Notre-Dame de Paris: treasury and sacristy','https://www.notredamedeparis.fr/en/?p=3471'],
    ['Ville de Paris: the spire in pictures','https://www.paris.fr/pages/l-histoire-en-images-de-la-fleche-de-notre-dame-6716'],
    ['Ville de Paris: the towers','https://www.paris.fr/pages/a-chacun-sa-tour-notre-dame-de-paris-33196'],
    ['Ville de Paris: the kings without heads','https://www.paris.fr/pages/notre-dame-de-paris-des-rois-sans-tete-a-philippe-petit-une-histoire-qui-donne-le-tournis-29389'],
    ['Ministère de la Culture: the spire returns','https://www.culture.gouv.fr/fr/actualites/special-notre-dame-de-paris-4-6-le-jour-ou-la-cathedrale-a-retrouve-sa-fleche'],
    ['Ministère de la Culture: the sixteen statues','https://www.culture.gouv.fr/regions/drac-ile-de-france/Actualites/actualite-a-la-une/Les-16-statues-de-la-fleche-de-Notre-Dame-de-Paris-enfin-reunies'],
    ['Gouvernement: the reopening','https://www.info.gouv.fr/actualite/la-reouverture-historique-de-notre-dame-de-paris'],
    ['IGN: LiDAR HD and BD ORTHO','https://geoservices.ign.fr/'],
    ['OpenStreetMap','https://www.openstreetmap.org/copyright']
  ],
  about:['Walls, piers, buttresses and towers stand where the laser survey of the French mapping agency IGN has them, with its heights. Roof and spire follow the published sizes, as the survey was flown while they were missing. Windows, roses, portals, galleries, pinnacles and figures were drawn by scale from photographs; the reliefs are simplified, and faces and small ornament are left out. The first spire and the cathedral without figures follow old views and are estimated in detail. The vaults after the fire show only the hole at the crossing. The inside is not drawn. The city around is that of today in every year: outlines of the houses from OpenStreetMap, their fronts made up.','Mauern, Pfeiler, Strebewerk und Türme stehen dort, wo die Laservermessung des französischen Kartendienstes IGN sie zeigt, mit deren Höhen. Dach und Dachreiter folgen den veröffentlichten Maßen, denn bei der Vermessung fehlten sie. Fenster, Rosen, Portale, Galerien, Fialen und Figuren sind maßstäblich nach Fotos gezeichnet; die Reliefs sind vereinfacht, Gesichter und kleiner Schmuck fehlen. Der erste Dachreiter und die Kathedrale ohne Figuren folgen alten Ansichten und sind im Einzelnen geschätzt. Bei den Gewölben nach dem Brand ist nur das Loch in der Vierung gezeigt. Der Innenraum ist nicht gezeichnet. Die Stadt ringsum ist in jedem Jahr die heutige: Umrisse der Häuser von OpenStreetMap, ihre Fassaden erfunden.'],
  land,build
}
