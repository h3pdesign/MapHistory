import {spot} from './timber.js'
import {DARK,IRON,PAVING,PLAIN} from './kit.js'

// The two domes of the Reichstag, both in the building's own axes: u east, v south.
/** Wallot's dome of steel and glass over the plenary hall, 1894 to the 1950s: four curved sides on a rectangle, lantern and crown. */
export function oldDome(k,m,{at,L,W,four,wall,cornice,lid,item,u,up,when,STONE,TRIM,GOLD,FIRE,RUIN,PLAINLY}){
  const {loose,block}=m,U=-2,HU=13.6,HV=15.75,IN=8.65,Y=44.8,H=10.2,N=8,inset=q=>IN*q**1.55,tops=(a,b)=>Math.min(1,((a-Math.abs(b))/IN)**(1/1.55))
  item(['Dome of 1894','Kuppel von 1894'],['Steel and glass over the plenary hall. The fire of 1933 burned the hall out. The dome lost its glass but stood until its remains were blown up in the 1950s.','Stahl und Glas über dem Plenarsaal. Der Brand von 1933 zerstörte den Saal. Die Kuppel verlor ihr Glas, blieb aber stehen, bis ihre Reste in den 1950er Jahren gesprengt wurden.'],()=>u(when(0,PLAINLY-1),()=>{
    // Drum with small square windows between pilasters.
    for(const [d,f] of four(U-14.6,U+14.6,-16.5,16.5)){
      const n=d==='e'||d==='w'?7:6,e=f.long/n,cs=Array.from({length:n},(_,i)=>(i+.5)*e);wall(f,31,Y,cs.map(c=>[f.at(c),38.7,'rect',1.5,1.6,.5,'pane']));cornice(f,41.9,.7,.5,[1,1],0,f.long,false);cornice(f,44.2,.7,.55,[1,1],0,f.long,false)
      loose(TRIM,PLAIN,()=>{block(f,-.3,f.long+.3,35.6,36.2,.3);for(let i=0;i<=n;i++){const c=Math.min(f.long-.4,Math.max(.4,i*e));block(f,c-.4,c+.4,36.2,41.9,.28);block(f,c-.35,c+.35,42.6,44.3,.35)}for(const c of cs){for(const s of [-1,1])block(f,c+s*.95-.16,c+s*.95+.16,38.3,40.8,.16);block(f,c-1.2,c+1.2,40.5,40.9,.24);block(f,c-1.2,c+1.2,38.1,38.5,.24);block(f,c-1.3,c+1.3,42.9,44,.16)}})
    }
    lid(U-14.6,U+14.6,-16.5,16.5,Y-.1,'#24231f',DARK)
    const sides=[['w',HV,HU,(b,q,o)=>at(U-HU+inset(q)-o,b,Y+H*q)],['e',HV,HU,(b,q,o)=>at(U+HU-inset(q)+o,b,Y+H*q)],['n',HU,HV,(b,q,o)=>at(U+b,-HV+inset(q)-o,Y+H*q)],['s',HU,HV,(b,q,o)=>at(U+b,HV-inset(q)+o,Y+H*q)]]
    for(const [,half,,p] of sides){
      const n=half>15?7:6,e=half*2/n,line=(b,o,w,h,to=tops(half,b))=>{for(let i=0;i<N;i++)k.beam(p(b,to*i/N,o),p(b,to*(i+1)/N,o),w,h)}
      const clip=(b,q)=>Math.max(-half+inset(q),Math.min(half-inset(q),b)),pane=(a,b,i)=>up(p(clip(a,i/N),i/N,0),p(clip(b,i/N),i/N,0),p(clip(b,(i+1)/N),(i+1)/N,0),p(clip(a,(i+1)/N),(i+1)/N,0))
      u(when(0,FIRE-1),()=>loose('#6b8292',PLAIN,()=>{for(let i=0;i<N;i++)for(let j=0;j<n;j++)pane(-half+j*e,-half+(j+1)*e,i)}))
      u(when(FIRE,RUIN-1),()=>loose('#4a4d4c',PLAIN,()=>{for(let i=0;i<N;i++)for(let j=0;j<n*3;j++)if((i*7+j*13+(j*j)%11)%10<4)pane(-half+j*e/3,-half+(j+1)*e/3,i)}))
      loose('#b9bcb6',PLAIN,()=>{for(let j=0;j<n;j++)for(let i=1;i<5;i++){const b=-half+(j+i/5)*e;if(tops(half,b)>.05)line(b,.03,.07,.08)}for(const q of [.33,.66]){const a=half-inset(q);k.beam(p(-a,q,.03),p(a,q,.03),.1,.1)}})
      const ribs=()=>{for(let j=1;j<n;j++)line(-half+j*e,.12,.42,.34);k.beam(p(-half,0,.1),p(half,0,.1),.5,.45);k.beam(p(-half+IN,1,.1),p(half-IN,1,.1),.5,.45);for(let i=0;i<N;i++){const a=half-inset(i/N),b=half-inset((i+1)/N);k.beam(p(-a,i/N,.05),p(-b,(i+1)/N,.05),.5,.45)}}
      u(when(0,FIRE-1),()=>loose(GOLD,PLAIN,ribs));u(when(FIRE,PLAINLY-1),()=>loose('#6d6350',IRON,ribs))
      // The band of ornament in the middle of each side.
      u(when(0,RUIN-1),()=>loose(TRIM,PLAIN,()=>{line(0,.25,1.5,.3);for(let i=1;i<8;i++)k.beam(p(-.5,i/8,.45),p(.5,i/8,.45),.6,.3);k.beam(p(-1.1,.97,.5),p(1.1,.97,.5),1.5,1.1)}))
    }
    // Platform, lantern of open arches, gilded crown.
    const top=(h,y0,y1,ink=TRIM)=>u({ink,kind:PLAIN},()=>k.solid([L(U-h,h),L(U+h,h),L(U+h,-h),L(U-h,-h)],y0,y1)),[x,z]=L(U,0)
    u({ink:TRIM,kind:PLAIN},()=>k.solid([L(U-HU+IN,HV-IN),L(U+HU-IN,HV-IN),L(U+HU-IN,-HV+IN),L(U-HU+IN,-HV+IN)],Y+H-.1,Y+H+.7));top(4.9,55.6,57);top(4.3,57,59.6);top(4.7,59.6,60)
    for(const [,f] of four(U-2.4,U+2.4,-2.4,2.4)){const c=f.long/2;loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*1.75-.65,c+s*1.75+.65,60,66,0,-1.1);block(f,0,f.long,65,66.4,.1,-1.1);m.arch(f,c,64.2,64.2,1.05,.35,.1,8)});loose(TRIM,PLAIN,()=>{block(f,-.3,f.long+.3,66,66.5,.35);for(let q=c-3.8;q<c+3.9;q+=.7)k.beam(spot(f,q,1.6,60),spot(f,q,1.6,60.9),.16,.16);block(f,c-4,c+4,60.9,61.1,1.75,1.45);for(const s of [-1,1]){const [a,b]=f.at(c+s*1.6,.55);k.column(a,b,.26,60,65.6,{n:8})}})}
    for(const a of [-1,1])for(const b of [-1,1]){const [p,q]=L(U+a*3.7,b*3.7);loose(TRIM,PLAIN,()=>{k.column(p,q,.3,60,65.2,{n:8});k.cone(p,q,.55,.55,65.2,65.6,8);k.cone(p,q,.4,.08,65.6,67.6,7);k.beam([p,65.2,q],[x+(p-x)*.5,65.8,z+(q-z)*.5],.3,.3)})}
    const crown=()=>{for(const [r0,r1,y0,y1] of [[3.1,2.9,66.4,67],[2.9,1.9,67,68.4],[1.9,1.25,68.4,70.2],[1.25,1.1,70.2,71.4],[1.5,1.3,71.4,72],[1.3,.7,72,72.7],[.5,.85,72.7,73.5],[.85,.4,73.5,74.4],[.35,.05,74.4,76]])k.cone(x,z,r0,r1,y0,y1,12);for(let i=0;i<8;i++){const t=i*.785,q=(r,y)=>[x+Math.cos(t)*r,y,z+Math.sin(t)*r];k.beam(q(3,66.9),q(2,68.5),.3,.3);k.beam(q(2,68.5),q(1.3,71.4),.26,.26)}}
    u(when(0,FIRE-1),()=>loose(GOLD,PLAIN,crown));u(when(FIRE,RUIN-1),()=>loose('#8a7440',PLAIN,crown))
  }))
}

