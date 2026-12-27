import {surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {arc,ASHLAR,CLOTH,frame,PAVING,PLAIN,PLASTER} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. P(u, v): u runs along the front to the canal from the chapel to
// the wing of the king, v from that front into the court. 0 is the level of the court less a metre.
const {P,F,ring,box,bear,turn}=turned(-30,-30,50.4)
const STONE='#f0e8d6',TRIM='#f3eddf',SLATES='#6e7277',LEAD='#7d8893'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-94,14],[24,-88],[112,-14],[112,20],[-26,104],[-60,60]]]
const story=(name,text)=>({item:{name,text}})
// Levels: the windows of the three storeys, the double mouldings between them, the terrace on the roof.
const ROWS=[[2,4.3],[8.9,4.3],[15.6,3.9]],BELTS=[[1.05,.3,.22],[7,.24,.16],[8.1,.24,.2],[13.7,.24,.16],[14.8,.24,.2]],TERRACE=22
const KEEP=box(-19.5,0,26,45),TOWERS=[[-19.7,.2],[26,.2],[26,45],[-19.5,45]]
const inKeep=(x,z)=>{const [a,b]=[x+30,z+30],u=a*.7705-b*.6374,v=a*.6374+b*.7705;return u>-19&&u<25.5&&v>.4&&v<44.6}

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD})
  keep(k,m,o);roofs(k,m,o);crown(k,m,o);wings(k,m,o);court(k,m,o)
})}

