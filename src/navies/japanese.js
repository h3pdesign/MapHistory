// Classes of warships that fought in none of the 3D battles: Japan. Drawn on the board of japaneseKit.js: metres from the bow and above the water.
// Lengths, beams, guns and their order are published ones, see data/navies/japanese-classes.txt; houses, masts and heights follow photographs and are estimates.
// Only the stand and the build of the register load this file.
import {enrol} from '../steelShip.js'
import {ship,wave,before} from './japaneseKit.js'
import {capital,capitalGuns} from './japaneseCapital.js'
import {boats} from './japaneseBoats.js'
import {auxiliaries} from './japaneseAuxiliaries.js'
import {boatsBelow} from './japaneseSubmarines.js'

const heavy={deck:[[0,7.9]],sheer:wave,clipper:6.2,breakwater:[.066,.085]}

// Heavy cruisers. A bridge of the Myōkō and Takao classes: storeys that step back, the compass bridge with its windows, directors on top
function bridge(k,x,{l,w,n,foot,high=2.35,arm=3}){
  for(let i=0;i<n;i++){
    const y=foot+i*high,a=x+i*.75,b=x+l-i*i*.22,q=w-i*.38
    k.house(y,high,a,b,q,{nose:.95,flat:.25,tail:.8,...i===n-1&&{how:'glass'}})
    if(i<n-1)k.stage(y+high,a-(i===n-2?.9:.35),b+(i%2?2.4:.8),q+(i%2?1.5:.75),{nose:.95,flat:.25,tail:1})
    k.drum(b-1.2,q+.5,y+high,1.5,.32);if(i&&i<n-1)k.tub(a+4.2,q+.7,y+high,'a13',70,.9)
  }
  const y=foot+n*high
  k.stage(y,x+n*.75-1.1,x+l-n*1.1+2.6,w-n*.38+.9,{nose:.95,flat:.25,tail:1})
  k.house(y,2,x+n*.75+3.6,x+l-n*1.1+1.4,w*.42,{nose:1});k.stage(y+2,x+n*.75+2.9,x+l-n*1.1+2.2,w*.52,{nose:1})
  k.director(x+n*.75+5.4,0,y+2.05,arm,2.7,1.6);k.drum(x+n*.75+1.6,0,y,1.75,.8);k.drum(x+n*.75+1.6,0,y+1.75,.5,1.05)
  k.director(x+n*.75+2.6,w*.6,y,1.1,1.5,.6);k.drum(x+n*.75+4,w*.55,y,1.35,.28)
  k.lamp(x+l-1.4,w-n*.3,foot+(n-1)*high+.2)
  return y
}
/** Everything of the Myōkō and Takao classes between the bridge and the after turrets */
function midship(k,{flak='j5a',funnels,main,hangar=[main+4,main+17],cat=main+19.5,shelter,tubes,light=10}){
  const d=k.top(100),[a,b]=shelter,y=d+2.7
  k.house(d,2.55,a,b,6.7,{nose:.5,tail:2});k.slab(y,a-1,b+1,k.B/2-.35,{nose:.4,flat:.6,tail:2.4})
  for(let x=a+3;x<b-1;x+=5.5)k.posts(d,y-.15,Math.min(k.half(x,d),k.B/2)-.75,x)
  for(const x of tubes)k.tubes(x,k.B/2-3.1,4,8)
  for(const f of funnels)k.funnel(...f)
  k.tripod(main,y,23.5,37,{back:-5.4,spread:3,yards:[[27,4.6],[32,2.4]],stages:[[23.4,1.5]]})
  k.boom(main+1,y+1.6,main+19,y+9.5)
  k.house(y,3.6,hangar[0],hangar[1],4.4,{nose:.2,flat:.9});k.stage(y+3.6,hangar[0]+.5,hangar[1]-1,4,{nose:.3,flat:.8})
  k.director(hangar[0]+3.4,0,y+3.7,2.6,2.2,1.4)
  k.catapult(cat+1,7.1,y+1.1,{foot:d});k.plane(cat+1,7.1,y+3.4);k.plane(cat+1,-7.1,y+3.4,180);k.plane(cat-7,0,y+3.4,90)
  const [f1,f2]=funnels
  const spots=[f1[0]-1,f2[0]+3.5];for(const x of spots)k.flak(x,7.2,y+.4,x<main-14?80:100,flak)
  k.house(y,2.6,f1[0]+6,f2[0]-2.2,3,{nose:.4});k.stage(y+2.6,f1[0]+5.4,f2[0]-1.6,4.5,{nose:.5})
  const mid=(f1[0]+f2[0])/2+2;k.lamp(mid,3.6,y+5.4,y+2.6);k.lamp(mid+4.4,3.6,y+5.4,y+2.6)
  for(let i=0;i<light/2;i++){const x=mix(f1[0]+2,main-2,i/(light/2-1));k.tub(x,i%2?4.4:5.1,y+3.2,'a25t',i<light/4?70:110,1.6,y)}
  k.davits(f2[0]+9.5,k.B/2-.4,y+.9,8.4);k.pair(f2[0]+8,4.9,y+.7,10.4)
  k.clutter(y,8,a+3,a+6,a+9,f2[0]+15,f2[0]+18);k.clutter(y,2.3,main-3,main-5,main-7)
}
const mix=(a,b,t)=>a+(b-a)*t
function eight(k,places,type='j8'){for(const [x,up,dir] of places)k.turret(x,up,dir,type)}
// The two 25 mm mountings on the quarterdeck and the lone ones along the side
const sprinkle=(k,...xs)=>{for(const x of xs)k.gun(x,k.half(x,7)-1.4,k.top(x),x<k.L/2?70:110,'a25s')}

