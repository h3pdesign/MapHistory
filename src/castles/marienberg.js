import {surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,front,rail,spot} from './timber.js'
import {arc,ASHLAR,CLOTH,EARTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Roofs and most walls from the survey. Kilian's and the Randersacker Tower, keep, church, well house, Scherenberg Gate, garden and ramparts by hand after photographs, and all windows.
const WALL='#e0d8c9',RED='#a26c5b',DEEP='#8b5a4d',SAND='#b7ab93',GREY='#9c9484',TILE='#7e6156',CONE='#8d6b5c',LEAD='#4d5259',GOLD='#c9a24a',PALE='#c3b089',DARK='#3b3531'
const plain={windows:null,dormers:false,chimneys:false,finial:0},stone={...plain,wall:[SAND,RUBBLE],eaves:.4}
const KILIAN=[[-117.9,-29.4],[-107.8,-29.8],[-107.6,-19.8],[-117.5,-19.5]],RAND=[[14.9,21.2],[25.1,21.8],[24.1,30],[15.5,31.4]],MARIA=[[24.5,-36.1],[33.4,-35.8],[33.1,-26.9],[24.3,-27.1]]
const KEEP=[-51.2,4.6],CHURCH=[-19.2,-6.5],WELL=[-10.8,9.8]
/** The outer edge of the garden at a depth z. */
const edge=z=>53.4-(z+42)*.0745-(z>0?z*.06:0),STAIRS=[[44.9,-25.2,0],[39.9,20.4,180]]
const GARDEN=[[33,-25],[52,-25],[47.6,20.4],[31,20.4]],COURT=[[-104,-11],[-30,-13],[10,-14],[14,20],[-50,28],[-88,28],[-91,-4]]
/** Ramparts from the left as seen from outside: [[x, z, top, foot]] and how far the foot stands out. */
const BASTIONS=[
  [[[-230,64.6,.4,-13.4],[-168,65.8,.6,-13.4]],2.6],[[[-168,65.8,.4,-6.4],[-170,89,-4.6,-7],[-178.6,120.4,-6.2,-29]],2.6],[[[-176.4,117.6,-6,-34.6],[-124.4,100,-6,-29.4]],7],[[[-124.4,100.4,-6,-26],[-124.6,80.6,-5.6,-20.4]],5],[[[-124.6,78.8,-5.6,-21.4],[-46,74.8,-7,-22.4],[34,70.4,-8.2,-22.6]],4.6],[[[34.4,70.6,-9.6,-23],[34.4,90.4,-9.6,-27]],4.4],[[[34.2,89.6,-9.6,-33.6],[82,100.8,-16.4,-38]],7.2],
  [[[81.4,104,-17.4,-38],[76.4,72,-16.6,-38],[75.2,57.2,-15.6,-35]],4.6],[[[75.2,57.2,-15.6,-35],[54.2,54.6,-15.4,-28]],4],[[[54.2,54.6,-15.4,-28],[61.5,-27.6,-15.2,-25.6],[65.8,-77.6,-15.2,-25]],3.4],[[[65.8,-77.6,-15.2,-26],[84,-76.6,-15.4,-36]],3.4],[[[84,-76.6,-15.4,-36],[98,-120,-18.4,-40]],4.6],
  [[[12,-80.8,-13,-26.6],[-30,-79.4,-12.8,-26.6],[-84,-76.6,-12.2,-25.4]],3.4]
]
// The land before a wall lies as deep as its foot, for the measured slope would come through it.
const strip=(a,b,foot,from,to)=>{const f=F(a,b);return [[f.at(-.5,from),f.at(f.long+.5,from),f.at(f.long+.5,to),f.at(-.5,to)],(x,z,y)=>{const t=Math.min(1,Math.max(0,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/f.long**2));return Math.min(y,foot[0]+(foot[1]-foot[0])*t)}]}
const CUTS=[...BASTIONS.flatMap(([path,lean])=>path.slice(1).map((b,i)=>strip(path[i],b,[path[i][3],b[3]],-.4,lean+1.5))),strip([44.8,41],[50.6,-3.4],[-15.6,-15.6],-2.2,5),strip([53.5,3],[53.5,-3.4],[-15.6,-15.6],-2.2,3),strip([50.6,-3.4],[53.4,-42],[-15.6,-15.6],-2.2,5),strip([53,-41.8],[32,-41],[-15.6,-15.6],-2.2,4)]
/** A row of walls that make one long front: gives the wall and the place on it for an x or a z. */
const run=(path,axis=0)=>v=>{for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],t=(v-a[axis])/(b[axis]-a[axis]);if(t>=0&&t<=1){const f=F(a,b);return [f,t*f.long]}}throw Error('no wall at '+v)}
const NORTH=run([[24.3,-29.5],[8.2,-30.1],[5.8,-30.1],[-2,-29.9],[-14,-29.1],[-19.4,-28.9],[-22.8,-28.7],[-26.3,-28.5],[-44.1,-27.6],[-47.1,-27.5],[-52.1,-27.3],[-63.1,-26.7],[-67.6,-26.5],[-72.9,-26.2],[-107.7,-24.5]])
const SOUTH=run([[-104.3,43.7],[-88.5,43.9],[-52.5,43.9],[-44.2,43.3],[-42.5,43.3],[-15.5,41.4],[-11.4,41.1]]),EAST=run([[25.4,19.6],[25.9,15.3],[26.9,14.4],[26.4,10.8],[26.6,9],[27.1,4.4],[27.4,2],[27.8,-1.7],[28,-3.8],[27.7,-17.8],[27.7,-19.4],[27.6,-27.1]],1)
const steps=(a,b,d)=>Array.from({length:Math.floor(Math.abs(b-a)/d+1.001)},(_,i)=>a+Math.sign(b-a)*i*d)

const tools=k=>{
  const m=carpenter(k,{stone:SAND,trim:RED,roof:TILE,dark:DARK,bar:'#42413f'}),{block,loose,pane,arch}=m
  const tri=(f,u,a,y,h,o=.12)=>loose(RED,PLAIN,()=>{k.polygon([spot(f,u-a,o,y),spot(f,u+a,o,y),spot(f,u,o,y+h)]);for(const s of [-1,1])k.beam(spot(f,u+s*(a+.08),o,y+.04),spot(f,u,o,y+h+.04),.22,.12)})
  /** A window in a red stone frame; top: 'gable', 'flat' or 'sill'; n: lights beside each other. */
  const win=(f,u,y,w=1.1,h=1.7,{top,n=1,bars=[2,3],rim=.18}={})=>{
    const a=w/2+rim,b=y+h+rim;if(top)loose(RED,PLAIN,()=>{if(top==='sill')block(f,u-a-.1,u+a+.1,y-.32,y-.16,.2);else{block(f,u-a,u+a,b,b+.16,.09);block(f,u-a-.12,u+a+.12,b+.16,b+.29,.2)}});if(top==='gable')tri(f,u,a+.06,b+.29,a*.5)
    return pane(f,u,y,n>1?(w-(n-1)*.13)/n:w,h,{frame:rim,n,gap:.13,bars:n>1?[2,bars[1]]:bars,deep:.26})
  }
  /** The same on a round wall, a little proud of it. */
  const port=(x,z,r,b,y,w=.8,h=1.1,{ink=RED,bars=[2,2],rim=.15}={})=>{const f=side(x,z,r,b,w+.6),u=w/2+.3;loose(ink,PLAIN,()=>{for(const [p,q,c,d] of [[-w/2-rim,-w/2,0,h],[w/2,w/2+rim,0,h],[-w/2-rim,w/2+rim,h,h+rim],[-w/2-rim-.05,w/2+rim+.05,-rim,0]])block(f,u+p,u+q,y+c,y+d,.09,-.4)});loose('#363e45',PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h,.02,-.3));if(bars)loose('#42413f',PLAIN,()=>{for(let i=1;i<bars[0];i++)block(f,u-w/2+w*i/bars[0]-.03,u-w/2+w*i/bars[0]+.03,y,y+h,.05);for(let i=1;i<bars[1];i++)block(f,u-w/2,u+w/2,y+h*i/bars[1]-.03,y+h*i/bars[1]+.03,.05)})}
  /** Rows of windows along a front: [[sill, places, width, height, options]]. */
  const along=(front,list)=>list.flatMap(([y,places,w,h,o])=>places.flatMap(p=>{const [f,u]=front(p);return win(f,u,y,w,h,o)}))
  const row=(f,y,us,w,h,o)=>us.flatMap(u=>win(f,u,y,w,h,o))
  const door=(f,u,y,w,h,o={})=>{loose(RED,PLAIN,()=>arch(f,u,y,y+h-w/2,w/2,o.rim||.3,.1,10));return [[f.at(u),y,o.kind||'round',w,h,o.deep||.5,o.back||'door']]}
  /** The pierced red balustrade that crowns a tower: ring from the left as seen from outside. */
  const crest=(ring,y,h=1.15)=>ring.forEach((a,i)=>{const f=F(a,ring[(i+1)%ring.length]),L=f.long,n=Math.round(L/1.05),e=(L+.5)/n;loose(DEEP,PLAIN,()=>{
    block(f,-.3,L+.3,y,y+.2,.34,-.1);block(f,-.42,L+.42,y+.2,y+.42,.46,-.1);block(f,-.4,L+.4,y+h+.22,y+h+.42,.44,.02)
    for(let j=0;j<=n;j++){const u=-.25+j*e;block(f,u-.1,u+.1,y+.4,y+h+.24,.36,.1)}
    for(let j=0;j<n;j++){const u=-.25+j*e,p=(s,t)=>spot(f,u+e*s,.23,y+.42+(h-.2)*t);for(const [c,d] of [[[.12,.5],[.5,.98]],[[.5,.98],[.88,.5]],[[.88,.5],[.5,.02]],[[.5,.02],[.12,.5]]])k.beam(p(...c),p(...d),.13,.12)}
  })})
  const bandAll=(ring,y,h=.22,o=.12)=>loose(DEEP,PLAIN,()=>ring.forEach((a,i)=>{const f=F(a,ring[(i+1)%ring.length]);block(f,-o,f.long+o,y,y+h,o)}))
  const corners=(ring,y0,y1)=>ring.forEach((a,i)=>{const f=F(a,ring[(i+1)%ring.length]);m.quoins(f,0,y0,y1,{w:.95,h:.52});m.quoins(f,f.long,y0,y1,{w:.95,h:.52})})
  /** A dome of slate over n corners: [[radius, height]] from below. */
  const dome=(x,z,list,{n=8,turn=22.5,ink=LEAD,ribs=false}={})=>{
    k.using({ink,kind:SLATE},()=>{for(let i=1;i<list.length;i++){const [r,y]=list[i-1],[s,t]=list[i],a=arc(x,z,r||.01,turn,turn+360,n),b=arc(x,z,s||.01,turn,turn+360,n);for(let j=0;j<n;j++){const q=(j+1)%n;if(s<.02)k.polygon([[a[q][0],y,a[q][1]],[a[j][0],y,a[j][1]],[x,t,z]]);else k.quad([a[q][0],y,a[q][1]],[a[j][0],y,a[j][1]],[b[j][0],t,b[j][1]],[b[q][0],t,b[q][1]])}}})
    if(ribs)loose(ink,PLAIN,()=>{for(let i=1;i<list.length;i++){const [r,y]=list[i-1],[s,t]=list[i],a=arc(x,z,r,turn,turn+360,8),b=arc(x,z,s,turn,turn+360,8);a.forEach((p,j)=>k.beam([p[0],y,p[1]],[b[j][0],t,b[j][1]],.24,.16))}})
  }
  const ball=(x,z,y,r=.3,ink=GOLD)=>loose(ink,IRON,()=>{k.cone(x,z,.05,r,y,y+r*.7,9);k.cone(x,z,r,r,y+r*.7,y+r*1.2,9);k.cone(x,z,r,.05,y+r*1.2,y+r*1.9,9)})
  /** A wall with a sloping face and earth behind it: path from the left as seen from outside, [[x, z, top, foot]]. */
  const rampart=(path,{lean=3.6,ink=GREY,deep=3.4,cope=.55}={})=>k.using({ink,kind:RUBBLE},()=>{for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],f=F(a,b),p=(u,o,y)=>spot(f,u,o,y),L=f.long;k.quad(p(-.2,lean,a[3]),p(L+.2,lean,b[3]),p(L,0,b[2]),p(0,0,a[2]));k.quad(p(0,0,a[2]),p(L,0,b[2]),p(L,.12,b[2]+cope),p(0,.12,a[2]+cope));loose('#a9a18f',RUBBLE,()=>k.quad(p(0,.12,a[2]+cope),p(L,.12,b[2]+cope),p(L,-1.1,b[2]+cope),p(0,-1.1,a[2]+cope)));k.quad(p(L,-1.1,b[2]-1),p(0,-1.1,a[2]-1),p(0,-1.1,a[2]+cope),p(L,-1.1,b[2]+cope));for(const [u,q] of [[0,a],[L,b]]){const c=[p(u,lean,q[3]),p(u,0,q[2]),p(u,-deep,q[2]),p(u,-deep,q[3])];k.polygon(u?c.reverse():c)}}})
  /** An upright wall around the inner castle, with the walk behind it. */
  const ring=(path,{walk=3.2,breast=.95,ink=SAND}={})=>{for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],f=F(a,b),L=f.long,y=(a[2]+b[2])/2,p=(u,o)=>f.at(u,o)
    k.using({ink,kind:RUBBLE},()=>{k.solid([p(-.1,0),p(L+.1,0),p(L+.1,-walk),p(-.1,-walk)],a[3],y,{top:['#8b8a68',EARTH]});k.solid([p(-.1,0),p(L+.1,0),p(L+.1,-.65),p(-.1,-.65)],y-.1,y+breast)});loose('#968d7c',PLAIN,()=>block(f,-.1,L+.1,y+breast,y+breast+.14,.1,-.75))}}
  return {...m,tri,win,port,along,row,door,crest,bandAll,corners,dome,ball,rampart,ring}
}

