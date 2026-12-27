import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,frame,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the garden front to the south-east,
// v from the medieval side to the garden in the south-west. 0 is the court of honour, 99 m above the sea.
const D=turned(0,0,135),{P,F,box,ring,bear}=D
const STONE='#c6bca7',TRIM='#e2dac6',SLATES='#5f6468',LEAD='#9aa2a5',BRICKS='#b39385',TILE='#94705c',PINK='#d2a599',GREY='#beb7a6',HEDGE='#3c5530'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-44,-23],[-27,-40],[-9,-36],[16,-20],[31,-4],[18,8],[33,23],[12,45],[-4,28],[1,23]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground){k.using({ink:STONE,kind:PLASTER},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t={...tools(k,m,o),...extras(k,m,o)},all=[k,m,o,t]
  main(...all);pavilions(...all);gatehouse(...all);towers(...all);newWing(...all);chapel(...all);k.using({loose:true},()=>yard(...all,ground))
})}

function tools(k,m,o){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** A window with its frame, c its middle in the plan. */
  const win=(f,c,y,w,h,{n=w>1.05?2:1,bars=h>1.7?[.6]:[],kind='rect',panes=0,rim=.14,hood,sill=true,link=false}={})=>{const u=f.c?f.c(c):c;if(link)loose(TRIM,PLAIN,()=>{const e=.42,q=Math.max(1,Math.round(h/e)),d=h/q;for(let i=0;i<q;i++)for(const s of [-1,1]){const a=u+s*(w/2+.02),b=u+s*(w/2+(i%2?.6:.32));block(f,Math.min(a,b),Math.max(a,b),y+i*d+.01,y+(i+1)*d-.01,.035)}});return o.cross(f,u,y,w,h,{n:kind==='rect'?n:1,cross:kind==='rect'?bars:[],kind,rim:kind==='rect'?rim:0,panes,post:.12,deep:.3,sill,hood,ink:TRIM})}
  const hole=(f,c,y,w=.4,h=.7,back='dark')=>[f.at(f.c?f.c(c):c),y,'rect',w,h,.35,back]
  const door=(f,c,y,w,h,kind='segment')=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.03,.18,.07,8));return [f.at(u),y,kind,w,h,.35,'door']}
  /** A chimney of brick with a rim. */
  const stack=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK,ribs=0}={})=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink,kind},()=>k.box(g,l,w,y0,y1-.25));loose(ink,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-.9,y1-.75);k.box(g,l+.26,w+.26,y1-.25,y1);if(ribs)for(const [L,W] of [[l,w]])for(let i=0;i<ribs;i++)for(const s of [-1,1]){const [a,b]=at(g,(i+.5)*L/ribs-L/2,s*W/2);k.box(frame(a,b,D.turn),.14,.14,y0+.5,y1-.9)}});loose('#33302c',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.03))}
  /** Roof sides: lines [u, v, y] pairs from the eaves to the ridge. */
  let skin={ink:SLATES,kind:SLATE},cap=LEAD
  /** Roofs drawn meanwhile are of tiles. */
  const tiled=draw=>{const a=skin,b=cap;skin={ink:TILE,kind:TILES};cap=TILE;draw();skin=a;cap=b}
  const slope=(...rows)=>k.using(skin,()=>{for(let i=0;i<rows.length-1;i++){const [a,b]=rows[i],[c,d]=rows[i+1],q=[p(...a),p(...b)];Math.hypot(c[0]-d[0],c[1]-d[1])<.01?o.up(...q,p(...c)):o.up(...q,p(...d),p(...c))}})
  const crest=(a,b)=>loose(cap,PLAIN,()=>k.beam(p(...a),p(...b),.26,.18))
  /** A roof over a box of the plan, its ridge along u or v; ends: [first, last] metres of hip, 0 for a gable. */
  const over=([u0,v0,u1,v1],y,top,{along='u',ends=[0,0],mid,out=.3,low=y}={})=>{
    const U=along==='u',a=U?u0:v0,b=U?u1:v1,c=U?v0:u0,d=U?v1:u1,h=mid??(c+d)/2,q=(s,t,e)=>U?[s,t,e]:[t,s,e],A=ends[0]?a-out:a,B=ends[1]?b+out:b,C=c-out,E=d+out,r=[q(a+ends[0],h,top),q(b-ends[1],h,top)],e1=y-out*.8,e2=low-out*.8
    slope([q(A,C,e1),q(B,C,e1)],r);slope([q(A,E,e2),q(B,E,e2)],r);if(ends[0])slope([q(A,C,e1),q(A,E,e2)],[r[0],r[0]]);if(ends[1])slope([q(B,C,e1),q(B,E,e2)],[r[1],r[1]]);crest(...r)
  }
  /** A pointed iron on a roof. */
  const vane=(u,v,y,h=1.6)=>{const [x,z]=P(u,v);loose('#33383c',PLAIN,()=>{k.cone(x,z,.06,.03,y,y+h,5);k.cone(x,z,.02,.15,y+h*.25,y+h*.35,6);k.cone(x,z,.15,.02,y+h*.35,y+h*.45,6);k.beam([x-.25,y+h*.7,z],[x+.25,y+h*.7,z],.05)})}
  /** A round tower: list [bearing in the plan, foot, w, h, lights or 0]. */
  const tower=(u,v,r,{y0,eaves,top,list=[],n=28,ink=STONE,kind=RUBBLE,lip=.35,flare=.16,foot=0}={})=>{
    const [x,z]=P(u,v),flat=new Map();for(const [b,,w] of list)flat.set(b,Math.max(flat.get(b)||0,w+.5))
    k.using({ink,kind},()=>k.solid(drum(x,z,r,[...flat].map(([b,w])=>[bear(b),w]),n),y0,eaves,{out:foot,openings:list.flatMap(([b,y,w,h,l])=>{const f=side(x,z,r,bear(b),flat.get(b));return l?win(f,f.long/2,y,w,h,{n:l,rim:.1}):[hole(f,f.long/2,y,w,h)]})}))
    if(top){loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.2,eaves-.25,eaves,n));const h=top-eaves;o.bell(x,z,[[r+lip,eaves-.12],[r*.84,eaves+h*flare],[.06,top]],{n});loose(LEAD,PLAIN,()=>k.cone(x,z,.16,.05,top-.6,top+.35,7));vane(u,v,top+.2,1.3)}
    return [x,z]
  }
  /** A tall window with a pointed arch and stone tracery. */
  const lancet=(f,c,y,w,h,{posts=1}={})=>{const u=f.c?f.c(c):c,s=y+h-w*.87;loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){block(f,u+e*(w/2+.09)-.09,u+e*(w/2+.09)+.09,y,s,.07);for(let i=0;i<5;i++){const q=j=>{const a=j/5*Math.PI/3;return o.spot(f,u+e*(Math.cos(a)*w-w/2)*1.06,.05,s+Math.sin(a)*w*1.03)};k.beam(q(i),q(i+1),.18,.14)}}for(let i=1;i<=posts;i++){const a=u-w/2+w*i/(posts+1);block(f,a-.05,a+.05,y,s+.2,-.12,-.3)}m.arch(f,u,s+w*.35,s+w*.35,w*.16,.07,-.12,7,0,360);for(let i=0;i<=posts;i++)m.arch(f,u-w/2+w*(i+.5)/(posts+1),s,s,w/(posts+1)/2-.05,.07,-.12,6);block(f,u-w/2-.25,u+w/2+.25,y-.22,y,.14)});return [f.at(u),y,'pointed',w,h,.35,'pane']}
  /** A wall with an open arch, c the middle of the arch in the plan. */
  const gate=(f,c,w,h,y0,y1,deep)=>{const u=(f.c?f.c(c):c)-f.long/2,l=f.long/2,q=[[-l,y0],[u-w/2,y0],[u-w/2,y0+h-w/2]];for(let i=1;i<10;i++){const a=Math.PI*(1-i/10);q.push([u+Math.cos(a)*w/2,y0+h-w/2+Math.sin(a)*w/2])}q.push([u+w/2,y0+h-w/2],[u+w/2,y0],[l,y0],[l,y1],[-l,y1]);k.plate(f.frame(l,-deep/2),q,[],deep);loose(TRIM,PLAIN,()=>m.arch(f,u+l,y0,y0+h-w/2,w/2+.02,.28,.09,10))}
  return {p,win,hole,door,stack,slope,crest,over,vane,tower,lancet,tiled,gate}
}
function extras(k,m,o){
  const {loose,block}=m,s=(f,a,c,y)=>o.spot(f,a,c,y),four=(f,a,b,d)=>[f.at(a),f.at(b),f.at(b,-d),f.at(a,-d)],round_=(f,c,y,w,h,out)=>Array.from({length:14},(_,i)=>s(f,c+Math.cos(i*Math.PI/7)*w/2,out,y+Math.sin(i*Math.PI/7)*h/2))
  /** Folded shutters on both sides of a window. */
  const shutters=(f,c,y,w,h)=>{c=f.c?f.c(c):c;loose('#dcdcd4',PLAIN,()=>{for(const a of [-1,1]){const x=c+a*(w/2+.14+w*.24);block(f,x-w*.24,x+w*.24,y+.03,y+h-.03,.09)}});loose('#c4c5bd',PLAIN,()=>{for(const a of [-1,1]){const x=c+a*(w/2+.14+w*.24);for(const e of [.02,.5,.94])block(f,x-w*.24,x+w*.24,y+h*e,y+h*e+.09,.11)}})}
  /** A round opening with its frame. */
  const oculus=(f,c,y,r=.38)=>{c=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>m.arch(f,c,y,y,r,.14,.07,12,0,360));loose('#363e45',PLAIN,()=>k.polygon(round_(f,c,y,r*2,r*2,.03)))}
  /** Small dormer of stone: an oval opening with scrolls, or an arched window. */
  const dormer=(f,c,y,oval=true)=>{c=f.c?f.c(c):c;const w=oval?.95:1.05,h=oval?1.1:1.9,e=w/2+.3,Y=y+h+.25;loose(TRIM,PLAIN,()=>{k.solid(four(f,c-e,c+e,2),y-.5,Y-.35);k.plate(f.frame(c,-.25),[[-e,Y-.4],[e,Y-.4],[e*.75,Y],[e*.3,Y+.22],[-e*.3,Y+.22],[-e*.75,Y]],[],.5);if(oval){m.arch(f,c,y+h/2,y+h/2,w*.42,.16,.08,12,0,360);for(const a of [-1,1])k.cone(...(q=>[q[0],q[2]])(s(f,c+a*(e+.12),-.1,0)),.26,.1,y-.2,y+.7,7)}else{block(f,c-e-.1,c+e+.1,y+h-.05,y+h+.12,.14);m.arch(f,c,y+h+.1,y+h+.1,e*.8,.16,.12,8);block(f,c-e-.08,c+e+.08,y-.2,y,.12)}})
    loose('#363e45',PLAIN,()=>oval?k.polygon(round_(f,c,y+h/2,w*.84,w*.84,.03)):block(f,c-w/2,c+w/2,y+.05,y+h-.1,.03));if(!oval)loose(TRIM,PLAIN,()=>{block(f,c-.04,c+.04,y,y+h-.1,.06);block(f,c-w/2,c+w/2,y+h*.55,y+h*.55+.07,.06)})
    loose(LEAD,PLAIN,()=>k.solid(four(f,c-e*.9,c+e*.9,2.4),Y-.35,Y-.2))}
  /** Triangular or curved gable over a door or a front. */
  const pediment=(f,c,w,y,h,deep=.25,curved)=>{c=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>{const q=[[-w/2,y],[w/2,y]];if(curved)for(let i=0;i<=8;i++){const a=i/8;q.push([w/2-w*a,y+.15+(h-.15)*Math.sin(a*Math.PI)])}else q.push([0,y+h]);k.plate(f.frame(c,deep/2),q,[],deep);block(f,c-w/2-.12,c+w/2+.12,y-.12,y+.08,deep+.14);if(!curved)for(const a of [-1,1])k.beam(s(f,c+a*(w/2+.15),deep,y+.08),s(f,c,deep,y+h+.08),.3,.16)})}
  /** The regular openings of the garden front: a list [place, foot, width, height, with shutters]. */
  const regular=(f,list)=>list.flatMap(([c,y,w,h,sh])=>{if(sh)shutters(f,c,y,w,h);return m&&t0(f,c,y,w,h)});let t0
  return {shutters,oculus,dormer,pediment,four,regular,set:q=>t0=q}
}
const wide=t=>(f,c,y,w,h)=>t.win(f,c,y,w,h,{n:2,bars:h>2.4?[.36,.7]:[.55],panes:3,rim:.17})

