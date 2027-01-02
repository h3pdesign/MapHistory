import {BLACK,DARK,FOIL,GOLD,GREEN,GREY,ORANGE,STEEL,WHITE,ball,bell,box,dish,drum,field,fine,hoop,lattice,letters,move,ribbed,ring,rod,seam,solid,tube} from '../../moon/shapes.js'
import {apollo,can,clutter,each,lay,node,pane,soyuz,staged,wing} from './kit.js'

// The space stations, in metres. Each lies along x, with the docked ships at their ports.
const P=Math.PI,TAN='#c8c2b0',SAND='#a9a58f',BLUE='#1f3768',AMBER='#8a5a32'
/** Two wings on both sides of a hull: `far` from the axis, each w long and h wide. */
const pair=(x,far,w,h,nx,ny,{turn=[0,0,0],colour=BLUE,ways=[-1,1]}={})=>move(each(ways,s=>[rod([0,0,0],[0,0,s*far],.07,STEEL),wing(h,w,[0,0,s*(far+w/2)],[P/2,0,0],nx,ny,colour)]),[x,0,0],turn)
export function salyut(){
  const g='#8f9a83'
  return staged([solid('salyut',lay([tube(0,.3,.45,1,GREY),tube(.3,2.4,1,1,g),tube(2.4,3.1,1,1.45,g),tube(3.1,6.1,1.45,1.45,WHITE),tube(6.1,7,1.45,2.08,g),tube(7,11.1,2.08,2.08,WHITE),tube(11.1,11.5,2.08,1.1,g),tube(11.5,13.5,1.1,1.1,g),tube(13.5,13.7,1.1,1.36,GREY),
      [.9,1.7].map(y=>seam(y,1,DARK,.05)),[3.9,4.7,5.4].map(y=>seam(y,1.45,GREY,.05)),[7.1,8.2,9.3,10.3,11].map(y=>seam(y,2.08,GREY,.06)),[3.5,4.3,5.1].map(y=>pane(1.45,.8,y,.15)),[7.6,8.5,9.4].map(y=>pane(2.08,.8,y,.16)),
      field(7.2,11,2.085,-P/2,1.1,g),clutter(3.3,6,1.45,10,7),clutter(7.2,11,2.08,16,11),
      // The cone of the telescope stands out of the large part
      move([tube(0,.7,.75,.95,GREY),tube(.7,.72,.85,.85,BLACK)],[0,9.1,2],[P/2,0,0]),lay(bell(.45,0,.6),[0,13.7,0],'down'),fine(()=>letters('CA',10.6,2.1,.1,.9,'#a5362c',{along:true}))],[-6.5,0,0],'x')),
    solid('wings',pair(-5,1,3.9,2,8,14),pair(5.7,1.1,3.9,2,8,14)),solid('soyuz',lay(soyuz({wings:false}),[-6.5,0,0],'left'))],{look:[28,20,1.02]})
}
/** Skylab as its crews used it: one wing torn away, a golden sunshade over the bare wall, an Apollo ship at the nose. */
export function skylab(){
  const shop=[tube(0,.9,2.2,3.3,GREY),tube(.9,12.6,3.3,3.3,GOLD),field(.9,12.6,3.31,P,P*1.1,WHITE),[1,4.4,8,11.2,12.5].map(y=>seam(y,3.31,DARK,.1)),tube(12.6,13.5,3.3,3.3,BLACK),tube(13.5,14.3,3.3,2.2,WHITE),
    tube(14.3,15.5,2.1,1.7,GREY),tube(15.5,17.6,1.65,1.65,STEEL),tube(17.6,22.4,1.55,1.55,WHITE),tube(22.4,23,1.55,.6,GREY),[18.6,19.8,21].map(y=>seam(y,1.55,GREY,.06)),clutter(17.8,22.2,1.55,16,3),
    // Bottles of air around the lock
    fine(()=>ring(6,a=>drum(2.2,.42,'#d8d2c0',[Math.cos(a)*2.35,15.6,Math.sin(a)*2.35]),.3)),lay(bell(1,0,.9),[0,0,0],'up')]
  const mill=[
    // Telescopes for the Sun on their frame, with four wings like a windmill
    ring(8,a=>rod([Math.cos(a)*1.1,1.9,Math.sin(a)*1.1],[Math.cos(a)*1.7,4,Math.sin(a)*1.7],.07,STEEL)),tube(4,7,1.65,1.65,WHITE),tube(7,7.1,1.6,1.6,BLACK),fine(()=>ring(6,a=>drum(.08,.28,GOLD,[Math.cos(a)*.95,7.12,Math.sin(a)*.95]))),seam(5.2,1.65,GREY,.08),
    ring(4,a=>{const at=r=>[Math.cos(a)*r,5.6,Math.sin(a)*r];return [rod(at(1.6),at(3),.08,STEEL),move([wing(12,2.5,[8.8,0,0],[P/2,0,0],30,6)],[0,5.6,0],[0,-a,0])]},P/4)]
  return staged([solid('workshop',lay(shop,[-14,0,0],'x')),solid('sunshade',box([7.2,.06,6.6],[-7.6,3.75,0],'#d98a34',[0,0,.02]),fine(()=>[-3.2,3.2].map(z=>rod([-11.1,3.8,z],[-4.1,3.8,z],.05,ORANGE))),rod([-7.6,3.3,0],[-7.6,3.8,0],.06,STEEL)),
    solid('wing',rod([-5,0,3.3],[-5,0,5],.35,WHITE),move(wing(8.4,9.2,[0,0,0],[P/2,0,0],20,24),[-8.4,0,8.9]),box([9,.35,.5],[-8.6,0,4.3],WHITE)),
    solid('stump',box([2.4,.3,.5],[-4.6,0,-3.5],GREY)),solid('mill',move(mill,[5.9,0,0])),solid('apollo',lay(apollo(),[9,0,0],'x'))],{look:[-34,26,1.05],hold:[-4,0]})
}
export function mir(){
  const core=[tube(0,.9,1.1,1.1,TAN),tube(.9,4.4,1.45,1.45,TAN),tube(4.4,5.2,1.45,2.08,TAN),tube(5.2,10.6,2.08,2.08,TAN),tube(10.6,11.2,2.08,1.1,GREY),[1.8,2.9,3.9].map(y=>seam(y,1.45,DARK,.06)),[5.3,6.9,8.5,10.3].map(y=>seam(y,2.08,DARK,.06)),[6,7.7,9.2].map(y=>pane(2.08,.7,y,.17)),clutter(1,4.3,1.45,12,9),clutter(5.3,10.5,2.08,22,13)]
  const arm=(l,colour,wings)=>[tube(0,.5,.6,1.3,GREY),tube(.5,l-3.2,1.42,1.42,colour),tube(l-3.2,l-2.7,1.42,2,colour),tube(l-2.7,l-.5,2,2,colour),tube(l-.5,l,2,.9,GREY),[1.6,3.1,4.6,6.1].map(y=>seam(y,1.42,DARK,.06)),seam(l-1.6,2,DARK,.06),clutter(.8,l-3.4,1.42,16,l*3|0),clutter(l-2.6,l-.6,2,12,l*5|0),wings]
  const flank=(y,w,h,way=0)=>move(each([-1,1],s=>[rod([0,0,0],[s*2.3,0,0],.07,STEEL),wing(w,h,[s*(2.3+w/2),0,0],[.5,0,0],Math.round(w*2.4),Math.round(h*2.4))]),[0,y,0],[0,way,0])
  return staged([solid('core',lay(core,[0,0,0],'left'),move(node(1.1,['up','down','z','back','x'],TAN),[1,0,0]),pair(-7.2,2.1,6.6,3.3,8,16),[lay([rod([0,2,0],[0,4,0],.08,STEEL),wing(3.2,5.4,[0,6.7,0],[0,.5,0],8,13)],[-7.2,0,0],'up')]),
    solid('kvant',lay([...can(5.3,2.05,SAND,{bands:3}),clutter(.7,4.6,2.05,18,21)],[-11.2,0,0],'left'),
      // The mast Sofora
      lattice(0,9,.35,.35,4,.045,STEEL).map(g=>g.translate(-13.5,2,0))),
    solid('kvant2',lay(arm(12.2,SAND,flank(8.4,6,2.8)),[1,1.2,0],'up')),solid('kristall',lay(arm(11.9,TAN,flank(7.9,4.6,2.6)),[1,-1.2,0],'down'),lay([...can(4.7,1.1,ORANGE,{bands:2})],[1,-13.1,0],'down')),
    solid('spektr',lay(arm(11.9,'#b7b3a0',[flank(9.4,6.4,2.4),flank(6.8,5,1.8,.9)]),[1,0,1.2],'z')),solid('priroda',lay(arm(11.9,SAND,[clutter(8.6,11,2,14,31)]),[1,0,-1.2],'back')),
    solid('soyuz',lay(soyuz({wings:true}),[2.3,0,0],'x')),solid('progress',lay(soyuz({wings:true,green:'#9a9c8c'}),[-16.6,0,0],'left'))],{look:[32,16,1.1],hold:[-8,0]})
}
export function iss(){
  const truss=[]
  // The great beam with its lattice and boxes, 90 m along x, above the rooms
  for(const [y,z] of [[-1,-1],[-1,1],[1,-1],[1,1]])truss.push(rod([-46,y*1.1,z*1.3],[46,y*1.1,z*1.3],.14,STEEL))
  for(let x=-46;x<46;x+=3.07)for(const s of [-1,1]){truss.push(...fine(()=>[rod([x,-1.1,s*1.3],[x+3.07,1.1,s*1.3],.09,GREY),rod([x,s*1.1,-1.3],[x+3.07,s*1.1,1.3],.09,GREY)]));truss.push(rod([x,-1.1,s*1.3],[x,1.1,s*1.3],.1,GREY))}
  truss.push(box([13,2,2.4],[0,0,0],'#c9ccca'),...[-28,-16,16,28].map(x=>box([3,1.9,2.3],[x,0,0],WHITE)),...[-20.5,20.5].map(x=>drum(1,2.2,GREY,[x,0,0],[0,0,P/2])))
  const arrays=[-44.5,-33.5,33.5,44.5].flatMap(x=>[-1,1].flatMap(s=>{
    const z=s*(1.5+18.5);return [lattice(0,35,.35,.35,4,.06,STEEL).map(g=>g.rotateX(s*P/2).translate(x,0,s*1.5)),...[-3,3].map(d=>wing(4.7,34,[x+d,0,z],[P/2,0,0],10,64,AMBER)),box([11.4,.25,.5],[x,0,s*36.8],GREY),
      // The newer, shorter panels that lie over six of the old ones
      ...(x>0||s>0?[wing(5.6,18,[x-2.4,.75,s*12],[P/2-s*.02,0,0],12,34,'#22324e')]:[])]
  }))
  const radiators=[-9,9].flatMap(x=>[-1,0,1].map(k=>box([2.6,.14,21],[x+k*2.9,-.4,-12.8],'#eceeec')))
  const y=-4.6,us=(l,r=2.2)=>can(l,r,'#dcdedb',{bands:4,rails:6})
  const rooms=[
    // From Zvezda behind to Harmony in front, all along z
    lay(us(7.2),[0,y,3.2],'z'),lay(us(8.5),[0,y,-6],'z'),lay(us(5.5),[0,y,-12.2],'z'),
    box([1.4,1.4,1.2],[0,y,2.8],DARK),
    lay(us(6.9),[2.2,y,7.2],'x'),lay(us(11.2),[-2.2,y,7.2],'left'),lay(can(4.2,2.2,'#dcdedb',{bands:2}),[-9.6,y+2,7.2],'up'),box([5,.5,5.2],[-16,y-1.6,7.2],'#d5d7d2'),
    // Columbus and Kibo beside Harmony, Tranquility with the windows of the Cupola, and the lock Quest
    lay(us(6.7),[-2,y,-9.4],'left'),lay([...can(1.5,1.45,GREY,{neck:.8,tail:.62,bands:0}),fine(()=>ring(6,a=>move([box([.06,.7,.8],[0,0,0],'#1a2735')],[Math.cos(a)*1.25,1.05,Math.sin(a)*1.25],[0,-a,.45])))],[-5.4,y-2.1,-9.4],'down'),
    lay(us(5.5,1.9),[2,y,-9.4],'x')]
  const russian=[lay(can(12.5,2.05,SAND,{bands:5,slope:.7}),[0,y,-13],'back'),lay([tube(0,2.5,1.2,1.45,SAND),tube(2.5,6.5,1.45,1.45,SAND),tube(6.5,7.6,1.45,2.05,SAND),tube(7.6,13,2.05,2.05,SAND),[3.5,5,8.5,10.5,12.5].map(h=>seam(h,h<7?1.45:2.05,DARK,.07)),clutter(7.8,12.8,2.05,18,41)],[0,y,-25.7],'back'),
    each([-1,1],s=>[wing(13,3.4,[s*9,y,-33.5],[P/2+.3,0,0],32,8)]),
    // Nauka below the service module, with its wings
    lay([...can(12.5,2.05,TAN,{bands:4,slope:.8}),clutter(1,11.5,2.05,24,43)],[0,y-1.8,-27],'down'),each([-1,1],s=>wing(11,3.2,[s*7.8,y-8.5,-27],[.25,0,0],27,8)),
    lay(can(5.6,1.2,TAN,{bands:2}),[0,y-2,-15],'down'),lay(can(4,1.2,TAN,{bands:2}),[0,y+1.3,-27],'up')]
  return staged([solid('beam',truss),solid('arrays',arrays),solid('radiators',radiators),solid('rooms',rooms,rod([0,-3,-2],[0,-1,0],.5,GREY)),solid('russian',russian),
    solid('soyuz',lay(soyuz(),[0,y-7.6,-15],'down')),solid('progress',lay(soyuz({green:'#9a9c8c'}),[0,y,-38.8],'back')),
    // A Dragon at the front
    solid('dragon',lay([tube(0,.5,.7,1,WHITE),tube(.5,3.2,1,2,WHITE),tube(3.2,3.5,2,1.9,DARK),tube(3.5,7.2,1.85,1.85,'#d8dad8'),field(3.5,7.2,1.87,P/2,P,BLACK),fine(()=>ring(4,a=>box([1,2.4,.1],[Math.cos(a)*2.2,5.8,Math.sin(a)*2.2],WHITE,[0,-a,0]),P/4))],[0,y,10.6],'z')),
    solid('arm',rod([4,1.1,1.5],[9,6.5,4],.2,WHITE),rod([9,6.5,4],[14,3.5,9],.2,WHITE),ball(.38,[9,6.5,4],GREY,14),ball(.38,[4,1.1,1.5],GREY,14),box([.8,.8,.8],[14,3.5,9],GREY))],{look:[28,24,1],hold:[0,-3]})
}
export function tiangong(){
  const core=[tube(0,.6,.9,1.4,WHITE),tube(.6,5.2,1.4,1.4,WHITE),tube(5.2,6,1.4,2.1,WHITE),tube(6,14.4,2.1,2.1,WHITE),tube(14.4,15,2.1,1.2,GREY),[1.5,3.2,4.8].map(y=>seam(y,1.4,GREY,.06)),[6.2,8.6,11,13.4].map(y=>seam(y,2.1,GREY,.06)),clutter(6.4,14,2.1,20,17),clutter(.8,5,1.4,10,19),fine(()=>letters('CNSA',13,2.1,.5,.85,'#31517c',{along:true}))]
  const lab=()=>[tube(0,.6,.9,1.9,GREY),tube(.6,9.2,2.1,2.1,WHITE),tube(9.2,9.9,2.1,1.35,WHITE),tube(9.9,14.6,1.35,1.35,GREY),[.8,3.4,6,8.8].map(y=>seam(y,2.1,GREY,.06)),clutter(1,9,2.1,20,23),clutter(10,14,1.35,8,27),
    // The truss at the far end turns its two long wings to the Sun
    lattice(14.6,17.4,.8,.8,6,.07,STEEL),each([-1,1],s=>[rod([0,16.6,0],[s*1.6,16.6,0],.2,GREY),wing(25.5,4.4,[s*14.5,16.6,0],[0,0,0],60,10,'#2a3b63')])]
  const ferry=(white='#d5d7d2')=>[tube(0,.4,.5,1,GREY),tube(.4,2.6,1.13,1.13,white),tube(2.6,3.1,.8,.9,DARK),tube(3.1,5,.9,1.25,'#6a6b66'),tube(5,8.1,1.4,1.4,white),tube(8.1,8.2,1.4,1,GREY),seam(1.5,1.13,GREY,.05),seam(6.4,1.4,GREY,.05),lay(bell(.45,0,.6),[0,8.2,0],'down'),each([-1,1],s=>[rod([s*1.4,6.6,0],[s*2,6.6,0],.06,STEEL),wing(6.3,1.9,[s*5.2,6.6,0],[.25,0,0],15,5)])]
  const cargo=[tube(0,.5,.7,1.6,GREY),tube(.5,6.6,1.67,1.67,WHITE),tube(6.6,7.2,1.67,1.4,GREY),tube(7.2,10.2,1.4,1.4,WHITE),seam(3.4,1.67,GREY,.05),lay(bell(.4,0,.5),[0,10.2,0],'down'),each([-1,1],s=>wing(5.6,2,[s*4.6,8.4,0],[.25,0,0],13,5))]
  return staged([solid('tianhe',lay(core,[-1.4,0,0],'left'),node(1.4,['x','z','back','down','up']),each([-1,1],s=>[rod([-9.4,0,s*2],[-9.4,0,s*3.4],.15,STEEL),wing(3.2,9.6,[-9.4,0,s*8.2],[P/2,0,0],8,23,'#2a3b63')])),
    solid('wentian',lay(lab(),[0,0,1.5],'z')),solid('mengtian',lay(lab(),[0,0,-1.5],'back')),
    solid('ferry',lay(ferry(),[1.6,0,0],'x')),solid('below',lay(ferry(),[0,-1.6,0],'down')),solid('cargo',lay(cargo,[-16.4,0,0],'left')),
    solid('arm',rod([-3,2,.5],[-.5,5.6,2],.16,GOLD),rod([-.5,5.6,2],[3,3.4,5],.16,GOLD),ball(.3,[-.5,5.6,2],GREY,12),ball(.3,[3,3.4,5],GREY,12))],{look:[34,26,1],hold:[-5,0]})
}
