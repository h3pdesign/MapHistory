import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {GLASS,PAVING,PLAIN,PLASTER,ROCK,RUBBLE,SLATE,TILES,within} from './kit.js'

// Walls and roofs are measured. The painted windows and oriels, gables, towers and the high ring wall are set by hand after photographs.
const WALL='#e9e0cd',WHITE='#eeebe3',RED='#a05c47',FADED='#b3b0ad',GREY='#a19ea2',DARK='#737079',LEAD='#84848a',WINE='#93423f',OCHRE='#d0a764',BRICK='#b8694f',MAROON='#6b3f45',STONE='#a39d90',TIP='#4a4c52',GOLD='#d9a63a'
const LINE={'#b3b0ad':'#989596','#a19ea2':'#737079'}
const plain={windows:null,dormers:false,chimneys:false,finial:0},own={...plain,loose:false,wall:[WALL,PLASTER],roof:[RED,TILES],trim:'#cfc8ba'},lantern=(x,z)=>Math.hypot(x+1.8,z-59.6)<2.6,abbey={...plain,loose:false,wall:['#f1ede3',PLASTER],roof:['#96523f',TILES],trim:'#f3eee2'}
// The fronts, from left to right as seen by somebody before them.
const NORTH=F([-95.8,-34.1],[-48.1,-42.2]),WEST=F([-73.3,-2.3],[-81.3,-12.8]),WESTN=F([-88.7,-21],[-95.8,-34.1]),TOWER=F([-81.3,-12.8],[-88.7,-21]),SOUTH=F([-43.9,-15.3],[-68.6,-1.4]),CHAPEL=F([-32.5,-22.3],[-43.9,-15.3])
const VALLEY=F([-51.7,2.4],[-27.2,-13]),VALLEY2=F([-65.2,9.3],[-51.7,2.4]),BACK=F([-102.6,-33.4],[-93.6,-16.6]),BACK2=F([-86.2,-8.6],[-76,2.6]),GABLE=F([-76,2.6],[-71.1,11]),STREET=F([-61.9,-49.6],[-74.4,-49.1]),STREET2=F([-74.4,-49.1],[-99.6,-45.7])
const STORK=F([-99.6,-45.7],[-106.6,-44.8]),STORK2=F([-109.8,-39],[-107.4,-31.9]),TURRET=F([-50.6,-55.9],[-56.6,-54.3])