const nachi=ship(203.8,20.7,heavy,k=>{
  eight(k,[[28.5,.6,0],[40.5,3.3,0],[52,.6,180],[153.5,3.1,180],[165.5,.6,180]])
  k.house(k.top(48),2.7,56,74,6.2,{nose:.7});bridge(k,58.5,{l:15.5,w:5.4,n:5,foot:10.6})
  k.tripod(77.5,10.6,24,39,{back:4,spread:2.2,yards:[[28.5,5],[33,2.6]],stages:[[24.2,1.3]]})
  midship(k,{funnels:[[88,7.6,4.6,25,{rake:2.6,base:10.6,uptakes:[[80.8,13.6,1.75,20]]}],[106,5.6,4,23.5,{rake:2,base:10.6}]],main:120,shelter:[64,146],tubes:[96,127]})
  sprinkle(k,14,18,176,181,186)
})
const atago=ship(203.8,20.7,heavy,k=>{
  eight(k,[[28,.6,0],[40,3.3,0],[51.5,.6,180],[154.5,3.1,180],[166.5,.6,180]])
  k.house(k.top(48),2.7,55,77,7.4,{nose:.7});bridge(k,57,{l:21,w:7.6,n:5,foot:10.6,high:2.45,arm:3.2})
  k.house(22.6,2.2,66,76,4.4,{nose:.5,how:'glass'})
  k.tripod(79,12,25,37.5,{back:3.4,spread:2,yards:[[29,5],[33,2.4]],stages:[[25.2,1.2]]})
  midship(k,{funnels:[[90.5,8,4.8,26,{rake:3,base:10.6,uptakes:[[82.6,13.4,1.9,20.6]]}],[108,4.8,3.8,23.4,{rake:1.6,base:10.6}]],main:126,hangar:[128,137],cat:141,shelter:[62,150],tubes:[99,131],light:12})
  sprinkle(k,14,18,176,181,186)
})
const maya=ship(203.8,20.7,heavy,k=>{
  eight(k,[[28,.6,0],[40,3.3,0],[154.5,3.1,180],[166.5,.6,180]])
  k.house(k.top(48),2.7,47,77,7.4,{nose:.7});bridge(k,57,{l:21,w:7.6,n:5,foot:10.6,high:2.45,arm:3.2})
  k.flak(51.5,4.8,11,50);for(const [x,z] of [[45.8,3],[48.5,0]])k.tub(x,z,10.7,'a25t',z?50:0,1.6)
  k.house(22.6,2.2,66,76,4.4,{nose:.5,how:'glass'})
  k.tripod(79,12,25,37.5,{back:3.4,spread:2,yards:[[29,5],[33,2.4]],stages:[[25.2,1.2]]})
  midship(k,{funnels:[[90.5,8,4.8,26,{rake:3,base:10.6,uptakes:[[82.6,13.4,1.9,20.6]]}],[108,4.8,3.8,23.4,{rake:1.6,base:10.6}]],main:126,hangar:[128,137],cat:141,shelter:[62,150],tubes:[99,131],light:16})
  k.flak(101,7.2,11,90)
  sprinkle(k,10,14,18,22,172,176,181,186,191)
})
// The Mogami class: one great funnel, the bridge low and compact. deck: the Mogami of 1943, an aircraft deck in place of the after turrets
const mogamis=planes=>ship(200.6,20.2,{...heavy,deck:[[0,7.7]]},k=>{
  eight(k,[[28,.6,0],[39.5,.7,0],[51,3.5,0],...planes?[]:[[147,3.2,180],[159.5,.7,180]]])
  k.house(k.top(56),2.7,57,75,5.8,{nose:.8});bridge(k,60,{l:13,w:5,n:4,foot:10.4,arm:3})
  k.tripod(76.5,10.4,23,36,{back:4,spread:2.2,yards:[[27,5],[31,2.4]],stages:[[23.2,1.3]]})
  const d=7.7,y=10.4
  k.house(d,2.5,66,140,6.2,{nose:.4,tail:2});k.slab(y,62,141,9.5,{nose:.5,flat:.6,tail:2.4});for(let x=68;x<140;x+=5.5)k.posts(d,y-.15,9,x)
  k.funnel(92.5,9.4,4.8,24.5,{rake:3.4,base:y,uptakes:[[83.6,13.4,2,19.5]]})
  k.tubes(105,6.9,3,8);k.tubes(127,6.9,3,8)
  k.flak(87,7.1,y+.4,80);k.flak(105.5,7.1,y+.4,100)
  k.house(y,2.5,100,112,3.1,{nose:.4});k.stage(y+2.5,99.4,112.6,4.4,{nose:.5});k.lamp(102,3.4,y+5.2,y+2.5);k.lamp(110,3.4,y+5.2,y+2.5)
  for(const x of [79,96,116])k.tub(x,5.2,y+2.6,planes?'a25t':'a25d',90,1.4,y)
  k.tripod(120,y,23,34,{back:-5,spread:2.8,yards:[[26.5,4],[30,2.2]],stages:[[23,1.3]]});k.boom(121,y+1.4,138,y+8.5)
  k.catapult(129,7,y+1,{foot:d});k.plane(129,7,y+3.3);k.plane(129,-7,y+3.3,180)
  k.davits(114.5,9.5,y+.8,8.2);k.pair(116,4.4,y+.7,9.6)
  if(planes){
    k.slab(y,138,189,8.6,{nose:.1,flat:1,tail:3});for(let x=144;x<188;x+=6)k.posts(k.top(x),y-.15,Math.min(7.6,k.half(x,6)-.6),x)
    k.house(d-2,4,140,178,4.6,{nose:.2});for(const z of [2.6,-2.6,3.8,-3.8])k.spar([142,z,y+.08],[186,z,y+.08],.06)
    for(const [x,z,t] of [[147,4,90],[147,-4,90],[157,4.2,90],[157,-4.2,90],[168,0,0],[179,0,0],[137,0,90]])k.plane(x,z,y+2.5,t)
    for(const x of [142,186])k.tub(x,7.6,y+.2,'a25t',100,1.5)
  }else{k.house(y,2.8,134,141,3.4,{nose:.3});k.director(137,0,y+2.8,2.8,2.3,1.4);k.plane(123,0,y+2.6,90)}
  k.clutter(y,8.4,70,73,76,92,95,98);sprinkle(k,...planes?[14,18,192]:[170,175])
})
const mikuma=mogamis(),mogami43=mogamis(1)
// All four turrets of the Tone class stand before the bridge, the after half belongs to the seaplanes.
const tone42=ship(201.6,19.4,{...heavy,deck:[[0,7.9],[.67,5.8]],sheer:wave.map(([f,y])=>[f,f>.62?y*.35:y])},k=>{
  eight(k,[[28.5,.6,0],[40.5,3.3,0],[52.5,.6,180],[64.5,.6,180]]);const d=7.9,y=10.6
  k.house(d,2.7,70,134,6.2,{nose:.6,tail:2});k.slab(y,69,135,9.1,{nose:.5,flat:.6,tail:2.4});for(let x=76;x<134;x+=5.5)k.posts(d,y-.15,8.6,x)
  bridge(k,72.5,{l:13,w:5,n:4,foot:y,arm:3});k.tripod(89,y,23.5,36,{back:-3.6,spread:2.2,yards:[[27.5,5],[31.5,2.4]],stages:[[23.6,1.3]]})
  k.funnel(103,9,4.6,24.5,{rake:3.2,base:y,uptakes:[[94.6,13.4,1.9,19.5]]});for(const x of [96,112])k.flak(x,6.9,y+.4,x<100?80:100)
  k.house(y,2.6,110,122,3,{nose:.4});k.stage(y+2.6,109.4,122.6,4.2,{nose:.5});k.lamp(111.5,3.2,y+5.4,y+2.6);k.lamp(120,3.2,y+5.4,y+2.6);k.director(116,0,y+2.7,2.6,2.2,1.4)
  for(const x of [89,104.5,121])k.tub(x,5.4,y+2.4,'a25d',90,1.4,y);for(const x of [118,130])k.tubes(x,6.7,3,8)
  k.tripod(129,y,23,35,{back:-5,spread:2.8,yards:[[27,4],[31,2.2]],stages:[[23,1.3]]});k.boom(130,y+1.4,150,y+9)
  k.catapult(141,7,8.6,{foot:5.8});k.plane(141,7,10.9);k.plane(141,-7,10.9,180)
  for(const [x,z,t] of [[152,0,90],[163,3.6,60],[175,0,180]]){k.plane(x,z,k.top(x)+2.5,t)}
  for(const z of [2.2,-2.2])for(const q of [-.6,.6])k.spar([139,z+q,6.05],[183,(z+q)*.6,k.top(183)+.12],.06)
  k.davits(126,9.1,y+.7,8.4);k.pair(125,4.4,y+.7,9.6);k.clutter(y,8,76,79,82,99,107);sprinkle(k,14,186,190)
})
// The Furutaka and Aoba classes after rebuilding: three twin turrets, the after funnel thin
function scout(k,{high,aoba}){
  eight(k,[[33,.6,0],[45.5,3.4,0],[147,.7,180]])
  const d=7.3,y=9.9
  k.house(k.top(52),2.6,51,70,5.4,{nose:.7});bridge(k,53.5,{l:12.5,w:4.6,n:4,foot:y,high,arm:3})
  k.tripod(68.5,y,22.5,36,{back:3.8,spread:2.1,yards:[[26.5,4.6],[30.5,2.3]],stages:[[22.6,1.2]]})
  k.house(d,2.45,60,123,4.8,{nose:.4,tail:1.6});k.slab(y,58,124,6.6,{nose:.5,flat:.6,tail:2});for(let x=63;x<123;x+=5.5)k.posts(d,y-.15,6.1,x)
  k.funnel(80,7.4,4.2,22.5,{rake:2.2,base:y,uptakes:[[73.4,12.6,1.6,18]]});k.funnel(98,4.2,3.4,21,{rake:1.5,base:y})
  for(const x of [77,100])k.flak(x,5.9,y+.35,x<90?80:100,'j12',1.9)
  k.house(y,2.3,87,95,2.7,{nose:.4});k.stage(y+2.3,86.5,95.5,3.9,{nose:.5});k.lamp(88.6,2.9,y+5,y+2.3);k.lamp(93.4,2.9,y+5,y+2.3)
  for(const x of [84,103.5])k.tub(x,4.4,y+2.4,aoba?'a25t':'a25d',90,1.4,y)
  k.tripod(110,y,21.5,33,{back:-4.6,spread:2.5,yards:[[25,3.6],[29,2]],stages:[[21.5,1.2]]});k.boom(111,y+1.2,127,y+7.8)
  k.tubes(116,k.B/2-2.7,4,6)
  k.catapult(127.5,0,10.4,{foot:7});k.plane(127.5,0,12.7);k.plane(118.5,0,y+2.3,90)
  k.house(6.6,2.6,132,141,3.6,{nose:.4});k.director(138,0,9.2,2.6,2.1,1.3)
  k.davits(106,k.B/2-.3,y+.4,8);k.pair(104,3.8,y+.5,9);k.clutter(y,5.7,64,67,70,90,93);sprinkle(k,157,162)
}
const furutaka=ship(185.2,16.9,{...heavy,deck:[[0,7.3]]},k=>scout(k,{high:2.35})),aoba=ship(185.2,17.6,{...heavy,deck:[[0,7.3]]},k=>scout(k,{high:2.2,aoba:1}))

