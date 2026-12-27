import {arc,area,at,CLOTH,frame,IRON,PAVING,PLAIN,rect,RUBBLE,within} from './kit.js'
import {face} from './facade.js'
import {isles} from './isles.js'
import {props} from './props.js'
import {between,chance,nearest} from './ruin.js'

// Eilean Donan in metres around 5.5161 W, 57.274 N; level 0 is the sea. Outlines of buildings, walls, shore, bridge and paths from
// OpenStreetMap (ODbL). No open height survey covers the islet: heights are estimates; shapes follow photographs.
const STONE='#8f8674',TRIM='#aaa08b',ROOF='#6e675d',YARD=8
const SHORE=[[49,-10],[46,-7],[51,-4],[48,0],[51,3],[50,6],[39,17],[38,22],[41,27],[37,43],[25,47],[15,53],[13,58],[7,59],[-5,58],[-8,55],[-4,48],[-5,44],[-21,32],[-33,16],[-34,8],[-26,-12],[-28,-20],[-36,-35],[-42,-39],[-43,-42],[-42,-46],[-36,-46],[-29,-49],[-36,-57],[-38,-62],[-38,-67],[-28,-79],[-23,-82],[-17,-74],[-5,-65],[5,-65],[11,-62],[13,-57],[24,-44],[29,-42],[38,-24],[44,-23],[46,-19]]
// The mainland at Dornie, as far as 320 m to the east.
const MAIN=[[313,260],[289,236],[272,226],[246,226],[225,224],[207,208],[178,162],[176,142],[193,125],[182,94],[164,75],[157,48],[156,27],[147,8],[131,-39],[112,-54],[102,-41],[112,-32],[123,-23],[117,-4],[109,-14],[98,-19],[92,-14],[93,-20],[86,-24],[78,-24],[73,-30],[76,-41],[84,-48],[99,-49],[106,-55],[104,-61],[85,-81],[84,-91],[92,-112],[88,-126],[72,-132],[62,-138],[67,-160],[76,-169],[83,-193],[73,-200],[87,-220],[101,-231],[99,-258],[48,-313],[27,-330],[330,-330],[330,260]]
const WALLS=[[-10.3,-8.4],[-12.4,-7.4],[-31.5,10.7],[-20,24.4],[-21.3,25.9],[-5.1,38.4],[2.7,27.3],[-3.4,23],[4.3,11.9],[-3.6,2.5]]
const TOP=[[36,-20,4.4],[30,-24,4.6],[20,-32,5],[8,-46,5.2],[2,-56,4.6],[-14,-60,5],[-18,-46,5],[-10,-30,6.2],[-16,-20,5.8],[0,-22,6],[14,-20,5.4],[24,-12,5],[36,-6,4.6],[10,-6,6.4],[-2,-10,7],[28,4,4.2],[20,14,5],[10,14,6.6],[4,24,6.6],[4,33,5],[14,30,4.8],[26,28,4],[34,34,3.2],[14,44,3.2],[-12,38,4.4],[-28,24,4.4],[-31,8,5]]
const BRIDGE=[[36.5,-11.3],[78,-31],[90,-39],[109,-56],[121,-70]],DECK=[5,5.5,5.5,5.2,5]
const soft=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,top=between(TOP)
export function land(x,z,natural){
  if(!within(SHORE,x,z)){
    if(x>320||x<-150||Math.abs(z)>325)return natural<.6?-1.5:natural
    if(within(MAIN,x,z)){const {d}=nearest(MAIN,x,z);return mix(.05,Math.max(1.2,natural),soft(d,.3,14))}
    return Math.max(-3,-.3-Math.min(nearest(SHORE,x,z).d,nearest(MAIN,x,z).d)*.12)
  }
  const shore=nearest([...SHORE,SHORE[0]],x,z).d,rough=chance(Math.round(x/1.9),Math.round(z/1.9)),near=within(WALLS,x,z)?0:nearest([...WALLS,WALLS[0]],x,z).d
  return mix(mix(.1,top(x,z),soft(shore,.3,9+rough*2)),YARD-1.2,(1-soft(near,.2,4.4))*soft(shore,1,6))
}

