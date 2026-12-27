import {surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,GLASS,grow,PLAIN,PLASTER,SLATE,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on a measured outline and heights measured by laser. A(u, v): u runs along the front to the
// lake, v from the court to the lake, 0 is the middle of the south-west turret. 0 is 43 m above the sea, the water lies 1.2 m below.
const A=turned(-19.5,3.4,116.4)
const STONE='#efe9db',BASE='#ddd3bd',TRIM='#f3eee2',SLATES='#7b8087',LEAD='#4b5058',SAND='#ded3ba',WALL='#c4baa2',RED='#8c5444'
// Houses of the map within these rings are left out, and no trees of the survey grow there, see scripts/castle_france.py.
const BARE=[[[-36,-22],[-16,-36],[14,-34],[28,-44],[36,-38],[25,-20],[72,18],[86,38],[78,46],[58,44],[40,58],[8,62],[-24,56],[-44,34],[-48,0]]]
const COURT=[[-8,-22],[15,-20.5],[19.5,-15.5],[37,2],[62,24],[77,36.5],[72,41.5],[58.5,35.5],[55,29],[45,22],[33,12],[24.5,6],[14,7],[-8,-1]]
const YARD=grow(COURT,-1),HULL=[[-36,-22],[-20,-34],[9,-36],[15,-20.5],[19,-14.5],[37,3],[61,26],[52,38],[30,38],[8,38],[-30,30],[-38,10]]
const story=(name,text)=>({item:{name,text}})
const EAVES=14.9,TOP=25,CROWN=12.7,LOW=[3.45,2.7],HIGH=[8.25,2.85],R=[4.7,-5.4],S=[36.4,-5.4],N=[4.7,-28.2]

function more(k){k.using({ink:STONE,kind:PLASTER},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:LEAD}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#8a939c'}),{loose,block}=m
  /** A steep roof over any outline: every edge leans to the nearer end of the ridge, r or s. */
  const tent=(ring,r,s,y,top,over=.3)=>{
    const out=grow(ring,over),near=p=>Math.hypot(p[0]-r[0],p[1]-r[1])<=Math.hypot(p[0]-s[0],p[1]-s[1])?r:s,Q=([x,z],h)=>[x,h,z],low=y-over*.9
    k.using({ink:SLATES,kind:SLATE},()=>{out.forEach((a,i)=>{const b=out[(i+1)%out.length],p=near(a),q=near(b);p===q?o.up(Q(a,low),Q(b,low),Q(p,top)):o.up(Q(a,low),Q(b,low),Q(q,top),Q(p,top))});k.lid(out,low,[],true)})
  }
  /** The tall points of lead on ridges and turrets. */
  const spike=(x,y,z,h=4)=>loose(LEAD,PLAIN,()=>{k.cone(x,z,.42,.09,y-.7,y+h*.3,8);for(const [t,r] of [[.3,.26],[.42,.2],[.54,.24],[.66,.15],[.78,.17]]){k.cone(x,z,.05,r,y+h*(t-.045),y+h*t,7);k.cone(x,z,r,.05,y+h*t,y+h*(t+.05),7)}k.cone(x,z,.08,.02,y+h*.3,y+h*1.08,6)})
  /** Stepped stones that carry the crown, along a face or around a turret. */
  const stones=(f,y,{every=.78,w=.36,out=.45}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round(f.long/every));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-w/2,u+w/2,y-.42,y,out+.02);block(f,u-w/2,u+w/2,y-.78,y-.42,out*.66);block(f,u-w/2,u+w/2,y-1.08,y-.78,out*.33)}block(f,0,f.long,y-.06,y+.2,out+.12);block(f,0,f.long,y-1.3,y-1.12,.12)})
  /** A window with a cross of stone between two flat pilasters. */
  const pair=(f,u,[y,h],w=1.7,own={})=>{o.strips(f,[u-w/2-.36,u+w/2+.36],y-.1,y+h+.5,{w:.24,out:.09});loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.36)-.12,u+s*(w/2+.36)+.12,.9,3.1,.05)});return o.cross(f,u,y,w,h,{cross:[.55],panes:4,rim:.1,sill:false,...own})}
  const frames=(f,u,[y,h],w=1.7,c=.55,d=.24)=>loose(RED,WOOD,()=>{const p=(w-.17)/2,z=y+h*c;for(const s of [-1,1])for(const [a,b] of [[y,z-.09],[z+.09,y+h]]){const m=u+s*(p/2+.085);block(f,m-p/2,m-p/2+.09,a,b,-d,-d-.08);block(f,m+p/2-.09,m+p/2,a,b,-d,-d-.08);block(f,m-p/2,m+p/2,a,a+.09,-d,-d-.08);block(f,m-p/2,m+p/2,b-.09,b,-d,-d-.08)}})
  const win=(f,u,r,w)=>{frames(f,u,r,w);return pair(f,u,r,w)}
  const kit={k,m,o,tent,spike,stones,pair,frames,win}
  house(kit);turrets(kit);stairs(kit);court(kit)
})}

