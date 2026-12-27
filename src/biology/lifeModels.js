import * as T from 'three'
import {ball,carve,join,rod} from './carve.js'
import {horn} from './creature.js'
import {tissue} from './tissue.js'

// The models of the wing on the beginning of life, like those of an anatomy set for schools. Each is a function that gives back
// {group, marks:{part:[x,y,z]}, set?(step)}. The names of the parts and the steps stand in lifeTexts.js. Organs in centimetres, cells in hundredths of a millimetre.
const {sin,cos,max,min,abs,hypot,PI}=Math
const tones=new Map,tone=c=>{if(!tones.has(c))tones.set(c,new T.Color(c));return tones.get(c)}
const part=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k
// size: width of the finest grain in units of the model.
const flesh=({size=.05,vessels=0,kind,...o}={})=>tissue(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.35,clearcoatRoughness:.4,...o}),{size,vessels,kind})
const plain=(color,o={})=>flesh({vertexColors:false,color,...o})
const glass=(color,opacity)=>plain(color,{transparent:true,opacity,depthWrite:false,roughness:.15,side:T.DoubleSide})
const mesh=(g,m,at)=>{const o=new T.Mesh(g,m);if(at)o.position.set(...at);o.castShadow=o.receiveShadow=!m.transparent;return o}
/** Many balls of one kind: [x,y,z,radius]. */
const balls=(list,m)=>{const o=new T.InstancedMesh(new T.SphereGeometry(1,20,14),m,list.length),p=new T.Matrix4;list.forEach(([x,y,z,r],i)=>o.setMatrixAt(i,p.makeScale(r,r,r).setPosition(x,y,z)));o.castShadow=o.receiveShadow=!m.transparent;return o}
/** n points spread evenly over a ball. */
const spread=(n,r)=>Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.39996;return [cos(a)*q*r,y*r,sin(a)*q*r]})
const muscle='#d3786f',cutMuscle='#e8a296',lining='#a8323b'

