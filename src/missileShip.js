// Draws the ships of the missile age and icebreakers for the model on its stand, from the lists in src/coldWarClasses.js: hull, houses, masts, radars, launchers, guns, helicopters.
// Loaded only where such a model is shown, see src/shipStage.js. Metres; +x points to the bow, starboard is +z, the water lies at y 0. p counts from the bow (0) to the stern (1),
// all heights count from the water. way is a bearing in degrees: 0 ahead, 90 starboard, 180 astern. The parts also serve the carriers of src/unbuiltModel.js.
import {craft} from './steelShip.js'
import {craftFittings,sideLight,darkTone,blackTone,rail} from './craftFittings.js'
import {outfit} from './shipOutfit.js'
import {start,startFunnel} from './partMarks.js'
const mix=(a,b,k)=>a+(b-a)*k,rad=Math.PI/180,range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),clamp=v=>Math.max(0,Math.min(1,v))
const read=(list,p)=>{const i=Math.max(1,list.findIndex(s=>s[0]>=p)),b=list.at(-1)[0]<p?list.length-1:i,[a,u]=list[b-1],[z,v]=list[b];return mix(u,v,clamp((p-a)/(z-a||1)))}
const white=[.6,.6,.57],glass=[.02,.03,.04]
/** Length, breadth and height of a gun house, barrels, how far they reach, radius, how far it trains, 1 for an open mounting: the measures src/steelShip.js needs for the muzzles. */
export const missileGuns={ak130:[7.6,5.2,3.6,2,5.4,.13,150],ak100:[5.2,3.9,3.2,1,4.4,.1,150],ak726:[5,4.4,2.6,2,3.2,.07,150],ak725:[4.6,3.9,2.3,2,2.6,.05,150],ak230:[2.4,2.2,1.7,2,1.5,.05,160],ak630:[2,1.9,2,1,1.3,.09,170],m25:[1.6,1.5,1.2,2,1.8,.05,170],open3:[2.4,1.9,1.9,1,3.4,.045,140,1],open5:[3.4,2.6,2.2,1,4.6,.075,140,1],open20:[1,1,1.7,1,1.4,.02,170,1]}

