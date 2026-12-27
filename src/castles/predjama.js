import {caps} from './caps.js'
import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,BRICK,CLOTH,GLASS,LEAVES,PAVING,PLAIN,PLASTER,ROCK,RUBBLE,SLATE,WOOD} from './kit.js'
import {props} from './props.js'
import {chance,nearest} from './ruin.js'
import * as cliff from './rocks/predjama.js'

// Places are [x, y] in metres to the east and to the north of 45.8158 N, 14.12673 E. Level 0 is the threshold of the gate.
// Walls, windows, roofs, cave and cliff were measured in 45 photographs that were solved together, to about 10 cm on the walls.
const R=([x,y])=>[x,-y],WHITE='#ebe6da',LIME='#ddd8cb',OLD='#d2cab7',STONE='#b3aea2',SHINGLE='#77736c',DARKWOOD='#4a3b30'
const soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Smooth noise from -1 to 1.
const grain=(a,b,s)=>{const i=Math.floor(a),j=Math.floor(b),t=soft(0,1,a-i),v=soft(0,1,b-j);return (chance(i,j,s)*(1-t)+chance(i+1,j,s)*t)*(1-v)+(chance(i,j+1,s)*(1-t)+chance(i+1,j+1,s)*t)*v}
const along=(list,u)=>{let i=0;while(i<list.length-2&&list[i+1][0]<u)i++;const [a,b]=list[i],[c,d]=list[i+1];return b+(d-b)*Math.max(0,Math.min(1,(u-a)/(c-a)))}
/** The rim of the great cave [u, height], read in a photograph, and the depth of the wall around it. */
const RIM=[[-25,8],[-25.2,19.2],[-25.8,24.1],[-24.9,27.1],[-22.5,28.6],[-20.3,29.1],[-18.1,28.3],[-15.9,26.9],[-14,24.8],[-11.8,23.4],[-9.1,22.6],[-5.9,21.8],[-3.5,19.8],[-1.3,17.6],[.4,15.7],[2.2,14],[3.9,13],[4,8]],BROW=[[-36,2],[-30,2],[-24,0],[-18,-2],[-12,-2.8],[-6,-2.5],[0,-2],[6,-1.5],[12,-2.5],[20,-1]]
const ROOFS=[[-9,11.8],[.6,7],[2.2,3.5],[7.4,-5]],EAVES=[[-9,19],[.6,17.8],[2.2,14.6],[7.4,14.6]]
/** Metres inside the rim, negative outside. */
const inside=(u,y)=>{let d=99,odd=false;for(let i=0;i<RIM.length;i++){const [a,b]=RIM[i],[c,e]=RIM[(i+1)%RIM.length],t=Math.max(0,Math.min(1,((u-a)*(c-a)+(y-b)*(e-b))/((c-a)**2+(e-b)**2)));d=Math.min(d,Math.hypot(u-a-(c-a)*t,y-b-(e-b)*t));if(b>y!==e>y&&u<(c-a)*(y-b)/(e-b)+a)odd=!odd}return odd?d:-d}
/** Depths of the cliff: u runs to the right as seen from the village, w into the rock. Beside the measured part the wall leans back into the hill. */
const FROM=[-96,-36],COLS=161,wall=(()=>{
  const g=[],{LETTERS,ZERO,UNIT}=cliff;let first=0;for(const row of cliff.ROWS){let p=first;const r=[];for(const c of row){p+=LETTERS.indexOf(c)-ZERO;r.push(p*UNIT)}first=Math.round(r[0]/UNIT);g.push(r)}
  const pick=(l,i)=>l[Math.max(0,Math.min(l.length-1,i))],curve=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
  return (u,y)=>{
    const a=Math.max(0,Math.min(cliff.COLS-1,u-cliff.FROM[0])),b=Math.max(0,Math.min(g.length-1,y-FROM[1])),i=Math.floor(a),j=Math.floor(b),row=j=>{const r=pick(g,j);return curve(pick(r,i-1),pick(r,i),pick(r,i+1),pick(r,i+2),a-i)}
    let w=curve(row(j-1),row(j),row(j+1),row(j+2),b-j)
    if(u>-34&&u<14&&y>11&&y<40){
      const brow=along(BROW,u),d=inside(u,y),hole=(a,b,p,q,deep)=>deep*(1-soft(.55,1,Math.hypot((u-a)/p,(y-b)/q)))
      if(d>0)w=brow+Math.min(2.6*d**.9,Math.max(8.5,w-brow))+hole(-15.9,20,2.6,8,9)+hole(-4.8,15,4.4,4.4,7)+hole(-23.6,18,1.2,3,3);else w+=(Math.min(w,brow+.3)-w)*(1-soft(6,11,-d))*soft(12.5,16,y)
      // Room for the backs of the roofs.
      if(u>-9.5&&u<7.6)w+=Math.max(0,along(ROOFS,u)-w)*(1-soft(0,1.4,y-along(EAVES,u)))
      w+=hole(-31.8,36.8,1.7,1.9,5)
    }
    const right=soft(27,60,u),left=soft(-62,-92,u);if(right)w+=(Math.max(w,-8+Math.max(0,y-4)*.9)-w)*right;else if(left)w+=(Math.max(w,10+Math.max(0,y+26)*.8)-w)*left
    return w
  }
})(),N=cliff.ROWS.length,rock=Array.from({length:N},(_,j)=>Array.from({length:COLS},(_,i)=>wall(FROM[0]+i,FROM[1]+j)))
const [CU,SU]=[Math.cos(58/57.29578),Math.sin(58/57.29578)],turned=(x,y)=>[x*CU+y*SU,-x*SU+y*CU],back=(u,w)=>[u*CU-w*SU,u*SU+w*CU]
const depth=(u,j)=>{const a=Math.max(0,Math.min(COLS-1.001,u-FROM[0])),i=Math.floor(a),t=a-i;return rock[j][i]*(1-t)+rock[j][i+1]*t}
/** The first height from y upwards at which there is air at a place, or nothing. */
const air=(u,w,y)=>{for(let j=Math.max(0,Math.min(N-1,Math.ceil(y-FROM[1])));j<N;j++)if(depth(u,j)>w)return j+FROM[1]}
/** Heights of the ground: [x, y, height]. */
const LIE=[[20,-3,-3],[26,-6,-3.6],[32,-9,-3.6],[40,-17,-2.4],[50,-24.5,-2.8],[48,-22.5,-2.2],[56,-25,-4.8],[62,-32,-6.5],[72,-41,-6],[62,-65,-14.2],[78,-43,-3],[84,-54,-4.2],[93,-52,-4.3],[96,-71,-5.6],[104,-74,-6.6],[106,-93,-11.5],[77,-106,-15],[114,-129,-9.8],[102,-128,-20],[8,-6,-6.5],[0,-11,-11.5],[-4,-19,-18],[-7,-26,-24],[-14,-27,-25.5],[20,-20,-9.5],[20,-38,-18.5],[26,-50,-24],[16,-46,-24],[22,-62,-29],[30,-72,-32],[36,-48,-16.5],[30,-91,-36],[35,-92,-39],[5,-40,-27],[-5,-50,-28.5],[-20,-42,-30],[-26,-36,-33],[-34,-30,-33],[12,-70,-30],[45,-62,-20],[45,-85,-27],[0,-95,-20],[-30,-90,2],[-30,-62,-4],[-52,-52,6],[-60,-30,14],[-48,-34,-10],[-14,-62,-22],[51,-27.5,-6.4],[45,-26.5,-7.6],[40,-25,-9],[32,-23.5,-11],[32,-17,-7.5],[20,-24,-14],[8,-24,-18.5],[0,-23,-21],[46,-35,-13],[25,-13,-6.5],[14,-12,-8.5],[56,-40,-14],[70,-140,-24]]
const ROAD=[[18.9,1.8],[22.5,.8],[27.5,-.5],[32,-2.4],[37.4,-5],[44,-12.4],[55.5,-16.6],[67.5,-28.4],[78,-40.5],[89,-52.5],[101,-68.5],[105,-80],[113,-126],[128,-160]],HIGH=[.05,.2,.3,.3,.3,.3,-.6,-1.6,-2.7,-3.8,-5,-6.6,-9.6,-10.6]
const lay=(x,y)=>{let s=0,w=0;for(const [a,b,h] of LIE){const d=((x-a)**2+(y-b)**2+3)**-1.8;s+=d;w+=d*h}return w/s}
function land(x,z,natural){
  const y=-z,d=Math.hypot(x,y+30),far=soft(120,210,d);if(far===1)return natural
  const [u,w]=turned(x,y),{d:off,at,t}=nearest(ROAD,x,y),way=HIGH[at]+(HIGH[at+1]-HIGH[at])*t
  const [a,b]=[ROAD[at],ROAD[at+1]],left=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])>0
  let h=lay(x,y)
  // The wooded slope above the road, the road itself, the meadow below it.
  if(left&&x>15)h=way+Math.max(0,off-2.4)*(1.15-.5*soft(40,90,x));else if(off<14)h=h+(way-h)*(at<4?0:1-soft(2.4,5,off))
  if(off<2.2)h=way-(left?0:3*soft(.8,1.9,off)*soft(20,30,x)*(1-soft(56,64,x)))
  if(u>FROM[0]&&u<FROM[0]+COLS-1){
    const e=Math.min(1,(u-FROM[0])/14,(FROM[0]+COLS-1-u)/14)
    if(depth(u,Math.max(0,Math.min(N-1,Math.round(h-FROM[1]))))<w){const side=Math.max(soft(36,56,u),soft(-70,-88,u)),s=[[0,0],[2.5,0],[-2.5,0],[0,-3.5],[0,2.5],[2,-3],[-2,-3]].map(([a,b])=>air(u+a,w+b,h)).filter(v=>v!==undefined);h=s.length?Math.max(h-6,Math.min(...s)-2.2+2.9*side):natural;if(e<1&&w>14)h=natural*(1-e)+h*e}
  }else if(w>8)h=natural*soft(8,40,w)+h*(1-soft(8,40,w))
  // The ditch below the drawbridge, the gate and the place in front of it stay free.
  if(x>7&&x<20&&y>-1&&y<7)h=Math.min(h,-1.6);else if(x>=20&&x<36&&y<5.5-(x-20)*.45)h=Math.min(h,.05)
  return h*(1-far)+natural*far
}
const story=(name,text)=>({item:{name,text}})

