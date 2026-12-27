import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,flexible,gills,gunTurret,lamps,lining,radial,sheet,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'

// Forms of aircraft for the register, see src/planes/more/index.js.
const lerp=(a,b,k)=>a+(b-a)*k,sky='#b4c0aa',flash=['#8f2a23','#e8e6df','#1f2f57']
const letter=(text,x,y,h,colour=sky)=>({text,x,y,h,colour})
const paint=(a,b,under,more)=>({top:[a,b],under,pattern:'bands',limit:-.3,frame:b,spinner:'#1b1c1c',cowl:a,...more})
/** Rows of a body, [x, top, bottom, half width, square], and of a wing, [z, front edge, rear edge, height, thickness], in the shape of the forms. */
const hull=rows=>rows.map(([x,t,b,w,...q])=>[x,w,(t-b)/2,(t+b)/2,...q]),leaf=rows=>rows.map(([z,a,b,...q])=>[z,a,b-a,...q])
/** A place on a wing: z out, k along the depth. */
const on=(rows,z,k)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],q)+k*lerp(a[2],b[2],q),z]}
/** Height of a wing at z, on its underside with u -1 and on top with u 1. */
const skinAt=(rows,z,u=0)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return lerp(a[3],b[3],q)+u*lerp(a[2]*a[4],b[2]*b[4],q)*(u<0?.36:.5)}
const sheets=(rows,from,step,spars,flaps)=>{
  const end=flaps.at(-1)[1],zs=Array.from({length:Math.floor((end-from)/step)+1},(_,i)=>from+i*step)
  return {lines:[...zs.map(z=>[on(rows,z,.02),on(rows,z,.98)]),...spars.map(k=>[from,...rows.map(r=>r[0]).filter(z=>z>from&&z<end),end].map(z=>on(rows,z,k)))],
    cuts:flaps.map(([a,b,k])=>[on(rows,a,1),on(rows,a,k),on(rows,b,k),on(rows,b,1)]),ribs:flaps.map(([a,b,k])=>[[on(rows,a,k)[0],on(rows,a,.99)[0],a],[on(rows,b,k)[0],on(rows,b,.99)[0],b],Math.round((b-a)*4)])}
}
/** Lines of a wing and its tail. */
const plan=(...both)=>{const [a,b]=both.map(q=>sheets(...q));return Object.fromEntries(['lines','cuts','ribs'].map(k=>[k,[...a[k],...b[k]]]))}
const rings=(from,to,n,top,low)=>Array.from({length:n+1},(_,i)=>{const x=lerp(from,to,i/n);return [[x,top],[x,low]]})
const door=(a,b,top,low)=>[[a,top],[b,top],[b,low],[a,low],[a,top]]
/** Cockpit of one man with the glass over it: from a to b, half width w. */
function cockpit(kit,{a,b,w,sill,ends,floor,seat,glass}){
  const zinc=colour(kit,'zinc')
  tub(kit,[a,b,w,sill,floor]);[a,b].forEach((x,i)=>box(kit,x,(ends[i]+floor)/2,0,[.02,ends[i]-floor,w*1.5],zinc));board(kit,{x:a+.06,y:[sill].flat()[0]-.03,w:w*.86,h:.28});airman(kit,{x:seat[0],y:seat[1]});box(kit,seat[0]+.3,seat[1]+.66,0,[.03,.42,.34],zinc,.12);canopy(kit,{frame:.015,...glass})
}
/** A barrel of a gun that fires forward from the wing: its muzzle at x, the front of the wing at to. */
function cannon(kit,x,to,y,z,cal=.02){
  const {rod}=kit,big=cal>.01
  for(const s of [1,-1]){
    if(big){rod([x,y,s*z],[to+.3,y,s*z],.026,kit.materials.steel,12);rod([x-.01,y,s*z],[x+.1,y,s*z],.036,kit.materials.black,12);rod([to-.32,y,s*z],[to+.3,y,s*z],.05,colour(kit,'cowl'),14)}else rod([to-.03,y,s*z],[to+.12,y,s*z],.035,kit.materials.black,10)
    kit.muzzles.push({at:kit.at(big?x:to-.04,y,s*z),way:[1,0,0],cal,kind:big?'burst':'mg'})
  }
}
/** A box under the wing or the body that lets air in: rows of [x, top, bottom, half width]. */
function scoop(kit,z,rows,grille=0){
  const [x,t,b,w]=rows[0],black=kit.materials.black
  kit.skin(...kit.rings(hull(rows),{z,square:4,around:28,fine:4}),true);box(kit,x-.004,(t+b)/2,z,[.012,(t-b)*.84,w*1.8],black)
  for(let i=1;i<grille;i++)box(kit,x-.012,(t+b)/2,z+w*(i/grille*2-1)*.9,[.01,(t-b)*.82,.012],colour(kit,'metal'))
}
/** Wheels that lie flat under the wing at z, with their legs to the hinge at leg. */
function stowed(kit,wing,x,z,r,leg){
  const under=colour(kit,'under')
  for(const s of [1,-1]){
    const y=skinAt(wing,z,-1),at=skinAt(wing,leg,-1),in_=z+Math.sign(leg-z)*r*.2
    kit.rod([x,y+.06,s*z],[x,y-.008,s*z],r*1.13,kit.materials.black,32);wheel(kit,x,y+.02,s*z,r,.15,'y')
    sheet(kit,[[x-.2,y-.05,s*in_],[x+.2,y-.05,s*in_],[x+.1,at-.03,s*leg],[x-.1,at-.03,s*leg]],.02,under);strut(kit,[x,y-.05,s*z],[x,at-.02,s*leg],.1,.06,colour(kit,'metal'))
  }
}
/** The tail wheel, the pitot tube under a wing and the lamps. */
function rest(kit,{tail:[tx,ty,r],pitot:[px,py,pz],lamp,end}){
  const {rod}=kit,m=colour(kit,'metal')
  wheel(kit,tx,ty,0,r,r*.7);strut(kit,[tx-.12,ty+r*1.9,0],[tx,ty+.02,0],.12,.07,m)
  rod([px+.28,py+.3,pz],[px+.28,py,pz],.014,m);rod([px+.32,py,pz],[px-.14,py,pz],.013,m);lamps(kit,lamp);ball(kit,...end,0,[.045,.03,.03],kit.materials.glass)
}
/** An aerial mast at x from y to top and its wire to the fin. */
const mast=(kit,x,y,top,to)=>{strut(kit,[x,y,0],[x+.04,top,0],.1,.035,kit.materials.frame,.05);if(to)wires(kit,[[x+.04,top-.02,0],to])}
/** A radial engine on each side: cowling of radius r and length long, the ring that gathers the exhaust in front, then the rows of the nacelle, [x, half width, half height, height]. */
function power(kit,{x,y,z,r,long,tail,prop,cone,star=9,shape,pipe=1}){
  const rust=kit.pipe??=kit.plain('#5f4636',{metalness:.45,roughness:.55}),{rod}=kit
  for(const side of [1,-1]){
    const s=side*z,o=side*pipe
    kit.skin(...kit.rings([[x+.03,r*.87,r*.87,y],[x+.1,r*.95,r*.95,y],[x+.32,r,r,y],[x+long,r,r,y],[x+long+.05,r*.9,r*.9,y],...tail.map(([a,w,h,c])=>[a,w,h,y+c])],{z:s,around:36,close:'tail',fine:4}),true)
    turned(kit,[[x+.16,r*.955],[x+.05,r*.92],[x,r*.84],[x+.05,r*.76]],{y,z:s,material:rust,sides:40});radial(kit,{x:x+.03,y,z:s,r:r*.76,lip:.01,cylinders:star,nose:.22,shaft:.05})
    rod([x+.1,y-r*.62,s+o*r*.76],[x+long+.75,y-r*.66,s+o*r*.8],.075,rust,14);rod([x+long+.74,y-r*.66,s+o*r*.8],[x+long+.76,y-r*.66,s+o*r*.8],.06,kit.materials.black,14)
    gills(kit,{x:x+long+.02,y,z:s,r:[r+.002,r+.002],long:.2,open:.05,n:18});airscrew(kit,{x:x-(cone?.06:.2),y,z:s,r:prop,spinner:cone||null,shape,back:.05})
  }
}
const day=paint('#5e666a','#444c3b','#8f989b',{spinner:sky}),earth={top:['#5d5039','#414b37'],pattern:'bands',limit:-.35,frame:'#414b37',spinner:'#1b1c1c',cowl:'#414b37'},yellow='#c9a53a'
/** Yellow front edge of the outer wing of the day fighters. */
const edged=(wing,from,to)=>({top,below,X,Z,scale})=>{for(const c of [top,below])for(const s of [1,-1]){c.strokeStyle=yellow;c.lineWidth=scale*.1;c.beginPath();for(let z=from;z<=to;z+=.1)c.lineTo(X(on(wing,z,0)[0]+.04),Z(s*z));c.stroke()}}

