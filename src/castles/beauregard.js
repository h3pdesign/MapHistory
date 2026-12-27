import {surveyed} from './survey.js'
import {facesOf,mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,frame,GLASS,IRON,LEAVES,PLAIN,PLASTER,SLATE} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the south-east, v to the garden
// in the south-west; the court lies at 1, the eaves at 10.7.
const Q=turned(0,0,143.2),{P,F,box}=Q,WALL='#dccbaa',STONE='#eee7d8',WHITE='#eae0c9',SLATES='#59606b',LEAD='#7f8b99',WOODS='#8f7364',DARKS='#4a5058'
const S=6.9,N=-5.5,EAVE=10.7,HOUSE=[[-27.8,-6.1],[-18.3,-6.1],[-18.3,N],[12.6,N],[12.6,-18.9],[22.3,-18.9],[22.3,S],[-27.8,S]]
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-26,-16],[6,26],[31,6],[22,-4],[11,4],[-3,-17],[-11,-28]]]
const story=(name,text)=>({item:{name,text}})
const north=v=>F(60,v,-60,v),c=u=>60-u

function more(k,ground){k.using({ink:WALL,kind:PLASTER},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD,inlay:DARKS}),t=tools(k,m,o)
  tower(k,m,o,t);middle(k,m,o,t);wing(k,m,o,t);grounds(k,m,o,t,ground)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot}=o
  /** A body before a face, from an outline [[u, y]] against the clock, between o1 and o0. */
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const bow=(u,y,w,h,n=10)=>[[u-w/2,y],[u+w/2,y],...Array.from({length:n-1},(_,i)=>{const a=(i+1)/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*h]})]
  const disc=(f,u,y,r,out,n=12)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*r,out,y+Math.sin(i/n*6.2832)*r)))
  /** A window with a cross of dark wood in a stone frame. */
  function win(f,u,y,w=1.5,h=2.6,{kind='rect',rim=.24,back='pane',at=.6,deep=.3}={}){
    loose(WOODS,PLAIN,()=>{const top=kind==='round'?h-w*.12:h;block(f,u-.065,u+.065,y,y+top,-deep+.12,-deep);if(at)block(f,u-w/2,u+w/2,y+h*at-.065,y+h*at+.065,-deep+.12,-deep);for(const s of [-1,1])block(f,u+s*(w/2-.05)-.05,u+s*(w/2-.05)+.05,y,y+(kind==='round'?h-w/2:h),-deep+.1,-deep)
      const q=(a,b,p,r)=>{const A=spot(f,a,-deep+.04,p),B=spot(f,b,-deep+.04,p),C=spot(f,b,-deep+.04,r),D=spot(f,a,-deep+.04,r);k.quad(A,B,C,D)};if(w>1.1)for(let i=1;i<6;i++)q(u-w/2,u+w/2,y+h*i/6-.02,y+h*i/6+.02);if(w>1.1)for(const s of [-1,1])q(u+s*w/4-.02,u+s*w/4+.02,y,y+top)})
    if(rim)loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,Math.min(u+s*w/2,u+s*(w/2+rim)),Math.max(u+s*w/2,u+s*(w/2+rim)),y,y+(kind==='round'?h-w/2:h),.07);if(kind==='round')m.arch(f,u,y+h-w/2,y+h-w/2,w/2,rim,.07,10);else block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim,.07);block(f,u-w/2-rim,u+w/2+rim,y-.16,y,.12)})
    return [[f.at(u),y,kind,w,h,deep,back]]
  }
  /** Toothed stones, dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.7,h=.42,out=.05}={})=>loose(STONE,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.55:w;block(f,dir>0?u:u-l,dir>0?u+l:u,y,Math.min(y1,y+h)-.03,out)}})
  /** Flat strips of stone beside the windows of one axis, through both floors. */
  const bay=(f,u,w=1.5,y0=1.5,y1=10.1)=>loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*(w/2+.47);block(f,a-.24,a+.24,y0,y1,.09);for(const y of [5.05,9.6])block(f,a-.3,a+.3,y,y+.2,.2)}})
  const belts=(f,a=0,b=f.long,own)=>{o.lines(f,own||[[1.35,.2,.14],[5.3,.24,.2],[6.1,.2,.16],[9.85,.16,.1],[10.1,.2,.18]],{from:a,to:b});o.lines(f,[[EAVE-.32,.18,.3],[EAVE-.14,.2,.46]],{from:a,to:b,ink:STONE})}
  /** A dormer of stone. style: tri, bow (low gable), shell (a bow over scrolls), tall (a second storey with a niche), arch (a round window). */
  function dormer(f,u,style,{w=2.5,wide=1.45,high=2.05,foot=.15,deep=3.4,y=EAVE}={}){
    const g=f.part(u-w/2,u+w/2),q=g.at,h=foot+high+.45,T=y+h,mid=w/2,round=style==='arch'
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.5,T,{openings:win(g,mid,y+foot,wide,high,{kind:round?'round':'rect',rim:.12,at:round?.62:.58})}))
    const roof=(top)=>o.hip([q(0,-.3),q(0,-deep-1.6),q(w,-deep-1.6),q(w,-.3)],q(mid,-.3),q(mid,-deep-1.6),T+.12,T+top,{over:.12,gables:[1,1],ridge:SLATES})
    loose(STONE,PLAIN,()=>{
      if(w>1.7)for(const e of [.2,w-.2]){block(g,e-.17,e+.17,y,T-.3,.12);block(g,e-.23,e+.23,T-.42,T-.28,.18)}
      if(round){slab(g,bow(mid,T,w,w*.44),.05,-deep*.5);for(let i=0;i<8;i++){const p=j=>spot(g,mid+Math.cos(j/8*Math.PI)*w*.52,-.1,T+Math.sin(j/8*Math.PI)*w*.46);k.beam(p(i),p(i+1),.5,.18)}const [x,,z]=spot(g,mid,-.1,0);k.cone(x,z,.12,.2,T+w*.46,T+w*.46+.3,6);return}
      block(g,-.12,w+.12,T,T+.24,.26,-.35)
      const Y=T+.24
      if(style==='tri'){slab(g,[[-.1,Y],[w+.1,Y],[mid,Y+.85]],.1,-.35);k.beam(spot(g,-.2,-.05,Y+.05),spot(g,mid,-.05,Y+.98),.5,.16);k.beam(spot(g,w+.2,-.05,Y+.05),spot(g,mid,-.05,Y+.98),.5,.16)}
      else if(style==='bow'){slab(g,bow(mid,Y,w*.98,.8),.1,-.35);for(let i=0;i<8;i++){const p=j=>spot(g,mid+Math.cos(j/8*Math.PI)*w*.5,-.05,Y+Math.sin(j/8*Math.PI)*.85);k.beam(p(i),p(i+1),.5,.15)}}
      else if(style==='shell'){block(g,mid-w*.3,mid+w*.3,Y,Y+.6,.05,-.35);slab(g,bow(mid,Y+.6,w*.62,.5),.1,-.35);for(let i=1;i<6;i++){const a=i/6*Math.PI;k.beam(spot(g,mid,.12,Y+.62),spot(g,mid+Math.cos(a)*w*.27,.12,Y+.62+Math.sin(a)*.42),.07,.06)}for(const e of [-1,1]){k.beam(spot(g,mid+e*w*.5,-.1,Y+.12),spot(g,mid+e*w*.31,-.1,Y+.62),.4,.24);const [x,,z]=spot(g,mid+e*(w*.5-.1),-.1,0);k.cone(x,z,.16,.05,Y,Y+.5,7)}const [x,,z]=spot(g,mid,-.1,0);k.cone(x,z,.09,.17,Y+1.08,Y+1.3,7);k.cone(x,z,.17,.03,Y+1.3,Y+1.6,7)}
      else{block(g,mid-w*.31,mid+w*.31,Y,Y+1.35,.02,-.9);for(const e of [-1,1]){block(g,mid+e*w*.27-.12,mid+e*w*.27+.12,Y,Y+1.2,.12);k.beam(spot(g,mid+e*w*.5,-.1,Y+.1),spot(g,mid+e*w*.33,-.1,Y+.9),.4,.28);const [x,,z]=spot(g,mid+e*(w*.5-.14),0,0);k.cone(x,z,.17,.17,Y,Y+.3,7);k.cone(x,z,.15,.03,Y+.3,Y+1,7)}block(g,mid-w*.37,mid+w*.37,Y+1.35,Y+1.55,.2,-.95);slab(g,bow(mid,Y+1.55,w*.6,.48),.08,-.5);const [x,,z]=spot(g,mid,-.1,0);k.cone(x,z,.1,.2,Y+2,Y+2.25,7);k.cone(x,z,.2,.04,Y+2.25,Y+2.75,7)}
    })
    if(style==='tall')loose('#3a3d3f',PLAIN,()=>k.polygon(bow(mid,Y0(T)+.75,w*.28,.3).map(([a,b],i)=>spot(g,a,.05,i<2?Y0(T)+.2:b))))
    roof(style==='tri'||style==='bow'?.9:round?1:.7)
  }
  const Y0=T=>T+.24
  /** A small dormer sheathed in lead. */
  const small=(f,u,y=EAVE+.45)=>{const g=f.part(u-.5,u+.5,.1),q=g.at;loose('#c3cad1',PLAIN,()=>{k.solid([q(0),q(1),q(1,-2.2),q(0,-2.2)],y,y+1.25,{openings:win(g,.5,y+.2,.55,.85,{rim:0,at:0,deep:.12})});slab(g,[[-.12,y+1.25],[1.12,y+1.25],[.5,y+2.05]],.08,-2.4);block(g,-.2,1.2,y-.1,y+.03,.22)})}
  /** A round window in the slate. */
  const eye=(f,u,y,inset)=>{const g=f.part(u-.6,u+.6,-inset),[x,z]=g.at(.6,-.35);loose(LEAD,PLAIN,()=>{slab(g,Array.from({length:12},(_,i)=>[.6+Math.cos(i/12*6.2832)*.58,y+Math.sin(i/12*6.2832)*.58]),.35,-.7)});loose('#39434b',GLASS,()=>disc(g,.6,y,.36,.38))}
  /** A tall chimney of stone set with strips of slate; cap: bow or tri. */
  function flue(u,v,y0,y1,{l=1.35,w=1.1,mid=.5,cap='bow',foot=2.4}={}){
    const b=(e,a,d)=>k.solid(box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e),a,d),h=y0+(y1-y0)*mid,L=l>=w
    k.using({ink:STONE,kind:ASHLAR},()=>{b(.16,y0,y0+foot);b(0,y0+foot-.01,y1)})
    loose(STONE,PLAIN,()=>{b(.24,y0+foot,y0+foot+.16);b(.12,h-.5,h-.36);b(.3,h-.2,h);b(.12,y1-.62,y1-.5);b(.22,y1-.28,y1-.12);b(.34,y1-.12,y1+.05)
      const f=L?F(u-l/2-.3,v+w/2+.25,u+l/2+.3,v+w/2+.25):F(u+l/2+.25,v+w/2+.3,u+l/2+.25,v-w/2-.3),n=f.long;slab(f,cap==='bow'?bow(n/2,y1+.05,n,n*.34):[[0,y1+.05],[n,y1+.05],[n/2,y1+.65]],0,-(L?w:l)-.5)})
    for(const f of facesOf([...box(u-l/2,v-w/2,u+l/2,v+w/2)].reverse())){loose(DARKS,PLAIN,()=>{for(const [a,d] of [[y0+foot+.35,h-.65],[h+.15,y1-.75]])for(const e of [.32,.68])block(f,f.long*e-.13,f.long*e+.13,a,d,.03,0)});loose(STONE,PLAIN,()=>{for(const [a,d] of [[y0+foot+.16,h-.5],[h,y1-.62]])for(const e of [.07,.5,.93])block(f,f.long*e-.08,f.long*e+.08,a,d,.1,0)})}
  }
  return {slab,bow,disc,win,teeth,bay,belts,dormer,small,eye,flue}
}

