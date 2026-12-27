import {surveyed} from './survey.js'
import {face} from './facade.js'
import {every,isles,wards} from './isles.js'
import {arc,ASHLAR,at,frame,PAVING,PLAIN,rect,RUBBLE,SLATE} from './kit.js'

// Caernarfon Castle. Outlines of towers and walls from OpenStreetMap (ODbL), their heights from the Welsh Government's laser scan of
// 2022; windows, turrets and bands after photographs. Level 0 lies 10 m above the sea.
const STONE='#bdb09a',TRIM='#cbbfa9',DARK_='#a08d7a'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,flag,door,rampart}=isles(k,ground,{stone:STONE,trim:TRIM}),{rows,arch,block,loose,figure}=m,u=k.using
  const {tower,curtain,holes}=wards(k,{trim:TRIM,middle:[-5,-4],bands:[DARK_,Array.from({length:18},(_,i)=>-5+i*1.45),.32]})
  const slit=['slit',.22,1.7,.9],loop=['slit',.24,2,.9],two=['pointed',.95,2.3,.8,'dark'],small=['rect',.7,1.1,.7,'dark']
  /** A turret with its own battlements on the roof of a tower. */
  const turret=(ring,y0,y1,own={})=>{tower(ring,y0,y1,{out:0,marks:false,crest:{merlon:.95,gap:.5,breast:.6,high:.75,thick:.35,out:.12},openings:holes(ring,[[y1-3.4,1,['slit',.22,1.2,.5]]],{inner:null,least:1.5}),...own});loose(TRIM,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.16,y1-.35,y1-.05))}
  u({ink:STONE,kind:ASHLAR},()=>{
    u(story(['Eagle Tower','Adlerturm'],['The greatest tower, with ten sides, walls 5.5 m thick and three turrets. Stone eagles stood on its battlements. Edward I’s justiciar Otto de Grandson lived here; tradition has it that the later Edward II was born in this tower in 1284.','Der größte Turm, zehneckig, mit 5,5 m dicken Mauern und drei Türmchen. Auf seinen Zinnen standen steinerne Adler. Hier wohnte Otto de Grandson, der Justiziar Eduards I.; nach der Überlieferung wurde in diesem Turm 1284 der spätere Eduard II. geboren.']),()=>{
      const r=[[-84.4,19.2],[-76.7,16.3],[-73.6,11.6],[-72.9,7.7],[-73.3,4],[-76.6,-.2],[-82.5,-2],[-89,-1.3],[-94,4.5],[-94.6,10.6],[-91.6,16.4]]
      tower(r,-8,20.6,{out:1.2,openings:holes(r,[[-3.4,1,slit],[2,1,two],[8.2,1,two],[14.2,1,two]],{least:4})})
      turret([[-82.5,-2],[-87.4,-1.5],[-87.1,1.5],[-85.7,2.7],[-83.5,2.6],[-82.4,.7]],20.4,31.6);turret([[-76.6,14],[-74.7,13.9],[-73.2,10.4],[-74.6,8],[-77.2,8],[-78,10.6]],20.4,31.6);turret([[-92,16],[-93.4,12.6],[-91.6,10.6],[-88.8,11.6],[-88,14.6],[-89,16.8]],20.4,31.4)
      flag(-84.6,.6,32.4,9,false);for(const [ink,y] of [['#e9e7e0',39.9],['#3d7a43',38.6]])loose(ink,PLAIN,()=>{const a=[[-84.5,y,.6],[-80.6,y+.2,1.6],[-80.6,y+1.5,1.6],[-84.5,y+1.3,.6]];k.quad(...a);k.quad(...[...a].reverse())});loose('#b8322c',PLAIN,()=>{for(const o of [-.03,.03])k.polygon((o>0?v=>v:v=>v.reverse())([[-83.6,39.4,.83+o],[-82.4,39.6,1.14+o],[-81.6,39.3,1.34+o],[-81.8,40.3,1.29+o],[-82.6,40.9,1.09+o],[-83.4,40.4,.88+o]]))})
    })
    u(story(['Queen’s Tower','Turm der Königin'],['Once known as the Banner Tower. Two shooting galleries run through the wall beside it, one above the other, with the wall walk as a third line for archers.','Einst Bannerturm genannt. Durch die Mauer daneben laufen zwei Schießgänge übereinander, mit dem Wehrgang als dritter Linie für Bogenschützen.']),()=>{
      const r=[[-40.7,16.8],[-58.9,24.4],[-60.3,26.9],[-54.2,34.4],[-46.7,37.1],[-42.2,35.6],[-38,30.1],[-37.2,26.3]];tower(r,-7,20.6,{out:.9,openings:[...holes(r,[[-1.6,1,slit],[4,1,slit],[9.4,1,two],[14.8,1,two]],{least:4}),...holes(r,[[4.2,2,two],[10.6,3,two]],{inner:true,least:9})]});turret([[-55.6,24],[-58.9,24.4],[-60.3,26.9],[-58.4,29.4],[-55.5,29],[-54.5,26.7]],20.4,30.8)
    })
    u(story(['Chamberlain Tower','Turm des Kämmerers'],['Between this tower and the Queen’s Tower stood the great hall. Only its footings are left in the grass.','Zwischen diesem Turm und dem Turm der Königin stand die große Halle. Nur ihre Grundmauern liegen noch im Gras.']),()=>{
      const r=[[-11.5,8],[-10.1,15.6],[-5.5,19.4],[.8,19.2],[5.1,13.7],[6.8,5.9],[-1.9,3.9]];tower(r,-7,20.6,{out:.8,openings:[...holes(r,[[-1.4,1,slit],[4.2,1,slit],[9.6,1,two],[14.8,1,two]],{least:4}),...holes(r,[[7,2,two],[13,2,two]],{inner:true,least:6})]});turret([[-1.9,3.9],[-3,4.4],[-3.4,6.5],[-1.8,8.2],[-.3,8.2],[.7,7.1],[.5,5.3]],16,29)
    })
    u(story(['Black Tower','Schwarzer Turm'],['A tower of ten sides with small rooms. The mound of a Norman castle of about 1090 lay in the upper ward beside it.','Ein zehneckiger Turm mit kleinen Räumen. Im oberen Hof daneben lag der Hügel einer normannischen Burg von etwa 1090.']),()=>{
      const r=[[33.6,10.2],[34.9,11.6],[34.1,14.8],[35.6,19],[38.7,20],[45,19],[47.6,17.5],[49.3,15],[48.6,7.3],[34.3,7.1]];tower(r,-7,18.8,{out:.7,openings:[...holes(r,[[-1,1,slit],[4.4,1,slit],[9.4,1,two],[13.6,1,two]],{least:2.6}),...holes(r,[[7.4,3,small],[12.6,2,two]],{inner:true,least:9})]});turret([[37.9,7.1],[34.3,7.1],[33.6,10.2],[36.2,12.6],[38.4,10.3]],15,26.8)
      const c=[[54.1,9.6],[55.4,12.8],[58,14.4],[60.4,13.4],[60.7,11.2],[59.1,8.1]];tower(c,-6,15.4,{out:.4,openings:holes(c,[[2,1,slit],[8,1,slit]],{least:2})})
    })
    u(story(['Queen’s Gate','Tor der Königin'],['Its sill hangs high above the street, because a great ramp or drawbridge in front was never built. From the balcony Charles was presented to the crowd as Prince of Wales in 1969.','Die Schwelle liegt hoch über der Straße, weil eine große Rampe oder Zugbrücke davor nie gebaut wurde. Vom Balkon wurde Charles 1969 der Menge als Prinz von Wales gezeigt.']),()=>{
      const n=[[70.6,-11.4],[74.1,-12.4],[76.9,-12.1],[79.8,-7.8],[78.4,-4.2],[73.4,-5]],s=[[64.9,5.8],[67.6,9.9],[70.6,9.6],[74.5,8.2],[75.8,2.7],[71,1.7],[70.6,6.6],[67.6,4.8]]
      tower(n,-5,22.4,{out:.8,openings:holes(n,[[1.4,1,slit],[7,1,slit],[12,1,two],[17,1,two]],{least:3.4})});tower(s,-5,22.4,{out:.8,openings:holes(s,[[1.4,1,slit],[7,1,slit],[12,1,two],[17,1,two]],{least:3.4})})
      // The middle: a tall arch, the gate deep in it, the balcony with its rail.
      const mid=[[74,-5],[78.4,-4.4],[75.8,2.8],[71.4,1.9]],f=face([75.8,2.8],[78.4,-4.4]);k.solid(mid,-5,22,{top:['#a59d8c',PAVING],openings:[...rows(f,[[6.4,[3.8],{n:1,w:3.4,h:9,kind:'pointed',back:'dark',deep:1.9,over:false,sill:false}],[17,[3.8],{n:2,w:.8,h:2.2,gap:.3,kind:'pointed',back:'dark',deep:.6,over:false}]]),...rows(face([74,-5],[71.4,1.9]),[[8.2,[3.6],{n:1,w:3,h:5.4,kind:'pointed',back:'dark',deep:1.6,over:true,sill:false}]])]});k.parapet([[78.4,-4.4],[75.8,2.8]].reverse(),22,{closed:false,loops:false,merlon:1.3,gap:.6,breast:.8,high:.8,cope:TRIM});loose(TRIM,PLAIN,()=>{arch(f,3.8,6.4,12.4,1.95,.4,.2,12);block(f,1.2,6.4,5.7,6.3,.9);for(let c=1.4;c<6.4;c+=.4){const [x,z]=f.at(c,.75);k.beam([x,6.3,z],[x,7.3,z],.06)}const a=f.at(1.3,.75),b=f.at(6.3,.75);k.beam([a[0],7.3,a[1]],[b[0],7.3,b[1]],.09)})
      k.solid([[66.3,-.4],[70.6,-4],[74,-5],[71.4,1.9]],5,15.4,{top:['#a59d8c',PAVING],openings:[[[68.4,-2.2],8.4,'pointed',2.4,4,1.2,'dark']]})
    })
    u(story(['North-East Tower and Granary Tower','Nordostturm und Kornturm'],['The towers toward the walled town are plainer: from there no attack was feared, and the work dragged on into the 1320s.','Die Türme zur ummauerten Stadt sind schlichter: Von dort fürchtete man keinen Angriff, und die Arbeit zog sich bis in die 1320er-Jahre hin.']),()=>{
      const ne=[[66.4,-22.2],[69.5,-27.2],[67,-32.9],[62.5,-34.7],[57.4,-34.3],[56.1,-33.2],[54.5,-28],[56.4,-22.6],[61.9,-20.4]];tower(ne,0,20.6,{marks:false,openings:[...holes(ne,[[5,1,slit],[10.4,1,two],[15.4,1,two]],{least:4}),...holes(ne,[[8.6,1,two],[14.6,1,two]],{inner:true,least:4})]});turret([[57.4,-34.3],[56.1,-33.2],[55.3,-31],[55.9,-29.7],[58.3,-29.1],[60.1,-31.6],[59.7,-33.5]],20.4,27.8)
      const g=[[37.9,-31],[40,-36],[37.9,-40],[32.9,-41.8],[28.8,-40.2],[26.6,-34.3],[28.6,-30.5],[33.1,-28.9]],hole=arc(33.6,-35.4,3.4,0,360,10);tower(g,0,20.8,{marks:false,hole,openings:[...holes(g,[[5,1,slit],[10.4,1,two],[15.4,1,two]],{least:4}),...holes(g,[[7,1,two],[14.6,1,two]],{inner:true,least:4})]});k.solid(hole,0,14,{top:['#8f8776',PAVING],under:false});turret([[29.8,-37.1],[27.6,-37.1],[26.6,-34.3],[27.5,-32.4],[29.2,-32.5],[30.6,-35]],20.4,26.4)
      const w=[[71.4,-22],[68.2,-21.8],[70.2,-16.8],[72.2,-18.2],[72.9,-20.7]];tower(w,-1,26.6,{out:.4,crest:{merlon:.95,gap:.5,breast:.6,high:.75,thick:.35,out:.1},openings:holes(w,[[6,1,slit],[13,1,slit],[21,1,slit]],{least:1.6,inner:null})})
    })
    u(story(['King’s Gate','Tor des Königs'],['Five doors and six portcullises were planned to stand one behind the other, with a drawbridge, murder holes above and loops at the sides. The back half was never finished. Edward II sits in the niche over the arch.','Fünf Türen und sechs Fallgitter waren hintereinander geplant, dazu eine Zugbrücke, Gusslöcher darüber und Scharten an den Seiten. Die hintere Hälfte wurde nie vollendet. In der Nische über dem Bogen sitzt Eduard II.']),()=>{
      const w=[[-1.5,-26.9],[-4,-28.1],[-8.8,-28],[-12.4,-24.3],[-12.7,-22.4],[-11.8,-18.4],[-1.5,-18.4]],e=[[3.7,-27.2],[5,-28.7],[8.9,-28.8],[15.3,-23.3],[15.7,-17.5],[3.7,-18.4]],list=[[1.6,1,slit],[7.2,1,slit],[12.6,1,two],[18,1,two]]
      tower(w,-5,22.6,{marks:false,out:.9,openings:holes(w,list,{least:3.8})});tower(e,-5,22.6,{marks:false,out:.9,openings:holes(e,list,{least:3.8})})
      const f=face([3.7,-26.4],[-1.5,-26.4]);k.solid([[-1.5,-26.4],[-1.5,-18.4],[3.7,-18.4],[3.7,-26.4]],-5,22,{top:['#a59d8c',PAVING],openings:[...rows(f,[[1.6,[2.6],{n:1,w:3,h:6,kind:'pointed',back:'door',deep:1.6,over:false,sill:false}],[12.4,[2.6],{n:1,w:1.5,h:3.6,kind:'pointed',back:'stone',deep:.7,over:false,sill:false}]]),...rows(face([-1.5,-18.4],[3.7,-18.4]),[[4,[2.6],{n:1,w:2.8,h:5,kind:'pointed',back:'dark',deep:1.6,over:true,sill:false}]])]})
      k.parapet([[-1.5,-26.4],[3.7,-26.4]].reverse(),22,{closed:false,loops:false,merlon:1.2,gap:.6,breast:.8,high:.8,cope:TRIM});loose(TRIM,PLAIN,()=>{arch(f,2.6,1.6,5.2,1.7,.4,.22,12);arch(f,2.6,12.4,14.8,.9,.25,.3,10);block(f,1.5,3.7,11.9,12.35,.7);const [x,z]=f.at(2.6,.25);figure(x,12.4,z,2.6,{ink:'#a99d88',turn:0})})
      // What stands of the back half, with the springing of its vaults.
      k.solid([[-11.8,-18.6],[-11,-7.6],[-1.4,-7.9],[.5,-9.7],[-.6,-14.7],[-.6,-18.6]],0,11.6,{top:['#8f8776',PAVING],openings:[[[-6,-7.8],3.4,'pointed',1.4,3,.8,'dark'],[[-6,-7.8],8,'pointed',1.2,2.4,.8,'dark'],[[-11.4,-12],8,'pointed',1.2,2.4,.8,'dark']]});k.solid([[5.7,-15.1],[6.9,-16.8],[15.7,-17.5],[15.5,-18.6],[4.4,-18.6]],0,15.6,{top:['#8f8776',PAVING]});loose('#6c7a4a',PLAIN,()=>k.solid([[-10.6,-18],[-10,-8.8],[-2,-9],[-1.8,-18]],11.6,11.75))
      // Bridge and steps from the town over the filled moat.
      k.solid([[-2,-47],[4.2,-47],[4.2,-28],[-2,-28]],-3,1.5,{top:['#9c9484',PAVING]});for(const x of [-2,4.2])k.solid(rect(frame(x,-38,0),19,.5),1.4,2.6);k.stairs([1.1,-52.6,1.1],[1.1,-47,1.5],5.6,{solidTo:0});loose(TRIM,PLAIN,()=>{for(const z of [-46.6,-28.6])for(const x of [-2,4.2])k.solid(rect(frame(x,z,0),.9,.9),1.4,3.4)})
    })
    u(story(['Well Tower','Brunnenturm'],['Here lay the castle’s well and kitchens. The tower was finished only in the 19th century, when the ruin was repaired.','Hier lagen Brunnen und Küchen der Burg. Der Turm wurde erst bei der Instandsetzung im 19. Jahrhundert vollendet.']),()=>{
      const r=[[-46.4,-15.9],[-42.1,-14.2],[-35.6,-17.3],[-35.4,-20.7],[-33,-20.9],[-33.1,-22.6],[-36.3,-26.6],[-38.4,-28],[-43.6,-28.7],[-47.9,-26],[-49.1,-21.1]],hole=arc(-41.4,-21.2,3.6,0,360,10);tower(r,-6,18.6,{hole,openings:[...holes(r,[[-1,1,slit],[4.6,1,slit],[9.6,1,two],[14,1,two]],{least:4}),...holes(r,[[4,1,two],[10,1,two]],{inner:true,least:4})]});k.solid(hole,0,3,{top:['#8f8776',PAVING],under:false});turret([[-38.4,-28],[-40.1,-28.3],[-41.2,-26.8],[-40.2,-25.5],[-38,-25.1],[-37,-26.4]],18.4,23.6)
    })
    u(story(['Curtain walls','Ringmauern'],['Begun in 1283 under Master James of Saint George. The bands of darker stone and the towers with many sides recall the walls of Constantinople, a sign of imperial rank.','1283 unter Meister James of Saint George begonnen. Die Bänder aus dunklerem Stein und die vieleckigen Türme erinnern an die Mauern von Konstantinopel, ein Zeichen kaiserlichen Rangs.']),()=>{
      const S=[[-2.8,-4,slit],[3.4,-4,loop],[8,-4,loop]],N=[[3,-7,slit],[9,-7,slit]]
      for(const [r,y0,y1,list,own] of [
        [[[-60.3,26.9],[-58.9,24.4],[-74.7,13.9],[-76.7,16.3]],-7,13.6,S],[[[-11.2,10.7],[-38.3,22.3],[-37.2,26.3],[-10.3,14.6]],-7,13.4,S],[[[5.6,10.4],[5.1,13.7],[34.1,14.8],[34.9,11.6]],-7,13.6,S],
        [[[48.6,11],[49.3,15],[55.4,12.8],[54.4,9.4]],-6,13.6,[[3.4,1,loop],[8,1,loop]]],[[[59.4,8.4],[60.6,11.4],[67.1,8.9],[64.9,5.8]],-6,13.6,[[3.4,1,loop],[8,1,loop]]],
        [[[66.4,-22.2],[72.1,-8.9],[73.4,-11.2],[70.8,-17.4],[67.8,-24.6]],-1,16,[[6,2,loop],[11,2,loop]]],[[[38.8,-38.4],[40,-36],[55.4,-31.3],[56.1,-33.2]],0,16,N,{marks:false}],[[[14.2,-24.6],[15.3,-23.3],[27.3,-32.7],[26.6,-34.3]],-1,16.6,N,{marks:false}],
        [[[-33.1,-22.6],[-33,-20.4],[-11.6,-20.2],[-11.8,-22.4]],-5,16.6,N,{marks:false}],[[[-76.6,-.2],[-46.4,-15.6],[-47,-17.6],[-79.6,-.9]],-7,9.4,[[1.6,-8,slit]]]
      ])curtain(r,y0,y1,{openings:holes(r,list,{least:4}),...own})
      // The unfinished north-west wall carries no battlements toward the yard; the town wall starts at the Eagle Tower.
      k.solid([[-82.5,-2],[-88.5,-26],[-89.6,-25.8],[-84.6,-1.9]],-8,3.6,{openings:[[[-86.6,-14],-4.6,'round',2.6,3.4,.8,'dark']]})
    })
    u({ink:'#a89c86',kind:RUBBLE,...story(['Great hall','Große Halle'],['Footings of the hall, 30 m long, and of the kitchens on the other side of the ward.','Grundmauern der 30 m langen Halle und der Küchen auf der anderen Seite des Hofs.'])},()=>{
      const low=(a,b,w=.9,h=.55)=>{const f=face(a,b);k.solid(rect(frame(...f.at(f.long/2,0),f.turn),f.long,w),ground(...a)-1,ground(...a)+h)};low([-41,15.6],[-13,3.8]);low([-41,15.6],[-39.4,20]);low([-13,3.8],[-11.2,8]);low([-32,-17],[-32,-9.6]);low([-32,-9.6],[-16,-9.6]);low([-22,-17],[-22,-9.6]);low([-24,-2.6],[-12,-6],.8,.4)
    })
  })
  // The slate quay on the Seiont and the swing bridge.
  u({ink:'#8f8779',kind:RUBBLE,...story(['Slate quay','Schieferkai'],['Slates from the quarries of Nantlle were shipped from here in the 19th century.','Von hier wurde im 19. Jahrhundert Schiefer aus den Brüchen von Nantlle verschifft.'])},()=>rampart([[-98,18],[-98,30],[-97.4,61.4],[22,61.4],[40,66.4],[56,73.4],[90,88.4],[125,118.4],[200,162]].map(([x,z])=>[x,z,-12,x<22?-6.3:-5.8]).reverse(),{thick:1,batter:.3}))
  {const f=frame(-127,33,246.5);loose('#7b8387',PLAIN,()=>{k.solid(rect(f,62,3),-5.2,-4.8);for(const s of [-1,1]){const y=-3.6,a=at(f,-31,s*1.4),b=at(f,31,s*1.4);k.beam([a[0],y,a[1]],[b[0],y,b[1]],.12);for(let i=-31;i<=31;i+=3.1){const [x,z]=at(f,i,s*1.4);k.beam([x,-4.9,z],[x,y,z],.08)}}});for(const c of [-18,16])k.solid(arc(...at(f,c,0),1.8,0,360,12),-13,-5.2,{top:['#8b877c',PAVING]})}
  const coat=['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'];for(let i=0;i<56;i++){const [x,z,a,b]=[[-45,0,18,8],[40,-14,14,10],[1,-40,2,5],[0,40,50,8],[96,10,8,30],[8,-1,10,3]][i%6];p.person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:coat[i%6]})}
}

