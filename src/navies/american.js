// Classes of warships that fought in none of the 3D battles: United States. Fields as in ../steelClasses.js and ../capitalClasses.js, see ../sovietClasses.js for an example.
// Only the stand and the build of the register load this file.
// Most are measured on the Navy's own booklets of general plans (public domain, archive.org, see docs/ships.md). `on` turns a place on such a sheet into the share of the length
// from the bow: length, then where the bow and the stern stand on the sheet in pixels. Classes without `on` follow published sizes and photographs.
import {classOf,enrol} from '../steelShip.js'
import {carrier,storeys,withTower} from '../steelTowers.js'
import {baskets} from '../unbuiltClasses.js'
const at=(base,more)=>({...base,...more}),on=(bow,stern)=>x=>Math.round((bow-x)/(bow-stern)*1e4)/1e4
const both=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])
/** What stood on the American ships from 1941 on, laid over the lists of a class: radar nets, whip aerials, life rafts, fire-control radar and light guns on the bridge. Places in metres from the first mast.
 * net: height of the middle and half breadth of the large search radar, more: further nets [x, height, half breadth], rafts: [from, to, off the middle line, height], whips: [x, off the middle line, foot, length], nests: [x, off the middle line, height] */
const fitted=(c,{net,more=[],rafts=[],whips=[],nests=[]})=>{
  const f=x=>c.masts[0][0]+x/c.L,struts=[],drums=[],guns=[]
  for(const [x,y,w] of [...net?[[-1.1,...net]]:[],...more]){
    for(let i=0;i<=4;i++){const q=w*i/4;struts.push([[f(x),q,y-w*.94],[f(x),q,y+w*.94],i%4?.035:.08]);for(const s of i?[1,-1]:[0])struts.push([[f(x),0,y+s*q*.94],[f(x),w,y+s*q*.94],i%4?.035:.08])}
    struts.push([[f(x),w*.5,y-w*.5],[f(x+.9),.05,y-w*.5],.07],[[f(x),w*.5,y+w*.5],[f(x+.9),.05,y],.07],[[f(x-.9),0,y],[f(x),0,y],.09],[[f(x-1),0,y-.3],[f(x-1),0,y+.3],.2])
    drums.push([f(x+.5),0,y-w*.94-.7,y-w*.94,.5,.5])
  }
  for(const [a,b,z,y] of rafts)for(let x=a;x<=b-2;x+=3){for(const [u,v] of [[[x,y],[x+2.2,y]],[[x+2.2,y],[x+2.2,y+.9]],[[x+2.2,y+.9],[x,y+.9]],[[x,y+.9],[x,y]]])struts.push([[f(u[0]),z,u[1]],[f(v[0]),z,v[1]],.13]);for(const q of [.5,1.1,1.7])struts.push([[f(x+q),z,y],[f(x+q),z,y+.9],.03])}
  for(const [x,z,y,h] of whips){struts.push([[f(x),z,y],[f(x),z*1.06,y+h],.07,.025]);drums.push([f(x),z,y,y+.5,.16,.16])}
  for(const [x,z,y] of nests){drums.push([f(x),z,y,y+1.1,1.25,1.25,'open']);for(const s of z?[1,-1]:[1])guns.push([f(x),s*z+(c.island||0),y+.1,s*90,'q28'])}
  return {...c,struts:[...c.struts||[],...struts],drums:[...c.drums||[],...drums],guns:[...c.guns,...guns]}
}
/** Heavy turrets on the middle line: [place, height] forward and aft. */
const line=(type,fore,aft)=>[...fore.map(([f,h])=>[f,0,h,0,type]),...aft.map(([f,h])=>[f,0,h,180,type])]
const tower=(c,at,foot,top,n,l,w,more)=>withTower(c,storeys(c.L,{at,foot,top,n,l,w,...more}))
const navy={grey:[.075,.1,.135],hull:[.055,.08,.115],deck:[.05,.07,.09],flight:[.075,.1,.125]},sea={...navy,grey:[.13,.165,.2],hull:[.07,.1,.14]},pre={...sea,grey:[.2,.22,.235],hull:[.18,.2,.215],deck:[.3,.22,.14]}
const parade={grey:[.52,.34,.13],hull:[.74,.74,.7],funnel:[.52,.34,.13],deck:[.36,.27,.17]} // white and buff, as in peace until 1908

