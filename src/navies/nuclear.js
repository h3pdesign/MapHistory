// Nuclear submarines of the United States, Britain, France, China and India, one model for each class. Soviet and Russian ones: nuclearSoviet.js. What the numbers mean: nuclearKit.js.
import {enrol} from '../steelShip.js'
import {boat,cross,lids} from './nuclearKit.js'
import {long,blunt} from '../nuclearBoat.js'
import {soviet} from './nuclearSoviet.js'

const at=(base,more)=>({...base,...more}),one=(r,n=7,skew=34,more)=>[{r,n,skew,...more}],both=(p,y,z,r,n,skew=12,shaft=8)=>[{p,y,z,r,n,skew,shaft,wide:.46}]
// Masts behind the front of the sail: two periscopes, snorkel, radar, aerials
const masts=(first,h,step=1.05)=>[[first,.12,h,'peri'],[first+step,-.15,h-.6,'peri'],[first+step*2.1,.05,h-1.7,'snort'],[first+step*3.1,-.12,h-1.1,'radar'],[first+step*3.9,.12,h-2,'esm']]
const men=p=>[[p,.5,.4],[p-.02,-.4,2.6]]

// ---- United States
const us={banner:'usa'}
const bows=(R,deck)=>[[.84,R*.98,R,R],[.9,R*.82,deck,R*.99],[.95,R*.56,deck*.99,R*.95],[.98,R*.33,deck*.96,R*.88],[.995,R*.15,deck*.92,R*.78],[1,.04,deck*.86,R*.7]]
const nautilus571=at(us,{L:98.7,B:8.4,deep:6.6,form:2.1,bow:bows(4.2,4.4),tail:[.3,2,.06],reactor:[.44,.53],engines:.26,sonar:.955,
  casing:[[.04,.1,1.4],[.1,.7,2.9],[.2,1.5,4.2],[.35,1.9,4.7],[.8,1.9,4.7],[.9,1.4,4.75],[.96,.8,4.7],[.992,.1,4.4]],slots:[[.14,.95,1.3,.6,.16,.45]],
  sail:{p:.69,l:13,w:1.5,h:5.4,line:blunt,fore:.5,back:.9,taper:.9,numbers:['571',1.7,.36],doors:[.5],front:.02},masts:masts(4.4,5.4,1.2),
  fins:cross(.045,4.2,{up:.86,down:1.02,side:1.16}),planes:[{p:.915,y:2.2,span:6.2,root:2.6,tip:2,sweep:.5}],screws:both(.03,-.6,1.95,1.6,5),
  tubes:[[.972,70,.9,.32],[.968,98,.9,.32],[.964,126,.9,.32]],hatches:[[.84],[.55],[.36],[.24]],track:[[.14,.5],[.73,.95]],men:men(.52),scoops:[[.28,116,.8,.3]]})
const seawolf575=at(nautilus571,{L:102.9,deep:6.7,bow:[[.82,4.1,4.2,4.2],[.89,3.3,4.7,4.2],[.94,2.3,5.1,4.1],[.975,1.45,5.1,3.8],[.993,.7,4.6,3.3],[1,.05,3.7,2.6]],
  casing:[[.04,.1,1.4],[.1,.7,2.9],[.2,1.5,4.2],[.35,1.9,4.7],[.8,1.8,4.7],[.88,1.3,5.1],[.95,.7,5.5],[.985,.1,5.2]],
  sail:{p:.665,l:11,w:1.5,h:5.6,line:blunt,fore:.5,back:.8,taper:.88,numbers:['575',1.7,.4],doors:[.55],front:.02},sails:[{p:.693,l:6.4,w:1.35,h:2.7,line:blunt,fore:.4,back:0,bare:1}]})
const skate578=at(nautilus571,{L:81.6,B:7.6,deep:6.3,bow:bows(3.8,4),casing:[[.05,.1,1.2],[.12,.7,2.7],[.22,1.3,3.8],[.35,1.6,4.2],[.8,1.6,4.2],[.9,1.2,4.25],[.96,.7,4.2],[.99,.1,3.9]],
  sail:{p:.68,l:9.4,w:1.3,h:5.4,line:blunt,fore:.4,back:.8,taper:.86,doors:[.5],front:.02},sails:[{p:.71,l:5.4,w:1.15,h:2.4,line:blunt,fore:.4,back:0,bare:1}],
  fins:cross(.05,3.8,{up:.9,down:1.02,side:1.2}),planes:[{p:.91,y:2,span:5.6,root:2.3,tip:1.8,sweep:.4}],screws:both(.035,-.5,1.75,1.35,5,12,6.5),masts:masts(3.4,5,1.05),sternTubes:[[.05,96,.28]]})
const triton586=at(nautilus571,{L:136.4,B:11.3,D:10.6,deep:7.2,reactor:[.4,.54],engines:.27,bow:[[.76,5.55,5.3,5.3],[.86,4.4,5.4,5.3],[.93,2.6,5.5,5.1],[.97,1.3,5.6,4.8],[.992,.5,5.6,4.3],[1,.05,5.5,3.6]],
  casing:[[.03,.1,1.8],[.08,.8,3.4],[.18,1.9,5.1],[.3,2.4,5.8],[.75,2.4,5.8],[.88,1.6,6],[.95,.9,6.2],[.993,.1,6.2]],
  sail:{p:.645,l:21,w:1.75,h:6.6,line:blunt,fore:.6,back:1.2,taper:.9,numbers:['586',2,.4],doors:[.4,.7],front:.01},sails:undefined,masts:[...masts(5,6.2,1.4),[14,0,2.6,'radar']],
  fins:cross(.035,5.3,{up:.86,down:1.02,side:1.12}),planes:[{p:.925,y:3,span:7.4,root:3.2,tip:2.4,sweep:.6}],screws:both(.022,-.9,2.5,2,5,12,10),sternTubes:[[.04,96,.3]]})
