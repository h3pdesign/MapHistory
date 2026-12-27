import {mix,tint,PAINT,WINDOWS,WOOD} from './modelKit.js'
import {shipParts,between,range,far,iron,rope,hemp,dark,gold,pine,oak,planks,fresh,brass,black} from './shipParts.js'
import {named} from './partMarks.js'

// The fine work on the vessels of src/voyageModels.js that sail or are rowed: planks, rails, ports, sterns, rigging, what stands on
// deck, and the crew. src/voyageModels.js builds hull and masts and calls these; src/shipParts.js has the single parts.
// Every function takes the kit first, and the hull as hullOf gives it back.
export const partsOf=kit=>kit.parts??=shipParts(kit)
const wood=(kit,colour,draw)=>kit.using({kind:WOOD,colour:typeof colour==='string'?tint(colour):colour},draw)
const paint=(kit,colour,draw)=>partsOf(kit).paint(colour,draw)
const edgeOf=(hull,x,side,over=0)=>{const q=Math.max(.004,Math.min(.996,hull.s(x)));return hull.place(q,hull.top(q),side,over)}

/** A member of the crew. near adds shoulders, hands, collar and shoes for small craft, which are seen from close by. */
export const person=named('crew',(...a)=>drawPerson(...a))
function drawPerson(kit,x,y,z,coat='#2e4a66',{hat,sit,near,...more}={}){
  const dir=more.dir||(z>0?1:-1),k=1.7/5.6,b=sit?y-1.5*k:y,skin=more.face||'#c58f68'
  partsOf(kit).figure(x,y,z,{coat,legs:'#6b5f48',hat:hat||null,sit,dir,...more})
  if(!hat)paint(kit,'#3a2718',()=>kit.ball(x-dir*.02,b+5.27*k,z,.115,.085,.115,6))
  if(!near)return
  paint(kit,coat,()=>{for(const s of [1,-1]){kit.ball(x,b+4.36*k,z+s*.54*k,.085,.08,.085,7);if(more.hold)kit.ball(x+dir*.8*k,b+3.6*k,z+s*.62*k,.062,.062,.062,6)}kit.ball(x,b+4.55*k,z,.12,.07,.16,8)})
  paint(kit,skin,()=>{kit.spar([x,b+4.5*k,z],[x,b+4.85*k,z],.055,.05,7);for(const s of [1,-1]){if(more.hold)kit.ball(x+dir*1.66*k,b+3.5*k,z+s*.28*k,.055,.05,.055,6);kit.ball(x,b+5.05*k,z+s*.34*k,.02,.035,.025,4)}kit.ball(x+dir*.35*k,b+5*k,z,.028,.03,.02,5)})
  paint(kit,'#2a1d14',()=>{for(const s of [1,-1])sit?kit.ball(x+dir*1.75*k,b+1*k,z+s*.36*k,.13,.05,.06,6):kit.ball(x+dir*.03,y+.05,z+s*.32*k,.12,.05,.06,6)})
}

