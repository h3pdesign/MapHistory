import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {area,ASHLAR,DARK,EARTH,frame,IRON,LEAVES,PAVING,PLAIN,rect,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'
import {chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on heights measured by laser. 0 is 102 m above the sea, the lower court near its middle.
const STONE='#9d958a',DIM='#8d867c',BAND='#c2b49b',GRANITE='#bdb3a1',OLD='#827b71',SLATES='#767c82',LEAD='#7f868c',RED='#8c4038',SAND='#d6c8ab',MUD='#8f8069',ROCK='#8b8274',GREEN='#66793f'
const BARE=[[[-84,-80],[-62,-82],[-20,-56],[28,-56],[37,-90],[74,-102],[100,-78],[97,-62],[101,-45],[116,-34],[124,-29],[122,-17],[100,-13],[60,42],[26,64],[-20,68],[-52,62],[-74,24],[-82,-10]],[[-7,99],[38,78],[57,87],[56,106],[30,118],[12,127],[1,124]]]
// Water after the aerial picture: the moat in the south and the pool at the gate; the ground below them is set lower.
const MOAT=[[-66,20],[-65,38],[-57,50],[-45,61],[-30,67],[-10,69],[10,65],[30,57],[50,42],[70,20],[86,-3],[95,-13],[101,-19],[102,-24],[99,-29],[92,-33],[86,-30],[82,-22],[79,-13],[70,2],[58,18],[44,29],[27,45],[24,54],[14,58.5],[-2,58],[-20,57],[-26,55],[-33,57.5],[-44,52],[-49,42],[-54,30],[-60,22]]
const POND=[[104,-18],[112,-16],[124,-17],[140,-12],[142,4],[128,1],[112,-8]]
const POOL=[[20,-46],[37,-49],[56,-50],[80,-66],[82,-70],[86,-71],[91,-67],[97,-65],[100,-69],[88,-84],[77,-98],[72,-96],[54,-86],[42,-72],[38,-62],[28,-54],[20,-51]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r

function more(k,ground,p){k.using({ink:STONE,kind:RUBBLE},()=>{
  const m=mason(k,{stone:STONE,trim:GRANITE,roof:SLATES,metal:'#5b5f60'}),o=valois(k,m,{stone:STONE,trim:GRANITE,slate:SLATES,lead:LEAD}),r=ruins(k,ground),t=tools(k,m,o,ground)
  gate(k,m,o,r,t);walls(k,m,o,r,t,ground);upper(k,m,o,r,t,ground);postern(k,m,o,r,t,ground);guns(k,m,o,r,t);court(k,m,o,r,t,p,ground);town(k,m,o,r,t,p)
})}

function tools(k,m,o,ground){
  const {loose,block}=m
  /** The parts of a stone before a wall that can be seen: front, both sides and, if wanted, its underside. */
  const stone=(f,u0,u1,y0,y1,o1,low=o1,under=false)=>{const p=(u,y,e)=>{const [x,z]=f.at(u,e);return [x,y,z]};k.quad(p(u0,y0,low),p(u1,y0,low),p(u1,y1,o1),p(u0,y1,o1));if(o1<.08)return;k.quad(p(u0,y0,-.05),p(u0,y0,low),p(u0,y1,o1),p(u0,y1,-.05));k.quad(p(u1,y0,low),p(u1,y0,-.05),p(u1,y1,-.05),p(u1,y1,o1));if(under)k.quad(p(u0,y0,-.05),p(u1,y0,-.05),p(u1,y0,low),p(u0,y0,low))}
  /** Corbels in two steps along a line with the enemy on its left. */
  const knobs=(path,y,{closed=false,out=.5,high=.85,wide=.32,every=.92}={})=>{const n=path.length,e=closed?n:n-1,l=k.lengthOf(path,closed),c=Math.max(1,Math.round(l/every));let far=0,j=0;for(let i=0;i<e;i++){const a=path[i],b=path[(i+1)%n],f=face(b,a),L=f.long;for(;j<c&&(j+.5)*l/c<=far+L+1e-6;j++){const u=L-((j+.5)*l/c-far);stone(f,u-wide/2,u+wide/2,y+high*.5,y+high,out,out*.85,true);stone(f,u-wide/2,u+wide/2,y,y+high*.5,out*.55,out*.2)}far+=L}}
  /** A slot for bows with a short bar across, in light stones. */
  const slit=(f,u,y,h=1.7,{cross=false,w=.13}={})=>{loose(GRANITE,PLAIN,()=>{const n=Math.round(h/.42);for(let i=0;i<n;i++)for(const s of [-1,1]){const l=i%2?.3:.5,a=u+s*.04,b=u+s*(.04+l);stone(f,Math.min(a,b),Math.max(a,b),y+i*h/n+.015,y+(i+1)*h/n-.015,.05)}})
    loose('#25211c',DARK,()=>{stone(f,u-w/2,u+w/2,y+.08,y+h-.08,.065);if(cross)stone(f,u-.32,u+.32,y+h*.6,y+h*.6+.13,.065)})}
  /** A small window, its shutter red, in a frame of granite. */
  const hatch=(f,u,y,w,h,{ink='#2b2723',rim=.22}={})=>{loose(GRANITE,PLAIN,()=>{stone(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim*1.2,.06);stone(f,u-w/2-rim,u+w/2+rim,y-rim*.8,y,.07);for(const s of [-1,1])stone(f,Math.min(u+s*w/2,u+s*(w/2+rim)),Math.max(u+s*w/2,u+s*(w/2+rim)),y,y+h,.05)});loose(ink,ink===RED?WOOD:DARK,()=>stone(f,u-w/2,u+w/2,y,y+h,.03))}
  const mitre=path=>path.map((q,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],n=(p,s)=>{const l=Math.hypot(s[0]-p[0],s[1]-p[1])||1;return [(s[1]-p[1])/l,-(s[0]-p[0])/l]};const c=n(i?a:q,i?q:b),d=n(i<path.length-1?q:a,i<path.length-1?b:q),w=1/Math.max(.5,1+c[0]*d[0]+c[1]*d[1]);return [(c[0]+d[0])*w,(c[1]+d[1])*w]})
  /**
   * A wall along its outer line [[x, z, top]...], the enemy on the left hand side. crown: its breastwork stands out on corbels;
   * teeth: gaps in the breastwork. The top is that of the breastwork, 1.7 m over the walk.
   */
  const wall=(path,{thick=3,foot=-5,crown=true,teeth=false,ink=STONE,rise=1.7,out=.45,batter=0,edge=.5,every=.92}={})=>{
    const n=mitre(path),P=(i,d,y)=>[path[i][0]+n[i][0]*d,y,path[i][1]+n[i][1]*d],low=typeof foot==='function'?foot:()=>foot,W=i=>path[i][2]-rise
    k.using({ink},()=>{k.sweep(path.map((q,i)=>[P(i,batter,low(q[0],q[1])),P(i,0,W(i)),P(i,-thick,W(i)),P(i,-thick,low(q[0],q[1]))]))
      const e=crown?out:0,b=teeth?.95:rise;if(rise)k.sweep(path.map((q,i)=>[P(i,e,W(i)-(crown?.25:.02)),P(i,e,W(i)+b),P(i,e-edge,W(i)+b),P(i,e-edge,W(i)-(crown?.25:.02))]))})
    k.using({ink:'#a69c87',kind:PAVING,loose:true},()=>{for(let i=0;i<path.length-1;i++)k.quad(P(i,0,W(i)+.03),P(i,-thick,W(i)+.03),P(i+1,-thick,W(i+1)+.03),P(i+1,0,W(i+1)+.03))})
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],f=face([b[0],b[1]],[a[0],a[1]]),L=f.long,y=u=>b[2]-rise+(a[2]-b[2])*u/L
      if(crown)loose(GRANITE,PLAIN,()=>{const c=Math.max(1,Math.round(L/every));for(let j=0;j<c;j++){const u=(j+.5)*L/c,h=y(u);stone(f,u-.16,u+.16,h-.62,h-.24,out,out*.85,true);stone(f,u-.16,u+.16,h-1,h-.62,out*.55,out*.2)}})
      if(teeth){const c=Math.max(1,Math.round(L/2.5)),e=crown?out:0;k.using({ink},()=>{for(let j=0;j<c;j++){const u=(j+.5)*L/c,h=y(u);k.solid([f.at(u-.86,e),f.at(u+.86,e),f.at(u+.86,e-edge),f.at(u-.86,e-edge)],h+.9,h+rise);slit(f.part(0,L,e),u,h+.55,.9)}})}
    }
    return i=>face([path[i+1][0],path[i+1][1]],[path[i][0],path[i][1]])
  }
  /** Bands of light stone on an open line with the enemy on its left: [[y, h]...], bent outwards by d(y). */
  const bands=(path,list,{ink=BAND,d=()=>0,closed=false}={})=>loose(ink,ASHLAR,()=>{const l=k.lengthOf(path,closed);for(const [y,h=.42] of list)k.band(path,0,l,d(y)-.05,d(y)+.045,y,y+h,{closed})})
  /** A crown that stands out on corbels over a line. */
  const crown=(path,walk,{closed=false,out=.5,high=1.45,ink=STONE,corbel=GRANITE,teeth=false,every=.92,edge=.5}={})=>{
    const l=k.lengthOf(path,closed);loose(corbel,PLAIN,()=>knobs(path,walk-1.05,{closed,out,high:.85,wide:.32,every}))
    k.using({ink},()=>{k.band(path,0,l,-.12,out,walk-.22,walk+.02,{closed});if(teeth)k.parapet(path,walk,{closed,thick:edge,out,breast:.8,high:high-.8,merlon:1.3,gap:.6,loops:false});else k.band(path,0,l,out-edge,out,walk,walk+high,{closed})})
  }
  /** A round tower: r at the top, foot wider by `out` up to the height yb. windows: [bearing, y, w, h, red]; slits: [bearing, y, h, cross]. */
  const tower=(x,z,r,foot,yb,top,{out=.8,n=28,lines=[],windows=[],slits=[],lean=0,ink=STONE,lowInk=OLD,lowKind=RUBBLE}={})=>{
    const R=y=>r+lean*Math.max(0,(top-y)/(top-yb));k.using({ink},()=>k.solid(round(x,z,r,n),yb,top,{out:lean}));k.using({ink:lowInk,kind:lowKind},()=>k.solid(round(x,z,R(yb)+.05,n),foot,yb+.02,{out}))
    for(const [y,h=.42] of lines)bands(round(x,z,R(y),n).reverse(),[[y,h]],{closed:true,d:()=>.02})
    for(const [b,y,w,h,ink_] of windows){const f=side(x,z,R(y+h/2)+.03,b,w+1);hatch(f,(w+1)/2,y,w,h,{ink:ink_})}
    for(const [b,y,h,cross] of slits){const f=side(x,z,R(y+h/2)+.02,b,1.4);slit(f,.7,y,h,{cross})}
    return R
  }
  const cone=(x,z,r,y0,y1,{n=32,flare=.35}={})=>{o.bell(x,z,[[r+.45,y0-.12],[r*.82,y0+(y1-y0)*.17+flare*.2],[.04,y1]],{n});loose(LEAD,PLAIN,()=>{k.cone(x,z,.16,.06,y1-.5,y1+.3,7);k.cone(x,z,.05,.03,y1+.2,y1+1.2,5)})}
  const stack=(x,z,turn,y0,y1,l=1.2,w=.8)=>{k.using({ink:GRANITE,kind:ASHLAR},()=>{k.solid(rect(frame(x,z,turn),l,w),y0,y1);k.solid(rect(frame(x,z,turn),l+.24,w+.24),y1-.3,y1)});loose('#35332f',PLAIN,()=>k.solid(rect(frame(x,z,turn),l-.3,w-.3),y1-.1,y1+.03))}
  /** A house with one straight end and one round end, on a turned plan: u runs to its round end. */
  const horse=(g,w,s,{from=0,r=w,n=11}={})=>[[from,-w],...Array.from({length:n+1},(_,i)=>{const a=-Math.PI/2+Math.PI*i/n;return [s+Math.cos(a)*r,Math.sin(a)*w]}),[from,w]].map(([u,v])=>g.P(u,v))
  const horseRoof=(g,w,s,y,top,{over=.35,hip=0,end=s}={})=>{const q=horse(g,w+over,s,{from:hip?-over:0}),e=y-over*.75,R=at(g.P(hip,0),top),S=at(g.P(end,0),top);k.using({ink:SLATES,kind:SLATE},()=>{const c=q.map(a=>at(a,e)),N=c.length;o.up(c[0],c[1],S,R);o.up(c[N-2],c[N-1],R,S);for(let i=1;i<N-2;i++)o.up(c[i],c[i+1],S);if(hip)o.up(c[N-1],c[0],R);k.polygon([...c]);k.polygon([...c].reverse())});loose(LEAD,PLAIN,()=>{k.beam(R,S,.26,.2);k.cone(S[0],S[2],.12,.04,top,top+.9,6)})}
  /** Sand or water-worn ground laid over the land. */
  const patch=(ring,ink,kind=EARTH,lift=.1,e=2.5)=>loose(ink,kind,()=>{const n=ring.length,smooth=ring.flatMap((b,i)=>{const a=ring[(i+n-1)%n],c=ring[(i+1)%n],d=ring[(i+2)%n];return [0,.25,.5,.75].map(t=>[0,1].map(v=>.5*(2*b[v]+(c[v]-a[v])*t+(2*a[v]-5*b[v]+4*c[v]-d[v])*t*t+(3*b[v]-a[v]-3*c[v]+d[v])*t*t*t)))}),X=smooth.map(q=>q[0]),Z=smooth.map(q=>q[1])
    const clip=(r,g,v,s)=>r.flatMap((a,i)=>{const b=r[(i+1)%r.length],p=(a[v]-g)*s,q=(b[v]-g)*s;return [...p>=0?[a]:[],...p*q<0?[a.map((c,j)=>j===v?g:c+(b[j]-c)*p/(p-q))]:[]]})
    for(let x=Math.min(...X);x<Math.max(...X);x+=e){const s=clip(clip(smooth,x,0,1),x+e,0,-1);if(s.length>2)for(let z=Math.min(...Z);z<Math.max(...Z);z+=e){const c=clip(clip(s,z,1,1),z+e,1,-1);if(c.length>2&&Math.abs(area(c))>.02)k.lid(c,(a,b)=>ground(a,b)+lift)}}})
  /** Bare rock before the foot of a wall, along a line with the enemy on its left, cracked upright. */
  const cliff=(path,reach)=>{const fine=path.slice(0,-1).flatMap((a,i)=>{const b=path[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.15);return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}),n=mitre(fine),rows=[[-.6,0,1.2],[.4,.1,.7],[.78,.3,.4],[.95,.8,.2],[1.08,1,-1.5]]
    const w=(i,j)=>{const [t,b,y]=rows[j],e=i>1&&i<fine.length-2?1:.45,c=reach*e*t+(j&&j<4?.9*chance(i>>1,j,2)+.35*chance(i,j,5):0),q=g=>ground(fine[i][0]+n[i][0]*g,fine[i][1]+n[i][1]*g),g0=q(.6),g1=q(reach*e*1.08);return [fine[i][0]+n[i][0]*c,g0+(g1-g0)*b+y*e+(j&&j<4?.6*chance(i,j,7):0),fine[i][1]+n[i][1]*c]}
    for(let i=0;i<fine.length-1;i++)for(let j=0;j<4;j++)k.using({ink:['#8b8274','#7f7769','#948a79'][Math.floor((chance(i>>1,j,4)+1)*1.49)],kind:PLAIN,loose:true},()=>k.quad(w(i+1,j+1),w(i,j+1),w(i,j),w(i+1,j)))}
  return {cliff,knobs,slit,hatch,wall,bands,crown,tower,cone,stack,horse,horseRoof,patch}
}