// Battleships of the First World War with two basket masts
let x=on(4455,185)
const southcarolina=baskets({L:138.2,B:24.5,paint:pre,ram:1,deck:[[0,6.3],[x(1490),3.8]],guns:line('u12a',[[.22,6.9],[.302,9.2]],[[.737,7.1],[.822,4.4]]),funnels:[[x(2510),3.2,3.2,22.8],[x(2037),3.2,3.2,22.8]],
  houses:[[x(2800),x(1560),19,6.3,2.4],[x(2760),x(1600),15,8.7,2.4]],bridge:[x(2790),13.4,1],battery:[[x(2650),x(1800),4,7.2,'q3'],[x(2620),x(1760),2,9.6,'q3']],boats:[x(2420),x(2060),11.4],cranes:[[x(2280),1],[x(2280),-1]]},[x(2760),11,35.4,2.9,1.6,6],[x(1580),11,35.4,2.9,1.6,6])
x=on(5115,400)
const delaware=baskets({L:158.2,B:26,paint:pre,ram:1,deck:[[0,8],[x(3590),6.4]],guns:line('u12a',[[.168,8.5],[.272,11.2]],[[.605,9.2],[.845,6.9]]).concat([[.77,0,6.9,0,'u12a']]),funnels:[[x(3230),4.4,4.2,23.2],[x(2640),4.4,4.2,23.4]],
  houses:[[x(3600),x(3290),14,8,3],[x(3290),x(2430),11,6.4,2.8]],bridge:[x(3510),14.4,1],battery:[[x(3560),x(2400),6,4.7,'c6']],boats:[x(3300),x(2520),9.4],cranes:[[x(2900),1],[x(2900),-1]]},[x(3435),12.5,37.4,3,1.9,15],[x(2860),6.4,37.4,3.5,1.9,15])
x=on(4170,160)
const florida=baskets({L:159,B:26.9,paint:pre,ram:1,deck:[[0,7.7],[x(2570),6]],guns:line('u12a',[[.195,8.3],[.285,11]],[[.577,8.9],[.842,6.4]]).concat([[.765,0,6.4,0,'u12a']]),funnels:[[x(2510),4.2,4,23.2],[x(2230),4.2,4,23.4]],
  houses:[[x(2880),x(2580),14,7.7,3],[x(2560),x(2140),10,6,2.6]],bridge:[x(2740),14.6,2],battery:[[x(2780),x(2060),5,5,'c6']],boats:[x(2560),x(1960),8.8],cranes:[[x(2230),1],[x(2230),-1]]},[x(2660),10.7,36,3,2,11],[x(2080),6.4,36,3.4,2,11])
x=on(5500,370)
const flush=[[0,1.7],[.3,.4],[.5,0],[.75,-.8],[1,-1.2]]
const wyoming=baskets({L:171.3,B:28.4,paint:pre,ram:1,sheer:flush,deck:[[0,7.6]],guns:line('u12a',[[.201,9],[.268,11.5]],[[.582,10.4],[.649,7.6],[.776,9.6],[.843,6.9]]),funnels:[[x(3465),4.3,4,23.8],[x(3090),4.3,4,23.6]],
  houses:[[x(3960),x(3640),15,7.9,3.6],[x(3630),x(2830),12,7.6,2.4]],bridge:[x(3800),15.6,2],battery:[[x(3950),x(2850),6,5.8,'c6']],boats:[x(3600),x(2880),10],cranes:[[x(3220),1],[x(3220),-1]]},[x(3720),11.5,36.6,3,2,11],[x(2925),10,36.6,3.3,2,11])