/* ---- hull ---- */
/** The bands of the drawing as planks that stand out from the side. */
export function wales(kit,hull,{edge,bands=[],sheer},out=.05){
  const [x0,ya]=edge[0],[x1,yd]=edge.at(-1),[a,b,d]=sheer||[ya,Math.max(...edge.map(p=>p[1])),yd],n=44
  const row=(q,down)=>{const x=mix(x0,x1,q),u=(x-x0+20)/(x1-x0+40);return [hull.s(hull.at(x)),hull.H((1-u)**2*a+2*u*(1-u)*(2*b-(a+d)/2)+u*u*d+down)]}
  for(const [down,width,colour] of bands)for(const side of [1,-1])paint(kit,colour,()=>{
    for(let i=0;i<n;i++){
      const [s,h]=row(i/n,down),[t,g]=row((i+1)/n,down),low=hull.v*width;if(s>=t||h-low<.05)continue
      const e=Math.min(h,hull.top(s)-.02),f=Math.min(g,hull.top(t)-.02);if(e<h-low+.04||f<g-low+.04)continue
      const p=(q,y,o)=>hull.place(q,y,side,o),k=[p(s,h-low,out),p(t,g-low,out),p(t,f,out),p(s,e,out)]
      kit.face(k,null,[0,.15,side]);kit.face([k[3],k[2],p(t,f,-.02),p(s,e,-.02)],null,[0,1,0]);kit.face([k[0],k[1],p(t,g-low,-.02),p(s,h-low,-.02)],null,[0,-1,0])
    }
  })
}
/** The laps of a clinker hull, n on each side. */
export function clinker(kit,hull,n,colour,r=.018){
  for(const side of [1,-1])wood(kit,colour,()=>{for(let j=1;j<=n;j++)kit.bar(range(25,i=>{const q=mix(.012,.988,i/24);return hull.place(q,mix(-.05,hull.top(q)-.04,j/(n+1)),side,.012)}),r,4)})
}
/** Flat cap of the rail and, inside, the posts of the bulwark. */
export function bulwark(kit,hull,stations,colour){
  const {L,wall}=hull,thin=Math.min(1,L/26),cap=.075*thin
  for(const side of [1,-1]){
    kit.using({kind:PAINT,colour:tint(colour)},()=>{for(let i=0;i<stations.length-1;i++){
      const a=stations[i],b=stations[i+1];if(b-a<.002||a<.001||b>.9995)continue
      const p=hull.place(a,hull.top(a),side,.07*thin),q=hull.place(b,hull.top(b),side,.07*thin),wide=Math.min(.3*thin,Math.abs(p[2])),wideQ=Math.min(.3*thin,Math.abs(q[2])),i0=[p[0],p[1],p[2]-side*wide],i1=[q[0],q[1],q[2]-side*wideQ],up=v=>[v[0],v[1]+cap,v[2]]
      kit.face([up(p),up(q),up(i1),up(i0)],null,[0,1,0]);kit.face([p,q,up(q),up(p)],null,[0,0,side]);kit.face([i0,i1,up(i1),up(i0)],null,[0,0,-side])
    }})
    if(wall>.35)wood(kit,fresh,()=>{const n=Math.round(L*.86/1.15);for(let i=0;i<=n;i++){const x=mix(-.44,.42,i/n)*L,q=hull.s(x),y=hull.top(q);if(Math.abs(hull.top(q+.004)-hull.top(q-.004))>.2)continue;const a=hull.place(q,y-wall,side,-.09),b=hull.place(q,y,side,-.08);kit.spar(a,b,.075*thin,.06*thin,4)}})
  }
}
/** Walls where the deck steps: posts, doors, a rail above and ladders. */
export function breaks(kit,hull,colour){
  const {ladder,railing,paint:draw}=partsOf(kit)
  for(const {x,lo,hi,w,dir} of hull.breaks){
    const h=hi-lo,at=x+dir*.04
    draw(oak,()=>{for(const y of [lo+.05,hi-.07])kit.spar([at,y,-w],[at,y,w],.07,.07,5);const n=Math.max(2,Math.round(w*2/.9));for(let i=0;i<=n;i++)kit.spar([at,lo,mix(-w,w,i/n)*.98],[at,hi,mix(-w,w,i/n)*.98],.05,.05,5)})
    if(h>1.25){
      const tall=Math.min(1.75,h*.86),wide=Math.min(.72,w*.36)
      for(const s of [-1,1]){const z=s*w*.55;draw('#4b2e19',()=>kit.box(at,lo+.04,z,.09,tall,wide));draw(colour,()=>{for(const d of [-1,1])kit.spar([at+dir*.05,lo,z+d*wide/2],[at+dir*.05,lo+tall,z+d*wide/2],.04,.04,4);kit.spar([at+dir*.05,lo+tall+.03,z-wide/2],[at+dir*.05,lo+tall+.03,z+wide/2],.05,.05,4)});draw(iron,()=>kit.ball(at+dir*.08,lo+tall*.5,z-wide*.35,.035,.035,.035,5))}
    }
    if(h>.7&&hull.L>17){ladder([x+dir*Math.min(1.2,h*.6),lo,0],[x+dir*.06,hi,0],Math.min(.75,w*.4),Math.max(3,Math.round(h/.27)));if(w>1.2)for(const s of [1,-1])railing([x-dir*.1,hi,s*.45],[x-dir*.1,hi,s*w*.94],{h:.85,baluster:true,colour,n:Math.max(2,Math.round(w/.45))})}
  }
}
/** Ports with frame, lid and gun where the drawing paints a row of them. */
export const ports=named('gunport',(...a)=>drawPorts(...a))
function drawPorts(kit,hull,{edge,ports:rows,sheer},{guns=true,painted=false,lid='#8a2a1c'}={}){
  const [x0,ya]=edge[0],[x1,yd]=edge.at(-1),[a,b,d]=sheer||[ya,Math.max(...edge.map(p=>p[1])),yd],{cannon}=partsOf(kit),{k,v}=hull
  for(const {down,n,size=5,from=.16,to=.84} of [rows].flat())for(let i=0;i<n;i++)for(const side of [1,-1]){
    const u=mix(from,to,i/(n-1)),x=x0-20+(x1-x0+40)*u,y=hull.H((1-u)**2*a+2*u*(1-u)*(2*b-(a+d)/2)+u*u*d+down),s=hull.s(hull.at(x)),w=size*.62*k/2,h=size*.62*v/2;if(s<.03||s>.96||y+h>hull.top(s)-.05)continue
    const p=(e,f,o)=>hull.place(s+e*w/hull.L,y+f*h,side,o)
    const out=painted?.1:.03 // painted ones lie on the planks
    paint(kit,dark,()=>kit.face([p(-1,-1,out),p(1,-1,out),p(1,1,out),p(-1,1,out)],null,[0,0,side]))
    if(painted)continue
    paint(kit,'#3a2414',()=>{for(const [e,f] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])kit.spar(p(...e,.05),p(...f,.05),.045,.045,4)})
    const hinge=[p(-1.08,1.08,.07),p(1.08,1.08,.07)],end=hinge.map(q=>[q[0],q[1]+h*1.5,q[2]+side*h*1.25])
    paint(kit,lid,()=>{kit.face([...hinge,end[1],end[0]],null,[0,-1,side]);kit.face([end[0],end[1],...hinge.toReversed()].map(q=>[q[0],q[1]+.05,q[2]-side*.03]),null,[0,1,-side])});kit.line(between(...end,.5),p(0,2.6,.02),rope)
    if(guns)cannon(p(0,-.12,-.04),[0,0,side],{long:Math.min(2.2,hull.B*.24),cal:Math.min(.1,h*.24),carriage:false})
  }
}
/** The stern: windows, carved taffrail, galleries at the quarters, lanterns, rudder. */
export const stern=named('stern',(...a)=>drawStern(...a))
function drawStern(kit,hull,{castle,form,rich,id}){
  const {h0,half,ends,place,L,B}=hull,{windows,leaves,lantern,paint:draw}=partsOf(kit),trim=castle||rich?gold:tint('#d9c48e'),wall=castle?'#8a3a24':form.wall||'#8a6a3a'
  if(form.transom&&h0>2&&L>=16&&!form.yacht){
    const w=half(0,h0*.8)*2,rows=h0>5&&castle?2:1,n=Math.max(3,Math.round(w*.84/.95)),a=Math.min(1.15,w*.8/n)
    const W=(q,y,o)=>[ends(y)[0]-o-.03,y,mix(-1,1,q)*half(0,y)]
    for(let r=0;r<rows;r++){
      const y=h0*(rows>1?.52+.24*r:.58)-.1
      windows(W,.07,.93,y,y+a,n,[-1,0,0],{wall,pillars:trim,panes:[3,3],arched:castle})
      if((castle||rich)&&L>24&&form.gallery!==0)for(const side of [1,-1]){
        const G=(q,h,o)=>hull.place(.006+q*.082,h,side,.03+o+.3*Math.sin(Math.PI*Math.min(1,q*.72+.28)))
        windows(G,.04,.96,y,y+a,3,[0,0,side],{wall,pillars:trim,panes:[2,3],arched:castle})
        draw(wall,()=>{kit.sheet(6,3,(q,v)=>G(q,mix(y-.55,y,v),-.24*(1-v)));kit.sheet(6,3,(q,v)=>G(q,mix(y+a,y+a+.5,v),-.28*v))});draw(trim,()=>kit.bar(range(7,i=>{const p=G(i/6,y-.5,-.2);return p}),.05,5))
      }
    }
    // The board above the deck, straight on plain ships and arched where there was carving
    const rise=castle?.13*B:.05*B,crown=k=>rise*(castle?1-k*k:.55+.45*Math.cos(k*Math.PI/2)),R=(k,v,o=0)=>[ends(h0)[0]-.04-o-crown(k)*v*.2,h0+crown(k)*v,k*half(0,h0)]
    draw(castle?'#6d3a20':form.board||'#4a3020',()=>{for(const o of [0,-.12])kit.sheet(14,2,(u,v)=>R(u*2-1,v,o))});draw(trim,()=>{kit.bar(range(19,i=>R(i/9-1,1,-.04)),.055,5);kit.bar(range(11,i=>R(i/5-1,0,.03)),.05,5)})
    if(castle||rich)leaves(k=>R(mix(-.86,.86,k),.5,.05),Math.round(B*.9),Math.min(.3,rise*.4),trim)
    const lamps=castle&&L>30?[-.5,0,.5]:L>18?[0]:[];for(const k of lamps){const p=R(k,.9);lantern(p[0]-.5,p[1]+.45,p[2],castle?.24:.17,[p[0],p[1]-.2,p[2]])}
  }
  if(L<12||form.open||form.sideRudder)return
  // Rudder with irons and tiller
  const y1=h0*(form.transom?.55:.86),t=Math.min(.14,L*.0045),foot=ends(-.4)[0],head=ends(y1)[0],wide=L*.03
  wood(kit,oak,()=>{for(const s of [1,-1])kit.face([[foot+.05,-.5,s*t],[foot-wide,-.5,s*t*.7],[mix(foot,head,.45)-wide*.85,y1*.42,s*t*.7],[mix(foot,head,.6)-wide*.4,y1*.56,s*t],[head-wide*.35,y1,s*t],[head+.05,y1,s*t]],null,[0,0,s]);const e=[[foot-wide,-.5],[mix(foot,head,.45)-wide*.85,y1*.42],[mix(foot,head,.6)-wide*.4,y1*.56],[head-wide*.35,y1]];for(let i=0;i<3;i++)kit.face([[...e[i],-t],[...e[i],t],[...e[i+1],t],[...e[i+1],-t]],null,[-1,0,0])})
  draw(iron,()=>{for(const q of [.12,.42,.78])for(const s of [1,-1])kit.box(mix(foot,head,q)-wide*.15,y1*q,s*(t+.02),wide*1.1,.09,.03)})
}
/** The knee under the bowsprit with its rails and figure. */
export const beak=named('figurehead',(...a)=>drawBeak(...a))
function drawBeak(kit,hull,{long,figure='bust',colour='#d6a03a',timber=oak}){
  const {h1,ends,half,L}=hull,{lion,bust,paint:draw,leaves}=partsOf(kit),y=h1*.74,x=ends(y)[1],tip=[x+long,y*1.12,0],foot=[ends(.3)[1]-.1,.25,0],thick=k=>mix(.17,.08,k)*Math.min(1.2,L/28)
  const bend=(a,b,c,k)=>a.map((v,i)=>(1-k)**2*v+2*k*(1-k)*b[i]+k*k*c[i]),cut=k=>bend(foot,[x+long*.45,y*.55,0],tip,k),brow=k=>bend([x-.15,y*1.02,0],[x+long*.5,y*.86,0],[tip[0]-.15,tip[1]+.05,0],k)
  wood(kit,timber,()=>{for(const s of [1,-1])kit.sheet(10,3,(a,v)=>{const p=between(cut(a),brow(a),v);return [p[0],p[1],s*thick(a)]});for(const e of [cut,brow])kit.sheet(10,1,(a,v)=>{const p=e(a);return [p[0]+.01,p[1],(v*2-1)*thick(a)]})})
  const rail=(i,side,k)=>{const h=h1-.12-i*.42,a=[ends(h)[1]-L*.055,h,side*half(.945,h)];return bend(a,[(a[0]+tip[0])/2+.1,Math.min(h,tip[1])-.3-i*.15,side*Math.abs(a[2])*.45],[tip[0]-.12,tip[1]+.12-i*.2,side*thick(1)],k)}
  for(const side of [1,-1]){for(let i=0;i<2;i++)draw(i?timber:colour,()=>kit.bar(range(11,j=>rail(i,side,j/10)),q=>.065-.02*q,5));draw(timber,()=>{for(const k of [.3,.52,.74])kit.bar([rail(0,side,k),rail(1,side,k),between(cut(k),brow(k),.8)],.05,4)});leaves(k=>{const q=.35+.5*k,p=between(cut(q),brow(q),.55);return [p[0],p[1],side*(thick(q)+.02)]},4,.13,tint(colour))}
  draw(fresh,()=>{for(let i=0;i<7;i++){const p=brow(.08+i*.1),w=mix(half(.945,h1*.8)*.7,.12,.08+i*.1);kit.box(p[0],p[1]+.02,0,.07,.05,w*2)}})
  const size=Math.min(1.7,L*.045);if(figure==='lion')lion(tip[0]+.1,tip[1]+.12,size,tint(colour));else if(figure)bust(tip[0]+.05,tip[1]+.05,size,{robe:colour,cloak:'#7a2c22',helmet:false})
}
export const anchors=named('anchor',(...a)=>drawAnchors(...a))
function drawAnchors(kit,hull,{small}={}){
  const {L,top,place}=hull,{anchor,paint:draw}=partsOf(kit)
  for(const side of [1,-1]){
    const s=.925,l=L*.05+.55,a=place(s,top(s)-.12,side),b=[a[0]+.45,a[1]+.3,a[2]+side*.75],ring=[b[0]-.08,b[1]-.5,b[2]-side*.05],q=s-l/L,crown=place(q,Math.max(.35,top(q)-.75),side,.24)
    if(!small)draw(oak,()=>kit.spar([a[0]-.4,a[1],a[2]-side*.8],b,.1,.09,4));anchor(ring,crown,{side});kit.line(ring,b,rope);kit.line(ring,place(.955,top(.95)*.62,side),rope)
  }
}