/** What all the fronts share: painted frames, oriels and corner stones, flat on the wall. */
function painter(k){
  const m=carpenter(k,{stone:WALL,trim:'#c9c6c0',roof:RED,dark:'#4c3a33',shutter:['#a8383c','#f1ebdf'],bar:'#4d4c4f'}),{loose}=m
  const flat=(f,pts,ink,o=.03,kind=PLAIN)=>loose(ink,kind,()=>k.polygon(pts.map(([u,y])=>spot(f,u,o,y))))
  const line=(f,pts,ink,w=.1,o=.045)=>loose(ink,PLAIN,()=>{for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l*w/2,y=(b[0]-a[0])/l*w/2;k.quad(spot(f,a[0]-x,o,a[1]-y),spot(f,b[0]-x,o,b[1]-y),spot(f,b[0]+x,o,b[1]+y),spot(f,a[0]+x,o,a[1]+y))}})
  const box=(f,a,b,y0,y1,ink,o)=>flat(f,[[a,y0],[b,y0],[b,y1],[a,y1]],ink,o)
  /** A painted frame that leaves the window free. */
  const rim=(f,u,y,w,h,ink,e=.22,o)=>{for(const q of [[u-w/2-e,u-w/2,y-e,y+h+e],[u+w/2,u+w/2+e,y-e,y+h+e],[u-w/2,u+w/2,y-e,y],[u-w/2,u+w/2,y+h,y+h+e]])box(f,...q,ink,o)}
  const disc=(f,u,y,r,ink,o,n=24)=>flat(f,Array.from({length:n},(_,i)=>[u+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r]),ink,o)
  const cross=(f,u,y,h,ink)=>{line(f,[[u,y],[u,y+h]],ink,.1);line(f,[[u-h*.32,y+h*.62],[u+h*.32,y+h*.62]],ink,.13);for(const s of [-1,1])flat(f,[[u+s*h*.32-.09,y+h*.5],[u+s*h*.32+.09,y+h*.5],[u+s*h*.32+.09,y+h*.75],[u+s*h*.32-.09,y+h*.75]],ink,.045)}
  /** A window in a painted Gothic frame: an ogee with a flower above, crossed staves below. */
  const gothic=(f,u,y,w,h,ink=GREY)=>{
    const a=w/2+.24,t=y+h+.2,dark=LINE[ink]
    box(f,u-a,u-w/2,y-.2,t,ink);box(f,u+w/2,u+a,y-.2,t,ink);box(f,u-a,u+a,y+h,t,ink);box(f,u-a,u+a,y-.24,y,ink)
    for(const s of [-1,1]){
      const p=(q,v)=>[u+s*q,v],g=(pts,c,b,o)=>line(f,s<0?pts:pts.slice().reverse(),c,b,o)
      g([p(a+.12,t-.34),p(a+.06,t+.02),p(a*.72,t+.3),p(a*.3,t+.42),p(0,t+.78)],ink,.17);g([p(a+.02,t+.02),p(a*.66,t+.22),p(a*.26,t+.34),p(0,t+.6)],dark,.05,.055)
      g([p(a-.02,t-.2),p(a-.02,y-.2)],dark,.05,.055);line(f,[p(a+.16,y-.62),p(a-.24,y-.14)],ink,.11);line(f,[p(a-.18,y-.62),p(a+.2,y-.14)],ink,.11)
      line(f,[p(a+.05,t-.25),p(a+.3,t-.02)],ink,.1)
    }
    line(f,[[u-a,y-.34],[u+a,y-.34]],ink,.1);cross(f,u,t+.68,.72,ink)
  }
  /** A painted oriel around a window or a blind one: y and h of the window in it. */
  const oriel=(f,u,y,w,h,ink=GREY,{low=1,wide=1.05,blind,stem=.62}={})=>{
    const r=(w+wide)/2,y0=y-low,y1=y+h+.35,dark=LINE[ink],pale=ink===GREY?'#a5a3a9':'#cbc8c2',q=r*.7
    if(blind)box(f,u-r,u+r,y0,y1,pale,.025);else{box(f,u-r,u+r,y0,y,pale,.025);box(f,u-r,u+r,y+h,y1,pale,.025);for(const s of [-1,1])box(f,u+Math.min(s*r,s*w/2),u+Math.max(s*r,s*w/2),y,y+h,pale,.025)}
    box(f,u-r,u-q,y0,y1,ink,.032);box(f,u+q,u+r,y0,y1,dark,.032)
    flat(f,[[u-r-.08,y0],[u-r*.62,y0-.4*stem],[u-r*.2,y0-.95*stem],[u,y0-1.25*stem],[u+r*.2,y0-.95*stem],[u+r*.62,y0-.4*stem],[u+r+.08,y0]],ink,.028);line(f,[[u-r*.62,y0-.4*stem],[u+r*.62,y0-.4*stem]],dark,.07);line(f,[[u-r*.2,y0-.95*stem],[u+r*.2,y0-.95*stem]],dark,.07);flat(f,[[u-.1,y0-1.5*stem],[u+.1,y0-1.5*stem],[u+.1,y0-1.2*stem],[u-.1,y0-1.2*stem]],WINE,.04)
    for(const v of [y0,y-.2,y1])line(f,[[u-r-.07,v],[u+r+.07,v]],dark,.11)
    const n=3;for(let i=0;i<n;i++){const a=u-q+i*2*q/n,b=a+2*q/n;line(f,[[a,y0+.1],[b,y-.3]],dark,.055);line(f,[[a,y-.3],[b,y0+.1]],dark,.055)}
    if(blind)for(let i=0;i<4;i++)line(f,[[u-q+i*q*2/3,y-.1],[u-q+i*q*2/3,y1-.1]],dark,.07)
    flat(f,[[u-r,y1+.06],[u+r,y1+.06],[u+r*.62,y1+.4],[u+r*.42,y1+.85],[u-r*.42,y1+.85],[u-r*.62,y1+.4]],ink===GREY?'#a0594d':'#c39a88',.03)
    for(const s of [-1,-.42,.42,1]){const x=u+s*r;line(f,[[x,y1],[x,y1+(Math.abs(s)<1?1.15:.75)]],ink,.13,.05)}
  }
  /** Painted corner stones: long and short ones in turn, red, ochre and grey. */
  const stones=(f,u,s,y0,y1,inks=[BRICK,OCHRE,GREY],e=.62,long=.95,short=.55)=>{for(let y=y0,i=0;y<y1-.1;y+=e,i++){const w=i%2?short:long;box(f,Math.min(u,u+s*w),Math.max(u,u+s*w),y+.03,Math.min(y1,y+e)-.03,inks[i%inks.length],.03)}}
  /** A window that is only a frame with glass before a measured wall, for long rows. */
  const sheet=(f,u,y,w,h,{ink='#f7f3ea',round,rim=.16,glass='#465058',o=.02}={})=>{
    const ring=(e)=>round?[[u-w/2-e,y-e],[u+w/2+e,y-e],...Array.from({length:7},(_,i)=>{const a=i/6*Math.PI,r=w/2+e;return [u+Math.cos(a)*r,y+h-w/2+Math.sin(a)*r]})]:[[u-w/2-e,y-e],[u+w/2+e,y-e],[u+w/2+e,y+h+e],[u-w/2-e,y+h+e]]
    flat(f,ring(rim),ink,o);flat(f,ring(0),glass,o+.035,GLASS);box(f,u-.035,u+.035,y,y+h-(round?.1:0),ink,o+.06);box(f,u-w/2,u+w/2,y+h*.62,y+h*.62+.06,ink,o+.06)
  }
  const eye=(f,u,y,a,b,ink='#e2c67e',o=.02)=>{const p=q=>Array.from({length:16},(_,i)=>[u+Math.cos(i/16*6.2832)*(a+q),y+Math.sin(i/16*6.2832)*(b+q)]);flat(f,p(.18),ink,o);flat(f,p(0),'#465058',o+.035,GLASS);line(f,[[u,y-b],[u,y+b]],ink,.07,o+.06);line(f,[[u-a,y],[u+a,y]],ink,.07,o+.06)}
  /** A clock: square field, ring of hours, gold hands. */
  const clock=(f,u,y,r,{field=BRICK,edge=OCHRE,face='#e9e6dd',mid='#2d4f78',o=.03}={})=>{
    if(field){box(f,u-r*1.24,u+r*1.24,y-r*1.24,y+r*1.24,edge,o);box(f,u-r*1.12,u+r*1.12,y-r*1.12,y+r*1.12,field,o+.02)}
    disc(f,u,y,r,face,o+.04);disc(f,u,y,r*.62,mid,o+.06);for(let i=0;i<12;i++){const a=i*Math.PI/6;line(f,[[u+Math.sin(a)*r*.7,y+Math.cos(a)*r*.7],[u+Math.sin(a)*r*.93,y+Math.cos(a)*r*.93]],'#2b2b2e',r*.07,o+.07)}
    line(f,[[u,y],[u+r*.42,y+r*.3]],GOLD,r*.11,o+.09);line(f,[[u,y],[u-r*.2,y+r*.78]],GOLD,r*.08,o+.1)
  }
  /** A sundial: rays in a ring. from, to: degrees of its hours. */
  const dial=(f,u,y,r,{ink=OCHRE,from=190,to=350,ring=true}={})=>{
    const p=(a,q)=>[u+Math.cos(a/57.2958)*r*q,y+Math.sin(a/57.2958)*r*q],n=16;if(ring)for(let i=0;i<n;i++){const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;flat(f,[p(a,.78),p(a,1),p(b,1),p(b,.78)],i%2?'#e6cf9a':'#dcbf7e');line(f,[p(a,.98),p(b,.98)],ink,r*.07)}
    for(let i=0;i<=8;i++)line(f,[p(from+(to-from)*i/8,.12),p(from+(to-from)*i/8,.76)],ink,r*.035);disc(f,u,y,r*.17,GOLD,.05,12);loose('#3d3a36',PLAIN,()=>k.beam(spot(f,u,.05,y),spot(f,u,r*.42,y-r*.4),.06))
  }
  /** A red door in a pointed or round opening of the wall. */
  const gate=(f,u,y,w,h,{kind='round',ink=GREY,red=WINE,rim=.3}={})=>{
    const s=y+h-w/2,p=e=>{const r=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;r.push([u+Math.cos(a)*(w/2+e),s+Math.sin(a)*(w/2+e)*(kind==='pointed'?1.25:1)])}return r},o=p(rim*.55);loose(ink,PLAIN,()=>{});line(f,[[u+w/2+rim*.55,y],...o,[u-w/2-rim*.55,y]].reverse(),ink,rim)
    flat(f,[[u-w/2,y],[u+w/2,y],...p(0)],red,-.3);line(f,[[u,y],[u,y+h*.95]],'#5d2025',.05,-.27);return [[f.at(u),y,kind,w,h,.4,'dark']]
  }
  /** Piers along the slopes of a gable: [x, z, y] from left to right. */
  const crow=(path,{ink=LEAD,every=1.5,w=.72,up=.95,down=.75,thick=.62,cap=ink,shaft=ink}={})=>path.slice(1).forEach((b,i)=>{
    const a=path[i],f=F(a,b),n=Math.max(1,Math.round(f.long/every)),y=u=>a[2]+(b[2]-a[2])*u/f.long
    loose(ink,PLAIN,()=>{k.beam(spot(f,0,-.18,a[2]+.05),spot(f,f.long,-.18,b[2]+.05),.62,.26);for(let j=i?1:0;j<=n;j++){const u=j*f.long/n;m.block(f,u-w/2-.06,u+w/2+.06,y(u)+up,y(u)+up+.2,.2,-thick)}})
    loose(shaft,PLASTER,()=>{for(let j=i?1:0;j<=n;j++){const u=j*f.long/n;m.block(f,u-w/2,u+w/2,y(u)-down,y(u)+up,.13,-thick+.07);k.quad(spot(f,u+w/2,-thick+.07,y(u)-.2),spot(f,u-w/2,-thick+.07,y(u)-.2),spot(f,u-w/2,-thick+.07,y(u)+up),spot(f,u+w/2,-thick+.07,y(u)+up))}});void cap
  })
  return {...m,flat,line,box,rim,disc,cross,gothic,oriel,stones,sheet,eye,clock,dial,gate,crow}
}

