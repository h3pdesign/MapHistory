import * as T from 'three'
import {airman,airscrew,ball,beside,board,box,colour,lamps,lining,sheet,strut,turned,wheel,wires} from '../../navalPlaneParts.js'
import {both as join,letter,on,plan,rings} from './jets.js'

// Forms of large Soviet aircraft and of helicopters for the register, see src/planes/more/index.js.
const both=[1,-1],TAU=2*Math.PI
/** A plain paint for small parts. All of them shine alike, so that they end up in one mesh. */
const tone=(kit,c)=>(kit.tones??={})[c]??=kit.plain(c,{side:T.DoubleSide})
/** Paints on both side sheets: windows as [corners], corners [x, y]. */
const panes=(d,list,fill='#12191d')=>{for(const c of [d.left,d.right])for(const p of list){
  const ys=p.map(q=>d.Y(q[1])),g=c.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys));g.addColorStop(0,'#5d737e');g.addColorStop(.45,fill)
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(d.X(x),d.Y(y)):c.moveTo(d.X(x),d.Y(y)));c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#4a5256';c.lineWidth=Math.max(1,d.scale*.035);c.stroke()}}
/** A row of cabin windows: from x to x, height y, step, width, height. */
const row=(a,b,y,step,w,h,skip=[])=>Array.from({length:Math.round((b-a)/step)+1},(_,i)=>a+i*step).filter(x=>!skip.some(([p,q])=>x>p&&x<q)).map(x=>[[x-w/2,y+h*.3],[x-w*.25,y+h/2],[x+w*.25,y+h/2],[x+w/2,y+h*.3],[x+w/2,y-h*.3],[x+w*.25,y-h/2],[x-w*.25,y-h/2],[x-w/2,y-h*.3]])
/** A stripe along the body through points [x, y], w high. */
const stripe=(d,points,w,fill)=>{for(const c of [d.left,d.right]){c.strokeStyle=fill;c.lineWidth=w*d.scale;c.lineJoin='round';d.line(c,...points.map(([x,y])=>[d.X(x),d.Y(y)]))}}
/** Two engines side by side in a box: rows of [x, half width, half height, y], with deep inlets, a wall between them and round nozzles at the end [x, radius]. */
function twin(kit,s,z,[end,r],{split=.03,apart=1,square=6}={}){
  const dark=tone(kit,'#17191b'),a=s[0],y=s.at(-1)[3],[x0,w,h,y0]=a
  kit.skin(...kit.rings(s,{z,square,around:48,close:false,fine:3}),true)
  kit.add(kit.solid(...kit.rings([[x0+w*.9,w*.98,h*.98,y0],[x0+w,w*.98,h*.98,y0]],{z,square,around:32,fine:1})),dark)
  box(kit,x0+w*.45,y0,z,[w*1.1,h*1.94,split*w],colour(kit,'cowl'))
  for(const q of both){const o=z+q*r*1.06*apart;turned(kit,[[end-r*3,r*1.02],[end-r*.4,r],[end,r*.86],[end-.02,r*.8],[end-r,r*.86],[end-r*1.05,.001]],{y,z:o,material:tone(kit,'#53575a'),sides:28});turned(kit,[[end-r,r*.4],[end-r*.5,r*.32],[end-r*.1,.001]],{y,z:o,material:tone(kit,'#33373a'),sides:16})}
  kit.add(kit.solid(...kit.rings([[s.at(-1)[0]-.1,s.at(-1)[1],s.at(-1)[2],y],[s.at(-1)[0],s.at(-1)[1]*.98,s.at(-1)[2]*.98,y]],{z,square,around:32,fine:1})),dark)
}
/** Two guns of 23 mm on a low mount. way: [aft, up]. */
function pair(kit,[x,y],long,[dx,dy],gap=.13){
  for(const s of both){const to=[x+dx*long,y+dy*long,s*gap];kit.rod([x,y,s*gap],to,.035,tone(kit,'#1d1f20'),10);kit.rod([x,y,s*gap],[x+dx*long*.4,y+dy*long*.4,s*gap],.06,tone(kit,'#53575a'),10);kit.muzzles.push({at:kit.at(...to),way:[-dx,dy,0],cal:.023,kind:'mg'})}
}
/**
 * A rotor of n blades, turning like an airscrew. side 0: upright axis, 1 or -1: a tail rotor that faces to starboard or port.
 * r radius, chord breadth of a blade, droop how far the blades hang.
 */
export function rotor(kit,[x,y,z],r,n,{chord,droop=0,side=0,hub=1,paint='#3b4044',tip='#b8a03a',thick=.12}){
  const stand=new T.Group(),turn=new T.Group(),put=(g,c)=>{const m=new T.Mesh(kit.own(g),tone(kit,c));m.castShadow=m.receiveShadow=true;turn.add(m)}
  for(let i=0;i<n;i++){
    const q=i/n*TAU+.3,arm=(a,b,w,t,c,sides=12)=>put(new T.CylinderGeometry(.5,.5,b-a,sides).scale(t,1,w).rotateY(side?.3:.12).translate(0,(a+b)/2,0).rotateZ(droop).rotateX(q),c)
    arm(.1*hub,r*.12,.16*hub,.16*hub,'#777c7e');arm(r*.05,r*.075,.34*hub,.26*hub,'#53575a');arm(r*.115,r*.2,chord*.5,chord*.16,'#53575a');arm(r*.19,r*.965,chord,chord*thick,paint,18);arm(r*.965,r,chord*.98,chord*thick*.95,tip,18)
    if(!side)for(const o of both)put(new T.CylinderGeometry(.028,.028,.56,8).rotateZ(-.94).translate(-.27,.58,o*.11).scale(hub,hub,hub).rotateX(q),'#9da3a5')
  }
  for(const [g,c] of [[new T.CylinderGeometry(.2,.27,.4,24).rotateZ(-Math.PI/2),'#53575a'],[new T.SphereGeometry(.2,20,10).translate(.2,0,0),'#777c7e'],[new T.CylinderGeometry(.46,.46,.06,28).rotateZ(-Math.PI/2).translate(-.52,0,0),'#777c7e']])put(g.scale(hub,hub,hub),c)
  stand.position.set(...kit.at(x,y,z));if(side)stand.rotation.y=-side*Math.PI/2;else stand.rotation.z=Math.PI/2
  stand.add(turn);kit.group.add(stand);kit.props.push(turn)
}
/** A pod of 57 mm rockets, seen from the front with its holes. */
function pod(kit,x,y,z,l,r,rockets=true){
  turned(kit,[[x,.001],[x,r*.93],[x+.06,r],[x+l*.72,r],[x+l,r*.55],[x+l,.001]],{y,z,material:tone(kit,'#6a7158'),sides:24})
  for(const [n,k] of [[6,.32],[12,.7]])for(let i=0;i<n;i++){const q=i/n*TAU,p=[y+Math.sin(q)*r*k,z+Math.cos(q)*r*k];kit.rod([x-.008,...p],[x+.05,...p],.034,tone(kit,'#17191b'),8);if(rockets&&i%6===0)kit.muzzles.push({at:kit.at(x,...p),way:[1,0,0],cal:.057,kind:'rocket'})}
  kit.rod([x+l*.45,y+r*.9,z],[x+l*.45,y+r+.16,z],.05,tone(kit,'#6a7158'),8)
}