/** A dormer that grows out of the wall: window, pilasters, a gable that curves in, and points of stone. */
function dormer({k,m,o,frames},f,u,y,{w=3,wide=1.7,h=3.95,row=[.45,2.75],crest=3.1,deep=3.6,n=2,sides=0}={}){
  const {loose,block}=m,g=f.part(u-w/2,u+w/2,.24),c=w/2,ring=[g.at(0),g.at(w),g.at(w,-deep),g.at(0,-deep)],top=y+h+.32,open=[]
  open.push(...o.cross(g,c,y+row[0],wide,row[1],{n,cross:[.55],panes:3,rim:.1,sill:false,deep:.17}));if(n===2)frames(g,c,[y+row[0],row[1]],wide,.55,.08)
  for(const s of sides?[-1,1]:[])open.push(...o.cross(g,c+s*sides,y+row[0],.8,row[1],{n:1,cross:[.55],panes:3,rim:.08,sill:false,deep:.17}))
  k.solid(ring,y,y+h,{openings:open});o.lines(g,[[y,.26,.2],[y+h-.42,.12,.1],[y+h,.32,.26]])
  o.strips(g,sides?[.22,c-sides*.55,c+sides*.55,w-.22]:[.24,w-.24],y+.26,y+h-.05,{w:.3,out:.14})
  const q=g.at;o.hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),top-.1,top+crest*.5,{over:.03,gables:[1,1],ridge:SLATES})
  // The gable, wide below and narrow above, cut from one slab.
  const line=[[-.4,0],[.4,0],[.3,.12],[.235,.3],[.2,.52],[.19,.66],[-.19,.66],[-.2,.52],[-.235,.3],[-.3,.12]].map(([a,b])=>[a*w,top+b*crest])
  k.plate(g.frame(c,-.17),line,[],.36)
  loose(TRIM,PLAIN,()=>{
    block(g,c-w*.24,c+w*.24,top+crest*.66,top+crest*.72,.16,-.45);block(g,c-w*.13,c+w*.13,top+.12*crest,top+crest*.52,.06)
    const p=(a,b)=>{const [x,z]=g.at(c+a*w,-.12);return [x,top+b*crest,z]};for(const s of [-1,1]){k.beam(p(s*.42,.02),p(s*.29,.16),.36,.16);k.beam(p(s*.29,.16),p(s*.21,.55),.36,.13);for(const [a,b] of [[.36,.13],[.29,.3],[.25,.46]])k.cone(p(s*a,0)[0],p(s*a,0)[2],.13,.03,top+b*crest,top+b*crest+.35,5)}
    m.arch(g,c,top+crest*.72,top+crest*.72,w*.1,w*.05,.08,6)
  })
  for(const s of [.18,w-.18])o.pinnacle(g.at(s,-.1)[0],top,g.at(s,-.1)[1],crest*.62,.17);const t=g.at(c,-.12);o.pinnacle(t[0],top+crest*.8,t[1],crest*.36,.13);for(const s of [-1,1]){const t=g.at(c+s*w*.19,-.12);o.pinnacle(t[0],top+crest*.7,t[1],crest*.24,.09)}
}