/** The middle wing between garden and medieval side. */
function main(k,m,o,t){
  const {loose,block}=m,W=-25,E=-2,N=-10.5,S=-.7,C=-13.4;t.set(wide(t))
  k.using(story(['Garden front','Gartenseite'],['The bishops of Orléans gave the old castle a regular front to the garden in the 18th century, with pink plaster, cornices and a gable over the middle door.','Die Bischöfe von Orléans gaben der alten Burg im 18. Jahrhundert eine regelmäßige Front zum Garten, mit rosa Putz, Gesimsen und einem Giebel über der mittleren Tür.']),()=>{
    const s=south(S,W,E),O=[];for(const d of [-9.6,-5.5,5.4,9.5])O.push([C+d,.6,1.25,3.3],[C+d,5.6,1.25,3.1],[C+d,10,1.25,2]);O.push([C,5.6,1.3,3.1],[C,10,1.25,2])
    k.using({ink:PINK},()=>k.solid(box(W,-5,E,S),-2,12.6,{openings:[...t.regular(s,O),[s.at(s.c(C)),.15,'segment',1.9,3.6,.4,'pane']]}))
    loose(TRIM,PLAIN,()=>{for(const d of [-2.85,2.85])for(let i=0;i<24;i++)block(s,s.c(C+d)-.38,s.c(C+d)+.38,.5+i*.5,.96+i*.5,.12);block(s,0,s.long,-.2,.45,.08);const c=s.c(C);for(const a of [-1,1])block(s,c+a*1.12-.14,c+a*1.12+.14,.1,3.7,.12);block(s,c-.03,c+.03,.2,3.7,-.25);for(let i=1;i<5;i++)block(s,c-.95,c+.95,.2+i*.7,.26+i*.7,-.25)});t.pediment(s,C,3,4.15,.75,.35,true);t.pediment(s,C,6.6,12.75,1.75,.2);for(const d of [-2.1,2.1])t.oculus(s,C+d,11)
    o.lines(s,[[4.55,.16,.1],[5.2,.14,.08],[9.35,.24,.14],[9.75,.12,.08],[12.3,.35,.3]]);for(const d of [-5.4,5.4])t.dormer(s,C+d,13)
    t.over([W,N,E,S],12.6,19.4,{mid:-6,ends:[3.6,3.6]});for(const u of [-21.4,-5.6])t.vane(u,-6,19.4,.7);t.stack(-14.8,-5.9,1.1,.8,18,21.5);t.stack(-9.3,-6.2,.7,.7,18,21)
  })
  k.using(story(['Medieval side','Mittelalterliche Seite'],['On the side of the town the castle has kept its medieval walls and towers. The ground lies some five metres lower here than in the court.','Zur Stadt hin hat das Schloss seine mittelalterlichen Mauern und Türme behalten. Der Boden liegt hier etwa fünf Meter tiefer als im Hof.']),()=>{
    const n=north(N,W,E),x=(c,y,w,h,q={})=>t.win(n,c,y,w,h,{link:true,panes:3,...q});k.solid(box(W,N,E,-4.9),-7,12.6,{out:.12,openings:[...[-4,-8.3,-12.1,-15.9].flatMap(u=>x(u,9.7,1.45,1.8,{n:2,bars:[.55]})),...x(-11.1,5.4,.85,1.8,{bars:[.55]}),...x(-12.3,7.9,.8,.9,{bars:[]}),...x(-15.6,4.7,.8,1,{bars:[]}),...x(-11.2,1.1,1,2,{bars:[.55]}),...x(-15.8,.9,.8,1.8,{bars:[.55]}),t.hole(n,-15.8,-1.9,.8,.9),t.hole(n,-9.6,6.5,.3,.35)]});o.lines(n,[[9.2,.18,.12],[12.3,.28,.22]]);k.using({ink:'#b5aa91'},()=>k.solid(t.four(n.part(0,n.long,.07),0,n.long,.3),-7,-.8,{out:.12}))
    t.stack(-8.6,-8.4,1.6,.8,15.5,21.6);t.stack(-13.3,-7.6,.9,.7,17,20.6);t.stack(-1.9,-5.2,.9,.9,12,21);t.stack(-24.4,-4.5,.9,1.1,12,21.4)
    {const [a,b]=P(-17.2,-10.2),f=side(a,b,0,bear(0),1);loose(TRIM,PLAIN,()=>k.solid(t.four(f,0,1,1.8),12.6,14));loose('#363e45',PLAIN,()=>block(f,.22,.78,12.9,13.7,.03));loose(SLATES,PLAIN,()=>{const p=(q,c,y)=>o.spot(f,q,c,y);o.up(p(-.15,.1,13.9),p(.5,.1,14.6),p(.5,-2,14.6),p(-.15,-2,13.9));o.up(p(1.15,.1,13.9),p(.5,.1,14.6),p(.5,-2,14.6),p(1.15,-2,13.9))})}
  })
}

