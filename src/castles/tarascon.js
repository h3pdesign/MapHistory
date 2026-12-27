import {surveyed} from './survey.js'
import {face,facesOf,mason,side} from './facade.js'
import {blend,clearOf,round,shade,valois} from './valois.js'
import {area,ASHLAR,CLOTH,DARK,frame,grow,IRON,LEAVES,PAVING,PLAIN,rect,RUBBLE,TILES,within,WOOD} from './kit.js'
import {chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 lies 10 m above the sea: the street before the castle.
// The Rhône lies at -6, the ditch at -5, the inner and the lower court at 7, the roof terrace at 32.
const STONE='#e9e0c9',PALE='#eee7d5',TRIM='#e6dcc2',DAMP='#aaa496',TOP='#cfc7b4',ROOF='#c6beac',ROCK=['#bdb39d','#aba28f','#8f887a'],IRONS='#4d4640',RED='#8d3a35',VOID='#2c2822'
const BARE=[[[-60,30],[-43,-10],[-46,-40],[-38,-56],[-26,-60],[-14,-104],[-14,-116],[16,-126],[44,-126],[44,-96],[31,-30],[24,-5],[17,9],[2,20],[-40,20]]]
const NOTREES=[...BARE,[[-60,-20],[-44,-60],[-24,-100],[-14,-104],[-26,-50],[-40,-30],[-40,20],[-52,40],[-70,40]],[[28,-52],[50,-52],[46,-20],[30,6],[14,22],[-14,30],[-40,22],[2,14],[22,-8]],[[-20,-120],[-20,-160],[60,-160],[46,-96],[30,-96],[-6,-100]]]
const RIVER=[[-9.7,-114],[-4.8,-118.7],[-14.7,-150.6],[-30.8,-182.8],[-61.4,-267.4],[-80,-340.8],[-88.3,-407.1],[-101.5,-511.9],[-125,-635.7],[-162.4,-780],[-334.5,-780],[-308.4,-701],[-284,-603],[-258.6,-475.7],[-257.3,-399],[-236.6,-291.4],[-237.9,-203.8],[-224.3,-107.7],[-224.8,83],[-220.2,156],[-233.9,270],[-262,650],[-117.5,649.7],[-103.3,520],[-80,301],[-74.4,130.6],[-60.6,101],[-48.6,45],[-51.3,22],[-46.1,2.7],[-41.5,-10],[-42,-30],[-40.5,-46],[-34,-53],[-26.5,-55],[-19.7,-70],[-12.6,-104]]
const MOAT=[[-40.9,15.4],[-4.3,18.2],[3.4,16.5],[11.1,12.4],[16.9,7.3],[23.4,-6.4],[28.3,-20.7],[30.5,-30.4],[44.6,-94.1],[44.8,-115.7],[41,-121],[36,-112],[33,-98],[31,-88],[18,-87],[17,-60],[12,-40],[0,-28],[2,-10],[-6,0],[-24,3],[-37,3]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r,left=p=>Object.assign([...p],{left:true}),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
/** Points of a circle from one bearing to a smaller one, so that a ring with it runs against the clock. */
const bow=(x,z,r,a,b,step=11)=>{const n=Math.round(Math.abs(a-b)/step);return Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)/57.2958;return [x+Math.sin(t)*r,z-Math.cos(t)*r]})}

// The two round towers towards the town: middle and radius of the shaft.
const SE=[-2.5,-5,5.75],NE=[6.5,-33,5.85],OUT=.9,WALK=32
// Outline of the crown of the high castle, against the clock from the river front.
const RIM=[[-31.3,-34.8],[-39.2,-8],[-37,-2],[-24.8,0],[-23,-3.9],[-8,-1],...bow(SE[0],SE[1],SE[2]+OUT,213,122),[1.3,-12.6],[4.7,-26.6],...bow(NE[0],NE[1],NE[2]+OUT,165,-68),[-8.4,-35],[-9.3,-38.4],[-20,-41.1],[-24.6,-42.6]]
const TOWER=[[-34,-49.8],[-38.4,-37],[-28.2,-33.9],[-23.8,-46.9]]
const COURT=[[-25.3,-40.8],[-27,-33.4],[-19.2,-30.3],[-24.2,-12.7],[-14.3,-10.5],[-7,-28],[-14,-30.3],[-19.8,-34],[-18.6,-38]]

function more(k,ground,p,data){
  // The ditch is dry grass today, so its outline is not painted as water.
  data.around.areas=data.around.areas.filter(([kind,[r]])=>!(kind===1&&within(r,22,-18)))
  k.using({ink:STONE,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:'#b9afa0',metal:IRONS}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:TOP}),t=tools(k,m,o)
    high(k,m,o,t);court(k,m,o,t);lower(k,m,o,t,ground);around(k,m,ground,p,t)
  })
}

function tools(k,m,o){
  const {loose,block}=m,spot=(f,u,out,y)=>at(f.at(u,out),y)
  /** A crown on long corbels along a path or ring, whose line is the outer edge. y: the walk. */
  function crown(path,y,{closed=true,out=OUT,high=2.1,every=.82,breast=1,tall=1,merlon=1.75,gap=.95,thick=.42,from,to,loops=true}={}){
    const o_={closed};path=closed?pos(path):left(path);const total=k.lengthOf(path,closed),a=from??0,b=to??total,n=Math.round((b-a)/every),e=(b-a)/n
    for(let i=0;i<n;i++){const c=a+(i+.5)*e;for(let j=0;j<4;j++)k.band(path,c-.19,c+.19,-out-.05,-out*(1-(j+1)/4)-.02,y-high+j*high/4-.3,y-high+(j+1)*high/4-.29,o_)}
    k.band(path,a,b,-out-.1,0,y-.3,y+.05,o_)
    k.using({ink:TOP},()=>k.parapet(path,y,{closed,thick,breast,high:tall,merlon,gap,loops,from:a,to:b}))
    loose('#5f574a',DARK,()=>k.band(path,a,b,-out-.05,-out+.09,y-high*.55,y-.3,o_));loose(TRIM,PLAIN,()=>{k.band(path,a,b,-out-.05,-out+.12,y-high-.42,y-high-.26,o_);k.band(path,a,b,-.05,.07,y+.86,y+.98,o_)})
    // Stone spouts for the rain
    loose('#a59c8a',PLAIN,()=>{for(let s=a+5;s<b-3;s+=11)k.band(path,s-.14,s+.14,-.1,1,y+.1,y+.4,o_)})
  }
  /** A window behind a cage of iron, with a moulding above. */
  function cage(f,u,y,w,h,{hood=w>1.6,deep=.55}={}){
    loose(IRONS,IRON,()=>{const a=u-w/2-.18,b=u+w/2+.18,c=y-.18,d=y+h+.18,n=Math.max(3,Math.round((b-a)/.42)),q=Math.max(3,Math.round((d-c)/.42)),b_=.075
      for(let i=0;i<=n;i++)k.beam(spot(f,a+(b-a)*i/n,.2,c),spot(f,a+(b-a)*i/n,.2,d),b_);for(let i=0;i<=q;i++)k.beam(spot(f,a,.2,c+(d-c)*i/q),spot(f,b,.2,c+(d-c)*i/q),b_)
      for(const e of [a,b])for(const g of [c,d])k.beam(spot(f,e,-.02,g),spot(f,e,.2,g),b_)})
    if(hood)label(f,u,y,w,h);return [[f.at(u),y,'rect',w,h,deep,'dark']]
  }
  /** The drip stone over a window, on two small heads. */
  const label=(f,u,y,w,h)=>loose(TRIM,PLAIN,()=>{const a=u-w/2-.42,b=u+w/2+.42;block(f,a,b,y+h+.3,y+h+.5,.26);for(const e of [a,b-.24]){block(f,e,e+.24,y+h-.05,y+h+.32,.2);block(f,e-.05,e+.29,y+h-.32,y+h-.02,.34)}})
  const cross=(f,u,y,w,h,own={})=>{label(f,u,y,w,h);return o.cross(f,u,y,w,h,{n:w>1?2:1,cross:h>1.6?[.6]:[],rim:.16,post:.15,panes:h>1.6?3:2,deep:.45,...own})}
  const hole=(f,u,y,w=.5,h=.9)=>{loose(TRIM,PLAIN,()=>{block(f,u-w/2-.1,u-w/2,y,y+h,.04);block(f,u+w/2,u+w/2+.1,y,y+h,.04)});return [[f.at(u),y,'rect',w,h,.5,'dark']]}
  /** A round body with flat places for windows [bearing, width], against the clock. */
  const drum=([x,z,r],flats,n=44)=>{const near=(a,b)=>Math.abs(((a-b)%360+540)%360-180),half=w=>Math.asin(w/2/r)*57.2958,all=Array.from({length:n},(_,i)=>i*360/n).filter(a=>!flats.some(([b,w])=>near(a,b)<half(w)+1.5));for(const [b,w] of flats)all.push((b-half(w)+360)%360,(b+half(w)+360)%360);return all.sort((a,b)=>b-a).map(a=>[x+Math.sin(a/57.2958)*r,z-Math.cos(a/57.2958)*r])}
  return {spot,crown,cage,label,cross,hole,drum}
}

