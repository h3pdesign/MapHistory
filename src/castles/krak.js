import {arc,at,frame,grow,rect,within,ASHLAR,CLOTH,DARK,PAVING,PLAIN,PLASTER,RUBBLE,WOOD} from './kit.js'
import {props} from './props.js'

// Krak des Chevaliers. The outlines come from the plan of data/plans/krak.txt, in metres around 36.29477 E, 34.7569 N. Heights,
// vaults and the depth of the ditch come from the section on plate VI of Rey 1871, whose scale is 7.65 points to the metre.
// The slope of the glacis, colours of the stone, black basalt at the foot, arches and embrasures follow about 150 photographs.
// Level 0 is the lower courtyard, about 668 m above the sea.
const HOSPITAL='#1d1b1b',SULTAN='#d3a63a'
const outer=[[-66.5,78],[-62.6,80.5],[-54.4,80.4],[-30.2,85.2],[-15.1,86.7],[6.2,89.3],[20.6,91.2],[46.6,90.8],[55,67.4],[63.1,56],[70.7,-1.1],[62.6,-44.7],[56,-44.7],[57.2,-88],[50,-102],[35.9,-98],[24.1,-102.1],[12.8,-108.5],[-11.6,-114.2],[-20.8,-114.3],[-43.8,-89.6],[-49.8,-79.1],[-56,-44.6],[-57.8,-34.5],[-64.9,5.1],[-66.6,14.3],[-72.6,48.3],[-69,68]]
const mass=[[39,18],[32.5,-9.5],[27.7,-22.8],[24.2,-46.3],[25.8,-46.5],[24.2,-58.5],[21.7,-58.4],[13.9,-68.4],[-.9,-74.8],[-11,-72],[-24.5,-66],[-32.8,-19.2],[-35.4,-6.8],[-40.6,30.5],[-41,41],[-33,46],[-10.5,47],[0,52],[10,47.5],[27,39.8],[33,43],[42,40],[43.7,18.2]]
const court=[[-7,-3.4],[-7,-31.8],[-19.5,-32],[-20.6,-57],[-2.5,-56],[-1.7,-42.2],[.6,-41.8],[.6,-31.9],[8,-32.5],[12.7,-14.5],[15.2,-3.4]]
const sinking=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const around=grow(outer,-2.8)

/** The land: natural is the height of today's ground above the lower courtyard. Before the outer wall the hill sloped down evenly. */
export function land(x,z,natural,year){
  if(year<1250&&within(outer,x,z)&&!within(mass,x,z)){
    const a=far(mass,x,z),b=far(outer,x,z),k=sinking(a/(a+b),0,1),south=sinking(z,20,85),foot=-14.5-1.5*south-2.5*sinking(x,0,50)*(1-south)
    return -9*(1-k)+foot*k
  }
  if(within(around,x,z)){
    if(within(mass,x,z)||z>54)return -10
    const lists=-7+1.3*sinking(z,-60,40)-(x>0?1:0)
    // To the east and north the inner castle stands on a bank of rock.
    const bank=3.3*(1-sinking(far(mass,x,z),.5,8.5))*Math.max(sinking(x,2,14),1-sinking(z,-74,-62))*(1-sinking(z,8,18))
    return z>44?lists+(-8.6-lists)*sinking(z,44,54):lists+bank
  }
  const d=far(around,x,z),south=sinking(z,20,85),east=sinking(x,0,50),foot=-14.5-1.5*south-2.5*east*(1-south)
  const rise=south>.5?sinking(d,17,44):sinking(d,3,60),rough=Math.sin(x*.31+z*.17)*Math.sin(z*.27-x*.12)*Math.min(1,d/12)*.25
  return foot+(natural-foot)*rise+rough
}