// The Arkansas as she fought in 1944, with one funnel, a tripod foremast and a catapult on the third turret
x=on(5850,690)
const arkansas=tower({L:171.3,B:32.3,paint:navy,ram:1,sheer:flush,deck:[[0,7.4]],guns:[...line('u12a',[[.201,8.8],[.268,11.3]],[[.582,9.6],[.649,7.2],[.776,9.2],[.843,6.6]]),...both([x(4180),x(3950),x(3800)],9.4,10.4,'u5o'),...both([x(3480),x(4330)],9.6,10.6,'q40'),...both([x(2300)],7,8.2,'q40')],
  funnels:[[x(3600),6.8,5,22.6]],masts:[[x(3990),47,'t',30],[x(2190),32,'t',19]],houses:[[x(4320),x(2880),16,7.4,3],[x(4260),x(3500),12,10.4,2.8],[x(2960),x(2810),6,10.4,8]],battery:[[x(4300),x(3750),3,5.4,'c6']],catapult:[.582,13.4],boats:[x(3400),x(3050),10.8],cranes:[[x(3560),1],[x(3560),-1]]},x(4110),13.2,21,3,10,9.4,{left:.8,arm:2})
// The Idaho as rebuilt until 1944: a block of bridges in place of the baskets
x=on(4080,125)
const idaho=tower({L:190.2,B:32.5,paint:navy,clipper:3,rise:[1.2,.2],deck:[[0,7.8],[x(1735),5.8]],guns:[...line('u14',[[x(3060),8.2],[x(2790),11]],[[.715,9.6],[.795,6.4]]),...both([x(2310),x(2160),x(2010),x(1860)],12.6,11.2,'u5'),...both([x(2500),x(1920)],9.6,13.6,'q40'),...both([x(1790)],13.4,8.6,'q40')],
  funnels:[[x(2100),6.4,5,25.6]],masts:[[x(2230),39.6,'p',33],[x(1755),33,'p',24]],houses:[[x(2700),x(1735),24,7.8,3],[x(2560),x(1720),13,10.8,2.8],[x(1740),x(1560),8,13.6,7]],cranes:[[.985,0]]},x(2400),13.6,26.6,5,12,10.4,{left:.72,arm:3.4,over:.9})
// The older battleships, still at sea in 1917: a turret at each end, eight inch guns in pairs along the sides
const indiana95={L:106.9,B:21.1,paint:parade,ram:1,deck:[[0,3.6]],guns:[...line('u13',[[.225,5.2]],[[.755,5.2]]),[.345,7.4,9.2,20,'u8s'],[.345,-7.4,9.2,-20,'u8s'],[.63,7.4,9.2,160,'u8s'],[.63,-7.4,9.2,-160,'u8s']],funnels:[[.43,4,4,22],[.55,4,4,22]],masts:[[.355,36,'h',19]],
  houses:[[.3,.68,17,3.6,3],[.32,.66,9,6.6,2.6]],bridge:[.335,12,1],battery:[[.42,.56,2,4.4,'c6'],[.4,.6,4,7.4,'q3']],boats:[.44,.6,11],cranes:[[.49,1],[.49,-1]]}
const iowa97=at(indiana95,{L:110.5,B:22,deck:[[0,6],[.66,3.7]],guns:[[.22,0,7.4,0,'u12p'],[.765,0,5.2,180,'u12p'],[.35,7.6,9,20,'u8s'],[.35,-7.6,9,-20,'u8s'],[.62,7.6,9,160,'u8s'],[.62,-7.6,9,-160,'u8s']],funnels:[[.425,3.8,3.8,30],[.55,3.8,3.8,30]],masts:[[.33,37,'h',20]],
  houses:[[.29,.66,15,6,2.8],[.31,.64,8,8.8,2.4]],bridge:[.315,12.6,1]})
const kearsarge=at(indiana95,{L:114.4,B:22,deck:[[0,4.4]],guns:[...line('u13',[[.215,5.8]],[[.785,5.8]]),...line('u8s',[[.205,8.8]],[[.795,8.8]])],funnels:[[.44,4,4,27],[.56,4,4,27]],masts:[[.33,37,'h',19],[.68,37,'h',19]],
  houses:[[.29,.71,17,4.4,2.8],[.31,.69,9,7.2,2.6]],bridge:[.315,12.4,1],battery:[[.34,.66,7,5.4,'q4'],[.38,.62,4,8,'q3']]})