function house(kit){
  const {k,m,o,spike,stones,win,pair,frames}=kit,{P,F,ring}=A,{loose,block}=m
  k.using(story(['House of Gilles Berthelot','Haus des Gilles Berthelot'],['Gilles Berthelot, a financier of Francis I, and his wife Philippe Lesbahy had it built from about 1518. The frame of the roof was finished in 1522. The crown with its walkway looks like that of a fortress, but it was only meant to show rank.','Gilles Berthelot, Finanzier Franz’ I., und seine Frau Philippe Lesbahy ließen es ab etwa 1518 bauen. Der Dachstuhl war 1522 fertig. Der Kranz mit dem Wehrgang sieht nach Festung aus, sollte aber nur Rang zeigen.']),()=>{
    const wall=ring([[-.35,1.8],[4.5,1.8],[4.5,.8],[36.8,.8],[36.8,1.8],[42.1,1.8],[42.1,-13.4],[37.5,-13.4],[37.5,-11.5],[24.7,-11.5],[24.7,-8.2],[18.3,-8.2],[18.3,-11.5],[9.6,-11.5],[9.6,-34.4],[2,-33],[-.35,-32.6]]),open=[]
    const So=F(4.5,.8,36.8,.8),Ea=F(42.1,.8,42.1,-12.5),We=F(-.35,-32,-.35,.8),Co=F(37.5,-11.5,9.6,-11.5),In=F(9.6,-11.5,9.6,-34)
    const s=u=>u-4.5,w=v=>v+32,c=u=>37.5-u,i=v=>-11.5-v,E=6.2
    const SX=[5.75,12.2,28.4,35.4],WX=[-27.6,-22.7,-17.8,-12.9,-8],CX=[35.3,28.9,13],IX=[-28.7,-22.3,-15.6]
    // To the lake: five axes, the middle one in three parts.
    for(const r of [LOW,HIGH]){for(const u of SX)open.push(...win(So,s(u),r));open.push(...win(So,s(20.9),r,1.7));for(const d of [-1.75,1.75])open.push(...o.cross(So,s(20.9+d),r[0],.82,r[1],{n:1,cross:[.55],panes:4,rim:.08,sill:false}));o.strips(So,[s(18.45),s(23.35)],r[0]-.1,r[0]+r[1]+.5,{w:.24,out:.09});open.push(...win(Ea,E,r,1.85))
      for(const [j,v] of WX.entries())if(j!==1||r===HIGH)open.push(...win(We,w(v),r))
      for(const u of CX)open.push(...win(Co,c(u),r,1.8))
      for(const v of IX)if(v!==-22.3||r===HIGH)open.push(...win(In,i(v),r,1.8))}
    // The window of the chapel to the west, the door of the wing to the court.
    open.push([We.at(w(WX[1])),2.5,'round',1.75,2.7,.5,'pane']);loose(TRIM,PLAIN,()=>{const u=w(WX[1]);m.arch(We,u,2.5,4.35,.95,.2,.16,12);block(We,u-1.35,u+1.35,2.2,2.45,.22);const p=(a,y)=>{const [x,z]=We.at(u+a,.1);return [x,y,z]};block(We,u-1.35,u+1.35,5.75,5.95,.24);k.beam(p(-1.35,6),p(0,7.1),.24,.18);k.beam(p(1.35,6),p(0,7.1),.24,.18);block(We,u-.6,u+.6,5.95,6.4,.06);for(const s of [-1,1])block(We,u+s*1.2-.12,u+s*1.2+.12,2.45,5.75,.1)})
    open.push([In.at(i(-22.3)),.85,'round',1.6,2.75,.5,'door']);loose(TRIM,PLAIN,()=>{const u=i(-22.3);m.arch(In,u,.85,2.8,.85,.26,.14,12);block(In,u-1.5,u+1.5,3.85,4.1,.26);block(In,u-1.3,u+1.3,4.1,4.45,.12);block(In,u-1.4,u+1.4,4.45,4.62,.24);block(In,u-.75,u+.75,4.62,5.3,.1);m.arch(In,u,5.3,5.3,.45,.3,.1,8);for(const s of [-1,1]){m.arch(In,u+s*1.05,4.62,4.62,.3,.3,.1,6);block(In,u+s*1.3-.15,u+s*1.3+.15,.85,3.85,.14)}})
    // Little lights in the foot, arrow slits beside the turrets.
    const hole=(f,u,y,w,h)=>{loose(TRIM,PLAIN,()=>block(f,u-w/2-.12,u+w/2+.12,y-.1,y+h+.12,.04));loose('#33383c',GLASS,()=>{const p=(a,b)=>{const [x,z]=f.at(u+a,.05);return [x,y+b,z]};k.quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h))})}
    for(const [f,l] of [[So,[8.8,17.2,25,32]],[We,[4.4,9.3,12.6]],[Ea,[2.6]]])for(const u of l)hole(f,u,1.3,.8,.5)
    const SE=F(36.8,1.8,42,1.8),SW=F(-.3,1.8,4.5,1.8);for(const f of [SE,SW])for(const y of [4.4,8.9])hole(f,f===SE?1.1:3.7,y,.35,.6)
    const NE=F(42,-13.4,37.5,-13.4);for(const y of [4.4,8.9])hole(NE,3.4,y,.4,.65)
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(grow(wall,.12),-2.6,.9,{out:.25}));k.using({ink:'#62786f',kind:WATER,loose:true},()=>k.lid(grow(wall,1.2),-1.16));k.solid(wall,.8,EAVES,{openings:open})
    const outer=[SW,So,SE,Ea,We,F(4.5,1.8,4.5,.8),F(36.8,.8,36.8,1.8)],yard=[Co,In,NE,F(37.5,-13.4,37.5,-11.5),F(9.6,-34.4,2,-33)]
    for(const f of [...outer,...yard])o.lines(f,[[.75,.22,.22],[3.08,.24,.18],[6.6,.2,.14],[7.85,.22,.16],...outer.includes(f)?[]:[[11.75,.2,.14],[EAVES-.35,.4,.34]]])
    // The crown towards the water: a walkway with small red windows, dormers between them.
    const small=(f,list)=>{const open=[],b=[f.at(0,.45),f.at(f.long,.45),f.at(f.long,-.1),f.at(0,-.1)];for(const u of list){open.push([f.at(u,.45),13.35,'rect',.72,.85,.16,'stone']);loose(RED,WOOD,()=>block(f,u-.36,u+.36,13.35,14.2,.4,.28));loose('#35332f',PLAIN,()=>block(f,u+.72,u+.78,13.5,14.05,.47))}k.solid(b,CROWN,EAVES,{openings:open});stones(f,CROWN);loose(TRIM,PLAIN,()=>block(f,0,f.long,EAVES-.25,EAVES+.02,.62,-.1,.5))}
    const pairs=(l,xs,w=1.5)=>{const out=[];for(let u=.7;u<l-.5;u+=1.42)if(xs.every(x=>Math.abs(u-x)>w+.45))out.push(u);return out}
    small(So,pairs(So.long,SX.map(s)));small(Ea,pairs(Ea.long,[E]).filter(u=>u>2.6&&u<11));small(We,pairs(We.long,WX.map(w)).filter(u=>u>3&&u<30));small(SE,[1.2]);small(SW,[3.6])
    for(const u of SX)dormer(kit,So.part(0,So.long,.45),s(u),12.9);for(const v of WX)dormer(kit,We.part(0,We.long,.45),w(v),12.9);dormer(kit,Ea.part(0,Ea.long,.45),E,12.9,{w:3.2,wide:1.85})
    for(const u of CX)dormer(kit,Co,c(u),12.95,{w:3.1,wide:1.8});for(const v of IX)dormer(kit,In,i(v),12.95,{w:3.1,wide:1.8})
    // The great dormer to the lake stands back in the roof.
    dormer(kit,So.part(0,So.long,-.95),s(20.9),15.6,{w:4.7,h:4.1,row:[.95,2.5],wide:1.6,crest:4.6,deep:5.2,sides:1.55});loose(TRIM,PLAIN,()=>{const f=So.part(0,So.long,-.9);o.lines(f,[[16.35,.16,.16]],{from:s(18.6),to:s(23.2)})})
    // Roofs of the house and the wing, with one slope to the west and the south.
    const over={over:.3,ridge:'#a9aba6'}
    o.hip([P(-.8,-11.5),P(42.5,-11.5),P(42.5,1.25),P(-.8,1.25)],P(...R),P(...S),EAVES,TOP,over)
    o.hip([P(-.8,-32.9),P(9.6,-32.9),P(9.6,R[1]),P(-.8,R[1])].map((_,i,a)=>a[(i+3)%4]),P(...R),P(...N),EAVES,TOP,{...over,gables:[1,0]})
    for(const p of [R,S,N]){const [x,z]=P(...p);spike(x,TOP,z,p===R?3.4:4.6)}
    for(const [a,b,c,d,x,y] of [[36.4,-13.6,42.3,-8,39.6,-11],[36.4,-2,42.3,2.2,39.4,-1],[-.7,-2,4.9,2.2,2.3,-1]])kit.tent(A.box(a,b,c,d),P(x,y),P(x,y),EAVES,19.4,.2)
    // Chimneys: shafts of stone with a belt of brick lozenges.
    for(const [u,v,l,w_,y] of [[31,-6.7,2.1,2.9,28.8],[17.7,-7.2,1.4,1.4,27.4],[4.2,-11.2,2.2,1.2,28.2],[3.5,-25.2,1.5,1.3,28.2],[3.6,-21.2,1.5,1.3,28.2],[1.6,-29.5,.9,.9,22.6],[39.4,-10.4,.9,.9,21.8]])chimney(u,v,l,w_,y)
    function chimney(u,v,l,w,y){
      const q=e=>{const a=l/2+e,b=w/2+e,c=Math.min(a,b)*.42;return ring([[u-a+c,v-b],[u+a-c,v-b],[u+a,v-b+c],[u+a,v+b-c],[u+a-c,v+b],[u-a+c,v+b],[u-a,v+b-c],[u-a,v-b+c]])},big=l>2&&w>2
      k.solid(q(0),16,y-.4);loose(TRIM,PLAIN,()=>{k.solid(q(.12),y-1.75,y-1.6);k.solid(q(.2),y-.42,y-.25);k.solid(q(.32),y-.25,y)});loose('#a27868',PLAIN,()=>k.solid(q(.03),y-1.6,y-.42));loose('#35332f',PLAIN,()=>k.solid(q(-.3),y-.1,y+.03))
      loose('#cdb9a6',PLAIN,()=>{for(const f of facesOf(q(.03))){const n=Math.max(1,Math.round(f.long/.55)),e=f.long/n;for(let i=0;i<n;i++){const p=(a,b)=>{const [x,z]=f.at((i+a)*e,.02);return [x,y-1.6+b*1.18,z]};k.beam(p(0,0),p(1,1),.05);k.beam(p(1,0),p(0,1),.05)}if(f.long>.4)for(let i=0;i<=(big?n:1);i++){const a=big?i*e:i*f.long;block(f,Math.max(0,a-.06),Math.min(f.long,a+.06),TOP-3,y-1.75,.05)}}})
    }
  })
}

