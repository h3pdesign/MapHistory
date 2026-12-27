import {inValley} from './valley.js'
import town from './towns/hammerstein.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,LEAVES,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// The ruin of Hammerstein. The survey knows the ground and the hut: walls and towers are drawn by hand after the map, the heights, the aerial picture and photographs from the paths and the valley.
const STONE='#847a6c',BASALT='#55565a',PALE='#a69a88',IVY='#4c6a31',GREEN='#5f7a3c'
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z],TOWER=[-4.2,71.6]
const WEST=[[-4.5,-56.7],[-9.6,-56.1],[-14.3,-54.9],[-18.6,-52.8],[-22.4,-48.9],[-23.3,-45.9],[-23.1,-43.5],[-22.2,-37.9],[-20.1,-32.9],[-17.8,-28.2],[-12.6,-19.3],[-11.8,-14.9],[-7.5,-6.4],[-6.6,-1.3],[-6.6,5.8],[-9.7,14.5],[-9.4,19.8],[-8.5,27.3],[-8.6,34.1],[-9.7,39.4],[-8.7,44],[-3.8,49.9]]
const EAST=[[20.3,-39.9],[25.2,-33.1],[28,-23.8],[29.6,-14.8],[28.9,5.3],[26.2,19.6],[21.9,34]]
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:PALE,roof:'#4d535b',metal:'#3e4247'}),{loose,block}=m,R=roofer(k,m,{ink:'#4d535b',edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:PALE,shade:'#3f3a34',lead:'#777468',ground})
  const ivy=(x,z,r,y0,y1,ink=IVY)=>loose(ink,LEAVES,()=>{k.cone(x,z,r*.8,r,y0,y0+(y1-y0)*.45,8);k.cone(x,z,r,r*.25,y0+(y1-y0)*.45,y1,8)}),bush=(x,z,r,h,ink=GREEN)=>ivy(x,z,r,ground(x,z)-.3,ground(x,z)+h,ink)
  const hang=(f,u0,u1,y0,y1,much,seed)=>S.patches((u,v)=>P(f.at(u0+(u1-u0)*u,.07),y0+(y1-y0)*v),Math.ceil((u1-u0)/.45),Math.ceil((y1-y0)/.45),much,{ink:IVY,kind:LEAVES,seed}),low=(f,u)=>Math.min(ground(...f.at(u,1)),ground(...f.at(u,-1.6)))
  // A wall whose top follows the ground: heights above it, one for each corner.
  const along=(path,tall,own)=>S.ruin(path.map(([x,z],i)=>[x,z,Math.max(ground(x,z),ground(x*.8+2,z))+tall[i%tall.length]]),{thick:1.2,rough:.6,sunk:3,...own})
  const rail=(path,ink='#3f6b57')=>loose(ink,PLAIN,()=>{for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],y=ground(...a),h=ground(...b);for(const t of [.35,.7,1.05])k.beam(P(a,y+t),P(b,h+t),.05);k.beam(P(a,y-.2),P(a,y+1.05),.06);k.beam(P(b,h-.2),P(b,h+1.05),.06)}})

  k.using(story(['Round tower','Rundturm'],['The stump of the southern tower stands outside the ring wall. Blocks of black basalt clad a core of rubble, and one broken spur sticks up from its rim.','Der Stumpf des südlichen Turms steht vor der Ringmauer. Quader aus schwarzem Basalt verkleiden einen Kern aus Bruchstein, und ein abgebrochener Zacken ragt aus dem Rand.']),()=>{
    const [x,z]=TOWER,y=ground(x,z)-.6,ring=arc(x,z,4.5,0,360,20).reverse(),rim=[5.6,5.3,5,4.8,5,5.3,5.5,5.4,5.6,5.8,5.7,5.8,6,6.1,6.6,7.9,7.2,6.2,5.9,5.8]
    S.ruin([...ring,ring[0]].map((c,i)=>[...c,y+rim[i%20]-(i>12&&i<18?.9:.25)]),{thick:1.5,rough:.3,ink:BASALT,sunk:3.5,holes:[[4,.72,y+.5,.95,2.1,true],[12,.72,y+1,.85,1.9,true]]});S.ruin([...ring,ring[0]].map((c,i)=>{const q=[x+(c[0]-x)*.965,z+(c[1]-z)*.965];return [...q,y+rim[i%20]+.15]}),{thick:1.1,rough:.5,ink:'#8d8071',foot:y+rim[3]-1.6,sunk:0})
    for(const i of [4,12]){const f=face(ring[i],ring[i+1]);loose('#2f3133',PLAIN,()=>{for(let u=.4;u<1.1;u+=.16)k.beam(P(f.at(u,-.35),y+.5),P(f.at(u,-.35),y+2.7),.035);for(const t of [1.1,1.8])k.beam(P(f.at(.3,-.35),y+t),P(f.at(1.15,-.35),y+t),.04)})}
    rail([[-9.8,70],[-10.2,73.6],[-8.4,77],[-4.8,78.6],[-.6,77.6],[2,74.8]])
  })
  k.using(story(['Ring wall','Ringmauer'],['The ring wall runs about 120 metres along the narrow ridge. Most of it hides under ivy, and in the west it drops straight to the slope above the Rhine.','Die Ringmauer läuft etwa 120 Meter über den schmalen Rücken. Das meiste verbirgt sich unter Efeu, und im Westen fällt sie steil zum Hang über dem Rhein ab.']),()=>{
    along(WEST.slice(4),[2.2,1.3,1.6,1,1.9,1.2,1.5,.9]);along(EAST,[2.4,1.4,1.8,1.1,1.6]);along([[13.6,60.3],[5.8,63.2],[4,61.7],[-1.8,51.5],[-3.8,49.9]],[1.6,2.2,1.8,1.4],{ink:PALE})
    for(const [path,o] of [[WEST,1],[EAST,7]])for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]);if((i+o)%3===0||f.long<3.5)continue;const y=low(f,f.long/2);hang(f,.1,f.long-.1,y-.6,Math.max(...[0,1].map(t=>ground(...path[i-t])))+1.1,(u,v)=>(.2+v*.9)*Math.min(1,.35+3*Math.min(u,1-u)),i+o)}
    WEST.forEach(([x,z],i)=>{if(i%2&&i>4)ivy(x+.6,z,1.4,ground(x+1,z),ground(x+1,z)+2.6,i%4===1?IVY:GREEN)});EAST.forEach(([x,z],i)=>{if(i%2)ivy(x-.6,z,1.5,ground(x-1,z),ground(x-1,z)+2.8)})
    // Pieces of basalt facing are left low on the western side.
    for(const [i,u0,u1] of [[12,.5,4],[15,1,5.4],[18,.6,4.4]]){const f=face(WEST[i],WEST[i-1]).part(0,Math.hypot(WEST[i][0]-WEST[i-1][0],WEST[i][1]-WEST[i-1][1])),g=face(WEST[i-1],WEST[i]),y=low(g,(u0+u1)/2);k.using({ink:BASALT},()=>S.lump(g,u0,Math.min(u1,f.long-.3),y-2,y+1.3,.16,-.3))}
  })
  k.using(story(['North-western corner','Nordwestecke'],['The pale wall and the pillar of rubble above the Rhine are what is left of the north-western corner. A path leads to a viewpoint beside them.','Die helle Mauer und der Pfeiler aus Bruchstein über dem Rhein sind der Rest der Nordwestecke. Ein Pfad führt zu einem Aussichtspunkt daneben.']),()=>{
    const y=ground(-20,-45);S.ruin([[-22.6,-47.4,y+3.8],[-21.2,-49.8,y+4.2]],{thick:1.7,rough:.6,ink:'#94826f',sunk:4});ivy(-20.8,-48.8,1.3,y+2.4,y+5,GREEN)
    S.ruin([[-20.6,-50.4,y+2],[-18.4,-52.6,y+2.2],[-14.6,-54.6,y+1.6]],{thick:1.3,rough:.5,ink:'#b3a893',sunk:4});along([[-14.3,-54.9],[-9.6,-56.1],[-4.5,-56.7],[3.4,-54.6]],[1.6,1.1,1.4,.8]);rail([[-22.4,-45.6],[-22.6,-42.4],[-21.9,-38.4]],'#33373b')
  })
  const A=[10.4,-45.7],B=[16.9,-37.3],C=[20.3,-39.9],D=[13.8,-48.3]
  k.using(story(['House in the northern ward','Haus in der nördlichen Vorburg'],['The tallest piece of a house in the castle. Basalt blocks reach up to the first floor, slate rubble forms the broken gable. The arch led to the cellar.','Das höchste Stück eines Hauses in der Burg. Basaltquader reichen bis zum ersten Stock, Bruchstein aus Schiefer bildet den zerbrochenen Giebel. Der Bogen führte in den Keller.']),()=>{
    const f=face(A,B),g=low(f,5),b=f.long;S.ruin([[...A,g+2.6],[...f.at(2.2),g+4],[...f.at(4.3),g+6.1],[...f.at(5),g+6.4],[...f.at(7),g+4.9],[...f.at(9.6),g+3.8],[...B,g+3.2]],{thick:1.05,rough:.35,sunk:2.5})
    // The facing of basalt, stepped where it has fallen away, with the openings painted into it.
    k.using({ink:BASALT},()=>{const [x0,x1]=[.1,b-.1],q=(u,y)=>[u-b/2,y],W=f.frame(b/2,.1);k.plate(W,[q(x0,g-2.4),q(x1,g-2.4),q(x1,g+1.7),q(b-1.6,g+1.9),q(b-2.4,g+3.4),q(6.6,g+4.2),q(3.7,g+4.3),q(3,g+3),q(2.2,g+2),q(x0,g+1.7)],[],.16)})
    const dark=(u,y,w,h,round)=>S.door(f.part(0,b,.13),u,y,w/2,h,{ink:'#24211e',edge:'#77736a',round});dark(7.5,g-.1,1.1,1.6,true);dark(5,g+2.5,.62,1.35,true);dark(9.2,g+1.9,.9,1.6,true);loose('#e6e4dc',PLAIN,()=>block(f,6.5,7.1,g+2.9,g+3.3,.24))
    loose('#8d8778',PLAIN,()=>{S.lump(f,1.3,2.9,g+.42,g+.55,1.5,1);for(const u of [1.5,2.7])S.lump(f,u-.1,u+.1,g-.3,g+.44,1.42,1.08)})
    S.ruin([[...B,g+3.2],[18.4,-38.4,g+2.4],[...C,g+1.6]],{thick:.95,rough:.6,sunk:3});S.ruin([[...C,g+1.4],[17,-44.2,g+.9],[...D,g+1.8]],{thick:.95,rough:.6,sunk:3});S.ruin([[...D,g+2],[12,-47,g+3],[...A,g+3]],{thick:.95,rough:.6,sunk:3})
    ivy(...f.at(.8,-1),1.2,g+1.4,g+4.4,GREEN);ivy(18.8,-39.6,1.3,g+.6,g+3.4);ivy(15,-43,1.6,g-1.6,g+1.4,GREEN);hang(face(D,A),.2,3.8,g-1,g+3,()=>.6,3)
  })
  k.using(story(['Wall of the inner castle','Mauer der Kernburg'],['A thick wall of squared basalt with a memorial tablet closes the inner castle, which measured only about 20 by 23 metres. Its age is not known for certain.','Eine dicke Mauer aus Basaltquadern mit einer Gedenktafel schließt die Kernburg ab, die nur etwa 20 mal 23 Meter maß. Ihr Alter ist nicht sicher bekannt.']),()=>{
    const f=face([6.6,27.4],[19,23.6]),b=f.long,g=Math.min(ground(...f.at(b/2,2)),ground(...f.at(2,2)));k.using({ink:BASALT},()=>{S.ruin([[...f.at(0),g+2.6],[...f.at(3.4),g+3.2],[...f.at(4),g+4.5],[...f.at(9),g+4.6],[...f.at(9.7),g+3.2],[...f.at(b),g+2.4]],{thick:2.6,rough:.15,sunk:3,ink:'#66666a'})});loose('#e6e4dc',PLAIN,()=>block(f,5.6,6.9,g+2.7,g+3.6,.08));hang(f,6.8,b-.2,g+.4,g+4.3,(u,v)=>.45+v*.4,13);hang(f,3.8,7,g+3.5,g+4.5,()=>.7,17);ivy(...f.at(10,-1),1.7,g+1.6,g+5)
    // Stumps of the inner castle's other sides.
    along([[19,23.6],[23,14],[23.6,2],[22,-8]],[1.6,.8,1.3,.6],{thick:1.4});along([[22,-8],[12,-10.6],[1,-9]],[.7,1.3,.8],{thick:1.4});along([[1,-9],[-1.6,4],[-1,18],[6.6,27.4]],[.8,1.2,.6,1.8],{thick:1.3})
    for(const [x,z,r,h] of [[22.6,9,1.5,3],[16,-9.4,1.6,2.8],[-.8,11,1.5,2.6],[3,22.6,1.4,2.4]])bush(x,z,r,h,IVY)
  })
  k.using(story(['Wooden hut','Holzhütte'],['A low hut with a slate roof stands on old basalt blocks where the core of the castle was. The von Hammerstein family bought the ruin back in 1893.','Eine niedrige Hütte mit Schieferdach steht auf alten Basaltquadern an der Stelle der Kernburg. Die Familie von Hammerstein kaufte die Ruine 1893 zurück.']),()=>{
    const q=turned([[17.6,4.1],[16.8,11.8],[11,11.1],[11.8,3.5]]),g=Math.min(...q.map(c=>ground(...c)));k.using({ink:'#77746c'},()=>k.solid(q,g-1,g+1.15));k.using({ink:'#5b4a40',kind:WOOD},()=>k.solid(q.map(([x,z])=>[14.3+(x-14.3)*.98,7.6+(z-7.6)*.98]),g+1.1,g+3))
    const c=q.map(([x,z])=>[14.3+(x-14.3)*1.16,7.6+(z-7.6)*1.13]),top=[[14.65,5.8],[14.0,9.4]].map(a=>P(a,g+4.9)),near=(x,z)=>Math.abs(z-5.8)<Math.abs(z-9.4)?top[0]:top[1]
    k.using({ink:'#5b626b',kind:SLATE},()=>c.forEach((a,i)=>{const b=c[(i+1)%4],r=near(...b),s=near(...a),e=P(a,g+2.9),h=P(b,g+2.9);r===s?R.up([e,h,r]):R.up([e,h,r,s])}));loose('#4a3a30',WOOD,()=>k.solid(c,g+2.78,g+2.9))
    const w=front(q,265),L=w.long;loose('#8b867b',PLAIN,()=>S.lump(w,L-2.6,L-1.1,g-.2,g+2.6,.07,-.1));loose('#6d655a',WOOD,()=>S.lump(w,L-2.3,L-1.4,g,g+2.05,.1,-.05));loose('#c8465a',PLAIN,()=>block(w,L-4,L-3.4,g+2,g+2.3,.05));k.using({ink:'#5f666e',kind:SLATE},()=>k.cone(...w.at(L*.42,-1.5),.52,.36,g+3.2,g+6.1,4))
    p.bench?.(9.4,8.6,265)
  })
  k.using(story(['Gate','Tor'],['The way climbs from the valley to a wooden door in an arch, between blocks of basalt on one side and slate rubble on the other.','Der Weg steigt aus dem Tal zu einem hölzernen Tor in einem Bogen, zwischen Basaltquadern auf der einen und Schieferbruchstein auf der anderen Seite.']),()=>{
    const f=face([12.9,49.9],[17.3,52.5]).long?face([17.3,52.5],[12.9,49.9]):null,g=ground(15.1,51.2),b=f.long;S.ruin([[...f.at(-1.4),g+2.6],[...f.at(b/2),g+3.5],[...f.at(b+1.6),g+2.7]],{thick:.9,rough:.2,sunk:3,holes:[]})
    for(const w of [f.part(0,b,.05),face(f.at(b,-.95),f.at(0,-.95))]){S.door(w,b/2,g,1.35,2.75,{ink:'#5a4232',edge:BASALT,round:true});loose('#3f2e24',PLAIN,()=>{for(let i=-4;i<5;i++)block(w,b/2+i*.27-.012,b/2+i*.27+.012,g+.05,g+2.3,.1);block(w,b/2-1.2,b/2+1.2,g+1.3,g+1.42,.12)})}
    along([[21.9,34],[20.4,43],[17.9,52.9]],[1.6,1.9,2.2]);along([[12.4,49.6],[10.2,52.8],[7.6,54.6]],[2.7,2.4,1.2],{ink:BASALT,rough:.15});along([[17.6,52.9],[13.6,60.3]],[1.5,1.2]);ivy(...f.at(-1,-.4),1.3,g+1.6,g+4.2);ivy(...f.at(b+1,-.4),1.4,g+1.6,g+4.4)
  })
  // Scrub and light wood.
  for(const [x,z,h] of [[25,-5,7],[17,-20,8],[8,-22,6.5],[-5,-24,6],[-10,-34,6],[20,-30,7],[-2,-48,7],[8,-52,7.5],[24,24,6.5],[15,36,6],[2,38,5.5],[-4,30,5],[20,17,5.5],[27,10,6],[30,-20,8],[34,-2,8],[33,18,7],[29,28,7],[26,48,6.5],[20,62,6],[8,68,5],[-16,-62,7],[2,-64,8],[16,-58,8],[28,-48,8],[-1,-3,4.6]])p.tree(x,z,{kind:'crown',h,ink:h>6.6?'#4f6d34':'#66803f'})
  for(let i=0;i<150;i++){const t=i*.618%1,z=-62+t*146,x=-(i%2?12:23)-(i*7.7)%19-(z<-24?14:0),r=1.3+(i*.41)%1.5;bush(x,z,r,1.8+(i*.77)%2.4,['#6b7d42','#7d7f4a','#5a7238'][i%3])}
  for(let i=0;i<46;i++){const z=-50+i*.618%1*112,x=(i%2?33:-3+(i*3.7)%22)+(i%2)*(i*2.3)%9-(z>34?4:0);if(Math.hypot(x-14,z-7.6)>8&&Math.hypot(x-15,z-50)>6&&Math.hypot(x-10,z+40)>8&&Math.hypot(x-11,z-29)>5)bush(x,z,1.1+(i*.31)%.9,1.4+(i*.53)%1.7,['#5a7238','#4f6d34','#748a48'][i%3])}
  p.person(8.6,-41.4,40,{coat:'#8a5a4a'});p.person(6,8.6,120,{coat:'#4f6a86'});p.person(7.2,9.2,300,{coat:'#5b6b50'})
}
export const castle=inValley(town,{river:-126.5},{
  id:'hammerstein',name:['Hammerstein Castle','Burg Hammerstein'],place:['Hammerstein, Germany','Hammerstein, Deutschland'],spot:[7.35757,50.47088],zero:180,survey:95,office:'rp',park:95,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{without:[[9,1],[20,1],[20,14],[9,14]],wall:[STONE,RUBBLE],trim:PALE,roof:['#4d535b',SLATE],chimneys:false,finial:0},
  clear:(x,z)=>x>-44&&x<38&&z>-68&&z<88,mini:{view:[[2,8,10],222,24,150],foot:-1},
  soil:{uGrass:'#667640',uDry:'#8b7a56',uSoil:'#87705a',uRock:'#7a7064',uTree:'#4a6033',uPath:'#a2947c',uWater:'#4f6558'},
  more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground,p)),
  about:['The ground comes from the official survey of today, the line of the ring wall from the map. Tower, gate, hut and the house in the northern ward are drawn by hand after photographs, to about one metre. Trees hide much of the ruin from the air: the low walls of the inner castle and the exact place of its thick wall are estimated.','Das Gelände stammt aus der amtlichen Vermessung von heute, der Verlauf der Ringmauer aus der Karte. Turm, Tor, Hütte und das Haus in der nördlichen Vorburg sind von Hand nach Fotografien gezeichnet, auf etwa einen Meter genau. Bäume verdecken aus der Luft viel von der Ruine: Die niedrigen Mauern der Kernburg und die genaue Stelle ihrer dicken Mauer sind geschätzt.'],
  stages:[[2025,['Today','Heute'],['An overgrown ruin above the Rhine, open to walkers.','Eine überwachsene Ruine über dem Rhein, für Wanderer offen.']]],
  home:[[-2,8,24],232,13,125],
  sights:[[['Round tower','Rundturm'],[-4,3,71],196,6,30],[['House in the northern ward','Haus in der nördlichen Vorburg'],[14,13,-41],222,10,26],[['Gate','Tor'],[15,6,51],212,9,20],[['Hut in the inner castle','Hütte in der Kernburg'],[13,16,9],262,14,34],[['Down to the Rhine','Zum Rhein hinab'],[-6,8,10],70,22,150],[['From above','Von oben'],[4,8,8],200,58,150]],
  story:[
    ['The castle is first named in the year 1000. Emperor Henry II besieged it in 1020 because count Otto would not part from his wife Irmgard, whose marriage the church had forbidden.','Die Burg wird im Jahr 1000 zuerst genannt. Kaiser Heinrich II. belagerte sie 1020, weil Graf Otto sich nicht von seiner Frau Irmgard trennen wollte, deren Ehe die Kirche verboten hatte.'],
    ['Emperor Henry IV found shelter here in 1105. The imperial regalia lay in the castle in 1125.','Kaiser Heinrich IV. fand hier 1105 Zuflucht. 1125 lagen die Reichskleinodien auf der Burg.'],
    ['It came to Trier in 1417. After Spanish, Swedish and Lorraine troops had held it, it was broken down in 1654. The barons of Hammerstein bought the ruin back in 1893.','1417 kam sie an Trier. Nachdem spanische, schwedische und lothringische Truppen sie besetzt hatten, wurde sie 1654 geschleift. 1893 kauften die Freiherren von Hammerstein die Ruine zurück.']],
  sources:[['Burgenwelt: Burg Hammerstein','https://www.burgenwelt.org/deutschland/hammerstein/burgenwelt-hammerstein-deutschland.pdf']]
})
