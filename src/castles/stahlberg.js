import {inValley} from './valley.js'
import town from './towns/stahlberg.js'
import {builder} from './upper.js'
import {LEAVES,PLAIN,RUBBLE} from './kit.js'
import {drum,side} from './facade.js'

// Places and heights of the walls are read from the laser survey of the state, stonework and openings after photographs. Level 0 is the lower yard, 214 m above the sea.
const STONE='#a7a192',PALE='#bdb7a8',DARK='#8c806d',GRASS='#87935a',TOWER=[-31.2,-17.2,5.35],rad=v=>v/57.2958
// The outer wall, seen from outside from left to right: [x, z, top].
const NORTH=[[17.6,-.8,4.7],[12.6,-8.5,1.3],[9.6,-11.4,.8],[0,-14.4,.3],[-5.4,-15.8,.8],[-13,-17.7,2.1],[-20,-19.3,2.8],[-25.6,-24.9,3.6],[-30,-29.2,4.2]],SHIELD=[[-30,-29.2,4.2],[-37.8,-23.9,4.1],[-40.3,-18.8,2.5],[-37.6,-12.8,3.5],[-35.6,-10.6,3.7]],SOUTH=[[-35.6,-10.6,3.7],[-28.6,-2.6,3.5],[-24,3.6,2.6],[-20.3,9,3],[-15.4,16.4,2.8],[-13.2,20,1.7],[-10.6,21.8,1.1],[-3.5,27.3,.7],[.2,30.6,1]]
const HOUSE=[[.2,30.6,5.8],[.6,35.4,5.7],[5.6,39.7,5.9],[8.6,37.8,6.2],[14.4,39.6,8.7],[22.4,44.2,9.2]],COURT=[[41.6,22.4,7.6],[33.6,15,6.2],[27,8.9,6.2],[20.8,3.1,6.3],[13.2,10.3,6.7]]
function more(k,ground,p){
  const B=builder(k,ground,{stone:STONE}),{u:use,item,loose,block,F,spot}=B,W=B.B,rub={ink:STONE,kind:RUBBLE},grass=(path,thick)=>loose(GRASS,LEAVES,()=>{for(let i=1;i<path.length;i++){const [a,b,h]=path[i-1],[c,d,t]=path[i],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/1.1)),f=F([a,b],[c,d]);for(let j=0;j<n;j++){const s=Math.sin(i*7.3+j*12.9)*43758.5,r=s-Math.floor(s);if(r<.55){const u=f.long*(j+.2)/n,y=h+(t-h)*(j+.5)/n;block(f,u,u+f.long/n*(.5+r),y-.12,y+.1+r*.2,-.12,-thick+.15)}}}})
  const wall=(path,o)=>{W.ruin(path,{thick:1.2,rough:.28,...o});grass(path,o?.thick??1.2)}

  item(['Round tower','Runder Bergfried'],['The keep stands on the rock close behind the shield wall and the gate. It is about eleven metres thick and still more than twenty metres high. Its entrance lies high above the yard, so that it could only be reached by a ladder or a wooden bridge.','Der Bergfried steht auf dem Fels dicht hinter Schildmauer und Tor. Er misst rund elf Meter im Durchmesser und ist noch über zwanzig Meter hoch. Der Eingang liegt weit über dem Hof und war nur über eine Leiter oder eine Holzbrücke zu erreichen.'],()=>{
    const [x,z,r]=TOWER,flats=[[128,1.6]],ring=(n,R)=>Array.from({length:n},(_,i)=>{const a=rad(i*360/n);return [x+Math.sin(a)*R,z-Math.cos(a)*R]}),f=side(x,z,r,128,1.6),holes=[]
    // Putlog holes in rows, as they show on every side.
    use(rub,()=>k.solid(drum(x,z,r,flats,44),-6,15,{openings:[[f.at(.8),8.7,'round',1.15,2.5,1.1,'dark']]}));loose('#3b342b',PLAIN,()=>{for(const y of [.8,3.4,6,8.7,11.4,14])for(let i=0;i<9;i++){const b=i*40+y*13,q=side(x,z,r,b,.3);if(Math.abs(((b-128)%360+540)%360-180)>14)block(q,.06,.24,y+Math.sin(i*3+y)*.25,y+.2+Math.sin(i*3+y)*.25,.02)}});loose(PALE,PLAIN,()=>B.m.arch(f,.8,10.62,10.62,.6,.3,.05,9))
    const n=36,o=ring(n,r);for(let i=0;i<n;i++){const a=o[(i+1)%n],b=o[i],g=F(a,b),h=19.15+Math.sin(i*2.1)*.1+(i%5===0?-.18:0);use(rub,()=>W.lump(g,-.02,g.long+.02,14.9,h,0,-2.35))}
    loose('#7f8560',LEAVES,()=>k.lid(ring(24,r-2).reverse(),15.05));use({ink:'#8d867a',kind:RUBBLE},()=>{for(let i=0;i<14;i++){const b=i*25.7,q=side(x,z,r-.25,b,1.6),y=ground(...q.at(.8,.6));W.lump(q,0,1.7,y-2,y+.5+(i*7%5)*.22,.75+(i%3)*.25,-.6)}})
  })
  item(['Shield wall and gate','Schildmauer und Tor'],['The castle turns its narrow side towards the mountain. A ditch in the rock and this wall with its gate protected it there.','Zum Berg hin kehrt die Burg ihre schmale Seite. Dort schützten sie ein in den Fels gehauener Graben und diese Mauer mit dem Tor.'],()=>{
    const g=ground(-31.6,-28.2);wall(SHIELD,{thick:1.4,rough:.2,holes:[[0,1.9,g-.1,1.9,2.7,1.4],[0,3.5,1.7,.8,.6,1.4]]});const f=F([-30,-29.2],[-37.8,-23.9]);loose(PALE,PLAIN,()=>{B.m.arch(f,1.9,g+1.65,g+1.65,.96,.32,.05,10)})
    W.ruin([[-36.4,-23.6,1.6],[-34.4,-21.6,1.2]],{thick:.9,rough:.3})
  })
  item(['Curtain wall','Ringmauer'],['The wall follows the ridge in a long, narrow rectangle. It is built of the slate that was broken on the spot. On its inner side, courses of flat stones set slantwise form a herringbone pattern.','Die Mauer folgt dem Bergrücken als langes, schmales Rechteck. Sie besteht aus dem Schiefer, der an Ort und Stelle gebrochen wurde. An der Innenseite bilden schräg gestellte flache Steine ein Fischgrätmuster.'],()=>{
    wall(NORTH);wall(SOUTH);for(const [i,u] of [[1,3.4],[2,5.6],[3,3.6],[4,4]]){const f=F(SOUTH[i],SOUTH[i+1]);const y=SOUTH[i][2]+(SOUTH[i+1][2]-SOUTH[i][2])*u/f.long;use({ink:DARK,kind:RUBBLE},()=>{const b=ground(...f.at(u,1.4))-1.5;W.lump(f,u-.55,u+.55,b,y-3.4,1.5,-.2);W.lump(f,u-.5,u+.5,y-3.6,y-1.1,.8,-.2)})}
    // The wall that shores up the higher part of the yard, and a piece of the outer ward on the slope.
    W.ruin([[-4,6,2.6],[1,10.5,4.3],[5.6,17,4.9],[7.4,24,5],[3,34,5.2]],{thick:.8,rough:.35});W.ruin([[-26.6,33,-8.4],[-21.4,28.4,-5.6],[-15.6,23.4,-2.6]],{thick:.9,rough:.5})
  })
  item(['Walled house','Mauern eines Wohnbaus'],['High walls enclose the southern corner. A house stood here with its back to the curtain wall.','Hohe Mauern umschließen die südliche Ecke. Hier stand ein Wohnbau mit dem Rücken zur Ringmauer.'],()=>{wall(HOUSE,{thick:1.1,rough:.35,holes:[[1,3.2,3.4,.6,1,1.1]]});W.ruin([[.2,30.6,5.6],[4.6,31.6,5.2]].reverse(),{thick:.9,rough:.4})})
  item(['Walled court','Ummauerter Hof'],['Four walls enclose a sunken court on the northern edge. They were secured and rebuilt in part during recent years.','Vier Mauern umgeben einen tiefer gelegenen Hof am Nordrand. Sie wurden in den letzten Jahren gesichert und teilweise neu aufgemauert.'],()=>{
    wall(COURT,{thick:1,rough:.15});W.ruin([[13.2,10.3,6.7],[21,17.7,7.1],[27.6,19.8,5.8],[33.2,15.2,6]],{thick:.9,rough:.2})
  })
  item(['Upper keep','Oberer Turm'],['On the highest rock stands the ruin of an older rectangular tower. When French troops blew up the castle in 1689, half of it fell.','Auf dem höchsten Fels steht die Ruine eines älteren, rechteckigen Turms. Als französische Truppen die Burg 1689 sprengten, stürzte die Hälfte ein.'],()=>{
    const path=[[28.2,35.6,21.4],[31.5,32.3,22.8],[26.2,27.9,22.7],[23.2,31.4,21.2],[22.4,32.6,17.8],[21.8,34,14.6]];use({ink:PALE,kind:RUBBLE},()=>0);W.ruin(path,{thick:1.9,rough:.5,ink:PALE});W.ruin([[26.6,38,14.6],[27.6,36.4,17.6],[28.2,35.6,20.4]],{thick:1.6,rough:.7,ink:PALE});W.ruin([[21.8,34,14.6],[23,37.4,13.8],[26.6,38,14.4]],{thick:1.6,rough:.6,ink:PALE})
    use({ink:'#8f8474',kind:RUBBLE},()=>k.lid([[22.6,33.6],[24,36.8],[27.6,36.4],[30.2,32.3],[26.3,29.2]],16.7))
  })
  item(['Turret on the slope','Türmchen am Hang'],['A small round tower stands alone below the walls, on the side of the brook.','Ein kleiner Rundturm steht allein unterhalb der Mauern, auf der Seite des Bachs.'],()=>{const [x,z]=[46.6,29.6],g=ground(x,z);use(rub,()=>k.solid(drum(x,z,1.75,[],26),g-3,g+5.6));loose(GRASS,LEAVES,()=>k.cone(x,z,1.7,.6,g+5.6,g+5.9,14))})
  // The oaks in the yard.
  for(const [i,[x,z]] of TREES.entries())p.tree(x,z,{h:6.5+(i*5%4)*.9,kind:'round',ink:['#5c7a3a','#668443','#527034'][i%3]})
  for(const [x,z,t,c] of [[-22,-12,120,'#4f6a86'],[-12,10,200,'#8a5a4a'],[-11,11,40,'#5a5f7a'],[14,25,300,'#7a5f86'],[-33.5,-31.6,150,'#4a5f4a']])p.person(x,z,t,{coat:c})
}
const inside=(ring,x,z)=>{let h=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)h=!h}return h},CORE=[...COURT,...NORTH,...SHIELD,...SOUTH,...HOUSE].map(v=>v.slice(0,2)),TREES=[[-19,-10],[-13,-5],[-8,-2],[4,-3],[9,2],[10,11],[10,24],[11,32],[17,24]]
export const castle=inValley(town,{river:-146,vines:260},{
  id:'stahlberg',name:['Stahlberg Castle','Burg Stahlberg'],place:['Steeg near Bacharach, Germany','Steeg bei Bacharach, Deutschland'],spot:[7.7386,50.0573],zero:214,survey:230,office:'rp',park:30,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:'#8c806d',roof:['#585b61',PLAIN],finial:0,loose:true},
  clear:(x,z)=>inside(CORE,x,z)||Math.hypot(x+37,z+36)<16||z<-18-(x+30)*-.18&&z>-34&&x>-34&&x<12||Math.hypot(x-26,z-33)<16||x>-42&&x<0&&z>(x+36)*1.18-10&&z<(x+36)*1.18+8,
  mini:{view:[[0,6,8],20,24,115],foot:-1},table:[2,6,62,20],
  more,
  about:['Plan and heights of walls and ground come from the official laser survey of today. Openings, buttresses and stonework are drawn by hand after photographs from both sides of the valley and from the yard, to about one metre. Trees stand roughly where the survey shows them.','Grundriss und Höhen von Mauern und Gelände stammen aus der amtlichen Laservermessung von heute. Öffnungen, Strebepfeiler und Mauerwerk sind nach Fotografien von beiden Talseiten und aus dem Hof von Hand gezeichnet, auf etwa einen Meter genau. Bäume stehen ungefähr dort, wo die Vermessung sie zeigt.'],
  stages:[[2025,['Today','Heute'],['The ruin as it stands today, in the care of the Rheinischer Verein.','Die Ruine in ihrem heutigen Zustand, betreut vom Rheinischen Verein.']]],
  home:[[0,6,6],28,18,130],
  sights:[[['From the north-east','Von Nordosten'],[2,6,6],35,14,115],[['From the south-west','Von Südwesten'],[-6,5,8],218,10,115],[['Round tower','Runder Bergfried'],[-31,7,-17],152,14,38],[['Gate','Tor'],[-32,0,-27],318,8,26],[['Upper keep','Oberer Turm'],[27,17,33],20,8,40],[['Yard','Hof'],[-6,2,10],150,26,58]],
  story:[
    ['The castle was built in the middle of the 12th century, about 1157, on a spur above the Steeg valley behind Bacharach.','Die Burg entstand in der Mitte des 12. Jahrhunderts, um 1157, auf einem Bergsporn über dem Steeger Tal hinter Bacharach.'],
    ['In 1243 Konrad von Hochstaden, the archbishop of Cologne, gave it as a fief to Otto, the Count Palatine of the Rhine.','1243 gab der Kölner Erzbischof Konrad von Hochstaden sie dem Pfalzgrafen Otto zu Lehen.'],
    ['Spanish troops took it in 1620 and Swedish troops in 1632. By 1669 it was described as an old, dilapidated house, and in 1689 French troops blew it up.','1620 nahmen spanische Truppen sie ein, 1632 schwedische. 1669 galt sie als altes, baufälliges Haus, und 1689 sprengten französische Truppen sie.'],
    ['The ruin was auctioned in 1804. Since 1912 it has belonged to the Rheinischer Verein, a society that preserves monuments.','1804 wurde die Ruine versteigert. Seit 1912 gehört sie dem Rheinischen Verein für Denkmalpflege.']],
  sources:[['Regionalgeschichte.net: Burg Stahlberg','https://www.regionalgeschichte.net/mittelrhein/steeg/kulturdenkmaeler/burg-stahlberg.html']]
})
