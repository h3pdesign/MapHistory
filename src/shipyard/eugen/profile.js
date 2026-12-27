// All that stands above the deck of the Prinz Eugen, seen from starboard and traced on sheet 1 (longitudinal section) of the yard's plans of 1937.
// Later than the plan and after photographs: the sloping cap of the funnel.
import {tracer} from '../steel/profile.js'
import {german} from '../steel/german.js'

const heavy={l:[-5.4,-4.2,-.8,3,3.5],h:[3.2,1.6],r:3.25,tube:[[3.1,0],[5.1,.66],[7.4,.52],[11.3,.36]],z:.87}
export const profile=kit=>{
  const p=tracer({x:53.74,k:19.6,base:877.5},kit),g=german(p),out=[],add=(...x)=>out.push(...x),low={f:p.pale,w:.4},H='house'
  const slab=(id,l,t=4)=>{const n=l.length;return p.wall(id,[...l,...Array.from({length:n/2},(_,i)=>[l[n-2-2*i],l[n-1-2*i]+t]).flat()],low)}
  const louvre=(x,y,x2,y2)=>[p.shape('ducts',[x,y,x2,y2],p.dim),p.lines('ducts',Array.from({length:Math.floor((y2-y)/3.5)},(_,i)=>[x-2,y+2+i*3.5,x2+2,y+2+i*3.5]),{w:.45,c:p.pale})]
  const deck=(id,l)=>[slab(id,l),p.rail('rails',l)]
  const tubes=(x,x2,s)=>[p.rod('tubes',[x,612,x2,612],.55,p.steel),p.rod('tubes',[x,606,x2,606],.55,p.steel),p.wall('tubes',[s-14,590,s+12,618]),p.shape('tubes',[s-22,616,s+22,623],p.dim)]
  const jib=(x,y,x2,y2,rope)=>[p.lattice('crane',[x-3,y,x2-5,y2],[x+4,y,x2+5,y2],16,.16),p.lines('crane',[[x,y,851,514],...rope?[[x,y,x,y+50]]:[]],{w:.4}),p.ball('crane',x,y,.32)]

  /* ---- mainmast, after conning position, hangar ---- */
  add(p.wall('masts',[517,212,524,212,524,600,517,600],{f:p.dim,w:.4}),p.shape('masts',[515,211,526,219],p.dim),p.lines('aerials',[[524,216,552,214,573,195],[552,214,577,227],[524,345,552,342,573,322],[552,342,577,353],[573,195,1266,92],[577,227,1270,125],[573,322,1266,221],[577,353,1270,254],[1266,92,1292,102,1270,125],[1292,102,1316,101],[1266,221,1292,232,1270,254],[1292,232,1318,230]],{w:.3}))
  add(p.rod('masts',[31,406,97,527],.22),p.rod('masts',[66,467,127,527],.18))
  add(p.wall('secondCon',[192,459,372,459,372,531,192,531],{w:.6}),p.wall('secondCon',[219,449,343,459]),p.lines('secondCon',[[192,484,372,486],[243,484,243,529]]),g.finder(284,406,343,441,449),p.wall('platforms',[131,470,160,470,160,465,191,465,191,491,160,491,160,496,131,496]),p.shape('searchlights',[171,456,180,465],p.dim),louvre(243,501,280,527),p.rail('rails',[280,531,370,531]))
  add(p.wall(H,[89,529,483,578]),p.wall('platforms',[400,510,483,510,505,548,496,556,483,534,400,534]),slab('platforms',[89,527,483,531]),p.rail('rails',[89,527,117,528]),p.ports(H,552,[110,140,170,300,330,405,435]),p.doors(H,[[266,573],[215,573]]),g.gun37(186,529,-1),g.gun37(428,530,-1),p.ladder(H,507,575,486,535))
  add(p.wall('hangar',[669,521,748,580]),louvre(655,528,668,550),p.wall('hangar',[748,531,1010,580],{dark:.06}),p.wall('catapult',[533,497,806,498,806,503,796,504,791,512,538,513],{f:p.pale}),p.wall('catapult',[782,516,1055,515,1055,520,1045,521,1041,529,786,531],{f:p.pale}),p.lines('catapult',Array.from({length:16},(_,i)=>[[545+i*15,512,553+i*15,498],[794+i*15,530,802+i*15,517]]).flat()),kit.plane('ar196',87.9,19.75,0),kit.plane('ar196',99.1,18.85,0))
  /* ---- houses on the upper deck ---- */
  add(p.wall(H,[12,576,812,628]),p.wall(H,[812,592,885,628],{dark:.14}),p.wall(H,[885,575,1960,628]),p.ports(H,600,[60,85,110,150,170,240,265,290,320,430,455,665,690,715,770,795,1150,1180,1560,1580,1622,1660,1700,1765,1790,1880,1905]),p.doors(H,[[192,621],[620,621],[750,622],[960,622],[1060,622],[1322,620],[1519,620],[1732,620],[1858,620]]),louvre(26,580,42,596),louvre(124,580,137,596))
  add(tubes(476,650,582),tubes(1326,1500,1440))
  /* ---- funnel ---- */
  add(p.wall('funnel',[1087,344,1265,344,1265,500,1268,510,1280,521,1355,553,1402,576,1008,576,1045,543,1075,523,1084,512,1087,500],{w:.8}),p.wall('funnel',[1087,344,1265,344,1265,500,1087,500],{w:.01,round:1}),p.lines('funnel',[[1087,395,1265,395],[1087,448,1265,448],[1087,500,1265,500],[1055,540,1325,540],[1240,344,1240,512,1330,560],[1110,344,1110,512,1060,550]]))
  add(p.wall('funnel',[1084,336,1090,318,1120,308,1180,297,1240,290,1262,300,1270,336],{f:p.dark,w:.6}),p.wall('funnel',[1080,334,1272,335,1269,340,1083,340],low),p.lines('funnel',[[1097,340,1097,344],[1256,340,1256,344]],{w:.6}))
  add(p.shape('platforms',[1045,404,1094,404,1094,427],p.dim),g.gun37(1072,401,-1),g.gun37(1129,401,-1),g.lamp(1201,369,.98),deck('platforms',[1041,402,1241,402]),p.shape('platforms',[1260,441,1300,441,1260,459],p.dim),g.lamp(1270,407,.98),deck('platforms',[1233,439,1307,439]))
  /* ---- foremast and tower ---- */
  add(p.wall('masts',[1318,26,1322,26,1323,98,1327,98,1327,340,1322,340,1322,98,1318,98],{f:p.dim,w:.35}),p.shape('masts',[1317,75,1327,79],p.dim),p.wall('masts',[1328,226,1335,440],{f:p.dim,w:.35}),p.shape('masts',[1318,336,1337,336,1334,344,1326,344],p.dim))
  add(p.wall('tower',[1390,237,1426,576],{w:.7,round:1}),p.wall('tower',[1377,198,1447,212]),g.finder(1379,148,1437,198),p.wall('tower',[1345,210,1461,236]),p.windows('tower',1378,1446,200,208,9),slab('tower',[1317,235,1461,236],3),p.shape('tower',[1365,239,1390,239,1390,256],p.dim),p.shape('tower',[1426,239,1447,239,1426,256],p.dim),p.ports('tower',275,[1402]),p.ports('tower',315,[1408]))
  add(p.wall('tower',[1450,300,1472,342]),p.windows('tower',1451,1470,305,315,2),p.shape('searchlights',[1468,250,1462,258,1460,265,1462,273,1468,280]),p.wall('searchlights',[1468,247,1487,281],low),p.shape('searchlights',[1470,281,1478,296],p.dim),deck('platforms',[1411,296,1506,297]))
  add(p.wall('tower',[1369,342,1492,440],{w:.65}),p.lines('tower',[[1369,390,1492,390]]),p.windows('tower',1373,1385,355,368,1),p.windows('tower',1471,1483,355,368,1),p.doors('tower',[[1378,436],[1463,436]]),p.ports('tower',405,[1400,1425]),p.rail('rails',[1369,342,1450,342]),p.ladder('tower',1488,437,1488,345))
  add(deck('platforms',[1492,360,1544,360]),p.ball('searchlights',1519,332,.35),deck('platforms',[1492,410,1538,410]),p.shape('bridge',[1514,374,1524,374,1524,384,1529,395,1524,410,1512,410,1508,395,1514,384],p.dim),p.wall('tower',[1492,412,1538,438],low),slab('platforms',[1327,437,1538,438]),p.shape('platforms',[1327,441,1390,441,1390,462],p.dim),p.rail('rails',[1327,437,1369,437]))
  add(p.wall('tower',[1390,441,1464,576],{round:1}),p.ladder('tower',1433,485,1408,441),p.doors('tower',[[1470,481]]))
  /* ---- bridge ---- */
  add(p.wall('bridge',[1464,487,1816,533]),p.wall('bridge',[1464,452,1569,487],{dark:.1}),p.wall('bridge',[1403,533,1816,577]),p.ports('bridge',508,[1480,1510,1540]),p.ports('bridge',553,[1425,1455,1485,1515,1545,1625,1655,1700,1730,1760,1790]),louvre(1372,530,1404,560),louvre(1567,535,1608,554))
  add(p.wall('conning',[1595,435,1700,435,1754,441,1795,441,1795,488,1595,488],{w:.65}),p.lines('conning',[[1620,435,1620,452],[1677,436,1677,452],[1700,435,1700,453]]),p.shape('conning',[1708,446,1718,449],p.dark),p.shape('conning',[1735,447,1745,450],p.dark),g.finder(1600,392,1653,427,435),p.wall('finder',[1597,427,1656,435],{f:p.dim,w:.4}))
  add(p.wall('bridge',[1569,454,1682,452,1690,454,1755,455,1760,452,1820,451,1816,456,1816,487,1569,487],{w:.6}),p.doors('bridge',[[1690,480]]),p.windows('bridge',1762,1814,457,464,6),deck('bridge',[1456,485,1569,486]),slab('bridge',[1569,486,1816,485],3))
  add(deck('bridge',[1456,530,1538,532,1586,534,1622,531,1655,531]),slab('bridge',[1655,531,1693,534,1761,534,1816,530]),p.ball('bridge',1577,504,.35),g.gun37(1727,531,1),p.wall('bridge',[1693,510,1761,510,1816,506,1816,530,1761,534,1693,534],{w:.5}),p.lines('bridge',[[1761,510,1761,534]]),p.ladder('bridge',1846,574,1817,532),p.ladder('bridge',1487,530,1510,487),p.ladder('bridge',1480,574,1505,533))
  add(g.ball(494.5,421,2.17,576),g.ball(1435,411,2.12,486))
  /* ---- boats and cranes ---- */
  add(jib(706,271,851,570,1),g.launch(800,926,540,568),g.launch(930,1048,545,570),p.wall('boats',[985,558,1014,558,1018,574,985,574],{f:p.pale,w:.4}),p.windows('boats',986,1014,561,570,3),g.launch(845,1095,574,606),p.ports('boats',582,[1018,1038,1059],.16),g.launch(1085,1281,561,589),g.launch(1085,1281,590,618),g.davit(1133,622,532,-1,19),g.davit(1288,622,532,-1,36),jib(1163,357,851,570,1),p.rod('crane',[851,514,827,602],.28),p.rod('crane',[851,514,875,602],.28),p.wall('crane',[818,598,888,610],low),p.wall('crane',[833,608,877,622],{f:p.dim}))
  /* ---- gun deck with its lobes ---- */
  add([349,375,403,1600,1641,1683,1818].map(x=>p.rod('platforms',[x,580,x,624],.2)))
  add(g.flak(375,578,-1),g.flak(735,578,-1),g.flak(1639,578,1),g.gun37(1871,573,1),deck('platforms',[17,574,295,575,319,580,431,580,472,577,538,577,564,573,655,573,671,579,812,579]),deck('platforms',[1331,574,1478,576,1558,574,1585,579,1695,580,1724,575,1848,574,1950,574]),p.rail('rails',[885,575,1005,575]))
  /* ---- turrets and gear on deck ---- */
  add(p.ladder('rails',1965,622,1950,576),g.turret(-36,549,-1,630,heavy),g.turret(2014,549,1,630,heavy),g.turret(-246,602,-1,630,heavy),g.turret(2221,602,1,630,heavy))
  add(g.capstan(-551,622),g.capstan(2459,612),g.bollards([-838,621],[-150,622],[2045,622],[2640,601],[2750,597]),p.shape('rails',[-770,606,-732,620],p.pale),p.shape('rails',[-725,609,-711,620],p.dim),p.shape('rails',[2606,599,2618,609],p.dim))
  return out
}
