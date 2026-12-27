import {arc,at,frame,rect,within,CLOTH,PAVING,PLASTER,SLATE,TILES,WOOD} from './kit.js'
import {props} from './props.js'

// Bodiam Castle. Outlines from data/plans/bodiam.txt in metres around 0.54353 E, 51.00227 N. Tower width 29 feet, walls 6 feet 6
// inches thick, towers over 60 feet above the water: Simpson 1931. The other heights are read from photographs.
// Level 0 is the courtyard, about 6.5 m above the sea, the water of the moat lies 2.2 m lower.
const WATER=-2.2,ruin=[1830,1e4],whole=[1390,1700]
const moat=[[45.7,-89],[54.6,-66.2],[57.2,-55.5],[59.8,5.1],[59.8,42],[57.4,58.7],[51.8,64.4],[9.6,65.4],[-11.9,64.6],[-42.5,57.6],[-50.9,50.5],[-51.9,42.4],[-53.1,-29.4],[-52.2,-45.1],[-50.6,-63.8],[-49.1,-74.7],[-44.8,-77.7],[.9,-89.1],[19.2,-91.2],[27.9,-93.7],[41.5,-93.8]]
const wall=[[-19.6,-23.1],[20.6,-22.3],[20.6,23.7],[-21.6,23.4]],inner=[[-17.4,-21],[18.4,-20.2],[18.3,21.5],[-18.8,21.2]]
const soft=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const edge=(x,z)=>{let d=1e9;for(let i=0;i<moat.length;i++){const [ax,az]=moat[i],[bx,bz]=moat[(i+1)%moat.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
export function land(x,z,natural){
  const d=edge(x,z)
  if(within(moat,x,z))return Math.max(-4.4,-1.5-d*.75)
  // The bank to the south and east is a dam. To the north the hill comes down to the water.
  const hill=soft(-z,-20,70),k=soft(d,hill>.5?2:9,hill>.5?55:42)
  return -1.5+(natural+1.5)*k+(Math.sin(x*.13)*Math.sin(z*.17))*.25*Math.min(1,d/12)
}

export function build(k,ground){
  const {person,horse,tree,banner,barrel,cart,lean,loose,scaffold,crane,blocks,boat}=props(k,ground),{roll}=k,u=k.using
  const stone='#b9ad92',pale='#c9bfa6',oak='#6a4f33',lead=['#8b8f90',SLATE],grass=['#76804f',PLASTER],paved=['#a59a82',PAVING]
  const named=(name,text,draw,more={})=>u({item:{name,text},...more},draw)
  const pair=(where,y,w=.62,h=1.9)=>[[where,y,'pointed',w,h,.8,'glass']]
  /** A tower: rows of slits and windows, flat roof, breastwork on corbels and a stair turret. */
  const tower=(ring,top,{openings=[],turret,low=-6}={})=>{
    k.solid(ring,low,top,{openings,top:lead});k.solid(ring,low,-1.1,{out:.55});k.corbels(ring,top-.35,{out:.35,every:.95,high:.55,wide:.26});k.band(ring,0,k.lengthOf(ring),-.5,.4,top+.2,top+.36);k.parapet(ring,top+.3,{out:.38,thick:.5,breast:.75,high:.85,merlon:1.25,gap:.7})
    if(turret){const t=arc(...turret,1.45,0,360,8);k.solid(t,top-.2,top+3.4,{openings:[[180,top+.4,'pointed',.7,1.7,.4,'door']],top:lead});k.parapet(t,top+3.4,{out:.12,thick:.35,breast:.45,high:.55,merlon:.8,gap:.45,loops:false})}
  }
  const round=(name,x,z,look,turret,text)=>named(name,text,()=>{
    const ring=arc(x,z,4.4,0,360,36);tower(ring,14,{turret,openings:look.flatMap((b,i)=>[[b,i%2?1.2:.6,'slit',.18,1.4,.9],[b+14,4.6,'pointed',.6,1.7,.9,'glass'],[b,9.2,'pointed',.6,1.7,.9,'glass']])})
    u({ink:pale},()=>{for(const [a,b] of [[.1,3.4],[4,7.8],[8.4,12.6]])k.solid(arc(x,z,2.55,22.5,382.5,8),a,b,{inside:true})})
  })
  const corner=['The drum towers are 8.8 metres wide and rise more than 18 metres above the water. Each has three storeys with a fireplace and a latrine that empties into the moat.','Die Rundtürme sind 8,8 Meter breit und ragen mehr als 18 Meter über das Wasser. Jeder hat drei Geschosse mit Kamin und einem Abort, der in den Graben mündet.']

  u({ink:stone},()=>{
    // The island in the moat, in every year.
    k.solid([[-20.6,-24],[21.6,-23.2],[21.6,24.6],[-22.6,24.3]],-7,0,{out:.6,top:grass})
    /* Building site of 1386 */
    u({span:[1385,1389]},()=>{
      named(['Building site','Baustelle'],['In October 1385 Richard II allowed the knight Edward Dallingridge to fortify his manor against the French. He built an entirely new castle instead.','Im Oktober 1385 erlaubte Richard II. dem Ritter Edward Dallingridge, sein Gutshaus gegen die Franzosen zu befestigen. Er baute stattdessen eine ganz neue Burg.'],()=>{
        k.solid(wall,-6,3.6,{holes:[inner],openings:[[[-8,-22.9],1,'slit',.18,1.4,.8],[[12,23.6],1,'slit',.18,1.4,.8]]})
        for(const [x,z,h] of [[-20.3,-22.9,8.6],[-22.2,24.9,5.2],[22.8,-21.1,6.4],[19.8,25.6,3.8]])k.solid(arc(x,z,4.4,0,360,36),-6,h,{holes:[arc(x,z,2.5,22.5,382.5,8)],openings:[[0,4.4,'pointed',.6,.01,.9]].slice(1)})
        k.solid([[-8.3,-26.7],[-.6,-26.7],[-.6,-17.5],[-8.3,-17.5]],-6,7.2);k.solid([[2.6,-26.5],[11.7,-26.5],[11.7,-17.3],[2.6,-17.3]],-6,5.4)
        k.solid(rect(frame(-7.6,2,90),9,.8),0,2.2);k.solid(rect(frame(1,13.6,90),21,.9),0,2.6,{openings:[[[2,13.2],.05,'pointed',1.2,2.1,.4,'dark']]})
      })
      scaffold([-14.2,-24],[-8.8,-23.8],-1.2,8,-1.6);scaffold([-15.5,-18.2],[-20,-16.6],0,8.4,1.6);scaffold([21,-13],[21,16],-1.2,3.4,-1.5);scaffold([-9,-17.2],[0,-17.2],0,7,-1.6);scaffold([-18.6,18],[-17.6,-8],0,4,-1.4)
      crane(-4.5,-22,7.2,150,1.05);crane(4,3,0,60,1.1)
      for(const [x,z] of [[-3,-4],[8,-8],[10,6],[-11,8],[-2,9]])blocks(x,z,14,0)
      cart(3,-9,20,0);horse(4.4,-13,20,{y:0});for(let i=0;i<22;i++)person(-14+roll()*29,-14+roll()*25,roll()*360,{y:0,coat:['#8a6a48','#6f6a55','#8c4e3a','#a08a5e'][i%4]})
      for(let i=0;i<6;i++)person(-16+roll()*2,-22+roll()*.8+i*.01,roll()*360,{y:3.6,coat:'#8a6a48'})
      // The moat is still dry in the thought of the builders; the way in lies over planks.
      loose({ink:oak,kind:WOOD},()=>{k.beam([1,-1.2,-26],[1,-1,-88],3,.2);for(let z=-30;z>-88;z-=5)for(const s of [-1.3,1.3])k.beam([1+s,-5,z],[1+s,-1.2,z],.3)})
    })
    /* The castle, whole and as a ruin. Its outer walls hardly changed. */
    u({span:[1390,1e4]},()=>{
      named(['Curtain wall','Ringmauer'],['Two metres of smooth sandstone from Wadhurst. The large windows and the low ground show that comfort and looks counted as much as defence.','Zwei Meter glatter Sandstein aus Wadhurst. Große Fenster und die tiefe Lage zeigen, dass Wohnlichkeit und Aussehen so viel zählten wie Verteidigung.'],()=>{
        k.solid(wall,-6,10,{holes:[inner],top:paved,openings:[
          ...[-14.5,-11.4,14.5].flatMap(x=>[[[x,-22.8],.9,'slit',.18,1.4,1],...pair([x,-22.8],5)]),...[-15,-11,-7.5].flatMap(z=>[...pair([-20,z],5.2),[[-20,z],1,'slit',.18,1.4,1]]),...[7,11,15.5].flatMap(z=>[...pair([-21,z],5.2),[[-21,z],1,'slit',.18,1.4,1]]),
          ...[[-14.5,2.4,.8,2],[-10.5,4.6,.62,1.9],[6,3.2,1,3.4],[10,3.2,1,3.4]].map(([x,y,w,h])=>[[x,23.6],y,'pointed',w,h,.9,'glass']),
          ...[9,12.5,17].flatMap(z=>[...pair([20.6,z],5.2,.8,2.2),[[20.6,z],1,'pointed',.5,1.3,.9,'glass']])]})
        k.parapet(wall,10,{thick:.6,breast:.95,high:.95,merlon:1.5,gap:.75})
      })
      round(['North-west tower','Nordwestturm'],-20.3,-22.9,[225,270,315,0,45],[-18.6,-20.6],corner);round(['South-west tower','Südwestturm'],-22.2,24.9,[135,180,225,270,315],[-20.3,22.8],['Its foot holds the well, still fed by a spring, its top a dovecote with some 300 nesting holes.','In seinem Fuß liegt der Brunnen, noch heute von einer Quelle gespeist, oben ein Taubenschlag mit rund 300 Nischen.'])
      round(['North-east tower','Nordostturm'],22.8,-21.1,[0,45,90,135],[20.9,-19.2],corner);round(['South-east tower','Südostturm'],19.8,25.6,[90,135,180,225],[18.2,23.5],corner)
      named(['East tower','Ostturm'],['Next to the rooms of the lord and lady.','Neben den Räumen des Burgherrn und seiner Frau.'],()=>tower(rect(frame(22.6,1.9,2),7.4,6.4),14,{turret:[20.4,-.4],openings:[[[25.8,.4],1,'slit',.18,1.4,.9],...pair([25.8,2],5),...pair([25.8,2],9.3),...pair([22.5,-1.8],9.3),...pair([22.5,5.6],9.3)]}))
      named(['West tower','Westturm'],['It served the household on the west side.','Er gehörte zu den Räumen des Gesindes an der Westseite.'],()=>tower(rect(frame(-22.7,-.2,2),6.8,6.4),14,{turret:[-20.4,2],openings:[[[-25.8,-1],1,'slit',.18,1.4,.9],...pair([-25.8,.3],5),...pair([-25.8,.3],9.3),...pair([-22.6,3.2],9.3),...pair([-22.6,-3.6],9.3)]}))
      named(['Main gatehouse','Haupttor'],['Keyhole slots for guns, three portcullises and three pairs of doors behind each other, holes in the vault, and a gallery with openings above the gate. Over the arch stand the arms of Dallingridge.','Schlüssellochscharten für Geschütze, drei Fallgitter und drei Türpaare hintereinander, Löcher im Gewölbe und ein Wehrgang mit Öffnungen über dem Tor. Über dem Bogen stehen die Wappen der Dallingridge.'],()=>{
        tower([[-8.4,-24.7],[-6,-26.8],[-.7,-26.8],[-.7,-16.8],[-8.4,-16.8]],15.2,{openings:[[[-3.4,-26.8],.9,'slit',.2,1.2,.9],...pair([-3.4,-26.8],5,.8,2),...pair([-3.4,-26.8],10,.8,2),...pair([-8.4,-20.6],10),...pair([-4.6,-16.8],9.8)]})
        tower([[2.7,-26.7],[8.8,-26.6],[11.7,-24.1],[11.7,-16.6],[2.7,-16.6]],15.2,{openings:[[[5.6,-26.7],.9,'slit',.2,1.2,.9],...pair([5.6,-26.7],5,.8,2),...pair([5.6,-26.7],10,.8,2),...pair([11.7,-20.6],10),...pair([7,-16.6],9.8)]})
        k.solid([[-1,-25],[3,-25],[3,-17.4],[-1,-17.4]],-6,13.4,{top:lead,openings:[[[1,-25],.05,'pointed',2.5,4.2,1.7,'door'],...pair([1,-25],7.2,1.1,2.4),[[1,-17.4],.05,'pointed',2.5,3.8,1.5,'dark'],...pair([1,-17.4],7.2,1.1,2.4)]})
        // Arch with openings between the towers, and the shields under it.
        k.solid([[-1,-26.7],[3,-26.7],[3,-26],[-1,-26]],11.4,15.2);k.corbels([[3,-26.7],[-1,-26.7]],14.6,{closed:false,out:.35,every:.8,high:.6});k.parapet([[3,-26.7],[-1,-26.7]],15.2,{closed:false,out:.38,thick:.5,breast:.95,high:.85,merlon:1.2,gap:.6})
        u({ink:pale},()=>{k.vault(frame(1,-21.2,0),6,2.5,.05,2.6,4.5,{ribs:2,groin:true});for(const s of [-.85,0,.85])k.solid(rect(frame(1+s,-25.05,90),.24,.6),5.1,6)})
        loose({ink:'#4a4a48',kind:10},()=>{for(let x=-.1;x<=2.2;x+=.36)k.beam([x,3,-25.15],[x,4.2,-25.15],.07);k.beam([-.2,3.5,-25.15],[2.2,3.5,-25.15],.07)})
      })
      named(['Postern gate','Südtor'],['The back door led to the harbour on the river Rother. A second, wooden bridge crossed the moat here.','Die Hintertür führte zum Hafen am Fluss Rother. Hier überquerte eine zweite Holzbrücke den Graben.'],()=>{
        tower([[-5.5,21],[2.9,21],[2.9,27.7],[-5.5,27.7]],14.8,{turret:[-4,22.8],openings:[[[-1.3,27.7],.05,'pointed',2,3.4,1.4,'door'],...pair([-1.3,27.7],5.6,.9,2.2),...pair([-1.3,27.7],10,.9,2.2),...pair([-5.5,25.4],10),...pair([2.9,25.4],10)]})
        k.solid([[-1.9,27.5],[2.9,27.5],[2.9,31],[-1.9,31]],-6,-.1)
      })
      // Chapel wall with its three lancets, standing out from the eastern wall.
      k.solid([[20.4,-13],[23.6,-13],[23.4,-6.4],[20.4,-6.4]],-6,11.2,{top:lead,openings:[[[23.5,-9.7],4.2,'pointed',1,4,1,'glass'],[[23.5,-11.2],4.2,'pointed',.9,3.3,1,'glass'],[[23.5,-8.2],4.2,'pointed',.9,3.3,1,'glass']]})
    })
    /* Rooms around the courtyard until they were taken down after the Civil War */
    const door=(q,w=1.2,h=2.2)=>[q,.05,'pointed',w,h,.45,'door']
    const range=(ring,h,openings)=>k.solid(ring,-.1,h,{openings,top:['#8a7a60',WOOD]}),plain=(ring,a,b)=>u({ink:'#e2dac4',kind:PLASTER},()=>k.solid(ring,a,b,{inside:true}))
    const box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],tiled={ink:'#8d5a40',kind:TILES}
    u({span:whole},()=>{
      named(['Great hall','Großer Saal'],['The hall reached up to the roof. Three doors at its lower end led to the pantry, the buttery and through a passage to the kitchen; they still stand.','Der Saal reichte bis unter das Dach. Drei Türen am unteren Ende führten zu Speisekammer, Schenke und durch einen Gang zur Küche; sie stehen noch.'],()=>{
        k.solid(box(2,13.6,13.4,22),-.1,7.6,{holes:[box(2.7,14.4,12.6,21.4)],openings:[door([3.4,13.6],1.4,2.6),...[6.4,8.8,11.2].map(x=>[[x,13.6],1.7,'pointed',1.2,4,.6,'glass'])]})
        u(tiled,()=>k.roof(frame(7.7,17.8,90),11.4,8.4,7.6,3.6,{over:.3,gable:{ink:stone,kind:1}}))
        loose({ink:oak,kind:WOOD},()=>{for(let x=3.4;x<12.6;x+=2.2){k.beam([x,7.4,14.2],[x,7.4,21.5],.28);k.beam([x,7.4,14.4],[x,10.8,17.8],.22);k.beam([x,7.4,21.3],[x,10.8,17.8],.22);k.beam([x,5.4,14.5],[x,7.4,16.2],.2);k.beam([x,5.4,21.2],[x,7.4,19.4],.2)}for(const [x,l,z] of [[11.6,5,17.8]]){k.beam([x,.85,z-l/2],[x,.85,z+l/2],1,.08);for(const s of [-1,1])k.beam([x,0,z+s*2],[x,.85,z+s*2],.5,.1)}for(const z of [16.2,19.4]){k.beam([4.4,.8,z],[10,.8,z],.8,.07);for(const s of [-.75,.75])k.beam([4.4,.45,z+s],[10,.45,z+s],.28,.06)}})
        loose({ink:'#a08f74',kind:PAVING},()=>k.lid(box(2.7,14.4,12.6,21.4),.03))
        loose({ink:'#c0672f',kind:CLOTH},()=>k.beam([12.55,3,16],[12.55,3,19.6],.05,2.4))
      })
      named(['Kitchen','Küche'],['It also rose to the roof, with two fireplaces six metres wide between them and the oven in the wall.','Auch sie reichte bis unter das Dach, mit zwei großen Kaminen und dem Ofen in der Mauer.'],()=>{
        k.solid(box(-18.6,13.4,-7,22),-.1,7.6,{holes:[box(-17.8,14.2,-7.7,21.2)],openings:[door([-9,13.4]),...[-15.8,-12.6].map(x=>[[x,13.4],2,'pointed',1,3,.6,'glass'])]})
        u(tiled,()=>k.roof(frame(-12.8,17.7,90),11.6,8.6,7.6,3.6,{over:.3,gable:{ink:stone,kind:1}}));k.solid(rect(frame(-17.4,17.6,0),4.4,1.2),0,13.2);loose({ink:'#d9682c',kind:CLOTH},()=>{for(const q of [-.8,0,.8])k.cone(-16.5,17.6+q,.3,0,.1,1,6)})
      })
      named(['Pantry and buttery','Speisekammer und Schenke'],['Bread was handed out on one side, wine and beer on the other. The steward lived above.','Auf der einen Seite gab es Brot, auf der anderen Wein und Bier. Darüber wohnte der Verwalter.'],()=>{
        range(box(-7.2,13.5,2.2,22),6.8,[door([-4.4,13.5]),...pair([-1,13.5],1.2,.8,1.5),...pair([-4.4,13.5],4.3,.9,1.7),...pair([0,13.5],4.3,.9,1.7)]);plain(box(-6.7,14.2,-2.6,21.4),.05,3.1);plain(box(-2.2,14.2,1.6,21.4),.05,3.1);plain(box(-6.7,14.2,1.6,21.4),3.5,6.5);u(tiled,()=>k.roof(frame(-2.5,17.7,90),9.6,8.5,6.8,3.4,{over:.3,gable:{ink:stone,kind:1}}))
        u({part:'room'},()=>{for(let i=0;i<7;i++)barrel(-6+i%4*.9,20.6-Math.floor(i/4)*.9,.06)})
      })
      named(['Rooms of the lord','Räume des Burgherrn'],['The Dallingridge family lived on the upper floor between hall and chapel, with large windows over the moat.','Die Familie Dallingridge wohnte im Obergeschoss zwischen Saal und Kapelle, mit großen Fenstern über dem Graben.'],()=>{
        range(box(11.2,-6.2,19,14),6.8,[door([11.2,0]),door([11.2,9]),...[-4,3,6,12].map(z=>[[11.2,z],4.1,'pointed',1,1.9,.6,'glass']),...[-4,3,6].map(z=>[[11.2,z],1.3,'pointed',.8,1.4,.6,'glass'])])
        plain(box(12,-5.6,18.2,3.6),.05,3.1);plain(box(12,4.2,18.2,13),.05,3.1);plain(box(12,-5.6,18.2,3.6),3.5,6.5);plain(box(12,4.2,18.2,13),3.5,6.5);u(tiled,()=>k.roof(frame(15.1,3.9,0),20.2,7.8,6.8,3.4,{over:.3,gable:{ink:stone,kind:1}}))
      })
      named(['Chapel','Kapelle'],['It stands one floor up over a vaulted cellar. Its three lancets look east through the outer wall.','Sie liegt ein Stockwerk hoch über einem gewölbten Keller. Ihre drei Lanzettfenster blicken durch die Außenmauer nach Osten.'],()=>{
        k.solid(box(9.4,-14,20.6,-5.8),-.1,9.4,{openings:[door([9.4,-10],1.2,2.3),[[9.4,-10],4.4,'pointed',1.8,3,.6,'glass'],[[12.4,-5.8],4.6,'pointed',.9,2.4,.6,'glass']]});u({ink:'#e2dac4',kind:PLASTER},()=>{k.vault(frame(15,-9.9,90),10,6.6,.05,1.6,3.2,{ribs:3});k.vault(frame(15,-9.9,90),10,6.6,3.7,6.4,9,{ribs:4})});u(tiled,()=>k.roof(frame(15,-9.9,90),11.2,8.2,9.4,4,{over:.3,gable:{ink:stone,kind:1}}))
      })
      named(['Household and stables','Gesinde und Ställe'],['Servants, archers and horses had the west and north sides. Some rooms may have served a garrison.','Diener, Bogenschützen und Pferde hatten die West- und Nordseite. Einige Räume dienten vielleicht einer Besatzung.'],()=>{
        range(box(-18.4,-21.6,-11.2,13.6),6.4,[door([-11.2,-8]),door([-11.2,2]),door([-11.2,9]),...[-12,-4,5,12].map(z=>[[-11.2,z],4,'pointed',.8,1.6,.6,'glass']),[[-11.2,-1.4],1.3,'pointed',.7,1.3,.6,'glass']]);for(const [a,b] of [[-20.6,-9],[-8.4,2.6],[3.2,12.8]]){plain(box(-17.6,a,-11.9,b),.05,2.9);plain(box(-17.6,a,-11.9,b),3.3,6.1)}
        range(box(-11.6,-21.6,-7,-15),6.4,[door([-9.2,-15]),...pair([-9.2,-15],4)]);range(box(10.6,-21.6,19,-13.6),6.4,[...pair([10.6,-15.6],4)])
        u(tiled,()=>{k.roof(frame(-14.8,-4,0),35.2,7.2,6.4,3.2,{over:.3,gable:{ink:stone,kind:1}});k.roof(frame(-9.6,-18.3,90),7,6.6,6.4,2.9,{over:.3});k.roof(frame(14.8,-17.6,90),8.8,8,6.4,2.9,{over:.3})})
        for(const [x,z] of [[-15,-15],[-15,6],[15,9],[15,-1]]){k.solid(rect(frame(x,z),1.3,1.3),6,11.8);k.solid(rect(frame(x,z),1.6,1.6),11.7,12)}
        u({part:'room'},()=>{for(let i=0;i<4;i++)horse(-15,-18.6+i*2.3,90,{y:.06})})
      })
      k.solid(box(-11,-15.6,11,13.4),-.2,.06,{top:['#a2967c',PAVING]});for(const [x,z,t] of [[2,-4,40],[3,-3,220],[-5,6,90],[6,8,0],[-6,-9,150]])person(x,z,t,{y:.06,coat:['#7d2f2a','#39506b','#6d6a3e'][Math.floor(roll()*3)]})
      cart(-2,0,60,.06);horse(-6,-3,70,{y:.06,saddle:'#7d2f2a'});for(let i=0;i<4;i++)barrel(-9.8+i*.8,11.8,.06)
      banner(1,-21,13.4,{h:8,wide:3.2,high:2.2,ink:'#efe9d8',mark:'cross',markInk:'#8e2b24'})
      for(const [x,z,t] of [[-12,-22,0],[14,22.6,180],[19.4,14,90],[-20,-12,270]])person(x,z,t,{y:10,helmet:true,spear:true,coat:'#6d2b27'})
    })
    // The ruin: stumps of the inner walls, the three doors of the hall, ivy.
    u({span:ruin},()=>{
      const bit=(x0,z0,x1,z1,h,openings=[])=>{const l=Math.hypot(x1-x0,z1-z0);let s=0,i=0;while(s<l){const w=Math.min(l-s,openings.length?l:1.4+roll()*1.8),a=s/l,b=(s+w)/l,p=t=>[x0+(x1-x0)*t,z0+(z1-z0)*t],m=[...p((a+b)/2)];k.solid(rect(frame(...m,Math.atan2(x1-x0,-(z1-z0))*57.2958),w+.02,.8),-.1,openings.length?h:h*(.55+roll()*.7),{openings});s+=w;i++}}
      named(['Inner walls','Innere Mauern'],['After the Civil War the castle was stripped of all that could be sold. Lead, timber and floors are gone; fireplaces hang high in the walls.','Nach dem Bürgerkrieg wurde alles Verkäufliche aus der Burg geholt. Blei, Balken und Böden sind fort; Kamine hängen hoch in den Wänden.'],()=>{
        bit(-11.2,-14,-11.2,13,1.6);bit(-11,13.5,-7.2,13.5,2.4);bit(-7.2,13.5,-7.2,21.6,4.4);bit(2,14,2,21.6,4.8,[[[2.4,15.6],.1,'pointed',1.1,2.3,.7,'dark'],[[2.4,17.8],.1,'pointed',1.1,2.3,.7,'dark'],[[2.4,20],.1,'pointed',1.1,2.3,.7,'dark']]);bit(3.4,13.6,11.4,13.6,1.8);bit(11.2,-6,11.2,13.4,1.9);bit(9.4,-14,9.4,-6,1.2);bit(10,-14,20,-14,3.4);bit(11.6,-5.8,20,-5.8,2.6);bit(12,4,18,4,3)
      })
      // Ivy as it was drawn around 1830.
      u({span:[1830,1916]},()=>loose({ink:'#4d5f34',kind:14},()=>{for(const [x,z,a,h,r] of [[-20.3,-22.9,300,12,4.4],[-22.2,24.9,230,14,4.4],[22.8,-21.1,40,9,4.4],[19.8,25.6,150,13,4.4],[19.8,25.6,200,8,4.4]])for(let i=0;i<34;i++){const t=(a+(roll()-.5)*60*(1.2-i/40))*Math.PI/180,y=-1.8+i/34*h,s=.7+roll()*.7;k.cone(x+Math.sin(t)*(r+.15),z-Math.cos(t)*(r+.15),s*.7,s,y-.4,y+.2,6);k.cone(x+Math.sin(t)*(r+.15),z-Math.cos(t)*(r+.15),s,.1,y+.2,y+1,6)}for(let i=0;i<26;i++){const x=-18+i*1.4;if(x>-9&&x<12.5)continue;const y=9.4+roll();k.cone(x,-23,.9,.1,y,y+1.1,6);k.cone(x,-23.1,.3,.9,y-2.4-roll()*3,y,6)}}))
      u({span:[1830,1916]},()=>{for(const [x,z,h] of [[-4,2,6],[5,-3,7.5],[6,6,5]])tree(x,z,{y:-.1,h})})
      for(const [x,z,t] of [[1,-34,0],[2.2,-34.5,0],[-3,4,120]])person(x,z,t,{y:z<-30?-.85:0,coat:['#3a3d46','#8c6f8b','#5d5340'][Math.floor(roll()*3)]})
    })
    /* Ways over the moat */
    named(['Barbican and octagon','Barbakane und Achteck'],['A bridge from the western bank turned at a right angle on this stone island, in full view of the archers, and then led through the barbican to the gate.','Eine Brücke vom Westufer knickte auf dieser steinernen Insel rechtwinklig ab, im Blick der Bogenschützen, und führte dann durch die Barbakane zum Tor.'],()=>{
      const eight=arc(2.2,-56.2,5.8,22.5,382.5,8);k.solid(eight,-7,-.9,{out:.4,top:grass})
      k.solid([[-2.3,-48],[4.4,-48],[4.4,-38],[-2.3,-38]],-7,-.7,{out:.4,top:paved})
      u({span:whole},()=>{
        k.solid([[-2,-47.4],[4.1,-47.4],[4.1,-39],[-2,-39]],-1,7,{top:lead,openings:[[[1,-47.4],-.65,'pointed',2.4,3.6,1.6,'door'],[[1,-39],-.65,'pointed',2.4,3.6,1.6,'dark'],...pair([1,-47.4],4,.9,1.8),...pair([-2,-43],4),...pair([4.1,-43],4)]});k.corbels([[-2,-47.4],[4.1,-47.4],[4.1,-39],[-2,-39]],6.5,{out:.4,every:.95,high:.6});k.parapet([[-2,-47.4],[4.1,-47.4],[4.1,-39],[-2,-39]],7.05,{out:.42,thick:.5,breast:.8,high:.85,merlon:1.2,gap:.6})
        k.solid(rect(frame(2.2,-51,0),1,4.6),-7,-.8)
      })
      u({span:ruin},()=>{k.solid([[-2,-47.4],[-.6,-47.4],[-.6,-42],[-2,-42]],-1,2.6);k.solid([[-.6,-47.4],[1,-47.4],[1,-46.4],[-.6,-46.4]],-1,.6)})
    })
    const deck=(a,b,w,y=-.8)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/3.6),s=[(b[1]-a[1])/l*w*.42,-(b[0]-a[0])/l*w*.42];loose({ink:oak,kind:WOOD},()=>{k.beam([a[0],y,a[1]],[b[0],y,b[1]],w,.22);for(const m of [-1,1]){k.beam([a[0]+s[0]*m,y+1,a[1]+s[1]*m],[b[0]+s[0]*m,y+1,b[1]+s[1]*m],.12);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n+s[0]*m,z=a[1]+(b[1]-a[1])*i/n+s[1]*m;k.beam([x,-5,z],[x,y+1,z],.24)}}})}
    u({span:whole},()=>{deck([1,-26.5],[1,-39],2.8,-.35);deck([1,-47.6],[1.6,-51],2.8);deck([-3,-56.2],[-51,-57.4],3);deck([.5,30.6],[.5,66],2.6);for(const [x,z,t] of [[-20,-56.4,90],[-24,-57,90],[-28,-56.6,90]])horse(x,z,t,{y:-.7,saddle:'#7d2f2a'});cart(-36,-57,90,-.7)})
    u({span:ruin},()=>{k.solid([[-.6,-51.4],[2.6,-51.4],[2.6,-26],[-.6,-26]],-7,-.85,{top:paved});deck([2.2,-61.4],[2.2,-90],2.6)})
    k.water(moat.map(([x,z])=>{const l=Math.hypot(x,z);return [x*(1+1.2/l),z*(1+1.2/l)]}),WATER)
    // Water lilies, trees and the river meadows.
    loose({ink:'#6d8246',kind:14},()=>{for(let i=0;i<260;i++){const c=[[-40,40],[42,-60],[-38,-40],[40,48],[46,10]][i%5],x=c[0]+(roll()+roll()-1)*13,z=c[1]+(roll()+roll()-1)*13;if(within(moat,x,z)&&edge(x,z)>2)k.lid(arc(x,z,.25+roll()*.35,0,360,7),WATER+.03+roll()*.01)}})
    boat(-34,8,WATER,20,{long:4})
  })
  for(let i=0;i<900;i++){const a=roll()*6.2832,d=78+roll()**.7*470,x=Math.cos(a)*d,z=Math.sin(a)*d;if(within(moat,x,z)||edge(x,z)<9||z>70&&roll()<.8||Math.abs(x+60)<16&&z>-70&&z<-40)continue;roll()<.3?tree(x,z,{kind:'bush',h:1.4+roll()*1.8,ink:'#5a6b35'}):tree(x,z,{h:7+roll()*7,ink:['#55683a','#617440','#4c6034','#6c7a45'][i%4]})}
  for(let i=0;i<14;i++)person(-62-roll()*40,-62+roll()*20,90,{coat:['#7a6a52','#5f6b58','#7c4438'][i%3]})
  void [at,lean]
}

