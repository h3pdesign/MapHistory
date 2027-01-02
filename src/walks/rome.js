// The Forum of Rome around the year 320, for a walk from the speakers' platform to the Arch of Titus. The city itself is the model of src/cityView.js, which
// romeCity.js opens; this file adds what one sees only at eye level: paving, people, stalls, and two halls from inside, the Curia and the Basilica of Maxentius.
// The halls lie DEEP below their places in the city. x points east, z south, in metres from the middle of the city model.
import {kit,luck} from './kit.js'
import {on} from './decor.js'
import {arches,column,corinthian} from './halls.js'
import {carved,constantine,passerBy,roman} from './romans.js'
import {BOX,DEEP} from './romeTour.js'

const {sin,cos,PI,max,min,abs,sqrt,hypot,floor}=Math
export const about={id:'rome',eye:1.64,pace:2.3,walk:{cell:.3,box:BOX,low:DEEP-1,high:48,figure:{tall:1.72,step:.49,body:.24}}}
const RED='#6a2a30',GREEN='#3d6350',GOLD='#cf9f55',VEINED='#ddd2cf',WHITE='#eeeae2',GREY='#9a9da0'
const inside=(ring,x,z)=>{let o=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)o=!o}return o}
/** The Curia stands at an angle: its door looks to the southwest, x runs from the door to the back. The basilica lies along x, its great apse in the west. */
export const halls={curia:{x:-175.4,y:DEEP,z:-106,turn:40.1},basilica:{x:78.6,y:DEEP,z:11.2,turn:-28.1}}

/** around comes from romeCity.js: {solid: corners of the city's triangles, land: {x0,z0,step,nx,heights}, forum: outline of the square, road: line of the Sacred Way}. */
export function build(around){
  const k=kit({grid:.6}),next=luck(320),{forum,road,solid,near,houses=Infinity}=around,G=around.land
  const land=(x,z)=>{const u=max(0,min(G.nx-1.001,(x-G.x0)/G.step)),v=max(0,min(G.heights.length/G.nx-1.001,(z-G.z0)/G.step)),i=floor(u),j=floor(v),h=(a,b)=>G.heights[a+b*G.nx],p=u-i,q=v-j;return (h(i,j)*(1-p)+h(i+1,j)*p)*(1-q)+(h(i,j+1)*(1-p)+h(i+1,j+1)*p)*q}
  // The level faces near the ground: paving and steps of the city model, found by squares of 4 metres
  const cells=new Map();for(let i=0;i<solid.length;i+=9){const a=solid,y=max(a[i+1],a[i+4],a[i+7]);if(y-min(a[i+1],a[i+4],a[i+7])>.05||y>34)continue
    for(let u=floor(min(a[i],a[i+3],a[i+6])/4);u<=floor(max(a[i],a[i+3],a[i+6])/4);u++)for(let v=floor(min(a[i+2],a[i+5],a[i+8])/4);v<=floor(max(a[i+2],a[i+5],a[i+8])/4);v++){const key=u*4096+v;cells.has(key)?cells.get(key).push(i):cells.set(key,[i])}}
  const top=(x,z)=>{const base=land(x,z);let best=-1e9;for(const i of cells.get(floor(x/4)*4096+floor(z/4))||[]){const a=solid,y=a[i+1];if(y>base+1.6||y<best)continue;if(inside([[a[i],a[i+2]],[a[i+3],a[i+5]],[a[i+6],a[i+8]]],x,z))best=y}return best}
  curia(k,next);basilica(k,next);street(k,next,{carved:near,land,forum:{ring:forum,y:top(-165,-25)},road,top,wall:walls(solid),houses})
  // Through the doors one passes from the city into the halls.
  const out=(h,x,z,y)=>{const o=halls[h],a=o.turn*PI/180,p=o.x+x*cos(a)+z*sin(a),q=o.z-x*sin(a)+z*cos(a);return [p,y??max(land(p,q),top(p,q)),q]}
  k.link([out('curia',-14.6,0),out('curia',-11.4,0,DEEP)],{inside:true});k.link([[-109,max(land(-109,51.9),top(-109,51.9)),51.9],[-98,15.6,57]],{inside:true});k.link([out('basilica',0,34.2),out('basilica',0,27.6,DEEP)],{inside:true})
  const n=G.nx,m=G.heights.length/n,position=new Float32Array(n*m*3),index=new Uint32Array((n-1)*(m-1)*6)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)position.set([G.x0+i*G.step,G.heights[i+j*n],G.z0+j*G.step],(i+j*n)*3)
  for(let j=0,q=0;j<m-1;j++)for(let i=0;i<n-1;i++){const o=i+j*n;index.set([o,o+n,o+1,o+1,o+n,o+n+1],q);q+=6}
  const done=k.done();done.solid=[{position:solid,index:Uint32Array.from({length:solid.length/3},(_,i)=>i)},{position,index}]
  done.start={at:[-226,18.5,-65],to:[-150,16,-24]};return done
}

/** A wall of coloured marble from a to b: a plinth, slabs in frames and pilasters. Seen from its left, as all walls. */
function marbles(k,a,b,y,top,{rows=[[.9,3.4,VEINED],[3.7,6.2,GOLD]],wide=2.2,frame=GREEN,pillar=RED,holes=[]}={}){
  on(k,a,b,y,l=>{
    const n=max(1,Math.round(l/wide)),w=l/n,free=(x0,x1,y0,y1)=>!holes.some(h=>h[0]<x1-.05&&h[1]>x0+.05&&h[2]<y1-.05&&h[3]>y0+.05)
    k.use('marble',GREY,()=>{let x=0;for(const h of [...holes.filter(h=>h[2]<.1).sort((p,q)=>p[0]-q[0]),[l,l]]){if(h[0]>x)k.box(x,h[0],0,.55,0,.09,{skip:'yz'});x=h[1]}})
    for(const [y0,y1,ink] of rows)for(let i=0;i<n;i++){const x0=i*w+.22,x1=(i+1)*w-.22;if(!free(x0-.2,x1+.2,y0-.15,y1+.15))continue
      k.use('marble',frame,()=>k.quad([x0-.1,y0-.1,.012],[x1+.1,y0-.1,.012],[x1+.1,y1+.1,.012],[x0-.1,y1+.1,.012]));k.use('marble',(i+(y0>2))%2?ink:WHITE,()=>k.quad([x0,y0,.024],[x1,y0,.024],[x1,y1,.024],[x0,y1,.024]))
      const c=(x0+x1)/2,d=(y0+y1)/2,r=min(x1-x0,y1-y0)*.28;if((i+(y0>2))%2)k.use('marble',pillar,()=>k.at({x:c,y:d,z:.026,roll:90},()=>k.lathe(0,0,[[r,0],[0,.002]],20)))}
    const head=rows.at(-1)[1]+.15;k.use('marble',pillar,()=>{for(let i=0;i<=n;i++){const x=min(l-.14,max(.14,i*w));if(free(x-.12,x+.12,.6,head))k.box(x-.13,x+.13,.55,head,0,.07,{skip:'yz'})}})
    k.use('marble',WHITE,()=>{k.box(0,l,head,head+.3,0,.12,{skip:'z'});k.box(0,l,head+.3,head+.5,0,.24,{skip:'z'})})
  })
}
/** A floor of cut marbles: squares in frames, in turn with a disc and with a smaller square, as in the Curia and the great halls of the time. */
function cut(k,x0,x1,z0,z1,s,y=0,{ground=VEINED,band=GOLD}={}){
  const nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s),a=(x1-x0)/nx,b=(z1-z0)/nz,flat=(p,q,r,t,h,ink)=>k.use('marble',ink,()=>k.quad([p,y+h,t],[q,y+h,t],[q,y+h,r],[p,y+h,r],{cut:max(.6,s*.5)}))
  flat(x0,x1,z0,z1,0,band)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+(i+.5)*a,z=z0+(j+.5)*b,w=a*.44,d=b*.44,odd=(i+j)%2;flat(x-w,x+w,z-d,z+d,.003,odd?ground:WHITE)
    const r=min(w,d)*.72;if(odd)k.use('marble',(i*3+j)%4<2?RED:GREEN,()=>k.lathe(x,z,[[r,y+.006],[0,y+.0065]],22));else{flat(x-r,x+r,z-r,z+r,.006,(i+j*2)%4<2?GREEN:RED);flat(x-r*.55,x+r*.55,z-r*.55,z+r*.55,.009,band)}}
}
function victory(k){
  k.use('marble',RED,()=>{k.box(-.9,.9,0,.25,-.9,.9);k.box(-.72,.72,.25,1.9,-.72,.72);k.box(-.86,.86,1.9,2.1,-.86,.86)});k.use('gold',()=>{k.ball(0,2.62,0,.52,24)})
  k.at({y:3.1,size:1.25},()=>{carved(k,'#f0c565','gold',{dress:'stola',arm:'speak',seed:3,fine:1.4})
    k.use('gold',()=>{for(const s of [-1,1])for(let f=0;f<11;f++){const t=f/10,a=(.35+1.15*t)*1.05,l=.55+.75*sin((1-t)*1.9);k.sheet(2,6,(u,v)=>{const q=l*v,w=(u-.5)*.16*(1-.6*v*v);return [-.17-.1*v-.02*f*.3-.25*v*v,1.28-.03*f+q*cos(a)+w*sin(a),s*(.06+.02*f+q*sin(a)-w*cos(a))]},{both:true})}
      k.at({x:.42,y:1.52,z:.33,tip:70},()=>k.pipe(Array.from({length:25},(_,i)=>[.16*cos(i/24*2*PI),0,.16*sin(i/24*2*PI)]),t=>.022+.008*sin(t*80),7))})})
}
const pane=(k,w,h,nx,ny,ink=[2.1,2.3,2.5])=>{k.ghost(()=>k.use('glow',ink,()=>k.quad([-w/2,0,-.12],[w/2,0,-.12],[w/2,h,-.12],[-w/2,h,-.12])));k.use('oak',()=>{for(let i=0;i<=nx;i++)k.box(-w/2+w*i/nx-.03,-w/2+w*i/nx+.03,0,h,-.1,-.02);for(let j=0;j<=ny;j++)k.box(-w/2,w/2,h*j/ny-.03,h*j/ny+.03,-.1,-.02)})}

