import {Matrix4,Vector3} from 'three'
import {BLACK,BLUE,BRICK,COPPER,CREAM,DARK,FOIL,GOLD,GREEN,GREY,ORANGE,RED,SOOT,STEEL,TAU,WHITE,ball,bell,bells,box,drum,duct,field,fine,flag,hoop,hose,lattice,letters,move,put,ribbed,ring,rod,seam,solid,tube,turned} from './shapes.js'

// The rockets in metres, the foot at height 0, the nose upwards, the tower at -x. Every stage is a mesh of its own, so that it can fall away.
// Measures follow the published ones; the lines of paint, tunnels and pipes follow photographs in simple forms.
const P=Math.PI,at=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
/** Fins with a swept edge: rows of [out, bottom, top]. */
const fins=(n,rows,thick,colour,start=0)=>ring(n,a=>rows.slice(1).map(([r1,b1,t1],i)=>{
  const [r0,b0,t0]=rows[i],m=box([1,1,1],[0,0,0],colour),p=m.attributes.position
  for(let j=0;j<p.count;j++){const out=p.getX(j)>0,up=p.getY(j)>0;p.setXYZ(j,out?r1:r0,out?up?t1:b1:up?t0:b0,Math.sign(p.getZ(j))*thick/2*(up?.5:1))}
  m.computeVertexNormals();return put(m,[],[0,-a,0])
}),start)
/** Rescue rocket on its tower: from the height y, w half the breadth of the tower, l its length, h that of the motor of radius r. */
const escape=(y,w,l,h,r,colour=WHITE,steel=RED)=>[
  ring(4,a=>rod(at(w,a,y),at(w*.62,a,y+l),w*.08,steel),P/4),fine(()=>[0,1,2,3].map(i=>{const k=i/4,a=y+l*k,b=y+l*(k+.25),s=q=>w*(1-.38*q);return lattice(a,b,s(k),s(k+.25),4,w*.04,steel,P/4)})),
  turned([[y+l*.92,w*.62],[y+l,r],[y+l+h*.72,r],[y+l+h*.8,r*.72],[y+l+h*.95,r*.6],[y+l+h,.02]],colour,undefined,undefined,24),fine(()=>ring(3,a=>move(bell(r*.42,0,r*1.3),at(r*1.02,a,y+l+h*.06),[Math.sin(a)*.5,0,-Math.cos(a)*.5]))),seam(y+l+h*.3,r,BLACK,h*.02),seam(y+l+h*.72,r,BLACK,h*.02)]
const mercury=(y,top)=>{const s=.95;return [
  tube(y,y+s*.1,s*.98,s,BRICK),ribbed(y+s*.1,y+s*1.9,s*.98,s*.42,BLACK,40,.018),ribbed(y+s*1.9,y+s*2.5,s*.42,s*.4,BLACK,24,.02),tube(y+s*2.5,y+s*2.7,s*.4,s*.3,GREY),
  fine(()=>[field(y+s*.75,y+s*1.05,s*.79,1.1,.26,'#26343c',s*.7),letters('UNITED',y+s*.62,s*.9,2.6,s*.16,WHITE),]),escape(y+s*2.7,s*.42,(top-y-s*2.7)*.6,(top-y-s*2.7)*.4,s*.2,ORANGE,RED)]}
const fairing=(y,h,r,base,colour=WHITE)=>[turned([[y-r*.7,base],[y,r],[y+h*.58,r],[y+h*.7,r*.93],[y+h*.82,r*.74],[y+h*.92,r*.46],[y+h*.98,r*.18],[y+h,.02]],colour),seam(y,r),seam(y+h*.58,r),fine(()=>[0,P].map(a=>[0,1].map(i=>rod(at(r*1.002,a,y+h*.58*i/2),at(r*1.002,a,y+h*.58*(i+1)/2),r*.012,DARK)))),fine(()=>ring(3,a=>field(y+h*.16,y+h*.24,r,a,.3,GREY),.5))]
/** Boosters of round sheets beside the first stage. more(position, angle) adds to one. */
const side=(n,out,h,r,colour,{nose=r*2.4,start=0,parts=2,mouth=r*.62,more=()=>[]}={})=>ring(n,a=>{
  const p=[Math.cos(a)*out,Math.sin(a)*out],ox=(out-r)*.55
  return [tube(0,h,r,r,colour,p),turned([[h,r],[h+nose*.45,r*.72],[h+nose*.8,r*.34],[h+nose,.02]],colour,[p[0],0,p[1]]),tube(-.25,.9,r*1.05,r*1.03,GREY,p),ring(parts,b=>bell(mouth,-.2,mouth*1.7,[p[0]+(parts>1?Math.cos(b)*r*.5:0),p[1]+(parts>1?Math.sin(b)*r*.5:0)]),a+P/2),
    fine(()=>[...[.3,.55,.8,1].map(k=>tube(h*k-.04,h*k+.04,r*1.004,r*1.004,DARK,p)),...[.12,.93].map(k=>[-.28,.28].map(q=>rod(at(ox,a+q,h*k),[p[0]-Math.cos(a)*r*.8,h*k+.5,p[1]-Math.sin(a)*r*.8],r*.07,STEEL))),duct(1.4,h*.96,r,a+.7,r*.07,colour,p),more(p,a)])]
},start)

