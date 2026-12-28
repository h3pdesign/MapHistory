import {lids} from './town.js'
import {arc,area,at,BRICK,DARK,FACADE,frame,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,TILES,within,WOOD} from './kit.js'
import {lakes} from './nordic.js'

// The fortress town of Nyborg about 1760, in metres around the castle. Moats and lanes follow OpenStreetMap, where they are the same as on the town
// map of 1899 (Trap Danmark). The south front, the ravelin, the shore, all heights and the single houses are reconstructed.
export const FORTRESS=1760,LAST=1869
const WATER=-2.4,BED=-5,HIGH=5.2,STEP=9,TREES=['#56693a','#667a42','#4c6234']
/* The foot of the works at the water, from the King's Bastion in the south-west round the north to the harbour, against the clock on the map. */
const BANK=[[-86,224],[-89,175],[-84,92],[-69,57],[-84,-7],[-106,-87],[-140,-95],[-218,-246],[-80,-246],[-61,-230],[1,-245],[11,-270],[146,-347],[180,-200],[163,-190],[160,-150],[192,-127],[249,-119],[293,-112],[353,-94],[392,-90],[404,-78],[441,-77],[465,-34],[501,7],[522,20],[535,63],[600,124],[653,148],[698,166],[709,183],[687,212],[689,227],[665,247],[649,296],[626,310],[588,308],[549,303],[397,290],[330,284],[200,268],[140,254],[36,226],[22,250]]
/* How far the main rampart stands back: the west and the bastions have a lower work before it. */
const BACK=BANK.map((_,i)=>i<13||i===BANK.length-1?15:3)
/* The inner edge of the rampart walk. */
const EDGE=[[48,203],[20,168],[-33,62],[-48,-8],[-70,-85],[-58,-196],[14,-212],[84,-206],[118,-188],[133,-150],[144,-130],[183,-105],[249,-99],[292,-92],[350,-74],[398,-58],[430,-57],[448,-24],[486,21],[506,36],[518,74],[588,142],[645,167],[674,185],[661,207],[661,222],[641,237],[626,284],[590,284],[549,280],[398,267],[330,264],[204,247],[144,233]]
/* The outer bank of the moat. */
const FAR=[[-133,171],[-128,234],[-102,252],[14,276],[48,254],[138,276],[203,290],[300,305],[393,310],[542,322],[587,326],[645,333],[658,321],[672,304],[690,243],[697,228],[718,207],[725,180],[712,148],[627,106],[555,52],[521,4],[498,-39],[461,-88],[442,-103],[392,-106],[362,-110],[324,-127],[262,-150],[337,-216],[232,-252],[196,-272],[168,-318],[155,-344],[137,-366],[124,-364],[39,-315],[-2,-286],[-24,-259],[-37,-254],[-112,-262],[-223,-264],[-240,-256],[-252,-239],[-254,-210],[-188,-98],[-157,-32],[-142,5],[-135,36]]
const RAVELIN=[[226,-160],[213,-236],[306,-212]]
const LADEGAARD=[[-226,-70],[-229,-87],[-280,-199],[-292,-213],[-311,-222],[-354,-226],[-377,-221],[-397,-207],[-397,-189],[-381,-161],[-349,-135],[-318,-128],[-286,-107],[-248,-68]]
const CASTLE=[[-50,-10],[-31,-111],[-19,-118],[36,-114],[49,-108],[87,-75],[98,-74],[146,-42],[147,-11],[144,18],[115,99],[108,108],[88,110],[70,100],[42,78],[30,60],[-10,50]]
/* Land up to this line, then the fjord. */
const SHORE=[[-900,900],[-420,760],[-130,640],[-60,540],[20,410],[110,356],[230,332],[320,322],[380,324],[450,352],[560,392],[640,470],[676,600],[800,780],[1200,1000]]
const ROADS=[
  [7,'45,86 80,112 119,119 127,93 148,23 155,-13'],[8,'101,-164 108,-89 123,-40 135,-29 155,-13'],[7,'155,-13 212,30 304,45 396,54 477,65 488,73'],[6,'127,93 217,81 256,90 285,91 314,93 374,101 385,106'],
  [7,'119,119 215,129 360,148 385,106 420,116 483,144'],[7,'212,30 213,64 217,81 215,129 204,203'],[6,'342,48 350,-19'],[6,'304,45 301,92'],[5,'340,96 332,143'],[8,'385,106 396,54 404,14 400,-3'],[8,'360,148 354,190 347,248 343,300'],
  [6,'488,73 483,144 481,161 476,172 468,180 444,192 414,199 354,205'],[6,'481,161 591,218 570,263'],[6,'38,150 204,203 347,248 570,263'],[6,'591,218 636,200 494,63 435,7 400,-3 350,-19 276,-40 235,-63 206,-70 108,-89'],[5,'101,-164 92,-166 3,-155 -25,-139 -30,-130 -44,-118'],[5,'45,86 37,103 38,150']
].map(([w,line])=>[w,line.split(' ').map(p=>p.split(',').map(Number))])
const SQUARE=[[158,-22],[228,-22],[222,26],[212,28]],YARD=[[368,112],[424,122],[476,146],[470,166],[440,184],[366,170]]
const toLine=([ax,az],[bx,bz],x,z)=>{const ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));return Math.hypot(ax+ex*t-x,az+ez*t-z)}
const near=(line,x,z,open)=>{let d=1e9;for(let i=open?1:0;i<line.length;i++)d=Math.min(d,toLine(line.at(i-1),line[i],x,z));return d}
const smooth=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t)}
/** A ring moved into itself by d, or by its own distance at each corner. */
export const inside=(ring,d)=>{const turn=area(ring)>0?1:-1;return ring.map((p,i)=>{
  const a=ring.at(i-1),b=ring[(i+1)%ring.length],n=([x,z],[u,v])=>{const l=Math.hypot(u-x,v-z);return [-(v-z)/l*turn,(u-x)/l*turn]},[e,f]=[n(a,p),n(p,b)],s=(Array.isArray(d)?d[i]:d)/Math.max(.5,1+e[0]*f[0]+e[1]*f[1])
  return [p[0]+(e[0]+f[0])*s,p[1]+(e[1]+f[1])*s]
})}
const sea=[...SHORE,[1200,3000],[-900,3000]]
const still=lakes([LADEGAARD],{water:WATER,deep:2,bank:8})
/** The land before the works were razed. The moats are cut wide: the works drawn below cover the edges of the coarse grid. castle(x,z): the ground around the castle. */
export function fortressLand(x,z,natural,castle){
  if(within(BANK,x,z))return near(BANK,x,z)<13?BED:castle
  if(within(sea,x,z)||z>900)return WATER-.1-Math.min(2.5,near(SHORE,x,z,true)*.08)
  if(within(RAVELIN,x,z))return near(RAVELIN,x,z)<8?BED:.6
  if(within(FAR,x,z))return BED
  const gap=near(FAR,x,z);if(gap<14)return BED
  const y=.3+(Math.max(.2,Math.min(6,natural))-.3)*smooth((gap-30)/90)
  return still(x,z,Math.min(y,WATER+.3+near(SHORE,x,z,true)*.09))
}