export function build(k,ground){
  const p=props(k,ground),{person,horse,tree,rock,banner,tent,trebuchet,lean,barrel,well,cart,loose}=p,u=k.using,{roll}=k
  const stone='#cfc5b0',pale='#d8cdb6',warm='#cdbf9f',white='#d6cfc0',basalt='#77736b',floor=['#b5a98f',PAVING],roofs=['#bdb39d',PAVING]
  // Stones stained by rain and iron, and pale ones put in later: courses a finger's breadth before the wall. taken: heights with openings.
  const stains=(ring,a,b,taken=[],share=1)=>{
    const long=k.lengthOf(ring),n=Math.round(long*(b-a)/20*share),inks=['#cbb791','#bcb19b','#dad0bd','#d0bf9f','#b5ac99','#d6ccb8','#c3b79e']
    for(let i=0;i<n;i++){
      const y=Math.round((a+roll()*(b-a-1.4))/.43)*.43,high=.43*(1+Math.floor(roll()*2.6)),l=.8+roll()*3,s=roll()*(long-l),ink=inks[Math.floor(roll()*inks.length)]
      if(!taken.some(([p,q])=>y<q+.25&&y+high>p-.25))loose({ink,kind:ASHLAR},()=>k.band(ring,s,s+l,-.02,.022,y,y+high))
    }
  }
  const slits=(ring,y,every,{high=1.9,wide=.16,deep=.9,skip=()=>false}={})=>{
    const out=[],n=ring.length
    for(let i=0;i<n;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%n],l=Math.hypot(bx-ax,bz-az),m=Math.floor(l/every);for(let j=0;j<m;j++){const t=(j+.5)/m,q=[ax+(bx-ax)*t,az+(bz-az)*t];if(!skip(...q))out.push([q,y,'slit',wide,high,deep])}}
    return out
  }
  /** A straight wall from a to b, `thick` metres to the left of that way. */
  const wall=(a,b,thick,y0,y1,openings=[],more={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*thick,-(b[0]-a[0])/l*thick];k.solid([a,b,[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]],y0,y1,{openings,...more})}
  const named=(name,text,draw,more={})=>u({item:{name,text},...more},draw)
  /** A tower with rows of slits [[height, bearings]], walk, breastwork and platform. */
  const tower=(ring,y0,y1,{rows=[],out=0,foot,openings=[],crown={},tone=1,windows=[],corbel,box}={})=>u({tone},()=>{
    k.solid(ring,y0,y1,{openings:[...rows.flatMap(([y,list,h=2])=>list.map(b=>[b,y,'slit',.17,h,1.1])),...openings,...windows],top:roofs})
    if(out)k.solid(ring,y0,foot,{out})
    if(corbel){k.corbels(ring,y1-.7,{out:.55,every:1.05,high:.7});k.band(ring,0,k.lengthOf(ring),-.6,.62,y1,y1+.12)}
    if(box)k.boxes(ring,y1-.35,box)
    stains(ring,Math.max(y0,-14.5),y1-(corbel||box?1.2:.4),[...rows.map(([y,,h=2])=>[y,y+h]),...[...openings,...windows].map(o=>[o[1],o[1]+o[4]])])
    k.parapet(ring,y1,{out:corbel?.6:0,...crown})
  })

  u({ink:stone},()=>{
  /* The inner castle */
  // The vaulted buildings around the courtyard carry the upper terrace. The first castle was all on this level.
  const arches=[...[-16.5,-12,-7.5].map(x=>[[x,-57],.1,'pointed',3,4.6,2.6]),[[-4.4,-56],.1,'pointed',2.4,4.2,2.2],[[7.6,-3.4],.1,'pointed',4.4,5.7,3],[[2.2,-3.4],.1,'pointed',4.2,5.5,3],[[14,-9],.1,'pointed',1.8,3,1.5,'door'],[[10.6,-23],.1,'pointed',3.2,4.4,3],[[.6,-36.5],.1,'pointed',2.6,4.2,3],[[-20,-45],.1,'pointed',2.6,4.2,2],[[-19.8,-37],.1,'pointed',2.6,4.2,2],[[-7,-19.5],.1,'pointed',1.9,3.6,1.2,'door'],[[-7,-10],.1,'pointed',1.9,3.6,1.2,'door'],[[-17,-32],.1,'pointed',1.4,2.7,1,'door'],[[-13.6,-32],3.1,'rect',.6,1.6,.8,'glass'],[[-12.8,-32],3.1,'rect',.6,1.6,.8,'glass'],[[-13.2,-32],5.4,'round',1.1,1.1,.8,'glass'],...[-28,-23.7,-14.8,-6.2].map(z=>[[-7,z],1.6,'pointed',.9,2.2,.7,'glass'])]
  const outside=[...slits(mass,2.2,8.5,{high:1.7,skip:(x,z)=>z>17||within(rect(frame(30,-17,109),14,12),x,z)}),[[28.9,-19.6],.05,'pointed',3.1,4.6,2.8,'door'],[[24.9,-52.6],4,'pointed',.9,2.3,.8,'glass']]
  k.solid(mass,-14,0,{top:floor})
  u({ink:basalt,kind:RUBBLE},()=>k.solid(grow(mass,.12),-14,-3.9))
  stains(mass,-3.6,8,[[0,4.7],[1.6,4]])
  named(['Galleries around the courtyard','Gewölbte Gänge um den Hof'],['Vaulted rooms stand along the whole wall and open on the courtyard: stores, kitchens, stables. They belong to the first castle of the Hospitallers, built after the earthquake of 1170.','Gewölbte Räume säumen die ganze Mauer und öffnen sich zum Hof: Lager, Küchen, Ställe. Sie gehören zur ersten Burg der Johanniter, gebaut nach dem Erdbeben von 1170.'],()=>k.solid(mass,-2,8.8,{holes:[court],yard:arches,openings:outside,top:floor}))
  // Rooms within it, seen where the castle is cut open.
  u({ink:pale},()=>{
    k.vault(frame(-30.5,-36,190),46,5.6,.05,3.2,7.4,{ribs:9});k.vault(frame(-32.6,13,188),30,5.4,.05,3.2,7.2,{ribs:6})
    for(const z of [1.5,8.5,15.5])k.vault(frame(-9,z,91),30,6,.05,3.4,7.5,{ribs:5,groin:true,columns:true})
    k.vault(frame(-8,-62.6,86),24,6.6,.05,3.4,7.4,{ribs:5,groin:true});k.vault(frame(4,-63,120),14,5,.05,3,6.8,{ribs:3})
    k.vault(frame(17.5,-24.5,79),13,5.4,.05,3.4,7,{ribs:3,groin:true});k.vault(frame(24,3,163),22,4.6,.05,3,6.6,{ribs:4});k.vault(frame(12.5,-38.4,82),18,5.8,.05,3.2,6.6,{ribs:4,groin:true})
  })
  // Jars, sacks and barrels in the stores.
  u({part:'room'},()=>{for(let i=0;i<34;i++){const s=Math.floor(roll()*3),x=-22+roll()*27,z=[1.5,8.5,15.5][s]+(roll()<.5?-1:1)*(2.1+roll()*.4);i%3?loose({ink:['#a27a5c','#b08c6c','#8a6a52'][i%3],kind:PLASTER},()=>{k.cone(x,z,.16,.36,.05,.6,8);k.cone(x,z,.36,.14,.6,1.1,8);k.cone(x,z,.14,.19,1.1,1.25,8)}):barrel(x,z,.06)}})

  // Before 1203 the wall ended with a breastwork above the terrace, and one tower stood to the south.
  u({span:[1170,1202]},()=>{
    k.parapet(mass,8.8,{thick:.7,breast:1.15})
    named(['South tower of the first castle','Südturm der ersten Burg'],['The main tower looked at the ridge, from where every attack had to come. Its place is known, its height is a guess.','Der Hauptturm blickte auf den Bergrücken, von dem jeder Angriff kommen musste. Sein Platz ist bekannt, seine Höhe geschätzt.'],()=>tower(rect(frame(-1,45,95),15,14),-14,19,{rows:[[4,[180,150,210]],[11,[180,95,265]]],openings:[[5,8.85,'pointed',1.3,2.5,1.2,'door']]}))
    for(const [x,z,t] of [[33,-13,107],[27.6,-25,107]])tower(rect(frame(x,z,t),6,7.5),-14,14.6,{rows:[[3,[100]],[10,[100]]]})
    k.stairs([-6,30,8.8],[-6,36,11.6],2,{solidTo:8.6})
    lean([-20,24],[-26,-2],4.4,8.8,2.3,3.5,{ink:'#94805f',kind:WOOD});lean([18,30],[24,8],-4.2,8.8,2.3,3.5,{ink:'#94805f',kind:WOOD})
  })

  named(['Great glacis','Großes Glacis'],['After 1203 a mountain of masonry was laid against the west and south of the castle. It held the walls in an earthquake, kept miners away and gave no foothold. An Arab writer called it “the hill”.','Nach 1203 wurde ein Berg aus Mauerwerk vor die West- und Südseite gelegt. Er stützte die Mauern bei Erdbeben, hielt Mineure fern und bot keinen Halt. Ein arabischer Autor nannte ihn „den Hügel“.'],()=>u({span:[1203,1e4],tone:.97},()=>{
    // [foot x, z, y, edge x, z, y]. In the south it rises to the walk between the towers, which stand out of it.
    const list=[[47,53.5,-9,41,43,7],[38,57.4,-9.4,35.7,47.5,8.5],[30,59,-9.5,29.4,46,13],[24,60.6,-9.7,25,43.4,15.8],[11.3,64.6,-9.8,10,50.2,15.8],[-9,61.8,-9.8,-11,47.6,15.5],[-28,58,-9.8,-28.5,45.6,15.3],[-38,56.4,-9.8,-36,44,15],[-48.8,53.2,-9.2,-38.6,42,15],[-49.2,42,-8.5,-40,38,13],[-47.4,30,-7.9,-41.2,30,8.8],[-45.4,12,-7.6,-38.7,12,8.6],[-43.4,-1,-7.4,-37,-3,8.5],[-42.2,-13,-7.4,-36,-13,8.3],[-39.8,-22,-7.6,-34,-21,8],[-35.2,-44,-8,-30,-43,7.5],[-30.8,-69.4,-8.4,-26.6,-66,6.6]]
    const p3=(a,i)=>[a[i],a[i+2],a[i+1]],inner=a=>{const [cx,cz]=[-1,5],dx=cx-a[3],dz=cz-a[4],l=Math.hypot(dx,dz);return [a[3]+dx/l*2.5,a[4]+dz/l*2.5]},rows=22,joints=new Map(),joint=(i,y,x,cols)=>{if(x<=0||x>=cols)return x<=0?0:1;const key=i+'|'+y+'|'+x;if(!joints.has(key))joints.set(key,(x+(y%2?.28:-.18)+(roll()-.5)*.4)/cols);return joints.get(key)}
    let run=0
    for(let i=0;i<list.length-1;i++){
      const a=list[i],b=list[i+1],A=p3(a,0),B=p3(b,0),C=p3(b,3),D=p3(a,3),[bx,bz]=inner(b),[ax,az]=inner(a),l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=Math.hypot(D[0]-A[0],D[1]-A[1],D[2]-A[2]),deep=v=>[v[0],-13,v[2]]
      // Block by block, each with its own tone; every third one stands out a hand's breadth.
      const on=(x,y)=>A.map((v,j)=>(v*(1-x)+B[j]*x)*(1-y)+(D[j]*(1-x)+C[j]*x)*y),e=on(1,.5).map((v,j)=>v-on(0,.5)[j]),f=on(.5,1).map((v,j)=>v-on(.5,0)[j]),n=[f[1]*e[2]-f[2]*e[1],f[2]*e[0]-f[0]*e[2],f[0]*e[1]-f[1]*e[0]],size=Math.hypot(...n),out=n.map(v=>v/size),cols=Math.max(1,Math.round(l/2.4))
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const y0=y/rows,y1=(y+1)/rows,x0=joint(i,y,x,cols),x1=joint(i,y,x+1,cols),q=[on(x1,y0),on(x0,y0),on(x0,y1),on(x1,y1)],t=[[-run-x1*l,y0*s],[-run-x0*l,y0*s],[-run-x0*l,y1*s],[-run-x1*l,y1*s]],dark=i<8&&y<4
        u(dark?{ink:basalt,kind:RUBBLE,tone:.85+roll()*.35}:{ink:white,tone:.91+roll()*.12},()=>k.quad(...q,t))
        if(roll()<.3)loose(dark?{ink:basalt,kind:RUBBLE}:{ink:roll()<.12?'#cdbfa3':white,tone:.93+roll()*.12},()=>{const h=.05+roll()*.07,r=q.map(p=>p.map((v,j)=>v+out[j]*h));k.quad(...r,t);for(let j=0;j<4;j++)k.quad(q[j],q[(j+1)%4],r[(j+1)%4],r[j])})
      }
      k.quad(C,D,[ax,D[1],az],[bx,C[1],bz]);k.quad([ax,D[1],az],[ax,-13,az],[bx,-13,bz],[bx,C[1],bz])
      k.quad(deep(B),deep(A),A,B);k.quad([bx,-13,bz],[ax,-13,az],deep(A),deep(B));run+=l
      if(i===0)k.polygon([A,deep(A),[ax,-13,az],[ax,D[1],az],D]);if(i===list.length-2)k.polygon([B,C,[bx,C[1],bz],[bx,-13,bz],deep(B)])
    }
  }))

  u({span:[1203,1e4]},()=>{
    // The western wall with its walk, the arched recesses behind it and the breastwork.
    const west=[[-26,-64],[-33.4,-20],[-35.8,-6],[-41,30.5]]
    named(['Western curtain','Westliche Mauer'],['The walk on the inner western wall stands on arched recesses, each with a slit, a second line of archers above the outer wall.','Der Wehrgang der inneren Westmauer ruht auf Bogennischen, jede mit einer Scharte: eine zweite Reihe Schützen über der äußeren Mauer.'],()=>{
      for(const [i,y] of [[0,12.2],[2,14.4]]){
        const a=west[i],b=west[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/3.7),at_=(t,o)=>[a[0]+(b[0]-a[0])*t+(b[1]-a[1])/l*o,a[1]+(b[1]-a[1])*t-(b[0]-a[0])/l*o],list=[]
        for(let j=0;j<n;j++){const t=(j+.5)/n;list.push([at_(t,3),8.85,'pointed',2.5,y-9.8,1.7,'stone'],[at_(t,0),10,'slit',.17,1.6,.8])}
        wall(a,b,3,8.75,y,list,{top:roofs})
        const path=[a,b];path.left=true
        k.parapet(path,y,{closed:false,out:0})
        k.stairs([...at_(.12,4.1),8.8],[...at_(.12+7/l,4.1),y],1.7,{solidTo:8.7})
      }
    })
    named(['West tower','Westturm'],['Behind the great hall this tower guards the western wall. Three large slits open on the level of the walk.','Hinter dem großen Saal bewacht dieser Turm die Westmauer. Auf Höhe des Wehrgangs öffnen sich drei große Scharten.'],()=>{
      tower([[-20.2,-17.8],[-20.6,-6.2],[-35.4,-6.8],...arc(-34.6,-13,6.4,185,355,9).slice(1,-1),[-34.2,-19.2]],-13,16.2,{rows:[[2,[250,285]],[10.4,[240,272,305],2.4]],openings:[[[-20.4,-12],8.9,'pointed',5,5.4,1.6,'dark']]})
      u({ink:pale},()=>k.vault(frame(-30,-12.7,96),13,7.4,8.9,11.4,15,{ribs:2,groin:true}))
    })
    // The three great towers to the south.
    const three=['Each stands on the glacis with walls up to 5 metres thick on the outer side. Two halls lie above each other, with twin windows only towards the courtyard. Top of the merlons: about 29 metres above the courtyard, 38 above the ditch.','Sie stehen auf dem Glacis, ihre Mauern sind außen bis zu 5 Meter dick. Je zwei Säle liegen übereinander, Doppelfenster gibt es nur zum Hof. Die Zinnen ragen etwa 29 Meter über den Hof und 38 über den Graben.']
    const windows=(f,back,w,list)=>list.flatMap(y=>[-1,1].flatMap(s=>[[at(f,back,s*w*.2-.42),y,'pointed',.62,1.9,.8,'glass'],[at(f,back,s*w*.2+.42),y,'pointed',.62,1.9,.8,'glass']]))
    const twin=(f,from,w,long)=>[at(f,from,w/2),at(f,from,-w/2),...arc(...at(f,long-w/2,0),w/2,f.turn-90,f.turn+90,16)]
    const J=frame(-4.3,27,170),I=frame(35.7,17.9,180)
    named(['Middle tower of the keep','Mittlerer Turm des Donjons'],three,()=>{
      tower(twin(J,0,16.4,29),-10,25.8,{rows:[[11,[135,170,205],2.8],[19,[150,190],2.8],[1,[150,190],2]],windows:windows(J,0,16.4,[11.2,19.6]),openings:[[at(J,0,0),8.85,'pointed',1.4,2.4,1.3,'door']],crown:{breast:1.3,high:1.3}})
      // A walk on the shoulder around its foot.
      const foot=twin(J,14,20.6,31.2);k.solid(foot,-9.8,15.9,{top:roofs});k.parapet(foot,15.9,{gaps:[[0,k.lengthOf(foot)*.32]]})
      u({ink:pale},()=>{k.vault({...J,...{x:at(J,11.5,0)[0],z:at(J,11.5,0)[1]}},16,9,8.85,12.6,16.4,{ribs:2,groin:true});k.vault({...J,x:at(J,11.5,0)[0],z:at(J,11.5,0)[1]},16,9,17.8,21.2,24.7,{ribs:2,groin:true})})
      k.stairs([...at(J,2,-9.7),8.8],[...at(J,15,-9.7),15.9],2,{solidTo:8.6})
    })
    named(['East tower of the keep','Ostturm des Donjons'],three,()=>{
      tower(twin(I,0,16.4,28),-13,25.4,{rows:[[2,[120,180]],[10.6,[95,140,180],2.6],[18.4,[95,150,200],2.6]],windows:windows(I,0,16.4,[11.2,18.8]),openings:[[at(I,0,0),8.85,'pointed',1.4,2.4,1.3,'door']],crown:{breast:1.3,high:1.3}})
      u({ink:pale},()=>{for(const [a,b,c] of [[.2,4,7.6],[8.85,12.4,16],[17.4,20.8,24.2]])k.vault(frame(35.7,29.5,180),15.6,8.6,a,b,c,{ribs:2,groin:true})})
    })
    const K=arc(-38.6,40.4,9.7,0,360,40)
    named(['Tower of the castellan','Turm des Kastellans'],['On its upper floor lies a round room with ribbed vault, slender columns and carved cornice, probably the lodging of the castellan or the Grand Master. A winding stair leads to the top, where the banner of the Order flew.','Im Obergeschoss liegt ein runder Raum mit Rippengewölbe, schlanken Säulen und verziertem Gesims, wohl die Wohnung des Kastellans oder Großmeisters. Eine Wendeltreppe führt nach oben, wo das Banner des Ordens wehte.'],()=>{
      tower(K,-13,26.4,{rows:[[3,[200,250,300]],[11,[190,230,270],2.6]],windows:[[215,19.6,'pointed',1,2.4,1.1,'glass'],[262,19.6,'pointed',1,2.4,1.1,'glass']],crown:{breast:1.3,high:1.3}})
      const s=arc(-28.6,31.6,2.7,0,360,14);k.solid(s,8,30.4,{openings:[[60,8.85,'pointed',1,2.1,.8,'door'],[80,15,'slit',.18,1.2,.6],[60,21,'slit',.18,1.2,.6],[250,26.45,'pointed',.9,2,.6,'door']]});u({ink:warm},()=>k.cone(-28.6,31.6,2.95,0,30.4,33.4,14))
      u({ink:pale},()=>{for(const [a,b] of [[9,16.4],[18,25.2]]){k.solid(arc(-38.6,40.4,5.6,0,360,28),a,b-1.6,{inside:true})}})
    })
    named(['Lodgings of the knights','Wohnbau der Ritter'],['Two storeys between the towers, now a ruin. The rooms looked on the courtyard.','Zwei Geschosse zwischen den Türmen, heute eine Ruine. Die Räume blickten auf den Hof.'],()=>{
      const r=[[-28.6,29.4],[-12.6,30.4],[-11.6,43.8],[-29,41.8]]
      k.solid(r,-10,21.6,{openings:[...[-26,-22.6,-18,-14.8].flatMap(x=>[[[x,30],12.2,'pointed',.7,1.9,.8,'glass'],[[x,30],18,'pointed',.7,1.9,.8,'glass']]),[[-20.4,30],8.85,'pointed',1.5,2.6,1.2,'door'],[[-14.5,43.5],17.2,'slit',.17,2,1],[[-19,43],15.6,'pointed',1.1,2.2,.8,'door'],[[-22.5,42.5],17.2,'slit',.17,2,1],[[-26,42.1],17.2,'slit',.17,2,1]],top:roofs})
      k.parapet([[-29,41.8],[-11.6,43.8]],21.6,{closed:false,out:0});k.parapet([[-29.4,45.5],[-11,47.6]],15.3,{closed:false,out:0});k.parapet([[-12.6,30.4],[-28.6,29.4]],21.6,{closed:false,out:0,loops:false,high:.05,gap:.001,breast:.8})
      u({ink:pale},()=>{k.vault(frame(-20.4,36.3,96),14.6,8.6,8.9,11.6,15,{ribs:3,groin:true});k.vault(frame(-20.4,36.3,96),14.6,8.6,16.6,18.6,20.8,{ribs:3})})
    })
    named(['Place of arms','Waffenplatz'],['The mass of masonry between the towers is 18 metres deep. Engines could stand on it to shoot at the ridge.','Der Mauerblock zwischen den Türmen ist 18 Meter tief. Auf ihm konnten Wurfmaschinen stehen, die den Bergrücken beschossen.'],()=>{
      const r=[[3.4,29.8],[27.6,18],[27.6,42],[10,49.8],[5,51]]
      k.solid(r,-10,15.9,{openings:[[[22.3,20.6],8.85,'pointed',5.6,5.4,4,'dark'],[[16.1,23.6],8.85,'pointed',3.2,3.8,2.4,'dark']],top:roofs})
      // The breastwork has square openings, each large enough for an archer, under a coping.
      const f=frame(18.8,45.7,66),l=19
      k.plate(f,[[-l/2,15.8],[l/2,15.8],[l/2,20.4],[-l/2,20.4]],[-7.5,-4.5,-1.5,1.5,4.5,7.5].map(a=>[[a-.5,17.5],[a+.5,17.5],[a+.5,19.2],[a-.5,19.2]]),1)
      k.solid(rect(f,l+.1,1.25),20.35,20.6)
      k.stairs([4.6,27.9,8.8],[14.2,23.2,15.9],1.9,{solidTo:8.6});k.solid(rect(frame(15,22.8,116),1.9,1.9),8.6,15.9,{top:roofs})
      trebuchetSmall()
    })
    function trebuchetSmall(){const f=frame(17,35,180);loose({ink:'#80613c',kind:WOOD},()=>{const q=(a,b,h)=>{const [x,z]=at(f,a,b);return [x,16+h,z]};for(const s of [-1,1]){k.beam(q(-2.4,s,.15),q(2.4,s,.15),.28);k.beam(q(-1.6,s,.2),q(0,s,4),.24);k.beam(q(1.6,s,.2),q(0,s,4),.24)}k.beam(q(0,-1.3,4),q(0,1.3,4),.22);k.beam(q(-4.4,0,1.1),q(1.4,0,5),.24);k.beam(q(1.4,-.6,3.6),q(1.4,.6,3.6),1,1.2);k.beam(q(1.4,0,4.9),q(1.4,0,3.8),.12)})}
    // North-east side above the terrace.
    named(['Garrison rooms above the gate','Räume der Besatzung über dem Tor'],['Low rooms along the eastern wall. A square tower rose above the gate; only its stumps were left in 1859, so its height is a guess.','Niedrige Räume an der Ostmauer. Über dem Tor ragte ein viereckiger Turm auf; 1859 standen nur noch Reste, die Höhe ist geschätzt.'],()=>{
      const r=[[38.6,17],[32.3,-9.4],[27.8,-22],[24.2,-41],[18.4,-40],[21.6,-21],[25.6,-6.6],[31,17]]
      k.solid(r,8.7,13.2,{openings:[...slits([[24.2,-41],[27.8,-22],[32.3,-9.4],[38.6,17]],10.2,4.4,{high:1.5,wide:.16,deep:.7}),...[[29,9],[27.2,1.5],[25.9,-4.8],[23,-15.8],[20.6,-26],[19.4,-34]].flatMap(q=>[[q,8.85,'pointed',1.2,2.4,.6,'door']]),...[[28.2,5.2],[30.2,13.4],[21.2,-22.6]].map(q=>[q,10.2,'pointed',.7,1.4,.5,'glass'])],top:roofs})
      k.parapet([[24.2,-41],[27.8,-22],[32.3,-9.4],[38.6,17]].reverse(),13.2,{closed:false,gaps:[[27,42.5]]});k.stairs([24.4,3,8.8],[27,12.2,13.2],1.6,{solidTo:8.7})
      tower(rect(frame(28.2,-16.4,109),9.6,11.4),8.7,20.6,{rows:[[15,[110,20,200]]],windows:[[290,15,'pointed',.8,1.9,.7,'glass']],openings:[[[24,-12],13.25,'pointed',1,2.1,.6,'door']]})
    })
    k.parapet([[24.2,-58.5],[21.7,-58.4],[13.9,-68.4],[-.9,-74.8],[-11,-72]].reverse(),8.8,{closed:false,out:0,thick:.7,breast:1.15,left:true})
    // Wooden lean-to along the western wall and a threshing floor.
    lean([-28.6,28],[-24.8,3],4.6,8.8,2.4,3.5,{ink:'#94805f',kind:WOOD});named(['Stone floor','Steinerner Tisch'],['A round platform of cut stone, one foot high, perhaps for threshing grain.','Eine runde Plattform aus Quadern, einen Fuß hoch, vielleicht zum Dreschen von Getreide.'],()=>k.solid(arc(3,13,3.6,0,360,28),8.7,9.15))
    // Shafts that let light and air into the stores below.
    for(const [x,z] of [[-14,6],[-14,14],[-14,21],[-5,3],[-4,21],[11,7],[13,14],[19,2],[-23,-40],[-22,-52],[-12,-64],[2,-66]]){const q=rect(frame(x,z,8),1.5,1.5);k.solid(q,8.7,9.1,{holes:[grow(q,-.3)]});loose({ink:'#2a221b',kind:DARK},()=>k.lid(grow(q,-.3),8.84))}
    // North tower with its three tall arches.
    named(['Latrine tower','Latrinenturm'],['About a dozen latrines on the upper level emptied through a shaft behind the three great arches. The postern at its foot was hidden by the buttress. Arabs called it the Tower of the King’s Daughter.','Rund ein Dutzend Latrinen im Obergeschoss leerten sich durch einen Schacht hinter den drei großen Bögen. Der Strebepfeiler verbarg die Pforte am Fuß. Araber nannten ihn den Turm der Königstochter.'],()=>{
      const f=frame(-17.2,-70.4,66),r=rect(f,15.8,12.4)
      const north=t=>at(f,t,-6.2)
      tower(r,-13,15.4,{openings:[...[-4.7,0,4.7].map(t=>[north(t),-6,'pointed',3.1,13.6,1.4,'stone']),...[-5.8,-3.5,-1.2,1.2,3.5,5.8].map(t=>[north(t),8.6,'pointed',1.7,2.6,.4,'stone']),[at(f,-7.9,1),3,'slit',.17,2,1],[at(f,0,6.2),8.85,'pointed',1.2,2.3,.8,'door']],rows:[[12,[336,20]]],windows:[[at(f,-7.9,-1),11.2,'round',1.1,2.8,.8,'glass']],out:1.6,foot:-6.4})
      u({ink:pale},()=>k.vault(f,11,7,8.9,11,14.2,{ribs:2}))
    })
  })
  u({span:[1203,1271]},()=>banner(-38.6,40.4,26.4,{h:9,wide:4.2,high:2.4,ink:HOSPITAL,mark:'cross'}))
  // The banner of the Order until April 1271, the yellow of the sultan after it.
  u({span:[1272,1e4]},()=>{for(const [x,z,y] of [[-1.5,44,25.8],[36,26,25.4],[-26,97,14.6]])banner(x,z,y,{h:8,wide:3.8,high:2.2,ink:SULTAN,mark:'disc',markInk:'#7d2b22'})})

  /* Chapel */
  const C=frame(11.8,-50.4,82.5),chapel=[[-1.6,-46.4],[-2.6,-54.8],[24.2,-58.5],[25.9,-46.5],[1.2,-42.3]]
  named(['Chapel','Kapelle'],['One nave of four bays under a barrel vault, 21 metres long and 8.4 wide, built after 1170. Under the sultans it became a mosque; its pulpit still stands.','Ein Schiff mit vier Jochen unter einer Tonne, 21 Meter lang und 8,4 breit, gebaut nach 1170. Unter den Sultanen wurde sie zur Moschee; ihre Kanzel steht noch.'],()=>{
    k.solid(chapel,8.7,11.4,{openings:[[[-2.1,-50.6],9.4,'pointed',1,1.5,.6,'glass'],[[25.2,-52.4],9.3,'pointed',.8,1.4,.6,'glass']],top:roofs});k.parapet(chapel,11.4,{loops:false,high:.05,gap:.001,breast:.7})
    u({ink:'#e6dabd'},()=>k.vault(C,21,8.4,.05,5.6,10.2,{ribs:4,inkRib:'#cdb98f'}))
    u({ink:warm,part:'core'},()=>{const q=at(C,8.4,0);k.solid(rect(frame(...q,82.5),1.3,2.6),.04,1.15);k.solid(rect(frame(...at(C,8.6,0),82.5),3.4,5.4),.03,.3)})
    // Portal towards the courtyard.
    u({ink:pale},()=>{const f=frame(-2.3,-50.8,263);k.solid(rect(f,.7,4.4),0,5.2,{openings:[[at(f,.35,0),.05,'pointed',2.1,3.7,.62,'door']]})})
  })

  /* The great hall */
  const span={span:[1250,1e4]}
  named(['Great hall and loggia','Großer Saal und Loggia'],['The knights met here in chapter. The hall is 27 metres long with three ribbed bays. Around 1250 a gallery with tracery like that of the Paris of its day was set before it. A Latin verse on a pier warns: “Have wealth, have wisdom, have beauty: pride alone soils all if it comes along.”','Hier trat der Orden zum Kapitel zusammen. Der Saal ist 27 Meter lang und hat drei Rippenjoche. Um 1250 kam eine Galerie mit Maßwerk davor, wie es damals in Paris Mode war. Ein lateinischer Vers an einem Pfeiler warnt: „Habe Reichtum, Weisheit und Schönheit: der Hochmut allein befleckt alles.“'],()=>u(span,()=>{
    const hall=[[-19.6,-31],[-19.4,-2.6],[-8.2,-2.6],[-8.4,-31]]
    k.solid(hall,8.7,11.6,{openings:[[[-8.3,-24],9.3,'pointed',1.1,1.7,.5,'glass'],[[-8.3,-10],9.3,'pointed',1.1,1.7,.5,'glass'],[[-14,-31],9.2,'pointed',1.4,1.9,.5,'glass']],top:roofs});k.parapet(hall,11.6,{loops:false,high:.05,gap:.001,breast:.6})
    u({ink:'#e6dabd'},()=>k.vault(frame(-13.4,-16.8,179),25,7,.05,5.2,9.7,{ribs:3,groin:true,inkRib:'#cdb98f'}))
  }))
  // The front of the gallery stands in the courtyard: seven bays, two with doors, five with tracery.
  named(['Loggia','Loggia'],['Five openings with twin lights and a rose above, two doors. The capitals carry leaves, the buttresses hold the vault and drain the roof into the cistern.','Fünf Öffnungen mit Doppelbögen und einer Rose darüber, zwei Türen. Die Kapitelle tragen Blattwerk, die Pfeiler halten das Gewölbe und leiten den Regen in die Zisterne.'],()=>u({...span,ink:'#d3c4a4',kind:ASHLAR},()=>{
    const x=-1.2,bay=3.89,z0=-30.7
    k.solid([[-7.2,-31.9],[-7.2,-3.3],[x+.35,-3.3],[x+.35,-31.9]],7.6,8.8,{top:roofs})
    k.band([[x+.35,-31.2],[x+.35,-3.5]].reverse(),0,27.7,-.1,.22,8.3,8.75,{closed:false})
    // Buttresses with a stepped foot and a gabled head; one goes up to the eaves.
    for(let i=0;i<=7;i++){
      const z=z0+i*bay,top=i===3?7.1:5.5,f=frame(x+.35,z,90)
      k.solid(rect(f,1.5,.9),0,top);k.solid(rect(f,1.72,1.12),0,.45);k.solid(rect(f,1.62,1.02),.45,.62);k.solid(rect(f,1.64,1.04),top-.16,top);k.roof(f,1.5,.9,top,.62,{over:.08,gable:{ink:'#d3c4a4',kind:PLAIN}})
    }
    for(let i=0;i<7;i++){
      const z=z0+(i+.5)*bay,door=i===2||i===5,f=frame(x,z,180),foot=door?.02:.95,wide=door?2.5:2.6,high=door?5.2:5.1
      window_(f,[['pointed',0,foot,wide,high]],0,7.7,bay+.02,.6)
      // Two mouldings follow the arch, the outer one as a hood.
      u({ink:'#dccfb2',kind:PLAIN,loose:true},()=>{for(const [o,off,w] of [[.12,.33,.17],[-.1,.2,.14]]){const line=arch(0,foot,wide+o*2,high+o).slice(2);for(let j=1;j<line.length;j++){const p=([a,y])=>{const [px,pz]=at(f,a,0);return [px+off,y,pz]};k.beam(p(line[j-1]),p(line[j]),w)}}})
      if(door)u({ink:'#dccfb2',kind:PLAIN},()=>{for(const s of [-1,1])for(const o of [0,.3])k.column(x-.1-o,z+s*(1.13-o*.25),.1,.02,3.05)})
      else{
        // Two lights and a rose under one arch, set back in it, on a sill.
        u({ink:'#d9cbad',kind:PLAIN},()=>{
          window_(frame(x-.06,z,180),[['pointed',-.64,1.02,1.08,3],['pointed',.64,1.02,1.08,3],['rose',0,4.75,.66]],.9,6.2,2.9,.22)
          k.solid(rect(frame(x+.1,z,180),2.6,.8),.82,1.02)
          for(const s of [-1.22,0,1.22])for(const o of [-.1,.12])k.column(x+.06+o,z+s,.085,1.02,3.3)
        })
      }
    }
    k.solid([[-7.2,-31.2],[-7.2,-3.5],[x-.4,-3.5],[x-.4,-31.2]],-.1,.18,{top:floor})
    // Ribs of the seven small vaults.
    u({ink:'#dccaa4',kind:PLAIN,loose:true},()=>{for(let i=0;i<=7;i++)for(const s of [0,1])if(i+s<=7)for(let j=0;j<10;j++){const p=q=>[-7+(x+6.6)*q/10,4.6+3*Math.sin(q/10*Math.PI)**.7,z0+(i+s*q/10)*bay];k.beam(p(j),p(j+1),.24)}})
  }))
  /** A plate of stone with real openings, seen from both sides. */
  function window_(f,holes,y0,y1,w,thick){
    const cut=holes.map(([kind,u0,v0,wide,high])=>kind==='rose'?Array.from({length:24},(_,i)=>{const a=i/24*6.2832,r=wide*(.78+.22*Math.abs(Math.cos(a*2)));return [u0+r*Math.cos(a),v0+r*Math.sin(a)]}):arch(u0,v0,wide,high))
    k.plate(f,[[-w/2,y0],[w/2,y0],[w/2,y1],[-w/2,y1]],cut,thick)
  }
  function arch(u0,v0,w,h){const out=[[u0-w/2,v0],[u0+w/2,v0]],rise=w*.86,n=6;for(let i=0;i<=n;i++){const t=i/n*Math.PI/3;out.push([u0-w/2+w*Math.cos(t),v0+h-rise+w*Math.sin(t)*rise/(w*.866)])}for(let i=n-1;i>=0;i--){const t=i/n*Math.PI/3;out.push([u0+w/2-w*Math.cos(t),v0+h-rise+w*Math.sin(t)*rise/(w*.866)])}return out}
  u({span:[1170,1249]},()=>k.solid([[-7.2,-32],[-7.2,-3.2],[-2.8,-3.2],[-2.8,-32]],-.2,8.8,{top:floor,openings:[-26,-17,-8].map(z=>[[-2.8,z],.1,'pointed',2.4,4.4,2])}))
  // The gentle stair from the lower to the upper courtyard.
  k.stairs([8.9,-21.4,0],[13.2,-3.6,8.8],3.5,{solidTo:-.2,tread:.6})
  well(2.4,-37,0)

  /* The approach: ramps, turns and gates to the east */
  u({span:[1203,1e4]},()=>{
    const block=[[37.2,-19.1],[49.7,-24],[52.1,8.2],[47.6,32],[44,34],[43,18],[39,18],[32.5,-9.5]]
    named(['Covered ramp','Gedeckte Rampe'],['Whoever came in had to climb a dark vaulted ramp, turn sharply under the great towers and climb again, past four gates, a portcullis and openings in the vault for missiles.','Wer hineinwollte, musste durch eine dunkle gewölbte Rampe hinauf, unter den großen Türmen scharf wenden und weiter hinauf, vorbei an vier Toren, einem Fallgitter und Wurflöchern im Gewölbe.'],()=>{
      k.solid(block,-13,5.2,{openings:[[[47,-22.9],-6.4,'slit',.17,1.8,.8],[[51,-10],-2.4,'slit',.17,1.8,.8],[[51.6,3],-2.4,'slit',.17,1.8,.8],[[49.6,22],-2.4,'slit',.17,1.8,.8]],top:roofs});k.parapet(block,5.2,{gaps:[[k.lengthOf(block)*.56,k.lengthOf(block)]]})
      u({ink:pale},()=>{k.vault(frame(43.4,4,187),38,3.8,-1.6,.6,3.4,{ribs:8})})
    })
    named(['Bossed gate tower','Torturm mit Buckelquadern'],['The five-sided tower commands the bend of the ramp. Two lions are carved above its former gate to the south.','Der fünfeckige Turm beherrscht die Kehre der Rampe. Über seinem früheren Südtor sind zwei Löwen eingemeißelt.'],()=>u({ink:warm},()=>{
      tower([[44,36.4],[52.6,34.6],[50.4,53],[40,57.2],[36.4,54.9],[36.4,44]],-12,8.6,{rows:[[-3,[90,150,120]],[3,[90,150,120]]],openings:[[[38,55.8],-5.6,'pointed',2,3.4,1.2,'door']]})
    }))
  })
  u({span:[1250,1e4]},()=>{
    const E1=[[67.2,-2],[60.5,-38],[53.4,-38],[59.2,-1.6],[53.2,50],[59.8,54.4]]
    named(['Lower ramp','Untere Rampe'],['The first part of the way in runs behind the outer wall, wide and gentle enough for riders.','Der erste Teil des Weges verläuft hinter der äußeren Mauer, breit und sanft genug für Reiter.'],()=>{
      k.solid(E1,-13,-1.6,{top:roofs,openings:[[[56,-20],-6,'pointed',1.6,2.4,.8],[[57.6,18],-6,'pointed',1.6,2.4,.8]]})
      u({ink:pale},()=>k.vault(frame(60.6,-20,170),32,3.6,-8.4,-6.2,-3,{ribs:7}))
    })

    /* The outer ward */
    const curtain=['Built around the middle of the 13th century: 3 metres thick, with round towers, vaulted niches for crossbows and stone boxes on corbels, from which the foot of the wall could be covered.','Um die Mitte des 13. Jahrhunderts gebaut: 3 Meter dick, mit Rundtürmen, gewölbten Nischen für Armbrüste und steinernen Kästen auf Konsolen, von denen sich der Mauerfuß decken ließ.']
    named(['Outer wall','Äußere Mauer'],curtain,()=>{
      k.solid(outer,-25,0,{holes:[grow(outer,-3.2)],openings:slits(outer,-6.4,6.4,{high:2.6}),top:roofs,yard:slits(grow(outer,-3.2),-6.6,6.2,{skip:(x,z)=>z>50||x>0&&z>-46}).map(([q])=>[q,-6.7,'pointed',2.1,2.9,1.5,'dark'])})
      u({ink:basalt,kind:RUBBLE},()=>k.solid(grow(outer,.02),-25,-12.7,{out:1.5,holes:[grow(outer,-1)]}))
      stains(outer,-12.4,-1,[[-6.4,-3.8]],1.3)
      const s=i=>{let d=0;for(let j=0;j<i;j++)d+=Math.hypot(outer[j+1][0]-outer[j][0],outer[j+1][1]-outer[j][1]);return d}
      // The southern front stands higher.
      const south=[[-66,78],[-54.4,80.4],[-30.2,85.2],[-15.1,86.7],[6.2,89.3],[20.6,91.2],[45.4,90.8]],inner=[[45,87.2],[20.6,87.8],[6.2,86],[-15.1,83.4],[-30.2,81.8],[-54,77.2],[-64,75]]
      k.solid([...south,...inner],-1,4.4,{top:roofs,openings:slits(south.slice(1),.8,5,{high:1.9}).filter(o=>o[0][0]>-52)})
      k.parapet([...south].reverse(),4.4,{closed:false,out:.6});k.corbels([...south].reverse(),3.75,{closed:false,out:.6})
      const gaps=[[0,s(7)+1],[s(13)-7,s(13)+6],[s(17)-5,s(17)+7],[s(19)-2,s(19)+7]]
      k.parapet(outer,0,{gaps})
      const free=[[s(7)+3,s(9)-3],[s(9)+2,s(10)-1],[s(10)+2,s(11)-6]],west_=[[s(20)+1,s(21)-1],[s(22)+1,s(23)-5],[s(24)+4,s(25)-4],[s(26)+3,s(27)-4]]
      for(const [a,b] of free)k.boxes(outer,-.2,{from:a,to:b,every:7.4,wide:1.25,deep:.6,hold:2})
      for(const [a,b] of west_)k.boxes(outer,-.2,{from:a,to:b,every:3.6,wide:1.7,deep:.85,hold:3})
    })
    const small=(x,z,r,top,b,name)=>named(name||['Round tower of the outer wall','Rundturm der äußeren Mauer'],curtain,()=>{
      const ring=arc(x,z,r,0,360,30);tower(ring,-25,top,{rows:[[-7,[b-45,b,b+45],2.4],[-1.6,[b-55,b,b+55],1.8]],out:1.2,foot:-11,box:{every:3.6,wide:1.6,deep:.75,hold:2,from:0,to:k.lengthOf(ring)}})
      u({ink:pale},()=>k.solid(arc(x,z,r-2.4,0,360,16),-7.6,-3.6,{inside:true}))
    })
    small(-57,-39.6,5.2,1.9,275);small(-66,9.6,5.4,1.9,275);small(-73.6,52.4,6,2.1,265)
    named(['Tower of the windmill','Turm der Windmühle'],['Corbels around its top and its Arabic name, Burj at-Tahuna, show that a windmill stood here to grind the garrison’s grain. The mill is drawn after Viollet-le-Duc.','Konsolen am oberen Rand und der arabische Name Burdsch at-Tahuna zeigen, dass hier eine Windmühle das Korn der Besatzung mahlte. Die Mühle ist nach Viollet-le-Duc gezeichnet.'],()=>{
      const x=-47.6,z=-86.4
      tower(arc(x,z,5.4,0,360,30),-25,3,{rows:[[-7,[270,310,350],2.4]],out:1.2,foot:-11,box:{every:3.6,wide:1.6,deep:.75}})
      k.solid(arc(x,z,2.9,0,360,24),2.9,7.2,{openings:[[140,3.05,'pointed',1,2,.6,'door'],[320,4.6,'slit',.3,1,.5]]});k.corbels(arc(x,z,2.9,0,360,24),6.3,{out:.7,every:1.5,high:.8})
      loose({ink:'#8a6a45',kind:WOOD},()=>k.cone(x,z,3.5,3.2,7.1,9.6,16));loose({ink:'#8f7857',kind:WOOD},()=>k.cone(x,z,3.7,.2,9.6,13,16))
      const f=frame(x,z,315),hub=at(f,4,0);loose({ink:'#6d5233',kind:WOOD},()=>{
        k.beam([x,10,z],[hub[0],10.2,hub[1]],.35);for(let i=0;i<4;i++){const a=.5+i*Math.PI/2,q=(r,o)=>{const [u,v]=at(f,4,Math.cos(a)*r-Math.sin(a)*o);return [u,10.2+Math.sin(a)*r+Math.cos(a)*o,v]};k.beam(q(0,0),q(6.4,0),.2);k.beam(q(1.4,1.2),q(6.3,1.2),.08);for(let j=0;j<7;j++)k.beam(q(1.4+j*.8,0),q(1.4+j*.8,1.2),.06);k.using({ink:'#e8dcc0',kind:CLOTH},()=>{const c=[q(1.4,.1),q(6.2,.1),q(6.2,1.15),q(1.4,1.15)];k.quad(...c);k.quad(...[...c].reverse())})}
      })
    })
    named(['Northern gate and barbican','Nordtor und Barbakane'],['Two towers cover a small gate to the north. Their masonry was renewed several times, so the shape is simplified.','Zwei Türme decken ein kleines Tor nach Norden. Ihr Mauerwerk wurde mehrmals erneuert, die Form ist vereinfacht.'],()=>{
      small(-16.4,-115.4,5.2,1.9,340);small(20.4,-112.6,6.6,2.1,15);small(46,-102.4,6.4,2.1,45)
      const g=[[12.8,-108.5],[-11.6,-114.2]],on=(t,o)=>[12.8-24.4*t+o*.227,-108.5-5.7*t-o*.974]
      wall(...g,-3.4,-25,1.2,[[on(.56,3.4),-13.4,'pointed',2,3.4,1.6,'door'],...[.2,.36,.76].map(t=>[on(t,3.4),-6.4,'slit',.17,2.4,1]),...[.28,.68].map(t=>[on(t,3.4),-1.6,'slit',.17,1.6,.8])],{top:roofs});k.parapet([on(0,3.4),on(1,3.4)],1.2,{closed:false})
    })
    named(['Main gate','Haupttor'],['The only great entrance lies high on the steep eastern side, reached by a wooden bridge. The inscription of Sultan Baybars stands above it.','Der einzige große Eingang liegt hoch an der steilen Ostseite, erreichbar über eine Holzbrücke. Über ihm steht die Inschrift des Sultans Baibars.'],()=>{
      const f=frame(59.6,-43,80),r=rect(f,8.6,9.6)
      tower(r,-25,4.2,{rows:[[-2.6,[80,20,140],1.8]],openings:[[at(f,4.3,0),-10.2,'pointed',2.7,4.4,1.8,'door']],box:{every:4.5,wide:1.8,deep:.9,hold:3}})
      loose({ink:'#80613c',kind:WOOD},()=>{const q=(a,b,y)=>{const [x,z]=at(f,a,b);return [x,y,z]};k.beam(q(4.2,0,-10.4),q(15,0,-11.4),3.4,.3);for(const a of [7,11,15])for(const s of [-1.4,1.4]){const [x,z]=at(f,a,s);k.beam([x,ground(x,z)-1,z],[x,-10.7,z],.35)}for(const s of [-1.6,1.6])k.beam(q(4.4,s,-9.5),q(15,s,-10.5),.12)})
    })
    // Squares that stand out a little from the eastern wall.
    for(const [x,z,t] of [[66.4,-24,79],[69.8,14,98],[66.6,36,98]])tower(rect(frame(x,z,t),4.4,8),-25,1.2,{rows:[[-6,[t]]],box:{every:3.8,wide:1.3,deep:.6}})
    small(54.6,66,6,2,120)
    named(['Stables and terrace','Stall und Terrasse'],['A vault 60 metres long under the terrace held horses. Sixty knights with three horses each and their sergeants with two needed far more room, so many animals grazed outside.','Ein 60 Meter langes Gewölbe unter der Terrasse nahm Pferde auf. Sechzig Ritter mit je drei und ihre Sergeanten mit je zwei Pferden brauchten viel mehr Platz, deshalb weideten viele Tiere draußen.'],()=>{
      const r=[[-52,76.8],[-46,73.8],[21,82.4],[44,82],[46,88],[20.6,88],[6.2,86.4],[-15,84],[-30,82.2]]
      k.solid(r,-12,1,{top:floor,openings:[[[-18,77.4],-6.2,'pointed',2,3.4,1.6,'door'],[[4,80.2],-5.2,'pointed',.9,1.6,1,'dark'],[[14,81.5],-5.2,'pointed',.9,1.6,1,'dark'],[[-8,78.6],-5.2,'pointed',.9,1.6,1,'dark']]})
      u({ink:pale},()=>k.vault(frame(1.5,83,97.2),52,5.6,-6.4,-4,-.8,{ribs:12}))
      u({part:'room'},()=>{for(let i=0;i<13;i++){const [x,z]=at(frame(1.5,83,97.2),-23+i*3.7,.9);horse(x,z,7+roll()*8,{y:-6.35})}})
    })
    named(['Cistern in the ditch','Zisterne im Graben'],['The old southern ditch between the two walls was dammed and filled by an aqueduct. It gave water and kept miners from the glacis.','Der alte Südgraben zwischen beiden Mauern wurde gestaut und durch ein Aquädukt gefüllt. Er lieferte Wasser und hielt Mineure vom Glacis fern.'],()=>{
      k.water([[-50.6,55],[-46.8,73.8],[21,82.4],[36,82.2],[35,57.5],[29,57.6],[11.3,64],[-28,56],[-47,51.6]],-6.6)
      u({ink:basalt,kind:RUBBLE},()=>{wall([36,83],[35,57],2.4,-12,-1.4,[],{top:roofs});wall([-46.6,73.4],[21,82],1.2,-12,-3.6)})
    })
    named(['Aqueduct','Aquädukt'],['It led water from the hill in the south over arches to the castle.','Es führte Wasser vom Hügel im Süden über Bögen zur Burg.'],()=>{
      const f=frame(-50.6,98.5,177),l=36,round=(c,y,w,h)=>[[c-w/2,y],[c+w/2,y],...Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return [c+w/2*Math.cos(t),y+h-w/2+w/2*Math.sin(t)]})]
      k.plate(f,[[-l/2,-19],[l/2,-19],[l/2,-9.4],[-l/2,-9.4]],[...[-9.6,-3.9,1.8,7.5].map(c=>round(c,-18.5,4.5,7)),...[-6.75,-1.05,4.65].map(c=>round(c,-12.6,.7,1.6))],1.8)
      for(const c of [-12.45,-6.75,-1.05,4.65,10.35])k.solid(rect(frame(...at(f,c,0),177),1.5,2.2),-19,-14.3)
      k.solid(rect(f,l,2.1),-9.5,-9.25);for(const o of [-.75,.75])k.solid(rect(frame(...at(f,0,o),177),l,.4),-9.3,-8.85)
    })
  })
  // The southern towers before the siege.
  u({span:[1250,1271]},()=>{
    named(['Southern tower of the Hospitallers','Südturm der Johanniter'],['Before 1271 a smaller tower stood in the middle of the southern front. Its form is not known; this one is a guess.','Vor 1271 stand ein kleinerer Turm in der Mitte der Südfront. Seine Form ist nicht bekannt; dieser hier ist geraten.'],()=>tower(rect(frame(-24,91,186),12,12),-25,8.6,{rows:[[-6,[186,96,276]],[2,[186,150,220]]],out:1.5,foot:-10,box:{every:4,wide:1.7,deep:.85,hold:3}}))
    named(['South-east tower','Südostturm'],['A half-round tower on the southern front, rebuilt under Baybars.','Ein halbrunder Turm an der Südfront, unter Baibars erneuert.'],()=>tower(arc(13.4,89.6,6.4,0,360,32),-25,6.6,{rows:[[-6,[150,185,220]],[1.6,[150,185,220]]],out:1.3,foot:-10,box:{every:3.7,wide:1.6,deep:.8}}))
  })
  u({span:[1250,1270]},()=>named(['South-west tower','Südwestturm'],['The Mamluk sappers brought this tower down on 29 March 1271.','Diesen Turm brachten die Mineure der Mamluken am 29. März 1271 zum Einsturz.'],()=>tower(arc(-62,73.5,7.2,0,360,36),-25,6.4,{rows:[[-6,[180,215,250]],[1.4,[190,225,260]]],out:1.4,foot:-10,box:{every:3.8,wide:1.7,deep:.85}})))

  /* The siege of 1271 */
  u({span:[1271,1271]},()=>{
    named(['Breach','Bresche'],['On 29 March 1271 the south-west tower fell to a mine. The garrison withdrew into the inner castle and gave up on 8 April for a free passage to Tripoli.','Am 29. März 1271 fiel der Südwestturm durch eine Mine. Die Besatzung zog sich in die innere Burg zurück und übergab sie am 8. April gegen freien Abzug nach Tripolis.'],()=>{
      const ring=arc(-62,73.5,7.2,0,360,24)
      k.solid(ring,-25,-13,{});for(let i=0;i<24;i++){const h=-13+Math.max(0,Math.sin(i/24*6.28+.4))*13*(.7+roll()*.3);if(h>-12){const a=ring[i],b=ring[(i+1)%24],q=k_in(a),r=k_in(b);k.solid([a,b,r,q],-13.2,h)}}
      function k_in([x,z]){return [-62+(x+62)*.7,73.5+(z-73.5)*.7]}
      for(let i=0;i<130;i++){const a=(160+roll()*130)*Math.PI/180,d=4+roll()*13,x=-62+Math.sin(a)*d,z=73.5-Math.cos(a)*d,s=.4+roll()*1.1,y=Math.max(ground(x,z),-15+Math.max(0,9-d)*.6);loose({ink:roll()<.5?stone:warm,kind:PLAIN},()=>k.solid(rect(frame(x,z,roll()*180),s*1.5,s),y-.3,y+s*.8,{under:false}))}
    })
    named(['Engines of the sultan','Wurfmaschinen des Sultans'],['Baybars reached the castle on 3 March 1271. When the rain ended his engines were set up on the ridge to the south.','Baibars erreichte die Burg am 3. März 1271. Als der Regen endete, wurden seine Wurfmaschinen auf dem Rücken im Süden aufgestellt.'],()=>{
      for(const [x,z,t,a] of [[-34,154,8,.1],[-4,160,2,.85],[24,156,352,.1]])trebuchet(x,z,t+180,{size:1.15,arm:a})
    })
    for(let i=0;i<34;i++){const x=-95+roll()*175,z=178+roll()*70;i%4===0?tent(x,z,{ridge:true,ink:['#d9c79d','#c9b58a','#b8a27a'][i%3]}):tent(x,z,{r:2+roll()*1.6,h:3+roll()*1.4,ink:['#e3d6b8','#d8c49a','#e9dfc6'][i%3],trim:['#a5533c','#b98a2e','#4f6a5b'][i%3]})}
    named(['Tent of Baybars','Zelt des Baibars'],['Sultan Baybars led the siege himself.','Sultan Baibars leitete die Belagerung selbst.'],()=>tent(-6,206,{r:6,h:8,ink:'#d9a53a',trim:'#7d2b22',pole:SULTAN}))
    for(let i=0;i<90;i++){const g=i%3,x=[-58,-6,30][g]+(roll()-.5)*[24,60,70][g],z=[112,146,172][g]+(roll()-.5)*[24,10,30][g];person(x,z,roll()*50-25,{coat:['#8a5a3a','#b08a45','#5f6b58','#7c4438'][i%4],helmet:i%2===0,spear:i%3===0,bow:i%5===0,shield:i%4===1?'#b98a2e':undefined})}
    for(let i=0;i<10;i++)horse(-70+roll()*150,176+roll()*30,roll()*360,{saddle:'#8c3a2c'})
    // The wall is manned.
    for(const [x,z] of [[-46,79],[-38,80.6],[0,86.2],[30,88.6],[38,88.6]])person(x,z,180,{y:4.4,coat:HOSPITAL,cross:true,cloak:HOSPITAL,helmet:true,bow:true})
  })

  /* Towers of the Mamluks */
  u({span:[1272,1e4]},()=>{
    named(['Tower of Baybars','Turm des Baibars'],['The round tower at the south-west corner, about 15 metres across, was rebuilt right after the siege. A band of writing with his lions names the sultan, 1271. Its vault stands on an eight-sided pillar.','Der Rundturm an der Südwestecke, etwa 15 Meter breit, wurde gleich nach der Belagerung erneuert. Ein Schriftband mit seinen Löwen nennt den Sultan, 1271. Sein Gewölbe ruht auf einem achteckigen Pfeiler.'],()=>{
      const r=arc(-62,73.5,7.7,0,360,44)
      tower(r,-25,6.6,{rows:[[-7,[180,215,250],2.2],[.4,[175,200,225,250],2.2]],out:1.6,foot:-13,corbel:true,crown:{breast:1.8,high:1.2}})
      u({ink:'#efe2bf'},()=>k.band(r,0,k.lengthOf(r),-.1,.05,3.6,4.3));u({ink:pale},()=>k.solid(arc(-62,73.5,4.7,22.5,382.5,8),-.2,4.6,{inside:true}))
      u({part:'core'},()=>k.solid(arc(-62,73.5,1.1,22.5,382.5,8),-.25,4.7))
    })
    u({ink:white},()=>{const q=[[-73,57],[-70.6,67.5]];wall(q[0],q[1],3,-16,5,[[[-71.8,62],1,'slit',.18,2.2,1.2],[[-71.8,62],-7,'slit',.18,2.4,1.2]],{top:roofs});const out=[q[1],q[0]];k.corbels(out,4.3,{closed:false,out:.6,every:1.05,high:.7});k.parapet(out,5,{closed:false,out:.6})})
    named(['Tower of Qalawun','Turm des Qalawun'],['The great square tower, 16 by 18 metres, dates from 1285 by its inscription. Its vaults rest on a central pier of 6 by 6 metres. It rises about 32 metres from its foot to the merlons.','Der große viereckige Turm, 16 mal 18 Meter, stammt laut Inschrift von 1285. Seine Gewölbe ruhen auf einem Mittelpfeiler von 6 mal 6 Metern. Vom Fuß bis zu den Zinnen misst er etwa 32 Meter.'],()=>{
      const f=frame(-24.4,93.2,186),r=rect(f,17.8,16)
      k.solid(r,-25,9.8,{out:0,openings:[...[-4.6,-1.5,1.5,4.6].map(t=>[at(f,8.9,t),4.6,'slit',.18,2.3,1.2]),...[-1,1].flatMap(s=>[1,5].map(a=>[at(f,a,s*8),4.6,'slit',.18,2.3,1.2])),[at(f,-8.9,3),1.05,'pointed',1.3,2.4,1,'door']],top:roofs})
      k.solid(r,-25,-9,{out:1.1});k.band(r,0,k.lengthOf(r),-.1,.18,-9.1,-8.7)
      k.corbels(r,9,{out:.8,every:1.15,high:.8});k.band(r,0,k.lengthOf(r),-.7,.85,9.8,10);k.band(r,0,k.lengthOf(r),.3,.85,9.9,13.4,{});k.parapet(r,13.4,{out:.85,thick:1.2,breast:1.1,high:1.6})
      const l=k.lengthOf(r);u({ink:'#2a221b',kind:DARK},()=>{for(let i=0;i<30;i++)k.band(r,i*l/30+.5,i*l/30+.66,.8,.862,11.2,12.6)})
      k.solid(grow(r,-1.4),9.7,13.5,{top:roofs});u({ink:'#efe2bf'},()=>k.band(r,l*.02,l*.24,-.1,.05,7.6,8.3))
      u({ink:pale},()=>k.solid(grow(r,-3),3.9,8.4,{inside:true}));u({part:'core'},()=>k.solid(rect(f,6,6),3.8,8.5))
    })
    named(['South-east gate tower','Südöstlicher Torturm'],['A half-round tower of 13 metres with a gate hidden in its flank, reached by a ramp and a movable wooden bridge. Inscriptions of 1271 and 1278.','Ein halbrunder Turm von 13 Metern mit einem Tor in seiner Flanke, erreichbar über Rampe und Holzsteg. Inschriften von 1271 und 1278.'],()=>{
      const r=arc(13.4,89.6,6.8,0,360,40)
      tower(r,-25,7,{rows:[[-6,[150,185,215]],[1.2,[140,170,200,225]]],out:1.4,foot:-12,corbel:true,openings:[[100,-9,'pointed',1.7,2.8,1,'door']]});u({ink:'#efe2bf'},()=>k.band(r,0,k.lengthOf(r),-.1,.05,4.6,5.2))
    })
    // The former chapel as a mosque.
    named(['Pulpit of the mosque','Kanzel der Moschee'],['The stone pulpit was set up after 1271.','Die steinerne Kanzel wurde nach 1271 aufgestellt.'],()=>u({part:'core'},()=>{const f=frame(...at(C,0,3.3),82.5);k.stairs([...at(f,-2.6,0),.05],[...at(f,1.2,0),2.6],.9,{solidTo:.04});k.solid(rect(frame(...at(f,1.8,0),82.5),1.2,1),.04,2.6)}))
  })

  })
  /* People */
  const knights={coat:HOSPITAL,cloak:HOSPITAL,cross:true}
  u({span:[1170,1270]},()=>{
    for(const [x,z,t] of [[1,-20,40],[2.4,-18.6,220],[-10,-45,90],[4,-38,200]])person(x,z,t,{y:0,...knights})
    for(const [x,z] of [[-8,-50],[-14,-41],[3.6,-28]])person(x,z,roll()*360,{y:0})
    horse(-15,-48,80,{y:0,saddle:'#7a2b22'});person(-13,-47,250,{y:0});cart(-6,-38,30,0)
  })
  u({span:[1203,1270]},()=>{for(const [x,z,y,t] of [[8,20,8.8,30],[10,18,8.8,210],[-6,8,8.8,90],[12,4,8.8,300]])person(x,z,t,{y,...knights});for(const [x,z,y,t] of [[-39,5,14.4,272],[-29,-46,12.2,280],[16,37,15.9,180],[34,40,25.4,180],[0,50,25.8,170]])person(x,z,t,{y,spear:true,helmet:true,coat:'#6d5b45'})})
  u({span:[1272,1e4]},()=>{
    for(const [x,z,y,t] of [[1,-20,0,40],[2.4,-18.6,0,220],[8,20,8.8,30],[10,18,8.8,210],[-6,8,8.8,90],[-39,5,14.4,272],[34,40,25.4,180],[-20,97,13.5,186],[-28,96,13.5,186],[-60,78,6.6,200]])person(x,z,t,{y,coat:['#b08a45','#7c4438','#5f6b58'][Math.floor(roll()*3)],helmet:true,spear:roll()<.6})
    horse(-15,-48,80,{y:0,saddle:'#b98a2e'})
  })
  for(const [x,z] of [[-17.6,-40],[-17.8,-41.1],[-17,-40.7],[8.6,-29.6]])barrel(x,z,0)

  /* Land */
  const free=(x,z,d)=>!within(outer,x,z)&&far(outer,x,z)>d
  for(let i=0;i<620;i++){const a=roll()*6.2832,d=80+roll()**.8*520,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,9)||z>120&&z<270&&Math.abs(x)<130)continue;roll()<.55?tree(x,z,{kind:'bush',h:1+roll()*1.6}):roll()<.12?tree(x,z,{kind:'cypress',h:7+roll()*4,ink:'#48592f'}):tree(x,z,{h:3.4+roll()*3})}
  for(let i=0;i<190;i++){const a=roll()*6.2832,d=70+roll()*190,x=Math.cos(a)*d,z=Math.sin(a)*d;if(free(x,z,3))rock(x,z)}
}