/** The tower-like pavilion at the north-west end. */
function tower(k,m,o,t){
  const a=-27.8,b=-18.3,n0=-6.1,s=F(a,S,b,S),n=F(b,n0,a,n0),w=F(a,n0,a,S),e=F(b,N,b,n0),su=u=>u-a,nu=u=>b-u
  k.using(story(['North-west pavilion','Nordwestpavillon'],['It has small windows below and tall chimneys of brick.','Unten hat er kleine Fenster, darüber hohe Kamine aus Backstein.']),()=>{
    const open=[];for(const u of [-25.6,-20.95]){const c=su(u);open.push(...t.win(s,c,6.3,1.4,2.6),...t.win(s,c,3.25,.65,1.4,{at:0}));t.dormer(s,c,'shell',{w:2.4,wide:1.4})}
    for(const u of [-21.3,-24.5]){const c=nu(u);open.push(...t.win(n,c,6.3,1.4,2.6));t.bay(n,c,1.4,5.4);t.dormer(n,c,'bow',{w:2.1,wide:1.4,deep:2.8})}
    for(const [u,q] of [[-19.4,.75],[-21.35,1.5],[-24.75,1.5]])open.push(...t.win(n,nu(u),3.1,q,1.6,{at:.5}));open.push([n.at(nu(-21.15)),1.02,'rect',.95,1.9,.3,'door'])
    k.solid([P(a,n0),P(b,n0),P(b,S),P(a,S)],-2,EAVE,{openings:open})
    for(const f of [s,n,w,e])t.belts(f,0,f.long,f===w||f===e?[[1.35,.2,.14],[5.3,.24,.2]]:[[1.35,.2,.14],[5.3,.24,.2],[6.1,.16,.12]]);for(const [f,u,d] of [[s,0,1],[n,n.long,-1],[n,0,1],[w,0,1],[w,w.long,-1]])t.teeth(f,u,d,1.6,10.2,{w:.85})
    o.hip([P(b+.35,n0-.35),P(b+.35,S+.35),P(a-.35,S+.35),P(a-.35,n0-.35)],P(-23.05,-1.2),P(-23.05,1.6),EAVE,18.5,{over:.15});const [x,z]=P(-23.05,.2);m.finial(x,18.4,z,1)
    k.using({ink:'#a9785f',kind:BRICK},()=>{for(const [u,v,y] of [[-23.1,3.6,19.2],[-26.7,-2.6,19]]){k.solid(box(u-.55,v-.75,u+.55,v+.75),11.5,y);k.solid(box(u-.65,v-.85,u+.65,v+.85),y-.5,y-.3);k.solid(box(u-.65,v-.85,u+.65,v+.85),y,y+.2)}})
  })
}