/** The two pavilions that frame the court of honour. */
function pavilions(k,m,o,t){
  const {loose,block}=m
  const corner=(f,a)=>loose(TRIM,PLAIN,()=>{for(let i=0;i<28;i++)block(f,a?f.long-.55:0,a?f.long:.55,.4+i*.46,.82+i*.46,.05)}),bands=f=>o.lines(f,[[4.6,.18,.12],[9.35,.26,.16],[13.05,.4,.35]]),foot=f=>loose(TRIM,PLAIN,()=>block(f,0,f.long,-.3,.35,.09))
  k.using(story(['Pavilions','Pavillons'],['Two pavilions with steep roofs stand forward on both sides of the court. They continue the line of the medieval towers.','Zwei Pavillons mit steilen Dächern treten zu beiden Seiten des Hofs vor. Sie setzen die Reihe der mittelalterlichen Türme fort.']),()=>{
    for(const [W,E,N,cols,court] of [[-37.4,-24.3,-2.5,[-34,-28.8],1],[-2.7,10,-4,[1.7,7.1],0]]){
      const S=9.8,s=south(S,W,E),n=north(N,W,E),q=court?east(E,-.7,S):west(W,-.7,S),O=t.regular(s,cols.flatMap(u=>[[u,.7,1.35,3.2,!court],[u,5.7,1.35,3,court],[u,10.2,1.35,2.2,1]])),v=3.2
      k.using({ink:PINK},()=>k.solid(box(W,1,E,S),-4,13.3,{openings:[...O]}));k.using({ink:PINK},()=>k.solid(court?box(E-3,-.7,E+.02,S-.02):box(W-.02,-.7,W+3,S-.02),-4,13.3,{openings:[...t.regular(q,[[v,5.7,1.2,3.2],[v,10.2,1.2,2.2]]),[q.at(q.c(v)),.15,'segment',1.45,3.4,.4,'pane']]}))
      k.solid(box(W,N,E,1.1),court?-5:-7,13.3,{openings:court?[...[-34.4,-30].flatMap(u=>t.win(n,u,9.6,1.2,2.2,{link:true,panes:4})),...t.win(n,-29.8,3.6,1.1,2.4,{link:true,panes:4}),[n.at(n.c(-29.8)),-1.9,'segment',1.3,2.8,.4,'door']]:[]})
      loose(TRIM,PLAIN,()=>{const c=q.c(v);for(const a of [-1,1])block(q,c+a*.88-.13,c+a*.88+.13,.1,3.5,.1);block(q,c-.03,c+.03,.2,3.5,-.25)});t.pediment(q,v,2.6,3.75,.75,.3);t.oculus(q,7,11.4);if(!court)t.oculus(s,9.2,11.4,.3)
      for(const f of [s,q]){bands(f);foot(f)}corner(s,court);corner(q,!court);if(court)t.over([W,N,E,S],13.3,20.4,{mid:3.6,ends:[4.4,4.6]});else t.over([W,N,E+1,S],13.3,20.4,{mid:3.3,ends:[5.2,0]})
    }
    for(const [u,v] of [[-33,3.6],[-28.9,3.6],[2.5,3.3]])t.vane(u,v,20.4,.8);t.stack(8.6,7.6,1.2,.8,13.5,22.8,{ink:'#dccdb6'})
    // Chimney that climbs the wall of the medieval side.
    const n=north(-2.5,-37.4,-24.3),c=n.c(-32.2);k.solid(t.four(n.part(c-.9,c+.9,.7),0,1.8,.8),5.2,13);loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)block(n,c-.9+i*.5,c-.6+i*.5,4.6,5.2,.55)});t.stack(-32.2,-2.7,1.8,.9,12.8,21.8)
  })
}

