// All that stands above the main deck of the Yorktown, seen from starboard and traced on sheet 3 (outboard profile) of her plans of 1940.
import {tracer} from '../steel/profile.js'

export const profile=kit=>{
  const p=tracer({x:-9.57,k:25.715,base:1634,skew:-.0008},kit),out=[],add=(...x)=>out.push(...x),run=(a,b,s)=>Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>a+i*s)
  const shell={f:kit.paint.hull},pale={f:p.pale,w:.4},dim={f:p.dim,w:.4},void_={f:'#4b565d',w:.4}
  const girder=(a,b,y,y2,n)=>add(p.lattice('gallery',[a,y,b,y],[a,y2,b,y2],n,.12))
  const boat=(x,x2,y,y2,house)=>add(p.shape('boats',[x,y,x+4,y2-8,x+14,y2,x2-40,y2,x2-20,y2-10,x2-6,y+14,x2,y-7,x+(x2-x)*.6,y-1],'#ece8da',{w:.45}),p.lines('boats',[[x+2,y+8,x2-6,y+8]]),house?[p.shape('boats',[x+(x2-x)*.09,y,x+(x2-x)*.1,y-22,x+(x2-x)*.37,y-22,x+(x2-x)*.4,y],p.pale,{w:.3}),p.shape('boats',[x+(x2-x)*.46,y,x+(x2-x)*.47,y-18,x+(x2-x)*.62,y-18,x+(x2-x)*.74,y-12,x+(x2-x)*.84,y],'#cfc7ad',{w:.3})]:'')
  const posts=(id,y,y2,...xs)=>add(p.lines(id,xs.map(x=>[x,y,x,y2]),{w:.9}))

  /* ---- the open stern below the flight deck ---- */
  add(p.shape('boats',[322,1105,328,1118,470,1118,480,1096,470,1092,322,1097],'#ece8da',{w:.45}),p.shape('boats',[318,1112,330,1146,352,1150,374,1146,386,1112],'#ece8da',{w:.45}))
  add(p.shape('gallery',[246,1150,525,1156],p.dim),p.wall('gallery',[332,1070,345,1219],pale),p.wall('gallery',[350,1070,365,1219],pale),p.wall('gallery',[430,1070,440,1219],pale),p.rail('rails',[333,1150,525,1150]),p.lines('gallery',[[155,1069,246,1221],[158,1069,525,1069]],{w:.8}))
  /* ---- the side from the main deck to the gallery, with its openings ---- */
  add(p.wall('shell',[525,1079,5240,1079,5240,1219,545,1219,530,1210,525,1196],{...shell,w:.7}))
  const hole=(x,y,x2,y2)=>add(p.shape('openings',[x,y,x2,y2],void_.f))
  const curtain=(x,x2,y,y2)=>add(p.lines('openings',run(x+9,x2-4,9).map(q=>[q,y,q,y2]),{w:.2,c:'#8b979d'}))
  hole(1045,1080,1490,1212);curtain(1045,1490,1080,1212);boat(1083,1476,1166,1212,true);posts('openings',1080,1212,1150,1275,1400)
  hole(1490,1070,2005,1215);add(p.wall('openings',[1690,1080,1745,1160],pale),p.wall('openings',[1753,1080,1868,1190],pale),p.shape('openings',[1698,1088,1737,1152],void_.f),p.shape('openings',[1762,1089,1859,1181],void_.f));boat(1586,1983,1160,1216)
  hole(3115,1080,3870,1170);for(const [a,b] of [[3135,3186],[3194,3246],[3512,3560],[3568,3618],[3760,3808],[3817,3860]])add(p.wall('openings',[a,1087,b,1152],pale),p.shape('openings',[a+6,1093,b-6,1146],void_.f))
  boat(3103,3332,1134,1174,true);boat(3404,3630,1134,1174,true);boat(3686,3882,1134,1174,true);posts('boats',1074,1134,3130,3313,3427,3618,3704,3861)
  hole(4230,1070,4750,1215);curtain(4545,4750,1070,1215);posts('openings',1070,1215,4300,4320,4375,4410,4500,4535,4560,4600,4630,4670,4730)
  hole(4775,1085,5165,1215);curtain(4775,5165,1085,1215);posts('openings',1085,1215,4870,4970,5085);add(p.wall('platforms',[4820,1213,5105,1230],{...dim}))
  add(p.ports('ports',1120,[2068,2130,2175,2225,2330,2540,2630,2690]),p.ports('ports',1180,[2068,2130,2192,2255,2318,2380,2505,2570,2630,2675,2757,2820,2880,3163,3227,3320,3417,3479,3551,3591,3679,3732,3800,3856,4012,4084]),p.ports('ports',1179,[655,728,815,917,975]),p.ports('ports',1118,[3921,3981,4044,4150]))
  add([[2010,1140,2025,1160],[2028,1138,2052,1161],[2250,1140,2268,1160],[2270,1139,2295,1162],[2340,1122,2356,1145],[2408,1175,2428,1215]].map(l=>p.shape('openings',l,p.dim)))
  add(p.lines('shell',[[525,1121,1045,1121],[2005,1219,2005,1079],[2720,1079,2720,1219],[4775,1079,4775,1219]],{w:.3}))
  /* ---- the bow ---- */
  add(p.wall('house',[5710,1046,6016,1046,6016,1151,5710,1151],{dark:.12}),p.wall('shell',[5240,1070,5690,1070,5704,1078,5710,1092,5710,1151,5240,1151],shell),p.ports('ports',1102,[5330,5436,5485,5594,5675,5795,5805,5850,5870,5905,5920,5968,5985]))
  add(p.wall('catapult',[6016,1046,6310,1046,6310,1058,6250,1062,6236,1084,6090,1086,6076,1064,6016,1064],dim),p.lines('catapult',run(6030,6300,18).map(x=>[x,1046,x,1062])),p.wall('gallery',[6190,1058,6205,1140],pale),p.wall('gallery',[6345,1046,6370,1140],pale),p.lattice('gallery',[6205,1062,6345,1060],[6205,1080,6345,1078],7,.1))
  add(p.rod('staffs',[6590,1136,6590,1060],.12),p.wall('capstan',[6110,1118,6130,1140],dim),p.wall('capstan',[6250,1118,6270,1140],dim),p.rod('gallery',[6016,1138,6200,1048],.14),p.rod('gallery',[6200,1138,6345,1048],.14))
  /* ---- gallery: girders, boxes, platforms of the guns ---- */
  girder(190,585,1015,1046,24);girder(1040,2810,1040,1072,66);girder(4510,5250,1040,1070,30);girder(5730,6150,1015,1046,18)
  add(p.lines('gallery',[[155,1015,190,1069]],{w:1}),p.wall('gallery',[585,1007,1040,1079],{dark:.16}),p.wall('gallery',[1040,1007,2938,1040],{dark:.1}),p.wall('gallery',[4460,1007,5250,1040],{dark:.1}),p.wall('gallery',[5240,1007,5730,1072],{dark:.16}),p.wall('gallery',[6150,1003,6515,1015,6480,1045,6385,1060,6150,1046],{w:.5}))
  add(p.lines('gallery',run(1105,2900,62).map(x=>[x,1040,x+16,1079]),{w:.5}))
  add(p.wall('gallery',[2938,1007,3100,1080]),p.ports('ports',1043,[2967,2998,3061]),p.wall('gallery',[3100,1007,3872,1080]),p.ports('ports',1033,[3115,3166,3230,3271,3355,3396,3459,3540,3645,3731,3774,3853]),p.lines('gallery',[[3100,1058,3872,1058]]))
  for(const [a,b,y] of [[3878,3940,1067],[4063,4110,1067],[4127,4250,1070],[4258,4460,1070]])add(p.wall('gallery',[a,y,b,y+9],pale),p.rail('rails',[a,y,b,y]),p.lines('gallery',[[a+6,y+8,a+20,y+34],[b-6,y+8,b-20,y+34]],{w:.6}))
  const five=(x,y,s)=>add(p.gun('second','five',x,y,s)),fifty=(...l)=>l.forEach(([x,y,s])=>add(p.gun('light','fifty',x,y,s)))
  add(p.wall('gallery',[615,1087,1030,1097],pale),p.lines('gallery',[[640,1097,690,1140],[780,1097,780,1140],[1000,1097,960,1140]],{w:.7}));five(712,1087,-1);five(936,1087,-1);add(p.rail('rails',[615,1087,1030,1087]))
  add(p.wall('gallery',[5255,1072,5760,1081],pale));five(5396,1072,1);five(5614,1072,1);add(p.rail('rails',[5255,1072,5760,1072]))
  /* ---- flight deck ---- */
  add(p.wall('flight',[130,1040,133,1030,150,1015,190,1007,6480,1003,6515,1015,6522,1030,6512,1022,6480,1011,190,1015,154,1022],{f:'#7d5442',w:.6}))
  for(const [a,b] of [[1850,2300],[4770,5150]])add(p.wall('gallery',[a,1030,b,1038],pale),p.lines('light',run(a+4,b,13).map(x=>[x,1008,x,1030]),{w:.3}),p.shape('light',[a,1004,b,1024],p.pale,{w:.35}))
  fifty(...[1890,1985,2117,2250,4815,4912,5010,5100].map(x=>[x,1030,x<3000?-1:1]))
  add(p.rod('masts',[607,1007,610,575],.2),p.rod('masts',[6024,1046,6024,678],.2),p.lines('masts',[[584,1007,609,700],[6000,1046,6024,800]],{w:.4}))

  /* ---- the island ---- */
  add(p.wall('house',[3118,895,4220,895,4220,1007,3118,1007],{w:.65}),p.wall('house',[3150,837,4220,837,4220,895,3150,895],{w:.65,dark:.03}),p.wall('bridge',[3140,778,4060,837],{w:.6}),p.wall('bridge',[4060,765,4206,765,4220,776,4220,837,4060,837],{w:.7,dark:.04}))
  add(p.lines('house',[[3118,950,4220,950]],{w:.5}),p.wall('house',[3100,735,3123,1007],dim))
  add(p.ports('ports',853,[3166,3196,3227,3522,3555,3730,3760,3792,3823,3855,3960,3988,4020,4170,4200]),p.ports('ports',908,[3166,3227,3524,3760,3792,3855,3900,3956,3984,4020,4083,4113,4144,4175,4201]),p.ports('ports',795,[3206,3524,3760,3830,3853,3885,3945,4016]),p.windows('bridge',4122,4220,770,785,4))
  add(p.wall('platforms',[3220,835,3910,841],pale),p.rail('rails',[3220,836,3910,836]),p.wall('bridge',[3910,937,3940,862,4226,862,4226,870,3946,870,3918,940],pale),p.wall('bridge',[4205,815,4270,815,4270,855,4240,862,4205,862]),p.lines('bridge',[[4205,836,4270,836]]))
  add(p.doors('house',[[3270,948],[3700,948],[3930,1006]]),p.ladder('ladders',3690,1006,3650,950),p.ladder('ladders',4236,1006,4236,862))
  boat(3118,3440,920,957);boat(3118,3440,968,1005);boat(3525,3840,965,1003,true);boat(3918,4230,965,1003,true);add(p.lines('boats',[[3150,957,3150,966],[3400,957,3400,966]],{w:1}))
  /* ---- directors, conning station and flags ---- */
  add(p.wall('directors',[3105,745,3133,778],dim),p.wall('directors',[3095,690,3160,745],{w:.65,round:1}),p.wall('directors',[3078,690,3095,730],pale),p.wall('directors',[4060,745,4083,780],dim),p.wall('directors',[4035,665,4095,718],{w:.65,round:1}),p.shape('directors',[4028,718,4100,745],kit.paint.house,{w:.5}),p.rod('directors',[4095,692,4110,692],.3))
  add(p.wall('platforms',[3150,770,3218,778],pale),p.rail('rails',[3150,771,3218,771]),p.wall('house',[3728,732,3825,778],{w:.6}),p.windows('house',3735,3818,740,752,6),p.rail('rails',[3825,778,4055,778]),p.shape('flags',[3965,733,3992,773],'#c9a24b'),p.lines('flags',[[3965,743,3992,743],[3965,753,3992,753],[3965,763,3992,763]],{w:.4}),p.rail('rails',[4100,765,4210,765]))
  fifty([3180,771,-1],[3858,778,1])
  /* ---- the uptakes behind one wall ---- */
  add([3315,3438,3570].map(x=>p.shape('funnel',[x-36,620,x-28,612,x-14,607,x+14,607,x+28,612,x+36,620],p.dark)),p.wall('funnel',[3225,625,3668,778],{w:.75,round:1}),p.wall('funnel',[3216,618,3673,628],{f:p.dark,w:.5}),p.rail('funnel',[3209,650,3673,650],.85),p.lines('funnel',[[3209,650,3673,650],[3225,700,3668,700],[3372,650,3372,752],[3510,650,3510,778]],{w:.4}),p.wall('funnel',[3617,597,3630,620],{f:'#c9a24b',w:.4}))
  add(p.wall('searchlights',[3372,774,3505,781],pale),p.lines('searchlights',[[3380,781,3390,810],[3497,781,3487,810]],{w:.6}),p.light(3404,745),p.light(3470,745),p.rail('rails',[3372,774,3505,774]),p.wall('searchlights',[3581,711,3787,718],pale),p.light(3610,686),p.light(3760,686),p.rail('rails',[3581,711,3787,711]),p.rod('searchlights',[3700,718,3668,760],.2))
  /* ---- the masts ---- */
  add(p.rod('masts',[3905,500,3848,775],.5),p.rod('masts',[3928,500,3928,775],.62,p.dim),p.ladder('masts',3942,775,3942,592))
  add(p.wall('platforms',[3860,573,3995,573,3945,592,3875,592],dim),p.wall('platforms',[3795,541,4000,541,4000,573,3795,573],{w:.6}),p.wall('platforms',[3945,517,3998,555],{w:.5}),p.windows('platforms',3950,3998,523,538,3),p.shape('directors',[3830,522,3850,541]),p.lines('platforms',[[3795,551,3945,551]]),p.wall('platforms',[3870,500,3967,500,3945,517,3890,517],dim),p.wall('platforms',[3813,470,3977,500],{w:.6}))
  fifty([3850,472,-1],[3895,472,1],[3945,472,1])
  add(p.rod('masts',[3819,470,3819,285],.34),p.rod('masts',[3812,300,3811,232],.16),p.rod('masts',[3735,322,3915,322],.16),p.lines('masts',[[3819,285,3740,322],[3819,285,3910,322]]),p.rod('masts',[3222,778,3220,480],.42),p.rod('masts',[3220,480,3219,335],.3),p.rod('masts',[3219,335,3219,277],.17),p.ladder('masts',3209,615,3209,345),p.rod('masts',[3137,490,3316,490],.16),p.rod('masts',[3220,490,3136,434],.14),p.lines('masts',[[3219,350,3137,490],[3219,350,3316,490]]))
  add(p.lines('masts',[[3740,322,3900,778],[3900,322,3960,755],[3890,322,3975,740]],{w:.18}))
  /* ---- light guns ahead and astern of the island ---- */
  const quad=(x,y,s)=>add(p.gun('medium','quad',x,y,s))
  quad(2885,1000,-1);add(p.wall('tubs',[2832,985,2938,1007],{w:.55}),p.wall('house',[3030,950,3118,1007],{w:.55}));quad(3066,946,-1);add(p.wall('tubs',[3022,925,3098,950],{w:.55}),p.wall('house',[4260,950,4377,1007],{w:.55}));quad(4312,946,1);add(p.wall('tubs',[4268,925,4362,950],{w:.55}));quad(4445,1000,1);add(p.wall('tubs',[4415,985,4495,1007],{w:.55}))
  /* ---- the cranes ---- */
  add(p.lines('crane',[[2960,770,2640,767],[2976,772,2700,801]],{w:.5}),p.lattice('crane',[2947,928,2669,786],[2952,905,2676,776],15,.16),p.rod('crane',[2672,781,2630,767],.2),p.wall('crane',[2955,1005,2963,795,2978,795,2980,1005],{f:p.pale,w:.6}),p.wall('crane',[2949,743,2988,772],dim),p.rod('crane',[2966,795,2966,772],.4))
  add(p.wall('crane',[3865,1005,3870,850,3888,850,3890,1005],{f:p.pale,w:.6}),p.lattice('crane',[3888,860,4068,848],[3888,846,4068,840],10,.14))
  return out
}