/** A Regulus missile on the launcher of the Halibut */
const regulus=({fit,foil,inPaint,X,axis,above,box,kit,shade,fine})=>{
  const x=X(.665),y=above(.665)+1.5,blue=[.06,.1,.24];inPaint(shade(1.7),()=>{kit.box(x,above(.665),0,3,.5,1.5,.1);kit.spar([x-1,y-1.1,0],[x-1,y-.4,0],.24);kit.spar([x+1,y-1.1,0],[x+1,y-.4,0],.24);for(const s of [1,-1])kit.spar([x-5,y-.62,s*.4],[x+4.4,y-.62,s*.4],.09)})
  inPaint(blue,()=>fit.turned([x-4.9,y,0],[x+5,y,0],[[0,.42],[.1,.56],[.4,.7],[.8,.66],[.97,.44],[1,.36]],fine?24:10));inPaint([.005,.005,.006],()=>fit.turned([x+4.9,y,0],[x+5.02,y,0],[[0,.33],[1,.01]],16))
  for(const s of [1,-1])foil({x:x-.4,y,way:[0,s],r0:.4,span:3.1,root:2.6,tip:1.7,sweep:2,t:.09,colour:blue});foil({x:x-3.9,y,way:[1,0],r0:.3,span:2.3,root:1.8,tip:1,sweep:1.1,t:.09,colour:blue})}
const halibut587=at(nautilus571,{L:106.7,B:9,deep:6.3,form:2.2,bow:[[.82,4.45,4.5,4.5],[.9,3.6,4.6,4.4],[.95,2.4,4.6,4.2],[.98,1.3,4.5,3.9],[.995,.6,4.3,3.4],[1,.05,4,2.8]],
  casing:[[.04,.1,1.6],[.1,.9,3.3],[.2,2,4.7],[.33,2.5,5.2],[.7,2.5,5.2],[.76,2.2,5.1],[.9,1.6,5],[.96,.8,4.9],[.99,.1,4.7]],
  sail:{p:.555,l:9.6,w:1.4,h:5.6,line:blunt,fore:.4,back:.8,taper:.88,numbers:['587',1.7,.4],doors:[.55],front:.02},hump:[.93,.715,4.2,2.9],extra:{missiles:regulus},masts:masts(3.4,5.2,1.1),
  fins:cross(.045,4.5,{up:.9,down:1.02,side:1.14}),planes:[{p:.925,y:1.6,span:6.4,root:2.7,tip:2,sweep:.5}],screws:both(.03,-.6,2.05,1.65,5),hatches:[[.45],[.33],[.22]],track:[[.14,.45]],men:men(.42)})
const skipjack585=at(us,{L:76.8,B:9.7,deep:7.7,nose:[.2,2.1],tail:[.5,2.1,.1],reactor:[.43,.52],engines:.28,sonar:.955,
  casing:[[.4,.1,4.5],[.5,.8,4.95],[.62,1,5.02],[.78,.9,5],[.86,.1,4.6]],
  sail:{p:.745,l:7.6,w:1.05,h:5.6,fore:.25,back:.2,taper:.86},sailPlanes:[{back:3.1,up:3.1,span:4.9,root:2.5,tip:1.8,sweep:.4,hinge:0}],
  fins:{p:.075,up:{span:6.4,root:4.6,tip:3,sweep:1.6},down:{span:5.1,root:4.4,tip:3.2,sweep:1.2},side:{span:6.4,root:4.4,tip:3,sweep:1.4}},screws:one(2.3,5,16,{wide:.46}),masts:masts(2.6,5),
  tubes:[[.963,52,.9,.34],[.963,88,.9,.34],[.963,126,.9,.34]],scoops:[[.3,112,.9,.35]],hatches:[[.86],[.58],[.36]],track:[[.42,.63],[.76,.86]],men:men(.6)})
const tullibee597=at(skipjack585,{L:83.2,B:7.1,deep:5.8,nose:[.1,2.1],tail:[.34,2,.1],reactor:[.42,.5],engines:.3,sonar:.93,casing:[[.26,.1,3.3],[.34,.7,3.66],[.8,.8,3.7],[.9,.1,3.4]],
  sail:{p:.785,l:5.4,w:.85,h:4.6,fore:.2,back:.2,taper:.86,numbers:['597',1.2,.16]},sailPlanes:[{back:2.4,up:2.7,span:3.9,root:1.9,tip:1.4,sweep:.3,hinge:0}],fins:cross(.06,3.55,{up:1.4,side:1.4}),screws:one(1.8,7,24,{wide:.4}),
  puffs:[[.875,1.5,2.4],[.56,1.5,2.4],[.3,1.5,2.4]],tubes:[[.84,96,1.3,.3],[.825,116,1.3,.3]],masts:masts(1.9,4.4,.8),hatches:[[.7],[.42],[.27]],track:[[.3,.7]],men:men(.66)})
const thresher593=at(skipjack585,{L:84.9,nose:[.13,2.1],tail:[.42,2.1,.1],reactor:[.42,.5],sonar:.925,casing:[[.3,.1,4.6],[.4,.8,4.98],[.78,.9,5],[.86,.1,4.7]],
  sail:{p:.765,l:5.8,w:.95,h:4.5,fore:.2,back:.2,taper:.86},sailPlanes:[{back:2.6,up:2.5,span:4.5,root:2.2,tip:1.6,sweep:.4,hinge:0}],fins:cross(.07,4.85),screws:one(2.3,7,26,{wide:.42}),
  tubes:[[.825,97,1.5,.34],[.81,116,1.5,.34]],masts:masts(2,4.4,.85),hatches:[[.86],[.62],[.36]],track:[[.32,.68],[.78,.88]],men:men(.64)})