/** The tower of the old entrance with the marks of its drawbridge. */
function gatehouse(k,m,o,t){
  const {loose,block}=m,U=-26.2,V=-11.9,r=4.4
  k.using(story(['Entrance tower','Eingangsturm'],['The old way in: the two long slots beside the opening belonged to the drawbridge. North wing and tower date from about 1500.','Der alte Zugang: Die beiden langen Schlitze neben der Öffnung gehörten zur Zugbrücke. Nordflügel und Turm stammen aus der Zeit um 1500.']),()=>{
    const [x,z]=t.tower(U,V,r,{y0:-7,eaves:14.2,list:[[40,4,1.2,2.1,2],[62,-1.6,.8,1.2],[25,-1.4,.15,1]],n:40,kind:PLASTER,foot:.3});k.solid(box(-29.6,-10,-22.6,-2.4),-7,13.4)
    // Tall bay with the drawbridge slots.
    const f=side(x,z,r+.55,bear(348),3.3),c=1.65;k.using({ink:'#d3cab6'},()=>k.solid(t.four(f,0,3.3,1.9),-7,13.4,{out:.25,openings:[...t.win(f,c,-3.4,1.25,2.6,{panes:4,bars:[.5]}),[f.at(c),1.6,'rect',1.15,2.7,.4,'dark'],...[c-1.1,c+1.1].map(a=>[f.at(a),-.1,'rect',.26,5.6,.4,'dark']),...t.win(f,c,6.9,1.1,2.2,{panes:4,bars:[.6]}),...t.win(f,c,10.9,.95,2,{panes:4,bars:[.6]})]}))
    loose(TRIM,PLAIN,()=>{block(f,-.05,3.35,-.6,-.3,.14);block(f,-.05,3.35,5.9,6.15,.12);for(const a of [.12,3.18])for(let i=0;i<30;i++)block(f,a-(i%2?.25:.15),a+(i%2?.25:.15),-4+i*.56,-3.5+i*.56,.06);for(let i=0;i<5;i++)for(let j=0;j<3;j++)block(f,.1+i*.72,.36+i*.72,12.3+j*.36,12.66+j*.36,.18*(j+1))});loose('#6f7a4e',LEAVES,()=>{for(let i=0;i<9;i++){const q=o.spot(f,i*.41,.25,13.4);k.cone(q[0],q[2],.3,.12,q[1],q[1]+.35+k.roll()*.4,6)}})
    // Steep roof from the round wall to a short ridge.
    const R=[P(U-1.1,V+.4),P(U+1.3,V+.4)],near=([a,b])=>Math.hypot(a-R[0][0],b-R[0][1])<Math.hypot(a-R[1][0],b-R[1][1])?0:1,N=32,A=round(x,z,r+.4,N),B=round(x,z,r*.76,N),T=i=>[R[i][0],22,R[i][1]];k.using({ink:SLATES,kind:SLATE},()=>A.forEach((p,i)=>{const j=(i+1)%N,h=([a,b],y)=>[a,y,b],a=near(B[i]),b=near(B[j]);o.up(h(p,14.05),h(A[j],14.05),h(B[j],15.6),h(B[i],15.6));a===b?o.up(h(B[i],15.6),h(B[j],15.6),T(a)):o.up(h(B[i],15.6),h(B[j],15.6),T(b),T(a))}));t.crest([U-1.1,V+.4,22],[U+1.3,V+.4,22]);for(const u of [U-1.1,U+1.3])t.vane(u,V+.4,22,.8)
    loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.25,13.95,14.2,36));t.stack(-29.4,-12.6,1.7,1,14,23.6);t.stack(-28.6,-7.4,.8,.8,13,20)
    k.using({ink:SLATES,kind:SLATE},()=>{t.slope([[-29.9,-9.6,13.3],[-29.9,-2.3,13.3]],[[-26,-9.6,17.4],[-26,-2.3,17.4]]);t.slope([[-22.3,-9.6,13.3],[-22.3,-2.3,13.3]],[[-26,-9.6,17.4],[-26,-2.3,17.4]])})
    // Stair turret of eight sides on brackets.
    const [a,b]=P(-20.6,-11),r8=1.75,T8=(D.turn-90+22.5+720)%360,g=e=>side(a,b,r8*Math.cos(Math.PI/8),bear(e),1.2);k.solid(round(a,b,r8,8,T8),-1.2,13.8,{openings:[.6,3.2,6,9.1].flatMap(y=>t.win(g(0),.6,y,.62,.95,{rim:.14,bars:[]}))});loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)k.solid(round(a,b,r8*(.55+i*.11),8,T8),-2.6+i*.3,-2.3+i*.3);for(const y of [-1.1,4.9,8.2,13.5])k.solid(round(a,b,r8+.12,8,T8),y,y+.2)});k.using({ink:SLATES,kind:SLATE},()=>{const h=([p,q],y)=>[p,y,q],A=round(a,b,r8+.4,8,T8),B=round(a,b,r8*.75,8,T8);A.forEach((p,i)=>{const j=(i+1)%8;o.up(h(p,13.65),h(A[j],13.65),h(B[j],14.9),h(B[i],14.9));o.up(h(B[i],14.9),h(B[j],14.9),[a,19.6,b])})});t.vane(-20.6,-11,19.4,1)
  })
}

