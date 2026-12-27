import {pave,surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {area,ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,rect,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. 0 is the court, the floor of the moat lies at -4. The
// fronts are faces between two points of the map, from left to right as seen from outside: W to the town, S to the south, SE to the
// street, E, N to the garden; CN, CS, CW and CE look into the court. K is the frame of the chapel, u towards its choir.
const STONE='#e8dcc0',TRIM='#eee4cc',BRICKS='#c2846d',OLD='#d8ccb0',WORN='#c4b899',METAL='#9ca79f',ZINC='#bcc3c6',DOME='#b3ab98',VOID='#2f3032',PAVE='#d2c6ae',WHITE='#e9e6dc',LEAD='#7f8993'
const BARE=[[[-72,46],[-57,-33],[-46,-40],[-26,-39],[54,-65],[71,-65],[70,20],[-13,69],[-53,63]]]
const MOAT=[[69.5,-63.9],[69.1,19.1],[-13,67.6],[-51.9,61.5],[-70.9,46.1],[-56.8,-32.1],[-45.5,-39.2],[-26.3,-38.3],[53.5,-64]]
const GRAVEL=[[[-72,-108],[90,-108],[90,-74],[52,-73],[14,-61],[-32,-46],[-26,-40],[-56,-34],[-72,-56]],[[-28,-3],[33,-24],[37,-20],[37,0],[-9,26],[-27,24]]]
const TOWN=[[[-125,-60],[-72,-56],[-57,-33],[-62,-4],[-72,47],[-53,63],[-13,69],[70,20],[92,14],[92,24],[8,72],[-6,80],[-10,125],[-30,125],[-60,80],[-90,56],[-125,20]]]
const POOL=[-59.2,-88.2]
const U={W:face([-41.2,-9.5],[-49.2,35.5]),S:face([-49.5,38.3],[-34.6,41.2]),SE:face([3,30.8],[50.6,2.3]),E:face([51.2,1.8],[51.2,-42.6]),N:face([50,-43.6],[-22,-21.4])}
const C={CN:face([-21.5,-4.6],[29,-22]),CS:face([36,-1.8],[-9.5,25.8]),CW:face([-28.9,19],[-24.7,-2]),CE:face([36.2,-21.5],[36.2,-1])}
const LOW=2.3,DEEP=1.1,BACK=1.7
const K=turned(-20,32.4,96.5)
const story=(name,text)=>({item:{name,text}}),range=(n,a,e)=>Array.from({length:n},(_,i)=>a+i*e),out=r=>area(r)<0?r:[...r].reverse()
/** Where two fronts meet, each moved outwards by o and p. */
const meet=(f,o,g,p)=>{const [a,b]=f.at(0,o),[c,d]=g.at(0,p),q=f.d[0]*g.d[1]-f.d[1]*g.d[0],t=((c-a)*g.d[1]-(d-b)*g.d[0])/q;return [a+f.d[0]*t,b+f.d[1]*t]}
/** The palace as one ring around its open side at the chapel; o: how far the outer fronts stand before the buttresses above. */
const body=o=>[meet(U.W,o,U.N,o),meet(U.N,o,U.E,o),meet(U.E,o,U.SE,o),U.SE.at(0,o),[-3.6,31.6],C.CS.at(C.CS.long,-BACK),meet(C.CS,-BACK,C.CE,-BACK),meet(C.CE,-BACK,C.CN,-BACK),meet(C.CN,-BACK,C.CW,-BACK),C.CW.at(0,-BACK),[-31.6,25.6],[-32.8,30],[-33.6,37],U.S.at(U.S.long,o),meet(U.S,o,U.W,o)]
const onto=(f,x,z)=>{const [a,b]=f.at(0);return (x-a)*f.d[0]+(z-b)*f.d[1]}

function more(k,ground,p,data){
  for(const r of [...GRAVEL,...TOWN])pave(data,r,(x,z)=>Math.hypot(x-POOL[0],z-POOL[1])<12)
  panes(k,data)
  k.using({ink:STONE,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:METAL,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:METAL,lead:LEAD}),t=tools(k,m,o)
    for(const part of [court,palace,towers,donjon,gate,chapel,moat,garden])part(k,m,o,t,ground)
  })
}

/** Windows of the houses around as flat panes, with a pale frame on the near ones: light enough for a whole town. */
function panes(k,data){
  for(const b of data){if(b.skip)continue;for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue
    const r=rings[0],low=Math.min(...r.map(p=>p[1])),a=r.filter(p=>p[1]<low+1.2),top=Math.min(...r.filter(p=>p[1]>=low+1.2).map(p=>p[1]));if(a.length<2||!(top>low+3))continue
    let [p,q]=a,far=0;for(const c of a)for(const d of a){const l=Math.hypot(c[0]-d[0],c[2]-d[2]);if(l>far){far=l;[p,q]=[c,d]}}
    if(far<2.6)continue
    let n=[0,0];r.forEach((c,i)=>{const d=r[(i+1)%r.length];n=[n[0]+(c[1]-d[1])*(c[2]+d[2]),n[1]+(c[0]-d[0])*(c[1]+d[1])]});const e=[(q[0]-p[0])/far,(q[2]-p[2])/far];if(-e[1]*n[0]+e[0]*n[1]<0)[p,q]=[q,p]
    const f=face([p[0],p[2]],[q[0],q[2]]),near=Math.hypot(p[0],p[2])<125,c=Math.max(1,Math.round(far/(near?3.3:4.2))),floors=Math.floor((top-low-.6)/3.2)
    if(Math.hypot(p[0],p[2])>215)continue
    const pane=(u,y,w,h,o)=>{const [x,z]=f.at(u-w/2,o),[X,Z]=f.at(u+w/2,o);k.quad([x,y,z],[X,y,Z],[X,y+h,Z],[x,y+h,z])}
    for(let i=0;i<c;i++)for(let j=0;j<floors;j++){const u=(i+.5)*far/c,y=low+1+j*(top-low-.6)/floors;if(near)k.using({ink:'#f0ebdf',kind:PLAIN,loose:true},()=>pane(u,y-.14,1.36,1.98,.03));k.using({ink:'#4a5258',kind:GLASS,loose:true},()=>pane(u,y,1.05,1.7,.05))}
  }}
}

