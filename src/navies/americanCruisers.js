// Cruisers of the United States, drawn in metres from the bow on the board of japaneseKit.js. Omaha, Pensacola, Chester, New Orleans, Phoenix and Miami are measured on the Navy's
// booklets of general plans (public domain, archive.org, see docs/ships.md), their sisters and the older ships follow published sizes and photographs.
import {ship} from './japaneseKit.js'
import {fitted,navy,sea,pre} from './americanKit.js'
export const cruiserGuns={u62:[6.4,5,2.6,2,5.6,.2,140]}
const late={paint:{...navy,roof:navy.deck},crest:undefined}
const hull={fore:.42,aft:.6,flare:2.2,fine:1.7,stern:.5}

/** Storeys of a bridge or an after control: [height of the floor, high, front, back, half breadth, windows, how far the platform on top stands out]. */
function storeys(k,list){
  for(const [y,h,a,b,w,glass,out] of list){
    if(glass){k.house(y,h*.42,a,b,w,{nose:.7,flat:.5});k.house(y+h*.42,h*.38,a-.06,b,w+.06,{nose:.7,flat:.5,how:'glass'});k.house(y+h*.8,h*.2,a,b,w,{nose:.7,flat:.5})}else k.house(y,h,a,b,w,{nose:.6,flat:.55})
    if(out){k.stage(y+h,a-out,b+out*.4,w+out*.7,{nose:.6,flat:.55});for(const x of [a+1.6,b-1.4])k.drum(x,w+out*.4,y+h,1.35,.3)}
  }
}
/** The director of the main guns on its tower, with the drum of its radar; height: of the floor. */
function mainDirector(k,x,foot,y,arm=2.6){k.drum(x,0,foot,y-foot,1.15);k.slab(y-.1,x-2,x+2,2,{nose:.8});k.director(x,0,y,arm,2.3,1.5);k.spar([x-.2,0,y+2.3],[x-.2,0,y+3.1],.2);k.spar([x-.7,-.0,y+3.5],[x+.5,0,y+3.5],.55);k.spar([x-.3,.01,y+3.5],[x-.3,1.1,y+3.5],.5)}
/** The box of a director for the guns against aircraft, with its radar aerial. */
function skyDirector(k,x,foot,y,face=-1){
  k.drum(x,0,foot,y-foot,1);k.block(y,2.3,x-1.5,x+1.5,1.45);k.spar([x+face*.6,.01,y+1.5],[x+face*.6,2.3,y+1.5],.24)
  for(const q of [0,.7,1.4])k.spar([x+face*1.7,q,y+1.8],[x+face*1.9,q,y+3.6],.05);for(const q of [1.8,2.4,3,3.6])k.spar([x+face*1.8,0,y+q],[x+face*1.8,1.5,y+q],.05)
}
/** Two boats, rafts and floater nets, ready lockers and vents along the deck houses */
function crowd(k,y,z,a,b){const xs=[];for(let x=a;x<b;x+=4.6)xs.push(x);k.clutter(y,z,...xs)}
/** Catapults on both sides with a seaplane each, and the hoist at the stern */
function stern(k,x,z){k.catapult(x,z,k.top(x)+1.1,{long:18});k.plane(x-1,z,k.top(x)+2.4,180,'kingfisher');k.plane(x-1,-z,k.top(x)+2.4,180,'kingfisher')
  const e=k.L-3.4,d=k.top(e);k.drum(e,0,d,3.4,.7);k.spar([e,.5,d+3],[e+1.4,.15,d+9],.13);k.spar([e+1.4,.15,d+9],[e-10,.1,d+12.4],.12);k.spar([e+.2,0,d+3.4],[e-10,0,d+11.6],.07);k.spar([e-10,0,d+12],[e-10,0,d+8.6],.03);k.drum(e-10,0,d+8,.6,.2,'dark')}

