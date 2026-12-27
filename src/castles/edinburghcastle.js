import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {arc,ASHLAR,at,CLOTH,frame,GLASS,IRON,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Edinburgh Castle, drawn by hand on a laser scan of walls and roofs (Scottish Public Sector LiDAR, phase 5) after photographs of
// all its sides. Level 0 lies 112 m above the sea, at the foot of the New Barracks; the upper ward lies about 20 m higher.
const STONE='#aba291',PINK='#ada08f',GATE='#bfae8e',TRIM='#bdb19c',ROOF='#646a70',LEAD='#a9b3b9',BAR='#e9e6dd',LAWN='#5f7d3a'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:ROOF,metal:'#3f4346'}),{rows,ledge,block,arch,loose,steps}=m,u=k.using
  // Windows: sashes with white bars, tall ones of the halls with stone crosses, slits and small chapel windows.
  const sash={n:1,w:1.05,h:1.85,kind:'rect',back:'glass',deep:.24,over:false,sill:true,bars:[3,4,BAR]},small={...sash,w:.8,h:1.15,bars:[2,2,BAR]},tall={...sash,w:1.15,h:2.4,bars:[3,5,BAR]}
  const cross={n:2,w:.75,h:3.3,gap:.18,kind:'rect',back:'pane',deep:.35,over:false,frame:[TRIM,.2],bars:[1,2,TRIM]},slit={n:1,w:.22,h:1.1,kind:'rect',back:'dark',deep:.5,over:false,sill:false},door={n:1,w:1.3,h:2.4,kind:'rect',back:'door',deep:.4,over:false,sill:false}
  /** A wall on a slope: points [x, z, foot, top] with the outside on the left; its foot stands out by batter. */
  function rampart(points,{thick=1.5,batter=.8,cope=true}={}){
    const side_=points.map((q,i)=>{
      const n=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]},a=i?n(points[i-1],q):n(q,points[1]),b=i<points.length-1?n(q,points[i+1]):a,c=Math.max(.35,1+a[0]*b[0]+a[1]*b[1])
      return [(a[0]+b[0])/c,(a[1]+b[1])/c]
    }),out=(i,d,y)=>[points[i][0]+side_[i][0]*d,y,points[i][1]+side_[i][1]*d]
    for(let i=0;i<points.length-1;i++)k.sweep([i,i+1].map(j=>[out(j,batter,points[j][2]),out(j,0,points[j][3]),out(j,-thick,points[j][3]),out(j,-thick,points[j][2])]))
    if(cope)loose(TRIM,PLAIN,()=>{for(let i=0;i<points.length-1;i++)k.beam(out(i,-thick/2,points[i][3]+.06),out(i+1,-thick/2,points[i+1][3]+.06),thick+.22,.16)})
  }
  /**
   * A house over a rectangle: middle, bearing of its long side, length, width, foot, eaves and ridge. Its faces are R and L, the long
   * ones to the right and left of that bearing, E at its end and S at its start: [[sill, places, window]] for each.
   */
  function house(x,z,turn,l,w,y0,y1,top,{R,L,E,S,hip=0,crow='ES',over=.25,ink=ROOF,kind=SLATE,extra=[]}={}){
    const f=frame(x,z,turn),r=rect(f,l,w),of={L:face(r[1],r[0]),R:face(r[3],r[2]),E:face(r[2],r[1]),S:face(r[0],r[3])},open=[...extra]
    for(const [name,list] of Object.entries({R,L,E,S}))if(list)open.push(...rows(of[name],list))
    k.solid(r,y0,y1,{openings:open})
    if(top>y1)u({ink,kind},()=>k.roof(f,l-(hip?0:.5),w,y1,top-y1,{over,hip}))
    if(top>y1&&!hip)for(const n of 'ES'){if(crow.includes(n))steps(of[n],y1,top+.35,{n:Math.max(5,Math.round(w/1.15)),out:.02,ink:TRIM});else{const g=of[n];u({ink:STONE},()=>k.plate(g.frame(g.long/2,-.25),[[-g.long/2,y1],[g.long/2,y1],[0,top]],[],.5))}}
    return {f,...of}
  }
  const every=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*(n>1?i/(n-1):0))
  /** Chimney of ashlar with pots: middle, direction, length, foot and top. */
  const stack=(x,z,turn,l,y0,y1,{w=.95}={})=>{const f=frame(x,z,turn);u({ink:STONE,kind:ASHLAR},()=>k.solid(rect(f,l,w),y0,y1));loose(TRIM,PLAIN,()=>k.solid(rect(f,l+.24,w+.24),y1-.3,y1));loose('#b08a68',PLAIN,()=>{const n=Math.max(1,Math.round(l/.75));for(let i=0;i<n;i++){const [a,b]=at(f,(i-(n-1)/2)*.7,0);k.cone(a,b,.17,.13,y1-.05,y1+.65,7)}})}
  /** A curved cap of lead with ribs and a gilded ball. */
  const cap=(x,z,r,y,h,n=8,ink=LEAD)=>{const q=[[r+.16,0],[r*1.02,h*.1],[r*.93,h*.32],[r*.62,h*.6],[r*.26,h*.8],[.08,h]];u({ink,kind:PLAIN},()=>{for(let i=0;i<q.length-1;i++)k.cone(x,z,q[i][0],q[i+1][0],y+q[i][1],y+q[i+1][1],n)});loose('#c9a950',IRON,()=>{k.cone(x,z,.05,.03,y+h-.1,y+h+1,6);k.cone(x,z,.04,.18,y+h+.15,y+h+.32,8);k.cone(x,z,.18,.04,y+h+.32,y+h+.5,8)})}
  const battle=(ring,y,o)=>k.parapet(ring,y,{thick:.45,breast:.7,high:.75,merlon:1.3,gap:.7,loops:false,...o})
  /** A gun on a garrison carriage. */
  const gun=(x,z,turn,y=ground(x,z),s=1)=>{const f=frame(x,z,turn),q=(a,b,h)=>{const [e,n]=at(f,a*s,b*s);return [e,y+h*s,n]};loose('#2f3133',IRON,()=>{const a=q(-.8,0,.85),b=q(.4,0,.95),c=q(1.5,0,1.04);k.beam(a,b,.42*s);k.beam(b,c,.3*s)});loose('#5a5348',WOOD,()=>{for(const b of [-.32,.32]){k.beam(q(-1,b,.45),q(.7,b,.6),.14*s,.42*s);for(const a of [-.7,.5])k.cone(...at(f,a*s,b*1.35*s),.24*s,.24*s,y,y+.42*s,8)}})}
  const flag=(x,z,y,h,mark)=>{loose('#e4e2da',PLAIN,()=>k.cone(x,z,.11,.05,y,y+h,7));if(mark)loose('#2b5b9c',CLOTH,()=>{const q=[[x+.1,y+h-1.9,z],[x+2.9,y+h-1.7,z+.6],[x+2.9,y+h-.1,z+.6],[x+.1,y+h-.2,z]];k.quad(...q);k.quad(...[...q].reverse());u({ink:'#f3f1ea'},()=>{k.beam(q[0],q[2],.05,.3);k.beam(q[1],q[3],.05,.3)})})}

  u({ink:STONE,kind:RUBBLE},()=>{
  /* ---- Walls of the lower and middle ward ---- */
  u(story(['Outer walls','Äußere Mauern'],['Batteries and walls follow every bend of the rock. Most of them were built or rebuilt between the 1650s and the 1740s, the last time against the Jacobites.','Batterien und Mauern folgen jeder Biegung des Felsens. Die meisten entstanden oder wurden erneuert zwischen den 1650er- und den 1740er-Jahren, zuletzt gegen die Jakobiten.']),()=>{
    // From the south-east corner of the rock around the west and north side; the outside lies on the left.
    rampart([[16,68,0,13.4],[8,64,-3,13.2],[1,57.5,-3,13],[-3,53.5,-2,12.6],[-13,57.5,-3,11.5],[-17,61.5,-4,10.4],[-24,64,-6,7.4],[-33,66.6,-8,6.4],[-45,64.3,-10,4],[-56,58,-12,3.4],[-72,42,-10,4.2],[-88,23,-14,1.2],[-92,18,-14,1],[-109,2.4,-16,1.6]])
    rampart([[-111,-1.5,-10,1],[-100,-7.6,-8,1.1],[-99,-10,-8,1],[-102,-40,-9,3],[-103,-45.6,-9,4.6],[-106.4,-45,-9,4.8],[-107.2,-61.8,-9,5],[-99.4,-73,-9,4.8],[-60.6,-77.2,-4,4.9],[-54.6,-79.4,-4,5.4],[-53.2,-86,-6,6]])
    rampart([[-53.2,-86,-12,6],[-42,-81.6,-10,5.4],[-31,-77.4,-10,9.4],[-17,-68.6,-8,8.8],[-10,-60.6,-8,9.2],[6,-61.6,-3,9.3],[24,-63,-8,10.2],[38,-55.4,-8,10.8],[46.4,-46.4,-8,11.4]])
    k.solid(arc(-108.2,-.6,2.5,0,360,20),-16,2.6,{out:.7,openings:[[250,.4,'rect',1,.8,.7],[190,.4,'rect',1,.8,.7]]});battle(arc(-108.2,-.6,2.6,0,360,20),2.6,{breast:.5,high:.5,merlon:1})
    // The low wall around the western slope and the low defence to the north.
    rampart([[-113.6,-7,-22,-6.8],[-118,-5,-24,-7.6],[-113,-10.6,-24,-7.8],[-133,-42.4,-28,-13],[-114.4,-80,-24,-12],[-114,-90,-26,-10.8],[-109,-88,-26,-10.4],[-93.4,-101.4,-28,-8.2],[-84,-97,-24,-7],[-80,-93.4,-22,-4],[-70,-93,-20,-2.4],[-60,-90,-16,-1],[-53,-86,-14,3]].map(([x,z,a,b],i)=>[x,z,a,b+(i?.3:0)]))
    rampart([[-17,-69.4,-16,5],[-11,-70.6,-16,3],[0,-80,-18,-1.6],[8,-72.6,-18,0],[22.4,-75.4,-20,3.6],[24.4,-63.6,-18,3.8]])
    for(const [x,z,y] of [[-132,-42.4,-13],[-93,-101,-8.2],[23,-75,3.6],[-30.4,-77.4,9.4]]){k.solid(arc(x,z,.95,0,360,12),y-3,y+1.9,{out:.1,openings:[[300,y+.4,'rect',.3,.6,.4],[180,y+.4,'rect',.3,.6,.4]]});loose(TRIM,PLAIN,()=>k.cone(x,z,1.15,.12,y+1.9,y+3.1,12))}
    // Retaining walls between the wards.
    rampart([[-27,-41.5,3,9],[-45,-39.2,3,9.2],[-56,-49,3,8.6],[-56.4,-58,3,7]],{batter:.2,thick:.8})
    rampart([[-56,-15.6,3,9.4],[-68,-13,2,9.2],[-44.6,14.4,2,16],[-20.6,44,2,17],[-12,40,4,16]].reverse(),{batter:.2,thick:.7})
    rampart([[-29.4,-4,3,14.4],[-28,3,3,14.6],[-34,11,3,14.4],[-43.6,16,3,15.6]],{batter:.2,thick:.7})
  })
  u({...story(['Mills Mount Battery','Mills-Mount-Batterie'],['From here a gun has been fired at one o’clock since 1861, so that ships in the Firth of Forth could set their clocks.','Von hier wird seit 1861 um ein Uhr eine Kanone abgefeuert, nach der die Schiffe im Firth of Forth ihre Uhren stellten.'])},()=>{for(const [x,z] of [[0,-59.4],[6,-59.8],[12,-60.4],[18,-60.8],[-14,-62.6],[29,-57.4],[35,-54.2]])gun(x,z,4);gun(-26,-71.6,28,undefined,1.3)})

  /* ---- Half Moon and Forewall Battery ---- */
  u(story(['Half Moon Battery','Halbmondbatterie'],['Built after the siege of 1573 over the ruins of David’s Tower, which English guns had brought down after months of siege. The stump of the tower still stands inside.','Nach der Belagerung von 1573 über den Trümmern des David’s Tower errichtet, den englische Kanonen nach Monaten der Belagerung zum Einsturz gebracht hatten. Der Stumpf des Turms steht noch darin.']),()=>{
    const edge=[[75.4,-3.4],[81,.6],[86.6,4.8],[91.4,9.8],[95,15.4],[97,21.6],[96.8,27.4],[94.2,32.4],[89.4,35.8],[81.6,37.6]],inner=[[79.6,27],[68.8,15],[74,7.6]]
    k.solid([...edge,...inner],-6,20.8,{out:0,top:['#aaa294',PAVING]})
    k.band(edge,0,k.lengthOf(edge,false),-1,.9,-6,14,{closed:false,taper:-.0});k.band(edge,0,k.lengthOf(edge,false),-1,1.35,-6,4,{closed:false})
    k.band(edge,0,k.lengthOf(edge,false),-1.7,.05,20.7,21.9,{closed:false});k.parapet(edge,21.8,{closed:false,thick:1.7,breast:.1,high:1.2,merlon:3.9,gap:1.1,loops:false,out:.05})
    loose(TRIM,PLAIN,()=>{for(const y of [20.4])k.band(edge,0,k.lengthOf(edge,false),-.1,.28,y,y+.3,{closed:false});for(const [y,o] of [[4,1.55],[9,1.1],[14,1.05]])k.band(edge,0,k.lengthOf(edge,false),-.1,o,y-.05,y+.28,{closed:false})})
    for(const [x,z,t] of [[88.6,11,48],[91.8,17,68],[93.2,23.4,90],[91.6,28.6,112],[82.4,5.8,36]])gun(x,z,t,20.85)
    flag(87.6,19.4,20.8,11,true)
  })
  u(story(['Forewall Battery','Forewall-Batterie'],['The wall above the approach. Whoever came through the outer gate had to pass along its whole length under fire.','Die Mauer über dem Aufgang. Wer durch das äußere Tor kam, musste auf ganzer Länge unter ihrem Feuer entlang.']),()=>{
    const path=[[45.4,-27.6],[57,-17.6],[66,-9.8],[73.6,-3.6]]
    rampart(path.map(([x,z],i)=>[x,z,[3,4,5,5][i],21.6]),{thick:1.6,cope:false});k.parapet(path,21.6,{closed:false,thick:1.4,breast:.2,high:1.3,merlon:3.7,gap:1,loops:false})
    rampart([[42,-21.4,14,23.4],[37.4,-24.4,12,22.8],[32.4,-35,8,19.6],[29.6,-42.4,7,18.4],[25.6,-45,7,18.4],[20,-43.6,7,17.6],[8.6,-37.6,7,13.6]].reverse(),{thick:.8,batter:.3})
    house(73.4,-3.4,50,5.6,6.2,18,22.6,24.6,{L:[[20.9,[2.8],slit]],crow:''})
  })

  /* ---- Gatehouse and dry ditch ---- */
  u({ink:GATE,kind:ASHLAR,...story(['Gatehouse','Torhaus'],['Built in 1886 to 1888, mostly for its looks. Since 1929 Robert the Bruce and William Wallace stand in bronze on both sides of the entrance.','1886 bis 1888 vor allem des Aussehens wegen gebaut. Seit 1929 stehen Robert the Bruce und William Wallace in Bronze zu beiden Seiten des Eingangs.'])},()=>{
    const F=face([116.4,4],[115.9,-9]),c=6.6,low={breast:.35,high:.5,merlon:.95,gap:.55,thick:.4}
    k.solid([[105.6,-8],[115.9,-9],[116.4,4],[106.2,5]],-10,11,{top:['#6d6d6a',PAVING],openings:[...rows(F,[[-.85,[c],{n:1,w:3,h:4.7,kind:'round',over:false,back:'door',deep:1.5,sill:false}],[1.6,[1,12],slit]]),...rows(face([106.2,5],[116.4,4]),[[7.2,[3,7],small]]),...rows(face([105.6,-8],[106.2,5]),[[7.4,[2.4,10.6],small],[.2,[c-.2],{n:1,w:3,h:4,kind:'round',back:'dark',deep:1.5,sill:false,over:true}]])]})
    // The gate: moulded arch, niches with the two heroes, the royal arms, a breastwork on corbels with two turrets.
    loose(TRIM,PLAIN,()=>{arch(F,c,-.9,2.35,1.55,.3,.16,12);arch(F,c,2.35,2.35,1.95,.22,.28,12);ledge(F,2.4,10.8,4.9,.24,.2);block(F,c-1,c+1,5.6,8.4,.2);block(F,c-1.25,c-1,5.3,8.7,.32);block(F,c+1,c+1.25,5.3,8.7,.32);ledge(F,c-1.3,c+1.3,8.7,.35,.36);for(const s of [-3.1,3.1]){block(F,c+s-.75,c+s+.75,.2,.7,.75,-.1,.2);block(F,c+s-.7,c+s-.5,.7,3.6,.3);block(F,c+s+.5,c+s+.7,.7,3.6,.3);arch(F,c+s,3.4,3.6,.6,.24,.5,8)}})
    loose('#b8542f',PLAIN,()=>block(F,c-.7,c+.7,6,8,.3));loose('#d8b14a',PLAIN,()=>{block(F,c-.35,c+.35,6.4,7.5,.36);block(F,c-.4,c+.4,7.6,7.9,.36)})
    for(const s of [-3.1,3.1]){const [x,z]=F.at(c+s,.4);m.figure(x,.7,z,2.6,{ink:'#54584f',turn:92})}
    const front=[F.at(c+4.6,0),F.at(c-4.6,0)],wide=k.lengthOf(front,false)
    k.corbels(front,9.8,{closed:false,out:.5,high:.8,every:.6,wide:.28});k.band(front,0,wide,-1.2,.5,10.5,11,{closed:false});k.parapet(front,11,{closed:false,out:.5,...low,breast:.8,high:.7})
    for(const s of [-4.7,4.7]){const [x,z]=F.at(c+s,.1);k.cone(x,z,.3,1.25,8.2,10.2,14);k.solid(arc(x,z,1.25,0,360,16),10.2,12.4,{openings:[[90,10.8,'rect',.25,.8,.3]]});battle(arc(x,z,1.35,0,360,16),12.4,{breast:.25,high:.5,merlon:.6,gap:.4,thick:.3})}
    house(110.6,-1.8,4,11.6,8.6,8,10.8,14,{L:[[8.6,[3,8.6],small]],over:.2});house(113.4,-2.6,94,5,3.4,10,12.4,14.4,{E:[[12,[1.7],{...small,w:.6,h:.9}]],crow:'E',over:.12})
    stack(105.6,-6.6,4,1.8,8,14.6);stack(106.2,4.2,4,1.8,8,15);for(const [z,y] of [[-7.6,17],[-2.6,19.5],[2.8,17]])flag(115.4,z,11,y-11)
    // Low wings with their own breastwork.
    for(const [r,y,a,b] of [[[[105.2,-15.6],[114.8,-15.8],[115.8,-9],[105.6,-8]],5.4,[115.8,-9],[114.8,-15.8]],[[[107.2,5],[116.4,4],[118.6,17.6],[107.8,18]],5.2,[118.6,17.6],[116.4,4]]]){
      k.solid(r,-10,y,{top:['#7d7b76',PAVING],openings:rows(face(a,b),[[1.4,[1.6,4.6],slit]])});k.corbels([b,a],y-.5,{closed:false,out:.3,high:.45,every:.55,wide:.25});k.parapet([b,a],y-.05,{closed:false,out:.32,...low})
    }
  })
  u(story(['Dry ditch','Trockengraben'],['Begun under Cromwell in the 1650s and not finished until the 1740s. It was never flooded.','Unter Cromwell in den 1650er-Jahren begonnen und erst in den 1740er-Jahren vollendet. Wasser stand nie darin.']),()=>{
    rampart([[124,-27.4,-11,3.2],[115,-15,-11,3.4]].reverse(),{batter:-.0,thick:1.4});rampart([[115,-12,-11,3.6],[124.4,-27.6,-11,3.3]],{batter:.5,thick:1.4})
    rampart([[111,-30.8,-12,4],[124.4,-27.6,-12,3.4]],{thick:1.2});rampart([[95,-25.4,-10,3.6],[111,-30.8,-12,4]],{thick:1.2})
    rampart([[118.4,17,-11,3],[136.4,25.4,-14,2.6]],{batter:.9});rampart([[136.4,25.4,-14,2.6],[120,28.6,-12,3.2],[92,35.8,-7,4.4]],{batter:.9});rampart([[92,35.8,-7,4.4],[82.4,38,-3,6]],{batter:.6})
    rampart([[142.6,18.4,-12,-.8],[136.8,26,-14,-.8]].reverse(),{batter:.3,thick:.9})
    rampart([[143,-39,-13,-1.4],[136.4,-25,-10.6,-1.4],[128.4,-8.2,-10.6,-1]].reverse(),{batter:.3,thick:.7});rampart([[129.4,1,-10.6,-1],[130.4,7,-10.6,-1.2],[134,10.4,-10.6,-1.4],[133.4,15.4,-10.6,-1.6],[142.6,18.4,-12,-1.4]].reverse(),{batter:.3,thick:.7})
    k.solid([[95,-25],[103,-28],[111,-30],[123,-26.6],[115,-14],[104,-15],[96,-17]],-3,1.9,{top:['#a79f90',PAVING]})
    const f=frame(122.6,-3,96.5);k.plate({...frame(122.6,-4.9,96.5)},[[-6.8,-10],[6.8,-10],[6.8,-1.1],[-6.8,-.9]],[-3.4,.6,4.4].map(c=>[[c-1.5,-9.9],[c+1.5,-9.9],[c+1.5,-5],...Array.from({length:7},(_,i)=>[c+1.5*Math.cos((i+1)*Math.PI/8),-5+1.5*Math.sin((i+1)*Math.PI/8)]),[c-1.5,-5]]),.7);k.plate({...frame(122.9,-1.1,96.5)},[[-6.8,-10],[6.8,-10],[6.8,-1.1],[-6.8,-.9]],[-3.4,.6,4.4].map(c=>[[c-1.5,-9.9],[c+1.5,-9.9],[c+1.5,-5],...Array.from({length:7},(_,i)=>[c+1.5*Math.cos((i+1)*Math.PI/8),-5+1.5*Math.sin((i+1)*Math.PI/8)]),[c-1.5,-5]]),.7)
    k.solid(rect(f,13.6,3.6),-2,-1.1,{top:['#a39a8c',PAVING]});for(const s of [-1,1])k.solid(rect(frame(...at(f,0,s*1.95),96.5),13.6,.4),-1.6,-.1)
  })
  u(story(['Ticket hall and shops','Kasse und Läden'],['Low modern roofs and a glazed shop line the way up from the gatehouse.','Niedrige moderne Dächer und ein verglaster Laden säumen den Weg vom Torhaus hinauf.']),()=>{
    k.solid([[100.4,14],[108,13],[110.4,30.4],[102.4,32]],-4,2.7,{top:['#77777a',PAVING]});loose('#8fa3ab',GLASS,()=>k.roof(frame(104,22,172),11,4.6,2.8,1,{over:0,hip:1}))
    k.solid([[52,-40.4],[59,-45.6],[66.2,-38.4],[66.8,-34.6],[92.8,-29],[95.4,-17.8],[89,-19.2],[61,-28.2]],-6,8,{top:['#85837d',PAVING],openings:rows(face([61,-28.2],[89,-19.2]),[[4.6,every(4,26,6),{...sash,w:2,h:2,bars:[3,1,'#4c5254']}]])})
    u({ink:'#8d979d',kind:SLATE},()=>k.roof(frame(79.6,-26.6,108),23,7,8,1.6,{over:0,hip:3.4}));battle([[66.8,-34.6],[92.8,-29],[95.4,-17.8]],8,{closed:false,breast:.5,high:.3,merlon:3,gap:.5})
    house(91.9,-3,160,7.4,3.6,-1,4.4,5.4,{crow:'',L:[[1.6,[2,5.4],small]]})
    k.solid([[100,-26],[103.8,-23.4],[112.4,-28],[112,-30.2],[100.4,-28.2]],1,4.6,{top:['#a9adad',PLAIN]});loose('#3f8b80',GLASS,()=>{const g=face([103.8,-23.3],[112.4,-27.9]);block(g,.5,g.long-.4,2.4,4,.12)})
  })

  /* ---- Argyle Tower over the Portcullis Gate ---- */
  u(story(['Portcullis Gate and Argyle Tower','Portcullis Gate und Argyle Tower'],['The gate was rebuilt after the siege of 1573. Hippolyte Blanc set the tower on top of it in 1886 and 1887, in the style of the 14th century.','Das Tor wurde nach der Belagerung von 1573 neu gebaut. Hippolyte Blanc setzte 1886 und 1887 den Turm im Stil des 14. Jahrhunderts darauf.']),()=>{
    const f=frame(44.6,-36.4,41),r=rect(f,15.6,9),R=face(r[3],r[2]),L=face(r[1],r[0]),gate=(y,back)=>({n:1,w:2.9,h:4.4,kind:'round',over:true,back,deep:3.6,sill:false})
    k.solid(r,-2,20,{out:.4,openings:[...rows(R,[[5.6,[6.4],gate(0,'dark')],[15.4,[3.4],small],[15.4,[6.8],{n:1,w:.6,h:1.6,kind:'pointed',over:true}],[15.4,[12],small]]),...rows(L,[[7.2,[9.2],gate(0,'dark')],[15,[5,10.6],small]]),...rows(face(r[2],r[1]),[[14.6,[4.5],small]])]})
    loose(TRIM,PLAIN,()=>{ledge(R,3.2,9.6,10.6,.3,.25);block(R,5.4,7.4,11.2,13.6,.2);block(R,3.4,3.9,5.4,10.6,.25);block(R,8.9,9.4,5.4,10.6,.25)});loose('#a4512f',PLAIN,()=>block(R,5.8,7,11.6,13.2,.28))
    k.corbels(r,19.2,{out:.4,every:.75,high:.7,wide:.3});k.solid(rect(f,16.4,9.8),19.9,20.4);k.parapet(rect(f,16.4,9.8),20.4,{thick:.4,breast:.5,high:.5,merlon:1.1,gap:.55,loops:false})
    house(44.6,-36.4,41,12.4,6.4,20.2,21.6,25,{ink:'#8b8272',kind:PAVING});stack(...at(f,-6.4,0),131,1.6,21,26.6);stack(...at(f,6.4,0),131,1.6,21,27.4)
  })

  /* ---- Upper ward: chapel, tank, ruined north side ---- */
  u(story(['St Margaret’s Chapel','St.-Margarets-Kapelle'],['The oldest building of the castle, about 1130, built by King David I and named after his mother, who died here in 1093. It was used as a powder store for centuries and recognised as a chapel only in 1845.','Das älteste Gebäude der Burg, um 1130 von König David I. gebaut und nach seiner Mutter benannt, die hier 1093 starb. Jahrhundertelang diente es als Pulverkammer und wurde erst 1845 als Kapelle erkannt.']),()=>{
    const round={n:1,w:.42,h:1.25,kind:'round',over:false,deep:.5,back:'glass',sill:false},h=house(21.6,-19.4,83,10,5.3,17,26.8,29.2,{ink:'#8c8071',kind:PAVING,over:.15,crow:'',R:[[23.7,[2.4,5,8],round]],S:[[22.2,[2.65],{n:1,w:.9,h:2,kind:'round',over:true,back:'door',deep:.5,sill:false}],[25,[2.65],{...round,w:.3,h:.8}]],E:[[23.6,[2.65],round]]})
    loose(TRIM,PLAIN,()=>{m.quoins(h.R,0,18,26.8,{w:.6,h:.45});m.quoins(h.R,10,18,26.8,{w:.6,h:.45})})
    k.solid([[10,-32.6],[26,-34],[31,-27],[40,-21],[30,-24],[24,-23],[16,-24],[10,-28]],8,20.8,{top:['#a59d8e',PAVING]});rampart([[10,-28,16,21.8],[10,-32.8,9,22.2],[25,-34.4,9,22.6],[31,-29.4,12,22]],{batter:.3,thick:.6})
    // Mons Meg on its carriage, looking north over the wall.
    {const y=21.2,f=frame(18.6,-29.6,20),q=(a,b,h)=>{const [x,z]=at(f,a,b);return [x,y+h,z]};loose('#3a3c3e',IRON,()=>{k.beam(q(-1.7,0,1),q(-.2,0,1.05),.62);k.beam(q(-.2,0,1.05),q(2.2,0,1.2),.88)});loose('#5b4934',WOOD,()=>{for(const b of [-.55,.55])k.beam(q(-2.2,b,.55),q(1.6,b,.7),.22,.4)});loose('#4b3f30',WOOD,()=>{for(const b of [-.95,.95])for(const a of [-1.2,.9])k.cone(...at(f,a,b),.5,.5,y,y+.9,12)})}
  })
  u(story(['Fore Well and water tank','Fore Well und Wasserbehälter'],['The Fore Well, 34 metres deep, was the main well of the castle and fell dry in every long siege. The round tank next to it held water from the town.','Der Fore Well, 34 Meter tief, war der Hauptbrunnen der Burg und versiegte bei jeder langen Belagerung. Der runde Behälter daneben fasste Wasser aus der Stadt.']),()=>{
    const t=arc(.4,-11.6,5.7,0,360,28);k.solid(t,9,25.6,{top:['#b6b7b2',PLAIN],openings:[[90,20,'rect',1.1,2.2,.4,'door']]});battle(arc(.4,-11.6,5.9,0,360,28),25.4,{breast:.5,high:.35,merlon:1.4,gap:.5});loose(TRIM,PLAIN,()=>k.band(t,0,k.lengthOf(t),-.05,.2,24.6,24.9))
    house(2.4,-21.8,30,8.4,8.2,11,24,27.4,{E:[[21,[2.6,5.6],small]],R:[[21.2,[3,6],small]],L:[[20.4,[4],small]]})
    // Walls without a roof, and the steel beams that hold them.
    const w=[[-6.8,-6.6],[2,-6.4],[5.4,-3.4],[5.8,1.4],[1.8,6.4],[-9.8,3.6],[-9.6,-1.4]],n=w.map(([x,z])=>[-1.4+(x+1.4)*.83,z*.8]);k.solid(w,10,26.6,{holes:[n],openings:[[[-9.7,1],20,'rect',1,1.8,1],[[-4,5],20.4,'rect',1.1,1.8,1],[[0,6],16,'rect',1,1.6,1],[[4,4],20.5,'rect',1,1.8,1],[[5.6,-1],20,'rect',1.2,2.2,1,'door']]})
    loose('#5b5a56',IRON,()=>{for(const x of [-6.4,-3.4,-.4,2.6])k.beam([x,26,-5.6],[x,26,4.2],.22,.3);for(const z of [-3.4,-.4,2.4])k.beam([-8.4,26,z],[4.8,26,z],.22,.3)})
    rampart([[10.4,8,14,21.6],[4.4,7.6,14,21],[1.8,6.4,14,22]].reverse(),{batter:.2,thick:.6})
    // Foog's Gate and the wall above the middle ward.
    k.solid([[10,7],[12,7],[12.6,29],[10.6,29]],12,22,{openings:[[[10.3,18],14.6,'round',3,4.4,1.2,'dark'],[[12.3,18],19.6,'round',2.6,2.2,.6,'dark']]});battle([[9.9,7],[12.1,7],[12.7,29],[10.5,29]],22,{breast:.2,high:.7})
  })

  /* ---- Scottish National War Memorial ---- */
  u(story(['Scottish National War Memorial','Schottisches Nationaldenkmal für die Gefallenen'],['Sir Robert Lorimer turned the North Barracks into a hall of honour from 1924 to 1927, for the Scots who died in the First World War. The apse on the north side holds the steel casket with their names.','Sir Robert Lorimer baute die Nordkaserne von 1924 bis 1927 zur Ehrenhalle für die schottischen Gefallenen des Ersten Weltkriegs um. In der Apsis im Norden steht der Stahlschrein mit ihren Namen.']),()=>{
    const ring=[[25.2,13.4],[61.8,8.6],[64,22.8],[54.8,24],[54,17.6],[48,18.6],[48.6,23.6],[41.6,24.6],[41,19.8],[35.2,20.6],[36,26.6],[27.2,27.8]],N=face([61.8,8.6],[25.2,13.4]),E=face([64,22.8],[61.8,8.6]),W=face([25.2,13.4],[27.2,27.8])
    const light={n:3,w:.78,h:4.2,gap:.24,kind:'pointed',back:'glass',deep:.5,over:false,frame:[TRIM,.35],shaft:TRIM},pair={n:2,w:.62,h:2,gap:.18,kind:'round',back:'glass',deep:.4,over:true},S1=face([54.8,24],[64,22.8]),S2=face([27.2,27.8],[36,26.6]),M1=face([48,18.6],[54,17.6]),M2=face([35.2,20.6],[41,19.8]),P=face([41.6,24.6],[48.6,23.6])
    k.solid(ring,16,31.2,{top:['#8a8c8c',PAVING],openings:[...rows(E,[[23.8,[4.1,9.9],light]]),...rows(W,[[24,[4.6,9.6],light]]),...rows(S1,[[21,[4.6],pair],[26,[4.6],pair]]),...rows(S2,[[21,[4.4],pair],[26,[4.4],pair]]),...rows(M1,[[21.4,[3],pair],[26,[3],pair]]),...rows(M2,[[21.4,[2.9],pair],[26,[2.9],pair]]),...rows(P,[[19.7,[3.5],{n:1,w:4.4,h:11,kind:'round',back:'stone',deep:2.6,over:true,sill:false}]])]})
    {const q=face(P.at(1.35,-2.55),P.at(5.65,-2.55));loose(TRIM,PLAIN,()=>{arch(q,2.15,19.9,22.2,1.1,.3,.2,10);block(q,.9,3.4,24,24.3,.5)});loose('#4a382a',WOOD,()=>block(q,1.1,3.2,19.9,22.8,.08));const [x,z]=q.at(2.15,.4);m.figure(x,24.3,z,2.6,{turn:172,ink:TRIM})}
    loose(TRIM,PLAIN,()=>{
      // Hoods over the great windows, shields beside them, carved niches on the north side.
      for(const [f,list] of [[E,[4.1,9.9]],[W,[4.6,9.6]]]){for(const c of list){ledge(f,c-1.9,c+1.9,28.5,.4,.35);block(f,c-1.9,c+1.9,22.9,23.4,.35,-.1,.1)}const mid=(list[0]+list[1])/2;block(f,mid-.35,mid+.35,23.4,28.6,.3)}
      for(const c of [6,30.5]){block(N,c-1.7,c+1.7,22.4,22.9,.45,-.1,.1);block(N,c-1.7,c-1.3,22.9,28.4,.25);block(N,c+1.3,c+1.7,22.9,28.4,.25);ledge(N,c-1.7,c+1.7,28.2,.6,.3);arch(N,c,26.4,26.6,.85,.2,.16,10);const [x,z]=N.at(c,.25);m.figure(x,23.6,z,2,{turn:-7})}
      for(const [f,c,y] of [[E,1,26.4],[E,13.3,26.4],[N,10,25.6],[N,26.6,25.6],[W,1.4,26.4],[W,12.8,26.4]]){const [x,z]=f.at(c,.06);k.beam([x-f.n[0]*.1,y,z-f.n[1]*.1],[x+f.n[0]*.14,y,z+f.n[1]*.14],1.2,1.2)}
      k.band(ring,0,k.lengthOf(ring),-.05,.18,30.4,30.75)
    })
    battle(ring,31.1,{breast:.9,high:.8,merlon:1.5,gap:.75});for(const f of [E,W])steps(f,31.6,34.2,{n:4,half:4,out:.05});steps(P,31.4,35.4,{n:4,out:.05})
    // The shrine: an apse with buttresses, tracery and a steep roof of stone slates.
    const apse=[[38.8,12],[38.2,6.8],[39.4,3.2],[42.6,1.2],[45.8,2],[48,4.8],[48.4,10.6]],faces=apse.slice(0,-1).map((q,i)=>face(apse[i+1],q)).slice(0),l={n:2,w:.62,h:5.4,gap:.16,kind:'pointed',back:'glass',deep:.4,over:false,frame:[TRIM,.22],shaft:TRIM}
    k.solid(apse,16,33.2,{openings:faces.flatMap(f=>rows(f,[[23.2,[f.long/2],l]]))})
    faces.forEach(f=>{loose(TRIM,PLAIN,()=>{arch(f,f.long/2,23,28.2,.9,.2,.16,8);block(f,.2,f.long-.2,32.4,33,.2)})})
    apse.slice(1,-1).forEach(([x,z])=>{const d=[x-43.4,z-7],e=Math.hypot(...d),t=Math.atan2(d[0],-d[1])*57.2958,g=frame(x+d[0]/e*.5,z+d[1]/e*.5,t);k.solid(rect(frame(x+d[0]/e*.8,z+d[1]/e*.8,t),2,1.1),16,24.6);k.solid(rect(g,1.3,.95),24.5,33.4);loose(TRIM,PLAIN,()=>{k.solid(rect(g,1.5,1.15),33.3,33.7);k.solid(rect(g,.7,.7),33.6,34.6);k.cone(g.x,g.z,.5,.03,34.5,36.2,4)})})
    battle(apse,33.1,{closed:false,breast:.4,high:.5,merlon:.9,gap:.5,thick:.35})
    u({ink:'#76726a',kind:SLATE},()=>{const a=[42.9,4.2],b=[43.9,12.4],e=[[39.2,12],[38.8,6.9],[39.9,3.7],[42.7,1.9],[45.5,2.6],[47.4,5.1],[47.9,10.8]],P3=([x,z],y)=>[x,y,z];for(let i=0;i<e.length-1;i++){const [q,s]=[e[i],e[i+1]];i===0?k.quad(P3(s,33.3),P3(q,33.3),P3(b,38.2),P3(a,38.2)):i===5?k.quad(P3(s,33.3),P3(q,33.3),P3(a,38.2),P3(b,38.2)):k.tri(P3(s,33.3),P3(q,33.3),P3(a,38.2),[[0,0],[k.lengthOf([q,s],false),0],[1.5,5]])}k.solid([[38.8,12],[48.4,10.8],[48.7,12.4],[39,13.6]],31,33.3)})
    steps(face([49,12.4],[38.6,13.8]),33.2,38.6,{n:8,out:.1});loose('#5f5c55',PLAIN,()=>{k.solid(arc(44,12.8,.7,0,360,8),38,40,{});k.cone(44,12.8,.85,.05,40,43.4,8)});m.finial(44,43.2,12.8,1.4)
    // Wide steps from the square to the porch, and the arch over the passage to the palace.
    for(let i=0;i<4;i++)k.solid(rect(frame(45.6,25.6,82),8+(3-i)*1.6,2.6+(3-i)*1.6),18,19.6+i*.25,{top:['#b8ab97',PAVING]})
    u({ink:STONE},()=>{k.plate(frame(63.6,25.2,172),[[-2,25.4],[2,25.4],[2,27.4],[-2,27.4]],[],.8)})
  })

  /* ---- Royal Palace ---- */
  u({ink:PINK,...story(['Royal Palace','Königspalast'],['Home of the Stewart kings. Mary Queen of Scots gave birth to James VI here in 1566; for his visit in 1617 the palace was rebuilt with richly framed windows. The Honours of Scotland are kept on the first floor: crown, sceptre and sword.','Wohnsitz der Stuart-Könige. Maria Stuart brachte hier 1566 Jakob VI. zur Welt; für seinen Besuch 1617 wurde der Palast mit reich gerahmten Fenstern umgebaut. Im ersten Stock liegen die schottischen Kroninsignien: Krone, Zepter und Schwert.'])},()=>{
    const A=[[61.4,27.6],[80,25.2],[82.4,44.8],[63.2,46.6]],E=face(A[2],A[1]),N=face(A[1],A[0]),W=face(A[0],A[3]),gold={n:2,w:.72,h:2.7,gap:.14,kind:'rect',back:'pane',deep:.3,over:false,frame:[TRIM,.22],bars:[2,4,'#cfc6b4']}
    k.solid(A,-4,31,{top:[LEAD,PLAIN],openings:[...rows(E,[[27.2,[3,7.6,12.4,17],{...sash,w:1.2}],[23.2,[3,7.6,12.4,17],tall],[18.6,[3,7.6],{...tall,bars:[2,4,'#4c5254']}],[15,[12.4,16.8],{...sash,back:'pane'}]]),...rows(N,[[20.2,[4.4],{...gold,w:.85,h:3}],[24,[4.4],gold],[27.6,[4.4],{...gold,h:2.2}],[24.6,[7.6],small],[27.6,[7.6],small],[24.2,[15.6],sash],[27.8,[15.6],small]]),...rows(W,[[19.6,[2.6,6.4,15],sash],[23,[2.6,6.4,15],sash],[26.6,[2.6,6.4],sash],[19.05,[16.8],{...door,w:1.1}]])]})
    loose('#d3ab4c',PLAIN,()=>{for(const y of [23.5,27.2,30.1]){const q=v=>{const [x,z]=N.at(4.4+v,.1);return [x,y,z]};k.beam(q(-1.1),[q(0)[0],y+.55,q(0)[2]],.12,.16);k.beam([q(0)[0],y+.55,q(0)[2]],q(1.1),.12,.16)}})
    loose(TRIM,PLAIN,()=>{k.band(A,0,k.lengthOf(A),-.05,.2,30.1,30.4);k.band(A,0,k.lengthOf(A),-.05,.12,26.3,26.5)});k.corbels(A,29.9,{out:.28,every:.8,high:.5,wide:.26});battle(A,30.9,{out:.28,breast:1,high:.8,merlon:1.5,gap:.75})
    // Seams of the lead roof, its small house and chimneys.
    loose('#8f999f',PLAIN,()=>{for(let i=1;i<16;i++){const a=i/16,q=(t,s)=>[A[0][0]+(A[1][0]-A[0][0])*t+(A[3][0]-A[0][0])*s,31.03,A[0][1]+(A[1][1]-A[0][1])*t+(A[3][1]-A[0][1])*s];k.beam(q(a,.04),q(a,.96),.09,.08)}})
    stack(71,37.6,84,5.6,30.5,33.8);stack(72.2,34.6,0,1.9,30.5,35.6);stack(77.6,45.4,84,4.6,30,35);stack(68.4,46.6,84,2.6,30,34)
    for(const [x,z] of [[80.2,25.4],[82.2,44.6],[61.6,27.8]]){k.cone(x,z,.25,1.35,28.4,30.4,12);k.solid(arc(x,z,1.35,22.5,382.5,8),30.4,33,{openings:[[45,31.2,'rect',.4,.8,.3,'glass']]});cap(x,z,1.35,33,2.5)}
    // The stair tower of 1615 on the north side.
    {const r=arc(70,26.6,2.75,22.5,382.5,8);k.solid(r,15,33.2,{openings:[...[[21,1.1,1.6],[24.6,1,1.4],[28.4,.8,1.1]].map(([y,w,h])=>[0,y,'rect',w,h,.25,'glass']),[0,17.4,'rect',1.2,2.3,.4,'door'],[315,31.2,'rect',.7,1,.25,'glass'],[45,31.2,'rect',.7,1,.25,'glass']]});loose(TRIM,PLAIN,()=>{for(const y of [20.4,23.8,30.2,32.9])k.band(r,0,k.lengthOf(r),-.05,.18,y,y+.26)});cap(70,26.6,2.75,33.2,4.2)}
    // The clock tower in Crown Square, 1617, raised later, with the flagpole.
    {const x=63.2,z=38.8,r=arc(x,z,2.55,22.5,382.5,8),c=side(x,z,2.36,267,1.9);k.solid(r,15,39.6,{openings:[...[21.4,24.6,28].map(y=>[270,y,'rect',.7,1.3,.25,'glass']),[270,18.9,'rect',1.1,2.2,.3,'door'],...[0,90,180,270].map(b=>[b,36,'rect',.8,1.9,.35,'dark'])]});loose(TRIM,PLAIN,()=>{for(const y of [23.4,30.6,34.9])k.band(r,0,k.lengthOf(r),-.05,.16,y,y+.28);k.beam([...c.at(.95,-.05)].toSpliced(1,0,33.2),[...c.at(.95,.12)].toSpliced(1,0,33.2),1.5,1.5)});loose('#22262b',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>{const [a,b]=c.at(.95+Math.cos(i*.3927)*.66,.16);return [a,33.2+Math.sin(i*.3927)*.66,b]})));loose('#d8b75a',PLAIN,()=>{for(let i=0;i<12;i++){const [a,b]=c.at(.95+Math.cos(i*.5236)*.54,.18);k.beam([a,33.2+Math.sin(i*.5236)*.54,b],[a+c.n[0]*.02,33.2+Math.sin(i*.5236)*.54,b+c.n[1]*.02],.09,.09)}for(const [u_,v] of [[.36,.2],[-.12,.5]]){const a=c.at(.95,.2),b=c.at(.95+u_,.2);k.beam([a[0],33.2,a[1]],[b[0],33.2+v,b[1]],.05,.05)}});k.corbels(r,39.1,{out:.3,every:.62,high:.5,wide:.25});battle(arc(x,z,2.8,22.5,382.5,8),39.6,{breast:.5,high:.7,merlon:.9,gap:.5});flag(x,z,39.6,14.5)}
    // The south-east part: high walls on the rock and four small roofs.
    const B=[[60.4,46.2],[82.4,44.8],[84,57.6],[79,59.8],[78.2,63.8],[66.4,66.8],[60.2,66.6]],E2=face(B[2],B[1]),SE=face(B[3],B[2]),S0=face(B[5],B[4]),S1=face(B[6],B[5]),W2=face(B[0],B[6])
    k.solid(B,-7,28.6,{top:['#7c8084',PLAIN],openings:[...rows(E2,[[23,[3.4],tall],[18.8,[3.4],tall],[23,[9],small],[19,[9.6],small],[13.6,[9.4],{...small,w:.6}]]),...rows(SE,[[24,[2.7],small],[18.6,[2.7],small]]),...rows(S0,[[25.2,[2.6,6.4,10],small],[21.4,[2.6,6.4,10],small],[17.4,[3,8.6],small],[13.4,[6],small]]),...rows(S1,[[25,[1.7,4.4],small],[20.8,[1.7,4.4],small],[16.4,[3],small]]),...rows(W2,[[19.6,[2.2,5],sash],[23.4,[2.2,5],sash],[19.1,[3.7],{...door,kind:'round',w:1.2}]])]})
    for(const u_ of [7,13.4]){const [x,z]=E.at(u_-2,.1);k.cone(x,z,.2,1,12.6,14.4,10);k.cone(x,z,1,1,14.4,15.6,10);loose(TRIM,PLAIN,()=>k.cone(x,z,1.1,.2,15.6,16.6,10))}
    const slate={kind:SLATE,ink:ROOF,over:.3}
    m.saddle([77,46],[82.4,44.9],[78.6,59.6],[84,57.6],[79.8,46.4],[81.2,54.6],28.6,32.4,slate);u({ink:ROOF,kind:SLATE},()=>{const f=(...q)=>k.polygon(q);f([84.1,28.5,57.8],[81.2,32.4,54.6],[78.7,28.5,59.9])})
    u({ink:ROOF,kind:SLATE},()=>{k.roof(frame(69.6,51.4,84),13.6,8.8,28.6,3.6,{over:.2,gable:{ink:STONE,kind:RUBBLE}});k.roof(frame(69.6,60.6,82),17.6,8.6,28.6,3.2,{over:.2,hip:2.4});k.roof(frame(62.6,54,175),12,5,28.6,2.6,{over:.1,gable:{ink:STONE,kind:RUBBLE}})})
    stack(73.4,51.4,170,3.4,28,36);stack(77,56.6,84,3.4,28,36.6);stack(78,59.4,170,2,28,35.2);stack(65.6,61.6,175,3.4,28,34.4);stack(60,59,178,3,28,35);stack(70,65.2,82,1.8,27,32.6);m.dormer(82.6,49.6,97,29.6,{w:1.1,h:1.2,ink:BAR,kind:PLAIN})
    // The step of the rock under the palace.
    loose(TRIM,PLAIN,()=>k.band([B[1],B[2],B[3],B[4],B[5]],0,38,-.05,.14,16.4,16.65,{closed:false}))
  })

  /* ---- Great Hall ---- */
  u(story(['Great Hall','Großer Saal'],['Finished in 1511 for King James IV. The oak roof is the original one. Cromwell’s soldiers made the hall a barrack in 1650, later it was a hospital; Hippolyte Blanc restored it from 1887 to 1891.','1511 für König Jakob IV. vollendet. Das Dach aus Eichenholz ist das ursprüngliche. Cromwells Soldaten machten den Saal 1650 zur Kaserne, später war er Lazarett; Hippolyte Blanc stellte ihn von 1887 bis 1891 wieder her.']),()=>{
    const h=house(46.8,59.2,87,27.4,12.8,4,27.2,33,{over:-.3,ink:'#6f6b64',R:[[20.6,[5,9.2,13.4,17.6],{...cross,h:4.4}],[21,[22.4,25.4],small],[16.6,[4,12,20,25],small]],L:[[21.8,[9,14,19],cross],[19.1,[23.6],{...door,w:1.8,h:3,kind:'round'}],[19.8,[3.4,6],small],[23.4,[3.4,24],small]]})
    for(const f of [h.R,h.L]){k.corbels([f.at(f.long),f.at(0)],26.4,{closed:false,out:.32,every:.8,high:.6,wide:.28});k.parapet([f.at(f.long),f.at(0)],27.1,{closed:false,out:.34,thick:.42,breast:.5,high:.65,merlon:1.2,gap:.65,loops:false})}
    stack(60.2,58.6,177,2.6,31,35.4);stack(33.2,60.6,177,2,29,33)
    // The battery in front of it, with small windows of the vaults.
    const w=[[60.6,68.4],[45,68.6],[22.8,69.8],[16.4,69.4],[15.4,66]].reverse();rampart(w.map(([x,z],i)=>[x,z,[-14,-14,-12,-11,-7][i],16]),{thick:3.4,batter:1,cope:false});k.parapet([[60.6,68.4],[45,68.6],[22.8,69.8]],16,{closed:false,thick:.7,breast:.9,high:.8,merlon:1.7,gap:.8,loops:false,out:-.06});k.parapet([[60.6,68.4],[45,68.6],[22.8,69.8]].reverse(),16,{closed:false,thick:.7,breast:.9,high:.8,merlon:1.7,gap:.8,loops:false})
    loose('#2a221b',GLASS,()=>{const f=face([22.8,69.8],[45,68.6]),g=face([45,68.6],[60.6,68.4]);for(const [q,list] of [[f,[4,9,14.5,20]],[g,[3.4,8,12.6]]])for(const c of list){block(q,c-.35,c+.35,9.6,11,.5)}})
  })

  /* ---- Queen Anne Building ---- */
  u({ink:PINK,...story(['Queen Anne Building','Queen-Anne-Bau'],['Built from 1708 to 1713 for officers and gunners, after a Jacobite invasion had almost succeeded. It stands on vaults in which prisoners of war were held.','Von 1708 bis 1713 für Offiziere und Kanoniere gebaut, nachdem eine Landung der Jakobiten beinahe geglückt war. Er steht auf Gewölben, in denen Kriegsgefangene saßen.'])},()=>{
    k.solid([[12.4,31],[30.4,29.4],[34,66.4],[16.8,68]],3,20,{});const row=n=>every(2,34,n)
    house(27.6,48,175.4,37,9.4,12,25.8,29.4,{hip:3.6,L:[[19.7,row(10),sash],[23,row(10),sash]],E:[[20,[2.4,6.6],sash],[23,[2.4,6.6],sash],[15.4,[4.6],small]],S:[[20.4,[4.6],sash]]})
    house(18.8,49,175,37.4,8.8,6,25.8,29.4,{hip:3.6,R:[[12.6,row(9),small],[16,row(9),sash],[19.6,row(9),sash],[22.8,row(9),sash]],E:[[12.8,[2.4,6.4],small],[16,[2.4,6.4],sash],[19.6,[2.4,6.4],sash],[22.8,[2.4,6.4],sash]],S:[[20.4,[2.4,6.4],sash],[23,[2.4,6.4],sash]]})
    house(22.4,31.6,85,18,6.6,12,25.8,28.4,{hip:2,L:[[20.4,every(2,16,6),sash],[23,every(2,16,6),sash]]})
    stack(21.8,33.4,175,2.6,27,31);stack(16.6,37.6,85,3.4,27,31.4);stack(27,36,85,2.6,28,32);stack(21.6,51,175,3.6,26.4,30.8);stack(25.8,51.6,175,3.2,28,31);stack(19.6,60,85,2,28,31.8);stack(28.8,58.4,85,2.6,28,32.6);stack(32,61.6,85,1.6,27,32)
  })

  /* ---- New Barracks ---- */
  u({ink:PINK,kind:ASHLAR,...story(['New Barracks','Neue Kaserne'],['Six storeys for 600 soldiers, built from 1796 to 1799 in the war against France. The iron veranda was added in 1893. Seen from the west it looks like a mill; Walter Scott thought the same.','Sechs Geschosse für 600 Soldaten, von 1796 bis 1799 im Krieg gegen Frankreich gebaut. Die eiserne Veranda kam 1893 hinzu. Von Westen sieht der Bau aus wie eine Fabrik; das fand schon Walter Scott.'])},()=>{
    const f=frame(-47,28.6,141),bays=every(3.4,61.8,12),ends=every(2.4,15.6,4),five=[9.3,12.5,15.7,18.9,22.1]
    const h=house(-47,28.6,141,65.2,18,-3,25.2,0,{R:[[4.9,bays,{...tall,w:1.6,h:3.3,kind:'round',over:true,bars:[3,4,BAR]}],...five.map(y=>[y,bays,sash]),[.5,bays.filter((_,i)=>i%2),sash],[.1,bays.filter((_,i)=>i%2===0),door]],L:[[7,every(3,62,14),sash],[10.4,every(3,62,14),sash],...[14.6,18,21.8].map(y=>[y,every(3,62,14).filter((_,i)=>i<5||i>8),sash])],E:[[1,ends,sash],[5.4,ends,sash],...five.map(y=>[y,ends,sash])],S:[[1,ends,sash],[5.4,ends,sash],...five.map(y=>[y,ends,sash])]})
    // Pavilions at both ends and the middle with its pediment and porch.
    const L=h.L,mid=L.part(24,41.2,2.2),box=(a,b,o,list)=>{const g=L.part(a,b,o);k.solid([g.at(0),g.at(b-a),L.at(b,-.2),L.at(a,-.2)],-3,25.2,{openings:rows(g,list)});return g}
    box(24,41.2,2.2,[[7,[2.4,6,11.2,14.8],sash],[14.4,[2.4,14.8],sash],[14.2,[7,10.2],{...sash,w:1.3,h:2.8}],[18,[2.4,7,10.2,14.8],{...sash,w:1.2,h:2.4}],[21.9,[2.4,7,10.2,14.8],sash]]);for(const a of [0,57.2])box(a,a+8,1.5,[[7,[2,6],sash],[10.4,[2,6],sash],[14.6,[2,6],sash],[18,[2,6],sash],[21.8,[2,6],sash]])
    m.gable(mid,25.8,30,{openings:[],thick:.5,over:.3});u({ink:LEAD,kind:PLAIN},()=>k.roof(frame(...L.at(32.6,-2),f.turn-90),8.4,17.2,25.8,4,{over:.3}))
    loose(TRIM,PLAIN,()=>{for(const [g,a,b] of [[h.R,0,65.2],[h.E,0,18],[h.S,0,18],[L,8,24],[L,41.2,57.2],[mid,0,17.2],[L.part(0,8,1.5),0,8],[L.part(57.2,65.2,1.5),0,8]]){ledge(g,a,b,24.9,.5,.42);block(g,a,b,25.4,26.2,.1,-.35);block(g,a,b,8.5,8.75,.1)}const q=mid;for(const c of [5.6,7.6,9.6,11.6]){const [x,z]=q.at(c,1.5);k.column(x,z,.26,13.6,16.9,{n:10})}k.solid([q.at(5,2),q.at(12.2,2),q.at(12.2),q.at(5)],16.9,17.7);k.solid([q.at(5,2.4),q.at(12.2,2.4),q.at(12.2),q.at(5)],11,13.6)})
    // The veranda on iron posts.
    const V=h.R;loose('#c9c3b2',IRON,()=>{block(V,0,65.2,4.3,4.5,2.2);for(let i=0;i<=26;i++){const c=.2+i*2.49,[x,z]=V.at(c,2.05),y=4.5;if(i%2===0){const [a,b]=V.at(c,1.95);k.beam([a,-.2,b],[a,4.3,b],.16)}k.beam([x,y,z],[x,y+1.05,z],.07)}for(const y of [5,5.5]){const a=V.at(.1,2.05),b=V.at(65.1,2.05);k.beam([a[0],y,a[1]],[b[0],y,b[1]],.05)}})
    // Attic behind the cornice: lead roof with dormers, cross walls with their chimneys.
    u({ink:LEAD,kind:PLAIN},()=>{m.hood(rect(f,64,16.6),[[0,25.3],[1.9,27.8],[4.4,28.5]],{ink:LEAD,seams:0})})
    for(const c of bays){const [x,z]=V.at(c,-1.6);m.dormer(x,z,f.turn+90,25.9,{w:1.35,h:1.3,deep:2.2,ink:BAR,kind:PLAIN})}for(const c of [10.6,14,17.4,20.8,44.6,48,51.4,54.8]){const [x,z]=L.at(c,-1.6);m.dormer(x,z,f.turn-90,25.9,{w:1.35,h:1.3,deep:2.2,ink:BAR,kind:PLAIN})}
    for(const c of [-32,-20.6,-7.6,7.6,20.6,32]){k.solid(rect(frame(...at(f,c,0),51),16.4,.7),25.2,28.9);for(const s of [-5.6,0,5.6])stack(...at(f,c,s),51,3.2,28,30.4)}
    // Bridges over the sunken area from the upper yard.
    for(const [a,b] of [[2.6,5.4],[59.8,62.6]])k.solid([L.at(a,6.6),L.at(b,6.6),L.at(b,1.4),L.at(a,1.4)],11.8,13.7,{top:['#a39a8c',PAVING]})
  })
  u(story(['Yard below the barracks','Hof unter der Kaserne'],['Low sheds along the south-west wall, once for wagons and stores.','Niedrige Schuppen an der Südwestmauer, einst für Wagen und Vorräte.']),()=>{
    house(-73.5,30.4,141,44,7,-3,3,5.2,{over:.3,hip:2.4,L:[[.2,every(4,40,9),{...door,w:2,h:2.2}]]});house(-77,3,141,10,9,-3,3.2,4.8,{hip:3});house(-83,-6.4,141,6,5.4,-3,4.4,6.4,{hip:2});for(const [x,z] of [[-99,2],[-95,6],[-88,12]])p.cart(x,z,40)
  })

  /* ---- Governor's House, hospital, war museum ---- */
  u(story(['Governor’s House','Haus des Gouverneurs'],['Built from 1740 to 1742 by Dugal Campbell for the governor, with wings for the master gunner and the storekeeper.','Von 1740 bis 1742 nach Dugal Campbell für den Gouverneur gebaut, mit Flügeln für den Geschützmeister und den Verwalter der Vorräte.']),()=>{
    house(-41.4,-12.2,155,14.6,12.6,2,17.6,21.4,{L:[[10.6,[2,5,9.6,12.6],sash],[14.4,[2,5,7.3,9.6,12.6],sash],[10.1,[7.3],{...door,kind:'round',w:1.4,h:2.7}]],R:[[5,every(2,12.6,5),sash],[9,every(2,12.6,5),sash],[13.4,every(2,12.6,5),sash]]})
    for(const s of [-1,1])house(...at(frame(-41.4,-12.2,155),s*11.6,.4),155,8.6,11,2,16.6,20,{crow:s>0?'E':'S',L:[[10.6,[2.2,6.4],sash],[14,[2.2,6.4],sash]],R:[[5,[2.2,6.4],sash],[9.4,[2.2,6.4],sash],[13,[2.2,6.4],sash]],E:s>0?[[10.4,[3,8],sash],[14,[3,8],small]]:undefined,S:s<0?[[10.4,[3,8],sash],[14,[3,8],small]]:undefined})
    for(const s of [-1,1])for(const b of [-3.6,.4,4.2])stack(...at(frame(-41.4,-12.2,155),s*7.3,b),65,2.6,17,24);p.tree(-31,-27,{y:8.4,h:15,kind:'crown'});p.tree(-37,-32,{y:7,h:12})
  })
  u(story(['Hospital','Lazarett'],['Two storehouses of 1753 and 1754, rebuilt as a military hospital in the 1890s in the old Scottish manner with stepped gables. Today it belongs to the National War Museum.','Zwei Lagerhäuser von 1753 und 1754, in den 1890er-Jahren nach alter schottischer Art mit Treppengiebeln zum Lazarett umgebaut. Heute gehört es zum Nationalen Kriegsmuseum.']),()=>{
    const row=every(2.4,35.4,10),h=house(-80.4,-59.2,82.2,38,10.6,-4,16,21,{L:[[4.2,row,sash],[8,row,sash],[11.8,row,sash]],R:[[4.2,row,sash],[8,row,sash],[12,row,sash]],S:[[4.2,[2.6,8],sash],[8,[2.6,8],sash],[12,[2.6,8],sash],[17,[5.3],small]],E:[[4.2,[2.6,8],sash],[8,[2.6,8],sash],[12,[5.3],sash]]})
    // Windows that break through the eaves under steep small gables, and the cross wing.
    for(const f of [h.L,h.R])for(const c of f===h.L?[13.6,17.2,20.8,24.4]:[8,12,16,20]){const g=f.part(c-.95,c+.95,.12);k.solid([g.at(0),g.at(1.9),f.at(c+.95,-1.2),f.at(c-.95,-1.2)],14.6,17.6,{openings:rows(g,[[15,[.95],{...sash,h:2.2}]])});m.gable(g,17.6,19.6,{thick:.4});u({ink:ROOF,kind:SLATE},()=>k.roof(frame(...f.at(c,-1.5),h.f.turn+90),3.2,1.9,17.6,1.8,{over:.1}))}
    house(-75.4,-60.6,172.2,16.4,6.6,-4,17,22,{S:[[4.2,[2,4.6],sash],[8,[2,4.6],sash],[12,[2,4.6],sash],[16.6,[3.3],small]],E:[[4.2,[3.3],door],[8,[2,4.6],sash],[12,[2,4.6],sash],[16.6,[3.3],small]]})
    k.solid(rect(frame(-94.6,-47,172.2),8.4,6.6),-4,18.2,{top:['#777a7c',PAVING],openings:rows(face([-98.4,-50.6],[-97.4,-42.4]),[[4.4,[2,6],sash],[8,[2,6],sash],[12,[4],{...sash,h:3.4,kind:'round',over:true}]])});battle(rect(frame(-94.6,-47,172.2),8.6,6.8),18.2,{breast:.5,high:.6})
    stack(-98.4,-56.6,172,2.6,17,23.6);stack(-83.6,-58.6,172,2,20,23.2);stack(-77.4,-56.6,172,3,20,24);stack(-63.8,-60,172,2.8,17,24);stack(-72.8,-63.4,82,2,19,24)
    k.solid([[-97.4,-42.6],[-91,-43.4],[-88.8,-25.4],[-95,-24.6]],-4,6.6,{top:['#8b8880',PAVING],openings:rows(face([-97.4,-42.6],[-95,-24.6]),[[1.6,every(2.6,15.4,5),small]])});battle([[-97.4,-42.6],[-91,-43.4],[-88.8,-25.4],[-95,-24.6]],6.6,{breast:.3,high:.6})
    house(-65.6,-42,172.2,10.6,10,-1,8.6,11.4,{hip:3,R:[[4.4,[2.4,5.3,8.2],sash]],L:[[4.6,[2.4,8.2],sash]]});k.solid([[-70.6,-53.4],[-62.4,-54.6],[-61.6,-47.4],[-69.6,-46.4]],-1,8.2,{top:['#8b8880',PAVING]});stack(-70,-41.2,172,2.2,8,13.8);stack(-64,-37.4,82,2.4,9,14.4)
  })
  u(story(['National War Museum','Nationales Kriegsmuseum'],['The south storehouse, a museum since 1933. The founder of the British army of 1914 to 1918, Field Marshal Haig, rides in bronze in the yard.','Das südliche Lagerhaus, seit 1933 Museum. Im Hof reitet in Bronze Feldmarschall Haig, der die britische Armee im Ersten Weltkrieg führte.']),()=>{
    const row=every(2.6,32.6,8);house(-76.2,-21.8,82.2,35.4,10.4,-4,13.2,18.4,{R:[[.4,row,sash],[4.4,row,sash],[8.6,row,sash]],L:[[4.4,row,sash],[8.6,row,sash]],S:[[1,[2.6,7.8],sash],[5,[2.6,7.8],sash],[9,[2.6,7.8],sash]],E:[[5,[2.6,7.8],sash],[9,[2.6,7.8],sash]]})
    for(const c of [-10,-1.6,6.6,14.6]){const [x,z]=at(frame(-76.2,-21.8,82.2),c,.2);stack(x,z,172,2.4,17.6,20.2)}p.horse(-82,-37,250,{y:5,ink:'#4d5348'});k.solid(rect(frame(-82,-37,250),3,1.4),2,5)
  })
  u(story(['Cartsheds','Wagenschuppen'],['Built in 1746 for the carts that supplied the garrison, today the café.','1746 für die Karren gebaut, die die Besatzung versorgten, heute das Café.']),()=>{
    const f=frame(-39.4,-55.6,223);for(let i=0;i<5;i++){const [x,z]=at(f,-10.4+i*5.2,-1.4);house(x,z,133,14.4,5.2,3,11.4,14,{E:undefined,L:undefined,crow:'E',over:.06,E:[[8.6,[2.6],{...door,w:2.4,h:2.5,back:'glass'}]]})}
    house(-46.6,-65.8,223,21.6,7.6,-2,11.6,15.2,{crow:'ES',L:undefined,R:[[8,every(3,18.6,4),sash]]})
  })
  u(story(['Military Prison','Militärgefängnis'],['Built from 1840 to 1842 for soldiers of the garrison, with cells on both sides of a high hall. The last prisoner left in 1923.','Von 1840 bis 1842 für Soldaten der Besatzung gebaut, mit Zellen zu beiden Seiten einer hohen Halle. Der letzte Gefangene ging 1923.']),()=>{
    house(-6.4,44.6,167,15,9.6,2,19.4,22.4,{hip:2.6,L:[[11.4,[3,7.4,12],small],[15,[3,7.4,12],small]],R:[[11.4,every(2,13,6),{...small,w:.6,h:.7}],[14.6,every(2,13,6),{...small,w:.6,h:.7}]],E:[[8,[4.8],door],[12.4,[2.6,7],small],[16,[2.6,7],small]]});house(-13.6,49.4,167,8,6,2,17,19.4,{hip:2.4,R:[[8,[2,6],small],[12,[2,6],small]]});stack(-3.4,40,77,2,20,24.4);stack(-9,50,77,2,20,24)
    house(1.4,25.4,82,18,8.6,8,17.8,21,{L:[[14.6,every(2.4,15.6,5),sash]],R:[[14.4,every(2.4,15.6,5),sash]]});house(9.8,35.6,172,13,8.2,8,17.8,21,{L:[[14.4,[2.6,6.4,10.4],sash]]});stack(-6.8,26.4,172,2,18,23)
  })
  })
  // Visitors in the yards.
  for(let i=0;i<70;i++){const [x,z,a,b]=[[47,40,13,11],[47,-10,26,6],[122,-3,5,1],[170,-14,26,22],[-8,-48,22,7],[76,14,7,8],[-20,10,9,14],[60,-3,9,8]][i%8];p.person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'][i%6],...i%8===5?{y:20.85}:i%8===2?{y:-1.05}:{}})}
}

