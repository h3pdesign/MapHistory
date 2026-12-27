import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,EARTH,GLASS,grow,IRON,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 is the court. T is the plan of the fortress: u to the east, v to the south,
// turned by 7 degrees; the chapel W stands exactly east to west.
const T=turned(0,0,97),W=turned(0,0,90),{P,box}=T
const STONE='#ebe3cd',TRIM='#efe8d6',OLD='#e2d9c1',WORN='#cfc3a6',FOOT='#968c79',SLATES='#6c7178',WARM='#e8d9b4',LEAD='#a7b0b6',TILE='#9c6a55',VOID='#2f3032',GRASS='#7f8a55',PAVE='#cfc5af',PLASTERY='#e9dfc9'
const BARE=[[[-150,-250],[40,-250],[180,-240],[175,250],[-190,250],[-190,-40],[-150,-40]]]
const NOTREES=[[[-84,-203],[146,-172],[112,238],[-142,205],[-133,82],[-162,72],[-147,-34],[-106,-38]]]
// The moats: rings in u and v with their depth.
const MOAT=[[-8.3,[-109.5,-180.5],[116.5,-180.5],[115.5,20],[113,209],[-110.5,208.5],[-110.5,87],[-86,87],[-86,176.2],[88,176.2],[90,-152],[-84.5,-152],[-84.5,-17],[-109,-15]],[-11,[-144.5,-14.5],[-42.3,-19.5],[-38.8,86.6],[-144.5,86.6]]].map(([y,...r])=>[r.map(q=>P(...q)),y])
const yard=clearOf(NOTREES)
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
const sides=({F})=>({N:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),S:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),E:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),W:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const {N,S,E,W:We}=sides(T),row=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(n>1?i/(n-1):.5))

function more(k,ground){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  moats(k,m,o,t,ground);keep(k,m,o,t);shirt(k,m,o,t);gatehouse(k,m,o,t);curtain(k,m,o,t);village(k,m,o,t);wood(k,m,o,t);arcades(k,m,o,t);pavilions(k,m,o,t);chapel(k,m,o,t);barracks(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m,spot=(f,u,out,y)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  const slits=(f,us,y,h=1.2,w=.14)=>loose(VOID,PLAIN,()=>{for(const u of us)block(f,u-w/2,u+w/2,y,y+h,.02)})
  const holes=(f,us,y,w=.7,h=1.1,back='dark')=>us.map(u=>[f.at(u),y,'rect',w,h,.4,back])
  /** Stones in three steps that carry a walk. */
  const consoles=(f,y,{a=0,b=f.long,out=.6,h=1.2,w=.34,every=.9}={})=>{const n=Math.max(1,Math.round((b-a)/every));loose(STONE,PLAIN,()=>{for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n;block(f,u-w/2,u+w/2,y,y+h+.01,out,-.05,out*.25)}})}
  const cornice=(f,y,{out=.35,a=0,b=f.long,h=.45}={})=>loose(TRIM,PLAIN,()=>{block(f,a,b,y-h,y-h*.4,out*.5);block(f,a,b,y-h*.4,y,out,-.1,out*.7)})
  /** A pointed window in mouldings; tracery with n lights. */
  const pointed=(f,u,y,w,h,{deep=.5,ink=TRIM,rings=[.12],n=0,back='pane',hood=true}={})=>{
    const s=y+h-w*.86,p=(a,e)=>{const r=w+e,t=a*Math.acos(w/2/r);return [-w/2+r*Math.cos(t),s+r*Math.sin(t)]},q=w>2?6:3
    loose(ink,PLAIN,()=>{
      for(const e of rings)for(const d of [-1,1]){for(let i=0;i<q;i++){const [a,b]=p(i/q,e),[c,g]=p((i+1)/q,e);k.beam(spot(f,u+d*a,.02+e*.3,b),spot(f,u+d*c,.02+e*.3,g),.2,.2)}if(hood)block(f,u+d*(w/2+e)-.1,u+d*(w/2+e)+.1,y,s,.1+e*.3)}
      if(n>1){const l=w/n,e=s-l*.25;for(let i=1;i<n;i++)block(f,u-w/2+i*l-.06,u-w/2+i*l+.06,y,e+.5,-.16,-deep+.05);const g=f.part(0,f.long,-.2);for(let i=0;i<n;i++)m.arch(g,u-w/2+(i+.5)*l,e,e,l/2-.06,.09,.08,5);const r=w*(n>2?.19:.2);if(n>2)for(const d of [-1,1])m.arch(g,u+d*w*.24,s+w*.08,s+w*.08,w*.15,.08,.08,8,0,360);m.arch(g,u,s+w*(n>2?.42:.32),s+w*(n>2?.42:.32),r,.09,.08,10,0,360)}
    })
    return [[f.at(u),y,'pointed',w,h,deep,back]]
  }
  /** Crocketed gable drawn flat before a wall. */
  const wimperg=(f,u,y,half,top,{out=.18,holes:eyes=true}={})=>loose(TRIM,PLAIN,()=>{for(const d of [-1,1]){k.beam(spot(f,u+d*half,out,y),spot(f,u,out,top),.26,.26);for(let i=1;i<5;i++){const t=i/5,[a,b,c]=spot(f,u+d*(half*(1-t)+.14),out,y+(top-y)*t);k.cone(a,c,.13,.04,b,b+.34,4)}}const [a,b,c]=spot(f,u,out,top);k.cone(a,c,.09,.2,b-.1,b+.5,6);k.cone(a,c,.2,.03,b+.5,b+1.1,6);if(eyes)m.arch(f,u,y+(top-y)*.5,y+(top-y)*.5,half*.24,.1,out,8,0,360)})
  /** A gothic pinnacle: shaft, leaves and a spike. */
  const pinnacle=([x,z],y,h,r=.4)=>loose(TRIM,PLAIN,()=>{k.cone(x,z,r,r,y,y+h*.36,4);k.cone(x,z,r*1.35,r*1.2,y+h*.34,y+h*.4,4);k.cone(x,z,r*.95,.05,y+h*.4,y+h,4,{under:false});for(let i=0;i<3;i++){const t=.5+i*.14;k.cone(x,z,r*(1.2-i*.3),r*.3,y+h*t,y+h*(t+.05),4)}k.cone(x,z,.06,.18,y+h*.96,y+h*1.02,5);k.cone(x,z,.18,.02,y+h*1.02,y+h*1.08,5)})
  /** A balustrade of pierced stone. */
  const pierced=(f,y,{a=0,b=f.long,out=0,h=1.05,step=.72}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/step)),s=(b-a)/n;block(f,a,b,y,y+.16,out+.08,out-.18);block(f,a,b,y+h-.16,y+h,out+.1,out-.2);for(let i=0;i<=n;i++){const u=Math.min(b-.1,a+i*s);block(f,u-.06,u+.06,y+.1,y+h-.1,out,out-.12);if(i<n)m.arch(f.part(0,f.long,out-.06),u+s/2,y+h*.52,y+h*.52,s*.28,.07,.03,4,0,360)}})
  /** A slope of stone from a foot [x, z] line at y0 to a head line at y1. */
  const slope=(a,b,c,d,y0,y1,ink=FOOT,kind=RUBBLE)=>k.using({ink,kind},()=>k.quad(at(a,y0),at(b,y0),at(c,y1),at(d,y1)))
  /** A roof over a box of T with the ridge north to south. hips: how far the ridge ends lie inside. */
  const ridge=(u0,v0,u1,v1,y,top,{n=0,s=0,...own}={})=>{const c=(u0+u1)/2;o.hip([P(u1,v0),P(u1,v1),P(u0,v1),P(u0,v0)],P(c,v0+n),P(c,v1-s),y,top,{gables:[n?0:1,s?0:1],over:.2,...own})}
  /** A wall with round holes one sees through. arcs: [middle, half width, sill, spring]. */
  const arcade=(f,y0,y1,arcs,th=1,ink=STONE)=>{const L=f.long,ring=([c,r,b,s])=>{const h=[[c-r-L/2,b],[c+r-L/2,b]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;h.push([c+Math.cos(t)*r-L/2,s+Math.sin(t)*r])}return h};k.using({ink,kind:ASHLAR},()=>k.plate(f.frame(L/2,-th/2),[[-L/2,y0],[L/2,y0],[L/2,y1],[-L/2,y1]],arcs.map(ring),th))}
  return {spot,slits,holes,consoles,cornice,pointed,wimperg,pinnacle,pierced,slope,ridge,arcade}
}

/** Walls of the moats with their banks, the bridges and the floor of the inner ward. */
function moats(k,m,o,{arcade},ground){
  const {loose}=m,line=(list,foot,{deep=3.4,rail=.85}={})=>{for(let i=0;i<list.length-1;i++){const f=face(P(...list[i]),P(...list[i+1])),n=Math.max(1,Math.round(f.long/24));for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,[x,z]=f.at((a+b)/2,-5),y=Math.max(-2.4,Math.min(1.4,ground(x,z)));const q=(c,d)=>[f.at(a-(j?0:.6),c),f.at(b+(j<n-1?0:.6),c),f.at(b+(j<n-1?0:.6),d),f.at(a-(j?0:.6),d)]
    k.using({ink:WORN,kind:RUBBLE},()=>k.solid(q(0,-deep),foot-2,y,{top:[GRASS,CLOTH]}));if(rail){k.using({ink:OLD,kind:ASHLAR},()=>k.solid(q(.02,-.6),y-.1,y+rail));loose(TRIM,PLAIN,()=>k.solid(q(.12,-.72),y+rail-.02,y+rail+.16))}}}}
  // Faces look into the moat.
  line([[-109,-15],[-109.5,-180.5],[1.8,-180.5]],-8.3);line([[9.2,-180.5],[116.5,-180.5],[115.7,12.8]],-8.3);line([[115.5,21],[114,160]],-8.3);line([[114,167],[113,209],[8,208.8]],-8.9);line([[-6,208.8],[-110.5,208.5],[-110.5,88.4]],-8.9)
  line([[-38.8,86.8],[-144.5,86.6],[-144.5,-14.5],[-42.3,-19.5]],-11,{deep:2.6,rail:.5});line([[-42.3,-19.5],[-40.6,25]],-11,{deep:2.6,rail:.5});line([[-39.9,47],[-38.8,86.8]],-11,{deep:2.6,rail:.5})
  k.using(story(['Bridges','Brücken'],['Today bridges cross the dry moat at the Village Tower, at the Wood Gate and on the east side. The outer wall of the moat measures about 389 by 227 m.','Heute führen Brücken am Dorfturm, am Waldtor und an der Ostseite über den trockenen Graben. Die Außenmauer des Grabens misst rund 389 mal 227 m.']),()=>{
    const bridge=(f,w,y,arcs,rail=.95)=>{arcade(f,-9.6,y,arcs,w);for(const s of [0,-w+.4])k.solid([f.at(0,s),f.at(f.long,s),f.at(f.long,s-.4),f.at(0,s-.4)],y-.1,y+rail);loose(PAVE,PAVING,()=>k.lid([f.at(0,-.4),f.at(f.long,-.4),f.at(f.long,-w+.4),f.at(0,-w+.4)],y+.03))}
    bridge(We(2.4,-183,-162),6.4,-.1,[[5,2.2,-8.4,-4.6],[11.5,2.2,-8.4,-4.6],[17.4,1.7,-8.4,-4.2]]);bridge(S(21.2,99,118),6.6,-.1,[[4.6,2.3,-8.4,-5],[10.6,2.3,-8.4,-5]]);bridge(S(167,89,117),5,-.6,[[5,2.2,-8.6,-5],[11,2.2,-8.6,-5],[17,2.2,-8.6,-5]])
    // The bridge of the Wood Gate opens like a funnel.
    k.solid([P(-1.4,189),P(4.4,189),P(4.6,201),P(9.5,211),P(-7,211),P(-1.7,201)],-10,-.15,{top:[PAVE,PAVING]});for(const l of [[[-1.4,190],[-1.7,201],[-7,209]],[[4.4,190],[4.6,201],[9.5,209]]])for(let i=0;i<2;i++){const f=face(P(...l[i]),P(...l[i+1]));m.balustrade(f,0,f.long,-.15,{h:1.05,step:.6,every:4,ink:TRIM})}
    for(const [a,b] of [[9.5,38],[-36,-7]]){const f=S(210,a,b);m.balustrade(f,0,f.long,-.6,{h:1.05,step:.65,every:3.4,ink:TRIM})}
  })
}