/** Cleveland class after the plans of the Miami, 1946. wide: metres by which a longer ship moves her parts; heavy: 8 inch guns in three turrets, as in the Baltimore class. */
const cleveland=({L=186,B=20.3,s=1,heavy}={})=>fitted(ship(L,B,{deck:[[0,6.4]],sheer:[[0,2.8],[.08,1.9],[.18,.9],[.28,.2],[.36,0],[.7,0],[.85,.2],[1,.5]],form:hull,clipper:4.6,...late},k=>{
  const d=6.4,q=x=>x*s
  if(heavy){k.turret(q(37),1.4,0,'u8');k.turret(q(50),4.1,0,'u8');k.turret(q(146),1,180,'u8')}
  else{k.turret(36.3,1.2,0,'u6');k.turret(48.5,3.8,0,'u6');k.turret(136.3,3.7,180,'u6');k.turret(147.2,1,180,'u6')}
  k.house(d,2.5,q(55.5),q(127),5.6,{nose:.8,tail:2});k.slab(d+2.5,q(55),q(128),6.4,{nose:.8,tail:2})
  storeys(k,[[8.9,2.6,q(65.5),q(85),4.7,0,1.4],[11.5,2.5,q(66.4),q(84),4.2,0,1.3],[14,2.5,q(67.5),q(80),3.5,1,1.5],[16.5,1.6,q(72),q(79.6),2.6,0,1],[8.9,2.5,q(106),q(122),4.4,0,1.2],[11.4,2.4,q(107),q(121.6),3.7,0,1.1],[13.8,2.9,q(114.4),q(119.4),2.2,0,.9]])
  mainDirector(k,q(69.5),16.4,18.6);mainDirector(k,q(116.7),16.6,17)
  skyDirector(k,q(77.3),18,21.8);skyDirector(k,q(109.3),13.8,19.1,1);for(const z of [1.1])k.spar([q(107.8),z,13.8],[q(108.4),z*.7,19],.12)
  k.funnel(q(87.4),4.3,3.2,22.4,{rake:.9,base:8.9});k.funnel(q(101.2),4.6,3.2,21.7,{rake:.4,base:8.9})
  k.house(8.9,1.6,q(91),q(98),3.6,{nose:.3});k.lamp(q(99),2.6,17.2,8.9)
  k.gun(q(62.3),0,9.6,0,'u52');k.gun(q(123.3),0,10.4,180,'u52');k.drum(q(62.3),0,8.9,.7,2.3);k.drum(q(123.3),0,8.9,1.5,2.3)
  for(const x of [q(74.8),q(112.4)]){k.gun(x,B/2-2.9,8.5,90,'u52');k.drum(x,B/2-2.9,d,2.1,2.2)}
  for(const x of [q(82),q(105.5)]){k.tub(x,5.6,12.4,'q40',90,2,8.9)}k.tub(q(58.4),5.2,8.9,'q40',50,1.8,d);k.tub(q(127.4),5.2,8.9,'q40',130,1.8,d)
  for(const [x,z,y] of [[q(30),3.2,k.top(q(30))],[q(90),7.6,8.9],[q(97),7.6,8.9],[q(71),5.9,11.5],[q(118),5.6,11.4],[q(156),4.6,d],[q(161),4.4,d]])k.tub(x,z,y,'q28',90,1.2)
  k.tripod(q(83.2),8.9,28,35.4,{back:-3.4,spread:1.8,yards:[[27.6,5.4],[32.4,1.4]],stages:[[28.2,1.5]],rake:1});k.tripod(q(103.8),8.9,27.2,34.4,{back:3,spread:1.6,yards:[[27,3.6]],stages:[[27.4,1.5]],rake:-.6})
  k.davits(q(98.6),B/2-.7,d+2.6,7.9);stern(k,L-22,B/2-3.6);crowd(k,d,8.1,q(60),q(126));crowd(k,8.9,1.2,q(92),q(99))
}),{net:[31.4,2.5],more:[[21.4,29.8,1.2]],rafts:[[-26,-8,5.8,6.7],[4,16,5.8,6.7],[26,36,5.8,6.7]],whips:[[6,3.4,9,9],[27,3,13.8,8]]})


/** Brooklyn class after the plans of the Phoenix. twins: St. Louis and Helena with twin 5 inch guns behind shields */
const brooklyn=twins=>fitted(ship(185.4,18.8,{deck:[[0,6.2]],sheer:[[0,2.9],[.08,2],[.18,1.1],[.3,.3],[.4,0],[.68,0],[.85,.6],[1,1.1]],form:hull,clipper:3.4,...late,paint:{...navy,roof:navy.deck}},k=>{
  const d=6.2
  k.turret(36,.7,0,'u6');k.turret(47.8,3.4,0,'u6');k.turret(56.6,.9,180,'u6');k.turret(135.3,3.3,180,'u6');k.turret(145.4,.7,180,'u6')
  k.house(d,2.2,68,130,5,{nose:.8,tail:2});k.slab(d+2.2,67.4,131,6.4,{nose:.8,tail:2.4})
  storeys(k,[[8.4,3.1,69.8,84,4.6,0,1],[11.5,2.5,69.4,83.6,4.2,1,1.8],[14,1.9,70.4,82.6,3.5,0,1.1],[8.4,3.9,118.2,130,4.3,0,1],[12.3,3.1,123.6,130.4,3.2,0,.9]])
  mainDirector(k,78.4,15.9,18.6);mainDirector(k,124,15.4,18.6);skyDirector(k,71,15.9,16.2);skyDirector(k,129,15.4,15.7,1)
  k.funnel(86.8,3.9,3.2,20.4,{rake:1,base:8.4});k.funnel(100.4,3.8,3.2,19.4,{rake:1,base:8.4})
  if(twins)for(const x of [88,110]){k.gun(x,6.4,8.5,90,'u52');k.drum(x,6.4,d,2.3,2.2)}else for(const x of [80,88,96.4,104.4]){k.gun(x,6.8,d+.4,90,'u5o');k.drum(x,6.8,d,1.2,2,'open')}
  k.drum(95.4,0,8.4,4.2,1.1);k.lamp(95.4,1.5,12.8);for(const z of [1.3])k.spar([94.4,z,8.4],[96.6,z,12.6],.1)
  for(const [x,z,y,t] of [[65.6,3.4,8.4,'q40'],[116,4.8,8.6,'q40'],[90.6,5.4,10.8,'q40'],[106.6,5,10.8,'q40'],[29,3,k.top(29),'q28'],[113,7,8.4,'q28'],[74,6.4,11.6,'q28'],[156,4.4,k.top(156),'q28']])k.tub(x,z,y,t,90,t==='q40'?1.8:1.2,x>60&&y>9?8.4:undefined)
  k.tripod(82.6,8.4,27.7,34.6,{back:-1.6,spread:2.2,yards:[[26.6,5],[32,1.4]],stages:[[27.8,1.5]],rake:1.6});k.tripod(119.6,8.4,24.6,26.6,{back:-1.6,spread:1.6,yards:[[25,4]],stages:[[25,1.3]],rake:-.6})
  k.davits(110.4,8.7,d+1.9,8);stern(k,163,5.4);crowd(k,d,8,70,128)
}),{net:[30.4,2.2],rafts:[[-10,0,5.2,6.6],[34,45,5.2,6.4]],whips:[[14,3,8.6,9],[30,3,12.4,8]]})