const PANE={bars:[2,3],ink:'#d6d3cc',frame:.12,deep:.26}
/** Windows and doors in the measured walls of the castle, with what is painted around them. */
function openings(k){
  const t=painter(k),{pane,gothic,oriel,gate,box,line,dial,stones,small}={...painter(k),small:(f,u,y,w=.7,h=1,ink=GREY)=>{const m=t;m.rim(f,u,y,w,h,ink,.17);return m.pane(f,u,y,w,h,{...PANE,bars:[2,2],frame:0})}},out=[]
  const add=(...l)=>{for(const q of l)out.push(...q)}
  const framed=(f,y,us,w,h,ink,o)=>{for(const u of us){gothic(f,u,y,w,h,ink);add(pane(f,u,y,w,h,{...PANE,...o}))}},bay=(f,u,y,w,h,ink,o)=>{oriel(f,u,y,w,h,ink,o);if(!o?.blind)add(pane(f,u,y,w,h,PANE))}
  // North wing: its paint is paler, in full sun.
  {const f=NORTH,s=22.1,ink=FADED
    for(const u of [1.2,7.6,12.3,16.6]){t.rim(f,s+u,38.4,1.5,2.1,ink);line(f,[[s+u-1,37.9],[s+u+1,37.9]],ink);t.cross(f,s+u,40.7,.6,ink);add(pane(f,s+u,38.4,1.5,2.1,{...PANE,bars:[2,3]}))}
    t.rim(f,s+20.8,38.4,2.06,2.1,ink);add(pane(f,s+20.8,38.4,.62,2.1,{...PANE,n:3,gap:.1,bars:[1,3]}));bay(f,s+24.4,38.5,1.4,2,ink,{low:.7,wide:.7});add(small(f,s+4.5,38.6,.6,1.6,ink))
    framed(f,34.6,[1.2,5.9,13.5,17.25,24.4].map(u=>s+u),1.25,1.85,ink);bay(f,s+9.8,34.6,1.35,1.85,ink,{low:1.35});bay(f,s+20.8,34.6,1.65,2.05,ink,{low:1.6,wide:1.7})
    dial(f,s+9.95,39.6,1.15,{from:180,to:540,ink:'#d9b160'})
    add(gate(f,s+6.5,29.1,1.1,2.1,{ink:'#a39a8c'}),gate(f,s+11.8,29.1,2.4,3,{ink:'#a39a8c',kind:'pointed'}),gate(f,s+20.5,29.2,1.6,2.8,{ink,kind:'pointed'}),small(f,s+4.5,30.2,.7,1.1,ink),small(f,s+18,30.2,.8,1.15,ink),small(f,s+22.3,32.4,.7,.9,ink))
    t.rim(f,s+23.4,29.8,2.2,1.15,ink);add(pane(f,s+23.4,29.8,2.2,1.15,{...PANE,bars:[4,2],frame:0}));line(f,[[s+3.1,28.6],[s+3.1,41.5]],'#4c443e',.12,.1);line(f,[[s+15,28.6],[s+15,41.5]],'#4c443e',.12,.1)
    framed(f,38.4,[2.2,5.2,8.3],1.2,1.7,ink);framed(f,34.4,[1.4,3.4,5.6,7.9,10.1],1,1.6,ink);add(gate(f,6.6,29.4,1.5,2.5,{ink:GREY,kind:'pointed'}),small(f,2.4,30.4,.7,1,ink),small(f,10,30.4,.7,1,ink));}
  // West wing and the great tower.
  {const f=WEST;framed(f,40.1,[3,8,11.4],1.55,1.85);framed(f,35.8,[1.2,7.4],1.2,1.6);bay(f,4.3,36.1,1.1,1.9,GREY,{blind:true,low:1.1});bay(f,10.6,36.1,1.1,1.9,GREY,{blind:true,low:1.1});framed(f,31.8,[6.4],1,1.1);add(small(f,1.2,31.8,.8,1.1),gate(f,11.6,30.4,1.7,2.6))}
  {const f=TOWER;for(const u of [2.4,8.7]){t.rim(f,u,49,1.3,1.8,GREY,.26);add(pane(f,u,49,1.3,1.8,PANE))}bay(f,5.6,49,1.4,1.7,GREY,{low:1.5,wide:1.3});for(const u of [2.4,5.6,8.7])add(small(f,u,44.9,.9,1.2));for(const [u,y] of [[4.5,41.1],[8.4,41.1],[3.8,37]]){t.rim(f,u,y,.8,1,'#b98a62');add(pane(f,u,y,.8,1,{...PANE,bars:[2,2],frame:0}))}stones(f,0,1,31,51.3);stones(f,f.long,-1,31,51.3)}
  {const f=WESTN;for(const u of [3,6.7,9.4,12.6]){t.rim(f,u,39.6,1.25,1.9,GREY);add(pane(f,u,39.6,1.25,1.9,PANE))}framed(f,35.8,[5,9.8,12.7],1.1,1.5);for(const u of [2.7,7.9])bay(f,u,33,1,1.5,GREY,{low:.9,wide:.8});for(const u of [3.2,6.3,10])add(small(f,u,30.2,.8,1.1));add(gate(f,13,30,1.4,2.4))}
  // South wing and chapel, towards the court.
  {const f=SOUTH;for(const u of [3.25,9.1,12.5,15.8,18.4,21.3,27.2])framed(f,39.3,[u],1.35,1.7);bay(f,6,39.3,1.4,1.7,GREY,{low:1.2,wide:1.3});bay(f,24.2,39.3,1.4,1.7,GREY,{low:1.4,wide:1.3});framed(f,35.3,[3.7,6.65,9.6,12.5,19.1,22.1,25],1.2,1.45);bay(f,16.2,35.4,1.2,1.6,GREY,{low:1.2});framed(f,32.1,[4.95,11.9,19],1,1);add(gate(f,8.7,30.3,1.7,2.6),gate(f,25,30.3,1.6,2.6,{kind:'pointed'}),pane(f,8.95,44.3,1,1.9,{...PANE,bars:[2,3]}))}
  for(const u of [3,6.5,10]){t.rim(CHAPEL,u,34,1.3,3.9,'#c3bdb1',.2);add(pane(CHAPEL,u,34,1.3,4.9,{...PANE,kind:'pointed',bars:[3,8]}))}
  // The white sides over the valley and the town.
  {const red={...PANE,ink:MAROON,frame:.14,bars:[2,3]};for(const [f,a,b] of [[VALLEY,[1.8,4.9,8.2,11.2,14.3,19,23.2,26.8],[1.8,4.9,8.2,11.2,14.3,19]],[VALLEY2,[2,5.2,8.5,11.6],[2,5.2,8.5,11.6]]]){for(const u of a)add(pane(f,u,40.5,1.1,1.45,red));for(const u of b)add(pane(f,u,36.9,1.1,1.45,red))}add(pane(VALLEY,26.4,33.5,1.3,3,{...red,kind:'round'}),...[4,10,16,22].map(u=>t.slit(VALLEY,u,33,.8,.35)))
    for(const u of [5,9,12.5,16])add(pane(BACK,u,39,1,1.4,red),pane(BACK,u,35,.8,1,red));for(const u of [1.5,5,8,13])add(pane(BACK2,u,39.4,1,1.4,red));for(const u of [5,8.5])add(pane(BACK2,u,35.4,.8,1,red));for(const [y,l] of [[48,[5.8]],[44.9,[4.2,7.2]],[40.8,[2,4.2,6.3]]])for(const u of l)add(pane(GABLE,u,y,.75,1.05,red))
    const shut={...PANE,ink:'#b9b3a6',shut:true,bars:[2,2]};for(const u of [1.8,5.2,8.6,11.2])add(pane(STREET,u,38.7,.9,1.25,shut));for(const u of [2,5.4,8.8,12.2,15.6,19,22.4])add(pane(STREET2,u,38.3,.9,1.25,shut));for(const u of [4,10,16,22])add(t.slit(STREET2,u,33.8,.9,.35))
    for(const y of [30.5,35.5,40.5,45.5])for(const u of [2,5])add(pane(STORK,u,y,.9,1.3,shut));for(const y of [35.5,40.5,45])for(const u of [2.2,5.3])add(pane(STORK2,u,y,.9,1.3,shut));add(pane(STORK,5.6,50.8,.8,1.1,shut));for(const y of [44,39.5,35])add(pane(TURRET,3.1,y,.9,1.3,shut));add(pane(TURRET,3.1,48.6,.6,.9,{...PANE,frame:.1}))}
  return out
}

