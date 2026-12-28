import {caps} from './caps.js'
import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,GLASS,grow,CLOTH,IRON,LEAVES,outline,PLAIN,PLASTER,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'
import {ruins} from './ruin.js'
import {surveyed} from './survey.js'

// Schönbrunn in its own frame: u along the garden front to the east-south-east, v from that front into the garden, both in metres,
// turned by 19.84 degrees against north. Level 0 is 190 m above the sea, the court at -1, the garden at 0.6, the Gloriette at 50.
// Outlines, roofs and the hill follow the Austrian surface model of one metre; the rows of windows were read from eight photographs.
const A=19.84/57.29578,C=Math.cos(A),S=Math.sin(A),R=([u,v])=>[u*C-v*S,u*S+v*C],frameOf=(x,z)=>[x*C+z*S,-x*S+z*C]
const WALL='#e3c06c',GOLD='#d9ad58',CREAM='#efe0b6',WHITE='#ece7d8',STONE='#cfc8b6',ROOF='#4c3b33',RED='#a9583c',SHUT='#6a6656',GREEN='#274034',DIM='#4a5152',LAWN='#6f9048',GRAVEL='#cfc3a8',HEDGE='#46612f',GILT='#cfa23a'
/** The right half of the outline of the palace, from the middle of the garden front round to the court. */
const HALF=[[15.2,-.7],[18.6,-4.9],[48.3,-5.2],[48.3,0],[86.7,0],[86.7,-6.4],[89.7,-6.4],[89.7,-54.6],[81.6,-54.6],[81.6,-58.8],[51.4,-58.8],[51.4,-37.2],[34.8,-37.2],[34.8,-23.8]],whole=half=>[...half,...half.map(([u,v])=>[-u,v]).reverse()]
const YARDS=[[[62.5,-40],[80.5,-40],[80.5,-18.5],[62.5,-18.5]],[[-70,-26.5],[-52.5,-26.5],[-52.5,-17.2],[-70,-17.2]],[[-70,-45.5],[-61,-45.5],[-61,-38.5],[-70,-38.5]]]
/** The ground along the middle axis: [metres into the garden, height]. */
const HILL=[[-40,-.4],[0,.6],[100,1.1],[200,1.5],[350,1.9],[370,2.2],[403,2.4],[404.5,7.9],[418,8.3],[430,12],[450,14.8],[470,16.2],[490,19.4],[510,23.5],[530,27.7],[550,28.6],[570,31.5],[590,35.4],[610,39],[626,40.8],[692,40.9],[710,44.6],[730,45.6],[752,46.9],[771,50.4],[783,50.3],[787,45.8],[900,44]]
const slope=v=>{const i=Math.max(1,HILL.findIndex(h=>h[0]>=v)),[a,b]=[HILL[i-1],HILL[i]];return v>900?44:a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(v-a[0])/(b[0]-a[0])))},soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const mine=[[[-112,-226],[112,-226],[112,-88],[92,-56],[92,1],[-92,1],[-92,-56],[-112,-88]],[[-196,-218],[-108,-218],[-108,-112],[-196,-112]],[[108,-214],[198,-214],[198,-112],[108,-112]]].map(r=>r.map(R))
const clear=(x,z)=>{const [u,v]=frameOf(x,z);return mine.some(r=>within(r,x,z))||Math.abs(u)<71&&v>-60}
function land(x,z,natural){
  const [u,v]=frameOf(x,z),a=Math.abs(u)
  if(a<90&&v>-190&&v<-56||a<66&&v>-229&&v<-180||a<52&&v>-60&&v<-22)return -1.25
  const own=soft(205,250,v)*(1-soft(880,1100,v))*(1-soft(230,420,a));natural+=(slope(v)-natural)*own
  if(a<78&&v>366&&v<413)return 1
  if(a<70&&v>=-1&&v<870||a<48&&v>-8&&v<0)return natural-(v>240?soft(240,300,v)*3+.5:.5)
  return natural
}
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  const m=mason(k,{stone:WHITE,trim:CREAM,roof:ROOF,metal:DIM}),{block,loose,balustrade,figure,vase}=m,{cap}=caps(k,m),{P,on,ccw,square,plate,spread,glass,hip,flue,cornice,town}=fronts(k,m,cap,{rim:CREAM,flue:'#d8c9a4',roof:ROOF})
  const ring=r=>ccw(r.map(R)),F=(a,b)=>face(R(a),R(b)),paint=(ink,kind,draw)=>k.using({ink,kind},draw),V=(u,v,y)=>spot(u,y,v)
  const line=(ink,pts,w,h=w)=>loose(ink,PLAIN,()=>{for(let i=0;i<pts.length-1;i++)k.beam(V(...pts[i]),V(...pts[i+1]),w,h)}),sheet=(ink,r,y,kind=CLOTH)=>k.using({ink,kind,loose:true},()=>k.lid(ring(r),y))
  const pole=(u,v,r,y0,y1,ink=WHITE,n=8)=>loose(ink,PLAIN,()=>{const [x,z]=R([u,v]);k.cone(x,z,r*1.5,r*1.4,y0,y0+.35,n);k.cone(x,z,r,r*.85,y0+.35,y1-.35,n);k.cone(x,z,r*.95,r*1.5,y1-.35,y1,n)})
  /** A wall for both halves: a place on it is counted from a, on the left half from its mirror image. */
  const sides=(a,b,draw)=>[1,-1].flatMap(s=>{const f=s>0?F(a,b):F([-b[0],b[1]],[-a[0],a[1]]);return draw(f,u=>s>0?u:f.long-u,s)})
  /** A closed iron railing between [u, v, height of the foot]. */
  const rail=pts=>{line('#33362f',pts.map(([u,v,y])=>[u,v,y+1]),.1,.08);line('#33362f',pts.map(([u,v,y])=>[u,v,y+.12]),.07);loose('#3d4038',IRON,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.42)),q=t=>V(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);for(let j=0;j<n;j++){const [x,y,z]=q(j/n),[c,d,e]=q((j+1)/n);k.beam([x,y+.12,z],[c,d+1,e],.045);k.beam([x,y+1,z],[c,d+.12,e],.045)}}})}

  /** A figure cut from stone: its outline [across, up] stands upright on u, v and is seen from the palace. s mirrors it. */
  const shape=(ink,u,v,y,size,pts,thick=.35,s=1)=>loose(ink,PLAIN,()=>{const f=F([u,v],[u-1,v]);let e=pts.map(([a,b])=>[a*size*s,y+b*size]);if(e.reduce((t,q,i)=>t+q[0]*e[(i+1)%e.length][1]-q[1]*e[(i+1)%e.length][0],0)<0)e=e.reverse();k.plate(f.frame(0,-thick/2),e,[],thick)})
  const WING=[[.05,.1],[.35,.42],[.75,.62],[1.15,.66],[1.5,.5],[1.36,.36],[1.28,.18],[1.08,.2],[1,-.02],[.8,.04],[.7,-.18],[.5,-.06],[.36,-.25],[.05,-.2]]
  /** An eagle with spread wings, about three times its size wide. two: with two heads. */
  const eagle=(u,v,y,size,ink,two)=>{const [x,z]=R([u,v]);loose(ink,PLAIN,()=>{k.cone(x,z,.16*size,.3*size,y-.55*size,y-.1*size,8);k.cone(x,z,.3*size,.13*size,y-.1*size,y+.4*size,8);for(const e of two?[1,-1]:[0]){const a=u+e*.2*size,[p,q]=R([a,v]);k.beam(V(u,v,y+.35*size),V(a,v,y+.6*size),.18*size);k.cone(p,q,.13*size,.15*size,y+.52*size,y+.64*size,8);k.cone(p,q,.15*size,.04,y+.64*size,y+.76*size,8);k.beam(V(a,v,y+.64*size),V(a+(e||-1)*.32*size,v,y+.58*size),.08*size)}});for(const s of [1,-1])shape(ink,u,v,y+.1*size,size,WING,.16*size,s)}
  /** A bare figure h high that faces the palace. e: the side of the raised arm. */
  const hero=(u,v,y,h,e=1)=>loose(WHITE,PLAIN,()=>{const q=(a,b,c=0)=>V(u+a*h*e,v+c*h,y+b*h),limb=(a,b,w)=>k.beam(a,b,w*h);limb(q(-.06,0),q(-.09,.27,-.04),.09);limb(q(-.09,.27,-.04),q(-.06,.5),.12);limb(q(.1,0),q(.09,.27),.09);limb(q(.09,.27),q(.05,.5),.12);const [x,z]=R([u,v]);k.cone(x,z,.12*h,.1*h,y+.46*h,y+.6*h,8);k.cone(x,z,.1*h,.155*h,y+.6*h,y+.78*h,8);k.cone(x,z,.155*h,.05*h,y+.78*h,y+.85*h,8);k.cone(x,z,.05*h,.075*h,y+.85*h,y+.9*h,8);k.cone(x,z,.075*h,.06*h,y+.9*h,y+.98*h,8);k.cone(x,z,.06*h,.02*h,y+.98*h,y+1.01*h,8);limb(q(.14,.8),q(.3,.84),.07);limb(q(.3,.84),q(.34,1.03,-.03),.06);limb(q(-.14,.8),q(-.25,.62),.07);limb(q(-.25,.62),q(-.14,.5,-.08),.06)})
  /** An urn with a wide mouth. */
  const vessel=(x,y,z,h,ink=WHITE)=>loose(ink,PLAIN,()=>{for(const [a,b,c,d] of [[.24,.2,0,.06],[.1,.08,.06,.2],[.1,.3,.2,.42],[.3,.27,.42,.62],[.27,.17,.62,.76],[.17,.29,.76,.94],[.31,.31,.94,1]])k.cone(x,z,a*h,b*h,y+c*h,y+d*h,10)})

  /* ---- The fronts of the palace ---- */
  // Closed shutters lie in the opening, the lights of a window have white bars.
  const shutter=(f,u,y,w,h,ink,round)=>loose(ink,WOOD,()=>{const o=-.13,top=round?y+h/2-w/2:y+h/2;if(round)k.polygon(outline('round',w,h).map(([a,b])=>P(f,u+a,y-h/2+b,o)));else plate(f,u-w/2,u+w/2,y-h/2,top,o);for(let b=y-h/2+.5;b<top;b+=.55)plate(f,u-w/2+.12,u+w/2-.12,b,b+.1,o+.02)})
  const hole=(f,u,y,w,h,{ink,round,e=.24,bars=[2,4]}={})=>{if(ink)shutter(f,u,y,w,h,ink,round);const o=glass(f,u,y,w,h,{rim:round?null:CREAM,e,kind:round?'round':'rect',bars:ink?null:bars});if(round)loose(CREAM,PLAIN,()=>{m.arch(f,u,y-h/2,y+h/2-w/2,w/2,.24,.08,10);if(!ink){for(const e of [-.17,.17])plate(f,u+e*w-.05,u+e*w+.05,y-h/2,y+h/2-.12,-.14);for(let i=1;i<bars[1];i++)plate(f,u-w/2,u+w/2,y-h/2+h*i/bars[1]-.05,y-h/2+h*i/bars[1]+.05,-.13)}});return o}
  const lintel=(f,u,y,w)=>loose(CREAM,PLAIN,()=>{block(f,u-w/2-.35,u+w/2+.35,y,y+.22,.32,-.1,.16);plate(f,u-w/2-.2,u+w/2+.2,y-.55,y,.05)})
  /** Pilasters with capitals from the ledge of the ground floor to the frieze. */
  const pilaster=(f,u,{w=1.15,ink=CREAM,cup=ink,o=.24}={})=>{loose(ink,PLAIN,()=>{block(f,u-w*.62,u+w*.62,5.75,6.9,o+.1);block(f,u-w*.55,u+w*.55,6.9,7.15,o+.05);block(f,u-w/2,u+w/2,7.15,16.3,o)});loose(cup,PLAIN,()=>{block(f,u-w*.56,u+w*.56,16.3,16.75,o+.08);block(f,u-w*.72,u+w*.72,16.75,17.15,o+.2);block(f,u-w*.62,u+w*.62,17.15,17.35,o+.24);for(const s of [-.62,.62])block(f,u+s*w-.17,u+s*w+.17,16.45,17.05,o+.27)})}
  const LEVELS={
    // Towards the garden and the sides: doors, tall windows under a straight hood, two rows of small ones.
    garden:(f,u,ink=SHUT)=>[hole(f,u,2.2,1.85,3.2,{ink}),hole(f,u,8.2,1.85,3.5,{ink}),hole(f,u,12.9,1.7,1.5,{bars:[4,2]}),hole(f,u,16.05,1.7,2.35,{bars:[4,3]})],
    // The middle of the garden front with the Great Gallery behind it.
    middle:(f,u,ink=SHUT)=>[hole(f,u,2.4,2,3.5,{ink:'#3c463f'}),hole(f,u,8.3,2.15,5.1,{ink,round:true}),hole(f,u,15.8,1.9,2.4,{bars:[4,3]})],
    // The recessed fronts of the court, and its projecting wings.
    court:(f,u)=>[hole(f,u,2.1,1.5,2.7,{bars:[4,6]}),hole(f,u,8.85,2.1,4.7,{ink:GREEN,round:true}),hole(f,u,15.35,1.65,2.9,{ink:GREEN})],
    wing:(f,u)=>[hole(f,u,2.1,1.5,2.7,{bars:[4,6]}),hole(f,u,8.5,1.85,3.8,{ink:GREEN}),hole(f,u,15.4,1.7,3,{ink:GREEN})]
  }
  function front(f,at,style,axes,columns,{ink,cup=CREAM,skip=[],hood=style!=='middle'&&style!=='court'}={}){
    for(const u of columns)pilaster(f,at(u),{cup})
    loose(CREAM,PLAIN,()=>{
      const l=f.long;block(f,-.05,l+.05,5.25,5.75,.34,-.1,.12);block(f,-.05,l+.05,17.4,18.75,.2);block(f,-.1,l+.1,18.75,19.05,.45,-.1,.2);block(f,-.15,l+.15,19.05,19.5,.85,-.1,.5)
      for(let u=.4;u<l-.2;u+=.8)block(f,u-.16,u+.16,18.8,19.05,.75)
      if(style==='middle')block(f,0,l,12.95,13.2,.14)
      for(const y of [1.5,2.35,3.2,4.05,4.85])plate(f,0,l,y,y+.07,.02)
    })
    loose('#b9b2a2',PLAIN,()=>block(f,-.03,f.long+.03,-1.2,.35+(style==='garden'||style==='middle'?.55:-.5),.09))
    if(hood)for(const u of axes)lintel(f,at(u),style==='wing'?11.2:10.75,1.85)
    return axes.flatMap((u,i)=>LEVELS[style](f,at(u),ink).filter((_,j)=>!skip.some(([a,b])=>a===i&&b===j)))
  }
  const between=list=>list.slice(1).map((u,i)=>(u+list[i])/2),OPEN=[]
  k.using(story(['Garden front','Gartenfront'],['Fischer von Erlach began the palace in 1696. Maria Theresa had it rebuilt from 1743, with Nikolaus Pacassi. The seven arched windows in the middle belong to the Great Gallery behind them.','Fischer von Erlach begann das Schloss 1696. Maria Theresia ließ es ab 1743 mit Nikolaus Pacassi umbauen. Die sieben Bogenfenster in der Mitte gehören zur Großen Galerie.']),()=>{
    const seven=[-11.85,-7.9,-3.95,0,3.95,7.9,11.85].map(u=>u+15.2),f=F([-15.2,-.7],[15.2,-.7]);OPEN.push(...front(f,u=>u,'middle',seven,[1.1,...between(seven),29.3]))
    OPEN.push(...sides([15.2,-.7],[18.6,-4.9],(g,at)=>front(g,at,'middle',[2.7],[.8,4.7])))
    const four=[2.3,6.3,10.4,14.4,18.9,22.9,26.9];OPEN.push(...sides([18.6,-4.9],[48.3,-5.2],(g,at)=>front(g,at,'garden',four,[.5,4.3,8.35,12.4,16.1,17.2,20.9,24.9,29])))
    OPEN.push(...sides([48.3,-5.2],[48.3,0],(g,at)=>front(g,at,'garden',[2.5],[4.5])))
    const c=19.2,wide=[c-14.9,c-10.4,c-6,c+6,c+10.4,c+14.9]
    OPEN.push(...sides([48.3,0],[86.7,0],(g,at)=>{
      const open=front(g,at,'garden',wide,[.9,c-12.65,c-8.2,c-3.9,c-2.6,c+2.6,c+3.9,c+8.2,c+12.65,37.5]);loose(CREAM,PLAIN,()=>{block(g,c-1.9,c+1.9,11.4,11.65,.4);block(g,c-1.5,c-1.1,10.6,11.4,.25);block(g,c+1.1,c+1.5,10.6,11.4,.25);block(g,c-2.2,c+2.2,5.3,5.75,1.3);for(const s of [-1.6,1.6])block(g,c+s-.25,c+s+.25,4.3,5.3,.9,-.1,.15)})
      loose('#33362f',IRON,()=>{for(const [y,h] of [[6.65,.1],[5.85,.07]])block(g,c-2.1,c+2.1,y,y+h,1.25,1.18);for(let u=c-2.1;u<c+2.1;u+=.3)block(g,u,u+.05,5.8,6.7,1.24,1.19)})
      return [...open,hole(g,c,2.2,1.85,3.2,{ink:SHUT}),hole(g,c,8.2,1.7,4.6,{ink:SHUT,round:true}),hole(g,c,12.9,1.7,1.5,{bars:[4,2]}),hole(g,c,16.05,1.7,2.35,{bars:[4,3]})]
    }))
  })
  const eleven=Array.from({length:11},(_,i)=>24.1+(i-5)*4.36)
  k.using(story(['Side fronts','Seitenfronten'],['Each side has eleven windows in a row. A clock with an eagle stands over the middle, below it a balcony on columns leads to the private gardens.','Jede Seite hat elf Fenster in einer Reihe. Über der Mitte steht eine Uhr mit Adler, darunter führt ein Balkon auf Säulen zu den Kammergärten.']),()=>{
    OPEN.push(...sides([86.7,0],[86.7,-6.4],(g,at)=>front(g,at,'garden',[4.1],[1.2],{ink:SHUT})),...sides([86.7,-6.4],[89.7,-6.4],(g,at)=>front(g,at,'garden',[1.3],[],{ink:SHUT})))
    OPEN.push(...sides([89.7,-6.4],[89.7,-54.6],(g,at)=>{
      const c=24.1,open=front(g,at,'garden',eleven,[.75,...between(eleven),47.4],{ink:GREEN});loose(CREAM,PLAIN,()=>{block(g,c-6.6,c+6.6,5.2,5.75,2.6);for(const u of [-6.2,-5.4,-2.6,-1.8,1.8,2.6,5.4,6.2]){const [x,z]=g.at(c+u,2.15);k.cone(x,z,.42,.4,.5,1.2,8);k.cone(x,z,.3,.26,1.2,4.8,8);k.cone(x,z,.28,.45,4.8,5.2,8)}})
      const q=(u,o)=>{const [x,z]=g.at(u,o);return frameOf(x,z)};rail([[...q(c-6.4,.2),5.75],[...q(c-6.4,2.5),5.75],[...q(c+6.4,2.5),5.75],[...q(c+6.4,.2),5.75]])
      clock(g,c,22.6,1.15,true);return open
    }))
  })
  /** A clock in a carved frame that stands on the balustrade. */
  function clock(f,u,y,r,eagle){
    const disc=(q,o,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>P(f,u+Math.cos(i*.314)*q,y+Math.sin(i*.314)*q,o))))
    loose(STONE,PLAIN,()=>{block(f,u-r*1.75,u+r*1.75,y-r*1.5,y+r*.6,.15,-.55);block(f,u-r*1.25,u+r*1.25,y+r*.6,y+r*1.25,.15,-.55);block(f,u-r*.7,u+r*.7,y+r*1.25,y+r*1.6,.3,-.6);for(const s of [-1,1]){const [x,z]=f.at(u+s*r*2.1,-.2);k.cone(x,z,r*.5,r*.35,y-r*1.5,y-r*.2,8);k.cone(x,z,r*.35,.1,y-r*.2,y+r*.3,8)}})
    disc(r,.18,WHITE);disc(r*.72,.2,'#26282b');line(GILT,[[...frameOf(...f.at(u,.24)),y],[...frameOf(...f.at(u+r*.3,.24)),y+r*.5]],.09);line(GILT,[[...frameOf(...f.at(u,.24)),y],[...frameOf(...f.at(u,.24)),y+r*.8]],.07)
    if(eagle){const [x,z]=f.at(u,-.2);loose(GILT,PLAIN,()=>{k.cone(x,z,.3,.42,y+r*1.6,y+r*2.1,8);k.cone(x,z,.42,.12,y+r*2.1,y+r*2.7,8);for(const s of [-1,1])k.beam(P(f,u,y+r*2,-.2),P(f,u+s*r*1.3,y+r*2.7,-.2),.16,.5)})}
  }
  k.using(story(['Court front','Hoffront'],['Two flights of steps lead from the court to the main floor. Six tall columns carry the balcony above. Emperor Francis Joseph was born in this palace in 1830 and died here in 1916.','Zwei Treppen führen vom Ehrenhof zum Hauptgeschoss. Sechs hohe Säulen tragen den Balkon darüber. Kaiser Franz Joseph wurde 1830 in diesem Schloss geboren und starb hier 1916.']),()=>{
    const five=[2.4,6.45,10.6,14.7,18.75],c=F([10.6,-23.8],[-10.6,-23.8]),grey={cup:'#a9a69a'},wing=(a,b,n,step)=>sides(a,b,(g,at)=>{const l=g.long,us=Array.from({length:n},(_,i)=>l/2+(i-(n-1)/2)*step);return front(g,at,'wing',us,[.75,...between(us),l-.75],grey)})
    OPEN.push(...sides([34.8,-23.8],[10.6,-23.8],(g,at)=>{const us=[0,1,2,3,4,5].map(i=>2.05+i*4.03);return front(g,at,'court',us,between(us),grey)}))
    OPEN.push(...wing([34.8,-37.2],[34.8,-23.8],3,4.1),...wing([51.4,-37.2],[34.8,-37.2],4,4),...wing([51.4,-58.8],[51.4,-37.2],5,4.1),...wing([81.6,-58.8],[51.4,-58.8],7,4.15))
    // The middle: arched windows between giant columns.
    OPEN.push(...five.flatMap(u=>[hole(c,u,2.2,2.2,4.6,{ink:'#2c332f',round:true}),hole(c,u,8.95,2.2,4.5,{ink:GREEN,round:true}),hole(c,u,15.75,1.7,3.3,{ink:GREEN,round:true})]))
    loose('#d6bb78',PLAIN,()=>{for(const u of five){block(c,u-1.1,u+1.1,11.75,12.05,.25);block(c,u-.55,u+.55,11.6,12.7,.32);block(c,u-1.2,u+1.2,17.7,17.95,.2)}})
    loose(CREAM,PLAIN,()=>{for(const u of [.45,4.45,8.5,12.7,16.75,20.75]){const [x,z]=c.at(u,.95);k.cone(x,z,.95,.85,5.6,6.7,12);k.cone(x,z,.68,.62,6.7,17,14)};block(c,-.9,22.1,18.45,20.6,1.7);block(c,-1.2,22.4,20.6,21.2,2.3,-.1,1.8);block(c,0,21.2,5.25,5.6,.4)});loose('#a9a69a',PLAIN,()=>{for(const u of [.45,4.45,8.5,12.7,16.75,20.75]){const [x,z]=c.at(u,.95);k.cone(x,z,.64,.95,17,18,12);k.solid(square(x,z,2,1.8,c.turn),18,18.45)}})
    // Balcony and the two curved flights.
    const Y=5.5;sheet(STONE,[[-11.4,-24.4],[11.4,-24.4],[11.4,-29],[-11.4,-29]],Y,PLAIN);loose(WHITE,PLAIN,()=>k.solid(ring([[-11.4,-23.9],[11.4,-23.9],[11.4,-29],[-11.4,-29]]),Y-.42,Y));for(const u of [-10.8,-10,-6.7,-5.9,-2.6,-1.8,1.8,2.6,5.9,6.7,10,10.8])for(const v of [-28.5,...Math.abs(u)>9?[-26]:[]])pole(u,v,.27,-1.1,Y-.4)
    rail([[-11.2,-28.8,Y],[11.2,-28.8,Y]]);for(const s of [1,-1]){
      const way=[[11.2,-26.3,Y],[13.4,-26.6,4.1],[15.9,-27.7,2.8],[17,-29.4,2.3],[16.2,-31.4,1.3],[14.2,-34.9,-1]];paint(WHITE,PLAIN,()=>{for(let i=0;i<way.length-1;i++){const [a,b]=[way[i],way[i+1]],p=R([a[0]*s,a[1]]),q=R([b[0]*s,b[1]]);k.stairs([q[0],q[1],b[2]],[p[0],p[1],a[2]],4.2,{solidTo:i<2?a[2]-1.6:-1.2})}})
      const off=d=>way.map(([u,v,y],i)=>{const a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(u-(b[1]-a[1])/l*d)*s,v+(b[0]-a[0])/l*d,y]});rail(off(2));rail(off(-2));for(const [u,v,y] of [off(2).at(-1),off(-2).at(-1),off(2)[2]]){pole(u,v,.32,y-.2,y+1.2);loose('#30332f',PLAIN,()=>{const [x,z]=R([u,v]);k.cone(x,z,.08,.06,y+1.2,y+1.9,6);k.cone(x,z,.18,.3,y+1.9,y+2.6,6);k.cone(x,z,.32,.04,y+2.6,y+2.95,6)})}
    }
  })
  paint(WALL,PLASTER,()=>k.solid(ring(whole(HALF)),-1.6,19.5,{openings:OPEN,holes:YARDS.map(ring),under:false}))
  loose(GOLD,PLASTER,()=>{for(const [a,b] of [[[34.8,-23.8],[10.6,-23.8]],[[51.4,-37.2],[34.8,-37.2]],[[34.8,-37.2],[34.8,-23.8]],[[51.4,-58.8],[51.4,-37.2]],[[81.6,-58.8],[51.4,-58.8]]])sides(a,b,g=>{plate(g,.1,g.long-.1,12.2,13.6,.015);return []})})
  for(const y of YARDS){sheet('#8d867a',y,11.3);loose(WALL,PLASTER,()=>{for(const g of facesOf(ring(y))){const h=face(g.at(g.long),g.at(0));for(const u of spread(h.long,3.4))for(const v of [13.6,17])plate(h,u-.6,u+.6,v-.9,v+.9,.04)}})}
  // The corner towards the court that is lower than the rest.
  sides([89.7,-54.6],[89.7,-59],(g,at,s)=>{const r=ring([[81.5,-54.6],[89.7,-54.6],[89.7,-59],[81.5,-59]].map(([u,v])=>[u*s,v]));paint(WALL,PLASTER,()=>k.solid(r,-1.4,14.2));cornice(r,14.4,{h:.5});return []})

  // Balustrades with vases and figures over the cornice.
  const crown=(g,axes,{y=19.5,h=1.4,inset=.25,tall=2.2,odd=0}={})=>{balustrade(g,.1,g.long-.1,y,{h,every:g.long,step:.52,out:-inset,ink:WHITE,pier:.9});axes.forEach((u,i)=>{const [x,z]=g.at(u,-inset);loose(WHITE,PLAIN,()=>block(g,u-.5,u+.5,y,y+h+.1,-inset+.35,-inset-.35));(i+odd)%3?vase(x,y+h+.1,z,tall*.85,{ink:WHITE}):figure(x,y+h+.1,z,tall,{ink:WHITE,turn:g.turn,n:6})})}
  const pads=l=>spread(l,4.1,.7);for(const [a,b] of [[[18.6,-4.9],[48.3,-5.2]],[[48.3,0],[86.7,0]],[[89.7,-6.4],[89.7,-54.6]],[[81.6,-58.8],[51.4,-58.8]],[[51.4,-58.8],[51.4,-37.2]],[[51.4,-37.2],[34.8,-37.2]],[[34.8,-37.2],[34.8,-23.8]],[[34.8,-23.8],[11.9,-23.8]]])sides(a,b,(g,at,s)=>{crown(g,pads(g.long).filter(u=>!(a[0]===89.7&&Math.abs(u-24.1)<2.4)),{odd:s>0?0:1});return []})
  for(const [a,b] of [[[48.3,-5.2],[48.3,0]],[[86.7,0],[86.7,-6.4]],[[86.7,-6.4],[89.7,-6.4]],[[89.7,-54.6],[81.6,-54.6]],[[81.6,-54.6],[81.6,-58.8]]])sides(a,b,g=>{balustrade(g,.1,g.long-.1,19.5,{h:1.4,every:3,step:.52,out:-.25,ink:WHITE,pier:.6});return []})

  // Dark roofs with a steep foot and a flat top; the inner yards cut through them.
  {const outer=ring(whole(HALF)),deep=d=>grow(outer,-d*Math.sign(1)),yard=d=>YARDS.map(y=>grow(ring(y),d)),lay=(a,ya,b,yb,flip)=>{for(let i=0;i<a.length;i++){const j=(i+1)%a.length,q=[[a[i][0],ya,a[i][1]],[a[j][0],ya,a[j][1]],[b[j][0],yb,b[j][1]],[b[i][0],yb,b[i][1]]];k.quad(...flip?q.reverse():q)}}
    const s=within(outer,...grow(outer,.5)[0])?-1:1,o=d=>grow(outer,-d*s),i=(r,d)=>{const t=within(r,...grow(r,.5)[0])?-1:1;return grow(r,d*t)};k.using({ink:ROOF,kind:SLATE},()=>{lay(o(.9),19.6,o(4.3),24.3);for(const y of YARDS.map(ring))lay(i(y,.05),20.4,i(y,3.5),24.3,true);k.lid(o(4.3),24.3,YARDS.map(y=>i(ring(y),3.5)))})
    loose(STONE,PLAIN,()=>{for(const y of YARDS)facesOf(ring(y)).forEach(g=>{const h=face(g.at(g.long),g.at(0));block(h,0,h.long,19.4,20.4,.2,-.3)})})
    for(const [u,v,t] of [[82,-46,27.6],[83,-36,27.8],[82.6,-22,27.6],[78,-11,27.8],[66,-9.5,27.7],[56,-10,27.6],[56.6,-30,27.6],[56.4,-46,27.8],[66,-51,27.6],[75,-51,27.6],[44,-13,27.8],[36,-14,27.6],[27,-14.5,27.7]])for(const s of [1,-1]){const [x,z]=R([u*s,v]);flue(x,z,23.6,t-1.2,1,(u*7+90)%180>90?20:110)}
    for(const [u,v] of [[82.5,-51],[82.5,-10],[57,-51],[45,-30],[56,-10]])for(const s of [1,-1]){const [x,z]=R([u*s,v]);loose('#6f8f80',PLAIN,()=>{k.cone(x,z,.35,.2,24.3,25,8);k.cone(x,z,.2,.42,25,25.5,8);k.cone(x,z,.42,.05,25.5,26.4,8);k.cone(x,z,.04,.02,26.4,29.5,4)})}}

  /* ---- The raised middle ---- */
  k.using(story(['Raised middle','Mittelbau'],['The middle rises one floor above the wings. An eagle with trophies crowns the garden side, a clock the court side.','Die Mitte ist ein Geschoss höher als die Flügel. Ein Adler mit Trophäen krönt die Gartenseite, eine Uhr die Hofseite.']),()=>{
    const half=[[15.2,-.9],[18.4,-4.8],[18.4,-14],[10.5,-14],[10.5,-23.4]],r=ring(whole(half)),f=F([-15.2,-.9],[15.2,-.9]),b=F([10.5,-23.4],[-10.5,-23.4]),seven=[-11.85,-7.9,-3.95,0,3.95,7.9,11.85].map(u=>u+15.2),five=[2.3,6.35,10.5,14.65,18.7],open=[]
    const up=(g,u)=>hole(g,u,22.25,1.9,4.1,{round:true,bars:[3,5]}),band=g=>loose(CREAM,PLAIN,()=>{block(g,-.05,g.long+.05,19.5,20,.2);block(g,-.1,g.long+.1,25,25.45,.3);block(g,-.2,g.long+.2,25.45,26,.8,-.1,.4)}),post=(g,us)=>loose(CREAM,PLAIN,()=>{for(const u of us){block(g,u-.5,u+.5,19.9,25,.16);block(g,u-.6,u+.6,19.9,20.7,.24)}})
    open.push(...seven.map(u=>up(f,u)));band(f);post(f,[1,...between(seven),29.4]);open.push(...sides([15.2,-.9],[18.4,-4.8],(g,at)=>{band(g);return [up(g,at(2.5))]}),...sides([18.4,-4.8],[18.4,-14],(g,at)=>{band(g);return [up(g,at(2.6)),up(g,at(6.6))]}),...sides([10.5,-14],[10.5,-23.4],(g,at)=>{band(g);return [2.4,6.6].map(u=>hole(g,at(u),23.6,1.7,3,{ink:GREEN}))}));sides([18.4,-14],[10.5,-14],g=>{band(g);return []})
    band(b);open.push(...five.map(u=>hole(b,u,23.6,1.75,3,{ink:GREEN})));for(const [i,u] of [.4,4.3,8.4,12.6,16.7,20.6].entries()){post(b,[u]);const [x,z]=b.at(u,.9);figure(x,21.2,z,2.5,{ink:WHITE,turn:b.turn,n:6,arm:i%2>0})}
    paint(WALL,PLASTER,()=>k.solid(r,19.4,26,{openings:open}));rail([[11.7,-23.2,21.2],[11.7,-25.9,21.2],[-11.7,-25.9,21.2],[-11.7,-23.2,21.2]])
    const top=(g,us,draw)=>{balustrade(g,.05,g.long-.05,26,{h:1.4,every:4,step:.5,out:-.1,ink:WHITE,pier:.8});for(const u of us)draw(g,u)},urn=(g,u)=>{const [x,z]=g.at(u,-.1);vase(x,27.45,z,1.7,{ink:WHITE})}
    // Trophies: a cuirass between lances and flags.
    const arms=(g,u)=>{const [x,z]=g.at(u,-.1);loose(WHITE,PLAIN,()=>{k.cone(x,z,.55,.35,27.4,28.2,8);k.cone(x,z,.42,.5,28.2,29,8);k.cone(x,z,.2,.26,29,29.35,8);k.cone(x,z,.26,.05,29.35,29.8,8);for(const s of [-1,-.55,.55,1])k.beam(P(g,u,28,-.1),P(g,u+s*1.05,29.75-Math.abs(s)*.3,-.1),.12);for(const s of [-1,1])k.beam(P(g,u+s*.25,28.1,-.1),P(g,u+s*.95,28.5,-.1),.1,.5)})}
    top(f,[1.4,5.7,9.7,20.7,24.7,29],arms);sides([15.2,-.9],[18.4,-4.8],g=>{top(g,[g.long/2],urn);return []});sides([18.4,-4.8],[18.4,-14],g=>{top(g,[1,8.4],urn);return []});sides([10.5,-14],[10.5,-23.4],g=>{top(g,[2,6],urn);return []});top(b,[.5,4.4,8.2,12.8,16.6,20.5],urn);clock(b,10.5,27.9,1,false)
    loose(WHITE,PLAIN,()=>{block(f,12.6,17.8,26,27.7,.35,-.8);const [x,z]=f.at(15.2,-.2);k.cone(x,z,.9,.5,27.7,28.6,8);for(const s of [-1,1]){for(const t of [.9,1.5,2.1])k.beam(P(f,15.2+s*.5,27.9,-.1),P(f,15.2+s*t*1.15,29.3-t*.45,-.1),.13);k.cone(...f.at(15.2+s*1.5,-.2),.8,.3,27.7,28.5,8)}});loose('#d9cfae',PLAIN,()=>plate(f,13,17.4,26.25,27.35,.37));eagle(...frameOf(...f.at(15.2,-.2)),29.3,1.6,WHITE,true)
    cap((()=>{const o=whole([[14,-2.6],[16.4,-5.5],[16.4,-12.6],[9,-13],[9,-21.8]]).map(q=>on(R(q),26.4)),i=whole([[10,-6.5],[10,-11.2],[5.5,-12.5],[5.5,-18]]).map(q=>on(R(q),28.9)),t=on(R([0,-11]),30),n=o.length;return [[o[0],i[0],i[7],o[9]],[o[0],o[1],i[0]],[o[1],o[2],i[1],i[0]],[o[2],o[3],i[2],i[1]],[o[3],o[4],i[3],i[2]],[o[4],o[5],i[4],i[3]],[o[5],o[6],i[5],i[4]],[o[6],o[7],i[6],i[5]],[o[7],o[8],i[7],i[6]],[o[8],o[9],i[7]],...i.map((q,j)=>[q,i[(j+1)%8],t])].filter(()=>n)})(),26.2,{ink:'#5d605c',over:.05})
    {const [x,z]=R([0,-16]);loose(GILT,PLAIN,()=>{k.cone(x,z,.9,1.1,29,29.8,10);k.cone(x,z,1.1,.3,29.8,31.2,10);k.cone(x,z,.28,.28,31.2,31.7,8)})}
    // The terrace on twin columns and its flights to both sides.
    const Y=5.5,floor=[[-15.6,-.6],[-15.6,3.2],[-7,3.2],[-7,5.4],[7,5.4],[7,3.2],[15.6,3.2],[15.6,-.6]];loose(WHITE,PLAIN,()=>k.solid(ring(floor),Y-.45,Y));for(const u of [-14.9,-14.1,-10.8,-10,-6.6,-5.8,-2.4,-1.6,1.6,2.4,5.8,6.6,10,10.8,14.1,14.9])pole(u,Math.abs(u)<7?4.9:2.8,.27,.4,Y-.45);for(const u of [-6.4,6.4])pole(u,2.8,.27,.4,Y-.45)
    rail([[-15.4,3,Y],[-7,3,Y],[-7,5.2,Y],[7,5.2,Y],[7,3,Y],[15.4,3,Y]]);for(const s of [1,-1]){const go=(a,b,w,to)=>{const p=R([a[0]*s,a[1]]),q=R([b[0]*s,b[1]]);k.stairs([p[0],p[1],a[2]],[q[0],q[1],b[2]],w,{solidTo:to})};paint(WHITE,PLAIN,()=>{go([20,1.2,2.6],[15.6,1.2,Y],3.6);k.solid(ring([[20,-3.4],[25,-3.4],[25,4.4],[20,4.4]].map(([u,v])=>[u*s,v])),.2,2.6);go([22.5,10.4,.5],[22.5,4.4,2.6],5,.2)});rail([[15.4*s,3,Y],[20*s,3,2.6],[20*s,4.4,2.6],[19.7*s,10.4,.5]]);rail([[25*s,-3.2,2.6],[25*s,4.4,2.6],[25.3*s,10.4,.5]])}
  })

  /* ---- Court of honour ---- */
  const wingWall=(a,b,s,rows,bays,y0=-1.05)=>{const f=s>0?F(a,b):F([-b[0],b[1]],[-a[0],a[1]]);return bays(f.long).flatMap(u=>rows.map(([y,w,h])=>glass(f,s>0?u:f.long-u,y,w,h,{bars:[2,3]})))}
  k.using(story(['Cavalier wings','Kavalierstrakte'],['Two long wings for the household close the court of honour. Under Joseph II their flat roofs were replaced by the present hipped ones.','Zwei lange Flügel für den Hofstaat schließen den Ehrenhof ab. Unter Joseph II. wichen ihre flachen Dächer den heutigen Walmdächern.']),()=>{
    for(const s of [1,-1]){
      const m1=r=>ring(r.map(([u,v])=>[u*s,v])),B=[[81.6,-181.5],[81.6,-90],[97.8,-90],[97.8,-181.5]],r=m1(B),bays=l=>spread(l,5.1,3).filter(u=>Math.abs(u-l/2)>4),f=s>0?F([81.6,-90],[81.6,-181.5]):F([-81.6,-181.5],[-81.6,-90]),mid=f.long/2;paint(WALL,PLASTER,()=>k.solid(r,-1.8,7.7,{openings:[...wingWall([81.6,-90],[81.6,-181.5],s,[[1.05,1.3,1.4],[5.3,1.5,2.5]],bays),...wingWall([97.8,-181.5],[97.8,-90],s,[[1.05,1.3,1.4],[5.3,1.5,2.4]],l=>spread(l,5.6,3)),[f.at(mid),-1,'round',2.8,5,.8,'door']],under:false}))
      cornice(r,7.8,{h:.6,out:.5});loose(CREAM,PLAIN,()=>{block(f,0,f.long,2.6,2.85,.15);for(const u of [1,...between(bays(f.long)),f.long-1])if(Math.abs(u-mid)>4)block(f,u-.35,u+.35,2.85,7.2,.1);block(f,mid-3.6,mid+3.6,6.6,7.9,1.3);block(f,mid-3.3,mid+3.3,7.9,9.2,1)});for(const u of [-3,-2.1,2.1,3]){const [x,z]=f.at(mid+u,.9);loose(WHITE,PLAIN,()=>{k.cone(x,z,.45,.42,-1.1,-.2,8);k.cone(x,z,.33,.28,-.2,6.2,8);k.cone(x,z,.3,.48,6.2,6.6,8)})}for(const u of [-2.4,2.4]){const [x,z]=f.at(mid+u,.4);figure(x,9.2,z,1.7,{ink:WHITE,turn:f.turn,n:6})}
      hip(r,7.7,[...R([89.7*s,-174]),11.7],[...R([89.7*s,-97]),11.7],{ink:'#6b4436'});for(const u of spread(f.long,8.6,6))if(Math.abs(u-mid)>4){const [x,z]=f.at(u,-1.5);k.using({ink:CREAM,kind:PLASTER,loose:true},()=>k.solid(square(x,z,1.3,1.5,f.turn),7.6,9.3));loose('#6b4436',SLATE,()=>k.solid(square(x,z,1.6,1.9,f.turn),9.3,9.5));loose('#2d3338',GLASS,()=>plate(f,u-.4,u+.4,8.2,9.1,-.72))}for(const v of [-170,-157,-146,-128,-116,-104]){const [x,z]=R([89.7*s,v]);flue(x,z,11,12.7,.9,20)}
      // The arcades to the palace, the theatre block at the corner, the wing beside the gate.
      const box=(q,y,low,ink=WALL,y0=-1.8)=>{const t=m1(q);paint(ink,PLASTER,()=>k.solid(t,y0,y,{openings:low||[]}));loose(CREAM,PLAIN,()=>facesOf(t).forEach(g=>{block(g,-.05,g.long+.05,y-1.55,y-1.25,.3,-.1,.15);block(g,-.05,g.long+.05,y-.15,y,.12);for(let u=.2;u<g.long-1;u+=4.4)plate(g,u,u+.5,y-1.25,y-.15,.03)}))}
      const arcade=(a,b,n,y1)=>{const g=s>0?F(a,b):F([-b[0],b[1]],[-a[0],a[1]]),e=g.long/n;loose(CREAM,PLAIN,()=>{for(let i=0;i<n;i++)m.arch(g,(i+.5)*e,-1,y1-e*.36,e*.34,.28,.1,10)});return Array.from({length:n},(_,i)=>[g.at((i+.5)*e),-1.02,'round',e*.68,y1+1-e*.02,2.6,'dark'])}
      box([[82.2,-89.9],[89.9,-89.9],[89.9,-59.1],[82.2,-59.1]],5.9,arcade([82.2,-59.1],[82.2,-89.9],7,3.6));box([[17.4,-222.4],[17.4,-203],[64,-203],[64,-222.4]],5.5,[...arcade([17.4,-203],[17.4,-222.4],4,3.3),...arcade([64,-203],[17.4,-203],10,3.3),...arcade([17.4,-222.4],[64,-222.4],10,3.3)]);box([[64,-223.6],[64,-200],[67,-193.5],[79.2,-193.5],[79.2,-181.6],[97.8,-181.6],[97.8,-223.6]],8.7);const [x,z]=R([62*s,-210]);k.using({ink:'#5e6561',kind:SLATE},()=>k.cone(x,z,5.6,1.2,8.6,12.2,4,{}))
      // Round basins with a group of figures on a rock.
      const c=[42.3*s,-137],[a,b]=R(c);sheet('#789a4c',Array.from({length:32},(_,i)=>[c[0]+Math.cos(i*.19635)*14.5,c[1]+Math.sin(i*.19635)*14.5]),-.96);loose(STONE,PLAIN,()=>{k.cone(a,b,8.8,8.5,-1.1,-.2,40);k.cone(a,b,8.9,8.9,-.2,.05,40)});loose('#5d7a80',WATER,()=>k.cone(a,b,8.2,8.2,-.1,.09,40));loose('#a08d6c',RUBBLE,()=>{k.cone(a,b,2.4,1.4,0,1.2,7);k.cone(a,b,1.3,.7,1.2,2.2,6)});hero(...c,2.1,2.3,s);for(const t of [30,150,270])figure(a+Math.sin(t/57.3)*1.8,.9,b-Math.cos(t/57.3)*1.8,1.7,{ink:WHITE,turn:t,n:6})
      for(const v of [-100,-107,-114,-121,-128,-150,-157,-164,-171,-178]){const [x,z]=R([73.5*s,v]);p.tree(x,z,{y:-1.1,h:3.6,kind:'round',ink:'#4d6a37'})}
      // The obelisks of the main gate, with eagles.
      const o=R([10.3*s,-223]);paint(WALL,PLASTER,()=>k.solid(square(...o,7,5,F([0,0],[1,0]).turn),-1.6,3.2));loose(WHITE,PLAIN,()=>k.solid(square(...o,7.5,5.5,F([0,0],[1,0]).turn),3.2,3.6));const T=[[1.55,3.6],[1.5,5.4],[1.15,5.6],[.75,15.6],[.1,16.3]].map(([e,y])=>[[-e,-e],[e,-e],[e,e],[-e,e]].map(([p,q])=>[...R([10.3*s+p,-223+q]),y]));paint(STONE,PLAIN,()=>k.sweep(T.map(r=>r.map(([x,z,y])=>[x,y,z]))));loose(GILT,PLAIN,()=>{k.cone(...o,.3,.45,16.3,17,8);k.cone(...o,.45,.1,17,17.8,8);for(const e of [-1,1])k.beam(V(10.3*s,-223,17),V(10.3*s+e*1.3,-223,17.9),.2,.5)})
      rail([[13.8*s,-223,-1],[17.4*s,-223,-1]]);rail([[6.8*s,-223,-1],[3*s,-223,-1]])
      for(const [u,v] of [[24,-48],[24,-92],[24,-180]]){const [x,z]=R([u*s,v]),dark=(...a)=>loose('#33403b',PLAIN,()=>k.cone(x,z,...a));dark(.45,.3,-1.1,-.3,8);dark(.14,.09,-.3,4.6,6);for(const [e,g] of [[1,0],[-1,0],[0,0]]){const q=R([u*s+e*.95,v]),y=e?3.6:4.6;loose('#33403b',PLAIN,()=>{if(e)k.beam([x,3.2,z],[q[0],3.6,q[1]],.08);k.cone(...q,.32,.05,y+.8,y+1.1,6)});loose('#cfd3c4',GLASS,()=>k.cone(...q,.16,.3,y,y+.8,6))}}
    }
    sheet(GRAVEL,[[-17.4,-228],[17.4,-228],[17.4,-202],[-17.4,-202]],-1);sheet(GRAVEL,[[-81,-202],[81,-202],[81,-60],[51,-59],[51,-37.5],[34.5,-37.5],[34.5,-24],[-34.5,-24],[-34.5,-37.5],[-51,-37.5],[-51,-59],[-81,-60]],-1)
  })
  // The square blocks to both sides.
  k.using(story(['Outer blocks','Vierecke'],['Blocks around a yard stand to both sides of the court. They served the household.','Zu beiden Seiten des Ehrenhofs stehen Bauten um einen Hof. Sie dienten dem Hofstaat.']),()=>{
    for(const [c,w] of [[-152.4,40],[154,41]]){
      const q=(u,v)=>[c+u,-163+v],bar=(a,b,y,ridge,t=0)=>{const r=ring([q(a[0],a[1]),q(b[0],a[1]),q(b[0],b[1]),q(a[0],b[1])]),lie=b[0]-a[0]>b[1]-a[1],w=lie?(a[1]+b[1])/2:(a[0]+b[0])/2,e=Math.min(b[0]-a[0],b[1]-a[1])*.42*(1-t);paint('#ead9a8',PLASTER,()=>k.solid(r,-2,y,{openings:facesOf(r).flatMap(f=>f.long>14&&y>5?spread(f.long,4.1).flatMap(u=>[[1,1.5],[4.4,1.8]].filter(([v,h])=>v+h<y).map(([v,h])=>glass(f,u,v,1.1,h))):[]),under:false}));cornice(r,y,{h:.35});hip(r,y,[...R(q(...lie?[a[0]+e,w]:[w,a[1]+e])),ridge],[...R(q(...lie?[b[0]-e,w]:[w,b[1]-e])),ridge],{ink:RED})}
      bar([-w,-40],[-w+16,40],6.4,12.1);bar([w-16,-40],[w,40],6.4,12.1);for(const s of [-1,1]){bar([-w+16,s>0?26:-40],[w-16,s>0?40:-26],6.3,10.4);bar([-17.6,s>0?28.5:-48],[17.6,s>0?47.5:-30.5],8.4,13.5)}bar([-16.5,-18],[16.5,14.5],4.4,8.2,-.1)
    }
  })

  /* ---- Garden ---- */
  k.using(story(['Great Parterre','Großes Parterre'],['The flat garden with its eight beds lies in the axis of the palace. Figures of ancient gods and heroes stand before clipped hedges on both sides. They were made in 1777 by the workshop of Johann Wilhelm Beyer. In 1779 the park was opened to the public.','Der flache Garten mit seinen acht Beeten liegt in der Achse des Schlosses. Zu beiden Seiten stehen Figuren antiker Götter und Helden vor beschnittenen Hecken. Die Werkstatt von Johann Wilhelm Beyer schuf sie 1777. Seit 1779 ist der Park öffentlich.']),()=>{
    const strip=(ink,u0,u1,v0,v1,step=8,lift=0)=>k.using({ink,kind:CLOTH,loose:true},()=>{for(let v=v0;v<v1-.01;v+=step){const w=Math.min(v1,v+step);k.quad(V(u0,w,slope(w)+lift),V(u1,w,slope(w)+lift),V(u1,v,slope(v)+lift),V(u0,v,slope(v)+lift))}})
    strip(GRAVEL,-48,48,-5.4,.2,6,.02);strip(GRAVEL,-90,90,.2,24,8,.02);strip(GRAVEL,-70,70,24,372,12,.02)
    for(const [v0,v1,round] of [[41,94,-1],[115,193,0],[214,282,0],[302,353,1]])for(const s of [1,-1]){
      const c=32*s,h=20.6,q=[];for(const [e,d,far] of [[1,v1,1],[-1,v1,1],[-1,v0,-1],[1,v0,-1]])if(round===far){for(let i=0;i<=4;i++){const t=(e*far>0?i:4-i)/4*Math.PI/2;q.push([c+e*Math.cos(t)*h,d-far*19+far*Math.sin(t)*19])}}else{const two=[[c+e*h,d-far*4.5],[c+e*(h-4.5),d]];q.push(...e*far>0?two:two.reverse())}
      const r=ring(q),y=slope((v0+v1)/2)+.1,mid=(v0+v1)/2;sheet(LAWN,q,y);const inner=d=>grow(r,(within(r,...grow(r,.5)[0])?1:-1)*d);for(const [d,ink,z] of [[1.3,'#a3503f',.05],[2,'#d8d3bd',.08],[2.5,LAWN,.11]])k.using({ink,kind:ink===LAWN?CLOTH:LEAVES,loose:true},()=>k.lid(inner(d),y+z))
      // Curls of box and flowers.
      const disc=(u,v,t,ink,z)=>sheet(ink,Array.from({length:16},(_,i)=>[u+Math.cos(i*.3927)*t,v+Math.sin(i*.3927)*t]),y+z,LEAVES);disc(c,mid,5,'#b8503c',.15);disc(c,mid,4.2,'#e2dcc8',.18);disc(c,mid,3.6,'#5f8442',.21);disc(c,mid,1.6,'#c06a48',.24)
      const curl=(u,v,t0,a,dir,ink)=>loose(ink,LEAVES,()=>{let o;for(let i=0;i<=13;i++){const g=a+dir*i*.42,t=t0*(1-i*.062),z=V(u+Math.cos(g)*t,v+Math.sin(g)*t,y+.18);if(o)k.beam(o,z,.42,.16);o=z}})
      const l=(v1-v0)/2;for(const e of [1,-1])for(const d of [1,-1]){curl(c+e*7.6,mid+d*l*.5,4.6,d>0?-1.6:1.6,e*d,'#7e3f38');curl(c+e*12.5,mid+d*l*.22,3.2,0,-e*d,'#e2dcc8');if(l>30)curl(c+e*9,mid+d*l*.76,3.6,d>0?1.6:-1.6,-e*d,'#3f5c30')}
    }
    // Clipped hedges as high as a house, statues before them.
    for(const s of [1,-1]){
      const hedge=(a,b,h,w=1.6)=>k.using({ink:HEDGE,kind:LEAVES,loose:true},()=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/30);for(let i=0;i<n;i++){const t=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],g=F(t(i),t(i+1)),y=ground(...g.at(g.long/2));k.solid(ccw([g.at(0,w/2),g.at(g.long,w/2),g.at(g.long,-w/2),g.at(0,-w/2)]),y-1,y+h)}})
      for(const [v0,v1] of [[62,185],[208,285],[300,338]])hedge([68.5*s,v0],[68.5*s,v1],7.5);hedge([90*s,22],[200*s,22],3.4);hedge([66*s,52],[180*s,162],6);hedge([68.5*s,338],[82*s,348],6);hedge([82*s,348],[82*s,374],6);hedge([82*s,374],[68*s,386],6);hedge([90*s,-5.5],[200*s,-5.5],2.6)
      for(let i=0;i<16;i++){const v=66+i*18,[x,z]=R([64.6*s,v]),y=slope(v);loose(WHITE,PLAIN,()=>k.solid(square(x,z,1.3,1.3,20),y,y+1.9));figure(x,y+1.9,z,2.5,{ink:WHITE,turn:19.84+(s>0?270:90),n:6,arm:i%3===1})}
      // Private garden beside the palace.
      for(const [a,b,w,d] of [[104,-46,18,14],[104,-24,18,14],[128,-46,18,14],[128,-24,18,14]]){hedge([a*s,b],[(a+w)*s,b],.7,.5);hedge([a*s,b+d],[(a+w)*s,b+d],.7,.5);hedge([a*s,b],[a*s,b+d],.7,.5);hedge([(a+w)*s,b],[(a+w)*s,b+d],.7,.5)}
    }
    // The meadow up to the Gloriette with its zigzag paths.
    strip(LAWN,-70,70,404.5,640,6,.02);strip(LAWN,-70,70,690,734,5,.02);strip(GRAVEL,-70,70,734,860,6,.02);strip('#d6c9a8',-70,70,628,694,6,.06)
    const path=(pts,w=4)=>k.using({ink:GRAVEL,kind:CLOTH,loose:true},()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],q=(t,o)=>{const u=a[0]+(b[0]-a[0])*t+e[0]*o,v=a[1]+(b[1]-a[1])*t+e[1]*o;return V(u,v,slope(v)+.3)};for(let j=0;j<n;j++){const z=[q(j/n,-1),q((j+1)/n,-1),q((j+1)/n,1),q(j/n,1)],h=(z[1][0]-z[0][0])*(z[2][2]-z[0][2])-(z[1][2]-z[0][2])*(z[2][0]-z[0][0]);k.quad(...h<0?z:z.reverse())}}})
    for(const s of [1,-1]){for(const way of [[[69,462],[34,455],[34,474],[69,492]],[[69,512],[34,528],[34,552],[69,540]],[[36,630],[36,605],[69,586]],[[66,690],[40,700],[0,712]]])path(way.map(([u,v])=>[u*s,v]));path([[64*s,694],[64*s,740]],8)}
    const pond=[[-56,643],[-52,637],[52,637],[56,643],[50,677],[38,687],[14,687],[8,691],[-8,691],[-14,687],[-38,687],[-50,677]];loose(STONE,PLAIN,()=>k.lid(grow(ring(pond),within(ring(pond),...grow(ring(pond),.5)[0])?-.7:.7),41));k.using({ink:'#5e7d62',kind:WATER,loose:true},()=>k.lid(ring(pond),41.05))
  })
  k.using(story(['Neptune Fountain','Neptunbrunnen'],['Neptune stands on the rock with his trident. Thetis begs him to calm the sea for the voyage of her son Achilles, and Tritons tame the sea horses that draw his chariot. Wilhelm Beyer carved the group, the work was finished about 1780.','Neptun steht mit dem Dreizack auf dem Felsen. Thetis bittet ihn um eine ruhige See für die Fahrt ihres Sohnes Achill, und Tritonen bändigen die Seepferde vor seinem Wagen. Wilhelm Beyer schuf die Gruppe, um 1780 war das Werk fertig.']),()=>{
    const pool=[[-50,378],[-45,373],[-29,372],[-24,368],[24,368],[29,372],[45,373],[50,378],[50,403],[-50,403]],y=2.55;k.using({ink:STONE,kind:PLAIN,loose:true},()=>k.lid(grow(ring(pool),within(ring(pool),...grow(ring(pool),.5)[0])?-.9:.9),y));k.using({ink:'#54777a',kind:WATER,loose:true},()=>k.lid(ring(pool),y+.06))
    paint('#cdc0a0',ASHLAR,()=>{k.solid(ring([[-70,403],[70,403],[70,406],[-70,406]]),1,8.1);k.solid(ring([[-17.5,400.5],[-14,397.5],[14,397.5],[17.5,400.5],[17.5,404],[-17.5,404]]),1,8.2)});paint('#c0b394',PLAIN,()=>k.solid(ring([[-20.5,401],[-16,394.5],[16,394.5],[20.5,401],[20.5,404],[-20.5,404]]),1,4.5))
    const f=F([14,397.5],[-14,397.5]);loose('#dbd0b2',PLAIN,()=>{block(f,-.2,28.2,7.8,8.35,.45);for(const u of [1,2,7.1,8.1,13.5,14.5,19.9,20.9,26,27])block(f,u-.32,u+.32,4.5,7.8,.28);block(f,-.2,28.2,4.4,4.7,.3)});loose('#a89a7a',PLAIN,()=>{for(const u of [4.5,10.8,17.2,23.5]){block(f,u-1.9,u+1.9,5.1,7.4,.06);const [x,z]=f.at(u,.2);k.cone(x,z,.5,.4,5.8,6.8,8)}})
    for(const s of [1,-1]){const g=s>0?F([69,403],[17.6,403]):F([-17.6,403],[-69,403]);balustrade(g,0,g.long,8.1,{h:1.1,every:5.2,step:.5,out:-.3,ink:WHITE,pier:1.4});loose('#dbd0b2',PLAIN,()=>{for(let u=1;u<g.long;u+=5.2)block(g,u-.7,u+.7,1.5,8.1,.18)});for(let u=5.2;u<g.long-2;u+=10.4){const [x,z]=g.at(u,-.3);vase(x,9.3,z,1.6,{ink:WHITE})}}
    const {crag}=ruins(k,ground),rock=(u,v,r,y0,y1)=>paint('#a98d62',PLAIN,()=>{const [x,z]=R([u,v]);crag(x,z,r*1.05,r*.9,(u*37+400)%180,y0,y1,{lean:.2,tip:.6,rows:4,n:8})});for(const [u,v,r,t] of [[0,402.5,2,13.6],[-2.6,402,1.8,13.4],[2.6,402,1.8,13.4],[-4.6,401.6,2,11.4],[4.6,401.6,2,11.6],[-6.6,401.2,1.9,10],[6.6,401.2,1.9,10.2],[-9.5,400.4,2,9.3],[9.5,400.4,2,9.3],[-13,400.6,1.8,9],[13,400.6,1.8,9],[-3.4,399.4,1.2,10.4],[3.4,399.4,1.2,10.4]])rock(u,v,r,7.4,t);loose('#1f2320',PLAIN,()=>k.polygon(outline('round',2.6,3).map(([a,b])=>P(f,14+a,8.5+b,-3))))
    const at=(u,v)=>R([u,v]),north=19.84;hero(0,401.4,13.5,4.6,-1);line(WHITE,[[-1.5,401.2,14],[-1.7,401.2,19.4]],.12);line(WHITE,[[-2.1,401.2,19.4],[-2.1,401.2,18.7],[-1.3,401.2,18.7],[-1.3,401.2,19.4]],.1)
    for(const [u,v,y,h,t] of [[1.9,401.6,13.4,2.7,60],[-2,401.4,13.4,2.3,-40],[3.6,401.2,12,1.9,30],[-4.9,400.7,11.5,2.6,-30]]){const q=at(u,v);figure(q[0],y,q[1],h,{ink:WHITE,turn:north+t,n:7})}
    // Sea horses with their tails, held by Tritons.
    const HORSE=[[-1.75,.95],[-2.05,1.12],[-1.95,.7],[-1.7,.6],[-1.65,.25],[-1.2,.02],[-.5,-.05],[.2,0],[.62,.35],[.75,.62],[1.02,.5],[1.08,.2],[1.2,.24],[1.17,.62],[.92,.86],[1.25,.98],[1.4,.8],[1.5,.88],[1.36,1.14],[.86,1.12],[.98,1.42],[1.32,1.32],[1.42,1.45],[1.12,1.8],[.95,1.92],[.7,1.76],[.45,1.35],[.3,.98],[-.4,.68],[-1,.42],[-1.4,.45],[-1.5,.72]]
    for(const [u,s,up] of [[14.6,1,0],[7.6,-1,1],[-7.6,1,1],[-14.6,-1,0]])shape(WHITE,u,399.7,9+up*.6,1.75,HORSE,.75,-s),hero(u-s*1,398.9,9+up*.6,2.7,s)
    k.using({ink:'#3c5a2a',kind:LEAVES,loose:true},()=>k.solid(ring([[-66,411],[66,411],[66,413],[-66,413]]),7.6,12.4));for(let u=-62;u<=62;u+=5.2)if(Math.abs(u)>3){const [x,z]=R([u,416.5+k.roll()*3]),far=Math.abs(u)>27;p.tree(x,z,{y:7.8,h:far?9+k.roll()*3:8+k.roll()*2,kind:far?'round':'crown',ink:far?'#4f6a3b':'#35502b'})}
  })
  gloriette()
  // Trees of the park where the survey ends.
  const inks=['#4c6b35','#5a7a3d','#43602f','#66854a','#557338'];for(let u=-226;u<=226;u+=10.5)for(let v=40;v<900;v+=10.5){const a=u+(k.roll()-.5)*6,b=v+(k.roll()-.5)*6,[x,z]=R([a,b]);if(Math.abs(a)<(b>795?0:74)||b>745&&b<795&&Math.abs(a)<88||b>=795&&b<812||Math.max(Math.abs(x),Math.abs(z))<252||b>330&&Math.abs(Math.abs(a)-74-Math.abs(b-540))<6||Math.abs(b-540)<6)continue;p.tree(x,z,{y:(b>240&&Math.abs(a)<225?slope(b):ground(x,z))-.8,h:b<400?10+k.roll()*5:14+k.roll()*7,kind:'crown',ink:inks[Math.floor(k.roll()*5)]})}
  town(data,ground,(r,x,z)=>clear(x,z),[0,-50,330],{walls:['#eadfc8','#ead9a8','#e6d2a4','#e4dccb'],roofs:['#a85a3f','#9c5640','#8a4c3b']})
  for(const [u,v] of [[3,-60],[-9,-70],[14,-88],[-20,-110],[8,-130],[2,-160],[-6,-185],[4,-205],[30,-60],[-31,-75],[-60,-120],[55,-150],[6,14],[-9,19],[-26,16],[33,20],[2,60],[-3,105],[4,150],[0,204],[-6,250],[3,290],[60,150],[-58,120],[7,362],[-14,360],[20,361],[5,740],[-12,738],[24,742],[-30,740]]){const [x,z]=R([u,v]);p.person(x,z,undefined,{y:v>0?slope(v)+.1:v<-37?-1:ground(x,z)})}

  /* ---- Gloriette ---- */
  function gloriette(){k.using(story(['Gloriette','Gloriette'],['Johann Ferdinand Hetzendorf von Hohenberg built the Gloriette on the hill in 1775. The inscription names Joseph II and Maria Theresa. Twin columns and arches came from the unfinished Renaissance palace of Neugebäude.','Johann Ferdinand Hetzendorf von Hohenberg baute die Gloriette 1775 auf den Hügel. Die Inschrift nennt Joseph II. und Maria Theresia. Doppelsäulen und Bögen kamen aus dem unvollendeten Renaissanceschloss Neugebäude.']),()=>{
    const Y=50.8,SOFT='#ead9a6',PALE='#ddd6c4',three=[-6.3,0,6.3],N=758,Z=767
    paint(PALE,PLAIN,()=>{k.solid(ring([[-46,757],[46,757],[46,768],[-46,768]]),44,Y);k.solid(ring([[-14.8,753.6],[14.8,753.6],[14.8,770.4],[-14.8,770.4]]),44,Y+.05)})
    // The hall in the middle, open to both sides through glazed arches.
    for(const [v,s] of [[754.4,1],[769.6,-1]]){
      const f=s>0?F([14.4,v],[-14.4,v]):F([-14.4,v],[14.4,v]),c=14.4;paint(SOFT,PLASTER,()=>k.plate(f.frame(0,-.6),[[0,Y],[28.8,Y],[28.8,61.6],[0,61.6]],three.map(u=>outline('round',3.9,8.8).map(([a,b])=>[c+u+a,Y+.02+b])),1.2))
      loose('#77868c',IRON,()=>{for(const u of three)k.polygon(outline('round',3.9,8.8).map(([a,b])=>P(f,c+u+a,Y+b,-.7)))});loose('#eeece4',PLAIN,()=>{for(const u of three){for(const e of [-1.95,-.98,0,.98,1.95])plate(f,c+u+e-.07,c+u+e+.07,Y,Y+(Math.abs(e)>1.5?6.9:8.4),-.62);for(let y=Y+1.1;y<Y+8;y+=1.15)plate(f,c+u-1.9,c+u+1.9,y,y+.12,-.61)}})
      loose(PALE,PLAIN,()=>{for(const u of three){m.arch(f,c+u,Y+6.85,Y+6.85,1.98,.5,.3,14);block(f,c+u-.4,c+u+.4,Y+9,Y+10.3,.6);m.arch(f,c+u,Y+7.2,Y+7.2,2.55,.3,.5,14)}for(const u of [-8.95,-3.65,-2.65,2.65,3.65,8.95]){const [x,z]=f.at(c+u,.35);k.cone(x,z,.5,.46,Y,Y+.6,10);k.cone(x,z,.38,.34,Y+.6,Y+5.3,10);k.cone(x,z,.36,.52,Y+5.3,Y+5.7,10)}for(const [a,b] of [[-9.5,-8.3],[-4.3,-2],[2,4.3],[8.3,9.5]])block(f,c+a,c+b,Y+5.7,Y+7,.8);for(const u of [2.5,26.3]){block(f,u-2.5,u+2.5,Y+6.6,Y+7,.3);block(f,u-1.1,u+1.1,Y+8.3,Y+9.5,.12);block(f,u-1.4,u+1.4,Y,Y+.9,.5)}block(f,-.2,29,61.4,61.9,.6);block(f,-.4,29.2,61.9,62.5,1.1,-.1,.7);for(let u=.5;u<28.8;u+=.9)block(f,u-.18,u+.18,61.6,61.95,.95)})
      for(const u of [2.5,26.3]){loose('#c9b98c',PLAIN,()=>k.polygon(outline('round',2.2,4.6).map(([a,b])=>P(f,u+a,Y+1+b,.03))));const [x,z]=f.at(u,.35);vessel(x,Y+.9,z,3.7)}
      const g=s>0?F([14.1,755.6],[-14.1,755.6]):F([-14.1,768.4],[14.1,768.4]);loose(PALE,PLAIN,()=>{block(g,-.1,28.3,66.9,67.35,.45);block(g,3.6,24.6,63.2,66.4,.12)});loose('#b8b2a2',PLAIN,()=>plate(g,3.9,24.3,63.45,66.15,.14));loose('#8d8168',PLAIN,()=>{[[7,5.6],[1,64.95],[10,64.5],[5.4,64.05],[7.6,63.6]].forEach(([l],i)=>{const w=[7,1,10,5.4,7.6][i],y=65.75-i*.47;for(let u=14.1-w/2;u<14.1+w/2;u+=.42)plate(g,u,u+.24,y-.13,y+.13,.16)})})
    }
    for(const s of [1,-1]){const g=s>0?F([14.4,769.6],[14.4,754.4]):F([-14.4,754.4],[-14.4,769.6]);paint(SOFT,PLASTER,()=>k.plate(g.frame(0,-.5),[[0,Y],[15.2,Y],[15.2,61.6],[0,61.6]],[outline('round',3.6,7.6).map(([a,b])=>[7.6+a,Y+.02+b])],1));loose(PALE,PLAIN,()=>{block(g,-.2,15.4,61.4,61.9,.6);block(g,-.4,15.6,61.9,62.5,1.1,-.1,.7)})}
    paint(SOFT,PLASTER,()=>{k.solid(ring([[-14.4,754.4],[14.4,754.4],[14.4,769.6],[-14.4,769.6]]),61.6,62.4);k.solid(ring([[-14.1,755.6],[14.1,755.6],[14.1,768.4],[-14.1,768.4]]),62.4,67.2)});paint(PALE,PLAIN,()=>k.solid(ring([[-9.2,756.5],[9.2,756.5],[9.2,760],[-9.2,760]]),67.2,68.7))
    // Eagle on a globe, trophies to both sides.
    {const [x,z]=R([0,758]);loose(GILT,PLAIN,()=>{k.cone(x,z,.35,1,69,69.7,12);k.cone(x,z,1,.35,69.7,70.5,12);const q=V(-.62,757.9,73.05);for(let i=0;i<8;i++)k.beam([q[0]+Math.cos(i*.785)*.45*C,q[1]+Math.sin(i*.785)*.45,q[2]+Math.cos(i*.785)*.45*S],[q[0]+Math.cos(i*.785+.785)*.45*C,q[1]+Math.sin(i*.785+.785)*.45,q[2]+Math.cos(i*.785+.785)*.45*S],.14)});loose(WHITE,PLAIN,()=>{k.cone(x,z,2.6,1.4,68.6,69.5,9);for(const s of [1,-1]){const [a,b]=R([s*7.2,758]);k.cone(a,b,2.1,1.1,68.6,69.7,8);k.cone(a,b,.8,.6,69.7,71,8);k.cone(a,b,.35,.45,71,71.6,8);k.cone(a,b,.45,.05,71.6,72.4,8);k.beam(V(s*8,758,69.4),V(s*9.2,758,70.6),.3,1.5)}});eagle(0,758,71.6,1.9,WHITE);for(const s of [1,-1])for(const [a,b] of [[1.3,2.2],[2.2,1.8],[3.1,1.2],[4,.8]])line(WHITE,[[s*.5,757.5,68.9],[s*a*1.15,757.5,69+b]],.16)}
    // The open wings: four arches on twin columns towards both sides, then a closed end.
    const four=[17.7,24,30.3,36.6];for(const s of [1,-1]){
      for(const [v,d] of [[N,1],[Z,-1]]){
        const f=(d>0)===(s>0)?F([(d>0?40.4:14.4)*s*1,v],[(d>0?14.4:40.4)*s,v]):F([(d>0?14.4:40.4)*s,v],[(d>0?40.4:14.4)*s,v]),L=f.long,at=u=>{const [x,z]=R([u*s,v]);return (x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1]},us=four.map(at).sort((a,b)=>a-b),t=57,edge=[[0,t]];for(const u of us){edge.push([u-2.1,t]);for(let i=1;i<10;i++)edge.push([u-Math.cos(i*.31416)*2.1,t+Math.sin(i*.31416)*2.1]);edge.push([u+2.1,t])}edge.push([L,t],[L,61],[0,61]);paint(SOFT,PLASTER,()=>k.plate(f.frame(0,-.55),edge,[],1.1))
        loose(PALE,PLAIN,()=>{for(const u of us){m.arch(f,u,t,t,2.1,.42,.12,12);block(f,u-.35,u+.35,59.1,60.3,.35);m.arch(f,u,t+.2,t+.2,2.5,.2,.25,12)}const piers=[us[0]-3.15,...us.map(u=>u+3.15)];for(const u of piers){const a=Math.max(.1,u-1.1),b=Math.min(L-.1,u+1.1);block(f,a,b,56.6,57,.22,-1.35);block(f,a+.12,b-.12,55.7,56.6,.05,-1.2);for(const o of [-.15,-1])for(const e of [-.55,.55]){const w=u+e;if(w>.3&&w<L-.3){const [x,z]=f.at(w,o);k.cone(x,z,.38,.35,Y,Y+.45,8);k.cone(x,z,.27,.24,Y+.45,55.3,8);k.cone(x,z,.25,.42,55.3,55.7,8)}}}block(f,0,L,61,61.35,.35);block(f,0,L,61.35,61.9,.75,-.1,.45)});balustrade(f,0,L,61.9,{h:1.35,every:6.3,step:.5,out:-.2,ink:WHITE,pier:1.5});for(const u of us.map(u=>u+3.15).slice(0,-1))for(const e of [-.45,.45]){const [x,z]=f.at(u+e,-.2);vase(x,63.3,z,1.1,{ink:WHITE})};balustrade(f,0,L,Y,{h:1,every:6.3,step:.5,out:-.6,ink:WHITE,pier:.6})
      }
      paint(SOFT,PLASTER,()=>k.solid(ring([[14.4,N+.4],[40.6,N+.4],[40.6,Z-.4],[14.4,Z-.4]].map(([u,v])=>[u*s,v])),60.9,61.9));const E=ring([[40.2,757],[45.8,757],[45.8,768],[40.2,768]].map(([u,v])=>[u*s,v]));paint(SOFT,PLASTER,()=>k.solid(E,Y-.1,61.6));for(const g of facesOf(E)){loose(PALE,PLAIN,()=>{block(g,-.1,g.long+.1,56.7,57.1,.25);block(g,-.1,g.long+.1,61,61.35,.35);block(g,-.2,g.long+.2,61.35,61.95,.75,-.1,.45);block(g,0,g.long,Y,51.7,.2)});if(g.long<7){loose('#c9b98c',PLAIN,()=>k.polygon(outline('round',1.9,3.9).map(([a,b])=>P(g,g.long/2+a,51.9+b,.03))));const [x,z]=g.at(g.long/2,.25);vessel(x,51.7,z,3)}balustrade(g,.1,g.long-.1,61.95,{h:1.4,every:4,step:.5,out:-.2,ink:WHITE,pier:.9});for(const u of [.6,g.long-.6]){const [x,z]=g.at(u,-.25);vase(x,63.4,z,1.2,{ink:WHITE})}}
      // Steps down at the ends between trophies.
      const [a,b]=[R([58*s,762.5]),R([45.8*s,762.5])];paint(PALE,PLAIN,()=>k.stairs([a[0],a[1],46.9],[b[0],b[1],Y],7,{solidTo:45}));for(const v of [758.2,766.8]){const [x,z]=R([54.5*s,v]);paint(PALE,PLAIN,()=>k.solid(square(x,z,8,1.6,F([0,0],[1,0]).turn),45,50));loose(WHITE,PLAIN,()=>{k.cone(x,z,1.5,.9,50,51.3,8);k.cone(x,z,.7,.5,51.3,52.9,8);k.cone(x,z,.35,.42,52.9,53.4,8);k.cone(x,z,.42,.05,53.4,54.1,8);for(const e of [-1,1])k.beam(V(54.5*s+e*.4,v,51),V(54.5*s+e*1.7,v,53),.2,.8)})}
    }
    // Terrace and steps towards the palace.
    paint(PALE,PLAIN,()=>{k.solid(ring([[-7,747.6],[7,747.6],[7,754],[-7,754]]),44,Y-.7);k.solid(ring([[-20,749.6],[-9.5,749.6],[-9.5,754.5],[-20,754.5]]),44,48.9);k.solid(ring([[9.5,749.6],[20,749.6],[20,754.5],[9.5,754.5]]),44,48.9);for(let i=0;i<6;i++)k.solid(ring([[-8.5-i*.45,747.6-i*.5],[8.5+i*.45,747.6-i*.5],[8.5+i*.45,750],[-8.5-i*.45,750]]),44,48.4-i*.3)});for(const [a,b,y] of [[[7,747.7],[-7,747.7],Y-.7],[[20,749.7],[9.5,749.7],48.9],[[-9.5,749.7],[-20,749.7],48.9]]){const g=F(a,b);balustrade(g,0,g.long,y,{h:1,every:3.6,step:.45,out:-.25,ink:WHITE})}
  })}
}