/** Northampton class. The Chester of 1945 after her plans, or a ship as she was in 1942: tripod foremast, no radar nets, few light guns */
const northampton=(war,{L=183,B=20.1}={})=>{
  const c=ship(L,B,{deck:[[0,7],[.4,4.6]],sheer:[[0,2.4],[.08,1.7],[.18,.8],[.28,.1],[.36,0],[.8,.1],[1,.7]],form:hull,clipper:3.2,...late,paint:{...(war?navy:sea),roof:sea.deck}},k=>{
    const d=4.6
    k.turret(39.7,.6,0,'u8');k.turret(53.3,3.3,0,'u8');k.turret(150.6,.8,180,'u8')
    k.house(7,2.9,47.5,71.6,5.2,{nose:.8});k.slab(9.9,47,72,6.4,{nose:.8})
    storeys(k,[[9.9,3,58,71,4.6,0,1.3],[12.9,3.3,58.6,70.6,4,1,1.6],[16.2,2.6,60,70,3.2,0,1]])
    for(const [x,z] of [[64.2,1.6],[69.4,1.4]])k.spar([x,z,18.8],[67,z*.7,21],.3);k.house(20.4,2.3,63.4,70.4,2.3,{nose:.6,how:'glass'});k.stage(20.4,62.8,70.8,3,{nose:.6})
    mainDirector(k,66.6,22.7,24.6);skyDirector(k,61,18.8,19);mainDirector(k,121.8,10.8,13.6)
    k.house(d,4,72.6,94,3.6,{nose:.2});k.funnel(77.4,5.6,3.8,20.4,{rake:.8,base:8.6})
    k.house(d,6.2,98.3,114.8,7.8,{nose:.15,flat:.9});k.stage(10.8,97.8,115.4,8,{nose:.15,flat:.9});for(const x of [100.6,104.6,108.6,112.6])k.spar([x-1.2,7.86,8],[x+1.2,7.86,8],.7)
    k.funnel(108.6,5.4,3.8,19.5,{rake:.8,base:10.8})
    storeys(k,[[d,3.2,115,148.4,5,0,.7],[7.8,2.8,118,128,3.6,0,.9],[7.8,2.6,141,147,2.8,0,.8]])
    k.catapult(87,7.2,10.2,{foot:d});k.plane(87,7.2,11.4,180,'kingfisher');k.plane(88,-7.2,11.4,0,'kingfisher')
    for(const [x,y] of [[131.4,7.9],[124.6,7.9],[112.4,10.8],[104.8,10.8]]){k.gun(x,y>9?6.4:6,y+.3,90,'u5o');k.drum(x,y>9?6.4:6,y,1.1,2,'open');if(y<9)k.drum(x,6,d,3.2,.6)}
    for(const [x,z,y] of [[120.4,3.4,10.6],[68.2,5.6,9.9]])k.tub(x,z,y,'q40',90,1.9)
    if(war){skyDirector(k,143.8,10.4,12.8,1);for(const [x,z,y] of [[28,3,k.top(28)],[59.6,5.8,12.9],[137,4.2,7.8],[145,4.4,7.8],[160,4.4,k.top(160)],[166,4,k.top(166)]])k.tub(x,z,y,'q28',90,1.2)}
    k.tripod(71.6,9.9,30,37.6,war?{back:-2,spread:2.2,yards:[[29.6,5.2],[34.6,1.4]],stages:[[30.2,1.5]],rake:-.6}:{back:-4.4,spread:2.6,yards:[[31.6,4.6]],stages:[[26.6,2.2]],rake:-1})
    // The lattice mast round the after funnel and the crane at its foot
    for(const z of [1.9]){k.spar([110.6,z,10.8],[107.2,z*.5,31],.17);k.spar([104.4,z,10.8],[106.2,z*.5,31],.17);for(let i=0;i<7;i++){const y=12+i*2.7,t=y=>(y-10.8)/20.2,l=y=>104.4+1.8*t(y),r=y=>110.6-3.4*t(y),w=y=>z*(1-.5*t(y));k.spar([l(y),w(y),y],[r(y+2.7),w(y+2.7),y+2.7],.06);k.spar([l(y),w(y),y],[r(y),w(y),y],.06)}}
    k.stage(31,104.6,108.8,1.5,{nose:.6});k.spar([106,0,31],[106,0,37.4],.14,.06);k.spar([106,0,33],[106,3.4,33],.07);k.p.masts.push([106/L,37.4,'n',0])
    k.boom(104.4,11.4,97.6,28.6)
    k.davits(76.4,B/2-.6,d+1.6,7.9);crowd(k,d,8.8,76,96);crowd(k,9.9,5.4,50,58);crowd(k,k.top(155),3,154,172)
  })
  return war?fitted(c,{net:[33.6,2.4],more:[[34.6,33,1]],rafts:[[-22,-14,5.4,7.4],[46,60,5.2,5]],whips:[[8,3.4,8.8,10],[46,3.2,10.6,9]]}):{...c,walls:1}
}