/** Womb, tubes and ovaries. The womb and the side on the left are cut open, the other side is whole. */
function womb(){
  const group=new T.Group,open=2.5,cut=(x,z)=>min(z,open-x)
  const body=rod([[0,3,0,2.35],[0,1.5,0,2.05],[0,-.6,0,1.35],[0,-2,0,1.2],[0,-3.1,0,1.2]],{flat:.8}),tube=rod([[1.7,3.8,0,.42],[3.2,4.6,.1,.32],[4.9,4.95,.15,.4],[6.5,4.4,.2,.58],[7.15,3.3,.3,.78]]),way=rod([[1.4,3.6,0,.1],[3.2,4.6,.02,.1],[4.9,4.95,.04,.17],[6.5,4.4,.1,.36],[7.2,3.1,.3,.68]]),band=rod([[1.8,3,-.15,.2],[3.9,2.5,-.1,.16]],{steps:1})
  const hollow=(a=>(x,y,z)=>join(a[0](abs(x),y,z),a[1](x,y,z),.3))([rod([[0,.9,0,.24],[.5,2.4,0,.36],[1.5,3.6,0,.14]],{flat:.6}),rod([[0,2.75,0,.5],[0,1.2,0,.34],[0,-.7,0,.17],[0,-4,0,.17]],{flat:.6})])
  const wall=rod([[0,-2.2,0,1.75],[0,-6.4,0,1.6]],{flat:.62,steps:1}),inner=rod([[0,-2.8,0,1.42],[0,-7.4,0,1.28]],{flat:.45,steps:1})
  const solid=(x,y,z)=>{const a=abs(x),b=join(join(body(x,y,z),tube(a,y,z),.5),band(a,y,z),.25);return max(min(b,max(wall(x,y,z),-inner(x,y,z),-6-y)),-hollow(x,y,z),-way(a,y,z))}
  const near=(x,y,z)=>max(solid(x,y,z),cut(x,z))
  group.add(mesh(carve(near,{box:[[-8.3,-6.4,-2.2],[8.3,6,2.2]],step:.085,slack:1.6,paint(x,y,z,c){
    const h=hollow(x,y,z),sheet=abs(cut(x,z))<.006
    c.copy(tone(sheet?cutMuscle:muscle))
    if(sheet&&hypot(x,y-1)<4)c.lerp(tone('#cf7f76'),.35*part(.2,.9,sin(h*17+sin(x*3+y*2)*.6)))
    if(y>-.7)c.lerp(tone(lining),part(.55,.42,h)*part(-.7,0,y)*part(1.75,1.3,abs(x)))
    else c.lerp(tone('#c4535a'),part(.1,.03,min(h,way(abs(x),y,z))))
    if(!sheet&&inner(x,y,z)<.05&&y<-2.4)c.copy(tone('#cf6b6b')).lerp(tone('#b04d52'),.6*part(.2,.8,sin(y*9)))
  }}),flesh()))
  // The fringes catch the egg.
  const fringe=plain('#d9707a');for(const s of [-1,1])for(let i=0;i<12;i++){const a=i/12*2*PI,r=.66,u=[cos(a)*r,0,sin(a)*r];if(s<0&&u[2]>.35)continue;const X=7.18,Y=3.05,Z=.3,l=.8+.35*((i*7)%5)/5;group.add(mesh(horn([[s*(X+u[0]),Y+.35,Z+u[2],.16],[s*(X+u[0]*1.45),Y-l*.4,Z+u[2]*1.45,.17],[s*(X+u[0]*1.25-.25),Y-l,Z+u[2]*1.2,.1],[s*(X+u[0]*1.1-.35),Y-l-.18,Z+u[2],.02]],8,12),fringe))}
  // Ovaries: on the cut side the bubbles in which eggs ripen.
  const at=[5.1,2.1,0],eggs=[[-6.05,2.2,.2],[-5.7,1.62,.15],[-5.95,2.62,.13],[-4.25,2.45,.24],[-4,2,.17],[-5.3,2.72,.2],[-3.75,2.25,.1]],ripe=[-4.75,1.9,.5]
  const shell=(x,y,z)=>ball(x,y,z,[at[0]*(x<0?-1:1),at[1],0],[1.65,.98,.85])+.02*sin(x*7)*sin(y*8)*sin(z*7)
  for(const s of [-1,1])group.add(mesh(carve((x,y,z)=>{const d=shell(x,y,z);return s>0?d:max(d,z,-(hypot(x-ripe[0],y-ripe[1],z)-ripe[2]))},{box:[[min(s*3.2,s*7),1,-1.1],[max(s*3.2,s*7),3.3,1.1]],step:.05,paint(x,y,z,c){
    c.copy(tone('#ecd2b2'));if(s>0||z<-.004&&hypot(x-ripe[0],y-ripe[1],z)>ripe[2]+.04)return
    c.copy(tone('#e2ab92'));for(const [a,b,r] of eggs){const d=hypot(x-a,y-b);if(d<r+.05)c.copy(tone(d>r-.03?'#b8685f':'#f6e3b8'))}
    const d=hypot(x-ripe[0],y-ripe[1],z);if(d<ripe[2]+.1)c.copy(tone('#c98046'));if(hypot(x+5.42,(y-2.1)*1.2)<.3)c.copy(tone('#e9b83f'))
  }}),flesh()))
  group.add(mesh(new T.SphereGeometry(.13,16,12),plain('#fff0b8'),[ripe[0]-.2,ripe[1]-.18,-.22]))
  return {group,marks:{ovary:[5.1,2.1,.9],tube:[5,4.95,.6],womb:[0,4.6,.3],lining:[-.75,1.9,.1],neck:[-.8,-2.2,.1],vagina:[1.1,-5,.1],follicle:[-4.6,1.75,.1]}}
}