/** The outer gate: a square tower between two round ones. */
function gate(k,m,o,r,{knobs,slit,hatch,wall,tower,cone,stack,bands,crown}){
  const {loose,block}=m
  k.using(story(['Gate tower La Haye-Saint-Hilaire','Torturm La Haye-Saint-Hilaire'],['The way into the castle leads through this square tower of about 1230. A drawbridge, a portcullis and water let in from the Nançon guarded it.','Durch diesen eckigen Turm von etwa 1230 führt der Weg in die Burg. Zugbrücke, Fallgatter und das Wasser des Nançon schützten ihn.']),()=>{
    const g=turned(89.3,-57.9,66),h=3.75,E=11.4,f=g.F(h,h,h,-h),b=g.F(-h,-h,-h,h),n=g.F(h,-h,-h,-h),s=g.F(-h,h,h,h),O=[[f.at(h),-1,'pointed',2.3,3.6,3.2,'dark'],[b.at(h),-1,'round',2.4,3.3,3.2,'dark']]
    k.solid(g.box(-h,-h,h,h),-8,E,{openings:O})
    loose(GRANITE,PLAIN,()=>{m.arch(f,h,-1,.5+.2,1.2,.55,.07,10,0,180);m.arch(b,h,-1,1.1,1.25,.5,.07,10)})
    for(const q of [f,b,n,s])for(const u of [0,2*h])m.quoins(q,u,-1,E,{ink:GRANITE,w:.8,h:.55,out:.05})
    loose(GRANITE,ASHLAR,()=>{block(f,0,2*h,3.3,3.7,.05);for(let i=0;i<6;i++)block(f,.75+i*1.2-.18,.75+i*1.2+.18,3.7,5.6,.06);block(b,0,2*h,3.1,3.4,.05)})
    slit(f,h,6.6,2.4,{cross:true});slit(f,1.7,6.6,2.2);slit(f,5.8,6.6,2.2);slit(b,2,4.4,1.9);slit(b,5.4,4.4,1.9);slit(b,h,7,2.1);slit(b,1.8,7,1.8);slit(b,5.7,7,1.8);for(const q of [n,s]){slit(q,2.2,6.4,2);slit(q,5.3,6.4,2);slit(q,h,2.4,1.9)}
    for(const q of [f,b,n,s])for(const u of [2.5,5])hatch(q,u,E-1.45,.6,1.2,{ink:'#2b2723',rim:.16})
    o.hip(g.box(-h,-h,h,h),g.P(0,-.02),g.P(0,.02),E,17.2,{over:.5})
    // The gate of oak and the way over the ditch before it.
    loose('#8a8372',PAVING,()=>k.solid(g.box(h,-1.9,h+7,1.9),-1.5,-.92));k.using({ink:STONE},()=>{for(const v of [-2.3,1.9])k.solid(g.box(h+.1,v,h+7,v+.4),-3,-.1)})
  })
  k.using(story(['Coëtlogon Tower','Turm Coëtlogon'],['One of the two round towers beside the gate, with walls about three metres thick, from the early 13th century.','Einer der beiden Rundtürme neben dem Tor, mit rund drei Meter dicken Mauern, aus dem frühen 13. Jahrhundert.']),()=>{
    tower(82.9,-67,3.95,-5,-1,11.4,{out:.4,windows:[[215,8.6,.85,1.3,RED],[262,8.6,.7,1,RED],[330,8.8,.7,1.1,RED],[30,8.8,.7,1.1],[232,.6,1,1.9,RED],[100,8.8,.7,1.1,RED]],slits:[[200,5.4,1.6,true],[245,5.4,1.6],[285,4.6,2],[325,1.6,2],[350,5,2,true],[20,1.6,2],[60,5,2,true],[100,2.4,2],[140,5,1.8]],lines:[[4.1,.25],[-.9,.4]]});cone(82.9,-67,3.95,11.4,18.8);stack(86.2,-65.2,60,9,15.4)
  })
  k.using(story(['Hallay Tower','Turm Hallay'],['The southern tower of the gate, over the moat. Its top storey stands out a little on a ring of small corbels.','Der südliche Torturm über dem Graben. Sein oberstes Geschoss kragt auf einem Kranz kleiner Konsolen leicht vor.']),()=>{
    const X=93.6,Z=-41.3;tower(X,Z,3.85,-11.5,-4,7.6,{out:.5,windows:[[262,2.8,.8,1.5,RED],[200,3.6,.75,1.3,RED],[268,-1,1,1.9,RED],[330,4,.6,.9]],slits:[[230,4.2,1.7],[300,1.4,1.7],[30,2.4,2],[80,2.4,2,true],[130,2.4,2],[170,2.4,2],[55,-3.4,2],[110,-3.4,2],[150,-3.4,2],[20,-3.4,1.8]],lines:[[-.6,.3]]})
    loose(GRANITE,PLAIN,()=>knobs(round(X,Z,3.85,28).reverse(),6.9,{closed:true,out:.35,high:.7,wide:.3,every:.8}));k.solid(round(X,Z,4.15,28),7.55,10.9);for(const [b,w] of [[250,1],[180,.8],[110,.8],[40,.8],[320,.7]]){const f=side(X,Z,4.15,b,w+1);hatch(f,(w+1)/2,9,w,1.3,{ink:b===250||b===110?RED:undefined})}
    cone(X,Z,4.15,10.9,17.8);const c=[90.5,-43.5];k.cone(...c,.5,1.35,5.6,7.6,14);k.solid(round(...c,1.35,14),7.5,11);cone(...c,1.35,11,15.4,{n:16,flare:.1});stack(95.4,-44.4,40,9,14.6)
  })
  k.using(story(['Outer walls of the gate','Äußere Torhofmauern'],['The forecourt between the gate and the lower court has its own walls. Water ran through the ditches inside it.','Der Vorhof zwischen Tor und unterem Hof hat eigene Mauern. In den Gräben darin stand Wasser.']),()=>{
    wall([[57.4,-53.4,3.7],[69,-60.2,3.8],[79.6,-66.4,3.9]],{thick:4.4,foot:-5});{const f=face([79.6,-66.4],[57.4,-53.4]);loose('#25211c',DARK,()=>{block(f,14,16,-2.2,-.9,.03);m.arch(f.part(0,26,-.0),15,-.9,-.9,0,1,.03,8)});loose(GRANITE,PLAIN,()=>m.arch(f,15,-2,-.9,1,.4,.06,8));for(const u of [4,9,20,23])slit(f,u,-.4,1.3)}
    wall([[85.6,-63.6,4.4],[88.2,-61.8,4.4]],{thick:1.5,foot:-5,crown:false,teeth:true});wall([[93.2,-54.4,4.4],[93.9,-45.4,4]],{thick:1.8,foot:-12,crown:false,teeth:true})
    const f=wall([[92.2,-37,2.6],[80.4,-26.6,2],[69.6,-18.8,2.2]],{thick:3,foot:-12.5,crown:false,rise:.8,batter:.5});for(let i=0;i<2;i++)for(const u of [4,9])slit(f(i).part(0,14,.1),u,-2.4,1.7)
    // The path into the court between the two ditches, on walls.
    k.using({ink:DIM},()=>{for(const [a,b] of [[[83.6,-34.6],[76.6,-46.6]],[[76.4,-46.6],[64,-35.6]],[[71.4,-54],[70.8,-51.4]],[[70.8,-51.4],[59.6,-41.6]]])r.line(a,b,.7,-.6,{rag:.08,foot:-9})})
  })
}