export const castle=surveyed({
  id:'edinburghcastle',name:['Edinburgh Castle','Edinburgh Castle'],place:['Scotland','Schottland'],spot:[-3.20045,55.94852],zero:112,survey:150,reach:150,office:'sco',seed:9,woods:[160,.1],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-116,-93],[-93,-104],[-52,-90],[-30,-81],[0,-83],[25,-79],[28,-64],[48,-50],[57,-48],[68,-40],[95,-31],[125,-30],[139,-26],[260,-60],[260,12],[142,28],[98,40],[86,66],[66,72],[12,72],[-40,70],[-60,60],[-112,8],[-122,-4],[-137,-43]],"ledges":[[[-107,-62],[-99,-73],[-60,-77],[-54,-79],[-53,-86],[-42,-82],[-30,-77],[-17,-68],[-10,-61],[24,-63],[38,-55],[47,-46],[57,-45],[66,-36],[94,-27],[111,-31],[124,-27],[115,-10],[117,0],[119,16],[136,25],[92,36],[82,38],[82.4,45],[84,58],[78,64],[66,68],[16,69],[1,57],[-14,58],[-24,64],[-33,66],[-45,64],[-56,58],[-72,42],[-92,18],[-109,2],[-111,-2],[-100,-8],[-99,-10],[-102,-40],[-106,-45]],[[45,-27],[75,-3],[87,5],[95,16],[97,24],[94,32],[82,37],[82.4,45],[84,58],[78,64],[66,68],[16,68],[12,30],[10,8],[-9,4],[-9,-5],[-5,-18],[0,-28],[8,-36],[25,-44],[31,-38],[38,-25]],[[-114,-90],[-109,-88],[-93,-101],[-84,-97],[-80,-93],[-70,-93],[-60,-90],[-53,-86],[-54,-79],[-60,-77],[-99,-73],[-107,-62],[-106,-45],[-102,-40],[-99,-10],[-110,-2],[-118,-5],[-113,-10],[-133,-42],[-114,-80]],[[115,-10],[117,0],[119,16],[136,25],[142,19],[133,15],[134,10],[130,6],[129,1],[128,-8],[136,-25],[124,-27]]],"paving":[[[-106,-60],[-98,-72],[-60,-76],[-31,-75],[-17,-66],[-10,-59],[24,-61],[46,-45],[56,-44],[94,-26],[111,-29],[121,-26],[115,-10],[117,16],[95,34],[82,36],[82,50],[66,66],[16,68],[0,56],[-14,57],[-33,65],[-56,57],[-72,41],[-92,17],[-109,2],[-98,-9],[-101,-40]],[[136,-24],[143,-40],[256,-56],[256,8],[150,18],[142,18],[134,9],[129,1],[128,-8]],[[115,-10],[117,0],[119,16],[136,25],[142,19],[133,15],[130,6],[129,1],[128,-8],[136,-25],[124,-27]]],"lawns":[[[49,8],[49,1],[60,-3],[65,1],[64,7]],[[46,-25],[52,-27],[70,-13],[82,-4],[76,-3]],[[12,-34],[25,-44],[31,-39],[30,-30],[25,-35]],[[-96,-34],[-88,-34],[-88,-26],[-94,-26]]]},
  soil:{uGrass:'#5c7a38',uDry:'#7f8a50',uSoil:'#6f6757',uRock:'#67635b',uTree:'#3f5631',uPath:'#8f8b84'},fields:0,
  look:{wall:['#b5ab99',ASHLAR],roof:['#5f656b',SLATE],trim:'#d1c5b0',eaves:.3,windows:{wide:1.05,high:1.8,every:3.4,story:3.5}},more,
  level:[[[[115.6,-10],[117,0],[119.4,16],[135.6,24.6],[141.6,18.8],[133,15.6],[133.4,10.6],[129.8,6.6],[128.8,1],[127.8,-8],[135.6,-25],[124.4,-26.6]],-8.6]],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['Fortress, royal house, barracks and memorial on a volcanic rock 130 metres above the sea.','Festung, Königssitz, Kaserne und Gedenkstätte auf einem Vulkanfelsen 130 Meter über dem Meer.']]],
  home:[[30,8,4],128,18,250],cover:[[52,8,8],126,12,170],mini:{view:[[0,4,0],140,30,330],foot:-20},
  sights:[
    [['Half Moon Battery','Halbmondbatterie'],[86,8,12],100,14,120],[['Above the cliff','Über dem Felshang'],[48,14,50],165,8,150],[['Crown Square','Kronplatz'],[48,22,38],250,38,70],[['Gatehouse','Torhaus'],[112,3,-2],84,10,62],
    [['War memorial','Kriegerdenkmal'],[44,24,10],35,16,62],[['St Margaret’s Chapel','St.-Margarets-Kapelle'],[21.6,24,-19],35,18,46],[['New Barracks','Neue Kaserne'],[-48,12,30],232,12,120],[['Hospital and western walls','Lazarett und Westmauern'],[-84,4,-45],292,14,140],[['From above','Von oben'],[10,0,-5],180,68,300]
  ],
  story:[
    ['People have lived on this rock since the Bronze Age. As a royal castle it appears in the 11th century; Queen Margaret died here in 1093. In 1314 Thomas Randolph took it from the English with 30 men who climbed the cliff at night. Nobody else in Britain was besieged as often.','Auf diesem Felsen leben Menschen seit der Bronzezeit. Als Königsburg erscheint er im 11. Jahrhundert; Königin Margareta starb hier 1093. 1314 nahm Thomas Randolph die Burg den Engländern ab, mit 30 Männern, die nachts den Felsen erkletterten. Keine Burg in Britannien wurde öfter belagert.'],
    ['In the Lang Siege of 1571 to 1573 the garrison held the castle for Mary Queen of Scots until English guns brought down David’s Tower. After the last Jacobite attack in 1745 it became a barrack and a prison. The army still keeps a small garrison here.','In der Langen Belagerung von 1571 bis 1573 hielt die Besatzung die Burg für Maria Stuart, bis englische Kanonen den David’s Tower zum Einsturz brachten. Nach dem letzten Angriff der Jakobiten 1745 wurde sie Kaserne und Gefängnis. Die Armee hält hier bis heute eine kleine Besatzung.']
  ],
  about:['Outlines, walls and roofs are drawn by hand on a laser scan with a height every half metre. Fronts follow photographs from the ground and the air; where no photograph shows a side, its windows are estimated. The rock and the ground come from the same scan. The houses of the town are simple bodies with windows added by rule.','Umrisse, Mauern und Dächer sind von Hand auf einem Laserscan mit einer Höhe je halbem Meter gezeichnet. Die Fronten folgen Fotografien vom Boden und aus der Luft; wo kein Foto eine Seite zeigt, sind die Fenster geschätzt. Felsen und Gelände stammen aus demselben Scan. Die Häuser der Stadt sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Historic Environment Scotland, SM90130','https://portal.historicenvironment.scot/designation/SM90130'],['Edinburgh Castle, history','https://www.edinburghcastle.scot/the-castle/history']]
})