function keep(k,m,o){
  const {cross,strips,lines,rail}=o,{loose,block}=m
  k.using(story(['Keep','Donjon'],['Francis I had the keep begun in 1519: a square with a round tower at each corner, four halls that meet in a cross, and in the middle the stair with two flights that never meet.','Franz I. ließ den Donjon 1519 beginnen: ein Quadrat mit einem runden Turm an jeder Ecke, vier Säle, die sich im Kreuz treffen, und in der Mitte die Treppe mit zwei Läufen, die sich nie begegnen.']),()=>{
    const open=[],big=[2.35,{}],half=[1.05,{n:1}],arched=(f,u,y,h,w=2.3)=>open.push(...cross(f,u,y,w,h,{n:2,cross:[.42,.7],kind:'rect',panes:4}))
    const put=(f,u,[w,own],rows=ROWS)=>{for(const [y,h] of rows)open.push(...cross(f,u,y,w,h,{cross:[.4,.74],panes:4,...own}))}
    const loggia=(f,u,y,h,w=2.7)=>{open.push([f.at(u),y,'round',w,h,2.6,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2,.26,.1,10))}
    // Arched windows of the top floor in the middle of the fronts.
    const topped=(f,u)=>{const [y,h]=ROWS[2];open.push([f.at(u),y,'round',2.3,h+.3,.35,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h+.3-1.15,1.15,.24,.08);block(f,u-.09,u+.09,y,y+h+.2,-.06,-.3);block(f,u-1.1,u+1.1,y+1.3,y+1.48,-.06,-.3);block(f,u-1.1,u+1.1,y+2.75,y+2.93,-.06,-.3)})}
    // The front to the canal.
    {
      const f=F(16,0,-9.5,0),at=[1.7,5,9.6,12.75,15.9,20.4,23.8]
      put(f,at[0],big);put(f,at[1],half);put(f,at[5],half);put(f,at[6],big)
      for(const u of at.slice(2,5)){put(f,u,big,u===at[3]?[ROWS[1]]:ROWS.slice(0,2));topped(f,u)}
      open.push([f.at(at[3]),1.3,'rect',2,4.7,.6,'door'])
      strips(f,[3.3,6.5,8,11.2,14.3,17.5,18.9,22.1],1.4,7,{});strips(f,[3.3,6.5,8,11.2,14.3,17.5,18.9,22.1],8.4,13.7,{});strips(f,[3.3,6.5,8,11.2,14.3,17.5,18.9,22.1],15.1,20.6,{})
    }
    // The front to the entrance, with two storeys of open arches beside the south tower.
    {
      const f=F(-9.5,45,16,45)
      for(const u of [2.3,6]){loggia(f,u,15.3,4.7);loggia(f,u,8.6,4.8);for(const y of [2.2,5.3])open.push(...cross(f,u,y,.95,1.2,{n:1,cross:[],panes:2,rim:.12}))}
      for(const u of [9.7,12.9,16.1]){put(f,u,big,[ROWS[1]]);topped(f,u)}
      open.push(...cross(f,12.9,2.6,2.2,4.2,{cross:[.35,.7],panes:4}));for(const u of [9.7,16.1]){open.push([f.at(u),1.2,'round',2.1,2.7,.9,'dark']);open.push(...cross(f,u,4.5,2.2,2.1,{cross:[],panes:3}));loose(TRIM,PLAIN,()=>m.arch(f,u,1.2,2.85,1.05,.25,.1))}
      put(f,20.3,half);put(f,23.6,big)
      strips(f,[.5,4.15,7.85,11.3,14.5,17.7,19,21.8],1.4,7,{});strips(f,[.5,4.15,7.85,11.3,14.5,17.7,19,21.8],8.4,13.7,{});strips(f,[.5,4.15,7.85,11.3,14.5,17.7,19,21.8],15.1,20.6,{})
      loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++){const g=F(-1.6-i*.35,45,8.4+i*.35,45);block(g,0,g.long,-.5,1.2-i*.28,2.6+i*.38)}})
    }
    // The sides to the court; the arches lead to the galleries.
    for(const [f,near] of [[F(26,35,26,10),1],[F(-19.5,10,-19.5,35),0]]){
      const L=f.long,q=u=>near?L-u:u
      for(const u of [2.2,5.8]){loggia(f,q(u),15.3,4.7,2.6);loggia(f,q(u),8.6,4.8,2.6)}
      for(const u of [9.4,12.6,15.8]){put(f,q(u),big,ROWS.slice(0,2));topped(f,q(u))}
      put(f,q(19.6),half);put(f,q(22.9),big)
      for(const [a,b] of [[1.4,7],[8.4,13.7],[15.1,20.6]])strips(f,[4,7.7,11,14.2,17.4,18.6,21.2].map(q),a,b)
    }
    k.solid(KEEP,-4,TERRACE,{openings:open,top:['#b3aa9a',CLOTH]})
    const outside=(f,i)=>{const [x,z]=f.at(f.long/2,.4);return !inKeep(x,z)}
    for(const f of [F(16.5,0,-10,0),F(-10,45,16.5,45),F(26,35.5,26,9.5),F(-19.5,9.5,-19.5,35.5)]){
      lines(f,[...BELTS,[20.55,.2,.14],[21.55,.5,.75]]);brackets(f);m.balustrade(f,0,f.long,TERRACE,{h:1.05,out:.5,every:2.7,step:.36,ink:TRIM})
    }
    function brackets(f){loose(TRIM,PLAIN,()=>{const n=Math.max(2,Math.round(f.long/.85));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-.17,u+.17,20.75,21.6,.62,-.1,.12);k.beam(o.spot(f,u-.4,.2,21.5),o.spot(f,u+.4,.2,21.5),.12,.12)}})}
    // The four towers. Each window: bearing from the front, half or whole, or 'slit' for the small ones of the stairs.
    const W={0:[[-32,1],[-15,0],[23,2],[47,2]],1:[[11,1],[29,0],[-25,2],[-45,2]],2:[[185,2],[158,1],[175,0],[120,1],[103,0],[205,2]],3:[[161,2],[136,2],[218,1],[235,0],[275,1],[258,0]]}
    TOWERS.forEach(([u,v],i)=>{
      const [x,z]=P(u,v),flats=[],wins=[]
      for(const [a,t] of W[i]){const w=[1.7,2.95,1.3][t],f=side(x,z,10,bear(a),w);flats.push([bear(a),w])
        if(t<2)for(const [y,h] of ROWS)wins.push(...cross(f,f.long/2,y,t?2.35:1.1,h,{n:t?2:1,cross:[.4,.74],panes:4}));else for(const y of [2.4,5.6,9.6,12.4,16,18.6])wins.push(...cross(f,f.long/2,y,.75,1.15,{n:1,cross:[],panes:0,rim:.12}))}
      const r=drum(x,z,10,flats,40);k.solid(r,1,TERRACE,{openings:wins,top:['#b3aa9a',CLOTH]});k.cone(x,z,10.75,10.25,-5,1.1,48)
      loose(TRIM,PLAIN,()=>{for(const [y,h,e] of BELTS)k.cone(x,z,10+e*.6,10+e,y,y+h,48);k.cone(x,z,10.1,10.75,21.55,TERRACE+.05,48)})
      const all=facesOf(round(x,z,10,16));for(const f of all)if(outside(f)){const c=f.long/2;if(!W[i].some(([a,t])=>{const q=side(x,z,10,bear(a),1),[p,e]=q.at(.5),[s,t2]=f.at(c);return Math.hypot(p-s,e-t2)<(t===1?1.75:1.1)}))for(const [a,b] of [[1.4,7],[8.4,13.7],[15.1,20.6]]){const g=side(x,z,9.98,Math.atan2(f.n[0],-f.n[1])*57.2958,.6);strips(g,[g.long/2],a,b,{w:.45})}}
      for(const f of facesOf(round(x,z,10,36)))if(outside(f))brackets(f)
      rail(round(x,z,10.5,28),TERRACE,{h:1.05,keep:outside})
    })
  })
}

