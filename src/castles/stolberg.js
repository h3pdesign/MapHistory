import {inValley} from './valley.js'
import town from './towns/stolberg.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,DARK,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,WOOD,within} from './kit.js'
import {drum,side} from './facade.js'

// The palace in axes of its own: u runs along the town front from its south corner to the chapel tower, v from that front into the court, in metres.
// The plan is that of the map of today. Seven photographs were solved together against it, and every window was read from them. Level 0 is the court.
const WHITE='#ececea',GREY='#8d9097',OCHRE='#dcb98b',RED='#a97a6e',ROOF='#646973',STONE='#a89f92',SAND='#c2a987',BROWN='#7d5236',GOLD='#d9ab35',PINK='#c79f95',LEAD='#a7a3a3'
const C=.7428,S=.6695,L=(u,v)=>[-1.6+u*C-v*S,46.8-u*S-v*C],own=(x,z)=>[(x+1.6)*C-(z-46.8)*S,-(x+1.6)*S-(z-46.8)*C],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)],ring=r=>r.map(q=>L(...q))
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
/** A front that looks s (to the town), n, e or w from a to b along its axis, at c on the other one. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='s'?F(L(a,c),L(b,c)):d==='n'?F(L(b,c),L(a,c)):d==='e'?F(L(c,a),L(c,b)):F(L(c,b),L(c,a));f.of=q=>d==='s'||d==='e'?q-a:b-q;return f}
/** The bearing of a direction given as degrees from the way to the town towards the tower's side. */
const bear=a=>(138-a+360)%360

const TERRACE=[[-2.1,-5],[-2.1,-10.7],[.9,-11.4],[.3,-15.9],[4.7,-17.8],[18.7,-21],[28.3,-23.6],[41.3,-26],[48,-28.6],[54.5,-31.2],[62,-32.2],[87.5,-32],[86.9,-.5],[66,-1.5],[60,0],[0,0]]
const WEST=[[-.3,43],[-18.6,43.3],[-22,47],[-19.6,64],[2,82],[12,95],[16,93],[12,78],[2,66],[-.3,62]]
const HILL=[[-5,1],[-9,4.6],[-15.5,11.4],[-17.6,20],[-19.9,34],[-22,47],[-19.6,64],[2,84],[16,95],[27,116],[24,123],[33,136],[45,130],[39,115],[44,107],[56,92],[66,83],[64,58],[66,34],[66,6],[87,-.5],[87.5,-32],[62,-32.2],[54.5,-31.2],[48,-28.6],[41.3,-26],[28.3,-23.6],[18.7,-21],[4.7,-17.8],[.3,-15.9],[.9,-11.4],[-2.1,-10.7]]
const PAV=[51.4,-29.6],TOWER=[60.1,.6],CLOCK=[47.8,20],CORNER=[-.7,64]
const gap=(r,u,v)=>{let d=1e9;r.forEach(([a,b],i)=>{const [c,e]=r[(i+1)%r.length],t=clamp(((u-a)*(c-a)+(v-b)*(e-b))/((c-a)**2+(e-b)**2));d=Math.min(d,Math.hypot(u-a-t*(c-a),v-b-t*(e-b)))});return within(r,u,v)?-d:d}
/** The level at the edge of the hill: high at the court, lower on the terrace towards the town. */
const rim=(u,v)=>v<0?-7:u<0&&v<42?-5.4:u<0?-1.5:v<40&&u>62?-4:-.6
function land(x,z,n){
  const [u,v]=own(x,z),s=(x-8.8)*.958-(z-113.4)*.286,o=(x-8.8)*.286+(z-113.4)*.958
  // The churchyard is cut level into the slope.
  n+=Math.min(0,-37+clamp((8-o)/18)*11-n)*clamp((s+16)/9)*clamp((60-s)/9)*clamp((o+22)/9)*clamp((40-o)/9)
  // The land drops three metres before a retaining wall; the lawns and paths drawn on top hide that.
  if(within(TERRACE,u,v)&&gap(TERRACE,u,v)<-3)return -7.3
  if(within(WEST,u,v)&&gap(WEST,u,v)<-3)return -1.7
  if(v>-1&&u>-.5&&(u<62.5&&v<14||u<6.6&&v<42))return -5.4
  if(u>57&&u<62.5&&v>0&&v<42)return -4.4
  const d=gap(HILL,u,v),low=within(TERRACE,u,v)?1:within(WEST,u,v)?2:0
  if(d<=0&&!low){
    if(u<0&&v<43)return -5.1-clamp((-6-u)/12)*1.2-clamp((4-v)/5)*5
    if(u>62.4&&v<66)return -3.6-clamp((u-62.4)/4)*1.4
    return v>66?-.1-clamp((v-90)/40)*.6:0
  }
  // Behind the great wall the land lies deep below at once, elsewhere it falls as a slope.
  const deep=-15.5+clamp((30-u)/34)*4.5,w=(u<4?clamp((u+17)/14)*clamp((2-v)/6):clamp((14-v)/14)),low_=-5.5+clamp((v-76)/18)*4,e=low===1?deep:low||u<4&&v>42&&v<96?low_:rim(u,v)*(1-w)+deep*w
  if(low)return clamp(n,e-1,e+1)
  return clamp(n,e-d*.75,e-d*.3+Math.max(0,d-45)*.5)
}