function build(k,ground){
  const {m,sash,small,slit,door,house,stack,battle,rampart}=isles(k,ground,{stone:STONE,trim:TRIM,roof:ROOF}),{rows,arch,spire,block}=m,{loose,person,tree,rock}=props(k,ground),u=k.using
  const part=(name,text,draw,ink=STONE)=>u({ink,kind:RUBBLE,item:{name,text}},draw),pane={...sash,w:.95,h:1.5,bars:[2,3,TRIM]}
  part(['Keep','Wohnturm'],['The great tower stands on the footings of the 14th century, about 17 by 13 m with walls 3 m thick. Below is a vaulted hall for the soldiers, above it the banqueting hall with a ceiling of Douglas fir beams given from Canada.','Der große Turm steht auf Fundamenten des 14. Jahrhunderts, etwa 17 mal 13 m mit 3 m dicken Mauern. Unten liegt ein gewölbter Saal der Soldaten, darüber der Festsaal mit einer Decke aus Douglasienbalken, einem Geschenk aus Kanada.'],()=>{
    const f=frame(-13.5,2.6,45.7),r=rect(f,17.2,12.8),W=21,F={L:face(r[1],r[0]),R:face(r[3],r[2]),E:face(r[2],r[1]),S:face(r[0],r[3])}
    k.solid(r,3.4,W,{out:.5,top:['#8e897d',PAVING],openings:[
      ...rows(F.R,[[8.1,[8.6],{...door,kind:'round',w:1.4,h:2.5,over:true}],[9.4,[3,14],small],[13,[3.6,8.6,13.6],{...pane,h:2}],[17.4,[2.8,8.6,14.4],small]]),
      ...rows(F.L,[[8.6,[4,12.6],slit],[13,[4.2,13],small],[17.4,[3,8.6,14],{...small,w:.6,h:.9}]]),
      ...rows(F.E,[[9,[3.4,9.4],slit],[13,[3.6,9.2],{...pane,h:2}],[17.4,[3.4,9.4],small]]),...rows(F.S,[[9,[6.4],slit],[13,[3.8,9],pane],[17.4,[6.4],small]])]})
    loose({ink:TRIM,kind:PLAIN},()=>arch(F.R,8.6,8.1,9.9,.75,.24,.12,10))
    battle(r,W,{breast:.8,high:.75,merlon:1.4,gap:.7,thick:.6})
    // Corners after photographs: a square turret with a gable in the west, a round stair head in the north, low ones on the others.
    {const [x,z]=at(f,-6.9,-4.7),t=rect(frame(x,z,45.7),3.6,3.6);k.solid(t,W-.2,W+3.2,{openings:[[at(frame(x,z,45.7),-1.8,0),W+1,'rect',.5,.9,.3,'pane'],[at(frame(x,z,45.7),0,-1.8),W+1,'rect',.5,.9,.3,'pane']]});u({ink:ROOF},()=>k.roof(frame(x,z,45.7),3.6,3.6,W+3.2,1.9,{over:.12}))}
    {const [x,z]=at(f,7,-4.8);k.solid(arc(x,z,1.75,0,360,16),W-.2,W+2.4,{openings:[[0,W+.9,'slit',.24,1,.3]]});battle(arc(x,z,1.75,0,360,16),W+2.4,{breast:.35,high:.6,merlon:.9,gap:.55,thick:.4})}
    for(const [d,e] of [[7.1,4.9],[-7.1,4.9]]){const [x,z]=at(f,d,e);k.solid(rect(frame(x,z,45.7),3.2,3.2),W-.2,W+1);battle(rect(frame(x,z,45.7),3.2,3.2),W+1,{breast:.6,high:.7,merlon:.95,gap:.55,thick:.45})}
    for(const [d,e,n] of [[-3.6,-6.4,3],[3.6,-6.4,3],[-3,6.4,3],[4.6,6.4,2]])for(let i=0;i<n;i++){const [x,z]=at(f,d+(i-(n-1)/2)*.8,e+Math.sign(e)*.15),y=W-1;k.solid(rect(frame(x,z,45.7),.34,.8),y,y+.7)}
    const h=house(-13.5,2.6,45.7,13.6,8.6,W,W+2,W+5.6,{crow:'ES',over:.2,R:[[W+.7,[3.4,6.8,10.2],{...sash,h:1.1,w:.8,bars:[2,2,TRIM]}]],L:[[W+.7,[3.4,10.2],{...sash,h:1.1,w:.8,bars:[2,2,TRIM]}]],E:[[W+2.4,[4.3],small]],S:[[W+2.4,[4.3],small]]})
    for(const [n,s] of [['E',1],['S',-1]])if(h[n]){const [x,z]=at(f,s*6.4,0);stack(x,z,135.7,2.6,W+4.4,W+7.6)}
    stack(...at(f,-1.2,-5.5),45.7,1.7,W-.4,W+5.8);stack(...at(f,-4.4,3.6),45.7,1.7,W+1.6,W+6.6)
  })
  part(['Gate and east range','Tor und Ostflügel'],['Over the arch with its portcullis stands in Gaelic: “As long as there is a Macrae inside, there will never be a Fraser outside.” Above it are the arms of John MacRae-Gilstrap, who had the castle rebuilt from 1912 to 1932.','Über dem Bogen mit dem Fallgitter steht auf Gälisch: „Solange ein Macrae drinnen ist, wird nie ein Fraser draußen stehen.“ Darüber das Wappen von John MacRae-Gilstrap, der die Burg von 1912 bis 1932 neu bauen ließ.'],()=>{
    const f=frame(-2.3,15.5,35),r=rect(f,13.6,7),R=face(r[3],r[2]),L=face(r[1],r[0]);k.solid(r,3.6,14.2,{top:['#8e897d',PAVING],openings:[...rows(R,[[8,[4.4],{n:1,w:2,h:3.1,kind:'pointed',back:'door',deep:1.2,over:false,sill:false}],[12.1,[2.9,5.9],{...slit,h:1.2}],[8.4,[1.6,6.6],slit]]),...rows(L,[[8,[4.8],{n:1,w:2.1,h:3,kind:'round',back:'dark',deep:1.2,over:false,sill:false}],[11.6,[2.4,8,11.4],small]])]});battle(r,14.2,{breast:.7,high:.7,merlon:1.3,gap:.7,thick:.5})
    loose({ink:TRIM,kind:PLAIN},()=>{arch(R,4.4,8,10.1,1.05,.34,.18,12);block(R,3.8,5,11.9,13.4,.12)});loose({ink:'#b59a62',kind:PLAIN},()=>block(R,3.95,4.85,12.05,13.25,.17))
    // The gallery beside the gate stands out on heavy corbels and opens in two low arches.
    {const c=R.at(10.4,.55),g=rect(frame(...c,R.turn),5.6,1.3),G=face(R.at(7.6,1.2),R.at(13.2,1.2));k.solid(g,11.4,14.9,{openings:rows(G,[[12.3,[1.9,3.9],{n:1,w:1.55,h:1.6,kind:'round',back:'dark',deep:.7,over:false}],[12.3,[.55,5.1],{...slit,h:1.5}]])});battle(g,14.9,{breast:.3,high:.5,merlon:1,gap:.6,thick:.3});for(let i=0;i<6;i++){const u=7.9+i;block(R,u-.18,u+.18,10.2,10.8,.45);block(R,u-.18,u+.18,10.8,11.4,.95)}}
    const t=arc(-8,20.4,2.1,0,360,18);k.solid(t,6.4,15.8,{openings:[[300,8,'round',.9,2,.4,'door'],[330,11.4,'slit',.24,1.1,.4],[270,13.4,'slit',.24,1.1,.4]]});spire(-8,20.4,2.1,15.8,18.4,{n:18,ink:ROOF})
  })
  part(['South houses','Südliche Häuser'],['The houses at the southern corner stand on the old ground plan but are larger than what the ruin showed. The family still uses rooms here.','Die Häuser an der Südecke stehen auf dem alten Grundriss, sind aber größer, als die Ruine erkennen ließ. Die Familie nutzt hier noch Räume.'],()=>{
    house(-4.5,30.7,35,13.6,8.2,2.4,15,19.2,{crow:'ES',R:[[8,[3,7,11],small],[10.8,[3,7,11],pane],[13.2,[4,10],small]],L:[[8.4,[11],{...door,h:2}],[11,[10.6],pane]],E:[[8.6,[2.4,5.8],small],[11.2,[2.4,5.8],pane],[14.8,[4.1],small]],S:[[7,[4.1],slit],[10.6,[2.4,5.8],pane],[14.6,[4.1],small]]});stack(...at(frame(-4.5,30.7,35),6.2,0),125,2,18.2,21);stack(...at(frame(-4.5,30.7,35),-6.2,0),125,2,18.2,21)
    const g=house(-13.2,28.4,127.7,14,6,2.6,12.4,15.9,{crow:'S',R:[[7,[3,7,11],slit],[10,[3,6.8,10.6],pane]],L:[[8,[4],{...door,h:2}],[8.4,[8,11],small],[10.6,[4,8,11],small]],S:[[8,[3],small],[10.8,[3],pane]]});stack(...at(g.f,-6.3,0),37.7,1.6,15,17.4)
  })
  part(['Platform and corner tower','Plattform und Eckturm'],['Toward Loch Duich the wall carries an open platform where a wing of the older castle stood. In 1719 three frigates of the Royal Navy fired on Spanish soldiers in the castle and then blew it up.','Zum Loch Duich hin trägt die Mauer eine offene Plattform, wo ein Flügel der älteren Burg stand. 1719 beschossen drei Fregatten der Royal Navy spanische Soldaten in der Burg und sprengten sie danach.'],()=>{
    const p=[[-23.8,4.2],[-31.5,10.7],[-20.4,24],[-17.2,21.4],[-26.6,13.6],[-21.6,8.2]];k.solid(p,2.6,10.4,{out:.4,top:['#8e897d',PAVING]});battle([[-19.8,24.6],[-31.5,10.7],[-23.8,4.2]].reverse(),10.4,{closed:false,breast:.7,high:.65})
    const t=[[-26.2,6],[-30.8,9.8],[-32,12.2],[-29.2,15.6],[-23.6,10.6]];k.solid(t,1.6,13,{out:.4,openings:[[[-28.5,7.9],9,'slit',.24,1.2,.5],[[-30.6,13.9],9,'slit',.24,1.2,.5]]});battle(t,13,{breast:.5,high:.65,merlon:.9,gap:.55,thick:.4})
    const yard=[[-20.6,7.2],[-26.2,13.6],[-17.4,21],[-9.6,26.8],[-3,20],[-1,7],[-4.6,3.4],[-14.8,12.8]];k.solid(yard,5,YARD,{top:['#8f8a80',PAVING]})
  })
  part(['Water tower','Wasserturm'],['A tower with seven sides, once a water store, lies in front of the castle. Two walls join it to the keep and enclose a long sloping court.','Ein Turm mit sieben Seiten, einst Wasserspeicher, liegt vor der Burg. Zwei Mauern verbinden ihn mit dem Wohnturm und schließen einen langen, schrägen Hof ein.'],()=>{
    const ring=[[14.6,.9],[17.9,-1.6],[22.8,-2],[24.9,3.4],[20.4,7.1],[16.2,7.2],[14.9,6.3]],inn=[[15.9,2.2],[18.5,-.2],[21.8,-.5],[23.1,2.8],[19.9,5.6],[17,5.6],[16.2,4.8]];k.solid(ring,1.6,11,{out:.4,holes:[inn],top:['#8e897d',PAVING],openings:[[[24,1],6,'slit',.24,1.2,.5]]});k.solid(inn,1.6,5.4,{top:['#6d8a7c',PLAIN]})
    rampart([[-3.4,2],[6,1.4],[14.8,1.1]].map(([x,z],i)=>[x,z,2.4,[12.4,11.6,11][i]]),{thick:1.3,batter:.35});rampart([[15,6.4],[9.4,8.6],[4,11.4]].map(([x,z],i)=>[x,z,2.4,[11,11.6,12.2][i]]),{thick:1.3,batter:.35})
  })
  part(['Bridge','Brücke'],['The stone bridge was built with the new castle. Before that the islet was reached by boat, or on foot at low tide.','Die Steinbrücke entstand mit der neuen Burg. Vorher kam man mit dem Boot oder bei Ebbe zu Fuß auf die Insel.'],()=>{
    const F=face(BRIDGE[0],BRIDGE[1]),L=F.long,g=F.frame(L/2,0),low=-3,feet=[[7,17.6],[20,30.6],[33,43.6]].map(q=>q.map(v=>v-L/2)),line=[[-L/2,low]]
    for(const [a,b] of feet){const c=(a+b)/2,r=(b-a)/2;line.push([a,low]);for(let i=0;i<=10;i++){const t=Math.PI*(1-i/10);line.push([c+Math.cos(t)*r,.5+Math.sin(t)*3.3])}line.push([b,low])}
    line.push([L/2,low],[L/2,DECK[1]],[-L/2,DECK[0]]);k.plate(g,line,[],3.9)
    for(const u0 of [18.8,31.8])for(const s of [1,-1]){const [a,b]=F.at(u0,s*3.5),[c,d]=F.at(u0-1.15,s*1.95),[e,h]=F.at(u0+1.15,s*1.95);const q=[[c,d],[a,b],[e,h]];k.solid(area(q)<0?[...q].reverse():q,low,3.4)}
    for(let i=0;i<BRIDGE.length-1;i++){const a=BRIDGE[i],b=BRIDGE[i+1],e=face(a,b),t=e.turn,c=e.at(e.long/2);if(i)k.solid(rect(frame(...c,t),e.long+1,3.9),low,Math.min(DECK[i],DECK[i+1]));for(const s of [1,-1])k.beam([e.at(-.2,s*1.75)[0],DECK[i]+.45,e.at(-.2,s*1.75)[1]],[e.at(e.long+.2,s*1.75)[0],DECK[i+1]+.45,e.at(e.long+.2,s*1.75)[1]],.4,1.1)}
  },'#a0988a')
  u({ink:STONE,kind:RUBBLE},()=>battle([[14.6,.9],[17.9,-1.6],[22.8,-2],[24.9,3.4],[20.4,7.1],[16.2,7.2],[14.9,6.3]],11,{breast:.4,high:.6,merlon:1.1,gap:.6,thick:.4}))
  // The flag on the grass.
  {const x=14,z=-17,y=ground(x,z);loose({ink:'#d9d7cf',kind:PLAIN},()=>k.cone(x,z,.1,.05,y,y+11,6));const q=[[x,y+9.3,z],[x+2.5,y+9.5,z-.8],[x+2.5,y+10.9,z-.8],[x,y+10.9,z]];loose({ink:'#2b5b9c',kind:CLOTH},()=>{k.quad(...q);k.quad(...[...q].reverse());u({ink:'#f3f1ea'},()=>{k.beam(q[0],q[2],.06,.24);k.beam(q[1],q[3],.06,.24)})})}
  // Path to the gate, trees, people and stones of the shore.
  for(const [x,z,h] of [[25,-29,5],[14,-45,5],[21,-29,4.6],[12,-38,6],[-9,-24,6],[4,-24,7],[2,-28,6.6],[5,-28,7],[19,-6,5],[21,31,5],[14,17,4.6],[7,35,4.6],[38,-18,4.4],[40,-20,4]])tree(x,z,{h,kind:h>5.5?'round':'bush',ink:h>5.5?'#4c5f33':'#66743f'})
  for(let i=0;i<120;i++){const s=k.roll()*SHORE.length|0,t=k.roll(),[a,b]=[SHORE[s],SHORE[(s+1)%SHORE.length]];rock(a[0]+(b[0]-a[0])*t+k.roll()*3-1.5,a[1]+(b[1]-a[1])*t+k.roll()*3-1.5,.5+k.roll()*1.5,['#7f7a6b','#8b8576','#6b6a55'][i%3])}
  const coat=['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'];for(let i=0;i<30;i++){const [x,z,a,b]=[[24,-8,8,3],[8,18,3,3],[26,22,8,8],[12,-24,10,6]][i%4];person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:coat[(i*5+(i/6|0))%6]})}
  for(let i=0;i<8;i++){const t=.15+i*.1,[a,b]=[BRIDGE[0],BRIDGE[1]];person(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+(i%2?.7:-.6),i%2?65:245,{y:5+t*.5,coat:coat[i%6]})}
}