function turrets({k,m,o,spike,stones,frames}){
  const {P,bear}=A,{loose,block}=m
  /** A turret with a crown and a cone. foot: its corbel starts there, else it stands on the ground. windows: [bearing, [foot, height] ...]. */
  function turret(u,v,r,windows,{foot,tip,aedicule=[],n=36,wide=1,h=4.4}){
    const [x,z]=P(u,v),W=windows.map(([b])=>[bear(b),wide+.55]),open=windows.flatMap(([b,...ys])=>{const f=side(x,z,r,bear(b),wide+.55),c=f.long/2;return ys.flatMap(([y,h])=>{loose(RED,WOOD,()=>{for(const s of [-1,1])block(f,c+s*(wide/2-.05)-.05,c+s*(wide/2-.05)+.05,y,y+h,-.24,-.32)});return o.cross(f,c,y,wide,h,{n:1,cross:h>2?[.55]:[],rim:.12,panes:h>2?4:2,sill:false})})})
    const base=foot===undefined?-2.6:3.1
    k.solid(drum(x,z,r,W,n),foot===undefined?.8:3.1,CROWN-.2,{openings:open})
    if(foot===undefined)k.using({ink:BASE,kind:ASHLAR},()=>k.cone(x,z,r+.35,r+.12,base,.9,n));else{const q=[.1,.3,.52,.7,.84,.94,1.02],e=(3.1-foot)/6;loose(STONE,PLAIN,()=>{for(let i=0;i<6;i++){k.cone(x,z,r*q[i],r*q[i+1],foot+i*e,foot+(i+.72)*e,n);k.cone(x,z,r*q[i+1]+.06,r*q[i+1]+.06,foot+(i+.68)*e,foot+(i+1)*e,n)}})}
    loose(TRIM,PLAIN,()=>{for(const y of [3.05,6.6,7.85])k.cone(x,z,r+.1,r+.2,y,y+.22,n);k.cone(x,z,r+.06,r+.14,CROWN-1.3,CROWN-1.12,n)})
    const R=r+.45,c=Math.round(6.2832*r/.8);for(let i=0;i<c;i++){const f=side(x,z,r,i/c*360,.36);loose(TRIM,PLAIN,()=>{block(f,0,f.long,CROWN-.42,CROWN,.47);block(f,0,f.long,CROWN-.78,CROWN-.42,.31);block(f,0,f.long,CROWN-1.08,CROWN-.78,.15)})}
    k.cone(x,z,r,R,CROWN-.35,CROWN-.05,n);const up=[],flat=[],e=Math.round(6.2832*R/1.35);for(let i=0;i<e;i++){const b=(i+.5)/e*360;if(aedicule.some(a=>Math.abs((bear(a)-b+540)%360-180)<26))continue;flat.push([b,.95]);const f=side(x,z,R,b,.95);up.push([f.at(.475),13.4,'rect',.62,.85,.16,'stone']);loose(RED,WOOD,()=>block(f,.165,.785,13.4,14.25,-.06,-.14))}
    k.solid(drum(x,z,R,flat,n),CROWN-.05,EAVES+.35,{openings:up});loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.06,R+.2,CROWN-.1,CROWN+.2,n);k.cone(x,z,R+.02,R+.24,EAVES+.1,EAVES+.4,n)})
    // A taller window in its own small house, on the side that is seen first.
    for(const a of aedicule){
      const f=side(x,z,R+.12,bear(a),1.75),c=f.long/2,y=CROWN+.2,q=[f.at(0),f.at(1.75),f.at(1.75,-1.7),f.at(0,-1.7)];k.solid(q,y,y+3.3,{openings:o.cross(f,c,y+.45,.95,2.1,{n:1,cross:[.55],rim:.1,panes:3,sill:false})});o.strips(f,[.2,1.55],y+.1,y+2.8,{w:.24,out:.12});o.lines(f,[[y+2.75,.14,.12],[y+3.2,.26,.24]]);frames(f,c,[y+.45,2.1],.95)
      loose(TRIM,PLAIN,()=>{m.arch(f,c,y+3.46,y+3.46,.42,.22,.12,8);block(f,c-.45,c+.45,y+3.46,y+3.75,.04,-.3)});loose(STONE,PLAIN,()=>{const w=f.at(c,-.12);k.cone(w[0],w[1],.5,.2,y+3.4,y+4,8)});for(const s of [.12,1.63]){const w=f.at(s,-.1);o.pinnacle(w[0],y+3.46,w[1],1.35,.14)}const w=f.at(c,-.1);o.pinnacle(w[0],y+4,w[1],1.2,.13)
      k.using({ink:SLATES,kind:SLATE},()=>k.solid([f.at(.05,-.4),f.at(1.7,-.4),f.at(1.7,-1.9),f.at(.05,-1.9)],y+3.3,y+3.5))
    }
    k.using({ink:SLATES,kind:SLATE},()=>{const y=EAVES+.35,q=tip-y;k.cone(x,z,R+.35,R*.86,y,y+q*.13,n);k.cone(x,z,R*.86,.14,y+q*.13,tip,n,{under:false})});spike(x,tip,z,h)
  }
  k.using(story(['Turrets over the water','Türme über dem Wasser'],['Slim corner turrets on stepped stones, with a crown and a cone of slate.','Schlanke Ecktürme auf gestuften Steinen, mit Kranz und Kegeldach aus Schiefer.']),()=>{
    turret(0,0,2.75,[[225,LOW],[180,[9,1.2]],[270,[4.6,1.1]]],{foot:.1,tip:21.6,aedicule:[225]})
    turret(41.2,.5,2.45,[[135,[4.2,1.3],HIGH],[190,[4.4,.9]]],{foot:.1,tip:22,aedicule:[135]})
    turret(.3,-31.5,2.35,[[315,[4.6,1],HIGH]],{foot:-.2,tip:21.6,aedicule:[315]})
  })
  k.using(story(['Tower of the 19th century','Turm des 19. Jahrhunderts'],['The two towers towards the court were added by the Biencourt family, in 1848 and 1856, in the style of the old house.','Die beiden Türme zum Hof ließ die Familie Biencourt 1848 und 1856 im Stil des alten Hauses anbauen.']),()=>{
    turret(41.5,-12.7,2.45,[[20,[4.2,1.3],HIGH],[70,HIGH]],{foot:1,tip:22,aedicule:[40]})
    turret(13.5,-35,3.25,[[62,LOW,[6.75,1.05],[8.3,2.9]],[-20,LOW,HIGH],[170,LOW,HIGH]],{tip:22.4,aedicule:[62,170],n:44,wide:1.15,h:4.6})
  })
}

