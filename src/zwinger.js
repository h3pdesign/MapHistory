import {BLOCKS,OPEN,box,column,lid,put,skirt,statue} from './cityModel.js'
import {tau,move,turned,four,range,arched,square,oval,face,reveal,glass,flat,pull,line,turn,stack,smooth} from './stonework.js'

// Pöppelmann's Zwinger of 1709 to 1728. The plan follows the measured 3D model of the state survey (GeoSN, LoD2), whose northern
// half is mirrored for the southern one; heights, bays and ornaments were read in photographs from 1910 to 2023.
// Metres from the middle of the yard: a runs along its length to the south-east, b to the right of it, towards the moat.
const PITCH=3.28,TOP=8.4
const FOOT=[[0,-.6],[.24,-.6],[.24,.3],[.1,.38],[0,.38]],BASE=[[0,1.72],[.2,1.78],[.3,1.86],[.3,2.02],[0,2.12]]
const CORNICE=[[0,6.85],[.12,6.9],[.12,7.1],[.05,7.15],[.05,7.6],[.25,7.7],[.6,7.95],[.72,8.2],[.72,8.4],[-.3,8.45]]
const UPPER=[[0,13.7],[.12,13.75],[.12,13.95],[.05,14],[.05,14.45],[.25,14.55],[.6,14.8],[.75,15.05],[.75,15.3],[-.3,15.35]]
const raised=(rows,y)=>rows.map(([o,v,own])=>[o,v+y,own])
// A figure of stone on a low block, one arm on its hip and one raised, on the side that luck gives it.
function small(m,f,a,b,y,h,ink){
  const [x,,z]=put(f,a,b,0),s=Math.sin(x*12.9+z*78.2)>0?1:-1,q=(u,v,d)=>put(f,a+u*h*s,b+d*h,y+v*h)
  turn(m,x,z,y,[[.17,0],[.11,.09],[.15,.5],[.1,.62],[.155,.77],[.05,.84],[.08,.92],[.02,1]].map(([u,v])=>[u*h,v*h]),ink,6)
  const arm=(p,e,w)=>{for(const [c,d] of [[p,e],[e,w]])m.quad(q(c[0],c[1]-.04,.05),q(d[0],d[1]-.04,.08),q(d[0],d[1]+.04,.05),q(c[0],c[1]+.04,.02),ink)}
  arm([.14,.76],[.27,.62],[.13,.52]);arm([-.14,.76],[-.27,.82],[-.22,1])
}
const vase=(m,f,a,b,y,h,ink)=>{const [x,,z]=put(f,a,b,0);turn(m,x,z,y,[[.22,0],[.1,.15],[.34,.5],[.36,.66],[.2,.72],[.3,.86],[0,1]].map(([r,v])=>[r*h,v*h]),ink,6)}
// A swelling shield between volutes with a crest, the ornament that Permoser's workshop set over every opening.
function crest(m,at,a,y,w,h,ink){
  // Leaves around a shield: tips and hollows in turn, the shield swelling in their middle.
  const from=m.count,great=w>.6,n=great?14:10,cy=y+h*.5,ringed=(k,q,out)=>range(n,i=>{const t=(i+.5)/n*tau,tip=i%2,r=tip?1:k;return at(a+w*r*q*Math.cos(t)*(1+.12*Math.sin(t)),cy+h*.5*r*q*Math.sin(t),-out*(tip?.75:1))})
  const rim=ringed(.84,1.1,w*.12),mid=ringed(.92,.7,w*.42),in_=ringed(1,.5,w*.3),top=at(a,cy,-w*.52)
  for(let i=0;i<n;i++){const j=(i+1)%n;m.quad(rim[i],rim[j],mid[j],mid[i],ink);if(great)m.quad(mid[i],mid[j],in_[j],in_[i],ink);m.tri(top,(great?in_:mid)[i],(great?in_:mid)[j],ink)}
  // Three plumes above, a volute on either hand.
  for(const s of [-.42,0,.42]){const u=a+w*s*1.15,v=y+h*(1.02-Math.abs(s)*.22),q=w*.24;m.quad(at(u-q*.6,v-h*.12,-w*.2),at(u+q*.6,v-h*.12,-w*.2),at(u+q,v+h*.12,-w*.4),at(u-q,v+h*.12,-w*.4),ink);m.tri(at(u-q,v+h*.12,-w*.4),at(u+q,v+h*.12,-w*.4),at(u+w*s*.3,v+h*.24,-w*.2),ink)}
  if(great)for(const s of [-1,1]){const c=range(6,i=>[a+s*w*(1.05+.26*Math.cos(i/6*tau)),y+h*.22+w*.26*Math.sin(i/6*tau)]);c.forEach((_,i)=>m.tri(at(a+s*w*1.05,y+h*.22,-w*.42),at(...c[i],-w*.1),at(...c[(i+1)%6],-w*.1),ink))}
  smooth(m,from)
}
// Frames along a line of points, seen from the side to which the wall looks: its left end first. Each piece becomes whole bays.
function pieces(f,points){
  return points.slice(1).map(([a1,b1],i)=>{const [a0,b0]=points[i],t=Math.atan2(b1-b0,a1-a0);return {g:turned(move(f,(a0+a1)/2,(b0+b1)/2),t),l:Math.hypot(a1-a0,b1-b0)}})
}
const arc=(a,b,r,t0,t1,n)=>range(n+1,i=>{const t=(t0+(t1-t0)*i/n)*Math.PI/180;return [a+r*Math.cos(t),b+r*Math.sin(t)]})
// A pilaster with its capital.
function pier(m,g,a,b,w,y,y0,y1,ink,out=.24){
  box(m,g,a-w,a+w,b-.1,b+out,y+y0,y+y1-.55,ink,null);const p=m.posts||m
  box(p,g,a-w*1.1,a+w*1.1,b-.1,b+out+.16,y+y1-.55,y+y1-.12,ink,null);box(p,g,a-w*1.35,a+w*1.35,b-.1,b+out+.28,y+y1-.12,y+y1,ink)
}
// One bay: a tall round-headed window over a pedestal, with a small window or a shield in it.
function bay(m,g,l,y,ink,{at0=0,low=0,foot=2.12,head=6.35,top=TOP,w=Math.min(1.12,l*.34),shield=false,open=false}={}){
  const at=flat(g,0),p=m.posts||m,a=at0,big=arched(a,w,y+foot,y+head),holes=[big];reveal(m,at,big,0,.5,ink)
  if(!open)glass(m,at,a,w,y+foot,y+head,.42)
  if(low===1){const q=square(a,.62,y+.55,y+1.55);holes.push(q);reveal(m,at,q,0,.35,ink);glass(m,at,a,.62,y+.55,y+2.3,.3)}
  face(m,at,[[-l/2,y+(foot>4?TOP:0)],[l/2,y+(foot>4?TOP:0)],[l/2,y+top],[-l/2,y+top]],holes,ink)
  const ring=arched(a,w+.24,y+head-w,y+head+.24).slice(1),in_=arched(a,w,y+head-w,y+head).slice(1)
  for(let k=1;k<ring.length;k++){p.quad(at(...ring[k-1],-.1),at(...ring[k],-.1),at(...in_[k],-.1),at(...in_[k-1],-.1),ink)}
  if(shield)crest(p,at,a,y+head-.1,.42,.75,ink);else box(p,g,a-.2,a+.2,0,.3,y+head-.12,y+head+.5,ink)
  if(low===2)crest(p,at,a,y+.35,.55,1.25,ink)
}
// A gallery of one storey: bays, mouldings, and a balustrade with figures and vases in turn.
function gallery(m,f,points,y,ink,{ends=true,rail=true,plain=false}={}){
  const list=pieces(f,points),p=m.posts||m;let k=0
  for(const {g,l} of list){
    const n=Math.max(1,Math.round(l/PITCH)),w=l/n,at=flat(g,0),over=.1
    m.quad(at(-l/2,y-skirt,-.22),at(l/2,y-skirt,-.22),at(l/2,y,-.22),at(-l/2,y,-.22),ink,BLOCKS,l/1.5,skirt/.62)
    for(let i=0;i<n;i++,k++){const c=move(g,-l/2+w*(i+.5),0);bay(m,c,w,y,ink,{low:plain?0:k%2+1});pier(m,c,-w/2,0,.3,y,2.12,6.85,ink);if(i===n-1)pier(m,c,w/2,0,.3,y,2.12,6.85,ink)}
    for(const q of [FOOT,BASE])pull(m,at,line(-l/2-over,l/2+over),raised(q,y),ink,ink);pull(m,at,line(-l/2-over,l/2+over),raised(CORNICE,y),ink)
    if(!rail)continue
    const z=y+TOP;box(m,g,-l/2,l/2,-.32,.12,z,z+.24,ink);m.quad(at(-l/2,z+.24,.08),at(l/2,z+.24,.08),at(l/2,z+1.04,.08),at(-l/2,z+1.04,.08),ink,OPEN,Math.round(l/.44),1);box(m,g,-l/2,l/2,-.36,.16,z+1,z+1.2,ink)
    for(let i=0;i<n;i++)if((k-n+i)%2===0){const a=-l/2+w*i;box(m,g,a-.36,a+.36,-.42,.24,z,z+1.32,ink);((k-n+i)/2)%2?vase(p,g,a,-.1,z+1.32,1.35,ink):small(p,g,a,-.1,z+1.32,1.75,ink)}
  }
}
// A gable that swings up around a shield, with a vase on its top.
function swing(m,g,b,y,w,h,ink,{top=true,deep=.7,fill=true}={}){
  const at=flat(g,b),n=12,edge=range(n+1,i=>{const t=i/n*2-1;const e=Math.min(1,(1-Math.abs(t))/.58);return [t*w,y+h*(.14+.72*e*e*(3-2*e)+.14*(1-t*t))]})
  if(fill)face(m,at,[[-w,y],[w,y],...[...edge].reverse()],[],ink)
  for(let i=1;i<=n;i++){const [p,q]=[edge[i-1],edge[i]];m.quad(at(p[0],p[1],-.25),at(q[0],q[1],-.25),at(q[0],q[1],deep),at(p[0],p[1],deep),ink);m.quad(at(p[0],p[1]-.32,-.25),at(q[0],q[1]-.32,-.25),at(q[0],q[1],-.25),at(p[0],p[1],-.25),ink)}
  crest(m.posts||m,at,0,y+h*.12,w*.42,h*.72,ink);if(top)vase(m.posts||m,g,0,b-.2,y+h,1.5,ink)
}
// The four long pavilions: nine bays by three, a second storey, a curved copper roof. yard is the side with the stairs.
function pavilion(m,f,y,ink){
  const L=14.65,W=5.55,p=m.posts||m
  four(f).forEach((g,i)=>{
    const long=i%2===0,l=long?L:W,d=long?W:L,n=long?9:3,w=2*l/n,wall=move(g,0,d),at=flat(wall,0)
    m.quad(at(-l,y-skirt,-.22),at(l,y-skirt,-.22),at(l,y,-.22),at(-l,y,-.22),ink,BLOCKS,l*2/1.5,skirt/.62)
    for(let k=0;k<n;k++){
      const c=move(wall,-l+w*(k+.5),0),mid=k===(n-1)/2
      bay(m,c,w,y,ink,{low:k%2+1,shield:mid});bay(m,c,w,y,ink,{foot:9.35,head:13.3,top:15.2,shield:mid})
      for(const s of k?[1]:[-1,1])for(const [y0,y1] of [[2.12,6.85],[8.75,13.7]])pier(m,c,s*w/2,0,.32,y,y0,y1,ink)
      // Vases, figures and shields stand along the eaves.
      if(k)k%2?vase(p,c,-w/2,-.25,y+15.35,1.5,ink):small(p,c,-w/2,-.25,y+15.35,1.9,ink)
      if(long&&(k===2||k===6)||!long&&mid)swing(m,c,-.15,y+15.3,1.25,1.9,ink,{top:false})
      if(long&&mid)swing(m,c,0,y+15.3,2.3,3,ink)
    }
    for(const s of [-1,1])small(p,wall,s*(l-.3),-.3,y+15.35,2,ink)
    for(const q of [FOOT,BASE])pull(m,at,line(-l-.1,l+.1),raised(q,y),ink,ink);pull(m,at,line(-l-.7,l+.7),raised(CORNICE,y),ink);pull(m,at,line(-l-.7,l+.7),raised(UPPER,y),ink)
    box(m,wall,-l,l,-.1,.2,y+8.4,y+8.75,ink)
  })
  roof(m,f,y+15.35,[[0,0],[.35,1.1],[1.1,2.4],[2.2,3.4],[3.3,3.8],[3.35,4.05],[5.2,5.35]],L-.1,W-.1)
  for(const s of [-1,1])vase(p,f,s*(L-5.4),0,y+20.5,1.7,'copper')
}
// Copper in standing sheets over a rectangle, step by step inwards.
function roof(m,f,y,rows,L,W){
  const c=(i,u,v)=>put(f,u*(L-rows[i][0]),v*(W-rows[i][0]),y+rows[i][1])
  for(let i=1;i<rows.length;i++)for(const [u0,v0,u1,v1] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])m.quad(c(i-1,u0,v0),c(i-1,u1,v1),c(i,u1,v1),c(i,u0,v0),'copper')
  const t=rows.length-1;m.quad(c(t,-1,1),c(t,1,1),c(t,1,-1),c(t,-1,-1),'copper')
}
// Steps in front of the yard side of a pavilion: a landing with a flight on either hand.
function stairs(m,g,b,y,ink){
  box(m,g,-3,3,b,b+3.4,y-2,y+2.1,ink,ink,BLOCKS,1.5,.62);const at=flat(move(g,0,b+3.4),0),z=y+2.1
  box(m,g,-3,3,b+3.1,b+3.4,z,z+.2,ink);m.quad(at(-3,z+.2,.1),at(3,z+.2,.1),at(3,z+.9,.1),at(-3,z+.9,.1),ink,OPEN,14,1);box(m,g,-3,3,b+3.05,b+3.45,z+.85,z+1.05,ink)
  for(const s of [-1,1])for(let k=0;k<11;k++){const a=3+k*.42;box(m,g,Math.min(s*a,s*(a+.42)),Math.max(s*a,s*(a+.42)),b+.6,b+3.3,y-1,y+2.1-(k+1)*.19,ink)}
  for(const s of [-1,1]){box(m,g,s*3-.35,s*3+.35,b+2.9,b+3.6,y-1,z+1.2,ink);vase(m.posts||m,g,s*3,b+3.25,z+1.2,1.3,ink)}
}
// The pavilions on the rampart and over the carillon: two storeys of piers with satyrs below tall windows, in a front that swings
// out and back. Front and back are alike. top is what stands on the great gable.
function crown(m,f,y,ink,top){
  const p=m.posts||m,half=[[3.4,6.5],[4.9,6.2],[7.75,4.6],[9.1,4.05],[10.7,1.4]],front=[...half.map(([a,b])=>[-a,b]).reverse(),...half],ring=[...front,...half.map(([a,b])=>[a,-b]).reverse(),...half.map(([a,b])=>[-a,-b])]
  const wide=(d)=>ring.map(([a,b])=>{const l=Math.hypot(a,b*1.5),[x,,z]=put(f,a*(1-d/l),b*(1-d/l),0);return [x,z]}),floor=TOP+.4
  for(const [i,{g,l}] of pieces(f,[...ring,ring[0]]).entries()){
    const at=flat(g,0),j=i%10,back_=i>9,k=j>4?8-j:j,over=.12
    // k counts the pieces from the narrow outer bay to the middle: bay, pier, side bay, pier, middle; 9 is the end wall.
    m.quad(at(-l/2,y-skirt,-.1),at(l/2,y-skirt,-.1),at(l/2,y,-.1),at(-l/2,y,-.1),ink,BLOCKS,l/1.5,skirt/.62)
    if(j===9||k===1||k===3){
      face(m,at,[[-l/2,y],[l/2,y],[l/2,y+15.3],[-l/2,y+15.3]],[],ink)
      const n=k===3?3:j===9?1:2
      for(let q=0;q<n;q++){
        const a=n===1?0:-l/2+l*(q+.5)/n
        box(m,g,a-.34,a+.34,0,.55,y,y+2.3,ink);box(p,g,a-.42,a+.42,0,.65,y+2.3,y+2.55,ink)
        // A satyr on a tapering post carries the beam.
        box(p,g,a-.2,a+.2,0,.55,y+2.55,y+3.7,ink,null);small(p,g,a,.42,y+3.5,2.75,ink);box(p,g,a-.44,a+.44,0,.8,y+6.2,y+6.85,ink)
        pier(m,g,a,0,.3,y,9.6,13.7,ink,.4);vase(p,g,a,.3,y+floor+.85,.95,ink);(q%2?vase:small)(p,g,a,.1,y+16.4,q%2?1.4:2.1,ink)
      }
      box(m,g,-l/2,l/2,-.5,.5,y+15.3,y+16.4,ink)
    }else{
      const w=k===4?1.95:k===2?1.42:1.0,head=k===4?6.75:6.1;bay(m,g,l,y,ink,{foot:.02,head,w,open:true,shield:true});bay(m,g,l,y,ink,{foot:9.15,head:k===4?14.5:13.7,top:15.3,w:w*.95,shield:true})
      crest(p,at,0,y+head,w*.62,1.5,ink)
      swing(m,g,.1,y+15.2,k===4?3.3:l/2,k===4?5:2.6,ink,{top:k!==4,deep:k===4?2.6:.9});if(k===4){for(const s of [-1,1])vase(p,g,s*2.35,-.1,y+19,1.3,ink);if(!back_)top(g)}
      box(m,g,-l/2,l/2,.1,.4,y+floor-.1,y+floor+.85,ink,ink,OPEN,.44,.95)
    }
    const step=k===3||k===1?.5:0,low=raised(CORNICE,y).map(([o,v,q])=>[o+step*(o>0?1:0),v,q]),high=raised(UPPER,y).map(([o,v,q])=>[o+step*(o>0?1:0),v,q])
    pull(m,at,line(-l/2-over,l/2+over),low,ink);if(k!==4)pull(m,at,line(-l/2-over,l/2+over),high,ink)
  }
  lid(m,{ring:wide(.2)},y+TOP,ink);lid(m,{ring:wide(3.2)},y+.35,ink)
  // The hall inside carries the upper storey; one looks through between its piers.
  for(const [a,b] of [[-3.6,1.8],[3.6,1.8],[-3.6,-1.8],[3.6,-1.8]])box(m,f,a-.6,a+.6,b-.6,b+.6,y,y+TOP,ink);lid(m,{ring:wide(.5)},y+7.3,ink)
  const rows=[[.6,15.4],[.9,16.8],[1.6,18.2],[2.7,19.1],[2.8,19.3],[6,20.6]];for(let i=1;i<rows.length;i++){const a=wide(rows[i-1][0]),b=wide(rows[i][0]);a.forEach((_,k)=>{const n=(k+1)%a.length,v=(r,q,h)=>[r[q][0],y+h,r[q][1]];m.quad(v(a,k,rows[i-1][1]),v(a,n,rows[i-1][1]),v(b,n,rows[i][1]),v(b,k,rows[i][1]),'copper')})}
  lid(m,{ring:wide(6)},y+20.6,'copper')
  for(let k=0;k<4;k++){const g=f;box(m,g,-6.5-k*.5,6.5+k*.5,5.5,7.6+k*.45,y-2,y+.3-k*.16,ink)}
}
// The gate below the crown of Poland.
function kronentor(m,f,y,h,ink){
  const p=m.posts||m,R=5.1
  for(const [low,base,arch,high] of [[true,0,7.15,8.4],[false,9.1,16.2,17.4]])four(f).forEach((g,i)=>{
    const at=flat(g,4.6),through=!low||i%2===0,hole=arched(0,2.05,y+base+.05,y+arch)
    if(low)m.quad(at(-4.6,y-skirt,-.4),at(4.6,y-skirt,-.4),at(4.6,y+.2,-.4),at(-4.6,y+.2,-.4),ink,BLOCKS,6,14)
    face(m,at,[[-4.6,y+base],[4.6,y+base],[4.6,y+high+1.4],[-4.6,y+high+1.4]],through?[hole]:[],ink);if(through)reveal(m,at,hole,0,1.6,ink)
    if(!through)return
    const inner=(a,v,d)=>at(-a,v,1.6+d);face(m,inner,[[-3,y+base],[3,y+base],[3,y+high],[-3,y+high]],[hole],ink)
    for(const s of [-1,1]){
      // Three columns on a common pedestal, the middle one in front.
      box(m,g,Math.min(s*2.3,s*4.95),Math.max(s*2.3,s*4.95),4.6,5.75,y+base-(low?1:0),y+base+(low?1.7:1),ink)
      for(const [a,b] of [[2.75,5.3],[3.65,5.45],[4.55,5.2]]){const [x,,z]=put(g,s*a,b,0);column(m,x,z,.3,y+base+(low?1.7:1),y+high-1.45,ink,8,true)}
      const e=move(g,0,0),r=[[0,high-1.45],[.15,high-1.4],[.15,high-1.1],[.05,high-1.05],[.05,high-.6],[.5,high-.3],[.7,high-.1],[.7,high+.1],[-.6,high+.2]].map(([o,v])=>[o,y+v])
      pull(m,flat(e,5.75),s<0?line(-4.95,-2.25):line(2.25,4.95),r,ink)
      // Half of a broken gable, with a resting figure on the lower one.
      const swan=range(8,k=>{const t=k/7;return [s*(4.9-2.7*t),1.5*Math.sin(t*Math.PI*.55)]});if(s>0)swan.reverse()
      pull(m,flat(g,5.5),swan,[[0,high-.1],[.4,high],[.4,high+.35],[-.9,high+.5]].map(([o,v])=>[o,y+v]),ink)
      small(p,g,s*3.4,5.2,y+high+1.2,low?1.7:2.1,ink);if(!low){vase(p,g,s*4.6,5,y+high+.9,1.8,ink);vase(p,g,s*2.3,5.2,y+high+2,1.7,ink)}
    }
    crest(m,flat(g,low?5.1:5.2),0,y+arch-.4,low?1.15:1.5,low?2.1:3.8,ink)
  })
  box(m,f,-4.7,4.7,-4.7,4.7,y+8.5,y+9.15,ink);box(m,f,-4.6,4.6,-4.6,4.6,y+17.4,y+18.9,ink);box(m,f,-4.9,4.9,-4.9,4.9,y+18.9,y+19.2,ink)
  for(const i of [-1,1])for(const j of [-1,1])small(p,f,i*4.4,j*4.4,y+19.2,2.2,ink)
  // The crown: a swelling dome of eight sides with gilded leaves on its edges, eagles and the royal crown on top.
  const c=(r,v,own='copper')=>[r,r*.414,y+v,own],bulb=[c(3.6,19.2),c(3.35,20.4),c(3.3,21.6),c(3.55,22.1),c(3.5,22.6),c(4.1,23.3),c(4.3,24.1),c(4.15,24.9),c(3.5,25.7),c(2.5,26.4),c(1.75,26.9),c(1.4,27.5),c(1.75,27.8,'gilt'),c(1.75,28.1),c(1.15,28.6),c(1.05,29.3),c(1.5,29.6,'gilt'),c(1.5,29.9),c(1.05,30.3),c(1,30.6)];stack(m,f,bulb)
  for(let i=0;i<8;i++){
    const g=turned(f,(i+.5)/8*tau),k=1.0824;for(let q=5;q<10;q++){const [r0,,v0]=bulb[q-1],[r1,,v1]=bulb[q],w=.42-.05*Math.abs(q-6);m.quad(put(g,-w,r0*k+.12,v0),put(g,w,r0*k+.12,v0),put(g,w,r1*k+.12,v1),put(g,-w,r1*k+.12,v1),'gilt')}
    const e=turned(f,i/8*tau);for(const a of [-.9,0,.9])box(p,e,a-.22,a+.22,3.3,3.7,y+21.75,y+22.15,'gilt')
  }
  for(const g of four(f)){small(m,g,0,.95,y+30.6,1.7,'gilt');for(const s of [-1,1])m.tri(put(g,s*.2,1,y+31),put(g,s*1.05,.9,y+32),put(g,s*.15,.95,y+31.9),'gilt')}
  turn(m,f.x,f.z,y,[[.7,30.6],[.6,31.8],[.75,32],[.95,32.5],[1.15,33.1],[1,33.5],[.4,33.9],[.25,34.1],[.2,34.3]],'gilt',12);box(m,f,-.06,.06,-.06,.06,y+34.2,y+h,'gilt');box(m,f,-.3,.3,-.06,.06,y+34.55,y+34.67,'gilt')
}
export function zwinger(m,at0,y,h,ink){
  const f=move(at0,-1.95,12.3),flip=(list,i,j)=>{const out=list.map(([a,b])=>[a*i,b*j]);return i*j>0?out:out.reverse()},p=m.posts||m
  // The curved galleries, a quarter each: towards the yard, and towards the town where no hall stands behind them.
  const inner=[...arc(85.7,8.9,14,-2,90,7),[52.6,22.9]],outer=[[63.6,31.2],[85.7,31.2],...arc(85.7,8.9,22.3,90,0,9).slice(1)]
  for(const i of [-1,1])for(const j of [-1,1]){
    gallery(m,f,flip(inner,i,j),y,ink);const hall=!(i<0&&j>0)
    gallery(m,f,flip(hall?outer.slice(1):outer,i,j),y,ink)
    const way=(...r)=>r.map(([a,b])=>{const [x,,z]=put(f,a*i,b*j,0);return [x,z]});{const e=flat(turned(move(f,i*52.6,j*26.1),i>0?Math.PI/2:-Math.PI/2),0);face(m,e,[[-3.2,y-skirt],[3.2,y-skirt],[3.2,y+TOP],[-3.2,y+TOP]],[],ink);pull(m,e,line(-3.9,3.9),raised(CORNICE,y),ink)}lid(m,{ring:way(...inner,[52.6,29.4],[62,29.4],...outer.slice(hall?1:0))},y+TOP,ink==='sooty'?ink:'terrace',1)
    if(hall){
      // The halls behind the galleries carry a wide terrace.
      const back_=i<0&&j<0?[[62,29.4],[62,43],[85,43],[85.7,31.2]]:[[62,29.4],[62,58.6],[82.6,58.6],[82.6,31]];lid(m,{ring:way(...back_)},y+TOP,ink==='sooty'?ink:'terrace',1)
      const town=i<0&&j<0?[[63.6,43],[85,43],[85.7,31.2]]:[[63.6,58.6],[82.6,58.6],[82.6,31.2]];gallery(m,f,flip(town,-i,j).map(([a,b])=>[-a,b]),y,ink)
    }
    const c=move(f,i*58,j*43.95),g=turned(c,i>0?Math.PI/2:-Math.PI/2);pavilion(m,g,y,ink);stairs(m,g,5.55,y,ink)
  }
  // The bath of the nymphs: a sunken court with niches, figures and basins.
  {const n=move(f,-75,-64);for(const g of four(n)){const e=g===n?0:1;box(m,g,-11,11,6.6,7.4,y-3,y+6.4,ink,ink,BLOCKS,1.5,.62);for(let k=-2;k<3;k++){const at=flat(g,-7.4+0),q=k*4;m.quad(at(q-1,y+.5,-14.02),at(q+1,y+.5,-14.02),at(q+1,y+4,-14.02),at(q-1,y+4,-14.02),'shade');small(p,g,q,6.2,y+.8,2.5,ink)}}}
  // The long gallery on the rampart, with the gate in its middle.
  for(const s of [-1,1]){const a0=s*5.6,a1=s*64.6;gallery(m,f,s>0?[[a0,68.5],[a1,68.5]]:[[a1,68.5],[a0,68.5]],y,ink,{plain:true});gallery(m,f,s>0?[[a1,61.4],[a0,61.4]]:[[a0,61.4],[a1,61.4]],y,ink);gallery(m,f,s>0?[[a1,68.5],[a1,61.4]]:[[a1,61.4],[a1,68.5]],y,ink)
    lid(m,{ring:[[a0,68.5],[a1,68.5],[a1,61.4],[a0,61.4]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]})},y+TOP,ink==='sooty'?ink:'terrace',1)}
  kronentor(m,move(f,.2,64.9),y,h,ink)
  // Hercules carries the globe over the rampart; the carillon hangs in the pavilion opposite.
  const wall=turned(move(f,-103.2,0),-Math.PI/2),bells=turned(move(f,103.2,0),Math.PI/2)
  crown(m,wall,y,ink,g=>{statue(m,...(([x,,z])=>[x,z])(put(g,0,-.3,0)),y+20.2,3.4,ink);const [x,,z]=put(g,0,-.3,0);turn(m,x,z,y+23.3,[[0,0],[.45,.12],[.62,.5],[.45,.9],[0,1.05]],ink,9)})
  crown(m,bells,y,ink,g=>{const at=flat(g,.6),r=oval(0,y+18.2,.95,.95,16);r.forEach((_,i)=>m.tri(at(0,y+18.2,0),at(...r[i],0),at(...r[(i+1)%16],0),'limestone'));for(const s of [-1,1])for(let k=0;k<4;k++){const [x,,z]=put(g,s*(1.5+k*.4),.35,0);turn(p,x,z,y+16.2+k*.25,[[.17,0],[.1,.25],[0,.32]],'limestone',6)};vase(p,g,0,-.3,y+20.2,2,ink)})
}