// ---- The Curia: 25 by 18 metres and 21 high, rebuilt under Diocletian after the fire of 283
function curia(k,next){
  k.zone('curia',{ambient:[.36,.35,.33],sees:[],cube:.16,bounce:.8,shine:.45})
  k.at(halls.curia,()=>{
    const L=12.7,W=8.9,H=21
    cut(k,-L,L-2.6,-2.9,2.9,1.45)
    // Three low steps on each side, on which the senators sat on their own chairs and benches
    for(const s of [-1,1])k.use('marble',WHITE,()=>{for(const [i,[a,b]] of [[2.9,4.5],[4.5,6.1],[6.1,W]].entries())s>0?k.box(-L+1.9,L-2.6,0,.3*(i+1),a,b,{skip:'yZ'}):k.box(-L+1.9,L-2.6,0,.3*(i+1),-b,-a,{skip:'yz'});k.box(-L,-L+1.9,-.02,.01,s*2.9,s*W)})
    // The platform of the consuls
    k.use('marble',WHITE,()=>{k.box(L-2.6,L,0,.6,-W,W,{skip:'yXZz'});for(const z of [-3.1,3.1])k.box(L-3,L-2.6,0,.3,z-.8,z+.8,{skip:'yX'})})
    const wall=(a,b,holes,o)=>{k.use('plaster','#e9dfcb',()=>k.wall(a,b,0,H,holes,{deep:.5,back:false}));marbles(k,a,b,0,H,{holes,...o})
      // Above the marble, painted fields in frames of stucco
      on(k,a,b,7.6,l=>{const n=Math.round(l/3.6),w=l/n;for(let i=0;i<n;i++){const x0=i*w+.3,x1=(i+1)*w-.3;k.use('plaster',i%2?'#a8492f':'#c9a04c',()=>k.quad([x0,0,.01],[x1,0,.01],[x1,3.6,.01],[x0,3.6,.01]));k.use('plaster','#f1e7d2',()=>{for(const [p,q,r,t] of [[x0,x1,-.06,.06],[x0,x1,3.54,3.66],[x0-.06,x0+.06,0,3.6],[x1-.06,x1+.06,0,3.6],[x0+.3,x1-.3,.3,.36],[x0+.3,x1-.3,3.24,3.3],[x0+.3,x0+.36,.3,3.3],[x1-.36,x1-.3,.3,3.3]])k.box(p,q,r,t,0,.05,{skip:'z'})})}k.use('marble',WHITE,()=>{k.box(0,l,4,4.25,0,.2,{skip:'z'});k.box(0,l,10.4,10.7,0,.25,{skip:'z'})})})}
    const niches=[4.1,11.2,18.3].map(x=>[x,x+3,1.5,5.9])
    wall([-L,W],[L,W],[...niches,[11,14.4,12.5,17]]);wall([L,-W],[-L,-W],[...niches.map(([a,b,c,d])=>[2*L-b,2*L-a,c,d]),[11,14.4,12.5,17]])
    wall([L,W],[L,-W],[[2.2,3.9,.6,3.7],[2*W-3.9,2*W-2.2,.6,3.7]]);wall([-L,-W],[-L,W],[[W-2,W+2,0,6.2],[1.9,5.3,12,16.6],[W-1.7,W+1.7,12,16.6],[2*W-5.3,2*W-1.9,12,16.6]])
    // Statues in the niches, between small columns of porphyry
    for(const s of [-1,1])niches.forEach(([a],i)=>{const x=(s>0?-L+a+1.5:-(-L+a+1.5));k.at({x,z:s*W,y:1.5,turn:s>0?180:0},()=>{
      k.use('marble',[GREEN,RED,GREEN][i],()=>k.sheet(12,5,(u,v)=>{const q=(u-.5)*PI;return [1.5*sin(q),4.4*v,-.5*sqrt(max(0,cos(q)))]}));k.use('marble',WHITE,()=>{k.quad([-1.5,0,0],[1.5,0,0],[1.5,0,-.5],[-1.5,0,-.5]);k.box(-.45,.45,0,.35,-.35,.5)})
      for(const q of [-1,1])column(k,q*1.5,.28,-.15,4.1,.16,{ink:RED,cap:'marble',capInk:WHITE,leaves:true});k.use('marble',WHITE,()=>{k.box(-1.85,1.85,4.1,4.5,-.05,.55);k.plate([[-1.95,4.5],[1.95,4.5],[0,5.35]],-.05,.6,'z')})
      k.at({y:.35,z:.05,turn:-90,size:1.45},()=>carved(k,'#dcd8ce','marble',{seed:i*3+s,dress:i===1?'stola':'toga',arm:i===0?'speak':undefined,veil:i===1?'#dcd8ce':undefined}))})})
    const window=(x,z,turn,w,y,h)=>{k.at({x,y,z,turn},()=>pane(k,w,h,4,5));k.at({x,z,turn},()=>k.lamp(0,y+h/2,2.2,[7,7.4,8],{size:1.2,reach:24}))}
    for(const z of [-5.3,0,5.3])window(-L,z,90,3.4,12,4.6);for(const s of [-1,1])window(0,s*W,s>0?180:0,3.4,12.5,4.5)
    k.lamp(-L+1.4,3.6,0,[5,5,4.8],{size:.9,reach:17})
    // The bronze doors stand open to the square
    k.at({x:-L,turn:90},()=>{k.ghost(()=>k.use('glow',[1.9,1.85,1.7],()=>k.quad([-2,0,-.49],[2,0,-.49],[2,6.2,-.49],[-2,6.2,-.49])));k.use('marble',WHITE,()=>{for(const s of [-1,1])k.box(s*2,s*2.45,0,6.6,0,.16);k.box(-2.7,2.7,6.2,6.75,0,.22)})
      for(const s of [-1,1])k.at({x:s*2,z:.1,turn:s*-78+(s>0?0:180)},()=>{k.use('copper','#8f6a3c',()=>k.box(0,1.95,.05,6.1,-.07,.07));k.use('gold','#b98d4a',()=>{for(const [a,b] of [[.25,1.9],[2.15,3.8],[4.05,5.85]])for(const z of [.075,-.095])k.box(.25,1.7,a,b,z,z+.02);for(let y=.15;y<6;y+=.37)for(const x of [.12,1.84])for(const z of [.08,-.08])k.ball(x,y,z,.035,6)})})})
    for(const s of [-1,1])k.at({x:L,z:s*(W-3.05),y:.6,turn:-90},()=>{k.use('oak',[.5,.36,.26],()=>k.box(-.85,.85,0,3.1,-.4,-.3));k.use('marble',WHITE,()=>k.box(-1.1,1.1,3.1,3.45,0,.2))})
    // Ceiling: gilded coffers between beams
    k.use('coffers','#ffffff',()=>k.quad([-L,H,-W],[L,H,-W],[L,H,W],[-L,H,W],{cut:1}));k.use('gold','#c9a050',()=>{for(let x=-L;x<=L+.1;x+=L/3)k.box(x-.22,x+.22,H-.45,H,-W,W);for(const z of [-W,-W/3,W/3,W])k.box(-L,L,H-.45,H,z-.22,z+.22)})
    k.at({x:L-1.2,y:.6,z:0,turn:180,size:1.12},()=>victory(k))
    // The altar on which the senators burned incense before the sessions
    k.at({x:L-4.6},()=>{k.use('marble',WHITE,()=>{k.box(-.5,.5,0,.16,-.6,.6);k.box(-.38,.38,.16,1.0,-.48,.48);k.box(-.48,.48,1,1.14,-.58,.58);for(const s of [-1,1])k.at({z:s*.5,y:1.17,turn:0},()=>k.pipe([[-.45,0,0],[.45,0,0]],.075,10))});k.use('copper','#a07a44',()=>k.lathe(0,0,[[.1,1.14],[.05,1.2],[.24,1.33],[.22,1.33],[.0,1.25]],16));k.ghost(()=>k.use('glow',[3,1.1,.2],()=>{for(let i=0;i<7;i++)k.ball(.1*cos(i*2.4),1.35+.02*(i%3),.1*sin(i*2.4),.045,6)}));k.fire(0,1.35,0,.13,.4,{n:6});k.lamp(0,1.75,0,[1.3,.7,.3],{size:.2,reach:6})})
    // Chairs of the consuls, benches, and a session
    const seat=(ink='#e8dcc0')=>{k.use('paint','#efe6d2',()=>{for(const z of [-.2,.2])for(const s of [-1,1])k.pipe([[s*.2,0,z],[0,.22,z],[-s*.2,.42,z]],.022,6,{round:.1})});k.use('leather',ink,()=>k.soft(-.24,.24,.41,.47,-.25,.25,.025))}
    for(const z of [-2.5,2.5])k.at({x:L-1.4,y:.6,z,turn:180},()=>{seat('#7a2230');roman(k,{sit:true,seed:z,beard:z>0,hair:'#5c4c3e'})})
    const skin=['#c08d6c','#a97350','#cf9f7f'],hair=['#3b2718','#8d877c','#b4aea3','#241812']
    for(const s of [-1,1])for(let r=0;r<3;r++){const z=[3.9,5.5,7.3][r],y=.3*(r+1)
      for(let x=-L+2.9;x<L-3.3;x+=1.02){if(next()<.5)continue;k.at({x,y,z:s*z,turn:s>0?90:-90},()=>{k.use('oak',[.55,.4,.3],()=>{k.soft(-.19,.19,.4,.45,-.4,.4,.02);for(const q of [-.33,.33])k.box(-.15,.15,0,.4,q-.02,q+.02)});roman(k,{sit:true,fine:.7,skin:skin[next()*3|0],hair:hair[next()*4|0],beard:next()<.4,bald:next()<.15,seed:next()*9,arm:next()<.1?'speak':undefined,tall:.95+next()*.08})})}}
    k.at({x:3.4,z:.9,turn:-150},()=>roman(k,{arm:'speak',seed:5,hair:'#8d877c'}));k.at({x:-L+2.6,z:-2,turn:70},()=>roman(k,{dress:'tunic',ink:'#cfc2a5',seed:2}))
  })
}

