import {landKit} from './kit.js'
import {gunKit} from './gunKit.js'
import {wonderOrdnance} from './wonderForms.js'

// Torpedoes, mines, bombs, rockets and shells. Each lies along x with its nose to the right, in metres, on two chocks of wood. What they are is in ordnance.js.
const steel=['#8d9296','metal'],bronze=['#a8813f','metal'],brass=['#b3924a','metal'],copper=['#a8653c','metal'],iron=['#2c2d2e','iron'],rust=['#3a3532','iron'],wood=['#8a6540','wood'],stone=['#a9a498','paint'],tin=['#9a9d9c','metal'],rope=['#c4ad7c','fur'],white=['#dcdad0','paint'],black=['#1b1b1c','paint'],red=['#a3281f','paint'],yellow=['#d3a51f','paint'],light=['#8fae6b','paint'],
  grey=['#5b6264','paint'],field=['#4d5647','paint'],olive=['#4b4a2c','paint'],green=['#2f3d2c','paint'],blue=['#41566a','paint'],navy=['#6d767b','paint']
const turn=Math.PI*2

function tools(k){
  const kit=gunKit(k,iron),{at,bar,ball,box,ring,turned,loft}=k,{crisp,sheet}=kit
  const t={...k,...kit,
    /** Plates around the axis. outline is a list of [x, distance from the axis]. */
    fins(n,outline,thick,look,from=0){for(let i=0;i<n;i++)at([0,0,0],[from+i/n*turn,0,0],()=>at([0,0,-thick/2],[],()=>sheet(outline,thick,look)))},
    /** A drum open at both ends. */
    drum(x0,x1,r,look,thick=.006){crisp([[x0,r-thick],[x0,r],[x1,r],[x1,r-thick],[x0,r-thick]],look,{n:40})},
    band(x,r,wide,look){crisp([[x,r*.99],[x,r*1.006],[x+wide,r*1.006],[x+wide,r*.99]],look,{n:40})},
    lug(x,r,s=.03){ring([x,r+s*.5,0],s,s*.28,iron,[],14)},
    screw(x,r,n,look,way=1){
      crisp([[x-r*.16,0],[x-r*.16,r*.2],[x+r*.16,r*.24],[x+r*.16,0]],look,{n:18})
      for(let i=0;i<n;i++)at([x,0,0],[i/n*turn,0,0],()=>loft([[.18,.1,.55],[.5,.24,.42],[.8,.25,.3],[1,.09,.22]].map(([f,w,a])=>[[-1,0],[-.3,.05],[1,0],[-.3,-.05]].map(([p,q])=>[(p*w*Math.sin(a)+q*Math.cos(a))*r*way,f*r,(p*w*Math.cos(a)-q*Math.sin(a))*r])),look,{smooth:true}))
    },
    torpedo({l,d,head=1.2,cap=bronze,body=steel,tail=.95,nose=.55,blades=3,ringed}){
      const r=d/2,b=l-head,tip=d*nose,q=[1,.98,.92,.8,.6,.33,.12]
      turned([[0,r*.16],[tail*.18,r*.3],[tail*.5,r*.68],[tail*.8,r*.93],[tail,r]],body,{n:40})
      crisp([[tail,r],[b,r]],body,{n:44})
      turned([[b,r],[l-tip,r],...q.map((f,i)=>[l-tip+tip*Math.sqrt(1-f*f)*.98,r*f]).slice(1),[l,0]],cap,{n:44})
      for(const x of [tail+.02,tail+(b-tail)*.3,tail+(b-tail)*.72,b-.012])t.band(x,r,.012,iron)
      for(let i=0;i<16;i++){const a=i/16*turn;kit.hex([b+.03,Math.cos(a)*r,Math.sin(a)*r],[0,Math.cos(a),Math.sin(a)],.008,iron,.003)}
      box([tail+(b-tail)*.5,r*.985,0],[.16,.02,.09],iron);box([tail+(b-tail)*.12,r*.985,0],[.09,.02,.07],iron)
      t.fins(4,[[tail*.12,r*.3],[tail*.1,r*.98],[tail*.42,r*.99],[tail*.8,r*.92]],.012,body)
      t.fins(4,[[-.035,r*.3],[-.035,r*.8],[tail*.1,r*.92],[tail*.12,r*.3]],.014,bronze)
      t.screw(tail*.0-.1,r*.86,blades,bronze,1);t.screw(-.22,r*.8,blades,bronze,-1);bar([-.3,0,0],[.05,0,0],r*.13,iron,r*.15,14)
      if(ringed)t.drum(tail*.05,tail*.42,r*1.02,body,.008)
      bar([l-.01,0,0],[l+.05,0,0],.028,iron,.02,14);for(let i=0;i<4;i++)at([l+.02,0,0],[i/4*turn,0,0],()=>bar([0,.02,0],[.02,.085,0],.006,iron,.004,6))
    },
    /** rows [x, radius] of the body, tail {x0,x1,wide,ring,n,r} of its fins. */
    bomb({rows,look,tail,bands=[],lugs=[],fuze=[],sharp}){
      (sharp?crisp:turned)(rows,look,{n:44})
      const l=rows.at(-1)[0],{x0,x1,wide,n=4,r=.05,drum,look:paint=look,thick=.006,from=Math.PI/4}=tail
      t.fins(n,[[x0,r*.7],[x0,wide],[x0+(x1-x0)*.5,wide],[x1,r*1.6]],thick,paint,from)
      if(drum)t.drum(x0,x0+(x1-x0)*drum,wide,paint,thick)
      for(const [x,rr,w,c] of bands)t.band(x,rr,w,c)
      for(const [x,rr,s] of lugs)t.lug(x,rr,s)
      if(fuze[0])crisp([[l-.02,fuze[0]*1.3],[l+fuze[0]*.6,fuze[0]*1.2],[l+fuze[0]*2.2,fuze[0]*.5],[l+fuze[0]*2.2,0]],brass,{n:18})
      if(fuze[1])box([fuze[1],rows.reduce((m,q)=>Math.max(m,q[1]),0),0],[.05,.012,.05],brass)
    },
    /** A shell from its base: straight body, pointed cap, copper bands. */
    round({cal,l,look,cap=look,point=.46,boat=0,bands=[[.12,.05]],tip,ring:rings=[],cut=.06}){
      const r=cal/2,s=l*(1-point),ogive=Array.from({length:12},(_,i)=>{const f=(i+1)/12;return [s+l*point*f,r*(1-f**2.15)*.99+cal*(f===1?0:cut*f*.25)]})
      crisp(boat?[[0,0],[0,r*.86],[boat*l,r*.99],[s,r*.99]]:[[0,0],[0,r*.94],[l*.015,r*.99],[s,r*.99]],look,{n:48});turned([[s,r*.99],...ogive],cap,{n:48})
      for(const [x,w] of bands)crisp([[l*x,r*.98],[l*x+l*w*.1,r*1.035],[l*x+l*w*.9,r*1.035],[l*x+l*w,r*.98]],copper,{n:48})
      for(const [x,w,c] of rings)t.band(l*x,r,l*w,c)
      if(tip)crisp([[l*.93,r*.3],[l*.94,r*.3],[l*1.0,r*.12],[l*1.0,0]],tip,{n:24})
    },
    /** A round in its case: whole is its length, part that of the case. */
    fixed({cal,whole,part,neck=.86,rim=1.35,l,...o}){
      const r=cal/2;crisp([[0,0],[0,r*rim],[cal*.05,r*rim],[cal*.06,r*(rim-.07)],[part*neck,r*(rim-.13)],[part*neck+cal*.45>part-.01?part*.96:part*neck+cal*.45,r*1.04],[part,r*1.04],[part,r*.95]],brass,{n:44})
      at([whole-l,0,0],[],()=>t.round({cal,l,...o}))
    }
  }
  return t
}
/** id: [length, height of the axis over the floor, draw, places of the chocks, or none] */
const lie=(l,d,draw,chocks=[.24,.74])=>({l,d,draw,chocks})
const german=(l,r,tail,wide,nose,extra={})=>lie(l,r*2,t=>{t.turned([.42,.5,.62].map(f=>[tail*f,r*(.215+.733*f)]),yellow,{n:44});t.bomb({look:grey,rows:[[0,r*.2],[tail*.9,r*.86],[tail*1.05,r*.98],[tail*1.15,r],[l-nose,r],[l-nose*.62,r*.93],[l-nose*.3,r*.68],[l-nose*.08,r*.33],[l,0]],tail:{x0:0,x1:tail*.95,wide,r:r*.25,drum:extra.drum},lugs:[[l*.55,r,r*.16]],fuze:[0,l*.62]})},[.42,.8])
const british=(l,r,tail,rows,o={})=>lie(l,r*2,t=>t.bomb({look:green,rows,tail:{x0:0,x1:tail*.9,wide:r*.98,r:r*.35,drum:.42},...o}),[.42,.82])
const torpedo=(l,d,o={})=>lie(l,d,t=>t.torpedo({l,d,...o}),[.3,.72])
const shell=(cal,l,o)=>lie(l,cal,t=>t.round({cal,l,...o}),[.25,.6])
const cased=(cal,whole,part,l,o)=>lie(whole,cal*1.3,t=>t.fixed({cal,whole,part,l,...o}),[.2,.62])
const sticks=(l,r,n,draw)=>({l,d:r*2,side:r*3.4*(n-1),draw:t=>{for(let i=0;i<n;i++)t.at([0,0,(i-(n-1)/2)*r*3.4],[],()=>draw(t))},chocks:[.25,.75]})