function high(k,m,o,t){
  const {loose,block}=m,{crown,cage,cross,hole,drum,spot}=t
  const wall=grow([[-30.5,-37.5],...RIM.slice(1,6),[-4,-1],[0,-6],[1.3,-12.6],[4.7,-26.6],[6,-31],[-.6,-31.6],[-8.4,-35],[-9.3,-38.4],[-20,-41.1],[-26.2,-43.8]],-OUT)
  k.using(story(['High castle','Oberburg'],['A closed block of pale stone around a narrow court. Louis II of Anjou and Yolande of Aragon began it in the autumn of 1400; the side on the Rhône was finished in 1411. Louis III added the wing on the town side between 1429 and 1434.','Ein geschlossener Block aus hellem Stein um einen engen Hof. Ludwig II. von Anjou und Jolande von Aragon begannen ihn im Herbst 1400, die Seite an der Rhone war 1411 fertig. Ludwig III. fügte zwischen 1429 und 1434 den Flügel zur Stadt hinzu.']),()=>{
    const W=face(wall[0],wall[1]),S1=face(wall[2],wall[3]),S2=face(wall[4],wall[5]),E=face(wall[8],wall[9]),N=face(wall[11],wall[12]),B=face(wall[13],wall[14]),C=face(wall[14],wall[15]),e0=1.4,w0=W.long-27.2
    const list=[
      ...[6.2,18.2,24.6].flatMap(u=>[...cross(W,w0+u,23.1,1.9,2.8),...cross(W,w0+u+(u>20?.3:0),17.4,1.9,2.7)]),...[6.3,12.3,18.4].flatMap(u=>cage(W,w0+u,12,2,2.7)),...hole(W,w0+24.4,13.6,.7,1.4),
      ...hole(S1,5,22.4,1.1,1.9),...hole(S1,9.6,10,.4,1),...cage(S2,8,23.8,1.3,1.8,{hood:false}),
      ...cage(E,e0+5.1,25.4,.9,1.2,{hood:false}),...cage(E,e0+9.7,25,.9,1.2,{hood:false}),...cage(E,e0+6,19.8,1.8,2),...cage(E,e0+11.3,19.4,1.8,2.1),...cage(E,e0+3,13.4,1.7,2.4),...cross(E,e0+8.8,13.3,1.4,2.3),...cage(E,e0+6.8,7.4,1.3,1.7,{hood:false}),...cage(E,e0+10.7,7.3,1.3,1.7,{hood:false}),...hole(E,e0+.7,10.6,.6,.8),
      ...cage(N,1.4,23.8,1.1,1.5,{hood:false}),...cage(N,5.4,24.7,1.1,1.5,{hood:false}),...cage(N,6.7,18,1.2,1.7,{hood:false}),...cage(N,1.2,17.4,1.1,1.5,{hood:false}),...cage(N,5.2,10.8,1.1,1.5,{hood:false}),...cage(N,5.2,3.4,1.1,1.5,{hood:false}),
      ...cage(B,2.2,28,.9,1,{hood:false}),...cage(B,2.2,25,1,1.3,{hood:false}),...cage(B,7,21.4,1,1.3,{hood:false}),...cage(B,5,14.8,1.2,1.7,{hood:false}),...cage(B,8.6,10,1.2,1.7,{hood:false}),[B.at(5.2),6.9,'segment',1.35,2.2,.8,'door'],
      ...hole(C,1.6,27.6,.8,1),...hole(C,2.6,24.6,.8,1),...hole(C,1.4,20.6,.8,1.2)]
    // Fronts to the court, written from left to right as seen from inside
    const c=COURT,cw=face(c[3],c[2]),cs=face(c[4],c[3]),ce=face(c[5],c[4]),cn=face(c[6],c[5]),yard=[...courtWindows(k,m,o,t,cw,cs,ce,cn)]
    k.solid(wall,-7,WALK-.2,{holes:[COURT],openings:list,yard,top:[ROOF,CLOTH],under:false})
    // Latrines on the river front: a flat buttress in two steps with an arched niche
    k.box(W.frame(w0+27,.6),1.9,1.3,8,23.4);k.box(W.frame(w0+27,1),2.3,2,-2,17.6);loose(VOID,DARK,()=>k.polygon([[-.6,0],[.6,0],[.6,2],[.3,2.6],[0,2.75],[-.3,2.6],[-.6,2]].map(([a,b])=>spot(W,w0+27+a,2.03,10+b))))
    loose('#5f574a',DARK,()=>{for(const [f,us] of [[S1,[2.4,5.4,8.2,10]],[S2,[1.8,3.6,5,6.6,9,11.5]]])us.forEach((u,i)=>{for(const y of [27.6,24.2+chance(u,i)*1.6])block(f,u-.14,u+.14,y,y+.25,.02)})})
    k.using({ink:DAMP},()=>{const f=S2;loose(DAMP,ASHLAR,()=>{block(f,-.5,f.long,-6,1.9,.5,-.1,1.1);block(S1,0,S1.long+.4,-6,1,.35,-.1,.9);block(E,1,E.long-1,-6,-2.4,.4,-.1,.8)})})
    k.using({ink:ROOF,kind:CLOTH},()=>k.lid(RIM,WALK-.1,[COURT]));crown(RIM,WALK,{closed:false})
    for(const [r,flats,wins] of [[SE,[[118,2.8],[175,1.6],[128,1.2]],[[118,(f,u)=>cage(f,u,23.4,2.1,2.6)],[175,(f,u)=>hole(f,u,24.2,.8,1.3)],[128,(f,u)=>[...hole(f,u,14.8,.5,1.2),...hole(f,u,10.4,.6,1)]]]],[NE,[[92,2.6],[35,2]],[[92,(f,u)=>[...cross(f,u,27.4,.9,1.2),...cross(f,u,21.6,1.8,2.4),...cross(f,u,15.4,.9,1.3)]],[35,(f,u)=>cage(f,u,8,1.5,2)]]]]){
      const list=wins.flatMap(([b,draw])=>draw(side(r[0],r[1],r[2]*Math.cos(Math.asin(1.2/r[2])),b,2.4),1.2))
      k.solid(drum(r,flats),2.8,WALK-.2,{openings:list,top:[ROOF,CLOTH],under:false})
      k.using({ink:DAMP},()=>k.solid(round(r[0],r[1],r[2]+.04,40),-7,2.8,{out:1.25,under:false}))
    }
    loose('#6c6455',PLAIN,()=>k.cone(SE[0],SE[1],SE[2]+.12,SE[2]+.02,22.6,22.85,44));loose('#5f574a',DARK,()=>{for(const [b,y] of [[140,26.2],[150,27],[163,26.4],[186,27.2],[195,25.4],[150,22],[108,19.6],[200,23.6]]){const f=side(...SE,b,1);block(f,.36,.64,y,y+.26,.03)}})
  })
  k.using(story(['River tower','Turm am Fluss'],['The square tower stands on the rock at the water. Its crown rises above the terrace.','Der viereckige Turm steht auf dem Fels am Wasser. Sein Zinnenkranz überragt die Terrasse.']),()=>{
    const r=grow(TOWER,-OUT),[w,s,e,n]=facesOf(r);void s
    k.solid(r,-2,34-.2,{openings:[...cross(w,w.long*.52,23.2,1.8,2.6),...cage(w,w.long*.52,16.8,1.8,2.8),...hole(w,w.long*.55,13.4,.5,1),...cross(n,n.long*.36,23.4,1.9,2.6),...cross(n,n.long*.36,17.2,1.9,2.6),...hole(n,n.long*.34,9.2,.4,1.1),...hole(n,n.long*.24,4.2,.7,1.1),...hole(e,1.6,12.4,.8,1)],top:[ROOF,CLOTH],under:false})
    crown(TOWER,34)
  })
  k.using(story(['Roof terrace','Dachterrasse'],['One level terrace of stone covers all wings and towers. Merlons on long corbels run around it without a break.','Eine durchgehende, ebene Terrasse aus Stein deckt alle Flügel und Türme. Zinnen auf langen Kragsteinen laufen ohne Lücke um sie herum.']),()=>{
    for(const [x,z,r,h] of [[-20.9,-9.3,1.9,3],[1.9,-29.6,1.75,3],[-27.3,-31.6,1.7,3]]){k.solid(round(x,z,r,24),WALK-.4,WALK+h,{top:[TOP,CLOTH]});loose(TOP,PLAIN,()=>k.cone(x,z,r+.14,r+.14,WALK+h-.16,WALK+h+.06,24));const f=side(x,z,r,x<-24?150:x<0?20:210,1.4);loose(RED,WOOD,()=>block(f,.3,1.1,WALK,WALK+1.9,.05))}
    for(const [x,z,a,l] of [[-31,-11.6,17,1.7],[-6,-28.6,20,1.2],[-16.4,-36.6,25,1.4],[-28.6,-42,20,1.2],[-10.4,-31.6,20,1]]){const y=z<-41?34:WALK;k.box(frame(x,z,a),l,1,y-.4,y+2.7);loose(TOP,PLAIN,()=>{k.box(frame(x,z,a),l+.35,1.35,y+2.6,y+2.85);k.box(frame(x,z,a),l,1,y+2.8,y+3.1)})}
    // A low wall towards the court, with merlons around the narrow northern part
    const edge=pos(COURT),n=k.lengthOf(edge);k.using({ink:TOP},()=>k.band(edge,0,n,.01,.42,WALK-.4,WALK+.85));for(const f of [face([-18.4,-37.7],[-25.2,-40.5]),face([-19.6,-33.8],[-18.4,-37.7])])k.using({ink:TOP},()=>{for(let u=.3;u<f.long-1.4;u+=2.3)k.box(f.frame(u+.7,.2),1.4,.4,WALK+.8,WALK+1.8)})
  })
}

