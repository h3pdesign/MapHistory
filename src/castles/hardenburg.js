import {builder,strip} from './upper.js'
import {chance,nearest,ruins} from './ruin.js'
import {pave,surveyed} from './survey.js'
import {apartFrom,COBBLE,grow,outline,PAVING,PLAIN,ROCK,RUBBLE,TURF,within} from './kit.js'

// Drawn by hand after photographs. Outlines and heights of every wall and tower were read in the elevation models and the aerial picture of
// Rhineland-Palatinate. Places are [x, z] in metres to the east and south of the middle, level 0 is the court with the well.
const RED=['#bb9182','#b18575','#c39e8f','#a97d6e','#ba9688'],OLD=['#a28b7f','#ae988b','#958179','#b7a497','#9d897e'],MIX=[...RED,...OLD.slice(0,3)],PALE='#caa595',FIELD='#b89c8c',CORE='#a2867a',DARKER='#7d675d',ROCKS='#a98876',GREYROCK='#9a897e',FLAG='#b3a093',SAND='#cbb7a6',GRASS='#7a8353'
const COURT=[[-26.6,13.6],[-26.6,4],[-23,2.6],[-19.4,-5.4],[-24.6,-6.4],[-24.6,-10.2],[-17,-11.2],[-15.6,-12.4],[10,-12.4],[13,-8.6],[17,-8.6],[18.5,10.4],[21,13],[19.5,15.2],[13.7,15.4],[13.7,18.4],[6,20.4],[0,22.2],[-2.6,23],[-2.8,25.4],[-8,26.4],[-13.6,28],[-14.2,27],[-16.7,15]]
const YARDS=[[-45.5,30],[-48.2,26],[-50.6,21.5],[-50.4,14],[-62.4,15.6],[-63.6,20],[-68,26],[-75,31],[-80.5,36],[-77,42],[-72,50.6],[-60,46],[-46,40.6],[-45,37],[-39,33],[-30.6,31],[-32,18],[-36.5,20],[-36.4,27],[-40,28.6]]
const YARDN=[[-50.2,-4],[-50,-19],[-53,-22],[-61,-26],[-65,-20],[-68,-10],[-61,-2],[-56,-2]],GARDEN=[[31.4,4.4],[80.6,4.4],[84,-19],[30,-19.8]],LAWN=[[-8.4,62],[38.6,63.6],[40.4,20],[24,24.6],[8,29],[-7,36]]
/** The rock below the bulwark. */
const SCAR=[[-80,33],[-75,30.4],[-70,26.4],[-66,23.2],[-64,19.4],[-63.5,15.4]]
const PATHS=[[[-22,34.8],[-7,32],[10,27.6],[24,23.4],[36.6,19.6],[37,21],[24,24.9],[10,29.1],[-7,33.6],[-21.6,36.2]],[[36.4,20],[36.8,6],[38.2,6],[38,20.6]],[[-8.4,36],[-10,46],[-10.4,62],[-9.4,62],[-9,46],[-7.2,36]]],ROAD=[[-46,68.6],[-32,64.4],[-14,64],[6,65],[24,67],[36,70.6],[46,76],[51.6,84],[53.6,96],[54,112],[49.4,112],[49.4,97],[47,86],[42.6,79.6],[34,74.4],[22,70.6],[6,68.6],[-14,67.4],[-31,68],[-44,73]]
const TREES=[[48.5,-26,20,'spruce'],[27,34,3.4],[33.5,33.4,4],[26,42,4],[26,50,4.4],[34.6,50.4,3.6],[26,59.6,3.6],[33.8,59.4,3.8],[2,57,8],[-5,40,2],[4,39.4,2.4],[11,38,2.8],[98,1,16],[58,80,13],[-60,-33,28],[76,-45,11],[-88,-10,20],[-81,-13,17],[-78,-22,15],[-84,-24,18],[-77,-35,14],[-72,-42,12],[-95,24,13],[-93,8,8],[-98,14,10],[-94,18,9]]
const mix=(a,b,t)=>a+(b-a)*t
const grain=(a,b,s)=>{const i=Math.floor(a),j=Math.floor(b),e=v=>v*v*(3-2*v),t=e(a-i),v=e(b-j);return mix(mix(chance(i,j,s),chance(i+1,j,s),t),mix(chance(i,j+1,s),chance(i+1,j+1,s),t),v)}
/** A line moved d metres to its right side; lines run so that their right side is the outer one. */
const beside=(line,d,closed)=>line.map((p,i)=>{const n=line.length,a=line[closed?(i+n-1)%n:Math.max(0,i-1)],b=line[closed?(i+1)%n:Math.min(n-1,i+1)],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],e=w=>{const l=Math.hypot(...w);return l>1e-6&&[-w[1]/l,w[0]/l]},s=e(u)||e(v),t=e(v)||s,q=Math.max(.45,1+s[0]*t[0]+s[1]*t[1]);return [p[0]+(s[0]+t[0])/q*d,p[1]+(s[1]+t[1])/q*d]})
/** Points of a round tower from one bearing to another, falling bearings run with the outer side on the right; top: a height or a function of the bearing. */
const round=(x,z,r,from,to,top,n=Math.ceil(Math.abs(to-from)/360*Math.max(12,r*6.6)))=>Array.from({length:Math.abs(to-from)>=360?n:n+1},(_,i)=>{const b=from+(to-from)*i/n,t=b/57.2958;return [x+Math.sin(t)*r,z-Math.cos(t)*r,typeof top==='function'?top((b+720)%360):top]})
const on=(x,z,r,b)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r]

