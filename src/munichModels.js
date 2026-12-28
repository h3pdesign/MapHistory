import {box,chariot,column,cornice,dome,drum,extrude,gable,hip,pediment,put,side,skirt,statue,back,ARCADE,ASHLAR,FRENCH,GOTHIC,LATTICE,MERLONS,SHINGLES,WINDOWS} from './cityModel.js'
import {at,balustrade,cross,facing,four,house,lathe,move,onion,pane,rim,simple,storey} from './saxonModels.js'
import {berlinShapes,GRANITE} from './berlinModels.js'
import {block,both,figures,flat,looking,portico,ribs,steps} from './cityBlocks.js'

// The great buildings of Munich between 1700 and 1942, for src/munich3d.js. Measures are metres from the middle `at` of a building,
// along the direction `turn` (clockwise from north) and to its right. Outlines and heights come from the survey of Bavaria (LoD2),
// what is gone from published figures, the rest from photographs. o.year chooses the state of a building.
const tau=Math.PI*2,BRICK=[.64,.38,.28],YELLOW=[.87,.73,.46],LIMESTONE=[.74,.71,.62],TUFF=[.60,.57,.49],CREAM=[.88,.82,.68]
// A picture on the wall that looks along the first direction, `a` metres before the middle.
const face=(m,e,b0,b1,a,y0,y1,ink,kind,wide,high)=>pane(m,side(back(e)),-b1,-b0,a,y0,y1,ink,kind,wide,high)
// The face of a clock: a round picture with its hands, `a` metres before the middle.
const dial=(m,e,a,y,r,ink=CREAM)=>{const p=(t,q,o=0)=>put(e,a+o,-q*Math.sin(t),y+q*Math.cos(t));for(let i=0;i<16;i++){const s=i/16*tau,t=(i+1)/16*tau;m.tri(p(0,0),p(s,r),p(t,r),ink);m.quad(p(s,r*.86,.03),p(s,r,.03),p(t,r,.03),p(t,r*.86,.03),'gilt')}for(const [t,l] of [[-1.1,.55],[.5,.8]])m.quad(p(t+1.57,r*.06,.05),p(t+.06,r*l,.05),p(t-.06,r*l,.05),p(t-1.57,r*.06,.05),'gilt')}
const wing=(m,f,a0,a1,b0,b1,y,h,ridge,ink,o)=>block(m,f,a0,a1,b0,b1,y,h,ink,{slope:ridge-h,roof:'tile',bay:4.4,...o})
const corners=(f,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(p=>at(f,...p))
const octagon=(m,p,r,y0,y1,ink,kind,storeys)=>drum(m,p.x,p.z,r,r,y0,y1,ink,8,kind,8,storeys)
// The end of a choir: walls on half an octagon and the roof that leans on its nave.
function apse(m,f,a,s,long,y,h,top,ink,{kind=GOTHIC,roof='tile',flatTop}={}){
  const way=[[a,-s],[a+long*.45,-s],[a+long,-s*.42],[a+long,s*.42],[a+long*.45,s],[a,s]],ring=way.map(p=>at(f,...p))
  extrude(m,{ring,holes:[]},y-skirt,y+h,ink,null,kind,6,h-2,y+1)
  for(let i=1;i<way.length;i++){const p=q=>put(f,q[0],q[1]*1.03,y+h),t=put(f,flatTop??a,0,y+top);m.tri(p(way[i]),p(way[i-1]),t,roof)}
}
const buttresses=(m,f,a0,a1,n,s,y,h,ink)=>{for(let i=0;i<=n;i++)both(q=>box(m,f,a0+i*(a1-a0)/n-.6,a0+i*(a1-a0)/n+.6,q*(s+.7)-.8,q*(s+.7)+.8,y-skirt,y+h,ink))}
// A tower of several storeys with a dome-like cap and a lantern, as Munich's baroque has them.
function tower(m,t,s,y,h,ink,{cap='copper',n=4,body=.72,glass=LATTICE,clock}={}){
  const top=y+h*body;for(let i=0;i<n;i++)storey(m,t,s*(1-i*.03),i?y+h*body*i/n:y-skirt,y+h*body*(i+1)/n,ink,{glass,open:.4})
  if(clock)for(const g of four(t))dial(m,g,s*.97+.2,top-h*body/n*.36,s*.45)
  lathe(m,t.x,t.z,[[s*1.2,top],[s*1.12,top+h*.03,cap],[s*.95,top+h*.08,cap],[s*.55,top+h*.12,cap],[s*.5,top+h*.17,cap,ARCADE,8],[s*.6,top+h*.175,cap],[s*.42,top+h*.21,cap],[.2,top+h*.235,cap],[0,y+h,'gilt']],12)
}
// A gable with steps, across the first direction.
function stepped(m,f,a,s,y,rise,ink,n=5,thick=.9){for(let i=0;i<n;i++)box(m,f,a-thick,a+thick,-s*(1-i/n),s*(1-i/n),y+rise*i/n,y+rise*(i+1)/n+.5,ink)}
const turret=(m,p,r,y0,y1,top,ink,roof='tile',n=8)=>{drum(m,p.x,p.z,r,r,y0,y1,ink,n,WINDOWS,n);drum(m,p.x,p.z,r*1.12,0,y1,top,roof,n)}
// A bronze or marble figure on a column.
const onColumn=(m,x,z,r,y0,y1,h,ink,gold='gilt')=>{column(m,x,z,r,y0,y1,ink,12);statue(m,x,z,y1+.4,h,gold)}

// The cathedral of Our Lady, 1468 to 1488, its two towers with the caps of 1525.
function cathedral(m,f,y,h){
  const E=29,s=19.2;box(m,f,-40,30,-s,s,y-skirt,y+E,BRICK,null,GOTHIC,6.6,E-3,y+1);cornice(m,f,-40,30,-s,s,y+E-.8,.4,.8,BRICK);buttresses(m,f,-32,28,9,s,y,E-3,BRICK)
  gable(m,f,-39,30,-s-.5,s+.5,y+E,25,'tile',BRICK,SHINGLES);apse(m,f,30,s,24,y,E,54,BRICK)
  both(k=>{const t=move(f,-45,k*13),{x,z}=t;box(m,t,-6.8,6.8,-6.8,6.8,y-skirt,y+9,BRICK,BRICK)
    for(let i=0;i<5;i++){const y0=y+9+i*11.4,s_=6.6-i*.07;box(m,t,-s_,s_,-s_,s_,y0,y0+11.4,BRICK);cornice(m,t,-s_,s_,-s_,s_,y0+10.8,.3,.6,CREAM);for(const g of four(t))both(j=>face(m,g,j*2.2-.7,j*2.2+.7,s_+.08,y0+1.6,y0+9.6,BRICK,GOTHIC))}
    octagon(m,t,6.3,y+66,y+82,BRICK,GOTHIC);for(const g of four(t))dial(m,g,6.1,y+70.4,2.1);cornice(m,t,-5.6,5.6,-5.6,5.6,y+65.6,.7,.8,CREAM)
    lathe(m,x,z,[[6.4,y+82],[6.6,y+83,CREAM],[6.2,y+83.2,'copper'],[6.6,y+85.2,'copper'],[6.4,y+88,'copper'],[5.2,y+90.6,'copper'],[2.9,y+92.8,'copper'],[1.4,y+94.4,'copper'],[1.1,y+95.6,'copper'],[1,y+97.2,'gilt'],[0,y+h,'gilt']],20)})
  box(m,f,-49,-39,-6.4,6.4,y-skirt,y+30,BRICK);gable(m,f,-49.5,-39,-6.8,6.8,y+30,11,'tile',BRICK,SHINGLES);const w=back(f);face(m,w,-3,3,49.1,y,y+11,'shade',ARCADE);face(m,w,-2.4,2.4,49.1,y+14,y+27,BRICK,GOTHIC)
}
// The palace of the dukes, electors and kings. Klenze built its fronts to the square and to the garden between 1826 and 1842.
function residence(m,f,y,h,year){
  const old=[.80,.74,.63],w=back(side(f));wing(m,f,-68,82,-124,-108,y,19,27,old,{rows:3});both(k=>{const a=k*24;box(m,f,a-4,a+4,-125.4,-123,y-skirt,y+11,LIMESTONE,LIMESTONE);pane(m,back(f),-a-2,-a+2,125.5,y,y+7.4,'shade',ARCADE);both(j=>statue(m,...at(f,a+j*5.4,-126.4),y+1.4,2.2,'bronze',{fine:false}))})
  wing(m,f,-2,10,-107,-34,y,19,27,old);wing(m,f,8,66,-41,-27,y,19,27,old);wing(m,f,-52,-40,-104,-34,y,14,22,old,{rows:2});wing(m,f,-64,-14,-40,-28,y,14,23,old,{rows:2});wing(m,f,-40,-14,-104,-93,y,14,20,old,{rows:2})
  // The tower of 1615 between the courts, and Albrecht's octagonal court of fountains.
  const t=move(f,3,-35);box(m,t,-4.4,4.4,-4.4,4.4,y,y+32,old,old,WINDOWS,4,6,y);cornice(m,t,-4.4,4.4,-4.4,4.4,y+31.4,.5,.7,LIMESTONE);octagon(m,t,4.1,y+32,y+38,old,ARCADE);lathe(m,t.x,t.z,[[4.6,y+38],...onion(3.4,y+38.4,7,'copper'),[0,y+47,'gilt']],12)
  // The Antiquarium runs askew between two courts.
  {const q=move(f,-47,-4),c=Math.cos(-.80),s=Math.sin(-.80),g={...q,ux:f.ux*c-f.uz*s,uz:f.uz*c+f.ux*s};wing(m,g,-36,36,-8,8,y,14,23,old,{rows:2})}
  wing(m,f,4,14,-20,50,y,14,19,old,{rows:2});wing(m,f,-62,4,43,52,y,14,18,old,{rows:2});wing(m,f,-72,-62,8,46,y,15,22,old,{rows:2})
  if(year>=1755)wing(m,f,-118,-76,50,88,y,24,32,CREAM,{rows:2})
  if(year<1826){
    wing(m,f,-98,-84,-106,16,y,12,19,old,{rows:2});wing(m,f,70,82,-108,38,y,15,23,old,{rows:3});if(year<1751){wing(m,f,40,82,60,110,y,16,27,old,{rows:3});for(const [a,b] of [[82,60],[82,110],[40,110]])turret(m,move(f,a,b),6,y-skirt,y+20,y+34,old)}
    return
  }
  // The king's building, after the palaces of Florence, and the hall building to the garden.
  const k=[.72,.66,.52];box(m,f,-101,-79,-105,23,y-skirt,y+23,k,'lead',FRENCH,6.1,11.4,y);cornice(m,f,-101,-79,-105,23,y+22,.8,1.2,k);box(m,f,-101,-79,-76,-6,y+23,y+33,k,null,ARCADE,6.1,9,y+23);cornice(m,f,-101,-79,-76,-6,y+32,.9,1.2,k);hip(m,side(f),-76.4,-5.6,78.6,101.4,y+33.2,2.6,'copper',SHINGLES)
  for(let i=0;i<3;i++)face(m,back(f),41-6+i*6-1.6,41-6+i*6+1.6,101.1,y,y+7,'shade',ARCADE)
  if(year<1842)wing(m,f,70,82,-108,38,y,15,23,old,{rows:3});else{
    box(m,f,72,93,-108,112,y-skirt,y+20,CREAM,null,LATTICE,5.2,9.6,y);cornice(m,f,72,93,-108,112,y+19.2,.7,1,CREAM);hip(m,side(f),-108,112,-93.4,-71.6,y+20.2,4.4,'copper',SHINGLES)
    box(m,f,70,95,-40,40,y-skirt,y+25,CREAM,null,ARCADE,6,12,y);cornice(m,f,70,95,-40,40,y+24,.8,1.2,CREAM);hip(m,side(f),-40.4,40.4,-95.4,-69.6,y+25.2,4.4,'copper',SHINGLES);both(j=>{const b=j>0?104:-124;box(m,f,70,94,b,b+20,y-skirt,y+25,CREAM,null,LATTICE,5,8,y);cornice(m,f,70,94,b,b+20,y+24,.7,1,CREAM);hip(m,f,69.6,94.4,b-.4,b+20.4,y+25.2,3.4,'copper',SHINGLES)})
    box(m,f,95,101,-23,23,y-skirt,y+1,LIMESTONE);for(let i=0;i<10;i++){const b=-21+i*42/9;box(m,f,99,100.4,b-.8,b+.8,y,y+9.6,LIMESTONE);column(m,...at(f,99.6,b),.8,y+11.4,y+20.6,LIMESTONE,10);statue(m,...at(f,99.6,b),y+22.6,3.2,LIMESTONE,{fine:false})}box(m,f,95,100.6,-22.4,22.4,y+9.6,y+11.4,LIMESTONE);box(m,f,95,100.6,-22.4,22.4,y+20.6,y+22.6,LIMESTONE)
    wing(m,f,12,72,78,92,y,19,24,CREAM);wing(m,f,-10,13,52,92,y,20,27,CREAM,{rows:2})
  }
  // The court church of All Saints with its round gable.
  if(year>=1837){const c=move(f,-45,72);box(m,c,-9,9,-20,20,y-skirt,y+17,TUFF,null,ARCADE,6,15,y);gable(m,side(c),-20,20,-9.4,9.4,y+17,5,'copper',TUFF,SHINGLES);box(m,c,-14,14,-14,14,y-skirt,y+10,TUFF,'copper',ARCADE,6,9,y);face(m,side(c),-3,3,20.1,y+8,y+14,CREAM)}
}
// Hauberrisser's town hall. The part in the east came first, in brick; from 1906 the whole stands around its courts.
function newhall(m,f,y,h,whole){
  const w=whole?-56:1,brick=[.60,.42,.33],row=(a0,a1,b0,b1,ink)=>{const g=a1-a0>b1-b0?f:side(f),q=g===f?[a0,a1,b0,b1]:[b0,b1,-a1,-a0];box(m,f,a0,a1,b0,b1,y-skirt,y+5.6,TUFF,null,ARCADE,4.4,5.4,y);box(m,f,a0,a1,b0,b1,y+5.6,y+21,ink,null,GOTHIC,2.9,5.1,y+5.6);cornice(m,f,a0,a1,b0,b1,y+20.2,.5,.8,TUFF);hip(m,g,...q,y+21,8,'slate',SHINGLES)}
  row(-42,-27,w,47,whole?TUFF:brick);row(31,44,w,47,TUFF);row(-28,32,34,47,brick);row(-28,32,w,w+13,whole?TUFF:brick);if(whole){row(-28,32,-8,4,brick);row(-28,32,-34,-24,TUFF);row(-2,8,-44,36,brick)}
  // Gables and dormers over the front to Marienplatz.
  const e=back(f),gab=(b,s,rise)=>{box(m,e,41,43.4,-b-s,-b+s,y-skirt,y+21,TUFF,null,GOTHIC,2.6,5.1,y);stepped(m,move(e,0,-b),42.2,s,y+21,rise,TUFF,5)}
  const spots=whole?[[41,5.4,13],[24,4,10],[10,4,10],[-46,5.4,13],[-4,3,8]]:[[41,5.4,13],[24,5,12],[7,5.4,13]];for(const [b,s,r] of spots)gab(b,s,r)
  for(let b=w+3;b<46;b+=4.6){const t=at(f,-42.4,b);drum(m,...t,.35,0,y+20.6,y+25.6,TUFF,4);drum(m,...at(f,44.4,b),.35,0,y+20.6,y+25,TUFF,4)}
  both(j=>{if(j<0&&!whole)return;const t=move(f,-41,j*46.6+(j<0?-9:0));turret(m,t,2.7,y+5,y+25,y+37,TUFF,'copper')})
  if(!whole){const t=move(f,-34,24);drum(m,t.x,t.z,1.8,1.6,y+27,y+33,'copper',8,ARCADE,8);drum(m,t.x,t.z,2,0,y+33,y+41,'copper',8);return}
  const t=move(f,-38.6,-22),s=5.2;box(m,t,-s,s,-s,s,y-skirt,y+50,TUFF,TUFF,GOTHIC,3.4,8,y);for(const i of [-1,1])for(const j of [-1,1]){const c=move(t,i*s,j*s);box(m,c,-.8,.8,-.8,.8,y,y+52,TUFF,null);drum(m,c.x,c.z,1.2,0,y+52,y+60,TUFF,6)}
  // The bay with the carillon.
  const g=back(t);box(m,g,s,s+2.2,-3,3,y+24,y+37,TUFF,'copper');for(const q of [25,31]){face(m,g,-2.4,2.4,s+2.25,y+q,y+q+5,'shade',ARCADE);for(let i=0;i<5;i++)statue(m,...at(g,s+2.6,i*.9-1.8),y+q+.2,1.9,i%2?'gilt':'blue',{fine:false})};for(const q of four(t))dial(m,q,s+.2,y+45.6,2.2)
  cornice(m,t,-s,s,-s,s,y+49.4,.8,1,TUFF);octagon(m,t,4.1,y+50,y+65,TUFF,GOTHIC);cornice(m,t,-3.8,3.8,-3.8,3.8,y+64.4,.5,.8,TUFF);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;drum(m,t.x+4*Math.cos(a),t.z+4*Math.sin(a),.6,0,y+65,y+71,TUFF,4)}drum(m,t.x,t.z,3.2,.5,y+65,y+h-4,TUFF,8,GOTHIC,8,3);statue(m,t.x,t.z,y+h-4,4,'copper')
}
// The hall of 1480 over the passage to the Tal, and the tower of the Talburg gate beside it.
function oldhall(m,f,y,h,year){
  const g=f,late=year>=1862,ink=late?CREAM:[.86,.80,.70];box(m,g,-14,14,-8.5,8.5,y-skirt,y+14,ink,null,GOTHIC,4.6,6.6,y+7);gable(m,g,-14,14,-8.8,8.8,y+14,12,'tile',ink,SHINGLES)
  both(s=>{stepped(m,g,s*14,8.6,y+14,13,ink,6,.5);const e=s>0?g:back(g);both(k=>face(m,e,k*4.4-2.1,k*4.4+2.1,14.1,y,y+5.4,'shade',ARCADE));if(late)both(k=>turret(m,move(g,s*14,k*8.4),1.1,y+9,y+18,y+23,ink,'copper'))})
  const a=(18.2-42.9)*Math.PI/180,t=move({...f,ux:f.ux*Math.cos(a)-f.uz*Math.sin(a),uz:f.uz*Math.cos(a)+f.ux*Math.sin(a)},-18,-8);box(m,t,-4.2,4.2,-4.2,4.2,y-skirt,y+35,ink,ink,WINDOWS,4,7,y);cornice(m,t,-4.2,4.2,-4.2,4.2,y+34.4,.5,.7,ink);for(const q of four(t))dial(m,q,4.3,y+30.4,2,'blue')
  both(i=>both(j=>turret(m,move(t,i*4,j*4),.9,y+31,y+38,y+42,ink,'tile')));drum(m,t.x,t.z,5.4,0,y+35,y+h,late?'tile':'copper',4)
}
// St Peter's: the Gothic front with its one tower between two stumps, and the choir with three round ends of 1636.
function peter(m,f,y,h){
  const ink=[.84,.76,.62];box(m,f,-31,18,-13.5,13.5,y-skirt,y+13,ink,null,LATTICE,6,10,y+1);both(s=>{const p=(a,b,q)=>put(f,a,b*s,y+q),v=[p(-31,13.8,13),p(18,13.8,13),p(18,6.6,19),p(-31,6.6,19)];s>0?m.quad(...v,'tile',SHINGLES,24,6):m.quad(v[1],v[0],v[3],v[2],'tile',SHINGLES,24,6)})
  box(m,f,-31,18,-6.8,6.8,y+12,y+25,ink,null,LATTICE,6,6,y+19);gable(m,f,-31,20,-7.2,7.2,y+25,11,'tile',ink,SHINGLES)
  for(const [a,b] of [[24,0],[17,10],[17,-10]]){const [x,z]=at(f,a,b);drum(m,x,z,8.6,8.6,y-skirt,y+22,ink,20,LATTICE,12);drum(m,x,z,9,0,y+22,y+31,'copper',20)}
  box(m,f,-39,-31,-12.6,12.6,y-skirt,y+30,ink,null,GOTHIC,6,14,y+2);gable(m,side(f),-13,13,30.6,39.4,y+30,8,'tile',ink,SHINGLES)
  const t=move(f,-35,0),s=5;box(m,t,-s,s,-s,s,y+20,y+60,ink,null,GOTHIC,5,10,y+20);for(const q of four(t))both(j=>face(m,q,j*2.3-1.3,j*2.3+1.3,s+.12,y+51.6,y+54.2,'shade'));for(const q of four(t))dial(m,q,s+.2,y+46,1.9)
  // The gallery that everybody climbs to, and the lantern with its obelisk.
  cornice(m,t,-s,s,-s,s,y+60,1.1,.9,ink);const r=s+1.1;for(const q of four(t))face(m,q,-r,r,r,y+60.9,y+62.1,'dark',MERLONS,18,1);octagon(m,t,3.9,y+60.6,y+71,ink,ARCADE);lathe(m,t.x,t.z,[[4.4,y+71],[4.2,y+73,'copper'],[3,y+76,'copper'],[2,y+77.4,'copper'],[1.9,y+81,'copper',ARCADE,8],[2.3,y+81.4,'copper'],[1.2,y+84,'copper'],[.3,y+h-3.4,'copper']],12);cross(m,t.x,t.z,y+h-3.6,3.6,side(f))
}
// The church of the Theatines, 1663 to 1690, with the front of 1768.
function theatine(m,f,y,h,year){
  const ink=year<1768?[.78,.70,.56]:YELLOW;box(m,f,-24,36,-13.6,13.6,y-skirt,y+18,ink,'copper',LATTICE,6,16,y);box(m,f,-24,36,-8.6,8.6,y+17,y+27,ink,null,LATTICE,6,8,y+18);gable(m,f,-25,36,-9,9,y+27,7,'tile',ink,SHINGLES);box(m,f,-15,4,-18.4,18.4,y-skirt,y+27,ink,null,LATTICE,6,13,y);gable(m,side(f),-18.8,18.8,-4.4,15.4,y+27,6.5,'tile',ink,SHINGLES)
  const k=at(f,-25,0);drum(m,...k,8.6,8.6,y-skirt,y+26,ink,16,LATTICE,10);drum(m,...k,9,0,y+26,y+33,'tile',16)
  const {x,z}=move(f,-5.6,0);lathe(m,x,z,[[10.4,y+30],[10.4,y+33,ink],[9.6,y+33,ink],[9.6,y+46,ink,LATTICE,8],[10.8,y+47,ink],[10.6,y+48,ink]],24);for(let i=0;i<16;i++)column(m,x+10.2*Math.cos((i+.5)/16*tau),z+10.2*Math.sin((i+.5)/16*tau),.45,y+33,y+46,ink,6,false);dome(m,x,z,10.2,y+48,13,'copper',24);ribs(m,x,z,10.2,y+48,13,8,'copper');lathe(m,x,z,[[2,y+60],[2,y+65,ink,ARCADE,8],[2.6,y+65.6,'copper'],[1,y+68,'copper'],[.3,y+h-3,'gilt']],12);cross(m,x,z,y+h-3.2,3.2,side(f))
  both(s=>{const t=move(f,33,s*20.4),q=5.3;for(let i=0;i<4;i++)storey(m,t,q*(1-i*.02),i?y+i*13:y-skirt,y+(i+1)*13,ink,{open:.4,glass:i<3?LATTICE:ARCADE});for(const g of four(t))both(j=>drum(m,...at(g,5.5,j*4.4),1.3,.2,y+52,y+56,LIMESTONE,8));lathe(m,t.x,t.z,[[5.7,y+52],[5.3,y+54,'copper'],[4.6,y+57.4,'copper'],[2.4,y+59.4,'copper'],[1.7,y+60,'copper'],[1.7,y+62.6,'copper',ARCADE,6],[2,y+63,'copper'],[0,y+66.4,'gilt']],16)})
  // Cuvilliés drew the front between the towers.
  box(m,f,34,38.6,-15.2,15.2,y-skirt,y+22,ink,ink,null,3,3,y);cornice(m,f,34,38.6,-15.2,15.2,y+20.8,.8,1.2,LIMESTONE);if(year>=1768){for(const b of [-13,-7.4,7.4,13])column(m,...at(f,39.4,b),.9,y+1,y+20.6,LIMESTONE,10);both(s=>face(m,f,s*10.2-1.4,s*10.2+1.4,38.8,y+3,y+9,LIMESTONE,ARCADE))}face(m,f,-2.4,2.4,38.8,y,y+9,'shade',ARCADE)
  box(m,f,34,38,-8.6,8.6,y+22,y+33,ink,ink,null,3,3,y);cornice(m,f,34,38,-8.6,8.6,y+32,.7,1,LIMESTONE);face(m,f,-2.2,2.2,38.2,y+24,y+31,ink,ARCADE);pediment(m,f,33.6,38.6,-9.2,9.2,y+33.2,5,'copper',LIMESTONE,'relief')
}
// St Michael's of the Jesuits, 1583 to 1597: the widest vault north of the Alps behind a gable full of dukes.
function michael(m,f,y){
  const ink=[.86,.80,.70],s=15;box(m,f,-40,16,-s,s,y-skirt,y+28,ink,null,LATTICE,6.6,13,y+1);gable(m,f,-40,17,-s-.5,s+.5,y+28,20,'tile',ink,SHINGLES);box(m,f,16,42,-8.5,8.5,y-skirt,y+27,ink,null,LATTICE,6,24,y+1);gable(m,f,15,42,-9,9,y+27,11,'tile',ink,SHINGLES);drum(m,...at(f,42,0),8.4,8.4,y-skirt,y+27,ink,14,LATTICE,7);drum(m,...at(f,42,0),8.8,0,y+27,y+38,'tile',14)
  const e=back(f);box(m,e,39,42,-s,s,y-skirt,y+28,ink,ink);for(const q of [9.4,18.6,27.4])cornice(m,e,39,42,-s,s,y+q,.5,.8,LIMESTONE)
  // Two doors of red marble with the archangel between them, windows and niches above.
  both(k=>{face(m,e,k*6.2-1.9,k*6.2+1.9,42.1,y,y+7.6,[.55,.27,.22],ARCADE)});statue(m,...at(e,43,0),y+1.6,4.2,'bronze');for(const [q,n] of [[10.6,6],[19.8,5]])for(let i=0;i<n;i++){const b=-s+2.8+i*(2*s-5.6)/(n-1);i%2===q>15?face(m,e,b-1.3,b+1.3,42.1,y+q+1,y+q+6.4,ink,LATTICE):statue(m,...at(e,42.6,b),y+q+.6,3.4,LIMESTONE,{fine:false})}
  for(const [y0,y1,w] of [[28.2,36,11.4],[36,43,6.6]]){box(m,e,39.6,41.8,-w,w,y+y0,y+y1,ink,ink);cornice(m,e,39.6,41.8,-w,w,y+y1-.8,.4,.8,LIMESTONE);both(k=>drum(m,...at(e,40.8,k*(w+1.4)),.9,.1,y+y0,y+y0+4.6,LIMESTONE,6));for(let i=0;i<(w>8?4:2);i++)statue(m,...at(e,42.2,(i-(w>8?1.5:.5))*w*.52),y+y0+.4,3.2,LIMESTONE,{fine:false})}
  pediment(m,e,39.6,41.9,-6.8,6.8,y+43,4.4,'tile',ink,ink);statue(m,...at(e,40.8,0),y+47.2,3,'gilt')
}
// The gates of the second ring of walls: one great tower or two small ones, with a wall and arches between them.
function towngate(m,f,y,{main,small,half,arches=1,low=11,tall=18,ink=BRICK,plastered,open=5}={}){
  const w=plastered||ink;if(main){box(m,f,-4.6,4.6,-17.4,-8.8,y-skirt,y+main-6,w,null,WINDOWS,4,6,y);hip(m,f,-5,5,-17.8,-8.4,y+main-6,6,'tile',SHINGLES);pane(m,f,-2.4,2.4,-8.7,y,y+7,'shade',ARCADE)}
  both(s=>{const t=move(f,s*half,small[0]);octagon(m,t,small[1],y-skirt,y+tall,w,WINDOWS,5);drum(m,t.x,t.z,small[1]+.5,small[1]+.5,y+tall,y+tall+1.4,w,8,MERLONS,16);if(small[2])drum(m,t.x,t.z,small[1]*.9,0,y+tall+.6,y+tall+small[2],'tile',8)})
  const b=small[0],L=half-small[1]*.8;box(m,f,-L,L,b-1.2,b+1.2,y+8.4,y+low,w);for(const g of [f,back(f)])pane(m,g,-L,L,g===f?b+1.3:1.3-b,y+low,y+low+1.4,w,MERLONS,Math.round(L),1)
  for(let i=0;i<=arches;i++){const a=-L+i*2*L/arches;box(m,f,a-.9,a+.9,b-1.2,b+1.2,y-3,y+8.4,w)}
  for(const g of [f,back(f)])for(let i=0;i<arches;i++){const a=-L+(i+.5)*2*L/arches,r=L/arches-.8;for(const k of [-1,1])m.tri(put(g,a+k*r,g===f?b+1.25:1.25-b,y+8.5),put(g,a+k*r,g===f?b+1.25:1.25-b,y+8.5-r*.7),put(g,a+k*r*.3,g===f?b+1.25:1.25-b,y+8.5),w)}
}
const steep=(m,p,r,y,h,ink)=>drum(m,p.x,p.z,r,0,y,y+h,ink,4)