function tools(k,m,o){
  const {loose,block}=m,{spot}=o
  /** Piers with round arches between them, one plate d thick behind the face f. bays: [[from, to]] of the openings. */
  const screen=(f,bays,y0,spring,top,d,ink=STONE)=>{
    const L=f.long,ring=[[-L/2,y0]]
    for(const [a,b] of bays){const c=(a+b)/2-L/2,r=(b-a)/2,rise=Math.min(r,top-spring-.55);ring.push([c-r,y0]);for(let i=0;i<=10;i++){const t=Math.PI*(1-i/10);ring.push([c+Math.cos(t)*r,spring+Math.sin(t)*rise])}ring.push([c+r,y0])}
    ring.push([L/2,y0],[L/2,top],[-L/2,top]);k.using({ink,kind:ASHLAR},()=>k.plate(f.frame(L/2,-d/2),ring,[],d))
  }
  /** The brick ring around an arch of a screen. */
  const ringed=(f,[a,b],spring,top,t=.26,ink=BRICKS)=>loose(ink,BRICK,()=>{const c=(a+b)/2,r=(b-a)/2,h=Math.min(r,top-spring-.55),n=9,q=(i,e)=>{const s=Math.PI*(1-i/n);return spot(f,c+Math.cos(s)*(r+e),.04,spring+Math.sin(s)*(h+e))};for(let i=0;i<n;i++)k.quad(q(i,0),q(i+1,0),q(i+1,t),q(i,t))})
  /** A window with a round top in a brick frame, under a pediment ('tri', 'arc'), a hood or nothing. */
  const win=(f,u,y,w,h,{top,ink=BRICKS,bars=[2,4,WHITE],t=.3,kind='round'}={})=>{
    const open=m.lights(f,u,y,{n:1,w,h,over:false,kind,deep:.3,sill:false,bars}),s=y+h-w/2,e=w/2+t+.12
    loose(ink,BRICK,()=>{kind==='round'?m.arch(f,u,y,s,w/2+.02,t,.08,6):[-1,1].forEach(d=>block(f,u+d*(w/2+t/2)-t/2,u+d*(w/2+t/2)+t/2,y,y+h,.08))
      if(top){block(f,u-e,u+e,y+h+t+.12,y+h+t+.3,.2);if(top==='tri')for(const d of [-1,1])k.beam(spot(f,u+d*e,.12,y+h+t+.36),spot(f,u,.12,y+h+t+.95),.2,.16);if(top==='arc')for(let i=0;i<4;i++){const q=j=>{const a=Math.PI*(1-j/4);return spot(f,u+Math.cos(a)*e,.12,y+h+t+.34+Math.sin(a)*.5)};k.beam(q(i),q(i+1),.2,.16)}}})
    return open
  }
  /** A balustrade with a pier at its beginning and slim balusters of few faces. */
  const rail=(f,u0,u1,y,{h=1.05,step=.6,out:at=0,pier=.42}={})=>loose(TRIM,PLAIN,()=>{
    block(f,u0,u1,y,y+h*.16,at+.13,at-.13);block(f,u0,u1,y+h*.84,y+h,at+.16,at-.16);block(f,u0-pier/2,u0+pier/2,y,y+h+.04,at+.19,at-.19)
    const n=Math.max(1,Math.round((u1-u0-pier)/Math.max(.5,step)));for(let i=0;i<n;i++){const [x,z]=f.at(u0+pier/2+(i+.5)*(u1-u0-pier)/n,at);k.cone(x,z,.05,.12,y+h*.16,y+h*.42,3,{under:false,over:false});k.cone(x,z,.12,.05,y+h*.42,y+h*.84,3,{under:false,over:false})}
  })
  const vase=([x,z],y,h=1.35)=>loose(TRIM,PLAIN,()=>{k.cone(x,z,.2,.12,y,y+h*.25,5,{under:false,over:false});k.cone(x,z,.12,.28,y+h*.25,y+h*.6,5,{over:false,under:false});k.cone(x,z,.28,.02,y+h*.6,y+h,5,{under:false})})
  /** Balustrade with a pier at each place of `us`, vases on them and a shell between; spout: gargoyles below. */
  const crown=(f,us,y,{h=1.05,vases=true,shells=true,spout=true,step=.5,at=-.12}={})=>{
    for(let i=0;i<us.length-1;i++)if(us[i+1]-us[i]>.8)rail(f,us[i],us[i+1],y,{h,step,out:at})
    if(vases)for(const u of us)vase(f.at(u,at),y+h)
    if(shells)loose(TRIM,PLAIN,()=>{for(let i=0;i<us.length-1;i++)if(us[i+1]-us[i]>2.4){const u=(us[i]+us[i+1])/2;block(f,u-.34,u+.34,y,y+h+.05,at+.14,at-.14);const [x,yy,z]=spot(f,u,at,y+h);k.cone(x,z,.4,.12,yy,yy+.45,5,{under:false})}})
    if(spout)loose(OLD,PLAIN,()=>{for(const u of us)k.beam(spot(f,u,-.1,y-.45),spot(f,u,1.05,y-.3),.2,.24)})
  }
  const string=(f,list,a=0,b=f.long,ink=TRIM)=>loose(ink,PLAIN,()=>{for(const [y,h,e] of list)block(f,a,b,y,y+h,e,-.1,e*.5)})
  const chim=([x,z],turn,y0,y1,l=3.6,w=1)=>{const g=frame(x,z,turn);k.using({ink:'#bd8a78',kind:BRICK},()=>{k.solid(rect(g,l+.3,w+.3),y0,y0+(y1-y0)*.3);k.solid(rect(g,l,w),y0,y1-.4)});loose(OLD,PLAIN,()=>{k.solid(rect(g,l+.36,w+.36),y1-.5,y1-.2);k.solid(rect(g,l+.1,w+.1),y1-.2,y1)});loose('#7fa79b',PLAIN,()=>{const n=Math.round(l/.8);for(let i=0;i<n;i++){const c=(i+.5)/n*l-l/2;k.cone(x+c*g.ux,z+c*g.uz,.2,.17,y1-.05,y1+.35,6,{under:false})}})
    // The F of Francis I in raised bricks on both long sides.
    loose('#a8695a',PLAIN,()=>{for(const d of [-1,1]){const n=[-g.uz*d,g.ux*d],a=[x+n[0]*w/2,z+n[1]*w/2],r=[n[1],-n[0]],f=face([a[0]-r[0]*l/2,a[1]-r[1]*l/2],[a[0]+r[0]*l/2,a[1]+r[1]*l/2]);for(let i=0;i<3;i++){const u=(i+.5)*l/3-.3,y=y1-2.2;block(f,u,u+.13,y,y+1.3,.05);block(f,u,u+.6,y+1.17,y+1.3,.05);block(f,u,u+.42,y+.6,y+.73,.05)}}})}
  /** A drum with a stone dome in rings. */
  const dome=(x,z,r,y,h,{n=20,tip=1.3,ink=DOME}={})=>k.using({ink,kind:PLAIN},()=>{const c=7;k.cone(x,z,r+.28,r+.28,y-.25,y,n);for(let i=0;i<c;i++){const a=i/c*1.46,b=(i+1)/c*1.46;k.cone(x,z,(r+.12)*Math.cos(a)+.06,(r+.12)*Math.cos(b)+.06,y+h*Math.sin(a),y+h*Math.sin(b),n,{under:!i})}if(tip)vase([x,z],y+h-.05,tip)})
  return {screen,ringed,win,vase,crown,string,chim,dome,rail,holes:{low:[],mid:[],up:[]}}
}

/** Fronts: the bays of each, as places of the buttresses along the face, and where the high corner pavilions begin. */
const Wz=z=>(z+9.5)/45*U.W.long,Nx=x=>(50-x)/72*U.N.long,Ez=z=>1.8-z,Sx=x=>(x-3)/47.6*U.SE.long
const FRONTS=[
  {f:U.W,us:[-6.9,-3.9,.9,5.9,10.9,16,21,25.7,30.1].map(Wz),pairs:true,skip:1},
  {f:U.W,us:[Wz(30.1),Wz(35.3)],high:true,pairs:true},
  {f:U.S,us:[1.3,7.4,13.6],high:true,pairs:true},
  {f:U.SE,us:[3.2,...range(11,Sx(5.4)+.4,3.98).slice(1)].map(u=>u),mixed:true},
  {f:U.SE,us:[Sx(5.4)+.4+3.98*10,U.SE.long-3.3],high:true},
  {f:U.E,us:[2.6,6.4],high:true},{f:U.E,us:range(6,6.4,4.64)},{f:U.E,us:[29.6,34.6,39.9],high:true},
  {f:U.N,us:[Nx(48.2),Nx(45.4),Nx(41.3),Nx(37.1)],high:true},{f:U.N,us:range(6,Nx(37.1),(Nx(16.6)-Nx(37.1))/5)},{f:U.N,us:range(9,Nx(7.2),(Nx(-22.3)-Nx(7.2))/8)}]

