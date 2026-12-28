import {pave,surveyed} from './survey.js'
import {mason} from './facade.js'
import {F,spot} from './timber.js'
import {frame,GLASS,IRON,PAVING,PLAIN,PLASTER,RUBBLE,WOOD,within} from './kit.js'

// Drawn by hand. The outline, the roof and the towers follow the surface model of Mecklenburg-Vorpommern; the heights of the windows, ledges
// and battlements were measured in photographs of the entrance front and the west corner, whose cameras were solved with that outline.
// The lodge has axes of its own: v away from the entrance front, u to the left of somebody who enters, the tower in the middle.
// Heights are metres above the forecourt.
const PINK='#e6cabc',PALE='#e8cdbf',DEEP='#cfa595',GREEN='#b4c0b1',OCHRE='#b3a672',JOINT='#c6a596',LEDGE='#56504f',ROOF='#62686f',GREY='#a9a79b',STEP='#9b978d',IRONS='#33373a',BRONZE='#6a6150',WHITE='#e6e3da'
const C=[-.22,-1],U=[.897,-.441],V=[.441,.897],A=13.25,L=(u,v)=>[C[0]+u*U[0]+v*V[0],C[1]+u*U[1]+v*V[1]],D=Math.PI/180
const own=(x,z)=>[(x-C[0])*U[0]+(z-C[1])*U[1],(x-C[0])*V[0]+(z-C[1])*V[1]]
/** Bearing of a side: 0 the entrance front, 90 the side to the right of the entrance, 180 the bay. */
const NW=Math.atan2(-V[0],V[1])/D,turned=a=>NW-a
const BELT=6.76,EAVE=14.1,AXES=[-3,-2,-1,0,1,2,3].map(i=>i*2.89),R1=1.09,OPEN=.74

// A wall as a surface: P(s, y, o) is the point s metres to the right of its middle, o metres before it. So flat and round walls take the same windows.
/** A flat wall in the direction a (0, 90, 180, 270) at the distance d from the middle. */
const flat=(a,d,o0=0)=>{const n=[Math.sin(turned(a)*D),-Math.cos(turned(a)*D)],r=[n[1],-n[0]];return (s,y,o=0)=>[C[0]+n[0]*(d+o0+o)+r[0]*s,y,C[1]+n[1]*(d+o0+o)+r[1]*s]}
/** A round wall about [x, z]; s = 0 lies in the direction a. */
const round=([x,z],r,a)=>(s,y,o=0)=>{const b=turned(a)*D-s/r;return [x+Math.sin(b)*(r+o),y,z-Math.cos(b)*(r+o)]}