/** Roofs, dormers, chimneys and small stairs above the terrace. */
function roofs(k,m,o){
  const {hip,bell,lantern,lucarne,stack,stair}=o,{loose}=m
  k.using(story(['Roofs of the keep','Dächer des Donjons'],['A town of chimneys, dormers and small stairs, inlaid with slate instead of the coloured marble of Italy. The court watched the hunt from the terrace.','Eine Stadt aus Kaminen, Gauben und Treppentürmchen, mit Schiefer eingelegt statt mit dem farbigen Marmor Italiens. Von der Terrasse sah der Hof der Jagd zu.']),()=>{
    // Four pavilions between the arms of the cross.
    for(const [a,b,c,d,r,s,top] of [[-17.8,1.6,-1.2,18.6,[-9.7,9.7],[-9.6,9.7],40.3],[7.6,1.6,24.2,18.4,[16,9.4],[16.1,9.4],40],[-17.6,26.2,-1.2,43.2,[-12.2,36],[-5.6,36],38.6],[7.6,25.8,24.2,43.2,[12.4,35.6],[18.6,35.6],38.6]]){
      k.solid(box(a,b,c,d),21.9,24.6);hip(box(a,b,c,d),P(...r),P(...s),24.6,top,{over:.3})
    }
    // Two-storey dormers to the four sides, and lower ones to the arms of the cross.
    const fine={w:4.1,h:7.2,rows:[[.5,1.9],[3.6,2.7]],wide:2.1,crest:3.8,deep:4.4}
    for(const [u,v,a] of [[-8.6,1.2,0],[15,1.2,0],[-10.6,43.7,180],[13.6,43.7,180],[24.7,31,90],[24.7,12.5,90],[-18.2,14.5,270],[-18.2,31.5,270]])lucarne(...P(u,v),bear(a),TERRACE,fine)
    for(const [u,v,a] of [[-14.2,43.7,180],[-1,12.8,90],[-1,31.5,90],[7.4,12.8,270],[7.4,31.5,270],[-8.5,18.8,180],[15.5,18.6,180],[-9,26,0],[15.5,25.6,0]])lucarne(...P(u,v),bear(a),TERRACE,{w:2.7,h:5.2,rows:[[.5,1.5],[2.7,2]],wide:1.25,crest:2.8,deep:3,cross:[.55]})
    // Chimneys: with rings of slate on rich feet, with lozenges, or plain.
    const rings={style:'ring',foot:.42,l:2.3,w:1.35},plain={l:1.6,w:1.15}
    for(const [u,v,t,y,own] of [[-2.2,5.6,0,42.5,rings],[8.4,5.6,0,42,rings],[-2,39.2,0,42.5,rings],[8.8,39.4,0,41.5,rings],[-17.4,5,90,39,plain],[21.6,3.4,90,38.6,plain],[-15,28.6,0,39.5,plain],[21.4,28,0,39.4,plain],[-8.8,17.6,0,40,plain],[13.4,17.4,0,39.4,plain],[-3.4,27.4,90,39.5,plain],[9.6,27.2,90,39.6,plain],[-17.2,40,90,37,plain],[23.4,39.6,90,37.6,plain]])stack(...P(u,v),turn+t,21.9,y,own)
    // Small stairs beside the pavilions.
    for(const [u,v,y0,y1] of [[-3.2,16.4,31.5,36.5],[9.7,16.2,30.5,35.5],[-3.4,41.6,30.5,36],[-16.4,18,30,35]])stair(...P(u,v),1.5,21.9,y0,y1,{windows:[[bear(135),24,28],[bear(315),24,28]],bearing:turn})
    // The towers: a wall behind the walk, a roof that rises in a curve, and a lantern.
    const D={0:[[-28,'d'],[8,'c'],[75,'p'],[-95,'p']],1:[[8,'d'],[-24,'c'],[62,'p'],[128,'s']],2:[[153,'d'],[-160,'c'],[80,'p'],[60,'d2']],3:[[150,'d3'],[188,'p'],[262,'c'],[110,'s'],[232,'d2']]}
    TOWERS.forEach(([u,v],i)=>{
      const [x,z]=P(u,v),spot=(a,r)=>{const b=bear(a)/57.2958;return [x+Math.sin(b)*r,z-Math.cos(b)*r]}
      k.cone(x,z,8.35,8.35,21.9,24.2,40);loose(TRIM,PLAIN,()=>k.cone(x,z,8.4,8.75,24,24.35,40))
      bell(x,z,[[8.8,24.3],[7.55,27.7],[6,31.4],[4.5,34.6],[3.2,37],[2.35,38.8],[2.05,40]],{ink:SLATES});lantern(x,z,2,40,46.6)
      for(const [a,t] of D[i]){const b=bear(a)
        if(t==='d')lucarne(...spot(a,8.7),b,TERRACE,{...fine,w:4});else if(t==='d2')lucarne(...spot(a,8.6),b,TERRACE,{w:2.8,h:6,rows:[[.5,1.6],[3,2.2]],wide:1.3,crest:3,deep:4});else if(t==='d3')lucarne(...spot(a,8.7),b,TERRACE,{w:2.9,h:6.4,rows:[[.5,1.7],[3.2,2.4]],wide:1.3,crest:3,deep:4})
        else if(t==='c')stack(...spot(a,7.4),b+90,21.9,42.5,rings);else if(t==='p')stack(...spot(a,7.5),b+90,21.9,40.4,{l:2.1,w:1.4})
        else stair(...spot(a,6.6),2,21.9,35.6,42.4,{storeys:3,bearing:b,windows:[[b,23.2,27,31.4]]})}
    })
  })
}