function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:SHINGLE,metal:'#5c6062'}),{block,loose,quoins}=m,{cap}=caps(k,m),{P,ccw,plate}=fronts(k,m,cap,{rim:STONE}),p=props(k,ground)
  const ring=r=>ccw(r.map(R)),F=(a,b)=>face(R(a),R(b)),V=([x,y,h])=>[x,h,-y],on=(f,[x,y])=>{const [a,b]=f.at(0);return (x-a)*f.d[0]+(-y-b)*f.d[1]}
  const body=(r,y0,y1,openings=[],{ink=LIME,kind=PLASTER,...o}={})=>k.using({ink,kind},()=>k.solid(ring(r),y0,y1,{openings,under:false,...o}))
  const slab=(f,u0,u1,y0,y1,o1,o0)=>{block(f,u0,u1,y0,y1,o1,o0);k.quad(P(f,u1,y0,o0),P(f,u0,y0,o0),P(f,u0,y1,o0),P(f,u1,y1,o0))}
  /** Shingled roof planes [[x, y, height], ...] with their undersides of boards. */
  const roof=(faces,ink=SHINGLE)=>{for(const q of faces){let s=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];s+=a[0]*b[1]-b[0]*a[1]});const up=(s<0?[...q].reverse():q).map(V);k.using({ink,kind:SLATE},()=>k.polygon(up));loose(DARKWOOD,WOOD,()=>k.polygon(up.map(([a,b,c])=>[a,b-.14,c]).reverse()))}}
  /** The edge of a roof with the ends of its rafters. */
  const eaves=(a,b,step=.8,inside=.9)=>loose(DARKWOOD,WOOD,()=>{const f=F(a,b),y=u=>a[2]+(b[2]-a[2])*u/f.long;k.beam(P(f,0,y(0)-.07,-.04),P(f,f.long,y(f.long)-.07,-.04),.1,.2);for(let u=step/2;u<f.long;u+=step)k.beam(P(f,u,y(u)-.22,-.05),P(f,u,y(u)-.22+inside*.5,-inside),.12,.14)})
  /** A window [u, foot, wide, high] with panes, a stone frame of the width e and glazing bars. */
  const win=(f,u,y,w,h,{e=.14,rim=STONE,bars=[2,2],deep=.32,sash='#5b4033',grille=false,back='pane'}={})=>{
    loose(rim,PLAIN,()=>{if(e){block(f,u-w/2-e,u-w/2,y-e*.6,y+h+e,.05);block(f,u+w/2,u+w/2+e,y-e*.6,y+h+e,.05);block(f,u-w/2,u+w/2,y+h,y+h+e,.05);block(f,u-w/2-e*1.5,u+w/2+e*1.5,y-e*.9,y,.1)}})
    if(bars)loose(grille?'#3c3f42':sash,PLAIN,()=>{const o=grille?-.1:.04-deep,t=grille?.018:.035;for(let i=1;i<bars[0];i++)plate(f,u-w/2+w*i/bars[0]-t,u-w/2+w*i/bars[0]+t,y,y+h,o);for(let i=1;i<bars[1];i++)plate(f,u-w/2,u+w/2,y+h*i/bars[1]-t,y+h*i/bars[1]+t,o+.01);if(!grille){plate(f,u-w/2,u-w/2+.06,y,y+h,o+.02);plate(f,u+w/2-.06,u+w/2,y,y+h,o+.02)}})
    return [f.at(u),y,'rect',w,h,deep,back]
  }
  const flowers=(f,u,y,w,o=.2)=>{loose('#5b7a3a',LEAVES,()=>block(f,u-w/2,u+w/2,y-.12,y+.02,o,.04));loose('#c62a22',LEAVES,()=>{for(let a=-w/2+.06;a<w/2-.02;a+=.17)block(f,u+a-.05,u+a+.09,y-.02,y+.1+.05*chance(u+a,y),o+.03,.07)})}
  /** Shutters with slanting stripes in black and white, a rail and a box of flowers. */
  const shutters=(f,u,y,w,h)=>{
    for(const s of [-1,1]){
      const a=s<0?u-w/2-.14-.6:u+w/2+.14,b=a+.6,y0=y-.12,y1=y+h+.1;loose('#e9edf0',PLAIN,()=>block(f,a,b,y0,y1,.1,.02))
      loose('#22262c',PLAIN,()=>{for(let c=y0-.75;c<y1;c+=.5){
        // One stripe: the band between two slanting lines, cut to the shutter.
        const lo=v=>Math.max(y0,Math.min(y1,c+(s<0?v:.6-v)*1.1)),hi=v=>Math.max(y0,Math.min(y1,c+.25+(s<0?v:.6-v)*1.1)),n=6;for(let i=0;i<n;i++){const p0=i*.6/n,p1=p0+.6/n;if(hi(p0)-lo(p0)+hi(p1)-lo(p1)>.02)k.polygon([P(f,a+p0,lo(p0),.115),P(f,a+p1,lo(p1),.115),P(f,a+p1,hi(p1),.115),P(f,a+p0,hi(p0),.115)])}
      }})
    }
    loose('#e9edf0',PLAIN,()=>k.beam(P(f,u-w/2-.55,y+.1,.2),P(f,u+w/2+.55,y+.1,.2),.05,.07));flowers(f,u,y+.02,w*.9)
    loose('#a59a83',PLAIN,()=>{block(f,u-w/2-.25,u+w/2+.25,y+h+.13,y+h+.24,.16);block(f,u-w/2-.32,u+w/2+.32,y+h+.24,y+h+.31,.22);block(f,u-w/2-.25,u+w/2+.25,y-.22,y-.1,.16)})
  }
  const slit=(f,u,y,w=.17,h=.55)=>[f.at(u),y,'rect',w,h,.5,'dark']

  /* ---- Entrance tower ---- */
  k.using(story(['Entrance tower','Eingangsturm'],['Johann Cobenzl built the tower with the gate. The portal bears the year 1583 and his initials I. K. below his arms. The white gallery on brackets was rebuilt in the 1990s after the example of Velenje Castle.','Johann Cobenzl baute den Turm mit dem Tor. Das Portal trägt das Jahr 1583 und unter seinem Wappen die Initialen I. K. Der weiße Wehrgang auf Konsolen wurde in den 1990er-Jahren nach dem Vorbild der Burg Velenje erneuert.']),()=>{
    const x0=8.7,x1=15.65,y0=.55,y1=7.85,s=F([x0,y0],[x1,y0]),e=F([x1,y0],[x1,y1]),g=2.62,big={e:.24,bars:[2,3],deep:.4}
    const tall=(f,u,y,w,h)=>{loose('#a9a69d',PLAIN,()=>{for(let i=0;i<5;i++)for(const d of [-1,1]){const l=i%2?.2:.32,a=u+d*(w/2+.02);block(f,Math.min(a,a+d*l),Math.max(a,a+d*l),y+i*h/5+.02,y+(i+1)*h/5-.02,.09)}});return win(f,u,y,w,h,big)}
    body([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],-5,10.75,[
      ...[10.62-x0,13.45-x0].flatMap((u,i)=>[tall(s,u,7.88,1,1.88),tall(s,u,4.1,1,1.8),win(s,u,.83,.85,.62,{e:.24,bars:[4,3],grille:true})]),tall(e,3.17-y0,7.98,1,1.62),tall(e,3.15-y0,4.22,1,1.56),
      [e.at(g),.02,'round',1.9,2.7,1.6,'dark'],win(e,6.05-y0,.95,.95,.7,{e:.24,bars:[5,4],grille:true})],{ink:OLD})
    loose('#a7a59d',PLAIN,()=>{for(const [f,u] of [[s,s.long],[e,0]])quoins(f,u,-4.4,10,{w:.95,h:.62,out:.05});quoins(e,e.long,-1,10,{w:.8,h:.62,out:.05})})
    // Portal: flat frame with the arch, rusticated blocks, a fan of stones and the arms.
    loose('#b9b8b2',PLAIN,()=>{
      m.arch(e,g,.02,1.77,.95,.2,.06);for(const d of [-1,1]){block(e,Math.min(g+d*1.15,g+d*1.42),Math.max(g+d*1.15,g+d*1.42),0,3.05,.05);for(let i=0;i<5;i++){const w=i%2?.55:.95,a=g+d*1.42;block(e,Math.min(a,a+d*w),Math.max(a,a+d*w),.05+i*.6,.58+i*.6,.16)}}
      block(e,g-1.42,g+1.42,2.78,3.05,.05);const fan=[-2.35,-1.45,-1.35,-.52,-.5,.5,.52,1.35,1.45,2.35],top=[4.15,3.7,4.25,3.7,4.15];for(let i=0;i<5;i++){const b=[-1.42,-.86,-.3,.3,.86,1.42],q=(u,y)=>P(e,g+u,y,.17),r=[q(b[i],3.06),q(b[i+1]-.03,3.06),q(fan[i*2+1]-.03,top[i]),q(fan[i*2],top[i])];k.quad(...r);r.forEach((c,j)=>{const n=r[(j+1)%4],o=e.n;k.quad([c[0]-o[0]*.2,c[1],c[2]-o[1]*.2],[n[0]-o[0]*.2,n[1],n[2]-o[1]*.2],n,c)})}
      block(e,g-.26,g+.26,3.45,4.3,.32)});loose('#8f8d86',PLAIN,()=>{block(e,g-.17,g+.17,3.6,4.1,.36);block(e,g-.34,g+.34,4.28,4.36,.38)})
    // Gallery: brackets, small arches and the white wall with its loopholes.
    const o=.47,w=[[x0-.02,y0-o],[x1+o,y0-o],[x1+o,y1+o],[x0-.02,y1+o]],ws=F(w[0],w[1]),we=F(w[1],w[2]);for(const [f,n] of [[ws,10],[we,10]]){const l=f.long/n;loose('#c6c2b7',PLAIN,()=>{for(let i=0;i<=n;i++){const u=Math.min(f.long-.12,Math.max(.12,i*l));block(f,u-.13,u+.13,10.42,10.72,-.01,-o,-.08);block(f,u-.13,u+.13,10.1,10.42,-.12,-o,-.34)}});k.using({ink:WHITE,kind:PLASTER},()=>{for(let i=0;i<n;i++){
        // One small arch: the white wall comes down to the brackets beside it, the soffit runs back to the tower.
        const c=(i+.5)*l,e=l/2-.13,q=Array.from({length:7},(_,j)=>{const a=Math.PI*(1-j/6);return [c+Math.cos(a)*e,10.72+Math.sin(a)*Math.min(e,.29)]});k.quad(P(f,i*l,10.7,0),P(f,c-e,10.7,0),P(f,c-e,11.03,0),P(f,i*l,11.03,0));k.quad(P(f,c+e,10.7,0),P(f,(i+1)*l,10.7,0),P(f,(i+1)*l,11.03,0),P(f,c+e,11.03,0))
        for(let j=0;j<6;j++){const [a,y]=q[j],[b,z]=q[j+1];k.quad(P(f,a,y,0),P(f,b,z,0),P(f,b,11.03,0),P(f,a,11.03,0));k.quad(P(f,a,y,-o),P(f,b,z,-o),P(f,b,z,0),P(f,a,y,0))}}})}
    body(w,11.02,12.62,[...[10.78,13.85].map(x=>[ws.at(x-x0),11.55,'rect',.4,.5,.4,'dark']),...[2.62,5.62].map(y=>[we.at(y-y0+o),11.55,'rect',.42,.45,.4,'dark'])],{ink:WHITE,under:true})
    const c=[[8.25,-.5,12.5],[16.75,-.5,12.5],[16.75,8.85,12.5],[8.25,8.85,12.5]],a=[12.35,4.15,18.25];roof(c.map((q,i)=>[q,c[(i+1)%4],a]),'#6d6962');for(let i=0;i<2;i++)eaves(c[i],c[i+1],.7);loose('#5a564f',WOOD,()=>{for(const q of c)k.beam(V([q[0],q[1],q[2]+.03]),V([a[0],a[1],a[2]+.02]),.16,.1)})
    loose('#3f3a36',PLAIN,()=>{for(const [f,u,y,d] of [[s,s.long-.4,6.9,-.5],[s,s.long-.4,3.2,-.5],[e,.35,6.8,.5],[e,.35,3.2,.5],[s,.9,6.7,-.5],[s,.9,3.3,-.5]])k.beam(P(f,u-d*.35,y+.55,.09),P(f,u+d*.35,y-.55,.07),.03)})
  })

  /* ---- Wing between tower and palas, with the open gallery above ---- */
  k.using(story(['Middle wing and gallery','Mittelbau und Galerie'],['The wing joins the tower to the older house in the rock. The open gallery under the roof looks out over the valley. In 1991 a treasure of the early 17th century was found beneath the floor of a cellar: cups, saltcellars and candlesticks.','Der Bau verbindet den Turm mit dem älteren Haus im Fels. Die offene Galerie unter dem Dach blickt über das Tal. 1991 fand man unter dem Boden eines Kellers einen Schatz aus dem frühen 17. Jahrhundert: Becher, Salzfässer und Leuchter.']),()=>{
    const s=F([-1.55,.73],[8.7,.73]),small={e:.2,bars:[3,3],grille:true},M=[1.02,7.4].flatMap(x=>[[x,7.98,.6,.8],[x,4.2,.55,.75],[x,.85,.55,.62]]).map(([x,y,w,h],i)=>{return win(s,x+1.55,y,w,h,small)})
    body([[-1.55,.73],[8.72,.73],[8.72,3.6],[-1.2,3.6]],-5,10.95,[...M,slit(s,4.4,7.6,.14,.35),slit(s,4.7,4.15,.2,.4)],{ink:LIME})
    const r=[[-2.3,.4,11.1],[8.68,.15,11],[8.68,3.35,14.1],[-1.35,3.4,14.1]];roof([r]);eaves(r[0],r[1]);loose(OLD,PLASTER,()=>k.polygon([[-1.4,.75,10.9],[-1.3,3.4,10.9],[-1.3,3.4,13.9]].map(V)))
    const a=[-6.35,-2.85],b=[-1.55,.73],n=[.62,1.62],c=F(a,n),U=q=>on(c,q),W=[[-5.42,-2.2],[-2.72,-.18]].map(U),mid=(u,y,w,h,g)=>{if(!g&&y>9)flowers(c,u,y+.02,w*.7,.02);return win(c,u,y,w,h,{e:.17,bars:g?[4,5]:[2,3],grille:g})},top=[-.62,1.38]
    body([a,b,top,[-3.4,6],[-10,2]],-5.5,13.45,[mid(W[0],9.96,.8,1.2,1),mid(W[1],9.96,.8,1.2),mid(W[0],6.72,.84,1.2),mid(W[1],6.72,.84,1.2,1),mid(W[0],3.45,.84,1.15),mid(W[1],3.45,.84,1.15),mid(W[0],1.25,.8,.85,1),mid(W[1],.82,.8,.5,1)],{ink:LIME});loose('#a59a83',PLAIN,()=>{for(const u of W)for(const y of [11.33,8.08,4.76])block(c,u-.68,u+.68,y+.03,y+.15,.16)})
    // The gallery: a wall with a small window at the left, a post at the right, a dark room behind the rail.
    const l0=U([-4.75,-1.65]),l1=U(top)-.5,H=14.75,L=on(c,top);k.using({ink:LIME,kind:PLASTER},()=>{const q=F(a,c.at(l0).map((v,i)=>i?-v:v));k.solid([q.at(0),q.at(q.long),q.at(q.long,-.45),q.at(0,-.45)],13.4,H,{openings:[win(q,1.05,13.42,.42,.62,{e:0,bars:null})],under:false});k.solid([c.at(l1),c.at(L),c.at(L,-.6),c.at(l1,-.6)],13.4,H,{under:false})})
    loose('#6b6156',PLASTER,()=>{const y0=13.46;k.quad(P(c,l0,y0,-3.2),P(c,L,y0,-3.2),P(c,L,H+1.6,-3.2),P(c,l0,H+1.6,-3.2));k.quad(P(c,l0,y0,-.45),P(c,l0,y0,-3.2),P(c,l0,H+1.4,-3.2),P(c,l0,H,-.45))});loose('#3f3a36',PLAIN,()=>{for(const y of [13.75,14.05])k.beam(P(c,l0,y,-.12),P(c,l1,y,-.12),.025)})
    loose(DARKWOOD,WOOD,()=>k.beam(P(c,l0-.2,H-.05,-.2),P(c,L,H-.05,-.2),.24))
    const A=c.at(-.5,.6),B=c.at(L+.55,.6),q=[[A[0],-A[1],14.4],[B[0],-B[1],14.4],[-5.1,3.9,17.3],[-14.3,-1.6,18.55],[-8.4,-3.2,15.02]];roof([q]);eaves(q[0],q[1])
  })

  /* ---- Palas ---- */
  k.using(story(['Palas','Palas'],['Three storeys for living rise over cellars from the Middle Ages. The large painted arms of the Cobenzl family carry the year 1570. The shutters show the black and white stripes that the flag in the cave bears as well.','Drei Wohngeschosse erheben sich über mittelalterlichen Kellern. Das große gemalte Wappen der Familie Cobenzl trägt das Jahr 1570. Die Fensterläden zeigen die schwarz-weißen Streifen, die auch die Fahne in der Höhle hat.']),()=>{
    const c=[-4.8,-13.3],n=[-6.35,-2.8],w=[-12.75,-14.08],e=F(c,n),s=F(w,c),r=[w,c,n,[-13.5,-1],[-18,-6]],E=[[-5.29,-10.06],[-5.72,-7.14],[-6.08,-4.55]].map(q=>on(e,q)),Q=on(s,[-8.35,-13.62]),SH={e:.13,bars:[2,2],rim:'#b9ad95'}
    const list=[[e,E[0],10.12],[e,E[1],10.12],[e,E[2],10.12],[e,E[0],6.87],[e,E[2],6.87],[e,E[0],3.55],[e,E[2],3.55],[s,Q,10.12],[s,Q,6.87]],W=list.map(([f,u,y])=>{shutters(f,u,y,.8,.92);return win(f,u,y,.8,.92,SH)})
    body(r,-4,1.5,[slit(e,on(e,[-5.42,-9.35]),-.3),slit(e,on(e,[-6.05,-5.25]),-.25),[s.at(on(s,[-8.4,-13.6])),-1.1,'rect',.5,.8,.5,'dark']],{ink:'#d2c9b4'});body(r,1.5,12.95,[...W,[s.at(on(s,[-11.05,-14])),8.95,'round',1,1.95,1.4,'wall'],[s.at(on(s,[-8,-13.6])),3.2,'rect',.25,.5,.4,'dark']])
    // Painted arms with a crown, and the year above.
    const u=on(e,[-5.72,-7.18]);loose('#ddd3bf',PLAIN,()=>plate(e,u-1.35,u+1.35,3.55,7,.02));const at=(a,y,o=.03)=>P(e,u+a,y,o);loose('#d3ad90',PLAIN,()=>k.polygon([[-.85,4.2],[-.45,3.72],[.45,3.72],[.85,4.2],[.98,5.2],[.85,6.1],[.5,6.35],[-.5,6.35],[-.85,6.1],[-.98,5.2]].map(([a,y])=>at(a,y))))
    loose('#ddcbae',PLAIN,()=>{k.quad(at(-.62,4.3,.04),at(-.02,4.3,.04),at(-.02,5.1,.04),at(-.62,5.1,.04));k.quad(at(.02,5.15,.04),at(.62,5.15,.04),at(.62,5.95,.04),at(.02,5.95,.04))});loose('#c08a72',PLAIN,()=>{k.quad(at(-.62,5.15,.04),at(-.02,5.15,.04),at(-.02,5.95,.04),at(-.62,5.95,.04));k.quad(at(.02,4.3,.04),at(.62,4.3,.04),at(.62,5.1,.04),at(.02,5.1,.04));for(const [a,y] of [[-.3,4.6],[.32,5.45]])k.quad(at(a-.12,y,.05),at(a+.12,y,.05),at(a+.16,y+.35,.05),at(a-.05,y+.35,.05))})
    loose('#cfa481',PLAIN,()=>{k.quad(at(-.75,6.4),at(.75,6.4),at(.8,6.55),at(-.8,6.55));for(const a of [-.7,-.35,0,.35,.7])k.polygon([at(a-.13,6.55),at(a+.13,6.55),at(a+.09,6.85),at(a,6.98),at(a-.09,6.85)])});loose('#c9bda3',PLAIN,()=>{block(e,u-.55,u+.55,7.35,8.02,.03);});loose('#8d8068',PLAIN,()=>{for(const [a,b] of [[-.42,-.36],[-.22,-.05],[.05,.2],[.3,.44]])plate(e,u+a,u+b,7.55,7.82,.045)})
    const e0=[-12.4,-15.3,13],e1=[-3.75,-14.45,12.95],e2=[-5.05,-2.1,13],r1=[-13.9,-6.5,18.3],r2=[-14.25,-1.6,18.55];roof([[e1,e2,[-8.4,-3.2,15.02],r2,r1],[e0,e1,r1,[-13.55,-8,17.75],[-12.78,-14.4,13.5]]]);eaves(e1,e2,.75,1.1);eaves(e0,e1,.75,1.1);loose('#5a564f',WOOD,()=>k.beam(V([e1[0],e1[1],e1[2]+.03]),V([r1[0],r1[1],r1[2]+.03]),.16,.1))
  })

  /* ---- Cave tower and terrace ---- */
  k.using(story(['Tower in the cave','Turm in der Höhle'],['The oldest part, first named in 1274, stands under the vault of the cave. Its top with the chimney looks over the roof of the palas. Behind it stairs lead up to the walls of the refuge in the great cave.','Der älteste Teil, 1274 zum ersten Mal genannt, steht unter dem Gewölbe der Höhle. Sein Kopf mit dem Kamin schaut über das Dach des Palas. Dahinter führen Treppen zu den Mauern der Zuflucht in der großen Höhle hinauf.']),()=>{
    const a=[-19.35,-14.9],b=[-12.8,-14.2],c=[-13.6,-8.15],d=[-20.2,-8.6],s=F(a,b),e=F(b,c),u=on(s,[-16.29,-14.57])
    body([a,b,c,d],8.7,18.35,[[s.at(on(s,[-16.35,-14.6])),8.95,'round',4.1,3.7,2.8,'wall'],win(s,u,16.85,.62,1.25,{e:.16,rim:WHITE,bars:[2,3]}),win(s,u-.02,14.02,.55,1.2,{e:.06,rim:LIME,bars:[3,6],grille:true})],{ink:OLD})
    loose(WHITE,PLASTER,()=>{plate(e,.06,e.long,13.6,18.3,.03);block(e,.1,1.35,13.6,16.6,.1)})
    const q=[[-19.95,-15.55,18.4],[-12.4,-14.75,18.45],[-13,-7.6,18.4],[-20.6,-8,18.4]],t=[-16.4,-11.35,22.2];roof(q.map((v,i)=>[v,q[(i+1)%4],t]),'#7f7b74');eaves(q[0],q[1],.8,.6);eaves(q[1],q[2],.8,.6)
    const [x,z]=R([-13.45,-13.3]),box=(w,y0,y1)=>k.solid(ccw([[x-w,z-w],[x+w,z-w],[x+w,z+w],[x-w,z+w]]),y0,y1);k.using({ink:'#b07b4d',kind:BRICK},()=>box(.45,17.5,20.15));k.using({ink:'#6b4d38',kind:BRICK},()=>box(.32,20.15,20.6));loose('#b07b4d',BRICK,()=>{box(.52,20.05,20.17);for(const i of [-1,1])for(const j of [-1,0,1])k.beam([x+i*.4,20.1,z+j*.4],[x+i*.4,20.62,z+j*.4],.12)});k.using({ink:'#dcd7ca',kind:PLASTER},()=>{box(.54,20.6,20.7);k.cone(x,z,.62,.34,20.7,21,4);k.cone(x,z,.34,.04,21,21.7,4)})
    // Terrace on its own wing, with a breast of shingles, and the small house on the rock.
    const l=[-11.65,-19.1],r=[-10.05,-13.55],f=F(l,r),L=[[-11.25,-17.74,6.5,.42,.56],[-10.86,-16.4,6.45,.72,.9],[-10.34,-14.57,6.6,.42,.56]].map(([x,y,h,w,t])=>win(f,on(f,[x,y]),h,w,t,{e:w>.5?.12:.07,bars:w>.5?[3,3]:null}));body([l,r,[-10.2,-12.5],[-19,-12.6],[-17,-19.6]],-4.5,8.85,L,{ink:'#d0c6b0'})
    k.using({ink:'#a39c8d',kind:PAVING},()=>k.lid(ring([[-11.75,-19.1],[-10.2,-13.7],[-13,-13.4],[-20,-14],[-19,-18],[-15,-20.5]]),8.95));k.using({ink:OLD,kind:PLASTER},()=>{for(const g of [f,F([-14.2,-19.6],l)])slab(g,0,g.long,8.5,9.72,-.12,-.42)})
    k.using({ink:SHINGLE,kind:SLATE},()=>{for(const [g,x0,x1] of [[f,-.35,f.long-.1],[F([-14.2,-19.6],l),0,2.6]])k.quad(P(g,x0,8.45,.42),P(g,x1,8.45,.42),P(g,x1,9.75,-.06),P(g,x0,9.75,-.06))});loose('#b9bcbd',PLAIN,()=>{for(const g of [f,F([-14.2,-19.6],l)]){k.beam(P(g,0,10.25,-.27),P(g,g.long,10.25,-.27),.06);for(let i=0;i<=3;i++)k.beam(P(g,.05+(g.long-.1)*i/3,9.7,-.27),P(g,.05+(g.long-.1)*i/3,10.25,-.27),.05)}})
    const h=F([-15.25,-22.85],[-14,-19.4]),H=(o,t)=>{const [x,z]=h.at(t*h.long,o);return [x,-z]};body([H(0,0),H(0,1),H(-3,1),H(-3,0)],6.5,11.35,[win(h,on(h,[-14.59,-21.06]),9.98,.55,.68,{e:.05,bars:[3,3]})],{ink:WHITE});const g=(o,t,y)=>[...H(o,t),y];roof([[g(.45,-.12,11.15),g(.45,1.1,11.25),g(-3.4,1.1,13.1),g(-3.4,-.12,13.1)]],'#8a7f72')
  })

  /* ---- Caves ---- */
  k.using(story(['Refuge in the great cave','Zuflucht in der großen Höhle'],['Walls close the mouth of the great cave above the castle. A passage in the rock leads on from here. The chronicler Valvasor wrote in 1689 that the knight Erazem was fed through it during the siege of 1484.','Mauern schließen den Mund der großen Höhle über der Burg. Von hier führt ein Gang weiter in den Fels. Der Chronist Valvasor schrieb 1689, dass der Ritter Erasmus während der Belagerung von 1484 durch ihn versorgt wurde.']),()=>{
    const f=F([-23.1,-7.3],[-21.1,-3.2]);k.using({ink:'#a18f72',kind:RUBBLE},()=>{k.solid([f.at(-.8),f.at(f.long+.8),f.at(f.long+.8,-.7),f.at(-.8,-.7)],17.5,22.35,{openings:[[f.at(1.2),21.45,'rect',.3,.35,.4,'dark'],[f.at(3.5),21.5,'rect',.3,.35,.4,'dark']],under:false});for(let i=0;i<7;i++)slab(f,-.8+i*.88,-.8+(i+1)*.88,22.3,22.45+.12*(1+chance(i,3)),0,-.7)});loose('#8a785e',RUBBLE,()=>m.arch(f,3,19.4,19.9,.85,.25,.06))
    const [x,z]=R([-14.66,-7.74]);loose('#e9e7e0',PLAIN,()=>k.cone(x,z,.07,.05,17.6,25.25,8));loose('#22262c',PLAIN,()=>{for(let y=17.8;y<25;y+=.62)k.cone(x,z,.078,.074,y,y+.3,8)})
    const q=face([x,z],[x-1.55,z+.5]),b=(s,y0,y1,o)=>{for(const g of [q,face([x-1.55,z+.5],[x,z])]){const u=g===q?0:q.long-s[1];plate(g,u+(g===q?s[0]:0),u+s[1]-(g===q?0:s[0]),y0,y1,o)}};loose('#f1efe9',CLOTH,()=>b([.05,1.5],22.6,24.05,.01));loose('#22262c',CLOTH,()=>b([.05,1.5],24.05,24.6,.01));loose('#b0453b',CLOTH,()=>b([.5,1.05],23,23.75,.02))
  })
  k.using(story(['Lower cave','Untere Höhle'],['The stream Lokva vanishes into the cave below the castle. A wall with a door and a window closes a niche in the rock above it.','Der Bach Lokva verschwindet in der Höhle unter der Burg. Eine Mauer mit Tür und Fenster schließt darüber eine Nische im Fels.']),()=>{
    const [u,w]=turned(-14.9,-21.6),q=(du,dw)=>back(u+du,w+dw),f=F(q(-1.7,.6),q(1.6,.6));k.using({ink:'#a4967c',kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.8),f.at(0,-.8)],-22.6,-15.4,{openings:[[f.at(1.9),-21.4,'round',1.1,2.1,.4,'door'],[f.at(2),-18.2,'rect',.5,.6,.4,'dark']],under:false}))
  })

  /* ---- The cliff ---- */
  // Between the measured metres the rock is broken by hand: blocks along beds that fall to the right, clefts between them, small stones.
  const top=N-1,cell=(i,j)=>rock[Math.max(0,Math.min(top,j))][Math.max(0,Math.min(COLS-1,i))],at=(i,j)=>{const [x,y]=back(FROM[0]+i,cell(i,j));return [x,FROM[1]+j,-y]}
  const steep=(i,j)=>{const dx=(cell(i+2,j)-cell(i-2,j))/4,dy=(cell(i,j+2)-cell(i,j-2))/4;return dy/Math.hypot(1,dx,dy)}
  /** The block around a place: [its own number, how near its edge, how its face slants there]. */
  const block_=(a,b,s)=>{const i=Math.floor(a),j=Math.floor(b);let d=9,e=9,n=0,m=0;for(let p=i-1;p<=i+1;p++)for(let q=j-1;q<=j+1;q++){const x=a-p-.5-.45*chance(p,q,s),y=b-q-.5-.45*chance(p,q,s+1),l=Math.hypot(x,y);if(l<d){e=d;d=l;n=chance(p,q,s+2);m=x*chance(p,q,s+3)+y*(chance(p,q,s+4)-.35)}else if(l<e)e=l}return [n,1-soft(0,.14,e-d),m]}
  const smooth=(u,y)=>soft(-62,-54,u)*(1-soft(-20,-14,u))*(1-soft(-5,2,y)),near=(u,y)=>soft(-34,-30,u)*(1-soft(14,19,u))*soft(-9,-5,y)*(1-soft(13,20,y))
  const relief=(u,y)=>{
    const a=u*.9+y*.42+grain(u*.2,y*.2,11)*1.5,b=y*.9-u*.42+grain(u*.17,y*.23,12)*1.6,[n,e,t]=block_(a/7,b/4,20),[m,f,g]=block_(a/2.6,b/1.7,30),rough=soft(-.35,.75,grain(u*.07,y*.07,13)*.6+.55*soft(-24,-38,u)+.45*soft(34,50,y)+.4*soft(24,40,u)),still=1-.78*smooth(u,y)
    return {rough,cleft:Math.max(e*.8,f*rough),block:n,m,w:((n*.35+t*(.55+1.1*rough)+e*.3+.4*grain(u*.12,y*.16,14))*still+(m*.36+g*1.1+f*.25)*(.15+rough)*still+.12*grain(u*1.4,y*1.4,15)*(.3+rough))*(1-Math.max(.7*near(u,y),u>-34&&u<14&&y>11&&y<40?.85*(1-soft(1,4,Math.abs(inside(u,y)))):0))+.1}
  }
  const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),pale=hex('#b9bab6'),grey=hex('#858e99'),dark=hex('#58606b'),ochre=hex('#a98f62'),moss=hex('#5d6a3e'),gloom=hex('#24262a')
  const S=.6,across=Math.floor((COLS-1)/S),up=Math.floor(top/S),place=(i,j)=>[FROM[0]+(i+.3*chance(i,j,41))*S,FROM[1]+(j+.3*chance(i,j,42))*S],spots=Array.from({length:up+1},(_,j)=>Array.from({length:across+1},(_,i)=>{const [u,y]=place(i,j),o=relief(u,y),w=wall(u,y)+o.w,[a,b]=back(u,w);return {...o,u,y,w,p:[a,y,-b]}}))
  for(let j=0;j<=up;j++)for(let i=0;i<=across;i++){
    const o=spots[j][i],{u,y}=o,q=(a,b)=>spots[Math.max(0,Math.min(up,j+b))][Math.max(0,Math.min(across,i+a))].w,dx=(q(1,0)-q(-1,0))/2/S,dy=(q(0,1)-q(0,-1))/2/S,l=Math.hypot(1,dx,dy),lean=dy/l;o.n=[(CU*dx+SU)/l,dy/l,-(SU*dx-CU)/l]
    const tone=o.rough*.62+.35*grain(u*.31,y*.27,2)+.3*o.m*o.rough+.12*o.block-.2;let c=tone>0?mix(grey,pale,Math.min(1,tone)):mix(grey,dark,Math.min(1,-tone*1.5))
    // Water has drawn stripes on the smooth wall below the castle, and a few on the brow of the cave.
    const wet=smooth(u,y),run=grain(u*1.1+.5*Math.sin(y*.2),y*.06,1),under=(1-soft(-4,5,y))*soft(-46,-24,u)*(1-soft(4,14,u));if(wet)c=mix(c,run>0?pale:dark,wet*Math.min(1,Math.abs(run)*1.3));c=mix(c,ochre,under*soft(-.15,.55,grain(u*.35,y*.16,5))*.8)
    c=mix(c,dark,o.cleft*.55);const d=u>-34&&u<14&&y>11&&y<40?o.w-along(BROW,u)-1:0;if(d>1)c=mix(c,gloom,soft(5,19,d)*.93);if(u<-38&&u>-52&&y<-22)c=mix(c,gloom,soft(12,16,o.w))
    c=mix(c,moss,soft(.42,.72,lean+.34*grain(u*.75,y*.75,7)+.22*grain(u*.13,y*.13,8)+(y>44?.04:-.22))*(d>1?0:.9)*(1-near(u,y)));o.ink='#'+c.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')
  }
  k.using({...story(['The cliff','Die Felswand'],['The limestone wall is about 120 metres high. Rain has drawn grey, white and ochre stripes on it.','Die Kalkwand ist etwa 120 Meter hoch. Der Regen hat graue, weiße und ockerfarbene Streifen darauf gezogen.']),kind:ROCK,loose:true},()=>{
    const one=(...q)=>{
      // A part of the normal of the face itself keeps the edges of the blocks sharp.
      const [a,b,c]=q.map(o=>o.p),s=b.map((v,i)=>v-a[i]),t=c.map((v,i)=>v-a[i]),n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...n)||1
      k.tri(a,b,c,q.map(o=>[o.u,o.y,o.ink]),q.map(o=>{const m=o.n.map((v,i)=>v+n[i]/l*.4),e=Math.hypot(...m)||1;return m.map(v=>v/e)}))
    }
    const low=spots.map(r=>r.map(({p})=>ground(p[0],p[2])>p[1]+1.5))
    for(let j=0;j<up;j++)for(let i=0;i<across;i++){if(low[j][i]&&low[j][i+1]&&low[j+1][i]&&low[j+1][i+1])continue;const [a,b,c,d]=[spots[j][i],spots[j][i+1],spots[j+1][i+1],spots[j+1][i]];if(Math.abs(a.w-c.w)<Math.abs(b.w-d.w)){one(a,b,c);one(a,c,d)}else{one(a,b,d);one(b,c,d)}}
  })

  /* ---- Bridge, road and valley ---- */
  k.using(story(['Bridge and road','Brücke und Straße'],['A drawbridge with chains crosses the ditch between two stone obelisks. A chapel of Saint Anne and rooms with weapons and paintings await the visitors behind the gate. The road leads to the village.','Eine Zugbrücke mit Ketten führt zwischen zwei steinernen Obelisken über den Graben. Hinter dem Tor warten eine Kapelle der heiligen Anna und Räume mit Waffen und Gemälden. Die Straße führt ins Dorf.']),()=>{
    k.using({ink:'#7a5b3e',kind:WOOD},()=>k.solid(ring([[15.6,2.1],[18.9,2.1],[18.9,4.2],[15.6,4.2]]),-.22,0));loose('#4b4844',PLAIN,()=>{for(const y of [2.05,4.25])k.beam(V([15.7,y,2.4]),V([18.4,y,.1]),.05)})
    for(const y of [1.65,4.65]){const [x,z]=R([18.9,y]);k.using({ink:'#8b8982',kind:ASHLAR},()=>{k.solid(ccw([[x-.36,z-.36],[x+.36,z-.36],[x+.36,z+.36],[x-.36,z+.36]]),-1,1.05);k.cone(x,z,.42,.05,1.05,3,4)})}
    const wall=(pts,h,low,t=.5)=>{for(let i=1;i<pts.length;i++){const f=F(pts[i-1],pts[i]);k.using({ink:'#a29d90',kind:RUBBLE,loose:true},()=>{const [a,b]=[pts[i-1],pts[i]],q=(e,o,y)=>P(f,e?f.long:0,y,o),A=a[2]??0,B=b[2]??0;for(const [o1,flip] of [[0,0],[-t,1]]){const r=[q(0,o1,A+low),q(1,o1,B+low),q(1,o1,B+h),q(0,o1,A+h)];k.quad(...(flip?r.reverse():r))}k.quad(q(0,.05,A+h),q(1,.05,B+h),q(1,-t-.05,B+h),q(0,-t-.05,A+h))});}}
    const edge=[[17.4,-.05,0],[18.6,-.35,.1],[22,-1.5,.2],[27,-2.7,.3],[31,-4.3,.3],[36,-6.9,.3],[42.6,-13.8,.3],[54,-19.6,-.8],[66,-30.8,-1.8]];wall(edge,1.15,-6.5);wall([[18.6,4.65,0],[18.7,9.5,.1]],1,-2)
    k.using({ink:'#a7a297',kind:PAVING,loose:true},()=>{k.lid(ring([[18.8,-.2],[22,-1.3],[27,-2.5],[31,-4.1],[36,-6.6],[39.5,-4],[33,.6],[28,2.6],[22.5,4.6],[18.8,6]]),.34);for(let i=4;i<ROAD.length-1;i++){const [a,b]=[ROAD[i],ROAD[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*1.9,(b[0]-a[0])/l*1.9],c=Math.ceil(l/4);for(let j=0;j<c;j++){const q=(t,s)=>{const x=a[0]+(b[0]-a[0])*t+n[0]*s,y=a[1]+(b[1]-a[1])*t+n[1]*s;return [x,HIGH[i]+(HIGH[i+1]-HIGH[i])*t+.2,-y]};k.quad(q(j/c,-1),q((j+1.1)/c,-1),q((j+1.1)/c,1),q(j/c,1))}}})
    for(const [x,y] of [[24,.8],[28.5,-1.4],[34,-2.6],[38,-7],[21,2.6]])p.person(x,-y,undefined,{y:.34});p.person(-16.5,16.2,undefined,{y:8.95});p.person(-14.6,16.8,undefined,{y:8.95})
  })
  // Woods on the hill, beside the road and across the valley; bushes on the ledges.
  const inks=['#4b6634','#567139','#607a40','#435e32','#6a7f42'],firs=['#34502f','#3b5637','#2f4832'],stand=(x,y)=>{const [u,w]=turned(x,y),g=ground(x,-y);if(u>FROM[0]&&u<FROM[0]+COLS-1){const s=air(u,w,g);if(s!==undefined&&depth(u,Math.max(0,Math.min(top,Math.round(g-FROM[1]))))<w)return s}return g}
  const tree=(x,y,h,fir,g=stand(x,y))=>p.tree(x,-y,{y:g-.4,h,kind:fir?'spruce':Math.hypot(x-20,y+20)<75?'round':'crown',ink:fir?firs[Math.floor(k.roll()*3)]:inks[Math.floor(k.roll()*5)]})
  for(let i=0;i<5200;i++){
    const a=k.roll()*6.2832,d=20+k.roll()**.9*430,x=Math.cos(a)*d,y=Math.sin(a)*d-20,[u,w]=turned(x,y),off=nearest(ROAD,x,y).d,g=stand(x,y),low=lay(x,y)
    const hill=u>FROM[0]+3&&u<FROM[0]+COLS-6&&w>rock[60][Math.max(0,Math.min(COLS-1,Math.round(u-FROM[0])))]&&g>46,right=x>21&&off>5&&y>ROAD.reduce((s,q)=>Math.abs(q[0]-x)<Math.abs(s[0]-x)?q:s)[1]+4&&(d<150||k.roll()<.5),west=x<-16-(y+60)*.2&&y<-44&&low>-19||u<FROM[0]+4&&x<-30,far=d>190&&(x<20||y>-60)
    if(hill||right||west||far)tree(x,y,(hill?8:13)+k.roll()*9,k.roll()<(west?.75:hill?.35:.5),g)
  }
  // The hill above the wall is a wood down to its edge; on the ledges stand bushes and small trees in groups.
  for(let u=FROM[0]+4;u<FROM[0]+COLS-3;u+=5)for(let j=60;j<=top;j+=1){
    const i=Math.round(u-FROM[0]),l=steep(i,j),y=FROM[1]+j,w=cell(i,j)+k.roll()*2;if(l<.8||k.roll()>.3+.1*soft(30,60,w)||u>-38&&u<-21&&y>58&&l<.93)continue
    const [a,b]=back(u+(k.roll()-.5)*5,w);tree(a,b,5+soft(20,50,w)*6+k.roll()*5,k.roll()<.12+.3*soft(-20,-60,u),y)
  }
  // Trees grow over the seam where the wall runs into the slope on the right.
  for(let i=0;i<75;i++){const u=33+k.roll()*20,h=8+k.roll()*64,[a,b]=back(u,wall(u,h)-1-k.roll()*6);if(b>12)tree(a,b,6+k.roll()*6,k.roll()<.2)}
  for(let i=0;i<5200;i++){
    const c=3+Math.floor(k.roll()*(COLS-8)),j=6+Math.floor(k.roll()*(top-8)),l=steep(c,j),y=FROM[1]+j,u=FROM[0]+c,[x,h,z]=at(c,j);const thick=grain(u*.16,y*.2,9)+.5*k.roll();if((u<-31&&y>1&&y<34?l<.04||thick<.42:l<(y>40?.42:.5))||l>.93||thick<.12||near(u,y)>.1||inside(u,y)>-1.5||Math.hypot(u+31.8,y-37)<5||ground(x,z)>h+1)continue
    const r=.5+k.roll()**2*1.7;p.tree(x,z,r>1.6?{y:h-.6,h:3+k.roll()*3.5,kind:'crown',ink:inks[Math.floor(k.roll()*5)]}:{y:h-r*.4,h:r*1.5,kind:'bush',ink:inks[Math.floor(k.roll()*5)]})
  }
  for(const [x,y,r] of [[3,-3.6,1.6],[5.4,-3,1.9],[8,-3.4,1.5],[0,-5,1.7],[-2.6,-7.6,1.6],[11,-3.6,1.7],[13.6,-3,1.3],[-1,-11,2],[2.4,-8.6,2.2],[6.4,-7.4,2],[17,-4,1.5],[-4,-15,1.8],[-6.5,-21,1.7],[1,-16,2.2],[30,-9,2],[10,-9,1.6],[14,-7.5,1.8],[20,-5,1.4],[24,-7,1.6],[4,-13,2]])for(let i=0;i<3;i++){const a=x+(k.roll()-.5)*r*2,b=y+(k.roll()-.5)*r*2;p.tree(a,-b,{y:stand(a,b)-.5,h:r*(1+.7*k.roll()),kind:'bush',ink:inks[Math.floor(k.roll()*5)]})}
}

