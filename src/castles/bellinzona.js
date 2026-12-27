import {PAVED,pave,SIDE,surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {fronts} from './fronts.js'
import {edge} from './wards.js'
import {arc,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {caps} from './caps.js'

// Castelgrande in metres around 9.02217 E, 46.19272 N; level 0 is 276 m above the sea, the inner court. All places are written as
// swisstopo gives them: metres east of 2722000 and north of 1116000, heights above the sea. L and P bring them to the model.
// Plan, ground and roofs were read from the terrain and surface model and the aerial picture; heights, windows and merlons from
// eight photographs, whose cameras were found from the corners of the towers and roofs.
const L=(x,y)=>[.2882+(x-238)*.9998+(y-935)*.0202,.1255+(x-238)*.0202-(y-935)*.9998],P=([x,y,z])=>[...L(x,y),z-276]
const STONE='#b7b0a3',GREY='#aaa397',BEIGE='#c9c0b1',FOOT='#b3aa9b',WHITE='#ece9e2',PALE='#d5cfc3',GABLE='#aea698',SLAB='#77736c',DARK='#4b443b',OAK='#5b4a3a'
// The hill inside the walls, where trees are set by hand.
const HILL=[[158,974],[160,962],[167,954],[163,946],[165,930],[170,912],[190,893],[205,888],[232,880],[258,888],[280,913],[304,962],[318,978],[312,1012],[300,1041],[258,1031],[196,994]].map(q=>L(...q))
const COURT=[[232,902],[256,907],[266,915],[290,962],[266,963],[233,966],[232,950]].map(q=>L(...q))
// Ways that the aerial picture shows: [width, line]; the first is the road through the walls and around the towers.
const WAYS=[[4.2,[[258,852],[269,866],[275,885],[284,903],[291.5,924],[298.5,946],[307,966],[308,979],[302,990],[290,998.5],[272,999],[252,993],[232,984.6],[216,977],[212.5,968],[218,958],[224,953]]],[5,[[222,953],[231,956],[237,965]]],[4,[[235,960],[227,935],[219,904]]],[7,[[270.8,914],[281,930],[290,945],[295.5,960]]]]
const PLACES=[Array.from({length:20},(_,i)=>[259.5+8*Math.cos(i*.314),920.5+8*Math.sin(i*.314)]),[[235.5,936],[242,943],[249.7,937],[243.4,930]],[[259,988],[280,990.6],[281,975],[262,975]]].map(q=>q.map(c=>L(...c)))
// Bare rock on the slopes: [how far it stands out, ring].
const ROCKS=[[3.6,[[265.4,895.4],[271,892.4],[280,904],[287.5,918],[293.6,931],[295,940.5],[287,931.4],[279.4,923.4],[275.6,916.6],[277.6,913.6],[271.6,904.6]]],[1.8,[[281,992],[289,993.6],[298.6,987],[303.6,974.6],[292,972],[283.2,969.4]]],[.9,[[283.6,966.4],[291.6,969.4],[300.6,972.4],[298.6,961],[292.4,962.4]]],[2.2,[[300.6,1040.6],[318,1050],[329,1032],[334,1016],[337.6,996],[333,975],[317.4,980.6],[313.8,1000],[310.6,1012],[306.4,1026]]],[1.8,[[311,966],[319,973],[331,966],[328,951],[318,949.6],[311,955]]],[1.5,[[233.4,968],[246,971.4],[260,975],[256.6,988.6],[244,986],[232,980]]],[1,[[202,888.6],[232,889],[231,879.6],[212,881],[200.6,885]]],[1.6,[[250,987.6],[258,990],[281,992.6],[289,994],[284,996.6],[262,995],[250,990.4]]],[.8,[[238,999],[247,1002],[258,1003.4],[257,1007.4],[247,1005]]],[.7,[[272,1030],[282,1031],[292,1032.6],[291,1035.4],[280,1033.6]]],[2,[[100,932],[112,919.6],[130,925.6],[163.6,934.6],[163,951.4],[146,953.4],[120,949],[102,941]]],[.9,[[215.6,962],[222.6,961],[222.4,967.4],[217,968]]]].map(([h,q])=>[h,q.map(c=>L(...c))])
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:PALE,roof:SLAB}),{rows,block,loose}=m,{cap}=caps(k,m),{roll}=k
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),F=(a,b)=>face(L(...a),L(...b)),R=r=>r.map(q=>L(...q)),h=z=>z-276
  const at=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  const wall=(ring,z0,z1,openings=[],o)=>k.solid(R(ring),h(z0),h(z1),{openings,...o}),roof=(faces,base,o)=>cap(faces.map(f=>f.map(P)),h(base),{ink:SLAB,over:.3,...o})
  /** Windows and doors as measured on a face: [middle, foot, wide, high, options]. */
  const cut=(f,list,own)=>list.flatMap(([u,z,w,t,o])=>rows(f,[[h(z),[u],{n:1,w,h:t,kind:'rect',over:false,back:'pane',deep:.5,sill:false,...own,...o}]]))
  const dark={back:'dark'},door={back:'door'},tip={kind:'pointed',back:'dark'}
  /** The holes of the scaffolding, left open in rows. */
  const pits=(f,u0,u1,z0,z1,{across=2.3,up=1.3,keep=.7}={})=>loose(DARK,PLAIN,()=>{for(let z=z0+up/2;z<z1;z+=up)for(let u=u0+across*(.3+roll()*.3);u<u1;u+=across)if(roll()<keep){const a=u+roll()*.5,y=h(z)+roll()*.15;k.quad(at(f,a,y,.02),at(f,a+.17,y,.02),at(f,a+.17,y+.19,.02),at(f,a,y+.19,.02))}})
  /** A merlon with a swallow's tail, and a plain one. */
  const TAIL=[[-.5,0],[.5,0],[.5,.94],[.34,1],[.17,.72],[0,.56],[-.17,.72],[-.34,1],[-.5,.94]]
  const merlon=(f,u,y,w,t,thick,out,tail)=>tail?k.plate(f.frame(u,out-thick/2),TAIL.map(([a,b])=>[a*w,y+b*t]),[],thick):block(f,u-w/2,u+w/2,y,y+t,out,out-thick)
  /**
   * A wall along [x, y, top of its breastwork], the outside on the right hand. over: the third number counts from the ground, the
   * higher side. walk: how far below the top a path runs behind the breastwork.
   */
  function rampart(path,{thick=1.1,crest='tail',step=2,w=1.15,t=1.35,deep=2.5,ink=STONE,over,walk=0,holes,close=1,slab=.55}={}){
    const q=path.map(([x,y,z])=>{const s=L(x,y);return [...s,z]}),n=q.length-1
    for(let i=0;i<n;i++){
      const a=q[i],b=q[i+1],f=face([a[0],a[1]],[b[0],b[1]]),l=f.long,e=thick/2,far=u=>[ground(...f.at(u,e+1)),ground(...f.at(u,-e-1))],g=u=>{const s=a[2]+(b[2]-a[2])*u/l;return over?Math.max(...far(u))+s:h(s)},c=Math.max(1,Math.round(l/6)),s0=i||!close?0:-.2,x=.35
      paint(ink,RUBBLE,()=>{
        for(let j=0;j<c;j++){
          const u=j?l*j/c:s0-(i?x:0),v=j===c-1?l+(i<n-1?x:0):l*(j+1)/c,low=Math.min(...far(u),...far(v))-deep,A=o=>[at(f,u,low,o),at(f,v,low,o),at(f,v,g(v),o),at(f,u,g(u),o)],O=A(e),I=A(-e)
          k.quad(...O);k.quad(O[3],O[2],I[2],I[3]);k.quad(I[1],I[0],I[3],I[2]);if(!j)k.quad(I[0],O[0],O[3],I[3]);if(j===c-1)k.quad(O[1],I[1],I[2],O[2])
        }
        const many=crest?Math.max(1,Math.round(l/step)):0
        k.using({loose:true},()=>{for(let j=0;j<many;j++){const u=(j+.5)*l/many;merlon(f,u,g(u)-.12,w*(.94+roll()*.12),t*(.95+roll()*.1)+.12,slab,e,crest==='tail')}})
        if(walk)k.using({loose:true},()=>{for(let j=0;j<c;j++){const u=l*j/c,v=l*(j+1)/c,o=[-e-walk,-e],y=s=>g(s)-1.1;k.quad(at(f,u,y(u),o[1]),at(f,v,y(v),o[1]),at(f,v,y(v),o[0]),at(f,u,y(u),o[0]))}})
      })
      if(holes)pits(f.part(0,l,e),.4,l-.4,holes[0],Math.min(a[2],b[2])-.6,{keep:.55})
    }
  }

  /** Living rock on a slope: a net over the ground with folds that lean to the north-east, as the gneiss of the hill does. */
  function rock(ring,rise,step=1.5){
    const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),spot=(i,j)=>{const a=Math.sin(i*127.1+j*311.7)*43758.5;return a-Math.floor(a)},x0=Math.min(...xs)-step,z0=Math.min(...zs)-step,n=Math.ceil((Math.max(...xs)-x0)/step)+2,m=Math.ceil((Math.max(...zs)-z0)/step)+2,net=[]
    for(let i=0;i<n;i++){net.push([]);for(let j=0;j<m;j++){
      const x=x0+(i+(spot(i,j)-.5)*.5)*step,z=z0+(j+(spot(j,i+7)-.5)*.5)*step,inner=within(ring,x,z)?edge(ring,x,z):-1,steep=Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))/2
      const s=x*.55+z*.83,t=z*.55-x*.83,fold=.5+.28*Math.sin(s*1.15+Math.sin(t*.31)*1.6)+.22*Math.sin(s*2.7+t*.4)+(spot(i,j+3)-.5)*.3;net[i].push([x,ground(x,z)+(inner<0?-1.2:-.25+Math.min(1,inner/1.6)*rise*(.45+.6*fold)/(1+steep*.5)),z,inner])}}
    // Half of the light follows the smooth shape, half the single face.
    const soft=net.map((row,i)=>row.map((q,j)=>{const a=net[Math.max(0,i-1)][j],b=net[Math.min(n-1,i+1)][j],c=row[Math.max(0,j-1)],d=row[Math.min(m-1,j+1)],u=(a[1]-b[1])/(b[0]-a[0]),w=(c[1]-d[1])/(d[2]-c[2]),l=Math.hypot(u,1,w);return [u/l,1/l,w/l]})),inks=['#86827b','#7b7770','#908c84','#716e68']
    const lay=(p,q,o)=>{const [a,b,c]=[p,q,o].map(([i,j])=>net[i][j].slice(0,3)),u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...f)||1;k.tri(a,b,c,[a,b,c].map(e=>[e[0],e[2]]),[p,q,o].map(([i,j])=>{const e=soft[i][j].map((w,h)=>w+f[h]/l),r=Math.hypot(...e)||1;return e.map(w=>w/r)}))}
    for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){if([net[i][j],net[i][j+1],net[i+1][j+1],net[i+1][j]].every(c=>c[3]<0))continue;k.using({ink:inks[Math.floor(spot(i>>1,j>>1)*4)],kind:PLAIN},()=>{lay([i,j],[i,j+1],[i+1,j+1]);lay([i,j],[i+1,j+1],[i+1,j])})}
  }
  for(const [rise,ring] of ROCKS)rock(ring,rise)
  // The lawns and ways as the aerial picture shows them: shadows had been taken for paths.
  if(data.around){
    data.around.areas=data.around.areas.filter(([kind,[q]])=>kind!==1||!within(HILL,...q[0]))
    const e=SIDE/PAVED;for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const x=(i+.5)*e-SIDE/2,z=(j+.5)*e-SIDE/2;if(Math.hypot(x+5,z)<125&&within(HILL,x,z))data.around.paved[j*PAVED+i]=0}
    for(const [w,line] of WAYS)line.slice(1).forEach((b,i)=>{const [a,c]=[L(...line[i]),L(...b)],f=face(a,c);pave(data,[f.at(-w/3,w/2),f.at(f.long+w/3,w/2),f.at(f.long+w/3,-w/2),f.at(-w/3,-w/2)])})
    for(const ring of PLACES)pave(data,ring)
  }

  /* ---- The two towers ---- */
  /** A tower of rubble whose roof of stone slabs lies on short pillars. ring: its eaves; faces in the order of the ring. */
  function tower(ring,z0,z1,tipz,at_,open){
    const c=[0,1].map(i=>ring.reduce((s,q)=>s+q[i]/4,0)),body=ring.map(q=>[0,1].map(i=>q[i]+(c[i]-q[i])*.035)),fs=body.map((q,i)=>F(q,body[(i+1)%4]))
    paint(GREY,RUBBLE,()=>wall(body,z0,z1-.02,fs.flatMap((f,i)=>cut(f,open[i],dark))))
    fs.forEach(f=>pits(f,.6,f.long-.5,z0+3,z1-2,{across:1.9,up:1.6,keep:.8}))
    // The slabs lie in courses, so the roof has three slopes a little steeper to the top.
    const e=ring.map(q=>[...q,z1]),mid=ring.map(q=>[at_[0]+(q[0]-at_[0])*.45,at_[1]+(q[1]-at_[1])*.45,z1+(tipz-z1)*.5]),top=[...at_,tipz]
    roof([...e.map((q,i)=>[q,e[(i+1)%4],mid[(i+1)%4],mid[i]]),...mid.map((q,i)=>[q,mid[(i+1)%4],top])],z1-.05,{over:.22})
    return fs
  }
  const belfry=(us,z,w,t=1)=>us.map(u=>[u,z,w,t,{deep:1.2}])
  k.using(story(['Torre Nera','Torre Nera'],['The “black tower”, about 28 metres high, was built around 1310. Its door lies high above the court, on the wall walk.','Der „schwarze Turm“, etwa 28 Meter hoch, wurde um 1310 gebaut. Seine Tür liegt hoch über dem Hof auf dem Wehrgang.']),()=>{
    const fs=tower([[222.9,960.4],[232.6,961.3],[232.5,968.2],[222.3,967.6]],272,303.8,306.5,[227.3,964.1],[
      [...belfry([1.8,4.6,7.3],302.6,1.2),[4.74,294.8,1,.8],[6.4,290.4,.95,.75],[6.5,287,.95,.8],[6.5,284.1,1,1.5],[6.6,278.2,1.3,2.2,door]],
      [...belfry([1.6,4.2],302.4,1.05,1.1),[4,286.5,.7,1.6,door],[2.2,279.8,.5,.8]],
      [...belfry([1.9,4.9,7.75],302.4,1.05),[5,293,.16,1.1],[5.2,287,.16,1.1]],
      [...belfry([1.9,4.75],302.27,1.3,1.1),[3.34,290.6,.18,1],[3.39,287,.18,1],[3.4,296,.18,1]]])
    // Corbels of a lost gallery on the way to the wall.
    loose(PALE,PLAIN,()=>{for(const u of [1,1.9,2.8,3.7])for(let i=0;i<3;i++)block(fs[1],u-.13,u+.13,h(284.9)+i*.28,h(284.9)+(i+1)*.28,.28*(i+1))})
    paint(GREY,RUBBLE,()=>k.solid(arc(...L(226.6,964.4),.45,45,405,4),h(305.4),h(307.2)));loose(OAK,PLAIN,()=>k.cone(...L(227.3,964.1),.05,.03,h(306.3),h(309.3),6))
    k.stairs([...L(229.4,957.6),h(276.2)],[...L(229.2,959.8),h(278.1)],2,{solidTo:h(275)})
  })
  k.using(story(['Torre Bianca','Torre Bianca'],['The “white tower”, about 27 metres high and only six metres wide, was built between 1250 and 1350 at the highest place of the rock. It stands in the ridotto, the small fortress within the castle.','Der „weiße Turm“, etwa 27 Meter hoch und nur sechs Meter breit, entstand zwischen 1250 und 1350 an der höchsten Stelle des Felsens. Er steht im Ridotto, der kleinen Festung in der Burg.']),()=>{
    tower([[266.8,971.3],[273,970.8],[273.2,976.6],[267.7,977.3]],273,307.1,309.1,[270,974],[
      [...belfry([1.5,3.8],305.9,1.1),[2.9,300.2,.5,.8],[3,294.1,.9,.9],[2.75,291,.7,1.1],[1.8,288.4,1,.6]],
      [...belfry([1.6,3.8],305.9,.95),[3.4,297.1,.5,.7],[2.4,290,.18,1]],
      [...belfry([1.6,3.9],305.9,1),[2.8,298,.18,1.1],[2.9,291,.18,1.1]],
      [...belfry([1.9,4.4],305.4,1.2,1.3),[3.08,295.7,.2,.95],[3.5,292.1,.18,.95],[2.96,288.5,.9,1.2]]])
    loose(OAK,PLAIN,()=>k.cone(...L(270,974),.05,.03,h(309),h(312),6))
  })

  /* ---- The house at the white tower, the arch and the ridotto ---- */
  k.using(story(['House at the white tower','Haus am weißen Turm'],['Plain rooms with small square windows above the court. The arch beside it carried the way from the wall to the innermost castle.','Schlichte Räume mit kleinen quadratischen Fenstern über dem Hof. Der Bogen daneben trug den Weg von der Mauer in die innerste Burg.']),()=>{
    const a=[266,963.7],b=[272.2,964.4],c=[282.6,966.9],d=[282.3,972.8],e=[273.3,970.6],g=[266.3,969.5],f1=F(a,b),f2=F(b,c),f3=F(c,d)
    paint(PALE,PLASTER,()=>wall([a,b,c,d,e,g],272,286.2,[...cut(f1,[[1.48,284.65,.65,.78],[3.7,284.65,.65,.78],[5.35,284.75,.41,.46],[1.48,282.3,.65,.8],[3.7,282.3,.65,.8],[5.35,282.4,.41,.45],[1.48,280,.45,.5],[3.7,280,.45,.5],[5.35,280,.34,.46]]),
      ...cut(f2,[...[2.16,5.27,7.33,9.38].flatMap(u=>[[u,284.5,.7,.95],[u,282.2,.76,.95]]),[2.1,279.8,.73,.87],[7.5,279.4,.95,1.3],[7.46,276.4,1.6,2.1]]),...cut(f3,[[3,283,.6,.8],[4.6,279.6,.5,.6]])]))
    roof([[[266,963.5,286.3],[272.2,964.3,286.35],[272,968,288.55],[266,966.7,288.65]],[[272.2,964.3,286.35],[282.8,966.8,286.4],[282.4,969.9,288.4],[272,968,288.55]],[[282.8,966.8,286.4],[282.5,972.9,286.4],[282.4,969.9,288.4]],[[282.5,972.9,286.4],[273,970.9,286.4],[266,969.6,286.4],[266,966.7,288.65],[272,968,288.55],[282.4,969.9,288.4]],[[266,969.6,286.4],[266,963.5,286.3],[266,966.7,288.65]]],286,{skirt:{ink:PALE,kind:PLASTER}})
    paint(PALE,PLASTER,()=>wall([[276.6,969.8],[277.4,969.9],[277.3,970.6],[276.5,970.5]],286,289.6));loose(SLAB,SLATE,()=>wall([[276.4,969.6],[277.6,969.7],[277.5,970.8],[276.3,970.7]],289.6,289.8))
    for(const u of [6.2])loose('#8d8579',PLAIN,()=>block(f1,u,u+.09,h(276),h(286.2),.1))
    paint(STONE,RUBBLE,()=>{
      wall([[262.3,962.4],[266.2,962.7],[266.2,965.2],[262.4,964.8]],274,278.7)
      // The flying arch.
      const f=F([261.6,972.6],[266.1,969.6]),l=f.long,r=[[-l/2,h(283.4)]];for(let i=0;i<=8;i++){const t=i/8;r.push([-l/2+l*t,h(284.4)+Math.sin(t*Math.PI/2)*2])}r.push([l/2,h(287.7)],[-l/2,h(287.2)]);k.plate(f.frame(l/2),r,[],1.3)
      wall([[261.8,965.6],[263.4,965.6],[262.4,973.6],[261,973.6]],274,282)
    })
  })
  k.using(story(['Ridotto','Ridotto'],['The innermost castle: a walled yard on bare rock around the white tower, the last refuge of the garrison.','Die innerste Burg: ein ummauerter Hof auf blankem Fels um den weißen Turm, die letzte Zuflucht der Besatzung.']),()=>{
    rampart([[282.4,972.6,285.3],[280.1,991.4,285.6]],{crest:'flat',step:2.3,w:1.35,t:1,holes:[279,0]});rampart([[280.1,991.4,285.3],[270.2,990.4,285.6],[260.3,989.4,285.9],[257.6,988.9,285.9]],{crest:'flat',step:2.35,w:1.4,t:1,holes:[277,0]})
    rampart([[257.6,988.9,283.2],[261.2,976.8,283.4]],{crest:null,thick:1})
    paint('#a9a59b',PAVING,()=>wall([[261.4,977.6],[280.8,974.5],[279.3,990.6],[258.8,988.3]],274,278.3))
  })
  k.using(story(['Wall of the court','Hofmauer'],['The wall between the two towers closed the inner court. Its merlons have the form of a swallow’s tail.','Die Mauer zwischen den beiden Türmen schloss den inneren Hof. Ihre Zinnen haben die Form eines Schwalbenschwanzes.']),()=>{
    rampart([[261.6,973.9,287.1],[247,970.2,286.8],[232.4,966.5,286.4]],{step:2.15,w:1.25,t:1.2,thick:1.5,slab:.6});const f=F([232.4,965.7],[261.6,973.1]);pits(f,1,f.long-1,278,286,{across:2.1,up:1.35,keep:.75})
  })

  /* ---- The south wing ---- */
  const D=[[211.3,889.9],[230.5,890.7],[231.2,901],[212.5,901]],S0=[229.3,894],E1=[244.6,893.2],E2=[260.5,897.8],E3=[270.7,908.2],N1=[264.8,912.6],N2=[256.5,905.5],N3=[245,900.3],N4=[231,900.3]
  k.using(story(['South wing','Südflügel'],['The high block at the corner and the bent wing beside it grew out of the medieval palace. Under the dukes of Milan they served the garrison; today they hold a restaurant and rooms for events.','Der hohe Eckbau und der geknickte Flügel daneben gingen aus dem mittelalterlichen Palast hervor. Unter den Herzögen von Mailand dienten sie der Besatzung, heute sind darin Gaststätte und Säle.']),()=>{
    const f=F(D[0],D[1]),e=F(D[1],D[2])
    paint(BEIGE,PLASTER,()=>{
      const g=.9;wall([[211.4,889.9+g],[230.55,890.7+g],D[2],D[3]],276,286);const front=[[211.3,889.9],[230.5,890.7],[230.55,890.7+g],[211.4,889.9+g]]
      wall(front,276,290.9,[...[4.86,9.87,14.84].flatMap(u=>cut(f,[[u,286,1,2.1,tip],[u,282.2,1,2.2,tip],[u,278.4,1.35,2.4,tip]])),...cut(f,[2,3.6,6.4,8.2,11.5,13.2,16.4,17.8].map(u=>[u,289.7,.35,.45,dark]))])
      // Blind windows to the east.
      loose('#a79c8a',PLAIN,()=>{for(const z of [286,282])for(const u of [1.8]){k.polygon([[-.5,0],[.5,0],[.5,1.5],[.25,2],[0,2.25],[-.25,2],[-.5,1.5]].map(([a,b])=>at(e,u+a,h(z)+b,.03)))}})
    })
    paint(FOOT,PLASTER,()=>k.solid(R([[211.3,889.9],[230.5,890.7],[230.3,894.5],[211.5,894.5]]),h(265),h(278.2),{out:1.3}))
    loose(SLAB,SLATE,()=>wall([[210.9,889.4],[230.9,890.2],[230.95,891.7],[211.1,890.9]],290.9,291.3));roof([[[211.4,890.8,291.2],[230.55,891.6,290.9],[231.3,901.1,286.1],[212.4,901.1,286.1]]],286,{skirt:{ink:BEIGE,kind:PLASTER},over:.35})
    // The bent wing: smooth plaster to the outside, white to the court.
    const s1=F(S0,E1),s2=F(E1,E2),s3=F(E2,E3),n1=F(N1,N2),n2=F(N2,N3),n3=F(N3,N4),r0=[231,896.8],r1=[245,898],r2=[260,903.4],r3=[267.8,910.8]
    const ledge=o=>({frame:[PALE,.12],...o})
    paint(BEIGE,PLASTER,()=>wall([S0,E1,E2,E3,r3,r2,r1,r0],274,286,[
      ...cut(s1,[...[2.2,5.85,8.35,12.9].map(u=>[u,284.55,.75,1.25,ledge()]),...[2.1,5.8,8.3].map(u=>[u,281.4,.82,1.7,ledge()]),[11.7,281.1,.93,1.37,ledge()],[1.5,278.4,1.1,1.15],[7.7,278.6,.6,.8],[7.7,277.2,.6,.9],[10.8,276.5,.6,.87]]),
      ...cut(s2,[...[3.17,8,12.8].map(u=>[u,284.35,.78,1.27,ledge()]),[3.3,281.26,.82,1.58,ledge()],[8.5,281.06,.87,1.07,ledge()],[2.46,277.3,1.6,1.9],[6.48,277.2,1.43,1.9]]),
      ...cut(s3,[...[4.7,9.3].map(u=>[u,284.15,.78,1.17,ledge()]),...[4.4,9.35].map(u=>[u,280.85,.9,1.29,ledge()]),[4.1,277.1,1.42,1.64],[9.3,277.1,1.42,1.64]])]))
    const u=(f,x,y)=>{const [a,b]=L(x,y),o=f.at(0);return (a-o[0])*f.d[0]+(b-o[1])*f.d[1]},high=(f,x,y)=>[u(f,x,y),282.2,.75,2],low=(f,x,y)=>[u(f,x,y),279,.6,1.3]
    paint(WHITE,PLASTER,()=>wall([N1,N2,N3,N4,r0,r1,r2,r3],274,286.1,[...cut(n1,[high(n1,258.2,907)]),...cut(n2,[high(n2,251.8,903.6),high(n2,247.8,901.8),[u(n2,251.9,903.6),276.7,1.2,2.9,door],low(n2,247.8,901.8)]),...cut(n3,[...[243.9,238.7,234.4].map(x=>high(n3,x,900.3)),...[244.2,238.8,233.6].map(x=>low(n3,x,900.3))])]))
    const y=z=>q=>[...q,z],S=y(286.3),N=y(286.4),T=y(288.5)
    roof([[S(S0),S(E1),T(r1),T(r0)],[S(E1),S(E2),T(r2),T(r1)],[S(E2),S(E3),T(r3),T(r2)],[S(E3),N(N1),T(r3)],[N(N1),N(N2),T(r2),T(r3)],[N(N2),N(N3),T(r1),T(r2)],[N(N3),N(N4),T(r0),T(r1)],[N(N4),S(S0),T(r0)]],285.95,{skirt:{ink:GABLE,kind:RUBBLE},over:.45})
    paint(GABLE,RUBBLE,()=>{const g=F(E3,N1);block(g,.02,g.long-.02,h(273),h(286.05),.05)})
    paint(FOOT,PLASTER,()=>k.solid(R([S0,E1,E2,E3,[268,910.8],[258.6,901.4],[244.2,896.6],[229.3,897]]),h(264),h(276.2),{out:1.5}))
    const pipe=(q,z0,z1)=>loose('#8a7d6d',PLAIN,()=>k.beam([...L(q[0],q[1])].flatMap((v,i)=>i?[h(z0),v]:[v]),[...L(q[0],q[1])].flatMap((v,i)=>i?[h(z1),v]:[v]),.11));pipe([244.7,892.95],275,286);pipe([260.7,897.6],275,286);pipe([229.4,893.7],275,286)
    for(const [x,q,z,s] of [[254,902,290,.8],[259.2,902.6,289.9,.8],[246,898.2,290.1,.8],[214,894.5,291.4,1],[230,895.3,291.8,1.1],[267.6,910.4,289.7,.6]]){paint(GABLE,RUBBLE,()=>wall([[x-s/2,q-s/2],[x+s/2,q-s/2],[x+s/2,q+s/2],[x-s/2,q+s/2]],286,z));loose(SLAB,SLATE,()=>wall([[x-s*.62,q-s*.62],[x+s*.62,q-s*.62],[x+s*.62,q+s*.62],[x-s*.62,q+s*.62]],z,z+.14))}
    // The portal in the corner of the court.
    const c=F([231,901.05],[212.6,901.05]);loose('#3f3a34',WOOD,()=>block(c,12.2,15.6,h(276.4),h(280.4),.06));loose('#5d5f60',PLAIN,()=>block(c,11.8,16,h(280.6),h(280.85),1.9))
  })

  /* ---- The west wing ---- */
  k.using(story(['Arsenal','Arsenal'],['The long west wing served as arsenal and barracks in the 19th century. The architect Aurelio Galfetti made it part of the restored castle between 1984 and 1991: rough stone to the west, white to the court. A lift through the rock now leads up from the town.','Der lange Westflügel diente im 19. Jahrhundert als Zeughaus und Kaserne. Der Architekt Aurelio Galfetti fügte ihn 1984 bis 1991 in die restaurierte Burg ein: rauer Stein nach Westen, Weiß zum Hof. Ein Aufzug durch den Fels führt heute von der Stadt herauf.']),()=>{
    const a=[204.8,890.6],b=[211.3,889.95],c=[211.4,900.9],d=[217.6,900.6],e=[230.1,948.1],g=[222.7,950.3],r=[211.2,897.4],q=[227,948.95],w=F(g,a),t=F(d,e),s=F(a,b),n=F(e,g)
    paint(GABLE,RUBBLE,()=>{
      wall([a,b,c,r,q,g],270,286.2,[...cut(w,[6,16.5,27,37.5,48].map(u=>[u,275.6,.3,2.6,dark])),...cut(w,[[56,283,.6,1],[59.5,283,.6,1]]),...cut(s,[[1.6,283.4,.6,1.1],[4.4,283.4,.6,1.1],[1.6,280,.6,1.2],[4.4,280,.6,1.2]])])
      k.solid(R([a,b,[211.3,894],[222.8,949.9],[g[0],g[1]]]),h(263),h(275),{out:1})
    })
    const french=u=>[[u,284.26,1.05,1.2],[u,280.9,1.05,3]],p5=[4.5,9.2,14.6,19.3,24.7,29.4,36.2,40.9]
    paint(WHITE,PLASTER,()=>wall([d,e,q,r,c],274,286,[...cut(t,p5.flatMap(french),{frame:['#d9d7d1',.1],bars:[2,1,'#8b8f92']}),...cut(t,[[40.9,276.9,1.4,2.6,door],[45.6,278.2,.8,1.4]])]))
    paint(GABLE,RUBBLE,()=>{block(n,.02,n.long-.02,h(273),h(286),.06);block(t,t.long-2.8,t.long+.04,h(273),h(285.98),.05)})
    roof([[[204.6,890.4,286.8],[211.4,889.8,286.8],[211.2,897.4,289.2]],[[211.4,889.8,286.8],[211.5,900.8,286.5],[217.7,900.5,286.2],[211.2,897.4,289.2]],[[217.7,900.5,286.2],[230.2,948.2,286.2],[227,949.3,289.1],[211.2,897.4,289.2]],[[230.2,948.2,286.2],[222.6,950.4,286.8],[227,949.3,289.1]],[[222.6,950.4,286.8],[204.6,890.4,286.8],[211.2,897.4,289.2],[227,949.3,289.1]]],285.9,{skirt:{ink:GABLE,kind:RUBBLE},over:.5})
    paint(GABLE,RUBBLE,()=>wall([[224.7,945],[225.7,944.7],[226,945.7],[225,946]],286,290.4))
    // Between the arsenal and the black tower: gate and low wall.
    rampart([[222.9,960,279.4],[223.2,951,279.2]],{crest:null,thick:.8,close:0});loose('#3f3a34',WOOD,()=>{const f=F([223.7,951.5],[223.4,959.6]);block(f,2.4,5.6,h(275.6),h(278.6),.1)})
  })

  /* ---- The gate tower ---- */
  k.using(story(['Gate tower','Torturm'],['The way up from the town passes between two walls to this small tower and through its arch into the court. A box on corbels above the gate allowed the guards to strike straight down.','Der Weg von der Stadt führt zwischen zwei Mauern zu diesem kleinen Turm und durch seinen Bogen in den Hof. Ein Erker auf Kragsteinen über dem Tor erlaubte den Wächtern, senkrecht nach unten zu wirken.']),()=>paint(GABLE,RUBBLE,()=>{
    const a=[268.9,910.9],b=[271.05,915.45],c=[266.9,917.4],d=[264.8,912.8],e=F(a,b),n=F(b,c)
    wall([a,b,c,d],269,284,[...cut(e,[[3,273.3,1.7,3,{kind:'round',back:'dark',deep:2.5}]]),...cut(n,[[1.25,277,1.35,3.1,{kind:'round',back:'dark',deep:1.6}],[3.25,277,1.35,3.1,{kind:'round',back:'dark',deep:1.6}],[2.9,281.4,2.4,1.7,{back:'dark',deep:1.6}]])])
    k.using({loose:true},()=>{block(e,1.9,5.3,h(280.7),h(282),.65);block(e,1.9,5.3,h(283),h(284),.65);for(const u of [1.9,3.4,4.85])block(e,u,u+.45,h(282),h(283),.65);for(const u of [2,2.9,3.8,4.7])for(let i=0;i<3;i++)block(e,u,u+.28,h(279.8)+i*.31,h(279.8)+(i+1)*.31,.21*(i+1));block(e,-.2,1.2,h(281.2),h(283.9),.45)})
    loose(DARK,PLAIN,()=>k.quad(at(e,2.2,h(282),.3),at(e,5,h(282),.3),at(e,5,h(283),.3),at(e,2.2,h(283),.3)))
    roof([[[269.4,910.5,284.2],[271.9,915.2,284.2],[267.8,914.3,285.5]],[[271.9,915.2,284.2],[266.8,917.6,284],[267.8,914.3,285.5]],[[266.8,917.6,284],[264.6,912.9,284.4],[267.8,914.3,285.5]],[[264.6,912.9,284.4],[269.4,910.5,284.2],[267.8,914.3,285.5]]],283.95,{over:.3})
  }))

  /* ---- The walls around the way up ---- */
  k.using(story(['Outer wall towards the town','Äußere Mauer zur Stadt'],['Between this wall and the one of the court the only road climbs to the gate. Whoever came up it was shot at from both sides.','Zwischen dieser Mauer und der des Hofes steigt der einzige Weg zum Tor hinauf. Wer hier heraufkam, wurde von beiden Seiten beschossen.']),()=>{
    rampart([[257,890.6,271.3],[263.8,896.8,271.9],[270.4,905.1,272.7],[276.8,914.2,273.4]],{step:2.05,w:1.2,t:1.6});rampart([[276.8,914.2,274.6],[273.4,917.2,276.6]],{crest:null,thick:.9})
    rampart([[273.2,917.2,277.3],[279,926,276.7],[288,934,276.1],[293.6,942.4,275.1],[297.6,956,274.3],[300.3,965,273.4],[304.4,973,273]],{step:2,w:1.2,t:1.45,holes:[268,0]})
    rampart([[304.4,973,273.2],[300,973.4,273.6],[291,970.6,276.6],[283,967.4,278.4]],{crest:null,thick:.9})
    // Wall between the road and the court.
    rampart([[266.4,914.8,277.1],[270.6,922,277.2],[277.6,935,277.3],[284.6,948.4,277.6],[290.6,961.4,278]],{crest:null,thick:.8,ink:GREY});rampart([[290.6,961.4,278],[289.4,965.4,277.6],[283,967.2,277.6]],{crest:null,thick:.8,ink:GREY})
    // Leaning supports outside.
    paint(STONE,RUBBLE,()=>{const f=F([293.6,942.4],[297.6,956]);for(const u of [1.5,5,8.6,12.2])block(f,u-.5,u+.5,h(258),h(271.3),.7,-.2,3)})
  })
  k.using(story(['Terrace','Terrasse'],['A bastion below the south wing, today with vines on a pergola.','Eine Bastion unter dem Südflügel, heute mit Reben auf einer Pergola.']),()=>{
    rampart([[231,887,272.9],[232.6,882.9,272.9],[238,883.4,272.9],[244,885,272.9],[250.4,888.2,272.9],[255.6,892.2,272.9]],{crest:null,thick:.7});paint('#a9a195',PAVING,()=>wall([[231.2,887],[232.8,883.4],[244,885.4],[255,892],[256.4,895],[244.6,892],[230.6,892]],268,272.05))
    loose('#6d655a',WOOD,()=>{const a=[[234,885.2],[238.5,885.6],[243,886.8],[247.5,889],[251.6,891.6]],b=[[233.6,889],[238.2,889.4],[242.6,890.4],[246.6,892],[250,894.4]];const v=(q,z)=>{const [x,y]=L(...q);return [x,h(z),y]};a.forEach((q,i)=>{k.beam(v(q,272),v(q,274.7),.16);k.beam(v(b[i],272),v(b[i],274.7),.16);k.beam(v(q,274.7),v(b[i],274.7),.14);if(i){k.beam(v(a[i-1],274.8),v(q,274.8),.12);k.beam(v(b[i-1],274.8),v(b[i],274.8),.12)
      for(let j=0;j<4;j++){const t=(j+.5)/4,mix=(s,e)=>[s[0]+(e[0]-s[0])*t,s[1]+(e[1]-s[1])*t];k.beam(v(mix(a[i-1],q),274.9),v(mix(b[i-1],b[i]),274.9),.07)}}})})
    loose('#6f8a3c',LEAVES,()=>{for(let i=0;i<46;i++){const t=roll(),s=roll(),x=234+t*17,y=885.4+t*t*6+s*3.4;k.cone(...L(x,y),.5+roll()*.4,.2,h(274.85),h(275.15)+roll()*.2,6,{under:true})}})
  })

  /* ---- The hill: lower walls in the south, the north and the east ---- */
  k.using(story(['Walls around the hill','Mauern um den Hügel'],['The oldest fortress on this rock is known from the 4th century. The ring around the wide lawn goes back to the 10th and 11th century in its oldest parts.','Die älteste Festung auf diesem Felsen ist aus dem 4. Jahrhundert bekannt. Der Ring um die weite Wiese geht in seinen ältesten Teilen auf das 10. und 11. Jahrhundert zurück.']),()=>{
    rampart([[158,859,1],[165,857.9,1],[176,860.9,1],[187,864,1],[190,867,1],[197,880,1],[202.4,890,1.6]],{over:true,crest:'flat',step:2.1,w:1.2,t:.9,thick:.9});rampart([[266.4,868,.9],[252,881.4,.9],[250.4,885.4,1.2]],{over:true,crest:null,thick:.6});rampart([[264.4,866,.9],[249,880.4,.9]],{over:true,crest:null,thick:.6})
    // A small square tower on the way down, and the wall beside the road.
    rampart([[188,866,1.2],[195,868,1.2],[194.6,876,1.2],[188.4,874.6,1.2],[188,866,1.2]],{over:true,crest:'flat',step:2,w:1.15,t:1,thick:.8})
    rampart([[268,860,258],[272.4,874,259.4],[278.6,889,260.5],[287,905,261.7],[294.4,924,263.2],[301.6,946,265.2],[309.4,964,266.8],[311,975,267.6]],{crest:null,thick:.6,deep:4})
    rampart([[222.4,969,280.4],[214.8,973.2,279],[205,980.2,277.2],[196.2,991,275.2]].map(([x,y])=>[x,y,1.5]).reverse(),{over:true,crest:null,thick:.8})
    rampart([[300.2,1039.4,1.1],[280,1034.4,1.1],[260,1029.3,1.1],[240,1020.4,1.1],[220,1011.2,1.1],[200.4,1000.2,1.1],[195.6,991,1.2]],{over:true,crest:null,thick:.8})
    rampart([[310,975,1.1],[316,980,1.1],[315.2,985,1.1],[312.2,1000,1.1],[309.4,1012,1.1],[305.2,1026,1.1],[300.2,1039.4,1.1]],{over:true,crest:'flat',step:2.1,w:1.15,t:1,thick:.8})
    // A small round turret on the eastern wall.
    const [x,z]=L(312.4,1012.4),y=Math.max(ground(x-3,z),ground(x-2,z));paint(STONE,RUBBLE,()=>{k.solid(arc(x,z,1.6),y-7,y+1);k.parapet(arc(x,z,1.6,0,360,16),y+.98,{thick:.35,breast:.05,high:.9,merlon:.9,gap:.6,loops:false})})
  })

  /* ---- The western court and the Murata ---- */
  k.using(story(['Western court','Westlicher Vorhof'],['The large outer court gave shelter to the people and animals of the valley. On its north side the wall walk rests on a row of arches.','Der große Vorhof bot den Menschen und Tieren des Tals Schutz. An seiner Nordseite ruht der Wehrgang auf einer Reihe von Bögen.']),()=>{
    const N=[[196,991,276.4],[190.6,992,275.9],[188.8,987.4,275.6],[184.6,990.2,275.3],[183.8,988,275.1],[174.8,985.8,273.9],[163.4,978.2,271.9],[158.4,974.6,270.4]]
    rampart(N,{step:2.1,w:1.25,t:1.2,crest:'flat',thick:.9});rampart([[158.4,974.6,270.3],[159.2,965.6,270.5],[161.6,960.2,270.9],[165.6,954.4,271.8]],{step:2.05,w:1.2,t:1.2,crest:'flat',thick:1})
    // The arches that carry the wall walk.
    const line=[[184,985.8],[175.4,983.6],[164.6,976.4]];line.slice(1).forEach((b,i)=>{const a=line[i],f=F(b,a).part(0,Math.hypot(b[0]-a[0],b[1]-a[1])),l=f.long,c=Math.round(l/2.75),e=l/c,z=[[274.2,273],[273,271]][i],y=u=>h(z[1]+(z[0]-z[1])*u/l),g=u=>ground(...f.at(u,.3))-1
      paint(GREY,RUBBLE,()=>{for(let j=0;j<c;j++){const u=j*e,v=u+e,m=(u+v)/2,r=[[u-l/2,g(u)],[u+.42-l/2,g(u)]],s=y(m)-1.45;for(let q=0;q<=8;q++){const t=Math.PI*(1-q/8);r.push([m-l/2+Math.cos(t)*(e/2-.42),s+Math.sin(t)*.95])}r.push([v-.42-l/2,g(v)],[v-l/2,g(v)],[v-l/2,y(v)],[u-l/2,y(u)]);k.plate(f.frame(l/2,-.45),r,[],.9);k.quad(at(f,u,y(u),0),at(f,v,y(v),0),at(f,v,y(v),-2.2),at(f,u,y(u),-2.2))}})
      loose(DARK,PLAIN,()=>{for(let j=0;j<c;j++)k.quad(at(f,j*e,g(j*e),-1.7),at(f,j*e+e,g(j*e+e),-1.7),at(f,j*e+e,y(j*e+e)-.1,-1.7),at(f,j*e,y(j*e)-.1,-1.7))})})
    // The bastion in the south-west, on two levels.
    rampart([[166.4,953.6,276.2],[163.7,953.3,276.2],[163.4,946,276.4]],{step:2,w:1.2,t:1.25,crest:'flat'});rampart([[163.4,946,276.4],[172.8,945.2,276.6]],{step:2,w:1.2,t:1.25,crest:'flat'})
    rampart([[172.8,945.2,276.7],[171.6,935.6,276.8],[170.7,929,276.9],[172.2,925.6,276.9]],{step:2,w:1.2,t:1.25,crest:'flat'});rampart([[172.2,925.6,276.9],[174.2,926.6,276.9],[178.8,915.4,277.1],[175.4,911.2,277.3],[180.3,905.8,277.4],[190.4,912.4,277.4],[204,903.8,277.6]],{step:2.05,w:1.2,t:1.25,crest:'flat'})
    paint('#a9a195',PAVING,()=>wall([[178.6,914.6],[176.2,911.4],[180.4,907],[184.6,911.2],[181.4,915.2]],271,275.4))
    rampart([[163.4,945.6,271.2],[164.9,935,271.2],[168.4,922,271.2],[170.2,913.6,271.2],[174,906.6,271.2],[178.4,902.4,271.2],[190,894.8,271.2],[202,889.8,272]],{crest:null,thick:.7,ink:GREY})
    rampart([[167.6,955,276.2],[175,959.4,275.8],[187,961.4,275]],{crest:null,thick:1.4});rampart([[166.4,953.6,276.2],[167.6,955,276.2]],{crest:null})
  })
  k.using(story(['Murata','Murata'],['The Murata closed the whole valley, from this rock down to the river Ticino: a covered way between two parapets for horse and man. The Visconti of Milan built it in the 14th century, the Sforza made it stronger between 1486 and 1489. The flood of 1515 tore its western end away.','Die Murata sperrte das ganze Tal, von diesem Felsen bis zum Fluss Tessin: ein Weg zwischen zwei Brustwehren, breit genug für Reiter. Die Visconti von Mailand bauten sie im 14. Jahrhundert, die Sforza verstärkten sie 1486 bis 1489. Die Flut von 1515 riss ihr westliches Ende fort.']),()=>{
    /** The wall walk between two parapets: its north and south edge as [x, y], heights of the way. */
    const way=(n,s,z)=>{
      const N=n.map((q,i)=>[...L(...q),h(z[i])]),S=s.map((q,i)=>[...L(...q),h(z[i])])
      paint(STONE,RUBBLE,()=>{for(let i=0;i<n.length-1;i++){const [a,b,c,d]=[S[i],S[i+1],N[i+1],N[i]],v=(q,y)=>[q[0],y,q[1]],low=q=>Math.min(ground(q[0]-2,q[1]),ground(q[0],q[1]+2),ground(q[0],q[1]-2))-3
        k.quad(v(a,low(a)),v(b,low(b)),v(b,b[2]),v(a,a[2]));k.quad(v(c,low(c)),v(d,low(d)),v(d,d[2]),v(c,c[2]))}})
      k.using({ink:'#8f8c66',kind:PLAIN},()=>{for(let i=0;i<n.length-1;i++){const v=q=>[q[0],q[2],q[1]];k.quad(v(S[i]),v(S[i+1]),v(N[i+1]),v(N[i]))}})
      for(const e of [S,[...N].reverse()])for(let i=0;i<e.length-1;i++){
        const a=e[i],b=e[i+1],f=face([a[0],a[1]],[b[0],b[1]]),l=f.long,y=u=>a[2]+(b[2]-a[2])*u/l,c=Math.max(1,Math.round(l/2.02)),t=.55
        paint(STONE,RUBBLE,()=>{const A=q=>[at(f,0,y(0)-.4,q),at(f,l,y(l)-.4,q),at(f,l,y(l)+1,q),at(f,0,y(0)+1,q)],O=A(0),I=A(-t);k.quad(...O);k.quad(I[1],I[0],I[3],I[2]);k.quad(O[3],O[2],I[2],I[3]);k.using({loose:true},()=>{for(let j=0;j<c;j++){const u=(j+.5)*l/c;block(f,u-.6,u+.6,y(u)+.88,y(u)+2,0,-t)}})})
      }
    }
    way([[-71,939.6],[-60,940.5],[-44,941.8],[-28,943],[-12,944.2],[0,945.2],[30,947.4],[47.4,948.6]],[[-71,935],[-60,935.8],[-44,936.8],[-28,937.8],[-12,939],[0,939.8],[30,941.8],[47.6,943.4]],[235.4,239,244.6,246.6,248.8,250.1,254.2,256.6])
    way([[56,949],[80,956.6],[100,963.6],[120,970.6],[140,977.6],[150,981.2]],[[57.4,944.4],[80,951.8],[100,958.6],[120,965.6],[140,972.6],[151,976.6]],[257.4,257,257.6,260.2,265,268])
    const [x,z]=L(52,945);paint(STONE,RUBBLE,()=>{const r=arc(x,z,5,0,360,28);k.solid(r,h(246),h(257.6),{out:.5,top:['#8f8c66',PLAIN]});k.parapet(r,h(257.58),{thick:.55,breast:1,high:1,merlon:1.2,gap:.8,loops:false})})
    // The corner tower, open to the sky, where the Murata meets the court.
    rampart([[163.2,979.4,269.2],[161,986.6,269.2],[148.6,983.6,269.4],[151,974,269.6],[158,974.4,269.8]],{step:2.1,w:1.25,t:1.1,crest:'flat',thick:1})
  })

  /* ---- Rock, trees, people, the town ---- */
  for(const [x,y,t,kind,ink] of [[214,1008,17,'round','#4b6335'],[225.5,997.5,19,'round','#5e4c3a'],[238.5,1007,9.5,'round','#577240'],[291.5,1007,8.7,'round','#4d6a37'],[175.5,951.5,8,'round','#7d5c4e'],[234.5,909.5,7.6,'round','#4f6b36'],[301,926,4,'bush','#5f7a3e'],[293,917,4,'bush','#567038'],[305,908,3.8,'bush','#5f7a3e']]){const [a,b]=L(x,y);p.tree(a,b,{kind,h:t,ink})}
  // Vines in rows below the walls.
  k.using({ink:'#66813a',kind:LEAVES,loose:true},()=>{
    const row=(a,b)=>{const f=F(a,b),n=Math.max(1,Math.round(f.long/5));for(let i=0;i<n;i++){const u=i*f.long/n,v=u+f.long/n-.5,o=.28,y=q=>ground(...f.at(q))+.3,t=1.2;for(const s of [o,-o]){const q=[at(f,u,y(u),s),at(f,v,y(v),s),at(f,v,y(v)+t,s*.5),at(f,u,y(u)+t,s*.5)];k.quad(...s>0?q:q.reverse())}k.quad(at(f,u,y(u)+t,o*.5),at(f,v,y(v)+t,o*.5),at(f,v,y(v)+t,-o*.5),at(f,u,y(u)+t,-o*.5))}}
    for(let i=0;i<11;i++){row([203-i*.6,881-i*2.5],[226,879-i*2.5]);row([226,879-i*2.5],[245+i*1.3,882-i*2.1])}for(let i=0;i<14;i++)row([125+i*3.3,921+i*.75],[143+i*3.1,880+i*1.05]);for(let i=0;i<9;i++)row([60+i*.7,927+i*2.3],[92+i*4.3,934.5+i*2.75]);for(let i=0;i<5;i++)row([133+i*5,966+i*1.7],[134.6+i*5,953])
  })
  // The wooded slopes on both sides of the valley.
  for(let i=0,n=0;i<18000&&n<4300;i++){const east=i%5<2,x=east?430+roll()*800:-1450+roll()*1000,z=-1900+roll()*2900,y=ground(x,z);if(y<(east?8:0)||y>560)continue;n++;p.tree(x,z,{kind:'crown',h:20+roll()*16,ink:['#40582f','#4a6536','#38502b','#526e3b'][Math.floor(roll()*4)]})}
  const coats=['#8a5a4a','#4f6a86','#c0b49a','#5b6b50','#a44f4a','#3f4650'];for(const [x,y] of [[250,930],[251,931],[252.4,930.4],[246,938],[262,945],[256,921],[240,914],[236,950],[270,940],[272,955],[284,940],[280,932],[228,956],[190,940],[200,960],[180,972],[262,908],[244,910],[290,1012],[250,1008]]){const [a,b]=L(x,y);p.person(a,b,ground(a,b)+.02,{coat:coats[Math.floor(roll()*6)],turn:roll()*360})}
  fronts(k,m,cap,{rim:'#e9e3d5',roof:'#a2604a'}).town(data,ground,(r,x,z)=>within(HILL,x,z)||HILL.some(([a,b])=>Math.hypot(a-x,b-z)<4),[60,60,190])
}

