import {caps} from './caps.js'
import {face,facesOf,mason,side} from './facade.js'
import {fronts} from './fronts.js'
import {arc,ASHLAR,grow,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TIMBER,within} from './kit.js'
import {manor} from './manor.js'
import {ruins} from './ruin.js'
import {surveyed} from './survey.js'
import {wards} from './wards.js'

// Frýdlant in metres around 15.08357 E, 50.91504 N; level 0 is 290 m above the sea. The lower court lies at 44, the upper castle at 56.
// Roofs and wall tops follow the Czech surface model of half a metre, outlines the open map, windows and sgraffito photographs.
const YELLOW='#d3b67c',GREY='#c9c4b6',PINK='#d8b396',CREAM='#d6c7a2',TRIM='#8f7a5c',ROOF='#666b71',DARK_='#575a5c',BASALT='#5d5b57',COPPER='#8aa79b',GROUND='#b9a887'
// The upper castle against the clock, its ridge and its court.
const U=[[-20.5,12.6],[-25.4,12.8],[-27.6,14.3],[-29.4,17.1],[-30.3,20.7],[-30.4,31],[-30,40],[-28.8,47],[-26.5,51.5],[-22,55.5],[-16,57.3],[-10,58.8],[-4,59.3],[1,58.8],[2.8,54],[5.2,45.5],[7.2,42.4],[5.2,38.2],[3.1,33.9],[-6.7,19.9],[-9.5,16],[-10,13.4]]
const RIDGE=[[-19,19,82.5],[-24,21.5,82.2],[-25,31,82],[-24.4,40,81.7],[-22.6,48,82],[-18.5,52,82],[-10,53,82],[-2,52,82],[.8,45,81.4],[.3,38,81.5],[-3.4,31,81],[-9.5,22.5,81.5]]
const YARD=[[-17.6,33.4],[-17,39.6],[-14.6,46],[-10.8,46.4],[-10.4,40.2],[-5.2,39],[-8.4,33.2]]
// The lower castle: t along its ridge to the north, s across it to the valley.
const T=(t,s)=>[25+.41*t+.912*s,-.912*t+.41*s]
const LOW=[T(22,-8.2),T(-16.5,-8.2),T(-16.5,7.2),T(22,7.2)]
const NEW=[[19.5,-46.4],[12.3,-39.6],[13.2,-35.2],[24.6,-24.2],[31.4,-24],[30.4,-37.2]],GABLED=[[34.6,-41.8],[30.4,-37.4],[25.4,-30.6],[31.6,-24],[41.4,-35.6]]
const CHAPEL=[[11.4,13],[5.2,23.4],[11.2,30],[16.6,30.6],[21.6,27.4],[22.6,18.6]]
const BARB=[[-11.2,-39.1],[-10.2,-37.5],[-8.4,-34.4],[-5.5,-35.6],[10,-39.4],[14.6,-44.6],[14.8,-49.6],[9,-51],[7.5,-55],[2.4,-59.4],[-.7,-60.6],[-4.1,-61.2],[-8.2,-59.6],[-10.4,-56.6],[-11.4,-53.2]]
const BIN=[[-8.4,-52],[-8.2,-45.4],[3,-46.4],[5,-50.4],[2,-55.6],[-1.4,-57.6],[-4,-58],[-6.6,-56.6]]
const BASTION=[[53.2,-45.4],[55,-34.6],[63.2,-36],[68.2,-44.7],[59.3,-46.3]]
const ZONE=[[-66,1],[-42,-1],[-24,-5],[-24,-20],[-13,-40],[-13,-62],[12,-64],[70,-56],[73,-46],[44,2],[44,20],[30,24],[24,42],[1,75],[-14,80],[-21,79],[-42,64],[-46,24],[-49,18]]
const story=(name,text)=>({item:{name,text}})
const COURT=[[-4,-29],[-3.6,-34],[8.6,-37.4],[12.6,-31.6],[21.4,-23.4],[21,-18],[14.4,-3],[10.4,2],[3.6,-3.6],[-4.6,-8],[-9.4,-19.6],[-9,-23]]
const land=(x,z,natural)=>within(COURT,x,z)?44:within(BIN,x,z)?40.8:within(BARB,x,z)?Math.min(natural,41):within(YARD,x,z)?56:natural

