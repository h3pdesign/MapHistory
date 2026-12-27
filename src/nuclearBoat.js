// Draws the nuclear submarines of src/navies/nuclear.js and nuclearSoviet.js. They stand on blocks as in a dry dock, so that propeller, planes, torpedo tubes and
// sonar are seen. Metres; +x points to the bow, starboard is +z. p counts from the stern (0) to the bow (1), y from the axis of the hull, angles in degrees from the top.
// Each class is a list of measures, see boat() in src/navies/nuclearKit.js.
import {craft} from './steelShip.js'
import {craftFittings,smoothed,blackTone,darkTone} from './craftFittings.js'
import {numbered} from './shipOutfit.js'
import {start} from './partMarks.js'

const mix=(a,b,k)=>a+(b-a)*k,range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TURN=2*Math.PI,rad=Math.PI/180,sides=[1,-1]
const bronze=[.36,.235,.085],white=[.6,.6,.56],oak=[.16,.1,.055],glass=[.03,.05,.06],hollow=[.006,.006,.007]
/** Column i of a list sorted by its first column, as a curve that never swings beyond its points. */
function curve(list,p,i=1){
  const n=list.length-1;if(p<=list[0][0])return list[0][i];if(p>=list[n][0])return list[n][i]
  let k=1;while(list[k][0]<p)k++
  const slope=j=>(list[j][i]-list[j-1][i])/(list[j][0]-list[j-1][0]),lean=j=>{if(j<=0||j>=n)return slope(clamp(j,1,n));const a=slope(j),b=slope(j+1);return a*b<=0?0:2*a*b/(a+b)}
  const [a]=list[k-1],[b]=list[k],h=b-a,t=(p-a)/h,m=lean(k-1)*h,q=lean(k)*h,u=t*t,v=u*t
  return (2*v-3*u+1)*list[k-1][i]+(v-2*u+t)*m+(3*u-2*v)*list[k][i]+(v-u)*q
}
const noise=(x,s)=>{const f=k=>{const v=Math.sin(k*127.1+s*311.7)*43758.5;return v-Math.floor(v)},i=Math.floor(x),q=x-i;return mix(f(i),f(i+1),q*q*(3-2*q))}

