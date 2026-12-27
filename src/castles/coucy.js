import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round} from './valois.js'
import {area,within,ASHLAR,DARK,EARTH,IRON,outline,PAVING,PLAIN,RUBBLE,WOOD} from './kit.js'
import {between,chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is the upper court, 119 m above the sea.
const STONE='#d8cfba',PALE='#e0d8c4',ROUGH='#c2b9a5',GREY='#b1aa9a',INFILL='#a89f8d',TRIM='#dfd6c1',WARM='#d3c5a6'
const BARE=[[[-74,-36],[-60,-50],[-36,-68],[-30,-82],[-12,-82],[-6,-66],[60,-6],[74,8],[72,30],[112,38],[164,70],[176,84],[174,206],[144,206],[104,198],[70,198],[34,202],[-2,206],[-14,200],[-18,160],[-26,92],[-36,48],[-62,50],[-64,20],[-66,-14]]]
const NOTREES=[...BARE,[[-110,-60],[-60,-90],[0,-95],[80,-20],[70,20],[-40,60],[-20,215],[-70,215],[-100,60]],[[-100,-50],[-190,-84],[-190,-24],[-100,16]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r

// Walls with the outside on the left hand: [x, z, top].
const HALL=[[-48.2,27,5],[-49.4,22,10.5],[-50.6,17,15.6],[-51.8,12,16.6],[-53.7,2.6,16.8],[-55,-4,16.2],[-56.4,-12,16.8],[-57.2,-18.6,17]]
const LODGE=[[-59,-40.4,15],[-55.4,-43.2,18.4],[-50.6,-46.8,19.6],[-45,-51,19.4],[-39.6,-55,19.8],[-35,-58.4,19.6],[-32.6,-60.2,15],[-29.6,-62.2,7]]
const EASTWALL=[[-14.4,-60.4,7],[-4,-50.4,7.4],[8,-39,7.6],[20,-27.4,7.6],[32,-15.6,8],[42,-5.8,8.2],[48.6,.6,8]]
const WEST=[[-6.6,190,-.6],[-8,176,.4],[-10.4,170,6],[-12,160,10],[-12.6,150,7.6],[-13.4,138,3.4],[-14.4,122,3.2],[-15,104,4],[-15.6,92,8],[-17.4,80,6],[-20,68,5],[-23.6,57,4.4],[-27.4,44.6,.4]]
const SOUTH=[[172,206.4,4],[158,199.6,4.6],[146,194.4,6],[138,193.4,6.4],[122,188,6.6],[112,184.6,6],[99,184.6,6],[75,185.6,5.4],[63,186.2,6.4],[40,189,7],[28,190.8,7],[14,192.4,6.6],[0,194,6]]
const TOWN=[[182.6,121,9],[182.6,150,11]],TOWN2=[[182.8,155.4,11],[182.6,170,10.6],[182.4,190,9.8],[182.2,208.4,9]]
const NORTH=[[67.4,35.4,6],[84,37.4,6.4],[100,40.4,6.6],[110,43,6],[122,49.4,6.6],[135,57,7],[148,65,7.4],[160,72,8],[178,83.6,8.4],[196,95.4,10]]

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM}),r=weathered(k,ruins(k,ground),ground),t=tools(k,m,r)
  halls(k,m,r,t);court(k,m,r,t,ground);towers(k,m,r,t);mound(k,r,ground,p);lower(k,m,r,t,ground);paths(k,ground);green(p,ground)
})}

/** Ruined walls with loose stones on their broken tops; `torn`: also on the faces, where the outer skin of the wall is gone. */
function weathered(k,plain,ground){
  const inks=['#c0b7a3','#c8bfab','#cdc4b0','#b9b09d','#b3b096']
  const wall=(ring,top,{torn=0,bare,...own}={})=>{
    plain.wall(ring,top,own);if(bare)return
    const tops=between(top),rag=own.rag??.45,inner=own.inner||[],xs=ring.map(c=>c[0]),zs=ring.map(c=>c[1])
    const stone=(x,z,y,s,i)=>k.using({ink:inks[Math.floor(Math.abs(chance(x,z,7))*4.99)],kind:PLAIN},()=>plain.crag(x,z,s*1.45,s*1.05,chance(x,z,i)*180,y-s*.5,y+s*(.16+.3*Math.abs(chance(z,x,6))),{n:6,rows:1,tip:.5,lean:.2}))
    for(let a=Math.min(...xs)+.4;a<Math.max(...xs);a+=1.4)for(let b=Math.min(...zs)+.4;b<Math.max(...zs);b+=1.4){
      const x=a+.45*chance(a,b,1),z=b+.45*chance(a,b,2);if(!within(ring,x,z)||inner.some(q=>within(q,x,z)))continue
      const y=tops(x,z),steep=Math.max(Math.abs(tops(x+.8,z)-y),Math.abs(tops(x,z+.8)-y));stone(x,z,y+rag*.1,(steep>.7?.16:.3)+(steep>.7?.08:.34)*Math.abs(chance(x,z,3)),4)
    }
    if(torn)ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let u=.5;u<l;u+=1.05){const x=p[0]+(q[0]-p[0])*u/l,z=p[1]+(q[1]-p[1])*u/l,y1=tops(x,z);for(let y=Math.max(ground(x,z),own.foot??-9)+.4;y<y1-.3;y+=.95){const v=chance(x+y,z,8);if(Math.abs(v)<torn&&!(own.windows||[]).some(w=>Math.hypot(w[0]-x,w[1]-z)<w[3]/2+1&&y>w[2]-.7&&y<w[2]+w[4]+.8))stone(x,z,y+.4*v,.2+.2*Math.abs(chance(y,x,9)),5)}}})
  }
  const line=(a,b,thick,top,more)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*thick/2,z=(b[0]-a[0])/l*thick/2;wall([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],top,more)}
  return {...plain,wall,line}
}
/** Places on a face where the stone is darker or its skin has fallen off: flat pieces with an uneven edge. */
const stains=(k,f,list)=>{for(const [u,y,w,h,ink,kind=RUBBLE] of list)k.using({ink,kind,loose:true},()=>{const n=14,c=[...f.at(u,.05)],e=Array.from({length:n},(_,i)=>{const a=i/n*6.2832,r=1+.32*chance(u+i,y,2);return at(f.at(u+Math.cos(a)*w/2*r,.05),y+Math.sin(a)*h/2*r)});for(let i=0;i<n;i++)k.tri([c[0],y,c[1]],e[i],e[(i+1)%n],[[u,y],...[i,(i+1)%n].map(j=>[u+Math.hypot(e[j][0]-c[0],e[j][2]-c[1])*Math.sign(Math.cos(j/n*6.2832)),e[j][1]])])})}