/** The round towers of the medieval castle. */
function towers(k,m,o,t){
  k.using(story(['Round towers','Rundtürme'],['Round towers of the bishops’ castle that was begun in 1209 as a rectangle with a tower at each corner. In the 18th century they lost their fighting platforms.','Rundtürme der Bischofsburg, die 1209 als Rechteck mit einem Turm an jeder Ecke begonnen wurde. Im 18. Jahrhundert verloren sie ihre Wehrgänge.']),()=>{
    const big=(b,e=1)=>[[b,.9,1.25,2.7,2],[b,6,1.1,2.5,2],[b,e?10.3:9.6,1.1,1.9,2]]
    t.tower(-41,8.3,4.3,{y0:-5,eaves:13.2,top:21.8,list:[...big(180),[262,2,.25,.8],[230,7.2,.25,.8]],n:40,kind:PLASTER,foot:.3});t.tower(13.9,8.7,4.2,{y0:-5,eaves:13.2,top:21.8,list:[...big(158),[205,1.6,.2,.7]],n:40,kind:PLASTER,foot:.3})
    t.tower(-39.2,-2.3,3.6,{y0:-6,eaves:13.4,top:21.4,list:[[15,2.4,1,1.1],[345,10,.7,1.1,1],[290,1,.3,.6]],n:36,kind:PLASTER,foot:.4});t.tower(-35.4,-3.4,1.45,{y0:-5,eaves:12.9,top:14.8,list:[[350,10.5,.2,.7],[350,6.8,.2,.7],[350,2.8,.45,.6]],n:18,kind:PLASTER,lip:.2});t.tower(12.4,-3.7,3,{y0:-7,eaves:12,top:18.6,list:[[20,6.4,.8,1.3,1]],n:30,kind:PLASTER})
    t.stack(-37.6,3.2,1,1.2,13,20.8);void m;void o
  })
}

