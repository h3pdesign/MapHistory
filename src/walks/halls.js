// Round arches, columns, painted walls and beams for halls of the Middle Ages and those built after them. k is the kit of kit.js; walls are drawn as in k.wall().
import {frame,on,panels} from './decor.js'
import {sign} from './fittings.js'
const {sin,cos,PI,max,min,abs,round,sqrt}=Math

/** A picture of signs.js in a raised frame, its middle at x 0, y 0. */
export function picture(k,kind,w,h,{rim=.07,metal='gold',ink,...more}={}){if(rim)k.use(metal,ink,()=>frame(k,-w/2-rim,w/2+rim,-h/2-rim,h/2+rim,rim,.05));const i=k.signs.push({text:'',w,h,kind,border:false,...more})-1;k.ghost(()=>k.use('sign:'+i,()=>k.quad([-w/2,-h/2,.012],[w/2,-h/2,.012],[w/2,h/2,.012],[-w/2,h/2,.012],{uv:[0,0,1,1]})))}
/** A picture on a curved sheet. */
export function unrolled(k,kind,w,h,nu,nv,f,more={}){const i=k.signs.push({text:'',w,h,kind,border:false,...more})-1;k.use('sign:'+i,()=>k.sheet(nu,nv,f,{uv:(u,v)=>[u,v]}))}
export function column(k,x,z,y0,y1,r=.14,{shaft='marble',ink='#7a3a3a',cap='gold',capInk,base='marble',n=14,leaves=false}={}){
  const h=leaves?r*2.3:min(.45,r*2.6)
  k.use(base,()=>{k.box(x-r*1.5,x+r*1.5,y0,y0+r*.5,z-r*1.5,z+r*1.5,{skip:'y'});k.lathe(x,z,[[r*1.45,y0+r*.5],[r*1.5,y0+r*.75],[r*1.15,y0+r],[r*1.25,y0+r*1.3],[r,y0+r*1.5]],n)})
  k.use(shaft,ink,()=>k.lathe(x,z,[[r,y0+r*1.5],[r*.93,y1-h]],n))
  if(leaves)return k.use(cap,capInk,()=>k.at({x,y:y1-h,z},()=>corinthian(k,r*.94,h,r>.4?1:.5)))
  k.use(cap,capInk,()=>{k.lathe(x,z,[[r*.95,y1-h],[r*1.15,y1-h+.02],[r*.95,y1-h+.05],[r*1.05,y1-h*.6],[r*1.5,y1-h*.25]],n);k.box(x-r*1.55,x+r*1.55,y1-h*.25,y1,z-r*1.55,z+r*1.55,{skip:'Y'});for(let i=0;i<8;i++){const a=i/8*2*PI;k.pipe([[x+r*cos(a),y1-h+.05,z+r*sin(a)],[x+r*1.2*cos(a),y1-h*.5,z+r*1.2*sin(a)],[x+r*1.55*cos(a),y1-h*.34,z+r*1.55*sin(a)]],t=>r*(.2-.1*t),4)}})
}
/** A Corinthian capital from y0, h high, on a shaft of radius r: two rows of eight leaves, volutes under the corners of a hollowed slab. fine 0 to 1. */
export function corinthian(k,r,h,fine=1){
  const n=fine>.6?16:fine>.3?10:8,top=h*.86,bell=t=>r*(.92+.06*t+.34*max(0,t-.55)**2*4)
  k.lathe(0,0,[[r*.96,0],[r*1.04,h*.02],[r*1.04,h*.05],[bell(0),h*.07],[bell(.5),h*.45],[bell(.8),h*.7],[bell(1),top]],n)
  const leaf=(a,y0,high,wide,out)=>{const ca=cos(a),sa=sin(a);k.sheet(fine>.3?4:2,fine>.6?6:fine>.3?4:3,(u,v)=>{
    const s=(u-.5)*2,lobe=1-.16*abs(sin(v*PI*3.2)),w=wide*(1-.25*v)*lobe*(v>.9?.72:1),bend=max(0,v-.55)/.45,q=bell((y0+high*v)/h*.9)+r*.05*(1-abs(s))+out*bend*bend-abs(s)*r*.03,y=y0+high*(v-.26*bend**3)+(1-abs(s))*.01,b=s*w
    return [q*ca-b*sa,y,-(q*sa+b*ca)]})}
  for(let i=0;i<8;i++){const a=i/8*2*PI;if(fine>.3)leaf(a+PI/8,h*.05,h*.36,r*.36,r*.3);leaf(a,h*.06,h*.62,r*.34,r*.36)}
  const slab=r*1.42,side=r*.13
  for(let i=0;i<4;i++){const a=(i+.5)*PI/2,ca=cos(a),sa=sin(a),R=slab*1.24
    // The volute rolls in beneath the corner.
    for(const s of fine>.6?[-1,1]:fine>.3?[0]:[]){const m=fine>.6?13:8,pts=Array.from({length:m},(_,j)=>{const t=j/(m-1),w=t<.45?0:(t-.45)/.55*2*PI*1.1,c=r*.17*(1-.55*max(0,(t-.45)/.55));return t<.45?[r*1.0+(R-r*1.17)*(t/.45),h*(.45+.38*(t/.45)**.7)]:[R-r*.17+c*sin(w),h*.83-r*.17+c*cos(w)]})
      k.pipe(pts.map(([q,y])=>{const b=s*side*(1-.4*q/R);return [q*ca-b*sa,y,-(q*sa+b*ca)]}),t=>r*(.075-.03*t),5)}}
  // The slab curves in between its corners and carries a flower on each side.
  const m=fine>.6?6:3,ring=[];for(let i=0;i<4;i++){const a=(i+.5)*PI/2,p=[slab*1.24*cos(a),slab*1.24*sin(a)],q=[slab*1.24*cos(a+PI/2),slab*1.24*sin(a+PI/2)];for(let j=0;j<m;j++){const t=j/m,d=1-.2*(1-(2*t-1)**2);ring.push([(p[0]+(q[0]-p[0])*t)*d,(p[1]+(q[1]-p[1])*t)*d])}}
  k.plate(ring,top,h);if(fine>.6)for(let i=0;i<4;i++){const a=i*PI/2;k.ball(slab*.74*cos(a),h*.9,-slab*.74*sin(a),r*.14,7)}
}
/** What is left of a wall above round arches: bays [[x0,x1],...] in the plane z 0, from the springing up to top, deep into the wall. */
export function arches(k,bays,spring,top,deep,{back=false,soffit,soffitInk,rim=0,n=10}={}){
  for(const [a,b] of bays){const r=(b-a)/2,c=(a+b)/2,at=i=>[c-r*cos(i/n*PI),spring+r*sin(i/n*PI)]
    for(let i=0;i<n;i++){const [x0,y0]=at(i),[x1,y1]=at(i+1);k.quad([x0,y0,0],[x1,y1,0],[x1,top,0],[x0,top,0]);if(back)k.quad([x1,y1,-deep],[x0,y0,-deep],[x0,top,-deep],[x1,top,-deep])}
    const under=()=>{for(let i=0;i<n;i++){const [x0,y0]=at(i),[x1,y1]=at(i+1);k.quad([x0,y0,-deep],[x1,y1,-deep],[x1,y1,0],[x0,y0,0])}};soffit?k.use(soffit,soffitInk,under):under()
    if(rim)k.use('gold',()=>k.pipe(Array.from({length:n+1},(_,i)=>{const [x,y]=at(i),q=(r+rim)/r;return [c+(x-c)*q,spring+(y-spring)*q,.005]}),rim*.55,5,{caps:false}))}
}
/** The places of n round arches between x0 and x1 with columns of breadth s between them. */
export const bays=(x0,x1,n,s=.2)=>{const w=(x1-x0-s*(n-1))/n;return Array.from({length:n},(_,i)=>[x0+i*(w+s),x0+i*(w+s)+w])}
const crown=h=>h.n?h.spring+(h.to-h.from-(h.s??.2)*(h.n-1))/h.n/2:h.spring
/**
 * A painted wall from a to b (seen from its left, as in k.wall) with its openings. holes: [{from,to,sill,spring,n,glass}] measured from a; n round arches on
 * columns, or a straight head without n. dado: height of the lower part, wood: panelled. scenes: names of pictures of legends.js that hang in the free fields, each about `field` metres wide.
 */