export const ordnanceForms={
  'to-whitehead':torpedo(3.556,.45,{head:.98,nose:1.9,cap:bronze,tail:.95,blades:2}),
  'to-c06':torpedo(5.65,.45,{nose:.62,cap:bronze}),
  'to-g6':torpedo(6,.5,{nose:.6}),
  'to-g7':torpedo(7.02,.5,{head:1.35,nose:.6}),
  'to-h8':torpedo(8,.6,{head:1.5,nose:.6}),
  'to-g7a':torpedo(7.186,.533,{head:1.3,cap:iron,blades:3}),
  'to-g7e':torpedo(7.186,.533,{head:1.3,cap:field,body:field,blades:2}),
  'to-t5':torpedo(7.186,.533,{head:1.3,cap:black,body:field,nose:.34,blades:2}),
  'to-f5b':torpedo(5.16,.45,{head:1.05,cap:iron,body:steel}),
  'to-mk8':torpedo(6.579,.533,{head:1.45,cap:olive,blades:4}),
  'to-mk9':torpedo(7.277,.533,{head:1.45,cap:olive,blades:4}),
  'to-mk12':torpedo(4.953,.45,{head:1.05,cap:olive,blades:4}),
  'to-mk13':torpedo(4.089,.569,{head:1.15,cap:navy,nose:.42,blades:2,ringed:true}),
  'to-mk14':torpedo(6.248,.533,{head:1.3,cap:olive,blades:4}),
  'to-mk15':torpedo(7.315,.533,{head:1.6,cap:olive,blades:4}),
  'to-93':torpedo(9,.61,{head:1.7,cap:black,nose:1.05,blades:4,tail:1.25}),
  'to-95':torpedo(7.15,.533,{head:1.4,cap:black,nose:1.05,blades:4}),
  'to-91':lie(5.486,.45,t=>{t.torpedo({l:5.486,d:.45,head:1.45,cap:black,nose:.75,blades:4});for(const z of [-1,1])t.box([-.32,0,z*.3],[.62,.02,.44],wood);for(const y of [-1,1])t.box([-.32,y*.3,0],[.62,.44,.02],wood)},[.32,.74]),
  'mi-emc':{l:1.9,d:1.12,draw(t){
    // The mine on its anchor: a carriage of steel with a drum for the cable
    const r=.56,y=.42
    t.at([.95,y,0],[],()=>{t.ball([0,0,0],r,black,{n:44});t.ring([0,0,0],r*1.002,.014,iron,[Math.PI/2,0,0],44)
      const horn=(a,b)=>{const d=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];t.bar(d.map(q=>q*(r-.01)),d.map(q=>q*(r+.03)),.05,iron,.05,16);t.bar(d.map(q=>q*(r+.03)),d.map(q=>q*(r+.15)),.024,['#6d5a35','metal'],.02,12)}
      for(let i=0;i<5;i++)horn(i/5*turn+.3,.62);horn(0,Math.PI/2-.001);for(const z of [-1,1])t.ring([z*.3,.5,0],.05,.012,iron,[0,Math.PI/2,0],14)})
    for(const z of [-1,1]){t.box([.95,-.38,z*.42],[1.3,.09,.08],grey);t.box([.95,-.19,z*.34],[.5,.32,.04],grey);for(const x of [.42,1.48]){t.bar([x,-.47,z*.42],[x,-.47,z*.5],.09,iron,.09,20)}}
    for(const x of [.5,1.4])t.box([x,-.38,0],[.1,.09,.9],grey);t.at([.95,-.22,0],[0,Math.PI/2,0],()=>{t.bar([-.3,0,0],[.3,0,0],.13,rope,.13,24);for(const x of [-.31,.31])t.bar([x-.01,0,0],[x+.01,0,0],.19,iron,.19,24)})
  },floor:.56},
  'mi-lmb':lie(2.98,.66,t=>{const r=.33,l=1.74+.2;t.at([1.04,0,0],[],()=>{t.turned([[l,0],[l-.03,r*.42],[l-.11,r*.75],[l-.22,r*.94],[l-.34,r],[.14,r],[0,r*.9],[0,0]],grey,{n:44});for(const x of [.2,.62,1.05,1.46])t.band(x,r,.018,iron);t.lug(.85,r,.05);t.bar([.62,.26,r*.72],[.62,.31,r*.84],.05,brass,.05,18)});t.turned([[0,0],[0,r*.55],[.5,r*.78],[1.05,r*.88]],['#7d7f63','paint'],{n:32});for(let i=0;i<8;i++)t.at([0,0,0],[i/8*turn,0,0],()=>t.bar([.02,r*.57,0],[1.02,r*.9,0],.007,rope,.007,6))},[.5,.85]),
  'mi-dc6':lie(.7,.45,t=>{const r=.225;t.crisp([[0,0],[0,r*.94],[.03,r*.94],[.03,r],[.67,r],[.67,r*.94],[.7,r*.94],[.7,0]],grey,{n:44});for(const x of [.05,.23,.45,.64])t.band(x,r,.015,iron);for(const [x,s] of [[.7,1],[0,-1]]){t.bar([x,0,0],[x+s*.03,0,0],.075,iron,.07,24);t.crown(x+s*.012,.11,8,.012,iron,s)}t.band(.32,r,.05,yellow)},[.25,.75]),

  'bo-puw50':lie(1.7,.18,t=>t.bomb({look:grey,rows:[[0,.008],[.4,.045],[.85,.082],[1.15,.09],[1.42,.082],[1.6,.052],[1.69,.02],[1.7,0]],tail:{x0:0,x1:.44,wide:.13,n:3,r:.02},bands:[[1.12,.09,.012,iron]],lugs:[[1.15,.09,.022]],fuze:[.02]}),[.5,.82]),
  'bo-cooper':{...sticks(.635,.0765,2,t=>t.bomb({look:['#6a6a40','paint'],rows:[[0,.01],[.2,.03],[.32,.05],[.42,.05],[.54,.045],[.6,.026],[.61,0]],tail:{x0:0,x1:.24,wide:.0765,r:.016,drum:0,thick:.002},bands:[[.45,.049,.012,red]],lugs:[[.38,.05,.012]],fuze:[.013]})),chocks:[.42,.76]},
  'bo-sn':lie(3.1,.5,t=>t.bomb({look:field,rows:[[0,.03],[.5,.09],[1.1,.2],[1.4,.24],[1.6,.25],[2.6,.25],[2.85,.21],[3.02,.12],[3.09,.05],[3.1,0]],tail:{x0:0,x1:.95,wide:.4,r:.06},bands:[[2.55,.25,.04,red]],lugs:[[1.75,.25,.05],[2.3,.25,.05]],fuze:[.035]}),[.5,.84]),
  'bo-b1e':sticks(.344,.0254,3,t=>{const r=.0254;t.crisp([[.115,r*.6],[.12,r],[.33,r],[.344,r*.8],[.344,0]],['#a5a8a4','metal'],{n:28});t.crisp([[0,r*.6],[.1,r*.72],[.115,r*.9]],field,{n:24});t.fins(3,[[0,r*.6],[0,r],[.06,r],[.1,r*.7]],.0012,field);t.drum(0,.04,r,field,.001);t.crisp([[.3,r],[.3,r*1.03],[.332,r*1.03],[.347,r*.84],[.347,0]],rust,{n:24})}),
  'bo-4lb':sticks(.543,.0212,3,t=>{const hexagon=(x,r)=>Array.from({length:6},(_,i)=>[x,Math.cos((i+.5)/6*turn)*r,Math.sin((i+.5)/6*turn)*r]);t.loft([hexagon(.16,.0245),hexagon(.42,.0245)],['#a5a8a4','metal']);t.loft([hexagon(.42,.0245),hexagon(.535,.0245),hexagon(.543,.021)],red);t.loft([hexagon(0,.0235),hexagon(.16,.0235)],tin);for(const x of [.44,.5])t.loft([hexagon(x,.0249),hexagon(x+.012,.0249)],black)}),
  'bo-sc50':german(1.171,.1,.41,.14,.26),
  'bo-sc250':german(1.638,.184,.64,.254,.4),
  'bo-sc500':german(2.032,.229,.75,.3175,.5,{drum:.3}),
  'bo-sc1000':german(2.78,.325,1.18,.305,.62,{drum:.24}),
  'bo-fritzx':lie(3.35,.56,t=>{
    const r=.281;t.turned([[0,.13],[.35,.17],[.9,.22],[1.35,r],[2.3,r],[2.75,r*.93],[3.05,r*.7],[3.25,r*.38],[3.35,0]],blue,{n:44})
    // Four wings that do not stand at right angles, and the frame of the tail with its spoilers
    for(const [y,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])t.loft([[1.45,2.2,.2],[1.62,2.0,.74]].map(([a,b,q])=>[[a,-.02],[a,.02],[b,.02],[b,-.02]].map(([x,e])=>[x,y*q*.62+e*y,z*q*.79])),blue)
    t.crisp([[.02,.58],[.02,.6],[.3,.6],[.3,.58],[.02,.58]],blue,{n:12});t.fins(4,[[.02,.12],[.02,.59],[.3,.59],[.5,.17]],.02,blue,Math.PI/4);for(const s of [-1,1]){t.box([.12,0,s*.36],[.1,.1,.1],iron);t.box([.12,s*.36,0],[.1,.1,.1],iron)}
    t.lug(1.8,r,.05);t.bar([-.06,0,0],[0,0,0],.05,red,.06,16)
  },[.44,.7]),
  'bo-mc500':british(1.468,.164,.6,[[0,.05],[.45,.12],[.52,.16],[.6,.164],[1.12,.164],[1.3,.142],[1.42,.085],[1.46,.04],[1.468,0]],{bands:[[1.36,.115,.013,red],[1.1,.164,.026,light]],lugs:[[.9,.164,.03]],fuze:[.028]}),
  'bo-cookie':lie(2.794,.762,t=>{const r=.381;t.crisp([[.68,0],[.68,r*.97],[.72,r],[2.62,r],[2.75,r*.94],[2.79,r*.82],[2.794,0]],green,{n:52});t.drum(0,.69,.254,green,.006);for(const x of [1.2,1.68,2.16])t.band(x,r,.03,green);t.band(2.55,r,.013,red);t.band(2.6,r,.04,light);for(const [y,z] of [[0,0],[.17,0],[-.17,0]])t.bar([2.79,y,z],[2.88,y,z],.045,brass,.03,18);t.lug(1.7,r,.06)},[.42,.82]),
  'bo-upkeep':lie(1.52,1.27,t=>{const r=.635;t.crisp([[0,0],[0,r*.93],[.03,r],[1.49,r],[1.52,r*.93],[1.52,0]],rust,{n:60});for(const x of [.04,.5,.98,1.44])t.band(x,r,.035,iron);for(const [x,s] of [[0,-1],[1.52,1]]){t.at([x,0,0],[],()=>{t.crisp(s>0?[[0,.36],[.05,.36],[.05,.27],[0,.27]]:[[0,.27],[-.05,.27],[-.05,.36],[0,.36]],steel,{n:44})});t.crown(x,r*.84,24,.016,iron,s);for(let i=0;i<3;i++){const a=i/3*turn;t.bar([x,Math.cos(a)*.13,Math.sin(a)*.13],[x+s*.04,Math.cos(a)*.13,Math.sin(a)*.13],.055,brass,.05,18)}}},[.25,.75]),
  'bo-tallboy':lie(6.4,.965,t=>{const r=.48;t.bomb({look:green,rows:[[0,.05],[1.2,.17],[2.4,.33],[3.25,.44],[3.9,r],[4.5,r],[5.1,r*.91],[5.7,r*.67],[6.15,r*.34],[6.36,.05],[6.4,0]],tail:{x0:.1,x1:1.5,wide:.533,r:.07,from:0,thick:.02},bands:[[5.62,r*.705,.07,red],[3.24,.44,.03,iron]],lugs:[]});for(let i=0;i<4;i++)t.at([0,0,0],[i/4*turn,0,0],()=>t.box([.22,.36,0],[.22,.3,.05],green,[0,.09,0]))},[.52,.82]),
  'bo-grandslam':lie(7.747,1.168,t=>{const r=.584;t.bomb({look:green,rows:[[0,.06],[1.4,.2],[2.9,.41],[4.05,.54],[4.7,r],[5.4,r],[6.15,r*.92],[6.9,r*.68],[7.45,r*.34],[7.7,.05],[7.747,0]],tail:{x0:.1,x1:1.8,wide:.66,r:.08,from:0,thick:.024},bands:[[6.85,r*.7,.08,red],[4.04,.54,.035,iron]],lugs:[]});for(let i=0;i<4;i++)t.at([0,0,0],[i/4*turn,0,0],()=>t.box([.26,.45,0],[.26,.36,.06],green,[0,.09,0]))},[.52,.82]),
  'bo-an64':lie(1.443,.361,t=>american(t,1.443,.18,.353,.24),[.4,.8]),
  'bo-an65':lie(1.704,.478,t=>american(t,1.704,.239,.47,.335),[.4,.8]),
  'bo-type99':lie(2.426,.41,t=>t.bomb({look:navy,rows:[[0,.03],[.55,.1],[1.1,.172],[1.14,.205],[1.75,.205],[2,.18],[2.22,.115],[2.38,.04],[2.426,0]],tail:{x0:0,x1:.8,wide:.281,r:.05,thick:.004},bands:[[2.14,.142,.05,light],[2.0,.18,.04,white]],lugs:[[1.45,.205,.035]]}),[.5,.82]),
  'bo-littleboy':lie(3.048,.711,t=>{const r=.356;t.turned([[.95,r*.62],[1.05,r*.95],[1.12,r],[2.62,r],[2.9,r*.93],[3.0,r*.8],[3.048,r*.55],[3.048,0]],['#2f3a35','paint'],{n:52});t.crisp([[.3,.17],[.95,.22]],['#2f3a35','paint'],{n:32});t.fins(4,[[.02,.1],[.02,.34],[.75,.34],[.95,.2]],.012,['#2f3a35','paint'],Math.PI/4);for(let i=0;i<4;i++)t.at([.34,0,0],[i/4*turn,0,0],()=>t.box([0,.24,0],[.62,.01,.48],['#2f3a35','paint']));t.lug(1.85,r,.07);for(const z of [-1,1])for(const x of [1.4,2.2]){t.bar([x,.16,z*r*.86],[x,.2,z*(r+.16)],.008,steel,.006,8)}for(const x of [1.16,2.58])t.band(x,r,.03,iron)},[.48,.86]),
  'bo-fatman':lie(3.25,1.53,t=>{const r=.765,y=['#b98d25','paint'],seam=['#231f1a','rubber'];t.turned([[.78,.36],[.98,.55],[1.2,.69],[1.5,.755],[1.75,r],[2.0,.755],[2.4,.68],[2.75,.54],[3.02,.36],[3.2,.16],[3.25,0]],y,{n:60});for(const [x,q] of [[1.2,.695],[1.73,r],[2.4,.685],[.98,.555]])t.band(x,q,.05,seam);t.crisp([[0,.3],[.8,.36]],y,{n:32});t.fins(4,[[0,.2],[0,.72],[.62,.72],[.95,.5]],.014,y,Math.PI/4);for(let i=0;i<4;i++)t.at([.32,0,0],[i/4*turn,0,0],()=>t.box([0,.51,0],[.62,.012,1.0],y));t.lug(1.75,r,.09);for(let i=0;i<4;i++)t.at([0,0,0],[(i+.5)/4*turn,0,0],()=>t.bar([2.95,.4,0],[3.05,.36,0],.045,iron,.04,16))},[.42,.72]),

  'ro-congreve':{l:4.75,d:.3,draw(t){t.at([3.68,0,0],[],()=>{t.crisp([[0,0],[0,.045],[.01,.051],[.8,.051]],iron,{n:32});t.turned([[.8,.051],[.86,.051],[.98,.03],[1.07,0]],iron,{n:32});for(const x of [.1,.42,.72])t.band(x,.051,.03,rust)});t.box([2.285,-.066,0],[4.57,.03,.03],wood);for(const x of [3.8,4.1,4.4])t.ring([x,-.02,0],.07,.006,iron,[0,Math.PI/2,0],20)},chocks:[.25,.85],floor:.16},
  'ro-nebel15':lie(.979,.158,t=>{const r=.079;t.crisp([[0,0],[0,r*.8],[.015,r*.9],[.33,r*.9],[.34,r]],['#6d6f4e','paint'],{n:36});t.crisp([[.34,r],[.42,r],[.43,r*.93],[.8,r*.93]],['#6d6f4e','paint'],{n:40});for(let i=0;i<13;i++){const a=i/13*turn;t.bar([.385,Math.cos(a)*r*.9,Math.sin(a)*r*.9],[.385,Math.cos(a)*r*1.005,Math.sin(a)*r*1.005],.007,black,.007,10)}t.turned([[.8,r*.93],[.81,r],[.86,r*.97],[.92,r*.7],[.965,r*.3],[.979,0]],['#6d6f4e','paint'],{n:36});t.band(.62,r*.93,.02,white)}),
  'ro-m13':lie(1.465,.132,t=>{const r=.066,g=['#4c5a3c','paint'];t.crisp([[0,r*.45],[.03,r*.5],[.05,r*.8],[.09,r]],iron,{n:32});t.crisp([[.09,r],[.93,r]],g,{n:36});t.turned([[.93,r],[1.12,r],[1.28,r*.78],[1.4,r*.45],[1.41,r*.4]],g,{n:36});t.crisp([[1.41,r*.42],[1.43,r*.36],[1.465,r*.2],[1.465,0]],brass,{n:20});t.fins(4,[[.06,r],[.08,.15],[.24,.15],[.36,r]],.004,g,Math.PI/4);for(const x of [.42,.88])t.ring([x,r+.006,0],.012,.005,iron,[],10)},[.4,.8]),
  'ro-rp3':lie(1.88,.152,t=>{const g=['#6a7276','paint'],r=.0413;t.crisp([[0,r*.7],[.02,r],[1.33,r]],g,{n:30});t.crisp([[1.32,r],[1.36,.05],[1.4,.076],[1.7,.076]],green,{n:36});t.turned([[1.7,.076],[1.78,.066],[1.84,.044],[1.875,.018],[1.88,0]],green,{n:36});t.band(1.66,.076,.02,red);t.fins(4,[[.03,r],[.03,.127+r],[.2,.127+r],[.23,r]],.002,g,Math.PI/4);for(const x of [.5,1.2]){t.band(x,r,.04,iron);t.box([x+.02,r+.02,0],[.04,.03,.012],iron)}},[.42,.84]),
  'ro-v1':{l:8.95,d:.833,draw(t){
    const g=['#5b6b58','paint'],r=.4165;t.at([1.05,0,0],[],()=>{
      t.turned([[0,.14],[1,.27],[2.4,.38],[3.6,r],[5.3,r],[6.4,.34],[7.2,.21],[7.62,.09],[7.75,0]],g,{n:48})
      for(const x of [2.2,3.55,5.15,6.3])t.band(x,x>5.2?.35:x>3?r:.37,.015,iron)
      const wing=(z,x0,x1,h)=>Array.from({length:14},(_,i)=>{const a=i/14*turn,f=(1+Math.cos(a))/2;return [x0+(x1-x0)*f,Math.sin(a)*h*(f**.55)*(1-f*.25)*1.15,z]})
      for(const s of [-1,1]){t.loft([wing(s*.3,3.35,4.45,.085),wing(s*2.62,3.45,4.42,.07),wing(s*2.68,3.6,4.3,.03)],g,{smooth:true});t.at([0,.05,0],[],()=>t.loft([wing(s*.1,-.02,.55,.035),wing(s*1.02,.02,.52,.03)],g,{smooth:true}))}
      t.at([0,0,0],[],()=>t.sheet([[-.05,.1],[-.02,.86],[.35,.86],[.75,.24]],.05,g));t.sheet([[1.75,.3],[1.85,.8],[2.2,.76],[2.5,.36]],.07,g)
    })
    // The pulse jet, 3.4 m long, above the tail
    t.at([0,1.02,0],[],()=>{t.crisp([[0,.19],[0,.205],[1.8,.205],[2.3,.28],[2.95,.29],[3.35,.255],[3.4,.23],[3.32,.235]],['#4d5a4b','paint'],{n:40});t.crisp([[3.2,.235],[3.2,0]],black,{n:30});t.crisp([[.05,.19],[.05,0]],black,{n:30});for(let i=-2;i<=2;i++)t.box([3.27,i*.08,0],[.03,.012,.44-Math.abs(i)*.06],steel)})
    t.bar([8.8,0,0],[8.95,0,0],.012,iron,.01,8);t.fins(2,[[8.88,.01],[8.88,.11],[8.91,.1],[8.92,.01]],.012,wood)
  },chocks:[.42,.72]},
  'ro-v2':{l:14.05,d:1.651,draw(t){
    const r=.8255,w=['#d9d7cc','paint'],b=['#1c1c1d','paint'],rows=[[0,.62],[1.2,.68],[3.4,.79],[4.6,r],[7.2,r],[8.8,.77],[10.4,.62],[11.9,.42],[13,.23],[13.75,.08],[14.05,0]]
    const part=(a,c,look)=>{const at=x=>{const i=Math.max(1,rows.findIndex(q=>q[0]>=x)),[p,q]=[rows[i-1],rows[i]];return p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])};t.turned([[a,at(a)],...rows.filter(q=>q[0]>a&&q[0]<c),[c,at(c)]],look,{n:52})}
    part(0,3.9,w);part(3.9,7,b);part(7,10.4,w);part(10.4,12.3,b);part(12.3,14.05,w)
    for(let i=0;i<4;i++)t.at([0,0,0],[(i+.5)/4*turn,0,0],()=>{t.loft([[.55,3.9,.75,.1],[-.15,1.45,1.35,.075],[-.15,.95,1.78,.04]].map(([x0,x1,y,h])=>[[x0,h],[x0,-h],[(x0+x1)/2,-h*1.1],[x1,0],[(x0+x1)/2,h*1.1]].map(([x,z])=>[x,y,z])),i%2?b:w);t.box([-.22,1.5,0],[.16,.5,.05],iron);t.box([-.12,.5,0],[.22,.28,.05],iron)})
    t.crisp([[0,.6],[-.02,.5],[.35,.36],[.35,0]],b,{n:36})
  },chocks:[.33,.7],floor:1.45},

  'sh-stone':{l:1.15,d:.63,draw(t){t.ball([.32,0,0],.315,stone,{n:44});t.at([.93,-.095,.0],[],()=>t.ball([0,0,0],.22,['#8f8a80','paint'],{n:36}));t.ring([.32,-.285,0],.17,.03,rope,[Math.PI/2,0,0],28);t.ring([.93,-.285,0],.13,.03,rope,[Math.PI/2,0,0],28)},floor:.315},
  'sh-round':{l:.56,d:.156,draw(t){for(const [x,z,y] of [[.1,-.08,0],[.1,.08,0],[.26,-.08,0],[.26,.08,0],[.18,0,.112]])t.ball([x,y,z],.078,iron,{n:36});t.at([.44,-.022,0],[],()=>t.ball([0,0,0],.056,rust,{n:30}))},floor:.078},
  'sh-chain':{l:.72,d:.15,draw(t){for(const x of [.08,.6]){t.ball([x,0,.02],.074,iron,{n:36});t.ring([x+(x<.3?.085:-.085),.0,.02],.018,.006,rust,[],12)}for(let i=0;i<15;i++){const f=i/14;t.ring([.17+f*.34,-Math.sin(f*Math.PI)*.05,.02],.015,.0045,rust,[i%2?Math.PI/2:0,0,Math.cos(f*Math.PI)*-.4],14)}},floor:.075},
  'sh-bar':{l:.4,d:.146,draw(t){const r=.073;t.turned([[0,0],[.012,r*.55],[.035,r*.85],[r,r],[.1,r],[.104,.02]],iron,{n:36});t.turned([[.29,.02],[.292,r],[.319,r],[.357,r*.85],[.38,r*.55],[.392,0]],iron,{n:36});t.box([.196,0,0],[.2,.034,.034],rust)},chocks:[.2,.8]},
  'sh-grape':{l:.62,d:.15,draw(t){
    // One stand open and one sewn into its bag
    const balls=(x,look)=>{for(let i=0;i<3;i++)for(let j=0;j<4;j++){const a=(j+i*.5)/4*turn;t.ball([x+.055+i*.058,Math.cos(a)*.042,Math.sin(a)*.042],.03,look,{n:18})}}
    t.crisp([[0,0],[0,.072],[.022,.072],[.022,0]],wood,{n:32});t.bar([.02,0,0],[.23,0,0],.012,wood,.012,10);balls(0,iron)
    t.at([.36,0,0],[],()=>{t.turned([[0,0],[0,.07],[.06,.078],[.12,.076],[.19,.074],[.215,.04],[.235,.016],[.26,.03],[.26,0]],['#b9ad8d','cloth'],{n:28});for(let i=0;i<6;i++)t.at([0,0,0],[i/6*turn,0,0],()=>t.tube([[.01,.074,0],[.07,.08,.02],[.13,.078,-.02],[.2,.072,.01],[.235,.02,0]],[.004,.004,.004,.004,.004],rope,{n:5}))})
  },floor:.078},
  'sh-canister':{l:.42,d:.117,draw(t){
    const r=.0585;t.crisp([[0,0],[0,r*.8],[.012,r],[.07,r],[.07,0]],wood,{n:32});t.crisp([[.06,r*1.0],[.06,r*1.02],[.2,r*1.02],[.2,r*.97],[.09,r*.97]],tin,{n:40})
    for(const [y,z] of [[0,0],...Array.from({length:6},(_,i)=>[Math.cos(i/6*turn)*.037,Math.sin(i/6*turn)*.037])])t.ball([.186,y,z],.0185,iron,{n:18})
    for(const [x,z] of [[.27,.02],[.3,-.03],[.34,.035],[.36,-.01],[.4,.01]])t.ball([x,-r+.0185,z],.0185,iron,{n:18})
  },floor:.0585},
  'sh-spherical':{l:.3,d:.115,draw(t){const r=.0575;t.ball([r,0,0],r,iron,{n:40});t.bar([r+.02,r*.86,0],[r+.026,r*1.08,0],.02,wood,.017,16);t.crisp([[.17,0],[.17,r*.9],[.2,r*.98],[.225,r*.7],[.225,0]],wood,{n:32});for(const [x,z] of [[.262,.02],[.28,-.018],[.254,-.03],[.292,.012]])t.ball([x,-r+.0085,z],.0085,['#77787a','metal'],{n:14})},floor:.0575},
  'sh-parrott':shell(.0737,.24,{look:rust,point:.42,bands:[[0,.1]],tip:brass}),
  'sh-75fr':cased(.075,.64,.35,.32,{look:['#6f2a27','paint'],point:.34,tip:brass,neck:.88,bands:[[.1,.05]]}),
  'sh-420':lie(1.52,.42,t=>t.round({cal:.42,l:1.52,look:['#6d6552','paint'],point:.36,tip:brass,bands:[[.1,.035],[.17,.035]],ring:[[.6,.012,black]]}),[.2,.55]),
  'sh-88':cased(.088,.871,.57,.33,{look:black,cap:['#2a2a2b','paint'],point:.55,rim:1.28,neck:.82,bands:[[.1,.045],[.18,.045]],ring:[[.42,.02,white]]}),
  'sh-75us':cased(.075,.6678,.351,.335,{look:black,point:.55,rim:1.25,neck:.86,bands:[[.1,.045]]}),
  'sh-76us':cased(.0762,.851,.541,.335,{look:black,point:.55,rim:1.2,neck:.82,bands:[[.08,.08]]}),
  'sh-105':cased(.105,.7889,.372,.4986,{look:olive,point:.5,boat:.12,rim:1.18,neck:.99,bands:[[.2,.05]],tip:brass,ring:[[.4,.03,yellow]]}),
  'sh-40':cased(.04,.447,.311,.194,{look:['#6b7b44','paint'],point:.5,rim:1.55,neck:.7,bands:[[.14,.08]],tip:brass}),
  'sh-800':shell(.8,3.6,{look:['#4f5553','paint'],cap:['#3b3f3e','paint'],point:.42,bands:[[.07,.025],[.11,.025]],ring:[[.55,.01,white]]}),
  'sh-15in':shell(.381,1.651,{look:['#6c7074','paint'],cap:black,point:.6,bands:[[.05,.06]],ring:[[.36,.015,red],[.33,.015,white]]}),
  'sh-38cm':shell(.38,1.672,{look:blue,cap:black,point:.6,bands:[[.045,.03],[.09,.03]],ring:[[.38,.012,white]]}),
  'sh-16in':shell(.406,1.829,{look:['#33383b','paint'],cap:['#6f2c25','paint'],point:.58,bands:[[.056,.074]],ring:[[.36,.012,yellow]]}),
  'sh-46cm':shell(.46,1.9535,{look:['#74797c','paint'],cap:white,point:.6,boat:.07,bands:[[.11,.035],[.16,.02]],ring:[[.37,.03,red]]}),
  ...wonderOrdnance
}
function american(t,l,r,tail,wide){
  t.bomb({look:olive,rows:[[0,r*.35],[tail*.7,r*.55],[tail*1.0,r*.82],[tail*1.35,r],[l-r*1.7,r],[l-r*1.0,r*.93],[l-r*.4,r*.68],[l-r*.1,r*.36],[l,0]],tail:{x0:0,x1:tail*.95,wide,r:r*.45,thick:.004},bands:[[l-r*1.6,r,.025,yellow],[tail*1.4,r,.025,yellow]],lugs:[[l*.44,r,.032],[l*.68,r,.032]],fuze:[r*.2]})
  // The fins end in a square box
  for(let i=0;i<4;i++)t.at([tail*.22,0,0],[i/4*turn,0,0],()=>t.box([0,wide*Math.SQRT1_2,0],[tail*.44,.005,wide*Math.SQRT2],olive))
}
/**
 * The model for the stands. Alone it is drawn 6 m long with a black and white rule beside it, so that light and camera fit to things of all sizes;
 * for the stand of a vehicle bare leaves out the rule and it keeps its own size.
 */
export function buildOrdnance(id,{bare=false}={}){
  const {l,d,side=0,draw,chocks,floor}=ordnanceForms[id],k=landKit(),t=tools(k),h=floor??d*.68
  k.at([-l/2,h,0],[],()=>draw(t))
  for(const f of chocks||[]){const top=h-d*.27;k.box([l*(f-.5),top/2,0],[Math.min(d*.42,l*.07),top,d*.92+side],wood)}
  const rule=l>1?1:.1
  if(!bare)for(let i=0;i<10;i++)k.box([(i-4.5)*rule/10,l*.004,d*.75+side/2+l*.05],[rule/10,l*.008,l*.016],i%2?white:black)
  const scale=bare?1:6/l
  const made=k.made(scale)
  made.foot.copy(made.box)
  return {...made,earth:['#77736a','#6b675f'],long:l,deep:d+side}
}