/** The south-east wing of the middle of the 18th century. */
function newWing(k,m,o,t){
  const {loose,block}=m,W=17.7,E=34.7,N=-.7,S=20.5
  k.using(story(['South-east wing','Südostflügel'],['A comfortable wing with a wide staircase was added in the middle of the 18th century. Its windows look over the slope towards the Loire.','Mitte des 18. Jahrhunderts kam ein wohnlicher Flügel mit einem breiten Treppenhaus hinzu. Seine Fenster blicken über den Hang zur Loire.']),()=>{
    const s=south(S,W,E),w=west(W,10,S),e=east(E,N,S),n=north(N,9,E),low=(f,c)=>[f.at(f.c(c)),-.6,'segment',1.05,1.1,.35,'pane'],us=[21,26.6,32],vs=[18.2,14.9,11.6,8.3,5,1.7],T=f=>o.lines(f,[[1.1,.2,.12],[6.15,.2,.12],[11.1,.38,.32]])
    k.using({ink:PINK},()=>{k.solid(box(W,1,E-1,S),-5,11.5,{openings:[...t.regular(s,us.flatMap(u=>[[u,1.9,1.25,3,1],[u,7,1.25,3,1]])),...us.map(u=>low(s,u)),...t.regular(w,[12.6,15.6,18.4].flatMap(v=>[[v,1.9,1.2,3,1],[v,7,1.2,3,1]])),low(w,15.6)]});k.solid(box(9,1.5,W+1,8.5),-5,11.5)});k.using({ink:GREY},()=>{k.solid(box(9,N,E-1,1.1),-7,11.5,{openings:t.regular(n,[18.6,22,25.4,28.8,32.2].flatMap(u=>[[u,2.4,1.2,2.9],[u,7.2,1.2,2.8]]))});k.solid(box(E-1.05,N,E,S-.02),-5,11.5,{openings:[...t.regular(e,vs.flatMap((v,i)=>[i===3?0:[v,2.3,1.3,3.1,1],[v,7,1.3,3.1,1]].filter(Boolean))),[e.at(e.c(8.3)),2.05,'segment',1.35,3.3,.35,'pane']]})})
    for(const f of [s,w,e,n])T(f);for(const f of [s,e])for(const a of [.28,f.long-.28])loose(TRIM,PLAIN,()=>{for(let i=0;i<24;i++)block(f,a-.28,a+.28,.2+i*.46,.62+i*.46,.05)})
    t.over([9,N,E,8.7],11.5,19.6,{mid:4.2,ends:[0,7.7]});t.over([W,N,E,S],11.5,19.7,{along:'v',mid:27,ends:[6,5.4]});for(const v of [5.3,15.1])t.vane(27,v,19.7,.9)
    vs.forEach((v,i)=>t.dormer(e,v,11.9,i===0||i===5));us.forEach((u,i)=>t.dormer(s,u,11.9,i!==1));t.dormer(w,15.6,11.9,false);for(const u of [21,25.4,29.8])t.dormer(n,u,11.9,false)
    t.stack(23.6,16.6,1.1,1.7,13,24.4,{ink:'#cfae98'});t.stack(32,14.6,.9,1.3,13.5,23.6);t.stack(30.2,3.4,1.2,1.2,15,23.2);t.stack(14.2,3.4,1.6,.8,18,21.4)
    // Terrace with vaults, and its stairs.
    k.using({ink:'#b8ad98',kind:PLASTER},()=>{const f=east(38.5,-.6,13);for(const [a,b,c] of [[0,6.8,3.2],[6.8,f.long,3.4]])t.gate(f.part(a,b),c,4,2.4,-3.4,1.7,.9);k.solid(box(34.6,-.6,37.7,-.1),-5,1.7);k.solid(box(34.6,12.5,37.7,13),-5,1.7);k.solid(box(34.6,-.6,38.6,13.1),1.55,1.95);for(let i=0;i<9;i++)k.solid(box(35.2,13+i*.42,37.8,13.44+i*.42),-3,1.75-i*.34)});loose('#33383c',PLAIN,()=>{const f=east(38.4,-.5,12.9);for(let i=0;i<=34;i++)block(f,i*.39,i*.39+.03,1.95,2.95,.02);block(f,0,f.long,2.92,2.98,.04)})
    k.solid(box(15,-4.6,34.7,-.6),-7,1)
  })
}

