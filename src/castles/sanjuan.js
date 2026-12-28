import {bastions,ccw,curved} from './bastions.js'
import {face} from './facade.js'
import {arc,frame,PAVING,PLAIN,RUBBLE,within} from './kit.js'
import {surveyed} from './survey.js'

// Castillo San Felipe del Morro in San Juan. Walls, terraces and ditches are read from the laser scan of 2018 (USGS, points about half a
// metre apart); gate, lighthouse, vaults and gun ports follow photographs. Level 0 is the sea.
const DECK=42.1,NORTH=35.1,BATTERY=22.9,YARD=16.8,STONE='#b8a07c',TRIM='#c9b796'
const WEST=curved([[-104,55],[-90,39.5],[-98.5,28],[-96,12],[-93,0],[-95,-12],[-98,-16.5],[-95,-22]]),TIP=curved([[-57,-47],[-47,-51.8],[-40,-53],[-36.4,-46.5],[-32,-40]])
const MAIN=[...WEST,...TIP,[-32.5,-38.5],[-25,-27],[-20.5,-25],[-16,-24.6],[.5,-26.5],[8,-30],[33,-10.5],[-5.5,10.5],[-25.5,-7],[-61.5,36],[-42,51],[-57,94],[-80,82],[-94,84.5],[-97,63]]
const NORTHERN=[[-46.5,-52],[-47,-57.5],[-16,-56.5],[-10,-53.5],[10,-53.5],[8.5,-30]]
// Santa Bárbara, from the corner at the northern terrace around the point to its southern end.
const EDGE=[[-47,-52],[-49,-56],[-47.5,-60.5],[-56.5,-74],[-81,-67.7],[-126,-93],[-133,-93.5],[-138,-82],[-140,-68.5],[-129,-56],[-124.5,-51],[-122,-42],[-118,-30],[-117,-20],[-119,-12],[-122.5,-2],[-113,.5],[-111.5,5],[-115,16],[-120,28],[-112,41],[-104,55]]
const COURT=[[-39,-36],[-35.5,-30],[-50,-14],[-56,-6],[-75,16],[-80,27],[-84,26.5],[-82,15],[-78,4],[-77,-11],[-74,-14.5],[-58,-24]],SMALL=[[-84.5,31],[-79.5,31.5],[-76.5,33.5],[-83,41],[-87,45]]
const LOWER=[[-111,-66],[-102,-59],[-90,-54],[-86,-50.5],[-78,-50.5],[-75,-53.5],[-64.5,-56],[-60,-47],[-81,-34.6],[-94,-44],[-98,-42],[-102.5,-46],[-112.5,-62]]
// The outer side of the moat, and the walls of the town to the east and the south.
const MOAT=[[59.9,-9.8],[56.5,.8],[-14.4,34.6],[-18.6,38.8],[-22.7,52.8],[-34,86.7],[-42.5,110.2],[-50.3,115.4],[-82.3,98.3],[-96.2,101.3]]
const EAST=[[35.5,-10.4],[59.9,-9.8],[70.6,-13.8],[92.8,-21.6],[159.7,-14.3],[183.8,23.8]],SOUTH=[[-96.2,101.3],[-91.7,99.9],[-86.7,122.1],[-84.3,131.4],[-86.6,140.4],[-85.2,148.5],[-102,183.9],[-91.5,200.8],[-48.6,256.1]]
const BRIDGE=[[-47,16.8],[-39.4,8.6],[-13.8,33.6],[-18.4,41.6]]
const story=(name,text)=>({item:{name,text}})
// Loose rocks in the sea, from the map: a breakwater around the point and boulders along the shore.
const REEFS=[[[-34,-139],[-27,-147],[-29,-155],[-46,-163],[-92,-166],[-137,-173],[-178,-166],[-214,-142],[-238,-100],[-229,-74],[-218,-82],[-201,-114],[-178,-138],[-150,-148],[-95,-145]],[[-50,-122],[-104,-128],[-146,-129],[-164,-117],[-167,-81],[-164,-54],[-155,-38],[-158,-92],[-152,-106],[-148,-118],[-112,-109],[-71,-108],[-47,-101],[-33,-94],[2,-91],[44,-92],[67,-92],[45,-119],[7,-115]],[[-144,5],[-160,-34],[-151,0],[-141,46],[-132,92],[-143,125],[-150,168],[-118,225],[-92,270],[-74,261],[-110,211],[-133,170],[-121,101],[-130,49]]]