/* ---- rigging ---- */
/** Shrouds from the sides to a place on a mast: on deadeyes with ratlines, or only on tackles where a ship had no such thing. */
export const shrouds=named('rigging',(...a)=>drawShrouds(...a))
function drawShrouds(kit,hull,x,y,{n=5,spread=1,z=.12,plain=hull.L<16,lean=0}={}){
  const {setUp,ratlines,cord,block}=partsOf(kit),head=side=>[x+lean-.05,y,side*z]
  for(const side of [1,-1]){
    const xs=range(n,i=>x+(.35-i*.62)*spread)
    if(plain){for(const q of xs){const p=edgeOf(hull,q,side),h=head(side),l=far(p,h),a=between(p,h,Math.min(.4,1.3/l));p[1]-=.08;cord(a,h,hull.L<13?.012:.022);for(const d of [-.04,.04])kit.line([p[0]+d,p[1],p[2]],[a[0]+d,a[1],a[2]],hemp);if(hull.L>13)block(a,.1)}continue}
    // The plank that keeps the shrouds off the side
    const out=.32,drop=.4,e=(q,o,d=0)=>{const p=edgeOf(hull,q,side);p[1]-=drop+d;const s=hull.s(p[0]);p[2]=side*(hull.half(s,p[1])+o);return p},a=xs[0]+.3,b=xs.at(-1)-.3
    wood(kit,'#2a1e16',()=>{for(let i=0;i<4;i++){const s=mix(b,a,i/4),t=mix(b,a,(i+1)/4);kit.face([e(s,-.04),e(t,-.04),e(t,out),e(s,out)],null,[0,1,0]);kit.face([e(s,-.04,.1),e(t,-.04,.1),e(t,out,.1),e(s,out,.1)],null,[0,-1,0]);kit.face([e(s,out),e(t,out),e(t,out,.1),e(s,out,.1)],null,[0,0,side])}})
    const lowers=xs.map(q=>{const p=e(q,out-.04);paint(kit,iron,()=>kit.spar([p[0],p[1]+.05,p[2]],e(q,.03,.75),.022,.026,4));return setUp([p[0],p[1]+.04,p[2]],head(side),.028)})
    ratlines(lowers,head(side),{to:.92})
  }
}
/** A mast in one or three pieces with its hoops, top and caps. at(y) gives where it stands at a height. */
export const mast=named('mast',(...a)=>drawMast(...a))
function drawMast(kit,{at,y0,y1,split,r,colour,B,hoops,round,wide=.15}){
  const {top,paint:draw}=partsOf(kit),h=y1-y0,x=at(y0)
  if(!split)wood(kit,colour,()=>kit.spar([x,y0,0],[at(y1),y1,0],r,r*.5,12))
  else{
    const cross=y0+h*.82
    wood(kit,colour,()=>{kit.spar([x,y0,0],[at(split),split+h*.05,0],r,r*.78,12);kit.spar([at(split)+r*1.5,split-h*.03,0],[at(y0+h*.86)+r*1.5,y0+h*.86,0],r*.62,r*.4,10);kit.spar([at(y0+h*.8)+r*1.9,y0+h*.8,0],[at(y1)+r*1.9,y1,0],r*.36,r*.16,8)})
    top(at(split)+r*.5,split-.05,B*wide,{round,r:r*.9,rail:!round&&B>7})
    draw(black,()=>{kit.box(at(split+h*.05)+r*.75,split+h*.045,0,r*3.4,.18,r*2);kit.box(at(y0+h*.86)+r*1.7,y0+h*.855,0,r*1.7,.12,r*1.1);for(const s of [1,-1])kit.box(at(cross)+r*1.6,cross-.06,s*r*.6,B*.075,.09,.06);for(const d of [-1,0,1])kit.box(at(cross)+r*1.6+d*B*.026,cross,0,.06,.06,B*.15)})
  }
  draw(oak,()=>kit.tube(x,0,r*1.5,r*1.5,y0+.15,y0+.36,{n:12,taper:.85}));draw(gold,()=>kit.ball(at(y1)+(split?r*1.9:0),y1+.03,0,r*.42,r*.3,r*.42,7))
  if(hoops)draw(rope,()=>{const end=split?split-1:y0+h*.55;for(let q=y0+1.6;q<end;q+=1.1)kit.tube(at(q),0,r*1.02,r*1.02,q,q+.13,{n:12,lid:false})})
}
/** Foot ropes, robands and the ropes on the face of a square sail; spot is the cloth, tip gives places on the yard. */
export const sailRopes=named('rigging',(...a)=>drawSailRopes(...a))
function drawSailRopes(kit,spot,{tip,yard,wide,rows=[]}){
  const {pull,paint:draw}=partsOf(kit),fine=Math.max(.012,Math.min(.03,wide*.0032))
  draw(hemp,()=>{kit.bar(range(15,i=>spot(i/14,1)),fine,4);for(const u of [0,1])kit.bar(range(11,i=>spot(u,i/10)),fine,4)})
  for(let i=0;i<=12;i++){const p=spot(i/12,.004),q=tip((i/6-1)*.86);kit.line(p,[q[0]-yard*.6,q[1]+yard*.8,q[2]],hemp)}
  if(wide>4.5)for(const u of [.3,.7])for(let j=0;j<7;j++){const a=spot(u,j/7),b=spot(u,(j+1)/7);pull([a[0]+.04,a[1],a[2]],[b[0]+.04,b[1],b[2]])}
  if(wide>6)for(const s of [1,-1]){const at=range(5,j=>{const p=tip(s*(.08+j*.21));p[1]-=j%4?.8:.1;return p});for(let j=0;j<4;j++){pull(at[j],at[j+1]);if(j)pull(at[j],tip(s*(.08+j*.21)))}}
  if(wide>4)draw(iron,()=>{for(const s of [1,-1])kit.spar(tip(s*.95),tip(s*.98),yard*.72,yard*.7,7)})
}
/** Ropes along the edges of a fore and aft sail. at(u,v) is the cloth. */
export const edgeRopes=named('rigging',(...a)=>drawEdgeRopes(...a))
function drawEdgeRopes(kit,at,size){const r=Math.max(.01,Math.min(.026,size*.0032));paint(kit,hemp,()=>{kit.bar(range(13,i=>at(1,i/12)),r,4);kit.bar(range(13,i=>at(i/12,1)),r,4);kit.bar(range(9,i=>at(0,i/8)),r,4)})}