function more(k,ground,p,data){
  const B=builder(k,ground,{stone:PALE,trim:PALE,roof:'#8b8d8c',white:CORE,bar:'#3b3836'}),{u,item,P,loose,block,F,spot}=B,W=ruins(k,ground)
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>Math.hypot(x,z)>160)
  pave(data,COURT);pave(data,YARDS);pave(data,YARDN);pave(data,ROAD);for(const w of PATHS)pave(data,w)
  const stones=new Map(),put=(ink,q)=>{if(!stones.has(ink))stones.set(ink,[]);stones.get(ink).push(q)}
  /** Draws the stones collected so far. */
  const lay=()=>{for(const [ink,list] of stones)loose(ink,PLAIN,()=>{for(const [q,r] of list){k.quad(...r);for(let j=0;j<4;j++){const t=(j+1)%4;k.quad(q[j],q[t],r[t],r[j])}}});stones.clear()}
  /**
   * Hewn stones on one side of a wall along a line, between the foot and a broken top, that leave the openings free.
   * Openings [x, z, sill, wide, high, kind, back, deep, frame]; frame: 0 none, 1 arch stones or a dressed frame.
   */
  function coat(line,top,foot,{ops=[],inks=MIX,high=.5,wide=1.05,out=.065,reach=1.2,share=.74,closed}={}){
    const pts=closed?[...line,line[0]]:line,segs=[];let s=0
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.02)continue;segs.push({a,l,s,d:[(b[0]-a[0])/l,(b[1]-a[1])/l]});s+=l}
    if(!segs.length)return
    const seg=v=>{for(const g of segs)if(v<=g.s+g.l)return g;return segs.at(-1)},at=(v,o,y)=>{const g=seg(v),t=v-g.s;return [g.a[0]+g.d[0]*t-g.d[1]*o,y,g.a[1]+g.d[1]*t+g.d[0]*o]}
    const breaks=[0];for(let i=1;i<segs.length;i++)if(segs[i].d[0]*segs[i-1].d[0]+segs[i].d[1]*segs[i-1].d[1]<.9)breaks.push(segs[i].s);breaks.push(s)
    const cuts=[];for(const [x,z,y,w,h,kind='rect',,,rim=1] of ops){
      let best=reach,c;for(const g of segs){const t=Math.max(0,Math.min(g.l,(x-g.a[0])*g.d[0]+(z-g.a[1])*g.d[1])),e=Math.hypot(g.a[0]+g.d[0]*t-x,g.a[1]+g.d[1]*t-z);if(e<best){best=e;c=g.s+t}}
      if(c===undefined)continue
      const e=rim?.24:.02;cuts.push([c-w/2-e,c+w/2+e,y-(rim?.2:.02),y+h+(rim?.3:.05)])
      if(!rim)continue
      const o=out+.03,stone=(q,i)=>put(i%2?PALE:RED[2],[q.map(([a,b])=>at(c+a,.004,b)),q.map(([a,b])=>at(c+a,o,b))])
      if(kind==='rect'){for(const [i,q] of [[-w/2-.22,-w/2,y,y+h],[w/2,w/2+.22,y,y+h],[-w/2-.22,w/2+.22,y+h,y+h+.26],[-w/2-.22,w/2+.22,y-.18,y]].entries())stone([[q[0],q[2]],[q[1],q[2]],[q[1],q[3]],[q[0],q[3]]],i)}
      else{const l=outline(kind,w,h).slice(2),m=l.length,mid=y+(kind==='segment'?h-w*.75:h-w/2),far=l.map(([a,b])=>{const d=Math.hypot(a,y+b-mid);return [a*(d+.3)/d,mid+(y+b-mid)*(d+.3)/d]});for(let i=1;i<m;i++)stone([[l[i-1][0],y+l[i-1][1]],[far[i-1][0],far[i-1][1]],[far[i][0],far[i][1]],[l[i][0],y+l[i][1]]],i)
        const v=y+l[0][1];for(const q of [[-w/2-.22,-w/2],[w/2,w/2+.22]])for(let b=y,i=0;b<v-.05;b+=.5,i++)stone([[q[0],b],[q[1],b],[q[1],Math.min(v,b+.49)],[q[0],Math.min(v,b+.49)]],i)}
    }
    const X=v=>at(v,0,0),peak=Math.max(...Array.from({length:Math.ceil(s*2)+1},(_,i)=>{const q=at(Math.min(s,i/2),0,0);return top(q[0],q[2])})),low=v=>{const q=X(v);return typeof foot==='function'?foot(q[0],q[2]):foot},base=Math.min(...segs.map(g=>low(g.s)),low(s))
    for(let b=1;b<breaks.length;b++)for(let y=base,i=0;y<peak-.2;y+=high,i++){
      const full=y+high-.03,free=cuts.filter(c=>c[2]<full-.05&&c[3]>y+.05).sort((a,c)=>a[0]-c[0]);let v=breaks[b-1]
      for(const [e,next] of [...free.map(c=>[Math.min(c[0],breaks[b]),c[1]]),[breaks[b],breaks[b]]]){
        for(let q=v,j=0;q<e-.12;j++){let r=q+wide*(1+.5*chance(i+base,j+breaks[b],3));if(e-r<.35)r=e;const c=(q+r)/2,h=X(c),z=chance(q+base,y,1);const A=X(q+.03),E=X(r-.03),y1=Math.min(full,Math.min(top(A[0],A[2]),top(E[0],E[2]),top(h[0],h[2]))-.06);if(y1>y+.16&&y1>low(c)&&chance(q,y,9)*.5+.5<share){const g=grain(c/6+base,y/3.5,4)*.6+z*.42,ink=inks[Math.max(0,Math.min(inks.length-1,Math.floor((g+1)/2*inks.length)))],w=out*(1+.55*chance(q,y,7)),d=.05;put(ink,[[[q+.015,y],[r-.015,y],[r-.015,y1],[q+.015,y1]].map(([a,b])=>at(a,.004,b)),[[q+d,y+d],[r-d,y+d],[r-d,y1-d],[q+d,y1-d]].map(([a,b])=>at(a,w,b))])}q=r}
        v=Math.max(v,next)
      }
    }
  }
  /**
   * A ruined wall along [[x, z, top]] with its outer side on the right. foot: lower edge of the wall; base: where the hewn stones begin outside
   * and inside, false for a side nobody sees; ops: see coat.
   */
  function run(line,{thick=1,foot=-4,base=[foot,foot],ops=[],rag=.2,step=1,ink=CORE,closed,inks=MIX,...o}={}){
    line=line.filter((q,i)=>!i||Math.hypot(q[0]-line[i-1][0],q[1]-line[i-1][1])>.008)
    // Straight pieces become one face, and a wide opening gets one straight piece of a curved wall.
    let body=[];line.forEach((q,i)=>{const a=body.at(-1),b=line[(i+1)%line.length];if(!a||!closed&&i===line.length-1)return body.push(q);const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01||Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/l>.03)body.push(q)});if(body.length<line.length)step=Math.min(step,.45)
    for(const [x,z,,w,,,back] of ops){
      const n=nearest(body,x,z,closed),L=closed?[...body,body[0]]:body,a=L[n.at],b=L[n.at+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=(w/2+.3)*(back?1:1+thick*.18);if(l>2*e||L.length<9)continue
      const c=a.map((v,i)=>mix(v,b[i],n.t)),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],far=q=>(q[0]-x)*d[0]+(q[1]-z)*d[1],kept=body.filter(q=>Math.hypot(q[0]-x,q[1]-z)>e+.15),i=closed&&!kept.some(q=>far(q)>0)?kept.length:kept.findIndex(q=>Math.hypot(q[0]-x,q[1]-z)<e+4&&far(q)>0)
      kept.splice(i<0?kept.length:i,0,[c[0]-d[0]*e,c[1]-d[1]*e],[c[0]+d[0]*e,c[1]+d[1]*e]);body=kept
    }
    const out=body.map(q=>[q[0],q[1]]),inn=beside(out,-thick,closed),top=(x,z)=>{const n=nearest(line,x,z,closed),a=line[n.at],b=line[(n.at+1)%line.length];return mix(a[2],b[2],n.t)},broken=(x,z)=>top(x,z)+rag*(.65*chance(x,z)+.35*chance(z,x,3))
    u({ink,kind:RUBBLE},()=>{
      W.wall(closed?out:[...out,...[...inn].reverse()],top,{rag,step,foot,windows:ops,inner:closed?[inn]:[],cover:false})
      // The broken top, from the outer edge straight across to the inner one.
      const cut=(a,b)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>{const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);return [x,broken(x,z),z]})},t=(...v)=>k.tri(...v,v.map(q=>[q[0]*.9+q[2]*.5,q[2]*.9-q[0]*.5]))
      for(let i=0;i<out.length-(closed?0:1);i++){const j=(i+1)%out.length,A=cut(out[i],out[j]),C=cut(inn[i],inn[j]);let a=0,c=0;while(a<A.length-1||c<C.length-1){if(c===C.length-1||a<A.length-1&&(a+1)/(A.length-1)<=(c+1)/(C.length-1)+1e-6){t(A[a],A[a+1],C[c]);a++}else{t(A[a],C[c+1],C[c]);c++}}}
    })
    const back=ops.filter(w=>!w[6]);if(base[0]!==false)coat(out,broken,base[0],{ops,inks,closed,...o});if(base[1]!==false)coat([...inn].reverse(),broken,base[1],{ops:back,inks,closed,...o});lay()
  }
  const flags=(ring,y,ink=FLAG,kind=PAVING)=>u({ink,kind},()=>k.lid(ring,y)),grass=(ring,y,ink=GRASS)=>u({ink,kind:TURF},()=>k.lid(ring,y)),flat=l=>l.map(q=>[q[0],q[1]])
  /** Steps from a to b, wide metres broad, between two heights. */
  const stairs=(a,b,wide,y0,y1,foot=1)=>{const f=F(a,b),n=Math.max(2,Math.round(Math.abs(y1-y0)/.19));u({ink:'#a68d80',kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++)block(f,f.long*i/n,f.long*(i+1)/n+.02,Math.min(y0,y1)-foot,mix(y0,y1,(i+1)/n),wide/2,-wide/2)})}
  const rail=(line,h=1.05)=>loose('#55524f',PLAIN,()=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2)),q=t=>a.map((v,j)=>mix(v,b[j],t));for(const e of [h,h*.55])k.beam([a[0],a[2]+e,a[1]],[b[0],b[2]+e,b[1]],.05);for(let j=0;j<=n;j++){const [x,z,y]=q(j/n);k.cone(x,z,.03,.03,y-.1,y+h,5)}}})
  /** Beds of sandstone below a rim [[x, z, top, foot]] with the lower land on the right. */
  function cliff(rim,{every=1.1,rows=.8,lean=.05,seed=0,ink=ROCKS,rough=1}={}){
    const cols=[];let s=0;for(let i=1;i<rim.length;i++){const a=rim[i-1],b=rim[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every));for(let j=i>1?1:0;j<=n;j++)cols.push([...a.map((v,q)=>mix(v,b[q],j/n)),s+l*j/n]);s+=l}
    const peak=Math.max(...cols.map(c=>c[2])),m=Math.ceil((peak-Math.min(...cols.map(c=>c[3])))/rows),out=cols.map((c,i)=>{const a=cols[Math.max(0,i-1)],b=cols[Math.min(cols.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;return Array.from({length:m+1},(_,j)=>{const y=j===m?c[3]:Math.max(c[3],Math.min(c[2],peak-j*rows)),d=c[2]-y,bed=y/2.3+.4*grain(c[4]/9,0,seed),e=bed-Math.floor(bed),o=d>.01?.2+d*lean+rough*(.34*chance(Math.floor(bed),seed,2)*Math.min(1,d/1.5)-(e<.18?.3:0)+.7*grain(c[4]/3.4,y/5,seed+1)+.25*grain(c[4]/1.3,y/1.1,seed+2)):.05;return [c[0]+nx*o,y+(d>.01?.09*chance(i,j,seed):0),c[1]+nz*o]})})
    u({ink,kind:ROCK},()=>{for(let i=1;i<cols.length;i++)for(let j=0;j<m;j++){const [a,b,c,d]=[out[i-1][j+1],out[i][j+1],out[i][j],out[i-1][j]],t=v=>k.tri(...v,v.map(q=>[q[0]+q[2],q[1]]));if(a[1]<d[1]-.01){if(b[1]<c[1]-.01)k.quad(a,b,c,d);else t([a,b,d])}else if(b[1]<c[1]-.01)t([a,b,c])}})
  }
  /** A moulding along a line, from y to y + h. */
  const mould=(line,y,h=.22,out=.16,ink=PALE)=>loose(ink,PLAIN,()=>{for(let i=1;i<line.length;i++)block(F(line[i-1],line[i]),-.02,F(line[i-1],line[i]).long+.02,y,y+h,out,-.05)})
  /** A row of teeth on a wall between two places, from y0 to y1. */
  const teeth=(a,b,y0,y1,n,{thick=.6,gap=.36,inks=MIX}={})=>{for(let i=0;i<n;i++){const q=t=>[mix(a[0],b[0],(i+t)/n),mix(a[1],b[1],(i+t)/n)],h=y1+.3*chance(i,a[0]);run([[...q(gap/2),h],[...q(1-gap/2),h]],{thick,foot:y0-.4,base:[y0,y0],rag:.12,high:.42,wide:.7,inks,share:1})}}

  item(['Western Bulwark','Westbollwerk'],['The strongest tower of the fortress guards the side of the mountain. It is about 22 metres across, with walls up to 7 metres thick, and dates from about 1550. French troops blew up its vault around 1690; one tall shard still stands.','Der stärkste Turm der Festung deckt die Bergseite. Er misst rund 22 Meter im Durchmesser, hat bis zu 7 Meter dicke Mauern und entstand um 1550. Französische Truppen sprengten um 1690 seine Kuppel; ein hohes Stück der Mauer steht noch.'],()=>{
    const X=-77.6,Z=7.9,top=b=>b>318||b<18?23.5+1.5*chance(b,1):b>250?27.2:28.3,ring=round(X,Z,9.6,360,0,top),hole=(b,y,w,h,kind='rect',back='dark')=>[...on(X,Z,9.6,b),y,w,h,kind,back,1.4]
    run(ring,{closed:true,thick:.9,foot:7,base:[(x,z)=>ground(x,z)-.6,false],rag:.35,ops:[hole(205,20,1.6,.9),hole(235,24.2,.9,.9),hole(262,24.6,2,2.4,'segment'),hole(172,17,1.4,.8)],inks:[...RED,...OLD]})
    flags(round(X,Z,8.75,360,18,28).map(q=>[q[0],q[1]]).concat([on(X,Z,5,12),on(X,Z,4.4,340),on(X,Z,7,322)]),27.9,'#8d7566',COBBLE);u({ink:DARKER,kind:RUBBLE},()=>k.lid([on(X,Z,9.3,318),on(X,Z,9.3,340),on(X,Z,9.3,0),on(X,Z,9.3,18),on(X,Z,5,12),on(X,Z,4.4,340),on(X,Z,7,322)].reverse(),22.4))
    // The piece of the upper storey that still stands, with the stump of a spiral stair behind it.
    const S=b=>b>124?29.5:b>112?31.6:b>30?33.4+(b>76?.6:0):b>22?31:28.6,shard=round(X,Z,9.55,132,14,S);run(shard,{thick:3.6,foot:20,base:[21,27.9],rag:.5,step:.8,ops:[[72,28,.95,1.5],[101,26.3,1,2.3,'segment'],[72,23.2,1,1.4],[101,23.4,.9,1.1],[86,21.1,1.1,.6],[48,25,1,1.5]].map(([b,y,w,h,kind='rect'])=>[...on(X,Z,9.55,b),y,w,h,kind,'dark',1.2]),inks:RED})
    const r=round(-72.6,7.6,1.9,360,0,30.6,16);run(r,{closed:true,thick:.5,foot:26,base:[27.9,29],rag:.3});rail([[-85.4,8.4,27.9],[-83.8,13.8,27.9],[-79,16,27.9],[-74.6,15.4,27.9]]);rail([[-83.4,1.4,27.9],[-81.4,3.4,27.9],[-76,3.4,27.9]])
    B.flags(-74,10,31,8,['#f3f1ea','#b3282d'],250,2,1.2)
    // The round terrace in front of it.
    const low=[...round(-69.6,5.4,6.5,196,-22,21)];run(low,{thick:.55,foot:(x,z)=>ground(x,z)-3,base:[(x,z)=>ground(x,z)-.5,20],rag:.08,ops:[[...on(-69.6,5.4,6.5,150),15.4,.55,.7,'rect','dark'],[...on(-69.6,5.4,6.5,55),14.6,.55,.7,'rect','dark']]});mould(flat(low),19.3,.3,.18);flags([...round(-69.6,5.4,6.1,196,-22,0).map(q=>[q[0],q[1]]),[-73,-.4],[-73,8]],20)
  })

  item(['Great Communication','Große Kommunikation'],['The building of about 1550 joins the bulwark to the castle over the former ditch. A gate leads through it into the northern yard; on its roof runs the way to the tower.','Der Bau von etwa 1550 verbindet das Bollwerk über den alten Halsgraben hinweg mit der Burg. Ein Tor führt durch ihn in den nördlichen Hof, über sein Dach läuft der Weg zum Turm.'],()=>{
    const a=[-63.4,15.7],b=[-50.1,13.9],f=F(a,b),o=(px,y0,y1,w,kind='round',h)=>{const s=(px-130)/300*f.long;return [...f.at(s),-3+(605-y1)/26,w,h||(y1-y0)/26,kind,'dark',.8]}
    run([[...a,8.5],[...b,8.7]],{thick:.9,foot:-6,base:[-3.4,8.2],rag:.12,inks:[...RED,OLD[0]],ops:[[...f.at(9.9),-3.1,2.7,3.5,'round','dark',5],o(289,507,541,.95),o(218,466,491,.7),o(380,476,502,.7),o(410,476,502,.7),o(289,392,430,1),o(289,365,384,.95),o(378,362,427,1,'segment'),o(413,362,427,1,'segment'),o(175,390,405,.6,'rect')]});mould([a,b],2.75,.2,.14)
    flags([[-63.2,15.2],[-50.4,13.4],[-50.4,4.6],[-57,5.4],[-62.4,8.4]],8.25,'#9c7f6f',COBBLE);u({ink:DARKER,kind:PLAIN},()=>k.solid([[-60.8,10.4],[-59.2,10.2],[-59.4,8.6],[-61,8.8]],8,8.6))
    const s=[[-63.8,9.2,20.7],[-61.6,7.8,20.6],[-58.6,5.9,20.1],[-54.4,4.6,20],[-50.2,4.2,20.6]],n=[[-49.8,-3.7,20.6],[-55,-1.7,20.1],[-60,-.2,20.2],[-63.6,.4,20.5]],g=F(n[0],n[2])
    run(s,{thick:.6,foot:6,base:[8.2,19],rag:.12,ops:[[-59.6,6.5,16.6,.7,.8],[-52.2,4.4,16.8,.7,.8],[-54.8,4.7,12.2,.7,.8]].map(q=>[...q,'rect','dark'])});run(n,{thick:.6,foot:-6,base:[-3.5,19],rag:.12,ops:[[...g.at(2.4),-3.2,2.7,3.5,'round','dark',5],[...g.at(6.4),6,.9,1.5,'round','dark'],[...g.at(3),8.4,.9,1.5,'round','dark'],[...g.at(6.6),13.4,.7,.8,'rect','dark'],[...g.at(2.4),14,.7,.8,'rect','dark']]});flags([...flat(s),...flat(n),[-63.9,4]].map(q=>q),19)
    // Red sandstone below the bulwark.
    const rim=beside(SCAR,-2.6).map(q=>[...q,ground(...q)+.05]),edge=SCAR.map((q,i)=>[...q,rim[i][2]-.35,-5]);cliff(edge,{seed:5,ink:'#b98f7d',lean:.03,every:.9});u({ink:'#a08570',kind:ROCK},()=>{for(let i=1;i<rim.length;i++){const p=q=>[q[0],q[2],q[1]];k.quad(p(rim[i-1]),p(edge[i-1]),p(edge[i]),p(rim[i]))}})
  })

  item(['Upper castle','Oberburg'],['The oldest part stands on the highest rock. Its western wall and the cellars, whose vaults rest on ribs, lie beside the ditch; of the houses only walls with empty windows remain.','Der älteste Teil steht auf dem höchsten Felsen. Seine Westmauer und die Keller mit ihren Rippengewölben liegen am Halsgraben; von den Wohnbauten blieben nur Mauern mit leeren Fenstern.'],()=>{
    teeth([-49.55,-20.2],[-49.35,-4],17.3,19.1,7,{thick:.85});const wall=[[-49.6,-20.4,17.3],[-49.4,-4,17.3],[-49.6,-3.8,20.4],[-50.2,-3.4,20.7],[-50.3,4.8,20],[-49.9,12.8,18.6],[-49.8,13.6,14.4]]
    run(wall,{thick:.95,foot:-6,base:[(x,z)=>z>4.4&&z<14?8:-3.5,(x,z)=>z<-1.3?15.6:13],rag:.18,ops:[[-49.5,-17,12.6,.8,1.1],[-49.5,-11,11.8,.8,1.1],[-49.5,-7,4.6,.6,.8],[-49.5,-15,3.4,.6,.8],[-50,8.6,14.8,.9,1.6,'segment']].map(q=>q.length>5?[...q,'dark']:[...q,'rect','dark'])})
    // Walk behind the wall, over the cellars.
    flags([[-48.8,-20.6],[-48.7,-3.4],[-45.3,-3.4],[-45.3,-20.6]],15.8);flags([[-45.6,-19.6],[-45.6,-4.5],[-36.9,-4.5],[-36.9,-11],[-39,-11.4],[-39,-19.6]],10.2);flags([[-37.4,-11.4],[-37.4,-4.5],[-30.3,-4.5],[-30.3,-11.4]],10.5);u({ink:FLAG,kind:RUBBLE},()=>k.solid([[-45.4,-19.4],[-45.4,-4.6],[-42.4,-4.6],[-42.4,-19.4]],9,11.9))
    run([[-45.3,-4.7,15.95],[-45.3,-19.4,15.95]],{thick:.5,foot:9,base:[12,false],rag:.05,ops:[[-45.3,-8.2,11.95,1.9,2.6,'round','dark',.45],[-45.3,-11.6,11.95,1.9,2.6,'round','dark',.45]]});run([[-45.3,-19.4,17],[-39.2,-19.4,17]],{thick:.8,foot:9,base:[10.2,16],rag:.15})
    run([[-39.2,-19.6,16.6],[-39.2,-15,14.6],[-39.2,-11,15.4]],{thick:1.6,foot:9,base:[10.2,15],rag:.25});run([[-39.2,-11,15.4],[-33,-10.9,16.6],[-32,-10.9,16],[-30.4,-10.9,11.6]],{thick:1.1,foot:4,base:[10.5,5.5],rag:.3,ops:[[-35.4,-11,12.2,.9,1.5]]});run([[-30.2,-4.4,11.6],[-30.2,-11.6,11.4]],{thick:.7,foot:4,base:[5.6,10.5],rag:.12})
    run([[-30.2,-4.6,15.9],[-45.4,-4.6,15.9]],{thick:.8,foot:9,base:[10.3,false],rag:.1,ops:[[-34,-4.6,10.6,1.7,2.4,'round','dark',.7],[-40.4,-4.6,10.3,1.7,2.5,'round','dark',.7]]});run([[-46,-1.2,16],[-38,-1,15.9],[-30.2,-.8,15.9]],{thick:.8,foot:12,base:[13.1,false],rag:.1});grass([[-46.2,-1.6],[-30.4,-1.2],[-30.4,-5],[-46.2,-5]],16.14)
    const eye=round(-47.4,-1.2,1.55,360,0,16.6,14);run(eye,{closed:true,thick:.4,foot:12,base:[15.8,16],rag:.05,share:1});flags([[-49,-4],[-49,4.6],[-46,4.6],[-46,-4]],15.75);run([[-49.4,4.8,15.9],[-45.9,4.8,15.9],[-45.9,-1,15.9]],{thick:.6,foot:12,base:[13,false],rag:.08})
    // Upper terrace and the foundations on it.
    grass([[-49,4.6],[-49,13.2],[-41,13.2],[-37.6,16.4],[-34.4,17.2],[-26.6,14],[-26.6,4],[-30.2,-1],[-46,-1.4],[-46,4.6]],13.05);run([[-49,13.6,13.9],[-41,13.4,13.9],[-37.8,16.6,13.6],[-34.2,17.4,13.6]],{thick:.8,foot:5,base:[8,false],rag:.2})
    run([[-46.6,2.6,13.9],[-41,2.2,13.8],[-37,3.6,14]],{thick:1,foot:12.4,base:[13,13],rag:.15});run([[-47,10,14.2],[-41.4,9.4,13.9],[-37.6,10.6,14.1]],{thick:1,foot:12.4,base:[13,13],rag:.15});run([[-37.4,5,13.9],[-37.6,10,14]],{thick:.8,foot:12.4,base:[13,13],rag:.1})
    // The tall wall with two rows of windows, and its stair turret.
    run([[-33.6,4.4,19.6],[-33.5,4.8,20.3],[-33.8,10.6,20.5]],{thick:.95,foot:12,base:[13,13],rag:.22,ops:[[-33.6,6.3,18,.95,1.6,'segment'],[-33.7,9.2,18,.95,1.6,'segment'],[-33.7,7.8,13.6,1,1.7,'segment'],[-33.8,9.6,14.6,.6,.95,'segment']]});const t=round(-33.2,12.2,1.95,360,0,b=>b>20&&b<150?20+1.2*chance(b,2):21.7,18);run(t,{closed:true,thick:.45,foot:11,base:[12.8,18],rag:.25,ops:[[...on(-33.2,12.2,1.95,100),13.1,.8,1.9,'rect','dark'],[...on(-33.2,12.2,1.95,200),17.4,.4,.9,'rect','dark']]})
    // The wall towards the hall, falling to the stair tower in the court.
    run([[-34.4,17.2,15.4],[-31,15.6,16],[-27.4,14.5,17.2],[-23,13.6,17.2],[-20.6,13.1,16.2],[-19.4,12.8,14]],{thick:1.3,foot:4,base:[7.2,(x,z)=>x<-26.6?13:9],rag:.4,ops:[[-29.4,15,13.6,1,1.9,'segment'],[-24.6,13.9,13,1.05,2.2,'segment'],[-22,13.4,10,.8,1.4,'segment','dark'],[-26.8,14.4,9.2,.7,1,'rect','dark']]})
  })

  item(['Rock and stairs above the court','Fels und Treppe über dem Hof'],['The rock of the upper castle was cut upright and faced with stone towards the court.','Der Fels der Oberburg wurde zum Hof hin senkrecht behauen und mit Steinen verkleidet.'],()=>{
    const rim=[[-26.6,14.6,13,-2],[-26.6,9,12.9,-2],[-26.8,4,12.8,-2],[-23.4,2.4,10.2,-2],[-21,-.6,9.6,-2],[-19.4,-4.4,9,-2],[-19.9,-6.6,8.8,-2],[-24,-6.9,12.4,-2],[-30.4,-7,13.4,3]]
    cliff(rim,{seed:12,ink:GREYROCK,lean:.012,rough:.3,rows:.62,every:.85});grass([[-26.7,4],[-23.4,2.4],[-21,-.6],[-19.4,-4.4],[-19.9,-6.6],[-24,-6.9],[-30.3,-7],[-30.3,-1]],(x,z)=>{const q=rim.reduce((b,c)=>{const d=Math.hypot(c[0]-x,c[1]-z);return d<b[0]?[d,c[2]]:b},[1.2,13.1]);return q[1]})
    stairs([-20.9,-3.6],[-25.6,-3],1.8,9.2,12.6,1);run([[-22,-.2,10.4],[-24.6,2,11.4]],{thick:.5,foot:8,base:[9.6,10],rag:.2});rail([[-20.2,-6,9],[-19.8,-4.4,9],[-21.4,-.6,9.7]]);rail([[-26.9,4.4,13.05],[-26.9,13.4,13.05]])
    run([[-29.8,-3.4,16.6],[-29.4,-3.6,16.4],[-26.6,-4.6,14.6]],{thick:.9,foot:11,base:[12.6,12.6],rag:.5})
  })

  item(['Prison tower','Gefängnisturm'],['The smallest of the three gun towers at the corners has three storeys. Its lowest one served as a dungeon.','Der kleinste der Geschütztürme an den Ecken hat drei Geschosse. Das unterste diente als Verlies.'],()=>{
    const r=[[-36,-25.8,16.6],[-41.8,-26.3,16.4],...round(-47.1,-25.4,5.5,74,-146,16.3)],o=(b,y,w=1.2,h=.75)=>[...on(-47.1,-25.4,5.5,b),y,w,h,'rect','dark'];run(r,{thick:.7,foot:-10,base:[(x,z)=>ground(x,z)-.4,15.8],rag:.12,ops:[o(20,8.6),o(-40,8.8),o(-95,8.4),o(0,2,.9,.6),o(-60,2.4,.9,.6),[-39,-26,12.4,.9,1.4,'rect','dark'],[-39,-26,6,.8,1,'rect','dark']]});flags([...flat(r),[-49.4,-20.5],[-45.3,-20.2],[-39.2,-20.2],[-36.8,-19.4]].map(q=>q),15.8)
    const e=[[-36,-11.6,14.4],[-36,-12.8,16.2],[-36,-18,16.4],[-36,-19.6,17],[-36,-23.6,17.1],[-36,-23.9,18.6],[-36,-25.8,18.4]];run(e,{thick:1,foot:3,base:[5.4,15.4],rag:.25,ops:[[-36,-22.2,12.4,.95,1.4,'rect','dark'],[-36,-24.9,16.9,.9,1.1,'segment'],[-36,-17,7,.7,.8,'rect','dark']]});flags([[-37,-19.6],[-37,-12.6],[-39.4,-12.6],[-39.4,-19.6]].reverse(),14.9,'#9c8b7f',COBBLE)
    run([[-42.4,-22.6,16.8],[-38.4,-23.6,16.9]],{thick:.6,foot:15,base:[15.8,15.8],rag:.15});stairs([-42.6,-21.6],[-38.4,-22.4],1.2,15.8,14.2,.2)
  })

  item(['Northern terrace','Nordterrasse'],['Flagstones cover the terrace over the vaulted cellars. A ramp and a gate lead down to the court.','Steinplatten bedecken die Terrasse über den Gewölbekellern. Eine Rampe und ein Tor führen hinab in den Hof.'],()=>{
    const n=[[-15.7,-23.8,8],[-16.6,-23.8,6.2],[-21.6,-24.2,6.4],[-21.7,-25,6.2],[-36,-25.8,6.5]];teeth([-16.6,-23.8],[-21.6,-24.2],6.1,6.6,3,{inks:OLD});teeth([-21.7,-25],[-36,-25.8],6.1,6.6,8,{inks:OLD});run(n.map((q,i)=>i?[q[0],q[1],6.1]:q),{thick:.65,foot:-10,base:[(x,z)=>ground(x,z)-.4,5.4],rag:.1,inks:OLD,ops:[[-25,-25.2,1.6,1,.6],[-32,-25.6,1.4,1,.6],[-19,-24,1.8,1,.6]].map(q=>[...q,'rect','dark'])})
    flags([[-36.2,-25.4],[-36.2,-11.4],[-30.4,-11],[-24.8,-10.4],[-17,-11.5],[-15.9,-12.6],[-15.9,-23.6],[-21.4,-24]],5.45);flags([[-30.4,-11.2],[-30.4,-6.6],[-24.8,-6.6],[-24.8,-10.6]],5.6)
    run([[-24.6,-6.2,6.4],[-24.6,-10.4,6.3],[-17,-11.4,6.2],[-15.7,-12.6,7]],{thick:.8,foot:-3,base:[.2,5.5],rag:.25,inks:OLD,ops:[[-24.6,-8.2,.55,2.3,3.2,'round','dark',2],[-21.6,-10.8,.7,1,1.9,'round','dark',.7]]})
  })

  item(['Stables','Marstall'],['Only the outer walls of the stables stand, with both gables. The fronts were cut down to the sills of the upper windows.','Vom Marstall stehen nur die Außenmauern mit beiden Giebeln. Die Hofseite ist bis zu den Brüstungen der oberen Fenster abgetragen.'],()=>{
    const s=[],y0=5.7;for(const [a,b,h] of [[-16.2,-15,7.9],[-12.4,-11.9,6.6],[-10.3,-9,7.9],[-7.1,-6.2,7.9],[-3.4,-2.5,7],[-.6,1.7,6.8],[2.4,3,6],[5.3,6.6,6.9],[8,10.1,7.4]])s.push([a-.02,-12.5,y0],[a,-12.5,h],[b,-12.5,h],[b+.02,-12.5,y0])
    run(s.slice(1,-1),{thick:1,foot:-2,base:[.6,.5],rag:.12,inks:RED,ops:[[-11.7,2,2.1,1.35],[-7.6,2,2,1.35],[-3.3,2.1,1.5,1.3],[4.3,2.1,1.6,1.35],[7.3,2.1,1.35,1.3]].map(([x,...q])=>[x,-12.5,...q,'segment']).concat([[.75,-12.5,.75,1.7,2.7,'round']])})
    run([[10.1,-21.6,8],[-15.8,-22,8]],{thick:1.9,foot:-11,base:[(x,z)=>ground(x,z)-.4,.5],rag:.12,inks:OLD,ops:[4.2,-.6,-5,-11.4,-13.2].map(x=>[x,-21.7,5.7,1.05,1.1,'segment'])});run([[10.4,-23.2,-4.6],[-16,-23.7,-4.6]],{thick:1.6,foot:-11,base:[(x,z)=>ground(x,z)-.4,false],rag:.05,inks:OLD})
    grass([[-15.6,-21.8],[-15.6,-20.3],[9.2,-19.9],[9.2,-21.4]],8.16,'#8b8a5a')
    run([[-16.7,-21.9,8.2],[-16.7,-19.9,9.6],[-16.7,-18.1,12.7],[-16.7,-17,12.9],[-16.7,-15,11.4],[-16.7,-12.4,8]],{thick:1,foot:-1,base:[5.5,.5],rag:.25,inks:RED,ops:[[-16.7,-16.9,8.3,1.9,2.9,'segment'],[-16.7,-16.7,5.5,1.05,1.7,'rect'],[-16.7,-19.4,7,.5,.7,'rect','dark']]});loose(PALE,PLAIN,()=>{const f=F([-16.7,-16],[-16.7,-18]);block(f,.8,1,8.3,11,.4,-.0,.4)})
    run([[10.2,-12.4,7.3],[10.2,-15,8],[10.2,-17.2,11.4],[10.2,-19.4,9.8],[10.2,-21.8,8]],{thick:.95,foot:-2,base:[.6,.5],rag:.2,inks:RED,ops:[[10.2,-15.4,8,.8,.95,'rect'],[10.2,-18.6,5.2,1.05,2,'segment'],[10.2,-18.2,.6,1.5,2.6,'round'],[10.2,-14.4,.6,1.2,2.2,'segment']]});flags([[-15.8,-20],[-15.8,-13.4],[9.3,-13.4],[9.3,-20]],.45,'#9d9a78',COBBLE)
  })

  item(['Ball Tower','Kugelturm'],['The round gun tower at the north-east corner takes its name from the stone cannonballs set into its walls. It is about 18 metres across and commands the valley of the Isenach.','Der runde Geschützturm an der Nordostecke hat seinen Namen von den steinernen Kugeln in seinen Mauern. Er misst rund 18 Meter im Durchmesser und beherrscht das Tal der Isenach.'],()=>{
    const X=19.6,Z=-20.4,R=9.75,o=(b,y,w,h,kind='segment',back)=>[...on(X,Z,R,b),y,w,h,kind,...back?[back,1.6]:[undefined]]
    run(round(X,Z,R,206,-86,b=>b>150?4.6:4.9),{thick:3.3,foot:-15,base:[(x,z)=>Math.max(ground(x,z)-.5,-13),.6],rag:.14,inks:RED,ops:[o(102,2.1,1.9,1.2),o(22,2,1.8,1.2),o(-28,2,1.8,1.2),o(148,1.6,.8,.9,'rect','dark'),o(136,-2.4,1.9,1.2,'rect','dark'),o(92,-2.4,1.7,.4,'rect','dark'),o(50,-2.4,1.8,1.1,'rect','dark'),o(8,-2.4,1.8,1.1,'rect','dark'),o(-34,-2.6,1.8,1.1,'rect','dark'),o(77,-7.6,.4,1,'rect','dark'),o(30,-8,.4,1,'rect','dark'),o(-10,-8,.4,1,'rect','dark')]})
    flags([...round(X,Z,6.6,206,-86,0).map(q=>[q[0],q[1]]),[10,-19],[10,-13.4],[13,-12]],.62,SAND,COBBLE);u({ink:'#6a625a',kind:RUBBLE},()=>k.solid(B.arc(19.4,-21.6,.75,0,360,12).reverse(),.5,.95))
    loose('#9c8a80',PLAIN,()=>{for(const [b,y] of [[96,3.4],[70,2.7],[128,1.2],[143,0],[80,-.9],[104,-1],[112,-.3],[88,-2.9],[99,-3.4],[134,-3.2],[120,2.8],[60,1.2],[40,.4],[15,-.6],[-5,1.4],[-40,.4],[150,-1.6],[30,-3.8]]){const q=on(X,Z,R+.03,b);k.cone(...q,.24,.08,y,y+.22,8);k.cone(...q,.08,.24,y-.22,y,8)}})
    // The stump of a spiral stair in the angle to the guest house, with its two arched doors.
    const t=round(15.4,-10.9,2.1,360,0,b=>b>150&&b<215?8.4:b>215&&b<330?4.4:b<60?3.4:6,18);run(t,{closed:true,thick:.5,foot:-1,base:[.8,.9],rag:.4,ops:[[...on(15.4,-10.9,2.1,262),1,1.1,2.1,'round','dark'],[...on(15.4,-10.9,2.1,318),1,.9,1.9,'round','dark']]});run([[14.8,-8.8,5.4],[16.2,-8.8,8.4],[17,-8.8,11],[17.9,-8.8,11.2],[18.9,-8.8,8.8],[21.2,-8.8,5.2]],{thick:.85,foot:-1,base:[1,1],rag:.3,ops:[[19.4,-8.8,4.2,1.3,2.2,'round']]})
  })

  item(['Guest house and south-east corner','Gästehaus und Südostecke'],['A wide terrace covers what is left of the guest house. A gable with an arched door stands alone over the rounded corner.','Eine breite Terrasse bedeckt die Reste des Gästehauses. Über der gerundeten Ecke ragt ein einzelner Giebel mit einer Bogentür auf.'],()=>{
    run([[17,-8.8,4.4],[17.8,-2,4.3],[18.5,10.4,4.2]],{thick:.7,foot:-2,base:[.8,false],rag:.12,inks:OLD});run([[18.4,11,4.4],[22.4,11,4.4]],{thick:.5,foot:0,base:[1,4],rag:.15});run([[22.4,13.6,4.6],[18.8,13.6,4.4]],{thick:.5,foot:0,base:[1,4],rag:.15});stairs([18.4,12.2],[22,12.2],1.5,1.2,4.1,.5)
    flags([[17.4,-8.6],[18.2,-2],[18.8,10.6],[23,10.6],[23,6.8],[21,6],[20.8,-8.8]],4.15,'#a39a80',COBBLE);flags([[18.9,13.8],[19.4,15.4],[13.9,15.7],[13.9,19.6],[17,20.4],[20,19.6],[22.4,17],[22.9,11],[21.9,11],[21.9,13.8]],4.05,'#a39a80',COBBLE);rail([[17.3,-7.6,4.15],[18.1,-2,4.15],[18.8,10.2,4.15]])
    // Outer front over the garden: the corner, broken walls of the upper storey and the door to the terrace.
    run([[17,21.2,4.2],[20,20.3,4.6],[22.3,18.8,5],[23.6,16.6,8],[23.7,15.4,5.6],[23.5,10.8,4.7],[24.5,10,6.8],[24.7,8.2,6.6],[24.5,6.6,5.2],[22.3,6.2,5.4],[21.9,5,6.8],[21.8,3,6.5],[21.6,1.6,4.7],[21.55,-1,5.2],[21.5,-2.4,4.5],[21.3,-7,4.5],[21.2,-8,6.3],[21.2,-11.4,5]],{thick:.9,foot:(x,z)=>z>6?-16:-8,base:[(x,z)=>z>6.4?ground(x,z)-.4:-5.6,4.1],rag:.3,inks:[...OLD,RED[1],RED[3]],ops:[[21.3,-5.8,-4.7,1.35,2.3,'rect','dark'],[21.6,-1.6,-3.4,1.5,.55,'rect','dark'],[23.6,13,-4.2,1.2,.6,'rect','dark']]})
    run([[16.3,17.2,4.6],[16.9,17.2,10.6],[17.6,17.2,12.6],[18.6,17.2,13.1],[20,17.2,12.9],[21,17.2,11.7],[22.2,17.2,10.2],[23.4,17.2,8.2]],{thick:.9,foot:3,base:[4.1,4.1],rag:.25,inks:RED,ops:[[21,17.2,4.1,2,2.6,'round'],[18.8,17.2,7.8,.35,.4,'rect',undefined,.6,0]]})
    // A low wall in front, with four steps.
    run([[11.4,-8.6,1.1],[11.9,-1,1.05],[12.1,1.4,1.05]],{thick:.6,foot:-2,base:[.1,false],rag:.08});run([[12.3,3.2,1.05],[13,9,1],[13.7,15.4,1.05]],{thick:.6,foot:-2,base:[-.6,false],rag:.08});stairs([11.6,2.3],[12.8,2.3],1.6,0,.95,.6);flags([[12,-8.6],[12.6,2],[14.1,15.3],[19.4,15.2],[18.9,13.6],[18.9,11],[17,-8.6]],.98,SAND,COBBLE);rail([[12.1,-8.2,1],[12.6,1.2,1]]);rail([[12.8,3.4,1],[14,14.8,1]])
  })

  item(['Southern ring wall','Südliche Ringmauer'],['The southern ring wall drops 17 metres to the pleasure garden. The walk behind it is up to 4 metres wide.','Die südliche Ringmauer fällt 17 Meter tief zum Lustgarten ab. Der Gang dahinter ist bis zu 4 Meter breit.'],()=>{
    run([[-13.4,31.1,3.6],[-6,28.7,3.6],[2,26.1,3.8],[10,23.6,3.9],[17,21.2,4.2]],{thick:.8,foot:-18,base:[(x,z)=>ground(x,z)-.4,3],rag:.14,ops:[[-4,28,-6,.4,1],[6,24.8,-6,.4,1],[13,22.5,-6,.4,1]].map(q=>[...q,'rect','dark'])})
    run([[19.4,15.4,4.3],[13.7,15.4,4.2],[13.7,18.6,3.6],[6,20.5,3.2],[0,22.3,3.2],[-2.6,23,3.2],[-2.8,25.4,3],[-8,26.5,2.8],[-13.6,28,2.8]],{thick:.6,foot:-3,base:[-1.4,false],rag:.12,inks:OLD,ops:[[8,20,-.9,1.1,1.9,'round','dark']]});grass([[-13.6,28.2],[-13.5,30.8],[-6,28.4],[2,25.8],[10,23.3],[16.8,21],[16.8,18],[13.9,18.8],[6,20.8],[0,22.6],[-2.3,23.3],[-2.5,25.7],[-8,26.8]],3.05,'#8d8f63')
  })

  item(['Stair tower and hall','Treppenturm und Saalbau'],['The hall over the vaulted entrance was built about 1550 to plans by Caspar Weitz, the city architect of Frankfurt. Its eight-sided stair tower bears string courses and light fields of plaster.','Der Saalbau über der gewölbten Einfahrt entstand um 1550 nach Plänen des Frankfurter Stadtbaumeisters Caspar Weitz. Seinen achteckigen Treppenturm gliedern Gesimse und helle Putzfelder.'],()=>{
    const h=[[-32.2,17.8],[-30.6,26],[-28.4,35.4],[-13.4,31.1],[-14.2,27.4],[-16.9,14.9]],pts=[0,1,2,3,5].map(i=>[...h[i],7.5]),f=F(h[5],h[4]),e=F(h[3],h[5])
    for(const [a,b,n] of [[0,1,4],[1,2,4],[2,3,6],[3,5,8]])teeth(h[a],h[b],7.5,8.3,n);const z=q=>e.at(e.long*(31.1-q)/16.2);run(pts,{thick:.8,foot:(x,z)=>x>-29&&z>28?-16:-6,base:[(x,z)=>x>-14.6&&z>30.6||x>-29&&z>29&&z>30.6-(x+13.4)*.29?ground(x,z)-.4:-2.4,7.2],rag:.1,inks:MIX,ops:[[...z(23.4),-1.05,2.7,3.2,'segment','dark',4],[...z(25.2),2.9,1.1,.6,'rect','dark'],[...z(18.4),-.9,1.45,2.5,'segment','door',.3],[...z(18.2),2.7,1,1.2,'segment','dark'],[...z(16.1),.6,.85,1.6,'segment','dark'],[-31.4,22,-2,2.7,3.3,'round','dark',4],[-31,24.6,3,.8,1,'rect','dark'],[-24,34.1,1,1,1.4,'segment','dark'],[-18,32.4,1,1,1.4,'segment','dark'],[-21,33.3,-5,1.4,.6,'rect','dark']]})
    flags(h.map(q=>q),7.15,'#8f918f',PAVING);loose('#7b7d7c',PLAIN,()=>{const g=F(h[2],h[3]);for(let i=1;i<9;i++)k.beam([mix(-28.9,-14.8,i/9),7.2,mix(34.6,30.8,i/9)],[mix(-31.2,-17.4,i/9),7.2,mix(18.4,15.4,i/9)],.06,.05)})
    // Eight sides: rough courses at the foot, then dressed corners around fields of plaster.
    const c=[-18,12],R=2.35,ring=Array.from({length:8},(_,i)=>on(...c,R,202.5-i*45)),foot=-1.4;u({ink:FIELD,kind:PLAIN},()=>k.solid(ring,foot,11));run(ring.map(q=>[...q,.5]),{closed:true,thick:.4,foot:-3,base:[-1.2,false],rag:.05,out:.16,share:1})
    const wide=B.grow(ring,.16);mould([...wide,wide[0]],.42,.3,.12);mould([...ring,ring[0]],5.7,.28,.2);mould([...ring,ring[0]],10.5,.32,.22);run(ring.map((q,i)=>[...q,11.7+.4*chance(i,3)]),{closed:true,thick:.45,foot:10.8,base:[10.85,10.9],rag:.25})
    ring.forEach((a,i)=>{const g=F(a,ring[(i+1)%8]),L=g.long,face=202.5-i*45-22.5,lit={135:[1.8,8.7],90:[3.3,6.4],45:[8,2.6],0:[4.4]}[Math.round((face+360)%360)]||[];for(let y=.75,j=0;y<10.4;y+=.52,j++){if(y>5.4&&y<5.9)continue;for(const s of [0,1]){const w=(j+s)%2?.62:.38;loose(RED[(i+j+s)%3],PLAIN,()=>block(g,s?L-w:0,s?L:w,y,y+.5,.05,0))}}
      for(const y of lit){loose('#33291f',PLAIN,()=>block(g,L/2-.32,L/2+.32,y,y+.95,.02,0));loose(PALE,PLAIN,()=>{block(g,L/2-.5,L/2-.32,y-.16,y+1.13,.1,0);block(g,L/2+.32,L/2+.5,y-.16,y+1.13,.1,0);block(g,L/2-.32,L/2+.32,y+.95,y+1.13,.1,0);block(g,L/2-.32,L/2+.32,y-.16,y,.1,0)})}
      if(Math.round((face+360)%360)===45){loose('#3f6a55',PLAIN,()=>block(g,L/2-.45,L/2+.45,-.8,1.75,.36,0));loose(PALE,PLAIN,()=>{block(g,L/2-.68,L/2-.45,-.8,2,.42,0);block(g,L/2+.45,L/2+.68,-.8,2,.42,0);block(g,L/2-.45,L/2+.45,1.75,2,.42,0)})}})
  })

  item(['Gate Rondel and smithy','Torrondell und Schmiede'],['The rondel beside the main gate is about 22 metres across. Since the last restoration it has a new ceiling with a glass dome. The smithy with its many corners stands across the way.','Das Rondell neben dem Haupttor misst rund 22 Meter im Durchmesser. Seit der letzten Instandsetzung hat es eine neue Decke mit einer Glaskuppel. Gegenüber steht die vieleckige Schmiede.'],()=>{
    const X=-33.6,Z=42.6,R=10.4,top=b=>b>330||b<30?4.2:b<110?4.7:b<120?5.4:b<205?6.8:b<215?3.4:b<300?2.7+.5*chance(b,1):3.6,o=(b,y,w=1.6,h=.9)=>[...on(X,Z,R,b),y,w,h,'rect','dark',1.2]
    run(round(X,Z,R,360,0,top),{closed:true,thick:2.9,foot:-17,base:[(x,z)=>ground(x,z)-.4,2.4],rag:.3,inks:RED,ops:[o(100,-4),o(140,-4.4),o(180,-4.4),o(222,-3.6),o(80,.6),o(160,.8),o(195,.8),o(250,-3)]});flags(round(X,Z,7.6,360,0,0).map(q=>[q[0],q[1]]),2.4,'#b5a598')
    u({ink:'#b29c90',kind:PLAIN},()=>k.solid(B.arc(X-.6,Z-1.6,5.9,0,360,36).reverse(),2.2,2.95));loose('#a3bdb5',PLAIN,()=>k.cone(X-.6,Z-1.6,1.3,.9,2.95,3.4,18));loose('#c2d8d0',PLAIN,()=>k.cone(X-.6,Z-1.6,.9,.1,3.4,3.7,18));mould(flat(round(X,Z,R,205,118,0)),6.2,.3,.16)
    const gate=[[-39.8,34.4,3.7],[-36,32.2,3.8],[-31,30.4,4]];run(gate,{thick:.9,foot:-6,base:[false,false],rag:.2});run([[-30.4,30,4.1],[-31.6,30.6,4.1],[-39.8,34.2,3.8]],{thick:2,foot:-6,base:[-2.6,false],rag:.2,inks:OLD,ops:[[-35.6,32.4,-2.2,.9,1.2,'rect','dark']]})
    const s=[[-50.2,14.4,9.7],[-50.3,21.4,9.6],[-47.6,25.4,9.5],[-45.2,28,9.5],[-42.4,28.8,9.5],[-40.2,27.9,9.5],[-36.8,26.8,9.5],[-36.7,20.4,9.5],[-39.2,16.6,9.8],[-41.6,14,10.4]];run(s,{closed:true,thick:.8,foot:-6,base:[-3.4,false],rag:.22,ops:[[-50.3,18,2,.9,1.6,'segment','dark'],[-49,23.4,-1,1.3,.7,'rect','dark'],[-43.8,28.4,-.6,1.3,.7,'rect','dark'],[-43.6,28.5,4,1,1.7,'segment','dark'],[-38.6,27.4,-.8,1.3,.7,'rect','dark'],[-36.7,23.4,4,.9,1.5,'segment','dark'],[-49,23.4,4.4,.9,1.5,'segment','dark']]});grass(flat(s),9.2,'#94826a')
    run([[-46,41,-1.7],[-44.2,40.2,-1.6]],{thick:.8,foot:-12,base:[-9,false],rag:.1});run([[-73.6,51.6,-1.8],[-60,46.2,-1.7],[-54,43.2,-1.7],[-45.6,41,-1.6]],{thick:.8,foot:(x,z)=>ground(x+1,z+3)-3,base:[(x,z)=>ground(x+1.4,z+3)-.6,-3],rag:.12,inks:MIX})
  })

  item(['Great Sally Garden','Großer Ausfallgarten'],['The Renaissance garden of the lower ward has a basin of stone at its centre. Its beds were laid out again after a plan of 1857.','Im Renaissancegarten der Unterburg steht ein steinernes Brunnenbecken. Seine Beete wurden nach einem Plan von 1857 wieder angelegt.'],()=>{
    grass([[23.2,5],[31,4.6],[31,-8],[29.6,-13],[26.4,-13.4],[21.8,-10],[21.8,5]],-5.45);run([[24.6,5.8,-4.5],[31.4,5.4,-4.5]],{thick:.6,foot:-14,base:[(x,z)=>ground(x,z)-.4,-5.4],rag:.06});run([[31.3,5.4,-4.5],[31.2,-6.4,-4.5]],{thick:.6,foot:-11,base:[-9.2,-5.4],rag:.06,inks:OLD});run([[31.2,-8,-4.5],[30.2,-14.4,-4.5],[29,-17,-4.5]],{thick:.6,foot:-11,base:[-9.2,-5.4],rag:.06,inks:OLD})
    stairs([32.1,.6],[32.1,-7.6],1.4,-9,-5.5,1);rail([[32.9,.6,-9],[32.9,-7.8,-5.5]]);flags([[31.3,-6.4],[33,-7.4],[33,-8.6],[31,-8.4]],-5.44);flags([[22,-6.6],[31.4,-6.8],[31.4,-7.9],[22,-7.6]],-5.42,SAND,COBBLE);stairs([23.6,-7.1],[22.2,-6.9],1.6,-5.4,-4.7,.4)
    const S=[[31.4,5.3,-8],[52,5,-8],[52.2,8.4,-8.2],[56.6,8.4,-8.2],[56.8,5,-8],[81,4.8,-8]];run(S,{thick:.75,foot:-17,base:[(x,z)=>ground(x,z)-.5,-9.1],rag:.07,inks:MIX});flags([[52.4,4.6],[52.6,8],[56.2,8],[56.4,4.6]],-9.04,SAND,COBBLE);run([[82.8,-19.8,-7.8],[56,-20,-8],[29,-20.8,-8]],{thick:.8,foot:-17,base:[(x,z)=>ground(x,z)-.5,-9.1],rag:.07,inks:MIX})
    loose('#a3847a',PLAIN,()=>{k.cone(51.8,-7,.62,.5,-9.1,-8.9,14);k.cone(51.8,-7,.36,.3,-8.9,-8.35,12);k.cone(51.8,-7,.45,1.25,-8.35,-7.75,22);k.cone(51.8,-7,1.32,1.32,-7.75,-7.6,22)});loose('#5f6b58',PLAIN,()=>k.lid(B.arc(51.8,-7,1.12,0,360,20).reverse(),-7.58))
    // Beds between the gravel paths, cut round the basin.
    flags([[31.6,5],[81,4.7],[84.6,-19.7],[29.4,-20.4],[31.2,-14]],-9.12,SAND,COBBLE);const X=[34.9,42.4,43.6,59,60.2,67.4,68.6,79.6],C=[51.8,-7],q=(a,b)=>Array.from({length:9},(_,i)=>{const t=(a+(b-a)*i/8)/57.2958;return [C[0]+4*Math.sin(t),C[1]-4*Math.cos(t)]})
    for(let i=0;i<8;i+=2)for(const [n,s] of [[-17.4,-7.7],[-6.3,2.5]]){const e=i===6?.147:0,a=X[i],b=X[i+1],mid=i===2;grass(n<-9?[[a,s],...mid?q(-80,80):[],[b-e*(s-4),s],[b-e*(n-4),n],[a,n]]:[[a,s],[b-e*(s-4),s],[b-e*(n-4),n],...mid?q(100,260):[],[a,n]],-9.06,'#7b8b52')}
    // Cross walls and the small garden at the south-east corner.
    run([[36.4,5.4,-9.6],[43.4,5.4,-10.4]],{thick:.5,foot:-14,base:[false,-12],rag:.05});run([[43.6,19.6,-14.4],[43.8,5.4,-10.6]],{thick:.5,foot:-20,base:[(x,z)=>ground(x,z)-.4,-15],rag:.08});run([[38.6,20,-14.6],[43.6,19.8,-14.6]],{thick:.5,foot:-20,base:[(x,z)=>ground(x,z)-.4,-15],rag:.08})
  })

  item(['Eastern work, called the Mint','Ostwerk, genannt Münze'],['A covered passage with embrasures joins two round towers and closes the garden towards the valley.','Ein gedeckter Gang mit Schießscharten verbindet zwei Rundtürme und schließt den Garten zum Tal hin ab.'],()=>{
    run([[84.8,-22.4,-4.3],[80.3,5.4,-4.3]],{thick:.8,foot:-12,base:[-9.2,false],rag:.07,ops:[[84,-17.2,-9.05,1.05,2.2,'round','dark',1],[81.2,.6,-9.05,1.05,2.2,'round','dark',1]]})
    const N=[96.2,-22.6,4.3],S=[89.6,6.6,3.6],o=(q,b,y,w=1.1,h=.55)=>[...on(...q,b),y,w,h,'rect','dark'];run([[80.3,5.6,-4.3],[86.4,6.2,-4.3]],{thick:.7,foot:-18,base:[(x,z)=>ground(x,z)-.5,false],rag:.06});run([[92.4,4,-4.4],[95.4,-18.6,-4.4]],{thick:.8,foot:-24,base:[(x,z)=>Math.max(-19,ground(x,z)-.5),false],rag:.06,inks:MIX,ops:[[93,-1,-7,.9,.5],[93.8,-7,-7,.9,.5],[94.6,-13,-7,.9,.5]].map(q=>[...q,'rect','dark'])});run([[92,-23.2,-4.2],[84.8,-22.8,-4.2]],{thick:.7,foot:-18,base:[(x,z)=>ground(x,z)-.5,false],rag:.06})
    grass([[84.4,-22],[80.8,5],[86.4,5.8],[92,4],[95,-18.6],[92.2,-22.8]],-4.85,'#9a9a5e')
    for(const [q,b0,l] of [[N,0,[10,60,110,-40]],[S,0,[90,135,180,225]]]){const r=round(...q,360,0,-3.9);run(r,{closed:true,thick:.5,foot:-26,base:[(x,z)=>Math.max(-21,ground(x,z)-.5),-4.8],rag:.05,inks:RED,ops:l.map(b=>o(q,b,-8))});flags(flat(r),-4.9,'#a08d80');mould([...flat(r),flat(r)[0]],-5.1,.26,.14)}
  })

  item(['Pleasure garden','Lustgarten'],['A walled lawn lies below the southern wall. The counts laid out gardens in the outer wards from 1501 on.','Unter der Südmauer liegt eine ummauerte Wiese. Seit 1501 legten die Grafen in den Vorburgen Gärten an.'],()=>{
    run([[41,66,-17],[41.3,40,-16.4],[41.4,20.2,-15.8]],{thick:.6,foot:(x,z)=>ground(x+2,z)-3,base:[(x,z)=>ground(x+1.6,z)-.4,-17.6],rag:.1});run([[-6,62.6,-16.7],[10,64,-16.7],[26,65,-16.7],[38,66,-16.8]],{thick:.6,foot:(x,z)=>ground(x,z+3)-2,base:[(x,z)=>ground(x,z+1.6)-.3,-17.6],rag:.1})
    const r=round(41,67.4,2.8,360,0,-17.4);run(r,{closed:true,thick:.6,foot:-25,base:[(x,z)=>ground(x+1,z+1)-1,false],rag:.15});grass(flat(r),-17.9)
  })

  // The well in the court, a bench, and people for the scale.
  item(['Court with the well','Burghof mit Brunnen'],['The stables, the guest house, the hall and the rock of the upper castle stand around the wide court.','Marstall, Gästehaus, Saalbau und der Fels der Oberburg umgeben den weiten Burghof.'],()=>{run(round(-5.3,-1.5,1.95,360,0,1.05,22),{closed:true,thick:.45,foot:-1,base:[0,.6],rag:.02,high:.3,wide:.6,share:1});grass(round(-5.3,-1.5,1.55,360,0,0).map(q=>[q[0],q[1]]),.75);loose('#8a6a4c',PLAIN,()=>{const f=F([-2,-11.7],[0,-11.7]);block(f,0,1.9,1.05,1.12,.5,.1);block(f,0,1.9,1.2,1.6,.08,.02);for(const u of [.2,1.6])block(f,u,u+.1,.5,1.05,.45,.15)});loose('#a58c86',PLAIN,()=>k.box({x:7.4,z:-10.6,ux:1,uz:0,turn:90},.8,.8,.2,1.5))})
  const inks=['#4d6635','#5c7340','#435b2f','#677c46'],ink=()=>inks[Math.floor(k.roll()*4)];for(const [x,z,h,kind] of TREES)p.tree(x,z,{kind:kind||(h<5?'bush':'round'),h,ink:kind?'#2f4a33':ink()})
  // Wood on the mountain side and on the slope beyond the road, open meadow to the north and east.
  const keep=[YARDS,YARDN,GARDEN,LAWN,COURT,ROAD],taken=[...TREES.map(t=>[t[0],t[1]])]
  for(let i=0;i<2600;i++){const x=-155+k.roll()*310,z=-150+k.roll()*300,wood=x<-66-Math.abs(z-6)*.12||z>74&&x<46||z<-52&&x<-20||z>52&&x<-46,few=!wood&&(z<-34||x>100||x>46&&z>14);if(!wood&&!(few&&k.roll()<.06))continue;const near=Math.min(...keep.map(r=>within(r,x,z)?0:apartFrom(r,x,z,true)));if(near<3.4||Math.hypot(x+77.6,z-7.9)<13||x>-90&&x<-60&&z>-6&&z<30||taken.some(([a,b])=>Math.hypot(x-a,z-b)<6))continue;taken.push([x,z]);p.tree(x,z,{kind:'round',h:near<7?5+k.roll()*4:11+k.roll()*10,ink:ink()})}
  for(const [x,z,t,coat,y] of [[1,1,300,'#8a5a4a'],[1.9,1.6,280,'#5a5f7a'],[-10,14,60,'#6d5a4a'],[14.6,6,250,'#a04a40',.98],[14.8,-1,200,'#e0dccf',.98],[-28,-14,140,'#4f6a86',5.45],[-29.4,8,90,'#7a5f86',13.05],[-56,2,280,'#6a7a4a',19],[-79,11,120,'#a08a5a',27.9],[-58,28,60,'#5a5f7a'],[-57,28.8,70,'#8a5a4a'],[50,-2,20,'#4a5f4a'],[60,-6.6,270,'#6d5a4a'],[20,-24,190,'#8a5a4a',.62]])p.person(x,z,t,{coat,...y!==undefined&&{y}})
}