function tools(k,m,r){
  /** A wall along a path with the outside on its left, its outer line given; the inner side follows at `thick` metres. */
  const strip=(path,thick,{lift=0,out=0,steps,...own}={})=>{
    const n=path.map((_,i)=>{const e=[i-1,i].filter(j=>j>=0&&j<path.length-1).map(j=>{const a=path[j],b=path[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),[a,b]=e.length>1?e:[e[0],e[0]],q=Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]})
    const line=o=>path.map(([x,z],i)=>[x+n[i][0]*o,z+n[i][1]*o])
    const known=path.flatMap(([x,z,y],i)=>[[x,z,y+lift],[x+n[i][0]*thick,z+n[i][1]*thick,y+lift]]),slope=between(known)
    // Where a wall broke off, its courses stand out like stairs.
    r.wall(pos([...line(-out),...line(thick).reverse()]),steps?(x,z)=>{const y=slope(x,z);return y<steps?Math.round((y+.5*chance(x,z,11))/1.9)*1.9:y}:known,{rag:.3,step:1.4,...own})
  }
  /** A round tower, broken open at the top. rims: height of its edge by bearing; holes: [bearing, y, w, h, kind]. */
  const drum=(x,z,rad,y0,rims,{out=.9,low=y0+3.4,floor=-.6,thick=1.6,rag=.4,holes=[],grass}={})=>{
    const R=round(x,z,rad,44),w=holes.map(([b,y,a=.22,h=1.7,kind='rect'])=>[side(x,z,rad,b,1).at(.5),y,kind,a,h,.8,'dark'])
    k.solid(R,y0,low,{out,openings:w});k.solid(R,low,floor,{openings:w,top:[grass?'#75874b':'#b3a98f',EARTH]})
    r.wall(R,rims.map(([b,y])=>[x+Math.sin(b/57.3)*rad,z-Math.cos(b/57.3)*rad,y]),{rag,step:1.1,foot:floor-.3,inner:[round(x,z,rad-thick,32)]})
  }
  return {strip,drum}
}

function halls(k,m,r,{strip}){
  const {loose}=m
  k.using(story(['Great hall, west wall','Großer Saal, Westmauer'],['Enguerrand VII of Coucy set a hall for feasts here in the 14th century, about 60 metres long and 15 wide, named after the statues of the nine Worthies. Its outer wall still stands high above the slope.','Enguerrand VII. von Coucy richtete hier im 14. Jahrhundert einen Festsaal ein, etwa 60 Meter lang und 15 breit, benannt nach den Statuen der neun Helden. Seine Außenmauer steht noch hoch über dem Hang.']),()=>{
    const inner=(x,z,y,w,h,kind,deep=1.6)=>[x,z,y,w,h,kind,'stone',deep]
    strip(HALL,4,{rag:.8,step:.95,steps:15,sink:4,windows:[[-52.8,7,6.2,1.1,8.3,'rect'],[-55.9,-9,5,1.2,1.5,'rect'],[-51,15.6,5.8,1.2,2.6,'pointed'],[-54.6,-5,-4,.18,1.6,'rect','dark'],[-52.4,9,-4.6,.18,1.6,'rect','dark'],
      inner(-52.6,-14,7,3,8.4,'segment'),inner(-51.8,-8.9,3.6,2.6,5,'segment'),inner(-50.9,-3,7,3.2,8,'segment'),inner(-47.4,13,7.2,3.2,7.6,'segment'),
      ...[[-52,-11.4],[-50.6,-.4],[-49.2,5.4],[-47.4,13]].map(([x,z])=>inner(x,z,-.6,3.8,3.4,'round',.5))]})
    // Small corbels under the lost breastwork, and the darker foot of the wall
    const top=HALL.slice(2,-1).map(([x,z])=>[x,z]);k.corbels(Object.assign([...top]),14.4,{closed:false,out:.36,high:.5,wide:.26,every:.8})
    loose(WARM,ASHLAR,()=>{const L=HALL.map(([x,z])=>[x,z]);k.band(L,0,k.lengthOf(L,false),-.1,.12,-11,2.4,{closed:false});});loose(TRIM,PLAIN,()=>{const L=HALL.map(([x,z])=>[x,z]);k.band(L,0,k.lengthOf(L,false),-.1,.2,2.4,2.62,{closed:false})})
    // What is left of the vaults of the lower floor, torn off along the inner side
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [a,b,y] of [[-17.8,-13.6,5.6],[-7,-5.2,4.4],[3,4.6,5],[14.6,18,4.6],[20,25,3.4]]){const q=z=>-53+(z+17)*.176;r.wall(pos([[q(a)-.4,a],[q(a)+1.5,a+.3],[q(b)+1.3,b-.3],[q(b)-.4,b]]),[[q(a),a,y+1.6],[q(b)+1.4,b,y-1]],{rag:.6,step:.9,foot:-2,torn:.6})}})
    for(const [i,u,y,w,h,ink,kind] of [[1,2.6,9.4,2,3.4,'#cbc1ac'],[2,3,13.4,4,1.6,'#c6bda9'],[3,6,6,3,2,'#cdc3ac',ASHLAR],[4,3.4,12.4,4,2.2,'#cbc2ae',ASHLAR],[5,4,9,5,2.4,'#cfc6b1',ASHLAR],[6,3,13,3,2,'#c9c0ab',ASHLAR],[2,3.4,-3,5,2,'#c5b691',ASHLAR],[3,5,-6.4,6,2,'#bfb18f',ASHLAR],[4,3,-1,4,2,'#c8ba97',ASHLAR],[5,4,-5,5,2.4,'#c3b592',ASHLAR],[6,3.6,-2.4,4,3,'#c6b996',ASHLAR],[1,2.6,-5,3,3,'#c1b492',ASHLAR]]){const g=face(HALL[i+1],HALL[i]);stains(k,g.part(0,g.long,.1),[[u,y,w,h,ink,kind]])}
    const I=face([-44.3,26],[-53,-17.6]);stains(k,I.part(0,I.long,.05),[[7,9,4,6,'#c9bfab'],[17,14,6,2,'#c6bdaa'],[21,3.4,8,2.4,'#c0b7a3'],[33,4,6,2.6,'#c9bfab'],[39,13.6,4,3,'#c9bfab'],[12,2,5,2.4,'#c0b7a3']])
    // The low piece between the hall and the west tower
    strip([[-57.2,-18.4,5.4],[-56,-27,5.6]],3.4,{rag:.6,step:1.1,sink:4})
  })
  k.using(story(['Lodging, north-west wall','Wohnbau, Nordwestmauer'],['The tallest wall of the ruin belonged to the dwelling of the lords. Its windows lie in two rows above each other; the sky shows through them.','Die höchste Mauer der Ruine gehörte zum Wohnbau der Burgherren. Ihre Fenster liegen in zwei Reihen übereinander, durch sie sieht man den Himmel.']),()=>{
    // Places along the outer face, counted from the north-eastern end
    const f=face([-32.6,-60.2],[-59,-40.4]),w=(u,y,a,h,kind='rect')=>[...f.at(u),y,a,h,kind]
    strip(LODGE,3.4,{rag:.9,step:.95,steps:18,sink:4,windows:[w(8.2,13.6,1.9,2.9),w(13,13,2.4,3.4,'segment'),w(18.6,13.6,1.9,2.9),w(8.2,4.8,1.8,4.2),w(13,4.5,3.4,4.7,'round'),w(18.6,4.8,2.6,4,'segment'),
      [...f.at(24,-1),6,.2,1.6,'rect','dark'],[...f.at(10,0),-2,.2,1.6,'rect','dark'],[...f.at(20,0),-2,.2,1.6,'rect','dark'],...[[5,9.6],[16,9.4],[26,9]].map(([u,y])=>[...f.at(u,-3.4),y,1.6,2.6,'segment','stone',.8])]})
    loose(TRIM,PLAIN,()=>{const L=LODGE.slice(0,-1).map(([x,z])=>[x,z]);k.band(L,0,k.lengthOf(L,false),-.1,.16,3.3,3.55,{closed:false})})
    stains(k,f.part(0,f.long,.12),[[4,9,4,6,'#cbc1ac'],[13,17.4,4,1.8,'#cbc1ac'],[22,11,5,2.4,'#cdc4b0',ASHLAR],[28,8,4,5,'#cbc1aa',ASHLAR],[10,.4,7,2.4,'#d0c5ae',ASHLAR],[24,-2,7,3,'#cfc4ac',ASHLAR],[14,-4.4,8,2,'#ccc1a9',ASHLAR],[17,10.4,5,1.6,'#cbc2ae',ASHLAR]])
    k.using({ink:ROUGH,kind:RUBBLE},()=>{
      // Broken cross walls on the inner side
      r.line([-54.6,-38.4],[-50.4,-33],2.2,[[-54.6,-38.4,9.6],[-50.4,-33,6]],{rag:.6,step:1,torn:.6});r.line([-43.8,-47.4],[-39.6,-42],2,[[-43.8,-47.4,11.4],[-39.6,-42,4.6]],{rag:.6,step:1,torn:.6});r.line([-34.4,-54.4],[-29.4,-52.4],2.4,[[-34.4,-54.4,11],[-29.4,-52.4,5.6]],{rag:.6,step:1,torn:.6})
      strip([[-52,-31.6,6.4],[-46,-34.8,8],[-40.6,-39,6]],3,{rag:.6,step:1,torn:.5})
      strip([[-31.4,-58.6,7],[-27,-55.4,6],[-24.6,-50.4,6]],2.6,{rag:.6,step:1,torn:.4})
    })
  })
}