const illinois=at(kearsarge,{L:114.4,deck:[[0,6.4],[.68,4]],guns:line('u13',[[.215,7.6]],[[.785,5.4]]),funnels:[[.46,3.6,3.4,28,-4.4],[.46,3.6,3.4,28,4.4]],houses:[[.28,.68,16,6.4,2.8],[.3,.67,9,9.2,2.4]],bridge:[.305,13.6,1],battery:[[.34,.64,5,4.6,'c6'],[.38,.6,2,7.4,'c6'],[.38,.62,4,10,'q3']],boats:[.5,.62,12.4]})
const maine02=at(illinois,{L:120,guns:line('u12p',[[.21,7.6]],[[.79,5.4]]),funnels:[.37,.46,.55].map(f=>[f,3.8,3.8,28]),masts:[[.31,38,'h',20],[.68,38,'h',20]],boats:[.42,.62,12.4]})
const pike={paint:pre,ram:1,L:134.5,B:23.2,deck:[[0,6.2]]}
const virginia06=baskets(at(pike,{guns:[...line('u12p',[[.2,7]],[[.8,7]]),...line('u8s',[[.193,10]],[[.807,10]]),[.375,8.6,9.4,60,'u8s'],[.375,-8.6,9.4,-60,'u8s'],[.625,8.6,9.4,120,'u8s'],[.625,-8.6,9.4,-120,'u8s']],funnels:[.4,.5,.6].map(f=>[f,3.6,3.6,25]),
  houses:[[.27,.73,18,6.2,2.8],[.29,.71,10,9,2.4]],bridge:[.305,13.6,1],battery:[[.34,.66,6,4.6,'c6'],[.36,.64,5,7.4,'q3']],boats:[.42,.6,12],cranes:[[.55,1],[.55,-1]]}),[.315,11.4,33,2.9,1.6,12],[.69,11.4,33,2.9,1.6,12])
const connecticut06=baskets(at(pike,{L:139.1,B:23.4,guns:[...line('u12p',[[.2,7]],[[.8,7]]),[.33,8.4,9.6,30,'u8s'],[.33,-8.4,9.6,-30,'u8s'],[.67,8.4,9.6,150,'u8s'],[.67,-8.4,9.6,-150,'u8s']],funnels:[.42,.5,.58].map(f=>[f,3.6,3.6,25]),
  houses:[[.27,.73,19,6.2,2.8],[.29,.71,10,9,2.4]],bridge:[.3,13.6,1],battery:[[.36,.64,6,4.6,'c6'],[.38,.62,5,7.4,'q3']],boats:[.42,.6,12],cranes:[[.545,1],[.545,-1]]}),[.315,11.4,34,2.9,1.6,12],[.685,11.4,34,2.9,1.6,12])

// Carriers: one long island on starboard with a tower at its head
const flat=(c,at,foot,top,n,l,w,arm)=>at===null?c:carrier(at===undefined?c:withTower(c,storeys(c.L,{at,foot,top,n,l,w,left:.84,over:.7,arm}))),wing=['f4f','sbd','tbf']
// The Langley of 1922: a collier with a deck on girders and two funnels that swing outboard, on port
const girders=(L,from,to,y,high,w,step=11)=>Array.from({length:Math.round((to-from)*L/step)+1},(_,i,k=Math.round((to-from)*L/step))=>from+(to-from)*i/k).flatMap((f,i,all)=>[[[f,w,y],[f,w*.96,high],.32,.28],...i?[[[all[i-1],w,y],[f,w*.96,high],.13,.13],[[all[i-1],w*.96,high-.4],[f,w*.96,high-.4],.2,.2]]:[]])
const langley22=flat({L:165.2,B:19.9,paint:{...pre,flight:[.34,.27,.17]},island:0,rise:[1.4,.4],deck:[[0,8.4],[.13,6.4],[.72,8.4]],flight:{wing:['biplane'],from:.005,to:.99,high:16.6,wide:19.8,us:1,hangar:[.4,.41],lifts:[.425]},guns:both([.09,.93],6.4,9,'u5'),
  houses:[[.05,.12,9,8.4,2.6],[.075,.1,15,11,2.4],[.73,.95,12,8.4,3]],bridge:undefined,funnels:[[.645,2,2,19,-12],[.706,2,2,19,-12]],masts:[],struts:girders(165.2,.14,.71,6.4,15.6,8.8),boats:[.76,.88,11.6]},null)