const low=(ring,out,y)=>strip([...ring],.2,out,y),court=(x,z)=>Math.max(-1.05,Math.min(.75,.12-.045*z))
export const castle=surveyed({
  id:'hardenburg',office:'rp',name:['Hardenburg Castle','Hardenburg'],place:['above the Isenach near Bad Dürkheim, Palatinate','über der Isenach bei Bad Dürkheim, Pfalz'],spot:[8.12193,49.46225],zero:200,survey:250,reach:250,park:110,sun:[142,42],
  stages:[[2024,['Today','Heute'],['The ruin of the castle and fortress, burnt in 1794.','Die 1794 ausgebrannte Ruine von Schloss und Festung.']]],
  home:[[4,0,-4],62,30,175],mini:{view:[[0,-2,0],60,24,230],foot:-40},
  sights:[
    [['Garden and Ball Tower','Garten und Kugelturm'],[30,-2,-7],88,8,52],
    [['Court with stair tower','Burghof mit Treppenturm'],[-17,5,8],72,6,34],
    [['Stables','Marstall'],[-3,4,-14],176,8,34],
    [['Gate in the Great Communication','Tor der Großen Kommunikation'],[-57,6,12],182,2,34],
    [['Western Bulwark','Westbollwerk'],[-72,24,6],82,10,46],
    [['Smithy, Rondel and hall','Schmiede, Rondell und Saalbau'],[-36,2,32],222,22,72],
    [['Northern side','Nordseite'],[-10,0,-22],8,14,105],
    [['Eastern work','Ostwerk'],[86,-8,-8],62,16,62],
    [['The whole fortress','Die ganze Festung'],[-6,2,6],196,38,210]],
  story:[
    ['The counts of Leiningen built the castle around 1205 on land of Limburg Abbey, whose protectors they were. The quarrel over it lasted until 1249. From 1317 a line of the family took its name from the castle.','Die Grafen von Leiningen bauten die Burg um 1205 auf Land des Klosters Limburg, dessen Schutzherren sie waren. Der Streit darüber dauerte bis 1249. Seit 1317 nannte sich eine Linie der Familie nach der Burg.'],
    ['In the 15th and 16th centuries they turned it into a fortress for cannons and a palace with great halls. The Western Bulwark, the Great Communication and the hall date from about 1550.','Im 15. und 16. Jahrhundert machten sie daraus eine Festung für Kanonen und ein Schloss mit großen Sälen. Westbollwerk, Große Kommunikation und Saalbau stammen aus der Zeit um 1550.'],
    ['French troops held the castle in 1690 and blew up the vault of the bulwark before they left. The counts moved down to Dürkheim in 1725.','1690 besetzten französische Truppen die Burg und sprengten vor dem Abzug die Kuppel des Bollwerks. 1725 zogen die Grafen hinunter nach Dürkheim.'],
    ['In 1794 French revolutionary troops set the houses on fire. The ruin served as a quarry, came to Bavaria and later to the state of Rhineland-Palatinate, which restored it, most recently from 2008 on.','1794 steckten französische Revolutionstruppen die Wohnbauten in Brand. Die Ruine diente als Steinbruch, kam an Bayern und später an das Land Rheinland-Pfalz, das sie instand setzte, zuletzt seit 2008.']],
  about:['Every wall and tower is drawn by hand after photographs from the ground and from the air; their outlines and heights come from the elevation models and the aerial picture of the state survey. The stones are drawn one by one, but not each at its real size. Windows on the northern and western sides, which no photograph shows closely, are partly estimated, and so are the rooms in the cellars of the upper castle. The Gate Rondel stood under covers when the survey picture was taken and is drawn without them.','Jede Mauer und jeder Turm ist nach Fotografien vom Boden und aus der Luft von Hand gezeichnet, Umrisse und Höhen stammen aus den Höhenmodellen und dem Luftbild der Landesvermessung. Die Steine sind einzeln gezeichnet, aber nicht jeder in seiner wirklichen Größe. Fenster an der Nord- und Westseite, die keine Fotografie nah zeigt, sind teils geschätzt, ebenso die Räume in den Kellern der Oberburg. Das Torrondell stand bei der Aufnahme des Luftbilds unter Planen und ist ohne sie gezeichnet.'],
  sources:[['KuLaDig: Hardenburg','https://www.kuladig.de/Objektansicht/KLD-319954'],['alleburgen.de: Hardenburg','https://www.alleburgen.de/bd.php?id=24920'],['Burgenlandschaft Pfalz: Hardenburg','https://burgenlandschaft-pfalz.de/en/hardenburg']],
  fields:0,soil:{uGrass:'#64793f',uDry:'#87894f',uSoil:'#97806e',uRock:'#a58672',uTree:'#435f36'},
  level:[[round(19.6,-20.4,12.6,360,0,0).map(q=>[q[0],q[1]]),(x,z,y)=>x<11&&z>-22?-1:x<17&&z>-14?court(x,z):Math.min(y,x>24?-11:-10.5)],[COURT,court],low([[17,21.2],[20,20.3],[22.3,18.8],[23.6,16.6],[23.5,10.8],[24.7,8.2],[24.5,6]],3,-10.6),[[[16,21],[22,18.8],[24.4,8],[24,-10],[20.4,-10],[20.6,10],[19,16]],-10],[[[-16,-20.4],[-16,-12.6],[10,-12.6],[10,-20.4]],-1],[YARDN,-3.15],low(SCAR,4.6,-3.1),[YARDS,(x,z,y)=>Math.max(-3.2,Math.min(-1.9,y))],[GARDEN,-10.6],[[[21.6,5],[31,4.8],[31,-8.4],[29,-14.6],[21.4,-10]],-8],[[[52,4.8],[52.2,8.4],[56.6,8.4],[56.8,4.8]],-11],[[[84.4,-22],[80.6,5.2],[92,5],[95,-18.6]],-11],[LAWN,-17.7]],
  clear:(x,z)=>x>-92&&x<104&&z>-34&&z<75||within(ROAD,x,z),
  look:{loose:true,wall:['#e6e0d4',6],roof:['#8d5a46',4],openings:(k,ground,data)=>{for(const b of data){const [x,z]=b.foot[0]?.[0]||[b.points[0][0],b.points[0][2]];if(Math.hypot(x-4,z)<104&&z<72)b.skip=true}return []}},more
})
