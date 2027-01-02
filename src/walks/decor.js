// Furnished rooms: panelled walls, doors, windows, chairs, tables, plants. k is the kit of kit.js, metres, each thing stands on y 0 around its own middle.
import {facing} from './fittings.js'
const {sin,cos,PI,max,min,abs,hypot,round}=Math,rad=PI/180

/** Draws on a wall from a to b, seen from its left as in k.wall(): x runs from b to a, y upwards, z out of the wall. l is its length. */
export function on(k,a,b,y,draw){const dx=a[0]-b[0],dz=a[1]-b[1],l=hypot(dx,dz);k.at({x:b[0],y,z:b[1],turn:Math.atan2(-dz,dx)/rad},()=>draw(l))}
/** A raised frame on the plane z 0. */
export function frame(k,x0,x1,y0,y1,w=.045,d=.018,z=0){
  const p=[[0,0],[w*.35,d],[w,.003]]
  for(let i=0;i<2;i++){const [o,c]=p[i],[q,e]=p[i+1],A=(u,v,s,h)=>[u?x1-s:x0+s,v?y1-s:y0+s,z+h]
    k.quad(A(0,0,o,c),A(1,0,o,c),A(1,0,q,e),A(0,0,q,e));k.quad(A(1,0,o,c),A(1,1,o,c),A(1,1,q,e),A(1,0,q,e));k.quad(A(1,1,o,c),A(0,1,o,c),A(0,1,q,e),A(1,1,q,e));k.quad(A(0,1,o,c),A(0,0,o,c),A(0,0,q,e),A(0,1,q,e))}
}
/** Places for columns of equal fields between the openings of a wall: [[from,to],...]. */
export function fields(l,openings,wide){
  const out=[];let at=0;for(const [a,b] of [...openings.map(o=>[o[0],o[1]]),[l,l]].sort((p,q)=>p[0]-q[0])){const s=a-at;if(s>.16){const n=max(1,round(s/wide));for(let i=0;i<n;i++)out.push([at+s*i/n,at+s*(i+1)/n])}at=max(at,b)}return out
}
/**
 * A panelled wall. openings as in k.wall(), measured from a. dado: height of the lower fields; field: their breadth; pilaster: every how many fields one stands.
 * frieze: a plain band below the cornice. gilt: gold on the cornice and the capitals.
 */
