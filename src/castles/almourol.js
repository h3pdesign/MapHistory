import {arc,area,ASHLAR,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort} from './fort.js'
import {props} from './props.js'
import {southern} from './southern.js'

// Almourol on its granite island in the Tagus. Outlines, shore and paths from OpenStreetMap (ODbL), walls, towers and rocks by hand
// after photographs from the river, the air and both courts. Level 0 is the lower court.
const WATER=-21,ISLAND=[[-227,-4],[-186,-11],[-153,-25],[-142,-25],[-79,-41],[-82,-60],[-57,-67],[-32,-69],[-4.5,-74],[1,-80],[19,-79],[35,-74],[51,-62],[83,-42],[76,-27],[78,-14],[71,-3],[70,3],[75,7],[72,10],[59,9],[25,33],[9,38],[-14,34],[-33,41],[-35,44],[-51,39],[-53,33],[-61,31],[-124,34],[-162,34],[-193,40],[-246,42],[-270,37],[-270,12]]
const RIVER=[[330,-110],[260,-97],[164,-79],[151,-81],[129,-75],[112,-62],[83,-57],[29,-86],[11,-90],[-19,-88],[-66,-78],[-82,-66],[-93,-61],[-133,-63],[-169,-56],[-222,-32],[-260,-17],[-330,10],[-330,200],[-254,186],[-105,161],[17,136],[56,125],[43,113],[90,93],[138,82],[181,78],[223,78],[260,95],[330,100]]
const LINE=[[-6.2,-11.8],[-11.2,-1.8],[-14,8],[-14.7,14.7],[-4.6,17.8],[19.4,17],[26.4,6.2],[36.4,-7],[26.8,-11.3],[13.4,-15.6]],UPPER=[[-6,-11],[-8.4,-2],[-5.6,2.6],[-2,3],[5.4,.2],[9.6,2.4],[11.4,-.6],[15.4,-4.6],[23,-8],[24,-10],[13.4,-13.6]]
export function land(x,z,natural){
  if(within(LINE,x,z))return within(UPPER,x,z)?2.6:-.15
  if(within(ISLAND,x,z)){const d=apart(ISLAND,x,z),c=apart(LINE,x,z),south=z>5||x>36;return Math.min(WATER+.4+d*(south?1.05:.5)+Math.sin(x*.31)*Math.cos(z*.27)*Math.min(.9,d*.12),-1.2-c*(south?.42:.36),z<-44?WATER+5.5:0)}
  if(within(RIVER,x,z))return WATER-3
  return Math.max(WATER+.8+Math.min(6,apart(RIVER,x,z)*.09),natural)
}

