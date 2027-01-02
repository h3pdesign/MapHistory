// Inside a U-boat of the type VII C. Every room, bulkhead, bunk and engine lies where the general plan of U 570 (boats U 551 to 574, uboatarchive.net) shows
// it, measured on the scanned plan: x in metres from the stern, y from the middle of the pressure hull amidships, z to starboard. Paint, woodwork and small
// fittings follow photographs of such boats and of the museum boat U 995.
import {along,kit,luck,rad} from './kit.js'
import {people,submariner} from './people.js'
import {berth,cage,facing,flange,gauge,ladder,rivets,sign,wheel} from './fittings.js'

const {sin,cos,PI,sqrt,max,min,abs}=Math
/** Radius and middle of the pressure hull. */
const radius=[[7.8,.85],[9,1.1],[11.3,1.32],[13.74,1.76],[18.5,2.13],[26.1,2.25],[32,2.3],[39.3,2.3],[43,2.25],[46.9,2.11],[50,1.87],[53.4,1.62],[54.6,1.5],[57.6,1.2]]
const middle=[[7.8,.78],[11.4,.5],[13.3,.22],[15,.13],[18.7,.05],[26,0],[39,0],[46.9,.1],[53.4,.4],[57.6,.7]]
const R=x=>along(radius,x)-.05,Y=x=>along(middle,x)
/** Half the breadth of the hull at a height, its height at a breadth. */
const half=(x,y)=>sqrt(max(0,R(x)**2-(y-Y(x))**2)),roof=(x,z)=>Y(x)+sqrt(max(0,R(x)**2-z*z))
const FRAME=.61,WHITE='#e4e1d3',GREY='#b9bcb6',OAK=[1.15,1.1,1],RED='#a02a20',GREEN='#2f5d3c',BLUE='#33506e',DARK='#33373a',WARM=[1,.76,.46]
const DECK=3.06,SEA=1.9
const floors={stern:.16,motors:-.42,diesel:-.42,galley:-.06,petty:-.06,control:-.26,captain:0,officers:0,chiefs:0,bow:-.25}

