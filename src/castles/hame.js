import {ASHLAR,BRICK,CLOTH,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/hame.js'

// Häme Castle. Outlines of the castle, the walls of the earthworks, the moat and the shore from OpenStreetMap in metres around 24.4588 E, 61.0036 N.
// Heights from two photographs taken across the lake and one from the air, fitted to the plan. Level 0 is the water of the lake.
const EDGE=418,LIP=3.2,BANK=3
const LAKE=[[-107,-420],[-107,-349],[-104,-316],[-87,-276],[-70,-255],[-59,-235],[-50,-232],[-45,-225],[-45,-215],[-21,-195],[-5,-166],[-1,-152],[-10,-135],[-10,-129],[22,-116],[43,-102],[61,-88],[84,-65],[102,-41],[118,-19],[137,14],[157,56],[196,45],[226,76],[230,90],[209,114],[198,253],[208,288],[225,311],[244,320],[282,349],[313,368],[324,369],[395,358],[420,363],[420,205],[411,200],[405,191],[394,162],[394,147],[400,128],[396,111],[387,94],[351,61],[338,10],[349,-11],[354,-29],[349,-38],[363,-63],[399,-117],[420,-128],[420,-420]]
const MOAT=[[-6,-132],[-13,-131],[-53,-41],[-56,-37],[-117,-4],[-120,1],[-119,6],[-53,51],[-49,55],[-20,123],[-16,127],[-11,127],[7,120],[19,149],[23,153],[27,154],[34,152],[75,117],[80,115],[138,112],[141,108],[142,103],[128,68],[160,54],[158,51],[114,69],[116,73],[124,70],[137,105],[136,107],[78,111],[73,113],[28,150],[23,147],[9,115],[-11,124],[-15,123],[-47,53],[-115,6],[-117,1],[-115,-2],[-71,-26],[-57,-21],[-36,-44],[-43,-55]]
/* The stone front of the earthworks, from the lake in the north to the lake in the east, and the castle inside. */
const FORT=[[52.1,-48.7],[52.3,-51.2],[35.3,-64.4],[33.4,-62],[-18.4,-95.9],[-37.3,-56],[-22.2,-42],[-40.3,-22.2],[-51.5,-12.6],[-72.3,-19.6],[-108.4,1.4],[-49.8,39.1],[-40.2,52.5],[-9.7,116.3],[11.3,108],[28.4,145.9],[60.7,118.4],[78.1,108.5],[135.9,105.2],[123.6,71.9],[113,75.2],[109.7,67.3],[143.4,55.3],[141.5,51.5],[115.8,20.8],[102.9,.2],[82.9,-31.8]]
const CASTLE=[[28.4,-34.9],[-1.6,-3.9],[26.4,26.8],[25.5,29.9],[22.7,34.6],[33.3,42.7],[38.6,51.9],[49.3,54.2],[66.4,39.7],[94.7,20],[97.5,23.3],[105.3,26.2],[113,23.8],[117.7,16.7],[116.3,7.5],[110.5,2.3],[102.9,.2],[82.9,-31.8],[51.2,-49.3],[49.3,-44.8],[42.6,-35],[37.4,-35.9]]
const WAYS=[[[-60,-45],[-42,-27],[-20,-5],[-3,14],[35,49],[59,68],[69,93],[79,118]],[[-58,59],[-45,47],[-29,50]]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const near=(p,closed,x,z)=>{let d=1e9;for(let i=0;i<p.length-(closed?0:1);i++){const [ax,az]=p[i],[bx,bz]=p[(i+1)%p.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
const far=(r,x,z)=>near(r,true,x,z),town=townOf(around),STRIP=grow(MOAT,LIP),WALL=[[102.9,.2],[82.9,-31.8],[51.2,-49.3]]
/** The hill of the castle and the earthworks around it. */
function hill(x,z){
  const t=Math.hypot(x-105.5,z-13.8);if(t<12.8)return 1.6
  const c=far(CASTLE,x,z),plain=mix(7.2,8.4,soft(x,30,70)),foot=near(WALL,false,x,z)
  if(within(CASTLE,x,z)){const court=mix(9,12.8,soft(foot,4,20));return c<2.4?Math.min(foot<4?3:9.6,court):court}
  const d=far(FORT,x,z),way=Math.min(...WAYS.map(w=>near(w,false,x,z))),crest=d<11?4.46+.5*d-.6*(1-soft(d,4.6,6)):mix(9.96,plain,soft(d,12.5,20))
  if(d<3.6)return 3
  return Math.max(mix(plain,crest,soft(way,4,9)*soft(c,2,9)),plain+2.6*(1-soft(c,3.5,12))*(x<45?1:.4))
}
export function land(x,z,natural){
  if(Math.abs(x)<EDGE&&Math.abs(z)<EDGE){
    if(within(LAKE,x,z))return -2.5
    if(within(MOAT,x,z))return -1.8
    if(within(STRIP,x,z))return BANK-1.4
    if(within(FORT,x,z)||within(CASTLE,x,z))return hill(x,z)
    const s=far(LAKE,x,z),m=Math.hypot(x-20,z-20),shore=.5+s*.17
    return m<210?Math.min(shore,mix(BANK,Math.max(BANK,natural*.75),soft(m,140,210))):Math.max(.6,Math.min(natural*.85,shore))
  }
  return town.dry(x,z)?Math.max(natural*.85,.8):-2.5
}
const RED='#b5876e',DARK='#a0705c',STONE='#a19788',ROOF='#4b4c50',MOSSY='#6e6b4b',PALE='#e4dfd2',LEAD='#5d6064',OAK='#c09a55'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:PALE,roof:ROOF,metal:'#35373a'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:DARK,pale:PALE,copper:ROOF,tile:ROOF}),{up,put,slope,seams,stones,cobbles,ports,wall}=fieldwork(k,m,n,{stone:STONE,red:DARK}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),none={n:1,kind:'rect',over:false,sill:false,rim:0},pane={...none,w:1.1,h:1.8,frame:[OAK,.09],bars:[2,4,OAK],deep:.25},lancet={...none,w:.62,h:2,kind:'pointed',back:'pane',deep:.45},slit={...none,w:.42,h:1.1,kind:'pointed',back:'dark',deep:.6},eye={...none,w:.8,h:1.25,kind:'round',back:'dark',deep:.5},door={...none,w:1.5,h:2.7,back:'door',deep:.35}
  const span=(l,c,e=2.4)=>Array.from({length:c},(_,i)=>e+(l-2*e)*i/Math.max(1,c-1)),disc=(f,u,y,r,o)=>n.sheet(f,Array.from({length:12},(_,j)=>[u+Math.cos(j*.5236)*r,y+Math.sin(j*.5236)*r]),o)
  /* Holes left by the scaffolds of the bricklayers. */
  const putlogs=(f,y0,y1,every=2.6)=>loose('#3a2c26',PLAIN,()=>{for(let y=y0;y<y1;y+=1.75)for(let u=1.1;u<f.long-.6;u+=every){const a=u+(k.roll()-.5)*.5;if(k.roll()<.75)n.sheet(f,[[a-.08,y],[a+.08,y],[a+.08,y+.2],[a-.08,y+.2]],.03)}})
  const chimney=(x,z,y0,y1,s=1)=>{k.using({ink:'#333539',kind:PLAIN},()=>{k.box({x,z,ux:.71,uz:-.7},s,s,y0,y1);k.box({x,z,ux:.71,uz:-.7},s+.35,s+.35,y1-.25,y1)})}
  /* A metal roof over one side: foot left and right, ridge right and left. */
  const sheet=(ink,a,b,c,d,every=1)=>{slope(ink,SLATE,a,b,c,d);seams(ink==='#6e6b4b'?'#5b5a3a':'#37383b',a,b,d,c,every)}

  /* ---- The keep ---- */
  const S=[50.9,18.8],E=[73.5,-4.2],N=[51.9,-25.1],W=[29.4,-3.1],K=[S,E,N,W],[SE,NE,NW,SW]=facesOf(K),COURT=[[50,3.6],[58.4,-5.1],[50.5,-12.7],[42.1,-4]],EAVES=31.2,RIDGE=36.8,BASE=20
  const add=(p,...v)=>v.reduce((s,[d,l])=>[s[0]+d[0]*l,s[1]+d[1]*l],p),T=9.8
  const own=[[SE,[[13,[11],{...eye,w:1.6,h:3.2,deep:1.4}],[17.6,[24.5],{...pane,w:1,h:1.4,bars:[2,3,'#c9c3b4']}],[14.6,[7],{...pane,w:.8,h:1.2,bars:[2,3,'#c9c3b4']}],[22.4,[5.4,9.4,14.4,21.4],lancet],[28.5,[6,8.6,16,21.6,27],eye],[27.4,[12.2],{...eye,h:2.4}],[26.6,[18.6,23.6],slit],[23.6,[2],{...pane,w:.8,h:1.5,bars:null}],[18.6,[2.4],{...pane,w:.7,h:1.5,bars:null}]]],
    [NE,[[20.4,[12.2],{...door,w:1.1,h:2.4,kind:'round'}],[24.6,[14.8,20,26],{...pane,w:.85,h:1.8,bars:[2,3,'#c9c3b4']}],[28,[14.8,18.1,21.4],eye],[22.4,[4,9.4],{...slit,h:1.4}],[21.4,[15.9],{...slit,h:.9}],[26.8,[4.4,7.4],slit],[27.4,[27.4],slit]]],
    [NW,[[28.4,[12.4,15,17.6,20],eye],[23.4,[3.4,13,18.4],{...slit,h:1.3}],[20.6,[16],{...eye,w:1,h:2.2}],[27,[5,26],slit],[21,[25.6],{...eye,h:1.5}],[24.6,[26],slit]]],[SW,[[27.6,[3.4,7],eye],[23,[4.4,8.4],{...slit,h:1.4}],[27,[26,28.6],{...pane,w:.8,h:1.5,bars:null}],[22.6,[27.6],lancet]]]]
  const lay=(f,list)=>rows(f,list),free=list=>list.flatMap(([y,us,o])=>us.map(u=>[u,y,o.w,o.h]))
  story(['Keep','Hauptburg'],['The square castle of four wings around a small court stands on a base of field stone. Its brick walls belong to the 15th century, when wings and corner towers were built.','Die quadratische Burg aus vier Flügeln um einen kleinen Hof steht auf einem Sockel aus Feldstein. Ihre Backsteinmauern gehören ins 15. Jahrhundert, als Flügel und Ecktürme gebaut wurden.'],()=>{
    const open=own.flatMap(([f,l])=>lay(f,l)),yard=facesOf([...COURT].reverse()).flatMap((f,i)=>lay(f,[[17.6,i===1?[2.6]:[f.long*.3],{...slit,w:.9,h:1.9,back:'pane'}],[14.1,[f.long*(i%2?.7:.4)],{...none,w:1.5,h:2.8,kind:'pointed',back:'dark',deep:.8}],[22.4,[f.long*.24,f.long*.72],{...lancet,h:1.5}]]))
    k.using({ink:RED,kind:BRICK},()=>k.solid(K,BASE-.3,EAVES+.4,{under:false,holes:[COURT],openings:open.filter(o=>o[1]>BASE),yard}));const lean=y=>.25+1.3*Math.max(0,(BASE-y)/12)
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(grow(K,.25),8,BASE,{out:1.3,under:false,holes:[COURT],openings:open.filter(o=>o[1]<BASE),yard}))
    own.forEach(([f,l],i)=>{const clear=free(l),edge=u=>i===1?BASE+.3+.6*Math.sin(u*.7):18.6+1.6*Math.sin(u*.42+i*2);stones(f,11,BASE,{clear,lean,many:3.4,big:1.35});stones(f,BASE-.2,BASE+2.4,{clear,many:2.4,big:1.2,on:(u,y)=>y<edge(u)});if(i!==1)n.patches(f,.6,f.long-.6,16.4,BASE-.3,30,[],{inks:[RED,DARK,'#b88f78'],inside:()=>true});n.patches(f,.4,f.long-.4,BASE+.8,EAVES,150,lay(f,[]));putlogs(f,BASE+1.6,EAVES-.6);for(const [y,us,o] of l)if(o.kind!=='rect')loose(DARK,PLAIN,()=>{for(const u of us)arch(f,u,y+o.h*.5,y+o.h-o.w/2,o.w/2+.02,.2,y<BASE?lean(y)+.06:.05,6)})})
    // Boulders around the foot.
    loose('#9b958b',PLAIN,()=>{for(const [f,c] of [[SE,40],[NE,46],[SW,16],[NW,26]])for(let i=0;i<c;i++){const [x,z]=f.at(k.roll()*f.long,1.7+k.roll()*1.6),r=.35+k.roll()*.75,y=ground(x,z);k.cone(x,z,r,r*.55,y-.3,y+r*.75,6,{under:false})}})
    // White bands with a frieze of teeth.
    const band=(f,a,b,y,o=.04)=>{loose(PALE,PLASTER,()=>n.sheet(f,[[a,y],[b,y],[b,y+.36],[a,y+.36]],o));loose(PALE,PLAIN,()=>{for(let u=a+.2;u<b-.2;u+=.42)k.polygon([n.at(f,u-.17,y+.42,o),n.at(f,u+.17,y+.42,o),n.at(f,u,y+.72,o)])})};band(SE,5.6,10.9,27.4);band(SE,13.4,31.8,27.4);band(NE,.1,12.2,27.4)
    // Black pipes.
    loose('#2c2d2f',PLAIN,()=>{for(const [f,u] of [[NE,6.6],[SE,.4],[NW,10.4],[NW,20.8]])for(const y of [[14,31]])k.beam(n.at(f,u,y[0],.4),n.at(f,u,y[1],.2),.16)})
  })
  story(['Inner court','Innenhof'],['The fronts of the small court carry rich ornament of moulded brick: pointed niches with white fields, small crosses and a deep portal.','Die Fronten des kleinen Hofs tragen reichen Schmuck aus Formziegeln: spitze Nischen mit weißen Feldern, kleine Kreuze und ein tiefes Portal.'],()=>{
    k.using({ink:'#7f766b',kind:PAVING},()=>k.lid(COURT,14.05));facesOf([...COURT].reverse()).forEach((f,q)=>{
      const c=Math.floor(f.long/1.15),e=f.long/c;for(let i=0;i<c;i++){const u=(i+.5)*e,h=1.5,p=[[u-.36,20.3],[u+.36,20.3],[u+.36,20.3+h*.6],[u,20.3+h],[u-.36,20.3+h*.6]];loose(i%3===2?RED:PALE,PLASTER,()=>n.sheet(f,p,.03));loose(DARK,PLAIN,()=>{for(let j=1;j<4;j++)k.beam(n.at(f,...p[j],.06),n.at(f,...p[j+1],.06),.13,.13);k.polygon([n.at(f,u-.22,20.3,.06),n.at(f,u+.22,20.3,.06),n.at(f,u,20.85,.06)])});loose(PALE,PLAIN,()=>{n.sheet(f,[[u-.2,19.55],[u+.2,19.55],[u+.2,19.75],[u-.2,19.75]],.03);n.sheet(f,[[u-.1,19.4],[u+.1,19.4],[u+.1,19.95],[u-.1,19.95]],.035)})}
      loose(DARK,PLAIN,()=>{for(let i=0;i<3;i++)arch(f,f.long*(q%2?.7:.4),14.1,16.2,.85+i*.3,.18,.05+i*.05,8);ledge(f,0,f.long,19.1,.14,.08);ledge(f,0,f.long,20.1,.12,.08)});loose('#3a3a3c',IRON,()=>ledge(f,0,f.long,22,.18,.2))
      loose('#b08e5e',WOOD,()=>block(f,0,f.long,17,17.15,1.5));loose('#2f3032',IRON,()=>{for(const h of [17.7,18.2])k.beam(n.at(f,1.5,h,1.45),n.at(f,f.long-1.5,h,1.45),.05);for(let u=1.5;u<f.long-1.4;u+=.4)k.beam(n.at(f,u,17.1,1.45),n.at(f,u,18.2,1.45),.03)})
    })
  })
  story(['Roofs of the keep','Dächer der Hauptburg'],['Steep roofs with small hatches run around the court. Moss colours the sides away from the sun.','Steile Dächer mit kleinen Luken laufen um den Hof. Moos färbt die sonnenabgewandten Seiten.'],()=>{
    const o=grow(K,1.1),r=K.map((p,i)=>[(p[0]+COURT[i][0])/2,(p[1]+COURT[i][1])/2]),q=COURT.map((p,i)=>[p[0]+(p[0]-50.2)*-.06,p[1]+(p[1]+4.5)*-.06]),inks=[ROOF,MOSSY,'#5f5f4b',ROOF]
    for(let i=0;i<4;i++){const j=(i+1)%4;sheet(inks[i],up(o[i],EAVES-.35),up(o[j],EAVES-.35),up(r[j],RIDGE),up(r[i],RIDGE));sheet(i===3?MOSSY:i===2?'#65644a':ROOF,up(q[i],EAVES+.2),up(q[j],EAVES+.2),up(r[j],RIDGE),up(r[i],RIDGE));loose('#2f3033',WOOD,()=>{k.beam(up(o[i],EAVES-.5),up(o[j],EAVES-.5),.18,.3);k.beam(up(r[i],RIDGE+.05),up(r[j],RIDGE+.05),.4,.16)})}
    // Hatches under small lean-to roofs.
    const rise=(RIDGE-EAVES+.35)/6.4;for(const [f,us] of [[SE,[4,11,18,25.4]],[NE,[7,17]],[NW,[13,17.6]],[SW,[14]]])for(const u of us){const y=EAVES+.7,b=n.at;loose('#3a3a3c',WOOD,()=>{k.polygon([b(f,u-.65,y,-.1),b(f,u+.65,y,-.1),b(f,u+.65,y+1.3,-.1),b(f,u-.65,y+1.3,-.1)]);for(const s of [-1,1]){const t=[b(f,u+s*.65,y,-.1),b(f,u+s*.65,y+1.3,-.1),b(f,u+s*.65,y+1.3+.7,-(1.3+.7+.7)/rise)];k.polygon(t);k.polygon([...t].reverse())}});slope('#414246',SLATE,b(f,u-.95,y+1.2,.35),b(f,u+.95,y+1.2,.35),b(f,u+.95,y+2.1,-3.2),b(f,u-.95,y+2.1,-3.2))}
    chimney(49,-17.4,34,38.4);chimney(56.4,6,34,38);chimney(66,-9.6,34,37.6,.8)
  })
  const crown=(ring,y,tip,x,z)=>{const o=grow(ring,1.35),c=grow(ring,-1.6),ink=['#4b4c50',MOSSY,'#4b4c50','#66664a'];for(let i=0;i<4;i++){const j=(i+1)%4,h=mix(y,tip,.44);sheet(ink[i],up(o[i],y-.3),up(o[j],y-.3),up(c[j],h),up(c[i],h));slope(ink[i],SLATE,up(c[i],h),up(c[j],h),[x,tip,z]);loose('#2f3033',WOOD,()=>k.beam(up(o[i],y-.45),up(o[j],y-.45),.2,.34));loose('#3a3b3e',PLAIN,()=>{k.beam(up(o[i],y-.26),up(c[i],h+.05),.16,.12);k.beam(up(c[i],h+.05),[x,tip,z],.16,.12)})}k.using({ink:'#3a3b3e',kind:PLAIN},()=>{k.cone(x,z,.5,.3,tip-.5,tip+.5,10);k.cone(x,z,.3,.55,tip+.5,tip+.85,10);k.cone(x,z,.55,.2,tip+.85,tip+1.3,10)});n.vane(x,z,tip+1.2,2.6)}
  const corner=(name,text,ring,top,tip,draw)=>story(name,text,()=>{const f=facesOf(ring);k.using({ink:RED,kind:BRICK},()=>k.solid(ring,EAVES-.2,top,{under:false,openings:f.flatMap(g=>rows(g,[[top-2.7,draw.at,draw.o]]))}));f.forEach(g=>{n.patches(g,.3,g.long-.3,EAVES,top-.2,34,[]);for(const u of draw.at)loose(DARK,PLAIN,()=>arch(g,u,top-2.7+draw.o.h*.5,top-2.7+draw.o.h-draw.o.w/2,draw.o.w/2+.02,.2,.05,6))});draw.more(f);const c=ring.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);crown(ring,top,tip,...c)})
  corner(['North tower','Nordturm'],['The tower at the northern corner looks over the lake. White discs and a frieze of bricks set on edge run below its roof.','Der Turm an der Nordecke blickt über den See. Unter dem Dach laufen weiße Scheiben und ein Fries aus hochkant gestellten Ziegeln.'],[add(N,[NE.d,-T]),N,add(N,[NW.d,T]),add(N,[NE.d,-T],[NW.d,T])],38,44.4,{at:[3.6,6.4],o:{...slit,w:.4,h:1.2},more:f=>f.forEach(g=>{loose(PALE,PLASTER,()=>{for(const u of [1.8,8])disc(g,u,35.9,.42,.05)});loose(PALE,PLAIN,()=>{for(let u=.5;u<9.4;u+=.42)k.polygon([n.at(g,u-.15,34.9,.04),n.at(g,u+.15,34.9,.04),n.at(g,u,35.16,.04)])});loose(DARK,PLAIN,()=>ledge(g,0,g.long,34.6,.2,.08))})})
  corner(['West tower','Westturm'],['The second corner tower stands on the side of the town, with round-headed openings and a white band.','Der zweite Eckturm steht zur Stadtseite, mit rundbogigen Öffnungen und einem weißen Band.'],[add(W,[NW.d,-T]),W,add(W,[SW.d,T]),add(W,[NW.d,-T],[SW.d,T])],37.3,44,{at:[3,6.6],o:{...eye,w:1,h:1.3},more:f=>loose(PALE,PLASTER,()=>n.sheet(f[1],[[.3,33.6],[9.2,33.6],[9.2,33.95],[.3,33.95]],.04))})
  story(['Annexe on the south-west side','Anbau an der Südwestseite'],['A block of brick and field stone stands before the south-western wing, under a roof that comes down from the ridge.','Vor dem Südwestflügel steht ein Block aus Backstein und Feldstein unter einem Dach, das vom First herabzieht.'],()=>{
    const B=[[38.9,6.6],[35.1,10.2],[43.7,18.6],[47.2,15.1]],f=facesOf(B);const l=[[27,[3,8.4],{...pane,w:.85,h:1.5,bars:null}],[21.6,[4,9],{...slit,h:1.3}],[17,[6],{...pane,w:.7,h:1}]];k.using({ink:RED,kind:BRICK},()=>k.solid(B,9,29,{under:false,openings:[...rows(f[1],l),...rows(f[0],[[25,[2.6],slit]]),...rows(f[2],[[25,[2.4],slit]])]}));f.forEach((g,i)=>{if(i===3)return;stones(g,11,17.4,{many:3,big:1.3,clear:free(l)});stones(g,17,26,{many:2.2,big:1.2,clear:free(l),on:(u,y)=>Math.sin(u*.8+y*.5+i)>.05});n.patches(g,.2,g.long-.2,18,28.6,50,[]);putlogs(g,19,28)})
    const g=f[1];sheet(ROOF,n.at(g,-.6,28.6,.9),n.at(g,g.long+.6,28.6,.9),n.at(g,g.long+.6,36.6,-10.4),n.at(g,-.6,36.6,-10.4));loose('#3a3a3c',WOOD,()=>{for(const [a,s] of [[f[0],0],[f[2],0]])put([n.at(a,0,28.9),n.at(a,a.long,28.9),n.at(a,s?0:a===f[0]?0:a.long,32.8)],[a.n[0],0,a.n[1]])})
  })

  /* ---- The outer ring ---- */
  const cornice=(f,y)=>loose(DARK,PLAIN,()=>{ledge(f,0,f.long,y,.2,.14);ledge(f,0,f.long,y+.22,.24,.26)}),shutters=(f,us,ys)=>loose('#6d757a',PLAIN,()=>{for(const u of us)for(const y of ys)block(f,u-.42,u+.42,y,y+1,.07)})
  /* Fields of walled-up openings in a lighter brick. */
  const fields=(f,list)=>loose('#bd957e',BRICK,()=>{for(const [u,y,w,h] of list)n.sheet(f,[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],.025)})
  story(['North-western wing of the outer ring','Nordwestflügel des äußeren Rings'],['The outer ring of brick was raised around the old castle. Towards the land its wall is almost closed, with a ledge between two storeys.','Der äußere Ring aus Backstein wurde um die alte Burg gelegt. Zur Landseite ist seine Mauer fast geschlossen, mit einem Gesims zwischen zwei Geschossen.'],()=>{
    const A=[28.4,-34.9],B=[-1.6,-3.9],C=[6.2,4.7],D=[13.8,-3.7],F=[35.8,-26],G=[45.3,-25.1],H=[45.4,-33.6],I=[37.4,-35.9],ring=[A,B,C,D,F,G,H,I],f=facesOf(ring),yard=[[f[3],[[17.4,[5,11,17.4,24],{...pane,w:1.1,h:1.7}],[13.5,[5,17.4],{...pane,w:1,h:1.4}],[12.95,[11,24],door]]],[f[4],[[17.4,[2.6,6.6],{...pane,w:1.1,h:1.5}],[13.4,[2.6],{...pane,w:1,h:1.4}]]]],eaves=21.4
    k.using({ink:RED,kind:BRICK},()=>k.solid(ring,8,eaves,{under:false,openings:yard.flatMap(([g,l])=>rows(g,l))}));for(const i of [0,1,6,7,3,4])cornice(f[i],eaves-.5)
    for(const i of [0,1,7,6])loose('#54504c',PLAIN,()=>ledge(f[i],0,f[i].long,17.1,.24,.2));shutters(f[0],[9,15.6,22.4,33],[13,15.1]);shutters(f[1],[7],[13,15.1]);shutters(f[7],[4.5],[13,15.1]);fields(f[0],[[5,12.4,2.4,3.4],[12.4,12.2,2,3.8],[19,12.4,2.6,3.4],[27.6,12.2,2.4,3.6],[37,12.6,2,3.4],[6.6,18,2.6,2],[17,18,3,2],[29,18,2.6,2],[38,18,2,2]]);for(const i of [0,1,3,4,6,7])n.patches(f[i],.3,f[i].long-.3,11,eaves-.6,Math.round(f[i].long*5),[])
    loose('#8f897e',ASHLAR,()=>{for(const g of [f[0],f[1],f[7]])for(let u=0;u<g.long-.8;u+=1.1)block(g,u,u+1,8.6,10.3+k.roll()*.3,.1)})
    const o=grow(ring,.6),y=eaves-.05,h=26.4,r=[[7,-4.4],[31.4,-29.6],[43.8,-29.4]].map(p=>up(p,h)),e=i=>up(o[i],y);sheet(ROOF,e(0),e(1),r[0],r[1]);sheet(LEAD,e(1),e(2),r[0],r[0]);slope(ROOF,SLATE,e(2),e(3),r[0]);sheet(ROOF,e(3),e(4),r[1],r[0]);sheet(ROOF,e(4),e(5),r[2],r[1]);slope(ROOF,SLATE,e(5),e(6),r[2]);sheet(ROOF,e(6),e(7),r[1],r[2]);slope(ROOF,SLATE,e(7),e(0),r[1])
    for(const [x,z] of [[12,-13],[23.4,-19],[41,-31.6]])chimney(x,z,23,27.6,1.15)
  })
  story(['South-western wing with the entrance','Südwestflügel mit dem Eingang'],['The long wing holds the ticket office and shop. A porch with white columns leads in from the way.','Im langen Flügel liegen Kasse und Laden. Ein Vorbau mit weißen Säulen führt vom Weg hinein.'],()=>{
    const ring=[[6.2,4.7],[26.4,26.8],[32.2,21.3],[13.8,-3.7]],[f,,g]=facesOf(ring),l=[[17,[5,11.6,18,24.6],pane],[13.4,[8,18],{...pane,h:1.6}],[12.95,[4.2,14.4,24],{...door,w:1.6,h:3}]];k.using({ink:RED,kind:BRICK},()=>k.solid(ring,8,19,{under:false,openings:rows(g,l)}));cornice(g,18.4);n.patches(f,.3,f.long-.3,10.6,18.6,150,[]);n.patches(g,.3,g.long-.3,13,18.2,90,rows(g,l));shutters(f,[4,9.4,14.4],[12.2,14.4]);fields(f,[[2,11.4,1.6,4.4],[6.8,11.6,2,4.6],[12,11.6,2.2,4.8]])
    loose('#26272a',PLAIN,()=>{for(const u of [9.4,14.4])block(f,u-.36,u+.36,14.5,15.3,.09)});loose('#8f897e',ASHLAR,()=>{for(let u=0;u<f.long-.8;u+=1.1)block(f,u,u+1,8.6,10.2+k.roll()*.3,.1)})
    const a=n.at(f,-.4,18.8,.6),b=n.at(f,f.long+.8,18.8,.6),r0=[10.4,26.2,.2],r1=[30.2,26.2,24.2];sheet(ROOF,a,b,r1,r0);sheet(ROOF,n.at(g,-.8,18.9,.6),n.at(g,g.long+.4,18.9,.6),r0,r1);for(const u of [.18,.56,.9])chimney(mix(10.4,30.2,u)-.5,mix(.2,24.2,u)+.5,24.4,27.8,1.2)
    // Dormers.
    for(const u of [9,20]){const w=g.frame(u,-1.6);k.using({ink:'#3f4043',kind:PLAIN},()=>k.box(w,1.7,1.6,20.4,21.8));loose('#aeb6ba',PLAIN,()=>n.sheet(g,[[u-.5,20.7],[u+.5,20.7],[u+.5,21.6],[u-.5,21.6]],-.72))}
    // The porch.
    const p=face(f.at(18.6,6.2),f.at(27.4,6.2)),q=[p.at(0),p.at(8.8),p.at(8.8,-6.3),p.at(0,-6.3)],pf=facesOf(q);k.using({ink:RED,kind:BRICK},()=>k.solid(q,7.4,13.6,{under:false,openings:[...rows(pf[0],[[9.9,[4.4],{...door,w:1.7,h:2.9}],[10.4,[1.6,7.2],{...pane,h:2,frame:[PALE,.12],bars:[2,4,PALE]}]]),...rows(pf[3],[[10.4,[3.2],{...pane,h:2,frame:[PALE,.12],bars:[2,4,PALE]}]])]}))
    k.using({ink:RED,kind:BRICK},()=>put([n.at(p,0,13.6),n.at(p,8.8,13.6),n.at(p,4.4,16.2)],[p.n[0],0,p.n[1]]));for(const s of [0,1])sheet(ROOF,n.at(p,s?9.3:-.5,13.4,.5),n.at(p,s?9.3:-.5,13.4,-6.4),n.at(p,4.4,16.4,-6.4),n.at(p,4.4,16.4,.5));sheet(ROOF,n.at(p,-.3,12.5,3.4),n.at(p,9.1,12.5,3.4),n.at(p,9.1,13.7,0),n.at(p,-.3,13.7,0))
    loose('#f0eee7',PLAIN,()=>{for(const u of [.3,3,5.8,8.5]){const [x,z]=p.at(u,3);k.cone(x,z,.2,.16,9.6,12.3,10);k.box({x,z,ux:1,uz:0},.5,.5,12.3,12.5)}k.beam(n.at(p,-.2,12.5,3),n.at(p,9,12.5,3),.3,.26)});loose('#a59c8d',ASHLAR,()=>{for(let i=0;i<5;i++)block(p,-.4-i*.3,9.2+i*.3,7.2,9.7-i*.32,3.4+i*.35,0)})
  })
  story(['Southern corner','Südliche Ecke'],['A block with many sides under a hipped roof ends the ring beside the gate of the outer court.','Ein vieleckiger Block unter einem Walmdach schließt den Ring neben dem Tor des äußeren Hofs ab.'],()=>{
    const R=[[26.4,26.8],[25.5,29.9],[22.7,34.6],[33.3,42.7],[37,40.8],[39.1,37.4],[42.8,26.5],[35.7,23.8],[32.2,21.3]],f=facesOf(R),l=[[2,[[15.8,[3,9.4],eye],[12,[3,9.4],eye]]],[1,[[15.8,[2.6],eye]]],[3,[[15.8,[2],eye]]]],y=[[5,[[15.8,[3,8],pane],[11.6,[8],pane],[11,[4],door]]]];k.using({ink:RED,kind:BRICK},()=>k.solid(R,6.4,19.8,{under:false,openings:[...l,...y].flatMap(([i,q])=>rows(f[i],q))}));f.forEach((g,i)=>{cornice(g,19.2);n.patches(g,.2,g.long-.2,10,19,Math.round(g.long*5),[])});for(const [i,q] of l)for(const [yy,us] of q)loose(DARK,PLAIN,()=>{for(const u of us)arch(f[i],u,yy+.6,yy+.85,.42,.24,.05,7)})
    const o=grow(R,.65),a=[31.4,25,29.4],b=[33.6,25,34.4],t=[a,a,b,b,b,b,a,a,a];o.forEach((p,i)=>{const j=(i+1)%9;t[i]===t[j]?sheet(ROOF,up(p,19.7),up(o[j],19.7),t[i],t[i]):sheet(ROOF,up(p,19.7),up(o[j],19.7),t[j],t[i])});chimney(34.4,32,23,26.6,1.1)
    loose('#8f897e',ASHLAR,()=>{for(const g of [f[1],f[2],f[3],f[4]])for(let u=0;u<g.long-.7;u+=1)block(g,u,u+.92,6.6,8.8+k.roll()*.3,.1)})
  })
  story(['South-eastern wing','Südostflügel'],['Two long buildings of the outer court lie one behind the other between the gate and the round tower.','Zwei lange Bauten des äußeren Hofs liegen hintereinander zwischen Tor und Rundturm.'],()=>{
    const gable=(f,y,h)=>{k.using({ink:RED,kind:BRICK},()=>put([n.at(f,0,y),n.at(f,f.long,y),n.at(f,f.long/2,y+h)],[f.n[0],0,f.n[1]]));loose('#333539',PLAIN,()=>{for(const u of [0,f.long])k.beam(n.at(f,u,y+.1,.1),n.at(f,f.long/2,y+h+.1,.1),.3,.18)});loose('#2b2c2f',PLAIN,()=>n.sheet(f,[[f.long/2-.6,y+h*.22],[f.long/2+.6,y+h*.22],[f.long/2+.6,y+h*.22+1.1],[f.long/2-.6,y+h*.22+1.1]],.03))}
    const house=(R,y0,y1,h,front,back,ends)=>{const f=facesOf(R);k.using({ink:RED,kind:BRICK},()=>k.solid(R,y0,y1,{under:false,openings:[...rows(f[0],front),...rows(f[2],back)]}));for(const i of [0,2])cornice(f[i],y1-.6);f.forEach(g=>n.patches(g,.3,g.long-.3,y0+4,y1-.7,Math.round(g.long*4.5),[]))
      const a=n.at(f[1],f[1].long/2,y1+h,ends[0]?.3:-6),b=n.at(f[3],f[3].long/2,y1+h,ends[1]?.3:-6),o=grow(R,.5),e=y1-.1;sheet(ROOF,up(o[0],e),up(o[1],e),a,b);sheet(ROOF,up(o[2],e),up(o[3],e),b,a);ends[0]?gable(f[1],y1,h):sheet(ROOF,up(o[1],e),up(o[2],e),a,a);ends[1]?gable(f[3],y1,h):sheet(ROOF,up(o[3],e),up(o[0],e),b,b);return f}
    const A=[[65.7,38.6],[94.7,20],[86.5,5.7],[57,25]];house(A,5,20.4,5.2,[[16.6,span(34,7),{...pane,w:1,h:1.3}],[12.4,span(34,5,4),{...pane,w:.9,h:.9}]],[[16.6,span(34,8),pane],[13.2,[5,13,22,30],{...pane,h:1.6}],[12.9,[9,17.6,26],door]],[1,1]);const B=[[49.4,52.6],[66.4,39.7],[59.8,29.4],[42.1,40.8]];house(B,5,20,5.8,[[16.2,span(21,4),{...pane,w:1,h:1.2}]],[[16.2,span(20,4),pane],[12,[6,14],door]],[1,0])
    k.using({ink:RED,kind:BRICK},()=>k.solid([[42.1,40.8],[38.6,51.9],[49.4,52.9]],5,20,{under:false}));for(const [a,b] of [[[41.6,19.9,40.4],[38,19.9,52.4]],[[38,19.9,52.4],[49.8,19.9,53.5]]])sheet(ROOF,a,b,[50.8,25.6,41.2],[50.8,25.6,41.2]);for(const [x,z] of [[84,14.6],[75,20.6],[66.8,26],[61,37.4],[53,42.6]])chimney(x,z,23,27.4,1.1)
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[93,20.4],[98.6,21.6],[96.4,5],[88.2,8]],3,13.6,{under:false}));slope(ROOF,SLATE,[92.6,13.6,21.2],[99,13.6,22.4],[96.8,15,4.6],[87.6,15,7.6])
  })

  /* ---- Round tower and the walls towards the lake ---- */
  story(['Round gun tower','Runder Geschützturm'],['The low tower of field stone, 25 metres wide, stands at the eastern corner. Its gun openings are framed in brick, and a wooden gallery runs below the roof.','Der niedrige Turm aus Feldstein, 25 Meter breit, steht an der Ostecke. Seine Geschützöffnungen sind mit Backstein gefasst, und unter dem Dach läuft eine hölzerne Galerie.'],()=>{
    const [x,z,r]=[105.5,13.8,12.4],ends=[...[14,50,86,122,158,194].map(b=>[b,10.2,1.7,1.15]),...[32,68,104,140,176].map(b=>[b,5,1.8,1.1])];n.round(x,z,r,1,14,ends.map(([b,y,w,h])=>[b,[[y,{...eye,w,h,deep:1.4}]]]),{n:44,ink:STONE});for(const [b,y,w,h] of ends)loose('#a8654e',PLAIN,()=>{const f=side(x,z,Math.sqrt(r*r-w*w/4)-.02,b,w+1),c=w/2+.5;n.sheet(f,[[c-w/2-.35,y-.3],[c+w/2+.35,y-.3],[c+w/2+.35,y],[c-w/2-.35,y]],.06);arch(f,c,y-.3,y+h-w*.42,w*.5,.34,.08,8)});cobbles(x,z,r,2.4,13.8,{ends,many:3.6,big:1.45})
    k.using({ink:'#8d5f42',kind:WOOD},()=>k.cone(x,z,12.1,12.1,14,15.8,44,{under:false}));loose('#6d4a35',WOOD,()=>{for(let i=0;i<44;i++){const a=i/44*6.2832;k.beam([x+12.2*Math.sin(a),14,z-12.2*Math.cos(a)],[x+12.2*Math.sin(a),15.8,z-12.2*Math.cos(a)],.12)}});loose('#4d5256',PLAIN,()=>{for(let i=0;i<8;i++){const f=side(x,z,12.15,i*45+20,1.6);n.sheet(f,[[0,14.5],[1.6,14.5],[1.6,15.5],[0,15.5]],.08)}})
    n.turned(x,z,[[13.6,15.4],[13.4,15.75],[.4,22],[.1,22.6]],{n:16,ink:'#54565b',turn:11.25,seams:16})
  })
  story(['Walls towards the lake','Mauern zum See'],['A wall of field stone and a lower one of brick close the garden before the keep towards the lake. Both carry narrow roofs.','Eine Mauer aus Feldstein und eine niedrigere aus Backstein schließen den Garten vor der Hauptburg zum See ab. Beide tragen schmale Dächer.'],()=>{
    const a=[103.2,.8],b=[88,-23.6],c=[82.9,-31.8],d=[52,-48.8],F=wall([a,b],{top:12.4,thick:3.2,y0:0,low:2.6,many:3.2,crest:false,back:1.6})[0];sheet(LEAD,n.at(F,-.3,12.3,.7),n.at(F,F.long+.3,12.3,.7),n.at(F,F.long+.3,13.3,-3.7),n.at(F,-.3,13.3,-3.7))
    const G=wall([b,c,d],{top:9.4,thick:3,y0:0,ink:'#ad806a',kind:BRICK,many:0,crest:false,back:0});G.forEach((g,i)=>{n.patches(g,.2,g.long-.2,3.6,9.2,Math.round(g.long*4),[]);sheet(LEAD,n.at(g,i?-.7:0,9.3,.6),n.at(g,g.long+.5,9.3,.6),n.at(g,g.long+.5,10.4,-3.5),n.at(g,i?.6:0,10.4,-3.5))})
    // Low buildings between the keep and the wall.
    const box=(R,y0,y1,rise,l=[])=>{const f=facesOf(R);k.using({ink:RED,kind:BRICK},()=>k.solid(R,y0,y1,{under:false,openings:l.flatMap(([i,q])=>rows(f[i],q))}));const o=grow(R,.4);slope(LEAD,SLATE,up(o[0],y1),up(o[1],y1),up(o[2],y1+rise),up(o[3],y1+rise));loose(RED,BRICK,()=>{put([up(R[1],y1),up(R[2],y1),up(R[2],y1+rise)],[1,0,0]);put([up(R[0],y1),up(R[3],y1),up(R[3],y1+rise)],[-1,0,0]);put([up(R[2],y1),up(R[3],y1),up(R[3],y1+rise),up(R[2],y1+rise)],[0,0,-1])});f.forEach(g=>n.patches(g,.2,g.long-.2,y0+4,y1-.2,Math.round(g.long*4),[]))}
    box([[44.8,-25.6],[51.6,-24.8],[55.4,-29.2],[45.4,-34]],7,18.4,.6,[[1,[[14.6,[2.4],{...pane,w:.9,h:1.5}]]],[0,[[12.9,[3.4],{...door,w:2,h:2.4,back:'dark'}]]]]);box([[45.4,-33.6],[54.4,-30.6],[58,-36.4],[49.3,-43.4]],3,14.6,.7,[[1,[[11,[3,5],{...pane,w:.8,h:.5}]]]]);box([[56.4,-33.6],[61.4,-37.4],[58.6,-43],[53,-39.6]],2,12.2,.5,[[0,[[9.6,[3],{...eye,w:1.3,h:1.7}]]]]);k.using({ink:'#ad806a',kind:BRICK},()=>k.solid([[60,-34.8],[64,-37.4],[61.4,-41.6],[57.6,-39]],2,14,{under:false}));k.using({ink:'#ad806a',kind:BRICK},()=>k.solid([[74,-26.4],[78.4,-22],[80.4,-24.4],[76.4,-29]],2,10.8,{under:false}))
  })
  // Courts.
  k.using({ink:'#a59d90',kind:PAVING,loose:true,item:{name:['Outer court','Äußerer Hof'],text:['A cobbled way runs around the keep between boulders and the brick fronts of the outer ring.','Ein gepflasterter Weg läuft zwischen Findlingen und den Backsteinfronten des äußeren Rings um die Hauptburg.']}},()=>{k.lid([[14.4,-3.4],[32.4,20.8],[43,26],[39.6,37.6],[42.4,40.2],[59.4,28.8],[86.2,5.4],[78,-1],[75.6,-1],[51,22.6],[43.6,20.8],[33.6,10.4],[37.4,6.6],[27.4,-3.2],[51.6,-27],[45.2,-24.8],[36,-25.6]],12.92)})

  /* ---- Earthworks, moat and bridges ---- */
  story(['Earthworks','Wälle'],['Ramparts of earth behind a front of stone, with bastions and a moat, surround the castle on the side of the land.','Erdwälle hinter einer Steinfront, mit Bastionen und einem Graben, umgeben die Burg auf der Landseite.'],()=>{
    wall(FORT.slice(1,25),{top:4.9,thick:1,y0:.5,low:2.6,many:1.5,back:0,ink:'#8d8a82'})
    const crest=FORT.slice(1,25),rim=i=>{const a=face(crest[Math.max(0,i-1)],crest[Math.max(1,i)]).n,b=face(crest[Math.min(i,crest.length-2)],crest[Math.min(i+1,crest.length-1)]).n,s=[a[0]+b[0],a[1]+b[1]],l=Math.max(.7,(s[0]*s[0]+s[1]*s[1])/2),x=crest[i][0]-s[0]/l*6,z=crest[i][1]-s[1]/l*6;return [x,ground(x,z)+.12,z]};k.using({ink:'#7b8c48',kind:EARTH,loose:true},()=>{for(let i=0;i<crest.length-1;i++){const f=face(crest[i],crest[i+1]);put([n.at(f,0,4.86,-.8),n.at(f,f.long,4.86,-.8),rim(i+1),rim(i)],[0,1,0]);if(i%3)continue;loose('#7d8748',LEAVES,()=>{for(let u=1;u<f.long;u+=2.4)k.cone(...f.at(u,-1.6),.7,.15,4.7,5.6,5)})}})
    const [x,z]=[118,44],y=ground(x,z);loose('#f2f1ec',PLAIN,()=>k.cone(x,z,.12,.06,y,y+17,8));const p=[[0,16.6],[2.8,16.3],[2.8,14.7],[0,15]].map(([u,v])=>[x+u*.8,y+v,z+u*.6]);loose('#f0f0ee',CLOTH,()=>{k.polygon(p);k.polygon([...p].reverse())});for(const s of [.03,-.03])loose('#27498c',CLOTH,()=>{const q=(u0,u1,v0,v1)=>put([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[x+u*.8-s*.6,y+v-u*.1,z+u*.6+s*.8]),[-s*.6,0,s*.8]);q(0,2.8,15.55,16);q(.8,1.25,15,16.6)})
  })
  story(['Moat and bridges','Graben und Brücken'],['The moat between walls of stone opens to the lake at both ends. Wooden bridges cross it.','Der Graben zwischen Steinmauern öffnet sich an beiden Enden zum See. Holzbrücken führen hinüber.'],()=>{
    n.quays([[MOAT,STRIP]],{sea:0,top:BANK+.06,edge:EDGE,wall:'#8f8b82',cope:'#a19c90'})
    for(const [a,b,w,y] of [[[-60.6,-45.4],[-41.4,-26.6],4.2,5.2],[[-56.4,57],[-43.4,46.2],5,3.5],[[79.6,121],[74.6,107.6],5,3.6],[[-19,-123.4],[-6.6,-116.6],3.4,3.5],[[146.6,49.6],[152.4,63.4],3,3.3]]){const f=face(a,b);k.using({ink:'#8d8069',kind:WOOD},()=>k.box(f.frame(f.long/2),f.long,w,y-.35,y));loose('#75674f',WOOD,()=>{for(const s of [-w/2+.1,w/2-.1]){for(const h of [.55,1.15])k.beam(n.at(f,0,y+h,s),n.at(f,f.long,y+h,s),.14);for(let u=.2;u<=f.long;u+=(f.long-.4)/Math.ceil(f.long/2.4))k.beam(n.at(f,u,y-.3,s),n.at(f,u,y+1.25,s),.18)}for(let u=f.long*.3;u<f.long*.8;u+=f.long*.4)for(const s of [-w*.35,0,w*.35])k.beam(n.at(f,u,-1.6,s),n.at(f,u,y-.3,s),.36);})}
    // The way up between two walls.
    wall([[-41,-26],[-24.8,-10.6]],{top:7.8,thick:.9,y0:2,low:4,many:1.4,back:1.4});wall([[-22.6,-13.6],[-38.4,-29]],{top:7.8,thick:.9,y0:2,low:4,many:1.4,back:1.4})
  })
  story(['Board fence and prison','Bretterzaun und Gefängnis'],['The castle was a prison. Its brick buildings stand beside the way, behind a red board fence on a base of stone.','Die Burg war Gefängnis. Dessen Backsteinbauten stehen neben dem Weg, hinter einem roten Bretterzaun auf einem Steinsockel.'],()=>{
    const path=[[-24.8,-6.4],[-19.1,1],[-8.7,14.7],[-5.9,17.3],[38,58],[55.7,73.3]];for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]),c=Math.ceil(f.long/3);k.using({ink:'#8d8a82',kind:RUBBLE},()=>k.box(f.frame(f.long/2),f.long,.9,5,8.2));for(let j=0;j<c;j++)k.using({ink:j%4?'#8f5a4a':'#834f42',kind:WOOD},()=>k.box(f.frame((j+.5)*f.long/c),f.long/c-.03,.22,8.2,10.7));loose('#5e342b',WOOD,()=>k.box(f.frame(f.long/2),f.long,.5,10.7,10.85))}
    const w={...none,w:1,h:1.7,kind:'round',frame:[PALE,.09],bars:[2,4,PALE],deep:.22},hip=(R,y0,y1,h,storeys,every=3.4)=>{const f=facesOf(R);k.using({ink:'#a56e58',kind:BRICK},()=>k.solid(R,y0,y1,{under:false,openings:f.flatMap(g=>storeys.flatMap(y=>rows(g,[[y,span(g.long,Math.max(1,Math.round((g.long-3)/every)),Math.min(2.4,g.long/2)),w]])))}));f.forEach(g=>loose('#915c48',PLAIN,()=>{ledge(g,0,g.long,y1-.4,.3,.25);ledge(g,0,g.long,y0+1.2,.2,.1)}));const o=grow(R,.5),q=f[0].long+f[2].long>f[1].long+f[3].long?0:1,t=(a,c)=>{const d=Math.hypot(c[0]-a[0],c[1]-a[1]),e=(f[q+1].long+f[(q+3)%4].long)/4;return [mix(a[0],c[0],e/d),y1+h,mix(a[1],c[1],e/d)]},[A,B]=[f[q+1],f[(q+3)%4]].map(g=>g.at(g.long/2)),[a,b]=[t(A,B),t(B,A)],e=i=>up(o[(i+q)%4],y1-.05),I='#55585d';sheet(I,e(0),e(1),a,b);sheet(I,e(1),e(2),a,a);sheet(I,e(2),e(3),b,a);sheet(I,e(3),e(0),b,b);return f}
    const P=hip([[5.9,67.9],[27.5,101.3],[39.2,93.7],[17.5,60.4]],6,19,4,[8,11.6,15.2]);hip([[1,76],[14.9,81.7],[17,76.4],[11.4,72]],6,17,2.6,[8,11.6]);hip([[27,86],[31.9,95],[41,89],[35.3,80.2]],6,17.6,2.8,[8,11.6]);loose('#b08a4a',PLAIN,()=>{for(const g of [P[3],P[1]])for(const u of [1,5,8.8,12.6])if(u<g.long)k.box(g.frame(u,-.2),1,1,19,21.6)});k.using({ink:'#a56e58',kind:BRICK},()=>k.box({x:23,z:80,ux:.54,uz:.84},2.4,1.6,20,25.6))
    hip([[-21.9,47],[-10.1,57.6],[6.8,46.7],[-4.5,29.2]],6,11.6,4.6,[8]);hip([[-39.4,20.2],[-26.4,30],[-13.4,16.4],[-24.6,-.9]],6,11.2,4.4,[8]);hip([[-38.6,29.4],[-26.4,47],[-18.4,44.7],[-20.2,24]],6,11.2,3.6,[8]);chimney(-8,42,13,18.4,1.2);chimney(-26,16,13,17.4,1.2)
  })

  /* ---- Life, trees and town ---- */
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<17;i++){const [x,z]=i<5?[36+k.roll()*5,26+k.roll()*9]:i<9?[21+k.roll()*2.4,-2+k.roll()*3]:[9+k.roll()*14,30+k.roll()*4+i-9];person(x,z,k.roll()*360,{coat:coats[i%5],y:i<9?12.96:ground(x,z)+.05})}
  // The way to the castle, the path on the shore.
  const way=(path,wide,ink,o=.06)=>loose(ink,PAVING,()=>{for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[-(b[1]-a[1])/l*wide/2,(b[0]-a[0])/l*wide/2],c=Math.ceil(l/2.5),p=(t,s)=>{const x=mix(a[0],b[0],t)+q[0]*s,z=mix(a[1],b[1],t)+q[1]*s;return [x,ground(x,z)+o,z]};for(let j=0;j<c;j++)for(const s of [-1,0])put([p(j/c,s),p((j+1)/c,s),p((j+1)/c,s+1),p(j/c,s+1)],[0,1,0])}})
  way([[-25,-9.4],[-15,2],[-3,15],[8,25],[20,37],[33,49.6],[42,56.4],[55,64],[62,74],[69,93],[75,107]],4.6,'#a19a8d',.1);way([[-6,-116],[14,-108],[32,-98],[52,-82],[74,-58],[92,-36],[106,-14],[120,8],[132,30],[146,49]],2.4,'#a7a39a');way([[36,48],[41,42],[37,33],[40,28]],4,'#a19a8d',.1)
  loose('#54595c',IRON,()=>{for(const [x,z] of [[52,-79],[74,-54],[91,-33],[105,-11],[119,11],[131,33],[32,-94]]){const y=ground(x,z);k.cone(x,z,.07,.05,y,y+4.2,6);k.using({ink:'#efece0',kind:PLAIN},()=>{k.cone(x,z,.12,.26,y+4.1,y+4.35,8);k.cone(x,z,.26,.05,y+4.35,y+4.6,8)})}})
  // Reeds along the shore.
  loose('#7d8c48',LEAVES,()=>{const s=LAKE.slice(9,17);for(let i=0;i<s.length-1;i++){const [a,b]=[s[i],s[i+1]],c=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.1);for(let j=0;j<c;j++){const t=(j+k.roll())/c;k.cone(mix(a[0],b[0],t)+(k.roll()-.3)*1.6,mix(a[1],b[1],t)+(k.roll()-.6)*1.6,.45,.08,-.3,.7+k.roll()*.7,5,{under:false})}}})
  for(const [x,z,h,kind] of [[-30,-60,12],[-150,10,14],[-142,30,13],[-132,60,14],[-120,82,13],[-90,120,14],[-64,150,13],[-20,170,14],[10,186,13],[60,160,13],[92,142,14],[120,140,13],[170,90,12,'fir'],[175,96,14,'fir'],[180,90,13,'fir'],[178,100,12,'fir'],[185,97,14,'fir'],[205,80,9],[212,86,8],[170,130,13],[186,150,14],[190,180,13],[80,80,10],[104,84,9]])tree(x,z,{h,...kind?{kind}:{}})
  const taken=town.houses.map(h=>h.rings[0][0]),wood=(c,box,h0,h1)=>{for(let i=0;i<c;i++){const x=box[0]+k.roll()*(box[2]-box[0]),z=box[1]+k.roll()*(box[3]-box[1]);if(within(LAKE,x,z)||far(LAKE,x,z)<3||taken.some(([a,b])=>Math.hypot(a-x,b-z)<15))continue;tree(x,z,{h:mix(h0,h1,k.roll()),kind:k.roll()<.35?'spruce':'crown',ink:['#4a6239','#5a7044','#6d7d45','#3f5735'][i%4]})}}
  wood(380,[345,-130,415,300],8,16);wood(330,[-415,-410,-150,-60],8,15);wood(240,[-415,180,-150,415],8,14);wood(160,[-120,200,190,415],8,14)
  const mine=[[-60,-64],[-122,2],[-50,58],[-14,130],[24,156],[78,122],[146,114],[132,66],[160,56],[110,-30],[54,-94],[-12,-134]]
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:0,clear:(x,z)=>within(mine,x,z)||Math.abs(x)<EDGE&&Math.abs(z)<EDGE&&(within(LAKE,x,z)||far(LAKE,x,z)<4)||ground(x,z)<.4,tree,roofs:[['#7c4f42',TILES],['#4a4a4f',SLATE],['#6d6a66',SLATE],['#8a5a4a',TILES]],walls:['#d9cfb8','#a97d65','#e2ddd0','#b0806b','#d8c08e','#cfc6b6']})
}