/** The outer fronts: a base with arched windows, a parapet storey on machicolations, a terrace, and above it two rows of windows under round arches between buttresses. */
function palace(k,m,o,t){
  const {loose,block}=m,{low,mid,up}=t.holes,HP=.55
  k.using(story(['Palace of Francis I','Schloss Franz’ I.'],['From 1539 Pierre Chambiges rebuilt the castle for Francis I and kept its medieval outline. Brick frames the windows and arches in the walls of stone. The roof is a terrace of large stone slabs with a very gentle slope, one of the first of its kind in Europe.','Ab 1539 baute Pierre Chambiges die Burg für Franz I. neu und behielt ihren mittelalterlichen Umriss. Backstein rahmt Fenster und Bögen in den Mauern aus Stein. Das Dach ist eine sanft geneigte Terrasse aus großen Steinplatten, eine der ersten ihrer Art in Europa.']),()=>{
    for(const {f,us,high:tall,pairs,mixed,skip} of FRONTS){
      const g=f.part(0,f.long,-DEEP),b=f.part(0,f.long,LOW),a=f.part(0,f.long,LOW-.7),top=tall?25:21.5,spring=tall?22.3:19.3,bays=us.slice(0,-1).map((u,i)=>[u,us[i+1]])
      const s=f.part(us[0]-HP,us.at(-1)+HP),local=bays.map(([p,q])=>[p-us[0]+HP*2,q-us[0]])
      t.screen(s,local,9,spring,top,DEEP+.05);local.forEach(q=>t.ringed(s,q,spring,top,.2))
      t.string(s,[[16.45,.3,.2],[top-.42,.42,.35]])
      loose(TRIM,PLAIN,()=>{for(const u of us){block(f,u-HP-.08,u+HP+.08,9,9.7,.12);block(f,u-HP-.12,u+HP+.12,16.35,17,.28,-.1,.12);block(f,u-.34,u+.34,17,spring+1.2,.12)}})
      t.crown(f,us,top);bays.forEach(([p,q],i)=>{
        const u=(p+q)/2,slim=pairs&&!tall?2:1.65,w=Math.min(slim,q-p-1.6)
        if(q-p<2.6)return
        if(skip!==i)up.push(...t.win(g,u,10.1,w,slim===2?5.2:4.6,{top:slim===2?0:'tri'}));up.push(...t.win(g,u,17,w,tall?3.8:3.3,{top:tall?'tri':0,bars:[2,3,WHITE]}))
        loose(BRICKS,BRICK,()=>{for(const d of [p+HP+.02,q-HP-.22])block(g,d,d+.2,9.2,spring,.05)});t.string(g,[[16.4,.22,.12]],p+HP,q-HP,BRICKS)
        if(skip===i)return
        const two=pairs||mixed&&i===2
        for(const c of two?[u-.62,u+.62]:[u])mid.push(...m.lights(b,c,6.1,{n:1,w:two?.78:.95,h:1.75,over:false,kind:'rect',deep:.35,bars:[2,2,WHITE]}))
        low.push(...m.lights(a,u,.45,{n:1,w:1.15,h:2,over:false,kind:'round',deep:.4,bars:[2,3,WHITE]}))
      })
    }
    // The base, the parapet storey on its corbels and the body above.
    k.solid(body(LOW-.7),-5,4.4,{openings:low});k.solid(body(LOW),4.35,9,{openings:mid,top:['#cfc4ab',PAVING]});k.solid(body(-DEEP),8.9,21.5,{openings:up,top:['#c9c0ab',CLOTH]})
    for(const [n,f] of Object.entries(U)){
      const a=f.part(0,f.long,LOW-.7),b=f.part(0,f.long,LOW),from={W:9.6,S:2,SE:3.4,E:3.4,N:3.6}[n],to=f.long-{W:3.4,S:1.4,SE:3.4,E:3.4,N:1}[n]
      const spans=n==='W'?[[5,6.9],[12.6,to]]:n==='N'?[[from,Nx(16.6)-.6],[Nx(7.4)+.6,to]]:[[from,to]]
      for(const [p,q] of spans)m.frieze(a,p,q,4.15,{every:1.5,drop:1.15,out:.66,top:.3,ink:STONE})
      t.string(b,[[4.35,.3,.12],[8.6,.4,.3]]);const w=n==='W'?[Wz(-3.9)-1,...FRONTS[0].us.slice(3),to]:n==='N'?null:[from,...range(Math.max(1,Math.round((to-from)/4)),from,(to-from)/Math.max(1,Math.round((to-from)/4))).slice(1),to]
      const line=(us)=>t.crown(b,us,9,{shells:false,vases:false,at:-.18});w?line(w):[[from,Nx(16.6)-.4],[Nx(7.4)+.4,to]].forEach(([p,q])=>line(range(Math.round((q-p)/4.1)+1,p,(q-p)/Math.round((q-p)/4.1))))
      // Slim buttresses from the moat up to the corbels.
      if(n!=='W'&&n!=='S')loose(STONE,ASHLAR,()=>{for(let u=from+4;u<to-2;u+=8.2)if(n!=='N'||u<Nx(17.5)||u>Nx(6.5))block(a,u-.45,u+.45,-4.6,3.2,.7,-.1,1)})
    }
    // Corner pavilions rise one arch higher.
    const PAV=[
      [meet(U.N,-DEEP,U.E,-DEEP),U.N.at(Nx(37.1)+HP,-DEEP),[39.6,-28.4],[50.1,-28.4]],
      [[38.2,-4.6],[50.1,-4.6],meet(U.E,-DEEP,U.SE,-DEEP),U.SE.at(U.SE.long-13.8,-DEEP)],
      [U.W.at(Wz(30.1)-HP,-DEEP),[-39.4,31.6],[-39.6,36],[-34.3,37],U.S.at(U.S.long-.6,-DEEP),meet(U.S,-DEEP,U.W,-DEEP)],
      [[-3.4,24.6],[4.6,19.9],[8.2,26],[3,29.8],[-3.2,31.8]]]
    for(const [i,r] of PAV.entries()){
      k.solid(r,21.4,25,{top:['#c9c0ab',CLOTH]})
      for(const f of facesOf(out(r))){const c=f.at(f.long/2,0),outer=Object.values(U).some(u=>Math.abs((c[0]-u.at(0)[0])*u.n[0]+(c[1]-u.at(0)[1])*u.n[1]+DEEP)<.4&&f.n[0]*u.n[0]+f.n[1]*u.n[1]>.95);if(i<3&&outer||f.long<1.6)continue;t.string(f,[[24.58,.42,.3]]);const n=Math.max(1,Math.round(f.long/4));t.crown(f,range(n+1,.2,(f.long-.4)/n),25,{spout:false})}
    }
    // Low roofs of grey metal behind the balustrades.
    const half=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],cap=(a,b,c,d,y=21.55,h=.75)=>{const p=half(d,a),q=half(b,c),v=([x,z],e)=>[x,y+e,z],[A,B,D,E,P,Q]=[v(a,0),v(b,0),v(c,0),v(d,0),v(half(p,q,.1),h),v(half(p,q,.9),h)];k.using({ink:METAL,kind:CLOTH},()=>{o.up(A,B,Q,P);o.up(D,E,P,Q);o.up(E,A,P);o.up(B,D,Q)})}
    cap(U.W.at(3,-2.4),U.W.at(38.6,-2.4),[-31.3,23],[-27.6,-7]);cap(U.N.at(Nx(35.8),-2.4),U.N.at(Nx(-18),-2.4),[-20,-8.4],[33.4,-26.6])
    cap(U.SE.at(9,-2.4),U.SE.at(42,-2.4),C.CS.at(14,-3),C.CS.at(C.CS.long-9,-3));cap([49,-27.4],[49,-5.4],[40,-5.4],[40,-27.4])
    cap([48.9,-3.4],[48.9,1.4],[41.4,5],[41.4,-3.4],25.05,.5);cap([48.9,-41],[48.9,-30],[40.4,-30],[40.4,-38.4],25.05,.5);cap([-46.2,31.8],[-41,31.8],[-41,38],[-47.6,37],25.05,.5)
    for(const [q,y0,y1,l] of [[[12,-26.5],21,28.4],[[17,-27.6],21,28.4],[[-18.9,-15],21,28.2],[[-7.9,-17.8],21,28.2]])t.chim(q,163,y0,y1,l)
    for(const q of [[-8.8+11,24.4],[10.2,19.9],[16.8,15.9],[27.4,9.6]])t.chim(q,149,21,25.6,3.2)
    t.chim([39,-33.8],180,24.5,28.6,3);t.chim([44,-22.6],90,21,25.8,3.2);t.chim([42.6,-5.6],90,21,27.8,2.6);t.chim([-39.6,30.6],100,21,28,3)
    // Raised arches over the gap between the south pavilion and the chapel.
    k.solid([[-39.4,30],[-32.8,30.4],[-33.4,37],[-39.6,36]],9,16,{top:['#bfb59d',CLOTH]});{const f=face([-39.2,29.6],[-32.9,30.6]);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.8),f.at(0,-.8)],15.5,21.6)}
    // The projection in the middle of the garden front: an arch above an arch.
    {const u0=Nx(16.4),u1=Nx(7.6),f=U.N.part(u0,u1,4.9),L=f.long,c=L/2,back=8.6,r=[f.at(0),f.at(L),f.at(L,-back),f.at(0,-back)]
      k.using(story(['Middle of the garden front','Mitte der Gartenfront'],['The buttressed projection opens to the garden in two arches above each other, with balconies.','Der von Pfeilern gestützte Vorbau öffnet sich zum Garten in zwei Bögen übereinander, mit Balkonen.']),()=>{
        k.solid(r,-5,9,{openings:[[f.at(c),7.2-.2,'round',3.1,1.75,1.5,'wall'],...t.win(f,c,1.4,1.6,2.6)]});const g=f.part(0,L,-2)
        k.solid([g.at(.3),g.at(L-.3),g.at(L-.3,-back+2),g.at(.3,-back+2)],9,21.5,{openings:[...t.win(g,c,9.7,2,3.2,{top:0}),...t.win(g,c,14.6,2.7,4.4,{top:'arc',bars:[4,4,WHITE]})]});t.screen(f,[[c-2.1,c+2.1]],8.95,10.4,13.6,2.05);t.screen(f,[[c-2.2,c+2.2]],13.55,17.4,21.5,2.05);t.ringed(f,[c-2.2,c+2.2],17.4,21.5,.3,TRIM);t.ringed(f,[c-2.1,c+2.1],10.4,13.6,.3,TRIM)
        k.solid([f.at(.1),f.at(L-.1),f.at(L-.1,-2.1),f.at(.1,-2.1)],13.1,13.75);k.lid(r,21.52)
        for(const q of [f,f.part(-.01,L)].slice(0,1)){t.string(q,[[4.2,.3,.16],[8.6,.35,.3],[13.4,.35,.3],[21.08,.42,.4]]);loose(TRIM,PLAIN,()=>{for(const u of [.55,1.75,L-1.75,L-.55]){block(q,u-.5,u+.5,-4.8,8.5,.3,-.1,.8);block(q,u-.42,u+.42,9.2,13.3,.22);block(q,u-.42,u+.42,14,20.9,.2)}});t.crown(q,[.3,c,L-.3],21.5);t.rail(q,c-2,c+2,9,{h:.95,step:.36,out:-.3});t.rail(q,c-2.1,c+2.1,13.75,{h:.95,step:.36,out:-.3});t.rail(q,c-1.6,c+1.6,6.3,{h:.9,step:.36,out:.3})}
        for(const e of [face(f.at(0,-back),f.at(0)),face(f.at(L),f.at(L,-back))]){t.string(e,[[8.6,.35,.3],[13.4,.35,.3],[21.08,.42,.4]]);t.crown(e,[.3,4.4],21.5,{spout:false})}
        // The lantern of the stair between the two chimneys.
        k.solid(rect(frame(14.4,-27.2,163),4.6,3.4),21,24.2,{top:[METAL,CLOTH]});const s=face([16.6,-30.2],[13.2,-29.2]);loose(TRIM,PLAIN,()=>{k.solid([s.at(0,.1),s.at(s.long,.1),s.at(s.long,-.6),s.at(0,-.6)],21.4,24.6);k.beam(spotAt(s,-.2,24.7),spotAt(s,s.long/2,25.9),.8,.25);k.beam(spotAt(s,s.long+.2,24.7),spotAt(s,s.long/2,25.9),.8,.25)});loose('#3a444b',GLASS,()=>block(s,1,s.long-1,22.4,24,.14))
      })}
  })
}
const spotAt=(f,u,y,e=0)=>{const [x,z]=f.at(u,e);return [x,y,z]}