function openings(k,ground){
  const {win,along,row,door,block,loose,tri}=tools(k),list=[],put=(...a)=>list.push(...a.flat()),g=(f,u)=>ground(...f.at(u,.8))
  const twin={top:'gable',n:2}
  // North front over the outer ward.
  const free=x=>!(x<-43.2&&x>-48.2)&&!(x<-66.2&&x>-74.2)&&!(x<-19&&x>-20)
  put(along(NORTH,[[11.2,[21.6,18.2,14.8,11.4,3.6,.4,-3.6,-7,-10.4],1.15,1.85,{top:'gable'}],[6.3,[18.6,11.6,3,-4.6,-10.2],1.6,2.1,twin],[1.6,[16.6,-6.4],.6,1.2,{bars:null}]]))
  const bays=steps(-15.6,-104.6,3.87).filter(free);put(along(NORTH,[[11.2,bays,1.5,1.75,twin],[7.4,bays,1.5,1.75,twin],[3.9,bays,1.5,1.7,twin],[.7,bays.filter((_,i)=>i%2),.75,1.05,{bars:[2,2]}]]));{const [f,u]=NORTH(-17.2);put(door(f,u,-.7,1.1,2.4))}
  // The same wing towards the court.
  {
    const f=F([-106.5,-12.1],[-29.6,-14]),xs=[-103.4,-99.2,-95,-89.7,-85.4,-81.1,-77.3,-74.1,-68.8,-64.6,-60.4,-56.2,-52,-47.8,-43.6,-39.4,-35.2,-31.4].map(x=>x+106.5)
    put(row(f,11.1,xs,1.5,1.6,twin),row(f,7.4,xs,1.5,1.65,twin),row(f,3.9,xs,1.5,1.65,twin),row(f,1.3,xs.filter((_,i)=>![3,8,13,16,17].includes(i)),1.5,.9,{n:2,bars:[2,2]}),row(f,1.4,[36,64.9],1,.75,{bars:[2,2]}),door(f,16.8,g(f,16.8),1.4,2.5),door(f,38.2,g(f,38.2),1.2,2.3),door(f,71.3,g(f,71.3),2.4,2.9),door(f,58.9,g(f,58.9),1.5,2.5))
    loose(RED,PLAIN,()=>{const y=g(f,16.8);for(const s of [-1,1]){block(f,16.8+s*1.15-.2,16.8+s*1.15+.2,y,y+2.75,.3);block(f,16.8+s*1.15-.27,16.8+s*1.15+.27,y,y+.6,.36)}block(f,15.2,18.4,y+2.75,y+3.05,.38);block(f,15,18.6,y+3.05,y+3.2,.5)})
  }
  // Princes' building towards the town.
  put(along(EAST,[[10.8,[18.2,16.5],1.5,1.9,{n:2}],[10.8,[7.6],1.7,1.9,{n:2}],[10.8,[5.5],.85,1.9],[10.9,[-2.75],.75,1.6],[4.4,[7.6],1.9,2.2,{n:2}],[4.4,[5.4],.75,2.2],[5.2,[17.6],1.1,1.7],[11,[-5.8,-9.4,-12.9,-16.4,-20.7,-23.3,-25.9],1.15,1.95,{top:'gable'}],[4.2,[-6,-11.3,-16.1],1.9,2.2,{n:2}],[12.4,[17.7],.4,.4,{bars:null}]]))
  for(const z of [-8.6,-14]){const [f,u]=EAST(z);put(door(f,u,4.2,.5,2.1,{rim:.2,back:'dark'}))}{const [f,u]=EAST(-21.9);put(door(f,u,3.6,1.7,3.1,{back:'glass',rim:.24}))}
  {const p=F([28.1,14.5],[28.3,11.2]);put(row(p,11.4,[1.6],.55,.9,{bars:null}),row(p,5.2,[1.7],.5,.85,{bars:null}))}
  // Saint Mary's Tower: the four sides.
  {const e=F([33.1,-26.9],[33.4,-35.8]),w=F([24.5,-36.1],[24.4,-30.4]);for(const [f,u] of [[e,4.45],[w,3.2]])put(row(f,18.7,[u],1.15,1.6,{top:'flat'}),row(f,14.5,[u],1.15,1.8,{top:'flat'}),row(f,9,[u],1.2,2.1,{top:'gable'}),row(f,3.8,[u],1.15,2));put(door(e,4.45,-1.95,2.6,3.3,{rim:.42,deep:.7}),door(w,3.2,-.9,2.4,3.1,{rim:.42,deep:.7}))}
  // The same building towards the court, with its stair tower and the balcony.
  {
    const a=F([16.2,-2.5],[15.6,12.4]),b=F([15.6,12.4],[14.9,21.2]),d=F([12.3,-4.1],[13.7,-2.6]),s=F([13.7,-2.6],[16.2,-2.5]),n=F([3.3,-17.3],[5.3,-17.4]),o=F([8.8,-17.4],[11.7,-17.5]),m=F([5.3,-15.7],[8.8,-15.5])
    put(row(a,10.8,[1.6,4.4,7.6,11.6],1.5,1.8,{n:2}),row(b,10.8,[1.4,5.6],1.5,1.8,{n:2}),row(a,5.8,[2.2],2.5,2,{n:3}),row(a,5.8,[6.6,11.4],1.5,2,{n:2}),row(b,5.8,[1.4,5.6],1.5,2,{n:2}),row(a,3.1,[1.5,8.2],1.1,.9,{bars:[2,2]}),row(b,2.4,[1.6],1.5,.8,{n:2,bars:[2,2]}),door(a,4.6,g(a,4.6),3,2.9),door(a,10.4,g(a,10.4),1.4,2.4),door(b,5.4,g(b,5.4),1.4,2.4))
    put(row(d,17.8,[1.02],.8,1.3),row(d,13.2,[1.02],.8,1.9),row(d,9.6,[1.02],.8,1.9),row(d,5.4,[1.02],.8,1.9),door(d,1.02,g(d,1.02),1,2.3),row(s,17.8,[1.2],.9,1.3),row(s,12.4,[1.2],1,1.8),row(s,7.2,[1.2],1,1.8),row(s,2.6,[1.2],1,2))
    put(row(n,11.4,[1],1,1.7,{top:'gable'}),row(o,11.4,[1.45],1.1,1.7,{top:'gable'}),row(n,5.4,[1],1,1.6),row(o,5.2,[1.45],1.3,1.9),door(n,1,g(m,1),1.1,2.1),door(o,1.45,g(m,1),1.7,2.4),row(m,5.6,[1.7],.9,1.2))
  }
  // South wing towards the court: two rows alike, below doors and wide windows.
  {
    const f=F([15.1,25.6],[-55.3,29.6]),u=x=>(15.1-x)*1.0016,a=steps(12.8,-23.2,2.77).map(u),b=steps(-27.8,-53.6,4.2).map(u)
    put(row(f,10.7,[...a,...b],1.1,1.85,{top:'sill',bars:[2,4]}),row(f,6.6,[...a,...b],1.1,2,{top:'flat',bars:[2,4]}),row(f,2,a.filter((_,i)=>![2,6,10,11,12].includes(i)),1,1.75),row(f,1.9,b.slice(1),1.9,1.6,{n:3}),door(f,u(7.3),g(f,u(7.3)),1.2,2.6),door(f,u(-3.8),g(f,u(-3.8)),1.3,2.6),door(f,u(-20.6),g(f,u(-20.6)),2.3,3.4,{rim:.45}),door(f,u(-16.8),g(f,u(-16.8)),1.1,2.6),door(f,u(-27),g(f,u(-27)),1.4,3))
    loose(RED,PLAIN,()=>{const c=u(-20.6),y=g(f,c);for(const s of [-1.75,1.75])block(f,c+s-.2,c+s+.2,y,y+3.7,.25);block(f,c-2.2,c+2.2,y+3.7,y+4.05,.4)})
    const e=F([-55.3,29.6],[-70.6,29.6]);put(row(e,10.4,[2.4,6.6,10.8],1.1,1.7),row(e,6.4,[2.4,6.6,10.8],1.1,1.7),door(e,7,g(e,7),1.5,2.5),row(e,2,[2.6,11],1,.9,{bars:[2,2]}))
    const h=F([-70.7,22.2],[-75.9,22.1]);put(row(h,8.6,[1.5,3.7],1,1.5),row(h,4.8,[1.5,3.7],1,1.5),door(h,2.6,g(h,2.6),1.6,2.6))
  }
  // West wing: court side, side to the ditch and the gable to the south.
  {
    const f=F([-88.1,29.6],[-91.4,-5]),us=[4,8.4,12.8,17.2,21.6,26,31.4],w=F([-109,5.1],[-104.3,43.7]),v=F([-110.5,-3.2],[-109.5,5.2])
    put(row(f,9.6,us,1.1,1.65),row(f,5.8,us,1.1,1.65),door(f,28.8,g(f,28.8),2.5,3.5,{rim:.42}),door(f,15,g(f,15),2.3,3.2,{rim:.4}),row(f,1.9,[4,8.4,12.6,17.4,26.6,31.2],.8,.75,{bars:[2,2]}))
    put(row(w,9.3,[2.4,8,14.4,19.8,25.2,30.6,36],1.15,1.75),row(w,5.2,[2.4,8,14.4,19.8,25.2,30.6,36],1.15,1.75),row(v,9.3,[4.6],1.1,1.7),row(v,5.2,[4.6],1.1,1.7))
    const s=F([-104.3,43.7],[-88.5,43.9]);put(row(s,9.4,[3.4,8,12.6],1.2,1.9),row(s,5.3,[3.4,8,12.6],1.2,1.9),row(s,1.4,[3.4,12.6],1.2,1.5),row(s,1.6,[8.6],.6,.8,{bars:null}))
  }
  // South wing over the vineyard.
  {const a=steps(-86.4,-46.6,3.62),b=steps(-40.4,-14.6,3.68);put(along(SOUTH,[[10.9,[...a,...b],1,1.45],[6.9,[...a,...b],1.05,1.75],[2.9,[...a,...b],1,1.6],[-.4,a.filter((_,i)=>i%2),.7,.7,{bars:null}]]))}
  // The low house at the corner to the Main.
  {
    const s=F([-9.4,53.7],[-4.4,52.9]),q=F([5,50.2],[11.2,48.9]),w=F([-10.9,44.4],[-9.4,53.3]),e=F([12.1,48.8],[10.5,41.4])
    put(row(s,2.4,[2.6],1.5,1.7,{n:2}),row(q,2.4,[1.8,4.6],1.2,1.6),row(w,2.4,[2.4,6.6],1.5,1.7,{n:2}),row(e,2.4,[2,5.4],1.1,1.6))
  }
  // Outer ward: the long house beside the bridge with its two round arches, the house to the south, the ranges with the gate.
  {
    const f=F([-185.2,-3.4],[-140.6,-10.8]),up=[1.3,4,6.6,9.4,12.2,15.1,18.2,21.2,24.2,27,30.9,36.4,40,43.4]
    put(row(f,5.1,up,1.05,1.75),row(f,2.2,[4,9.4,20.9,25.2,30.9],1.15,1.2,{bars:[3,3]}),...[15.5,18.4,27.9,33.4].map(u=>door(f,u,g(f,u),1.5,2.8)),...[36.8,41].map(u=>door(f,u,g(f,u)-.1,3.3,3.2,{deep:2.4,back:'stone',rim:.4})))
    const n=F([-142,-22.4],[-185.3,-15.2]),e=F([-140.2,-10.8],[-141,-19]);put(row(n,4.8,steps(3,41,4.2),1,1.6),row(e,4.8,[1.6,4.1,6.6],1,1.6))
    const a=F([-138.7,36.3],[-161.9,39.1]),b=F([-161.9,39.1],[-185.2,38]),s=F([-191.2,49.6],[-162.2,51]),t=F([-162.2,51],[-137.2,48]),c=F([-137.4,46.5],[-138.4,39.1])
    put(row(a,4.4,steps(2.2,21.6,3.8),1.05,1.7),row(b,4.4,steps(2.4,21,3.8),1.05,1.7),...[4,11.6,19].map(u=>door(a,u,g(a,u),1.5,2.6)),...[5,13].map(u=>door(b,u,g(b,u),1.5,2.6)),row(s,4.3,steps(2.6,27,4),1.05,1.7),row(t,4.3,[1.6,3.4,6.8,10.2,13.6,17,21],1.05,1.7),row(c,4.3,[1.6,3.8],1,1.7),door(t,23.6,-1.6,1.6,2.8))
    for(const [q,us] of [[s,[4,9,14,20,25]],[t,[5,10,15,19]]])for(const u of us)put([[q.at(u),1,'round',.7,1.2,.6,'dark']])
    const w=F([-198.2,7.4],[-199.9,15.9]),i=F([-188.2,17.2],[-187.4,9.1]),r=F([-189.9,35],[-188.4,18.9])
    put([[w.at(4.3),.2,'round',3.2,4.4,5.9,'open'],[i.at(5.6),.2,'round',3.2,4.4,5.9,'open']],row(r,7.6,[2.6,6.4,10.2,14],1,1.5),row(r,4.2,[2.6,6.4,10.2,14],1,1.5),row(i,7.6,[1.8,5.6],1,1.4));loose(RED,PLAIN,()=>k.using({ink:RED},()=>{for(const [u,s] of [[3.7,-1],[7.5,1]])for(let y=.2,j=0;y<3.4;y+=.55,j++)block(i,u+(s<0?-.75-j%2*.3:-.05),u+(s<0?.05:.75+j%2*.3),y,y+.5,.14)}));tri(i,5.6,2.6,5.4,1.3)
  }
  return list
}

