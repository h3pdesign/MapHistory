import {surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,ASHLAR,CLOTH,DARK,frame,GLASS,grow,PLAIN,PLASTER,rect,SLATE,WATER,within} from './kit.js'

// The Mouse Tower on its island before Bingen. The survey knows one plain block here: the tower is drawn by hand on the measured heights, after photographs from all four sides.
const CREAM='#e9dfc4',TRIM='#c6b18c',BASALT='#50545a'
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z]
const NW=[-3.4,-1.9],SW=[-3.9,4.2],SE=[2,4.6],NE=[2.5,-1.5],STAIR=[3.7,2.1]
function draw(k,ground,p){
  const m=mason(k,{stone:CREAM,trim:TRIM,roof:BASALT,metal:'#3e4247'}),{block,loose}=m,R=roofer(k,m,{ink:BASALT,edge:TRIM}),S=battler(k,m,R,{stone:CREAM,kind:PLASTER,trim:TRIM,shade:'#8d8068',ground})
  const w=(a,b,more)=>({n:1,w:a,h:b,gap:.14,kind:'rect',over:false,sill:false,deep:0,frame:[TRIM,.16],bars:[2,2,'#8a8274'],...more}),dress=(f,list)=>m.dress(f.part(0,f.long,.05),list),slit=(a=.2,b=.7)=>w(a,b,{frame:[TRIM,.05],bars:null})
  const ring=turned([NW,SW,SE,NE]),W=face(NW,SW),s=face(SW,SE),e=face(SE,NE),n=face(NE,NW),mortar={wall:[CREAM,PLASTER]}
  k.using(story(['Mouse Tower','Mäuseturm'],['A toll tower of the archbishops of Mainz from around 1300. Prussia rebuilt it in 1855 as a signal tower: until 1974 flags told the ships whether the narrow channel of the Bingen Hole was free.','Ein Zollturm der Mainzer Erzbischöfe aus der Zeit um 1300. Preußen baute ihn 1855 als Signalturm neu auf: Bis 1974 zeigten Flaggen den Schiffen, ob die enge Fahrrinne des Binger Lochs frei war.']),()=>{
    S.hall(ring,-1.6,15.2,16.5,{...mortar,arches:f=>f.long>2,every:1.05,out:.32,breast:.55,high:.75,merlon:.8,gap:.6,thick:.35,cope:TRIM,lid:'#8b8f90'})
    loose(TRIM,PLAIN,()=>{k.band(grow(ring,.32),0,k.lengthOf(ring)+2.4,-.05,.09,16.05,16.3);for(const f of [W,s,e,n])block(f,-.02,f.long+.02,14.05,14.2,.05)})
    // The four turrets at the corners stand on corbels, each with a small spout of stone.
    for(const [x,z] of [NW,SW,SE,NE]){
      const c=[x+(-.7-x)*.1,z+(1.35-z)*.1];k.using({ink:TRIM,kind:PLASTER},()=>{k.cone(...c,.35,1.18,13.3,14.3,8)});S.tower(...c,1.2,14.2,18.4,18.6,{...mortar,n:8,turn:22.5,arches:false,breast:.3,high:.72,merlon:.52,gap:.4,thick:.28,cope:TRIM,lid:'#8b8f90'})
      const r=arc(...c,1.2,22.5,382.5,8);loose(TRIM,PLAIN,()=>{k.band(r,0,k.lengthOf(r),-.03,.1,16.1,16.32);k.band(r,0,k.lengthOf(r),-.03,.07,14.2,14.4);k.band(r,0,k.lengthOf(r),-.03,.07,18.3,18.45);const a=Math.hypot(x+.7,z-1.35),d=[(x+.7)/a,(z-1.35)/a];k.beam([c[0]+d[0]*1.1,16.2,c[1]+d[1]*1.1],[c[0]+d[0]*1.75,16.45,c[1]+d[1]*1.75],.24,.24)})
      loose('#3d3a35',DARK,()=>{for(const t of [[0,1],[1,0],[0,-1],[-1,0]]){const f=face([c[0]+t[1]*.4+t[0]*1.12,c[1]-t[0]*.4+t[1]*1.12],[c[0]-t[1]*.4+t[0]*1.12,c[1]+t[0]*.4+t[1]*1.12]),g=f.n[0]*t[0]+f.n[1]*t[1]>0?f:face(f.at(f.long),f.at(0));block(g,.36,.44,16.9,17.6,.03)}})
    }
    // West: the door from the island, a wide window with a cross of stone and the twin window above.
    S.door(W,W.long/2,.75,.72,2.35,{ink:'#4a3627',edge:TRIM});loose(TRIM,PLAIN,()=>{block(W,W.long/2-1.15,W.long/2+1.15,3.35,3.62,.32);for(const o of [-1,1])block(W,W.long/2+o*.98-.1,W.long/2+o*.98+.1,2.9,3.36,.2);block(W,W.long/2-1.1,W.long/2+1.1,.45,.75,.6)})
    dress(W,[[11.7,[W.long/2],w(.42,1.1,{n:2,gap:.14,kind:'round'})],[8.2,[W.long/2],w(1.45,1.9,{bars:[2,2,TRIM]})],[5,[W.long/2],w(.6,1.05)]])
    dress(s,[[10.9,[2.55],w(.42,1.15,{n:2,gap:.14,bars:[2,2,'#8a8274']})],[4.9,[3.5],w(.5,.95)],[1.9,[1.9],slit(.24,.4)]]);dress(e,[[11.6,[5.4],w(.5,1)],[5,[5.4],w(.5,.95)]])
    dress(n,[[4.6,[3.3],w(.85,1.35)],[2,[1.6],slit(.24,.4)]])
  })
  k.using(story(['Oriel of the signalman','Erker des Wahrschauers'],['From this oriel over the fairway the signalman watched the ships. Below it hangs the Prussian eagle with the letters of King Frederick William IV.','Aus diesem Erker über dem Fahrwasser beobachtete der Wahrschauer die Schiffe. Darunter hängt der preußische Adler mit den Buchstaben König Friedrich Wilhelms IV.']),()=>{
    const u=n.long/2+.1,box=n.part(u-1.35,u+1.35,1);k.using({ink:TRIM,kind:PLASTER},()=>{S.lump(n,u-1.35,u+1.35,10.7,13.3,1,-.1);S.lump(n,u-1.5,u+1.5,10.5,10.75,1.14,-.1);S.lump(n,u-1.5,u+1.5,13.1,13.35,1.14,-.1);for(const o of [-1.05,1.05])for(const [y,out] of [[9.95,.95],[9.4,.6],[8.9,.32]])S.lump(n,u+o-.17,u+o+.17,y,y+.62,out,-.1)})
    loose(BASALT,SLATE,()=>R.up([P(n.at(u-1.5,1.16),13.35),P(n.at(u+1.5,1.16),13.35),P(n.at(u+1.2,-.05),14.05),P(n.at(u-1.2,-.05),14.05)]));for(const o of [-1,1])loose(BASALT,PLAIN,()=>{const q=[P(n.at(u+o*1.5,1.16),13.35),P(n.at(u+o*1.5,0),13.35),P(n.at(u+o*1.2,-.05),14.05)];k.polygon(q);k.polygon([...q].reverse())})
    m.dress(box,[[11.7,[.72,1.98],w(.85,1.1,{frame:['#efe8d4',.08],bars:[2,2,'#efe8d4']})]]);loose(TRIM,PLAIN,()=>{for(const [a,b] of [[.2,1.25],[1.45,2.5]])block(box,a,b,10.95,11.4,.05)})
    for(const o of [-1,1]){const a=n.at(u+o*1.35,.05),b=n.at(u+o*1.35,1),g=o<0?face(a,b):face(b,a),f=g.n[0]*n.d[0]*o+g.n[1]*n.d[1]*o>0?g:face(g.at(g.long),g.at(0));m.dress(f.part(0,f.long,.03),[[11.7,[f.long/2],w(.5,1.1,{frame:['#efe8d4',.06],bars:[1,2,'#efe8d4']})]])}
    const q=(a,b)=>P(n.at(u+a,.1),7.55+b),shape=(ink,pts)=>loose(ink,PLAIN,()=>{const v=pts.map(([a,b])=>q(a,b));k.polygon(v);k.polygon([...v].reverse())});loose(TRIM,PLAIN,()=>{block(n,u-.85,u+.85,6.4,8.75,.05);});loose('#d8ccb0',PLAIN,()=>block(n,u-.7,u+.7,6.55,8.6,.07))
    shape('#1f2023',[[-.12,-.55],[.12,-.55],[.2,-.2],[.16,.35],[.05,.55],[0,.8],[-.14,.8],[-.1,.5],[-.16,.35],[-.2,-.2]]);for(const o of [-1,1]){const g=a=>o>0?a:a.map(([x,y])=>[-x,y]);shape('#1f2023',g([[.12,.1],[.3,.62],[.55,.75],[.6,.3],[.55,-.15],[.4,-.35],[.3,-.05]]));shape('#1f2023',g([[.06,-.5],[.34,-.8],[.24,-.9],[0,-.62]]))}shape('#c79a35',[[-.14,.84],[.1,.84],[.14,1],[-.02,.94],[-.18,1]]);shape('#c79a35',[[-.44,-.6],[-.4,-.6],[-.4,.3],[-.44,.3]])
  })
  k.using(story(['Stair turret and ice breaker','Treppenturm und Eisbrecher'],['The stair climbs in a slender eight-sided turret with an open lantern. Its foot of black basalt parts the ice floes that the river pushes against the island.','Die Treppe steigt in einem schlanken achteckigen Turm mit offener Laterne auf. Sein Fuß aus schwarzem Basalt teilt die Eisschollen, die der Fluss gegen die Insel schiebt.']),()=>{
    const [x,z]=STAIR,o=(r,a=22.5)=>arc(x,z,r,a,a+360,8);k.using({ink:CREAM,kind:PLASTER},()=>{k.solid(o(1.68),0,15.6);k.solid(o(1.56),15.6,19.6);k.solid(o(1.62),22.3,23.6);R.crest(o(1.74),23.55,{breast:.35,high:.85,merlon:.62,gap:.5,thick:.3,ink:TRIM});for(const q of o(1.42))k.solid(rect(frame(...q,Math.atan2(q[0]-x,-(q[1]-z))*57.3),.36,.44),19.5,22.4)})
    loose(TRIM,PLAIN,()=>{const t=(r,y,h,out)=>k.band(o(r),0,k.lengthOf(o(r)),-.05,out,y,y+h);t(1.68,15.45,.28,.12);t(1.56,19.45,.24,.1);t(1.62,22.2,.18,.08);t(1.62,23.4,.22,.16);k.lid(o(1.7),23.62)
      // Pointed arches between the posts of the lantern.
      o(1.5).forEach((a,i,r)=>{const b=r[(i+1)%8],f=face(a,b),g=f.n[0]*(a[0]-x)+f.n[1]*(a[1]-z)>0?f:face(b,a),c=g.long/2,q=(u,y)=>P(g.at(u),y);k.polygon([q(.1,21.4),q(.2,21.5),q(c,22.05),q(c,22.35),q(.1,22.35)]);k.polygon([q(c,22.05),q(g.long-.2,21.5),q(g.long-.1,21.4),q(g.long-.1,22.35),q(c,22.35)]);block(g,.16,g.long-.16,19.65,20.15,-.05,-.2)})})
    for(const [b,ys] of [[180,[5.4,8.6,11.8,17]],[90,[9,14]],[0,[6.6,10.4,17]]]){const a=b/57.2958,d=[Math.sin(a),-Math.cos(a)],r=b===0||b===180||b===90?1.56:1.5,c=y=>[x+d[0]*(y>15.6?1.45:r),z+d[1]*(y>15.6?1.45:r)];for(const y of ys){const q=c(y),f=face([q[0]+d[1]*.5,q[1]-d[0]*.5],[q[0]-d[1]*.5,q[1]+d[0]*.5]),g=f.n[0]*d[0]+f.n[1]*d[1]>0?f:face(f.at(1),f.at(0));m.dress(g.part(0,1,.04),[[y,[.5],slit(.2,.75)]])}}
    k.using({ink:BASALT,kind:ASHLAR},()=>k.solid(turned([[1.9,-.2],[3.8,-.1],[5.3,1.2],[5.9,2.4],[5,3.7],[3.6,4.4],[2,4.7]]),-2,3.3,{out:.75}));k.using({ink:'#5d6167',kind:ASHLAR},()=>k.solid(o(1.95),3.2,3.9,{out:.3}))
  })
  k.using(story(['Signal mast','Signalmast'],['Flags on this corner once gave the ships free passage.','An dieser Ecke gaben einst Flaggen den Schiffen freie Fahrt.']),()=>S.flag(-3.5,3.8,18.5,6,'#f0eee8'))
  k.using(story(['Island and reefs','Insel und Riffe'],['Reefs of quartzite run through the river here. Until channels were blasted, the Bingen Hole was the most feared passage of the Rhine. At low water one can walk over the rocks.','Riffe aus Quarzit ziehen sich hier durch den Fluss. Bis zu den Sprengungen war das Binger Loch die gefürchtetste Stelle des Rheins. Bei Niedrigwasser kann man über die Felsen gehen.']),()=>{
    let own=5;const some=()=>(own=own*16807%2147483647)/2147483647,inks=['#b3a793','#a39782','#c2b7a4','#968b79']
    for(let i=0;i<210;i++){const t=some(),x=5+t*33,z=-9+(some()-.5)*(9-t*5)+t*3.5+(some()<.35?6-t*3:0),r=.4+some()*1.3*(1-t*.4);if(Math.hypot(x-3.7,z-2.1)<3.4||ground(x,z)<-2.7)continue;p.rock(x,z,r,inks[i%4])}
    for(let i=0;i<60;i++){const x=-28+some()*30,z=8+some()*4;p.rock(x,z,.3+some()*.6,inks[i%4])}for(let i=0;i<26;i++)p.rock(-18+some()*8+i*.9,-12.4+some()*1.4,.35+some()*.5,inks[i%4])
    R.rampart([[7,3.2,.9],[16,.2,.4],[24,-1.4,-.2],[33.6,-4,-1]],ground,{ink:'#9a917f',thick:.7});R.rampart([[-21.4,-11.8,1.1],[-9.6,-11.4,1.1],[.6,-9.6,1]],ground,{ink:'#a89d89',thick:.6})
    loose('#c2b59b',PLAIN,()=>{const path=[[-4.4,1.2],[-8,.4],[-14,-1.4],[-21,-3]];for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),h=(u,o)=>ground(...f.at(u,o))+.09;R.up([P(f.at(0,.7),h(0,.7)),P(f.at(f.long,.7),h(f.long,.7)),P(f.at(f.long,-.7),h(f.long,-.7)),P(f.at(0,-.7),h(0,-.7))])}})
    p.person(-6.4,.2,80,{coat:'#4f6a86'});p.person(-7.4,1.6,95,{coat:'#8a5a4a'});p.person(14,-6,200,{coat:'#5b6b50'});for(const [x,z,h] of [[-9,7.4,2.2],[-12,8,2.6],[-6.6,-7.6,1.8],[-16,-8.4,3]])p.tree(x,z,{kind:'bush',h,ink:'#6f8347'})
  })
  // A barge on its way through the fairway north of the island.
  k.using(story(['Barge in the fairway','Frachtschiff im Fahrwasser'],['The fairway passes between the island and the vineyards of Rüdesheim.','Das Fahrwasser führt zwischen der Insel und den Weinbergen von Rüdesheim hindurch.']),()=>{
    const f=frame(-10,-108,72),y=-2.3,at=(a,b)=>[f.x+a*f.ux-b*f.uz,f.z+a*f.uz+b*f.ux],hull=turned([[-42,-4],[-40,-4.7],[34,-4.7],[42,-1.6],[43,0],[42,1.6],[34,4.7],[-40,4.7],[-42,4]].map(q=>at(...q)));loose('#39434d',PLAIN,()=>k.solid(hull,y-1,y+1.7));loose('#8d4a3b',PLAIN,()=>k.solid(turned([[-24,-3.9],[31,-3.9],[31,3.9],[-24,3.9]].map(q=>at(...q))),y+1.6,y+2.7));loose('#e8e6df',PLAIN,()=>{k.solid(turned([[-38,-3.6],[-28,-3.6],[-28,3.6],[-38,3.6]].map(q=>at(...q))),y+1.6,y+4.2);k.solid(turned([[-33,-2.4],[-28.6,-2.4],[-28.6,2.4],[-33,2.4]].map(q=>at(...q))),y+4.2,y+6.6)});loose('#3a4a54',GLASS,()=>k.solid(turned([[-33.1,-2.5],[-28.5,-2.5],[-28.5,2.5],[-33.1,2.5]].map(q=>at(...q))),y+5,y+6))
  })
}
const RIVER=[[-1400,-1278],[-1357,-1073],[-1322,-1069],[-1265,-966],[-1085,-769],[-1031,-685],[-1064,-623],[-1036,-613],[-994,-641],[-951,-660],[-972,-690],[-1000,-687],[-984,-712],[-1045,-825],[-682,-309],[-603,-225],[-524,-160],[-430,-91],[-256,21],[-101,77],[8,110],[44,107],[53,100],[192,145],[210,153],[345,194],[448,208],[495,225],[662,233],[784,215],[1400,190],[1400,-310],[1237,-279],[938,-215],[724,-192],[610,-192],[453,-190],[214,-218],[-110,-296],[-221,-350],[-341,-435],[-432,-527],[-502,-569],[-654,-689],[-715,-763],[-845,-929],[-953,-1165],[-1001,-1400],[-1400,-1400]]
const ISLE=[[44,-9],[7,13],[-69,11],[-92,-1],[-195,-28],[-229,-46],[-235,-57],[-228,-62],[-174,-62],[-104,-49],[-39,-35],[10,-13]]
export const castle=surveyed({
  id:'maeuseturm',name:['Mouse Tower','Mäuseturm'],place:['Bingen, Germany','Bingen, Deutschland'],spot:[7.8804,49.97206],zero:80,survey:140,office:'rp',park:120,reach:90,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[CREAM,PLASTER],trim:TRIM,roof:[BASALT,SLATE],chimneys:false,finial:0,parts:[[-1,1.5,{skip:true}],[0,0,{skip:true}],[3,2,{skip:true}]]},
  clear:(x,z)=>within(RIVER,x,z)&&!within(ISLE,x,z)||Math.hypot(x,z)<13||x>-27&&x<0&&Math.abs(z)<13||x>2&&x<46&&Math.abs(z)<20,woods:[420,.06],mini:{view:[[0,10,0],205,14,60],foot:-2},
  soil:{uGrass:'#64753f',uDry:'#83845a',uSoil:'#94866c',uRock:'#a89c88',uTree:'#4c6033',uPath:'#b9ac94',uWater:'#54695f'},
  more:(k,ground,p)=>k.using({ink:CREAM,kind:PLASTER},()=>{draw(k,ground,p);k.using({ink:'#546a62',kind:WATER,loose:true},()=>k.lid(RIVER,-2.25))}),
  about:['The heights of tower, island and river bed come from the official survey of today. The tower with its turrets, oriel, windows and signs is drawn by hand after photographs from the four sides, to about 30 cm. The outline of river and island is that of OpenStreetMap; the reefs are placed roughly. The rooms inside are not shown.','Die Höhen von Turm, Insel und Flussbett stammen aus der amtlichen Vermessung von heute. Der Turm mit seinen Türmchen, Erker, Fenstern und Zeichen ist nach Fotografien von den vier Seiten von Hand gezeichnet, auf etwa 30 cm. Der Umriss von Fluss und Insel ist der von OpenStreetMap, die Riffe sind ungefähr gesetzt. Die Räume im Inneren sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The tower has its form of 1855, when Prussia rebuilt the ruin in the Gothic style.','Der Turm hat seine Gestalt von 1855, als Preußen die Ruine in gotischen Formen wieder aufbaute.']]],
  home:[[0,10,0],200,7,52],
  sights:[[['From the bank at Bingen','Vom Ufer bei Bingen'],[0,11,0],178,3,58],[['Door and island side','Tür und Inselseite'],[-1,9,1],268,3,30],[['Oriel and eagle','Erker und Adler'],[-1,10,-1],8,4,26],[['Stair turret and reefs','Treppenturm und Riffe'],[4,9,1],84,5,48],[['Island from above','Insel von oben'],[-10,2,-4],20,34,150]],
  story:[
    ['The tower was put up around 1300 as a watch tower for the toll castle of Ehrenfels on the other bank. Its name comes most likely from an old word for toll or for keeping a lookout.','Der Turm entstand um 1300 als Wachturm für die Zollburg Ehrenfels am anderen Ufer. Sein Name kommt wohl von einem alten Wort für den Zoll oder für das Ausspähen.'],
    ['Legend tells it otherwise: the cruel Archbishop Hatto of Mainz had hungry people burnt in a barn and mocked them as mice. Then mice drove him to his island and ate him alive.','Die Sage erzählt es anders: Der grausame Mainzer Erzbischof Hatto ließ Hungernde in einer Scheune verbrennen und verspottete sie als Mäuse. Da trieben ihn Mäuse auf seine Insel und fraßen ihn bei lebendigem Leib.'],
    ['French troops damaged the tower in 1689, and it fell into ruin. King Frederick William IV had it rebuilt in 1855 as a signal tower for the passage through the Bingen Hole.','Französische Truppen beschädigten den Turm 1689, dann verfiel er. König Friedrich Wilhelm IV. ließ ihn 1855 als Signalturm für die Durchfahrt durch das Binger Loch neu aufbauen.'],
    ['The signalmen worked here until the channel was widened in 1974.','Die Wahrschauer arbeiteten hier, bis 1974 die Fahrrinne ausgebaut war.']],
  sources:[['Burgenwelt: Mäuseturm','https://www.burgenwelt.org/deutschland/mauseturm/object.php']]
})
