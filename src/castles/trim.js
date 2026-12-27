import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {chance,ruins} from './ruin.js'
import {arc,CLOTH,frame,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Trim Castle, drawn by hand on outlines from OpenStreetMap; heights are scaled from photographs, about one metre off. Level 0 is
// the foot of the keep, about 57 m above the sea; x runs east and z south.
const STONE='#b0a78f',TRIM='#bdb5a2',ROOF='#6a6d70'
const story=(name,text)=>({item:{name,text}})
const CORE=[[-9.8,-12.8],[8.1,-13.6],[9.6,9.5],[-10.3,10.2]]

function more(k,ground,p){
  const {m,gun}=isles(k,ground,{stone:STONE,trim:TRIM,roof:ROOF}),{loose}=m,{wall,line}=ruins(k,ground),{person}=p,u=k.using
  /** A ring moved inwards by d metres, for rings that turn the same way as CORE. */
  const inner=(r,d)=>r.map((q,i)=>{const n=r.length,a=r[(i+n-1)%n],b=r[(i+1)%n],e=(s,t)=>{const l=Math.hypot(t[0]-s[0],t[1]-s[1]);return [-(t[1]-s[1])/l,(t[0]-s[0])/l]},f=e(a,q),g=e(q,b),c=1+f[0]*g[0]+f[1]*g[1];return [q[0]+(f[0]+g[0])/c*d,q[1]+(f[1]+g[1])/c*d]})
  /** Places on the side from a to b: share of its length, then what `wall` wants. */
  const on=(a,b,list)=>list.map(([t,...w])=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,...w])
  // Holes of the old scaffolds, which mark these walls from afar.
  const scaffold=(a,b,y0,y1,skip=[])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/2.5),out=[];for(let y=y0;y<y1;y+=2.7)for(let i=0;i<n;i++){const t=(i+.5+(Math.round(y*2)%2?.16:-.12))/n;if(!skip.some(([s,v,w,h])=>Math.abs(s-t)*l<w/2+.5&&y>v-.6&&y<v+h+.4))out.push([t,y,.3,.34,'rect','dark',.4])}return on(a,b,[...skip,...out])}
  /** A wall along places [x, z, height above the ground]. */
  const along=(path,{thick=1.9,rag=.4,windows=[],...o}={})=>{for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=thick*.42/l;line([a[0]-(b[0]-a[0])*e,a[1]-(b[1]-a[1])*e],[b[0]+(b[0]-a[0])*e,b[1]+(b[1]-a[1])*e],thick,[[a[0],a[1],ground(a[0],a[1])+a[2]],[b[0],b[1],ground(b[0],b[1])+b[2]]],{rag,windows:windows.filter(w=>w[0]===i).flatMap(([,t,y,...w])=>on(a,b,[[t,ground(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)+y,...w]])),...o})}}
  const loops=n=>Array.from({length:n},(_,i)=>[i,.5,2.4,.3,1.5,'slit'])
  u({ink:STONE,kind:RUBBLE},()=>{
    /* ---- Keep ---- */
    u(story(['Keep','Wohnturm'],['A square block with walls more than 3 m thick and once a smaller tower in the middle of every side, twenty corners in all. No other Norman keep has this plan. The northern side tower is lost; its doorways now open into the air. The small square holes held the beams of the scaffolds.','Ein quadratischer Block mit mehr als 3 m dicken Mauern und einst einem kleineren Turm in der Mitte jeder Seite, zusammen zwanzig Ecken. Kein anderer normannischer Wohnturm hat diesen Grundriss. Der nördliche Seitenturm fehlt; seine Türen öffnen sich heute ins Leere. In den kleinen quadratischen Löchern steckten die Balken der Gerüste.']),()=>{
      const [nw,ne,se,sw]=CORE
      const north=[[.25,15.9,.7,1.2,'rect','dark'],[.57,15.7,.8,2,'rect','dark'],[.72,16.8,.7,1.1,'round','dark'],[.25,10,1,2.5,'round','dark'],[.757,10,1.2,2.1,'rect','dark'],[.13,7.7,.5,1.2,'rect','dark'],[.21,5.6,1,2.2,'round','dark'],[.73,6.8,.9,2.2,'round','dark'],[.415,4.4,1.1,2.5,'round','dark'],[.54,5.6,.8,1.6,'round','dark'],[.3,3.3,.6,1.9,'round','dark'],[.47,.2,3.4,2.9,'pointed','stone',.35],...Array.from({length:9},(_,i)=>[.38+i*.025,9.7,.3,.32,'rect','dark',.3])]
      const west=[[.18,10,.7,1,'round','dark'],[.4,7,.9,1.8,'round','dark'],[.38,16,.5,.7,'rect','dark'],[.82,10.2,.8,1.8,'round','dark'],[.84,5.6,.6,1.4,'rect','dark']],south=[[.8,15.7,.9,1.4,'round','dark'],[.8,8.8,1.2,3,'rect','dark'],[.82,5,1.3,2.5,'round','dark'],[.13,10,.8,2,'round','dark'],[.14,5.4,.6,1.6,'rect','dark']]
      wall(CORE,18.6,{rag:.9,step:1.1,inner:[inner(CORE,3.3)],windows:[...scaffold(ne,nw,2.2,22,north),...scaffold(ne,se,2.2,17,west.map(([t,...w])=>[1-t,...w])),...scaffold(se,sw,2.2,17,south),...scaffold(sw,nw,2.2,17,west)]})
      // Hollow turrets rise over the four corners.
      CORE.forEach((c,i)=>{const [a,b]=[CORE[(i+3)%4],CORE[(i+1)%4]],e=q=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1]);return [(q[0]-c[0])/l*4.6,(q[1]-c[1])/l*4.6]},f=e(a),g=e(b),q=[[c[0]+f[0],c[1]+f[1]],c,[c[0]+g[0],c[1]+g[1]],[c[0]+f[0]+g[0],c[1]+f[1]+g[1]]];wall(q,[24,22.6,22.4,22.8][i],{rag:.7,step:.9,foot:17,inner:[inner(q,1.2)],windows:on(q[1],q[2],[[.5,19.4,.5,1.2,'rect','dark']])})})
      // Rough edges mark where the lost tower joined; the western one hangs in the air. A steel rail runs along the walk.
      u({ink:'#c6bda6'},()=>{for(const [x,from] of [[2.2,-.6],[-3,7.6]])for(let y=from,i=0;y<18.2;i++){const h=.7+.25*chance(x,y),a=x+.2*chance(y,x),b=.85+.2*chance(y,x,2),z=-13.6+(8.1-x)*.0447,o=.55+.4*chance(x,y,4);k.solid([[a-b,z-o],[a+b,z-o-.1],[a+b,z+.3],[a-b,z+.3]],y,Math.min(18.6,y+h));y+=h}})
      loose('#6d7478',PLAIN,()=>{for(const y of [19.6,20.1])k.beam([-5,y,-12.2],[3.4,y,-12.5],.05,.07);for(let i=0;i<6;i++)k.beam([-5+i*1.68,18.2,-12.2-i*.06],[-5+i*1.68,20.1,-12.2-i*.06],.06)})
      // A flat metal roof of today lies between the walls, below their broken tops.
      u({ink:'#b9bdbd',kind:PLAIN},()=>k.solid(inner(CORE,3.2),16.6,17.6))
      // A sloping foot of masonry in the south and the west.
      for(const q of [[[-10.4,-.3],[-15.8,-.1],[-16.1,-6.3],[-10,-6.5]],[[4,10],[4.3,16.3],[-5.5,16.8],[-5.8,10]],[[-5,10.1],[-10.5,10.4],[-10.4,-.2],[-6,0]]])k.solid([...q].reverse(),-1.6,1.1,{out:2.3})
      // The three side towers that still stand.
      for(const [r,w,top] of [
        [[[8.3,-7.9],[14.5,-8.2],[14.9,0],[9.1,.3]],{0:[[.4,4.3,1.2,2.4,'round','door'],[.66,8.6,.5,1.4,'rect','dark']],1:[[.5,9.8,.9,2.2,'round','dark'],[.5,5,.4,1.4,'slit','dark'],[.3,14.6,.5,1.2,'rect','dark']],2:[[.5,9.6,.7,1.6,'round','dark']]},18],
        [[[3.9,9.8],[4.2,16.2],[-5.4,16.7],[-5.7,10]],{0:[[.4,9.6,.5,1.4,'round','dark'],[.45,5.4,.5,1.2,'rect','dark']],1:[[.32,9.5,.5,1.2,'round','dark'],[.42,6,.4,1.2,'slit','dark'],[.45,1.8,.3,1.3,'slit','dark'],[.6,15,.3,1,'slit','dark']],2:[[.63,15,.8,1.1,'rect','dark'],[.55,9.6,.5,1.3,'round','dark'],[.55,5.7,.6,1,'rect','dark'],[.55,2,.35,1.2,'slit','dark']]},17.8],
        [[[-10.3,-.1],[-15.7,.1],[-16,-6.2],[-9.5,-6.5]],{0:[[.38,14.2,.3,1.1,'slit','dark'],[.8,11.3,.5,.5,'rect','dark'],[.12,8,.9,1.9,'round','dark'],[.2,1.6,.4,.8,'rect','dark']],1:[[.66,9.7,.6,1.4,'round','dark'],[.66,6,.9,2,'round','dark'],[.75,2.3,.35,1.4,'slit','dark'],[.55,15.5,.6,1,'rect','dark']],2:[[.56,5.7,1,1.3,'round','dark'],[.77,3,.4,.9,'rect','dark'],[.64,14,.3,.9,'slit','dark']]},17.6]
      ])wall(r,top,{rag:.45,step:1,inner:[inner(r,1.7)],windows:r.slice(0,3).flatMap((q,i)=>scaffold(q,r[i+1],2.4,16.5,w[i]))})
    })
    u(story(['Forebuilding and entrance','Vorbau und Eingang'],['The way in lay on the first floor of the eastern side tower, whose top floor held the chapel. A stone forebuilding protected the stairs; its footings remain. The steel stairs are modern.','Der Eingang lag im ersten Stock des östlichen Seitenturms, dessen oberstes Geschoss die Kapelle barg. Ein steinerner Vorbau schützte die Treppe; seine Grundmauern sind erhalten. Die Stahltreppe ist modern.']),()=>{
      const r=[[12.6,-19.4],[22,-19.8],[22.4,-9.4],[13,-9]];wall(r,.9,{rag:.35,inner:[inner(r,1.4)]})
      loose('#5b6266',PLAIN,()=>{k.beam([10.9,4.1,-8.1],[10.9,4.1,-10],1.9,.16);for(let i=0;i<19;i++)k.beam([10.9,4-i*.21,-10-i*.36],[10.9,4-i*.21,-10.34-i*.36],1.7,.08);for(const x of [10,11.8]){k.beam([x,5.1,-8.2],[x,5.1,-10],.07,.09);k.beam([x,5.1,-10],[x,1.1,-16.8],.07,.6);for(let i=0;i<5;i++)k.beam([x,-.6,-10-i*1.6],[x,5-i*.94,-10-i*1.6],.09)}})
    })
    /* ---- Curtain wall ---- */
    u(story(['Curtain wall','Ringmauer'],['The wall encloses about three acres. Its western part with the Trim Gate is the older one, from the 1170s. The southern part from about 1200 has towers of D shape, open at the back, from which archers could cover the foot of the wall.','Die Mauer umschließt gut einen Hektar. Ihr westlicher Teil mit dem Trimtor ist der ältere, aus den 1170er-Jahren. Der südliche Teil von etwa 1200 hat D-förmige, hinten offene Türme, aus denen Bogenschützen den Fuß der Mauer decken konnten.']),()=>{
      const D=(r,h)=>along(r.map(q=>[...q,h]),{thick:1.6,rag:.5,step:.9,windows:loops(r.length-1).filter(w=>w[0]%2)})
      along([[79.6,41.6,5.4],[69.4,49.7,5.6],[55.6,55,5.6],[46.6,57.6,5.8]],{windows:loops(3)});along([[35.2,56.3,5.8],[20,53.4,5.6],[5,50.7,5.9]],{windows:loops(2)})
      D([[5,50.7],[3.9,52.8],[1.8,54.2],[-.6,54.5],[-2.3,52.8],[-3.1,47.8]],7.4);along([[-3.1,47.8,5.9],[-13,43.6,5.5],[-24,39,5.8]],{windows:loops(2)})
      D([[-24,39],[-25.9,40.6],[-28.7,41],[-30.6,39.3],[-30.8,36.9]],7.3);along([[-30.8,36.9,5.8],[-42,31.3,5.5],[-53.4,25.6,5.8]],{windows:loops(2)})
      D([[-53.4,25.6],[-54.6,26.9],[-56.7,27.5],[-58.2,26.8],[-59.8,23.6],[-59.1,22.1],[-57,19.7]],7.2);along([[-57,19.7,6.8],[-61.4,9,6],[-65.7,-1.4,6.6]],{windows:loops(2)})
      D([[-65.7,-1.4],[-68.2,-1.2],[-69.9,-1.9],[-71.1,-5.8],[-70.7,-7.3],[-69.2,-8.5],[-66.4,-9.1]],8);along([[-66.4,-9.1,6.4],[-55,-25,5.6],[-42.6,-42.4,6.6]],{windows:loops(2)})
      along([[-36.4,-57.2,6.4],[-26.8,-71.2,4.6],[-21.2,-82.4,5.4]],{rag:.7})
      // Along the river little is left but stumps of the rectangular towers.
      along([[15.4,-67.2,5],[18.7,-63.6,4],[25.4,-51.8,4.6]],{rag:1,windows:[[1,.4,1.6,1,1.8,'round']]});along([[25.4,-51.8,6],[28.2,-55.5,6.6],[35.7,-49.1,5.4],[30.2,-41.1,4.6]],{rag:.9,thick:1.5,windows:[[1,.5,1.8,.8,1.6,'round']]})
      along([[30.2,-41.1,3.6],[44.6,-24.6,2.2],[58.4,-8.8,4]],{rag:.9});along([[58.4,-8.8,5],[62.4,-9.2,6],[63.5,-4.6,6.4],[58.6,-1.2,4.6]],{rag:.9,thick:1.5});along([[58.6,-1.2,4],[69.1,14.3,3],[80.8,37.2,5]],{rag:.8})
      const t=arc(82.5,40,3,0,360,16);wall(t,[[82,37,ground(82,37)+6],[82.5,43,ground(82.5,43)+8]],{rag:.5,step:.9,inner:[arc(82.5,40,1.6,0,360,12)],windows:[[85.5,40,ground(82,40)+2.5,.3,1.4,'slit','dark'],[82.5,43,ground(82,40)+2.5,.3,1.4,'slit','dark']]})
    })
    u(story(['Great Hall','Große Halle'],['Geoffrey de Geneville had a hall for feasts and parliaments built along the river in the second half of the 13th century. Its broad windows looked over the Boyne to Saint Mary’s Abbey. Seven parliaments met in Trim during the 15th century.','Geoffrey de Geneville ließ in der zweiten Hälfte des 13. Jahrhunderts am Fluss eine Halle für Feste und Parlamente bauen. Ihre breiten Fenster blickten über den Boyne auf die Abtei Saint Mary’s. Im 15. Jahrhundert tagten in Trim sieben Parlamente.']),()=>{
      along([[-8.6,-82.5,6.4],[3.4,-75,5],[15.4,-67.2,6]],{rag:.8,windows:[[0,.3,2,1.6,2.8,'pointed'],[0,.72,2,1.6,2.8,'pointed'],[1,.3,2,1.6,2.6,'pointed'],[1,.72,2,1.6,2.8,'pointed']]});along([[15.4,-67.2,2.6],[9.6,-58,1.2],[-14,-73,1.1],[-9.2,-81.6,2.4]],{rag:.4,thick:1.1})
      // The tower at the northern corner, which held the lord's rooms.
      const r=[[-14.4,-96],[-5,-89.8],[-10.4,-80.6],[-20.6,-85.8]],y=ground(-12,-88);wall(r,[[-14.4,-96,y+10.6],[-5,-89.8,y+8],[-10.4,-80.6,y+11.4],[-20.6,-85.8,y+11.6],[-12.4,-93.6,y+12.6],[-7.4,-86,y+6.4]],{rag:1.2,step:.9,inner:[inner(r,1.5)],windows:[...on(r[0],r[1],[[.26,y+7.6,.8,1.4,'round'],[.5,y+7.4,1,2,'round'],[.24,y+4.6,1.7,1.4,'round'],[.7,y+4.6,1.4,1.2,'round'],[.6,y+.8,1,1.4,'round']]),...on(r[3],r[0],[[.3,y+4.4,1.1,2.2,'round'],[.7,y+7.4,.9,1.8,'round'],[.5,y+1,.9,1.6,'round']]),...on(r[2],r[3],[[.35,y+5,1.2,2.2,'round'],[.7,y+1,1.2,2.4,'round']])]})
    })
    u(story(['Trim Gate','Trimtor'],['The gate towards the town, of the 1170s. Its lower part is rectangular, the upper part was given slanting corners around 1200. Grooves of the portcullis are still visible. King John came to Trim in 1210.','Das Tor zur Stadt, aus den 1170er-Jahren. Unten ist es rechteckig, oben bekam es um 1200 abgeschrägte Ecken. Die Rillen des Fallgatters sind noch zu sehen. König Johann kam 1210 nach Trim.']),()=>{
      const r=[[-44.6,-45.4],[-43.6,-48.4],[-39,-55.6],[-36.6,-57.1],[-28.3,-52],[-36,-38.3]],y=ground(-37,-48);wall(r,[[-44,-46,y+9.4],[-38,-56,y+10.2],[-28.3,-52,y+7.6],[-36,-38.3,y+8]],{rag:.7,inner:[inner(r,2.1)],windows:[[-41.3,-52,y-.4,2.7,3.7,'round'],[-32.2,-45.2,y-.4,2.7,3.6,'round'],[-41.6,-51.4,y+6,.8,1.6,'round'],[-31,-47,y+5.4,1,2,'round'],[-32.4,-54.4,y+5.2,.5,1.4,'rect','dark'],[-40.4,-41.8,y+5.2,.5,1.4,'rect','dark']]})
    })
    u(story(['Dublin Gate with barbican','Dublintor mit Barbakane'],['A round gate tower on the way to Dublin, from the 1190s or soon after. Two walls lead from it over the ditch to an outer arch, where a drawbridge hung. It is the only barbican of its kind in Ireland.','Ein runder Torturm am Weg nach Dublin, aus den 1190er-Jahren oder kurz danach. Zwei Mauern führen von ihm über den Graben zu einem äußeren Bogen, an dem eine Zugbrücke hing. Es ist die einzige Barbakane dieser Art in Irland.']),()=>{
      const y=ground(41,48),t=arc(41.2,56.4,6,15,375,12),low=y-3.4;k.solid(t,low-1,y+4.6,{out:.9,top:['#8d897d',PAVING],openings:[[0,y-.1,'pointed',2.5,3.9,2.6,'dark'],[180,y-.9,'pointed',2.5,4.2,2.6,'dark'],...[60,90,120,150,210,240,270,300].map(a=>[a,y-1.4,'slit',.25,3,.6,'dark'])]})
      // Hollow above the passage, its crown broken towards the river.
      wall(t,[[41,50,y+10],[36,54,y+10.4],[41,62,y+10.4],[46.6,53.6,y+8.2],[47,58,y+9.6]],{rag:.5,step:1,foot:y+4.5,inner:[arc(41.2,56.4,4,15,375,12)],windows:[[41.2,50.5,y+4.9,.9,1.5,'round'],[41.2,50.5,y+7.4,.9,1.5,'round'],...[60,120,150,210,240,300].map(a=>[41.2+6*Math.sin(a*Math.PI/180),56.4-6*Math.cos(a*Math.PI/180),y+7,.6,1.3,'rect'])]})
      for(const [a,b] of [[[38.7,61.4],[37.9,70]],[[43.6,61.4],[42.7,70.4]]])line(a,b,1,y+5.4,{rag:.25,foot:low-1})
      // The outer arch: a tall narrow front with a pointed gateway above the ditch, a long loop and small openings for bowmen over it.
      const f=frame(40.4,70.6,95),q=rect(f,5.2,1.7),e=(b,...w)=>[40.4+b,71.4,...w];wall(q,y+7.9,{rag:.35,step:.8,foot:low-1.4,windows:[e(0,y-.9,2.4,4.3,'pointed'),e(0,y+4.5,.3,1.6,'slit'),e(-1.5,y+6.4,.45,.8,'rect','dark'),e(1.5,y+6,.45,1,'rect','dark'),e(0,y+6.7,.25,.8,'slit','dark')]})
      k.beam([40.9,y-1.1,61.6],[40.4,y-1.1,70],4.2,.4)
    })
  })
  for(const [x,z,ink] of [[-7.6,-10.4,['#2f8f5b','#f3f1ea','#e08a3c']],[6,-11,['#3c5fa8','#3c5fa8','#3c5fa8']],[-7.8,8,['#2f8f5b','#2f8f5b','#2f8f5b']]]){loose('#e4e2da',PLAIN,()=>k.cone(x,z,.08,.05,18,28.4,7));ink.forEach((c,i)=>loose(c,CLOTH,()=>{const q=[[x+i*.6,27,z],[x+.6+i*.6,27,z+.1],[x+.6+i*.6,28.2,z+.1],[x+i*.6,28.2,z]];k.quad(...q);k.quad(...[...q].reverse())}))}
  gun(-14,-24,330);for(const q of [[-8,-24],[-6.6,-23.6],[20,-28],[24,34],[-30,10],[40,48],[41,49.4]])person(...q)
}