craft.atom=(kit,c,detail)=>{
  const {using,box,face,spar,line}=kit,fit=craftFittings(kit),{turned,ball,hoop,sheet}=fit,{L,B,paint,below,lift}=c,R=(c.D||B)/2,axis=lift+R,X=p=>(p-.5)*L,P=x=>x/L+.5,fine=detail>2,mid=detail>=1
  const inPaint=(colour,draw,kind=0)=>using({kind,colour},draw),shade=(k,colour=paint)=>colour.map(v=>v*k),seam=shade(c.tiles?.62:.5),gap=shade(.3),water=lift+c.deep,e=2/(c.form||2),[fore,full=2]=c.nose,[aft,lean=2,end=.12]=c.tail
  // The hull: a body turned round its axis, or the stations of a bow or stern of its own
  const own=(p,i)=>c.bow&&p>c.bow[0][0]?curve(c.bow,p,i):c.stern&&p<c.stern.at(-1)[0]?curve(c.stern,p,i):null
  const round=p=>{const q=clamp(1-(1-p)/fore),r=clamp(1-p/aft);return Math.max(p<.5?end:0,(1-q**full)**(1/full)*(1-r**lean))}
  const wide=p=>own(p,1)??Math.max(.02,B/2*round(p)),high=p=>own(p,2)??Math.max(.02,R*round(p)),low=p=>own(p,3)??high(p)
  /** A point of the skin: place, angle from the top, side, metres above the skin. */
  function skin(p,a,s=1,off=0){
    const w=a*rad,u=Math.cos(w),v=Math.sin(w)
    return [X(p),axis+(u>=0?high(p):low(p))*Math.sign(u)*Math.abs(u)**e+u*off,s*(wide(p)*Math.max(0,v)**e+v*off)]
  }
  const hullTop=(p,z)=>axis+high(p)*(1-Math.min(1,Math.abs(z)/wide(p))**(2/e))**(e/2)
  // The casing over the pressure hull: [place, half breadth of its flat top, height over the axis]
  const cased=p=>c.casing&&p>=c.casing[0][0]&&p<=c.casing.at(-1)[0],flat=p=>curve(c.casing,p),rise=p=>{const h=axis+curve(c.casing,p,2),k=clamp(Math.min(p-c.casing[0][0],c.casing.at(-1)[0]-p)/.028);return mix(Math.min(h,hullTop(p,0)-.05),h,k*k*(3-2*k))},flare=c.flare??.55
  /** The upper side of the boat at a place, dz off the middle. */
  function above(p,z=0){
    const h=hullTop(p,z);if(!cased(p))return h
    const w=flat(p),d=Math.abs(z)-w;return Math.max(h,d<=0?rise(p):rise(p)-(d<.35?.35-Math.sqrt(Math.max(0,.1225-d*d)):.35+(d-.35)/flare))
  }
  const worn=(o,colour=paint)=>{const streak=o[1]>water?Math.max(0,noise(o[0]*1.9+(o[2]<0?90:0),3)-.6)*.5:0,q=(.9+.12*noise(o[0]*.23,o[2]<0?5:9)+.07*noise(o[0]*1.7,2)+.05*noise(o[1]*2.6+o[0]*.1,6))*(1+(c.tiles?.16*(noise(Math.floor(o[0]/2.2)*7.7+Math.floor(o[1]/1.1)*3.3,8)-.5):0));return colour.map((v,i)=>mix(v*q,[.12,.075,.05][i],streak*.3))}
  const n=[36,70,110,230][Math.ceil(detail)]

  // The rooms can be tapped, so the skin is drawn room by room: [from, to, name of the part]
  const [r0,r1]=c.reactor,rooms=[[0,r0-(c.engines||.2),'hull'],[r0-(c.engines||.2),r0,'engineroom'],[r0,r1,'reactor'],[r1,c.sonar,'hull'],[c.sonar,1,'sonar']]
  for(const [from,to,name] of rooms){start(name);skinOf(from,to)}
  start('hull')
  if(c.casing)casing()
  if(mid)vents()
  if(fine)seams()
  start('tower')
  for(const s of [c.sail,...c.sails||[]])sail(s)
  tail()
  start('planes')
  for(const f of c.planes||[])for(const s of sides)foil({...f,x:X(f.p),y:axis+f.y,way:[0,s],r0:f.from??Math.max(0,skin(f.p,90-Math.asin(clamp(f.y/high(f.p),-1,1))/rad)[2]-.4)})
  for(const f of c.sailPlanes||[])for(const s of sides)foil({x:X(c.sail.p)-f.back,y:sailFoot()+f.up,z:0,way:[0,s],r0:.3,...f})
  start('propeller')
  for(const s of c.screws||[])for(const side of s.z?sides:[1])screw(s,side)
  if(c.jet)jet(c.jet)
  if(mid)gear()
  start('mast')
  const [fx,fy]=c.points.ensign;if(c.banner)fit.banner(c.banner,[fx,fy+c.points.flag/2,0],c.points.flag)
  inPaint([.2,.21,.22],()=>spar([fx,c.points.foot,0],[fx,fy+c.points.flag/2+.15,0],.045,.03,6))
  start(null)
  blocks()

  function skinOf(from,to){
    // Closer together towards the ends, where the skin bends most
    const at=u=>u<.5?2*u*u*.75+u*.25:1-(2*(1-u)*(1-u)*.75+(1-u)*.25),cut=p=>{const t=skin(p,0)[1],l=skin(p,180)[1];if(water>=t)return .01;if(water<=l)return 179.9;const h=(water-axis)/(water>axis?high(p):low(p));return Math.acos(clamp(Math.sign(h)*Math.abs(h)**(1/e),-1,1))/rad}
    let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;at(m)<from?a=m:b=m}const u0=from?a:0;a=0;b=1;for(let i=0;i<40;i++){const m=(a+b)/2;at(m)<to?a=m:b=m}const u1=to===1?1:a
    const m=Math.max(3,Math.round(n*(u1-u0))),p=u=>clamp(at(mix(u0,u1,u)),0,1)
    for(const s of sides){
      inPaint(paint,()=>sheet(m,fine?13:7,(u,v)=>skin(p(u),cut(p(u))*v,s),fine&&(o=>worn(o))))
      inPaint(below,()=>sheet(m,fine?14:7,(u,v)=>skin(p(u),mix(cut(p(u)),180,v),s),fine&&(o=>worn(o,below))))
    }
    if(!from)turned(skin(0,90).map((v,i)=>i===2?0:v),[X(0)-.06,axis,0],[[0,wide(0)],[1,.01]],14)
  }
  function casing(){
    const [[from]]=c.casing,to=c.casing.at(-1)[0],m=Math.round(n*(to-from)*.9),r=.35
    const side=p=>{const w=flat(p),h=rise(p),room=wide(p);let z=w+r,y=h-r;for(let i=0;i<40&&z<room&&y>hullTop(p,z);i++){z+=.12;y-=.12/flare}return [z,Math.min(y,hullTop(p,Math.min(z,room*.999)))-.06]}
    const at=(p,v,s)=>{const w=Math.max(.02,flat(p)),h=rise(p);if(v<.3)return [X(p),h,s*w*v/.3];if(v<.6){const a=(v-.3)/.3*Math.PI/3.2;return [X(p),h-r*(1-Math.cos(a)),s*(w+r*Math.sin(a))]}const a=Math.PI/3.2,[z,y]=side(p),k=(v-.6)/.4;return [X(p),mix(h-r*(1-Math.cos(a)),y,k),s*mix(w+r*Math.sin(a),z,k)]}
    for(const s of sides)inPaint(shade(.97),()=>sheet(m,fine?20:10,(u,v)=>at(mix(from,to,u),v,s),fine&&(o=>worn(o,shade(.97)))))
    // Slots through which the space under the casing fills and empties: [from, to, step, length, height, metres below the edge]
    if(mid)for(const [a,b,step,l,h,down] of c.slots||[])for(const s of sides)for(let x=X(a);x<X(b)-l;x+=step){
      const p=P(x+l/2),[z,y]=side(p),w=flat(p)+r*.6,t=rise(p)-r*.3,k=down/Math.max(.1,t-y);if(k>.85||t-y<.5)continue
      const on=(q,d)=>{const j=(down+d)/(t-y);return [q,mix(t,y,j),s*(mix(w,z,j)+.05)]}
      inPaint(hollow,()=>face([on(x,0),on(x+l,0),on(x+l,h),on(x,h)],null,[0,0,s]))
    }
  }
  /** Openings in the outer hull that flood the space between the hulls: [from, to, step, angle, length, height]. */
  function vents(){for(const [a,b,step,w,l,h] of c.vents||[])for(const s of sides)for(let x=X(a);x<X(b)-l;x+=step){const d=h/R/rad/2,q=(u,v)=>skin(P(x+u*l),w+v*d,s,.025);if(cased(P(x))&&q(0,0)[1]<above(P(x),q(0,0)[2])-.05)continue;inPaint(hollow,()=>face([q(0,-1),q(1,-1),q(1,1),q(0,1)],null,[0,0,s]))}}
  function seams(){
    const ring=(p,a0,a1,colour)=>{for(const s of sides){let was;for(let i=0;i<=14;i++){const a=mix(a0,a1,i/14),o=skin(p,a,s,.018);if(cased(p)&&o[1]<above(p,o[2])-.05){was=null;continue}was&&line(was,o,colour);was=o}}}
    const step=c.tiles?2.2:4.6;for(let x=X(.03);x<X(.985);x+=step){ring(P(x),4,96,seam);if(c.tiles&&Math.round((x-X(.03))/step)%2)ring(P(x),96,170,shade(.6,below))}
    // Rows of tiles along the boat
    if(c.tiles)for(const a of [24,45,66,87])for(const s of sides){let was;for(let i=0;i<=70;i++){const p=mix(.06,.95,i/70),o=skin(p,a,s,.018);if(cased(p)&&o[1]<above(p,o[2])-.05){was=null;continue}was&&line(was,o,seam);was=o}}
    // Marks of the draught at bow and stern
    for(const p of [clamp(1-fore*.42,.8,.95),aft*.72])for(const s of sides)for(let y=lift+.8;y<water+1.2;y+=.5){
      const h=(y-axis)/(y>axis?high(p):low(p));if(Math.abs(h)>.9)continue
      const a=Math.acos(Math.sign(h)*Math.abs(h)**(1/e))/rad,q=.26/L,[u,v]=[skin(p-q,a,s,.03),skin(p+q*(Math.round(y*2)%2?1:.1),a,s,.03)];line(u,v,white)}
  }
  /** A patch on a surface: place gives a point for u, v and metres above it; corners is 2 for an ellipse, more for a rectangle with round corners. */
  function patch(place,colour,{corners=5,off=.03,edge=gap,rim=.05,plain}={}){
    const m=fine?28:14,at=(k,i,h,grow=1)=>{const a=i/m*TURN,q=Math.cos(a),w=Math.sin(a),l=(Math.abs(q)**corners+Math.abs(w)**corners)**(-1/corners);return place(q*l*k*grow,w*l*k*grow,h)}
    const disc=(h,grow,tone)=>inPaint(tone,()=>sheet(m,plain?1:3,(u,v)=>at(Math.max(.001,v),u*m,h,grow)))
    if(rim&&fine){disc(off*.5,1+rim,edge)}
    disc(off,1,colour)
    if(fine)for(let i=0;i<m;i++)line(at(1,i,off+.01),at(1,i+1,off+.01),edge)
  }
  /** The same on the hull: place of the middle, angle, side, half length and half height in metres. */
  function onHull(p,a,s,l,h,colour,more){patch((u,v,o)=>skin(p+u*l/L,a+v*h/Math.max(.5,Math.hypot(wide(p),high(p))*.707)/rad,s,o),colour,more)}
  function onTop(p,z,l,w,colour,more){patch((u,v,o)=>{const x=X(p)+u*l;return [x,above(P(x),z+v*w)+o,z+v*w]},colour,more)}

  /**
   * A fin or plane with the section of a wing, thicker ahead: r0 to span outward from [x, y, z] along way [up, out]; root and tip are its chords, sweep how far the front edge lies back at the tip,
   * hinge the share of the chord where the moving part begins (0: all of it moves).
   */
  function foil({x,y,z=0,way,r0=0,span,root,tip=root*.7,sweep=root-tip,t=.1,hinge=.62,colour,ends}){
    const wing=q=>5*(.2969*Math.sqrt(q)-.126*q-.3516*q*q+.2843*q**3-.1036*q**4)*1.03,[up,out]=way,m=fine?14:7
    const at=(q,r,side)=>{const k=(r-r0)/(span-r0),chord=mix(root,tip,k),h=wing(q)*t*chord*side*(k>.97?Math.sqrt(Math.max(0,1-((k-.97)/.03)**2)):1);return [x+root/2-sweep*k-q*chord,y+up*r+out*h,z+out*r-up*h]}
    const tone=o=>{const r=(o[1]-y)*up+(o[2]-z)*out;return worn(o,colour||(o[1]>water?paint:below)).map(v=>v*(r<r0+.02?.8:1))}
    inPaint(colour||paint,()=>{for(const s of sides)sheet(m,fine?9:3,(u,v)=>at(u*u*(1.6-.6*u),mix(r0,span,v<.7?v/.7*.9:.9+(v-.7)/.3*.1),s),tone)})
    if(fine&&hinge)for(const s of sides){const o=[r0+(span-r0)*.06,span*.995].map(r=>at(hinge,r,s*1.12));line(...o,gap);const w=[mix(r0,span,.08)].map(r=>[at(hinge,r,s*1.12),at(1,r,s)]);line(...w[0],gap)}
    // Plates at the ends, which steady the flow
    if(ends)foil({x:x-sweep*.6,y:y+up*span,z:z+out*span,way:[out||0,up||0],r0:-ends,span:ends,root:tip*1.1,tip:tip*.8,sweep:0,t:.05,hinge:0,colour})
  }
  function tail(){
    const f=c.fins,at={x:X(f.p),y:axis}
    start('rudder')
    if(f.up)foil({...at,way:[1,0],r0:high(f.p)*.6,...f.up})
    if(f.down)foil({...at,way:[-1,0],r0:low(f.p)*.6,...f.down})
    for(const [z,more] of f.twin||[])for(const s of sides)foil({...at,z:s*z,way:[more.under?-1:1,0],r0:.2,...more})
    if(f.x)for(const a of [45,135,225,315])foil({...at,way:[Math.cos(a*rad),Math.sin(a*rad)],r0:high(f.p)*.6,...f.x})
    start('planes')
    if(f.side)for(const s of sides)foil({...at,x:X(f.side.p??f.p),way:[0,s],r0:wide(f.side.p??f.p)*.6,...f.side})
    // The small fins between, which since the 1980s have carried the tubes of towed sonars and decoys
    if(f.low)for(const s of sides)foil({...at,x:X(f.low.p??f.p+.01),way:[-Math.sin(f.low.a*rad),s*Math.cos(f.low.a*rad)],r0:wide(f.p)*.6,hinge:0,...f.low})
    if(c.pod){start('towed');const [p,y,l,r]=c.pod,o=[X(p),axis+y,0];inPaint(paint,()=>turned([o[0]-l*.55,o[1],0],[o[0]+l*.45,o[1],0],[[0,r*.18],[.03,r*.3],[.2,r*.62],[.45,r*.95],[.62,r],[.8,r*.86],[.93,r*.5],[1,.02]],fine?26:12));if(fine){inPaint(hollow,()=>turned([o[0]-l*.55-.01,o[1],0],[o[0]-l*.55-.03,o[1],0],[[0,r*.16],[1,.005]],12));for(const k of [.2,.45,.8])hoop([o[0]+(k-.55)*l,o[1],0],[0,r*(k<.3?.63:k<.6?.96:.87),0],[0,0,r*(k<.3?.63:k<.6?.96:.87)],.02,24,4)}}
  }
  /** A propeller: place, height, off the middle, radius, number of blades and how far their tips are swept back, in degrees. */
  function screw({p=0,y=0,z=0,r,n:blades,skew=20,wide:chord=.36,shaft=0,turn=1,second,ring},side){
    const x=X(p),cy=axis+y,cz=side*z,hub=r*.17
    inPaint(below,()=>{
      if(shaft){turned([x+shaft,cy,cz*.86],[x+hub*.9,cy,cz],[[0,hub*.5],[.15,hub*1.35],[.75,hub*1.3],[1,hub*1.05]],fine?18:9);if(z)for(const d of [.4,-.5])spar([x+hub*3,cy,cz],[x+hub*3.4,cy+R*.5*d+.3,cz-side*z*.62],hub*.3,hub*.42,6)}
    })
    const wheel=(x,first)=>{
      inPaint(bronze,()=>{
        turned([x-hub*(second&&!first?1.2:2.6),cy,cz],[x+hub*1.1,cy,cz],[[0,second&&!first?hub*.8:.02],[.18,hub*.42],[.5,hub*.86],[.75,hub],[1,hub*1.02]],fine?20:10)
        for(let k=0;k<blades;k++){
          const a0=k/blades*TURN,sheetAt=(u,v)=>{const q=mix(.16,1,u),w=(chord+.22*Math.sin(Math.min(1,q*1.1)*Math.PI*.75))*Math.sqrt(Math.max(0,1-((q-.5)/.502)**4)),back=(skew*q**2.2-skew*.25*Math.sin(q*Math.PI))*rad,d=(v-.5)*w,pitch=Math.atan(1.05/(q*3.1)),a=a0+turn*side*(back+d*Math.cos(pitch)/Math.max(.3,q)),along=-d*Math.sin(pitch)-.12*q*q;return [x+along*r,cy+Math.cos(a)*q*r,cz+Math.sin(a)*q*r]}
          sheet(fine?12:5,fine?6:2,sheetAt,fine&&(o=>{const q=Math.hypot(o[1]-cy,o[2]-cz)/r;return bronze.map(v=>v*(.78+.3*q+.12*noise(q*14+k,4)))}))
        }
      })
      if(fine)for(let k=0;k<6;k++){const a=k/6*TURN;inPaint(darkTone,()=>ball([x+hub*.7,cy+Math.cos(a)*hub,cz+Math.sin(a)*hub],hub*.09,5))}
    }
    if(ring)inPaint(below,()=>{const l=r*.8;turned([x-l*.5,cy,cz],[x+l*.5,cy,cz],[[0,r*1.05],[.5,r*1.13],[.9,r*1.17],[1,r*1.12]],fine?40:16);turned([x-l*.5,cy,cz],[x+l*.5,cy,cz],[[0,r*1.04],[.6,r*1.03],[1,r*1.11]],fine?40:16);for(const a of [45,135,225,315])spar([x+l*.2,cy+Math.cos(a*rad)*r*1.08,cz+Math.sin(a*rad)*r*1.08],[x+l*1.6,cy+Math.cos(a*rad)*hub*1.2,cz+Math.sin(a*rad)*hub*1.2],.09,.12,6)})
    wheel(x,!second);if(second)wheel(x-r*second,true)
  }
  /** A pump jet: ring round the wheel that hides it. Place of the middle, radius ahead and behind, length, blades. */
  function jet({p=0,r,back=r*.8,l,n:blades=11}){
    const x=X(p),a=[x-l/2,axis,0],b=[x+l/2,axis,0],hub=r*.3
    inPaint(below,()=>{turned(a,b,[[0,back],[.25,mix(back,r,.5)],[.6,r*1.0],[.86,r*1.03],[.97,r],[1,r*.95]],fine?48:20);turned(a,b,[[0,back*.985],[.3,mix(back,r,.45)*.93],[.75,r*.9],[.95,r*.91],[1,r*.95]],fine?48:20)
      // Standing vanes that hold the ring
      for(let k=0;k<(fine?blades-2:6);k++){const w=k/(blades-2)*TURN;foil({x:x+l*.3,y:axis,way:[Math.cos(w),Math.sin(w)],r0:hub*.7,span:r*.95,root:l*.24,tip:l*.2,sweep:.1,t:.12,hinge:0,colour:below})}
      turned([x-l*.62,axis,0],[x+l*.5,axis,0],[[0,.02],[.1,hub*.4],[.35,hub*.85],[.6,hub],[1,hub*1.15]],fine?24:12)})
    if(fine)for(const [k,q] of [[0,back],[.6,r]])hoop([mix(a[0],b[0],k),axis,0],[0,q+.01,0],[0,0,q+.01],.025,48,4)
    inPaint(bronze,()=>{for(let k=0;k<blades;k++)sheet(fine?7:3,fine?4:1,(u,v)=>{const q=mix(hub*.9,mix(back,r,.5)*.9,u),w=k/blades*TURN+(v-.5)*.42+u*u*.35;return [x-l*.18-(v-.5)*l*.2,axis+Math.cos(w)*q,Math.sin(w)*q]})})
  }

  function sailFoot(){return axis+(c.sail.y??above(P(X(c.sail.p)-c.sail.l*.45))-axis)}
  /**
   * The sail: p where its front stands, l length, w half breadth, h height, line its outline [share behind the front, share of the half breadth], fore and back how far its edges lean in,
   * taper its breadth at the top, foot how far it spreads into the hull, step a lower part ahead or behind.
   */
  function sail({p,l,w,h,y,line:shape=wing,fore:f=.3,back:b=.3,taper=.85,foot=.12,ledge=.35,front,ahead,doors,shutters,numbers,bare,crown,colour=paint}){
    const x0=X(p),base=y===undefined?above(P(x0-l*.45)):axis+y,up=base+h,list=smoothed(shape,fine?5:2).map(([a,q])=>[a,Math.max(.004,q)]),loop=[...list,...list.toReversed().slice(1,-1).map(([a,q])=>[a,-q])],m=loop.length
    const at=(i,k,g=1,u=mix(base,up,k))=>{const [a,q]=loop[(i+m*2)%m],k1=clamp(k),long=l-(f+b)*k1,s=.45+(a-.45)*mix(1,g,Math.min(1,w*2.2/l));return [x0-f*k1-s*long,u,q*w*mix(1,taper,k1)*g]}
    const rows=[[0,1+foot,true],[.05,1+foot*.45],[.12,1+foot*.1],[.25,1],[.5,1],[.75,1],[1-ledge/h,1],...range(fine?5:2,i=>{const a=(i+1)/(fine?5:2)*Math.PI/2;return [1-ledge/h*(1-Math.sin(a)),1-ledge/w*(1-Math.cos(a))*(crown||.9)]})]
    const on=(u,v)=>{const i=u*m,a=Math.floor(i),t=v*(rows.length-1),j=Math.min(rows.length-2,Math.floor(t)),k=mix(rows[j][0],rows[j+1][0],t-j),g=mix(rows[j][1],rows[j+1][1],t-j),q=at(a,k,g),r=at(a+1,k,g),o=q.map((d,z)=>mix(d,r[z],i-a));if(!j)o[1]=mix(Math.min(o[1],above(clamp(P(o[0])),o[2])-.12),o[1],t);return o}
    inPaint(colour,()=>sheet(m,fine?rows.length*2-2:rows.length-1,on,fine&&(o=>worn(o,colour))))
    const last=rows.at(-1),lid=(i,g=1)=>at(i,1,last[1]*g)
    inPaint(shade(.94,colour),()=>{for(let i=0;i<m/2;i++)face([lid(i),lid(i+1),lid(m-1-i),lid(m-i)],null,[0,1,0])})
    if(bare)return
    const wall=(a,k,s,off=0)=>{const q=curve(list,a)*w*mix(1,taper,k),long=l-(f+b)*k;return [x0-f*k-a*long,mix(base,up,k),s*(q+off)]}
    if(mid){
      // The bridge: a well in the roof with a wind shield, two men stand in it
      const a=x0-f-(front??.12)*l,r=Math.min(.7,w*taper*.55);inPaint(hollow,()=>face(range(18,i=>[a+r*1.3*Math.cos(i/18*TURN),up+.012,r*Math.sin(i/18*TURN)]),null,[0,1,0]));inPaint(shade(1.6),()=>hoop([a,up+.02,0],[r*1.3,0,0],[0,0,r],.03,22,5))
      using({kind:4,colour:[.2,.23,.24]},()=>{for(let i=-4;i<4;i++){const q=(j,d)=>[a+r*1.38*Math.cos(j*.27),up+d,r*1.06*Math.sin(j*.27)];face([q(i,.02),q(i+1,.02),q(i+1,.4),q(i,.4)],null,[1,0,0])}})
      if(fine){fit.man([a-.15,up-.72,r*.35],.1,{pose:'glasses',cap:[.5,.49,.45]});fit.man([a-.75,up-.75,-r*.3],-.5,{pose:'stand'})}
      // Windows of the closed bridge: [share behind the front, metres, metres below the top]
      if(shutters){const [q,n1,down]=shutters;using({kind:4,colour:glass},()=>{for(const s of sides)for(let i=0;i<n1;i++){const g=q+i*.72/l,k=1-down/h,o=(u,v)=>wall(u,k+v/h,s,.03);face([o(g,0),o(g+.5/l,0),o(g+.5/l,.42),o(g,.42)],null,[.3,0,s])}})}
    }
    if(!fine)return
    // Seams, doors with their hinges, rungs, side lights
    for(const s of sides){
      for(let a=.14;a<.93;a+=Math.max(.1,1.5/l)){let was;for(let k=0;k<=6;k++){const o=wall(a,k/6*(1-ledge/h),s,.015);was&&line(was,o,seam);was=o}}
      for(const k of [.33,.66]){let was;for(let i=0;i<=16;i++){const o=wall(mix(.06,.95,i/16),k,s,.015);was&&line(was,o,seam);was=o}}
      for(const a of doors||[.62])patch((u,v,o)=>wall(a+u*.36/l,(1.15+v*.85)/h,s,o),shade(1.1,colour),{corners:6})
      const a=.74;inPaint(shade(2.2),()=>{for(let y1=.5;y1<h-.3;y1+=.34){const o=wall(a,y1/h,s,.09),r=wall(a+.36/l,y1/h,s,.09);spar(o,r,.016,.016,4);for(const q of [o,r])spar(q,[q[0],q[1],q[2]-s*.1],.012,.012,3)}})
      const g=wall(.2,.78,s,.03);inPaint(blackTone,()=>box(g[0],g[1]-.14,g[2],.36,.28,.08,.03));using({kind:5,colour:s>0?[.02,.24,.08]:[.5,.02,.015]},()=>ball([g[0],g[1],g[2]+s*.06],.07,8))
    }
    if(numbers)numbered({using,face},(q,v,s)=>{const x=-(q-.5)*L;return wall(clamp((x0-x)/l),clamp((v-base)/h),s)},L,numbers[0],1-P(x0-l*(numbers[3]||.5)),base+h*(numbers[2]||.45),numbers[1])
  }

  function gear(){
    const s0=c.sail,front=X(s0.p),top=sailFoot()+s0.h
    // Masts: [metres behind the front of the sail, off the middle, height over the sail, kind]
    for(const [back,z,h,kind] of c.masts||[]){
      const x=front-back,on=y=>[x,top+y,z],r=kind==='snort'?.3:kind==='esm'?.12:.13
      start(kind==='radar'?'radar':kind==='snort'?'snorkel':kind==='whip'||kind==='esm'?'aerial':'periscope')
      if(fine)inPaint(hollow,()=>face(range(14,i=>[x+r*1.9*Math.cos(i/14*TURN),top+.014,z+r*1.5*Math.sin(i/14*TURN)]),null,[0,1,0]))
      inPaint(shade(2.1),()=>{
        if(kind==='snort'){turned(on(-.4),on(h-.9),[[0,r],[1,r*.9]],14);turned(on(h-1),on(h),[[0,r*.95],[.14,r*1.6],[.72,r*1.65],[1,r*.8]],18);turned(on(h-.01),on(h+.02),[[0,r*.8],[1,.005]],16)}
        else if(kind==='radar'){turned(on(-.4),on(h-.5),[[0,r*1.2],[1,r*.8]],10);box(x,top+h-.5,z,.18,.32,1.6,.06);spar(on(h-.2),on(h),r*.6,.02,5)}
        else if(kind==='whip')spar(on(-.2),on(h),.05,.012,6)
        else if(kind==='esm'){turned(on(-.4),on(h-.7),[[0,r*1.2],[1,r]],12);turned(on(h-.75),on(h),[[0,r],[.1,r*2.1],[.6,r*2.2],[.85,r*1.5],[1,.02]],16)}
        else turned(on(-.4),on(h),[[0,r*1.7],[.4,r*1.6],[.41,r],[.8,r*.92],[.81,r*.72],[.94,r*.66],[.95,r*.85],[1,r*.4]],14)
      })
      if(kind==='peri'&&fine)using({kind:4,colour:[.1,.18,.22]},()=>box(x+r*.55,top+h-.34,z,.03,.18,r*.8))
    }
    start('tubes')
    // Torpedo tubes behind their shutters: [place, angle, half length, half height]
    for(const [p,a,l=1.3,h=.36] of c.tubes||[])for(const s of a>=180?[1]:sides)onHull(p,a%180,s,l,h,shade(.62,skin(p,a%180)[1]>water?paint:below),{corners:3.4,rim:.12})
    if(c.sternTubes)for(const [p,a,h=.3] of c.sternTubes)for(const s of sides)onHull(p,a,s,.8,h,shade(.62,below),{corners:3})
    start('missiles')
    if(c.silos)for(const row of [c.silos].flat())silos(row)
    // Doors over missiles in the flanks: from, to, number, angle, half length, half height
    if(c.flanks){const {a,b,n:m,at,l,h}=c.flanks;for(const s of sides)for(let i=0;i<m;i++){const p=mix(a,b,m>1?i/(m-1):0);onHull(p,at,s,l,h,shade(1.18),{corners:7,rim:.05});if(fine)inPaint(shade(1.9),()=>{for(const u of [.55,-.55]){const o=skin(p+u*l/L,at-h/R/rad*1.04,s,.05);box(o[0],o[1]-.04,o[2],.5,.1,.2,.03)}})}}
    for(const t of c.containers||[])container(t)
    if(c.hump)hump(c.hump)
    start('sonar')
    // The windows of the sonar round the bow and long arrays on the flanks: [place, angle, half length, half height]
    for(const [p,a,l,h] of c.arrays||[])for(const s of sides)onHull(p,a,s,l,h,shade(.7,skin(p,a)[1]>water?paint:below).map(v=>v+.012),{corners:9,rim:.04})
    if(fine){for(const s of sides)for(const o of [0,.0016]){let was;for(let i=0;i<=20;i++){const q=skin(c.sonar+o,i*9,s,.02);if(cased(c.sonar)&&q[1]<above(c.sonar,q[2])-.05){was=null;continue}was&&line(was,q,gap);was=q}}}
    for(const [p,h=1.5,l=2.6] of c.puffs||[])foil({x:X(p),y:above(p)-.15,way:[1,0],r0:0,span:h,root:l,tip:l*.55,sweep:l*.4,t:.16,hinge:0,colour:shade(1.15)})
    if(c.chin){const [p,l,r]=c.chin,o=skin(p,180);inPaint(below,()=>turned([o[0]-l/2,o[1]+r*.35,0],[o[0]+l/2,o[1]+r*.35,0],[[0,.02],[.12,r*.55],[.4,r],[.75,r*.92],[.93,r*.5],[1,.02]],fine?26:12))}
    start('towed')
    // The long tube in which the cable of a towed sonar lies: from, to, angle, side
    if(c.towed){const [a,b,w,s]=c.towed,q=range(fine?40:12,i=>skin(mix(a,b,i/(fine?39:11)),w,s,.06));inPaint(paint,()=>{for(let i=1;i<q.length;i++)spar(q[i-1],q[i],.17,.17,8);ball(q.at(-1),.17,8)})}
    start('intakes')
    // Openings for the cooling water of the turbines
    for(const [p,a,l,h] of c.scoops||[])for(const s of sides){onHull(p,a,s,l,h,hollow,{corners:6});if(fine)for(let i=1;i<7;i++){const q=p+(i/3.5-1)*l/L;line(skin(q,a-h/R/rad,s,.06),skin(q,a+h/R/rad,s,.06),shade(1.8,skin(p,a)[1]>water?paint:below))}}
    start('hatch')
    for(const [p,z=0] of c.hatches||[]){onTop(p,z,.46,.46,shade(1.35),{corners:2});if(fine){const x=X(p);for(const r of [.95]){let was;for(let i=0;i<=28;i++){const a=i/28*TURN,q=[x+r*Math.cos(a),0,z+r*Math.sin(a)];q[1]=above(P(q[0]),q[2])+.03;was&&line(was,q,white);was=q}}inPaint(shade(1.9),()=>box(x-.5,above(p,z)+.02,z,.16,.08,.3,.02))}}
    for(const h of c.lifts||[])capsule(h)
    if(!fine)return
    start('bollard')
    // Cleats that fold into the deck, and the rail on which the men hook their lines
    for(const p of c.cleats||[.16,.24,.42,.58,.8,.88])for(const s of sides){const z=s*(cased(p)?flat(p)*.8:Math.min(1.2,wide(p)*.4)),x=X(p),y=above(p,z);inPaint(shade(1.8),()=>{box(x,y-.02,z,.7,.05,.3,.05);for(const d of [.2,-.2])turned([x+d,y,z],[x+d,y+.24,z],[[0,.05],[.7,.05],[.75,.09],[1,.06]],8);spar([x-.3,y+.2,z],[x+.3,y+.2,z],.035,.035,6)})}
    start('rail')
    for(const [a,b] of c.track||[]){const m=30;let was;for(let i=0;i<=m;i++){const p=mix(a,b,i/m),q=[X(p),above(p,.55)+.04,.55];was&&line(was,q,shade(2.4));was=q}}
    start('crew')
    for(const [p,z=.3,way=.3] of c.men||[])fit.man([X(p),above(p,z)-.02,z],way,{pose:'stand'})
    for(const [name,draw] of Object.entries(c.extra||{})){start(name);draw({kit,fit,c,X,P,axis,above,skin,foil,patch,onHull,onTop,inPaint,shade,wide,high,fine,start,hollow,white,gap,mix,turned,hoop,ball})}
  }
  /** Lids over upright missile tubes: from, to, number in a row, off the middle (0 for one row), radius, open the one that stands open, y its deck where a sail carries it. */
  function silos({a,b,n:m,z=0,r,open,y,ring=true}){
    for(let i=0;i<m;i++)for(const s of z?sides:[1]){
      const p=mix(a,b,m>1?i/(m-1):0),x=X(p),h=y===undefined?Math.min(above(p,s*z),...z?[above(p,s*(z+r*.7))+.12]:[]):axis+y,at=d=>[x,h+d,s*z],up=open===i&&s===(z?-1:1)
      inPaint(shade(.62),()=>turned(at(-.35),at(.05),[[0,r*1.12],[.85,r*1.12],[1,r*1.05]],fine?34:16))
      if(up){
        inPaint(hollow,()=>turned(at(.052),at(.06),[[0,r*.98],[1,.01]],26));inPaint([.5,.5,.46],()=>turned(at(-.2),at(.32),[[0,r*.72],[.3,r*.7],[.6,r*.55],[.85,r*.3],[1,.01]],26))
        const q=[x-r*1.35,h+r*1.05,s*z];inPaint(shade(1.3),()=>{turned([q[0]-.12,q[1],q[2]],[q[0]+.12,q[1],q[2]],[[0,.01],[.05,r*.9],[.4,r],[.95,r],[1,.01]],30);for(const d of [.45,-.45])spar([x-r*1.05,h,q[2]+d*r],[q[0],q[1]-r*.5,q[2]+d*r],.09,.09,6)})
      }else{
        inPaint(shade(1.22),()=>{turned(at(.02),at(.12),[[0,r],[.6,r],[1,r*.92]],fine?34:16);turned(at(.115),at(.15),[[0,r*.92],[.6,r*.5],[1,.01]],fine?34:16)})
        if(fine){if(ring)hoop(at(.125),[r*.72,0,0],[0,0,r*.72],.014,30,3);inPaint(shade(1.8),()=>{box(x-r*1.05,h,s*z,.3,.15,r*.7,.05);for(const d of [.5,-.5])box(x+r*.98,h+.02,s*z+d*r*.5,.16,.1,.16,.03)})}
      }
    }
  }
  /** Launching tubes for cruise missiles that lie in the deck in pairs: middle, off the middle, height over the axis, length, radius, degrees raised. */
  function container([p,z,y,l,r,up=0]){for(const s of sides){const x=X(p),w=up*rad,at=(u,v=0)=>[x-l/2+u*Math.cos(w)-v*Math.sin(w),axis+y+u*Math.sin(w)+v*Math.cos(w),s*z]
    inPaint(shade(1.06),()=>turned(at(0),at(l),[[0,r*.3],[.02,r*.9],[.05,r],[.95,r],[.985,r*.8],[1,.01]],fine?26:12))
    if(!fine)continue
    for(const u of [.12,.3,.5,.7,.88])hoop(at(u*l),[-Math.sin(w)*(r+.02),Math.cos(w)*(r+.02),0],[0,0,r+.02],.028,26,4)
    if(up){inPaint(hollow,()=>face([at(l*.05,-r),[x-l/2+l*.75,above(P(x-l/2+l*.75),s*z)+.02,s*z-r],[x-l/2+l*.75,above(P(x-l/2+l*.75),s*z)+.02,s*z+r]],null,[0,1,0]));inPaint(shade(1.8),()=>{for(const d of [.5,-.5])spar([x+l*.1,axis+y-r*.6,s*z+d*r],at(l*.55,-r*.8).map((v,i)=>i===2?v+d*r:v),.11,.08,7)})}
  }}
  /** Regulus hangar in the bow of the Halibut and similar bulges: turned bodies that lie on the deck. [from, to, height over the axis, radius] */
  function hump([a,b,y,r]){inPaint(paint,()=>turned([X(a),axis+y,0],[X(b),axis+y,0],[[0,.02],[.05,r*.4],[.2,r*.85],[.4,r],[.85,r],[.95,r*.93],[1,r*.8]],fine?34:16));const x=X(b);inPaint(shade(1.3),()=>turned([x,axis+y,0],[x+(b>a?.12:-.12),axis+y,0],[[0,r*.8],[.7,r*.76],[1,.01]],fine?34:16));if(fine)inPaint(shade(2),()=>hoop([x+(b>a?.16:-.16),axis+y,0],[0,r*.55,0],[0,0,r*.55],.05,26,4))}
  /** The escape capsule in the sail of Soviet boats: its seam and lid. [metres behind the front, length] */
  function capsule([back,l]){const x=X(c.sail.p)-back,y=sailFoot()+c.sail.h+.02,w=c.sail.w*.5;if(fine)for(let i=0;i<30;i++){const q=k=>[x+l/2*Math.cos(k/30*TURN),y,w*Math.sin(k/30*TURN)];line(q(i),q(i+1),shade(2.6))}inPaint(shade(1.4),()=>turned([x,y-.02,0],[x,y+.07,0],[[0,.42],[.7,.42],[1,.34]],18));inPaint(shade(1.4),()=>turned([x,y+.065,0],[x,y+.07,0],[[0,.34],[1,.01]],18))}
  // Keel blocks and shores of the dock
  function blocks(){
    const step=Math.max(2.6,L/24);for(let x=X(aft*.55);x<X(1-fore*.45);x+=step){
      const o=skin(P(x),180);if((c.keep||[]).some(([a,b])=>P(x)>a&&P(x)<b))continue
      inPaint([.23,.225,.21],()=>box(x,0,0,1.5,Math.max(.1,(o[1])*.55),Math.min(3.4,B*.34),.08),0);inPaint(oak,()=>box(x,o[1]*.55,0,1.3,o[1]*.45+.06,Math.min(3,B*.3),.05),2)
    }
    if(!fine)return
    for(const p of [.3,.5,.7])for(const s of sides){const a=skin(p,132,s),z=a[2]+s*.25;inPaint([.23,.225,.21],()=>box(a[0],0,z,1.6,Math.max(.1,a[1]*.5),1.5,.08));inPaint(oak,()=>{box(a[0],a[1]*.5,z,1.4,a[1]*.5-.04,1.1,.05)},2)}
  }
}
/** Outline of a sail like a wing section, and the long blunt one of Soviet boats: [share behind the front, share of the half breadth] */
export const wing=[[0,.02],[.015,.3],[.05,.58],[.13,.85],[.28,1],[.48,.94],[.7,.62],[.88,.27],[1,.03]]
export const long=[[0,.03],[.015,.34],[.05,.62],[.14,.88],[.3,1],[.55,1],[.75,.8],[.9,.44],[1,.04]],blunt=[[0,.1],[.01,.42],[.04,.72],[.1,.92],[.2,1],[.7,1],[.86,.82],[.95,.5],[1,.1]]