function tools(k){
  const m=mason(k,{stone:PALE,trim:PALE,roof:ROOF}),{loose}=m,u=k.using
  /** A strip of quads between two rows of points, seen from the side where the first row lies below and both run to the right. */
  const strip=(low,high)=>{for(let i=1;i<low.length;i++)k.quad(low[i-1],low[i],high[i],high[i-1])}
  const box=(P,a,b,y0,y1,o1,o0=-.03,n=1)=>{const at=i=>a+(b-a)*i/n,row=(y,o)=>Array.from({length:n+1},(_,i)=>P(at(i),y,o));strip(row(y0,o1),row(y1,o1));strip(row(y1,o1),row(y1,o0));strip(row(y0,o0),row(y0,o1));k.quad(P(a,y0,o0),P(a,y0,o1),P(a,y1,o1),P(a,y1,o0));k.quad(P(b,y0,o1),P(b,y0,o0),P(b,y1,o0),P(b,y1,o1))}
  /** Half a circle over two straight sides, from left to right: [s, y]. */
  const arch=(r,y0,top,n)=>[[-r,y0],...Array.from({length:n+1},(_,i)=>[-r*Math.cos(i/n*Math.PI),top-r+r*Math.sin(i/n*Math.PI)]),[r,y0]]
  /** An opening [s, y0, top, r, steps, n]: steps are [radius, depth] of its stepped jambs, the last one carries the glass. */
  function reveal(P,{s,y0,top,r,steps,n=12,back}){
    const on=(q,o)=>q.map(([a,y])=>P(s+a,y,-o)),spring=top-r
    let a=arch(r,y0,top,n),o=0
    const deepen=to=>{strip(on(a,to),on(a,o));const f=a.slice(1,-1).map(([x])=>[x,y0]);strip(on(f,o),on(f,to));o=to}
    for(const [radius,depth] of steps){if(radius<r){const b=arch(radius,y0,spring+radius,n);strip(on(b,o),on(a,o));a=b;r=radius}if(depth>o)deepen(depth)}
    const f=a.slice(1,-1);u(back,()=>strip(f.map(([x])=>P(s+x,y0,-o)),f.map(([x,y])=>P(s+x,y,-o))))
  }
  /** The wall from s0 to s1 and y0 to y1 with such openings, in upright strips not wider than step. */
  function wall(P,s0,s1,y0,y1,open=[],step=9){
    const tops=open.map(w=>arch(w.r,w.y0,w.top,w.n??12).slice(1,-1).map(([a,y])=>[a+w.s,y])),cuts=[s0,s1,...tops.flat().map(q=>q[0])]
    const n=Math.ceil((s1-s0)/step);for(let i=1;i<n;i++){const q=s0+(s1-s0)*i/n;if(!open.some(w=>Math.abs(q-w.s)<w.r+.02))cuts.push(q)}
    const all=[...new Set(cuts.map(q=>+q.toFixed(6)))].filter(q=>q>=s0-1e-6&&q<=s1+1e-6).sort((a,b)=>a-b).filter((q,i,l)=>!i||q-l[i-1]>1e-4)
    const over=(t,s)=>{for(let i=1;i<t.length;i++)if(s<=t[i][0]+1e-5)return t[i-1][1]+(t[i][1]-t[i-1][1])*(s-t[i-1][0])/(t[i][0]-t[i-1][0]);return t.at(-1)[1]}
    for(let i=1;i<all.length;i++){const a=all[i-1],b=all[i],c=(a+b)/2,j=open.findIndex(w=>Math.abs(c-w.s)<w.r),put=(ya,yb,ta,tb)=>k.quad(P(a,ya),P(b,yb),P(b,tb),P(a,ta),[[a,ya],[b,yb],[b,tb],[a,ta]])
      if(j<0)put(y0,y0,y1,y1);else{if(open[j].y0>y0+.001)put(y0,y0,open[j].y0,open[j].y0);put(over(tops[j],a),over(tops[j],b),y1,y1)}}
    for(const w of open)reveal(P,w)
    joints(P,all,y0,y1,open)
    return all
  }
  /** The fine joints that were drawn into the plaster: courses .43 m high, blocks 1.3 m long. */
  function joints(P,all,y0,y1,open){
    const free=(s,y)=>!open.some(w=>Math.abs(s-w.s)<w.r+.02&&y>w.y0-.05&&y<w.top+.05&&(y<w.top-w.r||Math.hypot(s-w.s,y-w.top+w.r)<w.r+.05)),ends=[all[0],0,all.at(-1)].map(s=>P(s,0)),flat=Math.hypot(ends[0][0]+ends[2][0]-2*ends[1][0],ends[0][2]+ends[2][2]-2*ends[1][2])<.01
    loose(JOINT,PLAIN,()=>{for(let i=Math.ceil((y0+.1)/.43);i*.43<(flat?Math.min(y1-.1,11.4):y1-.1);i++){const y=i*.43
      // On a flat wall a joint runs on until a window stops it, on a round one from strip to strip.
      let from=null;for(let j=1;j<all.length;j++){const a=all[j-1],b=all[j],ok=free((a+b)/2,y);if(ok&&from===null)from=a;if(from!==null&&(!ok||!flat)){bar(P,from,ok?b:a,y-.011,y+.011,.006);from=null}}
      if(from!==null)bar(P,from,all.at(-1),y-.011,y+.011,.006)
      if(y+.43<y1)for(let s=Math.ceil(all[0]/1.3)*1.3+(i%2?.65:0);s<all.at(-1)-.1;s+=1.3)if(free(s,y+.05)&&free(s,y+.38)&&free(s,y+.2))bar(P,s-.009,s+.009,y,y+.43,.006)}})
  }
  /** A round storey: outer wall with openings, lids, and an inner wall if it is a ring or, with from and to, a part of one. */
  function drum(c,r,y0,y1,open=[],{inner=0,turn=0,half=180}={}){
    const P=round(c,r,turn),e=half*D*r,all=wall(P,-e,e,y0,y1,open,r*7.5*D),Q=round(c,inner,turn),f=inner/r,out=y=>all.map(s=>P(s,y)),mid=y=>inner?all.map(s=>Q(s*f,y)):all.map(()=>[c[0],y,c[1]])
    strip(out(y1),mid(y1));strip(mid(y0),out(y0))
    if(inner){strip(mid(y1),mid(y0));if(half<180){k.quad(Q(-e*f,y0),P(-e,y0),P(-e,y1),Q(-e*f,y1));k.quad(P(e,y0),Q(e*f,y0),Q(e*f,y1),P(e,y1))}}
  }
  /** A moulding round a wall: section [[o, y]...] from its foot up. */
  const mould=(P,s0,s1,section,n=1)=>{const row=([o,y])=>Array.from({length:n+1},(_,i)=>P(s0+(s1-s0)*i/n,y,o));for(let i=1;i<section.length;i++)strip(row(section[i-1]),row(section[i]))}
  /** Rounded string course with a dark top of sheet metal. */
  const string=(P,s0,s1,y,n=1,out=.12)=>{loose(PALE,PLAIN,()=>mould(P,s0,s1,[[0,y-.2],[out*.55,y-.16],[out,y-.07]],n));loose(LEDGE,PLAIN,()=>mould(P,s0,s1,[[out,y-.07],[out+.02,y-.02],[0,y+.05]],n))}
  /** A flat ring or part of one before a surface, w wide. */
  const hoop=(P,s,y,r,w,o,n=10,from=0,to=180)=>{const q=(a,e)=>P(s-Math.cos(a)*e,y+Math.sin(a)*e,o),t=i=>(from+(to-from)*i/n)*D;for(let i=0;i<n;i++)k.quad(q(t(i),r-w),q(t(i+1),r-w),q(t(i+1),r),q(t(i),r))}
  const bar=(P,a,b,y0,y1,o)=>k.quad(P(a,y0,o),P(b,y0,o),P(b,y1,o),P(a,y1,o))
  /** The cast tracery of a large window: two lights with small panes, and a quatrefoil in a circle above them. */
  function tracery(P,s,y0,top,rows){
    const r=OPEN,o=-.4,c=r/2+.01,spring=top-.92,q=r/2+.01
    loose(OCHRE,PLAIN,()=>{
      for(const e of [-1,1]){bar(P,s+e*(r-.04)-.04,s+e*(r-.04)+.04,y0,top-r,o);hoop(P,s+e*c,spring,q,.07,o,8);hoop(P,s+e*c,spring,q-.11,.035,o-.02,6);box(P,s+e*(r-.05)-.07,s+e*(r-.05)+.07,spring-.06,spring+.02,o+.05,o)}
      hoop(P,s,top-r,r,.08,o,14);box(P,s-.05,s+.05,y0,spring,o+.05,o-.03);box(P,s-.09,s+.09,spring-.06,spring+.04,o+.08,o);box(P,s-r,s+r,y0,y0+.07,o+.05,o)
      hoop(P,s,top-.33,.255,.06,o+.02,14,0,360);for(let i=0;i<4;i++)hoop(P,s+Math.cos(i*Math.PI/2)*.095,top-.33+Math.sin(i*Math.PI/2)*.095,.1,.03,o,8,0,360)
      for(const e of [-1,1]){bar(P,s+e*c-.014,s+e*c+.014,y0,spring+.22,o-.03);for(let i=1;i<=rows;i++){const y=y0+(spring-y0)*i/rows;bar(P,s+e*c-q+.05,s+e*c+q-.05,y-.014,y+.014,o-.03)}}
    })
  }
  const large=(s,y0,top)=>({s,y0,top,r:R1,steps:[[R1,.07],[.99,.16],[.89,.27],[.81,.4],[OPEN,.52]],n:14,back:{ink:'#3c4650',kind:GLASS}})
  /** Large windows [s, sill, top] of a wall: their openings, tracery and the dark sills under them. */
  const windows=(P,list,sill=true)=>list.map(([s,y0,top])=>{tracery(P,s,y0,top-R1+OPEN,Math.max(4,Math.round((top-y0-1.2)/.5)));if(sill)loose(LEDGE,PLAIN,()=>box(P,s-1.24,s+1.24,y0-.1,y0,.13,-.05,4));return large(s,y0,top)})
  /** The storey under the battlements: n round niches with raised arches, those that glass(i) names have a window. */
  function arcade(P,r,n,y,first,glass,count=n){
    const pitch=2*Math.PI*r/n
    return Array.from({length:count},(_,i)=>{const s=(first+i)*pitch,lit=glass(i)
      loose(PALE,PLAIN,()=>{const q=.47,w=.07,t=a=>[s-Math.cos(a)*q,y+.99+Math.sin(a)*q];for(let j=0;j<8;j++){const [a,b]=[t(j/8*Math.PI),t((j+1)/8*Math.PI)],[c,d]=[a,b].map(([x,v])=>[s+(x-s)*(1+w/q),y+.99+(v-y-.99)*(1+w/q)]);k.quad(P(...a,.05),P(...b,.05),P(...d,.05),P(...c,.05));k.quad(P(...c,.05),P(...d,.05),P(...d,0),P(...c,0))}for(const e of [-1,1])box(P,s+e*(q+.035)-.05,s+e*(q+.035)+.05,y+.9,y+1,.07,-.02)})
      loose(LEDGE,PLAIN,()=>box(P,s-.36,s+.36,y-.07,y,.08))
      if(lit)loose('#4a4e50',PLAIN,()=>{bar(P,s-.012,s+.012,y,y+1.22,-.2);for(const v of [.3,.6,.9])bar(P,s-.25,s+.25,y+v-.012,y+v+.012,-.2)})
      return {s,y0:y,top:y+1.26,r:.27,steps:[[.27,lit?.24:.13]],n:8,back:lit?{ink:'#3c4650',kind:GLASS}:{ink:DEEP,kind:PLASTER}}})
  }
  /**
   * Battlements of n merlons on a round wall of radius r, out metres before it: stepped brackets from y0, slots with round heads between them,
   * a band and the merlons with their pointed tops. from and to: merlons drawn. floor: height of the platform behind.
   */
  function crown(c,r,out,n,{y0,y1,y2,top,turn=0,from=0,to=n}){
    const o=r+out,P=round(c,o,turn),pitch=2*Math.PI*o/n,w=pitch*.68,s0=(from-.5)*pitch,s1=(to-.5)*pitch,many=(to-from)*2,thick=.5
    u({ink:GREEN,kind:PLASTER,loose:'roof'},()=>{
      for(let i=from;i<to;i++){
        const s=i*pitch,h=(y1-y0)/4
        for(let j=0;j<4;j++)box(P,s-w/2,s+w/2,y0+h*j,y0+h*(j+1),-out*(3-j)*.27,-out)
        // The band over the slot, cut round from below, then the merlon.
        const g=(pitch-w)/2,q=a=>[s+pitch/2-Math.cos(a)*g,y1+Math.sin(a)*g*1.2],arc=Array.from({length:5},(_,j)=>q(j/4*Math.PI)),edge=[[s-w/2,y1],[s+w/2,y1],...arc.slice(1)]
        strip(edge.map(([a,y])=>P(a,y)),edge.map(([a])=>P(a,y2)));strip(arc.map(([a,y])=>P(a,y,-out)),arc.map(([a,y])=>P(a,y)))
        const a=s-w/2,b=s+w/2,t=top-.17,p=(e,y,z=0)=>P(e,y,z)
        k.polygon([p(a,y2),p(b,y2),p(b,t),p(s,top),p(a,t)]);k.polygon([p(b,y2,-thick),p(a,y2,-thick),p(a,t,-thick),p(s,top,-thick),p(b,t,-thick)])
        k.quad(p(a,t),p(s,top),p(s,top,-thick),p(a,t,-thick));k.quad(p(s,top),p(b,t),p(b,t,-thick),p(s,top,-thick));k.quad(p(a,y2,-thick),p(a,y2),p(a,t),p(a,t,-thick));k.quad(p(b,y2),p(b,y2,-thick),p(b,t,-thick),p(b,t))
      }
      mould(P,s0,s1,[[0,y2],[-thick,y2],[-thick,y0]],many);if(to-from<n)for(const [s,e] of [[s0,1],[s1,-1]]){const q=[P(s,y1,-thick),P(s,y1),P(s,y2),P(s,y2,-thick)];k.quad(...e>0?q:q.reverse())}
    })
  }
  return {...m,u,strip,box,wall,drum,mould,string,hoop,bar,windows,arcade,crown,arch,reveal}
}

