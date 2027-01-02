// Things that stand in more than one of the places: wheels, gauges, lamps, chairs, doors. k is the kit of kit.js.
import {rad} from './kit.js'
const {sin,cos,PI}=Math

/** Draws with the local y axis pointing along out: 'x','X','z','Z' (towards lower or upper values) or 'Y'. */
export const facing=(k,x,y,z,out,draw)=>k.at({x,y,z,...out==='Y'?{}:out==='y'?{roll:180}:out==='X'?{tip:-90}:out==='x'?{tip:90}:out==='Z'?{roll:90}:{roll:-90}},draw)
/** A wheel to turn, its axis along y. */
export function wheel(k,r,{spokes=4,ink='#a3281f',surface='worn',thick=r*.09,stem=.1}={}){
  k.use(surface,ink,()=>{
    const ring=Array.from({length:21},(_,i)=>[r*cos(i/20*2*PI),stem,r*sin(i/20*2*PI)]);k.pipe(ring,thick,6,{caps:false})
    for(let i=0;i<spokes;i++){const a=i/spokes*2*PI;k.pipe([[0,stem,0],[r*cos(a),stem,r*sin(a)]],thick*.7,5,{caps:false})}
    k.cyl(0,0,r*.17,stem-.02,stem+.025,10)
  })
  if(stem>0)k.use('iron',()=>k.cyl(0,0,Math.max(.008,r*.08),0,stem,8))
}
/** A round instrument, its face towards y. */
export function gauge(k,r,{rim='brass',needle=40,ticks=10,red=0,deep=.05,ground='#efece0',back=.08}={}){
  // The pipe behind that carries it
  if(back)k.use('iron',()=>k.cyl(0,0,r*.22,-back,.01,7))
  k.use(rim,()=>k.lathe(0,0,[[r*1.02,0],[r*1.06,deep],[r*.94,deep+.006],[r*.9,deep-.006]],18))
  k.use('paint',ground,()=>k.lathe(0,0,[[r*.92,deep-.008],[0,deep-.008]],18))
  k.use('paint','#16181a',()=>{
    for(let i=0;i<=ticks;i++){const a=(225-270*i/ticks)*rad,l=i%5?.1:.17,p=(q,w)=>[cos(a)*q*r-sin(a)*w,deep-.005,-sin(a)*q*r-cos(a)*w];k.quad(p(.86-l,-r*.018),p(.86,-r*.018),p(.86,r*.018),p(.86-l,r*.018),{n:[0,1,0]})}
    const a=(225-needle*2.7)*rad,p=(q,w)=>[cos(a)*q*r-sin(a)*w,deep-.003,-sin(a)*q*r-cos(a)*w];k.quad(p(-.18,-r*.03),p(.74,-r*.012),p(.74,r*.012),p(-.18,r*.03),{n:[0,1,0]});k.cyl(0,0,r*.07,deep-.006,deep,8)
  })
  if(red)k.use('paint','#b3261c',()=>k.lathe(0,0,[[r*.9,deep-.0045],[r*.8,deep-.0045]],8,{from:-45,part:red}))
}
/** A lamp in a cage on a wall or ceiling, shining towards y. */
export function cage(k,{r=.07,ink=[1,.78,.5],power=1,reach=6,light=true,body='#d8d6cb',back=.1}={}){
  k.use('steel',body,()=>{k.cyl(0,0,r*1.25,0,.03,14);k.cyl(0,0,r*.25,-back,0,7)})
  k.ghost(()=>k.use('glow',ink.map(v=>v*3.4),()=>k.lathe(0,0,[[r*.85,.03],[r*.85,.07],[r*.6,.12],[0,.135]],12)))
  k.use('iron',()=>{for(let i=0;i<3;i++){const a=i/3*PI,p=(q,y)=>[cos(a)*q,y,sin(a)*q];k.pipe([p(r,.03),p(r,.085),p(r*.6,.145),p(-r*.6,.145),p(-r,.085),p(-r,.03)],.004,4,{caps:false})}})
  if(light)k.lamp(0,.17,0,ink.map(v=>v*power),{size:.09,reach})
}
/** A plate with rivets or bolts around a hole. */
export function flange(k,r,n=8,{deep=.03}={}){k.cyl(0,0,r,0,deep,18);k.use('iron',()=>{for(let i=0;i<n;i++){const a=i/n*2*PI;k.cyl(cos(a)*r*.84,sin(a)*r*.84,r*.07+.003,deep,deep+.012,6)}})}
/** A bed: frame, mattress, pillow, blanket, in x from 0 to long, in z from 0 to wide, its upper side at y 0. rail: the side with a guard (+1, -1). */
export function berth(k,long,wide,{rail=0,head=1,cover='check',blanket='#5b6066',frame='oak',ink,sheet=true,seed=1}={}){
  k.use(frame,ink,()=>{k.box(0,long,-.17,-.1,0,wide);for(const z of [0,wide-.025])k.box(0,long,-.1,-.035,z,z+.025)})
  k.use(cover,()=>k.soft(.02,long-.02,-.12,0,.03,wide-.03,.045))
  const a=head>0?long-.42:.06
  if(sheet)k.use('linen',()=>k.soft(a,a+.36,-.03,.09,wide*.12,wide*.88,.06,4))
  if(blanket)k.use('cloth',blanket,()=>{const from=head>0?.05:long*.42,to=head>0?long*.58:long-.05;k.sheet(14,8,(u,v)=>[from+(to-from)*u,.018+.012*sin(u*9+seed)*sin(v*7+seed*2)-(v<.1||v>.9?.05:0),wide-.02-(wide-.04)*v])})
  if(rail)k.use('iron',()=>{const z=rail>0?wide:0;k.pipe([[long*.2,-.1,z],[long*.2,.17,z],[long*.8,.17,z],[long*.8,-.1,z]],.011,6,{round:.05})})
}
/** A book case or shelf full of books: in x from 0 to long, standing on y 0, backs towards z. */
export function books(k,long,high,deep,next){
  const inks=['#5d1f1a','#27402f','#1f2f4a','#6c4a22','#3a2a20','#7a6a4a','#2b2b2b'];let x=.01
  while(x<long-.05){const w=.018+next()*.034,h=high*(.68+next()*.28),d=deep*(.7+next()*.25);k.use('leather',inks[next()*inks.length|0],()=>k.box(x,x+w,0,h,-d,0,{skip:'yz'}));if(next()<.5)k.use('gold',()=>k.quad([x+.003,h*.78,.0008],[x+w-.003,h*.78,.0008],[x+w-.003,h*.82,.0008],[x+.003,h*.82,.0008]));x+=w+.002}
}
/** Writing on a plate or wall, in the plane z 0, its middle at 0. style: {ink,ground,font,border}. */
export function sign(k,text,w,h,style={}){
  const i=k.signs.push({text,w,h,...style})-1;k.ghost(()=>k.use('sign:'+i,()=>k.quad([-w/2,-h/2,.002],[w/2,-h/2,.002],[w/2,h/2,.002],[-w/2,h/2,.002],{uv:[0,0,1,1],cut:9})))
}
/** Rungs between two stiles along a path in the plane of x and y. */
export function ladder(k,a,b,wide=.34,{step=.27,r=.014,surface='iron',ink}={}){
  const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),n=Math.floor(l/step)
  k.use(surface,ink,()=>{for(const s of [-1,1])k.pipe([[a[0],a[1],a[2]+s*wide/2],[b[0],b[1],b[2]+s*wide/2]],r*1.35,7);for(let i=1;i<=n;i++){const t=(i-.3)/n,p=a.map((v,c)=>v+d[c]*t);k.pipe([[p[0],p[1],p[2]-wide/2],[p[0],p[1],p[2]+wide/2]],r,6,{caps:false})}})
}
/** Rivets in a row from a to b, heads towards n ('X','x','Z','z','Y','y'). */
export function rivets(k,a,b,n,out,r=.011){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,p=a.map((v,c)=>v+(b[c]-v)*t);facing(k,...p,out,()=>k.lathe(0,0,[[r,0],[r*.75,r*.6],[0,r*.85]],6))}}