export const castle=surveyed({
  id:'bellinzona',office:'ch',survey:1,name:['Castelgrande, Bellinzona','Castelgrande, Bellinzona'],place:['Bellinzona, Switzerland','Bellinzona, Schweiz'],spot:[9.02217,46.19272],zero:276,seed:11,reach:110,farthest:1100,
  field:[0,0,170,170],shade:[0,0,120],soil:{uGrass:'#64823f',uDry:'#7c8a4c',uSoil:'#747a48',uRock:'#8d8a84',uTree:'#43602f'},sun:[205,42],air:['#79a6d4','#dfe8ec'],
  stages:[[2025,['Castle since the 13th century','Burg seit dem 13. Jahrhundert'],['The two towers are from the 13th and 14th century, the walls were strengthened by the dukes of Milan in the 15th. The castle is shown as it stands since the restoration of 1984 to 1991.','Die beiden Türme stammen aus dem 13. und 14. Jahrhundert, die Mauern verstärkten die Herzöge von Mailand im 15. Die Burg ist so gezeigt, wie sie seit der Restaurierung von 1984 bis 1991 steht.']]],
  home:[[6,6,2],128,17,205],mini:{view:[[4,4,0],135,28,230],foot:-14},
  sights:[
    [['From Montebello in the south-east','Von Montebello im Südosten'],[14,5,4],120,9,190],[['The inner court','Der innere Hof'],[14,8,-20],165,16,62],[['The two towers','Die beiden Türme'],[14,14,-33],150,8,75],[['South wing and outer wall','Südflügel und äußere Mauer'],[14,4,33],150,8,80],
    [['Ridotto from the north','Ridotto von Norden'],[30,10,-42],20,14,70],[['The western court','Der westliche Vorhof'],[-55,-2,-14],250,28,100],[['The Murata','Die Murata'],[-120,-14,-14],215,22,130],[['From above','Von oben'],[5,0,-10],170,62,190]],
  story:[
    ['Bellinzona lies where the roads from the Alpine passes St. Gotthard, San Bernardino and Lukmanier meet. The rock in the middle of the narrow valley was the key to them. People lived on it as early as the 6th millennium BC.','Bellinzona liegt dort, wo die Straßen von den Alpenpässen Gotthard, San Bernardino und Lukmanier zusammentreffen. Der Fels mitten im engen Tal war der Schlüssel zu ihnen. Schon im 6. Jahrtausend v. Chr. lebten Menschen auf ihm.'],
    ['A fortress of the 4th century AD is proven. In the Middle Ages the castle belonged to the bishops of Como, later to the city of Como. In 1242 Simon of Orelli and Heinrich of Sax took it for Milan after a hard siege.','Eine Festung des 4. Jahrhunderts n. Chr. ist nachgewiesen. Im Mittelalter gehörte die Burg den Bischöfen, später der Stadt Como. 1242 nahmen Simon von Orelli und Heinrich von Sax sie nach harter Belagerung für Mailand ein.'],
    ['The dukes of Milan, first the Visconti, then the Sforza, made the three castles of Bellinzona and the Murata a barrier against the Swiss, who wanted the passes. Around 1500 the town joined the Confederates nevertheless.','Die Herzöge von Mailand, erst die Visconti, dann die Sforza, machten aus den drei Burgen von Bellinzona und der Murata eine Sperre gegen die Eidgenossen, die an den Pässen interessiert waren. Um 1500 schloss sich die Stadt dennoch den Eidgenossen an.'],
    ['Later the castle was called Uri or Altdorf, then San Michele; in the 19th century it was arsenal and prison. Aurelio Galfetti restored it from 1984 to 1991. Since 2000 the castles of Bellinzona are World Heritage.','Später hieß die Burg Uri oder Altdorf, dann San Michele; im 19. Jahrhundert war sie Zeughaus und Gefängnis. Aurelio Galfetti restaurierte sie von 1984 bis 1991. Seit 2000 sind die Burgen von Bellinzona Welterbe.']],
  themes:[['A',['Switzerland','Schweiz']]],
  about:['Plan, ground and roofs follow the terrain and surface model and the aerial picture of the Swiss survey. Windows, doors, heights and merlons were measured in eight photographs from Montebello, the town, the courts and the air, to within about half a metre. The walls of the western court, the northern side and the arsenal towards the court are less exact. The houses of the town stand on their real outlines, their roofs and windows are added by rule. The model does not show the rooms.','Grundriss, Gelände und Dächer folgen dem Gelände- und Oberflächenmodell und dem Luftbild der Schweizer Landesvermessung. Fenster, Türen, Höhen und Zinnen wurden in acht Fotografien von Montebello, aus der Stadt, den Höfen und der Luft gemessen, auf etwa einen halben Meter genau. Die Mauern des westlichen Vorhofs, die Nordseite und das Arsenal zum Hof hin sind weniger genau. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, Dächer und Fenster sind nach Regeln ergänzt. Die Räume zeigt das Modell nicht.'],
  sources:[['Bellinzona e Valli Turismo: Castelgrande and the Murata','https://www.bellinzonaevalli.ch/en/commons/details/Castel-Grande-and-the-wall/2793.html'],['swisscastles.ch: Castelgrande','https://www.swisscastles.ch/Tessin/bellinzonacastelgrande_d.html']],
  level:[[[[258,989],[280,991],[282,975],[262,975]].map(q=>L(...q)),2],[[[163.8,945.4],[172.2,944.8],[170.2,929],[171.8,925],[173.4,925.6],[178.2,915],[174.8,911.2],[180.4,905.2],[190.3,911.6],[203.6,903],[202,890.4],[190,895.4],[178.6,903],[174.4,907.2],[170.6,914],[168.8,922.2],[165.3,935.2]].map(q=>L(...q)),-5.4],
    [[[266,914.6],[270.2,922],[277.1,935],[284.1,948.4],[290,961.4],[284,963],[275,948],[260,920]].map(q=>L(...q)),.3],
    // The road, cut into the slope.
    [[...[[275,885],[284,903],[291.5,924],[298.5,946],[305.6,964],[307.6,979]].map(([x,y])=>[x+2.2,y]),...[[307.6,979],[304.6,966],[298.5,946],[291.5,924],[284,903],[275,885]].map(([x,y])=>[x-2.6,y])].map(q=>L(...q)),(x,z)=>-16.6-(z+44)*.085]],
  look:{wall:['#ddd3c0',PLASTER],roof:['#9c5f49']},woods:[260,.25],clear:(x,z)=>within(HILL,x,z)||within(COURT,x,z),more
})