/** New Orleans class after the plans of 1933 with what the war added */
const orleans=fitted(ship(179.2,18.8,{deck:[[0,7],[.695,4.5]],sheer:[[0,2.6],[.08,1.8],[.18,.8],[.28,.1],[.36,0],[.8,.1],[1,.6]],form:hull,clipper:4.8,...late},k=>{
  const d=7
  k.turret(38,.6,0,'u8');k.turret(53.4,3.2,0,'u8');k.turret(147.1,.8,180,'u8')
  k.house(d,2.6,47.6,74,5,{nose:.9});k.slab(9.6,47,75,6.2,{nose:.9})
  storeys(k,[[9.6,2.4,59.6,72.4,4,0,1.8],[12,3.7,59,71.4,3.4,1,2],[15.7,2.8,61,70,2.8,0,1.6],[18.5,2.1,62,69.6,2.2,1,.8]])
  mainDirector(k,65.4,20.6,22.8);skyDirector(k,60.4,15.7,16.2)
  k.house(d,2.4,78,108,3.4,{nose:.4});k.slab(9.4,77.6,109,5,{nose:.4});k.funnel(82.6,5.6,3.4,19.6,{rake:.4,base:9.4});k.funnel(101.4,5.6,3.4,18.8,{rake:.4,base:9.4})
  // The square tower of the searchlights between the funnels
  k.house(9.4,5.6,89.4,94.6,2.2,{nose:.2,flat:.9});k.stage(15,88.8,95.2,3.6,{nose:.4});k.lamp(92,2.6,15.2)
  for(const x of [82.5,92.4,102,72.6]){k.gun(x,7.3,d+.3,90,'u5o');k.drum(x,7.3,d,1.1,1.9,'open')}
  k.house(4.5,5.2,126.6,140.4,7.6,{nose:.15,flat:.9,tail:4});k.slab(9.7,126,141,7.9,{nose:.15,flat:.9,tail:4})
  storeys(k,[[9.7,3.4,131,139,2.8,0,1.4]]);mainDirector(k,135,13.1,14.4)
  k.catapult(118,6.9,9.2,{foot:4.5});k.plane(118,6.9,10.4,180,'kingfisher');k.plane(119,-6.9,10.4,0,'kingfisher');for(const z of [6.4])k.spar([127.4,z,9.7],[127.4,z,13],.5);k.boom(127.6,12.6,112,20)
  for(const [x,z,y,t] of [[57.4,3.8,9.6,'q40'],[76.6,5.4,9.6,'q40'],[106.8,5.2,9.4,'q40'],[138,4.6,9.7,'q40'],[28,3,k.top(28),'q28'],[70,6,12,'q28'],[87.4,5.4,9.4,'q28'],[97.6,5.4,9.4,'q28'],[156,4.4,k.top(156),'q28'],[162,4,k.top(162),'q28']])k.tub(x,z,y,t,90,t==='q40'?1.8:1.2)
  k.tripod(72.4,9.6,28.6,35.4,{back:-2,spread:2,yards:[[28,5],[32.6,1.4]],stages:[[28.8,1.4]],rake:-.6});k.tripod(130.4,9.7,25,31,{back:2.6,spread:1.8,yards:[[25,4]],stages:[[25,1.2]],rake:-.6})
  k.davits(108,8.8,d+.8,7.9);crowd(k,d,7.4,56,70);crowd(k,k.top(155),3,152,170)
}),{net:[31.8,2.3],rafts:[[-22,-12,5.2,7.4],[8,22,3.6,7.2]],whips:[[6,3,9.8,9],[33,3,9.6,9]]})

/** Pensacola class after the plans of 1942: flush deck, tall tripods, the heavier turrets above the lighter ones */
const pensacola=fitted(ship(178.5,19.9,{deck:[[0,5]],sheer:[[0,3.3],[.08,2.6],[.18,1.7],[.3,.8],[.42,.2],[.55,0],[1,.1]],form:hull,clipper:2.6,...late,paint:{...navy,roof:navy.deck}},k=>{
  const d=5
  k.turret(35.3,.5,0,'u82');k.turret(47.9,4.2,0,'u8');k.turret(135.9,3.8,180,'u8');k.turret(148.6,.4,180,'u82')
  k.house(d,2.6,42,78,4.8,{nose:.9});k.slab(7.7,41.4,79,5.8,{nose:.9})
  storeys(k,[[7.7,2.6,52.6,68,4.4,0,1.2],[10.3,1.9,53.6,65,3.8,0,1.4],[12.2,3.9,54,64,3.2,1,2.4],[16.1,2.3,54.6,62.6,2.4,0,.8]])
  mainDirector(k,55.6,18.4,18.7);k.stage(26,56.6,63.6,2.8,{nose:.7});k.tub(60,2.4,26,'q28',90,1)
  k.house(33.4,2.3,57,62.4,2.1,{nose:.7,how:'glass'});k.stage(33.3,56.6,63,2.6,{nose:.7});k.lamp(63,2.4,22,18.4)
  k.tripod(58.2,7.7,33.4,44,{back:4.4,spread:2.8,yards:[[35.4,4.8]],rake:1.4})
  k.house(d,3,68,94,3.2,{nose:.3});k.funnel(73,5,3.8,20.6,{rake:.2,base:8});k.house(d,2.7,96,126,6.6,{nose:.2,flat:.8});k.slab(7.7,95.6,128,7.4,{nose:.2,flat:.8});k.funnel(102,5.4,3.8,19.7,{rake:.2,base:7.7})
  storeys(k,[[7.7,3.2,108.6,116,3,0,.7]])
  for(const [x,z] of [[125.4,2.4],[130.4,2]])k.spar([x,z,7.7],[127.8,z*.5,17.4],.34);k.house(13.6,3,125,130.6,2.2,{nose:.5});k.stage(16.6,124.4,131.4,2.8,{nose:.5});mainDirector(k,129,16.6,17.6);skyDirector(k,126.6,16.6,17.2,1)
  for(const [x,z] of [[69,6.3],[62,6.3],[107.8,6.5],[114.6,6.5]]){k.gun(x,z,8,90,'u5o');k.drum(x,z,7.7,1.1,2,'open');k.drum(x,z,d,2.7,.7)}
  k.catapult(83,7,8.4,{foot:d});k.plane(83,7,9.6,180,'kingfisher');k.plane(84,-7,9.6,0,'kingfisher');k.boom(95.6,8.4,92,26)
  for(const [x,z,y,t] of [[51,4.2,7.7,'q40'],[121,5.6,7.7,'q40'],[66.4,5.4,10.4,'q40'],[29,3,k.top(29),'q28'],[89,5.2,k.top(89),'q28'],[118,6.4,7.7,'q28'],[157,4,k.top(157),'q28'],[163,3.8,k.top(163),'q28']])k.tub(x,z,y,t,90,t==='q40'?1.8:1.2)
  k.tripod(116,7.7,26,34,{back:3,spread:1.8,yards:[[27,4.4]],rake:-1});k.davits(91.6,8.4,d+1.6,8);crowd(k,k.top(90),8,72,94);crowd(k,k.top(155),3,152,170)
}),{net:[39,2.3],rafts:[[-6,6,5,5.6],[40,56,6.8,5.4]],whips:[[14,3,8,9],[50,3,7.8,9]]})

