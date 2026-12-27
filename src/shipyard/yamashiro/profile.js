// All that stands above the hull of the Yamashiro, seen from starboard and traced on sheet 1 (profile) of her plans.
import {tracer} from '../steel/profile.js'
import {part} from '../../resolution/pen.js'

// Four pieces of the sheet, read one after the other: [place aboard at pixel 0, row of the keel].
const pieces=[[-1.36,1240],[50.22,1240],[101.8,1277],[153.39,943]],run=(a,b,s)=>Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>a+i*s)
const pens=kit=>pieces.map(([x,base])=>tracer({x,k:34.54,base},kit))
export const profile=kit=>{
  const [a,b,c,d]=pens(kit),out=[],add=(...x)=>out.push(...x),pale={f:a.pale,w:.4},dim={f:a.dim,w:.4},house={f:kit.paint.house},dark={...house,dark:.14}
  const run2=(p,id,l,step=60)=>add(p.rail(id,l))
  /* ---- masts: the plan breaks them off above the bridges, the thin topmasts are added ---- */
  add(part('topmasts',b.rod('masts',[244,60,244,-560],.26),b.rod('masts',[244,-420,244,-700],.14),b.rod('masts',[170,-330,318,-330],.14),c.rod('masts',[868,60,868,-600],.3),c.rod('masts',[868,-480,868,-820],.15),c.rod('masts',[760,-300,976,-300],.15)))
  add(b.wall('masts',[236,40,253,690],{...house,round:1}),c.wall('masts',[850,35,887,652],{...house,round:1}),c.wall('masts',[775,97,803,97,628,800,600,800],{...house,round:1}))

  /* ---- after bridge ---- */
  add(b.shape('platforms',[160,115,320,115,290,137,265,137],a.pale),b.rod('masts',[266,222,186,690],.26),b.wall('platforms',[172,214,290,222],pale),b.lines('platforms',[[175,222,255,250,290,250],[290,137,290,350]],{w:.8}),b.light(195,172))
  run2(b,'rails',[172,214,290,214])
  add(b.wall('aftBridge',[109,455,285,608],dark),b.wall('aftBridge',[120,350,280,455],{...house,dark:.24}),b.wall('platforms',[67,340,278,350],pale),b.shape('platforms',[67,350,150,350,110,372],a.pale),b.ladder('ladders',208,455,208,350),b.wall('finder',[148,272,166,345],pale),b.wall('finder',[95,256,213,264],{f:a.pale,w:.5}),b.wall('compass',[93,290,113,342],pale),b.ball('compass',103,290,.25))
  run2(b,'rails',[67,340,278,340]);add(b.wall('platforms',[109,451,285,459],pale),b.light(142,395),b.wall('platforms',[109,526,285,534],pale),b.windows('aftBridge',118,277,476,500,6),b.windows('aftBridge',118,277,552,574,6),b.doors('aftBridge',[[205,606]],.7,1.6))
  run2(b,'rails',[109,451,285,451]);run2(b,'rails',[109,526,285,526])
  add(b.shape('house',[109,608,276,608,340,690,109,690],a.dim,{w:.55,o:.9}),b.wall('platforms',[109,604,350,612],pale),b.doors('house',[[230,688]],.75,1.7),b.ports('ports',648,[140,180],.17),b.wall('vents',[65,655,109,690],pale));run2(b,'rails',[109,604,350,604])
  add(b.shape('hatches',[357,690,357,678,378,678,378,690],a.pale),b.shape('hatches',[440,690,440,678,472,678,472,690],a.pale),b.shape('hatches',[523,690,530,670,556,670,556,690],a.pale),b.wall('hatches',[580,675,661,690],pale),b.wall('hatches',[1022,677,1051,690],pale))

  /* ---- after funnel with the gun platform ---- */
  add(b.shape('uptakeHouse',[1187,690,1210,608,1250,608,1250,690],a.pale),b.wall('house',[1219,608,1440,690],dark),b.ports('ports',648,[1250,1295,1340,1385],.17),b.doors('house',[[1420,688]],.7,1.7))
  add(b.wall('funnel',[1210,183,1390,608],{f:kit.paint.funnel,round:1,w:.7}),b.shape('funnel',[1280,608,1280,440,1290,425,1310,420,1390,420,1390,608],a.dim,{w:.4,o:.35}),b.shape('funnel',[1198,176,1215,157,1380,157,1402,176,1390,184,1210,184],a.dark,{w:.5}))
  add(b.lines('funnel',[[1210,260,1390,260],[1210,350,1390,350],[1210,440,1280,440],[1255,184,1255,608],[1346,184,1346,420]],{w:.3}))
  add(b.wall('vents',[1470,520,1482,682],pale),b.wall('platforms',[1280,508,1470,516],pale),b.lines('platforms',[[1467,516,1467,608]],{w:.8}),b.light(1350,472),b.light(1430,472));run2(b,'rails',[1280,508,1467,508])
  add(b.gun('flak','aa3',1395,604,1),b.wall('platforms',[1170,604,1470,612],pale));run2(b,'rails',[1170,604,1470,604])

  /* ---- fore funnel ---- */
  add(c.wall('house',[447,650,770,730],dark),c.shape('uptakeHouse',[655,605,705,650,755,712,755,730,655,730],a.pale),c.wall('funnel',[478,183,655,730],{f:kit.paint.funnel,round:1,w:.7}),c.shape('funnel',[466,177,485,158,650,158,667,177,655,184,478,184],a.dark,{w:.5}))
  add(c.lines('funnel',[[478,260,655,260],[478,350,655,350],[478,440,655,440],[478,530,655,530],[522,184,522,730],[611,184,611,730]],{w:.3}))

  /* ---- fore bridge: shelter deck, conning tower with its bridge, chart house, compass bridge, searchlights ---- */
  add(c.wall('house',[760,650,1265,730],dark),c.ports('ports',690,run(800,1130,55),.17),c.doors('house',[[835,729],[1010,729]],.75,1.8),c.wall('platforms',[447,646,1265,654],pale),c.ladder('ladders',1210,730,1210,654));run2(c,'rails',[675,646,1265,646])
  add(c.wall('cabins',[738,552,945,650],dark),c.windows('cabins',820,935,578,604,5),c.wall('conning',[938,508,1155,646],{...house,round:1}),c.ports('conning',600,[985,1040,1095],.17),c.wall('platforms',[730,546,1190,554],pale));run2(c,'rails',[730,546,1190,546])
  add(c.gun('flak','aa3',880,546,1),c.wall('cabins',[895,447,938,508],dark),c.wall('conning',[938,447,1120,434,1165,447,1165,508,938,508],{f:kit.paint.hull,round:1,w:.8}),c.lines('conning',[[950,474,1160,474],[950,480,1160,480]],{w:.7,c:a.dark}))
  add(c.shape('directors',[938,446,938,434,950,422,1005,421,1022,434,1024,445],a.pale,{w:.5}),c.shape('directors',[1020,444,1020,414,1034,403,1066,403,1078,414,1090,430,1150,436,1155,446],a.pale,{w:.5}),c.wall('finder',[940,397,1036,404],{f:a.pale,w:.5}),c.wall('finder',[962,382,1150,390],{f:a.pale,w:.5}),c.wall('finder',[1042,376,1072,403],dim),c.wall('finder',[980,404,1004,421],dim))
  add(c.wall('bridge',[701,473,858,550],dark),c.windows('bridge',742,852,490,516,5),c.doors('bridge',[[730,546]],.6,1.7),c.wall('platforms',[695,469,862,477],pale));run2(c,'rails',[695,469,862,469]);add(c.wall('searchlights',[700,390,738,436],{f:a.pale,w:.5}),c.lines('searchlights',[[700,406,738,406],[719,436,719,469]],{w:.6}))
  // The compass bridge is open at the sides: rail with canvas, posts and the instruments under a roof.
  add(c.wall('compass',[703,301,1018,345],{f:a.pale,w:.5}),c.lines('compass',[[708,266,708,301],[785,254,785,301],[925,251,925,301],[1014,264,1014,301]],{w:.8}),...[[831,284,.2],[915,302,.32],[980,282,.32]].map(([x,y,r])=>c.wall('compass',[x-r*34,y,x+r*34,302],dim)),c.wall('finder',[897,298,935,306],dim),c.shape('compass',[697,266,703,258,890,250,1000,256,1022,266],a.pale,{w:.6}),c.wall('platforms',[697,341,1022,349],pale),c.lines('platforms',[[718,383,760,360,830,360,850,385],[887,390,1018,349]],{w:.9}))
  add(c.wall('platforms',[703,244,890,252],pale),c.lines('platforms',[[710,252,730,276,790,258],[790,258,850,280]],{w:.8}),c.light(748,190),c.light(865,190));run2(c,'rails',[703,244,890,244])
  add(c.ladder('ladders',778,469,820,345),c.ladder('ladders',868,150,868,60))

  /* ---- turrets ---- */
  const turret=(p,box,floor,tube,sleeve,wall,inner)=>add(p.wall('barbette',[box[0],floor,box[1],box[2]],{...house,round:1,w:.7}),p.wall('turret',sleeve,{f:p.steel,w:.5}),p.wall('turret',tube,{f:p.steel,w:.5}),p.wall('turret',wall,{w:.85}),p.lines('turret',inner,{w:.5}))
  // aft: x runs from the breech to the muzzle at the left
  const aft=(p,x,y,box,s=1)=>turret(p,box,y,[x-387,y-36,x-168,y-37,x-168,y-17,x-387,y-18],[x-168,y-39,x,y-41,x,y-13,x-168,y-15],[x,y,x-35,y-42,x+210,y-88,x+328,y-88,x+328,y],[[x-35,y-42,x+250,y-60,x+328,y-88],[x+250,y-60,x+250,y],[x+110,y-70,x+110,y]])
  const fore=(p,x,y,box)=>turret(p,box,y,[x+388,y-35,x+168,y-36,x+168,y-14,x+388,y-15],[x+168,y-38,x,y-40,x,y-10,x+168,y-12],[x,y,x+35,y-42,x-210,y-88,x-328,y-88,x-328,y],[[x+35,y-42,x-250,y-60,x-328,y-88],[x-250,y-60,x-250,y],[x-110,y-70,x-110,y]])
  aft(a,1080,733,[1020,1330,766]);aft(a,1540,620,[1485,1790,690]);aft(b,760,587,[700,1010,690]);aft(c,95,683,[32,342,730]);fore(c,1515,573,[1265,1570,730]);fore(d,195,345,[-60,250,398])

  /* ---- decks ---- */
  add(a.wall('capstan',[809,757,863,766],pale),a.wall('capstan',[820,749,855,757],dim),a.wall('capstan',[827,741,846,749],pale));for(const [x,x2,y] of [[97,128,759],[191,230,750],[326,416,752],[481,537,754]])add(a.wall('hatches',[x,y,x2,766],pale))
  for(const [x,y] of [[762,392],[977,386]])add(d.shape('capstan',[x-42,y,x-42,y-9,x-18,y-11,x-10,y-23,x-23,y-28,x-23,y-36,x+23,y-36,x+23,y-28,x+10,y-23,x+18,y-11,x+42,y-9,x+42,y],a.dim))
  add(d.shape('vents',[1026,383,1026,373,1017,370,1020,361,1032,356,1047,356,1059,361,1062,370,1053,373,1053,383],a.pale),d.wall('hatches',[292,385,329,397],pale),d.wall('hatches',[1128,367,1183,380],pale))
  add(d.rod('staffs',[1775,356,1790,180],.13),a.rod('staffs',[60,764,30,590],.14))
  return out
}
/** What lies on the side of the hull: casemates with their guns, portholes, and the anchor. */
export const onHull=kit=>{
  const [a,b,c,d]=pens(kit),house={f:kit.paint.house},{guns}=kit.ship
  const six=guns.map(([x,,s])=>{const p=a,q=x=>(x+1.36)*34.54,m=q(x),z=y=>1240-y*34.54;return [p.wall('casemates',[m-58,z(15.6),m+58,z(13.75)],{f:p.dark,w:.5}),p.wall('second',[m-40,z(15.5),m+40,z(13.85)],{...house,round:1,w:.5}),p.shape('second',[m,z(14.95),m+s*150,z(14.85),m+s*150,z(14.62),m,z(14.5)],p.steel,{w:.5})]})
  return [part('casemates',a.lines('casemates',[[1540,1240-13.5*34.54,3600,1240-13.5*34.54]],{w:.7}),c.lines('casemates',[[0,812,1720,812]],{w:.7})),six,
    a.ports('ports',812,[95,150,205,240,300,350,400,445,520,575,640,700,760,830,890,950,1010,1070,1120,1180,1240,1300,1360,1420]),a.ports('ports',898,[335,400,470,520,580,640,700,760,820,880,940,1000,1060,1120]),
    d.ports('ports',520,run(60,1400,80)),d.ports('ports',600,run(300,1380,90)),d.ports('ports',440,run(300,1400,95)),
    d.ball('anchor',1500,470,.55,{f:d.dim}),d.ball('anchor',1500,470,.25,{f:d.dark}),d.shape('anchor',[1440,600,1452,560,1470,545,1478,500,1488,478,1500,478,1492,510,1490,550,1505,570,1512,612,1496,580,1484,572,1466,574,1452,586],d.dark,{w:.4})
  ]
}
