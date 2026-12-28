import {F,spot} from './timber.js'
import {arc,ASHLAR,CLOTH,EARTH,frame,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,WATER,WOOD} from './kit.js'

// What stands in the Great Garden of Dresden around its palace: pavilions, pond, beds, statues, the theatre and the railway. Places are
// metres east and south of the middle of the palace, read from the aerial picture, the survey and OpenStreetMap.
const HEDGE='#3f5a2d',MARBLE='#e9e6dd',SAND='#b9ac92',BRONZE='#5d584f',YELLOW='#edd091',SLATES='#4e5359'
/** The pavilions: middle, the way their gable looks (1 to the south-west, -1 to the north-east). */
export const HOUSES=[[19.3,84.9,-1],[-86.3,20.6,-1],[-19.4,-85.6,1],[85.2,-19.8,1],[157,170.3,-1]]
const POND=[[75.9,12.5],[44.4,63.5],[166,140.5],[172.8,138.9],[182.6,141.2],[192.4,143.6],[200.7,142.2],[208.6,137.4],[214.1,128.8],[215.5,122.4],[213.9,114.1],[210.2,107.9],[205,103.3],[197.9,99.1],[197.4,87.2]]
/** Statues and vases, where no tree stands: middle and radius. */
export const STATUES=[[-121.2,-76,9],[-226,-150,6],[-233,-139,6],[73,8,4],[38,62,4],[169,144.5,4],[204,90,4],[230,145,5],[-800,-513,4],[-808,-501,4],[891,359,6],[881,374,6],[-708,-649,4],[-717,-635,4],[-624,-304,11]]
/** The lines of the park railway, simplified. */
const RAILS=[[[-546,-576],[-484,-529],[-467,-522],[-450,-528],[-442,-543],[-445,-560],[-459,-571],[-521,-568],[-561,-590],[-642,-639],[-668,-638],[-686,-619],[-688,-595],[-665,-524],[-667,-510],[-698,-427],[-709,-267],[-696,-227],[-670,-200],[-492,-52],[-467,-18],[-436,9],[-354,76]],
  [[-450,-7],[-465,-20],[-491,-54],[-687,-220],[-702,-249],[-707,-279],[-696,-418],[-663,-514],[-667,-545],[-686,-608],[-670,-633],[-644,-637],[-546,-576]],[[-362,67],[-450,-7]],[[-340,76],[-321,72],[-289,34]],
  [[-337,90],[-302,109],[-279,110],[-264,97]],[[-304,120],[-286,130],[-268,125],[-259,105],[-273,84]],[[-304,120],[-290,148],[-272,247],[-257,283],[-234,308],[-165,358],[-97,397],[6,444],[156,443],[188,436],[219,418],[278,366],[325,290],[337,257],[328,234],[319,225]],
  [[319,225],[288,206],[249,204],[152,265],[129,270],[75,255],[-51,180],[-190,97],[-235,87],[-273,84]],[[176,440],[209,441],[237,456],[307,533],[347,607],[345,670],[357,700],[382,724],[438,755],[509,815],[534,824],[575,820],[606,802],[652,728],[705,636],[765,541],[769,521],[758,498],[602,395],[491,326],[458,322],[400,300],[349,266],[332,234],[319,225]]]