/** The great stair: a bay with open arches in three storeys. */
function stairs(kit){
  const {k,m,o}=kit,{F}=A,{loose,block}=m,f=F(25.05,-11.95,17.95,-11.95),L=f.long,c=L/2,D=1.12
  k.using(story(['The great stair','Die große Treppe'],['One of the first straight stairs in the Italian manner in France, set in the middle of the house. Two arches on every floor open to the court. The salamander of Francis I and the ermine of Queen Claude are carved below them.','Eine der ersten geraden Treppen nach italienischer Art in Frankreich, mitten im Haus. Auf jedem Stock öffnen sich zwei Bögen zum Hof. Darunter sind der Salamander Franz’ I. und das Hermelin der Königin Claude gehauen.']),()=>{
    const open=(w,y,h)=>[-D,D].map(d=>{const r=w/2,q=[[d-r,y],[d+r,y]];for(let i=0;i<=12;i++){const a=i/12*Math.PI;q.push([d+Math.cos(a)*r,y+h-r+Math.sin(a)*r])}return q}),slab=(y0,y1,half,holes)=>k.plate(f.frame(c,-.45),[[-half,y0],[half,y0],[half,y1],[-half,y1]],holes,.9)
    slab(.6,14.7,c,[...open(1.5,.85,2.65),...open(1.55,5.65,2.85),...open(1.55,10.6,2.85)]);slab(14.7,20.1,c-.95,open(1.55,15.95,3))
    // The stair behind the arches: landings, a dark wall, flights that rise from arch to arch.
    loose('#8d8474',PLAIN,()=>{k.solid([f.at(.6,-3.5),f.at(L-.6,-3.5),f.at(L-.6,-3.7),f.at(.6,-3.7)],.8,14.8);k.solid([f.at(1.2,-.95),f.at(L-1.2,-.95),f.at(L-1.2,-1),f.at(1.2,-1)],15.8,19.8);for(const y of [5.35,10.3,15.6])k.solid([f.at(.6,-.8),f.at(L-.6,-.8),f.at(L-.6,-3.3),f.at(.6,-3.3)],y-.25,y)});loose('#b3a993',PLAIN,()=>{for(const [y,s] of [[1,1],[5.4,-1],[10.35,1]]){const p=(u,h)=>{const [x,z]=f.at(u,-2.3);return [x,h,z]};k.beam(p(s>0?.8:L-.8,y),p(s>0?L-.8:.8,y+4.4),1.6,.35)}})
    loose('#5b4a38',WOOD,()=>block(f,c+D-.72,c+D+.72,.85,3.4,-.55,-.7));for(const y of [5.9,10.85,16.2])loose('#d8d2c2',PLAIN,()=>{for(const d of [-D,D])block(f,c+d-.77,c+d+.77,y+.35,y+.45,-.35,-.42)})
    // Sides of the top storey, in the roof.
    for(const u of [.95,L-1.25])k.solid([f.at(u),f.at(u+.3),f.at(u+.3,-3.4),f.at(u,-3.4)],14.7,20.1)
    for(const [y,h] of [[.85,2.65],[5.65,2.85],[10.6,2.85],[15.95,3]])loose(TRIM,PLAIN,()=>{for(const d of [-D,D]){m.arch(f,c+d,y,y+h-.77,.78,.14,.1,12);block(f,c+d-.1,c+d+.1,y+h-.05,y+h+.25,.16)}})
    // Pilasters, columns on the piers, friezes and panels below the arches.
    const us=[c-2.25,c,c+2.25];o.strips(f,us,.85,4.2,{w:.42,out:.16});for(const [a,b] of [[5.35,9.3],[10.3,14.1],[15.7,19.6]])o.strips(f,us,a,b,{w:.36,out:.2});for(const u of [.3,L-.3])for(const [a,b] of [[.85,4.2],[4.9,9.3],[9.9,14.1]])m.pillar(f,u,.12,.2,a,b,{step:.6})
    o.lines(f,[[4.2,.3,.34],[4.75,.16,.2],[9.3,.24,.3],[10,.18,.22],[14.1,.26,.34],[14.65,.22,.26]]);o.lines(f,[[15.7,.16,.2],[19.6,.2,.26],[20,.32,.4]],{from:.8,to:L-.8})
    loose(TRIM,PLAIN,()=>{for(const [y,h] of [[4.95,.6],[10.05,.42],[14.9,.7]])for(const d of [-D,D]){block(f,c+d-.75,c+d+.75,y,y+h,.05);
      // A salamander or an ermine, only hinted at.
      const p=(a,b)=>{const [x,z]=f.at(c+d+a,.1);return [x,y+b*h,z]};const q=[[-.5,.35],[-.25,.6],[0,.42],[.25,.6],[.5,.4]];for(let i=0;i<4;i++)k.beam(p(...q[i]),p(...q[i+1]),.12,.14)}
      for(const [y,n] of [[9.55,16],[14.4,16],[19.8,12]])for(let i=0;i<n;i++){const a=y>19?1:.2,u=a+(i+.5)*(L-2*a)/n;block(f,u-.1,u+.1,y,y+.22,.2)}
      for(const u of [c-2.25,c,c+2.25])for(const y of [5.6,10.6])m.arch(f,u,y+1.2,y+1.9,.13,.07,.24,6)})
    // Shell niches at both sides of the top storey.
    for(const s of [-1,1]){const u=c+s*3.05,g=f.part(u-.5,u+.5,-.05);k.solid([g.at(0),g.at(1),g.at(1,-.8),g.at(0,-.8)],14.7,18.9);loose('#c9c2b2',PLAIN,()=>block(g,.24,.76,15.9,17.6,.02));loose(TRIM,PLAIN,()=>{m.arch(g,.5,15.9,17.5,.28,.12,.12,8);block(g,-.05,1.05,15.6,15.8,.16);block(g,-.05,1.05,18.7,18.95,.18)});const [x,z]=g.at(.5,-.3);o.pinnacle(x,18.95,z,1.8,.2)}
    // The gable in three steps, with a niche and points.
    const y=20.3,line=[[-2.35,y],[2.35,y],[2,y+.7],[1.55,y+1],[1.4,y+1.9],[1,y+2.2],[.85,y+3.1],[-.85,y+3.1],[-1,y+2.2],[-1.4,y+1.9],[-1.55,y+1],[-2,y+.7]];k.plate(f.frame(c,-.3),line,[],.55)
    loose(TRIM,PLAIN,()=>{block(f,c-1.1,c+1.1,y+3.1,y+3.3,.14,-.7);block(f,c-1.5,c+1.5,y+1.95,y+2.08,.1);block(f,c-.55,c+.55,y+.35,y+1.6,.08);m.arch(f,c,y+1.6,y+1.6,.4,.18,.1,8);m.arch(f,c,y+3.3,y+3.3,.55,.2,.05,8);for(const s of [-1,1])m.arch(f,c+s*1.05,y+.7,y+.7,.24,.12,.1,10,0,360)})
    for(const [u,h,t] of [[2.3,0,1.7],[1.62,1,1.4],[1.1,2.2,1.3]])for(const s of [-1,1]){const [x,z]=f.at(c+s*u,-.25);o.pinnacle(x,y+h,z,t,.17)}const [x,z]=f.at(c,-.25);o.pinnacle(x,y+3.9,z,1.3,.17)
    const q=f.at;o.hip([q(c-2.5,-.4),q(c-2.5,-6.4),q(c+2.5,-6.4),q(c+2.5,-.4)],q(c,-.4),q(c,-6.4),20.1,24.2,{over:.08,gables:[1,1]})
  })
}