/** The long middle: open arches to the court, the gallery above them, and the narrow roofs of the stairs at both ends. */
function middle(k,m,o,t){
  const {loose,block}=m,a=-18.3,b=12.6,s=F(a,S,b,S),n=F(b,N,a,N),su=u=>u-a,nu=u=>b-u,A=[3.8,.82,-2.16,-5.14,-8.12],UP=[-10.7,-6.95,-3.2,.75,4.8]
  k.using(story(['Garden front','Gartenfront'],['Two rows of tall windows with crosses, framed by flat strips of white stone. The slim bay to the left holds the door of a stair.','Zwei Reihen hoher Kreuzfenster, gefasst von flachen Streifen aus weißem Stein. Im schmalen Risalit links liegt die Tür zu einer Treppe.']),()=>{
    const lo=[],hi=[];for(const u of [...UP,11.2]){lo.push(...t.win(s,su(u),1.95));hi.push(...t.win(s,su(u),6.4));t.bay(s,su(u));for(const d of [-1,1])t.teeth(s,su(u)+d*.99,d,1.6,5.2,{w:.4})}
    const rear=F(6,-2.2,-10.4,-2.2),ru=u=>6-u,back=[];for(const u of A)back.push(u===.82||u===-5.14?[rear.at(ru(u)),1.25,'rect',1.1,2.4,.3,'door']:[rear.at(ru(u)),2,'round',1.1,2,.3,'pane'])
    k.solid(box(a,-2.2,b,S),-2,5.4,{openings:[...lo,...back]})
    const part=(p,q,ink,kind)=>k.using({ink,kind},()=>k.solid(box(p,.5,q,S),5.39,EAVE,{openings:hi.filter(h=>{const u=su(0)+(h[0][0]-s.at(su(0))[0])*s.d[0]+(h[0][1]-s.at(su(0))[1])*s.d[1]+a;return u>p&&u<q})}))
    part(a,-12.4,WALL,PLASTER);part(-12.4,8.4,WHITE,ASHLAR);part(8.4,b,WALL,PLASTER)
    t.belts(s)
    // The bay of the stair with its shell gable.
    const g=F(-16.35,S+.45,-14.15,S+.45),c=1.1,q=g.at,T=12.9;k.using({ink:STONE,kind:ASHLAR},()=>k.solid([q(0),q(2.2),q(2.2,-3),q(0,-3)],-1,T,{openings:[[g.at(c),1.02,'segment',1.15,1.65,.35,'door'],...t.win(g,c,3.5,1.1,2.5,{rim:.14}),...t.win(g,c,7.7,1.1,2.4,{rim:.14})]}))
    loose(STONE,PLAIN,()=>{for(const u of [.18,2.02]){block(g,u-.18,u+.18,3,10.4,.12);block(g,u-.24,u+.24,6.1,6.35,.2)}for(const [y,h,e] of [[2.85,.2,.18],[6.3,.25,.26],[7.2,.2,.18],[10.35,.3,.3],[12.75,.25,.28]])block(g,-e,2.2+e,y,y+h,e,-.2);t.slab(g,[[.1,6.55],[2.1,6.55],[c,7.2]],.12,-.1);t.slab(g,t.bow(c,13,1.7,.75),.12,-.4);for(const u of [.1,2.1]){const [x,,z]=o.spot(g,u,0,0);k.cone(x,z,.16,.03,13,13.8,7)}const [x,,z]=o.spot(g,c,0,0);k.cone(x,z,.14,.03,13.7,14.5,7)});loose('#a9583f',PLAIN,()=>t.disc(g,c,11.6,.42,.05))
    const f=s.part(0,s.long);for(const u of [-10.7,-3.2,4.8])t.dormer(f,su(u),'shell',{w:2.6,wide:1.45});t.dormer(f,su(11.2),'shell',{w:2.6,wide:1.5});for(const u of [-6.95,.75])t.small(f,su(u))
    loose('#e9e6dd',PLAIN,()=>{for(const u of [-17.9,-12.65,8.4])k.beam(o.spot(s,su(u),.2,1),o.spot(s,su(u),.2,10.4),.13,.13)})
  })
  k.using(story(['Court front','Hoffront'],['Five open arches carry the gallery of 327 portraits. Paul Ardier, master of the house from 1617, began it.','Fünf offene Bögen tragen die Galerie mit 327 Porträts. Paul Ardier, seit 1617 Herr des Hauses, begann sie.']),()=>{
    const arcs=(f,w)=>A.map(u=>[f.at(w(u)),1.1,'round',2.35,3.47,.28,'open']),lo=k.using,p0=-9.75,p1=5.42,back=F(p0,-4.95,p1,-4.95)
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(p0,N,p1,-4.95),-2,5.4,{openings:[...arcs(n,nu),...arcs(back,u=>u-p0)]}))
    loose('#cdbb98',PLAIN,()=>k.solid(box(p0+.02,-5.45,p1-.02,-2.2),0,1.22));loose(STONE,PLAIN,()=>{for(const u of A){m.arch(n,nu(u),3.4,3.4,1.18,.2,.1,12);const [x,,z]=o.spot(n,nu(u),.1,0);block(n,nu(u)-.13,nu(u)+.13,4.5,5.2,.18)}for(let i=0;i<=5;i++){const u=5.29-i*2.98;block(n,nu(u)-.24,nu(u)+.24,1,3.25,.12);block(n,nu(u)-.34,nu(u)+.34,3.2,3.4,.2);block(n,nu(u)-.34,nu(u)+.34,1,1.35,.18)}})
    const e=[],up=[];for(const u of [10.75,-15.7])e.push(...t.win(n,nu(u),1.95,1.4,2.5));for(const u of [6.85,-11.3])e.push(...t.win(n,nu(u),1.9,2.1,2.7,{kind:'round',at:.6}))
    k.solid(box(p1,N,b,-2.2),-2,5.4,{openings:e.slice(0,1).concat(e.slice(2,3))});k.solid(box(a,N,p0,-2.2),-2,5.4,{openings:e.slice(1,2).concat(e.slice(3))})
    for(const u of [10.75,3.75,-2.16,-8.15,-15.7]){up.push(...t.win(n,nu(u),6.4,1.5,2.6));t.bay(n,nu(u),1.5,5.5)}
    k.solid(box(a,N,b,.51),5.39,EAVE,{openings:up});t.belts(n,0,n.long,[[5.3,.24,.2],[6.1,.2,.16],[9.85,.16,.1],[10.1,.2,.18]]);o.lines(n,[[1.35,.2,.14]],{to:nu(p1)});o.lines(n,[[1.35,.2,.14]],{from:nu(p0)})
    loose('#b05a3e',PLAIN,()=>{for(const u of [10.75,3.75,-2.16,-8.15,-15.7])t.disc(n,nu(u),5.75,.34,.24)});
    for(const u of [3.75,-2.16,-8.15])t.dormer(n,nu(u),'tall',{w:2.7,wide:1.5,high:2.1});for(const u of [10.75,-15.5])t.dormer(n,nu(u),'arch',{w:2.2,wide:1.5,high:2.3});for(const u of [7.3,-11.9])t.eye(n,nu(u),12.6,1.25)
    loose('#e9e6dd',PLAIN,()=>{for(const u of [7.9,-13.2,-17.9])k.beam(o.spot(n,nu(u),.2,1),o.spot(n,nu(u),.2,10.4),.13,.13)})
  })
  // Roofs: the high one of the gallery with its flat top of lead, lower ones beside it, two steep ones across the ends.
  o.hip(box(a-1.5,N-.35,b+3,S+.35),P(a-1.5,.7),P(b+3,.7),EAVE,15.9,{over:.12,gables:[1,1]})
  const ring=[...box(-12.7,N-.4,8.5,S+.4)];m.hood([...ring].reverse(),[[0,EAVE-.05],[3.7,16.4],[4.1,16.75]],{ink:SLATES,kind:SLATE,seams:0});m.hood([...box(-8.6,N+3.7,4.4,S-3.7)].reverse(),[[0,16.7],[2.25,17.7]],{ink:LEAD,seams:0})
  loose(LEAD,PLAIN,()=>{const p=[P(-8.7,-1.9),P(4.5,-1.9),P(4.5,3.3),P(-8.7,3.3)];p.forEach(([x,z],i)=>{const [q,r]=p[(i+1)%4];k.beam([x,16.8,z],[q,16.8,r],.3,.26)});for(let i=0;i<=24;i++)for(const v of [-1.95,3.35]){const [x,z]=P(-8.6+i*.54,v);k.cone(x,z,.09,.04,16.9,17.3,5,{under:false})}})
  for(const u of [-8.4,4.2]){const [x,z]=P(u,.7);m.finial(x,17.6,z,3.1);loose(LEAD,PLAIN,()=>k.cone(x,z,.4,.1,17.4,18.5,8))}
  for(const [u0,u1] of [[-17.6,-13],[8.7,13.3]]){const mid=(u0+u1)/2;o.hip([P(u1,N-.35),P(u1,S+.35),P(u0,S+.35),P(u0,N-.35)],P(mid,-2.6),P(mid,4),EAVE+.05,16.6,{over:.1});for(const v of [-2.6,4]){const [x,z]=P(mid,v);m.finial(x,16.5,z,2);loose(LEAD,PLAIN,()=>k.cone(x,z,.25,.08,16.4,17.2,7))}}
  t.flue(9.1,3.6,12,21.6,{l:1.3,w:1.1,foot:2});k.using({ink:'#b9ab92',kind:ASHLAR},()=>{k.solid(box(-10.4,-1.2,-9.4,-.2),14,18.3);k.solid(box(-10.6,-1.4,-9.2,0),18.3,18.6)})
}