export function build(k,ground){
  const {person,tree,boat}=props(k,ground),{pine}=southern(k,ground),{hole}=fort(k,ground),{roll}=k,u=k.using
  const STONE='#c5b89f',PALE='#cdc1aa',GREY='#aaa69c',FLOOR='#c3b08d',m=mason(k,{stone:STONE,trim:PALE,roof:GREY,metal:'#4b4a48'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),stone=(draw,ink=STONE)=>u({ink,kind:RUBBLE},draw),p3=(f,v,y,o)=>{const [x,z]=f.at(v,o);return [x,y,z]}
  const sides=ring=>ring.map((p,i)=>face(p,ring[(i+1)%ring.length])),turn=r=>area(r)<0?r:[...r].reverse(),R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),round=(x,z,r,n=16)=>turn(arc(x,z,r,0,360,n))
  const slit=(f,v,y,h=.9)=>hole(f,v,y,.16,h),drum=[]
  /** A wall with walk, breast and square merlons, some with a slit; the outside lies where `face` of the points looks. */
  const wall=(a,b,foot,walk,{thick=1.7,from=0,to}={})=>{const f=face(a,b),L=to??f.long;stone(()=>{k.solid(R(f,from,L,0,-thick),foot,walk);k.solid(R(f,from,L,0,-.55),walk-.2,walk+.75);const n=Math.max(1,Math.round((L-from)/1.95)),e=(L-from)/n;for(let i=0;i<n;i++){const c=from+(i+.5)*e,h=1.05+(i*7%3)*.12;k.solid(R(f,c-.56,c+.56,0,-.55),walk+.7,walk+.75+h);if(i%2)slit(f,c,walk+.65,.7)}});return f}
  /** A round tower: spreading foot, shaft, breast and merlons. */
  const tower=(x,z,r,foot,walk,{spread=.7,high=3.4}={})=>{stone(()=>{k.cone(x,z,r+spread,r,foot,foot+high,14);k.solid(round(x,z,r,14),foot+high-.1,walk+.75);sides(round(x,z,r,14)).forEach((f,i)=>{if(i%2)k.solid(R(f,-.06,f.long+.06,0,-.5),walk+.7,walk+1.95)})});loose('#6d6352',PLAIN,()=>k.lid(round(x,z,r-.45,12),walk+.78));sides(round(x,z,r,14)).forEach((f,i)=>{if(i%5===0)slit(f,f.long/2,walk-2.6)});drum.push([x,z])}
  const gate=(f,v,y,w,h)=>{hole(f,v,y,w,h,{round:true});loose(PALE,ASHLAR,()=>{arch(f,v,y+h-w/2,y+h-w/2,w/2,.5,.07,9);for(const s of [-1,1])for(let i=0;i<4;i++)block(f,v+s*(w/2+.27)-(i%2?.38:.27),v+s*(w/2+.27)+(i%2?.38:.27),y+i*(h-w/2)/4,y+(i+1)*(h-w/2)/4-.03,.07)})}

  named(['Lower court','Unterer Hof'],['A band of walls with round towers surrounds the lower court. Round towers and a sloping foot of the wall were new in Portugal when the Templars used them here and in Tomar.','Ein Mauerband mit runden Türmen umgibt den unteren Hof. Runde Türme und ein schräger Mauerfuß waren in Portugal neu, als die Templer sie hier und in Tomar bauten.'],()=>{
    loose(FLOOR,PLAIN,()=>k.lid(turn(grow(turn(LINE),-1)),(x,z)=>.04+Math.max(0,Math.sin(x*.4+z*.3))*.15,[]))
    const [NW,G1,G2,SW,S,SE,E,TIP,NE,N]=LINE;for(const [a,b] of [[S,SE],[SE,E],[E,TIP]])wall(a,b,-6,5.6);for(const f of [wall(SW,S,-5,6.4)])slit(f,5,2.4);wall(TIP,NE,-5,5.6)
    tower(...S,1.5,-6.5,7.4);tower(...SE,1.75,-8,8.4,{spread:1.1,high:5});tower(...E,1.6,-7,8);tower(...TIP,1.6,-7,8.2,{high:4.4});void NW;void G1;void G2;void N
    for(const [a,b,n] of [[S,SE,5],[SE,E,3],[E,TIP,4]]){const f=face(a,b);for(let i=0;i<n;i++)slit(f,(i+.6)*f.long/n,2.2)}
    // Low walls of vanished houses and a stair up to the walk.
    stone(()=>{for(const [a,b] of [[[1,8.6],[9,7.4]],[[9,7.4],[9.6,12.4]],[[1,8.6],[1.6,13]],[[16,2.4],[20.6,-1.6]]]){const f=face(a,b);k.solid(R(f,0,f.long,.3,-.3),-.3,.75)}},GREY);u({ink:STONE,kind:RUBBLE},()=>k.stairs([-6,13.6,0],[1.4,15,5.6],1.1))
  })
  named(['Main gate','Haupttor'],['Two round towers stand close beside the gate. A Latin inscription over it says that Gualdim Pais, master of the Templars, had the castle built in 1171.','Zwei runde Türme stehen dicht neben dem Tor. Eine lateinische Inschrift darüber sagt, dass Gualdim Pais, Meister der Templer, die Burg 1171 bauen ließ.'],()=>{
    const [NW,G1,G2,SW]=LINE;wall(G1,[-7.7,2.4],-3,8.6);const f=wall([-7.7,2.4],[-10.9,8],-3,8.6);gate(f,3.2,.1,1.7,2.9);loose('#d9d4c8',PLAIN,()=>block(f,2,4.4,3.7,4.15,.1));wall([-10.9,8],G2,-3,8.6);wall(G2,SW,-4,8.6);tower(...G1,1.65,-4.4,10.4,{spread:.9});tower(...G2,1.75,-4.4,10.4,{spread:.9});tower(...SW,1.6,-6,9.8,{spread:.9});void NW
    const b=face([-9.4,8.9],[-6.2,3.3]);gate(b,3,.1,1.7,2.9);u({ink:GREY,kind:RUBBLE},()=>{for(let i=0;i<3;i++)k.solid(R(f,2,4.6,.5+(2-i)*.45,-.1),-2,-.35+i*.16)})
  })
  named(['Upper court','Oberer Hof'],['Granite blocks of the island carry its walls. A second gate leads from the lower court to the last refuge around the keep.','Granitblöcke der Insel tragen seine Mauern. Ein zweites Tor führt vom unteren Hof zur letzten Zuflucht rund um den Bergfried.'],()=>{
    loose(FLOOR,PLAIN,()=>k.lid(turn(UPPER),2.72));const [NW,G1,,,,,,,NE,N]=LINE;wall(NE,N,-4,9.6);wall(N,NW,-4,9.6);wall(NW,G1,-4,9.6);tower(...N,1.7,-5.5,11.4,{spread:.9});tower(...NW,1.65,-5.5,11.2,{spread:.9});tower(...NE,1.65,-5.5,10.4,{spread:.9})
    const Q=[[-9.6,-.4],[-6.6,3.8],[-2.6,4.2],[5.2,1],[8.8,3.4],[11.4,2.2],[12.4,.2],[16,-3.6],[21.4,-6.8],[27.4,-8.8]];for(let i=1;i<Q.length;i++)wall(Q[i-1],Q[i],-.6,i===8?8.4:7.4,{thick:1.2});tower(10,2.7,1.5,-.4,8.6,{spread:.35,high:1.6})
    const g=face(Q[7],Q[8]);gate(g,3.9,2.6,1.6,2.8);loose('#d9d4c8',PLAIN,()=>block(g,3,4.8,6,6.4,.08));const h=face(g.at(g.long,-1.2),g.at(0,-1.2));gate(h,h.long-3.9,2.7,1.6,2.8);u({ink:GREY,kind:RUBBLE},()=>{const a=g.at(3.9,4.4),b=g.at(3.9,.2);k.stairs([...a,0],[...b,2.6],2.2)})
    // Stairs to the walk along the northern wall.
    const f=face(N,NW);u({ink:STONE,kind:RUBBLE},()=>{const a=f.at(13.6,-2.2),b=f.at(3,-2.2);k.stairs([...a,2.7],[...b,9.6],1.1)})
    // Natural rock under the wall.
    for(let i=0;i<30;i++){const t=roll(),j=1+Math.floor(roll()*7),[a,b]=[Q[j-1],Q[j]],x=a[0]+(b[0]-a[0])*t+roll()*1.2,z=a[1]+(b[1]-a[1])*t+.9+roll()*1.7;if(Math.hypot(x-16.4,z)<3.2)continue;boulder(x,z,.7+roll()*.9,-.4,.7+roll()*1.4)}
  })
  function boulder(x,z,r,foot,top){const ink=['#b4b0a6','#a7a298','#c2bcae','#b0a28e'][Math.floor(roll()*4)],n=6,a=roll()*6,ring=(q,s)=>Array.from({length:n},(_,i)=>{const t=a-i/n*6.283,w=q*(.75+.45*Math.abs(Math.sin(i*2.7+a)));return [x+Math.cos(t)*w*(1+s*.25),z+Math.sin(t)*w]});const tilt=roll()*6,h0=i=>r*.3*(1+Math.cos(tilt-i/n*6.283)),A=ring(r*1.15,1),B=ring(r,1),dx=(roll()-.5)*r*.8,dz=(roll()-.5)*r*.8,C=ring(r*.6,0).map(([a,b],i)=>[a+dx,b+dz,top-h0(i)]),h=top-foot;loose(ink,PLAIN,()=>{for(let i=0;i<n;i++){const j=(i+1)%n;for(const [P,p,S,s] of [[A,foot,B,foot+h*.6],[B,foot+h*.6,C,top]])k.quad([P[i][0],p,P[i][1]],[P[j][0],p,P[j][1]],[S[j][0],S[j][2]??s,S[j][1]],[S[i][0],S[i][2]??s,S[i][1]])}k.polygon(C.map(([a,b,y])=>[a,y,b]))})}
  named(['Keep','Bergfried'],['The square keep is about 20 metres high and had wooden floors. High on its wall a cross of the Templars is carved above a door that probably led to a balcony.','Der viereckige Bergfried ist etwa 20 Meter hoch und hatte hölzerne Böden. Hoch an der Mauer ist über einer Tür, die wohl auf einen Balkon führte, ein Kreuz der Templer eingemeißelt.'],()=>{
    const K=turn([[2.9,-7],[6,-.2],[-.5,3],[-4.1,-3.8]]),F=sides(K);stone(()=>{k.solid(grow(K,.3),-.4,3.6);k.solid(K,3.5,21)});loose('#ddd8cc',PLAIN,()=>k.lid(grow(K,-.7),20.9+.13));for(const f of F){stone(()=>{k.solid(R(f,0,f.long,0,-.7),20.9,21.8);for(let i=0;i<4;i++)k.solid(R(f,Math.max(0,i*(f.long-1.05)/3),i*(f.long-1.05)/3+1.05,0,-.7),21.7,22.9)});m.quoins(f,0,3.6,20.8,{w:.8,h:.5,ink:PALE,out:.03});m.quoins(f,f.long,3.6,20.8,{w:.8,h:.5,ink:PALE,out:.03});slit(f,f.long*.4,8.5);slit(f,f.long*.62,12)}
    const south=F.reduce((a,b)=>b.at(b.long/2)[1]>a.at(a.long/2)[1]?b:a),west=F.reduce((a,b)=>b.at(b.long/2)[0]<a.at(a.long/2)[0]?b:a),east=F.reduce((a,b)=>b.at(b.long/2)[0]>a.at(a.long/2)[0]?b:a),north=F.reduce((a,b)=>b.at(b.long/2)[1]<a.at(a.long/2)[1]?b:a)
    for(const f of [south,west]){hole(f,f.long/2,15.6,.95,1.7,{frame:PALE});loose(PALE,PLAIN,()=>{for(const s of [-1,1])block(f,f.long/2+s*.75-.15,f.long/2+s*.75+.15,15.1,15.45,.4)})}loose(PALE,PLAIN,()=>{const v=south.long/2,y=18.2;for(let i=0;i<4;i++){const a=i*1.5708,q=(r,s)=>[v+Math.cos(a)*r-Math.sin(a)*s,y+Math.sin(a)*r+Math.cos(a)*s];k.polygon([q(.05,-.05),q(.55,-.32),q(.55,.32),q(.05,.05)].map(([p,h])=>p3(south,p,h,.06)))}});hole(east,east.long/2,15.6,.8,1.4,{frame:PALE})
    gate(north,north.long*.5,4.6,1.1,2.3);u({ink:'#7a6049',kind:WOOD},()=>{const a=north.at(north.long*.5+4.2,1),b=north.at(north.long*.5+.5,1);k.stairs([...a,2.7],[...b,4.6],1.1);k.solid(R(north,north.long*.5-.9,north.long*.5+.7,1.6,.02),4.4,4.6)});const c=[1,-2];loose('#8a8a86',IRON,()=>k.beam([c[0]-3,21,c[1]-1.4],[c[0]-3,27,c[1]-1.4],.08));['#3f7d4f','#b8403a'].forEach((ink,i)=>loose(ink,PLAIN,()=>{const x=c[0]-3+(i?.8:0),z=c[1]-1.4,q=[[x,26.9,z],[x,25.6,z],[x+(i?1.2:.8),25.6,z],[x+(i?1.2:.8),26.9,z]];k.quad(...q);k.quad(...q.reverse())}))
  })

  named(['Granite island','Granitinsel'],['The island is about 310 metres long and 75 metres wide. Boats bring visitors across. From here the Templars watched the river, which was a road for ships and a border.','Die Insel ist etwa 310 Meter lang und 75 Meter breit. Boote bringen Besucher hinüber. Von hier überwachten die Templer den Fluss, der Straße für Schiffe und Grenze zugleich war.'],()=>{
    for(let i=0;i<ISLAND.length;i++){const f=face(ISLAND[i],ISLAND[(i+1)%ISLAND.length]),mx=f.at(f.long/2)[0];if(mx<-110)continue;const south=f.at(f.long/2)[1]>-5,n=Math.round(f.long/(south?1.15:2.4));for(let j=0;j<n;j++){const row=south?Math.floor(roll()*5):Math.floor(roll()*3),v=(j+roll())*f.long/n,s=within(ISLAND,...f.at(f.long/2,-1))?-1:1,[x,z]=f.at(v,s*(row*2.3+roll()*1.5-.6)),r=(south?1.3:.8)+roll()*1.5,g=Math.max(WATER-1,ground(x,z));boulder(x,z,r,g-1.6,g+r*(.5+roll()*.6))}}
    for(let i=0;i<70;i++){const x=-60+roll()*135,z=-72+roll()*34;if(within(ISLAND,x,z)&&apart(ISLAND,x,z)>3){const g=ground(x,z),r=.7+roll()*1.4;boulder(x,z,r,g-1,g+r*.6)}}
    // Paths, landing stage, railings.
    const way=(pts,w=.9)=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),n=Math.ceil(f.long/2),q=(a,o)=>{const [x,z]=f.at(a*f.long/n,o);return [x,Math.max(...[-w,0,w].map(d=>ground(...f.at(a*f.long/n,d))))+.12,z]};loose('#c9b691',PAVING,()=>{for(let a=0;a<n;a++)k.quad(q(a,w),q(a+1,w),q(a+1,-w),q(a,-w))});loose('#7a6049',WOOD,()=>{if(pts.length>4)for(let a=0;a<n;a++){const [A,B]=[q(a,w),q(a+1,w)];k.beam(A,[A[0],A[1]+1,A[2]],.08);k.beam([A[0],A[1]+1,A[2]],[B[0],B[1]+1,B[2]],.07)}})}}
    way([[-65,29.6],[-90,27],[-114,13],[-104,3],[-89,-8],[-49,-15.3],[-20.6,-31],[-9,-30.5],[-4,-18.2],[-7.6,-16.9],[-16,-3],[-16.8,3],[-12.4,4.6]]);way([[-4,-18.2],[6.5,-23.7],[16.6,-22.7],[28,-18],[38.5,-10]],.6)
    loose('#8d7a62',WOOD,()=>{k.solid(turn([[-70,40.6],[-59,40.6],[-59,43.4],[-70,43.4]]),WATER-.2,WATER+.5);k.solid(turn([[-65.4,30],[-63.8,30],[-63.8,41],[-65.4,41]]),WATER+.2,WATER+.6)});loose('#8d9298',PLAIN,()=>{k.solid(turn([[.5,-92.6],[9,-92.2],[9,-88.6],[.5,-89]]),WATER-.2,WATER+.5);k.solid(turn([[148,-79],[156,-79],[156,-75],[148,-75]]),WATER-.2,WATER+.5)})
    // Prickly pears under the walls.
    loose('#7f9660',LEAVES,()=>{for(let i=0;i<150;i++){const t=roll(),j=Math.floor(roll()*4)+3,a=LINE[j],b=LINE[j+1],f=face(a,b),[x,z]=f.at(t*f.long,2+roll()*7),y=ground(x,z)-.1;for(let q=0;q<5;q++){const w=.28+roll()*.16,h=.5+roll()*.3,cx=x+(roll()-.5)*1.1,cy=y+q*.32,cz=z+(roll()-.5)*.8,d=roll()*3,e=[Math.cos(d)*w,Math.sin(d)*w],P=[[-.6,0],[.6,0],[1,h*.6],[.5,h],[-.5,h],[-1,h*.6]].map(([s,v])=>[cx+e[0]*s,cy+v,cz+e[1]*s]);k.polygon(P);k.polygon(P.reverse())}}})
  })
  const G=['#5f7340','#6d7f4a','#52683a','#7a8550'];for(let i=0;i<1000;i++){const x=-240+roll()*300,z=-36+roll()*74;if(!within(ISLAND,x,z)||within(LINE,x,z)||apart(ISLAND,x,z)<6||apart(LINE,x,z)<3)continue;if((x>-114&&x<-54&&z<8&&z>-20)||(Math.hypot(x+14,z-3)<7))continue;const s=x>-30&&apart(LINE,x,z)<14;tree(x,z,{h:s?1.6+roll()*2.4:2.6+roll()*3.6,kind:s||roll()<.5?'bush':undefined,ink:G[i%4]})}
  for(const [x,z] of [[-62,-14],[-74,-10],[-84,-4],[-96,1]])pine(x,z,8+roll()*3)
  // Banks of the river.
  for(let i=0;i<1300;i++){const x=-300+roll()*600,z=roll()<.55?-100-roll()*190:105+roll()*190;if(within(RIVER,x,z)||apart(RIVER,x,z)<(z>0&&x>40?26:5)||(x>-20&&x<120&&z>-135&&z<-88))continue;tree(x,z,{h:3+roll()*7,kind:roll()<.35?'bush':undefined,ink:G[i%4]})}
  for(let i=0;i<22;i++){const t=roll()*360;if(i<7)person(-2+roll()*20,6+roll()*3,t,{y:.1,coat:['#3f5a78','#a44b3c','#e3ddd0'][i%3]});else if(i<11)person(7+roll()*8,-9+roll()*2,t,{y:2.75,coat:['#c9824a','#3f5a78'][i%2]});else if(i<14)person(-68+i*.5,41.8,t,{y:WATER+.5});else person(6+roll()*40,-94-roll()*6,t,{coat:['#c9824a','#3f5a78','#54603f'][i%3]})}
  for(const [x,z,t,l] of [[-62,45.6,90,7],[12,58,80,7],[150,-73,90,6],[5,-86.8,90,6],[120,20,120,6]])boat(x,z,WATER,t,{long:l})
}

