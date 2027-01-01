import {classOf,fineSteel} from '../steelShip.js'
import {steelFittings} from '../steelFittings.js'
import {heavy,houses,light as flak,medium,turretTop} from '../shipyard/bismarck/yard.js'

// The Bismarck to walk on: the measured model of the ships register, and what one sees of her from two steps away. Metres: x ahead, y up, z to starboard.
// Walls, decks, guns, masts and funnel stand where the plans of the yard have them. The places of the small gear on deck, of the ladders and of most
// doors are reconstructed, as ships of her time had them.
const at=frame=>frame-122.225,up=z=>z-9.33,mix=(a,b,k)=>a+(b-a)*k,both=[1,-1]
/** Heights of the decks above the water. */
export const levels={deck:5.9,house:8.52,after:10.99,hangar:13.57,bridge:13.77,night:13.27,open:16.24,mast:18.62,admiral:23.07,foretop:29.57}
const half=(edge,x)=>{const f=x+122.225,i=Math.max(1,edge.findIndex(p=>p[0]>=f)),[a,u]=edge[i-1],[b,v]=edge[i];return b>a?mix(u,v,Math.max(0,Math.min(1,(f-a)/(b-a)))):v}

/**
 * Ways between the decks. path: corners of the way; inside: through a door and up the stairs behind it, which are not shown.
 * draw: what is built there. Everything stands on both sides of the ship but for what lies on the middle line.
 */
function waysOf(Y){
  const L=levels,out=[],add=(path,more={})=>{for(const s of more.once?[1]:both)out.push({...more,side:s,path:path.map(([x,y,z])=>[x,y,z*s])})}
  const ship=houses[0][3],after=houses[1][3]
  // From the upper deck to the superstructure deck: aft, midships and forward
  for(const x of [-46,-14.6,40.4]){const w=half(ship,x);add([[x,Y(x),w+2],[x,Y(x),w+1.75],[x,L.house,w+.1],[x,L.house,w-.55]],{draw:'stairs'})}
  // Over the beam of the catapult
  add([[-12.2,L.house,8.4],[-11.7,L.house,8.4],[-10.75,9.5,8.4],[-8.95,9.5,8.4],[-8,L.house,8.4],[-7.5,L.house,8.4]],{draw:'over'})
  // Beside the 15 cm turrets, where the deck is narrow
  add([[-28,Y(-28),16.5],[-26,Y(-26),16.82],[-22.6,Y(-22.6),16.85],[-20.6,Y(-20.6),16.6]],{narrow:true})
  add([[5.4,Y(5.4),16.7],[7.2,Y(7.2),17.2],[11,Y(11),17.2],[13,Y(13),16.7]],{narrow:true})
  // To the roof of the hangar and so to the bridge deck
  add([[-2.6,L.house,8.45],[-2.2,L.house,8.45],[1.7,L.hangar,8.45],[2.1,L.hangar,8.45],[2.1,L.hangar,7.05]],{draw:'high'})
  add([[12.8,L.bridge,5.15],[16.8,L.bridge,5.1],[17.35,L.bridge,5.7],[17.5,L.bridge,7.17],[22.6,L.bridge,7.17],[26,L.bridge,6.75]],{narrow:true})
  // Through the doors of the tower to the open bridge
  add([[27.8,L.bridge,half(houses[9][3],27.8)+.5],[22.75,L.open,2.6]],{inside:true,door:[[27.8,L.bridge,1],[22.17,L.open,2.6]]})
  add([[23.4,L.open,5.6],[21.6,L.open,5.95],[20.6,L.open,5.85],[20.6,L.mast,4.1],[20.6,L.mast,3.4]],{draw:'stairs',foot:2})
  add([[16.4,L.mast,2.7],[13.4,L.admiral,2.75]],{inside:true,door:[[16.4,L.mast,1.84],[13.4,L.admiral,2]]})
  add([[16.2,L.admiral,2.6],[16.9,L.foretop,3]],{inside:true,door:[[16.2,L.admiral,1.86]],hatch:[16.9,L.foretop,3]})
  // The after superstructure
  add([[-38.2,L.house,half(after,-38.2)+.55],[-36,L.after,4.6]],{inside:true,door:[[-38.2,L.house,half(after,-38.2)],[-36,L.after,4]]})
  add([[-31.5,L.after,5.5],[-31.5,L.after,5.35],[-31.5,L.night,4.1],[-31.5,L.night,3.4]],{draw:'stairs'})
  // Over the breakwater
  add([[90.6,Y(90.6),4],[91.3,Y(91.3),4],[92.6,Y(92.6)+1,4],[93.3,Y(93.3)+1,4],[94.6,Y(94.6),4],[95.2,Y(95.2),4]],{draw:'over'})
  return out
}

