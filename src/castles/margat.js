import {arc,area,ASHLAR,EARTH,grow,IRON,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort} from './fort.js'
import {props} from './props.js'
import {between,chance,ruins} from './ruin.js'
import {southern} from './southern.js'

// Margat above the Syrian coast. Outlines after the plan of Guillaume Rey, 1871, set on the map; heights read from photographs with the
// published height and width of the keep as a measure. Level 0 is the court of the upper castle.
const turn=r=>area(r)<0?r:[...r].reverse()
const LINE=[[-10,55],[-3,88],[-2,122],[2,160],[-1,172],[-5.5,183.8],[-4,197],[7.4,227.4],[9.8,234.3],[15.9,238.7],[25.3,238.3],[30.9,234],[33.2,229.3],[62.5,194.9],[64.3,172.3],[86,112],[98,100],[128,30],[141.1,12],[149.7,-8],[146.8,-75.9],[140.3,-100.4],[132.2,-111],[81.7,-121.2],[20.7,-119.5],[-19.7,-128.1],[-24.1,-121.6],[-24.1,-5.4],[-20,21.4]]
const UPPER=[[5.6,96],[9.1,114.7],[12,141.9],[11.6,153.5],[9.2,170],[3.9,194.5],[13.6,197],[20,204],[29.5,206],[39,201],[40,184],[46.5,160],[52,161],[56,149.5],[69,154],[86,106],[78.5,90.5],[48.9,77.1],[39.6,83],[4.1,88.8]]
const KEEP=[29.5,194.5,11.5]
export function land(x,z,natural){
  if(within(UPPER,x,z))return -11
  if(within(LINE,x,z)){
    // The lower ward of the castle, then the flat hilltop of the former town.
    const low=z>95&&apart(LINE,x,z)<5?-17:-9.6,t=Math.max(0,Math.min(1,(z-62)/26));return Math.min(natural,8)*(1-t)+low*t
  }
  const d=apart(LINE,x,z),s=Math.max(0,Math.min(1,(z-70)/50)),foot=-17-Math.max(0,z-170)*.09,by=Math.min(natural-(s?3:1.5),natural*(1-s)+s*(foot-d*.42))
  return d>70?natural:by+(natural-by)*Math.max(0,(d-18)/52)
}