/** Testicles, ducts and the glands at the bladder, from the side; the front is to the right. The near testicle, bladder and prostate are cut open. */
function testicle(){
  const group=new T.Group,M=2.1
  const egg=(x,y,z)=>ball(x,y,z,[1.3,-2.2,M],[1.55,2.25,1.35]),cap=rod([[.95,.05,M,.5],[-.25,-.8,M,.42],[-.62,-2.4,M,.33],[.1,-4.1,M,.42]])
  for(const near of [1,0]){
    const g=mesh(carve((x,y,z)=>near?min(max(egg(x,y,z),z-M),cap(x,y,z)):join(egg(x,y,z),cap(x,y,z),.12),{box:[[-1.3,-5,.4],[3.1,.8,3.7]],step:.055,paint(x,y,z,c){
      if(cap(x,y,z)<.04)return void c.copy(tone('#d99a6c')).lerp(tone('#b8714a'),.7*part(0,.9,sin(y*15+sin(x*9)*1.4)))
      c.copy(tone('#efdccb'))
      if(near&&z>M-.006){
        // Lobules between thin walls that run to the back, each full of coiled tubes.
        const e=egg(x,y,z);if(e<-.11){const a=Math.atan2(y+2.1,x+.6),r=hypot(y+2.1,x+.6);c.copy(tone('#e0a06c')).lerp(tone('#b56a3f'),.75*part(-.1,.8,sin(r*21+3*sin(a*24+r*3))));c.lerp(tone('#fbeedd'),part(.9,.985,cos(a*22))*part(.6,1,r))}
      }
    }}),flesh());if(!near)g.scale.z=-1,g.material.side=T.DoubleSide
    group.add(g)
  }
  const bladder=(x,y,z,o=0)=>ball(x,y,z,[.4,9.6,0],[3.2-o,2.7-o,2.9-o]),gland=(x,y,z)=>ball(x,y,z,[-.1,6,0],[1.75,1.35,1.95]),pipe=rod([[.2,7.4,0,.34],[-.1,6.2,0,.2],[0,4.9,0,.2],[.2,2.6,0,.2]]),sleeve=rod([[-.1,5.2,0,.62],[.2,3.3,0,.55]],{steps:1}),spurt=rod([[-1.7,6.75,0,.1],[-.1,5.85,0,.09]],{steps:1})
  group.add(mesh(carve((x,y,z)=>max(join(join(bladder(x,y,z),gland(x,y,z),.35),sleeve(x,y,z),.3),-bladder(x,y,z,.42),-pipe(x,y,z),-spurt(x,y,z),z,3.6-y),{box:[[-3.2,3.4,-3.2],[4,12.6,.3]],step:.08,paint(x,y,z,c){
    const sheet=z>-.006,inside=!sheet&&bladder(x,y,z,.42)<.05,g=gland(x,y,z);c.copy(tone(inside?'#f0c9a2':sheet?'#e8a88a':'#d98f78'))
    if(inside)c.lerp(tone('#d9a27c'),.5*part(.2,.8,sin(x*4+sin(y*3)*1.5)))
    if(g<.12&&y<7.35){c.copy(tone('#c9805e'));if(sheet)c.lerp(tone('#efc29c'),part(0,.7,sin(x*9+2*sin(y*5))*sin(y*11+2*sin(x*4))))}
    if(!inside){c.lerp(tone('#f0d37a'),part(.12,.04,pipe(x,y,z)));c.lerp(tone('#6f92c6'),part(.12,.05,spurt(x,y,z)))}
  }}),flesh()))
  const blue=plain('#7d9cc9')
  for(const s of [1,-1]){
    group.add(mesh(horn([[.1,-4.15,s*M,.17],[-.9,-3.6,s*M,.17],[-1.15,-1.5,s*M,.17],[-.6,1.5,s*2.5,.17],[1.6,5,s*3,.17],[2.9,8.6,s*3.05,.17],[1.7,11.4,s*2.5,.17],[-1.2,11.7,s*2.2,.17],[-2.9,9.7,s*1.2,.2],[-2.5,7.6,s*.55,.24],[-1.7,6.75,s*.25,.14]],12,150),blue))
    const sack=rod([[-1.75,6.9,s*.65,.3],[-2.9,7.8,s*1.35,.6],[-3.7,9.3,s*2,.55]])
    group.add(mesh(carve((x,y,z)=>sack(x,y,z)+.09*sin(x*6+y*2)*sin(y*5.5+z*3),{box:[[-4.7,6.2,s>0?.1:-3],[-1.2,10.3,s>0?3:-.1]],step:.075,paint:(x,y,z,c)=>c.copy(tone('#e3b56c')).lerp(tone('#c98a4a'),.5*part(-.02,.05,.09*sin(x*6+y*2)*sin(y*5.5+z*3)))}),flesh()))
  }
  return {group,marks:{testicle:[1.7,-2.4,M+.05],epididymis:[-.5,-.7,M+.4],duct:[2.9,8.6,3.2],vesicle:[-3.1,8.2,2.1],prostate:[.95,5.9,.05],urethra:[.1,4.3,.05],bladder:[.4,10,0]}}
}

