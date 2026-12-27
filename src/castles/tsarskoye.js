import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,CLOTH,frame,GLASS,IRON,LEAVES,outline,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/tsarskoye.js'

// The Catherine Palace in its own axes: p along the palace to the north-east, q towards the garden in the south-east, both in metres
// from the middle of the palace, turned by 32.3 degrees against north. Level 0 is 0.65 m below the court. Both halves are alike but for
// the wings at the ends. Outlines come from OpenStreetMap, the fronts were read from photographs turned upright with a metre grid.
const S=Math.sin(32.3/57.29578),C=Math.cos(32.3/57.29578),L=([p,q])=>[-11.86+p*S+q*C,3.49-p*C+q*S],back=(x,z)=>[(x+11.86)*S-(z-3.49)*C,(x+11.86)*C+(z-3.49)*S]
const WALL='#7db7d2',WHITE='#f0ece3',GILT='#b58045',GOLD='#e0aa38',ROOF='#c3cbd0',SEAM='#aab3b9',STONE='#a9a195',SOIL='#b98d7c',LAWN='#6a9444',HEDGE='#4b6a35',MARBLE='#e8e3d8',TUFF='#a8957c',COURT=.65,LAKE=-7.4
const town=townOf(around),mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t)),line=(list,v)=>{const i=list.findIndex(e=>e[0]>=v);return i<0?list.at(-1)[1]:i?mix(list[i-1][1],list[i][1],(v-list[i-1][0])/(list[i][0]-list[i-1][0])):list[0][1]}
/** The garden falls in steps from the palace: [q, height]; the slope beside the Cameron Gallery without steps. */
const FALL=[[14.5,2],[17.5,.8],[94,.5],[106,-2.2],[152,-2.4],[170,-5.2],[345,-5.6],[600,-6]],SLOPE=[[0,.6],[45,.4],[125,-4.2],[160,-6.4],[600,-6.6]]
const GREAT=[[-716,29],[-744,41],[-774,132],[-741,145],[-783,160],[-798,204],[-791,223],[-712,304],[-653,310],[-642,336],[-688,330],[-678,353],[-587,385],[-411,456],[-381,462],[-326,439],[-253,409],[-162,374],[-142,362],[-142,356],[-151,344],[-152,323],[-160,318],[-172,317],[-178,298],[-178,280],[-171,261],[-158,262],[-151,257],[-152,208],[-162,193],[-174,186],[-205,182],[-237,180],[-250,183],[-271,197],[-307,246],[-319,245],[-326,238],[-338,208],[-362,169],[-376,156],[-444,149],[-487,133],[-560,112],[-586,90],[-595,63],[-618,45],[-638,52]]
const BASINS=[[[-20.4,111.7],[-76.2,111],[-80.9,114.5],[-84.1,118.3],[-84.4,138.6],[-82,142.1],[-76.9,146.3],[-21.2,147.2],[-16.8,144.1],[-13.3,139.7],[-12.8,119.5],[-15.5,115.7]],[[21.3,112.5],[16.9,115.7],[13.5,120],[13.1,140.1],[16.5,144.6],[20.6,147.9],[72.5,148.6],[72.7,135.9],[70.9,134],[71,128.1],[73,126.1],[73.2,113.3]]],CANAL=[[-141,355.8],[150.5,354],[150.5,360],[-141,361.6]]
const NEW=[[[-293,-224.5],[-293,-215],[208,-215],[208,-224.5]],[[-210.5,-430],[-201.5,-430],[-201.5,-224.5],[-210.5,-224.5]],[[206.5,-430],[215.5,-430],[215.5,-215],[206.5,-215]]],PONDS=[[[107,-341],[167,-294],[177,-275],[183,-280],[175,-315],[175,-339],[189,-389],[182,-406],[167,-411],[116,-402],[51,-404],[45,-399],[67,-375],[98,-390],[98,-362],[112,-347]],[[44,-290],[60,-273],[120,-271],[149,-275],[140,-290],[120,-320],[101,-337],[90,-344],[46,-365],[41,-347],[69,-326],[64,-317],[45,-313]]]
const wet=(p,q)=>q<-214?NEW.some(r=>within(r,p,q))?-1.3:q>-412&&p>40&&PONDS.some(r=>within(r,p,q))?-1.3:null:p<-140&&within(GREAT,p,q)?LAKE:q>110&&q<149&&BASINS.some(r=>within(r,p,q))?-2.6:within(CANAL,p,q)?LAKE:null
function land(x,z,natural){
  const [p,q]=back(x,z),y=wet(p,q);if(y!==null)return y-1.8
  const far=mix(0,1,Math.max(Math.abs(p)-330,-q-430,q-560)/250)
  let h=q<-18?COURT:q<3?mix(COURT,2,(q+18)/18):line(FALL,q)
  // West of the court and around the Cameron Gallery the hill slopes to the Great Pond.
  if(p<-98)h=mix(h,q<0?COURT:line(SLOPE,q),(-98-p)/(q>18?3:40))
  if(p>152)h=mix(h,q<0?COURT:line([[0,.6],[60,-1.8],[170,-4.4],[600,-6]],q),(p-152)/12)
  return mix(h,natural,far)-.12
}