function walls(k,m,o,r,{cliff,wall,slit,hatch,crown,cone,horse,horseRoof},ground){
  const {loose,block}=m,low=(x,z)=>x<-10?4:x<14?-1:-6
  k.using(story(['Northern wall','Nordmauer'],['The wall with its corbelled walk climbs from the gate to the upper court. A small round turret hangs on it halfway.','Die Mauer mit ihrem vorkragenden Wehrgang steigt vom Tor zum oberen Hof an. Auf halbem Weg hängt ein kleiner runder Turm an ihr.']),()=>{
    const N=[[-21.6,-45.8,17.4],[-15,-45.2,16.6],[-8,-44.4,15.7],[-2,-43.6,15.2],[5,-42.8,14.4],[11,-42,13.3],[20,-42.8,12.5],[30,-44.2,11.4],[46,-47,10.6]],f=wall(N,{thick:3.2,foot:low,teeth:true});for(const [i,u,y] of [[7,5,3],[7,11,3.2],[6,5,5],[4,3,8],[2,3,10]])hatch(f(i),u,y,.5,.7)
    const c=[11,-42.6];k.cone(...c,.35,1.05,6.4,8.2,16);k.cone(...c,1.15,1.7,8.2,10.4,18);k.solid(round(...c,1.75,18),10.3,16.2);loose(GRANITE,PLAIN,()=>{for(const y of [8.1,9.2,10.3])k.band(round(...c,y<9?1.1:y<10?1.45:1.75,18).reverse(),0,99,-.05,.1,y,y+.2)});for(const b of [340,40,100,160,220,280])hatch(side(...c,1.75,b,1.4),.7,14.2,.7,1.4,{rim:.14});cone(...c,1.75,16.2,20,{n:18,flare:.1})
  })
  k.using(story(['Guémadeuc Tower','Turm Guémadeuc'],['The tower guards the inner gate of the lower court. Its walk stands out on corbels around a small house under slate.','Der Turm sichert das innere Tor zum unteren Hof. Sein Wehrgang kragt auf Konsolen rund um ein kleines Haus unter Schiefer vor.']),()=>{
    const g=turned(45.8,-48.2,90),q=horse(g,5,6.6,{n:13});k.solid(q,-1,13);k.using({ink:OLD},()=>k.solid(q,-9,-.98,{out:.5}));crown(q,13,{teeth:false})
    const b=g.F(0,-5,0,5);k.solid([b.at(0),b.at(10),b.at(10,-.5),b.at(0,-.5)],12.9,14);for(const [a,y] of [[20,6],[60,8.5],[90,5],[120,8],[60,1],[95,-.6]]){const c=g.P(6.6,0);slit(side(...c,5,a,1.4),.7,y,1.9,{cross:y>7})}hatch(g.F(6,-5,0,-5),3,8.8,.6,1);hatch(b,5,8.4,.6,1.1)
    const h=turned(47.2,-48.2,90),w=horse(h,3.3,4.6,{n:9});k.solid(w,12.9,15.5);const e=h.F(0,-3.3,0,3.3);loose('#2b2723',DARK,()=>{block(e,.4,2.9,13.4,15.2,.02);block(e,3.7,6.2,13.4,15.2,.02)});hatch(h.F(0,3.3,4.6,3.3),2.4,13.2,.8,1.8,{ink:RED,rim:.14});horseRoof(h,3.3,4.6,15.5,19.2,{over:.5,hip:2.6,end:4.7})
  })
  k.using(story(['South-eastern wall','Südostmauer'],['Along the moat the wall stands on a green bank. The leaning block of the Cadran Tower juts out of it.','Entlang des Grabens steht die Mauer auf einer grünen Böschung. Der geböschte Block des Cadran-Turms springt aus ihr vor.']),()=>{
    const f=wall([[69,-8.4,7.6],[58.8,1.6,7.7],[53.4,6.6,7.9],[46,13.6,7.9],[34.6,24.2,8],[22.4,33.4,8.9]],{thick:4.6,foot:-7,batter:.3});hatch(f(4),9,2.4,1,1.5);hatch(f(3),5,3,.6,.9);hatch(f(0),6,2.2,.6,.9)
    k.using({ink:DIM},()=>k.solid(pos([[46.8,13.4],[52.4,7.8],[56.6,12],[50.6,17.6]]),-11,8.1,{out:1.3,top:['#8b9160',EARTH]}));loose('#5d6266',IRON,()=>{const q=[[47.2,13.6],[50.6,17.2],[56.2,12.2],[52.4,8.4]];for(let i=0;i<3;i++)for(const y of [8.6,9.1])k.beam(at(q[i],y),at(q[i+1],y),.05)})
    wall([[5.6,46.8,7.9],[-5,47.4,7.3],[-14,48,7.3],[-23,46.4,8.4]],{thick:4,foot:-8,batter:.4})
    loose(DIM,RUBBLE,()=>{k.stairs([1,41.6,.6],[-4.6,42.4,5.6],1.6,{solidTo:0});k.stairs([-19.6,40.4,1],[-14.4,42.6,5.4],1.6,{solidTo:0})})
  })
  k.using(story(['Western wall','Westmauer'],['The wall rises from the Surienne Tower to Mélusine. Its walk is open to visitors.','Die Mauer steigt vom Surienne-Turm zu Mélusine an. Ihr Wehrgang ist begehbar.']),()=>{
    const f=wall([[-40.4,33.8,9.6],[-47,26.8,10.6],[-54.6,18.4,11.7],[-62.4,9.6,12.6],[-70.8,0,13.9],[-75.6,-6.4,15],[-77.4,-13,16.2],[-76.6,-19,17],[-75.2,-24.8,18.8]],{thick:3,foot:-9,teeth:true,batter:.6});for(const [i,u,y] of [[1,5,4],[2,6,5],[3,6,6]])slit(f(i),u,y,1.4)
    // Dark rock under the wall.
    cliff([[-78.8,-28],[-77.4,-21],[-77.8,-14],[-76,-7],[-71,0],[-65,7]],5.6)
  })
}