/** A sperm cell along x, its head at 0, in units of its head's length. fine: with all its parts and cut open. */
function sperm(fine){
  const group=new T.Group,way=i=>[-1.6-i*.62,.32*sin(i*.62)*min(1,i/3),.12*sin(i*.5)*min(1,i/4)]
  const tail=Array.from({length:18},(_,i)=>[...way(i),mix(.075,.018,i/17)])
  if(!fine)return horn([[.5,0,0,.02],[.3,0,0,.24],[0,0,0,.3],[-.35,0,0,.24],[-.5,0,0,.1],[-.9,0,0,.09],...tail],6,60)
  // A flat, oval head: the cap with enzymes, and the packed genes below it.
  const cut=(x,y,z)=>max(-z,x-9),head=o=>(x,y,z)=>ball(x,y,z,[0,0,0],[.52-o,.34-o,.2-o*.8])
  const outer=head(0),cap=head(.028),core=(x,y,z)=>max(ball(x,y,z,[-.05,0,0],[.39,.27,.14]))
  group.add(mesh(carve((x,y,z)=>max(outer(x,y,z),min(z,x+.6)),{box:[[-.62,-.42,-.3],[.62,.42,.1]],step:.0125,paint(x,y,z,c){
    c.copy(tone('#e9b7a6'));if(z<-.001)return void(x>.02&&c.lerp(tone('#e58f5a'),part(.02,.08,x)))
    if(cap(x,y,z)<0)c.copy(tone(x>.03?'#f2a33c':'#f3d5c6'));if(core(x,y,z)<0)c.copy(tone('#6b4fa0')).lerp(tone('#8f74c4'),part(0,.8,sin(x*70+sin(y*60))))
  }}),flesh()))
  // The middle piece: mitochondria wound around the core of the tail.
  group.add(mesh(horn([[-.46,0,0,.085],[-1.6,0,0,.07],...tail],14,130),plain('#d9a7a0')))
  const spiral=Array.from({length:150},(_,i)=>{const a=i*.62;return [-.56-i/150*1.04,cos(a)*.1,sin(a)*.1,.034]});group.add(mesh(horn(spiral,8,620),plain('#4fa08a')))
  group.add(mesh(new T.SphereGeometry(.075,16,12),plain('#f0d37a'),[-.47,0,0]))
  return {group,marks:{cap:[.4,.1,.03],genes:[-.05,0,.03],middle:[-1.1,.1,.08],tail:[-5.6,.05,.1]}}
}

