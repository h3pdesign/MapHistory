import {arc,area,DARK,EARTH,grow,middle,PAVING,PLAIN,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort,moved} from './fort.js'
import {props} from './props.js'
import {between,chance} from './ruin.js'
import {southern} from './southern.js'

// The Castle of the Moors above Sintra. Walls, towers, paths and bare rock from OpenStreetMap (ODbL). The heights of the towers
// were worked out from five photographs taken on both hills, in the town and on the Pena Palace; walls, gate, church and rocks by
// hand after photographs. Level 0 is about the battlements of the lowest tower of the northern wall.
// The outer edge of the wall with the level of its walk and how far the ground lies below it, outside and inside.
const LINE=[
  [-24.4,62.4,38.6,7,2],[-12,69,34.5,7,3],[4.1,77.9,27.5,8,4],[16,72,21.5,7,4],[28,65.6,15.5,7,4],[39.5,59.8,11.5,7,4],[46,60.6,10.5,8,4],[49.6,54.4,9.5,8,4],[49.9,36.7,8.5,8,3.5],[51.1,30.4,8.6,8,4],
  [51.1,21.9,8.8,7,4],[56,11,9,6.5,4.5],[60,1.6,9.2,6.5,5],[61.6,-14,9.6,6.2,5.2],[62.2,-21.4,10.2,6.2,5.2],[64.4,-29.8,14,8,4],[68.6,-40.4,22.5,9,4],[71.3,-43.7,25.6,9,2],[76,-44.3,27,10,1.4],[77.1,-53.2,28,12,1],[75.5,-58.9,28.6,13,1],
  [70,-60.4,28.6,13,1],[63,-59.6,26.8,13,3],[54.6,-60.9,25.8,12,3],[46.2,-60.6,26,12,3],[41,-63.1,25.2,11,2],[36,-62.4,24,11,2],[26.6,-62.4,20.6,11,2],[20,-61,15.5,10,2.5],[10,-56.8,9,10,3],[4.3,-48.3,3,9,4],[-2.6,-40.8,-2.4,8,3.2],
  [-15.6,-31.8,-2.2,9,3.4],[-25.9,-24.3,-.6,12,3],[-31.4,-18.6,.6,14,3],[-42.8,-16.5,2.6,16,3],[-49,-16.6,3.8,17,2.6],[-56.1,-14.9,8.4,17,2],[-61,-16.4,11.6,18,2],[-66,-14.4,13.2,19,2],[-69.4,-8.8,18,20,1.2],[-68.9,-3,18.8,16,1.2],
  [-68.9,7,20,11,1],[-64,17.4,23.2,9,1],[-59.8,23,26.4,8,1],[-55,28.6,30,8,1],[-51.3,28.8,31.4,8,1],[-45.9,33,33.8,8,1],[-41.4,39.4,36.6,8,1],[-39.6,46,37.4,8,1],[-38.6,51.4,37.8,8,1.4],[-31.2,53,38.6,8,1]]
const RING=LINE.map(p=>[p[0],p[1]]),BAILEY=[[43.3,-59.6],[43.4,-55.4],[45.1,-51.5],[49.2,-45.5],[52.8,-44.2],[54.1,-46.9],[60.6,-44.4],[64.4,-46.5],[69.1,-44.5],[75,-46],[75.6,-53],[74.4,-57.6],[63,-57.6],[54,-58.6]],SQUARE=[[-24,-22.4],[24,-18.6],[33,-25.6],[26,-38],[12,-47],[1,-39.4],[-14,-28.6]]
const LOW=[[143,-50.4],[156.9,-50.9],[167.5,-46.6],[182.5,-40.7],[186.5,-24.1],[184.3,-20.9],[193.8,-15.2],[199.8,-5.2],[203.1,2],[202,5.5],[203.3,9],[202.6,15.6],[206.8,23.6],[201.8,44.9],[202.7,49.7],[191.9,50.1],[187.3,52.5],[174.3,48.3],[167.2,50.4],[143.7,78.1],[134,80.2],[113.5,88.6],[107.4,99.8],[100.7,111.4],[92.4,110],[82.8,122.8],[67.7,132],[61.5,131.3],[52.8,139.3],[43.7,144.4],[40.9,144.7],[15.9,169.1]]
const CHURCH=[[98.7,9.5],[85.4,11],[86.4,19.8],[100.6,18.2],[100.4,16.4],[105.7,15.8],[105,9.8],[98.8,10.6]],STABLE=[[39.6,-1.5],[49.2,1.2],[56.7,1.4],[58.7,-2.6],[59.4,-9.6],[57.6,-9.8],[51.4,-11.4],[50.3,-13.9],[43.1,-14.2]]
const OUT=RING.map((p,i)=>{const n=RING.length,f=face(RING[(i+n-1)%n],RING[(i+1)%n]);return f.n})
const heights=between([
  ...LINE.flatMap(([x,z,y,out,back],i)=>{const [u,v]=OUT[i];return [[x+u*2.6,z+v*2.6,y-out],[x+u*13,z+v*13,y-out-8],[x-u*5,z-v*5,y-back]]}),
  [28,-46,5],[34,-50,14],[18,-46,-3.6],[35,-24,.2],[0,-12,3],[14,-10,3],[0,0,10],[-14,2,12],[-30,-8,7],[-44,-6,12],[-30,10,20],[-46,8,22],[-40,22,28],[-20,30,32],[-28,44,37],[-10,50,31],[-16,57,36.4],[5,30,26],[5,58,27],[15,15,14],[24,5,8],[31,0,5],[36,3,4.4],[36,12,4.2],[45,-20,3.4],[42,18,4.4],[40,40,7],[28,52,13],[20,45,17],[27,32,13],[44,-33,6],[52,-38,11],[63,-32,8],[58,-42,17],[53,-29,5],[95,14,3.2],[90,24,2.8],[99,23,2.8],[108,21,2.8],[112,13,3],[78,8,3],[74,-8,3.6],[67,-17,4]
],3)
export function land(x,z,natural){
  const d=apart(RING,x,z),inside=within(RING,x,z)
  if(inside){if(within(BAILEY,x,z))return x>63?27:22.6+Math.max(0,x-52)*.12;if(within(SQUARE,x,z))return -5.6}
  const y=heights(x,z);if(inside||d<14)return y
  const t=Math.min(1,(d-14)/40),slope=y*(1-t)+(natural-6)*t,c=within(CHURCH,x,z)?0:Math.min(1,Math.max(0,apart(CHURCH,x,z)-2)/11)
  return 3.1*(1-c)+slope*c
}