export function build(){
  const k=kit({grid:.42}),next=luck(570)
  const room=(id,x0,x1,{floor=floors[id],plates='tread',lamps=[],power=1.5,ink=WHITE,bare=false,...about}={})=>{
    k.zone(id,{ambient:[.1,.088,.07],...about})
    const nx=Math.ceil((x1-x0)/.36)
    k.use('steel',ink,()=>{
      const low=x=>Math.asin(max(-.98,min(.98,(floor-.12-Y(x))/R(x))))
      // The skin from one edge of the floor over the head to the other, and its frames.
      k.sheet(nx,30,(u,v)=>{const x=x0+(x1-x0)*u,a=low(x),t=a+(PI-2*a)*(1-v);return [x,Y(x)+R(x)*sin(t),R(x)*cos(t)]})
      if(!bare)for(let x=Math.ceil((x0-7.8)/FRAME+.15)*FRAME+7.8;x<x1-.08;x+=FRAME){const a=low(x),r=R(x);k.pipe(Array.from({length:21},(_,i)=>{const t=a+(PI-2*a)*i/20;return [x,Y(x)+(r-.045)*sin(t),(r-.045)*cos(t)]}),.03,5,{caps:false})}
    })
    // Stringers along the skin, and plates at the feet of the frames
    if(!bare)k.use('steel',ink,()=>{for(const t of [28,52,128,152].map(v=>v*rad)){k.pipe(Array.from({length:max(3,Math.ceil((x1-x0)/1.2)+1)},(_,i,n=max(2,Math.ceil((x1-x0)/1.2)))=>{const x=x0+(x1-x0)*i/n;return [x,Y(x)+(R(x)-.02)*sin(t),(R(x)-.02)*cos(t)]}),.022,5,{caps:false})}})
    k.use(plates,plates==='tread'?[.72,.72,.72]:'#6c3a26',()=>{for(let x=x0;x<x1-.01;x+=.8){const e=min(x1,x+.8),w=min(half(x,floor),half(e,floor));k.box(x+.004,e-.004,floor-.03,floor,-w,w,{skip:'yzZ'})}})
    k.use('dark',()=>k.quad([x0,floor-.035,half(x0,floor)],[x1,floor-.035,half(x1,floor)],[x1,floor-.035,-half(x1,floor)],[x0,floor-.035,-half(x0,floor)]))
    power*=.62;for(const [x,z] of lamps)k.at({x,y:roof(x,z)-.06,z},()=>facing(k,0,0,0,'y',()=>cage(k,{power,ink:WARM,reach:5})))
  }
  // Each side of a wall belongs to the room that it closes, for the light and for being seen.
  const beside=[[11.27,'stern','motors'],[18.46,'motors','diesel'],[26.1,'diesel','galley'],[27.72,'galley','petty'],[42.42,'captain','officers'],[44.27,'officers','chiefs'],[46.9,'chiefs','bow']]
  const sided=(x,s,draw)=>{const [,a,b]=beside.find(w=>w[0]===x);k.zone(s>0?b:a);draw();k.zone(a)}
  /** A flat wall across the boat with a door: middle of the door, its width and height. look: +1 when seen from the bow side. */
  const wall=(x,y0,z,w,h,{ink=WHITE,sill=.0,surface='steel',thick=.05,rim=true,names}={})=>{
    const r=R(x)+.03,c=Y(x),arc=(z0,z1,n)=>Array.from({length:n+1},(_,i)=>{const q=z0+(z1-z0)*i/n;return [q,c+sqrt(max(0,r*r-q*q))]})
    const a=z-w/2,b=z+w/2,low=y0-.1,side=(from,to)=>{const top=arc(from,to,12),ring=[[from,low],[to,low],...top.reverse()];return ring}
    k.use(surface,ink,()=>{
      const edge=half(x,low)+.02,top=y0+h
      // The faces are cut into small pieces, each corner keeps its own light.
      const face=(z0,z1,from,to)=>{for(const s of [-1,1])sided(x,s,()=>k.sheet(max(1,Math.ceil((z1-z0)/.2)),max(1,Math.ceil((c+r-from)/.25)),(u,v)=>{const q=s>0?z1+(z0-z1)*u:z0+(z1-z0)*u;return [x+s*thick/2,from+((to??c+sqrt(max(0,r*r-q*q)))-from)*v,q]}))}
      face(-edge,a,low);face(b,edge,low);face(a,b,top);if(sill)face(a,b,low,y0+sill)
      for(const ring of [side(-edge,a),side(b,edge),[[a,top],[b,top],...arc(a,b,6).reverse()],...sill?[[[a,low],[b,low],[b,y0+sill],[a,y0+sill]]]:[]])k.plate(ring.map(([q,y])=>[-q,y]).reverse(),x-thick/2,x+thick/2,'x',{caps:false})
    })
    // Stiffeners welded to the steel, their rivets, the joints beside the door, a name over it
    if(surface==='steel')for(const s of [-1,1])sided(x,s,()=>{const e=x+s*thick/2,head=q=>c+sqrt(max(0,r*r-q*q)),rib=(q,from,to)=>{if(to-from<.25)return;k.use('steel',ink,()=>{k.box(e,e+s*.035,from,to,q-.008,q+.008);k.box(e+s*.035,e+s*.043,from,to,q-.03,q+.03)});for(const d of [-.045,.045])rivets(k,[e,from+.08,q+d],[e,to-.08,q+d],max(2,Math.round((to-from)/.16)),s>0?'X':'x',.008)}
      const edge=half(x,low)+.02;for(const q of [a,b])rib(q,y0+h+.04,head(q)-.02);for(let q=b+.3;q<edge-.1;q+=.36)rib(q,low,head(q)-.05);for(let q=a-.3;q>-edge+.1;q-=.36)rib(q,low,head(q)-.05)
      k.use('steel',ink,()=>{for(const [p,q] of [[-edge,a-.05],[b+.05,edge]])k.box(e,e+s*.03,y0+1.02,y0+1.05,p,q,{skip:'zZ'})})
      const name=names?.[s>0?1:0];if(name)k.at({x:e+s*.03,y:y0+h+.12,z,turn:s*90},()=>sign(k,name,.46,.07))})
    if(rim)k.use('iron',[.7,.7,.7],()=>{for(const s of [-1,1]){const e=x+s*(thick/2+.012);k.pipe([[e,y0+sill,a],[e,y0+h,a],[e,y0+h,b],[e,y0+sill,b],[e,y0+sill,a]],.016,6,{round:.1})}})
  }
  /** One of the two domed bulkheads of the control room with its round hatch. out: where the dome swells to. */
  const dome=(x,out,z,y=.72,r=.43)=>{
    const c=Y(x),big=R(x)+.02,bulge=p=>x+out*.42*(1-(p/big)**2),n=40
    k.use('steel',WHITE,()=>{
      // From the rim of the hatch out to the hull.
      const f=(u,v)=>{const a=u*2*PI,hz=z+r*cos(a),hy=y+r*sin(a),dz=cos(a),dy=sin(a),b=hz*dz+(hy-c)*dy,q=hz*hz+(hy-c)**2-big*big,t=-b+sqrt(max(0,b*b-q)),pz=hz+dz*t*v,py=hy+dy*t*v;return [bulge(Math.hypot(pz,py-c)),py,pz]}
      k.sheet(n,8,f,{both:true})
    })
    const at=bulge(Math.hypot(z,y-c))
    k.use('iron',[.75,.75,.72],()=>facing(k,at,y,z,'X',()=>k.lathe(0,0,[[r-.02,-.06],[r+.07,-.06],[r+.07,.06],[r-.02,.06],[r-.03,0],[r-.02,-.06]],32)))
    // Bolts of the ring, a welded hoop, and pipes that pass through with their flanges
    const inner=-Math.sign(out),skin=(py,pz)=>bulge(Math.hypot(pz,py-c)),side=inner>0?'X':'x'
    k.use('iron',()=>{for(let i=0;i<20;i++){const a=i/20*2*PI;facing(k,at+.06*inner,y+(r+.02)*sin(a),z+(r+.02)*cos(a),side,()=>k.lathe(0,0,[[.014,0],[.012,.012],[0,.014]],6))}})
    k.use('steel',WHITE,()=>k.pipe(Array.from({length:49},(_,i)=>{const a=i/48*2*PI,py=c+big*.8*sin(a),pz=big*.8*cos(a);return [skin(py,pz)+inner*.004,py,pz]}),.014,5,{caps:false}))
    for(const [i,[py,pz]] of [[1.62,.1],[1.7,.42],[1.58,-.95],[1.35,-1.28],[1.72,-.3]].entries()){if(Math.hypot(pz-z,py-y)<r+.16)continue;const px=skin(py,pz);k.use('steel','#c9c7ba',()=>facing(k,px,py,pz,side,()=>flange(k,.075,6,{deep:.03})));k.use(i%2?'copper':'steel',i%2?undefined:[GREY,RED,GREEN][i>>1],()=>k.pipe([[px,py,pz],[px+inner*.16,py,pz],[px+inner*.2,min(py+.45,roof(px+inner*.2,pz)-.05),pz]],.026,8,{round:.07}))}
    return at
  }
  /** The open door of a round hatch: a dished lid with its wheel, hinged at the side. */
  const lid=(x,y,z,open,r=.47)=>k.at({x,y,z,turn:open},()=>{k.use('steel',()=>{for(const q of [-.16,.16])k.pipe([[.02,q,-.14],[.02,q,.02],[.02,q,.3]],.022,7)});k.at({z:r+.05},()=>facing(k,0,0,0,'X',()=>{k.use('steel','#d9d6c8',()=>{k.lathe(0,0,[[r,0],[r,.05],[r*.8,.09],[0,.14]],28);k.lathe(0,0,[[0,-.01],[r,-.01],[r,0]],28)});k.at({y:.14},()=>wheel(k,.17,{ink:DARK}))}))})
  const pipes=(x0,x1,list)=>{for(const [z,r,ink,drop=.09,bends=[]] of list){const f=x=>[x,roof(x,z)-drop,z],pts=[];for(let x=x0;x<=x1+.01;x+=min(1.6,x1-x0))pts.push(f(x));k.use('steel',ink,()=>k.pipe(pts,r,8,{caps:false}));for(let x=x0+.5;x<x1;x+=1.83)k.use('iron',[.6,.6,.6],()=>k.at({x,y:f(x)[1],z},()=>facing(k,-.02,0,0,'X',()=>k.cyl(0,0,r*1.35,0,.04,10))))}}
  const runs=[[-.62,.028,GREY],[-.52,.016,RED,.07],[-.45,.016,GREY,.07],[.34,.035,GREY,.1],[.47,.02,GREEN,.08],[.55,.014,BLUE,.07],[.62,.014,GREY,.07],[-.2,.012,DARK,.05],[-.14,.012,DARK,.05],[-.08,.012,DARK,.05],[.1,.012,DARK,.05],[.16,.012,DARK,.05]]
  const valve=(x,y,z,out='z',r=.09,ink=RED,stem=.14,back=.06)=>facing(k,x,y,z,out,()=>{k.use('brass',()=>{k.cyl(0,0,r*.42,-.06,.02,10);if(back>.06)k.cyl(0,0,r*.24,-back,-.06,8);k.cyl(0,0,r*.3,.02,.05,8)});k.at({y:.03},()=>wheel(k,r,{ink,stem,spokes:r>.1?5:3}))})
  const dial=(x,y,z,out,r=.08,o={})=>facing(k,x,y,z,out,()=>gauge(k,r,o))
  const box=(x0,x1,y0,y1,z0,z1,ink=GREY,surface='steel',r=.018)=>k.use(surface,ink,()=>k.soft(x0,x1,y0,y1,z0,z1,r))
  /** A cupboard with framed doors, its front towards z (-1 to port, +1 to starboard). */
  const cupboard=(x0,x1,y0,y1,zBack,zFront,{n=1,rows=1,surface='oak',ink=OAK}={})=>{
    const s=Math.sign(zFront-zBack);k.use(surface,ink,()=>{k.box(x0,x1,y0,y1,zBack,zFront)
      const w=(x1-x0)/n,h=(y1-y0)/rows
      for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const a=x0+i*w+.012,b=a+w-.024,c=y0+j*h+.012,d=c+h-.024,f=zFront+s*.016;for(const [p,q,u,v] of [[a,b,c,c+.05],[a,b,d-.05,d],[a,a+.05,c+.05,d-.05],[b-.05,b,c+.05,d-.05]])k.box(p,q,u,v,zFront,f);k.use('brass',()=>facing(k,b-.03,(c+d)/2,f,s>0?'Z':'z',()=>k.lathe(0,0,[[.006,0],[.006,.014],[.014,.02],[.01,.032],[0,.034]],10)))}})
  }
  const spine=(x0,x1,y,ink=DARK)=>k.use('leather',ink,()=>k.soft(x0,x1,y-.05,y+.05,-.01,.01,.01))

  /** What hangs on the skin between the frames: pipes that follow it, junction boxes with their cables, small valves. from, to: angles above the floor line. */
  const hung=(x0,x1,s,from,to,{dense=1,boxes=true}={})=>{
    const on=(x,a,off)=>[x,Y(x)+(R(x)-off)*sin(a*rad),s*(R(x)-off)*cos(a*rad)]
    for(let x=Math.ceil((x0-7.8)/FRAME)*FRAME+7.8+.1;x<x1-.3;x+=FRAME){
      const n=1+Math.floor(next()*3*dense)
      for(let i=0;i<n;i++){const q=x+.06+i*.075+next()*.02,a=from+next()*6,b=to-next()*14,r=[.011,.014,.022,.03][next()*4|0],ink=[WHITE,WHITE,GREY,'#8c8f88',RED,GREEN][next()*6|0];k.use(next()<.14?'copper':'steel',ink,()=>k.pipe(Array.from({length:9},(_,j)=>on(q,a+(b-a)*j/8,.035+r)),r,6));if(next()<.3){const p=on(q,a+(b-a)*(.3+next()*.4),.1);valve(...p,s>0?'z':'Z',.05,[RED,GREEN,DARK][next()*3|0],.06)}}
      if(boxes&&next()<.75*dense){const a=from+10+next()*(to-from-24),p=on(x+.3,a,.03);k.at({x:p[0],y:p[1],z:p[2],roll:s>0?-(a-0):a},()=>{const w=.08+next()*.07,h=.07+next()*.09,o=s>0?-1:1;k.use('steel',['#8b9189','#a9ada4',DARK][next()*3|0],()=>k.soft(-w,w,-h,h,0,o*(.07+next()*.05),.012));k.use('dark',()=>k.pipe([[0,h,o*.03],[0,h+.25+next()*.3,o*.01]],.009,5))})}
    }
    for(let i=0;i<5*dense;i++){const a=from+(to-from)*(.1+.8*next()),r=[.009,.012,.016][next()*3|0];k.use('steel',[DARK,DARK,WHITE,GREY][next()*4|0],()=>k.pipe(Array.from({length:9},(_,j)=>on(x0+(x1-x0)*j/8,a,.085+r)),r,5,{caps:false}))}
  }

  /* ---- Stern: after torpedo tube and motor room ---- */
  room('stern',8.1,11.27,{lamps:[[9.9,.28]],power:1,sees:['motors','diesel','galley'],plates:'tread'})
  k.use('steel',WHITE,()=>facing(k,8.1,.78,0,'X',()=>k.lathe(0,0,[[0,-.02],[.55,.0],[.84,.1]].reverse().map(([r,y])=>[r,y]).reverse(),28)))
  const tube=(x,y,z,out,number,long=.5)=>facing(k,x,y,z,out,()=>{
    k.use('steel','#c9c7ba',()=>k.lathe(0,0,[[.335,-long],[.335,-.12],[.385,-.12],[.385,-.03],[.335,-.03]],30));k.use('steel',WHITE,()=>k.lathe(0,0,[[.36,-.03],[.36,.03],[.3,.055],[.2,.085],[0,.1]],30))
    k.use('iron',()=>{for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;k.at({x:cos(a)*.36,z:sin(a)*.36},()=>k.soft(-.035,.035,-.07,.05,-.035,.035,.012))}})
    k.use('brass',()=>{k.lathe(0,0,[[.07,.09],[.07,.13],[0,.14]],16);k.pipe([[.15,.11,-.16],[.15,.16,-.16],[.15,.16,.16],[.15,.11,.16]],.012,7,{round:.03})})
    k.at({y:.13},()=>wheel(k,.13,{ink:DARK,stem:.05}));sign2(number)
  })
  const sign2=n=>{if(n)k.at({x:-.24,y:.075},()=>k.at({roll:-90},()=>k.at({turn:90},()=>{})))}
  tube(10.95,.78,0,'X','V',2.9);k.use('steel','#c9c7ba',()=>{for(const x of [8.8,9.9])k.box(x,x+.08,.16,.5,-.3,.3)})
  for(const s of [-1,1])k.use('steel',GREY,()=>k.pipe([[8.3,1.25,s*.42],[10.2,1.42,s*.62],[11.2,1.5,s*.72]],.05,8))
  valve(10.4,.62,-.98,'Z',.12,RED,.14,.24);valve(10,.95,1.0,'z',.1,GREEN);dial(10.7,1.2,-.98,'Z',.07);dial(10.9,1.2,.98,'z',.07)
  wall(11.27,floors.stern,0,1.5,1.5,{rim:false,ink:GREY})
  k.link([[11.7,floors.motors,0],[11.3,floors.stern,.62],[10.9,floors.stern,.62]],{narrow:true})
  room('motors',11.27,18.43,{lamps:[[12.6,0],[14.5,0],[16.3,0],[17.8,0]],power:1.25,sees:['stern','diesel','galley','petty']})
  k.use('tread',()=>k.box(11.3,11.62,-.42,-.14,-.9,.9,{skip:'yx'}))
  for(const s of [-1,1]){
    const z=s*1
    // Junkers air compressor to starboard, the electric one to port, in front of the switchboards.
    box(11.95,12.62,-.42,.34,z-.3,z+.3,s>0?'#8f9a92':GREY);k.use('steel','#8f9a92',()=>{for(let i=0;i<3;i++)k.at({x:12.08+i*.2,z},()=>{k.lathe(0,0,[[.085,.34],[.085,.6]],12);for(let j=0;j<5;j++)k.cyl(0,0,.105,.38+j*.045,.395+j*.045,12)});facing(k,12.66,.1,z,'X',()=>{k.lathe(0,0,[[0,0],[.27,0],[.3,.06],[.3,.62],[.25,.7],[0,.71]],22);for(const q of [.14,.56])k.soft(-.33,-.05,q-.05,q+.05,-.26,.26,.01)})})
    k.use('copper',()=>k.pipe([[12.08,.56,z],[12.08,.85,z],[12.6,1.05,z*1.05],[13.4,1.2,z*1.12]],.016,7,{round:.12}))
    // The motor: most of it lies below the plates.
    k.use('steel','#7d8783',()=>facing(k,15.66,-.72,z,'X',()=>{k.lathe(0,0,[[.22,-.3],[.3,-.2],[.44,0],[.56,.04],[.56,2.46],[.44,2.52],[.3,2.72],[.2,2.8]],30);for(const y of [.5,.95,1.5,2])k.lathe(0,0,[[.56,y-.03],[.585,y-.03],[.585,y+.03],[.56,y+.03]],30)}))
    k.use('tread',()=>k.box(15.45,18.3,-.42,-.2,s*.44,s*.46));k.use('steel',GREY,()=>k.soft(15.5,18.3,-.45,-.16,s>0?.45:-1.5,s>0?1.5:-.45,.05))
    // Switchboards: an instrument panel with knife switches above it.
    const f=s*.74,back=s*1.42,out=s>0?'z':'Z';box(14.55,18.3,.28,1.52,f,back,'#3a3e40','dark')
    k.use('brass',()=>{for(let x=14.6;x<18.3;x+=.62){k.box(x,x+.02,.3,1.5,f-s*.012,f)}})
    for(let i=0;i<6;i++){const x=14.92+i*.62;dial(x-.13,1.36,f,out,.075,{needle:25+next()*50});dial(x+.1,1.36,f,out,.075,{needle:25+next()*50,red:60});if(i%2===0)dial(x,1.14,f,out,.11,{needle:40+next()*30,ticks:20})
      for(let j=0;j<2;j++){const q=x-.1+j*.2;k.use('copper',()=>{k.box(q-.02,q+.02,.62,.9,f-s*.05,f-s*.035);k.box(q-.03,q+.03,.6,.64,f-s*.05,f);k.box(q-.03,q+.03,.88,.92,f-s*.05,f)});k.use('dark','#1a1a1a',()=>k.pipe([[q,.78,f-s*.05],[q,.72,f-s*.16]],.016,8))}
      if(i%2)k.at({y:0},()=>valve(x,1.14,f,out,.1,DARK,.07));k.use('dark','#202224',()=>k.box(x-.2,x+.2,.36,.52,f-s*.03,f))}
    k.at({x:16.4,y:1.605,z:f-s*.01,turn:s>0?180:0},()=>sign(k,s>0?'E-MASCHINE STEUERBORD':'E-MASCHINE BACKBORD',.62,.075))
    // Grab rails along the passage
    k.use('iron',()=>{k.pipe([[14.6,.2,s*.66],[18.2,.2,s*.66]],.014,7);for(const x of [14.75,15.9,17.05,18.1])k.pipe([[x,.2,s*.66],[x,.2,s*.8]],.012,6)})
    // Engine telegraph
  }
  k.at({x:18.1,y:1.42,z:-.62},()=>facing(k,0,0,0,'x',()=>{k.use('brass',()=>k.lathe(0,0,[[.16,0],[.16,.07],[.145,.08]],26));k.at({y:.03},()=>gauge(k,.15,{needle:72,ticks:9}))}))
  pipes(11.4,18.4,[[-.3,.05,GREY,.08],[.3,.05,GREY,.08],[-.12,.014,DARK,.05],[-.06,.014,DARK,.05],[0,.014,DARK,.05],[.5,.02,RED,.07],[-.5,.02,GREEN,.07]])
  wall(18.46,floors.motors,0,.62,1.66,{names:['DIESELRAUM','E-MASCHINENRAUM'],sill:.14})
  k.link([[18.15,floors.motors,0],[18.46,floors.motors+.14,0],[18.8,floors.motors,0]])

  for(const s of [-1,1]){hung(11.9,14.4,s,-8,68,{dense:1.2});hung(14.6,18.2,s,58,72,{dense:.8,boxes:false})}
  /* ---- Diesel room: two six-cylinder engines ---- */
  room('diesel',18.5,26.07,{lamps:[[19.5,0],[21.4,0],[23.3,0],[25.2,0]],power:1.35,sees:['motors','galley','stern','petty'],ink:'#d6d4c6'})
  for(const s of [-1,1]){
    const z0=s*.42,z1=s*1.5,side=s>0?'z':'Z',ENGINE='#9aa39b',c=s*.92
    box(19.1,24.45,-.5,.18,z0,z1,ENGINE,'worn',.03);box(19.2,24.3,.18,.78,z0+s*.04,z1-s*.05,ENGINE,'worn',.03);box(19.25,24.25,.78,.9,z0+s*.08,z1-s*.2,'#8a938c','worn',.02)
    for(let i=0;i<6;i++){
      const x=19.72+i*.79
      // Doors of the crank case, cylinder heads with valve springs and rockers, injection pumps, exhaust
      box(x-.3,x+.3,-.34,.1,z0-s*.022,z0+s*.02,'#8b948c','worn',.01);rivets(k,[x-.26,-.3,z0-s*.022],[x+.26,-.3,z0-s*.022],5,side);rivets(k,[x-.26,.06,z0-s*.022],[x+.26,.06,z0-s*.022],5,side)
      box(x-.31,x+.31,.9,1.16,z0+s*.1,z0+s*.66,'#a5ada4','worn',.03);rivets(k,[x-.25,1.02,z0+s*.1],[x+.25,1.02,z0+s*.1],4,side,.016)
      for(const d of [-.15,.15]){k.use('iron',()=>{for(let j=0;j<5;j++)k.cyl(x+d,c-s*.12,.042,1.17+j*.026,1.183+j*.026,10);k.cyl(x+d,c-s*.12,.05,1.3,1.315,10);k.cyl(x+d,c-s*.12,.014,1.16,1.34,6)});k.use('dark','#55595a',()=>k.at({x:x+d,y:1.345,z:c-s*.12},()=>k.soft(-.022,.022,-.02,.025,-.03,.24,.01)))}
      k.use('brass',()=>{k.cyl(x,z0+s*.2,.03,1.16,1.24,8);k.pipe([[x,1.22,z0+s*.2],[x,1.28,z0+s*.06],[x+.05,.95,z0-s*.01],[x+.05,.62,z0-s*.01]],.008,6,{round:.06})});box(x-.07,x+.13,.42,.64,z0-s*.05,z0+s*.05,'#5b625d','worn',.02)
      k.use('copper',()=>k.pipe([[x-.2,.86,z0+s*.05],[x-.2,.7,z0-s*.015],[x-.2,.3,z0-s*.015]],.012,6,{round:.05}));dial(x+.24,.7,z0+s*.03,side,.045,{needle:45+next()*20})
      valve(x-.08,.3,z0-s*.01,side,.05,DARK,.05)
    }
    k.use('iron',[.8,.8,.8],()=>k.pipe([[19.3,1.34,c],[24.3,1.34,c]],.024,8))
    k.use('iron',[.9,.9,.9],()=>k.pipe([[19.2,.2,z0-s*.07],[24.3,.2,z0-s*.07]],.016,7));for(let x=19.3;x<24.4;x+=1)k.use('iron',()=>k.pipe([[x,.2,z0-s*.07],[x,.2,z0+s*.02]],.01,6))
    // Exhaust manifold, lagged, and the air trunk to the blower
    k.use('cloth','#cfc9b6',()=>k.pipe([[19.3,1.12,s*1.42],[24.2,1.12,s*1.42],[24.7,1.3,s*1.3],[24.9,1.75,s*1.15]],.13,12,{round:.25}))
    for(let i=0;i<6;i++)k.use('cloth','#c4bda8',()=>k.pipe([[19.72+i*.79,1.06,s*1.06],[19.72+i*.79,1.1,s*1.4]],.07,10))
    // Blower, flywheel cover and clutch towards the motors; stand of the engineer at the other end
    k.use('worn',ENGINE,()=>facing(k,18.72,-.28,c,'X',()=>k.lathe(0,0,[[0,0],[.5,0],[.5,.34],[.34,.36]],26)));box(24.45,25.02,-.5,.66,z0+s*.06,z1-s*.16,'#8b948c','worn',.05)
    k.at({x:24.74,y:.86,z:z0+s*.18},()=>facing(k,0,0,0,side,()=>wheel(k,.24,{ink:DARK,spokes:5,stem:.09})));box(24.5,25,.66,1.34,z0+s*.18,z0+s*.5,'#3c4143','dark',.01)
    for(let i=0;i<4;i++)dial(24.63+(i%2)*.24,1.02+(i>>1)*.2,z0+s*.18,side,.075,{needle:30+next()*45,red:i===2?50:0})
    k.at({x:24.75,y:1.43,z:z0+s*.17,turn:s>0?180:0},()=>sign(k,s>0?'DIESEL STEUERBORD':'DIESEL BACKBORD',.46,.06))
    for(let i=0;i<3;i++)k.use('steel','#87918a',()=>k.at({x:25.45+i*.27,z:s*1.72},()=>k.lathe(0,0,[[.1,-.42],[.115,-.36],[.115,.9],[.07,1.0],[.03,1.03],[.03,1.1]],14)))
    k.use('oak',()=>k.box(25.15,26,-.42,-.1,s*.95,s*1.5));k.use('iron',()=>{for(let i=0;i<5;i++)k.pipe([[25.2+i*.15,-.092,s*1],[25.2+i*.15,-.092,s*(1.18+i*.05)]],.012,6)})
  }
  k.use('steel',GREY,()=>k.pipe([[25.3,2.2,.35],[25.3,1.45,.35]],.15,14));pipes(18.6,26,[[-.34,.07,GREY,.1],[.34,.07,GREY,.1],[-.16,.016,RED,.06],[-.1,.014,DARK,.05],[-.04,.014,DARK,.05],[.02,.014,DARK,.05],[.1,.022,GREEN,.07],[-.24,.02,BLUE,.07]])
  wall(26.1,floors.diesel,0,.62,1.72,{names:['KOMBÜSE','DIESELRAUM'],sill:.16})
  k.link([[25.75,floors.diesel,0],[26.1,floors.diesel+.16,0],[26.5,floors.galley,0]])

  for(const s of [-1,1])hung(18.8,25.9,s,30,68,{dense:1.3})
  /* ---- Galley ---- */
  room('galley',26.13,27.7,{lamps:[[26.95,.05]],power:2,sees:['diesel','petty','motors','control'],plates:'lino'})
  box(26.2,26.9,-.06,.8,-1.22,-.5,'#55595b','dark',.02);k.use('dark','#1c1d1f',()=>{for(const [x,z,r] of [[26.38,-.7,.14],[26.38,-1.04,.14],[26.7,-.86,.1]])k.cyl(x,z,r,.8,.815,24)})
  k.use('iron',()=>{for(const x of [26.22,26.88])k.pipe([[x,.9,-.6],[x,.9,-.49]],.01,6);k.pipe([[26.2,.9,-.49],[26.9,.9,-.49]],.01,6);for(const x of [26.28,26.82])k.pipe([[x,.34,-.5],[x,.34,-.47]],.01,6);k.pipe([[26.25,.34,-.47],[26.85,.34,-.47]],.01,6);k.quad([26.25,.06,-.497],[26.85,.06,-.497],[26.85,.3,-.497],[26.25,.3,-.497]);k.quad([26.25,.4,-.497],[26.85,.4,-.497],[26.85,.72,-.497],[26.25,.72,-.497])})
  k.use('iron',[.9,.9,.9],()=>{k.lathe(26.38,-.7,[[0,.815],[.13,.815],[.14,.84],[.14,1.03],[.13,1.03],[.13,.84],[0,.84]],22);k.lathe(26.38,-1.04,[[0,.815],[.1,.815],[.11,.83],[.11,.95],[.02,.97],[.02,.99],[0,.99]],20);k.pipe([[26.38,.99,-.56],[26.38,1.0,-.4]],.01,6);k.pipe([[26.38,.9,-.95],[26.38,.92,-.72]],.01,6)})
  k.use('linen',[.96,.92,.8],()=>{k.soft(26.98,27.3,.83,.94,-1.05,-.9,.045);k.soft(27.02,27.34,.94,1.04,-1.03,-.9,.045)});cupboard(26.95,27.66,-.06,.82,-1.3,-.56,{n:2});cupboard(26.2,27.66,1.14,1.56,-1.35,-1.02,{n:3})
  cupboard(26.2,26.92,-.06,.6,1.15,.52,{n:1});k.use('oak',OAK,()=>{k.wall([26.92,.52],[26.2,.52],.6,.79);k.wall([26.92,1.15],[26.92,.52],.6,.79)});k.use('oak',[1.15,1.08,1],()=>k.sheet(40,1,(u,v)=>{const a=u*2*PI,c=cos(a),q=-sin(a),t=min(c>0?.37/c:c<0?-.37/c:9,q>0?.33/q:q<0?-.32/q:9),d=.22+(t-.22)*v;return [26.56+c*d,.8,.82+q*d]}));k.use('silver',()=>{k.lathe(26.56,.82,[[.25,.802],[.235,.812],[.215,.8],[.2,.72],[.14,.645],[.03,.635],[0,.635]],28);k.ball(26.56,.64,.82,.018,8);k.pipe([[26.56,.78,1.1],[26.56,1.02,1.1],[26.56,1.02,.9],[26.56,.97,.88]],.014,8,{round:.06})});k.use('oak',()=>k.box(26.2,26.92,.78,.8,.5,.57))
  // The after toilet was full of food at the beginning of a patrol.
  k.use('oak',OAK,()=>{k.box(26.98,27.02,-.06,1.7,.55,1.5);k.box(27.02,27.66,-.06,1.72,.55,.58)});k.at({x:27.34,y:1.18,z:.545,turn:180},()=>sign(k,'WC',.14,.09));k.use('brass',()=>facing(k,27.56,.9,.55,'z',()=>k.ball(0,.03,0,.022,10)))
  k.at({x:26.58,y:1.25,z:.98},()=>{for(let i=0;i<5;i++)k.use('silver',()=>k.at({x:-.28+i*.14},()=>{k.lathe(0,0,[[.035,0],[.04,.09],[.037,.09],[.032,.01],[0,.01]],12)}));k.use('oak',()=>{k.box(-.36,.36,-.03,0,-.1,.2);for(const x of [-.3,.3])k.box(x-.012,x+.012,-.16,-.03,-.06,.3)})})
  for(let i=0;i<5;i++)k.at({x:27.1+i*.13,y:1.72,z:-.55-.05*(i%2)},()=>k.use('leather',['#6a2d1e','#7a3a24','#8a4a2c'][i%3],()=>{k.ghost(()=>k.pipe([[0,.36,0],[0,.02,0]],.004,4));k.pipe([[0,.02,0],[0,-.3-.05*(i%3),0]],t=>.008+.032*sin(PI*min(1,t*1.02))**.5,10)}))
  pipes(26.2,27.7,runs);wall(27.72,floors.petty,0,.66,1.78,{surface:'oak',ink:OAK,rim:false})

  /* ---- Petty officers: eight bunks along the way to the engines ---- */
  room('petty',27.75,32.1,{lamps:[[28.6,-.05],[30.3,-.05],[31.8,-.3]],power:1.25,sees:['galley','control','diesel','motors'],plates:'lino'})
  const pair=(x0,long,z,s,ys,floor,o={})=>{const w=.58;for(const y of ys)k.at({x:x0,y,z:s>0?z:z-w},()=>berth(k,long,w,{rail:y>floor+.8?-s:0,seed:x0+y,head:o.head??(x0%2>1?1:-1)}));k.use('oak',OAK,()=>{k.box(x0,x0+long,floor,ys[0]-.17,s>0?z+.02:z-w,s>0?z+w:z-.02);for(const x of [x0,x0+long-.03])k.box(x,x+.03,floor,min(ys.at(-1)+.5,roof(x,z)-.05),z,z+s*.05)})}
  for(const x of [27.78,29.64])for(const s of [-1,1])pair(x,1.84,s>0?.46:-.66,s,[.42,1.14],floors.petty)
  for(const s of [-1,1]){k.use('oak',OAK,()=>{const z=s>0?1.06:-1.26;k.box(27.78,31.48,-.06,1.95,z,z+s*.02)});for(let x=27.82;x<31.3;x+=.62)cupboard(x,x+.6,1.52,min(1.86,roof(x,s*1)-.1),s>0?1.06:-1.26,s>0?.78:-.98)}
  // The folding tables of the plan stand between the bunks; only a strip remains to pass.
  for(const x of [28.3,29.72]){k.use('oak',[1.2,1.12,1],()=>k.soft(x,x+1.06,.62,.65,-.66+.02,-.3,.012));k.use('iron',()=>{for(const d of [.1,.96])k.pipe([[x+d,-.06,-.48],[x+d,.62,-.48]],.016,8)})}
  k.use('silver',()=>{k.lathe(28.6,-.5,[[0,.65],[.09,.65],[.11,.67],[.1,.67],[.08,.655],[0,.655]],20);k.lathe(29.0,-.42,[[0,.65],[.035,.65],[.04,.74],[.036,.74],[.032,.66],[0,.66]],14)});k.use('linen',()=>k.at({x:30.2,y:.651,z:-.48,turn:12},()=>{for(let i=0;i<4;i++)k.at({x:i*.045,turn:i*9},()=>k.soft(-.028,.028,0,.002,-.044,.044,.001))}))
  k.use('oak',OAK,()=>{k.box(31.5,31.53,-.06,1.9,-1.6,-.72);k.box(31.5,31.53,-.06,1.9,.5,1.7)});box(31.58,32,-.06,1.2,.8,1.5,GREY);box(31.5,32,.2,1.5,-1.5,-1.0,DARK,'dark');dial(31.8,1.25,-.99,'Z',.08);valve(31.8,.9,.79,'z',.09)
  pipes(27.8,32.3,runs)

  /* ---- Control room ---- */
  const wells={aft:32.43,fore:39.2},hatch=-.45
  k.zone('control',{ambient:[.1,.088,.07],sees:['petty','captain','tower'],near:['tower']})
  const a0=wells.aft-.02,f0=wells.fore+.02
  k.use('steel',WHITE,()=>{
    // The skin with the opening under the tower left out
    const low=Math.asin((floors.control-.12)/2.25),strip=(x0,x1,t0,t1,nx,nt)=>k.sheet(nx,nt,(u,v)=>{const x=x0+(x1-x0)*u,t=t1+(t0-t1)*v;return [x,Y(x)+R(x)*sin(t),R(x)*cos(t)]}),e=Math.acos(.34/2.25)
    strip(a0,36.02,low,PI-low,10,30);strip(36.7,f0,low,PI-low,8,30);strip(36.02,36.7,low,e,2,14);strip(36.02,36.7,PI-e,PI-low,2,14)
    for(let x=33.0;x<39;x+=FRAME)if(abs(x-36.36)>.4)k.pipe(Array.from({length:21},(_,i)=>{const t=low+(PI-2*low)*i/20;return [x,Y(x)+(R(x)-.045)*sin(t),(R(x)-.045)*cos(t)]}),.03,5,{caps:false})
  })
  const Fl=floors.control;k.use('tread',[.72,.72,.72],()=>{for(let x=a0;x<f0-.01;x+=.8){const e=min(f0,x+.8);k.box(x+.004,e-.004,Fl-.03,Fl,-2.2,2.2,{skip:'yzZ'})}});k.use('dark',()=>k.quad([a0,Fl-.035,2.2],[f0,Fl-.035,2.2],[f0,Fl-.035,-2.2],[a0,Fl-.035,-2.2]))
  for(const [x,z] of [[33.3,.1],[34.4,-.9],[34.6,.75],[36.9,.7],[37.3,-.8],[38.6,.1]])k.at({x,y:roof(x,z)-.06,z},()=>facing(k,0,0,0,'y',()=>cage(k,{power:.72,ink:WARM,reach:6})))
  const da=dome(a0+.12,-1,hatch),df=dome(f0-.12,1,hatch);lid(da+.1,.72,hatch-.5,100);lid(df-.1,.72,hatch-.5,-100)
  k.link([[31.9,floors.petty,hatch],[da,.3,hatch],[33,Fl,hatch]],{narrow:true});k.link([[38.7,Fl,hatch],[df,.3,hatch],[39.9,floors.captain,hatch]],{narrow:true})
  // Well of the attack periscope, the tube of the sky periscope, the ladder to the tower
  k.use('steel',[.82,.81,.74],()=>{k.lathe(35.35,0,[[.47,Fl],[.47,2.3]],32);for(const y of [Fl+.02,.9,1.9])k.lathe(35.35,0,[[.47,y-.03],[.5,y-.03],[.5,y+.03],[.47,y+.03]],32)});rivets(k,[35.35,.9,.5],[35.35,.9,.5],1,'Z')
  k.use('iron',[1.1,1.1,1.1],()=>k.cyl(37.75,0,.09,Fl,2.3,20));k.use('dark','#3b3f41',()=>{k.at({x:37.75,y:1.18},()=>{k.lathe(0,0,[[.14,-.34],[.17,-.3],[.17,.3],[.12,.36]],20);k.soft(-.3,-.14,-.1,.14,-.09,.09,.03)});for(const s of [-1,1])k.pipe([[37.75,1.02,s*.15],[37.75,1.0,s*.34],[37.75,.8,s*.36]],.02,8,{round:.06});k.pipe([[37.47,1.2,-.035],[37.37,1.2,-.035]],.03,10);k.pipe([[37.47,1.2,.035],[37.37,1.2,.035]],.022,10)})
  ladder(k,[36.28,Fl,0],[36.28,2.3,0],.36)
  // Chart table to port, with a chart, dividers and a lamp of its own
  cupboard(34.1,35.5,Fl,.66,-2.02,-1.36,{n:2,rows:3});k.use('oak',OAK,()=>k.soft(34.05,35.55,.66,.7,-2.04,-1.26,.012));k.ghost(()=>k.at({x:34.78,y:.702,z:-1.64},()=>facing(k,0,0,0,'Y',()=>k.at({roll:-90},()=>sign(k,'chart',1.18,.66,{kind:'chart'})))))
  k.use('brass',()=>{k.pipe([[34.6,.712,-1.5],[34.78,.716,-1.62],[34.66,.712,-1.7]],.004,5);k.pipe([[35.3,.7,-1.95],[35.3,1.05,-1.95],[35.18,1.12,-1.8]],.008,6,{round:.08});});k.use('dark',GREEN,()=>k.at({x:35.14,y:1.1,z:-1.76},()=>k.lathe(0,0,[[.09,-.05],[.05,.02],[0,.03]],16)));k.at({x:35.14,z:-1.76},()=>{k.ghost(()=>k.use('glow',[5,4,2.6],()=>k.ball(0,1.06,0,.025,8)));k.lamp(0,1.02,0,[.2,.15,.09],{reach:2.5})})
  k.use('oak',[1.15,1.05,.9],()=>{k.soft(34.2,34.75,.702,.712,-1.37,-1.34,.004)})
  // Gyro compass, ballast pump, trim pump and switch boxes to port
  k.use('steel','#a9b0a6',()=>{k.lathe(35.95,-1.5,[[.27,Fl],[.27,.3],[.24,.45],[.24,.62],[.12,.72],[0,.73]],24)});dial(35.95,.73,-1.5,'Y',.11)
  k.use('worn','#8f9a92',()=>{k.lathe(32.98,-1.55,[[.3,Fl],[.3,-.1],[.2,.0],[.24,.1],[.24,.66],[.3,.7],[.3,1.1],[.22,1.22],[0,1.24]],24);k.lathe(33.62,-1.72,[[.2,Fl],[.2,.34],[.13,.4],[.16,.48],[.16,.95],[0,1]],20);k.pipe([[32.98,.05,-1.55],[33.3,.05,-1.4],[33.62,.05,-1.72]],.07,10,{round:.15})})
  for(const [x,y0,y1,z,w] of [[36.5,.25,1.3,-1.86,.34],[37.1,.4,1.35,-1.84,.3],[37.55,.1,1.3,-1.86,.36],[38.15,.2,1.25,-1.84,.34]]){box(x,x+w*1.3,y0,y1,z-.1,z+.16,'#8b9189');dial(x+w*.65,y1-.18,z+.16,'Z',.075,{needle:20+next()*60});k.use('dark','#1d1f20',()=>k.box(x+w*.35,x+w*.95,y0+.12,y0+.3,z+.16,z+.19))}
  k.use('worn','#8f9a92',()=>{k.lathe(37.7,-1.6,[[.2,Fl],[.2,0],[0,.02]],18);k.lathe(38.4,-1.5,[[.24,Fl],[.24,.06],[0,.09]],18)})
  // The blowing and flooding stand to starboard: rows of red, green and grey wheels on their pipes
  const S=1.42;box(32.7,34.05,Fl,.5,S-.02,S+.6,'#9aa198');for(let i=0;i<9;i++)for(let j=0;j<3;j++)valve(32.8+i*.145,.66+j*.2,S+.02,'z',.062,[RED,GREEN,GREY][(i+j)%3===0?0:(i*j)%3],.08)
  for(let i=0;i<9;i++)k.use(i%3?'steel':'copper',i%3?GREY:[1,1,1],()=>k.pipe([[32.8+i*.145,.5,S+.07],[32.8+i*.145,1.24,S+.07],[32.8+i*.145,1.5,S-.02],[32.8+i*.145,1.86,1.1]],.018,7,{round:.1}))
  for(let i=0;i<4;i++)dial(32.95+i*.3,1.38,S-.02,'z',.1,{needle:30+next()*50,red:i===1?60:0});valve(32.72,.22,.95,'x',.22,RED,.14,.36);k.at({x:33.4,y:1.58,z:1.28,turn:180},()=>sign(k,'ANBLASEN',.34,.06))
  k.use('steel','#9aa198',()=>{for(const x of [34.28,34.75]){k.lathe(x,1.5,[[.2,Fl],[.2,.62],[.14,.72],[0,.74]],20)}});dial(34.28,.74,1.5,'Y',.1);dial(34.75,.74,1.5,'Y',.1)
  // The two hydroplane stands, looking to starboard, each with its large wheel for the hand drive, depth gauges between them
  for(const [i,x] of [[0,36.55],[1,37.75]]){
    box(x-.3,x+.3,Fl,.72,1.34,1.9,'#7c847e');k.at({x,y:.72,z:1.32},()=>{k.use('dark','#26292b',()=>k.soft(-.22,.22,0,.1,-.06,.2,.02));for(const d of [-.1,.1])k.use('paint',d<0?RED:GREEN,()=>k.cyl(d,-.0,.032,.1,.125,14))})
    valve(x,.28,1.34,'z',.27,DARK,.1,.34);k.at({x,z:.78},()=>{k.use('leather','#4a2f20',()=>k.soft(-.17,.17,.12,.19,-.17,.17,.03));k.use('iron',()=>{k.cyl(0,0,.028,Fl,.12,10);k.cyl(0,0,.15,Fl,Fl+.02,16)})})
    dial(x,1.12,1.56,'z',.13,{needle:50,ticks:20});k.at({x,y:1.3,z:1.56,turn:180},()=>sign(k,i?'VORN':'ACHTERN',.2,.045))
  }
  box(36.3,38.1,.9,1.5,1.58,1.86,'#8b9189');dial(37.15,1.24,1.58,'z',.2,{needle:18,ticks:25,red:90});k.at({x:37.15,y:.98,z:1.57,turn:180},()=>sign(k,'TIEFE  m',.24,.05))
  // Papenberg: the fine depth gauge, a column of water
  k.use('brass',()=>{for(const d of [-.035,.035])k.pipe([[37.46+d,.95,1.55],[37.46+d,1.5,1.55]],.007,6)});k.use('glow',[.5,.62,.6],()=>k.box(37.44,37.48,.96,1.24,1.55,1.56))
  // Helmsman at the forward bulkhead: buttons, compass repeater, engine telegraphs
  box(38.5,38.78,Fl,.78,.25,.72,'#7c847e');k.use('paint',RED,()=>k.cyl(38.6,.38,.03,.78,.805,14));k.use('paint',GREEN,()=>k.cyl(38.6,.6,.03,.78,.805,14));dial(38.95,1.12,.48,'x',.17,{needle:60,ticks:36,back:.24});for(const z of [.0,.95])k.at({x:38.95,y:1.18,z},()=>facing(k,0,0,0,'x',()=>{k.use('brass',()=>k.lathe(0,0,[[.13,0],[.13,.06],[.115,.07]],24));gauge(k,.115,{needle:z?70:68,ticks:8,back:.24})}))
  k.at({x:38.2,z:.48},()=>{k.use('leather','#4a2f20',()=>k.soft(-.17,.17,.12,.19,-.17,.17,.03));k.use('iron',()=>{k.cyl(0,0,.028,Fl,.12,10);k.cyl(0,0,.15,Fl,Fl+.02,16)})})
  pipes(32.6,39.1,[[-.95,.03,GREY],[-.85,.018,RED,.07],[-.78,.018,GREEN,.07],[-.7,.03,GREY,.1],[.7,.04,GREY,.12],[.82,.022,GREEN,.09],[.9,.018,RED,.08],[.98,.018,BLUE,.08],[1.06,.018,GREY,.08],[1.15,.03,GREY,.1],[-1.05,.014,DARK,.06],[-1.11,.014,DARK,.06],[-1.17,.014,DARK,.06]])
  for(const [x,z,ink] of [[33.5,.62,RED],[34.1,.62,RED],[35.9,.66,GREEN],[38.1,-.62,RED],[36.95,-.66,GREEN]])valve(x,roof(x,z)-.12,z,'y',.11,ink,.12)

  for(const s of [-1,1])hung(32.6,39.1,s,s>0?4:6,66,{dense:1.5});hung(36.4,39,-1,-4,30,{dense:1})
  /* ---- Conning tower ---- */
  k.zone('tower',{ambient:[.1,.088,.07],sees:['control','bridge'],near:['control']});const T0=2.3,T1=4.42,tower=(u,v,g=0)=>{const a=u*2*PI;return [36+(1.48-g)*cos(a),T0+(T1-T0)*v,-(.92-g)*sin(a)]}
  const around=(y,r,x,z,rx,rz,cx=36,face=1)=>k.sheet(36,4,(u,v)=>{const a=(face>0?u:1-u)*2*PI,ix=x+r*cos(a),iz=z-r*sin(a),d=[cos(a)/rx,-sin(a)/rz],o=[(ix-cx)/rx,iz/rz],b=o[0]*d[0]+o[1]*d[1],aa=d[0]**2+d[1]**2,c=o[0]**2+o[1]**2-1,t=(-b+sqrt(b*b-aa*c))/aa;return [ix+cos(a)*t*v,y,iz-sin(a)*t*v]},{lie:true})
  k.use('steel',WHITE,()=>{k.sheet(40,8,(u,v)=>tower(1-u,v));around(T1,.31,36.62,0,1.48,.92,36,1)})
  k.use('tread',[.75,.75,.75],()=>around(T0+.01,.32,36.36,0,1.46,.9,36,-1));k.use('iron',()=>{k.lathe(36.36,0,[[.32,2.16],[.36,2.16],[.36,2.38],[.32,2.38],[.31,2.27],[.32,2.16]],28);k.lathe(36.62,0,[[.31,4.38],[.36,4.38],[.36,4.92],[.31,4.92],[.3,4.6],[.31,4.38]],28)})
  k.at({x:36.36+.3,y:2.42,z:-.1},()=>k.at({tip:78},()=>k.use('steel','#c9c7ba',()=>{k.lathe(.34,0,[[.35,0],[.35,.04],[.2,.1],[0,.11]],24);k.lathe(.34,0,[[0,-.01],[.35,0]],24);k.box(-.12,.08,0,.03,-.07,.07)})))
  // The attack periscope with its saddle; fire control at the wall
  k.use('iron',[1.1,1.1,1.1],()=>k.cyl(35.35,0,.09,T0,T1,20));k.use('dark','#34383a',()=>{k.lathe(35.35,0,[[.15,3.2],[.2,3.24],[.2,3.75],[.14,3.82]],22);k.soft(35.5,35.68,3.46,3.64,-.08,.08,.03);k.pipe([[35.66,3.55,0],[35.76,3.55,0]],.032,12);for(const s of [-1,1])k.pipe([[35.35,3.34,s*.19],[35.42,3.3,s*.4],[35.5,3.3,s*.42]],.02,8,{round:.05});k.pipe([[35.35,2.5,.1],[35.6,2.6,.1],[35.78,2.78,.05]],.03,8,{round:.1})});k.use('leather','#4a2f20',()=>k.soft(35.66,35.98,2.78,2.86,-.13,.13,.035))
  box(36.9,37.3,3.0,3.7,-.5,-.12,'#6e7671');dial(36.9,3.48,-.31,'x',.1,{ticks:36,needle:55});dial(36.9,3.22,-.31,'x',.08,{needle:30});box(35.7,36.3,3.0,3.72,.68,.94,'#4b5153','dark');for(let i=0;i<4;i++)dial(35.84+(i%2)*.3,3.2+(i>>1)*.34,.68,'z',.1,{needle:20+next()*70,ticks:18});k.at({x:36,y:3.8,z:.74,turn:180},()=>sign(k,'VORHALTRECHNER',.42,.055))
  box(35.7,36.2,2.9,3.3,-.96,-.7,'#4b5153','dark');for(let i=0;i<5;i++)k.use('paint',i<4?RED:GREEN,()=>facing(k,35.78+i*.08,3.1,-.7,'Z',()=>k.cyl(0,0,.018,0,.02,10)));k.at({x:35.95,y:3.38,z:-.77},()=>sign(k,'ROHR  I  II  III  IV  V',.44,.05))
  for(const [x,z] of [[35.9,.35],[36.1,-.4]])k.at({x,y:T1-.01,z},()=>facing(k,0,0,0,'y',()=>cage(k,{power:.5,ink:WARM,reach:4})))
  const at=(a,y,g=.05)=>{const t=a*rad;return [36+(1.48-g)*cos(t),y,-(.92-g)*sin(t)]},ring=(a,b,y,g,n=14)=>Array.from({length:n+1},(_,i)=>at(a+(b-a)*i/n,y,g))
  for(const [y,w,ink] of [[4.22,.03,GREY],[4.13,.018,RED],[4.07,.018,GREEN],[4.01,.012,DARK],[3.97,.012,DARK]])k.use('steel',ink,()=>k.pipe(ring(24,336,y,.05),w,8,{caps:false}))
  for(const [a,w,ink] of [[62,.026,GREY],[68,.014,RED],[112,.02,GREY],[140,.03,'copper'],[152,.014,GREEN],[205,.03,GREY],[214,.014,DARK],[238,.02,'copper'],[300,.022,GREY],[306,.014,RED]])k.use(ink==='copper'?'copper':'steel',ink==='copper'?[1,1,1]:ink,()=>k.pipe([at(a,2.32,.05),at(a,3.2,.05),at(a,4.2,.05)],w,8))
  for(const [a,y,w,ink] of [[62,2.9,.1,RED],[112,2.75,.09,GREEN],[140,3.35,.07,RED],[205,2.95,.11,DARK],[238,3.3,.07,GREEN],[300,2.95,.09,RED]]){const t=a*rad,[x,,z]=at(a,y,.09);k.at({x,y,z,turn:a+180},()=>facing(k,0,0,0,'X',()=>{k.use('brass',()=>k.cyl(0,0,w*.4,-.05,.03,10));k.at({y:.03},()=>wheel(k,w,{ink,stem:.07,spokes:w>.08?5:3}))}));void t}
  // Frames of the tower, rivets, a clock, a speaking tube with its whistle, the lever box of the firing switch, a switch box with cables
  k.use('steel',WHITE,()=>{for(const a of [30,80,125,180,225,280,330])k.pipe([at(a,T0,.02),at(a,T1,.02)],.022,6)})
  k.at({x:at(164,3.62,.07)[0],y:3.62,z:at(164,3.62,.07)[2],turn:344},()=>facing(k,0,0,0,'X',()=>gauge(k,.11,{needle:64,ticks:12})));k.at({x:at(194,3.6,.07)[0],y:3.6,z:at(194,3.6,.07)[2],turn:14},()=>facing(k,0,0,0,'X',()=>gauge(k,.13,{needle:22,ticks:20,red:80})))
  for(const a of [176,182]){const [x,,z]=at(a,3,.09);k.use('brass',()=>{k.pipe([[x,2.34,z],[x,3.1,z],[x+.06,3.2,z],[x+.13,3.22,z]],.02,9,{round:.05});facing(k,x+.13,3.22,z,'X',()=>k.lathe(0,0,[[.02,0],[.045,.05],[.04,.05],[.015,0]],14))})}
  {const [x,,z]=at(222,3.5,.1);k.at({x,y:3.5,z,turn:42},()=>{k.use('steel','#8b9189',()=>k.soft(-.02,.1,-.16,.16,-.14,.14,.015));k.use('dark','#1d1f20',()=>{for(let i=0;i<3;i++)k.soft(.1,.13,-.1,.1,-.1+i*.08,-.05+i*.08,.006)});k.use('dark',()=>{for(const d of [-.06,0,.06])k.pipe([[.03,.16,d],[.0,.5,d]],.008,5)})})}
  k.use('copper',()=>k.pipe([[35.35,T1,.14],[35.47,4.1,.15],[35.47,3.86,.12]],.014,7,{round:.08}));k.use('iron',()=>{for(const s of [-1,1])k.pipe([[35.35+s*.16,T0,-.2],[35.35+s*.16,T1,-.2]],.02,8)})
  k.use('brass',()=>k.lathe(35.35,0,[[.13,4.28],[.16,4.3],[.16,4.4],[.13,4.42]],22))
  ladder(k,[36.98,T0,0],[36.9,4.95,0],.32);k.link([[36.05,Fl,0],[36.3,1,0],[36.36,2.32,0],[36.75,T0+.01,.36]],{inside:true,narrow:true})

  /* ---- Captain, radio, listening room ---- */
  room('captain',39.35,42.4,{lamps:[[40.1,.0],[41.7,-.05]],power:1.15,sees:['control','officers','chiefs'],plates:'lino'})
  // To starboard the wall of the two cabins with their sliding doors
  const cabin=(x0,x1,z,doors,top=1.95)=>k.use('oak',OAK,()=>{k.wall([x1,z],[x0,z],0,top,doors.map(([a,b,c=0,d=1.72])=>[x1-b,x1-a,c,d]),{deep:.035});for(let x=x0+.02;x<x1-.3;x+=.5)if(!doors.some(([a,b])=>x+.46>a&&x<b)){for(const [a,b] of [[.1,.95],[1.05,1.8]]){k.box(x,x+.46,a,a+.04,z-.012,z);k.box(x,x+.46,b-.04,b,z-.012,z);k.box(x,x+.04,a,b,z-.012,z);k.box(x+.42,x+.46,a,b,z-.012,z)}}})
  cabin(39.3,42.4,.32,[[39.9,40.55],[41.5,42.1]]);k.use('oak',OAK,()=>k.box(40.98,41.02,0,2.1,.35,2.2))
  const radio=(x0,x1)=>{k.use('oak',[1.1,1.05,.95],()=>k.soft(x0,x1,.68,.72,1.32,1.95,.01));box(x0,x1,0,.66,1.5,1.95,'#4b5153','dark')
    for(let x=x0+.03;x<x1-.3;x+=.5)for(const y of [.74,1.1]){box(x,x+.46,y,y+.33,1.5,1.82,'#43484a','dark',.01);dial(x+.12,y+.2,1.5,'z',.06,{needle:next()*90});dial(x+.34,y+.2,1.5,'z',.06,{needle:next()*90});for(let i=0;i<4;i++)k.use('dark','#111111',()=>facing(k,x+.07+i*.105,y+.07,1.5,'z',()=>k.cyl(0,0,.022,0,.025,12)));k.use('glow',[1.6,1.1,.4],()=>k.box(x+.21,x+.25,y+.25,y+.27,1.492,1.5))}}
  radio(39.45,40.9);radio(41.1,42.3);k.use('dark','#191a1b',()=>{k.soft(40.2,40.42,.72,.78,1.34,1.48,.01);k.pipe([[40.25,.8,1.41],[40.4,.8,1.41]],.01,6);k.at({x:41.6,y:.74,z:1.42},()=>{for(const s of [-1,1])k.at({x:s*.08},()=>k.cyl(0,0,.045,0,.03,14));k.pipe([[-.08,.02,0],[-.07,.02,.16],[.07,.02,.16],[.08,.02,0]],.006,5,{round:.06})})});valve(42.05,.98,1.5,'z',.17,DARK,.12)
  for(const x of [39.95,41.7])k.at({x,z:.98},()=>{k.use('leather','#4a2f20',()=>k.soft(-.17,.17,.4,.46,-.17,.17,.025));k.use('iron',()=>{for(const [a,b] of [[-.13,-.13],[.13,-.13],[-.13,.13],[.13,.13]])k.pipe([[a,0,b],[a*.8,.4,b*.8]],.012,6)})});for(const x of [40.15,41.7])k.at({x,y:1.9,z:1},()=>facing(k,0,0,0,'y',()=>cage(k,{power:.6,ink:WARM,reach:3})))
  k.at({x:40.22,y:1.79,z:.3,turn:180},()=>sign(k,'FUNKRAUM',.3,.06));k.at({x:41.8,y:1.79,z:.3,turn:180},()=>sign(k,'HORCHRAUM',.32,.06))
  // The captain's corner: a bunk, a folding desk, a green curtain instead of a door
  k.at({x:40.26,y:.46,z:-1.72},()=>berth(k,1.88,.66,{seed:4,cover:'linen',blanket:'#35506b'}));k.use('oak',OAK,()=>{k.box(40.26,42.14,0,.3,-1.72,-1.08);k.box(40.22,40.26,0,2,-1.8,-1.0);k.box(42.14,42.18,0,2,-1.8,-.45);k.box(40.26,42.14,0,2,-1.76,-1.73)});cupboard(40.26,42.14,1.34,1.78,-1.72,-1.44,{n:3})
  cupboard(41.5,42.14,0,.74,-1.05,-.52,{rows:2});k.use('oak',[1.15,1.08,1],()=>k.soft(41.46,42.14,.74,.77,-1.06,-.5,.01));k.use('linen',()=>k.at({x:41.78,y:.772,z:-.78,turn:8},()=>k.box(-.15,.15,0,.012,-.1,.1)));k.use('leather','#262a33',()=>k.at({x:41.95,y:.77,z:-.94},()=>k.lathe(0,0,[[.12,0],[.12,.05],[.15,.09],[0,.1]],20)));k.use('linen',()=>k.at({x:41.95,y:.865,z:-.94},()=>k.lathe(0,0,[[.15,0],[.13,.03],[0,.035]],20)))
  k.ghost(()=>k.use('cloth','#3e6144',()=>k.sheet(40,10,(u,v)=>[40.3+.62*u,.12+1.72*v,-.98+.035*sin(u*50)*(1.1-v*.5)],{both:true})));k.use('brass',()=>k.pipe([[40.26,1.86,-.98],[42.14,1.86,-.98]],.01,7));box(39.6,40.15,.1,1.3,-1.85,-1.5,'#8b9189');for(let i=0;i<4;i++)dial(39.74+(i%2)*.27,.95+(i>>1)*.2,-1.5,'Z',.07,{needle:30+i*14});for(let i=0;i<5;i++)k.use('dark','#1d1f20',()=>k.box(39.66+i*.09,39.72+i*.09,.55,.72,-1.5,-1.47))
  pipes(39.5,42.4,runs);wall(42.42,0,-.02,.66,1.8,{surface:'oak',ink:OAK,rim:false,thick:.04})

  /* ---- Officers and chief petty officers ---- */
  room('officers',42.45,44.25,{lamps:[[42.9,.1],[43.9,.1]],power:1.35,sees:['captain','chiefs','bow','control'],plates:'lino'})
  const mess=(x0,x1,tz)=>{const L=x1-x0;for(const s of [-1,1]){const z=s>0?.78:-1.06-.58+.58;pair(x0,L,s>0?.76:-1.04,s,[.44,1.2],0);k.use('oak',OAK,()=>{const q=s>0?1.36:-1.64;k.box(x0,x1,0,1.9,q,q+s*.02)});cupboard(x0,x1,1.55,1.84,s>0?1.36:-1.64,s>0?1.1:-1.36,{n:3})}
    k.use('oak',[1.2,1.12,1],()=>k.soft(x0+.3,x1-.35,.66,.69,-.98,-.42,.012));k.use('iron',()=>{for(const x of [x0+.5,x1-.55])k.cyl(x,-.7,.022,0,.66,10)})}
  mess(42.48,44.22);k.use('silver',()=>{k.lathe(43.1,-.72,[[0,.69],[.1,.69],[.12,.71],[.11,.71],[.09,.695],[0,.695]],20);k.lathe(43.5,-.8,[[0,.69],[.06,.69],[.075,.76],[.06,.84],[.03,.86],[0,.87]],18)});k.use('linen',()=>{k.lathe(43.32,-.56,[[0,.69],[.035,.69],[.042,.75],[.036,.75],[.03,.7],[0,.7]],14)})
  pipes(42.5,44.2,runs);wall(44.27,0,-.02,.66,1.8,{surface:'oak',ink:OAK,rim:false,thick:.04})
  room('chiefs',44.3,46.87,{lamps:[[45.2,0],[46.5,0]],power:1.2,sees:['officers','bow','captain'],plates:'lino'});mess(44.33,46.08)
  k.use('oak',OAK,()=>{for(const s of [-1,1]){k.box(46.1,46.13,0,1.9,s*.62,s*1.9);k.wall(s>0?[46.85,.62]:[46.13,-.62],s>0?[46.13,.62]:[46.85,-.62],0,1.9,[[.08,.64,0,1.68]],{deep:.03});k.box(46.22,46.76,.02,1.67,s*.63,s*.655)}});for(const s of [-1,1])k.use('brass',()=>facing(k,46.7,.9,s*.62,s>0?'z':'Z',()=>k.ball(0,.03,0,.022,10)));k.at({x:46.5,y:1.78,z:-.615},()=>sign(k,'WC',.12,.07));k.at({x:46.5,y:1.78,z:.615,turn:180},()=>sign(k,'PROVIANT',.26,.055))
  pipes(44.3,46.8,runs);wall(46.9,0,-.02,.62,1.72,{names:['BUGRAUM','OBERFELDWEBELRAUM'],sill:.14});k.link([[46.55,0,0],[46.9,.14,0],[47.3,floors.bow,0]])

  /* ---- Bow torpedo room ---- */
  room('bow',46.93,55.6,{lamps:[[47.6,0],[49.4,0],[51.3,0],[53,0],[54.3,0]],power:1.35,sees:['chiefs','officers','captain']})
  const B=floors.bow
  for(let i=0;i<3;i++)for(const s of [-1,1]){const x=47.92+i*1.8,z=s*.68;for(const y of [.36,1.02])k.at({x:x+.03,y,z:s>0?z:z-.56},()=>berth(k,1.72,.56,{rail:y>1?-s:0,frame:'steel',ink:GREY,seed:i*3+y,head:-1}));k.use('iron',()=>{for(const q of [x,x+1.8])k.pipe([[q,B,z],[q,min(1.62,roof(q,z)-.03),z]],.018,8)})}
  // A torpedo in its rail under the lowered planks, one on the trolley along the middle
  const torpedo=(x,y,z,long=7.16)=>facing(k,x,y,z,'X',()=>{k.use('steel','#3e4443',()=>k.lathe(0,0,[[0,long],[.1,long-.02],[.19,long-.12],[.25,long-.34],[.2665,long-.62],[.2665,1.5]],28));k.use('iron',[.95,.95,.93],()=>k.lathe(0,0,[[.2665,1.5],[.25,1.1],[.19,.62],[.12,.34],[.07,.24]],28));k.use('brass',()=>{for(const y0 of [.06,.2])for(let i=0;i<3;i++)k.at({y:y0,turn:i*120+(y0>.1?60:0)},()=>k.at({roll:y0>.1?30:-30},()=>k.soft(.03,.2,-.05,.05,-.006,.006,.005)));k.cyl(0,0,.05,.02,.28,12);k.lathe(0,0,[[.03,long-.02],[.03,long+.06],[0,long+.07]],10)});k.use('steel','#3e4443',()=>{for(let i=0;i<4;i++)k.at({y:.55,turn:i*90},()=>k.box(.14,.265,-.16,.24,-.006,.006))})})
  for(const s of [-1,1])torpedo(47.15,B-.36,s*1.02);for(const s of [-1,1])k.use('tread',[.7,.7,.7],()=>k.box(47,54.4,B-.02,B+.012,s*.62,s*1.34))
  k.use('iron',()=>{k.pipe([[47.2,roof(48,0)-.13,0],[54.4,roof(54,0)-.13,0]],.03,8)});k.use('dark',()=>{for(const x of [49.1,51.8]){const y=roof(x,0)-.13;k.soft(x-.07,x+.07,y-.14,y+.04,-.06,.06,.02);k.pipe([[x,y-.14,0],[x,y-.34,0]],.008,5)}})
  // The four tubes and their doors
  let n=0;const roman=['I','II','III','IV'];for(const y of [1.02,.18])for(const s of [1,-1]){tube(54.62,y,s*.42,'x',0,1);k.at({x:54.36,y:y+.44,z:s*.42,turn:-90},()=>sign(k,'ROHR '+roman[n++],.2,.055))}
  k.use('steel',WHITE,()=>{const x=55.1;k.sheet(36,3,(u,v)=>{const a=u*2*PI;return [x-.0,Y(x)+R(x)*v*sin(a),R(x)*v*cos(a)]},{both:true})});for(const s of [-1,1]){for(let i=0;i<4;i++)valve(54.5,.1+i*.38,s*.98,'x',.075,[RED,GREEN,GREY][i%3],.14,.3);k.use('copper',()=>{for(let i=0;i<4;i++)k.pipe([[54.95,.1+i*.38,s*.9],[54.75,.15+i*.38,s*(1.0+i*.03)],[53.6,1.4+i*.06,s*(1.12-i*.05)]],.014,6,{round:.15})});dial(54.45,1.56,s*.34,'x',.09,{needle:60,back:.2});dial(54.45,1.62,s*.12,'x',.07,{needle:40,back:.2})}
  k.use('oak',[1.15,1.05,.9],()=>k.soft(50.2,51.2,.46,.49,-.28,.28,.012));k.use('iron',()=>{for(const x of [50.35,51.05])for(const z of [-.2,.2])k.pipe([[x,B,-z],[x,.46,z]],.012,6)})
  for(let i=0;i<4;i++)k.use('cloth','#8a8263',()=>k.ghost(()=>k.at({x:48.3+i*1.5,y:roof(49+i,.35)-.16,z:(i%2?-1:1)*.42},()=>k.sheet(12,8,(u,v)=>[1.1*(u-.5),-.16*sin(u*PI),.16*(v-.5)-.0+.02*sin(v*9)],{both:true}))));for(let i=0;i<5;i++)k.use('linen',[.92,.82,.62],()=>k.soft(49.0+i*.3,49.26+i*.3,roof(49,.3)-.27,roof(49,.3)-.16,-.5,-.36,.045))
  pipes(47,54.3,[[-.55,.024,GREY],[-.47,.016,RED,.07],[.5,.028,GREY],[.42,.016,GREEN,.07],[.58,.014,BLUE,.07],[-.16,.012,DARK,.05],[.16,.012,DARK,.05]])

  for(const s of [-1,1])hung(47.1,54.2,s,8,62,{dense:1.1})
  /* ---- Bridge and deck ---- */
  outside(k,{cage,facing,wheel,gauge})
  k.link([[36.75,T0+.01,.36],[36.9,3.4,0],[36.62,4.92,0],[37.3,4.9,.45]],{inside:true,narrow:true})
  const done=k.done();done.sky={sun:[.42,.34,-.76],zenith:'#44647e',horizon:'#b9c4c6',glow:'#ffcf96',cloud:.62,sea:{level:SEA,deep:'#0d2b33',wave:.8,run:5,hull:[36.35,0,1.85,1.08]}};done.start={at:[37.45,4.9,-.35],to:[44,5.3,-1]};return done
}

