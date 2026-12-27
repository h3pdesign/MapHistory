import {area,ASHLAR,EARTH,grow,IRON,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort} from './fort.js'
import {props} from './props.js'
import {between,chance,ruins} from './ruin.js'
import {southern} from './southern.js'

// Belvoir above the Jordan. Outlines of both squares, of the halls and the bridge from OpenStreetMap (ODbL), heights, stone and gaps by
// hand after photographs, depth of the ditch as published. Level 0 is the outer court.
const turn=r=>area(r)<0?r:[...r].reverse(),DITCH=-13
const OUT=[[89.6,-59.3],[93.2,-59.7],[93.2,-68.5],[83.5,-68.5],[83.1,-62.5],[35.6,-62.5],[35.6,-67.7],[26.3,-67.7],[26.3,-61.7],[-7.9,-61.7],[-7.9,-66.5],[-18,-66.5],[-18,-56.5],[-11.9,-54.9],[-11.9,-18.4],[-18,-18.4],[-19.2,-6.3],[-13.9,-6.3],[-13.9,31],[-21.6,31],[-22.8,40.5],[-13.2,41.8],[-13.6,36.5],[22.3,41.4],[22.3,45.8],[32.4,47],[33.2,43.3],[82.7,49],[85.5,39.8],[81.1,39],[82.7,31],[89.2,31.3],[94,-11.6]]
const RIM=[[98,-86],[40,-87],[-14,-86],[-37,-80],[-38,-40],[-39,0],[-40,44],[-34,60],[10,62],[50,65],[96,69]],EDGE=[...RIM,[150,75],[150,-92]]
const plateau=(x,z)=>-.6-Math.max(0,-z-60)*.045-Math.max(0,x-20)*.02,slope=x=>-5-(x-94)*.36
export function land(x,z,natural){
  if(within(OUT,x,z))return -1.2
  const east=x>86,out=within(EDGE,x,z)
  if(out){const n=Math.sin(x*.5)*Math.cos(z*.4)*.35;if(!east)return DITCH+.3+n*.3;const s=slope(x)+n,inside=z>-56&&z<44?s:Math.min(s,DITCH+Math.max(0,(x-100))*-.36);return x>120?inside+(natural-inside)*Math.min(1,(x-120)/40):inside}
  const d=apart(EDGE,x,z),p=plateau(x,z);return x>140?natural:d<3?p-2.4:p+(natural-p)*Math.min(1,Math.max(0,d-8)/70)
}