export function build(k,ground){
  const {person,tree}=props(k,ground),{pine}=southern(k,ground),{hole}=fort(k,ground),{roll}=k,u=k.using
  const STONE='#a9a294',DARKER='#968f82',PALE='#b9b1a0',WALK='#a89f8c',GRANITE=['#aba69a','#a29d92','#b3ad9f','#aaa08f'],m=mason(k,{stone:STONE,trim:PALE,roof:DARKER,metal:'#4b4a48'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),stone=(draw,ink=STONE)=>u({ink,kind:RUBBLE},draw),turn=r=>area(r)<0?r:[...r].reverse(),both=(...q)=>{k.quad(...q);k.quad(...q.reverse())}
  const sides=ring=>ring.map((p,i)=>face(p,ring[(i+1)%ring.length])),R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  /** A merlon with the low stone pyramid that Ferdinand's masons gave all battlements. */
  const merlon=(ring,y,h=.95)=>{const [x,z]=middle(ring);k.solid(ring,y-.05,y+h);ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%4];loose(PALE,RUBBLE,()=>k.quad([a,y+h,b],[c,y+h,d],[x,y+h+.3,z],[x,y+h+.3,z]))})}
  /** The wall with its walk, which climbs in steps, from point i to point j of the line. */
  const wall=(line,{thick=2.3,sink=2.4,low=true,gap=()=>false,deep=0}={})=>{
    const path=line.map(p=>[p[0],p[1]]),off=d=>moved(path,-d),edge=[0,.55,thick-.4,thick].map(off);let run=0,next=.5
    for(let i=1;i<line.length;i++){
      const long=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]),rise=Math.abs(line[i][2]-line[i-1][2]),n=Math.max(1,Math.round(long/Math.max(1.15,Math.min(3,.3*long/Math.max(.1,rise)))))
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n,q=(e,t)=>mix(edge[e][i-1],edge[e][i],t),y=line[i-1][2]+(line[i][2]-line[i-1][2])*(j+.5)/n,box=(e,g)=>turn([q(e,a),q(e,b),q(g,b),q(g,a)]),M=q(0,.5*(a+b)),I=q(3,.5*(a+b))
        if(gap(...M))continue
        const foot=Math.min(ground(...M),ground(...I),y-3-deep)-sink
        stone(()=>{k.solid(box(0,3),foot,y,{top:[WALK,PAVING]});k.solid(box(0,1),y-.05,y+.95);if(low)k.solid(box(2,3),y-.05,y+.45)})
      }
      const f=face(path[i-1],path[i]);while(next<run+long-.45){const v=next-run,y=line[i-1][2]+(line[i][2]-line[i-1][2])*v/long;if(v>.4&&!gap(...f.at(v)))stone(()=>merlon(R(f,v-.5,v+.5,0,-.55),y+.92,.8+.12*chance(...f.at(v))));next+=1.75}
      run+=long
    }
  }
  /** A tower: walls that lean in a little, an open platform, breast and merlons. */
  const tower=(ring,foot,floor,{lean=.35,each=1.75,ink=STONE,from=0}={})=>{
    const r=turn(ring),base=grow(r,lean);stone(()=>{if(from)k.solid(base,foot,from,{top:[WALK,PAVING]});const n=r.length;k.solid(r,foot,floor,{top:[WALK,PAVING]});k.solid(r,floor-.05,floor+.95,{holes:[grow(r,-.5)]})},ink)
    loose(ink,RUBBLE,()=>r.forEach((p,i)=>{const j=(i+1)%r.length,a=base[i],b=base[j],c=r[j],t=foot+(floor-foot)*.6;k.quad([a[0],foot,a[1]],[b[0],foot,b[1]],[c[0],t,c[1]],[p[0],t,p[1]])}))
    let D=.2;for(const f of sides(r)){while(D<f.long-.3){const a=Math.max(0,D-.1),b=Math.min(f.long,D+.95);if(b-a>.5)stone(()=>merlon(R(f,a,b,0,-.5),floor+.92),ink);D+=each}D=Math.max(.1,D-f.long)}return sides(r)
  }
  const pole=(x,z,y,h,inks)=>{loose('#e8e6e0',PLAIN,()=>k.cone(x,z,.09,.06,y,y+h,6));const w=2.2,e=1.4,p=(s,v)=>[x+s*w*.93,y+h-.15-v*e-s*.25,z+s*w*.36+Math.sin(s*5)*.16];inks.forEach((ink,i)=>loose(ink,PLAIN,()=>{const a=i/inks.length,b=(i+1)/inks.length,c=(a+b)/2;both(p(a,0),p(c,0),p(c,1),p(a,1));both(p(c,0),p(b,0),p(b,1),p(c,1))}))}
  /** A granite boulder worn round. */
  const boulder=(x,z,r,foot,top,{long=1,way=roll()*3}={})=>{const n=8,c=Math.cos(way),s=Math.sin(way),h=top-foot,wob=Array.from({length:n},()=>.82+roll()*.34),tx=(roll()-.5)*r*.5,tz=(roll()-.5)*r*.5,tilt=(roll()-.5)*.22,dome=Math.min(h,r*1.5),ring=(q,e)=>Array.from({length:n},(_,i)=>{const a=-i/n*6.283,w=q*r*(1+(wob[i]-1)*Math.min(1,e*1.6)),p=Math.cos(a)*w*long,v=Math.sin(a)*w;return [x+p*c-v*s+tx*(1-e),top-dome*e+(p*tilt+v*tilt*.6)*(q<1?1:0)-(q<.5?r*.04:0),z+p*s+v*c+tz*(1-e)]}),L=[ring(1.02,1),ring(1.03,.62),ring(.86,.28),ring(.55,.07),ring(.2,0)];if(h>dome)L.unshift(L[0].map(([a,,b])=>[x+(a-x)*1.45-tx*2,foot,z+(b-z)*1.45-tz*2]))
    loose(GRANITE[Math.floor(roll()*4)],PLAIN,()=>{for(let j=0;j<L.length-1;j++)for(let i=0;i<n;i++){const e=(i+1)%n;k.quad(L[j][i],L[j][e],L[j+1][e],L[j+1][i])}k.polygon(L.at(-1))})}
  const part=(a,b)=>LINE.slice(a,b+1)

  named(['Royal Tower','Königsturm'],['The highest point of the castle. King Ferdinand II liked to come here to paint. The tower looks across to the Pena Palace, which he built on the next hill.','Der höchste Punkt der Burg. König Ferdinand II. kam gern zum Malen hierher. Der Turm blickt zum Pena-Palast hinüber, den er auf dem Nachbarberg bauen ließ.'],()=>{
    const T=[[-29.6,54],[-27.4,59.4],[-22.2,57.8],[-23.9,51.4]],f=tower(T,31,43,{lean:.2}),south=f.reduce((a,b)=>b.n[1]>a.n[1]?b:a),east=f.reduce((a,b)=>b.n[0]>a.n[0]?b:a);hole(south,south.long*.6,40.8,.95,2);hole(east,east.long*.45,40.8,.8,1.6);hole(south,south.long*.25,41.2,.35,.6)
    const P=turn([[-38.4,48],[-39,51.8],[-31,53.4],[-29.4,54.2],[-27.4,60.6],[-27,61.9],[-21.4,64.4],[-17,55.2],[-19.4,54.2],[-22,46.4],[-27,45.8],[-30,50.4]]);stone(()=>{k.solid(P,30,39.3,{top:[WALK,PAVING]});for(const e of sides(P)){const [x,z]=e.at(e.long/2);if(z<50.5&&x<-29)continue;k.solid(R(e,-.05,e.long+.05,0,-.5),39.2,40.3);for(let v=.55;v<e.long-.3;v+=1.75)merlon(R(e,v-.5,v+.5,0,-.5),40.27)}})
    pole(-29,57,38.6,10,['#2f63a8','#f2f2ee']);pole(-26.6,60,38.6,10,['#f2f2ee','#c9d3df'])
  })
  named(['South-western wall','Südwestmauer'],['The wall climbs along the bare rock to the Royal Tower. Large 12th-century blocks lie at the foot of the castle walls; their tops are mostly work of the 19th and 20th centuries.','Die Mauer steigt auf dem nackten Fels zum Königsturm hinauf. Unten in den Burgmauern liegen große Quader des 12. Jahrhunderts, oben ist das meiste aus dem 19. und 20. Jahrhundert.'],()=>{
    wall([...part(41,51)],{sink:3});pole(-38.6,49,36,8,['#c33b36','#f2f2ee']);pole(-65,16,21,7,['#c33b36','#f2f2ee'])
  })
  named(['Western tower','Westturm'],['It stands on a crag above the town. From here the guards saw the plain, the coast and the way to Lisbon.','Er steht auf einer Klippe über der Stadt. Von hier sahen die Wächter die Ebene, die Küste und den Weg nach Lissabon.'],()=>{
    const f=tower([[-66.5,-6],[-69.5,-8.7],[-72.2,-5.8],[-69,-2.9]],0,19.6,{lean:.3}),s=f.reduce((a,b)=>b.n[1]>a.n[1]?b:a);hole(s,s.long/2,16,.4,.8);pole(-69.6,-6,19.6,5,['#c33b36','#f2f2ee'])
  })
  named(['Northern wall','Nordmauer'],['From the western crag the wall drops more than 20 metres in steep stairs to the Arms Square and climbs again to the keep. Visitors can walk along the top.','Von der westlichen Klippe fällt die Mauer in steilen Treppen mehr als 20 Meter zum Waffenplatz ab und steigt dann wieder zum Bergfried. Besucher können oben entlanggehen.'],()=>{
    wall(part(29,40),{sink:3});tower([[-48.9,-21.3],[-48.9,-15.4],[-43.6,-15.2],[-45.6,-21.7]],-16,3.2);tower([[-21.5,-31.5],[-17.2,-34.3],[-14.6,-30.4],[-18.9,-27.6]],-12,-1.4);tower([[-67.4,-14.6],[-65,-16],[-62.6,-15.4],[-63,-12.4],[-66.2,-11.6]],-6,13.4)
    pole(-46.4,-19.4,3.2,7,['#f2f2ee','#e4e0cf']);pole(-20.8,-31.6,-1.6,7,['#2e8b57','#2e8b57']);pole(-66,-14.6,13.2,6,['#f2f2ee','#e4e0cf'])
    tower([[15.2,-60.4],[15.2,-55.6],[18.6,-55.4],[18.6,-60.4]],0,17.4,{lean:.25});pole(15.8,-59.8,17.4,6.5,['#f2f2ee','#e4d9b8']);wall(part(24,29),{sink:3})
  })
  const roomWall=(a,b,h,{t=.8}={})=>{const f=face(a,b),n=Math.max(1,Math.round(f.long/1.3));stone(()=>{for(let i=0;i<n;i++){const [x,z]=f.at((i+.5)*f.long/n),y=ground(x,z);k.solid(R(f,i*f.long/n-.02,(i+1)*f.long/n+.02,t/2,-t/2),y-1,y+Math.max(.5,h*(1+.32*chance(x,z))))}},DARKER)}
  named(['Keep and upper ward','Bergfried und Oberburg'],['The last refuge, where the governor lived. Low walls show where rooms stood. Sigurd of Norway is said to have stormed the castle in 1109 on his way to the Holy Land.','Die letzte Zuflucht, hier wohnte der Befehlshaber. Niedrige Mauern zeigen, wo Räume standen. Sigurd von Norwegen soll die Burg 1109 auf seinem Weg ins Heilige Land erstürmt haben.'],()=>{
    wall(part(17,24),{sink:3});const round=[...arc(69.4,-57.8,2.6,330,480,6),[67,-55.6],[66.8,-59.6]],f=tower(round,18,32.6,{lean:.45}),west=f.reduce((a,b)=>b.n[0]<a.n[0]?b:a),south=f.reduce((a,b)=>b.n[1]>a.n[1]?b:a);hole(west,west.long*.5,28.4,.85,1.9,{round:true});hole(south,south.long/2,30.4,.55,.75);hole(west,west.long*.8,30.9,.45,.6);pole(69,-58,32.6,6,['#2f7a45','#c33b36','#c33b36'])
    const q=tower([...arc(44.6,-58.4,2.7,180,360,7),[47.2,-60.8],[47.4,-56.2]],16,30.2,{lean:.3});for(const [n,v,y,w,h,r] of [[[1,0],.5,23.6,.9,2,true],[[0,1],.5,28.2,.5,.8],[[-1,0],.5,28.2,.5,.8],[[1,0],.3,28.2,.5,.8],[[-.7,.7],.5,24,.8,1.9,true]]){const e=q.reduce((a,b)=>b.n[0]*n[0]+b.n[1]*n[1]>a.n[0]*n[0]+a.n[1]*n[1]?b:a);hole(e,e.long*v,y,Math.min(w,e.long*.8),h,{round:r})}pole(43.4,-58,30.2,6.5,['#2f63a8','#f2f2ee','#2f63a8'])
    // The inner wall towards the slope: its outside looks south.
    wall([[43.2,-55.6,24.4],[45,-51.4,24.2],[49.2,-45.2,24],[52.9,-43.9,24.2],[60.4,-44,25],[64.4,-46,25.8],[69.3,-44.2,26.2]],{thick:1.7,low:false,deep:4})
    for(const [a,b,h] of [[[50.6,-60],[50.4,-52.4],1.9],[[50.4,-52.4],[56.4,-51.6],1.6],[[56.4,-51.6],[56.8,-56],2.3],[[53.4,-49.6],[60.4,-49.4],1.3],[[60.4,-49.4],[60.6,-54],2.4],[[46.8,-53.8],[48.6,-50.4],1.7],[[62.6,-52],[62.4,-57.4],1.8]])roomWall(a,b,h)
    loose(WALK,PAVING,()=>{const f=face([50,-46.8],[61,-48.6]);both(...[[0,.7],[f.long,.7],[f.long,-.9],[0,-.9]].map(([v,o])=>{const [x,z]=f.at(v,o);return [x,ground(x,z)+.08,z]}))});stone(()=>{k.solid(turn([[63,-55.4],[67.4,-55],[67.2,-49.6],[63,-50]]),22,28.3,{top:[WALK,PAVING]});k.stairs([61,-50.6,23.6],[63.2,-54.2,28.3],1.3)})
    for(const [x,z,r,h] of [[72,-50.6,3,2.6],[66.4,-47.8,2,1.8],[58.2,-46.4,1.8,1.5]])boulder(x,z,r,ground(x,z)-1,ground(x,z)+h)
  })
  named(['Main gate','Haupttor'],['The path from the church leads up between boulders to this gate. Behind it stands the wall of the former stables.','Der Weg von der Kirche führt zwischen Felsblöcken zu diesem Tor hinauf. Dahinter steht die Mauer der früheren Ställe.'],()=>{
    const a=[61.75,-15.8],b=[62.1,-20.4],f=face(a,b),c=f.long/2,L=f.long,g=4;wall([...part(11,13),[...a,9.7]]);wall([[...b,10.1],...part(14,17)],{sink:3})
    stone(()=>{const at=(v,w,y0,y1)=>k.solid(R(f,v,w,.15,-2.9),y0,y1);at(-.1,c-1.05,0,12.6);at(c+1.05,L+.1,0,12.6);k.solid(R(f,c-1.1,c+1.1,.15,-2.9),g+2.9,12.6,{top:[WALK,PAVING]});const r=R(f,-.1,L+.1,.15,-2.9);k.solid(r,12.5,13.4,{holes:[grow(r,-.5)]});for(const e of sides(r))for(let v=.55;v<e.long;v+=1.45)merlon(R(e,v-.45,Math.min(e.long,v+.45),0,-.5),13.35)})
    loose(PALE,RUBBLE,()=>{arch(f,c,g+1.85,g+1.85,1.05,.42,.24,12)});const back=face(f.at(L,-2.9),f.at(0,-2.9));loose(PALE,RUBBLE,()=>arch(back,c,g+1.9,g+1.9,1.05,.4,.1,12));loose(STONE,RUBBLE,()=>{for(const [e,o] of [[f,.15],[back,0]])for(const s of [-1,1]){const P=Array.from({length:7},(_,i)=>{const t=Math.PI/2*i/6;return [c+s*Math.cos(t)*1.05,g+1.85+Math.sin(t)*1.05]});P.unshift([c+s*1.05,g+2.95]);const Q=P.map(([v,y])=>{const [x,z]=e.at(v,o);return [x,y,z]});k.polygon(Q);k.polygon([Q[0],...Q.slice(1).reverse()])}});loose(WALK,PAVING,()=>both(...[[c-1.05,.3],[c+1.05,.3],[c+1.05,-3],[c-1.05,-3]].map(([v,o])=>{const [x,z]=f.at(v,o);return [x,g+.1,z]})))
    loose('#3f4a44',WOOD,()=>{const p=(o,y)=>{const [x,z]=f.at(c+1,o);return [x,y,z]};both(p(-2.8,g),p(-1.8,g),p(-1.8,g+2.6),p(-2.8,g+2.6))});pole(61,-18.4,12.6,6,['#2e8b57','#2e8b57'])
    tower([[63.4,-22.6],[69.4,-21.5],[72.4,-22.6],[72.4,-24.8],[66.4,-29.8],[63.6,-28]],-4,13.6,{lean:.5})
  })
  named(['Eastern and southern walls','Ost- und Südmauer'],['Rounded and square towers, here called cubelos, strengthen the wall where the slope is gentle.','Runde und eckige Türme, hier Cubelos genannt, verstärken die Mauer dort, wo der Hang flach ist.'],()=>{
    wall(part(8,11),{});wall(part(0,8),{});tower(arc(60.6,2.6,1.45,0,360,12),-3,11,{lean:.2,each:1.3});tower([[46.2,30.4],[51.2,30.4],...arc(51,26.1,4.1,180,0,8).slice(1,-1),[51.2,21.6],[46.2,20.6]],-2,11.4,{lean:.4});tower([[44.8,58.6],[45.2,62],[49.4,60.4],[48.6,57]],-1,12,{lean:.3})
  })
  named(['Arms Square','Waffenplatz'],['The level ground in the dip between the two peaks. A path with a low wall runs above it. Archaeologists have dug here since 1976 and found grain stores cut into the rock, both inside and outside the walls.','Die ebene Fläche in der Senke zwischen den beiden Gipfeln. Oberhalb läuft ein Weg mit niedriger Mauer. Seit 1976 graben hier Archäologen und fanden in den Fels gehauene Getreidespeicher innerhalb und außerhalb der Mauern.'],()=>{
    loose('#b3a585',EARTH,()=>k.lid(turn(grow(turn(SQUARE),-.6)),-5.5));const P=[[-25,-20.9],[-10,-19.8],[8,-18.2],[23.6,-16.9],[33,-24]];for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]);stone(()=>k.solid(R(f,0,f.long+.2,-3.4,-4),-8,-.55),DARKER)}stone(()=>{k.stairs([27.6,-31.6,-5.6],[34.6,-25.6,.2],2.4);k.stairs([-12,-25.4,-5.6],[-20.6,-24.4,-1],1.6)},PALE)
  })
  named(['Former stables','Frühere Ställe'],['The building behind the gate now serves visitors.','Das Gebäude hinter dem Tor dient heute den Besuchern.'],()=>{
    const S=turn(STABLE);stone(()=>k.solid(S,0,6.6),PALE);loose('#b06a49',TILES,()=>{const c=[49.6,-6.6],r=grow(S,.35);r.forEach(([x,z],i)=>{const [a,b]=r[(i+1)%r.length];k.quad([x,6.5,z],[a,6.5,b],[c[0]+(a-c[0])*.2,8.4,c[1]+(b-c[1])*.2],[c[0]+(x-c[0])*.2,8.4,c[1]+(z-c[1])*.2])});k.polygon(r.map(([x,z])=>[c[0]+(x-c[0])*.2,8.4,c[1]+(z-c[1])*.2]))});for(const f of sides(S))if(f.long>6)for(let i=0;i<Math.floor(f.long/3.2);i++)hole(f,(i+.5)*f.long/Math.floor(f.long/3.2),i%2?4.8:4.1,1,i%2?1.2:2)
  })
  named(['Church of São Pedro de Canaferrim','Kirche São Pedro de Canaferrim'],['The first parish church of Sintra, built in the 12th century between the two rings of walls. It served until the 14th century. Its ruin now has a wooden roof and houses an exhibition with finds from the hill.','Die erste Pfarrkirche von Sintra, im 12. Jahrhundert zwischen den beiden Mauerringen gebaut. Sie diente bis ins 14. Jahrhundert. Die Ruine trägt heute ein Dach aus Holz und zeigt Funde vom Burgberg.'],()=>{
    const N=turn([[98.7,9.5],[85.4,11],[86.4,19.8],[100.4,18.2]]),C=turn([[99,10.6],[105,9.8],[105.7,15.8],[100,16.4]]),y=3.1,F=sides(N),pick=(a,b)=>F.reduce((p,q)=>q.n[0]*a+q.n[1]*b>p.n[0]*a+p.n[1]*b?q:p),S=pick(0,1),W=pick(-1,0);stone(()=>{k.solid(N,1,y+4.4);k.solid(C,1,y+3.6)})
    // Boards of dark wood with a jagged lower edge stand in for the lost upper walls.
    loose('#5b4a3c',WOOD,()=>{for(const f of F){const n=Math.round(f.long/.5),gable=Math.abs(f.n[0])>.7;for(let i=0;i<n;i++){const v=(i+.5)*f.long/n,h=gable?2.6*(1-Math.abs(2*v/f.long-1)):0,q=chance(Math.floor(i/5),f.n[0]*9),lowY=y+3.7-Math.max(0,q)*1.5;k.solid(R(f,v-.23,v+.23,.16,.02),lowY,y+5+h)}}});loose('#4c3d32',WOOD,()=>{const n=S.long,p=(v,o,h)=>{const [x,z]=S.at(v,o);return [x,h,z]},w=9.2;for(const [a,b] of [[0,n]]){both(p(a-.1,.2,y+5),p(b+.1,.2,y+5),p(b+.1,-w/2,y+7.7),p(a-.1,-w/2,y+7.7));both(p(a-.1,-w/2,y+7.7),p(b+.1,-w/2,y+7.7),p(b+.1,-w-.2,y+5),p(a-.1,-w-.2,y+5))}for(const v of [0,n])k.polygon([p(v,.1,y+4),p(v,-w,y+4),p(v,-w,y+5),p(v,-w/2,y+7.6),p(v,.1,y+5)]);for(const v of [0,n])k.polygon([p(v,.1,y+4),p(v,-w,y+4),p(v,-w,y+5),p(v,-w/2,y+7.6),p(v,.1,y+5)].reverse())})
    loose('#6a5847',WOOD,()=>k.lid(turn(grow(C,.15)),y+3.7));hole(S,S.long*.46,y+.1,1.25,2.7,{round:true});loose('#cfc4ab',PLAIN,()=>{for(const [r,t] of [[.62,.22],[.84,.24]])arch(S,S.long*.46,y+.1,y+2.18,r,t,.12+r*.1,10)});hole(W,W.long/2,y+.1,1.7,3,{round:true,ink:'#4b5156'});loose('#d8d4c9',PLAIN,()=>arch(W,W.long/2,y+.1,y+2.25,.85,.3,.06,10));const e=sides(C).reduce((p,q)=>q.n[0]>p.n[0]?q:p);hole(e,e.long/2,y+1.3,.22,1.1,{round:true,frame:'#cfc4ab'})
  })
  named(['Second ring of walls','Zweiter Mauerring'],['It enlarged the fortress to protect the people who had settled on the slope. Only its lower courses are left.','Er vergrößerte die Festung, um die Menschen zu schützen, die sich am Hang angesiedelt hatten. Nur seine unteren Lagen sind erhalten.'],()=>{
    for(let i=1;i<LOW.length;i++){const f=face(LOW[i-1],LOW[i]),n=Math.max(1,Math.round(f.long/2.4));stone(()=>{for(let j=0;j<n;j++){const [x,z]=f.at((j+.5)*f.long/n),y=ground(x,z);if(Math.hypot(x-104,z-102)<3)continue;k.solid(R(f,j*f.long/n-.03,(j+1)*f.long/n+.03,.7,-.7),y-2.4,y+1.5+.7*chance(x,z))}},DARKER)}
  })

  // Paths with the edges of the photographs.
  const near=[],way=(pts,w=1,ink='#a79c86')=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),n=Math.ceil(f.long/2.2),q=(a,o)=>{const [x,z]=f.at(a*f.long/n,o);return [x,Math.max(ground(x,z),ground(...f.at(a*f.long/n,0)))+.14,z]};loose(ink,PAVING,()=>{for(let a=0;a<n;a++)k.quad(q(a,w),q(a+1,w),q(a+1,-w),q(a,-w))});for(let a=0;a<=n;a++)near.push(f.at(a*f.long/n))}}
  way([[-28,-18.6],[-21,-17.4],[23.4,-14.6],[28,-16.5],[35,-24],[40,-27],[52,-28.6],[61.6,-29.4],[62.4,-32.4],[60.6,-35.2],[53.6,-38.4],[54.6,-41.2],[58,-42.6]],1.1);way([[35,-24],[44.6,-22],[59.6,-18.4]],1.5);way([[62.4,-18.2],[75,-14.4],[99,-8],[101,-3],[84,5],[78,16],[75,27]],1.3);way([[84,5],[80.6,20],[84,22],[106,16.6],[112,13],[116,15],[125,14],[136,10],[145,3],[154,0],[158,1],[150,12],[140,32],[143,33],[155,23],[169,5],[172,-8],[172,-18],[175,-24],[182,-30]],1.1);way([[42.4,-13.6],[39,-7],[36,3],[35.2,12.5],[37.4,18.9],[43,22.6]],1);way([[106,16.6],[107,23],[100,36],[88,53],[81,55],[70,69],[58,73],[57,80],[60,91],[57,103],[47,116],[48,138],[44,144],[23,171],[-1,223]],1.2)

  // Bare granite, as the map and the photographs show it.
  const lay=(ring,n,r0,r1,{keep=0}={})=>{const x0=Math.min(...ring.map(p=>p[0])),x1=Math.max(...ring.map(p=>p[0])),z0=Math.min(...ring.map(p=>p[1])),z1=Math.max(...ring.map(p=>p[1]));for(let i=0,j=0;i<n&&j<n*8;j++){const x=x0+roll()*(x1-x0),z=z0+roll()*(z1-z0),r=r0+roll()*roll()*(r1-r0);if(!within(ring,x,z)||apart(RING,x,z)<r+keep)continue;const y=ground(x,z);boulder(x,z,r,y-r*.8,y+r*(.55+roll()*.6),{long:1+roll()*.5});near.push([x,z]);i++}}
  named(['Granite of the Serra','Granit der Serra'],['The hills of Sintra are an old body of granite that rain and roots have worn into round blocks. The builders used the largest as foundations.','Die Berge von Sintra sind ein alter Granitkörper, den Regen und Wurzeln zu runden Blöcken abgetragen haben. Die Baumeister nutzten die größten als Fundament.'],()=>{
    lay([[-112,60],[-84,59],[-78,44],[-110,27],[-128,16],[-133,40],[-134,66],[-126,90],[-112,93]],60,1.6,6.5);lay([[-64,93],[-90,100],[-91,116],[-64,118],[-40,122],[-25,134],[-18,120],[-22,105]],58,1.6,6.5);lay([[-75,198],[-60,192],[-55,176],[-70,166],[-91,166],[-88,180]],24,1.4,5);lay([[-10,-55],[14,-59],[24,-72],[57,-76],[64,-88],[44,-106],[40,-90],[16,-90],[-4,-71],[-32,-64]],52,1.4,5.5);lay([[77,-86],[78,-74],[96,-62],[105,-67],[98,-75],[110,-104],[136,-120],[118,-145],[107,-142],[106,-122],[88,-126],[70,-153],[57,-150],[60,-126],[74,-103]],56,1.5,6);lay([[146,-53],[166,-46],[171,-56],[165,-64]],10,1.4,3.6);lay([[-65,48],[-61,39],[-69,32],[-72,20],[-90,20],[-88,33]],16,1.4,5)
    // The crags under the northern wall and the two peaks.
    for(const [x,z,r,foot,top,long,turnBy] of [[-60,-24,6.5,-18,8,1.2,.3],[-52,-26,6,-20,1.5,1.2,.1],[-68,-20,6,-14,11,1.3,.8],[-74,-13,5.5,-10,14.5,1.3,1.2],[-78,-4,6,-8,13,1.3,1.6],[-77,6,5.5,-3,14,1.2,1.7],[-84,-10,6.5,-16,6,1.4,.6],[-92,-12,6,-18,0,1.4,.4],[-68,-31,6,-24,-4,1.3,.2],[-40,-24,4.4,-18,-5,1.2,.1],[-30,-28,4.6,-18,-6,1.3,-.5],[-22,-39,4,-18,-7,1.3,-.6],[-129,-4,9.5,-20,9,1.05,.4],[-138,-2,7.5,-24,-1,1.2,.2],[-120,-10,6,-22,-4,1,.2],[-147,-8,6,-28,-10,1.3,.3],[-112,-14,5.5,-20,-5,1.1,.8],
      [24,-56,4.6,2,16.5,1.4,-.2],[30,-54.6,5,4,20,1.4,-.1],[37,-55,4.6,8,21.5,1.4,0],[20,-50,4,-6,9,1.3,-.4],[27,-49.6,4.4,-4,11,1.4,-.2],[14,-50.4,3.2,-8,5,1.2,-.6],[34,-48,4.4,0,14,1.2,.2],[40,-49,3.6,4,18.4,1,.2],[21,-44,3,-8,2,1.3,0],[45,-44,3.8,6,18,1.3,.6],[52,-41,2.8,10,19,1.3,0],[72,-37,4.4,4,19,1.2,.9],[76,-32,4.6,-2,11.5,1.2,.7],[70.6,-33.6,3,2,16,1,.7],[82,-40,4.5,0,14,1.2,.6],[78,-24.6,3.2,0,8.4,1.3,.4],[76,-29,3.4,0,11,1.2,.6],[80,-50,4.6,6,20,1.2,1.4],[76,-64,5,6,20,1.3,.3],[64,-65,4.6,4,18,1.4,0],[52,-68,4.6,2,16,1.4,0],[38,-68,4.4,0,15,1.4,.1],
      [-24,47,3,33,40,1.3,.5],[-34,45,3,31,38.4,1.2,.5],[-46,28,3.6,24,33,1.3,.7],[-52,20,3.4,20,29,1.3,.8],[-34,60,4.6,24,34.5,1.4,.5],[-28,67,4.4,23,33,1.4,.4],[-46,48,4.4,22,32,1.3,1],[-50,38,4,20,30,1.2,.9],[-60,30,4,16,25,1.2,.9],[-20,8,4,10,18,1.3,.4],[-8,10,3.4,12,20,1.2,.2],[-34,-6,3.4,4,11,1.3,.4],[-12,-8,2.8,2,8.4,1.2,.2],[-42,4,3.4,15,23,1.2,.8],[-28,20,3.6,22,31,1.3,.6]]){if(within(RING,x,z)&&apart(RING,x,z)<r*.5)continue;boulder(x,z,r,foot,top,{long,way:turnBy});near.push([x,z])}
  })
  // The forest that Ferdinand had planted on the bare hill.
  const G=['#4c5f33','#58693a','#435630','#63723f','#6e7a45'],used=(x,z)=>near.some(([a,b])=>Math.abs(a-x)<1.9&&Math.abs(b-z)<1.9),clear=[grow(turn(STABLE),1.5),grow(turn(CHURCH),2.5),SQUARE,BAILEY]
  for(let i=0;i<6500;i++){const inside=i<1100,x=inside?-66+roll()*128:-228+roll()*456,z=inside?-46+roll()*118:-228+roll()*456,d=apart(RING,x,z);if(within(RING,x,z)!==inside||d<(inside?3.6:4.5)||used(x,z)||clear.some(r=>within(r,x,z)))continue
    if((x>82&&x<112&&z>17&&z<52&&Math.abs(x-96)<8+(z-17)*.2)||Math.hypot(x+30,z-54)<13||(x>60&&x<100&&z>-26&&z<-2&&Math.abs(z+22-(x-62)*.3)<8)||(x<-18&&x>-60&&z<-14&&d<7))continue
    const edge=Math.min(1,(d-3)/26),h=inside?3+roll()*3.2+edge*3:3+edge*(5+roll()*6);tree(x,z,{h,kind:inside?(roll()<.42?'bush':roll()<.3?'round':'crown'):roll()<.12?'fir':d<14||roll()<.18?'bush':'crown',ink:G[i%5]})}
  for(const [x,z,h] of [[-12,-4,13],[6,2,12],[-22,16,11],[12,14,13],[38,-36,10],[60,-38,8],[30,20,13],[-4,40,10],[92,-26,14],[110,-2,15],[70,34,14]])if(!used(x,z))pine(x,z,h)
  const COAT=['#3f5a78','#a44b3c','#e3ddd0','#c9824a','#54603f'];for(let i=0;i<26;i++){const t=roll()*360,coat=COAT[i%5];if(i<9){const p=LINE[[45,47,49,34,30,27,25,22,8][i]],n=OUT[[45,47,49,34,30,27,25,22,8][i]];person(p[0]-n[0]*1.2,p[1]-n[1]*1.2,t,{y:p[2]+.02,coat})}else if(i<13)person(-6+roll()*22,-27+roll()*4,t,{y:-5.48,coat});else if(i<16)person(-27+roll()*3,48+roll()*2,t,{y:39.32,coat});else if(i<20)person(54+roll()*6,-54+roll()*4,t,{coat});else{const p=near[Math.floor(roll()*40)];person(p[0],p[1],t,{coat})}}
}