function court(k,m,r,{strip},ground){
  const {loose}=m
  k.using({...story(['Arches to the court','Bögen zum Hof'],['A pointed gateway and large pointed arches open from the grass of the court into the ground floor of the lodgings.','Ein spitzbogiges Tor und große Spitzbögen führen vom Rasen des Hofes in das Erdgeschoss der Wohnbauten.']),ink:'#cbc2ae',kind:ASHLAR},()=>{
    // Its face to the court, from the gateway to the north
    const f=face([-30.4,-30.6],[-15.6,-46.4]),q=(u,o=0)=>f.at(u,o),L=f.long,arches=[[2.8,2.4,4.4],[8.2,3.7,4.6],[12.9,3.7,4.6],[17.5,3.4,4.4]]
    r.wall(pos([q(0),q(L),q(L,-5),q(0,-5)]),[[...q(0),5.2],[...q(3),6.4],[...q(8),6.6],[...q(14),6.8],[...q(L),6.4],[...q(8,-5),6.2]],{rag:.55,step:.9,foot:-6,windows:[...arches.map(([u,w,h])=>[...q(u),.05,w,h,'pointed']),[...q(19.9),2.2,.9,1.3,'rect','dark']]})
    loose(TRIM,PLAIN,()=>{for(const [u,w,h] of arches){const e=outline('pointed',w+.3,h+.15),g=([a,y])=>at(q(u+a,.05),y+.05);for(let i=1;i<e.length;i++)k.beam(g(e[i]),g(e[(i+1)%e.length]),.3,.22)}})
    loose('#8d3a30',IRON,()=>{for(const [u,w] of arches.slice(1)){for(let a=-w/2+.2;a<w/2;a+=.24)k.beam(at(q(u+a,-1.2),.05),at(q(u+a,-1.2),2),.045);for(const y of [.4,1.9])k.beam(at(q(u-w/2,-1.2),y),at(q(u+w/2,-1.2),y),.06)}})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{
      // From the gateway to the hall, and the piece towards the north tower
      strip([[-54,-26.6,5.6],[-46,-28.6,5.4],[-38,-31.4,6.4],[-31.4,-35.4,6]],2.6,{rag:.6,step:.9,windows:[[-42,-30,-.9,1.6,2.8,'pointed']]})
      r.wall(pos([[-16.4,-46.6],[-11.4,-49.6],[-13,-58],[-18.4,-55.4],[-20,-50]]),[[-16,-47,6.6],[-12,-50,4],[-13,-57,7.6],[-18,-54,8]],{rag:.6,step:1,torn:.6})
    })
  })
  k.using({...story(['Hall terrace','Saalterrasse'],['Under the sandy floor lie vaulted cellars from the 14th century. Stumps of columns stand where the lower hall was.','Unter dem sandigen Boden liegen gewölbte Keller aus dem 14. Jahrhundert. Säulenstümpfe stehen, wo der untere Saal war.']),ink:ROUGH,kind:RUBBLE},()=>{
    // The torn wall between hall and court: strip with its outside to the west
    const path=[[-30,7.4,4.6],[-32,2,6],[-33,-3,5.4],[-34,-9,5.6],[-35.4,-15,4],[-36.4,-21,3],[-37,-28,3.4]].map(([x,z,y])=>[x-2.4,z,y]);strip(path,3.8,{rag:.7,step:1.1,torn:.5,windows:[[-35.8,-7,-.9,1.7,2.7,'pointed'],[-34.6,-.5,-.9,1.9,3,'round']]})
    loose('#c9bfa9',PLAIN,()=>{for(const [x,z,h] of [[-43.6,-21.4,.7],[-43.4,-15.4,2.7],[-42.6,-8,.8],[-42,-1.6,.7],[-41,5.6,1],[-40,12.6,.6]]){k.cone(x,z,.62,.6,-1.3,-.7,8);k.cone(x,z,.42,.4,-.7,h-.6,12)}for(const [x,z,t] of [[-45.4,-16.6,20],[-41,-12,70],[-39,9,40],[-44.6,1,15]])r.crag(x,z,.7,.45,t,-1.3,-.4,{lean:.2,tip:.6})})
    loose('#cdb98f',EARTH,()=>k.lid(pos([[-52,-26],[-39.6,-28],[-37.4,-20],[-36,-8],[-34.4,6],[-31.6,10],[-32,11.6],[-37.8,12],[-35.4,23.4],[-30,23],[-31,25],[-43,26.4],[-48.6,2]]),-.9))
    // The stairs down into the cellars
    k.using({ink:'#cdc4b0',kind:ASHLAR},()=>{r.wall(pos([[-37.2,12.4],[-31.6,12],[-29.6,22.4],[-35,23]]),.1,{rag:.03,step:3,foot:-3,inner:[pos([[-36.6,13.1],[-34.2,12.9],[-32.4,22.1],[-34.7,22.4]])]})});loose('#4a4238',DARK,()=>k.lid(pos([[-36.8,12.9],[-34,12.7],[-32.2,22.3],[-34.9,22.6]]),-.75))
  })
  k.using({...story(['Curtain wall to the north-east','Ringmauer im Nordosten'],['A straight wall joins the north and the east tower. On its inner side lie the remains of rooms that leaned against it.','Eine gerade Mauer verbindet Nord- und Ostturm. An ihrer Innenseite liegen die Reste der Räume, die sich an sie lehnten.'])},()=>{
    strip(EASTWALL,2.4,{rag:.22,step:1.6,sink:3.4});const L=EASTWALL.map(([x,z])=>[x,z]);loose(TRIM,PLAIN,()=>k.band(L,0,k.lengthOf(L,false),-.1,.14,-2.4,-2.2,{closed:false}))
    const f=face([48.6,.6],[-14.4,-60.4]),q=(u,o)=>f.at(u,o)
    k.using({ink:ROUGH,kind:RUBBLE},()=>{
      // Stumps of the rooms, seen from the court: their depth and height change from piece to piece
      const S=[[3,9,3.6,6.8],[10.6,13,4.4,3.4],[13,24,2.6,6.8],[26,28.4,5,4.4],[28.4,40,2.4,7],[41,44,5.6,6],[44,52,3.6,7.2],[52.6,55,8,6.2],[55,64,4.4,7.2],[64,67.4,8.4,6.8],[69.6,72,7,6.4],[72,82,4.2,7]]
      for(const [a,b,deep,y] of S)r.wall(pos([q(a,-2.2),q(b,-2.2),q(b-.4,-2.2-deep),q(a+.4,-2.2-deep)]),[[...q((a+b)/2,-2.2),y],[...q((a+b)/2,-2.2-deep),y-(deep>4?2.6:1.4)]],{rag:.55,step:1.1,torn:.45,sink:1.6,windows:b-a>7?[[...q((a+b)/2-2,-2.2-deep),.2,2.4,3.6,'pointed','stone',1.3],[...q((a+b)/2+2,-2.2-deep),.2,2.4,3.4,'pointed','stone',1.3]]:[]})
      for(const u of [12,20,31,37])r.line(q(u,-5),q(u+.6,-9.4),1,[[...q(u,-5),2.2],[...q(u+.6,-9.4),.5]],{rag:.4,step:.9,sink:1,torn:.4})
    })
  })
  k.using({...story(['Remains in the court','Reste im Hof'],['Two broken pieces of masonry stand alone on the grass.','Zwei Mauerbrocken stehen allein im Gras.']),ink:ROUGH,kind:RUBBLE},()=>{
    r.wall(pos([[-23,-15.4],[-19.4,-15.2],[-19,-11.6],[-22.6,-11.4]]),[[-22.6,-13,2],[-19.4,-15,3.6]],{rag:.6,step:1,torn:.6});r.wall(pos([[-12,-17],[-8.6,-16.4],[-7,-13],[-10,-12]]),[[-12,-17,5.4],[-7,-13,5]],{rag:.7,step:1,torn:.7});r.line([-19,-11.8],[-10,-12.6],.9,.5,{rag:.3,sink:1});r.line([-29,-9.4],[-23,-11],.8,.4,{rag:.3,sink:1})
  })
  k.using({...story(['Gate to the lower court','Tor zum unteren Hof'],['Walls beside the east tower mark the way from the lower court into the upper castle. The gate itself was destroyed after 1652.','Mauern neben dem Ostturm zeigen den Weg vom unteren Hof in die Oberburg. Das Tor selbst wurde nach 1652 zerstört.']),ink:ROUGH,kind:RUBBLE,loose:true},()=>{
    r.wall(pos([[28,14],[36,10.6],[37.6,14.4],[33.4,18],[30.4,18.6]]),[[28,15,4.6],[36,11,6],[33,18,7]],{rag:.6,step:1,torn:.6,sink:2})
    k.using({ink:STONE,kind:ASHLAR},()=>r.line([36.2,12.4],[43,13],2.4,[[36,12,6],[43,13,5.4]],{rag:.3,sink:2,windows:[[39.8,13.8,-.2,1.9,3.2,'pointed']]}))
    r.wall(pos([[42.6,11.4],[47.6,11],[48,15],[43,15.6]]),[[43,12,6.4],[47.6,14,6]],{rag:.5,step:1,torn:.5,sink:2});r.wall(pos([[44,-1],[49,-1.6],[53,1.4],[51,8],[46.6,6.4]]),[[45,0,7],[50,6,6]],{rag:.6,step:1,torn:.5,sink:3})
    r.line([62.6,18.6],[63.4,34],.9,[[62.6,18.6,2],[63.4,34,1]],{rag:.25,sink:2})
  })
  k.using({...story(['Cross wall to the south tower','Quermauer zum Südturm'],['It closed the upper castle towards the lower court.','Sie schloss die Oberburg zum unteren Hof ab.']),ink:STONE,kind:RUBBLE},()=>{
    strip([[-17.6,31.8,6.4],[-26,33.6,8.2],[-33,35.2,7],[-39.4,36.4,6]],3.4,{rag:.6,step:1,foot:-12,windows:[[-29,34.4,1.6,.9,1.6,'rect','dark']]})
    r.wall(pos([[-46,25],[-40,26],[-38,33],[-46,32]]),[[-46,26,7],[-39,32,5.4]],{rag:.6,step:1,torn:.5,foot:-7})
  })
  void ground
}

