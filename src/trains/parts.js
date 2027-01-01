import * as T from 'three'
import {landKit} from '../land/kit.js'
import {named,namedAll} from '../partMarks.js'

// Shapes that the trains of src/trains share: wheels, rods, boilers, cabs, bodies, track. x points forward, y up from the top of the rails, z to the right, in metres.
const TAU=Math.PI*2,flip=[1,-1]
export const black=['#1b1c1e','enamel'],soot=['#222120','paint'],steel=['#a7abb0','metal'],dull=['#6b6e72','metal'],iron=['#3b3c3e','iron'],brass=['#d0a548','metal'],copper=['#b8693f','metal'],glass=['#10161c','glass'],red=['#a3201a','enamel'],cream=['#e9dfc3','enamel'],white=['#e8e8e4','enamel'],lampLight=['#fff3cf','glass'],wood=['#7d5a36','wood'],coal=['#121212','leather']
const turned=(x,y,z,a)=>new T.Matrix4().makeRotationZ(a).setPosition(x,y,z)

const round=[[.18,0],[0,.2],[0,.8],[.18,1],[.47,1],[.65,.8],[.65,.2],[.47,0],[.18,0]]
const glyphs={'-':[[[.12,.5],[.5,.5]]],X:[[[0,0],[.65,1]],[[0,1],[.65,0]]],K:[[[0,0],[0,1]],[[.62,1],[0,.42]],[[.2,.6],[.65,0]]],W:[[[0,1],[.15,0],[.325,.6],[.5,0],[.65,1]]],Z:[[[0,1],[.65,1],[0,0],[.65,0]]],J:[[[.5,1],[.5,.2],[.35,0],[.12,0],[0,.18]]],Q:[round,[[.4,.25],[.68,-.05]]],V:[[[0,1],[.325,0],[.65,1]]],':':[[[.1,.62],[.1,.74]],[[.1,.2],[.1,.32]]],O:[round],0:[round],U:[[[0,1],[0,.2],[.18,0],[.47,0],[.65,.2],[.65,1]]],N:[[[0,0],[0,1],[.65,0],[.65,1]]],I:[[[.1,0],[.1,1]]],P:[[[0,0],[0,1],[.5,1],[.65,.85],[.65,.6],[.5,.45],[0,.45]]],A:[[[0,0],[0,.75],[.32,1],[.65,.75],[.65,0]],[[0,.4],[.65,.4]]],C:[[[.65,.75],[.47,1],[.18,1],[0,.8],[0,.2],[.18,0],[.47,0],[.65,.25]]],F:[[[0,0],[0,1],[.65,1]],[[0,.52],[.5,.52]]],4:[[[.5,0],[.5,1],[0,.35],[.65,.35]]],
  G:[[[.65,.8],[.47,1],[.18,1],[0,.8],[0,.2],[.18,0],[.47,0],[.65,.2],[.65,.48],[.36,.48]]],E:[[[.62,1],[0,1],[0,0],[.62,0]],[[0,.52],[.5,.52]]],R:[[[0,0],[0,1],[.5,1],[.65,.85],[.65,.6],[.5,.45],[0,.45]],[[.32,.45],[.65,0]]],L:[[[0,1],[0,0],[.6,0]]],D:[[[0,0],[0,1],[.42,1],[.65,.78],[.65,.22],[.42,0],[0,0]]],B:[[[0,0],[0,1],[.45,1],[.6,.86],[.6,.64],[.45,.52],[.65,.38],[.65,.14],[.5,0],[0,0]],[[0,.52],[.45,.52]]],
  H:[[[0,0],[0,1]],[[.65,0],[.65,1]],[[0,.52],[.65,.52]]],M:[[[0,0],[0,1],[.325,.45],[.65,1],[.65,0]]],Y:[[[0,1],[.325,.5],[.65,1]],[[.325,.5],[.325,0]]],T:[[[0,1],[.65,1]],[[.325,1],[.325,0]]],S:[[[.65,.82],[.47,1],[.18,1],[0,.82],[0,.66],[.16,.53],[.5,.47],[.65,.34],[.65,.18],[.47,0],[.18,0],[0,.18]]],1:[[[.12,.8],[.35,1],[.35,0]]],2:[[[0,.8],[.18,1],[.47,1],[.65,.8],[.65,.62],[0,0],[.65,0]]],5:[[[.62,1],[.05,1],[0,.55],[.45,.58],[.65,.42],[.65,.18],[.47,0],[.18,0],[0,.15]]],6:[[[.6,.85],[.45,1],[.18,1],[0,.8],[0,.2],[.18,0],[.47,0],[.65,.2],[.65,.38],[.47,.55],[0,.5]]],7:[[[0,1],[.65,1],[.22,0]]],3:[[[.05,1],[.62,1],[.3,.58],[.5,.55],[.65,.4],[.65,.18],[.47,0],[.18,0],[0,.15]]],8:[round,[[.03,.52],[.62,.52]]],9:[[[.05,.15],[.2,0],[.47,0],[.65,.2],[.65,.8],[.47,1],[.18,1],[0,.8],[0,.62],[.18,.45],[.65,.5]]]}