// ---- The Basilica of Maxentius: a nave of 80 by 25 metres, 35 high, and three vaults of 20.5 metres on each side, 24.5 high
function basilica(k,next){
  k.zone('basilica',{ambient:[.4,.39,.375],sees:[],cube:.3,bounce:.85,shine:.3})
  k.at(halls.basilica,()=>k.fine(1.5,()=>{
    const L=40,N=12.5,A=29.5,R=10.25,S=14.25,C=22.4,bayW=26.5,mids=[-bayW,0,bayW],half=L/3
    const cross=(x,z)=>{const q=((x+L)%(2*half))-half;return C+12.5*max(sqrt(max(0,1-(z/N)**2)),sqrt(max(0,1-(q/half)**2)))}
    cut(k,-L,L,-N+1.9,N-1.9,2.9)
    k.use('marble',VEINED,()=>{for(const s of [-1,1]){k.quad([-L,0,s>0?N:-N+1.9],[L,0,s>0?N:-N+1.9],[L,0,s>0?N-1.9:-N],[-L,0,s>0?N-1.9:-N])}})
    for(const s of [-1,1])for(const m of mids)cut(k,m-R,m+R,s>0?N:-A,s>0?A:-N,3.4)
    // The great cross vault of the nave
    k.use('coffers','#f2e4c6',()=>k.sheet(90,22,(u,v)=>{const x=-L+2*L*u,z=-N+2*N*v;return [x,cross(x,z),z]},{uv:(u,v)=>[2*L*u,34*(Math.asin(max(-1,min(1,v*2-1)))/PI+.5)]}))
    for(const s of [-1,1]){
      // Piers and the walls above the arches, drawn for the south side and mirrored
      k.at({flip:s<0},()=>{
        const ends=[[-L,-bayW-R],[-bayW+R,-R],[R,bayW-R],[bayW+R,L]]
        for(const [a,b] of ends){
          k.use('brick','#d9c8ae',()=>{});marbles(k,[a,N],[b,N],0,C,{wide:2.6,rows:[[.9,4.6,VEINED],[5,8.7,GOLD],[9.1,12.8,VEINED]]});k.use('marble','#e6ddcb',()=>k.wall([a,N],[b,N],0,C))
          for(const [x,w] of [[a,-1],[b,1]])if(abs(x)<L){const [p,q]=w<0?[[x,A],[x,N]]:[[x,N],[x,A]],open=abs(a)<L&&abs(b)<L?[w<0?[6.4,10.6,0,8.2]:[6.4,10.6,0,8.2]]:[];k.use('marble','#dccfb8',()=>k.wall(p,q,0,S,open.map(o=>w<0?[17-o[1],17-o[0],o[2],o[3]]:o)));marbles(k,p,q,0,S,{wide:2.8,holes:open.map(o=>w<0?[17-o[1],17-o[0],o[2],o[3]]:o),rows:[[.9,4.6,VEINED],[5,8.7,GOLD],[9.1,12.8,VEINED]]})}
          if(abs(a)<L&&abs(b)<L){k.use('plaster','#d8c8ab',()=>{const z0=w=>w<0?N+6.4:N+10.6;k.quad([b,8.2,N+6.4],[b,8.2,N+10.6],[a,8.2,N+10.6],[a,8.2,N+6.4]);k.quad([a,0,N+6.4],[b,0,N+6.4],[b,8.2,N+6.4],[a,8.2,N+6.4]);k.quad([b,0,N+10.6],[a,0,N+10.6],[a,8.2,N+10.6],[b,8.2,N+10.6])});k.use('marble',WHITE,()=>k.quad([a,0,N+10.6],[b,0,N+10.6],[b,0,N+6.4],[a,0,N+6.4]))}
        }
        k.use('marble','#e6ddcb',()=>on(k,[-L,N],[L,N],0,()=>arches(k,mids.map(m=>[L-m-R,L-m+R]).reverse(),S,C+12.4*0+2.2,.6,{n:22})))
        k.use('marble','#e6ddcb',()=>on(k,[-L,N],[L,N],0,()=>{for(const [a,b] of ends)k.quad([L-b,S,0],[L-a,S,0],[L-a,C+2.2,0],[L-b,C+2.2,0])}))
        for(const m of mids){
          k.use('coffers','#ead9b8',()=>k.sheet(24,10,(u,v)=>{const a=PI*u;return [m+R*cos(a),S+R*sin(a),A-(A-N)*v]},{uv:(u,v)=>[32*u,17*v]}))
          // Lunette of the nave with its large window
          const curve=u=>{const q=(u-.5)*2;return [m+half*q*.999,C+12.5*sqrt(max(0,1-q*q))]}
          k.use('plaster','#e8dcc4',()=>k.sheet(24,5,(u,v)=>{const [x,y]=curve(1-u);return [x,C+2.1+max(0,y-C-2.1)*v,N]}))
          k.ghost(()=>k.use('glow',[2.5,2.7,2.95],()=>k.sheet(24,3,(u,v)=>{const q=(.5-u)*2;return [m+9.2*q,C+2.7+max(0,8.1*sqrt(max(0,1-q*q*.98)))*v,N-.05]})))
          k.use('marble',WHITE,()=>{for(const q of [-3.3,3.3])k.box(m+q-.45,m+q+.45,C+2.6,C+10.1,N-.5,N-.02);for(const q of [-7.9,-6.3,-4.9,-1.6,0,1.6,4.9,6.3,7.9])k.box(m+q-.06,m+q+.06,C+2.7,C+2.6+8*sqrt(max(.05,1-(q/9.2)**2)),N-.2,N-.08);for(const y of [1,3.4,5.8])k.box(m-9*sqrt(max(0,1-(y/8.3)**2)),m+9*sqrt(max(0,1-(y/8.3)**2)),C+2.7+y-.06,C+2.7+y+.06,N-.2,N-.08)})
          k.lamp(m,C+6,N-4,[34,36,39],{size:3,reach:46})
          // The back wall of the aisle with two rows of three windows, in the middle the porch to the Sacred Way or the apse of Constantine
          const mid=m===0,open=mid?[R-2.4,R+2.4,0,7.4]:[R-1,R+1,0,.01],apse=mid&&s<0
          const win=[-6,0,6].flatMap(q=>[[R+q-1.7,R+q+1.7,8.6,12.6],[R+q-1.7,R+q+1.7,mid?1e3:2.6,mid?1e3:6.8]]).filter(w=>w[2]<99)
          if(apse){k.use('plaster','#e6d6b8',()=>{on(k,[m-R,A],[m+R,A],0,()=>{arches(k,[[R-6.5,R+6.5]],8,S+R,.5,{n:16});k.quad([0,0,0],[R-6.5,0,0],[R-6.5,S+R,0],[0,S+R,0]);k.quad([R+6.5,0,0],[2*R,0,0],[2*R,S+R,0],[R+6.5,S+R,0])})})
            k.use('coffers','#ead9b8',()=>k.sheet(20,10,(u,v)=>{const a=PI*u,e=PI/2*v;return [m-6.5*cos(a)*cos(e)*-1,8+6.5*sin(e),A+6.5*sin(a)*cos(e)]},{uv:(u,v)=>[20*u,10*v]}))
            k.use('marble','#dccbb0',()=>k.sheet(20,6,(u,v)=>{const a=PI*u;return [m+6.5*cos(a),8*v,A+6.5*sin(a)]}));k.use('marble',WHITE,()=>{k.plate(Array.from({length:17},(_,i)=>{const a=-PI*i/16;return [m+6.5*cos(a),A*-1+6.5*sin(a)]}).reverse(),0,.45)})
            for(let i=0;i<5;i++){const a=PI*(i+.5)/5;k.at({x:m+6.2*cos(a),z:A+6.2*sin(a),turn:-a/PI*180},()=>{k.use('marble',[RED,GREEN][i%2],()=>k.box(-.25,.1,1.6,5.4,-1.1,1.1,{skip:'X'}));if(i!==2)k.at({x:-.75,y:1.1,turn:180,size:1.25},()=>carved(k,'#dcd8ce','marble',{seed:i*2,dress:i%2?'toga':'stola'}))})}
            k.at({x:m,z:A+4.2,turn:90},()=>{k.use('marble',RED,()=>{k.box(-1,1,.45,2.2,-1,1);k.box(-1.15,1.15,2.2,2.45,-1.15,1.15)});k.at({y:2.45,size:2.1},()=>carved(k,'#dcd8ce','marble',{seed:4,arm:'speak',fine:1.5}))});k.lamp(m,9,A-1,[9,9,8.6],{size:1.4,reach:20})
          }else{
            k.use('marble','#e6ddcb',()=>{on(k,[m-R,A],[m+R,A],0,()=>arches(k,[[0,2*R]],S,S+R+.3,0,{n:2}));k.wall([m-R,A],[m+R,A],0,S+R,[...win,open],{deep:.8,back:false})})
            for(const [a,b,c,d] of win)k.at({x:m+R-(a+b)/2*1,z:A,y:c,turn:180},()=>pane(k,b-a,d-c,3,4,[2.3,2.5,2.7]))
            if(mid){k.at({x:m,z:A,turn:180},()=>{k.ghost(()=>k.use('glow',[1.9,1.85,1.7],()=>k.quad([-2.4,0,-.75],[2.4,0,-.75],[2.4,7.4,-.75],[-2.4,7.4,-.75])));k.use('marble',RED,()=>{for(const q of [-1,1])k.box(q*2.4,q*2.95,0,7.9,0,.25);k.box(-3.3,3.3,7.4,8.1,0,.4)})});k.lamp(m,3.5,A-1.4,[6,5.8,5.4],{size:1,reach:14})}
            k.lamp(m,10,A-2.6,[13,13.6,14.5],{size:2,reach:26});marbles(k,[m-R,A],[m+R,A],0,S,{wide:2.05,holes:[...win,open],rows:[[.9,2.4,GOLD],[7.1,8.3,VEINED]]})
          }
        }
        // Columns of Proconnesian marble, 14.5 metres from one stone, with their piece of cornice
        for(const x of [-L+1.55,-half,half,L-1.55]){column(k,x,N-1.35,0,15.9,.88,{ink:'#d9dcdf',cap:'marble',capInk:WHITE,base:'marble',n:26,leaves:true});k.use('marble',WHITE,()=>{k.box(x-1.35,x+1.35,15.9,17.2,N-2.6,N);k.box(x-1.5,x+1.5,17.2,18.1,N-2.8,N);k.box(x-1.95,x+1.95,18.1,18.9,N-3.2,N)});k.use('plaster','#e8dcc4',()=>k.box(x-1.2,x+1.2,18.9,C+1.5,N-1.3,N))}
      })
      k.use('marble',WHITE,()=>{k.at({flip:s<0},()=>{k.mould([[0,0],[.25,.1],[.3,.4],[.7,.6],[.75,.9],[0,.95]],[[-L,N],[L,N]],C-.2)})})
    }
    // The ends of the nave: the apse in the west, doors in the east
    const lunette=(x,dir)=>{k.use('plaster','#e8dcc4',()=>k.sheet(24,4,(u,v)=>{const q=(u-.5)*2*(dir>0?1:-1);return [x,C+12.5*sqrt(max(0,1-q*q))*v,N*q]},{both:true}))}
    lunette(-L,1);lunette(L,-1)
    k.use('marble','#e6ddcb',()=>{on(k,[-L,-N],[-L,N],0,()=>{arches(k,[[N-10,N+10]],11.5,C,.8,{n:24});k.quad([0,0,0],[N-10,0,0],[N-10,C,0],[0,C,0]);k.quad([N+10,0,0],[2*N,0,0],[2*N,C,0],[N+10,C,0]);k.quad([N-10,0,0],[N-10,0,-.9],[N-10,11.5,-.9],[N-10,11.5,0]);k.quad([N+10,0,-.9],[N+10,0,0],[N+10,11.5,0],[N+10,11.5,-.9])})
      k.wall([L,N],[L,-N],0,C,[[3.2,6.8,0,6.4],[N-2.3,N+2.3,0,8],[2*N-6.8,2*N-3.2,0,6.4],[3.4,6.6,10.5,17],[N-2,N+2,10.5,17.5],[2*N-6.6,2*N-3.4,10.5,17]],{deep:1,back:false})})
    for(const [z,w,h] of [[-7.5,3.6,6.4],[0,4.6,8],[7.5,3.6,6.4]]){k.at({x:L,z,turn:-90},()=>{k.ghost(()=>k.use('glow',[1.8,1.75,1.65],()=>k.quad([-w/2,0,-.95],[w/2,0,-.95],[w/2,h,-.95],[-w/2,h,-.95])));k.use('marble',WHITE,()=>{for(const q of [-1,1])k.box(q*w/2,q*(w/2+.5),0,h+.5,0,.25);k.box(-w/2-.8,w/2+.8,h,h+.8,0,.4)})});k.at({x:L,y:10.5,z,turn:-90},()=>pane(k,z?3.2:4,z?6.5:7,4,5,[2.4,2.6,2.8]))}
    k.lamp(L-3,13,0,[18,19,20],{size:2,reach:34});k.lamp(-L+2.5,15,0,[15,15.5,16],{size:2,reach:26})
    k.at({x:-L-.8},()=>{
      k.use('coffers','#ead9b8',()=>k.sheet(28,12,(u,v)=>{const a=PI*(u-.5),e=PI/2*v;return [-9.9*cos(a)*cos(e),11.5+10*sin(e),10*sin(a)*cos(e)*-1]},{uv:(u,v)=>[31*u,15*v]}))
      k.use('marble','#dccbb0',()=>k.sheet(28,7,(u,v)=>{const a=PI*(u-.5);return [-9.9*cos(a),11.5*v,-10*sin(a)]}))
      const floorRing=Array.from({length:21},(_,i)=>{const a=PI*(i/20-.5);return [-9.9*cos(a),10*sin(a)]});k.use('marble',VEINED,()=>{k.plate([...floorRing].reverse(),-.3,.02);k.box(0,.8,-.3,.02,-10,10,{skip:'y'})})
      for(let i=0;i<8;i++){const a=PI*((i+.5)/8-.5);for(const y of [1.4,6])k.at({x:-9.7*cos(a),y,z:9.8*sin(a),turn:a/PI*180},()=>{k.use('marble',(i+(y>3))%2?RED:GREEN,()=>k.box(-.1,.08,0,3.6,-1.05,1.05,{skip:'x'}));k.use('marble',WHITE,()=>{for(const q of [-1,1])k.box(-.1,.2,0,3.7,q*1.05-.12,q*1.05+.12);k.box(-.1,.35,3.7,4.05,-1.3,1.3)})})}
      // The colossus: a seated emperor about 12 metres high with his base, flesh of marble, dress of gilded bronze
      k.at({x:-5.4},()=>{k.use('marble',WHITE,()=>{k.box(-3.6,4.3,0,.5,-4,4);k.box(-3.3,4,.5,2.2,-3.7,3.7);k.box(-3.6,4.3,2.2,2.6,-4,4)});k.use('marble',RED,()=>{for(const q of [-1,1])k.box(-3,3.7,.75,1.95,q*3.7-.03,q*3.7+.03);k.box(3.98,4.05,.75,1.95,-3.3,3.3)})
        k.at({y:2.6,x:-1.1,size:7.3},()=>{k.use('marble','#e9ded0',()=>{k.soft(-.33,.25,0,.46,-.36,.36,.02);k.box(-.36,-.26,0,1.18,-.36,.36)});k.use('gold',()=>{for(const z of [-.36,.36]){k.ball(-.31,1.22,z,.05,12);k.soft(-.3,.25,.66,.72,z-.04,z+.04,.02);k.box(.17,.23,.46,.66,z-.03,z+.03)}})
          const real=k.use;k.use=(s,i,d)=>{const draw=typeof i==='function'?i:d;const [a,b]=s==='skin'?['plaster',i==='#1b1512'?'#5a5048':undefined]:['gold','#e0b25c'];return draw?real(a,b??'#efe8dc',draw):real(a,b)};const inks=k.hex;k.hex=()=>inks('#efe8dc')
          const gild=inks('#e0b25c');k.hex=v=>v==='#skin'?inks('#efe8dc'):v==='#hair'?inks('#cfc4b2'):gild
          roman(k,{sit:true,fine:2.4,skin:'#skin',arm:'speak',seed:1.3,face:y=>real('plaster','#efe8dc',()=>constantine(k,y))});k.use=real;k.hex=inks
          k.use('gold',()=>{k.pipe([[.37,-.0,.33],[.37,1.52,.33]],.013,10);k.ball(.37,1.55,.33,.035,12)})})})
    })
    // People, small beside all this
    for(const [x,z,t] of [[-22,2,10],[-21,3.2,200],[-31,-5,170],[-30,5,190],[-4,-3,60],[3,8,300],[4.2,7.6,160],[15,-1,20],[24,18,90],[25.2,17,220],[-26,20,270],[0,-20,90],[1.4,-21,110],[31,3,170],[-8,6,250]])k.at({x,z,turn:t},()=>passerBy(k,next))
  }))
}