// Light cruisers. The "5,500 ton" type: forecastle, a well with torpedo tubes behind the bridge, funnels in a row, single guns
const bow=[[0,2.1],[.04,1.45],[.1,.7],[.17,.2],[.24,0],[1,0]]
/** The low tower of the light cruisers: n storeys, windows, a director or range finder above */
function smallBridge(k,x,{l=11,w=4,n=3,foot=k.top(x),high=2.35,arm=2}={}){
  for(let i=0;i<n;i++){const y=foot+i*high,a=x+i*.6,b=x+l-i*1.3,q=w-i*.3
    k.house(y,high,a,b,q,{nose:.95,flat:.3,tail:.6,...i===n-1&&{how:'glass'}});if(i<n-1)k.stage(y+high,a-.7,b+.9,q+.9,{nose:.95,flat:.3,tail:.8})}
  const y=foot+n*high;k.stage(y,x+n*.6-.9,x+l-n*1.3+1.6,w-n*.3+.6,{nose:.95,flat:.3,tail:.7});k.director(x+n*.6+2.6,0,y,arm,2.2,1.1);k.drum(x+n*.6+.6,1.4,y,1.4,.3);k.drum(x+n*.6+.6,-1.4,y,1.4,.3)
  return y
}
function fiveFive(k,{funnels,tubes=[[60,2],[103,2]],turn=0,torpedo,plane=1,after=[[112,2.6],[129,.1],[140.5,.1]],size=[4.3,3.4],flak}){
  const d=4.9,y=d+2.5
  k.gun(18,0,k.top(18),0,'j55');k.house(k.top(28),2.3,24.5,38,2.7,{nose:.8});k.gun(27.5,0,k.top(28)+2.3,0,'j55');k.gun(43,k.B/2-1.7,k.top(43),55,'j55')
  smallBridge(k,34.5,{l:13,w:4.1,n:4,foot:7.4})
  k.tripod(49.5,7.4,20,33,{back:3.4,spread:1.9,yards:[[23.5,4],[27.5,2]],stages:[[19.8,1.1]]});k.lamp(50,0,16.2)
  k.house(d,2.35,funnels[0][0]-5,funnels.at(-1)[0]+7,3.9,{nose:.5,tail:1})
  for(const [x,high=19,l=size[0],w=size[1]] of funnels)k.funnel(x,l,w,high,{rake:.5,base:y-.2})
  for(const [x,many] of torpedo?[]:tubes)k.tubes(x,k.B/2-2,many,turn)
  const last=funnels.at(-1)[0]
  k.house(d,2.4,108,121,2.9,{nose:.5});k.stage(y,106.5,121.5,3.7,{nose:.5});k.lamp(118.5,0,y+3.4,y);k.lamp(last+8.5,0,y+4,y-.1)
  if(!torpedo)for(const [x,up,z=0] of after)k.gun(x,z,d+up,180,'j55')
  k.tripod(121.5,d,18.5,30,{back:3.6,spread:2,yards:[[23,3],[26.5,1.6]],stages:[[18.4,1]]})
  if(plane){k.catapult(131,0,d+2.2,{long:18,foot:d});k.plane(131,0,d+4.4);k.boom(122.5,y,134,y+6.5)}
  if(flak)k.gun(flak,0,d+.1,180,'j5a')
  k.tub((funnels[0][0]+last)/2,5.3,d+2,'a25d',90,1.3,d);k.tub(last+6.5,5.1,d+2,'a25d',100,1.3,d)
  if(!torpedo){k.davits(funnels[0][0]+3,k.B/2-.4,d+1.6,7.6);k.davits(last-1,k.B/2-.4,d+1.6,8.6)}
  k.clutter(d,5.6,56,66,72,90,97,106);k.clutter(d,2.4,146,149,152);sprinkle(k,149,154)
}
const flush={deck:[[0,7.3],[.335,4.9]],sheer:bow,clipper:4,form:{fore:.38,aft:.7,stern:.5}},long=162.2
const kuma=ship(long,14.2,flush,k=>fiveFive(k,{funnels:[[67],[78],[89]],tubes:[[59,2],[101,2]]}))
const natori=ship(long,14.2,{...flush,clipper:3},k=>fiveFive(k,{funnels:[[67],[78],[89]],tubes:[[59,2],[101,2]],size:[4.5,3.5],after:[[112,2.6],[142.5,.1]],flak:150.5}))
const sendai=ship(long,14.2,{...flush,clipper:3},k=>fiveFive(k,{funnels:[[64,19,3.2,2.8],[73.5],[83.5],[93,18.6]],tubes:[[57.5,2],[102.5,4]],size:[4.1,3.3]}))
// The torpedo cruisers of 1941: ten mountings of four tubes on decks built out over the side
const kitakami=ship(long,17.4,{...flush,form:{fore:.36,aft:.74,stern:.42}},k=>{
  fiveFive(k,{funnels:[[67],[78],[89]],torpedo:1,plane:0});k.slab(5,55,125,8.4,{nose:.6,flat:.5,tail:3})
  for(let i=0;i<5;i++)k.tubes(60+i*14.2,6.1,4,8)
  k.pair(99,1.9,7.6,8.6);k.house(4.9,2.4,126,140,2.9,{nose:.5});k.tub(133,0,8.3,'a25t',180,1.6,7.3)
})
const tenryu=ship(142.9,12.3,{deck:[[0,6.9],[.3,4.4]],sheer:bow,clipper:3.4,form:{fore:.38,aft:.7,stern:.5}},k=>{
  const d=4.4,y=6.8;k.gun(17,0,k.top(17),0,'j55');k.house(k.top(26),2.3,22.5,34,2.5,{nose:.8});k.gun(25.5,0,k.top(26)+2.3,0,'j55')
  smallBridge(k,31.5,{l:10,w:3.7,n:3,foot:6.9});k.tripod(42.5,4.4,18,30,{back:3,spread:1.7,yards:[[21.5,3.6],[25,1.8]],stages:[[17.8,1]]})
  k.tubes(51,0,3,90);k.house(d,2.2,57,87,3.4,{nose:.5,tail:1});k.funnel(61.5,3.2,2.8,17.4,{rake:.4,base:6.5});k.funnel(71,4.4,3,17.4,{rake:.4,base:6.5});k.funnel(81,4.4,3,17.4,{rake:.4,base:6.5})
  k.tubes(94,0,3,90);k.house(d,2.4,101,116,2.6,{nose:.5});k.stage(y,100.4,109,3.1,{nose:.5});k.lamp(103,0,y+3.4,y);k.gun(113.5,0,y,180,'j55');k.gun(125,0,d,180,'j55')
  k.tripod(107,y,17,27,{back:3,spread:1.7,yards:[[20.5,2.4]],stages:[[16.8,.9]]})
  k.tub(75.5,4.6,d+1.9,'a25d',90,1.3,d);k.gun(97.8,0,d,180,'j8t');k.davits(66,5.7,d+1.4,7);k.davits(86,5.7,d+1.4,7.6);k.clutter(d,4.9,47,55,90,98,118);k.clutter(d,2,131,134)
})
const yubari=ship(138.9,12,{deck:[[0,6.7],[.3,5.3]],sheer:bow,clipper:4.4,form:{fore:.4,aft:.68,stern:.45}},k=>{
  const d=5.3;k.gun(17.5,0,k.top(17),0,'j55');k.house(k.top(25),1.9,23,37,3,{nose:.8});k.gun(28.5,0,k.top(28)+1.9,0,'j14t')
  smallBridge(k,34,{l:11.5,w:3.9,n:4,foot:6.7,arm:2.2});k.tripod(45,5.3,20,31,{back:3.2,spread:1.7,yards:[[23.5,3.6],[27,1.8]],stages:[[19.8,1]]})
  k.house(d,2.3,45,70,3.6,{nose:.4,tail:1});k.funnel(60.5,6.6,3.6,19.4,{rake:2.4,base:7.5,uptakes:[[52.5,10.6,1.45,15.4]]})
  k.tubes(75,0,2,90);k.tubes(85,0,2,90);k.house(d,2.3,78,82,1.6,{nose:.5});k.lamp(80,0,d+5,d+2.3);k.lamp(69.5,3.5,d+4.4,d)
  k.house(d,2.5,92,109,2.8,{nose:.5});k.stage(d+2.5,91,99,3.3,{nose:.5});k.gun(105,0,d+2.5,180,'j14t');k.gun(117,0,d,180,'j55')
  k.tripod(95.5,d+2.5,17.5,27,{back:3,spread:1.6,yards:[[21,2.4]],stages:[[17.3,.9]]});k.gun(89,0,d,0,'j8t');k.tub(66,4.4,d+2,'a25d',90,1.3,d)
  k.davits(57,5.6,d+1.4,7);k.davits(80.5,5.5,d+1.4,7.6);k.clutter(d,4.6,49,72,88,92);k.clutter(d,2,124,128)
})
const agano2=ship(174.5,15.2,{deck:[[0,7.3],[.72,5.6]],sheer:[[0,2.3],[.04,1.7],[.1,.9],[.18,.3],[.26,0],[1,0]],clipper:5.4,breakwater:[.07,.088],form:{fore:.42,aft:.7,stern:.42}},k=>{
  const d=7.3,y=9.8;k.turret(29,.4,0,'j61');k.turret(41,2.9,0,'j61');k.turret(141,.6,180,'j61')
  k.house(d,2.5,46.5,64,4.6,{nose:.7});smallBridge(k,49.5,{l:13.5,w:4.4,n:4,foot:y,arm:3.2})
  k.tripod(65,y,23,35.5,{back:3.8,spread:2,yards:[[26.5,4.2],[30.5,2]],stages:[[22.8,1.1]]})
  k.house(d,2.4,63,117,4.2,{nose:.4,tail:1.4});k.slab(y,60,118,6.2,{nose:.5,flat:.6,tail:2});for(let x=66;x<117;x+=5.6)k.posts(d,y-.15,5.8,x)
  k.funnel(80,9,3.8,22.4,{rake:2.6,base:y});k.flak(93,4.6,y+.3,90,'j8d',1.7)
  k.house(y,2.4,87.5,98,2.4,{nose:.4});k.stage(y+2.4,87,98.6,3.4,{nose:.5});k.lamp(89,2.6,y+5,y+2.4);k.lamp(97,2.6,y+5,y+2.4)
  k.tubes(103.5,0,4,90);k.tubes(113.5,0,4,90);for(const x of [71,84,99])k.tub(x,4.9,y+1.9,'a25t',90,1.5,y)
  k.tripod(118.5,y,21,32,{back:-4,spread:2.2,yards:[[25,3.2],[28.5,1.8]],stages:[[20.8,1.1]]});k.boom(119.5,y,133,y+7);k.house(d,2.5,117,122,3,{nose:.4})
  k.catapult(128,0,d+2,{foot:5.6});k.plane(128,0,d+4.3);k.plane(110,0,y+3.7,90)
  k.davits(75,7.3,y,7.6);k.davits(108,7.3,y,8.4);k.clutter(y,5.4,66,87,94,101);sprinkle(k,14,150,156,161)
})
// The Ōyodo, meant to lead submarines: both turrets before the bridge, a hangar for six fast floatplanes aft
const oyodo=ship(192,16.6,{deck:[[0,7.9],[.7,5.9]],sheer:[[0,2.3],[.04,1.7],[.1,.9],[.18,.3],[.26,0],[1,0]],clipper:5.6,breakwater:[.07,.088],form:{fore:.42,aft:.7,stern:.46}},k=>{
  const d=7.9,y=10.4;k.turret(33,.5,0,'j155');k.turret(47.5,3.2,0,'j155');k.house(d,2.5,57,82,5,{nose:.7});smallBridge(k,59.5,{l:14.5,w:4.7,n:4,foot:y,arm:3.4})
  k.tripod(76,y,24,36.5,{back:3.8,spread:2,yards:[[27.5,4.4],[31.5,2.2]],stages:[[23.8,1.2]]});k.house(d,2.4,80,116,4.8,{nose:.4});k.slab(y,79,117,7,{nose:.4,flat:.6,tail:1.6});for(let x=83;x<116;x+=5.5)k.posts(d,y-.15,6.6,x)
  k.funnel(92,9.4,4.2,23.6,{rake:2.8,base:y});for(const x of [84,107])k.flak(x,5.7,y+.3,90,'j10t',2.1);for(const x of [90,96,101.5])k.tub(x,5.2,y+2.2,'a25t',90,1.5,y)
  k.house(y,2.5,100,111,2.7,{nose:.4});k.stage(y+2.5,99.6,111.4,3.7,{nose:.5});k.lamp(102,2.8,y+5.2,y+2.5);k.director(107.5,0,y+2.6,2.6,2.1,1.3)
  k.house(d,6.6,117,139,5.6,{nose:.1,flat:1});k.stage(14.5,118,139,5.2,{nose:.1,flat:1});for(const x of [123,133])k.tub(x,3.4,14.6,'a25t',90,1.5)
  k.tripod(141,5.9,22,33,{back:-3.4,spread:3.4,yards:[[26,3.4],[29.5,1.8]],stages:[[21.8,1.1]]});k.boom(142,8,160,14);k.catapult(160,0,8.2,{long:26,foot:5.9});k.plane(160,0,10.6)
  k.davits(113,8,y,8.4);k.davits(98,8,y,7.6);k.clutter(d,7,60,64,122,127);sprinkle(k,14,176,181)
})
// The training cruisers: high sides, one slim funnel, cabins for cadets
const katori=ship(133.5,16.6,{deck:[[0,7.7],[.76,5.4]],sheer:bow,clipper:4.4,form:{fore:.42,aft:.68,stern:.52}},k=>{
  const d=7.7,y=10.2;k.turret(21,.3,0,'j14t');k.house(d,2.5,29,96,5.2,{nose:.8,tail:2});k.slab(y,28.4,97,6.8,{nose:.8,flat:.5,tail:2});for(let x=36;x<95;x+=5.4)k.posts(d,y-.15,6.4,x)
  smallBridge(k,33,{l:14,w:5,n:4,foot:y,arm:2.6});k.tripod(48.5,y,24,35,{back:3.6,spread:2.1,yards:[[27.5,4.4],[31,2.2]],stages:[[23.8,1.2]]})
  k.house(y,2.4,50,72,3.4,{nose:.4});k.funnel(61,4.6,3.4,24,{rake:.5,base:y+2.4});k.tubes(53.5,6.3,2);k.lamp(69,0,y+6.4,y+2.4)
  k.catapult(77,0,y+1.4,{long:18});k.plane(77,0,y+3.7);k.tripod(89,y,21.5,32,{back:3.6,spread:2.1,yards:[[25,3.2],[28.5,1.8]],stages:[[21.3,1.1]]});k.boom(88,y,75,y+8)
  k.house(y,2.4,87,96,2.9,{nose:.4});k.gun(97.8,0,y,180,'j5a');k.turret(109.5,.4,180,'j14t');for(const x of [51,83])k.tub(x,5.6,y+1.9,'a25d',90,1.4,y)
  k.davits(59,8,y-.4,8.6);k.davits(70,8,y-.4,8.6);k.davits(82,8,y-.4,9);k.clutter(y,5.9,45,48,65,76,86,92);sprinkle(k,122)
})

