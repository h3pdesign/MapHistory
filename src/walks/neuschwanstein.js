// Neuschwanstein from inside: the third floor of the Palas, in the order of the tour, and the fourth. The rooms, walls, doors and columns lie where the floor
// plan of the castle shows them. X() and Z() turn a place on that plan into metres: x along the Palas to the east, z to the south, y from the third floor.
import {kit,luck} from './kit.js'
import {facing,sign} from './fittings.js'
import {chair,crown,curtains,door as leaf,easy,frame,on,palm,panels,rug,table} from './decor.js'
import {arches,balustrade,bays,beams,candelabrum,column,corona,picture,settle,side,tracery,unrolled} from './halls.js'

const {sin,cos,PI,max,min,abs,sqrt,hypot}=Math
export const about={id:'neuschwanstein',land:{castle:'neuschwanstein',corner:[[-28.6,17],[34.6,7.9]],turn:23,level:18.9,zero:965,houses:[[-1036,221,27,18,19,'#d8ab52','#8a5a42',28],[-1051,214,7,7,26,'#d8ab52','#8a5a42',28],[-1027,211,7,7,24,'#d8ab52','#8a5a42',28],[-1046,232,7,7,24,'#d8ab52','#8a5a42',28],[-1021,228,7,7,26,'#d8ab52','#8a5a42',28]]},eye:1.66,pace:1.9,walk:{cell:.14,figure:{tall:1.72,step:.36,body:.22},box:[-26,37,-15.5,14.5]}}
const X=p=>(p-620)*.045,Z=p=>(p-408)*.045,F=5.5,TURN=12.7,TX=X(274),TZ=Z(567)
/** A place in the Throne Hall, which stands at an angle to the rest. */
const hall=(x,z)=>[TX+x*cos(TURN*PI/180)+z*sin(TURN*PI/180),TZ-x*sin(TURN*PI/180)+z*cos(TURN*PI/180)]
const DAY=[1.25,1.38,1.6],SUN={to:[.33,.5,.8].map(v=>v/1),power:[3.4,2.9,2.2]},CANDLE=[1,.7,.42]