function more(k,ground,p,data){
  const {loose,block,arch,port,win,row,door,crest,bandAll,corners,dome,ball,rampart,ring,figure,vase,balustrade,quoins,ledge,slit,truss,tri}=tools(k),item=(name,text,draw)=>k.using({item:{name,text}},draw),wall=(ink,kind,f,edge,list,o)=>k.using({ink,kind},()=>front(k,f,edge,list,o))
  const cornice=(x,z,r,y,n=36)=>loose(DEEP,PLAIN,()=>{k.cone(x,z,r+.05,r+.32,y-.55,y-.25,n);k.cone(x,z,r+.36,r+.5,y-.25,y,n)})
  const knob=(x,z,y,h=1.6)=>loose('#5f8f7c',IRON,()=>{k.cone(x,z,.16,.07,y-.4,y+h*.35,8);k.cone(x,z,.07,.27,y+h*.35,y+h*.55,8);k.cone(x,z,.27,.05,y+h*.55,y+h*.78,8);k.cone(x,z,.04,.03,y+h*.78,y+h,6)})
  // Saint Kilian's Tower: six storeys between red bands, an eight-sided storey, an onion dome and a spire.
  item(['Saint Kilian’s Tower','Kiliansturm'],['Finished in 1607 under Bishop Julius Echter. The saint stands gilded on its spire.','1607 unter Bischof Julius Echter vollendet. Auf der Spitze steht vergoldet der Heilige.'],()=>{
    const [x,z]=[-112.7,-24.6],R=[...KILIAN].reverse()
    R.forEach((a,i)=>{const f=F(a,R[(i+1)%4]),L=f.long,c=L/2;wall(WALL,PLASTER,f,[[0,-8],[L,-8],[L,22.4],[0,22.4]],[[18.7,1],[14.4,1],[9.9,1],[5.7,1],[1.6,1]].flatMap(([y])=>win(f,c,y,1.75,1.85,{top:'gable',n:2})))})
    corners(R,-1,22.3);for(const y of [17.6,13.3,8.8,4.7,.5])bandAll(R,y);crest(R,22.4)
    k.using({ink:WALL,kind:PLASTER},()=>k.solid(arc(x,z,4.75,22.5,382.5,8),22.4,28.2));for(const b of [0,90,180,270])port(x,z,4.4,b,24.8,1.05,1.5)
    loose(DEEP,PLAIN,()=>k.solid(arc(x,z,5.1,22.5,382.5,8),28,28.35))
    dome(x,z,[[5.35,28.3],[5.1,28.9],[5.35,30],[5.4,31.2],[4.9,32.3],[3.7,33.2],[2,33.9],[1.6,34.3]]);loose(LEAD,PLAIN,()=>{k.cone(x,z,1.35,1.35,34.2,36.4,8);k.cone(x,z,1.75,1.85,36.3,36.6,8)});loose('#23262a',PLAIN,()=>{for(let b=0;b<360;b+=45){const f=side(x,z,1.36,b+.01,.6);block(f,.12,.48,34.5,36,.02)}})
    dome(x,z,[[1.8,36.6],[1.45,37],[1.75,37.7],[1.6,38.3],[1.1,38.8],[1.25,39],[.75,39.8],[.42,40.8],[.12,43.2]]);ball(x,z,43.1,.34);figure(x,43.7,z,1.7,{ink:GOLD,turn:270,arm:true,n:6})
  })
  // Randersacker Tower: arched frieze, balustrade, a dome with a tall lantern.
  item(['Randersacker Tower','Randersackerer Turm'],['Begun in 1308 by citizens of Würzburg; the oldest of the three great towers.','1308 von Würzburger Bürgern begonnen, der älteste der drei großen Türme.'],()=>{
    const [x,z]=[19.9,26.2],S=[...RAND].reverse()
    S.forEach((a,i)=>{const f=F(a,S[(i+1)%4]),L=f.long,own=i===1?[[L-4.2,10.8,1.1,2],[L-4.6,5,1.1,1.7]]:i===0?[[L/2,10.8,1.1,2],[L/2,5.4,1.1,1.8]]:[]
      wall(WALL,PLASTER,f,[[0,-7],[L,-7],[L,23.3],[0,23.3]],[...own.flatMap(([u,y,w,h])=>win(f,u,y,w,h)),...win(f,L/2,18.1,1.5,1.35,{n:2}),[f.at(L*.24),18.2,'segment',1.6,1,.7,'stone'],[f.at(L*.76),18.2,'segment',1.6,1,.7,'stone']])
      oval(f,L/2,22.2);loose(DEEP,PLAIN,()=>{const n=Math.round(L/.72);for(let c=0;c<n;c++)block(f,(c+.32)*L/n,(c+.68)*L/n,22.9,23.45,.3,-.1,.05)})
    })
    function oval(f,u,y){loose(RED,PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i*.4488)*.62,.05,y+Math.sin(i*.4488)*.4))));loose('#2f353b',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i*.4488)*.42,.08,y+Math.sin(i*.4488)*.24))))}
    bandAll(S,21.2);bandAll(S,17.3);crest(S,23.4)
    const q=S.map(([a,b])=>[x+(a-x)*.8,z+(b-z)*.8]);k.using({ink:WALL,kind:PLASTER},()=>k.solid(q,23.4,26.5));loose(DEEP,PLAIN,()=>k.solid(S.map(([a,b])=>[x+(a-x)*.87,z+(b-z)*.87]),26.4,26.75));loose(LEAD,PLAIN,()=>k.solid(S.map(([a,b])=>[x+(a-x)*.84,z+(b-z)*.84]),26.7,26.95))
    dome(x,z,[[3.7,26.9],[3.95,27.8],[3.8,28.9],[3.2,30],[2.2,30.8],[1.35,31.2]],{n:16,turn:0});loose(LEAD,SLATE,()=>k.cone(x,z,1.3,1.3,31,33.6,8));dome(x,z,[[1.8,33.5],[1.55,34],[1.6,34.7],[1.2,35.4],[.5,35.9],[.1,36.3]],{n:12,turn:0});ball(x,z,37.2,.28,'#5f8f7c');loose('#5f8f7c',IRON,()=>k.cone(x,z,.1,.05,36,39,6));loose(GOLD,IRON,()=>k.beam([x-.5,39,z],[x+.4,39.1,z],.3,.06))
    // Turret with stairs at the corner to the court, and the red bay on seven brackets.
    const t=[14.7,21.4];k.using({ink:WALL,kind:PLASTER},()=>k.solid(arc(...t,1.55,22.5,382.5,8),8,24.4));for(const y of [22,18.6,15.9])for(const b of [270,225,315])port(...t,1.44,b,y,.62,y>20?.75:1.05,{rim:.12});loose(DEEP,PLAIN,()=>{for(const y of [17.4,24.2])k.solid(arc(...t,1.68,22.5,382.5,8),y,y+.22)});dome(...t,[[1.9,24.4],[1.2,25.6],[.05,27.4]]);knob(...t,27.4,1.1)
  })
  {
    const f=F([14.9,21.2],[15.1,25.6]),L=f.long;loose(RED,PLAIN,()=>{block(f,-.6,L,8,8.35,1.75);block(f,-.6,L,8.35,9,1.6);block(f,-.6,L,10.7,11,1.7);for(let i=0;i<7;i++){const u=-.35+i*(L+.4)/6;block(f,u-.14,u+.14,7.1,8,1.5,-.1,.15);block(f,u-.1,u+.1,9,10.7,1.62)}});loose('#363e45',GLASS,()=>{block(f,-.5,L-.05,9,10.7,1.5,1.3);block(f,-.55,-.5,9,10.7,1.5)});loose(LEAD,SLATE,()=>k.quad(spot(f,-.8,1.95,10.95),spot(f,L+.1,1.95,10.95),spot(f,L+.1,-.1,12.4),spot(f,-.8,-.1,12.4)));k.using({ink:WALL,kind:PLASTER},()=>k.quad(spot(f,0,.04,-1),spot(f,L,.04,-1),spot(f,L,.04,8),spot(f,0,.04,8)));for(const q of door(f,1.4,ground(...f.at(1.4,1)),1.2,2.3))loose('#6d4a38',WOOD,()=>block(f,1.4-q[3]/2,1.4+q[3]/2,q[1],q[1]+q[4]-.4,.08));for(const y of [6,3.9]){const w=1;loose(RED,PLAIN,()=>block(f,1.4-w/2-.15,1.4+w/2+.15,y-.15,y+1.25,.09));loose('#363e45',PLAIN,()=>block(f,1.4-w/2,1.4+w/2,y,y+1.1,.12))}
  }
  // Saint Mary's Tower: corner stones, balustrade, the gilded Madonna.
  {
    const S=[...MARIA].reverse(),c=[28.9,-31.4];S.forEach((a,i)=>{const f=F(a,S[(i+1)%4]);if(i===0){quoins(f,0,-1.4,22.2,{ink:RED,w:.95,h:.52});return}quoins(f,0,i===1?14:-1.4,22.2,{ink:RED,w:.95,h:.52});quoins(f,f.long,i===1?14:-1.4,22.2,{ink:RED,w:.95,h:.52})});crest(S,22.3)
    loose(DEEP,PLAIN,()=>{const f=F([33.1,-26.9],[33.4,-35.8]),w=F([24.5,-36.1],[24.3,-29.5]);block(f,-.1,f.long+.1,1.65,1.9,.14);block(w,-.1,w.long,2.6,2.85,.14);k.solid(arc(...c,4.95,22.5,382.5,8),26.9,27.35)})
    for(const [b,r] of [[90,4.35],[0,4.55],[270,4.35],[180,4.4]])port(...c,r,b,24.5,1,1.55);loose('#5f8f7c',IRON,()=>k.cone(...c,.16,.07,31.6,34,7));ball(...c,33.9,.42);figure(c[0],34.7,c[1],2.1,{ink:GOLD,turn:90,n:6});loose(GOLD,IRON,()=>{for(let i=0;i<14;i++){const a=i/14*6.2832;k.beam([c[0],35.8+Math.cos(a)*.75,c[1]+Math.sin(a)*.5],[c[0],35.8+Math.cos(a)*1.45,c[1]+Math.sin(a)*.95],.05)}})
  }
  // Keep.
  item(['Keep','Bergfried'],['Round tower of the early 13th century, about 40 metres high, with walls up to 2.5 metres thick.','Runder Turm des frühen 13. Jahrhunderts, etwa 40 Meter hoch, mit bis zu 2,5 Meter dicken Mauern.'],()=>{
    const [x,z]=KEEP;k.using({ink:'#bdb096',kind:RUBBLE},()=>{k.cone(x,z,6.2,5.75,-1,34.4,44);k.cone(x+3.9,z-5.4,1.9,1.8,-1,13.4,20)});cornice(x,z,5.7,34.7,44);k.using({ink:LEAD,kind:SLATE},()=>{k.cone(x,z,6.5,5.2,34.6,35.8,44);k.cone(x,z,5.2,.1,35.8,41,44);k.cone(x+3.9,z-5.4,2.3,.05,13.3,15.2,20)});loose('#a3977f',PLAIN,()=>k.cone(x,z,5.88,5.82,30.4,30.6,44))
    for(const b of [20,75,130,165,215,255,300,340])port(x,z,5.78,b,31.8,.8,.95,{bars:null,rim:.2});loose('#5d5548',PLAIN,()=>{for(const b of [30,40,50,120,130,140,200,212,224,262,274,286])k.box(side(x,z,6.05,b,.3).frame(.15,0),.32,.5,29.6,29.95)})
    for(const [b,y] of [[180,25.4],[250,17],[90,14],[150,8.6],[205,4.8],[300,20]])port(x,z,6.02,b,y,.24,1,{bars:null,ink:'#a3977f',rim:.1});for(const b of [150,250,20]){const f=side(x,z,4.3,b,1.2);loose(LEAD,PLAIN,()=>block(f,.1,1.1,36,37.5,.3,-1.3));loose('#2f353b',PLAIN,()=>block(f,.3,.9,36.3,37.2,.34))}knob(x,z,41,3)
    loose('#46632f',LEAVES,()=>{for(let b=95;b<290;b+=7.5){const h=3.6+Math.sin(b*.05)*1.6+Math.sin(b*.31)*.5,f=side(x,z,6.28,b,.95);block(f,-.05,1,-.6,h,.18,-.2)}})
  })
  church();well();gate();outer();walls();garden();court();annexes()

  function church(){
    const [x,z]=CHURCH
    item(['Church of Saint Mary','Marienkirche'],['A round church on foundations of around 1000. A first church stood here in 706. Under the floor lie the entrails of the bishops, whose bodies were buried in the cathedral.','Eine Rundkirche auf Mauern der Zeit um 1000. Eine erste Kirche stand hier schon 706. Unter dem Boden sind die Eingeweide der Bischöfe bestattet, ihre Körper liegen im Dom.'],()=>{
      k.using({ink:WALL,kind:PLASTER},()=>{k.cone(x,z,10.15,10,-1,7.6,52);k.cone(x,z,8,7.8,7.4,17,48)});loose(DEEP,PLAIN,()=>{k.cone(x,z,10,10.35,7.2,7.6,52);k.cone(x,z,10.35,10.35,7.6,7.75,52)});cornice(x,z,7.85,17.3,48)
      // Balustrade on the lower wall.
      loose(RED,PLAIN,()=>{const n=96;for(const [y,r] of [[7.8,.12],[8.62,.14]]){const c=arc(x,z,10.05,0,360,48);c.forEach((a,i)=>{const b=c[(i+1)%48];k.beam([a[0],y+.06,a[1]],[b[0],y+.06,b[1]],r*1.7,r)})}for(let i=0;i<n;i++){const a=i/n*6.2832,X=x+Math.sin(a)*10.05,Z=z-Math.cos(a)*10.05;i%8?k.cone(X,Z,.09,.05,7.85,8.62,5,{under:false,over:false}):k.box(frame(X,Z,i/n*360),.3,.3,7.75,8.8)}})
      const pointed=(r,b,y,w,h)=>{const f=side(x,z,r,b,w+1),u=w/2+.5,s=(g,o)=>[[u-w/2-g,y-g],[u+w/2+g,y-g],[u+w/2+g,y+h*.58],[u+w*.3+g*.8,y+h*.84],[u,y+h+g],[u-w*.3-g*.8,y+h*.84],[u-w/2-g,y+h*.58]].map(([a,c])=>spot(f,a,o,c));loose(RED,PLAIN,()=>k.polygon(s(.26,.14)));loose('#39414a',GLASS,()=>k.polygon(s(0,.18)));loose('#565d63',PLAIN,()=>{for(const d of [-.25,.25])block(f,u+d*w-.02,u+d*w+.02,y,y+h*.72,.2,.17);for(const t of [.2,.4,.6])block(f,u-w/2,u+w/2,y+h*t-.02,y+h*t+.02,.2,.17)})}
      for(const b of [178,218,258,298])pointed(10.02,b,3,1.25,2.6);for(const b of [150,190,230,270,310,350])pointed(7.92,b,8.9,1.15,2)
      // Flat strips and round arches under the cornice.
      loose('#ece5d8',PLASTER,()=>{for(let b=130;b<372;b+=40){const f=side(x,z,7.94,b,.6);block(f,.12,.48,8.4,15.3,.1,-.3)}for(let b=130;b<370;b+=8){const f=side(x,z,7.92,b+4,1.12);arch(f,.56,13.9,13.9,.42,.12,.1,5);block(f,0,1.12,14.4,15.4,.09,-.3)}});loose(RED,PLAIN,()=>{for(let b=138;b<366;b+=8){const f=side(x,z,7.95,b,.4);block(f,.08,.32,13.45,13.85,.14,-.3,.05)}})
      dome(x,z,[[8.15,17.2],[7.75,18.6],[7,20.4],[6.1,22],[4.9,23.6],[3.4,24.9],[1.9,25.7],[1.5,25.9]],{n:32,turn:0});loose(LEAD,PLAIN,()=>{for(let j=0;j<8;j++){const a=(j+.5)/8*6.2832,l=[[8.15,17.3],[7.75,18.65],[7,20.45],[6.1,22.05],[4.9,23.65],[3.4,24.95],[1.9,25.8]].map(([r,y])=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r]);l.slice(1).forEach((q,i)=>k.beam(l[i],q,.26,.16))}})
      loose(LEAD,PLAIN,()=>{k.cone(x,z,1.75,1.75,25.7,26.1,8);k.cone(x,z,1.4,1.4,26,29.6,8);k.cone(x,z,1.75,1.85,29.5,29.9,8)});loose('#23262a',PLAIN,()=>{for(let b=0;b<360;b+=45){const f=side(x,z,1.32,b,.7);block(f,.14,.56,26.6,29,.04)}});dome(x,z,[[1.8,29.9],[1.6,30.7],[1.1,31.5],[.4,31.9],[.05,32.1]],{turn:0});ball(x,z,32,.35);loose(GOLD,IRON,()=>{k.beam([x,32.5,z],[x,35,z],.12);k.beam([x-.55,34.2,z],[x+.55,34.2,z],.12)})
      // Portal of the time of Bishop Echter to the west.
      {const f=side(x,z,10,288,4.4),y=ground(...f.at(2.2,1));loose(RED,PLAIN,()=>{for(const u of [.3,1.05,3.05,3.8]){block(f,u-.06,u+.36,y,y+1.1,.75);block(f,u,u+.3,y+1.1,y+3.6,.6)}block(f,0,4.4,y+3.6,y+4.1,.85);block(f,.8,3.6,y+4.1,y+6.4,.45);for(const u of [.9,3.1])block(f,u,u+.4,y+4.1,y+6.4,.65);block(f,.5,3.9,y+6.4,y+6.8,.75);block(f,1.4,3,y+6.8,y+8,.4)});loose('#4d3a2e',WOOD,()=>block(f,1.45,2.95,y,y+2.9,.12));loose(PALE,PLAIN,()=>block(f,1.55,2.85,y+4.3,y+5.9,.5));for(const u of [.35,2.2,4.05])figure(...spot(f,u,.4,u===2.2?y+8:y+4.1),1.4,{ink:PALE,turn:288,n:6})}
      // Choir of 1600 with its wide pointed windows.
      const C=[[-11.6,-12.75],[1.2,-12.75],[1.2,-.5],[-11.6,-.5]],s=F([-9.2,-.5],[1.2,-.5]),e=F([1.2,-.5],[1.2,-12.75]),n=F([1.2,-12.75],[-11.6,-12.75])
      const gothic=(f,u,w,y=2.3,h=5)=>{const q=(g,o)=>[[u-w/2-g,y-g],[u+w/2+g,y-g],[u+w/2+g,y+h*.62],[u+w*.33+g*.7,y+h*.84],[u,y+h+g],[u-w*.33-g*.7,y+h*.84],[u-w/2-g,y+h*.62]].map(([a,b])=>spot(f,a,o,b));loose(RED,PLAIN,()=>k.polygon(q(.42,.03)));loose(DEEP,PLAIN,()=>k.polygon(q(.18,.05)));loose('#3a424a',GLASS,()=>k.polygon(q(0,.07)));loose(RED,PLAIN,()=>{for(const d of [-1/6,1/6])block(f,u+d*w*1.05-.06,u+d*w*1.05+.06,y,y+h*.68,.13,.05);const a=(c,d,r)=>arch(f,u+c,y+h*d,y+h*d,r,.09,.13,8,0,360);a(-w*.2,.7,w*.12);a(w*.2,.7,w*.12);a(0,.83,w*.13)});loose('#6a7076',PLAIN,()=>{for(const t of [.13,.26,.39,.52,.62])block(f,u-w/2,u+w/2,y+h*t-.02,y+h*t+.02,.1,.06)})}
      k.using({ink:WALL,kind:PLASTER},()=>k.solid(C,-1,9.6));gothic(s,1.4,1.3);gothic(s,3.9,1.5);gothic(s,7.3,2,2.2,5.6);gothic(e,3.6,2,2.2,5.6);gothic(e,8,1.7);gothic(e,11,1.3,2.4,4.6)
      loose(DEEP,PLAIN,()=>{for(const f of [s,e,n]){block(f,-.2,f.long+.2,9.1,9.5,.25);block(f,-.4,f.long+.4,9.5,9.8,.5)}})
      k.using({ink:LEAD,kind:SLATE},()=>{const y=9.75,t=15.4,A=[-12.4,y,.15],B=[1.85,y,.15],D=[1.85,y,-13.4],E=[-12.4,y,-13.4],r=[-4.4,t,-6.6],q=[-12.4,t,-6.6];k.quad(A,B,r,q);k.polygon([B,D,r]);k.quad(D,E,q,r);k.quad(E,D,B,A)})
      loose('#a48f7f',PLAIN,()=>{for(const u of [2.6,5.2])k.beam(spot(s,u,.2,-.6),spot(s,u,.2,-.4),.1)})
    })
    // The little round tower of red stone at its corner.
    {const a=[1.6,-.5],l=[[2.15,-.6],[1.95,.5],[1.75,.6],[1.75,2.2],[1.85,2.4],[1.65,2.6],[1.65,5.7],[1.95,6.2],[1.95,6.5]];loose(RED,ASHLAR,()=>{for(let i=1;i<l.length;i++)k.cone(...a,l[i-1][0],l[i][0],l[i-1][1],l[i][1],20,{under:false})});loose(DEEP,PLAIN,()=>{for(const [r,b,t] of [[1.85,.5,.75],[1.88,2.2,2.45],[1.8,3.1,3.3]])k.cone(...a,r,r,b,t,20);for(let b=60;b<300;b+=40){const f=side(...a,1.66,b,.4);block(f,0,.4,2.6,5.9,.14)}});dome(...a,[[1.9,6.4],[1.75,7.3],[1.25,8.1],[.4,8.6],[.05,8.75]],{n:16,turn:0,ink:RED})}
  }
  function well(){
    const [x,z]=WELL,y=ground(x+5,z+5)-.1,R=arc(x,z,3.9,22.5,382.5,8)
    item(['Well house','Brunnentempel'],['Built around 1600 over a well that is 102 metres deep. Fortune stands on its roof; on the side to the east a basin and carved scenes.','Um 1600 über einem 102 Meter tiefen Brunnen errichtet. Auf dem Dach steht Fortuna, im Osten ein Becken und Bilder in Stein.'],()=>{
      k.using({ink:'#d8cbb9',kind:PLASTER},()=>k.solid(R,y-.6,y+4.1));loose(RED,PLAIN,()=>{k.solid(arc(x,z,4.35,22.5,382.5,8),y+3.75,y+4.05);k.solid(arc(x,z,4.6,22.5,382.5,8),y+4.05,y+4.25)})
      for(let i=0;i<8;i++){
        const b=i*45,f=side(x,z,3.62,b,2.95),c=arc(x,z,4.35,22.5+b,22.5+b,1)[0];loose(RED,PLAIN,()=>{
          k.cone(...c,.5,.42,y-.3,y+.35,10);k.box(frame(...c,22.5+b),.5,.5,y+.35,y+1.05);k.cone(...c,.23,.2,y+1.05,y+3.3,10);k.cone(...c,.2,.36,y+3.3,y+3.75,8);k.beam([x+(c[0]-x)*1.02,y+4.3,z+(c[1]-z)*1.02],[x+(c[0]-x)*1.35,y+4.25,z+(c[1]-z)*1.35],.3,.3);k.box(frame(...c,22.5+b),.3,.3,y+4.2,y+5.25)
          block(f,-.15,3.1,y+5.05,y+5.22,.75,.5);for(let j=0;j<5;j++){const u=.2+j*.64,p=(a,h)=>spot(f,u+a,.62,y+4.3+h);for(let q=0;q<6;q++){const t=q*.9,s=t+.9,r=.3-q*.035,g=.3-(q+1)*.035;k.beam(p(.3+Math.cos(t)*r,.36+Math.sin(t)*r),p(.3+Math.cos(s)*g,.36+Math.sin(s)*g),.09,.1)}}
        })
        if([90,45,135].includes(b)){loose(RED,ASHLAR,()=>block(f,.2,2.75,y+.9,y+3.5,.06));loose('#6b6152',PLAIN,()=>{const r=[[.55,y+1.4],[2.4,y+1.4],[2.4,y+2.4],[2,y+3.05],[1.47,y+3.25],[.95,y+3.05],[.55,y+2.4]];k.polygon(r.map(([u,h])=>spot(f,u,.09,h)))});figure(...spot(f,1.4,.2,y+1.4),1.5,{ink:PALE,turn:b,n:6})}
        else if([270].includes(b)){loose(RED,PLAIN,()=>block(f,.75,2.2,y,y+3,.1));loose('#4d3a2e',WOOD,()=>block(f,.95,2,y,y+2.2,.14));loose('#2f353b',PLAIN,()=>block(f,.95,2,y+2.35,y+2.85,.14))}
        else{const p=(r,o)=>Array.from({length:14},(_,j)=>spot(f,1.47+Math.cos(j*.4488)*r*.8,o,y+2.3+Math.sin(j*.4488)*r));loose(RED,PLAIN,()=>k.polygon(p(.85,.06)));loose('#3a424a',GLASS,()=>k.polygon(p(.58,.1)))}
      }
      loose('#8d7a45',IRON,()=>k.cone(x,z,.25,.18,y+4.2,y+5,8));figure(x,y+4.95,z,2.7,{ink:'#8d6f3e',turn:90,arm:true});loose('#7d7a72',PAVING,()=>k.solid(arc(x,z,3.7,22.5,382.5,8),y+4.1,y+4.3))
      const e=side(x,z,5.6,90,7.6);loose(RED,PLAIN,()=>{k.box(e.frame(3.8,-.25),7.4,.5,y-.2,y+1.45);for(const u of [.1,7.5])k.box(e.frame(u,-1.2),.5,2,y-.2,y+1.45);block(e,-.25,7.85,y+1.4,y+1.58,.15,-.65)});loose(PALE,PLAIN,()=>{for(let i=0;i<=5;i++)block(e,i*1.46-.02,i*1.46+.32,y+.1,y+1.35,.06)});loose(DEEP,PLAIN,()=>{for(let i=0;i<5;i++)block(e,i*1.46+.42,i*1.46+1.34,y+.25,y+1.2,.05)});loose('#4b6670',GLASS,()=>k.quad(spot(e,.2,-.5,y+1.2),spot(e,7.4,-.5,y+1.2),spot(e,7.4,-2,y+1.2),spot(e,.2,-2,y+1.2)));loose('#8d8472',PLAIN,()=>k.box(e.frame(3.8,.1),8.6,1.4,y-.3,y+.12))
    })
  }
  function gate(){
    item(['Scherenberg Gate','Scherenbergtor'],['Two round gun towers and a drawbridge, built in 1482 under Bishop Rudolf von Scherenberg. In the niche stand Kilian, Kolonat and Totnan, above them the Madonna.','Zwei runde Geschütztürme und eine Zugbrücke, 1482 unter Bischof Rudolf von Scherenberg erbaut. In der Nische stehen Kilian, Kolonat und Totnan, darüber die Madonna.'],()=>{
      const T=[[-123.2,-2.75],[-123.4,-14.5]],f=F([-125.4,-12.2],[-125.4,-5]),L=f.long,c=3.6,y=.1,st='#b9ad97'
      for(const [i,t] of T.entries()){k.using({ink:st,kind:RUBBLE},()=>k.cone(...t,3.5,3.3,-12.4,13.2,32));cornice(...t,3.25,13.6,32);k.using({ink:CONE,kind:TILES},()=>{k.cone(...t,3.95,3.2,13.5,14.4,32);k.cone(...t,3.2,.08,14.4,20,32)});loose(DEEP,PLAIN,()=>k.cone(...t,3.5,3.5,8,8.28,32));knob(...t,19.9,1.3);for(const [b,h,w,q] of [[270,11.2,1.3,1.1],[i?325:215,11.2,1.3,1.1],[268,9,.7,.9],[i?320:220,9.2,.6,.8],[i?300:240,5.4,.8,.4],[i?290:250,1.6,.6,.5],[i?340:200,3,.5,.6]])port(...t,3.34,b,h,w,q,{bars:null,rim:h>11?.06:.2,ink:h>11?'#a3977f':RED})}
      wall(st,RUBBLE,f,[[0,-12],[L,-12],[L,13.3],[0,13.3]],[[f.at(c),y,'round',2.9,4.1,5.5,'open'],[f.at(c),4.95,'round',2.3,2.45,.5,'stone'],[f.at(c-2),5.1,'round',1.3,1.55,.35,'stone'],[f.at(c+2),5.1,'round',1.3,1.55,.35,'stone'],...win(f,c-1.55,8.75,.62,.95,{rim:.25}),...win(f,c+1.55,8.75,.62,.95,{rim:.25}),...win(f,c-2.1,11.6,.6,.7,{rim:.25,bars:[2,2]}),...win(f,c+2.1,11.6,.6,.7,{rim:.25,bars:[2,2]})])
      loose(DEEP,PLAIN,()=>{ledge(f,.9,L-.9,8.2,.24,.14);ledge(f,.9,L-.9,4.6,.2,.12);ledge(f,.4,L-.4,13,.3,.35);arch(f,c,4.95,6.25,1.16,.3,.16,12);for(const s of [-2,2])arch(f,c+s,5.1,6,.66,.24,.14,8);for(const s of [-1.3,1.3])block(f,c+s-.16,c+s+.16,4.7,5.9,.4,-.1,.05)});loose('#a3977f',PLAIN,()=>arch(f,c,y,2.75,1.46,.35,.12,12))
      loose(RED,PLAIN,()=>{for(const s of [-.75,0,.75])arch(f,c+s,5,6.2+(s?0:.35),.3,.08,-.3,6);block(f,c-.4,c+.4,8.4,8.75,.45,-.1,.05);for(const s of [-.42,.42])block(f,c+s-.07,c+s+.07,8.7,10.6,.2);block(f,c-.5,c+.5,10.6,10.9,.3);block(f,c-.25,c+.25,10.9,11.4,.2)});loose(PALE,PLAIN,()=>block(f,c-.4,c+.4,11.55,12.4,.1))
      for(const [s,h] of [[-.75,1.35],[0,1.75],[.75,1.35]])figure(...spot(f,c+s,-.2,5),h,{ink:PALE,turn:270,n:6});figure(...spot(f,c,.2,8.72),1.75,{ink:'#8d8066',turn:270,n:6})
      // Behind the front: the house over the way, with timbers to the south.
      const s=F([-123.7,-6],[-115.1,-6.5]),n=F([-115.8,-11.6],[-123.7,-11.6]),e=F([-115.1,-6.5],[-115.8,-11.6]),h=e.long;wall(WALL,PLASTER,s,[[0,-11],[s.long,-2],[s.long,9],[0,14.8]],[]);wall(WALL,PLASTER,n,[[0,-2],[n.long,-11],[n.long,14.8],[0,9]],[]);wall(WALL,PLASTER,e,[[0,-2],[h,-2],[h,9],[0,9]],[[e.at(h/2),y+.2,'round',3,3.9,5,'open'],...win(e,1.4,6,.9,1.2),...win(e,3.7,6,.9,1.2)]);truss(s,4.4,[[2.6,13.1],[s.long,9]],[4.4,7.2],{ink:'#5d4334',step:1.4});truss(e,4.9,[[0,9],[h,9]],[4.9],{ink:'#5d4334',step:1.05,free:[[.8,2,5.7,7.4],[3.1,4.3,5.7,7.4]]})
      k.using({ink:CONE,kind:TILES},()=>{const P=(x,z,y)=>[x,y,z];k.quad(P(-125.9,-13.4,13.35),P(-125.9,-4,13.35),P(-123.4,-4,15.7),P(-123.4,-13.4,15.7));k.quad(P(-114.6,-6,8.7),P(-114.6,-12.1,8.7),P(-123.4,-12.1,15.7),P(-123.4,-6,15.7))})
    })
    // Bridge over the ditch: two arches between stone walls.
    item(['Bridge over the ditch','Brücke über den Halsgraben'],['Once the last part was a drawbridge.','Einst war das letzte Stück eine Zugbrücke.'],()=>{
      const s=F([-140.4,-5],[-125.4,-6]),n=F([-125.4,-11.2],[-140.4,-10.4]),L=s.long,hole=f=>[4.3,10.6].map(u=>[f.at(u),-12,'round',4.8,7.6,5.2,'open'])
      wall(SAND,RUBBLE,s,[[0,-12.5],[L,-12.5],[L,.05],[0,.1]],hole(s));wall(SAND,RUBBLE,n,[[0,-12.5],[L,-12.5],[L,.1],[0,.05]],hole(n));loose('#a3977f',PLAIN,()=>{for(const f of [s,n])for(const u of [4.3,10.6])arch(f,u,-7.2,-6.8,2.42,.45,.1,12)});k.using({ink:'#8f897c',kind:PAVING},()=>k.quad([-140.9,.1,-4.9],[-125,.1,-5.9],[-125,.1,-11.3],[-140.9,.1,-10.5]));k.using({ink:SAND,kind:RUBBLE},()=>{for(const f of [s,n]){block(f,-3,L,0,1.05,0,-.55);block(f,-3,L,1.05,1.2,.08,-.63)}});loose('#4b4b49',IRON,()=>{for(const u of [2,7.4,12.8])k.beam(spot(s,u,.08,-3.4),spot(s,u,.08,-2.2),.1)})
    })
  }
  function court(){
    // Dormers, pipes, benches, lamps; the stair turret of the west wing; arches under the balcony.
    const pipe=(f,u,y0,y1)=>loose('#4c5148',IRON,()=>block(f,u-.08,u+.08,y0,y1,.16,.02)),n=F([-106.5,-12.1],[-29.6,-14]),s=F([15.1,25.6],[-55.3,29.6]),w=F([-88.1,29.6],[-91.4,-5]),e=F([16.2,-2.5],[15.6,12.4])
    for(const [f,us,t] of [[n,[13.1,39.4,52.4],14.2],[s,[2.4,26.2,40.9,69],13.8],[w,[.3,19.6],12.8],[e,[.4],15.4]])for(const u of us)pipe(f,u,0,t)
    const bench=(f,u)=>loose('#5b4a3a',WOOD,()=>{const y=ground(...f.at(u,1));block(f,u-.9,u+.9,y+.42,y+.5,.95,.4);block(f,u-.9,u+.9,y+.62,y+.95,.42,.34);for(const a of [-.75,.75])block(f,u+a-.05,u+a+.05,y,y+.45,.85,.4)});for(const u of [20.4,23.6,28.4,35])bench(n,u);for(const u of [47,51.4,55.6])bench(s,u)
    const lamp=(f,u,y)=>loose('#2d2c2b',IRON,()=>{k.beam(spot(f,u,.02,y),spot(f,u,.7,y+.3),.06);const [a,b,c]=spot(f,u,.7,y);k.cone(a,c,.1,.2,b-.35,b+.05,6);k.cone(a,c,.24,.03,b+.05,b+.25,6)});lamp(n,19,3);lamp(s,42.2,4.4);lamp(s,60,4.4);lamp(w,24,4);lamp(e,7,4.6)
    // Turret at the end of the north wing.
    {const c=[-108.8,-13.3],r=2.35;for(const [y,h] of [[19,1],[14.8,1.2],[10.6,1.2],[6.4,1.2],[2.4,1.2]])for(const b of [135,190])port(...c,r+.02,b,y,.7,h);cornice(...c,r-.05,20.9,24);dome(...c,[[r+.45,20.9],[r,21.4],[r+.05,22.4],[1.7,23.5],[.8,24.2],[.1,25.3]],{n:16,turn:0});knob(...c,25,1.5)}
    // Turret by the church, with a red portal.
    {const c=[.6,-16.5],r=3;cornice(...c,r-.05,20.5,24);for(const [y,b] of [[17.4,120],[17.4,170],[13,135],[9,130],[4.6,110],[4.6,160]])port(...c,r+.05,b,y,.8,1.5,{bars:[2,3]});const f=side(...c,r+.05,150,2.6),y=ground(...f.at(1.3,1));loose(RED,PLAIN,()=>{for(const u of [.1,2.1])block(f,u,u+.4,y,y+2.8,.45,-.6);block(f,-.05,2.65,y+2.8,y+3.15,.6,-.6);block(f,.7,1.9,y+3.15,y+4.1,.35,-.6);for(let i=0;i<16;i++)block(f,2.3+(i%2?-.35:0),2.75,y+4.4+i*.55,y+4.9+i*.55,.2,-.8)});loose('#4d3a2e',WOOD,()=>block(f,.55,2.05,y,y+2.4,.1,-.6));knob(...c,22.4,1.3)}
    // Balcony of the princes on two arches.
    {
      const st=[[3.3,5.3,1.55,7.2],[8.8,11.75,2.35,7.9]];for(const [a,b,wd,h] of st){const f=F([a,-15.6],[b,-15.6]),L=b-a,y=.4;wall(WALL,PLASTER,f,[[0,-1],[L,-1],[L,10.1],[0,10.1]],[[f.at(L/2),y,'round',wd,h,1.7,'open']]);loose(RED,PLAIN,()=>{arch(f,L/2,y,y+h-wd/2,wd/2,.3,.06,12);for(let i=0;i<10;i++)for(const s of [-1,1])block(f,L/2+s*(wd/2+.15)-(i%2?.32:.18),L/2+s*(wd/2+.15)+(i%2?.32:.18),y+i*.62,y+i*.62+.58,.08)});k.using({ink:'#8d8574',kind:PAVING},()=>k.solid([[a,-17.4],[b,-17.4],[b,-15.6],[a,-15.6]],9.6,10.15))}
      const b=F([3.3,-15.55],[11.8,-15.55]),d=F([11.75,-15.6],[12.4,-7]);loose(DEEP,PLAIN,()=>{block(b,-.1,b.long,9.9,10.25,.2);block(d,0,d.long,9.9,10.25,.2)});balustrade(b,0,b.long,10.2,{h:1,out:.05,ink:RED});balustrade(d,0,d.long,10.2,{h:1,out:.05,ink:RED});for(const u of [2,4.6,6.8])for(const y of [5]){loose(RED,PLAIN,()=>block(d,u-.6,u+.6,y-.15,y+1.7,.06));loose('#363e45',PLAIN,()=>block(d,u-.45,u+.45,y,y+1.55,.09))}
      for(const [f,u] of [[F([12.3,-4.1],[13.7,-2.6]),.02],[F([12.3,-4.1],[13.7,-2.6]),2.03],[F([13.7,-2.6],[16.2,-2.5]),.02]])quoins(f,u,1,19.6,{ink:RED,w:.36,h:.5});knob(14.8,-5.2,21.8,1.2)
    }
    // Curved gable of the west wing over the vineyard.
    {
      const f=F([-104.3,43.7],[-88.5,43.9]),L=f.long,c=7.7,half=[[8.05,13.2],[8.05,13.9],[7.2,14.1],[6.3,14.7],[5.8,15.7],[5.5,16.4],[5,16.5],[5,17],[4.2,17.3],[3.5,18.2],[3.1,19.3],[2.8,19.5],[2.8,20],[2,20.4],[1.3,21.2],[.8,22.2],[.7,22.6]],pts=[...half.map(([a,y])=>[c+a,y]),...[...half].reverse().map(([a,y])=>[Math.max(-.1,c-a),y])]
      k.using({ink:WALL,kind:PLASTER},()=>k.plate(f.frame(L/2,.1),pts.map(([u,y])=>[u-L/2,y]),[],.6));loose(RED,PLAIN,()=>{for(let i=0;i<pts.length;i++){const [a,b]=[pts[i],pts[(i+1)%pts.length]];if(i<pts.length-1)k.beam(spot(f,a[0],.1,a[1]),spot(f,b[0],.1,b[1]),.72,.22)}for(const [y,a] of [[13.2,8.05],[16.4,5],[19.5,2.8]])block(f,c-a,c+a,y,y+.24,.55,.3);k.box(f.frame(c,.1),1.4,.7,22.5,22.8)});figure(...spot(f,c,.1,22.8),1.1,{ink:RED,turn:180,n:6});for(const [u,y] of [[c-2.6,14.3],[c,14.3],[c+2.6,14.3],[c-1.2,17.4],[c+1.2,17.4]]){loose(RED,PLAIN,()=>block(f,u-.55,u+.55,y-.15,y+1.4,.46,.3));loose('#363e45',PLAIN,()=>block(f,u-.4,u+.4,y,y+1.25,.49,.3))}
      quoins(f,0,-.5,13.1,{ink:RED,w:.9,h:.52});quoins(f,L,-.5,13.1,{ink:RED,w:.9,h:.52})
    }
    // Chimneys as low vents with lids along the ridges.
    const vents=(a,b,n,low,high,back,ink=TILE)=>{const f=F(a,b);k.using({ink},()=>tools(k).sheds(f,low,high,back,Array.from({length:n},(_,i)=>[f.long*(i+.5)/n,low+(high-low)*(i%2?.3:.52)]),{w:.95,h:.55,ink,wall:'#4a3f38'}))}
    vents([-106.5,-12.1],[-29.6,-14],12,14.6,21,8.1);vents([24.3,-29.5],[-107.7,-24.5],17,15.2,21,6.8);vents([15.1,25.6],[-55.3,29.6],12,14,20,8.4);vents([-88.5,43.9],[-15.5,41.4],12,14.4,20,7.4);vents([-109,5.1],[-104.3,43.7],6,13.4,21,8);vents([-88.1,29.6],[-91.4,-5],6,13.6,21,8.4);vents([27.4,2],[27.6,-27.1],5,15.4,21,5);vents([16.2,-2.5],[14.9,21.2],4,16,21,6)
    vents([-185.2,-3.4],[-140.6,-10.8],6,8.4,13,6);vents([-138.7,36.3],[-185.2,38],6,7.4,12,6);vents([-191.2,49.6],[-137.2,48],6,7.4,12,6)
  }
  function annexes(){
    const deck=(ring,y,ink=TILE,kind=TILES)=>k.using({ink,kind},()=>{const [a,b,c,d]=ring,e=y[1],m=(p,q)=>[(p[0]+q[0])/2,e,(p[1]+q[1])/2],P=([x,z])=>[x,y[0],z],r=m(a,d),s=m(b,c),i=t=>[r[0]+(s[0]-r[0])*t,e,r[2]+(s[2]-r[2])*t],R=i(.42),S=i(.58);k.quad(P(a),P(b),S,R);k.quad(P(c),P(d),R,S);k.polygon([P(b),P(c),S]);k.polygon([P(d),P(a),R])})
    // Bay of the princes' building with red corner pillars, and the store below it.
    {
      const s=F([27.2,2.2],[29.6,2.2]),e=F([29.6,2.2],[29.7,-1.9]),n=F([29.7,-1.9],[27.6,-1.9]);for(const [f,l] of [[s,[[1.2,10.9,1.4,1.9,2],[1.2,4.6,1.4,2.1,2]]],[e,[[2.05,10.9,1.4,1.9,2],[2.05,5,1.4,2,2]]],[n,[[1.2,10.9,.9,1.9,1]]]])wall(WALL,PLASTER,f,[[0,-.5],[f.long,-.5],[f.long,16],[0,16]],l.flatMap(([u,y,w,h,c])=>win(f,u,y,w,h,{n:c})))
      loose(RED,PLAIN,()=>{for(const f of [s,e,n])for(const [y,h,o] of [[14.9,.25,.12],[15.3,.3,.25],[15.6,.4,.42]])block(f,-o,f.long+o,y,y+h,o);for(const [f,u] of [[e,.1],[e,e.long-.1]])for(const [a,b,w,o,l] of [[2.4,8.2,.42,.42,.62],[8.2,13.6,.36,.3,.38],[13.6,14.9,.3,.05,.3]])block(f,u-w,u+w,a,b,o,-.2,l)});quoins(e,0,3,14.8,{ink:RED,w:.9,h:.55});quoins(e,e.long,3,14.8,{ink:RED,w:.9,h:.55});deck([[26.4,2.8],[30.2,2.8],[30.3,-2.5],[26.4,-2.5]],[16,17.4])
      k.using({ink:WALL,kind:PLASTER},()=>k.solid([[27.5,6.2],[33.6,6.2],[33.9,-2.4],[28,-2.4]],-1,3.7));loose(LEAD,SLATE,()=>k.quad([34.2,3.6,6.5],[34.5,3.6,-2.7],[28,5,-2.7],[27.2,5,6.5]));loose('#2f2b27',PLAIN,()=>{const f=F([33.6,6.2],[33.9,-2.4]);block(f,2,2.25,1.6,2.8,.02);block(f,6,6.25,1.6,2.8,.02)})
      // House before the Randersacker Tower.
      const A=[[25,19.7],[29.8,19.5],[29.6,24.4],[25,24.4]],a=F([29.6,24.4],[29.8,19.5]),b=F([25.4,24.4],[29.6,24.4]),c=F([29.8,19.5],[25.4,19.7]);for(const [f,l] of [[a,[...win(a,2.4,3.6,1,1.4),[a.at(3.6),-2.2,'round',1.2,2.6,.5,'dark']]],[b,win(b,2.2,3.6,.9,1.2)],[c,[]]])wall(WALL,PLASTER,f,[[0,-7],[f.long,-7],[f.long,6.4],[0,6.4]],l);loose(RED,PLAIN,()=>{for(const f of [a,b,c]){block(f,-.1,f.long+.1,6,6.25,.15);block(f,-.3,f.long+.3,6.25,6.5,.35)}});k.using({ink:LEAD,kind:SLATE},()=>k.solid(A,6.4,6.5));deck([[24.6,25],[30.3,25],[30.4,18.9],[24.6,19.1]],[6.45,8.9],LEAD,SLATE)
      // Piers that hold the wall.
      for(const [z,w,t] of [[-18.6,1.7,9.6],[17.2,1,6.4]]){const [f,u]=EAST(z);k.using({ink:WALL,kind:PLASTER},()=>block(f,u-w/2,u+w/2,-1.5,t,1.2,-.1,2.4));loose(LEAD,PLAIN,()=>block(f,u-w/2-.1,u+w/2+.1,t,t+.14,1.35))}for(const [x,w,t] of [[14.9,1.2,9.2],[-1.2,1.5,9],[8.8,.8,6.5]]){const [f,u]=NORTH(x);k.using({ink:WALL,kind:PLASTER},()=>block(f,u-w/2,u+w/2,-1,t,.9,-.1,2.6));loose('#6f675c',TILES,()=>k.quad(spot(f,u-w/2-.1,1.1,t-.1),spot(f,u+w/2+.1,1.1,t-.1),spot(f,u+w/2+.1,-.05,t+.9),spot(f,u-w/2-.1,-.05,t+.9)))}
    }
    // Round white tower at the south-east corner, windows of the lower towers.
    {const c=[13.8,37];cornice(...c,4.65,15.4,32);for(const b of [100,140,180])for(const y of [11.6,7])port(...c,4.68,b,y,1,1.6,{bars:[2,3]});dome(...c,[[5.15,15.4],[4.6,16.6],[3.7,17.9],[2.4,18.9],[1,19.4],[.1,20.2]],{n:24,turn:0});knob(...c,20,1.6)}
    for(const [x,z,r,y,bs] of [[-119.5,-32.6,3.1,2.4,[330,60]],[-82.4,-34.9,3.1,2.2,[0,60,300]],[-40.2,-37.6,3,2,[0,50,310]],[-2,-40,3,1.8,[0,50,310]],[-115.3,49.5,3.45,5.8,[180,240,300,120]],[-82,53.2,3.1,3.2,[180,130,230]],[-32.8,52.8,3.45,-1.8,[180,130,230]],[-117.2,24,3,3.6,[270,230,310]],[29.2,-39.6,2.95,4.4,[0,320,70]],[29.2,-39.6,2.95,-.5,[340,40]],[22,46.6,2.95,-3.4,[180,130,220]]])for(const b of bs)port(x,z,r,b,y,.6,.8,{bars:[2,2],rim:.18});for(const [x,z,y] of [[-119.5,-32.6,8.7],[-82.4,-34.9,8.9],[-40.2,-37.6,8.4],[-2,-40,7.9],[-115.3,49.5,11.3],[-82,53.2,7.3],[-32.8,52.8,2.8],[-117.2,24,10.2],[41.5,39,5.4],[50,-39,4.9]])knob(x,z,y-.1,1.4)
    for(const [x,z,r,b0] of [[41.5,39,2.62,20],[50,-39,2.62,20]])for(let b=b0;b<380;b+=45)port(x,z,r,b,.2,1,1.7,{bars:[2,3],rim:.14})
  }
  function outer(){
    // Portal of Bishop Echter on the side to the west: four columns, a gable with Saint Michael.
    item(['Echter Gate','Echtertor'],['Gate of 1606 to the inner fortress. In the gable Saint Michael of red sandstone fights the devil.','Tor von 1606 zur inneren Festung. Im Giebel kämpft der Erzengel Michael aus rotem Sandstein mit dem Teufel.'],()=>{
      const f=F([-198.2,7.4],[-199.9,15.9]),c=4.3,y=.2;loose('#b9ad97',PLAIN,()=>{arch(f,c,y,y+2.8,1.62,.4,.14,12);for(const u of [-3,-2.15,2.15,3]){block(f,c+u-.35,c+u+.35,y,y+1.3,.95);const [a,b]=f.at(c+u,.6);k.cone(a,b,.28,.25,y+1.3,y+4.4,10);block(f,c+u-.34,c+u+.34,y+4.4,y+4.8,.95)}block(f,c-3.6,c+3.6,y+4.8,y+5.3,1.05);block(f,c-3.8,c+3.8,y+5.3,y+5.55,1.25);block(f,c-1.6,c+1.6,y+5.55,y+8.6,.5);for(const u of [-1.4,1.4])block(f,c+u-.22,c+u+.22,y+5.55,y+8.6,.75);block(f,c-1.9,c+1.9,y+8.6,y+8.95,.9);k.polygon([spot(f,c-1.8,.7,y+8.95),spot(f,c+1.8,.7,y+8.95),spot(f,c,.7,y+10.1)]);for(const u of [-3,3]){const [a,b]=f.at(c+u,.5);k.cone(a,b,.3,.05,y+5.6,y+8,4)}})
      loose('#7a6f5f',PLAIN,()=>block(f,c-.95,c+.95,y+5.8,y+8.3,.56));figure(...spot(f,c,.75,y+5.6),2.6,{ink:RED,turn:270,arm:true});loose(RED,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*.2,.62,y+7.6),spot(f,c+s*.75,.6,y+6.9),.5,.12);k.beam(spot(f,c-1,.9,y+7.9),spot(f,c+.5,1,y+5.7),.07)})
    })
    // Stair tower with a dome in the corner of the court.
    {const c=[-187,36.2],r=2.95;for(const b of [45,95])for(const y of [2.4,6.6,10.6])port(...c,r,b,y,.8,1.3,{bars:[2,3]});cornice(...c,r-.05,14.3,20);dome(...c,[[r+.5,14.3],[r+.05,14.9],[r+.1,16.2],[2.3,17.4],[1.1,18.2],[.8,18.5],[.8,19.4],[1,19.5],[.1,21]],{n:16,turn:0});knob(...c,20.8,1.5)}
    // Horse pond with red balusters.
    item(['Horse pond','Pferdeschwemme'],['Here the horses of the garrison were washed and watered.','Hier wurden die Pferde der Besatzung gewaschen und getränkt.'],()=>{
      const R=[[-166.6,12],[-153.4,12],[-153.4,22.6],[-166.6,22.6]],y=.5;k.using({ink:'#8f8878',kind:RUBBLE},()=>R.forEach((a,i)=>{const f=F(R[(i+1)%4],a),L=f.long;block(f,-.4,L+.4,-3,y,.4,-.1)}));loose('#5c6f63',GLASS,()=>k.quad([-166.6,.2,22.6],[-153.4,.2,22.6],[-153.4,.2,12],[-166.6,.2,12]));R.forEach((a,i)=>balustrade(F(R[(i+1)%4],a),0,F(R[(i+1)%4],a).long,y,{h:1,every:3.2,step:.36,ink:RED,out:.15}));for(const [a,b] of [[-160,12],[-166.6,17.3],[-153.4,17.3]]){loose(RED,PLAIN,()=>{k.box(frame(a,b),.9,.9,y,1.9);k.cone(a,b,.3,.5,1.9,2.5,10);k.cone(a,b,.5,.25,2.5,3.3,10);k.cone(a,b,.3,.1,3.3,4,10)})}
    })
    const f=F([-137.4,46.5],[-138.4,39.1]),g=F([-162.2,51],[-137.2,48]);quoins(f,0,-3,7,{ink:RED,w:.95,h:.55});quoins(g,g.long,-3,7,{ink:RED,w:.95,h:.55});const h=F([-140.2,-10.8],[-141,-19]);quoins(h,0,.2,8,{ink:RED,w:.95,h:.55})
  }
  function walls(){
    // The ring around the inner castle.
    ring([[27.3,-41.2,-.6,-13.4],[.6,-39.7,-.7,-13.2]]);ring([[-4.6,-39.3,-.6,-13],[-37.6,-37,-.4,-12.8]]);ring([[-42.8,-36.8,-.4,-12.6],[-79.9,-35.2,-.5,-12]]);ring([[-85.2,-34.9,.6,-12],[-117,-32.8,1.6,-12]],{walk:3});ring([[-121.8,-29.8,-.2,-12],[-122.4,-17.6,-.2,-12]],{walk:3})
    ring([[-121.8,.4,3.4,-12.4],[-119.8,21.2,3.4,-12.4]]);ring([[-119.6,26.8,3.4,-12.4],[-118.5,46.6,3.4,-12.8]]);ring([[-112,53.6,-.9,-14],[-84.6,55.2,-1,-14.4]]);ring([[-79.2,55.2,-2.4,-14.6],[-36,55.4,-2.4,-14.6]]);ring([[-29.8,55.4,-2.9,-14.6],[-9.4,54.6,-2.9,-14.8]]);ring([[11.8,49.4,-1.8,-15.4],[19.6,47.6,-1.8,-15.6]],{walk:2.4});ring([[24.8,45.6,-2.6,-15.8],[28,41.4,-2.4,-15.8]],{walk:2.4})
    ring([[-138.2,36.2,.1,-12.4],[-139.6,-4.6,.1,-12.4]],{walk:2.6,breast:1});ring([[-140.4,-11.2,.1,-12.4],[-141.2,-23.2,.1,-11]],{walk:2,breast:.9})
    // Bastions of the 17th century.
    item(['Bastions','Bastionen'],['After the Swedes had stormed the castle in 1631, Bishop Johann Philipp von Schönborn had it ringed with bastions from 1649.','Nachdem die Schweden die Burg 1631 erstürmt hatten, ließ Bischof Johann Philipp von Schönborn sie ab 1649 mit Bastionen umgeben.'],()=>{
      for(const [path,lean] of BASTIONS)rampart(path,{lean})
    })
  }
  function garden(){
    const y=-6.5,t=-2.1,low=-15.6
    item(['Prince’s garden','Fürstengarten'],['Laid out on a gun platform in the middle of the 17th century: beds, a fountain, two round flights of stairs and pavilions high above the town. Restored in the 1930s.','Mitte des 17. Jahrhunderts auf einer Geschützplattform angelegt: Beete, ein Brunnen, zwei runde Treppen und Pavillons hoch über der Stadt. In den 1930er-Jahren wiederhergestellt.'],()=>{
      const sand=['#b3a688',EARTH],wallInk='#a99d87',O=z=>[edge(z),z]
      k.using({ink:wallInk,kind:RUBBLE},()=>{
        k.solid([[52.9,-41.8],O(-25.2),...arc(44.9,-25.2,7,90,-90,24),[32.6,-25.2],[32.3,-41]],low,t,{top:['#a79c84',PAVING]});k.solid([O(20.4),O(41),[27.4,41],[29,29],[30.6,20.4],...arc(39.9,20.4,7,270,90,24)],low,t,{top:['#a79c84',PAVING]})
        k.solid([O(-25.2),O(-3.4),[53.4,-3.2],[53.4,2.8],O(3),O(20.4),[edge(20.4)-4.4,20.4],[edge(0)-4.4,0],[edge(-25.2)-4.4,-25.2]],low,y,{top:sand});k.solid([[27.6,37.2],[45,37.2],[45,41],[27.4,41]],t-.2,1.5,{top:['#a79c84',PAVING]});for(const z of [-31,-19,12,24,35]){const f=F([edge(z+1),z+1],[edge(z-1),z-1]);block(f,.2,1.8,low,y-1.5,.9,-.2,1.6)}
        // Wall below the princes' building.
        k.solid([[27.4,-26.6],[32.4,-26.6],[32.4,-12],[35.1,-12],[34.8,6.2],[31.3,6.2],[30.3,20],[25.6,20]],y-2,.5,{top:['#8b8a68',EARTH]});for(const [a,b] of [[[32.4,-12],[32.4,-26.6]],[[34.8,6.2],[35.1,-12]],[[30.3,20],[31.3,6.2]]]){const f=F(a,b);block(f,0,f.long,.4,1.35,.02,-.5)}
      })
      k.using({ink:'#b3a688',kind:EARTH},()=>k.quad([33,y+.03,20.4],[edge(20.4),y+.03,20.4],[edge(-25.2),y+.03,-25.2],[33,y+.03,-25.2]))
      const S='#c2b190',hedge='#4d6a35',B=(a,b,h,o)=>{const f=F(a,b);balustrade(f,0,f.long,h,{h:.95,every:2.7,step:.42,ink:S,...o})}
      B(O(-4),O(-25.2),y);B([53.3,2.6],[53.3,-3],y);B(O(20.4),O(3.6),y);B(O(3.4),[53.3,3],y);B([53.3,-3.3],O(-3.6),y);B(O(-25.2),[52.9,-36],t);B(O(35),O(20.4),t);B([47,-41.7],[33,-41.2],t);B([44.9,41],[44.9,37.4],1.5);B([27.6,40.9],[38.5,40.9],1.5);B([38.6,37.3],[28,37.3],1.5)
      // Two round flights of stairs on each side.
      for(const [x,z,turn] of STAIRS){
        const n=17,r0=4.6,r1=7,q=(r,b)=>{const a=(b+turn)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]},h=(t-y)/n
        k.using({ink:'#9d9482',kind:ASHLAR},()=>{k.solid([q(r0,-14),q(r1,-14),q(r1,0),q(r1,14),q(r0,14),q(r0,0)],y-1,t);for(const s of [-1,1])for(let i=0;i<n;i++){const a=s*(14+76*i/n),b=s*(14+76*(i+1)/n);k.solid([q(r0,a),q(r1,a),q(r1,b),q(r0,b)],y-1,t-h*(i+1)+.02)}})
        for(const s of [-1,1])for(const r of [r0+.1,r1-.1]){const m=7,pt=i=>[...q(r,s*(14+76*i/m)),t-(t-y)*i/m];loose(S,PLAIN,()=>{for(let i=0;i<m;i++){const [a,b]=[pt(i),pt(i+1)];for(const [d,w] of [[.12,.22],[.98,.26]])k.beam([a[0],a[2]+d,a[1]],[b[0],b[2]+d,b[1]],w,.15);const c=r>5?4:3;for(let j=0;j<c;j++){const e=(j+.5)/c;k.cone(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,.09,.05,a[2]+(b[2]-a[2])*e+.15,a[2]+(b[2]-a[2])*e+.95,5,{under:false,over:false})}}const [c,d,e]=pt(m);k.box(frame(c,d,turn),.42,.42,e,e+1.15)});if(r<5&&s>0)loose(S,PLAIN,()=>{const c=[-14,-5,5,14].map(b=>q(r,b));for(let i=0;i<3;i++)for(const d of [.12,.98])k.beam([c[i][0],t+d,c[i][1]],[c[i+1][0],t+d,c[i+1][1]],.24,.15);for(let b=-12;b<13;b+=4)k.cone(...q(r,b),.09,.05,t+.15,t+.95,5,{under:false,over:false})})}
        // Fountain of bowls in the niche, statues before the stairs.
        const [a,b]=q(3.4,0);loose('#a69c87',PLAIN,()=>{k.cone(a,b,1.1,1.25,y,y+.5,14);for(const [r,v] of [[1.1,1.1],[.85,1.9],[.65,2.6],[.45,3.2]]){k.cone(a,b,.14,.14,y+v-.8,y+v,8);k.cone(a,b,.15,r,y+v,y+v+.3,14)}});for(const s of [-1,1]){const [c,d]=q(5.8,s*78+(s>0?24:-24)),g=[c+(x-c)*.25,d-Math.cos(turn/57.3)*-1.6];loose(S,PLAIN,()=>k.box(frame(...g),1,1,y,y+1));figure(g[0],y+1,g[1],1.9,{ink:'#cdb98e',turn:turn+180})}
        loose('#5a7a3c',LEAVES,()=>{for(const s of [-32,34])for(let i=0;i<5;i++){const [c,d]=q(4.35,s+i*3-6);k.cone(c,d,.5,.2,y,y+1.6+i%3*.7,6)}})
      }
      // Beds with box hedges around two round beds and the fountain.
      const mid=z=>44.9-(z+25.2)*.1096,P=(u,z)=>[mid(z)+u,z]
      const bed=(z0,z1,far,near)=>{for(const s of [-1,1]){const r=[[1,z0],[4.6,z0],[4.6,far],[3,far],[1,near]].map(([u,z])=>P(u*s,z));loose(hedge,LEAVES,()=>r.forEach((a,i)=>{const b=r[(i+1)%r.length];k.beam([a[0],y+.28,a[1]],[b[0],y+.28,b[1]],.42,.5)}));loose('#6a5a48',EARTH,()=>{const g=r.map(([a,b])=>[a,y+.07,b]);k.polygon(area(r)>0?[...g].reverse():g)});loose(z0+z1>-10&&z0+z1<4?'#8a78b0':'#b9bcae',LEAVES,()=>{const lo=Math.min(z0,far),hi=Math.max(z0,far);for(let z=lo+.7;z<hi-.5;z+=.9)for(let u=1.5;u<4.4;u+=.75){const [a,b]=P(u*s,z);if(within(r,a,b))k.cone(a,b,.22,.08,y+.05,y+.38,5,{under:false,over:false})}})}}
      const area=r=>r.reduce((n,[a,b],i)=>{const [c,d]=r[(i+1)%r.length];return n+a*d-c*b},0)
      bed(-20.6,-13.4,-13.4,-14.4);bed(-4.6,-11.8,-11.8,-10.8);bed(2,8.4,8.4,7.4);bed(16.6,10,10,11)
      for(const z of [-12.6,9.2]){const c=arc(...P(0,z),1.35,0,360,12);loose(hedge,LEAVES,()=>c.forEach((a,i)=>{const b=c[(i+1)%12];k.beam([a[0],y+.28,a[1]],[b[0],y+.28,b[1]],.4,.5)}));loose('#c98a4a',LEAVES,()=>k.cone(...P(0,z),.9,.3,y,y+.45,9))}
      {const c=P(0,-1.3);loose('#9d9482',PLAIN,()=>{k.cone(...c,2.1,2.1,y,y+.42,8);k.cone(...c,.25,.2,y+.4,y+1.1,8)});loose('#55707a',GLASS,()=>k.cone(...c,1.8,1.8,y+.4,y+.45,8))}for(const [u,z] of [[-5.4,-21.6],[5.4,-21.6],[-5.4,17.4],[5.4,17.4]]){const c=P(u,z);loose(S,PLAIN,()=>k.box(frame(...c),.9,.9,y,y+1));figure(c[0],y+1,c[1],1.9,{ink:'#cdb98e',turn:z<0?180:0})}
      for(const z of [-31,-25.4,20.6,33]){const [a]=O(z);vase(a-.1,t+.9,z,.9,{ink:S})}
      loose('#4d6a35',LEAVES,()=>{for(const [a,b,h] of [[[32.7,-12.3],[32.8,-24.6],3.4],[[35.2,4.6],[35.4,-11],3.2],[[31.2,18.6],[31.7,7],3]]){const f=F(a,b);for(let u=0;u<f.long-.5;u+=1.1)block(f,u,u+1.12,y,y+h+Math.sin(u*2.1)*.5,.35,-.2)}})
    })
  }
}