export const castle={
  id:'hame',name:['Häme Castle','Burg Häme'],place:['Finland','Finnland'],spot:[24.4588,61.0036],zero:78,dem:'hame',usual:2025,seed:91,reach:210,sea:{y:0,ink:'#34474f'},
  soil:{uGrass:'#728a45',uDry:'#8b9254',uSoil:'#827a5c',uRock:'#7f7a70',uTree:'#4a6030'},sun:[118,38],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The brick castle on the lake with its outer ring and earthworks, after the restoration of 1952 to 1988.','Die Backsteinburg am See mit ihrem äußeren Ring und den Wällen, nach der Restaurierung von 1952 bis 1988.']]],
  home:[[56,15,-4],68,11,150],cover:[[58,17,-6],62,9,125],mini:{view:[[50,8,-2],60,30,190],foot:-2},
  sights:[
    [['Front to the lake','Seefront'],[74,14,-10],58,7,105],[['Keep','Hauptburg'],[52,24,-4],100,20,75],[['From the town','Von der Stadt'],[24,16,0],262,24,110],[['Entrance','Eingang'],[20,13,26],232,12,50],
    [['Round gun tower','Runder Geschützturm'],[105,10,14],120,8,60],[['Inner court','Innenhof'],[50,18,-4],130,64,46],[['Moat and bridge','Graben und Brücke'],[-46,5,-28],300,12,70],[['Castle and earthworks','Burg und Wälle'],[30,6,20],80,36,330]
  ],
  cuts:[],
  story:[
    ['According to tradition Birger Jarl founded the castle. It was built before 1400 as a square castle, and in the 15th century it was enlarged with four wings and corner towers of brick. The fronts of the court have rich ornament of brick.','Der Überlieferung nach gründete Birger Jarl die Burg. Sie wurde vor 1400 als quadratische Kastellburg gebaut und im 15. Jahrhundert mit vier Flügeln und Ecktürmen aus Backstein erweitert. Die Hoffronten tragen reichen Backsteinschmuck.'],
    ['Until the 17th century the castle was the seat of the administration of Häme, then a fortress and a prison. It was restored between 1952 and 1988 and is a museum today.','Bis ins 17. Jahrhundert war die Burg Verwaltungssitz von Häme, danach Festung und Gefängnis. Sie wurde von 1952 bis 1988 restauriert und ist heute Museum.'],
    ['The town of Hämeenlinna, Tavastehus in Swedish, lies beside it. The composer Jean Sibelius was born there.','Neben ihr liegt die Stadt Hämeenlinna, schwedisch Tavastehus. Dort wurde der Komponist Jean Sibelius geboren.']
  ],
  themes:[],
  sources:[['lex.dk: Hämeenlinna','https://lex.dk/H%C3%A4meenlinna'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, earthworks, moat and shore follow the outlines in OpenStreetMap. Heights were read from photographs taken across the lake and from the air, fitted to the plan. Expected error of the heights: about one to two metres. The ornament of the inner court is shown in a simpler, regular order, and rooms inside are not shown. The town follows the map, its fronts are simplified.','Burg, Wälle, Graben und Ufer folgen den Umrissen in OpenStreetMap. Höhen wurden aus Fotografien über den See und aus der Luft abgelesen, die an den Plan angepasst wurden. Erwarteter Fehler der Höhen: etwa ein bis zwei Meter. Der Schmuck des Innenhofs ist vereinfacht und regelmäßig dargestellt, Innenräume sind nicht gezeigt. Die Stadt folgt der Karte, ihre Fassaden sind vereinfacht.'],
  land,build
}