const wingSpit=leaf([[0,1.65,5.05,-.64,.09],[.4,1.65,4.95,-.63,.095],[.56,1.65,4.55,-.615,.115],[.8,1.66,4.32,-.59,.13],[1.2,1.67,4.2,-.55,.13],[2.4,1.72,4.05,-.425,.12],[3.3,1.8,3.88,-.33,.115],[4.2,1.95,3.57,-.235,.105],[4.8,2.08,3.27,-.17,.1],[5.2,2.22,3.03,-.13,.095],[5.45,2.38,2.86,-.105,.09],[5.615,2.6,2.7,-.09,.09]]),tailSpit=leaf([[0,7.48,8.76,.07,.09],[.3,7.55,8.8,.07,.09],[.8,7.68,8.82,.07,.085],[1.2,7.85,8.74,.07,.08],[1.42,8,8.6,.07,.08],[1.55,8.2,8.42,.07,.08]])
const wingHurri=leaf([[0,1.93,4.95,-.6,.13],[.45,1.95,4.85,-.6,.135],[.7,1.95,4.5,-.6,.155],[1.2,1.97,4.36,-.6,.165],[3.2,2.03,4.02,-.48,.15],[5.2,2.17,3.6,-.36,.125],[6.095,2.32,3.35,-.305,.11]]),tailHurri=leaf([[0,7.85,9.15,.15,.09],[1.05,8.02,9.1,.15,.08],[1.68,8.2,8.95,.15,.08]])
const wingTyph=leaf([[0,1.62,5.2,-.58,.12],[.55,1.64,5,-.59,.125],[.8,1.66,4.4,-.61,.16],[1.95,1.72,4.12,-.66,.17],[3.5,1.88,3.88,-.51,.155],[5.6,2.15,3.52,-.31,.125],[6.335,2.27,3.35,-.24,.11]]),tailTyph=leaf([[0,7.6,8.98,-.08,.1],[1.5,7.78,8.87,-.08,.085],[2.02,7.86,8.78,-.08,.08]])