const wing95=[[0,13.4,9.5,-.25,.13],[1.45,14.4,8.6,-.25,.13],[9,20.2,5.9,-.5,.12],[25.2,32,2.5,-1.1,.1]],tail95=[[0,37.2,5.2,1.1,.1],[7.4,41.6,2.3,1.25,.09]]
const wing144=[[0,20.5,35.5,-1.05,.026],[1.7,21.5,34.3,-1.05,.026],[5.6,36.5,19.2,-1.02,.032],[7.1,41.5,14.4,-1.02,.034],[9,45,11.1,-1,.034],[14.4,52.6,4.4,-1.1,.03]]
const wing160=[[0,12.6,26.2,.05,.05],[1.7,13.4,25.2,.05,.055],[4.6,18.6,19.2,.02,.07],[7.6,24,12.8,0,.09],[9.3,27.2,8.6,0,.1],[9.9,27.7,7.3,0,.1],[27.85,34.4,2.5,-.35,.09]],tail160=[[0,44.6,6.2,3.35,.07],[6.65,49.6,2.5,3.35,.06]]
const wing225=[[0,27.5,17.4,3.55,.13],[3.5,29.2,16,3.5,.13],[17.5,38,10.9,2.4,.11],[44.2,55.2,4,-.1,.1]],tail225=[[0,69.8,9.4,3.5,.1],[16.3,75.9,6.2,4.5,.09]]
const wing24=[[0,6.35,1.9,.25,.12],[.8,6.4,1.85,.2,.12],[3.25,6.85,1.2,-.42,.12]],tail24=[[0,13.55,1.05,.35,.1],[1.63,13.8,.72,.35,.09]]
const wing8=[[0,12.75,.85,.62,.1],[1.35,12.9,.6,.62,.1]]