/** The boat above the water, drawn as far as one can see it from the bridge and from her deck. */
function outside(k,{cage,facing}){
  k.zone('bridge',{ambient:[.05,.06,.07],sky:[.62,.72,.84],sun:{to:[.42,.5,-.76].map(v=>v/1.0),power:[1.5,1.25,.95]},sees:['tower'],cube:.13,open:true})
  const SHIP='#6d7677',LOW='#50585a',breadth=[[1,.15],[5,.75],[10,1.15],[18,1.5],[26,1.75],[33,1.95],[38,1.95],[46,1.75],[54,1.35],[60,.95],[64,.55],[66.8,.06]],top=[[1,2.55],[8,2.85],[18,3.02],[30,3.06],[40,3.08],[54,3.3],[62,3.65],[66.8,4.05]]
  const wide=x=>along(breadth,x),high=x=>along(top,x)
  k.fine(1.2,()=>{
    k.use('steel',SHIP,()=>{for(const s of [-1,1])k.sheet(90,5,(u,v)=>{const x=s>0?1+65.8*u:66.8-65.8*u,w=wide(x);return [x,lerp2(high(x),1.15,v),s*(w+(v**1.5)*min(.5,w*.34))]},{both:true})
      // Saddle tanks, half awash
      for(const s of [-1,1])k.sheet(60,7,(u,v)=>{const x=s>0?13+41*u:54-41*u,g=sin(max(0,min(1,(x-13)/41))*PI)**.45,a=(v*.62-.05)*PI;return [x,1.05+1.05*g*cos(a),s*(wide(x)*.96+1.05*g*sin(a))]},{both:true})})
  })
  function lerp2(a,b,t){return a+(b-a)*t}
  // Planks along the boat, steel at both ends; the tower stands in the middle.
  k.use('deck',[.4,.39,.37],()=>{for(let x=6;x<60;x+=.9){const a=x,b=x+.9;if(a>33.5&&b<39){const e=x=>abs(x-36.35)<2?1.17*sqrt(1-((x-36.35)/2)**2):0;for(let c=a;c<b-.01;c+=.15){const d=c+.15;k.quad([c,high(c),wide(c)],[d,high(d),wide(d)],[d,high(d),e(d)],[c,high(c),e(c)]);k.quad([c,high(c),-e(c)],[d,high(d),-e(d)],[d,high(d),-wide(d)],[c,high(c),-wide(c)])}}else k.quad([a,high(a),wide(a)],[b,high(b),wide(b)],[b,high(b),-wide(b)],[a,high(a),-wide(a)])}})
  k.use('steel',LOW,()=>{for(const [a,b] of [[1,6],[60,66.8]])for(let i=0;i<6;i++){const x=a+(b-a)*i/6,e=a+(b-a)*(i+1)/6;k.quad([x,high(x),wide(x)],[e,high(e),wide(e)],[e,high(e),-wide(e)],[x,high(x),-wide(x)])}})
  // Flooding slots
  k.use('dark','#151819',()=>{for(const s of [-1,1])for(let x=7;x<59;x+=.52){if(x>13&&x<54)continue;const w=wide(x+.13)+.03;s>0?k.quad([x,high(x)-.62,w],[x+.3,high(x)-.62,w],[x+.3,high(x)-.5,w],[x,high(x)-.5,w]):k.quad([x+.3,high(x)-.62,-w],[x,high(x)-.62,-w],[x,high(x)-.5,-w],[x+.3,high(x)-.5,-w])}})
  // Tower: bulwark around the bridge, platform with the 2 cm gun
  const B=4.9,P=(a,o=0)=>{const c=cos(a),s=sin(a);return [36.35+(c>0?2.05:1.9)*c*(1+o),-(1.22*(1+o))*s]}
  const open=.3
  k.use('steel',SHIP,()=>{
    // Outer and inner skin: open at the back, where the platform begins
    const ang=u=>PI*(1-open/1)-(2*PI*(1-open))*u+0
    k.sheet(56,10,(u,v)=>{const a=-ang(u),[x,z]=P(a,.0+.05*max(0,v-.72)),y=lerp2(3.0,6.3,v);return [x,y,z]});k.sheet(56,6,(u,v)=>{const a=ang(u),[x,z]=P(a,-.045+.05*max(0,v-.6)),y=lerp2(B,6.3,v);return [x,y,z]})
    k.pipe(Array.from({length:41},(_,i)=>{const [x,z]=P(-ang(i/40),-.005);return [x,6.3,z]}),.045,8)
    for(const s of [-1,1]){const q=s*1.22;k.box(33.2,36.2,3,B-.02,q-.02*s,q,{})}
  })
  const plate=[];for(let i=0;i<=30;i++){const a=-2.1+4.2*i/30;plate.push([36.35+2*cos(a),1.18*sin(a)])}
  k.use('deck',[.4,.39,.37],()=>{const r=1.72;const ring=[];for(let i=0;i<=26;i++){const a=.72+(2*PI-1.44)*i/26;ring.push([32.7+r*cos(a),r*sin(a)])}
    k.plate([...ring.map(([x,z])=>[x,z])],B-.05,B);// the bridge floor leaves the hatch open
    const hole=.34;k.sheet(40,3,(u,v)=>{const a=-u*2*PI,ix=36.62+hole*cos(a),iz=-hole*sin(a),ca=cos(a),sa=-sin(a);let t=9;t=min(t,ca>0?(38.34-ix)/ca:(33.75-ix)/ca);t=min(t,(1.16-abs(iz)*Math.sign(iz*sa))/abs(sa||1e-9));const ex=ix+ca*t*v,ez=iz+sa*t*v,lim=ex>36.35?1.18*sqrt(max(0,1-((ex-36.35)/2.03)**2)):1.18;return [ex,B,max(-lim,min(lim,ez))]},{lie:true})})
  const rail=(pts,ys)=>k.use('steel',SHIP,()=>{for(const y of ys)k.pipe(pts.map(([x,z])=>[x,B+y,z]),.02,7);for(let i=0;i<pts.length;i+=3)k.pipe([[pts[i][0],B,pts[i][1]],[pts[i][0],B+ys.at(-1),pts[i][1]]],.02,7)})
  const ring=[];for(let i=0;i<=24;i++){const a=.8+(2*PI-1.6)*i/24;ring.push([32.7+1.66*cos(a),1.66*sin(a)])}rail([[35.1,1.12],...ring,[35.1,-1.12]],[.36,.72,1.05])
  k.use('steel',LOW,()=>{for(const a of [1.2,2.2,4.1,5.1])k.pipe([[32.7+1.5*cos(a),B-.05,1.5*sin(a)],[32.9+.5*cos(a),3.1,.9*sin(a)]],.035,8);k.cyl(32.9,0,.55,3.05,B-.05,20)})
  // Attack periscope in its bock, sky periscope, torpedo aimer, compass
  k.use('steel',SHIP,()=>{k.lathe(35.35,0,[[.34,B],[.26,5.6],[.2,6.5],[.2,6.9],[.08,6.94]],22);k.lathe(37.75,0,[[.24,B],[.18,5.9],[.16,6.5],[.08,6.53]],20)});k.use('iron',()=>{k.cyl(35.35,0,.09,6.9,8.3,16);k.cyl(35.35,0,.035,8.3,9.2,12,.025);k.cyl(37.75,0,.09,6.5,7.1,16)})
  k.at({x:36.98,z:-.62},()=>{k.use('steel',LOW,()=>{k.lathe(0,0,[[.12,B],[.08,B+.1],[.08,6.0],[.12,6.06]],16)});k.at({y:6.12},()=>k.use('dark','#26292b',()=>{for(const s of [-1,1]){k.pipe([[-.14,0,s*.05],[.12,0,s*.05]],s=>.036+.014*s,12)}k.soft(-.06,.04,-.05,.03,-.04,.04,.015)}))})
  k.use('steel',LOW,()=>{k.at({x:38.06,y:5.72},()=>k.soft(-.09,.09,-.16,.16,-.16,.16,.04));k.pipe([[38.1,5.6,0],[38.22,5.45,0],[38.26,5.2,0]],.035,8,{round:.06})});k.at({x:37.97,y:5.74},()=>facing(k,0,0,0,'x',()=>gauge3(k)))
  // Inside the bulwark: wooden slats, a hand rail, voice pipes, the bell for the alarm
  const lip=(a,g,y)=>{const [x,z]=P(a,g);return [x,y,z]};k.use('deck',[.5,.46,.4],()=>{for(let i=-15;i<=15;i++){const a=i*.108;if(Math.abs(i)<3)continue;const p=lip(a-.03,-.075,0),q=lip(a+.03,-.075,0);k.quad([q[0],B+.12,q[2]],[p[0],B+.12,p[2]],[p[0],B+.98,p[2]],[q[0],B+.98,q[2]])}})
  k.use('steel',LOW,()=>{for(const s of [-1,1])k.pipe(Array.from({length:13},(_,i)=>lip(s*(.3+i*.11),-.11,B+1.12)),.018,7);for(const a of [-1.2,-.7,.7,1.2])k.pipe([lip(a,-.05,B+1.12),lip(a,-.11,B+1.12)],.014,6)})
  k.use('brass',()=>{for(const a of [.2,-.2]){const [x,,z]=lip(a,-.09,0);k.pipe([[x,B,z],[x,B+.72,z],[x-.1,B+.84,z]],.028,9,{round:.06});k.at({x:x-.1,y:B+.84,z,tip:45},()=>k.lathe(0,0,[[.028,0],[.07,.07],[.062,.07],[.02,0]],16))}})
  {const [x,y,z]=lip(-.5,-.09,B+.9);k.use('steel','#8b9189',()=>k.at({x,y,z},()=>k.soft(-.06,.06,-.09,.09,-.07,.07,.015)));k.use('paint',RED,()=>facing(k,x-.06,y,z,'x',()=>k.cyl(0,0,.028,0,.02,12)))}
  function gauge3(k){k.use('brass',()=>k.lathe(0,0,[[.13,0],[.13,.03],[.115,.035]],22));k.use('paint','#e8e4d4',()=>k.lathe(0,0,[[.118,.025],[0,.025]],22));k.use('paint','#16181a',()=>{for(let i=0;i<36;i++){const a=i/36*2*PI,p=(q,w)=>[cos(a)*q-sin(a)*w,.028,-sin(a)*q-cos(a)*w],l=i%9?.09:.07;k.quad(p(l,-.0016),p(.11,-.0016),p(.11,.0016),p(l,.0016),{n:[0,1,0]})}})}
  // 2 cm gun
  k.at({x:32.7,y:B},()=>{k.use('steel',LOW,()=>k.lathe(0,0,[[.3,0],[.3,.05],[.16,.12],[.1,.7],[.13,.8],[0,.82]],20));k.at({y:1.16,turn:168,tip:12},()=>{k.use('dark','#2a2d2f',()=>{k.soft(-.62,.26,-.07,.08,-.055,.055,.02);k.pipe([[.24,.02,0],[1.6,.02,0]],t=>.03-.014*t,12);k.pipe([[1.58,.02,0],[1.74,.02,0]],.028,10);k.cyl(-.05,.12,.11,-.02,.14,20);k.pipe([[-.6,0,0],[-.78,-.04,.16]],.018,7);k.pipe([[-.6,0,0],[-.78,-.04,-.16]],.018,7)});k.use('steel',LOW,()=>{for(const s of [-1,1])k.box(-.25,.05,-.36,.02,s*.07,s*.09)})})})
  // 8.8 cm gun on the foredeck
  k.at({x:42.35,y:high(42.35)},()=>{k.use('steel',LOW,()=>{k.lathe(0,0,[[.62,0],[.62,.05],[.36,.12],[.3,.66],[.36,.74],[0,.76]],26)});k.at({y:1.14},()=>{k.use('steel',SHIP,()=>{k.soft(-.5,.62,-.14,.16,-.15,.15,.05);for(const s of [-1,1])k.box(-.28,.3,-.42,.06,s*.17,s*.22);k.pipe([[-.2,.21,0],[.95,.21,0]],.06,12)});k.use('dark','#3a3e40',()=>{k.pipe([[.5,.02,0],[3.0,.02,0]],t=>.105-.045*t,18);k.pipe([[2.92,.02,0],[3.08,.02,0]],.075,16);k.soft(-.85,-.48,-.12,.14,-.13,.13,.03)});for(const s of [-1,1])k.at({z:s*.3},()=>facing(k,0,0,0,s>0?'Z':'z',()=>k.use('iron',()=>{k.pipe(Array.from({length:17},(_,i)=>[.16*cos(i/8*PI),.08,.16*sin(i/8*PI)]),.012,6,{caps:false});k.cyl(0,0,.018,-.14,.1,8);for(const a of [0,PI/2])k.pipe([[.16*cos(a),.08,.16*sin(a)],[-.16*cos(a),.08,-.16*sin(a)]],.009,5)})))})})
  // Net cutter wires, jumping wire, bollards, hatch lids, rail aft of the tower
  k.ghost(()=>k.use('dark',()=>{k.pipe([[38.2,6.35,0],[52,5.35,0],[65.8,4.5,0]],.012,5);for(const s of [-1,1])k.pipe([[33.6,6.1,s*1.1],[18,4.6,s*.7],[4.5,2.9,s*.2]],.012,5)}))
  k.use('steel',LOW,()=>{for(const x of [10,24,47.5,57.5])for(const s of [-1,1])for(const d of [0,.3])k.cyl(x+d,s*(wide(x)-.28),.06,high(x),high(x)+.24,12,.075);for(const x of [14.5,25.3,46.6])k.at({x,y:high(x)},()=>k.lathe(0,0,[[.42,0],[.42,.07],[.3,.13],[0,.15]],24))
    for(const s of [-1,1]){const pts=[];for(let x=12;x<=30.5;x+=1.85)pts.push([x,high(x)+.9,s*(wide(x)-.06)]);k.pipe(pts,.014,6);for(const [x,y,z] of pts)k.pipe([[x,y-.9,z],[x,y,z]],.014,6)}})
  // Men of the watch. They are invented, and only where nobody has to squeeze past them.
  const crew=(zone,...list)=>{k.zone(zone);people(k,list)},blue={coat:['#1f2836','cloth'],collar:'#1f2836'}
  crew('control',[[36.55,-.25,.76],-90,{...submariner,pose:'sit',hold:'work'},31],[[37.75,-.25,.76],-90,{...submariner,...blue,pose:'sit',hold:'work',hair:'#8a6a3c',beard:true},32])
  crew('captain',[[39.95,.02,.96],-90,{...submariner,...blue,pose:'sit',hold:'work',head:'bare'},33])
  crew('bridge',[[37.95,4.9,-.58],12,{...submariner,hold:'rest',head:'peaked',hat:'#e8e5da'},35])
  // Ladder from the platform to the deck
  const L=31.02;k.use('steel',LOW,()=>{for(const s of [-.18,.18])k.pipe([[L-.28,3.06,s],[L,B+.0,s]],.022,7);for(let i=1;i<7;i++)k.pipe([[L-.28+.28*i/7,3.06+1.84*i/7,-.18],[L-.28+.28*i/7,3.06+1.84*i/7,.18]],.014,6)});k.link([[31.45,B,0],[L-.1,4.3,0],[30.5,3.06,0]],{narrow:true})
}
export const about={id:'uboat',water:SEA,eye:1.66,pace:1.6}
