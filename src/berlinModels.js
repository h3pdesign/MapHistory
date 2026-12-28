import {box,bridge,chariot,column,cornice,dome,drum,extrude,gable,hip,pediment,put,rider,side,skirt,statue,back,horse,ARCADE,ASHLAR,FRENCH,GOTHIC,LATTICE,MERLONS,SHINGLES,WINDOWS} from './cityModel.js'
import {at,balustrade,cross,facing,four,house,inset,lathe,move,pane,rim,saxon,simple,storey} from './saxonModels.js'
import {european} from './europeanModels.js'

// The great buildings of Berlin between 1690 and 1940, for src/berlin3d.js. Measures are metres from the middle `at` of a building,
// along the direction `turn` (clockwise from north) and to its right. Outlines come from the plan of about 1910 and today's survey,
// heights from that survey or from published figures, the rest from photographs. o.year chooses the state of a building.
const tau=Math.PI*2
// Sandstone from Silesia and Saxony. The smoke of a million stoves made it grey.
const stone=o=>o.year<1850?'sandstone':[.70,.64,.53],CLINKER=[.63,.31,.22]
export const GRANITE=[.45,.41,.38]
// A flat roof behind the moulding of a wall.
export const flat=(m,f,a0,a1,b0,b1,y,roof='lead')=>box(m,f,a0-.2,a1+.2,b0-.2,b1+.2,y-.3,y+.3,roof)
export const both=draw=>{for(const s of [-1,1])draw(s)}
// A block with rows of windows, a moulding and a low roof.
export function block(m,f,a0,a1,b0,b1,y,h,ink,{kind=LATTICE,bay=4.6,rows=3,base=0,roof='lead',slope=0,foot=skirt}={}){
  if(base)box(m,f,a0-.15,a1+.15,b0-.15,b1+.15,y-foot,y+base,ink,null,ASHLAR,2.4,1.2,y)
  box(m,f,a0,a1,b0,b1,base?y+base:y-foot,y+h,ink,slope?null:roof,kind,bay,(h-base-.6)/rows,y+base);cornice(m,f,a0,a1,b0,b1,y+h-.9,.6,.9,ink)
  if(!slope)flat(m,f,a0,a1,b0,b1,y+h,roof)
  if(slope){if(a1-a0<b1-b0)hip(m,side(f),b0-.3,b1+.3,-a1-.3,-a0+.3,y+h,slope,roof,SHINGLES);else hip(m,f,a0-.3,a1+.3,b0-.3,b1+.3,y+h,slope,roof,SHINGLES)}
}
// Columns in front of a wall that looks along the first direction, with beams and a gable above them.
export function portico(m,f,a0,a1,s,n,y0,y1,ink,{r=.7,rise=s*.36,beam=2.2,roof='lead',deep=1,field='relief',attic=0}={}){
  for(let k=0;k<deep;k++)for(let i=0;i<n;i++)column(m,...at(f,a1-r*1.4-k*r*5,-s+r*1.3+i*(2*s-r*2.6)/(n-1)),r,y0,y1,ink,10)
  box(m,f,a0,a1,-s,s,y1,y1+beam,ink);cornice(m,f,a0,a1,-s,s,y1+beam-.7,.6,.8,ink)
  if(attic)box(m,f,a0,a1,-s,s,y1+beam,y1+beam+attic,ink)
  if(rise)pediment(m,f,a0,a1+.5,-s-.5,s+.5,y1+beam+attic+.1,rise,roof,ink,field)
}
export const steps=(m,f,a0,a1,s,y,h,n,ink)=>{for(let i=0;i<n;i++)box(m,f,a0,a1-(a1-a0)*i/n,-s,s,y-2,y+h*(i+1)/n,ink)}
export const figures=(m,f,a,s,n,y,h,ink)=>{for(let i=0;i<n;i++)statue(m,...at(f,a,-s+i*2*s/(n-1)),y,h,ink,{fine:false})}
// The figure that looks along the first direction.
export const looking=f=>Math.atan2(f.ux,f.uz)
const lantern=(m,x,z,r,y,h,ink,roof='copper')=>{drum(m,x,z,r,r,y,y+h*.55,ink,8,ARCADE,8);lathe(m,x,z,[[r*1.2,y+h*.55],[r*1.05,y+h*.68,roof],[r*.4,y+h*.8,roof],[r*.12,y+h*.86,'gilt'],[0,y+h,'gilt']],8)}
// Ribs over a dome that is `rise` high and starts at the radius r.
export const ribs=(m,x,z,r,y,rise,n,ink,t=.35)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*tau,g={x,z,ux:Math.cos(a),uz:Math.sin(a)};for(let k=0;k<5;k++){const q=v=>[(r+.25)*Math.cos(v*Math.PI/2),y+rise*Math.sin(v*Math.PI/2)],[r0,q0]=q(k/5),[r1,q1]=q((k+1)/5.2);m.quad(put(g,r0,-t,q0),put(g,r0,t,q0),put(g,r1,t,q1),put(g,r1,-t,q1),ink)}}}
const brick=o=>({...o,tint:'brickwork'})
const parish=saxon.parish

// Five-storey towers of the domed churches on the Gendarmenmarkt, by Gontard, 1780 to 1785.
function gontard(m,f,y,h,ink){
  box(m,f,-9.5,9.5,-9.5,9.5,y-skirt,y+17,ink,null,LATTICE,5,8,y);cornice(m,f,-9.5,9.5,-9.5,9.5,y+16,.7,1,ink)
  four(f).forEach((g,i)=>{if(i===2)return;steps(m,g,9.5,18.4,7.4,y,1.6,5,GRANITE);portico(m,g,9,16.4,7.2,6,y+1.6,y+12.4,ink,{r:.62,rise:3.8});statue(m,...at(g,16,0),y+18.6,2.8,ink,{fine:false})})
  both(i=>both(j=>{statue(m,...at(f,i*8,j*8),y+17,3,ink,{fine:false})}))
  box(m,f,-8,8,-8,8,y+17,y+21,ink);const {x,z}=f
  drum(m,x,z,6.3,6.3,y+21,y+36,ink,16,LATTICE,12,2);for(let i=0;i<12;i++)column(m,x+7.9*Math.cos(i/12*tau),z+7.9*Math.sin(i/12*tau),.55,y+21,y+33.4,ink,8)
  lathe(m,x,z,[[8.8,y+33.4],[8.9,y+35.2,ink],[7.2,y+35.4,ink],[7.2,y+45,ink,LATTICE,12],[7.8,y+46,ink]],24)
  for(let i=0;i<12;i++)statue(m,x+8.1*Math.cos(i/12*tau),z+8.1*Math.sin(i/12*tau),y+35.4,2.6,ink,{fine:false})
  dome(m,x,z,7.4,y+46,h-58.6,'copper',24);ribs(m,x,z,7.4,y+46,h-58.6,12,'copper');lathe(m,x,z,[[2.2,y+h-12.6],[2,y+h-8,ink,ARCADE,8],[2.4,y+h-7.4,'copper'],[.8,y+h-5.4,'copper']],12);statue(m,x,z,y+h-5.4,5.4,'gilt')
}