export function side(k,a,b,y,top,holes=[],{deep=.34,dado=1.5,wood=false,low='scrollred',lowInk,wall='scrollgreen',wallInk,frieze=.5,band='scrollgold',bandInk,scenes=[],field=3.6,soffit=band,cols='#7a3a3a',floor='marble',floorInk='#b9a284',gap=.14,tall=99,woodInk=[1,.92,.85],trim=true}={}){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),h=top-y,list=holes.map(o=>({sill:0,spring:2.15,...o})),clip=(p0,p1)=>list.map(o=>[o.from,o.to,max(y+o.sill,p0),min(y+crown(o),p1)]).filter(o=>o[3]>o[2]+.001)
  if(wood)panels(k,a,b,y,y+dado,{surface:'oak',ink:woodInk,dado:0,field:.62,frieze:0,cornice:0,skirt:.22,openings:clip(y,y+dado).map(([p,q,r,s])=>[p,q,r-y,s-y]),deep})
  else{k.use(low,lowInk,()=>k.wall(a,b,y,y+dado,clip(y,y+dado),{deep,back:false}));on(k,a,b,y,()=>{const segs=free(l,list.filter(o=>o.sill<.3));k.use('marble','#8c5a46',()=>{for(const [p,q] of segs)k.box(p,q,0,.16,0,.03,{skip:'z'})})})}
  k.use(wall,wallInk,()=>k.wall(a,b,y+dado,top-frieze,clip(y+dado,top-frieze),{deep,back:false}));if(frieze)k.use(band,bandInk,()=>k.wall(a,b,top-frieze,top,[],{}))
  on(k,a,b,y,()=>{
    if(wood)k.use('oak',woodInk,()=>{for(const [p,q] of free(l,list.filter(o=>o.sill<dado&&crown(o)>dado))){k.box(p,q,dado-.14,dado-.05,0,.035,{skip:'z'});k.box(p,q,dado-.05,dado,0,.09,{skip:'z'})}})
    if(wood==='gothic')k.use('oak',woodInk,()=>{for(const [p,q] of free(l,list.filter(o=>o.sill<dado))){const n=max(1,round((q-p)/.34)),s=(q-p)/n;for(let i=0;i<=n;i++)if(i&&i<n||i%3===0)k.pipe([[p+s*i,.24,.03],[p+s*i,dado-.34,.03]],i%3?.014:.026,5);for(let i=0;i<n;i++){const c=p+s*(i+.5),t=dado-.2;k.pipe([[c-s/2,t-.24,.03],[c-s*.34,t-.08,.03],[c,t,.03],[c+s*.34,t-.08,.03],[c+s/2,t-.24,.03]],.014,5,{caps:false});k.pipe(Array.from({length:9},(_,j)=>[c+.05*cos(j/4*PI),t-.13+.05*sin(j/4*PI),.03]),.008,4,{caps:false});for(const e of [-1,1])k.pipe([[c,t-.3,.03],[c+e*s*.25,t-.36,.03],[c+e*s*.25,.34,.03]],.007,4,{caps:false})}}})
    const line=(c,t=.03,ink)=>{const segs=free(l,list.filter(o=>o.sill<c&&crown(o)>c));k.use(ink?'oak':'gold',ink,()=>{for(const [p,q] of segs)k.box(p,q,c-t/2,c+t/2,0,t*.8,{skip:'z'})})}
    line(dado+.015,.045);line(h-frieze,.04);line(h-.03,.06)
    for(const o of list){const x0=l-o.to,x1=l-o.from
      if(o.n){const s=o.s??.2,bs=bays(x0,x1,o.n,s),head=crown(o);k.use(soffit,()=>{arches(k,bs,o.spring,head,deep,{rim:trim?.045:0});for(let i=1;i<bs.length;i++)k.box(bs[i-1][1],bs[i][0],o.spring,head,-deep,0,{skip:'Y'})})
        for(let i=1;i<bs.length;i++)column(k,(bs[i-1][1]+bs[i][0])/2,-deep/2,o.sill,o.spring,min(.11,s*.48),{ink:cols})
        if(o.glass)k.use('iron',[.3,.27,.24],()=>{for(const [p,q] of bs){const c=(p+q)/2,z=-deep+.04;k.box(c-.018,c+.018,o.sill,o.spring+(q-p)/2,z-.015,z+.015);for(const w of [.5,1])k.box(p,q,o.sill+(o.spring-o.sill)*w-.018,o.sill+(o.spring-o.sill)*w+.018,z-.015,z+.015)}})
        if(o.glass)k.ghost(()=>k.use('clear',()=>{for(const [p,q] of bs)k.quad([p,o.sill,-deep+.04],[q,o.sill,-deep+.04],[q,o.spring+(q-p)/2,-deep+.04],[p,o.spring+(q-p)/2,-deep+.04])}))}
      else k.use('oak',woodInk,()=>{for(const s of [x0,x1])k.box(s===x0?s-.13:s,s===x0?s:s+.13,0,o.spring+.13,0,.06,{skip:'zy'});k.box(x0,x1,o.spring,o.spring+.13,0,.06,{skip:'zxX'});k.soft(x0-.19,x1+.19,o.spring+.13,o.spring+.19,0,.11,.02)})
      if(o.sill>.3){k.use('marble','#cdbfa6',()=>k.soft(x0-.08,x1+.08,o.sill-.06,o.sill+.005,-deep,.1,.015));if(o.seat)k.at({x:(x0+x1)/2,z:.05},()=>settle(k,x1-x0-.1,o.seat))}else k.use(floor,floorInk,()=>k.quad([x0,.001,0],[x1,.001,0],[x1,.001,-deep],[x0,.001,-deep]))
    }
    if(scenes.length){const room=free(l,list).filter(([p,q])=>q-p>.9).flatMap(([p,q])=>{const n=max(1,round((q-p)/field));return Array.from({length:n},(_,i)=>[p+(q-p)*i/n,p+(q-p)*(i+1)/n])}),y0=dado+.17,y1=min(h-frieze-.13,dado+tall);room.forEach(([p,q],i)=>k.at({x:(p+q)/2,y:(y0+y1)/2},()=>picture(k,'saga',q-p-gap*2,y1-y0,{scene:scenes[i%scenes.length]})))}
  })
}
/** Gothic tracery of carved wood in the plane z 0: lancets below, a great rose above them, from y0 up to y1. */
export function tracery(k,w,y0,y1,{n=6,r=.026}={}){
  const R=min(w*.34,(y1-y0)*.36),cy=y1-R-.06,ring=(x,y,a,q=r,from=0,to=2)=>k.pipe(Array.from({length:17},(_,i)=>{const t=(from+(to-from)*i/16)*PI;return [x+a*cos(t),y+a*sin(t),0]}),q,5,{caps:false}),p=w/n
  for(const s of [-1,1])k.box(s*w/2-.035,s*w/2+.035,y0,y1,-.045,.045);k.box(-w/2,w/2,y1-.05,y1+.03,-.05,.05);k.box(-w/2,w/2,y0-.03,y0+.04,-.05,.05)
  ring(0,cy,R,r*1.3);for(let i=0;i<6;i++){const t=i/6*2*PI+PI/6;ring(R*.64*cos(t),cy+R*.64*sin(t),R*.3);ring(R*.64*cos(t),cy+R*.64*sin(t),R*.14,r*.6)}ring(0,cy,R*.3);ring(0,cy,R*.13,r*.6)
  for(let i=0;i<=n;i++){const x=-w/2+p*i,e=abs(x)<R?cy-sqrt(R*R-x*x):cy+.1;if(i&&i<n)k.pipe([[x,y0,0],[x,e,0]],r,6)}
  for(let i=0;i<n;i++){const x=-w/2+p*(i+.5),e=(abs(x)<R?cy-sqrt(max(0,R*R-x*x)):cy)-.1;k.pipe([[x-p/2,e-p*.9,0],[x-p*.36,e-p*.35,0],[x,e,0],[x+p*.36,e-p*.35,0],[x+p/2,e-p*.9,0]],r*.8,5);ring(x,e-p*.72,p*.17,r*.6)}
  for(const s of [-1,1]){ring(s*(R+(w/2-R)/2),y1-.2,.1,r*.8);ring(s*(R+(w/2-R)/2),cy-R*.5,.07,r*.7)}
}
/** Free stretches of a wall of length l between openings, in the frame of on(). */
function free(l,list){const out=[];let at=0;for(const [p,q] of [...list.map(o=>[l-o.to,l-o.from]),[l,l]].sort((a,b)=>a[0]-b[0])){if(p-at>.02)out.push([at,p]);at=max(at,q)}return out}
/** A padded bench against a wall. */
export function settle(k,w,cover='#8a2a2c'){k.use('walnut',()=>{for(const s of [-1,1])k.soft(s*w/2-s*.07,s*w/2,0,.78,0,.5,.025);k.box(-w/2+.05,w/2-.05,.1,.38,.02,.46);k.box(-w/2+.05,w/2-.05,.38,.95,0,.05)});k.use('cloth',cover,()=>{const n=max(1,round(w/.75));for(let i=0;i<n;i++){const a=-w/2+.08+(w-.16)*i/n,b=a+(w-.16)/n-.015;k.soft(a,b,.37,.48,.06,.47,.04,3);k.soft(a,b,.5,.88,.04,.1,.03)}})}
/** A ceiling of beams over a rectangle, painted between them. along: 'x' if the beams run along x. */
export function beams(k,x0,x1,z0,z1,y,{step=1.1,along='z',wood='oak',ink=[.62,.5,.4],field='lozenge',fieldInk=[.5,.42,.36],high=.24,wide=.2,cross=true}={}){
  k.use(field,fieldInk,()=>k.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]))
  const l=along==='z'?x1-x0:z1-z0,o=along==='z'?x0:z0,n=max(1,round(l/step)),m=max(1,round((along==='z'?z1-z0:x1-x0)/1.3)),box=(a,b,c,d,h)=>along==='z'?k.box(a,b,y-h,y,c,d,{skip:'Y'}):k.box(c,d,y-h,y,a,b,{skip:'Y'}),q0=along==='z'?z0:x0,q1=along==='z'?z1:x1
  k.use(wood,ink,()=>{for(let i=0;i<=n;i++){const c=o+l*i/n,a=i===0?c:c-wide/2,b=i===n?c:c+wide/2;box(a,b,q0,q1,high)}if(cross)for(let i=0;i<=m;i++){const c=q0+(q1-q0)*i/m,w=.06;box(o,o+l,max(q0,c-w),min(q1,c+w),high*.5)}})
  k.use('gold',()=>{for(let i=1;i<n;i++){const c=o+l*i/n;for(const s of [-1,1])along==='z'?k.box(c+s*wide/2-.012,c+s*wide/2+.012,y-high-.012,y-high+.02,z0,z1):k.box(x0,x1,y-high-.012,y-high+.02,c+s*wide/2-.012,c+s*wide/2+.012)}})
}
/** A rail on small columns between [x,y,z] and [x,y,z]. */
export function balustrade(k,p,q,{h=.95,surface='marble',ink,step=.34,r=.055,ends=true}={}){
  const l=Math.hypot(q[0]-p[0],q[2]-p[2]),n=max(2,round(l/step)),tip=q[1]-p[1],turn=-Math.atan2(q[2]-p[2],q[0]-p[0])*180/PI
  const at=s=>[p[0]+(q[0]-p[0])*s,p[1]+tip*s,p[2]+(q[2]-p[2])*s]
  k.use(surface,ink,()=>{for(let i=0;i<n;i++){const [x,y,z]=at((i+.5)/n);k.lathe(x,z,[[r*1.25,y+.12],[r*.7,y+.18],[r,y+.34],[r*.6,y+h-.26],[r*1.2,y+h-.14]],8)}
    for(const [a,b,w] of [[0,.12,.1],[h-.14,h,.11]])k.at({x:p[0],y:p[1],z:p[2],turn},()=>{const c=tip/l,Q=(x,y,z)=>[x,y+x*c,z];k.quad(Q(0,b,w),Q(l,b,w),Q(l,b,-w),Q(0,b,-w));k.quad(Q(0,a,w),Q(l,a,w),Q(l,b,w),Q(0,b,w));k.quad(Q(l,a,-w),Q(0,a,-w),Q(0,b,-w),Q(l,b,-w));k.quad(Q(0,a,-w),Q(l,a,-w),Q(l,a,w),Q(0,a,w))})
    if(ends)for(const [x,y,z] of [p,q])k.soft(x-.14,x+.14,y,y+h+.1,z-.14,z+.14,.02)})
}
/** A standing candelabrum of gilt bronze. */
export function candelabrum(k,h=2.6,arms=8,{light=true,power=1.5}={}){
  k.use('gold',()=>{for(let i=0;i<4;i++){const a=(i+.5)/4*2*PI;k.pipe([[.05*cos(a),.5,.05*sin(a)],[.16*cos(a),.3,.16*sin(a)],[.34*cos(a),.05,.34*sin(a)]],.035,6,{round:.1});k.ball(.34*cos(a),.05,.34*sin(a),.05,6)}k.lathe(0,0,[[.06,.3],[.14,.45],[.07,.6],[.045,.8],[.05,h*.55],[.1,h*.57],[.05,h*.6],[.04,h*.72],[.16,h*.76],[.05,h*.8],[.03,h]],12)
    for(const [q,y,n] of [[.4,h*.82,arms],[.22,h*.94,max(3,arms>>1)]])for(let i=0;i<n;i++){const a=i/n*2*PI;k.pipe([[0,y-.1,0],[q*.6*cos(a),y-.14,q*.6*sin(a)],[q*cos(a),y,q*sin(a)]],.013,5,{round:.08});k.lathe(q*cos(a),q*sin(a),[[.015,y],[.05,y+.035],[.045,y+.04]],7)}})
  const c=[...Array.from({length:arms},(_,i)=>[.4,h*.82,i/arms]),...Array.from({length:max(3,arms>>1)},(_,i)=>[.22,h*.94,i/max(3,arms>>1)]),[0,h,0]]
  k.use('paint','#f4ecd6',()=>{for(const [q,y,a] of c)k.cyl(q*cos(a*2*PI),q*sin(a*2*PI),.013,y+.03,y+.17,6)});k.ghost(()=>k.use('glow',[4,2.9,1.6],()=>{for(const [q,y,a] of c)k.lathe(q*cos(a*2*PI),q*sin(a*2*PI),[[0,y+.17],[.011,y+.19],[0,y+.235]],5)}))
  if(light)k.lamp(0,h+.25,0,[1,.7,.4].map(v=>v*power),{size:.3,reach:7})
}
/** A great hanging crown with rings of candles, gilt, with stones. rings: [[radius,height,candles],...]. */
export function corona(k,rings,drop,{power=6,reach=14,teeth=true}={}){
  const low=min(...rings.map(r=>r[1]));k.use('gold',()=>{k.pipe([[0,drop,0],[0,low,0]],.03,7);k.lathe(0,0,[[0,low-.35],[.1,low-.25],[.05,low-.1],[.12,low+.05],[.03,low+.3]],10)})
  for(const [r,y,n] of rings){k.use('gold',()=>{k.sheet(40,2,(u,v)=>[r*(1+.03*v)*cos(u*2*PI),y+.22*v,-r*(1+.03*v)*sin(u*2*PI)],{both:true});for(const q of [0,.22])k.pipe(Array.from({length:41},(_,i)=>[r*(1+.14*q)*cos(i/40*2*PI),y+q,r*(1+.14*q)*sin(i/40*2*PI)]),.018,5,{caps:false});const m=max(8,round(r*12)),F=(u,v,o=1)=>{const a=u*2*PI;return [r*(1.018+.03*v)*o*cos(a),y+.22*v,-r*(1.018+.03*v)*o*sin(a)]};for(let i=0;i<m;i++){const a=i/m,d=.5/m;k.pipe([F(a-d,0),F(a-d*.6,-.2),F(a,-.34),F(a+d*.6,-.2),F(a+d,0)],.009,4,{caps:false});k.pipe([F(a-d,1),F(a,1.5),F(a+d,1)],.011,4,{caps:false});k.pipe([F(a-d,0),F(a-d,1)],.014,5)}
      k.use('dark',[.05,.035,.02],()=>{for(let i=0;i<m;i++)for(const [p,q,z] of [[0,.66,.2],[0,.34,.2],[-.14,.5,.2],[.14,.5,.2],[0,.5,.14]])k.sheet(6,1,(u,v)=>{const w=u*2*PI,e=z*(1-v)*.5;return F((i+p)/m+e*.04/r*cos(w)*.9,q+e*sin(w),1.006)},{both:true})})
      for(let i=0;i<6;i++){const a=i/6*2*PI;k.pipe([[r*cos(a),y+.2,r*sin(a)],[r*.35*cos(a),y+.2+r*.5,r*.35*sin(a)],[0,y+.25+r*.7,0]],.012,5,{caps:false})}
      for(let i=0;i<n;i++){const a=i/n*2*PI;k.lathe(r*1.06*cos(a),r*1.06*sin(a),[[.02,y+.2],[.05,y+.26],[.045,y+.27]],7);if(teeth)k.pipe([[r*1.03*cos(a),y+.1,r*1.03*sin(a)],[r*1.12*cos(a),y+.06,r*1.12*sin(a)],[r*1.06*cos(a),y+.22,r*1.06*sin(a)]],.012,4)}})
    k.use('paint','#2b55b4',()=>{for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;k.ball(r*1.03*cos(a),y+.11,r*1.03*sin(a),.035,6)}});k.use('paint','#f4ecd6',()=>{for(let i=0;i<n;i++){const a=i/n*2*PI;k.cyl(r*1.06*cos(a),r*1.06*sin(a),.014,y+.26,y+.44,6)}});k.ghost(()=>k.use('glow',[4,2.9,1.6],()=>{for(let i=0;i<n;i++){const a=i/n*2*PI;k.lathe(r*1.06*cos(a),r*1.06*sin(a),[[0,y+.44],[.014,y+.465],[0,y+.52]],5)}}))}
  for(const q of [low-.55,max(...rings.map(r=>r[1]))+.9])k.lamp(0,q,0,[1,.72,.42].map(v=>v*power/2),{size:.5,reach})
}