x=on(6650,280)
const ranger=flat({open:1,L:234.4,B:24.4,paint:sea,rise:[1,.2],clipper:3.4,deck:[[0,12.6],[.07,9.4]],island:13,flight:{wing,from:x(6480),to:x(400),high:17.1,wide:26.2,us:1,hangar:[.2,.95],lifts:[x(4140),x(3230),x(710)]},
  guns:[...both([.06,.1,.905,.945],11.6,14.4,'u5'),[x(3560),13,18,0,'q28'],[x(3010),13,18,180,'q28']],houses:[[x(3520),x(3050),4.6,17.1,3.2]],bridge:[x(3440),23,1],masts:[[x(3270),44,'t',33]],
  funnels:[1620,1840,2050].flatMap(p=>[[x(p),2.6,2.6,22,1.4],[x(p),2.6,2.6,22,-27.4]])},x(3440),20.3,26,2,10,4.4,1.8)
x=on(6620,800)
const wasp40=flat({open:1,L:225.9,B:24.6,paint:sea,rise:[1.4,.3],clipper:5,deck:[[0,10.6]],island:13.4,flight:{wing,from:.02,to:.985,high:16.9,wide:29,us:1,hangar:[.14,.93],lifts:[x(3985),x(1425)]},
  guns:[...both([.09,.13,.87,.91],12.4,13.8,'u5'),[x(4460),14,17.4,0,'q28'],[x(4300),14,19.9,0,'q28'],[x(3080),14,19.9,180,'q28'],[x(2990),14,17.4,180,'q28']],houses:[[x(4290),x(3110),5.4,16.9,2.8],[x(4160),x(3210),5.4,19.7,2.6]],bridge:[x(4110),24,1],
  funnels:[[x(3560),7.4,4.6,34.6]],masts:[[x(3820),43.5,'t',36.6],[x(3425),43,'p',0]],finders:[[x(3295),26.4,2.6,1.6,0,1.3]],drums:[[x(3295),0,22.3,26.4,1,1]],boats:undefined},x(4080),22.3,29,2,9,5.4,1.6)
// Escort carriers built on the hulls of tankers and cargo ships
x=on(5660,440)
const sangamon=flat({L:168.7,B:22.9,paint:navy,rise:[2.4,.3],clipper:4,deck:[[0,7.6],[.09,5.8]],island:12.8,flight:{wing:['f6f','tbf'],from:x(5440),to:x(690),high:13.2,wide:26,us:1,hangar:[.12,.93],lifts:[.27,.73],trunks:[[x(1250),2,-13],[x(1350),2,-13],[x(1250),2,13],[x(1350),2,13]]},
  guns:[...both([x(900)],9.6,8.2,'u5'),...both([.09,.2,.46,.62,.8],12.6,11,'q40')],houses:[[x(4350),x(4060),3.8,13.2,2.6]],bridge:[x(4240),20,1],funnels:[],masts:[[x(4180),32.8,'p',23.4]],boats:undefined,cranes:undefined},x(4230),13.2,20.6,3,7.6,3.8,1)
const commencement=at(sangamon,{L:169.9,B:22.9})
const charger=flat({open:0,L:150,B:21.2,paint:navy,rise:[2.6,.6],clipper:3.4,deck:[[0,9.2]],island:11,flight:{wing:['f4f','tbf'],from:.075,to:.945,high:17,wide:23.8,us:1,hangar:[.3,.93],lifts:[.78]},
  guns:[[.972,0,9.8,180,'u5'],...both([.09],7,12.4,'q3'),...both([.3,.6,.85],12,14.6,'q40')],houses:[[.235,.302,3.8,17,3]],bridge:[.26,23,1],funnels:[],masts:[[.295,38,'p',31]]},.26,17,24,3,7,3.8,1)
