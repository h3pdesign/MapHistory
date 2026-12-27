import {caps} from './caps.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {fronts} from './fronts.js'
import {arc,ASHLAR,GLASS,grow,PAVING,PLAIN,PLASTER,RUBBLE,within,WOOD} from './kit.js'
import {manor} from './manor.js'
import {surveyed} from './survey.js'

// Grabštejn in metres around 14.87606 E, 50.84608 N; level 0 is 300 m above the sea. The lower court lies at 25, the upper one at 30.
// Walls and roofs follow the Czech surface model of half a metre, windows photographs.
const CREAM='#cdbb95',WARM='#cfb582',GREYISH='#c3b596',TRIM='#8d8471',TILE='#a3634c',LEAD='#6a7073',GROUND='#aca089'
// The high wings north and east with their ridge, and the low wings around the lower court, against the clock.
const HIGH=[[-29.8,-15.9],[-28.6,-10],[-27.4,-6],[-20,-6.4],[-4.4,-7.6],[12.6,-8.8],[16.4,-3.8],[15.6,.7],[3.4,.6],[3,9],[1.4,16],[-1,21.8],[-.4,31],[11.6,31],[16,20.6],[26.3,.3],[28.6,-5],[31,-21.6],[28.4,-22.6],[-6,-18.9],[-12,-18.1]]
const TOP=[[-24,-12.2,43.4],[-20,-12.6,43.4],[5,-15,43.5],[23,-15.5,43.8],[22,-4,43.9],[14.5,3.5,45],[11.6,12,44.9],[5.5,23.5,45]]
const LOW=[[-27.6,-5.85],[-28.6,0],[-33.6,17],[-28.6,21.4],[-20,25.3],[-12.4,28.4],[-7,30.6],[-.5,30.9],[-1.1,21.9],[-26,15.4],[-21,1.2],[-3.6,1],[-3.6,-7.5],[-20,-6.25]]
const LINE=[[-5,-2.6,38.2],[-23.5,-2.6,38.2],[-27.6,8,38.4],[-29.4,16,38.4],[-16,22.6,38.4],[-2.4,26.4,38.4]]
const COURT=[[-21,1.2],[-26,15.4],[-1.1,21.9],[1.4,16],[3,9],[-1.2,8.7],[-1.2,.5],[-3.6,1]],UPPER=[[-3.6,-7.6],[-3.6,-.7],[15.6,-.7],[16.4,-3.8],[12.6,-8.8]]
const ZONE=[[-36,-19],[-36,22],[-14,35],[17,37],[24,16],[34,-6],[36,-25],[30,-44],[-20,-42]]
const story=(name,text)=>({item:{name,text}})
const land=(x,z,natural)=>within(UPPER,x,z)?29.8:within(COURT,x,z)?25.1:within(HIGH,x,z)||within(LOW,x,z)?Math.min(natural,25):natural

