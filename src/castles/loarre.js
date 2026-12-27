import {arc,ASHLAR,DARK,frame,PAVING,PLAIN,RUBBLE,TILES,within} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {props} from './props.js'
import {between,chance,ruins} from './ruin.js'

// Loarre Castle on its spur of limestone. Every wall and tower follows the map of OpenStreetMap (ODbL), whose places are
// written here in metres from a point east of the castle and moved by `at`. Which wall belonged to what follows published plans of the
// castle, heights come from photographs of the east, north, west and south side. Level 0 is the rock at the foot of the apse.
const at=(x,z)=>[x+55,z-62],R=(...n)=>n.flatMap((v,i)=>i%2?[]:[at(v,n[i+1])])
const CASTLE=R(-45.1,62.3,-41.8,55.2,-42.7,51.6,-45,37.6,-43.3,37.8,-42.5,33.3,-56.1,28.1,-63.9,26.7,-74,35,-75.5,33,-81.7,37.4,-90.8,44.4,-96.4,39.7,-102,47.6,-99.3,48.1,-97.9,68.9,-96.2,80.7,-88.6,79.3,-81.1,77.6,-80.9,75.9,-69.1,75.5,-69.4,72.5,-50.8,71.7,-48.1,71.3,-46.2,69.8,-44.9,68,-44.6,65.6)
// Heights of the ground: along the walls after the photographs, farther out after the elevation model.
const GROUND=[[-44,66,0],[-50,73.5,.4],[-60,74,.6],[-69,77,1],[-41,54,2.6],[-41.5,45,4.6],[-41,36,6.6],[-48,29,7.6],[-58,25,8],[-68,29,7],[-77,33,5],[-88,40,3],[-97,38,1],[-104,48,0],[-101,60,1],[-99,72,1],[-97,83,1],[-88,82,1.6],[-78,79.5,2],[-70,60,4],[-60,45,7],[-85,60,4],
  [-110,44,-7],[-111,56,-11],[-109,70,-11],[-106,86,-12],[-92,92,-11],[-78,90,-10],[-66,86,-8],[-54,81,-5],[-107.4,54,-10],[-105.6,64,-10],[-104.6,74,-11],[-102.6,84,-12],[-91,87.6,-10],[-79,85,-8],[-69,85.5,-7],[-122,56,-19],[-124,78,-23],[-104,102,-22],[-80,102,-18],[-60,98,-14],[-38,82,-11.5],[-32,70,-5],[-20,60,-4],[-5,62,-6],[12,60,-7],[-28,45,2],[-10,40,0],[-20,28,4],[-38,28,7],[-21,14,5],[-3,24,1],[7,36,-3],[15,42,-4.6],[24,58,-7],[30,76,-10],[23,95,-13.5],[0,105,-17],[-20,117,-20],[-36,127,-23],[-56,130,-26],[-44,97,-16],[-10,85,-11],
  [40,60,-9],[36,40,-4],[20,24,1],[-10,2,9],[-50,8,13],[-90,16,9],[-112,28,1],[50,90,-14],[20,115,-19],[-20,140,-26],[-70,145,-29],[-120,120,-30],[-145,80,-31],[-140,45,-17]].map(([x,z,y])=>[...at(x,z),y])
const near=between(GROUND,2.6)
export function land(x,z,natural){
  const d=Math.hypot(x-15,z-15),t=Math.max(0,Math.min(1,(d-70)/75)),k=t*t*(3-2*t)
  return k>=1?natural:near(x,z)*(1-k)+natural*k
}
/** The ground between a path and the same path moved inwards by t metres. */
const strip=(path,t)=>{const n=path.length,off=path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(n-1,i+1)],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1,m=[u[1]/lu*(i>0)+v[1]/lv*(i<n-1),-u[0]/lu*(i>0)-v[0]/lv*(i<n-1)],l=Math.hypot(...m)||1,c=Math.max(.55,l/(i>0&&i<n-1?2:1));return [p[0]+m[0]/l*t/c,p[1]+m[1]/l*t/c]});return [...path,...off.reverse()]}