export const castle=surveyed({
  id:'marienberg',name:['Marienberg Fortress','Festung Marienberg'],place:['Germany','Deutschland'],spot:[9.9215,49.7898],zero:266,survey:300,reach:250,park:140,
  level:[...CUTS,[GARDEN,-6.8],[COURT,.55]],
  look:{wall:[WALL,PLASTER],trim:'#a0705f',windows:{wide:1.05,high:1.6,every:4.2,story:4},dormers:{every:7},openings,
    without:[[-126,-20],[-114,-19.2],[-114,-5.4],[-119.8,.6],[-127,.6]],
    paintRoof:(x,y,z,n)=>Math.hypot(x+108.8,z+13.3)<2.6||Math.hypot(x-13.8,z-37)<4.8?false:Math.hypot(x-.6,z+16.5)<3.6&&y>19||Math.hypot(x-28.9,z+31.4)<6.4&&y>22?[LEAD,SLATE]:null,
    eaves:(x,y,z)=>Math.hypot(x+108.8,z+13.3)<2.7||Math.hypot(x-13.8,z-37)<5||Math.hypot(x-.6,z+16.5)<3.3||x>24&&z<-26.8?0:.42,
    parts:[
      [60.55,-20,{skip:true}],[80,98,{skip:true}],
      [...KEEP,{skip:true}],[...CHURCH,{skip:true}],[...WELL,{skip:true}],[1.4,.4,{skip:true}],[-112.7,-24.6,{skip:true}],[20,26.5,{skip:true}],[-133,-8,{skip:true}],[29.8,.5,{skip:true}],[10.3,-16.6,{skip:true}],[4.3,-16.5,{skip:true}],
      [-60,-20,{...plain,roof:[TILE,TILES],trim:RED,name:['North wing and princes’ building','Nordflügel und Fürstenbau'],text:['The bishops lived in the wing to the town. The great hall wing and the archive follow to the west. All burned out on 16 March 1945 and were rebuilt by 1982.','Im Flügel zur Stadt wohnten die Fürstbischöfe. Nach Westen folgen die Säle und das Archiv. Alles brannte am 16. März 1945 aus und war bis 1982 wieder aufgebaut.']}],
      [-60,38,{...plain,roof:[TILE,TILES],trim:RED,name:['South wing with the library','Südflügel mit der Bibliothek'],text:['Built around 1600 under Bishop Julius Echter, who kept his library here.','Um 1600 unter Bischof Julius Echter erbaut, der hier seine Bibliothek hatte.']}],
      [0,47,{...plain,roof:[LEAD,SLATE],trim:RED}],[29.2,-39.6,{...stone,roof:[LEAD,SLATE],name:['Kitchen tower','Küchenturm'],text:['Added in the 16th century.','Im 16. Jahrhundert angebaut.']}],[40,-46,{...plain,wall:[SAND,RUBBLE],roof:['#6d5a50',TILES]}],
      ...[[-119.5,-32.6],[-82.4,-34.9],[-40.2,-37.6],[-2,-40],[-115.3,49.5],[-117.2,24]].map(p=>[...p,{...stone,roof:[CONE,TILES]}]),...[[-82,53.2],[-32.8,52.8],[22,46.6]].map(p=>[...p,{...stone,roof:[LEAD,SLATE]}]),[-1,54,{...stone}],
      ...[[41.5,39],[50,-39]].map(p=>[...p,{...plain,wall:['#b08f7c',ASHLAR],trim:DEEP,roof:[LEAD,SLATE]}]),[-58,-29,{skip:true}],[-17,-32,{...stone}],
      [-160,-14,{...plain,trim:RED,roof:[TILE,TILES]}],[-150,43,{...plain,trim:RED,roof:[TILE,TILES]}],[-195,25,{...plain,trim:RED,roof:[TILE,TILES]}],[-187,36.2,{...plain,trim:RED,roof:[LEAD,SLATE]}],[-194,-12,{windows:{every:4.4,story:4},trim:RED,dormers:false,roof:[TILE,TILES]}],[-150,-38,{windows:{every:4,story:4},dormers:false,trim:RED,roof:[TILE,TILES]}],
      [-278,0,{wall:['#d6c6ae',PLASTER],trim:RED,roof:[LEAD,SLATE],windows:{wide:1.2,high:1.7,every:4.6,story:4.2},dormers:false,chimneys:false,name:['New Arsenal','Neues Zeughaus'],text:['Built from 1709 to 1712 by Andreas Müller. Since 1947 it has housed the museum of Main Franconia.','1709 bis 1712 von Andreas Müller erbaut. Seit 1947 ist hier das Mainfränkische Museum.']}]
    ]},
  more,
  about:['Walls, roofs and the ground come from the official 3D survey of today. The towers of Saint Kilian and of Randersacker, the keep, the church, the well house, the gate, the garden and the ramparts are drawn by hand after photographs, and so are the windows of the fortress; small heights and carvings are estimated. The scaffolding of the current restoration is left out. Houses of the town have windows by rule. The survey does not show the inside.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Kiliansturm, Randersackerer Turm, Bergfried, Kirche, Brunnentempel, Tor, Garten und Wälle sind von Hand nach Fotografien gezeichnet, ebenso die Fenster der Festung; kleine Höhen und Bildwerke sind geschätzt. Die Gerüste der laufenden Sanierung fehlen. Die Häuser der Stadt haben Fenster nach Regeln. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['The fortress above the Main, with vineyards up to its bastions.','Die Festung über dem Main, mit Weinbergen bis an die Bastionen.']]],
  home:[[-30,2,6],135,19,330],
  sights:[[['From the old bridge','Von der alten Mainbrücke'],[-20,6,10],72,8,300],[['Prince’s garden','Fürstengarten'],[42,-4,0],80,24,75],[['Inner court','Innerer Hof'],[-30,7,4],215,24,75],[['Well house and church','Brunnentempel und Kirche'],[-9,4,4],125,16,24],[['Scherenberg Gate','Scherenbergtor'],[-124,5,-8],268,8,42],[['Outer ward','Vorburg'],[-165,3,12],250,30,120],[['Over the vineyard','Über dem Weinberg'],[-50,2,45],190,14,190],[['From above','Von oben'],[-40,0,10],180,60,400]],
  story:[['The hill was a refuge long before the castle: a church was consecrated here in 706. Bishop Konrad of Querfurt fortified it in 1201, and from 1253 the bishops of Würzburg lived up here, safe from their own citizens. In 1525 some 15,000 peasants besieged about 400 defenders for weeks and could not take it.','Der Berg war Zuflucht lange vor der Burg: 706 wurde hier eine Kirche geweiht. Bischof Konrad von Querfurt befestigte ihn 1201, und ab 1253 wohnten die Würzburger Bischöfe hier oben, sicher vor den eigenen Bürgern. 1525 belagerten rund 15.000 Bauern wochenlang etwa 400 Verteidiger und kamen nicht hinein.'],
    ['After fires in 1572 and 1600 Bishop Julius Echter turned the castle into a palace of the Renaissance with three great towers. The Swedes of Gustavus Adolphus stormed it on 18 October 1631. Afterwards the bishops had the ring of bastions built. When they moved to the new Residence in the town in 1719, only the garrison stayed.','Nach Bränden 1572 und 1600 machte Bischof Julius Echter die Burg zu einem Schloss der Renaissance mit drei großen Türmen. Die Schweden Gustav Adolfs stürmten sie am 18. Oktober 1631. Danach ließen die Bischöfe den Kranz der Bastionen bauen. Als sie 1719 in die Stadt zogen, blieb nur die Garnison.'],
    ['Bombs burned the main castle out on 16 March 1945; the work on it lasted until 1982. Today the state archive and a museum are housed here.','Am 16. März 1945 brannte die Hauptburg nach Bomben aus, die Arbeiten daran dauerten bis 1982. Heute sind hier das Staatsarchiv und ein Museum untergebracht.']],
  sources:[['Historical Lexicon of Bavaria','https://www.historisches-lexikon-bayerns.de/Lexikon/W%C3%BCrzburg,_Festung_Marienberg'],['Walk through Marienberg Fortress, mein-wuerzburg.com','https://www.mein-wuerzburg.com/festungsrundgang.htm']]
})