function more(k,ground,p,data){
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!within(YARD,x,z)&&!within(VIEW,x,z))
  pave(data,YARD)
  const t=tools(k),{u,loose,strip,box,wall,drum,mould,string,bar,windows,arcade,crown}=t
  const item=(name,text,draw)=>u({item:{name,text}},draw),wash={ink:PINK,kind:PLASTER}
  const sides=[0,90,180,270].map(a=>({a,P:flat(a,A)}))
  item(['Hunting lodge','Jagdschloss'],['A square of 26 metres in smoothly plastered masonry, seven windows wide, with cast Gothic tracery in round arches. A court was planned in its middle, but the tower took its place.','Ein Quadrat von 26 Metern aus verputztem Mauerwerk mit Quaderfugen, sieben Fenster breit, mit gotischem Maßwerk in Rundbögen. In der Mitte war ein Hof geplant, doch der Turm nahm seinen Platz ein.'],house)
  item(['Central tower','Mittelturm'],['Added in 1844 to a design by Karl Friedrich Schinkel, 38 metres high. Its platform lies about 145 metres above the sea.','1844 nach einem Entwurf von Karl Friedrich Schinkel eingefügt, 38 Meter hoch. Die Plattform liegt etwa 145 Meter über dem Meer.'],tower)
  item(['Round bay','Runder Vorbau'],['The half round bay looks away from the entrance. Its upper windows are higher than all others.','Der halbrunde Vorbau liegt dem Eingang gegenüber. Seine oberen Fenster sind höher als alle anderen.'],bay)
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])item(['Corner tower','Eckturm'],['Four round towers stand at the corners. Their battlements rest on stepped brackets.','Vier Rundtürme stehen an den Ecken. Ihre Zinnen ruhen auf abgetreppten Konsolen.'],()=>corner(a,b))
  item(['Entrance stairs','Freitreppe'],['Two bronze Molossian hounds guard the steps. They are casts of 2001: the first pair, copies of dogs that the prince had seen in Italy, was lost after 1945.','Zwei bronzene Molosserhunde bewachen die Stufen. Es sind Güsse von 2001: Das erste Paar, Kopien nach Hunden, die der Fürst in Italien gesehen hatte, ging nach 1945 verloren.'],stairs)
  inside();yard()

  function house(){
    // The body behind the walls: it closes them, so that a cut fills rightly.
    for(const {a,P} of sides){
      const back=a===180,low=back?[-8.67,-5.78,5.78,8.67]:AXES,s=11.05,front=a===0
      const lower=windows(P,low.filter(q=>!front||q).map(q=>[q,2.37,5.22])),upper=windows(P,low.map(q=>[q,BELT+.04,10.24]),false)
      if(front)lower.push({s:0,y0:1.75,top:5.3,r:1.12,steps:[[1.12,.1],[1.02,.6]],n:14,back:{ink:'#5d5348',kind:WOOD}})
      u(wash,()=>{wall(P,-A,A,1.7,BELT,lower);wall(P,-A,A,BELT,EAVE,upper)})
      const parts=back?[[-s,-4.2],[4.2,s]]:[[-s,s]]
      for(const [q,e] of parts){
        for(const [x,y] of front?[[q,-2],[2,e]]:[[q,e]])string(P,x,y,BELT,1,.14);loose(PALE,PLAIN,()=>box(P,q,e,6.32,6.4,.05))
        u({ink:GREY,kind:PLASTER,loose:'roof'},()=>mould(P,q,e,[[.16,.45],[.16,1.62],[0,1.74]]));u({ink:'#8f8b80',kind:RUBBLE,loose:'roof'},()=>mould(P,q,e,[[.24,-1.5],[.22,.45],[.16,.5]]))
        // Stepped brackets under the plain band that carries the eaves.
        const n=Math.round((e-q)/.547),w=(e-q)/n
        loose(PINK,PLASTER,()=>{box(P,q,e,12.43,EAVE,.15);for(let i=0;i<n;i++)[[12.15,12.43,.15],[11.84,12.12,.11],[11.6,11.81,.075],[11.44,11.57,.04]].forEach(([y0,y1,o])=>box(P,q+w*(i+.18),q+w*(i+.82),y0,y1,o))})
        loose(IRONS,IRON,()=>{box(P,q,e,EAVE,EAVE+.12,.42,-.1)})
        // Cellar windows under each axis.
        for(const c of low.filter(c=>c>q&&c<e&&!(front&&Math.abs(c)<6)))for(const [i,h,ink,kind,o] of [[.56,.42,WHITE,PLAIN,.17],[.5,.36,'#39424a',GLASS,.18]])loose(ink,kind,()=>bar(P,c-i,c+i,1-h,1+h,o));for(const c of low.filter(c=>c>q&&c<e&&!(front&&Math.abs(c)<6)))loose(WHITE,PLAIN,()=>{for(const d of [-.17,.17])bar(P,c+d-.02,c+d+.02,.64,1.36,.19);bar(P,c-.5,c+.5,.98,1.02,.19)})
      }
      for(const e of [-1,1])loose('#5e4d49',IRON,()=>{const [x,,z]=P(e*10.85,0,.12);k.cone(x,z,.06,.06,.3,EAVE,6)})
    }
    u(wash,()=>{const q=[[-A,-A],[A,-A],[A,A],[-A,A]].map(([a,b])=>L(a,b));const w=round(C,3.3,0),n=48,row=y=>Array.from({length:n+1},(_,i)=>w((i/n*2-1)*Math.PI*3.3,y)),hole=row(0).slice(0,-1).map(([x,,z])=>[x,z])
      // The hollow of the tower goes down through the house to the ground floor.
      k.lid(q,EAVE,[hole]);strip(row(EAVE),row(1.95));k.lid(hole,1.95);k.lid(q,1.7,[],true)})
    u(wash,()=>k.solid([[-A,-A],[A,-A],[A,A],[-A,A]].map(([a,b])=>L(a,b)),-1.5,1.69))
    portal();roof()
  }
  function portal(){
    // The middle of the entrance front stands a little forward.
    const P=flat(0,A),Q=flat(0,A,.13),d={s:0,y0:1.75,top:5.3,r:1.12,steps:[[1.12,.13]],n:14,back:{ink:'#5d5348',kind:WOOD}}
    u({...wash,loose:'roof'},()=>{const half=t.arch(1.12,1.75,5.3,14).slice(1,-1);for(let i=1;i<half.length;i++){const [a,b]=[half[i-1],half[i]];k.quad(Q(...a),Q(...b),Q(b[0],BELT-.2),Q(a[0],BELT-.2));k.quad(P(...a),P(...b),Q(...b),Q(...a))}for(const e of [-1,1]){box(Q,e<0?-2:d.r,e<0?-d.r:2,1.7,BELT-.2,0,-.16)}})
    string(Q,-2.04,2.04,BELT,1,.14);loose(PALE,PLAIN,()=>box(Q,-2.02,2.02,6.32,6.4,.05))
    // Two leaves with panels under a fan of glass.
    loose('#4b4238',WOOD,()=>{box(P,-.04,.04,1.8,4.2,-.5,-.6);box(P,-1.02,1.02,4.12,4.26,-.46,-.6);for(const e of [-1,1])for(const [y0,y1] of [[2,2.75],[2.9,3.95]]){const c=e*.53,q=.36;for(const [a,b,g,h] of [[c-q,c+q,y0,y0+.06],[c-q,c+q,y1-.06,y1],[c-q,c-q+.06,y0,y1],[c+q-.06,c+q,y0,y1]])box(P,a,b,g,h,-.53,-.6)}})
    loose('#39424a',GLASS,()=>t.hoop(P,0,4.27,.98,.97,-.55,12));loose('#4b4238',WOOD,()=>{for(const a of [36,72,108,144])k.beam(P(0,4.27,-.5),P(-Math.cos(a*D)*.98,4.27+Math.sin(a*D)*.98,-.5),.05)})
    for(const e of [-1,1])loose('#2b2c2e',IRON,()=>{const [x,,z]=P(e*1.55,0,.34);k.cone(x,z,.2,.03,4.05,4.35,4);k.beam(P(e*1.55,4.3,.1),P(e*1.55,4.3,.34),.05)})
    // The clock over the middle window.
    loose('#b59a4a',PLAIN,()=>{const n=28,q=(i,r,o)=>P(Math.sin(i/n*Math.PI*2)*r,13.12+Math.cos(i/n*Math.PI*2)*r,o);for(let i=0;i<n;i++){k.quad(q(i+1,.56,.2),q(i,.56,.2),q(i,.4,.27),q(i+1,.4,.27));k.quad(q(i+1,.56,.14),q(i,.56,.14),q(i,.56,.2),q(i+1,.56,.2))}})
    loose('#f1efe6',PLAIN,()=>k.polygon(Array.from({length:28},(_,i)=>P(-Math.sin(i/28*Math.PI*2)*.41,13.12+Math.cos(i/28*Math.PI*2)*.41,.22))))
    loose('#26282a',PLAIN,()=>{const hand=(a,r0,r1,w)=>{const s=Math.sin(a*D),c=Math.cos(a*D);k.beam(P(s*r0,13.12+c*r0,.24),P(s*r1,13.12+c*r1,.24),w,.012)};for(let i=0;i<12;i++)hand(i*30,.29,.37,i%3?.022:.04);hand(125,-.05,.2,.045);hand(118,-.06,.31,.03)})
  }
  function roof(){
    // Sheet metal climbs from the square eaves to the round tower.
    const edge=a=>{const x=Math.sin(a*D),z=-Math.cos(a*D),q=(A+.38)/Math.max(Math.abs(x),Math.abs(z));return L(-x*q,z*q)},ringed=(a,r)=>L(-Math.sin(a*D)*r,-Math.cos(a*D)*r),n=72,step=360/n
    u({ink:ROOF,kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<n;i++){const a=i*step,b=a+step,q=(f,y)=>[f[0],y,f[1]];k.quad(q(edge(a),EAVE+.14),q(edge(b),EAVE+.14),q(ringed(b,4.9),16.45),q(ringed(a,4.9),16.45))}})
    loose('#4d5359',PLAIN,()=>{for(const {P} of sides)for(let s=-A+.6;s<A;s+=.62){const m=Math.max(Math.abs(s),Math.abs(s)<4.9?Math.sqrt(4.9**2-s*s):0),far=A+.38,rise=v=>{const h=Math.hypot(s,v),e=far*h/Math.max(Math.abs(s),v);return EAVE+.14+(16.45-EAVE-.14)*(e-h)/(e-4.9)};if(far-m>.6)k.beam(P(s,EAVE+.18,.38),P(s,rise(m+.05)+.04,m+.05-A),.035,.06)}})
    // A chimney with eight sides, hatches, and the rail against snow.
    const [x,z]=L(5.9,-8.6);loose(PALE,PLASTER,()=>{k.cone(x,z,.62,.6,14.3,16.75,8);k.cone(x,z,.6,.76,16.75,16.95,8);k.cone(x,z,.78,.78,16.95,17.12,8)});loose('#2f3133',PLAIN,()=>k.cone(x,z,.45,.45,17.1,17.16,8))
    for(const {P,a} of sides){for(const s of a===180?[-8]:[-5.5,6.2])loose('#7c8890',GLASS,()=>box(P,s-.5,s+.5,14.75,15.02,-2.3,-3.1));loose('#3a3e42',IRON,()=>{for(let s=-10.6;s<10.7;s+=1.52)if(a!==180||Math.abs(s)>4.8&&Math.abs(s+.0)<11){const e=Math.min(s+1.52,10.7);if(a===180&&s<0&&e>-4.7)continue;k.beam(P(s,14.5,-.1),P(e,14.5,-.1),.035);k.beam(P(s,14.2,-.1),P(s,14.5,-.1),.035)}})}
  }
  /** Shared by the corner towers and the bay: plinth, string courses, the small crenels and the storey of niches. */
  function round_(c,turn,r,big,lower,upper,{n,glass,merlons,half=180,rest}){
    const P=round(c,r,turn),Q=round(c,big,turn),e=half*D,s0=-e*r,s1=e*r,q0=-e*big,q1=e*big,m=Math.round(half/5)
    u({ink:GREY,kind:PLASTER,loose:'roof'},()=>mould(Q,q0,q1,[[.17,.45],[.13,1.6],[0,1.74]],m));u({ink:'#8f8b80',kind:RUBBLE,loose:'roof'},()=>mould(Q,q0,q1,[[.26,-1.5],[.24,.45],[.17,.5]],m))
    u(wash,()=>{drum(c,big,1.7,BELT-.14,windows(Q,lower),{turn});drum(c,r,BELT-.14,13.6,windows(P,upper,false),{turn})})
    loose(PALE,PLAIN,()=>mould(Q,q0,q1,[[0,6.3],[.1,6.38],[.12,6.6]],m));loose(LEDGE,PLAIN,()=>mould(Q,q0,q1,[[.12,6.6],[.13,6.66],[r-big,BELT+.04]],m))
    loose(PALE,PLAIN,()=>{const w=round(c,r,turn);mould(w,s0,s1,[[0,11.42],[.05,11.45],[.05,11.6],[.02,11.63],[.02,11.72],[.06,11.76],[.06,12.12],[0,12.12]],m);if(rest!=='plain'){const a=Math.round(half/7.5);for(let i=0;i<a;i++)box(w,s0+(s1-s0)*(i+.2)/a,s0+(s1-s0)*(i+.75)/a,12.1,12.42,.06)}})
    string(P,s0,s1,13.95,m)
    const count=Math.round(half/180*n),first=-(count-1)/2
    if(half<180)u({...wash,loose:'roof'},()=>drum(c,r,13.6,18.1,arcade(P,r,n,14.5,first,glass,count),{inner:r-.55,turn,half}));else u(wash,()=>drum(c,r,13.6,18.1,arcade(P,r,n,14.5,first,glass,count),{turn}))
    string(P,s0,s1,16.32,m);crown(c,r,.3,merlons,{y0:16.72,y1:17.62,y2:18.2,top:19.12,turn,from:half<180?-Math.round(half/360*merlons):0,to:half<180?Math.round(half/360*merlons)+1:merlons})
  }
  function corner(a,b){
    // The large windows look along the diagonal and to both sides.
    const c=L(a*A,b*A),turn=b<0?a<0?45:315:a<0?135:225,r=2.25,big=2.5,at=q=>[-75,0,75].map(g=>g*D*q)
    round_(c,turn,r,big,at(big).map(s=>[s,2.37,5.22]),at(r).map(s=>[s,BELT+.06,10.24]),{n:12,glass:i=>i%3===2,merlons:22})
    u({ink:'#83898c',kind:PLAIN,loose:'roof'},()=>k.cone(...c,2.1,2.1,18.1,18.38,28));loose(IRONS,IRON,()=>k.cone(...c,.025,.012,18.3,21.2,5))
  }
  function bay(){
    const c=L(0,A),r=4.15,big=4.4,at=q=>[-45,0,45].map(g=>g*D*q);round_(c,180,r,big,at(big).map(s=>[s,2.37,5.22]),at(r).map(s=>[s,BELT+.06,11.35]),{n:24,glass:()=>false,merlons:34,half:98,rest:'plain'})
    u({ink:ROOF,kind:PLAIN,loose:'roof'},()=>k.cone(...c,3.7,3.7,13.6,15.5,30))
  }
  function tower(){
    const r=4.95,inner=3.3,around=[-90,0,90,180],P=round(C,r,0),O=y=>[-11,0,11].flatMap(d=>around.map(a=>({s:(a+d)*D*r,y0:y,top:y+1.6,r:.27,steps:[[.27,.34]],n:8,back:{ink:'#39434b',kind:GLASS}}))),e=Math.PI*r,m=60
    const Q=round(C,r,45),trio=y=>O(y).map(w=>({...w,s:w.s-45*D*r})).map(w=>({...w,s:w.s<-e?w.s+2*e:w.s}))
    u(wash,()=>{let y0=EAVE;for(const [y1,sill] of [[17.95,null],[22.05,18.02],[26.1,22.12],[29.98,26.18]]){drum(C,r,y0,y1,sill?trio(sill):[],{inner,turn:45});y0=y1}drum(C,r,29.98,34.6,arcade(round(C,r,7.5),r,24,30.22,-11.5,i=>i%2===0),{inner,turn:7.5})})
    // Each group of three windows has its bars and its ledge.
    for(const y of [18.02,22.12,26.18]){string(P,-e,e,y,m,.1);for(const w of O(y))loose('#4a4e50',PLAIN,()=>{bar(P,w.s-.013,w.s+.013,y,y+1.56,-.3);for(const v of [.35,.7,1.05,1.35])bar(P,w.s-.25,w.s+.25,y+v-.013,y+v+.013,-.3)})}
    string(P,-e,e,30.03,m,.14);string(P,-e,e,32.4,m,.1);loose(LEDGE,PLAIN,()=>mould(P,-e,e,[[.02,16.4],[.1,16.45],[0,16.85]],m))
    crown(C,r,.38,40,{y0:32.95,y1:33.95,y2:34.65,top:35.72})
    // The platform with its rail, the roof over the stairs, the mast with its vane.
    u({ink:'#cfcabb',kind:PAVING,loose:'roof'},()=>{k.cone(...C,4.75,4.75,34.55,35,44)})
    loose(IRONS,IRON,()=>{const q=(i,y)=>{const a=i/44*Math.PI*2;return [C[0]+Math.sin(a)*4.55,y,C[1]-Math.cos(a)*4.55]};for(let i=0;i<44;i++){k.beam(q(i,36.12),q(i+1,36.12),.12,.05);k.beam(q(i,35.6),q(i+1,35.6),.035);if(i%2===0)k.beam(q(i,35),q(i,36.1),.05)}})
    const h=(a,b,y)=>{const [x,z]=L(a,b);return [x,y,z]};loose('#3d4a4c',GLASS,()=>{const a0=-3.6,a1=-1.7,b0=.4,b1=2.9,f=[h(a0,b0,35),h(a1,b0,35),h(a1,b1,35),h(a0,b1,35)],g=[h(a0,b0,35.4),h(a1,b0,35.4),h(a1,b1,37),h(a0,b1,37)];const face=(a,b,c,d)=>{k.quad(a,b,c,d);k.quad(d,c,b,a)};face(f[0],f[1],g[1],g[0]);face(f[1],f[2],g[2],g[1]);face(f[2],f[3],g[3],g[2]);face(f[3],f[0],g[0],g[3]);face(...g)})
    loose('#6f7678',IRON,()=>{k.cone(...C,.09,.06,35,39.4,8);k.cone(...C,.3,.3,35,35.12,10);k.beam([C[0]-.5,37.9,C[1]],[C[0]+.4,37.9,C[1]],.05);k.beam([C[0]-.5,37.3,C[1]],[C[0]-.5,38.6,C[1]],.03)})
    loose('#b99a3f',IRON,()=>{k.cone(...C,.05,.2,39.4,39.6,10);k.cone(...C,.2,.05,39.6,39.8,10);for(const a of [0,90,180,270])k.beam([C[0],40.05,C[1]],[C[0]+Math.sin(a*D)*.55,40.05,C[1]-Math.cos(a*D)*.55],.03);k.beam([C[0],39.8,C[1]],[C[0],40.7,C[1]],.035);k.beam([C[0]-.6,40.45,C[1]-.3],[C[0]+.6,40.75,C[1]+.3],.04);const f=[[.3,40.6,.15],[.85,40.72,.42],[.85,41.05,.42],[.3,40.92,.15]].map(([a,y,b])=>[C[0]+a,y,C[1]+b]);k.quad(...f);k.quad(...f.reverse())})
    for(const [a,b,g] of [[2.6,-2.2,0],[3.1,1.4,80],[-1.2,-3.7,330],[.9,3.6,170]]){const [x,z]=L(a,b);p.person(x,z,g,{y:35,coat:['#7a4a42','#4a5f74','#6d7350','#8a7a5a'][Math.round(Math.abs(a))%4]})}
  }
  function stairs(){
    // Broad steps between two blocks with the hounds, and a terrace on either side.
    const n=11,v1=-15.2,v0=-18.35,y=1.72
    u({ink:STEP,kind:PAVING,loose:'roof'},()=>{k.solid([[-2.25,-A],[-2.25,v1],[2.25,v1],[2.25,-A]].map(q=>L(...q)),-1.2,y);for(let i=0;i<n;i++){const v=v0+(v1-v0)*i/n;k.solid([[-2.25,v],[2.25,v],[2.25,v1+.05],[-2.25,v1+.05]].map(q=>L(...q)),-1.2,y*(i+1)/(n+1))}})
    for(const e of [-1,1]){
      const r=(a,b,c,d)=>[[e*a,c],[e*b,c],[e*b,d],[e*a,d]].map(q=>L(...q))
      u({ink:GREY,kind:RUBBLE,loose:'roof'},()=>{k.solid(r(2.25,6.4,-17.1,-A),-1.2,1.02);k.solid(r(5.95,6.4,-17.1,-A),1,1.5);k.solid(r(3.1,6.4,-17.1,-16.7),1,1.5)})
      u({ink:'#b5b2a5',kind:PLASTER,loose:'roof'},()=>k.solid(r(2.25,3.15,-18.45,-15.9),-1.2,1.02));loose('#c6c3b6',PLAIN,()=>{k.solid(r(2.17,3.23,-18.53,-15.85),1.02,1.14);k.solid(r(3.05,6.5,-17.18,-16.62),1.5,1.6);k.solid(r(5.87,6.5,-17.18,-A),1.5,1.6)})
      const [x,z]=L(e*2.7,-17.1);hound(x,z,NW)
      const [a,b]=L(e*4.5,-15);p.tree(a,b,{y:1,h:3.1,kind:'cypress',ink:'#3f5638'})
    }
    const rail=(a,b,q)=>{const [x,z]=L(0,a);return [x,b+q,z]};loose(IRONS,IRON,()=>{k.beam(rail(v0,.15,.9),rail(v1,y,.9),.06);for(const q of [0,.5,1])k.beam(rail(v0+(v1-v0)*q,.15+(y-.15)*q,0),rail(v0+(v1-v0)*q,.15+(y-.15)*q,.9),.05)})
  }
  /** A seated hound, looking towards the bearing given. */
  function hound(x,z,turn){
    const f=frame(x,z,turn),q=(a,b,y)=>[f.x+a*f.ux-b*f.uz,1.14+y,f.z+a*f.uz+b*f.ux]
    /** A round body through [along, across, up, radius]. */
    const limb=(l,n=8)=>{const ring=l.map(([a,b,y,r],i)=>{const [p0,p1]=[l[Math.max(0,i-1)],l[Math.min(l.length-1,i+1)]],d=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],h=Math.hypot(...d),t=d.map(v=>v/h),s=Math.hypot(t[0],t[2])||1,m=[-t[2]/s,0,t[0]/s],w=[t[1]*m[2]-t[2]*m[1],t[2]*m[0]-t[0]*m[2],t[0]*m[1]-t[1]*m[0]];return Array.from({length:n},(_,j)=>{const g=j/n*Math.PI*2,c=Math.cos(g)*r,e=Math.sin(g)*r;return q(a+m[0]*c+w[0]*e,b+m[1]*c+w[1]*e,y+m[2]*c+w[2]*e)})});for(let i=1;i<ring.length;i++)for(let j=0;j<n;j++){const e=(j+1)%n;k.quad(ring[i-1][j],ring[i-1][e],ring[i][e],ring[i][j]);k.quad(ring[i][j],ring[i][e],ring[i-1][e],ring[i-1][j])}}
    loose(BRONZE,IRON,()=>{
      limb([[-.42,0,.04,.1],[-.46,0,.2,.25],[-.32,0,.42,.27],[-.1,0,.66,.24],[.06,0,.86,.21],[.14,0,1.02,.17],[.2,0,1.14,.15]],10);limb([[.1,0,1.12,.1],[.2,0,1.2,.16],[.32,0,1.19,.13],[.46,0,1.13,.09],[.52,0,1.12,.03]],9)
      for(const s of [-1,1]){limb([[.04,s*.14,.72,.12],[.14,s*.14,.42,.075],[.15,s*.14,.1,.06],[.26,s*.14,.05,.055],[.3,s*.14,.04,.02]],7);limb([[-.42,s*.2,.3,.16],[-.2,s*.24,.3,.13],[-.1,s*.24,.12,.07],[.08,s*.24,.06,.055],[.12,s*.24,.05,.02]],7);limb([[.12,s*.11,1.3,.05],[.1,s*.17,1.2,.05],[.12,s*.18,1.1,.015]],5)}
      limb([[-.6,0,.08,.05],[-.75,.12,.05,.04],[-.7,.3,.05,.02]],5)
    })
  }
  /** Seen only in the cut: the hollow tower with its stairs, and plain rooms. */
  function inside(){
    const room=(ring,y0,y1,ink)=>u({ink,kind:PLASTER},()=>k.solid(ring,y0,y1,{inside:true})),b=12.3
    for(const s of [-1,1])for(const [y0,y1,ink] of [[1.95,6.2,s<0?'#d8c9a8':'#c9b7a0'],[6.95,13.1,s<0?'#b98a7a':'#cdbf9f']])room([[s*5.6,-9],[s*b,-9],[s*b,9],[s*5.6,9]].map(q=>L(...q)),y0,y1,ink)
    u({part:'room',loose:true},()=>{
      const steps=154,r=3.3,y0=1.95,y1=35,h=(y1-y0)/steps,turns=4*360,q=(a,e,y)=>{const g=(NW+180+a)*D;return [C[0]+Math.sin(g)*e,y,C[1]-Math.cos(g)*e]},a=i=>turns*i/steps,r0=2.35,r1=3.29,two=(...l)=>{k.quad(...l);k.quad(...l.reverse())}
      u({ink:'#4a4f52',kind:IRON},()=>{for(let i=0;i<steps;i++){const y=y0+h*(i+1),g=a(i),e=a(i+1)+.8;two(q(g,r0,y),q(g,r1,y),q(e,r1,y),q(e,r0,y));two(q(g,r0,y-h),q(g,r1,y-h),q(g,r1,y),q(g,r0,y));two(q(g,r0,y-h-.05),q(e,r0,y-.05),q(e,r0,y+.04),q(g,r0,y+.04))}})
      u({ink:'#2f3335',kind:IRON},()=>{for(let i=0;i<steps;i++){const y=y0+h*(i+1);k.beam(q(a(i+.5),r0+.03,y),q(a(i+.5),r0+.03,y+.95),.035);k.beam(q(a(i),r0+.03,y+.55),q(a(i+1),r0+.03,y+h+.55),.025)}});u({ink:'#6a4a30',kind:WOOD},()=>{for(let i=0;i<steps;i++)k.beam(q(a(i+.5),r0+.03,y0+h*(i+1)+.97),q(a(i+1.5),r0+.03,y0+h*(i+2)+.97),.08,.06)})
      u({ink:'#39434b',kind:GLASS},()=>{for(const y of [18.02,22.12,26.18])for(const g of [0,90,180,270])for(const d of [-11,0,11]){const w=4,b=g+d;two(q(b-w,r-.01,y+.05),q(b+w,r-.01,y+.05),q(b+w,r-.01,y+1.5),q(b-w,r-.01,y+1.5))}})
    })
  }
  function yard(){
    // Benches along the forecourt, guests, and the tables beside the bay.
    const bench=(x,z,a)=>{const f=frame(x,z,a),y=ground(x,z);loose('#7a6246',WOOD,()=>{for(const b of [-.16,.02,.2]){const [q,w]=[-.8,.8].map(e=>[f.x+e*f.ux-b*f.uz,y+.46,f.z+e*f.uz+b*f.ux]);k.beam(q,w,.14,.05)}});loose('#4a4c4e',IRON,()=>{for(const e of [-.6,.6]){const x1=f.x+e*f.ux,z1=f.z+e*f.uz;k.beam([x1,y,z1],[x1,y+.44,z1],.1,.3)}})}
    for(const [x,z,a] of [[-25.5,-24.3,64],[-21.9,-25.6,64],[-9.5,-29.6,74],[-6.9,-30.5,74],[-3.9,-31.4,74],[5,-33.2,74],[7.7,-34.1,74],[10.7,-35,74],[36.9,-10.2,155],[36,-12.1,155],[35.1,-14,155]])bench(x,z,a)
    for(const [i,[a,b]] of [[11.4,17.6],[14,17.8],[8.8,18.6],[12.6,20.3],[9.9,21.2]].entries()){const [x,z]=L(-a,b),y=ground(x,z);loose('#8a5a3c',WOOD,()=>{k.cone(x,z,.45,.45,y+.7,y+.75,12);k.cone(x,z,.05,.05,y,y+.7,6);for(const g of [0,120,240]){const c=x+Math.sin(g*D)*.85,d=z-Math.cos(g*D)*.85;k.cone(c,d,.2,.2,y+.42,y+.47,8);k.beam([c,y,d],[c,y+.42,d],.06)}});if(i%2)loose('#e8e2d2',PLAIN,()=>{k.cone(x,z,.03,.03,y+.7,y+2.5,5);k.cone(x,z,1.5,.04,y+2.2,y+2.75,8);k.cone(x,z,.04,1.5,y+2.74,y+2.2,8)})}
    for(const [a,b,g] of [[1.2,-20.5,330],[2,-20.9,320],[-5,-22,150],[8,-19.5,200],[-17.5,3,30],[16.8,-5,250],[-9.5,19.4,60]]){const [x,z]=L(a,b);p.person(x,z,g)}
  }
}
/** The gravel around the lodge, after the map and the aerial picture. */
const YARD=[[22.8,-37.7],[15.4,-35.8],[14.3,-37.5],[-14.1,-29.5],[-29.8,-26.4],[-34.7,-19.7],[-36.8,-17],[-12.5,35.7],[23.3,16.3],[23.8,17.3],[33.6,11.9],[33,10.9],[43.4,5.4],[41.6,2.2],[38.8,-2.7],[28.4,-21.4],[30.2,-22.3],[32,-21.7],[33.2,-23.6],[34,-26.3],[34,-29.4],[33.2,-32],[31.8,-34.1],[30.3,-35.5]]