function more(k,ground,p,data){
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[r]])=>kind<10||!within(ZONE,r[0][0],r[0][1]))
  const m=mason(k,{stone:CREAM,trim:TRIM,roof:DARK_,metal:'#55585a'}),{block,loose,quoins}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:'#a4835b',flue:'#6d6a66',roof:ROOF}),{flue,hip,plate,square}=F
  const H=manor(k,m,cap,F,{roof:ROOF,stone:'#a4977d',copper:COPPER}),{ranks,house,lay,around,mansard,scroll,lids,helmet,strings,clock,on}=H,{crag}=ruins(k,ground)
  const {climb,point}=wards(k,ground,m,{wall:BASALT,tile:'#7d776c',roof:ROOF,metal:'#6d8f84',body:CREAM}),{roll}=k
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A band of painted ornament under the eaves or between storeys. */
  const frieze=(f,y,h=.55,ink='#8d7550')=>loose(ink,PLAIN,()=>{const n=Math.max(2,Math.round(f.long/.8));plate(f,0,f.long,y,y+.07,.03);plate(f,0,f.long,y+h,y+h+.07,.03);for(let i=0;i<n;i++){const u=f.long*(i+.5)/n;plate(f,u-.17,u+.17,y+.17,y+h-.1,.03)}})
  const casement={bars:[2,3],e:.16},gate={kind:'round',back:'dark',deep:1.6,bars:null,e:.35}

  /* ---- The upper castle ---- */
  k.using(story(['Upper castle','Oberes Schloss'],['The oldest part stands on a spur of basalt above the Smědá. After 1582 the Redern family had the medieval castle rebuilt in the Renaissance style, with the architect Marco Spazzio. Four gables with scrolls look down on the lower court.','Der älteste Teil steht auf einem Basaltsporn über der Smědá (Wittig). Nach 1582 ließ die Familie Redern die mittelalterliche Burg mit dem Baumeister Marco Spazzio im Stil der Renaissance umbauen. Vier Giebel mit Voluten blicken auf den unteren Hof.']),()=>{
    const f=facesOf(U),wide=[1.25,2.1,casement],small=[.85,1.15,{bars:[2,2],e:.14}],deepw=[1.35,2.6,{...casement,kind:'round'}],open=[]
    const put=(i,list)=>open.push(...ranks(f[i],list))
    put(0,[[75.4,1,...wide],[68.6,1,...wide]]);put(3,[[74.6,1,...small],[68,1,...wide]]);put(4,[[74.6,2,...wide],[68,2,...wide],[62,1,...small]]);put(5,[[74.6,3,...wide],[68,3,...wide],[62,2,...small]]);put(6,[[74.6,2,...wide],[68,2,...wide],[62,1,...small]])
    for(const i of [7,8])put(i,[[74.6,1,...wide],[68,1,...wide]]);for(const i of [9,10,11])put(i,[[74.4,2,...wide],[68.4,2,...wide],[62.4,1,...small]]);put(12,[[74.4,1,...wide],[68.4,1,...wide]]);put(13,[[74.4,1,...wide],[68.4,1,...wide]]);put(14,[[74.4,3,...wide],[67.6,2,...deepw]]);put(17,[[74.4,1,...wide]])
    put(18,[[75,[2,5.4,8.8,12.2,15.4],...wide],[69.4,[2,5.4,8.8,12.2,15.4],...wide],[64.4,[2,5.4,8.8,12.2,15.4],1.15,1.6,casement],[58.6,[2.2,6,9.8,13.6],1.9,3.6,{kind:'round',back:'dark',bars:null,deep:1.2}]])
    const yard=[];for(const g of facesOf([...YARD].reverse()))yard.push(...ranks(g,[[74.4,g.long>5?2:1,...wide],[69,g.long>5?2:1,...wide],[65,1,1.3,2.6,{...gate,back:'door',deep:.5}]]));
    paint(CREAM,PLASTER,()=>k.solid(U,50,78,{holes:[YARD],openings:open,yard}));paint(GROUND,PAVING,()=>k.lid([...YARD].reverse(),63.9))
    around(U,78,RIDGE,YARD,77.2,{ink:ROOF,over:.5})
    loose('#a99d84',PLAIN,()=>f.forEach(g=>g.long>1.4&&block(g,-.05,g.long+.05,77.1,77.75,.3,-.05,.1)))
    // Rough stone at the foot, and buttresses to the west.
    paint('#8d8678',RUBBLE,()=>f.forEach((g,i)=>i!==18&&g.long>2&&block(g,-.1,g.long+.1,48,58.6+(i%2)*.5,.22,-.1,.8)))
    paint(CREAM,PLASTER,()=>{for(const [i,u] of [[4,2],[4,8.6],[5,3],[5,7.4],[7,2.2],[9,4],[10,5]])m.buttress(f[i],u,1.7,50,60+(i%3)*1.2,{out:.7,low:2.6,cap:1.4})})
    for(const [i,us] of [[18,[2.4,6.6,10.8,15]]])for(const u of us)scroll(f[i],u,77.9,{w:2.7,h:1.5,panes:3,deep:2.6})
    for(const [i,us] of [[14,[2.6,6.2]],[11,[2,4.6]]])for(const u of us)scroll(f[i],u,77.9,{w:2.4,h:1.4,deep:2.4})
    lids(f[5],[2.4,6.6],78.9);lids(f[6],[3.4],78.9)
    // The higher block at the tower.
    const B=grow([[-17.2,12.9],[-19.6,21],[-17.6,26.4],[-8.8,24.6],[-7.2,20.4],[-9.6,15.8],[-10,13.4]],-.1);house(B,78.05,81.9,{0:[],6:[[79.6,2,1.1,1.6,casement]],5:[[79.4,1,.9,1.3]]},{ink:CREAM});hip(B,81.9,[-15.4,19,85.6],[-13.2,18.4,85.6],{over:.5})
    const S=[[-9,20.4],[-8.2,25.6],[-4.7,25.2],[-7.7,20.9]];house(S,77,80.4,{1:[[78.6,1,.9,1.2]],3:[[78.6,1,.9,1.2]]},{ink:CREAM});lay(H.slopes(S,80.4,[[-6.8,22,83.4]]),80.4,{over:.4})
    for(const [x,z,h] of [[-25,26.5,85],[-24.6,37,84.8],[-20.6,50,85],[-13,52.8,85],[-4,52.6,85],[.7,42.6,84.6],[-1.4,34.6,84.4],[-24.3,17.6,84.6]])flue(x,z,79,h,.95,8,'#b7a98a')
    // A turret on the ridge over the chapel side.
    k.using({ink:DARK_,kind:SLATE},()=>k.cone(1,47,1.5,1.2,80.6,83,8));helmet(1,47,[[[1.6,83],[1.4,83.5],[.8,84.4]],{r:.75,y0:84.4,y1:86.2,posts:6},[[1.1,86.2],[1.15,86.8],[.5,87.7],[.12,88.6]]],{ink:'#5b5f61',tip:2.4})
  })
  k.using(story(['Keep “Indica”','Bergfried „Indica“'],['The round tower with walls more than three metres thick is the oldest building of the castle. Its copper helmet with two open lanterns was added in the Renaissance.','Der runde Turm mit über drei Meter dicken Mauern ist der älteste Bau der Burg. Der Helm aus Kupfer mit zwei offenen Laternen kam in der Renaissance dazu.']),()=>{
    const [x,z]=[-12.4,26.8];paint(CREAM,PLASTER,()=>k.solid(arc(x,z,5.1,0,360,36),56,90,{openings:[60,150,240,330].flatMap(b=>[[side(x,z,5.05,b,1).at(.5),87.6,'rect',.5,.9,.6,'dark'],[side(x,z,5.05,b+20,1).at(.5),82.6,'rect',.45,1.1,.6,'dark']])}))
    loose('#a99d84',PLAIN,()=>{k.cone(x,z,5.28,5.28,88.9,89.2,36);k.cone(x,z,5.1,5.6,89.6,90.05,36)});for(const b of [95,185,10])clock(side(x,z,5.12,b,2),1,85.6,1)
    k.using({ink:'#3e3d38'},()=>k.cone(x,z,4.6,4.6,90,91.4,24));loose('#4a5a53',PLAIN,()=>{for(let i=0;i<24;i++){const a=i*.2618;k.beam([x+Math.sin(a)*5.4,90,z-Math.cos(a)*5.4],[x+Math.sin(a)*5.4,91.4,z-Math.cos(a)*5.4],.2)}})
    helmet(x,z,[[[5.95,91.3],[5.6,92.3],[4.7,93.8],[3.3,94.8]],{r:2.9,y0:94.8,y1:97.1},[[3.6,97.1],[3.3,97.8],[2.4,99.3],[1.5,100]],{r:1.3,y0:100,y1:101.7},[[1.85,101.7],[1.7,102.1],[1,103.4],[.5,104.2],[.16,105.8]]],{n:16,tip:3.2})
  })

  /* ---- Chapel ---- */
  k.using(story(['Chapel of Saint Anne','Annenkapelle'],['The castle chapel was built from 1598 to 1602 between the upper and the lower castle. Two round choirs with tall windows stand out towards the valley.','Die Schlosskapelle entstand von 1598 bis 1602 zwischen oberem und unterem Schloss. Zwei runde Chöre mit hohen Fenstern treten zum Tal hin vor.']),()=>{
    const tall=[1.35,5.4,{kind:'round',bars:[3,8]}]
    const f=house(CHAPEL,46,67.4,{0:[[63.6,2,1.2,2.2,casement],[59,2,1.2,2,casement]],5:[]},{ink:YELLOW,kind:ASHLAR});lay(H.slopes(CHAPEL,67.4,[[11.6,20.6,69.4],[16.4,23,69.4]]),67.4,{over:.5});frieze(f[0],66.4);quoins(f[0],0,55,66,{ink:TRIM});quoins(f[0],f[0].long,57,66,{ink:TRIM})
    for(const [x,z,r,a] of [[15.2,29,4,175],[21.6,24.6,4,120]]){
      const g=arc(x,z,r,a+90,a-90,6),ring=[...g,[x-Math.sin(a/57.3)*2,z+Math.cos(a/57.3)*2]]
      const w=facesOf(ring);paint(YELLOW,ASHLAR,()=>k.solid(ring,44,66.8,{openings:w.flatMap((q,i)=>i<6&&i%2===0?ranks(q,[[62.8,1,...tall]]):i<6&&i===3?ranks(q,[[61.6,1,1,1.4,{kind:'round',bars:[2,3]}]]):[])}))
      loose(TRIM,PLAIN,()=>w.forEach((q,i)=>{if(i<6){block(q,-.05,q.long+.05,66.3,66.8,.3,-.05,.1);block(q,-.05,q.long+.05,58,58.25,.14)}}));paint('#8d8678',RUBBLE,()=>w.forEach((q,i)=>i<6&&block(q,-.1,q.long+.1,40,50,.2,-.1,1)))
      lay(H.slopes(ring,66.8,[[x-Math.sin(a/57.3)*1.6,z+Math.cos(a/57.3)*1.6,69]]),66.8,{over:.55})
    }
    // The link to the upper castle, with the arch over the way.
    const L=[[2.4,32.2],[7.6,38.4],[12.6,31.4],[7,25.6]];house(L,50,67.2,{1:[[63.4,2,1.2,2.2,casement]],3:[[63.4,2,1.2,2.2,casement],[56.8,1,2.6,4.4,gate]]},{ink:CREAM});hip(L,67.2,[5.6,34.2,68.6],[9.4,29.4,68.6],{over:.4})
    flue(13.6,27,68,72,.9,30,'#8d6a5b');paint('#8d8678',RUBBLE,()=>k.solid([[12.6,31],[8.6,37],[18.4,39.4],[21.4,37.6],[21.6,30],[17,31]],44,58))
    climb([[18.4,40,59.6],[21.4,38,60.4],[21.8,29.6,60.4]],{deep:6,thick:.8,merlons:false,foot:52})
  })

  /* ---- The lower castle ---- */
  k.using(story(['Lower castle','Unteres Schloss'],['The two-storeyed wing of the Renaissance is covered with scratched plaster, sgraffito, with figures, animals and leaves. It was restored around 1960. A stair tower with eight sides stands before it.','Der zweigeschossige Flügel der Renaissance ist mit Kratzputz, Sgraffito, bedeckt: Figuren, Tiere und Ranken. Um 1960 wurde er restauriert. Davor steht ein Treppenturm mit acht Seiten.']),()=>{
    const win=[1.3,1.9,casement],lower=[1.7,2,{...casement,kind:'round'}],court=[2.4,5.8,9.2,12.6,20.4,23.8,27.2,30.6,34].map(u=>u),f=house(LOW,34,57.6,{
      0:[[55,court,...win],[51.2,court,...lower],[46.6,[2.4,5.8,9.2,12.6,20.4,23.8,27.2],1.1,1.5,casement]],
      1:[],2:[[55,11,...win],[50.8,11,...win],[46.6,8,1,1.3,casement]],3:[[55,[4,11.4],1.8,2.4,{...casement,kind:'round'}],[50.6,[4,11.4],...win]]},{ink:GREY,kind:ASHLAR})
    mansard(LOW,57.6,1.7,60.5,[...T(15,-.4),63.1],[...T(-14,-.4),63.1],{ink:ROOF,over:.5})
    strings(LOW,[53.1,49],{ink:'#aaa492',skip:[1]});for(const g of [f[0],f[2],f[3]]){frieze(g,56.7,.6,'#6b675e');frieze(g,53.4,.4,'#77736a')}
    // Scratched pictures between the windows of the court.
    loose('#8b877c',PLAIN,()=>{for(const y of [54.2,50.4])for(let i=0;i<court.length-1;i++){const u=(court[i]+court[i+1])/2;if(court[i+1]-court[i]>4)continue;m.arch(f[0],u,y,y+1,.5,.1,.04,8);for(let j=0;j<5;j++)plate(f[0],u-.32+chance(i,j)*.1,u+.3-chance(j,i)*.1,y+.1+j*.24,y+.2+j*.24,.035)}})
    for(const u of [5.6,24,31.4])scroll(f[0],u,57.5,{w:2.7,h:1.5,ink:'#c4bca6'});lids(f[2],Array.from({length:10},(_,i)=>2.6+i*3.7),58.5,{back:.7});lids(f[3],[7.6],58.5,{back:.7,w:1.5})
    // The oriel towards the bastion.
    paint('#c2b394',ASHLAR,()=>{const g=f[2].part(33.8,36.2);k.solid([g.at(-.2),g.at(.3,1.2),g.at(2.1,1.2),g.at(2.6),g.at(2.6,-.5),g.at(-.2,-.5)].reverse(),52.6,57,{openings:[F.glass(g.part(.3,2.1,1.2),.9,55,1.2,2.2,casement)]})})
    for(const [t,s] of [[12,.6],[3,.6],[-7,.6],[-12,-.6],[17,1]]){const [x,z]=T(t,s);flue(x,z,61,65.2,1,24,'#8a8276')}
    // The stair tower.
    const [x,z]=T(6.2,-9.6),ring=arc(x,z,3,2,362,8).reverse(),t=facesOf(ring)
    paint(GREY,ASHLAR,()=>k.solid(ring,40,64.2,{openings:t.flatMap((g,i)=>g.n[0]*.912+g.n[1]*.41>.3?[]:ranks(g,[[48.8,1,.9,1.5,casement],[52.6+i%2*.8,1,.9,1.4,casement],[57+i%2*.8,1,.9,1.3,casement],[62,1,1,1.4,casement]]))}))
    strings(ring,[50.4,54.6,59.4,63.7],{ink:'#aaa492'});for(const g of t)frieze(g,60,.45,'#77736a')
    helmet(x,z,[[[3.6,64.1],[2.6,64.9],[3.1,65.9],[2.9,67.2],[1.6,68.4]],{r:1.45,y0:68.4,y1:71},[[2,71],[1,71.9],[.75,72.6],[1,73.3],[.6,74.2],[.1,75.2]]],{ink:'#5d7468',tip:3})
    const P=[T(9.2,-13.6),T(3,-13.6),T(3,-8),T(9.2,-8)];house(P,40,48.2,{0:[[45.4,1,2,3.2,{...gate,back:'dark'}]],3:[[45.4,[2],1.7,2.8,gate]]},{ink:GREY,kind:ASHLAR});lay(H.slopes(P,48.2,[[x,z,49.6]]),48.2,{ink:'#7f8f88',over:.3})
    // Terrace and small houses towards the valley.
    const W=[T(20,7),T(-3,7),T(-3,11.2),T(20,11.2)];paint('#8d8678',RUBBLE,()=>k.solid(W,34,48.6,{top:[GROUND,PAVING]}));const w=facesOf(W);loose('#b7a27c',PLASTER,()=>{for(const g of [w[1],w[2],w[3]]){block(g,0,g.long,48.5,49.4,0,-.35);for(let u=.3;u<g.long-.6;u+=1.5)block(g,u,u+.8,49.4,50,0,-.35)}})
    const E=[T(-4.5,7),T(-17,7),T(-17,12),T(-4.5,12)];house(E,34,52,{1:[[49.6,1,1.2,1.6]],2:[[49.6,4,1.2,1.7,casement]],3:[[49.6,1,1.2,1.6]]},{ink:PINK});lay([[on(E[0],54),on(E[1],54),on(E[2],52),on(E[3],52)]],52,{ink:'#84604f',over:.4})
  })

  /* ---- The new wing ---- */
  k.using(story(['Castellan’s wing of the 19th century','Neuer Flügel'],['The Clam-Gallas family added this wing with its towers, gables and bay windows from 1867 to 1869, in the style of the old castle.','Diesen Flügel mit Türmen, Giebeln und Erkern ließ die Familie Clam-Gallas von 1867 bis 1869 im Stil des alten Schlosses anbauen.']),()=>{
    const up=[1.3,2,casement],mid=[2.1,2.2,{bars:[3,3],e:.18}],f=house(NEW,36,57.8,{0:[],2:[[54.8,[3,8,13],...up],[50.2,[3,8,13],...mid],[46,[3,8,13],1.2,1,{bars:[3,1]}]],5:[[54.8,[2,6.4,8.6,12],...up],[50,[2,6.4,8.6,12],...up],[45.6,[2.4,6.4,8.6,12],1.2,1.4,casement]]},{ink:YELLOW,kind:ASHLAR})
    hip(NEW,57.8,[17.6,-40.4,63.4],[29,-29.4,63.4],{over:.5});for(const g of [f[2],f[5]]){frieze(g,56.9,.6);frieze(g,47.4,.5)}
    scroll(f[2],5,57.7,{w:3.1,h:1.7});scroll(f[2],10.6,57.7,{w:3.1,h:1.7});scroll(f[5],7.4,57.7,{w:3.6,h:1.8,panes:3})
    // The gabled part with its bay.
    const g=house(GABLED,36,57.8,{3:[[54.8,[4.2,8.6,13],...up],[50,[4.2,8.6,13],...up],[45.6,[4.2,8.6,13],1.2,1.4,casement]],0:[[54.6,[1.6],1,1.9,casement],[49.8,[1.6],1,1.9,casement]]},{ink:YELLOW,kind:ASHLAR})
    const e=face(GABLED[4],GABLED[0]),mitte=e.at(e.long/2),far=[28.6,-28,63.6],top=[mitte[0],mitte[1],63.6]
    lay([[on(GABLED[0],57.8),on(GABLED[1],57.8),on(GABLED[2],57.8),far,top],[on(GABLED[2],57.8),on(GABLED[3],57.8),far],[on(GABLED[3],57.8),on(GABLED[4],57.8),top,far]],57.8,{over:.45,skirt:{ink:YELLOW,kind:ASHLAR}})
    // The tall gable: three steps with scrolls, windows and spikes.
    const l=e.long,c=l/2,out=[[c,57.6],[c,58.9],[c*.86,59.1],[c*.72,60.3],[c*.66,61.2],[c*.6,61.3],[c*.5,62.6],[c*.36,63.4],[c*.32,64.8],[c*.18,65.2],[0,66.2]]
    paint(YELLOW,PLASTER,()=>k.plate(e.frame(c,.02),[...out,...out.slice(0,-1).map(([a,y])=>[-a,y]).reverse()],[],.5))
    for(const [y,us,w,h] of [[59.6,[-1.7,0,1.7],1,1.2],[62.2,[-.8,.8],.8,1.1]])for(const u of us)F.glass(e.part(0,l,.28),c+u,y,w,h,{blind:true,bars:[2,2],rim:TRIM})
    loose('#a08e6d',PLAIN,()=>{for(const [y,a] of [[58.7,c],[61,c*.7],[63.2,c*.44],[64.7,c*.36]])block(e,c-a-.1,c+a+.1,y,y+.22,.42,-.36);for(const [a,y,h] of [[c,58.9,1.4],[c*.68,61.2,1.3],[c*.36,63.4,1.2],[0,66,1.5]])for(const s of a?[-1,1]:[1]){const [x,z]=e.at(c+s*a,.02);k.cone(x,z,.14,.24,y,y+.35,6);k.cone(x,z,.24,.02,y+.35,y+h,6)}})
    const [bx,bz]=e.at(c,.4),B=arc(bx,bz,2.75,e.turn+90+112.5,e.turn+90-112.5,5),bay=facesOf(B);paint(YELLOW,ASHLAR,()=>k.solid([...B,[bx-e.n[0]*1.2,bz-e.n[1]*1.2]],36,58,{openings:bay.slice(0,5).flatMap(q=>ranks(q,[[54.6,1,1,2,casement],[49.8,1,1,2,casement],[45.4,1,1,1.4,casement]]))}))
    loose('#a08e6d',PLAIN,()=>bay.slice(0,5).forEach(q=>{for(const y of [47.2,52.3,57.3])block(q,-.05,q.long+.05,y,y+.3,.18);block(q,0,q.long,58,58.9,0,-.25);block(q,-.1,q.long+.1,58.9,59.1,.1,-.35);const [x,z]=q.at(0,-.1);k.cone(x,z,.16,.26,59,59.3,6);k.cone(x,z,.26,.05,59.3,59.8,6)}))
    // The stair tower of the court with its steep roof.
    const Q=square(13.4,-35.8,4.7,4.7,47),q=facesOf(Q),face_=g_=>g_.n[0]*-.7+g_.n[1]*.7>.5,s=q.findIndex(face_)
    paint(YELLOW,ASHLAR,()=>k.solid(Q,40,59.8,{openings:q.flatMap((g_,i)=>[...ranks(g_,[[56.4,[2,2.7],.4,1.2,{bars:null}],[51.8,[2.35],1.5,1.7,casement],...i===s?[[45.4,[2.35],1.5,2.6,{back:'door',bars:null,deep:.3}]]:[]])])}));for(const g_ of q)frieze(g_,58.9,.5)
    const O=grow(Q,.35);paint('#94694f',TIMBER,()=>k.solid(O,59.8,62.2,{openings:facesOf(O).flatMap(g_=>ranks(g_,[[61.2,[1.6,2.7,3.8],.5,.8,{bars:null,rim:null}]]))}))
    const [cx,cz]=[13.4,-35.8],r=[on([cx-.9,cz+.9],71),on([cx+.9,cz-.9],71)],inner=grow(O,-1.3);lay([...O.map((a,i)=>{const j=(i+1)%4;return [on(a,62.2),on(O[j],62.2),on(inner[j],64.6),on(inner[i],64.6)]}),...H.slopes(inner,64.6,r)],62.2,{over:.5});for(const [x,z] of r)point(x,71,z,2)
    for(const g_ of facesOf(O)){const [x,z]=g_.at(g_.long/2,-.7);m.dormer(x,z,g_.turn+90,63.6,{w:.9,h:.9,deep:1.6,ink:'#94694f'})}
    // The stone oriel in the corner of the court.
    const [ox,oz]=[22.6,-22.4],R=arc(ox,oz,3.1,0,360,8).reverse(),o=facesOf(R),free=g_=>g_.n[0]<.3;paint('#a7977a',ASHLAR,()=>k.solid(R,40,58.8,{openings:o.flatMap(g_=>free(g_)?ranks(g_,[[55,1,1.5,2.6,{bars:[2,3],e:.14}],[50.7,1,1.5,2.4,{bars:[2,3],e:.14}],[45.9,1,1.6,3.2,{kind:'round',back:'dark',deep:1.1,bars:null}]]):[])}))
    strings(R,[48.3,48.9,52.6,53.2,57.4,58.6],{ink:'#94866b',out:.16});lay(H.slopes(R,58.8,[[ox,oz,60.6]]),58.8,{over:.1});const w=o.find(g_=>g_.n[0]<-.9);if(w)scroll(w,w.long/2,58.7,{w:2.3,h:1.2,panes:0,deep:1.6,ink:'#a7977a'})
    // The square tower at the gate.
    const G=[[12,-50.6],[12,-45.8],[16.8,-45.6],[16.8,-50.4]],t=facesOf(G),win=[1,1.6,casement];paint(YELLOW,ASHLAR,()=>k.solid(G,36,60.4,{openings:t.flatMap((g_,i)=>i===1?[]:ranks(g_,[[57,1,...win],[51,1,1.5,1.5,{bars:[3,2]}],...i===3?[[46.4,1,2.6,3.4,{...gate,back:'stone',deep:.7}]]:[]]))}));for(const g_ of t)frieze(g_,59,.7);strings(G,[48.8,54],{ink:TRIM})
    const mid_=[14.4,-48.1,67.4],i2=grow(G,-1.2);lay([...G.map((a,i)=>{const j=(i+1)%4;return [on(a,60.4),on(G[j],60.4),on(i2[j],62),on(i2[i],62)]}),...H.slopes(i2,62,[mid_])],60.4,{over:.6});point(14.4,67.2,-48.1,2.6)
    for(const [x,z,h] of [[17,-39.4,67.4],[20.6,-37.6,66.6],[24,-32,67.4],[27.6,-30,66],[34,-33,66.6],[31,-37,66.8]]){k.using({ink:'#77787a',kind:PLASTER},()=>k.solid(square(x,z,1,1.9,47),59,h-1.4));loose('#8d6a5b',PLAIN,()=>{for(let i=0;i<3;i++)k.cone(x+(i-1)*.5,z+(i-1)*.47,.19,.15,h-1.4,h,7)})}
  })

  /* ---- Gate, bastions and walls ---- */
  k.using(story(['Barbican and gate','Barbakane und Tor'],['The Swedes held the castle at the end of the Thirty Years’ War and strengthened it with a barbican and bastions in 1646 and 1647. The way in still leads through the round gate house.','Am Ende des Dreißigjährigen Krieges hielten Schweden die Burg und verstärkten sie 1646 und 1647 mit Barbakane und Basteien. Der Weg hinein führt noch heute durch das runde Torhaus.']),()=>{
    const n=facesOf(BARB),gi=9,open=[...ranks(n[gi],[[42.4,1,2.9,3.8,{back:'door',deep:.7,bars:null,rim:'#8a6a55',e:.3}]]),...ranks(n[3],[[46.3,[3,14],3,4,{...gate,back:'dark'}],[46,[8,10.6],1.1,1.4,casement]]),...ranks(n[0],[[47.6,1,.8,1]].slice(0,0))]
    paint(PINK,ASHLAR,()=>k.solid(BARB,34,49.4,{holes:[BIN],openings:open,yard:facesOf([...BIN].reverse()).flatMap(g=>g.long>3?ranks(g,[[43.4,1,2,2.8,{...gate,deep:1,back:'dark'}]]):[])}))
    k.using({ink:ROOF,kind:SLATE},()=>{const a=grow(BARB,.45),b=BARB.map((q,i)=>i>7||i<1?BIN.reduce((s,e)=>Math.hypot(e[0]-q[0],e[1]-q[1])<Math.hypot(s[0]-q[0],s[1]-q[1])?e:s):null);BARB.forEach((q,i)=>{const j=(i+1)%BARB.length,A=a[i],B=a[j],C=b[j],D=b[i];if(!C||!D)return;C===D?k.polygon([[A[0],49.3,A[1]],[B[0],49.3,B[1]],[C[0],51,C[1]]]):k.quad([A[0],49.3,A[1]],[B[0],49.3,B[1]],[C[0],51,C[1]],[D[0],51,D[1]])})})
    const S=[[-10.6,-45],[-10,-37.6],[-8.4,-34.8],[-1.4,-36.8],[-2,-45.8]];house(S,49,53.4,{0:[[51.4,2,.8,1]],2:[[51.2,3,1.1,1.3,casement]],3:[[51.2,3,1,1.2,casement]]},{ink:PINK,kind:ASHLAR});hip(S,53.4,[-6,-42.4,58.4],[-5.6,-39,58.4],{over:.5});point(-6,58.2,-42.4,1.6)
    const D=[[-2,-45.8],[-1.4,-36.8],[10,-39.4],[11.8,-41.6],[11.8,-49]];paint(PINK,ASHLAR,()=>{for(const [a,b] of [[D[1],D[2]]]){const g=face(a,b);k.solid([g.at(0),g.at(g.long),g.at(g.long,-.6),g.at(0,-.6)],49.3,52.2,{openings:ranks(g,[[50.9,[3,6,9],.3,1,{bars:null}]])})}})
    loose('#7d7a72',PLASTER,()=>{const g=n[gi];block(g,g.long/2-1.2,g.long/2+1.2,46,48.6,.2);k.polygon([V(g,g.long/2-1.5,48.6,.2),V(g,g.long/2+1.5,48.6,.2),V(g,g.long/2,49.6,.2)])});loose('#4a4945',PLAIN,()=>block(n[gi],n[gi].long/2-.7,n[gi].long/2+.7,46.4,48.2,.36))
    paint(PINK,ASHLAR,()=>k.solid(arc(7.2,-55.6,2.5,0,360,18),34,42.4,{openings:[30,70,350].map(b=>[side(7.2,-55.6,2.5,b,1).at(.5),40.4,'ring',.7,.7,.5,'dark'])}));k.using({ink:'#a59a88'},()=>{k.cone(7.2,-55.6,2.8,2.7,42.4,42.8,18);k.cone(7.2,-55.6,2.7,.1,42.8,44,18)})
    // The gate house to the upper castle.
    const T_=[[-16.6,-.3],[-15.6,4],[-4.3,2],[-6,-3.6]],t=house(T_,44,60.6,{1:[[58.6,3,1,1.4,casement],[55,[7],2.8,4.2,gate]],3:[[58.4,[3.4,7.6],1,1.4,casement],[53.8,[4],2.8,4.2,gate]],2:[[57.6,1,1.1,1.5,casement],[53.6,1,1,1.4,casement]]},{ink:PINK,kind:ASHLAR});hip(T_,60.6,[-13.4,1.2,64.2],[-8.4,.2,64.2],{over:.5});frieze(t[3],59.6,.5,'#a06c50');point(-8.4,64,.2,1.6)
  })
  k.using(story(['Bastion and walls','Bastei und Mauern'],['The eastern bastion with its sharp edge carries a round tower of black basalt. Walls of the same stone hold up the terraces.','Die östliche Bastei mit ihrer scharfen Kante trägt einen runden Turm aus schwarzem Basalt. Mauern aus demselben Stein stützen die Terrassen.']),()=>{
    const f=facesOf(BASTION);paint('#a8987c',PLASTER,()=>k.solid(BASTION,28,47.6,{out:.7,top:[GROUND,PAVING]}));loose('#98896f',PLAIN,()=>f.forEach(g=>block(g,-.2,g.long+.2,39,39.3,.42)));paint('#80796d',ASHLAR,()=>f.forEach(g=>block(g,-.1,g.long+.1,47.4,49,.18,-.9)));for(const i of [2,3])for(const u of [0,f[i].long])quoins(f[i],u,31,47,{ink:'#8d8069',w:1,h:.55,out:.16})
    loose(COPPER,PLAIN,()=>{for(const [i,u] of [[2,3],[2,7.4],[3,3],[1,4]])k.beam(V(f[i],u,48,0),V(f[i],u,47.7,1.5),.3)})
    const [x,z]=[62.4,-42.6];paint(BASALT,RUBBLE,()=>k.solid(arc(x,z,2.3,0,360,20),47,54.4,{openings:[20,65,110,155,200,245,290,335].map(b=>[side(x,z,2.3,b,1).at(.5),51,'rect',.32,1.2,.5,'dark'])}));k.using({ink:BASALT,kind:RUBBLE},()=>m.crown(x,z,2.3,54.6,{out:.55,ink:BASALT,merlon:.9,gap:.5}))
    // Walls: the outside lies on the right hand of each path.
    climb([[30.2,21.3,46.4],[34.4,11.1,43.6],[45,-14.6,44.4],[44.2,-19.2,46],[56,-34.7,46.6]],{merlons:false,deep:3})
    climb([[42,18.5,33],[41.5,4.4,36.4],[69.9,-39.3,37.6],[72.3,-45.1,37.8],[71.9,-47.6,38],[69.4,-50.3,38.2],[65.9,-52.1,38.4],[32.3,-53.8,39.8],[14,-56,40.8]],{merlons:false,deep:3})
    climb([[58,-46.2,46],[50.1,-44.8,45.6],[16.6,-49.8,45.2]],{merlons:false,deep:3})
    climb([[-10.2,-37.5,55.2],[-14.5,-32.4,55],[-18.6,-25,55.6],[-21.2,-18.4,56.6],[-22.5,-3.3,58.6],[-24.9,-1.7,61],[-26.7,1.1,61.2],[-31.6,2.5,61.2],[-34.6,5.5,60.4],[-41.9,.6,58.2],[-65.4,2.6,56.4]],{merlons:false,deep:4})
    climb([[-65.4,2.6,56.4],[-49.3,17,57.6],[-42.4,19,60],[-44.8,24.2,60.2],[-42.2,35.2,61],[-40.7,39.4,60.6],[-37.9,49.5,58.8]],{deep:4,merlons:false})
    climb([[.4,72.7,58.6],[7.7,62.3,58.6],[14.9,49.5,59],[16.9,48.5,59.2],[22.3,41.4,59.6],[20,39.6,60]],{deep:5,merlons:false})
    climb([[-12.2,-1.9,56.6],[-17.8,-15.6,55.8],[-17.9,-22.4,54.8],[-12.6,-30.4,53.4],[-6.7,-34,50.6]],{merlons:false,thick:.8});climb([[-6.2,-3.6,53.8],[-8.9,-12.4,51],[-11.1,-18.8,49.4],[-11.1,-21.6,48.8],[-4.6,-27.8,46]],{merlons:false,thick:.8})
    climb([[5.6,24,57.6],[-4.1,2.2,56.6]],{merlons:false,thick:.9});climb([[13.6,4,53],[.5,-4.1,52.2],[-1.4,-1.5,52.4]],{merlons:false,thick:.7})
    // Houses along the southern wall.
    const A=[[-37.4,51.3],[-38.5,58.8],[-37.4,63],[-33.2,65.7],[-30.8,64.8],[-30.6,60.4],[-33.4,54.6],[-35.2,50.4]];house(A,46,62.6,{1:[[60.4,1,.9,1.3]],2:[[60.4,1,.9,1.3]],5:[[60.2,2,1,1.4,casement]]},{ink:CREAM});hip(A,62.6,[-34.6,55.6,66],[-34.4,61,66],{over:.4})
    const B1=[[-28.4,61.5],[-31.6,66.4],[-19.6,75.2],[-14.8,75.6],[-14.7,68.7]],B2=[[-14.7,68.7],[-14.8,75.6],[-7.2,74.8],[.4,72.7],[-.9,65.2]];house(B1,46,60.4,{1:[[57.4,4,.7,1.1]],4:[[58.6,4,1,1.5,casement]]},{ink:CREAM});house(B2,46,60.4,{1:[[57.4,3,.7,1.1]],2:[[57.4,3,.7,1.1]],4:[[58.6,4,1,1.5,casement]]},{ink:CREAM})
    hip(B1,60.4,[-27.4,65.2,63.4],[-16,72.4,63.4],{over:.4});hip(B2,60.4,[-13.4,72,63.4],[-2,69.4,63.4],{over:.4});paint(CREAM,PLASTER,()=>k.solid([[-19.6,75],[-19.6,77.7],[-14.8,77.9],[-14.8,75.4]],44,60));lay([[on([-19.6,77.7],60),on([-14.8,77.9],60),on([-14.8,75.4],62),on([-19.6,75],62)]],60,{over:.3})
    const K=[[-42.4,13.7],[-39.1,15.5],[-37.2,12],[-40.4,10.3]];house(K,54,62.2,{1:[[59.8,1,.9,1.3]]},{ink:CREAM});lay(H.slopes(K,62.2,[[-39.8,12.9,66]]),62.2,{over:.4});point(-39.8,65.8,12.9,1.4)
  })

  k.using({ink:GROUND,kind:PAVING},()=>k.lid([...COURT].reverse(),44.12))
  // Basalt under the walls, the great trees of the court, bushes and visitors.
  k.using({ink:'#79766f',kind:PLAIN,loose:true},()=>{for(const [x,z,a,b,t,h] of [[14,46,5,3,60,4],[8,56,5,3,60,3],[4,68,5,3,70,2.5],[-10,79,6,3,-10,3],[-26,75,6,3,-40,3],[-41,60,5,3,10,4],[-46,32,5,3,0,4],[27,30,5,3,50,5],[-62,8,5,3,-40,3]])crag(x,z,a,b,t,ground(x,z)-5,ground(x,z)+h,{lean:.45,tip:.35,n:10,rows:5})})
  for(const [x,z,h] of [[2,-21,20],[-3.6,-18,12],[8,-12,9]])p.tree(x,z,{kind:'fir',h,ink:'#3f5a34'})
  for(const [x,z,h] of [[-33,-6,15],[-50,8,13],[-57,5,12],[48,-24,9],[20,-66,12],[42,-66,10]])p.tree(x,z,{kind:'round',h,ink:'#53703a'})
  for(const [x,z] of [[18,-26],[16,-28.4],[21,-23.4],[10,-6],[12,-2],[6,-4],[3,-14],[-14,-20],[-15,-14],[36,6],[37,0],[39,-6],[40,-12],[33,13],[31,17],[42,-18],[46,-26]])p.tree(x,z,{kind:'bush',h:1.6+roll()*1.4,ink:'#4d6a36'})
  for(const [x,z] of [[8,-20],[10,-22],[4,-30],[-1,-32],[14,-14],[-13,-12],[-2,8],[-6,10],[4,-64],[8,-70],[-3,-50]])p.person(x,z,roll()*360,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)]})
}
const chance=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return (v-Math.floor(v))*2-1}