/** The great lantern over the double stair. */
function crown(k,m,o){
  const {loose}=m,{pinnacle,strips}=o,[x,z]=P(3.2,22.4),t=bear(0),ring8=r=>round(x,z,r,8,t+22.5)
  k.using(story(['Lantern','Laterne'],['The stair of the keep ends in this lantern, whose top with the lily of France stands 53 m above the ground. Flying buttresses carry the upper part.','Die Treppe des Donjons endet in dieser Laterne, deren Spitze mit der französischen Lilie 53 m über dem Boden steht. Strebebögen tragen den oberen Teil.']),()=>{
    const base=ring8(4.5),open=[]
    for(const f of facesOf(base)){open.push([f.at(f.long/2),22.5,'round',1.9,6.1,.4,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,f.long/2,22.5,27.65,.95,.24,.1);const c=f.long/2;m.block(f,c-.07,c+.07,22.5,28.4,-.1,-.35);for(const y of [24,25.5,27])m.block(f,c-.95,c+.95,y,y+.14,-.1,-.35)});strips(f,[.3,f.long-.3],22,29.3,{w:.42,out:.2})}
    k.solid(base,21.9,30,{openings:open});k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(ring8(4.75),29.3,29.6);k.solid(ring8(5.1),29.9,30.35)});o.rail(ring8(4.95),30.35,{h:.95,step:.34})
    // The arches from the corners to the drum in the middle.
    const inner=ring8(2),drum_=[];for(const f of facesOf(inner))drum_.push([f.at(f.long/2),37,'round',.85,4.6,.5,'dark'])
    k.solid(ring8(2),30,42.6,{openings:drum_})
    for(let i=0;i<8;i++){
      const a=(t+22.5+i*45)/57.2958,p=(r,y)=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r],q=[[4.3,31.2],[4.05,33.2],[3.45,35],[2.7,36.3],[1.9,37]]
      k.using({ink:STONE,kind:PLAIN},()=>{for(let j=0;j<4;j++)k.beam(p(...q[j]),p(...q[j+1]),.5,.75);const [c,,d]=p(4.35,0);k.box(frame(c,d,a*57.2958),.75,.6,30.2,33.4)})
      const [c,,d]=p(4.35,0);pinnacle(c,33.4,d,4.2,.3);loose(TRIM,PLAIN,()=>{const [e,,g]=p(3.3,0);k.cone(e,g,.34,.34,35.7,36,8);k.cone(e,g,.1,.3,36,36.5,7);k.cone(e,g,.3,.05,36.5,37.1,7);const [u,,v]=p(2.02,0);k.column(u,v,.17,36.6,42.4,{n:8})})
    }
    k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(ring8(2.5),42.5,42.9);k.solid(ring8(2.25),36.2,36.6)})
    for(let i=0;i<8;i++){const a=(t+22.5+i*45)/57.2958;pinnacle(x+Math.sin(a)*2.2,42.9,z-Math.cos(a)*2.2,1.7,.16)}
    k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<5;i++){const a=i/6*1.5708,b=(i+1)/6*1.5708;k.cone(x,z,2*Math.cos(a),2*Math.cos(b),42.9+2.7*Math.sin(a),42.9+2.7*Math.sin(b),16)}})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854;k.box(frame(x+Math.sin(a)*.62,z-Math.cos(a)*.62,a*57.2958),.2,.2,45.3,48.8)}k.cone(x,z,.42,.42,45,48.8,10);k.cone(x,z,.95,.95,45.2,45.5,12);k.cone(x,z,.9,.95,48.7,49.1,12);k.cone(x,z,.85,.6,49.1,49.9,12);k.cone(x,z,.6,.12,49.9,51.2,12);k.cone(x,z,.3,.3,51.1,51.6,8);k.cone(x,z,.12,.3,51.6,52.5,6)
      for(const a of [-1,1])k.beam([x+a*.05,52.4,z],[x+a*.55,53.3,z],.16,.2);k.cone(x,z,.26,.02,52.4,54.6,6)})
  })
}