export function build(k,ground){
  const {person,tree,rock}=props(k,ground),{palm}=southern(k,ground),{hole}=fort(k,ground),{wall,line,crag}=ruins(k,ground),{roll}=k,u=k.using
  const BLACK='#716c69',GREY='#847d76',LIME='#d3c3a4',ROOF='#a69a80',m=mason(k,{stone:BLACK,trim:LIME,metal:'#4b4a48'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),basalt=(draw,ink=BLACK,kind=ASHLAR)=>u({ink,kind},draw),R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),round=(x,z,r,n=28)=>turn(arc(x,z,r,0,360,n)),q=(f,v,y,o)=>{const [x,z]=f.at(v,o);return [x,y,z]}
  const slits=(f,y,list,h=1.1,w=.16)=>{for(const v of list)hole(f,v,y,w,h)},sides=r=>turn(r).map((p,i,a)=>face(p,a[(i+1)%a.length]))
  const pointed=(c,w,y,s,h)=>[[c-w,y],[c+w,y],[c+w,s],[c+w*.82,s+(h-s)*.5],[c+w*.45,s+(h-s)*.85],[c,h],[c-w*.45,s+(h-s)*.85],[c-w*.82,s+(h-s)*.5],[c-w,s]]
  /** A block with a flat roof and what is left of its breastwork. */
  const mass=(ring,y0,y1,{openings=[],rag=.7,high=1,ink=BLACK,kind=RUBBLE,left}={})=>{const r=turn(ring);basalt(()=>k.solid(r,y0,y1,{openings,top:[ROOF,EARTH]}),ink,kind);basalt(()=>wall(r,left||y1+high,{rag,step:1.5,inner:[grow(r,-.8)],foot:y1-.2}),ink,kind)}
  const frameOf=(f,v,y,w,h,ink=LIME)=>loose(ink,ASHLAR,()=>{arch(f,v,y,y+h-w/2,w/2,.28,.06,9)})

  named(['Great keep','Großer Wohnturm'],['The round keep stands at the southern tip, where the hill is easiest to attack. It is about 20 metres wide and 24 metres high, with walls up to five metres thick and two vaulted rooms above each other. The Hospitallers built it soon after they took over the castle in 1187.','Der runde Wohnturm steht an der Südspitze, wo der Berg am leichtesten anzugreifen ist. Er ist etwa 20 Meter breit und 24 Meter hoch, hat bis zu fünf Meter starke Mauern und zwei gewölbte Räume übereinander. Die Johanniter bauten ihn bald nach der Übernahme der Burg 1187.'],()=>{
    const [x,z,r]=KEEP,ring=round(x,z,r,36);basalt(()=>k.solid(ring,-11.5,14.2,{openings:[[100,3.4,'rect',.7,1.5,2.4],[150,-3,'slit',.2,1.6,1],[190,3.6,'rect',.7,1.5,2.4],[60,-2.6,'slit',.2,1.6,1],[215,-3.4,'slit',.2,1.6,1],[245,4,'rect',.6,1.4,2],[125,8.8,'slit',.2,1.4,1],[170,9,'slit',.2,1.4,1],[80,9,'slit',.2,1.4,1]],top:[ROOF,EARTH]}))
    // Broken merlons, best kept in the south-east.
    basalt(()=>wall(ring,(a,b)=>{const t=Math.atan2(a-x,z-b)*57.3,c=((t%22)+22)%22;return 14.9+(c<13?1.3:0)+.35*chance(a,b)},{rag:.35,step:.9,inner:[round(x,z,r-1.3,36)],foot:14}))
    // The stair turret where the keep meets the southern range.
    basalt(()=>k.solid(turn([[36.4,186.4],[41,187.4],[42.3,182.6],[37.7,181]]),-11.5,15.9,{openings:[[[41.8,185],2,'slit',.2,1.3,.8],[[41.8,185],8,'slit',.2,1.3,.8]]}))
    k.vault({x,z,ux:0,uz:-1,turn:0},12,10.5,-2.6,1.2,5);k.vault({x,z,ux:0,uz:-1,turn:0},12.4,11,6.4,8.6,13)
    // Levelled courses with a lighter one here and there, as weather has drawn them.
    loose('#8b8479',PLAIN,()=>{for(const y of [-4.6,1.4,6.2])for(const f of sides(ring))block(f,0,f.long,y,y+.16,.03)})
  })
  named(['Chapel','Kapelle'],['The chapel was probably the first building of the Hospitallers on the hill. Its doors and windows are framed in pale limestone. In a side room, paintings of the apostles and of martyrs from around 1200 were found, among the few that survive from the crusader states.','Die Kapelle war wohl der erste Bau der Johanniter auf dem Berg. Ihre Türen und Fenster sind mit hellem Kalkstein gerahmt. In einem Nebenraum fanden sich Malereien der Apostel und von Märtyrern aus der Zeit um 1200, wenige solche sind aus den Kreuzfahrerstaaten erhalten.'],()=>{
    const C=turn([[55.3,149.4],[50.7,161.5],[24.4,153.4],[29,140.5]]),west=face([29,140.5],[24.4,153.4]),north=face([55.3,149.4],[29,140.5]),east=face([50.7,161.5],[55.3,149.4]),mid=west.long/2
    mass(C,-11.5,10.4,{high:.9,rag:.45,openings:[[west.at(mid),1.7,'rect',1.5,2.7,1,'door'],[west.at(mid),6.4,'pointed',1.1,2,1.2],[north.at(17),.3,'pointed',1.6,3,1.2],[north.at(9),5.6,'pointed',1.1,2.6,1.2],[north.at(19),5.6,'pointed',1.1,2.6,1.2],[east.at(6.6),1.4,'pointed',1.5,3.6,1.4]]})
    // Western door: columns and a stepped round arch.
    loose(LIME,ASHLAR,()=>{for(const [r,t,o] of [[1.15,.3,.14],[1.5,.34,.3],[1.9,.3,.46]])arch(west,mid,1.7,4.4,r,t,o,11);block(west,mid-2.4,mid+2.4,4.3,4.5,.5);arch(west,mid,6.4,7.4,.75,.3,.12,9)});loose(LIME,PLAIN,()=>{for(const s of [-1,1])for(const d of [1.45,1.95])k.column(...west.at(mid+s*d,.32+(d-1.45)*.3),.13,1.75,4.35);k.polygon([[-1.1,4.45],[1.1,4.45],[.9,5.1],[.45,5.45],[0,5.55],[-.45,5.45],[-.9,5.1]].map(([a,y])=>q(west,mid+a,y,.05)))})
    u({ink:'#a99f8c',kind:RUBBLE},()=>{for(let i=0;i<8;i++)k.solid(R(west,mid-2.7-(7-i)*.16,mid+2.7+(7-i)*.16,.05,.9+(7-i)*.42),-.1,.22+i*.21)})
    // Limestone around the eastern window and up the corners.
    loose(LIME,ASHLAR,()=>{const f=east;block(f,4.6,8.6,.3,1.3,.05);block(f,4.6,5.7,1.3,4,.05);block(f,7.5,8.6,1.3,4,.05);arch(f,6.6,3.9,3.9,1.5,.5,.12,10)});for(const f of [north,west,east]){m.quoins(f,0,-9,10.2,{w:.9,h:.6,ink:'#a59a88',out:.03});m.quoins(f,f.long,-9,10.2,{w:.9,h:.6,ink:'#a59a88',out:.03})}frameOf(north,17,.3,1.9,3.2)
    loose('#8a8a86',IRON,()=>k.beam([33,10.4,147],[33,16.5,147],.08));loose('#b8403a',PLAIN,()=>{const f=(a,b,y)=>[33+a,y,147+b];k.quad(f(0,0,15.4),f(1.5,.5,15.3),f(1.5,.5,16.3),f(0,0,16.4));k.quad(f(0,0,16.4),f(1.5,.5,16.3),f(1.5,.5,15.3),f(0,0,15.4))})
    // The nave of two bays.
    const c=[(55.3+24.4)/2,(149.4+153.4)/2-.2],t=Math.atan2(26.3,-8.9)*57.2958;k.vault({x:c[0],z:c[1],ux:Math.sin(t/57.2958),uz:-Math.cos(t/57.2958),turn:t},23,9.6,.3,5,9.8,{ribs:2,groin:true,inkRib:LIME})
  })
  named(['Southern range','Südflügel'],['Between chapel and keep stood rooms on three floors. This side carried the main defence, so its wall towards the lower ward is smooth and high, with only narrow slits.','Zwischen Kapelle und Wohnturm lagen Räume auf drei Stockwerken. Diese Seite trug die Hauptverteidigung, deshalb ist ihre Mauer zum unteren Hof glatt und hoch, mit nur schmalen Schlitzen.'],()=>{
    const S=[[33.3,156.2],[24.4,180.8],[26,184.5],[39,186],[46.5,160]],f=face([39.4,185],[46.5,160]);mass(S,-11.5,9.6,{high:.8,rag:.5});for(const [y,l] of [[-6.4,[5,10,15,20]],[-.6,[6.5,12,18]],[5,[4.6,9.4,14.6,20.2]]])slits(f,y,l,1.2);loose('#968d80',PLAIN,()=>block(f,0,f.long,3.2,3.42,.05));hole(f,12.2,.2,.7,1.4,{frame:LIME})
    const g=face([33.3,156.2],[24.4,180.8]);for(const v of [5,12,19]){hole(g,v,.1,1.3,2.5,{round:true});frameOf(g,v,.1,1.4,2.6);hole(g,v,5.4,.8,1.4,{frame:LIME})}
  })
  named(['Western range','Westflügel'],['Long vaulted halls close the court towards the sea. They were stores below and rooms above. Doors and windows of different ages show how often the castle was changed.','Lange gewölbte Hallen schließen den Hof zum Meer hin ab. Unten lagen Lager, oben Räume. Türen und Fenster aus verschiedenen Zeiten zeigen, wie oft die Burg verändert wurde.'],()=>{
    const A=[[5.6,96],[9.1,114.7],[12,141.9],[11.6,153.5],[18.4,155],[18.6,141],[20.5,112],[18.5,94]],B=[[11.6,153.5],[9.2,170],[3.9,194.5],[13.6,197],[19.5,196],[22.6,171.5],[18.4,155]],f=face([18.6,141],[20.5,112])
    // Arches to the court, the largest of them walled up again.
    const doors=[[3,.05,1.4,2.3],[8,.05,1.8,2.7],[13.6,.05,1.3,2.2],[18.4,.05,1.7,2.6],[23.4,.05,1.5,2.4]].map(([v,y,w,h])=>[f.at(v),y,'pointed',w,h,2]),high=[[5.6,3.5,3.1,2.2],[12,3.8,.7,1],[17,3.5,3,2.2],[25,3.7,2.4,1.9]].map(([v,y,w,h])=>[f.at(v),y,h/w>.9?'rect':'segment',w,h,.9,'stone'])
    mass(A,-11.5,6.4,{high:.6,rag:.35,ink:GREY,openings:[...doors,...high]});mass(B,-11.5,7.6,{high:1.1,rag:.8});for(const [d,,,w,h] of doors){const v=(d[0]-f.at(0)[0])*f.d[0]+(d[1]-f.at(0)[1])*f.d[1];frameOf(f,v,.05,w+.1,h+.1)}loose('#b6ab98',PLAIN,()=>block(f,0,f.long,3.1,3.25,.05))
    // The wall to the sea with rows of slits.
    for(const [a,b] of [[[5.6,96],[9.1,114.7]],[[9.1,114.7],[12,141.9]],[[9.2,170],[3.9,194.5]]]){const w=face(a,b);for(let v=3;v<w.long-1;v+=4.6){hole(w,v,-4.4,.16,1.4);hole(w,v+2,2.2,.45,.9,{frame:'#a79c8a'})}}
    loose('#e4e2dc',PLAIN,()=>k.lid(turn([[10.6,117],[13.4,140],[17.6,140],[18.9,115]]),6.75))
    k.vault({x:14.8,z:126,ux:.1,uz:-.995,turn:5.7},30,6.4,-.1,2.2,5.4,{ribs:4});k.vault({x:13.4,z:176,ux:-.21,uz:-.977,turn:-12},32,7,0,2.6,6.4,{ribs:3})
  })
  named(['Court','Hof'],['The court hides cisterns cut into the rock. Rain from the roofs ran into them.','Der Hof verbirgt in den Fels gehauene Zisternen. In sie lief der Regen von den Dächern.'],()=>{
    u({ink:'#b8ad97',kind:EARTH},()=>{k.solid(turn([[18.5,94],[27,100.7],[45,94.3],[57.3,101],[41.6,145],[29,140.5],[24.4,153.4],[18.4,155],[18.6,141],[20.5,112]]),-11,-.02);k.solid(turn([[18.4,155],[24.4,153.4],[33.3,156.2],[24.4,180.8],[22.6,171.5]]),-11,-.02)})
    loose('#d8d2c4',PLAIN,()=>k.cone(33,119,2.9,2.9,-.1,.06,20,{under:false}));for(const [x,z] of [[33,119],[31,106],[42,112]])basalt(()=>k.cone(x,z,.62,.55,0,.6,12),'#8b857d',PLAIN),loose('#1f1c1a',PLAIN,()=>k.lid(round(x,z,.38,10),.62))
  })
  named(['Great hall','Großer Saal'],['Only one bay of the great hall still stands, with a broad arch and the beginnings of its rib vault on carved limestone brackets. Its walls were too thin for the earthquakes that shook the hill.','Vom großen Saal steht nur noch ein Joch mit einem weiten Bogen und den Ansätzen des Rippengewölbes auf behauenen Konsolen aus Kalkstein. Seine Mauern waren zu dünn für die Erdbeben, die den Berg erschütterten.'],()=>{
    const A=[56.9,101.4],B=[41.4,144.9],C=[54.5,149.8],D=[68.5,107.7],w=face(A,B),e=face(C,D),floor='#b3a68e'
    u({ink:floor,kind:EARTH},()=>k.solid(turn([A,B,C,D]),-11.2,.02));basalt(()=>{line(w.at(0,-.9),w.at(30,-.9),1.8,[[56,103,5.6],[52,115,4.4],[47,128,2.2]],{rag:.6,foot:-.3,windows:[[54.6,107,.05,1.6,2.8,'pointed'],[50.8,117.6,.05,1.6,2.6,'pointed']]});line(e.at(3,-.9),e.at(e.long-1,-.9),1.8,[[55,147,2],[60,133,1.4],[65,118,3.6],[68,109,6]],{rag:.9,foot:-10.8});line(w.at(.9,-1),e.at(e.long-.9,-1),1.9,[[57,102,5.8],[63,104.6,7.4],[68,107,6.4]],{rag:.7,foot:-.3,windows:[[62.6,104.5,.05,1.3,2.4]]})},GREY,RUBBLE)
    // Arch and ribs of the northern bay.
    const a=w.at(11.4,-1.4),b=e.at(e.long-11.4,-1.4),f=face(a,b);basalt(()=>k.plate(f.frame(f.long/2,0),[[-f.long/2,0],[-f.long/2+1.1,0],[-f.long/2+1.1,3.1],[-f.long/2+2,5.2],[-1.8,6.7],[0,7.1],[1.8,6.7],[f.long/2-2,5.2],[f.long/2-1.1,3.1],[f.long/2-1.1,0],[f.long/2,0],[f.long/2,6.2],[f.long/2-2.4,7.6],[0,8.1],[-f.long/2+2.6,7.4],[-f.long/2,6.4]],[],.8),LIME)
    loose(LIME,PLAIN,()=>{const c=[(a[0]+b[0])/2+1.9,(a[1]+b[1])/2-5.4],P=[w.at(1.9,-1.9),e.at(e.long-1.9,-1.9),a,b];for(const [x,z] of P){let last;for(let i=0;i<=5;i++){const t=i/5,p=[x+(c[0]-x)*t*.62,2.6+4.3*Math.sin(t*1.25),z+(c[1]-z)*t*.62];last&&k.beam(last,p,.34);last=p}k.cone(x,z,.12,.4,2,2.7,8)}})
  })
  named(['Eastern halls','Osthallen'],['Two floors of vaults once filled the slope below the great hall. Their eastern wall has fallen, so that the pointed vaults lie open like caves.','Zwei Stockwerke mit Gewölben füllten einst den Hang unter dem großen Saal. Ihre Ostwand ist eingestürzt, sodass die spitzen Gewölbe wie Höhlen offen liegen.'],()=>{
    const o=face([67,153],[85,103.5]),i=face([54.5,149.8],[68.5,107.7]),n=5;for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n,h=[-1.6,-.4,-2.6,1.6,4][j],P=[i.at(i.long*a),o.at(o.long*a-(j?0:0),j%2?-2.4:0),o.at(o.long*b,j%2?-2.4:0),i.at(i.long*b)],f=face(P[1],P[2]);basalt(()=>{if(j===0||j===2)k.solid(turn(P),-11.2,h,{openings:[[f.at(f.long/2),-10.9,'pointed',6.4,h>-2?7.6:6.6,7,'dark']],top:[ROOF,EARTH]});else k.solid(turn(P),-11.2,h,{openings:[[f.at(f.long*.4),-6,'rect',.5,1.1,.9]],top:[ROOF,EARTH]})},GREY,RUBBLE);basalt(()=>wall(turn(P),(x,z)=>h+.7+1.1*chance(x,z,j),{rag:.7,step:1.4,inner:[grow(turn(P),-1.2)],foot:h-1.6}),GREY,RUBBLE)}
    for(let j=0;j<60;j++){const t=roll(),[x,z]=o.at(o.long*t,.5+roll()*5);rock(x,z,.4+roll(),['#77706b','#8b837a'][j%2])}
  })
  named(['Northern range and gate of the castle','Nordflügel und Tor der Burg'],['The upper castle was shut off from the town by its own gate and a long hall with a wide pointed vault.','Die obere Burg war von der Stadt durch ein eigenes Tor und eine lange Halle mit weitem Spitzgewölbe getrennt.'],()=>{
    const N=[[4.1,88.8],[5.9,95.7],[18.5,94],[27,100.7],[30.5,100],[28.5,85.2],[17.8,86.9]],H=[[48.9,77.1],[45,94.3],[69.3,107.5],[78.5,90.5]],f=face([45,94.3],[57.3,101]),g=face([27,100.7],[45,96.4]);mass(N,-11,4.4,{high:.8,rag:.6,ink:'#a89b85',openings:[[[23,97.6],.05,'pointed',1.8,2.8,2]]})
    mass(H,-11,5.8,{high:.5,rag:.6,openings:[[f.at(6.8),.05,'pointed',7.2,5,9,'dark']],ink:GREY});loose('#a99f8e',ASHLAR,()=>arch(f,6.8,1.6,1.6,3.6,.5,.06,12))
    // The gate between both, and the pale house with twin windows beside it.
    const t=face([30.5,99.6],[45,95.5]);basalt(()=>line(t.at(0,-.8),t.at(t.long,-.8),1.6,[[31,99,5],[38,97.4,3.6],[45,95.5,5.2]],{rag:.5,foot:-1,windows:[[37.6,97.4,.05,2.2,3,'pointed']]}),GREY,RUBBLE)
    const P=turn([[-2,75.4],[1.6,86.6],[17.8,84.6],[26,82],[23.6,69.4]]);mass(P,-9,8.4,{high:.4,rag:.3,ink:'#b9ac93'});for(const s of sides(P))if(s.long>12)for(let v=2.5;v<s.long-1.5;v+=3.4)loose('#e0d6c0',PLAIN,()=>{block(s,v-1,v+1,3.6,3.8,.1);arch(s,v-.45,4.6,4.9,.36,.14,.05,7);arch(s,v+.45,4.6,4.9,.36,.14,.05,7)}),hole(s,v-.45,3.8,.7,1.5,{round:true}),hole(s,v+.45,3.8,.7,1.5,{round:true})
  })
  named(['North-eastern tower','Nordostturm'],['A tall round tower guards the corner where the upper castle meets the wall of the town.','Ein hoher runder Turm schützt die Ecke, an der die obere Burg auf die Stadtmauer trifft.'],()=>{
    const c=[89.6,98.4],r=turn([[78.5,90.5],[74.6,97.8],[83,110],[88,107],[86,92]]);mass(r,-11,8,{high:1.4,rag:.9});const ring=round(...c,8.2,26);basalt(()=>{k.solid(ring,-12,8.6,{openings:[[60,3,'rect',.6,1.3,1.2],[110,-4,'slit',.2,1.4,1],[20,-3.2,'rect',.9,2,1.4],[150,2.4,'slit',.2,1.4,1]],top:[ROOF,EARTH]});wall(ring,(x,z)=>9.4+(x>c[0]?.9:0)+.5*chance(x,z,4),{rag:.5,step:1.2,inner:[round(...c,7,26)],foot:8.4})})
  })

  named(['Outer wall of the castle','Äußere Mauer der Burg'],['A lower wall surrounds the citadel. Attackers who broke through it stood in a narrow ward below the main walls.','Eine tiefere Mauer umgibt die Zitadelle. Wer sie durchbrach, stand in einem schmalen Hof unter den Hauptmauern.'],()=>{
    loose('#b09f6b',EARTH,()=>k.lid(turn(LINE.slice(1,17)),-9.4))
    const TOP=[[86,112,-6.4],[75,142,-6.8],[64.3,172.3,-7],[62.5,194.9,-7.6],[47,213,-8.6],[33,229,-6]],go=(P,T,ink=BLACK)=>{for(let i=1;i<P.length;i++)basalt(()=>line(P[i-1],P[i],2.2,T,{rag:.7,step:1.8,foot:(x,z)=>-24-Math.max(0,z-190)*.06}),ink,RUBBLE)}
    go([[86,112],[64.3,172.3],[62.5,194.9],[33.2,229.3]],TOP);go([[-10,55],[-3,88],[-2,122],[2,160],[-1,172],[-4.6,182]],[[-10,55,-1],[-3,88,-4],[-2,122,-5.4],[2,160,-6.4],[-4.6,182,-5]],GREY);go([[-4,192.4],[-3.6,198],[7.4,227.4]],[[-4,192,-6],[7.4,227,-6]])
    for(const [a,b] of [[[64.3,172.3],[86,112]],[[62.5,194.9],[64.3,172.3]]]){const f=face(a,b);for(let v=4;v<f.long-2;v+=6)hole(f,v,-11,.16,1.2,{o:1.14})}
    const E=round(94,113.5,6.2,22);basalt(()=>k.solid(E,-24,-7.6,{out:.9,top:[ROOF,EARTH]}));basalt(()=>wall(E,(x,z)=>-6.6+.6*chance(x,z,2),{rag:.5,step:1.3,inner:[round(94,113.5,5,22)],foot:-7.8}))
    const W=turn([[-1.6,184.7],[-2.6,192.3],[-13.1,191.4],[-12.4,183.5]]);basalt(()=>wall(W,(x,z)=>-1.6+1.6*chance(x,z,9),{rag:1,inner:[grow(W,-1.9)],foot:-27,windows:[[-12.8,187.5,-8,.8,1.6]]}),GREY,RUBBLE)
    // A stepped walk behind the western wall.
    u({ink:'#a79d8c',kind:RUBBLE},()=>{for(let i=0;i<14;i++){const z=62+i*5,x=-7+i*.42;k.solid(turn([[x-.6,z],[x+3,z],[x+3.2,z+5],[x-.4,z+5]]),-14,-2.2-i*.42)}})
  })
  named(['Tower of Qalawun','Turm des Qalawun'],['In 1285 Sultan Qalawun dug mines under this tip of the castle. When the corner fell, he showed the knights how far his tunnels reached, and they gave up. He built the tower anew; the band of pale stone around it bears his inscription.','1285 ließ Sultan Qalawun Stollen unter diese Spitze der Burg graben. Als die Ecke einstürzte, zeigte er den Rittern, wie weit seine Gänge reichten, und sie gaben auf. Er baute den Turm neu; das Band aus hellem Stein darum trägt seine Inschrift.'],()=>{
    const r=[...arc(20.4,228,11.2,100,260,14)],ring=turn([[33.6,224.4],...r.map(p=>p),[7.2,224.4]]),T=[[33,226,-3.4],[31,236,-1.6],[20,239,-2.8],[10,235,.6],[7.4,226,.2]];basalt(()=>{k.solid(ring,-34,-9,{out:1.4});wall(ring,T,{rag:.9,step:1.2,inner:[grow(ring,-3)],foot:-9.2,windows:[[27.6,237,-8.2,.5,1.3],[13,237,-8.2,.5,1.3]]})},'#7c756c')
    loose('#e2d8c2',PLAIN,()=>{for(const f of sides(ring))if(f.at(f.long/2)[1]>224.6)block(f,-.03,f.long+.03,-5.9,-5.1,.05)});loose('#6d6456',PLAIN,()=>{for(const f of sides(ring))if(f.at(f.long/2)[1]>224.6)for(let v=.3;v<f.long;v+=.34)block(f,v,v+.13+.1*chance(v,f.long),-5.75,-5.25+.1*chance(v,2),.07)})
    // Remains of the two boxes on corbels at the western side.
    const f=sides(ring).find(f=>f.n[0]<-.6&&f.at(f.long/2)[1]>229)||sides(ring)[3];loose('#a39a89',PLAIN,()=>{for(const c of [.4,2.6]){for(const v of [c,c+1.3])for(let i=0;i<3;i++)block(f,v-.16,v+.16,-3.6+i*.42,-3.2+i*.42,.35*(i+1));block(f,c-.25,c+1.55,-2.34,-.6,1.1)}})
  })
  named(['Gate tower','Torturm'],['The way into the castle climbs a stair along the western slope and turns into this square tower. A pointed window looks out above the gate.','Der Weg in die Burg steigt über eine Treppe am Westhang hinauf und biegt in diesen viereckigen Turm. Über dem Tor öffnet sich ein Spitzbogenfenster.'],()=>{
    const G=turn([[-1.5,47.9],[-10.9,55.3],[-20.5,51],[-19.1,43.7],[-9.6,38.3]]),y=0,n=face([-9.6,38.3],[-19.1,43.7]),s=face([-20.5,51],[-10.9,55.3]);basalt(()=>{k.solid(G,-16,11.2,{openings:[[n.at(5.4),1.2,'pointed',2.8,3.6,3.4],[n.at(4.6),6.4,'pointed',1.1,2,1.4],[n.at(8.6),6,'segment',.7,1.1,1],[s.at(5),-2.4,'pointed',2.4,3.4,3],[s.at(5),5,'pointed',1,1.8,1.2]],top:[ROOF,EARTH]});wall(G,(x,z)=>12+1.2*chance(x,z,3),{rag:.8,inner:[grow(G,-1.1)],foot:9.4})},BLACK,RUBBLE);void y
    frameOf(n,5.4,1.2,3,3.8);frameOf(n,4.6,6.4,1.2,2.1);frameOf(s,5,-2.4,2.6,3.6)
    // The outer stair on arches.
    const a=[-34,72],b=[-16.5,54.6];u({ink:'#9c9282',kind:RUBBLE},()=>{k.stairs([...a,ground(...a)+.2],[...b,-2.5],3.2,{solidTo:-26})})
  })
  named(['Wall of the town','Mauer der Stadt'],['The long wall with its round towers enclosed a whole town on the hilltop. A village inside it was lived in until 1959. Some towers have fallen; the earthquake of February 2023 did more damage.','Die lange Mauer mit ihren runden Türmen umschloss eine ganze Stadt auf der Bergkuppe. Ein Dorf in ihr war bis 1959 bewohnt. Einige Türme sind eingestürzt; das Erdbeben vom Februar 2023 richtete weitere Schäden an.'],()=>{
    const P=LINE.slice(LINE.findIndex(p=>p[0]===98)),n=P.length;for(let i=1;i<n;i++)basalt(()=>line(P[i-1],P[i],2,(x,z)=>ground(x+(60-x)*.06,z+(-40-z)*.04)+2.6+1.3*chance(Math.round(x/9),Math.round(z/9)),{rag:.6,step:3,sink:7}),i%2?BLACK:GREY,RUBBLE);basalt(()=>line([-20,21.4],[-9.6,38.8],2,(x,z)=>5.5,{rag:.6,step:2,sink:9}),GREY,RUBBLE)
    for(const [x,z,r,h] of [[-30,-131,7,5.5],[-28,-109.5,3.8,4],[-28.6,-57.1,4.2,5],[-28,-6.3,4.2,4.2],[-24.6,25.1,3.8,5.6],[104,-119.5,3.8,3],[136.5,-111.5,5.6,4.6],[149.4,-82.2,4.2,1.6],[151.6,-47.2,4.2,4],[151.6,-31.3,3.4,2.4],[144.6,9,3.8,3.8],[127,36,5.2,5]]){const y=ground(x+(60-x)*.09,z+(-40-z)*.06),c=round(x,z,r,16);basalt(()=>{k.solid(c,y-15,y+h-1,{out:.5,top:[ROOF,EARTH]});wall(c,(a,b)=>y+h+1.3*chance(a,b,1),{rag:.6,step:1.5,inner:[round(x,z,r-1.1,16)],foot:y+h-2.6})},r>5?BLACK:GREY)}
  })
  named(['Village on the hill','Dorf auf dem Berg'],['Walls of houses and gardens lie under oaks and laurel. Most of the town has never been excavated.','Mauern von Häusern und Gärten liegen unter Eichen und Lorbeer. Der größte Teil der Stadt wurde nie ausgegraben.'],()=>{
    for(const [r,h] of [[[[17,-8.1],[18.4,-3.1],[23.6,-4.5],[22.3,-9.5]],3],[[[10.8,-4.1],[7.4,-20.8],[0,-19.3],[3.4,-2.7]],3.6],[[[19.7,13.5],[17,5.1],[6.8,8.4],[9.5,16.8]],3.8],[[[10.8,22.2],[12,29],[26.2,26.5],[25,19.7]],3.6],[[[16.9,31.9],[17.5,42.8],[22.4,42.6],[21.8,31.6]],3.2],[[[-.8,50],[2.6,60.2],[7.6,58.6],[4.3,48.4]],3.4]]){const t=turn(r),y=Math.min(...t.map(p=>ground(...p)));u({ink:'#b5a88f',kind:RUBBLE},()=>k.solid(t,y-1.5,y+h,{top:['#c2b8a4',PLAIN]}));for(const f of sides(t))if(f.long>5){hole(f,f.long*.35,y+.2,.9,2);hole(f,f.long*.72,y+1.2,.7,.9)}}
    for(let i=0;i<46;i++){const x=-14+roll()*150,z=-104+roll()*150;if(!within(LINE,x,z)||apart(LINE,x,z)<9||x<30&&z>-26)continue;const a=roll()*3,l=3+roll()*7,b=[x+Math.cos(a)*l,z+Math.sin(a)*l],c=[b[0]-Math.sin(a)*l*.7,b[1]+Math.cos(a)*l*.7];u({ink:['#857e76','#9a9081'][i%2],kind:RUBBLE},()=>{line([x,z],b,.7,(p,q)=>ground(p,q)+.9,{rag:.5});line(b,c,.7,(p,q)=>ground(p,q)+.7,{rag:.5})})}
  })

  // The hill: scrub and rock under the walls, terraces with olive trees, the road.
  const G=['#5f7340','#6d7f4a','#52683a','#7a8550'],OL=['#83906a','#8c9672','#77855d']
  for(let i=0;i<520;i++){const x=-16+roll()*160,z=-112+roll()*176;if(!within(LINE,x,z)||apart(LINE,x,z)<4||x<32&&x>-6&&z>-24)continue;tree(x,z,{h:1.8+roll()*4.2,kind:roll()<.5?'bush':undefined,ink:G[i%4]})}
  for(let i=0;i<420;i++){const a=roll()*6.28,d=2+roll()*roll()*34,j=Math.floor(roll()*LINE.length),p=LINE[j],r=LINE[(j+1)%LINE.length],t=roll(),x=p[0]+(r[0]-p[0])*t+Math.cos(a)*d,z=p[1]+(r[1]-p[1])*t+Math.sin(a)*d;if(within(LINE,x,z)||apart(LINE,x,z)<2.5)continue;if(i%5)tree(x,z,{h:.8+roll()*2.2,kind:'bush',ink:['#7d8455','#8f8c5e','#6b7a48'][i%3]});else rock(x,z,.7+roll()*2,['#7a736b','#8d8377','#6e6863'][i%3])}
  for(let i=0;i<150;i++){const f=face(...[[[33.2,229.3],[62.5,194.9]],[[62.5,194.9],[64.3,172.3]],[[64.3,172.3],[98,100]]][i%3]),[x,z]=f.at(roll()*f.long,1.5+roll()*7);tree(x,z,{h:1.2+roll()*2.2,kind:'bush',ink:['#8f8c5e','#7d8455','#a19a70','#6b7a48'][i%4]})}
  for(let i=0;i<34;i++){const t=roll()*3.14,x=20+Math.cos(t)*(16+roll()*10),z=234+Math.sin(t)*(9+roll()*9),y=ground(x,z);basalt(()=>crag(x,z,2.4+roll()*2.6,2+roll()*2,roll()*180,y-3,y+1.5+roll()*3.4,{n:7,rows:3}),['#776d64','#8a7c6c','#6c645e'][i%3],PLAIN)}
  for(let i=0;i<900;i++){const a=roll()*6.28,d=90+roll()*260,x=55+Math.cos(a)*d,z=40+Math.sin(a)*d*1.15;if(within(LINE,x,z)||apart(LINE,x,z)<16)continue;tree(x,z,{h:2.6+roll()*2.8,kind:roll()<.35?'bush':undefined,ink:roll()<.7?OL[i%3]:G[i%4]})}
  loose('#9b8f79',RUBBLE,()=>{for(let r=0;r<5;r++){const o=34+r*21;for(let i=0;i<LINE.length;i++){const p=LINE[i],q2=LINE[(i+1)%LINE.length],f=face(p,q2),s=within(LINE,...f.at(f.long/2,1))?-1:1;if(f.long<12)continue;const n=Math.ceil(f.long/9);for(let j=0;j<n;j++){if((i*7+j*3+r)%5===0)continue;const A=f.at(j*f.long/n,s*o),B=f.at((j+1)*f.long/n,s*o);if(apart(LINE,...A)<o-3||apart(LINE,...B)<o-3)continue;const h=[ground(...A),ground(...B)];k.quad([A[0],h[0]-1,A[1]],[B[0],h[1]-1,B[1]],[B[0],h[1]+.7,B[1]],[A[0],h[0]+.7,A[1]]);k.quad([B[0],h[1]-1,B[1]],[A[0],h[0]-1,A[1]],[A[0],h[0]+.7,A[1]],[B[0],h[1]+.7,B[1]])}}}})
  const road=[[-150,190],[-104,150],[-72,112],[-54,76],[-48,40],[-50,-20],[-56,-80],[-52,-138],[-10,-160],[70,-150]];loose('#8f8b84',PAVING,()=>{for(let i=1;i<road.length;i++){const f=face(road[i-1],road[i]),n=Math.ceil(f.long/5),p=(v,o)=>{const [x,z]=f.at(v,o);return [x,Math.max(ground(...f.at(v,0)),ground(x,z))+.12,z]};for(let j=0;j<n;j++)k.quad(p(j*f.long/n,2.8),p((j+1)*f.long/n+.2,2.8),p((j+1)*f.long/n+.2,-2.8),p(j*f.long/n,-2.8))}})
  palm(104,84,9);palm(66,84,8)
  for(let i=0;i<20;i++){const t=roll()*360,coat=['#c9824a','#3f5a78','#e3ddd0','#54603f','#a44b3c'][i%5];if(i<12)person(27+roll()*18,104+roll()*32,t,{y:0,coat});else person(-50+roll()*3,56+roll()*20,t,{coat})}
}