// A cruiser of the time before the First World War: four funnels, pole masts, guns behind shields along the side
const chikuma12=ship(144.8,14.2,{paint:before,deck:[[0,7.2],[.24,4.8],[.8,6.6]],sheer:[[0,1],[.08,.3],[.2,0],[1,0]],clipper:2,form:{fore:.36,aft:.68,stern:.5}},k=>{
  const d=4.8;k.gun(17,0,k.top(17),0,'j15o');k.gun(124,0,k.top(124),180,'j15o');for(const [x,dir] of [[40,60],[74,90],[107,120]])k.gun(x,5.7,d,dir,'j15o')
  k.house(7.2,2.3,24,33.5,3.4,{nose:.9});k.house(9.5,2.2,25,31,2.8,{nose:.9,how:'glass'});k.stage(11.7,24,32,3.6,{nose:.8});k.stage(9.5,23.4,33.4,4.4,{nose:.7});k.drum(26,0,11.7,1.3,.35)
  k.tripod(35,4.8,19,38,{spread:0,back:3,yards:[[24,4.6],[31,2.6]],stages:[[18,1.2]]});k.tripod(99,4.8,18,36,{spread:0,back:3,yards:[[24,4],[30,2.2]],stages:[[17,1.1]]})
  k.house(d,2.2,43,89,3.7,{nose:.4,tail:1});for(const x of [48,59,70.5,82])k.funnel(x,x===48?3:3.8,x===48?2.7:3.1,19,{rake:.5,base:6.9})
  k.house(d,2.3,95,104,2.8,{nose:.5});k.stage(7.1,94.4,104.6,3.7,{nose:.5});k.lamp(103,0,10,7.1);k.lamp(33,3.3,9.6)
  for(const x of [54,66,80,92])k.davits(x,6.3,d+1.7,7.6);for(const x of [50,88])k.gun(x,5.7,d,90,'j8t');for(const [y,x] of [[7,53],[7,76]])for(const z of [2.8,-2.8]){k.drum(x,z,y,1.5,.45);k.drum(x-.35,z,y+1.4,.8,.62,'dark')}
  k.clutter(d,5.6,58,62,70,84,97);k.clutter(k.top(130),2.4,129,132)
})

