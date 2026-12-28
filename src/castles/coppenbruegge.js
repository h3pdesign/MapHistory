import {surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {earlier} from './coppenbrueggeOld.js'
import {ASHLAR,CLOTH,COBBLE,FIELD,GLASS,IRON,LEAVES,outline,PAVING,PLAIN,PLASTER,TILES,WATER,within,WOOD} from './kit.js'

// Drawn by hand on the official survey of Lower Saxony. Heights are metres over 130: the moat lies at 1.05, the court at 2.8 and the
// top of the rampart at about 8. Everything that stands in the court leans against the rampart from inside.
const POOL=1.05,STONE='#9a9484',PALE='#b3aa97',BLACK='#2b2521',WHITE='#f1ede2',GRASS='#66793f',GRAVEL='#a99f8b',TILE='#96604c'
const MOAT=[[-16.3,71],[33.6,78.4],[41,79.7],[60.7,75.1],[72.3,65.1],[74.4,47.5],[72.4,25.1],[54.6,-1.8],[37.5,-17.3],[21.9,-28.6],[13.9,-37.1],[-14.6,-27.8],[-9.3,-19.8],[-17.5,-13],[-36.7,1.7],[-47.7,19.3],[-45.9,39.6],[-33.3,57.8]]
const ISLE=[[36.9,71.1],[-11.9,63.5],[-28.3,54.6],[-39,39.2],[-40.5,19.5],[-29,4.5],[-15.2,-7.9],[-5.3,-14.9],[6.2,-18.2],[21.7,-20],[35.4,-11.6],[48,.5],[67.4,25.1],[69.2,49],[65.9,62.4],[60.2,66.6],[43.8,70.3]]
// The wall between court and rampart, with the court to the left on the way: [x, z, top of the rampart behind it, a point of the grass 5.5 m behind, breast above].
const WALL=[[-6.2,39.4,8.4,-8.5,44.6,.15],[-9.2,37.2,8.5,-13.6,41,.15],[-12,33.6,8.5,-17.4,35.6,.1],[-13,30.6,8.5,-18.6,29,.1],[-11.4,28.2,8.4,-15.6,24.2,.1],[-6.6,24.6,8.1,-10,19.8,.5],[-4.4,22.4,8.05,-8.4,18.2,.9],[1.4,18.1,7.9,-2,13.6,.9],[5.6,14.5,7.8,1.6,10.8,.95],[10,9.8,7.75,5.6,6.6,.95],[12.6,7.4,7.7,12.6,1.8,.95],[16.2,11,7.7,20,7,.2],[18.6,14.6,7.7,23,11.2,.2],[21.4,15.2,7.7,25.4,12.2,.1],[25,17.4,7.75,28.2,12.8,.05],[36.2,26.3,7.85,39.4,21.8,.05],[33.4,30.2,7.85,37.2,26.2,.05],[37.6,34.4,7.9,41.4,30.4,.05],[39.7,36.4,7.95,43.9,32,.05]]
const SOUTH=[[26.4,49.9,8.1,21.8,53.4,.1],[29.2,46.8,8.1,24.6,51.4,.1],[16,43.1,8.15,14.4,48.4,.1],[15.8,41.7,8.2,13.2,47.4,.3],[6,41,8.3,5.4,46.6,.15],[-1,40.3,8.35,-2,46,.15],[-6.2,39.4,8.4,-8.5,44.6,.15]]
const COURT=[...WALL.map(p=>[p[0],p[1]]),[27.9,48.3],...SOUTH.slice(1,-1).map(p=>[p[0],p[1]])]
const HOUSE=[[44.28,31.65],[27.85,48.53],[34.4,54.88],[50.83,38.1]]
const NOW=[1785,1e4]
const near=(line,x,z)=>{let d=Infinity,y=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez))),q=Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z);if(q<d){d=q;y=a[2]+(b[2]-a[2])*t}}return [d,y]}
const yard=x=>2.65+Math.max(0,Math.min(1,(x+5)/35))*.45
// The bridge and the way through the gate lie on one line: metres from the gate, metres to the right.
const D=[.55,.8352],AX=(t,o=0)=>[-1.1+D[0]*t-D[1]*o,-2.3+D[1]*t+D[0]*o],EXIT=17.2
function land(x,z,natural){
  if(within(MOAT,x,z)&&!within(ISLE,x,z))return -.35
  const t=(x+1.1)*D[0]+(z+2.3)*D[1],o=(z+2.3)*D[0]-(x+1.1)*D[1];if(t>-1&&t<EXIT+1&&Math.abs(o)<3.4)return 2.5;if(t>-9&&t<=-1&&Math.abs(o)<3.2)return Math.min(natural,1.9)
  if(within(HOUSE,x,z))return Math.min(natural,near([[44.28,31.65,0],[27.85,48.53,0]],x,z)[0]<4.6?3:7.6)
  const [d,y]=[near(WALL,x,z),near(SOUTH,x,z)].sort((a,b)=>a[0]-b[0])[0],inside=within(COURT,x,z)
  if(inside)return yard(x)
  if(!inside&&d<2.7)return yard(x)
  if(!inside&&d<7)return y-.1
  return natural
}