function build(k,ground){
  const m=mason(k,{stone:WHITE,trim:WHITE,roof:ROOF,metal:GOLD}),{block,loose,balustrade,figure,vase,arch}=m,{P,ccw,plate}=fronts(k,m,null,{rim:WHITE,flue:WHITE,roof:ROOF}),t=props(k,ground),{roll}=k
  const F=(a,b)=>face(L(a),L(b)),ring=r=>ccw(r.map(L)),V=(p,q,y)=>{const [x,z]=L([p,q]);return [x,y,z]},paint=(ink,kind,draw)=>k.using({ink,kind},draw),item=(name,text,draw)=>k.using({item:{name,text}},draw),sheet=(ink,r,y,kind=CLOTH)=>k.using({ink,kind,loose:true},()=>k.lid(ring(r),y))
  const box=(p0,q0,p1,q1)=>ring([[p0,q0],[p1,q0],[p1,q1],[p0,q1]]),cone=(p,q,...r)=>{const [x,z]=L([p,q]);k.cone(x,z,...r)}
  const along=(f,p,q)=>{const [x,z]=L([p,q]),[a,b]=f.at(0);return (x-a)*f.d[0]+(z-b)*f.d[1]}
  /** The wall from p0 to p1 at q, seen from the garden or from the court, with the places on it by p. */
  const long=(q,p0,p1,garden)=>{const f=garden?F([Math.min(p0,p1),q],[Math.max(p0,p1),q]):F([Math.max(p0,p1),q],[Math.min(p0,p1),q]);f.p=p=>along(f,p,q);return f}
  /** The same across the palace, seen from the north-east or from the south-west, with places by q. */
  const cross=(p,q0,q1,east)=>{const f=east?F([p,Math.max(q0,q1)],[p,Math.min(q0,q1)]):F([p,Math.min(q0,q1)],[p,Math.max(q0,q1)]);f.p=q=>along(f,p,q);return f}

  /* ---- Ornaments ---- */
  /** A round body along places [x, y, z, radius]. */
  const tube=(c,n=5)=>{
    const g=c.length,rings=c.map((o,i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(g-1,i+1)],d=[0,1,2].map(j=>b[j]-a[j]),l=Math.hypot(...d)||1,u=d.map(v=>v/l),f=Math.hypot(u[0],u[2]),s=f>.05?[-u[2]/f,0,u[0]/f]:[1,0,0],w=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]];return Array.from({length:n},(_,e)=>{const h=e*6.2832/n,v=s.map((r,j)=>r*Math.cos(h)+w[j]*Math.sin(h));return [v.map((r,j)=>o[j]+r*o[3]),v]})})
    for(let i=0;i<g-1;i++)for(let j=0;j<n;j++){const A=rings[i],B=rings[i+1],e=(j+1)%n;k.quad(A[e][0],A[j][0],B[j][0],B[e][0],[[0,0],[0,.1],[.1,.1],[.1,0]],[A[e][1],A[j][1],B[j][1],B[e][1]])}
  }
  /** Limbs before a face: [to the right, up, out, radius] from the place u, y, scaled by h. */
  const limbs=(f,u,y,h,list,n)=>{for(const l of list)tube(l.map(([a,b,o,r])=>[...P(f,u+a*h,y+b*h,o*h),r*h]),n)}
  /** A relief cut from an outline, thicker in its middle: pts in halves of its width w and in its height h. */
  const relief=(f,u,y,w,h,pts,o=.2,ink=GILT)=>loose(ink,PLAIN,()=>{const n=pts.length,a=w/2,m=pts.reduce((e,[,v])=>e+v,0)/n,at=(q,s,v)=>P(f,u+s*a,y+v*h,q),B=pts.map(([s,v])=>at(-.01,s,v)),R=pts.map(([s,v],i)=>at(o*(i%2?.95:.55),s*.72,m+(v-m)*.72)),c=at(o*1.1,0,m);for(let i=0;i<n;i++){const j=(i+1)%n;k.polygon([R[i],R[j],c]);k.quad(B[i],B[j],R[j],R[i])}})
  const CREST=[[-1,0],[-.45,.24],[.45,.24],[1,0],[.9,.42],[.5,.5],[.3,.92],[-.3,.92],[-.5,.5],[-.9,.42]],DROP=[[0,0],[.4,.3],[.8,.62],[1,1],[.45,.88],[0,1],[-.45,.88],[-1,1],[-.8,.62],[-.4,.3]],MASK=[[-.5,.1],[0,0],[.5,.1],[1,.45],[.75,.9],[.25,1],[-.25,1],[-.75,.9],[-1,.45]],ARMS=[[0,0],[.4,.1],[.78,.04],[.72,.34],[1,.58],[.7,.86],[.32,.88],[0,1],[-.32,.88],[-.7,.86],[-1,.58],[-.72,.34],[-.78,.04],[-.4,.1]],CONSOLE=[[-.5,0],[.5,0],[.62,.16],[.34,.3],[.6,.62],[1,.7],[.92,1],[-.92,1],[-1,.7],[-.6,.62],[-.34,.3],[-.62,.16]]
  /** A moulding along places [u, y] of a face, h high, from b to o. */
  const strip=(f,l,h=.22,o=.32,ink=WHITE,b=-.02)=>loose(ink,PLAIN,()=>{for(let i=0;i<l.length-1;i++){const [a,c]=l[i],[d,e]=l[i+1],q=(u,y,r)=>P(f,u,y,r);k.quad(q(a,c,o),q(d,e,o),q(d,e+h,o),q(a,c+h,o));k.quad(q(a,c+h,o),q(d,e+h,o),q(d,e+h,b),q(a,c+h,b));k.quad(q(a,c,b),q(d,e,b),q(d,e,o),q(a,c,o))}for(const [i,s] of [[0,1],[l.length-1,-1]]){const [a,c]=l[i],r=[P(f,a,c,b),P(f,a,c,o),P(f,a,c+h,o),P(f,a,c+h,b)];k.quad(...s>0?r:r.reverse())}})
  /** Arms: a cartouche with an oval shield before it. */
  const coat=(f,u,y,w,h,o,ink=GILT)=>{relief(f,u,y,w,h,ARMS,o,ink);loose(ink,PLAIN,()=>{const c=P(f,u,y+h*.5,o*1.5),q=(i,s,d)=>P(f,u+Math.cos(i*.6283)*w*.29*s,y+h*.5+Math.sin(i*.6283)*h*.32*s,d);for(let i=0;i<10;i++){k.quad(q(i,1,o*.5),q(i+1,1,o*.5),q(i+1,.8,o*1.35),q(i,.8,o*1.35));k.polygon([q(i,.8,o*1.35),q(i+1,.8,o*1.35),c])}})}
  /** A flat strip of iron along places of a face, seen from both sides: cheap for scrolls and railings. */
  const ribbon=(f,l,w,ink,o=0)=>loose(ink,IRON,()=>{for(let i=0;i<l.length-1;i++){const [a,b]=l[i],[c,d]=l[i+1],e=Math.hypot(c-a,d-b)||1,u=-(d-b)/e*w/2,v=(c-a)/e*w/2,q=[P(f,a-u,b-v,o),P(f,c-u,d-v,o),P(f,c+u,d+v,o),P(f,a+u,b+v,o)];k.quad(...q);k.quad(q[3],q[2],q[1],q[0])}})
  const HOOD=[[-1,0],[-.72,.02],[-.5,.5],[-.2,.8],[.2,.8],[.5,.5],[.72,.02],[1,0]],SCROLL=[[-1,0],[-.72,.4],[-.36,.85],[-.12,.6],[.12,.6],[.36,.85],[.72,.4],[1,0]],PEAK=[[-1,0],[0,1],[1,0]],HAT=[[-1,0],[-.7,0],[-.4,.55],[0,.8],[.4,.55],[.7,0],[1,0]]
  const head=(f,u,y,w,h,list,o=.34,t=.2)=>strip(f,list.map(([a,b])=>[u+a*w/2,y+b*h]),t,o)

  /* ---- Windows ---- */
  /** An upright board before a face without its hidden top and foot. */
  const slat=(f,a,b,y0,y1,o)=>{const q=(u,y,r)=>P(f,u,y,r);k.quad(q(a,y0,o),q(b,y0,o),q(b,y1,o),q(a,y1,o));k.quad(q(a,y0,-.02),q(a,y0,o),q(a,y1,o),q(a,y1,-.02));k.quad(q(b,y0,o),q(b,y0,-.02),q(b,y1,-.02),q(b,y1,o))}
  const bars=(f,u,y,w,h,nx,ny,round,deep=.24)=>{const o=.05-deep,r=w/2;for(let i=1;i<nx;i++){const c=u-r+w*i/nx;plate(f,c-.04,c+.04,y,round?y+h-r+Math.sqrt(r*r-(c-u)**2)*.97:y+h,o)}for(let i=1;i<ny;i++)plate(f,u-r,u+r,y+(round?h-r:h)*i/(round?ny-1||1:ny)-.04,y+(round?h-r:h)*i/(round?ny-1||1:ny)+.04,o+.01)}
  /** A window with a white frame edged in gold; e: its width. */
  const win=(f,u,y,w,h,{kind='rect',nx=3,ny=4,e=.26,ear=.12,edge=true,foot=.18}={})=>{
    const a=w/2;loose(WHITE,PLAIN,()=>{
      if(kind==='round'){slat(f,u-a-e,u-a,y-foot,y+h-a,.09);slat(f,u+a,u+a+e,y-foot,y+h-a,.09);arch(f,u,y+h-a,y+h-a,a,e,.09,8);block(f,u-a-e-.08,u-a+.02,y+h-a-.12,y+h-a+.06,.17);block(f,u+a-.02,u+a+e+.08,y+h-a-.12,y+h-a+.06,.17)}
      else{const d=y+h-(kind==='segment'?w*.08:0);slat(f,u-a-e,u-a,y-foot,d+e,.09);slat(f,u+a,u+a+e,y-foot,d+e,.09);block(f,u-a,u+a,d,d+e,.09);if(ear)for(const s of [-1,1])block(f,u+s*(a+e+ear/2)-ear/2-.02,u+s*(a+e+ear/2)+ear/2+.02,d-h*.32,d+e*.6,.08)}
      if(foot)block(f,u-a-.04,u+a+.04,y-foot,y,.15);bars(f,u,y,w,h,nx,ny,kind==='round')
    })
    if(edge&&kind!=='round')loose(GILT,PLAIN,()=>{const b=a+e+ear,g=.06;for(const s of [-1,1])plate(f,u+s*(b+g/2)-g/2,u+s*(b+g/2)+g/2,y+h*.62,y+h+e*.6,.06);})
    return [f.at(u),y,kind,w,h,.24,'pane']
  }
  /** The three windows above each other between plain walls; dy: how much lower those above lie. */
  const three=(f,u,{low=3.4,main=8.6,small=12.9,hm=3,hs=1.6,peak=HOOD,top=SCROLL,round=0,apron=true}={})=>{
    if(apron)loose(WHITE,PLAIN,()=>{block(f,u-.95,u+.95,2.75,3.1,.07);block(f,u-.6,u+.6,2.5,2.76,.07)})
    relief(f,u,low+2.65,1.5,.95,CREST,.26);relief(f,u,main-.88,1.1,.6,DROP,.2)
    head(f,u,main+hm+.34,2.1,.62,top);relief(f,u,main+hm+.1,1.35,.62,CREST,.26)
    if(round){head(f,u,round+.78,1.7,.2,HOOD,.2,.12);relief(f,u,round-1.05,1,.4,CREST,.18);relief(f,u,round+.85,.9,.4,CREST,.2)}else{head(f,u,small+hs+.4,2.1,.6,peak);relief(f,u,small+hs+.2,1.2,.62,CREST,.24)}
    const o=[win(f,u,low,1.28,2.55),win(f,u,main,1.28,hm),win(f,u,small,1.28,hs,{ny:3})]
    if(round){loose(WHITE,PLAIN,()=>{const n=16,q=(i,r,b)=>P(f,u+Math.cos(i*6.2832/n)*r,round+Math.sin(i*6.2832/n)*r,b);for(let i=0;i<n;i++){k.quad(q(i,.66,.09),q(i,.95,.09),q(i+1,.95,.09),q(i+1,.66,.09));k.quad(q(i,.95,.09),q(i,.95,-.02),q(i+1,.95,-.02),q(i+1,.95,.09))}plate(f,u-.03,u+.03,round-.66,round+.66,-.18);plate(f,u-.66,u+.66,round-.03,round+.03,-.17)});o.push([f.at(u),round-.66,'ring',1.32,1.32,.24,'pane'])}
    return o
  }
  /** Gilded leaves around the head of a round window with its crest. */
  const garland=(f,u,spring,r,w=.36,top=1)=>{loose(GILT,PLAIN,()=>arch(f,u,spring,spring,r,w,.15,8));relief(f,u,spring+r+.12,1.15*top,.72*top,CREST,.3);for(const s of [-1,1])relief(f,u+s*(r+w*.62),spring-1.15,.34,1.2,DROP,.18)}
  /** An atlas who carries the ledge, on a block; g: which arm lies on his head. */
  const atlas=(f,u,y,h,g=1)=>loose(GILT,PLAIN,()=>limbs(f,u,y,h,[
    [[-.04,.02,.1,.1],[-.05,.2,.14,.085],[-.03,.4,.16,.12]],[[.06,.02,.16,.09],[.08,.2,.2,.08],[.05,.4,.17,.11]],
    [[-.02,.3,.16,.1],[.01,.42,.17,.165],[0,.52,.16,.14],[0,.66,.17,.17],[0,.76,.17,.165],[0,.8,.17,.06]],[[g*.02,.8,.19,.05],[g*.03,.86,.21,.085],[g*.03,.94,.19,.06]],
    [[-.14,.74,.17,.06],[-.23,.86,.19,.045],[-.07,.93,.24,.035]],[[.14,.74,.17,.06],[.24,.8,.2,.045],[.05,.87,.28,.035]],[[g*.1,.5,.2,.07],[-g*.09,.38,.24,.075],[-g*.12,.18,.2,.04]]]))
  /** A round column with a gilded leafy capital from y0 to y1, its middle o before the face. */
  const column=(f,u,o,r,y0,y1,{cap=r*2.4,n=9,gilt=true}={})=>{const [x,z]=f.at(u,o),c=y1-cap;loose(WHITE,PLAIN,()=>{k.cone(x,z,r*1.35,r*1.1,y0,y0+r*.5,n,{under:false});k.cone(x,z,r,r*.86,y0+r*.5,c,n,{under:false,over:false});block(f,u-r*1.45,u+r*1.45,y1-r*.22,y1,o+r*1.45,o-r*1.45)});loose(gilt?GILT:WHITE,PLAIN,()=>{k.cone(x,z,r*.95,r*1.15,c,c+cap*.45,n,{over:false});k.cone(x,z,r*1.05,r*1.6,c+cap*.42,y1-r*.22,8)})}
  const pilaster=(f,u,w,y0,y1,{o=.16,gilt=true,cap=1}={})=>{loose(WHITE,PLAIN,()=>{block(f,u-w/2,u+w/2,y0,y1-cap,o);block(f,u-w*.58,u+w*.58,y0,y0+.3,o+.07)});loose(gilt?GILT:WHITE,PLAIN,()=>{block(f,u-w*.56,u+w*.56,y1-cap,y1-cap*.5,o+.12,-.05,o);block(f,u-w*.72,u+w*.72,y1-cap*.5,y1,o+.24,-.05,o+.1)})}
  const rustic=(f,a,b,y0,y1,o=.09)=>loose(WHITE,PLAIN,()=>{const n=Math.round((y1-y0)/.5),e=(y1-y0)/n;for(let i=0;i<n;i++)block(f,a,b,y0+i*e,y0+(i+1)*e-.07,o)})
  /** Pedestal of a column with a blue panel. */
  const pedestal=(f,u,w,y0,y1,o)=>{loose(WHITE,PLAIN,()=>{block(f,u-w/2,u+w/2,y0,y1-.12,o);block(f,u-w*.57,u+w*.57,y1-.12,y1,o+.07)});loose(WALL,PLAIN,()=>plate(f,u-w*.3,u+w*.3,y0+.18,y1-.25,o+.02))}
  /** Railing of blue iron with gilded flowers. */
  function rail(f,u0,u1,y,o,h=.75,step=.6){loose('#8fb9c9',IRON,()=>{const q=(u,v)=>P(f,u,v,o),n=Math.max(2,Math.round((u1-u0)/step)),e=(u1-u0)/n;for(const v of [y+.04,y+h])k.beam(q(u0,v),q(u1,v),.06);for(let i=0;i<n;i++){const a=u0+i*e,s=i%2;ribbon(f,[[a+(s?e:0),y+.05],[a+(s?0:e),y+h]],.05,'#8fb9c9',o);ribbon(f,[[a+e*.5,y+.05],[a+e*.5,y+h]],.05,'#8fb9c9',o)}});loose(GOLD,PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/.8));for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+.5)/n,g=.17,q=[P(f,u-g,y+h*.5,o+.04),P(f,u,y+h*.26,o+.04),P(f,u+g,y+h*.5,o+.04),P(f,u,y+h*.78,o+.04)];k.quad(...q);k.quad(...q.reverse())}})}
  const cornice=(f,y0,y1,a=0,b=f.long,o=.5)=>loose(WHITE,PLAIN,()=>{const h=y1-y0;block(f,a-.1,b+.1,y0,y0+h*.45,o*.4,-.05,o*.2);block(f,a-o*.6,b+o*.6,y0+h*.45,y1,o,-.3,o*.75)}),band=(f,y,h=.3,o=.18,a=0,b=f.long)=>loose(WHITE,PLAIN,()=>block(f,a-.05,b+.05,y,y+h,o,-.05,o*.7)),plinth=(f,y1=1.95,y0=-.4)=>paint(STONE,ASHLAR,()=>loose(STONE,ASHLAR,()=>block(f,-.12,f.long+.12,y0,y1,.12)))
  /** A gable over a piece of a front: places in halves of its width, arms in its field. */
  const gable=(f,u,w,y,rise,list,arms=1,depth=1.3)=>{const l=list.map(([a,b])=>[u+a*w/2,y+b*rise]);paint(WALL,PLASTER,()=>loose(WALL,PLASTER,()=>k.polygon(l.map(([a,b])=>P(f,a,b+.05,.1)))));strip(f,l,.34,.62,WHITE,-depth);if(arms)coat(f,u,y-.35,Math.min(w*.42,2.3)*arms,(rise+.35)*1.02*arms,.5)},BOW=Array.from({length:11},(_,i)=>{const a=Math.PI*(1-i/10);return [Math.cos(a),Math.sin(a)]})
  const pipe=(f,u,y0,y1,o=.2)=>loose('#9cbccb',PLAIN,()=>{const [x,z]=f.at(u,o);k.cone(x,z,.08,.08,y0,y1,6)})

  /* ---- Roofs of sheet metal ---- */
  const tin=(quads,ink=ROOF)=>{paint(ink,PLAIN,()=>quads.forEach(q=>k.polygon([...q].reverse())));loose(SEAM,PLAIN,()=>{for(const [a,b,c,d=c] of quads){const l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.floor(l/2),w=.035/l,q=(e,g,s)=>e.map((v,j)=>v+(g[j]-v)*s+(j===1?.05:0));for(let i=1;i<n;i++){const s=i/n;k.quad(q(d,c,s-w),q(d,c,s+w),q(a,b,s+w),q(a,b,s-w))}}})}
  /** A hipped roof over [p0, q0, p1, q1] from y to top; its ends drawn in by hip0 and hip1; rows along p or q. */
  function hip([p0,q0,p1,q1],y,top,hip0,hip1,axis='p',ink=ROOF){
    const a=V(p0,q0,y),b=V(p1,q0,y),c=V(p1,q1,y),d=V(p0,q1,y),m=axis==='p'?(q0+q1)/2:(p0+p1)/2,r=axis==='p'?V(p0+hip0,m,top):V(m,q0+hip0,top),s=axis==='p'?V(p1-hip1,m,top):V(m,q1-hip1,top)
    tin(axis==='p'?[[a,b,s,r],[c,d,r,s],[b,c,s],[d,a,r]]:[[b,c,s,r],[d,a,r,s],[c,d,s],[a,b,r]],ink)
  }
  const stack=(p,q,y,top,w=1.7,d=1.05)=>{const [x,z]=L([p,q]),g=frame(x,z,32.3);loose(WHITE,PLASTER,()=>k.box(g,w,d,y,top));loose(WALL,PLAIN,()=>k.box(g,w*.7,d+.06,top-1.35,top-.5));loose(WHITE,PLAIN,()=>k.box(g,w+.35,d+.35,top-.3,top-.05));loose(SEAM,PLAIN,()=>k.box(g,w+.2,d+.2,top-.05,top+.12))}
  const lucarne=(p,q,y,garden)=>loose(SEAM,PLAIN,()=>{const f=long(q,p-.6,p+.6,garden);arch(f,.6,y,y+.05,.36,.12,.35,6);k.using({ink:'#4a5258',kind:PLAIN},()=>k.polygon(outline('round',.72,.42).map(([a,b])=>P(f,.6+a,y+b,.1))))})

  /* ---- The four wings with their columns ---- */
  const both=draw=>{for(const s of [1,-1])draw(s)}
  /** One of the long wings between p0 and p1, both fronts; hang: masks on consoles instead of atlantes, but for the two in the middle. */
  function wing(p0,p1,hang,seed){
    const OPEN=[],LOW=[],W=Math.abs(p1-p0),e=W/11
    for(const garden of [false,true]){
      const f=long(garden?-.95:-15.7,p0,p1,garden),g=long(garden?-.3:-16.35,p0,p1,garden),base=garden?1.9:1.95
      for(let i=0;i<11;i++){
        const u=(i+.5)*e,door=i===3||i===7
        // Ground floor: wide round windows under a mask.
        LOW.push([g.at(u),door?2.05:2.4,'round',2.2,door?3.95:3.6,.3,'pane']);loose(WHITE,PLAIN,()=>{arch(g,u,2.05,4.9,1.1,.3,.12,8);bars(g,u,door?2.05:2.4,2.2,door?3.95:3.6,4,4,true,.3);if(door)block(g,u-1.1,u+1.1,2.05,2.9,-.12,-.3)});relief(g,u,6.28,.85,.66,MASK,.36)
        const y=8.2;OPEN.push(win(f,u,y,1.7,3.3,{kind:'round',nx:4,ny:5,e:.2,foot:0}));garland(f,u,y+2.45,1.05)
        loose(GILT,PLAIN,()=>{for(const s of [-1,1])limbs(f,u+s*1.24,7.95,2.55,[[[0,0,.06,.045],[0,.3,.08,.05],[0,.5,.07,.085],[0,.76,.08,.07],[0,.95,.09,.05]],[[s*.05,.68,.1,.035],[s*.12,.84,.1,.03],[0,.98,.12,.03]]],3)})
        OPEN.push(win(f,u,12.6,1.6,1.2,{kind:'segment',nx:4,ny:3,e:.2,ear:.16,foot:.16}));relief(f,u,14,1.95,1.15,CREST,.34);relief(f,u,12.02,1.5,.4,DROP,.2);rail(f,i?u-e/2+.5:.2,i<10?u+e/2-.5:W-.2,7.8,.5)
      }
      band(g,2,.2,.14);loose(WHITE,PLAIN,()=>{block(g,-.05,W+.05,7.35,7.8,.72,-.75,.45);block(g,0,W,6.93,7.02,.12)});cornice(f,15.25,16,0,W,.6)
      for(let i=0;i<=11;i++){
        const u=Math.max(.42,Math.min(W-.42,i*e)),end=i===0||i===11
        paint(STONE,ASHLAR,()=>loose(STONE,ASHLAR,()=>block(g,u-.62,u+.62,-.4,base,1.02)));pedestal(g,u,1.12,base,3,.98);loose(WHITE,PLAIN,()=>{block(g,u-.42,u+.42,3,7.05,.16);block(g,u-.62,u+.62,7,7.8,1.05,-.1,.8)})
        if(hang&&i!==5&&i!==6||end){relief(g,u,3.05,.95,1.1,CONSOLE,.75);relief(g,u,4.5,.95,2.45,CONSOLE,.7);loose(GILT,PLAIN,()=>limbs(g,u,5.95,1,[[[0,0,.55,.12],[0,.25,.68,.26],[0,.55,.68,.3],[0,.85,.6,.14]]],6))}
        else{loose(GILT,PLAIN,()=>block(g,u-.42,u+.42,3,3.35,.85,.1,.7));atlas(g,u,3.3,3.8,(i+seed)%2?1:-1)}
        pedestal(f,u,1.02,7.8,8.75,1.32);if(end)pilaster(f,u,.8,8.75,14.8,{o:.2});else{column(f,u,.85,.375,8.75,14.8);loose(WHITE,PLAIN,()=>block(f,u-.34,u+.34,8.75,14.8,.07))}
        loose(WHITE,PLAIN,()=>{block(f,u-.45,u+.45,14.8,15.3,end?.4:1.25);block(f,u-.62,u+.62,15.3,16.02,end?.75:1.55,-.1,end?.5:1.3)})
      }
      // Balustrade in pieces between the gables.
      for(const [a,b] of [[0,1],[2,5],[6,9],[10,11]])balustrade(f,a*e+(a?.2:.1),b*e-(b<11?.2:.1),16,{h:1.4,every:e,step:.55,out:.1,pier:.85});for(const i of [1,2,5,6,9,10])loose(WHITE,PLAIN,()=>block(f,i*e-.45,i*e+.45,16,17.5,.9,-.35))
      for(const i of [1,9])gable(f,(i+.5)*e,e+1.5,16,1.75,BOW,.95);gable(f,5.5*e,e+1.6,16,1.95,PEAK,.85)
      for(const i of [0,3,7,10])pipe(f,(i+(i<5?1:0))*e+(i<5?.55:-.55),7.9,15.4,.22)
    }
    const [a,b]=[p0,p1].sort((x,y)=>x-y);paint(WALL,PLASTER,()=>{k.solid(box(a,-15.7,b,-.95),7,16,{openings:OPEN});k.solid(box(a,-16.35,b,-.3),-.6,7.4,{openings:LOW,under:false})});for(const garden of [false,true])plinth(long(garden?-.3:-16.35,a,b,garden))
    hip([a-3,-15.4,b+3,-1.25],16.05,18.7,0,0)
    for(let i=0;i<5;i++)stack(a+W*(.12+i*.19),i%2?-11.2:-5.4,17,20.4-(i%3)*.4)
  }
  item(['Wings with atlantes','Flügel mit Atlanten'],['Atlantes carry the ledge below the great windows, and gilded garlands frame them. Where the wing meets the church, consoles with masks take their place.','Atlanten tragen das Gesims unter den großen Fenstern, vergoldete Girlanden rahmen sie ein. Zur Kirche hin treten Konsolen mit Masken an ihre Stelle.'],()=>{wing(26,66.2,false,0);wing(-66.2,-26,false,1);wing(97.4,138.4,true,0);wing(-140,-97.4,false,1)})

  /* ---- Risalits ---- */
  item(['Side pavilions','Seitenrisalite'],['Two broad blocks divide each half of the front. Their middle steps forward with columns under a broken gable.','Zwei breite Baukörper gliedern jede Hälfte der Front. Ihre Mitte tritt mit Säulen unter einem gesprengten Giebel vor.'],()=>both(s=>{
    const c=81.8*s,OPEN=[]
    for(const garden of [false,true]){
      const w=garden?1.85:-18.35,f=long(w,c-15.6,c+15.6,garden),u=d=>15.6+d
      for(const d of [7.75,10.4,13.05])for(const e of [-1,1])OPEN.push(...three(f,u(e*d),{round:0}));plinth(f);band(f,2,.22);band(f,7.4,.35,.2)
      for(const e of [-1,1]){const g=u(e*15);rustic(f,g-.6,g+.6,2.2,7.4);pedestal(f,g,1.1,7.8,8.75,.24);pilaster(f,g,.92,8.75,16.1);for(const d of [9.1,9.75,11.7,12.35])relief(f,u(e*d),16.65,.36,.72,CONSOLE,.24);pipe(f,u(e*6.65),.7,17.3,.25)}
      loose(WHITE,PLAIN,()=>{block(f,0,f.long,16.1,16.6,.22);for(const e of [-1,1])block(f,u(e*15)-.6,u(e*15)+.6,16.6,17.4,.3)});cornice(f,17.4,18.1);for(const e of [-1,1]){const a=[u(e*6.4),u(e*15.6)].sort((x,y)=>x-y);balustrade(f,a[0]+.1,a[1]-.1,18.1,{h:1.45,every:2.55,step:.55,out:-.1,pier:.75})}
      // The middle on its rustic foot.
      const h=long(garden?3.15:-19.65,c-6.35,c+6.35,garden),v=d=>6.35+d,low=[-3.4,0,3.4].map(d=>{relief(h,v(d),6.05,1.5,.95,CREST,.26);return win(h,v(d),3.4,1.28,2.55)}),up=[-3.4,0,3.4].flatMap(d=>{garland(f,u(d),11.2,.82,.32);relief(f,u(d),14.6,1.3,.75,CREST,.26);head(f,u(d),14.85,2,.65,HOOD);return [win(f,u(d),8.4,1.2,3.4,{kind:'round',ny:5,e:.22,foot:0}),win(f,u(d),12.9,1.2,1.6,{ny:3})]});OPEN.push(...up)
      paint(WALL,PLASTER,()=>k.solid(garden?box(c-6.35,1.5,c+6.35,3.15):box(c-6.35,-19.65,c+6.35,-18),-.6,7.6,{openings:low,under:false}));plinth(h);band(h,2,.22);cornice(h,7.35,7.9,0,h.long,.42)
      for(const d of [-5.15,-1.7,1.7,5.15]){const w=Math.abs(d)>3?1.15:.75;rustic(h,v(d)-w,v(d)+w,2.2,7.35);relief(h,v(d),5.05,.7,2.35,CONSOLE,.36);pedestal(h,v(d),Math.abs(d)>3?1.5:1.15,7.9,8.85,.12);column(f,u(d),.72,.4,8.85,16.4);if(Math.abs(d)>3)pilaster(f,u(d*1.14),.7,8.85,16.4);loose(WHITE,PLAIN,()=>{const e=Math.abs(d)>3?.95:.6;block(f,u(d)-e,u(d)+e,16.4,17.35,1.25);block(f,u(d)-e-.2,u(d)+e+.2,17.35,18.15,1.65,-.1,1.35)})}
      for(const d of [-3.4,0,3.4])rail(h,v(d)-1,v(d)+1,7.9,-.05,.85);loose(WHITE,PLAIN,()=>{block(f,u(-5.9),u(5.9),16.4,16.75,.95);block(f,u(-6.1),u(6.1),17.55,18.15,1.35,-.1,1.05)});paint(WALL,PLASTER,()=>loose(WALL,PLASTER,()=>block(f,u(-5.8),u(5.8),16.75,17.55,.85)))
      // Broken gable: two slopes that end in the air and a round piece with the arms.
      const F2=f.part(0,f.long,1.05);for(const e of [-1,1]){const l=[[u(e*6.3),18.1],[u(e*3),19.75]].sort((a,b)=>a[0]-b[0]),x=[[u(e*6.1),18.15],[u(e*3),18.15],[u(e*3),19.75]];loose(WALL,PLASTER,()=>k.polygon((e>0?[x[1],x[0],x[2]]:x).map(([a,b])=>P(F2,a,b,.05))));strip(F2,l,.36,.5,WHITE,-1.4);loose(WHITE,PLAIN,()=>block(F2,u(e*2.9)-.3,u(e*2.9)+.3,18.15,20.2,.45,-1.2))}
      strip(F2,[[-2.05,18.2],[-1.75,19.6],[-1.45,20.4],[-.9,21],[0,21.25],[.9,21],[1.45,20.4],[1.75,19.6],[2.05,18.2]].map(([a,b])=>[u(a),b]),.34,.5,WHITE,-1.2);loose(WALL,PLASTER,()=>k.polygon([[-2,18.15],[2,18.15],[1.7,19.7],[1.4,20.5],[0,21.3],[-1.4,20.5],[-1.7,19.7]].map(([a,b])=>P(F2,u(a),b,.02))));coat(F2,u(0),18.2,2.9,2.7,.55)
    }
    for(const e of [-1,1]){const p=c+e*15.6;for(const [a,b] of [[-18.35,-15.7],[-.95,1.85]]){const f=cross(p,a,b,e>0);plinth(f);band(f,7.4,.35,.2);rustic(f,0,f.long,2.2,7.4);cornice(f,17.4,18.1);loose(WHITE,PLAIN,()=>block(f,0,f.long,16.1,16.6,.2));balustrade(f,.1,f.long-.1,18.1,{h:1.45,every:2.5,step:.55,out:-.1,pier:.75})}}
    paint(WALL,PLASTER,()=>k.solid(box(c-15.6,-18.35,c+15.6,1.85),-.6,18,{openings:OPEN,under:false}));hip([c-15.2,-17.9,c+15.2,1.4],18.05,21.9,7,7);for(const [d,q] of [[-11,-13],[-6,-6],[1,-10],[6.5,-4],[11,-12]])stack(c+d,q,19,23.2)
  }))

  /* ---- The middle ---- */
  item(['Central pavilion','Mittelbau'],['Rastrelli rebuilt an older house here from 1752 on. The state staircase lies behind the porch, and a crown stands on the gable.','Rastrelli baute hier ab 1752 ein älteres Haus um. Hinter dem Vorbau liegt die Haupttreppe, auf dem Giebel steht eine Krone.'],()=>{
    const OPEN=[],TOP=17.5
    for(const garden of [false,true]){
      const w=garden?.65:-17.35,round=garden?15.75:0
      both(s=>{const f=long(w,5.2*s,18.1*s,garden);for(const d of [6.6,9.75,13,16.2])OPEN.push(...three(f,f.p(d*s),{main:8.3,hm:2.75,small:12.2,hs:1.65,peak:PEAK,top:HAT,round}));plinth(f);band(f,2,.22);band(f,7.4,.35,.2);loose(WHITE,PLAIN,()=>{if(!garden)block(f,0,f.long,15,15.4,.16)});if(!garden)for(let i=0;i<10;i++)relief(f,(i+.5)*f.long/10,15.85,1.25,.5,CREST,.14);cornice(f,16.8,TOP);balustrade(f,.1,f.long-.1,TOP,{h:1.5,every:3.1,step:.55,out:-.1,pier:.8});pipe(f,f.p(17.5*s),.7,16.9);pipe(f,f.p(8.2*s),.7,16.9)})
      // Middle: columns over the porch.
      const q=garden?2.3:-19.4,f=long(q,-5.2,5.2,garden),X=p=>f.p(p),up=[];for(const d of [-3.08,0,3.08]){up.push(win(f,X(d),8,1.4,3.75,{kind:'round',nx:4,ny:5,e:.22,foot:0}),win(f,X(d),13.4,1.35,1.85,{ny:3}));garland(f,X(d),11.05,.93,.3);head(f,X(d),12.55,2.1,.5,HAT);head(f,X(d),15.6,2.1,.75,PEAK);relief(f,X(d),15.35,1.3,.8,CREST,.26)
        up.push(win(f,X(d),garden?2.05:3.1,1.5,garden?4.3:3.4,{kind:'round',nx:4,ny:5,e:.2,foot:0}));relief(f,X(d),6.6,1,.45,CREST,.2)}
      paint(WALL,PLASTER,()=>k.solid(garden?box(-5.2,-2,5.2,q):box(-5.2,q,5.2,-15),-.6,18.9,{openings:up,under:false}));plinth(f);for(const p of [-4.62,-1.54,1.54,4.62])rustic(f,X(p)-(Math.abs(p)>3?.55:.5),X(p)+(Math.abs(p)>3?.55:.5),2,7)
      for(const p of [-4.55,-1.54,1.54,4.55]){column(f,X(p),1.05,.43,7.95,17.3);if(Math.abs(p)>3)pilaster(f,X(p*1.06),.8,7.95,17.3,{o:.3});loose(WHITE,PLAIN,()=>{block(f,X(p)-.6,X(p)+.6,17.3,18.1,1.75);block(f,X(p)-.8,X(p)+.8,18.1,18.95,2.15,-.1,1.8)})}
      loose(WHITE,PLAIN,()=>{block(f,-.1,f.long+.1,17.3,17.6,1.45);block(f,-.3,f.long+.3,18.4,18.95,1.95,-.3,1.5)});loose(WALL,PLASTER,()=>block(f,0,f.long,17.6,18.4,1.35));for(const d of [-3.08,0,3.08])relief(f.part(0,f.long,1.35),X(d),17.72,2,.55,CREST,.14)
      for(const e of [false,true]){const g=cross(e?5.2:-5.2,q,w,e);rustic(g,0,g.long,2.2,7.35);cornice(g,18.1,18.95,0,g.long,.4)}
      // Crowning gable with scrolls, the double eagle and a crown.
      const G=f.part(0,f.long,1.15),c=X(0),poly=(r,o=.05)=>loose(WALL,PLASTER,()=>k.polygon(r.map(([a,b])=>P(G,c+a,b,o))));poly([[-2.3,18.9],[2.3,18.9],[2.3,22],[1.5,22.9],[0,23.35],[-1.5,22.9],[-2.3,22]]);for(const e of [-1,1]){const r=[[e*2.3,18.9],[e*5.2,18.9],[e*4.4,19.3],[e*4.1,20.4],[e*3.5,20.9],[e*2.9,20.6],[e*3.3,20.1],[e*3,19.6],[e*2.3,19.7]];poly(e>0?r:r.reverse())
        strip(G,[[5.5,18.9],[4.6,19.25],[4.25,20.3],[3.6,20.95],[2.9,20.75]].map(([a,b])=>[c+e*a,b]).sort((a,b)=>a[0]-b[0]),.3,.4,WHITE,-1);loose(WHITE,PLAIN,()=>{block(G,c+e*2.05-.42,c+e*2.05+.42,18.95,19.9,.55,-1);block(G,c+e*2.3-.5,c+e*2.3+.5,21.75,22.15,.45,-1)})}
      strip(G,[[-2.2,22.1],[-1.6,22.75],[-.8,23.2],[0,23.35],[.8,23.2],[1.6,22.75],[2.2,22.1]].map(([a,b])=>[c+a,b]),.36,.5,WHITE,-1);coat(G,c,18.95,4.6,4.3,.75);relief(G,c,20.3,1.7,2.2,MASK,1);loose(GILT,PLAIN,()=>{const [x,z]=G.at(c,0);k.cone(x,z,.6,.75,23.6,23.95,10);k.cone(x,z,.75,1.05,23.95,24.5,10);k.cone(x,z,1,.35,24.5,24.95,10);k.cone(x,z,.16,.16,24.95,25.2,6);k.beam([x,25.1,z],[x,25.75,z],.09);const [a,b]=[P(G,c-.2,25.5,0),P(G,c+.2,25.5,0)];k.beam(a,b,.09)})
    }
    paint(WALL,PLASTER,()=>k.solid(box(-18.1,-17.35,18.1,.65),-.6,TOP-.05,{openings:OPEN,under:false}));hip([-25.6,-16.6,25.6,-.1],TOP+.1,22.4,9,9);for(const [p,q] of [[-14.6,-5],[-14,-12],[-8.6,-4.4],[-7,-12.6],[7.4,-4.8],[8.8,-12.4],[15.4,-5.2],[17,-12]])stack(p,q,18.5,24.2);both(s=>{for(const p of [7,11,15])for(const g of [true,false])lucarne(p*s,g?-1.9:-14.8,18.4,g)})
    loose('#8a8f92',PLAIN,()=>k.beam(V(1.2,-9.5,21.5),V(1.2,-9.5,28.8),.14));const [fx,,fz]=V(1.2,-9.5,0);for(const [ink,y] of [['#2b2b2b',28],['#e5bf3e',27.25],['#f3f1ec',26.5]])loose(ink,CLOTH,()=>{for(const s of [1,-1]){const a=[fx,y,fz],b=[fx+1.5,y+.1,fz+.35],c=[fx+3,y-.1,fz+.2],up=v=>[v[0],v[1]+.75,v[2]];for(const [e,g] of [[a,b],[b,c]])s>0?k.quad(e,g,up(g),up(e)):k.quad(g,e,up(e),up(g))}})
    // Porch towards the garden and towards the court, with pairs of columns under a balcony.
    for(const garden of [false,true]){
      const q0=garden?2.3:-19.4,q1=garden?5.9:-25,y=garden?2.05:3,f=long(q1,-5.4,5.4,garden),X=p=>f.p(p),r=(a,b)=>garden?box(-a,q0,a,q1+b):box(-a,q1-b,a,q0)
      paint(STONE,ASHLAR,()=>k.solid(r(5.4,garden?.8:.3),-.6,garden?y:y-1.35,{under:false}));if(!garden){paint(WALL,PLASTER,()=>k.solid(r(5.2,.1),1.5,y-.12));loose(WHITE,PLAIN,()=>{block(f,-.1,f.long+.1,y-.2,y,.45,-5.5);for(const p of [-4.4,-1.54,1.54,4.4])for(const e of [-.45,.45])block(f,X(p)+e-.14,X(p)+e+.14,1.65,y-.2,.3)});for(const p of [-3,0,3])rail(f,X(p)-.95,X(p)+.95,y,-.35,.9)}
      for(const p of [-4.55,-1.54,1.54,4.55])for(const e of [-.42,.42])column(f,X(p)+e,-.95,.24,y,6.95,{cap:.75,n:10});paint(WHITE,PLASTER,()=>k.solid(r(5.3,-.35),6.95,7.75));cornice(f.part(.1,f.long-.1,-.35),7.4,7.95,0,f.long-.2,.4);for(const e of [false,true]){const g=cross(e?5.3:-5.3,q0,q1,e);cornice(g,7.4,7.95,0,g.long,.3);rail(g,.2,g.long-.4,7.95,-.1,1)}rail(f,.2,f.long-.2,7.95,-.5,1)
      if(garden)for(const p of [-4.55,-1.54,1.54,4.55]){const [x,z]=f.at(X(p),.4);loose(MARBLE,PLAIN,()=>k.box(f.frame(X(p),.4),.8,.8,2,2.75));figure(x,2.75,z,2.05,{ink:MARBLE,turn:122,arm:p>4})}
    }
    // Two flights of the outer stairs with their red carpet.
    both(s=>{const a=L([5.2*s,-23.3]),b=L([11.4*s,-24.2]),c=L([16.4*s,-27.2]),w=2.9;paint('#b9b2a8',PLAIN,()=>{k.stairs([...b,1.75],[...a,3],w,{solidTo:0});k.stairs([...c,.65],[...b,1.75],w,{solidTo:0});k.using({},()=>k.cone(...b,w/2,w/2,0,1.75,14))});loose('#b0443c',CLOTH,()=>{for(const [q,e,g,h] of [[a,3,b,1.75],[b,1.75,c,.65]])k.beam([q[0],e+.09,q[1]],[g[0],h+.09,g[1]],1.5,.05)})
      for(const e of [-1,1]){const A=[5.2*s,-23.3+e*w/2],B=[11.4*s,-24.2+e*(w/2)],D=[16.4*s-e*s*-.9,-27.2+e*w/2];loose('#8fb9c9',IRON,()=>{for(const [q,y,g,h] of [[A,3,B,1.75],[B,1.75,D,.65]])for(let i=0;i<8;i++){const f=v=>[q[0]+(g[0]-q[0])*v,q[1]+(g[1]-q[1])*v,y+(h-y)*v+.1],m=f(i/8),n=f((i+1)/8);k.beam(V(m[0],m[1],m[2]+.85),V(n[0],n[1],n[2]+.85),.09);k.beam(V(m[0],m[1],m[2]),V(n[0],n[1],n[2]),.09);k.beam(V(m[0],m[1],m[2]+(i%2?.85:0)),V(n[0],n[1],n[2]+(i%2?0:.85)),.06)}});loose(GOLD,PLAIN,()=>{for(const [q,y,g,h] of [[A,3,B,1.75],[B,1.75,D,.65]])for(let i=0;i<4;i++){const v=(i+.5)/4,x=V(q[0]+(g[0]-q[0])*v,q[1]+(g[1]-q[1])*v,y+(h-y)*v+.55);k.beam([x[0],x[1]-.2,x[2]],[x[0],x[1]+.2,x[2]],.17)}})}
      for(const [p,q,y] of [[5.6,-25.3,2.6],[11.6,-26,1.7],[17.6,-26,.6],[17.6,-29,.6]]){const [x,z]=L([p*s,q]);loose(MARBLE,PLAIN,()=>k.box(frame(x,z,32.3),.8,.8,.3,y+.75));figure(x,y+.75,z,1.95,{ink:MARBLE,turn:302,arm:q<-28})}})
  })
  item(['Pavilions beside the middle','Risalite neben der Mitte'],['Four columns, a balcony on gilded brackets and a triangular gable mark the ends of the central block.','Vier Säulen, ein Balkon auf vergoldeten Konsolen und ein Dreiecksgiebel bezeichnen die Enden des Mittelbaus.'],()=>both(s=>{
    const c=22.05*s,OPEN=[]
    for(const garden of [false,true]){
      const w=garden?1.75:-18.35,f=long(w,c-3.95,c+3.95,garden),u=d=>3.95+d
      for(const d of [-2.42,0,2.42]){relief(f,u(d),6.05,1.35,.85,CREST,.26);relief(f,u(d),11.4,1.2,.6,CREST,.24);OPEN.push(win(f,u(d),3.4,1.15,2.55),win(f,u(d),8.2,1.15,3,{ear:0}),win(f,u(d),12.3,1.15,1.65,{ear:0,ny:3}));if(garden){loose(WHITE,PLAIN,()=>arch(f,u(d),15.45,15.45,.5,.2,.09,8));loose(WHITE,PLAIN,()=>arch(f,u(d),15.45,15.45,.5,.2,.09,8,180,360));OPEN.push([f.at(u(d)),14.95,'ring',1,1,.24,'pane'])}else{head(f,u(d),14.4,1.75,.6,HOOD);relief(f,u(d),14.1,1.05,.6,CREST,.22)}}
      plinth(f);band(f,2,.22);for(const d of [-3.62,-1.21,1.21,3.62])rustic(f,u(d)-(Math.abs(d)>3?.33:.32),u(d)+(Math.abs(d)>3?.33:.32),2.2,7)
      for(const d of [-3.55,-1.21,1.21,3.55]){column(f,u(d),.72,.38,7.75,16.3);loose(WHITE,PLAIN,()=>{block(f,u(d)-.5,u(d)+.5,16.3,16.9,1.25)})}for(const d of [-3.6,3.6])relief(f,u(d),5.1,.75,1.9,CONSOLE,.7)
      loose(WHITE,PLAIN,()=>{block(f,-.1,f.long+.1,16.3,16.6,1);block(f,-.4,f.long+.4,17.05,17.5,1.7,-.3,1.2);block(f,-.15,f.long+.15,7.05,7.75,2.55,-.1,2.2)});loose(WALL,PLASTER,()=>block(f,0,f.long,16.6,17.05,.95));for(const d of [-2.4,0,2.4])relief(f.part(0,f.long,.95),u(d),16.58,1.4,.45,CREST,.14)
      gable(f.part(0,f.long,1.05),u(0),8.7,17.45,1.85,PEAK,.9,1.5);rail(f,0,f.long,7.75,2.4,.95);for(const e of [false,true]){const g=cross(c+(e?4.05:-4.05),garden?1.75:-20.8,garden?4.2:-18.35,e);rail(g,0,g.long,7.75,-.05,.95)}
      loose(WHITE,PLASTER,()=>block(f,.3,f.long-.3,17.5,19.1,-.05,-3));loose(WHITE,PLAIN,()=>block(f,.1,f.long-.1,19.1,19.35,.12,-3.1))
    }
    for(const e of [-1,1])for(const [a,b] of [[-18.35,-15.7],[-.95,1.75]]){const f=cross(c+e*3.95,a,b,e>0);plinth(f);rustic(f,0,f.long,2.2,7);cornice(f,16.8,17.5);band(f,7.05,.6,.2)}
    paint(WALL,PLASTER,()=>k.solid(box(c-3.95,-18.35,c+3.95,1.75),-.6,17.4,{openings:OPEN,under:false}))
  }))

  /* ---- Church wing and Zubov wing ---- */
  /** A long front across the palace: windows at the places at, richer ones between pilasters where rich says so. */
  const flank=(f,at,rich,plain)=>at.flatMap((u,i)=>{
    const o=[win(f,u,1.05,1.15,1.25,{ny:3,ear:0,foot:.14}),win(f,u,3.9,1.2,2.2,{ear:plain?0:.12})];relief(f,u,6.15,1.3,.8,CREST,.22)
    if(rich(i)&&plain){o.push(win(f,u,8.4,1.2,3.3,{kind:'round',ny:5,e:.22}),win(f,u,12.9,1.2,1.6,{ny:3}));garland(f,u,11.1,.82,.32);relief(f,u,14.6,1.2,.7,CREST,.24);head(f,u,14.95,2,.55,HOOD)}
    else{o.push(win(f,u,8.6,1.2,2.8,{ear:plain?0:.12,edge:!plain}),win(f,u,12.9,1.2,1.5,{ny:3,ear:plain?0:.12,edge:!plain}));if(!plain){head(f,u,11.75,2,.6,SCROLL);relief(f,u,11.5,1.3,.6,CREST,.24);head(f,u,14.75,2,.55,HOOD);relief(f,u,14.5,1.15,.6,CREST,.22);relief(f,u,7.85,1,.5,DROP,.18)}}
    return o
  }),dress=(f,pil=[])=>{plinth(f,1);band(f,2.95,.25);band(f,7.4,.35,.2);loose(WHITE,PLAIN,()=>block(f,0,f.long,16.1,16.6,.2));cornice(f,17.4,18.1);for(const u of pil){rustic(f,u-.55,u+.55,1,2.95);rustic(f,u-.55,u+.55,3.2,7.4);loose(WHITE,PLAIN,()=>block(f,u-.5,u+.5,7.75,8.75,.2));pilaster(f,u,.85,8.75,16.1);relief(f,u,16.65,.36,.72,CONSOLE,.24)}}
  /** The narrow front at the end of a wing: white, one row of windows. */
  const end=f=>{const c=f.long/2;dress(f,[]);rustic(f,0,c-1.2,1,7.4);rustic(f,c+1.2,f.long,1,7.4);for(const d of [-5.9,-3.15,-1.75,1.75,3.15,5.9].filter(d=>c+d>.4&&c+d<f.long-.4))pilaster(f,c+d,1.05,7.8,16.1);loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*4.5-.85,c+s*4.5+.85,7.8,16.1,.07);arch(f,c+s*4.4,2.6,5,.5,.18,.16,8)}block(f,c-1,c+1,5.7,7,.1);block(f,c-1.5,c+1.5,5.2,5.5,.3)});relief(f,c,11.55,1.25,.6,CREST,.22);head(f,c,11.8,2,.55,HAT);head(f,c,14.7,2,.5,HAT)
    return [win(f,c,.95,1.5,3.6,{kind:'round',nx:4,ny:5,e:.22,foot:0}),win(f,c,8.6,1.25,2.75),win(f,c,12.9,1.25,1.5,{ny:3})]}
  item(['Church wing','Kirchenflügel'],['The palace church of the Resurrection, built from 1745 to 1748 and consecrated on 30 July 1756. Its five gilded domes stand close together.','Die Schlosskirche der Auferstehung, von 1745 bis 1748 gebaut und am 30. Juli 1756 geweiht. Ihre fünf vergoldeten Kuppeln stehen dicht beieinander.'],()=>{
    const p0=138.3,p1=151.4,OPEN=[],court=cross(p0,-60.85,-17.4,false),outer=cross(p1,-60.85,9.5,true),n=long(-60.85,p0,p1,false),g=long(9.5,p0,p1,true),side=cross(p0,.7,9.5,false)
    const cs=Array.from({length:12},(_,i)=>court.p(-58.9+i*3.52));OPEN.push(...flank(court,cs,()=>false,false));dress(court,[.6,3.72,7.22,35.4,38.9]);OPEN.push(...flank(outer,[-58,-54.3,...Array.from({length:8},(_,i)=>-50.6+i*3.45),...Array.from({length:7},(_,i)=>-17+i*3.6)].map(outer.p),i=>i<2,true));dress(outer,[-60.2,-56.1,-52.4,9,5.2].map(outer.p));OPEN.push(...end(n))
    const garden=(f,u)=>{OPEN.push(win(f,u,3.9,1.2,2.5),win(f,u,8.4,1.2,3.4,{kind:'round',ny:5,e:.22}),win(f,u,12.9,1.2,1.7,{ny:3}));relief(f,u,6.4,1.4,.9,CREST,.26);garland(f,u,11.2,.82,.34);head(f,u,14.95,2,.6,HOOD);relief(f,u,14.65,1.3,.8,CREST,.26);relief(f,u,7.95,1.1,.35,DROP,.16)}
    for(const u of [2.6,6.3])garden(side,u);dress(side,[.55,4.45,8.2]);for(const d of [-4.4,0,4.4])garden(g,6.55+d);dress(g,[.6,12.5]);for(const d of [-2.2,2.2]){rustic(g,6.55+d-.7,6.55+d+.7,1,7.4,1);pedestal(g,6.55+d,1.25,7.75,8.75,1.15);column(g,6.55+d,.75,.42,8.75,16.4);loose(WHITE,PLAIN,()=>{block(g,6.55+d-.6,6.55+d+.6,16.4,17.4,1.25);block(g,6.55+d-.8,6.55+d+.8,17.4,18.12,1.6)})}rail(g,5.1,8,7.8,.9,.85);gable(g.part(0,g.long,.5),6.55,6.2,18.1,2,BOW,.95)
    const [a,b]=[g.part(0,3.4),g.part(9.7,13.1)];for(const f of [a,b])balustrade(f,.1,f.long-.1,18.1,{h:1.45,every:1.7,step:.55,out:-.1,pier:.75});for(const f of [court,outer,n,side])balustrade(f,.1,f.long-.1,18.1,{h:1.45,every:3.5,step:.44,out:-.1,pier:.85})
    paint(WALL,PLASTER,()=>k.solid(box(p0,-60.85,p1,9.5),-.8,18,{openings:OPEN,under:false}));hip([p0+.3,-60.5,p1-.3,-14.5],18.05,20.6,5,2,'q');hip([p0+.3,-2.8,p1-.3,9.2],18.05,20,1,5,'q');for(const [p,q] of [[142,-55],[147.6,-49],[142.4,-43],[142,-37.4],[147,-31],[142,-24.5],[147.4,-20]])stack(p,q,18.8,21.6)
    // The domes.
    const c=[144.7,-8.6],sq=(a,y,b,h)=>{const A=[[-a,-a],[a,-a],[a,a],[-a,a]],B=[[-b,-b],[b,-b],[b,b],[-b,b]];tin([0,1,2,3].map(i=>{const j=(i+1)%4;return [V(c[0]+A[i][0],c[1]+A[i][1],y),V(c[0]+A[j][0],c[1]+A[j][1],y),V(c[0]+B[j][0],c[1]+B[j][1],h),V(c[0]+B[i][0],c[1]+B[i][1],h)]}))};sq(6.6,18.05,2.4,21.4);paint(ROOF,PLAIN,()=>k.solid(box(c[0]-2.4,c[1]-2.4,c[0]+2.4,c[1]+2.4),18,21.4))
    const dome=(p,q,y,r,H,R,top)=>{
      const [x,z]=L([p,q]),d=y+H;paint(WHITE,PLASTER,()=>k.cone(x,z,r*1.12,r,y,d-.35,8));loose(GOLD,PLAIN,()=>{k.cone(x,z,r*1.45,r*1.12,y,y+H*.14,8);k.cone(x,z,r*1.22,r*1.2,y+H*.3,y+H*.34,8);k.cone(x,z,r*1.08,r*1.32,d-.6,d-.3,8);k.cone(x,z,r*1.32,r*1.4,d-.3,d,8)
        for(let i=0;i<8;i++){const a=i*Math.PI/4,at=(s,h)=>[x+Math.sin(a)*s,h,z-Math.cos(a)*s];k.beam(at(r*1.12,y+H*.36),at(r*1.02,d-.5),r*.2,r*.14);k.beam(at(r*1.62,y+.05),at(r*1.15,y+H*.32),r*.22,r*.3)}})
      loose('#39454d',GLASS,()=>{for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,o=r*.98,n=[Math.sin(a),-Math.cos(a)],e=[Math.cos(a),Math.sin(a)];k.polygon(outline('round',r*.36,H*.36).map(([s,h])=>[x+n[0]*o+e[0]*s,y+H*.44+h,z+n[1]*o+e[1]*s]))}})
      // The dome swells to a broad belt of eight flat sides, then draws in to a slender neck.
      const list=[[.62,0],[.7,.06],[.93,.36],[1,.52],[1,.68],[.93,.8],[.7,.93],[.45,1.06],[.3,1.24],[.2,1.5],[.13,1.78]],P8=list.map(([a,h])=>[a*R,d+h*R]);paint(GOLD,PLAIN,()=>k.cone(x,z,R*.6,R*.6,d,d+R*.7,8));loose(GOLD,PLAIN,()=>{for(let i=0;i<P8.length-1;i++)k.cone(x,z,P8[i][0],P8[i+1][0],P8[i][1],P8[i+1][1],8,{under:false,over:false});for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let j=1;j<8;j++){const [s,h]=P8[j],[u,v]=P8[j+1];k.beam([x+Math.sin(a)*s,h,z-Math.cos(a)*s],[x+Math.sin(a)*u,v,z-Math.cos(a)*u],R*.09,R*.07)}}
        let h=d+1.78*R;const b=R*.2;k.cone(x,z,R*.24,R*.24,h-.12,h,8);tube([[x,h-.02,z,b*.4],[x,h+b*.35,z,b*.85],[x,h+b,z,b],[x,h+b*1.65,z,b*.85],[x,h+b*2,z,b*.3]],8);h+=b*2-.05;const w=(top-h)*.3,[u,v]=[S*w,-C*w];k.beam([x,h,z],[x,top,z],.13);k.beam([x-u,h+(top-h)*.62,z-v],[x+u,h+(top-h)*.62,z+v],.13);for(const s of [-1,1])k.beam([x,h+(top-h)*.2,z],[x+s*u*.7,h+(top-h)*.45,z+s*v*.7],.08)})
    }
    dome(...c,20.6,1.75,5,2.55,35);for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){dome(c[0]+a*3.95,c[1]+b*3.75,18.9,1.35,5.1,1.95,31);paint(WHITE,PLASTER,()=>k.solid(box(c[0]+a*3.95-1.6,c[1]+b*3.75-1.6,c[0]+a*3.95+1.6,c[1]+b*3.75+1.6),18,19.1))}
  })
  item(['Zubov wing','Subow-Flügel'],['Charles Cameron decorated the rooms of this wing for Catherine II. It stands beside the Agate Rooms and the Cameron Gallery.','Charles Cameron stattete die Räume dieses Flügels für Katharina II. aus. Er steht neben den Achatzimmern und der Cameron-Galerie.'],()=>{
    const p0=-151.6,p1=-140,OPEN=[],court=cross(p1,-62.9,-17.4,true),garden=cross(p1,-.2,21.6,true),outer=cross(p0,-62.9,21.6,false),n=long(-62.9,p0,p1,false)
    OPEN.push(...flank(court,Array.from({length:12},(_,i)=>court.p(-60.9+i*3.6)),()=>false,false));dress(court,[-62.3,-59.1,-55.5,-23.2,-19.6].map(court.p));OPEN.push(...flank(garden,[3,6.6,10.2,13.8,17.4].map(garden.p),()=>false,false));dress(garden,[21,1.2].map(garden.p));OPEN.push(...flank(outer,Array.from({length:23},(_,i)=>outer.p(-60+i*3.6)),i=>i<2||i>20,true));dress(outer,[-62.3,-58.2,-54.6,17.6,21].map(outer.p));OPEN.push(...end(n))
    for(const f of [court,garden,outer,n])balustrade(f,.1,f.long-.1,18.1,{h:1.45,every:3.6,step:.44,out:-.1,pier:.85});paint(WALL,PLASTER,()=>k.solid(box(p0,-62.9,p1,21.6),-1.5,18,{openings:OPEN,under:false}));hip([p0+.3,-62.6,p1-.3,21.3],18.05,20.4,5,5,'q');cornice(long(21.6,p0,p1,true),17.4,18.1);for(let i=0;i<8;i++)stack(i%2?-143.4:-148,-56+i*10,18.7,21.5)
  })

  /* ---- Cameron Gallery, Agate Rooms, hanging garden ---- */
  /** Upright wall of rough blocks with round windows. */
  const arcade=(f,at,y0,h,w=2.1)=>at.map(u=>{loose('#c3b196',PLAIN,()=>arch(f,u,y0,y0+h-w/2,w/2,.42,.14,8));loose(WHITE,PLAIN,()=>bars(f,u,y0,w,h,4,4,true,.35));return [f.at(u),y0,'round',w,h,.35,'pane']})
  const ionic=(p,q,y0,y1,r=.36)=>{const [x,z]=L([p,q]);loose(WHITE,PLAIN,()=>{k.cone(x,z,r*1.35,r*1.15,y0,y0+.25,9);k.cone(x,z,r,r*.84,y0+.25,y1-.4,9,{under:false,over:false});k.box(frame(x,z,32.3),r*2.7,r*2.1,y1-.42,y1-.14);k.box(frame(x,z,32.3),r*2.4,r*2.4,y1-.14,y1)})}
  item(['Cameron Gallery','Cameron-Galerie'],['Charles Cameron, a Scot, built this gallery for walks in bad weather from 1784 to 1787. Bronze busts of ancient heroes and thinkers stand between its white columns.','Charles Cameron, ein Schotte, baute diese Galerie von 1784 bis 1787 für Spaziergänge bei schlechtem Wetter. Zwischen den weißen Säulen stehen Bronzebüsten antiker Helden und Denker.'],()=>{
    const p0=-150.8,p1=-135.3,q0=42.4,q1=123.7,Y=6.2,parts=[[42.4,52.7,0],[52.7,70.7,1.1],[70.7,95.6,0],[95.6,112.9,1.1],[112.9,123.7,0]]
    for(const [a,b,o] of parts){const open=[];for(const e of [false,true]){const f=cross(e?p1+o:p0-o,a,b,e),n=Math.round((b-a)/3.5),us=Array.from({length:n},(_,i)=>(i+.5)*(b-a)/n);open.push(...arcade(f,us,1.9,3.1));loose('#b5a386',PLAIN,()=>{block(f,-.05,f.long+.05,5.75,Y,.35);block(f,0,f.long,1.2,1.6,.14);for(let i=0;i<=n;i++){const u=Math.max(.5,Math.min(f.long-.5,i*(b-a)/n));for(let j=0;j<7;j++)block(f,u-.48,u+.48,1.65+j*.58,1.65+j*.58+.5,.2)}})}
      if(b>120){const f=long(q1,p0,p1,true);open.push([f.at(f.long/2),-1.2,'round',3.8,5.4,1.6,'dark']);loose('#b5a386',PLAIN,()=>{arch(f,f.long/2,-1.2,2.3,1.9,.9,.3,10);block(f,0,f.long,5.75,Y,.35)})}
      paint(TUFF,RUBBLE,()=>k.solid(box(p0-o,a,p1+o,b),-9,Y,{openings:open,under:false}))}
    sheet('#cfc8ba',[[p0,q0],[p1,q0],[p1,q1],[p0,q1]],Y+.02,PAVING)
    // The glazed hall in the middle and the colonnade around it.
    const hall=[p0+4.1,50,p1-4.1,112],open=[];for(const e of [false,true]){const f=cross(e?hall[2]:hall[0],hall[1],hall[3],e);for(let i=0;i<17;i++){const u=(i+.5)*f.long/17;loose(WHITE,PLAIN,()=>{arch(f,u,Y+.3,9.6,1.15,.16,.1,8);bars(f,u,Y+.3,2.3,4.45,4,5,true)});open.push([f.at(u),Y+.3,'round',2.3,4.45,.24,'pane'])}}for(const e of [false,true]){const f=long(e?hall[3]:hall[1],hall[0],hall[2],e);open.push([f.at(f.long/2),Y+.1,'round',2.3,4.6,.24,'pane'])}paint('#f0e9d2',PLASTER,()=>k.solid(box(...hall),Y,11.2,{openings:open,under:false}))
    for(const [a,b,o] of parts){const n=Math.round((b-a)/3.5);for(const e of [-1,1])for(let i=0;i<=n;i++){if(!o&&(i===0&&a>q0||i===n&&b<q1))continue;ionic(e<0?p0-o+.55:p1+o-.55,a+Math.max(.5,Math.min(b-a-.5,i*(b-a)/n)),Y,11.3)}for(const e of [false,true]){const f=cross(e?p1+o-.5:p0-o+.5,a,b,e);loose('#e9e6de',IRON,()=>{for(const h of [.1,1])k.beam(P(f,.2,Y+h,0),P(f,f.long-.2,Y+h,0),.08);const c=Math.round(f.long/.7);for(let i=0;i<c;i++)k.beam(P(f,(i+(i%2))*f.long/c,Y+.1,0),P(f,(i+1-(i%2))*f.long/c,Y+1,0),.05)})}
      paint(WHITE,PLASTER,()=>k.solid(box(p0-o,a,p1+o,b),11.3,12.5));for(const e of [false,true])cornice(cross(e?p1+o:p0-o,a,b,e),12.1,12.7,0,b-a,.4)
      // A gable before each part that steps forward.
      if(o)for(const e of [-1,1]){const p=e<0?p0-o-.3:p1+o+.3,f=cross(p,a,b,e>0),c=(p0+p1)/2,mid=(a+b)/2,q=[[V(p,a-.3,12.65),V(c,a-.3,12.65),V(c,mid,16.1),V(p,mid,16.1)],[V(c,b+.3,12.65),V(p,b+.3,12.65),V(p,mid,16.1),V(c,mid,16.1)]];tin(e<0?q:q.map(r=>[r[1],r[0],r[3],r[2]]));loose(WHITE,PLASTER,()=>k.polygon([P(f,-.2,12.65,-.35),P(f,f.long+.2,12.65,-.35),P(f,f.long/2,16,-.35)]));strip(f,[[-.4,12.65],[f.long/2,15.95],[f.long+.4,12.65]],.35,.15,WHITE,-.5)}}
    for(const p of [-147.6,-143.05,-138.5])for(const q of [q0+.6,q1-.55])ionic(p,q,Y,11.3);hip([p0-.4,q0-.3,p1+.4,q1+.4],12.65,16,.1,.1,'q');for(const e of [false,true]){const f=long(e?q1+.45:q0-.35,p0,p1,e);loose(WHITE,PLASTER,()=>k.polygon([P(f,-.3,12.65,-.05),P(f,f.long+.3,12.65,-.05),P(f,f.long/2,15.95,-.05)]));strip(f,[[-.5,12.6],[f.long/2,15.95],[f.long+.5,12.6]],.35,.3);cornice(long(e?q1:q0,p0,p1,e),12.1,12.7,0,f.long,.4)}
    for(let i=0;i<14;i++)for(const p of [p0+1.7,p1-1.7]){const [x,z]=L([p,q0+3+i*5.8]);loose(MARBLE,PLAIN,()=>k.cone(x,z,.24,.2,Y,Y+1.2,6));loose('#4d5a4a',PLAIN,()=>{k.cone(x,z,.2,.13,Y+1.2,Y+1.5,6);k.cone(x,z,.13,.15,Y+1.5,Y+1.75,6);k.cone(x,z,.15,.05,Y+1.75,Y+1.9,6)})}
    // The great stairs to the pond: two curved flights, then one broad one between walls with Hercules and Flora.
    const c=(p0+p1)/2;const F3=long(q1+1.6,c-3.4,c+3.4,true);loose('#b5a386',PLAIN,()=>arch(F3,3.4,-1.2,2,1.7,.8,.25,10));paint(TUFF,RUBBLE,()=>k.solid(box(c-3.4,q1-.2,c+3.4,q1+1.6),-9,Y,{openings:[[F3.at(3.4),-1.15,'round',3.4,4.85,1,'dark']],under:false}));for(const s of [-1,1]){const pts=Array.from({length:7},(_,i)=>{const a=i/6*Math.PI/2;return [c+s*(3+Math.sin(a)*3.6),q1+1+ (1-Math.cos(a))*6.6+Math.sin(a)*.8,Y-i*1.23]});for(let i=0;i<6;i++){paint('#b9aa92',PLAIN,()=>k.stairs([...L(pts[i+1]),pts[i+1][2]],[...L(pts[i]),pts[i][2]],2.6,{solidTo:-9}));for(const o of [-1.3,1.3])loose('#e9e6de',IRON,()=>{const g=j=>{const [p,q,y]=pts[j],[a,b]=pts[Math.min(6,j+1)],[d,e]=pts[Math.max(0,j-1)],l=Math.hypot(a-d,b-e);return V(p-(b-e)/l*o,q+(a-d)/l*o,y+1)};k.beam(g(i),g(i+1),.09);for(const j of [i,i+1]){const v=g(j);k.beam(v,[v[0],v[1]-1,v[2]],.07)}})}}
    paint('#b9aa92',PLAIN,()=>k.stairs([...L([c,q1+25]),-6.4],[...L([c,q1+10]),-1.2],12,{solidTo:-9}));paint(TUFF,ASHLAR,()=>k.solid(box(c-6,q1+1,c+6,q1+10.1),-9,-1.2,{under:false}));for(const s of [-1,1]){paint(TUFF,ASHLAR,()=>k.solid(box(...(s>0?[c+6,q1,c+8,q1+25.5]:[c-8,q1,c-6,q1+25.5])),-9,-.6,{under:false}));const [x,z]=L([c+s*7,q1+23.8]);loose('#c9bda6',PLAIN,()=>k.box(frame(x,z,32.3),2.4,3.2,-.6,-.2));figure(x,-.2,z,3.3,{ink:'#3f463f',turn:122,arm:s>0})}
  })
  item(['Agate Rooms','Achatzimmer'],['Cameron’s bath house for Catherine II. Two rooms on its upper floor are lined with dark red jasper, then called meat agate. A hanging garden joins it to the palace.','Camerons Badehaus für Katharina II. Zwei Räume im Obergeschoss sind mit dunkelrotem Jaspis verkleidet, den man damals Fleischachat nannte. Ein hängender Garten verbindet es mit dem Schloss.'],()=>{
    const p0=-117.8,p1=-98.6,q0=21.4,q1=48.7,open=[],low=[],fs=[cross(p1,q0,q1,true),long(q1,p0,p1,true),long(q0,p0,p1,false),cross(p0,q0,q1,false)]
    fs.forEach((f,n)=>{const c=Math.round(f.long/3.9);for(let i=0;i<c;i++){const u=(i+.5)*f.long/c;if(n===3&&Math.abs(u-f.long/2)<5)continue;if(n<3)low.push(...arcade(f,[u],2.2,2.5,1.5));if(i%2===1||c<6&&i===2)open.push(win(f,u,7.3,1.5,3.4,{ear:0,edge:false}));else{open.push([f.at(u),7.4,'round',1.4,3,.45,'stone']);loose('#a5523f',PLAIN,()=>{k.polygon(outline('round',1.36,2.96).map(([a,b])=>P(f,u+a,7.42+b,-.43)))});relief(f,u,11.35,1,.95,MASK,.08,'#c9694f');const [x,z]=f.at(u,-.12);figure(x,7.45,z,2.1,{ink:'#5b6455',turn:f.turn-90})}}loose('#b5a386',PLAIN,()=>block(f,-.05,f.long+.05,5.7,6.2,.3));cornice(f,12.6,13.5,0,f.long,.55);band(f,11,.18,.12)})
    paint(TUFF,RUBBLE,()=>k.solid(box(p0,q0,p1,q1),-6,6,{openings:low,under:false}));paint('#ecd09a',PLASTER,()=>k.solid(box(p0,q0,p1,q1),5.9,13.4,{openings:open}));hip([p0-.4,q0-.4,p1+.4,q1+.4],13.5,15.6,8,8,'q','#9dbcaa');for(const q of [28,42])stack(-108,q,14.5,17,1.4)
    // Round porch towards the hanging garden.
    const [x,z]=L([p0+.4,35]);for(let i=0;i<6;i++){const a=(18+i*28.8)/57.3;ionic(p0+.4-Math.sin(a)*4.4,35+Math.cos(a)*4.4,6.1,11.6)}loose(WHITE,PLASTER,()=>k.cone(x,z,4.9,4.9,11.6,12.7,28));loose(ROOF,PLAIN,()=>{k.cone(x,z,5.2,4.4,12.7,13.4,28);k.cone(x,z,4.4,3,13.4,14.4,28);k.cone(x,z,3,.1,14.4,15,28)});paint(STONE,PLAIN,()=>k.cone(x,z,5.2,5.2,-3,6.1,28))
    // Hanging garden on its arches.
    const g=long(48.7,-135.3,p0,true),deck=[[-140,21.4],[p0,21.4],[p0,48.7],[-135.3,48.7],[-135.3,42.4],[-140,42.4]];paint(TUFF,RUBBLE,()=>k.solid(ring(deck),-6,6.05,{openings:arcade(g,[2.4,6.6,10.8,15],1.2,3.6,2.6),under:false}));sheet(LAWN,[[-138,26],[-122,26],[-120.8,32],[-121,41],[-126,43.4],[-133,42]],6.12);sheet('#cbb9a2',deck,6.08,PLAIN);for(const f of [g,long(21.4,-140,p0,false)]){loose('#b5a386',PLAIN,()=>block(f,0,f.long,5.7,6.1,.25));balustrade(f,.1,f.long-.1,6.08,{h:1,every:3.2,step:.4,out:-.1})}
    for(let i=0;i<9;i++){const [x,z]=L([-136+i*1.7,28+(i*37%13)]);t.tree(x,z,{y:6,h:2.6+roll(),kind:'bush'})}
  })

  /* ---- Court with its low curved wings and the Golden Gate ---- */
  item(['Circumferences','Zirkumferenzen'],['Low curved wings for kitchens and guests close the great court towards the town.','Niedrige gebogene Flügel für Küchen und Gäste schließen den großen Hof zur Stadt ab.'],()=>{
    const RINGS=[[[-133.3,-67.7],[-118.8,-67.7],[-118.8,-124.8],[-81.9,-124.1],[-81,-133.3],[-77.6,-141.6],[-71.3,-151.5],[-63.3,-159],[-54.1,-164.3],[-45.3,-167],[-17.5,-167.4],[-17.7,-181],[-45.4,-180.6],[-54.2,-177.5],[-66.6,-172.5],[-78.5,-163.7],[-87.5,-151.8],[-93.3,-137.8],[-133.3,-138]],[[134.6,-138.6],[93.3,-138.7],[88.1,-149.6],[79.6,-160.8],[68.6,-169.7],[55.9,-175.8],[46.7,-180.1],[19,-180.7],[18.7,-167.6],[45,-167],[53,-164.8],[62.4,-160],[70.8,-152.7],[77.1,-143.4],[81.5,-134],[81.4,-122.4],[120.2,-122.3],[120,-65.4],[134.3,-65.3]]]
    for(const r of RINGS){const R=ring(r),open=[];for(const f of facesOf(R)){const n=f.long>20?Math.round(f.long/4.4):Math.max(1,Math.floor(f.long/4));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;open.push(win(f,u,1.7,1.25,2.2,{nx:2,ny:3,ear:0,foot:.12,edge:false}));const [a,b]=back(...f.at(u,1.5));if(Math.hypot(a,b+70)<112)relief(f,u,3.95,1.4,.55,CREST,.2)}
        loose(STONE,ASHLAR,()=>block(f,-.1,f.long+.1,-.6,1.1,.12));loose(WHITE,PLAIN,()=>block(f,0,f.long,4.7,4.9,.14));cornice(f,5.2,5.8,0,f.long,.42);for(const u of f.long>7&&f.long<20?[.45,f.long-.45]:[]){rustic(f,u-.4,u+.4,1.1,4.7,.14)}loose(WHITE,PLAIN,()=>{const c=Math.max(1,Math.round(f.long/4.2));block(f,0,f.long,6.75,6.95,.05,-.3);for(let i=0;i<=c;i++){const u=Math.max(.45,Math.min(f.long-.45,i*f.long/c));block(f,u-.45,u+.45,5.8,7.05,.1,-.35)}for(let i=0;i<(f.long-1)/1.2;i++){const [x,z]=f.at(i*1.2+.8,-.12);k.cone(x,z,.13,.09,5.8,6.75,4,{under:false,over:false})}})}
      paint(WALL,PLASTER,()=>k.solid(R,-.8,5.75,{openings:open,under:false}));for(let i=0;i<9;i++){const e=facesOf(R).filter(f=>f.long>12),f=e[i%e.length],[x,z]=f.at(f.long*(.25+(i%3)*.25),-4.5),[p,q]=back(x,z);if(within(r,p,q))stack(p,q,5.7,8.6,1.4)}
      k.using({ink:ROOF,kind:PLAIN,loose:true},()=>k.lid(R,6.2))}
  })
  // Level pieces with the ground a little below them.
  const flat=(ink,p0,q0,p1,q1,up=.05,kind=CLOTH,e=8)=>k.using({ink,kind,loose:true},()=>{const n=Math.max(1,Math.round((p1-p0)/e)),c=Math.max(1,Math.round((q1-q0)/e)),y=(p,q)=>ground(...L([p,q]))+.12+up;for(let i=0;i<n;i++)for(let j=0;j<c;j++){const a=p0+(p1-p0)*i/n,b=p0+(p1-p0)*(i+1)/n,d=q0+(q1-q0)*j/c,g=q0+(q1-q0)*(j+1)/c;k.quad(V(a,g,y(a,g)),V(b,g,y(b,g)),V(b,d,y(b,d)),V(a,d,y(a,d)))}})
  /** A gate of wrought iron with gilded leaves between two pillars at the places -w and w of the face around c. */
  function gate(f,c,w,big){
    const Y=COURT,IR='#2d3236',e=big?1:.62,bar=(l,b=.07,ink=IR)=>loose(ink,IRON,()=>{for(let i=0;i<l.length-1;i++)k.beam(P(f,c+l[i][0],l[i][1],0),P(f,c+l[i+1][0],l[i+1][1],0),b)})
    // An S of iron with gilded leaves along it: two spirals that meet.
    const curl=(u,y,r,s,v,b=.07)=>{const half=(d,ink)=>Array.from({length:9},(_,i)=>{const a=i/8*5.4,q=r*(.52-i*.046);return [c+u+d*s*(r*.02+Math.sin(a)*q),y+d*v*(r*.52-Math.cos(a)*q)]});for(const d of [1,-1]){const l=half(d);ribbon(f,l.slice(0,7),b*1.4,GOLD);ribbon(f,l.slice(6),b*1.1,IR);loose(GOLD,PLAIN,()=>{for(const i of [1,3,5]){const [p,q]=l[i],[g,h]=l[i+1],e=Math.hypot(g-p,h-q)||1,n=[(h-q)/e*d*s*v,-(g-p)/e*d*s*v],w=r*.13,m=P(f,p+n[0]*r*.34+(g-p)*.7,q+n[1]*r*.34+(h-q)*.7,.05),A=P(f,p-(g-p)/e*w,q-(h-q)/e*w,.05),B=P(f,p+(g-p)/e*w,q+(h-q)/e*w,.05);k.polygon([A,B,m]);k.polygon([B,A,m])}})}}
    const a=big?2.55:1.5,h=big?4.9:3.3,z=big?1.05:.8,top=u=>h-.15+z*Math.sqrt(Math.max(0,1-(u/a)**2))
    for(const s of [-1,1]){
      bar([[s*a,Y],[s*a,h]],.2);bar([[s*a,h],[s*w,h]],.16);bar([[s*(w-.15),Y],[s*(w-.15),h]],.1);for(const y of [Y+.2,Y+1.5*e])bar([[0,y],[s*w,y]],.09);bar([[s*.06,Y+.1],[s*.06,top(0)]],.09)
      const m=(a+w)/2,b=(w-a)/2-.12;if(b>.4)for(let i=0;i<4;i++)for(const d of [1,-1])curl(s*m+d*b*.48,Y+.72+i*1.12,b*.62,d,i%2?1:-1)
      for(const [u,y,r,v,o] of [[.55,.8,.62,1,1],[1.35,.8,.62,1,-1],[2.1,.8,.62,1,1],[.55,2.1,.62,-1,1],[1.35,2.2,.85,1,1],[2.1,2.15,.66,-1,-1],[.5,3.4,.72,1,-1],[1.25,3.65,.85,-1,1],[2.05,3.4,.7,1,1],[.5,4.65,.6,-1,1],[1.2,4.75,.5,1,-1]].filter((_,i)=>big||i%3!==1))curl(s*u*a/2.55,Y+y*e,r*e,s*o,v)
      // The piece above the gate rises in curves to the crown.
      const T=h;bar([[w,.75],[w*.86,1.1],[w*.62,1.05],[w*.54,1.75],[w*.34,2.1],[w*.2,2.95],[0,3.2]].map(([u,y])=>[s*u,T+y*e]),.08);for(const [u,y,r,v,o] of [[.84,.55,.55,1,1],[.68,.62,.55,-1,-1],[.54,1.2,.6,1,1],[.4,1.7,.6,-1,1],[.28,2.35,.5,1,1],[.9,1.25,.42,-1,1],[.58,1.95,.42,1,-1],[.34,2.75,.42,-1,1]].slice(big?0:3))curl(s*u*w,T+y*e,r*e,s*o,v,.08)
    }
    bar(Array.from({length:11},(_,i)=>{const u=-a+i*a/5;return [u,top(u)]}),.17)
    loose(GOLD,PLAIN,()=>{
      // Double eagle with spread wings, and a crown above.
      const y=h+1.3*e,g=.95*e,both=l=>{const q=l.map(([u,v])=>P(f,c+u*g,y+v*g*1.35,.05));k.polygon(q);k.polygon(q.reverse())};for(const s of [-1,1])for(const l of [[[.12,.42],[.3,.5],[.42,.12]],[[.12,.5],[.42,.12],[.64,.24],[.3,.62]],[[.2,.6],[.64,.24],[.84,.4],[.36,.7]],[[.26,.64],[.84,.4],[1,.64],[.92,.9],[.56,.8]],[[.02,.66],[.16,.6],[.26,.84],[.12,.88]],[[.12,.84],[.26,.84],[.44,.9],[.24,1]],[[0,0],[.2,-.08],[.12,.24],[0,.3]]])both(l.map(([u,v])=>[u*s,v]));tube([[...P(f,c,y+.2*g,0),.08*g],[...P(f,c,y+.5*g,0),.24*g],[...P(f,c,y+.75*g,0),.24*g],[...P(f,c,y+.95*g,0),.1*g]],7)
      const [x,,q]=P(f,c,0,0),t=h+3.25*e;k.cone(x,q,.34*e,.42*e,t,t+.2*e,8);for(const s of [-1,-.4,.4,1])k.beam(P(f,c+s*.36*e,t+.2*e,0),P(f,c+s*.5*e,t+.55*e,0),.07),k.beam(P(f,c+s*.5*e,t+.55*e,0),P(f,c,t+.75*e,0),.06);k.beam([x,t+.7*e,q],[x,t+1.15*e,q],.07);k.beam(P(f,c-.13*e,t+.98*e,0),P(f,c+.13*e,t+.98*e,0),.06)
    })
  }
  /** Striped round column of the gates. */
  const striped=(x,z,r,y0,y1)=>{const n=Math.round((y1-y0-.5)/.46),h=(y1-y0-.5)/n;paint(WALL,PLASTER,()=>k.cone(x,z,r,r,y0,y1,10));loose(GOLD,PLAIN,()=>{k.cone(x,z,r*1.3,r*1.1,y0,y0+.22,10);k.cone(x,z,r*1.1,r*1.35,y1-.28,y1,10)});loose(WHITE,PLASTER,()=>{for(let i=1;i<n;i+=2)k.cone(x,z,r*1.08,r*1.08,y0+.22+i*h,y0+.22+(i+1)*h,10)})}
  /** Pillar of the gates with four columns under two crossing gables. */
  const pillar=([x,z],turn,w,h)=>{const g=frame(x,z,turn),at=(a,b)=>{const c=Math.cos(turn/57.29578),s=Math.sin(turn/57.29578);return [x+a*s+b*c,z-a*c+b*s]},r=w*.17,o=w/2-r,y=COURT;paint(WALL,PLASTER,()=>k.box(g,w*.72,w*.72,y-.5,h));paint(STONE,PLAIN,()=>k.box(g,w*1.04,w*1.04,y-.5,y+.35));for(const a of [-o,o])for(const b of [-o,o])striped(...at(a,b),r,y+.35,h)
    loose(WHITE,PLAIN,()=>{k.box(g,w*1.02,w*1.02,h,h+.22);k.box(g,w*1.02,w*1.02,h+.72,h+.9);k.box(g,w*1.24,w*1.24,h+.9,h+1.1)});loose(WALL,PLAIN,()=>k.box(g,w,w,h+.22,h+.72));loose(WHITE,PLAIN,()=>{for(let i=0;i<4;i++){const e=turn+i*90;for(const b of [-.42,.42]){const c=Math.cos(e/57.29578),s=Math.sin(e/57.29578),u=w*.51,v=b*w;k.box(frame(x+v*s+u*c,z-v*c+u*s,e),.3,.1,h+.22,h+.72)}}
      const t=h+1.1,l=t+w*.36,a=w*.66,c=[[-a,-a],[a,-a],[a,a],[-a,a]].map(([p,q])=>[at(p,q),t]),V3=([[p,q],y])=>[p,y,q],O=V3([[x,z],l]);for(let i=0;i<4;i++){const A=V3(c[i]),B=V3(c[(i+1)%4]),M=[(A[0]+B[0])/2,l,(A[2]+B[2])/2];for(const tri of [[A,B,M],[A,M,O],[M,B,O]]){k.polygon(tri);k.polygon([...tri].reverse())}}})}
  item(['Golden Gate','Goldenes Tor'],['The main gate of wrought and gilded iron by Chevakinsky and Rastrelli, made between 1748 and 1756. It carries the double eagle under a crown.','Das Haupttor aus geschmiedetem und vergoldetem Eisen von Tschewakinski und Rastrelli, zwischen 1748 und 1756 geschaffen. Es trägt den Doppeladler unter einer Krone.'],()=>{
    const f=long(-179.6,-17.7,19,false),X=p=>f.p(p),c=.6;gate(f,X(c),4.7,true)
    for(const s of [-1,1]){pillar(L([c+s*6.1,-179.6]),32.3,2.7,5.9);const [x,z]=L([c+s*11.2,-179.6]),g=frame(x,z,32.3);paint(WALL,PLASTER,()=>k.box(g,1.3,1.3,0,4.6));loose(WHITE,PLASTER,()=>{for(let i=0;i<5;i++)k.box(g,1.38,1.38,1.1+i*.8,1.5+i*.8);k.box(g,1.8,1.8,4.6,4.95)})
      const [a,b]=[X(c+s*7.6),X(c+s*10.5)].sort((u,v)=>u-v),d=[X(c+s*11.9),X(s>0?18.8:-17.6)].sort((u,v)=>u-v);for(const [u,v,h] of [[a,b,3.6],[...d,3.2]]){const m=(u+v)/2,w=(v-u)/2;loose('#2d3236',IRON,()=>{for(const y of [.85,1.9,COURT+h])k.beam(P(f,u,y,0),P(f,v,y,0),.1);const n=Math.round((v-u)/.42);for(let i=0;i<=n;i++)k.beam(P(f,u+(v-u)*i/n,.75,0),P(f,u+(v-u)*i/n,COURT+h,0),.05);if(h>3.5)for(let i=0;i<8;i++){const q=j=>P(f,m+Math.cos(j*Math.PI/8)*w,COURT+h+Math.sin(j*Math.PI/8)*.8,0);k.beam(q(i+1),q(i),.1)}});loose(GOLD,PLAIN,()=>{for(let i=0;i<4;i++)relief(f,u+(v-u)*(i+.5)/4,2.5,.42,.9,MASK,.06,GOLD)})}
      const [p,q]=L([c+s*8.2,-182.2]);loose(WHITE,PLAIN,()=>k.box(frame(p,q,32.3),1.2,1.2,COURT-.1,COURT+.9));t.tree(p,q,{y:COURT+.7,h:2.1,kind:'crown',ink:'#48653a'})}
    // Smaller gates of the same kind beside the ends of the wings.
    for(const [a,b] of [[[-133.6,-68.4],[-140.6,-64.2]],[[139.6,-62],[134.4,-66.6]]]){const g=F(a,b);gate(g,g.long/2,g.long/2-1.15,false);for(const u of [.55,g.long-.55])pillar(g.at(u),g.turn,1.5,4.1)}
    flat(SOIL,-17.6,-181.7,18.8,-178.6,.04,PLAIN);flat(SOIL,-60,-196,62,-181.6,.06,PLAIN);flat(SOIL,-4,-214,4.5,-196,.07,PLAIN);flat(SOIL,-4,-425,4.5,-225,.07,PLAIN,20);const [x,z]=L([.3,-219.5]);paint('#bdb3a4',PLAIN,()=>k.box(frame(x,z,32.3),8,12,-.2,COURT+.1))
  })

  /* ---- Lyceum ---- */
  item(['Lyceum','Lyzeum'],['Alexander I opened the school in this wing in 1811. Alexander Pushkin belonged to its first class. An arch leads over the street to the church wing.','Alexander I. eröffnete 1811 in diesem Flügel die Schule. Alexander Puschkin gehörte zu ihrem ersten Jahrgang. Ein Bogen führt über die Straße zum Kirchenflügel.'],()=>{
    const INK='#e8c0a4',r=[[185.5,-7.7],[186.1,-45.7],[185.7,-76],[183.5,-79.6],[180,-81],[176,-80.4],[173.2,-77.2],[172.8,-25.6],[173,-8.1],[175.3,-5.1],[179,-3.8],[183,-5]],R=ring(r),open=[],pane=(f,u,y,w,h)=>{loose(WHITE,PLAIN,()=>{block(f,u-w/2-.2,u+w/2+.2,y-.2,y,.12);block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.22,.1);plate(f,u-.04,u+.04,y,y+h,-.16);plate(f,u-w/2,u+w/2,y+h*.6,y+h*.6+.07,-.16)});return [f.at(u),y,'rect',w,h,.22,'pane']}
    for(const f of facesOf(R)){const n=Math.max(f.long>3?1:0,Math.round(f.long/3.5));for(let i=0;i<n;i++)for(const [y,h] of [[1.6,1.7],[5,2],[8.8,2.6],[13.2,1.7]])open.push(pane(f,(i+.5)*f.long/n,y,1.2,h));band(f,4.1,.3);cornice(f,16.3,17.2);if(f.long>30)for(let i=0;i<=n;i+=4)loose(WHITE,PLAIN,()=>{const u=Math.max(.5,Math.min(f.long-.5,i*f.long/n));block(f,u-.4,u+.4,4.4,16.3,.12)})}
    paint(INK,PLASTER,()=>k.solid(R,-.8,17,{openings:open,under:false}));k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...L([179.4,-42.5]),32.3-90),1,1,17,.1));hip([173.5,-76,185.4,-9],17.15,19.6,5,5,'q');for(let i=0;i<6;i++)stack(i%2?177:182,-68+i*11,18,20.6,1.3)
    const up=[];for(const g of [false,true]){const f=long(g?-20.9:-25.1,151.3,173,g),X=p=>f.p(p);for(const p of [155,158.5,162,165.5,169])for(const [y,h] of [[8.8,2.6],[13.2,1.6]])up.push(pane(f,X(p),y,1.2,h));cornice(f,16.3,17.2);band(f,7.6,.3);loose(WHITE,PLAIN,()=>{arch(f,X(162),.6,4.2,2.6,.4,.12,12);for(const e of [-1,1])arch(f,X(162+e*6),.6,2.7,.9,.25,.1,8)});loose(INK,PLASTER,()=>{for(let i=0;i<12;i++){const u=-2.6+i*5.2/12,v=u+5.2/12,h=e=>4.2+Math.sqrt(Math.max(0,2.6*2.6-e*e));k.quad(P(f,X(162)+u,h(u),0),P(f,X(162)+v,h(v),0),P(f,X(162)+v,7.05,0),P(f,X(162)+u,7.05,0))}});loose('#5b4a42',PLAIN,()=>{for(const e of [-1,1])k.polygon(outline('round',1.8,3).map(([a,b])=>P(f,X(162+e*6)+a,.6+b,.03)))})}
    paint(INK,PLASTER,()=>{k.solid(box(151.3,-25.1,159.4,-20.9),-.6,7.1,{under:false});k.solid(box(164.6,-25.1,173,-20.9),-.6,7.1,{under:false});k.solid(box(151.3,-25.1,173,-20.9),7,17,{openings:up})});hip([151.5,-25.4,173.5,-20.6],17.1,18.6,0,0)
  })

  /* ---- Court and gardens ---- */
  item(['Great court','Großer Hof'],['Guards and carriages came through this court. Lawns with flower beds lie on both sides of the drive.','Durch diesen Hof kamen Wachen und Kutschen. Beiderseits der Auffahrt liegen Rasenflächen mit Blumenbeeten.'],()=>{
    const r=[[-139.9,-15.9],[-139.9,-62],[-118.8,-68],[-118.8,-124],[-82,-124],[-77.6,-141.6],[-63.3,-159],[-45.3,-167],[-17.5,-180],[19,-180],[45,-167],[62.4,-160],[77.1,-143.4],[81.5,-122.4],[120,-122.4],[120,-65.4],[138.2,-61],[138.2,-15.9]];sheet(SOIL,r,COURT+.02,PLAIN)
    const half=[[7,-46],[62,-46],[62,-95],[50,-122],[30,-140],[7,-148]];both(s=>{const g=half.map(([p,q])=>[(p+(s<0?-.6:.6)*s)*s,q]);sheet(LAWN,g,COURT+.07);sheet(LAWN,[[70*s,-46],[112*s,-46],[112*s,-112],[70*s,-112]],COURT+.07)
      // White tubs with clipped trees and bowls of pink flowers along the drive and before the palace.
      const tub=(p,q,i)=>{const [x,z]=L([p,q]);loose(WHITE,PLAIN,()=>k.box(frame(x,z,32.3),i%2?.7:1,i%2?.7:1,COURT,COURT+(i%2?.4:.8)));if(i%2)t.tree(x,z,{y:COURT+.3,h:.9,kind:'bush',ink:'#cf5f7f'});else t.tree(x,z,{y:COURT+.6,h:2.5,kind:i%4?'cypress':'crown',ink:'#48653a'})};for(let i=0;i<14;i++)tub(s*6.6+.3,-44-i*8.1,i);for(let i=0;i<9;i++)tub((22+i*5)*s,-30.5,i)})
    // Steps before the doors of the wings.
    for(const [a,b] of [[-49.7,8],[49.7,8],[-107.5,5],[106.5,5]])loose('#b9b2a8',PLAIN,()=>{for(let i=0;i<7;i++)k.solid(box(a-b-1.4+i*.1,-23.4+i*.42,a+b+1.4-i*.1,-17.2),0,.85+i*.18,{under:false})})
  })
  item(['Old Garden','Alter Garten'],['Jan Roosen and Johann Vocht laid out the formal garden in the 1720s. Its marble statues are by Venetian sculptors of the time of Peter the Great.','Jan Roosen und Johann Vocht legten den Formalgarten in den 1720er-Jahren an. Seine Marmorstatuen stammen von venezianischen Bildhauern der Zeit Peters des Großen.'],()=>{
    flat(LAWN,-98,3.4,138,14.4,.1);flat(SOIL,-96,17.6,152,19.4,.04,PLAIN);flat(SOIL,-3.6,17.6,3.6,344,.06,PLAIN);for(const [a,b] of [[51,55],[60,62],[92,94],[98.5,104],[150,155],[164.5,178]])flat(SOIL,-96,a,95,b,.04,PLAIN)
    loose('#c9c0b2',PLAIN,()=>{for(let i=0;i<8;i++)k.solid(box(-5.6,14.2+i*.42,5.6,14.7+i*.42),-.5,2.02-i*.15,{under:false})});for(const s of [-1,1])for(const [p,q] of [[6.4,14],[6.4,18],[24,18.4],[44,18.4]]){const [x,z]=L([p*s,q]),y=ground(x,z)+.1;loose(MARBLE,PLAIN,()=>k.box(frame(x,z,32.3),.9,.9,y-.3,y+1.2));figure(x,y+1.2,z,2,{ink:MARBLE,turn:122,arm:p>30})}
    both(s=>{
      // Scrolls of lawn on gravel.
      const B=(ink,p0,q0,p1,q1,up,kind)=>flat(ink,Math.min(p0*s,p1*s),q0,Math.max(p0*s,p1*s),q1,up,kind,12);B('#ad7b6b',5.6,20.4,44.7,50.3,.06,PLAIN);for(const [a,b,c,d] of [[5.6,20.4,44.7,21.6],[5.6,49.1,44.7,50.3],[5.6,21.6,6.6,49.1],[43.7,21.6,44.7,49.1]])B(LAWN,a,b,c,d,.1)
      const curl=(p,q,r,a,v,turns=1.55)=>loose(LAWN,CLOTH,()=>{let o=null;for(let i=0;i<=26;i++){const h=a+v*i/26*turns*6.2832,e=r*(1-i/31),w=.6*(1-i/48),b=[e-w,e+w].map(e=>{const c=[s*(p+Math.cos(h)*e),q+Math.sin(h)*e];return V(...c,ground(...L(c))+.26)});if(o){const n=[o[0],o[1],b[1],b[0]];k.quad(...(v*s>0?n.reverse():n))}o=b}});for(const q of [27.2,43.6])for(const p of [11.2,38.8]){const v=q<35?1:-1,e=p<20?1:-1;curl(p,q,4.1,p<20?0:Math.PI,e*v);curl(p+e*9,q-v*1.3,2.7,p<20?Math.PI:0,-e*v,1.2)}loose('#d8c08a',CLOTH,()=>{for(const [p,q] of [[25,35.3],[14,35.3],[36,35.3]])k.lid(ccw(Array.from({length:16},(_,i)=>L([s*(p+Math.cos(i*.3927)*(p===25?2.6:1.5)),q+Math.sin(i*.3927)*(p===25?2.6:1.5)]))),ground(...L([p*s,q]))+.2)})
      for(const [p,q,h] of [[7.4,23,4.6],[43,23,4.6],[7.4,47.5,4.6],[43,47.5,4.6]]){const [x,z]=L([p*s,q]);t.tree(x,z,{h,kind:'cypress',ink:'#35502f'})}
      // Lawns, groves behind hedges and the mirror ponds.
      B(LAWN,1.9*3,55.4,93,59,.08);B(LAWN,5.2,62,44.7,91.5,.08);B(LAWN,47.6,20,89,50,.08);B(LAWN,47.6,61,89,91.4,.08);B(LAWN,5,94.4,93,98,.08);const hedge=(p0,q0,p1,q1,h=2.6,w=1.2)=>loose(HEDGE,LEAVES,()=>{const n=Math.max(1,Math.round(Math.hypot(p1-p0,q1-q0)/8));for(let i=0;i<n;i++){const v=e=>{const c=[s*(p0+(p1-p0)*e),q0+(q1-q0)*e];return V(...c,ground(...L(c))+h/2)};k.beam(v(i/n),v((i+1)/n),w,h)}})
      for(const [a,b] of [[20,50],[61,91.4]])for(const e of [[47.6,a,66,a],[71,a,89,a],[47.6,b,66,b],[71,b,89,b],[47.6,a,47.6,b],[89,a,89,b]])hedge(...e);for(const [a,b] of [[20,50],[61,91.4]])for(let i=0;i<28;i++){const [x,z]=L([s*(50+roll()*36),a+3+roll()*(b-a-6)]);t.tree(x,z,{h:8+roll()*5,kind:'crown'})}
      for(let i=0;i<26;i++){const [x,z]=L([s*(9+roll()*32),65+roll()*24]);if(roll()<.7)t.tree(x,z,{h:9+roll()*6,kind:'crown'})}
      for(const p of [92,97])for(let q=62;q<346;q+=7.4){if(Math.abs(q-100)<4||Math.abs(q-170)<7||Math.abs(q-289)<4)continue;const [x,z]=L([p*s,q]);t.tree(x,z,{h:8.5+roll(),kind:'crown',ink:'#5d7f3c'})}
      // Lower garden: two diagonal alleys to the Hermitage canal between hedges.
      B(LAWN,5.6,215,59,286,.08);B(LAWN,62,181,92,344,.08);B(LAWN,6,292,60,344,.08);B(SOIL,3,287,92,291,.09,PLAIN);hedge(5.6,216,5.6,284);hedge(5.6,293,5.6,342);hedge(98,181,98,284);hedge(130,181,130,340);for(let i=0;i<72;i++){const p=9+roll()*82,q=182+roll()*160;if(Math.abs(q-289)<5||q<216&&p<45)continue;const [x,z]=L([p*s,q]);t.tree(x,z,{h:13+roll()*7,kind:roll()<.15?'spruce':'crown'})}
    })
    BASINS.forEach(r=>{k.water(ring(r),-2.62);loose('#cbc3b4',PLAIN,()=>r.forEach((a,i)=>{const b=r[(i+1)%r.length];k.beam(V(...a,-2.75),V(...b,-2.75),.7,1.2)}))});k.water(ring(CANAL),LAKE);for(const l of [[0,1],[2,3]])loose('#a99b88',RUBBLE,()=>k.beam(V(...CANAL[l[0]],-6.6),V(...CANAL[l[1]],-6.6),.6,2.2));for(const p of [-94,0,94]){const a=V(p,353.4,-5.4),b=V(p,362.4,-5.4);paint('#bdb3a4',PLAIN,()=>k.beam(a,b,4.4,.4));for(const e of [-2.1,2.1])loose(WHITE,PLAIN,()=>k.beam(V(p+e,353.4,-4.5),V(p+e,362.4,-4.5),.14,.9))}
    // Upper Bath at the second mirror pond.
    const b=box(77.9,122.5,88.4,140),o=[];for(const g of facesOf(b)){const n=Math.round(g.long/3.4);for(let i=0;i<n;i++)o.push(win(g,(i+.5)*g.long/n,-.6,1.2,2.6,{ear:0,edge:false}));cornice(g,3.6,4.3)}paint('#eed68c',PLASTER,()=>k.solid(b,-3.4,4.2,{openings:o,under:false}));hip([77.6,122.2,88.7,140.3],4.3,6.4,4,4,'q')
    // Own garden beside the Cameron Gallery.
    for(let i=0;i<34;i++){const [x,z]=L([i%2?-104-roll()*3:-130.5,60+i*2.6]);t.tree(x,z,{h:1.6+roll()*1.4,kind:'bush',ink:['#6d8a3f','#a65a6e','#58793a'][i%3]})}for(const [p,q] of [[-112,66],[-118,60],[-124,74],[-111,120]]){const [x,z]=L([p,q]);t.tree(x,z,{h:6.5,kind:'cypress',ink:'#33502f'})}
    k.water(ring(GREAT),LAKE);for(const r of [...NEW,...PONDS])k.water(ring(r),-1.3)
  })

  /* ---- Parks and town ---- */
  for(const s of [1,-1])for(let i=0;i<17;i++)for(const p of [9.5]){const [x,z]=L([p*s,-229-i*11.6]);t.tree(x,z,{h:15+roll()*2,kind:'crown',ink:'#5c7a3a'})}
  const leaves=['#5f7d3c','#6f8c45','#547038','#7a9348','#668442'],free=(p,q)=>wet(p,q)===null&&!(p>130&&p<172&&q>0&&q<60)&&!(p>-155&&p<153&&q>-200&&q<24)&&!(Math.abs(p)<135&&q>0&&q<346)&&!(p>-153&&p<-96&&q<155)&&!(p>=150&&p<200&&q>-90&&q<12)
  const woods=(p,q)=>q>366&&q<610&&p>-230&&p<140&&Math.hypot(p,q-511)>44||p<-155&&p>-350&&q>-110&&q<175||p<-100&&p>-150&&q>165&&q<345||p>100&&p<148&&q>20&&q<350||p>188&&q<-70&&q>-300&&p<420||p>-196&&p<200&&q<-229&&q>-428&&Math.abs(p)>19&&!(p<0&&(Math.hypot(p+107,q+333)<26||Math.abs(Math.abs(p+107)-Math.abs(q+333))<4||Math.min(Math.abs(p+107),Math.abs(q+333))<3))||Math.abs(p)>222&&Math.abs(p)<330&&q<-228&&q>-428
  for(let i=0;i<50;i++)for(let j=0;j<61;j++){const p=-430+i*17.4+roll()*13,q=-430+j*18+roll()*13;if(!woods(p,q)||!free(p,q)||roll()<.12)continue;const [x,z]=L([p,q]);if(town.dry(x,z))t.tree(x,z,{h:19+roll()*8,kind:roll()<.14?'spruce':'crown',ink:leaves[Math.floor(roll()*5)]})}
  // The Hermitage pavilion at the end of the main alley, small and simple.
  item(['Hermitage pavilion','Pavillon Eremitage'],['Rastrelli’s pavilion for private meals stands at the end of the main alley. It is drawn only in outline here.','Rastrellis Pavillon für private Mahlzeiten steht am Ende der Hauptallee. Er ist hier nur im Umriss gezeichnet.'],()=>{const y=-5.8,c=[-.6,511.5];paint(WALL,PLASTER,()=>{for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])k.solid(box(...(a>0?[c[0]+7,0,c[0]+16,0]:[c[0]-16,0,c[0]-7,0]).map((v,i)=>i%2?c[1]+(b>0?[6,14]:[-14,-6])[i>>1]:v)),y-1,y+8.6,{under:false});k.solid(box(c[0]-8.5,c[1]-7.5,c[0]+8.5,c[1]+7.5),y-1,y+9.6,{under:false})});for(const r of [box(c[0]-8.5,c[1]-7.5,c[0]+8.5,c[1]+7.5)])for(const f of facesOf(r)){cornice(f,y+9.2,y+9.8);for(let i=0;i<4;i++)loose('#3b474f',GLASS,()=>k.polygon(outline('round',1.8,4.6).map(([a,b])=>P(f,(i+.5)*f.long/4+a,y+2.4+b,.03))));for(let i=0;i<=4;i++)column(f,Math.max(.5,Math.min(f.long-.5,i*f.long/4)),.6,.35,y+1.4,y+9.2)}const [x,z]=L(c);loose(ROOF,PLAIN,()=>{k.cone(x,z,8.6,7,y+9.8,y+12,8);k.cone(x,z,7,3,y+12,y+14.6,8);k.cone(x,z,3,2.4,y+14.6,y+16,8)});loose(GOLD,PLAIN,()=>k.cone(x,z,2.4,.1,y+16,y+18,8))})
  const mine=(x,z)=>{const [p,q]=back(x,z);return p>-160&&p<152&&q>-196&&q<356&&!(Math.abs(p)>60&&q<-150)||p>=150&&p<200&&q>-100&&q<8||Math.abs(p)<40&&q>470&&q<550}
  item(['Around the palace','Rund um das Schloss'],['Houses of the town of Pushkin. Outlines follow the map, heights and windows a rule.','Häuser der Stadt Puschkin. Die Umrisse folgen der Karte, Höhen und Fenster einer Regel.'],()=>drawTown(k,town,{y:(x,z)=>ground(x,z),sea:LAKE-3,walls:['#ecd28a','#e8dcc0','#dfc9a0','#e3e0d6','#d8b98c'],roofs:[['#7d9a80',SLATE],[ROOF,SLATE]],flat:[['#7d9a80',SLATE],[ROOF,SLATE]],clear:mine,tree:(x,z,o)=>{if(free(...back(x,z)))t.tree(x,z,{...o,ink:leaves[Math.floor(roll()*5)]})}}))
}