// The Tone of 1910 and the small cruisers Yodo and Mogami of 1908
const tone10=ship(113.8,14.4,{paint:before,deck:[[0,7],[.22,4.7],[.8,6.4]],sheer:[[0,1],[.08,.3],[.2,0],[1,0]],clipper:2.6,form:{fore:.34,aft:.7,stern:.5}},k=>{
  const d=4.7;k.gun(14,0,k.top(14),0,'j15o');k.gun(97.5,0,k.top(97.5),180,'j15o');for(const [x,dir] of [[31,60],[43,80],[56,90],[69,100],[81,120]])k.gun(x,5.8,d,dir,'j12k')
  k.house(7,2.3,18.5,25,3,{nose:.9});k.house(9.3,2.2,19.4,24,2.5,{nose:.9,how:'glass'});k.stage(11.5,18.6,25,3.2,{nose:.8});k.drum(20.5,0,11.5,1.2,.35)
  k.tripod(28,d,18,35,{spread:0,back:3,yards:[[23,4.2],[29,2.4]],stages:[[17,1.1]]});k.tripod(78,d,17,33,{spread:0,back:3,yards:[[23,3.6],[28,2]],stages:[[16,1]]})
  k.house(d,2.1,34,73,3.4,{nose:.4,tail:1});for(const x of [38,49.5,61])k.funnel(x,3.6,3,18,{rake:.6,base:6.8});k.house(d,2.2,84,91,2.6,{nose:.5});k.stage(6.9,83.4,91.6,3.4,{nose:.5});k.lamp(88,0,9.6,6.9);k.lamp(24,2.8,9.3)
  for(const x of [37,50,62,75])k.davits(x,6.3,d+1.7,7.2);for(const [x,dir] of [[26,70],[88,110]])k.gun(x,5.6,d,dir,'j8t');for(const x of [44,55.5])for(const z of [2.4,-2.4]){k.drum(x,z,6.8,1.5,.42);k.drum(x-.35,z,8.2,.8,.58,'dark')}
  k.clutter(d,5.4,40,47,65,72,80);k.clutter(k.top(103),2.2,102,105)
})
const dispatch=({L,B,clipper,funnels})=>ship(L,B,{paint:before,deck:[[0,4.9],[.24,2.9],[.84,3.5]],sheer:[[0,1],[.08,.3],[.2,0],[1,0]],clipper,form:{fore:.34,aft:.7,stern:.5}},k=>{
  const d=2.9;k.gun(L*.13,0,k.top(L*.13),0,'j12k');k.gun(L*.88,0,k.top(L*.88),180,'j12k');for(const [f,dir] of [[.3,70],[.72,110]])k.gun(L*f,3.7,d,dir,'j8t')
  k.house(4.9,2.1,L*.17,L*.225,1.9,{nose:.8,how:'glass'});k.stage(7,L*.165,L*.23,2.6,{nose:.8});k.lamp(L*.2,0,8.4,7);k.tripod(L*.255,d,13,27,{spread:0,back:2,r:.2,yards:[[19,3]]});if(clipper>1)k.tripod(L*.74,d,12,24,{spread:0,back:2,r:.2,yards:[[17,2.4]]})
  k.house(d,1.7,L*.32,L*.66,2.2,{nose:.4,tail:1});for(const f of funnels)k.funnel(L*f,2.6,2.1,12.4,{rake:.6,base:d+1.7});k.house(d,2,L*.77,L*.82,1.7,{nose:.5});k.tubes(L*.695,0,2)
  for(const f of [.36,.48,.6])k.davits(L*f,4,d+1.3,6);k.clutter(d,3.4,L*.34,L*.45,L*.55,L*.66)
})
const yodo08=dispatch({L:93,B:9.8,clipper:2.2,funnels:[.41,.55]}),mogami08=dispatch({L:96,B:9.6,clipper:.4,funnels:[.38,.48,.58]})