/** Fronts of the inner court: west, south, east and north. */
function courtWindows(k,m,o,t,cw,cs,ce,cn){
  const {loose,block}=m,{cross,hole}=t,rows=[[11.6,2.5],[17,2.6],[22.6,2.2]],q=[]
  const E=u=>ce.long-u // ce runs from the north to the south as seen from the court
  void E
  // The front to the river side is plain, with one large window in every storey
  for(const u of [4,11.5])for(const [y,h] of rows)q.push(...cross(cw,u,y,1.7,h))
  q.push([cw.at(15.4),7.1,'segment',1.3,2.3,.8,'door'],[cw.at(7.6),7.1,'round',2,3.2,1,'dark'])
  // East: the wing of Louis III with its deep arch, the porch and the stair tower
  q.push([ce.at(3.1),7.4,'round',5,4,2.4,'stone'],[ce.at(10.6),7.1,'round',3.4,4.4,2.6,'stone'],[ce.at(17),9,'pointed',1.6,3.6,1.4,'door'])
  for(const [y,h] of rows){q.push(...cross(ce,3.1,y+.8,1.9,h));q.push(...cross(ce,10.6,y+1.2,1.8,h))}
  q.push(...hole(ce,5.6,12.4,.7,2),[ce.at(17.1),23.6,'pointed',1.7,5,.6,'pane'],...cross(ce,17.1,17,1.3,2.2))
  // South: the chapel of the singers under a wide arch
  q.push([cs.at(5.2),7.1,'segment',1.7,2.1,1.2,'dark'],[cs.at(5.4),9.9,'round',4.6,3,2.2,'stone'],...cross(cs,5.6,15.4,1.5,2.2),...cross(cs,4.6,19.6,.8,1.7),...cross(cs,3.6,23.6,1.4,2),...hole(cs,8.6,18.8,.7,1),...hole(cs,8.6,24.6,.7,1),...hole(cs,8.6,14.2,.6,1.2))
  q.push(...cross(cn,4,13,1,1.6),...cross(cn,4,18.4,1,1.6),...cross(cn,4,24,1,1.4),[cn.at(3.2),7.1,'segment',1.2,2.2,.8,'door'])
  return q
}
function court(k,m,o,t){
  const {loose,block}=m,{spot}=t,c=COURT,ce=face(c[5],c[4]),cs=face(c[4],c[3]),cw=face(c[3],c[2])
  k.using({ink:'#cfc5ae',kind:PAVING},()=>k.lid(COURT,7))
  k.using(story(['Court of honour','Ehrenhof'],['The high front of the inner court faces the town wing. A porch with tracery, a many-sided stair tower with open windows and the arch of the singers’ chapel, planned in 1448 and 1449, are late Gothic work.','Die hohe Hoffront gehört zum Stadtflügel. Eine Vorhalle mit Maßwerk, ein vieleckiger Treppenturm mit offenen Fenstern und der Bogen der Sängerkapelle, die 1448 und 1449 geplant wurde, sind Werke der Spätgotik.']),()=>{
    // Buttress between the arch and the porch
    m.buttress(ce,7.2,1.7,6.5,15.6,{out:1.7,low:1.8,cap:1.4});m.buttress(ce,7.2,1.5,15,22,{out:1,low:1.05,cap:1});m.buttress(ce,7.2,1.3,21.6,28,{out:.6,low:.6,cap:1})
    loose(TRIM,PLAIN,()=>{
      m.arch(ce,3.1,7.4,8.9,2.55,.4,.18,14);m.arch(ce,10.6,7.1,9.8,1.75,.3,.3,12);m.arch(ce,10.6,7.1,9.8,2.1,.22,.42,12);block(ce,8.2,13.2,12.4,12.75,.6);block(ce,8.2,13.2,12.75,12.95,.4)
      // Hanging points of tracery in the arch of the porch
      for(let i=1;i<8;i++){const a=i/8*Math.PI;k.cone(...ce.at(10.6-Math.cos(a)*1.6,.2),.02,.13,9.8+Math.sin(a)*1.6-.34,9.8+Math.sin(a)*1.6,5)}
      // The chapel door under a pointed gable with a flower
      for(const [r,w] of [[.95,.2],[1.25,.16]]){for(const d of [-1,1]){block(ce,17+d*r-w/2,17+d*r+w/2,8.8,11.4,.1+r*.12);k.beam(spot(ce,17+d*r,.2,11.4),spot(ce,17+d*r*.62,.2,12.7),w,.2);k.beam(spot(ce,17+d*r*.62,.2,12.7),spot(ce,17,.2,13.5+r*.4),w,.2)}}
      k.cone(...ce.at(17,.2),.12,.04,13.8,16,5);k.cone(...ce.at(17,.2),.1,.32,15,15.5,6);k.cone(...ce.at(17,.2),.32,.05,15.5,16,6)
      block(ce,0,8,16.2,16.4,.12);block(ce,15.8,ce.long,16.2,16.4,.12);block(ce,0,ce.long,21.6,21.8,.12)
      // Balustrade of narrow arches before the chapel of the singers
      m.arch(cs,5.4,9.9,10.6,2.35,.3,.2,14);block(cs,2.6,8.2,9.6,9.9,.35);block(cs,3,8,11.5,11.75,.3)
      for(let i=0;i<=12;i++){const u=3.05+i*.41;block(cs,u-.05,u+.05,9.9,11.5,.22,.08);if(i<12)m.arch(cs.part(0,cs.long,.1),u+.205,11.2,11.2,.17,.05,.08,4)}
      block(cs,2.4,cs.long,9.1,9.35,.25)
    })
    // The landing before the chapel, and the steps in the corner
    k.solid(pos([cs.at(8.2),cs.at(9.9),cs.at(9.9,1.6),cs.at(8.2,1.6)]),6.5,9.3,{top:['#cfc5ae',PAVING]});for(let i=0;i<7;i++)k.solid(pos([cs.at(8.2),cs.at(9.9),cs.at(9.9,1.6+(i+1)*.42),cs.at(8.2,1.6+(i+1)*.42)]),6.5,9-i*.32)
    // Stair tower: eight sides, a window on each landing
    const [x,z]=ce.at(14.3,.15),r=1.72,T=round(x,z,r,8,ce.turn+22.5-90),list=[]
    for(const f of facesOf(T)){const a=f.n[0]*ce.n[0]+f.n[1]*ce.n[1];if(a<.1)continue;for(let i=0;i<8;i++)list.push([f.at(f.long/2),13.5+i*2.5+(a<.8?.4:0),'rect',.72,1.6,.9,'dark'])}
    k.using({ink:TRIM},()=>{k.solid(T,11.6,35,{openings:list,top:[TOP,CLOTH]});loose(TRIM,PLAIN,()=>{for(const [a,b] of T){const d=1.04;k.cone(x+(a-x)*d,z+(b-z)*d,.13,.13,12,34.6,5)}for(let i=0;i<8;i++)k.solid(round(x,z,r+.1,8,ce.turn-67.5),15.45+i*2.5,15.6+i*2.5);k.solid(round(x,z,r+.24,8,ce.turn-67.5),12.7,13.1);k.cone(x,z,r+.16,r+.16,34.8,35.1,16)})})
    k.using({ink:TRIM},()=>{const f=ce.part(12.9,15.7,1.7);k.box(ce.frame(14.3,.7),2.8,2,6.5,12.4);loose(VOID,DARK,()=>k.polygon([[-.7,0],[.7,0],[.7,1.6],[.5,2.1],[0,2.4],[-.5,2.1],[-.7,1.6]].map(([a,b])=>spot(f,1.4+a,.03,7.9+b))));loose(PALE,PLAIN,()=>{m.arch(f,1.4,7.9,9.6,.78,.2,.12,10);block(f,0,2.8,10.5,10.75,.16);block(f,0,2.8,12.2,12.5,.2);for(let i=0;i<4;i++){const u=.4+i*.67;m.arch(f,u,10.8,11.3,.24,.07,.06,6);m.arch(f,u,11.75,11.75,.2,.06,.06,6,0,360)}})})
    k.box(cw.frame(cw.long-3.4,.5),1.6,1,6.5,14)
  })
}

