import {pave,surveyed} from './survey.js'
import {face,facesOf,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {area,ASHLAR,DARK,GLASS,grow,PAVING,PLAIN,SLATE,TILES,LEAVES,EARTH,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 lies 34 m above the sea: the floor of the great court.
const STONE='#e7dcc2',OLD='#ddd1b6',TRIM='#eee4cc',WORN='#cbbfa5',TILE='#b08d74',SLATES='#7d7c74',LEAD='#8496ac',GOLD='#e2b53c',PAVE='#d3c7ae',VOID='#2f2b26'
const BARE=[[[-75,-114],[45,-118],[82,-78],[68,-35],[45,46],[10,52],[-8,84],[-36,81],[-34,64],[-48,64],[-48,72],[-40,72],[-39,60],[-72,60],[-62,20],[-56,-25]]]
const NOTREES=[[[-30,-112],[40,-114],[42,-78],[76,-78],[70,-46],[58,-30],[50,-4],[32,10],[20,46],[-2,86],[-36,80],[-72,60],[-62,20],[-57,-24],[-25,-28]],[[-57,-12],[-62,-24],[-90,-20],[-90,60],[-72,60]]]
const COURT=[[-20,-15],[-38,-10],[-45,32],[-5,41],[1,38],[4,21],[15,-3]],CLOISTER=[[-2,-45.5],[29.5,-45],[18.5,-24.5],[-1.5,-29.5]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],row=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(n>1?i/(n-1):.5)),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],pos=r=>area(r)<0?[...r].reverse():r

function more(k,ground,p,data){
  pave(data,[[-96,-150],[-66,-150],[-57,-96],[-24,-98],[-22,-72],[-26,-12],[-60,-20],[-66,34],[-74,62],[-90,60],[-96,10]],(x,z)=>x>-52&&x<-33&&z>-74&&z<-31);k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:TILE,metal:'#6b6a62'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:TILE,lead:TILE}),t=tools(k,m,o)
  dignitaries(k,m,o,t);chapel(k,m,o,t);laurent(k,m,o,t);papes(k,m,o,t);old(k,m,o,t);cloister(k,m,o,t);campane(k,m,o,t);trouillas(k,m,o,t);east(k,m,o,t);gardens(k,m,o,t,ground,p);cathedral(k,m,o,t);square(k,m,o,t,ground,p);houses(k,ground,data)
})}

function tools(k,m,o){
  const {loose,block}=m,spot=(f,u,out,y)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  /** A ring whose edges move inwards, each by its own depth. */
  const inset=(ring,ds)=>{const fs=facesOf(ring),n=ring.length;return ring.map((q,i)=>{const a=fs[(i+n-1)%n],b=fs[i],da=ds[(i+n-1)%n]||0,db=ds[i]||0,det=a.n[0]*b.n[1]-a.n[1]*b.n[0];if(Math.abs(det)<.08)return [q[0]-b.n[0]*db,q[1]-b.n[1]*db];const c=a.n[0]*q[0]+a.n[1]*q[1]-da,e=b.n[0]*q[0]+b.n[1]*q[1]-db;return [(c*b.n[1]-e*a.n[1])/det,(a.n[0]*e-b.n[0]*c)/det]})}
  /** The outer skin of a wall with tall blind arches, d metres before the wall behind. arcs: [middle, half width, foot, spring, rise]. */
  function blind(f,y0,y1,arcs,d,{a=0,b=f.long}={}){
    const q=(u,y,s)=>spot(f,u,s?0:-d,y),front=(u,v,y,z)=>{if(v-u>.01&&z-y>.01)k.quad(q(u,y,1),q(v,y,1),q(v,z,1),q(u,z,1))};let from=a
    for(const [c,w,sill,s,r] of [...arcs].sort((i,j)=>i[0]-j[0])){
      const low=Math.max(sill,y0),R=(w*w+r*r)/2/w,h=x=>s+Math.sqrt(Math.max(0,R*R-(Math.abs(x)+R-w)**2)),n=w>1.2?10:6
      front(from,c-w,y0,y1);from=c+w
      k.quad(q(c-w,low,1),q(c-w,low),q(c-w,s),q(c-w,s,1));k.quad(q(c+w,low),q(c+w,low,1),q(c+w,s,1),q(c+w,s))
      if(low>y0){front(c-w,c+w,y0,low);k.quad(q(c-w,low,1),q(c+w,low,1),q(c+w,low),q(c-w,low))}
      for(let i=0;i<n;i++){const u=-w*Math.cos(i/n*Math.PI),v=-w*Math.cos((i+1)/n*Math.PI),g=h(u),e=h(v);k.quad(q(c+u,g,1),q(c+v,e,1),q(c+v,y1,1),q(c+u,y1,1));k.quad(q(c+u,g),q(c+v,e),q(c+v,e,1),q(c+u,g,1))}
    }
    front(from,b,y0,y1);k.quad(q(a,y1,1),q(b,y1,1),q(b,y1),q(a,y1));k.quad(q(a,y0),q(a,y0,1),q(a,y1,1),q(a,y1));k.quad(q(b,y0,1),q(b,y0),q(b,y1),q(b,y1,1))
  }
  /** Breastwork with merlons along the top of a face. */
  function battle(f,y,{a=0,b=f.long,breast=.9,high=1.15,wide=1.5,gap=.75,t=.5,slits=true}={}){
    const n=Math.max(1,Math.round((b-a+gap)/(wide+gap))),e=(b-a+gap)/n;k.box(f.frame((a+b)/2,-t/2),b-a,t,y-.05,y+breast,{under:false})
    for(let i=0;i<n;i++){const u=a+i*e+(e-gap)/2;k.box(f.frame(u,-t/2),e-gap,t,y+breast-.02,y+breast+high,{under:false});if(slits&&i%2)loose(VOID,DARK,()=>k.quad(spot(f,u-.05,.03,y+breast),spot(f,u+.05,.03,y+breast),spot(f,u+.05,.03,y+breast+.85),spot(f,u-.05,.03,y+breast+.85)))}
  }
  /**
   * A building over a ring that runs against the clock: west, south, east, north. walls: for each edge {d, arcs, open(inner face), on(outer face),
   * battle, from, to}. Its measured outline is the outer skin.
   */
  function mass(ring,y0,y1,walls=[],{ink=STONE,top}={}){
    const fs=facesOf(ring),open=[];fs.forEach((f,i)=>{const w=walls[i];if(w?.open)open.push(...w.open(f.part(0,f.long,-(w.d||0)),f))})
    k.using({ink},()=>{
      k.solid(inset(ring,ring.map((_,i)=>walls[i]?.d||0)),y0,y1,{openings:open,under:false,top})
      fs.forEach((f,i)=>{const w=walls[i];if(!w)return;if(w.d)(w.tiers||[[y0,y1,w.arcs]]).forEach(([a,b,arcs])=>blind(f,a,b,arcs,w.d));if(w.battle)battle(f,y1,w.battle===true?{}:w.battle)})
    })
    fs.forEach((f,i)=>walls[i]?.on?.(f));return fs
  }
  /** A crown on long corbels with merlons. */
  function crown(ring,y,{out=.95,high=2.3,every=1.25,wide=.5,breast=1,merlon=1.6,gap=.9,tall=1.2,ink=STONE}={}){
    const R=pos(grow(ring,out));k.using({ink},()=>{k.corbels(pos(ring),y-high,{out,high,wide,every});k.solid(R,y-.35,y+.3,{top:['#cbbfa8',PAVING]});k.parapet(R,y+.28,{thick:.5,breast,high:tall,merlon,gap,loops:false})})
    loose('#5a5145',DARK,()=>k.band(pos(ring),0,k.lengthOf(pos(ring)),-.02,.02,y-high*.75,y-.3))
    // Small arches between the corbels
    for(const f of facesOf(R)){const n=Math.max(1,Math.round((f.long-2*out)/every)),e=(f.long-2*out)/n;loose(ink,PLAIN,()=>{for(let i=0;i<n;i++)m.arch(f.part(0,f.long,-.12),out+(i+.5)*e,y-.55,y-.95,e*.34,.2,.12,4)})}
    return R
  }
  const slit=(f,u,y,h=1.3,w=.16)=>loose(VOID,DARK,()=>k.quad(spot(f,u-w/2,.03,y),spot(f,u+w/2,.03,y),spot(f,u+w/2,.03,y+h),spot(f,u-w/2,.03,y+h)))
  /** Windows with a cross, given as openings; and the same set before a wall without a real hole. */
  const cross=(f,u,y,w=1.5,h=2.1,own={})=>o.cross(f,u,y,w,h,{n:w>1.1?2:1,cross:w>1.1?[.58]:[],rim:.17,post:.15,panes:h>1.7?3:0,deep:.42,...own})
  const pane=(list,ink='#363e45')=>{for(const [[x,z],y,kind,w,h] of list.q||[])void x,z,y,kind,w,h;return ink}
  const stuck=(f,u,y,w,h,own)=>{cross(f,u,y,w,h,{deep:.03,...own});loose('#3a4047',GLASS,()=>k.quad(spot(f,u-w/2,.02,y),spot(f,u+w/2,.02,y),spot(f,u+w/2,.02,y+h),spot(f,u-w/2,.02,y+h)))}
  /** A pointed window in mouldings with tracery of n lights. */
  function pointed(f,u,y,w,h,{deep=.5,rings=[.14],n=2,back='pane',ink=TRIM,hood=true}={}){
    const s=y+h-w*.86,p=(a,e)=>{const r=w+e,t=a*Math.acos(w/2/r);return [-w/2+r*Math.cos(t),s+r*Math.sin(t)]},q=w>2?6:4
    loose(ink,PLAIN,()=>{
      for(const e of rings)for(const d of [-1,1]){for(let i=0;i<q;i++){const [a,b]=p(i/q,e),[c,g]=p((i+1)/q,e);k.beam(spot(f,u+d*a,.02+e*.3,b),spot(f,u+d*c,.02+e*.3,g),.2,.2)}if(hood)block(f,u+d*(w/2+e)-.1,u+d*(w/2+e)+.1,y,s,.1+e*.3)}
      if(n>1){const l=w/n,e=s-l*.25,g=f.part(0,f.long,-.2);for(let i=1;i<n;i++)block(f,u-w/2+i*l-.07,u-w/2+i*l+.07,y,e+.5,-.14,-deep+.05);for(let i=0;i<n;i++)m.arch(g,u-w/2+(i+.5)*l,e,e,l/2-.06,.1,.08,6);if(n>2)for(const d of [-1,1])m.arch(g,u+d*w*.2,s+w*.12,s+w*.12,w*.15,.08,.08,8,0,360);m.arch(g,u,s+w*(n>2?.44:.33),s+w*(n>2?.44:.33),w*.17,.1,.08,10,0,360)}
    })
    return [[f.at(u),y,'pointed',w,h,deep,back]]
  }
  /** A gable with leaves and a flower over a window. */
  const wimperg=(f,u,y,half,top,{out=.2}={})=>loose(TRIM,PLAIN,()=>{for(const d of [-1,1]){k.beam(spot(f,u+d*half,out,y),spot(f,u,out,top),.24,.26);for(let i=1;i<6;i++){const t=i/6,[a,b,c]=spot(f,u+d*(half*(1-t)+.14),out,y+(top-y)*t);k.cone(a,c,.15,.04,b,b+.34,4)}const [x,,z]=spot(f,u+d*half,out,y);k.cone(x,z,.05,.18,y-.5,y,5)}const [a,b,c]=spot(f,u,out,top);k.cone(a,c,.09,.24,b-.1,b+.5,6);k.cone(a,c,.24,.03,b+.5,b+1.1,6)})
  const string=(f,y,{a=0,b=f.long,h=.32,out=.28,ink=TRIM}={})=>loose(ink,PLAIN,()=>block(f,a,b,y,y+h,out,-.1,out*.4))
  /** Spouts that carry the rain off the roofs. */
  const spouts=(f,us,y,l=1.3)=>loose('#c3b69b',PLAIN,()=>{for(const u of us)k.beam(spot(f,u,-.2,y+.25),spot(f,u,l,y),.26,.3)})
  /** An octagonal spire of stone with leaves on its edges. */
  const spire=(x,z,r,y,top,{turn=22.5,ink='#c9bda4'}={})=>{const n=8,q=(i,t)=>{const a=(i/n*360+turn)/57.2958,s=r*(1-t);return [x+Math.sin(a)*s,y+(top-y)*t,z-Math.cos(a)*s]};k.using({ink,kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<n;i++)k.tri(q(i+1,0),q(i,0),[x,top,z],[[0,0],[1,0],[.5,3]])});loose('#b9ad94',PLAIN,()=>{for(let i=0;i<n;i++)for(let j=1;j<11;j++){const a=q(i,j/11.5),b=[a[0]+(a[0]-x)*.16,a[1]+.1,a[2]+(a[2]-z)*.16];k.cone((a[0]+b[0])/2,(a[2]+b[2])/2,.1,.17-j*.006,a[1]-.05,a[1]+.24,4)}k.cone(x,z,.12,.3,top-.3,top+.3,6);k.cone(x,z,.3,.06,top+.3,top+.6,6);k.cone(x,z,.1,.2,top+.6,top+1,5);k.cone(x,z,.2,.02,top+1,top+1.4,5)})}
  /** Roof planes over four corners, ridge from r (between corners 3 and 0) to s (between 1 and 2). */
  const roof=(c,r,s,y,top,own={})=>o.hip(c,r,s,y,top,{ink:TILE,kind:TILES,ridge:'#a3826b',over:.1,gables:[1,1],...own})
  const up=(ink,kind,...q)=>k.using({ink,kind},()=>o.up(...q))
  void pane
  return {spot,inset,blind,battle,mass,crown,slit,cross,stuck,pointed,wimperg,string,spouts,spire,roof,up}
}