/** Atlanta class: eight twin 5 inch mounts. oakland: without the pair at the sides, as the later ships were built */
const atlanta=oakland=>fitted(ship(165,16.2,{deck:[[0,6.2]],sheer:[[0,2.8],[.08,1.9],[.18,1],[.28,.3],[.36,0],[.66,0],[.68,-1.8],[.85,-1.5],[1,-1.2]],form:hull,clipper:4,...late},k=>{
  const d=6.2
  for(const [x,up] of [[27,.8],[35.4,3.4],[43.6,6]])k.turret(x,up,0,'u52');for(const [x,y] of [[121.4,12],[130,9.4],[138.6,5.4]])k.gun(x,0,y,180,'u52')
  for(const [x,y0,y1] of [[35.4,d,3.4],[43.6,d,6]])k.drum(x,0,y0,y1+.2,2.4);for(const [x,y] of [[121.4,12],[130,9.4]])k.drum(x,0,4.4,y-4.4,2.4)
  k.house(d,2.6,38,118,4.4,{nose:.9});k.slab(8.8,37.4,119,5.2,{nose:.9})
  storeys(k,[[8.8,2.6,47,63,4,0,1.3],[11.4,2.6,47.6,62,3.6,0,1.3],[14,2.5,48.6,59,3,1,1.6],[16.5,1.8,51,58,2.3,0,.8],[8.8,3,100,117.4,3.4,0,1]])
  skyDirector(k,53,18.3,19.4);skyDirector(k,109,11.8,15,1)
  k.house(8.8,1.6,64,94,2.8,{nose:.4});k.funnel(68.6,4.2,3,20.4,{rake:.8,base:8.8});k.funnel(84.4,4.2,3,19.6,{rake:.8,base:8.8});k.lamp(77,2.2,14,10.4)
  if(!oakland)for(const s of [1]){k.gun(105.6,5.4,9,90,'u52');k.drum(105.6,5.4,d,2.6,2.2)}
  for(const [x,z,y,t] of [[63,4.8,11.4,'q40'],[90,4.6,8.8,'q40'],[97,4.4,8.8,'q40'],...oakland?[[105.6,5.2,8.8,'q40'],[41,4.6,8.8,'q40']]:[],[21,2.6,k.top(21),'q28'],[56,5.2,11.4,'q28'],[73,5,8.8,'q28'],[79,5,8.8,'q28'],[146,3.6,k.top(146),'q28'],[151,3.4,k.top(151),'q28']])k.tub(x,z,y,t,90,t==='q40'?1.8:1.15,t==='q40'&&y>9?8.8:undefined)
  k.tubes(93,6.2,4,0)
  k.tripod(62.6,8.8,26.4,33.4,{back:-2,spread:1.8,yards:[[26,4.8],[31,1.2]],stages:[[26.6,1.3]],rake:.6});k.tripod(96.6,8.8,22,28,{back:2,spread:1.4,yards:[[22,3.4]],rake:-.5})
  k.davits(80,7.4,d+1.8,7.9);crowd(k,d,6.4,48,90);crowd(k,k.top(150),2.8,142,158)
}),{net:[29.6,2],rafts:[[-14,-4,4.6,6.6],[8,20,4.6,6.6]],whips:[[8,2.6,9,8],[40,2.6,9,8]]})