const wingBeau=leaf([[0,2.02,6.6,.1,.11],[.74,2.05,6.4,.1,.115],[.95,2.05,5.8,.11,.14],[1.3,2.07,5.62,.115,.165],[3,2.11,5.42,.14,.17],[8.815,2.66,4.3,.63,.11]]),tailBeau=leaf([[0,10.4,12.05,.72,.1],[.35,10.4,12.2,.72,.1],[1.8,10.45,12.02,.72,.09],[2.72,10.56,11.75,.72,.08]])
const wingBlen=leaf([[0,2.95,7,.1,.1],[.6,2.97,6.85,.1,.105],[.8,2.97,6.35,.1,.14],[1.2,2.98,6.12,.1,.165],[2.6,3,5.98,.12,.17],[8.585,3.62,4.72,.72,.11]]),tailBlen=leaf([[0,10.6,11.7,.62,.1],[.3,10.6,11.75,.62,.1],[.72,10.62,12.18,.62,.095],[1.9,10.72,12.05,.62,.085],[2.68,10.85,11.85,.62,.08]])
const wingHamp=leaf([[0,3.7,8.95,.12,.09],[.45,3.7,8.8,.12,.095],[.7,3.71,8.42,.12,.115],[1,3.72,8.25,.12,.14],[2.7,3.8,7.7,.16,.15],[5.1,3.9,6.9,.33,.14],[10,4.05,5.28,.72,.11],[10.545,4.08,5.12,.76,.1]]),tailHamp=leaf([[0,14.6,16.33,.75,.08],[2.5,14.98,16.33,.75,.08],[3.3,15.15,16.33,.75,.07]])