/** The front on the square: Gâche tower, main gate, wing of the dignitaries, with its side to the great court. */
function dignitaries(k,m,o,t){
  const {loose,block}=m,{spot,blind,battle,mass,slit,cross,stuck,pointed,wimperg,string,spouts,spire,roof,up}=t
  const N=[-50,-9.6],S=[-57.6,24.6],E=[-42,26],F=[-35.6,-8.6]
  k.using(story(['Wing of the Great Dignitaries','Flügel der Großen Würdenträger'],['Clement VI and his master of works Jean de Louvres closed the great court with this wing. Its front of tall blind arches faces the square.','Clemens VI. und sein Baumeister Jean de Louvres schlossen mit diesem Flügel den Ehrenhof. Seine Front aus hohen Blendbögen blickt auf den Platz.']),()=>{
    const west=face(N,S),c=z=>(z-N[1])/(S[1]-N[1])*west.long,L=west.long
    const court=f=>{// from left (south) to right (north), seen from the court
      const open=[],r=row(2.6,31,7);for(const u of r){open.push(...pointed(f,u,16.2,.75,1.7,{n:1,rings:[.12]}));loose(TRIM,PLAIN,()=>m.arch(f,u,17.4,17.5,.62,.16,.14,5))}
      for(const u of [7.6,11.8])open.push(...pointed(f,u,.7,1.7,5.2,{n:2,rings:[.14,.4]}))
      open.push(...pointed(f,24.6,1.2,1.8,6.2,{n:2,rings:[.14,.4]}),...pointed(f,30.4,1.2,1.6,6,{n:2,rings:[.14,.4]}),...cross(f,17.2,9.6,1.5,2.1),...cross(f,21,8.6,.9,1.2),...cross(f,3.4,8.8,.8,1),...cross(f,3.3,3.2,.7,1.4),...cross(f,7.6,7.7,.8,1),...cross(f,11.8,7.7,.8,1))
      open.push([f.at(17.2),.35,'pointed',3.4,4.6,1.6,'door']);return open
    }
    k.using({ink:STONE},()=>k.solid([N,S,E,F],-7,21.4,{under:false,openings:[
      ...pointed(west,c(-2.6),9,1.3,2.9,{n:2}),...pointed(west,c(12.2),9.2,1.4,3.1,{n:2}),...cross(west,c(17.6),15.4,1.1,1.9,{n:1,cross:[]}),...cross(west,c(20),11,.7,1.1),...cross(west,c(21),8.2,.7,1.1),...cross(west,c(15.4),8.4,.7,1.6),...cross(west,c(-6.6),13.6,.7,1.2),...court(face(E,F))]}))
    wimperg(west,c(-2.6),11.2,1,13.6);wimperg(west,c(12.2),11.5,1.1,14)
    k.using({ink:STONE},()=>battle(west,21.4,{wide:1.55,gap:.8,high:1.3}));spouts(west,[c(-5),c(12),c(16),c(21)],19.8)
    // The arcade that stands before the wall
    const lower=face(west.at(0,1.7),west.at(L,1.7)),d=1.7,A=[-6.4,-1.7].map(z=>[c(z),1.55,-9,2.6,2.7]),B=[11.4,15,18.6,22.2].map(z=>[c(z),1.32,-9,3,2.5]),G=[c(5.2),1.95,-9,2.6,3]
    k.using({ink:STONE},()=>blind(lower,-9,7,[...A,G,...B],d))
    string(lower,6.85,{h:.4,out:.3});spouts(lower,[c(-4),c(13.2),c(20.4)],5.9)
    const back=f=>lower.part(0,L,-d+.02),bf=back()
    for(const [z,y,w,h] of [[15,-.2,.8,1.8],[18.6,-1.2,.8,1.6],[18.6,2.6,.7,.7],[22.2,-1,1,2.6]])stuck(bf,c(z),y,w,h)
    // The gate: pointed door in rich mouldings, the arms of Clement VI and the bay with holes for stones above
    const g=c(5.2);loose(TRIM,PLAIN,()=>{for(const [r,w] of [[1.55,.3],[1.9,.22]])m.arch(bf,g,-4.6,-.5,r,w,.3+r*.12,12)});loose('#5e4c3a',PLAIN,()=>{const q=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI;q.push(spot(bf,g+Math.cos(a)*1.5,.06,-.5+Math.sin(a)*1.55))}k.polygon([spot(bf,g-1.5,.06,-4.8),spot(bf,g+1.5,.06,-4.8),...q])})
    loose(TRIM,PLAIN,()=>{block(bf,g-.75,g+.75,2.1,3.9,.16);block(bf,g-.95,g+.95,3.9,4.15,.24)});loose('#b9ad94',PLAIN,()=>block(bf,g-.45,g+.45,2.35,3.7,.24))
    const box=west.part(c(3.1),c(7.4),.85);k.using({ink:STONE},()=>{const q=[box.at(0),box.at(box.long),box.at(box.long,-1),box.at(0,-1)];k.solid(q,12.4,16.4);battle(box,16.4,{wide:.9,gap:.6,breast:.5,high:1})});loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)block(box,i*box.long/4-.18+(i===0?.18:i===4?-.18:0),i*box.long/4+.18+(i===0?.18:i===4?-.18:0),10.4,12.5,.02,-.9,-.7);for(let i=0;i<4;i++)m.arch(box.part(0,box.long,-.1),(i+.5)*box.long/4,11.6,11.8,.36,.2,.1,5)});for(const u of [1.2,3.1])slit(box,u,13.4)
    slit(west,c(4.3),8.2);slit(west,c(6.2),8.2)
    // The two turrets
    for(const z of [1.9,8.5]){const [x,y]=west.at(c(z),1.05),R=1.62,ring=round(x,y,R,8,22.5);k.using({ink:TRIM,kind:PLAIN},()=>{for(let i=0;i<7;i++){const s=i/7,e=(i+1)/7,q=a=>.35+1.55*Math.sin(a*Math.PI/2);k.cone(x,y,q(s),q(e),3.4+3.8*s,3.4+3.8*e-.12,16)}});k.using({ink:STONE},()=>k.solid(ring,7,27.2));loose(TRIM,PLAIN,()=>{ring.forEach(([a,b],i)=>{k.cone(a+(a-x)*.03,b+(b-y)*.03,.15,.15,7,27,5);const f=facesOf(ring)[i];m.arch(f,f.long/2,25.4,25.9,f.long*.36,.12,.07,5)});k.solid(round(x,y,R+.14,8,22.5),7,7.35);k.solid(round(x,y,R+.2,8,22.5),27,27.4)});facesOf(ring).forEach((f,i)=>{if(f.n[0]<.3)for(const h of i%2?[10.5,17,23]:[14,20.6])slit(f,f.long/2,h,1.15,.15)});spire(x,y,R+.18,27.4,34.4)}
    // Court side: blind arches, cornice and pinnacles
    const cf=face(E,F),high=cf.part(0,cf.long,.75);k.using({ink:STONE},()=>blind(high,-2,11,[[3.3,1.3,-3,8.2,1.7],[7.6,1.55,-3,7.4,2],[11.8,1.55,-3,7.4,2],[17.2,2.3,-3,3.4,2.3],[17.2001,0.01,-3,-2.9,.01],[24.6,2.1,-3,8,2.3],[30.4,1.7,-3,8.4,1.9]].filter(a=>a[1]>.1),.75))
    string(high,10.9,{h:.35});string(cf,21,{h:.45,out:.4});loose(TRIM,PLAIN,()=>{m.arch(high,17.2,9.2,10.8,1.35,.28,.2,8);k.using({ink:STONE},()=>k.box(cf.frame(cf.long/2,-.25),cf.long,.5,21.3,22.2))});stuck(high,17.2,8.2,1.5,2.2)
    for(const u of row(1,cf.long-1,8)){const [x,,z]=spot(cf,u,-.1,0);loose(TRIM,PLAIN,()=>{k.box(cf.frame(u,-.1),.7,.7,21.4,23.1);k.cone(x,z,.55,.05,23.1,25.6,4);k.cone(x,z,.2,.05,25.4,25.9,5);for(const h of [23.7,24.3,24.9])k.cone(x,z,.46-(h-23.1)*.12,.1,h,h+.2,4)})}
    roof([mix(N,F,.06),mix(S,E,.06),mix(S,E,.97),mix(N,F,.97)],mix(N,F,.52),mix(S,E,.5),21.7,24)
  })
  k.using(story(['Gâche Tower','Gâche-Turm'],['The corner tower towards the cathedral, added under Innocent VI. A round turret hangs at its corner.','Der Eckturm zur Kathedrale hin, unter Innozenz VI. angefügt. An seiner Ecke hängt ein runder Erker.']),()=>{
    const R=[[-53.2,-19.6],[-55.2,-9.8],[-37.5,-7.6],[-36.2,-16.6]],fs=mass(R,-7,19.4,[
      {d:1.1,tiers:[[-7,8.4,[[4.9,2.3,-9,4,3.2]]],[8.4,19.4,[[5.4,1.1,9.4,12.2,1.3]]]],open:f=>cross(f,4.9,-.4,.9,1.5),on:f=>{for(const [u,y] of [[1.7,13],[1.4,7.6],[8.4,14],[8.6,8]])slit(f,u,y)},battle:{wide:1.5,gap:.75}},
      {},{},{d:1,arcs:[[3,1.55,-9,4,2.4],[7.6,1.55,-9,4,2.4],[12.4,1.7,-9,3.6,2.6]],open:f=>[...cross(f,3,.4,1,2.4,{n:1}),...cross(f,7.6,.4,1,2.4,{n:1})],on:f=>{string(f,8,{b:11.4,h:.5,out:.5});stuck(f,3,10,1.6,2.6);stuck(f,7,10,1.6,2.6);for(const [u,y] of [[10.6,9.6],[14,12],[15.4,5]])slit(f,u,y)},battle:{wide:1.5,gap:.75}}],{top:['#c9bea8',PAVING]})
    spouts(fs[0],[2.4,7.6],18.2);spouts(fs[3],[5,11],18.2)
    k.using({ink:STONE},()=>battle(face([-37.2,-9],[-36.3,-16]),19.4,{b:.1}))
    const [x,z]=[-53,-20],T=round(x,z,1.75,10);k.using({ink:TRIM,kind:PLAIN},()=>{for(let i=0;i<6;i++){const q=a=>.3+1.6*Math.sin(a*Math.PI/2);k.cone(x,z,q(i/6),q((i+1)/6),4.6+3.4*i/6,4.5+3.4*(i+1)/6,14)}});k.using({ink:STONE},()=>{k.solid(T,7.9,20.4);k.parapet(pos(T),20.4,{thick:.4,breast:.6,high:1.1,merlon:.95,gap:.6,loops:false})});loose(TRIM,PLAIN,()=>{k.cone(x,z,1.95,1.95,7.8,8.15,14);k.cone(x,z,1.95,1.95,20.2,20.5,14)});for(const b of [250,300,345])for(const y of [10,16])slit(side(x,z,1.72,b,1),.5,y)
    // The higher block with the side gate, and the little stair tower towards the court
    const Q=[[-36.6,-16.7],[-37.4,-8.6],[-27.4,-7],[-25.4,-14.6]];mass(Q,-7,25,[{battle:true},{open:f=>[...pointed(f,3,12,1.1,2.8,{n:2}),...cross(f,7,17.4,1.1,1.8),...cross(f,7.4,6,1,1.6)],battle:true},{},{open:f=>[[f.at(3.7),4.4,'pointed',2.7,4.4,1,'door'],...pointed(f,3.9,13.6,1.2,2.8,{n:2}),...cross(f,7.2,13.4,.8,2.2)],on:f=>{wimperg(f,3.9,15.9,.95,17.8);wimperg(f,7.2,15.8,.7,16.8);loose(TRIM,PLAIN,()=>m.arch(f,3.7,4.4,6.4,1.5,.3,.2,10));slit(f,6.4,9.6);slit(f,8.4,7)},battle:true}])
    roof([mix(Q[1],Q[3],.09),mix(Q[2],Q[0],.09),mix(Q[3],Q[1],.09),mix(Q[0],Q[2],.09)],[-32.6,-12],[-29.8,-11.4],25.2,27.4,{gables:[0,0]})
    const P=[[-27,-13],[-27.8,-6.4],[-21.6,-5.4],[-20.6,-11.8]];mass(P,-2,27,[{battle:{slits:false}},{open:f=>[...cross(f,3.4,14,.9,1.5),...cross(f,3.4,20,.9,1.5)],battle:{slits:false}},{open:f=>cross(f,3.2,21,.9,1.5),battle:{slits:false}},{battle:{slits:false}}],{top:['#c9bea8',PAVING]})
  })
}