export function build(k,ground){
  const {person,tree,rock}=props(k,ground),{wall,crag}=ruins(k,ground),{roll}=k,u=k.using
  const WALL='#cdb996',PALE='#dccaa6',GREY='#b8a98e',COPE='#a4967c',CAP='#c3b092',m=mason(k,{stone:PALE,trim:PALE,roof:'#b5795a',metal:'#4a4640'}),{block,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),stone=(draw,ink=WALL,kind=RUBBLE)=>u({ink,kind},draw)
  const pave=(ring,y,ink='#b9ab8d')=>loose(ink,PAVING,()=>k.lid(ring,y)),shift=(w)=>w.map(([x,z,...r])=>[...at(x,z),...r])
  const tops=list=>list.map(([x,z,y])=>[...at(x,z),y]),run=(path,t,top,{windows=[],...o}={})=>wall(strip(path,t),Array.isArray(top)?tops(top):top,{windows:shift(windows),...o})
  const crown=(ring,y,o={})=>k.parapet(ring,y,{thick:.55,breast:.55,high:.95,merlon:1.15,gap:1,loops:false,cope:COPE,...o})
  /** Windows with two arches on a little column. */
  const twin=(f,v,y,w=.62,h=1.7)=>{loose(PALE,PLAIN,()=>{for(const d of [-1,1])m.arch(f,v+d*(w/2+.13),y,y+h-w/2,w/2,.17,.07,7);const [x,z]=f.at(v,.02);k.column(x,z,.1,y,y+h-w/2+.06,{n:8});block(f,v-w-.4,v+w+.4,y-.18,y,.12)})
    loose('#2c251e',DARK,()=>{for(const d of [-1,1]){const c=v+d*(w/2+.13),q=[[-w/2,0],[w/2,0],...Array.from({length:7},(_,i)=>{const a=Math.PI*i/6;return [w/2*Math.cos(a),h-w/2+w/2*Math.sin(a)]})];k.polygon(q.map(([a,b])=>{const [x,z]=f.at(c+a,.025);return [x,y+b,z]}))}})}

  named(['Outer wall','Ringmauer'],['Built in the 13th century, with round towers that stand open towards the inside: whoever took one found no cover in it.','Im 13. Jahrhundert gebaut, mit runden Türmen, die nach innen offen sind: Wer einen davon eroberte, fand darin keine Deckung.'],()=>stone(()=>{
    const T=[[-53.1,128.4,2.3,7],[-21.1,114.9,3.1,8.5],[20.9,93.8,3.2,8.6],[27.4,75.8,3.3,9.6],[22.2,58.7,3.2,9],[14.1,44.4,3.4,11],[6.9,38.4,3.3,10.5],[-2.9,27.1,2.6,8.6],[-20.5,16.4,3,11]],mid=at(-14,74)
    for(const [n,[a,b,r,h]] of T.entries()){const [x,z]=at(a,b),out=Math.atan2(x-mid[0],mid[1]-z)*57.2958,y=ground(x,z)+h,s=n===8?178:128
      wall([...arc(x,z,r,out-s,out+s,24),...arc(x,z,r-.95,out-s,out+s,20).reverse()],y,{rag:.4,step:1,sink:4,seed:n,windows:[[...side(x,z,r,out,.2).at(0),y-h*.45,.22,1.1,'rect'],[...side(x,z,r,out+48,.2).at(0),y-h*.38,.22,1.1,'rect']]});if(n===8)pave(arc(x,z,r-.9,0,360,16).reverse(),y-1.4)}
    const line=(a,b,h,o={})=>{const p=at(...a),q=at(...b),f=face(p,q),g=(x,z)=>ground(x,z)+h,w=[];for(let i=1;i*3.4<f.long-1;i++){const [x,z]=f.at(i*3.4,.1);w.push([x,z,ground(x,z)+h-1.75,.2,.8,'rect'])};wall([f.at(0),f.at(f.long),f.at(f.long,-1.15),f.at(0,-1.15)],g,{rag:.35,step:1.2,sink:3.5,windows:w,...o})}
    line([-60.9,130.2],[-54.5,128.6],3.6);line([-51.4,127.6],[-41.5,124.8],4.4);line([-33.8,121.4],[-23.8,115.9],4.6);line([-18.6,113],[18,94],4.4);line([22.2,91],[26.6,78.4],4.8);line([26.4,73],[23.3,61.4],5);line([20.8,56.4],[15.4,47.4],5.2);line([4.4,36.4],[-1.4,29],5);line([-4.6,25.2],[-17.8,16.6],5.2);line([-23,17.3],[-41.8,25],5);line([-41.8,25],[-52.5,27],4.6)
    // The gate between two of the towers.
    {const p=at(12,42.2),q=at(9,39.8),f=face(p,q),g=ground(...p);wall([f.at(-.6),f.at(f.long+.6),f.at(f.long+.6,-1.3),f.at(-.6,-1.3)],g+6,{rag:.2,windows:[[...f.at(f.long/2,.05),g-.1,1.9,3.3,'round']]})}
    // The square tower, open at its back.
    {const c=R(-39.4,124.3,-41.5,124.8,-39.2,130.2,-31.7,127.4,-33.8,120.9,-35.6,121.6),t=R(-39.4,125.6,-38.4,128.7,-33.3,126.9,-34.7,122.6),y=ground(...at(-36,126))+13;wall([...c,...t.reverse()],y,{rag:.2,step:1.1,sink:4});for(const f of facesOf(c.slice(1,5)).slice(0,3))for(let v=.5;v<f.long-1;v+=2.1)k.solid([f.at(v),f.at(v+1.2),f.at(v+1.2,-.7),f.at(v,-.7)],y-.3,y+.95)}
  },GREY))

  named(['Tower outside the walls','Turm vor den Mauern'],['It stands by itself on the slope and guarded the way up from the south. A small dome covers it.','Er steht allein am Hang und schützte den Zugang von Süden. Eine kleine Kuppel deckt ihn.'],()=>{
    const c=R(-41.2,81,-39.4,86,-34.6,84.4,-36.4,79.3),[w,s,e,n]=facesOf(c),y=ground(...at(-38,82.7));stone(()=>k.solid(c,y-5,y+15.4,{top:[COPE,PAVING]}));stone(()=>{for(const f of [w,s,e,n])for(const [a,b] of [[0,1.1],[f.long-1.3,f.long]])k.solid([f.at(a),f.at(b),f.at(b,-.8),f.at(a,-.8)],y+15.3,y+15.8)})
    const [x,z]=at(-37.9,82.7);loose(COPE,RUBBLE,()=>{const p=[1.95,1.85,1.5,.9,.05];for(let i=0;i<4;i++)k.cone(x,z,p[i],p[i+1],y+15.4+[0,.5,1,1.35][i],y+15.4+[.5,1,1.35,1.5][i],14)})
    for(const f of [s,e,n])twin(f,f.long/2,y+11.6,.7,2.1);loose('#2c251e',DARK,()=>{for(const [f,v,h] of [[w,2.4,6],[s,3.6,5.6],[e,2.2,5]])block(f,v-.12,v+.12,y+h,y+h+.7,.03)})
    stone(()=>{const p=at(-41.4,96.2),q=at(-37.8,86.4);wall(strip([p,q],1),(a,b)=>ground(a,b)+1.4,{rag:.9})},GREY)
  })

  named(['Chapel of San Pedro','Kirche San Pedro'],['King Sancho Ramírez brought canons of Saint Augustine here around 1071 and had this church built, one of the finest Romanesque churches of Spain. A crypt lies below it, and an unusual dome above it.','König Sancho Ramírez holte um 1071 Augustiner-Chorherren hierher und ließ diese Kirche bauen, eine der schönsten romanischen Kirchen Spaniens. Unter ihr liegt eine Krypta, über ihr wölbt sich eine ungewöhnliche Kuppel.'],()=>{
    const TOP=18,[ax,az]=at(-50.3,65.7),apse=arc(ax,az,5.95,2,178,15).reverse(),c=[...R(-69.2,60.6,-72.5,69.9,-69.4,72.5,-56.6,72),...apse,...R(-56.6,60)],S=face(at(-69.4,72.5),at(-56.6,72)),deg=[31.3,54.8,90,125.2,148.7],o=[]
    for(const b of deg){o.push([b,11.8,'round',.7,2.5,.5,'dark']);o.push([b,3.6,'round',.35,1.3,.4,'dark'])}
    const on=b=>side(ax,az,5.93,b,2)
    const list=[[S.at(5.2),1,'round',1.9,3.9,1.4,'dark'],[S.at(10),9.2,'round',.7,1.9,.6,'dark'],[S.at(3),9.6,'round',.6,1.6,.6,'dark'],[S.at(9.6),4.4,'round',.5,1.4,.5,'dark'],...o.map(([b,...r])=>[on(b).at(1),...r])]
    stone(()=>k.solid(c,-3.5,TOP,{openings:list,top:[CAP,PAVING]}),PALE,ASHLAR)
    loose(PALE,PLAIN,()=>{
      for(const b of deg){const f=on(b);for(const [y,h,w,r] of [[11.8,2.5,.35,.42],[2.9,3.2,.85,.36]]){m.arch(f,1,y,y+h-w,w+.05,r,.16,8);for(const d of [-1,1]){const [x,z]=f.at(1+d*(w+r*.6),.12);k.column(x,z,.12,y-.2,y+h-w,{n:7})}}}
      const curve=arc(ax,az,5.95,2,178,24).reverse();for(const [y,h,d] of [[10.9,.24,.16],[6.6,.26,.18],[14.7,.2,.14],[17.6,.42,.32]]){k.band(Object.assign(curve,{left:true}),0,k.lengthOf(curve,false),-.1,d,y,y+h,{closed:false});if(y>17)block(S,0,S.long,y,y+h,d)}
      for(const b of [12,43,72.4,107.6,137,168]){const [x,z]=on(b).at(1,.05);k.cone(x,z,.42,.36,-2.5,17.3,10);k.cone(x,z,.4,.6,17,17.6,10)}
      for(let b=4;b<178;b+=6.2){const f=on(b);block(f,.88,1.12,17.25,17.6,.28)}
      m.arch(S,5.2,1,3.95,.95,.35,.14,10);m.arch(S,5.2,1,3.95,1.35,.4,.3,10);m.arch(S,5.2,1,3.95,1.8,.3,.42,10);block(S,2.4,8,6.3,7.5,.16);block(S,2.2,8.2,7.5,7.75,.34);for(const d of [-1.55,1.55]){const [x,z]=S.at(5.2+d,.3);k.column(x,z,.16,1,4,{n:8})}
    });loose('#c0ab86',PLAIN,()=>{for(let i=0;i<9;i++)block(S,2.6+i*.6,2.95+i*.6,6.5,7.3-Math.abs(i-4)*.03,.28)})
    twin(S,7.6,14.6);twin(S,2.6,14.8)
    const [x,z]=at(-62.4,66.2),q=frame(x,z,92.4),ring=(r,t=0)=>arc(x,z,r,2.4+22.5+t,362.4+22.5+t,8).reverse()
    stone(()=>{k.box(q,11.4,11.2,TOP-.5,19.7);k.solid(ring(5.5),19.6,23)},PALE,ASHLAR)
    loose(CAP,TILES,()=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.cone(x+a*4.1,z+b*4.1,2.4,0,19.7,21,4);k.cone(x,z,6.15,.15,22.95,26.6,8,{under:true})});loose(PALE,PLAIN,()=>{k.cone(x,z,.16,.3,26.5,27,8);k.cone(x,z,.3,.05,27,27.5,8);k.band(ring(5.5),0,k.lengthOf(ring(5.5)),-.05,.22,22.55,22.95)})
    for(const b of [0,90,180,270]){const f=side(x,z,5.08,b+2.4,2);loose('#2c251e',DARK,()=>block(f,.8,1.2,20.7,22,.03))}
    loose(CAP,TILES,()=>{k.cone(ax+.4,az,5.6,.1,18.02,20,20)})
  })
  named(['Church of Santa María','Kirche Santa María'],['The smaller chapel of the castle, beside the courtyard. Plans of the castle call it Santa María.','Die kleinere Kapelle der Burg neben dem Hof. Pläne der Burg nennen sie Santa María.'],()=>{
    const c=R(-82.7,68,-82.3,77.4,-80.9,75.9,-69.1,75.5,-69.4,72.5,-72.5,69.9,-73.2,67.5);stone(()=>k.solid(c,-1,15.6,{openings:[[at(-77,75.7),9.6,'round',.6,1.7,.7,'dark'],[at(-72.6,75.6),9.6,'round',.5,1.5,.7,'dark']],top:[CAP,PAVING]}));loose(CAP,TILES,()=>k.roof(frame(...at(-77.4,71.6),92),9.4,7,15.6,1.7,{over:0}))
  })

  named(['Halls of the canons','Gebäude der Stiftsherren'],['On the side of the mountain stood three storeys for the canons of San Pedro. Arches that carried the floors still cross the space.','An der Bergseite standen drei Geschosse für die Stiftsherren von San Pedro. Bögen, die die Decken trugen, überspannen noch den Raum.'],()=>{
    stone(()=>{
      run(R(-46.6,61.4,-41.8,55.2,-42.7,51.6,-45,37.6),1.7,[[-46,62,18],[-42,54,17.8],[-43,48,17.2],[-45,38,18.6]],{rag:.25,sink:4,windows:[[-42,53.6,12.6,.5,1.5,'round'],[-42.4,49.5,9.4,.45,1.4,'round'],[-43.4,46,13,.5,1.5,'round'],[-44.2,41,13,.5,1.4,'round'],[-44.4,40.2,9.6,.3,1.1,'rect'],[-41.9,55.6,8.6,.3,1.1,'rect']]})
      run(R(-45,38.4,-43.3,37.8,-42.5,33.3,-56.1,28.1,-63.9,26.7,-74,35),1.8,[[-44,38,22],[-42.5,33.3,22.2],[-49,30.6,21.4],[-56,28,19.6],[-64,27,19.2],[-70,31.6,18.4],[-74,35,18.6]],{rag:.3,sink:4,windows:[[-47,30.9,17.4,.3,1,'rect'],[-52,29,17,.3,1,'rect'],[-60,27.3,16,.3,1,'rect'],[-68.4,30.2,14.4,.5,1.2,'round'],[-42.7,35.4,18.4,.3,1,'rect']]})
      run(R(-48.4,32.5,-49.3,36.6,-45.6,37.9),1,16.4,{foot:6,rag:.4});run(R(-47.1,41.8,-44.9,41.7),.9,14.5,{foot:6});run(R(-47.2,46.4,-43.6,46.4),.9,14.6,{foot:6})
      for(const [a,b,c,d,h] of [[-53.9,29.4,-56.6,34.6,15.6],[-59.4,28.4,-61.6,31.4,15],[-63.6,28.6,-66.4,31.6,14.6]])run([at(a,b),at(c,d)],.8,h,{foot:6,rag:.1,step:.8,windows:[[(a+c)/2+.4,(b+d)/2+.2,9.9,2.6,3.6,'round']]})
      run(R(-49.4,59.4,-48.2,55,-49.2,52.3,-56.1,53),1.1,[[-49,59,13],[-56,53,11.6]],{foot:4})
    });pave(R(-46.4,60.5,-43.6,55,-44.6,51,-46.8,38.6,-44.6,37,-43.8,34.4,-56.4,29.8,-63.6,28.5,-72.6,35.8,-62.8,41.2,-58.5,48.4,-49.4,52.4),9.9)
  })
  named(['Keep','Bergfried'],['Five storeys, about 22 metres high. It once stood outside the first castle and was reached only over a drawbridge.','Fünf Geschosse, rund 22 Meter hoch. Er stand einst vor der ersten Burg und war nur über eine Zugbrücke zu erreichen.'],()=>{
    const c=R(-56.1,44.1,-50.8,46,-47.8,38.1,-53,36.4),[s,e,n,w]=facesOf(c),TOP=30
    stone(()=>{k.solid(c,5,TOP,{openings:[[w.at(5.2),19.8,'round',1.1,2.2,.9,'dark'],[w.at(3),25.2,'rect',.55,1.3,.7,'dark'],[s.at(2.8),24.6,'round',.8,1.8,.8,'dark'],[s.at(2.6),15,'slit',.25,1.1,.6,'dark'],[e.at(4),25,'round',.6,1.5,.7,'dark'],[e.at(5.6),19.6,'slit',.25,1.1,.6,'dark'],[n.at(2.8),24.8,'round',.6,1.5,.7,'dark'],[e.at(2.4),16,'slit',.25,1,.6,'dark'],[n.at(1.6),19.4,'slit',.25,1,.6,'dark']],top:[COPE,PAVING]});crown(c,TOP-.05,{breast:.6,high:1})})
    // Holes of the scaffold and of a wooden gallery below the crown.
    loose('#4b4031',DARK,()=>{for(const f of [s,e,n,w])for(let y=12;y<30;y+=2.3)for(let v=.7+(y*1.7%1);v<f.long-.5;v+=1.9)if(chance(v+f.long,y)>-.2)block(f,v-.09,v+.09,y,y+.18,.012)})
    stone(()=>{wall(strip([w.at(4.4),at(-61.6,42.2)],1.3),[[...w.at(4),20],[...at(-61.6,42.2),19]],{foot:7,rag:.1,step:.7,windows:[[...at(-58.4,42.6),9.9,4,7.2,'round']]})})
  })
  named(['Queen’s Tower and the first castle','Turm der Königin und die erste Burg'],['Sancho the Great of Navarre built the first castle from 1020 on, against the Muslim lands in the south. The tower with its double windows stood beside its gate.','Sancho der Große von Navarra baute ab 1020 die erste Burg gegen die muslimischen Gebiete im Süden. Der Turm mit den Doppelfenstern stand neben ihrem Tor.'],()=>{
    const c=R(-65.5,51.9,-62.8,56,-56.5,52.5,-58.5,48.4),[w,s,e,n]=facesOf(c);stone(()=>{k.solid(c,2,23.4,{top:[COPE,PAVING],openings:[[e.at(2.4),15,'round',.6,1.6,.6,'dark']]});crown(c,23.35)});for(const v of [1.5,3.7,5.9])twin(s,v,19.6,.55,1.8);twin(w,2.4,19.6,.55,1.8);twin(n,3.6,19.6,.55,1.8);twin(e,2.4,19.6,.5,1.7)
    stone(()=>{
      run(R(-58.5,48.4,-62.8,41.2,-69.8,33.5),1.6,[[-58.5,48,21.4],[-62.8,41,21.8],[-67,36.6,21.2],[-69.8,33.5,23]],{rag:.3,sink:3,windows:[[-61,44,18.6,.6,1.6,'round'],[-65,38.6,18.4,.6,1.6,'round']]})
      run(R(-71.7,41.2,-65.9,48.5),.9,[[-71.7,41,15.4],[-66,48.5,14]],{foot:4,windows:[[-70.2,43.2,10,1,2.2,'round'],[-67.4,46.6,10,1,2.2,'round']]});for(const [a,b,c_,d] of [[-65.4,47.6,-60.8,44.6],[-68.4,44.8,-63.8,41.2]])run([at(a,b),at(c_,d)],.8,14.4,{foot:4,rag:.3})
      // North tower: two corners stand up high, the rest has fallen.
      run(R(-69.6,33.6,-74.2,36.4,-79.4,36.2,-75.9,42),1.5,[[-69.6,33.6,25],[-72,35,24.4],[-74.2,36.4,21],[-79.4,36.6,17],[-76,42,14]],{rag:.7,step:.9,sink:3,windows:[[-71.8,34.9,21,.9,1.9,'round']]})
      run(R(-70.6,39,-75.3,43.2,-78.4,45.5,-87.1,51.2),1.3,[[-70.6,39,20.6],[-75,43,15.6],[-80,46.5,14.4],[-87,51,15.4]],{foot:3,rag:.6,windows:[[-73.6,41.8,10,1.2,2.6,'round']]})
      run(R(-74.6,33.6,-81.7,37.4,-90.8,44.4),1.7,[[-75,34,17],[-82,37.4,17.4],[-86,41,18],[-90.8,44.4,21.6]],{rag:.5,sink:4,windows:[[-83.4,38.8,13.4,.6,1.5,'round'],[-79,36,13.4,.3,1,'rect']]})
      run(R(-59.6,56.4,-67.7,56.1,-68.9,60.4),1.2,[[-60,56,14],[-68.9,60,15.6]],{foot:3,rag:.3,windows:[[-65,56.3,9.9,1.9,3.2,'round']]})
    });pave(R(-70,61,-72.6,69.8,-73.2,67.5,-82.7,68,-89.2,71,-90.6,50,-78,44.6,-70.6,38.4,-63,42,-59.4,50,-62.8,56,-68.4,56.6),10)
    stone(()=>{const c=R(-73.1,49.7,-78.4,45.5,-84.7,50.8,-80.5,54.3,-78.4,52.3,-76.2,53.9);k.solid([...c].reverse(),8,12.9,{openings:[[at(-77.6,53),10,'rect',.9,2,.8,'dark']],top:[CAP,PAVING]});run(R(-73.1,49.7,-78.4,45.5,-84.7,50.8),.8,[[-73,49.7,14],[-78.4,45.5,16.4],[-84.7,51,14]],{foot:9,rag:.4})})
  })
  named(['Western range','Westflügel'],['Low walls of store rooms and quarters. From a window in the south the view goes far over the plain.','Niedrige Mauern von Vorratsräumen und Unterkünften. Von einem Fenster im Süden geht der Blick weit über die Ebene.'],()=>{
    stone(()=>{
      run(R(-90.2,44,-90.8,44.4,-96.4,39.7,-102,47.6),1.4,[[-90.8,44.4,18.6],[-96.4,39.7,16.4],[-102,47.6,16]],{rag:.25,sink:6});run(R(-102,47.6,-99.3,48.6,-97.9,68.9,-96.2,80.7,-88.6,79.3,-81.1,77.6,-81,75.9),1.5,[[-102,47.6,16],[-99,50,14.4],[-98,60,13.4],[-97,72,13.2],[-96.2,80.7,14.6],[-88,79.2,14.4],[-81,77.6,15.4]],{rag:.35,sink:6,windows:[[-92.6,80.2,10.4,1.3,2.4,'round'],[-86.4,78.9,10.6,.7,1.7,'round'],[-98.5,58,10.8,.6,1.4,'round'],[-97.6,70,10.8,.6,1.4,'round']]})
      run(R(-90.1,50.1,-88.6,71.8),1,[[-90,50,17.4],[-89.8,56,13.4],[-88.6,72,12.8]],{foot:4,rag:.4,windows:[[-89.7,55.4,10,1.1,2.2,'round'],[-88.8,68,10,1.1,2.2,'round']]});run(R(-94.3,50.6,-93,77.6),.8,12.4,{foot:4,rag:.35});run(R(-98.4,49.4,-91,45.2),1,[[-98,49,14],[-91,45,21]],{foot:3,rag:.5});run(R(-88.4,63.6,-87.7,71,-82.4,70.6),.9,13.4,{foot:6,rag:.4})
      for(let i=1;i<8;i++){const z=50+i*3.6;run([at(-98.8+i*.24,z),at(-89.6+i*.24,z-.3)],.65,11.9+.4*chance(i,2),{foot:4,rag:.3})}
    });pave(R(-101,47.6,-98.6,49,-97,68.6,-95.2,79.6,-81.6,76.6,-82.4,70.4,-88.8,71,-90.2,50,-91,45.6,-96.2,41.2),9.9,'#b3a78c')
  })
  named(['Way up to the gate','Aufgang zum Tor'],['A low wall carries the path along the foot of the church to the carved portal.','Eine niedrige Mauer trägt den Weg am Fuß der Kirche entlang zum verzierten Portal.'],()=>stone(()=>{
    run(R(-67.7,80,-65.9,79.1,-64.8,77.9,-63.6,75.6,-52.3,75.8,-43.4,73),.7,1.7,{foot:-5,rag:.2});pave(R(-69.4,72.6,-66,79,-64.6,77,-63.4,74.9,-52.3,75.1,-43.6,72.2,-46,70),1)
    for(const [a,b] of [[[-42.5,71.4],[-30,66]],[[-30,66],[-17.3,60.8]],[[-17.3,60.8],[-7,55.8]]])wall(strip([at(...a),at(...b)],.5),(x,z)=>ground(x,z)+.9,{rag:.35,sink:2})
    // Cistern below the church.
    run(R(-73,79,-73.2,84,-64.6,83.2,-64.8,80),.9,-1.4,{foot:-12,rag:.4})
  },GREY))

  // The cliffs: grey limestone with ochre faces, steepest in the west and south.
  const cliff=(ink,list)=>loose(ink,PLAIN,()=>{for(const [x,z,a,b,t,y0,y1,o] of list)crag(...at(x,z),a,b,t,y0,y1,{n:9,rows:5,tip:.22,lean:.62,...o})})
  // One rugged face of it below the western and southern walls, with ribs and clefts.
  const EDGE=R(-91,41.5,-97,38.6,-103.6,47.6,-101,60,-99.6,70,-98,82.4,-89,81.4,-80,79,-69,80.4,-58,77.6),soft=(u,v,s)=>{const a=Math.floor(u),b=Math.floor(v),p=u-a,q=v-b,f=p*p*(3-2*p),g=q*q*(3-2*q);return (chance(a,b,s)*(1-f)+chance(a+1,b,s)*f)*(1-g)+(chance(a,b+1,s)*(1-f)+chance(a+1,b+1,s)*f)*g}
  const INK=['#c9c3b5','#d3c6ad','#beb8ab','#cdbfa2'],DROP=[[-1.6,3.6],[.3,3.2],[1.3,1],[1.9,-1.6],[3,-4],[3.6,-7],[5.2,-9.4],[6,-12.6],[8.4,-15.4],[10.5,-20],[14,-26]],rows=[];let far=0
  EDGE.slice(1).forEach((q,i)=>{const f=face(EDGE[i],q),n=Math.round(f.long/1.35);for(let c=0;c<n+(i===EDGE.length-2);c++){const s=far+f.long*c/n,end=Math.min(1,s/9,Math.max(.12,(66-s)/16));rows.push(DROP.map(([d,y],r)=>{const rib=Math.abs(soft(s*.16,r*.13,1))*7+soft(s*.42,r*.5,2)*1.6+chance(c+i*50,r,3)*.45,[x,z]=f.at(f.long*c/n+(r>1?chance(r,c+i*50)*.4:0),r<1?d:(d+(r>1?rib-1.4:0))*(.5+.5*end)),top=y*(y>0?1:.35+.65*end)+(r>1?soft(s*.3,r*.45,4)*2.6:soft(s*.35,0,5)*1.3);return [x,top,z]}))}far+=f.long})
  for(let c=0;c<rows.length-1;c++)for(let r=0;r<DROP.length-1;r++)loose(INK[Math.floor((soft(c*.2,r*.45,7)+1)*1.99)],PLAIN,()=>k.quad(rows[c][r+1],rows[c+1][r+1],rows[c+1][r],rows[c][r]))
  cliff('#c9c3b5',[[-112,58,4,3,10,-26,-4],[-114,72,3.4,4,0,-28,-7],[-106,93,4,3,60,-28,-5],[-124,68,6,7,0,-34,-9],[-129,60,5,4,20,-34,-15],[-112,98,5,3.6,60,-33,-13]]);cliff('#d3c6ad',[[-113,50,3,4,0,-20,-4],[-92,91,4.4,2.6,85,-22,-4],[-121,75,4,3.4,30,-34,-13]])
  for(let i=0;i<30;i++){const [x,z]=at(-39.6+chance(i,1)*2+(i%3),32+i*1.1);rock(x,z,.4+roll()*.7,INK[i%4])}
  for(let i=0;i<90;i++){const a=roll()*6.28,d=30+roll()*85,x=Math.sin(a)*d+4,z=8-Math.cos(a)*d;if(within(CASTLE,x,z))continue;rock(x,z,.5+roll()*1.4,['#cfc9bc','#c2bbab','#d9d0bd'][i%3])}
  const PATH=R(150,-60,110,-20,70,6,44,24,22,36,12,42,2,50,-12,57.4,-28,64,-41,70);loose('#cfc3a9',PLAIN,()=>PATH.slice(1).forEach((q,i)=>{const p=PATH[i],f=face(p,q),n=Math.ceil(f.long/2.5);for(let j=0;j<n;j++){const v=[f.at(f.long*j/n,1.3),f.at(f.long*(j+1)/n,1.3),f.at(f.long*(j+1)/n,-1.3),f.at(f.long*j/n,-1.3)].map(([x,z])=>[x,ground(x,z)+.09,z]);k.polygon(v)}}))
  const way=(x,z)=>PATH.slice(1).some((q,i)=>{const [a,b]=PATH[i],e=[q[0]-a,q[1]-b],t=Math.max(0,Math.min(1,((x-a)*e[0]+(z-b)*e[1])/(e[0]**2+e[1]**2)));return Math.hypot(a+e[0]*t-x,b+e[1]*t-z)<2.6})
  // Pines on the side of the mountain, scrub of box and rosemary everywhere else.
  for(let i=0;i<640;i++){const a=roll()*6.28,d=14+roll()**.7*165,x=Math.sin(a)*d+4,z=4-Math.cos(a)*d;if(within(CASTLE,x,z)||way(x,z))continue
    const [px,pz]=[x-55,z+62],inner=px>-50&&px<18&&pz>30&&pz<112,wood=pz<21&&px<-6&&pz>-70||px<-104&&pz<40;let near=99;for(const c of CASTLE)near=Math.min(near,Math.hypot(c[0]-x,c[1]-z));if(near<4||inner&&roll()<.72)continue
    if(wood&&i%3)tree(x,z,{h:4.5+roll()*4.5,kind:'round',ink:['#5a6b4c','#64755a','#526347'][i%3]});else tree(x,z,{h:.6+roll()*1.1,kind:'bush',ink:['#6d7449','#7c7a4e','#5c6a42','#8a8356'][i%4]})}
  for(const [x,z,y] of [[-38,68.6],[-26,63.4],[-8,56],[16,40],[30,32],[-74,60,10],[-72,63,10],[-83,60,10],[-52.6,41.8,30],[-63,74,1],[-85,73,10],[-20,80]])person(...at(x,z),roll()*360,{...(y?{y:y+.03}:{}),coat:['#3f5a78','#a44b3c','#54603f','#c9b27a'][Math.floor(roll()*4)]})
}

