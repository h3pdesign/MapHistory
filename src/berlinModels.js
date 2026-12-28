import {box,bridge,chariot,column,cornice,dome,drum,extrude,gable,hip,pediment,put,rider,side,skirt,statue,back,horse,ARCADE,ASHLAR,GOTHIC,LATTICE,SHINGLES,WINDOWS} from './cityModel.js'
import {at,balustrade,facing,four,house,inset,lathe,move,pane,rim,saxon,simple,storey} from './saxonModels.js'
import {european} from './europeanModels.js'
import {cathedral} from './berlinCathedral.js'
import {palace as kings} from './berlinPalace.js'
import {altes,armoury,bode,neues,temple} from './berlinMuseums.js'
import {gate,gontard,guard,hedwig,library,newsynagogue,opera,parliament,redhall,theatre,university} from './berlinSquares.js'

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

// The palace: the Renaissance house of Joachim II with the wings of the 17th century, then Schlüter's and Eosander's.
function palace(m,f,y,ink,year){
  if(year>=1698)return kings(m,f,y,ink,year)
  // The Renaissance house of Joachim II and the wings of the 17th century.
  const w=(a0,a1,b0,b1,h,r=6)=>{box(m,f,a0,a1,b0,b1,y-skirt,y+h,'plaster',null,WINDOWS,4,3.8,y);const long=a1-a0>b1-b0,g=long?f:side(f);gable(m,g,...(long?[a0-.3,a1+.3,b0-.3,b1+.3]:[b0-.3,b1+.3,-a1-.3,-a0+.3]),y+h,r,'tile','plaster',SHINGLES)}
  w(6,90,42,57,16,8);w(6,90,-57,-44,14,7);w(80,90,-44,42,18,8);w(6,20,-44,42,12);w(-60,6,42,55,9,5);w(-60,6,-56,-46,8,5);w(-72,-60,-56,55,8,5)
  for(let i=0;i<5;i++){const g=side(move(f,16+i*17,57));gable(m,g,-8,.4,-5,5,y+16,9,'tile','plaster',SHINGLES)}
  both(s=>{const [x,z]=at(f,90,s*30);lathe(m,x,z,[[5,y-skirt],[5,y+20,'plaster',WINDOWS,10],[5.6,y+20.6,'plaster'],[5.4,y+23,'copper'],[2,y+27,'copper'],[1.8,y+30,'copper',ARCADE,6],[0,y+36,'copper']],14)})
}