function more(k,ground,p,data){
  const m=painter(k),{loose,block,flat,line,box,sheet,eye,sheds}=m
  const wall=(f,ring,list=[],ink=WHITE,kind=PLASTER)=>k.using({ink,kind},()=>front(k,f,ring,list)),item=(name,text,draw)=>k.using({item:{name,text}},draw)

  pave(data,[[-73,-4],[-81.5,-13],[-88.5,-21],[-95.5,-34],[-81,-34],[-48,-42],[-14,-49],[-10,-44],[-30,-36],[-50,-32],[-58,-22],[-52,-11],[-68,-2]])
  /* ---- Gables, dormers and small towers on the measured roofs ---- */
  const grey={ink:LEAD,shaft:'#8a898d'},pale={ink:LEAD,shaft:WHITE,up:1.1}
  m.crow([[-99.6,-45.7,49.3],[-105.3,-44.9,57.6],[-106.6,-44.8,55.8],[-110.4,-42.6,48.8]],pale);m.crow([[-107.4,-31.9,48.8],[-101.5,-33.7,57.6],[-95.5,-35.3,48.6]],pale)
  m.crow([[-48.1,-42.2,41.8],[-48.9,-47.5,50.5],[-49.1,-48.9,48.1]],pale);m.crow([[-50.6,-55.9,47.3],[-53.6,-55.1,52.8],[-56.6,-54.3,47.5]],grey);m.crow([[-55.4,-50.4,47.5],[-52.5,-51.2,52.8],[-49.6,-52,47.5]],grey)
  m.crow([[-76,2.6,42.5],[-73.1,7.6,51.7],[-71.1,11,46]],pale);m.crow([[-27.7,-13.8,45.8],[-29.7,-17.2,51.7],[-31.4,-20.3,46.2]],grey)
  sheds(NORTH,41.8,50.5,8,[[5,44],[15,44],[29,44.4],[38,44.4],[24.5,47],[34,47]],{w:1.2,h:.55,ink:RED});sheds(SOUTH,43,51.7,9.6,[[3.5,45.5],[14,45.5],[19.5,45.5],[24.5,45.5],[16.5,48.2]],{w:1.2,h:.55,ink:RED});sheds(VALLEY,43.6,51.7,9.6,[[6,45.8],[12.5,45.8],[19,45.8],[24.5,46.2],[9,48.4],[16,48.4]],{w:1.2,h:.55,ink:RED})
  sheds(WEST,42.6,47.1,5.2,[[4,44],[9.5,44]],{w:1.1,h:.5,ink:RED});sheds(WESTN,42.6,47.6,5.2,[[3.5,44],[8,44],[12,44]],{w:1.1,h:.5,ink:RED})
  // Large dormer of the south wing: grey frame around its opening for the hoist.
  {const f=SOUTH;m.stones(f,7.15,1,43.3,46.9,[GREY,LEAD],.5);m.stones(f,10.75,-1,43.3,46.9,[GREY,LEAD],.5)}
  // Stair turret of the north wing with its pointed roof.
  {const x=-83,z=-35.4;for(let i=0;i<8;i++){const f=side(x,z,1.75,i*45,1.47);k.using({ink:WALL,kind:PLASTER},()=>front(k,f,[[0,28],[1.47,28],[1.47,44.2],[0,44.2]],[]));if(i>2&&i<7){box(f,0,.22,28.5,44,GREY);if(i%2)sheet(f,.74,41.2,.7,1.7,{ink:GREY});else{sheet(f,.74,36.4,.6,1.4,{ink:GREY})}}}m.cupola(x,z,[[2.25,44.1],[1.45,45.2],[.75,46.8],[.05,49]],{ink:RED,kind:TILES});m.finial(x,48.9,z,1.6)}
  // Covered stair in front of the wing.
  {const f=F([-73.7,-36],[-74,-37.8]),g=F([-80.8,-34.8],[-73.7,-36]);flat(f,[[.25,29.3],[1.6,29.3],[1.6,31.4],[1.25,32],[.9,32.2],[.6,32],[.25,31.4]],'#3a322e',.04);box(g,1.6,2.5,33.8,35,GREY);sheet(g,2.05,34,.6,.8,{ink:GREY,o:.05})}
  // Eight-sided bay in the corner of the court.
  item(['Bay of the prince-bishops','Erker der Fürstbischöfe'],['The eight-sided bay leads up to the rooms of the south wing. Its windows and the relief above the red door are real, the frames beside it only painted.','Der achteckige Vorbau führt zu den Räumen des Südflügels. Seine Fenster und das Relief über der roten Tür sind echt, die Rahmen daneben nur gemalt.'],()=>{
    const R=[[-68.6,-1.4],[-69.6,-3.8],[-71.9,-4.1],[-73.3,-2.3]]
    for(let i=0;i<3;i++){const f=F(R[i],R[i+1]),L=f.long;box(f,0,L,35.2,38.1,'#efece4');const n=i===1?3:3,w=(L-.3)/n;for(let j=0;j<n;j++){const c=.15+w*(j+.5);flat(f,[[c-w*.42,35.6],[c+w*.42,35.6],[c+w*.42,37.8],[c-w*.42,37.8]],'#465058',.06,GLASS);line(f,[[c,35.6],[c,37.8]],'#efece4',.06,.08);for(const y of [36.35,37.1])line(f,[[c-w*.42,y],[c+w*.42,y]],'#efece4',.06,.08)}loose('#cfcac0',PLAIN,()=>{block(f,-.05,L+.05,34.95,35.2,.16);block(f,-.05,L+.05,38.1,38.3,.14)});for(let u=.2;u<L-.2;u+=.42)flat(f,[[u,38.4],[u+.3,38.4],[u+.3,38.75],[u+.15,38.95],[u,38.75]],DARK);box(f,0,.24,30.3,34.9,'#c39577');box(f,L-.24,L,30.3,34.9,'#c39577')
      if(i===1){m.flat(f,[[L/2-.6,30.4],[L/2+.6,30.4],[L/2+.6,32],[L/2+.4,32.5],[L/2,32.75],[L/2-.4,32.5],[L/2-.6,32]],WINE,.05);loose('#b8aa94',PLASTER,()=>{block(f,L/2-.7,L/2+.7,33.1,34.7,.1);for(const s of [-.35,.35])block(f,L/2+s-.2,L/2+s+.2,33.4,34.4,.17)})}else sheet(f,L/2,31.8,.5,1.1,{ink:GREY})}
    m.cupola(-71.2,-1.7,[[3.15,39.05],[2.3,39.9],[1.35,41.5],[.6,43.4],[.22,45]],{ink:'#8f8c86',kind:SLATE,turn:9});loose(GOLD,PLAIN,()=>{k.cone(-71.2,-1.7,.1,.3,44.9,45.15,8);k.cone(-71.2,-1.7,.3,.08,45.15,45.5,8);k.cone(-71.2,-1.7,.05,.02,45.5,46.7,6)})
  })
  // Round side of the great tower, and a vane on its roof.
  for(const [y,l] of [[48.4,[205,235,265,295]],[43.8,[220,250,280]],[38.5,[235,265]]])for(const a of l)sheet(side(-89.7,-12.8,5.02,a,2),1,y,.9,1.3,{ink:MAROON,rim:.13})
  m.finial(-89.25,62.3,-12.95,2)
  // Bare rock at the foot of the tower.
  for(const [u,r,h] of [[1.2,1.5,.5],[2.9,1.9,.9],[5,2.4,1.1],[7.2,2,.7],[9,1.6,.8],[10.6,1.2,.4]]){const [x,z]=TOWER.at(u,.3),y=ground(x,z)-.4;k.using({ink:'#8d887c',kind:ROCK},()=>{k.cone(x,z,r,r*.7,y,y+.4+h*.6,6);k.cone(x+.1,z,r*.7,r*.2,y+.4+h*.6,y+.4+h,6)})}

  /* ---- Ring wall, Fallturm and clock tower ---- */
  const run=(a,b,y,o={})=>{const f=F(a,b),n=Math.ceil(f.long/5);k.using({ink:WHITE,kind:PLASTER},()=>{for(let i=0;i<n;i++){const [u,v]=[i,i+1].map(j=>j*f.long/n),lo=Math.min(...[u,v].flatMap(q=>[ground(...f.at(q,.2)),ground(...f.at(q,-1.1))]))-1.5;k.solid([f.at(u),f.at(v),f.at(v,-.95),f.at(u,-.95)],lo,y,{under:false})}});loose(RED,TILES,()=>k.beam(spot(f,-.1,-.47,y+.1),spot(f,f.long+.1,-.47,y+.1),1.35,.22));for(const u of o.holes||[])sheet(f,u,y-2.1,.6,.75,{ink:'#d9d4c8',glass:'#3c3a38'});return f}
  item(['Fallturm and ring wall','Fallturm und Ringmauer'],['The round tower with merlons and the high wall belong to the fortification of about 1500, with loopholes for guns. A large sundial is painted on the south side.','Der runde Zinnenturm und die hohe Mauer gehören zur Befestigung um 1500, mit Scharten für Geschütze. Auf die Südseite ist eine große Sonnenuhr gemalt.'],()=>{
    const f=run([-27.4,-13.4],[-11,-20.6],38,{holes:[2,7,10.5]});m.dial(f,8,34.2,1.7,{from:200,to:380});run([-5.9,-24.4],[-3,-31],37.6,{holes:[3.5]});run([-3,-31],[-2.9,-46.4],37.2,{holes:[3,7.5,12]})
    m.crown(-8.8,-22.9,2.93,42.75,{out:.06,drop:.15,breast:.65,high:.85,merlon:1.25,gap:.85,ink:WHITE,thick:.45});for(const [a,y] of [[150,40.6],[205,40.6],[100,40.6],[260,40.6],[175,38.2],[190,33.5],[120,34.5]])sheet(side(-8.8,-22.9,2.95,a,1.4),.7,y,.5,.7,{ink:'#d9d4c8',glass:'#3c3a38'})
  })
  item(['Clock Tower','Uhrenturm'],['The gate tower towards the old town, rebuilt about 1500. Two clocks, a sundial, oriels and the red and grey corner stones; almost all of the stonework is paint. A walk along the battlements begins here.','Der Torturm zur Altstadt, um 1500 ausgebaut. Zwei Uhren, eine Sonnenuhr, Erker und die roten und grauen Eckquader; fast alles Steinwerk ist gemalt. Hier beginnt ein Weg über den Wehrgang.'],()=>{
    const A=[-7.2,-54],B=[-1.1,-51.6],C=[-2.9,-46.3],D=[-9.1,-48.3],N=F(B,A),W=F(A,D),S=F(D,C),E=F(C,B),e=45,r=50.2,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],rn=mid(A,B),rs=mid(C,D),trim=[BRICK,GREY]
    for(const f of [N,S]){const L=f.long;wall(f,[[0,16],[L,16],[L,e],[L/2,r],[0,e]],[],WALL);const [a,b]=[f.at(0),f.at(L)];m.crow([[...a,e],[...f.at(L/2),r],[...b,e]],{ink:LEAD,shaft:'#85858b',every:1.35,w:.85,up:1.25});box(f,.4,L-.4,43.55,43.8,GREY);for(let i=0;i<5;i++){const c=.8+i*(L-1.6)/4;line(f,[[c-.62,43.8],[c-.42,44.35],[c,44.85],[c+.42,44.35],[c+.62,43.8]],GREY,.13)}for(const s of [-1,1])line(f,[[L/2+s*(L/2-.9),44.95],[L/2,48.9]],GREY,.12);line(f,[[1,44.95],[L-1,44.95]],GREY,.1)}
    for(const f of [W,E])wall(f,[[0,16],[f.long,16],[f.long,e],[0,e]],[],WALL);m.saddle(A,B,D,C,rn,rs,e,r,{ink:RED,kind:TILES,over:.25})
    for(const f of [N,W,S,E]){const L=f.long,low=Math.max(ground(...f.at(1,.5)),23);m.stones(f,0,1,low,43.4,trim,.55);m.stones(f,L,-1,low,43.4,trim,.55)}
    m.clock(N,N.long/2,41,1.35);m.clock(W,W.long/2,41,1.3);m.dial(S,S.long/2,40.6,1.6,{from:180,to:360,ink:BRICK})
    for(const [f,l] of [[N,[36.2,33]],[W,[36.6,32.6]],[S,[36.4,32.8]],[E,[33.4]]])for(const y of l){m.gothic(f,f.long/2,y,.95,1.3,GREY);box(f,f.long/2-.62,f.long/2+.62,y-.12,y+1.45,BRICK,.038);sheet(f,f.long/2,y,.85,1.2,{ink:GREY,rim:.05,o:.05})}
    // Two bells hang before the gable.
    for(const s of [-1,1]){const c=N.long/2+s*1.05;flat(N,[[c-.5,45.3],[c+.5,45.3],[c+.5,46.5],[c,47.1],[c-.5,46.5]],'#4b4a4d',.035);const [x,z]=N.at(c,.5);loose('#54584f',PLAIN,()=>{k.cone(x,z,.46,.3,45.55,46,10);k.cone(x,z,.3,.2,46,46.4,10);k.beam([x,46.4,z],spot(N,c,-.1,46.9),.08)})}
    // Real oriels on the side towards the town, and the little gable over the west clock.
    const bay=(f,u,y0,y1,w=1.5)=>{loose('#77777d',PLAIN,()=>{block(f,u-w/2,u+w/2,y0,y1,.85);block(f,u-w/2-.08,u+w/2+.08,y1,y1+.16,1);block(f,u-w*.36,u+w*.36,y0-.45,y0,.6,-.1,.35);block(f,u-w*.2,u+w*.2,y0-.95,y0-.45,.35,-.1,.08)});const g=F(f.at(u-w/2,.85),f.at(u+w/2,.85));sheet(g,w/2,y0+.75,.75,1.15,{ink:'#a3a2a6',o:.03});loose(LEAD,SLATE,()=>k.quad(spot(f,u-w/2-.1,1.02,y1+.14),spot(f,u+w/2+.1,1.02,y1+.14),spot(f,u+w/2,0,y1+.85),spot(f,u-w/2,0,y1+.85)))}
    bay(E,E.long-1.3,40.4,42.9);bay(E,1.4,36.2,38.7)
    {const L=W.long,c=L/2;wall(W.part(0,L,.02),[[c-1.5,44.6],[c+1.5,44.6],[c+1.5,45.6],[c,48.2],[c-1.5,45.6]],[],WALL);m.crow([[...W.at(c-1.5),45.6],[...W.at(c),48.2],[...W.at(c+1.5),45.6]],{ink:LEAD,shaft:'#85858b',every:1.4,w:.6,up:.8});for(const s of [-1,1])k.using({ink:RED,kind:TILES},()=>{const q=[spot(W,c+s*1.6,.1,45.5),spot(W,c+s*1.6,-1,45.5),spot(W,c,-2.6,48.1),spot(W,c,.1,48.1)];k.polygon(s>0?q:q.reverse())});sheet(W,c,45.4,.6,1,{ink:GREY,o:.05})}
    m.finial(...[rs[0],r+1.2,rs[1]],1.5)
  })
  // Blind arches of the covered walk between the turret and the clock tower.
  {const f=F([-9.6,-50.6],[-26.9,-56.4]),g=F([-26.9,-56.4],[-45.4,-51.3]);for(const [q,n] of [[f,4],[g,5]])for(let i=0;i<n;i++){const u=(i+.5)*q.long/n,y=ground(...q.at(u,1.5)),w=q.long/n*.36;flat(q,[[u-w,y-.4],[u+w,y-.4],...Array.from({length:7},(_,j)=>{const a=j/6*Math.PI;return [u+Math.cos(a)*w,y+2.4+Math.sin(a)*w*.8]})],'#cdc6b7',.12,PLASTER);sheet(q,u,y+4.7,.5,.6,{ink:'#d9d4c8',glass:'#3c3a38',o:.1})}}
  // Buttresses of the outer wall over the river side.
  for(const f of [F([-106.9,-19.2],[-100.5,-7.8]),F([-100.5,-7.8],[-93.3,-.9]),F([-93.3,-.9],[-74.2,15.6]),F([-114.5,-39.9],[-108.5,-22.7])]){const n=Math.round(f.long/3.6);k.using({ink:STONE,kind:RUBBLE},()=>{for(let i=0;i<n;i++){const u=(i+.5)*f.long/n,top=ground(...f.at(u,-2))-.4,foot=ground(...f.at(u,1))-1;if(top-foot>2)block(f,u-.45,u+.45,foot,top,.35,-.1,.9)}})}

  mang()
  function mang(){
    const body=(x,z)=>data.find(b=>b.foot.some(r=>within(r,x,z)))
    /** Rows of windows on every free long wall of a measured house: [[sill, width, height, round]]. */
    const regular=(b,list,{every=3.4,eave=9,column=true}={})=>{for(const [kind,rings] of b.faces)if(kind===1||kind===3){
      const r=rings[0],e=r.map((a,i)=>[a,r[(i+1)%r.length]]).filter(([a,c])=>Math.max(a[1],c[1])<b.base+.5&&Math.hypot(a[0]-c[0],a[2]-c[2])>2.4),ys=r.map(q=>q[1]).filter(y=>y>b.base+3),top=Math.min(...ys);if(!e.length||top<eave)continue
      let [a,c]=e[0].map(q=>[q[0],q[2]]),f=F(a,c);const s=f.at(f.long/2,.4);if(b.foot.some(q=>within(q,...s)))f=F(c,a);const n=Math.max(1,Math.floor((f.long-.6)/every)),d=f.long/n
      if(data.some(o=>o!==b&&!o.skip&&o.top>eave&&o.foot.some(q=>within(q,...f.at(f.long/2,.5)))))continue
      for(let i=0;i<n;i++){const u=(i+.5)*d,soil=ground(...f.at(u,.6));for(const [y,w,h,round] of list)if(y>soil+.7&&y+h<top-.3)sheet(f,u,y,w,h,{round,ink:'#faf6ec'});if(column&&i)box(f,i*d-.16,i*d+.16,Math.max(soil,-6),top-.4,'#d8cdb4',.03)}
      if(column)for(const y of [8.4,4.2])if(y>ground(...s)+1)box(f,0,f.long,y,y+.18,'#d8cdb4',.036)
    }}
    item(['St. Mang’s Abbey','Kloster St. Mang'],['The Benedictine abbey over the river Lech, where Saint Magnus built a chapel in the 8th century. Its baroque buildings hold the town hall and the town museum.','Die Benediktinerabtei über dem Lech, wo der heilige Magnus im 8. Jahrhundert eine Kapelle baute. In den barocken Bauten sind heute Rathaus und Stadtmuseum.'],()=>{regular(body(75,53),[[9.2,1.15,1.7],[5,1.15,2,true],[.8,1.2,2.2,true],[-3.2,1,1.4]]);
      // The round tower of the abbey over its garden.
      for(const a of [120,145,170,195,220]){const f=side(42.9,68.9,6.28,a,2.4);eye(f,1.2,14,.62,.75,'#faf6ec');for(const [y,h,r] of [[10.9,1.4],[7.4,1.5],[3.8,1.9,true],[.2,2.1,true]])sheet(f,1.2,y,1.1,h,{round:r,ink:'#faf6ec',o:.05})}
    })
    for(const a of [140,185,230]){const f=side(-15,92.4,3.12,a,1.6);sheet(f,.8,2.1,.8,1.3,{ink:'#d9d4c8',o:.05});for(const q of [.12,1.48])box(f,q-.18,q+.18,2,3.5,'#6f7d5e',.09)}
    item(['St. Mang, church','St. Mang, Kirche'],['The abbey church, today the parish church, was rebuilt from 1701 to plans by Johann Jakob Herkomer and finished in 1726. The tower beside it is older.','Die Klosterkirche, heute Pfarrkirche, wurde ab 1701 nach Plänen von Johann Jakob Herkomer neu gebaut und 1726 vollendet. Der Turm daneben ist älter.'],()=>{
      const T=[F([-17.8,41.7],[-13.2,49.1]),F([-13.4,48.8],[-6,44.4]),F([-5.9,44.5],[-10.2,37]),F([-10.2,37],[-17.8,41.7])]
      T.forEach((f,i)=>{const L=f.long,low=i===1?28:i===0?28:27.8,g=i%2===0;m.stones(f,.02,1,i===3?6:low,42.2,[BRICK],.5,.75,.4);m.stones(f,L-.02,-1,i===3?6:low,42.2,[BRICK],.5,.75,.4);for(const y of [28.6,38.3,42.2]){box(f,0,L,y,y+.32,BRICK,.05);for(let u=.3;u<L-.2;u+=.55)box(f,u,u+.28,y-.26,y,BRICK,.05)}m.clock(f,L/2,35.9,1.55,{field:null,o:.06,mid:'#e9e6dd'});for(const s of [-1,1])sheet(f,L/2+s*1.2,39.1,1.1,2.4,{round:true,ink:BRICK,glass:'#37342f',o:.05});sheet(f,L/2,30,.7,1.8,{round:true,ink:BRICK,o:.05});if(g){for(const [u,y] of [[-1.3,43.6],[1.3,43.6],[0,46.4]])sheet(f,L/2+u,y,.7,1.4,{round:true,ink:BRICK,glass:'#37342f',o:.05});for(const q of [-1,1])line(f,[[L/2+q*L/2,42.9],[L/2,50.6]].sort((c,d)=>c[0]-d[0]),BRICK,.3,.06)}else box(f,0,L,42.45,42.7,BRICK,.06)})
      m.figure(-16.2,36.9,68.2,2.6,{ink:GOLD,arm:true})
      const trim='#e2c67e',lune=(f,u,y,r)=>{const p=q=>Array.from({length:11},(_,i)=>[u+Math.cos(i/10*Math.PI)*(r+q),y+Math.sin(i/10*Math.PI)*(r+q)*.86]);flat(f,[[u+r+.22,y-.2],...p(.22),[u-r-.22,y-.2]].slice(1),trim,.03);flat(f,p(0),'#465058',.06,GLASS);for(const s of [-.38,.38])line(f,[[u+s*r,y],[u+s*r,y+r*.78]],trim,.14,.09);line(f,[[u-r*.9,y+r*.4],[u+r*.9,y+r*.4]],trim,.08,.09)}
      const s=F([-17.9,82.1],[-1.4,72.2]),n=F([-12.3,53.4],[-29,63.3]);for(const u of [5,13.5]){lune(s,u,20.3,2.3);sheet(s,u,16,1.5,2.8,{round:true,ink:trim})}for(const u of [6,14]){lune(n,u,20.3,2.3);sheet(n,u,14.4,1.5,3.4,{round:true,ink:trim})}
      for(const f of [F([-21.6,84],[-18.1,81.7]),F([-18.1,81.7],[-15.3,86.3])])box(f,0,f.long,25,25.3,trim,.05)
      for(const a of [175,196,218,240,263,285]){const f=side(-29.7,76.4,5.98,a,2.4);eye(f,1.2,20.6,.75,1,trim,.05);sheet(f,1.2,14.8,1.1,3,{round:true,ink:trim,o:.05})}
      for(const [f,h] of [[s,25],[n,25]]){box(f,0,f.long,h-.3,h,trim,.04);for(let i=0;i<=3;i++){const u=Math.min(f.long-.5,i*f.long/3);box(f,u,u+.5,13,h-.3,'#dccfae',.03)}}
    })
  }
}
export const castle=surveyed({
  id:'fuessen',name:['High Castle, Füssen','Hohes Schloss Füssen'],place:['Germany','Deutschland'],spot:[10.6990,47.5669],zero:800,survey:250,
  look:{wall:['#e8e2d2',PLASTER],trim:'#f1ece0',windows:{kind:'rect',wide:1,high:1.4,every:3,story:3,sill:false},vivid:1.9,loose:true,inks:['#ece4d0','#e7d9b4','#e6c9a6','#dfe0d2','#e9d5c6','#f0ebdf','#d9c9a0','#d3dbd8','#e8cfa9','#f2eee4'],openings,
    parts:[[-104,-39,{...own,wall:[WHITE,PLASTER],name:['Stork Tower','Storchenturm'],text:['The highest house of the castle, with stepped gables and red and white shutters.','Das höchste Haus der Burg, mit Staffelgiebeln und rot-weißen Läden.']}],[-80,-40,{...own,name:['North and west wing','Nord- und Westflügel'],text:['Halls of the bishops, today a gallery of late Gothic art.','Säle der Bischöfe, heute eine Galerie spätgotischer Kunst.']}],[-90,-13,{...own,name:['Prison Tower','Gefängnisturm'],text:['Round towards the river, square towards the court. Its corner stones and the bay under the roof are painted.','Zum Fluss hin rund, zum Hof hin eckig. Seine Eckquader und der Erker unter dem Dach sind gemalt.']}],[-55,-3,{...own,name:['South wing','Südflügel'],text:['Once the bishops’ living rooms, later used by a court of law. Plain and white towards the valley, painted towards the court.','Einst Wohnräume der Bischöfe, später vom Gericht genutzt. Zum Tal schlicht und weiß, zum Hof bemalt.'],paintRoof:(x,y,z)=>y>46&&Math.hypot(x+52.4,z-1.6)<2.4?[TIP,SLATE]:null}],[-53,-53,{...own,name:['Trinity Tower','Dreifaltigkeitsturm'],text:['Narrow tower of the north wing above the town.','Schmaler Turm am Nordflügel über der Stadt.']}],[-26,-18,{...own,name:['Chapel of St. Vitus','Schlosskapelle St. Veit'],text:['The castle’s chapel, made baroque between 1680 and 1690.','Die Kapelle des Schlosses, 1680 bis 1690 barock umgestaltet.']}],[-48,-51,own],[-77,11,own],[-58,16,own],[-45,28,own],[-8.8,-23,{...own,wall:[WHITE,PLASTER],eaves:0}],[-5,-50,{skip:true}],
      [-75.9,30.7,{...own,wall:[WHITE,PLASTER],eaves:0,paint:x=>x<-73?[STONE,RUBBLE]:null}],[75,53,abbey],[88,90,{...plain,eaves:0,wall:['#a39f95',PLASTER],roof:['#7d7a74',PAVING]}],[-15,92,abbey],[16,36,abbey],[-15,70,{...abbey,paint:(x,y,z)=>y>35&&lantern(x,z)?[TIP,SLATE]:null,paintRoof:(x,y,z)=>y>35&&lantern(x,z)?[TIP,SLATE]:null}]]},
  more,stages:[[2025,['Today','Heute'],['The castle of the bishops of Augsburg as it stands above the old town, with St. Mang’s Abbey below it.','Das Schloss der Bischöfe von Augsburg über der Altstadt, darunter das Kloster St. Mang.']]],
  table:[-15,16,112,155],mini:{view:[[-10,8,15],152,26,330],foot:-8},home:[[-36,34,-6],157,22,190],
  sights:[[['Courtyard','Innenhof'],[-76,38,-15],72,7,34,null,[95,40]],[['Painted oriels','Gemalte Erker'],[-56,36.5,-39],166,4,24],[['Clock tower','Uhrenturm'],[-5,38,-50],340,6,44],[['From the Lech','Vom Lech'],[-20,24,30],170,9,260],[['St. Mang’s Abbey','Kloster St. Mang'],[10,16,60],205,24,150],[['Old town and Alps','Altstadt und Alpen'],[-30,40,-10],16,8,310,null,[75,30]],[['From above','Von oben'],[-40,30,-10],180,62,230]],
  about:['Walls, roofs and the ground come from the official 3D survey of today, the mountains are the real ones. Windows, painted frames and oriels, gables, the clock tower and the high ring wall are set by hand after photographs, to about a metre. The windows of the town houses follow a rule and their colours are chosen. Neuschwanstein and Hohenschwangau lie only three to four kilometres away, but the ridge beside the Lech hides both, so they are missing on purpose. The inside is not shown.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute, die Berge sind die echten. Fenster, gemalte Rahmen und Erker, Giebel, der Uhrenturm und die hohe Ringmauer sind von Hand nach Fotografien gesetzt, auf etwa einen Meter genau. Die Fenster der Bürgerhäuser folgen einer Regel, ihre Farben sind gewählt. Neuschwanstein und Hohenschwangau liegen nur drei bis vier Kilometer entfernt, doch der Höhenzug am Lech verdeckt beide, darum fehlen sie mit Absicht. Das Innere wird nicht gezeigt.'],
  story:[['Roman soldiers held a fort on this hill in the 4th century. In 1291 Duke Ludwig the Severe of Bavaria began a castle here, on land of the abbey and without any right to it. The bishop of Augsburg stopped him the next year. In 1322 the bishops took over the place and went on building.','Im 4. Jahrhundert hielten römische Soldaten auf diesem Hügel ein Kastell. 1291 begann Herzog Ludwig der Strenge von Bayern hier eine Burg, auf Grund des Klosters und ohne jedes Recht. Der Bischof von Augsburg gebot ihm im Jahr darauf Einhalt. 1322 übernahmen die Bischöfe den Platz und bauten weiter.'],
    ['Bishop Friedrich von Zollern gave the castle its present shape between 1486 and 1503. About 1499 painters covered the walls of the court with oriels, window frames and corner stones that do not exist: from below they look like carved stone.','Bischof Friedrich von Zollern gab dem Schloss zwischen 1486 und 1503 seine heutige Gestalt. Um 1499 bemalten Maler die Hofwände mit Erkern, Fensterrahmen und Eckquadern, die es nicht gibt: Von unten sehen sie aus wie behauener Stein.'],
    ['Soldiers plundered it in 1546 and 1552, and in 1714 it burned. In the 19th century a court of law moved in. Today the north wing shows late Gothic art of the Bavarian State Painting Collections and the town’s own gallery.','1546 und 1552 plünderten es Soldaten, 1714 brannte es. Im 19. Jahrhundert zog ein Gericht ein. Heute zeigt der Nordflügel spätgotische Kunst der Bayerischen Staatsgemäldesammlungen und die Galerie der Stadt.']],
  sources:[['burgenwelt.org, Füssen, High Castle','https://www.burgenwelt.org/deutschland/fuessen/object.php'],['Town of Füssen, High Castle','https://fuessen.de/en/culture/castles-museums/high-castle'],['Waymarking, abbey of St. Mang','https://www.waymarking.com/waymarks/wmYMX4_Benediktinerkloster_St_Mang_Fssen_Bavaria_Germany']]
})