/** Takes a piece out of the rails where a ladder arrives. ends: pairs of points of thin lines. */
function gapped(ends,colour,gates){
  const out=[],tint=[]
  for(let i=0;i<ends.length;i+=6){
    let pieces=[[0,1]];const p=ends.subarray(i,i+3),q=ends.subarray(i+3,i+6),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l2=d[0]**2+d[2]**2
    for(const [x,y,z] of gates){
      if(Math.min(p[1],q[1])>y+1.25||Math.max(p[1],q[1])<y-.05)continue
      const k=l2?Math.max(0,Math.min(1,((x-p[0])*d[0]+(z-p[2])*d[2])/l2)):0,off=Math.hypot(p[0]+d[0]*k-x,p[2]+d[2]*k-z);if(off>.52)continue
      if(!l2){pieces=[];break}
      const w=Math.sqrt((.52**2-off**2)/l2);pieces=pieces.flatMap(([a,b])=>[[a,Math.min(b,k-w)],[Math.max(a,k+w),b]]).filter(([a,b])=>b-a>.002)
    }
    for(const [a,b] of pieces){for(const k of [a,b])out.push(p[0]+d[0]*k,p[1]+d[1]*k,p[2]+d[2]*k);for(let k=0;k<6;k++)tint.push(colour[i+k])}
  }
  return {ends:Float32Array.from(out),colour:Uint8Array.from(tint)}
}

/** Model, ropes and rails, ways between the decks, places for men and lamps. */
export function buildAboard(){
  const c=classOf('bismarck41'),men=[],lamps=[]
  let ways,Y
  const fittings=(kit,c,ship)=>{
    const fit=steelFittings(kit,c,ship);Y=x=>ship.deckAt(.5-x/ship.L);ways=waysOf(Y)
    return {...fit,man(){},turret(...a){if(a[3]>12)plated(kit,fit,ship,...a);else fit.turret(...a)},drum(...a){fit.drum(...a);if(a[2]>4)bolted(kit,ship,...a)},deck:stations=>outfit({kit,fit,ship,stations,Y,ways,men,lamps})}
  }
  const {mesh,lines}=fineSteel('bismarck41',3,fittings)
  const gates=ways.flatMap(w=>w.draw==='stairs'||w.draw==='high'?[w.path.at(-2),...w.draw==='high'?[w.path.at(-3),[w.path.at(-2)[0],w.path.at(-2)[1],w.path.at(-2)[2]*.91]]:[]]:[])
  const ropes=gapped(lines.attributes.position.array,lines.attributes.aColour.array,gates);lines.dispose()
  return {mesh,ropes,men,lamps,links:ways.map(w=>({path:w.path,inside:!!w.inside,narrow:!!w.narrow})),guns:c.guns}
}