/** The court in brick and stone: an arcade below, two storeys between striped piers above. */
function court(k,m,o,t){
  const {loose,block}=m,HP=.62,{low,mid,up}=t.holes
  const piers={CN:range(13,.7,3.98*1.058).map(u=>Math.min(u,C.CN.long)),CS:range(14,2.2,3.94),CW:[1.8,3.9,8.6,13.1,18.9].map(u=>u),CE:[4.6,8.1,11.9,16.9]}
  k.using(story(['Court','Innenhof'],['The court is built of brick and pale stone. The piers carry arches in front of the gallery below and under the edge of the roof.','Der Hof ist aus Backstein und hellem Stein gebaut. Die Pfeiler tragen Bögen vor dem unteren Gang und unter der Dachkante.']),()=>{
    for(const [n,f] of Object.entries(C)){
      const g=f.part(0,f.long,-BACK),h=f.part(0,f.long,-.7),us=piers[n].filter(u=>u<f.long-.3),edges=[Math.max(-.6,us[0]-3.9),...us,Math.min(f.long+.6,us.at(-1)+3.9)],bays=edges.slice(0,-1).map((u,i)=>[u+HP,edges[i+1]-HP]).filter(([a,b])=>b-a>1.4&&a>=0&&b<=f.long)
      t.screen(f,bays,-.4,6,9,BACK);t.screen(h,bays,8.95,19,21.5,1.02);k.solid([f.at(.1,-.3),f.at(f.long-.1,-.3),f.at(f.long-.1,-BACK),f.at(.1,-BACK)],3.6,4.4)
      const pave_=[f.at(0,1.1),f.at(f.long,1.1),f.at(f.long,-BACK),f.at(0,-BACK)];loose(PAVE,PAVING,()=>k.lid(pave_,.06))
      t.string(f,[[8.55,.4,.3]]);t.string(h,[[16.4,.24,.14],[21.08,.42,.4]]);const e=edges.map(u=>Math.max(.2,Math.min(f.long-.2,u)));t.crown(f,e,9,{shells:false,vases:false});t.crown(h,e,21.5)
      for(const [a,b] of bays){t.ringed(f,[a,b],6,9);t.ringed(h,[a,b],19,21.5)}
      loose(BRICKS,BRICK,()=>{for(const u of us){for(const [q,y0,y1] of [[f,1,3.4],[f,4.8,8.4],[h,9.9,16.2],[h,17.1,20.8]])for(const c of [-.53,0,.53])block(q,u+c-.1,u+c+.1,y0,y1,.05);m.arch(f,u,4.05,4.05,.24,.12,.08,8,0,360)}})
      loose(TRIM,PLAIN,()=>{for(const u of us){block(f,u-HP-.06,u+HP+.06,-.4,.9,.1);block(f,u-HP-.08,u+HP+.08,3.45,3.65,.14);block(f,u-HP-.08,u+HP+.08,4.45,4.7,.14);block(h,u-HP-.06,u+HP+.06,9,9.8,.1);block(h,u-HP-.14,u+HP+.14,16.3,17,.3,-.1,.12)}})
      for(const [a,b] of bays){const u=(a+b)/2,w=Math.min(1.9,b-a-.9),door=n==='CW'&&a<11&&b>9;low.push(...door?[[g.at(u),.05,'round',2.3,3.1,.6,'door']]:t.win(g,u,.7,w*.8,2.6,{bars:[2,3,WHITE]}));mid.push(...t.win(g,u,4.9,w*.85,2.7,{bars:[2,3,WHITE]}));up.push(...t.win(g,u,10.1,w,4.7,{top:'tri'}),...t.win(g,u,17,w*.95,3.3,{bars:[2,3,WHITE]}));loose(BRICKS,BRICK,()=>{for(const d of [a+.02,b-.24])for(const [y0,y1] of [[.4,3.5],[4.6,7],[9.2,16.2],[17,20]])block(g,d,d+.22,y0,y1,.05)})}
    }
  })
}

/** Round towers at the corners, stair towers in the court, and turrets. */
function towers(k,m,o,t){
  const {loose,block}=m,round_=(x,z,r,y,n=12)=>{const fs=facesOf(round(x,z,r,n));fs.forEach((f,i)=>{t.rail(f,0,f.long,y,{h:1.05,step:.42,pier:.2});if(i%3===0)t.vase(f.at(0),y+1.05)})}
  const rings=(x,z,r,ys,n=28)=>loose(TRIM,PLAIN,()=>{for(const y of ys){k.cone(x,z,r+.08,r+.32,y-.3,y,n);k.cone(x,z,r+.32,r+.1,y,y+.16,n,{under:false})}})
  const tower=(x,z,r,bs)=>{
    const flats=bs.map(b=>[b,1.5]),f=b=>side(x,z,r,b,1.5),open=bs.flatMap(b=>[...m.lights(f(b),.75,5.7,{n:1,w:.9,h:1.7,over:false,kind:'rect',bars:[2,2,WHITE]}),...t.win(f(b),.75,11,.85,3.3,{top:'tri',t:.2}),...t.win(f(b),.75,18.2,.85,2.7,{top:'tri',t:.2})])
    k.solid(drum(x,z,r,flats,28),2.6,25,{openings:open});rings(x,z,r,[9.1,16.8,24.9]);round_(x,z,r+.05,25)
    // The foot: steps outwards over a splayed base of eight sides.
    k.solid(round(x,z,r-.35,8,22.5+bs[1]),-5,2.7,{out:.8});for(let i=0;i<4;i++)k.solid(round(x,z,r-.5+i*.2,16,bs[1]),1+i*.42,1.45+i*.42)
    loose(BRICKS,BRICK,()=>k.cone(x,z,r+.12,r+.12,16.35,16.55,28));k.using({ink:OLD,kind:ASHLAR},()=>{k.box(frame(x,z,bs[1]),1.2,1.2,24.9,27.4);k.box(frame(x,z,bs[1]),1.6,1.6,27.4,27.65);k.cone(x,z,1,.2,27.65,28.2,4)})
    loose(OLD,PLAIN,()=>{for(const b of bs){const a=(b+45)/57.2958;k.beam([x+Math.sin(a)*r,24.6,z-Math.cos(a)*r],[x+Math.sin(a)*(r+1.1),24.75,z-Math.cos(a)*(r+1.1)],.2,.24)}})
  }
  k.using(story(['Corner towers','Ecktürme'],['Round towers on splayed feet stand at the corners of the pentagon.','Runde Türme auf ausgestellten Füßen stehen an den Ecken des Fünfecks.']),()=>{
    tower(-50.3,38.6,2.9,[190,235,280]);tower(.6,33.5,2.9,[110,165,215]);tower(51.5,3.3,2.8,[55,110,160]);tower(51.4,-43.5,2.9,[0,45,90])
    // Stair tower beside the chapel, higher than all, under a dome.
    const [x,z,r]=[-34.2,42.2,2.35],bs=[150,195],open=bs.flatMap((b,i)=>{const f=side(x,z,r,b,1.1);return i?[-1.5,3.2,6.6].flatMap(y=>[[f.at(.55),y,'rect',.4,1.3,.4,'dark']]):[...[1.4,5.4].map(y=>[f.at(.55),y,'rect',.5,1.1,.4,'dark']),...t.win(f,.55,12,.6,1.6,{top:'tri',t:.16,bars:0}),...t.win(f,.55,18.4,.6,1.6,{top:'tri',t:.16,bars:0})]})
    k.solid(drum(x,z,r,bs.map(b=>[b,1.1]),24),-5,28.4,{openings:open});rings(x,z,r,[9.1,16.8,25.2]);loose(TRIM,PLAIN,()=>k.cone(x,z,r+.06,r+.3,28.05,28.4,24));t.dome(x,z,r,28.4,2.2);loose(BRICKS,BRICK,()=>{for(let i=0;i<6;i++)block(side(x,z,r,i*60+15,.4),0,.4,25.6,28,.06)});loose(VOID,PLAIN,()=>{for(let i=0;i<6;i++){const f=side(x,z,r,i*60+45,.7);block(f,.05,.65,26.2,27.2,.06)}})
    // The small turret between the choir and the tower to its east.
    {const [a,b]=[-3.2,31.8];k.cone(a,b,.3,1.25,13.6,16.6,14);k.solid(round(a,b,1.2,14),16.5,27);rings(a,b,1.2,[16.8,26.8],14);t.dome(a,b,1.15,27,.8,{n:14,tip:.7})}
  })
  k.using(story(['Stair towers','Treppentürme'],['Round towers with stone domes hold the spiral stairs in the corners of the court.','Runde Türme mit Steinkuppeln enthalten die Wendeltreppen in den Ecken des Hofs.']),()=>{
    for(const [x,z,r,b] of [[-24.6,-4.8,2.7,130],[-29.2,22.3,3,60],[36.1,-24,2.8,225]]){
      const bs=[b-48,b,b+48],f=a=>side(x,z,r,a,1.2),open=bs.flatMap((a,i)=>i===1?[...t.win(f(a),.6,.4,1,2.2,{t:.14,bars:0}),...t.win(f(a),.6,9.8,1,2.2,{top:'arc',t:.14})]:[...t.win(f(a),.6,5.4,.6,1.3,{t:.14,bars:0}),...t.win(f(a),.6,11.2,.6,1.4,{top:'tri',t:.14,bars:0})])
      k.solid(drum(x,z,r,bs.map(a=>[a,1.2]),28),-.4,23.4,{openings:open});rings(x,z,r,[4.4,9,16.7,21.8]);t.dome(x,z,r,23.4,2.4)
      loose(BRICKS,BRICK,()=>{for(let i=-3;i<=3;i++){const q=side(x,z,r,b+i*26+13,.3);for(const [y0,y1] of [[.6,3.9],[4.8,8.4],[9.5,16],[17.2,21]])block(q,0,.24,y0,y1,.06)}for(const y of [16.2,21.3])k.cone(x,z,r+.1,r+.1,y,y+.18,28)})
      loose(VOID,PLAIN,()=>{for(const a of [b-40,b,b+40]){const q=side(x,z,r,a,.8);k.polygon(Array.from({length:10},(_,i)=>spotAt(q,.4+Math.cos(i*.6283)*.36,22.5+Math.sin(i*.6283)*.36,.09)))}})
    }
    // The open gallery around the north-eastern stair: two storeys of arches.
    const [x,z]=[34.6,-22.3],arc=round(x,z,3.7,14),fs=facesOf(arc).filter(f=>f.n[0]*-.7+f.n[1]*.7>.35);for(const [y0,y1] of [[-.1,4.4],[4.4,9]]){k.solid(round(x,z,3.9,20),y1-.45,y1);for(const f of fs){loose(TRIM,PLAIN,()=>{const [a,b]=f.at(0);k.column(a,b,.16,y0+(y0?.0:.1),y1-1.4,{n:8});m.arch(f,f.long/2,y1-1.4,y1-1.4,f.long/2-.16,.16,.1,8)});if(y0>0)t.rail(f,0,f.long,y0,{h:.9,step:.36,pier:.16})}}for(const f of fs)t.rail(f,0,f.long,9,{h:1,step:.36,pier:.16})
  })
}