export function grossergartenPark({k,ground,p,data,m,item,L,both}){
  const {loose,block,vase,figure,lights}=m,plain=(ink,draw)=>loose(ink,PLAIN,draw),y=(x,z)=>ground(x,z)
  const lay=(ring,ink,h=.06,kind=EARTH)=>loose(ink,kind,()=>k.lid(ring,(x,z)=>ground(x,z)+h)),disc=(x,z,r,n=20)=>arc(x,z,r,0,360,n)
  const near=(x,z,r)=>{data.around.trees=data.around.trees.filter(t=>Math.hypot(t[0]-x,t[1]-z)>r)}
  // The survey took statues and vases for trees and lays its own colour on the beds.
  data.around.areas=data.around.areas.filter(([kind,[ring]])=>kind!==3||!ring.some(q=>q[0]>-150&&q[0]<-20&&q[1]>-115&&q[1]<-5))
  for(const [a,b,c] of STATUES)near(a,b,c)
  /** A stone foot for a statue, h high. */
  const foot=(x,z,w,h,ink=SAND,turn=32)=>{const g=frame(x,z,turn),b=y(x,z);loose(ink,ASHLAR,()=>{k.box(g,w*1.3,w*1.3,b-.4,b+.3);k.box(g,w,w,b+.3,b+h-.25);k.box(g,w*1.2,w*1.2,b+h-.25,b+h)});return b+h}
  /** Hedges and rows of flowers along a line. */
  const hedge=(list,w=.5,h=1.1)=>{for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]),n=Math.max(1,Math.round(f.long/14));for(let j=0;j<n;j++){const a=f.long*j/n-w*.4,b=f.long*(j+1)/n+w*.4,q=y(...f.at((a+b)/2));loose(HEDGE,LEAVES,()=>k.solid([f.at(a,w),f.at(b,w),f.at(b,-w),f.at(a,-w)],q-.5,q+h,{under:false}))}}}
  const flowers=(list,inks,step=.5,h=.34)=>{let n=0;for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]),c=Math.max(1,Math.round(f.long/step));for(let j=0;j<c;j++,n++){const [x,z]=f.at(f.long*(j+.5)/c),b=y(x,z);loose(inks[n%inks.length],LEAVES,()=>k.cone(x,z,step*.52,step*.22,b+.03,b+h,6,{under:false}))}}}
  const yew=(x,z,h=2.2)=>{const b=y(x,z);loose('#35502c',LEAVES,()=>k.cone(x,z,h*.36,.05,b,b+h,8,{under:false}))}
  const bench=(x,z,turn)=>{const g=frame(x,z,turn),b=y(x,z),q=(a,o,h)=>[g.x+a*g.ux-o*g.uz,b+h,g.z+a*g.uz+o*g.ux];loose('#eceae2',WOOD,()=>{k.beam(q(-1.1,0,.45),q(1.1,0,.45),.5,.07);k.beam(q(-1.1,.26,.8),q(1.1,.26,.8),.06,.34);for(const s of [-.95,.95])k.beam(q(s,0,0),q(s,0,.45),.08,.4)})}

  item(['Cavaliers\' houses','Kavaliershäuser'],['Guests and members of the court stayed in the small houses around the palace. Eight were built, probably after Starcke\'s design; six stand again.','In den kleinen Häusern um das Palais wohnten Gäste und Mitglieder des Hofes. Acht wurden gebaut, wahrscheinlich nach Starckes Entwurf, sechs stehen wieder.'],()=>HOUSES.forEach(house))
  item(['Palace Pond','Palaisteich'],['The pond carries on the line of the main avenue. Its sides run straight, the far end is rounded, and vases stand at the corners.','Der Teich setzt die Linie der Hauptallee fort. Seine Seiten laufen gerade, das ferne Ende ist gerundet, an den Ecken stehen Vasen.'],pond)
  item(['Flower beds before the palace','Blumenbeete vor dem Palais'],['Lawns and beds lie between the city side of the palace and the end of the main avenue.','Rasen und Beete liegen zwischen der Stadtseite des Palais und dem Ende der Hauptallee.'],beds)
  item(['Time abducts Beauty','Die Zeit entführt die Schönheit'],['The marble by Pietro Balestra stands on the line of the main avenue, right before the palace. In winter a wooden case covers it.','Der Marmor von Pietro Balestra steht auf der Linie der Hauptallee, genau vor dem Palais. Im Winter schützt ihn ein Holzgehäuse.'],time)
  item(['Centaurs','Kentauren'],['Two marble groups by Antonio Corradini frame the main avenue: Nessus carries off Deianira, Eurytus carries off Hippodamia.','Zwei Marmorgruppen von Antonio Corradini rahmen die Hauptallee: Nessus raubt Deianira, Eurytus raubt Hippodamia.'],()=>{centaur(-226,-150,122);centaur(-233,-139,122)})
  item(['Mosaic fountain','Mosaikbrunnen'],['Hans Poelzig designed it for the garden show of 1926. Small pieces of coloured glass cover the bowls.','Hans Poelzig entwarf ihn für die Gartenbauausstellung 1926. Kleine Stücke aus farbigem Glas bedecken die Schalen.'],mosaic)
  item(['Vases at the city end','Vasen am Stadteingang'],['Two marble vases mark the start of the main avenue. One shows the elements, the other the continents.','Zwei Marmorvasen stehen am Anfang der Hauptallee. Eine zeigt die Elemente, die andere die Erdteile.'],()=>{for(const [x,z] of [[-800,-513],[-808,-501]])great(x,z,2.2,3.1,MARBLE)})
  item(['Hercules','Herkules'],['Four figures of Hercules stand at the ends of the garden, two at each.','Vier Figuren des Herkules stehen an den Enden des Gartens, je zwei.'],()=>{for(const [x,z,t] of [[891,359,302],[881,374,302],[-708,-649,302],[-717,-635,302]]){const h=foot(x,z,1.4,2.4);figure(x,h,z,2.9,{ink:BRONZE,turn:t,arm:x>0,n:9});const [a,b]=[x+.75,z+.35];plain(BRONZE,()=>k.cone(a,b,.36,.24,h,h+1,7))}})
  item(['Open-air theatre','Freilichtbühne'],['Curved steps in the slope look down on a small round of grass.','Gebogene Stufen im Hang blicken auf ein kleines Rund aus Gras.'],theatre)
  item(['Park railway','Parkeisenbahn'],['A narrow line of 5.6 kilometres has run through the garden since 1950.','Seit 1950 fährt eine schmale Bahn auf 5,6 Kilometern durch den Garten.'],railway)
  // Lamps along the main avenue, and people. The city of Dresden brings its own.
  if(data.city)return
  for(let i=0;i<48;i++){const a=i<24?-930+i*35:205+(i-24)*35;if(a>1040||a>-225&&a<-95)continue;both(s=>{const [x,z]=L(a,s*(a>90&&a<235?63:7.6)),b=y(x,z);plain('#a9adad',()=>{k.cone(x,z,.07,.05,b,b+4.6,5,{under:false});k.cone(x,z,.16,.14,b+4.6,b+4.95,6);k.cone(x,z,.45,.1,b+4.95,b+5.1,8)})})}
  for(const [a,b,c] of [[-60,2,300],[-61,3.1,300],[-45,-14,40],[20,3,120],[21.4,-2,300],[26,14,60],[40,60,122],[41,61.2,122],[70,-59,300],[-120,-60,122],[-160,4,122],[-161,2.6,122],[-240,-3,302],[-300,2,122],[24,-26,200],[-24,22,20]])p.person(...L(a,b),c)

  function house([x,z,s]){
    const t=32,g=frame(x,z,t),r=5.35,b=y(x,z)-.05,c=(a,o)=>[g.x+a*g.ux-o*g.uz,g.z+a*g.uz+o*g.ux],q=[c(-r,-r),c(r,-r),c(r,r),c(-r,r)],faces=q.map((p,i)=>F(q[(i+1)%4],p)),P=(f,u,o,h)=>spot(f,u,o,b+h)
    faces.forEach(f=>{const front=(f.n[0]*-.5323+f.n[1]*.84656)*s>.9,us=[2.2,5.35,8.5]
      loose('#a99a80',ASHLAR,()=>k.solid([f.at(-.06,.08),f.at(10.76,.08),f.at(10.76,-.5),f.at(-.06,-.5)],b-1,b+.5))
      k.using({ink:YELLOW,kind:PLASTER},()=>k.solid([f.at(0),f.at(10.7),f.at(10.7,-1.2),f.at(0,-1.2)],b+.5,b+6.6,{openings:us.flatMap(u=>front||u!==5.35?[...lights(f,u,b+1.4,{n:1,w:1.3,h:2.15,kind:'rect',deep:.2,back:'pane',ink:'#e5cd97',bars:[3,4,'#efece2'],frame:['#e5cd97',.12]}),...lights(f,u,b+4.75,{n:1,w:1.3,h:1.1,kind:'rect',deep:.2,back:'pane',ink:'#e5cd97',bars:[3,2,'#efece2'],frame:['#e5cd97',.12]})]:[])}))
      plain('#e2c78b',()=>{for(const [a,w] of [[.45,.8],[3.78,.7],[6.92,.7],[10.25,.8]])for(let h=.55;h<5.9;h+=.6)block(f,a-w/2,a+w/2,b+h,b+h+.53,.09);block(f,-.08,10.78,b+5.95,b+6.15,.14);block(f,-.2,10.9,b+6.4,b+6.66,.42)})
      if(front){k.using({ink:YELLOW,kind:PLASTER},()=>k.polygon([P(f,.2,.12,6.6),P(f,10.5,.12,6.6),P(f,5.35,.12,8.5)]));plain('#e2c78b',()=>{for(const a of [-.25,10.95])k.beam(P(f,a,.18,6.66),P(f,5.35,.18,8.72),.75,.26)});k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{k.quad(P(f,5.35,.5,8.85),P(f,-.4,.5,6.72),P(f,-.4,-1.5,6.72),P(f,5.35,-2.3,8.85));k.quad(P(f,10.9,.5,6.72),P(f,5.35,.5,8.85),P(f,5.35,-2.3,8.85),P(f,10.9,-1.5,6.72))})}
      const ring=[[-.45,6.62],[.5,7.35],[1.35,8.5],[1.9,9.75]];k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{for(let i=1;i<4;i++){const [[a,h],[e,j]]=[ring[i-1],ring[i]];k.quad(P(f,a,-a,h),P(f,10.7-a,-a,h),P(f,10.7-e,-e,j),P(f,e,-e,j))}k.polygon([P(f,1.7,-1.7,9.85),P(f,9,-1.7,9.85),P(f,5.35,-5.35,10.75)])});plain('#474b50',()=>block(f,1.65,9.05,b+9.72,b+9.9,-1.62,-2.2))
    })
    loose('#8f8672',ASHLAR,()=>k.box(g,.9,.7,b+10.2,b+11.2));vase(x,b+11.2,z,.8,{ink:SAND})
  }
  function great(x,z,w,h,ink=SAND){
    const t=foot(x,z,w*.62,1.9);plain(ink,()=>{k.cone(x,z,h*.17,h*.1,t,t+h*.12,10);k.cone(x,z,h*.07,h*.1,t+h*.12,t+h*.24,9);k.cone(x,z,h*.13,h*.24,t+h*.24,t+h*.56,12);k.cone(x,z,h*.33,h*.33,t+h*.56,t+h*.62,12);k.cone(x,z,h*.26,h*.13,t+h*.62,t+h*.84,10);k.cone(x,z,h*.17,h*.05,t+h*.84,t+h,9);for(let i=0;i<6;i++){const a=i*1.047,q=(r,e)=>[x+Math.cos(a)*r*h,t+e*h,z+Math.sin(a)*r*h];k.beam(q(.17,.3),q(.24,.5),.2,.24);if(i%2)k.beam(q(.27,.64),q(.2,.86),.26,.2)}})
  }
  function pond(){
    const rim=(d,w,h,ink,kind)=>{const o=grow(POND,d+w),i=grow(POND,d);POND.forEach((_,j)=>{const n=(j+1)%POND.length,e=y(...o[j]);loose(ink,kind,()=>k.solid([o[j],o[n],i[n],i[j]].reverse(),e-1.6,e+h,{under:false}))})}
    rim(0,.45,.06,'#b3a78f',ASHLAR);hedge([...grow(POND,3.2),grow(POND,3.2)[0]])
    for(const [x,z] of [[73,8],[38,62],[169,144.5],[204,90]])great(x,z,2,3);{const x=230,z=145,h=foot(x,z,1.5,2);great(x,z,2,3,MARBLE);figure(x-.75,h+.2,z-.2,2.4,{ink:MARBLE,turn:300,n:8})}
    // The fountain on the line of the avenue.
    const [x,z]=L(152,0),b=-.5;loose('#e6eef0',WATER,()=>{k.cone(x,z,.16,.34,b,b+7,7,{under:false});k.cone(x,z,.34,.06,b+7,b+11,7,{under:false});for(let i=0;i<9;i++){const a=i*.698,q=(r,h)=>[x+Math.cos(a)*r,b+h,z+Math.sin(a)*r];k.beam(q(.2,0),q(1.5,1.9),.1,.1);k.beam(q(1.5,1.9),q(2.6,2),.1,.1);k.beam(q(2.6,2),q(3.6,0),.12,.12)}})
  }
  function beds(){
    // A bed with eight petals and the three small ones beside it.
    const [x,z]=[-32.1,-19.5];near(x,z,11);lay(disc(x,z,1.6),'#6e5a43');flowers(disc(x,z,1.1,9).concat([disc(x,z,1.1,9)[0]]),['#8a5f9e','#d9c24a']);for(let i=0;i<8;i++){const a=(i*45+20)/57.3,c=[x+Math.sin(a)*3.9,z-Math.cos(a)*3.9],g=frame(...c,i*45+20),ring=Array.from({length:12},(_,j)=>{const t=j*.5236;return [g.x+Math.cos(t)*1.65*g.ux-Math.sin(t)*1.15*g.uz,g.z+Math.cos(t)*1.65*g.uz+Math.sin(t)*1.15*g.ux]});lay(ring,'#6e5a43');flowers([...ring,ring[0]],i%2?['#c8607c','#e7dbe4']:['#e4b93f','#efe6c4'],.6);flowers([c,[c[0]+.4,c[1]]],['#7f68a8'],.9,.5)}
    for(const c of [[-27.2,-27.1],[-39.7,-24.5],[-36.8,-11.9]]){lay(disc(...c,1.2),'#6e5a43');flowers([...disc(...c,.8,7),disc(...c,.8,7)[0]],['#d98a3a','#efe6c4'],.6)}
    // Two long beds on both sides of the marble group.
    for(const [a,b] of [[[-114.5,-87.2],[-104,-104.5]],[[-127.8,-65.2],[-137.8,-48.2]]]){const f=F(a,b),n=9,end=Array.from({length:n},(_,i)=>{const t=-Math.PI/2+Math.PI*i/(n-1);return f.at(f.long+Math.cos(t)*4,Math.sin(t)*4)}),ring=[f.at(0,4),f.at(0,-4),...end];lay(ring,'#7a7a45');for(const [d,inks] of [[-.5,['#e9e1ea','#9a7fb8']],[-1.3,['#c65f6f','#d98f9c','#8a5f9e']]]){const o=grow(ring,d);flowers([...o,o[0]],inks,.6)}const o=grow(ring,-2.3);flowers([...o,o[0]],['#d9c24a','#5f7d3d'],1.1,.5)}
    // Clipped yews and benches beside the lawns.
    for(let i=0;i<11;i++)yew(-132+i*9.4,-158.5+i*6.05);for(let i=0;i<8;i++)yew(-166+i*9.6,-31+i*6.1)
    for(const [a,b] of [[-131,-130],[-119,-117],[-66,-83],[-46,-71],[-178,-69],[-158,-57],[-124,-35],[-105,-23],[-85,-10]])bench(a,b,a>-133&&b<-68?122:302)
  }
  function time(){
    const [x,z]=[-121.2,-76],h=foot(x,z,2.2,2.1,'#cfc8b8');lay(Array.from({length:10},(_,i)=>{const t=i*36/57.3,q=i%2?3.4:6;return [x+Math.sin(t)*q,z-Math.cos(t)*q]}),'#6e5a43');for(let i=0;i<10;i++){const a=i*36/57.3,b=(i+1)*36/57.3,q=(t,r)=>[x+Math.sin(t)*r,z-Math.cos(t)*r];flowers([q(a,i%2?3.4:6),q(b,i%2?6:3.4)],['#c65f6f','#efe6c4'],.5);flowers([q(a,i%2?2.4:4.4),q(b,i%2?4.4:2.4)],['#8a5f9e','#d98f9c'],.5)}
    figure(x+.25,h,z,2.7,{ink:MARBLE,turn:302,arm:true,n:9});figure(x-.75,h+.6,z+.3,2,{ink:MARBLE,turn:250,arm:true,n:8});figure(x+.5,h,z+.75,1.2,{ink:MARBLE,turn:30,n:7})
    // The wings of the old man.
    plain(MARBLE,()=>both(s=>{const g=frame(x,z,122),q=(a,o,e)=>[g.x+a*g.ux-o*g.uz,h+e,g.z+a*g.uz+o*g.ux];k.polygon([q(.25,s*.15,2.1),q(.6,s*1.1,2.9),q(.9,s*1.2,1.9),q(.75,s*.7,1.1)]);k.polygon([q(.25,s*.15,2.1),q(.6,s*1.1,2.9),q(.9,s*1.2,1.9),q(.75,s*.7,1.1)].reverse())}))
  }
  function centaur(x,z,turn){
    const h=foot(x,z,2.3,2.2,'#cfc8b8',turn),g=frame(x,z,turn),q=(a,o,e)=>[g.x+a*g.ux-o*g.uz,h+e,g.z+a*g.uz+o*g.ux]
    /** A rounded limb through places a, o, e with the radius there. */
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)}
    const limb=(list,n=8)=>{const c=list.map(([a,o,e])=>q(a,o,e)),rings=list.map(([,,,r],i)=>{const d=unit(c[Math.min(i+1,c.length-1)].map((v,j)=>v-c[Math.max(i-1,0)][j])),u=unit(cross(Math.abs(d[1])>.8?[1,0,0]:[0,1,0],d)),v=cross(d,u);return Array.from({length:n},(_,j)=>{const t=j/n*2*Math.PI;return c[i].map((w,m)=>w+r*(Math.cos(t)*u[m]+Math.sin(t)*v[m]))})});for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){const m=(j+1)%n;k.quad(rings[i-1][j],rings[i-1][m],rings[i][m],rings[i][j])}}
    plain(MARBLE,()=>{
      // The rock under the belly, the horse's body, tail and legs.
      limb([[-.1,0,0,.62],[-.05,.04,.45,.5],[.02,0,.95,.36],[0,0,1.35,.28]],7)
      limb([[-1.22,0,1.5,.06],[-1.14,0,1.52,.3],[-.85,0,1.55,.42],[-.4,0,1.56,.38],[.1,0,1.64,.39],[.5,0,1.78,.4],[.76,0,1.86,.26],[.86,0,1.88,.05]],10)
      limb([[-1.15,0,1.72,.09],[-1.42,.04,1.72,.13],[-1.62,.08,1.35,.15],[-1.66,.1,.85,.1],[-1.6,.1,.55,.02]],6)
      for(const [o,s] of [[.23,0],[-.23,.22]])limb([[-.85+s,o,1.5,.27],[-.75+s,o,1.1,.2],[-1.12+s,o,.72,.11],[-1.02+s,o,.2,.075],[-.98+s,o,.1,.09],[-.92+s,o,0,.12]],7)
      for(const [o,s] of [[.22,.2],[-.22,-.1]])limb([[.55,o,1.65,.2],[.95,o,1.5+s,.15],[1.25,o,1.42+s,.1],[1.12,o,1.05+s,.065],[1.02,o,.85+s,.08],[1,o,.76+s,.1]],7)
      // His body, head, beard and arms.
      limb([[.55,0,1.7,.3],[.6,0,2,.25],[.6,0,2.3,.3],[.56,0,2.55,.34],[.55,0,2.72,.24],[.56,0,2.82,.11],[.6,0,2.92,.11]],10)
      limb([[.62,0,2.86,.06],[.64,0,2.94,.14],[.64,0,3.07,.17],[.6,0,3.2,.14],[.58,0,3.27,.04]],9);limb([[.76,0,3,.09],[.84,0,2.88,.08],[.86,0,2.76,.02]],6)
      limb([[.55,-.3,2.62,.13],[.78,-.46,2.38,.11],[1,-.22,2.3,.08],[1.02,.1,2.36,.07]],7);limb([[.52,.28,2.62,.13],[.3,.6,2.52,.11],[.1,.72,2.72,.08],[.02,.6,2.86,.07]],7)
      // The woman whom he carries: legs, body, head, hair and one arm flung up.
      for(const o of [0,.17])limb([[.2,.42+o*.6,2.84,.18],[-.25,.5+o,2.98,.14],[-.55,.52+o,2.62-o,.1],[-.85,.55+o,2.28-o,.06],[-.98,.55+o,2.22-o,.03]],7)
      limb([[.12,.42,2.82,.2],[.4,.42,2.8,.23],[.66,.42,2.92,.18],[.92,.42,3.1,.2],[1.08,.42,3.24,.12],[1.14,.42,3.34,.07],[1.2,.42,3.42,.07]],9)
      limb([[1.16,.42,3.38,.05],[1.22,.42,3.46,.12],[1.29,.42,3.56,.13],[1.36,.42,3.65,.05]],8);limb([[1.32,.42,3.62,.09],[1.42,.44,3.46,.1],[1.46,.46,3.22,.03]],6)
      limb([[1,.56,3.18,.08],[1.02,.86,3.4,.07],[1.1,.96,3.76,.05],[1.14,.98,3.92,.03]],6);limb([[1,.28,3.18,.08],[.86,.1,3,.06],[.72,.02,2.8,.05]],6)
      // The cloth that hangs from her.
      limb([[.5,.55,2.72,.15],[.3,.66,2.35,.2],[.1,.68,1.95,.17],[-.05,.62,1.6,.04]],6)
    })
  }
  function mosaic(){
    const [x,z]=[-624,-304],b=y(x,z)-.05,GLASS=['#6fa7a0','#8fbfb0','#c98a4e','#5f8f9c','#a7c2a0','#d0a05a'],LINE='#3a3a38'
    loose('#cdbf9f',PAVING,()=>k.lid(disc(x,z,7),b+.08))
    /** A bowl or stem in rings of many colours with dark lines crossing over it. */
    const body=(list,n,cross,inks)=>{const q=(i,r,h,o=0)=>{const a=i/n*Math.PI*2;return [x+Math.sin(a)*(r+o),b+h,z-Math.cos(a)*(r+o)]};for(let j=1;j<list.length;j++){const [[r,h],[s,e]]=[list[j-1],list[j]];for(let i=0;i<n;i++)loose(inks[(i*5+j*7+i*j)%inks.length],PLAIN,()=>k.quad(q(i+1,r,h),q(i,r,h),q(i,s,e),q(i+1,s,e)))}
      const at=t=>{const v=t*(list.length-1),j=Math.min(list.length-2,Math.floor(v)),f=v-j;return list[j].map((c,e)=>c+(list[j+1][e]-c)*f)};plain(LINE,()=>{for(let i=0;i<cross;i++)for(const s of [-1,1])for(let j=0;j<6;j++){const g=t=>{const [r,h]=at(t);return q(i*n/cross+s*t*n*.42,r,h,.015)};k.beam(g(j/6),g((j+1)/6),.05,.035)}})}
    body([[1.9,.05],[1.95,.5],[2.15,.95]],24,16,['#b9a08c','#a98f7e','#c4ae98']);loose('#c9b7a2',PLAIN,()=>k.solid(disc(x,z,2.3,24).reverse(),b+.92,b+1.06,{holes:[disc(x,z,1.95,24)]}));loose('#5f8f9c',WATER,()=>k.lid(disc(x,z,2.05,24),b+.82))
    body([[.45,.8],[.45,1.15],[.55,1.2],[.42,1.25],[.46,1.9],[.58,2.7],[.75,3.4],[1.05,3.75]],18,9,GLASS);loose('#b9a88e',PLAIN,()=>k.cone(x,z,1.06,.98,b+3.75,b+3.85,18));body([[.32,3.82],[.36,4.2],[.42,4.55],[.52,4.72]],14,7,['#c98a4e','#d0a05a','#b86d4a','#8fbfb0']);loose('#b9a88e',PLAIN,()=>k.cone(x,z,.53,.46,b+4.72,b+4.78,14));body([[.14,4.78],[.2,5.02],[.27,5.12]],10,5,GLASS)
    loose('#dfe9ea',WATER,()=>{for(let i=0;i<16;i++){const a=i*.3927+.1,c=[x+Math.sin(a)*1.08,z-Math.cos(a)*1.08],e=[x+Math.sin(a)*1.25,z-Math.cos(a)*1.25];k.beam([c[0],b+3.72,c[1]],[e[0],b+.85,e[1]],.035,.035)}})
  }
  function theatre(){
    const [x,z]=[56.6,158.1];near(x,z,15);const b=y(x-2,z-3);for(let i=0;i<7;i++){const a=arc(x,z,6.7+i*1.2,190,406,26),c=arc(x,z,7.9+i*1.2,190,406,26);for(let j=0;j<26;j++)if(Math.abs(j-20)>.6)loose(i%2?'#c9bfa9':'#bdb29a',PAVING,()=>k.solid([a[j],a[j+1],c[j+1],c[j]],b-1,b+.35+i*.34,{under:false}))}
    for(let i=0;i<14;i++){loose('#a99e87',PAVING,()=>{const g=arc(x,z,7.3+i*.6,350-3.2,350+3.2,1),h=arc(x,z,6.7+i*.6,350-3.2,350+3.2,1);k.solid([h[0],h[1],g[1],g[0]],b-1,b+.2+i*.17,{under:false})})}
    lay(disc(x,z,6.5,24),'#5f7d3d',.08,LEAVES)
  }
  function railway(){
    const at=(list,step)=>{const o=[];for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]),n=Math.max(1,Math.round(f.long/step));for(let j=0;j<n;j++)o.push(f.at(f.long*j/n))}o.push(list.at(-1));return o}
    /** Corners rounded twice. */
    const soft=l=>{for(let n=0;n<2;n++)l=[l[0],...l.slice(1).flatMap((q,i)=>{const p=l[i];return [[p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75]]}),l.at(-1)];return l}
    const strip=(list,a,b,h,ink,kind)=>{const e=list.map((q,i)=>{const s=list[Math.max(0,i-1)],n=list[Math.min(list.length-1,i+1)],l=Math.hypot(n[0]-s[0],n[1]-s[1])||1,r=[-(n[1]-s[1])/l,(n[0]-s[0])/l],t=y(...q)+h;return [a,b].map(o=>[q[0]+r[0]*o,t,q[1]+r[1]*o])});k.using({ink,kind,loose:true},()=>{for(let i=1;i<e.length;i++)k.quad(e[i-1][1],e[i][1],e[i][0],e[i-1][0])})}
    for(const l of RAILS){const q=at(soft(l),9);strip(q,-.75,.75,.1,'#9a8f7d',EARTH);for(const s of [-1,1])strip(q,s*.19-.035,s*.19+.035,.2,'#6d5f55',IRON)}
    // A train on its way along the shore of the Carolasee.
    const way=soft(RAILS[6]),line=[];let run=0;for(let i=1;i<way.length;i++){line.push([run,way[i-1],way[i]]);run+=Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])}
    const place=d=>{const [s,a,b]=line.findLast(o=>o[0]<=d),f=F(a,b);return {q:f.at(d-s),turn:Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958}}
    for(let i=0;i<7;i++){const {q,turn}=place(538+(i?3.2+i*3.7:0)),g=frame(...q,turn),b=y(...q)+.22;if(!i){loose('#2f4a35',IRON,()=>{k.box(g,3.4,.75,b+.25,b+.55);const c=[-1.4,.7].map(a=>[g.x+a*g.ux,g.z+a*g.uz]);k.beam([c[0][0],b+.9,c[0][1]],[c[1][0],b+.9,c[1][1]],.62,.62);k.box(frame(g.x+1.2*g.ux,g.z+1.2*g.uz,turn),.9,.85,b+.5,b+1.6);k.cone(g.x-1.1*g.ux,g.z-1.1*g.uz,.12,.16,b+1.15,b+1.6,8)});loose('#a33a2e',IRON,()=>{for(const a of [-.9,-.1,.7])for(const o of [-.32,.32]){const w=[g.x+a*g.ux-o*g.uz,g.z+a*g.uz+o*g.ux];k.box(frame(...w,turn),.45,.08,b,b+.45)}})}
      else{loose(i%2?'#b5483a':'#3f6d8a',WOOD,()=>{k.box(g,3.3,1,b+.2,b+.75);k.box(g,3.4,1.15,b+1.75,b+1.85)});loose('#e8e2d2',WOOD,()=>{for(const a of [-1.55,-.5,.5,1.55])for(const o of [-.46,.46]){const w=[g.x+a*g.ux-o*g.uz,g.z+a*g.uz+o*g.ux];k.beam([w[0],b+.7,w[1]],[w[0],b+1.76,w[1]],.05,.05)}});loose(['#7a6a52','#54708a','#8a4a4a'][i%3],CLOTH,()=>{for(const a of [-1,0,1])for(const o of [-.22,.22]){const w=[g.x+a*g.ux-o*g.uz,g.z+a*g.uz+o*g.ux];k.cone(...w,.16,.1,b+.6,b+1.3,6)}})}}
  }
}
