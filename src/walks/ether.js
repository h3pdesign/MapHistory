// The surgical amphitheatre of the Massachusetts General Hospital in Boston on 16 October 1846: a floor under a dome, five steep rows with a stair through the middle and a
// passage behind them, daylight from a lantern and a large window. What is known of the room stands in docs/walks.md.
import {kit,luck} from './kit.js'
import {head} from './romans.js'
import {door} from './decor.js'
import {daylight,line,pierced,ring,shell} from './naves.js'

const {sin,cos,PI,asin,acos,atan2,max,min,abs,round,hypot}=Math
export const about={id:'ether',eye:1.62,pace:1.5,exposure:1.05,walk:{cell:.1,box:[-7.3,7.3,-3.5,7.3],low:-.2,high:4.9,figure:{tall:1.7,step:.3,body:.2}}}
// Radius of the room and of the floor, place of the front wall, rows: how many, how deep and how high each.
const R=7.2,A=2.5,Z=-3.4,ROWS=5,DEEP=.74,UP=.44,AISLE=.52,SPRING=5,RISE=4.6,EYE=1.7
const CREAM=[.74,.7,.59],WALL=[.68,.61,.46],WOOD=[.62,.46,.34]

/** A man of 1846 in frock coat and cravat, who looks along x. sit: on a bench .44 m high. arms: 'work' both hands before him, 'hold' the right one, 'note' as if writing. */
function gentleman(k,{coat='#1d1f25',vest='#4a3f34',legs='#3c3d42',hair='#35261b',skin='#c8987a',sit=false,arms,whiskers=false,bald=false,fine=.7,tall=1,lean=0,eyes='#20140f',cover=false}={}){
  k.at({size:tall},()=>{
    const lift=sit?-.42:0,C=k.hex(coat),V=k.hex(vest),L=k.hex(legs),S=[.85,.84,.8],hem=sit?.86:.5,n=round(30*fine)
    const wide=y=>{const t=[[.5,.215],[.86,.19],[1.0,.168],[1.2,.198],[1.34,.19],[1.42,.1],[1.47,.06]];let i=1;while(i<t.length-1&&t[i][0]<y)i++;const [a,p]=t[i-1],[b,q]=t[i];return p+(q-p)*max(0,min(1,(y-a)/(b-a)))}
    const over=y=>max(0,y-.9)*lean
    k.use('cloth',[1,1,1],()=>k.sheet(n,round(20*fine),(u,v)=>{const a=(u*2-1)*PI,y=hem+(1.47-hem)*v,r=wide(y)+(y<.95?.008*sin(a*7):0);return [.68*r*cos(a)+over(y),y+lift,-r*sin(a)]},{tint:(u,v)=>{const a=abs(u*2-1)*PI,y=hem+(1.47-hem)*v;return y<.98?(a<.4&&!sit?L:C):a<(y-1.18)*1.5?S:a<.34+(y-1)*.5?V:C}}))
    k.use('dark',()=>k.ball(.062+over(1.42),1.425+lift,0,.032,8,.022))
    k.use('cloth',coat,()=>k.pipe(Array.from({length:9},(_,i)=>{const a=(.3+i/8*1.4)*PI;return [.05*cos(a)+over(1.44)-.005,1.44+lift,-.072*sin(a)]}),.02,6))
    for(const s of [-1,1]){
      k.use('cloth',legs,()=>sit?k.pipe([[0,.52,s*.09],[.3,.53,s*.11],[.4,.5,s*.11],[.43,.36,s*.11],[.37,.1,s*.11]],t=>.084-.024*t,7):k.pipe([[0,.95,s*.085],[.012,.5,s*.085],[0,.07,s*.085]],t=>.082-.024*t,8))
      const f=sit?.34:0;k.use('dark',()=>k.soft(f-.08,f+.19,0,.075,s*(sit?.11:.085)-.045,s*(sit?.11:.085)+.045,.03))
      const o=over(1.1),way=sit?(arms==='note'&&s>0?[[0,1.34,.2],[.04,1.1,.26],[.27,1.12,.1]]:[[0,1.34,s*.2],[.05,1.09,s*.27],[.28,1,s*.14]])
        :arms==='work'?[[0,1.34,s*.2],[.1+o,1.12,s*.25],[.36+o,1.13,s*.09]]:arms==='hold'&&s>0?[[0,1.34,.2],[.1,1.13,.25],[.36,1.28,.12]]:[[0,1.34,s*.2],[-.01,1.08,s*.25],[.08,.86,s*.23]]
      const p=way.map(([x,y,z],i)=>[x+(i?0:over(1.34)),y+lift,z]),[a,b]=p.slice(-2),l=hypot(...b.map((v,i)=>v-a[i])),d=b.map((v,i)=>(v-a[i])/l)
      k.use('cloth',coat,()=>k.pipe([[p[0][0],p[0][1]+.02,p[0][2]*.72],...p],t=>t<.07?.045:.064-.02*t,9))
      k.use('linen',()=>k.pipe([b,b.map((v,i)=>v+d[i]*.025)],.038,8));k.use('skin',skin,()=>k.pipe([b,...[.06,.1,.17].map(q=>b.map((v,i)=>v+d[i]*q))],t=>.033-.017*t*t,7))
    }
    if(cover)k.use('linen',()=>k.sheet(14,16,(u,v)=>{const s=(u-.5)*.62,t=v*1.1;return t<.55?[.1+t*.82,.67-.02*t+.03*cos(s*5)-abs(s)**2*.5,-s]:[.57+.03*sin(u*15),.655-(t-.55)*.95-abs(s)**2*.4,-s*(1+(t-.55)*.3)]},{both:true}))
    head(k,1.6+lift,{skin,hair,beard:whiskers,bald,fine:max(.55,fine),eyes,x:over(1.6)})
  })
}
const toward=(k,x,y,z,[tx,tz],draw)=>k.at({x,y,z,turn:atan2(-(tz-z),tx-x)*180/PI},draw)

