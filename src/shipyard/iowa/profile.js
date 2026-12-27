// All that stands above the deck of the Iowa, seen from starboard and traced on sheets 3 (outboard profile, p) and 4 (inboard profile, a, for the
// after part, where sheet 3 is torn) of the Missouri's plans of 1944. Without the 40 mm guns on turret 2, which the Iowa never had.
import {tracer} from '../steel/profile.js'

export const profile=kit=>{
  const p=tracer({x:90.6,k:20.74,base:1149.6,skew:.00925},kit),a=tracer({x:-4.6,k:20.7,base:813,skew:.0088},kit),out=[],add=(...x)=>out.push(...x),cap={f:p.dark}
  const flat=(o,x,y,s,l)=>l.map((v,i)=>i%2?y+v:x+s*v)
  /** A 5-inch mount by its middle and foot. */
  const mount=(x,y,s)=>add(p.shape('second',flat(p,x,y,s,[-31,-1,46,9]),p.dim),p.rod('second',flat(p,x,y,s,[40,-38,60,-37.6]),.36,p.steel),p.rod('second',flat(p,x,y,s,[60,-37.6,108,-36.5]),.2,p.steel),p.wall('second',flat(p,x,y,s,[-49.5,0,-49.5,-67,-10,-67,29,-57,49.5,-22,49.5,0]),{w:.7}),p.lines('second',[flat(p,x,y,s,[-24,0,-24,-67]),flat(p,x,y,s,[-10,-67,-10,-60,27,-50])]),p.shape('second',flat(p,x,y,s,[24,-46,31,-50,37,-40,38,-35,32,-35,26,-39]),p.dark),p.shape('second',flat(p,x,y,s,[-39,-78,-33,-67])),p.doors('second',[[x-s*37,y-4]],.7,1.6))
  /** A 40 mm mount of four by the after edge of its shield and its floor. */
  const quad=(x,y,s,o=p)=>add(o.rod('medium',flat(o,x,y,s,[30,-8,72,-8]),.16,p.steel),o.rod('medium',flat(o,x,y,s,[30,-11,72,-11.6]),.12,p.steel),o.rod('medium',flat(o,x,y,s,[36,-9,46,-9]),.34,p.dim),o.shape('medium',flat(o,x,y,s,[0,0,0,-15,5,-20,28,-20,33,-16,36,0])),o.shape('medium',flat(o,x,y,s,[70,-11,74,-12.5,74,-6,70,-7]),p.steel))
  const twenty=(y,s,...xs)=>add(xs.map(x=>p.gun('light','u20',x,y,s)))
  const dish=(x,y,s,o=p)=>add(o.rod('directors',flat(o,x,y,s,[-12,8,2,-3]),.45),o.wall('directors',flat(o,x,y,s,[4,-6,3,-14,8,-22,15,-27,22,-29,14,-22,10,-14,10,-7,14,0,10,7,14,14,22,19,12,16,6,10,3,3]),{f:p.pale,w:.4}))
  /** A director Mark 37 by its rear edge and its foot. */
  const mark37=(x,y,s,h=26,o=p)=>{add(o.wall('directors',flat(o,x,y,s,[0,-112,22,-86])),o.wall('directors',flat(o,x,y,s,[0,0,0,-86,34,-86,50,-75,60,-63,60,0]),{w:.65}),o.lines('directors',[flat(o,x,y,s,[0,-43,60,-43]),flat(o,x,y,s,[34,-86,34,-43])]),o.shape('directors',flat(o,x,y,s,[16,-81,17,-84,24,-84,25,-81,25,-59,24,-56,17,-56,16,-59]),p.glass));dish(x+s*25,y-124,s,o)}
  const sight=(x,y,o=p)=>add(o.shape('medium',[x-3,y-7,x+4,y]),o.rod('medium',[x-8,y-6,x+8,y-8],.2))
  const turret=(x,y,s,o=p)=>add(o.wall('barbette',[x-125,y,x+125,y+75],{w:.7,round:1}),[0,3].map(d=>[o.rod('gun',flat(o,x,y,s,[90,-26-d,140,-27-d]),1.1,p.steel),o.rod('gun',flat(o,x,y,s,[140,-27-d,178,-28-d]),.95,p.steel),o.rod('gun',flat(o,x,y,s,[178,-28-d,384,-32-d]),.62,p.steel)]).slice(0,1),
    o.wall('turret',flat(o,x,y,s,[-203,-13,-203,-64,78,-63,125,0,-158,0]),{w:.8}),o.lines('turret',[flat(o,x,y,s,[8,0,8,-63])]),o.ladder('turret',...flat(o,x,y,s,[-33,0,-33,-62])),o.wall('turret',flat(o,x,y,s,[-173,-66,-122,-66,-122,-32,-126,-31,-133,-35,-163,-35,-171,-42,-173,-50]),{f:p.pale,w:.5}))

  /* ---- the stern: crane, catapult, gun tubs ---- */
  add(a.rod('crane',[153,455,120,350],.3),a.rod('crane',[153,455,112,432,116,385],.25),a.rod('crane',[122,352,208,282,150,277],.2),a.lattice('crane',[150,440,205,285],[165,440,235,300],7,.22),a.lattice('crane',[205,281,395,253],[235,300,395,268],9,.2),a.ball('crane',400,259,.4),a.wall('crane',[143,436,163,462],{f:p.dim}))
  add(a.wall('tubs',[140,449,240,470]),a.wall('tubs',[245,430,288,470],{round:1}));quad(205,449,-1,a);sight(266,430,a)
  add(a.wall('crane',[315,436,766,436,766,449,700,458,350,456,315,450],{f:p.pale}),a.lines('crane',Array.from({length:17},(_,i)=>[322+i*25,437,334+i*25,456])),a.wall('crane',[450,458,524,475],{f:p.dim}))
  /* ---- after superstructure ---- */
  add(a.wall('masts',[1952,180,1956,195,1970,195,1974,180],{f:p.dim}),a.wall('finder',[1948,156,1975,176],{f:p.pale}),a.rod('finder',[1932,158,1948,158],.12),a.rod('finder',[1932,163,1948,163],.12),a.rod('finder',[1932,168,1948,168],.12))
  add(a.wall('secondCon',[1896,300,1927,212,1990,212,1996,300],{w:.65}),a.wall('finder',[1926,214,1926,208,1931,208,1938,195,1979,195,1989,212,1989,240,1932,240],{w:.65,f:p.pale}),a.ball('finder',1958,206,.32,{f:p.glass}))
  add(a.wall('house',[1746,397,2075,490],{dark:.05}),a.wall('house',[1805,347,2075,397]),a.wall('house',[1873,298,2040,348]),a.wall('house',[1893,276,1915,298]),a.wall('directors',[1748,353,1804,397]));mark37(1805,353,-1,26,a)
  add(a.wall('tubs',[1805,317,1826,347]),a.rail('rails',[1826,347,1873,347]))
  /* ---- after mast and funnel 2 ---- */
  add(p.wall('masts',[215,197,222,197,221,260,223,343,222,442,214,442,213,343,215,260],{f:p.dim,w:.4}),p.wall('masts',[208,208,230,208,230,217,227,230,222,235,216,235,211,230,208,217],{f:p.pale,w:.4}),p.lines('masts',[[204,208,235,208],[204,217,234,217]],{w:.5}),p.shape('masts',[217,187,226,196]),p.shape('masts',[172,257,216,258,216,263,178,260],p.dim),p.rod('masts',[187,257,216,222],.1))
  const smoke=(id,l,lip,band,body)=>add(p.wall(id,body,{w:.75,round:1}),p.wall(id,band,{w:.5,round:1}),p.wall(id,l,{...cap,w:.6}),p.wall(id,lip,{...cap,w:.4}))
  smoke('funnel',[232,422,232,412,288,391,369,360,383,378,391,395,395,412,396,424],[288,391,285,386,305,373,330,363,355,357,367,355,369,360],[230,422,401,422,401,442,229,442],[231,441,407,441,406,580,414,612,414,722,228,722])
  add(p.lines('funnel',[[229,436,401,437],[231,500,407,501],[230,560,406,561],[290,442,289,650],[350,442,350,650]]),p.shape('masts',[212,343,224,357],p.dim),p.rod('masts',[222,350,279,440],.32),p.shape('funnel',[208,442,231,442,231,467],p.dim),p.shape('funnel',[205,440,231,443],p.dim))
  add(p.wall('searchlights',[351,444,408,444,400,463,356,463],{f:p.pale}),p.shape('searchlights',[365,463,389,490]),p.lines('searchlights',[[377,463,377,490],[365,476,389,476]]),p.light(378,428))
  add(p.wall('tubs',[356,518,400,550]),p.lines('tubs',[[365,518,365,550],[373,518,373,550],[393,518,393,550]]),p.shape('tubs',[373,550,395,550,373,577],p.dim),p.rod('platforms',[400,548,427,548],.25),p.wall('tubs',[241,537,280,537,282,565,239,565]),p.rod('platforms',[217,576,244,576,244,566],.2));sight(386,518);sight(266,535)
  /* ---- the houses on the first and second level ---- */
  add(p.wall('house',[70,667,315,722],{dark:.05}),p.wall('house',[-60,716,1408,775]),p.wall('house',[-224,769,1760,840]),p.lines('house',[[99,717,99,768],[139,769,139,812],[1240,728,1240,779]]))
  add(p.wall('house',[315,650,656,723]),p.wall('house',[632,626,656,723]),p.wall('house',[410,612,632,655],{dark:.06}))
  add(p.wall('tubs',[316,620,407,622,407,651,316,651]),p.wall('tubs',[407,622,446,627,446,652,407,651]),p.wall('tubs',[527,628,563,624,632,625,632,655,527,653]),p.wall('tubs',[414,584,430,584,430,624,414,622]),p.wall('tubs',[430,582,544,583,544,614,532,622,532,628,527,628,527,653,446,652,446,627,430,625]),p.lines('tubs',[[453,627,453,652],[520,628,520,653],[430,612,544,614]]),p.wall('tubs',[534,555,568,587]),p.lines('tubs',[[534,560,568,560],[544,593,566,588]]));sight(549,556)
  quad(393,620,-1);quad(503,582,-1);quad(580,624,1)
  add(p.shape('tubs',[78,640,107,667],p.dim),p.wall('tubs',[70,632,122,642]));quad(118,632,-1)
  add(p.wall('platforms',[488,689,638,691,638,709,488,707]),p.wall('platforms',[508,755,825,757,825,776,508,773]));twenty(690,-1,530,595)
  add(p.rail('rails',[70,667,180,668]),p.rail('rails',[282,717,315,718]),p.rail('rails',[-60,716,180,717]),p.rail('rails',[270,769,365,770]),p.rail('rails',[-224,768,170,769]),p.rail('rails',[1410,779,1612,781]),p.rail('rails',[981,778,1068,779]))
  add(p.ports('house',686,[410]),p.ports('house',741,[143,282,515,567,617]),p.ports('house',744,[820,871,992]),p.ports('house',747,[1186,1223,1273,1298]),p.ports('house',785,[79,179,287,338,488,538,640,686]),p.ports('house',792,[769,815,985,1042,1070,1139,1171,1218,1240,1269,1290]),p.ports('house',797,[1370,1391,1425,1463,1488,1525]))
  add(p.doors('house',[[158,810],[301,765],[565,815],[863,818],[1330,822],[1443,822],[1645,825],[1742,825]]))
  /* ---- bridge and tower ---- */
  add(p.wall('masts',[958,147,964,147,965,440,957,440],{f:p.dim,w:.35}),p.shape('masts',[935,141,984,146],p.dim),p.rod('masts',[946,26,946,135],.12),p.lattice('masts',[947,52,961,81,968,118].slice(0,4),[947,81,961,81],1,.1),p.lattice('masts',[948,81,951,141],[961,81,968,141],3,.12),p.lines('masts',Array.from({length:7},(_,i)=>[938,38+i*15,951,38+i*15])),p.rod('masts',[958,282,899,261,957,341],.28))
  add(p.wall('tower',[985,284,1109,284,1109,600,935,600,935,440,973,440,973,350,985,340],{w:.7,round:1}),p.lines('tower',[[985,337,1109,337],[973,388,1109,388],[935,442,1109,442],[935,494,1109,494],[935,541,1109,541]]),p.ports('tower',408,[1086]),p.ports('tower',456,[971]),p.ports('tower',504,[971]),p.ports('tower',551,[971]),p.ladder('tower',960,440,970,365))
  add(p.shape('masts',[970,337,984,337,980,354,973,354],p.dim),p.wall('tower',[985,286,985,264,1006,258,1020,257,1156,258,1156,264,1152,264,1152,286],{w:.65}),p.lines('tower',[[985,268,1152,268]]),p.shape('tower',[1101,286,1152,286,1109,294,1101,294],p.dim),p.windows('tower',1060,1150,260,265,9))
  add(p.wall('finder',[1047,218,1110,218,1110,257,1043,257],{round:1}),p.wall('finder',[1047,207,1060,190,1101,190,1106,201,1111,201,1111,218,1047,218],{f:p.pale}),p.shape('finder',[1066,207,1075,162,1082,162,1091,207],p.dim),p.wall('finder',[1063,152,1090,152,1090,166,1086,172,1063,172],{f:p.pale}),p.rod('finder',[1090,154,1106,154],.12),p.rod('finder',[1090,159,1106,159],.12),p.rod('finder',[1090,164,1106,164],.12),p.ball('finder',1078,161,.16),p.shape('finder',[1072,191,1085,206],p.glass))
  add(p.shape('tower',[1109,337,1120,337,1155,331,1180,331,1180,334,1168,334,1109,346],p.pale),p.wall('masts',[1159,308,1172,331],{f:p.dim}),p.wall('masts',[1159,290,1167,300],{f:p.pale}),p.wall('masts',[1164,302,1174,312],{f:p.pale}))
  add(p.wall('tower',[1101,413,1161,413,1161,421,1157,424,1157,443,1109,451,1104,443,1101,421]),p.lines('tower',[[1101,421,1161,421]]),p.shape('searchlights',[1116,453,1126,453,1131,470,1111,470],p.dim),p.shape('platforms',[900,439,1013,443],p.dim))
  smoke('funnel',[773,408,773,397,825,376,905,345,920,363,930,385,935,400,935,410],[825,376,823,369,850,357,880,346,904,338,906,344],[771,408,935,410,935,440,771,438],[771,438,935,440,935,600,770,600])
  add(p.lines('funnel',[[771,427,935,430],[771,500,935,502],[771,550,935,552],[830,440,830,600],[890,440,890,600]]),p.rod('masts',[771,408,735,428,771,428],.2))
  add(p.wall('house',[656,680,1221,728]),p.wall('house',[770,592,1159,680],{dark:.05}),p.wall('house',[711,640,770,680],{dark:.1}),p.lines('house',[[1008,592,1008,679],[1159,640,1159,680]]),p.ports('tower',597,[970]),p.ports('house',694,[992]),p.rail('rails',[1008,680,1062,680]))
  add(p.wall('bridge',[750,585,857,586,857,595,845,595,833,591,750,591],{f:p.pale,w:.4}),p.wall('bridge',[857,586,1057,586,1080,571,1080,576,1060,593,857,592],{f:p.pale,w:.4}),p.wall('platforms',[711,631,857,632,857,639,711,639],{f:p.pale,w:.4}),p.rail('rails',[711,631,857,632]),p.rod('masts',[732,630,732,612],.25),p.ball('masts',732,606,.24))
  add(p.wall('searchlights',[792,565,864,592]),p.light(820,551));mark37(855,567,1)
  add(p.wall('tubs',[905,568,967,586]));twenty(568,1,930)
  add(p.rod('platforms',[858,592,858,660],.25),p.rod('platforms',[908,592,908,660],.25),p.doors('house',[[870,660],[897,660]]),p.wall('platforms',[846,660,977,662,977,679,846,679]));twenty(660,1,872,937)
  add(p.doors('tower',[[1019,574]]),p.shape('tower',[1018,563,1034,579]))
  add(p.wall('bridge',[1107,586,1386,612]),p.wall('house',[1159,640,1309,728]),p.wall('bridge',[1309,640,1432,682]),p.wall('house',[1309,682,1408,752]),p.wall('house',[1219,654,1309,728]),p.lines('house',[[1258,654,1258,682],[1219,682,1408,682],[1258,667,1309,667]]),p.ports('bridge',599,[1151,1189]),p.ports('house',694,[1237,1288,1326,1351,1376]),p.doors('house',[[1268,725]]),p.doors('bridge',[[1344,611]]))
  add(p.wall('conning',[1386,551,1474,551,1474,640,1472,690,1487,783,1386,783],{w:.75,round:1}),p.lines('conning',[[1386,612,1474,612],[1386,682,1472,682]]),[[1411,562],[1454,562],[1411,603],[1440,604],[1462,604]].map(([x,y])=>p.shape('conning',[x-4,y-1.5,x+4,y+1.5],p.dark)))
  add(p.wall('bridge',[1309,657,1432,658,1432,682,1309,682]),p.wall('bridge',[1172,585,1422,587,1422,591,1172,589],{f:p.pale,w:.4}))
  mark37(1261,586,1)
  add(p.wall('searchlights',[1332,533,1388,533,1370,552,1365,557,1321,557,1321,551,1337,551],{f:p.pale}),p.rod('searchlights',[1359,557,1359,586],.3),p.light(1360,520),p.wall('tubs',[1265,574,1309,612]),p.lines('tubs',[[1265,597,1309,597]]));sight(1284,574)
  add(p.rod('platforms',[1108,574,1108,604],.3),p.rod('platforms',[1157,574,1157,604],.3),p.shape('tubs',[1078,574,1190,574,1159,583,1109,583],p.dim),p.wall('tubs',[1078,545,1190,574]),p.shape('tubs',[1124,574,1141,587]),p.lines('tubs',[[1118,545,1118,574],[1152,545,1152,574]]));quad(1114,545,1)
  add(p.wall('bridge',[1103,604,1242,604,1309,612,1502,612,1498,621,1498,638,1345,638,1309,640,1107,640,1107,611],{w:.6}),p.lines('bridge',[[1107,633,1309,633,1498,633],[1242,604,1242,633],[1309,612,1309,640],[1415,612,1415,638],[1159,611,1159,633]]),p.ladder('bridge',1222,604,1231,587),p.ladder('house',1210,680,1225,655),p.ladder('house',1235,779,1206,728),p.ladder('house',703-440,812,278,770),p.ladder('house',1074,825,1104,780))
  /* ---- the 5-inch guns and what stands before them ---- */
  add(p.wall('house',[171,721,269,769]),p.wall('house',[365,773,461,820]),p.wall('house',[711,727,808,772]),p.wall('house',[884,780,981,826]),p.wall('house',[1068,731,1162,779]));twenty(756,-1,530,587,643,704,765)
  mount(231.5,712,-1);mount(416,764,-1);mount(748.5,717,1);mount(927,769,1);mount(1111.5,719,1)
  add(p.wall('platforms',[1104,761,1230,762,1230,780,1104,779]));twenty(761,1,1131,1192)
  add(p.wall('tubs',[1296,750,1410,751,1410,780,1296,779]));quad(1338,750,1)
  /* ---- main turrets ---- */
  add(a.wall('tubs',[1587,347,1711,377]),a.wall('platforms',[1628,377,1711,397]),a.wall('tubs',[1480,366,1512,397]));quad(1660,347,-1,a);sight(1497,366,a);turret(1508,458,-1,a)
  add(p.wall('light',[1564,680,1600,691]));turret(1737,755,1);add(p.wall('tubs',[1733,664,1766,692]));sight(1748,664);turret(2194,823,1)
  add(p.wall('platforms',[1635,809,1756,809,1756,832,1629,832]),p.ladder('house',1782,810,1762,783));twenty(809,1,1668,1735)
  /* ---- guns on the open deck, in their tubs ---- */
  const deck=x=>kit.deck(x),P=(x,z)=>[(x-90.6)*20.74,1149.6+.00925*(x-90.6)*20.74-z*20.74]
  for(const g of kit.guns)if(g.y>=0&&(g.x>205||g.x<62&&g.x>10)&&(g.type==='u20'||g.type==='u40')){const [x,y]=P(g.x,deck(g.x));if(g.type==='u40'){add(p.wall('tubs',[x-55,y-24,x+55,y+6]));quad(x-18,y-24,1)}else{add(p.wall('tubs',[x-27,y-19,x+27,y+6]),p.gun('light','u20',x,y-19,g.s))}}
  for(const [k,x,y,z,turn] of kit.planes)if(y>=0)add(kit.plane(k,x,z,turn))
  return out
}