export const britishWar={
  spitfire:{
    L:9.12,span:11.23,square:2.25,around:64,open:true,seed:405,round:.05,tailRound:.08,scale:165,low:-1.3,high:1.9,paint:{...day,more:edged(wingSpit,3.2,5.1)},
    body:hull([[.52,.285,-.3,.29],[.8,.3,-.48,.33],[1.05,.31,-.6,.36],[1.5,.33,-.75,.39],[2,.35,-.85,.41],[2.5,.36,-.9,.42,2.3],[3.05,.4,-.91,.42,2.4],[3.35,.47,-.92,.42,2.45],[4.2,.51,-.91,.41,2.4],[5,.5,-.86,.37],[6,.42,-.77,.29],[7,.3,-.66,.19],[7.5,.25,-.6,.14],[8,.2,-.53,.08],[8.5,.14,-.46,.035]]),
    holes:[[3.34,4.18,.2,2,-.32,.32]],wing:wingSpit,tail:tailSpit,
    fins:[{round:.06,start:.05,s:[[-.44,8.44,.4,0,.06],[-.25,8.2,.79,0,.06],[.05,7.85,1.24,0,.075],[.25,7.55,1.55,0,.075],[.42,7.8,1.3,0,.085],[.7,8.03,1.04,0,.09],[1,8.27,.7,0,.09],[1.14,8.4,.48,0,.085],[1.23,8.52,.26,0,.08]]}],
    plan:plan([wingSpit,.9,.55,[.16,.45],[[.7,2.95,.86],[3,5.1,.78]]],[tailSpit,.3,.5,[.3],[[.2,1.35,.64]]]),
    profile:{cuts:[[[8.52,1.22],[8.5,-.42]],door(3.72,4.16,.22,-.24),[[.56,.1],[2.55,.12],[2.55,-.55],[1.1,-.52]],[[2.55,.36],[2.55,-.6]],door(5.25,5.6,.1,-.3)],lines:[...rings(4.5,7.3,7,.5,-.86),...rings(.56,1.9,3,.3,-.7),[[4.4,.28],[7.6,.12]],[[4.4,-.3],[7.6,-.2]],[[2.6,.12],[3.6,.12]]],ribs:[[[8.55,9.05,-.2],[8.57,8.85,1],7]]},
    soot:[[1.9,.05,2.2,.24,.16]],
    signs:{kind:'raf',wing:[4.1,.42,.55],body:[5.75,-.12,.33],letters:[letter('QJ',4.82,-.12,.5),letter('S',6.4,-.12,.46)],bands:[{x:6.78,w:.42,colours:[sky]}],flash:[7.98,.55,.55,.5,flash]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black
      airscrew(kit,{x:.52,y:0,r:1.6,shape:[.07,.17,.12],spinner:[.29,.52,1.15],back:.03})
      exhausts(kit,{x:.92,y:.1,z:.36,step:.33,n:3,long:.24,r:.055,out:.07,flat:1.5,fall:.005})
      cockpit(kit,{a:3.35,b:4.17,w:.32,sill:[.21,.23],ends:[.42,.47],floor:-.5,seat:[3.82,-.32],glass:{square:2.5,s:[[3.3,.33,.17,.22],[3.55,.325,.42,.22],[3.72,.335,.47,.21],[4,.335,.47,.21],[4.17,.33,.43,.22],[4.58,.2,.2,.36]],bars:[.3,.7]}})
      // Mirror over the windscreen
      box(kit,3.56,.665,0,[.03,.05,.14],black);cannon(kit,.95,1.72,-.44,2.3);for(const z of [3.32,4.25])cannon(kit,0,on(wingSpit,z,0)[0],skinAt(wingSpit,z),z,.0077)
      for(const s of [1,-1])ball(kit,3.02,skinAt(wingSpit,2.3,1)-.01,s*2.3,[.38,.07,.12],colour(kit,'cowl'),.03)
      // Radiator to starboard, oil cooler to port, air for the carburettor under the engine
      scoop(kit,1.72,[[2.75,-.6,-.93,.36],[2.95,-.55,-.97,.38],[3.5,-.52,-.92,.38],[4.05,-.52,-.7,.34]],8);scoop(kit,-1.6,[[2.8,-.6,-.79,.17],[3,-.56,-.82,.18],[3.5,-.54,-.79,.17],[4,-.53,-.62,.13]],4);scoop(kit,0,[[1.85,-.76,-.96,.1],[2.05,-.74,-.98,.12],[2.5,-.8,-.93,.08]])
      stowed(kit,wingSpit,2.35,1.62,.32,.62);mast(kit,4.95,.48,1.36,[8.6,1.24,0]);rod([4.72,.5,0],[4.72,.54,0],.05,kit.materials.glass,14)
      rest(kit,{tail:[8.32,-.68,.13],pitot:[2.35,-.45,-4.4],lamp:[2.42,-.1,5.5],end:[9.1,.15]})
    },draw:lining
  },
  hurricane:{
    L:9.58,span:12.19,square:2.3,around:64,open:true,seed:409,round:.75,tailRound:.5,scale:160,low:-1.3,high:2,paint:paint('#66543a','#9a8558','#7f9bab',{spinner:'#7a2a22',frame:'#66543a',limit:-.45}),
    body:hull([[.55,.25,-.28,.26],[.8,.31,-.42,.32],[1.1,.36,-.54,.37],[1.5,.41,-.68,.41],[1.8,.45,-.77,.43],[2.4,.49,-.79,.45],[2.85,.55,-.79,.45,2.5],[3.2,.64,-.79,.45,2.5],[4.1,.77,-.78,.43,2.4],[5,.65,-.76,.38],[6,.46,-.72,.3],[7,.27,-.69,.2],[7.6,.23,-.68,.14],[8.4,.18,-.66,.07],[8.86,.12,-.52,.03]]),
    holes:[[2.86,4.02,.34,2,-.33,.33]],wing:wingHurri,tail:tailHurri,
    fins:[{round:.22,start:.06,s:[[-.68,8.5,.65,0,.06],[-.3,8.35,1.12,0,.06],[.23,7.55,1.98,0,.075],[.6,7.98,1.51,0,.09],[1,8.32,1.02,0,.09],[1.3,8.55,.62,0,.08]]}],
    plan:plan([wingHurri,.75,.6,[.15,.48],[[.8,2.7,.84],[3.1,5.65,.76]]],[tailHurri,.3,.6,[.3],[[.2,1.45,.6]]]),
    profile:{cuts:[[[8.88,1.3],[8.86,-.62]],[[2.35,.48],[2.3,-.7]],[[.6,.08],[2.3,.08]],door(4.05,4.7,.35,-.2),[[4.05,.72],[4,-.7]]],lines:[...rings(.6,2.2,3,.4,-.7),...[.42,.26,.1,-.06,-.22,-.38,-.54].map(y=>[[4.1,y],[7.7,y*.55-.13]]),...rings(4.75,7.4,5,.6,-.7)],ribs:[[[8.92,9.5,-.25],[8.92,9.35,1],8]]},
    soot:[[1.95,.06,2.4,.24,.16]],
    signs:{kind:'raf',wing:[4.55,.42,.6],body:[5.75,-.1,.38],letters:[letter('AK',4.72,-.08,.5,'#dfe0d6'),letter('W',6.6,-.14,.46,'#dfe0d6')],flash:[8.02,.45,.6,.6,flash]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black
      airscrew(kit,{x:.55,y:0,r:1.68,shape:[.07,.17,.12],spinner:[.265,.55,1.1],back:.03})
      exhausts(kit,{x:.95,y:.12,z:.385,step:.32,n:3,long:.24,r:.055,out:.07,flat:1.5,fall:.01})
      cockpit(kit,{a:2.87,b:4.01,w:.33,sill:[.35,.45],ends:[.5,.72],floor:-.42,seat:[3.55,-.16],glass:{square:2.7,s:[[2.81,.34,.17,.36],[3.05,.34,.42,.38],[3.38,.35,.46,.4],[3.72,.35,.44,.42],[4.06,.33,.37,.45]],bars:[.16,.33,.5,.67,.84]}})
      box(kit,3.02,.825,0,[.03,.05,.14],black);for(const z of [1.75,2.25])cannon(kit,1.05,2,skinAt(wingHurri,z),z)
      for(const s of [1,-1])for(const z of [1.75,2.25])ball(kit,2.95,skinAt(wingHurri,z,1)-.02,s*z,[.32,.06,.1],colour(kit,'cowl'),.03)
      scoop(kit,0,[[3.08,-.72,-1.06,.3],[3.3,-.7,-1.1,.33],[3.9,-.7,-1.08,.33],[4.45,-.72,-.9,.3]],8);scoop(kit,0,[[1.9,-.7,-.87,.1],[2.05,-.7,-.89,.11],[2.35,-.74,-.84,.08]])
      stowed(kit,wingHurri,2.5,.62,.34,1.95);mast(kit,5.28,.58,1.3,[8.66,1.28,0])
      for(const s of [1,-1]){const x=on(wingHurri,3,0)[0];box(kit,x+.06,-.49,s*3,[.14,.15,.3],kit.materials.glass);ball(kit,x+.1,-.49,s*3,[.04,.06,.06],colour(kit,'metal'))}
      rod([4.62,.7,0],[4.62,.76,0],.05,kit.materials.glass,14);rest(kit,{tail:[8.2,-.84,.14],pitot:[2.45,-.66,-4.7],lamp:[2.62,-.31,5.98],end:[9.5,.25]})
    },draw:lining
  },
  typhoon:{
    L:9.73,span:12.67,square:2.2,around:64,open:true,seed:419,round:.8,tailRound:.5,scale:155,low:-1.6,high:2.1,paint:{...day,limit:-.55,more:edged(wingTyph,3.7,5.6)},
    body:hull([[.74,.42,-.46,.44],[1.1,.46,-.74,.52],[1.5,.5,-.92,.56],[2.3,.53,-1.08,.6,2.4],[3.1,.53,-1.1,.6,2.6],[4.1,.51,-1.08,.58,2.6],[5.3,.44,-1,.46],[6,.37,-.93,.38],[7,.27,-.83,.26],[8,.18,-.75,.15],[8.6,.1,-.7,.07],[9,0,-.62,.03]]),
    holes:[[3.2,4.45,.3,2,-.41,.41]],wing:wingTyph,tail:tailTyph,
    fins:[{round:.12,start:.05,s:[[-.8,8.75,.6,0,.06],[-.6,8.5,1.08,0,.06],[-.2,8.25,1.45,0,.065],[.18,7.95,1.77,0,.07],[.6,8.22,1.5,0,.085],[1,8.45,1.2,0,.085],[1.3,8.72,.78,0,.08],[1.48,8.95,.4,0,.08]]}],
    plan:plan([wingTyph,.95,.6,[.16,.46],[[.85,3.4,.84],[3.5,5.85,.78]]],[tailTyph,.3,.6,[.3],[[.2,1.75,.62]]]),
    profile:{cuts:[[[9.12,1.48],[9.1,-.8]],door(3.36,4.05,.36,-.3),[[.78,.12],[2.55,.12],[2.55,-.5],[.9,-.45]],[[2.55,.5],[2.55,-.95]],[[7.55,.24],[7.55,-.8]],door(5,5.5,.2,-.3)],lines:[...rings(4.6,8,8,.5,-1.05),...rings(1.2,2.2,2,.5,-.9),[[4.3,.2],[7.9,.02]],[[4.3,-.4],[7.9,-.36]]],ribs:[[[9.15,9.7,-.4],[9.16,9.55,1.1],8]]},
    soot:[[2.2,-.1,2.8,.26,.17]],
    signs:{kind:'raf',wing:[4.65,.42,.58],body:[6,-.3,.4],letters:[letter('US',4.85,-.28,.55),letter('A',6.75,-.3,.5)],bands:[{x:7.1,w:.42,colours:[sky]}],flash:[8.22,.55,.6,.6,flash]},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl'),black=kit.materials.black
      airscrew(kit,{x:.74,y:0,r:2.13,shape:[.07,.16,.11],spinner:[.44,.74,1.15],back:.03})
      exhausts(kit,{x:1.02,y:-.07,z:.545,step:.19,n:6,long:.17,r:.055,out:.07,flat:1.4,fall:-.002})
      // The deep radiator under the engine with the oil cooler in its middle
      const s=[[.84,-.42,-1.24,.42],[1,-.4,-1.32,.46],[1.5,-.45,-1.34,.47],[2,-.6,-1.29,.44],[2.3,-.8,-1.18,.36]];kit.skin(...kit.rings(hull(s),{square:2.7,around:40,fine:4}),true)
      kit.rod([.86,-.83,0],[.83,-.83,0],.39,black,36);turned(kit,[[.8,.15],[.8,.19],[.95,.2]],{y:-.83,material:cowl});turned(kit,[[.82,.38],[.8,.4],[.86,.425]],{y:-.83,material:cowl,sides:40});for(let i=0;i<8;i++){const q=i*Math.PI/4;rod([.815,-.83+Math.cos(q)*.18,Math.sin(q)*.18],[.815,-.83+Math.cos(q)*.39,Math.sin(q)*.39],.01,colour(kit,'metal'),6)}
      box(kit,2.36,-1.1,0,[.2,.02,.6],cowl,-.35)
      cockpit(kit,{a:3.22,b:4.43,w:.41,sill:[.32,.32],ends:[.48,.5],floor:-.5,seat:[3.85,-.28],glass:{square:3.4,s:[[3.12,.34,.12,.38],[3.4,.41,.5,.32],[4.07,.42,.51,.32],[4.62,.37,.42,.34]],bars:[.2,.35,.65,.8]}})
      kit.skin(...kit.rings([[4.62,.37,.42,.34],[5,.28,.27,.36],[5.5,.03,.03,.4]],{square:2.6,around:32,fine:5}),true);box(kit,3.4,.84,0,[.04,.05,.16],black)
      for(const z of [2.5,3.3])cannon(kit,.85,on(wingTyph,z,0)[0],skinAt(wingTyph,z),z)
      stowed(kit,wingTyph,2.45,.95,.36,2.4);mast(kit,4.68,.66,1.4,[8.75,1.34,0])
      for(const s of [1,-1]){const x=on(wingTyph,4.2,0)[0];box(kit,x+.07,skinAt(wingTyph,4.2),s*4.2,[.15,.14,.28],kit.materials.glass);ball(kit,x+.12,skinAt(wingTyph,4.2),s*4.2,[.04,.055,.055],colour(kit,'metal'))}
      rod([5.15,.55,0],[5.15,.62,0],.05,kit.materials.glass,14);rest(kit,{tail:[8.15,-.78,.15],pitot:[2.4,-.55,-5.2],lamp:[2.5,-.25,6.22],end:[9.72,.2]})
    },draw:lining
  },
  beaufighter:{
    L:12.7,span:17.63,square:2.3,around:64,open:true,seed:421,round:1.1,tailRound:.55,scale:100,low:-1.5,high:2.9,paint:{...day,spinner:'#1b1c1c',cowl:'#444c3b',limit:.12},
    body:hull([[.5,.34,.16,.08],[.56,.46,0,.24],[.72,.6,-.18,.38],[1,.75,-.36,.52],[1.4,.88,-.5,.62],[1.8,.98,-.58,.68],[2.2,1.1,-.62,.71],[2.6,1.32,-.65,.72],[4,1.36,-.65,.72],[5,1.34,-.63,.71],[6.3,1.26,-.59,.68],[7,1.17,-.55,.62],[8,1.05,-.46,.54],[9,.95,-.38,.44],[10,.83,-.3,.32],[11,.75,-.22,.17],[12,.6,-.02,.06],[12.4,.5,.12,.02]]),
    holes:[[1.72,2.56,.66,2,-.5,.5]],wing:wingBeau,tail:tailBeau,
    fins:[{round:.3,start:.12,s:[[-.06,11.5,.75,0,.06],[.3,11,1.62,0,.06],[.83,10.1,2.57,0,.07],[1.25,10.5,2.1,0,.08],[2.05,11.22,1.13,0,.085],[2.47,11.7,.5,0,.08]]}],
    plan:plan([wingBeau,1.2,.9,[.14,.42],[[1.1,5.3,.82],[5.95,8.4,.76]]],[tailBeau,.4,.7,[.3],[[.3,2.45,.6]]]),
    profile:{cuts:[[[11.35,2.2],[11.45,1.2],[11.75,.1]],door(12.35,12.66,.8,.32),door(2.9,3.7,.1,-.45),door(6.6,7.4,.6,-.35)],lines:[...rings(1.2,10.2,11,1.25,-.6),[[2.7,.75],[10.2,.5]],[[2.7,.2],[10.2,.15]]],ribs:[[[11.6,12.6,.4],[11.45,12.35,2.1],9]]},
    signs:{kind:'raf',wing:[6.6,.42,.85],body:[8.35,.3,.44],letters:[letter('NG',7.05,.32,.75,'#8f2a23'),letter('R',9.4,.28,.62,'#8f2a23')],flash:[10.75,1.12,.66,.62,flash]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,metal=colour(kit,'metal')
      cockpit(kit,{a:1.74,b:2.55,w:.5,sill:[.68,.8],ends:[.86,1.1],floor:-.1,seat:[2.25,.3],glass:{square:3.2,s:[[1.67,.51,.22,.7],[1.98,.52,.58,.71],[2.1,.53,.6,.72],[2.6,.54,.56,.78]],bars:[.18,.36,.64,.82]}})
      // The second man looks out of his dome
      canopy(kit,{s:[[5.85,.06,.04,1.2],[5.98,.28,.27,1.14],[6.25,.36,.36,1.12],[6.6,.28,.27,1.12],[7.02,.04,.03,1.16]],square:2,bars:[.2,.5,.8]});airman(kit,{x:6.3,y:.55,way:-1,seat:false})
      ball(kit,.54,.25,0,[.06,.1,.09],colour(kit,'cowl'));power(kit,{x:.44,y:0,z:2.8,r:.7,long:1.32,prop:1.94,cone:[.27,.4],star:7,tail:[[2.3,.63,.66,-.02],[3.1,.58,.72,-.13],[3.9,.45,.66,-.2],[4.5,.22,.38,-.2],[4.85,.04,.06,-.1]]})
      for(const s of [1,-1]){
        // Air for the carburettor over the cowling, wheel in its doors
        scoop(kit,s*2.8,[[1.38,.92,.66,.13],[1.6,.94,.6,.17],[2,.86,.5,.15],[2.35,.66,.45,.08]],3);wheel(kit,3.75,-.55,s*2.8,.44,.26)
        rod([2.12,.1,s*4.25],[2.6,.14,s*4.25],.15,colour(kit,'cowl'),20);rod([2.105,.1,s*4.25],[2.13,.1,s*4.25],.12,black,20)
      }
      // Four cannon under the nose, six machine guns in the wing: four to starboard, two to port
      for(const z of [.2,.42])for(const s of [1,-1]){const x=z>.3?.92:.72;rod([x,-.3-(.42-z)*.12,s*z],[x+.6,-.3-(.42-z)*.12,s*z],.05,black,14);rod([x-.06,-.3-(.42-z)*.12,s*z],[x+.1,-.3-(.42-z)*.12,s*z],.028,kit.materials.steel,12);kit.muzzles.push({at:kit.at(x-.08,-.33,s*z),way:[1,0,0],cal:.02,kind:'burst'})}
      for(const z of [5.5,5.75,6,6.25,-5.75,-6]){const [x]=on(wingBeau,Math.abs(z),0),y=skinAt(wingBeau,Math.abs(z));rod([x-.12,y,z],[x+.1,y,z],.026,black,10);kit.muzzles.push({at:kit.at(x-.14,y,z),way:[1,0,0],cal:.0077,kind:'mg'})}
      // Aerials of the radar: an arrow on the nose, rods in front of the wing
      rod([.52,.25,0],[.16,.27,0],.022,metal);for(const s of [1,-1]){rod([.18,.27,0],[.42,.27,s*.42],.014,metal,6);rod([.3,.27,0],[.5,.27,s*.34],.012,metal,6);const x=on(wingBeau,7.3,0)[0];rod([x+.1,.5,s*7.3],[x-.3,.5,s*7.3],.016,metal,6);for(const k of [-.28,-.1])rod([x+k,.2,s*7.3],[x+k,.8,s*7.3],.011,metal,6)}
      mast(kit,4.25,1.3,2.35,[11.75,2.42,0]);rod([5.2,-.6,0],[5.24,-1,0],.014,metal)
      rest(kit,{tail:[10.15,-.38,.2],pitot:[2.7,.05,-7.6],lamp:[2.98,.62,8.62],end:[12.66,.55]})
    },draw:lining
  },
  blenheim:{
    L:12.98,span:17.17,square:2.3,around:64,open:true,seed:431,round:1.1,tailRound:.6,scale:100,low:-1.4,high:2.9,paint:{...earth,under:'#a3b3a4',limit:.02},
    body:hull([[.02,.02,-.07,.06],[.12,.13,-.2,.2],[.3,.28,-.42,.36],[.52,.38,-.64,.47,2.6],[1,.5,-.7,.54,2.6],[1.7,.57,-.74,.57,3],[2.2,.76,-.76,.58,3],[2.6,.93,-.77,.59,2.8],[4,.91,-.77,.6],[5,.89,-.7,.6],[6.5,.87,-.57,.56],[7.6,.85,-.47,.49],[8,.84,-.42,.46],[9,.83,-.3,.37],[10,.81,-.18,.27],[10.7,.77,-.1,.19],[11.5,.65,-.02,.1],[12.4,.4,.12,.02]]),
    holes:[[-.1,1.62,0,1,-.6,.6],[1.84,2.58,.36,2,-.45,.45]],wing:wingBlen,tail:tailBlen,
    fins:[{round:.3,start:.1,s:[[.02,11.5,.95,0,.06],[.3,11.1,1.72,0,.06],[.8,10.5,2.47,0,.07],[1.45,11.05,1.82,0,.085],[2,11.55,1.13,0,.085],[2.48,11.98,.48,0,.08]]}],
    plan:plan([wingBlen,1.4,.9,[.15,.45],[[1.2,5.1,.82],[5.1,7.8,.76]]],[tailBlen,.4,.7,[.3],[[.72,2.4,.6]]]),
    profile:{cuts:[[[11.6,2.05],[11.75,1.25],[12,1.24],[12,.05]],door(12.86,12.98,1.05,.6),[[3,-.35],[6.2,-.35]],door(7.9,8.6,.6,.0)],lines:[...rings(1.75,10.3,11,.8,-.7),[[2.7,.35],[10.3,.42]],[[2.7,-.1],[10.3,.12]]],ribs:[[[11.8,12.9,.4],[11.7,12.6,2.1],9]]},
    windows:[{x:2.9,y:.64,n:2,step:.32,w:.27,h:.14}],
    signs:{kind:'raf',wing:[6.3,.42,.85],body:[8.9,.27,.38],letters:[letter('WV',7.75,.36,.56,'#a9aeab'),letter('Z',9.75,.36,.52,'#a9aeab')],flash:[11,1.12,.66,.62,flash]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,frame=kit.materials.frame,metal=colour(kit,'metal')
      // Glass nose with the place of the navigator, who aims the bombs, and a flat pane below
      canopy(kit,{s:[[.02,.05,.03,0],[.14,.21,.14,0],[.34,.38,.29,0],[.75,.5,.44,0],[1.2,.55,.53,0],[1.62,.57,.57,0]],square:2.6,bars:[.12,.27,.5,.73,.88],frame:.014})
      tub(kit,[.72,1.6,.42,[0,0],-.42]);box(kit,1.6,.05,0,[.02,.8,.8],colour(kit,'zinc'));airman(beside(kit,.12),{x:1.25,y:-.38,vest:false});box(kit,.62,-.05,-.12,[.3,.03,.4],colour(kit,'zinc'))
      sheet(kit,[[.1,-.21,.12],[.5,-.655,.26],[.5,-.655,-.26],[.1,-.21,-.12]],.02,kit.materials.glass);for(const s of [1,-1])rod([.09,-.21,s*.13],[.5,-.66,s*.28],.014,frame,6)
      cockpit(kit,{a:1.86,b:2.57,w:.45,sill:[.4,.55],ends:[.52,.76],floor:-.35,seat:[2.35,.06],glass:{square:3.2,s:[[1.82,.46,.2,.36],[2.06,.48,.52,.42],[2.6,.5,.46,.5],[3.1,.42,.07,.87]],bars:[.17,.35,.65,.83]}})
      gunTurret(kit,{x:7.1,y:.83,r:.37,high:.33,deep:.1,face:Math.PI,guns:2,gap:.1,rise:.22,long:.6,seat:-.5})
      // Two guns under the nose that fire aft, one in the port wing
      ball(kit,1.15,-.78,0,[.42,.19,.24],colour(kit,'under'));box(kit,1.42,-.8,0,[.2,.12,.34],kit.materials.glass);for(const s of [.07,-.07]){rod([1.3,-.83,s],[1.95,-.87,s],.018,kit.materials.steel,10);kit.muzzles.push({at:kit.at(1.96,-.87,s),way:[-1,-.05,0],cal:.0077,kind:'mg'})}
      rod([2.97,.15,-3.1],[3.2,.15,-3.1],.028,black,10);kit.muzzles.push({at:kit.at(2.95,.15,-3.1),way:[1,0,0],cal:.0077,kind:'mg'})
      power(kit,{x:1.74,y:.1,z:2.2,r:.6,long:.9,prop:1.6,star:9,tail:[[3,.55,.57,-.02],[3.6,.52,.57,-.06],[4.2,.36,.42,-.12],[4.65,.08,.1,-.16]]})
      for(const s of [1,-1]){
        // Blisters over the valves, the doors of the wheel and its tyre that stays half in the open
        for(let i=0;i<9;i++){const q=(i+.5)/9*2*Math.PI;ball(kit,2.02,.1+Math.cos(q)*.6,s*2.2+Math.sin(q)*.6,[.13,.045,.045],colour(kit,q>1.7&&q<4.6?'under':'cowl'))}
        wheel(kit,4.25,-.32,s*2.2,.4,.22);const x=on(wingBlen,4.6,0)[0];box(kit,x+.08,skinAt(wingBlen,4.6),s*4.6,[.16,.2,.4],kit.materials.glass)
      }
      mast(kit,4.68,.88,1.86,[11.95,2.42,0]);for(const x of [4.4,5.2,6.1])ball(kit,x,x<5?.9:.88,0,[.06,.05,.05],kit.materials.glass)
      strut(kit,[.6,-.66,0],[.62,-1.2,0],.07,.04,frame);rod([.64,-1.2,0],[.4,-1.2,0],.016,metal)
      rest(kit,{tail:[11.35,-.42,.2],pitot:[3.5,.3,-7.4],lamp:[3.98,.7,8.42],end:[12.97,.7]})
    },draw:lining
  },
  hampden:{
    L:16.33,span:21.09,square:2.9,around:64,open:true,seed:433,round:.6,tailRound:.6,scale:88,low:-1.4,high:2.5,paint:{...earth,under:'#17191a',limit:-.12},
    body:hull([[.6,.6,-.88,.33],[1,.72,-.94,.37],[1.6,.85,-.96,.4],[2.2,.98,-.98,.42,3.2],[3.36,1.12,-1,.44,3.2],[3.4,1.38,-1,.44,3.2],[5,1.37,-1.03,.45,3.2],[6.4,1.38,-1.06,.45,3.2],[6.44,.97,-1.06,.45,3.2],[7.2,.96,-1.05,.45,3.2],[7.24,.96,-.12,.45,2.4],[8,.95,-.04,.44,2.4],[9,.94,.05,.42,2.3],[11,.91,.2,.35,2.2],[13,.88,.35,.26,2.2],[14.9,.85,.48,.16],[15.55,.82,.55,.08]]),
    holes:[[2.3,3.34,.78,2,-.36,.36],[6.5,7.18,.6,2,-.36,.36]],wing:wingHamp,tail:tailHamp,
    fins:[{z:2.55,start:.16,round:.3,s:[[.42,15,1.02,0,.07],[.8,14.88,1.44,0,.08],[1.4,15.1,1.22,0,.08],[1.85,15.38,.93,0,.075],[2.12,15.55,.7,0,.07]]}],
    plan:plan([wingHamp,1.4,1,[.14,.42],[[1.1,5.05,.8],[5.15,10,.78]]],[tailHamp,.4,.8,[.3],[[.3,2.45,.55]]]),
    profile:{cuts:[[[15.4,1.75],[15.52,1.75],[15.52,.9]],door(16.1,16.3,1.2,.95),[[2.4,-.72],[7.1,-.75]],door(4,4.45,1.36,1.18)],lines:[...rings(1.4,6.2,7,1.2,-.95),...rings(8,14.5,10,.9,.1),[[3.5,.75],[14.6,.68]],[[1.3,-.45],[7.1,-.5]]],ribs:[[[15.55,16.28,.95],[15.55,16.22,1.7],4]]},
    windows:[{x:.8,y:.12,n:2,step:.28,w:.25,h:.6},{x:7.0,y:-.5,w:.2,h:.32}],
    signs:{kind:'raf',wing:[7.6,.42,.85],body:[11.6,.56,.29],letters:[letter('PL',9.95,.52,.62,'#a9aeab'),letter('K',12.6,.62,.5,'#a9aeab')],flash:[15.02,1.12,.42,.42,flash]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,frame=kit.materials.frame,metal=colour(kit,'metal'),zinc=colour(kit,'zinc')
      // Glass nose of the navigator
      kit.cabin({s:[[0,.05,.07,-.2],[.08,.14,.25,-.18],[.25,.23,.48,-.16],[.42,.29,.63,-.15],[.6,.33,.74,-.14]],square:2.7,bars:[0,.12,.25,.38,.5,.62,.75,.88]});airman(kit,{x:.95,y:-.45,vest:false,seat:false});box(kit,1.05,-.15,0,[.02,1.3,.6],black)
      rod([.5,-.05,0],[.02,-.08,0],.03,black,10);rod([.02,-.08,0],[-.42,-.1,0],.017,kit.materials.steel,10);kit.muzzles.push({at:kit.at(-.44,-.1,0),way:[1,-.04,0],cal:.0077,kind:'mg'})
      rod([1.1,.74,-.18],[.75,.7,-.18],.022,black,10);kit.muzzles.push({at:kit.at(.72,.7,-.18),way:[1,0,0],cal:.0077,kind:'mg'})
      cockpit(kit,{a:2.32,b:3.33,w:.36,sill:[.8,.88],ends:[.92,1.05],floor:.0,seat:[2.95,.38],glass:{square:3.4,s:[[2.26,.37,.17,.8],[2.55,.38,.59,.8],[2.98,.395,.6,.81],[3.38,.4,.55,.84]],bars:[.17,.34,.66,.83]}})
      // Gunner on top behind his hood, a second one under the body
      tub(kit,[6.52,7.16,.36,[.72,.72],.0]);airman(kit,{x:6.85,y:.42,way:-1,seat:false});flexible(kit,{x:7.12,y:1.16,guns:2,rise:.12,long:.75,gap:.08,ring:.3})
      canopy(kit,{s:[[6.42,.4,.66,.73],[6.75,.42,.8,.72],[7.05,.4,.75,.72],[7.32,.27,.42,.82],[7.47,.05,.05,.97]],square:2.3,bars:[.2,.4,.6,.8]})
      kit.cabin({s:[[7.24,.41,.44,-.56],[7.5,.38,.39,-.48],[7.8,.28,.27,-.3],[8.05,.06,.06,-.1]],square:2.8,bars:[0,.5,.6,.75,.9]});airman(kit,{x:7.15,y:-.8,way:-1,seat:false});for(const s of [.08,-.08]){rod([7.4,-.5,s],[7.8,-.62,s],.034,black,10);rod([7.8,-.62,s],[8.35,-.78,s],.017,kit.materials.steel,10);kit.muzzles.push({at:kit.at(8.36,-.79,s),way:[-1,-.3,0],cal:.0077,kind:'mg'})}
      power(kit,{x:2.24,y:.1,z:2.72,r:.68,long:.95,prop:1.75,cone:[.2,.42],star:9,tail:[[3.5,.62,.62,-.02],[4.4,.56,.62,-.06],[5.4,.4,.45,-.06],[6.2,.12,.14,.02],[6.5,.02,.02,.05]]})
      for(const s of [1,-1]){wheel(kit,5.35,-.2,s*2.72,.42,.24);scoop(kit,s*2.72,[[3.28,.96,.74,.12],[3.45,.97,.7,.14],[4,.8,.6,.08]],2)}
      mast(kit,4.35,1.32,2.12);wires(kit,[[4.39,2.1,0],[15.7,2.1,2.55]],[[4.39,2.1,0],[15.7,2.1,-2.55]]);kit.add(kit.solid(...kit.rings([[5.1,.03,.03,1.55],[5.2,.1,.1,1.55],[5.5,.09,.09,1.55],[5.75,.01,.01,1.55]],{around:14,fine:3})),frame);rod([5.35,1.3,0],[5.35,1.5,0],.03,frame)
      rod([1.5,-.94,.2],[1.5,-1.18,.2],.014,metal);rod([1.52,-1.18,.2],[1.15,-1.18,.2],.013,metal)
      strut(kit,[13.35,.4,0],[13.55,.12,0],.14,.07,metal);wheel(kit,13.6,.06,0,.2,.14);lamps(kit,[4.45,.76,10.45]);ball(kit,15.6,.7,0,[.05,.03,.03],kit.materials.glass)
    },draw:lining
  }
}