/** The deep wing at the south-east end. */
function wing(k,m,o,t){
  const a=12.6,b=22.3,top=-18.9,s=F(a,S,b,S),e=F(b,S,b,top),n=F(b,top,a,top),w=F(a,top,a,N),su=u=>u-a,nu=u=>b-u,ev=v=>S-v,wv=v=>v-top
  k.using(story(['South-east wing','Südostflügel'],['The largest rooms look to the park here. The chimneys are set with strips of slate.','Hier liegen die größten Räume, mit Blick in den Park. Die Kamine sind mit Schieferstreifen eingelegt.']),()=>{
    const open=[],line=(f,us,{door,w:q=1.5}={})=>us.forEach((u,i)=>{open.push(...(door===i?t.win(f,u,1.15,1.9,3.35,{at:.66}):t.win(f,u,1.95,q)),...t.win(f,u,6.4,q));t.bay(f,u,door===i?1.75:q)})
    line(s,[su(17.7)],{door:0});line(e,[2.9,6.4,9.9,15.6,19.2,22.8]);line(n,[2.3,7.3]);line(w,[wv(-16.2),wv(-13),wv(-8.2)])
    k.solid([P(a,top),P(b,top),P(b,S),P(a,S)],-2.5,EAVE,{openings:open});for(const f of [s,e,n])t.belts(f);t.belts(w,0,w.long);for(const [f,u,d] of [[s,s.long,-1],[e,0,1],[e,e.long,-1],[n,0,1],[n,n.long,-1],[w,0,1]])t.teeth(f,u,d,1.6,10.2,{w:.8})
    m.loose('#b05a3e',PLAIN,()=>{for(const v of [-14.6,-10.6])t.disc(w,wv(v),5.75,.34,.24)})
    t.dormer(s,su(17.7),'shell',{w:2.7,wide:1.7});for(const [u,q] of [[2.9,0],[6.4,1],[9.9,0],[15.6,0],[19.2,1],[22.8,0]])t.dormer(e,u,q?'shell':'tri',q?{w:1.7,wide:.95,high:1.9}:{w:2.2,wide:1.35});for(const v of [-16.2,-9.4])t.dormer(w,wv(v),'bow',{w:2.2,wide:1.35})
    const mid=(a+b)/2;o.hip([P(b+.35,top-.35),P(b+.35,S+.35),P(a-.35,S+.35),P(a-.35,top-.35)],P(mid,-14.2),P(mid,2.2),EAVE,18.9,{over:.15});for(const v of [-14.2,2.2]){const [x,z]=P(mid,v);m.finial(x,18.8,z,1.3)}
    t.flue(17.3,-17.4,EAVE+.3,22,{l:1.5,w:1.1,mid:.58,foot:2.6});t.flue(19.6,-7.6,13.2,20.3,{l:1.2,w:1.5,mid:.4,foot:2.2});t.flue(20.3,4.2,11.6,20.2,{l:1.3,w:1.1,mid:.52,cap:'tri',foot:1.6});t.flue(15.2,-7.4,14.4,19.4,{l:1.1,w:1.3,mid:.5,foot:1.6})
    m.loose('#cfc5b0',PLAIN,()=>{for(let i=0;i<3;i++)k.solid(box(15.9-i*.4,S-.2,19.5+i*.4,S+1+i*.4),-1,1.05-i*.18)})
  })
}

