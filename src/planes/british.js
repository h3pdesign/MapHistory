import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,gills,gunTurret,lamps,lining,radial,strut,tub,wheel,wires} from '../navalPlaneParts.js'

// Fine models of the British aircraft of the bombing war. See src/planes/index.js.
const lerp=(a,b,k)=>a+(b-a)*k
const night={top:['#4a4a34','#5d4a30'],under:'#17191a',pattern:'bands',limit:.62,frame:'#33352a',spinner:'#1b1c1c',cowl:'#1b1c1c'}
const letter=(text,x,y=.1,h=1.05)=>({text,x,y,h,colour:'#a8322a'}),flash=['#8f2a23','#e8e6df','#1f2f57']
/** Rudders, flaps and rows of rivets of a wing and a tail. flap, ail and elev: [from, to, place on the chord]. */
function planform(wing,tail,{flap,ail,elev,spars=[.16,.45],step=1.3,more=[]}){
  const at=(rows,z,k)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=z)),[a,b]=[rows[i-1],rows[i]],u=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],u)+lerp(a[2],b[2],u)*k,z]}
  const edge=(rows,[a,b,k])=>[at(rows,a,1),at(rows,a,k),at(rows,b,k),at(rows,b,1)],end=wing.at(-1)[0]-.9,across=Array.from({length:Math.ceil(end/step)-1},(_,i)=>(i+1)*step)
  return {cuts:[edge(wing,flap),edge(wing,ail),edge(tail,elev),[at(tail,elev[0]+.4,.9),at(tail,elev[0]+1.6,.9)],[at(wing,ail[0],.92),at(wing,ail[0]+1.2,.92)],...more],
    lines:[...spars.map(k=>wing.map(r=>at(wing,Math.min(r[0],end),k))),...across.map(z=>[at(wing,z,.02),at(wing,z,flap[2])]),[at(tail,0,.25),at(tail,tail.at(-1)[0]-.4,.25)]],
    ribs:[[[...[ail[2],1].map(k=>at(wing,ail[0],k)[0]),ail[0]],[...[ail[2],1].map(k=>at(wing,ail[1],k)[0]),ail[1]],16],[[...[elev[2],1].map(k=>at(tail,elev[0],k)[0]),elev[0]],[...[elev[2],1].map(k=>at(tail,elev[1],k)[0]),elev[1]],14]]}
}
/** Frames of a body as rows of rivets, and lines along it. */
const frames=(from,to,n,[a,b],along)=>[...Array.from({length:n+1},(_,i)=>{const x=lerp(from,to,i/n);return [[x,a],[x,b]]}),...along.map(y=>[[from,y],[to,y]])]
/** The net of light metal bars that shows through the cloth of the Wellington. */
function mesh({top,below,left,right,scale}){
  for(const c of [top,below,left,right]){
    const {width:w,height:h}=c.canvas,step=scale*.62
    for(const [style,width,off] of [['rgba(0,0,0,.15)',scale*.022,0],['rgba(255,255,255,.04)',scale*.018,scale*.02]]){c.strokeStyle=style;c.lineWidth=width;c.beginPath();for(let x=-h;x<w+h;x+=step)for(const d of [h,-h]){c.moveTo(x+off,0);c.lineTo(x+d+off,h)};c.stroke()}
  }
}
/** An engine on each side with its cowling and nacelle. s: rows from the tip of the spinner on. star: the opening of a radial engine, r in metres. */
function engine(kit,{x,y,z,s,prop,blades=3,cone=[.38,.6],shape,chin,star,stubs,hood,square=2.3}){
  for(const side of [1,-1]){
    const k=beside(kit,side*z,y),dark=kit.materials.black
    kit.skin(...kit.rings(s.map(([a,w,h,c])=>[x+a,w,h,y+c]),{z:side*z,around:28,close:'tail',fine:3,square}),true)
    // A low engine lies where the sheet of the body is black already, so its top gets its own paint.
    if(hood){
      const [points,index]=kit.rings(s.map(([a,w,h,c])=>[x+a,w+.012,h+.012,y+c]),{z:side*z,around:28,close:false,fine:3,square}),on=[]
      for(let i=0;i<index.length;i+=3){const t=index.slice(i,i+3);if(t.every(v=>v%28>1&&v%28<13))on.push(...t)}
      kit.add(kit.solid(points,on),kit.hood??=kit.plain(night.top[1],{side:2}))
    }
    airscrew(kit,{x:x+cone[1],y,z:side*z,r:prop,blades,spinner:cone,shape,back:.1})
    if(star){
      radial(kit,{x:x+s[0][0],y,z:side*z,r:star,lip:s[0][1]-star,cylinders:7,nose:.2,shaft:.05})
      // The pipe from the ring that gathers the exhaust
      kit.rod([x+s[3][0]-.1,y-.42,side*(z+s[3][1]*.84)],[x+s[3][0]+1.5,y-.46,side*(z+s[3][1]*.9)],.085,colour(kit,'crank'),12);kit.rod([x+s[3][0]+1.49,y-.46,side*(z+s[3][1]*.9)],[x+s[3][0]+1.51,y-.46,side*(z+s[3][1]*.9)],.07,dark,12)
      const [a,w,h]=s[3];gills(kit,{x:x+a+.03,y,z:side*z,r:[w+.004,h+.004],long:.2,open:.05,n:18})
    }
    if(chin){kit.skin(...kit.rings(chin.map(([a,w,h,c])=>[x+a,w,h,y+c]),{z:side*z,around:22,close:'tail',fine:3,square:3}),true);const [a,w,h,c]=chin[0];box(k,x+a+.02,c,0,[.02,h*1.75,w*1.75],dark);box(k,x+a,c,0,[.03,h*1.7,.03],kit.materials.frame)}
    if(stubs)exhausts(k,stubs)
  }
}
/** The lamps of the wing tips and a clear one at the tail. */
const lights=(kit,tip,tail)=>{lamps(kit,tip);ball(kit,...tail,[.05,.03,.03],kit.materials.glass)}
/** The crew in their places: [x, height of the seat, z, 1 forward or -1 aft]. */
const crew=(kit,...list)=>{for(const [x,y,z=0,way=1] of list)airman(beside(kit,z),{x,y,way,vest:false})}
const merlin=[[.62,.39,.39,0],[.9,.42,.46,-.02],[1.6,.5,.6,-.09],[2.6,.55,.72,-.15]]
const hercules=[[.55,.61,.61,0],[.62,.67,.67,0],[.85,.72,.72,0],[1.65,.72,.72,0],[1.72,.61,.63,0]]
const cowl=[[.95,.34,.26,-.62],[1.1,.46,.33,-.63],[2,.52,.37,-.62],[3.2,.48,.3,-.58],[4.4,.15,.06,-.45]]