const sturgeon637=at(thresher593,{L:89.1,deep:7.8,nose:[.125,2.1],tail:[.41,2.1,.1],sail:{p:.765,l:7.8,w:1.05,h:6,fore:.25,back:.3,taper:.86},sailPlanes:[{back:3.2,up:3.3,span:5.3,root:2.6,tip:1.9,sweep:.4,hinge:0}],
  masts:masts(2.6,5.2,1.05),screws:one(2.35,7,34),towed:[.12,.7,38,-1],tubes:[[.835,97,1.5,.34],[.82,116,1.5,.34]]})
const narwhal671=at(sturgeon637,{L:96,B:11.5,deep:8.8,casing:[[.3,.1,5.4],[.4,.9,5.85],[.78,1,5.88],[.86,.1,5.5]],sail:{p:.765,l:8.4,w:1.1,h:6.2,fore:.25,back:.3,taper:.86,numbers:['671',1.5,.16]},fins:cross(.07,5.75,{up:1.24,side:1.2}),screws:one(2.6),scoops:[[.4,118,2.2,.7]]})
const lipscomb685=at(sturgeon637,{L:111.2,deep:8.7,nose:[.1,2.1],tail:[.33,2.1,.1],reactor:[.43,.51],engines:.32,sonar:.94,casing:[[.22,.1,4.6],[.3,.8,4.98],[.8,.9,5],[.87,.1,4.7]],sail:{p:.79,l:7.8,w:1.05,h:6,fore:.25,back:.3,taper:.86,numbers:['685',1.4,.16]},fins:cross(.055,4.85),
  tubes:[[.86,97,1.5,.34],[.848,116,1.5,.34]],track:[[.26,.7]],men:men(.68)})
const losangeles688=at(us,{L:109.7,B:10.1,deep:9.4,nose:[.085,2.15],tail:[.27,1.9,.1],reactor:[.42,.5],engines:.29,sonar:.93,
  sail:{p:.735,l:6.6,w:.98,h:4.6,fore:.2,back:.2,taper:.88,ledge:.3},sailPlanes:[{back:2.7,up:2.4,span:4.9,root:2.3,tip:1.7,sweep:.4,hinge:0}],masts:masts(2.1,4.6,.92),
  fins:cross(.055,5.05,{up:1.42,side:1.36}),screws:one(2.5,7,40),towed:[.1,.85,41,1],tubes:[[.835,99,1.6,.36],[.822,117,1.6,.36]],scoops:[[.3,114,1.1,.36]],hatches:[[.87],[.66],[.45],[.3]],track:[[.2,.65],[.76,.92]],men:men(.64)})
// Twelve upright tubes for Tomahawks in the bow since the Providence
const tomahawks=[{a:.878,b:.918,n:3,z:.62,r:.36,ring:false},{a:.886,b:.91,n:3,z:1.75,r:.36,ring:false}]
const losangeles719=at(losangeles688,{silos:tomahawks})
const losangeles751=at(losangeles719,{tiles:1,sailPlanes:undefined,planes:[{p:.878,y:1.5,span:7.4,root:2.4,tip:1.8,sweep:.5,hinge:0}],fins:cross(.055,5.05,{up:1.42,side:1.36,low:{p:.075,a:38,span:6,root:2.4,tip:1.6,sweep:1}})})
const seawolf21=at(us,{L:107.6,B:12.8,deep:10.9,tiles:1,nose:[.1,2.15],tail:[.34,2,.12],reactor:[.44,.53],engines:.29,sonar:.925,sail:{p:.745,l:12,w:1.45,h:5,fore:.3,back:.5,taper:.84,foot:.3,front:.02},
  sails:[{p:.765,l:5,w:1.3,h:2.2,fore:2.6,back:0,taper:.5,bare:1}],planes:[{p:.878,y:1.8,span:8.8,root:2.8,tip:2,sweep:.6,hinge:0}],masts:masts(3.4,4.8,1.15),fins:cross(.075,6.4,{up:1.2,side:1.16,low:{p:.09,a:38,span:6.9,root:3,tip:2,sweep:1.2}}),jet:{p:.004,r:2.75,back:2,l:4.4,n:13},
  arrays:[[.34,98,3.2,1.1],[.52,98,3.2,1.1],[.68,98,3.2,1.1]],tubes:[[.86,84,1.7,.42],[.853,96,1.7,.42],[.846,108,1.7,.42],[.839,120,1.7,.42]],scoops:[[.3,120,1.4,.5]],hatches:[[.8],[.6],[.36]],track:[[.2,.62],[.77,.9]],men:men(.57)})
const carter23=at(seawolf21,{L:138,nose:[.08,2.15],tail:[.27,2,.12],reactor:[.34,.41],engines:.23,sonar:.94,sail:{...seawolf21.sail,p:.8},sails:[{...seawolf21.sails[0],p:.816}],planes:[{p:.905,y:1.8,span:8.8,root:2.8,tip:2,sweep:.6,hinge:0}],fins:{...seawolf21.fins,p:.06},
  arrays:[[.27,98,3.2,1.1],[.44,98,3.2,1.1],[.75,98,3.2,1.1]],tubes:[[.89,84,1.7,.42],[.885,96,1.7,.42],[.88,108,1.7,.42],[.875,120,1.7,.42]],flanks:{a:.52,b:.62,n:2,at:128,l:2.6,h:1.1},hatches:[[.84],[.65],[.55],[.28]],men:men(.62)})