const bogue=flat({open:0,L:151.1,B:21.2,paint:navy,rise:[2.6,.6],clipper:3.6,deck:[[0,8.8]],island:11.2,flight:{wing:['f4f','tbf'],from:.06,to:.945,high:16.4,wide:24.4,us:1,hangar:[.15,.93],lifts:[.21,.8],trunks:[[.63,2,-12],[.63,2,12]]},
  guns:[...both([.95],7,9.8,'u5'),...both([.12,.34,.56,.88],12,14,'q40')],houses:[[.29,.36,3.8,16.4,3]],bridge:[.315,22.6,1],funnels:[],masts:[[.35,37,'p',30]]},.315,16.4,24,3,7.2,3.8,1)
const longisland=flat({open:0,L:150,B:21.2,paint:sea,rise:[2.6,.6],clipper:3.4,deck:[[0,8.8]],island:0,flight:{wing:['f4f','sbd'],from:.09,to:.955,high:15.6,wide:21.4,us:1,hangar:[.5,.94],lifts:[.83]},struts:girders(150,.15,.48,8.8,14.8,8.8),
  guns:[[.975,0,9.6,180,'u5'],[.03,0,9.8,0,'q3']],houses:[[.12,.15,13,8.8,3.8]],bridge:undefined,funnels:[[.66,1.8,1.8,14.4,11.4],[.66,1.8,1.8,14.4,-11.4]],masts:[]})
// Training carriers on the Great Lakes, two paddle steamers
const wolverine=flat({open:0,L:152.4,B:17.8,paint:sea,rise:[.6,.4],deck:[[0,3.4]],island:12.2,flight:{wing:['f4f','sbd'],from:-.02,to:1.06,high:7.9,wide:29.9,us:1,hangar:[.06,.95]},guns:[],
  houses:[[.29,.44,5,7.9,2.6],[.3,.345,5.4,10.5,2.6]],bridge:[.315,14.4,1],funnels:[.355,.377,.398,.42].map(f=>[f,1.9,1.9,17.4]),masts:[[.335,30,'t',21]],boats:undefined},null)
const sable=at(wolverine,{L:163.1,B:17.7,funnels:[.37,.41].map(f=>[f,2.8,2.4,18])})
// The Midway of 1945: the Essex grown larger, her heavy guns single along the edges of the deck
const midway45=flat({open:1,L:295,B:34.4,paint:navy,rise:[1.6,.3],clipper:6.6,deck:[[0,11.6]],island:16.4,flight:{wing:['f6f','sb2c','tbf'],from:.012,to:.965,high:18.4,wide:34.4,us:1,hangar:[.12,.92],lifts:[.15,.8]},
  guns:[...both([.13,.17,.21,.25,.7,.74,.78,.82],16,14.4,'u5'),...both([.06,.29,.33,.6,.66,.88,.94],14,14.4,'q40'),[.36,16.4,20.4,0,'q40'],[.555,16.4,20.4,180,'q40']],houses:[[.38,.54,6.4,18.4,3.2],[.45,.53,6.2,21.6,7]],bridge:[.41,31,1],funnels:[[.488,17,6,36]],masts:[[.44,52,'p',38]]},.412,21.6,34,4,16,7,2.2)