// The family of Korolev's R-7: four cones around a core with a waist, 20 chambers and 12 small ones to steer
const korolev=(body=GREEN,tail=GREY,tip=body)=>solid('boosters',ring(4,a=>{
  const x=Math.cos(a),z=Math.sin(a),lean=g=>[g].flat(Infinity).map(q=>q.applyMatrix4(new Matrix4().makeRotationAxis(new Vector3(z,0,-x),-.07)).translate(x*2.75,0,z*2.75))
  return [lean([ribbed(0,3.5,1.34,1.3,tail,36,.016),tube(3.5,9.6,1.3,.98,body),ribbed(9.6,10.7,.98,.92,tail,30,.016),tube(10.7,16,.92,.6,tip),turned([[16,.6],[17.6,.38],[19.1,.14],[19.5,.03]],tip),
    ring(4,b=>bell(.42,.1,1.05,[Math.cos(b)*.62,Math.sin(b)*.62],COPPER),P/4),[[1.15,.5],[1.15,-.5]].map(([u,v])=>bell(.16,.15,.55,[x*u-z*v,z*u+x*v])),
    [seam(3.5,1.3),seam(6.4,1.14),seam(13.2,.77),seam(16,.6)],fine(()=>[duct(3.8,15.6,.96,a+1.2,.05,GREY),field(4.2,5,1.27,a+.3,.5,GREY,1.22),
      // Small fin and the ball at the tip that rests in the socket of the core
      put(box([.8,1.3,.06],[1.6,.9,0],tail),[],[0,-a,0]),ball(.12,[0,19.55,0],STEEL,10)])])]
},P/4))
const coreOf=(top,body=GREEN,tail=GREY,lid=1.3)=>solid('first',ring(4,b=>bell(.42,0,1.05,[Math.cos(b)*.48,Math.sin(b)*.48],COPPER),P/4),ring(4,b=>bell(.15,.1,.5,[Math.cos(b)*.95,Math.sin(b)*.95])),
  ribbed(0,3,1,1,tail,30,.016),tube(3,14,1,1.03,body),ribbed(14,15.2,1.03,1.14,tail,34,.016),tube(15.2,20,1.14,1.47,body),turned([[20,1.47],[20.6,1.48],[21.4,1.46],[top-1.4,lid+.03]],body),ribbed(top-1.4,top,lid+.03,lid,tail,34,.016),[seam(8.5,1.02),seam(20.2,1.475),seam(top-1.4,lid+.03)],fine(()=>[duct(3.4,19.4,1.06,.2,.06,GREY),duct(15.4,top-.4,1.44,2.2,.06,GREY),ring(4,a=>drum(.5,.14,STEEL,at(1.42,a,19.2),[0,0,P/2]),P/4)]))
/** The open frame between two stages, through which the flame of the upper one goes. */
const gap=(a,b,r,top=r)=>[lattice(a,b,r,top,8,.045,STEEL),hoop(r,.05,[0,a+.03,0],STEEL)]