/** Two leaves of bronze in panels, closed: w from the middle to the side. They stand before the plane z 0. */
function bronzeDoor(k,w,h,rows=3){
  for(const s of [-1,1])k.at({x:s*w/2},()=>{const b=w/2
    k.use('gold','#5d5236',()=>k.box(-b+.01,b-.01,0,h,0,.06,{skip:'zy'}))
    k.use('gold','#857448',()=>{const e=b*.2,t=(h-.2-e)/rows;for(let i=0;i<rows;i++){const y0=.1+e*.6+i*t,y1=y0+t-e;for(const [p,q,g,j] of [[-b+e,b-e,y0,y0+.07],[-b+e,b-e,y1-.07,y1],[-b+e,-b+e+.07,y0,y1],[b-e-.07,b-e,y0,y1]])k.box(p,q,g,j,.06,.1,{skip:'z'});k.box(-b+e*1.7,b-e*1.7,y0+e*.7,y1-e*.7,.06,.085,{skip:'z'})}
      for(let i=0;i<=rows;i++)for(let j=0;j<5;j++)k.ball(-b*.84+j*b*.42,.1+e*.1+i*t,.06,.04,6);for(let i=0;i<=rows*3;i++)for(const p of [-.9,.9])k.ball(p*b,.2+i*(h-.4)/(rows*3),.06,.032,6)
      k.at({x:-s*b*.62,y:min(1.35,h*.35),z:.12,tip:90,turn:90},()=>{});k.pipe(Array.from({length:13},(_,i)=>[-s*b*.55+.13*sin(i/12*2*PI),min(1.35,h*.35)-.13*cos(i/12*2*PI),.13]),.018,5,{caps:false})})})
}
// ---- What the city model leaves to us near the way: statues, capitals, reliefs, doors and the front of the Curia
function carvings(k,near,road){
  const way=(x,z)=>min(...road.map(([a,b])=>hypot(a-x,b-z)))
  const text=c=>'#'+c.map(v=>Math.round(max(0,min(1,v))*255).toString(16).padStart(2,'0')).join('')
  near.statue.forEach((o,i)=>{const q=abs(Math.round(o.x*7+o.z*13)),house=o.x>-100&&o.x<-25&&o.z>45&&o.made!=='gold',d=way(o.x,o.z)
    const dress=house?'stola':['toga','toga','tunic','stola'][q%4]
    k.at({x:o.x,y:o.y,z:o.z,turn:Math.atan2(-cos(o.turn),sin(o.turn))*180/PI,size:o.h/1.74},()=>carved(k,o.made?o.made==='gold'?'#f0c565':'#9c8a5e':text(o.ink),o.made?'gold':'marble',{dress,veil:house?text(o.ink):undefined,beard:!house&&q%3===0,arm:house?q%2?'speak':undefined:[undefined,'speak','torch'][q%3===2&&dress!=='tunic'?0:q%3],seed:q%9,fine:d>70?.28:o.h<1.9?.36:d>50?.45:house?.8:.6}))
  })
  for(const o of near.capital)k.at({x:o.x,y:o.y,z:o.z,turn:o.turn===undefined?hypot(o.x-halls.curia.x,o.z-halls.curia.z)<30?halls.curia.turn:-24.4:o.turn*180/PI},()=>{const draw=()=>corinthian(k,o.r*.9,o.h,o.r>.4&&way(o.x,o.z)<30?1:o.r<.3||way(o.x,o.z)>50?.2:.5);o.made?k.use(o.made,o.made==='gold'?'#f0c565':undefined,draw):k.use('marble',text(o.ink),draw)})
  near.relief.forEach(({a,b,c,d},i)=>{const w=hypot(b[0]-a[0],b[2]-a[2]),h=d[1]-a[1],rows=h>2.2&&w<h*.8?1:max(1,Math.round(h/1.15)),n=w/(h/rows)/2,u=(i*.37)%1
    const e=[(b[2]-a[2])/w*-.02,0,(b[0]-a[0])/w*.02],P=p=>p.map((v,j)=>v+e[j]);k.use('triumph',[1.9,1.85,1.75],()=>k.quad(P(a),P(b),P(c),P(d),{uv:[u*2,rows+(i%2)+.0,(u+n)*2,(i%2)],cut:9}))
    k.use('marble',WHITE,()=>{const t=.06,U=(b[0]-a[0])/w,V=(b[2]-a[2])/w;k.at({x:a[0],y:a[1],z:a[2],turn:Math.atan2(-V,U)*180/PI},()=>{for(const [p,q,g,j] of [[-t,w+t,-t,0],[-t,w+t,h,h+t],[-t,0,0,h],[w,w+t,0,h]])k.box(p,q,g,j,0,.07,{skip:'z'})})})
  })
  for(const o of near.door)k.at({x:o.x,y:o.y,z:o.z,turn:o.turn*180/PI},()=>bronzeDoor(k,o.w,o.h,o.h>8?4:3))
  for(const o of near.curia)k.at({x:o.x,y:o.y,z:o.z,turn:o.turn*180/PI},()=>{
    k.at({y:.9,z:.36},()=>{bronzeDoor(k,2,o.h*.27-.9,3);k.use('marble',WHITE,()=>{const t=o.h*.27-.9;for(const s of [-1,1]){k.box(s*2,s*2.5,0,t,0,.22);k.box(s*2.08,s*2.16,0,t,.22,.27)}k.box(-2.5,2.5,t,t+.5,0,.22);k.box(-2.8,2.8,t+.5,t+.75,0,.42);for(const s of [-1,1])k.soft(s*2.42,s*2.66,t-.45,t+.5,0,.36,.06)})})
    // Gratings in the three windows, brackets under the cornice.
    for(const b of [-1,0,1])k.at({x:b*o.w*.24,y:o.h*.46,z:.12},()=>{const h=o.h*.18;k.use('marble',WHITE,()=>{for(let i=1;i<5;i++)k.box(-1.5+i*.6-.045,-1.5+i*.6+.045,0,h,0,.1);for(let j=1;j<6;j++)k.box(-1.5,1.5,h*j/6-.045,h*j/6+.045,0,.1);k.box(-1.95,1.95,-.5,-.25,-.05,.35);k.box(-2,2,h+.4,h+.62,-.05,.4)})})
    k.use('marble','#dbcfb2',()=>{const n=Math.round(o.w/.9);for(let i=0;i<=n;i++)k.box(-o.w/2+i*o.w/n-.13,-o.w/2+i*o.w/n+.13,o.top-o.y-.34,o.top-o.y+.02,0,.62)})
  })
}