const lancasterWing=[[0,5.55,4.98,-.12,.2],[4.5,5.65,4.85,-.1,.19],[15.545,6.97,2.3,1.25,.12]],lancasterTail=[[0,17.53,2.54,.28,.13],[5,17.83,1.66,.28,.1]]
const halifaxWing=[[0,5.98,5.02,.1,.2],[4.5,5.98,4.98,.12,.19],[15.875,8.46,1.9,1.1,.12]],halifaxTail=[[0,17.72,2.6,.92,.13],[4.7,18.08,2.22,.92,.11]]
const wellingtonWing=[[0,5.77,4.95,-.15,.19],[13.125,7.02,1.45,.62,.12]],wellingtonTail=[[0,16.05,2.4,-.03,.12],[4.5,17.25,1.15,-.03,.1]]
const stirlingWing=[[0,6.6,8,-.1,.15],[.95,6.66,7.5,-.07,.16],[1.9,6.73,6.4,.02,.185],[8,7.3,4.45,.47,.17],[13,7.72,2.85,.87,.14],[15.1,8,2,1.05,.11]],stirlingTail=[[0,22.4,3.3,-.45,.11],[1.1,22.5,2.95,-.45,.11],[6.1,23.75,1.2,-.45,.09]]
const mosquitoWing=[[0,1.98,4.35,.1,.16],[2,1.98,3.68,.17,.155],[2.9,2.32,3.03,.2,.15],[8.255,2.68,.9,.5,.11]],mosquitoTail=[[0,10.5,1.88,.16,.1],[1,10.74,1.62,.16,.1],[3,11.17,1.06,.16,.09]]