/** Everything that stands on a deck. c.L and c.paint are needed, every list is optional. */
export function parts(kit,c,detail){
  const {using,box,tube,face,spar,line,prism}=kit,fit=craftFittings(kit),{turned,ball,railing,man}=fit,{L,paint}=c,fine=detail>2,X=p=>(.5-p)*L
  const steel=(draw,colour=paint.grey)=>using({kind:0,colour},draw),shade=(k,colour=paint.grey)=>colour.map(v=>v*k)
  /** Places seen from a point that looks along way: ahead, up, to the right. */
  const turnedTo=(x,y,z,way=0)=>{const a=way*rad,cos=Math.cos(a),sin=Math.sin(a);return (f,h,q)=>[x+f*cos-q*sin,y+h,z+f*sin+q*cos]}
  /** A block that looks along way: from f0 to f1, w broad, between two heights; its top may be drawn in ahead, astern and at the sides. */
  const block=(at,f0,f1,w,h0,h1,[ahead=0,astern=0,side=0]=[])=>{const p=(f,q)=>{const [x,,z]=at(f,0,q);return [x,z]},y=at(0,0,0)[1];prism([p(f1,-w/2),p(f1,w/2),p(f0,w/2),p(f0,-w/2)],[p(f1-ahead,-w/2+side),p(f1-ahead,w/2-side),p(f0+astern,w/2-side),p(f0+astern,-w/2+side)],y+h0,y+h1)}
  const missile=(a,b,r,colour=white)=>using({kind:0,colour},()=>{turned(a,b,[[0,r*.7],[.05,r],[.72,r],[.9,r*.6],[1,.01]],10);const d=b.map((v,i)=>v-a[i]);for(const k of [.1,.5])for(const s of [1,-1]){const o=a.map((v,i)=>v+d[i]*k),l=Math.hypot(d[0],d[2])||1,n=[-d[2]/l*r*2.6*s,0,d[0]/l*r*2.6*s];face([o,o.map((v,i)=>v+d[i]*.12),o.map((v,i)=>v+d[i]*.05+n[i])],null,[0,1,0])}})

  start('house')
  // Houses: [p, z, length, breadth, foot, height, [front, back, sides] drawn in at the top, windows: 1 the bridge, 2 a row of scuttles, 3 rows of windows, 4 decks of balconies, colour]
  for(const [p,z,l,w,y,h,lean=[],panes=0,colour] of c.houses||[]){
    const [ahead=0,astern=0,side=0]=lean,x=X(p);steel(()=>prism([[x+l/2,z-w/2],[x+l/2,z+w/2],[x-l/2,z+w/2],[x-l/2,z-w/2]],[[x+l/2-ahead,z-w/2+side],[x+l/2-ahead,z+w/2-side],[x-l/2+astern,z+w/2-side],[x-l/2+astern,z-w/2+side]],y,y+h),colour)
    using({kind:0,colour:[...paint.deck]},()=>face([[x+l/2-ahead-.15,y+h+.03,z-w/2+side+.15],[x+l/2-ahead-.15,y+h+.03,z+w/2-side-.15],[x-l/2+astern+.15,y+h+.03,z+w/2-side-.15],[x-l/2+astern+.15,y+h+.03,z-w/2+side+.15]],null,[0,1,0]))
    if(!detail)continue
    const pane=(k,tall,step,wide2,front=true)=>using({kind:0,colour:glass},()=>{
      const u=k/h,x0=x-l/2+astern*u,x1=x+l/2-ahead*u,half=w/2-side*u;for(const s of [1,-1])for(let i=0,m=Math.max(1,Math.floor((x1-x0-.6)/step));i<m;i++)box(mix(x0+.3,x1-.3,(i+.5)/m),y+k,z+s*half,wide2,tall,.07)
      if(front)for(let i=0,m=Math.max(1,Math.floor((half*2-.4)/step));i<m;i++)box(x1,y+k,z+mix(-half+.2,half-.2,(i+.5)/m),.07,tall,wide2)
    })
    if(panes===1)pane(h-1.55,.85,1.15,.92)
    if(panes===2)for(let k=1.47;k<h-.43;k+=2.7){
      const u=k/h,x0=x-l/2+astern*u,x1=x+l/2-ahead*u,half=w/2-side*u
      const row=(a,b,draw)=>{
        const count=Math.floor((b-a-.6)/2.3)+1
        for(let i=0;i<count;i++)draw((a+b)/2+(i-(count-1)/2)*2.3)
      }
      for(const s of [1,-1])row(x0,x1,t=>sideLight(kit,[t,y+k,z+s*half],[1,0,0],[0,1,-s*side/h],[0,0,s],.15,colour??paint.grey,glass))
      if(k<h-2.83)row(-half,half,t=>sideLight(kit,[x1,y+k,z+t],[0,0,1],[-ahead/h,1,0],[1,0,0],.15,colour??paint.grey,glass))
    }
    if(panes===4)for(let k=.2;k<h-1;k+=2.9){
      using({kind:0,colour:[.05,.075,.09]},()=>{for(const s of [1,-1])box(x,y+k+.25,z+s*(w/2-side*k/h+.02),l-ahead-astern-1.2,2,.06);box(x+l/2-ahead*k/h+.02,y+k+.25,z,.06,2,w-2*side-1.4)})
      steel(()=>{for(const s of [1,-1]){box(x,y+k,z+s*(w/2-side*k/h+.35),l-ahead-astern-1,.2,.9);const m=Math.floor(l/(fine?l>250?5:3.4:8));for(let i=0;i<=m;i++)box(mix(x-l/2+astern+.6,x+l/2-ahead-.6,i/m),y+k,z+s*(w/2-side*k/h+.35),.14,2.7,.8)}},colour)
      using({kind:6,colour:[.12,.2,.24]},()=>{for(const s of [1,-1])box(x,y+k+.2,z+s*(w/2-side*k/h+.78),l-ahead-astern-1.2,.95,.05)})
    }
    if(panes===3)for(let k=1.2;k<h-.9;k+=2.6)pane(k,.75,1.9,.9)
    if(fine&&h>1.5&&l>3){const o=.12,q=[[x+l/2-ahead-o,y+h,z-w/2+side+o],[x+l/2-ahead-o,y+h,z+w/2-side-o],[x-l/2+astern+o,y+h,z+w/2-side-o],[x-l/2+astern+o,y+h,z-w/2+side+o]];railing([...q,q[0]],{step:2.6,heights:[.5,1],r:.022})}
  }
  start('house')
  // Round towers: [p, z, radius, foot, height, taper, colour, mouth: height of the top if it is a funnel]
  for(const [p,z,r,y,h,taper=1,colour,mouth] of c.drums||[]){if(mouth)startFunnel(X(p),mouth,z,r);steel(()=>tube(X(p),z,r,r,y,y+h,{taper,n:fine?26:14}),colour)}
  start('funnel')
  // Funnels: [p, z, length, breadth, foot, top, lean aft, black cap, colour, bands [from, to, colour] in parts of the height, 1 for a round funnel]
  for(const [p,z,l,w,y,t,lean=0,cap=1.6,colour,bands=[],round] of c.stacks||[]){
    startFunnel(X(p)-lean,t,z,Math.min(l,w*1.6)/2)
    const o=(k,g=0)=>{const q=round?1:1-.12*k,x=X(p)-lean*k,a=l/2*q+g,b=w/2*q+g,e=Math.min(a,b)*.45;if(round)return range(fine?28:14,i=>{const w=i/(fine?28:14)*2*Math.PI;return [x+a*Math.cos(w),z+b*Math.sin(w)]});return [[x+a-e,z-b],[x+a,z-b+e],[x+a,z+b-e],[x+a-e,z+b],[x-a+e,z+b],[x-a,z+b-e],[x-a,z-b+e],[x-a+e,z-b]]},k=clamp(1-cap/(t-y))
    steel(()=>prism(o(0),o(k),y,mix(y,t,k)),colour);for(const [a,b,tone] of bands)steel(()=>prism(o(a,.04),o(b,.04),mix(y,t,a),mix(y,t,b)),tone);using({kind:0,colour:blackTone},()=>{prism(o(k,.05),o(1,.05),mix(y,t,k),t);for(const s of [.5,-.5])tube(X(p)-lean+s*l*.42,z,Math.min(l*.17,w*.36),w*.34,t,t+.35,{n:14})})
    if(fine&&!round)steel(()=>{for(const s of [1,-1])for(let i=0;i<4;i++)box(X(p)-lean*.3+(i-1.5)*l*.17,mix(y,t,.3),z+s*w*.485,l*.1,(t-y)*.16,.1)},shade(.45))
  }
  start('mast')
  // Masts: [p, z, length, breadth, foot, top, share of the size at the top, 1 for lattice, [[height, half breadth of a yard]]]
  for(const [p,z,l,w,y,t,share=.3,open,yards=[]] of c.towers||[]){
    const x=X(p),q=(i,k)=>{const s=mix(1,share,k);return [x+[1,1,-1,-1][i%4]*l/2*s,mix(y,t,k),z+[-1,1,1,-1][i%4]*w/2*s]}
    steel(()=>{
      if(!open)prism(range(4,i=>{const a=q(i,0);return [a[0],a[2]]}),range(4,i=>{const a=q(i,1);return [a[0],a[2]]}),y,t)
      else{const m=Math.max(2,Math.round((t-y)/2.4));for(let i=0;i<4;i++){spar(q(i,0),q(i,1),.16,.1,6);if(detail>1)for(let k=0;k<m;k++){spar(q(i,k/m),q(i+1,(k+1)/m),.06,.06,4);spar(q(i+1,(k+1)/m),q(i,(k+1)/m),.06,.06,4)}}box(x,t-.1,z,l*share+1,.15,w*share+1)}
      for(const [h,half] of yards){spar([x,h,z-half],[x,h,z+half],.09,.09,6);if(fine)for(const s of [-1,-.6,.6,1])spar([x,h-.4,z+half*s],[x,h+1.1,z+half*s],.045,.03,5)}
    },open?shade(.8):undefined)
  }
  // Poles and whip aerials: [p, z, foot, top, radius]
  for(const [p,z,y,t,r=.12] of c.sticks||[])steel(()=>spar([X(p),y,z],[X(p),t,z],r,r*.35,7),shade(.7))
  start('radar')
  // Radars: [kind, p, z, height, breadth, bearing]
  for(const [kind,p,z,y,s,way=0] of c.radars||[]){
    start('radar')
    const x=X(p),at=turnedTo(x,y,z,way)
    if(kind==='dome'){using({kind:0,colour:[.52,.52,.49]},()=>{tube(x,z,s*.55,s*.55,y,y+s*.4,{n:14});ball([x,y+s*.95,z],s*.8,fine?20:10,1)});continue}
    if(kind==='can'){using({kind:0,colour:[.5,.5,.47]},()=>turned([x,y,z],[x,y+s*1.3,z],[[0,s*.4],[.12,s*.78],[.5,s*.78],[.74,s*.64],[.92,s*.34],[1,.01]],fine?28:14));continue}
    if(kind==='net'||kind==='top'){ // a bowl of wire mesh, leaning back
      const h=s*(kind==='top'?.62:.42),m=fine?9:5,k=fine?5:3,o=(i,j)=>{const u=i/m*2-1,v=j/k,r=kind==='net'?Math.sqrt(1-Math.abs(v*2-1)**2.6*.45):1;return at(.5+u*u*s*.13-(v-.35)*h*.34,.9+v*h,u*s/2*r)}
      steel(()=>{turned(at(0,0,0),at(0,1.1,0),[[0,.55],[.5,.4],[1,.3]],12);spar(at(0,.9,0),at(.2,.9+h*.5,0),.16,.12,6);spar(at(.4,.8,0),at(1+s*.36,.7+h*.35,0),.08,.06,5);box(...at(1+s*.36,.55+h*.35,0),.4,.35,.9)
        for(let j=0;j<=k;j++)for(let i=0;i<m;i++)spar(o(i,j),o(i+1,j),.05,.05,4);for(let i=0;i<=m;i++)for(let j=0;j<k;j++)spar(o(i,j),o(i,j+1),.04,.04,4)},shade(.75))
      using({kind:4,colour:[.24,.26,.27]},()=>{if(fine)for(let j=0;j<k;j++)for(let i=0;i<m;i++)if((i+j)%2)face([o(i,j),o(i+1,j),o(i+1,j+1),o(i,j+1)])})
    }else if(kind==='plate')steel(()=>{turned(at(0,0,0),at(0,1,0),[[0,.5],[1,.28]],12);for(const f of [.35,-.35]){const o=(h,q)=>at(f*(1.4-h*.5),.8+h*s*.55,q*s/2);face([o(0,-1),o(0,1),o(1,1),o(1,-1)],null,[f,0,0]);face([o(0,-1),o(0,1),o(1,1),o(1,-1)],null,[-f,0,0]);if(fine)for(let i=0;i<=8;i++)spar(o(i/8,-1),o(i/8,1),.035,.035,4)}},shade(1.15))
    else if(kind==='head')steel(()=>{ // director of the large missiles with two bowls above and two small ones below
      turned(at(0,-.2,0),at(0,1.2*s*.3,0),[[0,s*.34],[.8,s*.3],[1,s*.24]],18);block(at,-s*.26,s*.12,s*.95,s*.25,s*.72,[0,0,s*.08])
      for(const q of [1,-1]){turned(at(s*.02,s*.62,q*s*.29),at(s*.3,s*.68,q*s*.29),[[0,.06],[.2,s*.14],[1,s*.28]],18);turned(at(s*.02,s*.24,q*s*.2),at(s*.26,s*.27,q*s*.2),[[0,.05],[.3,s*.09],[1,s*.12]],12)}},shade(1.05))
    else if(kind==='drum')steel(()=>{turned(at(0,-.1,0),at(0,s*.6,0),[[0,s*.5],[.7,s*.42],[1,s*.3]],14);turned(at(-s*.35,s*.85,0),at(s*.35,s*.92,0),[[0,.05],[.1,s*.36],[.6,s*.42],[1,s*.5]],fine?18:10)},shade(1.05))
    else steel(()=>{spar(at(0,-.1,0),at(0,.45,0),.12,.09,6);box(...at(0,.42,0),way%180?s:.3,.26,way%180?.3:s,.05)},shade(1.1))
  }
  start('missiles')
  // Missile tubes: [p, z, height of the axis below, length, radius, beside each other, on top of each other, lift in degrees, bearing, colour]
  for(const [p,z,y,l,r,cols=1,rows=1,lift=0,way=0,colour] of c.tubes||[]){
    const at=turnedTo(X(p),y,z,way),up=Math.sin(lift*rad),flat=Math.cos(lift*rad)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const q=(i-(cols-1)/2)*r*2.12,h=j*r*2.12,o=k=>at((k-.5)*l*flat-h*up,k*l*up+h*flat+r,q)
      steel(()=>{turned(o(0),o(1),[[0,.02],[.006,r*.8],[.02,r],[.975,r],[.976,r*1.05],[.992,r*1.05],[1,r*.9]],fine?18:10);if(fine)for(const k of [.25,.5,.75])turned(o(k-.008),o(k+.008),[[0,r],[.1,r*1.05],[.9,r*1.05],[1,r]],16)},colour)
      steel(()=>turned(o(.999),o(1.006),[[0,r*.9],[.6,r*.7],[1,.01]],fine?18:10),shade(.72,colour))
    }
    steel(()=>{for(const k of [.2,.8]){const f=(k-.5)*l*flat,h=k*l*up;block(at,f-.3,f+.3,cols*r*2+.3,-.6,h+r*.5)}},shade(.7))
  }
  // Launchers with two arms: [p, z, floor, bearing, size]
  for(const [p,z,y,way=0,s=1] of c.arms||[]){const at=turnedTo(X(p),y,z,way)
    steel(()=>{turned(at(0,0,0),at(0,1.7*s,0),[[0,1.7*s],[.12,1.65*s],[.14,.95*s],[.8,.75*s],[1,.7*s]],18);block(at,-.7*s,.7*s,2.9*s,1.5*s,2.6*s,[.2,.2,.25*s]);for(const q of [1,-1])spar(at(-1.5*s,1.95*s,q*1.35*s),at(2.5*s,2.65*s,q*1.35*s),.2*s,.14*s,7)})
    for(const q of [1,-1])missile(at(-1.9*s,2.2*s,q*1.35*s),at(3.6*s,3.15*s,q*1.35*s),.22*s)}
  // Lids of missiles that stand upright: [p, z, deck, length, breadth, along, across, 1 for round lids]
  for(const [p,z,y,l,w,n,m=1,round] of c.wells||[])for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=X(p)+((i+.5)/n-.5)*l,q=z+((j+.5)/m-.5)*w,a=l/n*.42,b=w/m*.42
    steel(()=>{if(round){tube(x,q,Math.min(a,b),Math.min(a,b),y,y+.22,{n:fine?20:10});if(fine){const r=Math.min(a,b)*.66;for(let k=0;k<8;k++){const t=k/8*2*Math.PI;tube(x+r*Math.cos(t),q+r*Math.sin(t),r*.3,r*.3,y+.22,y+.27,{n:8})}}}else{box(x,y,q,a*2,.16,b*2,.12);if(fine)box(x-a*.8,y+.16,q,.25,.1,b*1.3)}},shade(round?.85:.75))}
  start('rockets')
  // Rocket launchers with twelve tubes in a horseshoe: [p, z, floor, bearing, size]
  for(const [p,z,y,way=0,s=1] of c.rockets||[]){const at=turnedTo(X(p),y,z,way);steel(()=>{turned(at(0,0,0),at(0,.8*s,0),[[0,.75*s],[.5,.5*s],[1,.45*s]],14);block(at,-.35*s,.35*s,1.5*s,.7*s,1.5*s)});steel(()=>{for(let i=0;i<12;i++){const a=(i/11*1.55-.275)*Math.PI,q=Math.cos(a)*.78*s,h=1.35*s+Math.sin(a)*.62*s;turned(at(-.8*s,h-.1,q),at(1*s,h+.25,q),[[0,.13*s],[.98,.13*s],[1,.06*s]],fine?8:5)}},shade(.8))}
  start('tubes')
  // Torpedo tubes: [p, z, floor, number, bearing, length]
  for(const [p,z,y,n,way=0,l=7.6] of c.fish||[]){const at=turnedTo(X(p),y,z,way);steel(()=>{turned(at(0,0,0),at(0,.55,0),[[0,1.1],[.6,1],[1,.8]],16);for(let i=0;i<n;i++){const row=n>3?i%2*.52:0,q=(i-(n-1)/2)*(n>3?.42:.68);turned(at(-l/2,.9+row,q),at(l/2,.9+row,q),[[0,.24],[.03,.31],[.94,.31],[.95,.35],[.99,.35],[1,.2]],12)}block(at,-l*.1,l*.06,n*.5+.5,.5,1.3)},shade(.95))}
  start('gun')
  // Guns that fire on the button Fire: the mounts of the class
  for(const m of c.mounts||[]){
    start('gun',{cm:missileGuns[m.type][5]*73,barrels:missileGuns[m.type][3]})
    const [l,w,h,barrels,out,r,arc,open]=missileGuns[m.type],at=turnedTo(m.x,m.y,m.z,m.dir),spread=barrels===1?[0]:[-1,1]
    if(open){using({mount:[m.x,m.z,m.dir*rad,arc*rad]},()=>{const a=h*.72;steel(()=>{turned(at(0,0,0),at(0,a,0),[[0,w*.34],[.1,w*.32],[.2,w*.16],[1,w*.13]],14);block(at,-l*.3,l*.2,w*.4,a-.12,a+.16);for(const q of [1,-1]){const v=(f,h1,z)=>at(f,h1,z*q);for(const e of [1,-1])face([v(l*.24,a-h*.3,.12),v(l*.12,a-h*.3,w*.5),v(l*.04,a+h*.3,w*.42),v(l*.18,a+h*.34,.12)],null,[e,0,0])}},shade(.8));using({kick:r>.04?40:25+500},()=>steel(()=>turned(at(-l*.4,a,0),at(l*.2+out,a+out*.08,0),[[0,r*2.6],[.2,r*2.6],[.22,r*2],[.5,r*1.5],[1,r]],10),shade(.6)))});continue}
    using({mount:[m.x,m.z,m.dir*rad,arc*rad]},()=>{
      steel(()=>{
        if(m.type==='ak630'){turned(at(0,0,0),at(0,h,0),[[0,w*.5],[.5,w*.5],[.75,w*.42],[1,.05]],16);turned(at(0,h*.5,0),at(l*.42+out,h*.52+out*.07,0),[[0,.32],[.35,.3],[.4,.17],[1,.15]],12);return}
        if(m.type==='ak230'){turned(at(0,0,0),at(0,h,0),[[0,w*.55],[.35,w*.55],[.7,w*.4],[1,.06]],16)}
        else{turned(at(0,-.25,0),at(0,.05,0),[[0,w*.52],[1,w*.52]],22);block(at,-l*.5,l*.42,w,0,h*.42);block(at,-l*.5,l*.42,w,h*.42,h,[l*.26,l*.1,w*.13]);if(fine){for(const q of [1,-1])block(at,-l*.34,-l*.16,.12+w,h*.1,h*.36);turned(at(-l*.12,h,w*.2),at(-l*.12,h+.35,w*.2),[[0,.4],[.7,.36],[1,.1]],12)}}
      })
      for(const s of spread)using({kick:r>.09?45:25+500},()=>steel(()=>turned(at(l*.2,h*.5,s*w*.2),at(l*.42+out,h*.52+out*.07,s*w*.2),[[0,r*2.6],[.3,r*2.4],[.32,r*1.6],[.88,r*1.15],[.9,r*1.7],[.99,r*1.6],[1,r*.8]],10),shade(.7)))
    })
  }
  start('gun')
  // Close defence with two rotary guns and eight missiles: [p, z, floor, bearing]
  for(const [p,z,y,way] of c.kortik||[]){const at=turnedTo(X(p),y,z,way);steel(()=>{turned(at(0,0,0),at(0,.9,0),[[0,1.3],[.7,1.2],[1,.9]],16);block(at,-.9,.7,1.5,.8,3,[.3,.2,.1]);for(const q of [1,-1]){turned(at(-.5,1.5,q*1.25),at(2.3,1.65,q*1.25),[[0,.3],[.45,.3],[.5,.17],[1,.15]],10);for(let k=0;k<4;k++)turned(at(-1.2,2.2+(k>>1)*.42,q*(1.15+k%2*.42)),at(1.4,2.35+(k>>1)*.42,q*(1.15+k%2*.42)),[[0,.18],[1,.18]],8)}});using({kind:0,colour:[.5,.5,.47]},()=>ball(at(.1,3.3,0),.42,10,1))}
  start('boat')
  // Boats in their davits: [p, z, foot, length], and cranes: [p, z, foot, height, reach, bearing]
  for(const [p,z,y,l,colour=[.42,.42,.4]] of c.boats||[]){const x=X(p),w=l*.26;using({kind:5,colour},()=>{const o=k=>range(16,i=>{const a=i/16*2*Math.PI,c1=Math.cos(a);return [x+c1*l/2*k,z+Math.sin(a)*w/2*k*(c1>0?1-.35*c1*c1:1)]});prism(o(.72),o(1),y,y+l*.13)});if(l>5)steel(()=>box(x-l*.1,y+l*.13,z,l*.36,l*.1,w*.7,.2),[.46,.46,.44]);steel(()=>{for(const s of [.3,-.3]){spar([x+s*l,y-1,z],[x+s*l,y+l*.3,z+Math.sign(z)*-.2],.1,.09,6);spar([x+s*l,y+l*.3,z+Math.sign(z)*-.2],[x+s*l,y+l*.36,z+Math.sign(z)*w*.6],.09,.07,6)}},shade(.8))}
  start('crane')
  for(const [p,z,y,h,reach,way=0,colour] of c.cranes||[]){const at=turnedTo(X(p),y,z,way);steel(()=>{turned(at(0,0,0),at(0,h,0),[[0,.6],[.6,.5],[1,.38]],12);spar(at(0,h*.55,0),at(reach,h*1.15,0),.26,.12,7);spar(at(0,h,0),at(reach,h*1.15,0),.05,.05,4);line(at(reach,h*1.15,0),at(reach,h*.75,0),darkTone)},colour)}
  start('helipad')
  // Landing circle for helicopters: [p, height, radius, z]
  for(const [p,y,r,z=0] of c.pads||[])using({kind:5,colour:white},()=>{const n=fine?36:18,o=(i,q)=>[X(p)+Math.cos(i/n*2*Math.PI)*q,y+.06,z+Math.sin(i/n*2*Math.PI)*q];for(let i=0;i<n;i++)face([o(i,r),o(i+1,r),o(i+1,r-.3),o(i,r-.3)],null,[0,1,0]);for(const [a,b,e,d] of [[-.35,-.5,.12,1],[-.35,.5,.12,1],[-.06,0,.12,0]]){const x=X(p),g=d?r*.42:r*.05,f=d?r*.05:r*.22;face([[x-g,y+.07,z+b*r*.5-f],[x+g,y+.07,z+b*r*.5-f],[x+g,y+.07,z+b*r*.5+f],[x-g,y+.07,z+b*r*.5+f]],null,[0,1,0])}})
  start('helicopter')
  // Kamov helicopters with two rotors above each other: [p, z, deck, bearing]
  for(const [p,z,y,way=0] of c.helicopters||[]){const at=turnedTo(X(p),y,z,way),blue=[.2,.25,.29]
    using({kind:0,colour:blue},()=>{turned(at(-3.2,1.7,0),at(3.4,1.45,0),[[0,.35],[.15,.8],[.45,1.1],[.8,1.05],[.94,.7],[1,.1]],fine?16:9);block(at,-1.6,1.7,1.5,2.4,3.3,[.6,.4,.2]);turned(at(-5.6,2.2,0),at(-2.6,1.9,0),[[0,.2],[1,.62]],10);for(const q of [1,-1]){const v=(f,h)=>at(f,h,q*1.7);face([v(-5.7,1.7),v(-4.5,1.7),v(-4.8,3.3),v(-5.8,3.3)],null,[0,0,q]);spar(at(-1.2,1.2,q*.8),at(-1.3,.45,q*1.75),.09,.09,5);turned(at(-1.3,.42,q*1.62),at(-1.3,.42,q*1.88),[[0,.38],[1,.38]],12);turned(at(2.2,.3,q*.6),at(2.2,.3,q*.8),[[0,.26],[1,.26]],10)}face([at(-5.6,2.2,-1.7),at(-4.7,2.2,-1.7),at(-4.7,2.2,1.7),at(-5.6,2.2,1.7)],null,[0,1,0])})
    using({kind:6,colour:glass},()=>turned(at(1.9,1.75,0),at(3.3,1.6,0),[[0,.98],[.7,.7],[1,.1]],12))
    steel(()=>{spar(at(0,3.2,0),at(0,5,0),.16,.1,7);for(const [h,o] of [[4.1,.2],[4.95,-.35]])for(let k=0;k<3;k++){const a=o+k*2*Math.PI/3,d=(r,w)=>at(Math.cos(a)*r-Math.sin(a)*w,h,Math.sin(a)*r+Math.cos(a)*w);face([d(.3,.16),d(7.6,.2),d(7.6,-.2),d(.3,-.16)],null,[0,1,0])}},blackTone)}
  start('deck')
  // Fittings of the deck: boxes [p, z, foot, length, height, breadth, colour], floats [p, z, foot, number], men [p, z, floor, bearing, pose]
  for(const [p,z,y,l,h,w,colour] of c.boxes||[])steel(()=>box(X(p),y,z,l,h,w,.1),colour)
  if(!fine)return
  for(const [p,z,y,n] of c.floats||[])using({kind:0,colour:[.55,.55,.52]},()=>{for(let i=0;i<n;i++){const x=X(p)-i*1.75;turned([x-.72,y+.5,z],[x+.72,y+.5,z],[[0,.18],[.08,.36],[.92,.36],[1,.18]],10)}})
  for(const [p,z,y,way=0,pose='stand'] of c.men||[])man([X(p),y,z],way*rad,{pose})
}