const spot=(u,y,v)=>{const [x,z]=R([u,v]);return [x,y,z]}
export const castle=surveyed({
  id:'schoenbrunn',city:['#vienna-3d?year=1913&at=16.3115,48.1840',['In old Vienna, in 3D','Im alten Wien, in 3D']],office:'at',survey:20,name:['Schönbrunn Palace','Schloss Schönbrunn'],place:['Vienna, Austria','Wien, Österreich'],spot:[16.31218,48.18473],zero:190,seed:43,reach:255,farthest:2600,
  field:[0,0,510,510],shade:[...R([0,-10]),260],soil:{uGrass:'#6d8f48',uDry:'#87994f',uSoil:'#cbbf9f',uRock:'#a39b88',uTree:'#4c6b35'},sun:[215,40],air:['#7ea9d3','#e3e8e6'],
  stages:[[1819,['The palace since 1819','Das Schloss seit 1819'],['Palace, garden, Neptune Fountain and Gloriette date from the time of Maria Theresa. Johann Aman gave the fronts their plainer shape from 1817 to 1819. The ensemble has been World Heritage since 1996.','Schloss, Garten, Neptunbrunnen und Gloriette stammen aus der Zeit Maria Theresias. Johann Aman gab den Fassaden von 1817 bis 1819 ihre schlichtere Gestalt. Seit 1996 ist die Anlage Welterbe.']]],
  home:[spot(0,4,10),168,17,270],mini:{view:[spot(0,4,20),160,32,430],foot:-3},
  sights:[
    [['Garden front','Gartenfront'],spot(0,11,0),205,7,120],[['From the Gloriette','Von der Gloriette'],spot(0,20,330),200,14,520],[['Great Gallery','Große Galerie'],spot(0,14,0),207,6,58],[['Court of honour','Ehrenhof'],spot(0,8,-60),22,16,210],
    [['Court stairs','Hoftreppe'],spot(0,10,-24),24,5,70],[['East front','Ostfront'],spot(90,10,-30),100,8,85],[['Neptune Fountain','Neptunbrunnen'],spot(0,8,398),22,5,50],[['Gloriette','Gloriette'],spot(0,60,758),25,8,95],[['From above','Von oben'],spot(0,0,120),200,58,680]],
  story:[
    ['An older château on this place was destroyed during the siege of Vienna in 1683. Johann Bernhard Fischer von Erlach drew up the plans for a new hunting lodge in 1693, and building began in 1696. Maria Theresa made it the summer residence of her family from 1743 on. The first phase with Nikolaus Pacassi lasted until 1749, a second followed from 1753 to 1763.','Ein älteres Schloss an dieser Stelle wurde 1683 bei der Belagerung Wiens zerstört. Johann Bernhard Fischer von Erlach plante 1693 ein neues Jagdschloss, 1696 begann der Bau. Maria Theresia machte es ab 1743 zur Sommerresidenz ihrer Familie. Der erste Umbau mit Nikolaus Pacassi dauerte bis 1749, ein zweiter folgte von 1753 bis 1763.'],
    ['Johann Ferdinand Hetzendorf von Hohenberg gave the garden its great finish in the 1770s, with the Neptune Fountain at the foot of the hill and the Gloriette on top. Emperor Francis Joseph was born in the palace in 1830 and died here on 21 November 1916. Two years later his successor Charles I gave up his part in the affairs of state here.','Johann Ferdinand Hetzendorf von Hohenberg gab dem Garten in den 1770er Jahren seinen großen Abschluss, mit dem Neptunbrunnen am Fuß des Hügels und der Gloriette darauf. Kaiser Franz Joseph wurde 1830 im Schloss geboren und starb hier am 21. November 1916. Zwei Jahre später verzichtete sein Nachfolger Karl I. hier auf seinen Anteil an den Staatsgeschäften.']
  ],
  themes:[['A',['Austria','Österreich']]],
  about:['Outlines, roofs, courts, garden and hill follow the Austrian height model of one metre. Windows, pilasters, stairs, fountain and Gloriette were placed by hand after photographs. Figures, vases and trophies are simplified, the beds and the trees of the park are drawn freely, and the city beyond the palace is left out except for some houses.','Umrisse, Dächer, Höfe, Garten und Hügel folgen dem österreichischen Höhenmodell mit einem Meter Auflösung. Fenster, Pilaster, Treppen, Brunnen und Gloriette sind nach Fotografien von Hand gesetzt. Figuren, Vasen und Trophäen sind vereinfacht, die Beete und die Bäume des Parks frei gezeichnet, und die Stadt um das Schloss fehlt bis auf einige Häuser.'],
  sources:[['Schönbrunn: 17th and early 18th century','https://www.schoenbrunn.at/en/about-schoenbrunn/the-palace/history/architectural-history-17th-and-early-18th-century'],['Schönbrunn: 18th century','https://www.schoenbrunn.at/en/about-schoenbrunn/the-palace/history/architectural-history-18th-century'],['Schönbrunn: 19th century','https://www.schoenbrunn.at/en/about-schoenbrunn/the-palace/history/architectural-history-19th-century'],['The gardens under Maria Theresa','https://www.schoenbrunn.at/en/about-schoenbrunn/gardens/history/the-gardens-during-the-reign-of-maria-theresa'],['Neptune Fountain','https://www.schoenbrunn.at/en/about-schoenbrunn/the-palace/tour-of-the-palace/neptune-fountain'],['Gloriette','https://www.schoenbrunn.at/en/about-schoenbrunn/the-palace/tour-of-the-palace/gloriette'],['The last arena of the monarchy','https://www.habsburger.net/en/chapter/schonbrunn-final-glory-and-last-arena-monarchy'],['Palace and Gardens of Schönbrunn, UNESCO','https://whc.unesco.org/en/list/786/']],
  look:{wall:[WALL,PLASTER],roof:[RED]},woods:[900,.05],clear,land,more
})