// The palace of the kings: Schlüter's square around the east court, Eosander's longer west part, and Stüler's dome.
function palace(m,f,y,ink,year){
  const H=30,D=17,roof='copper',low=year<1698,west=year>=1711
  if(low){
    // The Renaissance house of Joachim II and the wings of the 17th century.
    const w=(a0,a1,b0,b1,h,r=6)=>{box(m,f,a0,a1,b0,b1,y-skirt,y+h,'plaster',null,WINDOWS,4,3.8,y);const long=a1-a0>b1-b0,g=long?f:side(f);gable(m,g,...(long?[a0-.3,a1+.3,b0-.3,b1+.3]:[b0-.3,b1+.3,-a1-.3,-a0+.3]),y+h,r,'tile','plaster',SHINGLES)}
    w(6,90,42,57,16,8);w(6,90,-57,-44,14,7);w(80,90,-44,42,18,8);w(6,20,-44,42,12);w(-60,6,42,55,9,5);w(-60,6,-56,-46,8,5);w(-72,-60,-56,55,8,5)
    for(let i=0;i<5;i++){const g=side(move(f,16+i*17,57));gable(m,g,-8,.4,-5,5,y+16,9,'tile','plaster',SHINGLES)}
    both(s=>{const [x,z]=at(f,90,s*30);lathe(m,x,z,[[5,y-skirt],[5,y+20,'plaster',WINDOWS,10],[5.6,y+20.6,'plaster'],[5.4,y+23,'copper'],[2,y+27,'copper'],[1.8,y+30,'copper',ARCADE,6],[0,y+36,'copper']],14)});return
  }
  const wing=(a0,a1,b0,b1)=>{box(m,f,a0,a1,b0,b1,y-skirt,y+H,ink,null,FRENCH,5.4,(H-2)/4,y);cornice(m,f,a0,a1,b0,b1,y+H-2.4,1,2.4,ink)}
  const a0=west?-90:-6
  wing(a0,90,58-D,58);wing(a0,90,-58,-58+D);wing(90-D,90,-41,41);wing(-6,10,-41,41);if(west)wing(-90,-90+D+4,-41,41)
  const outer=[[a0,-58],[90,-58],[90,58],[a0,58]].map(p=>at(f,...p)),east=[[10,-41],[73,-41],[73,41],[10,41]].map(p=>at(f,...p)),wide=[[-69,-41],[-6,-41],[-6,41],[-69,41]].map(p=>at(f,...p))
  extrude(m,{ring:outer,holes:west?[east,wide]:[east]},y+H-.4,y+H+.2,ink,roof);balustrade(m,{ring:outer},y+H,ink,{gap:9,tall:3})
  // Portals with columns over two storeys: V and IV to the pleasure garden, I and II to the palace square.
  both(s=>{for(const a of west?[-41,36]:[36]){
    const g=side(f),d=move(f,a,s*58),q=s>0?g:back(g),e={...q,x:d.x,z:d.z}
    box(m,e,-1,2.4,-9.5,9.5,y-skirt,y+H+1.5,ink,ink,null,3,3,y);pane(m,side(back(e)),-3,3,2.5,y,y+9,'shade',ARCADE);both(t=>pane(m,side(back(e)),t*6-1.4,t*6+1.4,2.5,y+1.4,y+6,ink,LATTICE))
    for(let i=0;i<3;i++)pane(m,side(back(e)),i*5.6-7.4,i*5.6-3.8,2.5,y+12,y+21,ink,LATTICE)
    for(const b of [-8.4,-2.8,2.8,8.4])column(m,...at(e,3.4,b),.8,y+10,y+24,ink,10);box(m,e,2,4.6,-9.6,9.6,y+24,y+26.4,ink);cornice(m,e,-1,4.4,-9.6,9.6,y+25.8,.6,1,ink);figures(m,e,3,8.4,4,y+26.8,3.6,ink);figures(m,e,.4,8.4,4,y+H+1.5,3.4,ink)
  }})
  // Schlüter's court: columns in front of its galleries and stair towers.
  for(const [g,l] of [[move(f,73,0),30],[{...back(side(f)),...move(f,41.5,41)},22]]){const e=g.ux===f.ux?back(g):g;for(let b=-l;b<=l;b+=7.4){column(m,...at(e,1.2,b),.7,y,y+17,ink,8);statue(m,...at(e,1.2,b),y+18,2.6,ink,{fine:false})}box(m,e,0,2.1,-l-1,l+1,y+17,y+18,ink)}
  if(!west)return
  // Eosander's west gate, an arch of triumph, with the chapel of 1845 to 1853 on top.
  const p=back(move(f,-90,0));box(m,p,-2,3,-17,17,y-skirt,y+H+5,ink,'copper',ASHLAR,3,1.6,y);cornice(m,p,-2,3,-17,17,y+H+4,1,1.2,ink)
  const face=side(back(p));pane(m,face,-4.4,4.4,3.1,y,y+17,'shade',ARCADE);both(s=>pane(m,face,s*11-2.4,s*11+2.4,3.1,y,y+9,'shade',ARCADE));for(const b of [-15.4,-6.4,6.4,15.4]){column(m,...at(p,4.4,b),1,y+3,y+21,ink,10);statue(m,...at(p,4.2,b),y+24,3.6,ink,{fine:false})}
  box(m,p,2,5.6,-17,17,y+21,y+23.6,ink)
  if(year<1850)return
  const {x,z}=move(f,-78,0),r=15.5;lathe(m,x,z,[[r,y+H],[r,y+H+16,ink,LATTICE,8],[r+1,y+H+17,ink],[r+1,y+H+18,ink]],8)
  for(let i=0;i<8;i++){const t=i/8*tau;statue(m,x+(r+.4)*Math.cos(t),z+(r+.4)*Math.sin(t),y+H+18,3.6,ink,{fine:false})}
  dome(m,x,z,r-.4,y+H+18,13,'copper',24);ribs(m,x,z,r-.4,y+H+18,13,16,'gilt',.22);lathe(m,x,z,[[2.6,y+H+30],[2.6,y+H+31,'gilt'],[1.8,y+H+31,'gilt'],[1.8,y+H+35,'gilt',ARCADE,8],[2.4,y+H+35.6,'gilt'],[1.6,y+H+37,'gilt'],[.2,y+H+38,'gilt']],12);cross(m,x,z,y+H+37.6,4,f)
}

// Raschdorff's cathedral of 1905, with the memorial church in the north that was blown up in 1975.
function cathedral(m,f,y,h,ink){
  const g=side(f),top=28,c=move(f,16,0),{x,z}=c
  // The body, and the memorial church as an apse with chapels.
  box(m,c,-36,36,-28,24,y-skirt,y+top,ink,'lead',LATTICE,6.4,12.4,y);cornice(m,c,-36,36,-28,24,y+top-1.6,1,1.8,ink);flat(m,c,-35,35,-27,23,y+top+.3)
  const n=move(f,-34,-4);box(m,n,-8,16,-20,20,y-skirt,y+20,ink,'lead',LATTICE,5,9.4,y);cornice(m,n,-8,16,-20,20,y+19,.7,1.2,ink);flat(m,n,-8,16,-19,19,y+20.3);const e=at(n,-8,0);drum(m,...e,15,15,y-skirt,y+20,ink,16,LATTICE,16,2);dome(m,...e,15,y+20,6,'copper',20);drum(m,...at(n,2,0),9,9,y+20,y+27,ink,16,LATTICE,16);dome(m,...at(n,2,0),9.4,y+27,8,'copper',20);lantern(m,...at(n,2,0),1.6,y+34.6,8,ink)
  // Four towers with copper caps.
  for(const [i,j,q] of [[-1,1,1],[1,1,1],[-1,-1,.82],[1,-1,.82]]){
    const t=move(c,i*30,j>0?20:-22),s=7.2,hi=h*.41*q;box(m,t,-s,s,-s,s,y-skirt,y+hi-9,ink,ink,LATTICE,5,11,y);storey(m,t,s*.92,y+hi-9,y+hi+3,ink,{open:.42});both(a=>both(b=>statue(m,...at(t,a*s*.8,b*s*.8),y+hi+3,3.2,ink,{fine:false})))
    lathe(m,t.x,t.z,[[s*.86,y+hi+3],[s*.86,y+hi+6,ink,ARCADE,12],[s*.92,y+hi+6.6,ink]],16);dome(m,t.x,t.z,s*.86,y+hi+6.6,7.4,'copper',16);lantern(m,t.x,t.z,1.5,y+hi+13.6,9,ink)
  }
  // The front to the pleasure garden: a high arch between columns.
  const p=side(move(c,0,24));for(const q of [p]){box(m,q,-1,6,-23,23,y-skirt,y+21,ink,'lead',null,3,3,y);cornice(m,q,-1,6,-23,23,y+20,.8,1.2,ink);const s=side(back(q));pane(m,s,-5,5,6.1,y+2,y+20,'shade',ARCADE);both(k=>{pane(m,s,k*15-3.2,k*15+3.2,6.1,y+2,y+13,'shade',ARCADE);for(const b of [8.6,10.6,20,22])column(m,...at(q,7,k*b),.85,y+2,y+18,ink,10)});box(m,q,5.6,8.4,-23.4,23.4,y+18,y+20.4,ink);steps(m,q,6,14,22,y,2,6,GRANITE);box(m,q,-3,5,-9,9,y+21,y+31,ink,'lead');pane(m,s,-4.6,4.6,5.1,y+22,y+30,'gilt',ARCADE);figures(m,q,7,21,8,y+20.4,3.4,'bronze');statue(m,...at(q,3,0),y+31,5,'bronze')}
  // The great dome.
  const r=18.4,z0=y+top,z1=z0+31,rise=23;box(m,c,-21,21,-22,20,z0,z0+7,ink,'lead');lathe(m,x,z,[[r+1.4,z0+7],[r+1.4,z0+9,ink],[r,z0+9.2,ink],[r,z1-2.6,ink,LATTICE,16],[r+1.4,z1-1.2,ink],[r+1.4,z1,ink]],32)
  for(let i=0;i<16;i++){const t=(i+.5)/16*tau;column(m,x+(r+1)*Math.cos(t),z+(r+1)*Math.sin(t),.7,z0+9.2,z1-3,ink,8);statue(m,x+(r+1)*Math.cos(t),z+(r+1)*Math.sin(t),z1,3.4,ink,{fine:false})}
  dome(m,x,z,r,z1,rise,'copper',32);ribs(m,x,z,r,z1,rise,16,'copper',.5);lathe(m,x,z,[[6,z1+rise-1.4],[5.4,z1+rise,'copper'],[4.6,z1+rise,'copper'],[4.6,z1+rise+12,'copper',ARCADE,8],[5.6,z1+rise+13,'copper'],[4,z1+rise+17,'copper'],[1.6,z1+rise+21,'copper'],[1,y+h-5.6,'gilt']],16);cross(m,x,z,y+h-6,6,f)
}

