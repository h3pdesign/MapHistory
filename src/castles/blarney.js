import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {ruins} from './ruin.js'
import {arc,at,frame,PAVING,PLAIN,rect,RUBBLE,SLATE} from './kit.js'
import {face} from './facade.js'

// Blarney Castle, drawn by hand on outlines from OpenStreetMap; heights are scaled from photographs, one to two metres off. Level 0
// is the path at the southern entrance, about 45 m above the sea. In the frame of the tower a runs north and b east.
const STONE='#a39c8d',TRIM='#b8b1a1',ROOF='#6a6d70',BRICK='#b8a592'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,slit,door}=isles(k,ground,{stone:STONE,trim:TRIM,roof:ROOF}),{rows,loose,arch}=m,{wall,line,crag}=ruins(k,ground),{person}=p,u=k.using
  const f=frame(2.2,4.6,345.1),g=(a,b)=>at(f,a,b),box=(a0,a1,b0,b1)=>[g(a0,b0),g(a0,b1),g(a1,b1),g(a1,b0)]
  // The sides of the tower as seen from outside; u counts from the left.
  const N=10.7,E=6.5,east=face(g(-N,E),g(N,E)),west=face(g(N,-E),g(-N,-E)),south=face(g(-N,-E),g(-N,E)),north=face(g(N,E),g(N,-E))
  const two={n:2,w:.52,h:1.3,gap:.14,kind:'rect',back:'dark',deep:.6,over:false,sill:true,frame:[TRIM,.18],hood:'flat'},three={...two,n:3,w:.42},big={...two,n:1,w:1.5,h:2.4,hood:undefined},thin={...slit,h:1.3}
  const tri=(...q)=>k.tri(...q,q.map(c=>[c[0]+c[2],c[1]]))
  /** Stepped battlements in the Irish manner on a breastwork that stands `out` metres before a side, carried by long pointed corbels. */
  const crest=(e,a,b,y,{out=.75,step=2.3,corbels=true,high=2}={})=>{
    const bit=(s,t,y0,y1,o=out,i=out-.55)=>k.solid([e.at(s,o),e.at(t,o),e.at(t,i),e.at(s,i)],y0,y1),n=Math.max(1,Math.round((b-a)/step)),w=(b-a)/n
    bit(a,b,y,y+high)
    for(let i=0;i<=n;i++){const c=a+i*w,s=Math.max(a,c-.62),t=Math.min(b,c+.62);loose(TRIM,PLAIN,()=>{bit(s,t,y+high,y+high+.5);bit(Math.max(a,c-.28),Math.min(b,c+.28),y+high+.5,y+high+1.1)})
      if(corbels){const q=o=>v=>{const [x,z]=e.at(c+v,o);return [x,z]};loose(TRIM,PLAIN,()=>{const [p0,p1,r0,r1]=[q(out)(-.2),q(out)(.2),q(-.05)(-.2),q(-.05)(.2)],top=y+.02,low=y-2.5,v=([x,z],h)=>[x,h,z],l0=q(.05)(-.09),l1=q(.05)(.09);k.quad(v(l0,low),v(l1,low),v(p1,top-.35),v(p0,top-.35));k.quad(v(p0,top-.35),v(p1,top-.35),v(p1,top),v(p0,top));tri(v(l1,low),v(r1,top),v(p1,top-.35));tri(v(r1,top),v(p1,top),v(p1,top-.35));tri(v(l0,low),v(p0,top-.35),v(r0,top));tri(v(r0,top),v(p0,top-.35),v(p0,top))})}}
  }
  u({ink:STONE,kind:RUBBLE},()=>{
    u(story(['Tower house','Wohnturm'],['The great tower was added to an older slim one, and both now form one body on the rock. At the foot the walls are up to 5.5 m thick, and they lean inwards as they rise. Inside, the Great Hall, the Earl’s bedroom, the kitchen and the chapel lay above each other; the floors are gone.','Der große Turm wurde an einen älteren, schmalen angebaut; beide bilden heute einen Körper auf dem Fels. Am Fuß sind die Mauern bis zu 5,5 m dick, und nach oben neigen sie sich nach innen. Innen lagen die große Halle, das Schlafzimmer des Grafen, Küche und Kapelle übereinander; die Böden fehlen.']),()=>{
      const r=box(-N,N,-E,E),W=24
      k.solid(r,-5,W,{out:1.5,holes:[box(-7.6,3.4,-3.4,3.4)],top:['#8d877a',PAVING],openings:[
        ...rows(south,[[5.5,[5.6],big],[12.9,[5.4],three],[16.9,[5.6],three],[21.2,[5.8],two]]),
        ...rows(east,[[6.8,[7.6,14.8],two],[13.8,[9],two],[17.6,[8.7],two],[21.4,[8.2,14.4],two],[9.2,[20.4],thin],[11.2,[13.2],{...thin,h:.8}],[12.4,[20],thin],[13.2,[15.2],{...thin,h:1.9}],[15.6,[19.7],thin],[16.4,[16.4],thin],[18.8,[15.8,19.4],thin],[21.8,[19.5],thin]]),
        ...rows(west,[[8,[6,13.4],two],[13.4,[12.6,17.4],three],[17.6,[11.4,17],two],[21.2,[9.4,16.6],two],[5,[3.4],thin],[10.6,[4],thin],[15.4,[3.4],thin]]),
        ...rows(north,[[21.2,[4.2],{...two,w:.38,h:2.2}],[20,[10.6],{...two,w:.42,h:1.7}],[18,[2,8.2],thin],[17.4,[4],thin],[13.4,[2,4],{...thin,h:1.6}],[12.8,[6],{...big,w:.75,h:.65}],[12.4,[8.3],thin],[11.6,[10.9],{...thin,h:1.6}],[10,[5.9],{...big,w:.9,h:.6}],[9.3,[2,8.3],thin],[8.6,[4],thin],[6.9,[8.2],{...thin,h:.8}],[5.9,[2,3.9],thin],[4.4,[6.1],{...big,w:1.2,h:1.1}],[5.5,[9],{...big,w:.7,h:1.4}],[3.8,[12.1],{...big,w:.75,h:.75}],[1,[3.4],{...two,w:.3,h:.95}],[-.8,[4.8],{...thin,w:.42,h:2.6}]])]})
      crest(south,-.75,2*E+.75,W);crest(east,-.75,15.6,W);crest(west,5.8,2*N+.75,W)
      // The older tower at the northern end: its battlements are broken, highest at the corner in the north-east.
      const worn=(p,q,tops)=>{const [a,b]=[g(...p),g(...q)];line(a,b,.7,tops.map(([t,h])=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,W+h]),{rag:.35,step:.75,foot:W-.05})}
      worn([4.6,E-.35],[N,E-.35],[[0,2.6],[.3,1.7],[.5,3.4],[.8,4.4],[1,4.8]]);worn([N-.35,E],[N-.35,-E],[[0,4.8],[.13,4.4],[.2,3.6],[.27,2.2],[.34,2],[.39,3.6],[.5,3.8],[.56,2.8],[.62,1.3],[.8,1.2],[.9,1.6],[1,2.4]]);worn([N,.35-E],[-5,.35-E],[[0,2.4],[.2,1.4],[.6,2],[1,2.4]])
      // The capped head of a stair, and the bay window of the Earl’s bedroom on its three corbels.
      const [cx,cz]=g(N-4.2,-3.4);k.solid(arc(cx,cz,1.25,0,360,10),W-.05,W+3.4);k.cone(cx,cz,1.4,.35,W+3.4,W+4.5,10)
      const bay=(a,b,o,i=.2)=>[north.at(a,o),north.at(b,o),north.at(b,i),north.at(a,i)],pane={...two,n:3,w:.42,h:1.5,back:'dark',deep:.3,sill:false,hood:undefined}
      loose(TRIM,PLAIN,()=>{k.solid(bay(9.6,11.6,1.95),4.6,7.8,{openings:rows(face(north.at(9.6,1.95),north.at(11.6,1.95)),[[5.95,[1],pane]])});k.solid(bay(9.45,11.75,2.1),7.8,8.05);k.solid(bay(9.5,11.7,2.05),5.6,5.75)
        for(const u of [9.75,10.6,11.45]){const v=(d,o,h)=>{const [x,z]=north.at(u+d,o);return [x,h,z]},l0=v(-.08,1.1,2.8),l1=v(.08,1.1,2.8),p0=v(-.16,1.9,4.4),p1=v(.16,1.9,4.4),r0=v(-.16,.8,4.62),r1=v(.16,.8,4.62),t0=v(-.16,1.9,4.62),t1=v(.16,1.9,4.62);k.quad(l0,l1,p1,p0);k.quad(p0,p1,t1,t0);tri(l1,r1,p1);tri(r1,t1,p1);tri(l0,p0,r0);tri(r0,p0,t0)}})
      loose(ROOF,SLATE,()=>k.solid(bay(9.5,11.7,2.05),8.05,8.6))
      // A chimney with an arch stands on the walk.
      const c=frame(...g(.4,4.6),345.1);k.solid(rect(c,2,.8),W,W+2.6);for(const s of [-.75,.75])k.solid(rect(frame(...at(c,s,0),345.1),.5,.8),W+2.6,W+4);k.solid(rect(c,2.2,.95),W+4,W+4.4)
    })
    u(story(['Blarney Stone','Stein von Blarney'],['The stone is built into the southern battlements, below the breastwork. Whoever wants to kiss it lies down and bends backwards over the gap between wall and breastwork, held by a helper. The kiss is said to give the gift of eloquence.','Der Stein ist in die südliche Zinnenmauer eingebaut, unterhalb der Brüstung. Wer ihn küssen will, legt sich hin und beugt sich rückwärts über den Spalt zwischen Mauer und Brüstung, von einem Helfer gehalten. Der Kuss soll Beredsamkeit verleihen.']),()=>{
      loose('#7f8a94',PLAIN,()=>{const e=south,s=E;k.solid([e.at(s-.6,.8),e.at(s+.6,.8),e.at(s+.6,.2),e.at(s-.6,.2)],23.9,24.5)})
    })
    u(story(['Entrance','Eingang'],['A low forework guards the only door. Attackers had to turn here under the holes from which the defenders could strike them.','Ein niedriger Vorbau schützt die einzige Tür. Angreifer mussten hier unter Öffnungen wenden, durch die man sie von oben treffen konnte.']),()=>{
      const r=[[9.2,7.6],[15.5,4.8],[18,9.4],[11.4,13.4]],s=face([11.4,13.4],[18,9.4]);k.solid([[9.2,7.6],[15.5,4.8],[18,9.4],[11.4,13.4]],-1.4,6.6,{out:.35,top:['#8d877a',PAVING],openings:rows(s,[[.05,[4.9],{...door,kind:'pointed',w:1.35,h:2.7,back:'dark',deep:1}],[4.1,[3.6],{...big,w:.8,h:1.6}],[2.7,[2.6],{...thin,h:.5}]])})
      loose(TRIM,PLAIN,()=>arch(s,4.9,0,1.75,.72,.22,.1,8));wall(r,[[9.2,7.6,7.6],[18,9.4,7.1],[11.4,13.4,7.5]],{rag:.5,step:1,foot:6.4,inner:[r.map(([x,z])=>[13.5+(x-13.5)*.78,8.8+(z-8.8)*.78])]})
    })
    /* ---- The Court ---- */
    u(story(['The Court','The Court'],['In the 18th century the Jefferyes family built a house in the Gothic taste against the old tower. It burned down about 1820. The round stair tower with its brick lantern and the bowed end of the house still stand.','Im 18. Jahrhundert baute die Familie Jefferyes ein Haus im gotischen Geschmack an den alten Turm. Es brannte um 1820 ab. Der runde Treppenturm mit seiner Laterne aus Ziegeln und das gerundete Ende des Hauses stehen noch.']),()=>{
      const [x,z,r]=[22.3,-7.4,2.3],low=ground(x,z)-1.5,q=arc(x,z,r,5,365,12);k.solid(q,low,10,{out:.25,openings:[[65,-5,'round',.8,2.2,.7,'dark'],...[-2.8,.8,5.8].flatMap(y=>[[125,y,'rect',.8,1.7,.6,'dark'],[215,y+.4,'rect',.7,1.5,.6,'dark'],[35,y+.6,'rect',.7,1.5,.6,'dark']])]})
      loose(TRIM,PLAIN,()=>k.band(q,0,k.lengthOf(q,true),-.05,.25,9.8,10.2,{closed:true}))
      const top=arc(x,z,2.05,22.5,382.5,8);u({ink:BRICK},()=>wall(top,14,{rag:.08,step:2,foot:10.1,inner:[arc(x,z,1.6,22.5,382.5,8)],windows:[0,45,90,135,180,225,270,315].map(a=>[x+2.05*Math.sin(a*Math.PI/180),z-2.05*Math.cos(a*Math.PI/180),10.5,1,2.7,'pointed'])}))
      loose(TRIM,PLAIN,()=>{k.band(top,0,k.lengthOf(top,true),-.5,.22,13.8,14.2,{closed:true});k.band(top,0,k.lengthOf(top,true),-.05,.12,13.2,13.35,{closed:true})});u({ink:'#8f9c8b',kind:PLAIN},()=>k.cone(x,z,2.2,.2,14.2,14.5,16))
      // What stands of the house: a tall stump beside the stairs and the bowed end above the slope.
      line([20.8,-6.8],[16.6,-5.2],1.5,[[20.8,-6.8,9.4],[18.4,-5.9,8],[16.6,-5.2,3.4]],{rag:.5,step:.8,windows:[[18.6,-6,-2.6,1,2.6,'rect']]})
      const bow=[[8,-14.2],[8.6,-17],[9.9,-18.1],[13,-18.8],[15.3,-18.1],[16.6,-16.1],[17.2,-12.6],[17.7,-9],[20.4,-7.4]],tops=[2.4,3.6,4.4,4.8,4.6,4.2,3,2.4,2.6];for(let i=0;i<bow.length-1;i++){const [a,b]=[bow[i],bow[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],e=.3/l;line([a[0]-(b[0]-a[0])*e,a[1]-(b[1]-a[1])*e],[b[0]+(b[0]-a[0])*e,b[1]+(b[1]-a[1])*e],.9,[[...a,tops[i]],[...b,tops[i+1]]],{rag:.7,step:.9,sink:2.6,windows:i===3?[[...mid,ground(13,-19.6)+.3,1.3,2.4,'round','dark']]:[]})}
      // The wall that holds the yard above the lower lawn in the east.
      line([15.4,5.2],[16.2,.6],1.3,[[15.4,5.2,6.2],[16.2,.6,3.6]],{rag:.5,step:.9,sink:4});line([16.2,.8],[17,-5],1.3,[[16.2,.8,3.2],[17,-5,.8]],{rag:.5,step:.9,sink:4});line([17,-4.8],[17.7,-9.4],1.2,[[17,-4.8,.8],[17.7,-9,1.6]],{rag:.5,step:.9,sink:4})
      line([5.6,-7.2],[5.3,-11.6],1,[[5.6,-7.2,5],[5.3,-11.6,3.4]],{rag:.5});line([5.3,-11.6],[8.4,-12.6],1,[[5.3,-11.6,3.4],[8.4,-12.6,4.2]],{rag:.5})
    })
    /* ---- Outworks ---- */
    u(story(['Lookout tower and walls','Wachtturm und Mauern'],['Remains of the walls that once enclosed a yard of several acres around the castle.','Reste der Mauern, die einst einen großen Hof um die Burg einschlossen.']),()=>{
      const y=ground(47,-23.2),t=arc(47,-23.2,2,0,360,14);wall(t,y+6.4,{rag:.4,step:.8,inner:[arc(47,-23.2,1.3,0,360,14)],windows:[[47,-21.2,y+.1,.9,2,'round'],[47,-25.2,y+3.4,.4,1.2,'slit'],[49,-23.2,y+3.4,.4,1.2,'slit'],[45,-23.2,y+3.4,.4,1.2,'slit']]})
      const along=(path,h)=>{for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]];line(a,b,.9,[[...a,ground(...a)+h],[...b,ground(...b)+h]],{rag:.25})}}
      along([[-55,-9],[-42,-9.8],[-28,-10.6],[-13.1,-11.5]],3.2);along([[25.5,13.7],[31.3,25.6]],2.6)
    })
  })
  // The rock below the northern and western side.
  u({ink:'#8d877b',kind:PLAIN},()=>{for(const [x,z,l,w,t,h] of [[-5,-9.5,9,5.4,75,-1.6],[2.5,-12.4,8,5,75,-1.8],[-1,-14.5,6,3.4,60,-5],[-9,-13,5,4,20,-6],[-11,-1,7,5,345,-1.4],[-9,8,8,4.6,345,-1.8],[-11,-7,6,5,30,-2.4]])crag(x,z,l,w,t,Math.min(ground(x,z),-6)-6,h,{lean:.35,n:11,rows:6,tip:.55})})
  for(const q of [[14.8,16.4],[16,17],[23,18],[-4,24],[30,-2],[-3,-25],[8,-22]])person(...q)
}

