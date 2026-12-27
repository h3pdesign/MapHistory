import {arc,at,frame,rect,within,CLOTH,PAVING,PLASTER,SLATE,TILES,WOOD} from './kit.js'
import {props} from './props.js'

// Conwy Castle. Outlines from data/plans/conwy.txt in metres around 3.8256 W, 53.2801 N. The heights are estimates from photographs.
// Level 0 is the outer ward, taken as 15 m above the sea. The water stands at high tide.
const SEA=-13.4,whole=[1288,1650],ruin=[1651,1e4],stands=[1288,1e4],bridge=[1826,1e4]
const curtain=[[-45.5,3.7],[-42.9,17],[-36.9,25.7],[-19.1,29.7],[-6,28],[8.3,22.6],[18.2,18.7],[38.7,14.7],[45.5,8.1],[41.9,-13.5],[34.5,-14.8],[15.4,-12.2],[-11.6,-8.9],[-23.2,-7.5],[-40,-5.1]]
const outer=[[-39.9,15.8],[-41.8,4.3],[-38.3,-.1],[-23.4,-3],[-11.6,-5],[6,-7.8],[9.7,-5.8],[11.6,12.6],[5.7,20],[-9,25.6],[-18.7,25.5],[-33.7,22.4]],inner=[[16.1,-9.1],[13.3,-6.4],[14.9,5.8],[15.6,13.1],[19.7,14.5],[37.1,11.3],[40.9,7.2],[40.7,4.2],[38.4,-10.3],[31.8,-11.3]]
const west=[[-44,1],[-56,-2.6],[-59,1],[-58.4,18],[-55,22.4],[-42.6,20]],east=[[41,-17],[52,-21],[60,-17.4],[64,-6],[62,5.6],[54,11.6],[44.6,12]]
const rock=[[-59,-4],[-48,-11],[-18,-17.5],[10,-20.5],[40,-24],[53,-22],[62,-18],[66,-6],[64,7],[55,13],[45,20.5],[15,29],[-13,40],[-42,30],[-57,24],[-61,14]]
const water=[[-215,-330],[-120,-185],[-25,-72],[20,-50],[62,-36],[84,-14],[84,14],[66,36],[20,50],[-60,56],[-170,60],[-300,66],[-420,74],[-420,84],[-300,96],[-170,108],[-60,114],[40,122],[140,146],[330,190],[520,60],[520,-420],[-100,-600],[-215,-420]]
const walls=[[-50,-15],[-50,-79],[-84,-119],[-121,-160],[-156,-199],[-202,-246],[-240,-287],[-292,-268],[-321,-234],[-351,-201],[-381,-166],[-415,-129],[-446,-95],[-479,-60],[-515,-26],[-477,-8],[-437,22],[-400,51],[-361,38],[-321,24],[-273,22],[-228,22],[-182,19],[-136,23],[-90,29],[-50,24]]
const soft=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const edge=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return within(ring,x,z)?-d:d}
// The bridge of 1826 runs a little north of east.
const line=frame(68,-3,80),along=(x,z)=>[(x-line.x)*line.ux+(z-line.z)*line.uz,-(x-line.x)*line.uz+(z-line.z)*line.ux]
export function land(x,z,natural,year=1290){
  const c=edge(rock,x,z),s=edge(water,x,z)
  if(c<=0)return -.25
  const plain=-8.5+soft(-x,10,130)*3.5,far=soft(c,70,150);let y=plain+(natural-plain)*far
  if(s<0)y=Math.min(y,-13.9-Math.min(3,-s*.16));else y=-13.2+(Math.max(y,-12)+13.2)*soft(s,0,22)
  if(year>1800&&x>60){const [a,b]=along(x,z);if(a>104&&a<470)y=Math.max(y,-7.6-Math.max(0,Math.abs(b)-9)*.6)}
  // The rock, steep and uneven.
  const crag=-.3-c*1.02-(Math.abs(Math.sin(x*.31+z*.13)*Math.cos(z*.27-x*.09))*2.6)*Math.min(1,c/3)
  return Math.max(y,crag)
}

