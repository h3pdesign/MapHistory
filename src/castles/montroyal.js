import {inValley} from './valley.js'
import town from './towns/montroyal.js'
import {plan} from './towns/traben.js'
import {fortLand,fortress,grevenburgFar,moselle,valleyOf,waterOf} from './traben.js'
import {lids,townOf} from './town.js'
import {props} from './props.js'
import {chance,ruins} from './ruin.js'
import {face} from './facade.js'
import {at,DARK,frame,grow,PAVING,PLASTER,rect,RUBBLE,SLATE,within} from './kit.js'

// The fortress itself is drawn in traben.js. Here: the bend of the river around it, and what is left of it today.
const LAST=1698,near=valleyOf('montroyal'),AROUND=grow(plan.out,30),fort=(x,z)=>within(AROUND,x,z)
// Kröv and Enkirch had their old centres where today's narrow streets are.
const OLD=[[-840,-480,200],[740,-930,250]]
/** Stumps of the walls in today's wood: work, first corner, last corner, height above the ground of today. */
const LEFT=[['town',33,35,2.6],['town',26,28,3.4],['town',20,24,1.8],['town',28,29,2.2],['moonWest',1,3,2],['moonEast',2,4,1.4],['south',7,8,1.2]]
function remains(k,ground,p){
  const r=ruins(k,ground),data=townOf(town),lines=[]
  k.using({item:{name:['Remains of the walls','Reste der Mauern'],text:['In 1698 the French had to blow up their fortress. Stumps of walls, vaults and ditches lie in the wood; they were dug out in the 1930s. Height and course of the stumps are simplified here.','1698 mussten die Franzosen ihre Festung sprengen. Mauerstümpfe, Gewölbe und Gräben liegen im Wald; in den 1930er Jahren wurden sie ausgegraben. Höhe und Verlauf der Stümpfe sind hier vereinfacht.']},ink:'#8b8272',kind:RUBBLE},()=>{for(const [work,from,to,high] of LEFT){
    const ring=plan.works[work];for(let i=from;i<to;i++){
      const f=face(ring[(i+1)%ring.length],ring[i%ring.length]);lines.push([f.at(0),f.at(f.long)])
      for(let s=0;s<f.long-3;){const w=7+Math.abs(chance(s,i))*13,to_=Math.min(f.long,s+w);if(chance(i,s)>-.45)r.line(f.at(s,-.8),f.at(to_,-.8),1.7,(x,z)=>ground(x,z)+high*(.6+.4*chance(Math.round(x/5),Math.round(z/5))),{rag:.7,step:1.8,sink:2});s=to_+1.5}
    }
  }})
  // Mouths of the vaults for stores in the eastern rampart.
  k.using({item:{name:['Casemates','Kasematten'],text:['Seventeen vaulted stores lay in the eastern rampart. Some can be visited on guided tours.','Siebzehn gewölbte Vorratsräume lagen im östlichen Wall. Einige sind bei Führungen zu sehen.']}},()=>{
    const ring=plan.works.town,f=face(ring[20],ring[19])
    for(let i=0;i<4;i++){
      const g=frame(...f.at(f.long/2+(i-1.5)*9,-17),f.turn+180),spot=(a,o,y)=>{const [x,z]=at(g,a,o);return [x,y,z]},y=ground(g.x,g.z)
      k.using({ink:'#a59a86',kind:RUBBLE},()=>k.solid(rect(g,9.1,3),y-1.5,y+3.2+(i%2)*.4))
      k.using({ink:'#64753f',kind:PLASTER},()=>k.solid(rect(frame(...at(g,0,-5),g.turn),9.1,7.4),y-1.5,y+3.1+(i%2)*.4))
      k.using({ink:'#241f1b',kind:DARK,loose:true},()=>k.polygon([[-1.5,0],[1.5,0],...Array.from({length:9},(_,j)=>[Math.cos(j/8*Math.PI)*1.5,1.2+Math.sin(j/8*Math.PI)*1.5])].map(([a,b])=>spot(a,1.53,y+b))))
    }
  })
  k.using({ink:'#77736e',kind:PAVING,loose:true},()=>{for(const [w,line] of data.streets)for(let i=1;i<line.length;i++){
    const f=face(line[i-1],line[i]),n=Math.ceil(f.long/8);if(f.long<.3)continue
    for(let j=0;j<n;j++){const q=[[j/n,-w/2],[j/n,w/2],[(j+1)/n,w/2],[(j+1)/n,-w/2]].map(([t,o])=>f.at(f.long*t,o));if(q.some(c=>fort(...c)))k.quad(...q.map(([x,z])=>[x,ground(x,z)+.3,z]))}
  }})
  const houses=data.houses.filter(h=>fort(...h.rings[0][0]))
  for(const {rings:[a]} of houses)if(a.length===4){const y=Math.min(...a.map(q=>ground(...q)));k.using({ink:'#d8d0c0',kind:PLASTER,loose:true},()=>k.solid(a,y-1,y+3));const f=face(a[0],a[1]),g=face(a[1],a[2]),l=Math.max(f.long,g.long),w=Math.min(f.long,g.long),m=[(a[0][0]+a[2][0])/2,(a[0][1]+a[2][1])/2];k.using({ink:'#4a4d55',kind:SLATE,loose:true},()=>k.roof({...(f.long>g.long?f:g).frame(0),x:m[0],z:m[1]},l,w,y+3,w*.4,{gable:['#d8d0c0',PLASTER]}))}
  // The wood: conifers planted in the 1950s between older oaks and beeches, thinner where the walls lie open.
  const roads=data.streets.flatMap(([,line])=>line.slice(1).map((b,i)=>[line[i],b])).filter(s=>s.some(q=>fort(...q))),off=(segments,x,z)=>Math.min(1e9,...segments.map(([[ax,az],[bx,bz]])=>{const ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));return Math.hypot(ax+ex*t-x,az+ez*t-z)}))
  for(let x=-330,n=0;x<310;x+=11)for(let z=-690;z<430;z+=11,n++){
    const a=x+chance(x,z)*5,b=z+chance(z,x)*5;if(!fort(a,b)||off(roads,a,b)<8||off(lines,a,b)<9+chance(a,b)*3||houses.some(h=>Math.hypot(h.rings[0][0][0]-a,h.rings[0][0][1]-b)<22)||a<-90&&a>-200&&b>-65&&b<5||a>60&&a<116&&b>-130&&b<-84)continue
    const fir=chance(Math.round(x/60),Math.round(z/60))>-.1,h=13+Math.abs(chance(n,z))*9
    p.tree(a,b,{kind:fir?'spruce':'crown',h,ink:fir?['#2f4a2c','#385434','#2b4328'][n%3]:['#4d6635','#5c7340','#435b2f'][n%3]})
  }
}
export const castle=inValley(town,{river:waterOf('montroyal'),old:{until:LAST,house:(x,z)=>OLD.some(([a,b,r])=>Math.hypot(x-a,z-b)<r),wood:(x,z)=>!(x>-560&&x<600)}},{
  id:'montroyal',dem:'montroyal',name:['Mont Royal Fortress','Festung Mont Royal'],place:['Germany','Deutschland'],spot:[7.11556,49.97425],zero:286,
  near:0,clear:fort,usual:1697,seed:5,reach:420,grid:{step:5,till:3300},farthest:3800,haze:.00006,lands:[LAST],cuts:[],
  air:['#7fa8d2','#dbe4e8'],sun:[215,42],soil:{uGrass:'#64753f',uDry:'#858350',uSoil:'#8a7a5f',uRock:'#7f766a',uTree:'#3f5631',uPath:'#beb3a0',uWater:'#56685f'},
  themes:[['8',['France under Louis XIV','Frankreich unter Ludwig XIV.']],['g',['History of Germany','Geschichte Deutschlands']]],
  mini:{view:[[0,0,-130],200,38,1500],foot:-40},table:[0,-130,640,200],
  land:(x,z,natural,year)=>fortLand(x,z,near(x,z,natural),year<=LAST),
  build(k,ground){
    const p=props(k,ground)
    moselle(k,'montroyal',lids(k));grevenburgFar(k)
    k.using({span:[1687,LAST]},()=>fortress(k,(x,z)=>ground(x,z,1697),p))
    k.using({span:[LAST+1,1e4]},()=>remains(k,(x,z)=>ground(x,z,2025),p))
  },
  about:['The ground, the river and the towns of today come from official surveys and OpenStreetMap. Walls, ditches, outworks, streets and barracks of the fortress were traced from a French plan of about 1695 and fitted to the ditches that can still be measured. Heights of the walls, gates, church, façades and the number of houses are reconstructed. Which houses the old villages had is a guess, and the towns appear as simple outlines.','Gelände, Fluss und heutige Orte stammen aus amtlichen Vermessungen und OpenStreetMap. Mauern, Gräben, Außenwerke, Straßen und Kasernen der Festung sind nach einem französischen Plan von etwa 1695 gezeichnet und an die Gräben angepasst, die sich noch messen lassen. Höhen der Mauern, Tore, Kirche, Fassaden und Zahl der Häuser sind rekonstruiert. Welche Häuser die alten Dörfer hatten, ist geschätzt, und die Orte erscheinen als einfache Umrisse.'],
  stages:[
    [1697,['Fortress of Louis XIV','Festung Ludwigs XIV.'],['The finished fortress shortly before the peace of Ryswick, with its town, barracks and camp, after a French plan of about 1695.','Die fertige Festung kurz vor dem Frieden von Rijswijk, mit Stadt, Kasernen und Lager, nach einem französischen Plan von etwa 1695.']],
    [2025,['Today','Heute'],['A wood covers the ruins. Ditches, heaps of rubble and some vaults are left, and a road runs through the former town.','Wald bedeckt die Ruinen. Geblieben sind Gräben, Schutthügel und einige Gewölbe, und eine Straße führt durch die einstige Stadt.']]
  ],
  home:[[0,0,-80],205,30,760],
  sights:[
    [['South front','Südfront'],[0,0,80],190,18,420],
    [['Church and parade ground','Kirche und Paradeplatz'],[0,4,-200],235,16,150],
    [['Inner gate and barracks','Inneres Tor und Kasernen'],[-66,2,-400],10,14,150],
    [['Bend of the Moselle','Moselschleife'],[0,-60,300],0,38,2900],
    [['Grevenburg in the distance','Grevenburg in der Ferne'],[0,10,150],6,9,520],
    [['Vaults in the eastern rampart, today','Gewölbe im östlichen Wall, heute'],[112,-2,-107],262,12,33,2025],
    [['From above, like the old plan','Von oben, wie der alte Plan'],[0,0,-120],180,86,1450]
  ],
  story:[
    ['In 1687 Louis XIV ordered a new fortress on the plateau above Traben, where the Moselle flows around three sides of the hill. His engineer Vauban planned it, and Thomas de Choisy led the work. From here France meant to hold the Moselle and threaten the Rhineland.','1687 befahl Ludwig XIV. eine neue Festung auf der Hochfläche über Traben, die die Mosel auf drei Seiten umfließt. Sein Ingenieur Vauban plante sie, Thomas de Choisy leitete den Bau. Von hier aus wollte Frankreich die Mosel halten und das Rheinland bedrohen.'],
    ['Behind the ramparts lay a town on a grid of streets, with a church, a palace for the governor and barracks for about 4,500 soldiers. A walled camp to the north could take in an army of 12,000 men and 3,000 horses.','Hinter den Wällen lag eine Stadt mit rechtwinkligen Straßen, einer Kirche, einem Palast für den Gouverneur und Kasernen für etwa 4.500 Soldaten. Ein befestigtes Lager im Norden konnte ein Heer von 12.000 Mann und 3.000 Pferden aufnehmen.'],
    ['The fortress was never attacked. In the peace of Ryswick of 1697 France had to give it up, and in the first half of 1698 its own soldiers blew it up. In the 1930s the buried walls were dug out.','Angegriffen wurde die Festung nie. Im Frieden von Rijswijk musste Frankreich sie 1697 aufgeben, und in der ersten Hälfte des Jahres 1698 sprengten die eigenen Soldaten sie. In den 1930er Jahren grub man die verschütteten Mauern aus.']
  ],
  sources:[
    ['Réseau des sites majeurs de Vauban: Mont-Royal','https://sites-vauban.org/sites/default/files/sites-vauban/Mont-Royal.pdf'],
    ['KuLaDig: Festung Mont Royal','https://www.kuladig.de/Objektansicht/Drucken/KLD-354037'],
    ['Traben-Trarbach: Fortress Mont Royal','https://www.traben-trarbach.de/en/fortress-mont-royal.html'],
    ['Plan of Mont Royal, about 1695','https://commons.wikimedia.org/wiki/File:Karte_der_Festung_Mont_Royal_(um_1695).tif'],
    ['GeoBasis-DE / LVermGeoRP, dl-de/by-2-0, changed','https://lvermgeo.rlp.de/'],
    ['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']
  ]
})