/** Finds the upright wall of the city that a level ray meets: {d,x,z,turn,i}, turn to draw with z away from the wall. */
function walls(a){
  const cells=new Map(),S=8
  for(let i=0;i<a.length;i+=9){const ux=a[i+3]-a[i],uy=a[i+4]-a[i+1],uz=a[i+5]-a[i+2],vx=a[i+6]-a[i],vy=a[i+7]-a[i+1],vz=a[i+8]-a[i+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz);if(l<1e-6||abs(ny)>.04*l)continue
    const x0=floor(min(a[i],a[i+3],a[i+6])/S),x1=floor(max(a[i],a[i+3],a[i+6])/S),z0=floor(min(a[i+2],a[i+5],a[i+8])/S),z1=floor(max(a[i+2],a[i+5],a[i+8])/S)
    for(let u=x0;u<=x1;u++)for(let v=z0;v<=z1;v++){const key=u*4096+v;cells.has(key)?cells.get(key).push([i,nx/l,ny/l,nz/l]):cells.set(key,[[i,nx/l,ny/l,nz/l]])}}
  return (x,y,z,dx,dz,far=12)=>{
    let best=null;const seen=new Set(),tried=new Set()
    for(let s=0;s<=far;s+=S/3){const key=floor((x+dx*s)/S)*4096+floor((z+dz*s)/S);if(seen.has(key))continue;seen.add(key)
      for(const [i,nx,ny,nz] of cells.get(key)||[]){if(tried.has(i))continue;tried.add(i);const f=nx*dx+nz*dz;if(abs(f)<.2)continue;const d=(nx*(a[i]-x)+ny*(a[i+1]-y)+nz*(a[i+2]-z))/f;if(d<.05||d>far||best&&d>=best.d)continue
        const p=[x+dx*d,y,z+dz*d];let q=0;for(let e=0;e<3;e++){const b=i+e*3,c=i+(e+1)%3*3,ex=a[c]-a[b],ey=a[c+1]-a[b+1],ez=a[c+2]-a[b+2],wx=p[0]-a[b],wy=p[1]-a[b+1],wz=p[2]-a[b+2],o=(ey*wz-ez*wy)*nx+(ez*wx-ex*wz)*ny+(ex*wy-ey*wx)*nz;q+=o>=-1e-4?1:0;if(o<=1e-4)q+=4}
        if(q%4!==3&&q<12)continue
        const g=f>0?-1:1;best={d,x:p[0],z:p[2],turn:Math.atan2(nx*g,nz*g)*180/PI,i}}}
    return best}
}