/** The upper court with its two high towers. */
function upper(k,m,o,r,{knobs,wall,tower,cone,stack,hatch,slit,bands,crown},ground){
  const {loose,block}=m
  k.using(story(['Mélusine Tower','Mélusine-Turm'],['The tower was built between 1404 and 1415 and bears the name of the fairy from whom the lords of Lusignan claimed descent. It measures 11.40 m across; 112 steps lead to its platform.','Der Turm entstand zwischen 1404 und 1415 und trägt den Namen der Fee, von der sich die Herren von Lusignan herleiteten. Er misst 11,40 m im Durchmesser; 112 Stufen führen auf seine Plattform.']),()=>{
    const X=-71.4,Z=-31,R=5.9;tower(X,Z,R,-6,7.5,31.2,{n:36,out:1.7,lines:[[9.6],[11.8],[14,.6],[16.4],[18.6],[20.8],[23,.35],[25.2,.6],[28.2,.7],[30.2,.35]],windows:[[105,14,.8,1.6],[105,18.2,.6,.9],[105,21,.6,.9],[105,24,.6,.9],[95,28.8,.7,1.4],[80,26.4,.5,.8],[225,21.8,.9,1.8],[60,15,.8,1.4],[300,18,.6,1],[255,13,.5,.8]],slits:[[250,17,1.8],[200,24.6,1.8,true],[330,24,1.8,true],[20,23,1.7],[270,26,1.6]]})
    loose(GRANITE,PLAIN,()=>knobs(round(X,Z,R,36).reverse(),30.4,{closed:true,out:.18,high:.6,wide:.2,every:.62}));k.band(round(X,Z,R,36).reverse(),0,99,-.45,.2,31,32.1)
    const a=[X-.9,Z+.6],b=[X+3.4,Z+.9];k.solid(round(...a,2.7,20),31,33.7);cone(...a,2.7,33.7,38.2,{n:24,flare:.2});k.solid(round(...b,1.65,16),31,34.4);cone(...b,1.65,34.4,37.4,{n:18,flare:.1});stack(X-3.2,Z-1.6,20,31,35.2,1.6,.9);hatch(side(...b,1.65,120,1.6),.8,32.4,.5,1);hatch(side(...a,2.7,170,1.8),.9,31.4,.8,1.8,{ink:RED})
  })
  k.using(story(['Gobelin Tower','Gobelin-Turm'],['The oldest of the high towers went up on the edge of the upper court after 1176 and was made taller later.','Der älteste der hohen Türme entstand nach 1176 am Rand des oberen Hofes und wurde später erhöht.']),()=>{
    const X=-59,Z=-59.7;tower(X,Z,4.85,3,12.5,30.6,{lean:.95,out:.5,n:30,ink:DIM,windows:[[150,24.6,.6,.9],[170,20.4,.6,1.5,RED],[195,19.4,.6,1.1],[320,27.6,.8,1.3],[335,19.2,.8,1.4],[165,28,.5,.7],[60,24,.6,1]],slits:[[300,22,1.8],[345,23.6,1.6],[215,25.6,1.6],[120,21,1.6],[20,26,1.5]],lines:[[29.9,.3]]})
    k.using({ink:DIM},()=>{k.band(round(X,Z,4.85,30).reverse(),0,99,-.4,.06,30.5,31.6);k.solid(round(X+.5,Z-.4,3.35,24),30.5,34)});for(const b of [95,170,330,20])hatch(side(X+.5,Z-.4,3.35,b,1.8),.9,32,.7,1.2,{ink:b===95?RED:undefined});loose(GRANITE,PLAIN,()=>knobs(round(X+.5,Z-.4,3.35,24).reverse(),33.4,{closed:true,out:.35,high:.55,wide:.22,every:.6}));cone(X+.5,Z-.4,3.5,34,39.4,{n:28})
    const c=[X-.2,Z+3.4];k.using({ink:DIM},()=>k.solid(round(...c,1.25,14),30.5,33.2));cone(...c,1.25,33.2,35.6,{n:16,flare:.1});stack(X-2.6,Z-.6,10,31,37.4,1.1,.8);const p=[X-3,Z+2.6];loose('#e2e0da',PLAIN,()=>k.cone(...p,.06,.04,31,37.5,6))
    // The door of the tower, with its red stairs.
    const f=side(X,Z,5.5,155,3);loose('#25211c',DARK,()=>block(f,.95,2.05,18,19.9,.05));loose(GRANITE,PLAIN,()=>m.arch(f,1.5,18,19.6,.55,.3,.08,8));loose(RED,IRON,()=>{const a=f.at(1.5,.6),b=f.at(1.5,5.4);for(const s of [-.7,.7]){const q=(e,g)=>{const c=f.at(1.5+s,e);return [c[0],g,c[1]]};k.beam(q(.2,17.95),q(1.5,17.95),.12);k.beam(q(1.5,17.95),q(4.6,15.9),.12);k.beam(q(.2,18.95),q(1.5,18.95),.06);k.beam(q(1.5,18.95),q(4.6,16.9),.06)}k.stairs([...f.at(1.5,4.6),15.9],[...f.at(1.5,1.4),17.95],1.4);k.solid([f.at(.8,1.5),f.at(2.2,1.5),f.at(2.2,-.1),f.at(.8,-.1)],17.8,17.95);void a;void b})
  })
  k.using(story(['Walls of the upper court','Mauern des oberen Hofes'],['The highest court was the last refuge. Its plain wall separates it from the lower court.','Der höchste Hof war der letzte Rückzugsort. Eine schlichte Mauer trennt ihn vom unteren Hof.']),()=>{
    wall([[-55.4,-58.6,22],[-47.5,-56,21.6],[-43,-53.6,20],[-35,-49.4,19],[-28,-47.2,18.2],[-21.4,-46,17.6]],{thick:1.9,foot:(x)=>x<-40?5:3,crown:false});wall([[-19.8,-43.2,17.4],[-21.8,-36.4,17.2],[-26.4,-28.6,17.2],[-34.5,-23.8,17],[-45,-21.8,17.1],[-57,-23.2,17.1],[-61.4,-26,17.2],[-66,-28.4,17.6]],{thick:2.2,foot:5,crown:false,rise:1.1,ink:DIM})
    const f=wall([[-68.4,-36.4,17.6],[-65.4,-46,18.4],[-63,-54,19.6]],{thick:2,foot:7,crown:false,ink:DIM});hatch(f(0),6,13.2,1.2,1.8,{ink:'#5a6b4a'});hatch(f(1),5,14,.7,1)
    // What is left of the round keep of Raoul II.
    k.using({ink:'#a99e88'},()=>r.wall(round(-52,-45,8.4,26),[[-58,-49,16.3],[-46,-49,16.4],[-52,-37,15.2]],{rag:.18,foot:11,inner:[round(-52,-45,5.6,20)]}))
    r.line([-41.4,-49],[-40.6,-41],.9,15.2,{rag:.3,foot:11});r.line([-57.6,-52],[-57.4,-48.4],.8,18.6,{rag:.3,foot:12})
  })
}

