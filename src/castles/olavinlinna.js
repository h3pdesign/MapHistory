import {BRICK,CLOTH,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/olavinlinna.js'

// Olavinlinna. Outlines of the castle, its yards and the shores from OpenStreetMap in metres around 28.9013 E, 61.8639 N. Heights and roofs from
// three aerial photographs of 2025, whose cameras were fitted to the corners of the plan. Level 0 is the water of the lake.
const EDGE=418
const LAKE=[[80,-416],[67,-408],[59,-400],[52,-401],[46,-390],[33,-378],[18,-351],[-66,-291],[-69,-278],[-68,-258],[-63,-251],[-68,-224],[-70,-213],[-75,-212],[-100,-172],[-137,-154],[-169,-135],[-232,-91],[-243,-59],[-275,-56],[-285,-15],[-280,8],[-282,36],[-279,55],[-271,67],[-255,78],[-267,112],[-297,119],[-317,110],[-343,106],[-360,89],[-367,92],[-397,67],[-398,47],[-407,27],[-408,19],[-399,15],[-398,4],[-390,-1],[-380,-2],[-374,-9],[-342,-18],[-343,-22],[-353,-25],[-350,-30],[-342,-34],[-335,-33],[-325,-38],[-327,-47],[-388,-44],[-420,-34],[-420,420],[199,420],[200,406],[259,371],[295,366],[384,415],[387,420],[420,420],[420,226],[313,209],[306,199],[294,195],[283,204],[258,209],[252,202],[239,204],[231,194],[198,185],[187,191],[180,199],[184,208],[183,214],[159,220],[136,208],[121,203],[121,197],[110,189],[115,185],[122,190],[137,186],[159,187],[151,170],[140,165],[119,162],[102,148],[84,153],[81,146],[91,145],[90,125],[84,111],[45,105],[51,92],[63,94],[110,84],[162,77],[185,80],[224,73],[252,77],[253,88],[274,92],[289,70],[301,66],[326,69],[346,84],[368,67],[384,34],[371,19],[318,16],[301,18],[258,6],[210,-9],[170,-33],[157,-47],[139,-51],[98,-69],[80,-82],[70,-97],[78,-104],[78,-114],[83,-134],[103,-170],[128,-195],[164,-211],[195,-263],[213,-264],[255,-307],[320,-268],[420,-289],[420,-420],[83,-420]]
const ISLE=[[-77,18],[-89,4],[-99,-1],[-102,-7],[-99,-12],[-90,-17],[-4,-43],[17,-46],[22,-50],[31,-48],[45,-49],[59,-22],[66,-22],[70,-7],[58,-2],[61,6],[61,13],[64,19],[51,26],[45,23],[10,37],[2,50],[-14,36],[-31,33],[-51,37],[-76,45],[-82,25]]
const PARK=[[-187,25],[-193,32],[-195,40],[-217,39],[-223,34],[-226,24],[-224,14],[-217,8],[-209,-12],[-199,-17],[-198,-74],[-192,-89],[-177,-94],[-146,-84],[-122,-74],[-119,-63],[-123,-53],[-145,-37],[-180,13],[-177,18],[-182,24]],SKERRY=[[-184,263],[-191,252],[-185,244],[-171,247],[-170,262]]
/* The castle on its outer edge, and the yards inside: the first ring that holds a place gives the height of the ground. */
const CASTLE=[[-46.5,-22.2],[-62.5,-13.4],[-69,-15],[-77,-10.2],[-96.3,-12],[-99.7,-3.4],[-92.9,2.9],[-89.2,1],[-86.9,7.4],[-77.5,18.1],[-81.9,25.1],[-75.8,44.9],[-51.4,36.6],[-43.7,24.3],[-35.8,29],[-18.8,28.3],[-13.8,35.6],[1.9,49.6],[12.2,33.9],[15.3,27.2],[20,27.2],[25.1,16.8],[37.6,21.3],[56.1,8.9],[52.4,-.4],[68.9,-6.8],[65.8,-21.2],[58.6,-21.1],[45,-48],[30.9,-46.9],[24.4,-49],[16.4,-44.9],[16,-42.5],[-33.8,-23]]
const SWYARD=[[-69.3,35.4],[-72.3,26.5],[-65.3,15.6],[-60.2,19.2],[-53.3,23],[-57.9,30.7]],WESTYARD=[[-94,-9.5],[-97,-4],[-92.5,.4],[-88,-1.5],[-85,6],[-75,17],[-66,13],[-78,-2],[-78,-8]],NEYARD=[[35,-46],[43.5,-46],[57,-19.5],[64.4,-19.5],[67,-8],[51,-2],[48,-11],[35,-13],[35,-30]],MAIN=[[-66,-2],[-60,6],[-53,12],[-41,16],[-30,14],[-17,12],[-13,18],[-9.5,28],[6,27.3],[16,26],[20,26],[25,16.8],[30,-4],[35,-13],[35,-29],[17,-43],[-34,-23],[-64,-13]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const far=(r,x,z)=>{let d=1e9;for(let i=0;i<r.length;i++){const [ax,az]=r[i],[bx,bz]=r[(i+1)%r.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
const town=townOf(around),YARD=8
/** The island: castle rock in the north, a strip of shore in the south, yards on their levels. */
export function isle(x,z){
  const d=far(ISLE,x,z),north=z<-9-(x+99)*.3&&x<24,out=north?.2+Math.min(9.5,d*(.95+.16*Math.sin(x*.55)*Math.cos(z*.7))*(1-.35*soft(x,-20,15)))+.3*Math.sin(x*1.3+z):Math.min(1.3,.3+d*.55)
  if(!within(CASTLE,x,z))return out
  // Below the outer walls the ground goes on as outside, so that the higher yards do not come out in front of them.
  const w=far(CASTLE,x,z);if(w<(within(MAIN,x,z)||z>15?3.6:2.4))return out-.3
  if(within(MAIN,x,z))return YARD
  if(within(SWYARD,x,z))return 5.6
  if(within(NEYARD,x,z))return 2
  if(within(WESTYARD,x,z))return mix(4.6,6.6,soft(x,-90,-78))
  return x<-41&&z<30?6.4:z>15&&x<-12?6.2:1
}
export function land(x,z,natural){
  if(Math.abs(x)<EDGE&&Math.abs(z)<EDGE){
    if(within(ISLE,x,z))return isle(x,z)
    if(within(PARK,x,z))return .5+Math.min(1.9,far(PARK,x,z)*.16)
    if(within(SKERRY,x,z))return .3+far(SKERRY,x,z)*.2
    if(within(LAKE,x,z))return -2.5
    return Math.max(.6,Math.min(natural*.85,.6+far(LAKE,x,z)*.22))
  }
  return town.dry(x,z)?Math.max(natural*.85,.8):-2.5
}
const STONE='#a39884',PALE='#b9ad96',RED='#ac8270',COPPER='#93a59b',DARKROOF='#57534f',BOARDS='#8d867a',PORT='#262524',MOSS='#6f7c40'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:PALE,roof:COPPER,metal:'#3a4340'}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:RED,pale:PALE,copper:COPPER,tile:'#87604f'}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),none={n:1,kind:'rect',over:false,sill:false,rim:0},hole={...none,kind:'round',back:'dark',deep:1.1},slit={...none,w:.35,h:.8,back:'dark',deep:.7},pane={...none,w:1,h:1.5,frame:['#e6e2d8',.09],bars:[2,3,'#e6e2d8'],deep:.22}
  const up=(p,y)=>[p[0],y,p[1]]
  /* A polygon turned so that it looks in the direction d. */
  const put=(pts,d)=>{const [a,b,c]=pts,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];k.polygon(q[0]*d[0]+q[1]*d[1]+q[2]*d[2]>0?pts:[...pts].reverse())}
  const slope=(ink,kind,...q)=>k.using({ink,kind},()=>put(q,[0,1,0]))
  const inks=['#b3a48e','#91897b','#97948c','#bbae98','#a8937f','#857f75','#ada596','#a28a79','#c3b9a6']
  /* Field stones of a wall, no two alike, clear of its openings [middle, foot, wide, high]; lean(y): how far the wall stands out at a height. */
  const stones=(f,y0,y1,{clear=[],lean=()=>0,many=2,big=1}={})=>{for(let i=0,c=Math.round(f.long*(y1-y0)*many);i<c;i++){
    const a=(.17+k.roll()*.33)*big,b=a*(.45+k.roll()*.35),u=a+k.roll()*(f.long-2*a),y=y0+b+k.roll()*(y1-y0-2*b),t=k.roll()*6;if(clear.some(([v,s,w,h])=>Math.abs(u-v)<w/2+a+.3&&y+b>s-.15&&y-b<s+h+.4))continue
    loose(inks[Math.floor(k.roll()*9)],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>{const e=t+j*1.0472+k.roll()*.35,r=.8+k.roll()*.25;return [u+Math.cos(e)*a*r,y+Math.sin(e)*b*r]}),.035+lean(y-b)))
  }}
  /* Gun openings under brick arches: [[height, places, wide, high]]. Gives them for the wall and as clear fields. */
  const ports=(f,list,lean=()=>0,trim=RED)=>({open:list.flatMap(([y,us,w,h])=>rows(f,[[y,us,{...hole,w,h}]])),clear:list.flatMap(([y,us,w,h])=>us.map(u=>{if(trim)loose(trim,PLAIN,()=>arch(f,u,y+h*.35,y+h-w/2,w/2+.02,.28,.07+lean(y+h*.3),7));return [u,y,w,h]}))})
  /* A bastion: ring at its top, leaning walls, a yard inside; own: [side, list of ports]. */
  const bastion=(ring,y0,top,{out=1,inner,own=[],many=2.1,skip=[],ink=STONE,big=1.1,trim=RED}={})=>{
    const f=facesOf(ring),lean=y=>out*Math.max(0,Math.min(1,(top-y)/(top-y0))),got=own.map(([i,list])=>[i,ports(f[i],list,lean,trim)])
    k.using({ink,kind:RUBBLE},()=>k.solid(ring,y0,top,{out,holes:inner?[inner]:[],under:false,openings:got.flatMap(g=>g[1].open)}))
    f.forEach((g,i)=>{if(!skip.includes(i))stones(g,Math.max(y0,.1),top-.2,{lean,many,big,clear:got.filter(q=>q[0]===i).flatMap(q=>q[1].clear)})});return f
  }
  /* A wall along a path, its outer side as `face` sees it. */
  const wall=(path,{top,thick=2.2,y0=-1.5,own=[],ink=STONE,many=2,low=.1,back=.6,cope=true}={})=>{
    const f=path.slice(1).map((p,i)=>face(path[i],p)),nor=path.map((_,i)=>{const a=f[Math.max(0,i-1)].n,b=f[Math.min(f.length-1,i)].n,s=[a[0]+b[0],a[1]+b[1]],l=(s[0]*s[0]+s[1]*s[1])/2;return [s[0]/l,s[1]/l]}),inn=path.map((p,i)=>[p[0]-nor[i][0]*thick,p[1]-nor[i][1]*thick])
    f.forEach((g,i)=>{
      const got=ports(g,own.filter(o=>o[0]===i).flatMap(o=>o[1])),h=face(inn[i+1],inn[i]);k.using({ink,kind:RUBBLE},()=>k.solid([path[i],path[i+1],inn[i+1],inn[i]],y0,top,{under:false,openings:got.open}));stones(g,low,top-.15,{many,clear:got.clear});if(back)stones(h,Math.max(low,top-6),top-.15,{many:back})
      // Rough stones along the crest.
      if(cope)loose('#aaa08d',PLAIN,()=>{const c=Math.ceil(g.long/1.1);for(let j=0;j<c;j++)block(g,g.long*j/c+.04,g.long*(j+1)/c-.04,top-.05,top+.1+k.roll()*.22,.05,-thick*.96)})
    });return f
  }
  const beams=(ink,list,w=.14)=>loose(ink,WOOD,()=>{for(const [a,b] of list)k.beam(a,b,w)})

  /* ---- The three round towers ---- */
  const tower=(x,z,r,eaves,tip,ink,ends,low)=>{
    const foot=eaves-5.6,holes=ends.map(([b,y,w=.8,h=1])=>[b,[[y,{...hole,w,h}]]]),flats=holes.map(([b,own])=>[b,own[0][1].w])
    n.round(x,z,r,-1,foot,holes,{n:40,ink:STONE});k.using({ink:RED,kind:BRICK},()=>k.cone(x,z,r+.02,r+.02,foot,eaves,40,{under:false}))
    for(const [b,y,w=.8,h=1] of ends)loose(RED,PLAIN,()=>arch(side(x,z,r-.03,b,w+1),w/2+.5,y+h*.3,y+h-w/2,w/2,.22,.09,7))
    // Stones, thinning out into the brick.
    const c=Math.round(6.28*r*(foot-low+1)*1.7);for(let i=0;i<c;i++){const y=low+k.roll()*(foot-low+1.6),b=k.roll()*360,a=(.18+k.roll()*.34),v=a*(.45+k.roll()*.35),t=k.roll()*6;if(y>foot-.3&&k.roll()<.5||ends.some(([q,s,w=.8,h=1])=>Math.abs(((q-b+540)%360)-180)/57.3*r<w/2+a+.35&&y+v>s-.2&&y-v<s+h+.4))continue;const f=side(x,z,r+.05,b,2);loose(inks[Math.floor(k.roll()*9)],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>{const e=t+j*1.0472+k.roll()*.35;return [1+Math.cos(e)*a,y+Math.sin(e)*v]}),0))}
    // Two bands of brick with the ring of round gun openings between them.
    n.turned(x,z,[[r+.02,eaves-3.1],[r+.2,eaves-3],[r+.2,eaves-2.75],[r+.02,eaves-2.65]],{n:40,ink:'#9a7060'});n.turned(x,z,[[r+.02,eaves-.7],[r+.22,eaves-.6],[r+.28,eaves-.1]],{n:40,ink:'#9a7060'})
    for(let i=0;i<14;i++){const f=side(x,z,r+.03,i*360/14+8,2),disc=(q,o)=>n.sheet(f,Array.from({length:12},(_,j)=>[1+Math.cos(j*.5236)*q,eaves-1.65+Math.sin(j*.5236)*q]),o);loose('#b98a74',PLAIN,()=>disc(.66,.05));loose(PORT,PLAIN,()=>disc(.46,.075))}
    n.turned(x,z,[[r+.75,eaves-.25],[r+.7,eaves+.05],[.25,tip-.15],[0,tip]],{n:32,ink,kind:PLAIN,seams:32});loose('#4a4640',WOOD,()=>k.cone(x,z,r+.1,r+.72,eaves-.3,eaves-.22,32,{under:false}))
  }
  story(['West tower','Westturm'],['The tower nearest to the bridge. A ring of round gun openings runs below the roof, in brick on a shaft of field stone.','Der Turm nächst der Brücke. Unter dem Dach läuft ein Kranz runder Geschützöffnungen, in Backstein auf einem Schaft aus Feldstein.'],()=>{
    tower(-69.8,-8.6,7.4,36.5,43,'#625f5d',[[205,28,.9,1.1],[250,25],[160,26],[320,27],[20,26],[230,18],[290,17],[340,19,.7,.9],[195,14,.7,.9]],5)
    loose('#d8d6d0',IRON,()=>k.cone(-69.8,-8.6,.1,.05,42.8,54,6));const cloth=[[0,53.6],[4.4,53.3],[4.4,50.9],[0,51.2]].map(([u,y])=>[-69.8+u*.94,y,-8.6-u*.34]);loose('#eef0ee',CLOTH,()=>{k.polygon(cloth);k.polygon([...cloth].reverse())})
    const q=[[1.7,52.4],[2.7,52.3],[2.7,51.6],[1.7,51.7]];for(const s of [.04,-.04]){const p=q.map(([u,y])=>[-69.8+u*.94+s*.34,y,-8.6-u*.34+s*.94]);loose('#22282d',CLOTH,()=>put(p,[s*.34,0,s*.94]))}
  })
  story(['Middle tower','Mittlerer Turm'],['The second tower of the main castle stands above the rock of the northern shore, under a copper roof.','Der zweite Turm der Hauptburg steht unter einem Kupferdach über dem Fels des Nordufers.'],()=>{
    tower(-40.7,-17.4,6.9,37,42.7,COPPER,[[20,27],[330,28],[80,28],[120,26],[170,28,.9,1.1],[350,19],[40,18,.7,.9],[300,20]],7);n.knob(-40.7,-17.4,42.6,1)
    // Stair of steel at the end of the long wall.
    const p=(x,y,z)=>[-32.2+x*.93+z*.36,y,-26.2-x*.36+z*.93];beams('#6c6f70',[...[[0,0],[3.2,0],[3.2,2.4],[0,2.4]].map(([a,b])=>[p(a,6,b),p(a,24.6,b)]),...Array.from({length:7},(_,i)=>8+i*2.4).flatMap(y=>[[p(0,y,0),p(3.2,y,0)],[p(3.2,y,0),p(3.2,y,2.4)],[p(0,y,0),p(0,y,2.4)],[p(0,y,.6),p(3.2,y+2.4,.6)],[p(0,y+1,0),p(3.2,y+1,0)]])],.1)
  })
  story(['East tower','Ostturm'],['The tower at the eastern end rises almost straight from the water.','Der Turm am östlichen Ende steigt fast unmittelbar aus dem Wasser auf.'],()=>{tower(24.4,-42,7.1,34,40,COPPER,[[10,25],[60,24.4,.9,1.1],[110,25],[330,26],[35,18],[85,18.4,.9,1.1],[345,17,.7,.9],[130,17],[100,11,.7,.9]],1);n.knob(24.4,-42,39.9,1)})

  /* ---- Main castle ---- */
  const strip=(path,y,wide,ink)=>{const f=path.slice(1).map((p,i)=>face(path[i],p)),nor=path.map((_,i)=>{const a=f[Math.max(0,i-1)].n,b=f[Math.min(f.length-1,i)].n,s=[a[0]+b[0],a[1]+b[1]],l=(s[0]*s[0]+s[1]*s[1])/2;return [s[0]/l,s[1]/l]}),at=(i,o,h)=>[path[i][0]+nor[i][0]*o,h,path[i][1]+nor[i][1]*o]
    k.using({ink,kind:SLATE},()=>{for(let i=0;i<path.length-1;i++){put([at(i,.6,y),at(i+1,.6,y),at(i+1,-wide*.5,y+.9),at(i,-wide*.5,y+.9)],[0,1,0]);put([at(i,-wide-.5,y),at(i+1,-wide-.5,y),at(i+1,-wide*.5,y+.9),at(i,-wide*.5,y+.9)],[0,1,0])}});loose('#3f3a36',WOOD,()=>{for(let i=0;i<path.length-1;i++)k.beam(at(i,.6,y-.08),at(i+1,.6,y-.08),.2,.2)})}
  story(['Wall of the main castle','Mauer der Hauptburg'],['The bent wall of the main castle carries a roofed walk between the west tower and the brick niche above the round turret.','Die geknickte Mauer der Hauptburg trägt einen überdachten Gang zwischen dem Westturm und der Backsteinnische über dem runden Türmchen.'],()=>{
    const path=[[-66.6,-1.6],[-59.5,6.4],[-53,12.8],[-41.5,17],[-33.4,15.2]],f=wall(path,{top:17.8,thick:3,y0:2,low:6.2,cope:false,back:1.4,own:[[0,[[14.6,[3,7],.8,1.1]]],[1,[[14.6,[2.4,6.4],.8,1.1],[9,[4.5],1,1.6]]],[2,[[14.6,[2,5.6,9.4],.8,1.1],[10,[7],.7,1]]],[3,[[14.6,[3.4],.8,1.1]]]]})
    strip(path,18.3,3,DARKROOF);loose('#3c3833',WOOD,()=>f.forEach(g=>block(g,0,g.long,17.7,18.3,-.1,-.3)))
    // Brick at the niche.
    k.using({ink:RED,kind:BRICK},()=>{k.solid([[-33.6,15.4],[-31.2,14.6],[-31.8,9.6],[-34.4,10.4]],5,18.2,{under:false});k.solid([[-26.2,13.6],[-24.2,12.8],[-26.2,7.6],[-28.2,8.4]],5,16.8,{under:false});k.solid([[-31.4,11.4],[-26,9.8],[-26.6,7.6],[-32,9.4]],5,17.6,{under:false})});loose(RED,PLAIN,()=>arch(face([-31.4,14.4],[-26,13]),2.8,12,14.6,2.2,.5,.1,10))
    slope(DARKROOF,SLATE,[-34.6,18.4,15.6],[-30.6,18.4,14.6],[-25.6,17.4,9.6],[-27.4,18.9,7]);slope(DARKROOF,SLATE,[-34.6,18.4,15.6],[-27.4,18.9,7],[-34.6,18.9,9.6])
  })
  story(['Wings of the main castle','Flügel der Hauptburg'],['The rooms of the main castle lie between the towers, around a narrow court. Their roofs are of copper and dark sheet metal.','Die Räume der Hauptburg liegen zwischen den Türmen um einen engen Hof. Ihre Dächer sind aus Kupfer und dunklem Blech.'],()=>{
    // North wing between the towers.
    const north=[[-58.5,-3.6],[-44.6,-9.4],[-47.6,-18],[-62.5,-13.4]],N=face(north[2],north[3]),g=ports(N,[[17.5,[4,8,11.6],.7,1.1],[12.6,[6],.7,1],[21,[2.4,6,9.8],.6,.8]]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(north,3,22.4,{under:false,openings:g.open}));stones(N,7,22.2,{clear:g.clear})
    const mid=[[-61.2,26.4,-8.6],[-45.6,26.4,-13.8]];slope(COPPER,PLAIN,[-63,22.4,-14.2],[-47.4,22.4,-18.9],mid[1],mid[0]);slope(COPPER,PLAIN,[-58.8,22.2,-3],[-44,22.2,-8.8],mid[1],mid[0]);k.using({ink:STONE,kind:RUBBLE},()=>{put([up(north[0],22.4),up(north[3],22.4),mid[0]],[-1,0,0]);put([up(north[1],22.4),up(north[2],22.4),mid[1]],[1,0,0])})
    const L=[[-55.2,2.4],[-41.8,-3.2],[-44.6,-9.4],[-58.5,-3.6]],F=face(L[0],L[1]);k.using({ink:'#c79b4e',kind:PLASTER},()=>k.solid(L,5,16.4,{under:false,openings:rows(F,[[13,[2.6,5.4,8.4,11.4],pane],[9.2,[2.6,8.4,11.4],pane],[8.05,[5.4],{...none,w:1.2,h:2.2,back:'door',deep:.3}]])}))
    slope(COPPER,PLAIN,[-55.4,16.2,3],[-41.4,16.2,-2.6],[-44.6,20,-9.4],[-58.7,20,-3.6]);loose('#6a8578',PLAIN,()=>{for(let i=1;i<20;i++){const t=i/20,p=(a,b)=>a.map((v,j)=>mix(v,b[j],t)+(j===1?.05:0));k.beam(p([-63,22.4,-14.2],[-47.4,22.4,-18.9]),p(...mid),.05,.08);k.beam(p([-58.8,22.2,-3],[-44,22.2,-8.8]),p(...mid),.05,.08);k.beam(p([-55.4,16.2,3],[-41.4,16.2,-2.6]),p([-58.7,20,-3.6],[-44.6,20,-9.4]),.05,.08)}})
    // The hall: a roof that falls to the west from a high wall with small windows.
    const H=[[-38.4,14],[-27.8,9.2],[-33.5,-13.5],[-44.5,-9]],E=face(H[1],H[2]),e=ports(E,[[17.6,[4,8.6,13.2,17.8],.9,1.2],[21,[6,11,16,20],.8,.9]]);k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(H,3,19.4,{under:false,openings:e.open.filter(o=>o[1]<19)});k.solid([H[1],H[2],E.at(E.long,-1),E.at(0,-1)],19.3,23.8,{under:false,openings:e.open.filter(o=>o[1]>19)});for(const [a,b,d] of [[H[0],H[1],[0,0,1]],[H[3],H[2],[0,0,-1]]])put([up(a,19.4),up(b,19.4),up(b,23.7)],d)});stones(E,12,23.6,{clear:e.clear})
    const r=[[-39.1,19.4,14.3],[-28.3,23.5,9.5],[-34,23.5,-13.6],[-45.1,19.4,-9.2]];slope('#4d4d49',SLATE,...r);loose('#3d3e3b',PLAIN,()=>{for(let i=1;i<24;i++){const t=i/24,p=(a,b)=>a.map((v,j)=>mix(v,b[j],t)+(j===1?.05:0));k.beam(p(r[0],r[3]),p(r[1],r[2]),.07,.1)}})
  })
  story(['Buildings along the great yard','Bauten am großen Hof'],['A long plastered building with chimneys and a small house with a hipped roof close the great yard towards the main castle.','Ein langer verputzter Bau mit Schornsteinen und ein kleines Haus mit Walmdach schließen den großen Hof zur Hauptburg ab.'],()=>{
    const R=[[-30.3,-1.9],[-6.3,-12.2],[-12,-26],[-32,-18.3]],f=face(R[0],R[1]),g=face(R[1],R[2]);k.using({ink:'#cdc6b6',kind:PLASTER},()=>k.solid(R,4,14.4,{under:false,openings:[...rows(f,[[11.6,[3,7,11,15,19,23],pane],[8.6,[7,15,23],{...pane,h:1.4}],[8.05,[3,11,19],{...none,w:1.3,h:2.2,back:'door',deep:.3}]]),...rows(g,[[11.6,[3,7],pane]])]}));k.using({ink:STONE,kind:RUBBLE},()=>{put([up(R[1],14.4),up(R[2],14.4),up(R[2],19.6)],[1,0,.3])})
    slope('#77736a',SLATE,[-30.6,14.2,-1.3],[-5.8,14.2,-11.8],[-11.8,19.8,-26.4],[-32.2,19.8,-18.6]);for(const [x,z] of [[-26,-8.6],[-24.4,-13],[-20.6,-10.6],[-17.6,-15.4],[-14.4,-13.8],[-12.6,-19.2],[-19.4,-19]])n.stack(x,z,24,13,16.2+(-(z+1.9)*.92-(x+30.3)*.4)*.35,{l:1.2,w:.9,ink:'#8d7a6c'})
    const S=[[-22.8,12.6],[-17.2,10.1],[-22.1,.1],[-28.1,2.9]],a=facesOf(S);k.using({ink:'#d3ccbd',kind:PLASTER},()=>k.solid(S,4,14.8,{under:false,openings:[...rows(a[0],[[12.2,[1.6,4.4],{...pane,h:1.3}],[9,[3],{...pane,h:1.4}]]),...rows(a[1],[[12.2,[2.4,5.6,8.8],{...pane,h:1.3}],[9.2,[2.4,8.8],{...pane,h:1.4}],[8.05,[5.6],{...none,w:1.2,h:2.2,back:'door',deep:.3}]])]}));k.using({ink:COPPER,kind:PLAIN},()=>k.roof(a[1].frame(a[1].long/2,-3.1),a[1].long,6.4,14.8,2.8,{over:.4,hip:3.1}))
  })

  /* ---- Walls of the great yard ---- */
  story(['Long wall on the north side','Lange Mauer an der Nordseite'],['The long wall between the middle and the east tower stands on the rock above the water, with a broad walk behind its parapet.','Die lange Mauer zwischen mittlerem und östlichem Turm steht auf dem Fels über dem Wasser, mit einem breiten Gang hinter der Brüstung.'],()=>{
    const B=[[-32,-18],[18,-37.4],[16.4,-42.7],[-33.8,-23]],N=face(B[2],B[3]),S=face(B[0],B[1]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(B,-1,22,{under:false}));stones(N,1,21.8,{many:2.3,big:1.1});stones(S,10,21.8,{many:1});wall([[16.4,-42.7],[-33.8,-23]],{top:23.5,thick:1.3,y0:21,low:21.6,back:1.2,own:[[0,[[22.35,[5,12,19,26,33,40,47],.7,.7]]]]})
    k.using({ink:'#c9c6bd',kind:PAVING,loose:true},()=>k.lid([S.at(.3,-.1),S.at(52.6,-.1),N.at(.5,-1.4),N.at(53,-1.4)],22.06));loose('#35322f',WOOD,()=>{for(let i=0;i<27;i++)k.beam(n.at(S,.6+i*1.98,22,-.2),n.at(S,.6+i*1.98,23.1,-.2),.09);block(S,.4,52.6,22.2,23.05,-.15,-.22)})
  })
  const G=grow([[25.1,16.8],[37.6,21.3],[56.1,8.9],[52.4,-.4],[48,-11.2],[34.9,-13.1],[30.2,-4]],-1.3)
  story(['East wall','Ostmauer'],['A thick wall with openings for guns, framed in brick, joins the east tower to the great bastion.','Eine dicke Mauer mit backsteingerahmten Geschützöffnungen verbindet den Ostturm mit der großen Bastion.'],()=>{
    const E=[[29.6,-3.7],[36,-12.5],[35.1,-28.1],[29.4,-37],[18,-37.4],[14.3,-32.4]];k.using({ink:STONE,kind:RUBBLE},()=>k.solid(E,-1,18.2,{under:false}));const f=wall([[35.6,-11],[35.1,-28.1],[29,-37.8]],{top:20.2,thick:1.6,y0:-1,low:2,many:2.3,own:[[0,[[18.7,[2.6,6.4,10.2,14],.8,.7],[12.4,[4.4,12],1.4,1.6]]],[1,[[18.7,[3,7.4],.8,.7],[12.4,[4.6],1.3,1.5]]]]})
    loose(RED,BRICK,()=>{for(let i=0;i<13;i++)block(f[0],2+i*1.15,2.6+i*1.15,15.4,16,.05)});loose(PORT,PLAIN,()=>{for(let i=0;i<13;i+=2)n.sheet(f[0],[[2.1+i*1.15,15.5],[2.5+i*1.15,15.5],[2.5+i*1.15,15.9],[2.1+i*1.15,15.9]],.08)});stones(face(E[5],E[0]),8.3,18,{many:1})
    k.using({ink:'#5f5a54',kind:PAVING,loose:true},()=>k.lid([[29.4,-4.2],[34.2,-12],[33.6,-27.8],[27.8,-36.6],[18,-37.2],[14.6,-32.4]],18.26))
  })
  story(['Great bastion','Große Bastion'],['The heavy bastion in the south-east, with leaning walls and rows of openings for guns under brick arches. Its platform lies open behind a parapet.','Die mächtige Bastion im Südosten mit schrägen Mauern und Reihen von Geschützöffnungen unter Backsteinbögen. Ihre Plattform liegt offen hinter einer Brüstung.'],()=>{
    const inner=grow(G,-3),f=bastion(G,-1,23,{out:1.3,inner,big:1.2,own:[[0,[[21.2,[3,7.6],1,.9],[11.6,[4,8.6],1.5,1.8],[1.2,[8.6],1.7,2.6]]],[1,[[21.2,[3.4,8,12.8,17],1,.9],[12,[5,12.4],1.6,1.6],[1.2,[4,9.4,15],1.7,1.9]]],[2,[[21.2,[4.4],1,.9]]],[3,[[21.2,[3,7],1,.9],[13,[5.4],1.5,1.7]]],[4,[[21.2,[4,8],1,.9]]]]})
    k.using({ink:'#857b6e',kind:EARTH},()=>k.lid(inner,20.6));f.forEach(g=>loose('#8d8372',PLAIN,()=>m.ledge(g,0,g.long,19.6,.28,.16)))
    const rail=grow(inner,-1.4);loose('#5a4c3f',WOOD,()=>rail.forEach((p,i)=>{const q=rail[(i+1)%rail.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),c=Math.ceil(l/2);for(const h of [.5,1.05])k.beam(up(p,20.6+h),up(q,20.6+h),.12);for(let j=0;j<c;j++)k.beam([mix(p[0],q[0],j/c),20.6,mix(p[1],q[1],j/c)],[mix(p[0],q[0],j/c),21.75,mix(p[1],q[1],j/c)],.14)}))
    k.using({ink:'#7b7268',kind:RUBBLE},()=>k.box({x:41,z:-1,ux:1,uz:0},2.4,2.4,20.5,22.2));k.using({ink:'#73503f',kind:SLATE},()=>k.roof({x:41,z:-1,ux:1,uz:0},2.4,2.4,22.2,1.2,{over:.4,hip:1.2}));loose('#4e6a5a',CLOTH,()=>{for(const [x,z,r] of [[43,7,1.6],[45,5.6,1.8],[46.6,4,1.4]])k.cone(x,z,r,r*.5,20.6,21.9,7)});loose('#8f9697',IRON,()=>k.cone(44.8,-3.4,.6,.6,20.6,22,10))
    // The broken wall that runs down from the bastion into the yard.
    const s=face([20.6,14.6],[30,-3.6]);k.using({ink:STONE,kind:RUBBLE},()=>k.plate(s.frame(s.long/2,-.9),[[-10.2,7],[10.2,7],[10.2,22.8],[6,21.4],[2,18.6],[-2,16.8],[-7,14.2],[-10.2,13]],[],1.8));stones(s,8,13,{many:1.4})
    // Doors, boards and a ladder at its foot.
    loose('#5d4634',WOOD,()=>{const g=f[1],o=1.25;for(let i=0;i<6;i++)k.beam(n.at(g,11.4+i*.35,.8,o+.6),n.at(g,11.4+i*.35,3.2,o+.15),.08);for(let i=0;i<5;i++)k.beam(n.at(g,11.3,1+i*.45,o+.58-i*.09),n.at(g,13.3,1+i*.45,o+.58-i*.09),.07)})
  })
  story(['South wall','Südmauer'],['Between the great bastion and the pointed bastion a wall with a terrace closes the yard towards the shore.','Zwischen der großen und der spitzen Bastion schließt eine Mauer mit einer Terrasse den Hof zum Ufer ab.'],()=>{
    const T=[[-9.5,27.8],[6.2,27.3],[15.3,26.6],[20,26.6],[24.8,17],[27,5.6],[16.5,6.8],[4.2,14],[-1.7,14.1],[-1.7,11],[-12,11.1],[-12,22]];k.using({ink:STONE,kind:RUBBLE},()=>k.solid(T,-1,10.6,{under:false}));stones(face(T[8],T[7]),8.2,10.4,{many:1});stones(face([-12,11.1],[-1.7,11]),8.2,10.4,{many:1})
    wall([[12.2,28.4],[20,27.2],[25,16.8]],{top:13.2,thick:1.7,own:[[0,[[11.3,[2.4,5.6],1,1],[4.4,[4.4],1.1,1.4]]],[1,[[11.3,[3.4,7],1,1],[1.4,[4],1.6,2.4]]]]})
    k.using({ink:BOARDS,kind:WOOD,loose:true},()=>k.lid([[-9,27],[6,26.6],[15,25.6],[19,25],[23,16.4],[25.6,7],[17,8],[4.8,15],[-2.6,15.4],[-2.8,12],[-11.4,12.2],[-11.4,22]],10.7))
    beams('#5a4c3f',[[-11.6,22,-11.6,11.6],[-11.6,11.6,-2.2,11.4],[-1.4,14.4,4.4,14.4],[4.4,14.4,16.6,7.2],[16.6,7.2,26,6.2]].flatMap(([a,b,c,d])=>[.55,1.1].map(h=>[[a,10.6+h,b],[c,10.6+h,d]])),.11)
  })

  /* ---- Bastions in the south and west ---- */
  story(['Pointed bastion','Spitze Bastion'],['The bastion that points into the lake, covered with a roof of grey boards that falls inwards.','Die Bastion, die spitz in den See vorspringt, unter einem nach innen geneigten Dach aus grauen Brettern.'],()=>{
    const P=grow([[-18.8,28.3],[-13.8,35.6],[1.9,49.6],[12.2,33.9],[15.3,27.2],[6.2,27.3],[-9.5,27.8]],-.8),I=[[5.5,29.2],[.6,36.6],[-8,29.9],[-9.5,28.6],[6.2,28.3]];bastion(P,-1.5,10.3,{out:.8,skip:[4,5,6],inner:I,own:[[1,[[8.7,[4,9.6,15.2],1,.9],[3.6,[8,15],1.4,1.5]]],[2,[[8.7,[3.6,9,14],1,.9],[3,[6,13],1.4,1.6]]],[0,[[8.7,[4],1,.9]]]]});wall(P.slice(0,5),{top:11.85,thick:.8,y0:10.2,low:10.2,back:0,cope:false});k.lid(I,8.2)
    const o=grow(P,.55),h=12,A=[-9.2,10.9,28.7],B=[.6,10.6,36.9],C=[5.9,10.9,28.6];for(const [i,j,a,b] of [[1,2,A,B],[2,3,B,C]])slope(BOARDS,WOOD,up(o[i],h),up(o[j],h),b,a);slope(BOARDS,WOOD,up(o[0],h),up(o[1],h),A);slope(BOARDS,WOOD,up(o[3],h),up(o[4],h),C);slope(BOARDS,WOOD,up(o[0],h),A,[-9,11.4,27.4])
    loose('#77716a',WOOD,()=>{for(const [i,j,a,b,c] of [[1,2,A,B,42],[2,3,B,C,36]])for(let q=0;q<=c;q++){const t=q/c,p=[mix(o[i][0],o[j][0],t),h+.06,mix(o[i][1],o[j][1],t)],r=a.map((v,e)=>mix(v,b[e],t)+(e===1?.06:0));k.beam(p,r,.07,.05)}for(let i=0;i<4;i++)k.beam(up(o[i],h-.12),up(o[i+1],h-.12),.24,.22)})
  })
  story(['Low wall and round turret','Niedrige Mauer und rundes Türmchen'],['A low wall with a round turret behind it runs between the two southern bastions, above a strip of grass by the water.','Eine niedrige Mauer mit einem runden Türmchen dahinter läuft zwischen den beiden südlichen Bastionen, über einem Grasstreifen am Wasser.'],()=>{
    wall([[-45,23.6],[-35.8,29],[-18.4,28.3]],{top:9.6,thick:3.6,own:[[0,[[7.6,[3,7],.8,.8]]],[1,[[7.6,[3,8,13],.8,.8],[2.4,[6],1,1.2]]]]});n.round(-27,16.6,5.2,2,10.4,[[180,[[7.4,{...hole,w:.8,h:.9}]]],[230,[[7.4,{...hole,w:.8,h:.9}]]],[140,[[7.4,{...hole,w:.8,h:.9}]]]],{n:28,ink:STONE})
    k.using({ink:MOSS,kind:EARTH},()=>k.cone(-27,16.6,2.8,2.6,10.3,10.5,14));for(let i=0;i<60;i++){const b=k.roll()*360,f=side(-27,16.6,5.25,b,2),y=6.6+k.roll()*3.4,a=.2+k.roll()*.3;loose(inks[i%9],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>[1+Math.cos(j*1.047)*a,y+Math.sin(j*1.047)*a*.6]),0))}
    for(const [x,z] of [[-27.6,16],[-26,17.6],[-28.4,14.6]])tree(x,z,{h:2.4,kind:'bush',y:10.2});loose(MOSS,LEAVES,()=>{const f=face([-35.8,29],[-18.4,28.3]);for(let i=0;i<26;i++){const u=1+k.roll()*2.4,y=5+k.roll()*4.6;k.cone(...f.at(u,.06),.32,.1,y,y+.4,5)}})
  })
  story(['South-western bastion','Südwestbastion'],['The bastion next to the bridge: a yard with a tree, a wooden walk along the parapet and gun openings close above the water.','Die Bastion nächst der Brücke: ein Hof mit einem Baum, ein hölzerner Gang entlang der Brüstung und Geschützöffnungen dicht über dem Wasser.'],()=>{
    const Q=grow([[-81.9,25.1],[-75.8,44.9],[-51.4,36.6],[-43.7,24.3],[-53.3,23],[-60.2,19.2],[-65.3,15.6],[-77.5,18.1]],-.7),walk=grow(Q,-1.4);bastion(Q,-1.5,10.1,{out:.8,inner:SWYARD,skip:[3,4,5,6],own:[[0,[[2.4,[5,10.6,16],1.5,1.5]]],[1,[[2,[4.4,10.4,16.8,22],1.7,1.7]]],[2,[[2.4,[4.6,9.8],1.5,1.6]]]]})
    wall([Q[7],Q[0],Q[1],Q[2],Q[3]],{top:11.6,thick:1.4,y0:10,low:10,back:1.4,own:[[0,[[10.5,[3.4],.9,.7]]],[1,[[10.5,[3,8,13,17.4],.9,.7]]],[2,[[10.5,[3,8,13,18,22],.9,.7]]],[3,[[10.5,[3,8],.9,.7]]]]})
    k.using({ink:'#6f665c',kind:WOOD,loose:true},()=>k.lid(walk,10.16,[SWYARD]));const Y=[...SWYARD].reverse(),f=facesOf(Y);loose('#8c6050',BRICK,()=>f.forEach(g=>block(g,.1,g.long-.1,5.4,10,.12)))
    beams('#4f4238',SWYARD.flatMap((p,i)=>{const q=SWYARD[(i+1)%6];return [.55,1.1].map(h=>[up(p,10.1+h),up(q,10.1+h)])}),.13);tree(-64.6,25.6,{h:15,y:5.4,ink:'#7c8f3c'});for(const g of facesOf(Q).slice(0,3))loose('#8d8372',PLAIN,()=>m.ledge(g,0,g.long,8.2,.24,.14))
    // Struts of iron on the front, and piles before it.
    const s=face(Q[1],Q[2]);loose('#3a3836',IRON,()=>{for(const u of [5,12,18.6])k.beam(n.at(s,u,7.4,.2),n.at(s,u+1.2,5.2,1.6),.1)});loose('#6b6257',WOOD,()=>{for(let i=0;i<34;i++){const [x,z]=s.at(i*.76,2.2);k.cone(x,z,.14,.12,-1.6,.7+k.roll()*.3,5)}k.beam(n.at(s,0,.5,2.2),n.at(s,25.6,.5,2.2),.16)})
  })
  story(['Western outwork','Westliches Vorwerk'],['The low outwork takes in the bridge from the town. Behind its wall the way climbs to the main castle.','Das niedrige Vorwerk nimmt die Brücke von der Stadt auf. Hinter seiner Mauer steigt der Weg zur Hauptburg an.'],()=>{
    wall([[-76.6,-10.4],[-96.3,-12],[-99.7,-3.4],[-92.9,2.9],[-89.2,1],[-86.9,7.4],[-77.2,18.4]],{top:7.6,thick:2.2,own:[[0,[[5.6,[5,11,16],1,.9]]],[1,[[5.6,[4.6],1,.9],[1.6,[4.6],1.3,1.4]]],[2,[[5.6,[4.6],1,.9]]],[4,[[.9,[4],2,3]]],[5,[[5.6,[5,10],1,.9]]]]})
    k.using({ink:'#7d776e',kind:PAVING,loose:true},()=>k.lid([[-76,15.6],[-66,14.4],[-60.6,18],[-54,21.8],[-46,20.6],[-42,17.4],[-53,13],[-60,6.6],[-67,-1.4],[-74,-1],[-78,6]],7.06));k.using({ink:'#7d776e',kind:RUBBLE},()=>k.solid([[-76,15.6],[-66,14.4],[-60.6,18],[-54,21.8],[-46,20.6],[-42,17.4],[-53,13],[-60,6.6],[-67,-1.4],[-74,-1],[-78,6]],3,7,{under:false}))
    // Steps and a wooden ramp.
    k.using({ink:'#6a5a4a',kind:WOOD},()=>{const g=face([-79.6,9.4],[-77.4,4.8]);for(let i=0;i<8;i++)block(g,.2,4.6,4,7-i*.3,.4+i*.42,-.1)});beams('#4f4238',[[[-74,8.1,-.6],[-78,8.1,6]],[[-78,8.1,6],[-76.2,8.1,15]],[[-66,8.1,14.2],[-54,8.1,21.4]]],.13);for(const [x,z] of [[-84,-6],[-80,11]])tree(x,z,{h:1.8,kind:'bush'})
  })
  story(['North-eastern outwork','Nordöstliches Vorwerk'],['A low outer wall encloses a yard on the eastern tip of the island. Trees grow behind it and an arch opens to the water.','Eine niedrige Außenmauer umschließt einen Hof an der Ostspitze der Insel. Dahinter wachsen Bäume, und ein Bogen öffnet sich zum Wasser.'],()=>{
    wall([[53,-.6],[68.9,-6.8],[65.8,-21.2],[58.6,-21.1],[45,-48],[30,-47]],{top:7.2,thick:2.1,own:[[0,[[-.4,[4],2.4,3],[5.3,[9,13],.9,.8]]],[1,[[5.3,[4,10],.9,.8]]],[3,[[5.3,[5,11,17,23],.9,.8]]],[4,[[-.4,[5.6],2.4,2.6],[5.3,[10.4],.9,.8]]]]})
    loose(MOSS,LEAVES,()=>{for(const [a,b] of [[[65.8,-21.2],[58.6,-21.1]],[[58.6,-21.1],[45,-48]],[[45,-48],[31,-47]]]){const f=face(a,b);for(let i=0;i<f.long*1.2;i++)k.cone(...f.at(k.roll()*f.long,-k.roll()*2),.4,.12,7.2,7.55,5)}});for(const [x,z,h] of [[40,-33,13],[45,-27,11],[38.6,-39,12],[44,-37,9]])tree(x,z,{h,y:1.8,ink:'#76843f'})
    // Grey stores tent.
    const q=face([39,-22],[50,-13]),e=face([51.4,-12.4],[61.6,-15.6]);for(const [f,l] of [[q,14],[e,10]])k.using({ink:'#8f979d',kind:CLOTH,loose:true},()=>k.roof(f.frame(l/2,0),l,4.4,4.4,1.5,{over:.1,gable:{ink:'#8f979d',kind:CLOTH}}));loose('#a4abb0',CLOTH,()=>{for(const [f,l] of [[q,14],[e,10]])k.box(f.frame(l/2,0),l,4.3,1.9,4.4)})
  })

  /* ---- The yard and the roof of the opera ---- */
  story(['Great yard with the opera','Großer Hof mit der Oper'],['The opera festival of Savonlinna plays in the great yard, since 1967. A roof of white cloth on masts covers stage and seats.','Im großen Hof spielen die Opernfestspiele von Savonlinna, seit 1967. Ein Dach aus weißem Tuch an Masten deckt Bühne und Plätze.'],()=>{
    k.using({ink:'#8f897e',kind:PAVING},()=>k.lid([[-30,-2],[-6,-12.4],[-11,-22],[14.3,-32.8],[30,-3.7],[27,6],[16.5,7],[4.2,14.2],[-12,14],[-13,23],[-33,23.6],[-22,13],[-17,10],[-22,0]],8.1))
    const c=[[-10.6,-22.4],[15.6,-34.4],[29.4,-5],[-12.6,22]],e=[[-17.6,-8.6],[24.6,8.4]],peaks=[];for(const u of [.14,.38,.62,.86])for(const v of [.2,.5,.8])peaks.push([u,v]);
    // Corners: north-west, north-east, south-east, south-west; the middle of the west and the east side bulge out a little.
    const at=(u,v)=>{const w=(a,b,d,t)=>a.map((x,i)=>(1-t)*(1-t)*x+2*t*(1-t)*(2*b[i]-(a[i]+d[i])/2)+t*t*d[i]),W=w(c[0],[-15.6,-4],c[3],v),E=w(c[1],[25.4,-17],[22,7],v),x=mix(W[0],E[0],u),z=mix(W[1],E[1],u),r=Math.min(u,1-u,v,1-v);let y=15.2+3*Math.sqrt(Math.min(1,r*4))+.5*Math.sin(u*6.28*4)*Math.min(1,r*6);for(const [a,b] of peaks){const d=Math.hypot((u-a)*36,(v-b)*34);y+=3.1*Math.exp(-d/2.1)}return [x,y,z]}
    const U=44,V=36;loose('#e9ebec',CLOTH,()=>{for(let i=0;i<U;i++)for(let j=0;j<V;j++){const p=[at(i/U,j/V),at((i+1)/U,j/V),at((i+1)/U,(j+1)/V),at(i/U,(j+1)/V)];for(const t of [[p[0],p[3],p[2]],[p[0],p[2],p[1]]]){k.polygon(t)}}for(let i=0;i<U;i+=2)for(let j=0;j<V;j+=2)k.quad(at(i/U,j/V),at((i+2)/U,j/V),at((i+2)/U,(j+2)/V),at(i/U,(j+2)/V))})
    loose('#4d5254',IRON,()=>{for(const [u,v] of peaks){const p=at(u,v);k.cone(p[0],p[2],.16,.1,8,p[1]+1.3,6)}for(let i=0;i<=8;i++)for(const v of [0,1]){const p=at(i/8,v);k.cone(p[0],p[2],.09,.09,8,p[1],5)}for(let i=1;i<8;i++)for(const u of [0,1]){const p=at(u,i/8);k.cone(p[0],p[2],.09,.09,8,p[1],5)}for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=at(...peaks[i*3+j]),b=at(...peaks[i*3+j+1]);k.beam([a[0],a[1]+1.1,a[2]],[b[0],b[1]+1.1,b[2]],.05)}})
    // Seats and stage.
    loose('#5b3f38',WOOD,()=>{for(let i=0;i<14;i++){const h=8.1+i*.3,a=[-9+i*.9,h,-15+i*-.7],b=[-6+i*.9,h,13.4-i*.9];k.beam(a,b,.7,.5)}});loose('#4c443c',WOOD,()=>k.solid([[14,5],[23,3],[24,-6],[13,-24],[8,-20]],8,9.3))
  })
  k.using({ink:'#7e776c',kind:PAVING,loose:true},()=>k.lid([[-51,8.6],[-41,12.4],[-43.6,-2],[-54,2.6]],8.08))

  /* ---- Rock, shore, bridge ---- */
  story(['Rock on the north side','Fels an der Nordseite'],['On the north side the bare rock of the island shows between moss and grass.','An der Nordseite tritt der nackte Fels der Insel zwischen Moos und Gras hervor.'],()=>{
    for(let i=0;i<150;i++){const x=-94+k.roll()*108,z=-14-(x+94)*.285-4+k.roll()*11;if(!within(ISLE,x,z)||within(CASTLE,x,z))continue;const y=ground(x,z),r=.9+k.roll()*2.1,a=k.roll()*6;loose(['#97938a','#a39d92','#8a867c','#9f9888'][i%4],PLAIN,()=>k.solid(Array.from({length:6},(_,j)=>{const e=a-j*1.047,q=r*(.6+k.roll()*.35);return [x+Math.cos(e)*q,z+Math.sin(e)*q]}),y-1.6,y+.05+k.roll()*r*.22,{out:r*.6,under:false}))}
    for(let i=0;i<130;i++){const x=-88+k.roll()*98,z=-13-(x+94)*.285-3+k.roll()*8;if(within(ISLE,x,z)&&!within(CASTLE,x,z))tree(x,z,{h:.9+k.roll()*1.3,kind:'bush',ink:['#71803f','#5f7339','#83883f'][i%3]})}
    // Stones along the water.
    loose('#8a867d',PLAIN,()=>ISLE.forEach((p,i)=>{const q=ISLE[(i+1)%ISLE.length],c=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.5);for(let j=0;j<c;j++){const t=(j+k.roll())/c,s=.35+k.roll()*.6;k.cone(mix(p[0],q[0],t)+(k.roll()-.5),mix(p[1],q[1],t)+(k.roll()-.5),s,s*.4,-.5,.25+k.roll()*.4,5,{under:false})}}))
  })
  story(['Landing place','Anlegestelle'],['Boats and barges with stage sets land on the south-eastern shore, below the great bastion.','Boote und Lastkähne mit Bühnenbildern legen am südöstlichen Ufer unter der großen Bastion an.'],()=>{
    k.using({ink:'#a59c8c',kind:EARTH,loose:true},()=>k.lid([[13,34],[20.4,28],[26.6,19],[38,23.4],[56,11],[60,12],[48,22],[24,31]],1.42));const D=[[50,19.5],[54,26.5],[67,18],[62.5,12]];k.using({ink:'#a39a8a',kind:WOOD},()=>k.solid(D,.75,1.15));loose('#544a40',WOOD,()=>{for(const p of D)k.cone(...p,.2,.2,-2,1.9,6);D.forEach((p,i)=>{if(i<2)k.beam(up(p,2),up(D[i+1],2),.1)})})
    loose('#4a7a5c',PLAIN,()=>{const f=face([15.6,34.6],[24.8,52]);k.solid([f.at(0,2.4),f.at(18,2.4),f.at(19.6,0),f.at(18,-2.4),f.at(0,-2.4)],-.6,1.1);k.using({ink:'#8a7b69',kind:WOOD},()=>k.box(f.frame(8.5),16,4.2,1.1,1.25));k.using({ink:'#e8e8e4'},()=>k.box(f.frame(16.4),2.8,3.4,1.1,3.7));k.using({ink:'#7d9a80'},()=>k.box(f.frame(16.4),3.2,3.8,3.7,3.9));k.using({ink:'#49695a',kind:CLOTH},()=>{for(const u of [7,9.4,11.4])k.cone(...f.at(u,(u%2)-.6),1.9,.9,1.2,2.8,7)});loose('#e8e8e4',PLAIN,()=>{for(const s of [-2.35,2.35])k.beam(n.at(f,0,1.7,s),n.at(f,15,1.7,s),.12)})})
    k.using({ink:'#3a322d',kind:WOOD},()=>{for(const [x,z,l] of [[24.6,24.4,5.4],[28,22.8,4.6],[31,23.6,4]])k.box({x,z,ux:.45,uz:.89},l,2.6,1,3.9)});loose('#47685a',CLOTH,()=>{for(const [x,z,r] of [[57,4,1.8],[58.6,6.2,2],[57.6,8.6,1.6]])k.cone(x,z,r,r*.5,1.1,2.9,7)})
    k.using({ink:'#a3a7a5',kind:PLASTER},()=>k.box({x:-48.4,z:33,ux:.95,uz:-.3},7,5.4,.6,3.9));k.using({ink:'#8f9492',kind:SLATE},()=>k.roof({x:-48.4,z:33,ux:.95,uz:-.3},7,5.4,3.9,.9,{over:.2,gable:{ink:'#a3a7a5',kind:PLASTER}}));k.using({ink:'#7c8b62',kind:PLASTER},()=>k.box({x:-37,z:31.4,ux:.95,uz:.3},4.2,2.2,.8,3.1))
  })
  story(['Bridge of pontoons','Pontonbrücke'],['A floating bridge leads from the park on the western bank to the castle. In summer small boats lie along it.','Eine schwimmende Brücke führt vom Park am Westufer zur Burg. Im Sommer liegen kleine Boote daran.'],()=>{
    const path=[[-148,-34.5],[-123,-11],[-94.6,14.6],[-87.4,6]];for(let i=0;i<3;i++){const f=face(path[i],path[i+1]);k.using({ink:'#9c9282',kind:WOOD},()=>k.box(f.frame(f.long/2),f.long+(i<2?1:0),3,.55,.85));loose('#6b7072',PLAIN,()=>{for(let u=2;u<f.long;u+=5)k.box(f.frame(u),2.4,3.6,-.5,.55)});loose('#6d675e',IRON,()=>{for(const s of [-1.45,1.45]){k.beam(n.at(f,0,1.85,s),n.at(f,f.long,1.85,s),.08);for(let u=.5;u<f.long;u+=2.5)k.beam(n.at(f,u,.8,s),n.at(f,u,1.85,s),.08)}})
      if(i<2)for(let j=0;j<8;j++)for(const s of i?[-1,1]:[1]){const u=3+j*4.3;if(u>f.long-4||k.roll()<.2)continue;const p=(l,w)=>f.at(u+w,s*(2+l));const r=[p(0,-.85),p(0,.85),p(3.2,.8),p(4.7,0),p(3.2,-.8)];loose(['#dfe2e2','#c8ced2','#7f97ab','#e9e6dc'][j%4],PLAIN,()=>k.solid(r,-.2,.65));loose('#4d5357',PLAIN,()=>k.lid(grow(r,-.22),.67))}}
    for(let i=0;i<7;i++){const t=k.roll();person(mix(-123,-94.6,t),mix(-11,14.6,t),k.roll()*360,{y:.85,coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'][i%5]})}
  })
  story(['Railway bridge','Eisenbahnbrücke'],['The railway crosses the strait of Kyrönsalmi north of the castle on a bridge of steel.','Nördlich der Burg überquert die Eisenbahn die Enge Kyrönsalmi auf einer Stahlbrücke.'],()=>{
    const f=face([16,-354],[188,-249]),L=112,y=9.6;loose('#a5abad',IRON,()=>{for(const s of [-2.6,2.6]){let q=null;for(let i=0;i<=14;i++){const u=i*L/14,h=y+5+9*Math.sin(Math.PI*i/14),a=n.at(f,u,y,s),b=n.at(f,u,h,s);k.beam(a,b,.4);if(q){k.beam(q[1],b,.7);k.beam(i%2?q[0]:q[1],i%2?b:a,.35)}q=[a,b];if(s>0&&i%2===0)k.beam(b,n.at(f,u,h,-s),.3)}k.beam(n.at(f,0,y,s),n.at(f,L,y,s),.9)}k.beam(n.at(f,L,y-.4,0),n.at(f,f.long,y-.4,0),4,1.8);k.beam(n.at(f,0,y,0),n.at(f,L,y,0),4.4,.4)})
    k.using({ink:'#8d877c',kind:RUBBLE},()=>{for(const u of [0,L,L+22,L+44,f.long])k.box(f.frame(u),3.4,8,-3,y-1)})
  })

  /* ---- Life, trees and town ---- */
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<16;i++){const [x,z,y]=i<5?[-24+k.roll()*8,-4.6-k.roll()*3+13,8.15]:i<10?[28+k.roll()*26,0,1.45]:[-74+k.roll()*10,4+k.roll()*8,7.1];person(x,i>4&&i<10?33-(x-13)*.42:z,k.roll()*360,{coat:coats[i%5],y})}
  for(const [x,z,h] of [[-150,-58,11],[-164,-70,12],[-182,-66,13],[-186,-40,12],[-174,-28,11],[-160,-44,10],[-188,-8,12],[-204,8,11],[-196,24,9],[-212,26,10],[-136,-70,9],[-178,-84,11]])tree(x,z,{h})
  const taken=town.houses.map(h=>h.rings[0][0]),wood=(c,box,h0,h1)=>{for(let i=0;i<c;i++){const x=box[0]+k.roll()*(box[2]-box[0]),z=box[1]+k.roll()*(box[3]-box[1]);if(within(LAKE,x,z)||far(LAKE,x,z)<3||taken.some(([a,b])=>Math.hypot(a-x,b-z)<16))continue;tree(x,z,{h:mix(h0,h1,k.roll()),kind:k.roll()<.55?'spruce':'crown',ink:['#3f5735','#4a6239','#587043','#38502f'][i%4]})}}
  wood(620,[72,-262,415,14],10,19);wood(330,[48,76,415,222],9,17);wood(420,[-410,-410,-70,60],7,14);wood(60,[-400,20,-258,116],8,13);wood(70,[205,370,415,418],9,16)
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:0,clear:(x,z)=>Math.abs(x)<EDGE&&Math.abs(z)<EDGE&&(within(LAKE,x,z)||far(LAKE,x,z)<5)||ground(x,z)<.4,tree,roofs:[['#7c4f42',TILES],['#4a4a4f',SLATE],['#6d6a66',SLATE],['#8a5a4a',TILES]]})
}