export const japanese={tone10,yodo08,mogami08,nachi,atago,maya,mikuma,mogami43,tone42,furutaka,aoba,kuma,natori,sendai,kitakami,tenryu,yubari,agano2,oyodo,katori,chikuma12}
// Length, breadth and height of a mounting, barrels, how far they reach, their radius, how far it trains
Object.assign(japanese,capital,auxiliaries,boatsBelow,Object.fromEntries(Object.entries(boats).map(([name,[c]])=>[name,c])))
enrol(japanese,{...capitalGuns,a25t:[1.5,1.7,1.5,3,1.7,.045,85],a25d:[1.3,1.4,1.4,2,1.7,.045,85],a25s:[.8,.8,1.3,1,1.6,.045,150],a13:[.8,.9,1.2,2,1.2,.035,100],j155:[8.6,7.4,3,3,8.2,.2,140],j10t:[4.4,3.6,2.6,2,4.6,.13,150],j15o:[2.6,2.8,2.2,1,5.6,.17,130],j14t:[5.2,4.6,2.5,2,5.4,.17,145],j8t:[1.5,1.7,1.7,1,2.6,.1,150],j8d:[2.4,2.5,2,2,3.8,.09,120],j12:[2.2,2.4,1.9,1,4.4,.15,120],j12k:[2.6,2.7,2.3,1,4.2,.15,140],j5s:[4,3,2.7,1,3.9,.16,150]},Object.keys(japanese))