/** The keep of Charles V at the north-western corner. */
function donjon(k,m,o,t){
  const {loose,block}=m,R=[[-41.3,-20.7],[-41.9,-9.4],[-28,-9.6],[-28.4,-21.4]]
  k.using(story(['Keep','Donjon'],['The oldest site of the castle: the keep stands where Louis VI had his about 1122. Charles V rebuilt the castle between 1364 and 1367, after English troops had burnt it. A turret with a bell and an open lantern rises from the roof.','Der älteste Platz der Burg: Der Donjon steht, wo Ludwig VI. um 1122 den seinen hatte. Karl V. baute die Burg von 1364 bis 1367 neu, nachdem englische Truppen sie niedergebrannt hatten. Aus dem Dach ragt ein Glockentürmchen mit offener Laterne.']),()=>{
    const fs=facesOf(out(R)),n=fs.find(f=>f.n[1]<-.9),w=fs.find(f=>f.n[0]<-.9),us=[n.long*.35,n.long*.6],L=(f,u,y,a,h,kind)=>m.lights(f,u,y,{n:1,w:a,h,over:false,kind,deep:.5,bars:[2,h>2?4:2,WHITE],sill:kind==='rect'})
    const open=us.flatMap(u=>[...L(n,u,.6,1,2.3,'round'),...L(n,u,6,1.1,1.7,'rect'),...L(n,u,10.2,1.25,3.1,'round'),...L(n,u,18,1.25,1.9,'rect')]);for(const u of [w.long*.2,w.long*.5])open.push([w.at(u),18.2,'rect',.3,1.5,.5,'dark'])
    k.using({ink:OLD,kind:ASHLAR},()=>k.solid(R,-5,21.5,{openings:open,top:['#c9c0ab',PAVING]}));for(const f of [n,w]){t.string(f,[[9.4,.26,.14],[16.4,.26,.14],[21.1,.42,.35]]);t.crown(f,f===n?[.3,f.long*.35,f.long*.7,f.long-.3]:[.3,4,8,f.long-.3],21.5,{spout:false})}
    for(const [f,u] of [[n,n.long],[w,0],[n,0]])m.quoins(f,u,-4,21,{ink:TRIM,w:1.1,h:.62})
    // The leaning buttresses at the outer corner.
    k.using({ink:OLD,kind:ASHLAR},()=>{block(n,n.long-2.4,n.long-.1,-5,6.4,.5,-.1,2.2);block(w,.1,2.4,-5,6.4,.5,-.1,2.2)});for(const f of [n,w]){const a=f===n?n.long-2.4:.1;loose(TRIM,PLAIN,()=>k.quad(spotAt(f,a,6.4,.5),spotAt(f,a+2.3,6.4,.5),spotAt(f,a+2.3,7.6,-.05),spotAt(f,a,7.6,-.05)))}
    // A box on consoles in the western front, and the flat tower towards the garden.
    loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++)block(w,1.6-i*.12,5.4+i*.12,19.4+i*.4,19.85+i*.4,.3+i*.25,-.1,.1+i*.25)});{const q=[[-28.6,-22.6],[-28.6,-16],[-22.4,-16],[-22.4,-24.4]];k.using({ink:OLD,kind:ASHLAR},()=>k.solid(q,-5,21.6,{top:['#c9c0ab',PAVING]}));const f=facesOf(out(q)).find(f=>f.n[1]<-.8);t.string(f,[[9.4,.26,.14],[16.4,.26,.14],[21.1,.42,.35]]);t.crown(f,[.25,f.long/2,f.long-.25],21.6,{spout:false});loose(VOID,PLAIN,()=>{for(const y of [1.6,7,11.4,18])block(f,f.long/2-.13,f.long/2+.13,y,y+1.5,.03)});k.using({ink:DOME,kind:PLAIN},()=>k.cone(-25.4,-19.4,2,.4,21.6,23.2,16))}
    // The upper block.
    const T=[[-39.6,-19.5],[-39.8,-10.8],[-28.3,-10.8],[-28.5,-19.8]];k.using({ink:OLD,kind:ASHLAR},()=>k.solid(T,21.4,26.9,{top:['#c9c0ab',CLOTH]}));for(const f of facesOf(out(T))){t.string(f,[[26.5,.42,.35]]);t.crown(f,[.25,f.long/2,f.long-.25],26.9,{spout:false});loose(TRIM,PLAIN,()=>block(f,f.long/2-.55,f.long/2+.55,21.5,25.6,.3))}
    // A stone chimney and the turret with the bell.
    k.using({ink:OLD,kind:ASHLAR},()=>{const g=frame(-38.4,-15.6,0);k.solid(rect(g,2.2,1.3),26.5,30.9);loose(TRIM,PLAIN,()=>{k.solid(rect(g,2.6,1.7),28.2,28.45);k.solid(rect(g,2.7,1.8),30.8,31.2);k.solid(rect(g,1.8,1),31.2,31.8)})})
    const [x,z]=[-30.6,-12.4];k.solid(round(x,z,1.35,8,22.5),22,29.6);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.4,2,28.2,29.6,16);k.cone(x,z,2.05,2.05,29.6,29.85,16)});for(const f of facesOf(round(x,z,1.95,8)))t.rail(f,0,f.long,29.85,{h:.85,step:.36,pier:.18})
    loose(DOME,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.sin(a)*1.05,z-Math.cos(a)*1.05,.17,.15,29.8,34.2,7);const f=side(x,z,1.05,i*45+22.5,.8);m.arch(f,.4,33.3,33.3,.32,.2,.08,6)}k.cone(x,z,1.3,1.45,33.9,34.4,16)});k.using({ink:'#6c675c',kind:IRON,loose:true},()=>k.cone(x,z,.55,.25,31.2,32.4,10));k.using({ink:'#5b6063',kind:PLAIN},()=>{for(const [a,b,c,d] of [[1.6,1.35,34.4,35.1],[1.35,.85,35.1,35.9],[.85,.35,35.9,36.4],[.34,.34,36.3,37.4],[.5,.4,37.4,37.7],[.4,.06,37.7,38.7]])k.cone(x,z,a,b,c,d,14)});m.finial(x,38.5,z,1.4)
  })
  // The round turret beside the gate.
  {const [x,z,r]=[-43.9,-8.8,2.1],f=side(x,z,r,262,1.1);k.solid(drum(x,z,r,[[262,1.1]],24),-5,8.4,{openings:[...t.win(f,.55,5.2,.6,1.5,{top:'tri',t:.18,bars:0}),[f.at(.55),1.6,'rect',.22,1.3,.4,'dark'],[f.at(.55),-1.4,'rect',.22,1.3,.4,'dark']]});loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.05,r+.35,7.3,7.7,24);k.cone(x,z,r+.3,r+.05,7.7,7.9,24)});k.solid(round(x,z,r-.02,24),8.3,9.8);loose(BRICKS,BRICK,()=>{for(const y of [8,9.3])k.cone(x,z,r+.06,r+.06,y,y+.2,24)});loose(VOID,PLAIN,()=>{for(const a of [215,262,310]){const q=side(x,z,r,a,.8);k.polygon(Array.from({length:12},(_,i)=>spotAt(q,.4+Math.cos(i*.5236)*.34,8.8+Math.sin(i*.5236)*.34,.08)))}});t.dome(x,z,r+.1,9.8,1.7,{n:24,tip:0})}
}