const virginia774=at(us,{L:114.9,B:10.4,deep:9.2,tiles:1,nose:[.08,2.2],tail:[.27,1.9,.12],reactor:[.4,.48],engines:.28,sonar:.935,sail:{p:.725,l:9.6,w:1.2,h:4.6,fore:.25,back:.4,taper:.86,foot:.3,front:.03},sails:[{p:.738,l:3.4,w:1,h:1.7,fore:1.9,back:0,taper:.5,bare:1}],
  planes:[{p:.88,y:1.4,span:7.4,root:2.4,tip:1.8,sweep:.5,hinge:0}],masts:masts(2.8,4.4,1.05),fins:cross(.06,5.2,{up:1.3,side:1.28,low:{p:.075,a:38,span:6,root:2.5,tip:1.7,sweep:1}}),jet:{p:.003,r:2.4,back:1.75,l:4,n:13},
  arrays:[[.3,99,2.8,.95],[.47,99,2.8,.95],[.64,99,2.8,.95]],chin:[.93,3.4,.62],silos:tomahawks,tubes:[[.83,100,1.6,.38],[.817,118,1.6,.38]],scoops:[[.24,118,1.2,.42]],hatches:[[.855],[.67],[.56],[.3]],track:[[.2,.63],[.74,.87]],men:men(.6)})
// Since the North Dakota two large tubes with six missiles each, and a horseshoe of hydrophones instead of the sphere
const virginia784=at(virginia774,{silos:[{a:.878,b:.908,n:2,r:1.12}],hatches:[[.845],[.67],[.56],[.3]]})
const polaris=at(us,{nose:[.13,2.1],tail:[.3,2,.1],sonar:.95,reactor:[.21,.28],engines:.15,sailPlanes:[{back:3.8,up:3.6,span:5.2,root:2.7,tip:2,sweep:.4,hinge:0}],screws:one(2.4,7,22,{wide:.42}),masts:masts(2.8,5.4,1.15)})
const gwash=at(polaris,{L:116.4,B:10.1,deep:8.1,casing:[[.12,.1,3.4],[.18,.9,4.9],[.26,2,5.6],[.32,2.4,5.8],[.6,2.4,5.8],[.68,1.8,5.6],[.76,1.1,5.3],[.88,.1,4.6]],slots:[[.2,.66,1.7,.8,.18,.5]],silos:lids(.335,.595,8,1.15,.95),
  sail:{p:.725,l:9.6,w:1.1,h:6.2,fore:.25,back:.3,taper:.88},fins:cross(.055,5.05),tubes:[[.972,52,.9,.34],[.972,88,.9,.34],[.972,126,.9,.34]],hatches:[[.89],[.63],[.24]],track:[[.2,.31],[.74,.9]],men:men(.655),screws:one(2.4,5,16,{wide:.46})})
const ethanallen608=at(gwash,{L:125.1,deep:8.4,silos:lids(.33,.585,8,1.15,.95),sail:{p:.735,l:9,w:1.1,h:6,fore:.25,back:.3,taper:.88},sonar:.94,screws:one(2.4,7,22,{wide:.42}),tubes:[[.968,62,1,.34],[.968,112,1,.34]]})
const lafayette616=at(gwash,{L:129.6,deep:8.5,casing:[[.1,.1,3.4],[.16,.9,4.9],[.24,2.2,5.7],[.3,2.6,5.9],[.62,2.6,5.9],[.7,1.8,5.6],[.78,1.1,5.3],[.89,.1,4.6]],silos:lids(.325,.6,8,1.25,1.1),sail:{p:.755,l:9,w:1.1,h:5.8,fore:.25,back:.3,taper:.88},
  sonar:.94,screws:one(2.4,7,28),tubes:[[.968,62,1,.34],[.968,112,1,.34]],towed:[.1,.7,46,1]})
const ohio726=at(polaris,{L:170.7,B:12.8,deep:11.1,nose:[.085,2.15],tail:[.24,1.9,.1],reactor:[.23,.29],engines:.16,sonar:.95,casing:[[.08,.2,4.2],[.14,1.4,6.2],[.22,2.4,6.75],[.3,2.7,6.9],[.69,2.7,6.9],[.77,1.6,6.7],[.86,.2,6]],silos:lids(.335,.675,12,1.4,1.15,3),
  sail:{p:.815,l:9.4,w:1.15,h:5.4,fore:.25,back:.3,taper:.88},sailPlanes:[{back:3.8,up:2.9,span:6.2,root:2.9,tip:2.1,sweep:.5,hinge:0}],fins:cross(.05,6.4,{up:1.28,side:1.3}),screws:one(3,7,42),masts:masts(3,5,1.15),towed:[.1,.78,48,1],
  tubes:[[.895,99,1.7,.36],[.885,116,1.7,.36]],scoops:[[.2,114,1.4,.42]],hatches:[[.89],[.71],[.31],[.2]],track:[[.14,.32],[.82,.92]],men:[...men(.76),[.55,2.2,1.4]]})