export const castle={
  id:'bodiam',name:['Bodiam Castle','Bodiam Castle'],place:['England','England'],spot:[0.54353,51.00227],zero:6.5,dem:'bodiam',usual:1392,seed:11,reach:100,
  soil:{uGrass:'#5c7038',uDry:'#7d8450',uSoil:'#74694a',uRock:'#7d7a5c',uTree:'#3d5228'},sun:[205,40],air:['#86acd2','#dbe4e6'],haze:.00016,
  stages:[
    [1386,['Building site','Baustelle'],['Masons, a treadwheel crane and scaffolds: the walls grow on an artificial island.','Maurer, ein Tretradkran und Gerüste: Die Mauern wachsen auf einer künstlichen Insel.']],
    [1392,['Seat of a knight','Sitz eines Ritters'],['The new castle is finished in a few years. Hall, kitchen, chapel and rooms stand around the court.','Die neue Burg ist in wenigen Jahren fertig. Saal, Küche, Kapelle und Wohnräume stehen um den Hof.']],
    [1830,['Ruin under ivy','Ruine unter Efeu'],['Emptied after the Civil War, the castle becomes a favourite of painters and travellers.','Nach dem Bürgerkrieg ausgeräumt, wird die Burg zum Liebling von Malern und Reisenden.']],
    [1920,['Repaired by Lord Curzon','Von Lord Curzon gesichert'],['Curzon buys the castle in 1917, clears ivy and trees and secures the walls. In 1925 he leaves it to the National Trust.','Curzon kauft die Burg 1917, lässt Efeu und Bäume entfernen und die Mauern sichern. 1925 vermacht er sie dem National Trust.']]
  ],
  home:[[0,2,-4],328,22,150],cover:[[0,3.5,-4],332,13,112],mini:{view:[[0,0,0],330,26,200],foot:-2.2},
  sights:[
    [['Main gate','Haupttor'],[1,5,-26],352,7,42],[['Courtyard','Hof'],[0,2,2],20,48,44,1392],[['Great hall','Großer Saal'],[6,3,14],350,20,22,1392],
    [['Bridge with a bend','Brücke mit Knick'],[-12,0,-50],312,20,62,1392],[['From the river','Vom Fluss'],[0,5,24],192,8,85],[['Building site','Baustelle'],[-2,3,-6],330,34,62,1386],[['Ivy','Efeu'],[-10,5,-20],320,9,52,1830]
  ],
  cuts:[[['Hall and kitchen','Saal und Küche'],[0,-1],-17.8,[[-1,4,18],2,9,56]],[['Chapel and lord’s rooms','Kapelle und Räume des Herrn'],[-1,0],-15,[[15,4,0],272,9,58]],[['Through the gate','Durch das Tor'],[1,0],1,[[1,3,-14],88,8,74]]],
  story:[['Edward Dallingridge had grown rich as a captain in the war against France. In 1385 the king allowed him to fortify his house near the Sussex coast. Whether Bodiam was built for war or mainly to impress is still debated.','Edward Dallingridge war als Hauptmann im Krieg gegen Frankreich reich geworden. 1385 erlaubte ihm der König, sein Haus nahe der Küste von Sussex zu befestigen. Ob Bodiam für den Krieg gebaut wurde oder vor allem Eindruck machen sollte, ist bis heute umstritten.']],
  themes:[['H',['Hundred Years’ War','Hundertjähriger Krieg']]],
  about:['Outlines follow the surveyed walls. The width and height of the towers and the thickness of the walls are published; other heights are estimates from photographs. The rooms follow the marks they left in the walls, but their roofs and furniture, the building site and the ivy are reconstructions.','Die Umrisse folgen den vermessenen Mauern. Breite und Höhe der Türme und die Stärke der Mauern sind veröffentlicht; andere Höhen sind nach Fotografien geschätzt. Die Räume folgen den Spuren, die sie an den Mauern hinterließen, doch Dächer, Einrichtung, Baustelle und Efeu sind Rekonstruktionen.'],
  sources:[['Simpson, The Moated Homestead, Church and Castle of Bodiam, 1931','https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-285-1/dissemination/pdf/Vol_72_1931/SAC072_Simpson.pdf'],['Historic England','https://historicengland.org.uk/listing/the-list/list-entry/1044134']],
  land,build
}