export const castle={
  id:'margat',name:['Margat Castle','Burg Margat'],place:['Baniyas, Syria','Baniyas, Syrien'],spot:[35.9493,35.1523],zero:362,dem:'margat',usual:2026,seed:47,reach:340,
  soil:{uGrass:'#9a9560',uDry:'#b9a068',uSoil:'#a5835c',uRock:'#7d746b',uTree:'#66754a'},sun:[128,42],air:['#6ea2d8','#e8e6de'],haze:.00009,sea:{y:-361,ink:'#3f6f8c'},
  stages:[[2026,['Today','Heute'],['The ruin of today. Our photographs are from before the earthquake of 2023, so later losses are not shown.','Die Ruine von heute. Unsere Fotografien sind älter als das Erdbeben von 2023, spätere Verluste sind daher nicht gezeigt.']]],
  home:[[40,-3,160],122,9,205],cover:[[42,-3,164],124,8,176],mini:{view:[[46,-6,70],136,30,330],foot:-34},table:[42,152,84,128],
  sights:[
    [['From the south-east','Von Südosten'],[40,-4,170],112,4,170],[['Great keep','Großer Wohnturm'],[30,1,194],126,10,62],[['Tower of Qalawun','Turm des Qalawun'],[20,-6,230],166,8,58],[['Court and western range','Hof und Westflügel'],[24,2,122],72,24,40],[['Chapel','Kapelle'],[26.7,4.6,147],328,-8,12],[['Great hall','Großer Saal'],[60,3,108],206,24,34],[['Gate tower','Torturm'],[-10,3,48],318,14,44],[['Towards the sea','Zum Meer'],[40,0,130],84,16,230],[['From above','Von oben'],[50,0,95],180,60,440]
  ],
  cuts:[[['Through keep and chapel','Durch Wohnturm und Kapelle'],[1,0],31,[[30,0,176],98,7,110]]],
  story:[['A Muslim lord built the first castle here in 1062. In the 12th century the Mazoir family held it for the princes of Antioch. The upkeep became too dear for them, so they gave Margat to the Hospitallers in 1187. The order made it one of its strongest places.','Ein muslimischer Herr baute hier 1062 die erste Burg. Im 12. Jahrhundert gehörte sie der Familie Mazoir unter den Fürsten von Antiochia. Der Unterhalt wurde ihr zu teuer, und sie gab Margat 1187 den Johannitern. Der Orden machte daraus einen seiner stärksten Plätze.'],['Saladin marched past in 1188 without trying a siege. Only Sultan Qalawun took the castle, after five weeks in the spring of 1285. The knights left on horseback for Tortosa. Until the 20th century the castle stayed in use and a village grew within its walls.','Saladin zog 1188 vorbei, ohne eine Belagerung zu versuchen. Erst Sultan Qalawun nahm die Burg im Frühjahr 1285 nach fünf Wochen. Die Ritter ritten nach Tortosa ab. Bis ins 20. Jahrhundert blieb die Burg in Gebrauch, und in ihren Mauern wuchs ein Dorf.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the ruin of today, nothing was completed. Outlines follow the plan that Guillaume Rey published in 1871, so single walls may stand a few metres off. The keep has its published size, other heights were scaled from it in photographs. The town wall, its towers and the ruins of the village are simplified. Vaults inside keep, chapel and western range follow descriptions; their size is our guess.','Das Modell zeigt die Ruine von heute, nichts wurde ergänzt. Die Umrisse folgen dem Plan, den Guillaume Rey 1871 veröffentlichte, einzelne Mauern können daher einige Meter abweichen. Der Wohnturm hat seine veröffentlichte Größe, andere Höhen wurden an ihm in Fotografien gemessen. Stadtmauer, Türme und Dorfruinen sind vereinfacht. Die Gewölbe in Wohnturm, Kapelle und Westflügel folgen Beschreibungen; ihre Größe ist unsere Annahme.'],
  sources:[['Rey, Étude sur les monuments de l’architecture militaire des croisés, 1871','https://archive.org/details/etudesurlesmonu00reygoog'],['Arab News, 7 February 2023: damage after the earthquake','https://www.arabnews.com/node/2245891'],['Kázmér and Major: earthquakes at al-Marqab, 2010','https://real.mtak.hu/5181/1/Kazmer_Major_2010_archaeoseis_al-Marqab.pdf'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