const spot=(p,q,y)=>{const [x,z]=L([p,q]);return [+x.toFixed(1),y,+z.toFixed(1)]}
export const castle={
  id:'tsarskoye',name:['Catherine Palace, Tsarskoye Selo','Katharinenpalast, Zarskoje Selo'],place:['Pushkin near Saint Petersburg, Russia','Puschkin bei Sankt Petersburg, Russland'],spot:[30.3959,59.7160],zero:67.4,dem:'tsarskoye',usual:2025,seed:53,reach:340,farthest:2200,
  field:[...L([0,60]),420,420],shade:[...L([0,-30]),260],soil:{uGrass:'#6d9244',uDry:'#76964a',uSoil:'#9a8f6a',uRock:'#a39b88',uTree:'#4c6b35'},sun:[165,42],air:['#7ea9d3','#e3e8e6'],
  stages:[[2025,['Today','Heute'],['The palace as Rastrelli left it, rebuilt after the Second World War.','Das Schloss, wie Rastrelli es hinterließ, nach dem Zweiten Weltkrieg wiederaufgebaut.']]],
  home:[spot(45,-18,6),262,9,125,undefined,[250,38]],mini:{view:[spot(0,-20,2),322,30,380],foot:0},
  sights:[
    [['Great court','Großer Hof'],spot(0,-40,4),302,16,190,undefined,[262,38]],[['Central pavilion','Mittelbau'],spot(0,-19,10),302,4,52,undefined,[262,38]],[['Atlantes','Atlanten'],spot(46,-16,9),302,2,26,undefined,[262,38]],[['Church domes','Kirchenkuppeln'],spot(144.7,-8.6,20),260,2,62,undefined,[262,38]],
    [['Garden front','Gartenfront'],spot(0,3,9),122,6,72],[['Old Garden','Alter Garten'],spot(0,40,2),122,24,190],[['Cameron Gallery','Cameron-Galerie'],spot(-143,85,6),100,9,90],[['Golden Gate','Goldenes Tor'],spot(.6,-179.6,4),302,4,26,undefined,[262,38]],[['From above','Von oben'],spot(0,-10,0),302,52,430]],
  cuts:[],
  story:[
    ['In 1717 Johann Friedrich Braunstein began a stone house here for Catherine I, the wife of Peter the Great. The palace is named after her. Her daughter Elizabeth had it enlarged from the 1740s on, under Andrei Kvasov and Savva Chevakinsky.','1717 begann Johann Friedrich Braunstein hier ein steinernes Haus für Katharina I., die Frau Peters des Großen. Nach ihr heißt das Schloss. Ihre Tochter Elisabeth ließ es ab den 1740er-Jahren unter Andrei Kwassow und Sawwa Tschewakinski vergrößern.'],
    ['On 10 May 1752 Elizabeth ordered a complete reconstruction. Bartolomeo Francesco Rastrelli drew the parts together into one front about 300 metres long. He showed the finished palace to the empress and the foreign ambassadors on 30 July 1756.','Am 10. Mai 1752 befahl Elisabeth einen vollständigen Umbau. Bartolomeo Francesco Rastrelli fasste die Teile zu einer etwa 300 Meter langen Front zusammen. Am 30. Juli 1756 zeigte er der Kaiserin und den ausländischen Gesandten das fertige Schloss.'],
    ['Catherine II preferred the ancient world. The Scot Charles Cameron built the Agate Rooms for her and, from 1784 to 1787, the gallery that bears his name.','Katharina II. zog die Antike vor. Der Schotte Charles Cameron baute für sie die Achatzimmer und von 1784 bis 1787 die Galerie, die seinen Namen trägt.'],
    ['German troops held the town for 28 months. They took the Amber Room away in 1941, and by 1944 the palace was a burnt-out shell. Rebuilding began in the 1950s. The recreated Amber Room opened in May 2003 and the restored church in April 2019.','Deutsche Truppen hielten die Stadt 28 Monate lang besetzt. 1941 raubten sie das Bernsteinzimmer, und 1944 war das Schloss eine ausgebrannte Ruine. In den 1950er-Jahren begann der Wiederaufbau. Das neu geschaffene Bernsteinzimmer öffnete im Mai 2003, die restaurierte Kirche im April 2019.']
  ],
  themes:[],
  about:['Outlines come from OpenStreetMap. Heights, windows and columns were read from photographs turned upright with a grid in metres, to within about half a metre at the palace and one to two metres in the garden and park. Atlantes, reliefs and statues are simplified. The Hermitage and the Upper Bath are drawn only roughly, the trees freely.','Die Umrisse stammen aus OpenStreetMap. Höhen, Fenster und Säulen wurden aus Fotos abgelesen, die mit einem Meterraster entzerrt wurden, am Schloss auf etwa einen halben Meter genau, in Garten und Park auf ein bis zwei. Atlanten, Reliefs und Statuen sind vereinfacht. Eremitage und Oberes Bad sind nur grob gezeichnet, die Bäume frei.'],
  sources:[['Tsarskoe Selo State Museum: Catherine Palace','https://www.tzar.ru/en/objects/ekaterininsky'],['Tsarskoe Selo State Museum: Palace Chapel','https://tzar.ru/en/objects/ekaterininsky/church'],['Tsarskoe Selo State Museum: Cameron Gallery','https://www.tzar.ru/en/objects/ekaterininskypark/cameron/camerongallery'],['Tsarskoe Selo State Museum: Historical overview','https://www.tzar.ru/en/objects/history'],['Tsarskoe Selo State Museum: Golden Gates','https://www.tzar.ru/en/news/1555535438'],['GIA: The History and Reconstruction of the Amber Room','https://www.gia.edu/gems-gemology/winter-2018-history-and-reconstruction-of-amber-room'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