const spot=(x,h,y)=>[x,h,-y]
export const castle={
  id:'predjama',name:['Predjama Castle','Höhlenburg Predjama (Lueg)'],place:['near Postojna, Slovenia','bei Postojna, Slowenien'],spot:[14.12673,45.8158],zero:514,dem:'predjama',usual:2025,seed:29,reach:110,farthest:1300,
  field:[10,30,300,300],shade:[0,0,120],soil:{uGrass:'#739642',uDry:'#87984f',uSoil:'#7b7156',uRock:'#7d8460',uTree:'#3f5a33'},sun:[150,46],air:['#8fb2d4','#dfe6e8'],
  stages:[[2025,['Today','Heute'],['The castle after the restorations of the 1960s and the 1990s.','Die Burg nach den Restaurierungen der 1960er- und der 1990er-Jahre.']]],
  home:[spot(-7,9,-3),121,2,84],mini:{view:[spot(-6,14,-2),142,10,150],foot:-12},sights:[
    [['Gate and drawbridge','Tor und Zugbrücke'],spot(14,6,3.4),112,6,34],[['Palas with the painted arms','Palas mit dem gemalten Wappen'],spot(-6,6,-8),118,2,30],[['Tower in the cave','Turm in der Höhle'],spot(-14,15,-12),140,4,44],[['Great cave with the refuge','Große Höhle mit der Zuflucht'],spot(-18,23,-5),132,-3,46],
    [['Terrace and house on the rock','Terrasse und Haus auf dem Fels'],spot(-13,9,-18),128,14,28],[['Lower cave','Untere Höhle'],spot(-18,-14,-24),122,4,60],[['The whole cliff','Die ganze Felswand'],spot(-8,20,0),150,2,190]],cuts:[],story:[
    ['The castle is first named in 1274 as Luegg. It belonged to the Patriarchs of Aquileia, whose knights lived in a house in the mouth of the cave.','Die Burg wird 1274 zum ersten Mal als Luegg genannt. Sie gehörte den Patriarchen von Aquileia, deren Ritter in einem Haus im Mund der Höhle lebten.'],
    ['Erazem Lueger held the castle from 1478. He is said to have killed the marshal Pappenheim at the court in Vienna in 1483. Emperor Frederick III sent Gašper Ravbar, the captain of Trieste, against him, and Erazem fell in the siege of 1484. That a traitor showed the besiegers the place with the thinnest walls is a legend.','Erasmus Lueger hatte die Burg seit 1478. 1483 soll er am Hof in Wien den Marschall Pappenheim getötet haben. Kaiser Friedrich III. schickte Gašper Ravbar, den Hauptmann von Triest, gegen ihn, und Erasmus fiel bei der Belagerung von 1484. Dass ein Verräter den Belagerern die Stelle mit den dünnsten Mauern zeigte, ist eine Sage.'],
    ['Johann Cobenzl took the castle as a pledge in 1567 and bought it in 1589. He gave it the look it has today. The painted arms bear the year 1570, the portal of the tower 1583.','Johann Cobenzl nahm die Burg 1567 als Pfand und kaufte sie 1589. Er gab ihr das heutige Aussehen. Das gemalte Wappen trägt das Jahr 1570, das Portal des Turms 1583.'],
    ['The Windischgrätz family owned the castle from 1846 to 1945. After that it became a museum. The architect Nataša Štupar Šumi led the restoration from 1962 to 1968.','Von 1846 bis 1945 gehörte die Burg der Familie Windischgrätz. Danach wurde sie Museum. Die Architektin Nataša Štupar Šumi leitete die Restaurierung von 1962 bis 1968.']],
  themes:[],about:['A Renaissance castle in the mouth of a cave, halfway up a cliff of about 120 metres. Walls, windows, roofs and rock were measured in 45 photographs. The small blocks and clefts of the rock are drawn freely, the dark ends of the caves, the backs of the walls and the woods are estimated.','Ein Renaissanceschloss im Mund einer Höhle, auf halber Höhe einer Felswand von etwa 120 Metern. Mauern, Fenster, Dächer und Fels wurden in 45 Fotos ausgemessen. Die kleinen Blöcke und Klüfte im Fels sind frei gezeichnet, die dunklen Enden der Höhlen, die Rückseiten der Mauern und der Wald sind geschätzt.'],
  sources:[['ZRC SAZU: Plemiška dediščina na Slovenskem, Predjama','https://plemiska-dediscina.zrc-sazu.si/gradovi/predjama-jama/'],['Predjama Castle: history','https://predjama-castle.org/history/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