function court({k,m}){
  const {loose,block}=m
  k.using(story(['Court on the island','Hof auf der Insel'],['The castle stands on an island of the Indre. The basin that mirrors it belongs to the park, which the Biencourt family laid out in the English manner in the 19th century.','Das Schloss steht auf einer Insel der Indre. Das Becken, in dem es sich spiegelt, gehört zum Park, den die Familie Biencourt im 19. Jahrhundert nach englischer Art anlegte.']),()=>{
    k.using({ink:WALL,kind:ASHLAR,loose:true},()=>{k.solid(COURT,-2.6,.8,{out:.3,top:[SAND,CLOTH]});loose('#cfc6b0',PLAIN,()=>{const edge=[[19.8,-15.2],[37,2],[62,24],[75,34.6]],other=[[69,40],[58.5,35.5],[55,29],[45,22],[33,12],[26,7.6]];for(const l of [edge,other])for(let i=0;i<l.length-1;i++){const f=facesOf([l[i+1],l[i]])[0];block(f,0,f.long,.75,1.55,.12,-.32);block(f,0,f.long,1.55,1.68,.2,-.4)}
      const f=facesOf([[14.6,-20.3],[8.8,-20.6]])[0];block(f,0,f.long,.75,1.6,.12,-.3)})})
    // The bridge of wood over the arm of the river.
    const a=[17.2,-17.6],b=[30.5,-39.6],f=facesOf([a,b])[0],g=f.part(0,f.long,2.6),h=f.part(0,f.long,-2.6)
    k.using({ink:'#a89a80',kind:WOOD,loose:true},()=>k.solid([g.at(-1),g.at(f.long+1),h.at(f.long+1),h.at(-1)],.55,.84))
    k.using({ink:WALL,kind:ASHLAR,loose:true},()=>{for(const t of [.33,.66]){const u=f.long*t;k.solid([g.at(u-.4),g.at(u+.4),h.at(u+.4),h.at(u-.4)],-2.6,.55)}k.solid([g.at(f.long-1),g.at(f.long+5),h.at(f.long+5),h.at(f.long-1)],-2.6,.8,{top:[SAND,CLOTH]});for(const r of [g,h])for(const u of [-.4,f.long]){const [x,z]=r.at(u);k.solid(round(x,z,.45,4,45),.5,2.1)}})
    loose('#8b6f52',WOOD,()=>{for(const r of [g,h]){const n=8,e=(f.long-.4)/n,p=(i,y)=>{const [x,z]=r.at(i*e);return [x,y,z]};k.beam(p(0,1.8),p(n,1.8),.16,.12);k.beam(p(0,1),p(n,1),.12,.1);for(let i=0;i<=n;i++)k.beam(p(i,.8),p(i,1.8),.13);for(let i=0;i<n;i++){k.beam(p(i,1),p(i+1,1.75),.08);k.beam(p(i+1,1),p(i,1.75),.08)}}})
  })
}