function grounds(k,m,o,t,ground){
  const {loose}=m,green='#4a6432'
  const drape=(ink,kind,ring,up=.06)=>loose(ink,kind,()=>k.lid(ring,(x,z)=>ground(x,z)+up)),low=(ring,wide,high,ink=green)=>loose(ink,LEAVES,()=>ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/6));for(let j=0;j<n;j++){const A=[0,1].map(e=>[p[0]+(q[0]-p[0])*(j+e)/n,p[1]+(q[1]-p[1])*(j+e)/n]),y=Math.min(ground(...A[0]),ground(...A[1]));k.box(frame((A[0][0]+A[1][0])/2,(A[0][1]+A[1][1])/2,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958),l/n+.02,wide,y-.3,y+high)}}))
  for(const r of [[[12,-50.4],[24.3,-36.8],[8.4,-23.8],[-3,-37.8]],[[38.6,-20.9],[50.3,-7.8],[33.4,6.1],[22.3,-7.4]]])low(r,.55,.5)
  // Balls of box along the garden front, a hedge at the south-east side.
  loose('#435c2d',LEAVES,()=>{for(const u of [-29.6,-25.3,-21.3,-17,-13.2,-9.1,-5.2,-1.4,2.7,7,14.2,23.6]){const [x,z]=P(u,S+2),y=ground(x,z);k.cone(x,z,.5,.85,y-.1,y+.45,10);k.cone(x,z,.85,.7,y+.45,y+1,10);k.cone(x,z,.7,.15,y+1,y+1.4,10)}});{const h=box(23.4,-17.5,25.6,S+.6);loose(green,LEAVES,()=>k.solid(h,-1.5,2))}
  // The great shell of gravel on the lawn, after the aerial picture.
  k.using(story(['Shell of gravel','Muschel aus Kies'],['A pattern of pale gravel on the lawn before the garden front.','Ein Muster aus hellem Kies auf dem Rasen vor der Gartenfront.']),()=>{
    const pale='#ece3cd',strip=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],n=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [-(q[1]-p[1])/l,(q[0]-p[0])/l]},u=n(pts[Math.max(0,i-1)],pts[i+1]),v=n(a,pts[Math.min(pts.length-1,i+2)]),f=typeof w==='function'?w:()=>w,p=f(i/(pts.length-1))/2,q=f((i+1)/(pts.length-1))/2;drape(pale,PLAIN,[[a[0]+u[0]*p,a[1]+u[1]*p],[b[0]+v[0]*q,b[1]+v[1]*q],[b[0]-v[0]*q,b[1]-v[1]*q],[a[0]-u[0]*p,a[1]-u[1]*p]],.09)}}
    // Mirror axis from the bud between the scrolls to the south-west.
    const O=[-30,20.6],d=[-.77,.638],n=[.638,.77],W=(a,b)=>[O[0]+d[0]*a+n[0]*b,O[1]+d[1]*a+n[1]*b]
    for(const s of [-1,1]){const c=W(-4,s*5.6);strip(Array.from({length:30},(_,i)=>{const t=i/29,a=t*9.6,r=4.1-t*3;return W(-4-Math.cos(a+.5)*r*-1,s*(5.6+Math.sin(a+.5)*-r))}),1);drape('#d9b48a',PLAIN,Array.from({length:12},(_,i)=>[c[0]+Math.cos(i/12*6.2832)*1,c[1]+Math.sin(i/12*6.2832)*1]),.1)}
    for(const a of [-72,-43,-15,15,43,72]){const r=a/57.2958,l=Math.abs(a)>60?9:12.5,e=Math.cos(r),f=Math.sin(r);strip(Array.from({length:8},(_,i)=>{const t=i/7,g=r*(.35+.65*t);return W(1+Math.cos(g)*l*t,Math.sin(g)*l*t)}),t=>.45+t*t*3)}
    for(const [p,q] of [[[-34,3.6],[-31.8,6.2]],[[-31,7],[-30.2,8]],[[-29.4,9],[-26.4,12.6]],[[-21,18.6],[-18.2,22]],[[-17.6,22.9],[-16.8,23.9]],[[-16,24.8],[-13.8,27.4]]])strip([p,q],1.1)
  })
  // The nearest rooms of the garden of portraits lie at the western edge of the land shown.
  k.using(story(['Garden of Portraits','Garten der Porträts'],['Gilles Clément laid out twelve rooms of hedges, each in a colour of its own, which answer the 327 portraits of the gallery. Only the nearest rooms are shown.','Gilles Clément legte zwölf Heckenräume an, jeder in einer eigenen Farbe, als Gegenstück zu den 327 Porträts der Galerie. Gezeigt sind nur die nächsten Räume.']),()=>{
    const G=(row,u,v)=>[(row?-274.5:-255.6)+v*.525+u*.88,(row?37:25.8)+v*.851-u*.47],bed=[['#d0ccba','#c0cfa0'],['#8a6aa6','#b79ac6'],['#c79a3c','#ddc25a'],['#b04a5e','#c98a9a'],['#6f86b5','#a9b8d2']]
    ;[[0,2],[0,3],[0,4],[0,5],[1,5]].forEach(([row,i],j)=>{const v=i*12.3,ring=[[0,v],[10.6,v],[10.6,v+11.2],[0,v+11.2]].map(p=>G(row,...p));low(ring,.6,1.6)
      loose(bed[j][0],LEAVES,()=>{for(let n=0;n<26;n++){const [x,z]=G(row,1.4+k.roll()*7.8,v+1.4+k.roll()*8.4),y=ground(x,z),r=.4+k.roll()*.45;k.using({ink:n%3?bed[j][n%3-1]:'#66803f'},()=>k.cone(x,z,r,r*.4,y-.1,y+r*1.5,6))}})})
  })
}