function more(k,ground,p,data){
  data.around.areas=data.around.areas.filter(a=>a[0]!==1)
  // The trees of the rampart were planted after the palace was gone.
  const young=data.around.trees.filter(([x,z])=>within(ISLE,x,z)&&!bare(x,z));data.around.trees=data.around.trees.filter(([x,z])=>!within(ISLE,x,z))
  const m=carpenter(k,{stone:STONE,trim:PALE,roof:TILE,beam:'#4b3529'}),{block,loose,arch}=m
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),stone=(draw,ink=STONE)=>k.using({ink,kind:FIELD},draw),up=([x,z],y)=>[x,y,z],now=draw=>k.using({span:NOW},draw)
  const grown=(ring,y)=>k.using({ink:'#49584a',kind:WATER,loose:true},()=>k.lid(ring,y,[ISLE]))
  grown(MOAT,POOL)

  /** A retaining wall seen from the court: its face, the breast on it, and the grass behind. holes: openings by number of the piece. */
  const hold=(line,holes={})=>{
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],f=F(a,b),lift=.5*(a[5]+b[5]),l=f.long,foot=1.2
      stone(()=>{front(k,f,[[0,foot],[l,foot],[l,b[2]+lift],[0,a[2]+lift]],holes[i]?.(f)||[])
        const w=.75;k.quad(up(f.at(0),a[2]+lift),up(f.at(l),b[2]+lift),up(f.at(l,-w),b[2]+lift),up(f.at(0,-w),a[2]+lift));k.quad(up(f.at(l,-w),b[2]-.2),up(f.at(0,-w),a[2]-.2),up(f.at(0,-w),a[2]+lift),up(f.at(l,-w),b[2]+lift))})
      loose(GRASS,LEAVES,()=>{const q=[up([a[0],a[1]],a[2]+.02),up([b[0],b[1]],b[2]+.02),up([b[3],b[4]],b[2]-.02),up([a[3],a[4]],a[2]-.02)];k.quad(...q)})
      if(lift>.4)loose(PALE,PLAIN,()=>k.beam(spot(f,-.1,-.36,a[2]+lift+.05),spot(f,l+.1,-.36,b[2]+lift+.05),.92,.14))
    }
  }
  /** Dressed stones around a round arch, and the opening. */
  const gateway=(f,u,y,w,h,{deep=.8,back='open',ink=PALE,rim=.36}={})=>{loose(ink,ASHLAR,()=>arch(f,u,y,y+h-w/2,w/2,rim,.07,14));return [[f.at(u),y,'round',w,h,deep,back]]}

  item(['Court walls','Hofmauern'],['The rampart of 1512 was heaped against the walls of the older castle. What seems to be a retaining wall holds the foundations of the medieval houses on the north, east and west sides.','Der Wall von 1512 wurde gegen die Mauern der älteren Burg geschüttet. In der Stützmauer stecken an der Nord-, Ost- und Westseite die Grundmauern der mittelalterlichen Häuser.'],()=>{
    hold(WALL,{9:f=>gateway(f,3.75,2.72,2.9,3.35)});hold(SOUTH)
    // Buttresses of the 19th century, narrower and flatter towards the top.
    now(()=>{for(const [i,u,w,out,h] of [[11,2.6,1.5,2,6.9],[13,3.3,1.5,2.1,7.1],[16,4.6,.8,.6,7.3],[17,1.3,.8,.6,7.3]]){const f=F(WALL[i],WALL[i+1]),P=(a,o,y)=>spot(f,u+a,o,y),q=w/2,e=q*.78,t=out*.42;k.using({ink:'#b3a689',kind:ASHLAR},()=>{k.quad(P(-q,out,1.9),P(q,out,1.9),P(e,t,h),P(-e,t,h));k.quad(P(q,out,1.9),P(q,0,1.9),P(e,0,h+.3),P(e,t,h));k.quad(P(-q,0,1.9),P(-q,out,1.9),P(-e,t,h),P(-e,0,h+.3));k.quad(P(-e,t,h),P(e,t,h),P(e,0,h+.3),P(-e,0,h+.3))})}
      for(const [i,u] of [[2,3],[4,1.6]]){const f=F(SOUTH[i],SOUTH[i+1]),P=(a,o,y)=>spot(f,u+a,o,y);k.using({ink:'#a59a82',kind:ASHLAR},()=>{k.quad(P(-.6,1.1,1.9),P(.6,1.1,1.9),P(.5,.4,7.2),P(-.5,.4,7.2));k.quad(P(.6,1.1,1.9),P(.6,0,1.9),P(.5,0,7.5),P(.5,.4,7.2));k.quad(P(-.6,0,1.9),P(-.6,1.1,1.9),P(-.5,.4,7.2),P(-.5,0,7.5));k.quad(P(-.5,.4,7.2),P(.5,.4,7.2),P(.5,0,7.5),P(-.5,0,7.5))})}
      // A fence of thin rods along the top.
      loose('#2f3a3c',IRON,()=>{for(const l of [WALL.slice(11),SOUTH])for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],f=F(a,b),n=Math.max(1,Math.round(f.long/2.4)),y=u=>a[2]+(b[2]-a[2])*u/f.long+.1;for(let j=0;j<=n;j++){const u=f.long*j/n;k.beam(spot(f,u,-.9,y(u)),spot(f,u,-.9,y(u)+1.15),.06,.06)}for(const h of [.25,.45,.65,.85,1.1])k.beam(spot(f,0,-.9,y(0)+h),spot(f,f.long,-.9,y(f.long)+h),.025,.025)}})
      // The small window between the buttresses.
      const f=F(WALL[12],WALL[13]);loose('#201d1a',PLAIN,()=>block(f,2,2.35,4.6,5.25,.012,0))
    })
    // Above the way out hangs the coat of arms of 1507 with its stag.
    {const f=F(WALL[8],WALL[9]),c=3.75;loose(PALE,PLAIN,()=>{block(f,c-.62,c+.62,6.45,7.75,.1);block(f,c-.72,c+.72,7.75,7.9,.18);block(f,c-.72,c+.72,6.32,6.45,.16)});loose('#8d8575',PLAIN,()=>{block(f,c-.42,c+.42,6.62,7.6,.14,.09);});loose('#cfc6b2',PLAIN,()=>{const q=(u,y)=>spot(f,c+u,.17,y);k.beam(q(-.2,7.0),q(.16,7.06),.06,.2);k.beam(q(.16,7.06),q(.26,7.3),.06,.09);for(const [a,b,e,d] of [[-.17,6.95,-.2,6.7],[-.1,6.95,-.06,6.7],[.1,6.98,.08,6.7],[.16,6.98,.22,6.72],[.26,7.3,.14,7.52],[.26,7.3,.34,7.52]])k.beam(q(a,b),q(e,d),.05,.05)})}
    // The stump of a wall that once parted two houses.
    stone(()=>{k.solid([[-6.6,24.6],[-3.2,27.4],[-2.4,26.4],[-5.6,23.6]],1.6,5);k.solid([[-6.6,24.6],[-5,25.9],[-4.2,24.9],[-5.6,23.6]],4.9,8.1)})
  })

  /* The gate: two round towers and the wall between them */
  const NORTH=[6.9,-6.45],WEST=[-4.05,2.15],R=4.85,r=3.62,A=[-2.55,-1.35],B=[2.55,-4.35],GF=F(B,A),ringed=(c,q,n=40)=>Array.from({length:n},(_,i)=>{const a=-i/n*6.2832;return [c[0]+Math.sin(a)*q,c[1]-Math.cos(a)*q]})
  /** Dressed frames and iron bars of the small windows in a tower. */
  const grated=(c,q,list)=>{for(const [b,y,w,h] of list){const a=b/57.2958,n=[Math.sin(a),-Math.cos(a)],o=[c[0]+n[0]*q,c[1]+n[1]*q],t=1,f=F([o[0]-n[1]*t,o[1]+n[0]*t],[o[0]+n[1]*t,o[1]-n[0]*t]);loose(PALE,PLAIN,()=>{for(const e of [-1,1])block(f,1+e*(w/2+.1)-.1,1+e*(w/2+.1)+.1,y-.18,y+h+.18,.05,-.2);block(f,1-w/2,1+w/2,y+h,y+h+.18,.05,-.2);block(f,1-w/2,1+w/2,y-.18,y,.05,-.2)});loose('#2f3234',IRON,()=>{for(const e of [-.17,.17])block(f,1+w*e-.02,1+w*e+.02,y,y+h,.0,-.04);for(const e of [.33,.67])block(f,1-w/2,1+w/2,y+h*e-.02,y+h*e+.02,.0,-.04)})}}
  /** The breast on the outer side of a tower, between two bearings. */
  const crown=(c,q,from,to,y0,y1,w=.62)=>{const n=Math.ceil((to-from)/9),e=(i,o)=>{const a=(from+(to-from)*i/n)/57.2958;return [c[0]+Math.sin(a)*o,c[1]-Math.cos(a)*o]};for(let i=0;i<n;i++)k.solid([e(i,q),e(i+1,q),e(i+1,q-w),e(i,q-w)],y0,y1,{under:false})}
  const slits=(c,q,list)=>list.map(([b,y,w,h])=>[b,y,'rect',w,h,.5,'dark'])
  item(['Gun tower','Geschützturm'],['The larger of the two towers beside the gate, almost ten metres wide. From its platform guns covered the bridge and the moat to the north and east.','Der größere der beiden Türme am Tor, fast zehn Meter breit. Von seiner Plattform bestrichen Geschütze die Brücke und den Graben im Norden und Osten.'],()=>{
    // The upper windows of today were keyhole loopholes on the old drawing.
    for(const [span,list] of [[[-1e4,NOW[0]-1],[]],[NOW,[[301.5,6.6,.36,.75],[31.5,6.6,.36,.75]]]])k.using({span},()=>stone(()=>k.solid(ringed(NORTH,R),-1.2,8.45,{out:.35,under:false,top:['#8f887a',PAVING],openings:slits(NORTH,R,[...list,[337.5,2.6,.5,.65]])})))
    stone(()=>{crown(NORTH,R,226,424,8.4,9.45)})
    loose(PALE,PLAIN,()=>crown(NORTH,R+.06,226,424,9.45,9.57,.74));grated(NORTH,R+.2,[[337.5,2.6,.5,.65]])
  })
  item(['Gate tower','Torturm'],['The smaller tower beside the gate. Both towers are only as high as the rampart behind them, a shape made for cannon.','Der kleinere Turm am Tor. Beide Türme sind nur so hoch wie der Wall dahinter, eine Form für die Zeit der Kanonen.'],()=>{
    for(const [span,list] of [[[-1e4,NOW[0]-1],[]],[NOW,[[302.14,5.45,.42,.62],[6.43,5.45,.42,.62]]]])k.using({span},()=>stone(()=>k.solid(ringed(WEST,r,28),.2,8.35,{out:.3,under:false,top:['#8f887a',PAVING],openings:slits(WEST,r,list)})))
    stone(()=>{crown(WEST,r,215,385,8.3,9.4)})
    loose(PALE,PLAIN,()=>crown(WEST,r+.06,215,385,9.4,9.52,.74));now(()=>grated(WEST,r+.09,[[302.14,5.45,.42,.62],[6.43,5.45,.42,.62]]))
    // Ivy hangs from the breast on the outer side.
    now(()=>loose('#4c6236',LEAVES,()=>{for(let i=0;i<150;i++){const b=(248+(i*37%62))/57.2958,low=9.4-(1-Math.abs(i*37%62-30)/34)*(i*53%100)/100*5.2,n=[Math.sin(b),-Math.cos(b)],o=[WEST[0]+n[0]*(r+.1),WEST[1]+n[1]*(r+.1)],e=.42;k.polygon(Array.from({length:6},(_,j)=>{const t=j*1.047+i,q=e*(.7+(i*3+j*5)%5*.12);return [o[0]+n[1]*Math.cos(t)*q,low+Math.sin(t)*q,o[1]-n[0]*Math.cos(t)*q]}))}}))
    // The breast runs on along the outer edge of the rampart.
    stone(()=>{const l=[[-6.6,5],[-9.4,7],[-13.6,12.4]];for(let i=1;i<l.length;i++){const f=F(l[i],l[i-1]);k.solid([f.at(-.1,.35),f.at(f.long+.1,.35),f.at(f.long+.1,-.4),f.at(-.1,-.4)],5.4,8.8)}})
  })
  item(['Gatehouse','Torhaus'],['The only way into the castle. A vaulted passage of about seventeen metres leads through the rampart into the court.','Der einzige Zugang zur Burg. Ein gewölbter Gang von etwa siebzehn Metern führt durch den Wall in den Hof.'],()=>{
    const c=(AX(0)[0]-B[0])*GF.d[0]+(AX(0)[1]-B[1])*GF.d[1],w=2.9,back=F(GF.at(GF.long,-3.2),GF.at(0,-3.2))
    stone(()=>{front(k,GF,[[-.6,.2],[GF.long+.6,.2],[GF.long+.6,8.85],[-.6,8.85]],gateway(GF,c,2.7,w,3.4,{deep:1.1,rim:.42}))
      k.quad(up(GF.at(-.6),8.85),up(GF.at(GF.long+.6),8.85),up(GF.at(GF.long+.6,-.62),8.85),up(GF.at(-.6,-.62),8.85));k.quad(up(GF.at(GF.long+.6,-.62),7.8),up(GF.at(-.6,-.62),7.8),up(GF.at(-.6,-.62),8.85),up(GF.at(GF.long+.6,-.62),8.85))
      front(k,back,[[.3,7.2],[back.long+.4,7.2],[back.long+.4,8.55],[.3,8.55]]);k.quad(up(back.at(.3),8.55),up(back.at(back.long+.4),8.55),up(back.at(back.long+.4,-.55),8.55),up(back.at(.3,-.55),8.55));k.quad(up(back.at(back.long+.4,-.55),7.8),up(back.at(.3,-.55),7.8),up(back.at(.3,-.55),8.55),up(back.at(back.long+.4,-.55),8.55))})
    loose('#a19a8b',PAVING,()=>k.quad(up(GF.at(-1.4,-.5),7.86),up(GF.at(GF.long+1.4,-.5),7.86),up(GF.at(GF.long+1.4,-2.8),7.86),up(GF.at(-1.4,-2.8),7.86)))
    now(()=>{for(const o of [-2.72,-1.56,-.42,.72,1.86]){stone(()=>block(GF,c+o-.34,c+o+.34,8.8,9.42,0,-.62));loose(PALE,PLAIN,()=>block(GF,c+o-.38,c+o+.38,9.42,9.52,.05,-.67))}})
    // A flat field frames the arch, and above it hangs the coat of arms.
    loose(PALE,PLAIN,()=>{block(GF,c-1.98,c+1.98,6.42,6.6,.1);for(const e of [-1,1])block(GF,c+e*1.89-.09,c+e*1.89+.09,2.7,6.42,.08);block(GF,c-.62,c+.62,6.85,7,.12);block(GF,c-.62,c+.62,8.1,8.25,.12);for(const e of [-1,1])block(GF,c+e*.54-.08,c+e*.54+.08,7,8.1,.1)})
    loose('#8e8778',PLAIN,()=>block(GF,c-.46,c+.46,7,8.1,.03));loose('#c2b9a6',PLAIN,()=>{const q=(u,y)=>spot(GF,c+u,.07,y);k.beam(q(-.24,7.42),q(.12,7.48),.07,.2);k.beam(q(.12,7.5),q(.22,7.72),.07,.1);for(const [a,b,e,d] of [[-.2,7.36,-.24,7.1],[-.12,7.36,-.08,7.1],[.06,7.4,.04,7.1],[.12,7.4,.18,7.12],[.22,7.72,.1,7.96],[.22,7.72,.32,7.96],[-.32,7.1,-.34,7.95],[-.34,7.8,-.2,7.98]])k.beam(q(a,b),q(e,d),.06,.05)})
    // Two leaves of iron lattice: one shut, one open against the wall.
    const leaf=(pt,ink='#59646c')=>loose(ink,IRON,()=>{const H=v=>Math.sqrt(Math.max(0,1.42**2-(1.42-v)**2)),top=v=>4.65+H(v),y0=2.85;k.beam(pt(1.42,y0),pt(1.42,top(1.42)),.06,.06);k.beam(pt(0,y0),pt(1.42,y0),.06,.06);k.beam(pt(0,y0),pt(0,4.65),.06,.06);for(let i=0;i<8;i++)k.beam(pt(1.42*i/8,top(1.42*i/8)),pt(1.42*(i+1)/8,top(1.42*(i+1)/8)),.06,.06)
      for(const d of [-1,1])for(let a=-3.6;a<5.2;a+=.36){let from=null,last=null;for(let i=0;i<=16;i++){const v=1.42*i/16,y=y0+a+d*(v-.71)*1.25,ok=y>y0&&y<top(v);if(ok){from??=[v,y];last=[v,y]}else if(from)break}if(from&&last[0]>from[0])k.beam(pt(...from),pt(...last),.03,.03)}})
    now(()=>{leaf((v,y)=>spot(GF,c+1.44-v,-.35,y));leaf((v,y)=>spot(GF,c-1.46-.25*v,.1+v*.97,y))})
    // The passage, seen from inside: both sides, the vault and the paving.
    const cut=outline('round',w,3.35).map(([o,y])=>[o,y+2.7]);k.using({ink:'#8d8475',kind:FIELD},()=>cut.forEach((a,i)=>{const b=cut[(i+1)%cut.length];if(i)for(let t=.4;t<EXIT+.6;t+=2.8){const e=Math.min(t+2.8,EXIT+.7);k.quad(up(AX(t,a[0]),a[1]),up(AX(t,b[0]),b[1]),up(AX(e,b[0]),b[1]),up(AX(e,a[0]),a[1]));k.quad(up(AX(e,a[0]),a[1]),up(AX(e,b[0]),b[1]),up(AX(t,b[0]),b[1]),up(AX(t,a[0]),a[1]))}}))
    loose('#8b8375',COBBLE,()=>k.quad(up(AX(-1,1.45),2.74),up(AX(EXIT+1.2,1.45),2.76),up(AX(EXIT+1.2,-1.45),2.76),up(AX(-1,-1.45),2.74)))
  })

  // The way out has half columns with rings beside it, and a round moulding above them.
  {const f=F(WALL[8],WALL[9]),c=3.75;loose(PALE,PLAIN,()=>{for(const e of [-1,1]){const [x,z]=f.at(c+e*1.68,.08);k.cone(x,z,.27,.24,2.6,2.95,10);k.cone(x,z,.16,.16,2.95,4.45,10);k.cone(x,z,.21,.21,3.65,3.78,10);k.cone(x,z,.17,.27,4.45,4.66,10);block(f,c+e*1.68-.28,c+e*1.68+.28,4.66,4.78,.3)}for(let i=0;i<14;i++){const p=j=>{const a=Math.PI*(1-j/14);return spot(f,c+Math.cos(a)*1.68,.1,4.72+Math.sin(a)*1.68)};k.beam(p(i),p(i+1),.2,.2)}})}

  // The grass over the passage, between the ground on both sides of it.
  loose(GRASS,LEAVES,()=>{for(let t=2.6;t<15;t+=2.1)for(const [a,b] of [[-6.4,0],[0,6.4]]){const y=(e,o)=>{const l=ground(...AX(e,-6.4)),h=ground(...AX(e,6.4));return Math.max(l+(h-l)*(o+6.4)/12.8,6.75)+.04},e=Math.min(15,t+2.1),q=(e,o)=>up(AX(e,o),y(e,o));k.quad(q(t,b),q(t,a),q(e,a),q(e,b));k.quad(q(e,b),q(e,a),q(t,a),q(t,b))}})

  item(['Stone bridge','Steinbrücke'],['A stone bridge has crossed the moat since the 1780s. Before that a wooden drawbridge led to the gate.','Seit den 1780er Jahren führt eine Brücke aus Stein über den Graben. Vorher lag vor dem Tor eine Zugbrücke aus Holz.'],()=>now(()=>{
    const L=27,deck=t=>2.62-.55*Math.min(1,t/16),f=F(AX(0),AX(-L)),arches=[[14.8,3.4]]
    const under=arches.flatMap(([c,w])=>Array.from({length:11},(_,i)=>{const a=Math.PI*(1-i/10);return [c+Math.cos(a)*w/2,.35+Math.sin(a)*1.35]}).flatMap((q,i)=>i?i===10?[q,[q[0],-1.2]]:[q]:[[q[0],-1.2],q]))
    const ring=[[-.6,-1.2],...under,[L,-1.2],[L,deck(L)],[16,deck(16)],[-.6,2.66]]
    stone(()=>k.plate(f.frame(0,0),ring,[],4.6))
    for(const s of [-1,1]){const e=F(AX(0,s*2.3),AX(-L,s*2.3));loose(PALE,ASHLAR,()=>{for(const [c,w] of arches)for(let i=0;i<12;i++){const a=Math.PI*(i+.5)/12,o=s*.04;k.beam(spot(e,c+Math.cos(a)*(w/2+.02),o,.35+Math.sin(a)*1.37),spot(e,c+Math.cos(a)*(w/2+.4),o,.35+Math.sin(a)*1.75),.12,.5)}})
      // The breast walls sink towards the town, rise once more and swing outwards at the end.
      const run=[[1.4,2.09,3.95],[6,2.09,3.9],[10,2.09,3.55],[16,2.09,3.35],[20,2.09,3.25],[22.4,2.15,3.42],[24.4,2.5,3.1],[27.2,3.5,3.05]]
      for(let i=1;i<run.length;i++){const [t0,o0,y0]=run[i-1],[t1,o1,y1]=run[i],a=AX(-t0,s*o0),b=AX(-t1,s*o1),g=F(a,b),l=g.long
        stone(()=>{for(const [q,d] of [[g,1],[F(b,a),-1]])front(k,q,[[0,1.2],[l,1.2],[l,d>0?y1:y0],[0,d>0?y0:y1]],[],.21)});loose(PALE,PLAIN,()=>k.beam(up(a,y0+.07),up(b,y1+.07),.58,.16))}
      const [a,b]=AX(-27.2,s*3.5),[x,z]=AX(-L+2.2,s*1.85);stone(()=>k.solid(ringed([a,b],.42,4),1.2,3.05));loose(PALE,PLAIN,()=>k.solid(ringed([a,b],.5,4),3.05,3.17));loose(PALE,ASHLAR,()=>k.cone(x,z,.42,.12,1.9,2.75,9))}
    loose('#b9b1a0',PLAIN,()=>{for(let t=-1;t<L;t+=2){const q=t+1.94;k.quad(up(AX(-t,.5),deck(t)+.07),up(AX(-t,-.5),deck(t)+.07),up(AX(-q,-.5),deck(q)+.07),up(AX(-q,.5),deck(q)+.07))}})
    loose(GRAVEL,COBBLE,()=>{for(let t=-1;t<L;t+=4){const q=Math.min(L,t+4);k.quad(up(AX(-t,1.9),deck(t)+.05),up(AX(-t,-1.9),deck(t)+.05),up(AX(-q,-1.9),deck(q)+.05),up(AX(-q,1.9),deck(q)+.05))}})
  }))

  item(['Former courthouse, now museum','Ehemaliges Amtsgericht, heute Museum'],['The last large house of the castle, timber-framed and from about 1800. It was the chancery and later the local court, and has been a museum since 1986.','Das letzte große Haus der Burg, ein Fachwerkbau aus der Zeit um 1800. Es war Kanzlei und später Amtsgericht, seit 1986 ist es Museum.'],()=>now(courthouse))
  item(['Low wing','Niedriger Anbau'],['A single storey under a lean-to roof against the southern wall of the court.','Ein einzelnes Geschoss unter einem Pultdach an der südlichen Hofmauer.'],()=>now(annex))
  item(['Portal of 1541','Portal von 1541'],['A walled-up doorway of the early Weser Renaissance, the last trace of the palace that the counts of Spiegelberg built around the court.','Ein vermauertes Portal der frühen Weserrenaissance, letzte Spur des Schlosses, das die Grafen von Spiegelberg um den Hof bauten.'],()=>{
    const f=F(WALL[10],WALL[11]),c=1.9;loose(PALE,PLAIN,()=>{for(const e of [-1,1]){const u=c+e*.95;block(f,u-.2,u+.2,2.6,3.1,.24);block(f,u-.14,u+.14,3.1,5.05,.17);block(f,u-.2,u+.2,5.05,5.22,.24)}block(f,c-1.2,c+1.2,5.55,5.95,.18);block(f,c-1.3,c+1.3,5.95,6.08,.3);block(f,c-1.2,c+1.2,5.22,5.36,.24);arch(f,c,2.8,4.55,.62,.16,.12,10);k.beam(spot(f,c-1.25,.12,6.1),spot(f,c,.12,6.85),.24,.14);k.beam(spot(f,c+1.25,.12,6.1),spot(f,c,.12,6.85),.24,.14);for(let i=0;i<7;i++)block(f,c-.99+i*.3,c-.81+i*.3,5.62,5.86,.24)})
  })
  item(['Café shelter','Unterstand des Cafés'],['A new roof on timber posts between the old walls, open towards the court, for the café of the museum.','Ein neues Dach auf Holzpfosten zwischen den alten Mauern, zum Hof hin offen, für das Café des Museums.'],()=>now(shed))

  /** Windows of two casements with small panes, flush with the timbers. u: their middles. */
  function win(f,list,y,w=.78,h=1.28,bars=[4,4]){return list.flatMap(u=>{loose(WHITE,PLAIN,()=>block(f,u-.045,u+.045,y,y+h,.03,-.12));return m.lights(f,u,y,{n:1,w,h,kind:'rect',deep:.14,over:false,sill:false,frame:[WHITE,.09],bars:[...bars,WHITE]})})}
  /** Timbers: posts at the places given, rails at their heights, left out where a window or a door stands: free [[from, to, low, high]]. */
  function timbers(f,a,b,y0,y1,posts,rails,free=[]){loose(BLACK,PLAIN,()=>{block(f,a,b,y0,y0+.2,.06,-.03);block(f,a,b,y1-.2,y1,.06,-.03);for(const u of posts)block(f,Math.max(a,u-.09),Math.min(b,u+.09),y0+.2,y1-.2,.045,-.03);const p=[a,...posts.filter(u=>u>a+.2&&u<b-.2),b];for(let i=1;i<p.length;i++)for(const y of rails){const c=(p[i]+p[i-1])/2;if(!free.some(q=>c>q[0]&&c<q[1]&&y>q[2]&&y<q[3]))block(f,p[i-1],p[i],y-.075,y+.075,.04,-.03)}})}
  function tiled(a,b,c,d,ink=TILE){k.using({ink,kind:TILES,loose:'roof'},()=>{k.quad(a,b,c,d);k.quad([d[0],d[1]-.14,d[2]],[c[0],c[1]-.14,c[2]],[b[0],b[1]-.14,b[2]],[a[0],a[1]-.14,a[2]])})}
  function courthouse(){
    const [a,b,c,d]=HOUSE,W=F(a,b),E=F(c,d),N=F(b,c),S=F(d,a),base=5.87,mid=9.27,eave=12.1,top=17.6,L=W.long,q=N.long/2,hip=15,TIMBER=[6.5,18.25],GREEN='#6f8a85',DARK='#2f4636'
    // Places read off a straight photograph of the court: windows and posts of both storeys.
    const high=[1.7,3.91,7.1,8.9,12.07,14.01,15.23,17.01,20.14,22.27],low=[7.2,8.9,14.01,15.23,16.95],door=12.07
    const posts=[.12,1.09,2.29,3.3,4.52,5.54,6.5,7.72,8.26,9.56,10.8,11.45,12.68,13.43,14.64,15.82,16.4,17.6,18.5,19.6,20.75,21.74,22.8,23.43],lower=[6.6,7.72,8.26,9.56,10.8,11.45,12.68,13.43,14.64,15.82,16.4,17.5,18.14]
    const plank=(f,u,y,w,h)=>{loose(GREEN,WOOD,()=>{block(f,u-w/2,u+w/2,y,y+h,-.22,-.3);for(let i=0;i<h*4;i++)for(const e of [-1,1])k.beam(spot(f,u+e*w*.46,-.2,y+i*.25),spot(f,u,-.2,Math.min(y+h,y+i*.25+.22)),.03,.03)})}
    // The rubble below, and to the right of the timbers up to the upper storey.
    const hole=[[W.at(8.75),4.25,'rect',.95,.55,.4,'pane'],[W.at(15.3),4.25,'rect',.95,.55,.4,'pane']],slit=[[W.at(19.6),6.9,'rect',.5,1.15,.4,'dark']]
    stone(()=>{front(k,W,[[0,1.5],[L,1.5],[L,mid],[TIMBER[1],mid],[TIMBER[1],base],[TIMBER[0],base],[TIMBER[0],mid],[0,mid]],[...hole,...slit]);for(const f of [N,S,E])front(k,f,[[0,1.5],[f.long,1.5],[f.long,8.1],[0,8.1]]);front(k,N,[[0,8.1],[N.long,8.1],[N.long,mid],[0,mid]])})
    loose('#33383b',IRON,()=>{for(let i=0;i<4;i++)block(W,19.42+i*.12,19.45+i*.12,6.9,8.05,-.05,-.1);for(let i=1;i<5;i++)block(W,19.35,19.85,6.88+i*.23,6.92+i*.23,-.05,-.1)})
    const back=posts.map(u=>L-u).reverse(),rear=[1.7,4.6,7.1,9.4,14.2,16.4,18.9,21.6],way=L/2-.1
    k.using({ink:WHITE,kind:PLASTER},()=>{
      front(k,W,[[TIMBER[0],base],[TIMBER[1],base],[TIMBER[1],mid],[L,mid],[L,eave],[0,eave],[0,mid],[TIMBER[0],mid]],[...win(W,low,6.88),...win(W,[door],8.22,.82,.5,[4,2]),...m.pane(W,door,5.9,1.02,2.05,{back:'dark',bars:null,frame:0,deep:.24}),...win(W,high,10.38)])
      front(k,E,[[0,8.1],[L,8.1],[L,eave],[0,eave]],[...win(E,rear,10.38),...m.pane(E,way,8.2,1.1,2.1,{back:'door',bars:null,frame:0,deep:.2})])
      const slope=(eave-top)/q*-1,at=(hip-eave)/slope
      front(k,N,[[0,mid],[N.long,mid],[N.long,eave],[N.long-at,hip],[at,hip],[0,eave]],win(N,[6.4],10.38));front(k,S,[[0,8.1],[S.long,8.1],[S.long,eave],[S.long-at,hip],[at,hip],[0,eave]],[...win(S,[1.75,4.6,7.5],10.38),...win(S,[3.7,5.5],13,.7,1.05)])
    })
    plank(W,door,5.9,1,2.02)
    const free=(list,y,h)=>list.map(u=>[u-.4,u+.4,y,y+h])
    timbers(W,TIMBER[0],TIMBER[1],base,mid-.2,lower,[6.78,8.3],[[door-.5,door+.5,5.8,8.35]]);timbers(W,0,L,mid,eave-.1,posts,[10.2,11.2],free(high,10.4,1.3))
    timbers(E,0,L,8.1,eave-.1,back,[9.2,10.2,11.2],[...free(rear,10.4,1.3),[way-.5,way+.5,8,10.4]])
    timbers(N,0,N.long,mid,eave-.1,[.12,1.6,3.1,4.6,5.9,6.9,8,N.long-.12],[10.2,11.2],free([6.4],10.4,1.3));timbers(S,0,S.long,8.1,eave-.1,[.12,1.25,2.25,3.4,4.1,5.1,6,7,8,S.long-.12],[9.2,10.2,11.2],free([1.75,4.6,7.5],10.4,1.3))
    loose(BLACK,PLAIN,()=>block(W,0,L,mid-.2,mid+.02,.1,-.03))
    // The stairs with a flight on either side, and the door to the cellar under the landing.
    stone(()=>{const g=F(W.at(door-.95,1.5),W.at(door+.95,1.5));front(k,g,[[0,2.4],[1.9,2.4],[1.9,5.72],[0,5.72]],[[g.at(.95),3.05,'rect',.95,1.95,.3,'dark']]);for(const e of [-1,1]){const n=11;for(let i=0;i<n;i++){const u0=door+e*(.95+i*.27),u1=u0+e*.27,h=5.72-(i+1)*.235;k.solid([W.at(Math.min(u0,u1),1.45),W.at(Math.max(u0,u1),1.45),W.at(Math.max(u0,u1),0),W.at(Math.min(u0,u1),0)],2.4,h)}}})
    loose(PALE,PAVING,()=>k.solid([W.at(door-1,1.58),W.at(door+1,1.58),W.at(door+1,0),W.at(door-1,0)],5.7,5.86))
    {const g=F(W.at(door-.95,1.5),W.at(door+.95,1.5));plank(g,.95,3.05,.93,1.92)}
    loose('#2f3234',IRON,()=>{const o=1.45;for(let i=0;i<=9;i++){const u=door-.95+i*1.9/9;k.beam(spot(W,u,o,5.86),spot(W,u,o,6.8),.03,.03)}k.beam(spot(W,door-.95,o,6.8),spot(W,door+.95,o,6.8),.05,.05);for(const e of [-1,1]){for(const h of [.35,.65,.95])k.beam(spot(W,door+e*.95,o,5.8+h),spot(W,door+e*3.9,o,3.15+h),.035,.035);for(const t of [.02,.5,1])k.beam(spot(W,door+e*(.95+2.95*t),o,5.75-2.65*t),spot(W,door+e*(.95+2.95*t),o,6.75-2.65*t),.045,.045)}})
    loose('#c06a7c',LEAVES,()=>{for(let i=0;i<8;i++){const [x,z]=W.at(door-.75+i*.21,1.66);k.cone(x,z,.16,.1,5.8,6.1,5)}})
    loose(BLACK,PLAIN,()=>{block(S,0,S.long,eave-.1,eave+.12,.07);block(S,2.2,S.long-2.2,14.4,14.55,.06);for(const u of [2.9,4.6,6.3])block(S,u-.09,u+.09,eave,14.9,.05);block(N,0,N.long,eave-.1,eave+.12,.07);for(const u of [2.6,3.7,4.7,5.7,6.8])block(N,u-.09,u+.09,eave,14.9,.05)})
    // The roof with small hips at both ends.
    const o=.45,s=(top-eave)/q,ye=eave-o*s,P=(u,v,y)=>{const [x,z]=W.at(u,-v);return [x,y,z]},hq=(top-hip)/s,h=2.95
    const e0=P(-.25,-o,ye),e1=P(L+.25,-o,ye),f0=P(-.25,2*q+o,ye),f1=P(L+.25,2*q+o,ye),r0=P(h,q,top),r1=P(L-h,q,top),h0=q-hq,g=(u,v)=>P(u,v,hip-.0)
    tiled(e0,e1,r1,r0);tiled(f1,f0,r0,r1)
    const long=Math.hypot(1,s),lay=(u,v)=>[u,(v+o)*long],end=Math.hypot(h,top-hip)
    k.using({ink:TILE,kind:TILES,loose:'roof'},()=>{for(const [u,r,z] of [[-.25,r0,0],[L+.25,r1,1]]){
      const p=g(u,h0),t=g(u,2*q-h0),x=z?e1:e0,y=z?f1:f0,v=z?L-h:h,A=[lay(u,-o),lay(u,h0),lay(v,q)]
      if(z){k.tri(p,t,r,[[0,0],[2*hq,0],[hq,end]]);k.tri(x,p,r,A);k.tri(t,y,r,[A[1],A[0],A[2]])}else{k.tri(t,p,r,[[0,0],[2*hq,0],[hq,end]]);k.tri(p,x,r,[A[1],A[0],A[2]]);k.tri(y,t,r,A)}
    }})
    loose('#8f4a36',PLAIN,()=>{const lift=v=>[v[0],v[1]+.08,v[2]];k.beam(lift(r0),lift(r1),.3,.18);for(const [r,u] of [[r0,-.25],[r1,L+.25]])for(const v of [h0,2*q-h0])k.beam(lift(r),lift(g(u,v)),.24,.14)})
    for(const [u,v,w,y] of [[6.5,q+1.1,.42,.75],[9.5,q+1.1,.4,.75],[14.9,q-.75,.95,.95],[20,q+.9,.62,.55]]){const g=W.frame(u,-v);loose('#84473a',PLASTER,()=>{k.box(g,w,w*.8,top-2.2,top+y);k.box(g,w+.12,w*.8+.12,top+y-.16,top+y)})}
    // The footbridge from the rampart to the upper floor.
    loose('#9c9486',PAVING,()=>k.solid([E.at(way-.9,2.6),E.at(way+.9,2.6),E.at(way+.9,0),E.at(way-.9,0)],7.4,8.18))
    // A low lean-to of dark green boards at the south-western end, with a roof of its own.
    const T=[[29.42,52.54],[30.73,51.35],[27.85,48.53],[26.64,49.82]],X=F(T[3],T[0]),wd=X.long,low2=11.75,rid=13.35,Q=(u,v,y)=>P(L+u,v,y)
    stone(()=>k.solid(T,1.5,mid));k.using({ink:DARK,kind:WOOD},()=>{k.solid(T,mid,low2,{under:false});k.polygon([Q(1.75,0,low2),Q(1.75,wd,low2),Q(1.75,wd/2,rid-.06)]);k.polygon([Q(1.75,wd,low2),Q(1.75,0,low2),Q(1.75,wd/2,rid-.06)])})
    {const f=F(T[2],T[3]);loose(WHITE,PLAIN,()=>{block(f,.68,1.02,10.2,11.45,.04);});loose('#3b4348',GLASS,()=>{for(let i=0;i<4;i++)block(f,.74,.96,10.28+i*.29,10.51+i*.29,.055,.04)})}
    tiled(Q(-.1,-.4,low2-.3),Q(2.1,-.4,low2-.3),Q(2.1,wd/2,rid),Q(-.1,wd/2,rid));tiled(Q(2.1,wd+.4,low2-.3),Q(-.1,wd+.4,low2-.3),Q(-.1,wd/2,rid),Q(2.1,wd/2,rid))
  }
  function annex(){
    const f=F([30,42.95],[17.2,39.4]),l=f.long,panes=[1.25,4.5,8.5],doors=[2.4,6.65,10.95],e=F(f.at(l),f.at(l,-3.9)),posts=[.1,.75,1.8,3,3.95,5.05,6.1,7.2,7.95,9.05,10.4,11.5,l-.1]
    stone(()=>{front(k,f,[[0,1.8],[l,1.8],[l,3.2],[0,3.2]]);front(k,e,[[0,1.8],[3.9,1.8],[3.9,3.2],[0,3.2]])})
    k.using({ink:WHITE,kind:PLASTER},()=>{front(k,f,[[0,3.2],[l,3.2],[l,5.75],[0,5.75]],[...win(f,panes,3.95,.72,1.35),...doors.flatMap(u=>m.pane(f,u,3.22,.95,1.95,{back:'dark',bars:null,frame:0,deep:.12}))]);front(k,e,[[0,3.2],[3.9,3.2],[3.9,7.9],[0,5.75]]);front(k,F(f.at(0,-3.9),f.at(0)),[[0,1.8],[3.9,1.8],[3.9,5.75],[0,7.9]])})
    timbers(f,0,l,3.2,5.75,posts,[4.55],[...panes,...doors].map(u=>[u-.4,u+.4,3,5.4]))
    loose(BLACK,PLAIN,()=>{for(const u of doors)block(f,u-.5,u+.5,5.12,5.3,.045);for(const [u,v] of [[3.1,3.85],[5.95,5.15],[9.15,10.3],[13.1,11.6]])k.beam(spot(f,u,.02,3.35),spot(f,v,.02,5.6),.15,.05);for(const u of [.1,1.35,2.6,3.8])block(e,u-.09,u+.09,3.2,5.7+u*.55,.045);block(e,0,3.9,3.2,3.4,.05);block(e,0,3.9,4.5,4.65,.04);block(e,0,3.9,5.6,5.78,.05);k.beam(spot(e,.1,.02,3.4),spot(e,1.3,.02,5.6),.15,.05);k.beam(spot(e,0,.03,5.72),spot(e,3.9,.03,7.85),.18,.08)})
    tiled(up(f.at(-.3,.4),5.6),up(f.at(l+.3,.4),5.6),up(f.at(l+.3,-4),8.2),up(f.at(-.3,-4),8.2),'#7f6a45')
  }
  function shed(){
    const f=F([21.3,22.1],[31.4,30]),l=f.long,OAK='#b3763a'
    // Open towards the court: posts and rafters of new timber before the wall of the rampart, open at the near end too.
    stone(()=>{front(k,F(f.at(l,0),f.at(l,-5.5)),[[0,2],[5.5,2],[5.5,7.75],[0,6.1]])
      front(k,F(f.at(0,-5.3),f.at(l,-5.3)),[[0,2],[l,2],[l,7.7],[0,7.7]])})
    loose('#a89f8c',PAVING,()=>k.solid([f.at(.6,.7),f.at(l,.7),f.at(l,-5.3),f.at(.6,-5.3)],2.2,3.16))
    loose(OAK,PLAIN,()=>{for(const u of [1.1,4.4,7.8,l-.3]){k.beam(spot(f,u,-.15,3.1),spot(f,u,-.15,5.75),.24,.24);for(const e of [-1,1])if(u+e*.9>.8&&u+e*.9<l)k.beam(spot(f,u,-.15,5),spot(f,u+e*.8,-.15,5.75),.12,.14)}k.beam(spot(f,.7,-.15,5.86),spot(f,l,-.15,5.86),.24,.26);for(let u=1;u<l;u+=.8)k.beam(spot(f,u,.55,5.93),spot(f,u,-5.4,7.6),.1,.16)})
    tiled(up(f.at(-.1,.6),6.12),up(f.at(l+.35,.6),6.12),up(f.at(l+.35,-5.8),7.95),up(f.at(-.1,-5.8),7.95),'#b06a4e')
    loose('#9aa0a2',IRON,()=>{k.beam(spot(f,-.1,.68,6),spot(f,l+.3,.68,5.94),.14,.12);k.beam(spot(f,l+.2,.6,5.9),spot(f,l+.1,.1,3),.08,.08)})
    // Tables and chairs of the café.
    loose('#a06a38',WOOD,()=>{for(const [u,o] of [[2.8,-1.8],[6.1,-1.6],[9.6,-2],[5,-3.8]]){const [x,z]=f.at(u,o);k.cone(x,z,.5,.5,3.86,3.92,12);k.cone(x,z,.05,.05,3.16,3.86,6);for(const a of [0,2.1,4.2]){const g=[x+Math.cos(a)*.85,z+Math.sin(a)*.85],t=[Math.cos(a)*.2,Math.sin(a)*.2],n=[-t[1],t[0]],at=(p,q,y)=>[g[0]+t[0]*p+n[0]*q,y,g[1]+t[1]*p+n[1]*q];k.beam(at(-1,0,3.62),at(1,0,3.62),.42,.05);k.beam(at(1,-1,3.95),at(1,1,3.95),.05,.45);for(const [p,q] of [[-1,-1],[-1,1],[1,-1],[1,1]])k.beam(at(p,q,3.16),at(p,q,3.62),.05,.05)}}})
  }
  const WF=F(HOUSE[0],HOUSE[1]),flat=(x,z)=>ground(x,z)
  /** A lantern on a black post. */
  const lantern=([x,z],y,h=3.3)=>{loose('#24282a',IRON,()=>{k.cone(x,z,.16,.1,y-.1,y+.8,8);k.cone(x,z,.06,.045,y+.8,y+h,8);k.cone(x,z,.25,.05,y+h+.55,y+h+.85,6);for(let i=0;i<6;i++){const a=i*1.047;k.beam([x+Math.cos(a)*.13,y+h,z+Math.sin(a)*.13],[x+Math.cos(a)*.23,y+h+.55,z+Math.sin(a)*.23],.025,.025)}});loose('#e6dcae',GLASS,()=>k.cone(x,z,.11,.2,y+h+.02,y+h+.54,6))}
  now(()=>{
  item(['Well','Brunnen'],['The well of the court under its small tiled roof.','Der Brunnen des Burghofs unter seinem kleinen Ziegeldach.'],()=>{
    const f=F(WF.at(13.1,6),WF.at(16.1,6)),[x,z]=f.at(1.5),y=flat(x,z);stone(()=>k.solid(ringed([x,z],.92,14),y-.3,y+.85,{out:0}));loose('#20272a',PLAIN,()=>k.cone(x,z,.62,.62,y+.85,y+.88,14));loose(PALE,PLAIN,()=>k.solid(ringed([x,z],1,14),y+.8,y+.86))
    loose('#4a3527',WOOD,()=>{for(const u of [.75,2.25])for(const e of [-1,1])k.beam(spot(f,u,e*.6,y+.85),spot(f,u,-e*.28,y+2.3),.13,.13);for(const e of [-1,1])k.beam(spot(f,.4,e*.42,y+2.05),spot(f,2.6,e*.42,y+2.05),.12,.14);k.beam(spot(f,.4,0,y+2.72),spot(f,2.6,0,y+2.72),.12,.12);k.beam(spot(f,.75,0,y+1.6),spot(f,2.25,0,y+1.6),.16,.16)})
    tiled(spot(f,.1,1.15,y+1.95),spot(f,2.9,1.15,y+1.95),spot(f,2.9,0,y+2.85),spot(f,.1,0,y+2.85));tiled(spot(f,2.9,-1.15,y+1.95),spot(f,.1,-1.15,y+1.95),spot(f,.1,0,y+2.85),spot(f,2.9,0,y+2.85))
  })
  for(const q of [WF.at(9.6,5.2),[19.7,21.2]])lantern(q,flat(...q))
  // Low stone banks along the moat before the gate, the fountain and the iron man called Kundigus.
  loose('#8f897a',ASHLAR,()=>{for(const l of [[[60.7,75.1],[72.3,65.1],[74.4,47.5],[72.4,25.1],[54.6,-1.8],[37.5,-17.3],[21.9,-28.6],[13.9,-37.1],[-12.8,-28.5]],[[35.4,-11.6],[21.7,-20],[6.2,-18.2],[-3.6,-15.4]]])for(let i=1;i<l.length;i++)k.beam([l[i-1][0],POOL+.05,l[i-1][1]],[l[i][0],POOL+.05,l[i][1]],.55,1.1)})
  loose('#dfe9ea',GLASS,()=>{const [x,z]=[11,-27];for(let i=0;i<9;i++){const a=i*.698;k.beam([x,POOL,z],[x+Math.cos(a)*.18,POOL+3.2+i%3*.5,z+Math.sin(a)*.18],.05);k.beam([x+Math.cos(a)*.18,POOL+3.2+i%3*.5,z+Math.sin(a)*.18],[x+Math.cos(a)*.75,POOL+.1,z+Math.sin(a)*.75],.04)}})
  {const [x,z]=AX(-1.9,3.3);p.person(x,z,335,{y:ground(x,z),coat:'#6e4330',skin:'#7a4a34',size:1.12})}
  // Cobbled ways on both sides of the lawn.
  const way=(w,r)=>loose('#a39a88',COBBLE,()=>{const edge=w.map((h,i)=>{const c=w[Math.min(w.length-1,i+1)],g=w[Math.max(0,i-1)],d=Math.hypot(c[0]-g[0],c[1]-g[1]);return o=>{const x=h[0]-(c[1]-g[1])/d*o,z=h[1]+(c[0]-g[0])/d*o;return [x,Math.max(flat(x,z),2.55)+.07,z]}});for(let i=1;i<w.length;i++){const [a,b]=[edge[i-1],edge[i]];for(const [e,g] of [[r,0],[0,-r]]){k.quad(a(e),b(e),b(g),a(g));k.quad(a(g),b(g),b(e),a(e))}}})
  way([AX(EXIT-.5),AX(EXIT+1.5),[12.6,16.4],[17,21.8],[20.6,26.6],[24.4,30],[28.5,33.4],[32.4,37.2],[34.6,40]],1.35);way([[10,14.4],[10.2,19],[10.6,25],[11.6,31],[14.4,35.4],[18.6,37.8],[24,39.4],[31,41.6]],.95)
  // Roses before the shelter, a hut of dark boards and shrubs beside the low wing.
  {const f=F([21.3,22.1],[31.4,30]);for(let i=0;i<9;i++){const [x,z]=f.at(1.2+i*1.3,1.25);p.tree(x,z,{kind:'bush',h:1.5,ink:['#5d7a45','#6c8450'][i%2],y:flat(x,z)})}loose('#d58d9c',LEAVES,()=>{for(let i=0;i<34;i++){const [x,z]=f.at(1+i*.33,1.1+i*7%5*.16);k.cone(x,z,.05,.09,3.55+i*5%7*.09,3.68+i*5%7*.09,5)}})}
  {const f=F([15.3,39.1],[12.7,38.3]),box=[f.at(0,1.1),f.at(2.7,1.1),f.at(2.7,-1.1),f.at(0,-1.1)];k.using({ink:'#4a382c',kind:WOOD},()=>k.solid(box,2.3,4.7));loose('#8f979a',PLAIN,()=>k.beam(spot(f,1.35,1.35,4.72),spot(f,1.35,-1.3,4.95),3,.08))}
  for(const [x,z,h] of [[8.4,37.6,2.4],[5.6,38.3,2.8],[3,37.8,2.2],[-.5,37.6,2.6]])p.tree(x,z,{kind:'bush',h,ink:'#5e7050'})
  // Tables, chairs and shut parasols on the lawn.
  for(const [u,o] of [[17.2,8.6],[14.4,10],[11.6,8.8],[13.2,12.6],[16.8,12]]){const [x,z]=WF.at(u,o),y=flat(x,z);loose('#d9d8d2',PLAIN,()=>{k.cone(x,z,.55,.55,y+.7,y+.74,12);k.cone(x,z,.04,.04,y,y+.7,6)});loose('#6c7274',IRON,()=>{for(const a of [.4,2,3.6,5.1]){const g=[x+Math.cos(a)*.95,z+Math.sin(a)*.95],t=[Math.cos(a)*.2,Math.sin(a)*.2],n=[-t[1],t[0]],at=(e,q,h)=>[g[0]+t[0]*e+n[0]*q,y+h,g[1]+t[1]*e+n[1]*q];k.beam(at(-1,0,.45),at(1,0,.45),.4,.03);k.beam(at(1,-1,.75),at(1,1,.75),.03,.4);for(const [e,q] of [[-1,-1],[-1,1],[1,-1],[1,1]])k.beam(at(e,q,0),at(e,q,.45),.03,.03)}})}
  loose('#2f5140',CLOTH,()=>{for(const [u,o] of [[15.8,8.2],[12.8,9.4]]){const [x,z]=WF.at(u,o),y=flat(x,z);k.cone(x,z,.03,.03,y,y+1.2,6);k.cone(x,z,.2,.06,y+1.2,y+2.9,8)}})
  // The weeping willow on the bank and the trees of the rampart.
  {const [x,z,h]=[23,-16,11],y=ground(x,z);loose('#6b5a45',WOOD,()=>{k.cone(x,z,.5,.32,y-.3,y+h*.5,8);for(let i=0;i<7;i++){const a=i*.9;k.beam([x,y+h*.42,z],[x+Math.cos(a)*h*.26,y+h*.82,z+Math.sin(a)*h*.26],.2)}})
    loose('#93a552',LEAVES,()=>{for(let i=0;i<460;i++){const a=k.roll()*6.28,e=Math.sqrt(k.roll()),d=h*.4*e,t=y+h*(1-.34*e**2.4)+k.roll()*.4,q=[x+Math.cos(a)*d,z+Math.sin(a)*d];k.cone(...q,.04,.17,Math.max(y+.7,t-h*(.2+k.roll()*(.2+.5*e))),t,4);k.cone(...q,.17,.03,t,t+.3,4)}})}
  for(const [x,z,h] of young)p.tree(x,z,{kind:h>9&&(x*7+z*3|0)%5===0?'fir':'round',h,ink:['#4d6635','#5c7340','#435b2f','#677c46'][Math.abs(x*3+z|0)%4]})
  })
  earlier({k,m,p,ground,GF,AX,F,front,spot,stone,item,tiled,ringed,NORTH,WEST,R,r,HOUSE,MOAT})

  item(['Peter’s linden','Peterlinde'],['A summer linden on the rampart, estimated at 500 to 700 years. In 1718 its branches were trained as an arbour of three storeys. It is named after Tsar Peter, who came here in 1697.','Eine Sommerlinde auf dem Wall, geschätzt 500 bis 700 Jahre alt. 1718 waren ihre Äste als Laube in drei Stockwerken gezogen. Sie heißt nach Zar Peter, der 1697 hier war.'],()=>{
    const [x,z]=[13.6,-5.4],y=ground(x,z)-.3;loose('#8d877a',FIELD,()=>k.solid(ringed([x,z],3.2,18),y-.8,y+.75,{out:.25}));loose(GRASS,LEAVES,()=>k.cone(x,z,2.9,1.3,y+.74,y+1.1,14,{under:false}));loose(PALE,ASHLAR,()=>{k.solid([[x-.45,z+3.45],[x+.45,z+3.45],[x+.45,z+3.1],[x-.45,z+3.1]],y-.1,y+.95)});loose('#6a5a48',WOOD,()=>{k.cone(x,z,1.45,1.02,y,y+1.6,14,{under:false});k.cone(x,z,1.02,.9,y+1.6,y+3.4,14,{under:false});for(let i=0;i<7;i++){const a=i*.9+.3,q=[x+Math.cos(a)*(2.6+i%3),y+8+i%3*1.6,z+Math.sin(a)*(2.6+i%3)];k.beam([x+Math.cos(a)*.4,y+2.6,z+Math.sin(a)*.4],q,.42)}})
  })
  p.tree(13.6,-5.4,{h:21,kind:'round',ink:'#5b7337'})
  for(const [x,z,t] of [[8,20,160],[9,20.6,320],[23,34,90],[-8.5,-13.6,28],[-9.4,-13.2,30],[0,9,60],[27,38,200]])p.person(x,z,t,{y:Math.hypot(x+9,z+13.4)<1.2?2.4:ground(x,z),coat:['#4b5a70','#8a6b52','#5d6b52','#7a4a48'][Math.abs(x|0)%4]})
}