function more(k,ground,p,data){
  const m=mason(k,{stone:CREAM,trim:TRIM,roof:TILE,metal:'#4c5052'}),{block,loose,quoins}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:'#9b8f7a',flue:'#d2c8b6',roof:TILE}),{flue,square}=F
  const H=manor(k,m,cap,F,{roof:TILE,stone:TRIM,copper:LEAD}),{ranks,lay,slopes,house,helmet,brows,on}=H,{roll}=k,paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  F.town(data,ground,(ring,x,z)=>within(ZONE,x,z),[60,-70,90],{walls:['#e3d9c4','#d9c79c','#cfc4ae'],roofs:['#a05f48','#8f5846']})
  const V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  const big=[1.35,2.2,{bars:[2,4],e:.2}],small=[1,1.25,{bars:[2,2],e:.16}],gate={kind:'round',back:'dark',deep:2,bars:null,e:.4}
  /** Straight stone hoods over the large windows. */
  const hoods=(f,at,y,w=1.35)=>loose(TRIM,PLAIN,()=>{for(const u of typeof at==='number'?Array.from({length:at},(_,i)=>f.long*(i+.5)/at):at){block(f,u-w/2-.35,u+w/2+.35,y+1.42,y+1.6,.24);block(f,u-w/2-.25,u+w/2+.25,y-1.4,y-1.24,.14)}})
  const eaves=(ring,y)=>loose('#b7a98c',PLAIN,()=>facesOf(ring).forEach(f=>f.long>1.2&&(block(f,-.05,f.long+.05,y-.5,y-.12,.28,-.05,.1),block(f,-.05,f.long+.05,y-.85,y-.72,.07))))

  /* ---- The high wings ---- */
  k.using(story(['Old castle','Altes Schloss'],['The oldest part of the castle stands around the small upper court. Jiří Mehl of Střelice had it rebuilt as a Renaissance castle after 1562. Its chapel of Saint Barbara keeps paintings of that time.','Der älteste Teil der Burg umgibt den kleinen oberen Hof. Georg Mehl von Strehlitz ließ sie nach 1562 zum Renaissanceschloss umbauen. Die Kapelle der heiligen Barbara bewahrt Malereien aus dieser Zeit.']),()=>{
    const f=facesOf(HIGH),open=[],put=(i,list)=>open.push(...ranks(f[i],list))
    put(0,[[38,[1.6],...small],[33,[4.4],...big]]);put(1,[[38,[2],...small],[33,[2],...big]])
    put(3,[[38,[2,7,12],...small]]);put(4,[[37.6,[2,5.4,8.8,12.2,15.4],1.1,1.9,{bars:[3,5]}],[33,[2,5.4,12.2,15.4],1.3,2.2,{bars:[4,6]}],[31.6,[8.8],1.6,2.8,{back:'door',bars:null,deep:.4}]]);put(5,[[37.6,[3],1.1,1.9,{bars:[3,5]}]])
    put(9,[[38,[2.4,5.2],...small],[33.2,[2.4,5.2],...big]]);put(10,[[38,[1.6,4.4],...small],[33.2,[1.6,4.4],...big],[27.2,[3.2],2.6,3.7,gate]])
    put(12,[[38,[2,5.8,9.6],1.15,1.3,{bars:[2,2]}],[32.8,[2],...big],[28.4,[2],1,1.3]])
    put(13,[[38,[2.6,8.4],...small],[32.8,[8.4],...big]]);put(14,[[38,[2,6.4,10.6,14.6,18.4],...small],[32.6,[2,6.4,10.6,14.6,18.4],...big],[26.6,[4.4],3.1,4.4,gate],[26.6,[10.6,14.6],1.1,1.9,{bars:[3,4]}]])
    put(15,[[38,[2.8],...small]]);put(16,[[38,[3,8.4,13.6],...small],[32.8,[3,8.4,13.6],...big],[28.2,[8.4],1,1.4]])
    put(18,[[38,[3,8,13,17,22,27,31.6],...small],[32.8,[3,8,13],...big],[32.4,[18,22,26,30],1.1,2,{bars:[3,5],kind:'round'}],[27.6,[6],1.2,1.4]]);put(20,[[38,[3,7.5,12.5,16],...small],[32.6,[4,8,12,15.6],1.1,2]])
    paint(CREAM,PLASTER,()=>k.solid(HIGH,17,40.2,{openings:open}));lay(slopes(HIGH,40.2,TOP),40.2,{ink:TILE,over:.6});eaves(HIGH,40.2)
    hoods(f[14],[2,6.4,10.6,14.6,18.4],32.6);hoods(f[16],[3,8.4,13.6],32.8);hoods(f[18],[3,8,13],32.8);hoods(f[9],[2.4,5.2],33.2);hoods(f[10],[1.6,4.4],33.2);hoods(f[13],[8.4],32.8)
    for(const g of [f[14],f[13],f[16]])quoins(g,g.long,24,39,{ink:'#b3a37f',w:.9,h:.5,out:.04})
    // Scratched blocks on the front with the gate.
    loose('#bba77c',PLAIN,()=>{const g=f[14];for(let j=0;j<21;j++){const y=25+j*.7;for(let i=0;i<13;i++){const u=.6+i*1.7+j%2*.8;if(u>g.long-1||[2,6.4,10.6,14.6,18.4].some(q=>Math.abs(q-u-.6)<1.6)&&(Math.abs(y-32.6)<1.9||Math.abs(y-38)<1.3)||y<30&&(Math.abs(u+.6-4.4)<2.9||Math.abs(u+.6-10.6)<1.6||Math.abs(u+.6-14.6)<1.6)||y<26.8&&u>18)continue;F.plate(g,u,u+1.3,y,y+.05,.02);F.plate(g,u,u+.05,y,y+.4,.02)}}})
    // The gate of rough blocks.
    loose(TRIM,PLAIN,()=>{const g=f[14];for(const s of [-1,1])for(let i=0;i<7;i++)block(g,4.4+s*1.75-(i%2?.42:.32),4.4+s*1.75+(i%2?.42:.32),24+i*.62,24.58+i*.62,.14);m.arch(g,4.4,27.2,27.3,1.6,.5,.16,12);block(g,2,6.8,29.7,30,.3)})
    // Buttresses to the east.
    paint('#c2b7a2',PLASTER,()=>{m.buttress(f[14],21.2,2,16,35,{out:.8,low:3.6,cap:1});m.buttress(f[15],3.4,2,16,34.6,{out:.8,low:3.4,cap:1})})
    for(const [i,us] of [[14,[4.6,12.6]],[12,[6]],[18,[6,15,24]],[16,[7]],[10,[2.6]],[4,[4,12]]])brows(f[i],us,40.2,i===14?.5:.55)
    for(const [x,z,h] of [[6.6,18,48],[7.4,24.6,48.4],[4,28,47],[17,8,47],[24.6,-1.4,46.4],[-15,-10.4,46.6],[-17,-10.2,46.6],[-19.6,-13.6,46],[3,-17,46],[26,-19,46]])flue(x,z,41,h,.95,18)
  })
  k.using(story(['Stair block','Treppenbau'],['The tall building with a stone gable in the lower court holds the stairs. The doorway beside it leads through the wing to the outer gate.','Der hohe Bau mit steinernem Giebel im unteren Hof birgt die Treppe. Das Tor daneben führt durch den Flügel zum äußeren Tor.']),()=>{
    const S=[[-1.2,.45],[-1.2,8.7],[4.2,8.9],[4.2,.45]],g=facesOf(S);paint(WARM,ASHLAR,()=>k.solid(S,18,41.6,{openings:[...ranks(g[0],[[39,[6.6],1.1,1.6,{bars:[2,3]}],[35.4,[6.6],1.1,1.7,{bars:[2,3]}],[31.6,[6.6],1.1,1.7,{bars:[2,3]}],[37.2,[2],.9,1.4],[33.4,[2],.9,1.4],[26.9,[2],1.3,2.7,{back:'door',bars:null,deep:.3}]]),...ranks(g[1],[[39,[2.2],1.1,1.6,{bars:[2,3]}],[35.4,[2.2],1.1,1.7,{bars:[2,3]}],[31.6,[2.2],1.1,1.7,{bars:[2,3]}]])]}))
    const e0=[10,8.9,41.6],e1=[10,.45,41.6];lay([[on(S[1],41.6),e0,[10,4.6,44.2],[-1.2,4.6,44.2]],[e1,on(S[0],41.6),[-1.2,4.6,44.2],[10,4.6,44.2]]],41.6,{over:.4,skirt:{ink:WARM,kind:PLASTER}})
    loose('#a89a7e',PLAIN,()=>{block(g[0],-.1,8.35,41.2,41.6,.3);k.beam(V(g[0],-.3,41.75,.2),V(g[0],4.15,44.2,.2),.4,.24);k.beam(V(g[0],4.15,44.2,.2),V(g[0],8.6,41.75,.2),.4,.24);block(g[1],-.1,4,41.2,41.6,.2)});for(const u of [2.6,5.6])loose('#33383b',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>V(g[0],u+Math.cos(i*.4488)*.4,40.75+Math.sin(i*.4488)*.4,.05))))
    paint('#9c927e',PLASTER,()=>k.stairs([-3.6,2.2,25.2],[-1.25,2.2,26.3],1.8));quoins(g[0],8.25,25.4,41,{ink:'#b3a37f',w:.8,h:.5,out:.04})
    // The wall to the upper court.
    paint(WARM,ASHLAR,()=>k.solid([[-3.65,-.65],[-3.65,.9],[-1.1,.9],[-1.1,.35],[15.5,.35],[15.5,-.65]],18,35.2));loose(TILE,PLAIN,()=>k.beam([-3.8,35.3,-.1],[15.6,35.3,-.1],1.3,.25))
  })
  k.using(story(['Round tower','Runder Turm'],['The keep of the medieval castle. In 1655 the Emperor ordered it to be lowered, and lightning struck it again in 1843. The dome was rebuilt after old pictures in the 1990s. Since 1993 visitors can climb the tower.','Der Bergfried der mittelalterlichen Burg. 1655 ließ der Kaiser ihn abtragen, 1843 traf ihn noch einmal der Blitz. Die Kuppel wurde in den 1990er Jahren nach alten Bildern neu gebaut. Seit 1993 kann man den Turm besteigen.']),()=>{
    const [x,z]=[17.5,-12],o=(b,y,w,h,kind='rect')=>[side(x,z,5.6,b,1).at(.5),y,kind,w,h,.9,'dark']
    paint(WARM,PLASTER,()=>k.solid(arc(x,z,5.6,0,360,32),24,52.4,{openings:[...Array.from({length:16},(_,i)=>o(i*22.5+5.625,50.7,.75,1.1)),o(230.6,34,.85,1.8),o(208.1,42.4,.6,.7),o(331.9,46,.5,.9)]}))
    loose('#9a8c70',PLAIN,()=>{k.cone(x,z,5.72,5.72,50,50.25,40);k.cone(x,z,5.7,5.7,39.6,39.8,40)})
    // Rough panels in the plaster of the lower part.
    loose('#8d826b',PLAIN,()=>{for(const b of [212,248,266])for(const [y,h] of [[33.4,3],[37.4,1.4]]){const f=side(x,z,5.6,b,1.5);block(f,.1,1.4,y,y+h,.06,-.3)}})
    helmet(x,z,[[[6.2,52.3],[6.25,52.8],[6,54],[5.3,55.8],[4,57.5],[2.4,58.7],[1.5,59.2]],{r:1.25,y0:59.2,y1:62.4},[[1.7,62.4],[1.3,62.8],[1.95,63.7],[1.8,64.6],[.9,65.6],[.3,66.4],[.1,67.2]]],{ink:LEAD,n:28,tip:2.6})
    loose('#5a6063',PLAIN,()=>{const r=[[6.28,52.8],[6.05,54],[5.35,55.8],[4.05,57.5],[2.45,58.7]];for(let i=0;i<28;i++){const s=Math.sin(i*.2244),c=-Math.cos(i*.2244);for(let j=1;j<r.length;j++)k.beam([x+s*r[j-1][0],r[j-1][1],z+c*r[j-1][0]],[x+s*r[j][0],r[j][1],z+c*r[j][0]],.07,.07)}})
  })
  k.using(story(['Northern stair tower','Nördlicher Treppenturm'],['A square tower with a bent red roof stands before the long north front.','Vor der langen Nordfront steht ein quadratischer Turm mit geschweiftem rotem Dach.']),()=>{
    const T=[[-12.2,-24.4],[-12,-17.6],[-6.2,-18],[-6.4,-25]],t=facesOf(T),mid=[-9.2,-21.3,52];paint(GREYISH,PLASTER,()=>k.solid(T,16,44.6,{openings:t.flatMap((f,i)=>i===1?[]:ranks(f,[[42.8,[f.long/2],.8,.8,{kind:'ring',bars:null,rim:null,back:'dark'}],[39.4,[f.long/2],.8,1.3],[33.6,[f.long/2],1.2,1.8,{bars:[3,3]}],[28.4,[f.long/2],.7,1.1]]))}))
    eaves(T,44.6);const a=grow(T,-1.1),b=grow(T,-2);lay([...T.map((q,i)=>{const j=(i+1)%4;return [on(q,44.6),on(T[j],44.6),on(a[j],46.2),on(a[i],46.2)]}),...a.map((q,i)=>{const j=(i+1)%4;return [on(q,46.2),on(a[j],46.2),on(b[j],48.4),on(b[i],48.4)]}),...slopes(b,48.4,[mid])],44.6,{over:.7});m.finial(-9.2,52,-21.3,2)
    const S=[[-32.2,-16.4],[-32.2,-12.2],[-28.4,-12.4],[-28.8,-16.3]],s=facesOf(S);paint(GREYISH,PLASTER,()=>k.solid(S,19,38,{out:.4,openings:[...ranks(s[0],[[36,[2.1],.5,.9],[31.4,[2.1],.5,.9]]),...ranks(s[1],[[35,[1.6],.5,.9],[31,[1.6],.5,.9],[27.6,[1.6],1.2,2.3,{back:'door',bars:null}]])]}))
    eaves(S,38);lay([[on(S[1],38),on(S[2],38),[-28.4,-14.3,39.2],[-32.2,-14.3,39.2]],[on(S[3],38),on(S[0],38),[-32.2,-14.3,39.2],[-28.4,-14.3,39.2]]],38,{over:.4,skirt:{ink:GREYISH,kind:PLASTER}})
  })

  /* ---- The low wings ---- */
  k.using(story(['Lower castle','Unteres Schloss'],['Low wings from the 16th century close the lower court to the south and west, with a round bastion at the corner and another in the middle of the south front. In 1818 they were altered in the classicist style.','Niedrige Flügel aus dem 16. Jahrhundert schließen den unteren Hof nach Süden und Westen, mit einer runden Bastei an der Ecke und einer zweiten in der Mitte der Südfront. 1818 wurden sie klassizistisch verändert.']),()=>{
    const f=facesOf(LOW),win=[1.15,1.6,{bars:[2,3],e:.18}],open=[],put=(i,list)=>open.push(...ranks(f[i],list))
    put(0,[[33.6,[1.6,4.4],...win],[27.6,[3],2.8,3.8,gate]]);put(1,[[33.4,[2.4,6,9.6,13.4],...win],[28.6,[5,12],1.2,2]])
    put(3,[[33.4,[2,6.6],...win],[28,[4.6],1.3,1.7]]);put(4,[[33.4,[2,5.6],...win],[28,[4],1.3,1.7]]);put(6,[[33.4,[2,4.8],...win],[28,[3.4],1.2,1.6]])
    put(8,[[32.6,[3,8,13,18,23],1.3,2,{bars:[2,3]}],[27.4,[4.4,14.6,20],1.1,1.8],[26.6,[8.4],1.3,2.4,{back:'door',bars:null,deep:.3}]]);put(9,[[32.6,[3,7.5,12],1.3,2,{bars:[2,3]}],[27.2,[3,12],1.1,1.7],[26.6,[7.5],1.4,2.5,{back:'door',bars:null,deep:.3}]]);put(10,[[32.6,[2.6,7,11.4,15.6],1.3,2,{bars:[2,3]}],[26.7,[4.8],1.6,2.8,{kind:'round',back:'door',bars:null,deep:.4}],[27,[11.4],.8,.8]])
    paint(CREAM,PLASTER,()=>k.solid(LOW,16,36,{openings:open}));lay(slopes(LOW,36,LINE),36,{ink:TILE,over:.55});eaves(LOW,36);for(const i of [8,9,10])hoods(f[i],i===8?[3,8,13,18,23]:i===9?[3,7.5,12]:[2.6,7,11.4,15.6],32.6,1.3)
    loose('#b5a585',PLAIN,()=>{for(const [i,u,r] of [[3,4.6,2],[4,4,2],[6,3.4,1.8]])m.arch(f[i],u,25,29,r,.18,.08,12)})
    for(const [x,z,r,a] of [[-31.2,19.4,3.3,215],[-9.8,29.6,3.3,175]]){paint(CREAM,PLASTER,()=>k.solid(drum(x,z,r,[a-42,a,a+42].map(b=>[b,1.5]),24),15,36.5,{openings:[a-42,a,a+42].flatMap(b=>[[side(x,z,r,b,1).at(.5),33,'rect',.95,1.5,.35,'pane'],[side(x,z,r,b,1).at(.5),27.6,'rect',.9,1.3,.35,'pane']])}))
      loose('#b7a98c',PLAIN,()=>k.cone(x,z,r+.05,r+.35,36,36.45,24));k.using({ink:TILE,kind:4},()=>k.cone(x,z,r+.6,.1,36.3,39.4,20))}
    for(const [i,us] of [[4,[4]],[3,[4.6]],[8,[6,16]],[1,[8]],[9,[6]]])brows(f[i],us,36,.55)
    for(const [x,z,h] of [[-30,11,41.4],[-26.6,16.6,41],[-24.6,3,41.2],[-19,20.6,41.6],[-13.4,21.4,40.8],[-4.4,24,42],[-2.8,28.6,41.6]])flue(x,z,37,h,.8,20)
    // The house with a steep roof at the corner by the gate.
    const C=[[4,31],[4,34.8],[10.5,35.4],[15.4,31.4],[12.4,29]];house(C,17,28.6,{0:[],2:[[26.4,[2,4.4],1.2,2,{bars:[4,4],back:'stone'}]]},{ink:CREAM})
    lay([[on(C[0],36.4),on(C[1],28.6),on(C[2],28.6),[11.65,31,36.4]],[on(C[2],28.6),on(C[3],28.6),[11.65,31,36.4]],[on(C[3],28.6),on(C[4],28.6),[11.65,31,36.4]],[on(C[4],28.6),on(C[0],28.6),on(C[0],36.4),[11.65,31,36.4]]].slice(0,3),28.6,{ink:'#8f5646',over:.5})
    const g=face([4.2,33.2],[10.6,33.6]);F.glass(g,3.6,31.8,1.4,2,{blind:true,rim:'#e6e2d6',bars:[2,3]});paint('#8f5646',PLAIN,()=>k.solid([g.at(2.7,-.02),g.at(4.5,-.02),g.at(4.5,-2),g.at(2.7,-2)].reverse(),30.4,33.1))
  })

  /* ---- Courts, garden, visitors ---- */
  k.using({ink:GROUND,kind:PAVING},()=>{k.lid([...COURT].reverse(),25.2);k.lid([...UPPER].reverse(),29.95)})
  for(const [x,z] of [[-14,8],[-9,12]]){k.using({ink:'#7b6246',kind:WOOD,loose:true},()=>{k.beam([x-1,25.95,z],[x+1,25.95,z],.8,.07);for(const s of [-.75,.75])k.beam([x-1,25.65,z+s],[x+1,25.65,z+s],.3,.06);for(const s of [-.7,.7])k.beam([x+s,25.2,z],[x+s,25.95,z],.1)})}
  paint('#a39a88',RUBBLE,()=>{for(const [a,b] of [[[-34,27],[-14,34]],[[-14,34],[3,38]]]){const f=face(a,b);block(f,0,f.long,16,ground(...a)+.5,.4,-.4)}})
  for(const [x,z,h,ink] of [[-39,1,15,'#6b3f45'],[-48,-12,17,'#4d6a36'],[-44,14,13,'#5d7a3e'],[36,-26,18,'#4d6a36'],[40,-16,17,'#53703a']])p.tree(x,z,{kind:'round',h,ink})
  for(const [x,z] of [[-24,28],[-19,30],[-3,34],[1,34],[6,38],[13,37],[19,28],[22,20],[-36,8],[-37,-4],[30,2],[33,-4],[-20,-22],[2,-24],[14,-27],[22,-27]])p.tree(x,z,{kind:'bush',h:1.3+roll()*1.3,ink:'#55703a'})
  for(const [x,z] of [[-16,13],[-11,6],[-6,14],[-20,10],[24,14],[27,8],[21,24],[-2,5],[-35,-8]])p.person(x,z,roll()*360,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)]})
}