export const rocketForms={
  saturnv:[110,()=>{
    const quarter=(a,b,r,colour,shift=0,top=r)=>ring(4,q=>field(a,b,r,q,P/4,colour,top),shift)
    return [
      solid('first',bells(5,3.5,0,1.72,{h:3,colour:'#5a5048'}),ribbed(0,6,5.05,5.05,WHITE,96,.012),
        ring(4,a=>[turned([[-.4,1.86],[1.5,1.62],[7,.25]],WHITE,at(4.1,a,0),undefined,28),fine(()=>[seam(1.5,0)])],P/4),fins(4,[[4.9,.2,4.6],[7.9,-.2,1.9]],.32,WHITE,P/4),
        tube(6,19,5.03,5.03,WHITE,undefined,64),ribbed(19,25,5.05,5.05,WHITE,96,.012),tube(25,37,5.03,5.03,WHITE,undefined,64),ribbed(37,42,5.05,5.05,BLACK,96,.012),
        quarter(.2,6.05,5.11,BLACK),quarter(6.05,14,5.05,BLACK),quarter(19,25,5.12,BLACK,P/4),[6,10.4,14.8,19,25,29,33,37].map(y=>seam(y,5.03,'#9a9c98',.07)),
        fine(()=>[[1.25,1.25+P].map(a=>duct(6.4,36.4,5.04,a,.2,WHITE)),[P/8,P/8+P].map(a=>[letters('USA',35.8,5.03,a,2.2,RED),flag('usa',36.6-9.9,5.03,a+.2,1.25)]),ring(8,a=>rod(at(5.2,a,40.6),at(5.2,a,41.9),.14,GREY),.2)])),
      solid('second',bells(5,2.65,42.9,1.02,{h:1.9}),ribbed(42,46.4,5.06,5.06,WHITE,96,.012),field(42,43.6,5.12,0,TAU,BLACK),tube(46.4,59,5.03,5.03,WHITE,undefined,64),ribbed(59,61,5.05,5.05,WHITE,96,.012),ribbed(61,67,5.05,3.35,WHITE,84,.012),[46.4,50,54.5,59,61].map(y=>seam(y,5.04,'#9a9c98',.07)),seam(66.9,3.4),
        fine(()=>[[1.1,1.1+P].map(a=>duct(46.8,60.4,5.04,a,.24,WHITE)),ring(5,a=>duct(46.6,49.6,5.06,a,.3,WHITE),.9),[P/8,P/8+P].map(a=>letters('UNITEDSTATES',58.7,5.03,a,.74,RED)),ring(4,a=>drum(1.6,.16,GREY,at(4.35,a,63.8),[0,0,0]),.4)])),
      solid('third',bell(1.02,67.9,1.9),ribbed(67,70.4,3.32,3.32,BLACK,72,.014),tube(70.4,82,3.3,3.3,WHITE,undefined,56),ribbed(82,84.9,3.31,3.31,WHITE,72,.014),tube(84.9,85.9,3.33,3.33,BLACK,undefined,56),tube(85.9,94.5,3.3,1.98,WHITE,undefined,56),[73,76.5,79.5,82].map(y=>seam(y,3.3,'#9a9c98',.06)),seam(90.2,2.64,'#8a8c88',.06),
        fine(()=>[[.6,.6+P].map(a=>[duct(70.8,83.8,3.31,a,.18,WHITE),box([.5,2.1,1],at(3.55,a+1,69),WHITE,[0,-a-1,0]),ring(3,b=>move(bell(.14,0,.4),at(3.85,a+1+(b-2)*.05,68.2+b*.25),[Math.sin(a+1)*1.5,0,-Math.cos(a+1)*1.5]))]),ring(4,a=>rod(at(3.31,a,86),at(1.99,a,94.4),.03,GREY),P/4)])),
      solid('top',tube(94.5,98.7,1.96,1.96,STEEL),field(95.2,98.2,1.965,.2,.55,WHITE),field(95.2,98.2,1.965,.2+P,.55,WHITE),ring(4,a=>[box([.16,.7,.62],at(2.03,a,97.3),WHITE,[0,-a,0]),fine(()=>[[0,.24],[0,-.24]].map(([,q])=>[move(bell(.09,0,.26),at(2.16,a+q*.4,97.3),[0,0,-Math.sign(q)*1.35])]))],P/4),seam(94.7,1.97),seam(98.5,1.97),
        turned([[98.7,1.96],[98.95,1.94],[101.5,.62],[101.9,.42]],WHITE),fine(()=>[field(99.6,100.1,1.6,.4,.3,'#26343c',1.36),field(99.6,100.1,1.6,-.6,.3,'#26343c',1.36),letters('USA',97.9,1.96,.2,.55,RED)]),escape(101.8,.62,3,4.9,.34))]}],
  sls:[98,()=>[
    solid('boosters',[-1,1].map(s=>{const p=[s*6.2,0],w=s>0?0:P;return [tube(3,46,1.86,1.86,WHITE,p),turned([[46,1.86],[48,1.36],[49.6,.6],[50.2,.08]],WHITE,[p[0],0,0]),tube(-.4,3,2.3,1.86,WHITE,p),bell(1.5,-.2,2.2,p,'#6a625a'),[14,28].map(y=>tube(y,y+1,1.885,1.885,BLACK,p)),
      fine(()=>[[9,20,34,41,45].map(y=>[tube(y-.12,y+.12,1.9,1.9,GREY,p)]),duct(4,45,1.87,P/2,.14,WHITE,p),duct(4,45,1.87,-P/2,.14,WHITE,p),[.7,-.7].map(q=>letters('NASA',41,1.87,w+q,2.1,RED,{along:true,at:p})),[2.2,43].map(y=>[-1,1].map(q=>rod([s*4.1,y+.6,q*.9],[s*4.6,y,q*.9],.16,GREY))),ring(4,a=>drum(1,.12,GREY,[p[0]+Math.cos(a)*2.2,1.1,Math.sin(a)*2.2]),P/4)])]})),
    solid('first',bells(4,2.3,0,1.2,{h:2.4,colour:'#54504b'}),tube(0,4.6,4.2,4.2,ORANGE,undefined,64),tube(4.6,39.5,4.2,4.2,'#bd6a30',undefined,64),ribbed(39.5,45,4.2,4.2,ORANGE,90,.014),tube(45,57,4.2,4.2,'#bd6a30',undefined,64),ribbed(57,61,4.21,4.21,ORANGE,90,.012),[4.6,12,19.5,27,34,39.5,45,51,57].map(y=>seam(y,4.2,'#8a4a20',.07)),
      fine(()=>[[P/2-.35,-P/2+.35].map(a=>[duct(5,46,4.32,a,.28,'#b0602a'),...Array.from({length:9},(_,i)=>box([.3,.3,.7],at(4.3,a,7+i*4.4),GREY,[0,-a,0]))]),duct(3,60,4.24,P/2+.7,.16,ORANGE),flag('usa',54.6,4.2,P/2-.12,1.7)])),
    solid('third',bell(1,68.6,2),ribbed(61,68,4.21,2.7,WHITE,80,.012),tube(68,71.2,2.55,2.55,GREY),tube(71.2,77.4,2.55,2.55,ORANGE),ribbed(77.4,79,2.6,2.6,WHITE,60,.014),seam(71.2,2.56),seam(74.3,2.56,'#8a4a20'),fine(()=>duct(68.4,77,2.6,1.9,.12,WHITE))),
    solid('top',tube(79,83.2,2.6,2.6,WHITE),fine(()=>ring(3,a=>rod(at(2.61,a,79.1),at(2.61,a,83.1),.04,DARK),.4)),seam(83.2,2.6),letters('USA',82.6,2.6,P/2,.9,BLUE),
      turned([[83.2,2.55],[83.8,2.52],[85.4,1.72],[86.7,.95],[87.6,.62]],WHITE),turned([[87.5,.62],[88.2,.5],[92.6,.48],[93.6,.62],[95.6,.62],[96.3,.46],[97.6,.18],[98,.02]],WHITE,undefined,undefined,28),fine(()=>[ring(4,a=>move(bell(.2,0,.6),at(.6,a,92.5),[Math.sin(a)*.45,0,-Math.cos(a)*.45]),P/4),field(94,95,.63,0,TAU,GREY)]))]],
  r7:[30,()=>[korolev(),coreOf(25),solid('top',turned([[25,1.28],[25.7,1.22],[28.8,.42],[29.6,.2],[30,.04]],STEEL),seam(25.7,1.22),fine(()=>ring(4,a=>rod(at(.95,a,26.8),at(1.5,a,25.6),.018,DARK),.4)))]],
  vostok:[38,()=>[korolev(),coreOf(28),solid('third',gap(28,28.9,1.28),bell(.5,28.9,.85,[0,0],COPPER),tube(28.9,31.5,1.3,1.3,GREY),seam(30.2,1.3),fine(()=>ring(4,a=>bell(.1,29.1,.4,[Math.cos(a)*1.25,Math.sin(a)*1.25])))),
    solid('top',tube(31.5,35.6,1.32,1.32,WHITE),turned([[35.6,1.32],[36.6,1.06],[37.6,.55],[38.2,.14],[38.4,.02]],WHITE),seam(31.6,1.33),seam(35.6,1.33),
      // The round opening through which the seat of the cosmonaut would have left
      fine(()=>[drum(.12,.62,'#4a5148',[Math.cos(P/2)*1.28,34,1.28],[P/2,0,0]),hoop(.62,.05,[0,34,1.33],STEEL,[0,0,0]),field(32,32.6,1.33,P/2,1.2,RED)]))]],
  molniya:[43,()=>[korolev(),coreOf(28),solid('third',gap(28,29.2,1.3),ring(4,b=>bell(.3,29.2,.8,[Math.cos(b)*.45,Math.sin(b)*.45],COPPER),P/4),ribbed(29.2,30.4,1.33,1.33,GREY,34,.016),tube(30.4,34.8,1.33,1.33,GREEN),ribbed(34.8,36,1.33,1.33,GREY,34,.016),seam(32.6,1.33),fine(()=>duct(30.6,34.6,1.34,1,.06,GREY))),
    solid('top',tube(36,40.6,1.33,1.33,WHITE),turned([[40.6,1.33],[41.7,1.05],[42.8,.5],[43.4,.03]],WHITE),seam(36.8,1.335),seam(40.6,1.335),fine(()=>[0,P].map(a=>rod(at(1.335,a,36.1),at(1.335,a,40.6),.02,DARK))))]],
  soyuz2:[46,()=>[korolev(GREY,ORANGE,GREY),coreOf(28,GREY,ORANGE),solid('third',gap(28,29.1,1.3),ring(4,b=>bell(.3,29.1,.8,[Math.cos(b)*.45,Math.sin(b)*.45],COPPER),P/4),ribbed(29.1,30.2,1.33,1.33,ORANGE,34,.016),tube(30.2,34.6,1.33,1.33,WHITE),ribbed(34.6,36,1.33,1.33,ORANGE,34,.016),seam(32.4,1.33),flag('russia',34,1.33,P/2+.35,.62)),solid('top',fairing(37.5,8.5,2.05,1.33),flag('russia',42,2.05,P/2+.25,.7))]],
  redstone:[25,()=>[solid('first',bell(.42,.1,.9),ribbed(0,2.4,.9,.89,WHITE,40,.012),tube(2.4,13.6,.89,.89,WHITE),tube(5,8.5,.895,.895,BLACK),field(8.5,10.6,.892,0,P/2,BLACK),field(8.5,10.6,.892,P,P/2,BLACK),tube(13.6,17.6,.89,.89,WHITE),tube(17.6,18.4,.9,.9,BLACK),fins(4,[[.86,.1,2.6],[1.85,-.1,1.05]],.12,BLACK,P/4),
      [2.4,13.6,17.6].map(y=>seam(y,.892)),fine(()=>[duct(2.6,17.4,.9,.8,.05,WHITE),duct(2.6,17.4,.9,.8+P,.05,WHITE),[P/2+.1,-P/2+.1].map(a=>letters('UNITEDSTATES',17.2,.89,a,.21,BLACK)),ring(4,a=>box([.3,.22,.03],at(1.9,a,-.12),STEEL,[0,-a,0]),P/4)])),solid('top',mercury(18.4,25))]],
  atlas:[29,()=>[atlasFirst(20.5,.95),solid('top',mercury(20.5,28.6))]],
  atlasagena:[36,()=>[atlasFirst(20.5,.8),solid('third',bell(.42,20.9,.7),tube(20.5,28,.78,.78,WHITE),[22,24.6,27.4].map(y=>seam(y,.785)),fine(()=>[duct(21,27.6,.79,1,.05,WHITE),letters('USA',27.2,.78,P/2,.4,BLACK)])),solid('top',turned([[28,.8],[31.6,.8],[33.2,.62],[34.6,.34],[35.7,.1],[36,.02]],CREAM),seam(28.1,.805),seam(31.6,.805),fine(()=>[0,P].map(a=>rod(at(.805,a,28.1),at(.805,a,31.6),.012,DARK))))]],
  atlascentaur:[36,()=>[atlasFirst(19,1.52),solid('third',[-1,1].map(s=>bell(.42,19.6,.9,[0,s*.6])),ribbed(19,21,1.53,1.53,WHITE,50,.014),tube(21,28,1.52,1.52,WHITE),[21,23.4,25.7].map(y=>seam(y,1.525)),fine(()=>[ring(4,a=>rod(at(1.53,a,21.1),at(1.53,a,27.9),.03,GREY),P/4),letters('UNITEDSTATES',27.6,1.52,P/2,.36,BLACK)])),
    solid('top',turned([[28,1.54],[32,1.54],[33.4,1.18],[34.8,.62],[35.7,.2],[36,.03]],WHITE),seam(28.1,1.545),seam(32,1.545),fine(()=>[0,P].map(a=>rod(at(1.545,a,28.1),at(1.545,a,32),.02,DARK))))]],
  juno:[21,()=>[solid('first',bell(.42,.1,.9),ribbed(0,2.2,.9,.89,WHITE,40,.012),tube(2.2,14,.89,.89,WHITE),tube(6,9,.895,.895,BLACK),field(9,11.4,.892,0,P/2,BLACK),field(9,11.4,.892,P,P/2,BLACK),field(2.4,6,.892,P/2,P/2,BLACK),field(2.4,6,.892,-P/2,P/2,BLACK),fins(4,[[.86,.1,2.2],[1.7,-.1,.95]],.12,BLACK,P/4),turned([[14,.89],[16.2,.52],[16.5,.5]],WHITE),[2.2,14].map(y=>seam(y,.892)),fine(()=>[duct(2.4,13.8,.9,.8,.05,WHITE),letters('UE',13.6,.89,P/2,.5,BLACK)])),
    // The drum with eleven small rockets turned before they were lit.
    solid('third',tube(16.5,16.7,.46,.46,STEEL),tube(16.7,17.8,.42,.42,GREEN),fine(()=>[ring(11,a=>drum(1.05,.075,CREAM,at(.36,a,17.25))),hoop(.43,.02,[0,16.95,0],STEEL),hoop(.43,.02,[0,17.6,0],STEEL)]),tube(17.8,18,.42,.16,STEEL)),
    solid('top',tube(18,20,.085,.085,WHITE,undefined,20),fine(()=>[18.5,19.1,19.6].map(y=>tube(y,y+.18,.087,.087,GREEN,undefined,20))),turned([[20,.085],[20.7,.05],[21.2,.005]],GREY,undefined,undefined,20))]],
  vanguard:[23,()=>[solid('first',bell(.3,.05,.75),ribbed(0,1.3,.57,.57,WHITE,30,.012),tube(1.3,13.4,.57,.57,WHITE),[1.3,4.6,8.2,11.8].map(y=>seam(y,.572)),fine(()=>[duct(1.6,13,.575,.8,.035,WHITE)])),
    solid('third',bell(.2,13.5,.4),turned([[13.4,.57],[14.2,.57],[16,.41]],GREY),tube(16,20,.41,.41,WHITE),[14.2,16,18.4].map(y=>seam(y,.42)),fine(()=>duct(16.2,19.8,.415,2,.03,WHITE))),solid('top',turned([[20,.41],[20.5,.4],[22,.19],[22.8,.06],[23,.01]],'#6d7a6a'),seam(20.5,.4))]],
  proton:[57,()=>[solid('first',ring(6,a=>bell(.72,-.05,1.5,[Math.cos(a)*2.55,Math.sin(a)*2.55],COPPER),P/4),ribbed(0,2.4,2.05,2.05,WHITE,54,.014),tube(2.4,19,2.05,2.05,WHITE),ring(6,a=>{const p=[Math.cos(a)*2.85,Math.sin(a)*2.85];return [tube(0,18,.8,.8,WHITE,p,24),turned([[18,.8],[19,.62],[20,.1]],WHITE,[p[0],0,p[1]],undefined,24),fine(()=>[5,9.5,14,18].map(y=>tube(y-.04,y+.04,.806,.806,DARK,p,24))),fine(()=>rod([p[0]*1.29,2.6,p[1]*1.29],[p[0]*1.29,17.4,p[1]*1.29],.05,GREY))]},P/4)),
    solid('second',bells(4,.95,20.6,.45,{h:.9}),lattice(19,21,2,2,12,.06,STEEL),ribbed(21,23,2.05,2.05,WHITE,54,.014),tube(23,35.4,2.05,2.05,WHITE),ribbed(35.4,37,2.05,2.05,GREY,54,.014),[27,31,35.4].map(y=>seam(y,2.055)),fine(()=>[duct(23.4,35,2.06,.4,.1,WHITE),duct(23.4,35,2.06,.4+P,.1,WHITE),letters('CCCP',34.4,2.05,P/2,1.1,RED)])),
    solid('third',bell(.45,37.6,.7),lattice(37,37.8,2,2,12,.05,STEEL),tube(37.8,44,2.05,2.05,WHITE),[40,42.4].map(y=>seam(y,2.055)),fine(()=>ring(4,a=>bell(.12,38,.4,[Math.cos(a)*2,Math.sin(a)*2])))),
    solid('top',turned([[44,2.05],[44.4,2.16],[51.4,2.16],[53.4,1.72],[55.4,.94],[56.6,.34],[57,.03]],GREY),[44.4,47.8,51.4].map(y=>seam(y,2.165)),fine(()=>[0,P].map(a=>rod(at(2.165,a,44.4),at(2.165,a,51.4),.025,DARK))))]],
  cz3b:[55,()=>[solid('boosters',side(4,2.85,15,1.12,WHITE,{nose:3.4,start:P/4,parts:1,mouth:.62,more:(p,a)=>[put(box([1,1.7,.06],[4.35,.9,0],WHITE),[],[0,-a,0])]})),solid('first',bells(4,.9,0,.6),ribbed(0,2,1.67,1.67,WHITE,50,.014),tube(2,21.4,1.67,1.67,WHITE),lattice(21.4,23,1.62,1.62,10,.05,STEEL),[7,16,21.4].map(y=>seam(y,1.675)),tube(10,11,1.678,1.678,BLUE),flag('china',19.6,1.67,P/2+.3,.8)),
    solid('second',bell(.6,22.8,1.1),tube(23,33,1.67,1.67,WHITE),[24.6,28.4,32].map(y=>seam(y,1.675)),fine(()=>duct(23.6,32.6,1.68,.5,.07,WHITE))),solid('third',[-1,1].map(s=>bell(.32,33.3,.6,[0,s*.5])),turned([[33,1.67],[34.2,1.5],[45,1.5]],WHITE),[34.2,38,43.6].map(y=>seam(y,1.505)),fine(()=>[duct(34.6,43.4,1.51,.5,.06,WHITE)])),solid('top',fairing(46,9,2,1.5),flag('china',50.6,2,P/2+.25,.8))]],
  cz5:[57,()=>[solid('boosters',side(4,4.3,24,1.67,WHITE,{nose:4.6,start:P/4,mouth:.7,more:p=>[tube(20.6,21.6,1.678,1.678,BLUE,p)]})),solid('first',bells(2,1.1,0,.8),ribbed(0,2.6,2.5,2.5,WHITE,64,.014),tube(2.6,28.6,2.5,2.5,WHITE),ribbed(28.6,32,2.5,2.5,WHITE,64,.014),[9,15.6,20,28.6].map(y=>seam(y,2.505)),tube(22,23,2.51,2.51,BLUE),fine(()=>[duct(3,28,2.52,.1,.11,WHITE),duct(3,28,2.52,.1+P,.11,WHITE)]),flag('china',27.4,2.5,P/2+.2,1)),
    solid('third',[-1,1].map(s=>bell(.6,32.6,1,[0,s*.9])),tube(32,44,2.5,2.5,WHITE),[34,37.6,42].map(y=>seam(y,2.505)),fine(()=>duct(32.6,43.4,2.52,.6,.1,WHITE))),solid('top',fairing(45,12,2.6,2.5),flag('china',51,2.6,P/2+.2,1))]],
  falcon9:[70,()=>[solid('first',bells(9,1.18,0,.44,{h:.95,start:0,pipes:false}),tube(-.1,1.2,1.86,1.84,BLACK),tube(1.2,41,1.83,1.83,WHITE),tube(41,47,1.84,1.84,BLACK),[6.4,13,20,27.6,34.4,41].map(y=>seam(y,1.833,'#a8aaa6',.05)),
      // Four legs folded to the sides and four grids to steer the way home
      ring(4,a=>[move(leg(),at(1.84,a,.6),[0,-a,0]),fine(()=>move(grid(),at(2.02,a,43.9),[0,-a,0]))],P/4),fine(()=>[duct(1.4,40.6,1.84,.05,.09,WHITE),flag('usa',38.8,1.83,P/2+.4,.85),letters('SPACEX',35,1.83,P/2,1.5,BLUE,{along:true})])),
    solid('third',bell(.95,47.4,1.9),tube(47,57,1.83,1.83,WHITE),[50,54.6].map(y=>seam(y,1.833)),fine(()=>duct(47.4,56.6,1.84,.05,.08,WHITE))),solid('top',fairing(58,12,2.6,1.83))]],
  lvm3:[43,()=>[solid('boosters',[-1,1].map(s=>{const p=[0,s*3.7];return [tube(1.4,22,1.6,1.6,WHITE,p),turned([[22,1.6],[23.8,1.15],[25.4,.44],[26,.03]],WHITE,[0,0,p[1]]),tube(-.3,1.4,1.85,1.6,WHITE,p),bell(1.15,-.1,1.6,p,'#6a625a'),fine(()=>[[8,15,21.6].map(y=>tube(y-.1,y+.1,1.62,1.62,GREY,p)),duct(2,21.6,1.62,0,.12,WHITE,p),[2,20.4].map(y=>[-1,1].map(q=>rod([q*.8,y+.5,s*1.9],[q*.8,y,s*2.25],.12,GREY))),field(10.4,12.6,1.61,0,.9,RED,undefined,p)])]})),
    solid('first',[-1,1].map(s=>bell(.7,.1,1.5,[s*.95,0],COPPER)),ribbed(0,2.4,2,2,GREY,56,.014),tube(2.4,17.6,2,2,GREY),lattice(17.6,20,1.95,1.95,12,.05,STEEL),[6.5,12,17.6].map(y=>seam(y,2.005)),fine(()=>[duct(2.8,17,2.02,.4,.1,GREY),flag('india',15.6,2,.35,1)])),
    solid('third',bell(.6,20.3,1.1),ribbed(20,22.4,2.01,2.01,WHITE,56,.014),tube(22.4,32,2,2,WHITE),[25.6,30].map(y=>seam(y,2.005)),fine(()=>[letters('ISRO',31.4,2,0,.9,BLUE),duct(22.8,31.4,2.02,1.4,.1,WHITE)])),solid('top',fairing(33,10.5,2.5,2),flag('india',38,2.5,.2,.9))]],
  h2a:[53,()=>[solid('boosters',side(2,3.3,13,1.25,WHITE,{nose:3,parts:1,mouth:.78})),solid('first',bell(1.05,.1,2.3,[0,0],'#54504b'),tube(0,2.4,2,2,WHITE),tube(2.4,34,2,2,'#bd6a30'),ribbed(34,37,2,2,WHITE,56,.014),[2.4,9,15.5,22,28,34].map(y=>seam(y,2.005,'#8a4a20')),fine(()=>[duct(2.6,33.6,2.02,P/2+.6,.13,'#b0602a'),duct(2.6,33.6,2.02,-P/2-.6,.08,WHITE),ribbed(19.4,21.8,2.005,2.005,ORANGE,56,.012)])),
    solid('third',bell(.65,37.5,1.2),tube(37,38.6,2,2,WHITE),tube(38.6,41,2,2,'#bd6a30'),seam(38.6,2.005)),solid('top',fairing(42,11,2.05,2),letters('NIPPON',50.2-1.2,2.05,P/2,1,RED,{along:true}),flag('japan',44.6,2.05,P/2+.2,.9))]]
}
// The Atlas: a tank of thin polished steel, blown up like a balloon, on a skirt with three engines
function atlasFirst(top,cap){
  return solid('first',bell(.5,0,1.1),[-1,1].map(s=>[bell(.62,.1,1.35,[0,s*1.45]),turned([[0,.82],[1.8,.72],[3.4,.3],[3.9,.06]],STEEL,[0,0,s*1.5],undefined,24)]),turned([[0,1.72],[.4,1.76],[2.2,1.66],[3,1.53]],STEEL),turned([[3,1.53],[17,1.53],[Math.min(top,18.4),1.53]].concat(top>19?[[top,cap]]:[]),STEEL),top<=19?tube(18.4,19,1.53,1.53,STEEL):[],
    [3,4.8,6.6,8.4,10.2,12,13.8,15.6,17.2].map((y,i)=>seam(y,1.532,i%2?'#8f969b':'#7f868c',.04)),fine(()=>[[P/2-.75,-P/2+.75].map(a=>[duct(3.4,13.4,1.58,a,.2,STEEL),drum(.6,.09,GREY,at(1.95,a,2.6))]),duct(3.2,16.8,1.54,P/2+.5,.07,STEEL),
      [0,P].map(a=>move(bell(.14,0,.45),at(1.72,a,3.5),[Math.sin(a)*.35,0,-Math.cos(a)*.35])),letters('UNITEDSTATES',16.6,1.53,P/2,.62,BLACK),flag('usa',6,1.53,P/2+.28,.5)]))
}
const leg=()=>[box([.16,9.6,.5],[.08,4.8,0],BLACK),box([.2,2.2,1.25],[.08,1.1,0],BLACK),...fine(()=>[-1,1].map(s=>rod([.12,2,s*.6],[.12,8.4,s*.16],.07,DARK))),box([.3,.5,.7],[.12,.1,0],GREY)]
const grid=()=>[box([.07,1.5,.06],[0,0,.6],GREY),box([.07,1.5,.06],[0,0,-.6],GREY),box([.07,.06,1.25],[0,.75,0],GREY),box([.07,.06,1.25],[0,-.75,0],GREY),Array.from({length:7},(_,i)=>[rod([0,-.75,-.6+i*.2],[0,Math.min(.75,-.75+(1.2-i*.2)*1.25),Math.min(.6,-.6+i*.2+1.2)],.018,GREY,.018,4),rod([0,-.75,.6-i*.2],[0,Math.min(.75,-.75+(1.2-i*.2)*1.25),Math.max(-.6,.6-i*.2-1.2)],.018,GREY,.018,4)]),drum(.3,.12,DARK,[-.12,-.5,0],[0,0,P/2])]