/** The postern of the 1430s: two slim towers with a gate high above the road. */
function postern(k,m,o,r,{cliff,wall,tower,bands,crown},ground){
  const {loose,block}=m,A=[-72.2,-68.9],B=[-67,-72.1],R=2.75
  k.using(story(['Postern of Amboise','Poterne von Amboise'],['A gate of about 1430 leads straight out of the upper court. Two tall slots took the arms of its drawbridge; the door hangs high over the road.','Ein Tor von etwa 1430 führt unmittelbar aus dem oberen Hof hinaus. Zwei hohe Schlitze nahmen die Arme der Zugbrücke auf; die Tür hängt hoch über der Straße.']),()=>{
    for(const [c,s] of [[A,[[285,8,1.2],[330,4.6,1.2]]],[B,[[20,8,1.2],[330,4.6,1.2]]]]){
      tower(...c,R,-6,2.6,13.6,{out:.3,n:24,lowInk:BAND,lowKind:ASHLAR,lines:[[4.4],[6.2,.5],[8,.5],[9.8],[11.4]],slits:s});loose(GRANITE,ASHLAR,()=>{for(const [y,h,d] of [[1.5,.35,.3],[1.85,.45,.52],[2.3,.4,.4],[2.7,.3,.2]])k.band(round(...c,R,24).reverse(),0,99,-.1,d,y,y+h)});crown(round(...c,R,24).reverse(),13.6,{closed:true,every:.75})
      k.lid(round(...c,R,24),13.65)}
    const f=face([B[0]-1.4,B[1]-1.2],[A[0]-1,A[1]-1.9]),L=f.long,c=L/2,ring=(o0,o1)=>[f.at(-.4,o0),f.at(L+.4,o0),f.at(L+.4,o1),f.at(-.4,o1)]
    k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid(ring(0,-4),-6,13.6,{openings:[[f.at(c),4.6,'round',1.9,3.6,1.2,'dark'],[f.at(c),9.6,'rect',.9,1.1,.5,'dark']]}))
    loose('#25211c',DARK,()=>{for(const s of [-1,1])block(f,c+s*1.15-.14,c+s*1.15+.14,8.9,13,.03)});loose('#4d4c48',IRON,()=>{for(let i=-3;i<=3;i++)block(f,c+i*.27-.025,c+i*.27+.025,4.65,7.6,-.25,-.32);for(const y of [5.4,6.2,7])block(f,c-.95,c+.95,y,y+.05,-.25,-.32)})
    loose(BAND,ASHLAR,()=>{for(const s of [-1,1])for(const y of [4,5.4,6.8,8.2])block(f,c+s*1.4-.25,c+s*1.4+.25,y,y+.45,.3)})
    k.solid(ring(.35,-.15),13.2,15.05);loose(GRANITE,PLAIN,()=>{for(let i=0;i<4;i++){const u=c-1.2+i*.8;block(f,u-.14,u+.14,12.5,13.25,.35,-.05,.1)}})
    const line=[[-74.6,-36.6,12.8],[-74.8,-46,14],[-75,-56,15.2],[-75,-66.6,15.6]];wall(line,{thick:2,foot:(x,z)=>z<-60?-6:-1})
    for(const [y,a] of [[2.2,3],[4.4,2],[6.6,1],[8.6,0],[10.4,0],[12.2,1]])bands(line.slice(a).map(q=>q.slice(0,2)),[[y,.3]])
    wall([[-64.4,-71,15],[-62.6,-65,14.6]],{thick:1.7,foot:1,crown:false})
cliff([[-74.4,-67],[-74.8,-60],[-74.6,-52],[-74.4,-44],[-76,-37.4],[-78.6,-33]],5.6);k.using({ink:ROCK,kind:PLAIN},()=>{for(const [x,z] of [[-64,-73.6],[-62,-71],[-60.4,-68]]){const y=ground(x,z);r.crag(x,z,2.6,2,70,y-2,y+1.4,{lean:.4,tip:.8,rows:3})}})
  })
}