const own={
  // Langhans' gate of 1791 with Schadow's chariot. Napoleon took the chariot to Paris from 1806 to 1814.
  gate:(m,parts,h,y,o)=>gate(m,facing(o,parts),y,stone(o),o.year),
  // The two-storey baroque armoury around a square court.
  armoury:(m,parts,h,y,o)=>armoury(m,facing(o,parts),y,o.year<1850?'sandstone':[.78,.68,.58],o.year),
  // Schinkel's museum: eighteen columns, and the round hall hidden in a block with the tamers of horses.
  altes:(m,parts,h,y,o)=>altes(m,facing(o,parts),y,stone(o),o.year),
  neues:(m,parts,h,y,o)=>neues(m,facing(o,parts),y,'plaster'),
  // Stüler and Strack's temple of 1876 on its high base, the king on horseback on the stairs.
  temple:(m,parts,h,y,o)=>temple(m,facing(o,parts),y,o.year<1890?'sandstone':[.74,.62,.52],o.year),
  // Ihne's museum at the tip of the island: round front with a great dome.
  bode:(m,parts,h,y,o)=>bode(m,facing(o,parts),y,stone(o)),
  // Messel's three temples around the altar of Pergamon.
  pergamon:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=[.72,.66,.55],hall=(g,a0,a1,s,q)=>{box(m,g,a0,a1,-s,s,y-skirt,y+q,ink,null,null,5,5,y);for(let a=a0+2.4;a<a1;a+=5.2)both(e=>box(m,g,a-.7,a+.7,e*s-(e<0?.9:0),e*s+(e<0?0:.9),y+3,y+q-2,ink));cornice(m,g,a0,a1,-s,s,y+q-2,.8,2,ink);pediment(m,g,a0,a1+.4,-s-.6,s+.6,y+q,s*.42,'lead',ink);for(let i=0;i<6;i++)column(m,...at(g,a1+.7,-s+1.8+i*(2*s-3.6)/5),.9,y+4,y+q-2,ink,8)}
    both(s=>hall(back(move(f,6,s*44)),-50,60,14.5,21));box(m,f,28,60,-32,32,y-skirt,y+24,ink,'glass');cornice(m,f,28,60,-32,32,y+23,.8,1.4,ink);flat(m,f,30,58,-30,30,y+24.6,'glass');box(m,f,20,28,-29,29,y-skirt,y+9,ink)
  },
  dom:(m,parts,h,y,o)=>cathedral(m,facing(o,parts),y,h,[.76,.70,.59]),
  // Boumann's cathedral of 1750. Schinkel gave it the portico with columns and two small domes in 1817 to 1822.
  olddom:(m,parts,h,y,o)=>{
    const f=facing(o,parts),g=side(f),ink=o.year<1822?'plaster':'sandstone';block(m,f,-44,44,-13,13,y,15.5,ink,{rows:2,bay:5,slope:4,roof:'copper'});portico(m,g,12,20,11,6,y+1.6,y+12.4,ink,{r:.7,rise:4.6});steps(m,g,13,24,11,y,1.6,5,GRANITE)
    const c=(a,r,q)=>{const p=at(f,a,2);lathe(m,...p,[[r,y+14],[r,y+q*.55,ink,LATTICE,12],[r*1.12,y+q*.58,ink]],20);dome(m,...p,r,y+q*.58,q*.24,'copper',20);lantern(m,...p,r*.24,y+q*.8,q*.2,ink)};c(0,7.6,o.year<1822?44:42);if(o.year>=1822)both(s=>c(s*14,2.6,29))
  },
  royalpalace:(m,parts,h,y,o)=>palace(m,facing(o,parts),y,o.year<1850?'sandstone':[.70,.63,.51],o.year),
  gontard:(m,parts,h,y,o)=>gontard(m,facing(o,parts),y,h,stone(o)),
  // Schinkel's theatre of 1821: wide stairs, a portico of six columns, two gables above each other.
  theatre:(m,parts,h,y,o)=>theatre(m,facing(o,parts),y,stone(o)),
  // Knobelsdorff's church after the Pantheon, 1747 to 1773; the dome got its copper in 1887.
  hedwig:(m,parts,h,y,o)=>hedwig(m,back(facing(o,parts)),y,h,stone(o),o.year),
  opera:(m,parts,h,y,o)=>opera(m,facing(o,parts),y,o.year<1850?'sandstone':[.8,.74,.62],o.year),
  // The palace of Prince Henry, the university since 1810. It grew to the north in 1913 to 1920.
  university:(m,parts,h,y,o)=>university(m,facing(o,parts),y,o.year<1850?'plaster':[.82,.75,.6],o.year),
  // Its hollow front made the people of Berlin call it the chest of drawers.
  library:(m,parts,h,y,o)=>library(m,facing(o,parts),y,stone(o)),
  // Schinkel's guardhouse of 1818: a Roman fort with a Doric portico.
  guard:(m,parts,h,y,o)=>guard(m,facing(o,parts),y,stone(o),o.year),
  // Knoblauch and Stüler's synagogue of 1866: yellow and red brick, and a dome with golden ribs.
  newsynagogue:(m,parts,h,y,o)=>newsynagogue(m,facing(o,parts),y,h),
  // Waesemann's town hall of red brick, 1861 to 1869.
  redhall:(m,parts,h,y,o)=>redhall(m,facing(o,parts),y,h,CLINKER),
  // Wallot's Reichstag of 1894, small; the museum of castles shows it in detail. The dome burned out in 1933.
  parliament:(m,parts,h,y,o)=>parliament(m,facing(o,parts),y,stone(o),o.year),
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
export const berlinShapes={...saxon,house,...own,bricks:(m,parts,h,y,o)=>house(m,parts,h,y,brick(o))}