export const castle=surveyed({
  id:'trim',name:['Trim Castle','Trim Castle'],place:['Ireland','Irland'],spot:[-6.78977,53.55433],zero:57,survey:230,reach:170,office:'ie',seed:11,woods:[320,.02],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[84,33],[88,42],[80,47],[50,60],[46,74],[36,74],[33,59],[4,57],[-28,43],[-60,29],[-72,-2],[-73,-9],[-48,-41],[-46,-48],[-38,-60],[-24,-82],[-24,-88],[-14,-99],[-1,-90],[20,-69],[28,-59],[40,-49],[34,-41],[66,-10],[64,0]],"rise":[[0,0,0.2],[-24,-2,-0.4],[24,4,-0.6],[0,-26,-0.8],[0,30,-0.6],[-50,14,-0.6],[-60,0,-0.6],[-30,-40,-0.8],[-8,-70,-1.4],[-12,-86,-1.6],[50,10,-1.6],[70,30,-2],[0,46,-0.8],[-80,0,-1.2],[-76,30,-1.4],[-52,-58,-1.2],[-40,-84,-2],[-28,-100,-4],[0,-92,-5.8],[34,-60,-6],[66,-24,-6],[90,40,-5.6],[80,54,-4],[50,72,-3.4],[41,69,-4.4],[36,66,-4.4],[47,68,-4.4],[30,61,-4],[56,62,-4],[41,80,-2.8],[41,48,-0.8],[4,64,-2.8],[-30,50,-2.4],[-60,38,-2],[20,-110,-6.2],[80,-60,-6.2],[110,20,-6],[30,-150,-7],[107,-90,-6.4],[130,-60,-4],[-100,-60,0.6],[-110,20,0.4],[20,110,1],[-60,90,1],[100,110,-1]],"paving":[[[-52,-62],[-46,-50],[-34,-44],[-22,-30],[-14,-26],[-12,-31],[-22,-38],[-34,-54]]]},
  soil:{uGrass:'#66863f',uDry:'#8f9a55',uSoil:'#80765e',uRock:'#8b877c',uTree:'#4a6335',uPath:'#aca492'},air:['#86a9c9','#dfe6e8'],sun:[235,36],
  look:{wall:['#d6cdb9',PLAIN],roof:['#5f6468',SLATE],trim:'#e8e2d2',eaves:.3,windows:{wide:1,high:1.4,every:3.2,story:2.8}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The keep of the Lacy family with its twenty corners, inside a curtain wall above the Boyne.','Der Wohnturm der Familie de Lacy mit seinen zwanzig Ecken, in einer Ringmauer über dem Boyne.']]],
  home:[[0,8,0],24,9,88],cover:[[0,8,-4],24,9,80],mini:{view:[[0,2,-10],24,34,240],foot:-10},
  sights:[
    [['From across the Boyne','Von jenseits des Boyne'],[0,6,-20],15,6,150],[['Scar of the lost tower','Narbe des verlorenen Turms'],[-1,11,-12],356,3,42],[['Entrance and forebuilding','Eingang und Vorbau'],[10,6,-10],40,12,44],[['South-western corner','Südwestecke'],[-6,9,6],228,3,52],
    [['Dublin Gate with barbican','Dublintor mit Barbakane'],[41,2,62],150,10,50],[['Trim Gate','Trimtor'],[-37,3,-48],322,14,42],[['Curtain wall in the south','Ringmauer im Süden'],[-26,3,38],205,9,60],[['Tower at the northern corner','Turm an der Nordecke'],[-12,4,-88],310,10,50],[['From above','Von oben'],[0,0,-8],200,50,230]
  ],
  story:[
    ['Hugh de Lacy received the kingdom of Meath from Henry II in 1172 and built a ringwork with a palisade at the ford over the Boyne. The Irish under Rory O’Connor burned it in 1173 or 1174. De Lacy began again in stone, and his son Walter finished the keep about 1206.','Hugh de Lacy erhielt 1172 von Heinrich II. das Königreich Meath und baute an der Furt über den Boyne eine Ringburg mit Palisade. Die Iren unter Rory O’Connor brannten sie 1173 oder 1174 nieder. De Lacy begann in Stein von Neuem, und sein Sohn Walter vollendete den Wohnturm um 1206.'],
    ['Through marriage the castle came to Geoffrey de Geneville and later to the Mortimers. In 1399 Richard II left the young prince Henry here, the later Henry V. After the wars of the 1640s it decayed. The state bought it in 1993, conserved it and opened it in 2000. In 1994 it stood in for York in the film Braveheart.','Durch Heirat kam die Burg an Geoffrey de Geneville und später an die Mortimer. 1399 ließ Richard II. hier den jungen Prinzen Heinrich zurück, den späteren Heinrich V. Nach den Kriegen der 1640er-Jahre verfiel sie. Der Staat kaufte sie 1993, sicherte sie und öffnete sie im Jahr 2000. 1994 stand sie im Film Braveheart für York.']
  ],
  about:['Outlines come from OpenStreetMap. No open laser scan could be read for this place, so heights are scaled from photographs, about one metre off, and the ground is estimated. The keep from the north and the south-west, the Dublin Gate and the tower at the northern corner follow photographs. Other windows, the broken tops of the walls and the scaffold holes are drawn in the same manner, but not one by one. Neighbouring houses are simple bodies with estimated heights and windows added by rule.','Die Umrisse stammen aus OpenStreetMap. Für diesen Ort ließ sich kein offener Laserscan lesen, daher sind die Höhen aus Fotografien abgemessen, auf etwa einen Meter genau, und das Gelände ist geschätzt. Der Wohnturm von Norden und Südwesten, das Dublintor und der Turm an der Nordecke folgen Fotografien. Die übrigen Fenster, die gebrochenen Mauerkronen und die Gerüstlöcher sind in gleicher Art gezeichnet, aber nicht einzeln. Die Nachbarhäuser sind einfache Körper mit geschätzten Höhen und Fenstern nach Regeln.'],
  sources:[['Heritage Ireland, Trim Castle','https://heritageireland.ie/places-to-visit/trim-castle'],['Tuatha, Trim Castle','https://www.tuatha.ie/trim-castle/'],['Archiseek, Trim Castle','https://www.archiseek.com/1220-trim-castle-co-meath/']]
})