export function build(){
  const k=kit({grid:.42}),next=luck(1846),pick=l=>l[next()*l.length|0]
  k.zone('room',{ambient:[.12,.12,.12],cube:.14,bounce:.9})
  // A piece of a ring: the angle a runs from +z to +x. Top faces look up, risers to the middle.
  const P=(r,a,y)=>[r*sin(a),y,r*cos(a)],cut=(r,a,b)=>max(1,Math.ceil(abs(b-a)*r/.42))
  const top=(r0,r1,y,a0,a1,turn=false)=>k.sheet(cut(r1,a0,a1),1,(u,v)=>P(r0+(r1-r0)*(turn?1-v:v),a1+(a0-a1)*u,y))
  const riser=(r,y0,y1,a0,a1,out=false)=>k.sheet(cut(r,a0,a1),max(1,Math.ceil((y1-y0)/.5)),(u,v)=>P(r,out?a0+(a1-a0)*u:a1+(a0-a1)*u,y0+(y1-y0)*v))
  const halves=(r,draw)=>{const g=asin(AISLE/r);draw(g,PI/2);draw(-PI/2,-g)}

  const E=acos(Z/R)
  k.use('oakfloor',[.72,.62,.52],()=>k.quad([-R,0,R],[R,0,R],[R,0,Z-.3],[-R,0,Z-.3]))
  k.use('mahogany',WOOD,()=>{riser(R-.03,0,.2,PI/2,E);riser(R-.03,0,.2,-E,-PI/2);for(const [a,b] of [[-6.3,-5.15],[-4.05,4.05],[5.15,6.3]])k.box(a,b,0,.2,Z,Z+.03)})
  // The rows: riser and parapet of painted wood with a rail, the boards behind, a bench.
  for(let i=0;i<ROWS;i++){
    const r=A+i*DEEP,y=(i+1)*UP
    halves(r,(a,b)=>{
      k.use('paint',CREAM,()=>{riser(r,y-UP,y+.34,a,b);riser(r+.045,y,y+.34,a,b,true)})
      k.use('oakfloor',[.66,.56,.46],()=>top(r,r+DEEP,y,a,b))
      k.use('mahogany',WOOD,()=>{top(r-.025,r+.075,y+.37,a,b);riser(r-.025,y+.335,y+.37,a,b);riser(r+.075,y+.335,y+.37,a,b,true);top(r+.5,r+DEEP,y+.44,a,b);riser(r+.5,y+.4,y+.44,a,b)})
      k.use('paint',CREAM,()=>riser(r+.54,y,y+.4,a,b))
    })
    // Cheeks beside the stair, and the ends of the rows.
    k.use('paint',CREAM,()=>{for(const s of [-1,1]){const z0=r*cos(asin(AISLE/r)),z1=z0+DEEP;k.box(s*AISLE,s*(AISLE+.05),y-UP,y+.34,z0,z1);k.quad(...(s>0?[[r+DEEP,0,0],[r,0,0],[r,y+.34,0],[r+DEEP,y+.34,0]]:[[-r,0,0],[-r-DEEP,0,0],[-r-DEEP,y+.34,0],[-r,y+.34,0]]))}})
    k.use('mahogany',WOOD,()=>{for(const s of [-1,1])k.box(s*r,s*(r+DEEP),y+.335,y+.37,-.03,.06)})
    k.use('oakfloor',[.7,.6,.5],()=>{for(const [q,h] of [[0,y-UP/2],[DEEP/2,y]])k.box(-AISLE,AISLE,h-UP/2,h,r+q-.02,r+q+DEEP/2,{skip:'yZ'})})
  }
  // The passage behind the last row.
  const B=A+ROWS*DEEP,H=(ROWS+1)*UP
  halves(B,(a,b)=>{k.use('paint',CREAM,()=>{riser(B,H-UP,H+.5,a,b);riser(B+.045,H,H+.5,a,b,true)});k.use('mahogany',WOOD,()=>{top(B-.025,B+.075,H+.53,a,b);riser(B-.025,H+.495,H+.53,a,b);riser(B+.075,H+.495,H+.53,a,b,true)})})
  k.use('oakfloor',[.66,.56,.46],()=>{halves(B,(a,b)=>top(B,R,H,a,b));k.box(-AISLE,AISLE,H-UP,H-UP/2,B-.02,B+DEEP/2,{skip:'yZ'});k.box(-AISLE,AISLE,H-UP/2,H,B+DEEP/2,R,{skip:'yZ'})})
  k.use('paint',CREAM,()=>{for(const s of [-1,1])k.quad(...(s>0?[[R,0,0],[B,0,0],[B,H+.5,0],[R,H+.5,0]]:[[-B,0,0],[-R,0,0],[-R,H+.5,0],[-B,H+.5,0]]))})
  k.use('mahogany',WOOD,()=>{for(const s of [-1,1])k.box(s*B,s*R,H+.495,H+.53,-.03,.06)})

  // Walls, cornice, dome and lantern
  k.use('plaster',WALL,()=>riser(R,0,SPRING,-E,E))
  const win={a:R-1.55,b:R+1.55,sill:5.2,spring:5.3},doors=[-5.05,4.15].map(x=>({a:R+x,b:R+x+.9,sill:0,spring:2.1,q:0})),F=line([-R,Z],[R,Z])
  k.use('plaster',WALL,()=>pierced(k,F,{u0:0,u1:2*R,y0:0,y1:SPRING+RISE,holes:[win,...doors],deep:.3,n:18}))
  k.use('glow',[1.5,1.6,1.75],()=>k.box(-1.7,1.7,5.1,7,Z-.24,Z-.22));k.use('paint',CREAM,()=>{for(const a of [0,1,2,3,4])k.at({y:5.3,z:Z-.16,tip:a*45},()=>k.box(0,1.62,-.03,.03,-.03,.03));k.box(-1.55,1.55,5.2,5.28,Z-.2,Z+.06)
    k.pipe(Array.from({length:13},(_,i)=>[.75*cos(i/12*PI),5.3+.75*sin(i/12*PI),Z-.16]),.03,6)})
  k.use('paint',CREAM,()=>{for(const [o,y0,y1] of [[.16,SPRING-.06,SPRING],[.11,SPRING-.16,SPRING-.06],[.05,SPRING-.28,SPRING-.16]]){riser(R-o,y0,y1,-E,E);k.box(-R,R,y0,y1,Z,Z+o)}
    k.sheet(40,1,(u,v)=>P(R-.16*(1-v),(-E+2*E*u),SPRING))})
  const end=acos(EYE/R),yTop=SPRING+RISE*sin(end)
  k.use('plaster',[.76,.71,.59],()=>shell(k,0,0,t=>R*cos(end*t),t=>SPRING+RISE*sin(end*t),{n:56,m:14}))
  k.use('paint',CREAM,()=>{for(let i=0;i<16;i++){const a=(i+.5)/16*2*PI;if(R*cos(a)<Z)continue;k.pipe(Array.from({length:12},(_,j)=>{const t=end*j/11;return [(R*cos(t)-.02)*sin(a),SPRING+RISE*sin(t),(R*cos(t)-.02)*cos(a)]}),.045,5,{caps:false})}
    k.pipe(Array.from({length:49},(_,i)=>P(EYE,i/24*PI,yTop)),.09,7,{caps:false})
    for(let i=0;i<12;i++){const a=i/6*PI;k.at({x:EYE*sin(a),z:EYE*cos(a),turn:a*180/PI},()=>k.box(-.05,.05,yTop,yTop+1.5,-.06,.04))}
    k.pipe(Array.from({length:49},(_,i)=>P(EYE,i/24*PI,yTop+.75)),.025,5,{caps:false});k.sheet(36,4,(u,v)=>P(EYE*(1-v)+.001,-u*2*PI,yTop+1.5+.35*sin(v*PI/2)))})
  k.use('glow',[1.5,1.62,1.8],()=>k.sheet(36,1,(u,v)=>P(EYE+.05,-u*2*PI,yTop+1.5*v)))
  daylight(k,0,yTop+.5,0,[36,36,36.5],{size:2.4,reach:24});daylight(k,0,5.9,Z+.45,[11,11.3,12],{size:1.8,reach:16})
  for(const x of [-4.6,4.6])k.at({x,z:Z-.12},()=>door(k,.86,2.06,{surface:'paint',ink:CREAM,frameInk:CREAM}))

  // The patient in the operating chair, and those around him
  const at=[0,-.9]
  k.at({x:at[0],z:at[1],turn:-90},()=>{
    k.use('mahogany',WOOD,()=>{for(const s of [-1,1]){k.pipe([[-.28,0,s*.3],[-.25,.42,s*.3]],.03,7);k.pipe([[.3,0,s*.3],[.28,.42,s*.3]],.03,7);k.soft(-.3,.32,.66,.71,s*.32-.04,s*.32+.04,.02);k.pipe([[.24,.42,s*.32],[.24,.68,s*.32]],.022,6)}k.soft(-.32,.34,.36,.42,-.33,.33,.02)})
    k.use('leather','#6e2b25',()=>k.soft(-.3,.34,.41,.5,-.3,.3,.05));k.at({x:-.27,y:.46,tip:24},()=>k.use('leather','#6e2b25',()=>{k.soft(-.1,.02,0,.78,-.3,.3,.05);k.soft(-.09,.05,.78,.98,-.17,.17,.05)}))
    k.at({x:-.08,y:.1,tip:20},()=>gentleman(k,{sit:true,coat:'#b9b3a4',vest:'#d8d2c2',legs:'#6b6a66',hair:'#4a3322',eyes:null,cover:true,fine:1.2}))
  })
  // John Warren, 68, operates; William Morton holds the globe; others help, feel the pulse or watch.
  toward(k,.62,0,-1.06,[0,-1],()=>{gentleman(k,{coat:'#15161a',vest:'#1f1f22',hair:'#cfcac0',arms:'work',lean:.22,fine:1.3});k.use('steel',()=>k.pipe([[.66,1.13,.06],[.76,1.15,.03]],.006,5))})
  toward(k,-.66,0,-1.16,[0,-.95],()=>{gentleman(k,{coat:'#2c3340',vest:'#8a7a55',hair:'#2a1c13',whiskers:true,arms:'hold',fine:1.3});k.ghost(()=>k.use('glass',[.85,.93,.95],()=>k.ball(.58,1.4,.1,.08,18)));k.use('linen',[.8,.72,.5],()=>k.ball(.58,1.37,.1,.045,8));k.use('brass',()=>{k.pipe([[.64,1.42,.1],[.72,1.42,.08],[.78,1.38,.05]],.011,7);k.cyl(.58,.1,.018,1.47,1.51,10)})})
  const near=[[-.3,-1.75,{coat:'#3a2f2a',hair:'#6d6258',whiskers:true}],[.42,-1.8,{coat:'#23262b',hair:'#8d867b',bald:true}],[1.35,-1.55,{coat:'#33383d',hair:'#3a281a',arms:'work'}],[-1.5,-1.95,{coat:'#1d2126',hair:'#241812'}],[1.5,-.45,{coat:'#4a3a2c',hair:'#7d7468',whiskers:true}]]
  for(const [x,z,more] of near)toward(k,x,0,z,at,()=>gentleman(k,{fine:1,vest:pick(['#4a3f34','#6c6a58','#23252a']),...more}))

  // Table with instruments, basins and jugs, a cabinet behind it
  k.at({x:2.75,z:-2.55},()=>{
    k.use('mahogany',WOOD,()=>{k.soft(-.7,.7,.72,.76,-.36,.36,.015);for(const x of [-.62,.62])for(const z of [-.28,.28])k.lathe(x,z,[[.022,0],[.03,.1],[.024,.4],[.036,.6],[.03,.72]],9)})
    k.use('linen',()=>{k.box(-.62,.12,.76,.766,-.3,.3);k.soft(.5,.66,.76,.84,-.3,-.05,.02)})
    k.use('steel',()=>{for(let i=0;i<6;i++){const x=-.54+i*.1;k.box(x-.007,x+.007,.767,.774,-.02,.22);k.use('dark',()=>k.soft(x-.011,x+.011,.766,.785,-.18,-.02,.006))}k.box(-.02,.06,.768,.772,-.24,.1)});k.use('mahogany',WOOD,()=>k.soft(-.04,.08,.767,.79,.1,.24,.01))
    k.use('lino',[.9,.9,.86],()=>{k.lathe(.34,.1,[[.07,.76],[.16,.83],[.17,.84],[.155,.835],[.06,.775],[0,.77]],22);k.lathe(.38,-.2,[[.05,.76],[.09,.84],[.075,.94],[.045,1],[.055,1.04],[.045,1.03],[.03,1]],18);k.pipe([[.45,.99,-.2],[.51,.95,-.2],[.46,.84,-.2]],.011,6)})
  })
  for(const s of [1])k.at({x:s*1.9,z:Z+.02},()=>{
    k.use('mahogany',WOOD,()=>{k.box(-.55,.55,0,.72,0,.34,{skip:'z'});for(const x of [-.55,.51])k.box(x,x+.04,.72,2,0,.34);k.box(-.55,.55,.72,2,0,.02);k.soft(-.6,.6,2,2.08,0,.38,.02);for(const y of [1.12,1.55])k.box(-.5,.5,y,y+.02,.02,.3);k.box(-.02,.02,.74,2,.3,.335)})
    k.ghost(()=>k.use('glass',[.8,.86,.86],()=>k.box(-.5,.5,.74,2,.318,.322)))
    k.use('steel',()=>{for(let i=0;i<22;i++){const y=[.75,1.16,1.59][i%3],x=-.44+(i/3|0)*.125;k.pipe([[x,y,.12],[x+.02,y+.2+.06*next(),.05]],.006,5)}})
  })
  // The coffin of Padihershef, a mummy from Thebes that stood in this room, in a case against the wall
  k.at({x:-2.75,z:Z+.42,turn:-90},()=>{
    k.use('mahogany',WOOD,()=>{k.soft(-.36,.36,0,.24,-.42,.42,.02);k.soft(-.36,.36,2.16,2.24,-.42,.42,.02);for(const x of [-.34,.3])for(const z of [-.4,.36])k.box(x,x+.04,.24,2.16,z,z+.04)})
    k.ghost(()=>k.use('glass',[.85,.9,.9],()=>k.box(.325,.33,.24,2.16,-.37,.37)))
    const wide=[[0,.17],[.08,.19],[.2,.15],[.55,.19],[.72,.265],[.8,.24],[.84,.15],[.9,.145],[.95,.125],[.98,.09],[.995,.045],[1,.01]],q=v=>{let i=1;while(i<wide.length-1&&wide[i][0]<v)i++;const [a,p]=wide[i-1],[b,r]=wide[i];return p+(r-p)*(v-a)/(b-a)}
    const inks=['#c9a24e','#2f5d6b','#a8452f','#e3d3a0'].map(k.hex)
    k.use('paint',[1,1,1],()=>k.sheet(84,150,(u,v)=>{const a=(u*2-1)*PI,w=q(v);return [w*.62*cos(a)-.04,.26+1.78*v,-w*sin(a)]},{tint:(u,v)=>{const a=abs(u*2-1)*PI;if(v>.82)return v<.965&&a<.85&&v>.845?[.5,.3,.14]:(round(a*9)%2?inks[1]:inks[0]);if(v>.68)return inks[round(v*70)%4];return a<.16?inks[3]:inks[[3,0,3,2,3,1][(round(v*34)+round(a*3))%6]]}}))
    k.use('paint',k.hex('#1b120c'),()=>{for(const s of [-1,1])k.ball(.078,1.895,s*.045,.014,7,.008)})
  })

  // The spectators on the benches: doctors and students
  for(let i=0;i<ROWS;i++){
    const r=A+i*DEEP+.64,y=(i+1)*UP,room=PI/2-asin(AISLE/r)-.12,n=Math.floor(room*r/.66)
    for(const s of [-1,1])for(let j=0;j<n;j++){
      if(next()<[.1,.12,.2,.34,.5][i])continue
      const a=s*(asin(AISLE/r)+.12+(j+.5+.16*(next()-.5))/n*(room-.05)),[x,,z]=P(r,a,0)
      toward(k,x,y,z,[at[0]+.6*(next()-.5),at[1]],()=>gentleman(k,{sit:true,fine:.55,coat:pick(['#1d1f25','#26221f','#2b333d','#3b3029','#1b2420','#40392f','#33363b']),vest:pick(['#4a3f34','#7c7258','#2a2c31','#5c3430','#8b8674']),legs:pick(['#3c3d42','#57534a','#2b2c30','#6c675b']),hair:pick(['#241812','#3b2718','#57391f','#7d7468','#a9a297','#8a5a2c']),skin:pick(['#c8987a','#d1a487','#bd8a6b']),whiskers:next()<.4,bald:next()<.12,arms:next()<.3?'note':undefined,lean:.05+.16*next(),tall:.95+.08*next()}))
    }
  }
  const done=k.done();done.start={at:[-1.9,0,1.15],to:[0,1.15,-1]};return done
}