ohio726.fins.side.ends=1.7
// The research boat NR-1 has wheels to roll on the sea bed, windows and an orange sail.
const wheels=({kit,fit,X,skin,inPaint,fine,foil})=>{for(const p of [.72,.3]){const x=X(p),y=skin(p,180)[1]-.1;inPaint([.05,.05,.052],()=>{for(const s of [1,-1])kit.box(x,y-.45,s*.42,.5,.75,.14,.05)});inPaint([.012,.012,.013],()=>fit.turned([x,y-.45,-.3],[x,y-.45,.3],[[0,.3],[.04,.52],[.2,.6],[.8,.6],[.96,.52],[1,.3]],fine?26:12))}
  // Windows in the bow
  for(const s of [1,-1])for(const [p,a] of [[.965,118],[.955,134],[.94,150]]){const q=skin(p,a,s,.02);inPaint([.3,.24,.08],()=>fit.ball(q,.17,12));kit.using({kind:4,colour:[.02,.05,.07]},()=>fit.ball(skin(p,a,s,.09),.12,12))}}
const nr1=at(us,{L:44.4,B:3.8,D:4.2,deep:4.6,nose:[.09,2.3],tail:[.24,2,.14],lift:1.9,reactor:[.36,.46],engines:.22,sonar:.955,casing:[[.06,.1,1.7],[.12,.8,2.45],[.2,1.1,2.6],[.9,1.1,2.6],[.95,.7,2.5],[.975,.1,2.2]],slots:[[.14,.93,1.1,.5,.14,.2]],
  sail:{p:.89,l:3.4,w:.75,h:2.3,line:blunt,fore:.2,back:.2,taper:.9,colour:[.62,.16,.02],front:.1},sailPlanes:[{back:1.7,up:.9,span:1.9,root:1.1,tip:.9,sweep:.1,hinge:0}],masts:[[1.9,0,2,'peri'],[2.4,.1,1.6,'esm'],[2.8,-.1,2.2,'whip']],
  fins:cross(.055,2.1,{up:1.5,down:1,side:1.5}),screws:[{p:.02,y:0,z:1.2,r:.75,n:4,skew:10,shaft:3.4,wide:.46}],hatches:[[.62]],track:[[.2,.8]],men:[[.5,.4,.5],[.68,-.4,2.4]],cleats:[.24,.8],extra:{wheel:wheels}})
export const american={nautilus571,seawolf575,skate578,triton586,halibut587,skipjack585,tullibee597,thresher593,sturgeon637,narwhal671,lipscomb685,losangeles688,losangeles719,losangeles751,seawolf21,carter23,virginia774,virginia784,gwash,ethanallen608,lafayette616,ohio726,nr1}

// ---- Britain
const uk={tail:[.36,2,.1]},whale=(R)=>[[.84,R*.98,R,R],[.9,R*.86,R*.99,R*.96],[.95,R*.62,R*.9,R*.82],[.98,R*.38,R*.76,R*.62],[.995,R*.17,R*.58,R*.42],[1,.03,R*.42,R*.24]]
const conqueror=at(uk,{L:86.9,B:10.1,deep:8.2,bow:whale(5.05),reactor:[.42,.51],engines:.28,sonar:.945,casing:[[.12,.1,4],[.2,.8,4.9],[.3,1.1,5.35],[.8,1.1,5.35],[.9,.7,5.1],[.955,.1,4.6]],slots:[[.2,.9,1.6,.7,.16,.3]],
  sail:{p:.7,l:8.6,w:1.1,h:5,fore:.25,back:.5,taper:.9},planes:[{p:.925,y:2.3,span:6.4,root:2.6,tip:2,sweep:.5}],masts:masts(2.6,5,1.15),fins:cross(.075,5.05,{up:1.24,side:1.26}),screws:one(2.35,7,24,{wide:.4}),
  tubes:[[.962,62,1,.34],[.962,92,1,.34],[.962,124,1,.34]],scoops:[[.3,114,.9,.34]],hatches:[[.87],[.56],[.35]],track:[[.2,.58],[.72,.9]],men:men(.55)})
const dreadnoughts101=at(conqueror,{L:81.1,B:9.8,deep:7.9,bow:whale(4.9),casing:[[.14,.1,3.9],[.22,.8,4.75],[.32,1.1,5.15],[.8,1.1,5.15],[.9,.7,4.9],[.955,.1,4.4]],sail:{p:.69,l:8.4,w:1.1,h:4.9,fore:.25,back:.5,taper:.9},fins:cross(.075,4.9,{up:1.24,side:1.26}),screws:one(2.3,5,16,{wide:.46})})
const swiftsure126=at(uk,{L:82.9,B:9.83,deep:8.25,nose:[.12,2.3],tail:[.3,1.9,.1],reactor:[.43,.52],engines:.28,sonar:.935,casing:[[.16,.1,4.2],[.24,.8,4.95],[.32,1.2,5.2],[.82,1.2,5.2],[.9,.8,5],[.95,.1,4.4]],slots:[[.24,.88,1.8,.7,.14,.3]],
  sail:{p:.67,l:8.8,w:1.1,h:4.2,fore:.2,back:.4,taper:.9},planes:[{p:.91,y:-.4,span:6.4,root:2.2,tip:1.7,sweep:.4,hinge:0}],masts:masts(2.6,4.8,1.15),fins:cross(.065,4.9,{up:1.24,side:1.26}),screws:one(2.4,7,36),
  tubes:[[.945,74,1.1,.36],[.945,128,1.1,.36]],scoops:[[.3,114,.9,.34]],hatches:[[.86],[.52],[.34]],track:[[.24,.55],[.69,.88]],men:men(.5),towed:[.1,.55,40,-1]})