/** The egg cell with a piece taken out, and sperm in their true size. Step 0: they arrive, 1: one is in, 2: both nuclei meet. */
function egg(){
  const group=new T.Group,wedge=(x,y,z)=>-min(x+1.4,y+1.2,z),R=5
  const near=(o)=>(x,y,z)=>max(hypot(x,y,z)-o,-wedge(x,y,z))
  const cell=mesh(carve((x,y,z)=>max(hypot(x,y,z)-R,-max(-x-1.4,-y-1.2,-z)),{box:[[-5.3,-5.3,-5.3],[5.3,5.3,5.3]],step:.12,paint(x,y,z,c){c.copy(tone('#eba878'));if(hypot(x,y,z)<R-.25){c.lerp(tone('#c8743f'),.55*part(.1,.9,sin(x*5+sin(y*4)*2)*sin(y*6+z*5)));}else if(hypot(x,y,z)<R-.05)c.copy(tone('#a8492e'))}}),flesh())
  const coat=mesh(carve((x,y,z)=>max(abs(hypot(x,y,z)-6.1)-.65,-max(-x-1.4,-y-1.2,-z)),{box:[[-7,-7,-7],[7,7,7]],step:.17,paint:(x,y,z,c)=>c.copy(tone('#bfe3ee'))}),flesh({transparent:true,opacity:.42,depthWrite:false,roughness:.12}))
  coat.castShadow=coat.receiveShadow=false;coat.renderOrder=2;group.add(cell,coat)
  const crown=spread(210,1).filter(([x,y,z])=>!(x>-.22&&y>-.2&&z>-.02)),cloud=balls(crown.map(p=>[...p,1]),plain('#d9a03a'));group.add(cloud)
  const own=new T.Group;own.add(mesh(new T.SphereGeometry(1.15,28,20),plain('#b9574d')),mesh(new T.SphereGeometry(.34,16,12),plain('#6f2a2c'),[.35,.3,.95]));group.add(own)
  const his=mesh(new T.SphereGeometry(1,28,20),plain('#5f7fc0'));group.add(his)
  const small=balls([[0,0,0,.62]],plain('#d98a5e'));small.position.set(-3.1,4.55,1.2);group.add(small);const second=balls([[0,0,0,.6]],plain('#d98a5e'));second.position.set(-4.1,3.8,.5);group.add(second)
  const shape=sperm(false).scale(.52,.52,.52),coatOf=plain('#e4ecf4'),swim=spread(46,1).filter(([x,y,z])=>z>-.45).map((p,i)=>{const o=mesh(shape,coatOf);o.userData={way:new T.Vector3(...p),far:8.6+(i*37%23)/6};group.add(o);return o})
  const hero=mesh(shape,plain('#5f7fc0'));group.add(hero);const from=new T.Vector3(1,.62,.75).normalize(),X=new T.Vector3(1,0,0),p=new T.Matrix4
  let time=0,at=0,to=0
  const place=(o,way,far,wag=0)=>{o.position.copy(way).multiplyScalar(far);o.quaternion.setFromUnitVectors(X,way.clone().negate());o.rotateX(wag)}
  function turn(past){
    time+=past;at+=(to-at)*min(1,past*2.4)
    const inside=part(.05,1,at),meet=part(1.05,2,at)
    place(hero,from,mix(8.6,4.4,inside)-.2*sin(time*2)*(1-inside));hero.visible=at<1.02
    his.scale.setScalar(max(.001,mix(.25,1.15,part(.95,1.5,at))));his.visible=at>.95;his.position.copy(from).multiplyScalar(mix(4.2,1.35,meet)).lerp(new T.Vector3(1.05,.75,.35),meet);own.position.set(mix(-.3,-.55,meet),mix(-.05,.2,meet),.2)
    second.visible=at>.98
    crown.forEach(([x,y,z],i)=>{const f=7.45+(i%3)*.75+inside*(1+(i%4)*.5),r=.72*(1-.55*meet);cloud.setMatrixAt(i,p.makeScale(r,r,r).setPosition(x*f,y*f,z*f))});cloud.instanceMatrix.needsUpdate=true
    swim.forEach((o,i)=>place(o,o.userData.way,o.userData.far+meet*2.5+.18*sin(time*2+i),time*3+i))
    return true
  }
  turn(0)
  return {group,set(i){to=i},jump(i){to=at=i;turn(0)},turn,moment(k){to=at=k;turn(0)},marks:{plasma:[-1.4,-1.2,3.6],eggcore:[.1,-.2,1.4],coat:[-1.4,3.4,5],crown:[-6.4,-3.6,3.4],polar:[-3.1,4.55,1.7],sperm:[7.4,-3.2,3.6]}}
}