// What radar and light guns each carried from 1941 on
const outfit={
  // Classes of the 3D battles, richer in the register
  essex:[classOf('essex'),{net:[43.4,2.7],more:[[-9.8,37.4,1.1]],rafts:[[-18,-4,3.1,20.3],[3,20,3.3,24]],whips:[[2,2.8,30.3,8],[19,2.6,30.3,8],[-13,2.2,21.3,7]],nests:[]}],
  yorktown:[classOf('yorktown'),{net:[41.4,2.6],rafts:[[-21,-13,2.9,19.4],[4,28,3.1,24]],whips:[[4,2.6,30,8],[29,2.4,30,8],[-19,2,20.4,7]]}],
  independence:[classOf('independence'),{net:[33,2.2],rafts:[[-9,-4,1.9,18]],whips:[[-8,1.5,23,7],[1.5,1.4,15.8,10]]}],
  casablanca:[classOf('casablanca'),{net:[31,2.2],rafts:[[-7,-2,1.9,16]],whips:[[-6,1.5,21,7],[1.5,1.4,13.6,10]]}],
  southdakota:[classOf('southdakota'),{net:[40,1.8],rafts:[[-24,-12,8.1,15.4],[4,16,8.1,15.4]],whips:[[8,4,16.4,9],[14,4,16.4,9]],nests:[[12,6,16.4],[17,6,16.4]]}],
  northcarolina:[classOf('northcarolina'),{net:[40,1.8],rafts:[[-36,-24,7.6,15.4],[-14,-5,7.6,15.4]],whips:[[2,4,16.4,9],[9,4,16.4,9]],nests:[[-10,5.4,16.4],[3,5.6,16.4]]}],
  alaska:[classOf('alaska'),{net:[41.6,2],more:[[37.1,34.4,1.4]],rafts:[[-10,2,6.1,15.6],[26,41,6.1,15.6]],whips:[[30,3,16.8,9],[46,3,16.8,9]],nests:[[27,4,16.8],[33,4,16.8]]}],
  ranger:[ranger,{net:[42,2],rafts:[[4,13,2.4,19.3]],whips:[[6,-1.6,20.3,8],[11,1.6,20.3,7]],nests:[[8,0,20.3]]}],
  wasp40:[wasp40,{net:[41.4,2],rafts:[[-9,10,2.8,19]],whips:[[-4,1.8,22.5,8],[6,2,22.5,7]]}],
  midway45:[midway45,{net:[45,2.7],more:[[-9,39.2,1.2]],rafts:[[-17,12,3.3,20.5],[4,22,3.2,24.2],[4,22,3.2,26]],whips:[[5,3,28.6,9],[24,2.6,28.6,8],[-14,2.6,21.6,7]],nests:[[25.4,0,21.6]]}],
  bogue:[bogue,{net:[33.4,1.9],rafts:[[-7.5,-1,2,18.6]],whips:[[-6,1.7,24,7],[0,1.6,16.4,9]]}],
  charger:[charger,{net:[34.4,1.9],rafts:[[-7,0,2,19.2]],whips:[[-6,1.7,24,7],[1.4,1.6,17,9]]}],
  sangamon:[sangamon,{net:[27.4,1.9],rafts:[[-5,2,2,15.2]],whips:[[-5,1.7,20.6,7],[4,1.6,13.2,9]]}],
  commencement:[commencement,{net:[27.4,2.3],more:[[-3,23,1.1]],rafts:[[-5,2,2,15.2]],whips:[[-5,1.7,20.6,7],[4,1.6,13.2,9]]}],
  arkansas:[arkansas,{net:[40.5,1.8],rafts:[[2,20,5.7,11.6]],whips:[[14,3,13.2,8]],nests:[[19,3.8,13.2],[24,3.8,13.2]]}],
  idaho:[idaho,{net:[36.8,2],more:[[24.4,29.6,1.4]],rafts:[[4,18,6.7,11.6]],whips:[[9,4,13.6,8],[20,4,13.6,7]],nests:[[12,4.6,13.6],[17,4.6,13.6]]}]
}
enrol({southcarolina,delaware,florida,wyoming,arkansas,idaho,indiana95,iowa97,kearsarge,illinois,maine02,virginia06,connecticut06,langley22,ranger,wasp40,sangamon,commencement,charger,bogue,longisland,wolverine,sable,midway45,...Object.fromEntries(Object.entries(outfit).map(([name,[c,more]])=>[name,fitted(c,more)]))},
  {u12a:[10.4,8.4,2.9,2,11.4,.4,140],u12p:[9,7.8,2.9,2,8.2,.4,135],u13:[8.8,7.8,3,2,7.2,.44,135],u8s:[5.4,4.8,2.3,2,6.4,.26,135]},['essex','yorktown','independence','casablanca','southdakota','northcarolina','alaska','arkansas','idaho','ranger','wasp40','sangamon','commencement','charger','bogue','longisland','midway45'])