export const castle={
  id:'moorishcastle',name:['Castle of the Moors','Maurenburg'],place:['Sintra, Portugal','Sintra, Portugal'],spot:[-9.3893,38.7925],zero:410,dem:'moorishcastle',usual:2026,seed:53,reach:230,
  soil:{uGrass:'#53643a',uDry:'#6d6d45',uSoil:'#7a6a50',uRock:'#aaa498',uTree:'#4f6136'},sun:[215,42],air:['#76a8da','#e6e9e8'],haze:.00011,
  stages:[[2026,['Today','Heute'],['The castle as Ferdinand II and later restorers left it.','Die Burg, wie Ferdinand II. und spätere Restauratoren sie hinterließen.']]],
  home:[[0,8,0],318,24,190],cover:[[-10,12,4],322,20,150],mini:{view:[[0,8,4],330,34,210],foot:-14},
  sights:[
    [['From the Pena Palace','Vom Pena-Palast'],[-40,24,40],193,5,190],[['From the Royal Tower','Vom Königsturm'],[40,16,-54],222,12,120],[['From the keep','Vom Bergfried'],[-30,14,-4],52,9,120],[['Royal Tower','Königsturm'],[-28,38,54],200,14,52],[['Western crag','Westliche Klippe'],[-68,8,-10],342,4,90],[['Main gate','Haupttor'],[63,8,-20],92,8,34],[['Church between the walls','Kirche zwischen den Mauern'],[95,6,14],196,16,38],[['From above','Von oben'],[0,4,8],180,66,230]
  ],
  cuts:[],
  story:[['Muslims from North Africa and their descendants held this hill from about the 8th or 9th century. From two peaks they watched the plain, the Atlantic and the roads to Lisbon. A settlement grew beside the walls. When Lisbon fell in 1147, Sintra passed to Afonso Henriques, first king of Portugal. Gualdim Pais, a Knight Templar, was put in charge of the town in 1154.','Muslime aus Nordafrika und ihre Nachkommen hielten diesen Berg etwa seit dem 8. oder 9. Jahrhundert. Von zwei Gipfeln überwachten sie die Ebene, den Atlantik und die Wege nach Lissabon. Neben den Mauern wuchs eine Siedlung. Als 1147 Lissabon fiel, kam Sintra an Afonso Henriques, den ersten König von Portugal. 1154 erhielt der Tempelritter Gualdim Pais die Stadt.'],['By the 15th century people had moved down to the town and the castle decayed. In the 19th century King Ferdinand II had the walls repaired and the hill planted, as a romantic ruin in view of his new Pena Palace. Bones found during the work were laid in one tomb, because no one could tell Christians from Muslims.','Im 15. Jahrhundert waren die Menschen in die Stadt hinabgezogen, und die Burg verfiel. Im 19. Jahrhundert ließ König Ferdinand II. die Mauern ausbessern und den Berg bepflanzen, als romantische Ruine in Sichtweite seines neuen Pena-Palasts. Knochen, die dabei zutage kamen, wurden in einem gemeinsamen Grab beigesetzt, denn niemand konnte Christen und Muslime unterscheiden.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']],['é',['Knights Templar','Tempelritter']]],
  about:['Walls, towers, church and paths come from the map. The heights of the towers were worked out from five photographs and may be two metres off; the ground between them is less certain. Walls and buildings follow photographs. Rocks stand where the map shows bare rock, but single blocks and trees are placed freely. The cistern is missing because its exact place is not known to us.','Mauern, Türme, Kirche und Wege stammen aus der Karte. Die Höhen der Türme sind aus fünf Fotografien berechnet und können um zwei Meter abweichen; das Gelände dazwischen ist unsicherer. Mauern und Bauten folgen Fotografien. Felsen stehen dort, wo die Karte nackten Fels zeigt, einzelne Blöcke und Bäume sind frei gesetzt. Die Zisterne fehlt, weil uns ihr genauer Platz nicht bekannt ist.'],
  sources:[['Parques de Sintra: history of the Moorish Castle','https://www.parquesdesintra.pt/en/parks-monuments/the-moorish-castle/history/'],['Parques de Sintra: guide to the castle (PDF)','https://www.parquesdesintra.pt/media/pibbooy3/mouros_eng.pdf'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