export function build(k,ground){
  const {person,horse,tree,rock:boulder,banner,barrel,well,cart,loose,scaffold,crane,blocks,boat}=props(k,ground),{roll}=k,u=k.using
  const grey='#8f8d86',white='#d9d3c4',oak='#6a4f33',lead=['#878c8f',SLATE],grass=['#6f7a4a',PLASTER],paved=['#98938a',PAVING],box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
  const named=(name,text,draw)=>u({item:{name,text}},draw),window=(q,y,w=.8,h=2)=>[q,y,'pointed',w,h,.9,'glass'],slit=(q,y)=>[q,y,'slit',.2,1.6,.9]
  // Tower: name, middle, radius, bearings that look outwards, stair turret, texts.
  const towers=[
    [['North-west tower','Nordwestturm'],-47,-3.5,7,[270,315,0,45]],[['South-west tower','Südwestturm'],-42.4,23,6.1,[150,190,230,270]],
    [['Kitchen tower','Küchenturm'],-17.6,-10,6.1,[300,340,20,60]],
    [['Prison tower','Gefängnisturm'],-14,33.3,6.1,[110,150,190,240],null,['Under its ground floor lies a dungeon without a door. Prisoners were lowered through a hole in the floor.','Unter dem Erdgeschoss liegt ein Verlies ohne Tür. Gefangene wurden durch ein Loch im Boden hinabgelassen.']],
    [['Stockhouse tower','Stockhausturm'],10.2,-14.4,5.6,[300,340,20,60],[12.4,-11.6]],[['Bakehouse tower','Backhausturm'],14,22.8,5.6,[110,150,190,230],[15.8,19.6],['A great oven stood in its foot. In 1655 men broke down its outer side to make the castle useless; it was rebuilt in the 19th century.','In seinem Fuß stand ein großer Backofen. 1655 brach man seine Außenseite ab, um die Burg unbrauchbar zu machen; im 19. Jahrhundert wurde sie erneuert.']],
    [['King’s tower','Königsturm'],44.7,14,5.8,[60,100,140,180],[41.4,11.8],['It adjoins the rooms built for Edward I and Queen Eleanor. The king used them only once, during the revolt of 1294 to 1295.','Er grenzt an die Räume für Eduard I. und Königin Eleonore. Der König nutzte sie nur einmal, während des Aufstands von 1294 bis 1295.']],
    [['Chapel tower','Kapellenturm'],39,-18.1,5.4,[320,0,40,90],[36.8,-14.8],['Its first floor holds the king’s small chapel, with a ribbed vault and three lancets.','Im ersten Stock liegt die kleine Kapelle des Königs mit Rippengewölbe und drei Lanzettfenstern.']]
  ]
  const usual=['Eight almost equal towers guard the walls. They stood ready within four building seasons.','Acht fast gleiche Türme sichern die Mauern. Sie standen nach nur vier Bausommern.']
  const crown=(ring,y)=>{k.band(ring,0,k.lengthOf(ring),-.4,.18,y-.5,y-.28);k.parapet(ring,y,{thick:.6,breast:1,high:1.05,merlon:1.5,gap:.8,out:.06})}

  u({ink:grey},()=>{
    /* Building site */
    u({span:[1283,1287]},()=>{
      named(['Building site','Baustelle'],['Up to 1,500 people worked here at once. Carpenters came from as far as Yorkshire and masons from all over England.','Bis zu 1.500 Menschen arbeiteten hier gleichzeitig. Zimmerleute und Maurer kamen aus ganz England.'],()=>{
        k.solid(curtain,-9,4.6,{holes:[outer,inner]})
        const high=[12,7.5,14.5,5.2,9.6,3.4,6.6,11]
        towers.forEach(([,x,z,r],i)=>{
          const h=high[i];k.solid(arc(x,z,r,0,360,32),-10,h,{holes:[arc(x,z,r-2.6,0,360,8)],out:.5})
          // Conwy's towers still show the slanting rows of holes of such winding ramps.
          if(h>6)loose({ink:'#8f7047',kind:WOOD},()=>{const n=40,step=(h+1)/n*.98;for(let j=0;j<n;j++){const a=j*.21+i,b=a+.21,y=-.5+j*step,p=(t,q,e=0)=>[x+Math.sin(t)*(r+q),e,z-Math.cos(t)*(r+q)],s=(t,q,e)=>{const v=p(t,q);v[1]=e;return v};k.beam(s(a,.75,y),s(b,.75,y+step),1.1,.07);k.beam(s(a,1.35,y+.95),s(b,1.35,y+step+.95),.09);if(j%2===0){k.beam(s(a,-.2,y-.1),s(a,1.5,y-.1),.13);k.beam(s(a,1.38,y+1),s(a,1.38,Math.max(ground(...[x+Math.sin(a)*(r+1.4),z-Math.cos(a)*(r+1.4)]),-4)),.1)}}})
        })
      })
      scaffold([-39,-5.8],[-25,-7.8],-1,6,-1.5);scaffold([-8,-9.8],[4,-11.4],-1,6,-1.5);scaffold([22,17.8],[36,15.4],-2,6,1.5);scaffold([-34,21.4],[-20,24.6],0,6,1.4)
      crane(-30,8,0,60,1.2);crane(-2,2,0,210,1.2);crane(27,0,0,120,1.15);crane(-52,8,-.2,300,1);for(const [x,z] of [[-35,8],[-24,14],[-10,9],[3,10],[22,4],[32,-3],[52,0],[54,-9],[-53,14]])blocks(x,z,14,0,'#a19e96')
      for(let i=0;i<46;i++){const p=[-38+roll()*76,-2+roll()*13];if(within(outer,...p)||within(inner,...p))person(...p,roll()*360,{y:0,coat:['#8a6a48','#6f6a55','#8c4e3a','#a08a5e','#59657a'][i%5]})}
      for(let i=0;i<14;i++)person(48+roll()*12,-14+roll()*20,roll()*360,{y:-.2,coat:['#8a6a48','#6f6a55','#8c4e3a'][i%3]});for(const [x,z,t] of [[-12,5,90],[51,4,200],[20,-4,40]]){cart(x,z,t,0);horse(x+Math.sin(t/57.3)*2.6,z-Math.cos(t/57.3)*2.6,t,{y:0})}
    })
    /* The castle: whole with white plaster, later bare and open to the sky */
    for(const open of [false,true])u({span:open?ruin:whole,ink:open?grey:white,...open?{}:{kind:PLASTER}},()=>{
      const room=(ring,a,b,ink='#ddd5c2')=>open||u({ink,kind:PLASTER},()=>k.solid(ring,a,b,{inside:true}))
      named(['Curtain wall','Ringmauer'],['The walls were once plastered white and shone far across the water. A strong cross wall splits the castle: soldiers and hall to the west, the king to the east.','Die Mauern waren einst weiß verputzt und leuchteten weit über das Wasser. Eine starke Quermauer teilt die Burg: Besatzung und Saal im Westen, der König im Osten.'],()=>{
        k.solid(curtain,-9,9.4,{holes:[outer,inner],top:paved,out:.5,openings:[
          [[-44.2,10.4],.05,'pointed',2.8,4.2,2,'door'],...[-31,-25.5].map(x=>window([x,27.4],2.6,1.2,3.4)),window([-3,26.4],2.6,1.2,3.4),window([3.5,24.4],2.6,1.2,3.4),...[-33,-29,-26].map(x=>slit([x,-6.2],1)),...[-8,-3,2].map(x=>slit([x,-9.6],1)),
          ...[23,28,33].flatMap(x=>[window([x,17.4],4.9,1,2.6),slit([x,17.4],1)]),...[-8,-3,3].map(z=>window([43.4,z],4.9,1,2.6)),[[44.6,5.4],.05,'pointed',1.8,3,2,'door'],...[20,25,30].map(x=>slit([x,-13.4],1.4))],
          yard:[[[-40.8,10.4],.05,'pointed',2.6,3.9,1.2,'door'],[[10.7,3],.05,'pointed',2,3.4,1.4,'dark'],[[-17,-4.2],.05,'pointed',1.2,2.4,.8,'door']]})
        k.parapet(curtain,9.4,{thick:.6,breast:1,high:1.05,merlon:1.6,gap:.8});const cross=[[9.7,-6],[11.6,12.6],[14,16]];k.parapet(cross,9.4,{closed:false,thick:.55,breast:1,high:1,merlon:1.6,gap:.8})
        // Boxes of stone over the western gate, among the earliest in Britain.
        const over=[[-43.6,14],[-45,6.6]];k.corbels(over,9.2,{closed:false,out:.9,every:1.1,high:1.1,wide:.4});k.parapet(over,9.3,{closed:false,out:1,thick:.45,breast:1.1,high:1,merlon:1.4,gap:.7})
      })
      towers.forEach(([name,x,z,r,look,turret,text=usual],i)=>named(name,text,()=>{
        const top=17,ring=arc(x,z,r,0,360,40),oct=q=>arc(x,z,q,22.5,382.5,8),broken=open&&i===5,royal=i>3
        const openings=look.flatMap((b,j)=>[slit(b,j%2?1.8:1),royal||j%2?window(b+9,5.8,royal?.95:.6,royal?2.3:1.8):slit(b+9,6),window(b,11,.7,1.9)]),inwards=(look[1]+look[2])/2+180
        if(broken){
          // The outer side blown away, the inner half stands.
          const half=[...arc(x,z,r,240,450,24),...arc(x,z,r-2.3,240,450,14).reverse()];k.solid(half,-10,top);k.parapet(arc(x,z,r,250,440,20),top,{closed:false,thick:.6,breast:1,high:1.05,merlon:1.5,gap:.8});k.solid(arc(x,z,r,96,234,16).concat(arc(x,z,r-2.3,96,234,10).reverse()),-10,2.2);k.solid(arc(x,z,r,100,150,8).concat(arc(x,z,r-2.3,100,150,6).reverse()),2,5.4)
          for(let j=0;j<16;j++)boulder(x+(roll()-.3)*12,z+6+roll()*8,.5+roll()*1.1,'#8f8d86')
        }else{
          k.solid(ring,-10,top,{out:.5,top:open?undefined:lead,openings,holes:open?[oct(r-2.5)]:[]});crown(ring,top)
          if(!open){for(const [a,b] of [[.1,4.4],[5,9.4],[10,15.6]])i===7&&a===5||room(oct(r-2.5),a,b);if(i===3)room(oct(2),-6,-.6,'#8b867c');if(i===7){k.vault(frame(x,z,60),5.6,5,5,7,9.6,{ribs:2,groin:true})}
            u({ink:'#7f8588',kind:SLATE},()=>k.cone(x,z,r-1.5,.15,top+.02,top+2.2,24))}
        }
        if(turret){const t=arc(...turret,1.7,0,360,14);k.solid(t,broken?-2:top-.5,top+6.4,{openings:[[inwards,top+.2,'pointed',.7,1.9,.4,'door'],slit(inwards+150,top+3)],top:lead});k.parapet(t,top+6.4,{thick:.4,breast:.7,high:.75,merlon:.95,gap:.5,loops:false})}
      }))
      named(['West barbican','Westliche Barbakane'],['The way in: up a long stepped ramp, over a drawbridge, through a gate with two turrets, then across this yard under the eyes of the towers.','Der Zugang: eine lange Rampe mit Stufen hinauf, über eine Zugbrücke, durch ein Tor mit zwei Türmchen und dann über diesen Hof, im Blick der Türme.'],()=>{
        const hole=[[-46.4,2],[-55.4,-.6],[-57.4,1.6],[-56.8,17.3],[-54.4,20.6],[-44.5,18.6]];k.solid(west,-9,4,{holes:[hole],out:.4,openings:[[[-52,-1.4],.05,'pointed',2.2,3,1.4,'door'],...[4,10,15].map(z=>slit([-58.8,z],.9)),slit([-50,21],.9)]});k.parapet(west,4,{thick:.45,breast:.8,high:.9,merlon:1.3,gap:.7})
        for(const [x,z] of [[-54.6,-2.2],[-49.4,-.6],[-58.6,2],[-57.6,19]]){const t=arc(x,z,1.7,0,360,14);k.solid(t,-8,6.4,{top:lead});k.parapet(t,6.4,{thick:.4,breast:.6,high:.75,merlon:.9,gap:.5,loops:false})}
      })
      named(['East barbican and garden','Östliche Barbakane und Garten'],['Behind the royal rooms lay a small garden with a lawn and a vine. A stair led down to boats, so that the king could come and go by water.','Hinter den königlichen Räumen lag ein kleiner Garten mit Rasen und Weinstock. Eine Treppe führte hinab zu Booten, so dass der König auf dem Wasserweg kommen und gehen konnte.'],()=>{
        const hole=[[42,-15.6],[51.8,-19.6],[59,-16.4],[62.6,-6],[60.7,4.8],[53.4,10.2],[45.4,10.6]];k.solid(east,-10,3.4,{holes:[hole],out:.4,openings:[[[56,-19.2],.05,'pointed',1.8,2.6,1.2,'door'],...[-10,0].map(z=>slit([63,z],.8))]});k.parapet(east,3.4,{thick:.45,breast:.8,high:.9,merlon:1.3,gap:.7})
        for(const [x,z] of [[59.8,-17],[64,-5.6],[59,8.4]]){const t=arc(x,z,2.5,0,360,18);k.solid(t,-9.5,5.6,{top:lead,out:.3});k.parapet(t,5.6,{thick:.42,breast:.75,high:.85,merlon:1.1,gap:.55})}
      })
      /* Rooms in the wards */
      const hall=[[-36,19.2],[-33.7,22.6],[-18.7,25.7],[-9,25.8],[5.8,20.2],[2.8,12],[-10,16.5],[-18.6,16.5],[-33.6,13.4]],hollow=[[-34.8,19.4],[-33.2,21.8],[-18.6,24.9],[-9.2,25],[4.8,19.6],[2.4,13],[-9.9,17.3],[-18.7,17.3],[-33,14.4]],h=open?3.4:6.4
      named(['Great hall','Großer Saal'],['38 metres long and bent like a bow, because it follows the rock. A cellar lies below. Stone arches from 1346 to 1347 carried the later roof; one still stands.','38 Meter lang und gebogen, weil er dem Felsen folgt. Darunter liegt ein Keller. Steinbögen von 1346 bis 1347 trugen das spätere Dach; einer steht noch.'],()=>{
        k.solid(hall,-.2,h,{holes:[hollow],openings:[[[-31,13.9],.05,'pointed',1.4,2.6,.6,'door'],[[-13,16.5],.05,'pointed',1.4,2.6,.6,'door'],...open?[]:[-26.5,-22.5].map(x=>[[x,15],1.8,'pointed',1.3,3.4,.6,'glass']),...open?[]:[-6,-1.5].map(x=>[[x,14.6],1.8,'pointed',1.3,3.4,.6,'glass'])]})
        const parts=[[[-35.4,17.2],[-17.8,21.2]],[[-19.6,21.1],[-8,21.2]],[[-10.4,21.3],[5,15.9]]]
        if(!open){
          for(const [[a,b],[c,d]] of parts){const l=Math.hypot(c-a,d-b),f=frame((a+c)/2,(b+d)/2,Math.atan2(c-a,-(d-b))*57.2958);u({ink:'#6e7174',kind:SLATE},()=>k.roof(f,l,9,h,3.6,{over:.25,gable:{ink:white,kind:PLASTER}}));loose({ink:oak,kind:WOOD},()=>{for(let s=-l/2+1.4;s<l/2-1;s+=2.4){const p=(t,y)=>{const [x,z]=at(f,s,t);return [x,y,z]};k.beam(p(-4,h-.2),p(4,h-.2),.3);k.beam(p(-4,h),p(0,h+3.3),.22);k.beam(p(4,h),p(0,h+3.3),.22);k.beam(p(-4,h-2),p(-2,h-.2),.2);k.beam(p(4,h-2),p(2,h-.2),.2)}})}
          loose({ink:oak,kind:WOOD},()=>{for(const t of [-1.6,1.6])k.beam([-30,.8,18.6+t],[-19,.8,21.1+t],.8,.07);k.beam([-33.4,.85,16],[-34.2,.85,19.6],.9,.08)});loose({ink:'#a3382c',kind:CLOTH},()=>k.beam([-26,3.4,22.6],[-21,3.4,23.6],2.2,.05))
          room([[-32,16],[-31.6,20],[-19,22.6],[-19,18.4]],-4.6,-.7,'#8b867c')
        }else k.solid([[-9.9,16.9],[-9,16.9],[-9,25.3],[-9.9,25.3]],-.1,8,{openings:[[[-9.4,16.9],.1,'pointed',.01,.01,.01]].slice(1)})
      })
      named(['King’s apartments','Räume des Königs'],['On the first floor lay the king’s hall and chamber, reached by a stair from the yard, with tracery windows and fireplaces.','Im ersten Stock lagen Saal und Kammer des Königs, erreichbar über eine Treppe vom Hof, mit Maßwerkfenstern und Kaminen.'],()=>{
        const f=frame(27,8.6,99.7),g=frame(37.2,-3.4,171.5),range=(q,l,w,holes)=>{const top=open?4.6:7.4;k.solid(rect(q,l,w),-.2,top,{holes:open?[rect(q,l-1.6,w-1.6)]:[],openings:holes});if(!open){for(const [a,b] of [[.05,3.3],[3.8,7]])room(rect(q,l-1.6,w-1.6),a,b);u({ink:'#6e7174',kind:SLATE},()=>k.roof(q,l,w,top,2.6,{over:.2,gable:{ink:white,kind:PLASTER}}))}}
        range(f,23,7,[...[-8,-3,3,8].map(s=>window(at(f,s,-3.5),4.4,1.2,2.4)),...[-5.5,.4,6].map(s=>[at(f,s,-3.5),.05,'pointed',1.1,2.2,.5,'door'])].slice(0,open?0:9))
        range(g,13.5,6,open?[]:[...[-4,0,4].map(s=>window(at(g,s,3),4.4,1.2,2.4)),[at(g,2,3),.05,'pointed',1.1,2.2,.5,'door']])
      })
      if(!open){
        named(['Kitchens and stables','Küchen und Ställe'],['Low buildings along the northern wall. Only their foundations are left.','Niedrige Bauten an der Nordmauer. Nur ihre Fundamente sind erhalten.'],()=>{const f=frame(-29.4,1.6,100.6),g=frame(-3,-3.4,98);for(const [q,l] of [[f,14],[g,13]]){k.solid(rect(q,l,5.4),-.2,3.4,{openings:[-4,3].flatMap(s=>[[at(q,s,2.7),.05,'pointed',1.2,2.2,.5,'door'],[at(q,s+2.4,2.7),1.2,'pointed',.6,1.2,.5,'dark']])});u({ink:'#7a5c3c',kind:WOOD},()=>k.roof(q,l,5.4,3.4,2.1,{over:.35,gable:{ink:white,kind:PLASTER}}))}k.solid(rect(frame(-33,1.6),1.4,1.4),3,7.4)})
        const n=frame(22.6,-7.6,98);k.solid(rect(n,11,4.6),-.2,4,{openings:[-3,2].map(s=>[at(n,s,2.3),.05,'pointed',1.2,2.2,.5,'door'])});u({ink:'#7a5c3c',kind:WOOD},()=>k.roof(n,11,4.6,4,1.9,{over:.35,gable:{ink:white,kind:PLASTER}}))
        // Garden: beds and a vine on poles.
        k.solid([[47,-12],[58,-13.6],[60.4,-5],[58.4,3],[48,5]],-.4,.02,{top:['#66813f',PLASTER]});for(const [x,z] of [[49,-9],[49.6,1],[57,-9],[56,0]])tree(x,z,{y:0,h:1.3,kind:'bush'});loose({ink:oak,kind:WOOD},()=>{for(let i=0;i<5;i++){k.beam([50+i*1.7,0,7],[50+i*1.7,2.3,7],.12);k.beam([50+i*1.7,2.3,7],[50+i*1.7,2.3,9.4],.1)}k.beam([50,2.3,7],[56.8,2.3,7],.1)});loose({ink:'#5f7a37',kind:14},()=>{for(let i=0;i<9;i++)k.cone(50+i*.85,8.2,.9,.5,2.2,2.8,6)})
      }else for(const [q,l,w] of [[frame(-29.4,1.6,100.6),14,5.2],[frame(-3,-3.2,98),13,5]])k.solid(rect(q,l,w),-.2,.5,{holes:[rect(q,l-1.4,w-1.4)]})
    })
    // Yards, well and the ramp from the town.
    u({span:stands},()=>{
      k.solid(outer,-3,.03,{top:grass});k.solid(inner,-3,.03,{top:grass});k.solid([[-46.4,2],[-55.4,-.6],[-57.4,1.6],[-56.8,17.3],[-54.4,20.6],[-44.5,18.6]],-3,.03,{top:paved})
      named(['Well','Brunnen'],['Sunk 28 metres into the rock and fed by a spring.','28 Meter tief in den Fels getrieben und von einer Quelle gespeist.'],()=>well(5.4,5.6,.03))
      named(['Ramp and drawbridge','Rampe und Zugbrücke'],['Broad steps led up from the town. Riders could manage them, carts could not.','Breite Stufen führten von der Stadt herauf. Reiter schafften sie, Karren nicht.'],()=>{k.solid([[-54.4,-10.5],[-49.4,-9.4],[-49.4,-8],[-54.4,-8]],-9,-.1,{top:paved});k.stairs([-52,-40,-7.4],[-52,-10,-.1],4.4,{solidTo:-11,tread:1.1});for(const s of [-1,1])k.solid([[-52+s*2.5-.25,-40],[-52+s*2.5+.25,-40],[-52+s*2.5+.25,-10],[-52+s*2.5-.25,-10]],-11,-5.4)
        loose({ink:oak,kind:WOOD},()=>{k.beam([-52,-.05,-8.4],[-52,-.05,-1.6],2.8,.16);for(const s of [-1.3,1.3])k.beam([-52+s,0,-7.6],[-52+s,3.6,-1.8],.08)})})
      k.stairs([57,-20,0],[71,-33,-12.6],2.2,{solidTo:-17,tread:.6})
    })
    u({span:whole},()=>{
      banner(41.4,11.8,23.4,{h:7,wide:3.4,high:2.4,ink:'#a4262c',mark:'cross',markInk:'#d8b04a'});banner(-47,-3.5,19,{h:6,ink:'#a4262c',mark:'cross',markInk:'#d8b04a'})
      for(const [x,z,t] of [[-20,10,20],[-18.6,10.4,200],[-8,7,90],[2,2,130],[-36,8,270],[24,0,40],[26,1,220],[30,-4,90],[52,-3,0],[53,-2,150]])person(x,z,t,{y:.04,coat:['#7d2f2a','#39506b','#6d6a3e','#8b6d9a'][Math.floor(roll()*4)]});for(const [x,z] of [[-50,8],[-52,13],[-30,-6.6],[2,-10.8],[26,17],[20,-12.8]])person(x,z,roll()*360,{y:x<-45?.04:9.4,helmet:true,spear:true,coat:'#7d2f2a'})
      horse(-24,7.4,100,{y:.04,saddle:'#7d2f2a'});horse(-27,8.4,80,{y:.04});cart(-6,2.2,100,.04);for(let i=0;i<6;i++)barrel(-14+i%3*.85,-1.4+Math.floor(i/3)*.8,.04);for(const z of [-34,-28,-21])horse(-52+(roll()-.5)*2,z,180,{y:-7.4+(z+40)/30*7.3,saddle:'#39506b'})
    })
    /* The town: walls with towers and houses in plots */
    named(['Town walls','Stadtmauer'],['Castle and town were built together. The wall is 1.3 kilometres long and has 21 towers and three gates; it stands almost complete.','Burg und Stadt entstanden zusammen. Die Mauer ist 1,3 Kilometer lang und hat 21 Türme und drei Tore; sie steht fast vollständig.'],()=>u({span:[1285,1e4],ink:'#8a8880',part:'solid',loose:true},()=>{
      for(let i=0;i<walls.length-1;i++){
        const [ax,az]=walls[i],[bx,bz]=walls[i+1],l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/13)),turn=Math.atan2(bx-ax,-(bz-az))*57.2958
        for(let j=0;j<n;j++){const p=(j+.5)/n,x=ax+(bx-ax)*p,z=az+(bz-az)*p,y=Math.max(-12,ground(x,z)),f=frame(x,z,turn);k.solid(rect(f,l/n+.05,1.7),y-6,y+7.2);k.parapet([at(f,-l/n/2,-.8),at(f,l/n/2,-.8)],y+7.2,{closed:false,thick:.5,breast:.8,high:.9,merlon:2.2,gap:1,loops:false})}
        if(i>1){const y=Math.max(-12,ground(ax,az)),ring=arc(ax,az,4.4,0,360,14);k.solid(ring,y-7,y+11.5,{top:lead});k.parapet(ring,y+11.5,{thick:.5,breast:.8,high:.9,merlon:1.5,gap:.8,loops:false})}
      }
    }))
    const town=frame(-250,-120,49)
    loose({span:[1285,1e4]},()=>{for(let a=-190;a<=190;a+=15)for(let b=-150;b<=150;b+=1)if([-128,-108,-66,-46,-4,16,58,78,120,140].includes(b)){
      const [x,z]=at(town,a+roll()*3,b);if(edge(walls,x,z)>-13||roll()<.22)continue
      const y=ground(x,z),l=7+roll()*5,w=5.4+roll()*1.6,h=3.4+roll()*2,f=frame(x,z,town.turn+(roll()<.7?90:0)+roll()*4-2)
      u({ink:['#d8cfb8','#c9bda2','#bfb7a6','#a9a69d'][Math.floor(roll()*4)],kind:PLASTER},()=>k.solid(rect(f,l,w),y-4,y+h,{under:false}));u(roll()<.55?{ink:'#8a7449',kind:PLASTER}:{ink:'#6b6e72',kind:SLATE},()=>k.roof(f,l,w,y+h,2.8+roll(),{over:.35}))
    }})
    // Ships on the quay and in the river.
    u({span:[1283,1650]},()=>{for(const [x,z,t,l,s] of [[-10,-86,300,15,'#d9cda9'],[34,-66,280,12],[92,-40,200,17,'#c9b98f'],[-70,-152,320,14],[130,60,250,13,'#d9cda9'],[74,-38,250,6],[60,46,80,6],[-20,84,95,8],[240,-120,30,16,'#cdbd95']])boat(x,z,SEA,t,{long:l,sail:s})})
    u({span:ruin},()=>{for(const [x,z,t,l] of [[-10,-86,300,9],[34,-66,280,7],[92,-44,200,8],[130,60,250,9],[-70,-152,320,10]])boat(x,z,SEA,t,{long:l,sail:l>8?'#c98b58':undefined})
      for(const [x,z] of [[-28,9],[-26,9.6],[-6,6],[26,-2],[52,-4]])person(x,z,roll()*360,{y:.04,coat:['#3a3d46','#8c6f8b','#5d5340'][Math.floor(roll()*3)]})})
    /* The suspension bridge of 1826 */
    u({span:bridge},()=>named(['Suspension bridge','Hängebrücke'],['Thomas Telford’s bridge of 1826 ends right below the castle. He gave its towers battlements to match.','Thomas Telfords Brücke von 1826 endet direkt unter der Burg. Er gab ihren Türmen Zinnen, damit sie dazu passen.'],()=>{
      const y=-6.6,p=(a,b,q)=>{const [x,z]=at(line,a,b);return [x,q,z]};u({ink:'#a09c90'},()=>{
        for(const a of [6,106]){for(const b of [-4.2,4.2]){const t=arc(...at(line,a,b),1.75,0,360,14);k.solid(t,-20,y+11.4,{top:lead,out:.4});k.parapet(t,y+11.4,{out:.15,thick:.35,breast:.5,high:.65,merlon:.8,gap:.45,loops:false})}
          const f=frame(...at(line,a,0),line.turn+90);k.plate(f,[[-3,y],[3,y],[3,y+10.2],[-3,y+10.2]],[[[-1.6,y+.02],[1.6,y+.02],[1.6,y+3.6],[.9,y+4.9],[0,y+5.4],[-.9,y+4.9],[-1.6,y+3.6]].map(([q,v])=>[q,Math.max(v,y+.1)])],2.2)}
        k.solid(rect(frame(...at(line,0,0),line.turn),12,8),-20,y-.1,{top:paved});k.solid(rect(frame(...at(line,112,0),line.turn),14,8),-20,y-.1,{top:paved})
      })
      loose({ink:'#4a4e4c',kind:10},()=>{for(const b of [-3.4,3.4]){const sag=s=>y+1.6+8.4*((s-56)/50)**2;for(let i=0;i<40;i++){const s=6+i*2.5;for(const d of [0,.45])k.beam(p(s,b,sag(s)+d),p(s+2.5,b,sag(s+2.5)+d),.14);if(i)k.beam(p(s,b,y),p(s,b,sag(s)),.06)}k.beam(p(-8,b,y),p(6,b,sag(6)),.2);k.beam(p(120,b,y),p(106,b,sag(106)),.2);k.beam(p(6,b,y+1.1),p(106,b,y+1.1),.07)}});loose({ink:'#7b6a50',kind:WOOD},()=>k.beam(p(6,0,y-.05),p(106,0,y-.05),6.8,.35))
      cart(...at(line,60,1),80,y+.12);horse(...at(line,63,1),80,{y:y+.12})
    }))
  })
  for(let i=0;i<150;i++){const a=roll()*6.28,x=2+Math.cos(a)*(62+roll()*16),z=4+Math.sin(a)*(34+roll()*13),c=edge(rock,x,z);if(c>1&&edge(water,x,z)>3)roll()<.6?boulder(x,z,.6+roll()*1.6,'#8b887f'):tree(x,z,{kind:'bush',h:1+roll()*1.4,ink:'#5d6b3b'})}
  for(let i=0;i<800;i++){const a=roll()*6.2832,d=140+roll()**.7*620,x=Math.cos(a)*d,z=Math.sin(a)*d;if(edge(water,x,z)<16||edge(walls,x,z)<14||ground(x,z)<SEA+1.5)continue;tree(x,z,{h:6+roll()*6,ink:['#4f6238','#5b6f3d','#475a33'][i%3]})}
  void TILES
}