export const castle=surveyed({
  id:'frydlant',office:'cz',survey:230,name:['Frýdlant Castle','Schloss Friedland'],place:['Frýdlant, Czechia','Frýdlant (Friedland), Tschechien'],spot:[15.08357,50.91504],zero:290,seed:31,reach:110,farthest:1100,
  field:[0,0,260,260],shade:[0,5,125],fields:0,soil:{uGrass:'#5d7a3c',uDry:'#7c8a4e',uSoil:'#84775f',uRock:'#85827a',uTree:'#3b5630'},sun:[140,42],air:['#7ea9d3','#dde6ea'],
  stages:[[2025,['Today','Heute'],['The castle belongs to the Czech state and is shown to visitors. It keeps the upper castle and the chapel of the Renaissance, the lower castle with sgraffito and the wing of 1867 to 1869.','Das Schloss gehört dem tschechischen Staat und wird Besuchern gezeigt. Erhalten sind das obere Schloss und die Kapelle der Renaissance, das untere Schloss mit Sgraffito und der Flügel von 1867 bis 1869.']]],
  home:[[8,56,-2],62,18,175],mini:{view:[[4,54,2],62,22,270],foot:28},
  sights:[
    [['From the north-east','Von Nordosten'],[10,54,-6],66,12,170],[['Lower court','Unterer Hof'],[21,52,-14],284,16,44],[['The sgraffito wing','Der Sgraffitoflügel'],[20,53,-4],296,10,40],[['Keep “Indica”','Bergfried „Indica“'],[-12,88,27],40,12,70],
    [['Chapel above the valley','Kapelle über dem Tal'],[12,58,26],128,10,75],[['Barbican and gate','Barbakane und Tor'],[-1,46,-54],352,12,46],[['Upper castle from the west','Oberes Schloss von Westen'],[-24,66,34],268,16,95],[['From above','Von oben'],[4,54,2],200,58,190]],
  story:[
    ['A castle guarded the crossing of the Smědá river here in the 13th century. In 1278 Rudolf of Biberstein bought it from King Ottokar II for 800 marks of silver. His family held it until the middle of the 16th century.','Im 13. Jahrhundert bewachte hier eine Burg den Übergang über die Smědá (Wittig). 1278 kaufte Rudolf von Biberstein sie König Ottokar II. für 800 Mark Silber ab. Seine Familie hielt sie bis zur Mitte des 16. Jahrhunderts.'],
    ['The Redern family owned Frýdlant from 1558. After 1582 the upper castle was rebuilt in the Renaissance style and the lower castle rose beside it, with sgraffito on its walls.','Ab 1558 gehörte Friedland der Familie Redern. Nach 1582 wurde das obere Schloss im Stil der Renaissance umgebaut, und daneben entstand das untere Schloss mit Sgraffito an den Wänden.'],
    ['Albrecht of Wallenstein, general of the Emperor, received Frýdlant after the Battle of White Mountain and became Duke of Friedland. After his murder in 1634 it went to the Gallas family. In 1801 the owners opened its collections to visitors, one of the first castle museums of Central Europe.','Albrecht von Wallenstein, Feldherr des Kaisers, erhielt Friedland nach der Schlacht am Weißen Berg und wurde Herzog von Friedland. Nach seiner Ermordung 1634 kam es an die Familie Gallas. 1801 öffneten die Besitzer ihre Sammlungen für Besucher, eines der ersten Burgmuseen Mitteleuropas.']],
  themes:[['A',['Czechia','Tschechien']]],
  about:['Roofs, walls and the ground follow the official Czech surface and terrain models of half a metre. Windows, gables and sgraffito were placed after photographs; their sizes are estimated. The painted figures are only hinted at. The western and southern fronts of the upper castle stand among trees and are known least; the model does not show the rooms.','Dächer, Mauern und Gelände folgen den amtlichen tschechischen Oberflächen- und Geländemodellen von einem halben Meter. Fenster, Giebel und Sgraffito wurden nach Fotos gesetzt, ihre Maße sind geschätzt. Die gemalten Figuren sind nur angedeutet. Die West- und Südseite des oberen Schlosses liegen zwischen Bäumen und sind am wenigsten bekannt; Räume zeigt das Modell nicht.'],
  sources:[['National Heritage Institute: Frýdlant Castle (in Czech)','https://www.zamek-frydlant.cz/'],['Hrady.cz: Frýdlant Castle, history (in Czech)','https://www.hrady.cz/zamek-frydlant-liberec/texty?tid=8900']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#93563f']},woods:[2600,.45],clear:(x,z)=>within(ZONE,x,z),land,more
})