/** Omaha class after the plans of the Omaha, 1934 to 1943: four funnels, single 6 inch guns in tiers at the corners of the houses */
const omaha=fitted(ship(169.4,16.9,{deck:[[0,6.6],[.756,3.7]],sheer:[[0,3.4],[.06,2.8],[.14,1.9],[.24,.9],[.34,.2],[.42,0],[1,0]],form:{...hull,flare:2,stern:.42},ram:0,...late},k=>{
  const d=6.6
  k.gun(28.8,0,k.top(28.8)+.2,0,'u62');k.gun(152.5,0,3.9,180,'u62')
  k.house(k.top(38)-.3,5.8,33.4,44.8,4.4,{nose:.5,flat:.7});k.stage(13.2,32.6,45.6,5,{nose:.5,flat:.7})
  for(const y of [8.6,11]){k.gun(39.4,4.6,y,24,'c6');k.drum(39.4,4.4,y-.2,2.5,1.9)}
  k.house(13.2,1.7,33.6,38,2,{nose:.6});k.drum(36,0,14.9,1.3,.7)
  storeys(k,[[7,3.4,43,53,4.6,0,.6],[10.4,2.5,43.4,52,4.2,0,1],[12.9,2.4,43,50.6,3.6,1,2]]);k.director(44.6,0,15.4,2,2.2,1.2)
  k.tripod(47.9,7,26.4,34,{back:4.8,spread:2.8,yards:[[28.8,4]],rake:.4});k.house(26.5,2.7,44.3,49.6,1.9,{nose:.6,how:'glass'});k.stage(26.4,43.6,50,2.4,{nose:.6});k.stage(20.4,45.6,50.2,2,{nose:.6});k.lamp(48.6,2.4,18.2,15.4)
  for(const [x,h] of [[64.9,20],[74.5,20],[92.4,19.8],[102,19.6]])k.funnel(x,3.1,3,h,{rake:.2,base:d,cap:.4})
  k.house(d,2.6,79,89.4,4.2,{nose:.3});k.house(9.2,2.4,80,88,3,{nose:.3});k.stage(11.6,79.6,88.6,3.6,{nose:.3});k.lamp(92.4,3.4,13.4,d);k.house(d,2.2,68.6,71.4,2.6,{nose:.4});k.house(d,2.2,96,99,2.6,{nose:.4})
  k.house(d,4.2,126,138.6,4,{nose:.3,flat:.8});k.stage(10.8,125.6,139.4,4.8,{nose:.3,flat:.8});k.house(3.7,3.1,138,145,3.4,{nose:.2});k.stage(6.8,137.8,146,4.2,{nose:.3})
  k.gun(133.4,4.4,8,156,'c6');k.drum(133.4,4.2,7.6,2.6,1.9);k.house(10.8,2.6,127,130.6,1.8,{nose:.5});k.director(128.6,0,13.4,1.8,2,1.1);k.drum(133,0,10.8,1.4,.8)
  k.catapult(109.5,5.6,8,{foot:d,long:17});k.plane(109.5,5.6,9.2,180,'kingfisher');k.plane(110,-5.6,9.2,0,'kingfisher')
  k.tubes(122,5.6,3,0)
  for(const [x,z,y,t] of [[35,2.6,13.2,'q40'],[136.6,2.6,10.8,'q40'],[142,1.4,6.8,'q40'],[56,5.6,d,'q3'],[82,6,d,'q3'],[86,6,d,'q3'],[43.6,4.8,13.2,'q28'],[129,4,10.8,'q28'],[62,6.2,d,'q28'],[92,6,d,'q28']])k.tub(x,z,y,t,90,t==='q28'?1.1:1.6)
  k.tripod(120.6,d,22,28.6,{back:2.2,spread:1.4,yards:[[26,4.4]],stages:[[15.2,1.5],[26.2,1.2]],rake:.3});k.boom(119.8,8.6,107,14)
  k.davits(58.5,7.4,d+1.4,8);k.pair(97.4,4.6,d+1.2,8);crowd(k,d,5.6,66,104);crowd(k,3.7,3,146,160)
}),{more:[[-.9,31.8,1],[72.7,28,1.6]],rafts:[[8,18,4.8,7.2],[79,90,4.2,7.4]],whips:[[20,3,7,8],[60,3,7,8]]})

// Cruisers of the First World War: tall funnels, few houses, guns in the sides and in turrets at both ends
const peace={paint:{...pre,roof:pre.deck},crest:undefined}
/** Armoured cruisers of the Pennsylvania and Tennessee classes with their basket foremast. big: 10 inch guns */
function armoured(L,B,{big,baskets}){
  return ship(L,B,{deck:[[0,6.4]],sheer:[[0,1.6],[.1,.9],[.25,.2],[.4,0],[.8,.2],[1,.5]],form:{fore:.36,aft:.64,flare:2,fine:1.6,stern:.4},ram:1,...peace,battery:big?[[.3,.7,8,4.4,'c6'],[.34,.66,6,7.2,'q3']]:[[.31,.69,7,4.2,'c6'],[.35,.65,6,7,'q3']]},k=>{
    const d=6.4,m=L/2
    k.turret(L*.2,.9,0,big?'u10a':'u8a');k.turret(L*.795,.7,180,big?'u10a':'u8a')
    for(const x of [L*.31,L*.69]){k.gun(x,B/2-1.7,8.9,x<m?30:150,'c6');k.drum(x,B/2-2,d,2.6,2)}
    k.house(d,2.6,L*.26,L*.73,6.6,{nose:.6,tail:3});k.slab(9,L*.258,L*.735,7.4,{nose:.6,tail:3});k.drum(L*.262,0,d,6.6,1.8)
    storeys(k,[[9,2.5,L*.265,L*.33,3.6,0,1.2],[11.5,2.5,L*.268,L*.31,2.8,1,2.6]])
    for(const f of [.392,.452,.512,.572])k.funnel(L*f,4,3.8,27.4,{base:9,rake:.2,cap:.4})
    k.house(9,2.2,L*.66,L*.7,3,{nose:.4});k.lamp(L*.35,4.4,13,9);k.lamp(L*.64,4.4,13,9)
    for(const x of [L*.42,L*.48,L*.54])k.pair(x,5.4,11.4,9);for(const x of [L*.41,L*.49,L*.55])k.posts(9,11.3,5.4,x);k.davits(L*.61,B/2-.4,9.4,8.4)
    if(baskets)basket(k,L*.335,9,34);else k.tripod(L*.335,9,24,42,{spread:0,yards:[[31,5]],stages:[[24,1.9]]})
    k.tripod(L*.66,9,23,41,{spread:0,yards:[[30,4.4]],stages:[[22,1.9]]})
    crowd(k,9,4.4,L*.37,L*.6);crowd(k,k.top(L*.86),2.4,L*.85,L*.95)
  })
}
/** A mast woven of steel rods, narrow in the middle, with the station of the spotters on top */
function basket(k,x,foot,high){
  const r=t=>2.9-1.5*t,n=12,p=(i,t)=>{const a=i/n*2*Math.PI;return [x+Math.cos(a)*r(t),Math.sin(a)*r(t),foot+(high-foot)*t]}
  // Rods stand on one side only: the board mirrors them
  for(let i=0;i<=n/2;i++)for(const turn of [2.5,-2.5])for(let s=0;s<6;s++){const a=p(i+turn*s/6,s/6),b=p(i+turn*(s+1)/6,(s+1)/6);if(a[1]>=-.02&&b[1]>=-.02)k.spar([a[0],Math.max(a[1],.001),a[2]],[b[0],Math.max(b[1],.001),b[2]],.06)}
  for(const t of [.2,.4,.6,.8])k.drum(x,0,foot+(high-foot)*t,.12,r(t)+.05,'open')
  k.drum(x,0,high,.2,2);k.drum(x,0,high+.2,1.2,1.9,'open');k.drum(x,0,high+2.4,.2,2);k.spar([x-1.4,1.2,high],[x-1.4,1.2,high+2.4],.07);k.spar([x+1.4,1.2,high],[x+1.4,1.2,high+2.4],.07)
  k.spar([x,0,high+2.4],[x,0,high+12],.16,.06);k.spar([x,0,high+6],[x,4.4,high+6],.09,.05);k.p.masts.push([x/k.L,high+12,'n',0])
}
const pittsburgh=armoured(153.6,21.2,{baskets:1}),seattle=armoured(153.8,22.2,{big:1,baskets:1})
/** St. Louis class: a smaller armoured cruiser with fourteen 6 inch guns and four funnels */
const stlouis05=ship(129.9,20.1,{deck:[[0,6]],sheer:[[0,1.7],[.1,1],[.25,.2],[.4,0],[1,.3]],form:{fore:.36,aft:.64,flare:2,fine:1.6,stern:.4},ram:1,...peace,battery:[[.3,.7,6,4,'c6'],[.34,.66,6,6.8,'q3']]},k=>{
  const L=129.9,d=6
  k.turret(L*.15,.3,0,'c6');k.turret(L*.86,.3,180,'c6');k.house(d,2.5,L*.24,L*.76,6.2,{nose:.6,tail:3});k.slab(8.5,L*.238,L*.765,7,{nose:.6,tail:3});k.drum(L*.246,0,d,5.8,1.6)
  storeys(k,[[8.5,2.4,L*.25,L*.32,3.4,0,1.2],[10.9,2.4,L*.252,L*.3,2.6,1,2.4]]);for(const x of [L*.3,L*.7])k.gun(x,8,8.7,x<65?40:140,'c6')
  for(const f of [.385,.45,.515,.58])k.funnel(L*f,3.6,3.4,25.4,{base:8.5,rake:.2,cap:.4})
  for(const x of [L*.41,L*.49,L*.56])k.pair(x,5,10.8,8.4);for(const x of [L*.4,L*.5,L*.56])k.posts(8.5,10.7,5,x);k.davits(L*.64,9.4,8.8,7.6);k.lamp(L*.345,4,12,8.5);k.lamp(L*.66,4,12,8.5)
  k.tripod(L*.325,8.5,22,38,{spread:0,yards:[[28,4.6]],stages:[[21,1.7]]});k.tripod(L*.68,8.5,21,37,{spread:0,yards:[[27,4]],stages:[[20,1.7]]});crowd(k,8.5,4,L*.36,L*.62);crowd(k,k.top(110),2.2,104,122)
})