export function panels(k,a,b,y0,y1,{openings=[],surface='oak',ink,dado=.95,field=.8,frieze=.3,pilaster=0,gilt,deep=0,skirt=.16,cornice=.16,tip,wall=surface,wallInk=ink}={}){
  const h=y1-y0
  k.use(wall,wallInk,()=>k.wall(a,b,y0,y1,openings.map(o=>[o[0],o[1],y0+o[2],y0+o[3]]),{deep,back:false}))
  on(k,a,b,y0,l=>{
    const holes=openings.map(o=>[l-o[1],l-o[0],o[2],o[3]]),low=fields(l,holes.filter(o=>o[2]<dado),field),high=fields(l,holes.filter(o=>o[3]>dado+.1),field),top=h-cornice-frieze
    k.use(surface,ink,()=>{
      const band=(c0,c1,d)=>{for(const [x0,x1] of fields(l,holes.filter(o=>o[2]<c1&&o[3]>c0),99))k.box(x0,x1,c0,c1,0,d,{skip:'z'})}
      if(skirt)band(0,skirt,.03);if(dado){band(dado-.03,dado+.03,.032)}
      if(dado)for(const [x0,x1] of low)frame(k,x0+.06,x1-.06,skirt+.06,dado-.09)
      high.forEach(([x0,x1],i)=>{const c=dado?dado+.09:skirt+.07;if(!pilaster||i%pilaster)0;frame(k,x0+.06,x1-.06,c,top-.07,.055,.022);if(tip)tip((x0+x1)/2,c,top-.07,x1-x0)})
      if(frieze)band(top-.02,top+.02,.025)
      if(pilaster)for(const x of [...new Set(high.flatMap(([x0,x1],i)=>i%pilaster===0?[x0,...i===high.length-1?[x1]:[]]:i===high.length-1?[x1]:[]).map(v=>+v.toFixed(3)))]){if(holes.some(o=>x>o[0]+.02&&x<o[1]-.02))continue;const c=min(l-.09,max(.09,x));k.box(c-.09,c+.09,0,dado||.2,0,.06,{skip:'z'});k.box(c-.07,c+.07,dado||.2,top-.12,0,.045,{skip:'z'});for(let j=-1;j<2;j++)k.box(c+j*.035-.008,c+j*.035+.008,(dado||.2)+.1,top-.2,.045,.052,{skip:'z'})}
    })
    if(pilaster)(()=>{for(const x of new Set(high.flatMap(([x0,x1],i)=>i%pilaster===0?[x0]:i===high.length-1?[x1]:[]).map(v=>+v.toFixed(3)))){if(holes.some(o=>x>o[0]+.02&&x<o[1]-.02))continue;const c=min(l-.09,max(.09,x));k.use(surface,ink,()=>{k.box(c-.1,c+.1,top-.045,top-.02,0,.075,{skip:'z'});k.box(c-.072,c+.072,top-.17,top-.045,0,.046,{skip:'z'})})
      // A carved capital: two scrolls, three leaves and a drop of husks.
      k.use(gilt?'gold':surface,gilt?[.86,.8,.72]:ink,()=>{for(const s of [-1,1])k.pipe(Array.from({length:10},(_,i)=>{const a=i/9*2.1*PI,r=.026*(1-i/14);return [c+s*(.058+r*sin(a)),top-.073+r*cos(a),.056]}),t=>.0085-.003*t,4)
        for(const o of [-1,0,1])k.sheet(2,3,(u,v)=>[c+o*.045+(u-.5)*.046*(1-v*v*.8),top-.168+.085*v-(v>.9?.008:0),.05+.022*v*v+.008*sin(u*PI)]);k.box(c-.072,c+.072,top-.178,top-.168,0,.054,{skip:'z'});if(gilt)for(let i=0;i<4;i++)k.ball(c,top-.2-i*.022,.05,.011-i*.0018,5)})}})()
  })
  if(cornice)k.use(gilt?'paint':surface,gilt?'#f3ead6':ink,()=>k.mould([[.0,-cornice],[.03,-cornice],[.04,-cornice*.6],[.1,-cornice*.2],[.13,0]],[a,b],y1))
}
/** A panelled door, closed, in the plane z 0, its middle at x 0. */
export function door(k,w=.85,h=2.05,{surface='oak',ink,leaves=1,frameInk=ink,glass=false,knob='brass',trim=.09}={}){
  k.use(surface,frameInk,()=>{for(const s of [-1,1])k.box(s*w/2,s*(w/2+trim),0,h+trim,0,.05,{skip:'zy'});k.box(-w/2,w/2,h,h+trim,0,.05,{skip:'zxX'})})
  for(let i=0;i<leaves;i++){const a=-w/2+w*i/leaves,b=a+w/leaves;k.use(surface,ink,()=>{k.box(a+.004,b-.004,.01,h,-.02,.015,{skip:'z'});const m=min(.1,(b-a)*.16);if(!glass)frame(k,a+m,b-m,h*.48,h-.12,.05,.014,.015);frame(k,a+m,b-m,.14,h*.4,.05,.014,.015)})
    if(glass)k.use('glow',[.9,.75,.5],()=>k.quad([a+.1,h*.45,.017],[b-.1,h*.45,.017],[b-.1,h-.12,.017],[a+.1,h-.12,.017]))
    k.use(knob,()=>facing(k,leaves>1?(i?a+.06:b-.06):b-.07,1,.015,'Z',()=>k.lathe(0,0,[[.024,0],[.01,.012],[.01,.035],[.026,.05],[.02,.068],[0,.072]],10)))}
}
/** A chair. style: seat and back colours, arms. */
export function chair(k,{wood='mahogany',ink,seat='leather',cover='#35523f',arms=false,high=.98,w=.5,d=.5}={}){
  k.use(wood,ink,()=>{for(const sx of [-1,1]){k.box(sx*w/2-.02,sx*w/2+.02,0,.44,d/2-.04,d/2,{skip:'yY'});k.box(sx*w/2-.02,sx*w/2+.02,0,high,-d/2,-d/2+.04,{skip:'y'});if(arms){k.box(sx*w/2-.025,sx*w/2+.025,.66,.69,-d/2,d/2-.05);k.box(sx*w/2-.015,sx*w/2+.015,.44,.66,d/2-.1,d/2-.06,{skip:'yY'})}}
    k.box(-w/2,w/2,.38,.44,-d/2,d/2,{skip:'Y'});k.box(-w/2,w/2,high-.09,high,-d/2,-d/2+.035)})
  k.use(seat,cover,()=>{k.soft(-w/2+.01,w/2-.01,.42,.5,-d/2+.03,d/2,.035);k.soft(-w/2+.015,w/2-.015,.58,high-.07,-d/2+.005,-d/2+.065,.025)})
}
/** A deep arm chair or a sofa. */
export function easy(k,w=.8,{cover='#5c6f52',surface='cloth',wood='mahogany',ink,gilt=false}={}){
  const d=.8;k.use(gilt?'gold':wood,gilt?undefined:ink,()=>{for(const x of [-w/2+.05,w/2-.05])for(const z of [-d/2+.05,d/2-.05])k.lathe(x,z,[[.02,0],[.035,.12]],7);k.pipe([[-w/2+.04,.62,-d/2+.06],[-w/2+.06,.96,-d/2],[0,1.04,-d/2-.02],[w/2-.06,.96,-d/2],[w/2-.04,.62,-d/2+.06]],.018,6,{round:.1})})
  k.use(surface,cover,()=>{k.soft(-w/2,w/2,.12,.32,-d/2,d/2,.04);k.soft(-w/2+.1,w/2-.1,.3,.46,-d/2+.1,d/2-.01,.06,4);k.soft(-w/2+.05,w/2-.05,.3,.97,-d/2,-d/2+.16,.07,4);for(const s of [-1,1])k.soft(s*w/2-s*.13,s*w/2,.28,.64,-d/2+.04,d/2-.03,.055,4)})
}
/** Basket chair with a cushion. */
export function wicker(k,{cover='#44684f'}={}){
  const ink=[.93,.89,.78];k.use('rope',ink,()=>{k.sheet(18,7,(u,v)=>{const a=(-30+240*u)*rad,r=.33+.05*v,top=.62+.36*max(0,sin(a))**.7;return [r*cos(a),.1+(top-.1)*v,-r*sin(a)]},{both:true});k.pipe(Array.from({length:19},(_,i)=>{const a=(-30+240*i/18)*rad,top=.62+.36*max(0,sin(a))**.7;return [.385*cos(a),top,-.385*sin(a)]}),.022,6);k.lathe(0,0,[[.3,.0],[.32,.14],[.3,.36],[0,.38]],14)})
  k.use('cloth',cover,()=>k.soft(-.27,.27,.36,.45,-.24,.3,.045,4))
}
/** A round or square table; cloth: with a table cloth to the knees. laid: how many places are laid. */
export function table(k,w=.9,d=w,{cloth=false,laid=0,wood='mahogany',ink,round:disc=false,high=.74,lamp=false,flowers=false,next=Math.random}={}){
  if(cloth){k.use('linen',()=>{k.soft(-w/2,w/2,high-.02,high+.006,-d/2,d/2,.012,2);const n=40,at=u=>{const t=u*4%4,i=floor4(t),f=t-i,c=[[-1,1],[1,1],[1,-1],[-1,-1]],p=c[i],q=c[(i+1)%4];return [(p[0]+(q[0]-p[0])*f)*w/2,(p[1]+(q[1]-p[1])*f)*d/2]};k.sheet(n,3,(u,v)=>{const [x,z]=at(1-(1-u)*.99999),o=1+.035*(1-v)*(1+sin(u*2*PI*14))/1;return [x*o,high-.3+.295*v,z*o]},{both:true})});k.use(wood,ink,()=>{k.lathe(0,0,[[.2,0],[.17,.05],[.06,.1],[.05,high-.05]],10)})}
  else if(disc)k.use(wood,ink,()=>{k.lathe(0,0,[[.02,high-.04],[w/2-.02,high-.035],[w/2,high-.02],[w/2-.01,high],[0,high]],22);k.lathe(0,0,[[.05,.12],[.035,.3],[.06,.45],[.04,high-.04]],10);for(let i=0;i<3;i++)k.at({turn:i*120},()=>k.pipe([[0,.16,0],[w*.2,.13,0],[w*.36,.015,0]],.022,6,{round:.1}))})
  else k.use(wood,ink,()=>{k.soft(-w/2,w/2,high-.035,high,-d/2,d/2,.012);k.box(-w/2+.05,w/2-.05,high-.12,high-.035,-d/2+.05,d/2-.05,{skip:'Y'});for(const x of [-1,1])for(const z of [-1,1])k.lathe(x*(w/2-.07),z*(d/2-.07),[[.018,0],[.03,.3],[.034,high-.1]],7)})
  for(let i=0;i<laid;i++){const a=i/laid*2*PI,s=sin(a),c=cos(a),r=min(w/max(.01,abs(s)),d/max(.01,abs(c)))/2-.19;k.at({x:s*r,y:high+.007,z:c*r,turn:a/rad},()=>{
    k.use('paint','#fbf9f2',()=>k.lathe(0,0,[[.07,0],[.125,.014],[.12,.016],[.075,.006],[0,.006]],14));k.use('gold',()=>k.lathe(0,0,[[.126,.0145],[.118,.0165]],14))
    k.use('silver',()=>{for(const x of [-.165,.155,.18])k.box(x,x+.012,.001,.004,-.09,.1,{skip:'y'})})
    k.use('clear',()=>k.lathe(.13,-.14,[[.03,0],[.005,.008],[.005,.07],[.034,.1],[.036,.16],[.03,.17]],8));k.use('linen',()=>k.lathe(0,0,[[.05,.008],[.045,.06],[0,.12]],6))})}
  if(lamp){k.use('brass',()=>k.lathe(0,0,[[.05,high+.007],[.045,high+.02],[.012,high+.05],[.012,high+.2]],9));k.ghost(()=>k.use('glow',[2.6,1.5,1],()=>k.lathe(0,0,[[.1,high+.19],[.055,high+.3]],12)))}
  if(flowers)k.use('leaves',()=>k.ball(0,high+.16,0,.1,8)),k.use('paint','#d46a7c',()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.03+.06*(i%3)/2;k.ball(r*cos(a),high+.2+.05*(1-r*8),r*sin(a),.026,6)}}),k.use('silver',()=>k.lathe(0,0,[[.04,high+.007],[.06,high+.09]],9))
}
const floor4=t=>min(3,Math.floor(t))
/** A palm in a pot. */
export function palm(k,high=1.7,next=Math.random,{pot='#e9e5da'}={}){
  k.use('paint',pot,()=>k.lathe(0,0,[[.14,0],[.19,.3],[.21,.32],[.2,.35],[.17,.33],[0,.31]],14));k.use('rope',[.5,.42,.35],()=>k.pipe([[0,.3,0],[.02,high*.35,.01],[0,high*.5,0]],t=>.035-.012*t,7))
  k.use('leaves',()=>{const n=13;for(let i=0;i<n;i++){const a=i*2.4+next()*.4,l=.55+next()*.35,up=.5+.5*(i/n);k.sheet(7,2,(u,v)=>{const r=l*u*.95,w=(.075*sin(PI*min(1,u*.9+.12)))*(v-.5)*2,y=high*.5+high*.42*up*u-.62*u*u*l*(1.35-up*.6)-abs(v-.5)*.05;return [r*cos(a)-w*sin(a),y,r*sin(a)+w*cos(a)]},{both:true})}})
}
/** Curtains on both sides of a window, in the plane z 0. */
export function curtains(k,w,h,ink='#6f2b2b',{part=.24,surface='cloth'}={}){
  k.use(surface,ink,()=>{for(const s of [-1,1])k.sheet(16,6,(u,v)=>{const t=s>0?1-u:u,wide=part*(1-.35*sin(PI*v)**2);return [s*(w/2-t*wide*w),h*v,.05+.03*sin(t*PI*6)]},{both:true});k.sheet(22,3,(u,v)=>[-w/2+w*u,h-.26+.27*v-.05*abs(sin(u*PI*3))*(1-v),.09+.014*sin(u*60)],{both:true})});k.use('brass',()=>k.pipe([[-w/2-.06,h+.02,.08],[w/2+.06,h+.02,.08]],.014,6))
}
/** A fireplace with a mirror or picture above it. */
export function fireplace(k,w=1.4,{surface='marble',ink,glow=true,shelf=1.12}={}){
  k.use(surface,ink,()=>{for(const s of [-1,1]){k.box(s*w/2,s*(w/2-.2),0,shelf-.08,0,.16,{skip:'z'});frame(k,s>0?w/2-.18:-w/2+.02,s>0?w/2-.02:-w/2+.18,.12,shelf-.2,.03,.012,.16)}k.box(-w/2+.2,w/2-.2,shelf-.32,shelf-.08,0,.13,{skip:'zxX'});k.soft(-w/2-.05,w/2+.05,shelf-.08,shelf,-.01,.24,.02)})
  k.use('dark',()=>{k.box(-w/2+.2,w/2-.2,0,shelf-.32,.0,.02,{skip:'z'})});k.use('iron',()=>{for(let i=0;i<7;i++)k.box(-.24+i*.08-.01,-.24+i*.08+.01,.1,.3,.13,.15);k.box(-.28,.28,.08,.1,.02,.16);k.box(-.28,.28,.3,.32,.13,.155)})
  if(glow)k.ghost(()=>k.use('glow',[2.6,.75,.16],()=>{for(let i=0;i<9;i++)k.ball(-.22+.055*i,.16+.03*((i*7)%3),.07,.05,6)}));if(glow)for(let i=0;i<6;i++)k.flame(-.2+i*.08,.16,.09,.24+.06*((i*5)%3),{wide:.17})
}
/** A bed head and foot with a made bed between: long in x. */
export function bed(k,long=2,w=1.2,{wood='mahogany',ink,cover='#7d3b36',brass=false}={}){
  if(brass)k.use('brass',()=>{for(const [x,h] of [[0,1.25],[long,.95]]){for(const z of [-w/2,w/2]){k.pipe([[x,0,z],[x,h,z]],.022,8);k.ball(x,h+.02,z,.04,8)}k.pipe([[x,h-.08,-w/2],[x,h-.08,w/2]],.016,6);k.pipe([[x,.5,-w/2],[x,.5,w/2]],.016,6);for(let i=1;i<8;i++)k.pipe([[x,.5,-w/2+w*i/8],[x,h-.08,-w/2+w*i/8]],.008,5,{caps:false})}})
  else k.use(wood,ink,()=>{for(const [x,h] of [[0,1.3],[long,.85]]){k.soft(x-.03,x+.03,.1,h,-w/2,w/2,.02);for(const z of [-w/2,w/2])k.box(x-.045,x+.045,0,h+.06,z-.045,z+.045)}for(const s of [-1,1])k.box(0,long,.22,.38,s*w/2-.02,s*w/2+.02)})
  k.use('linen',()=>{k.soft(.05,long-.05,.3,.56,-w/2+.03,w/2-.03,.06,4);for(const z of w>1.1?[-w/4,w/4]:[0])k.soft(.08,.5,.54,.7,z-min(.3,w/2-.1),z+min(.3,w/2-.1),.07,4)})
  k.use('cloth',cover,()=>k.sheet(14,16,(u,v)=>{const s=1-2*v,a=abs(s);return [.62+(long-.66)*u,a>.72?.6-(a-.72)/.28*.34:.595+.008*sin(u*11+v*7),Math.sign(s)*min(1,a/.72)*(w/2-.005)+(a>.72?Math.sign(s)*.02:0)]},{both:true}))
}
/** A rug or carpet with borders. */
export function rug(k,x0,x1,z0,z1,y,inks=['#5e1f22','#c9a865','#2c3a52']){const c=(o,i,h)=>k.use('carpet',inks[i%inks.length],()=>k.box(x0+o,x1-o,y,y+h,z0+o,z1-o,{skip:'y'}));c(0,0,.008);c(.14,1,.0095);c(.2,2,.011);c(.5,1,.0125);c(.54,0,.014)}
/** A glass bowl or a group of lights below the ceiling, shining down. */
export function bowl(k,r=.2,{drop=.1,power=1.4,reach=7,ink=[1,.78,.52],light=true,metal='gold'}={}){
  k.use(metal,()=>{k.lathe(0,0,[[r*.5,-.03],[r*.55,0]],14);k.lathe(0,0,[[r*1.02,-drop-.02],[r*1.08,-drop],[r*.98,-drop+.02]],18);for(let i=0;i<3;i++){const a=i/3*2*PI;k.pipe([[cos(a)*r*.5,-.02,sin(a)*r*.5],[cos(a)*r,-drop,sin(a)*r]],.005,4,{caps:false})}})
  k.ghost(()=>k.use('glow',ink.map(v=>v*2.3),()=>k.lathe(0,0,[[0,-drop-r*.55],[r*.5,-drop-r*.46],[r*.85,-drop-r*.25],[r,-drop]],18)))
  if(light)k.lamp(0,-drop-r*.55-.12,0,ink.map(v=>v*power),{size:.16,reach})
}
/** A chandelier with candles or small lamps. */
export function crown(k,r=.5,{arms=8,drop=1,tiers=1,metal='gold',power=2.4,reach=10,ink=[1,.72,.42],candle=true}={}){
  k.use(metal,()=>{k.pipe([[0,0,0],[0,-drop,0]],.012,6);k.lathe(0,0,[[.01,-drop-.2],[.06,-drop-.1],[.03,-drop],[.07,-drop+.1],[.02,-drop+.25]],10)})
  for(let t=0;t<tiers;t++){const q=r*(1-t*.32),y=-drop+t*.38,n=max(4,round(arms*(1-t*.25)));k.use(metal,()=>{k.pipe(Array.from({length:25},(_,i)=>[q*cos(i/24*2*PI),y,q*sin(i/24*2*PI)]),.014,5,{caps:false})});for(let i=0;i<n;i++){const a=i/n*2*PI;k.at({turn:a/rad},()=>{k.use(metal,()=>{k.pipe([[.03,y-.06,0],[q*.5,y-.16,0],[q*.95,y-.1,0],[q,y+.02,0]],.009,5,{round:.1});k.lathe(q,0,[[.01,y+.01],[.035,y+.04],[.03,y+.045]],8)});k.use('paint','#f4ecd6',()=>k.cyl(q,0,.011,y+.04,y+.152,6));candle?k.flame(q,y+.145,0,.085,{ink:ink.map(v=>v*4)}):k.ghost(()=>k.use('glow',ink.map(v=>v*4),()=>k.lathe(q,0,[[0,y+.15],[.012,y+.172],[0,y+.215]],6)))})}}
  k.lamp(0,-drop-.28,0,ink.map(v=>v*power*.5),{size:.3,reach});k.lamp(0,-drop+.55,0,ink.map(v=>v*power*.5),{size:.3,reach})
}
