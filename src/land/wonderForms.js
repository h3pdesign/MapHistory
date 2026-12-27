import {looks} from './greatGuns.js'

// The missiles and the long gun among the German “Wunderwaffen”. The missiles lie with their nose to the right as in ordnanceForms.js, x runs from the tail, all in metres.
const paint=c=>[c,'paint'],grey=paint('#7b8385'),pale=paint('#aeb4ae'),green=paint('#59664f'),field=paint('#4d5647'),sand=paint('#b39a66'),white=paint('#d9d7cc'),black=paint('#1c1c1d'),red=paint('#a3281f'),steel=['#8d9296','metal'],iron=['#2c2d2e','iron'],wood=['#a98253','wood'],copper=['#a8653c','metal'],glass=['#6d8590','metal'],turn=Math.PI*2
/** Wings around the axis: rows of [distance, rear edge, front edge, half thickness], once for each angle; 0 stands up, a quarter turn lies to the right. */
function wings(t,angles,rows,look){
  for(const a of angles)t.at([0,0,0],[a,0,0],()=>t.loft(rows.map(([y,x0,x1,h])=>[[0,0],[.35,.7],[.68,1],[.92,.62],[1,0],[.92,-.62],[.68,-1],[.35,-.7]].map(([f,q])=>[x0+(x1-x0)*f,y,h*q])),look))
}
const around=(n,from=0)=>Array.from({length:n},(_,i)=>from+i/n*turn),flat=[Math.PI/2,-Math.PI/2]
/** The nozzle of a rocket at the tail, r wide at its mouth. */
const nozzle=(t,x,r,y=0,z=0,look=iron)=>t.at([x,y,z],[],()=>{t.crisp([[r*1.7,r*.55],[0,r],[.0,r*.9],[r*1.2,r*.4],[r*1.2,0]],look,{n:28})})
/** A booster: a tube with a round head and a nozzle, from x0 to x1. */
const booster=(t,x0,x1,r,y,z,look)=>{t.at([0,y,z],[],()=>{t.crisp([[x0+r*.9,r*.6],[x0+r*1.4,r],[x1-r*1.2,r],[x1-r*.5,r*.8],[x1,0]],look,{n:28});for(const f of [.2,.8])t.band(x0+(x1-x0)*f,r,.05,iron)});nozzle(t,x0,r*.72,y,z)}
export const wonderOrdnance={
  'ro-hs293':{l:3.82,d:.47,draw(t){
    const r=.235
    t.turned([[0,.05],[.12,.075],[.9,.12],[1.7,.19],[2.1,r],[3.2,r],[3.55,.2],[3.75,.11],[3.82,0]],grey,{n:44});for(const x of [2.05,2.62,3.2])t.band(x,r,.014,iron)
    wings(t,flat,[[.18,1.72,2.72,.075],[.5,1.76,2.68,.062],[1.45,1.98,2.5,.034],[1.525,2.08,2.42,.012]],grey)
    for(const s of [-1,1]){t.box([1.84,.012,s*1.06],[.02,.055,.62],iron);t.bar([2.46,0,s*1.5],[2.62,0,s*1.5],.008,iron)}
    // Fin with the tailplane on it, and the lamp that the man at the joystick followed
    wings(t,[0],[[.05,.06,.75,.03],[.42,.05,.5,.022]],grey);wings(t,[Math.PI],[[.05,.1,.6,.03],[.3,.12,.42,.018]],grey);t.at([0,.33,0],[],()=>wings(t,flat,[[0,.06,.5,.022],[.52,.12,.42,.014]],grey));t.bar([-.09,0,0],[.06,0,0],.045,red,.05,20)
    // The rocket engine hangs below
    t.at([0,-.43,0],[0,0,0],()=>{t.turned([[1.05,.08],[1.2,.13],[1.7,.165],[2.65,.165],[2.95,.13],[3.1,.05],[3.13,0]],grey,{n:36});for(const x of [1.62,2.62])t.band(x,.165,.014,iron);nozzle(t,.98,.085)})
    for(const x of [1.75,2.6])t.loft([[-.2,.045],[-.32,.04]].map(([y,w])=>[[x-.12,y,-w],[x+.12,y,-w],[x+.12,y,w],[x-.12,y,w]]),grey)
    for(const x of [2.2,2.75])t.lug(x,r,.03)
  },floor:.78,chocks:[.4,.74]},
  'ro-x4':{l:2.0,d:.222,draw(t){
    const r=.111;t.turned([[0,.055],[.1,.07],[.5,.1],[.8,r],[1.25,r],[1.5,.098],[1.72,.06],[1.86,.022],[1.97,.013],[2,0]],pale,{n:40});for(const x of [.56,.82,1.26])t.band(x,r*(x<.6?.93:1),.008,iron)
    // Wings of wood, with the reels of the wires and the lamps on their tips
    wings(t,around(4,Math.PI/4),[[.08,.68,1.1,.026],[.29,.5,.74,.014]],wood)
    around(4,Math.PI/4).forEach((a,i)=>t.at([.56,Math.cos(a)*.3,Math.sin(a)*.3],[],()=>i%2?t.crisp([[-.16,0],[-.16,.016],[.1,.016],[.14,.008],[.14,0]],red,{n:16}):t.turned([[-.17,.008],[-.13,.028],[.1,.034],[.17,.018],[.2,0]],pale,{n:20})))
    t.fins(4,[[.0,.05],[-.01,.17],[.09,.17],[.2,.075]],.008,pale,0);for(const a of around(4)){t.at([.02,0,0],[a,0,0],()=>t.box([0,.12,0],[.012,.07,.03],iron))}
    nozzle(t,-.02,.045);t.lug(1,r,.016)
  },floor:.4,chocks:[.42,.68]},
  'ro-wasserfall':{l:7.85,d:.88,draw(t){
    const r=.44,rows=[[0,.36],[.5,.385],[1.8,.43],[2.8,r],[4.6,r],[5.6,.38],[6.6,.255],[7.3,.13],[7.75,.035],[7.85,0]]
    t.turned(rows,green,{n:52});for(const x of [1.55,2.75,4.3,5.65,6.55])t.band(x,x<2?.422:x<5?r:x<6?.375:.262,.016,iron)
    wings(t,around(4),[[.38,2.85,4.75,.05],[.94,3.0,3.9,.026],[.97,3.05,3.8,.01]],green)
    wings(t,around(4),[[.3,.02,1.75,.055],[1.2,-.12,.72,.03],[1.255,-.08,.6,.01]],green)
    // Rudders behind the fins and in the jet
    for(const a of around(4))t.at([0,0,0],[a,0,0],()=>{t.box([-.17,.92,0],[.17,.5,.035],white);t.box([-.12,.27,0],[.2,.14,.025],black);t.bar([.35,.45,.0],[.35,.46,.09],.03,iron)})
    t.crisp([[0,.36],[-.02,.32],[.3,.22],[.3,0]],iron,{n:36});for(const a of around(4,Math.PI/4))t.at([2.3,Math.cos(a)*.44,Math.sin(a)*.44],[a,0,0],()=>t.box([0,0,0],[.34,.012,.22],pale))
  },floor:1.3,chocks:[.31,.7]},
  'ro-rheintochter':{l:5.4864,d:.508,draw(t){
    const r=.254
    // Second stage with the warhead behind the engine, whose jets blow out between the six wings
    t.turned([[1.75,.17],[1.9,r],[4.1,r],[4.6,.225],[5.05,.15],[5.3,.075],[5.46,.02],[5.4864,0]],pale,{n:44});for(const x of [1.95,2.75,3.5,4.15])t.band(x,r,.014,iron)
    wings(t,around(6),[[.23,2.0,3.05,.034],[1.0,1.86,2.35,.016]],wood);for(const a of around(6,Math.PI/6))t.at([0,0,0],[a,0,0],()=>t.bar([3.12,.22,0],[3.0,.31,0],.05,iron,.06,16))
    wings(t,around(4,Math.PI/4),[[.12,4.72,5.08,.018],[.42,4.68,4.88,.01]],wood)
    // The booster, its fins tied by struts
    t.crisp([[.12,.17],[.14,r],[1.6,r],[1.72,.2],[1.75,0]],iron,{n:44});for(const a of around(6))nozzle(t,0,.055,Math.cos(a)*.15,Math.sin(a)*.15);nozzle(t,-.02,.06)
    const four=around(4,Math.PI/4);wings(t,four,[[.23,.2,1.35,.045],[1.549,-.12,.42,.02]],wood)
    for(let i=0;i<4;i++){const [a,b]=[four[i],four[(i+1)%4]].map(q=>[.36,Math.cos(q)*1.12,Math.sin(q)*1.12]);t.bar(a,b,.014,iron,.014,8)}
  },floor:1.24,chocks:[.24,.66]},
  'ro-enzian':{l:4,d:.88,draw(t){
    const r=.44;t.turned([[0,.13],[.25,.17],[.9,.3],[1.7,.415],[2.3,r],[2.9,.42],[3.4,.32],[3.75,.18],[3.94,.07],[4,0]],green,{n:52});for(const x of [1.0,2.05,2.95,3.45])t.band(x,x<1.2?.315:x<2.2?.43:x<3?.41:.305,.014,iron)
    // Swept wings after the Me 163, with rudders for height and roll in one
    wings(t,flat,[[.3,1.2,2.62,.085],[1.94,.72,1.38,.038],[2.0,.84,1.28,.012]],wood);for(const s of [-1,1])t.at([1.0,0,s*1.25],[0,s*.29,0],()=>t.box([-.13,0,0],[.2,.028,1.15],pale))
    wings(t,[0],[[.2,.0,1.15,.045],[.92,-.12,.42,.02]],wood);wings(t,[Math.PI],[[.2,.05,1.0,.045],[.72,.0,.42,.02]],wood)
    for(const [y,z] of [[.36,.4],[.36,-.4],[-.36,.4],[-.36,-.4]]){booster(t,.1,1.75,.09,y,z,iron);t.bar([1.45,y*.7,z*.7],[1.45,y,z],.03,iron)}
    nozzle(t,-.05,.11);for(const s of [-1,1])t.bar([.98,.0,s*1.98],[1.75,0,s*1.98],.008,iron)
  },floor:.86,chocks:[.42,.76]},
  'ro-hs117':{l:4.22,d:.35,draw(t){
    const r=.175;t.turned([[0,.09],[.4,.12],[1.1,.16],[1.6,r],[3.1,r],[3.3,.165],[3.36,0]],pale,{n:40});for(const x of [.62,1.6,2.3,3.08])t.band(x,x<1?.135:r,.012,iron)
    // The nose is split: a long point with the fuze and a short one with an airscrew that made the current
    t.at([0,0,.075],[],()=>t.turned([[3.05,.1],[3.35,.098],[3.75,.075],[4.1,.035],[4.22,0]],pale,{n:28}));t.at([0,0,-.085],[],()=>{t.turned([[3.05,.09],[3.35,.088],[3.6,.06],[3.7,.03],[3.7,0]],pale,{n:26});for(const a of around(2,.4))t.at([3.73,0,0],[a,0,0],()=>t.at([0,.06,0],[0,.5,0],()=>t.box([0,0,0],[.012,.13,.03],iron)));t.bar([3.68,0,0],[3.77,0,0],.018,iron,.008,12)})
    wings(t,flat,[[.14,1.55,2.35,.04],[.93,1.12,1.6,.02],[1.0,1.18,1.5,.008]],pale)
    wings(t,[0,Math.PI],[[.08,.05,.62,.02],[.42,-.06,.3,.01]],pale);wings(t,flat,[[.08,.05,.62,.02],[.42,-.06,.3,.01]],pale)
    // Two boosters, above and below, that fell off after four seconds
    for(const s of [-1,1]){booster(t,-.1,2.3,.088,s*.33,0,iron);for(const x of [.75,1.95])t.box([x,s*.21,0],[.12,.1,.05],iron)}
    nozzle(t,-.05,.06)
  },floor:.72,chocks:[.58,.74]},
  'ro-rheinbote':{l:11.4,d:.535,draw(t){
    // Three stages with fins and the thin last one that reached the target
    const stage=(x0,x1,r,n,out,look)=>{t.crisp([[x0,r*.72],[x0+.05,r],[x1-r*1.6,r]],look,{n:36});t.turned([[x1-r*1.6,r],[x1-r*.5,r*.72],[x1,r*.55],[x1,0]],look,{n:36});t.fins(n,[[x0-.02,r*.8],[x0-.06,out],[x0+.2,out],[x0+(x1-x0)*.24+.15,r*.9]],.014,look);for(const f of [.08,.5,.88])t.band(x0+(x1-x0)*f,r*(f>.8?.97:1),.03,iron);for(const a of around(6))nozzle(t,x0-.03,r*.2,Math.cos(a)*r*.52,Math.sin(a)*r*.52)}
    stage(0,1.9,.2675,6,.74,green);stage(1.4,4.9,.134,6,.44,field);stage(4.4,7.9,.134,6,.44,green)
    t.turned([[7.4,.07],[7.45,.095],[10.2,.095],[10.75,.075],[11.2,.035],[11.4,0]],field,{n:32});t.fins(6,[[7.38,.08],[7.34,.3],[7.5,.3],[8.2,.09]],.01,field);for(const x of [8.3,9.4,10.18])t.band(x,.095,.02,iron)
  },floor:.62,chocks:[.09,.32,.6,.85]},
  'ro-taifun':{l:1.93,d:.1,draw(t){
    t.crisp([[.03,.036],[.06,.05],[1.52,.05]],field,{n:36});t.turned([[1.52,.05],[1.66,.045],[1.8,.03],[1.9,.012],[1.93,0]],steel,{n:36});t.fins(4,[[.0,.045],[-.01,.11],[.12,.11],[.24,.05]],.004,field,Math.PI/4);for(const x of [.3,1.2,1.51])t.band(x,.05,.01,iron);nozzle(t,.0,.033)
    // A second one, as they stood in the launcher side by side
    t.at([0,0,.26],[],()=>{t.crisp([[.03,.036],[.06,.05],[1.52,.05]],field,{n:36});t.turned([[1.52,.05],[1.66,.045],[1.8,.03],[1.9,.012],[1.93,0]],steel,{n:36});t.at([0,0,0],[],()=>t.fins(4,[[.0,.045],[-.01,.11],[.12,.11],[.24,.05]],.004,field,Math.PI/4));nozzle(t,0,.033)})
  },floor:.12,chocks:[.2,.72],side:.5},
  'ro-a9a10':{l:25.8,d:4.3,draw(t){
    // The booster A10 of 20 m, in whose top the winged A9 stands
    const R=2.15,part=(a,b,rows,look)=>{const at=x=>{const i=Math.max(1,rows.findIndex(q=>q[0]>=x)),[p,q]=[rows[i-1],rows[i]];return p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])};t.turned([[a,at(a)],...rows.filter(q=>q[0]>a&&q[0]<b),[b,at(b)]],look,{n:60})}
    const ten=[[0,1.72],[2,1.85],[5,R],[13,R],[15,2.0],[17,1.6],[18.6,1.15],[19.4,1.0]],nine=[[11.8,.6],[13,.72],[16.5,.85],[19.5,.85],[21.5,.72],[23.5,.45],[25,.17],[25.6,.04],[25.8,0]]
    part(0,5,ten,white);part(5,9.5,ten,black);part(9.5,14,ten,white);part(14,19.4,ten,black);part(18.9,22,nine,white);part(22,24,nine,black);part(24,25.8,nine,white)
    around(4,Math.PI/4).forEach((a,i)=>wings(t,[a],[[1.6,-.2,6.2,.22],[3.6,-.7,2.6,.14],[4.5,-.7,1.4,.07]],i%2?black:white));t.crisp([[0,1.7],[-.05,1.45],[1,1.0],[1,0]],black,{n:40});for(const a of around(4,Math.PI/4))t.at([-.5,0,0],[a,0,0],()=>t.box([0,1.05,0],[.6,.6,.12],iron))
    // Long narrow wings along the body of the A9, on which it was to glide
    wings(t,flat,[[.7,19.2,24.0,.12],[1.3,19.0,22.2,.07],[1.75,19.0,20.8,.03]],white);for(const x of [6.8,11.3,14.9,17.1])t.band(x,x<13?R:x<16?2.02:1.57,.06,iron)
  },floor:3.55,chocks:[.26,.52]}
}
export const wonderGuns={
  // The lower part of one barrel at Lampaden, with six of the twelve chambers beside it. The way they stand is estimated.
  'de-v3':({k,p})=>{
    const {at,box,bar,loft}=k,{crisp,crown,rivets}=p.kit,g=paint('#5c6462'),{oak}=looks,L=17,cal=.15
    at([-7.4,1.28,0],[],()=>{
      // Smooth barrel in lengths with flanges
      crisp([[0,.2],[0,.24],[.5,.24],[.5,.17],[L,.17],[L,cal/2],[L-1.2,cal/2],[L-1.2,0]],g,{n:36});for(let i=0;i<5;i++){const x=.9+i*3.65;if(x<L)for(const e of [-.09,.02]){crisp([[x+e,.17],[x+e,.27],[x+e+.07,.27],[x+e+.07,.17]],g,{n:32});crown(x+e+(e>0?.07:0),.225,10,.02,iron,e>0?1:-1)}}
      // Breech with its lever and tray
      k.pad([-.35,0,0],[.75,.62,.6],g,[],.06);box([-.35,.0,.36],[.3,.3,.14],steel);bar([-.4,.05,.42],[-.62,.42,.5],.025,steel,.02,10);box([-1.35,-.2,0],[1.2,.06,.36],iron)
      // Chambers that point back from the barrel; their charges fired one after the other behind the shell
      for(let i=0;i<3;i++)for(const s of [-1,1]){
        const x=3.2+i*3.65+.4,a=.95
        k.pad([x+.05,0,s*.12],[.8,.46,.42],g,[],.06)
        at([x,0,s*.12],[0,s*(Math.PI-a),0],()=>{crisp([[.1,.0],[.1,.19],[1.75,.19],[1.75,.24],[1.95,.24],[1.97,.1],[1.97,0]],g,{n:32});crown(1.97,.17,8,.022,iron);for(const e of [.35,1.0])crisp([[e,.19],[e,.205],[e+.06,.205],[e+.06,.19]],iron,{n:28})})
        for(const e of [-.25,.35])p.block([x+e,-.28,s*.16],[.1,.12,.3],iron)
      }
      // Frames of steel. At the front they stood on a slope; here the barrel lies level.
      for(let i=0;i<6;i++){const x=1.1+i*3.05;box([x,-.33,0],[.26,.14,2.3],g);for(const s of [-1,1]){bar([x,-.35,s*1.0],[x,-.95,s*1.0],.06,g,.06,10);bar([x,-.38,s*.35],[x,-.92,s*.95],.035,g,.035,8);rivets([x-.09,-.255,s*.4],[x-.09,-.255,s*1.05],[0,1,0],.2,.016,iron)}}
      for(const s of [-1,1])loft([-1.6,L+.3].map(x=>[[x,-1.12,s*1.0-.12],[x,-1.12,s*1.0+.12],[x,-.92,s*1.0+.12],[x,-.92,s*1.0-.12]]),g);for(let i=0;i<13;i++)p.block([-1.2+i*1.45,-1.2,0],[.24,.16,3.0],oak)
    })
    k.stays(()=>{for(let i=0;i<3;i++)at([-8.6,.08,2.0+i*.24],[],()=>{crisp([[0,0],[0,.075],[.75,.075],[1.1,.05],[1.35,0]],paint('#6c7269'),{n:24})})})
    return .42
  }
}