const trafalgar107=at(swiftsure126,{L:85.4,tiles:1,sail:{p:.67,l:8.8,w:1.12,h:4.4,fore:.2,back:.4,taper:.9},screws:undefined,jet:{p:.004,r:2.25,back:1.6,l:3.6,n:11},fins:cross(.07,4.9,{up:1.24,side:1.26}),arrays:[[.56,96,5.5,.5]],
  tubes:[[.948,74,1.1,.36],[.948,128,1.1,.36]]})
const astute119=at(uk,{L:97,B:11.3,deep:10,tiles:1,nose:[.11,2.3],tail:[.3,1.9,.12],reactor:[.42,.5],engines:.28,sonar:.93,casing:[[.12,.1,4.6],[.2,1,5.65],[.28,1.5,6.05],[.84,1.5,6.05],[.91,1,5.8],[.955,.1,5]],slots:[[.22,.88,2.6,.8,.16,.35]],
  sail:{p:.665,l:12.4,w:1.35,h:5.2,line:blunt,fore:.5,back:1.4,taper:.8,ledge:.4,front:.02},planes:[{p:.905,y:2,span:7.4,root:2.6,tip:1.9,sweep:.6,hinge:0}],masts:masts(3.6,5.2,1.3),fins:cross(.065,5.65,{up:1.2,side:1.2}),jet:{p:.004,r:2.6,back:1.85,l:4.2,n:13},
  arrays:[[.56,97,8,.6]],tubes:[[.945,70,1.1,.38],[.948,96,1.1,.38],[.945,124,1.1,.38]],scoops:[[.28,116,1.1,.4]],hatches:[[.86],[.5],[.32]],track:[[.2,.52],[.68,.9]],men:men(.48)})
const resolutions22=at(conqueror,{L:129.5,deep:9.1,reactor:[.25,.32],engines:.17,sonar:.965,bow:whale(5.05).map(([p,...r])=>[1-(1-p)*.72,...r]),casing:[[.08,.1,3.4],[.14,.9,4.9],[.24,2.2,5.8],[.3,2.6,6],[.63,2.6,6],[.7,1.8,5.7],[.88,1.1,5.5],[.94,.6,5.1],[.968,.1,4.5]],slots:[[.16,.92,1.8,.8,.18,.45]],
  silos:lids(.345,.605,8,1.25,1.1),sail:{p:.755,l:9.6,w:1.15,h:5.8,fore:.25,back:.5,taper:.9},planes:[{p:.95,y:2.3,span:6.4,root:2.8,tip:2.1,sweep:.5}],masts:masts(2.8,5.4,1.2),fins:cross(.055,5.05,{up:1.24,side:1.26}),tubes:[[.973,62,1,.34],[.973,92,1,.34],[.973,124,1,.34]],hatches:[[.9],[.66],[.27]],track:[[.16,.32],[.77,.93]],men:men(.66)})
const vanguard28=at(resolutions22,{L:149.3,B:12.8,deep:10.1,tiles:1,bow:undefined,nose:[.085,2.3],tail:[.26,1.9,.11],reactor:[.27,.34],engines:.18,sonar:.95,casing:[[.08,.1,4.4],[.15,1.2,6.2],[.24,2.7,7.2],[.3,3.1,7.5],[.69,3.1,7.5],[.75,2,7.1],[.9,1.2,6.7],[.95,.1,5.6]],slots:[[.16,.92,2.6,.9,.2,.5]],
  silos:lids(.4,.665,8,1.5,1.25),sail:{p:.795,l:10.4,w:1.2,h:5.6,fore:.25,back:.5,taper:.9},planes:[{p:.925,y:1.6,span:8.4,root:3,tip:2.2,sweep:.6,hinge:0}],screws:undefined,jet:{p:.003,r:3,back:2.15,l:4.8,n:13},fins:cross(.055,6.4,{up:1.2,side:1.22}),tubes:[[.96,70,1.2,.36],[.96,118,1.2,.36]],men:men(.71),hatches:[[.88],[.71],[.34],[.24]]})
export const british={dreadnoughts101,conqueror,swiftsure126,trafalgar107,astute119,resolutions22,vanguard28}

// ---- France
const fr={tail:[.34,2,.1]}
const redoutable611=at(fr,{L:128,B:10.6,deep:10,nose:[.12,2.1],reactor:[.24,.31],engines:.17,sonar:.95,casing:[[.1,.1,3.8],[.16,1,5.2],[.24,2.3,6],[.3,2.7,6.2],[.64,2.7,6.2],[.72,1.7,5.9],[.87,.9,5.5],[.93,.1,4.8]],slots:[[.18,.9,1.7,.8,.18,.45]],silos:lids(.34,.615,8,1.3,1.1),
  sail:{p:.745,l:10,w:1.2,h:6,fore:.3,back:.4,taper:.88},sailPlanes:[{back:4,up:3.6,span:5.2,root:2.6,tip:1.9,sweep:.5,hinge:0}],masts:masts(2.8,5.4,1.2),fins:cross(.06,5.3,{up:1.26,side:1.28}),screws:one(2.5,7,28),tubes:[[.966,66,1,.34],[.966,114,1,.34]],hatches:[[.88],[.68],[.27]],track:[[.18,.32],[.76,.92]],men:men(.67),scoops:[[.2,114,1,.36]]})