function lower(k,m,o,t,ground){
  const {loose,block}=m,{crown,cage,cross,hole,spot}=t,small={every:.78,high:1.6,out:.75,breast:.95,tall:.9,merlon:1.45,gap:.8}
  // The gate between the round tower and its neighbour
  k.using(story(['Gate and bridge','Tor und Brücke'],['A drawbridge of wood once led to the gate; long slots above it held its beams. The stone bridge over the ditch replaced it in the 17th century.','Zum Tor führte einst eine hölzerne Zugbrücke, in den langen Schlitzen darüber lagen ihre Balken. Die steinerne Brücke über den Graben ersetzte sie im 17. Jahrhundert.']),()=>{
    const a=[11.8,-37],b=[9.5,-43.8],f=face([12,-37.4],[10.2,-43.6]),L=f.long,q=pos([f.at(-.6),f.at(L+.4),f.at(L+.4,-2.4),f.at(-.6,-2.4)]);void a,b
    k.solid(q,-6,13.8,{openings:[[f.at(3),1.1,'round',2.3,3,2,'dark'],[f.at(5.15),1.1,'pointed',.75,1.8,.8,'door'],...cage(f,3,8.6,.9,1.3,{hood:false}),[face(f.at(L,-2.4),f.at(0,-2.4)).at(3.2),1.1,'segment',2.6,4.4,1,'dark'],[face(f.at(L,-2.4),f.at(0,-2.4)).at(3.2),8.4,'round',.9,2,.8,'pane']],top:[ROOF,PAVING],under:false})
    loose(VOID,DARK,()=>{for(const u of [1.5,4.5,5.6])block(f,u-.1,u+.1,4.8,9.6,.02)});loose(TRIM,PLAIN,()=>{m.arch(f,3,1.1,2.95,1.2,.22,.08,10);block(f,2.3,3.7,6.6,8,.1);block(f,2.2,3.8,8,8.2,.18);block(f,2.2,3.8,10.3,10.5,.2);block(f,1.3,5.8,4.6,4.75,.1)})
    loose(RED,WOOD,()=>k.polygon([[-1.1,0],[1.1,0],[1.1,1.9],[.8,2.6],[0,2.95],[-.8,2.6],[-1.1,1.9]].map(([u,y])=>spot(f,3+u,-.9,1.12+y))))
    crown([f.at(-.4,.8),f.at(L+.6,.8)],14,{closed:false,...small,out:.8})
    // The bridge: three arches that climb a little to the gate
    const g=face([32.6,-31.9],[11,-41.4]),w=1.9,y=u=>.35+.75*u/g.long,arcs=[[4.6,2],[10.6,2.3],[16.8,2.3]],n=8,prof=[];const under=u=>{for(const [c,r] of arcs)if(Math.abs(u-c)<r)return -3.1+r*.98*Math.sqrt(Math.max(0,1-((u-c)/r)**2));return -7}
    for(const [c,r] of arcs)for(let i=0;i<=n;i++)prof.push(c-r*Math.cos(i/n*Math.PI));const us=[0,...prof,g.long]
    for(let i=0;i<us.length-1;i++){const a_=us[i],b_=us[i+1];if(b_-a_<.01)continue;const mid=(a_+b_)/2,inside=arcs.some(([c,r])=>Math.abs(mid-c)<r),lo=u=>inside?under(Math.min(Math.max(u,arcs.find(([c,r])=>Math.abs(mid-c)<r)[0]-arcs.find(([c,r])=>Math.abs(mid-c)<r)[1]+1e-3),arcs.find(([c,r])=>Math.abs(mid-c)<r)[0]+arcs.find(([c,r])=>Math.abs(mid-c)<r)[1]-1e-3)):-7
      const L0=lo(a_),L1=lo(b_),P=(u,o,h)=>spot(g,u,o,h);k.quad(P(a_,w,L0),P(b_,w,L1),P(b_,w,y(b_)),P(a_,w,y(a_)));k.quad(P(b_,-w,L1),P(a_,-w,L0),P(a_,-w,y(a_)),P(b_,-w,y(b_)));if(inside)k.quad(P(b_,w,L1),P(a_,w,L0),P(a_,-w,L0),P(b_,-w,L1));k.using({ink:'#cfc5ae',kind:PAVING},()=>k.quad(P(a_,w,y(a_)),P(b_,w,y(b_)),P(b_,-w,y(b_)),P(a_,-w,y(a_))))}
    for(const [c,r] of arcs)for(const s of [-1,1]){const P=[[w,-7],[-w,-7],[-w,-3.1],[w,-3.1]].map(([o_,h])=>spot(g,c+s*r,o_,h));s<0?k.quad(P[1],P[0],P[3],P[2]):k.quad(...P)}
    for(const s of [-1,1])k.beam(spot(g,0,s*(w-.2),1),spot(g,g.long,s*(w-.2),1.75),.4,.95)
  })
  k.using(story(['Lower court','Unterer Hof'],['Towers and a wall-walk protect the outer court. Marks of bullets on its north wall come from a siege in June 1652. Today there is a garden.','Türme und ein Wehrgang schützen den äußeren Hof. Kugelspuren an seiner Nordmauer stammen von einer Belagerung im Juni 1652. Heute liegt hier ein Garten.']),()=>{
    // Three square towers: crown outline, against the clock from the north-west corner
    const T1=[[12.6,-53.2],[8.9,-44.2],[14.4,-42.4],[17.6,-51.8]],T2=[[13,-75],[13,-64.6],[20,-64.4],[20,-74.8]],T3=[[11.4,-98.8],[12,-88.6],[19.6,-88.2],[19,-99]],bod=(r,d=.8)=>{const [a,b,c,e]=r,g=grow(r,-d);return [mix(a,g[0],1),mix(b,g[1],1),g[2],g[3]]}
    for(const [r,wins] of [[T1,(s,e,n)=>[...cage(e,e.long*.52,14,1.2,1.7),...cage(e,e.long*.52,7.6,1.2,1.7),...hole(n,3,12,.4,1)]],[T2,(s,e,n)=>[...cage(e,e.long*.56,14.6,1.1,1.7),...cage(e,e.long*.56,7.8,1.1,1.7),...hole(s,3,12,.4,1)]],[T3,(s,e,n)=>[...cage(e,e.long*.5,14.8,1.3,1.8),...cage(e,e.long*.5,8,1.3,1.8),...hole(s,2.6,14,.6,1.6)]]]){
      const b=bod(r),[,s,e,n]=facesOf(b);k.solid(b,2.6,19.8,{openings:wins(s,e,n),top:[ROOF,CLOTH],under:false});k.using({ink:DAMP},()=>k.solid(grow(b,.04),-7,2.6,{out:1.1,under:false}));crown(r,20,{...small,high:1.9,out:.8})
    }
    // Stair turret with a pointed cap, and the open arch at the back of the northern tower
    k.solid(round(8.8,-46.4,1.35,16),-1,22.4,{openings:[[250,6,'slit',.16,1.2,.4],[250,12,'slit',.16,1.2,.4],[250,18,'slit',.16,1.2,.4]]});k.using({ink:'#a9a08e',kind:PLAIN},()=>k.cone(8.8,-46.4,1.7,.05,22.4,24.6,8));k.box(frame(9.8,-49,20),6,2.4,-1,14)
    const back=face([11.6,-98.2],[12.4,-89.2]);loose(VOID,DARK,()=>{const f=face(back.at(0),back.at(back.long));k.polygon([[-2.2,0],[2.2,0],[2.2,7.6],[1.6,9.2],[0,10],[-1.6,9.2],[-2.2,7.6]].map(([a,b])=>spot(f,f.long*.5+a,.85,7+b)))})
    // Curtain walls between them with a walk
    for(const [a,b,us] of [[[16.2,-52.6],[16.4,-65],[4.2,9.2]],[[16.4,-74.4],[16.8,-88.8],[4.4,9.8]]]){const f=face(a,b),r=pos([f.at(-.6),f.at(f.long+.6),f.at(f.long+.6,-3),f.at(-.6,-3)]);k.solid(r,-7,13.8,{openings:us.flatMap(u=>cage(f,u,7.6,1.1,1.5)),top:[ROOF,PAVING],under:false});crown([f.at(-.4,.75),f.at(f.long+.4,.75)],14,{closed:false,...small})}
    // The bare north wall
    const nw=face([11.8,-98.3],[-9.6,-98.6]);k.using({ink:PALE,kind:RUBBLE},()=>{k.solid(pos([nw.at(-.4),nw.at(nw.long),nw.at(nw.long,-2.1),nw.at(-.4,-2.1)]),-3,13.6,{openings:[[nw.at(9.4),6.4,'rect',.6,1.9,.6,'dark'],[nw.at(16.6),7.4,'rect',.5,.9,.6,'dark']],top:[TOP,PAVING],under:false})});loose('#7a7263',DARK,()=>{for(let i=0;i<34;i++){const u=2+17*(.5+.5*chance(i,3)),y=4+7*(.5+.5*chance(i,9));block(nw,u,u+.11,y,y+.11,.02)}})
  })
  k.using(story(['House in the lower court','Haus im unteren Hof'],['A long low house under a flat roof leans against the river wall. At its southern end follows a wing under tiles.','Ein langes, niedriges Haus mit flachem Dach lehnt an der Flussmauer. An seinem südlichen Ende folgt ein Flügel mit Ziegeldach.']),()=>{
    // Wall on the river with its crown, thicker buttress in the middle
    const W=[[-9.9,-98.6],[-14.6,-74],[-17.4,-66],[-20.3,-60],[-25.2,-46.8]],L=pos([...W.map((p,i)=>i===4?[-25.4,-46]:p),[-22.8,-46],[-18.2,-59],[-15.4,-65.4],[-12.4,-74],[-7.8,-97]])
    k.solid(L,-3,14,{openings:[...hole(face(W[1],W[2]),5,7.4,.7,1.2),[face(W[3],W[4]).at(12),2.4,'round',1.8,3,.8,'door']],top:[ROOF,PAVING],under:false});for(const [a,b] of [[0,3],[3,4]])crown(W.slice(a,b+1).map(([x,z])=>[x-.55,z-.16]),14,{closed:false,every:.8,high:.9,out:.5,breast:.3,tall:0,merlon:90,gap:.1,thick:.4,loops:false})
    const u=pos([[-20.2,-67.6],[-22.6,-61.4],[-18.6,-60],[-16.6,-66]]);k.solid(u,-6,14.8,{top:[ROOF,PAVING],under:false});k.solid(pos([[-9.9,-98.8],[-11.6,-93],[-8.4,-92.4],[-7.4,-98.8]]),-4,14.3,{top:[ROOF,PAVING],under:false})
    // The long house with its flat roof
    const H=[[-9.4,-93],[-15.2,-68.2],[-4.1,-66],[1.3,-92]],e=face(H[2],H[3]);k.solid(pos(H),5,14.1,{openings:[3,8,13.6,19,24].flatMap(u=>[...o.cross(e,u,11,1,1.6,{n:1,cross:[],panes:3}),[e.at(u),7.1,'round',1.8,3,.8,'dark']]),top:['#b5afa3',CLOTH],under:false});loose(TRIM,PLAIN,()=>block(e,0,e.long,13.9,14.3,.25))
    for(const [x,z] of [[-3.8,-94],[-4.2,-88.8],[-5.8,-83.6],[-7.6,-76.2],[-8.2,-72.4],[-13,-64.4]]){k.box(frame(x,z,12),1.5,1,13.6,16.1);loose(TOP,PLAIN,()=>k.box(frame(x,z,12),1.8,1.3,16,16.3))}
    // The wing under tiles
    const Q=[[-15.2,-68.2],[-18.9,-56.8],[-6.6,-53.2],[-4.1,-66]],sf=face(Q[1],Q[2]),ef=face(Q[2],Q[3]);k.solid(pos(Q),1,14.4,{openings:[...o.cross(sf,8.6,10.6,1.3,1.9),[sf.at(8.6),7.2,'segment',1.2,2.2,.6,'door'],[ef.at(3),7.1,'round',1.6,2.8,.8,'dark'],[ef.at(8),7.1,'round',1.6,2.8,.8,'dark'],...o.cross(ef,3,11,1,1.6,{n:1}),...o.cross(ef,8,11,1,1.6,{n:1})],under:false})
    o.hip([Q[0],Q[1],Q[2],Q[3]],mix(Q[0],Q[3],.55),mix(Q[1],Q[2],.55),14.4,16.4,{ink:'#c08a68',kind:TILES,ridge:'#b27a5c',gables:[1,1],over:.35});for(const [a,b] of [[Q[1],Q[2]],[Q[3],Q[0]]])k.tri(at(a,14.3),at(b,14.3),at(mix(a,b,a===Q[1]?.55:.45),16.3),[[0,0],[12,0],[6,2]])
    // The bridge with steps between the two courts, and the wall below it
    const r=face([-6.6,-52.6],[-13.4,-39.6]);k.solid(pos([r.at(0,1.3),r.at(5.4,1.3),r.at(5.4,-1.3),r.at(0,-1.3)]),-1,6.9,{top:['#cfc5ae',PAVING]});k.solid(pos([r.at(5.3,1.3),r.at(r.long,1.3),r.at(r.long,-1.3),r.at(5.3,-1.3)]),5.6,6.9,{top:['#cfc5ae',PAVING]})
    for(const u of [9,13.2])k.box(r.frame(u,0),.9,2.6,-1,5.8);for(const s of [-1,1]){const f=r.part(0,r.long,s*1.3-(s<0?0:0)),q=s>0?f:face(f.at(f.long),f.at(0));for(const u of [7,11.1])m.arch(q,s>0?u:f.long-u,2.6,3.9,1.68,.35,.04,8);k.beam(at(r.at(0,s*1.15),7.2),at(r.at(r.long,s*1.15),7.2),.3,.7)}
    k.using({ink:PALE,kind:RUBBLE},()=>k.solid(pos([[-6,-54.6],[12.6,-54.6],[12.6,-53.6],[-6,-53.6]]),-1,7.7));k.solid(pos([[-18.4,-55.6],[-6.6,-52.8],[-6.4,-53.8],[-18,-56.8]]),1,7.2)
  })
}

