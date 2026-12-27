// All that stands above the deck of the Bismarck, seen from starboard and traced on sheet 8 (longitudinal section) of the yard's plans.
// Later than the plan and after photographs: the rounded cap of the funnel, the mattress aerials of the radar and the boats.
import {area,line,many,part,ring,span} from '../../resolution/pen.js'
import {BOOT,DIM,GLASS,GUN,PALE,SIDE,bar} from '../steel/parts.js'
import {tracer} from '../steel/profile.js'
import {german} from '../steel/german.js'

const thin={w:.4}
export function upper({plane=true}={}){
  const p=tracer({x:-11.84,k:14.62,base:874,skew:.0072},{paint:{house:SIDE},ship:{}}),g=german(p),out=[],add=(...x)=>out.push(...x),low={f:PALE,w:.4}
  const slab=(id,x,x2,y,t=3)=>p.wall(id,[x,y,x2,y+t],low)
  /** A 38 cm turret over its barbette, which goes down to the row deck. */
  const turret=(x,y,s,deck,hood=true)=>{const m=p.from(x,y,s),tube=(a,b,t)=>bar(...m([a,1.45,b,1.45]),t,GUN,{w:.4});return [p.wall('barbette',[x-76,y,x+76,deck],{w:.7,round:1}),
    part('gun',tube(4.6,5.7,1.08),tube(5.7,8,.98),tube(8,11.7,.76),tube(11.7,17.9,.54)),
    part('turret',area(m([-8.8,.15,-8.8,2.4,-6.85,3.42,2.55,3.45,4.8,2.42,5.3,0,-5.2,0]),SIDE,{w:.8}),area(m([4.8,2.42,5.3,0,4.45,0,4.05,2.5]),PALE,thin),many([m([-8.8,.15,-8.8,2.4,-7.75,2.9,-6.7,1.85,-6.7,.05]),m([-6.7,1.85,1.55,1.85]),m([2.55,3.45,1.55,1.85,1.55,0]),m([1.55,1.85,4.1,1.8])],{w:.35,c:DIM}),ring(...m([.2,2.6])[0],.36,{f:PALE,w:.35}),ring(...m([.2,2.6])[0],.16,{f:GLASS,w:.3})),
    hood?part('finder',area(m([-3.6,3.3,-3.6,2,-5.1,2,-5.7,2.25,-5.9,2.65,-5.7,3.05,-5.1,3.3]),PALE,{w:.5}),ring(...m([-4.9,2.65])[0],.3,{f:GLASS,w:.35})):'']}
  const single=(x,y,s)=>{const m=p.from(x,y,s);return part('light',area(m([-.45,0,.45,0,.15,1.15,-.15,1.15]),DIM,{w:.35}),bar(...m([-.9,1.4,.5,1.4]),.2,GUN,{w:.3}),bar(...m([.5,1.42,1.9,1.42]),.09,GUN,{w:.25}))}
  /** A drum with range-finder arms seen from their end, and the mattress aerial before it. */
  const drum=(x,x2,y,y2,s,dome)=>{const m=(x+x2)/2;return [p.wall('finder',[x,y,x2,y2],{f:PALE,w:.65}),dome?p.shape('finder',[x,y,x+8,y-3,m,y-5,x2-8,y-3,x2,y]):'',p.shape('finder',[m-7,y+3,m+7,y+20],SIDE),p.ball('finder',m,y+10,.32,{f:GLASS,w:.4}),
    p.lines('radar',[...span(0,7,1).map(i=>[s>0?x2+2:x-10,y-16+i*5,s>0?x2+10:x-2,y-16+i*5]),[s>0?x2+2:x-2,y+4,s>0?x2+8:x-8,y+4]],{w:.45}),p.rod('radar',[s>0?x2+6:x-6,y-19,s>0?x2+6:x-6,y+21],.18)]}
  const beam=(x,y,s)=>part('searchlights',area(p.from(x,y,s)([-1,-.8,.35,-.8,.35,.85,-1,.85]),PALE,{w:.5}),area(p.from(x,y,s)([-1,-.7,-1.35,-.3,-1.35,.35,-1,.75]),PALE,thin),area(p.from(x,y,s)([.35,-.95,.6,-.95,.6,1,.35,1]),DIM,thin),area(p.from(x,y,s)([-1.5,.3,-.2,.12,-.2,-.05,-1.15,-.35,-.6,-1.9,.1,-2.7,-1.5,-2.7,-1.15,-1.9]),DIM,thin))
  const ribs=(x,x2,y,y2,step=6)=>p.lines('house',span(y,y2,step).map(v=>[x,v,x2,v]))

  /* ---- masts and aerials ---- */
  add(p.rod('masts',[1598,533,1665,302],.5),p.wall('masts',[1665,60,1668,60,1669,295,1670,300,1671,628,1662,628,1664,300,1665,295],{f:DIM,w:.4}),p.shape('masts',[1664,293,1671,300],DIM),p.rod('masts',[1617,257,1717,257],.18),p.wall('masts',[2166,139,2169,139,2170,276,2166,276],{f:DIM,w:.4}),p.rod('masts',[2126,209,2203,209],.18),p.wall('masts',[1429,378,1432,378,1433,476,1428,476],{f:DIM,w:.4}),p.shape('masts',[1427,377,1434,380],DIM),p.shape('masts',[1427,396,1434,399],DIM))
  add(p.lines('aerials',[[2168,148,1667,80],[2168,190,1667,146],[2168,148,3560,555],[2168,190,3360,562],[1667,80,1431,379],[1431,379,-70,560],[1667,146,1431,398],[1431,398,520,582]],{w:.28}))
  /* ---- superstructure deck over its whole length ---- */
  add(p.wall('house',[1066,619,2648,674]),p.wall('house',[1540,622,1816,674],{dark:.1}),p.ports('house',640,[...span(1130,1530,40),...span(1690,1800,37),...span(1915,2020,35),2150,2190,2240,2275,2430,2460,2500,2540,2580,2620],.17),p.doors('house',[[1214,653],[1392,656],[1660,659],[1752,660],[1950,661],[2172,663],[2288,664],[2520,664]]),slab('house',1066,2648,619),p.rail('rails',[1080,619,1540,622]),p.rail('rails',[2580,630,2648,630]))
  add(g.ball(1281,550,2.12,619))
  /* ---- after deckhouse with conning tower and night control post ---- */
  add(p.wall('deckhouse',[1302,589,1552,622]),p.ports('deckhouse',603,[1330,1362,1394,1470]),p.doors('deckhouse',[[1420,620],[1532,621]]),p.wall('deckhouse',[1223,606,1302,620],{dark:.12}),slab('deckhouse',1223,1302,605),p.rail('rails',[1268,589,1316,589]),slab('deckhouse',1268,1552,588))
  add(p.wall('deckhouse',[1341,555,1552,589]),p.ports('deckhouse',570,[1360,1385,1490,1520]),p.doors('deckhouse',[[1410,587],[1540,587]]),slab('deckhouse',1341,1552,554),p.wall('aftConning',[1372,514,1453,555],{w:.7,round:1}),span(1382,1398,16).map(x=>p.shape('aftConning',[x,520,x+9,523],BOOT)),p.wall('nightPost',[1404,523,1478,523,1475,527,1475,555,1407,555,1407,527],{w:.55}),p.lines('nightPost',[[1407,527,1475,527],[1451,527,1451,555]]),p.wall('finder',[1410,510,1452,514],{f:DIM,w:.4}),drum(1409,1453,481,510,-1,true))
  add(p.rail('rails',[1478,555,1550,555]),g.gun37(1256,605,-1,'medium'),g.gun37(1446,588,-1,'medium'),single(1347,589,-1))
  /* ---- after hangar and the director above it ---- */
  add(p.wall('hangar',[1595,559,1659,559,1659,553,1729,553,1729,627,1595,627],{w:.65}),p.lines('hangar',[[1595,579,1714,579,1721,553],[1714,579,1714,627],...span(1722,1726,4).map(x=>[x,556,x,625])]),p.ports('hangar',568,[1620,1645]),p.wall('directors',[1552,534,1595,626],{w:.6}),p.lines('directors',[[1552,565,1595,565]]),p.wall('platforms',[1547,519,1600,519,1597,534,1550,534],low),p.rail('rails',[1595,559,1650,559]),g.ball(1574,488,2.13,519),g.lamp(1574,502,.85))
  /* ---- funnel ---- */
  add(p.wall('funnel',[1875,423,2018,423,2019,455,2022,478,2028,500,2040,518,2058,530,2130,574,2130,628,1875,628],{w:.8}),p.wall('funnel',[1875,423,2018,423,2018,520,1875,520],{w:.01,round:1}),p.lines('funnel',[[1875,470,2020,470],[1875,518,2040,518],[1948,423,1948,556],[1951,423,1951,556],...span(430,550,7).map(y=>[1948,y,1951,y])]),
    p.wall('funnel',[1879,410,1881,398,1900,390,1940,383,1985,377,2010,376,2017,384,2017,410],{f:BOOT,w:.6}),p.wall('funnel',[1878,418,2016,423],{f:DIM,w:.4}),p.wall('funnel',[1884,409,2006,409,2024,414,2024,418,1871,418,1871,414],{f:DIM,w:.5}))
  add(p.wall('funnel',[1860,594,1888,627],low),p.lines('funnel',span(598,624,5).map(y=>[1858,y,1890,y]),{w:.5}),p.wall('funnel',[1971,460,2019,498],{w:.55}),p.wall('platforms',[1967,452,2022,452,2019,461,1971,461],low),g.lamp(1995,440,.95),beam(1885,454,-1),p.shape('platforms',[1845,490,1875,490,1875,499],DIM),p.shape('platforms',[1870,490,1898,490,1898,499],DIM),slab('platforms',1843,1911,487),p.rail('rails',[1843,487,1911,487]),single(1857,487,-1))
  add(p.wall('hangar',[1962,556,2130,630],{w:.65}),p.lines('hangar',[[1962,583,2130,583],...span(1968,1976,4).map(x=>[x,586,x,628])]),p.ports('hangar',570,[1995,2030,2065,2100]),p.rail('rails',[1962,556,2096,556]))
  /* ---- aeroplane on the catapult athwart the ship, seen from ahead ---- */
  add(p.wall('catapult',[1808,627,1824,635],{f:DIM}),p.wall('catapult',[1812,635,1820,661],low))
  if(plane){const wing=s=>[1816+s*8,592,1816+s*89,583,1816+s*90,585,1816+s*88,588,1816+s*8,598];add([1,-1].map(s=>[p.rod('plane',[1816+s*4,597,1816+s*20,612],.14),p.rod('plane',[1816+s*36,593,1816+s*21,612],.14),p.shape('plane',wing(s),'#80908a'),p.shape('plane',[1816+s*14,614,1816+s*16,609,1816+s*22,608,1816+s*27,612,1816+s*27,618,1816+s*21,625,1816+s*15,619]),p.shape('plane',[1816+s*5,581,1816+s*34,581,1816+s*34,583,1816+s*5,583],'#80908a')]),p.shape('plane',[1813,582,1816,570,1819,582],'#80908a'),p.ball('plane',1816,590,.72,{f:'#80908a'}),p.ball('plane',1816,590,.42,{f:DIM}),p.rod('plane',[1816,571,1816,609],.13),p.shape('plane',[1810,582,1813,577,1819,577,1822,582],GLASS))}
  /* ---- boats and crane ---- */
  add(g.launch(1672,1790,607,627),g.launch(1905,1960,611,629))
  add(p.rod('crane',[1896,583,1852,652],.3),p.rod('crane',[1896,583,1896,652],.34),p.rod('crane',[1876,628,1896,650],.26),p.lattice('crane',[1877,624,1651,456],[1873,630,1649,461],16,.15),p.lines('crane',[[1896,580,1652,455],[1894,586,1652,457],[1646,460,1646,520]],{w:.4}),p.ball('crane',1650,458,.3),p.ball('crane',1896,583,.3),p.wall('crane',[1850,651,1901,660],low),p.wall('crane',[1864,660,1888,663],{f:DIM}),p.shape('crane',[1644,520,1648,526],DIM))
  /* ---- bridge tower ---- */
  add(p.wall('tower',[2130,595,2578,631]),p.wall('tower',[2482,540,2574,549,2578,553,2578,631,2482,631],{w:.65,dark:.05}),p.wall('tower',[2130,553,2482,597]),p.wall('tower',[2130,519,2471,555]),p.wall('tower',[2130,482,2283,519]))
  add(p.ports('tower',612,[2310,2340,2370,2400,2430,2460,2510,2545],.17),p.ports('tower',574,[2325,2355,2385,2415,2445,2510,2545],.17),p.ports('tower',535,[2235,2265,2325,2355,2385],.17),p.ports('tower',498,[2142,2270],.17),p.doors('tower',[[2296,629],[2490,631],[2310,595],[2300,551],[2230,517]]),p.lines('tower',[[2482,564,2578,565],[2312,519,2312,553],[2482,597,2578,599]]),ribs(2222,2293,563,594,5),ribs(2222,2264,601,628,5))
  add(slab('tower',2130,2482,595),slab('tower',2130,2487,553),slab('tower',2130,2471,518),slab('tower',2130,2283,481),p.rail('rails',[2228,482,2283,482]),p.rail('rails',[2283,519,2308,519]),p.ladder('tower',2300,518,2286,484))
  add(p.wall('mast',[2130,343,2225,482],{w:.7,round:1}),p.lines('mast',[[2130,380,2225,380],[2130,410,2225,410]]),p.ports('mast',362,[2150,2185]),p.ports('mast',394,[2150,2205]),p.ports('mast',460,[2150,2180,2208]),p.ladder('mast',2140,481,2140,441))
  add(p.wall('admiralBridge',[2115,420,2241,440],{w:.6}),p.wall('admiralBridge',[2113,416,2243,416,2241,420,2115,420],low),p.lines('admiralBridge',[[2169,420,2169,440],[2191,420,2191,440]]),p.windows('admiralBridge',2133,2223,409,415,9))
  add(p.wall('foretop',[2133,311,2225,322]),p.windows('foretop',2136,2222,313,318,10),p.wall('foretop',[2119,324,2239,342],{w:.6}),p.wall('foretop',[2116,321,2241,321,2239,325,2119,325],low),p.lines('foretop',[[2160,325,2160,342],[2200,325,2200,342]]),p.wall('finder',[2147,306,2188,311],{f:DIM,w:.4}),drum(2146,2189,276,306,1),single(2174,331,1))
  add(p.wall('platforms',[2217,360,2224,361,2258,373,2285,373,2285,381,2217,381],{f:PALE,w:.5}),p.rail('rails',[2258,374,2285,374]),beam(2266,346,1),g.ball(2189,502,2.1,595))
  /* ---- conning tower and bridge ---- */
  add(p.wall('conning',[2308,476,2418,477,2424,484,2444,484,2444,519,2308,519],{w:.7}),p.lines('conning',[[2348,476,2352,484,2424,484]]),[2322,2366,2398,2430].map(x=>p.shape('conning',[x-5,488,x+4,490.5],BOOT)),drum(2315,2357,442,476,1))
  add(p.wall('bridge',[2358,501,2474,500,2471,504,2471,519,2358,519],{w:.6}),p.lines('bridge',[[2358,504,2471,504],[2426,504,2426,519],[2445,504,2445,519]]),p.windows('bridge',2426,2470,522,529,5),p.wall('bridge',[2418,531,2490,529,2487,533,2487,555,2466,557,2466,555,2418,555],{w:.6}),p.lines('bridge',[[2418,534,2487,533],[2466,534,2466,555]]))
  add(g.gun37(2249,480,1,'medium'),single(2246,518,1),g.gun37(2584,630,1,'medium'),single(2624,664,1))
  /* ---- heavy anti-aircraft guns, 15 cm turrets, 38 cm turrets ---- */
  add(g.flak(1512,621,-1,'heavy'),g.flak(1701,626,-1,'heavy'),g.flak(1993,629,1,'heavy'),g.flak(2223,630,1,'heavy'))
  add(g.twin15(1604,647,-1,670),g.twin15(2095,649,1,672),g.twin15(2370,650,1,674))
  add(single(669,644,-1),single(998,650,-1),turret(1115,588,-1,662),turret(848,635,-1,656),turret(2723,600,1,672),turret(2989,651,1,670,false))
  add(p.shape('spares',[970,648,1062,650,1062,646,970,644],'#c9a24b'),p.shape('breakwater',[3066,661,3164,649,3162,660],SIDE),g.bollards([300,643],[430,643],[620,645],[2675,665],[2850,663]))
  return out
}