export function build(){
  const k=kit({grid:.55}),next=luck(1886)
  {const l=hypot(...SUN.to);SUN.to=SUN.to.map(v=>v/l)}
  const floor=(ink,y,x0,x1,z0,z1,surface='parquet')=>k.use(surface,ink,()=>k.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],{cut:.4}))
  const poly=(ring,y,surface,ink,up=1)=>k.use(surface,ink,()=>{const c=ring.reduce((s,p)=>[s[0]+p[0]/ring.length,s[1]+p[1]/ring.length],[0,0]);ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],P=([a,b])=>[a,y,b];for(let j=0;j<10;j++){const t=(s,a)=>[c[0]+(a[0]-c[0])*s,c[1]+(a[1]-c[1])*s],s0=j/10,s1=(j+1)/10;const A=t(s0,p),B=t(s0,q),C=t(s1,q),D=t(s1,p);up>0?k.quad(P(A),P(D),P(C),P(B)):k.quad(P(A),P(B),P(C),P(D))}})})

  // ---- The Throne Hall: a church of Byzantium through two floors, without a throne
  k.zone('throne',{ambient:[.12,.1,.075],sky:DAY,sun:SUN,sees:['lower','upper','land'],near:['lower','upper'],cube:.13,bounce:.75})
  const N=4.8,W=-6.6,E=6.5,S=7,yc=7.2,LAPIS='#2c5596',PORPHYRY='#6e2c33'
  const colonnade=(a,b,y,spring,top,n,r,{deep=.4,ink=PORPHYRY,cr=.15,face='scrollblue',inner=0}={})=>on(k,a,b,y,l=>{const p=(l-inner*2)/n,bs=Array.from({length:n},(_,i)=>[inner+p*(i+.5)-r,inner+p*(i+.5)+r]),head=spring+r
    k.use('goldmosaic',()=>arches(k,bs,spring,head,deep,{back:true,rim:.05}));k.use(face,()=>{for(const [z,f] of [[0,1],[-deep,-1]]){const q=(x0,x1,y0,y1)=>f>0?k.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]):k.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z]);q(0,l,head,top);q(0,bs[0][0],0,head);q(bs[n-1][1],l,0,head);for(let i=1;i<n;i++)q(bs[i-1][1],bs[i][0],spring,head)}})
    k.use('marble','#cbb58c',()=>{for(let i=1;i<n;i++)k.box(bs[i-1][1],bs[i][0],spring-.06,spring,-deep,0);for(const [x,s] of [[bs[0][0],-1],[bs[n-1][1],1]])k.quad(...(s<0?[[x,0,0],[x,0,-deep],[x,spring,-deep],[x,spring,0]]:[[x,0,-deep],[x,0,0],[x,spring,0],[x,spring,-deep]]))})
    k.use('gold',()=>{for(const h of [head+.14,top-.04])k.box(0,l,h-.03,h+.03,0,.05,{skip:'z'})});for(let i=1;i<n;i++)column(k,(bs[i-1][1]+bs[i][0])/2,-deep/2,0,spring-.06,cr,{ink})})
  k.at({x:TX,z:TZ,turn:TURN},()=>{
    // Floor: marble, and the earth with its plants and beasts in the middle
    floor('#efe6d2',0,W,E,-N,S,'inlay');unrolled(k,'earth',8.8,8.8,18,18,(u,v)=>[-4.4+8.8*u,.008,4.4-8.8*v],{sharp:2})
    k.use('mosaic','#7c3a2e',()=>{for(const [a,b,c,d] of [[W,-5.05,-N,S],[5.05,E,-N,S],[-5.05,5.05,5.1,S]])for(let x=a+.3;x<b-.2;x+=.75)for(let z=c+.3;z<d-.2;z+=.75)k.quad([x-.2,.006,z],[x,.006,z+.2],[x+.2,.006,z],[x,.006,z-.2],{cut:9})})
    for(const [y,sp,r,ink,cr,inner] of [[0,3.05,.72,PORPHYRY,.17,0],[F,7.75-F,.6,LAPIS,.13,.42]]){const o={ink,cr,inner,face:y?'scrollred':'scrollblue'},top=y?8.75-F:F-.16
      colonnade([-N,-N],[-N,N],y,sp,top,5,r,o);colonnade([N,N],[N,-N],y,sp,top,5,r,o);y?colonnade([-N,N],[N,N],y,sp,top,5,r,o):colonnade([-N,N],[N,N],y,2.55,top,3,1.24,{...o,cr:.2})}
    for(const [x,z] of [[-N,N],[N,N],[-N,-N],[N,-N]])k.use('marble','#8f6a3e',()=>k.box(x<0?x-.5:x,x<0?x:x+.5,0,8.75,z<0?z-.1:z,z<0?z:z+.5))
    // The wall around the aisles and the galleries above them
    const doorE={from:S+1,to:S+2.9,n:1,spring:2.05}
    for(const y of [0,F]){const top=y?9.6:5.3,o={dado:1.25,low:'marble',lowInk:y?'#b88a5c':'#a9683c',wall:y?'scrollred':'scrollgold',band:'scrollblue',frieze:.42,deep:.5,floorInk:'#cdb892',field:1.9,scenes:y?['magi','lawgiver','clovis','michael']:['louis','elizabeth','george','clovis'],soffit:'scrollblue'}
      side(k,[W,-N],[W,S],y,top,y?[{from:1,to:3.2,sill:.9,spring:2.35,n:2,glass:1},{from:4.3,to:6.5,sill:.9,spring:2.35,n:2,glass:1},{from:8.2,to:10.4,sill:.9,spring:2.35,n:2,glass:1}]:[{from:1,to:6.4,n:3,s:.34,spring:2.4},{from:8.4,to:10.6,sill:.9,spring:2.4,n:2,glass:1}],o)
      side(k,[W,S],[E,S],y,top,[1.5,9.2].map(a=>({from:a,to:a+2.4,sill:.95,spring:2.4,n:3,s:.16,glass:1})),o)
      side(k,[E,S],[E,-N],y,top,[doorE],o);side(k,[E,-N],[N,-N],y,top,[],{...o,scenes:[]});side(k,[-N,-N],[W,-N],y,top,[],{...o,scenes:[]})
      if(y)for(const [a,b,c,d] of [[W,-N-.4,-N,S],[N+.4,E,-N,S],[-N-.4,N+.4,N+.4,S]])floor('#8a5c3a',y,a,b,c,d,'oakfloor')
      const ring=[[W,-N-.4,-N,S],[N+.4,E,-N,S],[-N-.4,N+.4,N+.4,S]];for(const [a,b,c,d] of ring)beams(k,a,b,c,d,top,{along:b-a>d-c?'z':'x',step:1.3,field:'starry',fieldInk:[.9,.9,.9],high:.16,ink:[.8,.62,.42]})}
    for(const [p,q] of [[[-N,F,-N],[-N,F,N]],[[N,F,N],[N,F,-N]],[[-N,F,N],[N,F,N]]])k.at({},()=>{const o=.2,[a,b]=[p,q].map(([x,y,z])=>[x+(p[0]===q[0]?Math.sign(x)*o:0),y,z+(p[2]===q[2]?o:0)]);on(k,...(hypot(a[0],a[2])>0?[[a[0],a[2]],[b[0],b[2]]]:[]),F,l=>{k.use('marble','#e9e1cf',()=>{k.box(0,l,0,.84,-.06,.06);k.box(0,l,.84,.94,-.1,.1);k.box(0,l,0,.1,-.09,.09,{skip:'y'})});const n=max(1,Math.round(l/.96)),w=l/n;for(let i=0;i<n;i++)for(const s of [1,-1]){const c=(i+.5)*w,Q=(r,z)=>s>0?[[c-r,.47,z],[c,.47-r*.72,z],[c+r,.47,z],[c,.47+r*.72,z]]:[[c+r,.47,-z],[c,.47-r*.72,-z],[c-r,.47,-z],[c,.47+r*.72,-z]];k.use('marble',i%2?'#8a3a34':'#39577c',()=>k.quad(...Q(.4,.066),{cut:9}));k.use('marble','#efe7d6',()=>k.quad(...Q(.22,.07),{cut:9}));k.at({z:s>0?0:0},()=>k.use('gold',()=>{for(const e of [c-w/2,c+w/2])k.box(max(0,e-.014),min(l,e+.014),.1,.84,s*.06,s*.072)}))}})})
    k.use('scrollgold',()=>{for(const [a,b] of [[[-N,-N],[-N,N]],[[N,N],[N,-N]],[[-N,N],[N,N]]])k.wall(a,b,F-.16,F+.02);const g=.4;for(const [a,b] of [[[-N-g,N+g],[-N-g,-N]],[[N+g,-N],[N+g,N+g]],[[N+g,N+g],[-N-g,N+g]]]){k.wall(a,b,8.7,9.62);k.wall(b,a,8.7,9.62)}})
    // Walls up to the vault, with their arches, and the great vault itself: heaven with its stars
    const arch=x=>yc+sqrt(max(0,N*N-x*x)),lunette=(P,kind,more)=>{k.use('goldmosaic',()=>{const e=sqrt(N*N-1.55**2);for(let i=0;i<20;i++){const a=-e+2*e*i/20,b=a+2*e/20;k.quad(P(a,8.75),P(b,8.75),P(b,arch(b)),P(a,arch(a)))}})
      const tall=x=>min(2.55,arch(x)-9.27),i=k.signs.push({text:'',w:6.4,h:2.55,kind,border:false,...more})-1;k.use('sign:'+i,()=>k.sheet(20,6,(u,v)=>{const x=-3.2+6.4*u;return P(x,9.05+tall(x)*v,.03)},{uv:(u,v)=>[u,tall(-3.2+6.4*u)*v/2.55]}))}
    lunette((x,y,o=0)=>[-x,y,N-o],'saga',{scene:'lawgiver'});lunette((x,y,o=0)=>[-N+o,y,-x],'saga',{scene:'clovis'});lunette((x,y,o=0)=>[N-o,y,x],'saga',{scene:'magi'})
    const Rs=N*Math.SQRT2,up=(x,z)=>yc+sqrt(max(0,Rs*Rs-x*x-z*z)),rim=4.45
    k.use('starry',[1.15,1.15,1.15],()=>k.sheet(48,12,(u,v)=>{const a=u*2*PI,r=rim*(1-v)+.001;return [r*cos(a),up(r,0),r*sin(a)]},{uv:(u,v)=>{const a=u*2*PI,r=rim*(1-v);return [r*cos(a),r*sin(a)]}}))
    k.use('goldmosaic',()=>{k.sheet(64,5,(u,v)=>{const a=u*2*PI,e=N/max(abs(cos(a)),abs(sin(a))),r=e+(rim-e)*v,x=r*cos(a),z=r*sin(a);return [x,up(x,z),z]});
      // The sun in the middle of heaven
      k.sheet(24,1,(u,v)=>{const a=u*2*PI,r=.9*(1-v)+.001;return [r*cos(a),up(r,0)-.04,r*sin(a)]})})
    k.use('gold',()=>{for(const r of [rim,rim-.25])k.pipe(Array.from({length:65},(_,i)=>[r*cos(i/64*2*PI),up(r,0)-.02,r*sin(i/64*2*PI)]),r===rim?.07:.03,6,{caps:false});for(const s of [[-1,0],[1,0],[0,1],[0,-1]])k.pipe(Array.from({length:33},(_,i)=>{const x=-N+2*N*i/32;return s[0]?[s[0]*(N-.03),arch(x),x]:[x,arch(x),s[1]*(N-.03)]}),.055,5,{caps:false})})
    for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])k.at({x:x*3.9,y:up(3.9,3.9)-.25,z:z*3.9,turn:Math.atan2(-x,-z)/PI*180},()=>k.at({roll:38},()=>{k.use('gold',[.55,.42,.3],()=>{for(const s of [-1,1])k.sheet(8,3,(u,v)=>[s*(.1+1.05*u),.35*sin(u*2.2)+(v-.5)*.42*(1.15-u),.06+.05*sin(u*3)],{both:true});k.lathe(0,.06,[[.02,-.5],[.14,-.25],[.15,0],[.07,.22],[.09,.34],[0,.42]],10)})}))
    // The apse: nine steps of white marble, and no throne at their end
    const A=4.5,B=-9.6,H=1.35,front=-N-.1
    k.use('goldmosaic',()=>{k.sheet(24,1,(u,v)=>{const a=PI*u,r=A+(N-A)*v;return [r*cos(a),yc+r*sin(a),-N]},{both:true});for(const s of [-1,1])k.quad(...(s<0?[[-N,0,-N],[-A,0,-N],[-A,yc,-N],[-N,yc,-N]]:[[A,0,-N],[N,0,-N],[N,yc,-N],[A,yc,-N]]))
      k.sheet(20,9,(u,v)=>{const a=PI*u;return [A*cos(a),yc+A*sin(a),-N+(B+N)*v]})})
    for(const s of [-1,1]){const [p,q]=s>0?[[A,-N],[A,B]]:[[-A,B],[-A,-N]];k.use('lions',()=>k.wall(p,q,0,4.5));k.use('goldmosaic',()=>k.wall(p,q,4.5,yc));k.use('gold',()=>k.mould([[0,0],[.1,.05],[.12,.14],[0,.16]],[p,q],4.42))
      on(k,p,q,0,l=>{const p=(l-.1)/6;for(let i=0;i<6;i++){const c=.05+p*(i+.5);k.at({x:c,y:5.78},()=>picture(k,'apostle',p-.13,2.05,{n:i+(s>0?6:0),rim:0}));k.use('gold',()=>k.pipe(Array.from({length:11},(_,j)=>[c-p/2*cos(j/10*PI),6.82+.32*sin(j/10*PI),.05]),.03,5,{caps:false}))}for(let i=0;i<=6;i++)k.use('marble',i%2?'#35557c':'#7c3528',()=>k.lathe(.05+p*i,.05,[[.05,4.62],[.05,4.7],[.032,4.76],[.032,6.66],[.055,6.76],[.055,6.84]],8))})}
    const round=(u,r=A)=>{const a=PI*u;return [-r*cos(a),B-r*sin(a)]}
    k.use('lions',()=>k.sheet(30,7,(u,v)=>{const [x,z]=round(u);return [x,H+(4.5-H)*v,z]}));k.use('gold',()=>k.pipe(Array.from({length:31},(_,i)=>{const [x,z]=round(i/30,A-.04);return [x,4.52,z]}),.08,6,{caps:false}))
    unrolled(k,'apse',14.1,9.9,44,24,(u,v)=>{const t=v*9.9;if(t<2.7){const [x,z]=round(u);return [x,4.5+t,z]}const e=(t-2.7)/(A*PI/2)*PI/2,[x,z]=round(u,A*cos(min(PI/2-.01,e)));return [x,yc+A*sin(e),z]},{sharp:2})
    k.use('marble','#f2ece0',()=>{for(let i=0;i<9;i++){const y=H*(i+1)/9,z=front-i*.27;k.box(-3,3,y-H/9,y,z-.27,z,{skip:'yzxX'});k.box(-3.02,3.02,y-.03,y,z-.02,z+.02)}for(const s of [-1,1]){const a=s>0?3:-A,b=s>0?A:-3;k.box(a,b,0,H,front-2.43,front,{skip:'yz'})}
      k.quad([-A,H,front-2.43],[A,H,front-2.43],[A,H,B],[-A,H,B]);k.sheet(30,8,(u,v)=>{const [x,z]=round(1-u,A*v+.001);return [x,H,z]},{lie:true,both:true})})
    for(const s of [-1,1]){balustrade(k,[s*3.1,0,front+.1],[s*3.1,H,front-2.43],{ink:'#f0e9dc'});balustrade(k,[s*3.3,H,front-.12],[s*(A-.15),H,front-.12],{ink:'#f0e9dc'})}
    for(const [x,z] of [[-2.6,-11.4],[2.6,-11.4],[-3.6,-9.4],[3.6,-9.4]])k.at({x,y:H,z},()=>candelabrum(k,2.7,8,{power:1.5}));k.lamp(0,3.4,-10.4,CANDLE.map(v=>v*3),{size:.6,reach:10})
    k.at({x:0,y:0,z:0},()=>corona(k,[[1.35,5.3,32],[1,6.5,20],[.62,7.6,12]],yc+Rs,{power:13,reach:17}))
    for(const [x,z] of [[-3.9,3.9],[3.9,3.9],[-5.7,-4.2],[5.7,6.3],[-5.9,6.3]])k.at({x,z},()=>candelabrum(k,2.5,8,{power:1.6}))
    // The loggia, and the view over the lake to the mountains
    {const x1=W-.5,x0=-9.2,z0=-9,z1=2.6;floor('#cfc3ab',0,x0-.3,x1,z0,z1,'stone');k.use('plaster','#e6dcc6',()=>k.wall([x1,z1],[x1,z0],0,4.6,[[1,6.4,0,3.1]],{}));k.use('pine',[.7,.6,.5],()=>k.quad([x0-.3,4.6,z0],[x1,4.6,z0],[x1,4.6,z1],[x0-.3,4.6,z1]))
      for(const [p,q] of [[[x1,z0],[x0,z0]],[[x0,z1],[x1,z1]]])k.use('stone','#d6ccb8',()=>k.wall(p,q,0,4.6,[[.3,1.6,.95,3.2]],{deep:.3}))
      on(k,[x0,z0],[x0,z1],0,l=>{const bs=bays(.1,l-.1,5,.36);k.use('stone','#d6ccb8',()=>arches(k,bs,2.5,4.6,.36,{back:true}));for(let i=1;i<5;i++){const c=(bs[i-1][1]+bs[i][0])/2;column(k,c,-.18,.1,2.5,.15,{ink:'#cfc2aa',cap:'stone',capInk:'#e0d6c2'});k.use('stone','#d6ccb8',()=>k.box(bs[i-1][1],bs[i][0],2.5,4.6,-.36,0))}});balustrade(k,[x0-.18,0,z0],[x0-.18,0,z1],{ink:'#d9cfbc',h:1})}
  })
  // The way in from the hall before it, on both floors
  for(const y of [0,F]){k.zone(y?'upper':'lower');k.at({x:TX,z:TZ,turn:TURN},()=>{const a=E+.5,b=9.66;floor('#a9683c',y,a,b,-2.9,-1,'marble');k.use('scrollgold',()=>{k.wall([a,-1],[b,-1],y,y+2.05);k.wall([b,-2.9],[a,-2.9],y,y+2.05)});k.use('starry',()=>k.sheet(12,6,(u,v)=>[a+(b-a)*v,y+2.05+.95*sin(PI*u),-1.95+.95*cos(PI*u)],{both:true}))})}

  // ---- The halls before the rooms, on the third and the fourth floor
  const ring=[hall(10,7.2),[X(613),Z(664)],[X(613),Z(240)],hall(10,-12.3)]
  ring[3][1]=Z(240)
  const west=hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1]),south=hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]),gate=(()=>{const [x,z]=hall(10,-1.95);return hypot(x-ring[3][0],z-ring[3][1])})()
  const shaft=[X(516),Z(142)],door=[shaft[0]-.65,shaft[0]+.65]
  for(const y of [0,F]){const id=y?'upper':'lower',top=y+(y?4.7:4.5)
    k.zone(id,{ambient:[.13,.11,.085],sky:DAY,sun:SUN,sees:y?['throne','stair','singers','passage']:['throne','stair','ante','last'],near:['throne','stair',...y?['passage']:['ante','last']],cube:.12,bounce:.7})
    poly(ring,y,'marble',y?'#b9a88c':'#c9b48c');k.ghost(()=>k.use('marble','#7a3b34',()=>{for(let x=-8;x<0;x+=.9)for(let z=-7;z<11.4;z+=.9){const in_=x>ring[3][0]+(z-ring[3][1])/(ring[0][1]-ring[3][1])*(ring[0][0]-ring[3][0])+.35;if(in_&&x<-.5)k.quad([x-.17,y+.004,z],[x,y+.004,z+.17],[x+.17,y+.004,z],[x,y+.004,z-.17],{cut:9})}}))
    const o={dado:1.45,low:y?'scrollred':'scrollpale',wall:y?'scrollblue':'scrollgreen',band:'scrollgold',frieze:.55,scenes:y?['lament','atli','waves','snakes','burning']:['forge','fafnir','flames','brynhild','gjuki'],deep:.3,floorInk:'#b08f6a'}
    side(k,ring[0],ring[1],y,top,[{from:.9,to:south-.9,sill:1,spring:2.5,n:2,glass:1,seat:'#8a2a2c'}],{...o,deep:.6})
    const e=z=>ring[1][1]-Z(z)
    side(k,ring[1],ring[2],y,top,[...y?[]:[{from:e(552),to:e(474),n:2,s:.3,spring:2.3}],{from:e(300),to:e(262),n:1,spring:2.3}],o)
    side(k,ring[2],ring[3],y,top,[{from:ring[2][0]-door[1],to:ring[2][0]-door[0],n:1,spring:2.2},{from:6.2,to:7.3,sill:1.2,spring:2.6,n:1,glass:1}],{...o,scenes:[]})
    side(k,ring[3],ring[0],y,top,[{from:gate-.95,to:gate+.95,n:1,spring:2.05}],o)
    beams(k,-9.2,-.3,Z(240),12.2,top,{step:1.5,along:'x',field:y?'scrollblue':'lozenge',fieldInk:y?[.6,.6,.6]:[.6,.5,.42]})
    // The marble portal of the Throne Hall
    k.at({x:TX,y,z:TZ,turn:TURN},()=>k.at({x:10.02,z:-1.95,turn:90},()=>{for(const s of [-1,1]){column(k,s*1.2,.16,0,2.15,.13,{ink:PORPHYRY});k.use('marble','#dccfb6',()=>k.box(s*1.0,s*1.42,2.15,2.35,0,.34,{skip:'z'}))}k.use('marble','#dccfb6',()=>arches(k,[[-1.02,1.02]],2.1,3.4,.1,{}));k.use('gold',()=>k.pipe(Array.from({length:17},(_,i)=>{const a=PI*i/16;return [1.2*cos(a),2.3+1.2*sin(a),.18]}),.07,7))}))
    if(!y)k.use('carpet','#7c1f26',()=>k.sheet(6,30,(u,v)=>{const q=ring[0],r=ring[3],f=.06+.88*v,e=[ring[1][0],ring[2][1]+(ring[1][1]-ring[2][1])*f],w=[r[0]+(q[0]-r[0])*f,r[1]+(q[1]-r[1])*f],t=.3+.42*(1-u);return [w[0]+(e[0]-w[0])*t,.012,w[1]+(e[1]-w[1])*t]},{lie:true}))
    for(const [x,z] of [[-4.6,-3.4],[-3.3,2.4],[-2.3,7.6]])k.at({x,y:top,z},()=>corona(k,[[.55,-1.5,8]],0,{power:3.2,reach:8}))
    for(const [x,z] of [[-.75,-2],[-.75,1.2]])k.at({x,y,z,turn:-90},()=>settle(k,1.5))
    if(!y)k.at({x:-.34,y:0,z:7.6,turn:-90},()=>0)
    // To the stairs
    {const z0=shaft[1]+2.9,z1=Z(240)-.3;k.use('scrollgreen',()=>{k.wall([door[1],z1],[door[1],z0],y,y+2.2);k.wall([door[0],z0],[door[0],z1],y,y+2.2)});floor('#b08f6a',y,door[0],door[1],z0,z1,'marble');k.use('starry',()=>k.sheet(10,4,(u,v)=>[shaft[0]+.65*cos(PI*u),y+2.2+.65*sin(PI*u),z0+(z1-z0)*v],{both:true}))}
  }
  // ---- The stairs in the great tower, from the third to the fourth floor
  k.zone('stair',{ambient:[.12,.11,.1],sky:DAY,sees:['lower','upper','land'],near:['lower','upper'],cube:.1,bounce:.7})
  k.at({x:shaft[0],z:shaft[1]},()=>{
    const R=2.9,n=35,from=24,part=360-2*from,P=(a,r,y)=>[r*sin(a*PI/180),y,r*cos(a*PI/180)],top=10.6,at=i=>from+part*i/n,rise=F/n
    k.use('marble','#d8cfbd',()=>{k.lathe(0,0,[[R+.2,0],[0,0]],32)
      for(let i=0;i<n;i++){const a=at(i),b=at(i+1),y=rise*(i+1);for(const [q,r] of [[.3,1.2],[1.2,2.1],[2.1,R+.15]]){k.quad(P(a,q,y),P(a,r,y),P(b,r,y),P(b,q,y));k.quad(P(a,r,y-rise),P(a,q,y-rise),P(a,q,y),P(a,r,y))}}
      for(let i=0;i<4;i++){const a=-from+from*2*i/4,b=a+from*2/4;k.quad(P(a,.3,F),P(a,R+.15,F),P(b,R+.15,F),P(b,.3,F))}})
    k.use('plaster','#e6dcc8',()=>{k.sheet(70,3,(u,v)=>P(at(u*n),.3+(R-.2)*(1-v),F*u-.14),{both:true});k.sheet(8,3,(u,v)=>P(-from+2*from*u,.3+(R-.2)*(1-v),F-.2),{both:true})})
    k.use('marble','#a88a6a',()=>k.lathe(0,0,[[.34,0],[.3,.3],[.3,F+2.5]],18));k.use('gold',()=>k.pipe(Array.from({length:40},(_,i)=>P(at(n*i/39),R-.06,F*i/39+.95)),.035,7))
    // The stem ends as a palm below the stars.
    k.use('leaves',[.9,.95,.8],()=>{for(let i=0;i<16;i++){const a=i/16*360;k.sheet(8,2,(u,v)=>{const q=.2+1.5*u,p=P(a+(v-.5)*16*(1-u*.6)*sin(.3+u*2.6),q,F+2.5+.85*sin(u*2.4)-.25*u);return p},{both:true})}})
    const m=12,V=R/cos(PI/m);for(let i=0;i<m;i++){const a=i*30-15,b=a+30,p=P(a,V,0),q=P(b,V,0),A=[p[0],p[2]],C=[q[0],q[2]],l=hypot(C[0]-A[0],C[1]-A[1]),low=F*max(0,(i*30-from)/part),hole=i===0?[[l/2-.65,l/2+.65,0,2.2],[l/2-.65,l/2+.65,F,F+2.2]]:[4,6,8].includes(i)?[[l/2-.35,l/2+.35,low+1.5,low+2.9],[l/2-.35,l/2+.35,F+1.6,F+3.1]]:[]
      k.use('plaster',['#e9dfc8','#e2d6bc'][i%2],()=>k.wall(A,C,0,top,hole,{deep:.4,back:false}));if(i===0)for(const y of [2.2,F+2.2])k.use('scrollgreen',()=>on(k,A,C,0,l=>{}));else on(k,A,C,0,l=>{k.use('scrollred',()=>k.box(.02,l-.02,F+.95,F+1.2,0,.015,{skip:'z'}));for(const h of hole)k.use('gold',()=>frame(k,l/2-.42,l/2+.42,h[2]-.07,h[3]+.07,.06,.03))})}
    k.use('starry',()=>k.sheet(36,8,(u,v)=>{const r=(R+.15)*(1-v)+.01;return [r*cos(u*2*PI),top-.2+1.5*sqrt(max(0,1-(1-v)**2)),r*sin(u*2*PI)]}))
    for(const [a,y] of [[90,3.1],[200,5.2],[300,7.4],[60,8.2],[200,8.4]])k.at({x:2.6*sin(a*PI/180),y,z:2.6*cos(a*PI/180)},()=>{k.use('gold',()=>k.lathe(0,0,[[.03,-.2],[.1,-.06],[.09,0]],10));k.ghost(()=>k.use('glow',[3,2.1,1.2],()=>k.ball(0,.07,0,.075,8)));k.lamp(0,.1,0,CANDLE.map(v=>v*1.7),{size:.15,reach:7})})
  })

  // ---- The rooms of the king
  const H3=4.3,lampAt=(x,z,top=H3,power=3)=>k.at({x,y:top,z},()=>crown(k,.48,{arms:10,tiers:2,drop:1.25,power,reach:8}))
  /** A room between x0,x1 and z0,z1. holes: {S,E,N,W:[...]} with from and to as places on the plan along x or z. */
  const room=(id,[x0,x1,z0,z1],holes,{top=H3,y=0,ground='#e6c4a0',surface='parquet',sees=[],wood=true,ceiling={},cut,zone={},...look}={})=>{
    if(id)k.zone(id,{ambient:[.11,.092,.07],sky:DAY,sun:SUN,sees:[...sees,'land'],near:sees,cube:.1,bounce:.72,...zone});floor(ground,y,x0,x1,z0,z1,surface)
    const o={wood,dado:1.75,deep:.34,frieze:.34,...look},turn=(list,f,q)=>(list||[]).map(h=>({...h,from:min(f(q(h.a)),f(q(h.b))),to:max(f(q(h.a)),f(q(h.b)))}))
    side(k,[x0,z1],[x1,z1],y,top,turn(holes.S,v=>v-x0,X),o);side(k,[x1,z1],[x1,z0],y,top,turn(holes.E,v=>z1-v,Z),{...o,scenes:look.scenes&&[...look.scenes.slice(1),look.scenes[0]]});side(k,[x1,z0],[x0,z0],y,top,turn(holes.N,v=>x1-v,X),{...o,scenes:look.scenes&&[...look.scenes].reverse()});side(k,[x0,z0],[x0,z1],y,top,turn(holes.W,v=>v-z0,Z),{...o,scenes:look.scenes&&[...look.scenes.slice(2),...look.scenes.slice(0,2)]})
    if(ceiling)beams(k,x0,x1,z0,z1,top,ceiling)
  }
  const win=(a,b,more={})=>({a,b,sill:.85,spring:2.5,n:2,glass:1,...more}),way=(a,b)=>({a,b,spring:2.2}),z0=Z(247),z1=Z(575),m0=Z(438),m1=Z(452)
  const drape=(x,z,turn,w,ink,h=2.4)=>k.at({x,z,turn},()=>k.ghost(()=>curtains(k,w,h,ink,{part:.17})))
  // The anteroom, with the two arches from the lower hall
  k.zone('ante',{ambient:[.12,.1,.08],sky:DAY,sun:SUN,sees:['lower','dining','land'],near:['lower','dining'],cube:.11,bounce:.7})
  room('',[X(627),X(706),m1,z1],{W:[{a:474,b:552,n:2,s:.3,spring:2.3}],E:[way(497,530)]},{scenes:['hunt'],deep:.3});room('',[X(720),X(868),m1,z1],{W:[way(497,530)],E:[way(495,528)],S:[win(742,790),win(806,854)],N:[way(778,811)]},{scenes:['hunt','birds','minne'],ground:'#e6c4a0',deep:.34})
  lampAt(8,4.9);k.at({x:8.9,z:3},()=>table(k,1.3,.8,{wood:'oak'}));for(const t of [0,180])k.at({x:8.9,z:3+(t?.65:-.65),turn:t},()=>chair(k,{wood:'oak',seat:'leather',cover:'#6a3324'}));k.at({x:5.9,z:m1+.05},()=>settle(k,1.5,'#54402c'));k.at({x:10.75,z:6.9},()=>stove(k,'#3f6a52'))

  // The dining room, with Siegfried and the dragon on the table
  room('dining',[X(883),X(1045),m1,z1],{W:[way(495,528)],E:[way(498,530)],S:[win(905,955,{seat:0}),win(973,1023)],N:[way(945,978)]},{scenes:['wolfram','contest','minne','hunt'],ground:'#e6c4a0',sees:['ante','bed','study'],wall:'scrollred'})
  {const c=15.5;rug(k,c-2.1,c+2.1,2.9,6.6,.0,['#6e1f22','#c9a050','#3a2c44']);lampAt(c,4.75,H3,4);k.at({x:c,z:4.75},()=>{table(k,1.5,1.25,{wood:'oak',high:.77});k.at({y:.77},dragon);for(const [x,z,t] of [[0,-1.02,0],[0,1.02,180],[-1.15,0,90],[1.15,0,-90]])k.at({x,z,turn:t},()=>chair(k,{wood:'oak',cover:'#94232a',seat:'cloth',arms:true,high:1.25}))})
    k.at({x:12.45,z:2.45},()=>stove(k,'#7a3a2c'));cupboard(18.9,2.9,-90,1.7);for(const x of [905,973])drape(X(x+25),z1-.05,180,2.4,'#8c2026',3.1);k.at({x:11.84,z:Z(511),turn:90},()=>0)}

  // The bedroom: late Gothic, carved in oak
  {const x0=X(1060),x1=X(1212),zs=Z(648);room('bed',[x0,x1,m1,zs],{W:[way(498,530)],E:[way(536,566),way(606,632)],S:[win(1076,1122,{n:2}),{a:1146,b:1204,n:1,spring:1.95}]},{scenes:['potion','garden','parting','death'],ground:'#e6c4a0',dado:1.95,zone:{ambient:[.17,.14,.105]},wood:'gothic',sees:['dining','chapel','dressing'],wall:'scrollblue',frieze:.25,deep:.32})
    k.use('roses',()=>k.box(x0+.3,x1-.3,.0,.012,m1+.3,zs-.3,{skip:'y'}))
    // The pillar with its candles
    k.at({x:X(1133),z:Z(583)},()=>{k.use('oak',[.72,.58,.44],()=>{k.lathe(0,0,[[.42,0],[.42,.18],[.34,.3],[.34,1.1],[.38,1.2],[.25,1.4],[.2,1.5],[.2,3.3],[.34,3.7],[.5,4.05]],8);for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;k.pipe([[.24*cos(a),1.35,.24*sin(a)],[.24*cos(a),3.35,.24*sin(a)],[.62*cos(a),4.05,.62*sin(a)]],.045,6,{round:.3})}});for(let i=0;i<4;i++)k.at({turn:i*90+45},()=>{k.use('gold',()=>{k.pipe([[.2,2,0],[.45,1.95,0],[.55,2.1,0]],.018,6,{round:.1});k.lathe(.55,0,[[.02,2.1],[.08,2.14],[.07,2.16]],9)});k.use('paint','#f4ecd6',()=>k.cyl(.55,0,.016,2.14,2.36,7));k.ghost(()=>k.use('glow',[4,2.9,1.6],()=>k.lathe(.55,0,[[0,2.36],[.014,2.39],[0,2.45]],6)))});k.lamp(0,2.6,1,CANDLE.map(v=>v*1.6),{size:.3,reach:7});k.lamp(0,2.6,-1,CANDLE.map(v=>v*1.6),{size:.3,reach:7})})
    // The bed with its roof of spires
    k.at({x:x1-.1,z:3.15,turn:180},()=>{const OAK=[.82,.64,.46],L=2.25,w=.85;k.use('oak',OAK,()=>{k.box(-.05,L+.25,0,.16,-w-.25,w+.25);for(const x of [0,L])for(const z of [-w,w]){k.lathe(x,z,[[.1,.16],[.1,1],[.07,1.1],[.07,2.55],[.1,2.65],[.1,2.8]],8)}k.box(-.05,0,.16,2.7,-w,w);k.box(L-.04,L+.04,.16,1,-w,w);for(const s of [-1,1])k.box(0,L,.16,.45,s*w-.03,s*w+.03)
        k.box(-.1,L+.1,2.7,2.9,-w-.1,w+.1);for(let i=0;i<=8;i++)for(const s of [-1,1]){const x=L*i/8;k.lathe(x,s*(w+.03),[[.045,2.9],[.03,3.15],[.05,3.2],[0,3.55+.3*(i%2)]],6)}for(let i=1;i<6;i++){const z=-w+2*w*i/6;k.lathe(L+.03,z,[[.045,2.9],[.03,3.15],[.05,3.2],[0,3.55+.3*(i%2)]],6)}for(const [x,z] of [[0,-w],[L,-w],[0,w],[L,w],[L/2,0]])k.lathe(x,z,[[.1,2.9],[.07,3.2],[.1,3.26],[.03,3.7],[0,4.02]],8)
        for(const s of [-1,1]){for(let i=0;i<4;i++){const a=.1+i*.5;k.pipe(Array.from({length:9},(_,j)=>{const t=j/8*PI;return [a+.25-.25*cos(t),2.45+.22*sin(t),s*w]}),.025,5)}}})
      k.at({x:L+.05,turn:90},()=>{k.use('oak',OAK,()=>tracery(k,w*2-.14,1.0,2.62));k.use('oak',OAK,()=>{for(let i=0;i<4;i++)frame(k,-w+.08+i*.41,-w+.45+i*.41,.28,.9,.05,.03)})})
      k.use('linen',()=>{k.soft(.08,L-.08,.45,.72,-w+.06,w-.06,.07,4);k.soft(.1,.55,.7,.92,-w+.12,w-.12,.09,4)});k.use('cloth','#25539a',()=>{k.soft(.6,L-.06,.68,.77,-w+.03,w-.03,.04,3);k.quad([0,2.69,-w],[L,2.69,-w],[L,2.69,w],[0,2.69,w]);for(const [x,z] of [[.06,-w],[.06,w],[L-.35,w],[L-.35,-w]])k.sheet(9,6,(u,v)=>[x+.3*u,.3+2.35*v,z*.97+.035*sin(u*19)],{both:true})});k.use('gold',()=>{for(let i=0;i<4;i++)for(const s of [-1,1])k.ball(.85+i*.35,.775,s*.4,.035,6)})})
    k.at({x:X(1092),z:m1+.06},()=>{leaf(k,1.05,2.3,{surface:'oak',ink:[.8,.62,.46]});k.use('silver',()=>{for(const y of [.5,1.75])k.box(-.5,.3,y-.04,y+.04,.015,.03)})})
    lampAt(x0+2.1,5.2,H3,3);k.at({x:x0+.42,z:2.5},()=>stove(k,'#2f6a86',2.9))
    // The washstand with the silver swan
    k.at({x:x0+.05,z:7.2,turn:90},()=>{k.use('oak',[.9,.72,.52],()=>{k.soft(-.85,.85,0,.82,0,.6,.02);for(let i=0;i<4;i++)frame(k,-.8+i*.4,-.44+i*.4,.1,.72,.05,.02,.6);k.box(-.85,.85,.9,2.3,0,.08);for(const x of [-.8,0,.8])k.lathe(x,.08,[[.05,.9],[.04,2.3],[.06,2.4],[0,2.85]],7)});k.use('marble','#7d4a44',()=>k.soft(-.88,.88,.82,.88,0,.64,.015));k.use('silver',()=>{k.lathe(0,.34,[[.1,.88],[.28,.98],[.3,1],[.26,.99],[.1,.9],[0,.9]],20);k.at({y:1.18,z:.14,turn:90},()=>{k.lathe(0,0,[[0,-.1],[.1,-.08],[.16,.02],[.12,.1],[0,.12]],12);k.pipe([[.1,.04,0],[-.16,.1,0],[-.22,.26,0],[-.16,.36,0],[-.26,.37,0]],t=>.04-.022*t,8,{round:.07});for(const s of [-1,1])k.sheet(6,3,(u,v)=>[.24*u-.06,.02+.16*v*(1-u*.4),s*(.13+.05*v)],{both:true})});for(const x of [-.5,.5])k.lathe(x,.3,[[.07,.88],[.11,1],[.05,1.12],[.07,1.18]],12)})})
    k.at({x:x0+1.3,z:9.9,turn:150},()=>easy(k,.8,{cover:'#2c5a9c',wood:'oak'}));k.at({x:x0+2.4,z:9.8},()=>{table(k,.95,.95,{round:true,wood:'oak'});k.at({y:.745},()=>candles(k))});for(const z of [5.35,8.6])k.at({x:x1-.45,z:z+.2,turn:-90},()=>stool(k,'#2c5a9c'));drape(X(1099),zs-.04,180,2.2,'#25539a',3.1)
    // The bay
    const cx=X(1175),cz=zs+.32,r=1.3,pts=[[cx-r,cz],[cx-r,cz+1.1],[cx-.55,cz+1.95],[cx+.55,cz+1.95],[cx+r,cz+1.1],[cx+r,cz]];poly([...pts],0,'parquet','#e6c4a0');for(let i=0;i<5;i++){const l=hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);side(k,pts[i],pts[i+1],0,3.5,[{from:l/2-.3,to:l/2+.3,sill:1,spring:2.3,n:1,glass:1}],{wood:true,dado:.95,wall:'scrollblue',deep:.25,frieze:.3})}poly(pts,3.5,'starry',null,-1);k.at({x:cx,z:cz+.95,turn:180},()=>easy(k,.8,{cover:'#2c5a9c',wood:'oak'}))}

  // The king's chapel, hardly larger than a cupboard
  {const a=X(1226),b=X(1282),c=Z(588),d=Z(652);room('chapel',[a,b,c,d],{W:[way(606,632)],S:[{a:1240,b:1268,sill:1.3,spring:2.6,n:1}]},{top:3.9,dado:1.6,wall:'scrollblue',sees:['bed'],ground:'#7c3a34',surface:'carpet',ceiling:null,deep:.32,frieze:.2})
    k.use('starry',()=>k.sheet(10,6,(u,v)=>[a+(b-a)*u,3.9+.5*sin(PI*u),c+(d-c)*v],{both:true}));k.at({x:b-.02,z:(c+d)/2,turn:-90},()=>{k.use('oak',[.8,.62,.45],()=>{k.soft(-.75,.75,0,.95,0,.55,.02);for(let i=0;i<3;i++)frame(k,-.7+i*.48,-.26+i*.48,.1,.85,.05,.02,.55);for(const x of [-.95,-.45,.45,.95])k.lathe(x,.08,[[.04,1],[.035,2.9],[.06,3],[0,3.5]],7);k.pipe([[-.45,2.9,.08],[-.3,3.3,.08],[0,3.62,.08],[.3,3.3,.08],[.45,2.9,.08]],.035,6)});k.at({y:1.98,z:.04},()=>picture(k,'altar',1.85,1.8));k.at({y:.95,z:.3},()=>{k.use('gold',()=>{k.box(-.015,.015,.02,.6,-.015,.015);k.box(-.17,.17,.38,.41,-.015,.015);k.lathe(0,0,[[.1,0],[.03,.06],[.015,.1]],9)});for(const s of [-1,1])k.at({x:s*.5},()=>candles(k,3))})})
    k.at({x:a+.95,z:(c+d)/2},()=>{k.use('oak',()=>{k.soft(-.28,.28,0,.16,-.4,.4,.02);k.box(.2,.28,.16,.85,-.4,.4);k.soft(.1,.4,.85,.9,-.42,.42,.01)});k.use('cloth','#7c2a30',()=>k.soft(-.26,.18,.16,.28,-.38,.38,.04))})
    k.at({x:X(1254),y:2,z:d+.28,turn:180},()=>{const i=k.signs.push({text:'',w:1.26,h:2.6,kind:'stained',border:false,glow:true})-1;k.ghost(()=>k.use('sign:'+i,[1.1,1.1,1.1],()=>k.quad([-.63,-.7,0],[.63,-.7,0],[.63,1.25,0],[-.63,1.25,0],{uv:[0,0,1,1],cut:9})))});k.lamp((a+b)/2,3.3,(c+d)/2,CANDLE.map(v=>v*1.5),{size:.2,reach:5})}

  // The dressing room, a bower of vines under the sky
  {const a=X(1226),b=X(1382);room('dressing',[a,b,m1,z1],{W:[way(536,566)],N:[way(1244,1274)],S:[win(1246,1288,{seat:0}),{a:1306,b:1362,n:1,spring:2}],E:[win(482,530,{seat:'#6a4590'})]},{scenes:['walther','sachs','birds','masters'],ceiling:null,sees:['bed','salon'],wall:'scrollgreen',ground:'#e6c4a0',deep:.32})
    unrolled(k,'vines',b-a,z1-m1,12,10,(u,v)=>[a+(b-a)*u,H3+.5*sin(PI*min(1,max(0,v)))**.6,m1+(z1-m1)*v],{sharp:1.4});k.use('scrollgreen',()=>{for(const x of [a+.001,b-.001])k.sheet(1,10,(u,v)=>[x,H3+.5*sin(PI*v)**.6*u,m1+(z1-m1)*v],{both:true})});k.use('oak',[.75,.6,.45],()=>{for(let i=0;i<=7;i++){const x=a+(b-a)*i/7;k.pipe(Array.from({length:13},(_,j)=>{const v=j/12;return [min(b-.05,max(a+.05,x)),H3+.5*sin(PI*v)**.6-.04,m1+(z1-m1)*v]}),.05,5,{caps:false})}})
    rug(k,a+1.3,b-1.6,3.1,6.3,0,['#4a2c5e','#c9a050','#6e4a86']);lampAt((a+b)/2,4.7,H3+.35,3);k.at({x:a+3.1,z:4.6},()=>{table(k,1.2,.8,{wood:'walnut'});k.at({y:.745},()=>candles(k));for(const [z,t] of [[.72,180],[-.72,0]])k.at({z,turn:t},()=>chair(k,{wood:'walnut',cover:'#6a4590',seat:'cloth',arms:true,high:1.15}))});cupboard(b-.05,3.05,-90,1.6);drape(X(1267),z1-.04,180,2,'#6a4590',3.1);k.at({x:b-.35,z:2.35},()=>0)
    const cx=X(1334),cz=z1+.32,r=1.25,pts=[[cx-r,cz],[cx-r,cz+.9],[cx-.55,cz+1.7],[cx+.55,cz+1.7],[cx+r,cz+.9],[cx+r,cz]];poly(pts,0,'parquet','#e6c4a0');for(let i=0;i<5;i++){const l=hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);side(k,pts[i],pts[i+1],0,3.5,[{from:l/2-.28,to:l/2+.28,sill:1,spring:2.3,n:1,glass:1}],{wood:true,dado:.95,wall:'scrollgreen',deep:.25,frieze:.3})}poly(pts,3.5,'starry',null,-1)
    k.at({x:cx,z:cz+1},()=>{k.use('walnut',()=>{k.soft(-.42,.42,.45,.8,-.28,.28,.02);for(const x of [-.36,.36])for(const z of [-.22,.22])k.lathe(x,z,[[.04,0],[.03,.45]],7)});k.use('gold',()=>{for(let i=0;i<3;i++)k.at({z:.28},()=>frame(k,-.4+i*.27,-.15+i*.27,.5,.76,.03,.02));k.soft(-.3,.3,.8,1,-.18,.18,.03)})})}

  // The salon with the swan, and its corner behind the columns
  {const a=X(1226),b=X(1382),c=X(1140),d=X(1211);room('salon',[a,b,z0,m0],{S:[way(1244,1274)],W:[way(262,298),{a:344,b:426,n:3,s:.26,spring:2.25}],E:[win(262,308,{seat:'#2b5aa4'}),win(340,386,{seat:'#2b5aa4'})],N:[win(1314,1360)]},{scenes:['swanboat','duel','wedding','grail','farewell'],wall:'scrollblue',sees:['dressing','grotto'],ground:'#e6c4a0',deep:.32})
    k.zone('salon');room('',[c,d,Z(330),m0],{E:[{a:344,b:426,n:3,s:.26,spring:2.25}]},{scenes:['farewell'],wall:'scrollblue',ground:'#e6c4a0',deep:.3,top:3.9})
    rug(k,a+1,b-1,-5.9,-.2,0,['#1f3d70','#c9a050','#6e2a2c']);lampAt((a+b)/2,-3.1,H3,4.2);k.lamp(c+1.6,2.9,-1.1,CANDLE.map(v=>v*1.7),{size:.2,reach:5});k.at({x:c+.05,z:-1.1,turn:90},()=>settle(k,3,'#2b5aa4'));k.at({x:c+1.7,z:-1.1},()=>table(k,.8,.8,{round:true,wood:'walnut',flowers:true}))
    k.at({x:(a+b)/2,z:-3.1},()=>{table(k,1.35,.95,{wood:'walnut',high:.75});k.at({x:-.3,y:.755},()=>candles(k));for(const [x,z,t] of [[0,.95,180],[-1.05,0,90],[1.05,0,-90]])k.at({x,z,turn:t},()=>easy(k,.75,{cover:'#2b5aa4',wood:'walnut'}))});cupboard(a+3.75,m0-.03,180,2);k.at({x:b-.9,z:m0-.75,turn:215},()=>bigSwan(k));k.at({x:a+.45,z:-3.7},()=>stove(k,'#2c5688'))}

  // The grotto between salon and study: plaster, lights and a waterfall
  {const a=X(1060),b=X(1212),za=Z(250),zb=Z(315);k.zone('grotto',{ambient:[.035,.022,.03],sky:[.4,.45,.5],sees:['salon','study','garden','land'],near:['salon','study','garden'],cube:.09,bounce:.8})
    // Rock with ridges, and folds of dripstone that run down it
    const no=(x,y,z)=>.1*abs(sin(x*4.7+sin(z*3.9+y*2.1)*1.3))+.12*abs(sin(z*5.9-y*1.7+x*2.2))*min(1,y*.6)+.05*sin(x*13+z*11+sin(y*6)*1.5)*(y>.5)+.035*sin(x*23-y*19+z*17)+.13*sin(x*3.1+z*2.3)+.1*sin(y*4.3-x*2.1)-.12,cm=(za+zb)/2,R=(zb-za)/2+.35
    const wall=(u0,u1,x0,x1,n,m)=>k.sheet(n,m,(u,v)=>{const a=(u0+(u1-u0)*u)*PI,x=x0+(x1-x0)*v,y=max(-.1,2.95*sin(a)**.55),z=cm+R*Math.sign(cos(a))*abs(cos(a))**.6,p=no(x,y,z);return [x,y-p*sin(a)*1.1-.1*(y>1),z-p*cos(a)*1.3]},{both:true})
    k.use('plaster','#a58a70',()=>{k.wall([b,-7.5],[a,-7.5],0,4,[[b-X(1200),b-X(1161),0,2.3]]);k.wall([b,zb+.9],[b,za-.9],0,4,[[zb+.9-Z(298),zb+.9-Z(262),0,2.2]]);k.wall([a,za-.9],[a,zb+.9],0,4,[[Z(262)-za+.9,Z(298)-za+.9,0,2.2]]);wall(0,1,a,X(1160),84,58);wall(0,.72,X(1160),X(1196),60,22);wall(0,1,X(1196),b,84,12)});k.use('coal',[4,3,2.3],()=>k.quad([a-.35,0,zb+.88],[b+.35,0,zb+.88],[b+.35,0,Z(231)],[a-.35,0,Z(231)]))
    k.use('plaster','#a58a70',()=>{const c=X(1180),arch=(q,u,z)=>{const a=PI*u,x=c+(.72+q)*cos(a),y=(2.2+q)*sin(a)**.8;return [x+.06*sin(y*7+z*5),y+.05*sin(x*8),z]};k.sheet(24,4,(u,v)=>arch(.04*sin(u*31),u,za-.02-.5*v),{both:true});k.sheet(30,6,(u,v)=>{const p=arch(.75*v,u,za-.02);p[2]+=.2*sin(PI*v)-.75*v*v+.1*sin(u*23+v*7)*v;return p},{both:true})})
    k.use('plaster','#a98a6c',()=>{for(let i=0;i<34;i++){const X0=a+.5+next()*(b-a-1),Z0=cm+(next()-.5)*2.2;for(let j=0;j<4+next()*6;j++){const x=X0+(next()-.5)*.34,z=Z0+(next()-.5)*.3,y=2.9-.62*abs(z-cm),l=.12+next()**2*1.05,r=.02+.045*l;k.lathe(x,z,[[0,y-l],[r*.3,y-l*.97],[r*.45,y-l*.7],[r*.75,y-l*.62],[r*.7,y-l*.4],[r*1.1,y-l*.3],[r*1.3,y-.02],[r*3,y+.3]],7)}}for(let i=0;i<16;i++){const s=next()<.5?-1:1,x=a+.6+next()*(b-a-1.2);if(s<0&&x>X(1150)&&x<X(1204))continue;const h=.35+next()*.8,r=.13+next()*.12,z=cm+s*(1.3+next()*.15);k.lathe(x,z,[[r*1.3,0],[r,.06],[r*.85,h*.3],[r*.95,h*.34],[r*.5,h*.6],[r*.58,h*.65],[r*.25,h*.94],[0,h]],9);if(next()<.35)k.lathe(x+.05,z,[[r*.5,h],[r*.3,h+.3],[r*.45,h+.36],[r*.4,2.2],[r*1.5,3]],8)}})
    // The water
    k.use('clear',[3,4,5],()=>k.sheet(8,10,(u,v)=>[a+1.5+.5*u,2.3-2*v,zb-.28+.1*sin(v*9+u*5)-.25*v],{both:true}));k.use('glass',[.4,.9,1.1],()=>k.lathe(a+1.75,zb-.6,[[.62,.12],[0,.12]],18));k.use('stone','#9a7f66',()=>{for(let i=0;i<13;i++){const q=i/13*2*PI;k.ball(a+1.75+.7*cos(q),.07,zb-.6+.5*sin(q),.15,7)}})
    for(const [x,z,ink] of [[a+.9,za+.45,[2.6,.35,.2]],[a+2.6,zb-.5,[.3,.7,2.6]],[a+4,za+.5,[2.4,.9,.25]],[b-1,zb-.45,[2.5,.3,.55]],[a+1.7,cm,[1.6,.5,.25]],[b-2.6,zb-.4,[.25,1.4,.9]]])k.lamp(x,.55,z,ink,{size:.25,reach:4.5})}
  // The winter garden, all of glass
  {const a=X(1144),b=X(1300),c=Z(152),d=Z(231),h=3.3;k.zone('garden',{ambient:[.2,.2,.2],sky:[1.2,1.3,1.5],sees:['grotto','land'],near:[],cube:.1})
    floor('#8a8578',0,a,b,c,d,'pebbles');k.use('pebbles',[.16,.16,.17],()=>{const L=[[-.1,1.1],[.12,.9],[-.02,.55],[-.14,.2],[-.32,.02],[-.1,-.04],[.14,.1],[.42,.02]];k.at({x:(a+b)/2-1.5,y:-.012,z:c+1.15,turn:180},()=>k.pipe(L.map(([x,y])=>[x,0,.5-y]),.05,6,{round:.1}))});k.use('plaster','#d8d2c2',()=>k.wall([a,d],[b,d],0,h,[[X(1162)-a,X(1198)-a,0,2.2]],{deep:.4}));k.use('iron',[.55,.62,.52],()=>{for(const [p,q] of [[[b,d],[b,c]],[[b,c],[a,c]],[[a,c],[a,d]]])on(k,p,q,0,l=>{const n=max(1,Math.round(l/1.75));k.box(0,l,0,.5,-.1,0);k.box(0,l,.5,.56,-.12,.05);k.box(0,l,h-.16,h,-.1,.02);k.box(0,l,2.45,2.52,-.07,0);for(let i=0;i<=n;i++)k.box(max(0,l*i/n-.035),min(l,l*i/n+.035),.5,h,-.08,0)});for(let i=0;i<=5;i++){const x=a+(b-a)*i/5;k.box(x-.03,x+.03,h-.04,h+.04,c,d)}})
    k.ghost(()=>k.use('clear',()=>{k.quad([a,h,c],[b,h,c],[b,h,d],[a,h,d]);k.quad([a,.5,c],[b,.5,c],[b,h,c],[a,h,c])}))
    for(let i=0;i<9;i++)k.at({x:a+.5+next()*.5+(i>4?b-a-1.5:0),z:c+.5+next()*(d-c-1),turn:next()*360},()=>palm(k,1.4+next()*.9,next,{pot:'#a8603c'}))
    k.at({x:(a+b)/2,z:(c+d)/2-.2},()=>{k.use('marble','#e6ddcb',()=>{k.lathe(0,0,[[.4,0],[.4,.12],[.3,.16],[.3,.24],[.22,.3]],8);k.lathe(0,0,[[.24,.68],[.2,.72],[.4,.8],[.58,.92],[.6,1],[.67,1.03],[.67,1.08],[.6,1.08],[.5,.95],[.16,.84],[0,.84]],26);k.lathe(0,0,[[.05,.84],[.05,1.3],[.25,1.42],[.27,1.46],[.05,1.4],[0,1.4]],16)});k.use('marble','#23201f',()=>k.lathe(0,0,[[.16,.28],[.15,.7]],12));k.use('glass',[.6,.9,1],()=>k.lathe(0,0,[[.58,1.03],[0,1.03]],20));for(let i=0;i<7;i++){const q=i/7*2*PI;k.use('clear',[4,4.5,5],()=>k.pipe([[.24*cos(q),1.43,.24*sin(q)],[.36*cos(q),1.38,.36*sin(q)],[.42*cos(q),1.03,.42*sin(q)]],.007,4,{round:.1}))}})
    // Wild vine on strings before the panes, and chairs of rough branches
    k.ghost(()=>{for(const [x,z] of [[a+.15,c+.14],[a+1.9,c+.14],[a+3.6,c+.14],[b-1.8,c+.14],[b-.2,c+.14],[b-.15,c+1.5],[a+.15,c+1.7],[a+2.6,d-.2],[b-1.2,d-.2]]){const l=1.1+next()*1.5,P=t=>[x+.1*sin(t*9+x),h-.08-l*t,z+.05*cos(t*7+z)];k.use('oak',[.5,.42,.3],()=>k.pipe(Array.from({length:9},(_,i)=>P(i/8)),.008,4));k.use('leaves',()=>{for(let i=0;i<l*15;i++){const [px,py,pz]=P(next()),w=.055+next()*.05,t=next()*2*PI,g=.75+next()*.6;k.at({x:px+.08*cos(t),y:py,z:pz+.08*sin(t),turn:t*57,roll:30+next()*50},()=>{for(let q=-2;q<3;q++){const u=q*.55,L=w*(1.5-abs(q)*.22),s=[sin(u),-cos(u)];k.use('leaves',[g*.8,g*1.15,g*.6],()=>k.sheet(2,1,(m,n)=>[s[0]*L*m+(n-.5)*w*.7*sin(PI*min(.96,m+.12))*-s[1],s[1]*L*m+(n-.5)*w*.7*sin(PI*min(.96,m+.12))*s[0],0],{both:true}))}})}})}})
    const rustic=()=>k.use('oak',[.42,.34,.27],()=>{const B=(p,r=.02)=>k.pipe(p.map(([x,y,z])=>[x+(next()-.5)*.03,y+(next()-.5)*.03,z+(next()-.5)*.03]),r,6,{round:.08});for(const x of [-.26,.26]){B([[x,0,.24],[x*1.04,.25,.22],[x,.46,.23],[x*1.1,.68,.24]],.026);B([[x,0,-.24],[x*.94,.3,-.23],[x,.6,-.26],[x*.9,1,-.32]],.028);B([[x*1.1,.68,.25],[x*1.15,.7,0],[x,.66,-.27]],.022);B([[x,.42,.23],[x,.44,-.23]])}for(let i=0;i<7;i++)B([[-.27,.45,-.22+i*.075],[.27,.45,-.22+i*.075]],.026);B([[-.24,1,-.32],[0,1.1,-.33],[.24,1,-.32]],.026);for(let i=0;i<6;i++)B([[-.2+i*.08,.46,-.25],[-.24+next()*.48,.75,-.29],[-.2+i*.08,1.03,-.32]],.014);B([[-.26,.15,.23],[.26,.3,.23]]);B([[-.26,.3,-.23],[.26,.14,-.23]])})
    for(const [x,z,t] of [[(a+b)/2+1.5,(c+d)/2-.5,-60],[(a+b)/2-1.6,(c+d)/2-.3,70]])k.at({x,z,turn:t},rustic)}

  // The study, with the legend of Tannhäuser; its northern part lies behind two arches
  const split=Z(325),pair=(id,[x0,x1],holes,look,draw)=>{room(id,[x0,x1,z0,m0],holes,look);on(k,[x0,split],[x1,split],0,()=>0)
    // The arches between the two parts, painted on both sides
    for(const s of [1,-1]){const a=s>0?[x1,split-.2]:[x0,split+.2],b=s>0?[x0,split-.2]:[x1,split+.2];void a;side(k,...(s>0?[[x0,split-.2],[x1,split-.2]]:[[x1,split+.2],[x0,split+.2]]),0,H3,[{from:1,to:x1-x0-1,n:2,s:.34,spring:2.25}],{wood:true,wall:look.wall,deep:.2,frieze:.34,dado:1.75,cols:look.cols||'#7a3a3a'})}
    draw()}
  pair('study',[X(883),X(1045)],{S:[way(945,978)],W:[way(262,298)],E:[way(262,298)],N:[win(900,944),win(990,1030)]},{scenes:['venus','contest','pope','pilgrims','shepherd'],wall:'scrollgreen',sees:['dining','grotto','last'],ground:'#e6c4a0',cols:'#3c5a42'},()=>{
    const c=15.4;rug(k,c-2.3,c+2.5,-3,.6,0,['#1f4a34','#c9a050','#7a2c2a']);lampAt(c,-1.3,H3,4);k.lamp(c,3,-5.6,CANDLE.map(v=>v*1.2),{size:.2,reach:5})
    k.at({x:c,z:-1.35},()=>{k.use('oak',[.85,.68,.5],()=>{k.soft(-1.05,1.05,.72,.79,-.6,.6,.015);for(const s of [-1,1]){k.soft(s*.95,s*.5,.08,.72,-.52,.52,.02);for(const z of [-.52,.52])k.at({x:s*.72,z,turn:z<0?180:0},()=>frame(k,-.19,.19,.15,.66,.04,.02))}});k.use('cloth','#245a3c',()=>k.soft(-.95,.95,.785,.797,-.5,.5,.005));k.at({x:-.6,y:.795,z:-.2},()=>candles(k));k.at({x:.62,y:.795,z:-.2},()=>candles(k))
      k.use('gold',()=>{k.soft(-.24,.24,.795,.83,-.4,-.2,.01);for(const s of [-1,1])k.lathe(s*.15,-.3,[[.05,.83],[.055,.9],[.03,.95],[.01,1]],10);k.lathe(0,-.3,[[.04,.83],[.025,.95],[.07,1.02],[0,1.14]],9)});k.use('linen',()=>{for(const [x,z,t] of [[0,.15,4],[.3,.2,-14],[-.28,.25,12]])k.at({x,y:.798,z,turn:t},()=>k.box(-.11,.11,0,.004,-.15,.15))})
      k.at({z:1.0,turn:180},()=>chair(k,{wood:'oak',cover:'#2a6a44',seat:'cloth',arms:true,high:1.25}))});cupboard(X(883)+.03,-.6,90,1.9);k.at({x:X(1045)-.45,z:.85},()=>stove(k,'#3d6a4a'));for(const x of [922,1010])drape(X(x),z0+.05,0,2.1,'#2a6a44',3.1);k.ghost(()=>k.use('cloth','#2a6a44',()=>{const m=(X(883)+X(1045))/2;for(const s of [-1,1])for(const o of [-.24,.24])k.sheet(14,12,(u,v)=>{const y=2.3*v,g=1-.5*Math.exp(-((y-1.15)**2)/.06)+.25*(1-v);return [m+s*(.2+.05*g)+s*(u-.5)*.1,y+.02,split+o+(u-.5)*.26*g*(o<0?-1:1)+.022*sin(u*25)*g]},{both:true})}))})
  // The room of the adjutant on duty, and the way back to the lower hall
  k.zone('last',{ambient:[.12,.1,.08],sky:DAY,sun:SUN,sees:['lower','study','land'],near:['lower','study'],cube:.11,bounce:.7})
  pair('',[X(720),X(868)],{S:[way(778,811)],E:[way(262,298)],W:[way(262,298)],N:[win(742,788),win(806,852)]},{scenes:['hunt','masters'],wall:'scrollgold',ground:'#e6c4a0'},()=>{
    lampAt(7.9,-1.3);k.lamp(7.9,3,-5.6,CANDLE.map(v=>v*1.2),{size:.2,reach:5});k.at({x:7.9,z:-1.5},()=>{table(k,1.5,.9,{wood:'oak',lamp:true});for(const t of [0,180])k.at({z:t?.75:-.75,turn:t},()=>chair(k,{wood:'oak',cover:'#54402c'}))});k.at({x:X(720)+.06,z:-.7,turn:90},()=>settle(k,1.9,'#54402c'));cupboard(X(868)-.03,-.6,-90,1.7)})
  room('',[X(627),X(706),z0,Z(322)],{W:[{a:262,b:300,n:1,spring:2.3}],E:[way(262,298)],N:[win(645,690,{n:2})]},{scenes:['hunt'],wall:'scrollgold',deep:.3})

  // ---- Fourth floor: the passage and the Singers' Hall
  {const a=X(627),b=X(1382),pz=Z(330),sz=Z(338)+.3,top=F+4.4,hx0=X(900),arcs=[930,1040,1150,1260].map(p=>({a:p,b:p+78}))
    k.zone('passage',{ambient:[.13,.11,.085],sky:DAY,sees:['upper','singers','land'],near:['upper','singers'],cube:.12,bounce:.7})
    room('',[a,b,z0,pz],{W:[{a:262,b:300,n:1,spring:2.3}],N:[640,740,840,940,1040,1140,1240].map(p=>win(p,p+72,{n:3,s:.14})),E:[win(262,312)],S:[{a:846,b:878,n:1,spring:2.3},...arcs.map(q=>({...q,n:2,s:.26,sill:.95,spring:2.35}))]},{y:F,top,wood:false,dado:1,low:'scrollblue',wall:'scrollgreen',scenes:['hermit','redknight','bloodsnow'],ground:'#7c2426',surface:'carpet',deep:.3,ceiling:{step:1.6,field:'scrollred',fieldInk:[.7,.6,.5],along:'z'}})
    for(const x of [2.5,8,13.5,19,24.5,30])k.at({x,y:top,z:(z0+pz)/2},()=>corona(k,[[.5,-1.3,8]],0,{power:3,reach:7}))
    k.zone('singers',{ambient:[.12,.098,.07],sky:DAY,sun:SUN,sees:['passage','upper','land'],near:['passage'],cube:.13,bounce:.75})
    const x0=X(720),y=F,T=F+5.4,ridge=F+8.3,inset=2.9,stage=X(806),mid=(sz+z1)/2,o={dado:1.15,low:'scrollred',wall:'scrollgold',band:'scrollblue',frieze:.6,deep:.4,soffit:'scrollred'}
    floor('#e6c4a0',y,stage,b,sz,z1,'parquet');const q=p=>X(p)
    side(k,[x0,z1],[b,z1],y,T,[850,962,1074,1186,1298].map(p=>({from:q(p)-x0,to:q(p+66)-x0,sill:1.05,spring:3.0,n:3,s:.2,glass:1,seat:'#9a2630'})),{...o,scenes:['redknight','hermit','kundry','bloodsnow','grail','swanboat']})
    side(k,[b,z1],[b,sz],y,T,[{from:z1-mid-1.9,to:z1-mid+1.9,sill:.12,spring:2.7,n:3,s:.3,glass:1}],{...o,scenes:['grail','farewell']})
    side(k,[b,sz],[x0,sz],y,T,[...arcs.map(p=>({from:b-q(p.b),to:b-q(p.a),sill:.95,spring:2.35,n:2,s:.26})),{from:b-q(878),to:b-q(846),n:1,spring:2.3}],{...o,tall:2.9,scenes:['bloodsnow','kundry','redknight']})
    // The gallery above the arches on the northern side
    k.use('oak',[.8,.62,.45],()=>{k.box(stage,b,T-1.35,T-1.15,sz,sz+.95);for(let x=stage+.4;x<b;x+=1.75){k.pipe([[x,T-2.2,sz+.05],[x,T-1.75,sz+.25],[x,T-1.35,sz+.8]],.09,7,{round:.3})}});balustrade(k,[stage,T-1.15,sz+.85],[b,T-1.15,sz+.85],{h:.8,surface:'gold',step:.38,r:.045,ends:false})
    // The stage, its three arches and the forest of the Grail
    k.use('oakfloor',[.9,.8,.7],()=>{for(let i=0;i<4;i++){const h=.16*(i+1),e=stage+.3*(3-i);k.box(x0,e+.02,y+h-.16,y+h,sz,z1,{skip:'yxzZ'})}});on(k,[stage-.5,sz],[stage-.5,z1],y+.64,l=>{const bs=bays(.25,l-.25,3,.5),sp=2.35,r=(bs[0][1]-bs[0][0])/2;k.use('scrollgold',()=>{arches(k,bs,sp,sp+r,.5,{back:true,rim:.07});for(const z of [0])k.quad([0,sp+r,z],[l,sp+r,z],[l,T-y-.64,z],[0,T-y-.64,z]);k.quad([l,sp+r,-.5],[0,sp+r,-.5],[0,T-y-.64,-.5],[l,T-y-.64,-.5]);for(let i=1;i<3;i++)k.box(bs[i-1][1],bs[i][0],sp,sp+r,-.5,0);for(const [p,s] of [[0,.25],[l-.25,l]])k.box(p,s,0,sp+r,-.5,0)});for(let i=1;i<3;i++)column(k,(bs[i-1][1]+bs[i][0])/2,-.25,0,sp,.22,{ink:'#4a2c30'});k.use('gold',()=>{for(const h of [sp+r+.1,sp+r+.5])k.box(0,l,h,h+.05,0,.05)});k.use('starry',()=>k.quad([0,sp+r+.6,.02],[l,sp+r+.6,.02],[l,T-y-.7,.02],[0,T-y-.7,.02]))})
    unrolled(k,'forest',z1-sz,4,20,10,(u,v)=>{const s=(u-.5)*2;return [x0+.05+1.1*s**4,y+.6+4.3*v,z1-(z1-sz)*u]},{sharp:1.8});k.use('oak',[.6,.48,.36],()=>k.quad([x0,y+5,sz],[stage,y+5,sz],[stage,y+5,z1],[x0,y+5,z1]));k.lamp(x0+2.2,y+4.3,mid-2.5,[3.2,2.6,1.7],{size:.3,reach:8});k.lamp(x0+2.2,y+4.3,mid+2.5,[3.2,2.6,1.7],{size:.3,reach:8})
    // The coffered ceiling with the signs of the zodiac
    const slope=(p,s,h,t,n,m)=>{k.use('scrollred',[.62,.5,.4],()=>k.sheet(n,m,(u,v)=>[x0+(b-x0)*(s>0?1-u:u),h+(t-h)*v,p+(s>0?-1:1)*inset*v]));k.use('oak',[.7,.54,.38],()=>{for(let i=0;i<=n;i++){const x=min(b-.08,max(x0+.08,x0+(b-x0)*i/n));k.pipe([[x,h-.02,p],[x,t-.05,p+(s>0?-1:1)*inset]],.09,5,{caps:false})}for(const v of [.03,.5,.97])k.box(x0,b,h+(t-h)*v-.14,h+(t-h)*v+.02,p+(s>0?-1:1)*inset*v-.09,p+(s>0?-1:1)*inset*v+.09)})}
    slope(z1,1,T,ridge,16,4);slope(sz,-1,T,ridge,16,4);beams(k,x0,b,sz+inset,z1-inset,ridge,{step:1.86,along:'z',field:'starry',fieldInk:[.8,.75,.7],high:.3,wide:.24,ink:[.7,.54,.38]});for(const x of [x0,b])for(const s of [1])k.use('scrollblue',()=>{const P=(z,h)=>[x,h,z],l=[P(z1,T),P(sz,T),P(sz+inset,ridge),P(z1-inset,ridge)];x===x0?k.quad(...l):k.quad(l[1],l[0],l[3],l[2])})
    for(const s of [-1,1])k.at({x:b-.02,y:T+.95,z:mid+s*1.25,turn:-90},()=>{for(const c of [-.48,.48]){k.at({x:c},()=>{const i=k.signs.push({text:'',w:.8,h:1.5,kind:'stained',border:false,glow:true})-1;k.ghost(()=>k.use('sign:'+i,()=>k.quad([-.4,-.75,.02],[.4,-.75,.02],[.4,.75,.02],[-.4,.75,.02],{uv:[0,0,1,1],cut:9})));k.use('gold',()=>frame(k,-.47,.47,-.82,.82,.08,.06))})}})
    for(const x of [11.5,18,24.5,31])k.at({x,y:ridge,z:mid},()=>corona(k,[[1.15,-3.7,20],[.75,-2.95,12]],0,{power:8,reach:13}))
    for(let x=11;x<33;x+=5.2)for(const z of [sz+1.5,z1-1.4])k.at({x:x+(z>0?1.2:0),y,z},()=>candelabrum(k,2.7,10,{power:1.1}))}

  // ---- What one sees from the windows is the measured land of src/walks/land.js. The corner of the Palas between south and east joins the two.
  k.zone('land',{sees:[],open:true})

  const done=k.done();done.sky={sun:SUN.to,zenith:'#3c74b4',horizon:'#b4cfe0',glow:'#ffe2b0',cloud:.5,stars:0};done.start={at:[-3,0,7.5],to:[-5.5,1.7,-2]};return done

  // ---- Things that stand in several rooms
  function stove(k,ink,h=2.6){k.use('tiles',ink,()=>{k.soft(-.38,.38,.12,.95,-.33,.33,.03);k.lathe(0,0,[[.34,.95],[.3,1.05],[.3,h-.5],[.36,h-.42],[.3,h-.34],[.1,h-.05],[.06,h],[0,h+.06]],8)});k.use('paint','#d9c08a',()=>{k.soft(-.42,.42,.88,.97,-.37,.37,.02);k.soft(-.42,.42,0,.13,-.37,.37,.02)});k.use('dark',()=>k.box(-.13,.13,.3,.6,.33,.345));k.use('gold',()=>k.at({z:.335},()=>frame(k,-.17,.17,.26,.64,.04,.02)))}
  function stool(k,ink){k.use('oak',()=>{for(const x of [-.2,.2])for(const z of [-.16,.16])k.lathe(x,z,[[.03,0],[.025,.38]],6);k.soft(-.25,.25,.36,.42,-.21,.21,.015)});k.use('cloth',ink,()=>k.soft(-.25,.25,.41,.51,-.21,.21,.045,3))}
  function candles(k,n=5){k.use('gold',()=>{k.lathe(0,0,[[.08,0],[.03,.05],[.02,.3],[.035,.33]],9);for(let i=0;i<n-1;i++){const a=i/(n-1)*2*PI;k.pipe([[0,.2,0],[.09*cos(a),.17,.09*sin(a)],[.13*cos(a),.27,.13*sin(a)]],.007,4,{round:.05})}});const c=[[0,.33,0],...Array.from({length:n-1},(_,i)=>{const a=i/(n-1)*2*PI;return [.13*cos(a),.27,.13*sin(a)]})];k.use('paint','#f4ecd6',()=>{for(const [x,y,z] of c)k.cyl(x,z,.009,y,y+.13,5)});k.ghost(()=>k.use('glow',[4,2.9,1.6],()=>{for(const [x,y,z] of c)k.lathe(x,z,[[0,y+.13],[.008,y+.15],[0,y+.185]],5)}))}
  function cupboard(x,z,turn,w){k.at({x,z,turn},()=>{k.use('oak',[.78,.6,.44],()=>{k.soft(-w/2,w/2,0,1,0,.55,.02);k.soft(-w/2+.06,w/2-.06,1,2.2,0,.42,.02);k.soft(-w/2-.02,w/2+.02,2.2,2.32,0,.5,.02);for(let i=0;i<3;i++){frame(k,-w/2+.05+i*(w-.1)/3,-w/2+(i+1)*(w-.1)/3,.12,.88,.06,.025,.55);frame(k,-w/2+.1+i*(w-.2)/3,-w/2+.05+(i+1)*(w-.2)/3,1.1,2.12,.06,.025,.42)}for(let i=0;i<=6;i++)k.lathe(-w/2+.05+i*(w-.1)/6,.25,[[.04,2.32],[.025,2.45],[0,2.6]],6)});for(let i=0;i<3;i++)k.at({x:-w/2+.075+(i+.5)*(w-.2)/3+.02,y:1.61,z:.425},()=>picture(k,'saga',(w-.2)/3-.16,.8,{scene:['contest','potion','swanboat'][i],rim:0}))})}
  function dragon(){k.use('marble','#3c5a44',()=>k.soft(-.38,.38,0,.07,-.19,.19,.02));k.use('gold',()=>{k.pipe([[-.3,.09,.05],[-.16,.13,-.08],[0,.11,.06],[.13,.16,-.03],[.16,.34,0],[.06,.42,0]],t=>.028+.03*sin(PI*min(1,t*1.1)),8,{round:.08});k.pipe([[.07,.42,0],[-.02,.4,0]],t=>.035-.02*t,7);for(const s of [-1,1])k.sheet(5,3,(u,v)=>[.1+.2*u,.24+.24*v*(1-u*.5)+.05*u,s*(.03+.13*v)],{both:true});k.pipe([[-.16,.1,.02],[-.14,.3,.02]],.022,6);k.pipe([[-.08,.14,-.02],[-.13,.3,.01]],.022,6);k.lathe(-.13,.01,[[.035,.28],[.05,.42],[.03,.5]],8);k.ball(-.13,.56,.01,.038,8);k.pipe([[-.12,.46,.02],[-.02,.52,.03],[.04,.58,.03]],.014,5);k.pipe([[-.1,.68,.03],[.1,.38,.03]],.006,5)})}
  function bigSwan(k){k.use('oak',()=>k.lathe(0,0,[[.3,0],[.3,.08],[.16,.16],[.14,.5],[.26,.6],[.28,.66]],12));k.use('paint','#f6f3ea',()=>{k.at({y:.92,size:[1,1,.7]},()=>k.ball(0,0,0,.4,16,.27));k.pipe([[.3,.95,0],[.5,1.15,0],[.42,1.45,0],[.52,1.62,0],[.64,1.56,0]],t=>.09-.05*t,10,{round:.16});for(const s of [-1,1])k.sheet(9,5,(u,v)=>[.28-.85*u,.86+.4*v*sin(PI*(.15+u*.8))+.1*u,s*(.24+.08*v)],{both:true})});k.use('paint','#d9772e',()=>k.pipe([[.63,1.565,0],[.74,1.53,0]],t=>.026-.018*t,6));k.use('leaves',()=>{for(let i=0;i<9;i++)k.ball(-.05+.28*(next()-.5),1.24+.16*next(),.24*(next()-.5),.09,6)});k.use('paint','#d46a7c',()=>{for(let i=0;i<9;i++)k.ball(-.05+.32*(next()-.5),1.34+.14*next(),.28*(next()-.5),.035,6)})}
}