/** The New York of 1893, later Saratoga and Rochester, after her rebuilding of 1909, and the Brooklyn with her high funnels and tumblehome sides */
const newyork93=ship(117,19.8,{deck:[[0,5.6]],sheer:[[0,1.5],[.1,.9],[.25,.2],[.4,0],[1,.4]],form:{fore:.36,aft:.64,flare:2,fine:1.6,stern:.36},ram:1,...peace,battery:[[.36,.64,5,4,'c6'],[.33,.67,4,7.4,'q3']]},k=>{
  const L=117,d=5.6
  k.turret(L*.19,.9,0,'u8a');k.turret(L*.81,.9,180,'u8a');k.house(d,2.4,L*.27,L*.73,5.4,{nose:.6,tail:3});k.slab(8,L*.268,L*.735,6.2,{nose:.6,tail:3});k.drum(L*.275,0,d,5.6,1.5)
  storeys(k,[[8,2.3,L*.28,L*.34,3,0,1],[10.3,2.3,L*.282,L*.325,2.4,1,2.2]]);for(const f of [.41,.49,.57])k.funnel(L*f,3.8,3.8,24.6,{base:8,rake:.1,cap:.4})
  for(const x of [L*.45,L*.53])k.pair(x,4.8,10.4,8);for(const x of [L*.44,L*.54])k.posts(8,10.3,4.8,x);k.davits(L*.63,8.6,8.2,7.4);k.lamp(L*.36,3.6,11.4,8)
  k.tripod(L*.345,8,21,35,{spread:0,yards:[[27,4]],stages:[[20,1.7]]});k.tripod(L*.66,8,20,34,{spread:0,yards:[[26,4]],stages:[[19,1.7]]});crowd(k,8,3.6,L*.38,L*.6)
})
const brooklyn96=ship(122.7,19.7,{deck:[[0,8.2],[.66,5.8]],sheer:[[0,1.2],[.1,.6],[.25,.1],[.4,0],[1,.3]],form:{fore:.36,aft:.64,flare:2,fine:1.6,stern:.36},ram:1,...peace,battery:[[.34,.62,5,4.6,'c6'],[.38,.66,4,9.4,'q3']]},k=>{
  const L=122.7
  k.turret(L*.17,.9,0,'u8a');k.turret(L*.82,.9,180,'u8a');for(const x of [L*.44]){k.gun(x,7.8,9,90,'u8a');k.drum(x,7.8,3.4,5.6,3)}
  k.house(8.2,2.4,L*.26,L*.64,5,{nose:.6,tail:3});k.slab(10.6,L*.255,L*.645,5.8,{nose:.6,tail:3});k.drum(L*.265,0,8.2,5.4,1.5);storeys(k,[[10.6,2.3,L*.27,L*.33,2.8,1,2.4]])
  for(const f of [.385,.475,.565])k.funnel(L*f,3.6,3.6,31,{base:10.6,rake:0,cap:.4})
  for(const x of [L*.43,L*.52])k.pair(x,4.6,12.6,8);for(const x of [L*.42,L*.53])k.posts(10.6,12.5,4.6,x);k.davits(L*.61,8.6,10.8,7.4);k.lamp(L*.35,3.4,13,10.6)
  k.tripod(L*.33,10.6,23,38,{spread:0,yards:[[29,4]],stages:[[19,1.8],[23,1.6]]});k.tripod(L*.68,5.8,21,36,{spread:0,yards:[[27,4]],stages:[[17,1.8],[21,1.6]]});crowd(k,10.6,3.4,L*.37,L*.6)
})
/** The Columbia and Minneapolis: long, fast raiders of merchant ships. The Minneapolis had two funnels, the Columbia four. */
const raider=funnels=>ship(125.9,17.7,{deck:[[0,6.4]],sheer:[[0,1.5],[.1,.8],[.25,.1],[1,.3]],form:{fore:.38,aft:.62,flare:2,fine:1.6,stern:.36},ram:1,...peace,battery:[[.3,.7,6,4,'q4']]},k=>{
  const L=125.9,d=6.4
  k.gun(L*.13,3,d+1.9,20,'c6');k.gun(L*.84,0,d+1.1,180,'u8o');k.house(d,2.3,L*.24,L*.72,4.6,{nose:.7,tail:2.4});k.slab(8.7,L*.236,L*.725,5.6,{nose:.7,tail:2.4});storeys(k,[[8.7,2.3,L*.25,L*.31,2.6,1,2.4]])
  for(const f of funnels)k.funnel(L*f,funnels.length>2?3:4.6,funnels.length>2?3:4.4,25,{base:8.7,rake:.3,cap:.4})
  for(const x of [L*.42,L*.52])k.davits(x,8.1,8.8,8);k.lamp(L*.33,3,11.4,8.7)
  k.tripod(L*.31,8.7,20,34,{spread:0,yards:[[26,4]],stages:[[17,1.5]]});k.tripod(L*.7,8.7,19,33,{spread:0,yards:[[25,4]],stages:[[16,1.5]]});crowd(k,8.7,3.4,L*.36,L*.66)
})
/** Denver class: peace cruisers for distant stations, two funnels, ten 5 inch guns */
const denver04=ship(94.1,13.4,{deck:[[0,5.6]],sheer:[[0,1.4],[.1,.8],[.25,.1],[1,.4]],form:{fore:.36,aft:.64,flare:2,fine:1.6,stern:.36},ram:1,...peace,battery:[[.3,.72,4,3.8,'q4']]},k=>{
  const L=94.1,d=5.6
  k.gun(L*.12,0,d+1.6,0,'q4');k.gun(L*.88,0,d+1.1,180,'q4');k.house(d,2.3,L*.22,L*.72,3.4,{nose:.7,tail:2});k.slab(7.9,L*.215,L*.725,4.4,{nose:.7,tail:2});storeys(k,[[7.9,2.2,L*.23,L*.3,2.4,1,2]])
  for(const f of [.42,.54])k.funnel(L*f,3.2,3,21.4,{base:7.9,rake:.4,cap:.4});for(const x of [L*.38,L*.5,L*.62])k.davits(x,6,8,7);k.lamp(L*.33,2.4,10.6,7.9)
  k.tripod(L*.31,7.9,18,31,{spread:0,yards:[[23,4]],stages:[[17,1.2]],rake:.6});k.tripod(L*.72,7.9,17,30,{spread:0,yards:[[22,3.6]],stages:[[16,1.2]],rake:.6});crowd(k,7.9,2.6,L*.34,L*.68)
})
/** Chester class: the first scouts, high forward, four slim funnels */
const chester08=ship(129,14.4,{deck:[[0,8.6],[.31,5.6]],sheer:[[0,1.4],[.1,.7],[.25,0],[1,.3]],form:{fore:.42,aft:.6,flare:2,fine:1.7,stern:.36},ram:1,...peace},k=>{
  const L=129,d=5.6
  k.gun(L*.09,0,9.6,0,'q4');k.gun(L*.9,0,6.4,180,'q4');for(const x of [L*.36,L*.62])k.gun(x,5.4,6,90,'q3')
  storeys(k,[[8.6,2.4,L*.24,L*.31,3,0,1],[11,2.3,L*.242,L*.295,2.6,1,2]]);k.house(d,2.3,L*.31,L*.72,3.2,{nose:.4,tail:2});k.slab(7.9,L*.31,L*.725,4,{nose:.4,tail:2})
  for(const f of [.365,.425,.5,.56])k.funnel(L*f,2.8,2.6,20.6,{base:7.9,rake:.7,cap:.4});for(const x of [L*.42,L*.52,L*.66])k.davits(x,6.6,7.6,7.4);k.lamp(L*.33,2.6,13.6,7.9)
  k.tripod(L*.32,8.6,20,34,{spread:0,yards:[[26,4]],stages:[[20,1.2]],rake:.8});k.tripod(L*.71,7.9,19,33,{spread:0,yards:[[25,3.6]],stages:[[17,1.2]],rake:.8});crowd(k,7.9,2.4,L*.38,L*.68)
})
Object.assign(cruiserGuns,{u8a:[5.8,5.2,2.4,2,7.4,.28,135],u10a:[7.6,6.6,2.7,2,8.8,.34,135],u8o:[2.8,3,2.4,1,7,.26,120]})
export const cruisers={cleveland43:cleveland(),baltimore43:cleveland({L:205.3,B:21.6,s:1.1,heavy:1}),brooklyn43:brooklyn(),stlouis43:brooklyn(1),northampton42:northampton(),northampton45:northampton(1),portland43:northampton(1,{L:185.9}),
  neworleans43:orleans,pensacola43:pensacola,atlanta42:atlanta(),oakland43:atlanta(1),omaha,pittsburgh,seattle,stlouis05,newyork93,brooklyn96,columbia94:raider([.36,.43,.5,.57]),minneapolis94:raider([.42,.55]),denver04,chester08}