/** The gate to the town with its portal, coat of arms and clock, and the bridge. */
function gate(k,m,o,t,ground){
  const {loose,block}=m,f=U.W.part(0,U.W.long,LOW),c=Wz(-1.5),g=U.W.part(0,U.W.long,-DEEP)
  k.using(story(['Gate','Tor'],['The way into the palace leads over the moat from the side of the town. Above the portal stand the arms, higher up the clock.','Der Weg ins Schloss führt von der Stadtseite über den Graben. Über dem Portal steht das Wappen, darüber die Uhr.']),()=>{
    const q=f.part(c-2.3,c+2.3,.25),L=q.long,M=L/2;k.solid([q.at(0),q.at(L),q.at(L,-2),q.at(0,-2)],-5,9.05,{openings:[[q.at(M),.04,'round',2.5,3.6,1.8,'door']]})
    loose('#a99b88',PLAIN,()=>{for(const u of [.55,L-.55]){const [x,z]=q.at(u,.35);k.box(frame(x,z,q.turn),.7,.8,-.1,.9);k.column(x,z,.24,.9,4.1,{n:10})}});loose(TRIM,PLAIN,()=>{m.arch(q,M,.1,2.4,1.27,.3,.12,10);block(q,0,L,4.1,4.7,.6,-.1,.5);block(q,.1,L-.1,8.5,9.05,.45,-.1,.2);for(const u of [.45,L-.45])block(q,u-.3,u+.3,4.8,8.4,.14)})
    // The arms: a shield between leaves and two angels.
    loose('#bdb096',PLAIN,()=>{const p=(a,b,e=.2)=>spotAt(q,M+a,6.6+b,e),n=14;for(let i=0;i<n;i++){const s=i/n*6.2832,e=(i+1)/n*6.2832;k.beam(p(Math.cos(s)*.72,Math.sin(s)*.95),p(Math.cos(e)*.72,Math.sin(e)*.95),.26,.22)}for(const d of [-1,1]){k.beam(p(d*.85,.9),p(d*1.45,.2),.42,.3);k.beam(p(d*1.4,.3),p(d*1,-1.1),.4,.28);k.beam(p(d*.5,1.05),p(d*1.2,1.35),.3,.24)}k.beam(p(-.35,1.2),p(.35,1.2),.36,.4)});loose('#6e6757',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>spotAt(q,M+Math.cos(i*.5236)*.6,6.6+Math.sin(i*.5236)*.82,.06))))
    t.rail(q,.1,L-.1,9.05,{h:1,step:.42,out:-.1})
    // Niche and clock between the two buttresses.
    const u=c,B=g;loose(TRIM,PLAIN,()=>{block(B,u-1.2,u-.7,9.4,12.8,.3);block(B,u+.7,u+1.2,9.4,12.8,.3);block(B,u-1.5,u+1.5,12.8,13.3,.5,-.1,.35);m.arch(B,u,9.4,11.6,.6,.2,.2,8)});loose(VOID,PLAIN,()=>block(B,u-.55,u+.55,9.4,11.6,.03));const y=15
    loose('#cdbfa2',PLAIN,()=>m.arch(B,u,y,y,1.02,.42,.45,20,0,360));loose('#f3efe2',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>spotAt(B,u+Math.cos(i*.31416)*1.04,y+Math.sin(i*.31416)*1.04,.28))));loose('#3a3f45',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236,s=r=>spotAt(B,u+Math.cos(a)*r,y+Math.sin(a)*r,.31);k.beam(s(.76),s(.94),.07)}k.beam(spotAt(B,u,y,.33),spotAt(B,u,y+.72,.33),.06);k.beam(spotAt(B,u,y,.33),spotAt(B,u+.42,y-.2,.33),.08)})
    // The bridge on two arches.
    const a=[-44.4,-1.6],b=[-62,-4.6],s=face(b,a),w=5.4,deck=s.part(0,s.long,w/2),A=s.long;k.using({ink:WORN,kind:ASHLAR},()=>{const hole=(c,r)=>{const h=[[c-r-A/2,-4.4],[c+r-A/2,-4.4]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;h.push([c+Math.cos(t)*r-A/2,-2.9+Math.sin(t)*r*.8])}return h};k.plate(deck.frame(A/2,-w/2),[[-A/2,-5.4],[A/2,-5.4],[A/2,0],[-A/2,0]],[hole(6.5,2.1),hole(12.3,2.1)],w)})
    loose(PAVE,PAVING,()=>k.lid([deck.at(0,-.3),deck.at(A,-.3),deck.at(A,-w+.3),deck.at(0,-w+.3)],.04));for(const e of [0,-w+.36]){k.using({ink:WORN,kind:ASHLAR},()=>k.solid([deck.at(0,e),deck.at(A-.4,e),deck.at(A-.4,e-.36),deck.at(0,e-.36)],-.1,1.05));loose(TRIM,PLAIN,()=>k.solid([deck.at(0,e+.06),deck.at(A-.4,e+.06),deck.at(A-.4,e-.42),deck.at(0,e-.42)],1,1.16))}
  })
}