function towers(k,m,r,{drum}){
  const t=[
    [['West tower','Westturm'],['One of the four corner towers. In 1917 German troops blew them up together with the keep as they withdrew. Its rim is torn open towards the court.','Einer der vier Ecktürme. 1917 sprengten deutsche Truppen sie beim Rückzug zusammen mit dem Wohnturm. Sein Rand ist zum Hof hin aufgerissen.'],()=>drum(-60.2,-31.6,8.6,-10,[[0,6],[320,6.2],[270,6],[225,5.4],[180,4.6],[140,4],[90,.4],[50,1.6]],{floor:-1,rag:.5,thick:3,holes:[[290,1.4],[240,1],[330,1],[262,-5],[310,-5.4],[210,-5]]})],
    [['South tower','Südturm'],['This corner tower kept most of its lower part. Slits for archers look down the slope.','Dieser Eckturm behielt den größten Teil seines Unterbaus. Schießscharten blicken den Hang hinab.'],()=>drum(-47.6,37.8,10.1,-12.6,[[0,6.6],[45,6.8],[90,5.6],[135,3.8],[180,3.2],[225,3.4],[270,3.6],[315,5]],{floor:0,rag:.6,thick:4.6,holes:[[250,-1],[205,-1.2],[160,-1],[285,-6],[230,-6.6],[180,-6.6],[135,-6],[120,.4,.8,1.1],[268,1.2,.9,1]]})],
    [['North tower','Nordturm'],['Only a low stump with grass on it is left of the tower.','Von diesem Turm ist nur ein niedriger, mit Gras bewachsener Stumpf geblieben.'],()=>drum(-21.4,-68,9.2,-9,[[0,-1.2],[45,-.8],[90,-.4],[135,1],[180,-.6],[225,-1.2],[270,-1.6],[315,-1.6]],{floor:-1.7,low:-5.6,rag:.3,thick:1.5,grass:true,holes:[[20,-5],[60,-5],[320,-5],[285,-5]]})],
    [['East tower','Ostturm'],['The corner tower next to the way in. Its walls are more than four metres thick; the upper floors are gone.','Der Eckturm neben dem Zugang. Seine Mauern sind über vier Meter dick, die oberen Geschosse fehlen.'],()=>drum(59,9.4,9.5,-5.6,[[0,3.4],[45,6],[90,5.6],[135,5],[180,4],[225,2.4],[270,5],[315,4.6]],{floor:-.8,low:-2.4,rag:.6,thick:4.4,holes:[[40,.4],[85,.6],[130,.2]]})]
  ]
  for(const [name,text,draw] of t)k.using(story(name,text),draw)
}

