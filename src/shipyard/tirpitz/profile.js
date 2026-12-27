// All that stands above the deck of the Tirpitz, seen from starboard and traced on sheet 16 (longitudinal section) of the yard's plans of 1939.
// The height of the mainmast and the places of the boats come from sheets 18 and 15. Later than the plan and after photographs: the cap of the
// funnel and the mattress aerials of the radar.
import {tracer} from '../steel/profile.js'
import {german} from '../steel/german.js'

export const profile=(kit,{plane=true}={})=>{
  const p=tracer({x:-5.75,k:58.37,base:3057.6,skew:.0017},kit),g=german(p),{turret38,single,drum,beam}=g,out=[],add=(...x)=>out.push(...x),low={f:p.pale,w:.4},H='house'
  const slab=(id,x,x2,y,t=12)=>p.wall(id,[x,y,x2,y+t],low),row=(from,to,step)=>Array.from({length:Math.floor((to-from)/step)+1},(_,i)=>from+i*step)
  /* ---- masts ---- */
  add(p.rod('masts',[6200,1690,6472,720],.5),p.wall('masts',[6478,-224,6490,-224,6494,540,6502,545,6502,2036,6466,2036,6466,545,6474,540],{f:p.dim,w:.4}),p.shape('masts',[6460,700,6506,712],p.dim),p.shape('masts',[6440,790,6506,800],p.dim),p.rod('masts',[6460,-88,6508,-88],.2),p.rod('masts',[6448,250,6520,250],.2),p.wall('masts',[8483,181,8499,181,8501,597,8481,597],{f:p.dim,w:.4}))
  /* ---- superstructure deck over its whole length ---- */
  add(p.wall(H,[4600,2018,7060,2180]),p.wall(H,[7140,2036,10714,2180]),p.wall(H,[6100,2030,7060,2180],{dark:.08}),p.ports(H,2090,[...row(4900,6000,150),...row(6560,7000,140),...row(7600,8000,135),...row(8450,9000,140),...row(9500,10250,140)],.17),p.doors(H,[[4760,2160],[5120,2164],[5560,2168],[6640,2174],[7500,2178],[8080,2180],[8820,2180],[10240,2176]]),slab(H,4600,7060,2016),slab(H,7140,10714,2034),p.rail('rails',[4620,2016,5500,2018]),p.rail('rails',[10330,2034,10700,2034]))
  add(p.wall('catapult',[7060,1995,7118,2030],{f:p.dim}),p.wall('catapult',[7068,2030,7110,2180],low),plane?g.planeAhead(7089,1995):'')
  /* ---- after deckhouse, conning tower, hangar ---- */
  add(g.ball(4950,1715,2.14,2018),p.wall('deckhouse',[4718,1955,4920,2018]),p.wall('deckhouse',[4903,1881,6200,2018]),p.ports('deckhouse',1940,row(5120,6100,140)),p.doors('deckhouse',[[5040,2015],[5480,2016]]),slab('deckhouse',4903,6200,1879),p.rail('rails',[4920,1879,5560,1879]))
  add(p.wall('hangar',[6200,1753,6381,1753,6381,1731,6738,1731,6738,2032,6200,2032],{w:.65}),p.lines('hangar',[[6200,1880,6650,1880],[6692,1731,6692,2032],...row(6400,6640,48).map(x=>[x,1885,x,2028])]),p.ports('hangar',1810,[6440,6540]))
  add(p.wall('deckhouse',[5189,1731,6200,1881]),p.ports('deckhouse',1795,row(5270,6000,140)),p.doors('deckhouse',[[5480,1878],[5960,1878]]),slab('deckhouse',5189,6200,1729),p.wall('nightPost',[5591,1663,5806,1731]),slab('nightPost',5591,5735,1655,8),p.wall('secondCon',[5313,1570,5634,1731],{w:.7,round:1}),row(5345,5420,70).map(x=>p.shape('secondCon',[x,1590,x+36,1602],p.dark)),p.wall('finder',[5458,1528,5627,1570],{f:p.dim,w:.4}),drum(5435,5650,1420,1528,-1,true))
  add(g.gun37(4869,2018,-1),g.gun37(5636,1881,-1),single(5219,1881,-1),p.rail('rails',[5820,1729,6000,1729]))
  add(g.ball(6110,1456,2.13,1753),g.launch(6085,6690,1655,1731))
  /* ---- funnel with its platforms and searchlights ---- */
  add(p.wall('hangar',[7667,1747,8344,2036],{w:.65}),p.lines('hangar',[[7667,1858,8344,1858],...row(7690,7730,16).map(x=>[x,1866,x,2030])]),p.ports('hangar',1800,row(7800,8220,140)))
  add(p.wall('funnel',[7318,1214,7890,1214,7892,1402,7899,1464,7924,1541,7956,1599,8008,1644,8097,1688,8230,1756,8344,1830,8344,2036,7318,2036],{w:.8}),p.wall('funnel',[7318,1214,7890,1214,7890,1600,7318,1600],{w:.01,round:1}),p.lines('funnel',[[7318,1400,7894,1400],[7318,1600,7956,1600],[7610,1214,7610,1745],[7622,1214,7622,1745],...row(1240,1720,28).map(y=>[7610,y,7622,y])]),
    p.wall('funnel',[7339,1164,7347,1116,7423,1083,7582,1054,7762,1029,7862,1025,7890,1057,7890,1161],{f:p.dark,w:.6}),p.wall('funnel',[7359,1159,7846,1157,7918,1176,7918,1192,7307,1196,7307,1180],{f:p.dim,w:.5}),p.wall('funnel',[7335,1194,7886,1213],{f:p.dim,w:.4}))
  add(p.wall('platforms',[7187,1400,7460,1468],low),p.lines('platforms',[[7187,1422,7460,1422],[7187,1445,7460,1445]]),p.shape('platforms',[7187,1468,7318,1468,7318,1505],p.dim),p.wall('platforms',[7290,1510,7450,1518],{f:p.dim}),p.shape('platforms',[7318,1518,7424,1518,7424,1550],p.dim),p.rod('platforms',[6937,1615,7303,1522],.2),p.rod('platforms',[7196,1615,7196,1556],.18),p.rod('platforms',[7075,1615,7196,1552,7303,1615],.18),p.wall('platforms',[6892,1615,7318,1634],low),p.wall('platforms',[7287,1640,7450,1647],{f:p.dim}),p.rod('boats',[7075,1634,7075,1700],.3))
  add(single(7246,1464,-1),beam(7362,1330,-1),p.wall('platforms',[7710,1310,7892,1402],low),p.lines('platforms',[[7710,1340,7892,1340],[7710,1372,7892,1372]]),p.shape('platforms',[7810,1402,7870,1402,7820,1465],p.dim),g.lamp(7801,1265,.9))
  add(g.launch(7853,8440,1668,1747))
  /* ---- crane, folded in towards the mast ---- */
  add(p.rod('crane',[7313,2036,7454,1853,7454,2133,7313,2036,7273,2133],.32),p.lattice('crane',[7300,2024,6366,1240],[7318,2042,6388,1246],15,.16),p.lines('crane',[[6384,1216,7462,1838],[6376,1250,7446,1868],[6360,1235,6360,1380],[6420,1282,6400,1380]],{w:.4}),p.ball('crane',6376,1231,.36),p.ball('crane',6376,1385,.36),p.ball('crane',7454,1853,.36),p.ball('crane',7313,2036,.26,{f:p.dim}),p.wall('crane',[7250,2133,7471,2160],low),p.wall('crane',[7300,2160,7410,2180],{f:p.dim}))
  /* ---- tower mast ---- */
  add(p.wall('tower',[8344,1595,8954,1733]),p.wall('tower',[8342,894,8719,894,8719,1453,8342,1453],{w:.7,round:1}),p.lines('tower',[[8342,1015,8719,1015],[8342,1150,8719,1150],[8342,1300,8719,1300]]),p.ports('tower',950,[8420,8560]),p.ports('tower',1085,[8420,8520,8640]),p.ports('tower',1370,[8420,8640]),p.wall('tower',[8342,1453,8954,1595]),p.ports('tower',1520,[8400,8720,8900]),slab('tower',8342,8954,1451),p.rail('rails',[8725,1451,8950,1451]))
  add(p.wall('foretop',[8351,743,8723,780]),p.windows('foretop',8380,8716,752,772,9),p.wall('foretop',[8288,796,8771,796,8771,867,8723,891,8351,891,8288,867],{w:.6}),p.wall('foretop',[8276,780,8787,780,8771,796,8288,796],low),p.wall('finder',[8412,719,8570,743],{f:p.dim,w:.4}),drum(8406,8575,597,719,1),single(8640,780,1))
  add(p.wall('platforms',[8719,944,8960,952,8960,1017,8821,1017,8719,960],{f:p.pale,w:.5}),p.lines('platforms',[[8760,975,8960,975],[8800,996,8960,996]]),beam(8894,882,1))
  add(p.wall('admiralBridge',[8281,1193,8779,1280],{w:.6}),p.wall('admiralBridge',[8641,1182,8791,1182,8779,1193,8630,1193],low),p.lines('admiralBridge',[[8520,1193,8520,1280],[8660,1193,8660,1280]]),p.windows('admiralBridge',8740,8779,1200,1222,2))
  /* ---- conning tower and the decks of the bridge ---- */
  add(p.wall('conning',[9057,1420,9505,1420,9515,1453,9602,1453,9602,1595,9057,1595],{w:.7}),p.lines('conning',[[9215,1420,9230,1453,9515,1453]]),[9110,9300,9430].map(x=>p.shape('conning',[x,1466,x+44,1478],p.dark)),drum(9086,9259,1282,1420,1))
  add(p.wall('bridge',[8344,1595,9738,1733]),p.ports('bridge',1660,row(8420,9100,136)),p.wall('bridge',[9260,1533,9692,1595],{w:.6}),p.wall('bridge',[9260,1517,9707,1517,9692,1533,9260,1533],low),p.lines('bridge',[[9400,1533,9400,1595],[9550,1533,9550,1595]]),p.wall('bridge',[9490,1641,9704,1735],{w:.6}),p.windows('bridge',9495,9700,1652,1684,6),p.wall('bridge',[9755,1641,9811,1735]),slab('bridge',8344,9738,1592),p.rail('rails',[8960,1592,9050,1592]))
  add(p.wall('bridge',[8344,1733,9807,1897]),p.ports('bridge',1815,row(8420,9760,134)),p.doors('bridge',[[8800,1894]]),slab('bridge',8344,9811,1731),p.wall('bridge',[9807,1668,10098,1691,10116,1702,10122,1724,10122,1897,9807,1897],{w:.6,dark:.05}),p.lines('bridge',[[9807,1780,10122,1790],[9900,1676,9900,1897],[10010,1684,10010,1897]]),p.wall('bridge',[8344,1897,10122,2035]),p.ports('bridge',1965,[8420,8560,...row(9000,10060,132)]),p.doors('bridge',[[8900,2032],[9700,2032]]),slab('bridge',8344,10122,1895),row(1770,1880,27).map(y=>p.rod('bridge',[8720,y,9095,y],.07)))
  add(g.ball(8587,1530,2.16,1897),g.gun37(8834,1453,1),single(8805,1595,1),g.gun37(10183,2034,1),single(10304,2178,1))
  /* ---- heavy anti-aircraft guns, 15 cm turrets, 38 cm turrets, boat on its davits ---- */
  add(g.flak(5834,2018,-1),g.flak(6687,2034,-1),g.flak(7737,2036,1),g.flak(8724,2034,1),g.twin15(6240,2119,-1,2180),g.twin15(8199,2126,1,2182),g.twin15(9296,2126,1,2182))
  add(g.launch(8580,9060,2052,2110),g.davit(8660,2182,2010,-1,1.1),g.davit(8985,2182,2010,1,1.1))
  add(single(2511,2127,-1),single(3827,2144,-1),turret38(4288,1890,-1,2160),turret38(3222,2084,-1,2146),turret38(10704,1904,1,2172),turret38(11764,2102,1,2164,false))
  add(p.shape('breakwater',[10237,2193,10260,2168,10593,2126,10582,2172],p.pale),p.shape('breakwater',[12035,2157,12060,2140,12461,2094,12450,2140],p.pale),g.capstan(2039,2132),g.capstan(12880,2132),g.bollards([1782,2119],[3585,2144],[9510,2180],[11540,2160],[11850,2158],[13655,2095]),p.rod('jack',[14963,2010,14963,1701],.12),p.rod('jack',[359,2080,240,1840],.14))
  return out
}