const KT=[[-101.3,27.7],[-87.2,27.7],[-87.2,41.5],[-101.3,41.5]],KB=[-102.4,26.6,-86.1,42.6]
function keep(k,m,o,{spot,slits,holes,consoles,cornice,pointed}){
  const {loose,block}=m,[a,b,c,d]=KB,ring=(y,out,h=.24)=>loose(TRIM,PLAIN,()=>{for(const q of KT){const [x,z]=P(...q);k.cone(x,z,3.3,3.3+out,y-h,y,28)}for(const f of [N(b,a,c),S(d,a,c),E(c,b,d),We(a,b,d)])block(f,2,f.long-2,y-h,y,out)})
  k.using(story(['Keep of Charles V','Donjon Karls V.'],['The great tower was begun under John II in 1361 and finished under his son Charles V about 1370. It is 50 m high, with walls more than 3 m thick and a round tower on each corner. Later it served as a prison for centuries.','Der große Turm wurde 1361 unter Johann II. begonnen und um 1370 unter seinem Sohn Karl V. vollendet. Er ist 50 m hoch, seine Mauern sind über 3 m dick, an jeder Ecke steht ein Rundturm. Später diente er jahrhundertelang als Gefängnis.']),()=>{
    const fs=[N(b,a,c),E(c,b,d),S(d,a,c),We(a,b,d)],O=[]
    // Windows of the body: north, east, south, west.
    fs.forEach((f,i)=>{const h=f.long/2
      if(i===1){for(const y of [9.2,20.6])for(const s of [-2.1,1.6])O.push(...pointed(f,h+s,y,.75,1.9));O.push(...holes(f,[h-2,h+1.9],31.4,.75,1.2),...holes(f,[h+.4],2,1.1,2.4,'door'))}
      if(i>1){O.push(...pointed(f,h,16.6,2.1,6.2,{deep:.7,rings:[.15,.45]}));loose(TRIM,PLAIN,()=>{block(f,h-.08,h+.08,16.6,21.6,-.2,-.6);block(f,h-1,h+1,19.4,19.56,-.2,-.6)});O.push(...pointed(f,h,8.4,1.7,3.6));O.push(...holes(f,i===2?[h-1.7,h+1.7]:[h-1.9,h+1.4],31.4,.75,1.2),...holes(f,[h-1],1.6,.7,1.1))}
      if(!i)O.push(...pointed(f,3,17,1.2,3.4),...holes(f,[2.6,5],31.4,.75,1.2))
      const u=f.part(0,f.long,-.8);loose(VOID,PLAIN,()=>{for(const s of [-2,1.7])block(u,h+s-.35,h+s+.35,40.6,41.7,.03)});loose(TRIM,PLAIN,()=>{for(const s of [-2,1.7])block(u,h+s-.5,h+s+.5,40.4,40.6,.1)})})
    k.solid(box(a,b,c,d),-1.6,36,{openings:O})
    for(const [i,q] of KT.entries()){
      const [x,z]=P(...q),away=[315,45,135,225][i]+7,list=i===1||i===2?[[away-45+(i===2?90:0)-14,.75],[away-45+(i===2?90:0)+16,.75]]:[[away,.75]],R=drum(x,z,3.3,list.map(([e])=>[e,1.15]),30),W=[]
      for(const [e] of list){const f=side(x,z,3.3,e,1.15);for(const y of i===1||i===2?[8.8,20.8]:[20.8])W.push(...pointed(f,.575,y,.62,2.1))}
      k.solid(R,-1.6,36,{openings:W});k.using({ink:STONE},()=>k.cone(x,z,3.62,3.55,-1.6,6.3,30));loose(TRIM,PLAIN,()=>k.cone(x,z,3.72,3.32,6.1,6.75,30))
      for(const e of [-50,0,50])slits(side(x,z,3.31,away+e,.6),[.3],31,2)
      // Two crowns: the walk below, the platform on top.
      k.corbels(round(x,z,3.3,36),34.3,{out:.68,high:1.15,wide:.34,every:.8});k.solid(round(x,z,4,32),35.4,37.3);loose(TRIM,PLAIN,()=>{k.cone(x,z,4.02,4.16,35.4,35.6,32);k.cone(x,z,4.02,4.14,37.2,37.4,32)})
      k.solid(round(x,z,3,28),36,47.2);k.corbels(round(x,z,3,30),46.1,{out:.34,high:.7,wide:.24,every:.55});k.solid(round(x,z,3.34,30),46.7,48.3);loose(TRIM,PLAIN,()=>{k.cone(x,z,3.36,3.46,46.7,46.86,30);k.cone(x,z,3.36,3.48,48.2,48.4,30)});loose('#bcb8ac',PLAIN,()=>k.cone(x,z,2.95,.1,48.42,48.75,24))
      for(const e of [-42,40]){const f=side(x,z,3.02,away+e,.8);loose(VOID,PLAIN,()=>block(f,.08,.72,40.6,41.7,.02));loose(TRIM,PLAIN,()=>block(f,0,.8,40.42,40.6,.08))}
      // Spouts.
      for(const e of [-20,60]){const f=side(x,z,4,away+e,.5);loose(TRIM,PLAIN,()=>k.beam(spot(f,.25,-.1,36.4),spot(f,.25,1.1,36.55),.24,.2))}
    }
    ring(14.6,.3);ring(6.5,.2)
    for(const f of fs){consoles(f,34.3,{a:3,b:f.long-3,out:.68,h:1.15,every:.8});k.solid([f.at(2,.7),f.at(f.long-2,.7),f.at(f.long-2,-.2),f.at(2,-.2)],35.4,37.3);loose(TRIM,PLAIN,()=>{block(f,2,f.long-2,35.4,35.6,.86);block(f,2,f.long-2,37.2,37.4,.84)});const u=f.part(2,f.long-2,-.8);consoles(u,46.1,{out:.34,h:.7,every:.55,w:.24});k.solid([u.at(0,.36),u.at(u.long,.36),u.at(u.long,-.6),u.at(0,-.6)],46.7,48.2);cornice(u,48.35,{out:.5,h:.2})}
    k.solid(box(a+.8,b+.8,c-.8,d-.8),36,47.5,{top:['#a9b0b0',CLOTH]});k.solid(box(-96.4,31.4,-91.6,36.6),47.4,48.7,{top:['#8f979a',CLOTH]})
    {const [x,z]=P(-90.6,40.2);k.solid(round(x,z,1.45,6,20),36,50.2);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.5,1.75,49.7,50.1,6);k.cone(x,z,1.7,1.7,50.1,50.5,6)});const [p,q]=P(-93.6,35);loose('#83888b',IRON,()=>k.cone(p,q,.07,.03,48,58,6))}
  })
  k.using(story(['Latrine tower','Abtrittturm'],['A slender annexe on the north side took the latrines of all floors.','Ein schlanker Anbau an der Nordseite nahm die Abtritte aller Geschosse auf.']),()=>{
    const f=N(18.6,-103.4,-96.4),e=E(-96.4,18.6,27),w=We(-103.4,18.6,27);k.solid(box(-103.4,18.6,-96.4,27),-1.6,39.6,{openings:[...holes(e,[4],10,.7,1.8),...holes(e,[4],20,.7,1.3),...holes(e,[4],31,.6,1.1),...holes(w,[4],22,.6,1.2),...holes(f,[2,5],35.5,.6,1)]})
    for(const u of [1.2,3.5,5.8]){const [x,z]=f.at(u,0);k.solid(round(x,z,.72,12),-1.6,33);loose(TRIM,PLAIN,()=>{k.cone(x,z,.74,.92,14.3,14.6,12);k.cone(x,z,.85,.72,32.9,33.5,12)})}
    for(const u of [-103.1,-96.7]){const [x,z]=P(u,18.9);k.using({ink:STONE},()=>k.cone(x,z,.4,1.55,31.6,33.2,18));k.solid(round(x,z,1.55,18),33.2,40.4);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.57,1.72,33.1,33.35,18);k.cone(x,z,1.57,1.85,39,39.5,18);k.cone(x,z,1.84,1.84,39.5,40.55,18)})}
    for(const g of [f,e,w]){cornice(g,39.5,{out:.35});block(g,0,g.long,39.4,40.4,.3,-.3);cornice(g,40.55,{out:.45,h:.2});o.lines(g,[[14.35,.25,.2],[33.1,.2,.1]])}
  })
}

const S4=[[-121.8,8.6],[-65.2,5.8],[-63.6,63.9],[-121.8,63.4]]
/** The wall around the keep with its covered walk. */
function shirt(k,m,o,{spot,slits,holes,consoles,slope}){
  const {loose,block}=m,c=S4.map(q=>P(...q)),fs=[face(c[1],c[0]),face(c[2],c[1]),face(c[3],c[2]),face(c[0],c[3])]
  k.using(story(['Wall of the keep','Mantelmauer des Donjons'],['The keep has a fortress of its own: a square of walls with a roofed walk on corbels, standing on a sloping foot in a moat 11 m deep.','Der Donjon hat eine eigene Festung: ein Mauerviereck mit überdachtem Wehrgang auf Konsolen, das auf einem schrägen Sockel in einem 11 m tiefen Graben steht.']),()=>{
    // Sloping foot.
    const low=[[-130.6,.6],[-56.6,-2.6],[-54,72.8],[-130.6,72.4]].map(q=>P(...q)),up=[[-121.9,8.4],[-65,5.6],[-63.4,64.1],[-121.9,63.6]].map(q=>P(...q))
    for(const [i,j] of [[1,0],[2,1],[3,2],[0,3]]){slope(low[i],low[j],up[j],up[i],-9.6,-3.4,'#847d70');k.using({ink:WORN,kind:RUBBLE},()=>k.quad(at(low[i],-13),at(low[j],-13),at(low[j],-9.6),at(low[i],-9.6)))}
    fs.forEach((f,i)=>{
      const L=f.long,front=i===1,gaps=front?[[0,f.long-36.2+.2],[f.long-22.6,f.long]].map(([p,q])=>[Math.max(0,p),q]):[[0,L]]
      // On the side of the gate the wall leaves room for its towers; v 28 to 43.
      const parts=front?[[0,64-43.6],[64-27.6,L]]:gaps
      for(const [p,q] of parts){
        const w=q-p,g=f.part(p,q),n=Math.round(w/4.6),us=Array.from({length:n},(_,j)=>(j+.5)*w/n),O=front?holes(g,[w*.35,w*.72],1.6,.6,1):holes(g,us,4.4,.95,.75)
        k.using({ink:front?OLD:'#c6af96',kind:RUBBLE},()=>k.solid([g.at(0),g.at(w),g.at(w,-3.2),g.at(0,-3.2)],-9,7.2,{openings:O}))
        // Chains of dressed stone in the rubble.
        loose(STONE,PLAIN,()=>{for(let j=1;j<n;j++){const u=j*w/n;for(let y=-3,q=0;y<6.9;y+=.62,q++)if((j*5+q*3+i)%7)block(g,u-.55-(j*3+q*5)%4*.2,u+.55+(j*7+q*3)%5*.18,y,y+.58,.03)}});if(!front)slits(g,row(1.5,w-1.5,Math.round(w/2.3)),-3,2.6,.1);else slits(g,row(3,w-3,4),-2.6,1.1)
        consoles(g,7,{out:.62,h:1.15,every:.95,w:.42});const h=g.part(0,w,.62),m2=Math.round(w/3.5);k.solid([h.at(0),h.at(w),h.at(w,-.8),h.at(0,-.8)],8.1,10.8,{openings:holes(h,Array.from({length:m2},(_,j)=>(j+.5)*w/m2),9.55,.85,1.05)});o.lines(h,[[8.1,.2,.08],[9.3,.14,.08]])
        // Inner side of the walk with posts, and the roof.
        k.solid([g.at(0,-2.5),g.at(w,-2.5),g.at(w,-3.2),g.at(0,-3.2)],7.1,8.2);loose('#6d5a47',WOOD,()=>{for(let u=.4;u<w;u+=3.2)k.beam(spot(g,u,-2.8,8.1),spot(g,u,-2.8,10.7),.22,.22);k.beam(spot(g,0,-2.8,10.7),spot(g,w,-2.8,10.7),.24,.24)});loose('#cbbfa6',PAVING,()=>k.lid([g.at(0),g.at(w),g.at(w,-2.6),g.at(0,-2.6)],7.3))
        o.hip([g.at(0,.6),g.at(w,.6),g.at(w,-3.1),g.at(0,-3.1)],g.at(0,-1.25),g.at(w,-1.25),10.8,13.3,{over:.16,gables:[1,1]})
      }
    })
    // Turrets on the corners.
    for(const [u,v] of [[-120,10.4],[-66.7,7.6],[-65.2,62.2],[-120,61.6]]){const [x,z]=P(u,v);k.using({ink:STONE},()=>k.cone(x,z,2.1,2.55,6.6,8,20));k.solid(round(x,z,2.4,20),7.9,14);loose(TRIM,PLAIN,()=>{k.cone(x,z,2.42,2.56,7.9,8.15,20);k.cone(x,z,2.42,2.7,13.7,14,20)});const a=Math.atan2(u+94,-(v-35))*57.2958+7;for(const e of [-48,48]){const f=side(x,z,2.4,a+e,1);loose(VOID,PLAIN,()=>block(f,.1,.9,10,11,.04))}k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,2.85,.05,13.95,18.2,24));m.finial(x,18.1,z,1)}
    // The ward inside, with grass over the vaults along three sides.
    k.using({ink:PAVE,kind:PAVING},()=>k.solid([[-119,11],[-67,9],[-66,61.5],[-119,60.6]].map(q=>P(...q)),-10,-1));const top={top:[GRASS,CLOTH]};k.using({ink:OLD,kind:RUBBLE},()=>{k.solid(box(-118.7,10.8,-109,60.6),-1.4,5.2,top);k.solid(box(-109.1,9.6,-85.4,19.3),-1.4,5.2,top);k.solid(box(-109.1,51.7,-85.4,60.8),-1.4,5.2,top)});for(const f of [E(-109,19.4,51.6),S(19.3,-108.8,-85.6),N(51.7,-108.8,-85.6),E(-85.4,10.4,19.2),E(-85.4,51.8,60.6)]){loose(TRIM,PLAIN,()=>block(f,0,f.long,5,5.3,.12));loose(VOID,PLAIN,()=>{for(let u=3;u<f.long-1.5;u+=5.2)block(f,u-.4,u+.4,.4,1.9,.02)})}
    k.solid(box(-71.4,45.6,-66.4,56),-1.4,3);{const f=We(-71.4,45.6,56);loose('#555c60',GLASS,()=>{for(const u of [1.5,3.4,5.3,7.2,9])block(f,u-.45,u+.45,.2,2.2,.02)})}o.hip([P(-71.4,56),P(-71.4,45.6),P(-66.4,45.6),P(-66.4,56)],P(-66.6,56),P(-66.6,45.6),3,5.4,{over:.15,gables:[1,1]})
  })
}