/** The Sainte-Chapelle: square windows full of tracery between buttresses. */
function chapel(k,m,o,t){
  const {loose,block}=m,P=K.P,HW=5,TOP=16.5,X0=-12.4,X1=4.7
  const S=[P(X0,HW),P(X1,HW)],apse=[[X1,HW],[9.4,4.3],[12.8,1.7],[12.8,-1.7],[9.4,-4.3],[X1,-HW]],ring=[P(X0,HW),...apse.map(q=>P(...q)),P(X0,-HW)]
  const p=(f,u,y,e=-.2)=>spotAt(f,u,y,e)
  /** A ring with six leaves. */
  const rose=(f,u,y,r,n=6)=>{m.arch(f.part(0,f.long,-.24),u,y,y,r-.13,.13,.12,14,0,360);const g=f.part(0,f.long,-.18),c=n*4,q=i=>{const a=i/c*6.2832,s=r*(.66+.24*Math.abs(Math.sin(a*n/2)));return spotAt(g,u+Math.cos(a)*s,y+Math.sin(a)*s,0)};for(let i=0;i<c;i++)k.beam(q(i),q(i+1),.09,.09)}
  /** A square window: n lights with pointed tops, roses above. */
  const window_=(f,u,w,y0,y1,n)=>{
    loose(TRIM,PLAIN,()=>{
      const l=w/n,s=n===4?y0+(y1-y0)*.52:y0+(y1-y0)*.62,g=f.part(0,f.long,-.24)
      block(f,u-w/2-.14,u-w/2,y0,y1,.1);block(f,u+w/2,u+w/2+.14,y0,y1,.1);block(f,u-w/2-.14,u+w/2+.14,y1,y1+.16,.12);block(f,u-w/2-.2,u+w/2+.2,y0-.25,y0,.2,-.1,.1)
      for(let i=1;i<n;i++)block(g,u-w/2+i*l-.07,u-w/2+i*l+.07,y0,s+(n===4&&i===2?1.6:.4),.12,-.05)
      for(let i=0;i<n;i++){const c=u-w/2+(i+.5)*l,r=l/2;for(const d of [-1,1])for(let j=0;j<3;j++){const q=v=>{const a=v/3*1.05;return p(f,c+d*(-r+2*r*Math.cos(a)),s-.5+2*r*Math.sin(a)*.95,-.18)};k.beam(q(j),q(j+1),.12,.11)}}
      if(n===4){for(const d of [-1,1])rose(f,u+d*w/4,s+l*.5+.45,l*.86);rose(f,u,y1-w*.33-.1,w*.33);for(const d of [-1,1])rose(f,u+d*w*.41,y1-w*.09-.08,w*.085,3);for(const d of [-1,1])for(let j=0;j<4;j++){const q=v=>{const a=v/4*1.2;return p(f,u+d*(-w/2+w*Math.cos(a)*1),s+1+w*.72*Math.sin(a),-.18)};k.beam(q(j),q(j+1),.13,.12)}}
      else{rose(f,u,y1-w*.44-.1,w*.44);for(const d of [-1,1])rose(f,u+d*w*.4,y1-w*.1-.05,w*.09,3)}
    })
    loose('#7a8288',IRON,()=>{for(let y=y0+.8;y<y1-3;y+=.8)block(f,u-w/2,u+w/2,y,y+.04,-.32,-.38)})
    return [[f.at(u),y0,'rect',w,y1-y0,.5,'pane']]
  }
  const pinnacle=([x,z],y,h)=>loose(TRIM,PLAIN,()=>{k.cone(x,z,.42,.4,y,y+h*.42,4);k.cone(x,z,.52,.46,y+h*.4,y+h*.46,4);k.cone(x,z,.4,.06,y+h*.46,y+h*.9,4,{under:false});k.cone(x,z,.06,.2,y+h*.86,y+h*.93,5);k.cone(x,z,.2,.02,y+h*.93,y+h,5);for(let i=0;i<3;i++)k.cone(x,z,.4-i*.09,.1,y+h*(.52+i*.12),y+h*(.57+i*.12),4)})
  /** A buttress from its foot on the wall along a direction, with a gabled step and a pinnacle. */
  const buttress=([x,z],[a,b],{foot=-5,reach=2.1,w=1.05}={})=>{
    const l=Math.hypot(a,b),n=[a/l,b/l],r=[-n[1],n[0]],s=[x-r[0]*w/2,z-r[1]*w/2],e=[x+r[0]*w/2,z+r[1]*w/2],g0=face(s,e),f=g0.n[0]*n[0]+g0.n[1]*n[1]>0?g0:face(e,s),q=d=>[f.at(0,d),f.at(w,d),f.at(w,-.3),f.at(0,-.3)]
    k.solid(q(reach),foot,6.6,{out:foot<-2?.12:0});k.solid(q(reach-.35),6.5,9);k.solid(q(reach-.75),8.9,TOP);loose(TRIM,PLAIN,()=>{const h=face(f.at(-.06,reach),f.at(w+.06,reach));block(h,0,h.long,6.5,6.7,.1);for(const d of [0,h.long])k.beam(spotAt(h,d,9.05-.6,-.3),spotAt(h,h.long/2,9.9,-.3),.7,.16);k.polygon([spotAt(h,.05,8.4,-.32),spotAt(h,h.long-.05,8.4,-.32),spotAt(h,h.long/2,9.7,-.32)]);const [x1,y1,z1]=spotAt(h,h.long/2,9.9,-.35);k.cone(x1,z1,.08,.2,y1,y1+.3,5);k.cone(x1,z1,.2,.02,y1+.3,y1+.6,5);for(const y of [TOP-3.4])block(f,-.06,w+.06,y,y+.2,reach-.68)})
    pinnacle(f.at(w/2,reach-1.35),TOP-.2,4.2);loose(OLD,PLAIN,()=>k.beam(spotAt(f,w/2,TOP-.7,reach-.9),spotAt(f,w/2,TOP-.5,reach+.6),.24,.26))
  }
  k.using(story(['Sainte-Chapelle','Sainte-Chapelle'],['Louis IX had the chapel built from 1230 to 1238, before the one in Paris. Its windows end square, so that glass and tracery fill the wall between the buttresses up to the cornice.','Ludwig IX. ließ die Kapelle von 1230 bis 1238 bauen, vor der in Paris. Ihre Fenster schließen gerade, sodass Glas und Maßwerk die Wand zwischen den Strebepfeilern bis zum Gesims füllen.']),()=>{
    const south=face(...S),north=face(P(X1,-HW),P(X0,-HW)),e=(X1-X0)/3,O=[]
    for(const f of [south,north])for(let i=0;i<3;i++)O.push(...window_(f,(i+.5)*e,4.35,f===south?6.8:3.6,15.2,4))
    const sides=apse.slice(0,-1).map((q,i)=>face(P(...q),P(...apse[i+1])));for(const f of sides)O.push(...window_(f,f.long/2,f.long-1.5,6.8,15.2,2))
    k.solid(ring,-5,TOP,{openings:O})
    for(const f of [south,north,...sides]){loose(TRIM,PLAIN,()=>{block(f,0,f.long,15.75,16.05,.22,-.1,.1);block(f,0,f.long,16.05,TOP,.4,-.1,.24);const n=Math.round(f.long/.55);for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-.13,u+.13,15.8,16.1,.36)}
      // The pierced parapet.
      block(f,0,f.long,TOP,TOP+.14,.3,.05);block(f,0,f.long,TOP+.95,TOP+1.1,.32,.02);const c=Math.round(f.long/.62);for(let i=0;i<c;i++){const u=(i+.5)*f.long/c;m.arch(f.part(0,f.long,.15),u,TOP+.14,TOP+.62,.22,.08,.04,5)}})
      if(f===north)continue
      const bays=f===south?[.5,1.5,2.5].map(i=>i*e):[f.long/2];bays.forEach((u,i)=>{const w=f===south?3.6:f.long-1.6;if(f===south&&i===0){loose(TRIM,PLAIN,()=>{for(const [r,h] of [[.95,.12],[1.3,.24]])for(const d of [-1,1]){block(f,u+d*r-.12,u+d*r+.12,-1,1.7,h);for(let j=0;j<4;j++){const q=v=>{const a=v/4*1.05;return spotAt(f,u+d*(-r+2*r*Math.cos(a)),1.7+2*r*Math.sin(a),h*.6)};k.beam(q(j),q(j+1),.24,.24)}}});loose('#a5573a',WOOD,()=>block(f,u-.8,u+.8,-1,1.8,.05));return}
        loose(TRIM,PLAIN,()=>{for(const d of [-1,1])for(let j=0;j<5;j++){const q=v=>{const a=v/5*1.05;return spotAt(f,u+d*(-w/2+w*Math.cos(a)),1.2+w*Math.sin(a)*.72,.05)};k.beam(q(j),q(j+1),.24,.2)}});loose(OLD,ASHLAR,()=>{for(const d of [-1,1])block(f,u+d*w/2-.12,u+d*w/2+.12,-4.8,1.25,.1)})})
      loose(TRIM,PLAIN,()=>block(f,0,f.long,5.9,6.2,.3,-.1,.12))}
    for(let i=0;i<3;i++)buttress(P(X0+(i||.12)*e,HW),K.P(0,1).map((v,j)=>v-K.P(0,0)[j]));for(const [u,v] of apse.slice(0,-1)){const c=P(3.6,0),q=P(u,v);buttress(q,u===X1?P(0,1).map((s,j)=>s-P(0,0)[j]):[q[0]-c[0],q[1]-c[1]])}
    // The roof of zinc: a saddle that ends in five slopes.
    const y=TOP+.5,H=23.9,R0=P(X0,0),R1=P(6.6,0),a=q=>[q[0],y,q[1]],b0=[R0[0],H,R0[1]],b1=[R1[0],H-.1,R1[1]],inn=apse.map(([u,v])=>P(u-(u>X1?.7:0),v*.93)),w0=P(X0,HW-.35),w1=P(X0,-HW+.35)
    k.using({ink:ZINC,kind:CLOTH},()=>{o.up(a(w0),a(inn[0]),b1,b0);for(let i=0;i<5;i++)o.up(a(inn[i]),a(inn[i+1]),b1);o.up(a(inn[5]),a(w1),b0,b1);k.polygon([a(w1),a(w0),b0]);k.polygon([a(w0),a(w1),b0])})
    loose('#a9b1b5',PLAIN,()=>{const mix=(p,q,s)=>p.map((v,i)=>v+(q[i]-v)*s);for(const [p,q] of [[w0,inn[0]],[w1,inn[5]]])for(let i=0;i<=22;i++)k.beam(mix(a(p),a(q),i/22),mix(b0,b1,i/22),.07,.09);for(const q of inn)k.beam(a(q),b1,.12,.12);k.beam(b0,b1,.3,.24)});loose('#6f9e8c',IRON,()=>{const [x,z]=R1;k.cone(x,z,.3,.12,H-.2,H+.8,8);k.cone(x,z,.12,.3,H+.8,H+1.1,8);k.cone(x,z,.07,.05,H+1,H+4,6);k.beam([x-.5,H+3.1,z],[x+.5,H+3.1,z],.08)})
  })
  // The front of the court goes on before the chapel: arches that stand free above, piers between its windows.
  const f=face([-26,24.1],[-9.6,26.9]),L=f.long,us=[.6,5.7,11,L-.5],bays=us.slice(0,-1).map((u,i)=>[u+.5,us[i+1]-.5]);t.screen(f.part(0,L,-.5),bays,16.4,19.2,21.5,.9);k.solid([f.at(0,-.5),f.at(L,-.5),f.at(L,-1.4),f.at(0,-1.4)],15.9,16.5);t.string(f.part(0,L,-.5),[[16.2,.3,.2],[21.08,.42,.35]]);bays.forEach(b=>t.ringed(f.part(0,L,-.5),b,19.2,21.5));t.crown(f.part(0,L,-.5),us,21.5)
  for(const u of us){k.solid([f.at(u-.55,0),f.at(u+.55,0),f.at(u+.55,-2.6),f.at(u-.55,-2.6)],-.4,6.4);k.solid([f.at(u-.5,-.5),f.at(u+.5,-.5),f.at(u+.5,-2.6),f.at(u-.5,-2.6)],6.3,16.5);loose(BRICKS,BRICK,()=>{for(const d of [-.4,.4])block(f,u+d-.09,u+d+.09,11,21,-.45,-.52)});loose(TRIM,PLAIN,()=>{for(const d of [0,1])k.beam(spotAt(f,u-.6+d*1.2,6.4,-.25),spotAt(f,u,7.5,-.25),.6,.16)})}
  k.solid([f.at(0,-.8),f.at(L,-.8),f.at(L,-2.4),f.at(0,-2.4)],-.4,3.4,{openings:[[f.at(9.6,-.8),.05,'rect',1.1,2.3,.6,'dark']]});for(const [a,b] of bays)t.rail(f.part(0,L,-.9),a,b,13.6,{h:1,step:.7})
}

/** Walls around the dry moat and the footbridge to the street. */
function moat(k,m,o,t,ground){
  const {loose}=m,ring=MOAT,n=ring.length
  for(let i=0;i<n;i++){
    const f=face(ring[(i+1)%n],ring[i]),c=Math.max(1,Math.round(f.long/9))
    for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c,[x,z]=f.at((a+b)/2,-3.4),hit=(u)=>{const [q,r]=f.at(u);return Math.hypot(q+61.8,r+4.4)<3.1},y=Math.max(-1.2,Math.min(1.6,ground(x,z))),q=(d,e)=>[f.at(a,d),f.at(b,d),f.at(b,e),f.at(a,e)];k.using({ink:WORN,kind:ASHLAR},()=>{k.solid(q(0,-2.2),-6,y+.02,{top:[PAVE,PLAIN]})})
      for(let e=a;e<b-.05;e+=.9){const g=Math.min(b,e+.9);if(hit((e+g)/2))continue;k.using({ink:OLD,kind:ASHLAR},()=>k.solid([f.at(e,.05),f.at(g,.05),f.at(g,-.5),f.at(e,-.5)],y-.1,y+.95,{under:false}))}}
  }
  k.using(story(['Dry moat','Trockengraben'],['The moat still runs all around the palace. A stone bridge crosses it to the town, a light one to the street in the south.','Der Graben umgibt das Schloss bis heute auf allen Seiten. Eine Steinbrücke führt zur Stadt, ein leichter Steg zur Straße im Süden.']),()=>{
    const f=face([15.6,51.6],[4.4,31.6]),L=f.long;k.using({ink:'#6c6a63',kind:IRON},()=>k.solid([f.at(0,.9),f.at(L,.9),f.at(L,-.9),f.at(0,-.9)],-.35,.02));loose('#55544f',IRON,()=>{for(const s of [.85,-.85]){for(const h of [.4,.72,1.08])k.beam(spotAt(f,0,h,s),spotAt(f,L,h,s),.05);for(let u=0;u<=L;u+=1.9)k.beam(spotAt(f,u,0,s),spotAt(f,u,1.1,s),.06)}});k.using({ink:WORN,kind:ASHLAR},()=>{k.solid([f.at(L*.52,.7),f.at(L*.52+1.2,.7),f.at(L*.52+1.2,-.7),f.at(L*.52,-.7)],-5,-.34);k.solid(round(15.4,51.2,2.4,16),-6,.02)})
  })
}