/** The wings beside the keep and their corner towers. */
function wings(k,m,o){
  const {cross,strips,lines,hip,bell,lantern,lucarne,stack,stair}=o,{loose}=m
  const LOW=[[9,4],[15.2,2.7]]
  // West tower with the chapel, north tower of the king.
  for(const [u,v,name,text,wins,extra] of [[-67,0,['Chapel tower','Kapellenturm'],['The chapel fills two storeys of this tower. It was finished under Louis XIV.','Die Kapelle füllt zwei Geschosse dieses Turms. Fertig wurde sie unter Ludwig XIV.'],[[-26,1],[-8,1],[28,2],[-60,1],[-92,1]],[[-25,'d'],[-9,'d'],[18,'p'],[-120,'p']]],
    [69.2,-1,['Tower of Francis I','Turm Franz’ I.'],['The king moved his rooms from the keep to this wing in the 1540s.','In den 1540er Jahren verlegte der König seine Räume aus dem Donjon in diesen Flügel.'],[[2,0],[-28,1],[-50,1],[38,1],[70,2]],[[22,'d'],[-20,'d'],[-34,'c'],[62,'p'],[95,'d'],[-70,'p']]]])k.using(story(name,text),()=>{
    const [x,z]=P(u,v),flats=[],open=[]
    for(const [a,t] of wins){const w=[1.7,2.7,1.3][t],f=side(x,z,10,bear(a),w);flats.push([bear(a),w]);if(t<2)for(const [y,h] of [[2.4,3.8],[8.8,4],[15.4,3.6]])open.push(...cross(f,f.long/2,y,t?2.1:1.05,h,{n:t?2:1,cross:[.4,.74]}));else for(const y of [4,10.5,16.6])open.push(...cross(f,f.long/2,y,.75,1.15,{n:1,cross:[],panes:0,rim:.12}))}
    k.solid(drum(x,z,10,flats,40),-.2,21,{openings:open});k.cone(x,z,10.5,10.05,-4,1.1,44);k.cone(x,z,14.6,14.2,-5,.25,44)
    loose(TRIM,PLAIN,()=>{for(const [y,h,e] of BELTS)k.cone(x,z,10+e*.6,10+e,y,y+h,44);k.cone(x,z,10.05,10.5,20.3,21.1,44)})
    bell(x,z,[[10.8,21],[8.7,24.4],[6.6,28.4],[4.7,32],[3.2,34.6],[2.2,36.6],[1.85,37.6]],{ink:SLATES});lantern(x,z,1.8,37.6,43.8)
    for(const [a,t] of extra){const b=bear(a)/57.2958,q=r=>[x+Math.sin(b)*r,z-Math.cos(b)*r];if(t==='d')lucarne(...q(10),bear(a),20.6,{w:2.7,h:3.9,rows:[[.7,2.5]],wide:1.4,crest:2.6,deep:5,fancy:u>0});else stack(...q(8.4),bear(a)+90,20,t==='c'?33.5:32.5,t==='c'?{style:'ring',l:1.9,w:1.2,foot:.4}:{l:1.7,w:1.15})}
  })
  // The two galleries to the canal over blind arches, with a covered walk behind.
  for(const [a,b,n,dorm] of [[-57.6,-29,7,[5,14.3,23.6]],[35.4,60,6,[6.2,18]]]){
    const f=F(b,-.6,a,-.6),L=f.long,open=[],us=Array.from({length:n},(_,i)=>(i+.5)*L/n),back=F(a,4.6,b,4.6),open2=[]
    for(const u of us)for(const [y,h] of LOW)open.push(...cross(f,u,y,2.1,h,{cross:h>3?[.4,.74]:[.55]}))
    for(let i=0;i<3;i++){const u=(i+.5)*L/3,w=L/3-2.4;open.push([f.at(u),-1.5,'round',w,8.2,1.2,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,-1.5,6.7-w/2,w/2,.35,.08,12))}
    strips(f,us.slice(1).map(u=>u-L/n/2),8.5,13.7);strips(f,us.slice(1).map(u=>u-L/n/2),14.9,18.5)
    for(let i=0;i<5;i++)for(const [y,h] of LOW)open2.push(...cross(back,(i+.5)*back.long/5,y,2,h,{cross:h>3?[.4,.74]:[.55]}))
    k.solid(box(a,-.6,b,4.6),-4,18.9,{openings:[...open,...open2]});hip(box(a,-.6,b,4.6),P(a,2),P(b,2),19.1,22.9,{gables:[1,1]})
    for(const g of [f,back])lines(g,[...BELTS.slice(g===f?1:0),[18.5,.5,.4]])
    for(const u of dorm)lucarne(...f.at(u,-.5),f.turn+90,19,{w:1.6,h:1.7,rows:[[.35,1.15]],wide:.8,crest:1.1,deep:2,n:1});for(const u of dorm)lucarne(...back.at(L-u,-.5),back.turn+90,19,{w:1.6,h:1.7,rows:[[.35,1.15]],wide:.8,crest:1.1,deep:2,n:1})
    const g=F(a,8.2,b,8.2),arcade=[],c=Math.round(L/4.4);for(let i=0;i<c;i++){const u=(i+.5)*L/c,w=L/c-1;arcade.push([g.at(u),1.05,'round',w,5.6,2.4,'stone']);loose(TRIM,PLAIN,()=>m.arch(g,u,1.05,6.65-w/2,w/2,.26,.1,10))}
    k.solid(box(a,4.4,b,8.2),-1,8,{openings:arcade,top:['#b3aa9a',CLOTH]});strips(g,Array.from({length:c+1},(_,i)=>Math.min(L-.3,Math.max(.3,i*L/c))),1.05,7.2);lines(g,[[7.2,.2,.14],[7.75,.35,.4]]);m.balustrade(g,0,L,8,{h:1,every:L/c,step:.36,ink:TRIM})
  }
  // The chapel wing in the west with its open arches, the king's wing in the east.
  k.using(story(['Chapel wing','Kapellenflügel'],['Built under Henry II, finished late in the 17th century.','Unter Heinrich II. gebaut, spät im 17. Jahrhundert vollendet.']),()=>{
    const f=F(-51.2,37,-51.2,11),b=F(-64,11,-64,37),e=F(-64,37,-51.2,37),open=[],us=[4.4,8.9,13.4,17.9,22.4]
    for(const u of us){for(const [y,h] of [[8.7,4.8],[15.2,3.6]]){open.push([f.at(u),y,'round',2.9,h,2.4,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-1.45,1.45,.3,.1,10))}open.push(...cross(f,u,2,2,4.2,{cross:[.38,.72],ink:'#c9b9a0'}));for(const [y,h] of ROWS)open.push(...cross(b,u,y,2.1,h-.4,{cross:[.4,.74]}))}
    for(const y of [9.5,15.8])open.push(...cross(e,6.4,y,2,3.4,{cross:[.5]}))
    k.solid(box(-64,11,-51.2,37),-2,20.9,{openings:open});for(const g of [f,b])for(const [y0,y1] of [[1.4,7],[8.4,13.7],[15,20]])strips(g,[2.1,6.65,11.15,15.65,20.15,24.6],y0,y1,{w:.6});for(const g of [f,b,e])lines(g,[...BELTS,[20.2,.7,.4]])
    hip([P(-64,8),P(-64,37),P(-51.2,37),P(-51.2,8)],P(-57.6,12),P(-57.6,30.8),20.9,31.2);for(const u of [9,18])lucarne(...f.at(u,-.3),f.turn+90,20.9,{w:3,h:3.2,rows:[[.7,2.1]],wide:1.6,crest:1.8,deep:4,fancy:false});for(const u of [6,13,20])lucarne(...b.at(u,-.3),b.turn+90,20.9,{w:2.6,h:3.2,rows:[[.7,2.1]],wide:1.4,crest:1.8,deep:4,fancy:false})
    stack(...P(-57.6,28.5),turn,28,34,{style:'plain',l:2.2});stack(...P(-60.5,34),turn+90,22,31,{style:'plain'});stack(...P(-57.6,15),turn,28,33.6,{style:'plain',l:2});stair(...P(-62.4,38.4),1.9,0,24.6,28.4,{windows:[[bear(200),5,11,17,21.6]],storeys:4,bearing:turn})
  })
  k.using(story(['King’s wing','Königsflügel'],['Francis I had his rooms here, with the open stair in the corner of the court.','Hier hatte Franz I. seine Räume, mit der offenen Treppe in der Ecke des Hofes.']),()=>{
    const f=F(55.6,9,55.6,32.6),b=F(67.4,32.6,67.4,9),e=F(55.6,32.6,67.4,32.6),open=[],us=[3.4,8,12.6,17.2,21.2]
    for(const u of us)for(const [y,h] of ROWS){open.push(...cross(f,u,y,2,h-.3,{cross:[.4,.74]}),...cross(b,u,y,2,h-.3,{cross:[.4,.74]}))}
    k.solid(box(55.6,8,67.4,32.6),-4,20.9,{openings:open});for(const g of [f,b])for(const [y0,y1] of [[1.4,7],[8.4,13.7],[15,20]])strips(g,[1.3,5.7,10.3,14.9,19.2,23],y0,y1);for(const g of [f,b,e])lines(g,[...BELTS,[20.2,.7,.4]])
    hip([P(55.6,6),P(55.6,32.6),P(67.4,32.6),P(67.4,6)],P(61.4,12),P(61.4,26.6),20.9,31,{})
    for(const u of [3.6,10.4,17.4])lucarne(...f.at(u,-.2),f.turn+90,20.9,{w:3,h:5,rows:[[.8,2.9]],wide:1.6,crest:3,deep:4});for(const u of [6,14])lucarne(...b.at(u,-.2),b.turn+90,20.9,{w:3,h:5,rows:[[.8,2.9]],wide:1.6,crest:3,deep:4})
    stack(...P(60.4,31.3),turn,20.5,36.6,{l:2.6,w:1.3});stack(...P(63.4,22),turn,24,34.4,{l:2});stack(...P(58,24.6),turn+90,22,33.4,{style:'plain'});stair(...P(66.2,31.4),1.9,0,25.2,29.4,{windows:[[bear(180),4,10,16,22.4]],storeys:4,bearing:turn})
  })
  // The open stairs in the corners of the court.
  for(const [u,v] of [[-48.8,8.4],[52.6,7.6]])k.using(story(['Open stair','Offene Treppe'],['An eight-sided tower with open arches; the stair winds behind them.','Ein achteckiger Turm mit offenen Bögen, hinter denen sich die Treppe windet.']),()=>{
    const [x,z]=P(u,v),r8=round(x,z,3.7,8,turn+22.5),open=[]
    for(const f of facesOf(r8)){for(const [y,h] of [[8.9,3.3],[13.1,3.3],[17.5,3.3],[21.7,2.9]]){open.push([f.at(f.long/2),y,'round',1.6,h,1.2,'dark']);loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,y,y+h-.8,.8,.2,.1));m.balustrade(f,f.long/2-.8,f.long/2+.8,y,{h:.85,every:9,step:.3,out:-.25,pier:.12,ink:TRIM})}open.push([f.at(f.long/2),1.2,'round',1.7,5.2,1.2,'dark']);strips(f,[.25,f.long-.25],8.2,25,{w:.36,out:.18});lines(f,[[7.4,.35,.35],[12.5,.25,.25],[16.8,.25,.25],[21.1,.25,.25],[25,.4,.4]])}
    k.solid(r8,-1,25.2,{openings:open});k.using({ink:TRIM,kind:PLAIN},()=>{for(let i=0;i<5;i++){const a=i/6*1.5708,b=(i+1)/6*1.5708;k.cone(x,z,3.6*Math.cos(a),3.6*Math.cos(b),25.4+2.6*Math.sin(a),25.4+2.6*Math.sin(b),20)}});loose(TRIM,PLAIN,()=>{k.cone(x,z,.7,.7,27.8,29.6,8);k.cone(x,z,.95,.95,29.6,29.85,8);k.cone(x,z,.7,.05,29.85,31.4,8)});for(const [a,c] of arc(x,z,3.7,turn+22.5,turn+382.5,8))o.pinnacle(a,25.4,c,1.6,.18)
  })
}