function gatehouse(k,m,o,{spot,slits,holes,consoles,cornice,pointed,arcade}){
  const {loose,block}=m
  k.using(story(['Gatehouse of the keep','Torbau des Donjons'],['The king had his study in this gatehouse. Two round towers guard the pointed gate, a stair tower with a bell turret stands behind. A standing bridge with a barbican leads across the moat.','Zwei Rundtürme schützen das Spitzbogentor, dahinter steht ein Treppenturm mit Glockentürmchen. Eine feste Brücke mit einem Vorwerk führt über den Graben.'].map((s,i)=>i?s:s.replace('The king had his study in this gatehouse. ',''))),()=>{
    const f=E(-62.4,30.2,40.9),c=f.long/2,O=[...pointed(f,c,8.4,1,3.4,{rings:[.14,.4]}),[f.at(c),-.3,'pointed',2.6,4.4,1.4,'dark']];k.solid(box(-69,30.2,-62.4,40.9),-9.5,16.2,{openings:O,top:['#b9b2a2',PAVING]})
    for(const v of [30.2,40.9]){const [x,z]=P(-64.6,v),b=v<35?1:-1,W=[];const R=drum(x,z,3.35,[[97-b*30,1.2],[97+b*22,1.2]],30);for(const [e,y,h] of [[97-b*30,4.4,1.7],[97+b*22,4.2,1.5]]){const g=side(x,z,3.35,e,1.2);W.push(...holes(g,[.6],y,.6,h));slits(g,[.6],10.2,1.3);slits(g,[.6],13,1.1)}
      k.using({ink:OLD},()=>k.solid(R,-9.5,16,{openings:W}));loose(TRIM,PLAIN,()=>k.cone(x,z,3.38,3.5,2.9,3.15,30));k.corbels(round(x,z,3.35,36),14.7,{out:.55,high:1.05,wide:.26,every:.55});k.solid(round(x,z,3.95,30),15.7,17.4);loose(TRIM,PLAIN,()=>{k.cone(x,z,3.97,4.1,15.7,15.9,30);k.cone(x,z,3.97,4.1,17.3,17.5,30)})}
    consoles(f,14.7,{a:3,b:f.long-3,out:.5,h:1,every:.55,w:.26});k.solid([f.at(2,.55),f.at(f.long-2,.55),f.at(f.long-2,-.3),f.at(2,-.3)],15.7,17.4);cornice(f,17.5,{out:.7,a:2,b:f.long-2,h:.2});const g=We(-69,30.2,40.9);k.solid([g.at(0),g.at(g.long),g.at(g.long,-.6),g.at(0,-.6)],16.1,17.3);cornice(g,16.2,{out:.4})
    // Panels with empty niches above the gate, and its frame.
    loose(TRIM,PLAIN,()=>{for(const s of [-1.5,-.5,.5,1.5])block(f,c+s-.07,c+s+.07,5.4,7.8,.14);block(f,c-1.9,c+1.9,7.8,8,.24);block(f,c-1.9,c+1.9,5.1,5.4,.3);for(const s of [-1,0,1]){m.arch(f,c+s,7,7,.34,.12,.14,6);block(f,c+s-.3,c+s+.3,5.7,5.9,.3)}});{const p=f.part(c-2.3,c+2.3,1.3);for(const u of [[0,.75],[3.85,4.6]])k.solid([p.at(u[0]),p.at(u[1]),p.at(u[1],-1.5),p.at(u[0],-1.5)],-9.5,4.3);arcade(p,2.6,5,[],1.4);loose(VOID,PLAIN,()=>{k.polygon(Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return spot(p,2.3+Math.cos(t)*1.5,.02,2.6+Math.sin(t)*1.7)}))});loose(TRIM,PLAIN,()=>{m.arch(p,2.3,2.6,2.6,1.5,.26,.12,10);block(p,-.15,4.75,4.9,5.15,.2)})}
    // Stair tower and bell turret on the side of the keep.
    {const [x,z]=P(-70.6,40.6),q=round(x,z,2.1,6,37);k.solid(q,-1.4,23.6);for(const h of facesOf(q))loose(VOID,PLAIN,()=>{for(const y of [2,5.4,9])block(h,h.long/2-.35,h.long/2+.35,y,y+2.1,.02)});k.solid(round(x,z,2.3,6,37),22.4,24.4);const [a,b]=P(-68,41.6);k.using({ink:STONE},()=>{k.cone(a,b,.5,1.55,16.6,18.6,18)});k.solid(round(a,b,1.55,18),18.5,22.6);loose(TRIM,PLAIN,()=>k.cone(a,b,1.57,1.75,22.3,22.6,18));slits(side(a,b,1.55,240,.6),[.3],20,1.2,.4)
      loose('#3f3b39',WOOD,()=>{for(const [s,t] of [[-.8,-.6],[.8,-.6],[.8,.6],[-.8,.6]])k.beam([a+s,22.5,b+t],[a+s,25.3,b+t],.16,.16);k.beam([a-1.1,24.2,b],[a+1.1,24.2,b],.16,.2);k.cone(a,b,.5,.24,23.2,24,10)});o.hip([[a-1.2,b-1],[a+1.2,b-1],[a+1.2,b+1],[a-1.2,b+1]],[a-1.2,b],[a+1.2,b],25.3,26.3,{over:.1,gables:[1,1],ink:'#4a4c50'})}
    // Footbridge from the gatehouse to the keep.
    k.solid(box(-80,33,-77.4,38),-1.4,7.4);k.using({ink:'#8d8778',kind:PAVING},()=>k.solid(box(-86.4,34.4,-69,36.4),7.4,7.8));loose('#4a4f52',IRON,()=>{for(const v of [34.5,36.3]){k.beam(at(P(-86.2,v),8.9),at(P(-69.2,v),8.9),.07);k.beam(at(P(-86.2,v),8.35),at(P(-69.2,v),8.35),.04);for(let u=-86;u<-69;u+=1.4)k.beam(at(P(u,v),7.7),at(P(u,v),8.9),.05)}})
  })
  k.using(story(['Bridge and guard houses','Brücke und Wachhäuschen'],['Two small guard houses stand at the head of the bridge.','Zwei kleine Wachhäuser stehen am Brückenkopf.']),()=>{
    k.solid(box(-62.4,31.5,-55.4,39.8),-12,-.3,{top:[PAVE,PAVING]});const s=S(38.4,-57,-38.6);arcade(s,-12,-.3,[[3.4,2,-11.2,-5],[9.6,2,-11.2,-5],[15.4,1.7,-11.2,-5]],4.8);loose(PAVE,PAVING,()=>k.lid(box(-57,33.6,-38.6,38.4),-.26))
    for(const v of [33.6,38.4]){const g=v<35?N(33.4,-57,-39):S(38.6,-57,-39);k.solid([g.at(0,.1),g.at(g.long,.1),g.at(g.long,-.4),g.at(0,-.4)],-.4,.75);loose(TRIM,PLAIN,()=>k.solid([g.at(0,.18),g.at(g.long,.18),g.at(g.long,-.48),g.at(0,-.48)],.72,.88));for(const u of [-51.4,-45.2]){const [x,z]=P(u,v);k.solid(round(x,z,1.15,14),-12,1);loose(TRIM,PLAIN,()=>k.cone(x,z,1.2,1.2,.95,1.15,14))}}
    for(const v of [28.6,43.4]){const b=box(-42.6,v-1.95,-38.6,v+1.95),e=E(-38.6,v-1.95,v+1.95);k.using({ink:PLASTERY,kind:ASHLAR},()=>k.solid(b,-12,3,{openings:o.cross(e,1.95,1.2,.55,.95,{n:1,cross:[],rim:.12,panes:0})}));for(const f of facesOf([...b].reverse()))cornice(f,3.05,{out:.2,h:.25});o.hip(b,P(-41,v),P(-40.2,v),3.05,5.4,{over:.25})}
  })
}

/** The great walls and the towers that were cut down to their height. */
function curtain(k,m,o,{spot,slits,holes,consoles,cornice,pointed,slope}){
  const {loose,block}=m
  const wall=(f,top,{foot=-9.6,th=3.2,rows=[[-1,.7,1.2],[2.8,.7,1.3],[6,.7,1.3]],every=6,big,walk=true,seed=0}={})=>{
    const L=f.long,n=Math.max(1,Math.round(L/every)),O=[];rows.forEach(([y,w,h],r)=>{for(let i=0;i<n;i++){const u=(i+.5)*L/n;if((i*7+r*3+seed)%5===0||big&&Math.abs(u-big[0])<big[1]/2+.8)continue;O.push(...holes(f,[u],y,w,h))}})
    k.using({ink:OLD,kind:ASHLAR},()=>k.solid([f.at(0),f.at(L),f.at(L,-th),f.at(0,-th)],foot,top-1.5,{openings:O}));k.using({ink:FOOT,kind:RUBBLE},()=>k.quad(at(f.at(0,1.1),foot),at(f.at(L,1.1),foot),at(f.at(L,.02),-5.4),at(f.at(0,.02),-5.4)))
    if(big){const [u,w]=big;k.using({ink:OLD,kind:ASHLAR},()=>k.solid([f.at(u-w/2,.9),f.at(u+w/2,.9),f.at(u+w/2,-.3),f.at(u-w/2,-.3)],foot,top+.35,{openings:holes(f.part(0,L,.9),[u],3.4,1.3,.9)}))}
    consoles(f,top-2.3,{out:.4,h:.8,every:1.5,w:.4});k.solid([f.at(0,.45),f.at(L,.45),f.at(L,-.35),f.at(0,-.35)],top-1.55,top-.1);loose(TRIM,PLAIN,()=>{block(f,0,L,top-1.55,top-1.4,.55);block(f,0,L,top-.15,top+.05,.58,-.45)});if(walk)loose('#c4bba6',PAVING,()=>k.lid([f.at(0,-.3),f.at(L,-.3),f.at(L,-th),f.at(0,-th)],top-1.45))
  }
  k.using(story(['Great wall','Große Ringmauer'],['The rectangle of walls is more than one kilometre long. Charles V had it built around the keep in the 1370s, large enough for a small town.','Das Mauerrechteck ist über einen Kilometer lang. Karl V. ließ es in den 1370er-Jahren um den Donjon legen, groß genug für eine kleine Stadt.']),()=>{
    wall(N(-152.2,-77,-9),12,{big:[36,7]});wall(N(-152.2,18.4,84.5),12,{big:[33,8],seed:2});wall(We(-84.6,-147,-16.5),11.4,{big:[62,9],seed:1,rows:[[-2,.6,1.1],[3.4,.6,1.2]],every:7});{const g=E(-81.4,-126,-16.5);void g}
    wall(E(91,-146,-75),12,{seed:3});wall(E(90.4,-62,7.5),9.4,{big:[38,8],rows:[[-1,.7,1.2],[3,.7,1.3]]});wall(E(90,26.5,95),10.2,{big:[40,8],seed:2,rows:[[-1,.7,1.2],[3.4,.7,1.3]]});wall(E(89,106.5,173.5),9.2,{big:[34,8],seed:4,rows:[[-1,.7,1.2],[3.4,.7,1.3]]})
    // End of the great wall at the moat of the keep, and the wall between the two moats.
    k.solid(box(-86.6,-19.5,-80.8,-16),-12,11.6)
  })
  // Vaults of the 19th century behind the wall, covered with earth.
  k.using(story(['Casemates','Kasematten'],['In the 19th century the castle became a modern fort. Vaulted rooms under earth were built against the old walls.','Im 19. Jahrhundert wurde das Schloss zum modernen Fort. An die alten Mauern lehnte man gewölbte Räume unter Erde.']),()=>{
    const mass=(b,fs,y=11.3)=>{k.using({ink:PLASTERY,kind:ASHLAR},()=>k.solid(b,-1,y,{top:[GRASS,CLOTH],openings:fs.flatMap(f=>{const n=Math.max(1,Math.round(f.long/5.4));return Array.from({length:n},(_,i)=>{const u=(i+.5)*f.long/n;return [[f.at(u),1,'round',1.5,3.1,.5,'pane'],[f.at(u),6.6,'round',1.3,2.4,.5,'pane']]}).flat()})}));for(const f of fs){cornice(f,y+.1,{out:.45});o.lines(f,[[5.4,.22,.12]]);loose(TRIM,PLAIN,()=>{const n=Math.round(f.long/5.4);for(let i=0;i<n;i++)for(const [y1,s,r] of [[1,3.35,.75],[6.6,8.35,.65]])m.arch(f,(i+.5)*f.long/n,y1,s,r,.2,.08,5)})}}
    mass([[-81.4,-149],[-6.2,-149],[-6.2,-131.2],[-62.5,-131.2],[-62.5,-127],[-81.4,-127]].map(q=>P(...q)),[S(-131.2,-62.3,-6.4),S(-127,-81.2,-62.7),E(-6.2,-145,-131.4)]);mass([[15.6,-149],[88,-149],[88,-72.6],[70.6,-72.6],[70.6,-131],[15.6,-131]].map(q=>P(...q)),[S(-131,15.8,70.4),We(70.6,-130.8,-72.8),We(15.6,-145,-131.2),S(-72.6,70.8,87)])
    const bank=(u0,v0,u1,v1)=>k.using({ink:GRASS,kind:CLOTH},()=>{const hi=box(u0+2,v0+2,u1-2,v1-2),lo=box(u0,v0,u1,v1);for(let i=0;i<4;i++)o.up(at(lo[i],11.35),at(lo[(i+1)%4],11.35),at(hi[(i+1)%4],12.8),at(hi[i],12.8));k.polygon(hi.map(q=>at(q,12.8)).reverse())});bank(-76,-147,-9,-136);bank(18,-147,84,-136);bank(74,-136,86,-75)
  })
  /** One tower: its box, the sides that show, the height and windows. */
  const stump=(name,text,[u0,v0,u1,v1],show,{top=11.6,foot=-9.6,windows=2}={})=>k.using(story(name,text),()=>{
    const A={N:()=>N(v0,u0,u1),S:()=>S(v1,u0,u1),E:()=>E(u1,v0,v1),W:()=>We(u0,v0,v1)},O=[],fs=show.map(s=>A[s]())
    for(const f of fs){const L=f.long;for(let i=0;i<windows;i++){const u=L*(windows>1?(i?.71:.29):.5);O.push(...(i?pointed(f,u,2.6,1.3,5.6,{back:'stone'}):pointed(f,u,2.6,1.3,5.6,{rings:[.15,.45]})),...pointed(f,u,-4.6,.9,2.2))}
      k.using({ink:OLD,kind:ASHLAR},()=>{for(const u of [.75,L/2,L-.75])k.solid([f.at(u-.75,1.25),f.at(u+.75,1.25),f.at(u+.75,-.2),f.at(u-.75,-.2)],foot,top+.1)});loose(TRIM,PLAIN,()=>{for(const u of [.75,L/2,L-.75])block(f,u-.85,u+.85,top,top+.25,1.4,-.4);block(f,0,L,top,top+.22,.3,-.5)});k.using({ink:FOOT,kind:RUBBLE},()=>k.quad(at(f.at(0,1.2),foot),at(f.at(L,1.2),foot),at(f.at(L,.03),-5.8),at(f.at(0,.03),-5.8)));loose('#6b675d',PLAIN,()=>{for(const u of [L*.2,L*.8])k.beam(spot(f,u,0,top-1.1),spot(f,u,1.1,top-1.1),.22,.18)})}
    k.using({ink:OLD,kind:ASHLAR},()=>{k.solid(box(u0,v0,u1,v1),foot,top-.8,{openings:O,top:['#b7b09f',CLOTH]});for(const f of [N(v0,u0,u1),S(v1,u0,u1),E(u1,v0,v1),We(u0,v0,v1)])k.solid([f.at(0),f.at(f.long),f.at(f.long,-.6),f.at(0,-.6)],top-.9,top+.05)})
  })
  const cut=['Nine towers about 40 m high stood in the great wall. All but one were in poor condition and were cut down between 1805 and 1820.','In der Ringmauer standen neun etwa 40 m hohe Türme. Bis auf einen waren sie baufällig und wurden zwischen 1805 und 1820 abgetragen.']
  stump(['Paris Tower','Pariser Turm'],cut,[-90,-161.5,-76.5,-147],['N','W','E','S']);stump(['Reservoir Tower','Turm des Wasserbehälters'],cut,[84.5,-160.6,97.6,-146.2],['N','E','W','S']);stump(['Devil’s Tower','Teufelsturm'],cut,[87,-74.5,97.8,-61.5],['N','E','S'])
  stump(['Tower of the Woods Moat','Turm am Ostgraben'],cut,[87,8.4,98.4,26.4],['N','E','S'],{top:11.6});stump(['Superintendent’s Tower','Turm der Surintendance'],cut,[87,95.4,97.6,106.6],['N','E','S'],{windows:1});stump(['Queen’s Tower','Turm der Königin'],cut,[80.6,174.4,95,191.4],['E','S','W','N']);stump(['King’s Tower','Turm des Königs'],cut,[-92.4,174,-79.6,190],['N','W','S','E'])
  // Round stairs that end above two of them, and the gate in the eastern one.
  for(const [u,v,r,y] of [[-78,-148,2.6,14],[85.8,-147.6,2.4,14.4],[82.4,177.4,1.9,15.4]]){const [x,z]=P(u,v);k.solid(round(x,z,r,18),-1,y);loose(TRIM,PLAIN,()=>k.cone(x,z,r+.03,r+.2,y-.25,y,18))}
  {const f=E(98.4,8.4,26.4).part(0,18,1.27),u=8.4;loose(TRIM,PLAIN,()=>block(f,u-2.2,u+2.2,-.3,6.6,.1,-1.4));loose('#4c4439',WOOD,()=>k.polygon([[u-1.4,-.05],[u+1.4,-.05],[u+1.4,3],[u+1,4],[u,4.8],[u-1,4],[u-1.4,3]].map(([a,b])=>spot(f,a,.13,b))));for(const h of [E(97.8,8.4,26.4),We(87,8.4,26.4)])void h}
  {const f=We(87,8.4,26.4);loose('#5b544a',WOOD,()=>k.polygon(Array.from({length:12},(_,i)=>i<2?spot(f,9+(i?1.7:-1.7),.05,0):spot(f,9+Math.cos((i-2)/9*Math.PI)*1.7,.05,3.4+Math.sin((i-2)/9*Math.PI)*1.7))));loose(TRIM,PLAIN,()=>m.arch(f,9,0,3.4,1.7,.4,.16,10))}
}