function more(k,ground,p){
  const m=carpenter(k,{stone:GREY,trim:GREY,roof:ROOF,beam:'#6e4f42',dark:'#3b3a38',bar:'#d8d4cc'}),{loose,block,arch,pane,cupola,beams}=m,{u:use,item,wall,up}=scrollwork(k,m,ground,{wall:WHITE,trim:GREY,tile:ROOF,slate:ROOF})
  const slate=(...faces)=>use({ink:ROOF,kind:SLATE,loose:'roof'},()=>faces.forEach(f=>{const q=f.map(c=>at(...c));for(let i=2;i<q.length;i++)up([q[0],q[i-1],q[i]])}))
  const solid=(r,y0,y1,ink,kind=PLAIN,o={})=>use({ink,kind,loose:true},()=>k.solid(r,y0,y1,o)),ridge=(a,b)=>loose('#555a63',PLAIN,()=>k.beam(at(...a),at(...b),.3,.16))
  /** Two lights in one grey frame, the window of the princely rooms. */
  const two=(f,c,y,{wood='#a9a7a4',h=1.95,w=1.02,ink=GREY}={})=>pane(f,c,y+.2,w,h,{n:2,gap:.22,frame:.2,ink,bars:[2,3,wood],deep:.24})
  const one=(f,c,y,{wood=BROWN,h=1.62,w=.9,ink=GREY,...o}={})=>pane(f,c,y+.17,w,h,{frame:.17,ink,bars:[2,3,wood],deep:.24,...o})
  const door=(f,c,y,w,h,ink=GREY)=>{loose(ink,PLAIN,()=>arch(f,c,y,y+h-w/2,w/2,.2,.07,8));return [[f.at(c),y,'round',w,h,.35,'door']]}
  const niche=(f,c,y,w=.75,h=1.35)=>[[f.at(c),y,'round',w,h,.45,'dark']]
  const cornice=(f,y,ink='#d3d2d0',a=-.3,b=f.long+.3)=>loose(ink,PLAIN,()=>{block(f,a,b,y-.5,y-.26,.16);block(f,a,b,y-.26,y,.34)})
  const pipe=(f,c,y0,y1)=>loose('#8b8e92',IRON,()=>{const [x,z]=f.at(c,.12);k.cone(x,z,.07,.07,y0,y1,6,{under:false,over:false})})
  /** A small dormer with a pointed slate roof. slope: [eaves, rise for every metre inwards]. */
  const small=(f,c,y,[e,s],w=.95,h=1.05)=>{const o=t=>-(t-e)/s,q=(a,d,t)=>spot(f,c+a,d,t),d=o(y)+.12,t=y+h,top=t+.5
    use({ink:ROOF,kind:SLATE,loose:'roof'},()=>{const g=f.part(0,f.long,d);block(g,c-w/2,c+w/2,y-.35,t,0,-1.3);k.polygon([q(-w/2,d,t),q(w/2,d,t),q(0,d,top)]);for(const r of [-1,1])up([q(r*(w/2+.2),d+.22,t-.12),q(0,d+.22,top+.07),q(0,o(top+.07),top+.07),q(r*(w/2+.2),o(t-.12),t-.12)])})
    loose('#8a6350',PLAIN,()=>{const g=f.part(0,f.long,d);block(g,c-.36,c+.36,y,t-.02,.05);for(const r of [-1,1])k.beam(q(r*(w/2+.2),d+.2,t-.12),q(0,d+.2,top+.08),.09,.1)});loose('#4a525a',GLASS,()=>block(f.part(0,f.long,d),c-.27,c+.27,y+.08,t-.12,.07));loose('#d8cfc4',PLAIN,()=>block(f.part(0,f.long,d),c-.03,c+.03,y+.08,t-.12,.09))}
  /** The broad dormers of the princely wing: a slate box whose roof, bent like a wagon's, runs back up the slope under a strip of lead. */
  const hooded=(f,c,e=8.62,s=1.02)=>{
    const g=f.part(0,f.long,-1.15),roof=t=>-(t-e)/s,b=.46,q=(a,r,back)=>{const y0=11.62+r,o=-.85;if(!back)return spot(f,c+a,o,y0);const d=(y0+b*o-e)/(s-b);return spot(f,c+a,-d-.05,y0+b*(d+o)+.03)}
    use({ink:ROOF,kind:SLATE,loose:'roof'},()=>{block(g,c-.8,c+.8,9.3,11.7,0,-3.3);const r=[[-1.2,-.1],[-.75,.28],[0,.46],[.75,.28],[1.2,-.1]];k.polygon([spot(g,c-.8,.01,11.6),spot(g,c+.8,.01,11.6),spot(g,c+.75,.01,11.92),spot(g,c,.01,12.05),spot(g,c-.75,.01,11.92)])
      use({ink:LEAD,kind:PLAIN},()=>{for(let i=1;i<5;i++)up([q(...r[i-1]),q(...r[i]),q(...r[i],1),q(...r[i-1],1)])})
      for(const h of [-1,1])up([spot(f,c+h*.8,-1.15,11.65),spot(f,c+h*.8,roof(9.6),9.6),spot(f,c+h*1.15,roof(9.9),9.9),q(h*1.2,-.1,1)])})
    loose('#d5d2cb',PLAIN,()=>{block(g,c-.62,c+.62,9.95,11.6,.05);k.beam(q(-1.2,-.12),q(-.75,.26),.12,.1);k.beam(q(-.75,.26),q(.75,.26),.12,.12);k.beam(q(.75,.26),q(1.2,-.12),.12,.1)});loose('#46505a',GLASS,()=>block(g,c-.5,c+.5,10.08,11.48,.07))
    loose('#8a6350',PLAIN,()=>{block(g,c-.05,c+.05,10.08,11.48,.1);block(g,c-.5,c+.5,10.95,11.02,.1);block(g,c-.5,c+.5,10.5,10.55,.09)})}
  const stack=(u,v,y0,y1,w=1.1,d=.8,ink='#c9c1b4')=>{use({ink,kind:PLASTER,loose:'roof'},()=>k.solid(box(u-w/2,u+w/2,v-d/2,v+d/2),y0,y1));loose('#a39c92',PLAIN,()=>k.solid(box(u-w/2-.12,u+w/2+.12,v-d/2-.12,v+d/2+.12),y1,y1+.16))}
  /** A ball with a spike and a gilded flag on it. */
  const vane=(x,z,y,h=3,r=.3)=>{loose('#4a4f57',IRON,()=>{k.cone(x,z,.16,.05,y-.8,y,8);k.cone(x,z,.05,.03,y,y+h,6)});loose(GOLD,PLAIN,()=>{k.cone(x,z,r*.5,r,y-r,y,10);k.cone(x,z,r,r*.4,y,y+r,10);const f=side(x,z,0,bear(20),2.2);block(f,1.1,2.1,y+h*.62,y+h*.86,.02,-.02);block(f,.35,1.02,y+h*.7,y+h*.76,.02,-.02)})}
  /** Curved roofs: [[radius, height]] with ribs. */
  const bell=(x,z,list,o={})=>cupola(x,z,list,{n:8,ink:ROOF,ribs:'#555a63',...o})

  const XS=[2.98,6.9,10.8,15.9,19.9,23.8,28.9,33.1,37.45,41.7,47.4]
  function princes(){
    const s=W('s',0,50.1,0),w=W('w',0,16.1,0),n=W('n',9.6,47.6,18.7)
    wall(s,8.62,[...XS.flatMap(c=>[...two(s,c,.8,{wood:BROWN}),...two(s,c,4.95)]),...[19.2,25.4,31.8,38,44.9].flatMap(c=>niche(s,c,-2.3)),...door(s,32.6,-4.6,1,1.9)])
    cornice(s,8.62);for(const c of [13.3,26.2,44.3])pipe(s,c,-4.9,8.3)
    wall(w,8.62,[3.4,7.5,11.45].flatMap(v=>[...two(w,w.of(v),.8,{wood:BROWN,w:.92}),...two(w,w.of(v),4.95,{wood:BROWN,w:.92})]).concat(niche(w,w.of(9.3),-2.6)));cornice(w,8.62)
    // Towards the court: the door of 1690 to 1720 with the arms between two lions, a plainer one on each side.
    const up_=[42.1,36.9,31.4,24.2,18.9,13.7],lo=[42.1,36.9,18.9,13.7],D=[32.4,28.05,23.65]
    wall(n,8.62,[...up_.flatMap(c=>two(n,n.of(c),4.95)),...lo.flatMap(c=>two(n,n.of(c),.75,{wood:BROWN})),...D.flatMap((c,i)=>[[n.at(n.of(c)),.02,'rect',i===1?1.58:1.4,2.68,.4,'door']])]);cornice(n,8.62)
    loose('#dcdcda',PLAIN,()=>{for(const c of [34.9,21.2])block(n,n.of(c)-.35,n.of(c)+.35,.7,8.1,.09)});loose(SAND,PLAIN,()=>{for(const c of [34.9,21.2])block(n,n.of(c)-.5,n.of(c)+.5,0,.7,.16)})
    for(const c of [44.3,35.6,20.5])pipe(n,n.of(c),0,8.3)
    D.forEach((c,i)=>portal(n,n.of(c),i===1))
    for(const c of [7.03,11.26,16.16,20.3,23.87,29.3,33.4,37.6,41.7,48.1])hooded(s,c)
    for(const c of [44.2,38.6,32.8,24.7,18.6])hooded(n,n.of(c));for(const v of [5.6,10.6])hooded(w,w.of(v),8.62,1.14)
    for(const c of [9.8,18.75,39.25,46.1])small(s,c,14.3,[8.62,1.02]);for(const c of [39.1,29.75,19.5])small(n,n.of(c),14.3,[8.62,1.02])
    const e=-.55,y=8.45,R=18.5
    slate([[e,e,y],[50.1,e,y],[50.1,9.35,R],[8.6,9.35,R]],[[e,19.25,y],[50.1,19.25,y],[50.1,9.35,R],[8.6,9.35,R]],[[e,e,y],[e,19.25,y],[8.6,9.35,R]])
    ridge([8.6,9.35,R+.03],[50.1,9.35,R+.03]);ridge([e,e,y+.05],[8.6,9.35,R+.03]);ridge([e,16,11.7],[8.6,9.35,R+.03])
    for(const [u,t] of [[15.3,.8],[20.9,.8],[36.6,.7]])stack(u,9.35,R-.8,R+t,.7,.6);stack(38.3,11.9,15,19.5,1.4,.9);stack(45.4,13,14,17.6,1.6,.9)
  }
  /** One of the three doorways of the court. */
  function portal(f,c,main){
    const w=main?.79:.7,o=main?.34:.22,out=main?1.5:1.24
    loose(SAND,PLAIN,()=>{
      for(const s of [-1,1]){const a=c+s*(w+.14),b=c+s*out,[l,r]=[Math.min(a,b),Math.max(a,b)];block(f,l,r,0,.55,o+.1);block(f,l,r,.55,3,o);block(f,l+.12,r-.12,.75,2.8,o+.05);block(f,l-.05,r+.05,2.9,3.06,o+.1)}
      block(f,c-out,c+out,2.7,2.92,o-.06);block(f,c-out-.02,c+out+.02,3.06,3.3,o);block(f,c-out-.22,c+out+.22,3.3,3.48,o+.26)
      if(main){block(f,c-1.05,c+1.05,3.48,4.45,o-.04);block(f,c-1.2,c+1.2,4.4,4.56,o+.1);for(const s of [-1,1])k.beam(spot(f,c+s*1.55,o*.6,3.6),spot(f,c+s*1,o*.6,4.4),.3,.3);block(f,c-1.35,c+1.35,0,.12,.9)}
      else{for(const s of [-1,1])k.beam(spot(f,c+s*(out+.15),o*.6,3.55),spot(f,c,o*.6,4.4),o+.2,.2);k.polygon([spot(f,c-out,.1,3.48),spot(f,c+out,.1,3.48),spot(f,c,.1,4.35)]);for(const [a,h] of [[.34,3.6],[.24,4.4],[.36,4.75]])block(f,c-a,c+a,h,h+.34,o);block(f,c-1.1,c+1.1,0,.1,.5)}
    })
    loose('#5a3a28',PLAIN,()=>{for(const s of [-.5,.5])block(f,c+s*w-w*.38,c+s*w+w*.38,.25,1.15,-.26,-.36)});loose('#d9d3bd',PLAIN,()=>{for(const s of [-.5,.5])block(f,c+s*w-w*.34,c+s*w+w*.34,1.35,2.5,-.27,-.36)});loose('#3a3431',IRON,()=>{for(const s of [-.5,.5])for(let i=-1;i<2;i++){block(f,c+s*w+i*.17-.02,c+s*w+i*.17+.02,1.35,2.5,-.24,-.28);block(f,c+s*w-w*.34,c+s*w+w*.34,1.9+i*.36,1.94+i*.36,-.24,-.28)}})
    if(!main)return
    // Two lions hold the arms of Stolberg under a prince's crown; above them a tablet.
    const gold='#cf9a3c';loose(gold,PLAIN,()=>{
      for(const s of [-1,1]){const q=(a,y,d=.24)=>spot(f,c+s*a,d,y);k.beam(q(1.3,4.62),q(.85,5.35),.34,.42);k.beam(q(1.32,4.6),q(1.02,4.56),.2,.2);k.beam(q(.86,5.2),q(.45,5.32),.13,.16);k.beam(q(.9,4.95),q(.5,4.85),.13,.16);const [x,z]=f.at(c+s*.8,.26);k.cone(x,z,.26,.32,5.3,5.52,9);k.cone(x,z,.32,.13,5.52,5.8,9);k.beam(q(.7,5.58,.3),q(.5,5.52,.34),.17,.17);k.beam(q(1.38,4.7),q(1.62,5.1),.07,.08);k.beam(q(1.62,5.1),q(1.42,5.4),.07,.08)}
      block(f,c-.34,c+.34,5.72,5.84,.34);const [x,z]=f.at(c,.2);k.cone(x,z,.34,.26,5.84,6.02,10);k.cone(x,z,.26,.05,6.02,6.2,10)
    })
    const oval=(ink,a,b,y,o)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,c+Math.cos(i*.4488)*a,o,y+Math.sin(i*.4488)*b))));loose(SAND,PLAIN,()=>block(f,c-.4,c+.4,4.56,5.7,.16));oval('#8f3f35',.42,.5,5.18,.18);oval(GOLD,.27,.33,5.2,.2);oval('#3b3532',.13,.17,5.22,.22);oval(SAND,.42,.4,3.98,o+.02);loose(GOLD,PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*.18-.04,c+s*.18+.04,3.78,4.2,o+.06);block(f,c-.18,c+.18,3.96,4.03,o+.06)}})
    loose('#cdb79b',PLAIN,()=>{block(f,c-.72,c+.72,6.3,7.45,.1);for(const y of [6.24,7.4])block(f,c-.55,c+.55,y,y+.14,.15)});loose('#a58f76',PLAIN,()=>{for(let y=6.55;y<7.3;y+=.17)block(f,c-.55,c+.55,y,y+.04,.115)})
    for(const s of [-1,1]){const a=c+s*2.2;loose('#3a3d40',IRON,()=>{k.beam(spot(f,a,0,2.9),spot(f,a,.6,3.1),.06,.06);k.beam(spot(f,a,0,3.5),spot(f,a,.6,3.1),.05,.05);const [x,z]=f.at(a,.6);k.cone(x,z,.06,.2,3.1,3.2,6);k.cone(x,z,.3,.05,3.75,4,6)});loose('#dfe3dd',GLASS,()=>{const [x,z]=f.at(a,.6);k.cone(x,z,.16,.25,3.2,3.75,6)})
      loose('#463a33',WOOD,()=>k.solid(arc(...f.at(c+s*1.95,.75),.32,45,405,4).reverse(),0,.6));p.tree(...f.at(c+s*1.95,.75),{y:.5,h:1.3,kind:'bush',ink:'#4d6535'})}
  }
  const VS=[17.9,20.2,23.3,26.4,29.2,32,34.8,37.6,40.5,43.6,46.6,50.6,53.4,56.2,59.7],T=9.95
  function west(){
    const w=W('w',16.1,62.6,0),e=W('e',18.7,62.6,9.6)
    const low=[22.5,25.3,28.8,30.9,34.3,38.5,41.7,52.6,54.5].flatMap(v=>one(w,w.of(v),0,{h:1.5})),P=w.of(47)
    wall(w,T,[...VS.flatMap(v=>[...one(w,w.of(v),7.75,{h:1.5}),...one(w,w.of(v),3.95)]),...low,...two(w,w.of(17.7),0,{wood:BROWN,h:1.5}),[w.at(P),-1.3,'round',3.2,3.45,1.6,'dark']]);cornice(w,T);for(const v of [36.2,52])pipe(w,w.of(v),v>43?-1.3:-5,T-.3)
    // The gate stands before the wall and carries a cornice.
    loose('#d9c2a0',PLASTER,()=>{for(const s of [-1,1]){const a=P+s*1.95,b=P+s*3.2;block(w,Math.min(a,b),Math.max(a,b),-1.7,2.6,.75)}block(w,P-1.95,P+1.95,1.95,2.6,.75)});loose('#8e5550',PLAIN,()=>{const g=w.part(0,w.long,.75);arch(g,P,-1.3,.55,1.6,.36,.07,12);block(w,P-3.4,P+3.4,2.6,2.8,.95);block(w,P-3.55,P+3.55,2.8,2.98,1.15)})
    // Court side.
    const cv=[48,44.5,41.3,38.2,31,28.8,26.7,24.9,23,20.9,51.6,54.6,57.6],G=e.of(47)
    wall(e,T,[...cv.flatMap(v=>[...one(e,e.of(v),7.75,{h:1.5}),...one(e,e.of(v),3.95)]),...one(e,e.of(39.4),.75,{h:1.9,w:1.05}),...one(e,e.of(28.2),.7,{h:.75,w:.6}),...door(e,e.of(25.7),0,1.2,2.3),[e.at(G),0,'round',3.5,3.6,1.6,'dark']]);cornice(e,T);loose(GREY,PLAIN,()=>arch(e,G,0,1.85,1.75,.36,.08,12));for(const v of [42.9,29.8])pipe(e,e.of(v),0,T-.3)
    const v0=16.1,v1=63.1,a=-.5,b=10.1,y=T-.1,R=16.4
    slate([[a,v0,y],[a,v1,y],[4.7,v1,R],[4.7,v0,R]],[[b,v0,y],[b,v1,y],[4.7,v1,R],[4.7,v0,R]]);ridge([4.7,v0,R+.03],[4.7,v1,R+.03])
    use({ink:ROOF,kind:SLATE},()=>{const f=W('s',a,b,v0+.12);k.polygon([spot(f,0,0,y),spot(f,f.long,0,y),spot(f,5.2,0,R)]);const g=W('n',0,9.6,62.6);wall(g,T,[]);k.polygon([spot(g,-.4,0,T-.1),spot(g,g.long+.4,0,T-.1),spot(g,g.of(4.7),0,R)])})
    const slope=[T,1.24];for(const v of [54.5,49.3,38.6,33,24.2])small(w,w.of(v),11.1,slope);for(const v of [42.3,34.9,28.2,19.2])small(w,w.of(v),13,slope);for(const v of [52,42,29,23.4])small(e,e.of(v),11.1,slope)
    for(const [u,v,t] of [[4.7,60,1.2],[4.9,17.8,2],[7,49,.4],[7,31,.2],[7,28.4,.2],[7,22,.2]])stack(u,v,u>6?12:15.4,R+t,.9,.7)
    // The little oriel over the step between the two roofs.
    const o=box(-.55,1.3,14.3,16.3);use({ink:WHITE,kind:PLASTER},()=>k.solid(o,8.3,11.2));m.dress(W('w',14.3,16.3,-.55),[[8.85,[1],{n:2,w:.42,h:1.35,gap:.1,kind:'rect',over:false,sill:false,deep:0,frame:[GREY,.12],bars:[2,3]}]]);const [x,z]=L(.4,15.3);bell(x,z,[[1.75,11.1],[1.45,11.5],[1.2,12.1],[.6,12.7],[.12,13.3]],{n:4,turn:bear(45)%90,ribs:undefined})
  }
  function corner(){
    const [x,z]=L(...CORNER),r=3.2,turn=bear(90)+22.5,ring8=arc(x,z,r,turn,turn+360,8).reverse(),faces=ring8.map((a,i)=>F(a,ring8[(i+1)%8]))
    faces.forEach((f,i)=>{const c=f.long/2;if(L(3,64)&&(f.n[0]*C-f.n[1]*S)>.8)return
      const free=(f.n[0]*C-f.n[1]*S)<.3
      wall(f,12.8,free?[...pane(f,c,10.25,.7,1.45,{kind:'round',frame:.12,bars:[2,3,BROWN]}),...pane(f,c,7.05,.72,1.9,{kind:'round',frame:.12,bars:[2,4,BROWN]}),...pane(f,c,3.1,.78,2.5,{kind:'round',frame:.12,bars:[2,5,BROWN]})]:[])
      loose('#dedddb',PLAIN,()=>{for(const [a,b,o] of [[12.35,12.8,.3],[9.55,9.85,.16],[6.25,6.55,.16],[1.75,2.05,.16],[-1.6,-.3,.18]])block(f,-.07,f.long+.07,a,b,o);block(f,.35,.55,-.1,1.6,.07);block(f,f.long-.55,f.long-.35,-.1,1.6,.07)})})
    bell(x,z,[[3.75,12.75],[3.25,13.05],[3.05,13.6],[2.9,14.2],[2.3,14.9],[1.2,15.4],[.25,15.7]],{turn});vane(x,z,17,1.3,.28)
  }
  function stairs(){
    // The stair tower of the west wing, with its door to the court.
    const [x,z]=L(11.3,34.6),r=2.45,turn=bear(90)+22.5,q=arc(x,z,r,turn,turn+360,8).reverse(),faces=q.map((a,i)=>F(a,q[(i+1)%8]))
    faces.forEach((f,i)=>{const e=f.n[0]*C-f.n[1]*S,n=-f.n[0]*S-f.n[1]*C,c=f.long/2;if(e<-.5)return;const front=e>.9,left=e>.5&&n<-.5
      wall(f,13.6,[...front?[...door(f,c,0,1.15,2.5),...[3.6,5.9,8.4].flatMap(y=>one(f,c,y,{h:1.25,w:.8}))]:[],...front||left||e>.5?one(f,c,11.4,{h:1.35,w:.72}):[]]);loose('#d5d4d2',PLAIN,()=>{block(f,-.1,f.long+.1,10.5,10.85,.22);block(f,-.15,f.long+.15,13.2,13.6,.36)})})
    bell(x,z,[[3.05,13.55],[2.5,13.9],[2.35,14.6],[1.9,15.4],[.9,15.9],[.15,16.05]],{turn});loose('#4a4f57',IRON,()=>{k.cone(x,z,.05,.05,16,17.2,6);k.cone(x,z,.1,.26,17.1,17.3,8);k.cone(x,z,.26,.05,17.3,17.6,8)})
  }
  /** Windows on a round wall: [degrees from the way to the town, sill, lights, width, height]. Gives the ring and the openings. */
  const roundWall=(x,z,r,y0,y1,list,ink)=>{const flats=[...new Map(list.map(q=>[q[0],q])).values()].map(q=>[bear(q[0]),q[5]??3]),ops=list.flatMap(([a,y,n,w,h,wide=3,o={}])=>{const f=side(x,z,r*Math.cos(Math.asin(wide/2/r)),bear(a),wide);return o.door?door(f,wide/2,y,w,h):pane(f,wide/2,y,w,h,{n,gap:.2,frame:.18,ink:GREY,bars:[2,3,'#a9a7a4'],deep:.24,...o})});use({ink,kind:PLASTER},()=>k.solid(drum(x,z,r,flats,40).reverse(),y0,y1,{openings:ops}))}
  function chapel(){
    const [x,z]=L(...TOWER),A=[-34,44,122],turn=bear(0)
    roundWall(x,z,5.2,-6.2,13,A.flatMap(a=>[[a,1.75,2,.98,2.5],[a,8.85,2,.98,1.9]]),WHITE)
    use({ink:WHITE,kind:PLASTER},()=>k.cone(x,z,5.55,5.22,-6.2,-4,40,{under:false,over:false}))
    loose('#77777c',PLAIN,()=>k.cone(x,z,5.38,5.38,12.85,13.12,40))
    const q=arc(x,z,5.25,turn,turn+360,8).reverse();q.forEach((a,i)=>{const f=F(a,q[(i+1)%8]);wall(f,16.3,one(f,f.long/2,14.15,{h:1.55,w:.9}),{y0:13});loose('#8c8f95',PLAIN,()=>block(f,-.12,f.long+.12,15.95,16.3,.3))})
    bell(x,z,[[5.95,16.2],[5.1,16.75],[4.55,17.5],[4.35,18.3],[4.6,19.3],[4.75,20.3],[4.5,21.5],[3.75,22.7],[2.6,23.7],[1.4,24.4],[.6,24.9],[.2,25.6]],{turn});loose('#4a4f57',IRON,()=>{k.cone(x,z,.2,.42,25.6,26.1,10);k.cone(x,z,.42,.15,26.1,26.6,10)});vane(x,z,27.9,1.8,.17)
  }
  function keep(){
    const s=W('s',50.1,58,0),e=W('e',3,18,62.4),n=W('n',47.6,62.4,18),E=12.45,R=22.15,beige=WHITE,seen=[9.5,13.6]
    const op=[...two(s,2.3,8.4,{h:1.75}),...pane(s,2,2.05,1.9,3,{kind:'round',frame:.2,bars:[2,4,'#8a8f96']})]
    use({ink:beige,kind:PLASTER},()=>{const q=(f,r,o)=>front(k,f,r,o)
      q(s,[[0,-6.2],[7.9,-6.2],[7.9,16.4],[6.9,20],[3.7,16.3],[3.7,E],[0,E]],[...op,...one(s,4.55,14.05,{h:1.5,w:.85})])
      q(e,[[0,-5.4],[15,-5.4],[15,E],[6.2,R],[0,15.3]],[...two(e,seen[0]-3,8.6,{wood:BROWN,h:1.8}),...two(e,seen[1]-3,8.6,{wood:BROWN,h:1.8}),...two(e,seen[0]-3,2.1,{wood:BROWN,h:2.4}),...one(e,6.3,13.4,{h:1.5}),...one(e,8,13.4,{h:1.5}),...one(e,11.6,13.4,{h:1.3}),...one(e,5.6,17.3,{h:.8,w:.6}),...one(e,7.3,17.3,{h:.8,w:.6})])})
    loose(GREY,PLAIN,()=>arch(s,2,2.05,4.1,.95,.2,.07,8))
    wall(n,E,[]);const g=W('w',0,18.4,50.1);use({ink:ROOF,kind:SLATE},()=>k.polygon([spot(g,0,0,E),spot(g,0,0,8.4),spot(g,18.4,0,8.4),spot(g,18.4,0,E),spot(g,9.2,0,R)]))
    const y=E-.15,a=49.85,b=62.85
    slate([[a,-.5,y-.4],[53.6,-.5,y-.4],[53.6,9.2,R],[a,9.2,R]],[[53.6,.25,E+.35],[b,.25,E+.35],[b,9.2,R],[53.6,9.2,R]],[[a,18.9,y-.4],[b,18.9,y-.4],[b,9.2,R],[a,9.2,R]]);ridge([a,9.2,R+.03],[b,9.2,R+.03])
    slate([[53.45,-.35,16.05],[57,-.35,20.1],[57,7.4,20.1],[53.45,3.6,16.05]],[[60.4,-.35,16.05],[57,-.35,20.1],[57,7.4,20.1],[60.4,3.6,16.05]]);cornice(s,E,'#d3d2d0',-.1,3.6)
    loose('#5b6069',PLAIN,()=>{for(const [u,v,t] of [[b,-.3,y-.2],[b,18.9,y-.4],[a,18.9,y-.4]])k.beam(at(u,v,t),at(u,9.2,R),.14,.24)})
  }
  function kitchen(){
    const w=W('w',20.5,40,49.8),e=W('e',18,40,62.4),E=10.6,M=7.6,R=16.1
    const pinks={wood:BROWN,h:1.25}
    wall(w,M,[...two(w,w.of(25.7),5,pinks),...two(w,w.of(30.3),5,pinks),...two(w,w.of(35.6),5,pinks),...one(w,w.of(22.2),5,{h:1.3,w:.6}),...two(w,w.of(27.9),.85,pinks),...two(w,w.of(33),.85,pinks),...one(w,w.of(22.2),.9,{h:1.3,w:.6}),...door(w,w.of(24.6),0,1.35,2.4,RED),...door(w,w.of(37.7),0,1.6,2.5,RED)],{ink:OCHRE})
    wall(e,M,[...two(e,e.of(20),5,pinks),...two(e,e.of(24.7),5,pinks),...[28.5,32.2,36.3].flatMap(v=>one(e,e.of(v),5,{h:1.35,w:.8})),...[20,24.7,28.5,32.2,36.3].flatMap(v=>one(e,e.of(v),1.1,{h:1.3,w:.72}))],{ink:'#dccfb8'})
    // The upper storey is timber-framed.
    for(const [f,o] of [[w,.12],[e,.05]]){const g=f.part(0,f.long,o),n=Math.round(f.long/1.2),q=line(0,f.long,n+1),us=q.slice(1).map((u,i)=>(u+q[i])/2).filter((_,i)=>i%3===1);wall(g,E,us.flatMap(c=>pane(g,c,8.55,.72,1.3,{frame:.08,ink:'#77503f',bars:[2,3,'#e3ded4']})),{ink:'#e9e3d6',y0:M});beams(g,0,f.long,M,E,q,{rails:[.3],struts:{0:1,[n-1]:-1}});loose(RED,PLAIN,()=>block(g,-.1,f.long+.1,M-.22,M+.05,.22))}
    slate([[49.2,18,E-.1],[49.2,40,E-.1],[56.4,40,R],[56.4,18,R]],[[63,18,E-.1],[63,40,E-.1],[56.4,40,R],[56.4,18,R]]);ridge([56.4,18,R+.03],[56.4,40,R+.03]);for(const v of [25,30.8,37])small(w,w.of(v),11.6,[E,.84]);stack(55.9,39,14.5,18.2,1.5,1,'#c9b9a0')
  }
  function north(){
    const w=W('w',40,66,49.9),e=W('e',40,66,62.4),n=W('n',49.9,62.4,66),E=10.6,R=16.1,us=line(43,63,7)
    for(const f of [w,e])wall(f,E,us.flatMap(v=>[.9,4.6,8].flatMap(y=>one(f,f.of(v),y,{h:1.5,w:.95}))));wall(n,E,[52.5,56.1,59.8].flatMap(u=>[.9,4.6,8].flatMap(y=>one(n,n.of(u),y,{h:1.5,w:.95}))));for(const f of [w,e,n])cornice(f,E)
    slate([[49.3,40,E-.1],[49.3,66.5,E-.1],[56.4,60.5,R],[56.4,40,R]],[[63,40,E-.1],[63,66.5,E-.1],[56.4,60.5,R],[56.4,40,R]],[[49.3,66.5,E-.1],[63,66.5,E-.1],[56.4,60.5,R]]);ridge([56.4,40,R+.03],[56.4,60.5,R+.03])
  }
  function clock(){
    const [x,z]=L(...CLOCK),r=2.95,o={ink:GREY,bars:[2,3,BROWN]}
    // Bearings as degrees from the way to the town: 180 looks into the court, 270 to the west.
    roundWall(x,z,r,-.6,17.8,[[196,4.1,1,.8,1.4,1.4,o],[196,7.6,1,.8,1.4,1.4,o],[196,11.2,1,.8,1.6,1.4,o],[232,.02,1,1.25,2.2,1.7,{door:true}],[232,3.3,1,.9,1.5,1.7,o],[232,6.7,1,.9,1.5,1.7,o],[232,10.4,1,.9,1.8,1.7,o]],OCHRE)
    const f=side(x,z,r-.05,bear(214),1.4);loose(RED,PLAIN,()=>{block(f,.42,.98,0,1,.4);for(let y=1;y<10.4;y+=.62)block(f,.45,.95,y,y+.58,y%1.24<.6?.3:.26);block(f,.36,1.04,3.6,3.8,.4);block(f,.36,1.04,7.2,7.4,.38);k.polygon([spot(f,.42,.28,10.4),spot(f,.98,.28,10.4),spot(f,.7,.1,11.2)])})
    loose('#d8bd84',PLAIN,()=>{block(f,-.1,1.5,14.1,16.4,.16);k.polygon([spot(f,-.2,.17,16.4),spot(f,1.6,.17,16.4),spot(f,.7,.17,17.1)]);block(f,-.15,.1,13.75,14.1,.2);block(f,1.3,1.55,13.75,14.1,.2)});loose('#2e2a27',DARK,()=>block(f,.42,.98,14.9,15.7,.18))
    loose('#8d6a58',PLAIN,()=>k.cone(x,z,r+.05,r+.42,17.45,17.85,32,{under:false}))
    cupola(x,z,[[3.5,17.8],[3.05,18.15],[2.95,19.3],[2.75,20.1],[2.2,20.9],[1.7,21.4],[1.6,21.5]],{n:24,turn:0,ink:ROOF})
    // Four small dormers, two with clocks.
    for(const [a,face] of [[214,1],[304,0],[124,0],[34,1]]){const g=side(x,z,2.9,bear(a),1.7),w=face?.78:.55,c=.85;use({ink:'#7a5a48',kind:WOOD,loose:'roof'},()=>block(g,c-w,c+w,18.1,20,.35,-.9));use({ink:ROOF,kind:SLATE,loose:'roof'},()=>{for(const s of [-1,1])up([spot(g,c+s*(w+.3),.6,19.75),spot(g,c,.6,20.5),spot(g,c,-1.4,20.5),spot(g,c+s*(w+.3),-1,19.75)])})
      if(face){const ring12=(R,o,y=19.05)=>Array.from({length:18},(_,i)=>spot(g,c+Math.cos(i*.349)*R,o,y+Math.sin(i*.349)*R));loose('#33312f',PLAIN,()=>k.polygon(ring12(.68,.37)));loose(GOLD,PLAIN,()=>{for(let i=0;i<12;i++){const t=i*.5236;k.beam(spot(g,c+Math.cos(t)*.52,.39,19.05+Math.sin(t)*.52),spot(g,c+Math.cos(t)*.63,.39,19.05+Math.sin(t)*.63),.07,.03)}k.beam(spot(g,c,.41,19.05),spot(g,c-.38,.41,19.25),.06,.03);k.beam(spot(g,c,.41,19.05),spot(g,c-.1,.41,18.5),.05,.03)})}
      else loose('#cfd3d4',GLASS,()=>block(g,c-.3,c+.3,18.6,19.5,.38))}
    loose('#565b64',PLAIN,()=>{k.cone(x,z,1.75,1.95,21.4,21.7,24);k.cone(x,z,1.7,1.7,21.7,22,24)});const turn=bear(214)+22.5,posts=arc(x,z,1.12,turn,turn+360,8)
    loose('#5b4a44',WOOD,()=>{posts.forEach((a,i)=>{const b=posts[(i+1)%8];k.beam([a[0],22,a[1]],[a[0],25,a[1]],.17,.17);for(const y of [22.7,24.75])k.beam([a[0],y,a[1]],[b[0],y,b[1]],.1,.1);const mid=[(a[0]+b[0])/2,24.7,(a[1]+b[1])/2];for(const q of [a,b])k.beam([q[0],24.15,q[1]],mid,.1,.12)})})
    bell(x,z,[[1.75,24.95],[1.4,25.3],[.9,25.95],[.6,26.6],[.48,27],[.7,27.15],[.42,27.5],[.22,28.3],[.08,29.2]],{turn,ribs:undefined});vane(x,z,29.65,1.9,.27)
  }
  function pavilion(){
    const [x,z]=L(...PAV),turn=bear(0)+22.5,Y=-8.55
    use({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,4.75,4.45,-23,Y,28));loose('#8c8f95',PLAIN,()=>k.cone(x,z,4.62,4.62,Y-.05,Y+.12,28))
    for(const a of [-40,8]){const f=side(x,z,4.42,bear(a),1.5);loose(GREY,PLAIN,()=>block(f,.17,1.33,-12,-9.7,.14));loose('#46505a',GLASS,()=>block(f,.32,1.18,-11.85,-9.85,.17));loose(BROWN,PLAIN,()=>{block(f,.71,.79,-11.85,-9.85,.19);for(const y of [-11.2,-10.5])block(f,.32,1.18,y,y+.06,.19)})}
    const q=arc(x,z,4.5,turn,turn+360,8).reverse(),faces=q.map((a,i)=>F(a,q[(i+1)%8]))
    faces.forEach((f,i)=>{const back=-f.n[0]*S-f.n[1]*C,c=f.long/2;wall(f,-3.95,back>.8?[]:[c-.82,c+.82].flatMap(u=>pane(f,u,-7.2,.78,1.85,{frame:.17,ink:GREY,bars:[2,3,BROWN],deep:.22})),{y0:Y});loose('#dddcda',PLAIN,()=>{block(f,-.1,f.long+.1,-4.5,-4.25,.14);block(f,-.15,f.long+.15,-4.25,-3.95,.34)})
      // Dormers with small white gables on every other side.
      if(i%2===0&&back<.8){const g=f.part(0,f.long,.05);loose('#efefed',PLAIN,()=>{block(g,c-.75,c+.75,-3.1,-.85,.1,-1.4);for(const s of [-1,1])k.beam(spot(g,c+s*1,.1,-.85),spot(g,c,.1,-.25),.3,.16);k.polygon([spot(g,c-.95,.08,-.85),spot(g,c+.95,.08,-.85),spot(g,c,.08,-.3)])});loose('#46505a',GLASS,()=>block(g,c-.42,c+.42,-2.75,-1.15,.12));loose(BROWN,PLAIN,()=>{block(g,c-.04,c+.04,-2.75,-1.15,.15);for(const y of [-2.2,-1.7])block(g,c-.42,c+.42,y,y+.05,.15)});use({ink:ROOF,kind:SLATE,loose:'roof'},()=>{for(const s of [-1,1])up([spot(g,c+s*1.05,.25,-.85),spot(g,c,.25,-.15),spot(g,c,-2.6,-.15),spot(g,c+s*1.05,-1.8,-.85)])})}})
    bell(x,z,[[5.3,-4],[4.75,-3.6],[4.45,-3],[4.4,-2.2],[4.3,-1.4],[3.9,-.6],[3.1,.05],[2.5,.35]],{turn});bell(x,z,[[3,.25],[2.55,.6],[2.15,1.3],[2,2],[1.7,2.7],[1.05,3.35],[.5,4],[.3,4.8],[.12,5.7]],{turn});loose('#7d8b8a',IRON,()=>{k.cone(x,z,.1,.36,5.7,6.1,10);k.cone(x,z,.36,.1,6.1,6.45,10);k.cone(x,z,.05,.02,6.4,7.1,6)})
    // The stair house behind it.
    const a=49.7,b=53.1,v0=-25.5,v1=-20,f=W('n',a,b,v1),E=-1.35
    wall(f,E,[...[-.72,.72].flatMap(o=>pane(f,1.7+o,-3.4,.75,1.45,{frame:.16,ink:GREY,bars:[2,3,BROWN]})),...door(f,1.7,-6.3,1.1,2.3)]);for(const [d,c] of [['w',a],['e',b]]){const g=W(d,v0,v1,c);wall(g,E,pane(g,g.of(-21.8),-3.4,.85,1.45,{frame:.16,ink:GREY,bars:[2,3,BROWN]}));cornice(g,E,'#dddcda')}
    use({ink:WHITE,kind:PLASTER},()=>k.polygon([spot(f,0,0,E),spot(f,3.4,0,E),spot(f,1.7,0,-.15)]));loose('#dddcda',PLAIN,()=>{block(f,-.3,3.7,E-.2,E,.25);for(const s of [-1,1])k.beam(spot(f,1.7+s*2,.1,E+.05),spot(f,1.7,.1,0),.4,.2)});slate([[a-.4,v1+.3,E],[a-.4,v0-1,E],[51.4,v0-1,.05],[51.4,v1+.3,.05]],[[b+.4,v1+.3,E],[b+.4,v0-1,E],[51.4,v0-1,.05],[51.4,v1+.3,.05]])
    loose(SAND,PLAIN,()=>{for(let i=0;i<3;i++)block(f,1.7-1.1-i*.3,1.7+1.1+i*.3,-7,-6.35-i*.2,.8+i*.4)})
  }
  /** The house at the horse pond, plastered yellow with pink strips. */
  function pond(){
    const a=16.2,b=42.5,c=57.4,d=66,E=7.4,sun='#e6d8ac',s=W('s',a,b,c),list=[s,W('n',a,b,d),W('w',c,d,a),W('e',c,d,b)]
    list.forEach((f,i)=>{const n=i<2?8:2,us=line(i<2?2:2.3,f.long-(i<2?2:2.3),n);wall(f,E,us.flatMap(u=>[...pane(f,u,.7,1.1,1.75,{frame:.13,ink:'#d9d3c4',bars:[2,4,'#e8e4d8']}),...pane(f,u,4.05,1.1,2.1,{frame:.13,ink:'#d9d3c4',bars:[2,5,'#e8e4d8']})]),{ink:sun});loose(PINK,PLAIN,()=>{for(const u of i<2?[.45,3.7,7.1,19.2,22.6,25.85]:[.45,f.long-.45])block(f,u-.42,u+.42,-.2,E-.45,.07)});cornice(f,E,'#8a6250')})
    const g=s,mid=13.15;use({ink:ROOF,kind:SLATE,loose:'roof'},()=>k.polygon([spot(g,mid-4.6,.35,E),spot(g,mid+4.6,.35,E),spot(g,mid,.35,9.6)]));loose('#8a6250',PLAIN,()=>{for(const q of [-1,1])k.beam(spot(g,mid+q*4.8,.4,E),spot(g,mid,.4,9.7),.4,.24)});loose('#c9a878',PLAIN,()=>block(g,mid-.4,mid+.4,7.9,8.9,.42))
    slate([[mid+a-4.6,c-.35,E],[mid+a,c-.35,9.65],[mid+a,60,9.65],[mid+a-4.6,c-.1,E]],[[mid+a+4.6,c-.35,E],[mid+a,c-.35,9.65],[mid+a,60,9.65],[mid+a+4.6,c-.1,E]])
    const levels=[[-.45,E-.1],[1.7,9.4],[1.9,9.5]],q=([o,y])=>[[a+o,c+o,y],[b-o,c+o,y],[b-o,d-o,y],[a+o,d-o,y]];for(let i=0;i<2;i++){const l=q(levels[i]),h=q(levels[i+1]);slate(...l.map((t,j)=>[t,l[(j+1)%4],h[(j+1)%4],h[j]]))}
    const t=q(levels[2]),e=[a+5,(c+d)/2,11.6],g2=[b-5,(c+d)/2,11.6];slate([t[0],t[1],g2,e],[t[3],t[2],g2,e],[t[0],t[3],e],[t[1],t[2],g2]);ridge(e,g2);for(const u of [4.6,21.7])small(s,u,8,[E,1],1.1,1.2)
    // The wooden bridge to the west wing.
    const h=W('s',9.6,16.2,59.2),j=W('n',9.6,16.2,62.2);for(const f of [h,j]){wall(f,6.6,[[f.at(3.3),0,'round',3.6,2.7,.4,'dark']],{ink:STONE,kind:RUBBLE});wall(f.part(0,6.6,.05),6.6,pane(f,3.3,4.3,1.1,1.4,{frame:.1,ink:'#77503f'}),{ink:'#e9e3d6',y0:3.6});beams(f.part(0,6.6,.05),0,6.6,3.6,6.6,line(0,6.6,6),{rails:[.4]})}
    slate([[9.6,58.9,6.5],[16.2,58.9,6.5],[16.2,60.7,8],[9.6,60.7,8]],[[9.6,62.5,6.5],[16.2,62.5,6.5],[16.2,60.7,8],[9.6,60.7,8]])
  }
  /** The chancery: a long house on a wall of rough stone, with the arch of the drive at its end. */
  function chancery(){
    const A=[2.1,67.7],B=[13.6,85.6],D=[20.9,80.9],E0=[9.3,62.8],N=[11,89.4],M=[16.6,93.2],Q=[23.3,89.1],y=4.4,s=(a,b)=>F(L(...a),L(...b))
    // Outer long side, seen from the south-west: left is the far end.
    const w=s(B,A),e=s(E0,D),g=y0=>line(0,w.long,Math.round(w.long/1.25)+1)
    wall(w,1.9,line(2.5,w.long-2,6).flatMap(u=>pane(w,u,.3,.55,.95,{frame:.16,ink:RED,bars:[2,2,'#5c5550']})),{ink:STONE,kind:RUBBLE});wall(e,1.9,line(3,e.long-3,4).flatMap(u=>pane(e,u,.4,.8,1.1,{frame:.14,ink:RED})),{ink:STONE,kind:RUBBLE})
    for(const f of [w,e]){const h=f.part(0,f.long,.14);wall(h,y,line(1.6,h.long-1.6,8).flatMap(u=>pane(h,u,2.75,.8,1.2,{frame:.12,ink:GREY,bars:[2,3,BROWN]})),{ink:WHITE,y0:1.9});loose('#c9b9a0',PLAIN,()=>block(h,0,h.long,1.75,1.98,.16))}
    for(const [a,b] of [[A,E0],[D,B]]){const f=s(a,b);wall(f,y,[],{ink:WHITE});use({ink:WHITE,kind:PLASTER},()=>k.polygon([spot(f,0,0,y),spot(f,f.long,0,y),spot(f,f.long/2,0,8.85)]))}
    const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],r0=mid(A,E0),r1=mid(B,D),up1=(p,o,h)=>[p[0]+o[0],p[1]+o[1],h],ol=[-.42,.27],or=[.42,-.27]
    slate([up1(A,ol,y-.1),up1(B,ol,y-.1),[...r1,8.9],[...r0,8.9]],[up1(E0,or,y-.1),up1(D,or,y-.1),[...r1,8.9],[...r0,8.9]]);ridge([...r0,8.93],[...r1,8.93])
    // The arch house over the drive.
    const c=[N,[19.4,84.2],Q,M],sides=[[c[0],c[1]],[c[1],c[2]],[c[2],c[3]],[c[3],c[0]]];sides.forEach(([a,b],i)=>{const f=s(a,b),h=f.long/2,o=i%2===0;wall(f,1.9,o?[[f.at(h),-.8,'round',Math.min(3.4,f.long-1.6),2.6,1.4,'dark']]:[],{ink:STONE,kind:RUBBLE});if(o)loose(RED,PLAIN,()=>arch(f,h,-.8,.1,1.7,.4,.06,10));const g=f.part(0,f.long,.1);wall(g,y,[h-1.6,h+1.6].flatMap(u=>pane(g,u,2.75,.8,1.2,{frame:.12,ink:GREY,bars:[2,3,BROWN]})),{ink:WHITE,y0:1.9})})
    const o=c.map(p=>{const m0=[17.3,89],l=Math.hypot(p[0]-m0[0],p[1]-m0[1]);return [p[0]+(p[0]-m0[0])/l*.6,p[1]+(p[1]-m0[1])/l*.6]}),t=[17.3,89,9.2],R=q=>[...q,y-.1];slate(...o.map((p,i)=>[R(p),R(o[(i+1)%4]),t]));stack(17.3,88,8,9.9,.7,.7)
  }
  /** The gate house of the 18th century: green timber on rough stone. */
  function gateHouse(){
    const c=[[28.2,121.2],[34.9,117.1],[41.6,127.9],[33.6,132.8]],green='#c3c7a2',pale='#dfe0c8',s=i=>F(L(...c[i]),L(...c[(i+1)%4])),y0=-.7,M=3.6,E=7.2
    for(let i=0;i<4;i++){const f=s(i),h=f.long/2,o=i%2===0;wall(f,M,o?[[f.at(h),y0-.1,'round',3.5,3.4,2,'dark']]:pane(f,h,.8,.9,1.2,{frame:.15,ink:SAND}),{ink:'#b8ae9f',kind:RUBBLE});if(o)loose('#b98374',PLAIN,()=>{arch(f,h,y0,y0+1.6,1.75,.36,.1,12);for(const q of [-1,1])block(f,h+q*2-.28,h+q*2+.28,y0+1.35,y0+1.65,.2)})
      const g=f.part(0,f.long,.06),us=o?[h-2.4,h-.95,h+.95,h+2.4].map(u=>clamp(u,.9,f.long-.9)):line(1.8,f.long-1.8,4);wall(g,E,us.flatMap(u=>pane(g,u,4.85,.85,1.55,{frame:.13,ink:pale,bars:[2,3,'#55524b']})),{ink:green,y0:M});beams(g,0,g.long,M,E,[.1,...us.map((u,j)=>j%2?u+.75:u-.75),g.long-.1],{rails:[.3],ink:pale,w:.14,struts:{0:1,4:-1}});cornice(g,E,'#b9bba0')}
    const m0=[34.6,124.8],q=(t,y)=>c.map(p=>[m0[0]+(p[0]-m0[0])*t,m0[1]+(p[1]-m0[1])*t,y]),lv=[q(1.1,E-.1),q(.95,8.1),q(.86,10.1),q(.858,10.15)];for(let i=0;i<3;i++)slate(...lv[i].map((p,j)=>[p,lv[i][(j+1)%4],lv[i+1][(j+1)%4],lv[i+1][j]]))
    const a=[33.2,122.4,12.3],b=[36,127.1,12.3],t=lv[3];slate([t[0],t[1],a],[t[1],t[2],b,a],[t[2],t[3],b],[t[3],t[0],a,b]);ridge(a,b);stack(34.6,124.8,11.5,13,.8,.6)
    for(const i of [0,2]){const f=s(i).part(0,s(i).long,-.35);for(const u of [f.long/2-1.7,f.long/2+1.7]){loose(pale,PLAIN,()=>{block(f,u-.65,u+.65,7.9,9.75,.15,-.8);block(f,u-.8,u+.8,9.75,9.95,.3)});loose('#46505a',GLASS,()=>block(f,u-.38,u+.38,8.15,9.55,.18));loose('#e4e2d6',PLAIN,()=>{block(f,u-.03,u+.03,8.15,9.55,.2);block(f,u-.38,u+.38,8.85,8.92,.2)})}}
  }
  /** A wall along places [u, v, top] that reaches down to the land outside. */
  const rampart=(path,{thick=1,ink=STONE,cope='#8f887e'}={})=>{for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],f=F(L(a[0],a[1]),L(b[0],b[1])),n=Math.max(1,Math.round(f.long/6));for(let j=0;j<n;j++){const u0=f.long*j/n,u1=f.long*(j+1)/n,y=q=>a[2]+(b[2]-a[2])*q/f.long,g=f.part(u0,u1),low=Math.min(...[u0,u1].flatMap(q=>[.4,3].map(o=>ground(...f.at(q,o)))))-1.5;use({ink,kind:RUBBLE,loose:true},()=>{const p0=[g.at(0),g.at(g.long)],p1=[g.at(0,-thick),g.at(g.long,-thick)],Y=[y(u0),y(u1)],P=([x,z],t)=>[x,t,z];k.quad(P(p0[0],low),P(p0[1],low),P(p0[1],Y[1]),P(p0[0],Y[0]));k.quad(P(p1[1],low),P(p1[0],low),P(p1[0],Y[0]),P(p1[1],Y[1]))});loose(cope,PLAIN,()=>k.beam([...[g.at(0,-thick/2)].map(q=>[q[0],y(u0)+.03,q[1]])[0]],[...[g.at(g.long,-thick/2)].map(q=>[q[0],y(u1)+.03,q[1]])[0]],thick+.16,.16))}}}
  function terraces(){
    rampart([[-2.1,-5,-5.4],[-2.1,-10.7,-5.6],[.9,-11.4,-5.9],[.3,-15.9,-6.1],[4.7,-17.8,-6.2],[18.7,-21,-6.4],[28.3,-23.6,-6.6],[41.3,-26,-6.7],[47.5,-28.4,-6.7]]);rampart([[55.3,-31.4,-6.4],[62,-32.2,-6.3],[87.5,-32,-6.2],[86.9,-.5,-6.2]]);rampart([[65.5,-1.6,-3.2],[76,-1.6,-5]],{thick:1.2});rampart([[76,-1.6,-6],[86.9,-.5,-6]])
    rampart([[50,-3.3,-4.6],[2,-3.3,-4.5],[-2,-1.5,-4.6]].reverse(),{thick:.6,cope:SAND});rampart([[6.2,-6,-6.35],[49.8,-6,-6.35]],{thick:.5,cope:SAND})
    // West side: the drive on its walls, with a vault below.
    rampart([[-9.1,4.6,-5.4],[-15.5,11.4,-5.6],[-17.6,20,-5.9],[-19.9,34.1,-6.2]].reverse(),{thick:.7});rampart([[-18.6,43.2,-.4],[-.3,43,-.4]],{thick:.7});rampart([[2.5,83,-.2],[-19.6,64,-.4],[-22,47,-.4],[-18.6,43.2,-.4]],{thick:.7});rampart([[27,121.6,.4],[15.9,93.4,.4]],{thick:.7})
    const f=W('s',-18.6,-.3,43);loose(STONE,PLAIN,()=>arch(f,f.of(-9),-5.3,-3.7,1.4,.4,.12,10));loose('#2f2b28',DARK,()=>k.polygon([spot(f,f.of(-9)-1.4,.04,-5.3),spot(f,f.of(-9)+1.4,.04,-5.3),...Array.from({length:9},(_,i)=>spot(f,f.of(-9)+Math.cos(i*Math.PI/8)*1.4,.04,-3.7+Math.sin(i*Math.PI/8)*1.4))]))
    // Steps between the terraces, and the long stairs to the town.
    for(let i=0;i<9;i++){solid(box(50.2,55.8,-3.6-i*.36,-3.2-i*.36),-7,-5.05-i*.2,SAND);if(i<2)solid(box(56.4+i*.35,56.75+i*.35,-20,-5),-7,-6.62-i*.14,SAND)}
    const way=[[-20.8,45],[-22.8,37.7],[-24.3,29.8],[-25.5,19.4],[-25.4,9.7],[-23.3,.4],[-20,-9.5],[-15.8,-18.5]];for(let i=1;i<way.length;i++){const [a,b]=[way[i-1],way[i]],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.8);for(let j=0;j<n;j++){const u=a[0]+(b[0]-a[0])*(j+.5)/n,v=a[1]+(b[1]-a[1])*(j+.5)/n,y=ground(...L(u,v));solid(box(u-1.1,u+1.1,v-.42,v+.42),y-.8,y+.12,'#b1a695');if(j%3===0)loose('#4b4d4e',IRON,()=>k.cone(...L(u-1.05,v),.035,.035,y,y+1.05,5));}
      loose('#4b4d4e',IRON,()=>k.beam([...at(a[0]-1.05,a[1],ground(...L(...a))+1.05)],[...at(b[0]-1.05,b[1],ground(...L(...b))+1.05)],.05,.05))}
  }
  function garden(){
    const way=(p,w)=>{for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/2.5),[x,z]=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];use({ink:'#a39c93',kind:PAVING,loose:true},()=>{for(let j=0;j<n;j++){const q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[c,d]=[q(j/n),q((j+1)/n+.06)],P=(m,o)=>{const [X,Z]=L(m[0]+x*o,m[1]+z*o);return [X,ground(X,Z)+.12,Z]};up([P(c,1),P(d,1),P(d,-1),P(c,-1)])}})}},pave=(r,y,ink='#c4b29c',kind=PAVING)=>use({ink,kind,loose:true},()=>k.solid(ring(r),y-.3,y,{under:false})),lawn=(r,y)=>use({ink:'#6f8f45',kind:LEAVES,loose:true},()=>k.solid(ring(r),y-.3,y,{under:false}))
    pave(TERRACE.map(([u,v])=>[u,v]),-6.98,'#b9aa94');pave([[-1.6,-4.6],[-1.6,-1.5],[0,.2],[56,.2],[56,-3],[2,-3]],-4.95,'#b9aa94');solid(ring([[2,-3.2],[50,-3.2],[49.8,-6],[6.2,-6]]),-8,-6.6,'#6b5a41',LEAVES)
    lawn([[7.5,-9.6],[7.5,-14.8],[20,-18.2],[34,-20.8],[47,-22.3],[48.6,-9.6]],-6.8);pave([[58.6,-30.8],[86,-30.8],[85.6,-2.4],[62.6,-5.8],[58.6,-6]],-6.5)
    // Pool of the 1930s, today a shallow sheet of water.
    loose('#b7a48d',PLAIN,()=>k.solid(box(68.8,80,-24,-7.6),-6.6,-6.25));use({ink:'#5b7a80',kind:WATER,loose:true},()=>k.solid(box(69.4,79.4,-23.4,-8.2),-6.4,-6.22,{under:false}))
    // A clipped hedge with arches stands along the lawn, a plain one round the pool.
    const cut=(a,b,holes)=>{const f=F(L(...a),L(...b)),n=holes?Math.round(f.long/5.4):1,e=f.long/n;use({ink:'#4d6a35',kind:LEAVES,loose:true},()=>{for(let i=0;i<n;i++){if(holes){block(f,i*e,i*e+e*.36,-7,-4.6,.45,-.45);block(f,i*e+e*.64,(i+1)*e,-7,-4.6,.45,-.45);block(f,i*e+e*.36,i*e+e*.64,-5.5,-4.6,.45,-.45);for(const s of [-1,1])block(f,i*e+e*(.5+s*.13)-.22,i*e+e*(.5+s*.13)+.22,-5.95,-5.5,.45,-.45)}else block(f,0,f.long,-7,-5.35,.45,-.45)}})}
    cut([5,-16.2],[18.7,-19.4],1);cut([18.7,-19.4],[33,-22.6],1);cut([33,-22.6],[46.6,-26.2],1);cut([59.5,-30.6],[85.8,-30.4]);cut([85.8,-30.4],[85.4,-2.5])
    // Flowers under the palace wall and shrubs against it.
    const bed=['#b8413c','#7a5aa0','#d8c14b','#cfd2c8','#5e7a3c'];for(let i=0;i<150;i++){const u=7+i*.285,v=-3.75-(i*7%5)*.4,[x,z]=L(u,v);loose(bed[(i*3+(i>>2))%5],LEAVES,()=>k.cone(x,z,.24,.1,-6.75,-6.1+(i%3)*.12,5,{under:false}))}
    for(const u of [6,13,18.5,24.5,30,36.5])p.tree(...L(u,-1.7),{h:3,kind:'bush',ink:'#57743c'})
    // Court: gravel, the horse pond and its railing.
    pave([[9.3,18.4],[50,18.4],[50.1,66],[42.6,66],[42.6,57.6],[9.3,57.6]],.05,'#b9aa94');loose('#a99c8b',PLAIN,()=>k.solid(box(16.9,42.7,44,54.6),-.2,.3));use({ink:'#4a625a',kind:WATER,loose:true},()=>k.solid(box(17.7,41.9,44.8,53.8),0,.33,{under:false}))
    const f=[W('s',16.9,42.7,44),W('n',16.9,42.7,54.6),W('w',44,54.6,16.9),W('e',44,54.6,42.7)];loose('#4f4a45',IRON,()=>{for(const g of f){for(const y of [.55,1.25])block(g,0,g.long,y,y+.05,-.05,-.1);for(let u=.1;u<g.long;u+=.45)block(g,u-.02,u+.02,.3,1.3,-.06,-.1)}})
    use({ink:'#a7a099',kind:PAVING,loose:true},()=>up([at(-.4,45.4,-1.27),at(9.9,45.4,.05),at(9.9,48.6,.05),at(-.4,48.6,-1.27)]));for(const v of [45.2,48.6])solid(box(.2,9.4,v,v+.2),-1.4,3.4,'#c9bfae',PLASTER)
    pave(WEST,-1.28,'#a7a099');way([[14,96],[17,88],[21,97],[29,113],[36,127],[43,140]],3.6);way([[19,86],[24,74],[46,71],[47.4,60]],3.2)
  }
  /** The town church of St. Martin below the palace and its Lady chapel. Heights from two photographs. */
  function church(){
    const g=F([8.8,113.4],[51,100.8]),q=(a,o)=>g.at(a,o),P=(a,o,y)=>{const [x,z]=q(a,o);return [x,y,z]},ink='#cfc6b4',tile='#5d636d',R=-15.5,mid=1.1,s0=10.6,n0=-8,e0=g.long-1
    const goth=(f,us,y,h=4.6,w=1.4)=>us.flatMap(u=>pane(f,u,y,w,h,{kind:'pointed',frame:0,bars:[2,5,'#c9c2b2']})),rr=(...r)=>use({ink:tile,kind:SLATE,loose:'roof'},()=>r.forEach(c=>{for(let i=2;i<c.length;i++)up([c[0],c[i-1],c[i]])})),foot=f=>Math.min(ground(...f.at(0)),ground(...f.at(f.long)))-1
    const plain=(f,y,ops=[],o={})=>wall(f,y,ops,{ink,y0:foot(f),...o})
    const S0=F(q(3,s0),q(e0,s0)),N0=F(q(e0,n0),q(3,n0)),W0=F(q(3,n0),q(3,s0)),E0=F(q(e0,s0),q(e0,n0))
    plain(S0,-30.8,goth(S0,line(4,24,5),-36,4.2));plain(N0,-23,goth(N0,line(4,N0.long-4,6),-26.4,2.8));plain(E0,-30.8);plain(W0,-30.8);use({ink,kind:PLASTER},()=>{for(const a of [3,e0])k.polygon((c=>a===3?c:c.reverse())([P(a,n0,-30.8),P(a,s0,-30.8),P(a,mid,R),P(a,n0,-23)]))})
    rr([P(2.7,s0+.6,-31.6),P(e0+.3,s0+.6,-31.6),P(e0+.3,mid,R),P(2.7,mid,R)],[P(2.7,n0-.6,-23.4),P(e0+.3,n0-.6,-23.4),P(e0+.3,mid,R),P(2.7,mid,R)])
    use({ink:'#bdb3a0',kind:PLASTER},()=>{for(const u of [1.5,6.4,11.4,16.4,21.4])m.buttress(S0,u,1,foot(S0),-32.2,{out:1.1,low:2.4})})
    // Choir, the south arm with its timber gable, the slim spire, a turret on the ridge.
    const [cx,cz]=q(e0+1.5,1),r=arc(cx,cz,5.8,g.turn+22.5,g.turn+382.5,8).reverse();r.forEach((a,i)=>{const h=F(a,r[(i+1)%8]);plain(h,-24,goth(h,[h.long/2],-30.5,5))});cupola(cx,cz,[[6.3,-24.1],[.1,-16.2]],{n:8,turn:g.turn+22.5,ink:tile})
    const t=F(q(e0-12.6,14),q(e0-3.6,14)),c=t.long/2;plain(t,-23.6,goth(t,[2.4,t.long-2.4],-32.5,5.6));for(const h of [F(t.at(0,-6),t.at(0)),F(t.at(t.long),t.at(t.long,-6))])plain(h,-23.6);use({ink:'#e2d8c4',kind:PLASTER},()=>k.polygon([spot(t,0,0,-23.6),spot(t,t.long,0,-23.6),spot(t,c,0,-15.6)]));m.gable(t,0,t.long,-23.6,-15.6,{levels:4,ink:'#7a5a45'})
    rr(...[-1,1].map(o=>[spot(t,c+o*(c+.5),.5,-24),spot(t,c,.5,-15.3),spot(t,c,-13,-15.3),spot(t,c+o*(c+.5),-9,-24)]));use({ink:'#bdb3a0',kind:PLASTER},()=>{for(const u of [.6,c,t.long-.6])m.buttress(t,u,1.1,foot(t),-25.5,{out:1.1,low:3})})
    const [sx,sz]=q(.4,1),v=arc(sx,sz,5.6,g.turn+45,g.turn+405,4).reverse();v.forEach((a,i)=>{const h=F(a,v[(i+1)%4]);plain(h,-21.8,goth(h,[h.long/2],-27,3.2,1.2),{ink:'#e9e5da'})});cupola(sx,sz,[[6,-22],[4,-19.6],[2.6,-16.6],[.12,-2.8]],{n:8,turn:g.turn+22.5,ink:tile});vane(sx,sz,-2,1.9,.35)
    const [rx,rz]=q(e0-7.5,mid);loose('#5b5f66',WOOD,()=>{for(const a of arc(rx,rz,.75,0,360,6))k.beam([a[0],R-.5,a[1]],[a[0],R+2,a[1]],.16,.16)});cupola(rx,rz,[[1.25,R+1.9],[.8,R+2.4],[.45,R+2.8],[.1,R+3.8]],{n:6,turn:0,ink:tile})
    for(const u of [8.5,14.5,20.5])for(const y of [-28.6,-22.6]){const d=-(y+30.8)/1.61;loose('#efece4',PLAIN,()=>{const f=S0.part(0,S0.long,d+.1);block(f,u-.75,u+.75,y-.4,y+1.5,0,-1.4);block(f,u-.5,u+.5,y+1.5,y+1.85,0,-1.6)});loose('#46505a',GLASS,()=>block(S0.part(0,S0.long,d+.1),u-.42,u+.42,y,y+1.45,.03))}
    // The Lady chapel stands on its own beside the tower.
    const h=[[-5,-13],[4,-13],[4,-6.6],[-5,-6.6]].map(a=>q(...a)),big=[[-5.5,-13.5],[4.5,-13.5],[4.5,-6.1],[-5.5,-6.1]].map(a=>P(...a,-21.6)),top=[P(-2.6,-9.8,-15.6),P(1.6,-9.8,-15.6)]
    ;[[3,2],[2,1],[1,0],[0,3]].forEach(([a,b])=>{const f=F(h[a],h[b]);plain(f,-21.5,goth(f,f.long>8?[2.3,6.7]:[3.2],-25.4,2.9,1.1),{ink:'#8d7468',kind:RUBBLE})});rr([big[0],big[1],top[1],top[0]],[big[3],big[2],top[1],top[0]],[big[0],big[3],top[0]],[big[1],big[2],top[1]])
  }

  item(['Princes’ wing','Fürstenflügel'],['The south wing joined the older houses into one palace in the Renaissance. Behind the upper windows lie the state rooms, among them the Red Saloon designed by Karl Friedrich Schinkel. From the court a doorway of 1690 to 1720 leads to the great stairs of 1708; two lions hold the arms above it.','Der Südflügel verband in der Renaissance die älteren Häuser zu einem Schloss. Hinter den oberen Fenstern liegen die Prunkräume, darunter der Rote Saal nach Entwurf von Karl Friedrich Schinkel. Vom Hof führt ein Portal aus der Zeit von 1690 bis 1720 zur großen Treppe von 1708, zwei Löwen halten darüber das Wappen.'],princes)
  item(['West wing with the gate','Westflügel mit dem Tor'],['Gate and chancery stood here from the second quarter of the 16th century. The curved gables of the Renaissance fell when the wing was rebuilt between 1690 and 1720. Its baroque hall lies on the first floor.','Tor und Kanzlei standen hier seit dem zweiten Viertel des 16. Jahrhunderts. Die welschen Giebel der Renaissance verschwanden beim Umbau zwischen 1690 und 1720. Im ersten Obergeschoss liegt der Barocksaal.'],west)
  item(['Corner tower','Eckturm'],['A slender eight-sided tower with round-headed windows marks the end of the west wing above the drive.','Ein schlanker achteckiger Turm mit Rundbogenfenstern steht am Ende des Westflügels über der Auffahrt.'],corner)
  item(['Stair tower','Treppenturm'],['The stair tower of the west wing has eight sides and its own door to the court.','Der Treppenturm am Westflügel hat acht Seiten und eine eigene Tür zum Hof.'],stairs)
  item(['Chapel tower','Kapellenturm'],['The round tower is the landmark of Stolberg. The chapel, first recorded in the 14th century, reaches from the medieval tower house into its ground floor under one net vault of the Renaissance. A second round tower to the west was pulled down when the palace became baroque.','Der runde Turm ist das Wahrzeichen Stolbergs. Die im 14. Jahrhundert zuerst erwähnte Kapelle reicht vom mittelalterlichen Wohnturm bis in sein Erdgeschoss, unter einem Netzgewölbe der Renaissance. Ein zweiter runder Turm im Westen wurde beim barocken Umbau abgerissen.'],chapel)
  item(['Tower house','Wohnturm'],['The oldest part that still stands: a medieval tower house of several storeys, later built into the palace. Its steep roof rises above all wings.','Der älteste noch stehende Teil: ein mittelalterlicher Wohnturm mit mehreren Geschossen, der später in das Schloss einbezogen wurde. Sein steiles Dach überragt alle Flügel.'],keep)
  item(['Kitchen wing','Küchenflügel'],['The east wing held the kitchens. Its upper storey is timber-framed. The ochre plaster and the red stone are those from before the restoration.','Der Ostflügel nahm die Küchen auf. Sein Obergeschoss ist Fachwerk. Ockerfarbener Putz und roter Stein stammen aus der Zeit vor der Restaurierung.'],kitchen)
  item(['Northern extension','Nördlicher Anbau'],['A new white building continues the kitchen wing. Its windows are not measured here, they are estimated.','Ein weißer Neubau setzt den Küchenflügel fort. Seine Fenster sind hier nicht gemessen, sondern geschätzt.'],north)
  item(['Clock tower','Uhrturm'],['A stair tower of the 16th century between the kitchen wing and the princes’ wing. The dormers with the clocks and the open lantern came back with the restoration.','Ein Treppenturm des 16. Jahrhunderts zwischen Küchen- und Fürstenflügel. Die Gauben mit den Uhren und die offene Laterne kehrten mit der Restaurierung zurück.'],clock)
  item(['Garden pavilion','Gartenpavillon'],['A “pleasure house with a Welsh cap” on the stump of a tower that was ordered in 1549. In the 1930s its timber walls were replaced by masonry, only the roof is old.','Ein „Lusthaus mit Welscher Haube“ auf dem Stumpf eines Turms, der 1549 in Auftrag gegeben wurde. In den 1930er Jahren ersetzte man seine Fachwerkwände durch Mauerwerk, nur das Dach ist alt.'],pavilion)
  item(['House at the horse pond','Haus an der Schwemme'],['A plastered timber house of the 18th century closes the court to the north. Horses were watered and washed in the basin before it.','Ein verputzter Fachwerkbau des 18. Jahrhunderts schließt den Hof nach Norden ab. Im Becken davor wurden die Pferde getränkt und gewaschen.'],pond)
  item(['Chancery','Kanzlei'],['The office of the counts stands on a wall of rough stone. The drive passes under the arch at its end.','Die Kanzlei der Grafen steht auf einer Mauer aus Bruchstein. Die Auffahrt führt durch den Bogen an ihrem Ende.'],chancery)
  item(['Gate house','Torhaus'],['The gate house of the 18th century carries green timber-framing and a mansard roof over a massive ground floor.','Das Torhaus des 18. Jahrhunderts trägt über einem massiven Untergeschoss grünes Fachwerk und ein Mansarddach.'],gateHouse)
  item(['Terraces','Terrassen'],['The great wall towards the town was rebuilt in 1549 with a tower at its corner. Lawn, clipped hedges and the pool were laid out in the 1930s.','Die große Mauer zur Stadt wurde 1549 mit einem Turm an der Ecke wieder aufgebaut. Rasen, geschnittene Hecken und das Becken entstanden in den 1930er Jahren.'],terraces)
  garden()
  item(['St. Martin’s Church','Kirche St. Martini'],['The town church below the palace, drawn in simple shapes.','Die Stadtkirche unter dem Schloss, in einfachen Formen gezeichnet.'],church)

  const tree=(u,v,h,kind='round',ink)=>p.tree(...L(u,v),{h,kind,...ink&&{ink}}),inks=['#56713a','#4a6433','#648044','#5c7538']
  for(let i=0;i<34;i++)tree(-3+i*2.8,-35-(i*7%5)*2.4+(i<16?(16-i)*.85:0),4+i*5%6,i%4?'round':'bush',inks[i%4])
  for(let i=0;i<26;i++){const v=3+i*1.6;tree(-11-(i*5%4)*2.4-(v>12?5:0),v,1.6+i%3*.6,'bush',inks[i%4])}
  for(let i=0;i<26;i++)tree(-31-(i*5%6)*3,-14+i*3.6,7+i*3%7,i%5?'round':'fir',inks[i%4])
  for(let i=0;i<26;i++)tree(71+(i*5%4)*3,4+i*3.4,6+i*3%6,'round',inks[i%4])
  for(const [u,v,h] of [[-10.5,2,5],[-4,-3.2,4.5],[-7,-5,5.5]])tree(u,v,h,'round','#5b7639')
  for(const [u,v,h] of [[48,118,13],[52,108,11],[22,132,14],[46,132,12]])tree(u,v,h,'round',u===22?'#6a3f3a':'#56713a')
  for(const [u,v,t,c] of [[27,24,40,'#46607a'],[29.5,25,200,'#8a3d34'],[20,33,120,'#5a5f70'],[63,-9,60,'#b08a3a'],[64.5,-10,250,'#6a7a42'],[25,-12,320,'#8a3d34'],[-9,52,90,'#46607a']])p.person(...L(u,v),t,{coat:c})
}