/** The low buildings around the court, with a terrace, and the way over the moat. */
function court(k,m,o){
  const {cross,strips,lines,rail}=o,{loose}=m,top=['#6a6660',CLOTH],H=8.4
  k.using(story(['Entrance court','Ehrenhof'],['Low buildings close the court towards the village. Their planned upper storeys were never built.','Niedrige Bauten schließen den Hof zum Dorf hin ab. Ihre geplanten Obergeschosse wurden nie gebaut.']),()=>{
    const bays=(f,us,own)=>us.flatMap(u=>cross(f,u,2.5,1.45,3.7,{cross:[.62],panes:4,ink:TRIM,...own})),even=(n,L)=>Array.from({length:n},(_,i)=>(i+.5)*L/n)
    const wall=(f,n,skip=()=>false)=>{const L=f.long,us=even(n,L).filter(u=>!skip(u));strips(f,Array.from({length:n+1},(_,i)=>i*L/n).filter(u=>u>.3&&u<L-.3&&!skip(u)),1.4,7.2,{w:.55});lines(f,[[.9,.25,.18],[7.2,.2,.14],[7.9,.5,.42]]);m.balustrade(f,0,L,H,{h:.95,every:3,step:.4,ink:TRIM});return bays(f,us)}
    const S=F(-53.5,92.1,60.4,88.7),N=F(56.6,75.4,-49,77.5),mid=S.long*.505,w1=F(-64.1,38.5,-63.4,83),w2=F(-49.2,77.5,-51,38.5),e1=F(68.8,80,68,34),e2=F(56.8,34,56.8,75.4)
    const gate=[[S.at(mid),.9,'round',2.9,5.2,3,'dark']],gate2=[[N.at(N.long-51.6),.9,'round',2.9,5.2,3,'dark']]
    k.solid([S.at(0),S.at(S.long),N.at(0),N.at(N.long)],-2,H,{openings:[...wall(S,19,u=>Math.abs(u-mid)<2.6),...gate,...wall(N,18,u=>Math.abs(u-N.long+51.6)<2.6),...gate2],top})
    k.solid([w1.at(0),P(-63.4,91),P(-49.2,91),w2.at(0),w2.at(w2.long)],-2,H-.01,{openings:[...wall(w1,8),...wall(w2,8)],top});k.solid([e2.at(0),e2.at(e2.long),P(56.8,88),P(69,88),e1.at(0),e1.at(e1.long)],-4,H-.01,{openings:[...wall(e1,8),...wall(e2,8)],top})
    // Sand and paving of the court.
    k.using({ink:'#d3c5a4',kind:CLOTH,loose:true},()=>k.lid(box(-51,8,57,78),1.06));k.using({ink:'#c2bcae',kind:PAVING,loose:true},()=>k.lid(box(.2,45,6.6,78),1.1))
    // The gate under a gable.
    loose(TRIM,PLAIN,()=>{for(const f of [[S,mid],[N,N.long-51.6]]){const [q,u]=f;m.arch(q,u,.9,4.65,1.45,.4,.22);for(const a of [-3.3,-2.3,2.3,3.3])m.block(q,u+a-.32,u+a+.32,.9,7.4,.3);m.block(q,u-3.9,u+3.9,7.4,8.5,.5)}});m.gable(S.part(mid-3.9,mid+3.9,.45),8.5,10.6,{thick:1})
    for(const [u,v,r,from] of [[-64,93,10.8,0],[71,89.7,10.6,1]]){
      const [x,z]=P(u,v),list=from?[40,75,110,150,185,220]:[320,285,250,205,170,135],flats=list.map(a=>[bear(a),2]),out=(f)=>{const [a,b]=f.at(f.long/2,.3),p=a+30,q=b+30,uu=p*.7705-q*.6374,vv=p*.6374+q*.7705;return from?uu>68.6||vv>89.3:uu<-63.6||vv>92.1}
      k.solid(drum(x,z,r,flats,40),-4,H+.02,{top,openings:list.flatMap(a=>{const f=side(x,z,r,bear(a),2);return cross(f,1,2.5,1.45,3.7,{cross:[.62],panes:4})})});loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [[.9,.25,.18],[7.2,.2,.14],[7.9,.5,.42]])k.cone(x,z,r+e*.6,r+e,y,y+h,48)});rail(round(x,z,r+.15,30),H,{h:.95,step:.4,keep:out})
      loose('#6b6862',PLAIN,()=>{for(let i=0;i<14;i++){const a=i/14*6.2832;k.beam([x,H+.05,z],[x+Math.sin(a)*r,H+.05,z-Math.cos(a)*r],.1,.06)}})
    }
    k.cone(...P(71,89.7),15,14.6,-5,.1,40)
    // The bridge from the garden to the keep, with steps on both sides.
    k.solid(box(-.5,-23,6.9,.5),-5,1);for(const g of [F(6.9,.5,6.9,-23),F(-.5,-23,-.5,.5)])m.balustrade(g,.3,g.long-3.5,1,{h:.95,every:3,step:.4,out:-.2,ink:TRIM});for(const [a,b] of [[-7,-.5],[6.9,13.4]])k.solid(box(a,-3.4,b,0),-5,.4)
  })
}