function chapel(k,m,o,t){
  const {loose,block}=m,{spot,blind,battle,mass,slit,cross,stuck,pointed,string,spouts,roof,up}=t
  k.using(story(['Tower block beside the gate wing','Turmbau am Torflügel'],['The high block between the wing of the dignitaries and the Great Chapel, held by two buttresses.','Der hohe Block zwischen dem Würdenträgerflügel und der Großen Kapelle, von zwei Strebepfeilern gehalten.']),()=>{
    const R=[[-57.4,24.4],[-61,39.4],[-47.4,42.4],[-43.6,27.2]],f=face(R[0],R[1]);mass(R,-7,30.8,[{open:q=>[...cross(q,8.6,21.4,1.7,2.3),...cross(q,8.6,10.6,1.6,2.2),...cross(q,2.4,18,.9,1.5)]},{},{open:q=>cross(q,9,27,1.2,1.8)},{}])
    // The arcade goes on between the buttresses
    const l=face(f.at(3.6,1.7),f.at(13.2,1.7));k.using({ink:STONE},()=>{blind(l,-9,7,[[2.4,1.75,-9,2.4,2.9],[7.1,1.75,-9,2.4,2.9]],1.7);for(const [a,b,y,w] of [[1.2,3.7,31,2.6],[13,14.8,27,2.4]]){block(f,a,b,-8,y-4,w);block(f,a,b,y-4,y,w*.55)}});string(l,6.85,{h:.4,out:.3});spouts(l,[4.7],5.6)
    const s=l.part(0,l.long,-1.68);stuck(s,2.4,-.4,.7,1);stuck(s,7.1,1.6,1,1.8);loose('#4a3c30',DARK,()=>k.polygon([[-1,0],[1,0],[1,2.4],[.7,3.3],[0,3.8],[-.7,3.3],[-1,2.4]].map(([a,b])=>spot(s,7.1+a,.03,-5.6+b))))
    up(TILE,TILES,at(mix(R[0],R[1],.02),30.7),at(mix(R[0],R[1],.98),30.7),at(mix(mix(R[1],R[2],.5),mix(R[0],R[3],.5),.02),33.2),at(mix(mix(R[1],R[2],.5),mix(R[0],R[3],.5),.98),33.2));up(TILE,TILES,at(R[3],30.7),at(R[2],30.7),at(mix(mix(R[1],R[2],.5),mix(R[0],R[3],.5),.02),33.2),at(mix(mix(R[1],R[2],.5),mix(R[0],R[3],.5),.98),33.2))
    for(const [a,b,q] of [[R[0],R[3],1],[R[1],R[2],-1]]){const g=q>0?face(b,a):face(a,b);k.using({ink:STONE},()=>{k.tri(at(g.at(0),30.7),at(g.at(g.long),30.7),at(g.at(g.long/2),33.1),[[0,0],[13,0],[6,2]]);k.tri(at(g.at(g.long),30.7),at(g.at(0),30.7),at(g.at(g.long/2),33.1),[[0,0],[13,0],[6,2]])})}
  })
  k.using(story(['Great Audience and Great Chapel','Große Audienz und Große Kapelle'],['Clement VI put two huge halls on top of each other: the Great Audience below and the Great Chapel, for solemn ceremonies, above.','Clemens VI. ließ zwei riesige Säle übereinander bauen: unten die Große Audienz, oben die Große Kapelle für feierliche Zeremonien.']),()=>{
    const A=[-64.8,39],B=[-69.6,57.4],C=[-10.4,65.6],D=[-7.6,50],G=[-7,39],H=[-43,31.4],J=[-47.4,42.4],top=30.6
    const big=(c,w=3)=>[c,w,9.6,19.6,4.8],low=(c,w=2.1)=>[c,w,-9,1.6,3.2],two=(f,c)=>[...pointed(f,c,10.6,2.5,10.4,{n:3,rings:[.2]}),...pointed(f,c,-3.4,2.1,7,{n:2,rings:[.2]})]
    const south=[7,16.4,31.6]
    k.using({ink:STONE},()=>mass([A,B,C,D],-11,top,[
      {d:1.5,arcs:[big(5.1),low(5.1),big(13.7),low(13.7)].filter((_,i)=>i%2===0),open:f=>[5.1,13.7].flatMap(c=>two(f,c).slice(0,1))},
      {d:1.5,arcs:south.map(c=>big(c,2.8)),open:f=>south.flatMap(c=>pointed(f,c,12,1.8,8.4,{n:2,rings:[.2]})),battle:{b:38.6,wide:1.7,gap:.85}},
      {d:1.5,arcs:[[4.4,2.3,-12,19.6,4.2],[11,2.3,-12,19.6,4.2]],open:f=>[4.4,11].flatMap(c=>[...pointed(f,c,11.4,1.9,8.6,{n:2,rings:[.2]}),...pointed(f,c,-1.6,1.8,6,{n:2,rings:[.2]})]),battle:{wide:1.7,gap:.85}},
      {}]));k.using({ink:STONE},()=>mass([[-48,42.2],[-8,49.6],G,H],-3,28,[{},{},{open:f=>{// the wall to the great court, from left (east) to right (west)
        const l=f.long,open=[];for(const [u,y,w,h] of [[4,23,1.5,2.1],[9.4,23.3,1.4,2.1],[13.6,23.4,.8,1.7],[18.4,23,1.5,2.2],[22.8,23,.9,1.8],[27.6,23.2,1.4,2],[33.6,23.2,.9,1.7],[3.4,16,1.5,2.1],[8.6,15.4,1.6,2.4],[15.2,15.4,1.6,2.4],[19.8,18.6,.9,1.6],[23.2,18,1.2,1.7],[27.6,14,.8,1.5],[7.4,5.4,1.6,2.6],[13.2,9,1.4,2.3],[19.8,11.4,.8,1.4],[22.6,9.8,.8,1.2],[25,9.6,1.2,1.8],[27.6,9.4,.8,1.3]])open.push(...cross(f,u,y,w,h));for(const u of [15,20,24.6])open.push([f.at(u),.4,'pointed',2.4,2.1,.7,'dark'])
        open.push([f.at(l-5.2),.4,'pointed',3.8,6.4,2.4,'dark'],...pointed(f,l-5.2,9.6,3.4,7.4,{n:4,rings:[.2,.6]}));loose(TRIM,PLAIN,()=>m.arch(f,l-5.2,.4,3.6,2.1,.35,.25,10));return open}},{}]));k.using({ink:STONE},()=>{for(const [a,b] of [[J,H],[D,G]]){const P=[at(a,27.9),at(b,27.9),at(a,top)];k.polygon(P);k.polygon([...P].reverse())}})
    // Lower windows of the west and south fronts lie in the outer skin
    const w=face(A,B),s=face(B,C);for(const [f,us,h] of [[w,[5.1,13.7],7],[s,[7,16.4],6]])for(const u of us){pointed(f,u,-3.4,2.1,h,{n:2,deep:.02,rings:[.2,.55]});const e=.03,g=[[-1.05,0],[1.05,0],[1.05,h-1.8],[.8,h-1],[.45,h-.4],[0,h],[-.45,h-.4],[-.8,h-1],[-1.05,h-1.8]];loose('#363e45',GLASS,()=>k.polygon(g.map(([a,b])=>spot(f,u+a,e,b-3.4))));loose(TRIM,PLAIN,()=>block(f,u-.06,u+.06,-3.4,h-5.2,.1));loose(WORN,PLAIN,()=>block(f,u-1.5,u+1.5,-4.2,-3.6,.4,-.1,.1))}
    k.using({ink:STONE},()=>{block(w,-.1,1.7,-8,28,.7);block(w,8.3,10.4,-8,29,.7);block(w,w.long-1.8,w.long+.1,-8,28,.7);block(s,0,1.6,-10,28,.8);block(s,10.6,12.6,-10,29,.8)});loose(WORN,PLAIN,()=>{block(w,0,w.long,-9,-5,.35);block(s,0,38,-11,-6,.3)})
    // The great buttress that spans the lane
    const e=s.part(21.6,25.6);k.using({ink:STONE},()=>{const q=(u,o,y)=>spot(e,u,o,y),P=[[0,-12],[13,-12],[13,6],[10,9],[0,24]];for(const u of [0,4]){const g=P.map(([a,y])=>q(u,a,y));u?k.polygon([...g].reverse()):k.polygon(g);k.polygon(u?g:[...g].reverse())}for(let i=1;i<4;i++)k.quad(q(0,...P[i]),q(4,...P[i]),q(4,...P[i+1]),q(0,...P[i+1]))});loose(VOID,DARK,()=>{for(const u of [-.03,4.03])k.polygon([[1.2,-10],[6,-10],[6,-4],[4.8,-1.6],[3.6,-.6],[2.4,-1.6],[1.2,-4]][u<0?'slice':'reverse']().map(([a,y])=>spot(e,u,a,y)))})
    // Roof: the main ridge, and the longer slope over the northern rooms
    const y=top+.1,R0=[-66.8,47.6],R1=[-9,57.4],i=.7,s0=s.at(.2,-1),s1=s.at(s.long-.2,-1);up(TILE,TILES,at(s0,y+.3),at(s1,y+.3),at(R1,33.6),at(R0,33.6));up(TILE,TILES,at(A,y),at(D,y),at(R1,33.6),at(R0,33.6));up(TILE,TILES,at([-47.3,42.4],y+.02),at([-7.8,49.7],y+.02),at([-6.7,38.6],28.2),at([-42.8,31],28.2));loose('#a3826b',PLAIN,()=>k.beam(at(R0,33.65),at(R1,33.65),.35,.2));void i
    for(const [a,b,c] of [[A,B,R0],[C,D,R1]]){const g=[at(a,top),at(b,top),at(c,33.7)],r=[at(b,top),at(a,top),at(c,33.7)];k.tri(...g,[[0,0],[19,0],[9,3]]);k.tri(...r,[[0,0],[19,0],[9,3]]);loose(TRIM,PLAIN,()=>{k.beam(at(a,top+.1),at(c,33.85),.7,.3);k.beam(at(c,33.85),at(b,top+.1),.7,.3)})}
    k.using({ink:STONE},()=>{k.solid(pos([[-7,39],[-1,38.4],[-3,48.8],[-7.9,49.6]]),-11,20,{openings:[[[-5.4,49.3],-7.6,'pointed',2.6,4,1,'door'],[[-5.6,49.3],8,'rect',.9,1.6,.4,'pane'],[[-5.6,49.3],13,'rect',.9,1.6,.4,'pane']],top:['#c9bea8',PAVING]});k.solid(round(-7.8,49.6,1.4,8),18,33.5)});t.spire(-7.8,49.6,1.6,33.5,36)
  })
}