const near=(x,z)=>{const [u,v]=own(x,z);return gap(HILL,u,v)<13||u>-34&&u<-12&&v>-24&&v<46||Math.hypot(x-30,z-114)<27}
export const castle=inValley(town,{river:-70,ground:'#7d8559',flat:[['#96533f',TILES],['#8a4d3c',TILES],['#a05c46',TILES],['#55585f',SLATE]],walls:['#e5dfd2','#d8cdb6','#ece8de','#c9b49a','#dcd2bd','#b9a48c'],roofs:[['#9c5641',TILES],['#8d4f3e',TILES],['#a65f48',TILES],['#844a3a',TILES],['#55585f',SLATE]]},{
  id:'stolberg',name:['Stolberg Palace','Schloss Stolberg'],place:['Stolberg in the Harz, Saxony-Anhalt','Stolberg im Harz, Sachsen-Anhalt'],spot:[10.95415,51.57487],near:30,zero:342,office:'ie',park:160,reach:210,
  look:{wall:[WHITE,PLASTER],trim:GREY,roof:[ROOF,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[190,38],level:[[[[-150,-150],[150,-150],[150,150],[-150,150]],land]],clear:near,mini:{view:[at(35,20,2),165,28,240],foot:-10},table:[...L(34,24),63,165],more,
  about:['The ground plan follows the map of today. Heights and windows were read from photographs solved against that plan, on the town side to about 20 cm, elsewhere to about half a metre. No open survey of the hill could be used: the levels of terraces and slopes are estimated, and so are the windows of the northern extension. The kitchen wing and the clock tower are drawn in the ochre they had in photographs of the restoration.','Der Grundriss folgt der heutigen Karte. Höhen und Fenster wurden aus Fotos an diesem Grundriss gemessen, zur Stadt hin auf etwa 20 cm genau, sonst auf etwa einen halben Meter. Eine offene Vermessung des Bergs war nicht nutzbar: Die Höhen von Terrassen und Hängen sind geschätzt, ebenso die Fenster des nördlichen Anbaus. Küchenflügel und Uhrturm tragen das Ocker, das Fotos aus der Zeit der Restaurierung zeigen.'],
  stages:[[2025,['Today','Heute'],['The palace with its white wings restored, above the old town.','Das Schloss mit den restaurierten weißen Flügeln über der Altstadt.']]],
  home:[at(32,0,0),158,17,150],
  sights:[[['Court and doorways','Hof und Portale'],at(28,18,3),318,7,30],[['Clock tower','Uhrturm'],at(47,21,13),290,5,38],[['Chapel tower','Kapellenturm'],at(56,0,9),128,4,56],[['Garden pavilion','Gartenpavillon'],at(50,-26,-5),165,8,40],[['Gate of the palace','Schlosstor'],at(2,50,3),238,7,44],[['Gate house','Torhaus'],at(34,124,4),160,6,34],[['Above the town church','Über der Stadtkirche'],[30,-14,80],208,7,120],[['Court from above','Hof von oben'],at(28,34,0),325,38,105]],
  story:[
    ['A count of Stolberg is first named in 1210. The core of the castle on the ridge above the town grew between the 12th and the 15th century. Its keep, 11 metres across with walls up to 2.9 metres thick, was found again under the forecourt in 2013.','Ein Graf von Stolberg wird zuerst 1210 genannt. Der Kern der Burg auf dem Bergrücken über der Stadt entstand zwischen dem 12. und dem 15. Jahrhundert. Ihr Bergfried, 11 Meter im Durchmesser und mit bis zu 2,9 Meter dicken Mauern, wurde 2013 unter dem Vorhof wiederentdeckt.'],
    ['Juliana of Stolberg, born here in 1506, married Count William of Nassau. As the mother of William of Orange she is honoured as an ancestor of the Dutch royal house.','Juliana von Stolberg, 1506 hier geboren, heiratete Graf Wilhelm von Nassau. Als Mutter Wilhelms von Oranien gilt sie als Ahnfrau des niederländischen Königshauses.'],
    ['From 1539 to the end of the 1540s the castle became a Renaissance palace of three wings around a wide court, after plans by Andreas Günther.','Von 1539 bis zum Ende der 1540er Jahre wurde aus der Burg nach Plänen von Andreas Günther ein Renaissanceschloss mit drei Flügeln um einen weiten Hof.'],
    ['Around 1690 Count Christoph Ludwig began to turn it into a baroque residence; his son Christoph Friedrich finished the work. Old defences became gardens.','Um 1690 begann Graf Christoph Ludwig den Umbau zur barocken Residenz, sein Sohn Christoph Friedrich schloss ihn ab. Aus Wehranlagen wurden Gärten.'],
    ['The princes of Stolberg-Stolberg were expropriated in 1945 and the palace became a holiday home. The German Foundation for Monument Protection has owned it since 2002 and restores it step by step.','1945 wurden die Fürsten zu Stolberg-Stolberg enteignet, das Schloss wurde Ferienheim. Seit 2002 gehört es der Deutschen Stiftung Denkmalschutz, die es Schritt für Schritt restauriert.']],
  sources:[['Deutsche Stiftung Denkmalschutz: Schloss Stolberg','https://www.denkmalschutz.de/denkmal/schloss-harz.html'],['Burgenwelt: Stolberg','https://burgenwelt.org/deutschland/stolberg/burgenwelt-stolberg-deutschland.pdf'],['Alle Burgen: Schloss Stolberg','https://www.alleburgen.de/bd.php?id=26400']]
})