export const castle={
  id:'olavinlinna',name:['Olavinlinna','Olavinlinna'],place:['Finland','Finnland'],spot:[28.9013,61.8639],zero:72,dem:'olavinlinna',usual:2025,seed:83,reach:210,sea:{y:0,ink:'#2f4048'},
  soil:{uGrass:'#728a45',uDry:'#848c50',uSoil:'#7d7660',uRock:'#85817a',uTree:'#42592f'},sun:[215,36],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The border castle begun in 1475 with its bastions, in summer under the white roof of the opera festival.','Die 1475 begonnene Grenzburg mit ihren Bastionen, im Sommer unter dem weißen Dach der Opernfestspiele.']]],
  home:[[-12,9,2],188,20,185],cover:[[-12,14,0],200,13,150],mini:{view:[[-14,0,0],195,30,190],foot:-2},
  sights:[
    [['South front','Südfront'],[-14,10,14],182,8,120],[['From the bridge','Von der Brücke'],[-72,16,0],240,7,80],[['Great bastion','Große Bastion'],[42,10,4],140,14,80],[['Roof of the opera','Dach der Oper'],[6,16,-6],160,40,85],
    [['Main castle','Hauptburg'],[-44,18,0],196,34,75],[['Rock and long wall','Fels und lange Mauer'],[-28,14,-26],12,14,105],[['East tower and outwork','Ostturm und Vorwerk'],[36,14,-32],60,16,85],[['Castle in the lake','Burg im See'],[-20,0,-10],195,26,380]
  ],
  cuts:[],
  story:[
    ['Erik Axelsson Tott began the castle in 1475 on an island in the waters of Lake Saimaa. The Russians saw the building as a breach of the peace of Nöteborg, and a short war followed in 1495 and 1496.','Erik Axelsson Tott begann die Burg 1475 auf einer Insel im Saimaa-Seengebiet. Die Russen sahen in dem Bau einen Bruch des Friedens von Nöteborg, und 1495 und 1496 kam es zu einem kurzen Krieg.'],
    ['After the peace of Åbo in 1743 it gained new importance as a Russian border fortress against Sweden. The castle is unusually well preserved. It was restored in 1868 and 1869 after a fire, and again from 1959 to 1975.','Nach dem Frieden von Åbo 1743 erhielt sie als russische Grenzfestung gegen Schweden neue Bedeutung. Die Burg ist ungewöhnlich gut erhalten. Sie wurde 1868 und 1869 nach einem Brand und erneut von 1959 bis 1975 restauriert.'],
    ['The name comes from Saint Olaf. The town of Savonlinna grew up in the shelter of the castle. Since 1967 its opera festival has been held in the yard.','Der Name geht auf den heiligen Olaf zurück. Die Stadt Savonlinna wuchs im Schutz der Burg heran. Seit 1967 finden ihre Opernfestspiele im Hof statt.']
  ],
  themes:[],
  sources:[['lex.dk: Olofsborg','https://lex.dk/Olofsborg'],['lex.dk: Savonlinna','https://lex.dk/Savonlinna'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, yards and shores follow the outlines in OpenStreetMap. Heights, roofs and openings were read from aerial photographs of 2025, whose cameras were fitted to the plan. Expected error of the heights: about one to two metres. Rooms inside, the seats below the white roof and the levels of the yards are simplified. The town follows the map, its fronts are simplified.','Burg, Höfe und Ufer folgen den Umrissen in OpenStreetMap. Höhen, Dächer und Öffnungen wurden aus Luftbildern von 2025 abgelesen, deren Kameras an den Plan angepasst wurden. Erwarteter Fehler der Höhen: etwa ein bis zwei Meter. Innenräume, die Plätze unter dem weißen Dach und die Höhen der Höfe sind vereinfacht. Die Stadt folgt der Karte, ihre Fassaden sind vereinfacht.'],
  land,build
}