/** Kept free of trees, so that the entrance front can be seen from a distance. */
const VIEW=[[-29,-27],[14,-36],[-22,-88],[-78,-78],[-76,-46]]

export const castle=surveyed({
  id:'granitz',name:['Granitz Hunting Lodge','Jagdschloss Granitz'],place:['Germany','Deutschland'],spot:[13.62729,54.38057],zero:106.5,survey:150,reach:170,office:'mv',
  look:{wall:['#d9927f',PLASTER],roof:['#575d64',PLAIN],trim:'#e6d6c8',windows:{kind:'rect',wide:1,high:1.7,every:3,story:3.4,frame:'#efe9dc'},eaves:.4,finial:0,chimneys:false,parts:[[...L(8,8),{skip:true}],[-19,17,{wall:['#6b5847',WOOD],windows:null,name:['Pavilion','Pavillon'],text:['A small building with six sides beside the lodge.','Ein kleiner sechseckiger Bau neben dem Schloss.']}],[8,-118,{name:['Granitzhaus','Granitzhaus'],text:['The former inn of the lodge, on the way up from the road. Its windows are set by rule.','Das ehemalige Gasthaus des Schlosses am Weg herauf von der Straße. Seine Fenster sind nach Regeln gesetzt.']}]]},
  more,woods:[260,.06],park:90,clear:(x,z)=>within(YARD,x,z)||within(VIEW,x,z),
  sun:[292,32],home:[[-.5,17,-2],318,12,82],mini:{view:[[0,14,0],318,24,92],foot:-3},cover:[[-.5,18,-2],318,11,80],table:[-2,-2,28,318],
  cuts:[[['Through the tower','Durch den Turm'],[-V[0],-V[1]],+(-V[0]*C[0]-V[1]*C[1]).toFixed(3),[[-.2,17,-1],NW,7,62]]],
  about:['The lodge is drawn by hand. Its outline, roof and towers follow the official surface model of today, windows, ledges and battlements were measured in photographs of the entrance front, the west corner and from the air. The front to the north-east is only partly visible in them and is drawn like the one opposite. The doors, the terraces beside the stairs and the hounds are simplified. In the cut, the stairs have their 154 iron steps in four turns, but the width inside the tower is estimated and the rooms are only indicated. Trees follow the survey, the one or other beside the forecourt is left out.','Das Schloss ist von Hand gezeichnet. Umriss, Dach und Türme folgen dem amtlichen Oberflächenmodell von heute, Fenster, Gesimse und Zinnen sind in Fotografien der Eingangsseite, der Westecke und aus der Luft gemessen. Die Seite nach Nordosten ist darin nur teilweise zu sehen und wie die gegenüberliegende gezeichnet. Türen, Terrassen neben der Treppe und Hunde sind vereinfacht. Im Schnitt hat die Treppe ihre 154 Eisenstufen in vier Windungen, die lichte Weite des Turms ist aber geschätzt, und die Räume sind nur angedeutet. Die Bäume folgen der Vermessung, der eine oder andere am Vorplatz fehlt.'],
  stages:[[2025,['Today','Heute'],['The lodge of 1837 to 1846 on the Tempelberg, the highest hill of the Granitz forest between Binz and Sellin. It is a museum of the state of Mecklenburg-Vorpommern.','Das Schloss von 1837 bis 1846 auf dem Tempelberg, der höchsten Erhebung im Wald der Granitz zwischen Binz und Sellin. Es ist ein Museum des Landes Mecklenburg-Vorpommern.']]],
  sights:[[['Entrance and hounds','Eingang und Hunde'],[-6.5,4,-15.5],325,8,19],[['Clock and tracery','Uhr und Maßwerk'],[-6,9.5,-12.5],330,4,17],[['Central tower','Mittelturm'],[-.2,30,-1],300,8,34],[['Round bay','Runder Vorbau'],[5.6,9,11],190,8,28,undefined,[165,35]],[['West corner','Westecke'],[-13,10,-5],288,5,30],[['Over the forest','Über dem Wald'],[0,14,-2],230,24,150]],
  story:[['A small hunting house stood on the Tempelberg from 1726. Prince Wilhelm Malte I of Putbus, who had already founded the town of Putbus and its theatre, wanted something grander for his guests. The Berlin architect Johann Gottfried Steinmeyer began the lodge in 1837, a square with round towers after castles in northern Italy. It was finished in 1846 and is said to have cost about 100,000 thalers.','Auf dem Tempelberg stand seit 1726 ein kleines Jagdhaus. Fürst Wilhelm Malte I. zu Putbus, der schon die Stadt Putbus und ihr Theater gegründet hatte, wollte für seine Gäste etwas Größeres. Der Berliner Architekt Johann Gottfried Steinmeyer begann das Schloss 1837, ein Quadrat mit runden Türmen nach Kastellen in Norditalien. 1846 war es fertig und soll etwa 100.000 Taler gekostet haben.'],
    ['The tower in the middle came from Karl Friedrich Schinkel and was built in 1844, three years after his death. Its stairs are a masterpiece of Prussian iron casting: 154 pierced steps of the Berlin works of Franz Anton Egells hold on to the wall alone and leave the middle open. They were put in from October 1845.','Der Turm in der Mitte stammt von Karl Friedrich Schinkel und wurde 1844 gebaut, drei Jahre nach dessen Tod. Seine Treppe ist ein Meisterwerk des preußischen Eisengusses: 154 durchbrochene Stufen aus der Berliner Fabrik von Franz Anton Egells halten sich allein an der Wand und lassen die Mitte frei. Eingebaut wurden sie ab Oktober 1845.'],
    ['When the palace of Putbus burned in December 1865, the family lived here until 1874. The view from the tower drew visitors early: 22,400 came in 1905. The house of Putbus owned the lodge until 1945. Afterwards up to 150 people found shelter in it, and most of the furniture was lost. It became a museum in the 1960s and has been restored in several steps since the 1980s.','Als im Dezember 1865 das Schloss in Putbus brannte, wohnte die Familie bis 1874 hier. Der Blick vom Turm zog früh Besucher an: 1905 kamen 22.400. Bis 1945 gehörte das Schloss dem Haus Putbus. Danach fanden bis zu 150 Menschen darin Unterkunft, und die meisten Möbel gingen verloren. In den 1960er-Jahren wurde es Museum, seit den 1980er-Jahren wurde es in mehreren Schritten restauriert.']],
  sources:[['Landesmuseum Mecklenburg-Vorpommern: cast-iron winding staircase','https://www.landesmuseum-mv.de/en/exhibit/castiron-winding-staircase'],['Rügen: Jagdschloss Granitz','https://www.ruegen.de/kultur-und-kulinarik/architektur/jagdschloss-granitz'],['Gutshäuser und Schlösser: Jagdschloss Granitz','https://gutshaeuser.de/schloesser/jagdschloss_granitz'],['Muttländer: Jagdschloss Granitz','https://www.muttlaender.de/2019/02/zwischen-sund-und-kap-arkona-42.html']]
})