function mound(k,r,ground,p){
  k.using({...story(['Rubble of the keep','Trümmer des Wohnturms'],['The keep of Enguerrand III was about 54 metres high and 31 metres across, with walls 7.5 metres thick at the foot. In 1917 it was blown up. The heap was left where it fell, as a memorial.','Der Wohnturm Enguerrands III. war etwa 54 Meter hoch und maß 31 Meter im Durchmesser, am Fuß waren die Mauern 7,5 Meter dick. 1917 wurde er gesprengt. Der Trümmerberg blieb als Mahnmal liegen.']),kind:PLAIN,loose:true},()=>{
    const tint=['#9c9585','#aaa291','#8f897b','#b4ac9a','#a0998a']
    for(let i=0;i<260;i++){
      const a=i*2.39996,e=Math.sqrt((i+.5)/260),x=5+Math.sin(a)*e*27+chance(i,1)*1.6,z=20-Math.cos(a)*e*21+chance(i,2)*1.6,s=.35+Math.abs(chance(i,3))**3*1.4,y=ground(x,z)
      if(y<.8||z<-2)continue
      k.using({ink:tint[i%5]},()=>r.crag(x,z,s*1.25,s*.85,chance(i,4)*180,y-s*.7,y+s*(.5+.35*chance(i,5)),{lean:.18,tip:.62,n:6,rows:2}))
    }
    // Pieces of wall that fell in one block
    k.using({kind:RUBBLE,ink:INFILL},()=>{for(const [x,z,l,w,t,h] of [[-6,12,2.6,1.6,30,2],[14,4,3,1.8,100,2.4],[24,22,2.4,1.8,60,2],[4,34,2.8,1.6,150,1.8],[-10,26,2.2,1.6,10,1.8],[16,16,2.4,1.7,80,1.9]]){const y=ground(x,z);r.crag(x,z,l,w,t,y-1.4,y+h,{lean:.25,tip:.55,n:9,rows:4})}})
  })
  for(let i=0;i<170;i++){const a=i*2.39996+1,e=Math.sqrt((i+.5)/170),x=4+Math.sin(a)*e*27,z=20-Math.cos(a)*e*20;if(ground(x,z)>1)p.tree(x,z,{h:.9+1.7*Math.abs(chance(i,8)),kind:'bush',ink:['#61783e','#6f8646','#55703a','#7a8c4c'][i%4]})}
}