export const castle=surveyed({
  id:'grabstejn',office:'cz',survey:230,name:['Grabštejn Castle','Burg Grafenstein'],place:['Chotyně, Czechia','Chotyně (Ketten), Tschechien'],spot:[14.87606,50.84608],zero:300,seed:37,reach:100,farthest:1100,
  field:[0,0,240,240],shade:[0,3,110],fields:0,soil:{uGrass:'#64803f',uDry:'#83904f',uSoil:'#85785f',uRock:'#918b80',uTree:'#3f5a31'},sun:[190,42],air:['#7ea9d3','#dde6ea'],
  stages:[[2025,['Today','Heute'],['The castle belongs to the Czech state. The army used the hill until the end of the 1980s and left the buildings to decay; they have been restored step by step since then.','Die Burg gehört dem tschechischen Staat. Die Armee nutzte den Berg bis Ende der 1980er Jahre und ließ die Gebäude verfallen; seitdem werden sie Schritt für Schritt wiederhergestellt.']]],
  home:[[0,34,2],152,16,130],mini:{view:[[0,32,4],152,20,190],foot:10},
  sights:[
    [['From the south-east','Von Südosten'],[2,34,4],142,14,120],[['Lower court','Unterer Hof'],[-6,31,8],236,34,46],[['Round tower','Runder Turm'],[17.5,52,-12],150,10,55],[['Upper court','Oberer Hof'],[6,32,-6],176,50,34],
    [['South front with its bastions','Südfront mit den Basteien'],[-14,31,24],196,8,62],[['North front','Nordfront'],[2,33,-20],12,12,72],[['Gate','Tor'],[21,30,12],112,8,42],[['From above','Von oben'],[0,32,2],180,60,130]],
  story:[
    ['The castle was first mentioned in 1286, when it belonged to the lords of Donín. It watched the road from Zittau into Bohemia. In 1448 the towns of Upper Lusatia besieged it.','1286 wurde die Burg erstmals erwähnt, damals gehörte sie den Herren von Dohna. Sie überwachte die Straße von Zittau nach Böhmen. 1448 belagerten die Städte der Oberlausitz sie.'],
    ['In 1562 Jiří Mehl of Střelice, a high official of the King of Bohemia, bought Grabštejn and turned it into a comfortable castle. The chapel of Saint Barbara was painted between 1564 and 1569.','1562 kaufte Georg Mehl von Strehlitz, ein hoher Beamter des Königs von Böhmen, Grafenstein und machte daraus ein wohnliches Schloss. Die Kapelle der heiligen Barbara wurde von 1564 bis 1569 ausgemalt.'],
    ['Swedish troops held the castle in 1645. Ten years later its outer walls were pulled down. In 1704 it came to the Gallas family and later to the Clam-Gallas, who owned it until 1945.','1645 lagen schwedische Truppen in der Burg. Zehn Jahre später wurden ihre äußeren Mauern abgebrochen. 1704 kam sie an die Familie Gallas, später an die Clam-Gallas, denen sie bis 1945 gehörte.']],
  themes:[['A',['Czechia','Tschechien']]],
  about:['Roofs, walls and the ground follow the official Czech surface and terrain models of half a metre. Windows, gate and tower were placed after photographs; their sizes are estimated. The upper court is known from few pictures. The village houses below follow the open map; the model does not show the rooms.','Dächer, Mauern und Gelände folgen den amtlichen tschechischen Oberflächen- und Geländemodellen von einem halben Meter. Fenster, Tor und Turm wurden nach Fotos gesetzt, ihre Maße sind geschätzt. Vom oberen Hof gibt es nur wenige Bilder. Die Häuser unterhalb folgen der offenen Karte; Räume zeigt das Modell nicht.'],
  sources:[['National Heritage Institute: Grabštejn (in Czech)','https://www.hrad-grabstejn.cz/'],['Lužické hory: Grabštejn, history (in Czech)','https://www.luzicke-hory.cz/mista/index.php?pg=zmgrabc']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#93563f']},woods:[2600,.5],clear:(x,z)=>within(ZONE,x,z),land,more
})