/** The two great towers for guns, 1480 to 1483. */
function guns(k,m,o,r,{horse,horseRoof,bands,crown,hatch,slit,stack}){
  const {loose,block}=m
  const big=(g,cu,cv,R,walk,w,s,eaves,ridge,more)=>{
    const turnedBy=turned(...g.P(0,cv),g.turn),H=horse(turnedBy,R,cu,{from:2,n:22}),list=[];for(let y=-5.6;y<walk-1.4;y+=1.32)list.push([y,.5])
    k.solid(H,-6.4,walk,{top:['#b5ab96',PAVING]});k.using({ink:OLD,kind:ASHLAR},()=>k.solid(H,-12,-6.38,{out:1.1}));bands(H,list,{d:()=>.02});crown(H,walk,{high:1.35,out:.55,every:.98})
    const c=turnedBy.P(cu,0);for(const [b,y,n] of [[-70,-2,1],[-35,2.6,1],[0,-2.4,1],[35,2.6,1],[70,-2,1],[-15,6,0],[50,6,0],[-55,6,0]])hatch(side(...c,R*.996,g.turn+b,1.8),.9,y,n?.9:.4,n?.5:.6,{rim:.2})
    const C=horse(g,w,s,{n:13}),f=g.F(0,-w,0,w);k.solid(C,-3,eaves,{openings:more.openings(f)});m.gable(f,eaves,ridge+.15,{thick:.7,copeWide:.3,openings:more.gable||[]});more.draw(f)
    // Just below the eaves: red shutters with crosses of stone between them.
    const e=g.P(s,0);loose(BAND,ASHLAR,()=>{const l=k.lengthOf(C,false);k.band(C,0,l,-.05,.09,eaves-2.5,eaves-2.25,{closed:false})})
    for(let i=0;i<7;i++){const q=side(...e,w*.995,g.turn-81+i*27,1.5);i%2?hatch(q,.75,eaves-1.5,.6,.95,{ink:RED,rim:.14}):slit(q,.75,eaves-1.7,.95,{cross:true})}
    for(const v of [-1,1]){const q=v<0?g.F(s,-w,0,-w):g.F(0,w,s,w);for(const u of [2,4.6])hatch(q,u,eaves-1.5,.6,.95,{ink:RED,rim:.14});slit(q,3.3,eaves-1.7,.95,{cross:true})}
    horseRoof(g,w,s,eaves,ridge,{end:s-.6})
  }
  const stacked=(f,c,ys,w=1.25,h=1.9)=>ys.flatMap(y=>o.cross(f,c,y,w,h,{n:2,cross:[.55],rim:.22,panes:3}))
  k.using(story(['Raoul Tower','Raoul-Turm'],['A tower for guns from the years 1480 to 1483, with walls more than six metres thick. Behind the open platform stands a lodging under a high roof.','Ein Geschützturm aus den Jahren 1480 bis 1483 mit mehr als sechs Meter dicken Mauern. Hinter der offenen Plattform steht ein Wohnhaus unter hohem Dach.']),()=>{
    const g=turned(9.6,36.4,155.2);big(g,10.4,0,8.9,8.3,5,8.4,16.4,22.3,{openings:f=>[...stacked(f,5.1,[1,5.4,9.6,13.4]),[f.at(8.4),4.9,'rect',1,1.9,.5,'dark'],[f.at(1.6),.4,'round',1,2.1,.5,'dark']],gable:[],draw:f=>{loose(DARK?'#2b2723':'',DARK,()=>block(f,4.7,5.5,17.6,19,.03));m.quoins(f,0,0,16.4,{ink:GRANITE});m.quoins(f,f.long,0,16.4,{ink:GRANITE})}});stack(...g.P(4.6,-4.4),155,12,21.6,2.2,1.2);loose(DIM,RUBBLE,()=>k.stairs([...g.P(-1,1.2),.6],[...g.P(-.9,6.4),4.9],1.3,{solidTo:0}))
  })
  k.using(story(['Surienne Tower','Surienne-Turm'],['The twin of the Raoul Tower. It recalls François de Surienne, whose men took the castle in 1449.','Das Gegenstück zum Raoul-Turm. Es erinnert an François de Surienne, dessen Leute die Burg 1449 einnahmen.']),()=>{
    const g=turned(-28.7,38.5,209.9);big(g,8.65,.35,9,9,5.2,7.6,15.4,20,{openings:f=>[...stacked(f,5.6,[2,6,10.4]),[f.at(2.2),1.2,'round',1,2,.4,'door'],[f.at(2.4),9.6,'rect',.8,1.2,.4,'pane']],draw:f=>{m.quoins(f,0,0,15.4,{ink:GRANITE});m.quoins(f,f.long,0,15.4,{ink:GRANITE});void f}});stack(...g.P(3.2,4.7),210,12,19.6,1.8,1.2)
    // A small gabled porch on each side leads out to the wall walks.
    for(const v of [1,-1]){const a=v>0?[1,5,4,8.8]:[1,-8.6,4,-5],y=12.6,f=v>0?g.F(4,a[3],1,a[3]):g.F(1,a[1],4,a[1]);void f;k.solid(g.box(...a),5,y);const q=v>0?g.F(1,8.8,4,8.8):g.F(4,-8.6,1,-8.6);m.gable(q,y,y+1.9,{thick:.4,copeWide:.2});loose('#25211c',DARK,()=>{block(q,1,2,9,10.7,.04);m.arch(q,1.5,10.7,10.7,0,.5,.04,6)});const [v0,v1]=v>0?[4.8,8.7]:[-8.5,-4.8],e=(u,w,h)=>at(g.P(u,w),h);k.using({ink:SLATES,kind:SLATE},()=>{o.up(e(.8,v0,y-.1),e(.8,v1,y-.1),e(2.5,v1,y+1.8),e(2.5,v0,y+1.8));o.up(e(4.2,v0,y-.1),e(4.2,v1,y-.1),e(2.5,v1,y+1.8),e(2.5,v0,y+1.8))})}
  })
}

/** Lower court: ruins of the inner gate, lodging and hall, sand and grass. */
function court(k,m,o,r,{patch},p,ground){
  const {loose}=m
  k.using({...story(['Inner gate','Inneres Tor'],['Broken walls and arches are left of the second gate, which divided the forecourt from the lower court.','Vom zweiten Tor zwischen Vorhof und unterem Hof stehen noch zerbrochene Mauern und Bögen.']),ink:STONE},()=>{
    r.line([51.2,-43.6],[52.4,-35.4],2.4,[[51,-43,7.8],[52.4,-36,6.6]],{rag:.5,foot:-2});r.line([53.4,-38.4],[60,-39.4],1.8,[[54,-38,4],[60,-39,1.4]],{rag:.5,foot:-6});r.line([51.6,-36],[54,-32.4],1.2,3.6,{rag:.6,foot:-1})
    r.line([58,-30.2],[64,-35],2.4,[[58,-30,6.2],[62,-33,8.6],[64,-35,5]],{rag:.7,foot:-4,windows:[[60.6,-32.4,-.2,1.6,3,'round']]});r.line([57.6,-30.4],[59.8,-23.8],1.9,[[58,-29,8.6],[59.6,-24,6.2]],{rag:.7,foot:-2,windows:[[58.8,-27,-.1,1.6,2.8,'round']]});r.line([59.6,-24.2],[65.4,-15.6],1.7,[[60,-24,7.4],[62,-20,4.6],[65,-16,7.6]],{rag:.9,foot:-3,windows:[[62.6,-20,-.3,1.5,2.6,'round']]})
    r.wall(pos([[62.6,-16.4],[65.4,-18],[70.4,-11.4],[70.6,-8.6],[68,-7.6]]),[[64,-16,6],[67,-13,9.4],[70,-9.4,9.8]],{rag:1,foot:-6,windows:[[68.4,-14,3,.9,1.8,'round','dark',1]]});r.line([53.4,-25.6],[57.4,-27.6],1,[[53,-25,1],[57,-27,5]],{rag:.5,foot:-1})
  })
  k.using({...story(['Lodging of the lords','Wohnbau der Herren'],['Walls, a cellar and slim granite columns mark the lodging and the great hall of the 14th century.','Mauern, ein Keller und schlanke Granitsäulen zeigen den Wohnbau und den großen Saal des 14. Jahrhunderts an.']),ink:'#aa9f89'},()=>{
    for(const [a,b,w,y] of [[[31.4,2.4],[38.6,9.6],2.4,[[32,3,1.6],[38,9,5]]],[[17,12],[21,16.6],1.6,[[17,12,1],[21,16,-.2]]],[[21,16.6],[24.6,23.6],1.3,[[21,17,-.4],[24,23,2.6]]],[[31.4,16.4],[34,20],1.6,2.4],[[4,17.8],[8.6,21.8],1.3,[[4,18,5.6],[8,21,4.6]]],[[10,10],[20,1.8],.9,.8],[[20,1.8],[31,-6.6],.9,.9],[[31,-6.6],[38.4,2.4],.9,.7],[[25.6,-2.4],[32.6,5],.9,.4],[[14,14.6],[17,12],.9,.7],[[24.6,8.4],[31.4,3],.9,-.2],[[38.6,9.6],[42.4,7],.9,.9]])r.line(a,b,w,y,{rag:.3,foot:-5,step:1.1})
    k.using({ink:GRANITE,kind:PLAIN},()=>{for(let i=0;i<6;i++){const x=43.6+i*2.35,z=-6.2-i*2.3,y=ground(x,z);k.cone(x,z,.34,.3,y-.3,y+.25,10);k.cone(x,z,.21,.19,y+.2,y+2.7,10)}});k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid(round(14.6,-14,1.3,16),0,1.9,{holes:[round(14.6,-14,.95,14)]}))
    for(let i=0;i<4;i++){const a=[-1+i*.5,-3-i*4.4];r.line([a[0]+4,a[1]+1],[a[0]+38-i*2,a[1]-22],.5,(ground(a[0]+20,a[1]-10))+.3,{rag:.08,foot:-1,step:4})}
  })
  // Sand of the stage and the path from the gate, after the aerial picture
  patch([[-27,-8],[-17,-13],[-9,-1],[1,2],[1,24],[-1,38],[-14,41.6],[-24,36],[-26,26],[-19,20]],SAND);patch([[2,4],[30,-14],[48,-24],[55,-34],[59,-34],[51,-20],[32,-10],[4,8]],SAND);patch([[60,-36],[76,-50],[85,-57],[88,-52],[79,-47],[63,-33]],SAND);patch([[-30,-4],[-26,-4],[-20,16],[-24,18],[-33,8]],SAND);patch([[-34,-4],[-31,-18],[-18,-31],[-14,-29],[-27,-15],[-29,0]],SAND)
  // The timber stage with its benches
  const tree=(x,z,h,kind='crown')=>p.tree(x,z,{h,kind,ink:['#4f6a35','#5b763b','#64793f'][Math.floor(k.roll()*3)]});tree(-3,-26,20);tree(-6,-23,15);tree(28,-33,4,'bush');tree(41,-34,3.4,'bush');tree(70,-33,3.6,'bush');tree(66,-30,3,'bush')
}

