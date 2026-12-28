import {box,column,cornice,dome,drum,extrude,frame,gable,hip,horse,lid,pediment,put,rider,side,back,skirt,statue,ARCADE,ASHLAR,FRENCH,GOTHIC,LATTICE,MERLONS,ORDER,ROSE,SHINGLES,WINDOWS} from './cityModel.js'
import {at,balustrade,cross,facing,four,house,lathe,move,pane,rim,saxon,simple,storey} from './saxonModels.js'
import {block,both,figures,lantern,portico,ribs,steps} from './cityBlocks.js'
import {stephansdom} from './stephansdom.js'
import {bergpark} from './kasselPark.js'

// The great buildings of Vienna between 1700 and 1938, for src/vienna3d.js. Measures are metres from the middle `at` of a building, along
// the direction `turn` (clockwise from north) and to its right. Bodies, eaves and ridges are read from the laser scan of the city (BEV),
// tops of towers from published heights, the rest from photographs. o.year chooses the state of a building.
const tau=Math.PI*2
const LIME=[.80,.76,.65],GREY=[.66,.62,.54],WHITE=[.88,.85,.77],YELLOW=[.86,.74,.47],BRICK=[.64,.42,.32],PALE=[.76,.58,.44],GRANITE=[.47,.45,.42],IRON=[.36,.42,.38],RED=[.60,.20,.16]
const TILED=[.50,.35,.28],SLATED=[.36,.38,.40]
const xz=({x,z})=>({x,z})
// A wing whose roof rises steeply to a flat top.
function wing(m,f,a0,a1,b0,b1,y,eave,top,ink,{kind=LATTICE,bay=4.6,rows=3,roof=SLATED,in_=3.6,base=0}={}){
  block(m,f,a0,a1,b0,b1,y,eave,ink,{kind,bay,rows,base})
  const n=Math.min(in_,(b1-b0)/2-.2,(a1-a0)/2-.2),p=(i,q)=>[[a0-.3+i,b1+.3-i],[a1+.3-i,b1+.3-i],[a1+.3-i,b0-.3+i],[a0-.3+i,b0-.3+i]].map(([a,b])=>put(f,a,b,q)),u=p(0,y+eave),v=p(n,y+top)
  for(let i=0;i<4;i++){const j=(i+1)%4;m.quad(u[i],u[j],v[j],v[i],roof,SHINGLES,i%2?b1-b0:a1-a0,Math.hypot(n,top-eave))}
  m.quad(v[0],v[1],v[2],v[3],'lead')
}
// An oval body: rows of [half its length, half its width, height, colour, pattern, bays], from below to above.
function oval(m,f,rows,n=28){
  const p=(k,[a,b,q])=>{const t=k/n*tau;return put(f,a*Math.cos(t),-b*Math.sin(t),q)}
  for(let i=1;i<rows.length;i++){const u=rows[i-1],v=rows[i],[,,,ink,kind=0,bays=n]=v;for(let k=0;k<n;k++)v[0]<.05?m.tri(p(k,u),p(k+1,u),put(f,0,0,v[2]),ink):m.quad(p(k,u),p(k+1,u),p(k+1,v),p(k,v),ink,kind,bays/n,1,0,k*bays/n)}
}
const ovalDome=(a,b,y,rise,ink,to=.86,n=8)=>Array.from({length:n},(_,i)=>{const t=(i+1)/n*to*Math.PI/2;return [a*Math.cos(t),b*Math.cos(t),y+rise*Math.sin(t)/Math.sin(to*Math.PI/2),ink]})
// The top of a church tower with the half width s: an onion, a cap with a lantern, a slender spire or a pointed one of stone.
function crown(m,f,s,y0,y1,end,ink,roof){
  const {x,z}=f,h=y1-y0,Y=v=>y0+h*v
  if(end==='onion')lathe(m,x,z,[[s*1.12,y0],[s*1.2,Y(.1),roof],[s*1.12,Y(.24),roof],[s*.62,Y(.38),roof],[s*.5,Y(.44),roof],[s*.48,Y(.58),roof,ARCADE,8],[s*.62,Y(.62),roof],[s*.56,Y(.7),roof],[s*.14,Y(.84),roof],[.05,Y(.93),'gilt']],12)
  else if(end==='cap')lathe(m,x,z,[[s*1.2,y0],[s*1.05,Y(.26),roof],[s*.6,Y(.5),roof],[s*.4,Y(.55),roof],[s*.38,Y(.72),roof,ARCADE,8],[s*.5,Y(.76),roof],[s*.1,Y(.92),roof]],12)
  else{
    for(const g of four(f))m.tri(put(g,-s,s+.1,y0),put(g,s,s+.1,y0),put(g,0,s*.6,y0+s*1.9),ink)
    both(i=>both(j=>drum(m,...at(f,i*s*.92,j*s*.92),s*.2,0,y0,y0+s*1.9,ink,4)));drum(m,x,z,s*1.06,.08,y0,Y(.97),end==='stone'?ink:roof,8,end==='stone'?LATTICE:0,8)
  }
  cross(m,x,z,Y(.92),h*.08+.8,f)
}
// A church from its measured bodies: `naves` [from, to, left, right, eave, ridge], ridge across the church if `to` is written as a string,
// `towers` [along, across, half width, height of the walls, top, end, since], `apse` [along, radius, eave, top], `domes` [along, across, half length,
// half width, foot, eave, top].
function church(m,parts,h,y,o){
  const f=facing(o,parts),ink=o.tint||'plaster',roof=o.roof||TILED,glass=o.pointed?GOTHIC:LATTICE
  for(const [a0,a1,b0,b1,eave,ridge,across] of o.naves){
    box(m,f,a0,a1,b0,b1,y-skirt,y+eave,ink,null,glass,5.4,eave>15&&!o.pointed?eave/2:eave,y);cornice(m,f,a0,a1,b0,b1,y+eave-.6,.45,.8,ink)
    if(ridge<=eave+.5)box(m,f,a0-.2,a1+.2,b0-.2,b1+.2,y+eave-.2,y+eave+.3,'lead')
    else if(across)gable(m,side(f),b0-.3,b1+.3,-a1-.3,-a0+.3,y+eave,ridge-eave,roof,ink,SHINGLES)
    else gable(m,f,a0-.1,a1+.1,b0-.4,b1+.4,y+eave,ridge-eave,roof,ink,SHINGLES)
    if(o.pointed)for(let i=0,n=Math.round((a1-a0)/6);i<=n;i++)both(s=>{const a=a0+(a1-a0)*i/n,b=s>0?b1:b0;box(m,f,a-.5,a+.5,b-(s<0?1.5:0),b+(s>0?1.5:0),y-skirt,y+eave*.8,ink)})
  }
  if(o.apse){const [a,r,eave,top]=o.apse,t=move(f,a,0);oval(m,t,[[Math.abs(r),Math.abs(r),y-skirt,ink],[Math.abs(r),Math.abs(r),y+eave,ink,glass,10],[Math.abs(r)+.4,Math.abs(r)+.4,y+eave+.3,ink],[.04,.04,y+top,roof]],16)}
  for(const [a,b,ra,rb,foot,eave,top] of o.domes||[]){
    const t=move(f,a,b),q=o.domed||'copper',rise=(top-eave)*.72;oval(m,t,[[ra,rb,y+foot,ink],[ra,rb,y+eave-1,ink,LATTICE,10],[ra+.8,rb+.8,y+eave-.6,ink],[ra+.8,rb+.8,y+eave,ink],[ra+.1,rb+.1,y+eave,ink],...ovalDome(ra,rb,y+eave,rise,q)])
    lantern(m,t.x,t.z,Math.min(ra,rb)*.19,y+eave+rise,top-eave-rise,ink,q);cross(m,t.x,t.z,y+top-.6,2,f)
  }
  if(o.front){const [a,b,q,rise]=o.front,s=Math.sign(a),g=s>0?move(f,a,0):back(move(f,a,0));box(m,g,-1.4,1,-b,b,y-skirt,y+q,ink,null,LATTICE,b*.66,q/2,y);cornice(m,g,-1.4,1,-b,b,y+q-.8,.5,1,ink);cornice(m,g,-1.4,1,-b,b,y+q*.5,.4,.7,ink);pediment(m,g,-1.4,1.4,-b-.3,b+.3,y+q,rise||b*.5,roof,ink,'relief');pane(m,side(back(g)),-1.7,1.7,1.12,y,y+5.4,'shade',ARCADE)}
  for(const [a,b,s,wall,top,end,from] of o.towers||[]){
    if(from>o.year)continue
    const t=move(f,a,b),n=Math.max(2,Math.round(wall/13));for(let i=0;i<n;i++)storey(m,t,s*(1-i*.03),i?y+wall*i/n:y-skirt,y+wall*(i+1)/n,ink,{glass:o.pointed?GOTHIC:LATTICE,open:.42});crown(m,t,s*(1-(n-1)*.03),y+wall,y+top,end,ink,end==='spire'?roof:o.domed||'copper')
  }
  if(o.fleche){const [a,q]=o.fleche;drum(m,...at(f,a,0),1.1,.05,y+o.naves[0][5]-1,y+q,'copper',8)}
}
// The dome of the two great museums with its four tabernacles, over an octagon with the radius r.
function octagon(m,f,r,y0,y1,top,ink,roof,gold){
  const {x,z}=f,h=top-y1;lathe(m,x,z,[[r,y0],[r,y1-1.4,ink,LATTICE,16],[r+1,y1-1,ink],[r+1,y1,ink],[r*.98,y1+.4,ink],[r*.95,y1+h*.2,roof],[r*.82,y1+h*.42,roof],[r*.6,y1+h*.58,roof],[r*.34,y1+h*.67,roof],[r*.24,y1+h*.68,ink],[r*.22,y1+h*.86,ink,ARCADE,8],[r*.3,y1+h*.88,ink],[r*.12,y1+h,roof]],8)
  for(let i=0;i<8;i++){const a=(i+.5)/8*tau;statue(m,x+(r+.3)*Math.cos(a),z+(r+.3)*Math.sin(a),y1,2.8,ink,{fine:false})}
  statue(m,x,z,top-.2,4.4,gold||'bronze')
}
function museum(m,f,y,h,o){
  const ink=LIME,w=(...a)=>wing(m,f,...a.slice(0,4),y,24.4,31,ink,{bay:5.2,base:7.4,rows:2,roof:'lead',in_:5.5,...a[4]})
  // Two long wings, two short ones and the hall between two courts.
  w(-72,72,-30,-11);w(-72,72,11,30);w(-84,-65,-33,33);w(65,84,-33,33);w(-14,14,-8,34);block(m,f,-13.6,13.6,33,36,y,27,ink,{base:7.4,rows:2});block(m,f,-16,16,-35,-6,y,31,ink,{base:7.4,rows:2,bay:5})
  for(const a of [-12,-7.2,7.2,12])column(m,...at(f,a,-35.9),.75,y+8,y+24,ink,10)
  // The door, three arches, and the columns of the main floor.
  const g=back(f);for(const a of [-5.4,0,5.4])pane(m,g,a-1.8,a+1.8,35.15,y,y+7,'shade',ARCADE);steps(m,side(back(f)),34,39.6,9,y,1.4,4,GRANITE)
  for(const s of [-1,1])for(let i=0;i<9;i++)column(m,...at(f,s*(19+i*5.4),-30.8),.5,y+8,y+23,ink,8,false)
  for(const b of [-30.5,30.5])for(const s of [-1,1])for(let i=0;i<10;i++)statue(m,...at(f,s*(17+i*5.4),b),y+25.2,2.7,ink,{fine:false})
  balustrade(m,{ring:[[-84,-33],[-65,-33],[-65,-30],[-16,-30],[-16,-35],[16,-35],[16,-30],[65,-30],[65,-33],[84,-33],[84,33],[65,33],[65,30],[14,30],[14,34],[-14,34],[-14,30],[-65,30],[-65,33],[-84,33]].map(p=>at(f,...p))},y+24.4,ink,{gap:0,high:1})
  const d=move(f,0,-20.5);octagon(m,d,12.2,y+31,y+42.5,y+h-3.6,ink,'copper',o.gold)
  both(i=>both(j=>{const t=move(d,i*11.6,j*11.6);storey(m,t,2.6,y+31,y+39,ink,{glass:ARCADE});dome(m,t.x,t.z,2.6,y+39,3.4,'copper',12);statue(m,t.x,t.z,y+42.3,2.4,ink,{fine:false})}))
}
// Vienna's opera: the hall and the stage under one bent roof, a loggia of two storeys, and pairs of cross wings.
function opera(m,f,y,h,ink){
  const roof='copper',n=(a0,a1,b0,b1,e,t,o)=>wing(m,f,a0,a1,b0,b1,y,e,t,ink,{bay:4.4,rows:2,base:6.6,roof,in_:4.4,...o})
  both(s=>{const v=(a,b)=>s>0?[a,b]:[-b,-a];n(-50,-6,...v(18,27.6),16.4,19);n(-5.4,9.6,...v(16,49),21,26);n(40,53.6,...v(16,48),21,26);n(9,41,...v(35,43),17,19.4);n(9,41,...v(17,24),21,24)})
  block(m,f,-43,58.6,-18.4,18.4,y,27,ink,{bay:4.6,rows:3,base:6.6})
  // The roof over the house, round in its lower part.
  const p=(i,q,a=0)=>[[-43+a,18.6-i],[58.6-a,18.6-i],[58.6-a,-18.6+i],[-43+a,-18.6+i]].map(([u,b])=>put(f,u,b,q)),rows=[[0,27],[1.2,30.6],[3.6,33.6],[7.2,35.6],[11.5,36.6],[13.6,h-.6],[14.6,h]]
  rows.slice(1).forEach(([i,q],k)=>{const u=p(rows[k][0],y+rows[k][1],rows[k][0]),v=p(i,y+q,i);for(let e=0;e<4;e++)m.quad(u[e],u[(e+1)%4],v[(e+1)%4],v[e],roof,SHINGLES,e%2?30:90,3)});m.quad(...p(14.6,y+h,14.6),roof)
  for(const g of [f,back(f)])for(let i=0;i<13;i++){drum(m,...at(g,(g===f?1:-1)*(-38+i*7.6),16.6),1.1,.2,y+29,y+33,roof,8)}
  // The loggia: five arches below and five above, with bronze figures in them and two winged horses on the corners.
  box(m,f,-58.6,-46,-15,15,y-skirt,y+17.6,ink,'lead');cornice(m,f,-58.6,-46,-15,15,y+16.8,.7,1.1,ink);cornice(m,f,-58.6,-46,-15,15,y+8.2,.5,.8,ink);balustrade(m,{ring:[[-58.6,-15],[-46,-15],[-46,15],[-58.6,15]].map(q=>at(f,...q))},y+17.9,ink,{gap:0})
  const w=side(move(f,-58.6,0));for(let i=0;i<5;i++){const a=(i-2)*5.3;pane(m,w,a-1.7,a+1.7,.12,y,y+7.4,'shade',ARCADE);pane(m,w,a-1.7,a+1.7,.12,y+9,y+16.4,'shade',ARCADE);statue(m,...at(w,a,.35),y+9.2,3,'bronze',{fine:false})}
  for(let i=0;i<6;i++)column(m,...at(w,(i-2.5)*5.3,.5),.45,y+9,y+16.6,ink,8)
  both(s=>{const t=move(f,-56,s*13);box(m,t,-1.6,1.6,-1,1,y+18,y+20,ink);horse(m,back(t),y+20,3.6,'bronze',1);statue(m,...at(t,1.2,s*.9),y+20,3,'bronze',{fine:false})})
}
// Semper's and Hasenauer's court theatre: a front bent outwards, wings for the two great stairs, and the high house behind.
function burgtheater(m,f,y,ink){
  const arc=(r,t,n=20)=>Array.from({length:n+1},(_,i)=>{const a=(i/n-.5)*2*t;return [r*Math.sin(a),1.3-r*Math.cos(a)]}),close=r=>[...arc(r,.848),[r*.75+.4,5],[-r*.75-.4,5]].map(p=>at(f,...p)),r=41.3
  const body=(ring,e,k)=>{extrude(m,{ring,holes:[]},y-skirt,y+8,ink,null,ASHLAR,2.4,1.2,y);extrude(m,{ring,holes:[]},y+8,y+e,ink,'copper',LATTICE,4.6,(e-9)/k,y+8);rim(m,ring,.5,y+7.6,y+8.4,ink);rim(m,ring,.9,y+e-1,y+e,ink)}
  body(close(r),22.6,2);balustrade(m,{ring:close(r)},y+22.6,ink,{gap:9})
  for(let i=0;i<15;i++){const a=(i-7)/7*.8;column(m,...at(f,(r+.6)*Math.sin(a),1.3-(r+.6)*Math.cos(a)),.55,y+9,y+20.8,ink,8)}
  // The middle stands forward under an attic with Apollo and two muses.
  box(m,f,-11.4,11.4,-42.4,-34,y-skirt,y+26.4,ink,'copper',LATTICE,5.6,9,y);cornice(m,f,-11.4,11.4,-42.4,-34,y+21,.6,1,ink);cornice(m,f,-11.4,11.4,-42.4,-34,y+25.4,.7,1.1,ink)
  const g=back(f);for(const a of [-6.6,0,6.6])pane(m,g,a-1.9,a+1.9,42.55,y,y+7.4,'shade',ARCADE);for(const a of [-10,-3.4,3.4,10])column(m,...at(f,a,-43.2),.7,y+8.4,y+21,ink,10)
  for(const a of [-3,0,3])statue(m,...at(f,a,-40.6),y+26.4,a?3:4.2,ink,{fine:!a})
  block(m,f,-26,26,4,40,y,22.6,ink,{bay:4.8,rows:2,base:8,roof:'copper'})
  both(s=>{const a=s>0?[32,69]:[-69,-32];wing(m,f,...a,-17.4,-3.6,y,17,20,ink,{base:7,rows:1,bay:4.4,roof:'copper'});for(const b of [-18,-3])for(let i=0;i<7;i++)column(m,...at(f,s*(37+i*4.6),b),.45,y+8,y+15.6,ink,8,false);statue(m,...at(f,s*66,-10.4),y+20,3,ink,{fine:false})})
  // The house and the stage, their front round, under a bent roof.
  const u=[...Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return [-17*Math.cos(t),-13-12*Math.sin(t)]}),[17,32.6],[-17,32.6]].map(p=>at(f,...p));extrude(m,{ring:u,holes:[]},y+20,y+33.4,ink,'copper',LATTICE,5.4,10,y+22);rim(m,u,.7,y+32.6,y+33.6,ink)
  gable(m,side(f),2,32.8,-17.4,17.4,y+33.4,9,'copper',ink,SHINGLES);const {x,z}=move(f,0,-9);lathe(m,x,z,[[16,y+33.5],[13.6,y+37,'copper'],[8,y+39,'copper'],[6,y+39.4,'copper'],[5.6,y+41,'copper'],[0,y+43.4,'copper']],24)
}
// Hansen's parliament: a Greek temple between two chambers, long lower wings with columns, and corner houses like small temples.
function parliament(m,f,y,ink){
  const F=side(f),roof=[.62,.60,.55]
  box(m,f,-74,74,-52,50,y-skirt,y+4.6,ink,'lead',ASHLAR,2.4,1.2,y)
  box(m,F,-52,46,-12.4,12.4,y,y+20,ink,null,ASHLAR,2.4,1.2,y);portico(m,F,45,55.5,12.8,8,y+5,y+17.4,ink,{r:.85,rise:5.4,beam:2.4,roof,deep:2});gable(m,F,-52.4,46,-12.9,12.9,y+19.8,5.4,roof,ink)
  both(s=>{
    const t=s>0?f:back(f),b=(b0,b1)=>s>0?[b0,b1]:[-b1,-b0]
    block(m,t,12,31,...b(-18,15),y,21.4,ink,{base:5,rows:2});block(m,t,30,77,...b(-21,19),y,23,ink,{base:5,rows:2,bay:6})
    both(i=>both(j=>{const q=at(t,53.4+i*20.5,(s>0?-1:1)+j*17.4),c={...t,x:q[0],z:q[1]};box(m,c,-3.4,3.4,-3.4,3.4,y+22,y+27.4,ink);pediment(m,c,-3.6,3.6,-3.6,3.6,y+27.4,1.7,roof,ink,ink);team(m,c,y+28.4)}))
    for(let i=0;i<8;i++)column(m,...at(t,78.2,(s>0?-1:1)+(i-3.5)*4),.6,y+5,y+19,ink,8);box(m,t,76,79.2,...b(-17,15),y+19,y+22,ink);box(m,t,76,79.6,...b(-18,16),y-skirt,y+5,ink)
    // Lower wings to the Ring and behind, with half columns, and the corner houses.
    for(const [b0,b1] of [[28,45],[-49,-32]]){block(m,t,12,62,...b(b0,b1),y,16.6,ink,{base:5,rows:1,bay:4.2});const o=b1>0?b1+.5:b0-.5;for(let i=0;i<11;i++)column(m,...at(t,15+i*4.2,s*o),.5,y+5.2,y+14.4,ink,8);for(let i=0;i<11;i+=2)statue(m,...at(t,15+i*4.2,s*o*.99),y+16.6,2.4,ink,{fine:false})}
    for(const [b0,b1,e] of [[26,50,1],[-53,-30,-1]]){const c=e*s>0?F:back(F),q=e*s>0?1:-1,a=s*64.6;block(m,t,58,71.4,...b(b0,b1),y,14,ink,{base:5,rows:1,bay:4.2});const g={...c,...xz(move(f,a,0))};portico(m,g,Math.abs(e>0?b0:b1),Math.abs(e>0?b1:b0)+1.2,6.8,6,y+5,y+13.4,ink,{r:.55,rise:3.2,roof})}
    block(m,t,58,68,...b(18,30),y,13,ink,{base:5,rows:1});block(m,t,58,68,...b(-32,-20),y,13,ink,{base:5,rows:1})
  })
  // The ramp for carriages in front, with a statue of Athena at its foot (since 1902).
  const n=14,ring=(r,q)=>Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI;return [-r*Math.cos(t),49+q*Math.sin(t)]})
  extrude(m,{ring:[...ring(48,19),...ring(38,11).reverse()].map(p=>at(f,...p)),holes:[]},y-skirt,y+2.4,ink,'paving',ASHLAR,2,1,y);box(m,F,49,64,-14,14,y-skirt,y+4.6,ink,'paving',ASHLAR,2,1,y)
  for(const a of [-30,-22,22,30])statue(m,...at(f,a,63),y+2.4,3.4,ink,{fine:false})
}
const team=(m,f,y)=>{for(const a of [-1.2,1.2])horse(m,{...f,...xz(move(f,.4,a))},y,2.2,'bronze',.4);statue(m,...at(f,-1,0),y,2.8,'bronze',{fine:false})}
// Schmidt's town hall: Gothic in its towers, a palace in its plan. Seven courts, the great hall in front, and the knight on the highest tower.
function townhall(m,f,y,h){
  const ink=LIME,roof=SLATED,w=(a0,a1,b0,b1,o)=>wing(m,f,a0,a1,b0,b1,y,26,36,ink,{kind:GOTHIC,bay:4,rows:3,base:7.6,roof,in_:4.6,...o})
  w(-76,76,-64,-49);w(-76,-61,-60,56);w(61,76,-60,56);w(-36,-20,-52,46);w(20,36,-52,46)
  both(s=>{const a=s>0?[34,63]:[-63,-34];w(...a,-24,-13,{in_:3});w(...a,4,15,{in_:3});w(...a,37,56)})
  // The hall for feasts, its windows as high as three storeys.
  box(m,f,-36,36,38,56,y-skirt,y+10,ink,'lead',ARCADE,5.2,9.6,y);box(m,f,-34,34,40,54.6,y+10,y+31,ink,null,GOTHIC,5.4,20,y+10);cornice(m,f,-34,34,40,54.6,y+30.4,.6,1,ink);gable(m,f,-34.4,34.4,39.6,55,y+31,16,roof,ink,SHINGLES)
  // Walks of arches along the front.
  both(s=>{const a=s>0?[42,75]:[-75,-42];box(m,f,...a,56,61,y-skirt,y+9,ink,'lead',ARCADE,4.6,8.6,y)})
  box(m,f,-41,41,55,61,y-skirt,y+9.4,ink,'lead',ARCADE,4.6,9,y);balustrade(m,{ring:[[-75,56],[75,56],[75,61.2],[-75,61.2]].map(p=>at(f,...p))},y+9.2,ink,{gap:9.2,tall:2.8})
  const spire=(t,s,wall,top,k=3)=>{for(let i=0;i<k;i++)storey(m,t,s*(1-i*.05),i?y+wall*i/k:y-skirt,y+wall*(i+1)/k,ink,{glass:GOTHIC,open:.55});for(const g of four(t))m.tri(put(g,-s*.8,s*.95,y+wall),put(g,s*.8,s*.95,y+wall),put(g,0,s*.6,y+wall+s*1.8),ink);both(i=>both(j=>{const q=at(t,i*s*.88,j*s*.88);drum(m,...q,s*.2,s*.2,y+wall-4,y+wall+s*.5,ink,6);drum(m,...q,s*.24,0,y+wall+s*.5,y+wall+s*2.1,ink,6)}))
    lathe(m,t.x,t.z,[[s*.78,y+wall],[s*.74,y+wall+(top-wall)*.3,ink,GOTHIC,8],[s*.86,y+wall+(top-wall)*.32,ink],[.12,y+top,ink,LATTICE,8]],8)}
  for(const a of [-38.4,-20.6,20.6,38.4])spire(move(f,a,58),2.9,43,61)
  // The great tower, 98 metres high, and the knight with his banner, 3.4 metres and his lance.
  const t=move(f,0,63.4),s=6;box(m,t,-7.4,7.4,-7.4,7.4,y-skirt,y+18,ink,ink,GOTHIC,7,17,y);cornice(m,t,-7.4,7.4,-7.4,7.4,y+17,.5,1,ink)
  storey(m,t,s,y+18,y+36,ink,{glass:GOTHIC,open:.6});storey(m,t,s*.96,y+36,y+55,ink,{glass:GOTHIC,open:.6});for(const g of four(t))pane(m,g,-2,2,s*.96+.2,y+49.4,y+53.4,'gilt',ROSE)
  storey(m,t,s*.9,y+55,y+67,ink,{glass:ARCADE,open:.7});both(i=>both(j=>{const q=at(t,i*5.4,j*5.4);drum(m,...q,1.2,1.2,y+58,y+70,ink,8,GOTHIC,8);drum(m,...q,1.4,0,y+70,y+78,ink,8)}))
  lathe(m,t.x,t.z,[[4.6,y+67],[4.4,y+76,ink,GOTHIC,8],[5,y+76.8,ink],[4,y+77.4,ink],[.4,y+97,ink,LATTICE,8],[.8,y+97.6,'gilt'],[.3,y+98,'gilt']],8);statue(m,t.x,t.z,y+98,h-100,'gilt',{fine:true});box(m,move(t,.8,0),-.06,.06,-.06,.06,y+98,y+h,'gilt')
}
// Ferstel's university in the forms of the Italian Renaissance: seven courts, a front with a bent roof, corner pavilions.
function university(m,f,y,ink){
  const w=(a0,a1,b0,b1,e=26,t=32,o)=>wing(m,f,a0,a1,b0,b1,y,e,t,ink,{bay:4.8,rows:2,base:8.6,roof:'lead',in_:5,...o})
  w(-79,-64,-39,43);w(64,79,-39,43);w(-38,-24,-39,43);w(24,38,-39,43)
  both(s=>{const v=(a,b)=>s>0?[a,b]:[-b,-a];w(...v(34,68),-39,-27);w(...v(34,68),-5,8);w(...v(34,68),29,43);w(...v(38,77),-62,-50,21,24);w(...v(62,77),-54,-38,21,24);w(...v(24,37),-66,-38,28,34.5);w(...v(11,42),41,53,21,24.4);w(...v(40,78),55,67,20,24);w(...v(66,77),42,58,20,24);w(...v(40,48),42,58,20,24);w(...v(11,22),29,44,21,24)
    for(const a of [s*73,s*44]){const t=move(f,a,62);block(m,t,-4.6,4.6,-4.8,5.4,y,25,ink,{base:8.6,rows:2});dome(m,t.x,t.z,4.4,y+25,3.4,'copper',12)}})
  // The library behind, the middle of the front with its high roof, columns and gable.
  w(-24,24,-65,-41,27,31.6);block(m,f,-11,11,25,57,y,29,ink,{base:8.6,rows:2,bay:4.4});const F=side(f),p=(i,q)=>[[-11.2+i*.9,57.2-i*.8],[11.2-i*.9,57.2-i*.8],[11.2-i*.9,24.8+i*.8],[-11.2+i*.9,24.8+i*.8]].map(([a,b])=>put(f,a,b,q));[[0,29],[2,35],[4.4,38.6],[7,41],[9,42]].forEach(([i,q],k,all)=>{if(!k)return;const u=p(all[k-1][0],y+all[k-1][1]),v=p(i,y+q);for(let e=0;e<4;e++)m.quad(u[e],u[(e+1)%4],v[(e+1)%4],v[e],'copper',SHINGLES,e%2?22:30,4)});m.quad(...p(9,y+42),'copper')
  portico(m,F,56,60.6,8.4,6,y+8.6,y+22,ink,{r:.65,rise:4,beam:2,roof:'lead'});box(m,F,56,61,-9,9,y-skirt,y+8.6,ink,ink,ARCADE,4.4,8,y);steps(m,F,60,68,9,y,2,6,GRANITE)
}
// Fischer von Erlach's church of 1716 to 1737 for St Charles: an oval dome, two columns after Trajan's, a Greek porch and two gates with towers.
function karlskirche(m,f,y,h){
  const ink=WHITE,roof='copper',g=back(side(f)),front=(a0,a1,b0,b1,q,kind=LATTICE)=>block(m,f,a0,a1,b0,b1,y,q,ink,{kind,bay:4.6,rows:2,base:3})
  front(-22,22,-25,-17,18.6);front(-13.6,13.6,-18,20,20);front(-18.6,18.6,-7,7,13.6);front(-9,9,16,31,20)
  box(m,f,-9,9,-24.8,-18,y+18,y+22.6,ink,'copper');cornice(m,f,-9,9,-24.8,-18,y+21.8,.5,.8,ink)
  oval(m,f,[[13.4,17.6,y+19.6,ink],[13.4,17.6,y+34,ink,LATTICE,16],[14.6,18.8,y+34.6,ink],[14.6,18.8,y+35.6,ink],[13.2,17.4,y+36.4,ink],...ovalDome(13.2,17.4,y+36.4,20.6,roof)],32)
  for(let i=0;i<16;i++){const t=(i+.5)/16*tau,p=at(f,14.1*Math.cos(t),18.3*Math.sin(t));drum(m,...p,.8,.7,y+21,y+33.6,ink,6);for(let k=0;k<5;k++){const q=v=>{const a=v*.86*Math.PI/2;return put(f,(13.4*Math.cos(a))*Math.cos(t),(17.6*Math.cos(a))*Math.sin(t),y+36.6+20.6*Math.sin(a)/Math.sin(.86*Math.PI/2))},u=q(k/5),v=q((k+1)/5),d=[-Math.sin(t)*.3,Math.cos(t)*.3],s=(p,e)=>[p[0]+e*(d[0]*f.ux-d[1]*f.uz),p[1]+.1,p[2]+e*(d[0]*f.uz+d[1]*f.ux)];m.quad(s(u,1),s(u,-1),s(v,-1),s(v,1),roof)}}
  lantern(m,f.x,f.z,3.1,y+56.6,h-59,ink,roof);cross(m,f.x,f.z,y+h-3.4,3.4,f)
  // The porch of six Corinthian columns on its steps, its gable with a relief of the plague.
  steps(m,g,24,37,10,y,3,7,GRANITE);box(m,g,24,31.6,-10,10,y-skirt,y+3,ink);portico(m,g,24,31.4,9.4,6,y+3,y+14.4,ink,{r:.72,rise:4.6,beam:1.9,roof});for(const [a,b] of [[31,0],[31,-9],[31,9]])statue(m,...at(g,a,b),y+(b?16.4:20.9),2.8,ink,{fine:false})
  both(s=>{
    // The spiral reliefs show as bands that climb around the shaft.
    const p=move(f,s*18.2,-24.2),{x,z}=p;box(m,p,-3.3,3.3,-3.3,3.3,y-skirt,y+6.4,ink);cornice(m,p,-3.3,3.3,-3.3,3.3,y+5.8,.4,.7,ink);drum(m,x,z,2.6,2.3,y+6.4,y+7.4,ink,16);drum(m,x,z,2.05,1.95,y+7.4,y+37,'relief',18,15,9,9);lathe(m,x,z,[[2,y+37],[2.7,y+38.4,ink],[2.9,y+39,ink]],16);box(m,p,-2.7,2.7,-2.7,2.7,y+38.8,y+39.6,ink)
    both(i=>both(j=>drum(m,...at(p,i*2.2,j*2.2),.35,.1,y+39.6,y+41.6,'gilt',5)));lathe(m,x,z,[[1.7,y+39.6],[1.6,y+43,ink,ARCADE,8],[1.9,y+43.4,ink],[1.3,y+45,'copper'],[.1,y+46.6,'copper']],10);statue(m,x,z,y+46,1.8,'gilt',{fine:false})
    const t=move(f,s*27,-21);box(m,t,-6,6,-3.6,3.6,y-skirt,y+19,ink,'copper',LATTICE,5,8,y);cornice(m,t,-6,6,-3.6,3.6,y+18.2,.6,.9,ink);pane(m,back(t),-2.4,2.4,3.75,y,y+8.4,'shade',ARCADE);pane(m,t,-2.4,2.4,3.75,y,y+8.4,'shade',ARCADE)
    box(m,t,-4,4,-3.4,3.4,y+19,y+25,ink,ink,ARCADE,3,5.6);cornice(m,t,-4,4,-3.4,3.4,y+24.4,.5,.8,ink);lathe(m,t.x,t.z,[[4.9,y+25],[4.6,y+27.6,roof],[3,y+29.8,roof],[1.2,y+30.8,roof],[1,y+32.4,ink,ARCADE,6],[1.3,y+32.8,roof],[0,y+34.4,'gilt']],12)
  })
}
// Hildebrandt's summer palace for Prince Eugene, 1721 to 1723: seven roofs of copper, the highest in the middle, and four round corners.
function belvedere(m,f,y){
  const ink=WHITE,roof='copper',tent=(a0,a1,b0,b1,e,top)=>{
    // A roof bent inwards, that ends in a short ridge.
    const rows=[[0,0],[.3,.42],[.62,.74],[1,1]],n=Math.min(a1-a0,b1-b0)/2-1,p=(i,q)=>[[a0-.5+i*n,b1+.5-i*n],[a1+.5-i*n,b1+.5-i*n],[a1+.5-i*n,b0-.5+i*n],[a0-.5+i*n,b0-.5+i*n]].map(([a,b])=>put(f,a,b,y+e+(top-e)*q))
    rows.slice(1).forEach(([i,q],k)=>{const u=p(...rows[k]),v=p(i,q);for(let j=0;j<4;j++)m.quad(u[j],u[(j+1)%4],v[(j+1)%4],v[j],roof,SHINGLES,j%2?b1-b0:a1-a0,4)});m.quad(...p(1,1),roof)
  },b=(a0,a1,b0,b1,e,top)=>{block(m,f,a0,a1,b0,b1,y,e,ink,{bay:3.8,rows:e>17?2:1,base:5.4,kind:FRENCH});if(top)tent(a0,a1,b0,b1,e,top)}
  b(-9.4,9.4,-14,0,22.6,30.6);both(s=>{const v=(p,q)=>s>0?[p,q]:[-q,-p];b(...v(9,33),-10,10,20.6,29);b(...v(32,51),-10,10,14.4,20.6);both(j=>{const t=move(f,s*56,j*11);lathe(m,t.x,t.z,[[5.4,y-skirt],[5.4,y+13.4,ink,FRENCH,8],[5.9,y+13.6,ink],[5.9,y+14.4,ink],[5.2,y+15,roof],[4.4,y+18,roof],[2.6,y+20,roof],[.7,y+21.2,roof],[.4,y+22.4,roof],[.7,y+23,'gilt'],[0,y+24,'gilt']],8)});b(...v(50,59),-5,5,9.6)})
  // The hall for the carriages towards the pond, with three arches and a curved gable, and figures along the roofs.
  box(m,f,-9.4,9.4,0,15.6,y-skirt,y+15,ink,roof,ARCADE,5.6,13,y);cornice(m,f,-9.4,9.4,0,15.6,y+14.2,.6,1,ink);pediment(m,side(f),13.6,16.2,-7,7,y+15,3.2,roof,ink,'relief')
  for(const [j,q] of [[-10.2,20.8],[10.2,20.8]])for(let i=-7;i<8;i++)if(Math.abs(i)>2)statue(m,...at(f,i*4.4,j),y+q,2.5,ink,{fine:false});for(const a of [-8,-3,3,8])statue(m,...at(f,a,-14.4),y+22.8,2.8,ink,{fine:false})
}
// The house of the Secession, 1898: white blocks and a ball of 3,000 gilded leaves of laurel.
function secession(m,f,y,h){
  const g=back(f),ink=WHITE;box(m,f,-17,17,-14,14,y-skirt,y+8,ink,'lead',0);box(m,g,6,18,-12.6,12.6,y-skirt,y+10,ink,ink);box(m,g,17.6,18.6,-3.4,3.4,y,y+6,'shade');cornice(m,g,6,18,-12.6,12.6,y+9.4,.35,.6,ink);both(s=>{box(m,g,15,18.8,s*8-4,s*8+4,y-skirt,y+10.6,ink);pane(m,side(back(g)),s*8-2.6,s*8+2.6,18.95,y+6,y+9.4,'gilt',24,3,1)})
  both(i=>both(j=>box(m,g,9.6+i*3.6-1.1,9.6+i*3.6+1.1,j*4-1.1,j*4+1.1,y+10,y+15.4,ink)));const {x,z}=move(g,9.6,0),r=4.3,c=y+h-r,rows=[];for(let i=0;i<=9;i++){const t=(i/9-.5)*Math.PI*.98;rows.push([r*Math.cos(t),c+r*Math.sin(t),i%2?'gilt':[.70,.58,.25],24,14])}lathe(m,x,z,rows,18)
}
// The giant wheel of 1897, 61 metres across, with 30 cabins until the fire of 1944.
function wheel(m,f,y,h){
  const r=29.6,c=y+h-r-1,n=30,p=(k,q,b)=>{const t=k/n*tau;return put(f,q*Math.cos(t),b,c+q*Math.sin(t))},bar=(a,b,w,ink)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...u),v=Math.abs(u[1])/l>.98?[f.ux,0,f.uz]:[u[2]/Math.hypot(u[0],u[2]),0,-u[0]/Math.hypot(u[0],u[2])],q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]].map(e=>e/l),k=(s,e,i)=>s.map((x,j)=>x+(v[j]*e+q[j]*i)*w),o=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const j=(i+1)%4;m.quad(k(a,...o[j]),k(a,...o[i]),k(b,...o[i]),k(b,...o[j]),ink)}}
  for(let k=0;k<n;k++){
    both(b=>{bar(p(k,r,b*2.4),p(k+1,r,b*2.4),.2,IRON);bar(p(k,r-2.6,b*2.4),p(k+1,r-2.6,b*2.4),.14,IRON);bar(p(k,r,b*2.4),p(k+1,r-2.6,b*2.4),.1,IRON);bar(p(k,1,b*3.4),p(k,r-2.6,b*2.4),.07,IRON)});bar(p(k,r,-2.4),p(k,r,2.4),.12,IRON)
    const [x,q,z]=p(k+.5,r+.2,0);box(m,{...f,x,z},-1.5,1.5,-2.6,2.6,q-1.9,q+.5,RED,null,FRENCH,1.3,2.4);gable(m,side({...f,x,z}),-2.7,2.7,-1.6,1.6,q+.5,.6,'lead',RED)
  }
  drum(m,f.x,f.z,.1,.1,y,y+.1,IRON,4);bar(put(f,0,-6.4,c),put(f,0,6.4,c),.9,IRON)
  // Eight pylons of iron carry the axle.
  both(s=>{for(const a of [-13,-5,5,13])bar(put(f,a,s*(Math.abs(a)>8?9:7),y-2),put(f,Math.sign(a)*.5,s*5.6,c),.42,IRON);for(const q of [.3,.6])bar(put(f,-13*(1-q),s*(9-q*3),y+(c-y)*q),put(f,13*(1-q),s*(9-q*3),y+(c-y)*q),.2,IRON)});both(s=>block(m,f,-14,14,s*12-4,s*12+4,y,5,'plaster',{rows:1,roof:'tile',slope:1.6}))
}
const own={
  stephan:(m,parts,h,y,o)=>stephansdom(m,facing(o,parts),y,h,o.year<1850?[.68,.62,.52]:[.60,.55,.47],o.year),
  church,opera:(m,parts,h,y,o)=>opera(m,facing(o,parts),y,h,LIME),museum:(m,parts,h,y,o)=>museum(m,facing(o,parts),y,h,o),burg:(m,parts,h,y,o)=>burgtheater(m,facing(o,parts),y,LIME),
  parliament:(m,parts,h,y,o)=>parliament(m,facing(o,parts),y,WHITE),townhall:(m,parts,h,y,o)=>townhall(m,facing(o,parts),y,h),university:(m,parts,h,y,o)=>university(m,facing(o,parts),y,LIME),
  karl:(m,parts,h,y,o)=>karlskirche(m,facing(o,parts),y,h),belvedere:(m,parts,h,y,o)=>belvedere(m,facing(o,parts),y),secession:(m,parts,h,y,o)=>secession(m,facing(o,parts),y,h),wheel:(m,parts,h,y,o)=>wheel(m,facing(o,parts),y,h),
  // The Votive Church, 1856 to 1879, a French cathedral of white stone with two open spires.
  votive:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=LIME,roof=SLATED,wall=(a0,a1,b0,b1,q0,q1)=>{box(m,f,a0,a1,b0,b1,q0?y+q0:y-skirt,y+q1,ink,null,GOTHIC,6,q1-(q0||0)-1,y+(q0||1))}
    wall(-30,38,-15,-6,0,15);wall(-30,38,6,15,0,15);both(s=>{const p=[put(f,-30,s*15.4,y+15),put(f,32,s*15.4,y+15),put(f,32,s*6,y+19),put(f,-30,s*6,y+19)];m.quad(...(s>0?p:[p[1],p[0],p[3],p[2]]),roof,SHINGLES,62,10)})
    wall(-30,38,-6,6,14,28);gable(m,f,-30,40,-6.6,6.6,y+28,13,roof,ink,SHINGLES);wall(-12.6,-.6,-26,26,0,28);gable(m,side(f),-26.4,26.4,.2,13.2,y+28,13,roof,ink,SHINGLES)
    const c=move(f,-30,0);oval(m,c,[[13.4,13.4,y-skirt,ink],[13.4,13.4,y+11,ink,GOTHIC,16],[6.6,6.6,y+17,roof],[6.4,6.4,y+17,ink],[6,6,y+28,ink,GOTHIC,12],[.04,.04,y+41,roof]],20)
    for(let i=0;i<9;i++)both(s=>{const a=-24+i*6.6;if(a>-15&&a<2)return;box(m,f,a-.6,a+.6,s*15-(s<0?2:0),s*15+(s>0?2:0),y-skirt,y+17,ink);drum(m,...at(f,a,s*16),.8,0,y+17,y+23,ink,4);const p=[put(f,a-.3,s*15.4,y+16),put(f,a-.3,s*6,y+23),put(f,a-.3,s*6,y+25),put(f,a-.3,s*15.4,y+18)],q=p.map(([x,e,z])=>[x+.6*f.ux,e,z+.6*f.uz]);m.quad(...p,ink);m.quad(...p.slice().reverse(),ink);m.quad(...q,ink);m.quad(...q.slice().reverse(),ink);m.quad(...(s>0?[p[3],q[3],q[2],p[2]]:[q[3],p[3],p[2],q[2]]),ink)})
    // Rose windows in all three fronts, and doors with gables.
    for(const [g,e,w] of [[side(back(move(f,38.4,0))),.2,5.4],[move(f,-6.6,26),.15,4.6],[back(move(f,-6.6,-26)),.15,4.6]]){pane(m,g,-w,w,e,y+13,y+13+w*2,ink,ROSE);pane(m,g,-2.6,2.6,e+.02,y,y+9,'shade',ARCADE);m.tri(put(g,-4,e+.4,y+7),put(g,4,e+.4,y+7),put(g,0,e+.3,y+14),ink)}
    both(s=>{const t=move(f,36,s*10.6),r=5.3;for(let i=0;i<3;i++)storey(m,t,r*(1-i*.04),i?y+15*i:y-skirt,y+15*(i+1),ink,{glass:GOTHIC,open:.6});both(i=>both(j=>{const q=at(t,i*r*.95,j*r*.95);drum(m,...q,1.1,1,y-3,y+47,ink,6);drum(m,...q,1.2,0,y+47,y+58,ink,6)}));for(const g of four(t))m.tri(put(g,-r*.8,r+.1,y+45),put(g,r*.8,r+.1,y+45),put(g,0,r*.7,y+55),ink)
      lathe(m,t.x,t.z,[[4.4,y+45],[4.1,y+60,ink,GOTHIC,8],[4.6,y+60.6,ink],[3.9,y+61,ink],[.25,y+h-2,ink,LATTICE,8],[.7,y+h-1.4,ink],[0,y+h,ink]],8);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;drum(m,t.x+4.4*Math.cos(a),t.z+4.4*Math.sin(a),.5,0,y+58,y+68,ink,4)}})
    drum(m,...at(f,-6.6,0),1.3,.05,y+40,y+62,'copper',8)
  },
  // St Peter's, 1701 to 1733: an oval under a high dome, with two towers that stand aslant.
  peter:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=[.84,.80,.70],t0=move(f,-2.6,0);oval(m,t0,[[16.4,13,y-skirt,ink],[16.4,13,y+20,ink,LATTICE,12],[17,13.6,y+20.6,ink],[17,13.6,y+21.6,ink],[14,11,y+24,'copper'],[13.6,10.6,y+24,ink],[13.6,10.6,y+33,ink,LATTICE,12],[14.4,11.4,y+33.4,ink],[14.4,11.4,y+34.2,ink],[13.4,10.4,y+34.6,ink],...ovalDome(13.4,10.4,y+34.6,15.4,'copper')])
    lantern(m,t0.x,t0.z,2.2,y+50,h-51,ink);cross(m,t0.x,t0.z,y+h-2.4,2.4,f);block(m,f,11,26,-6.4,6.4,y,21,ink,{rows:2,roof:'copper',slope:5});both(s=>block(m,f,9,20,s*10-3.4,s*10+3.4,y,13.4,ink,{rows:2,roof:'copper'}))
    block(m,f,-23,-15,-7,7,y,21,ink,{rows:2,roof:'copper'});const g=back(move(f,-23,0));portico(m,g,-.4,4.6,3.6,4,y+1,y+7,'marble',{r:.4,rise:0,beam:1});both(s=>{const t={...move(f,-20,s*10),ux:f.ux*Math.cos(.35*s)-f.uz*Math.sin(.35*s),uz:f.uz*Math.cos(.35*s)+f.ux*Math.sin(.35*s)};storey(m,t,3.5,y-skirt,y+21,ink);storey(m,t,3.2,y+21,y+33,ink,{open:.5});crown(m,t,3.2,y+33,y+45,'cap',ink,'copper')})
  },
  // The church of Fünfhaus, 1867 to 1875: brick, Gothic, with a dome like that of Florence.
  victory:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=BRICK,s=LIME,{x,z}=f;lathe(m,x,z,[[17,y-skirt],[17,y+15,ink,GOTHIC,16],[17.6,y+15.6,s],[12.4,y+20,SLATED],[11.6,y+20,ink],[11.6,y+33,ink,GOTHIC,8],[12.4,y+34,s],[11.4,y+35,s],[10.6,y+40,SLATED],[8.4,y+46,SLATED],[4.6,y+51,SLATED],[2.2,y+53,SLATED],[2,y+59,s,ARCADE,8],[.2,y+66,'copper']],8);cross(m,x,z,y+65.6,2.8,f)
    for(let i=0;i<8;i++){const a=(i+.5)/8*tau,g={x,z,ux:Math.cos(a),uz:Math.sin(a)};box(m,g,16,19,-2.6,2.6,y-skirt,y+11,ink,SLATED,GOTHIC,4,10,y);drum(m,...at(g,12,0),1.1,0,y+30,y+43,s,4)}
    box(m,f,8,24,-6,6,y-skirt,y+22,ink,null,GOTHIC,5,20,y+1);gable(m,f,8,24.4,-6.4,6.4,y+22,7,SLATED,ink,SHINGLES);pane(m,side(back(move(f,24,0))),-3.4,3.4,.2,y+11,y+18,s,ROSE);both(e=>{const t=move(f,21.6,e*11.6);for(let i=0;i<3;i++)storey(m,t,3.2-i*.12,i?y+12*i:y-skirt,y+12*(i+1),ink,{glass:GOTHIC,open:.5});crown(m,t,2.9,y+36,y+68,'spire',s,SLATED)});box(m,f,-26,-12,-5.4,5.4,y-skirt,y+18,ink,null,GOTHIC,5,16,y+1);gable(m,f,-26,-10,-5.8,5.8,y+18,6,SLATED,ink,SHINGLES)
  },
  // The New Castle, 1881 to 1913: the wing that was built of an imperial forum. Columns along its inner bend carry the great balcony.
  newcastle:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=LIME,ps=parts.map(p=>simple(p,1.2));for(const p of ps){extrude(m,p,y-skirt,y+11,ink,null,ASHLAR,2.4,1.2,y);extrude(m,p,y+11,y+31,ink,'copper',LATTICE,5,9.6,y+11);rim(m,p.ring,.5,y+10.4,y+11.4,ink);rim(m,p.ring,.9,y+30,y+31.2,ink)}
    house(m,parts,33,y,{...o,tint:ink,roof:'copper'})
    const c=32,b0=-72,r=78.4,[u,v]=[Math.asin(12.4/r),Math.asin(60/r)];both(s=>{for(let i=0;i<14;i++){const t=u+(v-u)*(i+.5)/14,p=at(f,c+s*(r-1.4)*Math.sin(t),b0+(r-1.4)*Math.cos(t));for(const e of [-.9,.9])column(m,p[0]+e*f.ux,p[1]+e*f.uz,.6,y+11.4,y+24.6,ink,8);if(i%2)statue(m,...p,y+27,3,ink,{fine:false})}
      const n=20,q=(d,k)=>{const t=u+(v-u)*k/n;return at(f,c+s*d*Math.sin(t),b0+d*Math.cos(t))},ring=[...Array.from({length:n+1},(_,k)=>q(r-3,k)),...Array.from({length:n+1},(_,k)=>q(r+1,n-k))];extrude(m,{ring,holes:[]},y-skirt,y+11,ink,'paving',ARCADE,5.4,10,y);extrude(m,{ring,holes:[]},y+24.6,y+27,ink,'lead');rim(m,ring,.4,y+26,y+27,ink)})
    // The pavilion in the middle, with the balcony and a bent roof.
    block(m,f,20,44,-1,48,y,35,ink,{base:11,rows:2,bay:5,roof:'copper'});box(m,f,21,43,-10,-1,y-skirt,y+11.4,ink,'paving',ARCADE,6.6,10.6,y);for(let i=0;i<6;i++)column(m,...at(f,23+i*3.6,-3),.8,y+11.6,y+27,ink,10);box(m,f,21.6,42.4,-4,-1,y+27,y+30,ink);for(let i=0;i<4;i++)statue(m,...at(f,24+i*5.4,-3),y+30,3.4,ink,{fine:false})
    const p=(i,q)=>[[20-.4+i,48.4-i],[44.4-i,48.4-i],[44.4-i,-1.4+i],[19.6+i,-1.4+i]].map(([a,b])=>put(f,a,b,q)),rows=[[0,35],[1.4,38],[4.6,40.6],[8.6,h-1.6],[11,h]];rows.slice(1).forEach(([i,q],k)=>{const w=p(rows[k][0],y+rows[k][1]),v=p(i,y+q);for(let e=0;e<4;e++)m.quad(w[e],w[(e+1)%4],v[(e+1)%4],v[e],'copper',SHINGLES,e%2?48:24,4)});m.quad(...p(11,y+h),'copper')
  },
  // Wings of the old castle, with what rises above them: `domes` [longitude and latitude in metres from the middle are given as along, across, radius, foot, eave, top, gilt].
  castle:(m,parts,h,y,o)=>{
    house(m,parts,h,y,{tint:LIME,roof:TILED,...o});const f=facing(o,parts)
    for(const [a,b,r,foot,eave,top,gold] of o.domes||[]){const t=move(f,a,b),{x,z}=t,rise=(top-eave)*.74;lathe(m,x,z,[[r,y+foot],[r,y+eave-1.2,LIME,LATTICE,Math.round(r*1.4)],[r+.9,y+eave-.8,LIME],[r+.9,y+eave,LIME]],24);dome(m,x,z,r,y+eave,rise,'copper',24);ribs(m,x,z,r,y+eave,rise,12,gold?'gilt':'copper');lantern(m,x,z,r*.18,y+eave+rise-.4,top-eave-rise,LIME)
      if(gold)for(let i=0;i<8;i++){const q=(i+.5)/8*tau;statue(m,x+(r+1)*Math.cos(q),z+(r+1)*Math.sin(q),y+eave,3,LIME,{fine:false})}}
  },
  // The Court Library, 1723 to 1726: an oval dome between two long halls, with globes and Minerva on the roof.
  library:(m,parts,h,y,o)=>{const f=facing(o,parts);house(m,parts,o.ridge,y,{tint:WHITE,roof:TILED,...o});oval(m,f,[[14,12,y+18,WHITE],[14,12,y+31,WHITE,LATTICE,12],[14.8,12.8,y+31.6,WHITE],[14.8,12.8,y+32.4,WHITE],[13,11,y+36,'copper'],[10,8,y+40,'copper'],[6,4.4,y+42,'copper'],[.04,.04,y+42.6,'copper']]);statue(m,f.x,f.z,y+42,h-42,'gilt')},
  // The gate of 1824 to the outer castle court: five passages between Doric columns.
  castlegate:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=LIME;both(s=>block(m,f,s*24-13,s*24+13,-6.4,6.4,y,8,ink,{rows:1,kind:ARCADE,bay:5}));box(m,f,-13,13,-7.4,7.4,y+7.8,y+h,ink,'lead');cornice(m,f,-13,13,-7.4,7.4,y+h-1,.6,1,ink);for(const a of [-11,-6.6,-2.3,2.3,6.6,11])for(const b of [-5.8,-2,2,5.8])column(m,...at(f,a,b),.85,y,y+7.8,ink,10);for(const a of [-13,13])box(m,f,a-1,a+1,-7,7,y-skirt,y+8,ink)},
  temple:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=WHITE,l=12,w=7;for(let i=0;i<3;i++)box(m,f,-l-1+i*.5,l+1-i*.5,-w-1+i*.5,w+1-i*.5,y-2,y+.5*(i+1),ink);box(m,f,-l+3.4,l-3.4,-w+3,w-3,y+1.5,y+7.4,ink);for(let i=0;i<10;i++)both(s=>column(m,...at(f,-l+.9+i*(2*l-1.8)/9,s*(w-.9)),.52,y+1.5,y+7.4,ink,10));for(let i=1;i<5;i++)both(s=>column(m,...at(f,s*(l-.9),-w+.9+i*(2*w-1.8)/5),.52,y+1.5,y+7.4,ink,10));box(m,f,-l,l,-w,w,y+7.4,y+8.6,ink);pediment(m,f,-l-.4,l+.4,-w-.4,w+.4,y+8.6,h-8.6,ink,ink,'relief')},
  // The exchange, 1874 to 1877, of red brick and white stone. Its great hall burned down in 1956.
  exchange:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=BRICK,w=LIME,b=(a0,a1,b0,b1,q,k=2)=>{block(m,f,a0,a1,b0,b1,y,q,ink,{base:7,rows:k,bay:5});cornice(m,f,a0,a1,b0,b1,y+q-1,.7,1.1,w);cornice(m,f,a0,a1,b0,b1,y+6.6,.4,.8,w);both(i=>both(j=>box(m,f,(i>0?a1:a0)-.7,(i>0?a1:a0)+.7,(j>0?b1:b0)-.7,(j>0?b1:b0)+.7,y,y+q,w)))};b(-38,38,-39,-22,20);b(-38,38,22,39,20);both(s=>{const v=s>0?[24,50]:[-50,-24];b(...v,-21,21,25,2);hip(m,side(f),-21,21,s>0?-50:24,s>0?-24:50,y+25,5,'lead')});box(m,f,-26,26,-21,21,y-skirt,y+24,w,null,LATTICE,6,11,y);hip(m,f,-26,26,-21,21,y+24,5,'glass',SHINGLES)
    for(const g of [f,back(f)]){for(const b of [-10.6,-6.4,-2.2,2.2,6.4,10.6])column(m,...at(g,50.8,b),.6,y+8,y+21.6,w,8);for(const b of [-19,19]){horse(m,{...g,...xz(move(g,47.6,b))},y+25,3,'bronze',.5)}for(const b of [-4.4,0,4.4])pane(m,side(back(g)),b-1.5,b+1.5,50.2,y,y+6,'shade',ARCADE)}},
  // The barracks of 1869, like a castle of brick with towers.
  barracks:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=BRICK;house(m,parts,h*.8,y,{...o,tint:ink,roof:'lead'});for(const [a,b,s,q] of o.towers||[]){const t=move(f,a,b);box(m,t,-s,s,-s,s,y-skirt,y+q,ink,ink,ARCADE,3.4,6,y);cornice(m,t,-s,s,-s,s,y+q-1,.6,1,LIME);box(m,t,-s-.6,s+.6,-s-.6,s+.6,y+q,y+q+1.6,ink,null,MERLONS,1.4,1.6);both(i=>both(j=>drum(m,...at(t,i*s,j*s),1.1,1.1,y-3,y+q+3,ink,8)))}},
  // The museum of the army in the Arsenal, 1850 to 1856: yellow and red brick, Moorish and Byzantine, with a dome over its middle.
  armoury:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=PALE;both(s=>both(j=>block(m,f,s*23-9,s*23+9,j*20-9,j*20+9,y,22,ink,{rows:2,base:7,bay:4.4,kind:ARCADE,roof:'lead'})));block(m,f,-14,14,-28,-12,y,22,ink,{rows:2,kind:ARCADE});block(m,f,-14,14,14,28,y,22,ink,{rows:2,kind:ARCADE});const t=move(f,0,-24);box(m,t,-8,8,-8,7,y-skirt,y+28,ink,null,ARCADE,5,9,y);cornice(m,t,-8,8,-8,7,y+27,.7,1.1,LIME);lathe(m,t.x,t.z,[[7,y+28],[6.8,y+33,ink,ARCADE,12],[7.4,y+33.6,LIME],[6.8,y+34,'copper']],16);dome(m,t.x,t.z,6.8,y+34,h-36,'copper',16);statue(m,t.x,t.z,y+h-2.4,2.6,'gilt');for(const a of [-34,34])for(const b of [-29,29]){const q=at(f,a,b);drum(m,...q,1.6,1.4,y-3,y+26,ink,8);drum(m,...q,1.8,0,y+26,y+29,'copper',8)}},
  // The rotunda of the World's Fair of 1873: a tent of iron, 108 metres wide, with a lantern on a lantern. It burned down in 1937.
  rotunda:(m,parts,h,y,o)=>{const {x,z}=frame(parts[0].ring),ink=[.78,.72,.58];lathe(m,x,z,[[54,y-skirt],[54,y+22,ink,ARCADE,48],[55,y+23,ink],[55,y+24.4,ink],[52,y+25,'lead'],[17,y+47,'lead'],[15.6,y+47,ink],[15.6,y+58,ink,LATTICE,24],[16.6,y+59,ink],[15,y+59.6,'lead'],[5,y+66.6,'lead'],[4,y+66.6,ink],[4,y+74,ink,ARCADE,12],[4.6,y+74.6,ink],[1,y+79,'gilt'],[2,y+81.6,'gilt'],[0,y+h,'gilt']],48);for(let i=0;i<30;i++){const a=(i+.5)/30*tau,g={x,z,ux:Math.cos(a),uz:Math.sin(a)},p=[put(g,53,-.5,y+25.4),put(g,53,.5,y+25.4),put(g,17,.4,y+47.8),put(g,17,-.4,y+47.8)];m.quad(p[1],p[0],p[3],p[2],GREY)}for(let i=0;i<4;i++){const a=i/4*tau+.14,g={x,z,ux:Math.cos(a),uz:Math.sin(a)};box(m,g,50,60,-9,9,y-skirt,y+24,ink,'lead',ARCADE,18,22,y);for(const b of [-6,6])column(m,...at(g,61,b),.9,y,y+19,ink,8)}},
  // The round house for the insane, 1784. Its name means cake to the Viennese.
  ring:(m,parts,h,y,o)=>{const {x,z}=frame(parts[0].ring),ink='plaster';lathe(m,x,z,[[20.4,y-skirt],[20.2,y+h-1,ink,WINDOWS,28],[20.8,y+h-.6,ink],[20.8,y+h,ink],[17,y+h+3,'tile'],[13.4,y+h,'tile']],32);const n=32;for(let i=0;i<n;i++){const p=(k,q)=>[x+13.4*Math.cos(k/n*tau),q,z+13.4*Math.sin(k/n*tau)];m.quad(p(i,y-2),p(i+1,y-2),p(i+1,y+h),p(i,y+h),ink,WINDOWS,.9,5)}box(m,frame(parts[0].ring),-13.4,13.4,-3.4,3.4,y-2,y+h,ink,'tile',WINDOWS,4,3.4,y)},
  // The bastions: a wall of brick with a round moulding, and a promenade on the earth behind it. Each piece stands on its own ground.
  bastion:(m,parts,h,y,{ground})=>{for(const p of parts){const c=frame(p.ring),low=ground(c.x,c.z),d=simple(p,.6);extrude(m,d,low-skirt,low+h,BRICK,'earth',ASHLAR,1.6,.7,low)}},
  gatehouse:(m,parts,h,y,o)=>{const f=frame(parts[0].ring),ink=GREY,a=f.l/2,b=f.w/2;box(m,f,-a,a,-b,b,y-skirt,y+h,ink,'tile',ASHLAR,2,1,y);cornice(m,f,-a,a,-b,b,y+h-1,.5,.8,ink);hip(m,a>=b?f:side(f),-Math.max(a,b)-.3,Math.max(a,b)+.3,-Math.min(a,b)-.3,Math.min(a,b)+.3,y+h,4,'tile',SHINGLES);for(const g of four(f))pane(m,g,-2,2,g.w/2+.1,y,y+6.4,'shade',ARCADE)},
  // Otto Wagner's two pavilions of the city railway, 1899: green iron, white marble and gold.
  pavilions:(m,parts,h,y,o)=>{const f=facing(o,parts),g=[.36,.52,.40];both(s=>{const t=move(f,s*13,0);box(m,t,-7.5,7.5,-4,4,y-1,y+4.4,WHITE,g,FRENCH,2,4.2,y);box(m,t,-3,3,-4.6,4.6,y-1,y+5.2,g,g);const n=8,p=(k,b)=>{const a=k/n*Math.PI;return put(t,-3*Math.cos(a),b,y+5.2+2.6*Math.sin(a))};for(let k=0;k<n;k++){m.quad(p(k,4.6),p(k+1,4.6),p(k+1,-4.6),p(k,-4.6),g);m.tri(p(k,4.62),put(t,0,4.62,y+5.2),p(k+1,4.62),'gilt');m.tri(put(t,0,-4.62,y+5.2),p(k,-4.62),p(k+1,-4.62),'gilt')}for(const e of [t,back(t)])pane(m,e,-1.8,1.8,4.7,y,y+4.6,'glass',FRENCH);cornice(m,t,-7.5,7.5,-4,4,y+4.2,.3,.4,g)})},
  // Palm houses of iron and glass.
  palms:(m,parts,h,y,o)=>{const f=facing(o,parts),l=o.long/2,w=o.wide/2,vault=(a0,a1,r,top)=>{const n=10,p=(k,a)=>{const t=k/n*Math.PI;return put(f,a,-r*Math.cos(t),y+top*.42+top*.58*Math.sin(t))};box(m,f,a0,a1,-r,r,y-1,y+top*.42,'glass',null,FRENCH,1.6,2.4,y);for(let k=0;k<n;k++){m.quad(p(k,a0),p(k,a1),p(k+1,a1),p(k+1,a0),'glass',FRENCH,(a1-a0)/2,1);m.quad(p(k+1,a0),p(k,a0),p(k,a1),p(k+1,a1),'glass');const e=put(f,a1,0,y+top*.42),d=put(f,a0,0,y+top*.42);m.tri(p(k,a1),e,p(k+1,a1),'glass');m.tri(d,p(k,a0),p(k+1,a0),'glass')}};vault(-l,l,w*.62,h*.62);vault(-l*.26,l*.26,w,h);both(s=>vault(s*l*.8-l*.18,s*l*.8+l*.18,w*.84,h*.78))},
  // Maria Theresa among her generals and ministers, 1888.
  empress:(m,parts,h,y,o)=>{const f=facing(o,parts),b=GRANITE;for(let i=0;i<3;i++)box(m,f,-8+i,8-i,-8+i,8-i,y-1,y+.5*(i+1),b);box(m,f,-3,3,-3,3,y+1,y+10.6,b);cornice(m,f,-3,3,-3,3,y+9.8,.6,.9,b);both(i=>both(j=>{const t=move(f,i*5.4,j*5.4);box(m,t,-1.8,1.8,-1.1,1.1,y+1,y+3.2,b);horse(m,i>0?t:back(t),y+3.2,2.8);statue(m,t.x,t.z,y+4.7,2,'bronze',{fine:false})}));for(const g of four(f))statue(m,...at(g,3.9,0),y+1.5,3.4,'bronze',{fine:false});box(m,f,-1.4,1.4,-1.6,1.6,y+10.6,y+13,'bronze');statue(m,f.x,f.z,y+12.2,h-12.2,'bronze',{fine:true})},
  // The column of the plague, 1693: clouds with angels, and the Trinity in gold.
  plague:(m,parts,h,y,o)=>{const f=frame(parts[0].ring),{x,z}=f;for(let i=0;i<3;i++)box(m,f,-4.4+i*.6,4.4-i*.6,-4.4+i*.6,4.4-i*.6,y-1,y+.4*(i+1),'marble');lathe(m,x,z,[[3,y+1.2],[2.7,y+5,'marble'],[2.1,y+6,'marble'],[1.9,y+9,'marble'],[1.5,y+12,'marble'],[1.6,y+13,'marble'],[1,y+h-3.4,'marble'],[1.5,y+h-2.6,'gilt'],[.7,y+h-1,'gilt'],[0,y+h,'gilt']],7);for(let i=0;i<9;i++){const a=i*2.4;statue(m,x+1.9*Math.cos(a),z+1.9*Math.sin(a),y+4.6+i*.95,1.7,'marble',{fine:false})}},
  // A column with prows of ships for the victor of Lissa.
  prows:(m,parts,h,y,o)=>{const f=frame(parts[0].ring),{x,z}=f;for(let i=0;i<3;i++)drum(m,x,z,6-i,6-i,y-1,y+.6*(i+1),GRANITE,16);box(m,f,-1.8,1.8,-1.8,1.8,y+1.8,y+4.6,GRANITE);drum(m,x,z,1.1,.95,y+4.6,y+h-4.4,'marble',14);both(s=>{for(const q of [.45,.62,.79])box(m,f,s>0?.9:-2.6,s>0?2.6:-.9,-.4,.4,y+h*q-1,y+h*q-.2,'bronze')});box(m,f,-1.4,1.4,-1.4,1.4,y+h-4.4,y+h-3.6,'marble');statue(m,x,z,y+h-3.6,3.6,'bronze',{fine:true})},
  // A round basin with figures in its middle.
  fountain:(m,parts,h,y,o)=>{const {x,z,w}=frame(parts[0].ring),r=w/2;drum(m,x,z,r,r,y-1,y+.9,'marble',24);drum(m,x,z,r-.5,r-.5,y+.7,y+.95,'water',24);lathe(m,x,z,[[r*.3,y+.9],[r*.16,y+h*.45,'marble'],[r*.3,y+h*.5,'marble']],10);statue(m,x,z,y+h*.5,h*.5,o.ink||'marble');for(let i=0;i<4;i++){const a=i/4*tau+.6;statue(m,x+r*.66*Math.cos(a),z+r*.66*Math.sin(a),y+.9,h*.28,o.ink||'marble',{fine:false})}},
  // The house of the Musikverein, 1870.
  music:(m,parts,h,y,o)=>{const f=facing(o,parts),ink=[.80,.50,.36];block(m,f,-26,26,-24,24,y,15,ink,{rows:2,base:6,bay:5,roof:'lead'});box(m,f,-30,28,-11.4,11.4,y-skirt,y+22,ink,null,ARCADE,4.6,7,y);cornice(m,f,-30,28,-11.4,11.4,y+21,.6,1,LIME);pediment(m,f,-30.4,28.4,-12,12,y+22,h-22,'lead',LIME,'relief');const g=back(f);for(const b of [-7.6,-2.6,2.6,7.6])column(m,...at(g,30.7,b),.55,y+7,y+20.6,LIME,8);for(const b of [-5,0,5])pane(m,side(back(g)),b-1.6,b+1.6,30.15,y,y+6,'shade',ARCADE)}
}
export const viennaShapes={...saxon,house,bergpark,...own}