/** The chapel of 1784 with its dome. */
function chapel(k,m,o,t){
  const {loose,block}=m
  k.using({ink:'#d6cfbf'},()=>k.using(story(['Chapel','Kapelle'],['A chapel in the manner of ancient temples was built against the medieval walls in 1784, with a low dome over the middle.','1784 wurde an die mittelalterlichen Mauern eine Kapelle nach Art antiker Tempel gebaut, mit einer flachen Kuppel über der Mitte.']),()=>{
    const W=-2.2,E=10,w=west(W,-19,-6),n=north(-22.3,W,E),e=east(E,-19,-5);k.solid(box(W,-19.2,E,-5),-8,8.4,{openings:[...[-15.5,-10.5].map(v=>[w.at(w.c(v)),2,'round',1.5,3.2,.35,'pane'])]});k.solid(box(W,-22.3,E,-19),-8,5.8,{openings:[-.2,8].flatMap(u=>t.win(n,u,-3,1.3,2.4,{panes:3})).concat([[n.at(n.c(3.9)),-3.4,'round',1.7,3.2,.4,'door']])})
    o.lines(w,[[6.3,.3,.18],[7,.7,.08],[8,.4,.42]]);o.lines(e,[[8,.4,.42]]);o.lines(north(-19.2,W,E),[[8,.4,.42]]);o.lines(n,[[3.9,.25,.15],[5.45,.35,.36]]);loose(TRIM,PLAIN,()=>{for(const c of [.5,11.7])block(n,c-.35,c+.35,-6,5.4,.12);for(let i=0;i<30;i++)block(w,.2+i*.43,.4+i*.43,7.8,8,.3)})
    k.using({ink:LEAD,kind:PLAIN},()=>{t.over([W,-19.2,E,-5],8.5,9.9,{ends:[5,5],mid:-12.6});t.over([W,-22.3,E,-19.2],5.9,6.7,{mid:-19.3,ends:[2,2]})});const [x,z]=P(4.4,-12.6),[a,b]=P(4,-19.3);k.cone(x,z,3.7,3.7,8.8,10.2,32);loose(TRIM,PLAIN,()=>k.cone(x,z,3.8,4,10,10.3,32));o.bell(x,z,[[3.8,10.3],[3.4,11.2],[2.5,11.9],[1.2,12.4],[.5,12.5]],{ink:LEAD,kind:PLAIN,n:32});loose(LEAD,PLAIN,()=>{k.cone(x,z,.6,.6,12.4,13.1,12);k.cone(x,z,.75,.1,13.1,13.6,12)});o.bell(a,b,[[3,5.9],[2.7,6.9],[1.9,7.7],[.2,8.2]],{ink:LEAD,kind:PLAIN,n:24})
    k.using({ink:GREY},()=>k.solid(box(E-.1,-21,16,-5),-8,2.4,{openings:t.win(north(-21,E,16),13,-3,1.2,2.2,{panes:3})}));t.slope([[16.3,-21.3,2.3],[16.3,-4.7,2.3]],[[9.9,-21.3,5.4],[9.9,-4.7,5.4]]);k.using({ink:GREY},()=>k.plate(north(-21,E,16).frame(3,-.2),[[-3,2.3],[3,2.3],[3,5.2]],[],.4))
  }))
}