// ---- Outside: what lies and stands on the ground of the city model. It takes its light from there.
function street(k,next,{carved:taken,land,forum,road,top,wall,houses}){
  k.zone('street',{bare:true,sees:[]})
  if(taken)carvings(k,taken,road)
  // The paving of the square: slabs of travertine, laid along it
  const t=Math.atan2(39.9,87.8),c=cos(t),s=sin(t),y=forum.y+.035,o=forum.ring[0]
  k.use('limestone',()=>{for(let j=-50;j<75;j++){const w=1.05;let u=-30-next()*2;while(u<175){const l=1.3+next()*1.3,mu=u+l/2,mv=j*w+w/2,x=o[0]+mu*c-mv*s,z=o[1]+mu*s+mv*c;if(inside(forum.ring,x,z)){const P=(a,b)=>[o[0]+a*c-b*s,y,o[1]+a*s+b*c],q=.66+next()*.16,g=.011;k.use('limestone',[q*.93,q*.88,q*.78],()=>k.quad(P(u+g,(j+1)*w-g),P(u+l-g,(j+1)*w-g),P(u+l-g,j*w+g),P(u+g,j*w+g),{cut:9}))}u+=l}}})
  // The Sacred Way: many-sided blocks of basalt between kerbs
  const long=[0];for(let i=1;i<road.length;i++)long.push(long[i-1]+hypot(road[i][0]-road[i-1][0],road[i][1]-road[i-1][1]))
  const at=(u,v)=>{let i=1;while(i<road.length-1&&long[i]<u)i++;const a=road[i-1],b=road[i],l=long[i]-long[i-1],q=(u-long[i-1])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,x=a[0]+(b[0]-a[0])*q-dz*v,z=a[1]+(b[1]-a[1])*q+dx*v;return [x,z]}
  const lay=(u,v,h)=>{const [x,z]=at(u,v);return [x,max(land(x,z),top(x,z))+h,z]},W=2.5
  k.use('basalt',()=>{let n=0;for(let u=.4;u<long.at(-1)-.4;u+=.54,n++)for(let v=-W+.2+(n%2)*.31;v<W-.1;v+=.62){const ju=(next()-.5)*.07,jv=(next()-.5)*.07,[x]=at(u,v);if(x<BOX[0]+2||x>BOX[1]-2)continue
    const g=.62+next()*.5,m=lay(u+ju,v+jv,.075),ring=Array.from({length:6},(_,i)=>{const a=i/6*2*PI+(next()-.5)*.16;return lay(u+ju+.352*cos(a),v+jv+.352*sin(a),.05)});k.use('basalt',[g*.42,g*.43,g*.46],()=>{for(let i=0;i<6;i++)k.tri(m,ring[(i+1)%6],ring[i])})}})
  k.use('limestone',[.62,.58,.5],()=>{for(const q of [-1,1])for(let u=0;u<long.at(-1)-1.2;u+=1.25){const a=lay(u+.02,q*(W+.17),0),b=lay(u+1.22,q*(W+.17),0);if(a[0]<BOX[0]+2||a[0]>BOX[1]-2)continue;const dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz);k.at({x:a[0],y:a[1],z:a[2],turn:-Math.atan2(dz,dx)*180/PI,tip:Math.atan2(b[1]-a[1],l)*180/PI},()=>k.soft(0,l,-.2,.16,-.17,.17,.03))}})
  const stand=(x,z,draw,turn=0)=>k.at({x,y:max(land(x,z),top(x,z))+.03,z,turn},draw)
  // People: groups on the square, along the way, before the halls
  const groups=[[-205,-52,3],[-196,-44,2],[-212,-62,2],[-183,-50,4],[-170,-38,3],[-176,-22,2],[-160,-30,3],[-150,-14,4],[-141,-22,2],[-188,-86,3],[-178,-77,2],[-200,-70,2],[-222,-52,3],[-228,-45,2],[-196,-18,2],[-168,-2,3],[-121,-28,3],[-112,-22,2],[-127,8,1],[-112,48,2],[-118,58,2],[-90,-9,2],[-72,7,3],[-46,26,2],[-20,38,3],[2,52,2],[27,61,3],[48,82,2],[66,101,2],[80,118,3],[84,134,1],[-140,-3,2],[-155,10,2]]
  const ways=[];road.slice(1).forEach((b,i)=>ways.push([road[i],b]));const near=(x,z)=>ways.some(([a,b])=>{const d=[b[0]-a[0],b[1]-a[1]],q=max(0,min(1,((x-a[0])*d[0]+(z-a[1])*d[1])/(d[0]**2+d[1]**2)));return hypot(a[0]+d[0]*q-x,a[1]+d[1]*q-z)<1})
  for(const [x,z,n] of groups)for(let i=0;i<n;i++){const a=next()*2*PI,r=n>1?.62+next()*.25:0,b=a+(i/n)*2*PI,px=x+r*cos(b),pz=z+r*sin(b);if(near(px,pz)||top(px,pz)>land(px,pz)+2)continue;stand(px,pz,()=>passerBy(k,next,i===0&&n>1?{arm:'speak'}:{}),-(b+PI)*180/PI*-1*-1)}
  // Three Vestals before their house, and a guard of fasces-bearers would be too much: the square was for walking, talking and trade
  for(const [x,z,a] of [[-95,22,150],[-94,23.4,170],[-96.6,21.4,140]])stand(x,z,()=>roman(k,{dress:'stola',ink:'#efece4',under:'#f4f1ea',veil:'#f4f1ea',seed:x}),a)
  // Stalls with cloth roofs
  const fruit=['#b8472f','#c98a2c','#6f8433','#7a3550','#d9b257'],stalls=[[-136,-47,62],[-129,-43,62],[-76,14,-38],[-34,37,-22],[10,57,-31],[17,61,-31],[44,82,-50],[-170,22,203],[-176,19.3,203]]
  for(const [i,[x,z,a]] of stalls.entries())stand(x,z,()=>{
    k.use('oak',[.72,.56,.42],()=>{k.soft(-1.3,1.3,.82,.88,-.45,.45,.02);for(const p of [-1.15,1.15])for(const q of [-.35,.35])k.box(p-.04,p+.04,0,.82,q-.04,q+.04);for(const p of [-1.35,1.35]){k.pipe([[p,0,-.75],[p,2.5,-.75]],.035,7);k.pipe([[p,0,.75],[p,2.1,.75]],.035,7)}})
    const ink=['#b5543b','#d8c79f','#7d8f6a','#c39a4a'][i%4];k.use('cloth',ink,()=>k.sheet(10,8,(u,v)=>{const s=1.5-3*u;return [s,2.52-.42*v-.1*sin(v*PI)*(1-.5*cos(u*4*PI))*.9,-.85+1.85*v]},{both:true}))
    if(i%3===0)k.use('terra','#b5683f',()=>{for(let j=0;j<7;j++)k.lathe(-1+.33*j,-.05+.2*(j%2),[[.03,.88],[.1,.95],[.13,1.08],[.1,1.2],[.045,1.27],[.05,1.36],[.065,1.38]],12)})
    else for(let j=0;j<5;j++){const bx=-1+.5*j;k.use('rope',()=>k.lathe(bx,0,[[.15,.88],[.21,1.02],[.22,1.03],[.19,1.02],[.13,.95]],14));k.use('paint',fruit[(j+i)%5],()=>{for(let f=0;f<14;f++){const q=f*2.4,r=.03+.13*sqrt(f/14);k.ball(bx+r*cos(q),1.02+.05*(1-r*6),r*sin(q),.045,7)}})}
    // Jars for wine and oil lean beside it
    k.use('terra','#a9633f',()=>{for(let j=0;j<4;j++)k.at({x:1.75+.25*j*(j%2),z:-.4+.3*j,tip:6},()=>{k.lathe(0,0,[[.03,0],[.14,.28],[.16,.55],[.13,.78],[.05,.88],[.05,1.0],[.07,1.02]],12);for(const e of [-1,1])k.pipe([[0,.98,e*.05],[0,.95,e*.13],[0,.78,e*.13]],.016,5,{round:.04})})})
    k.at({z:-.95,turn:-90},()=>passerBy(k,next,{dress:'tunic'}))
  },a)
  // Bowls of fire on bronze feet before the temples
  for(const [x,z] of [[-122,-30],[-119.5,-25.5]])stand(x,z,()=>{k.use('copper','#8f6a3c',()=>{for(let i=0;i<3;i++){const a=i/3*2*PI;k.pipe([[.34*cos(a),0,.34*sin(a)],[.2*cos(a),.6,.2*sin(a)],[.3*cos(a),1.05,.3*sin(a)]],.025,6,{round:.2})}k.lathe(0,0,[[.05,.9],[.36,1.05],[.4,1.12],[.36,1.12],[0,1.0]],20)});k.ghost(()=>k.use('glow',[2.4,.9,.2],()=>{for(let i=0;i<9;i++)k.ball(.2*cos(i*2.4),1.13+.03*(i%3),.2*sin(i*2.4),.07,6)}));k.fire(0,1.13,0,.24,.62,{n:8})})
  const ground=(x,z)=>max(land(x,z),top(x,z))
  /** The wall met by a ray, if it is flat over the breadth w and the height h. */
  const flatWall=(x,z,dx,dz,w,h,far)=>{const y=ground(x,z)+.03,m=wall(x,y+1.4,z,dx,dz,far);if(!m)return null
    for(const u of [-w/2,0,w/2])for(const v of [.35,h*.55,h]){const q=wall(x-dz*u,y+v,z+dx*u,dx,dz,far+2);if(!q||abs(q.d-m.d)>.06*w+.05||abs(((q.turn-m.turn+540)%360)-180)>2)return null}
    return {...m,y:ground(m.x-dx*.4,m.z-dz*.4)+.03}}
  // The house of the Vestals: painted walls behind the columns, benches, roses in pots between the pools
  {const c0=[-97.5,55.5],l=hypot(37.5,15.5),ex=37.5/l,ez=15.5/l
  let count=0;for(const s of [-1,1]){const dx=-ez*s,dz=ex*s,hits=[];for(let u=-8;u<74;u+=.45){const x=c0[0]+ex*u,z=c0[1]+ez*u,m=wall(x,ground(c0[0],c0[1])+1.4,z,dx,dz,24);if(m)hits.push([u,m.d])}
    // The wall lies behind columns and statues: the farthest that is met near by
    const deepest=u=>max(...hits.filter(h=>abs(h[0]-u)<5).map(h=>h[1]));let last=-99;for(const [u,d] of hits){const deep=deepest(u);if(deep-d>.3||u-last<3.2)continue;const x=c0[0]+ex*u+dx*(deep-1.2),z=c0[1]+ez*u+dz*(deep-1.2),m=flatWall(x,z,dx,dz,2.7,3.1,3);if(!m)continue;last=u;const n=count++&3
      k.at({x:m.x,y:m.y,z:m.z,turn:m.turn},()=>{k.use('marble',GREY,()=>k.box(-1.5,1.5,0,.16,0,.05));k.use('marble',VEINED,()=>k.box(-1.5,1.5,.16,.95,0,.03));k.use('marble',[GREEN,RED][n%2],()=>k.box(-1.25,1.25,.3,.82,.03,.045));k.use('marble',WHITE,()=>k.box(-1.5,1.5,.95,1.05,0,.07))
        k.use('plaster',['#a63b28','#c8953f','#2f3a3a','#b4492f'][n],()=>k.box(-1.35,1.35,1.12,3.1,0,.02));k.use('plaster','#eee2c6',()=>{for(const [a,b,c,d] of [[-1.25,1.25,1.2,1.225],[-1.25,1.25,2.98,3.005],[-1.25,-1.225,1.2,3],[1.225,1.25,1.2,3],[-.55,.55,1.6,1.62],[-.55,.55,2.6,2.62],[-.55,-.53,1.6,2.62],[.53,.55,1.6,2.62]])k.box(a,b,c,d,.02,.026)})
        // A garland between two small candlesticks
        k.use('leaves',()=>k.pipe(Array.from({length:13},(_,i)=>[-.45+.9*i/12,2.45-.28*sin(i/12*PI),.035]),t=>.02+.028*sin(t*PI),6));k.use('plaster',['#e7c46a','#7c2b20'][n===1?1:0],()=>{for(let i=0;i<7;i++)k.ball(-.4+.8*i/6,2.44-.28*sin(i/6*PI),.06,.028,6);for(const q of [-.9,.9]){k.box(q-.015,q+.015,1.35,2.75,.02,.03);for(const h of [1.6,1.95,2.3])k.ball(q,h,.035,.045,7)}})
        if(n===2)k.at({z:.42},()=>{k.use('marble',WHITE,()=>{k.soft(-.85,.85,.42,.5,-.22,.22,.02);for(const q of [-.6,.6])k.soft(q-.08,q+.08,0,.42,-.18,.18,.03)})})
        if(n===0)k.at({z:.45},()=>{k.use('terra','#b0623d',()=>k.lathe(0,0,[[.16,0],[.24,.3],[.28,.42],[.25,.42],[0,.36]],16));k.use('leaves',()=>{for(let i=0;i<16;i++){const a=i*2.4,r=.24*sqrt(i/16);k.ball(r*cos(a),.5+.38*(1-r*2.4)+.1*(i%3),r*sin(a),.11,6)}});k.use('paint',['#b63a4a','#e9c9c4'][count%8>3?1:0],()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.3*sqrt((i+1)/9);k.ball(r*cos(a),.72+.3*(1-r*2)+.06*(i%3),r*sin(a),.04,6)}})})
      })}}}
  // Along the Sacred Way the invented houses get shops: awnings, goods, a shrine for the gods of the crossing, writing on the wall
  {let n=0;const used=[];for(let u=2;u<long.at(-1)-2;u+=1.6)for(const q of [-1,1]){const [x,z]=at(u,q*3.2),[x2,z2]=at(u+.5,q*3.2),l=hypot(x2-x,z2-z),dx=-(z2-z)/l*q,dz=(x2-x)/l*q;if(x<BOX[0]+3||x>BOX[1]-3)continue
    const m=flatWall(x,z,dx,dz,3,2.6,14);if(!m||m.i<houses||used.some(o=>hypot(o[0]-m.x,o[1]-m.z)<4.6))continue;used.push([m.x,m.z]);const what=n++%4
    k.at({x:m.x,y:m.y,z:m.z,turn:m.turn},()=>{
      if(what<2){const ink=['#a8452f','#cdb98a'][what]
        k.use('oak',[.7,.55,.42],()=>{for(const s of [-1,1]){k.pipe([[s*1.45,0,1.35],[s*1.45,2.25,1.35]],.035,6);k.pipe([[s*1.45,2.7,.05],[s*1.45,2.25,1.35]],.025,6)}});k.use('cloth',ink,()=>k.sheet(10,6,(u,v)=>[1.5-3*u,2.72-.47*v-.09*sin(v*PI)*(1-.4*cos(u*6*PI)),.03+1.4*v],{both:true}))
        k.use('stone','#b9ab92',()=>{k.box(-1.3,.5,0,.86,.55,.95);k.box(-1.36,.56,.86,.94,.5,1)});if(what)k.use('terra','#a9633f',()=>{for(let j=0;j<4;j++)k.lathe(-1.05+.42*j,.74,[[.09,.94],[.15,1.02],[.16,1.1],[.13,1.17],[.14,1.2],[.1,1.19],[0,1.1]],14)});else for(let j=0;j<3;j++){k.use('rope',()=>k.lathe(-1+.55*j,.75,[[.16,.94],[.22,1.06],[.2,1.06],[.14,.98],[0,.97]],14));k.use('paint',fruit[j],()=>{for(let f=0;f<12;f++){const q=f*2.4,r=.14*sqrt(f/12);k.ball(-1+.55*j+r*cos(q),1.05+.04*(1-r*6),.75+r*sin(q),.045,7)}})}
        k.use('terra','#b5683f',()=>{for(let j=0;j<5;j++)k.at({x:.85+.22*(j%3),z:.3+.26*(j>2),tip:j%2?5:-4},()=>k.lathe(0,0,[[.03,0],[.13,.26],[.15,.52],[.12,.74],[.05,.84],[.05,.95],[.07,.97]],11))})
        k.at({x:-.3,z:.28,turn:-90},()=>passerBy(k,next,{dress:'tunic'}))
      }else if(what===2){
        k.use('plaster','#e6d9ba',()=>k.box(-1.2,1.2,.9,2.5,0,.03));k.use('plaster','#9c3526',()=>{for(const [a,b,c,d] of [[-1.2,1.2,.9,.96],[-1.2,1.2,2.44,2.5],[-1.2,-1.14,.9,2.5],[1.14,1.2,.9,2.5]])k.box(a,b,c,d,.03,.036)})
        k.use('marble',WHITE,()=>{k.box(-.42,.42,.95,1.05,0,.3);for(const s of [-1,1])k.lathe(s*.34,.22,[[.05,1.05],[.035,1.1],[.035,1.72],[.055,1.8]],10);k.box(-.46,.46,1.8,1.88,0,.32);k.plate([[-.5,1.88],[.5,1.88],[0,2.14]],0,.34,'z')});k.at({y:1.05,z:.17,turn:-90,size:.36},()=>carved(k,'#c8a056','gold',{seed:2,arm:'speak'}));k.use('copper','#a07a44',()=>k.lathe(.7,.2,[[.09,0],[.03,.06],[.03,.9],[.14,1.0],[.12,1.0],[0,.96]],12));k.ghost(()=>k.use('glow',[2.4,.9,.2],()=>k.ball(.7,1.03,.2,.045,6,.07)))
      }else{k.use('oak',[.62,.48,.36],()=>{k.soft(-1.1,1.1,.42,.5,.15,.55,.02);for(const s of [-1,1])k.box(s*.9-.06,s*.9+.06,0,.42,.2,.5)});k.at({x:-.5,z:.36,turn:-90,y:.05},()=>roman(k,{sit:true,dress:'tunic',ink:'#a98f62',seed:u,fine:.7}));k.use('rope',()=>k.lathe(.55,.35,[[.14,.5],[.2,.72],[.17,.72],[0,.55]],12))}
    })}}
  // Bases of the honorary columns: mouldings and a wreath of bronze. The columns are found by the gilded statues on them.
  for(const o of taken?.statue||[])if(o.made==='gold'&&o.y-ground(o.x,o.z)>8)for(const [dx,dz] of [[c,s],[-c,-s],[-s,c],[s,-c]]){const m=wall(o.x+dx*9,ground(o.x+dx*9,o.z+dz*9)+1.3,o.z+dz*9,-dx,-dz,9);if(!m)continue
    const half=q=>{let w=.3;while(w<3){const e=wall(o.x+dx*9-dz*w*q,ground(o.x,o.z)+1.3,o.z+dz*9+dx*w*q,-dx,-dz,9);if(!e||abs(e.d-m.d)>.06)break;w+=.1}return w-.1},w=min(half(1),half(-1));if(w<.8||w>2.8)continue
    k.at({x:m.x,y:ground(m.x+dx*.3,m.z+dz*.3),z:m.z,turn:m.turn},()=>{k.use('marble',WHITE,()=>{k.box(-w-.14,w+.14,0,.3,0,.14);k.box(-w-.07,w+.07,.3,.42,0,.07);for(const [a,b,p,q] of [[-w+.15,w-.15,.62,.72],[-w+.15,w-.15,2.1,2.2],[-w+.15,-w+.25,.62,2.2],[w-.25,w-.15,.62,2.2]])k.box(a,b,p,q,0,.05)})
      k.at({y:1.41,z:.05},()=>{k.use('copper','#7d6a3e',()=>{k.pipe(Array.from({length:25},(_,i)=>[.42*cos(i/24*2*PI),.42*sin(i/24*2*PI),0]),.03,6,{caps:false});for(let i=0;i<26;i++){const a=i/26*2*PI;for(const r of [.37,.47])k.at({x:r*cos(a),y:r*sin(a),z:.02,tip:a*180/PI+(r<.4?60:120)},()=>k.ball(0,0,0,.028,6,.075))}for(const q of [-1,1])k.pipe([[0,-.42,.02],[q*.16,-.55,.03],[q*.22,-.5,.02]],.014,5)})})})}
  // More people on the square, a carrier's cart and a sedan chair waiting for its owner
  for(const [x,z,n] of [[-216,-50,3],[-207,-38,2],[-190,-62,3],[-184,-36,2],[-178,-62,2],[-164,-48,3],[-158,-20,2],[-149,-36,2],[-133,-12,3],[-200,-30,2],[-215,-70,1],[-174,-12,2],[-146,-44,1],[-162,-10,1],[-222,-60,1],[-127,-22,2]])for(let i=0;i<n;i++){const a=next()*2*PI,r=n>1?.62+next()*.25:0,b=a+(i/n)*2*PI,px=x+r*cos(b),pz=z+r*sin(b);if(near(px,pz)||top(px,pz)>land(px,pz)+2)continue;stand(px,pz,()=>passerBy(k,next,{fine:.6,...i===0&&n>1?{arm:'speak'}:{}}),-(b+PI)*180/PI*-1*-1)}
  const spokes=(r,n=8)=>{k.pipe(Array.from({length:25},(_,i)=>[r*cos(i/24*2*PI),r*sin(i/24*2*PI),0]),.045,6,{caps:false});for(let i=0;i<n;i++){const a=i/n*2*PI;k.pipe([[0,0,0],[r*cos(a),r*sin(a),0]],.025,5)}k.at({roll:90},()=>k.cyl(0,0,.09,-.1,.1,10))}
  for(const [x,z,a] of [[-196.5,-56,25],[-60,20,-30]])stand(x,z,()=>{k.use('oak',[.72,.56,.42],()=>{for(const s of [-1,1])k.at({y:.55,z:s*.72},()=>spokes(.52));k.pipe([[0,.55,-.72],[0,.55,.72]],.04,6);k.box(-1,.9,.72,.79,-.55,.55);for(const s of [-1,1]){k.box(-1,.9,.79,1.1,s*.55-.02,s*.55+.02);k.pipe([[.8,.75,s*.35],[2.2,.62,s*.3]],.035,6)}k.box(-1.02,-.98,.79,1.1,-.55,.55);k.pipe([[1.6,0,0],[1.6,.66,0]],.03,6)})
    k.use('terra','#b5683f',()=>{for(let i=0;i<8;i++)k.at({x:-.75+.42*(i%4),y:.79,z:i>3?.24:-.24,tip:(i%3-1)*5},()=>k.lathe(0,0,[[.05,0],[.14,.2],[.15,.5],[.12,.7],[.05,.8],[.05,.92],[.07,.94]],11))});k.use('cloth','#c9b98f',()=>k.soft(-.95,.85,.79,.9,-.5,.5,.05));k.at({x:2.5,z:.1,turn:180},()=>passerBy(k,next,{dress:'tunic'}))},a)
  stand(-168.5,-57,()=>{k.use('oak',[.55,.36,.26],()=>{for(const s of [-1,1]){k.pipe([[-2.3,.62,s*.5],[2.3,.62,s*.5]],.035,7);for(const q of [-.95,.95])k.pipe([[q,0,s*.45],[q,1.75,s*.45]],.03,7)}k.box(-1,1,.45,.55,-.48,.48)});k.use('gold',()=>{for(const s of [-1,1])for(const q of [-.95,.95])k.ball(q,1.8,s*.45,.05,8)});k.use('leather','#7a2230',()=>{k.soft(-.95,.95,.55,.72,-.44,.44,.06,4);k.soft(-.92,-.6,.7,.98,-.4,.4,.08,4)})
    k.use('cloth','#8a2b35',()=>{k.sheet(10,4,(u,v)=>[1.02-2.04*u,1.74+.1*sin(v*PI),-.5+v],{both:true});for(const s of [-1,1])for(const q of [-.78,.78])k.sheet(8,8,(u,v)=>[q-.17+.34*u,1.74-1.12*v,s*.47+.03*sin(u*14)],{both:true})});for(const [x,z] of [[1.7,.95],[-1.7,.95],[1.8,-.95],[-1.6,-.95]])k.at({x,z,turn:z>0?90:-90},()=>passerBy(k,next,{dress:'tunic',ink:'#8c5a3a'}))},-20)
}