function more(k,ground,p){
  const {m,skin,breast,court,row,ports,flag,shot,gun,box,doorIn,tilted,prism,bridge,retain}=bastions(k,ground,{stone:STONE,trim:TRIM,old:.85,made:RUBBLE}),{block,loose,arch}=m,u=k.using,{roll}=k
  const low=(x,z)=>ground(x,z)-2.5,main=ccw(MAIN)
  const land=[[-97,63],[-94,84.5],[-80,82],[-57,94],[-42,51],[-61.5,36]],curtain=[[-61.5,36],[-25.5,-7]],austria=[[-25.5,-7],[-5.5,10.5],[33,-10.5],[8,-30]]
  u(story(['The castle on the rock','Das Kastell auf dem Fels'],['Work began in 1539. A round tower grew into a fort with six levels, whose guns fired over the entrance of the harbour one above the other. The walls of today are for the most part from the last works, finished about 1790.','Der Bau begann 1539. Aus einem runden Turm wurde eine Festung mit sechs Ebenen, deren Geschütze übereinander auf die Hafeneinfahrt zielten. Die heutigen Mauern stammen größtenteils von den letzten Arbeiten, die um 1790 endeten.']),()=>{
    skin(main,low,DECK,{closed:true,lean:(x,z)=>x<-88&&z<50?.24:z>30||x>-30&&z>-12?.09:.17})
    u({ink:'#a89b85',kind:PAVING},()=>k.lid(main,DECK,[COURT,SMALL].map(r=>ccw(r).reverse())))
    breast([...WEST].reverse().concat([[-97,63]]),DECK,{thick:1.6,high:.7,fall:.1});breast([[8,-30],[.5,-26.5],[-4,-26]],DECK,{thick:1.4,high:.6,fall:.1});breast([[-20.5,-25],[-25,-27],[-32.5,-38.5],...[...TIP].reverse(),[-95,-22]],DECK,{thick:1.8,high:.8,fall:.1})
    // Gun ports high in the seaward walls.
    const g=[[-57,-47],[-95,-22]];ports(...g,36.6,[7,14.5,22,29.5],{w:1.7,h:1.9,lean:.17,top:DECK});ports(...g,37.8,[37.5],{w:.9,h:1.3,lean:.17,top:DECK})
    for(const [a,b,v] of [[[-93.4,-3],[-93.6,2],2],[[-93.8,4],[-95,9],2.5],[[-95.6,11.5],[-97,18],3],[[-97.2,20],[-98,26],3]])ports(a,b,36.4,[v],{w:1.5,h:1.7,lean:.27,top:DECK})
    for(const [x,z,r] of [[-86,-11,3.6],[-87.5,15,4],[-80,-21,3.6]])u({ink:'#b5a68c'},()=>k.solid(arc(x,z,r,22,382,4),DECK-.1,DECK+2.4,{top:['#978b77',PAVING]}))
  })
  u(story(['Land front','Landfront'],['Two bastions and a curtain with a deep dry moat close the castle towards the town. The breastworks are up to six metres thick, against heavy guns. Here the Earl of Cumberland took the castle from the land in 1598.','Zwei Bastionen und eine Kurtine mit tiefem Trockengraben schließen die Burg zur Stadt hin ab. Die Brustwehren sind bis zu sechs Meter dick, gegen schwere Geschütze. Hier nahm der Graf von Cumberland die Burg 1598 von der Landseite ein.']),()=>{
    breast(land,DECK,{thick:5.6,high:1.75,fall:.55,every:[0,5.6,5.6,5.6,5.6]});breast(austria,DECK,{thick:5.2,high:1.75,fall:.55,every:[5.6,5.6,0]});breast(curtain,DECK,{thick:5,high:1.6,fall:.5,every:[[10,36,46]]})
    box(-57.4,92.6,DECK+.7,{r:1.35,high:3,ink:'#a99a80'})
    for(const [a,b,n] of [[[-57,94],[-42,51],6],[[-5.5,10.5],[33,-10.5],5]]){const h=face(a,b);for(let i=1;i<n;i+=2){const [x,z]=h.at(h.long*(i+.5)/n,-7.4);gun(x,z,DECK,Math.atan2(h.n[0],-h.n[1])*57.2958)}}
  })
  u(story(['Gate and bridge','Tor und Brücke'],['A stone bridge leads across the moat to the only gate on the land side. Above it stands the Spanish coat of arms.','Eine Steinbrücke führt über den Graben zum einzigen Tor auf der Landseite. Darüber steht das spanische Wappen.']),()=>{
    bridge([-43.6,14.4],[-16.4,38.4],28,35.6,4.4,[[6,31.2,1.8,3],[11.4,31,3.4,3.7],[17.4,31,3.4,3.7],[23.2,31,3.4,3.7],[29,31.4,2.4,3.2]])
    const f=face([-47.2,18.8],[-40,10.6]),L=f.long,v=L/2;u({ink:'#c0a47c'},()=>k.solid([f.at(0,.5),f.at(L,.5),f.at(L,-6),f.at(0,-6)],30,44.2,{top:['#a89b85',PAVING]}))
    const o=.55;loose('#cdb48b',PLAIN,()=>{for(const s of [-1,1])for(const [a,w] of [[4.2,.55],[2.7,.5]]){block(f,v+s*a-w,v+s*a+w,35.6,36.6,o+.35);block(f,v+s*a-w*.75,v+s*a+w*.75,36.6,41.6,o+.25);block(f,v+s*a-w,v+s*a+w,41.6,42.1,o+.35)}
      block(f,-.1,L+.1,42.1,43.1,o+.35);block(f,-.4,L+.4,43.1,43.5,o+.7);prism(f,[[-.4,43.4],[L+.4,43.4],[v,45.9]],-2,o+.3);prism(f,[[-.8,43.45],[-.4,43.45],[v,45.9],[v,46.35]],-2,o+.8);prism(f,[[L+.4,43.45],[L+.8,43.45],[v,46.35],[v,45.9]],-2,o+.8);arch(f,v,38,38,1.5,.45,o+.2,12);block(f,v-1.9,v-1.5,35.6,38,o+.2);block(f,v+1.5,v+1.9,35.6,38,o+.2)})
    doorIn(f,v,35.6,3,3.9,{o:o+.06,ink:'#33291f'});loose('#d9c7a1',PLAIN,()=>{const [x,z]=f.at(v,o);k.solid(arc(x,z,.8,0,360,12),39.95,41.6);block(f,v-.35,v+.35,41.5,41.9,o+.4)})
  })
  u(story(['Main plaza','Großer Platz'],['The yard for drill lies on the level of the gate. Around it are vaulted rooms for quarters, kitchen, chapel, stores and guns. Ramps and stairs lead up and down from here.','Der Exerzierplatz liegt auf der Ebene des Tores. Rundherum öffnen sich gewölbte Räume für Quartiere, Küche, Kapelle, Vorräte und Geschütze. Rampen und Treppen führen von hier nach oben und unten.']),()=>{
    const a=['round',2,3.3,.8],w=['rect',1,1.5,.5,'dark']
    court(COURT,35.5,DECK,[...row([-39,-36],[-58,-24],5,.05,...a),...row([-58,-24],[-74,-14.5],4,.05,...a),...row([-77,-11],[-78,4],3,.05,...a),...row([-78,4],[-82,15],3,.05,...a),...row([-75,16],[-56,-6],7,.05,...a),...row([-50,-14],[-35.5,-30],5,.05,...a),...row([-75,16],[-56,-6],7,4.3,...w),...row([-50,-14],[-35.5,-30],5,4.3,...w)],'#d8c39a','#b2a48e')
    court(SMALL,35.5,DECK,row([-76.5,33.5],[-83,41],2,.05,...a),'#d3bf98','#b2a48e')
    for(const r of [COURT,SMALL])breast(ccw(r).reverse().map(q=>q),DECK,{thick:.6,high:1,fall:0,closed:true})
    loose(STONE,PLAIN,()=>k.stairs([-57.5,-7.5,35.6],[-66.5,3,DECK],2.2))
    p.well(-66,-9,35.5);p.well(-55,-15,35.5)
  })
  u(story(['Lighthouse','Leuchtturm'],['The first light on El Morro was lit in the 1840s. American guns damaged it in 1898, and the tower of today replaced it in 1908.','Das erste Leuchtfeuer auf El Morro brannte seit den 1840er-Jahren. Amerikanische Geschütze beschädigten es 1898, der heutige Turm ersetzte es 1908.']),()=>{
    const f=frame(-11.5,-22,83),G='#8f9290',W='#eeebe3',ring=s=>[[-s,-s],[s,-s],[s,s],[-s,s]].map(([a,b])=>[f.x+a*f.ux-b*f.uz,f.z+a*f.uz+b*f.ux]),r=ccw(ring(4.3));u({ink:G,kind:PLAIN},()=>{k.solid(ring(5),DECK-8,DECK+.6);k.solid(r,DECK+.5,51.4,{top:[W,PLAIN]})})
    loose(W,PLAIN,()=>{for(let i=0;i<4;i++){const g=face(r[i],r[(i+1)%4]),L=g.long;block(g,-.12,1,DECK+.6,51.4,.12);block(g,L-1,L+.12,DECK+.6,51.4,.12);block(g,-.2,L+.2,DECK+.6,DECK+1.3,.2);block(g,-.2,L+.2,46.5,46.9,.22);block(g,-.4,L+.4,50.3,50.8,.4);block(g,-.6,L+.6,50.8,51.2,.6);k.solid([g.at(-.5,.5),g.at(L+.5,.5),g.at(L+.5,.2),g.at(-.5,.2)],51.2,52.3)
      for(const v of [L*.32,L*.68]){doorIn(g,v,47.4,1,2.2,{ink:'#4b5559',rim:W});doorIn(g,v,43.6,1,2,{ink:'#4b5559',rim:W})}
      const [x,z]=g.at(-.35,.35);k.box(frame(x,z,f.turn),1.1,1.1,51.2,53);k.box(frame(x,z,f.turn),1.4,1.4,53,53.25);k.cone(x,z,.25,.42,53.25,53.6,10);k.cone(x,z,.42,.1,53.6,54,10)}})
    loose('#d8d5cc',PLAIN,()=>k.cone(-11.5,-22,2.4,2.2,51.2,53.2,8));loose('#26292b',PLAIN,()=>{const [x,z]=[-11.5,-22];k.cone(x,z,2.7,2.7,53.2,53.45,16);k.cone(x,z,1.9,1.9,53.4,54.2,8);k.cone(x,z,2.2,1.5,56.4,57.1,8);k.cone(x,z,1.5,.4,57.1,57.9,8);k.cone(x,z,.4,.25,57.9,58.4,8);k.beam([x,58.3,z],[x,59.6,z],.07);for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;k.beam([x+Math.sin(a)*1.8,54,z-Math.cos(a)*1.8],[x+Math.sin(a)*1.8,56.5,z-Math.cos(a)*1.8],.14);const b=(i+1.5)*Math.PI/4;for(const h of [54.1,54.5])k.beam([x+Math.sin(a)*2.65,h,z-Math.cos(a)*2.65],[x+Math.sin(b)*2.65,h,z-Math.cos(b)*2.65],.06)}});loose('#9fb4bb',15,()=>k.cone(-11.5,-22,1.7,1.7,54.2,56.4,8))
    tilted([[-5,-27],[3,-19],[.6,-16.6],[-7,-24]],DECK-1,(x)=>DECK+(x>-2?.1:1.6),{ink:'#a99a80'})
    const pole=(x,z,h,draw)=>flag(x,z,DECK,h,draw)
    pole(-27,-14,10,put=>{for(let i=0;i<7;i++)put(i%2?'#e8e6df':'#a83a3a',0,2.9,i*.24,i*.24+.24);put('#33406f',0,1.2,0,.96,.01)})
    pole(-24.6,-16.4,10,put=>{for(let i=0;i<5;i++)put(i%2?'#e8e6df':'#b03a38',0,2.7,i*.32,i*.32+.32);put('#3f62a3',0,.9,.32,1.28,.01)})
    pole(-29.4,-11.6,10,put=>{put('#ece9e1',0,2.7,0,1.6);for(let i=0;i<9;i++){const a=.2+i*.27;put('#a83a3a',a,a+.24,.12+i*.15,.3+i*.15,.01);put('#a83a3a',a,a+.24,1.32-i*.15,1.5-i*.15,.01)}})
  })
  u(story(['Observation post','Beobachtungsposten'],['A post of concrete from the Second World War, set on the Spanish wall. From here soldiers watched the entrance of the harbour.','Ein Betonposten aus dem Zweiten Weltkrieg, auf die spanische Mauer gesetzt. Von hier aus überwachten Soldaten die Hafeneinfahrt.']),()=>{
    u({ink:'#a7a294',kind:PLAIN},()=>{k.solid(arc(-43.4,-44.6,4.6,22,382,8),DECK-.1,45.2);k.solid(arc(-42.6,-44.2,3,22,382,8),45.1,47)});const f=face([-39,-50],[-49,-45.6]);loose('#2b2723',13,()=>{const [a,b]=[f.at(3.4,-.6),f.at(7.6,-.6)];k.quad([a[0],43.7,a[1]],[b[0],43.7,b[1]],[b[0],44.3,b[1]],[a[0],44.3,a[1]])})
  })
  u(story(['Northern terrace','Nordterrasse'],['The gun deck towards the open Atlantic, seven metres below the top. Its breastwork has openings for heavy guns.','Das Geschützdeck zum offenen Atlantik, sieben Meter unter der obersten Ebene. In der Brustwehr öffnen sich Scharten für schwere Geschütze.']),()=>{
    const path=[...NORTHERN].reverse();skin(path,low,NORTH,{lean:.13});u({ink:'#aa9c84',kind:PAVING},()=>k.lid(ccw([...NORTHERN,[.5,-26.5],[-16,-24.6],[-20.5,-25],[-25,-27],[-32.5,-38.5],[-37,-46]]),NORTH));breast(path,NORTH,{thick:4.4,high:1.9,fall:.6,every:[6,5.6,0,5.6,0]})
    const b=[[10.4,-54],[15,-65],[.5,-66.5],[.5,-54.5]];skin(b,low,24.7,{lean:.1});u({ink:'#a4967e',kind:PAVING},()=>k.lid(ccw(b),24.7));breast(b,24.7,{thick:1.2,high:1,fall:.1})
    tilted([[-9,-38],[-3,-32],[.4,-27],[-3.4,-24.8],[-13,-33]],NORTH-1,(x,z)=>NORTH+Math.max(.1,Math.min(7,(z+38)*.62)),{ink:'#ad9e83'})
    for(const x of [-34,-22.6]){gun(x,-49.6,NORTH,0)}
  })
  u(story(['Santa Bárbara battery','Batterie Santa Bárbara'],['The water battery on the point. It lies low, so that its shot struck ships in the entrance close to the water. In its middle a yard, older than the platform around it, lies six metres deeper.','Die Wasserbatterie auf der Landspitze. Sie liegt tief, damit ihre Kugeln Schiffe in der Einfahrt nahe der Wasserlinie trafen. In ihrer Mitte liegt sechs Meter tiefer ein Hof, der älter ist als die Plattform ringsum.']),()=>{
    skin(EDGE,low,BATTERY,{lean:.15});u({ink:'#a5988a',kind:PAVING},()=>k.lid(ccw([...EDGE.slice(0,-1),[-104,55],...WEST.slice(1),[-57,-47]]),BATTERY,[ccw(LOWER).reverse()]))
    breast(EDGE,BATTERY,{thick:4.6,high:1.75,fall:.5,every:[0,0,5.6,5.6,5.6,0,6,6,6,6,6,6,6,6,6,0,0,6,6,6,0]})
    court(LOWER,YARD,BATTERY,[...row([-60,-47],[-81,-34.6],6,.05,'round',2.2,3.2,1),...row([-90,-54],[-102,-59],2,.05,'round',1.8,2.8,1),...row([-98,-42],[-102.5,-46],1,.05,'round',2,3,1),...row([-75,-53.5],[-64.5,-56],2,.05,'round',1.8,2.8,1)],'#c3ab86','#a89a84')
    tilted([[-109.4,-61],[-104.8,-60],[-105.6,-46.6],[-108.6,-47]],YARD-.5,(x,z)=>YARD+.05+Math.max(0,Math.min(1,(z+61)/14))*6)
    for(const [x,z] of [[-139.6,-68.4],[-122.2,-2.6]])box(x,z,BATTERY+1,{r:1.05,high:2.5,ink:'#ad9d81'})
    u({ink:'#a99c86'},()=>k.solid(arc(-124,-84.6,7,0,360,14),BATTERY-.2,BATTERY+.55,{top:['#948a78',PAVING],holes:[arc(-124,-84.6,4.6,0,360,14)]}));loose('#8f8573',PLAIN,()=>k.cone(-124,-84.6,1,.8,BATTERY,BATTERY+.8,12))
    // The wall that climbs from the battery to the castle at its southern end.
    tilted([[-112.4,41],[-104,55],[-100.4,52.6],[-108,40]],16,(x,z)=>24.6+Math.max(0,Math.min(1,(z-41)/11))*8.4);tilted([[-103,40],[-90.4,38],[-90.4,40.4],[-102.4,53.4]],16,30.4)
    for(const [x,z,b] of [[-121.5,-61,235],[-112.6,-34,255],[-111.8,-15,270],[-107,17,290],[-111,30,290],[-94,-70,28],[-68,-64,350]])gun(x,z,BATTERY,b)
    shot(-104,-12,BATTERY);shot(-105.6,20,BATTERY);shot(-102.8,-14.5,BATTERY)
  })
  u(story(['The first tower','Der erste Turm'],['Inside these walls stands what is left of the round tower of 1539 with its vault. The later fortress was built around it. A ball of 1898 is said to be still stuck in it.','In diesen Mauern steckt der Rest des runden Turms von 1539 mit seinem Gewölbe. Die spätere Festung wurde um ihn herum gebaut. In ihm soll noch ein Geschoss von 1898 stecken.']),()=>{
    u({ink:'#b8a27e',kind:RUBBLE},()=>k.solid(arc(-82,-54.5,5,22.5,382.5,8),YARD-.5,27.3,{out:.6,top:['#968a76',PAVING]}));u({ink:TRIM,kind:PLAIN},()=>{k.solid(arc(-82,-54.5,5.25,22.5,382.5,8),27.2,27.7);for(const [a,b] of [[-1.4,-1],[1.4,.6],[0,1.8]])k.solid(arc(-82+a,-54.5+b,.45,0,360,8),27.6,28.5)})
  })
  u(story(['Grand stair','Große Treppe'],['The stair links the lower battery with the castle, through a vaulted tunnel in the wall. Beside it ran a way on which guns and shot were moved.','Die Treppe verbindet die untere Batterie mit der Burg, durch einen gewölbten Gang in der Mauer. Daneben lag eine Bahn, auf der Geschütze und Kugeln bewegt wurden.']),()=>{
    const a=[-101.4,-37.6],b=[-91.6,-28.4],g=face(a,b),L=g.long,rise=(x,z)=>BATTERY+Math.max(0,Math.min(1,((x-a[0])*g.d[0]+(z-a[1])*g.d[1])/L))*7.4
    for(const [s,t] of [[2,5],[-5,-2]])tilted([g.at(-.6,t),g.at(L+4,t),g.at(L+4,s),g.at(-.6,s)],BATTERY-4,(x,z)=>rise(x,z)+1.8,{ink:STONE})
    tilted([g.at(0,2),g.at(L+3,2),g.at(L+3,.6),g.at(0,.6)],BATTERY-1,rise,{lid:['#a5745c',PAVING]});loose('#8d8374',PLAIN,()=>k.stairs([g.at(0,-.7)[0],BATTERY,g.at(0,-.7)[1]],[g.at(L,-.7)[0],BATTERY+7.4,g.at(L,-.7)[1]],2.6))
    const w=face(g.at(L+.6,3),g.at(L+.6,-3)),q=face(w.at(w.long),w.at(0));doorIn(q,q.long/2,BATTERY+7.4,3.3,4.2,{o:.1,ink:'#2b241d',rim:TRIM})
    const [x,z]=[-104.4,-31.6];u({ink:'#b9ab90',kind:PLAIN},()=>{k.solid(arc(x,z,1.5,22.5,382.5,8),BATTERY-.1,BATTERY+.9,{out:.35});k.solid(arc(x,z,1.35,22.5,382.5,8),BATTERY+.8,BATTERY+4.6);k.solid(arc(x,z,1.7,22.5,382.5,8),BATTERY+4.5,BATTERY+4.9);for(let i=0;i<8;i++){const h=i*.7854;k.box(frame(x+Math.sin(h)*1.4,z-Math.cos(h)*1.4,i*45),.4,.6,BATTERY+4.9,BATTERY+5.4)}})
  })
  u(story(['Moat and walls of the town','Graben und Stadtmauer'],['The moat was always dry. Beyond it the ground slopes evenly, so that attackers found no cover. The wall of the town joins the castle on both sides.','Der Graben war immer trocken. Davor fällt das Gelände gleichmäßig ab, damit Angreifer keine Deckung fanden. Auf beiden Seiten schließt die Stadtmauer an die Burg an.']),()=>{
    retain(MOAT.slice(0,3),{thick:2.2});retain(MOAT.slice(3),{thick:2.2});retain([...EAST].reverse(),{above:.9,thick:3});retain(SOUTH,{above:.8,thick:3})
  })
  // Boulders in the sea and people.
  for(const [i,ring] of REEFS.entries()){const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,h=Math.max(...zs)-z0;for(let n=0,t=0;n<[620,420,420][i]&&t<12000;t++){const x=x0+roll()*w,z=z0+roll()*h;if(!within(ring,x,z)||ground(x,z)>2.6)continue;n++;p.rock(x,z,.6+roll()**2*1.3,['#6d5f4c','#7a6a54','#5c5244'][n%3],Math.max(ground(x,z),-.5))}}
  const coats=['#3f5a78','#a44b3c','#54603f','#c9b27a','#d8d5cc','#7fa3b5']
  for(const [x,z,y] of [[-36,20.6,35.6],[-30,26.4,35.6],[-22,33,35.6],[-24.6,31.6,35.6],[-10,44],[-6,48],[4,55],[12,64],[14,62],[30,80],[-60,-16,35.5],[-52,-20,35.5],[-70,2,35.5],[-48,-26,35.5],[-80,60,DECK],[-70,70,DECK],[-10,-6,DECK],[-88,-2,DECK],[-104,-24,BATTERY],[-106,4,BATTERY],[-104,10,BATTERY],[-116,-66,BATTERY],[-120,-74,BATTERY],[-80,-42,YARD],[-30,-46,NORTH],[-14,-46,NORTH],[40,40],[56,64],[90,60],[70,110],[20,120],[-10,130]])p.person(x,z,roll()*360,{...(y!==undefined?{y}:{}),coat:coats[Math.floor(roll()*6)]})
  for(const [x,z,t,l] of [[-330,-60,20,12],[-260,120,170,9],[-420,60,200,14],[40,-330,90,13]])p.boat(x,z,0,t,{long:l,sail:'#ece7da'})
}

