// Battleships and armoured cruisers of the First World War, aircraft carriers and seaplane tenders of Japan, on the board of japaneseKit.js.
// Lengths, beams, guns and flight decks are published ones; houses, masts and heights follow photographs and are estimates.
import {carrier,storeys,withTower} from '../steelTowers.js'
import {ship,before,linoleum} from './japaneseKit.js'

/** What the big ships of 1907 to 1912 share: turrets in the middle line, bridge between foremast and turret, funnels, boats on a deck between the masts */
function big(k,{fore,aft,type='g30',wings=[],masts,legs=0,funnels,high=23,size=[5,4.2],boats,bridge}){
  const d=k.top(k.L/2),y=d+2.6;k.turret(fore,.5,0,type);k.turret(aft,.5,180,type);for(const [x,z,dir,t=type] of wings)k.gun(x,z,d+.5,dir,t)
  const [m1,m2]=masts;k.house(d,2.5,bridge-3,m1+7,4.6,{nose:.9});k.house(y,2.4,bridge-1,m1+2,3.9,{nose:.9});k.drum(bridge+1.4,0,y+2.4,2.2,1.9);k.stage(y+2.4,bridge-1.6,m1+3,5,{nose:.8})
  k.house(y+2.4,2.3,bridge+4,m1+1,3,{nose:.9,how:'glass'});k.stage(y+4.7,bridge+3,m1+1.8,6.4,{nose:.35,flat:.7})
  const rig={yards:[[29,6],[36,3.4]],stages:[[22,1.9],[legs?27:24.6,1.3]]}
  k.tripod(m1,d,legs?27:20,47,{back:4.6,spread:legs?3:0,r:.42,...rig});k.tripod(m2,d,legs?25:20,45,{back:legs?-4.6:4,spread:legs?3:0,r:.42,...rig})
  k.house(d,2.5,funnels[0]-5,funnels.at(-1)+6,4.2,{nose:.5,tail:1});for(const x of funnels)k.funnel(x,size[0],size[1],high,{rake:.2,base:y-.1})
  k.house(d,2.5,m2-6,m2+5,3.8,{nose:.7});k.stage(y,m2-6.8,m2+5.8,5,{nose:.6});for(const z of [3.6,-3.6])k.lamp(m2-4,Math.abs(z),y+2,y);k.lamp(m1+6,3.6,y+2.2,y)
  for(const [x,z,l] of boats)k.pair(x,z,y+.7,l);k.spar([m2-1,.6,y+1],[m2-20,.4,y+11],.24,.14);k.spar([m2-.2,.1,24],[m2-20,.4,y+11],.05)
  for(const x of funnels)for(const z of [3.4,-3.4])for(const s of [-1,1]){k.drum(x+s*(size[0]/2+1.6),z,y-.1,1.9,.5);k.drum(x+s*(size[0]/2+1.6)-.4,z,y+1.6,1,.74,'dark')}
  k.clutter(d,k.B*.36,m1+10,m1+14,m2-9,m2-13,aft-9,fore+10)
}
const old={paint:before,ram:1,nets:1,form:{fore:.33,aft:.7,stern:.42,fine:1.8}},rise=[[0,1.2],[.08,.5],[.2,0],[1,0]]
const satsuma=ship(146.9,25.4,{...old,deck:[[0,7.8]],sheer:rise,battery:[[.36,.64,5,4.2,'j12s'],[.42,.58,2,8,'j8t']]},k=>big(k,{fore:29,aft:117,wings:[[50,9.4,60,'j25'],[73,9.6,90,'j25'],[96,9.4,120,'j25']],masts:[46,103],funnels:[64,83],boats:[[73,2.4,9],[92,2.2,10.4]],bridge:38}))
const aki=ship(150,25.4,{...old,deck:[[0,7.8]],sheer:rise,battery:[[.36,.64,4,4.2,'c6'],[.42,.58,2,8,'j8t']]},k=>big(k,{fore:29.5,aft:120,wings:[[51,9.4,60,'j25'],[75,9.6,90,'j25'],[98,9.4,120,'j25']],masts:[46.5,106],funnels:[60,71,89],size:[4.6,3.8],boats:[[80,2.4,9.6],[97,2.2,9]],bridge:38.5}))
const settsu=(clipper,ram)=>ship(160.6,25.7,{...old,ram,clipper,deck:[[0,8],[.79,5.6]],sheer:rise,battery:[[.34,.66,5,4.4,'c6'],[.3,.7,4,8.2,'j12s']]},k=>big(k,{fore:32,aft:135,wings:[[59,8.4,15],[103,8.4,165]],masts:[51,113],legs:1,funnels:[66,83,94],size:[4.8,4],high:24,boats:[[75,2.6,10],[104,2.4,9]],bridge:42.5}))
const kawachi11=settsu(0,1),settsu12=settsu(4,0)
const ibuki09=(legs)=>ship(147.8,23,{...old,ram:0,clipper:2.4,deck:[[0,8.2],[.76,6]],sheer:rise,battery:[[.34,.68,7,4.4,'j12s'],[.42,.58,2,8.4,'j8t']]},k=>big(k,{fore:28,aft:120,wings:[[52,8.2,50,'n2'],[92,8.2,130,'n2']],masts:[44,102],legs,funnels:[59,71,83],size:[4.2,3.4],high:23,boats:[[77,2.2,9.6],[94,2.2,9]],bridge:36}))
const tsukuba=ship(137.2,22.9,{...old,ram:0,clipper:2.4,deck:[[0,8.2],[.77,6]],sheer:rise,battery:[[.32,.68,4,4.3,'c6'],[.36,.64,2,8.4,'c6'],[.4,.6,3,8.4,'j8t']]},k=>big(k,{fore:26,aft:112,masts:[42,95],funnels:[58,73],boats:[[65.5,2.2,9.6],[83,2.2,9.6]],bridge:34}))