export const castle={
  id:'almourol',name:['Almourol Castle','Burg Almourol'],place:['Praia do Ribatejo, Portugal','Praia do Ribatejo, Portugal'],spot:[-8.384,39.46195],zero:33,dem:'almourol',usual:2026,seed:67,reach:240,
  soil:{uGrass:'#8a9257',uDry:'#a79f6c',uSoil:'#b8a27c',uRock:'#aaa498',uTree:'#5f7340'},sun:[205,40],air:['#72a6da','#e6e8e6'],haze:.00009,sea:{y:-21,ink:'#3c5f66'},
  stages:[[2026,['Today','Heute'],['The castle after the repairs of the 19th and 20th centuries.','Die Burg nach den Arbeiten des 19. und 20. Jahrhunderts.']]],
  home:[[4,-4,4],152,14,120],cover:[[6,-3,4],146,5,104],mini:{view:[[4,-6,0],150,24,150],foot:-20.5},
  sights:[
    [['From the river','Vom Fluss'],[6,-4,6],160,-5,112],[['From the air','Aus der Luft'],[8,2,0],262,36,72],[['Main gate','Haupttor'],[-10,4,4],296,8,30],[['Lower court','Unterer Hof'],[9,0,8],252,44,30],[['Upper court','Oberer Hof'],[12,4,-9],272,30,26],[['Keep','Bergfried'],[1,13,-2],206,16,44],[['Northern side','Nordseite'],[8,0,-6],20,10,86],[['From above','Von oben'],[8,0,2],180,60,110]
  ],
  cuts:[],
  story:[['Older than the Templars was a post on this island, probably already in Roman times. In 1171 Gualdim Pais, master of the order in Portugal, rebuilt it to guard the line of the Tagus against the Almohads.','Älter als die Templer war ein Posten auf dieser Insel, wahrscheinlich schon in römischer Zeit. 1171 baute Gualdim Pais, Meister des Ordens in Portugal, ihn neu, um die Linie des Tejo gegen die Almohaden zu sichern.'],['When the frontier moved south, the castle lost its task. After the end of the Templars King Dinis gave it to another order. People are thought to have lived here until about 1600. Romantic writers of the 19th century filled it with giants and enchanted maidens.','Als die Grenze nach Süden rückte, verlor die Burg ihre Aufgabe. Nach dem Ende der Templer gab König Dinis sie einem anderen Orden. Bis etwa 1600 war sie wohl bewohnt. Romantische Schriftsteller des 19. Jahrhunderts füllten sie mit Riesen und verzauberten Jungfrauen.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']],['é',['Knights Templar','Tempelritter']]],
  about:['Outlines of walls, towers and shore come from the map, which gives the keep 20 metres. The other heights are scaled from photographs and may be two metres off. Walls and gates follow photographs from the river, the air and the courts. Rocks and plants are placed freely.','Die Umrisse von Mauern, Türmen und Ufer stammen aus der Karte, die dem Bergfried 20 Meter gibt. Die übrigen Höhen sind aus Fotografien gemessen und können um zwei Meter abweichen. Mauern und Tore folgen Fotografien vom Fluss, aus der Luft und aus den Höfen. Felsen und Pflanzen sind frei gesetzt.'],
  sources:[['World History Encyclopedia: Almourol Castle','https://www.worldhistory.org/Almourol_Castle/'],['Infopédia: Castelo de Almourol','https://www.infopedia.pt/artigos/$castelo-de-almourol'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