export const british={
  lancaster:{
    L:21.15,span:31.09,square:2.6,around:64,open:true,seed:11,round:1.9,tailRound:.15,scale:66,low:-2.2,high:3.6,paint:night,
    body:[[.38,.42,.42,-.18],[.7,.62,.62,-.14],[.95,.7,.82,0],[1.28,.77,.99,.09],[2.16,.86,1.17,.07],[3.2,.91,1.33,.03],[5.8,.92,1.46,.06],[9.3,.92,1.45,.04],[13.2,.88,1.33,.05],[17.1,.74,1.07,.17],[19.5,.63,.86,.31],[20.02,.6,.81,.33],[20.05,.58,.24,-.24],[20.55,.5,.2,-.2],[20.95,.12,.08,-.14]],
    holes:[[2.8,5.4,.95,2.4,-.6,.6]],
    wing:lancasterWing,tail:lancasterTail,
    fins:[{z:5.07,start:1.2,round:1.7,s:[[-.87,17.92,1.66,0,.12],[2.86,17.95,1.6,0,.1]]}],engines:[],
    plan:planform(lancasterWing,lancasterTail,{flap:[1,7.9,.78],ail:[7.9,13.3,.76],elev:[.8,4.9,.62],more:[[[5.6,4.5],[10.5,4.5]],[[6.1,1.4],[7.6,1.4],[7.6,2.9],[6.1,2.9],[6.1,1.4]],[[6.15,5.1],[7.5,5.1],[7.5,6.6],[6.15,6.6],[6.15,5.1]]]}),
    profile:{cuts:[[[3.6,-.98],[13.8,-1.02]],[[18.95,2.7],[18.95,-.85]],[[18.7,0],[18.7,-.55]],[[15.6,.75],[16.35,.72],[16.35,-.5],[15.6,-.5],[15.6,.75]]],lines:frames(1.4,19.6,18,[1.5,-1.4],[.35,-.35,1])},
    windows:[{x:10.2,y:.82,n:3,step:.78,w:.3,h:.18},{x:13.3,y:.6,n:2,step:.8,w:.3,h:.18}],
    signs:{kind:'raf',wing:[11.2,.45,1.35],body:[14.3,.05,.68],letters:[letter('PO',12.4,0,1.15),letter('S',15.95,.12,1.1)],flash:[18.1,1.7,.8,.62,flash]},
    extra(kit){
      const {rod}=kit,frame=kit.materials.frame
      kit.cabin({s:[[0,.05,.05,-.12],[.05,.2,.2,-.13],[.17,.33,.33,-.15],[.4,.43,.43,-.18]],bars:[.05,.2,.3,.45,.7,.8],square:2.1});airman(kit,{x:1.1,y:-.58,seat:false,vest:false})
      gunTurret(kit,{x:.86,y:.33,r:.47,high:.78,rise:.05,long:.7,seat:-.4});gunTurret(kit,{x:14.06,y:1.36,r:.53,high:.68,deep:.15,face:Math.PI,rise:.06});gunTurret(kit,{x:20.42,y:-.02,r:.57,high:1.18,face:Math.PI,rise:-.08,guns:4,gap:.36,square:1.5,seat:-.2})
      tub(kit,[2.82,5.38,.6,[.98,.98],-.2]);board(kit,{x:2.95,y:.85,w:.55,h:.36,stick:false});crew(kit,[3.5,.45,-.3],[3.75,.3,.32],[5.05,.35,0,-1])
      canopy(kit,{s:[[2.12,.08,.03,1.22],[2.45,.52,.5,1.05],[2.78,.7,.86,.96],[3.35,.72,.9,.95],[4.1,.72,.87,.95],[4.65,.64,.6,1.17],[5.15,.5,.32,1.36],[5.72,.2,.06,1.5]],square:2.9,bars:[.16,.3,.42,.58,.7,.84]})
      ball(kit,5.75,1.6,0,[.35,.2,.17],kit.materials.glass);ball(kit,4.9,1.8,0,[.18,.12,.16],kit.materials.glass)
      engine(kit,{x:2.67,y:.02,z:3.6,prop:1.98,hood:true,s:[...merlin,[4,.55,.68,-.27],[5.4,.48,.55,-.38],[7,.36,.4,-.4],[8.2,.08,.08,-.24]],chin:cowl,stubs:{x:1.2+2.67,y:.2,z:.44,step:.24}})
      engine(kit,{x:3.27,y:.47,z:7.67,prop:1.98,s:[...merlin,[3.4,.54,.68,-.24],[4.6,.44,.5,-.36],[6,.2,.22,-.32],[6.6,.04,.04,-.24]],chin:cowl,stubs:{x:1.2+3.27,y:.2,z:.44,step:.24}})
      strut(kit,[18.15,-.65,0],[18.55,-1.2,0],.14,.09,frame);wheel(kit,18.62,-1.4,0,.3,.2,'z',.25)
      rod([5.95,1.5,0],[5.95,2.1,0],.03,frame);wires(kit,[[5.95,2.08,0],[18,2.3,5.07]],[[5.95,2.08,0],[18,2.3,-5.07]]);rod([1.6,-.2,-.8],[1.35,-.22,-1.05],.02,frame);rod([1.35,-.22,-1.05],[.9,-.22,-1.05],.018,frame)
      lights(kit,[8.2,1.27,15.45],[21.05,-.14,0])
    },draw:lining
  },
  mosquito:{
    L:12.45,span:16.51,square:2.2,around:60,open:true,seed:53,round:1,tailRound:1.1,scale:110,low:-1.5,high:2.9,paint:{top:['#5b6157','#7a8085'],under:'#8d979c',pattern:'bands',limit:.2,frame:'#5b6157',spinner:'#5b6157',cowl:'#8d979c'},
    body:[[.72,.44,.46,-.04],[1.35,.56,.64,-.06],[1.8,.61,.74,-.1,2.7],[2.6,.63,.82,-.09,2.7],[3.4,.63,.83,-.06,2.4],[4.7,.63,.81,-.05],[7,.55,.68,-.02],[9.9,.33,.43,.02],[11.6,.16,.24,.05],[12.42,.02,.05,.05]],
    holes:[[1.86,3.3,.47,1.5,-.42,.42]],
    wing:mosquitoWing,tail:mosquitoTail,
    fins:[{round:.55,s:[[.3,9.8,2,0,.07],[.6,10.05,1.65,0,.09],[1.6,10.42,1.22,0,.09],[2.45,10.8,.74,0,.08]]}],engines:[],
    plan:planform(mosquitoWing,mosquitoTail,{flap:[.7,4,.8],ail:[4.05,7.75,.77],elev:[.25,2.65,.58],step:1.1,more:[[[2.02,.72],[2.3,.72],[2.3,1.95],[2.02,1.95]]]}),
    profile:{cuts:[[[11.05,2.4],[11.05,.3]],[[11.65,1.2],[11.62,.4]],[[2.5,-.6],[5.9,-.62]],[[6.6,.2],[7.15,.2],[7.15,-.3],[6.6,-.3],[6.6,.2]]],lines:[[[1.35,.6],[1.35,-.8]],[[5.6,.8],[5.6,-.8]],[[9.8,.5],[9.8,-.5]]]},
    signs:{kind:'raf',wing:[5.9,.45,.72],body:[8.75,.03,.3],letters:[letter('GB',7.78,.04,.55),letter('E',9.45,.05,.46)],flash:[10.35,1.05,.6,.6,flash]},
    extra(kit){
      const {rod}=kit,frame=kit.materials.frame,black=kit.materials.black
      kit.cabin({s:[[.02,.04,.05,-.02],[.1,.18,.19,-.02],[.3,.32,.33,-.03],[.72,.445,.465,-.04]],square:2.2,bars:[0,.12,.25,.38,.5,.75]});box(kit,.74,-.04,0,[.02,.7,.66],black)
      tub(kit,[1.88,3.28,.42,[.48,.48],-.6]);board(kit,{x:1.98,y:.38,w:.38,h:.26,stick:false});crew(kit,[2.45,-.12,-.2],[2.68,-.14,.21]);box(kit,3.12,.36,0,[.25,.34,.7],black)
      canopy(kit,{s:[[1.45,.06,.03,.6],[1.72,.4,.32,.5],[2,.52,.5,.44],[2.55,.52,.52,.44],[3.05,.42,.38,.52],[3.66,.06,.03,.77]],square:2.5,bars:[.2,.35,.65,.8]})
      for(const s of [1,-1])ball(kit,2.25,.62,s*.5,[.24,.13,.09],kit.materials.glass)
      engine(kit,{x:.1,y:.02,z:2.5,prop:1.83,shape:[.06,.15,.13],cone:[.36,.66],s:[[.68,.37,.37,0],[1.1,.44,.52,-.1],[1.9,.48,.67,-.23],[3,.48,.72,-.27],[4.3,.4,.6,-.26],[5.3,.22,.32,-.12],[6.1,.02,.04,.05]],stubs:{x:1.25,y:.1,z:.45,step:.17,n:5}})
      for(const s of [1,-1]){for(const o of [-.42,.38])strut(kit,[1.9,-.93,s*(2.5+o*.3)],[2.6,-.98,s*(2.5+o*.3)],.05,.03,frame);kit.skin(...kit.rings([[1.55,.16,.09,-.84],[1.9,.19,.1,-.9],[3,.05,.03,-.98]],{z:s*2.5,around:16,fine:3}),true);box(kit,1.55,-.84,s*2.5,[.02,.16,.3],black)
        // Radiators in the front of the wing
        box(kit,2.02,.13,s*1.33,[.05,.2,1.2],black);for(let i=0;i<7;i++)box(kit,1.99,.13,s*(.8+i*.18),[.02,.2,.015],frame)}
      rod([4.62,.72,0],[4.62,1.42,0],.03,frame,10);wires(kit,[[4.62,1.4,0],[10.9,2.3,0]]);wheel(kit,11.35,-.2,0,.17,.12)
      rod([11.9,1.98,0],[11.4,1.98,0],.014,frame);lights(kit,[3.1,.5,8.2],[12.44,.06,0])
    },draw:lining
  },
  halifax:{
    L:21.36,span:31.75,square:3.4,around:64,open:true,seed:23,round:.9,tailRound:.25,scale:66,low:-2.3,high:3.6,paint:night,
    body:[[1.1,.71,.9,.08],[2.7,.81,1.13,.14],[3.3,.83,1.24,.19],[4,.85,1.33,.27],[5.2,.86,1.35,.24],[10,.86,1.37,.08],[13,.79,1.27,.04],[17.7,.57,.88,.22],[20.1,.5,.66,.33],[20.15,.5,.28,-.05],[20.8,.42,.24,-.04],[21.15,.1,.09,0]],
    holes:[[3.12,4,1.1,2.4,-.58,.58]],
    wing:halifaxWing,tail:halifaxTail,
    fins:[{z:4.72,start:.25,round:.25,s:[[-.6,17.65,2.5,0,.09],[2.6,17.75,2.4,0,.08]]}],engines:[],
    plan:planform(halifaxWing,halifaxTail,{flap:[1,8.1,.86],ail:[8.1,15.1,.75],elev:[.8,4.4,.5],more:[[[6.05,4.45],[10.95,4.45]],[[7,1.4],[8.6,1.4],[8.6,3],[7,3],[7,1.4]]]}),
    profile:{cuts:[[[4.4,-1],[11.2,-1.12]],[[18.85,2.5],[18.85,-.5]],[[13.8,-.35],[14.6,-.35],[14.6,-.95],[13.8,-.95],[13.8,-.35]]],lines:frames(1.6,19.6,17,[1.6,-1.4],[.3,-.4,.95])},
    windows:[{x:1.9,y:.1,n:2,step:.8,w:.5,h:.3},{x:8.9,y:.7,n:3,step:.8,w:.26,h:.26,round:true}],
    signs:{kind:'raf',wing:[11.6,.45,1.35],body:[14.85,.06,.66],letters:[letter('MH',13,.02,1.15),letter('E',16.4,.12,1.05)],flash:[17.95,1.95,.8,.62,flash]},
    extra(kit){
      const {rod}=kit,frame=kit.materials.frame,steel=kit.materials.steel
      kit.cabin({s:[[0,.05,.05,.02],[.07,.27,.3,.02],[.28,.5,.56,.03],[.66,.65,.77,.05],[1.1,.71,.9,.08]],square:2.8,bars:[0,.1,.2,.3,.4,.5,.62,.75,.88]});airman(kit,{x:1.35,y:-.35,vest:false});rod([.5,.08,0],[-.02,.1,0],.034,kit.materials.black,10);rod([-.02,.1,0],[-.55,.12,0],.017,steel,10);kit.muzzles.push({at:kit.at(-.55,.12,0),way:[1,.03,0],cal:.0077,kind:'mg'})
      tub(kit,[3.14,3.98,.58,[1.14,1.14],-.1]);board(kit,{x:3.2,y:1,w:.5,h:.34,stick:false});crew(kit,[3.62,.72,-.28],[3.75,.5,.32])
      canopy(kit,{s:[[2.72,.1,.05,1.24],[3.1,.56,.46,1.13],[3.5,.68,.54,1.1],[4.03,.7,.53,1.1]],square:3,bars:[.15,.3,.42,.58,.7,.85]})
      gunTurret(kit,{x:11.6,y:1.36,r:.68,high:.66,deep:.12,face:Math.PI,guns:4,rise:.05,gap:.34,square:1.3});gunTurret(kit,{x:20.65,y:.2,r:.54,high:1,face:Math.PI,guns:4,gap:.34,rise:-.03,square:1.4,seat:-.2})
      const rear=[[2.4,.6,.66,-.05],[3.6,.54,.62,-.25],[5,.4,.45,-.36],[6.6,.08,.08,-.25]]
      engine(kit,{x:3.5,y:.18,z:3.92,prop:1.98,hood:true,s:[...hercules,...rear],star:.55,cone:[.2,.38]});engine(kit,{x:4.35,y:.55,z:7.64,prop:1.98,s:[...hercules,...rear],star:.55,cone:[.2,.38]})
      ball(kit,4.65,1.58,0,[.29,.26,.27],kit.materials.glass);rod([7,1.4,0],[7,1.9,0],.05,frame,10);ball(kit,7.1,1.95,0,[.45,.12,.12],frame)
      for(const s of [1,-1])for(const z of [4.9,5.75,6.6])rod([10.6,.2,s*z],[11.25,.16,s*z],.045,frame,10)
      rod([16.5,1.1,0],[16.45,2.1,0],.02,frame);wires(kit,[[7,1.95,0],[17.9,2.6,4.72]],[[7,1.95,0],[17.9,2.6,-4.72]]);strut(kit,[18.1,-.45,0],[18.4,-.7,0],.16,.09,frame);wheel(kit,18.45,-.85,0,.27,.18)
      rod([1.7,-.55,-.7],[1.6,-.8,-.95],.018,frame);rod([1.6,-.8,-.95],[1.15,-.8,-.95],.016,frame);lights(kit,[9.3,1.12,15.8],[21.2,0,0])
    },draw:lining
  },
  wellington:{
    L:19.68,span:26.25,square:2.7,around:64,open:true,seed:43,round:1.1,tailRound:.9,scale:78,low:-2,high:4.7,paint:{...night,more:mesh},
    body:[[.1,.06,.03,-.5],[.14,.28,.13,-.5],[.35,.46,.25,-.5],[.95,.62,.38,-.52],[1,.66,.84,-.1],[2.5,.86,1.07,-.17],[3.4,.92,1.23,-.17],[4.4,.95,1.39,-.1],[7,.95,1.42,-.13],[10,.93,1.32,-.17],[13,.82,1.15,-.15],[16,.67,1,-.1],[18.62,.5,.86,-.05],[18.67,.5,.29,-.6],[19.3,.44,.24,-.55],[19.6,.1,.1,-.5]],
    holes:[[2.92,4.22,.55,1.9,-.6,.6]],
    wing:wellingtonWing,tail:wellingtonTail,
    fins:[{round:.95,s:[[.5,15.85,2.75,0,.1],[4.3,17.2,1.12,0,.09]]}],engines:[],
    plan:planform(wellingtonWing,wellingtonTail,{flap:[1.2,6.6,.84],ail:[6.6,12.3,.74],elev:[.7,4,.55]}),
    profile:{cuts:[[[17.7,4.1],[17.7,.85]],[[18.35,2.8],[18.45,1]],[[4.2,-1.2],[10.8,-1.2]]],lines:[]},
    windows:[{x:8.35,y:.52,n:4,step:.62,w:.56,h:.4}],
    signs:{kind:'raf',wing:[9.4,.45,1.15],body:[14.5,-.12,.6],letters:[letter('KX',12.75,-.12,1.1),letter('T',15.8,-.1,1)],flash:[16.75,2.6,.8,.6,flash]},
    extra(kit){
      const {rod}=kit,frame=kit.materials.frame
      gunTurret(kit,{x:.58,y:-.27,r:.47,high:.98,rise:.02,guns:2,square:1.4,seat:-.2});gunTurret(kit,{x:19.12,y:-.31,r:.49,high:1.08,face:Math.PI,guns:4,gap:.3,rise:.04,square:1.5,seat:-.15})
      tub(kit,[2.94,4.2,.6,[.62,.62],-.6]);board(kit,{x:3.05,y:.48,w:.52,h:.34,stick:false});crew(kit,[3.55,.1,-.29],[3.75,0,.32])
      canopy(kit,{s:[[2.6,.12,.09,.84],[2.92,.58,.56,.58],[3.4,.7,.72,.56],[4.25,.72,.77,.55]],square:3,bars:[.15,.3,.42,.58,.7,.85]})
      const s=[...hercules.map(([a,...q])=>[a,...q.map(v=>v*1.04)]),[2.4,.64,.72,-.04],[3.6,.6,.72,-.14],[4.8,.4,.5,-.16],[5.75,.05,.06,-.05]]
      engine(kit,{x:3.8,y:.07,z:3.27,prop:1.98,s,star:.57,cone:[.2,.42],hood:true});for(const q of [1,-1])wheel(kit,7.45,-.62,q*3.27,.42,.24)
      for(const q of [1,-1]){kit.skin(...kit.rings([[4.75,.13,.1,.86],[4.95,.15,.12,.88],[6.2,.03,.02,.78]],{z:q*3.27,around:16,fine:3}),true);box(kit,4.77,.86,q*3.27,[.02,.15,.2],kit.materials.black)}
      rod([4.65,1.25,0],[4.65,2.3,0],.035,frame,10);rod([6.85,1.25,0],[6.85,1.6,0],.05,frame,10);ball(kit,6.95,1.65,0,[.4,.12,.12],frame);ball(kit,8.55,1.12,0,[.32,.2,.3],kit.materials.glass)
      wires(kit,[[4.65,2.28,0],[17,4,0]]);rod([7.1,.3,-8.7],[7.1,-.4,-8.7],.02,frame);rod([7.1,-.4,-8.7],[6.6,-.4,-8.7],.018,frame)
      strut(kit,[16.9,-.9,0],[17.1,-1.15,0],.14,.08,frame);wheel(kit,17.15,-1.3,0,.24,.16);lights(kit,[7.7,.63,13.05],[19.68,-.5,0])
    },draw:lining
  },
  stirling:{
    L:26.6,span:30.2,square:3.6,around:48,open:true,seed:31,round:2.1,tailRound:1.2,scale:64,low:-2.4,high:4.5,paint:night,
    body:[[.24,.08,.06,-.4],[.28,.36,.26,-.4],[.7,.62,.45,-.5],[1.15,.74,.55,-.55],[1.25,.77,1,-.16],[1.9,.88,1.19,-.15],[3.2,.93,1.24,-.18],[5,.93,1.24,-.2],[8,.93,1.29,-.26],[14,.92,1.3,-.35],[17.3,.9,1.32,-.4],[20.4,.84,1.18,-.36],[25.7,.5,.85,-.16],[25.75,.5,.29,-.68],[26.3,.42,.24,-.62],[26.55,.1,.09,-.55]],
    holes:[[2.5,4.75,.93,2.1,-.62,.62]],
    wing:stirlingWing,tail:stirlingTail,
    fins:[{round:1,s:[[.5,22,3.4,0,.1],[3,23.05,1.9,0,.1],[4.12,23.42,1.3,0,.09]]}],engines:[],
    plan:planform(stirlingWing,stirlingTail,{flap:[2.2,8.2,.76],ail:[8.2,14.2,.75],elev:[1.2,5.2,.55]}),
    profile:{cuts:[[[24,3.9],[23.95,.85]],[[24.95,1.9],[25.1,.9]],[[3,-1.3],[14,-1.38]],[[19,.35],[19.75,.35],[19.75,-1],[19,-1],[19,.35]]],lines:frames(2,25,20,[1.1,-1.7],[.3,-.4,-.95])},
    windows:[{x:3.75,y:.5,n:2,step:.7,w:.5,h:.3},{x:13.3,y:.48,n:5,step:.63,w:.3,h:.18},{x:2,y:.42,w:.4,h:.2}],
    signs:{kind:'raf',wing:[11.2,.45,1.3],body:[18,-.35,.68],letters:[letter('MG',16.05,-.35,1.15),letter('D',21,-.3,1.05)],flash:[23.45,2.7,.85,.62,flash]},
    extra(kit){
      const {rod}=kit,frame=kit.materials.frame
      gunTurret(kit,{x:.75,y:-.06,r:.5,high:.78,rise:.03,square:1.3,seat:-.08});gunTurret(kit,{x:14.05,y:.98,r:.46,high:.72,face:Math.PI,rise:.12,square:1.2});gunTurret(kit,{x:26.12,y:-.37,r:.48,high:1.04,face:Math.PI,guns:4,gap:.3,rise:.03,square:1.5,seat:-.2})
      kit.skin(...kit.rings([[12.95,.03,.02,.92],[13.5,.42,.1,.95],[14.1,.52,.12,.95],[14.7,.4,.1,.93],[15.2,.03,.02,.9]],{around:20,fine:4,square:2.2}),true)
      tub(kit,[2.52,4.73,.62,[.95,.95],-.3]);board(kit,{x:2.7,y:.85,w:.55,h:.34,stick:false});crew(kit,[3.25,.42,-.32],[3.3,.42,.32])
      canopy(kit,{s:[[1.92,.14,.05,1.01],[2.12,.42,.36,.97],[2.48,.68,.74,.92],[3.1,.76,.77,.92],[3.6,.76,.66,.92],[4.2,.75,.42,.94],[4.85,.7,.14,.96]],square:2.8,bars:[.15,.3,.42,.58,.7,.85]})
      const star=.57,cone=[.16,.36],s=hercules.map(([a,...q])=>[a,...q.map(v=>v*1.02)])
      engine(kit,{x:4.05,y:-.02,z:3.9,prop:2.05,hood:true,s:[...s,[2.6,.62,.7,-.06],[4,.55,.75,-.25],[6,.45,.6,-.4],[7.6,.1,.12,-.3]],star,cone});engine(kit,{x:4.65,y:.5,z:8.2,prop:2.05,s:[...s,[2.6,.62,.66,-.05],[3.8,.5,.55,-.2],[5.2,.1,.1,-.1]],star,cone})
      // The deep fairing of the wheels below the inner engines
      for(const q of [1,-1]){kit.skin(...kit.rings([[5.7,.4,.12,-.75],[6,.5,.24,-.8],[8.5,.52,.34,-.82],[10.4,.36,.2,-.7],[11.3,.05,.04,-.62]],{z:q*3.9,around:24,fine:3,square:3}),true);for(const o of [.22,-.22])wheel(kit,8.6,-.98,q*3.9+o,.42,.26)}
      rod([5.45,.95,0],[5.4,2.1,0],.04,frame,10);ball(kit,6.3,1.03,0,[.34,.2,.3],kit.materials.glass);rod([7.35,.95,0],[7.35,1.25,0],.05,frame,10);ball(kit,7.45,1.3,0,[.34,.1,.1],frame)
      wires(kit,[[5.4,2.08,0],[23.6,4,0]]);for(const q of [1,-1]){strut(kit,[22.2,-1.2,q*.3],[22.4,-1.55,q*.35],.16,.08,frame);wheel(kit,22.45,-1.72,q*.38,.27,.17)}
      rod([1.8,-.9,-.8],[1.6,-1.05,-1.1],.02,frame);rod([1.6,-1.05,-1.1],[1.1,-1.05,-1.1],.018,frame);lights(kit,[8.8,1.07,15],[26.62,-.55,0])
    },draw:lining
  }
}