/** The tower towards the town, the only one that kept its height. */
function village(k,m,o,{spot,slits,holes,consoles,cornice,pointed,arcade}){
  const {loose,block}=m
  k.using(story(['Village Tower','Dorfturm'],['The gate towards the town is the only one of the nine great towers that kept its height: 42 m above the floor of the moat.','Das Tor zur Stadt ist der einzige der neun großen Türme, der seine Höhe behielt: 42 m über der Sohle des Grabens.']),()=>{
    const f=S(-148,-8.6,18.4),x=p=>(p-290)/19.63,O=[],ring=[[-8.6,-148],[-8.6,-158.4],[-5.6,-161.6],[15.4,-161.6],[18.4,-158.4],[18.4,-148]].map(q=>P(...q))
    O.push(...pointed(f,x(537),27,1.05,3.1,{rings:[.14,.5]}),...holes(f,[x(690)],27.6,.4,.9),...holes(f,[x(645),x(688)],22.1,.4,1),...holes(f,[x(643),x(667),x(709)],16.2,.4,1.2))
    const e=E(18.4,-158.4,-148),w=We(-8.6,-158.4,-148),n=N(-161.6,-5.6,15.4)
    for(const g of [e,w]){const c=g===e?u=>g.long-u:u=>u;for(const [y,h] of [[-4,1.8],[2,2.6],[13,4.6],[22,4],[28.6,2.4]])O.push(...pointed(g,c(3.2),y,1,h));for(const y of [3.6,8,12,15.4,18.8,22.6,25.4,28.6])O.push(...pointed(g,c(8),y,.5,1.2,{rings:[.08]}))}
    for(const s of [-1,1]){for(const [y,h] of [[-1,1.8],[4.6,3.6],[13.4,5.4],[22,4.6]])O.push(...pointed(n,10.5+s*6.2,y,1.1,h,{rings:[.14,.36]}))}O.push(...pointed(n,10.5,22.6,1.5,4.8,{rings:[.14,.4]}),...pointed(n,10.5,14,1.3,4.4,{rings:[.14,.4]}))
    const G=n.at(10.5);O.push([G,-.1,'pointed',3,5,2.4,'dark'],[n.at(7),-.1,'pointed',1,2.4,1.6,'dark'])
    k.solid(ring,-9.6,33.6,{openings:O});k.using({ink:FOOT,kind:RUBBLE},()=>{for(const g of facesOf([...ring].reverse()).slice(0,5))if(g.n[1]<.6)k.quad(at(g.at(0,1.2),-9.6),at(g.at(g.long,1.2),-9.6),at(g.at(g.long,.02),-4.6),at(g.at(0,.02),-4.6))})
    for(const g of facesOf([...ring].reverse())){o.lines(g,[[12.3,.26,.2],[20.4,.24,.18]]);consoles(g,32.6,{out:.5,h:1,every:.7,w:.34});k.solid([g.at(-.2,.6),g.at(g.long+.2,.6),g.at(g.long+.2,-.4),g.at(-.2,-.4)],33.5,35);loose(TRIM,PLAIN,()=>{block(g,-.25,g.long+.25,33.5,33.8,.8);block(g,-.25,g.long+.25,34.9,35.1,.76,-.5)})}
    k.solid(grow(ring,-.3),33.4,34.2,{top:[LEAD,CLOTH]});o.hip([P(-5,-158),P(15,-158),P(15,-151),P(-5,-151)],P(-1.6,-154.5),P(11.6,-154.5),34.2,35.7,{over:0,ink:LEAD,kind:PLAIN,ridge:LEAD})
    // Corner shafts towards the court, with the turrets above.
    for(const u of [-6.9,16.7]){const q=[[-1.9,1],[-1.9,-1.3],[-1.1,-2.1],[1.1,-2.1],[1.9,-1.3],[1.9,1]].map(([a,b])=>P(u+a,-148-b)),h=S(-145.9,u-1.1,u+1.1);k.solid(q,-1,33.6,{openings:pointed(h,1.1,29.8,.6,1.8,{rings:[.12]})});for(const g of facesOf([...q].reverse()).filter(g=>g.long<3.9)){o.lines(g,[[12.3,.26,.2],[20.4,.24,.18]]);consoles(g,32.6,{out:.4,h:1,every:.7,w:.34});loose(STONE,PLAIN,()=>block(g,-.2,g.long+.2,33.5,35,.55));loose(TRIM,PLAIN,()=>{block(g,-.25,g.long+.25,33.5,33.8,.75);block(g,-.25,g.long+.25,34.9,35.1,.7)})}
      const [a,b]=P(u+(u<0?.7:-.7),-150.4);k.solid(round(a,b,2.05,20),34,38.6);loose(TRIM,PLAIN,()=>k.cone(a,b,2.07,2.3,37.6,37.9,20));k.solid(round(a,b,2.25,20),37.9,38.9,{top:['#b9b2a2',PAVING]});k.parapet(round(a,b,2.25,20),38.8,{thick:.36,breast:.2,high:1.1,merlon:1.15,gap:.75,loops:true});loose(VOID,PLAIN,()=>block(side(a,b,2.05,190,.7),.1,.6,35,36.1,.04))}
    // Lower front towards the court with the passage.
    const l=S(-145.8,-8.6,18.4),L=l.long,c=x(553);k.solid([l.at(0),l.at(c-2),l.at(c-2,-3),l.at(0,-3)],-1,12.2,{openings:[...holes(l,[x(441)],6.2,.5,1),[l.at(x(461)),0,'pointed',1.2,3.2,.6,'door'],[l.at(x(334)),0,'pointed',1.4,3,.6,'door']]});k.solid([l.at(c+2),l.at(L),l.at(L,-3),l.at(c+2,-3)],-1,12.2,{openings:[...holes(l,[x(650),x(692)],6.2,.5,1),[l.at(x(708)),0,'rect',1,2.2,.6,'door'],[l.at(x(762)),0,'pointed',1.4,3,.6,'door']]});arcade(l.part(c-2,c+2),0,12.2,[[2,1.98,.02,5.3]],3)
    k.solid([l.at(c-2,-2.8),l.at(c+2,-2.8),l.at(c+2,-3.2),l.at(c-2,-3.2)],0,8,{openings:[[l.at(c,-2.8),.05,'round',3.2,5.6,.15,'dark']]});loose(TRIM,PLAIN,()=>{m.arch(l,c,0,5.3,2,.4,.14,12);block(l,0,L,12,12.35,.28);block(l,0,L,11.4,11.55,.1)})
    // The great niche, the clock and the rain pipes.
    loose('#d6cbb2',PLAIN,()=>k.polygon([[-2.55,12.4],[2.55,12.4],[2.5,14.6],[1.9,16.2],[1,17.4],[0,18.2],[-1,17.4],[-1.9,16.2],[-2.5,14.6]].map(([a,b])=>spot(f,x(555)+a,.02,b))));loose(TRIM,PLAIN,()=>{const q=[[2.6,12.4],[2.55,14.6],[1.95,16.3],[1,17.55],[0,18.4]];for(const s of [-1,1])for(let i=0;i<4;i++)k.beam(spot(f,x(555)+s*q[i][0],.1,q[i][1]),spot(f,x(555)+s*q[i+1][0],.1,q[i+1][1]),.36,.3)});loose(VOID,PLAIN,()=>block(f,x(555)-.55,x(555)+.55,12.4,13.2,.04))
    loose(TRIM,PLAIN,()=>{m.arch(f,x(555),21.9,21.9,.85,.2,.14,16,0,360);k.polygon(Array.from({length:16},(_,i)=>spot(f,x(555)+Math.cos(i*.3927)*.86,.05,21.9+Math.sin(i*.3927)*.86)))});loose('#33425a',PLAIN,()=>{k.beam(spot(f,x(555),.08,21.9),spot(f,x(555),.08,22.6),.07);k.beam(spot(f,x(555),.08,21.9),spot(f,x(555)+.45,.08,21.7),.09)});loose('#8b8576',IRON,()=>{for(const p of [414,671])k.beam(spot(l,x(p),.1,0),spot(l,x(p),.1,11.4),.16)})
    // Buttresses towards the town, the porch with the slots of the drawbridge.
    for(const s of [-9.8,-3.6,3.6,9.8]){const u=10.5+s;k.solid([n.at(u-.7,1.35),n.at(u+.7,1.35),n.at(u+.7,-.2),n.at(u-.7,-.2)],-9.6,31.8);loose(TRIM,PLAIN,()=>{for(const y of [12.3,20.4])block(n,u-.75,u+.75,y,y+.26,1.55);k.quad(spot(n,u-.75,1.45,31.8),spot(n,u+.75,1.45,31.8),spot(n,u+.75,0,32.8),spot(n,u-.75,0,32.8))})}
    {const p=n.part(7.2,13.8,1.1);for(const [a,b] of [[0,1.8],[4.8,6.6]])k.solid([p.at(a),p.at(b),p.at(b,-1.2),p.at(a,-1.2)],-9.6,7);arcade(p,5.6,7,[],1.1);loose(VOID,PLAIN,()=>{for(const u of [1.35,5.25])block(p,u-.13,u+.13,2.6,6.8,.03)});loose(TRIM,PLAIN,()=>{m.arch(p,3.3,0,3.6,1.55,.24,.1,12);block(p,-.1,6.7,7,7.3,.25);for(const u of [1.4,3.3,5.2]){block(p,u-.6,u+.6,7.3,7.6,.3);m.arch(n,u+7.2,10.4,10.4,.5,.16,.3,8);k.cone(...p.at(u,-.4),.5,.03,11.4,13,5)}})}
  })
}