const triomphant616=at(fr,{L:138,B:12.5,deep:10.7,tiles:1,nose:[.1,2.15],tail:[.28,1.9,.12],reactor:[.26,.33],engines:.18,sonar:.945,casing:[[.08,.1,4.4],[.15,1.3,6],[.23,2.8,7],[.28,3.2,7.3],[.68,3.2,7.3],[.76,1.8,6.9],[.88,.9,6.4],[.93,.1,5.6]],slots:[[.17,.9,2.6,.9,.18,.5]],silos:lids(.36,.64,8,1.5,1.25),
  sail:{p:.775,l:12,w:1.35,h:5.6,fore:.35,back:.8,taper:.84,foot:.2},sailPlanes:[{back:4.6,up:3.3,span:5.8,root:2.9,tip:2,sweep:.6,hinge:0}],masts:masts(3.4,5.2,1.3),fins:cross(.07,6.25,{up:1.1,side:1.22}),jet:{p:.003,r:2.9,back:2.1,l:4.6,n:13},arrays:[[.5,98,12,.6]],tubes:[[.958,70,1.1,.36],[.958,116,1.1,.36]],hatches:[[.89],[.7],[.25]],track:[[.16,.32],[.79,.91]],men:men(.69)})
triomphant616.fins.side.ends=2.4
const rubis601=at(fr,{L:72.1,B:7.6,deep:6.4,nose:[.13,2.5],tail:[.4,2,.1],reactor:[.42,.5],engines:.27,sonar:.93,casing:[[.2,.1,3.1],[.28,.7,3.8],[.36,1,4],[.84,1,4],[.92,.1,3.5]],slots:[[.28,.86,1.4,.6,.14,.25]],sail:{p:.67,l:7.2,w:.95,h:5,fore:.25,back:.3,taper:.88},
  sailPlanes:[{back:2.9,up:3,span:3.9,root:2,tip:1.5,sweep:.4,hinge:0}],masts:masts(2.2,4.4,.95),fins:cross(.08,3.8,{up:1.3,side:1.32}),screws:one(1.95,7,30),tubes:[[.955,72,.9,.33],[.955,118,.9,.33]],hatches:[[.84],[.5],[.34]],track:[[.28,.56],[.69,.86]],men:men(.5),scoops:[[.3,114,.8,.3]]})
const amethyste605=at(rubis601,{L:73.6,nose:[.18,1.9],sonar:.915,arrays:[[.52,96,4,.42]],towed:[.12,.6,38,-1]})
const suffren635=at(fr,{L:99.5,B:8.8,deep:7.3,tiles:1,nose:[.1,2.2],tail:[.3,1.9,.12],reactor:[.38,.45],engines:.24,sonar:.935,casing:[[.12,.1,3.6],[.2,.9,4.4],[.28,1.3,4.7],[.86,1.3,4.7],[.93,.1,4]],slots:[[.22,.88,2.4,.8,.14,.3]],sail:{p:.69,l:9.4,w:1.05,h:4.8,fore:.3,back:.5,taper:.84,foot:.25,front:.03},
  planes:[{p:.9,y:1.6,span:6,root:2,tip:1.5,sweep:.4,hinge:0}],masts:masts(2.8,4.6,1.1),fins:{p:.065,x:{span:5.5,root:3.6,tip:2.3,sweep:1.3,hinge:0}},jet:{p:.003,r:2.15,back:1.55,l:3.6,n:13},arrays:[[.54,97,7,.5]],tubes:[[.952,72,1,.34],[.952,118,1,.34]],hatches:[[.85],[.56],[.33]],track:[[.2,.6],[.71,.9]],men:men(.56),scoops:[[.24,114,1,.36]]})
export const french={redoutable611,triomphant616,rubis601,amethyste605,suffren635}

// ---- China. Few measures are published; hull and sail follow photographs taken at reviews and in harbour.
const cn={banner:'china',below:[.075,.022,.018]}
const han401=at(cn,{L:98,B:9,deep:7.4,nose:[.15,2],tail:[.42,2,.1],reactor:[.42,.5],engines:.27,sonar:.93,casing:[[.2,.1,3.6],[.28,.8,4.5],[.36,1.2,4.75],[.82,1.2,4.75],[.9,.1,4.2]],slots:[[.28,.86,1.4,.65,.16,.3]],vents:[[.3,.8,2.6,52,.8,.2]],sail:{p:.69,l:12,w:1.3,h:5.6,line:long,fore:.4,back:.6,taper:.86,shutters:[.05,3,1.1]},
  sailPlanes:[{back:4.6,up:3.1,span:4.7,root:2.4,tip:1.8,sweep:.4,hinge:0}],masts:masts(4,5,1.25),fins:cross(.065,4.5,{up:1.3,side:1.34}),screws:one(2.2,7,24,{wide:.4}),tubes:[[.962,62,.9,.34],[.962,92,.9,.34],[.962,124,.9,.34]],hatches:[[.84],[.5],[.32]],track:[[.28,.56],[.71,.88]],men:men(.5),scoops:[[.28,114,.9,.34]]})
const xia406=at(cn,{L:120,B:10.6,deep:8,nose:[.13,2],tail:[.36,2,.1],reactor:[.25,.33],engines:.17,sonar:.94,casing:[[.1,.1,3.6],[.17,1,5.2],[.26,2.4,6.9],[.3,2.8,7.3],[.6,2.8,7.3],[.68,2,6.3],[.84,1.1,5.6],[.92,.1,4.8]],slots:[[.2,.86,1.6,.8,.2,.5],[.28,.64,1.6,.8,.2,1.2]],silos:lids(.35,.57,6,1.35,1.1),
  sail:{p:.755,l:11,w:1.3,h:6.2,y:5.7,line:long,fore:.4,back:.6,taper:.86,shutters:[.05,3,1.1]},sailPlanes:[{back:4.4,up:3.5,span:5.2,root:2.7,tip:2,sweep:.4,hinge:0}],masts:masts(3.6,5.2,1.25),fins:cross(.06,5.3,{up:1.28,side:1.3}),screws:one(2.5,7,24,{wide:.4}),tubes:[[.966,62,.9,.34],[.966,92,.9,.34],[.966,124,.9,.34]],hatches:[[.87],[.7],[.23]],track:[[.77,.9]],men:men(.7)})