/** Foster's dome: 24 ribs and 17 rings, two ramps that wind up against each other and the cone of mirrors. The panes are left out but for their edges. */
export function glassDome(k,m,{L,item,u,when,NOW}){
  const {loose}=m,[x,z]=L(-6.5,0),Y=31.1,H=23.2,R=20,T=H/Math.sqrt(1-1/16),r=y=>R*Math.sqrt(Math.max(0,1-(y/T)**2)),p=(t,q,y)=>[x+Math.sin(t)*q,Y+y,z-Math.cos(t)*q],TAU=Math.PI*2
  item(['Glass dome','Glaskuppel'],['By Norman Foster, open since 1999: 40 metres wide, with 24 ribs of steel. Two ramps of 230 metres wind up to a platform. The panes are drawn only by their edges, so that the inside can be seen.','Von Norman Foster, seit 1999 offen: 40 Meter breit, mit 24 Rippen aus Stahl. Zwei Rampen von 230 Metern winden sich zu einer Plattform hinauf. Von den Scheiben sind nur die Kanten gezeichnet, damit man das Innere sieht.'],()=>u(when(NOW,1e4),()=>{
    const rows=17,y=i=>H*Math.sin(i/rows*1.22)/Math.sin(1.22)
    u({ink:'#e4e6e4',kind:PLAIN,loose:'roof'},()=>{for(let j=0;j<24;j++)for(let i=0;i<rows;i++)k.beam(p(j/24*TAU,r(y(i)),y(i)),p(j/24*TAU,r(y(i+1)),y(i+1)),.16,.4);for(let i=1;i<=rows;i++)for(let j=0;j<48;j++)k.beam(p(j/48*TAU,r(y(i))-.1,y(i)),p((j+1)/48*TAU,r(y(i))-.1,y(i)),.1,.13)})
    // The overlapping lower edge of each row of panes.
    loose('#b4cbd3',PLAIN,()=>{for(let i=1;i<rows;i++)for(let j=0;j<24;j++){const a=(j+.04)/24*TAU,b=(j+.96)/24*TAU,c=y(i),d=c+(y(i+1)-c)*.2;k.quad(p(b,r(c)+.32,c),p(a,r(c)+.32,c),p(a,r(d)+.22,d),p(b,r(d)+.22,d))}})
    u({ink:'#c9c6bd',kind:PLAIN},()=>{k.cone(x,z,R+.5,R+.3,Y-.1,Y+.55,48,{over:false,under:false});k.cone(x,z,R-.5,R-.5,Y,Y+.56,48,{over:false,under:false})})
    u({ink:'#b7b2a6',kind:PAVING},()=>k.lid(Array.from({length:48},(_,i)=>{const [a,,b]=p(-i/48*TAU,R,0);return [a,b]}),Y+.08))
    // Two ramps, half a turn apart.
    const E=17.2,W=2.15,S=96;for(const o of [0,Math.PI]){
      const q=(i,d,h)=>{const e=E*i/S;return p(o+i/S*W*TAU,r(e)-1.1-d,e+h)}
      u({ink:'#dcdad2',kind:PLAIN,loose:true},()=>{for(let i=0;i<S;i++){k.quad(q(i,0,.12),q(i+1,0,.12),q(i+1,1.9,.12),q(i,1.9,.12));k.quad(q(i,1.9,-.18),q(i+1,1.9,-.18),q(i+1,0,-.18),q(i,0,-.18));for(const d of [0,1.9])k.quad(...d?[q(i,d,.42),q(i+1,d,.42),q(i+1,d,-.3),q(i,d,-.3)]:[q(i+1,d,.42),q(i,d,.42),q(i,d,-.3),q(i+1,d,-.3)])}})
      loose('#c8d2d5',IRON,()=>{for(const d of [.05,1.85])for(let i=0;i<S;i++)k.beam(q(i,d,1.15),q(i+1,d,1.15),.07,.07)})
    }
    // Platform, cone of mirrors, ring around the opening.
    u({ink:'#dcdad2',kind:PLAIN},()=>{k.cone(x,z,8.6,8.6,Y+E-.3,Y+E+.1,36)});loose('#c8d2d5',IRON,()=>{for(let j=0;j<36;j++)k.beam(p(j/36*TAU,8.5,E+1.15),p((j+1)/36*TAU,8.5,E+1.15),.07,.07)})
    loose('#cfdbde',PLAIN,()=>{const n=12,q=i=>1.3+6.7*(i/n)**1.7;for(let i=0;i<n;i++)for(let j=0;j<24;j++){const a=(j+.05)/24*TAU,b=(j+.95)/24*TAU,c=(E-.4)*i/n,d=(E-.4)*(i+.93)/n;k.quad(p(b,q(i),c),p(a,q(i),c),p(a,q(i+.93),d),p(b,q(i+.93),d))}})
    loose('#8c999e',IRON,()=>k.cone(x,z,1.1,7.6,Y,Y+E-.4,24))
    loose('#eceeec',PLAIN,()=>{for(let j=0;j<32;j++)k.beam(p(j/32*TAU,5.1,H),p((j+1)/32*TAU,5.1,H),.7,.6)})
  }))
}