/** The garden in the north: gravel, the round basin, the step with vases, and beds edged with clipped yews. */
function garden(k,m,o,t,ground){
  const {loose}=m
  k.using(story(['Parterre','Parterre'],['The garden front looks over gravel, a round basin and long lawns. The way east leads to the Grande Terrasse above the Seine, designed by Le Nôtre. It begins some 340 metres from here, outside this model.','Die Gartenfront blickt auf Kies, ein rundes Becken und lange Rasenflächen. Der Weg nach Osten führt zur Grande Terrasse über der Seine, die Le Nôtre entwarf. Sie beginnt rund 340 Meter von hier, außerhalb dieses Modells.']),()=>{
    const [x,z]=POOL,y=ground(x,z);k.using({ink:OLD,kind:ASHLAR},()=>{const r=round(x,z,11.8,40);k.solid(r,y-1,y+.42,{holes:[round(x,z,11.1,40)]})});k.water(round(x,z,11.2,40),y+.22);loose('#eef3f4',PLAIN,()=>{for(let i=0;i<7;i++){const a=i*.9;k.beam([x,y+.2,z],[x+Math.cos(a)*.35,y+4.2+(i%3)*.5,z+Math.sin(a)*.35],.1)}})
    // The low step in front of the moat, with pedestals.
    const line=[[79.4,-74.3],[51.6,-73.3],[14.5,-61.2],[-7.2,-54.2],[-32.8,-46.3]];for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),c=Math.max(1,Math.round(f.long/9));for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c;if(i===1&&j===c-1)continue;const [u,v]=f.at((a+b)/2,-1),h=ground(u,v);k.using({ink:WORN,kind:ASHLAR},()=>k.solid([f.at(a,.3),f.at(b,.3),f.at(b,-.3),f.at(a,-.3)],h-1.8,h+.55))}
      const [u,v]=line[i],h=ground(u,v);k.using({ink:OLD,kind:ASHLAR},()=>k.box(frame(u,v,f.turn),1.2,1.2,h-1.5,h+1.2));loose(TRIM,PLAIN,()=>{k.box(frame(u,v,f.turn),1.5,1.5,h+1.15,h+1.4);k.cone(u,v,.5,.22,h+1.4,h+1.8,10);k.cone(u,v,.22,.75,h+1.8,h+2.5,10);k.cone(u,v,.75,.8,h+2.5,h+2.7,10)})}
    for(const [r,q] of BEDS.entries()){
      for(const f of facesOf(out(q))){for(let u=3;u<f.long-2;u+=8.4){const [a,b]=f.at(u,-2.6);if(Math.max(Math.abs(a),Math.abs(b))>246)continue;const h=ground(a,b);loose('#38552f',LEAVES,()=>k.cone(a,b,.95,.05,h,h+2.6,8))}
        const c=Math.round(f.long/7);for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c,p=f.at((a+b)/2,-1);if(Math.max(Math.abs(p[0]),Math.abs(p[1]))>244)continue;const h=ground(...p);loose('#4a6a3a',LEAVES,()=>k.solid([f.at(a,-.5),f.at(b,-.5),f.at(b,-.95),f.at(a,-.95)],h-.3,h+.4));loose(['#c58a96','#d3b45f'][(j+r)%2],LEAVES,()=>k.solid([f.at(a+.6,-1.4),f.at(b-.6,-1.4),f.at(b-.6,-3.4),f.at(a+.6,-3.4)],h-.3,h+.22))}}
    }
    // Tubs and pots along the middle walk.
    for(let i=0;i<9;i++)for(const s of [-1,1]){const v=-122-i*13,u=-18-(-122-v)*-.31+s*9,h=ground(u,v);loose('#b5764f',PLAIN,()=>k.cone(u,v,.45,.62,h,h+.95,9));loose('#5c7a3a',LEAVES,()=>{k.cone(u,v,.4,.85,h+.9,h+1.7,8);k.cone(u,v,.85,.1,h+1.7,h+2.5,8)})}
  })
}
// The two long beds that lead to the great basin, read off the aerial picture.
const BEDS=[[[-103,-238],[-95,-242],[-64,-231],[-25,-113],[-43,-104],[-64,-109]],[[-39,-235],[-20,-264],[-4,-265],[34,-143],[25,-129],[2,-117],[-5,-120]]].map(r=>r.map(([x,z])=>[x,Math.max(-246,z)]))

export const castle=surveyed({
  id:'saintgermain',name:['Château de Saint-Germain-en-Laye','Schloss Saint-Germain-en-Laye'],place:['France','Frankreich'],spot:[2.09609,48.8979],zero:91,survey:250,office:'fr',park:60,reach:250,woods:[200,.1],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-74,-108],[90,-108],[90,-70],[60,-66],[-26,-40],[-60,-34],[-74,-50]],...TOWN,...BEDS]),
  level:[[[[-28,-3],[33,-24],[37,-20],[37,0],[-9,26],[-27,24]],0],[MOAT,(x,z,y)=>Math.hypot(x-15.4,z-51.2)<2.4?0:Math.min(y,-3.4)]],
  look:{loose:true,wall:['#e6dcc6',6],trim:'#e6dfcf',eaves:.2,finial:0,windows:null,parts:[]},
  more,
  about:['The ground, trees and houses around, the outline of the palace and the heights of its walls, terraces, towers and chapel come from the laser survey of the French mapping agency and from OpenStreetMap. The outer fronts, the chapel and the court are drawn after photographs, to about half a metre in place and a metre in height. Estimated are the eastern front, parts of the court, small windows, the gap between chapel and western wing, and the tops of the chimneys. Tracery, arms and ornament are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum, der Umriss des Schlosses und die Höhen von Mauern, Terrassen, Türmen und Kapelle stammen aus der Laservermessung des französischen Kartenamts und aus OpenStreetMap. Die Außenfronten, die Kapelle und der Hof sind nach Fotografien gezeichnet, in der Lage auf etwa einen halben, in der Höhe auf etwa einen Meter genau. Geschätzt sind die Ostfront, Teile des Hofs, kleine Fenster, die Lücke zwischen Kapelle und Westflügel und die Höhen der Kamine. Maßwerk, Wappen und Schmuck sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The palace after the restoration that Napoleon III ordered in 1862. It houses the National Museum of Archaeology.','Das Schloss nach der Wiederherstellung, die Napoleon III. 1862 befahl. Es beherbergt das Nationalmuseum für Archäologie.']]],
  home:[[0,7,2],222,17,170],cover:[[-6,8,6],214,14,130],mini:{view:[[2,2,0],215,32,240],foot:-6},
  sights:[[['Sainte-Chapelle','Sainte-Chapelle'],[-20,8,38],183,6,42],[['West front with the gate','Westfront mit dem Tor'],[-45,9,10],262,5,52],[['Court','Innenhof'],[-14,9,8],64,15,29,null,[80,46]],[['Garden front','Gartenfront'],[10,8,-32],344,5,110],[['Keep and bell turret','Donjon mit Glockentürmchen'],[-34,16,-14],306,8,62],[['Corner tower in the north-east','Eckturm im Nordosten'],[42,9,-36],42,3,72],[['Street front','Straßenfront'],[22,9,18],150,16,62],[['From above','Von oben'],[2,4,-2],200,55,190]],
  story:[['Louis VI built a castle on this plateau about 1122. Louis IX added a chapel between 1230 and 1238. The troops of the Black Prince burnt the place and spared only the chapel, and Charles V built it anew from 1364 to 1367 on a plan with five sides.','Ludwig VI. baute um 1122 eine Burg auf dieser Hochfläche. Ludwig IX. fügte von 1230 bis 1238 eine Kapelle hinzu. Die Truppen des Schwarzen Prinzen brannten alles nieder und verschonten nur die Kapelle, Karl V. baute die Burg von 1364 bis 1367 auf fünfeckigem Grundriss neu.'],
    ['Francis I married Claude of France in the chapel on 18 May 1514. From 1539 he had the castle turned into the palace seen today, and Henry II went on with it.','Franz I. heiratete am 18. Mai 1514 in der Kapelle Claude de France. Ab 1539 ließ er die Burg zum heutigen Schloss umbauen, Heinrich II. führte den Bau fort.'],
    ['Louis XIV lived here from 1666 until the court moved to Versailles in 1682. The five corner pavilions that Jules Hardouin-Mansart added for him were taken down again when Eugène Millet restored the palace. The first rooms of the museum opened in 1867.','Ludwig XIV. wohnte hier von 1666, bis der Hof 1682 nach Versailles zog. Die fünf Eckpavillons, die Jules Hardouin-Mansart für ihn anbaute, verschwanden wieder, als Eugène Millet das Schloss wiederherstellte. Die ersten Säle des Museums öffneten 1867.']],
  sources:[['Musée d’Archéologie nationale: the château','https://musee-archeologienationale.fr/sites/archeonat/files/chateau_anglais.pdf'],['Saint Germain Boucles de Seine: Château-Vieux','https://seine-saintgermain.fr/en/file/4959564/chateau-vieux'],['Encyclopædia Universalis: Saint-Germain-en-Laye','https://www.universalis.fr/encyclopedie/chateau-et-musee-de-saint-germain-en-laye/']]
})