export function railKit(gauge=1.435,fine=1,k=landKit(fine)){
  const {add,at,box,bar,loft,moves}=k,round=n=>fine<1?Math.max(8,Math.round(n*fine)):n
  // Everything that moves follows the metres run.
  k.cycle({state:d=>d,rolls:true})
  // Where steam and smoke come out, for src/plume.js
  const steam={chimneys:[],cocks:[],valve:null,whistle:null,driver:0}
  const across=gauge/2+.065,put=(g,z,look)=>{g.translate(0,0,z);add(g,look)}
  /** A body turned around an axle: rows of [z, radius]. */
  const spun=(rows,look,n=36,[x,y,z]=[0,0,0])=>{const g=new T.LatheGeometry(rows.map(([a,r])=>new T.Vector2(Math.max(r,.0001),a)),round(n));g.rotateX(Math.PI/2);g.translate(x,y,z);add(g,look)}
  /** A body turned around an upright line: rows of [y, radius]. */
  const vase=(rows,look,[x,y,z]=[0,0,0],n=28)=>{const g=new T.LatheGeometry(rows.map(([a,r])=>new T.Vector2(Math.max(r,.0001),a)),round(n));g.translate(x,y,z);add(g,look)}
  /** A flat sheet in the plane of x and y with openings, thick metres deep around z. */
  function sheet(points,z,thick,look,holes=[],curve=6){
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)))
    for(const hole of holes)shape.holes.push(new T.Path(hole.map(p=>new T.Vector2(...p))))
    put(new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false,curveSegments:curve}),z-thick/2,look)
  }
  const rectangle=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
  const disc=(x,y,r,n=20)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r])

  /** Two wheels on an axle at x that roll. spokes: their number, 0 for a disc. pockets: openings in a disc, as cast wheels in America have. n: how finely the tyre is drawn. crank: throw of the crank pins, with a balance weight opposite. */
  function wheelset(x,r,{spokes=0,pockets=0,n=48,tone=red,rim=steel,crank=0,weight=1,wide=.13,z=across,hub=.16,outside=0,centre=tone,phase=[0,-Math.PI/2]}={}){
    const face=wide/2,inner=r-.07-r*.03
    moves(d=>turned(x,r,0,-d/r),()=>{
      bar([0,0,-z-outside],[0,0,z+outside],.08*Math.min(1,r*1.6),dull)
      flip.forEach((s,i)=>at([0,0,s*z],s<0?[0,Math.PI,0]:[],()=>{
        // The flange runs inside the rail.
        spun([[-face,inner],[-face,r+.028],[-face+.03,r+.028],[-face+.042,r],[face,r-.006],[face,inner],[-face,inner]],rim,n)
        if(spokes){
          spun([[-face*.7,inner-.05],[-face*.7,inner],[face*.8,inner],[face*.8,inner-.05],[-face*.7,inner-.05]],tone,48)
          for(let j=0;j<spokes;j++){const a=(j+.5)/spokes*TAU;bar([Math.cos(a)*hub*.8,Math.sin(a)*hub*.8,0],[Math.cos(a)*(inner-.03),Math.sin(a)*(inner-.03),0],.036*Math.min(1.15,.6+r*.45),tone,.026*Math.min(1.15,.6+r*.45),6)}
        }else if(pockets){
          const shape=new T.Shape().absarc(0,0,inner+.01,0,TAU,false),middle=(hub*1.25+inner)/2,deep=(inner-hub*1.25)*.31,half=Math.min(deep,middle*Math.PI/pockets*.62)
          for(let j=0;j<pockets;j++){const a=(j+.5)/pockets*TAU;shape.holes.push(new T.Path().absellipse(Math.cos(a)*middle,Math.sin(a)*middle,deep,half,0,TAU,true,a))}
          put(new T.ExtrudeGeometry(shape,{depth:face,bevelEnabled:false,curveSegments:9}),-face*.6,tone)
        }else spun([[-face*.5,.02],[-face*.5,hub],[-face*.15,hub*1.4],[-face*.3,inner],[face*.25,inner],[face*.05,hub*1.4],[face*.75,hub],[face*.75,.02]],tone,Math.min(32,n))
        spun([[-face,.01],[-face,hub],[face*1.05,hub],[face*1.25,hub*.7],[face*1.25,.01]],centre,20)
        if(crank){
          // The right side runs a quarter of a turn ahead of the left one.
          const a=s>0?phase[0]:Math.PI-phase[1],p=[Math.cos(a)*crank,Math.sin(a)*crank]
          spun([[-face*.4,.01],[-face*.4,.15],[face*1.2,.135],[face*1.2,.01]],tone,16,[...p,0])
          bar([0,0,face*.6],[...p,face*.6],hub*.85,tone,.13,10)
          if(weight){
            const shape=new T.Shape(),w=.62*weight,R=inner-.02,g=(shape.absarc(0,0,R,a+Math.PI-w,a+Math.PI+w,false),shape.closePath(),new T.ExtrudeGeometry(shape,{depth:wide*.8,bevelEnabled:false,curveSegments:10}))
            put(g,-face*.75,tone)
          }
        }
      }))
    })
  }
  /** Where a crank pin of side s stands after d metres. Same angles as in wheelset(). */
  const pin=(x,r,c,s,d,more=0)=>{const a=-d/r+(s>0?0:-Math.PI/2)+more;return [x+Math.cos(a)*c,r+Math.sin(a)*c]}
  /**
   * The coupled wheels of a steam locomotive with their rods. at: places of the axles, main: which one the cylinder drives, c: throw, cyl: {x: its middle, y, r, l, z}.
   * back: the cylinder stands behind the wheels. gear: true draws the valve gear outside. rod: length of the main rod.
   */
  function engine({at:axles,r,c=.32,main=0,cyl,gear=true,spokes=14,tone=red,rim,rods=steel,wide,paint=black,chest='piston',box:frames=true,tilt=0,centre,coupled=true,pockets}){
    axles.forEach((x,i)=>wheelset(x,r,{spokes,tone,rim,crank:axles.length>1||cyl?c:0,weight:i===main?1.25:1,wide,centre,pockets}))
    steam.driver=r
    const face=across+.065,near=face+.075,far=near+(axles.length>1?.085:0),xm=axles[main],dir=cyl&&cyl.x<xm?-1:1
    for(const s of flip){
      if(axles.length>1&&coupled)moves(d=>{const [x,y]=pin(0,r,c,s,d);return new T.Matrix4().makeTranslation(x,y,s*near)},()=>{
        for(let i=1;i<axles.length;i++){const a=axles[i-1],b=axles[i];box([(a+b)/2,0,0],[Math.abs(a-b)-.12,.1,.045],rods);box([(a+b)/2,0,s*.024],[Math.abs(a-b)-.34,.05,.006],dull)}
        for(const x of axles)spun([[-.04,.01],[-.04,.105],[.04,.105],[.04,.05],[.055,.045],[.055,.01]],rods,18,[x,0,0])
      })
      if(!cyl)continue
      const {x,l,y=r,z=far+.02}=cyl,stroke=c,inner=x-dir*l/2,L=cyl.rod||Math.abs(inner-xm)-stroke-.22,Z=s*z
      const head=d=>{const [px,py]=pin(xm,r,c,s,d);return px+dir*Math.sqrt(L*L-(y-py)**2)}
      moves(d=>{const [px,py]=pin(xm,r,c,s,d);return turned(px,py,s*far,Math.atan2(y-py,head(d)-px))},()=>{
        loft([k.rect(.1,L-.08,.022,-.07).map(([a,b,q])=>[a,b*(a<L/2?1:.72),q]),k.rect(.1,L-.08,.022,.07).map(([a,b,q])=>[a,b*(a<L/2?1:.72),q])],rods)
        box([L*.5,0,s*.024],[L*.72,.06,.008],dull)
        spun([[-.045,.01],[-.045,.13],[.045,.13],[.045,.06],[.06,.055],[.06,.01]],rods,20);spun([[-.035,.01],[-.035,.085],[.035,.085],[.035,.01]],rods,16,[L,0,0])
      })
      moves(d=>new T.Matrix4().makeTranslation(head(d),y,Z),()=>{
        box([0,0,0],[.26,.2,.07],rods);box([0,.125,0],[.34,.05,.12],rods);box([0,-.125,0],[.34,.05,.12],rods)
        bar([dir*.1,0,0],[dir*(l*.5+stroke+.15),0,0],.032,steel)
      })
      const X=head(0),guide=[inner,inner-dir*(stroke*2+.5)]
      for(const q of [.17,-.17])box([(guide[0]+guide[1])/2,y+q,Z],[Math.abs(guide[0]-guide[1]),.035,.1],rods)
      box([guide[1],y+.1,Z*.86],[.05,.62,Math.abs(Z)*.3],paint)
      cylinder(x,y,Z,cyl.r,l,paint,{chest,s,tilt:tilt*dir});steam.cocks.push([x,y-cyl.r-.05,Z,l])
      if(gear){
        // Heusinger or Walschaerts gear: a second crank on the pin swings the link, which moves the valve.
        const e=.62*c,turn=Math.PI/2*dir,out=s*(far+.085),xl=xm+dir*Math.min(L*.62,1.75),yl=y+.12,yp=yl+.5
        const ecc=d=>pin(xm,r,e*.55,s,d,turn)
        moves(d=>{const [px,py]=pin(xm,r,c,s,d),[ex,ey]=ecc(d);return turned(px,py,out,Math.atan2(ey-py,ex-px))},()=>{box([c*.6,0,0],[c*1.25,.08,.035],rods);spun([[-.03,.01],[-.03,.075],[.03,.075],[.03,.01]],rods,14)})
        const swing=d=>ecc(d)[0]-xm
        moves(d=>{const [ex,ey]=ecc(d),lx=xl+swing(d),a=Math.atan2(yl-ey,lx-ex);return turned(ex,ey,out+s*.03,a)},()=>{const long=Math.abs(xl-xm);box([dir*0+long/2,0,0],[long,.05,.025],rods);spun([[-.025,.01],[-.025,.07],[.025,.07],[.025,.01]],rods,14)})
        moves(d=>turned(xl,yp,out-s*.02,Math.asin(Math.max(-.6,Math.min(.6,swing(d)/.5)))),()=>{box([0,-.02,0],[.09,.72,.06],rods);box([0,-.45,0],[.05,.2,.04],rods)})
        box([xl,yp+.02,s*(far-.06)],[.3,.16,.05],paint)
        const vy=y+cyl.r+.17,travel=.08
        moves(d=>new T.Matrix4().makeTranslation(-dir*travel*Math.sin(-d/r+(s>0?0:-Math.PI/2))*1,0,0),()=>{bar([xl,yp-.12,out-s*.05],[inner-dir*.32,vy,Z],.022,rods,.022,8);bar([inner-dir*.36,vy,Z],[inner+dir*.1,vy,Z],.024,steel,.024,8)})
        moves(d=>{const hx=head(d),tx=inner-dir*.36,a=Math.atan2(vy-(y-.32),tx-hx);return turned(hx,y-.32,Z+s*.075,a-Math.PI/2)},()=>box([0,(vy-y+.32)/2,0],[.045,vy-y+.42,.03],rods))
      }
    }
    if(frames){const a=Math.min(...axles)-r*.7,b=Math.max(...axles)+r*.7;for(const s of flip)box([(a+b)/2,r+.06,s*(gauge/2-.12)],[b-a,.62,.04],paint)}
  }
  /** One cylinder with its valve chest: chest is piston, slide or none. */
  function cylinder(x,y,z,r,l,look=black,{chest='piston',s=Math.sign(z)||1,bright=steel}={}){
    k.turned([[-l/2-.1,.02],[-l/2-.1,r*.45],[-l/2-.04,r*.95],[-l/2-.04,r+.05],[-l/2+.02,r+.05],[-l/2+.02,r+.02],[l/2-.02,r+.02],[l/2-.02,r+.05],[l/2+.04,r+.05],[l/2+.04,r*.95],[l/2+.1,r*.45],[l/2+.1,.02]],look,{n:28,centre:[x,y,z]})
    for(const e of flip)k.turned([[0,.02],[0,r*.42],[.012,r*.42],[.02,.02]].map(([a,b])=>[a*e,b]),bright,{n:18,centre:[x+e*(l/2+.1),y,z]})
    if(chest==='piston'){k.turned([[-l/2-.14,.02],[-l/2-.14,r*.5],[l/2+.14,r*.5],[l/2+.14,.02]],look,{n:20,centre:[x,y+r+.17,z]});box([x,y+r*.8,z-s*.05],[l*.8,r*.9,r*1.3],look)}
    else if(chest==='slide'){box([x,y+r+.1,z],[l*.8,.24,r*1.5],look);box([x,y+r+.24,z],[l*.86,.03,r*1.6],look)}
    box([x,y,z-s*(r+.12)],[l*.7,r*1.5,.3],look)
  }
  /** Buffers and a coupling hook on a beam at x, facing dir. */
  function buffers(x,dir=1,{y=1.05,tone=red,wide=2.7,high=.34,r=.21,apart=.88,shank=black,plate=steel}={}){
    box([x,y,0],[.07,high,wide],tone)
    for(const s of flip)k.turned([[.02,.1],[.3,.1],[.3,.06],[.55,.055],[.55,r],[.575,r*.98],[.585,.02]].map(([a,b])=>[a*dir,b]),shank,{n:22,centre:[x,y,s*apart]}),k.turned([[.576,r*.96],[.592,r*.7],[.597,.02]].map(([a,b])=>[a*dir,b]),plate,{n:22,centre:[x,y,s*apart]})
    k.tube([[x,y,0],[x+dir*.24,y+.02,0],[x+dir*.33,y+.09,0],[x+dir*.24,y+.14,0]],[.035,.035,.03,.02],iron,{n:8})
    bar([x+dir*.05,y-.05,-.08],[x+dir*.17,y-.5,-.08],.018,iron);bar([x+dir*.05,y-.05,.08],[x+dir*.17,y-.5,.08],.018,iron)
    for(const s of flip)k.tube([[x,y-.1,s*.42],[x+dir*.13,y-.25,s*.42],[x+dir*.08,y-.62,s*.42]],[.024,.024,.02],['#17181a','rubber'],{n:7})
  }
  /** The bars that threw animals off the track in America. */
  function pilot(x,{y=.95,long=1.1,half=1.25,tone=black,n=9,low=.12}={}){
    box([x,y,0],[.16,.22,half*2],tone)
    for(let i=-n;i<=n;i++){const q=i/n;bar([x+.05,y-.08,q*half*.96],[x+long*(1-Math.abs(q)*.8),low,q*half*(.12+.72*Math.abs(q))],.03,tone,.026,6)}
    k.tube([[x-.02,low,-half*.9],[x+long*.24,low,-half*.72],[x+long,low,0],[x+long*.24,low,half*.72],[x-.02,low,half*.9]],[.035,.035,.035,.035,.035],tone,{n:7})
  }
  /** A knuckle coupler. */
  const knuckle=(x,dir=1,y=.88)=>{box([x+dir*.2,y,0],[.4,.16,.16],iron);box([x+dir*.44,y,.03],[.2,.3,.26],iron)}
  /** A lamp that looks along dir. */
  const lamp=(x,y,z,r=.13,look=black,dir=1)=>{k.turned([[-.18,.02],[-.18,r*.8],[0,r],[.05,r*1.12],[.05,r*.9]].map(([a,b])=>[a*dir,b]),look,{n:20,centre:[x,y,z]});k.turned([[.035,r*.92],[.055,r*.6],[.06,.01]].map(([a,b])=>[a*dir,b]),lampLight,{n:20,centre:[x,y,z]})}
  /**
   * A round boiler along x. front: its door, smoke: where the smokebox ends, back: the front of the firebox, end: the back plate. r: radius, R: radius of a wider part before the firebox.
   * style: round, belpaire (square shoulders) or box (a low firebox between the wheels, no change of the outline).
   */
  function boiler({y,r,front,smoke,back,end,R=r,style='round',bands=5,tone=black,box:smokebox=soot,band=tone,door='flat',low=y-r*1.1}){
    k.turned([[front,.02],[front,r+.015],[front+.03,r+.03],[smoke,r+.03],[smoke,.02]],smokebox,{n:40,centre:[0,y,0]})
    // The door with hinges and handle
    const dr=r*.76
    k.turned(door==='dome'?[[0,dr],[.05,dr],[.13,dr*.72],[.17,.02]]:[[0,dr],[.035,dr],[.06,dr*.9],[.09,.02]],smokebox,{n:32,centre:[front,y,0]})
    for(const q of [.3,-.3])box([front+.085,y+q*dr*1.5,dr*.35],[.02,.05,dr*1.3],soot)
    bar([front+.06,y,0],[front+.2,y,0],.035,steel,.03,8);bar([front+.17,y,0],[front+.17,y-.22,.1],.014,steel,.014,6)
    const rows=[[smoke,.02],[smoke,r]];if(R!==r)rows.push([smoke+(back-smoke)*.55,r],[smoke+(back-smoke)*.72,R]);rows.push([back,R],[style==='belpaire'?back:end,R],[style==='belpaire'?back:end,.02])
    k.turned(rows,tone,{n:40,centre:[0,y,0]})
    for(let i=0;i<=bands;i++){const x=smoke+(back-smoke)*(i/bands),R1=R===r?r:x>smoke+(back-smoke)*.55?r:R;k.turned([[-.025,R1-.02],[-.025,R1+.012],[.025,R1+.012],[.025,R1-.02]],band,{n:40,centre:[x+(i===bands?.03:0),y,0]})}
    if(style==='belpaire')loft([back,end].map(x=>k.oval(0,0,0,1,1,32,5).map(([a,,b])=>[x,y+(b>0?b*(R+.03):b*(y-low)),a*(R+.05)])),tone)
    else if(style!=='box'&&low<y)loft([back,end].map(x=>[[x,low,-R*.8],[x,y,-R*.99],[x,y,R*.99],[x,low,R*.8]]),tone)
  }
  /** A dome on the boiler: x, y of its foot, h height, r radius. style: round, bell or flat. */
  function dome(x,y,h,r,look=black,style='round'){
    vase(style==='flat'?[[-.12,r*1.16],[.02,r],[h*.86,r],[h*.97,r*.82],[h,.01]]:style==='bell'?[[-.12,r*1.5],[0,r*1.2],[h*.14,r],[h*.62,r],[h*.86,r*.7],[h,.01]]:[[-.12,r*1.3],[.01,r*1.03],[h*.5,r],[h*.76,r*.86],[h*.93,r*.5],[h,.01]],look,[x,y,0])
  }
  /** The chimney from y up to top. style: plain, cap (with a rim), balloon (for wood) or low. */
  function chimney(x,y,top,r,look=black,style='cap',rim=look){
    steam.chimneys.push([x,top,style==='balloon'?r*1.7:r])
    const h=top-y,cut=[[h,r*.8],[h*.4,r*.78]]
    if(style==='balloon')vase([[-.1,r*1.5],[0,r*1.05],[h*.34,r],[h*.4,r*1.2],[h*.78,r*3],[h*.86,r*3.05],[h*.88,r*2.9],[h,r*2],[h,r*1.7],[h*.7,r*1.2]],look,[x,y,0],36)
    else vase(style==='plain'?[[-.12,r*1.5],[.03,r*1.06],[h,r],...cut]:[[-.12,r*1.6],[.04,r*1.08],[h*.8,r*.94],[h*.84,r*1.12],[h*.93,r*1.2],[h,r*1.12],...cut],look,[x,y,0],32)
    if(rim!==look)vase([[h*.83,r*1.0],[h*.86,r*1.17],[h*.94,r*1.24],[h,r*1.14],[h+.004,r*.8]],rim,[x,y,0],32)
  }
  /** A curved roof: from x0 to x1, half as wide as w, its edges at y, its middle rise higher. */
  function roof(x0,x1,w,y,rise,look=black,thick=.05,n=14){
    const arc=q=>Array.from({length:n+1},(_,i)=>{const z=-w+2*w*i/n;return [y+rise*(1-(z/w)**2)+q,z]}),ring=x=>[...arc(thick).map(([a,z])=>[x,a,z]),...arc(0).reverse().map(([a,z])=>[x,a,z])]
    loft([ring(x0),ring(x1)],look)
  }
  /** The cab: side sheets with windows [x, y, width, height] around their middle, a front with two panes, an arched roof. open: the back stays open. notch: the sheet ends half way at the back. */
  function cab({x0,x1,y0,y1,w,rise=.3,windows=[],tone=black,top=tone,open=true,over=.25,inside=['#3c4a40','enamel'],panes=true,notch=0,line,round=0}){
    const sides=notch?[[x0+notch,y0],[x1,y0],[x1,y1],[x0+notch*.5,y1],[x0+notch*.5,y1-.35],[x0+notch,y1-.75]]:rectangle(x0,x1,y0,y1)
    for(const s of flip){
      sheet(sides,s*w,.04,tone,windows.map(([x,y,a,b])=>round?disc(x,y,a/2):rectangle(x-a/2,x+a/2,y-b/2,y+b/2)))
      for(const [x,y,a,b] of windows)if(!round){box([x,y-b/2,s*(w+.015)],[a+.08,.035,.05],line||tone);box([x-a*.02,y,s*(w-.03)],[.03,b,.02],line||tone)}
      if(line)for(const y of [y0+.12,Math.min(...windows.map(([,q,,b])=>q-b/2),y1)-.12])box([(x0+(notch||0)+x1)/2,y,s*(w+.022)],[x1-x0-(notch||0)-.16,.014,.006],line)
      for(const x of [x0+(notch||.04)])bar([x,y0+.2,s*(w+.05)],[x,y0+(notch?.95:1.3),s*(w+.05)],.017,steel,.017,6)
    }
    box([x1-.02,(y0+y1)/2,0],[.04,y1-y0,w*2],tone)
    if(rise>0)loft([x1-.04,x1].map(x=>{const n=10,p=Array.from({length:n+1},(_,i)=>{const z=-w+2*w*i/n;return [x,y1+rise*(1-(z/w)**2)+.02,z]});return [...p,[x,y1-.02,w],[x,y1-.02,-w]]}),tone)
    if(panes)for(const s of flip){const z=s*w*.72;box([x1+.012,y1-.3,z],[.02,.5,w*.34],glass);box([x1+.016,y1-.3,z],[.012,.56,.03],tone)}
    if(!open)box([x0+.02,(y0+y1)/2,0],[.04,y1-y0,w*2],tone)
    // The back of the boiler with its gauges
    box([x1-.12,(y0+y1)/2-.1,0],[.18,(y1-y0)*.8,w*1.1],inside);box([(x0+x1)/2,y0+.03,0],[x1-x0,.06,w*1.96],['#4c3a28','wood'])
    for(const [y,z] of [[y1-.35,-.2],[y1-.35,.15],[y1-.6,.35]])k.turned([[0,.09],[-.04,.09],[-.05,.01]],brass,{n:14,centre:[x1-.21,y,z]})
    roof(x0-over,x1+.08,w+.08,y1,rise,top)
  }
  /** Coal as a rough heap. */
  function heap(x0,x1,w,y,h,look=coal,seed=5){
    let s=seed;const roll=()=>(s=s*16807%2147483647)/2147483647,g=new T.PlaneGeometry(x1-x0,w*2,Math.max(6,Math.round((x1-x0)*7)),16);g.rotateX(-Math.PI/2)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){const a=1-Math.abs(p.getX(i))/((x1-x0)/2),b=1-Math.abs(p.getZ(i))/w;p.setY(i,h*Math.min(1,a*3)*Math.min(1,b*2.2)*(.72+roll()*.4));if(a>.02&&b>.02){p.setX(i,p.getX(i)+(roll()-.5)*.09);p.setZ(i,p.getZ(i)+(roll()-.5)*.09)}}
    const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();flat.translate((x0+x1)/2,y,0);add(flat,look)
  }
  /** Axles in a frame. axles: places from the middle x. */
  function bogie(x,axles,r,{tone=black,wheel=['#2c2d2f','iron'],spokes=0,style='bar',rim,n,z=across+.17,high=.16}={}){
    for(const a of axles)wheelset(x+a,r,{spokes,tone:wheel,rim,n,hub:.11})
    const a=Math.min(...axles),b=Math.max(...axles)
    for(const s of flip){
      if(style==='plate'){sheet([[a-r*.9,r*.8],[a-r*.5,r*.42],[b+r*.5,r*.42],[b+r*.9,r*.8],[b+r*.8,r+.32],[a-r*.8,r+.32]].map(([p,q])=>[x+p,q]),s*z,.04,tone,axles.length>1?axles.slice(1).map((q,i)=>disc(x+(q+axles[i])/2,r+.05,.13,12)):[])}
      else{box([x+(a+b)/2,r+.22,s*z],[b-a+r*1.5,high,.12],tone);for(let i=1;i<axles.length;i++){const m=x+(axles[i]+axles[i-1])/2;for(const o of [-.16,0,.16])bar([m+o,r-.12,s*z],[m+o,r+.2,s*z],.055,dull,.055,8);box([m,r-.14,s*z],[.6,.07,.16],tone)}}
      for(const q of axles){box([x+q,r,s*(z+.03)],[.24,.27,.14],tone);k.turned([[0,.02],[0,.075]].map(([o,p])=>[o,p]),dull,{n:12,centre:[x+q,r,s*(z+.1)],turn:[0,Math.PI/2,0]});for(const o of [-.21,.21])bar([x+q+o,r+.02,s*z],[x+q+o,r+.18,s*z],.045,dull,.045,8)}
    }
    if(axles.length>1)box([x+(a+b)/2,r+.18,0],[.5,.3,z*1.7],tone)
  }
  /** Rails, sleepers and ballast from x0 to x1. third: a conductor rail in the middle. */
  function track(x0,x1,{sleeper=wood,gap=.65,third=false,long=gauge*1.75,beam=false}={}){
    // A concrete beam for a train that floats: its table is 2.8 m wide, the magnets grip below its edges.
    if(beam){const m=(x0+x1)/2,l=x1-x0,stone=['#aaa79d','stone'];box([m,.77,0],[l,.26,2.8],stone);box([m,.915,0],[l,.03,2.2],['#8d9193','iron']);for(const s of flip)box([m,.6,s*1.26],[l,.1,.26],['#3c3f42','iron']);loft([k.rect(x0,x1,.95,-.2),k.rect(x0,x1,.62,.3),k.rect(x0,x1,.95,.66)],stone);loft([k.rect(x0,x1,2.3,-.49),k.rect(x0,x1,1.9,-.2)],['#8b8478','fur'])
      // The joints of the magnets in the beam, which pass by as the train runs
      moves(d=>new T.Matrix4().makeTranslation(-(((d%1)+1)%1),0,0),()=>{for(const s of flip)for(let x=x0+1.1;x<x1;x+=1)box([x,.77,s*1.405],[.3,.1,.02],['#3c9cc6','enamel'])});return}
    const h=.15,top=-h,count=Math.max(3,Math.round((x1-x0)/gap)),step=(x1-x0)/count
    for(const s of flip){box([(x0+x1)/2,-.025,s*(gauge/2+.035)],[x1-x0,.05,.07],steel);box([(x0+x1)/2,-.08,s*(gauge/2+.035)],[x1-x0,.08,.02],['#5b4032','iron']);box([(x0+x1)/2,-.135,s*(gauge/2+.035)],[x1-x0,.025,.13],['#5b4032','iron'])}
    if(third)box([(x0+x1)/2,-.03,0],[x1-x0,.09,.05],copper)
    for(let i=0;i<count;i++)add(new T.BoxGeometry(.24,.13,long).translate(x0+step*(i+.5),top-.065,0),sleeper)
    loft([k.rect(x0,x1,long/2+.55,top-.34),k.rect(x0,x1,long/2+.12,top-.075)],['#8b8478','fur'])
  }
  /**
   * A body with one skin from end to end. form(x) gives {w: half width, y0: lower edge, ys: where the side turns into the roof, y1: top, p: how square the shoulder is, tuck: how far the lower edge
   * is drawn in}. xs: where it is measured. Gives back patch() and side() for windows and stripes that lie on the skin.
   */
  function skin(form,places,look){
    const xs=[...places].sort((a,b)=>a-b).filter((x,i,all)=>!i||x-all[i-1]>.004)
    const q=f=>({p:2.4,tuck:0,...f}),exact=(x,v,s)=>{
      const f=q(form(x));let y,z
      if(v<=.5){const u=v*2;y=f.y0+(f.ys-f.y0)*u;z=f.w*(1-f.tuck*(1-u)**2.5)}else{const a=(v-.5)*Math.PI;y=f.ys+(f.y1-f.ys)*Math.max(0,Math.sin(a))**(2/f.p);z=f.w*Math.max(0,Math.cos(a))**(2/f.p)}
      return [x,y,s*z]
    }
    const vs=[0,.03,.17,.33,.47,.53,.58,.64,.7,.76,.82,.88,.94,1]
    loft(xs.map(x=>[...vs.map(v=>exact(x,v,1)),...vs.slice(0,-1).reverse().map(v=>exact(x,v,-1))]),look,{smooth:true})
    // Between the measured places the skin is flat, and what lies on it has to follow that.
    const grid=xs.map(x=>vs.map(v=>exact(x,v,1))),place=(list,v)=>{let i=1;while(i<list.length-1&&list[i]<v)i++;return [i-1,Math.max(0,Math.min(1,(v-list[i-1])/(list[i]-list[i-1])))]}
    const point=(x,v,s)=>{const [i,a]=place(xs,x),[j,b]=place(vs,v),at=n=>(grid[i][j][n]*(1-b)+grid[i][j+1][n]*b)*(1-a)+(grid[i+1][j][n]*(1-b)+grid[i+1][j+1][n]*b)*a;return [x,at(1),s*at(2)]}
    /** v of a height y at x */
    function level(x,y){let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;point(x,m,1)[1]<y?a=m:b=m}return (a+b)/2}
    const within=(a,b)=>{const lo=Math.min(a,b),hi=Math.max(a,b),list=[lo,...xs.filter(x=>x>lo+.02&&x<hi-.02).sort((p,q)=>p-q),hi];return list}
    /** A piece of the skin between xa and xb. low and high give v at x. over: it goes across the top from side to side. */
    function piece(xa,xb,low,high,look,off=.012,over=false,n=5){
      let lines=within(xa,xb)
      // A slanting edge needs more places than a straight one.
      if([...lines,(xa+xb)/2].some(x=>low(x)!==low(xa)))lines=lines.flatMap((x,i)=>{const n=i?Math.ceil((x-lines[i-1])/(Math.abs(xb-xa)<1.3?.05:.12)):0;return i?Array.from({length:n},(_,j)=>lines[i-1]+(x-lines[i-1])*(j+1)/n):[x]})
      for(const s of over?[1]:flip){
        const P=[],N=[],I=[],a0=low(lines[0]),b0=over?1:high(lines[0]),straight=lines.every(x=>low(x)===a0&&(over||high(x)===b0)),knots=straight?[a0,...vs.filter(v=>v>a0+.005&&v<b0-.005),b0]:null,half=knots?knots.length-1:over?n*2:n,m=over?half*2:half
        for(const x of lines){
          const a=low(x),b=over?1:high(x)
          for(let j=0;j<=m;j++){
            const side=over&&j>half?-1:s,i=over&&j>half?m-j:j,v=knots?knots[i]:a+(b-a)*i/half
            const c=point(x,v,side),e=.004,near=exact(x,v,side),p1=exact(x+e,v,side),p0=exact(x-e,v,side),v1=v>.99?[x,near[1],near[2]-side*.01]:exact(x,v+e,side)
            let t=new T.Vector3(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]),w=new T.Vector3(v1[0]-near[0],v1[1]-near[1],v1[2]-near[2]),o=new T.Vector3().crossVectors(t,w).normalize()
            const mid=form(x);if(o.y*(c[1]-(mid.y0+mid.ys)/2)+o.z*c[2]<0)o.negate()
            if(!Number.isFinite(o.x)||o.lengthSq()<.5)o.set(0,1,0)
            P.push(c[0]+o.x*off,c[1]+o.y*off,c[2]+o.z*off);N.push(o.x,o.y,o.z)
          }
        }
        for(let i=0;i<lines.length-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;I.push(a,b,c,b,d,c)}
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
        // Faces have to look the same way as the skin.
        const V=i=>new T.Vector3().fromArray(P,i*3);let turn=0
        for(let i=0;i<I.length;i+=3){const f=new T.Vector3().crossVectors(V(I[i+1]).sub(V(I[i])),V(I[i+2]).sub(V(I[i])));turn+=f.dot(new T.Vector3().fromArray(N,I[i]*3))}
        if(turn<0)for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]]
        g.setIndex(I);add(g,look)
      }
    }
    const of=v=>typeof v==='function'?v:()=>v
    return {point,level,
      /** Closes the end of the body at x with a sheet of another colour. */
      end(x,look,dir=1){const v=vs.map(u=>point(x,u,1)),ring=[...v,...v.slice(0,-1).reverse().map(([a,b,c])=>[a,b,-c])];loft([ring,ring.map(([a,b,c])=>[a+dir*.02,b,c])],look)},
      /** A pair of lamps that stand a little out of the skin at x and y. */
      lamps(x,y,r,look,dir=1){const z=point(x,level(x,y),1)[2];for(const s of flip)lamp(x+dir*r*.9,y,s*(z-r*.75),r,look,dir)},
      /** Between two values of v: .5 is where the roof begins, 1 the middle of the roof. */
      patch:(xa,xb,va,vb,look,off,over)=>piece(xa,xb,of(va),of(vb),look,off,over),
      /** Between two heights, on both sides. */
      side:(xa,xb,ya,yb,look,off)=>piece(xa,xb,x=>level(x,of(ya)(x)),x=>level(x,of(yb)(x)),look,off,false,Math.abs(of(yb)(xa)-of(ya)(xa))>1.2?14:Math.abs(of(yb)(xa)-of(ya)(xa))>.5?4:2),
      /** Windows with round corners: r as wide as half the window makes an oval. */
      panes(list,wide,ya,yb,r=.1,look=glass,off=.014){const R=Math.min((yb-ya)/2,r*(yb-ya)/wide||r);for(const x of list){const cut=q=>{const d=Math.max(0,Math.abs(q-x)-(wide/2-r))/r;return (r>=wide/2?R:Math.min(r,R))*(1-Math.sqrt(Math.max(0,1-d*d)))};piece(x-wide/2,x+wide/2,q=>level(q,ya+cut(q)),q=>level(q,yb-cut(q)),look,off,false,3)}},
      windows(list,wide,ya,yb,look=glass,off=.014){for(const x of list)piece(x-wide/2,x+wide/2,q=>level(q,ya),q=>level(q,yb),look,off,false,2)}
    }
  }
  /** Places between a and b, closer together towards the ends that are named: n for the middle. */
  const span=(a,b,n=8)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),tip=(end,long,n=12)=>Array.from({length:n+1},(_,i)=>end-long*(1-Math.sin(i/n*Math.PI/2)))
  /** A pantograph on the roof at x, y. style: diamond or arm. */
  function pantograph(x,y,{style='diamond',tone=['#a03028','enamel'],high=1.1,down=false,wide=.55,dir=1}={}){
    const h=down?.18:high,base=.12
    for(const s of flip)for(const o of [-.6,.6])k.turned([[-.02,.05],[.16,.05]],['#6b4a34','enamel'],{n:10,centre:[x+o,y,s*wide],turn:[0,0,Math.PI/2]})
    for(const s of flip)box([x,y+base+.06,s*wide],[1.5,.05,.05],tone);for(const o of [-.6,.6])box([x+o,y+base+.06,0],[.05,.05,wide*2],tone)
    const b=y+base+.08,t=b+h
    if(style==='diamond'){
      const m=b+h*.48,out=down?1.25:.95
      for(const e of flip){for(const s of flip){bar([x+e*.3,b,s*wide],[x+e*out,m,s*wide*.9],.024,tone,.022,7);bar([x+e*out,m,s*wide*.9],[x+e*.12,t,s*wide*.75],.019,tone,.017,7)}bar([x+e*out,m,-wide*.9],[x+e*out,m,wide*.9],.018,tone,.018,7);bar([x+e*.3,b,-wide],[x+e*out,m,wide*.9],.01,tone,.01,5)}
    }else{
      const m=b+h*.5,ex=x-dir*.95
      bar([x+dir*.4,b,0],[ex,m,0],.045,tone,.035,8);for(const s of flip)bar([ex,m,s*.05],[x+dir*.15,t,s*.32],.02,tone,.018,7);bar([ex,m,-.12],[ex,m,.12],.03,tone,.03,7)
    }
    const e=style==='diamond'?0:dir*.15
    for(const o of [-.16,.16])k.tube([[x+e+o,t-.16,-.95],[x+e+o,t+.02,-.72],[x+e+o,t+.04,0],[x+e+o,t+.02,.72],[x+e+o,t-.16,.95]],[.016,.02,.024,.02,.016],dull,{n:6})
  }
  const ladder=(x,y0,y1,z,s,look=black,wide=.36)=>{for(const o of flip)bar([x+o*wide/2,y0,s*z],[x+o*wide/2,y1,s*z],.016,look,.016,6);for(let y=y0+.05;y<y1;y+=.3)bar([x-wide/2,y,s*z],[x+wide/2,y,s*z],.014,look,.014,6)}
  const steps=(x,z,ys,look=black)=>{for(const s of flip)for(const y of ys){box([x,y,s*z],[.42,.03,.24],look);for(const o of flip)bar([x+o*.2,y,s*z],[x+o*.2,y+.35,s*z],.014,look,.014,6)}}
  /** Letters or numbers on a small sign, as they are too small to be read they are only hinted at by its frame. */
  const sign=(x,y,z,long,high,look=['#1a1a1a','enamel'],edge=brass)=>{const s=Math.sign(z);box([x,y,z],[long,high,.015],edge);box([x,y,z+s*.006],[long-.03,high-.03,.015],look)}
  /** Painted capitals and numbers, each a few flat strokes. x, y: the middle of the line, z: the wall that they lie on, high: their height. front: 1 or -1 to write across the front or the back. */
  function letters(text,x,y,z,high,look=cream,bold=.17,front=0){
    const s=z<0&&!front?-1:1,wide=c=>glyphs[c]?(c==='I'||c===':'?.2:.65):.35,long=[...text].reduce((sum,c)=>sum+wide(c)+.3,-.3)
    let at=-long/2
    for(const c of text){
      for(const line of glyphs[c]||[])for(let i=1;i<line.length;i++){
        const [[a,b],[p,q]]=[line[i-1],line[i]],g=new T.PlaneGeometry((Math.hypot(p-a,q-b)+bold*.8)*high,bold*high)
        g.rotateZ(Math.atan2(q-b,p-a));g.translate((at+(a+p)/2)*high,((b+q)/2-.5)*high,0);if(s<0)g.rotateY(Math.PI);if(front)g.rotateY(front*Math.PI/2);g.translate(x,y,z);add(g,look)
      }
      at+=wide(c)+.3
    }
  }
  return namedAll({drivewheel:'engine',wheel:'wheelset',cylinder:'cylinder',buffer:'buffers knuckle',pilot:'pilot',headlamp:'lamp',boiler:'boiler',dome:'dome',chimney:'chimney',cab:'cab',coal:'heap',bogie:'bogie',rails:'track',pantograph:'pantograph',ladder:'ladder steps',lettering:'letters'},{...k,gauge,across,steam,flip,spun,vase,sheet,rectangle,disc,wheelset,engine,cylinder,buffers,pilot,knuckle,lamp,boiler,dome,chimney,roof,cab,heap,bogie,track,skin,span,tip,pantograph,ladder,steps,sign,letters})
}
