import {BLACK,BRICK,DARK,GOLD,GREEN,GREY,RED,STEEL,TAU,WHITE,ball,bell,bells,box,dish,drum,field,fine,hoop,hose,move,ribbed,ring,rod,seam,solid,tube,turned} from '../../moon/shapes.js'
import {suit} from '../../moon/craftForms.js'
import {apollo,can,each,floating,lay,pane,soyuz,staged,wing} from './kit.js'

// Capsules for a few people. All in metres.
const P=Math.PI
/** Voskhod 2 with its airlock of cloth, and Alexei Leonov outside on his line of 5.5 m. */
export function voskhod(){
  const tan='#c9c4b4',out=2.5
  const ship=[ball(1.15,[0,0,0],'#b9b7a8',44),hoop(1.155,.03,[0,0,0],GREY,[0,0,P/2],48),fine(()=>[...[.35,-.35].map(x=>hoop(Math.sqrt(1.15**2-x*x),.014,[x,0,0],GREY,[0,P/2,0],48)),...ring(4,a=>rod([-1.2,Math.cos(a)*.3,Math.sin(a)*.3],[-.2,Math.cos(a)*1.17,Math.sin(a)*1.17],.02,STEEL))]),
    // Spare rocket on the nose, for the way home
    lay([tube(1.02,1.2,.5,.44,GREY),tube(1.2,1.75,.44,.44,GREEN),tube(1.75,1.9,.44,.2,GREEN),fine(()=>[seam(1.3,.44,DARK,.04),seam(1.65,.44,DARK,.04),...ring(4,a=>lay(bell(.08,0,.16),[Math.cos(a)*.3,1.78,Math.sin(a)*.3],'down'))])],[0,0,0],'left'),
    // Instruments with gas bottles around the neck, engine behind
    lay([tube(.92,1.25,.75,1.0,GREY),tube(1.25,1.6,1.0,1.21,GREEN),tube(1.6,1.72,1.21,1.21,DARK),tube(1.72,2.9,1.21,.42,GREEN),seam(2.3,.82,GREY,.04),fine(()=>[ring(14,a=>ball(.16,[Math.cos(a)*1.06,1.22,Math.sin(a)*1.06],'#8fa08f',12)),ring(20,a=>rod([Math.cos(a)*1.2,1.74,Math.sin(a)*1.2],[Math.cos(a)*.5,2.8,Math.sin(a)*.5],.014,GREY))]),lay(bell(.3,0,.42),[0,2.9,0],'down')],[0,0,0],'x'),
    each([-1,1],s=>fine(()=>[rod([2.2,s*.9,.2],[3.3,s*2,.5],.014,STEEL),rod([-.3,.2,s*1.1],[-1.6,.7,s*1.9],.014,STEEL)]))]
  // The airlock Volga: inflated ribs between two rings, standing on the hatch
  const lock=[tube(1.0,1.25,.48,.52,GREY),ribbed(1.25,1.0+out-.25,.58,.58,tan,24,.09),fine(()=>[1.5,1.95,2.4,2.85].map(y=>hoop(.6,.035,[0,y,0],'#a39d8a'))),tube(.75+out,1.0+out,.6,.6,GREY),tube(1.0+out,1.03+out,.42,.42,BLACK),
    move([drum(.06,.4,STEEL,[.42,0,0],[0,0,0]),fine(()=>[hoop(.2,.02,[.42,.05,0],RED)])],[.45,1.06+out,0],[0,0,1.1]),fine(()=>[box([.12,.16,.1],[-.55,1.1+out,.1],GREY),rod([-.55,.95+out,.1],[-.5,.8+out,.1],.02,STEEL)])]
  const man=[2.55,4.1,1.35]
  return staged([solid('ship',ship),solid('airlock',lay(lock,[0,0,0],'up')),solid('line',hose([[0,1.02+out,.2],[.5,4.1,.9],[1.1,3.75,1.5],[1.6,4.35,1.7],[2.1,4.6,1.5],[man[0]-.25,man[1]+.95,man[2]]],.028,'#d8b24a',8)),solid('leonov',floating(suit,man,[.5,-.9,.55]))],{look:[18,8,1.05],hold:[0,0]})
}
/** A Gemini with Edward White outside, 5.6 m long, nose to the left. */
export function gemini(){
  const body=[
    // Nose with the radar, black cabin of corrugated metal, white adapter
    tube(0,.12,.36,.42,GREY),tube(.12,.95,.42,.42,BLACK),ribbed(.95,1.35,.42,.5,BLACK,28,.02),ribbed(1.35,3.35,.5,1.13,'#2a2d31',44,.018),tube(3.35,3.45,1.13,1.14,BRICK),
    ribbed(3.45,4.35,1.16,1.34,WHITE,48,.01),ribbed(4.4,5.7,1.35,1.52,WHITE,56,.01),seam(4.37,1.35,RED,.05),tube(5.7,5.74,1.52,1.5,GOLD),fine(()=>[seam(.5,.42,GREY,.03),seam(.95,.43,GREY,.03),seam(5.05,1.44,GREY,.03),ring(8,a=>lay(bell(.05,0,.1),[Math.cos(a)*.44,.55,Math.sin(a)*.44],[0,-a,-P/2]),.3)]),
    ring(2,a=>fine(()=>[lay(bell(.1,0,.2),[Math.cos(a)*1.5,5.2,Math.sin(a)*1.5],[0,-a,P/2])])),lay([ring(4,a=>ball(.33,[Math.cos(a)*.75,0,Math.sin(a)*.75],'#d8d8d2',18),P/4),ring(4,a=>ball(.2,[Math.cos(a)*.45,-.1,Math.sin(a)*.45],GOLD,14))],[0,5.7,0])]
  // Two hatches and windows side by side on the upper side; the right one stands open
  const on=(y,a,parts)=>{const r=.5+(y-1.35)/2*.63;return move(parts,[Math.cos(a)*r,y,Math.sin(a)*r],[0,-a,0])}
  const hatches=[on(2.75,-.42,[box([.04,1.0,.55],[.03,0,0],'#33373c',[0,0,-.3]),box([.05,.26,.34],[-.02,.0,0],'#0d1218',[0,0,-.3])]),on(2.05,-.42,[box([.03,.24,.34],[.03,0,0],'#0d1218',[0,0,-.3])]),on(2.05,.42,[box([.03,.24,.34],[.03,0,0],'#0d1218',[0,0,-.3])]),on(2.8,.42,[box([.03,.95,.52],[.02,0,0],'#0a0c0e',[0,0,-.3])]),on(2.8,.95,[box([.55,1.0,.05],[.3,0,.08],STEEL,[.25,0,0])])]
  return staged([solid('gemini',lay([body,hatches],[-2.8,0,0],'x').map(g=>g.rotateX(P))),solid('line',hose([[.25,.75,.35],[.5,1.5,.9],[.1,1.9,1.3],[-.3,2.0,1.1],[-.55,2.25,.95]],.025,'#d8b24a')),solid('white',floating(suit,[-.9,1.45,.95],[.2,.5,-.35]))],{look:[-22,15,1.1],hold:[.4,0]})
}
export const soyuzShip=()=>staged([solid('soyuz',lay(soyuz(),[0,0,0],'x'))],{look:[-32,16,1.02]})
/** Apollo and Soyuz joined by the module that served as airlock. */
export const apolloSoyuz=()=>staged([solid('soyuz',lay(soyuz({green:'#7d8f7a',white:'#a9b3a2'}),[1.6,0,0],'x')),
  solid('between',lay([tube(0,3.2,.72,.72,BLACK),tube(.1,.5,.9,.9,GOLD),tube(2.6,3.1,.9,.9,GREY),fine(()=>[ring(4,a=>drum(1.5,.2,GOLD,[Math.cos(a)*.85,1.5,Math.sin(a)*.85]),P/4),seam(.9,.72,GREY,.05),seam(2.2,.72,GREY,.05)])],[-1.6,0,0],'x')),
  solid('apollo',lay(apollo(),[-1.6,0,0],'left'))],{look:[20,14,1.02]})
