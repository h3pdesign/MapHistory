import * as T from 'three'
import {ball,bomb,box,canopy,colour,lamps,lining,sheet,strut,turned,wheel} from '../../navalPlaneParts.js'
import {both,cockpit,greens,nacelle,nozzle,plan} from './jets.js'

// Forms of German aircraft that were begun or only drawn, see src/planes/more/index.js. They show what the plans wanted.
const TAU=2*Math.PI,rings=(xs,top,low)=>xs.map(x=>[[x,top],[x,low]]),pale=more=>({top:['#8f9a94'],side:'#8f9a94',under:'#a7b1b2',limit:-.2,frame:'#5f6964',cowl:'#8f9a94',...more})
/** The open front of a jet or ramjet at x, w wide and h high. */
function inlet(kit,x,y,w,h,deep=.8){const g=new T.LatheGeometry([[x+.1,w*.97],[x+.02,w*.96],[x,w*.9],[x+.05,w*.82],[x+deep,w*.7],[x+deep+.01,.001]].map(([a,r])=>new T.Vector2(r,-a)),44);g.rotateZ(-Math.PI/2).scale(1,h/w,1).translate(...kit.at(0,y,0));kit.add(g,colour(kit,'crank'))}
const wing183=[[0,1.75,3.0,.12,.12],[.62,2.1,2.75,.13,.12],[5,5.75,1.2,.3,.09]],tail183=[[0,6.95,1.32,2.42,.1],[1.95,8.42,.76,2.52,.08]]
const wing13=[[0,1.0,5.3,0,.13],[.55,1.55,4.75,0,.13],[3,5.1,1.2,.0,.08]]
const wing132=[[0,3.1,2.0,.05,.14],[.45,3.12,1.9,.05,.14],[3.6,3.62,1.05,.22,.11]],tail132=[[0,7.5,1.15,.22,.09],[1.42,7.65,.82,.5,.08]]
const wingS=[[0,10.6,9.0,-.75,.05],[1.8,12.2,7.3,-.75,.05],[7.5,17.6,1.9,-.62,.04]],tailS=[[0,23.2,4.2,.1,.05],[3.3,25.4,2.0,.42,.05]]
const wing18=[[0,.4,13.4,0,.15],[2.4,1.7,10.9,.02,.15],[20.05,14.6,3.1,.55,.1]]
const finsT=[[.25,6.9,1.75,0,.07],[1.45,7.75,1.15,0,.07]]
export const wonders={
  ta183:{
    L:9.2,span:10,seed:183,square:2.05,around:60,open:true,round:.2,tailRound:.12,scale:160,low:-1.4,high:3,paint:greens({limit:-.15,rise:.1}),
    body:[[.1,.42,.44,-.05],[.5,.52,.56,-.02],[1.2,.6,.72,.02],[2,.65,.8,.05],[3,.66,.8,.05],[4,.6,.72,.05],[5,.48,.56,.03],[5.9,.36,.42,0],[6.35,.29,.32,-.02]],
    holes:[[1.55,2.55,.62,2,-.32,.32]],wing:wing183,tail:tail183,
    fins:[{round:.1,start:.1,s:[[.55,3.35,3.1,0,.05],[1.0,4.25,2.9,0,.08],[2.45,6.85,1.5,0,.09]]}],
    plan:both(plan(wing183,[1.2,2,2.8,3.6,4.4],[.14,.5],[[1.0,2.9,.76],[2.95,4.8,.74]]),plan(tail183,[.7,1.3],[.4],[[.12,1.85,.66]])),
    profile:{cuts:[[[8.05,2.3],[6.2,.75]],[[.62,.6],[.62,-.6]],[[3.3,.35],[4.6,.3],[4.6,-.35],[3.3,-.4],[3.3,.35]]],lines:[...rings([1.2,2.8,3.9,5.1,5.7],.8,-.75),[[.7,-.05],[6,.05]]]},
    signs:{kind:'cross',wing:[3.4,.45,.42],letters:[]},
    extra(kit){
      const {rod}=kit,{black,steel}=kit.materials,metal=colour(kit,'metal'),crank=colour(kit,'crank')
      inlet(kit,.05,-.05,.44,.46,1.2);turned(kit,[[1.15,.001],[1.2,.09],[1.3,.16]],{y:-.05,material:metal})
      cockpit(kit,{a:1.56,b:2.54,w:.31,sill:.67,ends:[.76,.84],floor:.05,seat:[2.12,.2],glass:{square:2.2,s:[[1.2,.18,.04,.68],[1.45,.31,.28,.64],[1.75,.345,.47,.63],[2.15,.35,.54,.63],[2.5,.32,.47,.65],[2.9,.2,.26,.72],[3.2,.05,.05,.84]],bars:[],hoops:[1,3,5]}})
      // Four cannon around the air intake
      for(const s of [1,-1])for(const [y,z] of [[.3,.34],[-.36,.36]]){rod([1.0,y,s*z],[.42,y,s*z],.03,black,12);kit.muzzles.push({at:kit.at(.42,y,s*z),way:[1,0,0],cal:.03,kind:'burst'})}
      turned(kit,[[6.3,.3],[6.52,.26],[6.3,.245],[5.9,.23],[5.88,.001]],{y:-.02,material:crank,sides:36});turned(kit,[[5.95,.15],[6.2,.13],[6.6,.001]],{y:-.02,material:colour(kit,'fins')})
      rod([5.4,.2,-4.6],[4.9,.2,-4.6],.012,metal,8);strut(kit,[4.0,.7,0],[4.1,.95,0],.08,.02,steel,.05);lamps(kit,[6.0,.31,4.96],[8.35,2.42,0])
    },draw:lining
  },
  p13a:{
    L:6.7,span:6,seed:13,square:2.5,around:56,open:true,round:.12,scale:200,low:-1.1,high:3,paint:greens({top:['#59624c'],side:'#59624c',cowl:'#59624c',mottle:undefined,pattern:undefined,limit:-.1}),
    body:[[.06,.46,.3,-.02],[.5,.56,.4,-.02],[1.4,.66,.5,0],[2.6,.7,.54,.01],[4,.7,.5,.01],[5.2,.72,.38,.01],[6.1,.76,.24,.01],[6.35,.77,.2,.01]],
    wing:wing13,fins:[{round:.15,start:.05,s:[[.3,1.2,5.2,0,.1],[.7,1.95,4.55,0,.13],[2.55,5.15,1.55,0,.08]]}],
    plan:plan(wing13,[.9,1.4,1.9,2.4],[.2,.55],[[.85,2.85,.8]]),
    profile:{cuts:[[[6.05,2.4],[6.05,.45]],[[.6,.3],[.6,-.35]]],lines:[...rings([1.4,3.2,4.6,5.6],.5,-.45),[[2.6,.8],[6.4,.8]],[[3.6,1.4],[6.4,1.4]]]},
    signs:{kind:'cross',wing:[1.7,.55,.34],body:[4.9,1.05,.26],letters:[]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,metal=colour(kit,'metal'),crank=colour(kit,'crank'),skin=colour(kit,'skin')
      inlet(kit,.02,-.02,.47,.31,1.0)
      // The basket of coal behind the intake
      const g=new T.CylinderGeometry(.3,.3,.05,28).rotateZ(Math.PI/2).scale(1,.66,1).translate(...kit.at(.95,-.02,0));kit.add(g,black);for(let i=-2;i<=2;i++)rod([.9,-.2,i*.1],[.9,.16,i*.1],.007,metal,6)
      // The pilot sat in the foot of the great fin
      canopy(kit,{square:2.1,s:[[1.0,.1,.04,.46],[1.35,.2,.24,.44],[1.8,.24,.46,.46],[2.3,.23,.62,.5],[2.75,.17,.66,.62],[3.05,.08,.5,.85]],bars:[.25,.75],hoops:[1,2,3,4],frame:.012});ball(kit,2.2,.78,0,[.11,.13,.1],colour(kit,'leather'));box(kit,2.3,.5,0,[.24,.4,.3],colour(kit,'suit'),.15)
      box(kit,6.42,.1,0,[.2,.03,1.45],crank,.12);box(kit,6.42,-.09,0,[.2,.03,1.45],crank,-.12);box(kit,6.2,.0,0,[.02,.24,1.3],black)
      // Skid
      kit.skin(...kit.rings([[1.6,.03,.02,-.62],[1.9,.1,.05,-.64],[3.4,.11,.05,-.64],[3.9,.03,.02,-.6]],{square:3,around:20,fine:3}),true);for(const x of [2.1,3.3])strut(kit,[x,-.45,0],[x+.05,-.6,0],.12,.03,skin,.1);wheel(kit,5.3,-.42,0,.12,.07)
      lamps(kit,[5.4,.02,2.98],[6.6,2.35,0])
    },draw:lining
  },
  hs132:{
    L:8.9,span:7.2,seed:132,square:2.1,around:56,open:true,round:.15,tailRound:.06,scale:175,low:-1.4,high:2,paint:greens({limit:-.1,rise:.12}),
    body:[[1.35,.44,.44,-.05],[1.9,.47,.49,-.03],[2.7,.49,.53,0],[3.8,.48,.52,.02],[5,.42,.45,.05],[6.2,.33,.35,.1],[7.4,.22,.24,.15],[8.3,.12,.14,.18],[8.8,.04,.05,.2]],
    wing:wing132,tail:tail132,
    fins:[{z:1.42,round:.18,start:.15,s:[[-.15,7.85,.6,0,.08],[.35,7.55,1.05,0,.09],[.75,7.62,.92,0,.09],[1.2,7.85,.6,0,.09]]}],
    plan:both(plan(wing132,[.9,1.6,2.3,3],[.14,.5],[[.6,1.8,.76],[1.85,3.4,.75]]),plan(tail132,[.6],[.35],[[.2,1.25,.66]])),
    profile:{cuts:[[[8.3,1.15],[8.3,-.1]],[[4.9,-.05],[5.9,0],[5.9,-.3],[4.9,-.38],[4.9,-.05]]],lines:[...rings([2,3,4,5,6,7],.6,-.6),[[1.5,.0],[8.2,.17]]]},
    signs:{kind:'cross',wing:[2.2,.45,.36],body:[6.1,.12,.23],letters:[]},
    extra(kit){
      const {rod}=kit,{steel}=kit.materials,metal=colour(kit,'metal'),suit=colour(kit,'suit'),leather=colour(kit,'leather')
      // The pilot lay on the belly behind a round nose of glass, so that he could stand a steep dive
      kit.cabin({s:[[.0,.03,.03,-.13],[.08,.13,.13,-.125],[.3,.26,.26,-.11],[.65,.37,.37,-.08],[1.0,.42,.42,-.06],[1.36,.44,.44,-.05]],square:2.1,bars:[.12,.38,.62,.88],hoops:true})
      ball(kit,.62,.0,0,[.14,.13,.11],leather);ball(kit,.53,-.02,0,[.07,.09,.08],colour(kit,'face'));kit.add(new T.CapsuleGeometry(.17,.75,6,16).rotateZ(Math.PI/2+.06).translate(...kit.at(1.25,-.08,0)),suit);for(const s of [1,-1])rod([.95,-.05,s*.2],[.55,-.25,s*.17],.05,suit,10);box(kit,1.2,-.27,0,[1.1,.04,.42],colour(kit,'zinc'));box(kit,.42,-.27,0,[.05,.12,.3],kit.materials.dark)
      nacelle(kit,{x:3.15,y:1.02,l:3.6,r:.42});kit.skin(...kit.rings([[3.1,.05,.1,.5],[3.4,.2,.22,.5],[4.2,.27,.24,.5],[5.4,.2,.22,.5],[6.6,.03,.08,.42]],{around:28,square:2.6,fine:3}),true)
      bomb(kit,{x:3.0,y:-.66,l:2.0,r:.235});for(const x of [3.6,4.2])rod([x,-.45,0],[x,-.6,0],.02,steel,8)
      rod([3.75,.21,-3.0],[3.2,.21,-3.0],.012,metal,8);lamps(kit,[3.95,.23,3.58],[8.84,.2,0])
    },draw:lining
  },
  triebfluegel:{
    L:9.15,span:11.5,lift:4.4,seed:1944,square:2,around:60,round:.05,tailRound:.2,scale:150,low:-2.3,high:2.6,paint:pale(),
    body:[[.02,.03,.03,0],[.2,.17,.17,0],[.6,.36,.36,0],[1.3,.6,.6,0],[2.2,.76,.76,0],[3.2,.8,.8,0],[4.4,.77,.77,0],[5.8,.62,.62,0],[7.2,.42,.42,0],[8.4,.22,.22,0],[9.05,.1,.1,0]],
    holes:[[1.0,1.95,.4,2,-.3,.3]],wing:finsT.map(([z,x,d,,t])=>[z,x,d,0,t]),
    fins:[{round:.2,start:.05,s:finsT.map(r=>[...r])},{round:.05,start:.2,s:[[-1.45,7.75,1.15,0,.07],[-.25,6.9,1.75,0,.07]]}],
    plan:plan([[0,6.8,1.9],[1.45,7.75,1.15]],[.5,1],[.4],[[.35,1.35,.68]]),
    profile:{cuts:[[[8.55,1.3],[8.25,.4]]],lines:rings([.62,2.25,3.0,3.9,5,6.1,7.2],.9,-.9)},
    signs:{kind:'cross',body:[5.4,.1,.24],letters:[]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,metal=colour(kit,'metal'),crank=colour(kit,'crank'),skin=colour(kit,'cowl'),red=colour(kit,'red')
      cockpit(kit,{a:1.01,b:1.94,w:.3,sill:.46,ends:[.52,.62],floor:-.2,seat:[1.5,.0],glass:{square:2.2,s:[[.7,.16,.04,.4],[.95,.3,.28,.38],[1.25,.34,.46,.42],[1.6,.34,.5,.46],[1.95,.31,.42,.52],[2.35,.18,.2,.66],[2.6,.05,.04,.76]],bars:[],hoops:[1,2,4]}})
      for(const s of [1,-1])for(const y of [.12,-.16]){rod([.95,y,s*.5],[.35,y,s*.42],y>0?.028:.018,black,12);kit.muzzles.push({at:kit.at(.35,y,s*.42),way:[1,0,0],cal:y>0?.03:.02,kind:'burst'})}
      // The ring of three wings that turned around the body, a ramjet at each tip
      const stand=new T.Group(),spin=new T.Group(),put=(g,m)=>{const mesh=new T.Mesh(kit.own(g.rotateZ(-Math.PI/2)),m);mesh.castShadow=mesh.receiveShadow=true;spin.add(mesh)}
      put(new T.CylinderGeometry(.83,.83,.7,60,1,true),crank);for(const y of [-.36,.36])put(new T.TorusGeometry(.825,.025,8,60).rotateX(Math.PI/2).translate(0,y,0),metal)
      const pitch=k=>1.05-.7*k,section=(r,c,h,a)=>[[0,.5],[.3,.32],[.5,0],[.3,-.5],[0,-.62],[-.3,-.42],[-.5,0],[-.3,.3]].map(([u,v])=>[r,u*c*Math.sin(a)+v*h*Math.cos(a),u*c*Math.cos(a)-v*h*Math.sin(a)])
      const wing=()=>{const p=[],ix=[];for(let i=0;i<=8;i++){const k=i/8;p.push(...section(.78+k*4.75,1.15-.45*k,.17-.09*k,pitch(k)))}for(let r=0;r<8;r++)for(let i=0;i<8;i++){const a=r*8+i,b=r*8+(i+1)%8;ix.push(a,b,a+8,b,b+8,a+8)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setIndex(ix);g.computeVertexNormals();return g}
      const jet=(rows,y=0)=>new T.LatheGeometry(rows.map(([a,r])=>new T.Vector2(r,a)),30).rotateX(Math.PI/2-pitch(1)).translate(5.41,y,0)
      for(let i=0;i<3;i++){
        const q=i/3*TAU+.35,turn=g=>g.rotateY(q)
        put(turn(wing()),colour(kit,'skin'));put(turn(jet([[.86,.21],[.8,.25],[.3,.335],[-.3,.335],[-.8,.27],[-.86,.25]])),skin);put(turn(jet([[.86,.21],[.6,.2],[.45,.19],[.44,.001]])),black);put(turn(jet([[-.86,.25],[-.5,.24],[-.49,.001]])),black);put(turn(jet([[.95,.001],[.75,.07],[.5,.11]])),metal);put(turn(jet([[-.42,.338],[-.48,.338]])),red)
      }
      stand.position.set(...kit.at(3.45,0,0));spin.userData.spin=1;stand.add(spin);kit.group.add(stand);kit.props.push(spin)
      // One large wheel at the end of the body and a small one on each fin, on which it was to stand upright
      wheel(kit,9.0,0,0,.24,.17);for(const [y,z] of [[1.42,0],[-1.42,0],[0,1.42],[0,-1.42]]){rod([8.5,y,z],[8.95,y,z],.035,metal,10);wheel(kit,8.98,y,z,.15,.09)}
    },draw:lining
  },
  silbervogel:{
    L:28,span:15,seed:28,square:3.2,around:64,open:true,round:.15,tailRound:.1,scale:62,low:-2.6,high:3.6,paint:{top:['#5c6164'],side:'#5c6164',under:'#4a4e51',frame:'#33383a',cowl:'#5c6164',limit:-.62,metal:true},
    body:[[.03,.04,.03,-.62],[.8,.3,.2,-.5],[2.5,.75,.52,-.28],[5,1.25,.86,.02],[8,1.6,1.1,.22],[12,1.8,1.2,.3],[17,1.8,1.2,.3],[21,1.72,1.16,.28],[25,1.6,1.08,.26],[27.4,1.5,1.02,.25]],
    wing:wingS,tail:tailS,fins:[{z:3.3,round:.15,start:.1,s:[[-.75,25.5,1.9,0,.05],[.4,25.0,2.6,0,.06],[1.9,26.0,1.6,0,.05]]}],
    plan:both(plan(wingS,[2.6,3.6,4.8,6],[.3,.6],[[2.4,6.9,.82]]),plan(tailS,[2.0,2.7],[.4],[[1.9,3.2,.66]])),
    profile:{lines:[...rings([2.5,5,7.6,10.4,13.4,16.4,19.4,22.4,25],1.6,-1),[[4,-.3],[27,-.3]],[[9,.75],[27,.75]]]},
    signs:{kind:'cross',wing:[4.4,.5,.7],letters:[]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,crank=colour(kit,'crank'),skin=colour(kit,'cowl')
      // Hardly any windows: slits in front, and a cap over the pilot for the landing
      for(const s of [1,-1]){box(kit,4.9,.62,s*.58,[.5,.14,.05],kit.materials.glass,-.2,s*.6)}
      kit.skin(...kit.rings([[4.7,.06,.04,.72],[5.4,.3,.3,.86],[6.4,.4,.4,1.02],[7.8,.34,.32,1.16],[9.2,.08,.05,1.3]],{square:2.2,around:28,fine:4}),true);for(const s of [1,-1])box(kit,5.75,1.12,s*.2,[.32,.13,.04],kit.materials.glass,-.3,s*.8)
      // The great engine of 100 t thrust with two small ones beside it, and the hatches of tanks and bomb bay
      box(kit,27.42,.25,0,[.04,1.9,2.8],black);nozzle(kit,28,.25,.72);kit.add(new T.CylinderGeometry(.3,.45,.7,32).rotateZ(-Math.PI/2).translate(...kit.at(27.6,.25,0)),crank);for(const s of [1,-1]){nozzle(kit,27.75,.25,.22,s*1.12);kit.add(new T.CylinderGeometry(.1,.13,.4,18).rotateZ(-Math.PI/2).translate(...kit.at(27.5,.25,s*1.12)),crank)}
      for(const [a,b] of [[12.2,15.2],[16.4,18.6]])for(const z of [-.62,.62])rod([a,-.885,z],[b,-.885,z],.02,black,6)
      box(kit,13.6,-.9,0,[2.6,.03,1.2],skin)
      lamps(kit,[18.6,-.6,7.45],[27.3,1.3,0])
    },draw:lining
  },
  ho18:{
    L:19,span:40.1,seed:18,square:2.2,around:56,round:.9,scale:46,low:-2.2,high:2.6,paint:greens({top:['#4d5647'],pattern:undefined,mottle:undefined,side:'#4d5647',cowl:'#4d5647',limit:-.3}),
    body:[[.02,.05,.05,0],[.3,.35,.3,0],[1,.8,.68,.02],[2.2,1.15,1.0,.06],[4,1.3,1.18,.08],[6.5,1.25,1.1,.08],[9,1.0,.8,.06],[12,.6,.42,.04],[14.5,.2,.14,.02],[15,.03,.03,.02]],
    holes:[],wing:wing18,fins:[],
    plan:plan(wing18,[3,5,7,9,11,13,15,17],[.12,.32,.55],[[3.4,8.8,.84],[9.0,13.8,.82],[14,19,.78]]),
    profile:{lines:rings([1,2.6,4.6,7,9.4],1.4,-1.3)},signs:{kind:'cross',wing:[12.5,.45,1.0],letters:[]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,metal=colour(kit,'metal'),crank=colour(kit,'crank'),fins=colour(kit,'fins')
      canopy(kit,{square:2.2,s:[[.7,.1,.05,.5],[1.1,.45,.34,.55],[1.8,.62,.62,.62],[2.8,.64,.7,.68],[3.8,.5,.5,.78],[4.6,.12,.1,1.0]],bars:[.15,.35,.65,.85],hoops:[1,2,3,4],frame:.03});for(const [x,z] of [[1.75,.25],[2.7,-.2]]){ball(kit,x,1.0,z,[.12,.14,.11],colour(kit,'leather'));box(kit,x+.08,.7,z,[.25,.4,.4],colour(kit,'suit'))}
      // Six jets side by side in the wing: slits in its front edge, nozzles on its back
      for(const s of [1,-1])for(let i=0;i<3;i++){
        const z=s*(2.15+i*1.15),x0=1.5+i*.92,x1=9.4
        kit.add(new T.CylinderGeometry(.4,.4,.5,32,1,true).rotateZ(Math.PI/2).translate(...kit.at(x0+.35,.1,z)),crank);kit.add(new T.CylinderGeometry(.36,.36,.02,28).rotateZ(Math.PI/2).translate(...kit.at(x0+.42,.1,z)),black);turned(kit,[[x0+.18,.001],[x0+.26,.09],[x0+.42,.15]],{y:.1,z,material:metal,sides:18})
        kit.skin(...kit.rings([[6.0,.05,.03,.72],[6.8,.36,.24,.7],[8.0,.44,.4,.55],[9.0,.42,.41,.45],[x1,.36,.36,.42]],{z,around:28,close:false,fine:4}),true)
        turned(kit,[[x1-.03,.36],[x1+.28,.3],[x1-.1,.29],[x1-.3,.001]],{y:.42,z,material:crank,sides:28});turned(kit,[[x1-.25,.18],[x1+.05,.15],[x1+.42,.001]],{y:.42,z,material:fins,sides:20});sheet(kit,[[x1+.3,.2,z-.4],[x1+.3,.2,z+.4],[x1+2.0,.08,z+.35],[x1+2.0,.08,z-.35]],.03,crank)
      }
      for(const z of [-.7,.7])rod([4.2,-1.02,z],[8.8,-.8,z],.025,black,6)
      rod([15.4,.52,-18.6],[14.2,.52,-18.6],.03,metal,8);lamps(kit,[15.4,.56,19.95],[14.9,.05,0])
    },draw:lining
  }
}