export const castle=surveyed({
  id:'azay',name:['Château d’Azay-le-Rideau','Schloss Azay-le-Rideau'],place:['France','Frankreich'],spot:[.46589,47.25904],zero:43,survey:170,office:'fr',park:90,reach:135,themes:[['5',['Renaissance','Renaissance']]],
  soil:{uGrass:'#5b7340',uDry:'#76844f',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#c9bd9f',uWater:'#46594f'},
  clear:clearOf(BARE),
  // The laser puts the water too low, photographs show it 2 m below the court.
  land:(x,z,y)=>within(YARD,x,z)?.2:within(HULL,x,z)?-1.2:Math.max(y,-1.2),
  look:{loose:true,wall:['#ddd2bc',6],trim:'#e6dfcf',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency. The level of the water is read off photographs. The outline of the castle comes from OpenStreetMap and the aerial picture. The ridge and eaves of the main wing are measured by laser; over the west wing the survey has a gap, its roof is drawn as high as the main one after photographs. Fronts, dormers, turrets and chimneys are drawn by hand after photographs, to about half a metre. The carving, above all at the great stair, is much simplified. The inside is missing.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts. Die Höhe des Wassers ist aus Fotografien abgelesen. Der Umriss des Schlosses folgt OpenStreetMap und dem Luftbild. First und Traufe des Hauptflügels sind mit Laser gemessen; über dem Westflügel hat die Vermessung eine Lücke, sein Dach ist nach Fotografien so hoch gezeichnet wie das andere. Fronten, Gauben, Türme und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Der Bauschmuck, vor allem an der großen Treppe, ist stark vereinfacht. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle on its island in the Indre.','Das Schloss auf seiner Insel in der Indre.']]],
  mini:{view:[[-2,8,0],165,40,90],foot:-2.6},
  home:[[-2,8,0],138,12,92],
  sights:[[['Lake front','Seeseite'],[0,9,8],195,5,72],[['Court and great stair','Hof und große Treppe'],[-2,9,0],48,12,56,0,[80,38]],[['The great stair','Die große Treppe'],[5,10.5,2],42,4,34,0,[75,36]],[['West wing over the water','Westflügel über dem Wasser'],[-14,9,-8],328,3,56],[['From above','Von oben'],[0,4,0],60,48,120,0,[120,45]]],
  story:[['Gilles Berthelot, a financier in the service of Francis I, and his wife Philippe Lesbahy had the castle built from about 1518. The roof timbers were cut in the winter of 1518 to 1519, and the frame stood in 1522. It was never finished: Berthelot fell from favour and fled, and in 1527 the king seized it and gave it to Antoine Raffin.','Gilles Berthelot, Finanzier im Dienst Franz’ I., und seine Frau Philippe Lesbahy ließen das Schloss ab etwa 1518 bauen. Das Holz für das Dach wurde im Winter 1518 auf 1519 geschlagen, 1522 stand der Dachstuhl. Fertig wurde es nie: Berthelot fiel in Ungnade und floh, 1527 zog der König das Schloss ein und gab es Antoine Raffin.'],
    ['In 1791 Charles de Biencourt bought Azay. His family added the two towers towards the court in 1848 and 1856 and laid out the park with the water that mirrors the castle. It has belonged to the state since 1905.','1791 kaufte Charles de Biencourt Azay. Seine Familie fügte 1848 und 1856 die beiden Türme zum Hof an und legte den Park mit dem Wasser an, in dem sich das Schloss spiegelt. Seit 1905 gehört es dem Staat.']],
  sources:[['Centre des monuments nationaux: Château d’Azay-le-Rideau','https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/12655410e4350c669a8cc1e535453723.pdf'],['Centre des monuments nationaux: Azay-le-Rideau','https://artsandculture.google.com/story/TAVRM70_qbuyLw']]
})