function laurent(k,m,o,t){
  const {loose,block}=m,{blind,mass,slit,stuck,pointed,spire}=t
  k.using(story(['Saint Laurence Tower','Sankt-Laurentius-Turm'],['The southern tower, added under Innocent VI. Tall arches rise between its buttresses from the lane almost to the merlons.','Der südliche Turm, unter Innozenz VI. angefügt. Hohe Bögen steigen zwischen seinen Strebepfeilern von der Gasse fast bis zu den Zinnen auf.']),()=>{
    const R=[[-30.4,62.4],[-32.6,77.2],[-12.6,81.2],[-10,65.8]],arc=(c,w)=>[c,w,-12,30,2.6]
    const fs=mass(R,-12,37,[{d:1.2,arcs:[[5,2.1,2,30,2.6],[10.8,2.1,2,30,2.6]],battle:true},{d:1.4,arcs:[arc(6.6,2.4),arc(13.8,2.4)],open:f=>[...pointed(f,6.6,6,1,2.6,{n:1}),...pointed(f,13.8,6,1,2.6,{n:1})],battle:true},{d:1.4,arcs:[arc(4.6,2.2),arc(11,2.2)],open:f=>[4.6,11].flatMap(c=>[...pointed(f,c,20,1.5,6,{n:2}),...pointed(f,c,2,1.1,3,{n:1})]),battle:true},{battle:true}],{top:['#b7afa2',PAVING]})
    k.using({ink:STONE},()=>{for(const [f,us] of [[fs[1],[1.2,10.2,19.2]],[fs[2],[1.1,7.8,14.4]]])for(const u of us)for(const [y0,y1,w] of [[-12,6,1.5],[6,22,.95]])m.buttress(f,u,2,y0,y1,{out:w,low:w+.1,cap:1.6})})
    // Closets that hang between the buttresses
    k.using({ink:TRIM},()=>{for(const u of [6.6,13.8]){block(fs[1],u-1.5,u+1.5,8.8,11.6,.5,-1.5);loose('#a99d86',PLAIN,()=>{const f=fs[1].part(u-1.6,u+1.6);block(f,0,3.2,11.6,11.9,.7,-1.5)})}});for(const u of [3.4,17])for(const y of [4,16,26])slit(fs[1],u,y)
    for(const [x,z] of [[-30.2,63],[-10.4,66.2]]){k.using({ink:STONE},()=>k.solid(round(x,z,1.3,8),30,40));spire(x,z,1.45,40,42.4)}
  })
}

function papes(k,m,o,t){
  const {loose,block}=m,{mass,crown,battle,slit,cross,pointed,string,roof,up}=t
  k.using(story(['Popes’ Tower','Papstturm'],['The heart of the palace under Benedict XII, with the rooms of the pope himself. It rises over the rest like a keep.','Das Herz des Palastes unter Benedikt XII., mit den Räumen des Papstes selbst. Er überragt alles wie ein Donjon.']),()=>{
    const R=[[1.6,21.8],[-1,38.6],[16.8,42.4],[20.6,24.6]],U=[[4.4,24.6],[2.2,37.2],[14.6,39.8],[17.6,26.8]]
    mass(R,-11,31.8,[{d:1,arcs:[[4.4,1.8,0,25.4,2.6],[12.2,1.8,0,25.4,2.6]],open:f=>[...cross(f,4.4,18.6,1.2,2),...cross(f,12.2,14,.8,1.3),[f.at(12.2),1,'pointed',1.4,2.6,.6,'door']],battle:true},{open:f=>cross(f,14,24,1.2,1.8),battle:true},{d:1,arcs:[[5,2.1,-12,25.6,2.6],[13,2.1,-12,25.6,2.6]],open:f=>[5,13].flatMap((c,i)=>[...pointed(f,c,21-i,1.2,2.6,{n:1}),...cross(f,c,11.6,1.6,3),...cross(f,c,4,1,1.6)]),battle:true},{battle:true}],{top:['#c9bea8',PAVING]})
    k.using({ink:STONE},()=>mass(U,31.7,37.6,[0,1,2,3].map(()=>({d:.5,arcs:[[2.7,1.25,32,34.6,1.6],[6.4,1.25,32,34.6,1.6],[10.1,1.25,32,34.6,1.6]],open:f=>[2.7,6.4,10.1].flatMap(c=>pointed(f,c,32.6,.8,1.7,{n:1})),battle:{wide:1.3,gap:.8,breast:.5,high:1.1,slits:false}}))))
    const c=[9.7,32.1];o.hip(t.inset(U,[.8,.8,.8,.8]),c,c,38,41.6,{ink:LEAD,kind:SLATE,ridge:'#93a3b6',over:0})
  })
  k.using(story(['Wardrobe Tower','Garderobenturm'],['Clement VI had this tower built against the Popes’ Tower.','Clemens VI. ließ diesen Turm an den Papstturm anbauen.']),()=>{
    const R=[[-1.2,38],[-3.2,49.2],[7.6,50],[9.8,40.6]];mass(R,-11,29.4,[{open:f=>[4,13,20].flatMap(y=>cross(f,6,y,1,1.6)),battle:true},{open:f=>[...pointed(f,5.4,20.4,1.5,4.4,{n:2}),...cross(f,5,13.6,1.5,2.2),...cross(f,5,8.6,1.1,1.6),...cross(f,5,2,1.2,1.8)],on:f=>{string(f,11.4,{h:.4,out:.35});string(f,18.8,{h:.25})},battle:true},{open:f=>[4,12,19].flatMap(y=>cross(f,5,y,1.4,2)),battle:true},{}],{top:['#c9bea8',PAVING]})
  })
  k.using(story(['Papal apartments','Papstgemächer'],['The wing between the great hall and the Popes’ Tower.','Der Flügel zwischen dem großen Saal und dem Papstturm.']),()=>{
    const R=[[13,-4],[1.8,21.8],[19.6,24],[25.4,3]];mass(R,-11,22,[{open:f=>[[f.at(8),1.4,'pointed',1.6,3,.6,'door'],...cross(f,18,12,1.2,1.8)]},{},{open:f=>[4,9,14.4].flatMap(c=>[...cross(f,c,15.4,1.4,2.2),...cross(f,c,8.4,1.4,2.2),...cross(f,c,1,1.2,2)])},{}]);roof([R[0],R[1],R[2],R[3]],mix(R[0],R[3],.5),mix(R[1],R[2],.5),22,24.4,{gables:[1,1],over:.25})
    k.using({ink:OLD},()=>k.solid(pos([[21,9],[24.8,11.6],[22.6,20.6],[18,19.4]]),-11,12.8,{openings:[[[23.7,16],5,'rect',1.2,1.9,.4,'pane'],[[23.7,16],0,'rect',1.2,1.9,.4,'pane']]}));up(TILE,TILES,at([25.1,11.4],12.7),at([22.8,20.9],12.7),at([18,19.6],14.6),at([20.8,9],14.6))
  })
}