export const castle={
  id:'eileandonan',name:['Eilean Donan Castle','Eilean Donan Castle'],place:['Scotland','Schottland'],spot:[-5.5161,57.274],zero:0,dem:'eileandonan',usual:2025,seed:6,reach:135,
  soil:{uGrass:'#647a3c',uDry:'#7f8a4c',uSoil:'#6f6552',uRock:'#6f6a5e',uTree:'#3f5631'},sun:[165,38],air:['#7fa3c6','#d7e1e5'],haze:.00012,sea:{y:0,ink:'#2f4a58'},farthest:1200,
  stages:[[2025,['Today','Heute'],['A castle of the 20th century on the footings of a medieval one, where three sea lochs meet.','Eine Burg des 20. Jahrhunderts auf den Grundmauern einer mittelalterlichen, wo drei Meeresarme zusammentreffen.']]],
  home:[[10,7,2],128,11,150],cover:[[8,8,2],126,9,125],mini:{view:[[4,4,4],130,28,220],foot:-3},cuts:[],
  sights:[[['Bridge and castle','Brücke und Burg'],[20,8,-6],82,7,120],[['Gate with the portcullis','Tor mit dem Fallgitter'],[0,11,16],118,9,40],[['Yard','Hof'],[-12,10,14],150,48,50],[['Keep from the north','Wohnturm von Norden'],[-14,14,0],345,8,75],[['From Loch Duich','Vom Loch Duich'],[-12,9,16],222,8,110],[['Water tower','Wasserturm'],[18,5,3],70,26,48],[['From above','Von oben'],[2,2,-4],170,62,210]],
  story:[
    ['The islet bears the name of Saint Donnán, who died as a martyr on Eigg in 617. In the 13th century a castle against the Norse stood here; later the Mackenzies held it with the Macraes as their constables.','Die Insel trägt den Namen des heiligen Donnán, der 617 auf Eigg als Märtyrer starb. Im 13. Jahrhundert stand hier eine Burg gegen die Nordmänner; später hielten sie die Mackenzies mit den Macraes als Burgverwaltern.'],
    ['In 1719 Spanish soldiers landed to help the Jacobites. Ships of the Royal Navy shelled the castle in May and blew it up with its own powder. It lay in ruins for almost 200 years until John MacRae-Gilstrap and the mason Farquhar Macrae rebuilt it from 1912 to 1932, with George Mackie Watson as architect.','1719 landeten spanische Soldaten, um den Jakobiten zu helfen. Schiffe der Royal Navy beschossen die Burg im Mai und sprengten sie mit ihrem eigenen Pulver. Fast 200 Jahre lag sie in Trümmern, bis John MacRae-Gilstrap und der Maurer Farquhar Macrae sie von 1912 bis 1932 mit dem Architekten George Mackie Watson neu bauten.']
  ],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  about:['Outlines of buildings, walls, shore, bridge and trees come from OpenStreetMap. No open height survey covers the islet: heights are estimates. The shape of the keep, the gate with its gallery and the south-eastern side follow four photographs; windows on the other sides are estimated.','Die Umrisse von Gebäuden, Mauern, Ufer, Brücke und Bäumen stammen aus OpenStreetMap. Eine offene Höhenvermessung der Insel gibt es nicht: Höhen sind geschätzt. Die Form des Wohnturms, das Tor mit seiner Galerie und die Südostseite folgen vier Fotografien; Fenster auf den anderen Seiten sind geschätzt.'],
  sources:[['Historic Environment Scotland, LB7209','https://portal.historicenvironment.scot/designation/LB7209'],['Highland Historic Environment Record, MHG45372','https://her.highland.gov.uk/Monument/MHG45372'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  land,build
}