export const castle=surveyed({
  id:'beauregard',name:['Château de Beauregard','Schloss Beauregard'],place:['Cellettes, France','Cellettes, Frankreich'],spot:[1.38416,47.53696],zero:93,survey:170,office:'fr',park:130,reach:210,woods:[180,.3],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,Q.box(-34,-12,28,14)]),
  look:{loose:true,wall:['#ded2b8',6],trim:'#e8dfcb',eaves:.2,windows:{wide:1,high:1.7,every:5,story:3.4,sill:false},parts:[[8,-71,{roof:[SLATES,SLATE]}],[-13,-89,{roof:[SLATES,SLATE]}]]},
  more,
  about:['The ground, trees, outbuildings and ways come from the laser survey and the aerial pictures of the French mapping agency, and so do the outline of the house and the heights of its roofs. The outline is drawn with right angles, which moves some walls by up to half a metre. Fronts, dormers and chimneys are drawn by hand after photographs, to about half a metre. Estimated are the north-west side, the wall behind the open arches and the spacing of the windows on the court side of the south-east wing. The plants in the garden rooms are only suggested. Carvings are simplified, windows of the outbuildings are set by rule, and the inside is not shown.','Gelände, Bäume, Nebengebäude und Wege stammen aus der Laservermessung und den Luftbildern des französischen Kartenamts, ebenso der Umriss des Hauses und die Höhen seiner Dächer. Der Umriss ist rechtwinklig gezeichnet, das verschiebt manche Mauer um bis zu einen halben Meter. Fronten, Gauben und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Nordwestseite, die Wand hinter den offenen Bögen und die Abstände der Fenster an der Hofseite des Südostflügels. Die Pflanzen in den Gartenräumen sind nur angedeutet. Der Bauschmuck ist vereinfacht, die Fenster der Nebengebäude sind nach einer Regel gesetzt, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house of Jean du Thier after the changes of the 17th and 19th centuries, with its park.','Das Haus von Jean du Thier nach den Umbauten des 17. und 19. Jahrhunderts, mit seinem Park.']]],
  mini:{view:[[1,8,0],62,22,86],foot:0},table:[1,-1,37,61],home:[[2,8,-2],60,9,70],cover:[[1,8,-1],56,11,62],
  sights:[[['Court front','Hoffront'],[-1,8.5,-6],54,4,60],[['Open arches','Offene Bögen'],[-1,7.5,-5],50,4,30],[['Garden front','Gartenfront'],[-2,9,5],233,5,72],[['South-east wing','Südostflügel'],[14,9,14],160,7,60],[['Shell of gravel','Muschel aus Kies'],[-14,2,12],225,34,95],[['Garden of Portraits','Garten der Porträts'],[-232,0,62],38,38,62],[['From above','Von oben'],[2,3,-14],100,42,165]],
  story:[['Jean du Thier acquired Beauregard in 1545 and built the present house; the work ran from 1553 to 1559. He was a patron of the poets Ronsard and Du Bellay. Before that the estate had been a hunting lodge of King Francis I.','Jean du Thier erwarb Beauregard 1545 und baute das heutige Haus; gearbeitet wurde von 1553 bis 1559. Er war ein Förderer der Dichter Ronsard und Du Bellay. Zuvor war das Gut ein Jagdhaus von König Franz I. gewesen.'],
    ['Paul Ardier, minister to the kings, became master of the house in 1617 and began the Gallery of the Illustrious above the arches of the court. Three generations worked on it. Its 327 portraits show the political history of the years 1328 to 1643.','Paul Ardier, Minister der Könige, wurde 1617 Herr des Hauses und begann über den Bögen des Hofes die Galerie der berühmten Persönlichkeiten. Drei Generationen arbeiteten daran. Ihre 327 Porträts zeigen die politische Geschichte der Jahre 1328 bis 1643.'],
    ['The older house of the 15th century was pulled down in 1622. In the 19th century the front building and the low wings around the court went too, and the park in the English style was laid out. The castle has been a listed monument since 1840.','Das ältere Haus aus dem 15. Jahrhundert wurde 1622 abgerissen. Im 19. Jahrhundert verschwanden auch der vordere Bau und die niedrigen Flügel um den Hof, und der Park im englischen Stil entstand. Seit 1840 steht das Schloss unter Denkmalschutz.']],
  sources:[['Ministry of Culture, Mérimée: Château de Beauregard','https://pop.culture.gouv.fr/notice/merimee/PA00098404'],['Blois Chambord: Beauregard castle','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/beauregard-castle/'],['Blois Chambord: park and castle of Beauregard','https://bloischambord.com/en/offers/parc-et-chateau-de-beauregard-cellettes-en-245958/']]
})