/* ---- on deck ---- */
const crews={
  ancient:{coats:['#c9b78a','#8a3a2a','#d9cfb2','#6a7a4a'],legs:'#c58f68',hats:[null,null,'#c9a86a'],skirt:true},
  medieval:{coats:['#7a3b2a','#4a5a3a','#8a7a4a','#3f4f6a','#5a4632'],legs:'#5b4a3a',hats:['cap',null,'#4a3826',null],skirt:true},
  tar:{coats:['#e8dfc8','#2f456f','#8f3b2e','#c9bd9a','#4b5a3c'],legs:'#cfc4a6',hats:['#1b1a19',null,'#1b1a19','tricorne']},
  polar:{coats:['#2b3340','#4a3f33','#5b5a50','#23304f','#6a4a34'],legs:'#33302c',hats:['cap','#23262b','#4a3a2a',null]}
}
/** What stands on the deck of a ship under sail. */
export function deckWork(kit,hull,{build,masts,funnels,castle,id,form,spec,head}){
  const {L,B,deckAt,half,s,place,top}=hull,parts=partsOf(kit),{hatch,ladder,wheel,binnacle,capstan,windlass,belfry,chimney,skylight,barrel,coil,chest,boat,cannon,paint:draw}=parts
  const ancient=id==='trader'||id==='corbita'||!!form.ancient,old=castle||build==='round',polar=funnels.length>0||/^(fram|maud|gjoa|stroch)/.test(id),wide=x=>half(s(x),top(s(x)))-.15,taken=[...masts,...funnels],free=(x,d=.03)=>taken.every(m=>Math.abs(m-x)>L*d),crew=ancient?crews.ancient:old||build==='small'&&L<20&&!form.yacht&&id!=='gjoa'?crews.medieval:polar?crews.polar:crews.tar
  const steps=hull.breaks.map(b=>b.x),level=(x,l)=>steps.every(q=>Math.abs(q-x)>l/2+.15)
  let turn=0;const man=(q,z,more)=>{const x=q*L;if(!free(x,.012)||Math.abs(z)>wide(x))return;turn++;person(kit,x,deckAt(x),z,crew.coats[turn%crew.coats.length],{hat:crew.hats[turn%crew.hats.length],legs:crew.legs,skirt:crew.skirt,arm:turn%4===0,dir:turn%2?1:-1,...more})}
  if(L<16||form.yacht){yacht(kit,hull,{masts,id,form});for(const [q,z] of L<13?[[-.3,.3]]:[[-.36,.3],[-.08,-.5],[.2,.4]])person(kit,q*L,deckAt(q*L),z,crew.coats[++turn],{hat:'cap',legs:crew.legs,dir:1,hold:q<-.29});return}
  // Hatches, pumps and what the masts carry at their foot
  for(const [i,q] of [.17,.03,-.09,-.24].entries()){const x=q*L,l=Math.min(2.6,L*.055);if(free(x)&&level(x,l))hatch(x,deckAt(x),0,l,Math.min(B*.27,l*.95),i===3&&L>20?'ladder':'grate')}
  for(const x of masts)if(L>20&&wide(x)>1.4){const y=deckAt(x+.6);draw(oak,()=>{for(const z of [-1,1])kit.box(x+.65,y,z*.62,.14,.9,.14);kit.box(x+.65,y+.68,0,.12,.1,1.5)});draw(fresh,()=>{for(let i=-3;i<4;i++)kit.spar([x+.65,y+.52,i*.18],[x+.65,y+1,i*.18],.022,.026,4)});for(const z of [-.95,.95])coil(x+.4,y,z,.17)
    for(const side of [1,-1]){const e=edgeOf(hull,x-L*.03,side,-.18);draw(oak,()=>kit.box(e[0],e[1]-.35,e[2],L*.05,.07,.13));draw(fresh,()=>{for(let i=-2;i<3;i++)kit.spar([e[0]+i*L*.0095,e[1]-.55,e[2]],[e[0]+i*L*.0095,e[1]-.12,e[2]],.02,.025,4)})}}
  const w=.3*L;if(free(w,.02))ancient?0:L>30&&!old&&!polar?capstan(w,deckAt(w),0,{bars:false}):windlass(w,deckAt(w),Math.min(2.4,wide(w)*1.2))
  if(!ancient){const x=.385*L;if(L>22&&!castle)belfry(x,deckAt(x),0);const c=.235*L;if(L>22&&free(c,.022))chimney(c,deckAt(c),B*.1,1.4)}
  if(!old&&L>21){const x=-.37*L;wheel(x,deckAt(x),0,{r:L>36?.62:.5});binnacle(x+1.25,deckAt(x+1.25));if(form.house!==0){const q=-.3*L;if(free(q,.02)&&level(q,2)&&L<42)skylight(q,deckAt(q),0,1.7,1.2)}}
  // Boats amidships on their chocks, with the spare spars beside them
  if(!ancient&&build!=='round'){
    const b=.105*L,y=deckAt(b);draw(oak,()=>{for(const d of [-1,1])kit.box(b+d*L*.045,y,0,.16,.42,B*.44)});boat(b,y+.42,B*.1,L*.16,B*.165,{oars:4,seats:4});if(L>28&&!funnels.some(f=>Math.abs(f-b)<L*.1))boat(b,y+.42,-B*.12,L*.14,B*.145,{colour:'#8a5a30',oars:3,seats:4})
    wood(kit,pine,()=>{for(const z of [-.27,.27])kit.spar([b-L*.13,y+.2,z*B],[b+L*.12,y+.2,z*B],.09,.06,7)})
  }
  if(ancient){ // cabin with a tiled roof at the stern, jars on deck, the goose neck and the two steering oars
    const x=-.33*L,y=deckAt(x),l=L*.13,d=B*.4;draw('#a5602f',()=>kit.box(x,y,0,l,1.5,d));draw('#a5452a',()=>{for(const z of [1,-1]){kit.face([[x-l*.56,y+1.45,z*d*.6],[x+l*.56,y+1.45,z*d*.6],[x+l*.56,y+2.1,0],[x-l*.56,y+2.1,0]],null,[0,1,z]);for(let i=0;i<=9;i++)kit.spar([x+l*(i/9-.5)*1.1,y+1.5,z*d*.6],[x+l*(i/9-.5)*1.1,y+2.14,0],.055,.055,5)}});draw('#3a2414',()=>kit.box(x+l/2,y+.05,0,.05,1.25,.6))
    kit.using({kind:PAINT,colour:tint('#b3683c')},()=>{for(let i=0;i<15;i++){const a=(-.02+(i%5)*.036)*L+(i>9?.3:0),z=(Math.floor(i/5)-1)*B*.1+B*.2;if(!free(a,.02))continue;const h=deckAt(a);kit.bar([[a,h,z],[a,h+.3,z],[a,h+.6,z],[a,h+.75,z],[a,h+1,z]],k=>[.05,.2,.21,.09,.075][Math.round(k*4)],9)}})
    draw(gold,()=>kit.bar(range(11,i=>{const k=i/10;return [hull.X0+.15-L*.035*Math.sin(k*2.6),hull.h0-.3+L*.085*k,0]}).concat([[hull.X0+L*.022,hull.h0+L*.083,0],[hull.X0+L*.036,hull.h0+L*.07,0]]),k=>L*(.0095-.005*k),8))
  }
  if(form.sideRudder)for(const side of [1,-1])steeringOar(kit,hull,-.4*L,side)
  if(funnels.length)engineDeck(kit,hull,{funnels,free,level,id})
  if(/^(fram|endurance|nimrod|aurora|discovery|southerncross|gauss|kainan|belgica|pourquoipas|deutschland|scotia|francais|karluk|zarya|antarctic|tegetthoff)/.test(id)){ // dogs' kennels and sledges
    for(const side of [1,-1])for(let i=0;i<4;i++){const x=(.02+i*.035)*L,z=side*(wide(x)-.5);if(half(s(x),top(s(x)))<2)continue;draw('#a58a5a',()=>{kit.box(x,deckAt(x),z,.85,.7,.8);kit.box(x,deckAt(x)+.7,z,.95,.07,.95)});draw(dark,()=>kit.box(x,deckAt(x)+.05,z-side*.4,.4,.45,.03))}
    wood(kit,pine,()=>{const x=-.12*L,y=deckAt(x)+.95;for(let j=0;j<2;j++)for(const z of [-.25,.25]){kit.bar([[x-1.8,y+j*.2,B*.2+z],[x+1.6,y+j*.2,B*.2+z],[x+2,y+.18+j*.2,B*.2+z]],.03,4);for(let i=0;i<6;i++)if(z>0)kit.spar([x-1.6+i*.6,y+.06+j*.2,B*.2-.25],[x-1.6+i*.6,y+.06+j*.2,B*.2+.25],.025,.025,4)}for(const d of [-1.2,1.2])kit.box(x+d,deckAt(x),B*.2,.1,.95,.7)})
  }
  for(const [q,z] of [[-.2,.33],[-.17,.33],[.21,-.32],[.24,-.32]]){const x=q*L;if(free(x,.015)&&!ancient&&half(s(x),deckAt(x))>1.6)barrel(x,deckAt(x),z*B)}
  if(L>20)for(const side of [1,-1])chest(-.44*L,deckAt(-.44*L),side*half(.06,hull.h0*.9)*.45,.9,.5,.42)
  // Guns on the open deck where the ship has ports
  if(spec.ports&&L>21)for(const q of [-.18,-.05,.2,.32])for(const side of [1,-1]){const x=q*L,y=deckAt(x)+.36;if(wide(x)<1.7)continue;const p=place(s(x),y,side,.02);draw(dark,()=>kit.face([[-.3,-.26],[.3,-.26],[.3,.26],[-.3,.26]].map(([a,b])=>place(s(x+a),y+b,side,.05)),null,[0,0,side]));cannon([p[0],p[1],p[2]-side*.1],[0,0,side],{long:Math.min(1.7,B*.2),cal:.075})}
  anchors(kit,hull,{small:L<20})
  if(!old&&L>21){const z=.32;man(-.385,z,{hold:true,dir:1});man(-.33,-.9,{hat:polar?'cap':'tricorne',coat:'#23304f',arm:true,dir:1})}else man(-.4,.2,{dir:1,arm:true})
  for(const [q,z] of [[-.27,.3],[-.21,-.28],[-.13,.22],[-.03,-.33],[.05,.36],[.14,-.3],[.2,.12],[.27,.24],[.33,-.22],[.37,.1],[.4,-.08],[-.45,-.15]].slice(0,L>24?12:8))man(q,z*B)
}
/** Funnel ships: cowls, engine skylight, deckhouse, and boats in davits. */
function engineDeck(kit,hull,{funnels,free,level,id}){
  const {L,B,deckAt,s,top,half}=hull,{skylight,boat,paint:draw}=partsOf(kit),f=funnels[0]
  for(const z of [1,-1])for(const d of [-1,1]){const x=f+d*L*.035,y=deckAt(x),r=.2;draw('#e6dcc2',()=>{kit.tube(x,z*B*.2,r,r,y,y+1.5,{n:12,lid:false});kit.bar([[x,y+1.45,z*B*.2],[x+.04,y+1.72,z*B*.2],[x+.3,y+1.85,z*B*.2]],k=>r*(1+.55*k),10)});draw('#9a3524',()=>kit.spar([x+.31,y+1.85,z*B*.2],[x+.33,y+1.85,z*B*.2],r*1.4,undefined,12))}
  const x=f-L*.075;if(free(x,.02)&&level(x,2.4))skylight(x,deckAt(x),0,2.2,1.5)
  const h=f+L*.085;if(L>30&&free(h,.035)&&level(h,L*.06)){const y=deckAt(h);kit.using({kind:WINDOWS,colour:tint('#c9a36a')},()=>kit.box(h,y,0,L*.055,2,B*.36));draw('#efe6d0',()=>kit.box(h,y+2,0,L*.062,.1,B*.42))}
  if(L>29)for(const side of [1,-1])for(const q of [-.29,-.05]){const x=q*L,p=edgeOf(hull,x,side),l=L*.13,z=p[2]+side*.35;boat(x,p[1]+.75,z,l,l*.24,{colour:'#efe8d6',seats:5,oars:3});draw(iron,()=>{for(const d of [-.36,.36]){const e=edgeOf(hull,x+d*l,side);kit.bar([[e[0],e[1]-.5,e[2]-side*.05],[e[0],e[1]+1.5,e[2]-side*.05],[e[0],e[1]+1.95,z-side*.25],[e[0],e[1]+1.95,z]],.05,6);kit.line([e[0],e[1]+1.95,z],[e[0],p[1]+1.1,z],rope)}})}
}
/** Cabin, cockpit and rail of a small vessel. */
function yacht(kit,hull,{masts,id,form}){
  const {L,B,deckAt}=hull,{paint:draw,hatch,coil,anchor}=partsOf(kit),x=masts.length>1?0:-L*.12,y=deckAt(x),modern=/gypsymoth|suhaili|mazurek/.test(id)
  if(L<8)return
  draw(modern?'#eeeadd':'#e8dfca',()=>kit.box(x,y,0,L*.24,.42,B*.42,{cut:.15,lidColour:tint('#cbb58c')}));draw(brass,()=>{for(const s of [1,-1])for(const q of [-.08,-.03,.03,.08]){const z=s*(B*.21+.01);kit.spar([x+q*L,y+.22,z],[x+q*L,y+.22,z+s*.02],.1,.1,12);draw([.02,.03,.04],()=>kit.spar([x+q*L,y+.22,z],[x+q*L,y+.22,z+s*.026],.075,.075,12))}});draw(oak,()=>{kit.box(x+L*.05,y+.42,0,.6,.1,.6);for(const s of [1,-1])kit.bar([[x-L*.1,y+.5,s*B*.15],[x+L*.1,y+.5,s*B*.15]],.018,5)})
  draw('#5b3a22',()=>{const c=-L*.33;for(const s of [1,-1])kit.box(c,deckAt(c),s*B*.2,L*.15,.24,.06);for(const s of [1,-1])kit.box(c+s*L*.075,deckAt(c),0,.06,.24,B*.4);kit.spar([-L*.45,deckAt(c)+.35,0],[-L*.34,deckAt(c)+.5,.12],.03,.022,6)});draw(dark,()=>{const c=-L*.33,q=deckAt(c)+.012;kit.face([[c-L*.072,q,-B*.19],[c+L*.072,q,-B*.19],[c+L*.072,q,B*.19],[c-L*.072,q,B*.19]],null,[0,1,0])})
  if(L>12)hatch(L*.22,deckAt(L*.22),0,.8,.8);coil(L*.33,deckAt(L*.33),.2,.16)
  draw(iron,()=>{for(const q of [.4,-.42])for(const s of [1,-1]){const p=edgeOf(hull,q*L,s,-.18);kit.spar([p[0]-.12,p[1]+.03,p[2]],[p[0]+.12,p[1]+.03,p[2]],.02,.02,5)}})
  if(modern){const post=range(9,i=>mix(-.44,.42,i/8)*L);for(const s of [1,-1]){draw([.5,.5,.5],()=>{for(const q of post){const p=edgeOf(hull,q,s,-.06);kit.spar(p,[p[0],p[1]+.6,p[2]],.013,.013,5)}});for(let i=0;i<8;i++)for(const h of [.3,.6]){const a=edgeOf(hull,post[i],s,-.06),b=edgeOf(hull,post[i+1],s,-.06);kit.line([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],[.4,.4,.4])}draw([.5,.5,.5],()=>{const p=edgeOf(hull,-.25*L,s,-.12);kit.tube(p[0],p[2],.07,.08,p[1],p[1]+.16,{n:12,taper:.8})})}}
  else anchor([L*.4,deckAt(L*.4)+.12,-.12],[L*.31,deckAt(L*.31)+.1,-.16],{side:1,flat:[0,0,1]})
}
/** A steering oar at the side of the stern. */
export const steeringOar=named('rudder',(...a)=>drawSteeringOar(...a))
function drawSteeringOar(kit,hull,x,side,{long=1,colour='#8a5c30'}={}){
  const p=edgeOf(hull,x,side,.12),d=hull.L*.012,a=[p[0]+.15,p[1]+hull.L*.028+.3,p[2]-side*.1],b=[p[0]-hull.L*.045*long,-.35,p[2]+side*.25],r=.045+hull.L*.0011,m=between(a,b,.52)
  wood(kit,colour,()=>{kit.spar(a,m,r,r*1.1,8);kit.spar(m,b,r*1.1,r*.8,8);const w=hull.L*.011+.1;for(const e of [1,-1])kit.face([m,[mix(m[0],b[0],.35)-w,mix(m[1],b[1],.35),mix(m[2],b[2],.35)],[b[0]-w,b[1],b[2]],[b[0]+w*.8,b[1],b[2]],[mix(m[0],b[0],.35)+w*.8,mix(m[1],b[1],.35),mix(m[2],b[2],.35)]].map(q=>[q[0],q[1],q[2]+e*.03]),null,[0,0,e]);kit.spar(a,[a[0]+.1,a[1]+.05,a[2]-side*.85],r*.55,r*.45,6)})
  paint(kit,rope,()=>{for(const h of [0,.12])kit.spar([p[0]-h*.1,p[1]-.02-h,p[2]-.1*side],[p[0]-h*.1,p[1]-.02-h,p[2]+.16*side],r*1.5,undefined,8)})
}
/** Oars in a row with their men. men(i,side) gives the look of a rower, or nothing. */
export const oars=named('oar',(...a)=>drawOars(...a))
function drawOars(kit,hull,from,to,n,{long,y,colour='#c9a067',up=0,men,seat=y-.35}){
  for(const side of [1,-1])for(let i=0;i<n;i++){
    const x=mix(from,to,i/(n-1)),w=hull.half(hull.s(x),y),a=[x+.1,y+.12,side*w*.5],b=[x-long*.2,-.05+up,side*(w+long*.72)],c=[b[0]-long*.05,b[1]-.16,b[2]+side*long*.17],r=Math.min(.045,.02+long*.006),q=between(a,b,.9)
    wood(kit,colour,()=>{kit.spar(a,q,r,r*.8,5);for(const e of [.022,-.022])kit.face([q,[mix(q[0],c[0],.35)-.09,mix(q[1],c[1],.35),mix(q[2],c[2],.35)],[c[0]-.1,c[1],c[2]],[c[0]+.1,c[1],c[2]],[mix(q[0],c[0],.35)+.09,mix(q[1],c[1],.35),mix(q[2],c[2],.35)]].map(p=>[p[0],p[1]+e,p[2]]),null,[0,Math.sign(e),0])})
    const look=men?.(i,side);if(look)person(kit,x+.52,seat,side*w*.5,look.coat,{sit:true,hold:true,dir:-1,...look})
  }
}