/** What shows from near by on the armour of a 38 cm turret: joints and bolts, rungs, hand rails, the door at the back. It turns with the turret. */
function plated({using,box,spar,prism,tube,face},{bar,rungs,fence,loop,mushroom},{paint,dark},x,y,z){
  // The walls as they stand: the back leans outwards, the shoulders slope up to the roof
  const back=h=>-8.3-.3*(h-.1)/2.26,shoulder=h=>4.3-1.2*(h-2.36)/1.08,base=turretTop.slice(0,4)
  // The floor, and the collar that covers the gap to the drum
  using({colour:paint.grey.map(v=>v*.7)},()=>{face([...base.map(([a,b])=>[x+a,y+.1,z+b]),...base.toReversed().map(([a,b])=>[x+a,y+.1,z-b])],null,[0,-1,0]);tube(x,z,4.47,4.47,y-.18,y+.1,{n:48,lid:false})
    for(const s of both)face([[-.7,-.85],[.7,-.85],[1.05,-.5],[1.05,.5],[.7,.85],[-.7,.85],[-1.05,.5],[-1.05,-.5]].map(([a,b])=>[x-5.6+a,y+1.351,z+s*4.5+b]),null,[0,-1,0])}) // and below the hoods of the range-finder
  const pale=paint.grey.map(v=>v*.86),top=3.44,bolt=(a,b,n,out)=>{for(let i=0;i<n;i++){const p=a.map((v,k)=>mix(v,b[k],n>1?i/(n-1):.5));spar(p,p.map((v,k)=>v+out[k]*.035),.032,.026,6)}}
  for(const s of both){
    const side=(u,h)=>[x+u,y+h,z+s*4.3],out=[0,0,s]
    using({colour:pale},()=>{for(const u of [-1.2,-4.3])box(x+u,y+.14,z+s*4.3,.16,2.18,.05);box(x-2.9,y+.16,z+s*4.3,8.2,.07,.07);bolt(side(.9,.42),side(-6.8,.42),20,out);bolt(side(.9,2.14),side(-6.8,2.14),20,out);for(const u of [-1.28,-1.12,-4.38,-4.22])bolt(side(u,.55),side(u,2),6,out)})
    using({colour:wire},()=>{rungs(x-3,y+.15,y+2.4,z+s*4.38,[0,s],.45);for(const u of [-3.225,-2.775])for(const h of [.3,1.25,2.2])spar([x+u,y+h,z+s*4.28],[x+u,y+h,z+s*4.38],.02,.02,5);bar([[x+1,y+1.25,z+s*4.42],[x-2.5,y+1.25,z+s*4.42]],.02,5);bar([[x-3.5,y+1.25,z+s*4.42],[x-6.9,y+1.25,z+s*4.42]],.02,5);for(const u of [1,-.7,-2.5,-3.5,-5.2,-6.9])spar([x+u,y+1.25,z+s*4.3],[x+u,y+1.25,z+s*4.42],.014,.014,4)
      for(const h of [2.62,2.95,3.28]){const w=shoulder(h);bar([[x-3.22,y+h,z+s*(w-.06)],[x-3.22,y+h,z+s*(w+.13)],[x-2.78,y+h,z+s*(w+.13)],[x-2.78,y+h,z+s*(w-.06)]],.018,5)}})
    fence([[x+1.6,y+top,z+s*2.75],[x-2.3,y+top,z+s*2.75]],{high:.85,wires:2,every:1.9});fence([[x-3.7,y+top,z+s*2.75],[x-5.8,y+top,z+s*2.75]],{high:.85,wires:2,every:1.25})
    // Bolts round the ports of the guns, and a hatch in the roof
    using({colour:pale},()=>{for(let i=0;i<14;i++){const a=i/14*2*Math.PI,h=1.77+1.0*Math.sin(a),front=5.2-.3*(h-.1)/2.26;if(h<.2||h>2.3)continue;spar([x+front-.02,y+h,z+s*1.85+1.0*Math.cos(a)],[x+front+.035,y+h,z+s*1.85+1.0*Math.cos(a)],.04,.03,6)}})
    using({colour:pale},()=>box(x-4.6,y+top,z+s*1.5,.9,.1,.75,.08));using({colour:dark},()=>{box(x-5.05,y+top+.02,z+s*1.5,.08,.12,.5);bar([[x-4.3,y+top+.1,z+s*1.35],[x-4.3,y+top+.18,z+s*1.35],[x-4.3,y+top+.18,z+s*1.65],[x-4.3,y+top+.1,z+s*1.65]],.015,5)})
  }
  using({colour:pale},()=>{for(let i=0;i<12;i++)spar([x+2.3-i*.78,y+top,z],[x+2.3-i*.78,y+top+.02,z],.035,.03,6)
    const door=h=>[[x+back(h)+.05,z-.475],[x+back(h)+.05,z+.475],[x+back(h)-.06,z+.475],[x+back(h)-.06,z-.475]];prism(door(.35),door(1.85),y+.35,y+1.85)});for(const s of both)mushroom(x-1.3,y+top,z+s*2.1,.24)
  using({colour:dark},()=>{for(const u of [1.6,-1.6,-4.6])box(x+u,y+top+.002,z,.06,.02,5.7);for(const h of [.6,1.55])box(x+back(h)-.06,y+h,z+.3,.08,.08,.4);{const c=(h,q)=>[x+back(h)-.06,y+h,z+q];bar([c(.35,-.475),c(.35,.475),c(1.85,.475),c(1.85,-.475),c(.35,-.475)],.02,5)}wheel({bar,loop,spar},[x+back(1.1)-.14,y+1.1,z-.22],.12)})
}
/** The hand wheel of a door that looks aft: rim, spokes and spindle. */
function wheel({bar,loop,spar},[x,y,z],r){
  loop([x,y,z],[0,0,1],[0,1,0],r,r,.016,12,5);bar([[x,y-r,z],[x,y+r,z]],.011,4);bar([[x,y,z-r],[x,y,z+r]],.011,4);spar([x+.14,y,z],[x-.02,y,z],.022,.022,6)
}
/** Joints, bolts and a hose reel on the armoured drum below a turret. */
function bolted({using,box,spar},{paint},x,z,r,y0,y1){
  const pale=paint.grey.map(v=>v*.88),p=(a,h,d=0)=>[x+(r+d)*Math.cos(a),h,z+(r+d)*Math.sin(a)]
  using({colour:pale},()=>{for(let i=0;i<60;i++){const a=i/60*2*Math.PI;spar(p(a,y0+.26,-.04),p(a,y0+.26,.035),.032,.026,6);if(y1-y0>1.2)spar(p(a,y1-.3,-.04),p(a,y1-.3,.035),.032,.026,6)}
    if(y1-y0>1.2)for(let i=0;i<8;i++){const a=(i+.5)/8*2*Math.PI;spar(p(a,y0+.16,.005),p(a,y1-.18,.005),.05,.05,4);for(let h=y0+.5;h<y1-.4;h+=.35)for(const d of [-.022,.022])spar(p(a+d,h,-.04),p(a+d,h,.03),.024,.02,5)}})
}