function around(k,m,ground,p,t){
  const {loose,block}=m,r=ruins(k,ground),{spot}=t
  /** Rock between an upper and a lower edge: large smooth faces, whose colours run into each other. */
  const cliff=(top,foot,seed,{rough=1,n=7,wide=5}={})=>{
    const more=l=>l.slice(0,-1).flatMap((a,i)=>Array.from({length:wide},(_,j)=>a.map((v,e)=>v+(l[i+1][e]-v)*j/wide))).concat([l.at(-1)]),A=more(top),B=more(foot)
    const q=(i,j)=>{const s=j/n,[a,b]=[A[i],B[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=1-(1-s)**2.6,e=Math.sin(s*Math.PI)**.6,o=e*rough*(.35*chance(i>>1,j,seed)+.55*Math.sin(i*.8+seed)+.3*Math.sin(j*1.9+i*.35)-((i+(j>>2))%7===3||i%11===8?.8:0)+.62*chance((i+(j>>2))/5|0,j/3|0,seed+7)+.12*chance(i,j,seed+8)),h=j&&j<n?rough*.22*chance(i,j,seed+2):0;return [a[0]+(b[0]-a[0])*w+(b[0]-a[0])/l*o,a[2]+(b[2]-a[2])*s+h,a[1]+(b[1]-a[1])*w+(b[1]-a[1])/l*o]}
    const tint=(i,j)=>shade(ROCK[0],j>n-2?ROCK[2]:ROCK[1],.45+.45*chance(i>>1,j>>1,seed+5)+(j>n-2?.3:0)+(i%7===3||i%11===8?.5:0)+.12*chance(i,j,3))
    for(let i=0;i<A.length-1;i++)for(let j=0;j<n;j++){const c=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]],P=c.map(e=>q(...e)),I=c.map(e=>tint(...e));blend(k,P,I);blend(k,[P[1],P[0],P[3],P[2]],[I[1],I[0],I[3],I[2]])}
  }
  k.using({...story(['Rock and river','Fels und Fluss'],['The castle stands on a low rock at the Rhône, where roads and boats met. Until 1481 it watched the border at the river.','Die Burg steht auf einem niedrigen Felsen an der Rhone, wo sich Straßen und Schiffe trafen. Bis 1481 überwachte sie die Grenze am Fluss.']),ink:ROCK[0],kind:PLAIN},()=>{
    cliff([[-9,-100,3],[-10.6,-93,4.6],[-12.4,-85,6],[-14.2,-76.6,6.4],[-17.6,-67.2,5]],[[-13.6,-106,-7],[-17,-95,-7],[-20,-86,-7],[-22.4,-77.4,-7],[-23.6,-66.6,-7]],1,{rough:1.1})
    cliff([[-21,-62.4,4],[-23,-55,5],[-24.6,-50.6,4]],[[-25.4,-63.8,-7],[-28.6,-57.6,-7],[-30.6,-53.6,-7]],2)
    cliff([[-24.6,-48.6,.6],[-33.2,-49.4,.6],[-35.6,-44,.4],[-38,-36.8,.6],[-32,-34.4,1.6]],[[-28,-54,-7],[-36.8,-53.4,-7],[-41.4,-46,-7],[-43,-35.6,-7],[-41.6,-29.6,-7]],3,{rough:.9})
    cliff([[-31,-35,3],[-32.4,-30,8],[-34,-24,9],[-35.6,-19,8.4],[-36.8,-14.6,9.4],[-38,-9.6,8],[-37.6,-4,5],[-35.6,-1,3]],[[-41.4,-33,-7],[-41,-28,-7],[-41,-22,-7],[-41.8,-17,-7],[-43,-12,-7],[-44.6,-7,-7],[-45,0,-7],[-45,5,-7]],4,{rough:1.2,n:7})
    // Upright blocks of rock before the wall
    for(const [x,z,l,w,a,y] of [[-40.4,-17,2,1.6,15,7],[-41.6,-10.4,2.4,1.8,15,6.4],[-42.2,-4.6,2,1.6,20,3],[-19,-82,2,1.6,15,3.4],[-15.6,-92,1.8,1.4,15,2]])r.crag(x,z,l,w,a,-8,y,{lean:.25,n:9,rows:5,tip:.5})
    cliff([[8.6,-43.4,-1.4],[4,-34.6,-1],[1,-29,-2]].map(([x,z,y])=>[x,z,y+2]),[[9,-42,-1],[4.6,-35,-1],[1.4,-30,-1]],5,{rough:.2,wide:2,n:2})
    // Rock at the foot of the towers in the ditch
    for(const [x,z,l,w,a,h] of [[17.4,-57,3,1.4,5,2.6],[17.8,-62,2.6,1.4,5,2],[18.4,-79,3.6,1.7,3,3],[18.8,-85.4,3,1.8,3,3.4],[2,-19,4,1,15,1.8],[-15,-.4,5,1,100,2.2],[-30,2,5,1.6,98,3]])r.crag(x,z,l,w,a,-7,-5+h,{lean:.3,n:9,rows:3,tip:.55})
  })
  k.using({ink:'#d8ceb6',kind:RUBBLE,loose:true},()=>{
    // Walls around the ditch, the quay with its parapet, the terrace in the north
    const D=left([[-40.9,15.6],[-22,17.4],[-4.3,18.4],[3.4,16.7],[11.1,12.6],[16.9,7.5],[23.4,-6.2],[28.3,-20.5],[31.2,-32.2]]),D2=left([[33.4,-36.6],[37,-54],[41,-76],[44.8,-94],[45,-115.6],[41,-122.6]])
    for(const d of [D,D2])k.band(d,0,k.lengthOf(d,false),-.05,.55,-6,.95,{closed:false,top:['#e0d8c4',PLAIN]})
    const quay=left([[-47.2,19],[-47,44],[-46.6,66],[-46,86]]);k.band(quay,0,k.lengthOf(quay,false),-.6,0,-8,1,{closed:false});k.band(left([[-41.4,15.4],[-46.2,16.6],[-47.6,19]]),0,7.6,-.6,.1,-8,1,{closed:false})
    // Spur between the castle and the quay
    r.wall(pos([[-37.8,-3.4],[-40.8,8],[-41.6,15.8],[-38.8,15.8],[-38,8],[-35.8,-2.6]]),[[-37,-3,4],[-40,15,3.4]],{rag:.1,foot:-8})
    const T=[[-6.8,-99.6],[-6.6,-106.8],[-3.8,-108.4],[-3.6,-112.4],[4,-117.6],[12.6,-122],[26,-123],[41,-123.4]];for(let i=0;i<T.length-1;i++)r.line(T[i],T[i+1],1,i<4?2.3:3,{rag:.12,foot:-7})
    // Remains of the outer gate in the north-east
    for(const [a,b,y,h] of [[[22,-99.6],[27,-104],.9,.4],[[27,-104],[34,-108],1.4,.6],[[33.8,-98],[34.4,-87.4],-1.2,.5],[[25,-101],[33.6,-99.4],1.4,.6],[[23,-109],[30.6,-113],1.8,.5],[[30.6,-113],[31.4,-104],1.2,.5],[[14,-111],[19,-113.6],1.6,.2]])r.line(a,b,1.1,y,{rag:h,foot:-6})
    k.stairs([20.4,-103,-.6],[24.6,-105.4,1.5],4,{solidTo:-5})
  })
  // Bridges of road and railway down the river
  loose('#c9c7c0',PLAIN,()=>{for(const [z0,z1,y,w] of [[166.4,171.4,2.2,11],[176,174,3,7]]){k.beam([-20,y,z0-1],[-490,y,z1],w,1.6);for(const x of [-110,-190,-270,-350,-430])k.box(frame(x,z0+(z1-z0)*(-x-20)/470,0),w*.9,4,-12,y-.6)}})
  // The Tarasque, the monster of the town, in stone
  k.using({...story(['Tarasque','Tarasque'],['The dragon of the legend of Saint Martha, from which the town has its name.','Der Drache aus der Legende der heiligen Martha, von dem die Stadt ihren Namen hat.']),ink:'#eceae2',kind:PLAIN,loose:true},()=>{const y=ground(-37.6,31.3);const E=(q,h)=>Array.from({length:12},(_,i)=>{const e=i/12*6.2832;return [-37.6+Math.sin(e)*2.5*q,y+h,31.3+Math.cos(e)*1.25*q]});k.sweep([E(.8,.5),E(1,.9),E(.93,1.35),E(.68,1.8),E(.3,2.05)]);for(const [a,b] of [[-39,30.4],[-39,32.2],[-36.2,30.4],[-36.2,32.2]])k.cone(a,b,.34,.28,y-.2,y+.9,8);k.box(frame(-37.6,31.3),2.6,6,y-.5,y+.12);k.beam([-35.2,y+1,31],[-34.2,y+1.9,30.8],.5,.6);k.cone(-34,30.8,.42,.5,y+1.5,y+2,8);k.cone(-34,30.8,.5,.1,y+2,y+2.5,8);k.beam([-40,y+.7,31.6],[-41.6,y+1.5,32],.3)})
  k.using({ink:'#4d5f38',kind:LEAVES,loose:true},()=>{for(const [x,z,l] of [[1.2,-90,5],[-1,-80,8],[-2.6,-70,7],[-3.8,-60,6]])k.box(frame(x+1.8,z,12),l,1,6.6,7.9)})
  for(const [x,z,h,kind,ink] of [[8.6,-93.6,14,'cypress','#3f5236'],[8.4,-71,10,'round','#5f7a41'],[7,-64.4,8,'round','#6b8448'],[4,-88,2.4,'bush','#6a7d45'],[6,-79,2.2,'bush','#7a8a4c'],[3,-74,2,'bush','#6a7d45'],[2.6,-62,2.4,'bush','#7a8a4c'],[18.8,-70,2.6,'bush','#5f7440'],[19.6,-77,2.4,'bush','#66783f'],[-39.6,-27.4,5,'bush','#66743d'],[-40.6,-23.6,5.4,'bush','#75803f'],[-17.6,-87,4.4,'bush','#6a7a42'],[-22.6,-73,4.2,'bush','#75803f'],[-26.4,-57,3.4,'bush','#6a7a42'],[-44,8,4,'bush','#5f7440'],[-49,24,4.4,'bush','#66783f']])p.tree(x,z,{h,kind,ink,...x<-38&&z<0?{y:-3}:x<-15&&z<-50?{y:-4}:{}})
}