export const castle=surveyed({
  id:'sanjuan',name:['El Morro, San Juan','El Morro, San Juan'],place:['Puerto Rico, United States','Puerto Rico, USA'],spot:[-66.1235,18.4708],zero:0,survey:280,reach:260,office:'us',seed:39,woods:[60,0],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"flat":true,"own":[[-160,-110],[-50,-130],[20,-75],[62,-35],[190,-28],[200,27],[100,26],[72,2],[40,20],[-10,45],[-30,100],[-50,120],[-60,204],[-110,204],[-125,60],[-160,0]],"masses":[[30,[[-104,55],[-93,42],[-98.5,28],[-96,12],[-94,0],[-97,-16],[-95,-22],[-57,-47],[-47,-51.8],[-40,-53],[-36.4,-46.5],[-32,-40],[-25,-27],[-16,-24.6],[0.5,-26.5],[8,-30],[33,-10.5],[-5.5,10.5],[-25.5,-7],[-61.5,36],[-42,51],[-57,94],[-80,82],[-94,84.5],[-97,63]]],[31,[[-46,-62],[2,-62],[2,-50],[-46,-50]]],[31,[[-36,-46],[-46.5,-52],[-47,-57.5],[-16,-56.5],[-10,-53.5],[10,-53.5],[8.5,-30],[-16,-24],[-32,-38]]],[21,[[10.4,-54],[15,-65],[0.5,-66.5],[0.5,-54.5]]],[14.5,[[-47,-52],[-49,-56],[-47.5,-60.5],[-56.5,-74],[-81,-67.7],[-126,-93],[-133,-93.5],[-138,-82],[-140,-68.5],[-129,-56],[-122,-42],[-117,-20],[-122.5,-2],[-113,0.5],[-111.5,5],[-120,28],[-112,41],[-104,55],[-84,38],[-90,20],[-85,0],[-88,-16],[-54,-40],[-40,-47]]],[31.9,[[-46,16],[-43,12],[-13,37],[-17,41]]]],"ledges":[[[-97,100],[-82.3,98.3],[-50.3,115.4],[-42.5,110.2],[-34,86.7],[-22.7,52.8],[-18.6,38.8],[-14.4,34.6],[56.5,0.8],[61,-8],[70.6,-13.8],[92.8,-21.6],[159.7,-14.3],[183.8,23.8],[180,60],[60,160],[-40,240],[-48.6,256.1],[-91.5,200.8],[-102,183.9],[-85.2,148.5],[-86.6,140.4],[-84.3,131.4],[-86.7,122.1],[-91.7,99.9]]],"lawns":[],"paving":[]},
  soil:{uGrass:'#5f7a37',uDry:'#8a8a4c',uSoil:'#8f7b5a',uRock:'#7d6d54',uTree:'#49622f',uPath:'#c2b195'},air:['#5f97d6','#e3e9ea'],haze:.00008,sun:[250,40],sea:{y:0,ink:'#17526b'},
  look:{loose:true,wall:['#e6d3a6',PLAIN],roof:['#b9b2a4',PLAIN],flat:['#b5afa3',PLAIN],town:['#ead9a9','#dfae86','#e9e4d6','#a9c3c4','#e2c06f','#d99a86','#c8d3b4','#f0ead9'],trim:'#efe9da',eaves:.2,windows:{wide:1.1,high:2.2,every:3.6,story:4.4}},more,
  land:(x,z,natural)=>{if(Math.hypot(x,z)>=890&&natural<1)return -8;if(within(BRIDGE,x,z))return Math.min(natural,33);return natural<(z<-85?1.1:.7)?-3.5:natural},
  themes:[['c',['Pirates of the Caribbean','Piraten der Karibik']]],
  stages:[[2025,['Today','Heute'],['The Spanish fortress as it was finished about 1790, with the lighthouse of 1908 and posts of the Second World War.','Die spanische Festung, wie sie um 1790 fertig wurde, mit dem Leuchtturm von 1908 und Posten des Zweiten Weltkriegs.']]],
  home:[[-70,22,-20],304,17,300],cover:[[-72,24,-14],302,15,235],mini:{view:[[-40,10,0],304,27,430],foot:-4},
  sights:[
    [['From the sea','Vom Meer aus'],[-70,20,-24],318,9,260],[['Land front','Landfront'],[-30,40,20],135,4,150],[['Gate and bridge','Tor und Brücke'],[-36,38,20],160,9,48],[['Main plaza','Großer Platz'],[-62,37,-8],140,34,72],[['Lighthouse','Leuchtturm'],[-11.5,49,-22],205,8,52],[['Santa Bárbara battery','Batterie Santa Bárbara'],[-106,24,-30],330,24,110],[['Grand stair','Große Treppe'],[-94,29,-31],300,12,44],[['From above','Von oben'],[-45,20,10],180,62,380]
  ],
  story:[
    ['El Morro guarded the harbour in which the treasure ships of Spain found shelter. Francis Drake was beaten off in 1595. In 1598 the Earl of Cumberland took the castle from the land side, but disease drove his men away after some weeks. In 1625 a Dutch fleet burned the town and still could not take the castle.','El Morro bewachte den Hafen, in dem Spaniens Schatzschiffe Schutz fanden. Francis Drake wurde 1595 abgewehrt. 1598 nahm der Graf von Cumberland die Burg von der Landseite ein, doch Krankheiten vertrieben seine Leute nach einigen Wochen. 1625 brannte eine niederländische Flotte die Stadt nieder und konnte die Burg trotzdem nicht erobern.'],
    ['After 1765 Alejandro O’Reilly and the engineer Tomás O’Daly turned San Juan into one of the strongest places in America. In 1898 American warships shelled the castle. The army stayed until the 20th century and added concrete posts. El Morro has been a national historic site since 1949 and World Heritage since 1983.','Nach 1765 machten Alejandro O’Reilly und der Ingenieur Tomás O’Daly San Juan zu einem der stärksten Plätze Amerikas. 1898 beschossen amerikanische Kriegsschiffe die Burg. Die Armee blieb bis ins 20. Jahrhundert und fügte Betonposten hinzu. Seit 1949 ist El Morro nationale historische Stätte, seit 1983 Welterbe.']
  ],
  about:['Walls, terraces, moats and ground are read from a laser scan of 2018 with points about half a metre apart. Gate, lighthouse, gun ports and stains on the walls follow photographs. The openings around the plaza and the lower yard are placed by estimate, and the rooms behind them are left out. The houses of the town are measured bodies with windows added by rule; their colours are chosen, not real.','Mauern, Terrassen, Gräben und Gelände sind aus einem Laserscan von 2018 mit Punkten etwa alle halbe Meter gelesen. Tor, Leuchtturm, Geschützpforten und Flecken an den Mauern folgen Fotografien. Die Öffnungen um den Platz und den unteren Hof sind geschätzt, die Räume dahinter fehlen. Die Häuser der Stadt sind vermessene Körper mit Fenstern nach Regeln; ihre Farben sind gewählt, nicht echt.'],
  sources:[['National Park Service, Castillo San Felipe del Morro','https://home.nps.gov/saju/learn/historyculture/el-morro.htm'],['National Park Service, timeline','https://www.nps.gov/saju/learn/historyculture/timeline.htm'],['UNESCO, La Fortaleza and San Juan National Historic Site','https://whc.unesco.org/en/list/266']]
})
