import {BRICK,LEAVES,PAVING,PLAIN,PLASTER,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {between,chance,nearest,ruins} from './ruin.js'

// Hammershus, the ruin on its cliff on Bornholm. Outlines of all walls, towers, ponds, paths and the coast from OpenStreetMap in metres around
// 14.7553 E, 55.2709 N; heights by scale from photographs of the east side, the south side and from the air. Level 0 is the yard of
// the main ward, 68 m above the sea.
const SEA=-68,POND=-1.9,MERE=-7.6,ROAD=-17.5
const coast=[[-330,625],[-302,561],[-261,451],[-205,348],[-172,277],[-170,248],[-192,219],[-213,201],[-203,185],[-215,177],[-216,154],[-211,150],[-217,127],[-216,112],[-187,79],[-174,58],[-187,39],[-185,17],[-203,-17],[-192,-31],[-178,-58],[-142,-78],[-131,-94],[-138,-134],[-172,-128],[-169,-141],[-179,-163],[-168,-176],[-179,-185],[-149,-195],[-161,-215],[-157,-228],[-141,-226],[-131,-257],[-142,-270],[-127,-272],[-128,-300],[-119,-314],[-116,-340],[-105,-355],[-72,-352],[-85,-387],[-72,-406],[-48,-396],[-69,-417],[-57,-466],[-34,-499],[-31,-536],[-9,-564],[-1,-604],[18,-629],[-16,-687],[-31,-700]]
const sea=[[-2000,625],...coast,[-31,-2000],[-2000,-2000]]
const pond=[[-47.5,-21.6],[-49.3,-18.6],[-48.4,-15.7],[-43.3,-10.6],[-38.2,-10.8],[-34,-12.3],[-30,-16.6],[-29.6,-21.7],[-31.7,-25.1],[-36.7,-26.4],[-43.3,-26.4]]
const mere=[[5.5,-117.5],[2.4,-111.6],[2,-108.2],[6.1,-107.3],[8.3,-104.7],[7.2,-99.9],[12.9,-97.7],[16,-98.9],[22.4,-95.5],[25.2,-99.6],[23.9,-108.6],[22,-113.7],[15.3,-120.1],[11.5,-121.1],[8.6,-120.7]]
/* The main ward inside its ring wall, and the ground at some places in it and at the foot of its walls outside. */
const ward=[[67.4,-17.5],[34.7,29],[13.9,56.7],[10.2,60.5],[-23.8,79.9],[-39.2,90.2],[-49.4,80.8],[-58.5,66.9],[-60.5,60.6],[-65.2,40],[-71.2,-23.9],[-66.5,-25.6],[-16.7,-54.6],[16.8,-75.1],[21.1,-77.5],[29.8,-81.3],[24.6,-90.1],[28.3,-91.7],[39.6,-95.3],[42.5,-86.8],[46.9,-76.8],[58.5,-50.6],[69,-27.1],[72.9,-21.5]]
const inside=between([[60,-25,-1.2],[50,-30,.4],[48,-50,1],[42,-65,1],[33,-68,.2],[21,-73,-.8],[35,-89,-1.5],[10,-60,0],[-15,-47,-.6],[-40,-32,-1.4],[-62,-20,-2.2],[-40,-18,-1.6],[-20,-20,0],[10,-25,1.2],[25,-5,1.8],[45,0,.6],[56,-12,-.6],[0,8,2.4],[-10,0,1.4],[-30,8,.6],[-50,0,-1.2],[-60,20,-1.6],[-46,28,.4],[-45,48,.8],[-38,49,2.6],[-26,38,4],[-12,31,4],[-4,16,4],[-22,24,4],[-33,30,3.6],[-36,40,3.4],[-14,42,3.8],[5,30,2.2],[20,20,1.4],[30,18,.8],[14,44,.6],[4,52,.4],[-14,58,1],[-30,66,.4],[-54,60,-1],[-45,74,-1],[-38,82,-1.6]])
const foot=between([[74,-18,-4.4],[72,-30,-3.4],[64,-46,-1.6],[60,-52,-.8],[51,-74,-.8],[46,-90,-3],[41,-98,-5.4],[27,-95,-7.4],[21,-88,-5.6],[23,-80,-2.4],[14,-78,-2.6],[-20,-60,-2.6],[-45,-42,-4],[-68,-28,-6.4],[-75,-20,-9],[-73,0,-9.4],[-70,20,-9],[-68,40,-8],[-65,60,-7],[-52,82,-7.4],[-39,94,-7],[-20,82,-4.4],[12,64,-3.6],[18,56,-3.4],[38,32,-3.6],[56,5,-4]],2)
const PATHS=[[[141,-109.5],[128,-103],[110,-99.4]],[[110,-99.4],[99,-101.5],[96,-104],[92,-107],[84,-128],[79,-135],[69,-140],[47,-144],[38,-153],[31,-153],[20,-149.5],[7,-151],[-7,-145],[-12,-139],[-16,-130],[-17,-110],[-10,-100],[-8,-85],[0,-80],[13,-80],[18.7,-77.5],[24,-68]],[[96,-104],[88,-97],[77,-99],[73,-97],[80,-80],[81,-62],[74.5,-50],[75,-41],[71.5,-31]],[[66,-28],[62,-26],[50,-24],[50,-33],[42,-50],[34,-63],[24,-68],[10,-57],[4,-37],[2,-18],[3.5,4],[3,12]],[[50,-24],[45,-8],[36,3],[26,13],[14,32],[-3,58],[-23,74],[-35,77],[-45,73],[-49,61],[-42,45],[-37,48.6]],[[10,-57],[-10,-42],[-17,-33],[-42,15],[-44,22],[-42,45]]]
const road=between([[141,-109,-17.9],[128,-103,ROAD],[110,-99.4,ROAD],[99,-101.5,-15.8],[92,-107,-14.4],[88,-97,-12.6],[77,-99,-9.8],[80,-80,-8.4],[81,-62,-7.6],[74.5,-50,-6.2],[75,-41,-5.4],[71.5,-31,-3.6]],3)
const steep=PATHS[0].concat([[104,-100],[99,-101.5],[96,-104],[88,-97],[77,-99],[73,-97],[80,-80],[81,-62],[74.5,-50],[75,-41],[71.5,-31]])
const gorge=[[108,-160],[111,-141],[119,-110],[119.5,-92],[131,-76],[152,-60]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
export function land(x,z,natural){
  const calm=Math.abs(x-40)<110&&Math.abs(z+100)<60?soft(Math.min(...PATHS.slice(1,3).map(p=>nearest(p,x,z).d)),2.5,7):1,rough=calm*chance(Math.round(x/2.7),Math.round(z/2.7),2),R=Math.hypot(x,z),inSea=R<700&&within(sea,x,z)
  if(inSea)return SEA-1-Math.min(8,nearest(coast,x,z).d*.3)
  if(R>=700)return natural<SEA+1.4&&x<0?SEA-4:natural
  let y=natural
  // The wood in the valley stands in the elevation model.
  if(x>105||z>105)y-=3*soft(Math.max(x-105,z-105),0,40)
  // Steep granite at the shore.
  if(x<20){const c=nearest(coast,x,z).d;if(c<46){const top=Math.max(y,SEA+17+5*chance(Math.round(z/14),1));y=mix(mix(SEA+1+rough,top+rough*.7,soft(c+rough*2,.5,10)),y,soft(c,18,46))}}
  if(R<190){
    const w=nearest(ward,x,z,true).d
    if(within(ward,x,z))y=mix(foot(x,z),inside(x,z),soft(w,.3,1.7))
    else y=mix(foot(x,z)+rough*.25*soft(w,1,4),y+rough*.55*soft(w,3,12),soft(w,1.5,17))
    const g=nearest(gorge,x,z).d;if(g<16)y=Math.min(y,mix(-25.4,y,soft(g,2.5,12)))
    const p=nearest(steep,x,z).d;if(p<9&&!within(ward,x,z)){const r=road(x,z),keep=soft(p,2.4,9);if(x>112.5&&x<127.5)y=Math.min(y,ROAD-1.2);else y=mix(r,y,keep)}
    for(const [q,h] of [[pond,POND],[mere,MERE]]){const d=nearest(q,x,z,true).d;if(within(q,x,z))y=h-Math.min(1.1,.2+d*.35);else if(d<7)y=mix(h+.12,y,soft(d,.4,7))}
  }
  return y
}
const STONE='#c0b19c',RED='#b07c67',MOSS='#a99b58',PINK='#b89a86'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:'#777',metal:'#444'}),n=nordic(k,m,{brick:RED,pale:RED,tile:RED,iron:'#3c3c3a'}),{loose}=m,{wall:raw,crag}=ruins(k,ground),{person,tree}=props(k,ground),{roll}=k
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),stone=(draw,ink=STONE)=>k.using({ink,kind:PLASTER},()=>{const old=clad;clad=ink===PINK?PINKS:FIELD;draw();clad=old}),red=(draw,ink=RED)=>k.using({ink,kind:BRICK},()=>{const old=clad;clad=null;draw();clad=old}),R=(a,b)=>a+(b-a)*roll()
  /* Field stones over both faces of a wall: uneven stones in rows, up to its broken top and not over its openings. */
  const FIELD=['#a89a87','#b8a894','#9b8f80','#ab8f7c','#bcae99','#938a7d','#a5937f','#b39f89'],PINKS=['#b3988a','#a78a79','#bba592','#9c8f84','#b09078','#b8a28d'];let clad=null
  const cobble=(f,tops,low,skip)=>{const size=.62;for(let y0=Math.floor(low),r=0;y0<30;y0+=.47,r++){let any=false;for(let u=.1+(r%2)*.3;u<f.long-.3;u+=size){const [x,z]=f.at(u+.3,0),t=tops(x,z)-.42;if(y0>t)continue;any=true;if(y0+.5<ground(...f.at(u+.3,.2))-.1)continue
    const c=[u+.31+R(-.07,.07),y0+.24+R(-.05,.05)];if(skip.some(([a,b,d,e])=>c[0]+.3>a&&c[0]-.3<d&&c[1]+.24>b&&c[1]-.24<e))continue
    const w=R(.27,.37),h=R(.21,.28),q=Array.from({length:6},(_,i)=>{const a=i*1.0472+R(-.25,.25);return [c[0]+Math.cos(a)*w*R(.85,1.1),Math.min(t+.3,c[1]+Math.sin(a)*h*R(.9,1.15))]});loose(clad[Math.floor(roll()*clad.length)],PLAIN,()=>n.sheet(f,q,.04))}if(!any)break}}
  const wall=(ring,top,o={})=>{raw(ring,top,o);if(!clad)return;const tops=between(top),low=typeof o.foot==='number'?o.foot:null
    for(const [r,out] of [[ring,true],...(o.inner||[]).map(q=>[q,false])]){const same=r.reduce((a,p,i)=>{const q=r[(i+1)%r.length];return a+p[0]*q[1]-q[0]*p[1]},0)<0;r.forEach((p,i)=>{const q=r[(i+1)%r.length],f=(same===out)?face(p,q):face(q,p);if(f.long<.9)return;cobble(f,tops,low??Math.min(ground(...p),ground(...q))-.5,(o.windows||[]).flatMap(([x,z,y,w,h])=>{const u=(x-f.at(0)[0])*(f.at(1)[0]-f.at(0)[0])+(z-f.at(0)[1])*(f.at(1)[1]-f.at(0)[1]),[a,b]=f.at(u);return Math.hypot(a-x,b-z)<3.2?[[u-w/2,y,u+w/2,y+h]]:[]}))})}}
  const line=(a,b,thick,top,more)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*thick/2,z=(b[0]-a[0])/l*thick/2;wall([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],top,more)}
  /* Older and lighter bricks, stones and lichen strewn over a face that nothing covers. */
  const flecks=(f,u0,u1,y0,y1,many,inks,skip=[],o=.03)=>{for(let i=0;i<many;i++){const w=R(.25,.8),h=R(.12,.34),u=R(u0,u1-w),y=R(y0,y1-h);if(skip.some(([a,b,c,d])=>u<c&&u+w>a&&y<d&&y+h>b))continue;loose(inks[i%inks.length],PLAIN,()=>n.sheet(f,[[u,y],[u+w,y],[u+w,y+h],[u,y+h]],o))}}
  const BRICKS=['#9c6551','#b98470','#8d5a49','#c0907b','#a46f5a'],STONES=['#8f8274','#c6b7a3','#a3796a','#958d80','#b8a487','#7d766c']
  /* Windows as places in the plan: [u, sill, wide, high, kind] along a face. */
  const open=(f,list,o=0)=>list.map(([u,...q])=>[...f.at(u,o),...q]),holes=list=>list.map(([u,y,w,h])=>[u-w/2-.25,y-.25,u+w/2+.25,y+h+.4])
  /* Bricks around an opening. */
  const rim=(f,list,ink=RED,o=.05)=>loose(ink,BRICK,()=>{for(const [u,y,w,h,kind] of list){for(const s of [-1,1])m.block(f,Math.min(u+s*w/2,u+s*(w/2+.2)),Math.max(u+s*w/2,u+s*(w/2+.2)),y,y+h-(kind==='round'?w/2:0),o);if(kind==='round')m.arch(f,u,y+h-w/2,y+h-w/2,w/2,.24,o,8);else m.block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.22,o)}})
  /** A broken wall along places [x, z, height over the ground]; what it stands on may fall away to one side. */
  const run=(path,thick=1.6,more={})=>{for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=thick*.42/l,h=p=>typeof p[2]==='string'?+p[2]:ground(p[0],p[1])+p[2];line([a[0]-(b[0]-a[0])*e,a[1]-(b[1]-a[1])*e],[b[0]+(b[0]-a[0])*e,b[1]+(b[1]-a[1])*e],thick,[[a[0],a[1],h(a)],[b[0],b[1],h(b)]],{rag:.45,step:1.5,seed:i,sink:5,...more})}}
  const inset=(ring,t)=>{const c=ring.reduce((s,p)=>[s[0]+p[0]/ring.length,s[1]+p[1]/ring.length],[0,0]);return ring.map(p=>{const d=Math.hypot(p[0]-c[0],p[1]-c[1]);return [p[0]-(p[0]-c[0])/d*t*1.4,p[1]-(p[1]-c[1])/d*t*1.4]})}

  story(['Mantel Tower','Manteltårnet'],['The Mantel Tower stands in the oldest part of the castle. Its lower half is of field stones and its upper half of brick. The king’s daughter Leonora Christina and her husband Corfitz Ulfeldt were held prisoner in it in 1660 and 1661.','Der Turm steht im ältesten Teil der Burg, unten aus Feldstein, oben aus Backstein. 1660 und 1661 waren hier die Königstochter Leonora Christina und ihr Mann Corfitz Ulfeldt gefangen.'],()=>{
    const r=[[-7.4,26.9],[4.1,21.6],[-.7,11.3],[-12.1,16.5]],i=inset(r,2.1),[S,E,N,W]=r.map((p,j)=>face(p,r[(j+1)%4])),mid=13.1
    const low={S:[[8.6,4,1.8,2.7,'round'],[9.4,8,.8,1.2],[4,10.4,1.1,1.4],[9.2,10.8,.8,1.2,'round']],E:[[2.4,10,.8,1.1],[5.6,10.1,.9,1.2],[8.6,10,.7,1],[4,6.8,.6,1]],N:[[3.4,9.9,.8,1.3],[8.4,10,.8,1.2]],W:[[7.2,10.6,1.1,1.3],[2.5,8.6,.8,1.4,'round'],[4.6,6.6,.7,1]]}
    const top={S:[[4.3,19,.8,1.2,'round'],[9,18.9,.8,1.2,'round'],[5.2,16.4,.6,1],[9.4,16.2,.6,1],[2.2,14,.5,.9],[5.6,13.9,.5,.9],[9.6,14,.6,1]],E:[[2.2,19,.7,1.1,'round'],[6,19,.7,1.1,'round'],[9.2,18.9,.7,1.1,'round'],[7.1,14.4,1.1,1.7],[3.2,16.6,.5,.8]],N:[[2.4,18.9,.7,1.1,'round'],[6.2,19,.7,1.1,'round'],[10.2,18.8,.7,1.1,'round'],[4,13.7,1.2,1.7],[9.8,13.7,1.2,1.7],[7,16.3,.5,.8]],W:[[2,18.7,.7,1.2,'round'],[6.7,19,.7,1.2,'round'],[8.9,18.9,.7,1.2,'round'],[2.6,16.3,.6,1],[7.6,16.4,.6,1],[2.3,13.5,.7,1.9],[7.3,13.8,.5,.9]]}
    const F={S,E,N,W},all=w=>Object.entries(w).flatMap(([j,l])=>open(F[j],l))
    stone(()=>wall(r,mid,{rag:0,inner:[i],foot:1,windows:all(low)}));red(()=>wall(r,20.9,{rag:.42,step:1.1,inner:[i],foot:mid-.02,windows:all(top)}))
    for(const j of 'SENW'){rim(F[j],low[j]);flecks(F[j],.3,F[j].long-.3,mid,20,170,BRICKS,holes(top[j]));loose('#2b2523',PLAIN,()=>{for(const y of [15.6,18.2])for(let u=1;u<F[j].long-.6;u+=1.9)n.sheet(F[j],[[u,y],[u+.16,y],[u+.16,y+.17],[u,y+.17]],.035)})}
    k.using({ink:'#6d5642',kind:WOOD},()=>{k.solid(i,8.9,9.15);k.solid(i,13,13.2)})
  })
  story(['Mantel court','Mantelhof'],['The inner castle. Around a narrow yard stood houses of up to three storeys, whose outer walls were two metres thick.','Die innere Burg. Um einen schmalen Hof standen Häuser mit bis zu drei Geschossen, deren Außenmauern zwei Meter dick waren.'],()=>{
    const slots=(a,b,list)=>open(face(a,b),list)
    stone(()=>{
      // The south side, high and of large field stones, and the bay of brick in the north.
      const a=[-25.2,53.4],b=[-4.6,39.2];line(a,b,2,[[...a,6.2],[-19,49,8.2],[-14,45.6,7.8],[-9,42.2,8.8],[...b,7.6]],{rag:.5,foot:-1,windows:slots(a,b,[[7,4.4,.6,1.2],[13,4.6,.7,1.3,'round'],[19,5,.8,1.1]])})
      run([[-5.7,40.4,'7.4'],[-.9,36.6,'5.4'],[.2,33.1,'4.8'],[-.3,25.1,'6']],1.6);run([[-36.8,50.1,'5.6'],[-31,52,'5'],[-25.2,53.4,'6']],1.7);wall([[-26.5,53.6],[-28.4,57.7],[-29.6,58.5],[-31.3,58.8],[-33.1,58],[-34.2,55.9],[-33.6,51.1]].reverse(),[[-27,55,8.6],[-31,58,9.4],[-34,55,7.8]],{rag:.7,inner:[[[-28,54.4],[-29.3,56.8],[-31.2,57.4],[-32.6,55.6],[-32.2,53]]],windows:[[-31,58.8,3,1,.7],[-34,55,5.4,.8,.7],[-28.4,57.7,5.6,.8,.7],[-30.2,58.7,7,.7,.6]]})
      const c=[-14.6,13.6],d=[-33.6,24.8];line(d.map((v,i)=>v+(i?-.2:.2)),c,2,[[...d,8.4],[-28,21.5,7.8],[-22,18,9.2],[-17,15,8.6],[...c,7]].map(p=>p),{rag:.55,foot:-1.4,windows:slots(c,d,[[5,5,.6,1.2],[10,5.2,.8,1.1],[15,5,.6,1.2],[8,2.6,.7,.8]])})
      run([[-13.8,12.5,'7'],[-9.6,8.7,'6.6'],[-5.7,5.2,'6.4'],[-3,5,'5.6'],[-.5,7,'5'],[.4,9.1,'5.2'],[-.7,11.3,'6']],1.5,{sink:4})
      run([[-40.1,35.9,'8.2'],[-39,46.5,'7.4']],1.9,{windows:[[-39.6,40,5,.8,1.2],[-39.2,44,4.8,.8,1.2]]});run([[-30.7,40.8,'6.6'],[-32.1,33.6,'5.4']],1.3);run([[-39,46.5,'7.2'],[-30.7,40.8,'5.6']],1.4)
      run([[-13.7,21,'6.2'],[-26.7,28.7,'5.8']],1.3,{windows:[[-17,23,4.1,1.1,1.6,'round'],[-23,26.5,4.1,1.1,1.6,'round']]});run([[-26.7,28.7,'6'],[-30.2,30.9,'5.4'],[-34.2,24.2,'8']],1.2);run([[-30.7,22.1,'7.6'],[-26.7,28.7,'5.2']],1);run([[-40.1,35.9,'7.6'],[-30.3,33.1,'5.6']],1.2)
      run([[-6.4,32.6,'6.4'],[-18.7,41.8,'5.8'],[-24.7,45.4,'5.2']],1.3,{windows:[[-10,35.4,4.1,1,1.7,'round'],[-15,39,4.1,1,1.7,'round']]});for(const [p,q] of [[[-16.5,40.2],[-13,45.3]],[[-9.9,35.5],[-6.4,40.8]]])run([[...p,'5.8'],[...q,'7']],1);run([[-7,31.6,'6.6'],[-4.4,27.1,'7']],1.2);run([[-24.7,45.4,'5'],[-30.5,44.7,'4.8'],[-36.8,50.1,'5.4']],1.2)
      wall([[-23.2,42.5],[-22.2,43.9],[-18.7,41.8],[-20.4,39.6],[-21.9,39.3],[-23,40],[-23.5,41.3]],5.6,{rag:.6})
    })
    red(()=>{run([[-34.6,23.8,'8.8'],[-39.3,28.6,'9.2'],[-40.5,31,'8.8'],[-40.1,35.9,'8.4']],2,{windows:[[-37,26.2,5.2,1,1.5,'round']]})});stone(()=>{run([[-35.4,23.2,'2.4'],[-40.2,28,'2.6'],[-41.4,31,'2.2']],1.2)},PINK)
  })

  /* The magazine: brick outside, field stones inside, only its east wall still stands to the full height. */
  const A=[58.5,-50.6],B=[46.9,-76.8],MZ=face(A,B),MW=face(B,A)
  story(['Magazine','Magazin'],['The high wall is what is left of the large store house in the castle yard. Rows of holes on its inner side show where the beams of the floors lay.','Die hohe Mauer ist der Rest des großen Speichers im Burghof. Reihen von Löchern an der Innenseite zeigen, wo die Balken der Böden lagen.'],()=>{
    const L=MZ.long,out=(u,o)=>MZ.at(u,o),slim=[[12.6,9.1,.32,1],[16.6,9.2,.32,1],[20.6,9.1,.32,1],[25,9,.32,1],[14.6,6.4,.36,.9],[18.9,6.3,.36,.9],[23.4,6.4,.36,.9],[16.4,4.2,.36,.9],[21.6,4.3,.36,.9]]
    const deep=slim.map(([u,y,,h])=>[u,y-.15,1.25,h+.35,'round']),top=[[...out(0,0),13.1],[...out(6,0),13.4],[...out(9,0),13],[...out(18,0),12.9],[...out(L,0),12.6]]
    red(()=>line(out(0,-.45),out(L,-.45),.9,top,{rag:.16,foot:-4,windows:open(MZ,slim)}));stone(()=>line(out(.2,-1.6),out(L-.2,-1.6),1.4,top.map(([x,z,y])=>[x,z,y-.1]),{rag:.22,foot:-1,windows:open(MZ,deep,-2.3)}))
    // The thicker foot outside, the great buttress and the bricks around the niches inside.
    red(()=>{line(out(0,.18),out(5.9,.18),.4,[[...out(0,0),5],[...out(6,0),5.4]],{rag:.12,foot:-4});line(out(10.4,.18),out(L,.18),.4,[[...out(10,0),5.5],[...out(L,0),6.1]],{rag:.12,foot:-4,windows:open(MZ,slim.filter(w=>w[1]<5&&w[0]>10))})},'#a8705b')
    stone(()=>{const g=[[5.9,10.5,1.95,3.4],[6.1,10.3,1.6,6.6],[6.3,10.1,1.2,9.6],[6.5,9.9,.8,12]];for(const [a,b,o,y] of g)wall([out(a,0),out(a,o),out(b,o),out(b,0)],y,{rag:0,foot:-5})});loose('#a2917c',PLAIN,()=>{for(const [y,o,q] of [[3.4,1.95,1.6],[6.6,1.6,1.2],[9.6,1.2,.8],[12,.8,0]])k.quad(n.at(MZ,6,y-.02,o+.05),n.at(MZ,10.4,y-.02,o+.05),n.at(MZ,10.3,y+.5,q),n.at(MZ,6.1,y+.5,q))})
    flecks(MZ,.3,5.8,5.8,12.6,120,BRICKS,holes(slim));flecks(MZ,10.7,L-.3,6.3,12.3,430,BRICKS,holes(slim));flecks(MZ,10.7,L-.3,0,5.3,300,BRICKS,holes(slim),.42)
    const I=MW.part(0,L,2.3),flip=l=>l.map(([u,...q])=>[L-u,...q]);rim(I,flip(deep));flecks(I,1,L-1,9.4,12.4,130,[MOSS,'#b3a566','#9c9058'],holes(flip(deep)),.06);loose('#a5664f',BRICK,()=>{for(const [y0,y1] of [[3.1,3.9],[1.9,2.5]])for(let u=1;u<L-1.5;u+=1.1)if(!holes(flip(deep)).some(([a,b,c,d])=>u<c&&u+1.1>a&&y0<d&&y1>b))m.block(I,u,u+1.12,y0,y1,.04)})
    loose('#2b2523',PLAIN,()=>{for(const y of [8.35,5.75,3.95])for(let u=1.2;u<L-1;u+=1.05)if(!holes(flip(deep)).some(([a,b,c,d])=>u+.2>a&&u<c&&y<d&&y+.22>b))n.sheet(I,[[u,y],[u+.22,y],[u+.22,y+.24],[u,y+.24]],.06)})
    for(let i=0;i<150;i++){const u=R(.3,L-.6),o=R(-2.2,-.1);loose([MOSS,'#b8a85e','#8f8750'][i%3],PLAIN,()=>k.box(MZ.frame(u,o),R(.4,.9),R(.2,.5),12.4,12.75+(u<8?.35:0)))}
    // The south wall falls away to the west.
    const C=[46.3,-53],f=face(C,A),T=[[...A,13],[55.5,-51.2,11.6],[52.6,-51.8,8.4],[49.6,-52.4,5.2],[...C,3]];red(()=>line(f.at(0,-.45),f.at(12,-.45),.9,T,{rag:.45,foot:-2,step:.9}));stone(()=>line(f.at(.2,-1.5),f.at(10,-1.5),1.2,T.map(([x,z,y])=>[x,z,y-.2]),{rag:.5,foot:-1,step:.9}));flecks(f,7,11.8,.6,8,90,BRICKS)
    stone(()=>{run([[46.6,-54.4,'2.6'],[45.4,-55.1,'3.2'],[43,-54.3,'3'],[41.9,-56.5,'3.4'],[44.2,-57.6,'2.8']],1.2);run([[44.2,-57.6,2],[42.4,-61.6,2.6]],1.3);run([[41.6,-63.4,2.2],[40,-67,1.6]],1.3);run([[39.2,-68.8,2.4],[37.3,-73.1,3]],1.3);run([[37.3,-73.1,'3.8'],[42,-74.9,'4.2'],[46.2,-76.6,'6']],1.5,{windows:[[41,-74.6,1.1,1.1,1.8,'round']]})})
  })
  story(['Northern building','Nordbau'],['A strong building with vaults joins the magazine in the north. Visitors look over the island from its top.','Ein starker Bau mit Gewölben schließt im Norden an das Magazin an. Von oben blicken Besucher über die Insel.'],()=>{
    const r=[[33.5,-82.9],[37.3,-73.1],[46.9,-76.8],[42.5,-86.8]],w=face([33.5,-82.9].map((v,i)=>v),[37.3,-73.1]);stone(()=>{wall(r,[[33.5,-82.9,4.2],[37.3,-73.1,4.6],[46.9,-76.8,5.4],[42.5,-86.8,5]],{rag:.25,foot:-7,windows:[[34.6,-80.2,.2,1.6,2.3,'round','dark',.9],[36.2,-76,.4,1.1,1.7,'round','dark',.8],[38,-85,1.6,1,1,'rect','dark',.6],[45,-81.4,1.4,.8,.9,'rect','dark',.6]]});run([[42.5,-86.8,'5.6'],[46.9,-76.8,'6']],.8,{foot:3,rag:.3})},PINK)
    k.using({ink:'#a89c74',kind:PLAIN,loose:true},()=>k.polygon([[34.2,4.85,-82.6],[37.7,5,-73.8],[46.2,5.7,-77],[42,5.5,-86.1]]));loose('#4a4a48',WOOD,()=>{const q=[[34,-82.6],[42.2,-86.2]];for(let i=0;i<=8;i++){const x=q[0][0]+(q[1][0]-q[0][0])*i/8,z=q[0][1]+(q[1][1]-q[0][1])*i/8;k.beam([x,4.5,z],[x,6.1,z],.06)}for(const y of [5.6,6.1])k.beam([34,y,-82.6],[42.2,y,-86.2],.05)})
    for(const [x,z] of [[39,-83.6],[41,-84.4],[36.6,-80.6]])person(x,z,200,{y:5.3,coat:['#a8322b','#2f4d6b','#ddd'][Math.floor(roll()*3)]})
    // The outer wall of brick with stone buttresses below, its top worn to a curve.
    red(()=>run([[29.8,-81.3,'1.2'],[27,-86,'-.4'],[24.6,-90.1,'-3.2']],1.6,{foot:-10}));red(()=>line([25.4,-91],[39.6,-95.3],1.8,[[25.4,-91,-3.4],[28,-91.8,-1.2],[31.5,-92.9,.9],[35,-94,.6],[37.6,-94.7,-.8],[39.6,-95.3,-2.6]],{rag:.25,foot:-12}));stone(()=>{run([[39.6,-95.3,'-1.8'],[42.5,-86.8,'3.4']],1.8,{foot:-10});for(const [x,z,h] of [[26.6,-92.4,-3],[31.4,-94,-1.8],[38.6,-96,-3.4]])wall([[x-.8,z+.9],[x+.8,z+.4],[x+.4,z-1.1],[x-1.2,z-.6]],h,{rag:.5,foot:-12})})
  })
  story(['Curtain and Blomme Tower','Ringmauer und Blommetårnet'],['Blommetårnet guards the gate into the castle yard. Its two stepped gables stand out against the sky.','Der Blommetårnet sichert das Tor in den Burghof. Seine beiden Staffelgiebel heben sich gegen den Himmel ab.'],()=>{
    const r=[[67.4,-17.5],[72.9,-21.5],[69,-27.1],[63.4,-23.2]],i=inset(r,1.1),[SE,NE,NW,SW]=r.map((p,j)=>face(p,r[(j+1)%4])),mid=4.1,eaves=7.7
    const lo=[[[1.8,1.6,.35,.8],[4.8,1.6,.35,.8],[3.4,-1,.35,.8]],[[1.6,1.6,.35,.8],[4.7,1.6,.35,.8],[3.3,-1.6,.35,.8]],[[3.4,-1,1.2,2.1,'round']],[[3.2,1.4,.9,1.5,'round'],[5.4,-.6,.9,1.8,'round']]],hi=[[[3.4,5,.45,.9]],[[2,4.9,.8,1.6,'round'],[5.2,5,.45,.8]],[[2.2,4.9,.7,1.2,'round'],[4.8,5,.5,.8]],[[2.4,4.8,.8,1.5,'round'],[4.9,5,.5,.9]]],F=[SE,NE,NW,SW]
    red(()=>wall(r,mid,{rag:0,inner:[i],foot:-9,windows:F.flatMap((f,j)=>open(f,lo[j]))}));stone(()=>wall(r,eaves,{rag:.14,step:1,inner:[i],foot:mid-.02,windows:F.flatMap((f,j)=>open(f,hi[j]))}))
    for(const [j,f] of F.entries()){rim(f,hi[j]);flecks(f,.2,f.long-.2,-3.4,mid-.1,110,BRICKS,holes(lo[j]));}
    for(const f of [SE,NW]){const c=f.long/2,p=[[-c,eaves-.3],[c,eaves-.3]];for(let s=0;s<7;s++){const x=c*(1-s/7);p.push([x,eaves+.15+s*.44],[x-c/7+.02,eaves+.15+s*.44])}for(let s=6;s>=0;s--){const x=c*(1-s/7);p.push([-(x-c/7+.02),eaves+.15+s*.44],[-x,eaves+.15+s*.44])}stone(()=>k.plate(f.frame(c,-.4),p.filter((q,j,l)=>!j||Math.hypot(q[0]-l[j-1][0],q[1]-l[j-1][1])>.03),[[[-.25,8.1],[.25,8.1],[.25,8.9],[-.25,8.9]]],.7));stone(()=>cobble(f,(x,z)=>{const d=Math.abs(Math.hypot(x-f.at(0)[0],z-f.at(0)[1])-c);return eaves+.1+(c-d-.1)/c*3.1},eaves,[[c-.35,8,c+.35,9]]));loose(RED,BRICK,()=>{for(let s=0;s<7;s++)for(const w of [-1,1]){const x=c*(1-(s+.5)/7)*w;k.box(f.frame(c+x,-.4),c/7+.06,.78,eaves+.1+s*.44,eaves+.24+s*.44)}});}
    stone(()=>wall([[69.4,-19],[64.6,-15.4],[67.1,-12.7],[68.2,-12.4],[69.7,-12.8],[71.2,-15.2],[70.5,-17.2]],1.3,{rag:.6,foot:-9,inner:[[[68.8,-17],[67,-15.6],[68.2,-14],[69.4,-15.2]]],windows:[[70.6,-14.2,-1.9,.9,.7],[68.2,-12.4,-1.9,.9,.7],[71,-16,-.2,.7,.6]]}))
    // The arrow slit gate beside it and the brick wall that climbs to the magazine.
    red(()=>{line([69,-27.1],[67.2,-31.2],1.5,[[69,-27.1,4.4],[67.2,-31.2,3.8]],{foot:-7,windows:[[68.1,-29.2,-3,1.3,2.9,'round']]});line([67.2,-31],[58.2,-51.2],1.6,[[67.2,-31.2,3.8],[65.2,-35.6,2.4],[63.4,-39.6,1.9],[61.6,-43.6,2.5],[60,-47,4.6],[58.8,-49.8,6.6]],{foot:-2.2,rag:.3})});stone(()=>line([67.3,-31],[59,-49.8],2,[[67,-31,-.9],[59,-50,.4]],{foot:-7,rag:.2}))
  })
  /* The long ring wall. */
  story(['Northern curtain wall','Nördliche Ringmauer'],['The ring wall of field stones around the castle yard. The people of Lübeck, who held Bornholm from 1525 to 1575, made the defences fit for guns.','Die Ringmauer aus Feldstein um den Burghof. Die Lübecker, die Bornholm von 1525 bis 1575 innehatten, rüsteten die Befestigung für Geschütze um.'],()=>stone(()=>{
    run([[16.4,-74.8,'2.6'],[6,-68.6,'3.2'],[-7,-60.7,'2.8'],[-16.7,-54.6,'3.2']],2,{sink:3});run([[-25.3,-49.8,'3'],[-36,-43.6,'2.2'],[-50,-35.4,'1.6'],[-60,-29.6,'.6'],[-68,-25.2,'-.4']],2,{sink:3})
    const d=[[-24.4,-50.3],[-25.3,-52.8],[-24.6,-55.5],[-22.4,-57.2],[-21,-57.5],[-18.4,-56.7],[-16.7,-54.6]];wall(d,5,{rag:.12,step:.9,foot:-6,inner:[[[-22.6,-51.6],[-23.4,-53.4],[-22.2,-55.2],[-20.4,-55.4],[-18.8,-54]]],windows:[[-25,-54,-1,.9,.8],[-22.4,-57.2,.9,.8,.7],[-19.4,-57,2.2,.9,.7],[-25,-54.6,3.2,.7,.6],[-20.6,-57.4,-1,.9,.8]]})
    k.using({ink:RED,kind:BRICK},()=>wall(d,6.6,{rag:.35,step:.9,foot:4.98,inner:[[[-22.6,-51.6],[-23.4,-53.4],[-22.2,-55.2],[-20.4,-55.4],[-18.8,-54]]],windows:[[-25,-54,5.3,.6,.6],[-23.4,-56.4,5.3,.6,.6],[-20.6,-57.4,5.3,.6,.6],[-18,-56.2,5.3,.6,.6]]}))
    // The low rest of the gate in the north.
    run([[16.8,-75.1,3.4],[19.2,-70.6,2]],1.4);run([[21.9,-77,3.2],[24,-73.2,2.4]],1.4);run([[22,-77.8,2.8],[29.8,-81.3,3.2]],1.7)
  }))
  story(['Western wall','Westmauer'],['The western wall stands above the slope to the sea. Tall buttresses of brick strengthen its northern part.','Die Westmauer steht über dem Hang zum Meer. Hohe Strebepfeiler aus Backstein stützen ihren nördlichen Teil.'],()=>{
    const f=face([-71.2,-23.9],[-68.3,7]);stone(()=>{line([-71.2,-23.9],[-68.4,6],2.4,[[-71.2,-24,-.6],[-70,-10,.2],[-68.4,6,.4]],{foot:-16,rag:.4});run([[-66.6,24,'.8'],[-65.7,33,'.6']],2.2,{foot:-14});run([[-65.2,40,'.8'],[-63.4,48,'1.2'],[-60.5,60.2,'.6']],2,{foot:-13});run([[-65.7,33,1],[-56,31.8,.6],[-46.1,30.7,'2.6']],1.2);run([[-65.2,40,1],[-55,39.2,.8],[-45.2,38.4,'3']],1.2);run([[-46.1,30.7,2.6],[-45.8,33.4,2.2]],1.2)
      wall([[-58.5,66.9],[-60.5,60.6],[-64.2,63],[-64.8,65.1],[-64.3,66.7],[-62.8,67.7]],.6,{rag:.7,foot:-13,inner:[[[-59.6,65.6],[-60.8,62.4],[-63,63.8],[-63,65.8]]],windows:[[-64.5,64.4,-4,.9,.8],[-63.5,67.4,-2.6,.8,.8]]});run([[-58.5,66.9,'1.2'],[-49.4,80.8,'1']],2,{foot:-13,windows:[[-54,74,-3,.8,1]]})})
    red(()=>{line([-68.5,6],[-66.7,24],2.3,[[-68.4,6,.6],[-67.6,14,1.2],[-66.7,24,.9]],{foot:-15,rag:.3});for(const z of [-18.6,-12.4,-6.2,.2]){const x=-71.2+(z+23.9)*.0938-1.2;wall([[x,z+.6],[x+.2,z-.6],[x-1.5,z-.6],[x-1.6,z+.6]],-.9,{foot:-16,rag:.5,step:.6})}})
    stone(()=>{run([[-71.2,-23.9,'-2.2'],[-69.6,-40,'-4'],[-66.9,-61,'-6.4']],1.3,{foot:-16,rag:.3})},'#c0a06a')
    stone(()=>{wall([[-71.2,-23.9],[-70.9,-18.3],[-64.3,-20.2],[-66.5,-25.6]],-.3,{rag:.5,foot:-14,inner:[[[-69.8,-23],[-69.6,-19.9],[-66,-21],[-67.2,-24]]]})})
  })
  story(['Rævetårnet and the southern tip','Rævetårnet und Südspitze'],['Round towers with holes for guns stand at the southern tip above the steep slope.','An der Südspitze stehen über dem steilen Hang runde Türme mit Löchern für Geschütze.'],()=>{
    stone(()=>{wall([[-45.7,84.8],[-49.4,80.8],[-50.7,82.5],[-50.9,83.9],[-50.1,85.1],[-48.9,86],[-47.1,85.7]].reverse(),2,{rag:.6,foot:-13,windows:[[-50.8,83.2,-3,.8,.7,'rect','dark'],[-49.6,85.6,-1,.8,.7,'rect','dark']]});run([[-23.8,79.9,'.2'],[-32,85.4,'.6']],1.9,{foot:-11});run([[-39.2,90.2,'-3'],[-30.5,99.4,-1.2+4],[-22.3,108.1,2.4],[-20.2,111,2],[-17.3,109.5,1.6]],1.3,{rag:.5});run([[-31.7,82,1.2],[-43.3,81.6,1.6]],1);run([[-46,78.6,1.4],[-55.8,66.6,1.2]],1)})
    red(()=>{run([[-32,85.4,'1.2'],[-39.2,90.2,'2.6'],[-45.7,84.8,'2.4']],2,{foot:-12,windows:[[-36,88,-1.4,.9,1.2],[-42.6,87.4,-1,.9,1.2]]});wall([[-38.2,89],[-40.4,89.2],[-40.8,91.8],[-38.2,91.8]].reverse(),1.8,{foot:-14,rag:.5})})
  })
  story(['Eastern buildings','Ostgebäude'],['Low foundations of long houses follow the ring wall in the south-east. Lower walls of the outer wards lie on the slope.','Niedrige Fundamente langer Häuser begleiten die Ringmauer im Südosten. Tiefer am Hang liegen Mauern der Vorburgen.'],()=>stone(()=>{
    run([[66.8,-17,'1.6'],[56,-2.6,'1.2'],[45.8,13,'1.4'],[34.7,29,'1.2'],[24,43,'.6'],[13.9,56.7,'1']],2.1,{foot:-8});run([[10.2,60.5,'.6'],[-6,69.8,'.4'],[-23.8,79.9,'.6']],1.8,{foot:-9});wall([[13.9,56.7],[10.2,60.5],[11.4,62],[13.3,62.3],[15,61.5],[15.8,59.8],[15.4,57.9]].reverse(),.4,{rag:.6,foot:-9})
    for(const p of [[[59.2,-20.3],[49,-5.8],[38.9,8.7]],[[59.2,-20.3],[64.2,-15.8]],[[36.6,6.8],[30.8,15],[25.1,23.3]],[[36.6,6.8],[45.4,12.8]],[[25.1,23.3],[34.4,28.8]],[[28.5,25.1],[15.6,41.7],[2.6,58.3]],[[2.6,58.3],[6.3,62.4]]])run(p.map(([x,z],i)=>[x,z,1+.5*chance(x,z)]),1.1,{rag:.35,sink:1.6})
    run([[74,-18.4,1.6],[85,-6.6,1.4],[96.1,4.9,1.3],[97.8,9.9,1.2],[91,21.9,1.9]],1.2);run([[58.9,68.2,1.2],[70.5,60.3,1.4],[80.5,52.9,1],[91,42.2,1.2]],1.2)
    // The walls of the way up from the bridge.
    run([[72.8,-29.1,'-.6'],[79.8,-41.4,'-3.8'],[76.9,-48,'-4.8'],[79.8,-53,'-5.6'],[82.8,-58.1,'-6.4'],[82.6,-78.4,'-7'],[80.1,-89.7,'-8.2'],[76.1,-94.3,'-8.6']],1.3,{sink:6,rag:.4});run([[82.6,-78.4,'-7.2'],[91,-86.4,'-10.8'],[99.9,-94.9,'-13.4']],1.3,{sink:6})
    run([[100.4,-105,'-12.4'],[95,-119,1.8],[89.6,-133.3,2],[79.9,-141.5,2.2],[63.7,-143.2,1.8],[47.5,-144.8,1.8],[42.7,-151.5,1.6],[37.9,-158.1,1.8],[27.6,-159.8,1.4],[17.3,-161.5,1.6]],1.3);run([[20.6,-151.2,1.4],[17.6,-160.4,1.8],[14.6,-169.5,2],[8.2,-165.6,2.2],[.1,-158.6,2.4],[-16.8,-142.2,2],[-33.7,-125.7,2.4]],1.4);run([[-39,-118.4,1.6],[-49,-105.6,2.2],[-59.2,-93.1,1.4]],1.4);run([[-55.5,-70.9,1.2],[-64.9,-66.2,1]],1)
    run([[39.6,-95.3,'-2'],[36.4,-104.8,3.2],[33.2,-114.4,2],[29.6,-125,2.6],[26.4,-135,1.6],[22.8,-146.1,2]],1.4);run([[22.8,-146.1,1.8],[43,-140.8,1.2],[63.6,-135.6,1.6],[70.6,-127,1.8],[77.5,-118.5,1.6],[75.8,-108.1,1]],1.2)
    // The house of the court.
    const t=[[60.9,-132.2],[56.9,-127.5],[57.3,-126.2],[67.2,-118.6],[71.5,-123.6]];run([...t,t[0]].map(([x,z])=>[x,z,1.5+.7*chance(x,z,4)]),1,{sink:2})
  }))
  story(['Castle bridge','Burgbrücke'],['The bridge of the 15th century is the only medieval one preserved in Denmark. Its inner end was once a drawbridge.','Die Brücke aus dem 15. Jahrhundert ist die einzige erhaltene des Mittelalters in Dänemark. Ihr inneres Ende war einst eine Zugbrücke.'],()=>{
    const a=[110.2,-97],b=[128.8,-101.1],f=face(a,b),L=f.long,half=2.8,arch=(u,w,y,s)=>{const q=[[u-w/2,y],[u+w/2,y]],r=w*.95;for(let i=0;i<=6;i++){const x=w/2*(1-i/6);q.push([u+x,s+Math.sqrt(Math.max(0,r*r-(x+r-w/2)**2))])}for(let i=5;i>=0;i--){const x=w/2*(1-i/6);q.push([u-x,s+Math.sqrt(Math.max(0,r*r-(x+r-w/2)**2))])}return q.map(([p,v])=>[p-L/2,v])}
    const list=[arch(4.4,3.6,-31,-22.6),arch(9.3,3.8,-31,-22.4),arch(14,3.2,-31,-22.2)];red(()=>{k.plate(f.frame(L/2,-half),[[-L/2-1.5,-32],[L/2+1.5,-32],[L/2+1.5,ROAD-.08],[-L/2-1.5,ROAD-.08]],list,half*2)})
    for(const o of [-.25,-2*half+.25])stone(()=>line(f.at(-.4,o),f.at(L+1,o),.55,ROAD+1.05,{rag:.1,foot:ROAD-.2,step:1}),PINK);red(()=>{for(const u of [6.85,11.7])for(const s of [0,1])k.solid([f.at(u-.55,s?-2*half:.9),f.at(u+.55,s?-2*half:.9),f.at(u+.55,s?-2*half-.9:0),f.at(u-.55,s?-2*half-.9:0)],-32,-19.2,{under:false})})
    const g=face([128.8,-101.1],[128.8,-101.1].map((v,i)=>v+[12.8,-8][i]));for(const [q,o] of [[[[127.2,-106.5],[135.8,-113],[137.9,-125.1]],0],[[[129.4,-101.1],[133,-101.3],[141.6,-109.2]],0]])stone(()=>run(q.map(([x,z])=>[x,z,1.1]),.8,{rag:.15,sink:4}))
    k.using({ink:'#a89c89',kind:PAVING,loose:true},()=>k.lid([f.at(-.5,-.4),f.at(L+.6,-.4),f.at(L+.6,-2*half+.4),f.at(-.5,-2*half+.4)],ROAD+.03))
    // What is left of the gate.
    const G=[[99.9,-94.9],[110.2,-94.4],[110.7,-104.5],[100.4,-105]];red(()=>{run([[110,-94.4,'-13.6'],[110.2,-96.4,'-14']],1.4,{foot:-28});run([[110.6,-102.8,'-13.8'],[110.7,-104.5,'-13.4']],1.4,{foot:-28});run([[110.7,-104.5,'-13.6'],[105.4,-104.8,'-13']],1.5,{foot:-26})});stone(()=>{run([[99.9,-94.9,'-13'],[105,-94.6,'-13.2'],[110.2,-94.4,'-13.4']],1.5,{foot:-26});run([[105.4,-104.8,'-13.2'],[100.4,-105,'-12.8']],1.5,{foot:-26});run([[102.5,-94.8,'-13.4'],[103.2,-98.2,'-13.8']],1);run([[103,-104.8,'-13.4'],[103.2,-102.6,'-14']],1)})
  })

  k.water(pond,POND);k.water(mere,MERE)
  const V=([x,z],y)=>[x,y,z],path=(p,w)=>k.using({ink:'#b5a892',kind:PLAIN,loose:true},()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),c=Math.ceil(f.long/1.6);for(let j=0;j<c;j++)for(const s of [-1,0])k.polygon([[j,s],[j+1,s],[j+1,s+1],[j,s+1]].map(([t,o])=>{const v=t*f.long/c;return V(f.at(v,o*w),Math.max(ground(...f.at(v,-w)),ground(...f.at(v)),ground(...f.at(v,w)))+.1)}).reverse());if(i)k.polygon(Array.from({length:9},(_,j)=>{const q=[p[i][0]+Math.sin(j*.698)*w,p[i][1]+Math.cos(j*.698)*w];return V(q,ground(...q)+.11)}))}})
  PATHS.slice(1).forEach((p,i)=>path(p,i<2?1.5:.8));path([[128.8,-103.9],[141,-109.5],[150,-118],[172,-126],[210,-130]],2)
  // Living rock, boulders and bushes.
  const ink=()=>['#a5998a','#b8a594','#8f877c','#b0978a'][Math.floor(roll()*4)]
  for(let i=0;i<520;i++){const a=roll()*6.2832,d=R(5,80),p=ward[Math.floor(roll()*ward.length)],x=p[0]+Math.cos(a)*d*.8,z=p[1]+Math.sin(a)*d*.8;if(within(ward,x,z)||nearest(steep,x,z).d<4||PATHS.some(q=>nearest(q,x,z).d<3)||nearest(ward,x,z,true).d<3||nearest(gorge,x,z).d<9||nearest(mere,x,z,true).d<5||within(mere,x,z))continue;const y=ground(x,z),l=R(.8,2.2)+R(0,2.6)*roll();loose(ink(),PLAIN,()=>crag(x,z,l,l*R(.45,.8),R(20,70),y-1.4,y+l*R(.1,.26),{n:7,rows:3,lean:.4,tip:.55}))}
  for(const [x,z,l,h,t] of [[88,-44,6,5.6,20],[92,-36,5,4.4,40],[86,-32,4,3.6,10],[95,-52,6,5,15],[97,-66,6,4.4,0],[93,-74,4,3.4,30],[88,-24,5,3.6,50],[84,-14,4,2.4,30],[80,-26,3.4,2.6,60],[60,25,5,2.4,40],[52,38,5,2.6,40],[-84,-8,6,3.4,85],[-82,14,6,3.2,90],[-78,44,5,3,95],[-60,86,5,3.4,130],[-2,-70,4,1,60],[-34,-62,6,2.4,60],[-44,-68,7,3,50],[-52,-58,5,2.4,50],[-28,-78,6,2.2,40],[31,-99,3,1.8,70],[24,-95,2.4,1.6,60]]){const y=ground(x,z);loose(ink(),PLAIN,()=>crag(x,z,l,l*.55,t,y-3,y+h*.4,{n:9,rows:4,lean:.4,tip:.55}))}
  for(let i=1;i<coast.length-1;i++){const [x,z]=coast[i];if(Math.abs(z)>420)continue;const f=face(coast[i],coast[i+1]);for(let u=2;u<f.long;u+=8){const [a,b]=f.at(u,R(-4,3)),l=R(3.5,9);loose(['#b08f7f','#a3877a','#bfa190','#94857a'][Math.floor(roll()*4)],PLAIN,()=>crag(a,b,l,l*R(.5,.8),R(0,180),SEA-3,SEA+R(1,9)*(.4+.6*roll()),{n:8,rows:4,lean:.4,tip:.5}))}}
  for(let i=0;i<150;i++){const a=roll()*6.2832,d=R(0,70),x=Math.cos(a)*d,z=Math.sin(a)*d*1.1;if(!within(ward,x,z)||nearest(ward,x,z,true).d<3||PATHS.some(q=>nearest(q,x,z).d<2)||x>-43&&x<6&&z>4&&z<60||within(pond,x,z)||x>36&&z<-48)continue;if(i%3===0)loose(ink(),PLAIN,()=>crag(x,z,R(.8,2.4),R(.6,1.4),R(0,180),ground(x,z)-.5,ground(x,z)+R(.12,.4),{n:7,rows:2,lean:.4,tip:.5}))}
  for(const q of [pond,mere])for(let i=0;i<q.length;i++){const f=face(q[i],q[(i+1)%q.length]);for(let u=0;u<f.long;u+=.35){const [x,z]=f.at(u,R(-.9,.9));loose(['#7f8f4a','#90995a','#6d7d40'][Math.floor(roll()*3)],LEAVES,()=>k.cone(x,z,.3,.04,ground(x,z)-.1,ground(x,z)+R(.8,1.7),4))}}
  const bush=(x,z,s)=>loose(['#54683a','#627642','#495c35'][Math.floor(roll()*3)],LEAVES,()=>{const y=ground(x,z);k.cone(x,z,s*.7,s,y-.4,y+s*.6,7);k.cone(x,z,s,s*.3,y+s*.6,y+s*1.35,7)})
  for(const [x,z,h] of [[-32,-4,9],[-27,-2,10],[-29,6,8],[-37,2,8],[-22,3,8],[18,-34,4],[48,-40,4],[-48,14,6],[-50,56,5],[-28,64,5],[2,-128,5],[24,-124,5],[34,-118,6]])tree(x,z,{h})
  for(const [x,z] of [[66,-56],[58,-88],[70,-72],[44,-104],[30,-104],[78,-22],[100,-84],[94,-98],[104,-116],[-30,-100],[-6,-120],[40,42],[-86,30],[-90,-14],[-30,102]])bush(x,z,R(1,2.2))
  for(let i=0;i<1700;i++){const x=R(-190,420),z=R(-420,420),d=nearest(ward,x,z,true).d;if(within(ward,x,z)||within(sea,x,z)||nearest(coast,x,z).d<14||nearest(gorge,x,z).d<5&&z>-125||nearest([[128.8,-103.9],[150,-118],[210,-130]],x,z).d<9||PATHS.some(q=>nearest(q,x,z).d<4))continue
    const wood=z>118&&x>-60||x>112&&z>-70||z>90+Math.abs(x)*.1&&x>40;if(wood)tree(x,z,{h:R(8,15),kind:d>130?'crown':'round',ink:['#4d6235','#5c7340','#435730','#68794a'][i%4]});else if(i%3===0&&d>14&&!(x>125&&z<-85))bush(x,z,R(.9,2.4))}
  for(const [x,z,t] of [[62,-27,100],[50,-20,30],[30,-55,120],[26,-66,200],[8,24,300],[9.6,25,120],[-8,-46,60],[-40,30,0],[-26,40,90],[78,-70,10],[90,-106,280],[104,-99.6,270],[121,-101.6,270],[122.4,-101,270],[-10,-126,20],[-36,-36,150],[2,-20,180]])person(x,z,t,{y:x>111&&x<129&&z<-98?ROAD+.05:undefined,coat:['#a8322b','#2f4d6b','#6d6a3e','#d0c7b4','#3f6b5a'][Math.floor(roll()*5)]})
}

