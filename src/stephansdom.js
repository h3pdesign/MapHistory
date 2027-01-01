import {box,cornice,drum,extrude,gable,put,side,back,skirt,ARCADE,ASHLAR,GOTHIC,LATTICE,ROSE,SHINGLES} from './cityModel.js'
import {at,cross,four,lathe,move,pane} from './saxonModels.js'

// St Stephen's in Vienna, for src/viennaModels.js. The first direction runs to the choir. Plan, eaves, ridges and gables follow the laser
// scan of the city (BEV), the south tower its published height, the rest photographs. The west front with its two Romanesque towers is of
// the 13th century, the choir of 1340, the south tower of 1433; the north tower stopped in 1511 and got its cap in 1578.
const tau=Math.PI*2
const YELLOW=[.80,.66,.30],GREEN=[.33,.44,.30],BLACK=[.20,.18,.17],WHITE=[.86,.82,.70],RUST=[.55,.30,.20]
/** Tiles in zigzag bands on one slope: from the eave (b0,y0) up to the ridge (0,y1), between a0 and a1. */
export function zigzag(m,f,a0,a1,b0,y0,y1,inks,{wide=2.6,bands=15,peak=1.6}={}){
  const n=Math.round((a1-a0)/wide),s=Math.sign(b0),p=(a,v)=>{const t=Math.max(0,Math.min(1,v));return put(f,a,b0*(1-t),y0+(y1-y0)*t)},d=1/bands
  for(let i=0;i<n;i++){
    const l=a0+(a1-a0)*i/n,r=a0+(a1-a0)*(i+1)/n,u=i%2?peak*d:0,v=i%2?0:peak*d
    for(let k=-2;k<bands;k++){
      if(Math.max(k*d+u,k*d+v)+d<=0)continue
      const q=[p(l,k*d+u),p(r,k*d+v),p(r,(k+1)*d+v),p(l,(k+1)*d+u)]
      m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),inks[(k+12)%inks.length],SHINGLES,wide,2.4)
    }
  }
}
// A lattice of lozenges, as on the choir.
export function lozenges(m,f,a0,a1,b0,y0,y1){
  const n=Math.round((a1-a0)/2.2),rows=12,s=Math.sign(b0),p=(a,t)=>put(f,a,b0*(1-t),y0+(y1-y0)*t)
  for(let i=0;i<n;i++)for(let k=0;k<rows;k++){
    const l=a0+(a1-a0)*i/n,r=a0+(a1-a0)*(i+1)/n,q=[p(l,k/rows),p(r,k/rows),p(r,(k+1)/rows),p(l,(k+1)/rows)],e=k<1||k>rows-2
    m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),e?BLACK:(i+k)%4===0||(i-k+48)%4===0?WHITE:(i+k)%2?GREEN:YELLOW,SHINGLES,2.2,2.6)
  }
}
const pinnacle=(m,[x,z],r,y0,y1,ink)=>{drum(m,x,z,r,r,y0,y0+(y1-y0)*.45,ink,4);drum(m,x,z,r*1.15,0,y0+(y1-y0)*.45,y1,ink,4)}
// A pier against a wall that looks along the second direction, with a pinnacle on it.
const pier=(m,f,a,b,y,h,ink,deep=2.6)=>{const s=Math.sign(b);box(m,f,a-.7,a+.7,s>0?b:b-deep,s>0?b+deep:b,y-skirt,y+h*.62,ink);box(m,f,a-.6,a+.6,s>0?b:b-deep*.6,s>0?b+deep*.6:b,y+h*.62,y+h,ink);pinnacle(m,at(f,a,b+s*deep*.5),.75,y+h*.62,y+h+4.6,ink)}
export function stephansdom(m,f,y,h,ink,year){
  const eave=y+21.5,ridge=y+58
  // The nave under its great roof, and the four gables on each side.
  box(m,f,-49,14,-17.6,17.6,y-skirt,eave,ink,null,ASHLAR,2.4,1.2,y)
  for(const s of [1,-1])zigzag(m,f,-47,13,s*18.2,eave,ridge,[BLACK,YELLOW,YELLOW,WHITE,GREEN,GREEN,YELLOW,RUST])
  for(const [a,e] of [[-47,-1],[13.2,1]]){const v=[put(f,a,18,eave),put(f,a,-18,eave),put(f,a,0,ridge)];m.tri(...(e>0?v:[v[1],v[0],v[2]]),a>0?RUST:ink)}
  for(const s of [1,-1]){
    const g=s>0?f:back(f)
    // Windows between the piers, above them gables full of tracery. Only one of them was finished before 1853.
    for(let i=0;i<5;i++){
      const a=s*(-41+i*10.1);if(i===4&&s>0)continue
      for(const d of [-2.3,2.3])pane(m,g,a+d-1.5,a+d+1.5,17.75,y+5.5,y+19.5,ink,GOTHIC,2,1)
      if(i<4){
        const t=side(move(g,a,0)),rich=year>=1856||i===3,w=4.7
        gable(m,t,8.4,18.2,-w,w,eave,rich?16.5:6.5,rich?GREEN:RUST,ink,SHINGLES)
        if(rich){
          const p=(b,q)=>put(t,18.35,b,q);m.tri(p(w,eave),p(-w,eave),p(0,eave+16.5),ink,GOTHIC,[0,0],[5,0],[2.5,2]);pinnacle(m,at(t,18,0),.5,eave+15,eave+21,ink)
        }
        extrude(m,{ring:[[-w,17.7],[w,17.7],[w,18.5],[-w,18.5]].map(([u,v])=>at(g,a+u,v)),holes:[]},eave-.6,eave+.5,ink)
      }
    }
    for(let i=0;i<6;i++){const a=s*(-46+i*10.1);if(i<5||s<0)pier(m,g,a,17.6,y,22,ink)}
  }
  // The choir: three naves under one roof, that end side by side.
  box(m,f,14,39,-17,17,y-skirt,y+20.5,ink,null,ASHLAR,2.4,1.2,y)
  for(const s of [1,-1])lozenges(m,f,13.2,39,s*17.6,y+20.5,y+48)
  {const v=[put(f,39,17.6,y+20.5),put(f,39,-17.6,y+20.5),put(f,43,0,y+48)];m.tri(...v,RUST,SHINGLES+.1,[0,0],[35,0],[17,30]);m.tri(put(f,39,0,y+48),v[0],v[2],RUST);m.tri(v[1],put(f,39,0,y+48),v[2],RUST)}
  for(const [b,r,long] of [[0,6.2,52],[-11.4,5.4,46],[11.4,5.4,46]]){
    const ring=[[38.5,-r],[long-r*.75,-r],[long,-r*.42],[long,r*.42],[long-r*.75,r],[38.5,r]].map(([u,v])=>at(f,u,b+v))
    extrude(m,{ring,holes:[]},y-skirt,y+20,ink,null,GOTHIC,3.2,17,y+2);const top=put(f,41,b,y+(b?29:36));for(let i=0;i<5;i++){const [p,q]=[ring[i],ring[i+1]];m.tri([q[0],y+20,q[1]],[p[0],y+20,p[1]],top,RUST,SHINGLES+.1,[0,0],[6,0],[3,10])}
    for(const [u,v] of [[long-r*.75,-r],[long,-r*.42],[long,r*.42],[long-r*.75,r]])pinnacle(m,at(f,u+.8,b+v*1.12),.95,y-3,y+25,ink)
  }
  for(const s of [1,-1]){const g=s>0?f:back(f);for(let i=0;i<3;i++){const a=s*(18+i*7.4);pane(m,g,a-1.9,a+1.9,17.15,y+4.5,y+19,ink,GOTHIC,2,1);pier(m,g,s*(21.7+i*7.4),17,y,21,ink)}}
  drum(m,...at(f,14,0),1,0,ridge-2,ridge+9,'copper',6)
  // The front of the first church: the Giant's Door between two towers, eight-sided above.
  box(m,f,-55,-47,-20,20,y-skirt,y+24,ink,'lead',ASHLAR,2.4,1.2,y);box(m,f,-55,-47,-8.5,8.5,y+24,y+31,ink,'lead',ASHLAR,2.4,1.2,y);cornice(m,f,-55,-47,-20,20,y+23.6,.5,.9,ink)
  {
    const g=side(move(f,-55,0))
    pane(m,g,-3.2,3.2,.12,y+14,y+28.5,ink,GOTHIC,3,1);box(m,f,-58.4,-55,-6,6,y-skirt,y+12,ink,'lead',ASHLAR,2,1,y);cornice(m,f,-58.4,-55,-6,6,y+11.6,.4,.8,ink)
    pane(m,move(g,0,3.4),-3.4,3.4,.12,y,y+9.6,'shade',ARCADE,1,1);for(const b of [-14,14])pane(m,g,b-2.4,b+2.4,.12,y+13,y+18,ink,ROSE,1,1)
  }
  for(const s of [-1,1]){
    const t=move(f,-50.6,s*10),[x,z]=[t.x,t.z];box(m,t,-4.4,4.4,-4.4,4.4,y+20,y+31,ink,ink,LATTICE,4.4,5);cornice(m,t,-4.4,4.4,-4.4,4.4,y+30.4,.4,.8,ink)
    lathe(m,x,z,[[4.7,y+31],[4.5,y+38,ink,ARCADE,8],[4.9,y+38.5,ink],[4.4,y+39,ink],[4.3,y+45,ink,ARCADE,8],[4.7,y+45.6,ink],[4.2,y+46,ink],[4.1,y+51,ink,ARCADE,8],[4.6,y+51.6,ink],[3.6,y+52,ink],[.25,y+65,ink]],8);cross(m,x,z,y+64.6,2.4,f)
  }
  // The south tower. It narrows without a stop, behind ever more gables and pinnacles.
  {
    const t=move(f,4.6,25),{x,z}=t,k=(h-1.5)/136.4,Y=v=>y+v*k
    const stage=(s,v0,v1,glass=GOTHIC)=>{
      box(m,t,-s,s,-s,s,v0?Y(v0):y-skirt,Y(v1),ink,ink,ASHLAR,2.4,1.2,y)
      for(const g of four(t)){for(const d of [-.4,.4])pane(m,g,s*(d-.24),s*(d+.24),s+.12,Y(v0+(v1-v0)*.14),Y(v0+(v1-v0)*.86),ink,glass,1,1);m.tri(put(g,-s*.85,s+.2,Y(v1-1)),put(g,s*.85,s+.2,Y(v1-1)),put(g,0,s*.8,Y(v1)+s*1.5),ink)}
      cornice(m,t,-s,s,-s,s,Y(v1)-.8,.4,.8,ink)
      for(const i of [-1,1])for(const j of [-1,1]){box(m,t,i*s-1.5,i*s+1.5,j*s-1.5,j*s+1.5,v0?Y(v0):y-skirt,Y(v1)-2,ink,null,ASHLAR,2,1.2,y);for(const [u,v] of [[1.5,0],[0,1.5],[0,0]])pinnacle(m,at(t,i*(s+u-.2),j*(s+v-.2)),.8,Y(v1)-6,Y(v1)+7,ink)}
    }
    stage(7.9,0,30);stage(7.2,30,54);stage(6.2,54,76,ARCADE)
    lathe(m,x,z,[[6,Y(76)],[5.2,Y(88),ink,GOTHIC,8],[5.6,Y(88.6),ink],[4.5,Y(89),ink],[.55,Y(132),ink,LATTICE,8],[1.1,Y(132.8),ink],[.5,Y(134),ink]],8)
    for(let i=0;i<8;i++){const a=(i+.5)/8*tau,r=6.6,p=[x+r*Math.cos(a),z+r*Math.sin(a)];pinnacle(m,p,.9,Y(74),Y(97),ink);const q=[x+4.7*Math.cos(a),z+4.7*Math.sin(a)];pinnacle(m,q,.6,Y(88),Y(103),ink)}
    // Crockets on the edges of the spire.
    for(let i=0;i<8;i++)for(let j=0;j<9;j++){const a=i/8*tau,v=91+j*4.4,r=4.5-(v-89)/43*3.9;drum(m,x+(r+.15)*Math.cos(a),z-(r+.15)*Math.sin(a),.42,.1,Y(v),Y(v+1.3),ink,4)}
    drum(m,x,z,.9,.9,Y(134),Y(135.2),'gilt',8);cross(m,x,z,Y(134.6),y+h-Y(134.6),f)
  }
  // The north tower, under a cap of the Renaissance.
  {
    const t=move(f,4.4,-24.4),{x,z}=t;box(m,t,-7.8,7.8,-7.8,7.8,y-skirt,y+44,ink,'lead',ASHLAR,2.4,1.2,y)
    for(const g of four(t))for(const [v0,v1] of [[5,22],[26,42]])for(const d of [-3.2,3.2])pane(m,g,d-1.9,d+1.9,7.92,y+v0,y+v1,ink,GOTHIC,1,1)
    for(const v of [23.6,43.2])cornice(m,t,-7.8,7.8,-7.8,7.8,y+v,.5,.9,ink);for(const i of [-1,1])for(const j of [-1,1]){box(m,t,i*7.8-1.6,i*7.8+1.6,j*7.8-1.6,j*7.8+1.6,y-skirt,y+41,ink);pinnacle(m,at(t,i*7.9,j*7.9),1,y+41,y+52,ink)}
    lathe(m,x,z,[[4.6,y+44],[4.5,y+53,ink,ARCADE,8],[5,y+53.8,ink],[4.7,y+55,'copper'],[3.7,y+59,'copper'],[1.7,y+61.4,'copper'],[1.5,y+64.4,'copper',ARCADE,8],[1.8,y+64.8,'copper'],[.9,y+66.6,'copper'],[0,y+68.3,'gilt']],8)
  }
  // Chapels and vestries at the foot of both towers.
  for(const [a0,a1,b0,b1,q] of [[-30,-7,18,25,6],[-30,-6,-28,-18,4.5],[14,20,18,26,8],[13,19,-27,-18,9]]){box(m,f,a0,a1,b0,b1,y-skirt,y+q,ink,'lead',GOTHIC,3.4,q-1,y);cornice(m,f,a0,a1,b0,b1,y+q-.5,.3,.6,ink)}
}