const bare=(x,z)=>within(COURT,x,z)||near(WALL,x,z)[0]<3||near(SOUTH,x,z)[0]<2.5||within(HOUSE,x,z)||Math.hypot(x-14,z+6)<9||Math.hypot(x,z+2)<9||Math.hypot(x-46,z-47)<4||Math.hypot(x-23,z+16)<8
export const castle=surveyed({
  id:'coppenbruegge',name:['Coppenbrügge Castle','Burg Coppenbrügge'],place:['Germany','Deutschland'],spot:[9.5475,52.1187],zero:130,survey:200,reach:130,park:110,office:'ni',land,more,
  clear:(x,z)=>bare(x,z)||(within(MOAT,x,z)&&!within(ISLE,x,z))||(x>-24&&x<14&&z>-44&&z<-6),
  soil:{uGrass:'#5f7a3e',uDry:'#7f8a4d',uSoil:'#766a53',uRock:'#8f8a7f',uTree:'#3b5230',uWater:'#4a5a4e'},sun:[300,34],
  look:{loose:true,wall:['#ddd3bf',PLASTER],windows:{wide:1,high:1.35,every:2.9,story:2.9},parts:[],openings:(k,ground,data)=>{for(const b of data)if(b.foot[0]&&(within(COURT,...middle(b.foot[0]))||within(HOUSE,...middle(b.foot[0]))||Math.hypot(...middle(b.foot[0]))<12||near(SOUTH,...middle(b.foot[0]))[0]<4))b.skip=true;return []}},
  home:[[6,7,4],330,27,78],mini:{view:[[8,4,16],330,34,118],foot:-1},table:[10,17,66,330],
  about:['Ground, moat, rampart, the outlines and heights of the gate, its towers, the walls and the houses, and the slopes of the roofs come from the official 3D survey, surface model and aerial picture of Lower Saxony. The gate, the bridge and the court with the windows and timbers of its houses are drawn by hand after photographs. No photographs were found of the back and the ends of the former courthouse, the wall around the way out of the passage and the portal of 1541, so these are estimates. The rooms are not shown.','Gelände, Graben, Wall, Umrisse und Höhen von Tor, Türmen, Mauern und Häusern und die Neigung der Dächer stammen aus der amtlichen 3D-Vermessung, dem Oberflächenmodell und dem Luftbild von Niedersachsen. Tor, Brücke und Hof mit den Fenstern und dem Fachwerk der Häuser sind von Hand nach Fotografien gezeichnet. Von der Rückseite und den Schmalseiten des ehemaligen Amtsgerichts, der Mauer um den Ausgang des Torgangs und dem Portal von 1541 fanden sich keine Fotografien, sie sind geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[1745,['18th century','18. Jahrhundert'],['Before the palace was pulled down: the gatehouse with clock and lantern and the half-timbered palace on the rampart follow a drawing of their front that is dated to about 1700. Their depth, back and colours are guesses, and so is the wooden bridge. The other houses that then stood in the court are not known well enough and are missing here.','Vor dem Abriss des Schlosses: Das Torhaus mit Uhr und Laterne und das Fachwerkschloss auf dem Wall folgen einer Zeichnung ihrer Vorderseite, die auf etwa 1700 datiert ist. Tiefe, Rückseite und Farben sind vermutet, ebenso die Holzbrücke. Die übrigen Häuser, die damals im Hof standen, sind zu wenig bekannt und fehlen hier.']],[2025,['Today','Heute'],['The gate with its two towers, the rampart around the court and the former courthouse.','Das Tor mit seinen zwei Türmen, der Wall um den Hof und das ehemalige Amtsgericht.']]],
  sights:[[['Bridge and gate','Brücke und Tor'],[-2,5,-5],327,9,24],[['Gatehouse and palace','Torhaus und Schloss'],[-8,12,4],318,8,50,1745],[['Court','Burghof'],[24,5,34],318,30,38],[['Former courthouse','Ehemaliges Amtsgericht'],[35,8,39],312,12,24],[['Way out of the passage','Ausgang des Torgangs'],[9.5,5,13],150,12,15],[['Café, well and low wing','Café, Brunnen und Anbau'],[26,5,31],292,13,16],[['Gun platforms','Geschützplattformen'],[1,8,-2],165,22,20],[['Moat and bridge','Graben und Brücke'],[-6,3,-10],20,12,34],[['From above','Von oben'],[14,4,22],330,60,125]],
  story:[['The counts of Spiegelberg built the castle between about 1280 and 1300 in a marshy hollow where two old roads met. It was first mentioned in 1303. In the Spiegelberg Feud of 1434 it was badly damaged.','Die Grafen von Spiegelberg bauten die Burg zwischen etwa 1280 und 1300 in einer sumpfigen Senke, in der sich zwei alte Straßen trafen. 1303 wurde sie erstmals erwähnt. In der Spiegelberger Fehde von 1434 wurde sie schwer beschädigt.'],
    ['From 1512 the counts turned the castle into a fortress. They heaped an earth rampart around the court, up to six metres high and twenty wide, and set a gatehouse with two low round towers for cannon before it. Around 1530 to 1541 the houses inside were rebuilt in the early Weser Renaissance.','Ab 1512 machten die Grafen aus der Burg eine Festung. Sie schütteten rings um den Hof einen Erdwall auf, bis zu sechs Meter hoch und zwanzig Meter breit, und setzten ein Torhaus mit zwei niedrigen runden Geschütztürmen davor. Um 1530 bis 1541 wurden die Häuser im Hof in der frühen Weserrenaissance umgebaut.'],
    ['The last count of Spiegelberg died in 1557. The castle passed to Lippe, to Gleichen and then to Nassau. In 1697 the young Tsar Peter, on his way to the shipyards of Holland, met Electress Sophia of Hanover here and her daughter Sophia Charlotte of Brandenburg.','1557 starb der letzte Graf von Spiegelberg. Die Burg kam an Lippe, an Gleichen und dann an Nassau. 1697 traf der junge Zar Peter auf dem Weg zu den Werften Hollands hier Kurfürstin Sophie von Hannover und ihre Tochter Sophie Charlotte von Brandenburg.'],
    ['Before 1745 the house of Nassau-Orange built a baroque palace on the northern rampart. Hanover bought the castle in 1822 and pulled the palace down later. By about 1870 most houses in the court were gone. In 1945 the ruin served as a quarry until the local judge put a stop to it. The museum opened in 1986.','Vor 1745 baute das Haus Nassau-Oranien ein Barockschloss auf den nördlichen Wall. Hannover kaufte die Burg 1822 und ließ das Schloss später abreißen. Bis etwa 1870 verschwanden die meisten Häuser im Hof. 1945 diente die Ruine als Steinbruch, bis der Amtsrichter es verbot. 1986 öffnete das Museum.']],
  sources:[['Ancient History Sites: Burg Coppenbrügge','https://www.ancient-history-sites.com/sites/burg-coppenbrugge/'],['burgenwelt.org: Burg Coppenbrügge (German)','https://www.burgenwelt.org/deutschland/coppenbruegge/burgenwelt-coppenbruegge-deutschland.pdf'],['Drawing of the gatehouse and the palace, about 1700 (Wikimedia Commons)','https://commons.wikimedia.org/wiki/File:Coppenbr%C3%BCgge_Schloss_Eingang_um_1700.jpg'],['alleburgen.de: Coppenbrügge (German)','https://www.alleburgen.de']]
})
function middle(ring){return [ring.reduce((s,q)=>s+q[0],0)/ring.length,ring.reduce((s,q)=>s+q[1],0)/ring.length]}
