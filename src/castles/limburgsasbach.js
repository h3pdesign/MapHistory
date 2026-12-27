import {inValley} from './valley.js'
import town from './towns/limburgsasbach.js'
import {broken,builder,strip} from './upper.js'
import {CLOTH,PLAIN,PLASTER,RUBBLE,TILES,WOOD,within} from './kit.js'

// The Limburg on the slope of the Limberg near Sasbach. Terraces and walls after the laser survey of Baden-Württemberg and the plan on the board at the castle, stones and gate after photographs.
// Level 0 lies at 180 m above the sea; the courts at 27.5, 40.3 and 45, the Rhine at -6.
const STONE='#85776c',PALE='#a3998a',OAK='#7b6a50'
// Outer faces of the walls, [x, z, top], against the clock: from the upper court round the east and north sides to the cliff above the Rhine.
const RING=[[20.6,1,43.4],[19.3,-6,43.2],[19,-12,45.2],[17.8,-18,45],[16.5,-22,45.6],[13.6,-26.6,45.8],[10.4,-29.6,44],[6.4,-32.4,43.4],[2.4,-35.4,42.2],[-3,-36.6,41.8],[-10,-34.8,41.4],[-17,-33.4,38.8],[-22,-32.4,36],[-28,-31,35],[-33,-30.4,30.8],[-36,-29.4,29.4]]
const CLIFF=[[-36,-29.4,29.4],[-35.6,-22,29.2],[-35.8,-14,28.4],[-33.2,-8,28.4],[-34.2,-3,28.2],[-32.8,4,27.8],[-30,8,28],[-26,14,28.2],[-20.4,20.4,28.8]]
const MIDDLE=[[-14.8,-33.6,41.4],[-13.8,-22,41.4],[-12.8,-13,41.1],[-8.9,-8,40.8],[-5.7,-2,40],[-5.1,6,37.6],[-4.4,15,34.8]]
const SOUTH=[[4.4,37,37.6],[10,35.2,39.6],[15,33.4,43.6],[19,31.4,44.6],[24.6,30.3,41]]
const OWN=[[-40,-34],[-2,-42],[14,-36],[24,-22],[27,0],[34,18],[33,30],[22,37],[4,42],[-8,30],[-24,22],[-40,2]]
function more(k,ground,p){
  const T=builder(k,ground,{stone:STONE,trim:PALE,timber:OAK}),{B:{ruin,lump},u:use,item,loose,block,F,spot,arc}=T,{teeth}=broken(T,{ink:STONE})
  item(['Ring wall and gate','Ringmauer und Pforte'],['The wall of dark volcanic stones is up to two metres thick. A gate with a round arch leads through its eastern side into the middle court.','Die Mauer aus dunklen Vulkansteinen ist bis zu zwei Meter dick. Auf der Ostseite führt eine Pforte mit Rundbogen in den mittleren Hof.'],()=>{
    ruin(RING,{thick:1.9,rough:.6,holes:[[1,2.6,39.8,2.1,3.3,1],[11,2.6,34.4,.5,.9]]});teeth(RING,[[4,.8,2.4,1],[2,3.2,5,.8],[9,1.4,3.6,.7],[12,2,4.4,1.1]],1.9)
    const f=F(RING[1],RING[2]),n=9;loose('#6f6259',PLAIN,()=>{for(let i=0;i<n;i++){const a=Math.PI*i/n+.04,b=Math.PI*(i+1)/n-.04,q=(v,r)=>spot(f,2.6-Math.cos(v)*r,.05,42.05+Math.sin(v)*r);k.quad(q(a,1.07),q(b,1.07),q(b,1.5),q(a,1.5))}})
    loose(OAK,WOOD,()=>{for(const y of [40.6,41])block(f,1.6,3.6,y,y+.13,-.1,-.18)})
    // A short wall inside the north-western corner.
    ruin([[-19,-31,37.4],[-18.4,-26.6,35.8]],{thick:1.6,rough:.6});ruin(CLIFF,{thick:1.5,rough:.35});teeth(CLIFF,[[1,1,3,.6],[5,1,3,.5]],1.5)
  })
  item(['Middle court','Mittlerer Hof'],['A high retaining wall holds the second terrace, where the dwelling houses are thought to have stood.','Eine hohe Stützmauer trägt die zweite Terrasse, auf der vermutlich die Wohnbauten standen.'],()=>{
    ruin(MIDDLE,{thick:1.5,rough:.4});teeth(MIDDLE,[[0,2,5,.6],[1,3,6,.7]],1.5)
    ruin(arc(4.2,-26,1.9,360,0,14).map(([x,z],i)=>[x,z,41.4+(i%3)*.12]),{thick:.5,rough:.1});loose('#241f1b',PLAIN,()=>k.lid(arc(4.2,-26,1.5,360,0,14),41.05))
    // Boards about the castle and a bench.
    loose(OAK,WOOD,()=>{for(const z of [-9.4,-7.8])k.cone(14.6,z,.06,.06,39.9,42,5);block(F([14.4,-14],[14.4,-15.8]),0,1.8,40.5,40.6,.25,-.25)});loose('#dcd8cb',PLAIN,()=>{const g=F([14.52,-7.8],[14.52,-9.4]);block(g,.05,1.55,41,42,.04,-.04)})
  })
  item(['Keep and upper court','Bergfried und oberer Hof'],['The highest terrace carried the keep, with a house beside it. Its stump was destroyed at the end of the Second World War. Thick stubs of wall run up to it, and a cross and a flag stand at the top.','Die höchste Terrasse trug den Bergfried und ein Haus daneben. Sein Stumpf wurde am Ende des Zweiten Weltkriegs zerstört. Dicke Mauerstümpfe laufen darauf zu, oben stehen ein Kreuz und eine Fahne.'],()=>{
    ruin(SOUTH,{thick:2.2,rough:.7});teeth(SOUTH,[[1,2.6,4.8,1],[2,1,3.4,.9]],2.2)
    ruin([[2.6,20,36.8],[4.6,28,38.6],[6.6,35,38.6]],{thick:3,rough:.6});ruin([[7.6,20.4,42.6],[9.8,25.4,43.6],[13.2,32,44.6]],{thick:2.4,rough:.6});ruin([[16.8,27,45.5],[18.4,31,45.6]],{thick:.8,rough:.2})
    const b=[[24.2,20.4],[23.8,25.6],[30,24.9],[30.4,20.8]];use({ink:STONE,kind:RUBBLE},()=>{k.solid(b,34,43.2);k.solid([[24.6,21],[24.4,24.6],[27.6,24.4],[27.8,20.9]],43,44)})
    ruin([[24.6,30.3,40.6],[28.6,28.4,39.4]],{thick:1.4,rough:.5})
    loose('#8a7d6c',WOOD,()=>{k.cone(16.4,30.2,.12,.12,44.6,48.4,6);block(F([15.3,30.2],[17.5,30.2]),0,2.2,47.2,47.42,.1,-.1)});T.flags(13.8,29.4,44.4,6.4,['#e6bf2e','#26231f','#e6bf2e'],20,1.3,3)
  })
  item(['Foundation of a round tower','Grundmauer eines Rundturms'],['A thick curved wall at the northern end of the upper court is what is left of a round tower.','Eine dicke, gebogene Mauer am Nordende des oberen Hofs ist der Rest eines Rundturms.'],()=>ruin(arc(19.6,9.2,4.3,125,-75,13).map(([x,z],i)=>[x,z,46.7+(i%4)*.25]),{thick:1.7,rough:.4}))
  item(['Lower court and way in','Unterer Hof und Zugang'],['The way from the south passed a gate and reached the lowest terrace above the Rhine, with other buildings and a well.','Der Weg von Süden führte durch ein Tor auf die unterste Terrasse über dem Rhein, mit weiteren Gebäuden und einem Brunnen.'],()=>{
    use({ink:STONE,kind:RUBBLE},()=>k.solid([[-2.6,31],[-3.4,34.6],[-.6,35.2],[.4,31.6]],25,32.4));ruin([[-10,38,28.4],[-6.6,43,27.4],[-3,47,26.4]],{thick:.8,rough:.3});ruin(arc(-28,-8.6,1.6,360,0,12).map(([x,z])=>[x,z,28.2]),{thick:.45,rough:.1})
  })
  for(const [x,z,s] of [[-6,-28,.9],[-9,-18,.8],[6,-14,.7],[9,-1,.8],[1,-6,.7],[-24,-24,.8],[-29,-16,.7],[-22,-6,.9],[-26,4,.7],[-17,10,.8],[-14,-2,.7],[-3,22,.6],[10,14,.5],[23,3,.7],[27,12,.8],[30,30,.7],[24,-14,.8],[-19,-38,.7]])p.tree(x,z,s)
  p.person(12.6,-8.6,90,{coat:'#46607a'});p.person(16,22,190,{coat:'#8a3d34'});p.person(17.4,22.6,200,{coat:'#6a7a42'})
}
export const castle=inValley(town,{river:-6},{
  id:'limburgsasbach',name:['Limburg near Sasbach','Limburg bei Sasbach'],place:['Sasbach am Kaiserstuhl, Germany','Sasbach am Kaiserstuhl'],spot:[7.6018,48.1487],zero:180,survey:140,office:'bw',themes:[['7',['Holy Roman Empire','Heiliges Römisches Reich']],['î',['Habsburg Empire','Habsburgerreich']]],
  look:{wall:[PALE,PLASTER],trim:PALE,roof:['#7d5140',TILES],finial:0,loose:true,openings:(k,ground,data)=>{for(const b of data)if(b.foot.some(r=>r.some(([x,z])=>Math.hypot(x,z)<60)))b.skip=true;return []}},
  level:[strip(RING.slice(0,12),1.4,5,36),strip(RING.slice(11),1.4,5,30),strip(MIDDLE.slice(0,5),1.2,4,34),strip(CLIFF,1.2,3,24.6),strip(SOUTH,1.6,4,31)],
  clear:(x,z)=>within(OWN,x,z),mini:{view:[[-4,34,0],250,28,150],foot:4},table:[-3,0,62,250],more,
  about:['The terraces, the ditch and the walls were read from the laser survey of Baden-Württemberg, which looks through the wood to the ground, and compared with the plan on the board at the castle. Stones and the gate follow photographs. Much of the masonry is hidden by ivy, so the exact outline of the wall tops is assumed. In reality trees cover most of the ruin; they are thinned out here.','Terrassen, Graben und Mauern wurden aus der Laservermessung von Baden-Württemberg gelesen, die durch den Wald bis zum Boden sieht, und mit dem Grundriss auf der Tafel an der Burg verglichen. Steine und Pforte folgen Fotos. Vieles ist von Efeu verdeckt, deshalb ist der genaue Verlauf der Mauerkronen angenommen. In Wirklichkeit bedecken Bäume den größten Teil der Ruine, hier sind sie ausgelichtet.'],
  stages:[[2025,['Today','Heute'],['The ruin on its three terraces above the Rhine.','Die Ruine auf ihren drei Terrassen über dem Rhein.']]],
  home:[[-2,36,0],238,26,120],
  sights:[[['Gate','Pforte'],[17,41.6,-8.6],275,14,20],[['Upper court','Oberer Hof'],[16,43,18],200,24,56],[['Middle court','Mittlerer Hof'],[2,40,-16],215,34,56],[['Walls above the Rhine','Mauern über dem Rhein'],[-26,28,-10],262,16,66]],
  story:[
    ['The castle is first recorded between 1215 and 1221 as a possession of the counts of Habsburg. An old tradition that King Rudolf I was born here in 1218 is unconfirmed. It guarded a crossing of the Rhine; the ferry and its toll were among its most important rights.','Die Burg wird zuerst zwischen 1215 und 1221 als Besitz der Grafen von Habsburg genannt. Eine alte Überlieferung, nach der König Rudolf I. 1218 hier geboren wurde, ist unbestätigt. Sie sicherte einen Rheinübergang; Fähre und Zoll gehörten zu ihren wichtigsten Rechten.'],
    ['Towards the end of the 13th century the counts of Freiburg held it and quarrelled with the Habsburgs over it, until their line ended in 1457. In the 16th century it could still be lived in. It was probably destroyed in the Thirty Years’ War or the wars that followed; in 1701 it was called a complete ruin.','Gegen Ende des 13. Jahrhunderts besaßen sie die Grafen von Freiburg, die mit den Habsburgern darum stritten, bis ihre Linie 1457 erlosch. Im 16. Jahrhundert war sie noch bewohnbar. Zerstört wurde sie vermutlich im Dreißigjährigen Krieg oder in den folgenden Feldzügen; 1701 galt sie als völlige Ruine.']],
  sources:[['Alle Burgen: Limburg','https://www.alleburgen.de/bd.php?id=11066']]
})
