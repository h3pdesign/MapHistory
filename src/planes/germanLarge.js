import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,flexible,gills,lamps,lining,radial,strut,tub,wheel,wires} from '../navalPlaneParts.js'

const both=[1,-1],twice=list=>[...list,...list],steps=(from,n,by)=>Array.from({length:n},(_,i)=>from+i*by)
/** A cowling or another round part in a plain paint, its rows as those of a body. */
const shell=(kit,rows,material,more)=>kit.add(kit.solid(...kit.rings(rows,{around:40,fine:3,...more})),material)
/** A machine gun from its mount to its muzzle. */
function gun(kit,a,b,r=.014,kind='mg'){
  const p=k=>a.map((v,i)=>v+(b[i]-v)*k),l=Math.hypot(...a.map((v,i)=>v-b[i])),way=a.map((v,i)=>(b[i]-v)/l)
  kit.rod(a,p(.4),r*2.2,kit.materials.black,10);kit.rod(p(.4),b,r,kit.materials.steel,10);for(let i=0;i<4;i++)kit.rod(p(.46+i*.1),p(.5+i*.1),r*1.5,kit.materials.black,10)
  kit.muzzles.push({at:kit.at(...b),way:[-way[0],way[1],way[2]],cal:r>.02?.02:.0079,kind})
}
/** Two pilots side by side with their instruments and wheels. */
function pilots(kit,{x,y,z,far=.6,w=.62,cap='#22262b'}){
  board(kit,{x:x-far,y:y+.42,w,h:.32,stick:false})
  for(const s of both){const k=beside(kit,s*z);airman(k,{x,y,vest:false,cap});k.rod([x-.42,y-.2,0],[x-.38,y+.24,0],.018,kit.materials.black,8);k.rod([x-.38,y+.24,-.13],[x-.38,y+.24,.13],.016,kit.materials.black,8)}
}
/** The registration on both wings, above and below. */
function onWings({top,below,X,Z,scale},text,x,z,h,colour='#16181a'){
  for(const [c,m] of [[top,[0,1,1,0]],[below,[0,-1,1,0]]])for(const s of both){
    c.save();c.setTransform(...m,X(x),Z(s*z));c.fillStyle=colour;c.font=`bold ${h*scale*1.36}px "Arial Narrow","Liberation Sans Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()
  }
}

// Fine models of the larger German aircraft. See src/planes/index.js.
export const germanBombers={
  he111:{
    L:16.5,span:22.5,square:2.2,around:56,open:true,seed:127,round:1.1,tailRound:.35,scale:88,low:-1.7,high:3.3,paint:{top:['#3f4a3d','#343d33'],under:'#8fa9b5',pattern:'splinter',limit:.1,rise:.1,frame:'#3f4a3d',cowl:'#3f4a3d',spinner:'#2f3a30'},
    body:[[1.9,.85,1.06,.36],[2.65,.89,1.19,.36],[4,.9,1.24,.36],[6,.9,1.2,.3],[8,.86,1.13,.2],[10,.79,.93,.14],[12,.64,.67,.1],[13.6,.48,.45,.08],[15,.27,.26,.07],[16,.12,.13,.08],[16.45,.05,.07,.09]],
    holes:[[1.85,2.65,.85,2,-1,1],[4.72,5.9,1.2,2,-.5,.5]],
    wing:[[0,2.1,6,-.4,.15],[.9,2.1,5.3,-.4,.16],[1.25,2.1,4.65,-.4,.17],[1.65,2.1,4.42,-.4,.18],[2.2,2.1,4.6,-.4,.17],[2.75,2.1,4.9,-.39,.16],[3.3,2.13,4.98,-.34,.16],[11.25,4.15,2.3,.6,.1]],
    tail:[[0,13.3,3.05,.08,.09],[.6,13.47,2.88,.08,.09],[1.6,13.6,2.68,.08,.09],[2.6,13.9,2.15,.08,.09],[3.4,14.3,1.42,.08,.09],[4.12,14.75,.6,.08,.09]],
    fins:[{round:.25,s:[[.2,13.3,2.3,0,.06],[.55,13.72,2.75,0,.08],[1,13.93,2.47,0,.08],[2,14.3,1.92,0,.08],[2.5,14.62,1.38,0,.08],[2.98,15,.62,0,.08]]}],engines:[],
    plan:{cuts:[[[6.1,1.25],[6.18,5.65],[6.98,5.65]],[[6.38,5.7],[6.35,10.6]],[[15.28,.3],[15.28,4.1]]],lines:[[[3,1],[5,10.8]],[[5,1],[5.7,10.8]],[[2.1,3.3],[7.1,3.3]],...steps(4.6,5,1.3).map(z=>[[2.15+(z-3.3)*.254,z],[6.9,z]])],
      ribs:[[[6.4,6.95,5.8],[6.4,6.7,10.4],14],[[15.3,16.3,.5],[15.3,15.7,3.7],12]]},
    profile:{cuts:[[[15.42,.25],[15.42,2.95]],[[16.02,2.05],[16.18,.5]]],lines:[...[3.3,4.4,6.2,7.7,9,10.4,11.8,13.2].map(x=>[[x,1.7],[x,-.95]]),[[2.7,1],[13.6,.35]],[[2,.3],[16,.1]],[[2,-.45],[13,-.2]]],ribs:[[[15.45,16.4,.7],[15.45,16,2.7],11]]},
    windows:[...[3.5,4.3,6.45].map(x=>({x,y:.68,w:.44,h:.26})),{x:7.3,y:.62,w:.46,h:.28}],soot:[[2,-.5,3,.3,.1]],
    signs:{kind:'cross',wing:[7.6,.45,.78],body:[11.2,.14,.46],letters:[{text:'1H',x:9.8,y:.14,h:.62,colour:'#1b1d1f'},{text:'GS',x:12.7,y:.12,h:.5,colour:'#1b1d1f'}]},
    extra(kit){
      const {rod}=kit,dark=kit.materials.dark,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under'),frame=kit.materials.frame,bola=[[5.9,.1,.05,-.86],[6.7,.4,.3,-1.02],[7.9,.42,.34,-1.04]]
      // The glazed nose, which lies to starboard so that the pilot sees past the gunner
      const nose=[[0,.05,.06,.25],[.1,.23,.26,.3],[.35,.42,.42,.36],[.87,.63,.71,.355],[1.35,.76,.92,.35],[1.9,.85,1.06,.36]],off=x=>.2*(1-Math.min(1,x/1.9))**1.4,on=([x,w,h,y],u)=>{const q=u*Math.PI*2,m=Math.sin(q),c=Math.cos(q),e=2/2.2;return [x,y+h*Math.sign(m)*Math.abs(m)**e,off(x)+w*Math.sign(c)*Math.abs(c)**e]}
      const [p,index]=kit.rings(nose,{square:2.2,around:36,fine:4});kit.add(kit.solid(p.map(([x,y,z])=>[x,y,z+off(x)]),index),kit.materials.glass)
      for(const u of [0,.09,.17,.25,.33,.41,.5,.62,.75,.88])for(let i=1;i<5;i++)rod(on(nose[i],u),on(nose[i+1],u),.016,frame,6)
      for(const row of nose.slice(1))for(const i of steps(0,30,1))rod(on(row,i/30),on(row,(i+1)/30),.018,frame,6)
      box(kit,1.68,-.35,0,[.7,.04,.9],colour(kit,'zinc'));box(kit,2.62,.2,0,[.04,1.7,1.45],colour(kit,'zinc'))
      const pilot=beside(kit,-.38);airman(pilot,{x:2.15,y:.1});board(beside(kit,-.36),{x:1.42,y:.42,w:.3,h:.26});airman(beside(kit,.42),{x:1.9,y:-.2,cap:'#3b3f3a'})
      gun(kit,[.5,.12,.2],[-.32,.05,.2])
      canopy(kit,{s:[[1.9,.79,.58,.84],[2.65,.84,.72,.84]],square:2.2,bars:[.15,.3,.44,.56,.7,.85],frame:.016})
      // Gun positions on the back and in the tub below
      tub(kit,[4.7,5.88,.48,1.38,.35]);airman(kit,{x:5.15,y:.8,way:-1,seat:false});flexible(kit,{x:5.75,y:1.72,guns:1,rise:.12,long:.95,cal:.0079,ring:0})
      canopy(kit,{s:[[4.4,.2,.04,1.5],[4.75,.52,.36,1.4],[5.1,.58,.5,1.37],[5.65,.58,.52,1.36],[5.95,.5,.28,1.36]],square:2.6,bars:[.2,.5,.8]})
      kit.skin(...kit.rings(bola,{square:3,around:32,fine:5}),true);kit.cabin({s:[[7.9,.42,.34,-1.04],[8.05,.38,.31,-1.02],[8.35,.2,.16,-.92]],square:3,bars:[.05,.25,.45,.6,.75,.9]})
      for(const s of both)for(const x of steps(6.92,4,.25))box(kit,x,-1.0,s*.4,[.19,.16,.07],dark)
      gun(kit,[8,-1.08,.05],[8.75,-1.25,.05]);for(const s of both)gun(kit,[7.32,.6,s*.8],[7.75,.56,s*1.35])
      for(const s of both){
        const z=s*2.78,k=beside(kit,z)
        kit.skin(...kit.rings([[.62,.33,.38,-.35],[1,.45,.53,-.32],[1.6,.5,.61,-.27],[2.3,.5,.62,-.28],[3,.38,.54,-.28],[3.8,.06,.3,-.2]],{z,square:2.4,around:36,close:'tail',fine:4}),true)
        kit.skin(...kit.rings([[2.6,.4,.38,-.92],[3.5,.46,.47,-.92],[4.5,.4,.44,-.82],[5.7,.04,.1,-.6]],{z,square:2.6,around:32,close:'tail',fine:4}),true)
        // The bath of the radiator under the engine, its flap, and the scoop of the supercharger
        kit.skin(...kit.rings([[1.95,.36,.32,-1.05],[2.1,.41,.35,-1.03],[2.7,.43,.34,-1.02]],{z,square:4.5,around:32,fine:3}),true);box(kit,1.945,-1.05,z,[.02,.52,.6],dark);for(const i of steps(-3,7,1))box(kit,1.93,-1.05,z+i*.09,[.02,.52,.012],colour(kit,'crank'))
        kit.skin(...kit.rings([[1.3,.1,.12,-.02],[1.5,.13,.15,-.02],[2.2,.03,.05,0]],{z:z+.5,around:18,fine:3}),true);box(kit,1.29,-.02,z+.5,[.02,.12,.09],dark)
        exhausts(k,{x:.98,y:-.62,z:.4,n:6,step:.19,long:.17,out:.1,flat:1.3});airscrew(kit,{x:.5,y:-.35,z,r:1.75,blades:3,spinner:[.33,.42,.9],shape:[.07,.16,.115],paint:'#26302a',tip:'#26302a',back:.12})
      }
      wheel(kit,14.9,-.28,0,.2,.12);strut(kit,[14.7,-.1,0],[14.9,-.28,.08],.1,.03,under)
      rod([7.3,1.35,0],[7.32,2.55,0],.03,skin,8);wires(kit,[[7.32,2.52,0],[15,2.98,0]]);rod([1.62,.25,-7.1],[3.2,.25,-7.1],.02,colour(kit,'metal'),8);rod([.38,.75,.12],[.36,1.2,.12],.018,frame,8)
      for(const x of [9.9,11.1])for(const s of both){rod([x,-.8+(x-9.9)*.1,s*.12],[x+.95,-.7+(x-9.9)*.1,s*.12],.012,dark,6);for(const d of [0,.47,.95])rod([x+d,-.55,s*.12],[x+d,-.79+(x-9.9+d)*.1,s*.12],.012,dark,6)}
      lamps(kit,[4.9,.62,11.1],[16.5,.09,0])
    },draw:lining
  },
  ju88:{
    L:15.5,span:20,square:2.3,around:56,seed:109,round:.45,tailRound:.35,scale:90,low:-1.7,high:3,paint:{top:['#8b9599'],under:'#9aa5a9',limit:.15,mottle:'#626b6f',frame:'#737d81',cowl:'#7f898d',spinner:'#2a2e30',more:({top:c,left,right,X,Y,Z,scale,random})=>{
      c.fillStyle='#626b6f';c.globalAlpha=.3;for(let i=0;i<520;i++){const x=X(random()*15.5),y=Z(random()*20-10),r=scale*(.05+random()*.13);c.beginPath();c.ellipse(x,y,r,r*(.5+random()*.5),random()*3,0,7);c.fill()}
      for(const d of [left,right]){d.fillStyle='#626b6f';d.globalAlpha=.3;for(let i=0;i<60;i++){d.beginPath();d.ellipse(X(12.6+random()*2.8),Y(.3+random()*2.3),scale*(.05+random()*.1),scale*(.05+random()*.07),random()*3,0,7);d.fill()}d.globalAlpha=1}c.globalAlpha=1
    }},
    body:[[1.17,.04,.05,-.22],[1.3,.22,.24,-.21],[1.65,.46,.47,-.2],[2.15,.66,.68,-.18,2.5],[3.15,.71,.78,-.13,2.5],[4.35,.72,.78,-.13],[6,.72,.755,-.155],[8.15,.7,.71,-.16],[10.15,.62,.675,-.155],[11.15,.55,.625,-.145],[12.15,.46,.54,-.11],[13.15,.32,.42,-.08],[14.15,.15,.28,-.1],[14.6,.04,.12,-.2]],
    holes:[[2.32,4.15,.24,2,-.56,.56]],
    wing:[[0,3.85,3.55,-.42,.15],[.8,3.9,3.45,-.4,.15],[3.6,4.15,3.02,-.24,.14],[5.7,4.37,2.71,-.06,.13],[10,5.1,1.12,.31,.1]],
    tail:[[0,12.05,1.95,.14,.1],[.5,12.07,1.86,.14,.1],[3.2,12.6,.92,.14,.09],[4,12.75,.6,.14,.09]],
    fins:[{round:.3,s:[[-.32,14.2,.95,0,.05],[.1,13.4,1.98,0,.07],[.42,12.6,2.86,0,.08],[1.2,12.98,2.52,0,.08],[2.6,13.75,1.35,0,.08]]}],engines:[],radar:{x:1.4,y:-.2,wide:.85,high:.7,long:1.35},
    plan:{cuts:[[[6.7,1],[6.6,5.65],[7.05,5.65]],[[6.6,5.7],[5.88,9.75]],[[13.2,.35],[13.2,3.9]]],lines:[[[4.9,.8],[5.7,9.8]],[[5.9,.8],[5.95,9.6]],...steps(1.6,7,1.2).map(z=>[[4+z*.1,z],[7.3-Math.max(.1*z,.25*z-.8),z]])],ribs:[[[6.65,7.05,5.8],[5.95,6.3,9.6],14],[[13.25,13.9,.5],[13.25,13.4,3.7],12]]},
    profile:{cuts:[[[14.5,-.35],[14.5,2.58]],[[3.1,-.5],[3.8,-.5],[3.8,-.88],[3.1,-.88],[3.1,-.5]]],lines:[...[1.75,2.2,4.4,5.6,7.4,8.9,10.2,11.4,12.5].map(x=>[[x,.8],[x,-1]]),[[1.7,.02],[14,.05]],[[4.4,.38],[12.6,.3]],[[2.2,-.55],[13,-.38]]],ribs:[[[14.55,15.4,.2],[14.55,15.1,2.45],11]]},
    signs:{kind:'cross',wing:[7.2,.5,.7],body:[10.2,-.08,.4],letters:[{text:'4R',x:8.9,y:-.08,h:.52,colour:'#30363a'},{text:'UR',x:11.6,y:-.04,h:.46,colour:'#30363a'}]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),black=kit.materials.black,metal=colour(kit,'metal')
      // Pilot to port, the radar operator beside him with his back to the flight, the gunner aft
      tub(kit,[2.34,4.12,.53,.26,-.62],'crank');airman(beside(kit,-.25),{x:3.02,y:.02});board(beside(kit,-.2),{x:2.5,y:.24,w:.3,h:.28});box(kit,2.85,.18,.3,[.35,.4,.36],black);airman(beside(kit,.26),{x:3.3,y:-.04,way:-1});box(kit,3.76,.02,.28,[.14,.3,.34],black);airman(beside(kit,-.12),{x:3.75,y:-.02,way:-1,seat:false})
      flexible(kit,{x:4.02,y:.72,guns:1,rise:.1,long:.95,cal:.013,ring:0})
      canopy(kit,{s:[[2,.12,.03,.44],[2.25,.44,.42,.28],[2.6,.57,.7,.22],[3.15,.6,.83,.21],[3.6,.6,.88,.21],[3.98,.58,.72,.22],[4.25,.5,.36,.28]],square:2.6,bars:[.14,.3,.42,.58,.7,.86],frame:.018})
      // Four cannon in a tray under the body
      kit.skin(...kit.rings([[3.5,.1,.06,-.92],[3.8,.3,.17,-.95],[5.6,.3,.17,-.93],[6.8,.06,.03,-.88]],{z:-.2,square:3,around:28,fine:4}),true);for(const [z,y] of [[-.4,-.98],[-.27,-1.02],[-.13,-1.02],[0,-.98]])gun(kit,[3.8,y,z],[2.75,y,z],.022,'burst')
      for(const s of both){
        const z=s*2.83,y=-.52
        kit.skin(...kit.rings([[2.12,.64,.64,y],[2.4,.665,.665,y],[3.1,.665,.67,y],[4.2,.6,.68,-.55],[5.3,.46,.62,-.6],[6.4,.26,.4,-.6],[7.25,.03,.08,-.45]],{z,around:44,close:'tail',fine:4}),true)
        shell(kit,[[1.98,.575,.575,y],[2.04,.62,.62,y],[2.13,.642,.642,y]],colour(kit,'cowl'),{z,close:false}).material.side=2
        radial(kit,{x:1.99,y,z,r:.54,lip:.035,rows:2,cylinders:7,nose:.2,shaft:.05});airscrew(kit,{x:1.85,y,z,r:1.75,blades:3,spinner:[.27,.5,.9],shape:[.09,.185,.13],paint:'#23282a',tip:'#23282a',back:.14})
        for(let i=0;i<12;i++){const q=i/12*Math.PI*2,d=(r,a)=>[y+Math.cos(q+a)*r,z+Math.sin(q+a)*r];strut(kit,[1.96,...d(.24,0)],[1.96,...d(.5,.12)],.07,.05,colour(kit,'crank'))}
        gills(kit,{x:3.02,y,z,r:[.662,.667],long:.2,open:.045,n:22,skip:[[.42,.58]]});exhausts(beside(kit,z,y),{x:3.3,y:.1,z:.62,n:4,step:.13,long:.22,out:.05});exhausts(beside(kit,z,y),{x:3.36,y:-.22,z:.58,n:3,step:.13,long:.22,out:.05})
        kit.skin(...kit.rings([[2.25,.12,.07,.12],[2.4,.15,.1,.13],[3.3,.03,.02,.14]],{z,around:20,fine:3}),true);box(kit,2.25,.12,z,[.02,.08,.17],kit.materials.dark)
        for(const x of [4.3,6.3])strut(kit,[x,-1.1+(x-4.3)*.12,z],[x+.25,-1.28+(x-4.3)*.16,z],.08,.025,skin)
      }
      rod([4.75,.62,0],[4.85,1.3,0],.025,skin,8);wires(kit,[[4.85,1.28,0],[14,2.62,0]]);rod([2.6,.05,-6.3],[4.45,.05,-6.3],.018,metal,8);rod([7.8,-.85,.1],[7.85,-1.45,.1],.02,skin,8)
      for(const s of both)for(const x of [5.3,5.7])rod([x,-.05,s*8.6],[x+.05,-.35,s*8.6],.012,metal,6)
      lamps(kit,[5.55,.32,9.85],[15.48,.9,0])
    },draw:lining
  }
}
export const germanLiners={
  ju52:{
    L:18.9,span:29.25,square:3.6,around:48,open:true,seed:52,round:.35,scale:78,low:-1.9,high:3.3,
    paint:{top:['#b9c0c2'],side:'#b9c0c2',under:'#aab1b4',frame:'#33383b',spinner:'#26292c',cowl:'#26292c',metal:true,more:s=>{
      for(const c of [s.left,s.right,s.top,s.below]){c.fillStyle='#24272a';c.fillRect(0,c===s.left||c===s.right?0:s.Z(-1.05),s.X(1.78),c===s.left||c===s.right?c.canvas.height:2.1*s.scale)}
      onWings(s,'D-2201',5.85,8.6,1.6)
    }},
    body:[[.62,.58,.62,-.1,2.2],[1.1,.68,.73,-.1,2.7],[1.9,.87,.89,-.12],[2.5,.95,1.02,-.12],[3.3,.98,1.345,.025],[5,.98,1.45,-.05],[7,.98,1.45,-.12],[9,.98,1.33,-.09],[11,.97,1.13,0],[13,.83,.93,.11],[15,.58,.725,.235],[16.4,.34,.56,.32],[17.7,.08,.4,.42]],
    holes:[[2.2,3.24,.5,2,-.94,.94]],
    wing:[[0,3.3,5.1,-.93,.2],[1,3.45,4.92,-.92,.2],[14.45,5.35,1.45,.3,.14]],
    tail:[[0,16.2,1.5,.63,.1],[.5,16.22,1.47,.63,.1],[4.5,16.62,1.08,.63,.1]],tailRound:.2,
    fins:[{round:.3,s:[[.5,15.4,3.3,0,.05],[.95,15.7,3.18,0,.07],[3.06,17.3,1.35,0,.07]]}],engines:[],
    plan:{cuts:[[[8.32,1.6],[6.85,14.4]],[[17.72,.2],[17.75,4.5]]],lines:[[[4.5,1.3],[6,14.2]],[[6.4,1.3],[6.4,14]],[[3.55,1.62],[8.35,1.62]],[[4,5.2],[7.95,5.2]]],
      ribs:twice([[[3.5,8.3,1.05],[5.38,6.75,14.4],104],[[8.35,9.05,1.7],[6.8,7.3,14.6],100],[[3.35,15.5,0],[3.35,13,.92],8],[[16.25,17.7,.2],[16.65,17.7,4.4],34],[[17.8,18.6,.4],[17.8,18.5,4.9],36]])},
    profile:{cuts:[[[17.78,.3],[17.78,3.02]],[[8.95,-.8],[9.75,-.8],[9.75,.68],[8.95,.68],[8.95,-.8]]],lines:[[[3.4,.72],[16,.62]],...[1.9,3.35,10.6,13.4,15.7].map(x=>[[x,1.4],[x,-1.6]]),[[17.6,2.4],[18.7,2.4]],[[17.6,1.2],[18.7,1.2]]],ribs:twice([[[1.85,17.5,1.34],[1.85,17.5,-1.5],25],[[15.9,18.8,1.1],[17.3,18.8,2.95],16]])},
    windows:[{x:3.85,y:.42,n:7,step:.92,w:.66,h:.42},{x:10.15,y:.3,w:.26,round:true}],signs:{letters:[{text:'D-2201',x:13.2,y:.28,h:.86,colour:'#16181a'},{text:'LUFTHANSA',x:6.6,y:-.12,h:.4,colour:'#16181a'}]},
    extra(kit){
      const {rod}=kit,dark=kit.materials.dark,skin=colour(kit,'skin'),black=colour(kit,'cowl'),metal=colour(kit,'metal'),pipe=kit.plain('#4a3d34',{metalness:.45,roughness:.5})
      tub(kit,[2.22,3.22,.8,.5,-.55],'crank');pilots(kit,{x:2.95,y:-.05,z:.42})
      canopy(kit,{s:[[1.72,.06,.03,.72],[2,.5,.43,.52],[2.36,.9,.64,.5],[2.75,.95,.77,.49],[3.28,.975,.875,.49]],square:3.4,bars:[.1,.22,.36,.5,.64,.78,.9],frame:.02,material:black})
      // The engine in the nose and the two before the wings, whose cowlings end in a point on the wing
      for(const [x,y,z,r] of [[.22,-.08,0,.79],[2.4,-.65,3.82,.78],[2.4,-.65,-3.82,.78]]){
        shell(kit,[[x+.02,r-.05,r-.05,y],[x+.09,r,r,y],[x+.3,r+.01,r+.01,y],[x+(z?.95:.5),r-.05,r-.05,y]],black,{z,close:false}).material.side=2
        radial(kit,{x:x+.02,y,z,r:r-.09,lip:.04,deep:.45,shaft:.1,nose:.25});airscrew(kit,{x:x-.02,y,z,r:1.45,blades:2,spinner:[.16,.24],paint:'#565c60',tip:'#565c60',shape:[.06,.135,.1]})
        if(z){
          const s=Math.sign(z),[p,index]=kit.rings([[x+.75,.66,.66,y],[x+1.1,.68,.68,y],[x+1.7,.62,.62,-.7],[x+2.5,.42,.5,-.72],[x+3.35,.05,.1,-.5]],{around:36,close:'tail',fine:4})
          kit.skin(p.map(([a,b,c])=>[a,b,c+z-s*Math.max(0,a-x-1)*.09]),index,true)
        }else shell(kit,[[.5,.56,.6,-.1],[.8,.6,.65,-.1]],black)
        for(const o of both)rod([x+.55,y-.35,z+o*(r-.1)],[x+1.25,y-.66,z+o*(z?.5:.72)],.06,pipe,10)
      }
      // Flaps, ailerons and elevators of the double wing, hung below and behind the edge, with their arms
      const parts=[[[1.62,8.4,.66,-1.14,.12],[7.2,7.7,.55,-.6,.12],[14.62,6.8,.47,.16,.12]],[[.42,17.8,.78,.58,.1],[4.5,17.8,.72,.58,.1],[4.52,17.3,1.2,.58,.08],[4.95,17.35,1.1,.58,.08]]]
      for(const s of both){
        parts.forEach((rows,i)=>{kit.skin(...kit.blade(rows,{round:.12,side:s}),true,true);for(const z of i?[1.3,2.9,4.3]:[1.9,3.6,5.4,7.6,9.9,12.4,14.2]){const k=i?0:(z-1.62)/13,x=i?17.5:8.1-k*1.6,y=i?.58:-1.1+k*1.27;kit.solid&&strut(kit,[x+.1,y+.08,s*z],[x+.35,y-.1,s*z],.55,.03,skin)}})
        // Wheels in their spats on a tripod
        const z=s*2.2,hub=[4.9,-2.55,z];wheel(kit,4.9,-2.6,z,.52,.26)
        shell(kit,[[4,.05,.06,-2.35],[4.2,.16,.3,-2.3],[4.7,.21,.5,-2.3],[5.2,.19,.42,-2.32],[5.7,.04,.1,-2.52]],black,{z,around:28})
        strut(kit,[4.72,-.7,s*2.62],[4.85,-2.4,z],.3,.14,skin);strut(kit,[4.4,-1.4,s*.75],hub,.16,.08,skin);strut(kit,[6,-1.45,s*.75],hub,.14,.07,skin)
        strut(kit,[17,.05,s*.2],[17,.58,s*2.5],.1,.04,skin)
        rod([1.5,-.9,s*.3],[1.5,-1.2,s*.3],.02,metal,8);rod([4.95+s*0,.33,s*13],[4.3,.33,s*13],.016,metal,8)
      }
      strut(kit,[17.6,0,0],[17.95,-.5,0],.14,.07,skin);wheel(kit,17.95,-.55,0,.2,.12);shell(kit,[[17.6,.03,.04,-.5],[17.8,.1,.14,-.44],[18.1,.1,.12,-.44],[18.42,.02,.03,-.52]],black,{around:20})
      // Mast, loop of the direction finder, trailing wire and aerial
      rod([3.42,1.35,0],[3.4,2.25,0],.025,skin,8);wires(kit,[[3.4,2.22,0],[17.5,3.05,0]],[[3.4,2.22,0],[6.05,.42,13.9]],[[3.4,2.22,0],[6.05,.42,-13.9]])
      rod([3.65,1.38,0],[3.65,1.52,0],.04,black,10);for(const i of steps(0,14,1)){const p=k=>[3.65+Math.sin(k/7*Math.PI)*.18,1.7-Math.cos(k/7*Math.PI)*.18,0];rod(p(i),p(i+1),.02,black,6)}
      lamps(kit,[5.45,.33,14.4],[18.74,1.6,0])
    },draw:lining
  },
  fw200:{
    L:23.8,span:32.9,square:2.2,around:60,seed:200,round:.8,tailRound:.5,scale:62,low:-1.7,high:4.2,
    paint:{top:['#c3c8cb'],side:'#c3c8cb',under:'#b3babd',frame:'#30363a',spinner:'#22262a',cowl:'#22262a',metal:true,more:s=>{
      for(const c of [s.left,s.right]){c.strokeStyle='#22262a';c.lineWidth=.11*s.scale;s.line(c,...steps(1.2,54,.4).map(x=>[s.X(x),s.Y(.05+Math.max(0,x-11)*.03)]))}
      onWings(s,'D-ACON',7.95,11,1.6)
    }},
    body:[[0,.02,.02,0],[.12,.24,.2,0],[.5,.55,.4,0],[1,.83,.61,-.01],[1.7,.99,.74,0],[2.36,1.08,1.02,.24],[4,1.2,1.24,.24],[6,1.23,1.32,.3],[8.5,1.23,1.315,.31],[11,1.22,1.29,.33],[13,1.2,1.215,.335],[15,1.11,1.07,.3],[17,.97,.915,.315],[19,.74,.7,.27],[21,.46,.5,.27],[22.5,.24,.31,.3],[23.75,.03,.05,.33]],
    holes:[[1.72,2.36,.42,2,-1.02,1.02]],
    wing:[[0,5.6,7.2,-.76,.12],[1.25,5.68,6.6,-.76,.13],[1.7,5.7,5.9,-.75,.145],[2.3,5.73,5.2,-.72,.165],[4.5,5.85,5.07,-.54,.165],[8.8,6.3,3.75,-.13,.15],[16.45,7.22,1.55,.52,.11]],
    tail:[[0,19.5,3.1,.24,.09],[1.2,19.95,2.52,.24,.1],[2.2,20.1,2.35,.24,.1],[4.98,20.62,1,.24,.09]],
    fins:[{round:.35,s:[[.5,19.4,4.1,0,.04],[1,20.3,3.18,0,.09],[3.98,21.35,1.68,0,.09]]}],engines:[],
    plan:{cuts:[[[9.62,1.9],[9.75,4.5],[9.2,9.9]],[[9.95,10],[9.2,10],[8.25,15.6]],[[21.45,.6],[21.45,4.2],[21.15,4.2],[21.15,4.9]]],lines:[[[6.7,1.2],[7.6,16.2]],[[8.6,1.2],[8.2,16.2]],...steps(1.6,12,1.2).map(z=>[[5.75+z*.09,z],[11-Math.max(0,z-4.5)*.17,z]])],ribs:[[[9.25,9.9,10.2],[8.35,8.85,15.4],18],[[21.5,22.45,.8],[21.2,21.9,4.6],16]]},
    profile:{cuts:[[[22.1,.75],[22.1,3.95]],[[13.45,-.2],[14.15,-.2],[14.15,1.07],[13.45,1.07],[13.45,-.2]]],lines:[...[1.1,2.4,3.4,4.5,5.6,6.6,7.75,9,10.1,11.2,12.3,14.6,16,17.6,19.2,21].map(x=>[[x,1.7],[x,-1.1]]),[[2.4,.95],[20,.75]],[[2.4,.32],[20,.4]],[[1,-.45],[21,.05]]],ribs:[[[22.15,23.4,.95],[22.15,23,3.8],15]]},
    windows:[...[5.02,6.05,7.1,8.48,9.55,10.6,11.7,12.8].map(x=>({x,y:.64,w:.54,h:.46})),{x:13.8,y:.78,w:.36,h:.32},{x:1.95,y:.3,w:.24,round:true}],
    signs:{letters:[{text:'LUFTHANSA',x:4.6,y:-.3,h:.36,colour:'#16181a'},{text:'D-ACON',x:17.2,y:.72,h:.54,colour:'#16181a'}]},
    extra(kit){
      const {rod}=kit,black=colour(kit,'cowl'),skin=colour(kit,'skin'),metal=colour(kit,'metal'),pipe=kit.plain('#4a3d34',{metalness:.45,roughness:.5})
      tub(kit,[1.74,2.35,.83,.42,-.4],'crank');pilots(kit,{x:2.18,y:.02,z:.42,far:.42,w:.7})
      canopy(kit,{s:[[.98,.06,.03,.59],[1.35,.52,.42,.42],[1.72,.9,.74,.4],[2.37,1.04,.87,.4]],square:2.5,bars:[.12,.28,.4,.5,.6,.72,.88],frame:.02,material:black})
      for(const s of both)for(const [x,y,z] of [[3.45,-.66,2.98],[3.85,-.4,6.3]]){
        const side=s*z,k=beside(kit,side,y),r=.76
        shell(kit,[[x+.01,r-.05,r-.05,y],[x+.08,r,r,y],[x+.5,r+.015,r+.015,y],[x+1.12,r-.01,r-.01,y]],black,{z:side,close:false}).material.side=2
        kit.skin(...kit.rings([[x+1.05,.7,.7,y],[x+1.7,.73,.73,y],[x+2.4,.68,.7,y-.01],[x+3,.44,.6,y-.03],[x+3.5,.12,.4,y-.1],[x+4.4,.04,.1,y-.1]],{z:side,around:40,close:'tail',fine:4}),true)
        // The inner pair takes the wheels, whose doors close under the wing
        if(z<4){kit.skin(...kit.rings([[x+2,.5,.4,-1],[x+3.4,.56,.42,-1.02],[x+5,.46,.34,-.98],[x+6.3,.04,.08,-.85]],{z:side,square:2.6,around:32,close:'tail',fine:4}),true);rod([x+2.4,-1.41,side],[x+5.1,-1.33,side],.01,black,5)}
        radial(kit,{x:x+.02,y,z:side,r:.65,lip:.05,nose:.26,shaft:.1});airscrew(kit,{x:x-.08,y,z:side,r:1.7,blades:2,spinner:[.24,.46,.9],paint:'#565c60',tip:'#565c60',shape:[.06,.14,.1],back:.12})
        gills(k,{x:x+1.1,r:[.75,.75],long:.16,open:.035,n:20,skip:[[.4,.6]],material:black})
        for(const o of both)rod([x+1.2,y-.52,side+o*.5],[x+1.95,y-.7,side+o*.52],.065,pipe,10)
        k.skin(...kit.rings([[x+1.2,.13,.1,.72],[x+1.35,.16,.12,.74],[x+2.2,.03,.03,.72]],{around:20,fine:3}),true);box(kit,x+1.19,y+.72,side,[.02,.12,.18],black)
      }
      wheel(kit,21,-.3,0,.22,.13);strut(kit,[20.8,-.1,0],[21,-.3,.09],.1,.03,skin)
      // Mast, loop in its drop, aerials and pitot tubes
      strut(kit,[5.95,1.55,0],[5.98,2.8,0],.16,.05,skin,.08);wires(kit,[[5.98,2.78,0],[21.45,3.9,0]]);ball(kit,3.6,1.55,0,[.36,.15,.14],black);ball(kit,11.2,1.66,0,[.3,.09,.12],skin);rod([9.4,-1,.3],[9.4,-1.4,.3],.02,metal,8)
      for(const s of both)rod([1.3,-.55,s*.45],[1.05,-.78,s*.45],.016,metal,8),rod([5.9,.15,s*12.6],[6.8,.18,s*12.6],.018,metal,8)
      lamps(kit,[7.7,.52,16.25],[23.78,.33,0])
    },draw:lining
  }
}