/** The germ from the first division until it settles, in six steps. A part of the shell is taken away. */
function germ(){
  const group=new T.Group,steps=[],pink=()=>plain('#e08a5e',{transparent:true,opacity:.72,roughness:.3}),core=plain('#a8463f'),R=5
  const shell=new T.Mesh(new T.SphereGeometry(6.05,48,32),glass('#cfeaf2',.2));shell.renderOrder=3
  const cells=(list,m=pink())=>{const g=new T.Group,b=balls(list,m);b.renderOrder=1;g.add(balls(list.map(([x,y,z,r])=>[x,y,z,r*.32]),core),b);return g}
  steps.push(cells([[-2.45,0,0,2.95],[2.45,.2,0,2.95]]))
  steps.push(cells([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>[...p.map(v=>v*1.62),2.4])))
  steps.push(cells([0,1,2,3,4,5,6,7].map(i=>{const a=i*PI/2+(i>3?PI/4:0);return [cos(a)*2.55,i>3?1.75:-1.75,sin(a)*2.55,1.95]})))
  steps.push(cells([...spread(22,3.7).map(p=>[...p,1.42]),...spread(6,1.5).map(p=>[...p,1.3])]))
  const hollow=(cutZ,tint='#e39a6c')=>{
    const g=new T.Group,skin=spread(150,4.85).filter(([x,y,z])=>z<cutZ);g.add(balls(skin.map(p=>[...p,.78]),plain(tint)))
    const inner=[];for(let i=0;i<40;i++){const q=spread(40,2.1)[i];inner.push([q[0]*(.5+.5*(i%3)/2),-2.9+q[1]*.5*(.5+.5*(i%2)),q[2]*(.5+.5*(i%3)/2),.74])}g.add(balls(inner,plain('#bf3f3c')));return g
  }
  steps.push(hollow(1.6))
  // Settled: the germ in the lining, both cut open. The inner cells turn to the mother.
  const last=new T.Group,g=hollow(1.2);last.add(g)
  const pit=(x,y,z)=>max(y-(2.6+.25*sin(x*1.1)*cos(z*.9)),-(hypot(x,y,z)-5.5),z-1.1,-9-y,abs(x)-10.5,-z-6)
  last.add(mesh(carve(pit,{box:[[-10.8,-9.3,-6.3],[10.8,3.2,1.4]],step:.19,slack:1.5,paint(x,y,z,c){c.copy(tone('#d9807c'));if(z>1.04){c.copy(tone('#e6a49b'));const w=abs(sin(x*.95+.5*sin(y*.9)));if(w<.17&&y<2)c.copy(tone('#f6ded2'));const v=abs(sin(x*.6+1.1+.4*sin(y*.6)));if(v<.08&&hypot(x,y,z)>6)c.copy(tone('#b3262d'))}if(hypot(x,y,z)<6.1)c.lerp(tone('#b3262d'),.45)}}),flesh()))
  steps.push(last);for(const s of steps)group.add(s);group.add(shell)
  const marks=[{cells:[2.6,.4,2.95],shell:[-4.2,4.3,.6]},{cells:[1.6,1.6,4],shell:[-4.2,4.3,.6]},{cells:[1.8,1.8,3.6],shell:[-4.2,4.3,.6]},{cells:[.6,.6,4.9],shell:[-4.2,4.3,.6]},{inner:[0,-2.9,2.2],outer:[-4.7,1.4,1.5],shell:[4.3,4.2,.6]},{inner:[0,-2.9,2.1],outer:[-4.7,1.4,1.5],lining:[7.6,-4,1.2]}]
  const own={group,marks:marks[0],set(i){steps.forEach((s,k)=>{s.visible=k===i});shell.visible=i<5;own.marks=marks[i]}};own.jump=own.set
  own.set(0);return own
}