/** The palace of Benedict XII around the cloister: west, south and north wings. */
function old(k,m,o,t){
  const {loose,block}=m,{mass,battle,slit,cross,pointed,stuck,string,spouts,roof,up,spot,crown}=t
  k.using(story(['Wing of the Household','Flügel der Hausgenossen'],['Part of the Old Palace, which the architect Pierre Poisson built for Benedict XII from 1335: a plain, strong block around a cloister.','Teil des Alten Palastes, den der Baumeister Pierre Poisson ab 1335 für Benedikt XII. errichtete: ein strenger, fester Bau um einen Kreuzgang.']),()=>{
    const R=[[-22.6,-51.6],[-25.3,-14.5],[-23.6,-15.4],[-10,-21],[-9.4,-25],[-6.8,-51.4]],L=37.2,c=i=>2.9+i*5.25
    const fs=mass(R,-3,28.8,[{d:1.15,arcs:Array.from({length:7},(_,i)=>[c(i),1.75,-5,21.6,3.3]),open:f=>{const q=[];for(let i=0;i<4;i++){const y=21.2;for(const s of [-.5,.5])q.push([f.at(c(i)+s),y,'round',.6,1.6,.4,'pane'])}
      for(const [i,y,w,h] of [[0,14.4,1.4,2.2],[2,14.8,1.5,2.4],[4,15.4,.7,1.4],[5,16.2,.7,1.2],[6,17,1.4,2.2]])q.push(...cross(f,c(i),y,w,h));for(const [i,y] of [[0,9.6],[1,9.4],[2,9],[3,9.2]])q.push([f.at(c(i)),y,'round',.9,1.7,.5,'pane']);for(const [i,y] of [[3,15],[4,9.6],[5,9.8]])q.push([f.at(c(i)),y,'slit',.2,1.3,.4]);return q},on:f=>{spouts(f,[3,13.4,23.8,34],26.6)},battle:{wide:1.7,gap:.85,high:1.35}},{},{},{},{d:.7,arcs:[0,1,2,3].map(i=>[4+i*5.9,2.1,20,24,2.8]),open:f=>[0,1,2,3].map(i=>[f.at(4+i*5.9),20.6,'round',.9,1.9,.5,'pane']),battle:true},{}])
    k.using({ink:WORN},()=>{for(let i=0;i<8;i++){const u=.3+i*5.25;if(u<36.6)m.buttress(fs[0],Math.max(.6,Math.min(36.4,u)),1.5,-3,8.6,{out:.12,low:1.1,cap:.1})}})
    roof([[-21.4,-51.4],[-23.6,-21],[-10,-21],[-7.6,-51.4]],[-14.2,-51.4],[-16.6,-21],29,30.7);loose('#7d6a5a',PLAIN,()=>{for(const [x,z] of [[-10.6,-45.4],[-11.8,-30.6]])k.box({x,z,ux:0,uz:-1,turn:0},3.2,2.9,28.6,30.35)})
    // The bell gable
    const g=face([-8.6,-28.6],[-9,-24.6]);k.using({ink:STONE},()=>{const f=face([-12.4,-25],[-8.8,-24.6]),q=f.part(0,3.6,1.2);k.plate(q.frame(1.8,-1.3),[[-1.8,24],[1.8,24],[1.8,35.4],[0,37.6],[-1.8,35.4]],[[[-.8,31],[.8,31],[.8,34],[.5,34.8],[0,35.2],[-.5,34.8],[-.8,34]]],2.4)});loose('#5b4d3a',PLAIN,()=>k.cone(-10.7,-25.1,.55,.2,32.2,33.6,10));void g
  })
  k.using(story(['Conclave Wing','Konklaveflügel'],['The south wing of the Old Palace, also called the wing of the guests. Its outer wall with tall arches looks into the great court.','Der Südflügel des Alten Palastes, auch Flügel der Gäste genannt. Seine Außenwand mit hohen Bögen blickt in den Ehrenhof.']),()=>{
    const R=[[-23,-25.6],[-25,-14.4],[13.4,-4],[20.8,-17.6]],L=39.8;mass(R,-3,27.6,[{},{d:1.05,arcs:[0,1,2,3,4].map(i=>[9+i*6.3,2.2,-3,20.4,3.4]),open:f=>[0,1,2,3,4].flatMap(i=>[...cross(f,9+i*6.3,13.4,1.5,2.5),...i===2?pointed(f,9+i*6.3+1.2,18,.7,1.8,{n:1}):[],...i%2?cross(f,9+i*6.3,6.4,1.3,2.1):[]]),on:f=>spouts(f,[6,12.2,18.4,24.8],25.4),battle:{wide:1.7,gap:.85}},{},{d:.7,arcs:[0,1,2,3].map(i=>[5+i*7.2,2.4,20,23.6,2.9]),open:f=>[0,1,2,3].map(i=>[f.at(5+i*7.2),20.6,'round',.9,1.9,.5,'pane']),battle:true}])
    roof([[-23.8,-15.6],[14.4,-5],[19.6,-16.6],[-22.4,-24.6]],[-23.2,-20],[20,-9],27.9,30.4)
  })
  k.using(story(['Chapel of Benedict XII','Kapelle Benedikts XII.'],['The north wing of the Old Palace is its chapel. Towards the cathedral its wall is held by buttresses joined by arches.','Der Nordflügel des Alten Palastes ist seine Kapelle. Zur Kathedrale hin tragen Strebepfeiler, durch Bögen verbunden, seine Mauer.']),()=>{
    const R=[[-5.4,-65.6],[-5.6,-51.4],[41,-52.4],[41,-66.8]],n=8,fs=mass(R,3,28.2,[{},{on:f=>{}},{},{d:1.7,arcs:Array.from({length:n},(_,i)=>[3+i*5.8,2.1,0,22.4,3]),open:f=>Array.from({length:n},(_,i)=>pointed(f,3+i*5.8,14.6,1.3,5.6,{n:1})).flat(),battle:{wide:1.7,gap:.85}}])
    // Merlons over open holes for stones above the cloister
    const f=fs[1].part(0,46,.8);k.using({ink:STONE},()=>{loose(STONE,PLAIN,()=>{for(let i=0;i<=30;i++)block(f,i*1.5,i*1.5+.5,24.6,27.2,.02,-.9,-.65);for(let i=0;i<30;i++)m.arch(f.part(0,46,-.1),i*1.5+1,26.2,26.5,.5,.24,.1,5)});k.box(f.frame(23,-.45),46,.9,27.1,28.4);battle(f,28.3,{wide:1.7,gap:.85})});loose('#5a5145',DARK,()=>k.quad(spot(fs[1],0,.03,25.2),spot(fs[1],46,.03,25.2),spot(fs[1],46,.03,27.1),spot(fs[1],0,.03,27.1)))
    roof([[-5.4,-52.6],[40.6,-53.4],[40.6,-65.8],[-5.2,-64.6]],[-5.3,-58.6],[40.6,-59.6],28.5,30.6,{ink:'#d5c5ab'})
  })
}

function cloister(k,m,o,t){
  const {loose,block}=m,{blind,cross,up,stuck}=t
  k.using(story(['Cloister','Kreuzgang'],['The court of the Old Palace, with galleries on two floors around a lawn.','Der Hof des Alten Palastes mit zweigeschossigen Galerien um einen Rasen.']),()=>{
    const O=[[-7.4,-52],[41,-53],[21,-17.8],[-10,-24.8]],C=CLOISTER,fs=facesOf(C)// They look into the court: north, east, south, west
    const yard=fs.flatMap((f,s)=>{const n=[5,4,4,3][s];return row(f.long/n/2,f.long*(1-1/n/2),n).flatMap(u=>{loose(TRIM,PLAIN,()=>{for(const q of [-.48,.48])m.arch(f,u+q,13.9,15.2,.36,.12,.06,5)});return [-.48,.48].map(q=>[f.at(u+q),13.9,'round',.66,1.6,.5,'dark'])})})
    k.using({ink:STONE},()=>{k.solid(pos(O),12.2,17.2,{holes:[C],yard,under:true});fs.forEach((f,s)=>{if(!s)return;const n=[0,4,4,3][s],e=f.long/n;blind(f,5.6,12.25,Array.from({length:n},(_,i)=>[(i+.5)*e,e*.37,3,8.4,e*.37*1.12]),.9)})})
    k.using({ink:OLD},()=>k.solid(pos([C[0],C[1],[30.5,-46.4],[-3,-46.6]]),4,12.3,{openings:[[[4,-45.4],6.8,'rect',1.1,2.2,.5,'dark'],[[12,-45.3],8.2,'round',1.2,2.4,.5,'pane'],[[20,-45.2],7.4,'round',2.2,3.2,.5,'dark']]}))
    fs.forEach((f,i)=>{const j=(i+1)%4,q=grow(C,-.45);up(TILE,TILES,at(q[i],17.1),at(q[j],17.1),at(O[j],20),at(O[i],20));loose(TRIM,PLAIN,()=>{block(f,0,f.long,16.9,17.15,.35);block(f,0,f.long,12.7,12.95,.16)})})
    k.using({ink:PAVE,kind:PAVING},()=>k.lid(pos(O),6.05));k.using({ink:'#7f9a55',kind:EARTH},()=>k.lid(pos(grow(C,-1.2)),6.75))
  })
  k.using({ink:PAVE,kind:PAVING},()=>k.lid(pos(COURT),.36))
  // Steps and old walls in the north-east corner of the great court, from the palace of John XXII
  k.using({ink:WORN,kind:ASHLAR},()=>{const f=face([-12,-7],[4,-2]);k.solid(pos([[-12,-6.4],[8,-1],[7.4,.4],[-12.4,-4.8]]),0,1.6);k.solid(pos([[4,2],[6,2.6],[-1,18],[-2.6,17.4]]),0,1.1);void f});void cross;void stuck
}