function town(k,m,o,r,{tower,crown,slit,hatch,bands,wall},p){
  const {loose,block}=m
  k.using(story(['Notre-Dame Gate','Tor Notre-Dame'],['The last of the gates of the town wall stands beside the castle. A road leads through it to the lower town.','Das letzte Tor der Stadtmauer steht neben der Burg. Eine Straße führt hindurch in die Unterstadt.']),()=>{
    const A=[95.4,-25.4];tower(...A,3.7,-13,-9.4,1.4,{out:.3,n:26,lines:[[-6.8,.35],[-3,.35],[-.4,.3]],slits:[[130,-6.4,1.7],[200,-6.4,1.7],[260,-6.4,1.7],[170,-2.4,1.9],[230,-2.4,1.9],[110,-2.4,1.9],[300,-2.4,1.8]]});crown(round(...A,3.7,26).reverse(),1.4,{closed:true,high:1.2,out:.4,every:.8,edge:.9})
    // The gate between the towers and the broad tower beside it
    const g=turned(107.4,-24.6,218),H=[[-3.4,-4.4],[1,-4.5],[3,-3.9],[4.3,-2.4],[4.8,0],[4.3,2.4],[3,3.9],[1,4.5],[-3.4,4.4]].map(([u,v])=>g.P(u,v));k.using({ink:BAND,kind:ASHLAR},()=>k.solid(H,-13,-7,{out:.15}));k.using({ink:'#988c78',kind:ASHLAR},()=>k.solid(H,-7,-.6));crown(H,-.6,{high:1.4,out:.5,every:.62});bands(H,[[-7.1,.25]],{ink:GRANITE,d:()=>.05})
    const f=face([98.4,-24.4],[103.4,-28.2]),L=f.long,c=L/2+.4;k.using({ink:'#a59a85',kind:ASHLAR},()=>k.solid([f.at(-.6,0),f.at(L+.8,0),f.at(L+.8,-3.4),f.at(-.6,-3.4)],-13,-.8,{openings:[[f.at(c),-10.2,'round',2.7,3.8,3.2,'dark']]}));loose(GRANITE,PLAIN,()=>{m.arch(f,c,-10.2,-7.75,1.4,.35,.06,10);block(f,c-.55,c+.55,-5,-2.6,.05)});loose('#25211c',DARK,()=>{for(const s of [-1,1])block(f,c+s*1.5-.14,c+s*1.5+.14,-6,-1,.04);block(f,c-.32,c+.32,-4.7,-3,.07)});loose('#d9cfb8',PLAIN,()=>m.figure(...at(f.at(c,.14),-4.7),1.3,{turn:200}))
    k.solid([f.at(-.6,.4),f.at(L+.8,.4),f.at(L+.8,-.2),f.at(-.6,-.2)],-1,.7);loose(GRANITE,PLAIN,()=>{for(let i=0;i<8;i++)block(f,.2+i*.78-.12,.2+i*.78+.12,-1.75,-.95,.4,-.05,.1)})
    wall([[130,-24.8,-3.4],[121,-25.4,-3],[111,-24.6,-2.6]].map(q=>[...q]),{thick:2,foot:-13,crown:false,rise:1.2});{const f=wall([[92.8,-28.4,-4.6],[92.4,-37.6,-4.6]],{thick:1.6,foot:-13,crown:false,teeth:true})(0);loose('#25211c',DARK,()=>{block(f,3.2,5.6,-11.5,-9,.03);m.arch(f,4.4,-9,-9,0,1.2,.03,8)});loose(GRANITE,PLAIN,()=>m.arch(f,4.4,-10.4,-9,1.2,.35,.06,8))}
    // Bridge and road over the water
    const B=face([98.4,-13.2],[104.6,-20.2]),q=(a,b,u0,u1)=>[B.at(u0,a),B.at(u1,a),B.at(u1,b),B.at(u0,b)];void q
    loose(SAND,PAVING,()=>k.solid([[97.4,-13.4],[101.4,-10.6],[105.6,-19.4],[106.4,-23.6],[103,-28],[99.2,-25.4],[100,-20]],-11.6,-10.1))
    k.using({ink:STONE},()=>{for(const [a,b] of [[[97.4,-13.4],[99.8,-19.8]],[[101.4,-10.6],[105.4,-18.8]]])r.line(a,b,.45,-9.2,{rag:.04,foot:-13})})
  })
  k.using({...story(['Church of Saint-Sulpice','Kirche Saint-Sulpice'],['The parish church of the lower town with its slim slate spire, a stone’s throw from the great towers.','Die Pfarrkirche der Unterstadt mit ihrem schlanken Schieferhelm, einen Steinwurf von den großen Türmen entfernt.']),kind:ASHLAR,ink:'#a69d90'},()=>{
    const g=turned(23.5,104.5,67),q=(u,v,y)=>at(g.P(u,v),y),up=(...c)=>k.using({ink:SLATES,kind:SLATE},()=>o.up(...c)),C=[[0,-11.5],[21,-11.5],[27.5,-6.5],[29.5,-1],[27.5,5],[21,9],[0,9]].map(c=>g.P(...c)),n=g.F(21,-11.5,0,-11.5),w=[4,10.5,17],s=g.F(0,9,21,9)
    k.solid(C,-12,1.4,{openings:[...w.map(u=>[n.at(u),-7.4,'pointed',2.6,6.6,.6,'pane']),...w.map(u=>[s.at(u),-7.4,'pointed',2.6,6.6,.6,'pane']),[g.P(28.7,-3.5),-7.4,'pointed',2,6.4,.6,'pane'],[g.P(28.7,2),-7.4,'pointed',2,6.4,.6,'pane']]});for(const u of [.8,7.2,13.8,20.4])for(const f of [n,s])m.buttress(f,u,.9,-11,-1.4,{out:1,low:1.6,cap:.9})
    const E=[[-.3,-11.9],[21.2,-11.9],[28,-6.8],[30,-1],[28,5.3],[21.2,9.4],[-.3,9.4]],A=q(-.3,-1.2,11.4),B=q(21,-1.2,11.4),e=E.map(([u,v])=>q(u,v,1.2));up(e[0],e[1],B,A);for(let i=1;i<5;i++)up(e[i],e[i+1],B);up(e[5],e[6],A,B);k.using({ink:'#8f887c'},()=>m.gable(g.F(-.1,-11.5,-.1,9),1.3,11.2,{thick:.4,cope:null}))
    k.solid(g.box(-24,-10.5,.2,8.6),-12,-.6);m.gable(g.F(-24,-10.5,-24,8.6),-.7,5.6,{thick:.5,copeWide:.25});up(q(-23.6,-1,5.4),q(0,-1,5.4),q(0,-10.7,-.6),q(-23.6,-10.7,-.6));up(q(-23.6,-1,5.4),q(0,-1,5.4),q(0,8.8,-.6),q(-23.6,8.8,-.6))
    for(const v of [-1,1])for(let i=0;i<4;i++){if(v>0&&i<1)continue;const u=-20.9+i*6,z=v<0?-10.9:9,f=v<0?g.F(u+2.9,z,u-2.9,z):g.F(u-2.9,z,u+2.9,z);k.solid(v<0?g.box(u-2.9,-10.9,u+2.9,-9.6):g.box(u-2.9,7.8,u+2.9,9),-12,-.7,{openings:[[f.at(2.9),-7,'pointed',2.4,5.2,.5,'pane']]});m.gable(f,-.8,4.9,{thick:.45,copeWide:.28});m.buttress(f,0,.7,-11,-2,{out:.9,cap:.8});for(const a of [0,5.8])o.pinnacle(...at(f.at(a,.3),-1.2),3,.24);const R=q(u,v<0?-1:-1,4.8),S=q(u,z,4.8);for(const a of [-3,3])up(R,S,q(u+a,z,-.7),q(u+a,-1+v*.2,-.7))}
    // Bell tower and spire on the south side
    const t=g.P(-19.5,7.4),b=g.box(-22.6,4.4,-16.4,10.8);k.solid(b,-12,7.4,{openings:[[g.P(-19.5,10.8),2.6,'pointed',1.1,3.2,.5,'dark'],[g.P(-22.6,7.6),2.6,'pointed',1.1,3.2,.5,'dark'],[g.P(-16.4,7.6),2.6,'pointed',1.1,3.2,.5,'dark'],[g.P(-19.5,4.4),2.8,'pointed',1.1,3,.5,'dark']]});k.using({ink:SLATES,kind:SLATE},()=>{k.cone(...t,3.3,1.9,7.3,11.6,8);k.cone(...t,1.9,.05,11.6,36,8,{under:false})});m.finial(t[0],35.8,t[1],2.4)
  })
  // Lawns, bushes and water
  for(const [x,z,h] of [[-52,34,3],[-56,24,3.6],[-60,16,3],[-66,18,4],[88,-33.4,2.4],[77,-22,2.6],[82,-28.4,2.4],[31,-48.6,2.6],[22,-49,3.2],[14,-50,3.4],[4,-52,3.4],[-6,-53,3.6],[-18,-55,3.4],[-30,-58,3.4],[-10,51,2.4],[-3,52,2.6],[-17,51,2.4],[-40,-62,3],[-50,-68,3],[34,-52,2.4],[96,-60,2.2]])p.tree(x,z,{h,kind:'bush',ink:['#4f6a35','#5b763b','#64793f'][Math.floor(k.roll()*3)]})
  k.using({ink:'#5d675a',kind:WATER,loose:true},()=>{k.lid(MOAT,-10.5);k.lid(POND,-10.5)});k.using({ink:'#6b6d5c',kind:WATER,loose:true},()=>k.lid(POOL,-2.7))
  loose(STONE,RUBBLE,()=>{for(const [a,b] of [[[100.4,-69],[88.4,-84.4]],[[88.4,-84.4],[77,-98.6]],[[77,-98.6],[54,-86.6]],[[54,-86.6],[41.4,-72.4]],[[96.6,-64.4],[90.6,-66.4]]]){const f=face(b,a);k.solid([f.at(0,.4),f.at(f.long,.4),f.at(f.long),f.at(0)],-4.6,-.2)}})
  void hatch;void MUD;void GREEN;void LEAVES
}