export function drawFortress(k,ground,{person,tree,boat,cart,banner,horse},n){
  const lid=lids(k),story=(name,text,draw)=>k.using({item:{name,text}},draw),loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),chance=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
  /** Slopes between rings: list of [ring, height]. The ground lies to the left of the way round. */
  const slopes=(list,shut=true)=>{for(let j=1;j<list.length;j++){const [a,y]=list[j-1],[b,v]=list[j];for(let i=shut?0:1;i<a.length;i++){const h=(i||a.length)-1,q=[[a[h][0],y,a[h][1]],[a[i][0],y,a[i][1]],[b[i][0],v,b[i][1]],[b[h][0],v,b[h][1]]],up=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2])+(q[2][2]-q[0][2])*(q[3][0]-q[0][0])-(q[2][0]-q[0][0])*(q[3][2]-q[0][2]);k.quad(...up>0?q:q.reverse())}}}
  const GRASS='#7f944c',TURF='#8a9c55',FLAT='#7d8f50',WALK='#a89b78'
  const put=(ring,h)=>lid([area(ring)>0?ring:[...ring].reverse()],h)

  /* ---- Ramparts and moats ---- */
  story(['Main rampart','Hauptwall'],['Banks of earth and turf ran round the whole town. The Dutch engineer Henrik Ruse planned them in 1661, work stopped for want of money in 1667 and went on from 1722. The fortress was given up in 1869 and most of the ramparts were levelled.','Wälle aus Erde und Rasen umgaben die ganze Stadt. Der Niederländer Henrik Ruse plante sie 1661, 1667 ruhte die Arbeit aus Geldmangel, ab 1722 ging sie weiter. 1869 wurde die Festung aufgegeben, und die meisten Wälle wurden abgetragen.'],()=>{
    const foot=inside(BANK,BACK),up=d=>inside(foot,d),brow=up(12.6)
    loose(GRASS,LEAVES,()=>slopes([[foot,-.6],[up(8),6.7]]));loose(TURF,LEAVES,()=>slopes([[up(8),6.7],[up(11),6.4],[brow,HIGH]]))
    loose(FLAT,PLASTER,()=>lid([up(16),EDGE],HIGH));loose(WALK,PLASTER,()=>slopes([[brow,HIGH],[up(16),HIGH]]))
    loose(GRASS,LEAVES,()=>slopes([[EDGE,HIGH],[inside(EDGE,STEP),-1.4]]))
  })
  story(['Lower rampart','Niederwall'],['A low bank before the main one, called fausse-braye. Soldiers behind it could fire across the water at the height of the attackers.','Ein niedriger Wall vor dem Hauptwall, Fausse-Braye genannt. Von dort schossen Soldaten in Höhe der Angreifer über das Wasser.'],()=>{
    const f=inside(BANK,[...BANK.map(()=>0)]),deep=inside(BANK,-3),up=d=>inside(f,BANK.map((_,i)=>BACK[i]>3?d:d*.2)),ink=GRASS
    loose(ink,LEAVES,()=>slopes([[deep,BED+.6],[f,WATER+.5],[up(5),1.9],[up(7),1.8]]));loose(WALK,PLASTER,()=>slopes([[up(7),1.8],[up(7.8),.4],[up(17),.4]]))
  })
  story(['Moat and covered way','Graben und gedeckter Weg'],['The moats still lie in the town today, all but the southern one. On the far bank a path ran behind a low breast of earth.','Die Gräben liegen bis auf den südlichen noch heute in der Stadt. Am äußeren Ufer verlief ein Weg hinter einer niedrigen Brustwehr aus Erde.'],()=>{
    const up=d=>inside(FAR,-d),edge=up(7.4),brow=up(24),end=up(30)
    loose(GRASS,LEAVES,()=>slopes([[inside(FAR,3),BED+.6],[FAR,WATER+.4],[up(2.6),-.2]]));loose(WALK,PLASTER,()=>slopes([[up(2.6),-.2],[up(6.5),-.2]]));loose(TURF,LEAVES,()=>slopes([[up(6.5),-.2],[edge,1.1]]))
    // The glacis, which falls gently to the fields and hides the edge of the coarse grid.
    loose(FLAT,PLASTER,()=>edge.forEach((a,i)=>{const h=(i||edge.length)-1,b=edge[h],y=(p,d)=>[p[0],Math.max(WATER-.5,ground(...p))+d,p[1]];for(const q of [[[b[0],1.1,b[1]],[a[0],1.1,a[1]],y(brow[i],.12),y(brow[h],.12)],[y(brow[h],.12),y(brow[i],.12),y(end[i],-.7),y(end[h],-.7)]])k.quad(...(q[1][2]-q[0][2])*(q[2][0]-q[0][0])>(q[1][0]-q[0][0])*(q[2][2]-q[0][2])?q:q.reverse())}))
  })
  story(['Ravelin','Ravelin'],['A small island work covered the gate. The road crossed it with a bend, so that no gun outside could fire straight at the gate. Traces of it are left in the cemetery.','Ein kleines Inselwerk deckte das Tor. Die Straße führte mit einem Knick hindurch, damit kein Geschütz von außen gerade auf das Tor schießen konnte. Spuren davon liegen im Friedhof.'],()=>{
    const r=RAVELIN,up=d=>inside(r,d);loose(GRASS,LEAVES,()=>slopes([[inside(r,-3),BED+.6],[r,WATER+.4],[up(6),3.2]]));loose(TURF,LEAVES,()=>slopes([[up(6),3.2],[up(8),3],[up(8.8),1.8]]));loose(WALK,PLASTER,()=>slopes([[up(8.8),1.8],[up(11),1.8],[up(14),.7]]));loose(FLAT,PLASTER,()=>put(up(13.6),.72))
  })
  for(const [name,x,z,text] of [
    [['Queen’s Bastion','Dronningens Bastion'],-150,-205,['The best preserved of the three great bastions of the 1660s. Its guns swept the moats on both sides.','Die am besten erhaltene der drei großen Bastionen der 1660er Jahre. Ihre Geschütze bestrichen die Gräben zu beiden Seiten.']],
    [['Crown Prince’s Bastion','Kronprinsens Bastion'],88,-268,['It covered the land gate and the dam between the northern and the eastern moat. Soldiers drilled here, and today it is an open-air theatre.','Sie deckte das Landtor und den Damm zwischen dem nördlichen und dem östlichen Graben. Hier exerzierten Soldaten, heute ist sie Freilichtbühne.']],
    [['King’s Bastion','Kongens Bastion'],-42,165,['Only its name is left. It was levelled after 1869, and its outline here is a guess after the other two.','Von ihr blieb nur der Name. Sie wurde nach 1869 abgetragen, ihr Umriss ist hier nach den beiden anderen angenommen.']]
  ])story(name,text,()=>{
    // Guns look over the breast of earth along the faces of the bastion.
    const line=inside(inside(BANK,BACK),14.6),spots=[];line.forEach((a,i)=>{const b=line[(i+1)%line.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<40)return;for(let u=12;u<l-8;u+=19){const q=[a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l];if(Math.hypot(q[0]-x,q[1]-z)<100)spots.push([...q,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958])}})
    const out=area(BANK)>0?-90:90;for(const [u,v,t] of spots)n.gun(u,v,t+out,HIGH,{wood:'#6b4b34',barrel:'#34373a'})
    banner(x,z,HIGH,{h:12,wide:3.6,high:2.4,ink:'#b3202c',mark:'cross'})
  })

  /* ---- Lanes ---- */
  const lane=(line,w,y,ink='#8d8474')=>loose(ink,PAVING,()=>{for(let i=1;i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2],m=Math.ceil(l/8),p=(t,s)=>{const x=a[0]+(b[0]-a[0])*t-u[1]*s,z=a[1]+(b[1]-a[1])*t+u[0]*s;return [x,y(x,z),z]}
    for(let j=0;j<m;j++)k.quad(p(j/m,1),p((j+1)/m,1),p((j+1)/m,-1),p(j/m,-1))
    k.polygon(arc(...b,w/2,0,360,10).map(([x,z])=>[x,y(x,z),z]).reverse())
  }}),low=(x,z)=>ground(x,z)+.16
  for(const [w,line] of ROADS)lane(line,w,low)
  loose('#968d7c',PAVING,()=>put(SQUARE,Math.max(...SQUARE.map(p=>low(...p)))))
  const road=[[[328,-188],[345,-200],[400,-232],[520,-300],[760,-420]],[[-330,470],[-170,330],[-160,120],[-230,20],[-300,-20]]];for(const r of road)lane(r,6,(x,z)=>Math.max(-.2,ground(x,z))+.3,'#a89a78')

  /* ---- Houses ---- */
  const LIME=['#d9cdb6','#cdb48c','#dcd3c1','#b9775c','#d3b36f','#c98f72','#c7b08c'],ROOF=['#a4583f','#94523d','#b0664a','#8c4f3c'],BEAM='#4b3a2e'
  const known=new Map,cell=(x,z)=>Math.floor(x/14)*4096+Math.floor(z/14),town=inside(EDGE,STEP+1)
  /** A house: gables at the ends of its long side. timber: posts and rails on its two long walls. */
  const house=(x,z,turn,l,w,floors,i,{timber=true,wall,roof=ROOF[Math.floor(chance(i+.3)*ROOF.length)],rise=w*.52,stack=true}={})=>{
    const f=frame(x,z,turn),y=ground(x,z)-.1,top=y+.5+floors*2.65,c=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,h,v]},a=l/2,b=w/2,bays=v=>Math.max(1,Math.round(v/2.3)),side=(p,q,v)=>k.quad(c(...p,y-.6),c(...q,y-.6),c(...q,top),c(...p,top),[[0,-.2],[bays(v),-.2],[bays(v),floors],[0,floors]])
    loose(wall||LIME[Math.floor(chance(i)*LIME.length)],FACADE,()=>{side([-a,-b],[-a,b],w);side([a,b],[a,-b],w);side([-a,b],[a,b],l);side([a,-b],[-a,-b],l);for(const s of [-1,1])k.tri(c(s*a,s*b,top),c(s*a,-s*b,top),c(s*a,0,top+rise),[[0,floors],[0,floors],[0,floors]])})
    const o=.35,drop=o*rise/b,slant=Math.hypot(b,rise);loose(roof,TILES,()=>{for(const s of [-1,1])k.quad(c(-s*(a+.2),s*(b+o),top-drop),c(s*(a+.2),s*(b+o),top-drop),c(s*(a+.2),0,top+rise),c(-s*(a+.2),0,top+rise),[[0,0],[l,0],[l,slant],[0,slant]])})
    if(timber)loose(BEAM,PLAIN,()=>{const n=bays(l),e=.07;for(const s of [-1,1]){const bar=(u0,u1,h0,h1)=>k.quad(c(s*u0,s*(b+e),h0),c(s*u1,s*(b+e),h0),c(s*u1,s*(b+e),h1),c(s*u0,s*(b+e),h1));for(let j=0;j<=n;j++){const u=-a+l*j/n;bar(Math.max(-a,u-.1),Math.min(a,u+.1),y,top)}for(let j=1;j<=floors;j++)bar(-a,a,y+.4+j*2.65-.12,y+.4+j*2.65+.1)}})
    if(stack)loose('#8f5a48',PLAIN,()=>{const [u,v]=at(f,l*(chance(i+.7)-.5)*.5,0);k.solid(rect(frame(u,v,turn),.9,.9),top+rise-.9,top+rise+1.1,{under:false})})
  }
  const spots=(f,l,w)=>[-1,-.5,0,.5,1].flatMap(a=>[-1,0,1].map(b=>at(f,a*l/2*.94,b*w/2*.9)))
  const free=(f,l,w)=>spots(f,l,w).every(([x,z])=>within(town,x,z)&&!within(CASTLE,x,z)&&!within(SQUARE,x,z)&&!within(YARD,x,z)&&!ROADS.some(([v,line])=>near(line,x,z,true)<v/2+.2)&&![0,1,-1].some(i=>[0,1,-1].some(j=>known.get(cell(x+i*14,z+j*14))?.some(r=>within(r,x,z)))))
  const claim=(f,l,w)=>{const r=rect(f,l,w);for(const key of new Set(spots(f,l,w).map(p=>cell(...p))))known.set(key,[...known.get(key)||[],r])}
  const own=[],keep=(x,z,turn,l,w)=>{const f=frame(x,z,turn);claim(f,l+1,w+1);return f}

  story(['Church of Our Lady','Vor Frue Kirke'],['The town church, built of brick from about 1375 to 1428. The tower was added in 1581. It is drawn after its look of today; the stepped gables date from the rebuilding of 1870.','Die Stadtkirche aus Backstein, etwa 1375 bis 1428 gebaut. Der Turm kam 1581 dazu. Sie ist nach ihrem heutigen Aussehen gezeichnet; die Treppengiebel stammen vom Umbau um 1870.'],()=>{
    const f=keep(398,141,100.5,40,20),g=ground(398,141),RED='#a3684f',ROOFS={ink:'#7c5145',kind:TILES},A=(a,b)=>at(f,a,b),box=(a,b,l,w)=>rect(frame(...A(a,b),f.turn),l,w),lights=(a0,a1,b,m,h,y)=>Array.from({length:m},(_,i)=>[A(a0+(a1-a0)*(i+.5)/m,b),g+y,'pointed',1.7,h,.35,'pane'])
    k.using({ink:RED,kind:BRICK,loose:true},()=>{
      k.solid(box(3,0,36,9.6),g-1,g+11.5,{under:false,openings:[[A(21,0),g+3,'pointed',2.6,7,.4,'pane']]});for(const s of [-1,1])k.solid(box(1,s*7.4,32,5.4),g-1,g+6.2,{under:false,openings:lights(-15,17,s*10.1,5,3.9,1.6)})
      k.solid(box(-20,0,9.4,9.4),g-1,g+22,{under:false,openings:[-1,1].flatMap(s=>[-1.6,1.6].map(o=>[A(-20+o,s*4.7),g+17.6,'round',1,2.3,.4,'dark'])).concat([-1.6,1.6].map(o=>[A(-24.7,o),g+17.6,'round',1,2.3,.4,'dark']),[[A(-24.7,0),g,'pointed',2,3.6,.4,'door']])})
      // Stepped gables of the choir and of the tower side.
      for(const a of [21,-14.6])for(let i=0;i<6;i++){const w=9.6*(1-i/6);k.solid(box(a,0,.8,w),g+11.4+i*1.25,g+13+i*1.25,{under:false})}
    })
    k.using({...ROOFS,loose:true},()=>k.roof(frame(...A(3,0),f.turn),35,9.6,g+11.5,7.4,{over:.3}))
    loose(ROOFS.ink,TILES,()=>{for(const s of [-1,1]){const c=(a,b,h)=>{const [x,z]=A(a,s*b);return [x,g+h,z]},q=[c(-15.2,10.5,6),c(17.2,10.5,6),c(17.2,4.7,9.8),c(-15.2,4.7,9.8)];k.quad(...s>0?q:q.reverse(),[[0,0],[32,0],[32,7],[0,7]])}})
    loose('#7f9a8f',PLAIN,()=>{const [x,z]=A(-20,0),base=rect(frame(x,z,f.turn),10.2,10.2),r=arc(x,z,3.3,f.turn+22.5,f.turn+382.5,8),t=base.map((p,i)=>[p,base[(i+1)%4]]);for(const [p,q] of t){const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],by=c=>r.map(v=>[Math.hypot(v[0]-c[0],v[1]-c[1]),v]).sort((a,b)=>a[0]-b[0])[0][1],u=by([p[0]*.7+m[0]*.3,p[1]*.7+m[1]*.3]),v=by([q[0]*.7+m[0]*.3,q[1]*.7+m[1]*.3]);k.quad([q[0],g+21.9,q[1]],[p[0],g+21.9,p[1]],[u[0],g+26,u[1]],[v[0],g+26,v[1]]);}k.cone(x,z,4.6,2.9,g+22.6,g+26,8,{under:false});k.cone(x,z,2.9,.1,g+26,g+49,8,{under:false})})
    loose('#8d9094',IRON,()=>{const [x,z]=A(-20,0);k.cone(x,z,.09,.04,g+48.5,g+52,6)})
  })
  const yellow='#d8b45e'
  story(['Land gate','Landport'],['The only way into the town by land until the 19th century. It took its present form in 1666: a vault 40 metres long through the rampart, the longest of any town gate in Denmark. The storey above was added about 1750. The gate was shut every evening.','Bis ins 19. Jahrhundert der einzige Zugang zur Stadt vom Land her. 1666 erhielt das Tor seine heutige Gestalt: ein 40 Meter langes Gewölbe durch den Wall, das längste aller dänischen Stadttore. Das Geschoss darüber kam um 1750 dazu. Jeden Abend wurde das Tor geschlossen.'],()=>gate(134.5,-168.5,76.5,44,11.4,{y:0,eaves:9.3,rise:5.4,wide:4.2,high:4.6,ink:yellow}))
  story(['Harbour gate','Strandtor'],['The gate at the end of Adelgade led to the harbour. Its shape is not known to us; it is drawn as a plain vaulted gate.','Das Tor am Ende der Adelgade führte zum Hafen. Seine Gestalt ist uns nicht bekannt, gezeichnet ist ein schlichtes gewölbtes Tor.'],()=>gate(343.5,275,177,31,9,{y:0,eaves:7.6,rise:4.6,wide:3.6,high:4,ink:'#a9705a'}))
  function gate(x,z,turn,l,w,{y,eaves,rise,wide,high,ink}){
    const f=frame(x,z,turn);keep(x,z,turn,l,w)
    k.using({ink,kind:ink===yellow?PLASTER:BRICK,loose:true},()=>k.solid(rect(f,l,w),-3,eaves,{under:false}));k.using({ink:'#a4583f',kind:TILES,loose:true},()=>k.roof(f,l,w,eaves,rise,{over:.3,gable:{ink,kind:PLASTER}}))
    for(const s of [-1,1]){
      const p=(a,h,o)=>{const [u,v]=at(f,s*(l/2+o),s*a);return [u,y+h,v]},bow=(r,h,m=10)=>Array.from({length:m+1},(_,i)=>{const t=i/m*Math.PI;return [Math.cos(t)*r,h+Math.sin(t)*r]}),r=wide/2,flat=(q,o)=>k.polygon(q.map(([a,h])=>p(a,h,o)).reverse())
      loose('#14110e',DARK,()=>flat([[-r,.1],[r,.1],...bow(r,high-r)],.05));loose('#2c2824',PLAIN,()=>{for(const [a,b] of [[-w/2,-r],[r,w/2]])flat([[a,0],[b,0],[b,.9],[a,.9]],.06)})
      loose('#ece6d8',PLAIN,()=>{const a=bow(r+1,high-r+.3),b=bow(r+1.3,high-r+.3);for(let i=0;i<a.length-1;i++)k.quad(p(...a[i+1],.08),p(...a[i],.08),p(...b[i],.08),p(...b[i+1],.08));for(const e of [-1,1])flat(e>0?[[r+1,high-r+.1],[w/2-.2,high-r+.1],[w/2-.2,high-r+.4],[r+1,high-r+.4]]:[[-w/2+.2,high-r+.1],[-r-1,high-r+.1],[-r-1,high-r+.4],[-w/2+.2,high-r+.4]],.08);flat([[-w/2,eaves-.3],[w/2,eaves-.3],[w/2,eaves],[-w/2,eaves]],.1)})
      for(const [a,h] of [[-1.6,eaves-2.2],[1.6,eaves-2.2],[-1.5,eaves+1.1],[1.5,eaves+1.1]]){loose('#ece6d8',PLAIN,()=>flat([[a-.65,h],[a+.65,h],[a+.65,h+1.5],[a-.65,h+1.5]],.05));loose('#39444a',PLAIN,()=>flat([[a-.5,h+.12],[a+.5,h+.12],[a+.5,h+1.38],[a-.5,h+1.38]],.07));loose('#ece6d8',PLAIN,()=>{flat([[a-.04,h],[a+.04,h],[a+.04,h+1.5],[a-.04,h+1.5]],.09);flat([[a-.6,h+.72],[a+.6,h+.72],[a+.6,h+.8],[a-.6,h+.8]],.09)})}
    }
  }
  const bridge=(a,b,w,y=.15,every=5)=>loose('#7a6148',WOOD,()=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958),m=Math.round(l/every);k.solid(rect(f,l,w),y-.3,y);for(const s of [-1,1]){const p=(u,h)=>{const [x,z]=at(f,-l/2+u,s*(w/2-.15));return [x,h,z]};k.beam(p(0,y+1.05),p(l,y+1.05),.14);for(let i=0;i<=m;i++)k.beam(p(l*i/m,BED+1),p(l*i/m,y+1.05),.22)}})
  story(['Bridges before the gate','Brücken vor dem Tor'],['Wooden bridges led over the moat to the ravelin and on to the road to Odense. In 1764 a bank of earth took their place, today the avenue Lindealléen.','Holzbrücken führten über den Graben zum Ravelin und weiter zur Straße nach Odense. 1764 trat ein Erddamm an ihre Stelle, heute die Lindenallee.'],()=>{
    bridge([155,-173.4],[226,-190.4],4.6);lane([[224,-190],[250,-198],[262,-184]],4.6,()=>.86,'#a89a78');bridge([257,-190],[284,-158],4.6);lane([[283,-159],[292,-150],[306,-158],[330,-190]],5,()=>1.25,'#a89a78')
    cart(196,-183.2,103.5,.15);person(203,-184,256,{y:.15,coat:'#7d2f2a'})
  })
  story(['White Maiden','Den hvide Jomfru'],['This dam held the fresh water of the moat back from the fjord. The smooth cone on top kept anyone from crossing on it. It still stands, the only one of its kind in Denmark.','Dieser Damm hielt das Süßwasser des Grabens vom Fjord ab. Der glatte Kegel darauf hinderte jeden daran, über ihn hinwegzugehen. Er steht noch heute, der einzige seiner Art in Dänemark.'],()=>{
    k.using({ink:'#a78b78',kind:RUBBLE,loose:true},()=>{const f=frame(-108,204,90);k.solid(rect(f,46,2.4),BED,-1.4,{under:false});k.roof(f,46,2.4,-1.4,1.1,{over:0})});loose('#e9e5da',PLASTER,()=>{k.cone(-105,204.5,1.25,1.15,-1.6,1.2,16);k.cone(-105,204.5,1.35,0,1.2,3.2,16)})
  })
  story(['Castle Mill','Schlossmühle'],['Christian III moved the mill to the square in the middle of the 16th century. The castle lake drove its wheel, since the eastern moat lay lower. The mill is drawn as a likeness.','Christian III. verlegte die Mühle Mitte des 16. Jahrhunderts an den Markt. Der Schlosssee trieb ihr Rad an, weil der östliche Graben tiefer lag. Das Gebäude ist sinngemäß gezeichnet.'],()=>{
    house(136,-52,165,15,8.5,2,901,{wall:'#b9775c'});keep(136,-52,165,17,10);const f=frame(140.8,-46.5,165);loose('#5c4632',WOOD,()=>{const p=(a,o)=>{const [x,z]=at(f,Math.cos(a)*2.4,o);return [x,-.9+Math.sin(a)*2.4,z]};for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832;for(const o of [-.5,.5])k.beam(p(a,o),p(b,o),.2);k.beam(p(a,-.5),p(a,.5),.45,.08);if(i%2)k.beam([f.x,-.9,f.z],p(a,0),.12)}})
  })
  story(['Town Hall','Rathaus'],['Built in 1586 on the square that Christian III had cleared for tournaments. The fire of 1797 destroyed it together with half the town. Its look is a guess.','1586 am Platz errichtet, den Christian III. für Turniere hatte freiräumen lassen. Der Brand von 1797 zerstörte es mit der halben Stadt. Sein Aussehen ist angenommen.'],()=>{
    const f=keep(233,-1,12,26,10.5),y=ground(233,-1);house(233,-1,12,26,10.5,2,902,{timber:false,wall:'#a8674e',rise:7})
    k.using({ink:'#a8674e',kind:BRICK,loose:true},()=>{for(const s of [-1,1])for(let i=0;i<6;i++){const [x,z]=at(f,s*13,0);k.solid(rect(frame(x,z,12),.8,10.7*(1-i/6.4)),y+5+i*1.3,y+6.7+i*1.3,{under:false})}})
    loose('#7f9a8f',PLAIN,()=>{k.cone(233,-1,1.5,1.3,y+12,y+14.6,8);k.cone(233,-1,1.8,.2,y+14.6,y+16.8,8);k.cone(233,-1,.2,.03,y+16.8,y+21,6)})
  })
  story(['Mads Lerche’s House','Mads Lerches Gård'],['A half-timbered house of two storeys that Mads Lerche had built in 1601. It still stands and is the town museum.','Ein zweigeschossiges Fachwerkhaus, das Mads Lerche 1601 bauen ließ. Es steht noch und ist das Museum der Stadt.'],()=>{house(112,129.5,97,24,8.5,2,903,{wall:'#b5493a'});keep(112,129.5,97,24,8.5);house(98.5,142,190,15,6,1,904,{wall:'#b5493a'});keep(98.5,142,190,15,6)})
  story(['Houses of the town','Häuser der Stadt'],['Some 1,700 people lived here in 1787, mostly in low half-timbered houses. The lanes are the old ones, the single houses are invented. Half of the town burned down in 1797.','1787 lebten hier rund 1.700 Menschen, meist in niedrigen Fachwerkhäusern. Die Gassen sind die alten, die einzelnen Häuser erfunden. 1797 brannte die halbe Stadt ab.'],()=>{
    let i=0
    for(const [v,line] of ROADS)for(let j=1;j<line.length;j++){
      const [a,b]=[line[j-1],line[j]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958,f=frame(...a,turn)
      for(const s of [-1,1])for(let u=0;u<l-4;){
        i++;const wide=8.5+chance(i)*7,deep=7+chance(i+.5)*1.8,fit=Math.min(wide,l-u);let done=false
        for(const w of [fit,6.5]){if(w<6)continue;const [x,z]=at(f,u+w/2,s*(v/2+.7+deep/2)),g=frame(x,z,turn);if(!free(g,w,deep))continue
          claim(g,w-.2,deep);house(x,z,turn,w-.12,deep,chance(i+.9)<.32?2:1,i,{timber:chance(i+.2)<.8});own.push([x,z]);u+=w;done=true
          // A shed or stable in the yard behind.
          if(chance(i+.61)<.5){const q=at(f,u-w/2,s*(v/2+.7+deep+7)),h=frame(...q,turn+90);if(free(h,9,5)){claim(h,9,5);house(...q,turn+90,9,5,1,i+.4,{timber:false,wall:'#9c7f62',stack:false,rise:2.6})}}
          break}
        if(!done)u+=3
      }
    }
  })
  // Gardens between the rows, trees in the churchyard.
  for(let i=0,m=0;i<900&&m<150;i++){const x=20+chance(i+.15)*650,z=-90+chance(i+.77)*340;if(free(frame(x,z,0),6,6)){m++;tree(x,z,{y:ground(x,z)-.2,h:4.5+chance(i)*4,ink:TREES[i%3]})}}
  for(const [x,z] of [[374,166],[388,172],[404,176],[424,176],[440,168],[454,158],[440,134],[372,122]])tree(x,z,{y:ground(x,z)-.2,h:9,ink:TREES[1]})
  for(let i=0;i<260;i++){const a=chance(i+.21)*6.283,r=430+chance(i+.83)*560,x=230+Math.cos(a)*r,z=Math.sin(a)*r-20,y=ground(x,z);if(y>-.6)tree(x,z,{y:y-.2,h:8+chance(i+.4)*6,ink:TREES[i%3],kind:'crown'})}
  for(const [x,z,t] of [[178,2,40],[190,12,200],[205,-8,90],[172,-14,310],[214,14,130],[386,60,10],[398,20,190],[300,60,80],[357,170,170],[350,226,5],[104,-130,175],[112,-80,350],[216,100,180],[344,304,170],[347,330,20]])person(x,z,t,{y:z>280?.2:ground(x,z)+.15,coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66','#4d4a45'][Math.floor(chance(x)*5)]})
  cart(196,0,60,ground(196,0)+.17);horse(200,-4,60,{y:ground(200,-4)+.17})

  /* ---- Harbour ---- */
  story(['King’s Quay','Königsbrücke'],['Christian III had a quay built, so that larger ships could sail up to the town. Travellers crossed the Great Belt from here to Korsør. Quay and shore are estimated.','Christian III. ließ eine Schiffsbrücke bauen, damit größere Schiffe bis zur Stadt segeln konnten. Von hier fuhren Reisende über den Großen Belt nach Korsør. Brücke und Ufer sind geschätzt.'],()=>{
    bridge([342.6,288],[341.5,316],5,.2);bridge([341.5,314],[336,452],7,.2,7);bridge([323,452],[349,453.5],8,.2,6)
    for(const [x,z,t] of [[326,400,357],[356,430,178],[318,360,357]])ship(x,z,t)
    for(const [x,z,t] of [[352,372,170],[300,372,80],[285,346,20],[420,372,60],[440,470,130],[260,430,200]])boat(x,z,WATER,t,{long:6.5})
    boat(455,560,WATER,330,{long:12,sail:'#d8ccb0'});boat(250,620,WATER,20,{long:12,sail:'#cbb793'})
  })
  /** A packet or trading sloop at the quay, its sails furled. */
  function ship(x,z,turn){
    const f=frame(x,z,turn),p=(a,h,b=0)=>{const [u,v]=at(f,a,b);return [u,WATER+h,v]},ring=(s,t=1)=>[[-9,-1.9],[-4,-2.8],[3,-2.8],[7,-1.7],[9.6,0],[7,1.7],[3,2.8],[-4,2.8],[-9,1.9]].map(([a,b])=>at(f,a*s,b*t))
    loose('#4a382a',WOOD,()=>k.solid(ring(1),WATER-.6,WATER+2.3,{out:-.5}));loose('#b99a62',WOOD,()=>{const r=ring(1.02,1.04);r.forEach((a,i)=>{const b=r[(i+1)%r.length];k.beam([a[0],WATER+2.3,a[1]],[b[0],WATER+2.3,b[1]],.22)})});loose('#93795a',WOOD,()=>put(ring(.96,.94),WATER+2.32))
    loose('#6d5233',WOOD,()=>{k.beam(p(2,2),p(1.4,19),.34);k.beam(p(8.4,2.5),p(15,5.4),.26);k.beam(p(1.6,4.2),p(-10,5.2),.22);k.beam(p(1.6,11),p(-6,15.5),.18);k.box(frame(...at(f,-5,0),turn),3.4,2.8,WATER+2.3,WATER+3.7)});loose('#ddd2b8',WOOD,()=>{k.beam(p(1,4.6),p(-9,5.5),.5,.5)})
    loose('#3a322a',PLAIN,()=>{for(const [a,b] of [[p(1.5,17.5),p(14.8,5.4)],[p(1.5,15),p(9.3,2.6)],[p(1.4,15.5),p(-1,2.4,2.7)],[p(1.4,15.5),p(-1,2.4,-2.7)],[p(1.4,15.5),p(.6,2.4,2.8)],[p(1.4,15.5),p(.6,2.4,-2.8)]])k.beam(a,b,.06)})
  }
}