const canvas=[.33,.32,.28],wire=[.2,.21,.22],brass=[.4,.29,.1],red=[.36,.03,.02],black=[.012,.012,.013],timber=[.24,.17,.1]
function outfit({kit,fit,ship,Y,ways,men,lamps}){
  const {using,face,prism,box,ring,tube,spar,line}=kit,{L,B,top,half:side,point,X,paint,dark}=ship,{turned,drawn,thin,bar,loop,stairs,rungs,fence,mushroom,reel,locker,raft,lifebuoy}=fit
  let seed=97;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const wide=x=>side(.5-x/L,top(.5-x/L)),light=paint.grey.map(v=>v*1.06)

  /** A hatch with what one sees from near by: lashings and wedges on the canvas, or the door, hinges, wheel and rails of a ladder way. */
  const hatch=(x,y,z,l,w,how)=>{
    fit.hatch(x,y,z,l,w,how)
    if(how!=='hood'){using({colour:wire},()=>{for(const s of both)box(x,y+.42,z+s*(w/2+.02),l+.06,.05,.03);for(const s of both)box(x+s*(l/2+.02),y+.42,z,.03,.05,w+.06)})
      using({kind:5,colour:[.3,.235,.14]},()=>{const n=Math.max(2,Math.round(l/.45));for(let i=0;i<n;i++){const u=x-l/2+(i+.5)*l/n;bar([[u,y+.3,z-w/2-.12],[u,y+.5,z-w/2-.02],[u,y+.565,z-w/2+.1],[u,y+.565,z+w/2-.1],[u,y+.5,z+w/2+.02],[u,y+.3,z+w/2+.12]],.014,4)}bar([[x-l/2-.04,y+.5,z],[x-l/2+.1,y+.565,z],[x+l/2-.1,y+.565,z],[x+l/2+.04,y+.5,z]],.014,4)})
      using({colour:wire},()=>{for(const s of both)for(const q of both)loop([x+q*(l/2+.1),y+.24,z+s*w*.25],[0,0,1],[0,1,0],.07,.07,.014,10,4)});return}
    const b=x-l/2-.05,d=w*.66
    using({colour:light},()=>{for(const s of both)box(b-.02,y+.46,z+s*(d/2+.03),.05,1.56,.06);box(b-.02,y+1.97,z,.05,.06,d+.12);box(b-.02,y+.42,z,.12,.06,d+.12)
      box(b-.02,y+.56,z,.03,1.34,d-.12)})
    using({colour:dark},()=>{for(const h of [.75,1.65])box(b-.05,y+h,z+d*.36,.05,.07,.2);for(const h of [.7,1.2,1.7])box(b-.05,y+h,z-d*.4,.05,.05,.16);wheel({bar,loop,spar},[b-.12,y+1.25,z-.05],.11);for(let i=0;i<4;i++)box(x-l*.1,y+.75+i*.13,z+w/2,.5,.05,.03)})
    using({colour:wire},()=>{for(const s of both)bar([[x+l*.38,y+.5,z+s*(w/2+.02)],[x+l*.38,y+.78,z+s*(w/2+.09)],[x-l*.02,y+1.55,z+s*(w/2+.09)],[x-l*.02,y+1.5,z+s*(w/2+.0)]],.017,5)})
  }
  // ---- The edge of the upper deck: a strip of steel, a low bar that keeps water from the planks, and the rails
  const marks=[];for(let x=127.5;x>-124.5;x-=1.5)marks.push(x)
  for(const s of both){
    const run=marks.map(x=>{const f=.5-x/L,p=point(f,top(f),s);return [p[0],p[1],p[2]]}).filter(p=>Math.abs(p[2])>.35)
    run.slice(1).forEach((b,i)=>{const a=run[i],strip=(p,d,h)=>[p[0],p[1]+h,p[2]-s*d]
      using({colour:paint.grey.map(v=>v*.8)},()=>{face([strip(a,0,.02),strip(b,0,.02),strip(b,.46,.02),strip(a,.46,.02)],null,[0,1,0]);face([strip(a,.46,0),strip(b,.46,0),strip(b,.46,.05),strip(a,.46,.05)],null,[0,0,-s]);face([strip(a,.46,.05),strip(b,.46,.05),strip(b,.52,.05),strip(a,.52,.05)],null,[0,1,0])})
    })
    // Posts with a foot and three wires, a stay at every sixth
    run.forEach((p,i)=>{const z=p[2]-s*.12;using({colour:wire},()=>{spar([p[0],p[1],z],[p[0],p[1]+1.06,z],.024,.02,6);if(i%6===3)spar([p[0],p[1]+.04,z-s*.42],[p[0],p[1]+.72,z],.014,.014,4)});for(const h of [.36,.7,1.03])if(i)line([run[i-1][0],run[i-1][1]+h,run[i-1][2]-s*.12],[p[0],p[1]+h,z],wire)})
  }

  fit.anchors()
  // ---- The forecastle
  const deck=(x,z,draw)=>draw(x,Y(x),z)
  for(const s of both){
    // Stoppers that hold the cable, and the cover of the pipe through which it goes below
    for(const x of [111.5,107.8])deck(x,s*1.15,(x,y,z)=>{using({colour:dark},()=>{box(x,y,z,.9,.16,.62,.1);for(const q of [1,-1])spar([x,y+.16,z+q*.24],[x,y+.5,z+q*.24],.06,.05,6);bar([[x,y+.5,z-.26],[x+.12,y+.52,z+.26]],.035,5)})})
    deck(101.9,s*1.5,(x,y,z)=>{using({colour:dark},()=>turned(x,y,z,[[.5,0],[.5,.14],[.34,.2],[.34,.5],[.24,.58]],14))})
    deck(103.4,s*3.1,(x,y,z)=>turned(x,y,z,[[.5,0],[.46,.16],[.28,.24],[.25,.8],[.42,.86],[.42,.98],[.2,1.02]],18))
    // Struts behind the breakwater
    for(let i=0;i<7;i++){const k=(i+.7)/7.6,x=mix(at(247.75-.118*L),at(247.75-.135*L),k),z=s*wide(at(247.75-.135*L))*.92*k;using({colour:paint.grey},()=>face([[x-.06,Y(x)+.86,z],[x-.06,Y(x),z],[x-.85,Y(x),z]],null,[0,0,s]))}
  }
  deck(116.6,0,(x,y,z)=>hatch(x,y,z,1.1,.9));deck(99.4,0,(x,y,z)=>hatch(x,y,z,1.9,1.5))
  for(const [x,z] of [[88.2,0],[85.6,3.6],[81.5,-5.4],[-81.5,4.6],[-99,0],[-106.5,-2.4],[-112.3,1.1]])deck(x,z,(x,y,z)=>hatch(x,y,z,1.7,1.3))
  for(const [x,z] of [[84.4,-4.1],[-96.2,3.5],[-91.5,-5.2]])deck(x,z,(x,y,z)=>hatch(x,y,z,1.5,1.05,'hood'))
  for(const [x,z] of [[109.3,2.9],[109.3,-2.9],[96.9,5.2],[96.9,-5.2],[87,7.4],[87,-7.4],[79.8,9.7],[79.8,-9.7],[61.5,10.9],[61.5,-10.9],[-64.5,12.6],[-64.5,-12.6],[-88,8.9],[-88,-8.9],[-102.5,5.6],[-102.5,-5.6],[-109.6,3.6],[-109.6,-3.6]])deck(x,z,(x,y,z)=>{mushroom(x,y,z,.3);if(random()<.5)mushroom(x-1,y,z,.22)})
  for(const [x,z] of [[93,-7.1],[83.2,8.6],[58.6,-12.9],[-62,-14],[-85.5,10.4],[-100.4,-7]])deck(x,z,(x,y,z)=>reel(x,y,z,.46,1))
  for(const [x,z] of [[93,7.1],[58.6,12.9],[-62,14],[-85.5,-10.4]])deck(x,z,(x,y,z)=>{locker(x,y,z,1.5,.62);using({colour:canvas},()=>box(x-1.5,y,z,1,.5,.8,.18))})
  // Spars, hawsers in coils, and a paravane on each side, the float that cuts the mooring wire of mines
  const coil=(x,y,z,r=.62)=>using({kind:5,colour:[.3,.235,.14]},()=>{for(let i=0;i<5;i++)loop([x,y+.06+i*.075,z],[1,0,0],[0,0,1],r-(i%2)*.05,r-(i%2)*.05,.05,18,5)})
  for(const [x,z] of [[112.5,-2.9],[106.2,4.8],[-97.4,-6.6],[-108,4.1]])deck(x,z,(x,y,z)=>coil(x,y,z))
  for(const s of both)deck(64,s*12.6,(x,y,z)=>{using({colour:paint.grey.map(v=>v*.7)},()=>{drawn([x-1.9,y+.55,z],[x+1.9,y+.55,z],[[0,.04],[.5,.2],[1.1,.27],[3,.27],[3.5,.18],[3.8,.03]],14);box(x+.3,y+.5,z,.7,.07,2.1,.2);box(x-1.6,y+.3,z,.35,.5,.05)});using({colour:timber},()=>{for(const q of [-.9,.9])box(x+q,y,z,.16,.34,.8)})})
  // The quarterdeck: bollards come with the anchors; capstan and the staff of the ensign stand there already
  deck(-104.5,0,(x,y,z)=>turned(x,y,z,[[.8,0],[.8,.1],[.5,.18],[.4,.6],[.62,.95],[.66,1.02],[.66,1.2],[.5,1.28]],18))
  for(const s of both)deck(-117.2,s*.95,(x,y,z)=>using({colour:paint.grey},()=>{for(const q of [-.45,.45]){spar([x+q,y,z],[x+q,y+.85,z],.045,.04,6)}bar([[x-.45,y+.85,z],[x+.45,y+.85,z]],.03,5)}))

  // ---- The drums below the turrets: a step all round and lifelines
  // ---- Ways between the decks
  for(const w of ways){
    const s=w.side,p=w.path
    if(w.draw==='stairs')stairs(p[w.foot||1],p[(w.foot||1)+1],.72)
    if(w.draw==='high'){stairs(p[1],p[2],.72);using({colour:paint.grey},()=>{box(2.2,13.5,s*8.25,1.1,.07,1.3);fence([[1.75,13.57,s*8.88],[2.73,13.57,s*8.88],[2.73,13.57,s*7.7]],{high:1,wires:2,every:1});for(const q of [1.8,2.65])spar([q,13.5,s*8.8],[q,12.2,s*7.66],.05,.05,6)})}
    if(w.draw==='over'){const y=p[2][1],x0=p[2][0],x1=p[3][0],z=p[2][2];using({colour:paint.grey.map(v=>v*.75)},()=>{box((x0+x1)/2,y-.05,z,Math.abs(x1-x0)+.1,.05,.8)})
      for(const [a,b] of [[p[1],p[2]],[p[4],p[3]]]){for(let i=1;i<4;i++){const q=a.map((v,k)=>mix(v,b[k],i/4));using({colour:paint.grey},()=>box(q[0],q[1]-.03,q[2],.24,.04,.72))}using({colour:wire},()=>{for(const q of both)spar([a[0],a[1],z+q*.37],[b[0],b[1],z+q*.37],.03,.03,5)})}
      using({colour:wire},()=>{for(const q of both){bar([[x0,y,z+q*.4],[x0,y+.9,z+q*.4],[x1,y+.9,z+q*.4],[x1,y,z+q*.4]],.02,5)}})}
  }
  // Open doors of the tower: a dark way in, a coaming, and the leaf swung back against the wall
  const entry=(x,y,z,out)=>{
    const [u,v]=[-out[1],out[0]],p=(a,b,d)=>[x+u*a+out[0]*d,y+b,z+v*a+out[1]*d],quad=(a0,a1,b0,b1,d)=>face([p(a0,b0,d),p(a1,b0,d),p(a1,b1,d),p(a0,b1,d)],null,[out[0],0,out[1]])
    using({kind:5,colour:[.006,.007,.008]},()=>quad(-.36,.36,.2,1.95,.03))
    using({colour:paint.grey.map(v=>v*.8)},()=>{for(const q of both)bar([p(q*.4,.16,.03),p(q*.4,2,.03)],.045,6);bar([p(-.4,2,.03),p(.4,2,.03)],.045,6);bar([p(-.4,.18,.03),p(.4,.18,.03)],.045,6)})
    const leaf=(a,b,d)=>p(.42+a*.72,b,.06+a*.16+d)
    using({colour:light},()=>{face([leaf(0,.2,0),leaf(1,.2,0),leaf(1,1.95,0),leaf(0,1.95,0)],null,[out[0],0,out[1]]);for(const h of [.45,1.05,1.65])spar(leaf(.1,h,.03),leaf(.95,h,.03),.03,.02,5)})
    spar(p(0,2.2,0),p(0,2.17,.2),.09,.07,8);lamps.push([...p(0,2.1,.22),1])
  }
  for(const w of ways)if(w.door)w.door.forEach(([x,y,z],i)=>{
    const s=w.side,wall=i||y<9?null:houses[9][3]
    if(z===1){const a=half(wall,x-.6),b=half(wall,x+.6),w2=(a+b)/2,n=Math.hypot(1.2,a-b);entry(x,y,s*w2,[(a-b)/n,s*1.2/n])}
    else if(x===22.17)entry(x,y,s*z,[1,0]);else entry(x,y,s*z,[0,s])
  })
  for(const w of ways)if(w.hatch){const [x,y,z]=w.hatch;using({colour:paint.grey},()=>{box(x-.95,y,w.side*z,.9,.28,.8,.1)});using({kind:5,colour:black},()=>face([[x-1.3,y+.29,w.side*z-.32],[x-.62,y+.29,w.side*z-.32],[x-.62,y+.29,w.side*z+.32],[x-1.3,y+.29,w.side*z+.32]],null,[0,1,0]));using({colour:light},()=>box(x-1.42,y+.28,w.side*z,.06,.75,.72))}

  // ---- Walls of the superstructure: a hand rail, pipes and cables below the roof, boxes, hoses, lifebuoys, rungs
  const doors=ways.flatMap(w=>(w.door||[]).map(([x,y,z])=>[x,y,w.side*z]))
  for(const [name,z0,z1,edge] of houses){
    const y=up(z0)-(z0<16?-.45:0),h=up(z1)-y;if(h<1.9||name==='conning')continue
    for(let i=0;i<edge.length-1;i++){
      const [f,w]=edge[i],[g,v]=edge[i+1],a=[at(f),w],b=[at(g),v],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1.1||Math.abs(b[0]-a[0])<.6*l)continue
      for(const s of both){
        const n=[-(b[1]-a[1])/l,s*(b[0]-a[0])/l],p=(q,k,d)=>[mix(a[0],b[0],q/l)+n[0]*d,y+k,s*mix(a[1],b[1],q/l)+n[1]*d],out=n
        using({colour:paint.grey.map(v=>v*.92)},()=>{
          bar([p(.05,h-.16,.07),p(l-.05,h-.16,.07)],.035,6);bar([p(.05,h-.27,.05),p(l-.05,h-.27,.05)],.018,5)
          if(l>2.4){bar([p(.3,1,.085),p(l-.3,1,.085)],.017,5);for(let q=.3;q<l-.2;q+=1.5)spar(p(q,1,0),p(q,1,.085),.012,.012,4)}
        })
        // The windows and doors of the wall stand every 2.2 m from 1.1 m on; between them there is room.
        for(let q=2.2;q<l-.4;q+=2.2){
          const r=random(),[x,,z]=p(q,0,0);if(doors.some(d=>Math.hypot(d[0]-x,d[2]-z)<1.5&&Math.abs(d[1]-y)<1.5))continue
          const plate=(w2,k0,k1,deep,colour=paint.grey)=>using({colour},()=>{const m=[p(q-w2/2,0,0),p(q+w2/2,0,0),p(q+w2/2,0,deep),p(q-w2/2,0,deep)].map(t=>[t[0],t[2]]);prism(m,m,y+k0,y+k1)})
          if(r<.17){plate(.34,1.25,1.62,.12);using({colour:paint.grey},()=>{bar([p(q,1.62,.05),p(q,h-.18,.05)],.014,5);bar([p(q-.1,1.25,.05),p(q-.1,.05,.05)],.014,5)})}
          else if(r<.3){plate(.72,.55,1.28,.05,dark);for(let j=0;j<5;j++)plate(.76,.58+j*.14,.63+j*.14,.1)}
          else if(r<.42){using({colour:red},()=>{loop(p(q,1.2,.14),[n[1],0,-n[0]],[0,1,0],.24,.24,.05,14,5);loop(p(q,1.2,.14),[n[1],0,-n[0]],[0,1,0],.12,.12,.05,10,5)});plate(.1,1.1,1.3,.2,dark)}
          else if(r<.5){const t=p(q,1.35,.09);lifebuoy(t[0],t[1],t[2],out)}
          else if(r<.62){using({colour:paint.grey},()=>{bar([p(q,.02,.09),p(q,h-.1,.09)],.05,8);for(const k of [.5,h*.5,h-.4])plate(.16,k,k+.05,.15)})}
          else if(r<.7){using({colour:wire},()=>{const t=p(q,0,.16);rungs(t[0],y+.1,y+h,t[2],out,.4)})}
          else if(r<.76){const t=p(q,.12,.3);using({kind:5,colour:[.3,.28,.24]},()=>loop(p(q,1.05,.17),[n[1],0,-n[0]],[0,1,0],.5,.85,.15,14,6))}
        }
      }
    }
  }
  // Hangar doors of slats that roll up: two beside the funnel, facing aft, and the large one that faces them
  for(const [x,z0,z1,face2] of [[at(122.3),3.1,7.1,-1],[at(122.3),-7.1,-3.1,-1],[at(106.3),-2.6,2.6,1]]){const y=8.6,h=4.2
    using({colour:paint.grey.map(v=>v*.78)},()=>{for(let i=0;i<20;i++)box(x+face2*.05,y+i*h/20,(z0+z1)/2,.07,h/20-.03,z1-z0)});using({colour:paint.grey},()=>{for(const z of [z0-.12,z1+.12])box(x+face2*.07,y,z,.16,h+.1,.16);box(x+face2*.1,y+h,(z0+z1)/2,.3,.26,z1-z0+.5)})}

  // ---- The superstructure deck: ammunition lockers beside the flak, rafts, vents
  for(const g of heavy)for(const s of both)for(const q of [2.9,3.9]){const x=at(g.x)-g.s*q,z=s*Math.min(g.y-.8,half(houses[0][3],x)-1.2);using({colour:paint.grey},()=>{box(x,8.52,z,.85,.95,.6,.06)});using({colour:dark},()=>{for(const k of [-.2,.2])box(x+k,8.95,z+s*-.31,.09,.16,.04)})}
  for(const g of [...medium,...flak])for(const s of both){const y=up(g.z)+(g.z>27&&g.z<37||g.x<61?.02:.0),x=at(g.x)-(g.s||1)*2;if(Math.abs(x-at(g.x))>0&&g.z>15.4&&g.z<37&&g.x>60)using({colour:paint.grey},()=>box(x,y,s*(g.y-.3),.6,.55,.42,.05))}
  for(const [x,z] of [[-50,5.4],[-3.8,10.2],[-16.8,8.6],[-22,9.1],[46.3,3.4]])for(const s of both){mushroom(x,8.52,s*z,.34);mushroom(x-.95,8.52,s*z,.24)}
  for(const s of both){raft(-41.2,8.52,s*(half(houses[1][3],-41.2)+.25),3,1.9,true);raft(-19.5,8.52,s*6.72,2.6,1.7,true);raft(4.4,8.52,s*7.95,2.6,1.7,true)
    for(const x of [-6.2,-13.6])reel(x,8.52,s*11.6,.45,.9);locker(-54.8,8.52,s*6.6,1.5,.6)
    // Cargo: practice shells stowed in racks by the secondary guns
    using({kind:4,colour:brass},()=>{for(let i=0;i<5;i++)drawn([22.9,8.62+.0,s*(8.1+i*.17)],[22.0,8.62,s*(8.1+i*.17)],[[0,.065],[.6,.065],[.88,.02]],8)})}

  // ---- The bridges: sights on pillars, compasses, speaking tubes, telegraphs, lockers with signal flags
  const pillar=(x,y,z,way=0)=>{turned(x,y,z,[[.2,0],[.11,.08],[.075,.14],[.075,1.02],[.12,1.06]],10);using({colour:dark},()=>{const c=Math.cos(way),s=Math.sin(way);for(const q of [-.085,.085])drawn([x-c*.24-s*q,y+1.24,z-s*.24+c*q],[x+c*.28-s*q,y+1.27,z+s*.28+c*q],[[0,.03],[.16,.035],[.2,.05],[.4,.06],[.52,.07]],10);box(x,y+1.06,z,.2,.12,.14)})}
  const compass=(x,y,z)=>{turned(x,y,z,[[.24,0],[.22,.1],[.16,.18],[.16,.86],[.25,.95],[.25,1.1]],14);using({kind:4,colour:brass},()=>turned(x,y+1.1,z,[[.25,0],[.23,.03],[.2,.05]],16));using({kind:7,colour:[.03,.04,.045]},()=>face(ring(x,z,.19,.19,16).map(([u,v])=>[u,y+1.16,v]),null,[0,1,0]));using({colour:dark},()=>{for(const q of both)turned(x,y+.72,z+q*.3,[[.1,0],[.1,.18]],10)})}
  const telegraph=(x,y,z)=>{turned(x,y,z,[[.17,0],[.1,.06],[.07,.12],[.07,.86]],10);using({kind:4,colour:brass},()=>{spar([x,y+1.03,z-.09],[x,y+1.03,z+.09],.19,.19,18);bar([[x,y+1.03,z+.11],[x+.12,y+1.3,z+.11]],.014,5)});using({kind:5,colour:[.5,.49,.44]},()=>{for(const q of both)face(Array.from({length:16},(_,i)=>{const w=i/8*Math.PI;return [x+.15*Math.cos(w),y+1.03+.15*Math.sin(w),z+q*.095]}),null,[0,0,q])})}
  const pipes=(x,y,z)=>using({kind:4,colour:brass},()=>{for(let i=0;i<4;i++){bar([[x,y,z+i*.13],[x,y+1.05,z+i*.13],[x-.07,y+1.17,z+i*.13]],.022,6);drawn([x-.07,y+1.17,z+i*.13],[x-.15,y+1.23,z+i*.13],[[0,.022],[.1,.06]],9)}})
  const O=levels.open,A=levels.admiral
  compass(33.3,O,0);telegraph(32.7,O,1.5);telegraph(32.7,O,-1.5);pipes(34.3,O,.55);pipes(34.3,O,-.95)
  for(const s of both){
    pillar(33.6,O,s*3.1,s*.7);pillar(28.6,O,s*5.2,s*1.3);pillar(25.2,O,s*5.9,s*1.9);compass(31.2,O,s*4.3);pillar(17.2,A,s*5.6,s*.9);pillar(18.4,A,s*2.1,s*.3);compass(15.2,A,s*5.7)
    // Flags of the signal book in their pigeonholes
    const fx=23.9,fz=s*6.35;using({colour:paint.grey},()=>box(fx,O,fz,1.7,1.15,.42));const inks=[[.5,.04,.03],[.55,.55,.5],[.04,.08,.35],[.55,.42,.05],[.02,.02,.02]]
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){const u=fx-.72+i*.205,k=O+.14+j*.26;using({kind:5,colour:black},()=>face([[u-.08,k-.06,fz-s*.215],[u+.08,k-.06,fz-s*.215],[u+.08,k+.14,fz-s*.215],[u-.08,k+.14,fz-s*.215]],null,[0,0,-s]));using({kind:5,colour:inks[(i*3+j*2)%5]},()=>box(u,k-.04,fz-s*.22,.13,.12,.05,.02))}
    // A small signal lamp on the wing
    turned(19.2,O,s*6.6,[[.18,0],[.08,.1],[.08,.95]],9);using({colour:dark},()=>drawn([18.95,O+1.2,s*6.6],[19.4,O+1.2,s*6.6],[[0,.1],[.06,.19],[.42,.2]],14));using({kind:7,colour:[.2,.22,.22]},()=>spar([19.4,O+1.2,s*6.6],[19.41,O+1.2,s*6.6],.18,.18,14))
  }
  // Brackets below the decks that stand out
  for(const s of both){for(const [x,y,z,w] of [[19.5,16,6.8,.6],[22.5,16,6.7,.55],[25.5,16,5.7,1],[28.5,16,5,1.05],[15.2,21.3,2,4.4],[17.2,21.3,1.4,4]])using({colour:paint.grey},()=>face([[x,y,s*z],[x,y,s*(z+w)],[x,y-Math.min(1.5,w*.9+.2),s*z]],null,[1,0,0]))}
  // Signal halyards from the yard of the foremast to the bridge, and the blocks they run through
  for(const s of both)for(let i=0;i<5;i++){const z=s*(2.2+i*.95);line([at(136.2)-.1,34.55,z],[19.2+i*.5,O+1.05,s*(4.6+i*.5)],canvas);using({colour:timber},()=>box(at(136.2)-.1,34.35,z,.1,.18,.1))}
  for(const s of both)for(const k of [0,1,2])line([at(136.2),38-k*2.4,s*.2],[-2-k*5,13.6,s*(3.1+k*.9)],wire)

  // ---- Men on watch and at work: place, way he looks, what he does
  const stand=(x,y,z,way,what='stand')=>men.push([x,y,z,way,what])
  stand(32.1,O,.7,0,'officer');stand(33,O,3.1,.7,'look');stand(33,O,-3.1,-.7,'look');stand(28.3,O,4.6,1.3,'look');stand(24.8,O,-5.2,-1.9,'look');stand(31,O,-1.1,.15,'officer')
  stand(16.7,A,5.2,.9,'look');stand(16.7,A,-5.2,-.9,'look');stand(18,A,.6,.1,'officer')
  for(const [x,z,w] of [[98,3.6,.4],[86.6,-5.8,2.4],[58,11.3,3],[57,11.9,-.5],[-66,-12.8,.2],[-88.3,6.8,-2.2],[-89.3,7.2,.6],[-103,2.1,3.1],[-101.8,1.7,0],[75.5,-9.6,1.2]])stand(x,Y(x),z,w)
  for(const [x,z,w] of [[-51.5,5.2,2.9],[-44,8.9,1.4],[-12.9,5.5,.2],[-6.4,-4.4,2.7],[-20.5,-8.4,-1.5],[14.5,10.4,.3],[24.4,-7.7,1],[43.8,3.2,-.3]])stand(x,8.52,z,w)
  stand(-44.1,10.99,5.9,2.2,'look');stand(-29.6,13.27,-2.6,-1.2,'look');stand(40.3,13.77,.5,0);stand(12.9,29.57,2.9,1.7,'look');stand(5.2,13.57,3.8,.4)
  // Weak lamps of a darkened ship: blue by the doors, and the glow of the compasses
  for(const s of both){for(const x of [-52,-30,-4,16.5])lamps.push([x,10.5,s*(x===-52?7.2:8.4),.8]);lamps.push([31.2,O+1.25,s*4.3,.35])}
  lamps.push([33.3,O+1.25,0,.45])
}