export const sovietLarge={
  tu95:{
    L:46.17,span:50.4,seed:95,square:2,around:56,open:true,round:.5,tailRound:.4,scale:46,low:-2.6,high:9.2,paint:{metal:true,top:['#c3c8ca'],side:'#c3c8ca',under:'#dfe1de',limit:-.75,frame:'#8f9698',cowl:'#c3c8ca',spinner:'#b4babc'},
    body:[[2.4,1.26,1.28,-.03],[4,1.42,1.44,0],[6,1.45,1.48,0],[33,1.45,1.48,0],[37,1.24,1.28,.15],[41,.93,1,.42],[44.5,.66,.76,.6]],
    wing:wing95,tail:tail95,fins:[{round:.5,start:.1,s:[[1.2,31,12,0,.03],[1.9,34.4,9.4,0,.08],[8.6,41.4,3.5,0,.08]]}],
    plan:join(plan(wing95,[2.6,4.6,8,10.2,14.4,17.5,20.5,23.5],[.12,.6],[[2.4,5.4,.7],[7.4,11.3,.7],[13.6,18.6,.74],[18.7,24.4,.74]]),plan(tail95,[1.6,3.2,4.8,6.2],[.3],[[1,7,.68]])),
    profile:{cuts:[[[42.6,8.1],[40.6,2.2]],[[43,5.1],[43.6,5]],[[7,-1.1],[10.4,-1.1]],[[17,-.95],[27,-.95]]],lines:[...rings([5,8.4,11.5,14,18,22,26,29.5,33,36,39,42],1.7,-1.6),[[4,.7],[42,.9]],[[4,-.5],[42,.1]]]},
    signs:{kind:'redRim',wing:[19.5,.42,1.05],body:[41.2,4.4,.95],letters:[letter('45',6.9,-.35,1,'#a8322a')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),grey=tone(kit,'#53575a')
      // Glazed nose of the navigator with the radar below it, and the raised cockpit
      kit.cabin({s:[[.02,.12,.12,-.15],[.2,.42,.42,-.13],[.6,.74,.74,-.1],[1.2,1,1.02,-.06],[1.8,1.17,1.19,-.04],[2.4,1.26,1.28,-.03]],square:2,bars:[0,.08,.17,.25,.33,.42,.5,.62,.75,.88]})
      ball(kit,2.42,-.03,0,[.02,1.25,1.24],tone(kit,'#4d5a52'));box(kit,1.6,-.75,0,[1.6,.04,1.3],grey);airman(kit,{x:1.75,y:-.45});board(kit,{x:1.1,y:-.15,w:.4,h:.25,stick:false})
      kit.skin(...kit.rings([[1.9,.5,.3,-1.05],[2.6,.85,.55,-1.15],[4,.95,.62,-1.2],[5.4,.8,.5,-1.15],[6.4,.3,.2,-1.1]],{around:32,fine:4}),true)
      kit.skin(...kit.rings([[2.5,.5,.12,1],[3.1,.98,.42,1.05],[3.9,1.12,.68,1.1],[5.4,1.1,.68,1.12],[8,.8,.42,1.2],[10.5,.12,.06,1.4]],{around:40,fine:4}))
      for(const s of both)for(const z of [6.5,12.75]){
        const inner=z<9,x=inner?13.9:18.6,y=(inner?-.35:-.62),long=inner?16.6:8.6,k=beside(kit,s*z)
        // Two airscrews with four blades each turn against one another
        for(const [i,back] of [[0,.0],[1,.95]]){airscrew(k,{x:x+back,y,r:2.8,blades:4,shape:[.09,.17,.13],spinner:i?[.6,.3,.4]:[.52,1.05,1.1],paint:'#3d4346',tip:'#c9a227',tipLong:.05,back:.55,spin:i?-1:1});for(const m of kit.props.at(-1).children)if(m.material===colour(kit,'metal'))m.material=tone(kit,'#9da3a5');else m.material.side=T.DoubleSide;kit.props.at(-1).rotation.x=i*.8}
        kit.skin(...kit.rings([[x+1.55,.62,.62,y],[x+1.9,.7,.74,y-.03],[x+3,.76,.9,y-.08],[x+5,.78,.95,y-.08],[x+long*.62,.72,.85,y-.1],[x+long*.85,.45,.5,y-.05],[x+long,.05,.07,y+.05]],{z:s*z,around:36,fine:3}),true)
        // Inlet ring, oil cooler and the two exhausts
        turned(kit,[[x+1.5,.6],[x+1.46,.66],[x+1.6,.7],[x+1.7,.66]],{y,z:s*z,material:grey,sides:36});box(kit,x+1.75,y-.82,s*z,[.14,.34,.62],tone(kit,'#17191b'));kit.skin(...kit.rings([[x+1.7,.36,.24,y-.82],[x+2.8,.42,.28,y-.86],[x+4.6,.2,.1,y-.85]],{z:s*z,square:3,around:24,close:'tail',fine:3}),true)
        for(const o of both){rod([x+4.7,y-.12,s*z+o*.7],[x+5.7,y-.3,s*z+o*.98],.2,grey,16);rod([x+5.66,y-.292,s*z+o*.968],[x+5.72,y-.303,s*z+o*.984],.17,tone(kit,'#17191b'),16)}
      }
      for(const s of both)for(const z of [4.2,9.9,17.6]){const a=on(wing95,z,.06)[0],b=on(wing95,z,.94)[0],y=z<9?-.25-(z-1.45)*.033:-.5-(z-9)*.037;sheet(kit,[[a,y+.2,s*z],[a+.3,y+.62,s*z],[b-.6,y+.42,s*z],[b,y+.04,s*z]],.03,skin)}
      // Guns above, below and behind; the gunner sat under the fin with a radar over his head
      ball(kit,29.6,1.42,0,[.75,.34,.62],grey);pair(kit,[29.7,1.62],1.35,[.99,.12]);ball(kit,32.2,-1.4,0,[.75,.34,.62],grey);pair(kit,[32.3,-1.6],1.35,[.99,-.1])
      kit.cabin({s:[[44.5,.66,.76,.6],[45,.6,.7,.62],[45.5,.42,.5,.62]],bars:[0,.1,.25,.4,.5]});ball(kit,45.5,.35,0,[.3,.36,.36],grey);pair(kit,[45.45,.32],.72,[1,0],.12);ball(kit,44.7,1.55,0,[1,.36,.45],tone(kit,'#d9d8cf'));for(const s of both)ball(kit,41.6,.62,s*.82,[.48,.36,.3],kit.materials.glass)
      wires(kit,[[9,1.7,0],[41.5,8,0]]);rod([8.9,1.4,0],[9,1.95,0],.03,grey,8);ball(kit,16,1.5,0,[.5,.12,.3],tone(kit,'#d9d8cf'));for(const x of [12,24.5])strut(kit,[x,-1.42,0],[x+.2,-1.95,0],.35,.05,skin,.2)
      lamps(kit,[33,-1.08,25.18],[45.2,8.2,0])
    },
    draw(d){lining(d);panes(d,[[[2.95,1.18],[3.2,1.46],[3.55,1.62],[3.55,1.16]],[[3.62,1.16],[3.62,1.65],[4.15,1.7],[4.15,1.16]],[[4.25,1.18],[4.25,1.68],[4.75,1.66],[4.75,1.2]],[[4.88,1.22],[4.88,1.6],[5.35,1.55],[5.35,1.24]]])}
  },
  tu144:{
    L:65.7,span:28.8,seed:144,square:2.05,around:64,round:.35,scale:34,low:-3.6,high:9.6,paint:{top:['#e9ebea'],side:'#e9ebea',under:'#c9cdce',limit:-1.15,frame:'#aeb4b7',cowl:'#d3d7d8'},
    body:[[.9,.1,.1,-.62],[2.5,.42,.42,-.52],[5,.86,.86,-.33],[7.5,1.22,1.28,-.13],[10,1.5,1.62,0],[13,1.65,1.75,0],[30,1.65,1.75,0],[46,1.65,1.75,0],[53,1.45,1.5,.2],[59,.92,.96,.55],[63.5,.38,.4,.85],[65.66,.06,.06,.98]],
    wing:wing144,fins:[{round:.25,start:.1,s:[[1.2,41,18.2,0,.018],[2,46.2,13.4,0,.035],[8.4,55.6,5,0,.04]]}],
    plan:join(plan(wing144,[2.4,3.8,5.6,7.1,8.4,9.8,11.4,13],[.2,.4,.62,.8],[[1.9,4.2,.93],[4.3,6.6,.88],[6.7,9.2,.84],[9.3,11.7,.8],[11.8,14,.72]]),{lines:[],cuts:[]}),
    profile:{cuts:[[[59.5,8.2],[55.8,2.6]],[[60.1,5.4],[57.8,5.4]],[[9.7,1.7],[9.7,-1.6]],[[11.9,-.75],[11.9,1.15],[12.8,1.15],[12.8,-.75],[11.9,-.75]],[[27.6,-.75],[27.6,1.15],[28.5,1.15],[28.5,-.75]]],lines:[...rings([15,18,21,24,31,34.5,38,41.5,45,48.5,52,55.5,59],1.8,-1.6),[[10,1.25],[52,1.3]]]},
    signs:{letters:[letter('АЭРОФЛОТ',19.6,1.12,.62,'#1d4a86'),letter('ТУ-144',15.4,1.12,.5,'#1d4a86'),letter('СССР-77109',49.5,1.05,.62,'#1d2a3a')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),grey=tone(kit,'#53575a')
      rod([0,-.64,0],[1.2,-.61,0],.03,grey,10);rod([.7,-.62,0],[1.1,-.62,0],.07,grey,12)
      for(const s of both){
        // The canards fold out behind the cockpit for take-off and landing
        kit.skin(...kit.blade([[.9,11.2,1.6,1.5,.12],[3.3,11.65,1.15,1.15,.12]],{round:.15,side:s}),true,true);for(const z of [1.7,2.6])rod([12.4,1.42-(z-1.7)*.14,s*z],[12.95,1.34-(z-1.7)*.14,s*z],.02,grey,6)
        kit.skin(...kit.rings([[10.6,.12,.06,1.62],[11.3,.4,.2,1.62],[12.8,.4,.2,1.66],[14.6,.08,.05,1.7]],{z:s*.75,around:24,fine:3}),true)
        twin(kit,[[33.5,1.35,.92,-2.16],[36,1.42,.98,-2.14],[44,1.5,1.02,-2.08],[52,1.5,.96,-1.95],[57,1.42,.8,-1.75]],s*3.5,[58.3,.7])
        // Wedges over the inlets, doors of the main wheels and fairings of the rudders
        sheet(kit,[[32.6,-1.26,s*2.2],[32.6,-1.26,s*4.8],[34.2,-1.3,s*4.8],[34.2,-1.3,s*2.2]],.05,skin)
        for(const z of [7.6,9.9,12.4]){const x=on(wing144,z,.8)[0];kit.skin(...kit.rings([[x-1,.03,.03,-1.12],[x,.14,.16,-1.16],[x+1.6,.12,.12,-1.14],[x+2.4,.02,.02,-1.1]],{z:s*z,around:16,fine:3}),true)}
      }
      kit.skin(...kit.rings([[54.8,.03,.03,8.15],[56,.1,.1,8.2],[60.6,.1,.1,8.25],[61.6,.03,.03,8.25]],{around:16,fine:3}),true)
      for(const [x,y] of [[22,1.75],[36,1.75],[25,-1.75]])strut(kit,[x,y,0],[x+.25,y*1.24,0],.4,.05,skin,.2);lamps(kit,[54.5,-1.08,14.36],[65.6,.98,0])
    },
    draw(d){
      lining(d);stripe(d,[[8.6,.42],[62.5,.42]],.62,'#1d4a86');stripe(d,[[9.2,-.02],[61.5,-.02]],.1,'#1d4a86')
      // The visor in front of the cockpit is raised in flight
      panes(d,[[[6.2,.86],[7.1,1.18],[7.1,.72],[6.4,.66]],[[7.2,.74],[7.2,1.2],[8.2,1.44],[8.2,.86]],[[8.32,.88],[8.32,1.45],[9.1,1.55],[9.1,.95]],...row(13.7,48.5,.44,.95,.3,.34,[[27.2,28.9]])]);stripe(d,[[6.1,.62],[9.6,.9]],.05,'#8c9498')
      for(const c of [d.left,d.right]){const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(d.X(x),d.Y(y),w*d.scale,h*d.scale)};r(56.2,7.2,2.6,1.5,'#b3231c');r(56.2,5.9,2.6,.22,'#2b62a5')}
    }
  },
  tu160:{
    L:54.1,span:55.7,seed:160,square:2.2,around:60,round:.4,tailRound:.25,scale:38,low:-3,high:9,paint:{top:['#e6e8e4'],side:'#e6e8e4',under:'#dcdfdc',limit:-1.2,frame:'#a9afb0',cowl:'#e0e3df'},
    body:[[1.1,.12,.12,-.35],[2.2,.42,.42,-.28],[4.5,.86,.9,-.12],[7,1.15,1.32,.1],[9.5,1.3,1.55,.2],[14,1.4,1.55,.15],[22,1.6,1.5,.05],[34,1.6,1.4,.05],[42,1.3,1.15,.25],[48,.85,.85,.5],[52,.42,.45,.7],[54.05,.06,.06,.8]],
    wing:wing160,tail:tail160,fins:[{round:.2,start:.1,s:[[1,33,17,0,.025],[1.8,38.6,12.2,0,.06],[3.3,43.4,7.8,0,.08],[8.3,48.2,4.4,0,.07]]}],
    plan:join(plan(wing160,[2.6,4.2,6,7.6,12.4,15.5,18.6,21.7,24.8],[.16,.62],[[10.1,18.4,.72],[18.5,22.9,.72],[23,27.2,.74],[10.2,27.2,.1]]),{lines:plan(tail160,[1.6,3.2,4.8],[.3,.7],[]).lines,cuts:[[[27.6,9.9],[30.5,9.2],[34.5,9.6]],[[44.5,.4],[47.4,.4],[50.4,.5]]]}),
    profile:{cuts:[[[43.4,3.35],[51.4,3.35]],[[8.9,-.9],[12.6,-.9]],[[51.4,8.1],[50.9,3.5]]],lines:[...rings([3.2,6,9.6,12.4,15.5,18.5,22,26,30,34,38,42,46,50],1.7,-1.4),[[4,-.2],[50,.6]]]},
    signs:{kind:'redRim',wing:[20.6,.4,.85],body:[47.6,5.6,.72],letters:[letter('12',7.9,.05,.78,'#a8322a')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),grey=tone(kit,'#53575a')
      rod([0,-.38,0],[1.4,-.34,0],.03,grey,10);rod([.6,-.36,0],[1.3,-.35,0],.06,grey,12)
      for(const s of both){
        twin(kit,[[23.4,1.95,.95,-1.15],[25.5,2.02,1.05,-1.12],[31,2.02,1.08,-1.05],[36.5,1.9,.98,-.92],[39.4,1.75,.85,-.85]],s*4.55,[41.4,.82],{square:5})
        // Blow-in doors behind the inlets, the joint of the swinging wing and the fence that rises when it is swept
        for(const x of [27,27.9,28.8])box(kit,x,-1.1,s*6.58,[.6,.7,.03],tone(kit,'#8b9192'))
        kit.add(new T.CylinderGeometry(.85,.85,.05,40).translate(...kit.at(30.4,.36,s*9)),tone(kit,'#c6cac7'));kit.skin(...kit.rings([[33.2,.05,.05,0],[34.6,.5,.28,0],[36.6,.5,.26,0],[38.6,.05,.05,0]],{z:s*8.3,around:24,square:3,fine:3}),true)
        for(const z of [13,16.4,19.8,23.2]){const x=on(wing160,z,.66)[0];kit.skin(...kit.rings([[x-.7,.03,.03,-.2],[x,.09,.14,-.26],[x+1.4,.07,.1,-.24],[x+2.2,.02,.02,-.18]],{z:s*z,around:14,fine:2}),true)}
        strut(kit,[6.2,-.5,s*1],[6.35,-.72,s*1.32],.18,.03,grey,.08)
      }
      kit.skin(...kit.rings([[43.6,.03,.03,3.35],[45.4,.26,.24,3.35],[49.5,.24,.22,3.35],[52.3,.03,.03,3.35]],{around:20,fine:3}),true)
      kit.skin(...kit.rings([[49.3,.02,.02,8.05],[50.4,.1,.12,8.05],[53,.02,.02,8.05]],{around:14,fine:3}),true);ball(kit,2.6,.18,0,[.7,.07,.08],grey,-.14);for(const x of [13,18.5])strut(kit,[x,1.65,0],[x+.2,2.08,0],.36,.05,skin,.2)
      lamps(kit,[35.4,-.32,27.8],[53.9,.8,0])
    },
    draw(d){lining(d);panes(d,[[[5.35,.82],[6.1,1.18],[6.25,.78],[5.6,.66]],[[6.35,.8],[6.22,1.22],[7,1.42],[7.15,.88]],[[7.27,.9],[7.12,1.45],[7.8,1.55],[7.8,.98]]])}
  },
  an225:{
    L:84,span:88.4,seed:225,square:2.5,around:64,round:1,tailRound:.1,scale:27,low:-5.4,high:13.4,paint:{top:['#eceeed'],side:'#eceeed',under:'#d5d9da',limit:-2.9,frame:'#aab0b3',cowl:'#e4e7e7'},
    body:[[.05,.25,.3,-1.9],[.8,1.3,1.35,-1.75],[2.4,2.3,2.5,-1.3],[5,3.05,3.55,-.6],[8.5,3.4,4.15,-.1],[12,3.45,4.3,0],[52,3.45,4.3,0],[60,3.3,3.8,.45],[69,2.55,2.6,1.45],[77,1.3,1.45,2.55],[81.5,.3,.35,3.2]],
    wing:wing225,tail:tail225,fins:[{z:16.3,round:.3,start:.3,s:[[1.6,75.4,6.9,0,.08],[4.4,76,7.2,0,.09],[11.9,79.2,4.8,0,.08]]}],
    plan:join(plan(wing225,[5.5,10,14.5,19,23.5,28,33,38,42],[.13,.6],[[4,13.5,.74],[13.7,25,.72],[25.2,33,.72],[33.2,43,.72],[4.5,43,.09]]),plan(tail225,[2.6,5.2,8,11,14],[.3],[[2.8,9,.7],[9.1,15.7,.7]])),
    profile:{cuts:[[[9.6,4.2],[8.2,1.2],[7.6,-1.6],[8.6,-4.1]],[[24.5,-3.1],[49,-3.1]],[[81.6,2],[81.2,11.4]],[[9.9,-3.6],[13.4,-3.6]]],lines:[...rings([13,17,21,25,29,33,37,41,45,49,53,57,61,65,69,73,77],4.3,-4),[[10,2.4],[72,2.6]],[[10,-.6],[74,1.6]]]},
    signs:{letters:[letter('ANTONOV AIRLINES',20.2,1.35,1.15,'#1b3f86'),letter('UR-82060',62,1.65,1,'#1b3f86'),letter('МРІЯ',12,-1.1,.95,'#1b3f86')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),grey=tone(kit,'#53575a'),dark=tone(kit,'#17191b'),light=tone(kit,'#9da3a5')
      // Hump over the wing and the long fairings of the 28 main wheels
      kit.skin(...kit.rings([[21,.3,.1,3.95],[25,2.2,.8,3.9],[30,3,1.05,3.95],[42,3,1,3.95],[49,1.9,.7,3.9],[55,.2,.1,3.9]],{square:2.4,around:40,fine:4}),true)
      for(const s of both){
        kit.skin(...kit.rings([[21,.15,.3,-2.9],[24,.95,1.2,-2.9],[28,1.15,1.45,-2.9],[45,1.15,1.45,-2.9],[50,.85,1.1,-2.75],[54,.12,.3,-2.4]],{z:s*2.95,square:3,around:36,fine:3}),true)
        for(let i=0;i<8;i++)box(kit,27.2+i*2.35,-3.35,s*4.09,[.05,1.2,.06],tone(kit,'#8b9192'))
        for(const z of [13,20.6,28.4]){
          const [x0]=on(wing225,z,0),y0=z<17.5?3.5-(z-3.5)*.0786:2.4-(z-17.5)*.0936,x=x0-4.4,y=y0-2.35,o={z:s*z,around:44,close:false,fine:3}
          kit.skin(...kit.rings([[x+.02,1.3,1.3,y],[x+.25,1.44,1.44,y],[x+1.2,1.52,1.54,y],[x+2.7,1.48,1.5,y],[x+3.9,1.3,1.32,y]],o),true);kit.skin(...kit.rings([[x+3.3,1,1,y],[x+4.6,.92,.92,y],[x+5.8,.68,.68,y]],{...o,around:32}),true)
          turned(kit,[[x+.25,1.44],[x,1.36],[x+.02,1.26],[x+.3,1.19],[x+1.1,1.18]],{y,z:s*z,material:light,sides:44});turned(kit,[[x+1.12,1.18],[x+1.14,.001]],{y,z:s*z,material:dark,sides:32});turned(kit,[[x+.55,.001],[x+.75,.2],[x+1.1,.36]],{y,z:s*z,material:grey,sides:20})
          for(let i=0;i<22;i++){const q=i/22*TAU,p=(k,a)=>[y+Math.cos(q+a)*k,s*z+Math.sin(q+a)*k];sheet(kit,[[x+.86,...p(.34,0)],[x+.82,...p(1.17,.02)],[x+1.06,...p(1.17,.2)],[x+1.06,...p(.34,.2)]],.015,grey)}
          turned(kit,[[x+3.85,1.29],[x+3.86,1]],{y,z:s*z,material:dark,sides:36});turned(kit,[[x+5.75,.68],[x+5.85,.62],[x+5,.6],[x+4.99,.001]],{y,z:s*z,material:grey,sides:28});turned(kit,[[x+5,.42],[x+6.5,.001]],{y,z:s*z,material:grey,sides:20})
          kit.skin(...kit.rings([[x+.9,.1,.1,y+1.5],[x+2.6,.26,.6,y+1.7],[x+4.6,.3,.95,y+1.55],[x+7.4,.24,.65,y+1.75],[x+10,.04,.12,y+2.2]],{z:s*z,around:20,fine:3}),true)
        }
        for(const z of [6.4,10,16.8,24.4,31]){const x=on(wing225,z,.66)[0],y=(z<17.5?3.5-(z-3.5)*.0786:2.4-(z-17.5)*.0936)-.5;kit.skin(...kit.rings([[x-1.6,.05,.05,y+.1],[x,.22,.34,y-.05],[x+3,.2,.28,y],[x+5,.03,.05,y+.2]],{z:s*z,around:16,fine:3}),true)}
        for(const o of [0,1])ball(kit,1.15,-1.5-o*.5,s*(1.1+o*.1),[.12,.16,.2],colour(kit,'lamp'))
      }
      for(const [x,y] of [[14,4.25],[17.5,4.25],[58,4.25]])strut(kit,[x,y,0],[x+.3,y+.7,0],.6,.07,skin,.3);lamps(kit,[56.8,-.08,44.15],[81.8,3.2,0])
    },
    draw(d){
      lining(d)
      // Blue and yellow bands sweep from the nose along the body and up to the tail
      stripe(d,[[0,-2.6],[8,-2.4],[16,-1.7],[26,-.75],[60,-.55],[70,.6],[74.9,1.5]],.5,'#1f56a8');stripe(d,[[0,-3.1],[8,-2.95],[16,-2.3],[26,-1.35],[60,-1.15],[70,.1],[74.9,1.05]],.42,'#e3b81f')
      panes(d,[[[4.1,2.0],[4.75,2.75],[5.3,2.85],[5.2,2]],[[5.4,2],[5.5,2.9],[6.4,3.1],[6.4,2]],[[6.6,2],[6.6,3.05],[7.5,3.05],[7.5,2]],...row(9.6,18.4,2.75,1.15,.36,.42),...row(52,58,2.6,1.15,.36,.42)])
      for(const c of [d.left,d.right])for(const [y,f] of [[9.9,'#1f56a8'],[8.8,'#e3b81f']]){c.fillStyle=f;c.fillRect(d.X(78.8),d.Y(y),2.6*d.scale,1.1*d.scale)}
    }
  },
  mi8:{
    L:18.2,span:21.3,seed:8,square:2.7,around:60,open:true,round:.1,scale:96,low:-1.9,high:3.4,paint:{top:['#5d6649','#6f6a4a'],pattern:'bands',side:'#5d6649',under:'#8ba3ad',limit:-.62,rise:.6,frame:'#5d6649',cowl:'#5d6649'},
    body:[[1.75,1.2,1.12,0],[2.4,1.25,1.18,0],[5,1.25,1.18,0],[8.2,1.24,1.16,.02],[9.2,1.08,1,.16],[10.2,.72,.7,.42],[11,.45,.46,.62],[13.4,.33,.35,.7],[15.6,.25,.28,.76],[16.6,.12,.18,.8]],
    wing:wing8,fins:[{round:.1,start:.1,s:[[.55,14.9,2.1,0,.04],[.9,15.6,1.5,0,.12],[2.35,17,1.15,0,.12]]}],
    profile:{cuts:[[[2.75,-.95],[2.75,.62],[3.6,.62],[3.6,-.95]],[[8.35,1],[8.6,.2],[9.5,-.7]],[[2.4,.4],[1.9,.4]]],lines:[...rings([4.4,5.4,6.4,7.4,8.3,10.4,11.6,12.8,14,15.2],1.2,-1.1),[[2.4,.72],[10,.8]],[[3.7,-.5],[9.2,-.5]]]},
    windows:[{x:3.18,y:.2,w:.46,h:.46,round:true},{x:4.2,y:.2,w:.46,round:true,n:5,step:.84}],soot:[[5.7,1.45,2.6,.3,.2]],
    signs:{kind:'redRim',body:[9.05,.3,.36],letters:[letter('53',12.1,.68,.52,'#d9b23c')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),grey=tone(kit,'#53575a'),dark=tone(kit,'#17191b')
      kit.cabin({s:[[.02,.2,.2,-.25],[.12,.5,.48,-.22],[.35,.78,.76,-.16],[.75,1,.98,-.09],[1.25,1.13,1.08,-.03],[1.76,1.2,1.12,0]],square:2.6,bars:[0,.1,.19,.25,.31,.4,.5]})
      kit.skin(...kit.rings([[.06,.3,.2,-.52],[.35,.7,.34,-.6],[.9,1,.42,-.66],[1.8,1.2,.48,-.68]],{square:2.6,around:36,close:false,fine:3}));box(kit,1.1,-.5,0,[1.3,.03,1.7],dark)
      for(const s of both)airman(beside(kit,s*.52),{x:1.35,y:-.28,vest:false});for(const s of both)board(beside(kit,s*.5),{x:.72,y:-.02,w:.3,h:.26});box(kit,1.85,0,0,[.03,1.95,1.9],tone(kit,'#6d7a72'))
      // Two gas turbines over the cabin with their inlets in front, the gear under the rotor behind them
      kit.skin(...kit.rings([[2.7,.72,.34,1.42],[3.4,.86,.44,1.44],[5,.9,.5,1.45],[6.6,.86,.52,1.42],[8,.62,.42,1.3],[9.6,.2,.16,1.15],[10.4,.04,.04,1.05]],{square:3,around:44,fine:4}),true)
      for(const s of both){
        turned(kit,[[2.75,.34],[2.32,.33],[2.2,.29],[2.22,.25],[2.7,.22]],{y:1.45,z:s*.42,material:skin,sides:32});turned(kit,[[2.6,.24],[2.62,.001]],{y:1.45,z:s*.42,material:dark});turned(kit,[[2.2,.001],[2.28,.09],[2.6,.13]],{y:1.45,z:s*.42,material:grey,sides:20})
        rod([5.45,1.5,s*.6],[5.75,1.52,s*1.12],.24,grey,20);rod([5.74,1.52,s*1.1],[5.76,1.522,s*1.135],.2,dark,20)
        // Fuel tanks along the cabin
        const l=s>0?3.2:3.6,x=4.35;turned(kit,[[x,.001],[x+.03,.2],[x+.12,.33],[x+.3,.4],[x+l-.3,.4],[x+l-.12,.33],[x+l,.001]],{y:-.72,z:s*1.42,material:skin,sides:32});for(const a of [.8,1.9,2.8])kit.add(new T.TorusGeometry(.405,.018,6,36).rotateY(Math.PI/2).translate(...kit.at(x+a,-.72,s*1.42)),grey)
        // Wheels do not retract
        const w=[6.95,-1.62,s*2.1];rod([6.9,-.35,s*1.2],[6.95,-1.35,s*2.02],.075,grey,14);rod([6.95,-1.3,s*2.02],w,.05,tone(kit,'#9da3a5'),12);rod([6.95,-1.05,s*1.1],w,.05,grey,10);rod([8.2,-1.0,s*.9],w,.045,grey,10);wheel(kit,...w,.43,.24);wheel(kit,1.95,-1.72,s*.16,.3,.14)
        box(kit,.95,.1,s*1.16,[.05,.28,.03],grey)
      }
      rod([2.1,-1.1,0],[1.95,-1.7,0],.07,grey,12);rod([1.95,-1.72,.16],[1.95,-1.72,-.16],.035,grey,8);for(const s of both)rod([14.2,.42,s*.1],[15.1,-.55,0],.035,grey,8);ball(kit,15.12,-.57,0,[.14,.05,.14],grey)
      ball(kit,4.35,1.98,0,[.55,.14,.35],skin);rod([5.9,1.8,0],[5.9,2.5,0],.17,grey,20);for(const a of [.32,-.32])rod([5.9+a,1.9,a*.4],[5.9+a*.9,2.12,a*.35],.03,tone(kit,'#9da3a5'),8);rotor(kit,[5.9,2.62,0],10.65,5,{chord:.52,droop:-.02,hub:1.25})
      rod([17.4,2.2,0],[17.4,2.2,.34],.11,grey,14);rotor(kit,[17.4,2.2,.4],1.95,3,{chord:.27,side:1,hub:.55,tip:'#a8322a'});kit.skin(...kit.rings([[16.95,.05,.1,2.2],[17.25,.17,.2,2.2],[17.65,.14,.16,2.2],[18.12,.03,.05,2.2]],{around:20,fine:3}),true)
      box(kit,9.9,-.12,0,[.9,.16,.44],skin,.24);for(const s of both)rod([.5,.62,s*.5],[-.05,.66,s*.5],.014,grey,6);wires(kit,[[9.2,1.3,.2],[16.15,1.4,0]]);lamps(kit,[3.9,-.2,1.3],[18.14,2.2,0])
    },draw:lining
  },
  mi24:{
    L:17.51,span:17.3,seed:24,square:2.4,around:56,round:.05,tailRound:.05,scale:104,low:-1.8,high:3.3,paint:{top:['#76774f','#4e5b3d'],pattern:'bands',side:'#76774f',under:'#8fb0bd',limit:-.72,rise:.75,frame:'#4e5b3d',cowl:'#5c6644'},
    body:[[.1,.12,.14,-.6],[.35,.33,.32,-.58],[.8,.47,.46,-.5],[1.6,.55,.62,-.36],[2.6,.62,.8,-.2],[3.7,.76,.98,-.02],[5,.85,1.06,.04],[7,.84,1.04,.06],[8.4,.72,.88,.18],[9.6,.5,.6,.4],[11,.36,.42,.52],[13.4,.28,.33,.56],[15,.2,.26,.6],[15.7,.08,.12,.65]],
    holes:[[.85,1.95,-.05,1.2,-.38,.38],[2.3,3.35,.3,1.4,-.42,.42]],wing:wing24,tail:tail24,
    fins:[{round:.12,start:.1,s:[[.5,13.6,2.5,0,.05],[.95,14.5,1.75,0,.14],[2.65,16.3,1.21,0,.14]]},{round:.1,start:.05,s:[[-.35,14.2,.5,0,.08],[.4,13.8,1.1,0,.08]]}],
    plan:join(plan(wing24,[1.3,2,2.7],[.3,.7],[]),plan(tail24,[.8],[.4],[])),
    profile:{cuts:[[[4.15,.85],[4.15,-.88],[5.25,-.88],[5.25,.85],[4.15,.85]],[[4.15,-.05],[5.25,-.05]],[[7.4,-.75],[8.9,-.35]]],lines:[...rings([3.9,6.2,7.2,8.2,9.2,10.2,11.4,12.6,13.6],1,-1),[[4.2,.86],[9,.86]],[[1.2,-.6],[4,-.62]],[[9,.2],[15,.42]]]},
    windows:[{x:4.7,y:.42,w:.62,h:.5},{x:5.6,y:.42,w:.5,h:.5},{x:6.25,y:.42,w:.5,h:.5}],soot:[[6,1.25,2.6,.3,.22],[8.4,.8,3,.4,.12]],
    signs:{kind:'redRim',body:[9.75,.45,.32],letters:[letter('24',3.72,-.12,.5,'#d9b23c')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),grey=tone(kit,'#53575a'),dark=tone(kit,'#17191b'),glass=kit.materials.glass,frame=kit.materials.frame
      // The gunner sits in front, the pilot behind him and higher, each under a dome of his own
      for(const [a,b,w,sill,top,seat] of [[.78,2.05,.44,-.12,.72,-.55],[2.2,3.55,.5,.3,.98,-.1]]){
        for(const q of both)box(kit,(a+b)/2,sill-.2,q*(w-.06),[b-a-.1,.42,.03],tone(kit,'#6d7a72'));box(kit,(a+b)/2,sill-.42,0,[b-a,.03,w*1.7],dark);box(kit,b-.08,sill+.08,0,[.04,.6,w*1.5],tone(kit,'#6d7a72'))
        airman(kit,{x:(a+b)/2+.15,y:seat+.06,vest:false});board(kit,{x:a+.2,y:sill-.02,w:w*.6,h:.24})
        const s=[[a,w*.55,.06,sill-.02],[a+.12,w*.86,(top-sill+.35)*.55,sill],[a+.45,w,top-sill+.27,sill],[b-.4,w,top-sill+.3,sill+.02],[b,w*.86,(top-sill+.3)*.75,sill+.08]],n=20,at=([x,q,h,y],u)=>[x,y+h*Math.sin(u*Math.PI)**.85,q*Math.cos(u*Math.PI)]
        const pos=s.flatMap(r=>Array.from({length:n+1},(_,i)=>kit.at(...at(r,i/n)))).flat(),index=[];for(let k=0;k<s.length-1;k++)for(let i=0;i<n;i++){const o=k*(n+1)+i;index.push(o,o+1,o+n+2,o,o+n+2,o+n+1)}
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();kit.add(g,glass)
        for(const k of [0,1,2,3,4])for(let i=0;i<n;i++)if(k!==2||i%20<21)rod(at(s[k],i/n),at(s[k],(i+1)/n),k===1?.012:.02,frame,6);for(const u of [0,.3,.7,1])for(let k=0;k<4;k++)if(k<1||u===0||u===1||k>2)rod(at(s[k],u),at(s[k+1],u),.018,frame,6)
      }
      // Turret with the machine gun of four barrels, the sights beside it
      ball(kit,.78,-1.0,0,[.3,.22,.27],grey);for(const [y,z] of [[.04,.04],[.04,-.04],[-.04,.04],[-.04,-.04]])rod([.6,-1.04+y,z],[-.0,-1.08+y,z],.017,dark,8);rod([.62,-1.04,0],[.4,-1.06,0],.085,grey,14);kit.muzzles.push({at:kit.at(0,-1.08,0),way:[1,-.03,0],cal:.0127,kind:'mg'})
      kit.skin(...kit.rings([[.95,.1,.1,-.95],[1.15,.17,.17,-.95],[1.9,.17,.18,-.95],[2.4,.05,.06,-.9]],{z:.36,around:20,fine:3}),true);ball(kit,1.0,-.95,.36,[.08,.11,.11],glass);ball(kit,1.1,-.95,-.34,[.22,.15,.15],skin);rod([1.1,-.32,-.42],[-.0,-.32,-.52],.018,grey,8);for(const o of [.15,.4])rod([o,-.45,-.5],[o,-.19,-.5],.012,grey,6)
      kit.skin(...kit.rings([[3.35,.5,.2,1.2],[4,.74,.42,1.22],[5.4,.78,.52,1.25],[6.6,.7,.52,1.22],[8,.46,.36,1.12],[9.6,.12,.12,.95],[10.2,.03,.03,.9]],{square:2.8,around:44,fine:4}),true)
      for(const s of both){
        turned(kit,[[3.8,.3],[3.4,.3],[3.3,.26],[3.32,.22],[3.75,.2]],{y:1.3,z:s*.4,material:skin,sides:28});turned(kit,[[3.65,.21],[3.67,.001]],{y:1.3,z:s*.4,material:dark});ball(kit,3.3,1.3,s*.4,[.22,.19,.19],skin)
        rod([5.9,1.28,s*.5],[6.2,1.28,s*.98],.23,grey,20);rod([6.19,1.28,s*.97],[6.21,1.28,s*1.0],.19,dark,20)
        for(const z of [1.55,2.35])pod(kit,6.35,-.19-.253*(z-.8),s*z,1.75,.25)
        // Guided missiles on their rails at the tips of the wings
        rod([6.95,-.42,s*3.18],[7.1,-1.05,s*3.12],.05,skin,10);for(const o of both){const z=s*3.12+o*.17,y=-1.05;rod([6.55,y,z],[7.75,y,z],.03,grey,8);turned(kit,[[6.5,.001],[6.58,.05],[6.72,.075],[7.5,.075],[7.62,.05]],{y:y-.11,z,material:tone(kit,'#8f9782'),sides:16});for(let i=0;i<4;i++){const q=i*Math.PI/2+.785,p=k=>[y-.11+Math.sin(q)*k,z+Math.cos(q)*k];sheet(kit,[[7.2,...p(.06)],[7.35,...p(.22)],[7.6,...p(.22)],[7.6,...p(.06)]],.012,tone(kit,'#8f9782'))}}
        ball(kit,7.75,-.66,s*.62,[.62,.22,.25],skin)
      }
      rod([5.35,1.6,0],[5.35,2.3,0],.14,grey,20);for(const a of [.3,-.3])rod([5.35+a,1.7,a*.4],[5.35+a*.9,1.98,a*.35],.028,tone(kit,'#9da3a5'),8);rotor(kit,[5.35,2.4,0],8.65,5,{chord:.58,droop:-.02,hub:1.1})
      rod([16.7,2.45,0],[16.7,2.45,-.3],.11,grey,14);rotor(kit,[16.7,2.45,-.36],1.95,3,{chord:.29,side:-1,hub:.55,tip:'#a8322a'});kit.skin(...kit.rings([[16.25,.05,.1,2.45],[16.55,.17,.2,2.45],[17.05,.14,.15,2.45],[17.42,.03,.05,2.45]],{around:20,fine:3}),true)
      rod([14.4,-.35,0],[15.3,-.72,0],.04,grey,8);rod([.62,-.28,.36],[-.0,-.26,.4],.014,grey,6);for(const o of [.12,.3])box(kit,o,-.26,.38,[.02,.16,.16],grey);wires(kit,[[9.6,1.1,0],[15.6,1.95,0]]);lamps(kit,[7.3,-.4,3.24],[17.44,2.45,0])
    },draw:lining
  }
}