function lower(k,m,r,{strip,drum},ground){
  const {loose}=m
  k.using({...story(['Walls of the lower court','Mauern des unteren Hofes'],['The lower court is far larger than the upper castle. A long wall with round towers guards it on the edge of the plateau.','Der untere Hof ist viel größer als die Oberburg. Eine lange Mauer mit Rundtürmen schützt ihn am Rand der Hochfläche.']),ink:PALE,kind:ASHLAR,loose:true},()=>{
    strip(WEST,2,{rag:.35,sink:3.4});strip(SOUTH,2.2,{rag:.2,sink:3.4});strip(TOWN,2.4,{rag:.2,sink:3});strip(TOWN2,2.4,{rag:.2,sink:3});strip(NORTH,1.8,{rag:.3,sink:3.4})
    loose(TRIM,PLAIN,()=>{for(const [l,y] of [[SOUTH,1.2]]){const L=l.map(([x,z])=>[x,z]);k.band(L,0,k.lengthOf(L,false),-.1,.14,y,y+.2,{closed:false})}})
    // The gap of the gate to the town
    k.using({ink:STONE},()=>{for(const z of [149.6,155.6])r.wall(pos([[176.6,z-.9],[183.4,z-.9],[183.4,z+.9],[176.6,z+.9]]),11.4,{rag:.2,sink:2})})
  })
  k.using({...story(['Towers of the lower court','Türme des unteren Hofes'],['Smooth round towers with a sloping foot and tall slits. Two on the west side have broken loose from the wall.','Glatte Rundtürme mit schrägem Fuß und hohen Scharten. Zwei an der Westseite haben sich von der Mauer gelöst.']),ink:PALE,kind:ASHLAR,loose:true},()=>{
    const row=(x,z,R,foot,rims,floor,seen)=>drum(x,z,R,foot,rims,{floor,low:foot+3.4,out:1.1,rag:.4,thick:1.5,holes:seen.flatMap(b=>[[b,foot+4.6,.2,1.9],[b+22,floor-2.6,.2,1.9]])})
    row(-4.6,197,5.6,-10.4,[[225,8.4],[135,6],[45,5]],3.4,[150,200,250,300]);row(34,193.4,5.4,-6.6,[[180,8.8],[270,8.4],[90,8]],5.6,[120,170,220]);row(69,189,5,-8,[[180,2.6],[270,6],[90,6.4]],.4,[120,170,220]);row(105,189,5.2,-8.6,[[180,4.6],[270,7.6],[90,4]],2.4,[120,170,220]);row(141.4,198,5.6,-8,[[180,5.6],[270,3],[90,7]],1.4,[120,170,220])
    // The two stumps on the west side
    k.using({ink:GREY,kind:RUBBLE},()=>{for(const [x,z,y] of [[-20,92,0],[-15.4,160,1.6]])r.wall(round(x,z,3.5,22),[[x-3.4,z,y-1.6],[x+3.4,z,y+1]],{rag:.7,step:.9,sink:2})})
  })
  k.using({...story(['Excavated walls','Ausgegrabene Mauern'],['Low walls of buildings in the lower court. The oldest remains of the castle belong to a church of the 12th century.','Niedrige Mauern von Gebäuden im unteren Hof. Die ältesten Reste der Burg gehören zu einer Kirche aus dem 12. Jahrhundert.']),ink:GREY,kind:RUBBLE,loose:true},()=>{
    const y=(x,z,h)=>ground(x,z)+h,low=(a,b,h=.6,w=.8)=>r.line(a,b,w,[[...a,y(...a,h)],[...b,y(...b,h)]],{rag:.25,sink:1.2,step:1.1})
    // Rooms beside the north wall
    for(const [a,b,h] of [[[68.4,41],[84,43.4],1.2],[[68.4,41],[66.6,56],1.1],[[84,43.4],[82.4,57.4],1],[[66.6,56],[82.4,57.4],.9],[[76,42.4],[74.6,56.4],1.1],[[67.8,47.6],[83.4,49.6],.8],[[86,44],[85,54],.7]])low(a,b,h,1)
    // The church, its apse to the east
    low([34,102],[58,102],.4);low([34,116.4],[58,116.4],.4);low([34,102],[34,116.4],.5);low([58,102],[58,104.4],.4);low([58,114],[58,116.4],.4);const A=Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [58+Math.sin(a)*8,109.2-Math.cos(a)*4.8]});for(let i=0;i<8;i++)low(A[i],A[i+1],.4)
    for(const [a,b] of [[[42,106.4],[56,106.4]],[[42,112.2],[56,112.2]],[[102,158],[122,157]],[[122,157],[123,174]],[[103,175],[123,174]],[[102,158],[103,175]],[[112,157.6],[113,174.6]]])low(a,b,.3)
  })
}

