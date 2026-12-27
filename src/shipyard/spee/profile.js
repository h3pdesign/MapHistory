// All that stands above the deck of the Admiral Graf Spee, seen from starboard and traced on sheet 14 (longitudinal section) of the yard's plans of 1934.
// Not on that sheet: catapult, aeroplane and the boats beside them follow the building plan of R. J. Wittwer, and the 10.5 cm guns that replaced
// the 8.8 cm guns of the plan are placed after photographs.
import {area,many,part} from '../../resolution/pen.js'
import {big} from '../scharnhorst/profile.js'
import {tracer} from '../steel/profile.js'
import {german} from '../steel/german.js'
import {DIM,GUN,bar} from '../steel/parts.js'

const main={...big,l:[-7.95,-6,.1,4.05,4.75],h:[3.4,1.75],r:5.2,tube:[[4.4,0],[9.5,.95],[18.8,.6]],z:1}
export const profile=kit=>{
  const p=tracer({x:54.97,k:19.6,base:728,skew:.005},kit),g=german(p),out=[],add=(...x)=>out.push(...x),low={f:p.pale,w:.4},H='house'
  const slab=(id,x,x2,y,t=4)=>p.wall(id,[x,y,x2,y+t],low)
  /** The 15 cm gun behind its shield. */
  const second=(x,y,s)=>{const m=p.from(x,y,s);return part('second',bar(...m([1,1.25,3.3,1.25]),.52,GUN,{w:.35}),bar(...m([3.3,1.25,6.2,1.25]),.24,GUN,{w:.35}),area(m([1.45,.05,.7,1.97,-2.45,2.05,-2.45,1.65,-2.15,1.4,-2.15,.05]),kit.paint.house,{w:.65}),many([m([-1.3,.05,-1.3,2]),m([1.1,1,-1.3,1])],{w:.3,c:DIM}))}
  /** A director under its drum, on bellows and a round tower. */
  const director=(x,foot,y=0)=>[p.wall('directors',[x-26,388+y,x+26,foot],{round:1}),p.wall('directors',[x-26,388+y,x-20,379+y,x+20,379+y,x+26,388+y],{f:p.dim,w:.4}),p.wall('directors',[x-19,358+y,x+20,379+y],low),p.lines('directors',[361,366,372].map(z=>[x-23,z+y,x+23,z+y]),{w:.9}),slab('directors',x-28,x+27,377+y,2.5),p.wall('directors',[x-21,323+y,x+21,358+y],{f:p.pale,w:.6}),p.ball('directors',x,334+y,.32,{f:p.glass}),p.lines('directors',[[x-21,327+y,x+21,327+y]])]

  /* ---- catapult and aeroplane, mainmast on the after side of the funnel ---- */
  add(p.wall('catapult',[502,398,581,439],{f:p.pale,round:1}),p.wall('catapult',[495,390,588,398],{f:p.dim}),p.wall('catapult',[424,374,659,390],{f:p.pale}),p.lines('catapult',Array.from({length:10},(_,i)=>i%2?[424+i*23.5,376,447.5+i*23.5,388]:[424+i*23.5,388,447.5+i*23.5,376]),{w:.5}),p.wall('catapult',[420,372,663,375],{f:p.dim}),kit.plane('ar196',83.1,18.55,0))
  add(p.wall('masts',[762,-62,767,-62,769,118,771,118,771,300,760,300,760,118,763,118],{f:p.dim,w:.4}),p.shape('masts',[752,117,772,121],p.dim))
  add(p.lines('aerials',[[1124,121,1264,124],[771,118,1122,122]],{w:.3}))
  /* ---- after superstructure with its conning position ---- */
  add(p.wall(H,[63,434,220,434,220,439,578,439,578,487,63,487],{w:.6}),p.wall('secondCon',[254,384,339,439],{w:.6}),p.lines('secondCon',[[254,392,339,392],[263,392,263,439]]),p.wall('secondCon',[213,385,263,411]),p.wall('secondCon',[300,378,340,439],{round:1}),p.lines('secondCon',[[221,411,262,424],[262,411,221,424]]),slab('platforms',213,357,411,3),p.rail('rails',[263,411,357,411]),p.ladder(H,368,438,357,414))
  add(p.wall('masts',[319,241,323,241,323,342,318,342],{f:p.dim,w:.4}),p.shape('masts',[317,240,324,243],p.dim),p.shape('masts',[313,288,325,291],p.dim),p.wall('finder',[298,347,309,343,321,341,333,343,344,347],low),p.wall('finder',[298,347,344,378],{f:p.pale,w:.65}),p.ball('finder',321,354,.32,{f:p.glass}),p.lines('finder',[[298,350,344,350]]))
  add(p.ports(H,458,[90,185,255,290,375,410]),p.doors(H,[[150,486],[228,486],[330,486],[560,486]]),slab('platforms',63,220,434),slab('platforms',220,578,439),p.rail('rails',[150,434,220,434]),p.rail('rails',[372,439,578,439]),p.ladder(H,604,485,582,441),g.flak(118,434,-1),g.gun37(320,439,-1))
  /* ---- funnel with its searchlights ---- */
  add(p.wall('funnel',[771,205,905,205,905,470,771,470],{w:.8,round:1}),p.lines('funnel',[[771,250,905,250],[771,330,905,330],[771,380,905,380],[893,205,893,440],[884,205,884,440]]),p.wall('funnel',[771,203,905,203,905,207,922,214,922,217,758,217,758,214,771,207],{f:p.dark,w:.6}),p.lines('funnel',[[758,213,922,213]],{w:.4,c:p.pale}))
  add(p.shape('platforms',[714,284,771,284,771,300],p.dim),p.shape('platforms',[876,284,905,284,876,300],p.dim),g.lamp(742,249,1),g.gun37(838,284,-1),g.lamp(893,249,1),p.wall('platforms',[710,263,925,264,920,284,714,284]),p.lines('platforms',[[711,268,924,269],[790,264,790,284],[849,264,849,284]]))
  add(p.wall('funnel',[803,397,854,397,861,399,861,417,803,417],{w:.45}),p.lines('funnel',[[803,403,860,404],[803,409,860,409]],{w:.45}))
  /* ---- houses round funnel and tower ---- */
  add(p.wall(H,[833,441,942,441,942,470,946,480,953,488,822,488,830,479,833,470]),p.wall(H,[942,441,1390,441,1390,488,953,488,946,480,942,470],{dark:.06}),p.ports(H,460,[858,885,915,1085,1255,1290,1350]),p.doors(H,[[1068,488],[1245,488],[1330,488]]))
  add(g.launch(391,585,414,438),g.launch(948,1112,418,440),p.rail('rails',[945,441,1125,441]))
  add(slab('platforms',738,833,438),p.wall('platforms',[833,440,944,440,953,442,944,445,833,445],low),slab('platforms',944,1240,440),p.rail('rails',[738,438,833,440]),p.ladder(H,723,486,740,441),director(778,487),g.flak(893,440,1))
  /* ---- the tower ---- */
  add(p.wall('masts',[1128,-8,1131,-8,1133,148,1127,148],{f:p.dim,w:.35}),p.shape('masts',[1125,-10,1134,-8],p.dim))
  add(p.wall('tower',[1143,109,1240,441],{w:.7,round:1}),p.lines('tower',[[1176,148,1168,230,1145,425],[1211,148,1219,230,1238,425]],{w:.45}),p.lines('tower',[[1143,189,1240,189],[1143,272,1240,272],[1143,309,1240,309],[1143,403,1240,403]]),p.ports('tower',168,[1156,1229]),p.ports('tower',252,[1154]),p.ports('tower',290,[1156,1180]),p.ports('tower',382,[1165,1190,1215]),p.doors('tower',[[1160,440],[1222,440]]))
  add(p.wall('finder',[1175,102,1212,110],{f:p.dim,w:.4}),p.wall('finder',[1172,62,1214,102],{f:p.pale,w:.65}),p.ball('finder',1194,76,.54,{f:kit.paint.house}),p.ball('finder',1194,76,.27,{f:p.glass}),slab('tower',1141,1243,108,3),p.windows('tower',1150,1234,113,121,8))
  add(p.wall('platforms',[1123,126,1266,127,1259,147,1129,147],{w:.6}),p.lines('platforms',[[1124,130,1265,131],[1165,127,1165,147],[1215,127,1215,147]]),p.shape('platforms',[1131,148,1143,148,1143,154],p.dim),p.shape('platforms',[1240,148,1257,148,1240,155],p.dim))
  add(p.wall('searchlights',[1194,181,1216,214],{f:p.pale}),p.shape('searchlights',[1195,183,1191,190,1190,197,1191,204,1195,211]),p.shape('searchlights',[1201,214,1204,195,1207,214],p.dim),p.shape('searchlights',[1197,222,1214,229],p.dim),p.rail('rails',[1174,230,1240,230]),slab('platforms',1174,1240,229),slab('platforms',1176,1221,248,3))
  add(p.wall('tower',[1202,278,1212,305],low),p.wall('platforms',[1198,291,1214,309],low),p.wall('tower',[1198,309,1239,333],{w:.45}),p.windows('tower',1200,1238,313,320,4),p.wall('platforms',[1184,332,1189,327,1244,327,1239,332],low),p.wall('platforms',[1128,332,1240,359],{w:.6}),p.lines('platforms',[[1128,336,1240,336],[1165,332,1165,359],[1203,332,1203,359]]))
  add(p.ladder('tower',1134,440,1134,384),slab('platforms',1126,1143,383,2),p.wall('platforms',[1136,420,1175,441],low),p.lines('platforms',[[1136,424,1175,424]]))
  /* ---- directors ahead of the tower, bridge and conning tower ---- */
  add(p.wall('bridge',[1264,392,1317,429]),p.ports('bridge',410,[1278,1303]),director(1291,392,2.5),slab('platforms',1240,1317,391,3),p.rail('rails',[1240,391,1264,391]),p.ladder('bridge',1336,427,1319,393),p.wall('bridge',[1240,428,1390,441],{w:.45}),slab('platforms',1240,1390,427,3),p.rail('rails',[1337,427,1388,427]),p.ladder('bridge',1364,486,1364,432))
  add(p.wall('bridge',[1388,430,1555,488],{w:.6}),p.lines('bridge',[[1426,440,1426,488],[1510,440,1510,488]]),p.ports('bridge',462,[1405,1445,1475,1530]),p.doors('bridge',[[1494,487]]))
  add(p.wall('conning',[1387,383,1500,383,1500,426,1480,438,1406,438,1387,426],{w:.7}),p.lines('conning',[[1391,385,1391,425],[1495,385,1495,425],[1387,426,1500,426]]),[1412,1442,1470].map(x=>p.shape('conning',[x-5,390,x+5,392.5],p.dark)),p.wall('finder',[1393,371,1411,382],{f:p.dim,w:.4}),p.wall('finder',[1390,358,1415,372],{f:p.pale,w:.6}),p.ball('finder',1403,365,.28,{f:p.glass}))
  add(p.wall('bridge',[1500,383,1561,383,1561,428,1500,428],{w:.65}),p.wall('bridge',[1500,379,1561,382.5,1561,385,1500,385],low),p.windows('bridge',1503,1560,388,396,6),p.wall('bridge',[1475,416,1500,416,1504,410,1537,410,1548,400,1567,400,1561,406,1549,406,1538,416],{f:p.pale,w:.5}),p.wall('bridge',[1480,428,1530,439],low),g.gun37(1345,427,1))
  /* ---- cranes ---- */
  add(p.wall('crane',[758,428,772,438],{f:p.dim}),p.lattice('crane',[753,419,543,247],[753,427,542,251],15,.14),p.lines('crane',[[549,251,757,343],[536,248,536,266]],{w:.4}),p.ball('crane',542,249,.34),p.shape('crane',[534,266,538,272],p.dim))
  add(p.wall('crane',[1196,429,1210,440],{f:p.dim}),p.lattice('crane',[1204,434,1003,279],[1200,438,997,284],14,.14),p.lines('crane',[[1003,274,1204,235],[1005,280,1204,242],[990,284,990,344],[1003,284,1003,344]],{w:.45}),p.ball('crane',1204,240,.34),p.ball('crane',997,279,.38),p.ball('crane',997,346,.42),p.shape('crane',[994,355,1000,364],p.dim))
  /* ---- the guns along the side and the turrets ---- */
  add(p.rail('rails',[592,487,750,487]),second(460,486,-1),second(596,486,-1),second(1022,489,1),second(1160,490,1),p.ladder('rails',1520,488,1505,441))
  add(g.gun37(1360,490,1),g.gun37(230,486,-1),g.turret(-111,463,-1,487,main),g.turret(1730,469,1,490,main))
  add(g.capstan(-503,523),g.capstan(2014,487),g.bollards([-790,519],[-540,522],[352,487],[1250,491],[1808,490],[2206,486]),p.shape('rails',[-950,518,-944,507,-926,507,-921,518],p.dim),p.shape('rails',[2305,482,2312,473,2325,473,2332,482],p.dim))
  return out
}