export const castle={
  id:'conwy',name:['Conwy Castle','Conwy Castle'],place:['Wales','Wales'],spot:[-3.8256,53.2801],zero:15,dem:'conwy',usual:1290,seed:23,reach:112,
  soil:{uGrass:'#5d6f3a',uDry:'#7f8350',uSoil:'#75694e',uRock:'#85837a',uTree:'#3c5029'},sun:[215,36],air:['#7fa6cc','#d9e2e6'],haze:.00015,sea:{y:SEA,ink:'#3b5a63'},lands:[1800],cutStone:['#c4bfb2','#6b665c','1.1'],
  stages:[
    [1285,['Building site','Baustelle'],['Edward I has conquered Wales. Ramps wind around the rising towers, ships bring stone, timber and lead.','Eduard I. hat Wales erobert. Rampen winden sich um die wachsenden Türme, Schiffe bringen Stein, Holz und Blei.']],
    [1290,['Fortress of Edward I','Festung Eduards I.'],['Castle and town walls are finished after four seasons, planned by Master James of Saint George. The walls gleam white.','Burg und Stadtmauer sind nach vier Bausommern fertig, geplant von Meister James of Saint George. Die Mauern leuchten weiß.']],
    [1700,['Stripped ruin','Ausgeräumte Ruine'],['After the Civil War the Bakehouse Tower is broken open in 1655, later lead, iron and timber are sold.','Nach dem Bürgerkrieg wird 1655 der Backhausturm aufgebrochen, später werden Blei, Eisen und Holz verkauft.']],
    [1830,['Ruin with a bridge','Ruine mit Brücke'],['Since 1826 the road to Ireland crosses the river on Telford’s suspension bridge, at the foot of the castle.','Seit 1826 überquert die Straße nach Irland den Fluss auf Telfords Hängebrücke, direkt am Fuß der Burg.']]
  ],
  home:[[-2,1,4],152,20,205],cover:[[0,3,4],146,13,150],mini:{view:[[0,0,4],150,26,250],foot:-9},
  sights:[
    [['From the river','Vom Fluss'],[6,2,4],128,5,140],[['Outer ward','Äußerer Hof'],[-16,2,9],300,34,62,1290],[['King’s rooms','Räume des Königs'],[28,3,1],338,52,52,1290],[['Garden','Garten'],[54,1,-4],60,34,42,1290],
    [['Way in from the town','Weg von der Stadt'],[-50,1,-8],318,18,72,1290],[['Winding ramps','Gewundene Rampen'],[-20,4,-6],350,20,78,1285],[['Town and walls','Stadt und Mauern'],[-190,0,-90],140,30,560,1290],[['Broken tower','Aufgebrochener Turm'],[14,5,24],170,9,62,1700],[['Telford’s bridge','Telfords Brücke'],[70,-2,-4],36,8,120,1830]
  ],
  cuts:[[['Halls and royal rooms','Saal und Königsräume'],[.29,.957],16,[[4,3,15],163,10,118]],[['Along the middle','Durch die Mitte'],[0,1],3,[[0,3,3],180,12,140]],[['Prison and kitchen towers','Gefängnis- und Küchenturm'],[-1,0],15.4,[[-15.4,3,11],270,8,78]]],
  story:[['Edward I built a ring of castles after his war against Llywelyn ap Gruffudd. Conwy took the place of an abbey in which Welsh princes lay buried; the monks had to move. In 1295 the king himself was besieged here for weeks during a Welsh revolt. Conwy is a World Heritage Site together with Caernarfon, Harlech and Beaumaris.','Eduard I. baute nach seinem Krieg gegen Llywelyn ap Gruffudd einen Ring von Burgen. Conwy trat an die Stelle einer Abtei, in der walisische Fürsten begraben lagen; die Mönche mussten umziehen. 1295 wurde der König hier selbst während eines walisischen Aufstands wochenlang belagert. Conwy ist mit Caernarfon, Harlech und Beaumaris Welterbe.']],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  about:['Outlines follow the surveyed walls. Heights are estimates from photographs. White plaster, the hall, the royal rooms and the winding ramps are attested, their details are reconstructions. The houses of the town, the ships, the people and the exact line of the bridge are invented or simplified.','Die Umrisse folgen den vermessenen Mauern. Höhen sind nach Fotografien geschätzt. Der weiße Putz, der Saal, die Königsräume und die gewundenen Rampen sind belegt, ihre Einzelheiten rekonstruiert. Die Häuser der Stadt, Schiffe, Menschen und die genaue Linie der Brücke sind erfunden oder vereinfacht.'],
  sources:[['Castles of Wales','https://www.castlewales.com/conwy.html'],['Listed building record 3250','https://britishlistedbuildings.co.uk/300003250-conwy-castle-conwy']],
  land,build
}