export function build(k,ground){
  const {person,tree,rock}=props(k,ground),{palm}=southern(k,ground),{hole}=fort(k,ground),{wall,line,crag}=ruins(k,ground),{roll}=k,u=k.using
  const DARK='#6f6966',MID='#7f7872',LIME='#cbb698',SAND='#a8957c',m=mason(k,{stone:DARK,trim:LIME}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),box=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]]
  const pointed=(c,w,y,s,h)=>[[c-w,y],[c+w,y],[c+w,s],[c+w*.8,s+(h-s)*.5],[c+w*.42,s+(h-s)*.85],[c,h],[c-w*.42,s+(h-s)*.85],[c-w*.8,s+(h-s)*.5],[c-w,s]]
  const basalt=(draw,ink=DARK,kind=ASHLAR)=>u({ink,kind},draw)
  /** A vaulted hall from a to b, wide metres across: a tunnel through a closed body; its top is covered with rubble. */
  const hall=(a,b,wide,{high=5,crown=4.1,spring=1.5,inner=.72,ink='#a08d76'}={})=>{const f=face(a,b),g=f.frame(f.long/2,0),h={...g,turn:g.turn-90};const F=(({x,z,turn})=>{const t=turn*Math.PI/180;return {x,z,turn,ux:Math.sin(t),uz:-Math.cos(t)}})(h);u({ink,kind:RUBBLE},()=>k.plate(F,[[-wide/2,-.05],[wide/2,-.05],[wide/2,high-.5],[wide*.2,high+.1],[-wide*.25,high],[-wide/2,high-.6]],[pointed(0,wide/2*inner,.03,spring,crown)],f.long))}

  named(['Outer walls','Äußere Mauern'],['A square of walls about 110 metres long on each side, with towers at the corners and in the middle of the sides. Large blocks of black basalt, cut from the ditch itself, form a steep slope that rams and miners could hardly attack.','Ein Quadrat aus Mauern von etwa 110 Metern Länge je Seite, mit Türmen an den Ecken und in der Mitte der Seiten. Große Blöcke aus schwarzem Basalt, aus dem Graben selbst gebrochen, bilden eine steile Böschung, die Rammböcke und Mineure kaum angreifen konnten.'],()=>{
    const ring=turn(OUT);basalt(()=>k.solid(ring,DITCH-1,-.02,{out:2.6,top:[SAND,EARTH]}))
    // What stands above the court is broken: higher along the south and the west, almost gone in the north-east.
    const high=[[-18,-62,1.6],[-12,-40,1.2],[-18,-12,3.1],[-14,8,1],[-14,20,1.8],[-20,36,3.2],[0,38.4,2.7],[27,46,3.4],[50,45,2.3],[78,48,3],[88,31,2.6],[92,0,1.2],[93.4,-12,2],[91,-40,.8],[90,-64,1.7],[60,-62,.8],[31,-66,2.4],[10,-62,1.3]]
    basalt(()=>wall(ring,high,{rag:.75,step:2,inner:[grow(ring,-2)],foot:-.4,windows:[[-13.9,10.8,.03,2.4,2.3]]}),MID)
    for(let i=0;i<ring.length;i++){const f=face(ring[i],ring[(i+1)%ring.length]);if(f.long<9||f.at(0)[0]>86)continue;for(let j=0;j<f.long/7;j++)if(roll()<.55){const v=roll()*f.long,y=-1-roll()*8,[x,z]=f.at(v,.1+(-y/13)*2.6);tree(x,z,{y:y-.3,h:.7+roll()*.8,kind:'bush',ink:['#6f8145','#7c8a4b'][j%2]})}}
  })
  named(['Halls along the outer wall','Hallen an der Außenmauer'],['Vaulted halls ran along the inside of all four walls. They held stables and stores and gave the court a second ring of cover. The southern one still has its vault.','Gewölbte Hallen liefen innen an allen vier Mauern entlang. Sie dienten als Ställe und Lager und gaben dem Hof einen zweiten Ring von Deckung. Die südliche hat ihr Gewölbe noch.'],()=>{
    hall([-7.6,17],[-7.6,34.5],8.4);hall([-3.4,31],[14.5,32.6],8.2);hall([64,36.4],[80.5,38.4],8.6,{high:5.4});hall([-2,-52.6],[14.6,-53.4],7,{high:4.2,crown:3.4});hall([75.5,-53.4],[86.4,-53.4],6.6,{high:4,crown:3.2});hall([84.6,-28],[84.6,-12.4],8.2,{high:4.8})
    const T=[[-3.5,-27.6,2.6],[-3.5,-14,1.9],[-4.7,0,2.3],[20,30,3.1],[45,32,2.6],[75,37,3],[78,15,2],[82,-10,2.6],[78,-38,1.4],[55,-51,1.3],[25,-50.5,2.2],[-3,-43,1.8]],go=(...p)=>{for(let i=1;i<p.length;i++)basalt(()=>line(p[i-1],p[i],1.1,T,{rag:.55,foot:-.3}),i%2?MID:'#8a7f74',RUBBLE)}
    go([-3.2,-48.5],[-3.5,-36.4]);go([-3.5,-27.6],[-3.5,-14.4]);go([-4.7,-4.8],[-4.7,8.5]);go([18.3,29.7],[29.5,30.5]);go([33,31],[36.6,31.3]);go([40.4,31.7],[54.5,33.8]);go([57.5,34.6],[62.6,35.6]);go([76.7,30.5],[77.5,24.9]);go([78.7,19.3],[80.7,5.3]);go([80.7,-.3],[82.2,-11]);go([72.7,-24.4],[80,-24.4]);go([73.1,-46.4],[73.9,-30.8],[82.7,-30.8]);go([69.8,-51.2],[75,-51.4]);go([63.8,-51.2],[44.5,-51.7]);go([37.2,-50.4],[20.3,-50.9])
    // Cross walls of the bath and the cistern in the east.
    go([73.4,-40],[82,-40.6]);go([78,-46],[78.3,-31]);basalt(()=>{k.solid(turn(box(74.6,-39,77.4,-33)),-.1,.9,{holes:[box(75.1,-38.5,76.9,-33.5).reverse()],top:[LIME,PLAIN]})},LIME,RUBBLE)
  })
  named(['Eastern gate and outwork','Osttor und Vorwerk'],['The main way in began at the south-eastern corner. A ramp led along the wall to a great tower before the eastern side and turned back there to the inner gate, always under the eyes of the defenders. Only the feet of these walls are left; the outline of the outer tower is simplified here.','Der Hauptzugang begann an der Südostecke. Eine Rampe führte an der Mauer entlang zu einem großen Turm vor der Ostseite und bog dort zum inneren Tor um, immer unter den Augen der Verteidiger. Von diesen Mauern steht nur noch der Fuß; der Umriss des äußeren Turms ist hier vereinfacht.'],()=>{
    basalt(()=>{line([98,16.9],[94.8,40.5],1.8,(x,z)=>ground(x,z)+2.4,{rag:.7});line([94.8,40.5],[86.4,39.9],1.8,(x,z)=>ground(x,z)+3,{rag:.5,windows:[[90.4,40.2,ground(90.4,40.2)+.1,2.6,2.4]]});line([98,16.9],[101,2],1.6,(x,z)=>ground(x,z)+1.8,{rag:.6})})
    const t=turn([[99,-22],[99,0],[119,1],[119,-22]]);basalt(()=>{wall(t,(x,z)=>-6.6+(x-99)*-.12,{rag:1,step:2,inner:[grow(t,-3)],sink:4})},DARK)
    // The ramp.
    loose('#b3a088',PAVING,()=>{for(let i=0;i<9;i++){const z=39-i*4.4,y=-6+i*.32,p=(x,q,h)=>[x,h,q];k.quad(p(89.8+i*.42,z,y+.8),p(95.2+i*.25,z,y+.8),p(95.2+(i+1)*.25,z-4.4,y+1.12),p(89.8+(i+1)*.42,z-4.4,y+1.12))}})
  })

  named(['Inner castle','Innere Burg'],['A castle within the castle: a square of 40 metres with four corner towers and a gate tower of its own. It could go on fighting when the outer walls had fallen. Its plan is often called the first true concentric castle of the crusaders.','Eine Burg in der Burg: ein Quadrat von 40 Metern mit vier Ecktürmen und eigenem Torturm. Sie konnte weiterkämpfen, wenn die äußeren Mauern gefallen waren. Ihr Plan gilt oft als erste wirklich konzentrische Burg der Kreuzfahrer.'],()=>{
    const Q=[[16.2,-31],[15.1,11.6],[56.2,14.1],[55.2,-28.1]],ring=turn(Q),inner=grow(ring,-2.9)
    // Basalt below, limestone above it.
    const tops=[[16,-24,4.4],[15.6,-14,6.4],[15.3,-5,6.8],[15.2,6,4.6],[22,12.2,3.1],[40,13.2,4],[52,13.9,3],[56,6,2.6],[55.7,-8,3.6],[55.3,-22,4.6],[46,-28.7,5.4],[34,-29.6,6],[22,-30.6,5.2]]
    basalt(()=>wall(ring,(x,z)=>Math.min(3.1,between(tops)(x,z)),{rag:.05,step:2,inner:[inner],foot:-.4,windows:[[15.6,-9.8,.03,2.5,2.9,'pointed'],[40,13.2,1.5,.5,1.2],[55.6,-14,1.4,.5,1.2]]}))
    u({ink:'#b5a18a',kind:ASHLAR},()=>{const at=between(tops);for(const [a,b] of [[[16.2,-31],[15.75,-14]],[[15.55,-6.2],[15.2,6.5]],[[25,12.2],[46,13.5]],[[55.55,-12],[55.2,-28.1]],[[55.2,-28.1],[16.2,-31]]]){const f=face(a,b),c=f.long;line(f.at(.2,-1.45),f.at(c-.2,-1.45),2.5,(x,z)=>Math.max(3.3,at(x,z)),{rag:.7,step:1.6,foot:2.2})}})
    // Corner towers.
    for(const [r,h] of [[[[16.4,-38.5],[9.2,-38.7],[9,-31.2],[16.2,-31]],4.6],[[[55.3,-36.3],[55.2,-28.1],[63,-28],[63.1,-36.3]],3.4],[[[56.2,14.1],[55.8,19.7],[61.4,20.1],[61.8,14.5]],2.6],[[[8.5,11.6],[8.5,18.2],[15.1,18.2],[15.1,11.6]],5]]){const t=turn(r);basalt(()=>wall(t,(x,z)=>h+.9*chance(x,z,7),{rag:.6,inner:[grow(t,-1.7)],foot:-.4}));u({ink:'#a99a84',kind:EARTH},()=>k.solid(grow(t,-1.6),-.3,h*.45))}
  })
  named(['Gate tower','Torturm'],['Whoever wanted to enter the inner castle had to turn at a right angle inside this tower, between two gates.','Wer in die innere Burg wollte, musste in diesem Turm zwischen zwei Toren im rechten Winkel abbiegen.'],()=>{
    const t=turn([[15.8,-16.8],[4.2,-16.8],[4.2,-3.1],[15.5,-2.3]]);basalt(()=>wall(t,[[4.2,-16.8,4.4],[4.2,-3.1,6.9],[10,-2.8,5.6],[15.5,-2.3,6.6],[15.8,-16.8,6.2],[10,-16.8,3.6]],{rag:.5,inner:[grow(t,-1.9)],foot:-.4,windows:[[9.6,-2.7,.03,2.5,3.3,'pointed']]}))
    // The gate into the court: two arches of black basalt behind each other, the higher one stands free against the sky.
    const g=face([15.4,-13],[15.2,-6.6]),A=g.frame(3.2,.55),B=g.frame(3.2,-3.4);basalt(()=>{k.plate(A,[[-2.3,0],[2.3,0],[2.3,4],[1.5,5.2],[0,5.9],[-1.5,5.2],[-2.3,4]],[pointed(0,1.45,.02,3.1,5.1)],.8);k.plate(B,[[-1.9,0],[1.9,0],[1.9,3.2],[1.2,4],[0,4.4],[-1.2,4],[-1.9,3.2]],[pointed(0,1.25,.02,2.3,3.8)],.8)},'#5d5856')
    basalt(()=>{for(let i=0;i<3;i++)k.solid(R(face([14.6,-11.6],[14.6,-8]),0,3.6,-.5-i*.5,-2.2),-.1,.12+i*.13)})
  })
  named(['Inner court','Innerer Hof'],['Vaulted rooms surrounded the court on all four sides: a kitchen with three stoves, a dining hall and stores. The upper floor with the chapel and the rooms of the knights has fallen. Carved stones of the chapel were found in the rubble.','Gewölbte Räume umgaben den Hof auf allen vier Seiten: eine Küche mit drei Herden, ein Speisesaal und Lager. Das Obergeschoss mit der Kapelle und den Räumen der Ritter ist eingestürzt. Behauene Steine der Kapelle fanden sich im Schutt.'],()=>{
    const L={ink:'#c2ad90',kind:ASHLAR}
    loose('#b9ab97',PAVING,()=>k.lid(turn([[23,-19.6],[24.8,2.4],[46,4],[46.8,-19.2]]),.06))
    // Northern range with its vaults: arches open to the court, the way into the rooms behind.
    u(L,()=>{k.solid(turn([[19.4,-27.6],[19.6,-20.6],[47.4,-19.6],[47.4,-26]]),-.4,5.1,{top:['#a4967c',EARTH],openings:[[[24.2,-20.4],.05,'pointed',3.8,3.7,5.2,'stone'],[[30.2,-20.2],.05,'pointed',4.2,3.8,5,'stone'],[[35,-20],.05,'rect',1.2,2.2,3,'dark'],[[41.6,-19.8],.05,'pointed',4,3.9,5.4,'stone']]})
      line([19.6,-21.4],[47.2,-20.4],1.4,(x)=>5.2+Math.max(0,Math.sin(x*.45))*1.5,{rag:.6,foot:4})})
    // Western and southern range: walls with arches, vaults broken off.
    u(L,()=>{line([22.4,-19.6],[22.9,-13],1.2,[[22.4,-19,4.8],[22.9,-13,4.2]],{rag:.5,foot:-.2});line([23,-7.4],[25.1,2.9],1.2,[[23,-7,4.4],[25,2.9,3.4]],{rag:.6,foot:-.2,windows:[[23.9,-3,.04,1.5,2.3,'pointed']]});line([25.1,2.9],[45.7,4.5],1.2,[[25,3,3.2],[31,3.4,4.9],[38,3.9,5.3],[45.7,4.5,3.6]],{rag:.7,foot:-.2,windows:[[29,3.2,.04,1.6,2.3,'pointed'],[34.6,3.6,1.9,.6,1.3],[41,4.1,.04,2,2.7,'pointed']]});line([47.3,-19.4],[47.2,-8.8],1.2,[[47.3,-19,5],[47.2,-9,4]],{rag:.6,foot:-.2,windows:[[47.3,-14,.04,1.6,2.4,'pointed']]});line([46.6,-2.8],[45.7,4.5],1.2,3.4,{rag:.7,foot:-.2});line([38.8,5],[38.6,10.4],1,3.2,{rag:.6,foot:-.2});line([48,-7],[53.2,-7.2],1,3,{rag:.6,foot:-.2,windows:[[50.6,-7.1,.04,1.1,2]]})})
    // The eastern hall keeps half of its vault.
    hall([51,-26],[51,-9.4],5.6,{high:4.9,crown:4,ink:'#b39f86'});hall([19.2,3.4],[19.2,10.4],5.4,{high:4.5,crown:3.8,ink:'#b39f86'})
    // Stoves, basin and mouth of the cistern.
    basalt(()=>{for(let i=0;i<3;i++){const x=49.6,z=-5+i*1.7;k.cone(x,z,.75,.7,0,.85,12);loose('#2e2825',PLAIN,()=>k.lid(turn([[x-.4,z-.4],[x+.4,z-.4],[x+.4,z+.4],[x-.4,z+.4]]),.87))}k.cone(34,-8,.8,.95,0,.75,12);k.solid(turn(box(38.8,-9.6,40.4,-8)),0,.5)})
    loose('#2e2825',PLAIN,()=>{k.lid(turn(box(39.1,-9.3,40.1,-8.3)),.53)});loose('#6b7d74',PLAIN,()=>k.cone(34,-8,.7,.7,.7,.77,12))
  })

  // The ditch: living rock on its outer side, broken by the quarrymen.
  named(['Ditch','Graben'],['The ditch is 20 metres wide and about 14 metres deep, cut into the basalt on three sides. Its rock became the walls. On the east the mountain falls steeply to the Jordan, so that no ditch was needed.','Der Graben ist 20 Meter breit und etwa 14 Meter tief, auf drei Seiten in den Basalt gehauen. Sein Gestein wurde zu Mauern. Im Osten fällt der Berg steil zum Jordan ab, dort war kein Graben nötig.'],()=>{
    const pts=[];for(let i=1;i<RIM.length;i++){const f=face(RIM[i-1],RIM[i]),n=Math.round(f.long/3.2);for(let j=0;j<n;j++)pts.push([f.at(j*f.long/n),f.n,f.at(j*f.long/n,1)])}
    const rows=pts.map(([[x,z],n],i)=>{const s=within(EDGE,x+n[0]*2,z+n[1]*2)?1:-1,p=plateau(x,z),q=(o,y,e)=>[x+n[0]*s*(o+e*chance(x,z,i%7)),y,z+n[1]*s*(o+e*chance(z,x,3))];return [q(-4.5,p-.05,0),q(-.2,p+.1,.7),q(.5,p-2.6,.9),q(.3,p-4.6,.8),q(1.5,p-7.6,1),q(1.9,p-9.8,1),q(3.6,DITCH-.3,.8)]})
    for(let j=0;j<6;j++)loose(j?['#847a70','#776d66','#8b8073','#736a64','#80766b'][j-1]:'#b7aa70',j?RUBBLE:EARTH,()=>{for(let i=0;i<rows.length-1;i++){const [a,b]=[rows[i],rows[i+1]];k.quad(a[j+1],b[j+1],b[j],a[j]);k.quad(a[j],b[j],b[j+1],a[j+1])}})
    for(let i=0;i<70;i++){const [[x,z]]=pts[Math.floor(roll()*pts.length)],f=apart(OUT,x,z)>14;const a=roll()*6.28,d=roll()*5;if(f)rock(x+Math.cos(a)*d,z+Math.sin(a)*d,.6+roll()*1.6,['#7d746c','#6f6864','#978b7c'][i%3])}
  })
  named(['Bridge','Brücke'],['Visitors cross the ditch on a modern bridge. In the 12th century a wooden bridge stood here that could be raised or broken off.','Besucher überqueren den Graben auf einer modernen Brücke. Im 12. Jahrhundert stand hier eine hölzerne Brücke, die sich hochziehen oder abbrechen ließ.'],()=>{
    const f=face([-41.8,11.9],[-12.4,10.7]);loose('#8a7a63',WOOD,()=>k.solid(R(f,0,f.long,-1.3,1.3),-.32,.05));loose('#5b5a57',IRON,()=>{for(const s of [-1,1]){const p=(v,y)=>{const [x,z]=f.at(v,s*1.3);return [x,y,z]};k.beam(p(0,-.45),p(f.long,-.45),.3,.5);for(const h of [.55,1.1])k.beam(p(0,h),p(f.long,h),.06);for(let i=0;i<=12;i++)k.beam(p(i*f.long/12,0),p(i*f.long/12,1.1),.06);for(const v of [10,20])k.beam(p(v,DITCH),p(v,-.4),.35)}})
  })

  // Paths, fallen blocks, dry grass and a few trees.
  const way=(pts,w,ink='#b7a88f',lift=.08,level)=>loose(ink,PAVING,()=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),n=Math.ceil(f.long/5),q=(v,o)=>{const [x,z]=f.at(v,o);return [x,(level??ground(x,z))+lift,z]};for(let j=0;j<n;j++)k.quad(q(j*f.long/n,w/2),q((j+1)*f.long/n+.1,w/2),q((j+1)*f.long/n+.1,-w/2),q(j*f.long/n,-w/2))}})
  way([[-12,10.7],[0,10.4],[4,2],[9.6,-1.8]],2.4,undefined,.05,0);way([[0,10.4],[1.6,22],[17,24],[60,27],[70,18],[66,-20],[64,-44],[20,-46],[2,-42],[2,2]],2,undefined,.05,0);way([[-41.8,11.9],[-70,14],[-92,8],[-110,-14]],3);way([[-32,-70],[-30,-30],[-30,46],[0,53],[60,57]],9,'#ab9c86',.12)
  for(let i=0;i<190;i++){const a=roll()*6.28,d=40+roll()*95,x=36+Math.cos(a)*d,z=-9+Math.sin(a)*d;if(within(OUT,x,z)||x>150||ground(x,z)<-40||Math.hypot(x+60,z-12)<14)continue;rock(x,z,.35+roll()*1.1,['#7d746c','#6f6864','#978b7c'][i%3])}
  u({loose:true},()=>{for(let i=0;i<80;i++){const x=-2+roll()*76,z=-46+roll()*76;if(within([[4,-40],[4,20],[63,21],[64,-38]],x,z)&&!within([[24,-18],[25,2],[45,3],[46,-18]],x,z))continue;const r=.25+roll()*.4;u({ink:['#6f6966','#8b8177','#b9a68c'][i%3],kind:PLAIN},()=>k.solid(turn([[x-r,z-r*.7],[x+r,z-r*.6],[x+r*.9,z+r*.7],[x-r*.8,z+r*.6]]),-.05,r*.9))}})
  const G=['#7a8550','#6d7f4a','#87905a'];for(let i=0;i<130;i++){const x=-200+roll()*155,z=-160+roll()*320;tree(x,z,{h:2.5+roll()*3.5,kind:roll()<.4?'bush':undefined,ink:G[i%3]})}
  for(let i=0;i<60;i++){const x=-36+roll()*20,z=-80+roll()*130;if(!within(OUT,x,z)&&apart(OUT,x,z)>4)tree(x,z,{h:.7+roll()*1.3,kind:'bush',ink:G[i%3]})}
  for(let i=0;i<240;i++){const x=96+roll()*150,z=-190+roll()*380;if(x<124&&z>-26&&z<44)continue;tree(x,z,{h:.6+roll()*1.6,kind:'bush',ink:['#8f8f58','#7a8550','#9a9560'][i%3]})}
  for(const [x,z] of [[-52,2],[-55,24],[-60,-6],[-49,30]])palm(x,z,8+roll()*2)
  for(let i=0;i<22;i++){const t=roll()*360,coat=['#c9824a','#3f5a78','#e3ddd0','#54603f','#a44b3c'][i%5];if(i<5)person(-38+i*5+roll()*2,11.8-(i*5)*.04,t,{y:.05,coat});else if(i<11)person(28+roll()*15,-16+roll()*16,t,{y:.06,coat});else if(i<16)person(2+roll()*2,-30+roll()*50,t,{y:.02,coat});else person(-29+roll()*2,-40+roll()*70,t,{coat})}
}