export const castle=surveyed({
  id:'chambord',name:['Château de Chambord','Schloss Chambord'],place:['France','Frankreich'],spot:[1.51718,47.6161],zero:77,survey:170,office:'fr',park:110,reach:150,themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf(BARE),
  level:[[box(-1.6,-15,8,.6),-2.4],[box(-50.5,8.3,56,77),1]],
  look:{loose:true,wall:['#d9ceb6',PLASTER],trim:'#e6dfcf',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its roofs. Fronts, dormers, chimneys and the lantern are drawn by hand after photographs, to about half a metre; the fronts to the side courts and some chimneys behind others are estimated, ornament is simplified. The lantern is missing in the survey; its height follows the 53 m that the castle gives. The inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen seiner Dächer. Fronten, Gauben, Kamine und die Laterne sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; die Fronten zu den Seitenhöfen und einige verdeckte Kamine sind geschätzt, der Schmuck ist vereinfacht. Die Laterne fehlt in der Vermessung, ihre Höhe folgt den 53 m, die das Schloss angibt. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with its moat and the French gardens, first laid out in 1734.','Das Schloss mit seinem Wassergraben und den französischen Gärten, die zuerst 1734 angelegt wurden.']]],
  table:[-6,-6,96,142],
  home:[[-18,14,-14],322,16,190],
  sights:[[['Front to the canal','Front zum Kanal'],[-30,12,-30],320,7,165],[['Entrance','Eingang'],[0,12,0],140,17,175],[['Roofs','Dächer'],[-14,32,-12],300,24,62],[['Great lantern','Große Laterne'],[-13,38,-15],20,8,44],[['Open stair','Offene Treppe'],[-62,13,8],112,6,27],[['From above','Von oben'],[-10,0,0],320,60,300]],
  story:[['Francis I was 25 and fresh from his victory in Italy when he had this house begun in the woods of the Sologne in 1519. It was meant for hunting and for show: only 73 days of his long reign are known on which he was here. Who drew the plan is not known; Leonardo da Vinci, who died nearby that same year, may have given ideas for the double stair.','Franz I. war 25 und kam von seinem Sieg in Italien, als er 1519 in den Wäldern der Sologne dieses Haus beginnen ließ. Es diente der Jagd und dem Staunen: Aus seiner langen Regierung sind nur 73 Tage bekannt, an denen er hier war. Wer den Plan zeichnete, ist nicht bekannt; Leonardo da Vinci, der im selben Jahr ganz in der Nähe starb, gab vielleicht Ideen für die doppelte Treppe.'],
    ['The king died in 1547 with the chapel unfinished. Louis XIV completed the wings and saw The Bourgeois Gentleman by Molière and Lully here in 1670. In the Second World War the castle sheltered treasures of the Louvre.','Als der König 1547 starb, war die Kapelle unvollendet. Ludwig XIV. ließ die Flügel fertigbauen und sah hier 1670 Der Bürger als Edelmann von Molière und Lully. Im Zweiten Weltkrieg barg das Schloss Schätze des Louvre.']],
  sources:[['Domaine national de Chambord','https://www.chambord.org/en/le-domaine/histoire-et-patrimoine/histoire-de-chambord'],['Domaine national de Chambord: the lanterns','https://cdn1.chambord.org/fr/wp-content/uploads/sites/2/2024/01/DP-lanternons-Chambord-2024.pdf'],['French Ministry of Culture','https://pop.culture.gouv.fr/notice/merimee/PA00098405']]
})