/** Porte du Bois, the southern gate in the style of Le Vau. */
function wood(k,m,o,{spot,cornice}){
  const {loose,block}=m
  k.using(story(['Wood Gate','Waldtor'],['The southern gate opens towards the woods. Louis Le Vau turned the medieval tower into a gate of honour for the new royal court.','Das Südtor öffnet sich zum Wald. Louis Le Vau machte aus dem mittelalterlichen Turm ein Prunktor für den neuen königlichen Hof.']),()=>{
    const s=S(189.6,-8.2,11.4),n=N(174.6,-8.2,11.4),e=E(11.4,174.6,189.6),w=We(-8.2,174.6,189.6),c=9.8,O=[]
    for(const f of [s,n])for(const u of f===s?[c-5.4,c+5.4]:[c-6,c+6])O.push(...o.cross(f,u,1,1.9,4.8,{n:2,cross:[.36,.68],panes:2,rim:.18}),...o.cross(f,u,8.3,1.9,3.5,{n:2,cross:[.5],panes:2,rim:.18}))
    for(const f of [e,w])for(const u of [3.8,11.2])O.push(...o.cross(f,u,8.3,1.9,3.5,{n:2,cross:[.5],panes:2,rim:.18}))
    O.push([n.at(c),.05,'round',2.8,5,.8,'door']);k.solid(box(-8.2,174.6,11.4,189.6),-9.8,13.6,{openings:O,top:[LEAD,CLOTH]});o.hip(box(-6.8,176,10,188.2),P(-1,182),P(4.2,182),13.6,14.8,{over:0,ink:LEAD,kind:PLAIN})
    k.using({ink:FOOT,kind:RUBBLE},()=>{for(const f of [s,e,w])k.quad(at(f.at(0,1),-9.8),at(f.at(f.long,1),-9.8),at(f.at(f.long,.02),-4),at(f.at(0,.02),-4))})
    for(const f of [s,n,e,w]){o.lines(f,[[6.5,.4,.2],[12.5,.3,.2],[13,.3,.4],[-.2,.5,.2]]);cornice(f,13.6,{out:.7});m.balustrade(f,.2,f.long-.2,13.6,{h:1.25,step:.6,every:f.long/3,ink:TRIM,pier:1});for(const u of [.9,f.long-.9])for(const d of [0,1])k.solid([f.at(u-.9+d*.25,.45+d*.35),f.at(u+.9-d*.25,.45+d*.35),f.at(u+.9-d*.25,-.1),f.at(u-.9+d*.25,-.1)],-9.8,13)}
    // The middle of the southern front: a deep frame, a pediment and the slots of the drawbridge.
    k.solid([s.at(c-3.6,1),s.at(c-1.9,1),s.at(c-1.9,-.1),s.at(c-3.6,-.1)],-9.8,13);k.solid([s.at(c+1.9,1),s.at(c+3.6,1),s.at(c+3.6,-.1),s.at(c+1.9,-.1)],-9.8,13);k.solid([s.at(c-1.95,.9),s.at(c+1.95,.9),s.at(c+1.95,-.1),s.at(c-1.95,-.1)],12,13);loose(TRIM,PLAIN,()=>{block(s,c-3.8,c+3.8,13,13.5,1.3);block(s,c-1.2,c+1.2,5.8,12,.35);for(const d of [-1,1])k.beam(spot(s,c+d*3.9,.6,13.5),spot(s,c,.6,15.6),1.2,.36);k.polygon([spot(s,c-3.6,.9,13.5),spot(s,c+3.6,.9,13.5),spot(s,c,.9,15.4)]);m.arch(s,c,-.1,3.4,1.4,.36,.5,12);block(s,c-.5,c+.5,8,10.2,.5)})
    loose(VOID,PLAIN,()=>{for(const d of [-1.55,1.55])block(s,c+d-.24,c+d+.24,6,12,.05)});loose('#6d7257',WOOD,()=>k.polygon([[-1.35,-.1],[1.35,-.1],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*1.35,3.4+Math.sin(i/8*Math.PI)*1.6])].map(([a,b])=>spot(s,c+a,.08,b))))
    // Columns towards the court, with trophies above.
    for(const u of [c-3.7,c-2.4,c+2.4,c+3.7])m.pillar(n,u,.7,.42,0,6.3,{ink:TRIM,step:2});loose(TRIM,PLAIN,()=>{block(n,c-4.4,c+4.4,6.3,7.3,1.3);m.arch(n,c,0,3.6,1.4,.34,.14,12);block(n,c-1.6,c+1.6,8.4,11.6,.2)});for(const u of [c-3.2,c+3.2]){const [x,z]=n.at(u,.7);m.figure(x,7.3,z,2.4,{ink:TRIM,turn:7})}
  })
}

function arcades(k,m,o,{spot,cornice,arcade}){
  const {loose,block}=m
  const run=(f,y0,y1,arcs,th,{both=true,rail=1}={})=>{arcade(f,y0,y1,arcs,th);const back=face(f.at(f.long,-th),f.at(0,-th));for(const [g,s] of [[f,0],[back,1]]){if(s&&!both)continue;loose(TRIM,PLAIN,()=>{for(const [c,r,b,h] of arcs){const u=s?f.long-c:c;m.arch(g,u,Math.max(b,0),h,r,.3,.1,9);block(g,u-.2,u+.2,h+r-.05,h+r+.6,.22)}});o.lines(g,[[y1-.9,.18,.12]]);cornice(g,y1,{out:.4});if(rail)m.balustrade(g,.1,g.long-.1,y1,{h:1,step:.6,every:3.6,out:-.12,ink:TRIM})}}
  k.using(story(['Portico and arcades','Portikus und Arkaden'],['Le Vau closed the royal court on both sides with arcades under a terrace. A portico with Doric columns leads in from the north.','Le Vau schloss den königlichen Hof auf beiden Seiten mit Arkaden unter einer Terrasse. Von Norden führt ein Portikus mit dorischen Säulen hinein.']),()=>{
    // South: towards the woods, high above the moat.
    for(const [a,b,us] of [[-59.6,-8.2,[-55,-48.2,-41.4,-34.5,-27.6,-20.8,-14]],[11.4,63,[17.4,24.5,31.6,38.9,46,53,59.4]]]){const f=S(178.4,a,b);run(f,-9.8,7.2,us.map(u=>[f.c(u),1.35,1,4]),2.6);k.using({ink:FOOT,kind:RUBBLE},()=>k.quad(at(f.at(0,1.2),-9.8),at(f.at(f.long,1.2),-9.8),at(f.at(f.long,.02),-5.4),at(f.at(0,.02),-5.4)));for(const u of us.filter((_,i)=>i%3===1).map(u=>u+3.4))k.solid([f.at(f.c(u)-1.7,.9),f.at(f.c(u)+1.7,.9),f.at(f.c(u)+1.7,-.2),f.at(f.c(u)-1.7,-.2)],-9.8,6.2)}
    // North.
    const parts=[[S(80,-38.6,-7.6),[-32.6,-25.7,-18.8,-12]],[S(80,12.4,44),[16.8,23.8,31,38.4]],[S(88,-59.4,-38.6),[-55.4,-49,-42.8]],[S(88,44,63),[47.4,53.4,59.4]]]
    for(const [f,us] of parts){run(f,-1,6.9,us.map(u=>[f.c(u),1.5,.02,3.6]),1.7);for(const g of [f,face(f.at(f.long,-1.7),f.at(0,-1.7))])us.slice(1).forEach((u,i)=>{const c=(u+us[i])/2,q=g===f?f.c(c):f.long-f.c(c);loose('#d5c9ae',PLAIN,()=>block(g,q-.65,q+.65,1.7,4.6,.03));loose(TRIM,PLAIN,()=>{block(g,q-.85,q+.85,1.4,1.7,.3);for(const s of [-1,1])block(g,q+s*.75-.1,q+s*.75+.1,1.7,4.6,.1);block(g,q-.9,q+.9,4.6,4.85,.16)});if(i%2===0){const [x,z]=g.at(q,.2);m.figure(x,1.7,z,2.3,{ink:TRIM,turn:g===f?187:7})}})}
    k.using({ink:WORN,kind:RUBBLE},()=>k.solid(box(-59.4,86.4,-38.6,88),-12,-.9));for(const f of [We(-38.6,79,88),E(44,79,88)])run(f,-1,6.9,[[4.8,1.3,.02,3.6]],1.6)
    // The portal: open arches, columns before them, and a hollow front to the north.
    const f=S(80.4,-7.8,12.4),c=f.long/2;arcade(f,-1,8.2,[[c-6.2,2,.02,3.8],[c,2,.02,3.8],[c+6.2,2,.02,3.8]],1.2);const ring=[[-7.8,79.4],[-7.8,77.4],[-6,76.2],[-4.4,74.2],[-3.6,71.2],[8.2,71.2],[9,74.2],[10.6,76.2],[12.4,77.4],[12.4,79.4]].map(q=>P(...q));k.solid(ring,7,8.2,{top:[LEAD,CLOTH]});k.solid(ring,8.1,8.9)
    const wallN=N(71.2,-3.6,8.2),d=wallN.long/2;arcade(wallN,-1,7.2,[[d,2,.02,3.8]],1.2);for(const s of [0,1])for(const [i,j] of [[0,1],[1,2],[2,3],[3,4]]){const a=ring[s?9-i:i],b=ring[s?9-j:j],g=s?face(a,b):face(b,a);k.solid([g.at(0),g.at(g.long),g.at(g.long,-.8),g.at(0,-.8)],-1,7.2);if(g.long>2.4)loose('#d5c9ae',PLAIN,()=>block(g,g.long/2-.5,g.long/2+.5,1.6,4.6,.03))}
    for(const u of [c-3.1,c+3.1]){const q=f.at(u,-1);k.solid([f.at(u-.9,-1),f.at(u+.9,-1),f.at(u+.9,-6.4),f.at(u-.9,-6.4)],-1,7.2);void q}
    for(const g of [f,wallN,...[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,9]].map(([i,j])=>face(ring[j],ring[i]))]){cornice(g,8.95,{out:.55});o.lines(g,[[7.1,.24,.16]])}loose(TRIM,PLAIN,()=>block(f,0,f.long,7.2,8.2,1.1));cornice(f.part(0,f.long,1),8.95,{out:.5});k.solid([f.at(0,1.1),f.at(f.long,1.1),f.at(f.long),f.at(0)],8.1,8.8)
    for(const u of [c-9.2,c-3.1,c+3.1,c+9.2])m.pillar(f,u,.62,.5,0,7.2,{ink:TRIM,step:9});for(const u of [d-3.4,d+3.4])m.pilaster(wallN,u,0,7.1,{w:.9,ink:TRIM,step:9});loose(TRIM,PLAIN,()=>{for(const u of [c-6.2,c,c+6.2]){m.arch(f,u,0,3.8,2,.3,.1,10);block(f,u-.3,u+.3,5.7,6.7,.3)}m.arch(wallN,d,0,3.8,2,.3,.1,10)})
    // Statues on the terrace beside the portal.
    loose(PAVE,PAVING,()=>k.lid(box(-1.6,71,6.2,81),.04))
  })
}