craft.missile=(kit,c,detail)=>{
  const {using,face,spar,line}=kit,fit=craftFittings(kit),{L,B,paint}=c,fine=detail>2,X=p=>(.5-p)*L,n=[30,50,90,150][Math.ceil(detail)]
  const deck=p=>read(c.sheer,p),rake=c.rake??6,back=c.back??1,entry=c.entry||.42,stern=c.stern??.8,fat=c.fat||0,steel=(draw,colour=paint.grey)=>using({kind:0,colour},draw)
  /** Half breadth at the deck (k 1) and at the water (k 0). fat: the full bow of an icebreaker. */
  const wide=(p,k)=>{const e=mix(entry*1.12,entry*(c.flare||.92),k);return Math.max(.04,B/2*(p<e?1-(1-p/e)**(mix(1.55,2.35,k)+fat):1)*(p>.62?mix(1,mix(stern*.9,stern,k),((p-.62)/.38)**2.1):1)*mix(c.narrow||.95,1,k)*(c.round&&p>1-c.round?Math.sqrt(Math.max(0,1-((p-1+c.round)/c.round)**2)):1))}
  const skin=(p,y,s)=>{const t=deck(p),k=clamp(y/t),fade=Math.max(0,1-p/.2);return [X(p)-rake*(1-k)**(c.curve||1.15)*fade+back*(1-k)*Math.max(0,(p-.93)/.07),y,s*mix(wide(p,0),wide(p,1),k**(p<.4?1.35:.9))*(y<0?1+y*.05:1)]}
  const noise=x=>{const v=Math.sin(x*127.1)*43758.5;return v-Math.floor(v)},worn=(o)=>{const y=o[1],band=c.band&&c.band.find(b=>y>=b[0]&&y<b[1]);if(y<(c.water??.5))return paint.water||[.2,.045,.035];if(!c.band&&y<(c.water??.5)+.55)return [.02,.021,.022];const base=band?band[2]:paint.hull;return base.map(v=>v*(.93+.07*Math.sin(o[0]*.31+y)*Math.sin(o[0]*.13)+.05*noise(Math.round(o[0]*.4)+Math.round(y*.5)*7)))}
  start('hull')
  // Side, stern and deck. Steps of the deck are two places close to each other in c.sheer.
  const stations=[...new Set([...range(n+1,i=>{const k=i/n;return k<.5?k*k*.6+k*.7:1-((1-k)**2*.6+(1-k)*.7)}),...c.sheer.map(s=>s[0])])].sort((a,b)=>a-b),rows=[1,.92,.8,.66,.52,.38,.26]
  // Edges of the coloured bands stay sharp.
  const edges=[...new Set((c.band||[]).flatMap(b=>b.slice(0,2)))],levels=p=>{const t=deck(p),w=(c.water??.5),marks=[w+.55,w+.549,w,w-.001,-1];return [...rows.map(k=>mix(w+.6,t,(k-.26)/.74)),...edges.flatMap(y=>[y+.001,y-.001].map(v=>Math.max(w+.56,Math.min(t,v)))),...marks].sort((a,b)=>b-a)}
  for(const s of [1,-1])using({kind:0,colour:paint.hull},()=>{
    const {vertex,index}=kit,first=[],e=.0012,cols=stations.map(p=>levels(p)),m=cols[0].length
    for(let j=0;j<m;j++)stations.forEach((p,i)=>{const y=cols[i][j],q=Math.min(1-e,Math.max(e,p)),a=skin(q-e,y,s),b=skin(q+e,y,s),d=skin(q,y-.15,s),u=skin(q,y+.15,s),v=b.map((g,k)=>g-a[k]),w=u.map((g,k)=>g-d[k]),r=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]],l=(Math.hypot(...r)||1)*(r[2]*s<0?-1:1),o=skin(p,y,s);kit.tint(worn(o));first.push(vertex(o,r.map(g=>g/l),[o[0],o[1]]))})
    const w=stations.length;for(let j=0;j<m-1;j++)for(let i=0;i<w-1;i++){const a=first[j*w+i],b=first[j*w+i+1],d=first[(j+1)*w+i],f=first[(j+1)*w+i+1];index.push(a,d,b,b,d,f)}
  })
  using({kind:0,colour:paint.hull},()=>{const y=levels(1);for(let i=1;i<y.length;i++){kit.tint(worn([0,(y[i]+y[i-1])/2,0]));face([skin(1,y[i-1],1),skin(1,y[i],1),skin(1,y[i],-1),skin(1,y[i-1],-1)],null,[-1,0,0])}})
  start('deck')
  for(let i=1;i<stations.length;i++){const p=stations[i-1],q=stations[i],a=skin(p,deck(p),1),b=skin(q,deck(q),1),drop=Math.abs(a[1]-b[1])>.6&&q-p<.004;using({kind:0,colour:drop?paint.grey:paint.deck},()=>face([a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]]],null,drop?[a[1]>b[1]?-1:1,0,0]:[0,1,0]))}
  if(!detail)return
  parts(kit,c,detail)
  start('deck')
  // Rails, bulwark, anchors, bollards, a breakwater, jackstaff, ensign
  const [r0,r1]=c.rail||[.05,.995]
  if(fine){
    for(const s of [1,-1]){let run=[];const end=()=>{run.length>1&&fit.railing(run,{step:c.boat?1.3:2.4,heights:c.boat?[.35,.7]:[.4,.75,1.1],r:.022});run=[]};stations.forEach((p,i)=>{if(p<r0||p>r1||(c.gaps||[]).some(([a,b])=>p>a&&p<b)){end();return}const q=skin(p,deck(p),s);if(run.length&&Math.abs(run.at(-1)[1]-q[1])>.6)end();if(i%2===0||p===1)run.push([q[0],q[1],q[2]-s*.12])});end()}
    for(const s of [1,-1])for(const p of c.boat?[.08,.9]:[.07,.14,.9,.96]){const q=skin(p,deck(p),s);fit.bollards([q[0],q[1],q[2]*.82],c.boat?.7:1.2)}
    start('anchor')
    if(!c.boat)for(const s of c.anchors||[1,-1]){const p=.055,y=deck(p)*.72,q=skin(p,y,s);fit.anchor([q[0],q[1],q[2]+s*.25],Math.min(2,L/90))}
    start('capstan')
    if(!c.boat){const x=X(.09),y=deck(.09);steel(()=>{for(const z of [1.1,-1.1]){fit.turned([x,y,z],[x,y+.9,z],[[0,.55],[.2,.3],[.6,.3],[.8,.5],[1,.42]],14);for(let i=0;i<Math.min(12,L*.12-1);i++)spar([x+.4+i*.55,y+.08,z*(1-i*.02)],[x+.75+i*.55,y+.08,z*(1-i*.02)],.09,.09,5)}},darkTone)}
    start('breakwater')
    for(const [p,w,h=1,sweep=2] of c.breakers||[])steel(()=>{const x=X(p),y=deck(p);for(const s of [1,-1])face([[x+sweep,y,0],[x,y,s*w],[x,y+h*.7,s*w],[x+sweep,y+h,0]],null,[1,0,0]);for(const s of [1,-1])face([[x+sweep,y,0],[x,y,s*w],[x,y+h*.7,s*w],[x+sweep,y+h,0]],null,[-1,0,0])})
    for(const [a,b] of c.wires||[])line([X(a[0]),a[1],a[2]||0],[X(b[0]),b[1],b[2]||0],[.09,.09,.09])
  }
  start('mast')
  const [ex,ey,ez]=c.points.ensign,h=c.points.flag;steel(()=>{spar([ex+.02,c.points.foot,ez],[ex+.02,ey+h/2+.3,ez],.06,.04,6);if(!c.boat)spar([X(.012),deck(.012),0],[X(.012),deck(.012)+3.4,0],.05,.03,6)},rail)
  if(c.flies)fit.banner(c.flies,[ex,ey+h/2,ez],h)
  if(fine)outfit(kit,c,{skin,deck,worn,edge:c.water??.5})
  return {skin,deck}
}
/** A carrier: ship and flight deck from src/unbuiltModel.js, all that stands on them from here. */
craft.flattop=(kit,c,detail)=>{
  craft.wide(kit,c.carrier,detail);if(!detail)return
  start('house')
  parts(kit,c,detail);if(detail>2)outfit(kit,c)
  start('mast')
  const [x,y,z]=c.points.ensign,h=c.points.flag
  kit.using({kind:0,colour:rail},()=>kit.spar([x+.02,c.points.foot,z],[x+.02,y+h/2+.3,z],.08,.05,6));if(c.flies)craftFittings(kit).banner(c.flies,[x,y+h/2,z],h)
}