function campane(k,m,o,t){
  const {mass,crown,slit,cross,roof}=t
  k.using(story(['Campane Tower','Campane-Turm'],['The north-western tower of the Old Palace, beside the cathedral. Its crown on long corbels is the mark of the palace from afar.','Der nordwestliche Turm des Alten Palastes neben der Kathedrale. Seine Krone auf langen Kragsteinen ist das Kennzeichen des Palastes aus der Ferne.']),()=>{
    const R=[[-20.7,-64.3],[-22.4,-51.6],[-6,-51.2],[-5.5,-63.2]];mass(R,-1,46.6,[
      {open:f=>[...cross(f,4,40.6,.6,1),...cross(f,7,31,1.1,2),...cross(f,3.4,30.4,.6,1),...cross(f,6,22.6,.9,1.8),...cross(f,7.6,15.4,1.4,2.4),...cross(f,3.6,15,.5,1.3,{panes:0}),...cross(f,7.8,10.6,.6,1.4)]},
      {open:f=>cross(f,8.4,37.4,1.4,2.2)},{open:f=>cross(f,6,38,1.1,1.8)},{open:f=>[...cross(f,7,37,1.1,1.8),...cross(f,9,24,.9,1.6),...cross(f,6,17,.9,1.6)]}])
    crown(R,46.6,{out:.95,high:2.7,tall:1.5,breast:1.1});const q=t.inset(R,[-.2,-.2,-.2,-.2]);roof([q[1],q[2],q[3],q[0]],mix(q[0],q[1],.5),mix(q[2],q[3],.5),47.6,50.2,{over:0});k.using({ink:STONE},()=>{for(const [a,b,c] of [[q[0],q[1],1],[q[2],q[3],1]]){const g=mix(a,b,.5);k.tri(at(a,47.4),at(b,47.4),at(g,50.1),[[0,0],[14,0],[7,2]]);k.solid(q,46.8,47.55)}});void slit
  })
}

function trouillas(k,m,o,t){
  const {loose}=m,{mass,crown,slit,cross,pointed,battle,spire}=t
  k.using(story(['Trouillas Tower','Trouillas-Turm'],['The largest tower of the palace, at its north-eastern corner. Benedict XII began it, Clement VI finished it.','Der mächtigste Turm des Palastes an der Nordostecke. Benedikt XII. begann ihn, Clemens VI. vollendete ihn.']),()=>{
    const R=[[52.4,-73.4],[47.8,-57.4],[64,-52],[70.2,-69.8]];mass(R,-14,41.6,[{open:f=>[...cross(f,7,34,1,1.7),...cross(f,10,27,1,1.7)]},{open:f=>[...cross(f,8,35,1.1,1.8)]},{d:1,arcs:[[5,2,-14,30,2.6],[13.6,2,-14,30,2.6]],open:f=>[5,13.6].flatMap((c,i)=>[...cross(f,c,22+i*2,1,1.7),...cross(f,c,10,1,1.7),...cross(f,c,0,.8,1.5)]),on:f=>slit(f,9.3,33)},{open:f=>[...cross(f,8,30,1.1,1.8),...cross(f,12,20,.9,1.6)]}])
    crown(R,41.6,{out:.85,high:1.9,tall:1.3});k.using({ink:STONE},()=>k.solid(pos([[52.4,-66],[55.8,-65],[54.6,-61.4],[51.2,-62.6]]),41.8,44.8))
  })
  k.using(story(['Kitchen Tower','Küchenturm'],['Clement VI had a new kitchen tower built. An eight-sided pyramid of stone rises above it.','Clemens VI. ließ einen neuen Küchenturm bauen. Darüber erhebt sich eine achtseitige Pyramide aus Stein.']),()=>{
    mass([[54,-53.6],[53,-45.6],[61.4,-43],[64.6,-51]],-12,28.4,[{},{battle:true},{open:f=>[...cross(f,4,20,1,1.7),...cross(f,4,8,1,1.7)],battle:true},{}],{top:['#c9bea8',PAVING]});mass([[53,-46],[50.2,-38.2],[57.6,-34],[61.6,-43]],-12,21.6,[{},{open:f=>[...cross(f,4,12,1.2,1.9),...cross(f,4,2,1.2,1.9)]},{d:.8,arcs:[[4.6,1.8,-14,14,2.2]],open:f=>[...cross(f,4.6,10,1.2,1.9),...cross(f,4.6,2,1.2,1.9)]},{}],{top:['#c9bea8',PAVING]})
    const [x,z]=[56,-40.8];k.using({ink:'#d6cab0',kind:ASHLAR},()=>{k.solid(round(x,z,3.9,8,22.5),21.5,23);k.using({loose:'roof'},()=>{const q=(r,y)=>round(x,z,r,8,22.5).map(a=>at(a,y)),A=q(3.8,23),B=q(.7,32);for(let i=0;i<8;i++){const j=(i+1)%8;k.quad(A[i],A[j],B[j],B[i])}k.solid(round(x,z,.7,8,22.5),31.9,33.4)})});spire(x,z,.9,33.4,34.8)
  })
}

/** The long wing with Consistory below and Great Tinel above, and Saint John's Tower, towards the gardens. */
function east(k,m,o,t){
  const {mass,cross,pointed,roof,spouts}=t
  k.using(story(['Consistory Wing','Konsistoriumsflügel'],['The long wing of the Old Palace along the gardens. The Consistory, a hall for audiences, lies below and the Great Tinel, the hall for feasts, above.','Der lange Flügel des Alten Palastes an den Gärten. Unten liegt das Konsistorium, ein Saal für Audienzen, darüber der Große Tinel, der Saal für Festmähler.']),()=>{
    const R=[[41.6,-57],[13,-4],[25.2,3],[52.8,-46.4],[53.4,-54.4]];mass(R,-11,27.4,[{d:.7,arcs:[0,1,2,3].map(i=>[7+i*7.4,2.5,20,23.4,2.9]),open:f=>[0,1,2,3].map(i=>[f.at(7+i*7.4),20.6,'round',.9,1.9,.5,'pane']),battle:{b:44}},{},{d:1.1,arcs:Array.from({length:9},(_,i)=>[3.6+i*6.3,2,-13,20.6,3]).filter(a=>a[0]<14||a[0]>25),open:f=>Array.from({length:9},(_,i)=>3.6+i*6.3).filter(u=>u<14||u>25).flatMap((u,i)=>[...cross(f,u,15,1.5,2.5),...cross(f,u,7.4,1.5,2.4),...i%2?pointed(f,u,-1.4,1.3,3,{n:1}):[]]),on:f=>spouts(f,[7,34,46],25.6),battle:true},{},{}])
    const a=[42.6,-55.8],b=[14.4,-3.6],c=[24.4,2],d=[52,-47];roof([a,b,c,d],mix(d,a,.5),mix(b,c,.5),27.8,31,{over:0})
    k.using({ink:STONE},()=>{const g=(p,q)=>{const e=mix(p,q,.5);for(const [s,u] of [[p,q],[q,p]])k.tri(at(s,27.3),at(u,27.3),at(e,30.95),[[0,0],[12,0],[6,3]])};g(b,c);g(a,d)})
  })
  k.using(story(['Saint John’s Tower','Sankt-Johannes-Turm'],['Two chapels lie one above the other: Saint John, and Saint Martial over it. Matteo Giovannetti painted both for Clement VI between 1344 and 1348.','Zwei Kapellen liegen übereinander: Sankt Johannes und darüber Sankt Martialis. Matteo Giovannetti malte beide zwischen 1344 und 1348 für Clemens VI. aus.']),()=>{
    const R=[[36,-16.4],[31.2,-8.4],[38.6,-3.8],[43.4,-11.4]];mass(R,-11,30.4,[{},{d:.7,arcs:[[4.4,1.9,18,25.4,2.2]],open:f=>[...pointed(f,4.4,19.4,1.1,3.4,{n:1}),...pointed(f,4.4,9,1.1,3.6,{n:1})].slice(0,1),battle:{wide:1.1,gap:.6}},{d:.7,arcs:[[4.5,1.9,14,25.4,2.2]],open:f=>[...cross(f,4.5,23,1.1,1.7),...pointed(f,4.5,15.4,1.1,3.6,{n:1})],battle:{wide:1.1,gap:.6}},{d:.7,arcs:[[4.6,1.9,14,25.4,2.2]],open:f=>pointed(f,4.6,18,1.1,3.6,{n:1}),battle:{wide:1.1,gap:.6}}],{top:['#c9bea8',PAVING]})
  })
}

function gardens(k,m,o,t,ground,p){
  const {loose,block}=m,{battle,roof}=t
  const wall=(pts,top,foot,th=1,own)=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]);k.solid(pos([f.at(-.2),f.at(f.long+.2),f.at(f.long+.2,-th),f.at(-.2,-th)]),foot,top);if(own)own(f)}}
  k.using(story(['Gardens and orchard','Gärten und Obstgarten'],['Benedict XII laid out gardens at the foot of the palace, Urban V added his own below.','Benedikt XII. legte am Fuß des Palastes Gärten an, Urban V. fügte darunter seinen eigenen hinzu.']),()=>{
    k.using({ink:OLD},()=>{
      // The strong wall to the south with holes for stones under its walk
      wall([[8,49],[21,48.4],[40.6,45.4],[45,33]],1.6,-14,2.4,f=>{loose(OLD,PLAIN,()=>{const n=Math.round(f.long/1.6);for(let i=0;i<=n;i++)block(f,i*f.long/n-.2,i*f.long/n+.2,-.4,1.7,.7,-.1,.1)});k.solid(pos([f.at(0,.75),f.at(f.long,.75),f.at(f.long,-.2),f.at(0,-.2)]),1.6,3)})
      wall([[45,33],[61,-6],[67.6,-30],[62,-42]],-4.6,-14,.8);wall([[60,-7],[76,-1],[62,36],[46,34]],-9,-15,.6)
      k.solid(pos([[34.6,29.4],[41.4,27.8],[43.6,33.6],[41,41.6],[38.4,41.2],[38.2,36.4],[35,36.4]]),-9,1.8)
    })
    up(k,o,[[34.2,29],[41.6,27.4],[43.6,33.4],[34.8,36.8]],1.8,3)
    // Beds with herbs
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const f=face([41-j*4.6+i*3.4,2+j*7],[44-j*4.6+i*3.4,3.2+j*7]);k.using({ink:['#7f8f4d','#92854f','#6f8a4a'][(i+j)%3],kind:LEAVES,loose:true},()=>{const y=ground(...f.at(1.2,-2.3));k.solid(pos([f.at(0),f.at(2.4),f.at(2.4,-4.6),f.at(0,-4.6)]),y-1,y+.35)})}
  });void roof;void battle
}
const up=(k,o,[a,b,c,d],y,h)=>k.using({ink:TILE,kind:TILES},()=>{o.up(at(a,y),at(b,y),at(c,h),at(d,h))})