/** The two long houses of Louis Le Vau, of the king in the west and of the queen in the east. */
function pavilions(k,m,o,{spot,cornice}){
  const {loose,block}=m,win=(f,u,y,w,h,panes=4,cross=[.58])=>o.cross(f,u,y,w,h,{n:2,cross,panes,rim:.16,post:.12,deep:.36,ink:TRIM})
  /** One front: bays as places along it, blocks [from, to] that stand out. */
  const front=(f,us,{foot=0,door=-1,blocks=[],orders=true,sunk}={})=>{
    const O=[];us.forEach((u,i)=>{const s=blocks.some(([a,b])=>u>a&&u<b);const g=s?f.part(0,f.long,.4):f;const q=s?g:f,L=O;if(i===door){L.push([q.at(u),.1,'round',1.9,4.9,.5,'door']);loose('#4d7fa0',WOOD,()=>k.polygon([[-.93,.1],[.93,.1],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*.93,4.05+Math.sin(i/8*Math.PI)*.93])].map(([a,b])=>spot(q,u+a,-.42,b))));loose(TRIM,PLAIN,()=>m.arch(q,u,.1,4,.95,.26,.12,8))}else L.push(...win(q,u,1.2,1.5,3.6));L.push(...win(q,u,6.6,1.5,4.2,4),...win(q,u,15.8,1.4,2.3,2,[]));if(!sunk){m.balustrade(q,u-.8,u+.8,5.85,{h:.75,step:.4,ink:TRIM,pier:.14,every:9})}})
    const line=blocks.length?blocks:[],faces=[[f,0,f.long]];for(const [a,b] of line)faces.push([f.part(0,f.long,.4),a,b])
    for(const [g,a,b] of faces){loose(TRIM,PLAIN,()=>{block(g,a,b,-.1,.9,.16);block(g,a,b,5.35,5.6,.12);block(g,a,b,12.4,12.7,.14);block(g,a,b,12.7,13.4,.06);block(g,a,b,13.4,13.7,.3);block(g,a,b,13.7,14.2,1);block(g,a,b,18.9,19.15,.12);block(g,a,b,19.15,19.6,.45)});const n=Math.round((b-a)/1.7);loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n;block(g,u-.18,u+.18,13.2,13.7,.75)}})}
    // Tall pilasters between the bays, short ones in the attic.
    if(orders){const gaps=[Math.max(.8,us[0]-(us[1]-us[0])/2),...us.slice(1).map((u,i)=>(u+us[i])/2),Math.min(f.long-.8,us.at(-1)+(us.at(-1)-us.at(-2))/2)];for(const u of gaps){const g=blocks.some(([a,b])=>u>a-.6&&u<b+.6)?f.part(0,f.long,.4):f;m.pilaster(g,u,.9,12.4,{w:1.05,out:.16,step:20,ink:TRIM});loose(TRIM,PLAIN,()=>block(g,u-.5,u+.5,14.2,18.9,.1))}}
    void foot;return O
  }
  /** A roof in two slopes over a box: steep for `inn` metres, then flat up to the ridge. */
  const mansard=([u0,v0,u1,v1],y,mid,top,inn)=>{const lo=box(u0-.35,v0-.35,u1+.35,v1+.35),hi=box(u0+inn,v0+inn,u1-inn,v1-inn),c=(u0+u1)/2,w=(u1-u0)/2-inn;k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++)o.up(at(lo[i],y),at(lo[(i+1)%4],y),at(hi[(i+1)%4],mid),at(hi[i],mid));k.lid(lo,y-.02,[],true)});o.hip([P(u1-inn,v0+inn),P(u1-inn,v1-inn),P(u0+inn,v1-inn),P(u0+inn,v0+inn)],P(c,v0+inn+w),P(c,v1-inn-w),mid,top,{over:0,ink:'#7a828b',ridge:LEAD});loose(LEAD,PLAIN,()=>{for(let i=0;i<4;i++)k.beam(at(hi[i],mid+.05),at(hi[(i+1)%4],mid+.05),.3,.24)})}
  /** Small dormers and stone vases along the eaves. */
  const eaves=(f,us,vases,{y=20.4,steep=1.3,dw=1.35}={})=>{for(const u of us){const g=f.part(u-dw/2,u+dw/2,-.35),q=g.at;loose(SLATES,PLAIN,()=>k.solid([q(0),q(dw),q(dw,-2.4),q(0,-2.4)],y-.6,y+1.5));loose(TRIM,PLAIN,()=>{block(g,.08,dw-.08,y-.05,y+1.35,.05,-.1);block(g,-.12,dw+.12,y+1.45,y+1.65,.2,-2.2)});loose('#41484f',GLASS,()=>block(g,.25,dw-.25,y+.1,y+1.2,.07))}for(const u of vases){const [x,z]=f.at(u,-.25);loose(TRIM,PLAIN,()=>k.box(f.frame(u,-.25),.9,.9,19.5,20.3));m.vase(x,20.3,z,2.5,{ink:'#d8cdb4'})};void steep}
  const chimney=(u,v,y0,y1,l=3.6,w=1.5)=>{k.solid(box(u-l/2,v-w/2,u+l/2,v+w/2),y0,y1);loose(TRIM,PLAIN,()=>{k.solid(box(u-l/2-.14,v-w/2-.14,u+l/2+.14,v+w/2+.14),y1-.5,y1-.2);k.solid(box(u-l/2-.06,v-w/2-.06,u+l/2+.06,v+w/2+.06),y1-.2,y1+.08)});loose('#3a3733',PLAIN,()=>k.solid(box(u-l/2+.3,v-w/2+.3,u+l/2-.3,v+w/2-.3),y1,y1+.12))}
  const bays=[...row(4,22.6,4),...row(29,64.6,7),...row(70.8,89.4,4)]
  k.using({ink:WARM},()=>{
  k.using(story(['King’s Pavilion','Pavillon des Königs'],['Louis Le Vau built this long house for the young Louis XIV, and it was finished in 1658. German troops set both pavilions on fire in August 1944. The rebuilding lasted from 1953 to 1978.','Louis Le Vau baute dieses lange Haus für den jungen Ludwig XIV., 1658 war es fertig. Deutsche Truppen setzten beide Pavillons im August 1944 in Brand. Der Wiederaufbau dauerte von 1953 bis 1978.']),()=>{
    const B=[-86.4,86.2,-59.8,179.6],c=E(-59.8,86.2,179.6),w=We(-86.4,86.2,179.6),n=N(86.2,-86.4,-59.8),s=S(179.6,-86.4,-59.8),L=c.long,blocks=[[0,26],[L-26,L]],five=row(3,23.6,5)
    const O=[...front(c,bays,{door:7,blocks}),...front(w,bays,{blocks}),...front(n,five),...front(s,five)];const inner=O.filter(q=>![c,w].some(f=>blocks.length&&false&&f&&q))
    k.solid([[-86.4,86.2],[-59.8,86.2],[-59.8,179.6],[-86.4,179.6]].map(q=>P(...q)),-1,19.6,{openings:inner});for(const f of [c,w])for(const [a,b] of blocks)k.solid([f.at(a,.4),f.at(b,.4),f.at(b,-.05),f.at(a,-.05)],f===w?-9.8:-1,19.6,{openings:inner})
    k.using({ink:OLD,kind:ASHLAR},()=>k.solid(box(-86.5,86.2,-59.8,179.6),-12,-.9));k.using({ink:FOOT,kind:RUBBLE},()=>{for(const f of [w,s])k.quad(at(f.at(0,1.4),-9.8),at(f.at(f.long,1.4),-9.8),at(f.at(f.long,.42),-4.4),at(f.at(0,.42),-4.4))})
    mansard(B,19.6,26.2,29.6,5.2);for(const f of [c,w]){const mid=us=>us.slice(1).map((u,i)=>(u+us[i])/2);eaves(f,bays,[...mid(bays.slice(0,4)),...mid(bays.slice(5,10)),...mid(bays.slice(11))])}for(const f of [n,s])eaves(f,five,[])
    for(const v of [101,129,143,155,165.4])chimney(-77.6,v,25,33.2);for(const v of [99.5,110.6,123.6,139.6,152.4,165.4])chimney(-67.6,v,25,33.2)
  })
  k.using(story(['Queen’s Pavilion','Pavillon der Königin'],['Its twin on the other side of the court was built for the queen mother and for Mazarin. It is narrower, with a wing at each end.','Das Gegenstück auf der anderen Seite des Hofes ist schmaler, mit einem Flügel an jedem Ende.'].map((s,i)=>i?s:'Its counterpart on the other side of the court is narrower, with a wing at each end.')),()=>{
    const c=We(63,88,179.6),L=c.long,b2=bays.map(u=>u*L/93.4),blocks=[[0,25.6],[L-25.6,L]],s=S(179.6,63,87.4),n=N(88,63,87.4),e=E(76.6,97.4,169.6),e1=E(87.4,88,97.4),e2=E(87.4,169.6,179.6),four=row(3,21.4,4),es=row(4,68,11),two=row(2.8,6.8,2)
    const O=[...front(c,b2,{door:7,blocks}),...front(s,four),...front(n,four),...front(e,es,{orders:false}),...front(e1,two,{orders:false}),...front(e2,two,{orders:false})]
    k.solid([[63,88],[87.4,88],[87.4,97.4],[76.6,97.4],[76.6,169.6],[87.4,169.6],[87.4,179.6],[63,179.6]].map(q=>P(...q)),-1,19.6,{openings:O});for(const [a,b] of blocks)k.solid([c.at(a,.4),c.at(b,.4),c.at(b,-.05),c.at(a,-.05)],-1,19.6,{openings:O});k.using({ink:OLD,kind:ASHLAR},()=>k.solid(box(63,176,87.4,179.6),-10,-.9))
    mansard([63,88,76.6,179.6],19.6,23,24.8,2.6);mansard([74,88,87.4,97.4],19.6,22.6,24.4,2.4);mansard([74,169.6,87.4,179.6],19.6,22.6,24.4,2.4);const mid=us=>us.slice(1).map((u,i)=>(u+us[i])/2);eaves(c,b2,[...mid(b2.slice(0,4)),...mid(b2.slice(5,10)),...mid(b2.slice(11))]);eaves(s,four,[]);eaves(n,four,[]);eaves(e,es,[])
    for(const v of [93,106,116,127,137,143.6,155,163,173])chimney(72,v,22,27.4,3,1.4)
    k.solid(box(76.4,125.4,80.4,143),-1,18.4,{top:[LEAD,CLOTH]});k.solid(box(76.4,154,79.8,165),-1,18.4,{top:[LEAD,CLOTH]})
  })
  })
}