function yard(k,m,o,t,ground){
  const {loose,block}=m
  // Court between the two sunk gardens, their walls and the stones with chains.
  
  loose('#b3a992',PLASTER,()=>{for(const [f,h] of [[east(-25,9.8,27.8),.35],[west(-2.2,9.8,27.8),.35],[north(27.2,-45.5,-25),.75],[north(27.2,-2.2,34.6),.75],[west(34.4,20.4,27.5),.6],[east(-45.4,12,27.6),.6]]){k.solid(t.four(f,0,f.long,.55),-4,h);block(f,0,f.long,h,h+.14,.06,-.6)}})
  loose(TRIM,PLAIN,()=>{for(const u of [-23.6,-21.2,-18.8,-16.6,-10.2,-8,-5.8,-3.4]){const [x,z]=P(u,28);k.cone(x,z,.42,.34,ground(x,z)-.1,ground(x,z)+.95,8)}});loose('#4a4d4e',PLAIN,()=>{for(const u of [-23.6,-21.2,-18.8,-16.6,-10.2,-8,-5.8,-3.4]){const [x,z]=P(u,28),g=ground(x,z)+.95;k.cone(x,z,.1,.24,g,g+.15,8);k.cone(x,z,.24,.1,g+.15,g+.36,8)}for(const [a,b] of [[-23.6,-21.2],[-21.2,-18.8],[-18.8,-16.6],[-10.2,-8],[-8,-5.8],[-5.8,-3.4]])for(let i=0;i<5;i++){const q=j=>{const [x,z]=P(a+(b-a)*j/5,28);return [x,ground(x,z)+1-1.6*(j/5)*(1-j/5),z]};k.beam(q(i),q(i+1),.07)}})
  // Clipped yews by the garden path, round trees below the medieval side.
  loose(HEDGE,LEAVES,()=>{for(const [u,v,h] of [[-20.6,35.5,3.4],[-6.6,35.5,3.4],[-23.6,31.8,2.8],[-2.9,31.8,2.8]]){const [x,z]=P(u,v),g=ground(x,z);k.cone(x,z,.95,.06,g,g+h,10)}for(let i=0;i<9;i++){const [x,z]=P(-44+i*2.6,-13.5-(i>3?6:0)-i*.5),g=ground(x,z);k.cone(x,z,.12,.12,g,g+1,6);k.cone(x,z,.7,1.2,g+.7,g+1.5,9);k.cone(x,z,1.2,.4,g+1.5,g+2.6,9)}for(const u of [-19,-16,-13.4,-11]){const [x,z]=P(u,-16.6),g=ground(x,z);k.cone(x,z,.08,.08,g,g+2.2,5);for(const [e,r] of [[.4,.75],[1.2,.6],[1.9,.4]]){k.cone(x,z,r*.7,r,g+e,g+e+.3,8);k.cone(x,z,r,r*.4,g+e+.3,g+e+.6,8)}}})
  void ASHLAR;void PAVING;void BRICK;void RUBBLE;void TILES;void WOOD;void at;void frame
}

export const castle=surveyed({
  id:'meung',name:['Château de Meung-sur-Loire','Schloss Meung-sur-Loire'],place:['Meung-sur-Loire, France','Meung-sur-Loire, Frankreich'],spot:[1.69438,47.82326],zero:99,survey:150,office:'fr',woods:[110,.25],park:60,reach:130,themes:[['4',['Late Middle Ages','Spätmittelalter']],['6',['Baroque','Barock']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#d8cfba',6],trim:'#e2dac6',windows:{wide:.9,high:1.4,every:22,story:3},chimneys:false,parts:[]},
  more,
  about:['The ground, trees and the houses of the town come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its walls and roofs. The garden front, the medieval side, the towers and the south-east wing are drawn by hand after photographs, to about half a metre. Estimated are the chapel, of which the photographs show only parts, the north side of the south-east wing and the tower behind it. The church beside the castle is only a plain block. The rooms and the cellars are not shown.','Gelände, Bäume und die Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen seiner Mauern und Dächer. Gartenseite, mittelalterliche Seite, Türme und Südostflügel sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Kapelle, die auf den Fotografien nur teilweise zu sehen ist, die Nordseite des Südostflügels und der Turm dahinter. Die Kirche neben dem Schloss ist nur ein einfacher Block. Räume und Keller fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle with its pink garden front.','Das Schloss mit seiner rosa Gartenseite.']]],
  mini:{view:[[-4,6,-2],225,24,115],foot:-5},home:[[-3,6,-4],232,11,84],cover:[[-5,6,-6],226,11,70],
  sights:[[['Garden front','Gartenseite'],[-9.5,7,-9.5],225,5,46],[['Medieval side','Mittelalterliche Seite'],[-8,5,-18],15,6,44],[['Entrance tower','Eingangsturm'],[-10,5,-27],28,4,30],[['South-east wing','Südostflügel'],[20,5,30],160,7,44],[['Chapel','Kapelle'],[12,3,-6],40,12,34],[['Round tower','Rundturm'],[5,7,16],228,8,30],[['From above','Von oben'],[0,2,2],215,50,130]],
  story:[['The bishops of Orléans built a first castle beside the church of Meung in the 12th century. From 1209 a larger one followed, a rectangle with four corner towers.','Die Bischöfe von Orléans bauten im 12. Jahrhundert neben der Kirche von Meung eine erste Burg. Ab 1209 folgte eine größere, ein Rechteck mit vier Ecktürmen.'],
    ['On 14 June 1429 Joan of Arc freed Meung from the English. In 1461 the poet François Villon sat in the bishop’s prison here until King Louis XI set him free.','Am 14. Juni 1429 befreite Jeanne d’Arc Meung von den Engländern. 1461 saß der Dichter François Villon hier im Gefängnis des Bischofs, bis König Ludwig XI. ihn freiließ.'],
    ['After long neglect Bishop Fleuriau d’Armenonville made it a country house in the early 18th century and gave it the pink front to the garden. Today it is private and open to visitors.','Nach langem Verfall machte Bischof Fleuriau d’Armenonville daraus im frühen 18. Jahrhundert einen Landsitz und gab ihm die rosa Front zum Garten. Heute ist es in Privatbesitz und für Besucher geöffnet.']],
  sources:[['Monumentum: Château de Meung-sur-Loire (French)','https://monumentum.fr/monument-historique/pa00098818/meung-sur-loire-chateau'],['French Moments: Meung Castle','https://frenchmoments.eu/meung-castle/']]
})