const shang407=at(cn,{L:107,B:11,deep:7.5,tiles:1,nose:[.14,2.1],tail:[.37,2,.1],reactor:[.42,.5],engines:.27,sonar:.93,casing:[[.2,.1,4.6],[.28,.8,5.5],[.36,1.3,5.8],[.84,1.3,5.8],[.91,.1,5.2]],slots:[[.28,.86,2.2,.7,.16,.3]],vents:[[.3,.78,3.4,50,1,.22]],sail:{p:.69,l:14,w:1.4,h:5.2,line:long,fore:.4,back:.8,taper:.85,shutters:[.04,3,1.1]},
  sailPlanes:[{back:5.2,up:2.9,span:5.2,root:2.7,tip:1.9,sweep:.5,hinge:0}],masts:masts(4.6,5,1.4),fins:cross(.065,5.5,{up:1.26,side:1.28}),screws:one(2.5,7,36),towed:[.1,.56,40,1],arrays:[[.55,98,7,.5]],tubes:[[.952,64,1,.36],[.952,92,1,.36],[.952,120,1,.36]],hatches:[[.85],[.5],[.32]],track:[[.28,.54],[.71,.89]],men:men(.5),scoops:[[.28,114,1,.36]]})
const shang093b=at(shang407,{L:110,nose:[.12,2.15],sail:{...shang407.sail,l:12.4,foot:.35,line:undefined,shutters:undefined,front:.03},sailPlanes:[{back:4.8,up:2.8,span:5.2,root:2.6,tip:1.9,sweep:.5,hinge:0}],screws:undefined,jet:{p:.003,r:2.5,back:1.8,l:4,n:12},silos:[{a:.44,b:.545,n:6,z:.5,r:.42,ring:false},{a:.44,b:.545,n:6,z:1.5,r:.42,ring:false}],hatches:[[.85],[.59],[.32]],men:men(.57)})
const jin411=at(xia406,{L:137,B:12.5,deep:7.5,tiles:1,nose:[.12,2.1],tail:[.33,2,.1],reactor:[.26,.33],engines:.18,sonar:.94,casing:[[.08,.1,4.2],[.15,1.2,6],[.225,2.6,7.4],[.25,3,8.5],[.62,3,8.5],[.69,2.2,7.2],[.86,1.2,6.5],[.93,.1,5.6]],slots:[[.17,.88,1.9,1,.22,.5],[.24,.64,1.9,1,.22,1.3]],silos:lids(.3,.585,6,1.55,1.35),
  sail:{p:.765,l:12,w:1.35,h:5.8,y:6.6,line:long,fore:.4,back:.7,taper:.86,shutters:[.05,3,1.1]},sailPlanes:[{back:4.8,up:3.2,span:5.6,root:2.9,tip:2.1,sweep:.5,hinge:0}],masts:masts(4,5,1.3),fins:cross(.055,6.25,{up:1.24,side:1.26}),screws:one(2.8,7,36),men:men(.71),hatches:[[.88],[.71],[.2]]})
export const chinese={han401,xia406,shang407,shang093b,jin411}

// ---- India. Measures from press reports; no plan and few photographs are public.
const arihant=at({banner:'india'},{L:112,B:11,deep:9,tiles:1,nose:[.13,2.1],tail:[.36,2,.1],reactor:[.3,.38],engines:.2,sonar:.94,casing:[[.1,.1,4],[.17,1,5.4],[.27,1.8,6.6],[.33,2,7.2],[.61,2,7.2],[.7,1.6,6.2],[.86,1.1,5.7],[.93,.1,5]],slots:[[.2,.88,2,.8,.2,.45]],silos:[{a:.38,b:.57,n:4,r:1.25,open:1}],
  sail:{p:.755,l:12,w:1.4,h:5.4,line:long,fore:.4,back:.7,taper:.86,shutters:[.05,3,1.1]},planes:[{p:.9,y:1.6,span:7.2,root:2.6,tip:1.9,sweep:.5,hinge:0}],masts:masts(4,5,1.3),fins:cross(.065,5.5,{up:1.26,side:1.28}),screws:one(2.5,7,34),tubes:[[.956,64,1,.36],[.956,92,1,.36],[.956,120,1,.36]],hatches:[[.86],[.68],[.24]],track:[[.77,.9]],men:men(.68),scoops:[[.25,114,1,.36]]})
const aridhaman=at(arihant,{L:130,nose:[.11,2.1],tail:[.31,2,.1],reactor:[.27,.34],engines:.17,casing:[[.08,.1,4],[.15,1,5.4],[.24,1.8,6.6],[.29,2,7.2],[.66,2,7.2],[.73,1.6,6.2],[.87,1.1,5.7],[.94,.1,5]],silos:[{a:.33,b:.625,n:8,r:1.25,open:2}],sail:{...arihant.sail,p:.785},planes:[{p:.915,y:1.6,span:7.2,root:2.6,tip:1.9,sweep:.5,hinge:0}],fins:{...arihant.fins,p:.055},hatches:[[.88],[.71],[.2]],men:men(.72)})
export const indian={arihant,aridhaman}

const boats=Object.fromEntries(Object.entries({...american,...british,...french,...chinese,...indian,...soviet}).map(([name,c])=>[name,boat(c)]))
enrol(boats)
/** All classes of nuclear submarines that src/nuclearBoat.js draws. */
export const nuclear=Object.keys(boats)