/** The chapel, exactly east to west. x and z here are those of the map. */
function chapel(k,m,o,{spot,slits,cornice,pointed,wimperg,pinnacle,pierced}){
  const {loose,block}=m,s=sides(W),Q=(x,z)=>[x,z],Z0=55.3,Z1=70.8,X0=13,TOP=24.6
  const buttress=(x,z,dx,dz,out,tops,w=1.1)=>{const l=Math.hypot(dx,dz),n=[dx/l,dz/l],f=face([x+n[1]*w/2,z-n[0]*w/2],[x-n[1]*w/2,z+n[0]*w/2]),g=f.n[0]*n[0]+f.n[1]*n[1]>0?f:face(f.at(f.long),f.at(0)),levels=[[-1,4.4,out],[4.4,10.6,out*.88],[10.6,17,out*.74],[17,tops,out*.6]]
    for(const [y0,y1,d] of levels){k.solid([g.at(0,d),g.at(w,d),g.at(w,-.4),g.at(0,-.4)],y0,y1);loose(TRIM,PLAIN,()=>{const t=d+.12,q=(u,e,y)=>spot(g,u,e,y);k.quad(q(-.08,t,y1-.05),q(w+.08,t,y1-.05),q(w+.08,d*.78,y1+.42),q(-.08,d*.78,y1+.42));block(g,-.08,w+.08,y1-.18,y1-.05,t)})}pinnacle(g.at(w/2,out*.32),tops,6.4,.5);loose(TRIM,PLAIN,()=>k.beam(spot(g,w/2,out*.5,tops-.3),spot(g,w/2,out*.5+1.3,tops-.1),.26,.24))}
  k.using(story(['Holy Chapel','Sainte-Chapelle'],['Charles V founded the chapel in 1379 after the model of the Sainte-Chapelle in Paris. The west front was finished about 1405, the whole only under Henry II in 1552.','Karl V. stiftete die Kapelle 1379 nach dem Vorbild der Sainte-Chapelle in Paris. Die Westfront war um 1405 fertig, das Ganze erst 1552 unter Heinrich II.']),()=>{
    const apse=[[48,Z0],[52.6,56.4],[55.2,60.2],[55.2,65.9],[52.6,69.8],[48,Z1]],ring=[[X0+1.35,Z0],...apse,[X0+1.35,Z1]],O=[]
    const bays=[18.6,25,31.3,37.7,44],mids=[16,21.8,28.15,34.5,40.85],nf=s.N(Z0,X0,48),sf=s.S(Z1,X0,48)
    for(const f of [nf,sf]){mids.forEach((x,i)=>{const w=i?3.5:2.6,u=f.c(x),low=i===4;O.push(...pointed(f,u,low?12.4:5.6,w,low?8.6:15.4,{n:i?4:3,rings:[.16,.5],deep:.7}));wimperg(f,u,19.6,w/2+.7,25.8);loose('#9ea39f',PLAIN,()=>{for(let y=low?14:7;y<17;y+=1.5)block(f,u-w/2,u+w/2,y,y+.05,-.55,-.62)})});o.lines(f,[[4.3,.3,.25]]);cornice(f,TOP,{out:.4});pierced(f,TOP,{out:.2})}
    const af=apse.slice(1).map((q,i)=>face(q,apse[i])).map(f=>f);af.forEach((f,i)=>{const w=i===0||i===4?1.9:2.4;O.push(...pointed(f,f.long/2,5.6,w,15.2,{n:3,rings:[.16,.42],deep:.7}));wimperg(f,f.long/2,19.6,w/2+.5,25.8);cornice(f,TOP,{out:.4});pierced(f,TOP,{out:.2});o.lines(f,[[4.3,.3,.25]]);loose('#9ea39f',PLAIN,()=>{for(let y=7;y<17;y+=1.5)block(f,f.long/2-w/2,f.long/2+w/2,y,y+.05,-.55,-.62)})})
    k.solid(ring,-1,TOP,{openings:O});for(const x of bays){buttress(x,Z0,0,-1,3.4,TOP-1);buttress(x,Z1,0,1,3.6,TOP-1)}apse.slice(1,-1).forEach(([x,z])=>buttress(x,z,x-49.5,z-63.1,3.4,TOP-1));buttress(48,Z0,.15,-1,1.4,TOP-1)
    // Roof with a many-sided end.
    const R=39.3,E0=[47.6,63.2],lo=q=>[q[0],TOP+.4,q[1]],r0=[X0+.6,R,63.1],r1=[E0[0],R,E0[1]],edge=[[X0+.6,Z0+.8],[47.8,Z0+.8],[52.2,57],[54.4,60.5],[54.4,65.6],[52.2,69.2],[47.8,Z1-.8],[X0+.6,Z1-.8]];k.using({ink:SLATES,kind:SLATE},()=>{o.up(lo(edge[0]),lo(edge[1]),r1,r0);for(let i=1;i<6;i++)o.up(lo(edge[i]),lo(edge[i+1]),r1);o.up(lo(edge[6]),lo(edge[7]),r0,r1)});loose(LEAD,PLAIN,()=>{k.beam([r0[0],R+.1,r0[2]],[r1[0],R+.1,r1[2]],.36,.4);for(let i=1;i<7;i++)k.beam(lo(edge[i]),r1,.14,.12);k.cone(E0[0],E0[1],.3,.05,R,R+2.6,8);for(const x of [17,22.4,28.6,34.8,41])for(const z of [59.4,66.8]){const y=TOP+(R-TOP)*.48;k.solid([[x-.35,z-.5],[x+.35,z-.5],[x+.35,z+.5],[x-.35,z+.5]],y-.6,y+.7)}})
    // West front.
    const f=s.W(X0,Z0,Z1),c=f.long/2+.05;const H=[];k.solid([f.at(0,.02),f.at(f.long,.02),f.at(f.long,-1.4),f.at(0,-1.4)],-1,TOP-.6,{openings:[[f.at(c),9.6,'pointed',8.6,12.6,1,'pane'],[f.at(c),0,'pointed',3.6,6.6,1.1,'door']]});void H
    loose(TRIM,PLAIN,()=>{
      // Deep mouldings of the great arch and of the portal.
      const ringOf=(w,y,s0,e,t,out)=>{const p=a=>{const r=w+e,q=a*Math.acos(w/2/r);return [-w/2+r*Math.cos(q),s0+r*Math.sin(q)]};for(const d of [-1,1]){for(let i=0;i<9;i++){const [a,b]=p(i/9),[g,h]=p((i+1)/9);k.beam(spot(f,c+d*a,out,b),spot(f,c+d*g,out,h),t,t)}block(f,c+d*(w/2+e)-t/2,c+d*(w/2+e)+t/2,y,s0,out+t/2)}}
      for(const [e,out] of [[.12,.1],[.5,.24],[.9,.4]])ringOf(8.6,9.6,14.8,e,.3,out);for(const [e,out] of [[.12,.12],[.46,.28],[.8,.44],[1.15,.6]])ringOf(3.6,0,3.5,e,.28,out)
      // The rose in flames: petals around a middle, lights below.
      const g=f.part(0,f.long,-.35),cy=15.9,pt=(r,a)=>spot(g,c+Math.cos(a)*r,0,cy+Math.sin(a)*r);m.arch(g,c,cy,cy,2.95,.16,.14,24,0,360);m.arch(g,c,cy,cy,.42,.14,.14,10,0,360)
      for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;for(const d of [-1,1]){const q=Array.from({length:7},(_,j)=>{const t=j/6;return [.5+2.4*t,a+d*Math.sin(t*Math.PI)*.34+t*.22]});for(let j=0;j<6;j++)k.beam(pt(...q[j]),pt(...q[j+1]),.13,.14)}const [x,y]=[c+Math.cos(a+.62)*2.35,cy+Math.sin(a+.62)*2.35];m.arch(g,x,y,y,.3,.09,.12,8,0,360)}
      for(let i=1;i<6;i++)block(g,c-4.3+i*8.6/6-.08,c-4.3+i*8.6/6+.08,9.6,13+Math.abs(i-3)*.35,.06,-.2);for(let i=0;i<6;i++)m.arch(g,c-4.3+(i+.5)*8.6/6,12,12,.6,.1,.1,7);for(const d of [-1,1]){m.arch(g,c+d*3.3,17.4,17.4,.62,.1,.1,10,0,360);m.arch(g,c+d*3.6,14.2,14.2,.5,.1,.1,10,0,360);m.arch(g,c+d*1.2,19.4,19.4,.5,.1,.1,10,0,360)}m.arch(g,c,20.3,20.3,.45,.1,.1,10,0,360)
      // Openwork gable full of circles, standing free above the arch.
      const W1=f.part(0,f.long,.75),base=18.2,peak=31.2,half=6;for(const d of [-1,1]){k.beam(spot(W1,c+d*half,0,base-1.6),spot(W1,c,0,peak),.34,.34);for(let i=1;i<9;i++){const t=i/9,[x,y,z]=spot(W1,c+d*(half*(1-t)+.22),0,base-1.6+(peak-base+1.6)*t);k.cone(x,z,.2,.05,y,y+.5,5)}}
      for(const [y,n] of [[23.3,4],[24.75,3],[26.1,3],[27.3,2],[28.4,1]])for(let i=0;i<n;i++){const w=half*(peak-y)/(peak-base+1.6)-.62,u=c+(n>1?-w+2*w*i/(n-1):0),r=n>1?Math.min(.62,w*.98/(n-1)*.96):.44;m.arch(W1,u,y,y,r,.1,.08,10,0,360);for(let j=0;j<3;j++){const a=j*2.094+.5;k.beam(spot(W1,u,0,y),spot(W1,u+Math.cos(a)*r,0,y+Math.sin(a)*r),.08,.08)}}
      for(const d of [-1,1])for(const [u,y] of [[3.1,21.7],[4.1,20.4],[4.85,19]])m.arch(W1,c+d*u,y,y,.5,.1,.08,9,0,360);{const [x,y,z]=spot(W1,c,0,peak);k.cone(x,z,.12,.34,y-.2,y+.7,7);k.cone(x,z,.34,.04,y+.7,y+1.5,7)}
      k.using({ink:'#a79d88'},()=>k.polygon([spot(f,c-3.9,.03,21.6),spot(f,c+3.9,.03,21.6),spot(f,c,.03,29.4)]));
      // Portal gable with a balustrade before the window.
      const W2=f.part(0,f.long,.8);for(const d of [-1,1])k.beam(spot(W2,c+d*3.1,0,5.6),spot(W2,c,0,11.8),.28,.28);m.arch(W2,c,8.2,8.2,.8,.12,.1,10,0,360);for(const d of [-1,1])m.arch(W2,c+d*1.1,6.9,6.9,.42,.1,.1,8,0,360);const [x,y,z]=spot(W2,c,0,11.8);k.cone(x,z,.1,.28,y-.1,y+.5,6);k.cone(x,z,.28,.03,y+.5,y+1.1,6)
    })
    pierced(f,8.3,{a:2.6,b:f.long-2.6,out:.7,h:1.1});for(const u of [c-3.6,c+3.6])pinnacle(f.at(u,.9),0,10.4,.42);loose('#d9ceb4',PLAIN,()=>{for(const u of [c-3.6,c+3.6])block(f,u-.5,u+.5,-.5,3.6,1.3)});cornice(f,TOP-.5,{out:.5});pierced(f,TOP-.5,{a:1.6,b:f.long-1.6,out:.3})
    // Main gable with blind panels.
    m.gable(f.part(.9,f.long-.9,-.8),TOP-.6,40.2,{thick:.9,cope:TRIM,copeWide:.4,mid:c-.9});loose(TRIM,PLAIN,()=>{const g=f.part(0,f.long,-.78),h=u=>TOP-.6+(40.8-TOP)*(1-Math.abs(u-c)/(f.long/2-.9));for(let i=-6;i<=6;i++){const u=c+i*.98;if(h(u)-1>TOP+.6)block(g,u-.07,u+.07,TOP,h(u)-1,.14)}for(let i=-6;i<6;i++){const u=c+(i+.5)*.98,y=Math.min(h(u-.49),h(u+.49))-1.5;if(y>TOP+1)m.arch(g,u,y,y,.4,.1,.14,6)}for(const d of [-1,1])for(let i=1;i<12;i++){const t=i/12,[x,y,z]=spot(f,c+d*(f.long/2-.8)*(1-t),-.8,TOP+(40.6-TOP)*t);k.cone(x,z,.24,.06,y,y+.55,5)}const [x,y,z]=spot(f,c,-1.1,40.2);k.cone(x,z,.3,.2,y-.2,y+1.2,8);k.cone(x,z,.2,.55,y+1.2,y+1.7,8);k.cone(x,z,.55,.2,y+1.7,y+2.2,8);k.cone(x,z,.2,.42,y+2.2,y+2.8,8);k.cone(x,z,.42,.05,y+2.8,y+4,8)});loose(VOID,PLAIN,()=>{const g=f.part(0,f.long,-.76);for(const [u,y] of [[c-1.4,33.4],[c+1.4,33.4],[c-3.4,27.6],[c+3.4,27.6]])block(g,u-.24,u+.24,y,y+1.4,.06)})
    // The two stair towers beside it, with spires of pinnacles.
    for(const [x,z] of [[13,55.6],[13.2,70.6]]){const oct=r=>round(x,z,r,8,22.5);k.solid(oct(2.75),-1,4.4);k.solid(oct(2.55),4.3,10.6);k.solid(oct(2.42),10.5,TOP);for(const y of [4.4,10.6,17])loose(TRIM,PLAIN,()=>k.solid(oct(2.78),y-.12,y+.12));const fs=facesOf(oct(2.42)).filter(g=>g.n[0]<.3);for(const [i,g] of fs.entries()){if(i%2)slits(g,[g.long/2],20,1.1,.3);for(const y of [7,13])slits(facesOf(oct(2.55))[1],[.9],y,1.2,.2)}for(const g of facesOf(oct(2.75))){cornice(g,TOP+.1,{out:.3});pierced(g,TOP+.1,{h:1.1})}
      for(const g of facesOf(oct(2.45)))pinnacle(g.at(g.long/2,.06),17.6,5.6,.24);k.solid(oct(1.7),TOP-.4,29.4);for(const g of facesOf(oct(1.7))){loose(TRIM,PLAIN,()=>{m.arch(g,g.long/2,25.2,27.6,g.long/2-.2,.14,.1,6);k.beam(spot(g,0,.1,28.2),spot(g,g.long/2,.1,30.6),.16,.16);k.beam(spot(g,g.long,.1,28.2),spot(g,g.long/2,.1,30.6),.16,.16)});pinnacle(g.at(0,.12),TOP+.2,6.8,.24)}
      loose(TRIM,PLAIN,()=>{k.cone(x,z,1.55,.16,29.3,37.4,8);for(let j=0;j<4;j++){const y=30.6+j*1.6,r=1.55*(1-(y-29.3)/8.6);for(let i=0;i<8;i++){const a=(i+.5)*.7854;k.cone(x+Math.sin(a)*(r+.06),z-Math.cos(a)*(r+.06),.17,.04,y,y+.42,4)}}k.cone(x,z,.12,.38,37.2,37.9,8);k.cone(x,z,.38,.05,37.9,38.8,8)})}
  })
  k.using(story(['Treasury and oratories','Schatzkammer und Oratorien'],['A small building of two floors on the north side of the choir, with windows like those of the chapel, beside low private oratories.','Ein kleiner zweigeschossiger Bau an der Nordseite des Chores mit Fenstern wie an der Kapelle, daneben niedrige private Oratorien.']),()=>{
    const ring=[[44,55.6],[44,46.2],[45.2,45.6],[51.4,45.6],[53.6,47.4],[54,51.2],[52.4,55]],O=[],fs=facesOf([...ring].reverse()).filter(f=>f.long>2.2);for(const f of fs){if(f.at(f.long/2)[1]>54.6)continue;const west=f.at(0)[0]<44.2&&f.at(f.long)[0]<44.2,us=f.long>5&&!west?[1.6,4.6]:west?[5.6]:[f.long/2];for(const u of us){O.push(...pointed(f,u,4.4,1.5,4,{n:2,rings:[.14,.36]}),...pointed(f,u,14.2,1.5,5.6,{n:2,rings:[.14,.36]}));wimperg(f,u,18.8,1.25,23.4)}cornice(f,21.8,{out:.35});pierced(f,21.8,{out:.15,h:1});o.lines(f,[[3.4,.28,.22],[11.4,.24,.16]])}
    k.solid(ring,-1,21.8,{openings:O});for(const [x,z,a,b] of [[48.3,45.6,0,-1],[51.6,45.6,.45,-1],[53.8,47.4,1,-.5],[54,51.4,1,.25]]){const l=Math.hypot(a,b),n=[a/l,b/l],q=(d,w)=>[[x+n[0]*d+n[1]*w,z+n[1]*d-n[0]*w],[x+n[0]*d-n[1]*w,z+n[1]*d+n[0]*w],[x-n[0]*.3-n[1]*w,z-n[1]*.3+n[0]*w],[x-n[0]*.3+n[1]*w,z-n[1]*.3-n[0]*w]];for(const [y0,y1,d] of [[-1,3.6,2],[3.6,12.6,1.7],[12.6,18,1.4],[18,22.9,1.1]]){k.solid(q(d,.45),y0,y1);loose(TRIM,PLAIN,()=>k.solid(q(d+.12,.54),y1-.16,y1+.04))}}
    k.using({ink:SLATES,kind:SLATE},()=>{const e=[[44.6,46.6],[51,46.2],[53.2,48],[53.4,51],[51.6,53.4],[44.6,53.4]],a=[46.6,26.4,49.4],b=[51.2,26.4,49.4],p=i=>[e[i][0],22,e[i][1]];o.up(p(0),p(1),b,a);o.up(p(1),p(2),b);o.up(p(2),p(3),b);o.up(p(3),p(4),b);o.up(p(4),p(5),a,b);o.up(p(5),p(0),a)});m.finial(46.6,26.3,49.4,1.6);m.finial(51.2,26.3,49.4,1.6)
    const [x,z]=[44,45.9],oct=r=>round(x,z,r,8,22.5);k.solid(oct(2.6),-1,3.8);k.solid(oct(2.4),3.7,12.4);k.solid(oct(2.25),12.3,20.8);for(const y of [3.8,8.6,12.4,17])loose(TRIM,PLAIN,()=>k.solid(oct(2.62),y-.1,y+.14));for(const [i,y] of [1.6,5.2,9.6,13.6,18].entries())for(const j of [1,2,3])slits(facesOf(oct(2.42))[(j+6)%8],[.9],y+j*.2,1.3,.26),void i;for(const g of facesOf(oct(2.6))){cornice(g,21,{out:.35});pierced(g,21,{h:1})}k.solid(oct(1.75),20.6,25);for(const g of facesOf(oct(1.75))){loose(TRIM,PLAIN,()=>m.arch(g,g.long/2,21.6,23.6,g.long/2-.2,.12,.08,6));cornice(g,25.1,{out:.3})}m.hood(oct(2.05),[[0,25],[1.95,29.6]],{ink:SLATES,kind:SLATE,seams:0});m.finial(x,29.4,z,2)
    // Low oratories and the southern turret.
    for(const [a,b,f] of [[52.6,55.4,s.N(52.6,38.3,43.4)],[70.7,74.6,s.S(74.6,38.3,43.4)]]){k.solid([[38.3,a],[43.4,a],[43.4,b],[38.3,b]],-1,10.6,{openings:[1.4,3.7].flatMap(u=>pointed(f,u,4,1.1,3.8,{n:2})),top:[LEAD,CLOTH]});cornice(f,10.7,{out:.3});pierced(f,10.7,{h:1})}
    {const [x,z]=[46.8,73],oct=r=>round(x,z,r,8,22.5);k.solid(oct(2.1),-1,12);k.solid(oct(1.95),11.9,25.4);for(const y of [4.4,12,18.6])loose(TRIM,PLAIN,()=>k.solid(oct(2.25),y-.1,y+.14));for(const y of [6,10,14.4,20])slits(facesOf(oct(2.1))[3],[.8],y,1.2,.24);for(const g of facesOf(oct(2.1))){cornice(g,25.5,{out:.3});pierced(g,25.5,{h:.9})}m.hood(oct(1.75),[[0,25.6],[1.65,30.4]],{ink:SLATES,kind:SLATE,seams:0});k.solid(oct(1.6),25.2,25.8);m.finial(x,30.2,z,1.6)}
  });void Q
}