export const castle=surveyed({
  id:'caernarfon',name:['Caernarfon Castle','Caernarfon Castle'],place:['Wales','Wales'],spot:[-4.27687,53.13929],zero:10,survey:150,reach:130,office:'wal',seed:6,woods:[90,.1],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-96,-2],[-92,-28],[-80,-6],[-50,-30],[-36,-31],[-14,-31],[-14,-50],[18,-50],[18,-31],[33,-44],[42,-41],[66,-37],[78,-24],[84,-8],[78,12],[50,22],[8,22],[-36,38],[-62,38],[-76,20],[-96,20]],"ledges":[[[-90,16],[-94,4],[-83,-1],[-48,-22],[-36,-24],[-12,-24],[6,-28],[28,-38],[40,-37],[64,-32],[70,-24],[76,-8],[71,7],[46,17],[1,17],[-40,31],[-56,31]]],"paving":[[[-94,24],[-60,42],[-34,40],[8,26],[48,26],[80,16],[120,20],[150,60],[190,150],[125,118],[90,88],[56,73],[40,66],[22,61],[-97,61]],[[-20,-70],[20,-70],[20,-42],[-20,-42]],[[88,-60],[150,-60],[150,14],[88,14]]],"lawns":[]},
  soil:{uGrass:'#5c7a38',uDry:'#7f8a50',uSoil:'#6f6757',uRock:'#77716a',uTree:'#3f5631',uPath:'#99938a'},air:['#7fa3c6','#d9e2e6'],
  look:{wall:['#c9c0b0',ASHLAR],roof:['#565c66',SLATE],trim:'#d6ccba',eaves:.3,windows:{wide:1,high:1.6,every:3.2,story:3.2}},more,
  level:[[[[-98,18],[-97.6,61.2],[22,61.2],[40,66.2],[56,73.2],[90,88.2],[125,118.2],[200,161.8],[200,186],[110,175],[60,158],[0,150],[-90,146],[-125,135],[-160,100],[-160,60],[-150,24]],-10.9]],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['Edward I’s seat of government in conquered Wales, begun in 1283 and never quite finished.','Der Regierungssitz Eduards I. im eroberten Wales, 1283 begonnen und nie ganz vollendet.']]],
  home:[[-8,4,0],205,15,190],cover:[[-12,5,4],212,10,140],mini:{view:[[-8,0,-2],205,28,270],foot:-9},
  sights:[
    [['Eagle Tower','Adlerturm'],[-80,10,8],235,10,90],[['South front','Südfront'],[-10,6,16],180,8,110],[['King’s Gate','Tor des Königs'],[1,8,-26],8,14,40],[['Queen’s Gate','Tor der Königin'],[76,8,0],100,10,34],
    [['Lower ward','Unterer Hof'],[-46,6,0],80,24,60],[['Upper ward','Oberer Hof'],[34,9,-10],275,26,62],[['From the town','Von der Stadt'],[10,6,-14],20,26,170],[['From above','Von oben'],[-6,0,-4],180,65,260]
  ],
  story:[
    ['A Roman fort, a Norman mound and a court of the Welsh princes had stood here before Edward I began in 1283, together with a walled town. In 1294 the Welsh under Madog ap Llywelyn took and burned the unfinished castle. After 1330 work stopped, with the inner sides of the gates still open.','Ein römisches Kastell, ein normannischer Burghügel und ein Hof der walisischen Fürsten lagen hier, bevor Eduard I. 1283 begann, zusammen mit einer ummauerten Stadt. 1294 nahmen und verbrannten die Waliser unter Madog ap Llywelyn die unfertige Burg. Nach 1330 ruhte die Arbeit, die Innenseiten der Tore blieben offen.'],
    ['In the Civil War it was besieged three times and surrendered to Parliament in 1646. The princes of Wales were invested here in 1911 and 1969. It is a World Heritage Site together with Conwy, Harlech and Beaumaris.','Im Bürgerkrieg wurde sie dreimal belagert und 1646 dem Parlament übergeben. 1911 und 1969 wurden hier die Prinzen von Wales eingesetzt. Zusammen mit Conwy, Harlech und Beaumaris gehört sie zum Welterbe.']
  ],
  about:['Outlines come from OpenStreetMap, the heights of walls, towers, turrets and ground from a laser scan of 2022 with a height every metre. Gates, turrets, bands and windows follow photographs; the number of the arrow loops and small windows is partly estimated. The houses of the town are simple bodies with windows added by rule.','Die Umrisse stammen aus OpenStreetMap, die Höhen von Mauern, Türmen, Türmchen und Gelände aus einem Laserscan von 2022 mit einer Höhe je Meter. Tore, Türmchen, Bänder und Fenster folgen Fotografien; die Zahl der Scharten und kleinen Fenster ist zum Teil geschätzt. Die Häuser der Stadt sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Cadw, Caernarfon Castle','https://cadw.gov.wales/visit/places-to-visit/caernarfon-castle'],['UNESCO, Castles and Town Walls of King Edward in Gwynedd','https://whc.unesco.org/en/list/374']]
})