export const castle={
  id:'belvoir',name:['Belvoir Castle','Burg Belvoir'],place:['Jordan Valley, Israel','Jordantal, Israel'],spot:[35.5211,32.5955],zero:298,dem:'belvoir',usual:2026,seed:31,reach:300,
  soil:{uGrass:'#a89d5e',uDry:'#bda970',uSoil:'#a88f6c',uRock:'#7f766d',uTree:'#6d7a48'},sun:[232,40],air:['#7aa8d6','#e9e5da'],haze:.00012,
  stages:[[2026,['Today','Heute'],['The ruin as it stands since the excavation of 1966.','Die Ruine, wie sie seit der Ausgrabung von 1966 steht.']]],
  home:[[34,-3,-8],236,30,190],cover:[[34,-4,-8],232,24,176],mini:{view:[[36,-6,-10],228,34,240],foot:-13},table:[36,-10,92,228],
  sights:[
    [['South-western corner','Südwestecke'],[-14,-6,32],222,20,78],[['Inner castle','Innere Burg'],[34,2,-9],232,36,84],[['Gate tower','Torturm'],[12,3,-6],214,12,30],[['Inner court','Innerer Hof'],[34,1,-10],168,30,38],[['Ditch and bridge','Graben und Brücke'],[-22,-5,4],349,3,46],[['Vaulted hall in the south','Gewölbte Halle im Süden'],[4,1.9,31.65],95,0,16],[['Eastern outwork','Vorwerk im Osten'],[98,-4,8],112,24,80],[['Above the Jordan valley','Über dem Jordantal'],[34,0,-8],262,14,210],[['From above','Von oben'],[36,0,-9],180,76,190]
  ],
  cuts:[],
  story:[['The Hospitallers bought the hill in 1168 and built this castle within a few years, 500 metres above the Jordan. From here they watched the crossings of the river. In 1182 and 1183 the armies of Saladin passed below it.','Die Johanniter kauften den Hügel 1168 und bauten diese Burg in wenigen Jahren, 500 Meter über dem Jordan. Von hier überwachten sie die Übergänge des Flusses. 1182 und 1183 zogen die Heere Saladins unter ihr vorbei.'],['After the defeat at Hattin in 1187 Belvoir held out for a year and a half. Its walls were already undermined when the garrison gave up on 5 January 1189 and was allowed to leave for Tyre. In 1217 and 1218 the Muslim rulers had the castle pulled down, so that no crusader could use it again.','Nach der Niederlage bei Hattin 1187 hielt Belvoir anderthalb Jahre stand. Seine Mauern waren schon unterminiert, als die Besatzung am 5. Januar 1189 aufgab und nach Tyros abziehen durfte. 1217 und 1218 ließen die muslimischen Herrscher die Burg abtragen, damit kein Kreuzfahrer sie wieder nutzen konnte.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the ruin as it stands today, nothing has been completed. Outlines of walls and halls come from the map, the depth of the ditch is published. Heights of the broken walls and the arches in the court follow photographs and may be a metre off. The tower before the eastern gate, single fallen blocks and plants are placed roughly.','Das Modell zeigt die Ruine, wie sie heute steht, nichts wurde ergänzt. Die Umrisse von Mauern und Hallen stammen aus der Karte, die Tiefe des Grabens ist veröffentlicht. Die Höhen der gebrochenen Mauern und die Bögen im Hof folgen Fotografien und können um einen Meter abweichen. Der Turm vor dem Osttor, einzelne Blöcke und Pflanzen sind ungefähr gesetzt.'],
  sources:[['Israel Ministry of Foreign Affairs, in Jewish Virtual Library: Belvoir','https://www.jewishvirtuallibrary.org/belvoir-crusader-fortress'],['BibleWalks: Belvoir','https://www.biblewalks.com/belvoir'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