// Carriers. The flight deck, the hangar, the trunked funnels and the platforms beside them come from src/steelShip.js and src/steelTowers.js.
const sides=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,f<.5?70:110,type],[f,-z,h,f<.5?-70:-110,type]]),late={...linoleum,grey:[.16,.2,.17],hull:[.15,.19,.165],flight:[.17,.2,.13]}
export const flattop=({L,B,deck:h,wide,high,from,to,planes,guns,trunks,lifts,island,form,paint=linoleum},draw=()=>{})=>{
  const c=ship(L,B,{paint,deck:[[0,h]],sheer:[[0,2],[.04,1.4],[.12,.4],[.2,0],[1,0]],clipper:5,form,crest:island?'flower':undefined,flight:{wing:planes,from,to,high,wide,hangar:[from+.12,to-.05],trunks,lifts}},k=>{
    // The bridge under the fore edge of the flight deck and the mooring deck aft
    const x=from*L+9;if(!island){k.house(high-3.6,2.4,x,x+9,wide*.33,{nose:.35,flat:.7,how:'glass'});k.stage(high-3.7,x-1.4,x+9,wide*.45,{nose:.3,flat:.8})}
    for(let q=x+4;q<to*L-8;q+=7.5)k.spar([q,Math.min(k.half(q,6),wide/2)*.96,k.top(q)-1.6],[q,wide/2-.3,high-1],.16)
    for(const q of [.3,.52,.7,.86])k.pair(L*q,wide/2-2.2,k.top(L*q)+1.2,8)
    for(const [f,z] of [[.37,-1],[.42,1],[.62,-1],[.67,1]]){const at=L*f,o=wide/2+.9;for(const s of [z])k.spar([at,Math.abs(o),high-1.6],[at+(f<.5?9:-9),wide/2+7,high+4],.12,.07)}
    draw(k)
  })
  c.funnels=trunks.map(([f])=>[f,5,4,0]);c.guns.push(...guns);c.masts=[]
  const base=carrier({...c,...island&&{island:wide*.45}});base.bridge=undefined
  if(!island)return base
  c.masts=[];return withTower({...base,bridge:[island,high,1]},storeys(L,{at:island,foot:high,top:high+10,n:4,l:8.4,w:5,left:.84,over:.7,arm:1.6}))
}
const unryu=flattop({L:227.4,B:22,deck:10,wide:27,high:17,from:.02,to:.975,planes:['zero44','judy','kate'],guns:sides([.2,.3,.76],12,13.6,'j5a'),trunks:[[.43,6,13],[.475,6,13]],lifts:[.26,.76],island:.36,paint:late,form:{fore:.4,aft:.68,stern:.4}})
const ryuho=flattop({L:215.6,B:19.6,deck:9,wide:23,high:15,from:.055,to:.975,planes:['zero44','kate'],guns:sides([.3,.7],11.4,11.8,'j5a'),trunks:[[.46,5.4,11.8]],lifts:[.3,.72],form:{fore:.38,aft:.68,stern:.45}})
const liner={fore:.27,aft:.74,stern:.5},taiyo=flattop({L:180.2,B:22.7,deck:9.6,wide:23.5,high:17,from:.025,to:.98,planes:['zero','val'],guns:sides([.22,.8],11.8,13.4,'j5a'),trunks:[[.47,5.2,12]],lifts:[.26,.76],form:liner})
const kaiyo=flattop({L:166.6,B:21.9,deck:9.2,wide:23.5,high:16.4,from:.02,to:.98,planes:['zero','kate'],guns:sides([.24,.78],11.8,13,'j5a'),trunks:[[.45,4.8,12]],lifts:[.25,.77],paint:late,form:liner})
const shinyo=flattop({L:198.3,B:25.6,deck:9.8,wide:24.5,high:17,from:.045,to:.955,planes:['zero44','kate'],guns:sides([.22,.8],12.4,13.4,'j5a'),trunks:[[.43,5.6,12.6]],lifts:[.26,.76],paint:late,form:{...liner,bulge:.6}})