export const castle={
  id:'loarre',name:['Loarre Castle','Burg Loarre'],place:['Spain','Spanien'],spot:[-.612368,42.325442],zero:1024,dem:'loarre',usual:2026,seed:73,reach:170,
  soil:{uGrass:'#8a8458',uDry:'#b3a67c',uSoil:'#c9bb9a',uRock:'#cdc6b6',uTree:'#5a6843'},sun:[150,44],air:['#6fa3da','#e3e6e6'],haze:.00011,
  stages:[[2026,['Today','Heute'],['The castle and church of the 11th century and the outer wall of the 13th, partly in ruins.','Burg und Kirche des 11. Jahrhunderts und die Ringmauer des 13., teils als Ruine.']]],
  home:[[0,8,4],62,12,150],cover:[[-6,10,0],60,9,92],mini:{view:[[8,0,10],75,32,220],foot:-30},
  sights:[
    [['From the path','Vom Weg aus'],[-6,8,0],56,7,120],[['Apse of San Pedro','Apsis von San Pedro'],[4,8,4],112,2,36],[['Crags in the west','Felsen im Westen'],[-26,0,8],236,4,110],[['Keep and Queen’s Tower','Bergfried und Turm der Königin'],[-2,20,-14],208,16,46],[['Side of the mountain','Bergseite'],[-10,12,-26],340,7,80],[['Gate in the outer wall','Tor in der Ringmauer'],[66,-1,-21],52,8,38],[['From the air','Aus der Luft'],[0,2,6],160,48,150]
  ],
  cuts:[],
  story:[
    ['Sancho the Great of Navarre built a castle on this rock in the early 11th century, on the border with the Muslim lands.','Sancho der Große von Navarra baute im frühen 11. Jahrhundert eine Burg auf diesen Felsen, an der Grenze zu den muslimischen Gebieten.'],
    ['Around 1071 King Sancho Ramírez added a house of canons with the church of San Pedro. His son Peter I made Montearagón the seat of the canons, and Loarre lost its rank. In the 16th century the last people moved down to the village. In 2005 the castle was seen in the film Kingdom of Heaven.','Um 1071 fügte König Sancho Ramírez ein Stift mit der Kirche San Pedro hinzu. Sein Sohn Peter I. machte Montearagón zum Sitz der Chorherren, und Loarre verlor seinen Rang. Im 16. Jahrhundert zogen die letzten Bewohner hinunter ins Dorf. 2005 war die Burg im Film Königreich der Himmel zu sehen.']
  ],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Every wall and tower follows the map. Heights and windows come from photographs of all sides and can be off by one to two metres. The rocks are shaped freely after pictures, inner walls and the broken tops are simplified, and the rooms of the churches are left out.','Jede Mauer und jeder Turm folgt der Karte. Höhen und Fenster stammen aus Fotografien aller Seiten und können um ein bis zwei Meter abweichen. Die Felsen sind frei nach Bildern geformt, innere Mauern und abgebrochene Kronen vereinfacht, die Kirchenräume weggelassen.'],
  sources:[['elDiario.es','https://www.eldiario.es/viajes/castillo-loarre-vigilante-incansable-mil-anos-historia-huesca-aragon_1_7948875.html'],['Senditur','https://www.senditur.com/es/punto-interes/castillo-de-loarre/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