/** How a child is built, k from 8 weeks (0) to birth (1). About 2 high, curled, it looks towards +x. */
function childBody(k){
  const h=mix(.5,.37,k),fat=mix(.72,1.04,k),H=[.06,.62],round=mix(1.1,1,k),z0=mix(.2,.22,k)
  const back=rod([[-.12,.36,0,.17*fat],[-.27,.08,0,.27*fat],[-.27,-.34,0,.31*fat],[-.06,-.7,0,.27*fat]],{steps:10}),leg=rod([[-.02,-.72,.15,.19*fat],[.3,-.5,z0+.03,.15*fat],[.56,-.3,z0,.105*fat],[.5,-.58,z0-.03,.095*fat],[.4,-.9,z0-.08,.065*fat]]),foot=rod([[.38,-.93,z0-.08,.07*fat],[.52,-1,z0-.08,.055*fat],[.64,-1.0,z0-.08,.04*fat]])
  const arm=rod([[-.16,.16,.22*fat,.1*fat],[-.02,-.08,.36,.085*fat],[.16,-.2,.38,.07*fat],[.34,-.04,.3,.06*fat],[.45,.1,.21,.045*fat]]),fingers=[0,1,2,3].map(i=>rod([[.46,.12,.2,.026],[.53+i*.012,.2-i*.045,.18-i*.012,.021],[.5+i*.02,.25-i*.055,.11,.018]],{steps:2})),thumb=rod([[.45,.12,.18,.026],[.43,.22,.12,.02]],{steps:1})
  const [X,Y]=H,cheek=[X+h*.42,Y-h*.42,h*.2]
  return (x,y,z)=>{
    const a=abs(z)
    let d=join(ball(x,y,z,[X-h*.08,Y+h*.06,0],[h*round,h*.92,h*.8]),ball(x,y,z,[X+h*.38,Y-h*.42,0],[h*.5,h*.46,h*.46]),h*.45)
    d=join(d,ball(x,y,a,cheek,[h*.32,h*.3,h*.26]),h*.2)
    // Brow and closed eye, nose, lips, ear.
    d=-join(-d,ball(x,y,a,[X+h*.9,Y-h*.14,h*.32],[h*.15,h*.09,h*.19]),h*.12);d=join(d,ball(x,y,a,[X+h*.78,Y-h*.16,h*.31],[h*.12,h*.1,h*.14]),h*.04)
    d=join(d,ball(x,y,z,[X+h*.95,Y-h*.32,0],[h*.11,h*.09,h*.1]),h*.12);d=join(d,ball(x,y,z,[X+h*.86,Y-h*.55,0],[h*.08,h*.045,h*.13]),h*.05);d=join(d,ball(x,y,z,[X+h*.86,Y-h*.67,0],[h*.075,h*.045,h*.11]),h*.05)
    d=join(d,ball(x,y,z,[X+h*.74,Y-h*.86,0],[h*.12,h*.1,h*.14]),h*.12)
    const e=ball(x,y,a,[X-h*.12,Y-h*.2,h*.8],[h*.13,h*.2,h*.07]);d=join(d,max(e,-ball(x,y,a,[X-h*.09,Y-h*.18,h*.88],[h*.07,h*.12,h*.06])),h*.05)
    d=join(d,back(x,y,z),.14);d=join(d,ball(x,y,z,[-.05,-.22,0],[.27*fat,.4,.27*fat]),.12)
    d=join(d,leg(x,y,a),.07);d=join(d,foot(x,y,a),.05);let g=join(arm(x,y,a),thumb(x,y,a),.02);for(const f of fingers)g=join(g,f(x,y,a),.012)
    return join(d,g,.045)
  }
}
/** The embryo of 5 or 6 weeks: a curved body with the bulge of the heart, tail and buds. */
function earlyBody(k){
  const back=rod([[.3,.62,0,.2],[.02,.74,0,.27],[-.32,.5,0,.25],[-.46,.05,0,.22],[-.34,-.4,0,.19],[-.02,-.66,0,.13],[.26,-.6,0,.075],[.36,-.42,0,.03]]),bud=mix(.05,.13,k)
  return (x,y,z)=>{const a=abs(z);let d=join(back(x,y,z),ball(x,y,z,[.24,.52,0],[.27,.24,.2]),.14);d=join(d,ball(x,y,z,[-.04,.12,0],[.25,.24,.2]),.12);d=join(d,ball(x,y,a,[-.28,.02,.22],[bud*1.3,bud,bud]),.06);d=join(d,ball(x,y,a,[-.12,-.46,.16],[bud*1.1,bud*.9,bud]),.05);return join(d,ball(x,y,z,[.05,-.22,0],[.16,.14,.13]),.12)}
}
/** The child in the womb. set(i) shows the week i of the list weeks. */
function child(weeks){
  return ()=>{
    const group=new T.Group,made=new Map,round=[1.62,1.86,1.5],spot=[-1.05,1.05,-.35]
    group.add(mesh(carve((x,y,z)=>{
      const o=join(ball(x,y,z,[0,0,0],round.map(v=>v+.16)),ball(x,y,z,[.05,-2.05,0],[.42,.42,.42]),.35),i=ball(x,y,z,[0,0,0],round),canal=hypot(x-.05,z+.15)-.05
      return max(o,-i,-max(canal,y+1.7),min(z+.15,9))
    },{box:[[-2,-2.6,-1.9],[2,2.2,.1]],step:.036,paint(x,y,z,c){const i=ball(x,y,z,[0,0,0],round),sheet=z>-.153;c.copy(tone(sheet?cutMuscle:i<.02?'#b8616a':muscle));if(sheet)c.lerp(tone('#b04a52'),part(.07,.03,i));if(i<.02&&!sheet)c.lerp(tone('#8c3d48'),.4*part(.1,.9,sin(x*7+sin(y*5)*1.6)))}}),flesh()))
    // The placenta: a disc of lobes on the wall.
    const up=new T.Vector3(...spot).normalize()
    group.add(mesh(carve((x,y,z)=>{const a=x*up.x+y*up.y+z*up.z,r=hypot(x-a*up.x,y-a*up.y,z-a*up.z);return max(ball(x,y,z,[0,0,0],round.map(v=>v+.02)),-ball(x,y,z,[0,0,0],round.map(v=>v-.3*max(.05,1-(r/1.02)**2)-.02+.012*sin(x*16)*sin(y*15))),r-1.0,-a,z+.12)},{box:[[-1.8,-.4,-1.6],[.6,2,.1]],step:.036,slack:2,paint(x,y,z,c){c.copy(tone('#8f2436')).lerp(tone('#c2505c'),.6*part(0,.9,sin(x*11+sin(y*9))*sin(y*10)))}}),flesh()))
    const skins=flesh({roughness:.55,clearcoat:.2,sheen:.4,sheenColor:new T.Color('#ff9a80')})
    function build(i){
      const week=weeks[i][0],k=max(0,(week-8)/32),early=week<8,body=early?earlyBody(week-5):childBody(k),size=early?mix(.34,.44,week-5):mix(.52,1.18,part(0,1,k**.7)),down=week>=28
      const skin=tone(early?'#dc8670':'#e29a7e'),g=carve(body,{box:early?[[-.85,-.95,-.5],[.7,1.15,.5]]:[[-.75,-1.15,-.62],[.8,1.25,.62]],step:early?.026:.0235,paint(x,y,z,c){
        c.copy(skin)
        if(early){c.lerp(tone('#b3262d'),part(.2,.08,hypot(x+.04,y-.12,z*.6))*.75);if(hypot(x-.36,y-.55,abs(z)-.19)<.055)c.copy(tone('#352c3a'));if(x<-.2)c.lerp(tone('#c9776a'),.5*part(.3,.9,sin(y*42)))}
        else{const h=mix(.5,.37,k),X=.06,Y=.62;c.lerp(tone('#e08f80'),.55*part(.2,.05,hypot(x-X-h*.7,y-Y+h*.45,abs(z)-h*.4)));if(hypot((x-X-h*.9)/1.5,y-Y+h*.61)<h*.05&&abs(z)<h*.13)c.lerp(tone('#b5524e'),.8)
          if(x>X+h*.7&&abs(y-Y+h*.2+.25*(abs(z)-h*.31)**2/h)<h*.016&&abs(abs(z)-h*.31)<h*.13)c.lerp(tone('#6b3a33'),.8)
          if(week>30)c.lerp(tone('#6b4a35'),.55*part(.05,.3,(y-Y)/h-.5*(x-X)/h+.05)*part(-.4,.5,sin(x*60+sin(z*40)*2+y*30)))}
      }}),o=new T.Group,b=mesh(g,skins);o.add(b);b.scale.setScalar(size);b.rotation.z=down?PI-.12:.08;b.position.set(down?.02:.12,down?-.12:-.12,.05)
      b.updateMatrix()
      const navel=new T.Vector3(...early?[.1,-.24,0]:[.2,-.33,.0]).applyMatrix4(b.matrix),end=new T.Vector3(...spot).multiplyScalar(.93),line=[]
      const mid=down?[[-.75,.1,.62],[-1.05,.55,.35]]:[[.72,.05,.62],[.5,1.15,.35],[-.35,1.3,.1]]
      const curve=new T.CatmullRomCurve3([navel,...mid.map(p=>new T.Vector3(...p)),end]);for(let q=0;q<=60;q++)line.push(curve.getPoint(q/60))
      const r=early?.03:.05,frame=curve.computeFrenetFrames(60);for(const [turn,colour,w] of [[0,'#c23b3f',.62],[2.1,'#4f6fb0',.5],[4.2,'#4f6fb0',.5]])o.add(mesh(horn(line.map((p,q)=>{const a=q*.75+turn;return [...p.clone().addScaledVector(frame.normals[q],cos(a)*r*.6).addScaledVector(frame.binormals[q],sin(a)*r*.6).toArray(),r*w]}),7,240),plain(colour)))
      const center=curve.getPoint(.45);group.add(o);return {o,cord:[center.x,center.y,center.z+.08]}
    }
    const own={group,set(i){if(!made.has(i))made.set(i,build(i));for(const [k,{o}] of made)o.visible=k===i;own.marks={placenta:[-1.15,.95,-.05],cord:made.get(i).cord,water:[1.2,-.85,-.3],wombwall:[1.7,.1,-.1],exit:[.05,-2.15,-.1]}}}
    own.jump=own.set;return own
  }
}
export const makers={womb,testicle,egg,sperm:()=>sperm(true),germ,child}