export const castle={
  id:'hammershus',name:['Hammershus','Hammershus'],place:['Denmark','Dänemark'],spot:[14.7553,55.2709],zero:68,dem:'hammershus',usual:2025,seed:53,reach:260,sea:{y:SEA,ink:'#355f78'},
  soil:{uGrass:'#738743',uDry:'#a39a5c',uSoil:'#8d8064',uRock:'#a3968a',uTree:'#4a6030'},sun:[150,36],air:['#7fa9d2','#d9e3e8'],haze:.00015,
  stages:[[2025,['Today','Heute'],['The largest castle ruin of northern Europe on its rock above the Baltic Sea.','Die größte Burgruine Nordeuropas auf ihrem Felsen über der Ostsee.']]],
  home:[[8,-2,-22],72,17,190],cover:[[22,2,-34],62,13,165],mini:{view:[[0,-8,-20],62,34,330],foot:-30},
  sights:[
    [['Mantel Tower','Manteltårnet'],[-3,11,20],150,9,46],[['Mantel court','Mantelhof'],[-20,4,34],215,34,72],[['Magazine from outside','Magazin von außen'],[53,5,-64],72,3,56],[['Magazine from inside','Magazin von innen'],[50,5.5,-65],262,12,38],
    [['Blomme Tower','Blommetårnet'],[67,2,-22],110,4,38],[['Western wall','Westmauer'],[-66,-4,14],282,10,96],[['Castle bridge','Burgbrücke'],[118,-19,-101],25,10,42],[['The cliff from the sea','Der Fels vom Meer'],[-40,-26,-10],305,9,420]
  ],
  cuts:[],
  story:[
    ['Hammershus was probably founded at the end of the 13th century, when crown and church fought for power in Denmark. No part found in the excavations of 2014 is older than the 1290s. In 1325 it surrendered to the king’s men after a siege of sixteen months. In 1522 Lübeck stormed it, and from 1525 to 1575 the town held Bornholm in pawn.','Hammershus entstand wohl Ende des 13. Jahrhunderts, als Krone und Kirche in Dänemark um die Macht kämpften. Die Grabungen von 2014 fanden nichts, was älter ist als die 1290er Jahre. 1325 ergab sich die Burg nach sechzehn Monaten Belagerung den Leuten des Königs. 1522 stürmte Lübeck sie, und von 1525 bis 1575 hatte die Stadt Bornholm als Pfand.'],
    ['Later the officials of the king lived here, and the castle served as a prison. In 1743 it was decided to pull it down, and its walls were used as a quarry. The ruin has been protected since 1822.','Später wohnten hier die Amtleute des Königs, und die Burg diente als Gefängnis. 1743 wurde der Abbruch beschlossen, und die Mauern lieferten Steine. Seit 1822 steht die Ruine unter Schutz.']
  ],
  themes:[],
  sources:[['lex.dk: Hammershus','https://lex.dk/Hammershus'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus DEM','https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model']],
  about:['The outlines of walls, towers, ponds, paths and the coast follow OpenStreetMap. Heights and windows were read by scale from photographs of the east side and the south side and from the air. Expected error: about one metre on the towers and the magazine, up to two metres on the low walls. The exact shape of every broken edge, the rocks and the bushes are estimated, and so are the arches of the bridge. The ground comes from a terrain model with a point every 30 metres and was refined by eye.','Die Umrisse der Mauern, Türme, Teiche, Wege und der Küste folgen OpenStreetMap. Höhen und Fenster wurden nach Maßstab aus Fotografien der Ost- und der Südseite und aus der Luft abgelesen. Erwarteter Fehler: etwa ein Meter an den Türmen und am Magazin, bis zu zwei Meter an den niedrigen Mauern. Die genaue Form jeder Bruchkante, die Felsen und die Büsche sind geschätzt, ebenso die Bögen der Brücke. Das Gelände stammt aus einem Höhenmodell mit einem Punkt alle 30 Meter und wurde nach Augenmaß verfeinert.'],
  land,build
}
