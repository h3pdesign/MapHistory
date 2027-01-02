import * as T from 'three'
import {BLACK,BLUE,COPPER,CREAM,DARK,FOIL,GOLD,GREEN,GREY,ORANGE,RED,STEEL,TAU,WHITE,ball,bell,box,dish,drum,field,fine,foil,foilBox,foilDrum,hoop,hose,lattice,letters,move,put,ribbed,ring,rod,seam,solid,tint,tube,turned} from '../../moon/shapes.js'
import {clutter,each,lay,staged,wing} from './kit.js'

// Landers, rovers and telescopes without a crew, in metres.
const P=Math.PI
/** Venera 9 on the ground: a hollow ring to fall on, the ball that kept the heat out, the disc that braked and the coil of the antenna. */
export function venera(){
  const body=['#a7a8a2','#8b8d88']
  return staged([solid('venera',
    hoop(.78,.17,[0,.2,0],'#b9bab4',undefined,64),fine(()=>ring(24,a=>hoop(.172,.008,[Math.cos(a)*.78,.2,Math.sin(a)*.78],GREY,[0,-a,0],20))),ring(8,a=>[rod([Math.cos(a)*.76,.3,Math.sin(a)*.76],[Math.cos(a+.3)*.42,.72,Math.sin(a+.3)*.42],.022,STEEL),rod([Math.cos(a)*.76,.3,Math.sin(a)*.76],[Math.cos(a-.3)*.42,.72,Math.sin(a-.3)*.42],.022,STEEL)]),
    ball(.5,[0,.92,0],body[0],48),hoop(.505,.02,[0,.92,0],DARK,undefined,48),fine(()=>ring(18,a=>ball(.014,[Math.cos(a)*.515,.95,Math.sin(a)*.515],DARK,8))),
    // Two cameras behind round windows, one on each side, and their lamps
    each([0,P],a=>move([drum(.18,.1,STEEL,[.5,0,0],[0,0,P/2-.45]),drum(.03,.065,'#0c1118',[.585,-.045,0],[0,0,P/2-.45])],[0,.98,0],[0,-a,0])),
    tube(1.34,1.5,.34,.4,body[1]),turned([[1.5,.4],[1.52,1.05],[1.56,1.05],[1.56,.4]],'#c3c4be',undefined,undefined,64),fine(()=>[hoop(1.05,.02,[0,1.54,0],STEEL,undefined,64),ring(12,a=>rod([Math.cos(a)*.42,1.45,Math.sin(a)*.42],[Math.cos(a)*.98,1.51,Math.sin(a)*.98],.012,GREY))]),
    tube(1.56,2.14,.4,.4,body[0]),seam(1.7,.4,GREY,.03),seam(2.0,.4,GREY,.03),tube(2.14,2.2,.4,.36,DARK),Array.from({length:7},(_,i)=>hoop(.42,.018,[0,1.64+i*.075,0],COPPER,[P/2+.06,0,0],48)),clutter(1.6,2.1,.42,5,3),
    // Arm that measured the ground, and the gauges
    rod([.5,.75,.3],[1.15,.12,.62],.02,STEEL),drum(.08,.07,RED,[1.16,.06,.63]),fine(()=>[rod([-.4,2.15,0],[-.7,2.35,.1],.012,STEEL),box([.1,.06,.06],[-.72,2.36,.1],GREY)]))],{footed:true,earth:['#a8692f','#8a5120'],look:[28,9,.98]})
}
export function voyager(){
  const white='#e9ebe8',b=.9
  const bus=[foilDrum(-.25,.25,b,b,10,'#2a2c2f',[0,0],P/10,.25),fine(()=>ring(10,a=>box([.02,.36,.42],[Math.cos(a)*b*.965,0,Math.sin(a)*b*.965],a>1&&a<2?GOLD:WHITE,[0,-a,0]))),
    // The golden record on the side
    move([drum(.03,.17,GOLD,[0,0,0],[0,0,P/2],undefined,40),fine(()=>[drum(.034,.05,'#e6bd55',[0,0,0],[0,0,P/2]),...[.07,.1,.13].map(r=>hoop(r,.002,[.018,0,0],'#8a6420',[0,P/2,0],36))])],[Math.cos(P/2)*.9,0,Math.sin(P/2)*.9],[0,-P/2,0])]
  const mirror=[turned([[.28,.25],[.3,.6],[.45,1.1],[.68,1.56],[.86,1.83],[.88,1.83],[.66,1.52],[.42,1.06],[.27,.58],[.25,.25]],white,undefined,undefined,72),ring(3,a=>rod([Math.cos(a)*1.5,.66,Math.sin(a)*1.5],[Math.cos(a)*.2,1.62,Math.sin(a)*.2],.02,STEEL),.3),tube(1.55,1.68,.28,.22,WHITE),tube(.25,.55,.12,.09,GREY),fine(()=>ring(6,a=>rod([Math.cos(a)*.7,.1,Math.sin(a)*.7],[Math.cos(a+.4)*.9,.36,Math.sin(a+.4)*.9],.02,STEEL)))]
  const science=[rod([.8,0,.1],[3.0,-.1,.3],.035,STEEL),rod([.8,.2,-.1],[3.0,0,.3],.02,STEEL),box([.34,.3,.3],[2.0,.1,.2],WHITE),box([.3,.3,.3],[3.0,.15,.3],DARK),drum(.9,.12,WHITE,[3.3,-.1,.55],[0,.4,P/2]),drum(.5,.1,BLACK,[3.25,-.35,.3],[0,.4,P/2]),drum(.3,.26,GOLD,[3.1,-.45,.05],[0,0,P/2]),box([.25,.2,.25],[1.5,.05,.2],GREY)]
  const power=[rod([-.8,0,0],[-1.5,-.1,0],.05,STEEL),...[0,1,2].map(i=>lay([tube(0,.5,.2,.2,DARK),fine(()=>ring(6,a=>box([.16,.48,.012],[Math.cos(a)*.26,.25,Math.sin(a)*.26],'#54585c',[0,-a,0])))],[-1.45-i*.56,-.1,0],'left'))]
  const mast=lay(lattice(0,13,.13,.13,3,.011,'#d9b64a').concat(Array.from({length:12},(_,i)=>hoop(.13,.008,[0,1+i,0],STEEL,undefined,3))),[-.3,0,.7],[P/2-.1,0,.25])
  return staged([solid('bus',bus),solid('dish',mirror),solid('science',science),solid('power',power),solid('mast',mast),solid('whips',rod([-.2,-.2,-.8],[-6.5,-1,-7],.022,STEEL,.012),rod([.2,-.2,-.8],[6.5,-1,-7],.022,STEEL,.012))],{look:[36,24,1.35],hold:[.05,.05],tilt:[.35,0,0]})
}
/** Curiosity: six wheels on rockers, the mast with its eyes, the arm, and the box with plutonium behind. */
export function curiosity(){
  const wheel=(x,z)=>move([tube(-.2,.2,.24,.24,'#2f3235',undefined,40),tube(-.201,.201,.2,.2,'#6e7478',undefined,40),fine(()=>ring(24,a=>box([.018,.4,.02],[Math.cos(a)*.248,0,Math.sin(a)*.248],'#1b1d1f',[0,-a,0]))),fine(()=>ring(8,a=>rod([Math.cos(a)*.05,.19,Math.sin(a)*.05],[Math.cos(a)*.2,.2,Math.sin(a)*.2],.012,STEEL))),drum(.44,.06,STEEL,[0,0,0])],[x,.25,z],[P/2,0,0])
  const legs=each([-1,1],s=>{const w=s*.86;return [wheel(1.1,s*1.15),wheel(-.05,s*1.25),wheel(-1.1,s*1.15),
    rod([1.1,.74,s*1.05],[1.1,.3,s*.92],.04,WHITE),rod([1.1,.3,s*.92],[1.1,.25,s*1.1],.035,GREY),rod([-1.1,.68,s*1.05],[-1.1,.3,s*.92],.04,WHITE),rod([-1.1,.3,s*.92],[-1.1,.25,s*1.1],.035,GREY),
    rod([1.1,.74,s*1.05],[.15,.98,w],.045,WHITE),rod([.15,.98,w],[-.6,.66,w],.045,WHITE),rod([-.6,.66,w],[-1.1,.68,s*1.05],.04,WHITE),rod([-.6,.66,w],[-.05,.3,s*.98],.04,WHITE),rod([-.05,.3,s*.98],[-.05,.25,s*1.15],.035,GREY),ball(.07,[.15,.98,w],STEEL,14),ball(.06,[-.6,.66,w],STEEL,14)]})
  const body=[box([1.65,.42,1.15],[0,.92,0],WHITE),box([1.68,.05,1.2],[0,1.14,0],'#d3d5d2'),box([1.5,.04,1.05],[0,.7,0],GREY),clutterTop(),
    // Generator with its fins, sloping up behind
    move([drum(.66,.18,'#8f9498',[0,0,0]),fine(()=>ring(8,a=>box([.16,.64,.014],[Math.cos(a)*.24,0,Math.sin(a)*.24],WHITE,[0,-a,0]))),[-.38,.38].map(x=>each([-1,1],s=>box([.02,.5,.4],[x,0,s*.02],'#d5d7d4')))],[-1.08,1.18,0],[0,0,.75]),
    // Six-sided antenna
    move([drum(.03,.17,'#d8dad8',[0,0,0],undefined,undefined,6)],[-.45,1.38,.42],[.5,0,.2]),rod([-.45,1.15,.42],[-.45,1.36,.42],.03,STEEL),rod([-.72,1.15,-.35],[-.72,1.6,-.35],.03,GREY)]
  function clutterTop(){return fine(()=>[[.35,-.35],[.1,.1],[-.25,-.3],[.5,.1],[-.1,.38]].map(([x,z],i)=>[box([.16+.04*(i%3),.09,.18],[x,1.2,z],i%2?'#c7c9c5':GREY),box([.05,.05,.05],[x+.15,1.18,z+.12],DARK)]))}
  const mast=[rod([.62,1.12,.38],[.62,1.92,.38],.05,WHITE),box([.2,.2,.42],[.64,2.0,.38],WHITE),drum(.05,.085,'#10151b',[.75,2.02,.36],[0,0,P/2]),fine(()=>[[.24,.5].map(z=>drum(.04,.028,BLACK,[.75,1.95,z],[0,0,P/2])),box([.04,.05,.05],[.75,2.07,.52],BLACK),[0,1,2].map(i=>rod([.62,1.5,.38],[.8,1.52,.38+(i-1)*.14],.01,STEEL))])]
  const arm=[rod([.84,.84,-.28],[1.25,.98,-.3],.05,WHITE),ball(.075,[1.25,.98,-.3],GREY,14),rod([1.25,.98,-.3],[1.72,.72,-.12],.045,WHITE),ball(.07,[1.72,.72,-.12],GREY,14),drum(.16,.14,STEEL,[1.8,.6,-.1],[.5,0,0]),fine(()=>[[0,1,2,3,4].map(i=>{const a=i*TAU/5;return box([.12,.14,.1],[1.8+Math.cos(a)*.16,.58+Math.sin(a)*.1,-.1+Math.sin(a)*.14],i%2?GREY:'#d8dad8')}),rod([1.8,.5,-.08],[1.86,.3,-.05],.014,STEEL)])]
  return staged([solid('legs',legs),solid('body',body),solid('mast',mast),solid('arm',arm)],{footed:true,earth:['#a85f38','#87451f'],look:[38,15,1]})
}
export function ingenuity(){
  // Four blades on two hubs that turn against each other
  const blade=(y,a,s)=>move(each([0,P],q=>{
    const rows=[[.03,.022],[.12,.05],[.25,.062],[.42,.05],[.56,.034],[.6,.014]],pos=[],index=[]
    rows.forEach(([x,w],i)=>{const t=s*(.3-.35*x);for(const k of [-1,1])pos.push(x,k*w*Math.sin(t)*.9,k*w*Math.cos(t));if(i)index.push(i*2-2,i*2-1,i*2+1,i*2-2,i*2+1,i*2)})
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
    return [put(tint(g,'#23262a'),[0,0,0],[0,q,0]),fine(()=>[move([rod([.03,0,0],[.14,0,0],.011,STEEL)],[0,0,0],[0,q,0])])]
  }),[0,y,0],[0,a,0])
  return staged([solid('ingenuity',foilBox([.14,.17,.15],[0,.19,0],FOIL,undefined,.35,.02),box([.146,.01,.156],[0,.28,0],GREY),
      rod([0,.27,0],[0,.5,0],.0105,STEEL),tube(.315,.34,.03,.03,GREY),tube(.4,.425,.03,.03,GREY),ring(4,a=>[rod([Math.cos(a)*.05,.28,Math.sin(a)*.05],[Math.cos(a)*.2,.2,Math.sin(a)*.2],.006,'#3b3f43'),rod([Math.cos(a)*.2,.2,Math.sin(a)*.2],[Math.cos(a)*.31,.008,Math.sin(a)*.31],.0055,'#c7a24e'),ball(.012,[Math.cos(a)*.31,.01,Math.sin(a)*.31],DARK,10)],P/4),
      wing(.165,.425,[0,.505,0],[P/2,0,0],5,12),fine(()=>[rod([.02,.5,.1],[.02,.57,.1],.002,STEEL),drum(.012,.016,'#0d1218',[.075,.16,0],[0,0,P/2])])),
    solid('blades',blade(.33,.5,1),blade(.413,-.55,-1))],{footed:true,earth:['#a85f38','#87451f'],look:[30,16,1]})
}
/** Philae as planned, on its three legs. */
export function philae(){
  const r=.52
  return staged([solid('philae',foilDrum(.5,1.08,r,r,6,'#3a3d42',[0,0],0,.05),ring(6,a=>move([wing(.46,.5,[0,0,.012],undefined,9,10)],[Math.cos(a)*r*.875,.79,Math.sin(a)*r*.875],[0,P/2-a,0]),P/6),
      wing(.62,.62,[0,1.095,0],[P/2,0,0],12,12),box([.55,.04,.3],[-.5,.5,0],GREY),foilBox([.3,.26,.5],[-.5,.64,0],GOLD,undefined,.35),fine(()=>[clutter(.55,.75,.5,6,9),[0,1,2].map(i=>drum(.1,.022,BLACK,[-.68,.56+i*.07,.1],[0,0,P/2]))]),
      tube(.22,.5,.055,.055,STEEL),ball(.09,[0,.34,0],GREY,16),each([0,1,2],i=>{const a=i*TAU/3+.3,x=Math.cos(a),z=Math.sin(a);return [rod([0,.34,0],[x*.78,.42,z*.78],.022,STEEL),rod([0,.24,0],[x*.78,.42,z*.78],.014,GREY),rod([x*.78,.42,z*.78],[x*1.25,.07,z*1.25],.02,STEEL),each([-1,1],s=>[drum(.03,.07,GREY,[x*1.25-z*s*.1,.035,z*1.25+x*s*.1]),rod([x*1.25,.08,z*1.25],[x*1.25-z*s*.1,.04,z*1.25+x*s*.1],.012,STEEL),rod([x*1.25-z*s*.1,.04,z*1.25+x*s*.1],[x*1.25-z*s*.1,-.02,z*1.25+x*s*.1],.012,STEEL,.002)])]}),
      fine(()=>[rod([-.3,1.1,.2],[-.3,1.45,.25],.006,STEEL),rod([-.3,1.1,-.2],[-.3,1.45,-.25],.006,STEEL),rod([0,.2,.0],[0,.1,0],.02,STEEL)]))],{footed:true,earth:['#3a3835','#2a2826'],look:[150,14,1]})
}
/** Hubble with the door of its tube open, one wing on each side. */
export function hubble(){
  const silver='#c4cacf'
  return staged([solid('tube',lay([tube(0,3.6,2.1,2.1,silver),tube(3.6,4,2.1,1.55,silver),ribbed(4,13.1,1.53,1.53,silver,40,.012),tube(13.1,13.2,1.55,1.55,GREY),tube(13.11,13.215,1.4,1.4,BLACK),
      [.1,1.2,2.4,3.5].map(y=>seam(y,2.1,GREY,.05)),[4.2,6.5,8.6,10.8,12.9].map(y=>seam(y,1.55,DARK,.06)),fine(()=>[ring(12,a=>box([.05,.95,.9],[Math.cos(a)*2.08,2.95,Math.sin(a)*2.08],'#d9dee1',[0,-a,0])),ring(8,a=>box([.04,1.1,1.2],[Math.cos(a)*2.09,1.7,Math.sin(a)*2.09],'#b3babf',[0,-a,0]),.2),
        [-1,1].map(s=>rod([0,4.1,s*1.66],[0,13,s*1.66],.04,'#d9b64a'))]),tube(-.1,0,1.6,2.05,DARK),
      // The door stands up from the rim
      move([drum(.08,1.55,silver,[0,0,0],undefined,undefined,40),drum(.02,1.45,BLACK,[0,-.05,0],undefined,undefined,40)],[-2.1,14.35,0],[0,0,P/2+.18])],[-6.5,0,0],'x')),
    solid('wings',each([-1,1],s=>[rod([.6,0,s*1.5],[.6,0,s*5.3],.11,STEEL),wing(2.6,7.1,[.6,0,s*5.6],[P/2,0,0],8,22),box([2.7,.12,.14],[.6,0,s*2],GREY),box([2.7,.12,.14],[.6,0,s*9.1],GREY)])),
    solid('dishes',each([-1,1],s=>[rod([-.6,s*1.5,0],[-.6,s*4.3,0],.05,STEEL),dish(.66,[-.6,s*4.4,0],[0,0,s>0?-.9:-2.2])]))],{look:[-38,18,1.06],tilt:[0,0,.12]})
}
/** Webb: eighteen golden mirrors above five sheets that keep the Sun away. */
export function webb(){
  const hex=(x,z)=>[drum(.07,.76,GOLD,[0,0,0],[P/2,0,0],undefined,6).translate(x,z,0),drum(.06,.79,'#3a3d42',[0,0,0],[P/2,0,0],undefined,6).translate(x,z,-.05)]
  const mirrors=[],step=1.33
  for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){const d=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(d===0||d>2)continue;mirrors.push(...hex(step*(r+q/2),step*q*.866))}
  // The sheets: a kite with cut points, a little smaller and closer towards the middle
  const sheets=Array.from({length:5},(_,i)=>{
    const k=1-i*.035,edge=[[-10.6,0],[-7,3.9],[0,7.1],[7,3.9],[10.6,0],[7,-3.9],[0,-7.1],[-7,-3.9]].map(([x,z])=>[x*k,z*k]),pos=[0,i*.2-.12,0],index=[]
    edge.forEach(([x,z],j)=>{pos.push(x,i*.42-.35+(j%2?0:.1),z);index.push(0,(j+1)%8+1,j+1)})
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index)
    const flat=g.toNonIndexed();flat.computeVertexNormals();return tint(flat,['#b9a3b4','#c9c3cc','#cfcbd2','#d4d1d6','#dcd9dd'][i])
  })
  const up=3.9,tele=[...move(mirrors,[0,up+1.5,0]),box([3.4,3.6,.35],[0,up+1.5,-.35],'#26292c'),foilBox([2.2,2.3,1.6],[0,up+.9,-1.3],'#8f9498',undefined,.25,.2),[-1,1].map(s=>rod([s*1,1.6,-.4],[s*1.2,up-.4,-.4],.12,DARK)),
    // Tripod with the second mirror
    [[0,up+4.6],[-2.6,up-.3],[2.6,up-.3]].map(([x,y])=>rod([x,y,.1],[0,up+1.5,7.1],.06,'#26292c')),drum(.1,.37,GOLD,[0,up+1.5,7.0],[P/2,0,0],undefined,30),drum(.5,.33,'#26292c',[0,up+1.5,.3],[P/2,0,0],.2,20)]
  return staged([solid('sunshield',sheets),solid('telescope',tele),solid('bus',foilBox([3,1.1,2.6],[0,-1.2,0],'#8f9498',undefined,.25,.2),move(wing(5.9,2.1,[0,0,0],[P/2,0,0],14,5),[0,-1.3,-4.6],[.25,0,0]),dish(.3,[0,-2,.8],[P,0,0]),rod([0,-1,-1.2],[0,-1.25,-3.6],.07,STEEL))],{look:[32,14,1.08]})
}
/** Starship on its booster, 124 m tall. */
export function starship(){
  const steel='#c3c8cb',r=4.5,y0=3.2,mid=72
  const raptor=(n,out,size)=>ring(n,a=>bell(size,y0,size*2.4,[Math.cos(a)*out,Math.sin(a)*out],'#4a4d50'))
  const booster=[tube(y0,y0+1,4.6,4.5,GREY),tube(y0+1,mid-3.5,r,r,steel,undefined,64),raptor(20,3.85,.6),raptor(10,2.3,.6),raptor(3,.8,.6),Array.from({length:17},(_,i)=>seam(7+i*3.7,r,'#a3a9ad',.12)),
    ring(4,a=>fine(()=>[box([.9,26,1.3],[Math.cos(a)*4.6,22,Math.sin(a)*4.6],'#b4babd',[0,-a,0])]),P/4),lattice(mid-3.5,mid,r,r,20,.16,GREY),tube(mid-3.3,mid-.3,3.6,3.6,DARK),
    // Three grid fins
    [0,2.1,-2.1].map(a=>move([box([5.2,.25,4.4],[7,0,0],GREY),fine(()=>Array.from({length:6},(_,i)=>box([5.2,1.1,.08],[7,0,-2.1+i*.84],DARK))),fine(()=>Array.from({length:7},(_,i)=>box([.08,1.1,4.4],[4.5+i*.83,0,0],DARK)))],[0,mid-6.5,0],[0,-a,0]))]
  const nose=[[0,4.5],[3,4.45],[6.5,4.1],[10,3.4],[13,2.45],[15,1.5],[16.2,.7],[16.6,0]],hull=mid+35.4
  const ship=[tube(mid,hull,r,r,steel,undefined,64),turned(nose.map(([y,q])=>[hull+y,q]),steel,undefined,undefined,64),Array.from({length:9},(_,i)=>seam(mid+2+i*3.7,r,'#a3a9ad',.12)),
    // Black tiles on the side that meets the air
    field(mid,hull,r*1.002,P/2,P*.98,'#1c1e20'),nose.slice(0,-1).map(([y,q],i)=>field(hull+y,hull+nose[i+1][0],q*1.003,P/2,P*.98,'#1c1e20',nose[i+1][1]*1.003)),
    each([-1,1],s=>[flap([[4.4,mid+1],[8.6,mid+1.5],[8.6,mid+9.5],[4.4,mid+15]],s),flap([[3.9,hull+4.6],[6.8,hull+5.6],[6.2,hull+9.6],[2.6,hull+12.4]],s)])]
  function flap(rows,s){
    const g=new T.ExtrudeGeometry(new T.Shape(rows.map(([x,y])=>new T.Vector2(x,y))),{depth:.45,bevelEnabled:false}),out=tint(g,'#26282a');out.translate(0,0,-.22)
    if(s<0)out.rotateY(P)
    return out
  }
  return staged([solid('booster',booster),solid('ship',ship)],{footed:true,earth:['#8d8a84','#77746e'],look:[72,5,1]})
}