const own={
  // Langhans' gate of 1791 with Schadow's chariot. Napoleon took the chariot to Paris from 1806 to 1814.
  gate:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),east=side(f),L=17.4,D=5.5,c=14
    for(let i=0;i<6;i++){const a=-L+1.4+i*(2*L-2.8)/5;box(m,f,a-.55,a+.55,-D+1.8,D-1.8,y-2,y+c,ink);both(s=>column(m,...at(f,a,s*(D-1)),.88,y-.4,y+c,ink,14))}
    box(m,f,-L,L,-D,D,y+c,y+c+2.9,ink,null,ASHLAR,2,1.4);cornice(m,f,-L,L,-D,D,y+c+2.3,.9,.8,ink);box(m,f,-L+1.4,L-1.4,-D+1,D-1,y+c+3,y+c+6,ink);both(s=>pane(m,s>0?f:back(f),-8,8,D-.9,y+c+3.4,y+c+5.6,'relief'));cornice(m,f,-L+1.4,L-1.4,-D+1,D-1,y+c+5.6,.5,.6,ink);box(m,f,-4.6,4.6,-3.4,3.4,y+c+6,y+c+7,ink)
    if(o.year<1807||o.year>=1814)chariot(m,f,y+c+7,5.4)
    // The two houses beside it, like small temples, open to the city. Schinkel's Strack joined them with halls in 1868.
    both(s=>{const g=move(f,s*25.4,6),e=side(back(g)),k={...east,x:g.x,z:g.z};box(m,k,-9,9,-4.3,4.3,y-skirt,y+9,ink,null,ASHLAR,3,1.4,y);portico(m,k,-13,13,5.6,4,y,y+7.6,ink,{r:.55,rise:3});both(t=>{for(let i=0;i<7;i++)column(m,...at(k,-11+i*3.6,t*4.9),.5,y,y+7.6,ink,8)})
      if(o.year>=1868){box(m,f,s*17.4-(s<0?2.6:0),s*17.4+(s<0?0:2.6),-3,3,y+6.4,y+8.6,ink)}})
  },
  // The two-storey baroque armoury around a square court.
  armoury:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.year<1850?'sandstone':[.78,.68,.58],s=45,c=19.5,H=19,ring=(r)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(p=>at(f,...p)),part={ring:ring(s),holes:[ring(c)]}
    extrude(m,part,y-skirt,y+9.4,ink,null,ARCADE,4.7,8.4,y);rim(m,part.ring,.4,y+9,y+9.8,ink);extrude(m,part,y+9.4,y+H,ink,'copper',LATTICE,4.7,8.6,y+9.8);rim(m,part.ring,.9,y+H-1.4,y+H,ink);balustrade(m,{ring:part.ring},y+H,ink,{gap:4.7,tall:2.4})
    for(const g of four(f)){const e=g;box(m,e,s-1,s+1.8,-9.5,9.5,y-skirt,y+H,ink,ink,LATTICE,6.3,9.4,y);for(const b of [-8.8,-3,3,8.8])column(m,...at(e,s+2.4,b),.6,y+9.8,y+H-1.6,ink,8);box(m,e,s,s+3,-9.7,9.7,y+H-1.6,y+H,ink);pediment(m,e,s-4,s+3,-10,10,y+H,4.6,'copper',ink,'relief');pane(m,side(back(e)),-2.4,2.4,s+1.9,y,y+7.6,'shade',ARCADE)}
    if(o.year>=1880){const q=move(f,-32,0),x=q.x,z=q.z;dome(m,x,z,11,y+H,6.5,'glass',20)}
  },
  // Schinkel's museum: eighteen columns, and the round hall hidden in a block with the tamers of horses.
  altes:(m,parts,h,y,o)=>{
    const f=facing(o,parts),g=side(f),ink=stone(o),b=o.year<1850?'sandstone':[.76,.69,.56]
    box(m,f,-43.3,43.3,-26.5,18.6,y-skirt,y+18.6,b,'lead',LATTICE,8,8,y+3);both(s=>box(m,f,s*42.2-1.1,s*42.2+1.1,18,26.5,y-skirt,y+16,ink));box(m,f,-43.3,43.3,18.6,26.5,y-skirt,y+3.2,ink)
    for(let i=0;i<18;i++){const a=-38.6+i*77.2/17;column(m,...at(f,a,25.4),.72,y+3.2,y+15.4,ink,12);statue(m,...at(f,a,25.6),y+19.2,1.9,ink,{fine:false})}
    pane(m,f,-41,41,18.7,y+3.6,y+15.2,o.year>=1848?CLINKER:'plaster');box(m,f,-43.3,43.3,17,26.5,y+15.4,y+18.6,ink);cornice(m,f,-43.3,43.3,-26.5,26.5,y+17.8,.7,1,ink);flat(m,f,-43,43,-26.2,24,y+18.9)
    const c=move(f,0,-2);box(m,c,-13.5,13.5,-13.5,13.5,y+18.6,y+26.5,ink,'lead');cornice(m,c,-13.5,13.5,-13.5,13.5,y+25.7,.5,.8,ink);flat(m,c,-13,13,-13,13,y+26.5);both(i=>both(j=>{const p=move(c,i*12,j*12);horse(m,p,y+26.5,3.6,'bronze',1);statue(m,...at(p,1.4,0),y+26.5,2.6,'bronze',{fine:false})}))
    const s=move(g,26.5,0);steps(m,s,-1,9.6,14.4,y,3.2,9,GRANITE);both(t=>{box(m,s,-1,9.6,t*16-1.6,t*16+1.6,y-2,y+3.2,ink);const q=side(back(move(s,7.4,t*16)));if(o.year>=(t<0?1843:1861)){horse(m,q,y+3.2,3.8,'bronze',1.4);statue(m,...at(q,0,-.2),y+5.2,2.4,'bronze')}})
  },
  neues:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink='plaster';for(const s of [-1,1])block(m,f,s>0?10:-52,s>0?52:-10,-20,20,y,23,ink,{rows:3,bay:4,roof:'lead'});both(i=>both(j=>{const t=move(f,i*46,j*14.6);box(m,t,-6.5,6.5,-6,6,y-skirt,y+25.5,ink,ink,LATTICE,4.2,7.6,y);cornice(m,t,-6.5,6.5,-6,6,y+24.7,.5,.8,ink);dome(m,t.x,t.z,5.4,y+25.5,3,'copper',14)}))
    box(m,f,-10,10,-21.4,21.4,y-skirt,y+26,ink,null,LATTICE,5,8.2,y);const g=side(f);pediment(m,g,-22,22,-10.6,10.6,y+26,5,'lead',ink,'relief')
  },
  // Stüler and Strack's temple of 1876 on its high base, the king on horseback on the stairs.
  temple:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.year<1890?'sandstone':[.74,.62,.52],B=11.5
    box(m,f,-31,31,-15.8,15.8,y-skirt,y+B,ink,ink,WINDOWS,5,5,y+1);const e=at(f,-31,0);drum(m,...e,12.4,12.4,y-skirt,y+B,ink,18,LATTICE,12);cornice(m,f,-31,31,-15.8,15.8,y+B-.9,.5,.9,ink)
    box(m,f,-31,21,-13,13,y+B,y+23.5,ink,null,LATTICE,4.6,11.4,y+B);drum(m,...e,11,11,y+B,y+21.5,ink,18,LATTICE,12);drum(m,...e,11.4,0,y+21.5,y+25.5,'copper',18);both(s=>{for(let i=0;i<12;i++)column(m,...at(f,-29+i*4.5,s*13.4),.6,y+B,y+21.4,ink,8)})
    for(let i=0;i<8;i++)column(m,...at(f,29.4,-13.2+i*26.4/7),.72,y+B,y+21.4,ink,12);for(let i=0;i<8;i++)column(m,...at(f,25,-13.2+i*26.4/7),.66,y+B,y+21.4,ink,8);box(m,f,-31,30.4,-14.2,14.2,y+21.4,y+24,ink);cornice(m,f,-31,30.4,-14.2,14.2,y+23.4,.6,.8,ink);pediment(m,f,-31,30.9,-14.8,14.8,y+24.1,5.6,'copper',ink,'relief');statue(m,...at(f,30,0),y+29.6,2.8,ink,{fine:false})
    // Two flights of stairs meet at the horseman.
    box(m,f,31,41,-6,6,y-skirt,y+B-3,ink,ink,ASHLAR,2,1.2,y);both(s=>{for(let i=0;i<9;i++)box(m,f,34,41,s*(6+i*1.3)-(s<0?1.3:0),s*(6+i*1.3)+(s<0?0:1.3),y-2,y+(B-3)*(1-(i+.5)/9),ink)});if(o.year>=1886){box(m,f,36,41,-2.6,2.6,y+B-3,y+B,ink);rider(m,side(back(move(f,38.4,0))),y+B-1,8,y+B-3)}
  },
  // Ihne's museum at the tip of the island: round front with a great dome.
  bode:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o);for(const p of parts)extrude(m,simple(p,1),y-skirt,y+21.5,ink,'copper',LATTICE,4.6,9.6,y);balustrade(m,{ring:simple(parts[0],1).ring},y+21.5,ink,{gap:14,tall:2.8})
    const t=move(f,o.tip,o.off||0),{x,z}=t;drum(m,x,z,17,17,y-skirt,y+22,ink,28,LATTICE,14,2);for(let i=0;i<14;i++){const a=(i+.5)/14*tau;column(m,x+17.8*Math.cos(a),z+17.8*Math.sin(a),.62,y+6,y+19,ink,8)}lathe(m,x,z,[[18.8,y+19],[19,y+21,ink],[17.4,y+21.2,ink],[17.4,y+22.6,ink]],28)
    lathe(m,x,z,[[13.4,y+22.6],[13.4,y+29,ink,LATTICE,14],[14.2,y+30,ink]],28);dome(m,x,z,13.6,y+30,h-37,'copper',28);ribs(m,x,z,13.6,y+30,h-37,14,'copper',.4);lantern(m,x,z,2.4,y+h-7.6,7.6,ink)
    const u=at(f,o.rear,4);drum(m,...u,8,8,y+20,y+27,ink,16,LATTICE,10);dome(m,...u,8.4,y+27,8,'copper',18);lantern(m,...u,1.5,y+34.4,5,ink)
  },
  // Messel's three temples around the altar of Pergamon.
  pergamon:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=[.72,.66,.55],hall=(g,a0,a1,s,q)=>{box(m,g,a0,a1,-s,s,y-skirt,y+q,ink,null,null,5,5,y);for(let a=a0+2.4;a<a1;a+=5.2)both(e=>box(m,g,a-.7,a+.7,e*s-(e<0?.9:0),e*s+(e<0?0:.9),y+3,y+q-2,ink));cornice(m,g,a0,a1,-s,s,y+q-2,.8,2,ink);pediment(m,g,a0,a1+.4,-s-.6,s+.6,y+q,s*.42,'lead',ink);for(let i=0;i<6;i++)column(m,...at(g,a1+.7,-s+1.8+i*(2*s-3.6)/5),.9,y+4,y+q-2,ink,8)}
    both(s=>hall(back(move(f,6,s*44)),-50,60,14.5,21));box(m,f,28,60,-32,32,y-skirt,y+24,ink,'glass');cornice(m,f,28,60,-32,32,y+23,.8,1.4,ink);flat(m,f,30,58,-30,30,y+24.6,'glass');box(m,f,20,28,-29,29,y-skirt,y+9,ink)
  },
  dom:(m,parts,h,y,o)=>cathedral(m,facing(o,parts),y,h,stone(o)),
  // Boumann's cathedral of 1750. Schinkel gave it the portico with columns and two small domes in 1817 to 1822.
  olddom:(m,parts,h,y,o)=>{
    const f=facing(o,parts),g=side(f),ink=o.year<1822?'plaster':'sandstone';block(m,f,-44,44,-13,13,y,15.5,ink,{rows:2,bay:5,slope:4,roof:'copper'});portico(m,g,12,20,11,6,y+1.6,y+12.4,ink,{r:.7,rise:4.6});steps(m,g,13,24,11,y,1.6,5,GRANITE)
    const c=(a,r,q)=>{const p=at(f,a,2);lathe(m,...p,[[r,y+14],[r,y+q*.55,ink,LATTICE,12],[r*1.12,y+q*.58,ink]],20);dome(m,...p,r,y+q*.58,q*.24,'copper',20);lantern(m,...p,r*.24,y+q*.8,q*.2,ink)};c(0,7.6,o.year<1822?44:42);if(o.year>=1822)both(s=>c(s*14,2.6,29))
  },
  royalpalace:(m,parts,h,y,o)=>palace(m,facing(o,parts),y,o.year<1850?'sandstone':[.62,.56,.46],o.year),
  gontard:(m,parts,h,y,o)=>gontard(m,facing(o,parts),y,h,stone(o)),
  // Schinkel's theatre of 1821: wide stairs, a portico of six columns, two gables above each other.
  theatre:(m,parts,h,y,o)=>{
    const f=facing(o,parts),e=side(f),ink=stone(o);both(s=>block(m,f,s>0?18:-38,s>0?38:-18,-17,17,y,17.5,ink,{kind:FRENCH,rows:3,bay:3.4,base:3.6}));both(s=>pediment(m,s>0?f:back(f),18,38.5,-17.5,17.5,y+17.5,4.4,'copper',ink))
    box(m,f,-18.5,18.5,-28,18,y-skirt,y+25.5,ink,null,FRENCH,3.4,6,y+3.6);cornice(m,f,-18.5,18.5,-28,18,y+24.6,.6,1,ink);const t=move(e,-5,0);pediment(m,t,-23,23.6,-19,19,y+25.6,7,'copper',ink,'relief');chariotOf(m,move(e,17,0),y+32.4,4)
    portico(m,e,17,27,13,6,y+3.6,y+14.6,ink,{r:.72,rise:4.8});steps(m,e,18,37,13,y,3.6,10,GRANITE);both(s=>{box(m,e,27,36,s*14.4-1.4,s*14.4+1.4,y-2,y+4,ink);horse(m,{...side(back(e)),...pos(move(e,33,s*14.4))},y+4,2.6,'bronze')})
  },
  // Knobelsdorff's church after the Pantheon, 1747 to 1773; the dome got its copper in 1887.
  hedwig:(m,parts,h,y,o)=>{
    const f=back(facing(o,parts)),ink=stone(o),c=move(f,-3,0),{x,z}=c,r=19.4;drum(m,x,z,r,r,y-skirt,y+15.4,ink,36,LATTICE,16);lathe(m,x,z,[[r+.8,y+15.4],[r+.8,y+16.6,ink],[r-.6,y+16.8,ink],[r-.6,y+18.4,ink]],36);dome(m,x,z,r-.8,y+18.2,h-23,o.year<1887?'tile':'copper',36);lantern(m,x,z,2.6,y+h-5.4,6,ink)
    box(m,f,12,18.5,-14,14,y-skirt,y+14,ink,'copper');const s=side(back(f));portico(m,f,14,20.4,13.6,6,y+1.6,y+13.4,ink,{r:.75,rise:5.4});steps(m,f,18,24,13.6,y,1.6,5,GRANITE);for(const b of [-6,0,6])pane(m,s,b-1.5,b+1.5,18.6,y+1.6,y+8,'shade',ARCADE);const k=at(f,-29,0);drum(m,...k,7,7,y-skirt,y+10,ink,18,LATTICE,8);dome(m,...k,7.2,y+10,5.4,'copper',18)
  },
  opera:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.year<1850?'sandstone':[.8,.74,.62];block(m,f,-45,43,-16.5,16.5,y,17.4,ink,{kind:LATTICE,rows:2,bay:5,base:3,slope:5.4,roof:'copper'});both(s=>{const g={...side(f),...pos(move(f,-2,s*16.5))},e=s>0?g:back(g);box(m,e,-1,2.4,-9,9,y-skirt,y+18,ink,ink,LATTICE,5,8.6,y);pediment(m,e,-6,2.8,-9.4,9.4,y+18,3.6,'copper',ink)})
    portico(m,f,42,50,11,6,y+4.4,y+15.4,ink,{r:.68,rise:4.6});box(m,f,42,50,-11,11,y-skirt,y+4.4,ink,ink,ASHLAR,2,1.2,y);both(s=>steps(m,{...side(f),...pos(move(f,46,s*11))},s>0?0:-7,s>0?7:0,3.4,y,4.2,1,ink));figures(m,f,49.6,10.4,3,y+17.8,2.8,ink)
    if(o.year>=1927){box(m,f,-44,-14,-14,14,y+17,y+h,ink,'copper');both(s=>block(m,f,-45,-16,s>0?16.5:-27,s>0?27:-16.5,y,16,ink,{rows:3}))}
  },
  // The palace of Prince Henry, the university since 1810. It grew to the north in 1913 to 1920.
  university:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.year<1850?'plaster':[.82,.75,.6],H=21,w=(a0,a1,b0,b1)=>block(m,f,a0,a1,b0,b1,y,H,ink,{kind:LATTICE,rows:3,bay:4.6,slope:4,roof:'copper'});w(2,20,-56,56);both(s=>w(20,70,s>0?38:-56,s>0?56:-38));if(o.year>=1916){both(s=>w(-72,2,s>0?38:-56,s>0?56:-38));w(-72,-56,-38,38)}
    const g=f;box(m,g,18,23,-13,13,y-skirt,y+H+.6,ink,'copper',LATTICE,5,7,y);for(let i=0;i<6;i++)column(m,...at(g,24,-12+i*4.8),.72,y+6.6,y+H-1.6,ink,10);box(m,g,23,25,-13,13,y-1,y+6.6,ink,ink,ARCADE,4.8,5.6,y);box(m,g,22,25,-13.2,13.2,y+H-1.6,y+H+.8,ink);figures(m,g,24.2,12,6,y+H+.8,3,ink);both(s=>{const e=move(f,70,s*47);box(m,e,-3,1.4,-8,8,y-skirt,y+H+.4,ink,'copper',LATTICE,5,7,y);for(const b of [-6.6,-2.2,2.2,6.6])column(m,...at(e,2,b),.62,y+6.6,y+H-1.6,ink,8);box(m,e,1,3,-8,8,y-1,y+6.6,ink);box(m,e,.6,3,-8.2,8.2,y+H-1.6,y+H+.6,ink);figures(m,e,2,6.6,4,y+H+.6,2.6,ink)})
    if(o.year>=1883)both(s=>statue(m,...at(f,74,s*14),y+2,3,'marble',{turn:looking(f)}))
  },
  // Its hollow front made the people of Berlin call it the chest of drawers.
  library:(m,parts,h,y,o)=>{
    const f=facing(o,parts),e=side(back(f)),ink=stone(o),H=20.5,n=12,q=t=>[t*36,16-13*Math.cos(t*Math.PI/2)*.8];const line=Array.from({length:n+1},(_,i)=>q(i/n*2-1)),ring=[...line.map(([a,b])=>at(f,a,-b)),at(f,36,14),at(f,-36,14)]
    extrude(m,{ring,holes:[]},y-skirt,y+6.4,ink,null,ASHLAR,3,1.3,y);extrude(m,{ring,holes:[]},y+6.4,y+H,ink,'copper',LATTICE,4.6,6.8,y+6.6);rim(m,ring,.7,y+H-1.4,y+H,ink);balustrade(m,{ring},y+H,ink)
    for(let i=1;i<n;i++){const [a,b]=line[i];column(m,...at(f,a,-b-1),.62,y+6.6,y+H-1.4,ink,8);if(i%2)statue(m,...at(f,a,-b-.6),y+H+.9,2.7,ink,{fine:false})}
    const c=move(e,3,0);box(m,c,0,6,-10,10,y-skirt,y+H+2,ink,'copper',LATTICE,5,7,y);for(const b of [-9,-7,7,9])column(m,...at(c,6.8,b),.66,y+6.6,y+H-1,ink,8);box(m,c,5,7.8,-10,10,y+H-1,y+H+2.2,ink);figures(m,c,6.6,8,4,y+H+2.2,3.2,ink)
    both(s=>{const g=move(f,s*41,0);box(m,g,-6.6,6.6,-17,15,y-skirt,y+H+1,ink,'copper',LATTICE,4.6,7,y);cornice(m,g,-6.6,6.6,-17,15,y+H,.7,1,ink);const p=move(e,17,-s*41);for(const b of [-5.4,-3.4,3.4,5.4])column(m,...at(p,.8,b),.62,y+6.6,y+H-.6,ink,8);box(m,p,-1,1.8,-6.6,6.6,y+H-.6,y+H+1.4,ink);figures(m,p,.8,5,3,y+H+1.4,3,ink)})
  },
  // Schinkel's guardhouse of 1818: a Roman fort with a Doric portico.
  guard:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o);box(m,f,-11,8,-10.6,10.6,y-skirt,y+8.8,ink,'lead',ASHLAR,2.6,1.2,y);both(i=>both(j=>{const t=move(f,i>0?6:-9,j*9);box(m,t,-2.6,2.6,-2.6,2.6,y-skirt,y+9.6,ink);cornice(m,t,-2.6,2.6,-2.6,2.6,y+9,.35,.6,ink)}));portico(m,f,7,13.4,8,6,y+.8,y+7,ink,{r:.52,rise:2.9,beam:1.8});steps(m,f,8,15.4,8,y,.8,3,GRANITE)
    if(o.year>=1822)both(s=>{const p=at(f,18,s*16);box(m,{...f,x:p[0],z:p[1]},-.9,.9,-.9,.9,y-1,y+2.8,'marble');statue(m,...p,y+2.8,2.9,'marble',{turn:looking(f)})})
  },
  // Knoblauch and Stüler's synagogue of 1866: yellow and red brick, and a dome with golden ribs.
  newsynagogue:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=[.76,.56,.36],roof=[.33,.46,.46],e=move(f,41,0),{x,z}=move(e,-7,0)
    box(m,f,-46,30,-15,15,y-skirt,y+19,ink,null,ARCADE,6,16,y);gable(m,f,-46,30,-15.4,15.4,y+19,5,'lead',ink);box(m,e,-14,2,-14.5,14.5,y-skirt,y+20,ink,'lead',ARCADE,4,6.4,y);for(const q of [5,10,15])box(m,e,1,2.15,-14.6,14.6,y+q,y+q+.6,'brickwork');box(m,e,1.4,2.3,-14.7,14.7,y+19,y+21,ink,ink,MERLONS,1.4,1.6)
    const s=side(back(e));for(const b of [-4,0,4])pane(m,s,b-1.4,b+1.4,2.4,y+.4,y+7,'shade',ARCADE);both(k=>{const t=move(e,-1,k*11.4);box(m,t,-3,3,-3,3,y-skirt,y+24,ink,ink,ARCADE,3,6,y);lathe(m,t.x,t.z,[[2.9,y+24],[2.9,y+29,ink,ARCADE,8],[3.3,y+29.6,'gilt'],[3.6,y+31.6,roof],[3,y+34,roof],[1,y+36,roof],[.2,y+37,'gilt'],[0,y+39.4,'gilt']],12)})
    lathe(m,x,z,[[7.4,y+20],[7.4,y+29,ink,ARCADE,16],[8,y+30,'gilt'],[8.6,y+33,roof],[8.4,y+36.4,roof],[6.4,y+40.6,roof],[3,y+43.8,roof],[1.4,y+44.8,'gilt'],[1.2,y+47,'gilt'],[.3,y+48,'gilt'],[0,y+h,'gilt']],20)
    for(let i=0;i<10;i++){const a=i/10*tau,p=(r,q)=>[x+r*Math.cos(a),y+q,z+r*Math.sin(a)],w=(r,q,t)=>[x+r*Math.cos(a+t),y+q,z+r*Math.sin(a+t)];[[8.1,30],[8.75,33],[8.55,36.4],[6.55,40.6],[3.1,43.9]].reduce((u,v)=>{m.quad(w(...u,.045),w(...u,-.045),w(...v,-.045),w(...v,.045),'gilt');return v})}
  },
  // Waesemann's town hall of red brick, 1861 to 1869.
  redhall:(m,parts,h,y,o)=>{
    const f=facing(o,parts),e=side(back(f)),ink=CLINKER,H=27,w=(a0,a1,b0,b1)=>{box(m,f,a0,a1,b0,b1,y-skirt,y+H,ink,'lead',ARCADE,5,8.4,y);cornice(m,f,a0,a1,b0,b1,y+H-1.4,.6,1.4,ink);flat(m,f,a0,a1,b0,b1,y+H+.1)};w(-50,50,-45,-31);w(-50,50,31,45);both(s=>w(s>0?36:-50,s>0?50:-36,-31,31));w(-7,7,-31,31);w(-36,36,-5,5)
    for(const g of four(f)){const l=g.ux===f.ux||g.ux===-f.ux?[50,45]:[45,50];for(let b=-l[1]+5;b<l[1]-2;b+=5)box(m,g,l[0],l[0]+.5,b-.5,b+.5,y-1,y+H-1.4,ink)}both(i=>both(j=>{const t=move(f,i*45,j*40);box(m,t,-5.6,5.6,-5.6,5.6,y-skirt,y+H+3,ink,'lead',ARCADE,5,9,y);cornice(m,t,-5.6,5.6,-5.6,5.6,y+H+2,.6,1,ink)}))
    const t=move(e,39,0),s=7;box(m,t,-s,s,-s,s,y-skirt,y+44,ink,ink,ARCADE,4.6,9,y);cornice(m,t,-s,s,-s,s,y+43,.8,1.2,ink);pane(m,side(back(t)),-3,3,s+.1,y,y+11,'shade',ARCADE);storey(m,t,s*.9,y+44,y+56,ink,{open:.5,glass:ARCADE});both(i=>both(j=>{const c=at(t,i*s*.86,j*s*.86);drum(m,...c,1.6,1.6,y+44,y+67,ink,8,ARCADE,8,3)}));box(m,t,-s*.68,s*.68,-s*.68,s*.68,y+56,y+69,ink,ink,ARCADE,4,11);for(const g of four(t)){const c=side(back(g));pane(m,c,-2.2,2.2,s*.68+.1,y+58.4,y+62.8,'marble')}cornice(m,t,-s*.8,s*.8,-s*.8,s*.8,y+69,.6,1.4,ink);drum(m,t.x,t.z,.35,.12,y+70,y+h+14,'marble',6)
  },
  // Wallot's Reichstag of 1894, small; the museum of castles shows it in detail. The dome burned out in 1933.
  parliament:(m,parts,h,y,o)=>{
    const f=facing(o,parts),e=side(back(f)),ink=stone(o),H=27,w=(a0,a1,b0,b1)=>{box(m,f,a0,a1,b0,b1,y-skirt,y+H,ink,'copper',LATTICE,6,11,y);cornice(m,f,a0,a1,b0,b1,y+H-1.6,.9,1.8,ink);flat(m,f,a0+1,a1-1,b0+1,b1-1,y+H+.3,'copper')};w(-66,66,-46,-28);w(-66,66,28,46);both(s=>w(s>0?46:-66,s>0?66:-46,-28,28));w(-20,20,-28,28)
    both(i=>both(j=>{const t=move(f,i*58,j*38.5),s=10;box(m,t,-s,s,-s,s,y-skirt,y+38,ink,ink,LATTICE,6.4,12.4,y);cornice(m,t,-s,s,-s,s,y+37,1,1.6,ink);both(a=>both(b=>statue(m,...at(t,a*8,b*8),y+38.6,4,ink,{fine:false})));box(m,t,-6.4,6.4,-6.4,6.4,y+38.6,y+41,ink)}))
    portico(m,e,44,56,17,6,y+5,y+21,ink,{r:1.15,rise:7,beam:3.4,deep:2});steps(m,e,46,72,17,y,5,12,GRANITE);const d=move(e,0,0),r=15;box(m,d,-r-1,r+1,-r-3,r+3,y+H,y+37,ink);cornice(m,d,-r-1,r+1,-r-3,r+3,y+36,.6,1,ink)
    const q=[[r,37],[r*.98,45],[r*.84,53],[r*.6,59],[r*.32,63]];q.slice(1).forEach(([r1,q1],k)=>{const [r0,q0]=q[k],c=(r,v)=>[[-r,-r*1.14],[r,-r*1.14],[r,r*1.14],[-r,r*1.14]].map(([a,b])=>put(d,a,b,y+v)),u=c(r0,q0),v=c(r1,q1);u.forEach((p,i)=>{const n=(i+1)%4;m.quad(u[n],p,v[i],v[n],o.year<1933?'glass':'shade',FRENCH,9,2)});both(i=>both(j=>{const a=put(d,i*r0,j*r0*1.14,y+q0),b=put(d,i*r1,j*r1*1.14,y+q1),t=.5,x=v=>[v[0]+t,v[1],v[2]+t],z=v=>[v[0]-t,v[1]+.3,v[2]-t];m.quad(z(a),x(a),x(b),z(b),'gilt');m.quad(x(a),z(a),z(b),x(b),'gilt')}))})
    lathe(m,d.x,d.z,[[4.4,y+63],[4.6,y+64,'gilt'],[2.8,y+64,'gilt'],[2.8,y+69,'gilt',ARCADE,8],[3.4,y+70,'gilt'],[1.4,y+72.6,'gilt'],[0,y+75,'gilt']],12)
  },
  // The oldest church. It had one spire until the twin towers of 1878.
  nikolai:(m,parts,h,y,o)=>{
    const f=facing(o,parts),t=o.year>=1877;parish(m,parts,h,y,{...o,tint:'brickwork',roof:'tile',ridge:33,eave:.42,half:0,towers:[]});const g=move(f,-31,0);box(m,g,-5.5,5.5,-11,11,y-skirt,y+30,t?'brickwork':[.55,.5,.46],'tile',GOTHIC,5,12,y)
    if(t)both(s=>{const q=move(g,0,s*5.7);storey(m,q,5,y+30,y+45,'brickwork',{glass:GOTHIC});for(const e of four(q))m.tri(put(e,-5,5.1,y+45),put(e,5,5.1,y+45),put(e,0,3,y+53),'brickwork');drum(m,q.x,q.z,5.2,0,y+45,y+84,'copper',8)})
    else{const q=move(g,0,6);storey(m,q,4.6,y+30,y+38,'brickwork',{glass:GOTHIC});lathe(m,q.x,q.z,[[5,y+38],[3.4,y+44,'slate'],[1.6,y+50,'slate'],[0,y+68,'slate']],8)}
  },
  // Schinkel's church of red brick, 1831: two flat towers with pinnacles.
  werder:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=CLINKER;box(m,f,-26,30,-9.6,9.6,y-skirt,y+22,ink,'lead',GOTHIC,6,18,y);for(let a=-24;a<30;a+=6)both(s=>{const p=at(f,a,s*9.8);drum(m,...p,.9,.7,y-2,y+25,ink,6)})
    both(s=>{const t=move(f,-28.6,s*5.4);box(m,t,-4.6,4.6,-4.6,4.6,y-skirt,y+22,ink,null,GOTHIC,5,18,y);storey(m,t,4.5,y+22,y+36,ink,{glass:GOTHIC});both(i=>both(j=>drum(m,...at(t,i*4.2,j*4.2),.8,0,y+34,y+h,ink,6)))});box(m,f,-32,-24,-2,2,y-skirt,y+24,ink)
  },
  marien:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=[.72,.66,.56],t=move(f,-35,0);parish(m,parts,h,y,{...o,tint:'brickwork',roof:'tile',ridge:30,eave:.5,half:0,towers:[]});box(m,t,-6.4,6.4,-6.6,6.6,y-skirt,y+42,ink,ink,GOTHIC,6,18,y);cornice(m,t,-6.4,6.4,-6.6,6.6,y+41,.5,1,ink)
    // Langhans put the crown between Gothic and antique on the old tower in 1790.
    if(o.year<1790){lathe(m,t.x,t.z,[[6,y+42],[5,y+48,'copper'],[2.6,y+52,'copper'],[2.6,y+58,'copper',ARCADE,8],[3.2,y+59,'copper'],[0,y+76,'copper']],8);return}
    storey(m,t,5.2,y+42,y+52,'sandstone',{glass:GOTHIC,open:.6});both(i=>both(j=>{const p=at(t,i*5.6,j*5.6);drum(m,...p,.9,0,y+42,y+56,'sandstone',4)}));lathe(m,t.x,t.z,[[4,y+52],[3.8,y+60,'copper',GOTHIC,8],[4.4,y+61,'copper'],[2.6,y+62,'copper'],[2.4,y+68,'copper',GOTHIC,8],[3,y+69,'copper'],[.5,y+h-4,'copper'],[0,y+h,'gilt']],8)
  },
  // Four half circles around a square, and the tower with the first bells of Berlin that played tunes.
  parochial:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink='plaster',c=move(f,6,0);box(m,c,-9,9,-9,9,y-skirt,y+17,ink);for(const g of four(c)){const p=at(g,9,0);drum(m,...p,9,9,y-skirt,y+14,ink,18,LATTICE,9);drum(m,...p,9.4,1,y+14,y+20,'tile',18)}hip(m,c,-10,10,-10,10,y+17,8,'tile',SHINGLES)
    const t=move(f,-21,0);box(m,t,-4,8,-11,11,y-skirt,y+15,ink,'tile',LATTICE,5,7,y);storey(m,t,4.8,y+15,y+32,ink);if(o.year>=1714){storey(m,t,4,y+32,y+44,ink,{open:.6,glass:ARCADE});both(i=>both(j=>{const p=move(t,i*4.2,j*4.2);statue(m,p.x,p.z,y+32.6,3,'gilt',{fine:false})}));lathe(m,t.x,t.z,[[4,y+44],[3,y+48,'copper'],[2.4,y+50,'copper'],[2.4,y+54,'copper',ARCADE,8],[1.2,y+57,'copper'],[0,y+65,'gilt']],8)}
  },
  sophie:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink='plaster';block(m,f,-18,24,-13,13,y,12,ink,{rows:1,bay:5,slope:9,roof:'tile'});if(o.year<1734)return
    const t=move(f,-22,0);storey(m,t,4.4,y-skirt,y+15,ink);storey(m,t,4,y+15,y+28,ink,{open:.42});storey(m,t,3.5,y+28,y+40,ink,{open:.6,glass:ARCADE});both(i=>both(j=>both(k=>column(m,...at(t,i*3.8,j*3.8+k*.01),.4,y+28,y+38.8,ink,6))));lathe(m,t.x,t.z,[[4.2,y+40],[3.8,y+44,'copper'],[2.4,y+47,'copper'],[2,y+48,'copper'],[2,y+53,'copper',ARCADE,8],[2.6,y+54,'copper'],[1.2,y+58,'copper'],[.5,y+62,'gilt'],[0,y+h,'gilt']],12)
  },
  // Round churches of the Friedrichstadt under a high bent roof with a lantern.
  rotunda:(m,parts,h,y,o)=>{
    const f=facing(o,parts),r=o.r,ink='plaster',{x,z}=f;drum(m,x,z,r,r,y-skirt,y+h*.32,ink,32,LATTICE,16,2);lathe(m,x,z,[[r+.6,y+h*.32],[r+.6,y+h*.35,ink],[r*.9,y+h*.47,'tile'],[r*.66,y+h*.6,'tile'],[r*.34,y+h*.67,'tile'],[r*.17,y+h*.69,'copper']],24);lantern(m,x,z,r*.17,y+h*.69,h*.31,ink);for(const g of o.arms?four(f):[f]){box(m,g,r-2,r+3.4,-4.6,4.6,y-skirt,y+h*.27,ink,null,LATTICE,4,6,y);gable(m,g,r-5,r+3.6,-5,5,y+h*.27,2.6,'tile',ink)}
  },
  // Schinkel's school of architecture: a cube of red brick with eight bays on every side.
  academy:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=CLINKER,s=22.9;box(m,f,-s,s,-s,s,y-skirt,y+21,ink,'lead',WINDOWS,s/4,4.9,y);for(const g of four(f)){for(let i=0;i<=8;i++)box(m,g,s,s+.55,-s+i*s/4-.5,-s+i*s/4+.5,y-1,y+21,ink);both(t=>pane(m,side(back(g)),t*2.85-1.2,t*2.85+1.2,s+.2,y,y+5,'shade'))}for(const q of [5,11.4,16.6])rim(m,[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>at(f,...p)),.35,y+q,y+q+.4,'terrace');cornice(m,f,-s,s,-s,s,y+20.4,.7,1.1,ink);flat(m,f,-s,s,-s,s,y+21.5)
  },
  // Hitzig's exchange: a colonnade of two storeys to the Spree.
  exchange:(m,parts,h,y,o)=>{
    const ink=stone(o);for(const p of parts){const q=simple(p,1);extrude(m,q,y-skirt,y+h,ink,'lead',LATTICE,5,h/2-.6,y);rim(m,q.ring,.9,y+h-1.6,y+h,ink);balustrade(m,{ring:q.ring},y+h,ink,{gap:10,tall:3})
      const f=facing(o,parts),n=o.n||13;box(m,f,o.edge,o.edge+4,-o.half,o.half,y-skirt,y+5,ink,ink,ARCADE,5,4.6,y);for(let i=0;i<n;i++)column(m,...at(f,o.edge+3,-o.half+1+i*(2*o.half-2)/(n-1)),.85,y+5,y+h-2.4,ink,10);box(m,f,o.edge-1,o.edge+4,-o.half,o.half,y+h-2.4,y+h,ink);figures(m,f,o.edge+3,o.half-2,7,y+h,3.4,ink)}
  },
  // A palace with a tower of round storeys: the second town hall of 1911.
  tower:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.tint||stone(o);european.palace(m,parts.map(p=>simple(p,1.2)),o.ridge,y,{...o,centre:null,tint:ink,roof:'tile'});const {x,z}=move(f,...o.tower),t={...f,x,z},s=9
    box(m,t,-s,s,-s,s,y-skirt,y+44,ink,ink,LATTICE,6,8.6,y);cornice(m,t,-s,s,-s,s,y+43,.7,1.2,ink);lathe(m,x,z,[[8.2,y+44],[8.2,y+48,ink]],24);for(const [r,a,b] of [[7.6,48,64],[6,68,80]]){drum(m,x,z,r-1.6,r-1.6,y+a,y+b,ink,16,LATTICE,8);for(let i=0;i<16;i++)column(m,x+(r-.5)*Math.cos(i/16*tau),z+(r-.5)*Math.sin(i/16*tau),.42,y+a,y+b,ink,6);lathe(m,x,z,[[r,y+b],[r+.5,y+b+1.4,ink],[r-1.4,y+b+1.6,ink],[r-1.4,y+b+4,ink]],20)}
    dome(m,x,z,5,y+84,8,'copper',18);lathe(m,x,z,[[1.4,y+91.4],[1.4,y+96,'copper',ARCADE,8],[.6,y+97.4,'copper']],10);statue(m,x,z,y+97.4,4,'gilt')
  },
  // The column of victory at its first place in front of the Reichstag, one drum shorter than today.
  victory:(m,parts,h,y,o)=>{
    const f=facing(o,parts),{x,z}=f;for(let i=0;i<4;i++)box(m,f,-14+i,14-i,-14+i,14-i,y-1,y+.5+i*.45,GRANITE);box(m,f,-9.4,9.4,-9.4,9.4,y,y+7.4,[.55,.3,.27],GRANITE);for(const g of four(f))pane(m,g,-6,6,9.5,y+3,y+6,'bronze');cornice(m,f,-9.4,9.4,-9.4,9.4,y+7,.4,.6,GRANITE);drum(m,x,z,4.6,4.6,y+7.4,y+12.4,'gilt',18);for(let i=0;i<16;i++)column(m,x+7.4*Math.cos(i/16*tau),z+7.4*Math.sin(i/16*tau),.42,y+7.4,y+12.4,GRANITE,6);lathe(m,x,z,[[8.2,y+12.4],[8.2,y+14,GRANITE],[4,y+14.2,GRANITE]],24)
    let q=y+14;for(const r of [3.3,3,2.7]){drum(m,x,z,r,r*.95,q,q+10.6,'sandstone',20);for(let i=0;i<20;i++){const a=i/20*tau;drum(m,x+(r+.1)*Math.cos(a),z+(r+.1)*Math.sin(a),.26,.2,q+2,q+8.4,'gilt',5)}drum(m,x,z,r+.35,r+.35,q+10,q+10.8,'sandstone',20);q+=10.8}lathe(m,x,z,[[3.4,q],[3.6,q+1.6,'sandstone'],[1.4,q+2,'bronze'],[1.2,q+3.4,'bronze']],16);statue(m,x,z,q+3.4,h-(q+3.4-y),'gilt',{turn:looking(f)});for(const s of [-1,1])m.quad(put(f,-.3,s*.6,q+8.6),put(f,-1.4,s*3.4,q+9.4),put(f,-1.2,s*3.2,q+12.4),put(f,-.3,s*.6,q+10.6),'gilt'),m.quad(put(f,-.3,s*.6,q+10.6),put(f,-1.2,s*3.2,q+12.4),put(f,-1.4,s*3.4,q+9.4),put(f,-.3,s*.6,q+8.6),'gilt')
  },
  // Begas' monument to the first emperor, in a curved hall with chariots at its ends.
  emperor:(m,parts,h,y,o)=>{
    const f=back(facing(o,parts)),ink=stone(o),e=f;for(let i=0;i<5;i++)box(m,e,-15,15-i,-34+i,34-i,y-4,y+.4+i*.4,GRANITE);box(m,e,-15,-12.4,-33,33,y,y+9,ink,ink,ARCADE,4,8,y);both(s=>box(m,e,-15,6,s*33-(s<0?0:5),s*33+(s<0?5:0),y,y+9,ink,ink,ARCADE,4,8,y));for(let i=0;i<14;i++)column(m,...at(e,-9.6,-26+i*4),.5,y+2,y+8.6,ink,8);both(s=>{for(let i=0;i<4;i++)column(m,...at(e,-8+i*4,s*26.6),.5,y+2,y+8.6,ink,8)});box(m,e,-13,-9,-28,28,y+8.6,y+10,ink)
    both(s=>chariot(m,side(back(move(e,-2,s*30))),y+10,4.6));box(m,e,-5,5,-4.4,4.4,y+2,y+7,GRANITE);box(m,e,-3.4,3.4,-2.8,2.8,y+7,y+10.6,'bronze');rider(m,side(back(e)),y+8,h-8,y+7);both(i=>both(j=>statue(m,...at(e,i*4.4,j*3.8),y+7,3.4,'bronze',{fine:false})))
  },
  horseman:(m,parts,h,y,o)=>{const f=facing(o,parts);for(let i=0;i<3;i++)box(m,f,-h*.38+i*.4,h*.38-i*.4,-h*.27+i*.4,h*.27-i*.4,y-1,y+.3+i*.25,GRANITE);if(o.high){box(m,f,-h*.29,h*.29,-h*.18,h*.18,y,y+h*.36,GRANITE);for(const g of [f,back(f)])both(s=>statue(m,...at(g,h*.27,s*h*.14),y+h*.12,h*.17,'bronze',{fine:false}));rider(m,side(back(f)),y+h*.22,h*.78,y+h*.36)}else rider(m,side(back(f)),y,h,y)},
  // The halls of the city railway, 1882: a roof of iron and glass on a viaduct of brick.
  halt:(m,parts,h,y,o)=>{const f=facing(o,parts);saxon.station(m,parts,h,y,{...o,halls:[[0,o.wide/2,h,-o.long/2,o.long/2,7]],fronts:[]});cornice(m,f,-o.long/2,o.long/2,-o.wide/2,o.wide/2,y+6.4,.4,.7,'brickwork')},
  // Ramparts of earth with grass, a low wall at their foot.
  earthwork:(m,parts,h,y,o)=>{for(const part of parts){const p=simple(part,1.2);extrude(m,p,y-skirt,y+h*.35,CLINKER,null,ASHLAR,3,1.5,y);extrude(m,{ring:inset(p.ring,1.2),holes:p.holes},y+h*.35,y+h,'earth','earth')}},
  viaduct:(m,parts,h,y,o)=>{for(const p of parts)extrude(m,p,y-skirt,y+h,CLINKER,GRANITE,ARCADE,9,h-1.2,y)},
  // Two towers beside the head of a railway station, as at the Hamburg one.
  hamburger:(m,parts,h,y,o)=>{const f=facing(o,parts),ink='plaster';block(m,f,-30,24,-22,22,y,13,ink,{rows:2,slope:4});both(s=>{const t=move(f,26,s*17);box(m,t,-4.4,4.4,-4.4,4.4,y-skirt,y+h,ink,ink,LATTICE,4,7,y);cornice(m,t,-4.4,4.4,-4.4,4.4,y+h-1,.5,1,ink)});box(m,f,22,27,-12.6,12.6,y-skirt,y+15,ink,'lead',ARCADE,8,9,y)}
}
// Schinkel's bridge of 1824, with the eight groups of marble that came from 1853 to 1857.
export const palaceBridge=(m,way,river,ground,year)=>{
  const top=bridge(m,way,river,ground,false,14),a=way[0],b=way.at(-1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l},y=ground(f.x,f.z)
  if(year>=1857)for(const t of [-.42,-.15,.15,.42])both(s=>{const g=move(f,t*l,s*14.6),q=Math.max(ground(g.x,g.z),river+4.6);box(m,g,-1.3,1.3,-1.3,1.3,river,q+4.2,[.62,.38,.33]);both(k=>statue(m,...at(g,k*.5,0),q+4.2,2.9-(k>0?.5:0),'marble',{fine:false}))})
  return top
}
const pos=({x,z})=>({x,z})
// Apollo in his carriage with two griffins.
function chariotOf(m,f,y,h){both(s=>horse(m,{...side(back(f)),...pos(move(f,h*.3,s*h*.3))},y,h*.7,'bronze'));statue(m,...at(f,-h*.35,0),y+h*.2,h*.9,'bronze')}
export const berlinShapes={...saxon,house,...own,bricks:(m,parts,h,y,o)=>house(m,parts,h,y,brick(o))}