/** Paths of pale sand on the ground, as wide as they are walked. */
function paths(k,ground){
  k.using({ink:'#cfbd97',kind:PLAIN,loose:true},()=>{
    const way=(line,w)=>{for(let i=0;i<line.length-1;i++){const [a,b]=[line[i],line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2)),u=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],q=(j,s)=>{const x=a[0]+(b[0]-a[0])*j/n+u[0]*s,z=a[1]+(b[1]-a[1])*j/n+u[1]*s;return [x,ground(x,z)+.09,z]};for(let j=0;j<n;j++)for(const [s,t] of [[-1,0],[0,1]])k.quad(q(j,t),q(j+1,t),q(j+1,s),q(j,s))}}
    way([[-28,-32.6],[-14,-26],[-1,-19],[10,-12],[20,-6.6],[30,.6],[40,6.4],[45,8.6]],3);way([[-29,-7],[-14,-10.4],[-5,-12.6],[1,-16.6]],2);way([[40,7],[39.8,12.6],[40.4,16],[43,26],[47,38],[51,56],[56,68],[70,80],[96,94],[130,112],[160,136],[176,152.6]],2.4)
  })
}

function green(p,ground){
  void ground
  for(const [x,z,h] of [[18,85,20],[22,101,17],[35,123,13],[38,139,18],[46,150,16],[62,134,13],[57,124,8],[62,173,12],[80,126,15],[95,126,14],[104,141,12],[104,151,12],[122,133,14],[134,136,13],[141,146,17],[156,139,15],[151,154,14],[153,169,15],[115,64,15],[122,69,14],[172,108,22],[188,104,22],[188,119,15],[49,52,9],[49.4,31,8],[48,42,7],[55,72,7],[61,88,6]])p.tree(x,z,{h,kind:'round',ink:['#5c7340','#4d6635','#677c46'][Math.floor(k0(x,z)*3)]})
}
const k0=(x,z)=>Math.min(.99,Math.abs(chance(x,z)))