// Seaplane tenders
export function bridgeOf(k,x,{l=12,w=5.4,n=4,foot,arm=2.6}){
  for(let i=0;i<n;i++){const y=foot+i*2.35,a=x+i*.6,b=x+l-i*1.2,q=w-i*.35;k.house(y,2.35,a,b,q,{nose:.9,flat:.3,tail:.6,...i===n-1&&{how:'glass'}});if(i<n-1)k.stage(y+2.35,a-.7,b+.9,q+.9,{nose:.9,flat:.3,tail:.8})}
  const y=foot+n*2.35;k.stage(y,x+n*.6-.9,x+l-n*1.2+1.6,w-n*.35+.6,{nose:.9,flat:.3,tail:.7});k.director(x+n*.6+2.8,0,y,arm,2.4,1.3)
}
/** The high platform on four thick posts between the catapults, with a crane, and the rails for the seaplanes */
function gantry(k,x0,x1,d,rows,to){
  const y=d+7.6;k.slab(y,x0,x1,7.4,{nose:.1,flat:1});for(const x of [x0+3,x1-3]){k.drum(x,6,d,y-d,1.15);k.drum(x,-6,d,y-d,1.15)}
  for(const x of [x0+4,x1-4])k.tub(x,4.6,y+.1,'a25t',90,1.6);k.spar([x1-1,.2,y],[x1-1,.2,y+7],.4,.3);k.spar([x1-1,.3,y+2],[x1+15,.2,y+8],.24,.12);k.spar([x1-1,.2,y+7],[x1+15,.2,y+8],.05)
  for(const z of [2.4,-2.4,4.6,-4.6])k.spar([x0-10,z,d+.1],[to,z,d+.1],.07)
  for(const [x,z,t] of rows)k.plane(x,z,d+2.4,t)
}
const tender=(L,{twin,fore,funnel,high})=>ship(L,twin==='j14t'?19.7:18.8,{deck:[[0,8.4],[.36,6.2]],sheer:[[0,2.4],[.05,1.6],[.13,.6],[.22,0],[1,0]],clipper:5.4,breakwater:[.07,.088],form:{fore:.4,aft:.7,stern:.5}},k=>{
  for(const [x,up,dir=0] of fore)k.turret(x,up,dir,twin);const d=6.2,last=fore.at(-1)[0]
  k.house(8.4,2.4,last+6,last+24,5.4,{nose:.7});bridgeOf(k,last+8,{foot:10.8,l:13,w:5.2,n:4})
  k.tripod(last+23,8.4,22,34,{back:3.6,spread:2.2,yards:[[26,4.4],[30,2.2]],stages:[[22,1.2]]})
  k.house(d,2.5,L*.37,funnel+8,5.4,{nose:.3});k.funnel(funnel,high>15?6.4:2.6,high>15?3.8:2,high,{rake:high>15?1.4:0,base:d+2.5});for(const x of [funnel-8,funnel+6])k.tub(x,6.6,d+3,'a25t',90,1.6,d)
  const a=L*.56;gantry(k,a,a+22,d,[[a+11,0,90],[a+34,3.8,40],[a+34,-3.8,-40],[a+49,3.6,40],[a+49,-3.6,-40],[a+62,0,180]],L*.96)
  for(const x of [a-7,a+38]){k.catapult(x,7.7,d+1.2,{long:18});k.plane(x,7.7,d+3.5);k.plane(x,-7.7,d+3.5,180)}
  k.davits(funnel+2,8.4,d+1,8.6);k.davits(L*.39,8.4,d+1,8);k.pair(funnel+13,4,d+.8,10);k.lamp(funnel-6,3,d+6,d+2.4);k.clutter(d,7.6,L*.42,L*.5,L*.74,L*.88)
})
const chitose38=tender(192.5,{twin:'j5a',fore:[[24,.4],[37,2.6]],funnel:86,high:20}),mizuho=tender(192.5,{twin:'j5a',fore:[[22,.4],[34,2.6]],funnel:84,high:13.4}),nisshin42=tender(192.5,{twin:'j14t',fore:[[23,.4],[34.5,2.9],[46.5,.4]],funnel:96,high:19.6})
const akitsushima=ship(118,15.8,{paint:late,deck:[[0,7.6],[.5,5]],sheer:[[0,2],[.06,1.2],[.16,.3],[.24,0],[1,0]],clipper:4.6,form:{fore:.38,aft:.76,stern:.62}},k=>{
  k.flak(18,0,k.top(18)+.4,0);k.house(7.6,2.4,25,56,5.6,{nose:.6});bridgeOf(k,29,{foot:10,l:12,w:4.8,n:3,arm:2});k.tripod(44,10,20,31,{back:3.4,spread:2,yards:[[23.5,3.8],[27.5,2]],stages:[[19.8,1.1]]})
  k.funnel(51,4,3,18.6,{rake:.6,base:10});k.flak(60,0,5.4,180);for(const x of [48,56])k.tub(x,5.2,10.2,'a25d',90,1.4)
  k.plane(87,0,6.4,0,'emily');for(const z of [1.6,-1.6])k.block(5,1.6,78,96,.3);for(const z of [2.2,-2.2])k.spar([66,z,5.1],[113,z,5.1],.08)
  // The crane of 35 tons at the very stern
  k.drum(110.5,0,5,4.6,1.7);k.block(9.6,3,108.6,113,1.7);for(const z of [1,-1])k.spar([109,z,11],[90,z*.5,22],.26,.18);for(let i=0;i<9;i++){const t=i/9,u=(i+1)/9,p=(q,s)=>[109-19*q,s*(1-.5*q),11+11*q];k.spar(p(t,i%2?1:-1),p(u,i%2?-1:1),.08)}
  k.spar([112,0,12.6],[90,0,22],.06);k.spar([90,0,22],[90,0,15],.05);k.davits(55,6.2,10,7.6);k.davits(41,6.8,8.4,7.6);k.clutter(5,6.4,66,70,74,100)
})
// A British tramp steamer of 1901 with canvas hangars before and behind the bridge
const wakamiya=ship(111.3,14.7,{paint:{...before,hull:[.03,.032,.034]},deck:[[0,8],[.12,5.6],[.42,8],[.6,5.6],[.89,7.6]],sheer:[[0,1.2],[.1,.4],[.3,0],[.7,0],[1,.8]],clipper:0,form:{fore:.22,aft:.8,stern:.5,flare:3},crest:undefined},k=>{
  k.house(8,2.4,48,66,5.4,{nose:.2});k.house(10.4,2.4,48.5,55,4.2,{nose:.3,how:'glass'});k.stage(12.8,47.8,55.6,7,{nose:.1,flat:1});k.funnel(60,3.4,3.2,20,{rake:.4,base:10.4})
  for(const [x,h] of [[29,31],[83,31]]){k.tripod(x,5.6,20,h,{back:3,spread:0,r:.3,yards:[[25,3]],stages:[]});for(const s of [-1,1]){k.spar([x+s*.6,1.2,7.4],[x+s*13,2.4,16],.16,.1);k.spar([x,.1,20],[x+s*13,2.4,16],.04)}k.drum(x+2,2.4,5.6,1,.6);k.drum(x-2,2.4,5.6,1,.6)}
  for(const [a,b] of [[17.5,27],[70,80]]){k.block(5.6,4.6,a,b,5.6);for(let x=a;x<=b;x+=(b-a)/5){k.spar([x,5.65,5.6],[x,5.65,10.2],.07);k.spar([x,5.65,10.2],[x,.02,11.3],.07)}k.spar([a,.02,11.3],[b,.02,11.3],.06)}
  k.plane(38,0,8,90,'farman');k.plane(91.5,0,8,90,'farman');k.gun(9,0,k.top(9),0,'j8t');k.gun(104,0,k.top(104),180,'j8t');k.davits(52,7.3,10.6,7.6);k.davits(62,7.3,10.6,7.6);for(const [x,y] of [[49,10.4],[65,10.4],[33,5.6],[88,5.6]])for(const z of [4,-4]){k.drum(x,z,y,1.7,.4);k.drum(x-.3,z,y+1.6,.8,.6,'dark')}
})
export const capital={satsuma,aki,kawachi11,settsu12,ibuki09:ibuki09(0),kurama11:ibuki09(1),tsukuba,unryu,ryuho,taiyo,kaiyo,shinyo,chitose38,mizuho,nisshin42,akitsushima,wakamiya}
export const capitalGuns={j25:[6.8,6.2,2.6,2,6.6,.23,110],j12s:[1.6,2.2,2,1,3.4,.13,80]}