function cathedral(k,m,o,t){
  const {loose,block}=m,{mass,pointed,cross,string,roof,up:sheet,spot,slit}=t,BELL='#e2d8c0'
  k.using(story(['Notre-Dame des Doms','Notre-Dame des Doms'],['The cathedral beside the palace was built in the 12th century and changed in the 15th and 17th. The Virgin on its bell tower, of gilded lead and about 4.5 tonnes in weight, was put up in 1859.','Die Kathedrale neben dem Palast entstand im 12. Jahrhundert und wurde im 15. und 17. verändert. Die Maria auf dem Glockenturm, aus vergoldetem Blei und etwa 4,5 Tonnen schwer, wurde 1859 aufgestellt.']),()=>{
    k.using({ink:BELL},()=>{
      // Foot of the tower and porch
      mass([[-22.6,-99],[-22.2,-81.6],[-10.4,-81.6],[-10.6,-99]],5,26,[{on:f=>{for(const u of [1,5,12.6,16.4])m.buttress(f,u,1.5,5,20,{out:1.2,low:1.6,cap:1.4});loose(VOID,DARK,()=>k.polygon(Array.from({length:12},(_,i)=>spot(f,8.7+Math.cos(i/12*6.2832)*.8,.03,22.6+Math.sin(i/12*6.2832)*.8))))}},{open:f=>[...cross(f,6,14,1,1.8)]},{},{}],{ink:BELL})
      const P=[[-29,-95],[-28.8,-85],[-22,-84.8],[-22.2,-94.8]];mass(P,5,18.4,[{open:f=>[[f.at(5),10.6,'round',4.4,6.4,3,'dark']],on:f=>{loose(TRIM,PLAIN,()=>m.arch(f,5,10.6,14.8,2.3,.4,.2,12));for(const u of [1.1,8.9])loose(TRIM,PLAIN,()=>k.column(...f.at(u,.25),.45,10.4,18,{n:10}));string(f,18,{h:.5,out:.4});m.gable(f,18.4,21.6,{thick:.6,openings:[[5,19,'ring',1,1]]})}},{open:f=>[[f.at(3.4),10.6,'round',2,3.8,.8,'dark']]},{},{}],{ink:BELL});roof([[-28.6,-95.2],[-28.6,-84.8],[-22,-84.6],[-22,-95]].map((_,i,a)=>[a[3],a[0],a[1],a[2]][i]),[-22,-89.8],[-28.6,-90],18.6,21.4,{ink:SLATES,kind:SLATE,gables:[1,1],over:.2})
      // The square tower: three storeys of arches
      const T=[[-21.4,-95.6],[-21,-85.8],[-11.2,-86],[-11.4,-95.8]],f4=[0,1,2,3].map(()=>({open:f=>[26.8,33,39].flatMap((y,s)=>[2.9,6.9].flatMap(u=>s?[[f.at(u),y,'round',1.25,3.6,.7,'dark']]:[[f.at(u),y+.6,'rect',.5,1.2,.4,'dark']])),on:f=>{for(const y of [31.4,37.6,44.6])string(f,y,{h:.5,out:.35});loose(TRIM,PLAIN,()=>{for(const u of [.5,4.9,9.3])block(f,u-.45,u+.45,26,45,.2);for(const y of [33,39])for(const u of [2.9,6.9])m.arch(f,u,y,y+2.97,.72,.18,.1,7)})}}))
      mass(T,25,45.2,f4,{ink:BELL});const c=[-16.3,-90.8]
      k.using({ink:'#a9a08d',kind:SLATE,loose:'roof'},()=>{const q=(r,y)=>[45,135,225,315].map(a=>[c[0]+Math.sin(a/57.2958)*r,y,c[1]-Math.cos(a/57.2958)*r]);for(const [r0,r1,y0,y1] of [[7.4,4.6,45.1,48],[4.6,2.9,48,50.2]]){const a=q(r0,y0),b=q(r1,y1);for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(a[j],a[i],b[i],b[j])}}})
      k.solid(round(...c,2.5,8,22.5),49.8,51);k.solid(round(...c,1.75,8,22.5),50.9,56);k.solid(round(...c,2.2,8,22.5),55.8,56.5);loose(TRIM,PLAIN,()=>{for(const [x,z] of round(...c,2.05,8,22.5))k.column(x,z,.2,51,55.9,{n:6})});loose(VOID,DARK,()=>{for(const f of facesOf(round(...c,1.78,8,22.5)))k.polygon([[-.35,0],[.35,0],[.35,2.4],[0,2.9],[-.35,2.4]].map(([a,b])=>spot(f,f.long/2+a,.03,52+b)))});k.using({kind:PLAIN},()=>k.cone(...c,1.9,1,56.5,58,12))
      m.figure(c[0],58,c[1],6.4,{ink:GOLD,turn:270,n:12});loose(GOLD,PLAIN,()=>{k.cone(...c,1.25,.75,58,60.4,12);k.cone(c[0]-.2,c[1],.55,.42,63.9,64.7,8);k.cone(c[0]-.7,c[1]+.6,.35,.2,61.4,62.9,7)})
    })
    const W={ink:'#d9cfb8'},grey={ink:SLATES,kind:SLATE},nave=[[-11,-97.6],[-10.6,-83.8],[12,-85],[12,-98.8]]
    mass(nave,5,26.8,[{},{open:f=>[4,9.6,15,20].map(u=>[f.at(u),20.6,'round',1,2.6,.6,'pane']),on:f=>{for(const u of [1,7,12.4,18])m.buttress(f,u,1.3,5,22,{out:1.6,cap:1.6})}},{},{open:f=>[4,9.6,15,20].map(u=>[f.at(u),22.6,'round',1,2.4,.6,'pane'])}],W);roof([nave[1],nave[2],nave[3],nave[0]],mix(nave[0],nave[1],.5),mix(nave[2],nave[3],.5),26.8,30.2,{...grey,over:.3,ridge:SLATES});
    const apse=[[12,-100.6],[12,-86],[22,-87],[32,-90],[34,-95],[31.4,-100],[27,-102.4],[20,-102.6]];mass(apse,5,26.6,apse.map((_,i)=>[2,3,4,5].includes(i)?{open:f=>[[f.at(f.long/2),18,'round',1.2,4,.6,'pane']]}:{}),W);k.using(grey,()=>{for(let i=0;i<8;i++)o.up(at(apse[i],26.6),at(apse[(i+1)%8],26.6),at([22,-94.6],29.6))})
    k.using({ink:BELL},()=>{const q=round(15.8,-94.2,4.3,8,22.5);k.solid(q,26,34.4,{openings:facesOf(q).map(f=>[f.at(f.long/2),29.8,'round',.9,3,.5,'dark'])});loose(TRIM,PLAIN,()=>{k.solid(round(15.8,-94.2,4.7,8,22.5),34.1,34.6);for(const [x,z] of q)k.column(x,z,.24,29.4,34.2,{n:6})})});k.using({ink:'#7f8890',kind:SLATE,loose:'roof'},()=>k.cone(15.8,-94.2,4.8,0,34.6,38,8));loose(TRIM,PLAIN,()=>k.cone(15.8,-94.2,.25,.05,37.8,39.4,6))
    // Chapels at the sides
    mass([[-8,-109],[-8.6,-100],[18.6,-101.4],[18,-111]],5,21.4,[{open:f=>pointed(f,4.6,13,1.6,5,{n:2})},{},{},{open:f=>[4,10.4,17,23].flatMap(u=>pointed(f,u,13,1.7,5.4,{n:2})),on:f=>{for(const u of [.8,7.2,13.7,20,26])m.buttress(f,u,1.2,5,18,{out:1.4,cap:1.4})}}],W);sheet(SLATES,SLATE,at([-8.4,-109.4],21.3),at([18.2,-111.4],21.3),at([18.6,-101],24.6),at([-8.6,-99.6],24.6))
    mass([[19,-112],[19.6,-103],[37,-103.4],[37,-113]],5,20,[{},{},{open:f=>cross(f,4,14,1.2,2)},{open:f=>[4,9,14].flatMap(u=>cross(f,u,13,1.2,2.2))}],W);roof([[19.6,-103],[37,-103.4],[37,-113],[19,-112]],[22.3,-107.5],[34,-108],20,22.4,{gables:[0,0],over:.3})
    mass([[12.4,-86.4],[13,-71.8],[30.4,-71.6],[30.2,-88]],5,20.6,[{open:f=>[4,10].flatMap(u=>cross(f,u,14,1.1,2))},{open:f=>[4,9,14].flatMap(u=>[...cross(f,u,15,1.2,2.2),...cross(f,u,10,1.2,2)])},{open:f=>[4,10].flatMap(u=>cross(f,u,13,1.2,2))},{}],W);roof([[12.4,-86.4],[13,-71.8],[30.4,-71.6],[30.2,-88]].map((_,i,a)=>a[i]),[21.4,-85],[21.6,-74],20.6,23.8,{gables:[0,0],over:.3})
    mass([[-10.6,-84.6],[-10.4,-79.6],[1,-79],[1,-85]],5,20.6,[{},{open:f=>[3,8].flatMap(u=>cross(f,u,14,1,1.8))},{},{}],W);sheet(SLATES,SLATE,at([-10.6,-79.2],20.5),at([1,-78.6],20.5),at([1,-84.8],23.6),at([-10.6,-84.4],23.6))
    k.using(W,()=>{const q=round(5.2,-79.6,4.6,16);k.solid(q,5,22,{openings:[150,200].map(b=>[b,15,'round',1.1,3,.5,'pane'])})});loose(TRIM,PLAIN,()=>k.cone(5.2,-79.6,4.9,4.9,21.8,22.2,20));k.using({ink:'#9aa0a3',kind:SLATE,loose:'roof'},()=>{for(let i=0;i<5;i++)k.cone(5.2,-79.6,4.8*Math.cos(i*.314),i>3?0:4.8*Math.cos((i+1)*.314),22.2+3.4*Math.sin(i*.314),22.2+3.4*Math.sin((i+1)*.314),20,{under:!i})})
    mass([[-18.4,-81.8],[-18,-75.4],[-11.4,-75.4],[-11.6,-81.8]],5,18.6,[{open:f=>cross(f,3.2,12,1,1.6)},{open:f=>cross(f,3.4,12,1,1.6)},{},{}],W);roof([[-18.4,-81.8],[-18,-75.4],[-11.4,-75.4],[-11.6,-81.8]],[-15,-81.6],[-14.8,-77.6],18.6,21,{gables:[1,0],over:.3})
    k.using(W,()=>k.solid(pos([[-22,-103],[-20,-106],[-16.6,-106.6],[-14,-104.6],[-13.4,-99],[-22,-98.8]]),5,20));k.using(grey,()=>{const r=[[-22.3,-103.2],[-20.2,-106.4],[-16.4,-107],[-13.6,-104.8],[-13,-98.8],[-22.4,-98.6]];r.forEach((q,i)=>o.up(at(q,20),at(r[(i+1)%6],20),at([-17.8,-101.6],23)))})
  })
}