export const castle=surveyed({
  id:'fougeres',name:['Château de Fougères','Burg Fougères'],place:['Fougères, France','Fougères, Frankreich'],spot:[-1.2095,48.3538],zero:102,survey:250,office:'fr',woods:[150,.12],park:120,reach:230,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(BARE),level:[[MOAT,-12.5],[POND,-12.5],[POOL,-4.4]],
  look:{loose:true,wall:['#cfc4af',6],trim:'#c2b59c',windows:{wide:.9,high:1.5,every:2.9,story:2.9},parts:[]},
  soil:{uGrass:'#6b8347',uDry:'#8d9458',uSoil:'#a99b80',uRock:'#8b8171',uTree:'#41582f',uPath:'#c2b9a8',uWater:'#5d675a'},
  sun:[205,38],home:[[2,2,2],148,24,250],mini:{view:[[2,2,2],148,28,245],foot:-14},
  sights:[[['Gate towers','Tortürme'],[88,4.5,-58],46,6,33,undefined,[85,38]],[['The gate from the court','Das Tor vom Hof'],[87,3,-55],236,24,56],[['Raoul and Surienne','Raoul und Surienne'],[-8,3,44],150,12,92],[['Mélusine and Gobelin','Mélusine und Gobelin'],[-66,14,-46],296,4,74,undefined,[250,35]],[['The great towers from the court','Die großen Türme vom Hof'],[-9,8,38],330,17,70,undefined,[250,42]],[['Postern of Amboise','Poterne von Amboise'],[-69,7,-68],322,10,34,undefined,[270,38]],[['Northern wall','Nordmauer'],[22,6,-46],25,8,95,undefined,[320,35]],[['Notre-Dame Gate','Tor Notre-Dame'],[100.5,-5,-26],203,8,30],[['From above','Von oben'],[4,0,-4],180,58,290]],
  stages:[[2026,['Today','Heute'],['The walls with their towers in the loop of the Nançon, the ruins in the courts and the water around them.','Die Mauern mit ihren Türmen in der Schleife des Nançon, die Ruinen in den Höfen und das Wasser ringsum.']]],
  story:[['A first castle stood here around the year 1000, on a rock in a loop of the little river Nançon, with marsh and hills around it. King Henry II of England attacked and burned it in the 12th century. Raoul II, Baron of Fougères, rebuilt it in stone from 1176.','Eine erste Burg stand hier um das Jahr 1000, auf einem Felsen in einer Schleife des Flüsschens Nançon, umgeben von Sumpf und Hügeln. König Heinrich II. von England griff sie im 12. Jahrhundert an und brannte sie nieder. Raoul II., Baron von Fougères, baute sie ab 1176 in Stein wieder auf.'],
    ['Three courts lie one behind the other: the forecourt, where attackers were caught between gates and water, the large lower court, and the upper court as the last refuge. The gate towers date from the 13th century, Mélusine from the early 15th.','Drei Höfe liegen hintereinander: der Vorhof, in dem Angreifer zwischen Toren und Wasser festsaßen, der große untere Hof und der obere Hof als letzter Rückzugsort. Die Tortürme stammen aus dem 13. Jahrhundert, Mélusine aus dem frühen 15.'],
    ['In 1449 François de Surienne took the castle by surprise. After that came the two huge towers for guns, Raoul and Surienne. With the union of Brittany and France in 1532 the border castle lost its task. In the 19th century a shoe factory worked in the court; the castle was listed in 1862 and bought by the town in 1892.','1449 nahm François de Surienne die Burg im Handstreich. Danach entstanden die beiden mächtigen Geschütztürme Raoul und Surienne. Mit der Vereinigung der Bretagne mit Frankreich 1532 verlor die Grenzburg ihre Aufgabe. Im 19. Jahrhundert arbeitete im Hof eine Schuhfabrik; 1862 kam die Burg unter Denkmalschutz, 1892 kaufte sie die Stadt.']],
  about:['The ground and the place, width and height of the walls and towers come from the laser survey of the French mapping agency. Windows, slots, corbels, light bands and roofs are drawn by hand after photographs, to about half a metre. The survey did not reach the tips of the gate roofs, the feet of the great towers in the water and the foot of the northern wall; these are estimated. The number of corbels, the low walls in the court and the shape of the rock are simplified. The houses of the town are plain bodies with roofs. The rooms inside the towers are not shown.','Gelände sowie Ort, Breite und Höhe der Mauern und Türme stammen aus der Laservermessung des französischen Kartenamts. Fenster, Scharten, Konsolen, helle Bänder und Dächer sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Spitzen der Tordächer, die Füße der großen Türme im Wasser und den Fuß der Nordmauer erfasste die Vermessung nicht; sie sind geschätzt. Die Zahl der Konsolen, die niedrigen Mauern im Hof und die Form der Felsen sind vereinfacht. Die Häuser der Stadt sind schlichte Körper mit Dächern. Die Räume in den Türmen sind nicht gezeigt.'],bare:BARE,more,sources:[['Château de Fougères: The history of the castle in detail','https://chateau-fougeres.com/en/the-castle/the-castles-history/the-history-of-the-castle-in-detail/'],['Château de Fougères: Guide de visite 2025 (French, PDF)','https://chateau-fougeres.com/wp-content/uploads/2025/04/guide-de-visite-chateau-de-fougeres-2025.pdf']]
})