export const castle={
  id:'krak',name:['Krak des Chevaliers','Krak des Chevaliers'],place:['Syria','Syrien'],spot:[36.29477,34.7569],zero:668,lands:[1249],dem:'krak',usual:1260,
  stages:[
    [1180,['First castle of the Hospitallers','Erste Burg der Johanniter'],['After the earthquake of 1170 the Order of Saint John builds one strong wall with vaulted rooms around a courtyard.','Nach dem Erdbeben von 1170 baut der Johanniterorden eine starke Mauer mit gewölbten Räumen um einen Hof.']],
    [1210,['The three great towers','Die drei großen Türme'],['After the earthquake of 1202 come the glacis, three towers to the south and the winding ramp in the east.','Nach dem Erdbeben von 1202 entstehen das Glacis, drei Türme im Süden und die gewundene Rampe im Osten.']],
    [1260,['The second ring','Der zweite Ring'],['Around 1250 an outer wall with round towers encloses the castle. The great hall gets its loggia.','Um 1250 umschließt eine äußere Mauer mit Rundtürmen die Burg. Der große Saal bekommt seine Loggia.']],
    [1271,['The siege of Baybars','Die Belagerung durch Baibars'],['From 3 March to 8 April 1271 Sultan Baybars besieges the castle. A mine brings down the south-west tower.','Vom 3. März bis 8. April 1271 belagert Sultan Baibars die Burg. Eine Mine bringt den Südwestturm zu Fall.']],
    [1290,['Under the Mamluks','Unter den Mamluken'],['The sultans repair the south with stronger towers. The chapel becomes a mosque.','Die Sultane erneuern den Süden mit stärkeren Türmen. Die Kapelle wird zur Moschee.']]
  ],
  // Name, place of interest [x, y, z], bearing from which the view looks at it, height of the eye in degrees, distance.
  soil:{uGrass:'#636b42',uDry:'#938b66',uSoil:'#8a6f52',uRock:'#9a9284',uTree:'#3f5230'},sun:[170,34],
  home:[[-2,2,0],222,24,330],
  cover:[[-7,1,18],225,10,197],fields:.55,mini:{view:[[-4,-3,0],212,24,330],foot:-13},
  sights:[
    [['From the south-west','Von Südwesten'],[-6,4,10],225,13,250],[['Glacis and towers','Glacis und Türme'],[-14,8,44],200,20,95],[['Lower courtyard','Unterer Hof'],[-3,3,-26],55,42,58],
    [['Loggia','Loggia'],[-1.5,4.1,-18],56,8,12,1260,[96,40]],[['Way in','Eingang'],[50,-4,-12],85,26,120],[['Windmill','Windmühle'],[-47,3,-86],318,14,50,1260],[['Siege camp','Belagerer'],[-20,-4,140],165,20,150,1271]
  ],
  story:[['The Hospitallers received the older castle in 1142 from the count of Tripoli. About sixty knights and some two thousand men could hold it. No attack succeeded for 129 years; Saladin looked at it in 1188 and marched on.','Die Johanniter erhielten die ältere Burg 1142 vom Grafen von Tripolis. Etwa sechzig Ritter und rund zweitausend Mann konnten sie halten. 129 Jahre lang scheiterte jeder Angriff; Saladin besah sie 1188 und zog weiter.']],
  themes:[['k',['Crusades','Kreuzzüge']]],
  cuts:[[['Along the castle','Der Länge nach'],[1,0],-6,[[-6,2,0],96,8,230]],[['Through the hall','Durch den Saal'],[0,1],-14,[[0,2,-14],178,10,150]],[['Through the stables','Durch den Stall'],[0,1],82.6,[[0,0,80],178,9,120]]],
  about:['The outlines follow a survey of today’s walls and the plan of Guillaume Rey, who measured the castle in 1859. Heights, vaults and ditch come from his section; the glacis, the loggia, the terraces and the colour of the stone were drawn after photographs. The southern towers before 1271, the first castle, the tower above the gate and all furnishings are guesses.','Die Umrisse folgen den heutigen Mauern und dem Plan von Guillaume Rey, der die Burg 1859 vermaß. Höhen, Gewölbe und Graben stammen aus seinem Schnitt; Glacis, Loggia, Terrassen und die Farbe des Steins sind nach Fotografien gezeichnet. Geraten sind die Südtürme vor 1271, die erste Burg, der Turm über dem Tor und die gesamte Einrichtung.'],
  sources:[['Rey, Étude sur les monuments de l’architecture militaire des croisés, 1871','https://archive.org/details/etudesurlesmonu00reygoog'],['French Ministry of Culture: Crac des Chevaliers','https://archeologie.culture.gouv.fr/crac-chevaliers']],
  land,build
}