/** Barracks and stores of the 19th century in the northern court. */
function barracks(k,m,o,{spot,cornice,ridge}){
  const {loose,block}=m,red={ink:TILE,kind:TILES,ridge:'#a45f47'}
  k.using(story(['Barracks','Kasernenbauten'],['After Louis XIV left for Versailles in 1682, the castle became a factory, a military school, an arsenal and barracks. The Defence Historical Service has worked here since 1948.','Nachdem Ludwig XIV. 1682 nach Versailles gezogen war, wurde das Schloss Manufaktur, Militärschule, Arsenal und Kaserne. Seit 1948 arbeitet hier der Historische Dienst der Verteidigung.']),()=>{
    const pane=(f,u,y,w,h,kind='rect')=>m.lights(f,u,y,{n:1,w,h,kind,deep:.25,over:false,frame:kind==='rect'?[TRIM,.14]:undefined,bars:[2,3,'#e6e2d6'],ink:TRIM}),house=(b,y0,y1,rows)=>{const [u0,v0,u1,v1]=b,O=[];for(const [f,us,ys,w,h,kind] of rows)for(const y of ys)for(const u of us)O.push(...pane(f,u,y,w,h,kind));k.using({ink:PLASTERY,kind:ASHLAR},()=>k.solid(box(...b),y0,y1,{openings:O}));for(const f of [N(v0,u0,u1),S(v1,u0,u1),E(u1,v0,v1),We(u0,v0,v1)]){cornice(f,y1+.05,{out:.3,h:.35});loose(TRIM,PLAIN,()=>block(f,0,f.long,-.1,.5,.1))}}
    const even=(f,every)=>{const n=Math.max(1,Math.round(f.long/every));return Array.from({length:n},(_,i)=>(i+.5)*f.long/n)}
    // Two halls side by side with tiled gables, and the slim office beside them.
    for(const [u0,u1] of [[-41.4,-30.2],[-30.2,-19]]){const s=S(-16.6,u0,u1),n=N(-69,u0,u1),e=u0<-35?We(-41.4,-69,-16.6):E(-19,-69,-16.6),c=s.long/2;house([u0,-69,u1,-16.6],-1,8.2,[[s,[c-3.4,c+3.4],[1],1.1,2],[s,[c-3.4,c,c+3.4],[4.8],1.1,1.9],[n,[c-3.4,c+3.4],[1,4.8],1.1,1.9],[e,even(e,4.4),[1,4.8],1.1,1.9]]);k.using({ink:PLASTERY,kind:ASHLAR},()=>{for(const f of [s,n])m.gable(f,8.1,11,{thick:.4,cope:TRIM,copeWide:.2})});loose('#8b7d68',WOOD,()=>block(s,c-.8,c+.8,0,2.8,.06));loose('#a8644b',PLAIN,()=>{for(const u of [.3,s.long-.3])block(s,u-.28,u+.28,0,8,.12);m.arch(s,c,0,2.8,.8,.3,.12,8)});loose('#4a4f55',GLASS,()=>k.polygon(Array.from({length:10},(_,i)=>spot(s,c+Math.cos(i*.6283)*.42,.03,9.5+Math.sin(i*.6283)*.42))));loose(TRIM,PLAIN,()=>m.arch(s,c,9.5,9.5,.42,.14,.1,10,0,360));ridge(u0,-69.2,u1,-16.4,8.2,11.1,{...red,over:.1});loose('#9fb0ba',GLASS,()=>{for(const v of [-60,-49,-38,-27])for(const q of [-1,1]){const a=(u0+u1)/2+q*2.8,g=q>0?E(a,v-2.6,v+2.6):We(a,v-2.6,v+2.6);k.quad(spot(g,0,1,9.4),spot(g,5.2,1,9.4),spot(g,5.2,-1,10.55),spot(g,0,-1,10.55))}})}
    {const b=[-16,-70,-6.4,-16.6],s=S(-16.6,-16,-6.4),e=E(-6.4,-70,-16.6);house(b,-1,8.6,[[e,even(e,4.6),[1],1.1,2,'round'],[e,even(e,4.6),[5],1.1,1.9],[s,[4.8],[.8],1.7,2.9,'round'],[s,[4.8],[5],1.7,2.4,'round']]);k.using({ink:PLASTERY,kind:ASHLAR},()=>m.gable(s,8.5,11.3,{thick:.4,cope:TRIM,copeWide:.3}));m.quoins(s,0,.4,8.4);m.quoins(s,s.long,.4,8.4);ridge(-16,-70,-6.4,-16.5,8.6,11.3,{over:.15})}
    {const b=[-22.4,-121,-6,-74.6],e=E(-6,-121,-74.6),w=We(-22.4,-121,-74.6),s=S(-74.6,-22.4,-6),n=N(-121,-22.4,-6);house(b,-1,15.4,[...[e,w].map(f=>[f,even(f,3.6),[1,5.2,9.2,12.7],1.1,1.9]),...[s,n].map(f=>[f,even(f,4),[1,5.2,9.2,12.7],1.1,1.9])]);for(const f of [e,w,s,n])o.lines(f,[[4.4,.2,.12],[8.4,.2,.12],[12,.2,.14]]);ridge(...b,15.4,18.6,{n:8,s:8,ink:'#9aa6b0',kind:PLAIN});for(const v of [-113,-101,-94,-83])o.stack(...P(-14.2,v),97,17,20,{l:1.8,w:.8,style:'plain',hat:false})}
    // The arms pavilion with its tiled roof.
    {const b=[15.4,-53.6,29.6,-17],e=E(29.6,-53.6,-17),w=We(15.4,-53.6,-17),s=S(-17,15.4,29.6),n=N(-53.6,15.4,29.6),us=f=>even(f,4.6);house(b,-1,4.6,[...[e,w,s,n].flatMap(f=>[[f,us(f).filter((_,i)=>i%3!==2),[2.2],1.5,1.4,'segment'],[f,us(f).filter((_,i)=>i%3===2),[.3],1.4,3.3,'segment']])]);loose('#b98a6c',PLAIN,()=>{for(const f of [e,w,s,n])for(const u of us(f))block(f,u-.95,u+.95,3.66,3.95,.06)});ridge(...b,4.6,9.2,{n:6.5,s:6.5,...red});o.stack(...P(22.5,-42),97,7,10.4,{l:1.2,w:.7,style:'plain',hat:false})}
    // The long store under a high tiled roof, and the lean-to on the wall behind it.
    {const b=[60.2,-62,80,13.4],e=E(80,-62,13.4),w=We(60.2,-62,13.4),s=S(13.4,60.2,80),n=N(-62,60.2,80);house(b,-1,12.4,[[w,even(w,5.2),[1,5.4,9.3],1.2,2.2],[e,even(e,5.2),[7,9.7],1.1,1.6],...[s,n].map(f=>[f,even(f,4.6),[1,5.4,9.3],1.2,2.2])]);for(const f of [w,s,n])o.lines(f,[[4.6,.22,.14],[8.7,.2,.12]]);ridge(...b,12.4,18,{n:7.6,s:7.6,...red});for(const f of [w,e])for(const u of even(f,5.2))m.dormer(...f.at(u,-1.9),f.turn+90,13.9,{w:1.3,h:1.2,ink:TRIM,kind:PLAIN})
      k.using({ink:PLASTERY,kind:ASHLAR},()=>k.solid(box(80,-60,87.4,13),-1,5.4,{top:['#9aa6b0',CLOTH]}))}
    {const b=[75.4,20.6,87,88],w=We(75.4,20.6,88),n=N(20.6,75.4,87),us=even(w,4.6);house(b,-1,5.6,[[w,us.filter((_,i)=>i%4!==2),[1.2],2.2,2.9],[n,[3,7.6],[1.2],1.3,2.4]]);loose('#a08f77',WOOD,()=>{for(const u of us.filter((_,i)=>i%4===2))block(w,u-1.2,u+1.2,0,3.4,.05)});loose(TRIM,PLAIN,()=>{for(let i=0;i<=us.length;i++)block(w,i*w.long/us.length-.4,i*w.long/us.length+.4,0,5.4,.12)});const a=P(75.1,20.4),c=P(75.1,88),d=P(87,88),e=P(87,20.4);k.using({ink:TILE,kind:TILES},()=>o.up(at(a,5.6),at(c,5.6),at(d,8.7),at(e,8.7)));k.using({ink:PLASTERY,kind:ASHLAR},()=>{for(const [p,q] of [[a,e],[c,d]]){const t=[at(p,5.5),at(q,5.5),at(q,8.65)];k.polygon(t);k.polygon([...t].reverse())}})}
  });void EARTH
}

export const castle=surveyed({
  id:'vincennes',name:['Château de Vincennes','Schloss Vincennes'],place:['France','Frankreich'],spot:[2.436,48.8429],zero:53.9,survey:170,office:'fr',park:230,reach:232,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  soil:{uGrass:'#65803f',uDry:'#7d8b50',uSoil:'#8a7f66',uRock:'#a39c88',uTree:'#3c5633',uPath:'#d8ccb2'},
  // Of the many trees around, only a part is drawn, the nearer ones first.
  clear:(x,z)=>yard(x,z)||Math.abs(Math.sin(x*12.99+z*78.23)*43758.5)%1<(Math.hypot(x,z)>190?.68:.4),woods:[90,.2],
  land:(x,z,y)=>{for(const [r,d] of MOAT)if(within(r,x,z))return d;return y},
  look:{loose:true,wall:['#e3d9c4',6],trim:'#ece4d0',windows:{wide:1.3,high:1.8,every:5.6,story:3.6,sill:false},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the walls, towers, roofs and the chapel come from the laser survey of the French mapping agency. Fronts, windows and carving are drawn by hand after photographs, to about half a metre on the main fronts. The Queen’s Pavilion was under a tent when the laser flew over, so its roof is partly estimated, as are the fronts towards the eastern moat and the smaller buildings of the army. The rose window and the open gable of the chapel are simplified. The inside is not shown.','Gelände, Umrisse und Höhen der Mauern, Türme, Dächer und der Kapelle stammen aus der Laservermessung des französischen Kartenamts. Fronten, Fenster und Bauschmuck sind von Hand nach Fotografien gezeichnet, an den Hauptfronten auf etwa einen halben Meter genau. Der Pavillon der Königin stand beim Laserflug unter einem Zelt, darum ist sein Dach teilweise geschätzt, ebenso die Fronten zum östlichen Graben und die kleineren Militärbauten. Fensterrose und durchbrochener Giebel der Kapelle sind vereinfacht. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The keep of Charles V, his chapel and his walls, with the pavilions of Louis XIV and the buildings of the army.','Donjon, Kapelle und Mauern Karls V., dazu die Pavillons Ludwigs XIV. und die Bauten des Militärs.']]],
  mini:{view:[[-20,8,10],140,34,330],foot:-13},
  home:[[-38,6,20],128,22,215],
  sights:[[['The keep','Der Donjon'],[-98,18,22],232,6,92],[['Gate of the keep','Tor des Donjons'],[-74,12,26],92,7,62,0],[['Holy Chapel','Sainte-Chapelle'],[16,18,63],262,8,58,0],[['Royal court','Königlicher Hof'],[-20,8,130],355,14,120,0],[['Village Tower','Dorfturm'],[22,14,-150],338,8,100],[['From the woods','Vom Wald aus'],[-20,8,175],192,7,120],[['From above','Von oben'],[0,0,10],180,62,400]],
  story:[['Kings of France had a manor in the hunting forest of Vincennes from the 12th century. In the middle of the Hundred Years’ War they built a fortress beside it. The keep was begun in 1361 and finished about 1370. Around it Charles V laid more than one kilometre of walls with nine towers, big enough for a town of the court. In 1379 he founded the chapel.','Seit dem 12. Jahrhundert besaßen die Könige von Frankreich ein Landhaus im Jagdwald von Vincennes. Mitten im Hundertjährigen Krieg bauten sie daneben eine Festung. Der Donjon wurde 1361 begonnen und um 1370 vollendet. Karl V. legte über einen Kilometer Mauern mit neun Türmen darum, Platz genug für eine Stadt des Hofes. 1379 stiftete er die Kapelle.'],
    ['Louis Le Vau built two pavilions for the young Louis XIV, but in 1682 the king moved to Versailles. The keep was a prison until 1784, among its inmates were Nicolas Fouquet, Diderot and the Marquis de Sade. In March 1804 the Duke of Enghien was shot in the moat. Then the army turned the castle into an arsenal and a fort. In August 1944 German troops shot resistance fighters here and set the pavilions on fire. The keep was restored from 1995 to 2007.','Louis Le Vau baute zwei Pavillons für den jungen Ludwig XIV., doch 1682 zog der König nach Versailles. Der Donjon war bis 1784 Gefängnis, hier saßen Nicolas Fouquet, Diderot und der Marquis de Sade. Im März 1804 wurde der Herzog von Enghien im Graben erschossen. Danach machte das Militär das Schloss zu Arsenal und Fort. Im August 1944 erschossen deutsche Truppen hier Widerstandskämpfer und steckten die Pavillons in Brand. Von 1995 bis 2007 wurde der Donjon restauriert.']],
  sources:[['Château de Vincennes, Centre des monuments nationaux: history','https://www.chateau-de-vincennes.fr/en/discover/history-of-the-chateau-de-vincennes'],['Château de Vincennes: a royal fortress','https://www.chateau-de-vincennes.fr/en/discover/a-royal-fortress'],['Château de Vincennes: Panorama historique (French)','https://www.chateau-de-vincennes.fr/content/download/9923479/file/Panorama%20historique%20du%20ch%C3%A2teau.pdf?version=1&inLanguage=fre-FR'],['Ministère de la Culture, base Mérimée PA00079920 (French)','https://pop.culture.gouv.fr/notice/merimee/PA00079920']]
})