/** The terrace of the cathedral with its cross, the walls along the ramps, and the square. */
function square(k,m,o,t,ground,p){
  const {loose,block}=m,{spot}=t
  k.using({ink:STONE},()=>{
    // Terrace: a tall wall that swings
    const W=[[-31.6,-98],[-42,-98.6],[-49,-98.2],[-50.6,-91],[-49,-83.6],[-47.4,-77],[-42,-76],[-36.6,-77.4]];k.solid(pos([...W,[-31,-74],[-24,-74],[-24,-98]]),-2,10.3,{top:[PAVE,PAVING],out:.5});const fs=facesOf(area(W)>0?W:W);fs.slice(0,-1).forEach((f,i)=>{const g=i<W.length-1?face(W[i],W[i+1]):null;if(!g)return;for(const q of [g])loose(TRIM,PLAIN,()=>{block(q,0,q.long,9.6,10.3,.35);k.box(q.frame(q.long/2,-.2),q.long,.45,10.2,11.2)})})
  })
  const line=(pts,h,th=.5,ink=STONE,deep=4)=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),n=Math.max(1,Math.round(f.long/5));for(let j=0;j<n;j++){const a=f.at(f.long*j/n),b=f.at(f.long*(j+1)/n),g=face(a,b),y=[g.at(0,-1.2),g.at(0,1.2),g.at(g.long,1.2),g.at(g.long,-1.2)].map(q=>ground(...q)),h0=Math.max(y[0],y[1])+h,h1=Math.max(y[2],y[3])+h,l=Math.min(...y)-deep,q=(u,s,e)=>spot(g,u,s,e),L=g.long;k.using({ink,kind:ASHLAR},()=>{k.quad(q(0,0,l),q(L,0,l),q(L,0,h1),q(0,0,h0));k.quad(q(L,-th,l),q(0,-th,l),q(0,-th,h0),q(L,-th,h1));k.quad(q(0,0,h0),q(L,0,h1),q(L,-th,h1),q(0,-th,h0))})}
    for(const [u,q] of [[0,pts[i]],[1,pts[i+1]]]){void u;const y=ground(...q);k.using({ink,kind:ASHLAR},()=>k.box(face(pts[i],pts[i+1]).frame(u*f.long,-th/2),th+.25,th+.25,y-deep,y+h+.6))}}}
  line([[-62.6,-150],[-59.4,-118],[-57,-98]],1);line([[-55.6,-80],[-54.6,-60],[-53.4,-31]],1);line([[-44,-64],[-43.6,-48],[-41,-29]],.9);line([[-36.2,-76],[-35,-68],[-31.4,-62],[-31.2,-29]],1)
  // Cross of the Calvary with angels on a round of steps
  loose(TRIM,PLAIN,()=>{const [x,z]=[-42.4,-88];for(let i=0;i<4;i++)k.cone(x,z,5.4-i*.55,5.4-i*.55,10.3+i*.25,10.55+i*.25,24);k.box({x,z,ux:0,uz:-1,turn:0},2,2,11.3,14);k.box({x,z,ux:0,uz:-1,turn:0},2.5,2.5,14,14.3);k.box({x,z,ux:0,uz:-1,turn:0},.35,.35,14.3,19.4);k.box({x,z,ux:0,uz:-1,turn:0},2.6,.35,17.9,18.25)})
  m.figure(-42.7,14.6,-88,3.4,{ink:'#efe9da',turn:270});for(const [x,z] of [[-46.4,-91.4],[-46.4,-84.6],[-38.6,-91.4],[-38.6,-84.6]]){loose(TRIM,PLAIN,()=>k.box({x,z,ux:0,uz:-1,turn:0},.9,.9,10.3,12));m.figure(x,12,z,1.9,{ink:'#e4dcc8',turn:270})}
  // Tall cypress and pine on the slope before the household wing
  p.tree(-37,-40,{h:15,kind:'poplar',ink:'#33502f'})
}

/** Small windows with shutters on the houses of the survey: rows on every wall that stands free. */
function houses(k,ground,data){
  const inside=(b,x,z)=>b.foot.some(r=>within(r,x,z)),near=data.filter(b=>!b.skip).map(b=>{const r=b.foot[0];return [b,Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))]}),shut=['#8d9aa0','#9a8468','#7f8f80','#a9a294','#8a6a5a'],roll=(x,z)=>Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1
  for(const [b] of near){const paint=shut[Math.floor(roll(b.foot[0][0][0],b.foot[0][0][1])*5)];for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue;const r=rings[0],lo=Math.min(...r.map(p=>p[1])),hi=Math.max(...r.map(p=>p[1]));let far=0,A,B;for(const p of r)for(const q of r){const d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d>far){far=d;A=[p[0],p[2]];B=[q[0],q[2]]}}
    if(far<2.4||hi-lo<3||Math.hypot((A[0]+B[0])/2,(A[1]+B[1])/2)>210)continue;let f=face(A,B);const m=f.at(far/2,.3);if(inside(b,...m))f=face(B,A);const n=Math.max(1,Math.floor(far/3.6)),c=f.at(far/2,1),soil=Math.max(lo,ground(...c));
    for(let i=0;i<n;i++)for(let s=0,y=soil+.9;y<hi-1.7;y+=3,s++){
      const u=far*(i+.5)/n,[x,z]=f.at(u,.6);if(near.some(([o,x0,z0,x1,z1])=>o!==b&&x>x0&&x<x1&&z>z0&&z<z1&&o.top>y+1&&inside(o,x,z)))continue
      const w=.42,h=1.35,t=roll(x+s,z),door=!s&&t<.35,q=(a,e,d)=>at(f.at(u+a,d),y+e);k.using({loose:true,ink:door?'#6f5844':'#4b5054',kind:door?WOOD:GLASS},()=>k.quad(q(-w,door?-.9:0,.03),q(w,door?-.9:0,.03),q(w,h,.03),q(-w,h,.03)));if(!door&&t>.45)k.using({loose:true,ink:paint,kind:WOOD},()=>{k.quad(q(-w*2.1,0,.05),q(-w,0,.05),q(-w,h,.05),q(-w*2.1,h,.05));k.quad(q(w,0,.05),q(w*2.1,0,.05),q(w*2.1,h,.05),q(w,h,.05))})
    }}}
}

export const castle=surveyed({
  id:'avignon',name:['Palace of the Popes','Papstpalast'],place:['Avignon, France','Avignon, Frankreich'],spot:[4.80756,43.95075],zero:34,survey:250,office:'fr',fade:[600,1050],woods:[160,.12],park:210,reach:250,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(NOTREES),level:[[COURT,.1],[CLOISTER,6.3]],
  look:{loose:true,wall:['#e2d5b9',6],trim:'#ece2cc',eaves:.24,finial:0,windows:null,chimneys:false,parts:[],paintRoof:(x,y,z)=>{const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return [t>1.1?'#b9775a':t>.2?'#ae8468':t>-.8?'#9f7d67':'#b48f74',TILES]}},
  soil:{uGrass:'#6b7d47',uDry:'#8b8f58',uSoil:'#a3967a',uRock:'#c0b69e',uTree:'#43583a',uPath:'#d0c4ab'},
  home:[[-26,10,-4],262,17,190],mini:{view:[[-14,8,-12],236,28,290],foot:-8},table:[2,-18,112,236],
  sights:[[['Main gate','Haupttor'],[-54,7,6],258,12,50],[['Square front','Front am Platz'],[-50,8,12],240,9,92],[['Cathedral and Campane Tower','Kathedrale und Campane-Turm'],[-20,22,-72],248,9,105],[['Great court','Ehrenhof'],[-32,8,14],62,10,44],[['Cloister','Kreuzgang'],[10,14,-38],150,38,52],[['Garden side','Gartenseite'],[26,12,-14],105,16,135],[['Towers from the south','Türme von Süden'],[-14,10,46],160,20,150],[['From above','Von oben'],[-2,0,-12],200,58,290]],
  more,
  about:['The ground, the outlines and the heights of walls, towers and roofs come from the laser survey of the French mapping agency. The fronts, arches, windows and merlons are drawn by hand after photographs: the front on the square, the great court and the household wing bay by bay, the northern and eastern sides more freely. The windows of the lane to the south and of the cathedral are simplified. When the laser flew over, seats for the festival stood in the great court; here it is shown empty. The inside is not shown.','Gelände, Umrisse und Höhen von Mauern, Türmen und Dächern stammen aus der Laservermessung des französischen Kartenamts. Fronten, Bögen, Fenster und Zinnen sind von Hand nach Fotografien gezeichnet: die Front am Platz, der Ehrenhof und der Flügel der Hausgenossen Joch für Joch, Nord- und Ostseite freier. Die Fenster zur Gasse im Süden und die der Kathedrale sind vereinfacht. Beim Laserflug standen im Ehrenhof Sitzreihen für das Festival; hier ist er leer dargestellt. Das Innere ist nicht zu sehen.'],
  stages:[[2026,['Today','Heute'],['The Old Palace of Benedict XII around its cloister, the New Palace of Clement VI around the great court, and the cathedral beside them.','Der Alte Palast Benedikts XII. um den Kreuzgang, der Neue Palast Clemens’ VI. um den Ehrenhof und daneben die Kathedrale.']]],
  story:[['John XXII turned the bishop’s house beside the cathedral into a residence for the popes. Benedict XII began a new palace in 1335 with the architect Pierre Poisson from the county of Foix: wings around a cloister and a strong tower for his own rooms. Clement VI added the New Palace from 1342 with Jean de Louvres. On average 600 men worked here, in the time of the Hundred Years’ War and the Black Death. In less than twenty years one of the largest Gothic palaces had been built.','Johannes XXII. machte das Bischofshaus neben der Kathedrale zur Residenz der Päpste. Benedikt XII. begann 1335 mit dem Baumeister Pierre Poisson aus der Grafschaft Foix einen neuen Palast: Flügel um einen Kreuzgang und einen starken Turm für seine eigenen Räume. Clemens VI. erweiterte ihn ab 1342 mit Jean de Louvres um den Neuen Palast. Im Durchschnitt arbeiteten hier 600 Männer, zur Zeit des Hundertjährigen Kriegs und der Pest. In weniger als zwanzig Jahren entstand einer der größten gotischen Paläste.'],
    ['Innocent VI added towers, Urban V a garden. After the Great Schism the palace housed the legates of the pope until the Revolution, then soldiers. Since the beginning of the 20th century it has been open to visitors. In July the Avignon Festival plays in the great court, as it has since 1947.','Innozenz VI. fügte Türme hinzu, Urban V. einen Garten. Nach dem Großen Schisma wohnten bis zur Revolution die Legaten des Papstes im Palast, danach Soldaten. Seit dem frühen 20. Jahrhundert ist er für Besucher geöffnet. Im Juli spielt im Ehrenhof das Festival von Avignon, wie seit 1947.']],
  sources:[['Palais des Papes: Le plus grand palais gothique (French)','https://palais-des-papes.com/le-plus-grand-palais-gothique/'],['Palais des Papes: Le parcours de visite (French)','https://palais-des-papes.com/le-parcours-de-visite/'],['Palais des Papes: Des fresques inestimables (French)','https://palais-des-papes.com/des-fresques-inestimables/'],['Ministère de la Culture, base Mérimée PA00081941 (French)','https://pop.culture.gouv.fr/notice/merimee/PA00081941'],['Région Provence-Alpes-Côte d’Azur: Notre-Dame des Doms (French)','https://provence-alpes-cotedazur.com/que-faire/culture-et-patrimoine/lieux/basilique-metropolitaine-notre-dame-des-doms-avignon-fr-2889243/']]
})