export const castle=surveyed({
  id:'blarney',name:['Blarney Castle','Blarney Castle'],place:['Ireland','Irland'],spot:[-8.5709,51.9291],zero:45,survey:200,reach:140,office:'ie',seed:13,woods:[420,.04],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-13,-13],[2,-22],[16,-22],[28,-10],[24,2],[22,10],[12,18],[-2,21],[-8,18]],"rise":[[2,4,0.4],[-1,20,0.2],[12,18,0],[17,13,-0.1],[23,14,-1.4],[15,1,0],[15.4,-6,-0.4],[18.6,0,-5],[19,-6,-5.2],[20,6,-3.4],[24,2,-5.4],[28,-8,-5.8],[14,-12,-1.6],[14,-21,-12.6],[25,-15,-9.4],[4,-9,-1.4],[-9,-6,-3.4],[-11,8,-3],[-9,18,-0.8],[-5,-17,-12.4],[6,-21,-12.8],[-16,0,-6.6],[-20,14,-3.6],[-3,-25,-13.4],[22,-24,-12.6],[37,-18,-10],[47,-23,-9.4],[-37,-18,-12.4],[-60,-14,-11.4],[-60,2,-7.4],[-26,-5,-8.6],[-27,22,-2],[-55,30,-1.6],[0,40,1],[30,34,-1.4],[52,40,-1.6],[52,10,-5.6],[63,0,-6],[40,0,-6],[34,14,-4.4],[60,-30,-13],[20,-37,-14.2],[-10,-40,-14.4],[-24,-32,-14.4],[-62,-30,-14],[0,-54,-14],[30,-56,-13.6],[60,-60,-13],[-40,-60,-14.2],[-40,60,2],[20,70,2.4]],"paving":[[[-3,18],[10,17],[20,12],[24,20],[8,23],[-3,23]]]},
  soil:{uGrass:'#5e8038',uDry:'#83924f',uSoil:'#7a705a',uRock:'#8b8579',uTree:'#436030',uPath:'#aca492'},air:['#86a9c9','#dfe6e8'],sun:[205,40],
  clear:(x,z)=>z>-14&&z<64&&x>-16&&x<60&&!(z<10&&x<16),
  look:{wall:['#cfc6b1',PLAIN],roof:['#5f6468',SLATE],trim:'#e8e2d2',eaves:.3,windows:{wide:1,high:1.4,every:3.2,story:2.8}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The tower of the MacCarthy on its rock, with the ruins of a later house beside it.','Der Turm der MacCarthy auf seinem Felsen, daneben die Ruinen eines späteren Hauses.']]],
  home:[[8,9,3],140,2,66],mini:{view:[[4,8,2],150,22,110],foot:-14},
  sights:[
    [['Entrance in the south','Eingang im Süden'],[6,11,10],168,3,48],[['East side and the Court','Ostseite und The Court'],[11,8,-2],80,4,60],[['From the river','Vom Fluss'],[4,5,-6],30,-4,74],[['West side on the rock','Westseite auf dem Fels'],[0,8,4],272,4,66],
    [['Battlements with the Blarney Stone','Zinnen mit dem Stein von Blarney'],[4,24,12],175,24,34],[['Stair tower with brick lantern','Treppenturm mit Ziegellaterne'],[20,5,-8],100,4,34],[['From above','Von oben'],[4,4,0],160,55,130]
  ],
  story:[
    ['Cormac MacCarthy, lord of Muskerry, built the present castle in 1446. Two older ones are said to have stood here, the first of timber. Queen Elizabeth I is said to have called the endless polite excuses of its lord nothing but Blarney, and the word came to mean flattering talk.','Cormac MacCarthy, Herr von Muskerry, baute die heutige Burg 1446. Zwei ältere sollen hier gestanden haben, die erste aus Holz. Königin Elisabeth I. soll die endlosen höflichen Ausreden ihres Herrn „Blarney“ genannt haben, und das Wort steht seither für schmeichelnde Rede.'],
    ['In 1646 Lord Broghill took the castle with his guns for the English Parliament. The MacCarthy got it back and lost it for good after the battle of the Boyne in 1690. The Jefferyes family bought it in the early 18th century. Through marriage it came to the Colthurst family, who built Blarney House nearby in 1874.','1646 nahm Lord Broghill die Burg mit seinen Kanonen für das englische Parlament ein. Die MacCarthy erhielten sie zurück und verloren sie nach der Schlacht am Boyne 1690 endgültig. Anfang des 18. Jahrhunderts kaufte sie die Familie Jefferyes. Durch Heirat kam sie an die Familie Colthurst, die 1874 in der Nähe Blarney House baute.']
  ],
  about:['Outlines come from OpenStreetMap. No open laser scan could be read for this place, so heights are scaled from photographs, one to two metres off, and the rock and the ground are estimated. The south, east and north sides and the stair tower follow photographs, most windows of the west side are estimated. The inside of the tower is only an empty shaft here.','Die Umrisse stammen aus OpenStreetMap. Für diesen Ort ließ sich kein offener Laserscan lesen, daher sind die Höhen aus Fotografien abgemessen, auf ein bis zwei Meter genau, und Fels und Gelände sind geschätzt. Süd-, Ost- und Nordseite sowie der Treppenturm folgen Fotografien, die meisten Fenster der Westseite sind geschätzt. Das Innere des Turms ist hier nur ein leerer Schacht.'],
  sources:[['Blarney Castle, history and tour','https://blarneycastle.ie/pages/explore-blarney-castle'],['Journal of the Cork Historical and Archaeological Society, 1896','https://www.corkhist.ie/wp-content/uploads/jfiles/1896/b1896-086.pdf']]
})