export const castle=surveyed({
  id:'coucy',name:['Château de Coucy','Burg Coucy'],place:['France','Frankreich'],spot:[3.3187,49.5217],zero:119,survey:260,office:'fr',woods:[250,.06],park:230,reach:260,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(NOTREES),level:[[[[-54,-26],[-39,-28],[-34,8],[-29,24],[-44,27]],-1],[[[36,19],[35,27],[52,27],[52,16],[38,15]],-0.5],[[[37.6,7],[42,7],[42,17],[37.6,17]],-0.2]],
  look:{loose:true,wall:['#e2d8c4',6],trim:'#e9e0cf',windows:{wide:1,high:1.5,every:4.6,story:3},parts:[]},
  soil:{uGrass:'#6f8d44',uDry:'#87964f',uSoil:'#a59a80',uRock:'#b0a894',uTree:'#456030',uPath:'#c3b797'},
  sun:[262,36],home:[[-26,0,-8],286,9,150],mini:{view:[[-14,4,-8],285,24,190],foot:-14},
  sights:[[['West wall of the great hall','Westmauer des großen Saals'],[-54,3,2],262,2,72],[['Windows of the lodgings','Fenster der Wohnbauten'],[-45,6,-50],322,4,58,undefined,[300,34]],[['Court and arches','Hof und Bögen'],[-27,5,-38],140,8,44,undefined,[170,45]],[['Hall terrace','Saalterrasse'],[-46,4,-6],158,24,52,undefined,[150,45]],[['Rubble of the keep','Trümmer des Wohnturms'],[4,4,16],12,18,70,undefined,[60,45]],[['South wall of the lower court','Südmauer des unteren Hofes'],[70,0,188],202,8,100,undefined,[215,36]],[['East tower and curtain wall','Ostturm und Ringmauer'],[40,1,-4],62,10,74,undefined,[70,36]],[['From above','Von oben'],[40,0,60],215,48,330]],
  more,
  stages:[[2026,['Today','Heute'],['The ruin with its four broken corner towers, the walls of two halls, the rubble of the keep and the long walls of the lower court.','Die Ruine mit ihren vier zerstörten Ecktürmen, den Mauern zweier Säle, den Trümmern des Wohnturms und den langen Mauern des unteren Hofes.']]],
  story:[['The castle stands on the end of a limestone plateau above the valley of the Ailette, beside its walled town. Enguerrand III, lord of Coucy, had the great fortress built between 1220 and 1240. In the 14th century Enguerrand VII made it a palace with large halls.','Die Burg steht am Ende einer Kalkhochfläche über dem Tal der Ailette, neben ihrer ummauerten Stadt. Enguerrand III., Herr von Coucy, ließ die große Festung zwischen 1220 und 1240 bauen. Im 14. Jahrhundert machte Enguerrand VII. daraus einen Palast mit großen Sälen.'],
    ['Louis of Orléans bought the castle early in the 15th century and carried the works on until he was murdered in 1407. In 1652 a royal order had it made useless for war, and it became a quarry. From 1856 the state had the ruin restored under Eugène Viollet-le-Duc, who put a roof and two iron hoops on the keep.','Ludwig von Orléans erwarb die Burg Anfang des 15. Jahrhunderts und baute weiter, bis er 1407 ermordet wurde. 1652 ließ ein königlicher Befehl sie für den Krieg unbrauchbar machen, danach diente sie als Steinbruch. Ab 1856 ließ der Staat die Ruine unter Eugène Viollet-le-Duc sichern, der den Wohnturm mit einem Dach und zwei Eisenringen versah.'],
    ['In 1917 the withdrawing German army blew up the keep and the four corner towers with 28 tonnes of explosives. From 1925 the architect Jean Trouvelot secured what was left. The rubble of the keep was kept as a memorial.','1917 sprengte die deutsche Armee beim Rückzug den Wohnturm und die vier Ecktürme mit 28 Tonnen Sprengstoff. Ab 1925 sicherte der Architekt Jean Trouvelot die Reste. Die Trümmer des Wohnturms blieben als Mahnmal liegen.']],
  about:['The ground with the mound of rubble, and the place, width and height of towers and walls, come from the laser survey of the French mapping agency. The windows of the two high walls, the arches to the court and the slits are drawn by hand after photographs. The single stones on the mound, the exact line of the broken edges, the niches on the inner sides and many slits are estimated. The excavated walls are simplified, and the cellars are not shown.','Das Gelände mit dem Trümmerberg sowie Ort, Breite und Höhe von Türmen und Mauern stammen aus der Laservermessung des französischen Kartenamts. Die Fenster der beiden hohen Mauern, die Bögen zum Hof und die Scharten sind nach Fotografien von Hand gezeichnet. Geschätzt sind die einzelnen Steine auf dem Berg, der genaue Verlauf der Bruchkanten, die Nischen an den Innenseiten und viele Scharten. Die ausgegrabenen Mauern sind vereinfacht, die Keller nicht dargestellt.'],
  bare:BARE,
  sources:[['Centre des monuments nationaux: Château de Coucy, visitor document (French, PDF)','https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/108c2f0cb79010616359a25139bb9e97.pdf'],['Ministère de la Culture: Château de Coucy (French)','https://www.culture.gouv.fr/espace-documentation/Repertoire-des-ressources-documentaires/Monuments-nationaux/Chateau-de-Coucy']]
})