const own={
  cathedral:(m,parts,h,y,o)=>cathedral(m,facing(o,parts),y,h),
  residence:(m,parts,h,y,o)=>residence(m,facing(o,parts),y,h,o.year),
  newhall:(m,parts,h,y,o)=>newhall(m,facing(o,parts),y,h,!o.part),
  oldhall:(m,parts,h,y,o)=>oldhall(m,facing(o,parts),y,h,o.year),
  peter:(m,parts,h,y,o)=>peter(m,facing(o,parts),y,h),
  theatine:(m,parts,h,y,o)=>theatine(m,facing(o,parts),y,h,o.year),
  michael:(m,parts,h,y,o)=>michael(m,facing(o,parts),y),
  // Holy Ghost: a Gothic hall church, its tower and lantern of 1730 at the choir, lengthened to the west in 1888.
  ghost:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.86,.78,.62],w=o.year<1888?-14:-30;box(m,f,w,20,-13,10.4,y-skirt,y+18,ink,null,GOTHIC,6,16,y+1);gable(m,f,w,20,-13.4,10.8,y+18,13,'tile',ink,SHINGLES);const g=move(f,0,-1.3);apse(m,g,20,11.7,8,y,18,31,ink);tower(m,move(f,27,-2.5),3.5,y,h,ink,{n:5,body:.7});if(o.year>=1888){const e=back(move(f,-30,-1.3));box(m,e,-.6,1.6,-12,12,y,y+20,ink);pediment(m,e,-1,1.8,-12,12,y+20,12,'tile',ink,ink);face(m,e,-2,2,1.8,y,y+8,'shade',ARCADE)}},
  // Gärtner's hall of the generals of 1844, after the Loggia dei Lanzi, open to the north.
  loggia:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,c=move(f,0,2),b=17;box(m,c,-9,-7.6,-b,b,y-2,y+19,CREAM);both(s=>box(m,c,-9,-5,s*b-.8,s*b+.8,y-2,y+19,ink));for(let i=0;i<4;i++){const q=-b+i*2*b/3;box(m,c,2,4,q-1.1,q+1.1,y+2.4,y+11,ink)}
    box(m,c,-9,4,-b-1,b+1,y-3,y+2.4,ink);steps(m,c,4,10,5.4,y,2.4,8,ink);const g=side(back(c));{const holes=[-1,0,1].map(i=>[i*2*b/3,4.6,y+15.6]),L=b+1.1;for(const i of holes){const [q,r,top]=i;for(let k=0;k<8;k++){const t0=k/8*Math.PI,t1=(k+1)/8*Math.PI,p=t=>[q+r*Math.cos(t),top-r+r*Math.sin(t)],[a0,h0]=p(t0),[a1,h1]=p(t1);for(const d of [4,2]){const v=(a,yy)=>put(g,a,d,yy);d===4?m.quad(v(a1,h1),v(a0,h0),v(a0,y+16),v(a1,y+16),ink):m.quad(v(a0,h0),v(a1,h1),v(a1,y+16),v(a0,y+16),ink)}m.quad(put(g,a0,4,h0),put(g,a1,4,h1),put(g,a1,2,h1),put(g,a0,2,h0),ink)}}box(m,c,2,4,-L,L,y+16,y+19,ink)}
    box(m,c,-9,4,-b-1,b+1,y+18.6,y+19.4,ink,'lead');cornice(m,c,-9,4,-b-1,b+1,y+19,.8,1.1,ink);for(let i=0;i<4;i++){const q=-b+i*2*b/3;statue(m,...at(c,3.4,q),y+20.4,2.2,ink,{fine:false})}balustrade(m,{ring:corners(c,-9,4,-b-1,b+1)},y+20,ink)
    both(s=>{const [x,z]=at(c,-1,s*11.4);box(m,move(c,-1,s*11.4),-1.3,1.3,-1.3,1.3,y+2.4,y+5.2,GRANITE);statue(m,x,z,y+5.2,4.2,'bronze',{turn:looking(f)})});if(o.year>=1892){box(m,move(c,-3,0),-1.4,1.4,-2.4,2.4,y+2.4,y+5,GRANITE);for(const q of [-1.3,0,1.3])statue(m,...at(c,-2.6,q),y+5,3.8,'bronze')}both(s=>{const p=move(c,8,s*7.2);box(m,p,-2,1.6,-.9,.9,y,y+2.2,ink);statue(m,...at(p,0,0),y+2.2,2,ink,{fine:false})})},
  // Gärtner's gate of victory of 1852 with Bavaria and four lions.
  victory:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,g=side(f),L=12,D=4;for(const [q,w] of [[-9.6,2.4],[-3.9,1.5],[3.9,1.5],[9.6,2.4]])box(m,g,q-w,q+w,-D,D,y-3,y+14,ink,null,ASHLAR,2,1.2,y);
    for(const [q,r,top] of [[-6.4,1.7,y+8.4],[0,2.7,y+12.4],[6.4,1.7,y+8.4]]){box(m,g,q-r-.2,q+r+.2,-D,D,top,y+14,ink);for(const e of [g,back(g)])for(const k of [-1,1]){const c=e===g?q:-q;m.tri(put(e,c+k*r,D+.02,top-r),put(e,c+k*r,D+.02,top),put(e,c+k*r*.2,D+.02,top),ink)}}
    for(const e of [f,back(f)])for(const b of [-11,-4.4,4.4,11]){column(m,...at(e,D+1.1,b),.62,y+1.4,y+13,ink,10);box(m,e,D,D+1.9,b-.9,b+.9,y,y+1.4,ink);box(m,e,D,D+1.9,b-.9,b+.9,y+13,y+15.2,ink);statue(m,...at(e,D+1.1,b),y+15.2,3,ink,{fine:false})}
    box(m,g,-L,L,-D,D,y+14,y+15.2,ink);cornice(m,g,-L,L,-D,D,y+14.6,.6,.7,ink);box(m,g,-L+.6,L-.6,-D+.4,D-.4,y+15.2,y+20.4,ink);for(const e of [f,back(f)])face(m,e,-5.6,5.6,D-.3,y+16,y+19.6,'relief');cornice(m,g,-L+.6,L-.6,-D+.4,D-.4,y+20,.5,.7,ink);box(m,f,-2.6,2.6,-3.4,3.4,y+20.6,y+21.6,ink);chariot(m,f,y+21.6,h-21.6)},
  // The theatre after Fischer, rebuilt by Klenze after the fire of 1823: two gables above each other.
  nationaltheatre:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=o.year<1880?CREAM:[.80,.74,.60],e=back(f);box(m,f,-49,55,-25.5,25.5,y-skirt,y+21.5,ink,'copper',LATTICE,4.8,6.6,y);cornice(m,f,-49,55,-25.5,25.5,y+20.6,.7,1,ink);both(s=>hip(m,f,-49,55,s>0?14:-26,s>0?26:-14,y+21.6,4,'copper',SHINGLES))
    box(m,f,-37,38,-17.4,17.4,y+21,y+33,ink,null,WINDOWS,5,10,y+22);cornice(m,f,-37,38,-17.4,17.4,y+32.2,.6,.9,ink);const c=e;pediment(m,c,-38.4,37.6,-18,18,y+33.2,7.6,'copper',ink,'relief')
    portico(m,e,48,57,17.4,8,y+2,y+16.6,ink,{r:.95,rise:6.2,beam:2.6});box(m,e,46,50,-17,17,y+18,y+22,ink,null);steps(m,e,49,62,17,y,2,7,GRANITE);for(let i=0;i<5;i++)face(m,e,-13.6+i*6.8-1.5,-13.6+i*6.8+1.5,49.2,y+2,y+9.6,'shade',ARCADE)},
  // The three temples of Königsplatz: Ionic, Corinthian, and the Doric gate.
  glyptothek:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,e=back(f),ring=corners(f,-33,33,-34,34),hole=corners(f,-18.6,18.6,-18.6,18.6);extrude(m,{ring,holes:[hole]},y-skirt,y+11.6,ink,'copper',null,5,5,y);rim(m,ring,.6,y+10.8,y+11.9,ink);rim(m,ring,.4,y-1,y+1.2,ink);for(const [a0,a1,b0,b1] of [[-33,-18.6,-34,34],[18.6,33,-34,34]])hip(m,side(f),b0+.6,b1-.6,-a1,-a0,y+11.8,2.4,'copper',SHINGLES);both(s=>hip(m,f,-30,30,s>0?18.8:-33.8,s>0?33.8:-18.8,y+11.8,2.4,'copper',SHINGLES))
    both(s=>{for(let i=0;i<3;i++){const b=s*(16.4+i*6);face(m,e,b-1.3,b+1.3,33.1,y+2.2,y+7.4,'shade',ARCADE);statue(m,...at(e,33.3,b),y+2.4,3.2,ink,{fine:false})}});box(m,e,18,35,-11.6,11.6,y-skirt,y+13,ink);portico(m,e,33,39.4,12,8,y+1.6,y+12.6,ink,{r:.72,rise:4.8,beam:2,deep:2});steps(m,e,35,42.6,12.4,y,1.6,4,ink)},
  antiken:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE;box(m,f,-12,9,-33,33,y-skirt,y+4.4,ink,ink,ASHLAR,2.6,1.4,y);box(m,f,-11.4,8.4,-32.4,32.4,y+4.4,y+13,ink,null);cornice(m,f,-11.4,8.4,-32.4,32.4,y+12.2,.6,1,ink);hip(m,side(f),-32.6,32.6,-8.6,11.6,y+13.2,2.6,'copper',SHINGLES);both(s=>{for(let i=0;i<5;i++)box(m,f,8.4,8.9,s*(13+i*4.6)-.5,s*(13+i*4.6)+.5,y+4.4,y+12.4,ink)});box(m,f,0,10,-11,11,y+4.4,y+14.4,ink);portico(m,f,8,15.4,11.4,8,y+4.4,y+14.6,ink,{r:.66,rise:4.6,beam:1.9});steps(m,f,9,23,11.4,y,4.4,14,ink)},
  propylaea:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE;both(s=>{const t=move(f,s*18,0),q=6.6;box(m,t,-q,q,-q,q,y-skirt,y+21,ink,null,ASHLAR,3,1.6,y);cornice(m,t,-q,q,-q,q,y+20.4,.4,.7,ink);for(const g of four(t))for(let i=0;i<4;i++)box(m,g,q-1.1,q,-q+i*(2*q-1.2)/3,-q+1.2+i*(2*q-1.2)/3,y+21,y+25,ink);box(m,t,-q+1.6,q-1.6,-q+1.6,q-1.6,y+21,y+25,'shade',null);cornice(m,t,-q,q,-q,q,y+25,.5,1.6,ink);flat(m,t,-q,q,-q,q,y+26.6,'copper');both(k=>face(m,k>0?side(f):back(side(f)),(k>0?-s*18:s*18)-4.4,(k>0?-s*18:s*18)+4.4,q+.1,y+13,y+18,'relief'))})
    const g=side(f);both(s=>{const e=s>0?g:back(g);for(let i=0;i<6;i++)column(m,...at(e,9.4,-9.6+i*3.84),.86,y+1,y+11.6,ink,12)});for(let i=0;i<4;i++)both(s=>column(m,...at(f,s*3.4,-6+i*4),.6,y+1,y+11.6,ink,10));box(m,f,-11.4,11.4,-10.6,10.6,y-2,y+1,ink);box(m,f,-11.4,11.4,-10.6,10.6,y+11.6,y+14.2,ink);cornice(m,f,-11.4,11.4,-10.6,10.6,y+13.6,.6,.7,ink);pediment(m,g,-11.4,11.4,-11.8,11.8,y+14.4,4.2,'copper',ink,'relief')},
  // Isartor of 1337 with the painted procession over its arches; Gärtner restored it in 1835. Sendlinger Tor has kept two towers.
  isartor:(m,parts,h,y,o)=>{const f=facing(o,parts);towngate(m,f,y,{main:33,small:[13,5.2,o.year<1833?5:0],half:16,arches:3,low:12,tall:16.6,plastered:[.82,.76,.62]});pane(m,f,-10.6,10.6,14.4,y+9,y+11.4,'relief');both(s=>box(m,f,s*13.4-.9,s*13.4+.9,-9,10,y-3,y+9.4,BRICK,BRICK))},
  sendling:(m,parts,h,y,o)=>{const f=facing(o,parts);if(o.year<1808)towngate(m,f,y,{main:30,small:[1,4.4,5],half:9.5,arches:1,low:10,tall:15});else towngate(m,f,y,{small:[1,4.4],half:9.5,arches:o.year<1906?3:1,low:11.4,tall:16})},
  karlstor:(m,parts,h,y,o)=>{const f=facing(o,parts);towngate(m,f,y,{main:o.year<1857?32:0,small:[0,3.4,o.year<1791?5:0],half:10,arches:o.year<1791?1:3,low:11.4,tall:17,plastered:o.year<1791?0:CREAM})},
  schwabing:(m,parts,h,y,o)=>{const f=facing(o,parts);towngate(m,f,y,{main:34,small:[6,3.8,6],half:9,arches:1,low:9,tall:14})},
  // A tower of the inner wall with its pointed roof.
  walltower:(m,parts,h,y,o)=>{const f=facing(o,parts);box(m,f,-3.6,3.6,-3.6,3.6,y-5,y+h*.66,BRICK,BRICK,WINDOWS,4,5,y);steep(m,move(f,0,0),5.6,y+h*.66,h*.34,'tile')},
  // Thiersch's palace of justice, 1897, with its dome of iron and glass.
  justice:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.74,.68,.55];for(const [a0,a1,b0,b1] of [[21,38,-60,60],[-24,-9,-60,60],[-46,46,-72,-57],[-46,46,59,74],[-9,21,-22,-10],[-9,21,24,36]]){box(m,f,a0,a1,b0,b1,y-skirt,y+22,ink,null,LATTICE,4.8,7.1,y);cornice(m,f,a0,a1,b0,b1,y+21,.8,1.1,ink);a1-a0>b1-b0?hip(m,f,a0,a1,b0,b1,y+22.2,5.4,'copper',SHINGLES):hip(m,side(f),b0,b1,-a1,-a0,y+22.2,5.4,'copper',SHINGLES)}
    for(const e of [f,back(f)]){const c=move(e,0,e===f?6.6:-6.6),d=e===f?38:32;box(m,c,d-12,d+5,-13,13,y-skirt,y+25,ink,null,FRENCH,4.4,8.2,y);cornice(m,c,d-12,d+5,-13,13,y+24,.8,1.2,ink);for(const b of [-10,-5,5,10])column(m,...at(c,d+5.8,b),.8,y+8,y+22,ink,10);box(m,c,d+4,d+7,-11.4,11.4,y+22,y+24.4,ink);pediment(m,c,d-12,d+6,-13.6,13.6,y+25.2,6.4,'copper',ink,'relief')}both(i=>both(j=>{const t=move(f,i*42,j*65+1);dome(m,t.x,t.z,6.4,y+24,6,'copper',12)}))
    const c=move(f,5,6.6),{x,z}=c;box(m,c,-15,15,-15,15,y+20,y+36,ink,ink,LATTICE,5,14,y+22);cornice(m,c,-15,15,-15,15,y+35,.9,1.2,ink);both(i=>both(j=>lathe(m,...at(c,i*13.4,j*13.4),[[2.2,y+36],[2.2,y+41,ink,ARCADE,6],[2.6,y+41.6,ink],[1.2,y+44,'copper'],[0,y+47,'gilt']],8)));for(let k=0;k<6;k++){const r=t=>14.4*Math.cos(t*Math.PI/2*.82),v=t=>y+36+19*Math.sin(t*Math.PI/2*.82)/Math.sin(Math.PI/2*.82),t0=k/6,t1=(k+1)/6;box(m,c,-r(t1),r(t1),-r(t1),r(t1),v(t1)-.3,v(t1),'copper');for(const g of four(c))m.quad(put(g,r(t0),r(t0),v(t0)),put(g,r(t0),-r(t0),v(t0)),put(g,r(t1),-r(t1),v(t1)),put(g,r(t1),r(t1),v(t1)),'glass',LATTICE,8,1)}lathe(m,x,z,[[3.6,y+55],[3.6,y+60,'copper',ARCADE,8],[4,y+60.6,'copper'],[2,y+63.4,'copper'],[0,y+h,'gilt']],8)},
  // Bürklein's wall of arches on the high bank, the end of Maximilianstraße.
  maximilianeum:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.83,.70,.50],e=back(f);both(s=>{box(m,e,19,29,s>0?20:-75,s>0?75:-20,y-skirt,y+22,ink,'copper',ARCADE,5.4,10.6,y);cornice(m,e,19,29,s>0?20:-75,s>0?75:-20,y+21,.6,1,ink);const t=move(e,24,s*72);box(m,t,-6.4,6.4,-6.4,6.4,y-skirt,y+30,ink,ink,ARCADE,4,9.4,y);cornice(m,t,-6.4,6.4,-6.4,6.4,y+29,.8,1.2,ink);octagon(m,t,3.4,y+30,y+36,ink,ARCADE);drum(m,t.x,t.z,3.8,0,y+36,y+38,'copper',8);wing(m,e,-40,20,s*30-7,s*30+7,y,18,23,ink)})
    box(m,e,17,36,-21,21,y-skirt,y+30,ink,null,ARCADE,6,14,y+1);cornice(m,e,17,36,-21,21,y+29,.8,1.2,ink);box(m,e,17,38.4,-12.6,12.6,y-skirt,y+34,ink,'copper',ARCADE,6.3,16,y+1);cornice(m,e,17,38.4,-12.6,12.6,y+33,.9,1.4,ink);for(const b of [-8,0,8])face(m,e,b-2.6,b+2.6,38.6,y+27,y+32,[.80,.65,.34]);both(s=>{octagon(m,move(e,37,s*12.4),2,y,y+36,ink,ARCADE);drum(m,...at(e,37,s*12.4),2.3,0,y+36,y+38,'copper',8)});statue(m,...at(e,36,0),y+34,5,'bronze');steps(m,e,37,50,12,y,1.6,6,GRANITE)},
  // Gärtner's church and library on Ludwigstraße.
  ludwig:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,e=back(f);box(m,f,-32,36,-14.4,14.4,y-skirt,y+14,ink,'tile',ARCADE,6,12,y+1);box(m,f,-32,36,-8.8,8.8,y+13,y+25,ink,null,ARCADE,6,9,y+15);gable(m,f,-32,36,-9.2,9.2,y+25,7,'tile',ink,SHINGLES);box(m,f,1,18,-21,21,y-skirt,y+25,ink,null,ARCADE,6,22,y+1);gable(m,side(f),-21.4,21.4,-18.4,-.6,y+25,7,'tile',ink,SHINGLES)
    both(s=>{const t=move(f,-32,s*20),q=4;for(let i=0;i<5;i++)storey(m,t,q*(1-i*.03),i?y+i*10.6:y-skirt,y+(i+1)*10.6,ink,{glass:ARCADE,open:.45});drum(m,t.x,t.z,4.9,0,y+53,y+h,ink,8);cross(m,t.x,t.z,y+h-1,3,side(f));box(m,f,-36,-32,s>0?24:-46,s>0?46:-24,y-3,y+10,ink,'tile',ARCADE,4.4,9,y)})
    box(m,e,31,36.4,-14.4,14.4,y-skirt,y+26,ink,ink);for(let i=0;i<3;i++)face(m,e,-8+i*8-2.6,-8+i*8+2.6,36.6,y+1,y+9,'shade',ARCADE);for(let i=0;i<5;i++)statue(m,...at(e,36.8,-10+i*5),y+11,3,ink,{fine:false});face(m,e,-3.2,3.2,36.6,y+16,y+22.4,ink,GOTHIC);pediment(m,e,30.6,36.8,-15,15,y+26,8.4,'tile',ink,ink)},
  library:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.70,.47,.35],g=back(side(f)),H=24;for(const [a0,a1,b0,b1] of [[-75,75,-70,-54],[-75,75,-10,6],[-75,-59,-55,-9],[59,75,-55,-9],[-8,8,-55,-9]]){box(m,f,a0,a1,b0,b1,y-skirt,y+8,LIMESTONE,null,ARCADE,5,7.6,y);box(m,f,a0,a1,b0,b1,y+8,y+H,ink,null,ARCADE,5,8,y+8);cornice(m,f,a0,a1,b0,b1,y+H-1,.9,1.2,LIMESTONE);a1-a0>b1-b0?hip(m,f,a0,a1,b0,b1,y+H+.2,5,'tile',SHINGLES):hip(m,side(f),b0,b1,-a1,-a0,y+H+.2,5,'tile',SHINGLES)}
    steps(m,g,70,77,12,y,3,8,LIMESTONE);for(const b of [-10,-3.4,3.4,10]){box(m,move(g,77,b),-1,1,-1,1,y-1,y+1.4,LIMESTONE);statue(m,...at(g,77,b),y+1.4,3.2,LIMESTONE)}for(let i=0;i<3;i++)face(m,g,-5+i*5-1.6,-5+i*5+1.6,70.2,y+3,y+8.6,'shade',ARCADE)},
  // The churches of the 19th century.
  lukas:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.70,.63,.50],c=move(f,0,-3);box(m,c,-22,22,-9,9,y-skirt,y+24,ink,null,GOTHIC,6,20,y+2);gable(m,c,-22,22,-9.4,9.4,y+24,8,'copper',ink,SHINGLES);box(m,c,-9,9,-20,20,y-skirt,y+24,ink,null,GOTHIC,6,20,y+2);gable(m,side(c),-20,20,-9.4,9.4,y+24,8,'copper',ink,SHINGLES);both(i=>both(j=>{const t=move(c,i*13.6,j*13);box(m,t,-6,6,-5,5,y-skirt,y+18,ink,'copper',GOTHIC,5,16,y+2)}));drum(m,c.x,c.z,9.4,9.4,y+26,y+46,ink,8,GOTHIC,16);dome(m,c.x,c.z,9.8,y+46,12.4,'copper',16);ribs(m,c.x,c.z,9.8,y+46,12.4,8,'copper');lathe(m,c.x,c.z,[[1.8,y+58],[1.8,y+60.6,'copper',ARCADE,8],[0,y+h,'gilt']],8);both(s=>tower(m,move(c,-21,s*13),3.6,y,46,ink,{glass:GOTHIC,n:4,body:.8}))},
  paul:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=TUFF,sp=(a,b,s,q)=>{const t=move(f,a,b),n=5,B=q*.62;for(let i=0;i<n;i++)storey(m,t,s*(1-i*.03),i?y+B*i/n:y-skirt,y+B*(i+1)/n,ink,{glass:GOTHIC,open:.42});for(const g of four(t))m.tri(put(g,-s,s+.1,y+B),put(g,s,s+.1,y+B),put(g,0,s*.5,y+B+s*1.6),ink);both(i=>both(j=>drum(m,...at(t,i*s*.95,j*s*.95),s*.2,0,y+B,y+B+s*2,ink,4)));drum(m,t.x,t.z,s*1.05,0,y+B,y+q,a>0?ink:'copper',8)};box(m,f,-30,24,-15.4,15.4,y-skirt,y+15,ink,'slate',GOTHIC,6,13,y+1);box(m,f,-30,24,-8.4,8.4,y+14,y+30,ink,null,GOTHIC,6,12,y+16);gable(m,f,-30,24,-8.8,8.8,y+30,11,'slate',ink,SHINGLES);apse(m,f,24,8.6,14,y,29,41,ink,{roof:'slate'});box(m,f,6,18,-20,20,y-skirt,y+30,ink,null,GOTHIC,6,26,y+2);gable(m,side(f),-20,20,-18.4,-5.6,y+30,11,'slate',ink,SHINGLES);sp(-33,-10,4.6,76);sp(-33,10,4.6,76);sp(20,15,5.2,h);buttresses(m,f,-24,2,4,15.4,y,13,ink)},
  // The late baroque front of the Asam brothers between two houses.
  asam:(m,parts,h,y,o)=>{const f=facing(o,parts),e=o.flip?back(f):f,ink=[.86,.78,.66];box(m,e,-15,15,-4.8,4.8,y-skirt,y+22,ink,null,LATTICE,6,10,y+2);gable(m,e,-15,14.6,-5.2,5.2,y+22,8,'tile',ink,SHINGLES);both(s=>box(m,e,14.6,16,s*4.2-.7,s*4.2+.7,y,y+18,[.62,.42,.36]));face(m,e,-1.7,1.7,15.1,y,y+6.4,'shade',ARCADE);face(m,e,-2.4,2.4,15.1,y+8.4,y+17,ink,ARCADE);cornice(m,e,14,15.4,-5,5,y+18,.8,1.2,ink);box(m,e,13.4,15.2,-3.4,3.4,y+19,y+25,ink,ink);dome(m,...at(e,14.2,0),3,y+25,4,'copper',10);cross(m,...at(e,14.2,0),y+28.6,3,side(e))},
  pinakothek:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.72,.55,.40],g=side(f);const row=(a0,a1,b0,b1)=>{box(m,f,a0,a1,b0,b1,y-skirt,y+9,LIMESTONE,null,LATTICE,5.4,8.4,y);box(m,f,a0,a1,b0,b1,y+9,y+22,ink,null,ARCADE,5.4,12,y+9);cornice(m,f,a0,a1,b0,b1,y+21,.8,1.2,LIMESTONE)};row(-60,60,-13,13);hip(m,f,-62,62,-13.4,13.4,y+22,4.4,'copper',SHINGLES);both(s=>{const a=s>0?59:-75;row(a,a+16,-26,26);hip(m,g,-26.4,26.4,-a-16.4,-a+.4,y+22,3.6,'copper',SHINGLES)});for(let i=0;i<12;i++)statue(m,...at(f,-55+i*10,13.6),y+22,2,LIMESTONE,{fine:false})},
  newpinakothek:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=YELLOW;box(m,f,-53,53,-14,14,y-skirt,y+21,ink,null,null,5,8,y);cornice(m,f,-53,53,-14,14,y+20,.8,1.2,ink);hip(m,f,-53.4,53.4,-14.4,14.4,y+21.2,4.4,'copper',SHINGLES);both(s=>{const e=s>0?f:back(f);for(let i=0;i<9;i++)pane(m,e,-48+i*11,-39+i*11,14.1,y+10.4,y+17.4,'relief');pane(m,e,-50,50,14.1,y+1.4,y+8,ink,ARCADE,20,1)})},
  // The hall of fame behind the bronze Bavaria of 1850 on the edge of the Theresienwiese.
  fame:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,g=side(f);box(m,f,-31,31,-13.6,-6.4,y-skirt,y+4.6,ink,ink,ASHLAR,2.4,1.4,y);both(s=>box(m,f,s>0?23:-31,s>0?31:-23,-6.4,13,y-skirt,y+4.6,ink,ink,ASHLAR,2.4,1.4,y));box(m,f,-31,31,-13.6,-12.6,y+4.6,y+12.6,'tile');for(let i=0;i<18;i++)column(m,...at(f,-22+i*44/17,-7.2),.52,y+4.6,y+12,ink,8);both(s=>{for(let i=0;i<7;i++)both(k=>column(m,...at(f,s*27+k*3.2,-6+i*3),.5,y+4.6,y+12,ink,8));box(m,f,s*30.6-.4,s*30.6+.4,-13,11,y+4.6,y+12,'tile')});box(m,f,-31,31,-13.6,-6.4,y+12,y+14,ink,'copper');both(s=>{const b=s>0?23:-31;box(m,f,b,b+8,-6.4,13,y+12,y+14,ink);const e=move(g,0,-s*27);pediment(m,e,-14,13.4,-4.6,4.6,y+14,2.4,'copper',ink,'relief')});cornice(m,f,-31,31,-13.6,-6.4,y+13.6,.4,.5,ink)
    const b=move(f,0,16),low=y;box(m,b,-5,5,-4.4,4.4,low-skirt,low+3.6,GRANITE);box(m,b,-3,3,-3,3,low+3.6,low+8.9,GRANITE);cornice(m,b,-3,3,-3,3,low+8.4,.4,.6,GRANITE);const q=side(b);statue(m,b.x,b.z,low+9,16,'bronze',{turn:looking(q),fine:true});{const [x,z]=at(q,.6,-2.6);drum(m,x,z,.62,.45,low+19,low+25.6,'bronze',8);drum(m,x,z,1.2,1.2,low+25.6,low+26.6,'bronze',12)}{const l=move(q,.6,3.4);box(m,l,-1.6,1.4,-.9,.9,low+8.9,low+11.4,'bronze');dome(m,...at(l,1.4,0),1.2,low+11,2.2,'bronze',8)}steps(m,q,4,14,4,y,1.4,4,GRANITE)},
  // The gilt angel of 1899 on its column above the Isar.
  angel:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE;box(m,f,-6.6,6.6,-6.6,6.6,y-skirt,y+3,ink);for(const g of four(f)){for(const b of [-3.4,-1.2,1.2,3.4])column(m,...at(g,4.2,b),.42,y+3,y+9.4,ink,8);both(s=>box(m,g,3.4,5,s*4.2-.8,s*4.2+.8,y+3,y+9.4,ink))}box(m,f,-2,2,-2,2,y+3,y+9.4,'gilt');box(m,f,-5.2,5.2,-5.2,5.2,y+9.4,y+11.4,ink);cornice(m,f,-5.2,5.2,-5.2,5.2,y+11,.5,.6,ink);onColumn(m,f.x,f.z,1.25,y+11.6,y+32,6,ink);both(s=>m.tri(put(side(f),0,-.4,y+36),put(side(f),s*2.6,-1.4,y+38.4),put(side(f),s*.6,-.6,y+34),'gilt'));},
  mary:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.62,.36,.30];box(m,f,-3.6,3.6,-3.6,3.6,y-2,y+.8,GRANITE);box(m,f,-1.3,1.3,-1.3,1.3,y+.8,y+4,ink);for(const i of [-1,1])for(const j of [-1,1])statue(m,...at(f,i*2.6,j*2.6),y+.8,1.3,'bronze',{fine:false});onColumn(m,f.x,f.z,.5,y+4,y+h-2.6,2.2,ink)},
  obelisk:(m,parts,h,y,o)=>{const f=facing(o,parts);for(const [i,r] of [5,4.2,3.4].entries())box(m,f,-r,r,-r,r,y-1,y+.5+i*.5,GRANITE);box(m,f,-2,2,-2,2,y+1.5,y+5,'bronze');drum(m,f.x,f.z,2,1.35,y+5,y+h-2,[.34,.30,.24],4);drum(m,f.x,f.z,1.35,0,y+h-2,y+h,[.34,.30,.24],4)},
  // King Max Joseph on his throne, before the theatre.
  king:(m,parts,h,y,o)=>{const f=facing(o,parts);box(m,f,-4.4,4.4,-3.2,3.2,y-1,y+.9,GRANITE);box(m,f,-3,3,-2,2,y+.9,y+3,'bronze');box(m,f,-2.4,2.4,-1.5,1.5,y+3,y+5.6,'bronze');cornice(m,f,-2.4,2.4,-1.5,1.5,y+5.4,.3,.3,'bronze');box(m,f,-1.5,-.7,-1,1,y+5.6,y+8.6,'bronze');box(m,f,-1,.6,-.9,.9,y+5.6,y+6.8,'bronze');statue(m,...at(f,-.1,0),y+6.4,h-6.4,'bronze');},
  // The pagoda in the English Garden, a small temple on its hill, and the pavilion of the Hofgarten.
  pagoda:(m,parts,h,y,o)=>{const f=facing(o,parts);[[8,0,4.6],[6.4,6,4],[4.9,11,3.4],[3.6,15.2,2.9],[2.4,18.8,1.8]].forEach(([r,q,t])=>{for(let i=0;i<10;i++){const a=i/10*tau;drum(m,f.x+r*.8*Math.cos(a),f.z+r*.8*Math.sin(a),.22,.22,y+q-(q?1:0),y+q+t,'wood',5)}drum(m,f.x,f.z,r*.45,r*.45,y+q-1,y+q+t,'dark',8);drum(m,f.x,f.z,r*1.12,r*.55,y+q+t,y+q+t+1.5,'wood',10)});drum(m,f.x,f.z,.3,0,y+21,y+h,'gilt',6)},
  temple:(m,parts,h,y,o)=>{const {x,z}=facing(o,parts),r=o.r||4.2,ink=LIMESTONE;drum(m,x,z,r+1.6,r+1.2,y-1,y+1.4,ink,20);if(o.walls)drum(m,x,z,r*.94,r*.94,y+1,y+h-6,YELLOW,12,ARCADE,o.walls);else for(let i=0;i<10;i++)column(m,x+r*Math.cos(i/10*tau),z+r*Math.sin(i/10*tau),.42,y+1.4,y+h-6,ink,10);lathe(m,x,z,[[r+.6,y+h-6],[r+.8,y+h-4.4,ink],[r+.2,y+h-4.2,ink]],20);dome(m,x,z,r+.2,y+h-4.3,3.4,'copper',20);statue(m,x,z,y+h-1,o.walls?2.4:1,'bronze',{fine:false})},
  // The army museum of 1905 with its great dome, where the State Chancellery stands today.
  army:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,g=back(side(f));both(s=>{wing(m,f,s>0?18:-86,s>0?86:-18,-11,11,y,18,23,ink,{roof:'copper',rows:2});wing(m,f,s>0?72:-87,s>0?87:-72,-15,14,y,20,25,ink,{roof:'copper',rows:2})});box(m,f,-20,20,-18,18,y-skirt,y+24,ink,'copper',LATTICE,6,11,y);cornice(m,f,-20,20,-18,18,y+23,.9,1.2,ink);portico(m,g,17,24,13,6,y+2,y+17,ink,{r:.9,rise:5.6});steps(m,g,18,30,13,y,2,6,GRANITE);const {x,z}=f;lathe(m,x,z,[[15,y+24],[15,y+27,ink],[13,y+27.4,ink],[13,y+38,ink,LATTICE,16],[14,y+39,ink]],24);for(let i=0;i<16;i++)column(m,x+13.9*Math.cos((i+.5)/16*tau),z+13.9*Math.sin((i+.5)/16*tau),.55,y+27.4,y+38,ink,8);dome(m,x,z,13,y+39,14,'copper',28);ribs(m,x,z,13,y+39,14,16,'copper');lathe(m,x,z,[[2.4,y+52],[2.4,y+56.4,'copper',ARCADE,8],[2.8,y+57,'copper'],[0,y+h,'gilt']],10)},
  // The palace of glass of 1854, built for the industrial exhibition; it burnt down in 1931.
  glasspalace:(m,parts,h,y,o)=>{const f=facing(o,parts);const s=(a0,a1,b0,b1,q)=>{box(m,f,a0,a1,b0,b1,y-3,y+q,'glass',null,LATTICE,4,4,y);cornice(m,f,a0,a1,b0,b1,y+q-.6,.3,.6,CREAM);const g=a1-a0>b1-b0;hip(m,g?f:side(f),...(g?[a0,a1,b0,b1]:[b0,b1,-a1,-a0]),y+q,2.4,'glass',SHINGLES)};s(-117,117,-34,34,11);s(-117,117,-23,23,18);s(-24,24,-42,42,18);s(-20,20,-30,30,h-2.4)},
  // Bürklein's station of 1849: a round-arched hall behind a front of three arches. In 1884 four wide halls followed.
  station:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.72,.50,.38],late=o.year>=1884,L=late?-95:-60;const hall=(b,r,q,top)=>{for(let k=0;k<8;k++){const p=t=>[b-r*Math.cos(t/8*Math.PI),y+q+(top-q)*Math.sin(t/8*Math.PI)],[b0,y0]=p(k),[b1,y1]=p(k+1);m.quad(put(f,L,b0,y0),put(f,44,b0,y0),put(f,44,b1,y1),put(f,L,b1,y1),k>2&&k<5?'glass':'slate',LATTICE,20,1)}both(s=>box(m,f,L,44,b+s*r-.5,b+s*r+.5,y-3,y+q,ink,ink,ARCADE,6,q,y));face(m,f,b-r,b+r,43.8,y,y+q,ink,ARCADE,5,1)};if(late)for(const i of [-1.5,-.5,.5,1.5])hall(i*35,17,9,24);else hall(0,14.5,10,20)
    const w=late?72:44;box(m,f,44,56,-w,w,y-skirt,y+13,ink,null,ARCADE,5,6.2,y);hip(m,side(f),-w-.4,w+.4,-56.4,-43.6,y+13,4.4,'tile',SHINGLES);both(s=>wing(m,f,43,59,s>0?w-9:-w-6,s>0?w+6:9-w,y,16,20,ink,{kind:ARCADE,rows:2}));box(m,f,42,60,-18,18,y-skirt,y+19,ink,null,ARCADE,12,16,y+1);cornice(m,f,42,60,-18,18,y+18,.6,1,LIMESTONE);pediment(m,f,41.6,60.4,-18.4,18.4,y+19.2,6,'tile',ink,ink);for(const b of [-11.6,0,11.6])face(m,f,b-4,b+4,60.1,y,y+14,'shade',ARCADE);dial(m,f,60.7,y+21.4,1.5)},
  // The museum of technology on its island, opened in 1925, with the clock tower and the dome of the observatory.
  technology:(m,parts,h,y,o)=>{const f=facing(o,parts);house(m,parts.map(p=>simple(p,1.4)),19,y,{...o,centre:null,tint:[.78,.74,.66],roof:'copper'});const t=move(f,-72,-47);box(m,t,-4.6,4.6,-4.6,4.6,y-skirt,y+52,TUFF,TUFF,WINDOWS,4,6,y);for(const g of four(t))dial(m,g,4.75,y+46.6,2.6,'blue');octagon(m,t,4,y+52,y+60,TUFF,ARCADE);lathe(m,t.x,t.z,[[4.4,y+60],[4.2,y+62,'copper'],[2,y+65,'copper'],[0,y+h,'gilt']],8);const c=move(f,18,0);drum(m,c.x,c.z,9,9,y+16,y+27,TUFF,20,LATTICE,12);dome(m,c.x,c.z,9.4,y+27,9,'copper',20);both(s=>{const d=move(f,-60,s*24);drum(m,d.x,d.z,5,5,y+16,y+24,TUFF,14);dome(m,d.x,d.z,5.2,y+24,5,'copper',14)})},
  // The house of German art of 1937: a hall of 21 plain columns.
  art:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIMESTONE,g=f;box(m,f,-20,18,-78,78,y-skirt,y+15,ink,'lead');cornice(m,f,-20,18,-78,78,y+14,.5,1,ink);box(m,f,-12,10,-60,60,y+15,y+19,ink,'glass');for(const e of [f,back(f)]){const d=e===f?18:20;for(let i=0;i<22;i++)column(m,...at(e,d+4,-58+i*116/21),.95,y+1.4,y+13,ink,12,false);box(m,e,d,d+5.4,-60,60,y+13,y+15.4,ink);box(m,e,d,d+5.6,-61,61,y-2,y+1.4,ink)}},
  // Open halls for the dead of 1923, blown up in 1947.
  halls:(m,parts,h,y,o)=>{const f=facing(o,parts);for(const b of [-22,22]){const c=move(f,0,b);box(m,c,-10,10,-10,10,y-1,y+1.6,LIMESTONE);for(const g of four(c))for(let i=0;i<6;i++)box(m,g,7.4,8.8,-8.8+i*3.24,-7.4+i*3.24,y+1.6,y+8.4,LIMESTONE);const ring=corners(c,-9.4,9.4,-9.4,9.4);extrude(m,{ring,holes:[corners(c,-5.6,5.6,-5.6,5.6)]},y+8.4,y+h,LIMESTONE)}},
  // The synagogue of 1887 by Albert Schmidt, pulled down in June 1938.
  shul:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=BRICK;box(m,f,-22,20,-11.5,11.5,y-skirt,y+14,ink,'slate',ARCADE,5,12,y+1);box(m,f,-20,20,-7,7,y+13,y+22,ink,null,ARCADE,5,8,y+14);gable(m,f,-20,20,-7.4,7.4,y+22,8,'slate',ink,SHINGLES);box(m,f,-4,9,-14,14,y-skirt,y+22,ink,null,ARCADE,5,19,y+1);gable(m,side(f),-14,14,-9.4,4.4,y+22,8,'slate',ink,SHINGLES);const c=move(f,2.5,0);octagon(m,c,5.6,y+26,y+35,ink,ARCADE);lathe(m,c.x,c.z,[[6,y+35],[4.6,y+40,'copper'],[1.2,y+43.6,'copper'],[0,y+h,'gilt']],8);both(s=>turret(m,move(f,-20,s*9.4),2.4,y-skirt,y+28,y+36,ink,'copper'))},
  // Arcades around the court garden.
  arcade:(m,parts,h,y,o)=>{const f=facing(o,parts),L=o.long/2;box(m,f,-L,L,-3,3,y-3,y+h,YELLOW,null,ARCADE,4.4,h-.6,y);gable(m,f,-L,L,-3.4,3.4,y+h,2.6,'tile',YELLOW,SHINGLES)},
  // The bath of 1901 on the Isar with its tower.
  bath:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=CREAM;wing(m,f,-26,26,-9,9,y,13,20,ink,{rows:2,kind:ARCADE});wing(m,f,-26,-8,9,32,y,11,17,ink,{rows:2,kind:ARCADE});const d=move(f,18,16);drum(m,d.x,d.z,8,8,y-skirt,y+11,ink,18,ARCADE,12);dome(m,d.x,d.z,8.4,y+11,6,'copper',18);const t=move(f,-4,13);box(m,t,-3,3,-3,3,y-skirt,y+27,ink,ink,WINDOWS,3,5,y);lathe(m,t.x,t.z,[[3.8,y+27],[3.2,y+30,'copper'],[1.8,y+31,'copper'],[1.7,y+33,'copper',ARCADE,6],[0,y+h,'copper']],10)},
  // A long front of round arches, as the government building of 1864 on Maximilianstraße.
  arches:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=o.tint||[.84,.72,.52],l=o.l,w=o.w;box(m,f,-l,l,-w,w,y-skirt,y+h,ink,null,GOTHIC,5,h/2.05,y);cornice(m,f,-l,l,-w,w,y+h-1,.8,1.2,ink);hip(m,f,-l,l,-w,w,y+h,4,'copper',SHINGLES);for(const a of [-l+6,0,l-6]){const t=move(f,a,0);box(m,t,-7,7,-w-1.6,w+1.6,y-skirt,y+h+4,ink,'copper',GOTHIC,4.6,h/2.05,y);both(i=>both(j=>drum(m,...at(t,i*6.6,j*(w+1.2)),.9,0,y+h+4,y+h+9,ink,6)));cornice(m,t,-7,7,-w-1.6,w+1.6,y+h+3,.5,.9,ink)}}
}
export const munichShapes={...berlinShapes,...own}
export {LIMESTONE,YELLOW,CREAM,BRICK}