export const castle=surveyed({
  id:'tarascon',name:['Tarascon Castle','Burg Tarascon'],place:['France','Frankreich'],spot:[4.6551,43.8062],zero:10,survey:250,office:'fr',woods:[90,.05],park:210,reach:250,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(NOTREES),sea:{y:-6,ink:'#4d6a62'},
  level:[[[[-24,-46.5],[-18,-56],[8,-54],[10,-43],[2,-39],[-6,-30],[-30,-32]],(x,z,n)=>Math.max(n,1)],[MOAT,-5],[[[-6,-100],[-6,-107],[-3,-112],[13,-121],[34,-122],[33,-112],[30,-99],[20,-90],[19,-99]],(x,z,n)=>Math.max(n,.6-Math.max(0,x-16)*.08)],[COURT,6.6],[RIVER,-10],[[[-14,-100],[-30,-56],[-46,-40],[-46,16],[-41,16],[-38.6,-10],[-34,-32],[-38,-37],[-34,-49],[-27,-49],[-22,-64],[-12,-98]],-8]],
  look:{loose:true,wall:['#e4d7bd',6],trim:'#e9dfca',eaves:.24,finial:0,windows:{wide:.9,high:1.5,every:4.4,story:3.1},parts:[],paintRoof:(x,y,z)=>{const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return [t>1.1?'#c58a6b':t>.2?'#b98a70':t>-.8?'#ad8068':'#c0987c',TILES]}},
  soil:{uGrass:'#6d8248',uDry:'#8d9360',uSoil:'#a79b82',uRock:'#b8ae97',uTree:'#465c3a',uPath:'#c3bbab'},
  sun:[150,40],home:[[-6,13,-38],143,9,125],mini:{view:[[-8,8,-44],125,24,190],foot:-6},table:[-8,-44,82,120],
  sights:[[['Towers towards the town','Türme zur Stadt'],[1,17,-22],122,-4,50],[['River front','Flussfront'],[-32,11,-34],277,3,108,undefined,[250,38]],[['Lower court from the north','Unterer Hof von Norden'],[10,9,-80],27,6,56,undefined,[70,36]],[['Gate and bridge','Tor und Brücke'],[13,6,-41],104,7,38],[['Court of honour','Ehrenhof'],[-10.6,14,-18.6],264,60,38,undefined,[262,52]],[['Roof terrace','Dachterrasse'],[-15,31,-22],150,38,82],[['From the south','Von Süden'],[-17,12,-8],196,5,88],[['Over the Rhône','Über der Rhone'],[-14,6,-50],318,22,170,undefined,[260,38]]],
  more,
  about:['The ground, the outlines and the heights of walls, towers and roofs come from the laser survey of the French mapping agency. Windows, iron cages, corbels and merlons are drawn by hand after photographs, on the town side, on the river and to the north one by one. In the court the east and south fronts follow photographs, the tracery is simplified and the west and north fronts are estimated. The house in the lower court, the rock and the remains in the north-east are simplified. The inside is not shown.','Gelände, Umrisse und Höhen von Mauern, Türmen und Dächern stammen aus der Laservermessung des französischen Kartenamts. Fenster, Eisenkörbe, Kragsteine und Zinnen sind von Hand nach Fotografien gezeichnet, an der Stadtseite, am Fluss und im Norden einzeln. Im Hof folgen Ost- und Südfront Fotografien, das Maßwerk ist vereinfacht, West- und Nordfront sind geschätzt. Das Haus im unteren Hof, der Fels und die Reste im Nordosten sind vereinfacht. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The high castle around its court, the lower court with its towers and the dry ditch.','Die Oberburg um ihren Hof, der untere Hof mit seinen Türmen und der trockene Graben.']]],
  story:[['The castle guards the Rhône, which was the border of Provence until 1481. Louis II of Anjou and Yolande of Aragon had it begun in the autumn of 1400. The river side was finished in 1411. Their son Louis III built the wing towards the town from 1429 to 1434; the architect was Jean Robert.','Die Burg bewacht die Rhone, die bis 1481 die Grenze der Provence war. Ludwig II. von Anjou und Jolande von Aragon ließen sie im Herbst 1400 beginnen. Die Flussseite war 1411 fertig. Ihr Sohn Ludwig III. baute von 1429 bis 1434 den Flügel zur Stadt, der Baumeister war Jean Robert.'],
    ['René I, whose name the castle bears today, changed little: he made it richer and more comfortable. Prisoners were held here early on; one from Catalonia scratched drawings into the wall around 1480. From 1642 to 1926 the castle was mainly a prison.','René I., nach dem die Burg heute heißt, änderte wenig: Er machte sie reicher und bequemer. Schon früh saßen hier Gefangene, einer aus Katalonien ritzte um 1480 Zeichnungen in die Wand. Von 1642 bis 1926 war die Burg vor allem Gefängnis.'],
    ['Visitors have been let in since 1933. The town of Tarascon has owned the castle since 2008.','Seit 1933 ist sie für Besucher geöffnet. Seit 2008 gehört sie der Stadt Tarascon.']],
  bare:BARE,
  sources:[['Château de Tarascon: visitor booklet (English, PDF)','https://chateau.tarascon.fr/assets/files/visiter/ressources/serv-publics/Aides-a-la-visite/2019/LivretVisiteAnglais.pdf'],['Région Provence-Alpes-Côte d’Azur: Château de Tarascon (French)','https://provence-alpes-cotedazur.com/que-faire/culture-et-patrimoine/lieux/chateau-de-tarascon-tarascon-fr-4737479/']]
})
